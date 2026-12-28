// Site Studio editor app: wires the ribbon, panels, GrapesJS canvas, saving and git together.
import { h, icon, toast, dialog, confirmDialog, formDialog, menu } from './ui.js';
import { api, get, onApiError } from './api.js';
import { createEditor, DEVICES, friendlyName } from './editor.js';
import { isLang, langKids, enOf, zhOf, hostState, addChinese, editText } from './bilingual.js';
import { itemField, siteField, typeInto } from './panels/inline.js';
import { Ribbon } from './ribbon.js';
import { actions as fmt, formatState } from './rte.js';
import { setBulletConfig, siteBulletClass } from './lists.js';
import { ancestors, crumbLabel, headingGroup, moveGroup, duplicateGroup, removeGroup, pageStyles, applyPageStyle, styledHtml, sectionTemplates, pageSectionBlocks, SPACING, cssLength } from './structure.js';
import { BLOCKS, PLACEHOLDER_IMG, media, insertHtml, findCard, availableCards, addCard, moveComponent, firstOf } from './blocks.js';
import { pickAsset, uploadFile, addFilesDialog, optimizeDialog } from './panels/assets.js';
import { signIn, STORED } from './panels/auth.js';
import { linkDialog, embedDialog, codeDialog } from './panels/dialogs.js';
import { editNav } from './panels/nav.js';
import { editCollection, deleteItem, moveItem, duplicateItem, translationReview } from './panels/data.js';
import { editTheme, editLayout } from './panels/theme.js';
import { gitPanel, publishDialog, incomingDialog, deploy } from './panels/git.js';
import { pageSettings } from './panels/page.js';

const $ = (s) => document.querySelector(s);
const app = (window.studio = { sessionDrafts: new Set(), info: null, auth: null, pages: [], payload: null, ed: null, pending: {}, dirty: false, device: localStorage.getItem('studio.device') || 'laptop', status: null });
const TEXT_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'span', 'a', 'strong', 'em', 'blockquote', 'figcaption', 'td', 'th', 'label', 'small']);
const FONTS = [['Site font', 'inherit'], ['Roboto', "'Roboto', sans-serif"], ['Arial', 'Arial, Helvetica, sans-serif'], ['Georgia', 'Georgia, serif'], ['Times New Roman', "'Times New Roman', serif"], ['Verdana', 'Verdana, sans-serif'], ['Trebuchet', "'Trebuchet MS', sans-serif"], ['Courier', "'Courier New', monospace"], ['宋体 / Songti', "'Songti SC', 'SimSun', serif"], ['黑体 / PingFang', "'PingFang SC', 'Microsoft YaHei', sans-serif"], ['楷体 / Kaiti', "'Kaiti SC', 'KaiTi', serif"]];
const SIZES = ['12px', '14px', '15px', '16px', '17px', '18px', '20px', '22px', '24px', '28px', '32px', '36px', '40px', '48px', '56px'];

// --- boot ----------------------------------------------------------------------------------------
['chevron-down', 'moon', 'eye', 'compass', 'sparkles', 'loader', 'save', 'send', 'file-plus', 'monitor', 'git-branch', 'panel-left', 'panel-right', 'panel-top', 'refresh-cw', 'github', 'hard-drive'].forEach((n) => icon(n)); // used by index.html

// Layout: side panels and ribbon can be hidden to give the page more room; small screens start compact.
const LAYOUT_KEY = 'studio.layout';
function applyLayout(l) {
  const root = document.getElementById('app');
  root.classList.toggle('no-left', !l.left);
  root.classList.toggle('no-right', !l.right);
  root.classList.toggle('no-ribbon', !l.ribbon);
  for (const k of ['left', 'right', 'ribbon']) document.getElementById(`tg-${k}`)?.setAttribute('aria-pressed', String(!!l[k]));
  localStorage.setItem(LAYOUT_KEY, JSON.stringify(l));
  clearTimeout(app._lt);
  app._lt = setTimeout(() => { if (app.ed?.isReady() && !app.loading) { app.ed.editor.refresh(); fitZoom(); } }, 180);
}
function layout() {
  try { const l = JSON.parse(localStorage.getItem(LAYOUT_KEY)); if (l) return l; } catch {}
  // Default: give the page room. The pages list is also in the title bar's page switcher.
  return { left: innerWidth >= 1500, right: innerWidth >= 1100, ribbon: innerHeight >= 640 };
}
function toggleLayout(k) { const l = layout(); l[k] = !l[k]; applyLayout(l); }
app.toggleLayout = toggleLayout;
onApiError((e) => {
  if (e.code === 'session') sessionLost();
  if (e.code === 'signin') ensureSignedIn(true);
});

// Each site's own colour for the editor (light accent; a light counterpart on dark backgrounds).
function applyAccent(a) {
  if (!a) return;
  const st = document.createElement('style');
  st.id = 'site-accent';
  st.textContent = `:root{--accent:${a.light}}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--accent:${a.dark}}}`;
  document.head.append(st);
}

async function boot() {
  app.info = await get('site/info');
  applyAccent(app.info.accent);
  document.title = `${app.info.name} · Chen Lou Studio`;
  $('#site-name').textContent = app.info.name;
  if (!app.info.exists) return cloneScreen();
  setBulletConfig(app.info.bullets);
  for (const b of [...(app.info.blocks || [])].reverse()) { const i = BLOCKS.findIndex((x) => x.id === b.id); if (i >= 0) BLOCKS.splice(i, 1); BLOCKS.unshift({ ...b, site: true }); }
  setupView();
  document.body.classList.toggle('local-only', !app.info.allowPublish);
  app.auth = app.info.allowPublish ? await get('auth/status').catch(() => ({ signedIn: false })) : { signedIn: true, canPush: true };
  renderUser();
  app.ribbon = new Ribbon($('#ribbon'), ribbonTabs(), app);
  setupSides();
  app.pages = await get('pages');
  renderPages();
  const last = localStorage.getItem(`studio.page.${app.info.id}`);
  const start = app.pages.find((p) => p.path === last) || app.pages.find((p) => p.url === '/') || app.pages[0];
  await openPage(start.path);
  refreshStatus();
  // GitHub is checked at start, on "Check for updates", before and after publishing, and every
  // 15 minutes while the window is in front (one small request; nothing is downloaded unless asked).
  if (app.info.allowPublish) { syncCheck(); setInterval(() => { if (!document.hidden) syncCheck(); }, 15 * 60000); }
  deploy.listeners.add(renderDeploy);
}

// Ask GitHub whether someone else published changes. With nothing local pending they come in by
// themselves (a fast-forward can't lose anything); otherwise a banner offers to review and get them.
async function syncCheck(explicit = false) {
  if (!app.info.allowPublish) return;
  app.remote = 'checking';
  renderSync();
  try { await api('git/fetch', {}); app.remote = 'ok'; } catch (e) {
    app.remote = e.code === 'signin-git' ? 'auth' : 'offline';
    renderSync();
    if (explicit) toast(app.remote === 'auth' ? 'GitHub did not accept the sign-in. Connect GitHub again (account menu).' : "Can't reach GitHub. Your work is safe on this computer; try again when you are online.", 'error', 9000);
    return;
  }
  await refreshStatus();
  if (explicit && app.status && !app.status.behind) toast(app.status.ahead ? 'GitHub has nothing new. Your saved changes are waiting to be published.' : 'Up to date: this computer has everything that is on GitHub.', 'ok', 6000);
  if (explicit && app.status?.behind && (app.status.ahead || !app.status.clean || app.dirty)) return incomingDialog({ onGet: pullLatest, dirty: app.dirty });
  const st = app.status;
  if (st && st.behind > 0 && !st.ahead && st.clean && !app.dirty && !st.merging) {
    try {
      const r = await api('git/pull', {});
      if (!r.conflicts?.length) { toast(`Updated with ${st.behind} new change${st.behind > 1 ? 's' : ''} from GitHub.`, 'ok', 6000); await refreshStatus(); reloadPage(); }
    } catch {}
  }
}

async function pullLatest() {
  await flush();
  if (app.dirty && !(await save())) return;
  const t = toast('Getting the newest version from GitHub…');
  try {
    const r = await api('git/pull', {});
    t.remove();
    if (r.conflicts?.length) { toast('Some of your changes overlap with changes on GitHub. Choose which to keep.', 'error', 9000); gitPanel(app); }
    else toast('Up to date with GitHub', 'ok');
  } catch (e) { t.remove(); toast(e.message, 'error', 9000); }
  await refreshStatus();
  reloadPage();
}
app.pullLatest = pullLatest;
app.syncCheck = syncCheck;

function sessionLost() {
  if (document.querySelector('.session-lost')) return;
  dialog({ title: 'Reconnect Site Studio', className: 'session-lost', body: h('p', {}, 'This window lost its connection to Site Studio (it was restarted). Open Site Studio again from the launcher, then reload this page.'), buttons: [{ label: 'Reload', primary: true, value: true }] }).then(() => location.reload());
}

async function ensureSignedIn(force = false) {
  if (app.auth?.signedIn && app.auth.canPush !== false && !force) return;
  app.auth = await signIn({ ...app.auth, repo: app.info.repo });
  renderUser();
  renderSync();
  app.ribbon?.update(state());
}

// Account: who is connected, whether they can publish, and where the token is kept.
function renderUser() {
  const btn = $('#user');
  if (!app.info.allowPublish) {
    btn.replaceChildren(icon('hard-drive'), h('span', {}, 'This computer only'));
    btn.title = 'Publishing is switched off in this copy of Chen Lou Studio';
    btn.onclick = publishOffDialog;
    return;
  }
  const a = app.auth || {};
  const u = a.user;
  const problem = a.problem === 'expired' ? 'Sign-in expired' : a.canPush === false && u ? 'Cannot publish' : a.problem === 'offline' ? 'Offline' : null;
  btn.classList.toggle('warn', !!problem || !u);
  btn.replaceChildren(...[u ? h('img', { src: u.avatar, alt: '' }) : icon('github'), h('span', {}, u ? `@${u.login}` : 'Connect GitHub'), problem ? h('span', { class: 'badge' }, problem) : null].filter(Boolean));
  btn.title = u ? `GitHub account: @${u.login}${problem ? ` (${problem})` : ''}` : 'Connect GitHub to publish and to get changes others published';
  btn.setAttribute('aria-label', btn.title);
  btn.onclick = () => menu(btn, u ? [
    { label: `Connected as @${u.login}`, icon: 'badge-check', disabled: true, run() {} },
    { label: a.problem === 'expired' ? 'GitHub no longer accepts this sign-in' : a.canPush ? `Can publish to ${app.info.repo}` : a.canPush === false ? `No write access to ${app.info.repo}` : 'Access not checked (offline)', icon: a.canPush ? 'shield-check' : 'shield-alert', disabled: true, run() {} },
    ...(STORED[a.stored] ? [{ label: a.stored === 'existing' ? 'Using the GitHub sign-in saved by Git' : a.stored === 'secure' ? 'Token kept in the credential store' : a.stored === 'plain-text' ? 'Token kept in a plain-text file' : 'Token kept until Studio closes', icon: 'key-round', disabled: true, run() {} }] : []),
    { label: 'Check for updates on GitHub', icon: 'refresh-cw', run: () => syncCheck(true) },
    { label: 'Replace or renew the token…', icon: 'key-round', run: () => ensureSignedIn(true) },
    { label: 'Disconnect GitHub', icon: 'log-out', run: async () => { await api('auth/logout', {}); app.auth = await get('auth/status'); renderUser(); renderSync(); toast('Disconnected. Tokens saved by other tools were left alone.'); } },
  ] : [{ label: 'Connect GitHub…', icon: 'github', run: () => ensureSignedIn(true) }]);
}

function publishOffDialog() {
  return dialog({ title: 'Publishing is switched off', body: h('div', { class: 'form' },
    h('p', {}, 'This copy of Chen Lou Studio saves changes on this computer only. Nothing is sent to GitHub, so the public website does not change.'),
    h('p', {}, 'To publish from this computer: open ', h('code', {}, 'studio/config.json'), ', change ', h('code', {}, '"allowPublish"'), ' to ', h('code', {}, 'true'), ', save it and start Chen Lou Studio again. Then connect GitHub from the account button.'),
    h('p', { class: 'muted' }, 'This copy was set to save on this computer only ("allowPublish": false).')),
  buttons: [{ label: 'Close', primary: true, value: true }] });
}

