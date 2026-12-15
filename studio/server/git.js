// Git without a terminal: thin wrappers over the system git, one process at a time, never a shell.
// Destructive operations are limited on purpose: no `git clean`, no force push, branch delete is `-d`.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PROTECTED = new Set(['main', 'master', 'gh-pages']);
let queue = Promise.resolve();

export function authEnv(token) {
  if (!token) return {};
  const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
  // Passed through the environment so the token never shows up in process listings.
  return { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader', GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}` };
}

export function git(cwd, args, { input, env = {}, ok = [0], timeout = 120000 } = {}) {
  const job = queue.then(() => new Promise((resolve) => {
    const child = execFile('git', args, {
      cwd, timeout, maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_PAGER: 'cat', LC_ALL: 'C', ...env },
    }, (err, stdout, stderr) => resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, stdout, stderr: String(stderr) }));
    if (input != null) child.stdin.end(input);
  }));
  queue = job.catch(() => {});
  return job.then((r) => {
    if (!ok.includes(r.code)) {
      const msg = (r.stderr || r.stdout).trim().split('\n').filter((l) => !/^hint:/.test(l)).join('\n');
      throw Object.assign(new Error(friendly(msg) || `git ${args[0]} failed`), { status: 400, detail: redact(msg), code: problem(msg) });
    }
    return r;
  });
}

// Never let a credential that git echoes (in a URL or a header) reach the browser or a log.
export const redact = (s) => String(s || '').replace(/(https?:\/\/)[^/@\s]+@/g, '$1***@').replace(/(authorization:\s*\w+\s+)\S+/gi, '$1***').replace(/\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, '***');

const AUTH = /Authentication failed|could not read Username|Invalid username or (password|token)|The requested URL returned error: 40[13]|Permission to \S+ denied|HTTP 40[13]/;
const REJECTED = /non-fast-forward|\[rejected\]|fetch first|Updates were rejected/;
const OFFLINE = /Could not resolve host|Failed to connect|Connection timed out|Network is unreachable|unable to access/;
// A short code the editor can act on: sign in again, get GitHub's changes first, or wait for the network.
export const problem = (msg) => (AUTH.test(msg) ? 'auth' : REJECTED.test(msg) ? 'rejected' : OFFLINE.test(msg) ? 'offline' : undefined);

function friendly(msg) {
  msg = redact(msg);
  if (/would be overwritten by (merge|checkout)/.test(msg)) return 'You have unsaved or uncommitted changes to files that this would overwrite. Commit or stash them first.\n\n' + msg;
  if (AUTH.test(msg)) return 'GitHub refused the request: the sign-in has expired or this account cannot change the website. Connect GitHub again (account menu, top right). Nothing on this computer was lost.\n\n' + msg;
  if (REJECTED.test(msg)) return 'GitHub has newer changes. Get them first, then publish again.\n\n' + msg;
  if (OFFLINE.test(msg)) return 'Could not reach GitHub. Check the internet connection; your saved work stays on this computer.\n\n' + msg;
  return msg;
}

async function identityArgs(cwd, who) {
  const name = (await git(cwd, ['config', 'user.name'], { ok: [0, 1] })).stdout.trim();
  const email = (await git(cwd, ['config', 'user.email'], { ok: [0, 1] })).stdout.trim();
  if (name && email) return [];
  if (!who) throw Object.assign(new Error('Sign in with GitHub first so commits have an author.'), { status: 401 });
  return ['-c', `user.name=${name || who.name}`, '-c', `user.email=${email || who.email}`];
}

const relPath = (cwd, p) => {
  const full = path.resolve(cwd, p);
  if (!full.startsWith(cwd + path.sep)) throw Object.assign(new Error('Path outside the repository'), { status: 400 });
  return path.relative(cwd, full).split(path.sep).join('/');
};

const LABEL = { M: 'modified', A: 'added', D: 'deleted', R: 'renamed', C: 'copied', T: 'type changed', U: 'conflict', '?': 'new' };

