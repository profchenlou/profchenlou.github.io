// Git without a terminal: changes, commit/publish, pull/push, branches, history, stash, pull requests.
import { h, icon, dialog, toast, confirmDialog, formDialog, timeAgo } from '../ui.js';
import { api, get } from '../api.js';

const diffView = (text) => h('pre', { class: 'diff' }, ...(text || '(no changes)').split('\n').map((l) => h('span', { class: l.startsWith('+') && !l.startsWith('+++') ? 'add' : l.startsWith('-') && !l.startsWith('---') ? 'del' : l.startsWith('@@') ? 'hunk' : '' }, l + '\n')));

export async function showDiff(path) {
  const r = await api('git/diff', { path });
  return dialog({ title: `Changes in ${path}`, wide: true, body: diffView(r.diff), buttons: [{ label: 'Close', value: null }] });
}

export async function showText(title, text) {
  return dialog({ title, wide: true, body: diffView(text), buttons: [{ label: 'Close', value: null }] });
}

async function run(label, fn) {
  const t = toast(`${label}…`);
  try { const r = await fn(); t.remove(); return r; } catch (e) { t.remove(); toast(e.message, 'error', 9000); throw e; }
}

// Parts of the website that are not content: not ticked for publishing unless chosen on purpose.
const CODE_SECTIONS = new Set(['Website design or code', 'Chen Lou Studio (the editor itself)', 'Other file']);
const lines = (f) => [f.added ? '+' + f.added : null, f.removed ? '−' + f.removed : null].filter(Boolean).join(' ') || (f.status === 'deleted' ? 'removed' : '');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Publish: review what changed (in plain words, with every file and its lines available), check GitHub,
// then save one version (commit) of the ticked changes and send it. A version that was saved but not sent
// (no connection, expired sign-in) is sent by the next Publish without being saved twice.
export async function publishDialog({ defaultMessage, branchHint, siteUrl, onSignIn }) {
  const wait = toast('Checking what changed and what GitHub has…');
  let rv;
  try { rv = await api('git/review', {}); } catch (e) { wait.remove(); toast(e.message, 'error', 9000); return false; }
  wait.remove();
  if (!rv.files.length && !rv.ahead) { toast('Nothing to publish: GitHub already has all your saved changes.', 'ok', 6000); return false; }
  if (rv.merging) { toast('Some changes overlap with GitHub and need a decision before publishing (Git → Changes).', 'error', 10000); return 'conflict'; }
  const live = rv.branch === 'main' || rv.branch === 'master';
  const checks = rv.checks || [];
  const errors = checks.filter((c) => c.level === 'error');
  const picked = new Set(rv.files.filter((f) => !CODE_SECTIONS.has(f.section) && !f.conflicted).map((f) => f.path));
  const count = h('span', { class: 'muted' });
  let go = null;
  const blocked = () => !!errors.length || (!picked.size && !rv.ahead) || rv.remote === 'auth' || rv.canPush === false;
  const sync = () => {
    count.textContent = rv.files.length ? ` · ${picked.size} of ${plural(rv.files.length, 'file')} chosen` : '';
    if (go) go.disabled = blocked();
  };
  // Grouped by part of the website, so a content change reads as "Publications" rather than a file name.
  const groups = new Map();
  for (const f of rv.files) groups.set(f.section, [...(groups.get(f.section) || []), f]);
  // The message names what changed ("Update News, Publications"); the open page is only a fallback.
  const named = [...groups.keys()].filter((s) => !CODE_SECTIONS.has(s)).map((s) => s.replace(/^Page: /, ''));
  const msg = h('textarea', { rows: 2, 'aria-label': 'Describe the change', id: 'pub-msg' }, named.length ? `Update ${named.slice(0, 3).join(', ')}${named.length > 3 ? ' and more' : ''}` : defaultMessage || 'Update website content');
  const fileRow = (f) => {
    const cb = h('input', { type: 'checkbox', checked: picked.has(f.path), disabled: f.conflicted, 'aria-label': `Publish ${f.path}`, onchange: () => { if (cb.checked) picked.add(f.path); else picked.delete(f.path); sync(); } });
    return h('li', {}, cb,
      h('span', { class: `st st-${f.status.replace(/\s/g, '-')}` }, f.status),
      h('button', { class: 'linkish', type: 'button', title: 'Show the exact changes', onclick: () => showDiff(f.path) }, f.path),
      h('span', { class: `lines ${f.removed > (f.added || 0) || f.status === 'deleted' ? 'has-del' : ''}` }, lines(f)));
  };
  const summary = h('ul', { class: 'pub-summary' }, [...groups].map(([sec, list]) => {
    const add = list.reduce((n, f) => n + (f.added || 0), 0);
    const del = list.reduce((n, f) => n + (f.removed || 0), 0);
    const gone = list.filter((f) => f.status === 'deleted').length;
    return h('li', { class: CODE_SECTIONS.has(sec) ? 'code' : '' },
      h('div', { class: 'sec' }, h('strong', {}, sec), h('span', { class: 'muted' }, ` · ${plural(list.length, 'file')}`, add ? ` · ${plural(add, 'line')} added` : ''),
        del ? h('span', { class: 'del-note' }, ` · ${plural(del, 'line')} removed`) : null,
        gone ? h('span', { class: 'del-note' }, ` · ${plural(gone, 'file')} deleted`) : null),
      h('ul', { class: 'file-list' }, list.map(fileRow)));
  }));
  const remote = rv.remote === 'offline' ? h('p', { class: 'note warn' }, icon('wifi-off'), " Can't reach GitHub right now. Publishing needs a connection; your saved work stays on this computer.")
    : rv.remote === 'auth' || rv.problem === 'expired' ? h('p', { class: 'note bad' }, icon('key-round'), ' GitHub no longer accepts your sign-in. ', h('button', { class: 'linkish', type: 'button', onclick: () => onSignIn?.() }, 'Connect GitHub again'), ', then publish.')
      : rv.canPush === false ? h('p', { class: 'note bad' }, icon('lock'), ` @${rv.account} cannot change ${rv.repo}. Ask the website owner for write access.`)
        : rv.behind ? h('p', { class: 'note' }, icon('git-merge'), ` GitHub has ${plural(rv.behind, 'newer change')} (someone else published). They are combined with yours first and nothing of either is lost. If you both changed the same lines, you choose which to keep.`)
          : h('p', { class: 'note ok' }, icon('circle-check'), ' Up to date with GitHub.');
  const facts = h('dl', { class: 'facts' },
    h('dt', {}, 'Website'), h('dd', {}, rv.repo),
    h('dt', {}, 'Branch'), h('dd', {}, rv.branch, ' ', live ? h('span', { class: 'tag ok' }, 'live site') : h('span', { class: 'tag' }, 'not the live site')),
    h('dt', {}, 'Account'), h('dd', {}, rv.account ? '@' + rv.account : 'not connected'));
  const checkBox = checks.length ? h('div', { class: `checks ${errors.length ? 'bad' : ''}`, role: errors.length ? 'alert' : null },
    h('h3', {}, icon(errors.length ? 'circle-x' : 'triangle-alert'), errors.length ? ' Fix these before publishing' : ' Worth a look (does not stop publishing)'),
    h('ul', {}, checks.map((c) => h('li', { class: c.level }, h('strong', {}, c.level === 'error' ? 'Problem: ' : 'Note: '), c.message, c.file ? h('span', { class: 'muted' }, ` (${c.file})`) : null)))) : null;
  const ok = await dialog({
    title: live ? 'Publish to the website' : 'Send to GitHub', wide: true, className: 'tall publish-review',
    body: h('div', { class: 'form' }, facts, remote, checkBox,
      rv.files.length ? [h('h3', {}, 'What changed', count), h('p', { class: 'muted small' }, 'Untick anything that should stay on this computer for now. Design and code files are only included when you tick them. Click a file name to see every changed line.'), summary,
        h('div', { class: 'field' }, h('label', { for: 'pub-msg' }, 'Describe the change (kept in the history)'), msg)] : null,
      rv.ahead ? h('p', { class: 'muted' }, icon('history'), ` ${plural(rv.ahead, 'version')} saved earlier on this computer ${rv.ahead > 1 ? 'are' : 'is'} also sent.`) : null,
      h('p', { class: 'muted small' }, live ? 'GitHub Pages then rebuilds the public website, usually within a few minutes.' : branchHint || 'The live website does not change until this branch is merged into main.')),
    buttons: [{ label: 'Cancel', value: false }, { ref: (el) => { go = el; sync(); }, label: live ? 'Publish to website' : 'Send to GitHub', primary: true, value: true,
      validate: () => (blocked() ? false : picked.size && !msg.value.trim() ? (toast('Write a short description', 'error'), false) : true) }],
  });
  if (!ok) return false;
  let committed = false;
  if (picked.size) {
    try { await run('Saving a version of the chosen changes', () => api('git/commit', { message: msg.value.trim(), paths: [...picked] })); committed = true; } catch { return false; }
  }
  try {
    const r = await run('Publishing', () => api('git/publish', {}));
    if (r.conflicts?.length) { toast('You and someone else changed the same lines. Open Git → Changes to choose which version to keep. Nothing has been published yet.', 'error', 15000); return 'conflict'; }
    if (r.merged) toast(`Combined with ${plural(r.merged, 'newer change')} from GitHub.`, 'info', 6000);
    const head = (await get('git/status')).head;
    toast(live ? 'Sent to GitHub. GitHub Pages is now rebuilding the website.' : 'Sent to GitHub.', 'ok', 7000);
    if (live) trackDeploy(head, { siteUrl });
    return true;
  } catch (e) {
    // The version is safe in this computer's history: say so, and that the website did not change.
    await dialog({ title: 'Not published yet', body: h('div', { class: 'form' },
      h('p', {}, committed ? 'Your changes are saved as a version on this computer, but they did not reach GitHub, so the website has not changed.' : 'Nothing was sent, so the website has not changed. Your saved work is still on this computer.'),
      h('p', { class: 'error' }, e.message.split('\n\n')[0]),
      h('p', { class: 'muted' }, e.code === 'signin-git' || e.code === 'signin' ? 'Connect GitHub again (account menu, top right), then press Publish. The saved version is sent without being saved twice.' : 'Press Publish again when the problem is solved. The saved version is sent without being saved twice.'),
      e.detail ? h('details', {}, h('summary', {}, 'Technical details'), h('pre', { class: 'diff' }, e.detail)) : null),
    buttons: [{ label: 'Close', primary: true, value: true }] });
    if (e.code === 'signin-git') onSignIn?.();
    return false;
  }
}