async function cloneScreen() {
  $('#workspace').replaceChildren(h('div', { class: 'empty-state' }, icon('download', 'big'), h('h2', {}, `${app.info.name} isn't on this computer yet`),
    h('p', {}, `Site Studio will download it from GitHub (${app.info.repo}) into:`), h('code', {}, app.info.root),
    h('button', { class: 'btn primary', type: 'button', onclick: async (e) => {
      e.target.disabled = true;
      app.auth = await get('auth/status');
      if (!app.auth.signedIn) await ensureSignedIn(true);
      try { await api('site/clone', {}); toast('Downloaded', 'ok'); location.reload(); } catch (err) { toast(err.message, 'error'); e.target.disabled = false; }
    } }, icon('download'), ' Download website')));
}

// --- pages ---------------------------------------------------------------------------------------
async function openPage(path, { fromDraft = false } = {}) {
  app.loading = true; // the current canvas is about to go away; nothing may act on it now
  if (app.exploring) explore(false);
  if (app.ed) await flush();
  setBusy(true, 'Opening page…');
  let payload;
  try {
    payload = await get('page', { path, ...(fromDraft ? { draft: '1' } : {}) });
    // Drafts this window made when you switched pages come back silently; older ones (after a crash or
    // a closed window) are offered.
    if (payload.draft && !fromDraft && app.sessionDrafts.has(path)) payload = await get('page', { path, draft: '1' });
    if (payload.draft && !fromDraft) {
      const restore = await dialog({ title: 'Unsaved changes found', body: h('p', {}, `This page has changes from ${new Date(payload.draft.savedAt).toLocaleString()} that were never saved. Restore them?`),
        buttons: [{ label: 'Discard them', value: 'discard', danger: true }, { label: 'Restore', value: 'restore', primary: true }] });
      if (restore === 'restore') payload = await get('page', { path, draft: '1' });
      else if (restore === 'discard') await api('page/discard-draft', { path });
    }
  } catch (e) { setBusy(false); app.loading = false; toast(e.message, 'error'); return; }
  clearTimeout(app._lt);
  clearTimeout(app._zt);
  // Close the text editor first: destroying GrapesJS mid-edit throws inside its text view.
  try { await app.ed?.editor.getEditing()?.getView()?.disableEditing(); } catch {}
  app.ed?.destroy();
  app.ed = null;
  for (const id of ['#style-host', '#sel-host', '#layer-host', '#trait-host', '#block-host']) $(id).replaceChildren();
  $('#gjs').replaceChildren();
  app.payload = payload;
  app.pending = {};
  app.loading = true;
  setDirty(payload.restoredDraft);
  localStorage.setItem(`studio.page.${app.info.id}`, path);
  $('#page-name').textContent = payload.part ? `Site part: ${partLabel(path)}` : payload.title;
  $('#part-back').hidden = !payload.part;
  app.ed = createEditor({
    container: $('#gjs'), payload,
    hosts: { styles: $('#style-host'), selectors: $('#sel-host'), layers: $('#layer-host'), traits: $('#trait-host'), blocks: $('#block-host') },
    onChromeClick,
    onChromeDblclick: (el) => typeAround(el),
    toolbar: toolbarFor,
    onAssets: async (props, editor) => {
      const r = await pickAsset({ kind: 'image' });
      if (r?.[0]) props.select(editor.Assets.add({ src: r[0] }), true);
      else props.close?.();
    },
    onReady: (editor, doc) => {
      app.loading = false;
      wireEditor(editor, doc);
      applyView(doc);
      decorateCollections(doc);
      renderBlocks(editor);
      renderPageSettings();
      if (app.keepScroll != null) doc.scrollingElement.scrollTop = app.keepScroll;
      app.keepScroll = null;
      setBusy(false);
      renderPages();
    },
  });
}

const partLabel = (path) => app.info && ((app.info.parts || []).find((p) => p.file === path)?.label || path.split('/').pop().replace('.html', '').replace(/^\w/, (c) => c.toUpperCase()));

function wireEditor(editor, doc) {
  editor.setDevice(DEVICES.find((d) => d.id === app.device)?.name || 'Desktop');
  setTimeout(fitZoom, 50);
  // The panel is redrawn after a change, but never under someone typing in one of its boxes.
  const typing = () => { const a = document.activeElement; return $('#selinfo').contains(a) && a.matches('input, textarea'); };
  const up = () => { app.ribbon.update(state()); clearTimeout(app._selT); app._selT = setTimeout(() => { if (app.ed?.editor === editor && !typing()) renderSelection(); }, 0); };
  $('#selinfo').onfocusout = up;
  editor.on('component:selected component:deselected component:toggled rte:enable rte:disable', up);
  // 'update' fires only for real (undoable) changes; typing is caught by the frame's input events.
  editor.on('update undo redo', () => { if (!app.loading) setDirty(true); up(); });
  doc.addEventListener('input', () => setDirty(true));
  // GrapesJS forwards frame key events to the main document, where shortcuts() acts on them; here we only
  // stop the browser's own ⌘S (save page) / ⌘K inside the frame.
  doc.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && ['s', 'k'].includes(e.key.toLowerCase())) e.preventDefault(); });
  // Text printed by site code (name in the header, menu, labels): type into the data it comes from.
  doc.addEventListener('dblclick', (e) => {
    if (editor.getEditing() || e.target.closest('.studio-editable-item, .studio-typing') || !e.target.closest('[data-gjs-type="wrapper"] :is(studio-liquid, [data-studio-locked])')) return;
    e.preventDefault(); e.stopPropagation();
    typeAround(e.target);
  }, true);
  dropFiles(editor, doc);
  editor.on('block:drag:stop', (c) => { if (c) choosePicture(firstOf(c), { fresh: true }); });
  // Keep the ribbon showing the formatting under the text cursor.
  let selT = null;
  doc.addEventListener('selectionchange', () => { if (!editor.getEditing()) return; clearTimeout(selT); selT = setTimeout(() => app.ribbon.update(state()), 60); });
  up();
}

// Data-driven blocks (HAIL projects, alumni…): an "+ Add" button on each block and Edit/Delete on each
// item. The buttons live only in the canvas DOM, never in the page model, so they are never saved, and
// they come back whenever GrapesJS re-renders a block (after a move, undo, style change…).
function decorateCollections(doc) {
  const cols = (app.info.collections || []).filter((c) => c.block || c.groups);
  const mk = (cls, label, title, fn) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.title = title;
    b.setAttribute('contenteditable', 'false');
    for (const t of ['mousedown', 'dblclick']) b.addEventListener(t, (e) => { e.preventDefault(); e.stopPropagation(); }, true);
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }, true);
    return b;
  };
  const run = () => {
    const root = doc.querySelector('[data-gjs-type="wrapper"]');
    if (root && !app.payload.part && !doc.querySelector('.studio-add-end')) {
      const row = doc.createElement('div');
      row.className = 'studio-add-row studio-add-end';
      const btn = mk('studio-add', '+ Add to this page', 'Add a section, text, picture or video at the end of the page', () => { ed().select(null); addMenu(canvasAnchor(btn)); });
      row.append(btn);
      root.after(row);
    }
    for (const col of cols) {
      const noun = col.noun || col.label.toLowerCase().replace(/s$/, '');
      for (const block of doc.querySelectorAll(`[data-gjs-type="wrapper"] ${col.block || Object.values(col.groups).join(', ')}`)) {
        if (block.querySelector(':scope > .studio-add') || block.previousElementSibling?.matches?.('.studio-add-row')) continue;
        const g = col.groups && Object.entries(col.groups).find(([, sel]) => block.matches(sel));
        const value = g && block.getAttribute(g[1].replace(/^\[|\]$/g, ''));
        const prefill = g ? (g[0] === 'year' ? { year: value } : { themes: [value] }) : {};
        // data-edit-prefill='{"group":"Ph.D."}' on a list: new items start in that list.
        try { Object.assign(prefill, JSON.parse(block.dataset.editPrefill || '{}')); } catch {}
        const at = block.querySelector(':scope > h2, :scope > h3');
        const btn = mk('studio-add', `+ Add ${noun}`, `Add a new ${noun}`, () => editData(col.id, { addNew: true, prefill }));
        // In a heading if the block has one; otherwise on its own line just above the block, so it never
        // takes a cell of a grid (students) or a row of a list.
        if (at) at.append(btn);
        else { const row = doc.createElement('div'); row.className = 'studio-add-row'; row.setAttribute('contenteditable', 'false'); row.append(btn); block.before(row); }
      }
      if (!col.item) continue;
      const items = [...doc.querySelectorAll(`[data-gjs-type="wrapper"] ${col.item.selector}`)];
      // Which entry an element shows, read when needed: its title may have been retyped since.
      const titleOf = (el) => (el.querySelector(col.item.title) || (el.matches(col.item.title) ? el : null))?.textContent?.trim() || '';
      const ident = (el) => { const title = titleOf(el); const same = [...doc.querySelectorAll(`[data-gjs-type="wrapper"] ${col.item.selector}`)].filter((x) => titleOf(x) === title); return { title, nth: Math.max(0, same.indexOf(el)) }; };
      // The item next to this one in the same list on the page (moves swap with it).
      const sib = (el, dir) => { let s = dir < 0 ? el.previousElementSibling : el.nextElementSibling; while (s && !s.matches(col.item.selector)) s = dir < 0 ? s.previousElementSibling : s.nextElementSibling; return s; };
      for (const item of items) {
        if (item.querySelector(':scope > .studio-item-bar')) continue;
        item.classList.add('studio-editable-item');
        item.title = `Double-click a text to change it, or use Edit for everything in this ${noun}`;
        if (!item.dataset.studioWired) {
          item.dataset.studioWired = '1';
          item.addEventListener('dblclick', async (e) => {
            if (e.target.closest('.studio-typing') || (e.target.closest(col.item.selector) !== item)) return;
            e.preventDefault(); e.stopPropagation();
            const { title, nth } = ident(item);
            const hit = await itemField(col.id, title, nth, e.target, item).catch(() => null);
            if (hit) typeField(hit); else editData(col.id, { focus: title });
          }, true);
        }
        const bar = doc.createElement('span');
        bar.className = 'studio-item-bar';
        bar.setAttribute('contenteditable', 'false');
        const mover = (dir) => async () => { const s = sib(item, dir); if (!s) return toast(dir < 0 ? 'Already first in this list' : 'Already last in this list'); const me = ident(item), o = ident(s); if (await moveItem(col.id, me.title, me.nth, o.title, o.nth)) reloadPage(); };
        bar.append(mk('studio-item-btn', '↑', `Move this ${noun} up`, mover(-1)), mk('studio-item-btn', '↓', `Move this ${noun} down`, mover(1)),
          mk('studio-item-btn', 'Duplicate', `Copy this ${noun}`, async () => { const me = ident(item); if (await duplicateItem(col.id, me.title, me.nth)) reloadPage(); }),
          mk('studio-item-btn', 'Edit', `Edit this ${noun}`, () => editData(col.id, { focus: ident(item).title })),
          mk('studio-item-btn danger', 'Delete', `Delete this ${noun}`, async () => { const me = ident(item); if (await deleteItem(col.id, me.title, me.nth)) reloadPage(); }));
        item.append(bar);
      }
    }
  };
  run();
  // Re-add after GrapesJS re-renders a block; our own insertions settle on the second pass.
  let t = null;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 60); }).observe(doc.body, { childList: true, subtree: true });
}

// --- typing into site data, on the page ------------------------------------------------------------
async function typeField(hit) {
  // In 中文 view, typing over text that has no 中文 yet writes the 中文 field.
  const toZh = VIEW.lang === 'zh' && !hit.el.closest('.t-zh') && hit.zhKey;
  const text = await typeInto(hit.el, { required: hit.required && !toZh });
  if (text == null) return;
  try { await hit.save(toZh || hit.key, text); } catch (e) { toast(e.message, 'error'); return reloadPage(); }
  toast('Saved on this computer. Publish when you are ready.', 'ok', 2200);
  refreshStatus();
  if (hit.around) return app.payload.part ? reloadPage() : refreshChrome();
  if (toZh) return reloadPage();
  // Keep the canvas's own copy of the block in step, so a redraw does not bring the old text back.
  const block = ed()?.getWrapper().find('[data-studio-locked], studio-liquid').find((c) => c.getEl()?.contains(hit.el));
  if (!block) return;
  const copy = block.getEl().cloneNode(true);
  copy.querySelectorAll('.studio-add, .studio-add-row, .studio-item-bar').forEach((n) => n.remove());
  copy.querySelectorAll('.studio-editable-item').forEach((n) => { n.classList.remove('studio-editable-item'); n.removeAttribute('data-studio-wired'); n.removeAttribute('title'); });
  block.set('content', copy.innerHTML, { silent: true });
}