export async function status(cwd) {
  const { stdout } = await git(cwd, ['status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all']);
  const out = { branch: null, head: null, upstream: null, ahead: 0, behind: 0, files: [], merging: fs.existsSync(path.join(cwd, '.git', 'MERGE_HEAD')) };
  const parts = stdout.split('\0');
  for (let i = 0; i < parts.length; i++) {
    const l = parts[i];
    if (!l) continue;
    if (l.startsWith('# branch.oid ')) out.head = l.slice(13);
    else if (l.startsWith('# branch.head ')) out.branch = l.slice(14);
    else if (l.startsWith('# branch.upstream ')) out.upstream = l.slice(18);
    else if (l.startsWith('# branch.ab ')) { const m = /\+(\d+) -(\d+)/.exec(l); out.ahead = +m[1]; out.behind = +m[2]; }
    else if (l[0] === '1' || l[0] === '2' || l[0] === 'u') {
      const f = l.split(' ');
      const xy = f[1];
      const file = f.slice(l[0] === '1' ? 8 : l[0] === '2' ? 9 : 10).join(' ');
      const from = l[0] === '2' ? parts[++i] : undefined;
      const conflicted = l[0] === 'u';
      const code = conflicted ? 'U' : xy[1] !== '.' ? xy[1] : xy[0];
      out.files.push({ path: file, from, staged: xy[0] !== '.' && !conflicted, conflicted, status: LABEL[code] || code });
    } else if (l[0] === '?') out.files.push({ path: l.slice(2), status: 'new', untracked: true });
  }
  out.clean = !out.files.length;
  return out;
}

export async function diff(cwd, { path: p, staged } = {}) {
  const args = ['diff', '--no-color', '--no-ext-diff'];
  if (staged) args.push('--cached');
  if (p) {
    const rel = relPath(cwd, p);
    const tracked = (await git(cwd, ['ls-files', '--error-unmatch', '--', rel], { ok: [0, 1] })).code === 0;
    if (!tracked) return { diff: (await git(cwd, ['diff', '--no-color', '--no-index', '--', '/dev/null', rel], { ok: [0, 1] })).stdout };
    args.push('--', rel);
  } else args.push('HEAD');
  return { diff: (await git(cwd, args, { ok: [0, 1] })).stdout };
}

// Lines added/removed per file against the last version (new files counted whole).
export async function numstat(cwd) {
  const out = {};
  const { stdout } = await git(cwd, ['diff', '--numstat', '-z', 'HEAD'], { ok: [0, 128] });
  const parts = stdout.split('\0');
  for (let i = 0; i < parts.length; i++) {
    const m = /^(-|\d+)\t(-|\d+)\t(.*)$/s.exec(parts[i]);
    if (!m) continue;
    const file = m[3] || parts[(i += 2)]; // renames: "a\tb\t" then old, new
    out[file] = { added: m[1] === '-' ? null : +m[1], removed: m[2] === '-' ? null : +m[2] };
  }
  return out;
}

export async function commit(cwd, { message, paths } = {}, who) {
  if (!message || !String(message).trim()) throw Object.assign(new Error('Write a short message describing the change.'), { status: 400 });
  if (Array.isArray(paths) && !paths.length) throw Object.assign(new Error('Choose at least one change to publish.'), { status: 400 });
  const rels = (paths || []).map((p) => relPath(cwd, p));
  await git(cwd, ['add', '-A', '--', ...(rels.length ? rels : ['.'])]);
  const id = await identityArgs(cwd, who);
  const st = await status(cwd);
  if (!st.files.some((f) => f.staged)) throw Object.assign(new Error('Nothing to commit: there are no changes.'), { status: 400 });
  await git(cwd, [...id, 'commit', '-F', '-', ...(rels.length ? ['--', ...rels] : [])], { input: String(message) });
  return { ok: true, head: (await git(cwd, ['rev-parse', 'HEAD'])).stdout.trim() };
}

export async function push(cwd, { token, remoteName = 'origin' } = {}) {
  const st = await status(cwd);
  if (!st.branch || st.branch === '(detached)') throw Object.assign(new Error('Switch to a branch before pushing.'), { status: 400 });
  const args = ['push', ...(st.upstream ? [] : ['-u']), remoteName, `HEAD:refs/heads/${st.branch}`];
  const r = await git(cwd, args, { env: authEnv(token), timeout: 300000 });
  return { ok: true, branch: st.branch, output: (r.stderr + r.stdout).trim() };
}

export async function fetch(cwd, { token } = {}) {
  await git(cwd, ['fetch', '--prune', 'origin'], { env: authEnv(token), timeout: 300000 });
  return status(cwd);
}

export async function pull(cwd, { token } = {}) {
  const st = await status(cwd);
  const remoteBranch = st.upstream ? [] : ['origin', st.branch];
  const id = await identityArgs(cwd, null).catch(() => ['-c', 'user.name=Site Studio', '-c', 'user.email=site-studio@localhost']);
  // --autostash: unsaved edits to other files don't block bringing in GitHub's changes.
  const r = await git(cwd, [...id, 'pull', '--no-rebase', '--no-edit', '--autostash', ...remoteBranch], { env: authEnv(token), ok: [0, 1], timeout: 300000 });
  const after = await status(cwd);
  const conflicts = after.files.filter((f) => f.conflicted).map((f) => f.path);
  if (r.code && !conflicts.length) throw Object.assign(new Error(friendly((r.stderr || r.stdout).trim())), { status: 400 });
  return { ok: !conflicts.length, conflicts, output: (r.stdout + r.stderr).trim(), status: after };
}