// What someone else published on GitHub that this computer doesn't have yet.
export async function incomingDialog({ onGet, dirty = false }) {
  const inc = await get('git/incoming');
  if (!inc.behind) { toast('Already up to date with GitHub.', 'ok'); return false; }
  const diffBox = h('div', {});
  const show = async (path) => { const d = await api('git/incoming-diff', { path }); diffBox.replaceChildren(diffView(d.diff)); };
  const go = await dialog({ title: `${plural(inc.behind, 'new change')} on GitHub`, wide: true,
    body: h('div', { class: 'form' },
      h('p', {}, 'Someone published these changes. Getting them keeps your own edits: the two are combined. If you both changed the same lines, Chen Lou Studio asks which to keep.'),
      dirty ? h('p', { class: 'note' }, icon('save'), ' Your unsaved edits on this page are saved on this computer first (not published).') : null,
      h('ul', { class: 'file-list commits' }, inc.commits.map((c) => h('li', {}, h('strong', {}, c.subject), h('span', { class: 'muted' }, ` · ${c.author}, ${c.when}`)))),
      h('h3', {}, plural(inc.files.length, 'file')),
      h('ul', { class: 'file-list' }, inc.files.map((f) => h('li', {}, h('span', { class: `st st-${f.status}` }, f.status), h('button', { class: 'linkish', type: 'button', onclick: () => show(f.path) }, f.path)))),
      diffBox),
    buttons: [{ label: 'Not now', value: false }, { label: 'Get them now', primary: true, value: true }] });
  if (go) await onGet();
  return go;
}

