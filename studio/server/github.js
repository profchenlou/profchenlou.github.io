// GitHub sign-in (device flow, pasted token, or existing git credentials) and the few API calls we need.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { appDataDir } from './config.js';

let clientId = '';
let state = { token: null, user: null, source: null };
const perms = new Map(); // repo -> { push, at }
const API = 'https://api.github.com';
const signedOutFlag = () => path.join(appDataDir(), 'signed-out');

export function configure(opts) { clientId = opts.githubClientId || ''; }
export const token = () => state.token;
export const identity = () => state.user && { name: state.user.name || state.user.login, email: `${state.user.id}+${state.user.login}@users.noreply.github.com` };

function credential(action, input) {
  return new Promise((resolve) => {
    const child = execFile('git', ['credential', action], { timeout: 15000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' } },
      (err, stdout) => resolve(err ? null : stdout));
    child.stdin.end(input);
  });
}

async function api(p, { method = 'GET', body, tok = state.token } = {}) {
  const res = await fetch(p.startsWith('http') ? p : API + p, {
    method,
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'site-studio', ...(tok ? { Authorization: `Bearer ${tok}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.message || `GitHub API ${res.status}`), { status: res.status === 401 ? 401 : 400, detail: data });
  return data;
}

async function adopt(tok, source) {
  const user = await api('/user', { tok });
  state = { token: tok, user, source };
  perms.clear();
  fs.rmSync(signedOutFlag(), { force: true });
  return user;
}

// Reuse a token git already knows (osxkeychain, Git Credential Manager, gh) unless the user signed out here.
let probed = false;
async function probe() {
  if (probed || state.token) return;
  probed = true;
  if (fs.existsSync(signedOutFlag())) return;
  const out = await credential('fill', 'protocol=https\nhost=github.com\n\n');
  const pw = out && /^password=(.+)$/m.exec(out)?.[1];
  if (pw) await adopt(pw.trim(), 'git').catch(() => {});
}

export async function canPush(repo) {
  if (!state.token) return false;
  const c = perms.get(repo);
  if (c && Date.now() - c.at < 5 * 60 * 1000) return c.push;
  try {
    const r = await api(`/repos/${repo}`);
    const push = !!r.permissions?.push;
    perms.set(repo, { push, at: Date.now() });
    return push;
  } catch (e) {
    // Offline: trust a check that already passed during this run.
    if (c) return c.push;
    throw Object.assign(new Error("Can't reach GitHub to check your access to " + repo), { status: 503 });
  }
}

export async function status(repo) {
  await probe();
  const u = state.user;
  return {
    signedIn: !!state.token,
    user: u && { login: u.login, name: u.name, avatar: u.avatar_url },
    source: state.source,
    canPush: state.token ? await canPush(repo).catch(() => null) : false,
    deviceFlow: !!clientId,
  };
}

export async function requirePush(repo) {
  await probe();
  if (!state.token) throw Object.assign(new Error('Sign in with GitHub first (Git tab, Sign in).'), { status: 401, code: 'signin' });
  if (!(await canPush(repo))) throw Object.assign(new Error(`@${state.user.login} doesn't have push access to ${repo}.`), { status: 403, code: 'no-push' });
}

export async function deviceStart() {
  if (!clientId) throw Object.assign(new Error('Browser sign-in needs a GitHub OAuth App client ID in config.json (see README). Use a personal access token meanwhile.'), { status: 400, code: 'no-client-id' });
  const res = await fetch('https://github.com/login/device/code', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, scope: 'public_repo' }),
  });
  const d = await res.json();
  if (!res.ok || d.error) throw Object.assign(new Error(d.error_description || 'GitHub device sign-in failed'), { status: 400 });
  return { user_code: d.user_code, verification_uri: d.verification_uri, device_code: d.device_code, interval: d.interval, expires_in: d.expires_in };
}

export async function devicePoll(deviceCode, repo) {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, device_code: deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }),
  });
  const d = await res.json();
  if (d.error === 'authorization_pending' || d.error === 'slow_down') return { pending: true, interval: d.interval };
  if (d.error) throw Object.assign(new Error(d.error_description || d.error), { status: 400 });
  return useToken(d.access_token, repo, 'device');
}

export async function useToken(tok, repo, source = 'token') {
  tok = String(tok || '').trim();
  if (!/^[\w-]{20,}$/.test(tok)) throw Object.assign(new Error("That doesn't look like a GitHub token."), { status: 400 });
  const user = await adopt(tok, source).catch(() => { throw Object.assign(new Error('GitHub rejected that token.'), { status: 401 }); });
  // Store it in the OS keychain through git's own credential helper.
  await credential('approve', `protocol=https\nhost=github.com\nusername=${user.login}\npassword=${tok}\n\n`);
  return status(repo);
}

export async function logout() {
  // Only remove credentials we stored; a token borrowed from git/gh belongs to other tools too.
  if (state.token && state.source !== 'git') await credential('reject', `protocol=https\nhost=github.com\nusername=${state.user.login}\npassword=${state.token}\n\n`);
  state = { token: null, user: null, source: null };
  perms.clear();
  fs.writeFileSync(signedOutFlag(), new Date().toISOString());
  return { signedIn: false };
}

export async function createPull(repo, { title, body = '', head, base = 'main' }) {
  if (!title) throw Object.assign(new Error('Give the pull request a title'), { status: 400 });
  const pr = await api(`/repos/${repo}/pulls`, { method: 'POST', body: { title, body, head, base } });
  return { number: pr.number, url: pr.html_url };
}

export async function pagesStatus(repo, sha) {
  const out = {};
  try { const b = await api(`/repos/${repo}/pages/builds/latest`); out.build = { status: b.status, commit: b.commit, error: b.error?.message || null, at: b.updated_at }; } catch (e) { out.buildError = e.message; }
  if (sha) {
    try {
      const r = await api(`/repos/${repo}/actions/runs?head_sha=${sha}&per_page=5`);
      out.runs = (r.workflow_runs || []).map((w) => ({ name: w.name, status: w.status, conclusion: w.conclusion, url: w.html_url }));
    } catch {}
  }
  return out;
}

export const _test = { setState: (s) => { state = { ...state, ...s }; probed = true; }, perms };