// Publish = bring in whatever GitHub has that we don't (a merge: both sides' edits are kept), then
// push. If someone published in the seconds between, do it once more. Only edits to the very same
// lines stop it, and those come back as conflicts to choose between.
export async function publish(cwd, { token } = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    await fetch(cwd, { token });
    const st = await status(cwd);
    if (st.behind > 0) {
      const p = await pull(cwd, { token });
      if (p.conflicts.length) return { ok: false, conflicts: p.conflicts };
    }
    try {
      return { ...(await push(cwd, { token })), merged: st.behind };
    } catch (e) {
      if (attempt === 0 && /rejected|fetch first|non-fast-forward|behind/i.test(e.detail || e.message)) continue;
      throw e;
    }
  }
  throw Object.assign(new Error('GitHub kept changing while publishing. Try again in a minute.'), { status: 409 });
}

// What GitHub has that this computer doesn't yet: commits and the files they touch.
export async function incoming(cwd) {
  const st = await status(cwd);
  if (!st.upstream || !st.behind) return { behind: 0, commits: [], files: [] };
  const log = (await git(cwd, ['log', '--format=%h%x09%an%x09%ar%x09%s', `HEAD..${st.upstream}`, '-n', '50'])).stdout.trim();
  const names = (await git(cwd, ['diff', '--name-status', `HEAD...${st.upstream}`])).stdout.trim();
  return {
    behind: st.behind,
    commits: log ? log.split('\n').map((l) => { const [hash, author, when, subject] = l.split('\t'); return { hash, author, when, subject }; }) : [],
    files: names ? names.split('\n').map((l) => { const [code, ...rest] = l.split('\t'); return { status: { A: 'new', M: 'modified', D: 'deleted', R: 'renamed' }[code[0]] || code, path: rest.at(-1) }; }) : [],
  };
}

export async function incomingDiff(cwd, { path: p }) {
  const st = await status(cwd);
  if (!st.upstream) return { diff: '' };
  return { diff: (await git(cwd, ['diff', `HEAD...${st.upstream}`, '--', relPath(cwd, p)])).stdout };
}

export async function branches(cwd) {
  const fmt = '%(refname)%09%(objectname:short)%09%(upstream:short)%09%(committerdate:iso8601)%09%(subject)';
  const { stdout } = await git(cwd, ['for-each-ref', `--format=${fmt}`, 'refs/heads', 'refs/remotes']);
  const st = await status(cwd);
  const local = [], remote = [];
  for (const l of stdout.split('\n').filter(Boolean)) {
    const [ref, sha, upstream, date, subject] = l.split('\t');
    if (ref.startsWith('refs/heads/')) local.push({ name: ref.slice(11), sha, upstream, date, subject, current: ref.slice(11) === st.branch });
    else if (!ref.endsWith('/HEAD')) remote.push({ name: ref.slice(13), sha, date, subject });
  }
  return { current: st.branch, local, remote };
}

async function validBranch(cwd, name) {
  const r = await git(cwd, ['check-ref-format', '--branch', String(name || '')], { ok: [0, 1, 128] });
  if (r.code !== 0 || /^-/.test(name)) throw Object.assign(new Error(`"${name}" is not a valid branch name (use letters, numbers and dashes).`), { status: 400 });
  return r.stdout.trim();
}