// Follow GitHub Pages until the published commit is live (or fails). The status bar shows each step;
// when GitHub does not report it (a token without Pages/Actions read access), it says so instead of guessing.
export const deploy = { state: null, listeners: new Set(), set(s) { this.state = s; this.listeners.forEach((fn) => fn(s)); } };
export async function trackDeploy(head, { every = 8000, max = 45, siteUrl } = {}) {
  const base = { head, at: new Date(), siteUrl };
  deploy.set({ ...base, phase: 'pending', text: 'Website rebuilding…' });
  let seen = false;
  for (let i = 0; i < max; i++) {
    await new Promise((r) => setTimeout(r, every));
    const p = await get('github/pages').catch(() => null);
    const wf = p?.runs?.[0];
    const mine = p?.build?.commit === head;
    if (p?.build || wf) seen = true;
    if ((mine && p.build.status === 'built') || (wf?.status === 'completed' && wf.conclusion === 'success')) {
      deploy.set({ ...base, phase: 'ok', text: 'Website updated', url: wf?.url });
      return toast('The public website is updated.', 'ok', 8000);
    }
    if ((mine && p.build.status === 'errored') || (wf?.status === 'completed' && wf.conclusion !== 'success')) {
      const why = p?.build?.error || wf?.conclusion || 'unknown error';
      deploy.set({ ...base, phase: 'failed', text: 'Website rebuild failed', error: why, url: wf?.url });
      return toast(`GitHub could not rebuild the website (${why}). Your changes are on GitHub; open Git → Website for details.`, 'error', 15000);
    }
    if (!seen && i >= 2) break;
  }
  if (!seen) {
    deploy.set({ ...base, phase: 'unknown', text: 'On GitHub · rebuild status not available' });
    return toast('Your changes are on GitHub. GitHub does not share the rebuild status with this sign-in; the website normally updates within a few minutes.', 'info', 10000);
  }
  deploy.set({ ...base, phase: 'pending', text: 'Website still rebuilding…' });
  toast('GitHub is still rebuilding the website; check Git → Website in a minute.', 'info', 8000);
}