const AROUND = ['_data/author.yml', '_data/navigation.yml', '_data/i18n.yml'];
// Text around the page content: its title, the profile, the menu, small labels.
async function typeAround(el) {
  document.querySelectorAll('.menu').forEach((m) => m.remove());
  const title = el.closest('.page__title');
  if (title && !app.payload.part) {
    const zh = VIEW.lang === 'zh';
    const span = title.querySelector(zh ? '.t-zh, .t-fallback' : '.t-en, .t-fallback') || title;
    const text = await typeInto(span, { required: true });
    if (text == null) return;
    app.pending[zh ? 'title_zh' : 'title'] = text;
    setDirty(true);
    renderPageSettings();
    return refreshChrome();
  }
  const hit = await siteField(AROUND, el, el.closest('li, a, h2, button, address, footer, aside, header'));
  if (hit) return typeField({ ...hit, around: true });
  if (el.closest('.site-footer') && !app.payload.part) return openPart('footer');
  const locked = ed()?.getSelected();
  const col = locked && lockedCollection(locked);
  if (col) return editData(col.id);
  toast('This text is put together by the site (for example a date), so it cannot be typed here.');
}

// A place in the page, as an anchor for a menu in the outer window.
function canvasAnchor(el) {
  const f = ed().Canvas.getFrameEl();
  return { focus() {}, getBoundingClientRect() { const b = f.getBoundingClientRect(), z = b.width / f.offsetWidth, r = el.getBoundingClientRect(); return { left: b.left + r.left * z, bottom: b.top + r.bottom * z }; } };
}

function setDirty(v) {
  app.dirty = !!v;
  $('#save-state').textContent = v ? 'Unsaved changes' : 'Saved';
  $('#save-state').className = v ? 'dirty' : 'clean';
  $('#btn-save').disabled = !v;
  if (v) scheduleDraft();
}

let draftTimer = null;
function scheduleDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 2500);
}

function currentTree() {
  const editor = app.ed.editor;
  const editing = editor.getEditing();
  const rteEl = editor.RichTextEditor.globalRte?.el;
  return app.ed.tree(editing && rteEl ? { comp: editing, html: rteEl.innerHTML } : null);
}

async function saveDraft() {
  if (!app.ed?.isReady() || !app.dirty) return;
  try {
    const r = await api('page/draft', { loadId: app.payload.loadId, tree: currentTree(), front: app.pending });
    if (!r.clean) app.sessionDrafts.add(app.payload.path); else app.sessionDrafts.delete(app.payload.path);
    if (app.dirty) $('#save-state').textContent = r.clean ? 'No changes' : `Unsaved · draft kept ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch (e) { $('#save-state').textContent = 'Draft not saved: ' + e.message; }
}

async function flush() {
  clearTimeout(draftTimer);
  if (app.dirty) await saveDraft();
}
app.flush = flush;

async function save({ force = false } = {}) {
  if (!app.ed?.isReady()) return false;
  clearTimeout(draftTimer);
  try {
    const r = await api('page/save', { loadId: app.payload.loadId, tree: currentTree(), front: app.pending, force });
    Object.assign(app.payload.front, app.pending);
    app.pending = {};
    app.sessionDrafts.delete(app.payload.path);
    setDirty(false);
    toast(r.changed ? 'Saved to your computer. Publish when you are ready.' : 'No changes to save.', 'ok');
    refreshStatus();
    return true;
  } catch (e) {
    if (e.status === 409) {
      const c = await dialog({ title: 'This page changed elsewhere', body: h('p', {}, 'The file was changed outside this window since you opened it (for example by a git pull). What should happen?'),
        buttons: [{ label: 'Reload page (lose my edits)', value: 'reload', danger: true }, { label: 'Keep my version', value: 'force', primary: true }] });
      if (c === 'force') return save({ force: true });
      if (c === 'reload') { setDirty(false); await api('page/discard-draft', { path: app.payload.path }); return openPage(app.payload.path); }
    } else toast(e.message, 'error', 9000);
    return false;
  }
}

async function reloadPage() {
  if (!app.payload) return;
  app.keepScroll = app.ed?.doc()?.scrollingElement?.scrollTop ?? null;
  if (app.dirty) { await saveDraft(); return openPage(app.payload.path, { fromDraft: true }); }
  return openPage(app.payload.path);
}
app.reloadPage = reloadPage;

async function refreshChrome() {
  if (!app.ed || app.payload.part) return;
  try { app.ed.setChrome(await api('page/chrome', { path: app.payload.path, front: app.pending })); } catch (e) { toast(e.message, 'error'); }
}

async function refreshStatus() {
  try { app.status = await get('git/status'); } catch { return; }
  renderSync();
}

// The website's state in plain words (status bar and banner); the branch and ↑/↓ counts stay
// available for whoever wants the Git view.
function syncState(st = app.status) {
  if (!st) return null;
  const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  const local = st.files.length;
  if (st.merging || st.files.some((f) => f.conflicted)) return { kind: 'conflict', icon: 'circle-alert', text: 'Overlapping changes need a decision' };
  if (!app.info.allowPublish) return { kind: 'local', icon: 'hard-drive', text: local ? `${n(local, 'file')} changed on this computer` : 'Saved on this computer' };
  if (app.remote === 'checking') return { kind: 'checking', icon: 'loader', text: 'Checking GitHub…' };
  const remote = app.remote === 'offline' ? ' · offline' : app.remote === 'auth' || app.auth?.problem === 'expired' ? ' · GitHub sign-in expired' : !app.auth?.signedIn ? ' · GitHub not connected' : '';
  if (st.behind && (st.ahead || local)) return { kind: 'diverged', icon: 'git-merge', text: `GitHub has ${n(st.behind, 'newer change')}; yours are not published yet${remote}` };
  if (st.behind) return { kind: 'behind', icon: 'cloud-download', text: `GitHub has ${n(st.behind, 'newer change')}${remote}` };
  if (st.ahead && !local) return { kind: 'ahead', icon: 'cloud-upload', text: `${n(st.ahead, 'saved version')} not published${remote}` };
  if (local) return { kind: 'modified', icon: 'pencil', text: `${n(local, 'changed file')} not published${remote}` };
  if (remote) return { kind: app.remote === 'offline' ? 'offline' : 'auth', icon: app.remote === 'offline' ? 'wifi-off' : 'key-round', text: `Everything saved is published${remote}` };
  return { kind: 'ok', icon: 'circle-check', text: app.remote === 'ok' ? 'Up to date with GitHub' : 'Everything saved is published' };
}

function renderSync() {
  const st = app.status;
  if (!st) return;
  const live = st.branch === 'main' || st.branch === 'master';
  const s = syncState(st);
  $('#sb-branch').replaceChildren(icon('git-branch'), ` ${st.branch}`, st.upstream ? h('span', { class: 'ab', title: 'Versions not yet on GitHub / newer on GitHub' }, ` ↑${st.ahead} ↓${st.behind}`) : h('span', { class: 'ab' }, ' (not on GitHub yet)'));
  $('#sb-changes').replaceChildren(icon(s.icon), ` ${s.text}`);
  $('#sb-changes').dataset.kind = s.kind;
  $('#sb-changes').title = 'Open Git & GitHub (changes, history, branches)';
  const pending = st.files.length + st.ahead;
  $('#btn-publish').classList.toggle('attention', pending > 0 && app.info.allowPublish);
  $('#btn-publish').title = !app.info.allowPublish ? 'Publishing is switched off on this computer' : pending ? 'Review your saved changes and put them on the website' : 'Nothing new to publish';
  const warn = $('#branch-warn');
  warn.hidden = live;
  warn.textContent = live ? '' : `Branch "${st.branch}": not the live site`;
  const banner = $('#sync-banner');
  banner.hidden = !(st.behind > 0) || st.merging || banner.dataset.dismissed === String(st.behind);
  if (st.behind > 0) banner.replaceChildren(icon('cloud-download'), h('span', {}, s.kind === 'diverged' ? `GitHub has ${st.behind} newer change${st.behind > 1 ? 's' : ''} from someone else, and you have changes that are not published yet. Getting them combines both; nothing is lost.` : `GitHub has ${st.behind} newer change${st.behind > 1 ? 's' : ''} to this website (someone else published).`),
    h('button', { class: 'btn small', type: 'button', onclick: () => incomingDialog({ onGet: pullLatest, dirty: app.dirty }) }, 'See what changed'),
    h('button', { class: 'btn small primary', type: 'button', onclick: pullLatest }, 'Get them now'),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Dismiss', onclick: () => { banner.hidden = true; banner.dataset.dismissed = String(st.behind); } }, icon('x')));
  if (st.merging) { banner.hidden = false; banner.replaceChildren(icon('circle-alert'), h('span', {}, 'Some of your changes and GitHub\'s changed the same lines. Choose which to keep before publishing.'), h('button', { class: 'btn small primary', type: 'button', onclick: () => gitPanel(app) }, 'Resolve')); }
}

function renderDeploy(d = deploy.state) {
  const el = $('#sb-deploy');
  if (!el) return;
  el.hidden = !d;
  if (!d) return;
  el.dataset.phase = d.phase;
  el.replaceChildren(icon({ pending: 'loader', ok: 'globe', failed: 'circle-x', unknown: 'cloud-check' }[d.phase] || 'globe'), ` ${d.text}`);
  el.title = `Published ${d.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · version ${String(d.head || '').slice(0, 7)}${d.error ? ` · ${d.error}` : ''}`;
  el.onclick = () => menu(el, [
    ...(d.siteUrl ? [{ label: 'Open the public website', icon: 'external-link', run: () => window.open(d.siteUrl, '_blank', 'noopener') }] : []),
    { label: 'Open the repository on GitHub', icon: 'github', run: () => window.open(`https://github.com/${app.info.repo}/commit/${d.head}`, '_blank', 'noopener') },
    ...(d.url ? [{ label: 'Rebuild details on GitHub', icon: 'list', run: () => window.open(d.url, '_blank', 'noopener') }] : []),
  ]);
}
app.refreshStatus = refreshStatus;

function setBusy(on, label = '') {
  $('#canvas-busy').hidden = !on;
  $('#canvas-busy span').textContent = label;
}

// --- chrome (header/footer/hero) -----------------------------------------------------------------
function onChromeClick(el) {
  const parts = app.info.parts || [];
  const at = canvasAnchor(el);
  const typeHere = el.textContent.trim() && !el.closest('img') ? [{ label: 'Change this text (or double-click it)', icon: 'pencil', run: () => typeAround(el) }] : [];
  if (el.closest('footer, .site-footer, .page__footer')) return openPart('footer');
  if (el.closest('.page__title')) { showRight('page'); return toast('Double-click the title to type, or change it (English and 中文) in Page settings on the right.'); }
  if (el.closest('.fab-stack, dialog')) return openPart('fab');
  if (el.closest('.sidebar, aside')) {
    return menu(at, [
      ...(el.closest('.author__avatar') ? [{ label: 'Change the photo', icon: 'image', run: changePortrait }] : typeHere),
      { label: 'Edit sidebar layout', icon: 'panel-left', run: () => openPart('sidebar') },
      ...(app.info.hasConfigFields ? [{ label: 'Edit profile details (name, title, photo, office)', icon: 'user-round', run: editConfigFields }] : []),
      ...(app.info.collections || []).filter((c) => c.id === 'author_links').map((c) => ({ label: 'Edit profile links', icon: 'link', run: () => editData(c.id) })),
    ]);
  }
  if (el.closest('.masthead__link, .masthead__dropdown, .mobile-nav, .masthead__nav')) {
    const href = el.closest('a')?.getAttribute('href')?.split('#')[0];
    const page = app.pages.find((p) => p.url === href && p.path !== app.payload.path);
    return menu(at, [...(page ? [{ label: `Open “${page.title}”`, icon: 'file-text', run: () => openPage(page.path) }] : []), ...(el.closest('a') ? typeHere : []),
      { label: 'Edit menu items', icon: 'navigation', run: async () => { if (await editNav()) refreshChrome(); } }]);
  }
  if (el.closest('nav, .masthead, header, .site-header, .navbar')) {
    return menu(at, [
      ...typeHere,
      { label: 'Edit menu items', icon: 'navigation', run: async () => { if (await editNav()) refreshChrome(); } },
      ...(app.info.hasConfigFields ? [{ label: 'Edit name and title (profile details)', icon: 'user-round', run: editConfigFields }] : []),
      ...parts.filter((p) => /header|masthead/i.test(p.file)).map((p) => ({ label: 'Edit header layout (logo, text)', icon: 'panel-top', run: () => openPage(p.file) })),
    ]);
  }
  if (el.closest('[class*="hero"]')) { showRight('page'); return toast('Edit the banner in Page settings on the right.'); }
  toast('This part comes from the site layout. Use Site → Header/Footer to edit it.');
}

