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

// One-button flow for everyday use: commit everything with a message and push.
export async function publishDialog({ defaultMessage, branchHint }) {
  const st = await get('git/status');
  if (st.clean && !st.ahead) { toast('Nothing to publish: everything is already on GitHub.', 'ok'); return false; }
  const msg = h('textarea', { rows: 2, 'aria-label': 'Describe the change', autofocus: true }, st.clean ? '' : defaultMessage || 'Update website content');
  const files = h('ul', { class: 'file-list' }, st.files.map((f) => h('li', {}, h('span', { class: `st st-${f.status.replace(/\s/g, '-')}` }, f.status), h('button', { class: 'linkish', type: 'button', onclick: () => showDiff(f.path) }, f.path))));
  const live = st.branch === 'main' || st.branch === 'master';
  const ok = await dialog({
    title: 'Publish changes', wide: true,
    body: h('div', { class: 'form' },
      h('p', {}, live ? h('strong', {}, 'This updates the live website. ') : `You are on the branch "${st.branch}". Publishing sends it to GitHub without changing the live site. `, live ? 'GitHub rebuilds it in about a minute.' : branchHint || ''),
      st.clean ? h('p', { class: 'muted' }, `No new edits. ${st.ahead} saved change(s) are waiting to be sent to GitHub.`) : [h('div', { class: 'field' }, h('label', {}, 'What did you change?'), msg), h('h3', {}, `${st.files.length} changed file(s)`), files],
      st.behind ? h('p', { class: 'muted' }, icon('git-merge'), ` GitHub has ${st.behind} newer change(s) from someone else. They are combined with yours automatically before publishing.`) : null),
    buttons: [{ label: 'Cancel', value: false }, { label: live ? 'Publish to website' : 'Send to GitHub', primary: true, value: true, validate: () => st.clean || msg.value.trim() || (toast('Write a short description', 'error'), false) }],
  });
  if (!ok) return false;
  if (!st.clean) await run('Saving a version', () => api('git/commit', { message: msg.value.trim() }));
  // Combines GitHub's newer changes with these (merge), then publishes; retries once if needed.
  const r = await run('Publishing', () => api('git/publish', {}));
  if (r.conflicts?.length) { toast('You and someone else changed the same lines. Open Git → Changes to choose which version to keep.', 'error', 12000); return 'conflict'; }
  if (r.merged) toast(`Combined with ${r.merged} newer change(s) from GitHub.`, 'info', 6000);
  toast(live ? 'Published. The live site updates in about a minute.' : 'Sent to GitHub.', 'ok', 6000);
  if (live) trackDeploy((await get('git/status')).head);
  return true;
}

// What someone else published on GitHub that this computer doesn't have yet.
export async function incomingDialog({ onGet }) {
  const inc = await get('git/incoming');
  if (!inc.behind) { toast('Already up to date with GitHub.', 'ok'); return false; }
  const diffBox = h('div', {});
  const show = async (path) => { const d = await api('git/incoming-diff', { path }); diffBox.replaceChildren(diffView(d.diff)); };
  const go = await dialog({ title: `${inc.behind} new change${inc.behind > 1 ? 's' : ''} on GitHub`, wide: true,
    body: h('div', { class: 'form' },
      h('p', {}, 'Someone published these changes. Getting them keeps your edits too; they are combined.'),
      h('ul', { class: 'file-list' }, inc.commits.map((c) => h('li', {}, h('strong', {}, c.subject), h('span', { class: 'muted' }, ` · ${c.author}, ${c.when}`)))),
      h('h3', {}, `${inc.files.length} file(s)`),
      h('ul', { class: 'file-list' }, inc.files.map((f) => h('li', {}, h('span', { class: `st st-${f.status}` }, f.status), h('button', { class: 'linkish', type: 'button', onclick: () => show(f.path) }, f.path)))),
      diffBox),
    buttons: [{ label: 'Not now', value: false }, { label: 'Get them now', primary: true, value: true }] });
  if (go) await onGet();
  return go;
}

// Follow GitHub Pages until the published commit is live (or fails).
export async function trackDeploy(head, { every = 8000, max = 30 } = {}) {
  for (let i = 0; i < max; i++) {
    await new Promise((r) => setTimeout(r, every));
    const p = await get('github/pages').catch(() => null);
    const run = p?.runs?.[0];
    if (p?.build?.commit === head && p.build.status === 'built') return toast('The live website is updated.', 'ok', 8000);
    if (p?.build?.commit === head && p.build.status === 'errored') return toast('GitHub could not build the website: ' + (p.build.error || 'unknown error') + '. Open Git → Website for details.', 'error', 15000);
    if (run && run.status === 'completed' && run.conclusion !== 'success') return toast(`Website build ${run.conclusion}. Open Git → Website for details.`, 'error', 15000);
    if (run && run.status === 'completed' && run.conclusion === 'success') return toast('The live website is updated.', 'ok', 8000);
  }
  toast('GitHub is still building the website; check Git → Website in a minute.', 'info', 8000);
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
      const msg = h('textarea', { rows: 2, placeholder: 'Describe the change (e.g. "Add KABS event photo")', 'aria-label': 'Commit message' });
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
        st.clean ? null : h('div', { class: 'commit-box' }, msg,
          h('div', { class: 'row gap' },
            h('button', { class: 'btn', type: 'button', onclick: act('Committing', () => api('git/commit', { message: msg.value })) }, icon('git-commit-horizontal'), ' Commit'),
            h('button', { class: 'btn primary', type: 'button', onclick: act('Committing and pushing', async () => { await api('git/commit', { message: msg.value }); await api('git/push', {}); if (['main', 'master'].includes(st.branch)) trackDeploy((await get('git/status')).head); }) }, icon('send'), ' Commit & push'))));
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