export async function gitPanel(app) {
  const body = h('div', { class: 'git-panel' });
  const tabs = ['Changes', 'History', 'Branches', 'Stash', 'Website'];
  let tab = 'Changes';
  const tabBar = h('div', { class: 'subtabs', role: 'tablist' });
  const pane = h('div', { class: 'git-pane' });
  body.append(tabBar, pane);

  const render = async () => {
    tabBar.replaceChildren(...tabs.map((t) => h('button', { role: 'tab', class: 'subtab', 'aria-selected': String(t === tab), onclick: () => { tab = t; render(); } }, t)));
    pane.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
    try { pane.replaceChildren(await views[tab]()); } catch (e) { pane.replaceChildren(h('p', { class: 'error' }, e.message)); }
    app.refreshStatus?.();
  };
  const act = (label, fn) => async () => { try { await run(label, fn); await render(); } catch {} };

  const views = {
    async Changes() {
      const st = await get('git/status');
      const msg = h('textarea', { rows: 2, placeholder: 'Describe the change (commits every file listed above; use Publish to choose files)', 'aria-label': 'Commit message' });
      const conflicts = st.files.filter((f) => f.conflicted);
      return h('div', {},
        h('div', { class: 'git-head' },
          h('span', { class: 'branch-pill' }, icon('git-branch'), ' ', st.branch),
          st.upstream ? h('span', { class: 'muted' }, `${st.ahead} to send · ${st.behind} to get`) : h('span', { class: 'muted' }, 'Not on GitHub yet'),
          h('div', { class: 'spacer' }),
          h('button', { class: 'btn small', type: 'button', onclick: act('Checking GitHub', () => api('git/fetch', {})) }, icon('refresh-cw'), ' Check GitHub'),
          h('button', { class: 'btn small', type: 'button', onclick: act('Getting changes (pull)', async () => { await app.flush?.(); const r = await api('git/pull', {}); if (r.conflicts?.length) toast('Some files conflict; choose a side below.', 'error', 9000); app.reloadPage?.(); }) }, icon('cloud-download'), ' Pull'),
          h('button', { class: 'btn small', type: 'button', onclick: act('Sending (push)', () => api('git/push', {})) }, icon('cloud-upload'), ' Push')),
        st.merging || conflicts.length ? h('div', { class: 'conflicts' }, h('h3', {}, icon('circle-alert'), ' Conflicting changes'),
          h('p', {}, 'The same lines were changed here and on GitHub. For each file, keep your version or GitHub\'s.'),
          conflicts.map((f) => h('div', { class: 'row gap' }, h('code', {}, f.path),
            h('button', { class: 'btn small', type: 'button', onclick: act('Keeping your version', () => api('git/resolve', { path: f.path, side: 'ours' })) }, 'Keep mine'),
            h('button', { class: 'btn small', type: 'button', onclick: act("Keeping GitHub's version", () => api('git/resolve', { path: f.path, side: 'theirs' })) }, "Keep GitHub's"),
            h('button', { class: 'btn small', type: 'button', onclick: () => showDiff(f.path) }, 'Show'))),
          h('button', { class: 'btn small danger', type: 'button', onclick: act('Cancelling merge', () => api('git/merge/abort', {})) }, 'Cancel the merge')) : null,
        st.clean ? h('p', { class: 'muted empty' }, icon('circle-check'), ' No unsaved changes. Everything is committed.') : h('ul', { class: 'file-list' }, st.files.map((f) => h('li', {},
          h('span', { class: `st st-${f.status.replace(/\s/g, '-')}` }, f.status),
          h('button', { class: 'linkish', type: 'button', onclick: () => showDiff(f.path) }, f.path),
          h('button', { class: 'icon-btn', type: 'button', title: 'Undo changes to this file', 'aria-label': 'Discard', onclick: async () => {
            if (!(await confirmDialog('Discard changes', f.untracked ? `Delete the new file ${f.path}? This can't be undone.` : `Throw away your changes to ${f.path}? This can't be undone.`, { okLabel: f.untracked ? 'Delete file' : 'Discard', danger: true }))) return;
            await act('Discarding', () => api('git/discard', { path: f.path, deleteNew: !!f.untracked }))();
            app.reloadPage?.();
          } }, icon('undo-2'))))),
        st.clean || conflicts.length ? null : h('div', { class: 'commit-box' }, st.merging ? h('p', { class: 'note ok' }, icon('circle-check'), ' Every overlap is decided. Commit to finish combining, then publish.') : null, msg,
          h('div', { class: 'row gap' },
            h('button', { class: 'btn', type: 'button', onclick: act('Committing', () => api('git/commit', { message: msg.value })) }, icon('git-commit-horizontal'), ' Commit all changes'),
            h('button', { class: 'btn primary', type: 'button', onclick: act('Committing and pushing', async () => { await api('git/commit', { message: msg.value }); await api('git/push', {}); if (['main', 'master'].includes(st.branch)) trackDeploy((await get('git/status')).head); }) }, icon('send'), ' Commit all & push'))));
    },
    async History() {
      const log = await get('git/log', { limit: 80 });
      return h('ul', { class: 'history' }, log.map((c) => h('li', {},
        h('div', {}, h('strong', {}, c.subject), h('div', { class: 'muted' }, `${c.author} · ${timeAgo(c.date)} · ${c.short}`)),
        h('div', { class: 'row gap' },
          h('button', { class: 'btn small', type: 'button', onclick: async () => showText(c.subject, (await api('git/show', { hash: c.hash })).text) }, 'View'),
          h('button', { class: 'btn small', type: 'button', title: 'Make a new commit that undoes this one', onclick: async () => {
            if (await confirmDialog('Undo this change', `Create a new commit that undoes "${c.subject}"?`, { okLabel: 'Undo it' })) { await act('Undoing', () => api('git/revert', { hash: c.hash }))(); app.reloadPage?.(); }
          } }, 'Undo')))));
    },
    async Branches() {
      const b = await get('git/branches');
      const newBranch = async () => {
        const r = await formDialog('New branch', [{ key: 'name', label: 'Branch name', placeholder: 'e.g. new-events-2027', required: true, autofocus: true, help: 'A branch is a separate copy for trying changes without touching the live site.' }], { okLabel: 'Create and switch' });
        if (r) { await act('Creating branch', () => api('git/branch/create', { name: r.name.trim() }))(); app.reloadPage?.(); }
      };
      return h('div', {},
        h('div', { class: 'git-head' }, h('span', {}, 'Current: '), h('span', { class: 'branch-pill' }, icon('git-branch'), ' ', b.current), h('div', { class: 'spacer' }), h('button', { class: 'btn small primary', type: 'button', onclick: newBranch }, icon('plus'), ' New branch')),
        h('h3', {}, 'On this computer'),
        h('ul', { class: 'branches' }, b.local.map((x) => h('li', { class: x.current ? 'on' : '' }, icon('git-branch'), h('strong', {}, x.name), h('span', { class: 'muted' }, x.subject),
          x.current ? h('span', { class: 'tag' }, 'current') : [
            h('button', { class: 'btn small', type: 'button', onclick: async () => { await app.flush?.(); await act('Switching', () => api('git/branch/switch', { name: x.name }))(); app.reloadPage?.(); } }, 'Switch to'),
            h('button', { class: 'btn small', type: 'button', title: `Bring ${x.name}'s changes into ${b.current}`, onclick: async () => {
              if (!(await confirmDialog('Merge branch', `Copy the changes from "${x.name}" into "${b.current}"?`, { okLabel: 'Merge' }))) return;
              await act('Merging', async () => { const r = await api('git/merge', { from: x.name }); if (r.conflicts?.length) toast('Conflicts: resolve them in Changes.', 'error', 9000); })(); app.reloadPage?.();
            } }, 'Merge into current'),
            ['main', 'master'].includes(x.name) ? null : h('button', { class: 'icon-btn danger', type: 'button', title: 'Delete branch', 'aria-label': 'Delete branch', onclick: async () => {
              if (await confirmDialog('Delete branch', `Delete the branch "${x.name}" from this computer? (Only allowed once its changes are merged.)`, { okLabel: 'Delete', danger: true })) act('Deleting', () => api('git/branch/delete', { name: x.name }))();
            } }, icon('trash-2'))]))),
        h('h3', {}, 'On GitHub'),
        h('ul', { class: 'branches' }, b.remote.filter((r) => !b.local.some((l) => l.name === r.name.replace(/^origin\//, ''))).map((x) => h('li', {}, icon('globe'), h('strong', {}, x.name), h('span', { class: 'muted' }, x.subject),
          h('button', { class: 'btn small', type: 'button', onclick: async () => { await act('Downloading branch', () => api('git/branch/switch', { name: x.name }))(); app.reloadPage?.(); } }, 'Open'),
          ['origin/main', 'origin/master'].includes(x.name) ? null : h('button', { class: 'icon-btn danger', type: 'button', title: 'Delete from GitHub', 'aria-label': 'Delete from GitHub', onclick: async () => {
            if (await confirmDialog('Delete branch on GitHub', `Delete "${x.name}" from GitHub for everyone?`, { okLabel: 'Delete on GitHub', danger: true })) act('Deleting on GitHub', () => api('git/branch/delete', { name: x.name.replace(/^origin\//, ''), remote: true }))();
          } }, icon('trash-2'))))));
    },
    async Stash() {
      const list = await get('git/stash');
      return h('div', {},
        h('p', { class: 'muted' }, 'Stash puts your uncommitted changes aside (for example to switch branch) so you can bring them back later.'),
        h('button', { class: 'btn small', type: 'button', onclick: async () => {
          const r = await formDialog('Put changes aside', [{ key: 'message', label: 'Name', value: 'Work in progress', autofocus: true }], { okLabel: 'Stash' });
          if (r) { await app.flush?.(); await act('Stashing', () => api('git/stash/save', { message: r.message }))(); app.reloadPage?.(); }
        } }, icon('archive'), ' Stash current changes'),
        list.length ? h('ul', { class: 'history' }, list.map((s) => h('li', {}, h('div', {}, h('strong', {}, s.message), h('div', { class: 'muted' }, `${s.ref} · ${timeAgo(s.date)}`)),
          h('div', { class: 'row gap' },
            h('button', { class: 'btn small', type: 'button', onclick: async () => { await act('Restoring', () => api('git/stash/apply', { ref: s.ref, pop: true }))(); app.reloadPage?.(); } }, 'Bring back'),
            h('button', { class: 'icon-btn danger', type: 'button', 'aria-label': 'Drop', onclick: async () => { if (await confirmDialog('Delete stash', `Delete "${s.message}"?`, { okLabel: 'Delete', danger: true })) act('Deleting', () => api('git/stash/drop', { ref: s.ref }))(); } }, icon('trash-2')))))) : h('p', { class: 'muted' }, 'Nothing stashed.'));
    },
    async Website() {
      const st = await get('git/status');
      const pages = await get('github/pages').catch((e) => ({ buildError: e.message }));
      const b = pages.build;
      const prTitle = h('input', { type: 'text', value: `Changes from ${st.branch}`, 'aria-label': 'Pull request title' });
      const prBody = h('textarea', { rows: 3, 'aria-label': 'Description' }, 'Made with Site Studio.');
      return h('div', {},
        h('h3', {}, 'Live website build'),
        b ? h('p', {}, h('span', { class: `tag ${b.status === 'built' ? 'ok' : b.status === 'errored' ? 'bad' : ''}` }, b.status), ` · last build ${timeAgo(b.at)}`, b.error ? h('div', { class: 'error' }, b.error) : null) : h('p', { class: 'muted' }, pages.buildError || 'Unknown'),
        pages.runs?.length ? h('ul', {}, pages.runs.map((r) => h('li', {}, `${r.name}: ${r.conclusion || r.status} `, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, 'details')))) : null,
        st.branch !== 'main' ? h('div', { class: 'form' }, h('h3', {}, 'Ask to put this branch live (pull request)'),
          h('p', { class: 'muted' }, `Creates a pull request on GitHub from "${st.branch}" into main, so it can be reviewed and merged there.`),
          h('div', { class: 'field' }, h('label', {}, 'Title'), prTitle), h('div', { class: 'field' }, h('label', {}, 'Description'), prBody),
          h('button', { class: 'btn primary', type: 'button', onclick: act('Creating pull request', async () => {
            await api('git/push', {});
            const pr = await api('github/pr', { title: prTitle.value, body: prBody.value, base: 'main' });
            toast(`Pull request #${pr.number} created`, 'ok');
            window.open(pr.url, '_blank', 'noopener');
          }) }, icon('git-pull-request'), ' Create pull request')) : h('p', { class: 'muted' }, 'You are on main: publishing goes straight to the live site.'));
    },
  };

  render();
  await dialog({ title: 'Git & GitHub', wide: true, className: 'tall', body, buttons: [{ label: 'Close', value: null }] });
  app.refreshStatus?.();
}