function openPart(kind) {
  const p = (app.info.parts || []).find((x) => x.file.includes(kind));
  if (!p) return toast(`No ${kind} file on this site.`, 'error');
  return openPage(p.file);
}

async function changePortrait() {
  const r = await pickAsset({ kind: 'image', title: 'Choose the profile photo' });
  if (!r?.[0]) return;
  await api('config-fields', { changes: [{ file: '_data/author.yml', path: ['portrait'], value: r[0] }] });
  toast('Photo changed', 'ok');
  refreshStatus();
  refreshChrome();
}

async function editConfigFields() {
  const fields = await get('config-fields');
  const pick = (kind) => async () => (await pickAsset({ kind }))?.[0];
  const r = await formDialog('Profile details', fields.map((f, i) => ({ key: String(i), label: f.label, value: f.value, type: f.type || 'text', ...(['image', 'file'].includes(f.type) ? { pick: pick(f.type) } : {}) })), { wide: true, intro: 'Shown in the sidebar on every page.' });
  if (!r) return;
  const changes = fields.map((f, i) => ({ path: f.path, file: f.file, value: r[i] })).filter((c, i) => String(c.value) !== String(fields[i].value));
  if (!changes.length) return;
  await api('config-fields', { changes });
  toast('Profile details saved', 'ok');
  refreshStatus();
  if (app.payload.part || changes.some((c) => c.path[0] === 'cv_pdf')) reloadPage(); else refreshChrome();
}

// --- side panels ---------------------------------------------------------------------------------
function setupSides() {
  // GrapesJS ends text editing on any mousedown in the page; the ribbon, menus and dialogs act on
  // the text being edited, so their clicks must not reach it.
  for (const sel of ['#ribbon', '#modal-root', '#toasts']) document.querySelector(sel).addEventListener('mousedown', (e) => e.stopPropagation());
  document.querySelectorAll('.side-tabs').forEach((bar) => bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pane]');
    if (!b) return;
    const side = bar.closest('.side');
    side.querySelectorAll('.side-tabs [data-pane]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    side.querySelectorAll('.pane').forEach((p) => { p.hidden = p.id !== `pane-${b.dataset.pane}`; });
  }));
  applyLayout(layout());
  for (const k of ['left', 'right', 'ribbon']) $(`#tg-${k}`).onclick = () => toggleLayout(k);
  $('#page-filter').addEventListener('input', renderPages);
  $('#btn-new-page').onclick = newPage;
  $('#btn-save').onclick = () => save();
  $('#btn-publish').onclick = publish;
  $('#btn-preview').onclick = preview;
  $('#btn-explore').onclick = () => explore();
  $('#part-back').onclick = () => { const last = app.pages.find((p) => p.url === '/') || app.pages[0]; openPage(last.path); };
  $('#page-switch').onclick = () => menu($('#page-switch'), app.pages.map((p) => ({ label: p.title, icon: 'file-text', active: p.path === app.payload?.path, run: () => openPage(p.path) })));
  $('#sb-device').onclick = () => menu($('#sb-device'), DEVICES.map((d) => ({ label: d.name, icon: deviceIcon(d.id), active: d.id === app.device, run: () => setDevice(d.id) })));
  $('#sb-changes').onclick = () => gitPanel(app);
  $('#sb-branch').onclick = () => gitPanel(app);
  $('#sb-sync').onclick = () => syncCheck(true);
  document.addEventListener('keydown', shortcuts);
  window.addEventListener('beforeunload', (e) => {
    if (!app.dirty || !app.payload) return;
    fetch('/__studio/api/page/draft', { method: 'POST', keepalive: true, headers: { 'X-Studio': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ loadId: app.payload.loadId, tree: currentTree(), front: app.pending }) });
    e.preventDefault();
  });
}

function showRight(pane) {
  if (!layout().right) toggleLayout('right');
  document.querySelector(`.side.right [data-pane="${pane}"]`)?.click();
}

function renderPages() {
  const q = $('#page-filter').value.toLowerCase();
  // Home first, the "page not found" page last; the others as the site lists them.
  const rank = (p) => (p.url === '/' ? 0 : /404/.test(p.url) ? 2 : 1);
  const list = app.pages.filter((p) => (p.title + p.url).toLowerCase().includes(q)).sort((x, y) => rank(x) - rank(y));
  $('#page-list').replaceChildren(...(list.length ? [] : [h('p', { class: 'empty-pane' }, 'No page matches.')]), ...list.map((p) => h('button', {
    type: 'button', class: `page-item ${p.path === app.payload?.path ? 'on' : ''}`, onclick: () => openPage(p.path), title: p.path,
  }, icon('file-text'), h('span', { class: 't' }, p.title), h('span', { class: 'u', title: p.alsoAt?.length ? `Also shown at ${p.alsoAt.join(', ')} (kept in sync automatically)` : null }, [p.url, ...(p.alsoAt || [])].join(' · ')), p.draft ? h('span', { class: 'dot', title: 'Unsaved draft' }) : null)),
  h('div', { class: 'pane-label' }, 'Site parts'),
  ...(app.info.parts || []).map((p) => h('button', { type: 'button', class: `page-item ${p.file === app.payload?.path ? 'on' : ''}`, onclick: () => openPage(p.file) }, icon(/footer/.test(p.file) ? 'panel-bottom' : /sidebar/.test(p.file) ? 'panel-left' : 'panel-top'), h('span', { class: 't' }, p.label), h('span', { class: 'u' }, p.file))));
}

function renderBlocks(editor) {
  const bm = editor.Blocks;
  const ico = (n) => `<svg class="ico"><use href="#i-${n}"/></svg>`;
  const add = (b, category) => { icon(b.icon); bm.add(b.id, { label: b.label, media: ico(b.icon), content: b.html, category, activate: true, select: true }); };
  BLOCKS.filter((b) => b.site).forEach((b) => add(b, `${app.info.name} blocks`));
  add({ id: 'picture', label: 'Picture', icon: 'image', html: media.figure(PLACEHOLDER_IMG) }, `${app.info.name} blocks`);
  BLOCKS.filter((b) => !b.site).forEach((b) => add(b, 'More blocks'));
  sectionTemplates(editor).forEach((b) => add(b, 'Ready-made sections'));
  pageSectionBlocks(editor).forEach((b) => add(b, 'Copies of this page’s sections'));
  bm.render();
  // Clicking a block (instead of dragging) adds it after the selection.
  $('#block-host').onclick = (e) => {
    const el = e.target.closest('.gjs-block');
    const b = el && bm.getAll().find((x) => x.getLabel?.() === el.getAttribute('title') || x.get('label') === el.textContent.trim());
    if (b) insertBlock(b.get('content'));
  };
  // Site items are cloned from the page, so they are inserted by click instead of drag.
  $('#block-extra').replaceChildren(h('div', { class: 'pane-label' }, 'Add to this page'), ...availableCards(editor, app.info.cards || []).map((def) =>
    h('button', { type: 'button', class: 'btn block-btn', onclick: () => addCard(editor, def, findCard(editor.getSelected(), [def])?.comp) }, icon(def.icon || 'plus'), ` ${def.label}`)),
  h('div', { class: 'pane-label' }, 'Media'),
  ...[['image', 'Image', insertImage], ['images', 'Gallery', insertGallery], ['film', 'Video file', insertVideo], ['youtube', 'YouTube', () => insertEmbed('youtube')], ['linkedin', 'LinkedIn post', () => insertEmbed('linkedin')], ['frame', 'Embed', () => insertEmbed('iframe')]].map(([i, l, fn]) => h('button', { type: 'button', class: 'btn block-btn', onclick: fn }, icon(i), ` ${l}`)));
}

// Insert, then go straight on: text is ready to type, a picture is chosen first.
function insertBlock(html) {
  const added = insertHtml(ed(), html);
  setDirty(true);
  if (added && !choosePicture(added, { fresh: added.get('tagName') === 'figure' }) && langKids(added).length) editText(added);
  return added;
}

// A block with an empty picture: ask which one. `fresh`: just added, so cancelling removes a lone picture.
function choosePicture(comp, { fresh = false } = {}) {
  const img = [comp, ...(comp.find?.('img') || [])].find((c) => c.getAttributes().src === PLACEHOLDER_IMG);
  if (!img) return false;
  pickAsset({ kind: 'image' }).then((r) => { if (r?.[0]) img.set('src', r[0]); else if (fresh && comp.get('tagName') === 'figure') comp.remove(); setDirty(true); });
  return true;
}

function addMenu(anchor) {
  const b = (id) => { const x = BLOCKS.find((y) => y.id === id); return { label: x.label, icon: x.icon, run: need(() => insertBlock(x.html)) }; };
  const t = sectionTemplates(ed()).filter((x) => ['sec-media', 'sec-cards'].includes(x.id)).map((x) => ({ label: x.label, icon: x.icon, run: need(() => insertBlock(x.html)) }));
  return menu(anchor, [...['section', 'heading', 'text', 'bullets'].map(b), '-', { label: 'Picture', icon: 'image', run: need(insertImage) }, { label: 'Gallery', icon: 'images', run: need(insertGallery) }, { label: 'YouTube video', icon: 'youtube', run: need(() => insertEmbed('youtube')) }, { label: 'Video file', icon: 'film', run: need(insertVideo) }, '-',
    ...t, ...['columns', 'callout', 'quote', 'button', 'table', 'divider'].map(b)]);
}

// The small bar on the selected block.
function toolbarFor(c) {
  const type = c.get('type');
  const b = (i, title, command, attributes = {}) => { icon(i); return { label: `<svg class="ico" aria-hidden="true"><use href="#i-${i}"/></svg>`, attributes: { title, 'aria-label': title, ...attributes }, command }; };
  const text = langKids(c).length || ['text', 'studio-list'].includes(type);
  const col = type === 'studio-locked' && lockedCollection(c);
  return [
    c.parent() && c.parent() !== ed()?.getWrapper() ? b('square-arrow-up', 'Select the block around this one', () => { const p = c.parent(); if (p) ed().select(p); }) : null,
    text ? b('pencil', 'Type in this text', () => editText(c)) : null,
    type === 'image' ? b('image', 'Replace this picture', () => replaceImage()) : null,
    col ? b('database', `Edit ${col.label.toLowerCase()}`, () => editData(col.id)) : null,
    b('arrow-up', 'Move up', () => move(-1)), b('arrow-down', 'Move down', () => move(1)),
    b('move', 'Drag to another place', 'tlb-move', { class: 'gjs-no-touch-actions', draggable: true }),
    b('plus', 'Add something below', () => addMenu(document.querySelector('.gjs-toolbar'))),
    c.get('copyable') === false ? null : b('copy', 'Duplicate', () => duplicate(c)),
    b('trash-2', 'Delete', () => removeSel()),
  ].filter(Boolean);
}