export async function createBranch(cwd, { name, from, switchTo = true }) {
  const b = await validBranch(cwd, name);
  if (from) await validBranch(cwd, from.replace(/^origin\//, ''));
  await git(cwd, switchTo ? ['switch', '-c', b, ...(from ? [from] : [])] : ['branch', b, ...(from ? [from] : [])]);
  return branches(cwd);
}

export async function switchBranch(cwd, { name }) {
  const b = await validBranch(cwd, name.replace(/^origin\//, ''));
  const local = (await git(cwd, ['show-ref', '--verify', '--quiet', `refs/heads/${b}`], { ok: [0, 1] })).code === 0;
  await git(cwd, local ? ['switch', b] : ['switch', '--track', `origin/${b}`]);
  return branches(cwd);
}

export async function deleteBranch(cwd, { name, remote = false, token }) {
  const b = await validBranch(cwd, name);
  if (PROTECTED.has(b)) throw Object.assign(new Error(`The ${b} branch is protected and can't be deleted here.`), { status: 400 });
  if ((await status(cwd)).branch === b) throw Object.assign(new Error('Switch to another branch before deleting this one.'), { status: 400 });
  if (remote) await git(cwd, ['push', 'origin', '--delete', b], { env: authEnv(token) });
  else await git(cwd, ['branch', '-d', b]);
  return branches(cwd);
}

export async function merge(cwd, { from }) {
  await validBranch(cwd, String(from).replace(/^origin\//, ''));
  const id = await identityArgs(cwd, null).catch(() => ['-c', 'user.name=Site Studio', '-c', 'user.email=site-studio@localhost']);
  const r = await git(cwd, [...id, 'merge', '--no-edit', from], { ok: [0, 1] });
  const st = await status(cwd);
  return { ok: r.code === 0, conflicts: st.files.filter((f) => f.conflicted).map((f) => f.path), output: (r.stdout + r.stderr).trim() };
}

export async function mergeAbort(cwd) {
  await git(cwd, ['merge', '--abort']);
  return status(cwd);
}

export async function resolve(cwd, { path: p, side }) {
  const rel = relPath(cwd, p);
  if (side === 'ours' || side === 'theirs') await git(cwd, ['checkout', `--${side}`, '--', rel]);
  await git(cwd, ['add', '--', rel]);
  return status(cwd);
}

export async function log(cwd, { limit = 50, path: p } = {}) {
  const args = ['log', `-n${Math.min(+limit || 50, 500)}`, '--format=%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e'];
  if (p) args.push('--', relPath(cwd, p));
  const { stdout } = await git(cwd, args, { ok: [0, 128] });
  return stdout.split('\x1e').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [hash, short, author, date, subject] = s.split('\x1f');
    return { hash, short, author, date, subject };
  });
}

const HASH = /^[0-9a-f]{7,40}$/;

export async function show(cwd, { hash }) {
  if (!HASH.test(hash || '')) throw Object.assign(new Error('Bad commit id'), { status: 400 });
  const { stdout } = await git(cwd, ['show', '--no-color', '--stat', '--patch', '--format=%H%n%an <%ae>%n%aI%n%n%B', hash]);
  return { text: stdout.length > 400000 ? stdout.slice(0, 400000) + '\n… (truncated)' : stdout };
}

export async function revert(cwd, { hash }, who) {
  if (!HASH.test(hash || '')) throw Object.assign(new Error('Bad commit id'), { status: 400 });
  await git(cwd, [...(await identityArgs(cwd, who)), 'revert', '--no-edit', hash]);
  return status(cwd);
}

// Throw away local edits to one file. Untracked files are only removed when explicitly confirmed.
export async function discard(cwd, { path: p, deleteNew = false }) {
  const rel = relPath(cwd, p);
  const tracked = (await git(cwd, ['ls-files', '--error-unmatch', '--', rel], { ok: [0, 1] })).code === 0;
  if (tracked) await git(cwd, ['restore', '--staged', '--worktree', '--source=HEAD', '--', rel]);
  else if (deleteNew) fs.rmSync(path.join(cwd, rel), { force: true });
  else throw Object.assign(new Error('This is a new file. Confirm deleting it.'), { status: 409, code: 'confirm-delete' });
  return status(cwd);
}

export async function stashList(cwd) {
  const { stdout } = await git(cwd, ['stash', 'list', '--format=%gd%x1f%s%x1f%cI']);
  return stdout.split('\n').filter(Boolean).map((l) => { const [ref, message, date] = l.split('\x1f'); return { ref, message, date }; });
}

export async function stashSave(cwd, { message }, who) {
  await git(cwd, [...(await identityArgs(cwd, who)), 'stash', 'push', '-u', '-m', String(message || 'Site Studio stash')]);
  return stashList(cwd);
}

const STASH = /^stash@\{\d+\}$/;
export async function stashApply(cwd, { ref, pop = false }) {
  if (!STASH.test(ref || '')) throw Object.assign(new Error('Bad stash'), { status: 400 });
  await git(cwd, ['stash', pop ? 'pop' : 'apply', ref]);
  return stashList(cwd);
}

export async function stashDrop(cwd, { ref }) {
  if (!STASH.test(ref || '')) throw Object.assign(new Error('Bad stash'), { status: 400 });
  await git(cwd, ['stash', 'drop', ref]);
  return stashList(cwd);
}

export async function clone(repo, dir, { token } = {}) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw Object.assign(new Error('Bad repository name'), { status: 400 });
  fs.mkdirSync(path.dirname(dir), { recursive: true });
  await git(path.dirname(dir), ['clone', `https://github.com/${repo}.git`, dir], { env: authEnv(token), timeout: 600000 });
  return { ok: true };
}
