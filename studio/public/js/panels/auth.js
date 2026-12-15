// "Connect GitHub": a pasted personal access token (stored through Git's own credential store), or the
// device flow when a GitHub OAuth App client ID is configured. The GitHub token is separate from the
// local key that lets this browser talk to Chen Lou Studio, and it never comes back to the browser.
import { h, icon, dialog, toast } from '../ui.js';
import { api, get } from '../api.js';

const FINE_GRAINED_URL = 'https://github.com/settings/personal-access-tokens/new';
const CLASSIC_URL = 'https://github.com/settings/tokens/new?scopes=public_repo&description=Chen%20Lou%20Studio';

export const STORED = {
  secure: "Kept in this computer's secure credential store, so you stay connected after restarting.",
  'plain-text': "Kept in Git's plain-text credential file on this computer (not encrypted). Consider Git Credential Manager or the macOS Keychain.",
  session: 'Kept only while Chen Lou Studio is open: no credential store is set up for Git on this computer, so you will paste the token again next time.',
  existing: 'Using the GitHub sign-in that Git already keeps on this computer.',
};

export async function signIn(status) {
  const out = h('div', { class: 'signin form' });
  let finish;
  const done = (s) => finish(s);

  const tokenForm = () => {
    const input = h('input', { type: 'password', id: 'gh-token', placeholder: 'github_pat_… or ghp_…', autocomplete: 'off', spellcheck: 'false' });
    const err = h('p', { class: 'error', role: 'alert', hidden: true });
    const btn = h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      btn.disabled = true;
      err.hidden = true;
      try {
        const r = await api('auth/token', { token: input.value });
        input.value = '';
        done(r);
      } catch (e) { err.textContent = e.message; err.hidden = false; btn.disabled = false; input.focus(); }
    } }, 'Connect');
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
    return h('div', { class: 'token-form' },
      h('ol', { class: 'steps' },
        h('li', {}, h('strong', {}, 'Owner of the website account: '), h('a', { href: FINE_GRAINED_URL, target: '_blank', rel: 'noopener' }, 'create a fine-grained token', icon('external-link')),
          '. Repository access: ', h('em', {}, 'Only select repositories'), ` → ${status.repo || 'the website'}. Permissions: `, h('strong', {}, 'Contents: Read and write'),
          ' (needed to publish). Optional: Pull requests: Read and write (pull-request button), Pages and Actions: Read (rebuild status). Pick an expiry date.'),
        h('li', {}, h('strong', {}, 'Collaborator on someone else\'s account: '), 'if the repository is not offered there, ', h('a', { href: CLASSIC_URL, target: '_blank', rel: 'noopener' }, 'create a classic token', icon('external-link')), ' with only ', h('code', {}, 'public_repo'), ' ticked.'),
        h('li', {}, 'Copy the token, paste it below and press Connect. It is shown only once on GitHub.')),
      h('div', { class: 'field' }, h('label', { for: 'gh-token' }, 'GitHub token'), h('div', { class: 'row' }, input, btn)), err,
      h('p', { class: 'muted small' }, 'The token stays on this computer: it is never put in the website, in the history or in messages.'));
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
        h('p', {}, '2. Open GitHub, paste the code and approve Chen Lou Studio.'),
        h('a', { class: 'btn primary', href: d.verification_uri, target: '_blank', rel: 'noopener' }, icon('github'), ' Open GitHub'),
        h('p', { class: 'muted waiting', role: 'status' }, 'Waiting for approval…'));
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

  const why = status.problem === 'expired' ? h('p', { class: 'note bad' }, icon('key-round'), ' GitHub no longer accepts the saved sign-in (the token expired or was revoked). Connect with a new token; nothing on this computer was lost.')
    : status.canPush === false && status.user ? h('p', { class: 'note bad' }, icon('lock'), ` @${status.user.login} cannot change ${status.repo}. Connect with an account that has write access.`) : null;
  out.append(...[why,
    h('p', {}, 'Connect the GitHub account that can change ', h('strong', {}, status.repo || 'this website'), '. You only need this to publish or to get other people\'s changes; editing and saving work without it.'),
    status.deviceFlow ? h('section', {}, h('h3', {}, 'Connect through the browser (recommended)'), h('button', { class: 'btn primary', type: 'button', onclick: startDevice }, icon('github'), ' Connect GitHub'), deviceBox) : null,
    h('section', {}, h('h3', {}, status.deviceFlow ? 'Or use a token' : 'Connect with a personal access token'), tokenForm())].filter(Boolean));

  const result = await dialog({ title: 'Connect GitHub', wide: true, body: out, buttons: [{ label: 'Not now', value: null }], onOpen: (_b, close) => { finish = close; } });
  if (result?.signedIn) {
    toast(`Connected as @${result.user.login}. ${STORED[result.stored] || ''}`, result.stored === 'session' || result.stored === 'plain-text' ? 'info' : 'ok', 9000);
    if (result.canPush === false) toast(`@${result.user.login} cannot publish to ${result.repo}.`, 'error', 9000);
  }
  return result || (await get('auth/status'));
}