// Pictures dropped from the desktop, or pasted, are uploaded and placed where they land.
function dropFiles(editor, doc) {
  const files = (dt) => [...(dt?.files || [])].filter((f) => f.type.startsWith('image/'));
  const has = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  const root = () => doc.querySelector('[data-gjs-type="wrapper"]');
  const place = async (list) => {
    const t = toast(`Adding ${list.length} picture${list.length > 1 ? 's' : ''}…`, 'info', 60000);
    try {
      const urls = [];
      for (const f of list) urls.push((await uploadFile(f, { kind: 'image' })).url);
      insertHtml(editor, urls.length > 1 ? media.gallery(urls) : media.figure(urls[0]));
      setDirty(true);
      refreshStatus();
    } catch (e) { toast(e.message, 'error', 9000); } finally { t.remove(); }
  };
  doc.addEventListener('dragover', (e) => { if (!has(e)) return; e.preventDefault(); e.stopImmediatePropagation(); root()?.classList.add('studio-drop'); }, true);
  doc.addEventListener('dragleave', (e) => { if (!e.relatedTarget) root()?.classList.remove('studio-drop'); }, true);
  doc.addEventListener('drop', (e) => {
    root()?.classList.remove('studio-drop');
    if (!has(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const list = files(e.dataTransfer);
    if (!list.length) return toast('Only pictures can be dropped here. For other files use Insert → Add files.', 'error');
    let comp = null;
    editor.getWrapper().onAll((c) => { if (c.get('selectable') && c.getEl()?.contains?.(e.target)) comp = c; });
    editor.select(comp === editor.getWrapper() ? null : comp);
    place(list);
  }, true);
  doc.addEventListener('paste', (e) => { const list = files(e.clipboardData); if (!list.length || e.clipboardData.types.includes('text/html')) return; e.preventDefault(); e.stopImmediatePropagation(); place(list); }, true);
}

function renderPageSettings() {
  pageSettings($('#pane-page'), {
    info: app.info, payload: app.payload, pending: app.pending,
    onChange: () => { setDirty(true); clearTimeout(app._chromeT); app._chromeT = setTimeout(refreshChrome, 500); },
    onHeroData: refreshChrome,
  });
}

function renderSelection() {
  const host = $('#selinfo');
  const ed = app.ed?.editor;
  const sel = ed?.getSelected();
  if (!sel || sel === ed.getWrapper()) { host.replaceChildren(h('p', { class: 'muted' }, 'Click something on the page to select it. Double-click text to type.')); return; }
  const type = sel.get('type');
  const tag = sel.get('tagName');
  const name = friendlyName(sel);
  const card = findCard(sel, app.info.cards || []);
  const btn = (i, label, fn, cls = '') => h('button', { type: 'button', class: `btn small ${cls}`, onclick: fn }, icon(i), ` ${label}`);
  // Where am I: every enclosing block, click one to select it (sections, boxes, lists…).
  const chain = ancestors(sel, ed.getWrapper());
  const rows = [h('nav', { class: 'crumbs', 'aria-label': 'Selected block and the blocks around it' }, h('button', { type: 'button', class: 'crumb', onclick: () => ed.select(null) }, 'Page'),
    ...chain.map((c, i) => {
      // Nested boxes often share one heading: name it once, on the outermost.
      const label = crumbLabel(c, friendlyName);
      const plain = i > 0 && label === crumbLabel(chain[i - 1], friendlyName) ? label.split(':')[0] : label;
      return h('button', { type: 'button', class: `crumb ${c === sel ? 'on' : ''}`, title: 'Select this block', onclick: () => ed.select(c) }, plain);
    }))];
  rows.push(h('div', { class: 'sel-name' }, icon(typeIcon(type, tag)), h('strong', {}, name), h('code', {}, `<${tag || 'div'}>`)));
  if (langKids(sel).length) rows.push(languageFields(sel));
  if (type === 'image') {
    rows.push(h('img', { class: 'thumb', src: sel.get('src'), alt: '' }), btn('image', 'Replace image', replaceImage));
    const alt = h('input', { type: 'text', value: sel.getAttributes().alt || '', 'aria-label': 'Description for screen readers', oninput: () => sel.addAttributes({ alt: alt.value }) });
    rows.push(h('div', { class: 'field' }, h('label', {}, 'Image description (alt text)'), alt));
  }
  if (['image', 'studio-embed', 'studio-video'].includes(type)) rows.push(h('p', { class: 'muted small' }, 'Drag the square handles on its edges to resize.'));
  if (type === 'studio-video') rows.push(btn('film', 'Replace video', replaceVideo));
  if (type === 'studio-embed') rows.push(btn('pencil', 'Change embed', () => changeEmbed(sel)));
  if (tag === 'a' || type === 'link') rows.push(btn('link', 'Edit link', editLink));
  rows.push(...attrFields(sel));
  if (type === 'studio-locked' || type === 'studio-liquid' || type === 'studio-raw') {
    rows.push(h('p', { class: 'muted' }, 'This block is generated from site data or code, so it is kept exactly as written.'));
    const col = lockedCollection(sel);
    if (col) rows.push(btn('database', `Edit ${col.label.toLowerCase()}`, () => editData(col.id)));
    rows.push(btn('code-xml', 'Edit code', () => editLockedCode(sel)));
  }
  // A heading leads a sub-section (it and everything up to the next heading like it).
  const group = headingGroup(sel);
  if (group && group.items.length > 1) {
    rows.push(h('div', { class: 'pane-label' }, `Sub-section “${textOf(sel).slice(0, 40)}” (${group.items.filter((c) => !['comment', 'textnode'].includes(c.get('type'))).length} blocks)`),
      h('div', { class: 'row gap wrap' },
        btn('square-dashed-mouse-pointer', 'Select all', () => ed.select(group.items.filter((c) => c.get('selectable') !== false && !['comment', 'textnode'].includes(c.get('type'))))),
        btn('arrow-up', 'Move up', () => { if (!moveGroup(headingGroup(sel), -1)) toast('Already first in its section'); setDirty(true); }),
        btn('arrow-down', 'Move down', () => { if (!moveGroup(headingGroup(sel), 1)) toast('Already last in its section'); setDirty(true); }),
        btn('copy', 'Duplicate', () => { const c = duplicateGroup(headingGroup(sel)); ed.select(c[0]); setDirty(true); }),
        btn('trash-2', 'Delete', async () => { if (await confirmDialog('Delete sub-section', `Delete “${textOf(sel).slice(0, 60)}” and everything under it?`, { okLabel: 'Delete', danger: true })) { removeGroup(headingGroup(sel)); setDirty(true); } }, 'danger')));
  }
  // Detail lines: a row of small pieces like "October 2024 • Distinguished Visit • WKWSCI, NTU".
  const row = detailRow(sel);
  if (row) rows.push(h('div', { class: 'row gap wrap' }, btn('plus', 'Add detail', () => addDetail(row, sel))));
  if (card) rows.push(h('div', { class: 'row gap wrap' }, btn('plus', `New ${card.def.label.toLowerCase()}`, () => addCard(ed, card.def, card.comp)), btn('copy', `Duplicate ${card.def.label.toLowerCase()}`, () => duplicate(card.comp))));
  rows.push(h('div', { class: 'row gap wrap' }, btn('arrow-up', 'Up', () => move(-1)), btn('arrow-down', 'Down', () => move(1)), card ? null : btn('copy', 'Duplicate', () => duplicate()), btn('trash-2', 'Delete', removeSel)));
  if (!['studio-liquid', 'studio-raw'].includes(type)) rows.push(spacingFields(sel));
  host.replaceChildren(...rows);
  // GrapesJS's generic id/title fields only make sense for embeds, videos, links and images.
  $('#trait-host').hidden = !['studio-embed', 'studio-video', 'link', 'image'].includes(type);
}

// innerText skips hidden text, so a bilingual heading is named in the language being shown.
const textOf = (c) => { const el = c.getEl(); return (el?.innerText ?? el?.textContent ?? '').replace(/\s+/g, ' ').trim(); };

// English and 中文 of the selected block next to each other, whichever one the page shows.
function languageFields(host) {
  const st = hostState(host);
  const plain = (c) => !c || !/<(?!br)/i.test(c.getInnerHTML());
  const textIn = (c) => { const t = document.createElement('template'); t.innerHTML = c ? c.getInnerHTML().replace(/<br\s*\/?>/gi, '\n') : ''; return t.content.textContent; };
  const field = (lang, label, comp) => {
    if (!plain(comp) || (!comp && !plain(enOf(host)))) return h('div', { class: 'field' }, h('label', {}, label), h('button', { type: 'button', class: 'btn small', onclick: () => { setLang(lang); editText(host); } }, icon('pencil'), comp ? ' Edit on the page' : ' Add 中文 on the page'));
    const t = h('textarea', { rows: Math.min(8, 2 + Math.floor(textIn(comp).length / 45)), 'aria-label': `${label} text`, placeholder: lang === 'zh' ? 'The website shows the English until you add 中文' : '' }, textIn(comp));
    t.addEventListener('change', () => {
      const html = t.value.trim().replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]).replace(/\n/g, '<br>');
      if (!html && !comp) return;
      const c = comp || addChinese(host);
      c.unset('studioCopy');
      c.components(html);
      setDirty(true);
    });
    return h('div', { class: 'field' }, h('label', {}, label), t);
  };
  return h('div', { class: 'lang-fields' }, st ? h('span', { class: `tr ${st.kind}` }, st.label) : null, field('en', 'English', enOf(host)), field('zh', '中文', zhOf(host)));
}

// Text that lives in attributes: search-box hints and screen-reader labels, in English and Chinese
// (the site swaps data-placeholder-zh / data-label-zh in when the visitor picks 中文).
function attrFields(comp) {
  const a = comp.getAttributes();
  const pairs = [];
  if (comp.get('tagName') === 'input' || 'placeholder' in a) pairs.push(['placeholder', 'Hint inside the box (English)'], ['data-placeholder-zh', 'Hint inside the box (中文)']);
  if ('aria-label' in a) pairs.push(['aria-label', 'Screen-reader label (English)'], ['data-label-zh', 'Screen-reader label (中文)']);
  return pairs.map(([key, label]) => {
    const input = h('input', { type: 'text', value: a[key] || '', 'aria-label': label, oninput: () => { comp.addAttributes({ [key]: input.value }); if (key === 'placeholder') comp.getEl()?.setAttribute('placeholder', input.value); setDirty(true); } });
    return h('div', { class: 'field' }, h('label', {}, label), input);
  });
}

// Canvas preview: which language and which theme the page is shown in. Editing in 中文 view changes
// the Chinese text (the site keeps both languages side by side in every heading and paragraph).
const VIEW = { lang: localStorage.getItem('studio.viewLang') || 'en', theme: localStorage.getItem('studio.viewTheme') || 'light' };
function applyView(doc = app.ed?.editor?.Canvas.getDocument()) {
  const root = doc?.documentElement;
  if (root) {
    if (VIEW.lang === 'zh') { root.dataset.lang = 'zh'; root.lang = 'zh-Hans'; } else { delete root.dataset.lang; root.lang = 'en'; }
    root.dataset.theme = VIEW.theme;
  }
  $('#tg-lang').textContent = VIEW.lang === 'zh' ? '中文' : 'EN';
  $('#tg-lang').setAttribute('aria-pressed', String(VIEW.lang === 'zh'));
  $('#tg-lang').title = VIEW.lang === 'zh' ? 'Showing the Chinese text: typing changes 中文. Click for English.' : 'Showing the English text: typing changes English. Click for 中文.';
  $('#tg-dark').setAttribute('aria-pressed', String(VIEW.theme === 'dark'));
  document.body.dataset.viewLang = VIEW.lang;
}
function setLang(lang) { VIEW.lang = lang; localStorage.setItem('studio.viewLang', lang); applyView(); }
function setupView() {
  $('#tg-lang').onclick = () => { setLang(VIEW.lang === 'zh' ? 'en' : 'zh'); toast(VIEW.lang === 'zh' ? 'Showing 中文: your edits change the Chinese text.' : 'Showing English: your edits change the English text.'); };
  $('#tg-dark').onclick = () => { VIEW.theme = VIEW.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('studio.viewTheme', VIEW.theme); applyView(); };
  applyView();
}

