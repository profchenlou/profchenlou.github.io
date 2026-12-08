// "Sign in with GitHub": device flow when a client ID is configured, otherwise a pasted token.
import { h, icon, dialog, toast } from '../ui.js';
import { api, get } from '../api.js';

const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=public_repo&description=Site%20Studio';

export async function signIn(status) {
  const out = h('div', { class: 'signin' });
  let finish;
  const done = (s) => finish(s);

  const tokenForm = () => {
    const input = h('input', { type: 'password', placeholder: 'ghp_… or github_pat_…', 'aria-label': 'GitHub token', autocomplete: 'off', spellcheck: 'false' });
    const btn = h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      btn.disabled = true;
      try { done(await api('auth/token', { token: input.value })); } catch (e) { toast(e.message, 'error'); btn.disabled = false; }
    } }, 'Sign in with token');
    return h('div', { class: 'token-form' },
      h('p', {}, 'Create a token on GitHub (tick ', h('code', {}, 'public_repo'), '), copy it, and paste it here. It is stored in this computer\'s keychain.'),
      h('p', {}, h('a', { href: TOKEN_URL, target: '_blank', rel: 'noopener' }, icon('external-link'), ' Create a token on GitHub')),
      h('div', { class: 'row' }, input, btn));
  };

  const deviceBox = h('div', { class: 'device' });
  const startDevice = async () => {
    deviceBox.replaceChildren(h('p', { class: 'muted' }, 'Contacting GitHub…'));
    try {
      const d = await api('auth/device/start', {});
      const code = h('div', { class: 'device-code', 'aria-label': 'Your code' }, d.user_code);
      deviceBox.replaceChildren(
        h('p', {}, '1. Copy this code:'), code,
        h('button', { class: 'btn', type: 'button', onclick: () => navigator.clipboard.writeText(d.user_code).then(() => toast('Code copied', 'ok')) }, icon('copy'), ' Copy'),
        h('p', {}, '2. Open GitHub, paste the code and approve Site Studio.'),
        h('a', { class: 'btn primary', href: d.verification_uri, target: '_blank', rel: 'noopener' }, icon('github'), ' Open GitHub'),
        h('p', { class: 'muted waiting' }, 'Waiting for approval…'));
      let wait = (d.interval || 5) * 1000;
      const deadline = Date.now() + (d.expires_in || 900) * 1000;
      const poll = async () => {
        if (!document.body.contains(deviceBox) || Date.now() > deadline) return;
        try {
          const r = await api('auth/device/poll', { device_code: d.device_code });
          if (r.pending) { if (r.interval) wait = r.interval * 1000; setTimeout(poll, wait); return; }
          done(r);
        } catch (e) { deviceBox.append(h('p', { class: 'error' }, e.message)); }
      };
      setTimeout(poll, wait);
    } catch (e) {
      deviceBox.replaceChildren(h('p', { class: 'error' }, e.message));
    }
  };

  out.append(
    h('p', {}, 'Sign in with the GitHub account that can edit ', h('strong', {}, status.repo || 'this website'), '. Only accounts with push access can save and publish.'),
    status.deviceFlow ? h('section', {}, h('h3', {}, 'Sign in through the browser (recommended)'), h('button', { class: 'btn primary', type: 'button', onclick: startDevice }, icon('github'), ' Sign in with GitHub'), deviceBox) : null,
    h('section', {}, h('h3', {}, status.deviceFlow ? 'Or use a token' : 'Sign in with a GitHub token'), tokenForm()));

  const result = await dialog({ title: 'Sign in with GitHub', body: out, buttons: [{ label: 'Not now', value: null }], onOpen: (_b, close) => { finish = close; } });
  if (result?.signedIn) toast(`Signed in as @${result.user.login}`, 'ok');
  return result || (await get('auth/status'));
}