// Space above/below, padding, gap and width, with the current value shown; typing "20" means 20px.
function spacingFields(comp) {
  const el = comp.getEl();
  const cs = el && el.nodeType === 1 ? el.ownerDocument.defaultView.getComputedStyle(el) : null;
  const flexy = cs && /flex|grid/.test(cs.display);
  const fields = SPACING.filter(([prop]) => prop !== 'gap' || flexy).map(([prop, label]) => {
    const own = comp.getStyle()[prop] || '';
    const round = (v) => String(v).replace(/(\d+\.\d+)px/g, (_m, n) => `${Math.round(parseFloat(n))}px`);
    const now = cs ? round(prop === 'padding' ? [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' ').replace(/^(\S+)( \1)+$/, '$1') : cs.getPropertyValue(prop)) : '';
    const input = h('input', { type: 'text', value: own, placeholder: now && now !== 'normal' ? now : 'auto', 'aria-label': label, spellcheck: 'false',
      onchange: () => { comp.addStyle({ [prop]: cssLength(input.value) }); setDirty(true); } });
    const step = (d) => { const cur = parseFloat(own || input.value || input.placeholder) || 0; const unit = /[a-z%]+$/i.exec(input.value || own || 'px')?.[0] || 'px'; input.value = `${Math.max(prop.startsWith('margin') ? -999 : 0, +(cur + d * (unit === 'px' ? 4 : 0.25)).toFixed(2))}${unit}`; input.dispatchEvent(new Event('change')); };
    return h('div', { class: 'space-field' }, h('label', {}, label), h('div', { class: 'stepper' }, h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Less ${label.toLowerCase()}`, onclick: () => step(-1) }, icon('minus')), input, h('button', { type: 'button', class: 'icon-btn', 'aria-label': `More ${label.toLowerCase()}`, onclick: () => step(1) }, icon('plus'))));
  });
  return h('details', { class: 'spacing', open: true }, h('summary', {}, 'Size & spacing'), ...fields);
}

// A row of inline pieces (spans) inside a block: the KSL event "date • type • place" line.
function detailRow(c) {
  const isRow = (x) => x && x.components().length > 1 && !langKids(x).length && x.components().filter((k) => !(k.get('type') === 'textnode' && !String(k.get('content')).trim())).every((k) => ['span', 'time', 'small', 'a'].includes(k.get('tagName')));
  if (isRow(c)) return c;
  if (['span', 'time', 'small'].includes(c.get('tagName')) && isRow(c.parent())) return c.parent();
  return null;
}
function addDetail(row, after) {
  const pieces = row.components().filter((k) => ['span', 'time', 'small', 'a'].includes(k.get('tagName')));
  const sample = after && pieces.includes(after) ? after : pieces.at(-1);
  const copy = sample.clone();
  const bullet = /^\s*[•·|–-]/.test(textOf(sample)) || pieces.length > 1;
  copy.components(`${bullet ? '• ' : ''}New detail`);
  row.components().add(copy, { at: row.components().indexOf(sample) + 1 });
  app.ed.editor.select(copy);
  setDirty(true);
}

const typeIcon = (type, tag) => ({ image: 'image', 'studio-video': 'film', 'studio-embed': 'frame', link: 'link', 'studio-list': 'list', 'studio-locked': 'database', 'studio-liquid': 'code-xml', text: /^h\d/.test(tag) ? 'heading' : 'pilcrow', 'studio-bi': /^h\d/.test(tag) ? 'heading' : tag === 'li' ? 'list' : 'pilcrow' })[type] || 'square-dashed-bottom-code';

function lockedCollection(sel) {
  const el = sel.getEl?.();
  for (const c of app.info.collections || []) {
    const sels = [c.block, ...Object.values(c.groups || {})].filter(Boolean);
    if (sels.some((g) => el?.querySelector?.(g) || el?.matches?.(g))) return c;
  }
  return null;
}

// --- actions -------------------------------------------------------------------------------------
const ed = () => app.ed?.editor;
const sel = () => { const s = ed()?.getSelected(); return s && s !== ed().getWrapper() ? s : null; };
const need = (fn) => (...a) => { if (!ed()) return; try { const r = fn(...a); if (r?.catch) r.catch((e) => toast(e.message, 'error')); } catch (e) { toast(e.message, 'error'); } };

function move(dir) { const s = sel(); if (s && !moveComponent(s, dir)) toast(dir < 0 ? 'Already at the top' : 'Already at the bottom'); }
function duplicate(c = sel()) { if (!c) return; const list = c.parent().components(); const copy = firstOf(list.add(c.clone(), { at: list.indexOf(c) + 1 })); ed().select(copy); setDirty(true); }
async function removeSel() {
  const s = sel();
  if (!s) return;
  if (s.get('type') === 'studio-locked' && !(await confirmDialog('Remove data block', 'This block lists site data (e.g. projects). Remove it from this page? The data itself is kept.', { okLabel: 'Remove', danger: true }))) return;
  const parent = s.parent();
  s.remove();
  if (parent && parent !== ed().getWrapper()) ed().select(parent);
}

async function insertImage() {
  if (ed().getEditing()) await ed().getEditing().getView().disableEditing();
  const r = await pickAsset({ kind: 'image' });
  if (r?.[0]) insertHtml(ed(), sel() && findCard(sel(), app.info.cards || []) ? media.image(r[0]) : media.figure(r[0]));
}
// Any file, placed in the right folder; photos/videos/PDFs can go straight onto the page.
async function addFiles() {
  const r = await addFilesDialog({ page: app.payload });
  if (!r?.files.length) return;
  refreshStatus();
  if (!r.insert || app.payload?.part) return;
  const kb = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
  const html = r.files.map((f) => f.kind === 'image' ? media.figure(f.url) : f.kind === 'video' ? media.video(f.url)
    : `<p><a href="${f.url}" target="_blank" rel="noopener noreferrer">${f.name.replace(/[<>&"]/g, '')}</a> (${f.url.split('.').pop().toUpperCase()}, ${kb(f.size)})</p>`).join('');
  insertHtml(ed(), r.files.length > 1 ? `<div>${html}</div>` : html);
  setDirty(true);
}

async function insertGallery() { const r = await pickAsset({ kind: 'image', multiple: true, title: 'Choose photos for the gallery' }); if (r?.length) insertHtml(ed(), media.gallery(r)); }
async function insertVideo() { const r = await pickAsset({ kind: 'video' }); if (r?.[0]) insertHtml(ed(), media.video(r[0])); }
async function insertPost() { const r = await pickAsset({ kind: 'image', title: 'Choose the post image' }); if (r?.[0]) insertHtml(ed(), media.post(r[0])); }
async function insertEmbed(kind) { const e = await embedDialog(kind); if (e) { insertHtml(ed(), media.embed(e)); if (e.warning) toast(e.warning); } }
async function replaceImage() { const s = sel(); const r = await pickAsset({ kind: 'image' }); if (r?.[0] && s) s.set('src', r[0]); }
async function replaceVideo() { const s = sel(); const r = await pickAsset({ kind: 'video' }); if (r?.[0] && s) s.setSrc(r[0]); }
async function changeEmbed(s) { const e = await embedDialog('iframe'); if (e) s.addAttributes({ src: e.src, title: e.title, ...(e.height ? { height: e.height } : {}) }); }

async function editLink() {
  const cur = fmt.currentLink(ed());
  const r = await linkDialog(cur);
  if (!r) return;
  if (r === 'remove') fmt.unlink(ed()); else fmt.link(ed(), r);
  setDirty(true);
}

async function editLockedCode(s) {
  const sid = s.getAttributes()['data-sid'];
  if (sid == null) return toast('This block has no source to edit.', 'error');
  const { text } = await api('page/source', { loadId: app.payload.loadId, sid: +sid });
  const next = await codeDialog('Edit code', s.get('studioRaw') ?? text);
  if (next == null || next === text) return;
  const { html } = await api('page/render-snippet', { loadId: app.payload.loadId, text: next });
  s.set({ studioRaw: next, content: html.replace(/^\s*<[a-zA-Z][\w-]*[^>]*>([\s\S]*)<\/[a-zA-Z][\w-]*>\s*$/, '$1') });
  s.view?.render();
  setDirty(true);
}

async function editHtml() {
  const s = sel();
  if (!s) return;
  if (s.find('studio-liquid, [data-studio-locked]').length) return toast('This block contains site code; use "Edit code" on the code part instead.', 'error');
  const html = s.toHTML().replace(/\sdata-sid="\d+"/g, '');
  const next = await codeDialog('Edit HTML', html);
  if (next != null && next !== html) { ed().select(firstOf(s.replaceWith(next))); setDirty(true); }
}

async function editData(id, opts) { if (await editCollection(id, opts)) reloadPage(); }

async function newPage() {
  const r = await formDialog('New page', [{ key: 'title', label: 'Page title', required: true, autofocus: true }, { key: 'title_zh', label: 'Page title (中文)' }, { key: 'slug', label: 'Web address, e.g. awards-2027 (optional; made from the English title)' }, { key: 'addToNav', label: 'Add it to the menu', type: 'checkbox', value: true }], { okLabel: 'Create page' });
  if (!r) return;
  try {
    const p = await api('page/create', { title: r.title.trim(), title_zh: (r.title_zh || '').trim(), slug: (r.slug || '').trim(), addToNav: r.addToNav });
    app.pages = await get('pages');
    toast(`Page created at ${p.url}`, 'ok');
    openPage(p.path);
  } catch (e) { toast(e.message, 'error'); }
}

async function renamePage() {
  if (!app.payload || app.payload.part) return;
  const r = await formDialog('Rename page', [{ key: 'title', label: 'Page title', value: app.payload.title, required: true, autofocus: true }], { okLabel: 'Rename' });
  if (!r) return;
  app.pending.title = r.title.trim();
  setDirty(true);
  await save();
  app.pages = await get('pages');
  $('#page-name').textContent = r.title.trim();
  renderPages();
  refreshChrome();
}

async function deletePage() {
  if (!app.payload || app.payload.part) return;
  if (!(await confirmDialog('Delete page', `Delete "${app.payload.title}" (${app.payload.url})? You can undo this later from Git → History until it is published.`, { okLabel: 'Delete page', danger: true }))) return;
  try {
    await api('page/delete', { path: app.payload.path });
    setDirty(false);
    app.pages = await get('pages');
    toast('Page deleted. Remember to remove it from the menu.', 'ok');
    openPage((app.pages.find((p) => p.url === '/') || app.pages[0]).path);
  } catch (e) { toast(e.message, 'error'); }
}

async function publish() {
  if (!app.info.allowPublish) return publishOffDialog();
  if (!app.auth?.signedIn || app.auth.problem === 'expired') { await ensureSignedIn(true); if (!app.auth?.signedIn) return; }
  // Unsaved edits on this page are saved first (on this computer); publishing never skips a save.
  if (app.dirty && !(await save())) return;
  const r = await publishDialog({ defaultMessage: app.payload ? `Update ${app.payload.part ? partLabel(app.payload.path) : app.payload.title}` : '',
    siteUrl: app.info.domain ? `https://${app.info.domain}/` : null, onSignIn: () => ensureSignedIn(true) });
  await refreshStatus();
  if (r === true) { app.remote = 'ok'; renderSync(); }
  if (r === 'conflict') gitPanel(app);
}

// Explore: the real page (with the site's own scripts: tabs, menus, abstracts…) inside the editor, so
// you can look around without leaving. Unsaved edits are included; nothing is edited here.
async function explore(on = !app.exploring) {
  document.getElementById('explore')?.remove();
  app.exploring = on && !!app.payload;
  $('#btn-explore').setAttribute('aria-pressed', String(app.exploring));
  if (app.exploring) {
    await flush();
    const url = `${location.origin}${app.payload.part ? '/' : app.payload.url}`;
    document.querySelector('.canvas-wrap').append(h('div', { id: 'explore' },
      h('div', { class: 'explore-bar' }, icon('compass'), h('span', {}, 'Exploring: the page works like the real website. Click "Back to editing" to change things.'),
        h('button', { class: 'btn small primary', type: 'button', onclick: () => explore(false) }, icon('pencil'), ' Back to editing')),
      h('iframe', { src: url, title: 'Explore the page' })));
  }
  app.ribbon?.update(state());
}

async function preview() {
  await flush();
  window.open(`${location.origin}${app.payload?.part ? '/' : app.payload?.url || '/'}`, '_blank', 'noopener');
}

// Wide devices are shown scaled down to fit, so "Desktop" really is the desktop layout.
function fitZoom() {
  const e = ed();
  if (!e || app.loading || !app.ed?.isReady()) return;
  const wrap = document.querySelector('.canvas-wrap');
  const w = parseInt(DEVICES.find((d) => d.id === app.device)?.width, 10) || wrap.clientWidth;
  const z = Math.min(1, (wrap.clientWidth - 24) / w);
  // Taller frame when scaled down, so the page still fills the canvas height.
  e.Devices.get(app.device)?.set('height', z < 1 ? `${Math.floor((wrap.clientHeight - 24) / z)}px` : '');
  e.Canvas.setZoom(z * 100);
  // fitViewport would also zoom narrow devices *in*; only use it when scaling down.
  if (z < 1) e.Canvas.fitViewport({ ignoreHeight: true, gap: 12 });
  else e.Canvas.setCoords(0, 0);
}
window.addEventListener('resize', () => { clearTimeout(app._zt); app._zt = setTimeout(fitZoom, 150); });

function setDevice(id) {
  app.device = id;
  localStorage.setItem('studio.device', id);
  ed()?.setDevice(DEVICES.find((d) => d.id === id).name);
  setTimeout(fitZoom, 50);
  $('#sb-device').replaceChildren(icon(deviceIcon(id)), ` ${DEVICES.find((d) => d.id === id).name}`);
  app.ribbon.update(state());
}
const deviceIcon = (id) => ({ desktop: 'monitor', laptop: 'laptop', tablet: 'tablet', mobile: 'smartphone' })[id];

function themePreview(css, fontUrl) {
  const doc = app.ed?.doc();
  if (!doc) return;
  doc.getElementById('studio-theme-preview')?.remove();
  doc.getElementById('studio-font-preview')?.remove();
  if (fontUrl) doc.head.append(h('link', { id: 'studio-font-preview', rel: 'stylesheet', href: fontUrl }));
  if (css) { const s = doc.createElement('style'); s.id = 'studio-theme-preview'; s.textContent = css; doc.head.append(s); }
}

function toggleMode() {
  const doc = app.ed?.doc();
  const modes = app.info.theme.modes;
  if (!doc || !modes) return;
  const dark = doc.documentElement.classList.contains(modes.dark);
  doc.documentElement.classList.toggle(modes.dark, !dark);
  doc.documentElement.classList.toggle(modes.light, dark);
}

function shortcuts(e) {
  const mod = e.metaKey || e.ctrlKey;
  if (!mod) return;
  const k = e.key.toLowerCase();
  if (k === 's') { e.preventDefault(); save(); }
  else if (k === 'r' && e.shiftKey) { e.preventDefault(); toggleLayout('ribbon'); }
  else if (k === 'k' && ed()) { e.preventDefault(); editLink(); }
  else if (k === 'z' && ed() && !ed().getEditing() && !/input|textarea|select/i.test(document.activeElement?.tagName)) { e.preventDefault(); e.shiftKey ? ed().UndoManager.redo() : ed().UndoManager.undo(); }
}

function undo() { const e = ed(); if (!e) return; if (e.getEditing()) app.ed.doc().execCommand('undo'); else e.UndoManager.undo(); }
function redo() { const e = ed(); if (!e) return; if (e.getEditing()) app.ed.doc().execCommand('redo'); else e.UndoManager.redo(); }

// --- ribbon --------------------------------------------------------------------------------------
function state() {
  const e = ed();
  const s = sel();
  const editing = !!e?.getEditing();
  const type = s?.get('type');
  const tag = s?.get('tagName');
  return {
    ready: !!e && !app.loading, editing, selected: !!s, type, tag,
    text: editing || (!!s && (TEXT_TAGS.has(tag) || ['text', 'studio-bi', 'studio-list', 'link'].includes(type))),
    list: type === 'studio-list' || tag === 'ul' || tag === 'ol',
    locked: ['studio-locked', 'studio-liquid', 'studio-raw'].includes(type),
    part: !!app.payload?.part, device: app.device, signedIn: !!app.auth?.signedIn,
    hasModes: !!app.info?.theme?.modes,
    fmt: e && (editing || s) ? safeFormat(e) : {},
  };
}
app.state = state;

function safeFormat(e) { try { return formatState(e); } catch { return {}; } }
const BLOCK_NAMES = { p: 'Normal text', h1: 'Title', h2: 'Heading 1', h3: 'Heading 2', h4: 'Heading 3', h5: 'Heading 4', h6: 'Heading 5', li: 'List item', blockquote: 'Quote', div: 'Normal text', td: 'Table cell', th: 'Table header', figcaption: 'Caption' };

const fmtRun = (name, ...args) => need(() => { fmt[name](ed(), ...args); setDirty(true); });
const listRun = (name, arg) => need(async () => { await fmt[name](ed(), arg); setDirty(true); });

function ribbonTabs() {
  const ready = (s) => s.ready;
  const has = (s) => s.ready && (s.selected || s.editing);
  const textOk = (s) => s.ready && s.text;
  const colorItem = (id, label, iconName, run, palette) => ({ kind: 'color', id, label, icon: iconName, size: 'sm', enabled: has, palette, themeColors: () => loadThemeColors(), run: (_c, v) => run(v) });
  return [
    { id: 'home', label: 'Home', groups: [
      { label: 'Undo', items: [{ kind: 'stack', items: [{ label: 'Undo', icon: 'undo-2', hint: '⌘Z', run: undo, enabled: ready }, { label: 'Redo', icon: 'redo-2', hint: '⇧⌘Z', run: redo, enabled: ready }] }] },
      { label: 'Font', items: [
        { kind: 'stack', items: [
          { kind: 'menu', label: 'Font', icon: 'type', enabled: has, dynamicLabel: (s) => s.fmt?.fontFamily || 'Font', menu: (_c, s) => FONTS.map(([l, v]) => ({ label: l, active: l === s.fmt?.fontFamily, run: fmtRun('fontFamily', v) })) },
          { kind: 'menu', label: 'Size', icon: 'a-large-small', enabled: has, dynamicLabel: (s) => s.fmt?.fontSize || 'Size', menu: (_c, s) => [...[...new Set([...SIZES, s.fmt?.fontSize].filter(Boolean))].sort((a, b) => parseFloat(a) - parseFloat(b)).map((v) => ({ label: v, active: v === s.fmt?.fontSize, run: fmtRun('fontSize', v) })), '-', { label: 'Custom size…', run: async () => { const r = await formDialog('Font size', [{ key: 'v', label: 'Size (e.g. 19px, 1.2rem)', value: s.fmt?.fontSize || '18px', autofocus: true }]); if (r?.v) fmtRun('fontSize', r.v)(); } }] },
          { kind: 'row', items: [{ label: 'Clear formatting', icon: 'eraser', run: fmtRun('clear'), enabled: has }, { label: 'Superscript', icon: 'superscript', run: fmtRun('superscript'), enabled: (s) => s.editing, active: (s) => s.fmt?.sup }, { label: 'Subscript', icon: 'subscript', run: fmtRun('subscript'), enabled: (s) => s.editing, active: (s) => s.fmt?.sub }] }] },
        { kind: 'stack', items: [
          { kind: 'row', items: [{ label: 'Bold', icon: 'bold', hint: '⌘B', run: fmtRun('bold'), enabled: textOk, active: (s) => s.fmt?.bold }, { label: 'Italic', icon: 'italic', hint: '⌘I', run: fmtRun('italic'), enabled: textOk, active: (s) => s.fmt?.italic }, { label: 'Underline', icon: 'underline', hint: '⌘U', run: fmtRun('underline'), enabled: textOk, active: (s) => s.fmt?.underline }, { label: 'Strikethrough', icon: 'strikethrough', run: fmtRun('strike'), enabled: textOk, active: (s) => s.fmt?.strike }] },
          { ...colorItem('color', 'Text colour', 'baseline', (v) => fmtRun('color', v)()), dynamicColor: (s) => s.fmt?.color },
          { ...colorItem('hilite', 'Highlight', 'highlighter', (v) => fmtRun('highlight', v)(), 'hilite'), dynamicColor: (s) => s.fmt?.highlight }] }] },
      { label: 'Paragraph', items: [
        { kind: 'stack', items: [
          { kind: 'split', label: 'Bullets', icon: 'list', run: listRun('list', 'ul'), enabled: has, active: (s) => s.fmt?.ul, menu: (_c, s) => [
            ...(siteBulletClass() || s.fmt?.listStyle === 'site' ? [['site', '● Site bullet']] : []), ['disc', '● Disc'], ['circle', '○ Circle'], ['square', '■ Square']].map(([t, l]) => ({ label: l, active: s.fmt?.ul && s.fmt.listStyle === t, run: listRun('listStyle', t) })).concat(['-', { label: 'Remove bullets', icon: 'pilcrow', run: listRun('listStyle', 'none') }]) },
          { kind: 'split', label: 'Numbering', icon: 'list-ordered', run: listRun('list', 'ol'), enabled: has, active: (s) => s.fmt?.ol, menu: (_c, s) => [['decimal', '1. 2. 3.'], ['lower-alpha', 'a. b. c.'], ['upper-alpha', 'A. B. C.'], ['lower-roman', 'i. ii. iii.'], ['upper-roman', 'I. II. III.']].map(([t, l]) => ({ label: l, active: s.fmt?.ol && s.fmt.listStyle === t, run: listRun('listStyle', t) })).concat(['-', { label: 'Remove numbering', icon: 'pilcrow', run: listRun('listStyle', 'none') }]) },
          { kind: 'row', items: [{ label: 'Decrease indent', icon: 'indent-decrease', run: fmtRun('outdent'), enabled: has }, { label: 'Increase indent', icon: 'indent-increase', run: fmtRun('indent'), enabled: has }] }] },
        { kind: 'stack', items: [
          { kind: 'row', items: ['left', 'center', 'right', 'justify'].map((a) => ({ label: `Align ${a}`, icon: `align-${a}`, run: fmtRun('align', a), enabled: has, active: (s) => s.fmt?.align === a })) },
          { kind: 'menu', label: 'Style', icon: 'heading', enabled: has, dynamicLabel: (s) => BLOCK_NAMES[s.fmt?.block] || 'Style', menu: (_c, s) => [...[['p', 'Normal text'], ['h2', 'Heading 1 (section)'], ['h3', 'Heading 2'], ['h4', 'Heading 3'], ['blockquote', 'Quote']].map(([t, l]) => ({ label: l, active: s.fmt?.block === t, run: need(async () => { await fmt.heading(ed(), t); setDirty(true); }) })),
            '-', { label: 'Styles used on this page', disabled: true, run() {} }, ...pageStyles(ed()).map((st) => ({ label: st.label, run: need(async () => { const t = ed().getEditing() || sel(); if (!t) return; await ed().getEditing()?.getView().disableEditing(); ed().select(applyPageStyle(t, st)); setDirty(true); }) }))] }] }] },
      { label: 'Links', items: [{ label: 'Link', icon: 'link', size: 'lg', hint: '⌘K', run: need(editLink), enabled: has }, { kind: 'stack', items: [{ label: 'Remove link', icon: 'unlink', run: fmtRun('unlink'), enabled: has }] }] },
      { label: 'Page', items: [{ label: 'Save', icon: 'save', size: 'lg', hint: '⌘S', run: () => save(), enabled: ready }, { label: 'Publish', icon: 'send', size: 'lg', run: publish, enabled: ready, hidden: () => !app.info?.allowPublish }] },
    ] },
    { id: 'insert', label: 'Insert', groups: [
      { label: 'Blocks', items: [
        { label: 'Section', icon: 'layout-template', size: 'lg', run: need(() => insertBlock(BLOCKS[0].html)), enabled: ready },
        { kind: 'stack', items: ['heading', 'text', 'bullets'].map((id) => blockBtn(id)) },
        { kind: 'stack', items: ['columns', 'callout', 'button'].map((id) => blockBtn(id)) },
        { kind: 'stack', items: ['divider', 'table', 'quote'].map((id) => blockBtn(id)) },
        { kind: 'menu', label: 'Page styles', icon: 'type', size: 'lg', enabled: ready, menu: () => { const st = pageStyles(ed()); return st.length ? st.map((x) => ({ label: x.label, run: need(() => { insertHtml(ed(), styledHtml(x, x.tag.startsWith('h') ? 'New heading' : 'New text')); setDirty(true); }) })) : [{ label: 'No styled text on this page yet', disabled: true, run() {} }]; } },
        { label: 'Sections', icon: 'layout-panel-top', size: 'lg', run: () => { if (!layout().left) toggleLayout('left'); document.querySelector('.side.left [data-pane="blocks"]').click(); toast('Drag a section onto the page, or click one to add it after the selection.'); }, enabled: ready }] },
      { label: 'Media', items: [
        { label: 'Add files', icon: 'upload', size: 'lg', run: need(addFiles), enabled: ready },
        { label: 'Image', icon: 'image', size: 'lg', run: need(insertImage), enabled: ready },
        { kind: 'stack', items: [{ label: 'Gallery', icon: 'images', run: need(insertGallery), enabled: ready }, { label: 'Video file', icon: 'film', run: need(insertVideo), enabled: ready }, { label: 'Image post', icon: 'square-pen', run: need(insertPost), enabled: ready }] },
        { kind: 'stack', items: [{ label: 'YouTube', icon: 'youtube', run: need(() => insertEmbed('youtube')), enabled: ready }, { label: 'LinkedIn post', icon: 'linkedin', run: need(() => insertEmbed('linkedin')), enabled: ready }, { label: 'Embed (iframe)', icon: 'frame', run: need(() => insertEmbed('iframe')), enabled: ready }] }] },
      { label: 'Site items', items: [
        { kind: 'menu', label: 'Add item', icon: 'plus', size: 'lg', enabled: ready, menu: () => {
          const list = availableCards(ed(), app.info.cards || []);
          return list.length ? list.map((d) => ({ label: d.label, icon: d.icon, run: () => addCard(ed(), d, findCard(sel(), [d])?.comp) })) : [{ label: 'No repeatable items on this page', disabled: true, run() {} }];
        } },
        { kind: 'stack', items: [{ label: 'Duplicate', icon: 'copy', run: need(() => duplicate(findCard(sel(), app.info.cards || [])?.comp || sel())), enabled: has }] }] },
      { label: 'Data', hidden: () => !(app.info?.collections || []).length, items: [
        { kind: 'menu', label: 'Add to data', icon: 'database', size: 'lg', enabled: ready, menu: () => (app.info.collections || []).filter((c) => c.kind !== 'map').map((c) => ({ label: `New ${c.label.toLowerCase().replace(/s$/, '')}`, icon: 'plus', run: () => editData(c.id, { addNew: true }) })) }] },
    ] },
    { id: 'design', label: 'Design', groups: [
      { label: 'Theme', items: [{ label: 'Colours & fonts', icon: 'palette', size: 'lg', run: need(async () => { if (await editTheme({ preview: themePreview })) { themePreview('', ''); refreshChrome(); reloadPage(); } }), enabled: ready },
        { label: 'Page layout', icon: 'ruler', size: 'lg', hidden: () => !app.info?.theme?.layout?.length, run: need(async () => { if (await editLayout({ preview: themePreview, fields: app.info.theme.layout })) { themePreview('', ''); refreshChrome(); reloadPage(); } }), enabled: ready }] },
      { label: 'Selected block', items: [
        { kind: 'stack', items: [colorItem('bg', 'Background', 'paint-bucket', (v) => styleSel({ 'background-color': v })), colorItem('fg', 'Text colour', 'baseline', (v) => styleSel({ color: v })),
          { kind: 'menu', label: 'Border', icon: 'square-dashed-bottom-code', enabled: has, menu: () => [['none', 'No border'], ['1px solid rgba(0, 0, 0, 0.12)', 'Thin grey'], ['2px solid currentColor', 'Medium'], ['1px dashed rgba(0, 0, 0, 0.3)', 'Dashed']].map(([v, l]) => ({ label: l, run: () => styleSel({ border: v }) })) }] },
        { kind: 'stack', items: [
          { kind: 'menu', label: 'Corners', icon: 'scan', enabled: has, menu: () => [['0', 'Square'], ['6px', 'Slightly round'], ['12px', 'Round'], ['24px', 'Very round'], ['999px', 'Pill']].map(([v, l]) => ({ label: l, run: () => styleSel({ 'border-radius': v }) })) },
          { kind: 'menu', label: 'Shadow', icon: 'shapes', enabled: has, menu: () => [['none', 'None'], ['0 1px 3px rgba(0, 0, 0, 0.12)', 'Soft'], ['0 8px 24px rgba(0, 0, 0, 0.12)', 'Floating']].map(([v, l]) => ({ label: l, run: () => styleSel({ 'box-shadow': v }) })) },
          { kind: 'menu', label: 'Spacing', icon: 'move-vertical', enabled: has, menu: () => [['0', 'None'], ['0.5rem 0', 'Small'], ['1.5rem 0', 'Medium'], ['3rem 0', 'Large']].map(([v, l]) => ({ label: `Space around: ${l}`, run: () => styleSel({ margin: v }) })).concat(['-', ...[['0', 'None'], ['1rem', 'Small'], ['1.5rem 2rem', 'Medium'], ['3rem', 'Large']].map(([v, l]) => ({ label: `Padding inside: ${l}`, run: () => styleSel({ padding: v }) }))]) }] },
        { label: 'More styles', icon: 'paintbrush', size: 'lg', run: () => showRight('style'), enabled: has }] },
    ] },
    { id: 'layout', label: 'Layout', groups: [
      { label: 'Arrange', items: [
        { label: 'Move up', icon: 'arrow-up', size: 'lg', run: need(() => move(-1)), enabled: has },
        { label: 'Move down', icon: 'arrow-down', size: 'lg', run: need(() => move(1)), enabled: has },
        { kind: 'stack', items: [{ label: 'Duplicate', icon: 'copy', run: need(() => duplicate()), enabled: has }, { label: 'Delete', icon: 'trash-2', run: need(removeSel), enabled: has }, { label: 'Select parent', icon: 'square-arrow-up', run: need(() => { const p = sel()?.parent(); if (p && p !== ed().getWrapper()) ed().select(p); }), enabled: has }] }] },
      { label: 'Size', items: [{ kind: 'stack', items: [
        { kind: 'menu', label: 'Width', icon: 'rectangle-horizontal', enabled: has, menu: () => [['100%', 'Full width'], ['75%', 'Three quarters'], ['50%', 'Half'], ['33%', 'One third'], ['', 'Automatic']].map(([v, l]) => ({ label: l, run: () => styleSel({ width: v }) })) },
        { kind: 'menu', label: 'Position', icon: 'align-center', enabled: has, menu: () => [['Left', { 'margin-left': '0', 'margin-right': 'auto' }], ['Centre', { 'margin-left': 'auto', 'margin-right': 'auto' }], ['Right', { 'margin-left': 'auto', 'margin-right': '0' }]].map(([l, v]) => ({ label: l, run: () => styleSel({ display: 'block', ...v }) })) }] }] },
      { label: 'Panels', items: [{ label: 'Layers', icon: 'layers', size: 'lg', run: () => { if (!layout().left) toggleLayout('left'); document.querySelector('.side.left [data-pane="layers"]').click(); } }, { label: 'Styles', icon: 'paintbrush', size: 'lg', run: () => showRight('style') }] },
    ] },
    { id: 'site', label: 'Site', groups: [
      { label: 'Pages', items: [{ label: 'New page', icon: 'file-plus', size: 'lg', run: newPage, enabled: ready }, { kind: 'stack', items: [{ label: 'Rename page', icon: 'pencil', run: renamePage, enabled: (s) => s.ready && !s.part }, { label: 'Delete page', icon: 'trash-2', run: deletePage, enabled: (s) => s.ready && !s.part }, { label: 'Page settings', icon: 'settings-2', run: () => showRight('page'), enabled: (s) => s.ready && !s.part }] }] },
      { label: 'Menu & layout', items: [
        { label: 'Navigation', icon: 'navigation', size: 'lg', run: async () => { if (await editNav()) refreshChrome(); }, enabled: ready },
        { kind: 'stack', items: (app.info?.parts || []).map((p) => ({ label: p.label, icon: /footer/.test(p.file) ? 'panel-bottom' : /sidebar/.test(p.file) ? 'panel-left' : 'panel-top', run: () => openPage(p.file), enabled: ready })) }] },
      { label: 'Files', items: [{ label: 'Make files smaller', icon: 'wand-sparkles', size: 'lg', run: () => optimizeDialog().then(refreshStatus), enabled: ready }, { label: 'Add files', icon: 'upload', size: 'lg', run: need(addFiles), enabled: ready }] },
      { label: 'Data', hidden: () => !(app.info?.collections || []).length && !app.info?.hasConfigFields, items: [
        { kind: 'menu', label: 'Site data', icon: 'database', size: 'lg', enabled: ready, menu: () => {
          const cols = app.info.collections || [];
          const group = (test) => cols.filter(test).map((c) => ({ label: c.label, icon: /^CV/.test(c.label) ? 'file-user' : /^Profile/.test(c.label) ? 'user-round' : /^Research record/.test(c.label) ? 'chart-no-axes-column' : 'database', run: () => editData(c.id) }));
          return [...group((c) => !/^(CV|Profile)/.test(c.label)), '-', ...group((c) => /^CV/.test(c.label)), '-', ...group((c) => /^Profile/.test(c.label)), ...(app.info.hasConfigFields ? [{ label: 'Profile details (name, title, office…)', icon: 'user-round', run: editConfigFields }] : [])];
        } },
        { kind: 'stack', items: [
          { label: 'Translations', icon: 'languages', run: () => translationReview({ onOpen: (id, filter) => editData(id, { filter }) }), enabled: ready },
          { label: 'Research record', icon: 'chart-no-axes-column', run: () => editData('research_record'), enabled: (s) => s.ready && (app.info.collections || []).some((c) => c.id === 'research_record') }] }] },
    ] },
    { id: 'git', label: 'Git', groups: [
      { label: 'Account', items: [{ label: 'Account', icon: 'github', size: 'lg', dynamicLabel: (s) => (s.signedIn ? 'Account' : 'Connect GitHub'), run: () => (app.auth?.signedIn ? $('#user').click() : ensureSignedIn(true)) }] },
      { label: 'Publish', items: [{ label: 'Publish', icon: 'send', size: 'lg', run: publish, enabled: ready }, { label: 'Changes & history', icon: 'history', size: 'lg', run: () => gitPanel(app) }] },
      { label: 'Sync', items: [{ label: 'Check for updates', icon: 'refresh-cw', size: 'lg', run: () => syncCheck(true) }, { kind: 'stack', items: [
        { label: 'Get updates (pull)', icon: 'cloud-download', run: pullLatest },
        { label: 'Send saved versions (push)', icon: 'cloud-upload', run: async () => { const t = toast('Pushing…'); try { await api('git/push', {}); t.remove(); toast('Sent to GitHub', 'ok'); } catch (e) { t.remove(); toast(e.message, 'error', 9000); } refreshStatus(); } }] }] },
      { label: 'Branches', items: [{ kind: 'menu', label: 'Branch', icon: 'git-branch', size: 'lg', menu: () => branchMenu() }] },
    ] },
    { id: 'view', label: 'View', groups: [
      { label: 'Device', items: DEVICES.map((d) => ({ label: d.name, icon: deviceIcon(d.id), size: 'lg', run: () => setDevice(d.id), active: (s) => s.device === d.id, enabled: ready })) },
      { label: 'Panels', items: [{ kind: 'stack', items: [
        { label: 'Pages panel', icon: 'panel-left', run: () => toggleLayout('left'), active: () => layout().left },
        { label: 'Properties panel', icon: 'panel-right', run: () => toggleLayout('right'), active: () => layout().right },
        { label: 'Ribbon', icon: 'panel-top', run: () => toggleLayout('ribbon'), active: () => layout().ribbon }] }] },
      { label: 'Show', items: [
        { label: 'Explore', icon: 'compass', size: 'lg', run: () => explore(), enabled: ready, active: () => !!app.exploring },
        { label: 'Preview', icon: 'eye', size: 'lg', run: preview, enabled: ready },
        { kind: 'stack', items: [
          { label: 'Outlines', icon: 'scan', run: () => { const e = ed(); if (!e) return; e.Commands.isActive('core:component-outline') ? e.stopCommand('core:component-outline') : e.runCommand('core:component-outline'); }, enabled: ready },
          { label: 'Light / dark', icon: 'sun-moon', run: toggleMode, enabled: (s) => s.ready && s.hasModes },
          { label: 'Edit HTML', icon: 'code-xml', run: need(editHtml), enabled: (s) => s.ready && s.selected && !s.locked }] }] },
    ] },
  ];
}

function blockBtn(id) {
  const b = BLOCKS.find((x) => x.id === id);
  return { label: b.label, icon: b.icon, run: need(() => insertBlock(b.html)), enabled: (s) => s.ready };
}

function styleSel(style) {
  const s = sel() || ed()?.getEditing();
  if (!s) return toast('Select a block first', 'error');
  s.addStyle(style);
  setDirty(true);
}

let themeColorCache = null;
function loadThemeColors() {
  if (!themeColorCache) {
    themeColorCache = [];
    get('theme').then((t) => { themeColorCache.push(...t.selectors[0].vars.filter((v) => /^#|rgb|hsl/.test(v.value)).slice(0, 16).map((v) => ({ name: v.name, value: v.value }))); }).catch(() => {});
  }
  return themeColorCache;
}

async function branchMenu() {
  const b = await get('git/branches').catch(() => null);
  return !b ? [] : [
    ...b.local.map((x) => ({ label: x.name, icon: 'git-branch', active: x.current, run: async () => { if (x.current) return; await flush(); try { await api('git/branch/switch', { name: x.name }); toast(`Switched to ${x.name}`, 'ok'); reloadPage(); refreshStatus(); } catch (e) { toast(e.message, 'error'); } } })),
    '-', { label: 'New branch…', icon: 'plus', run: async () => {
      const r = await formDialog('New branch', [{ key: 'name', label: 'Branch name', placeholder: 'e.g. try-new-colours', required: true, autofocus: true }], { okLabel: 'Create' });
      if (r) { try { await api('git/branch/create', { name: r.name.trim() }); toast(`Now on ${r.name}`, 'ok'); refreshStatus(); } catch (e) { toast(e.message, 'error'); } }
    } }, { label: 'Manage branches…', icon: 'git-merge', run: () => gitPanel(app) }];
}

// Exposed for the end-to-end tests (and handy in the browser console).
Object.assign(app, { openPage, explore, save, saveDraft, setDirty, publish, refreshChrome, setDevice, moveComponent, addCard, insertHtml, fmt });

boot().catch((e) => { console.error(e); toast(e.message, 'error', 15000); });
