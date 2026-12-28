// Editor for site data lists (news, publications, CV rows, research record…). Fields not described in
// the site profile are kept untouched. English/中文 pairs are edited side by side; a missing 中文 shows
// English on the website (never a marker) and is flagged here so it can be found and translated.
import { h, icon, dialog, toast, confirmDialog } from '../ui.js';
import { api, get } from '../api.js';
import { pickAsset } from './assets.js';

// Translation state of one English/中文 pair, in words (the pill is not colour-only).
export function pairState(en, zh, review) {
  const e = String(en ?? '').trim(), z = String(zh ?? '').trim();
  if (!e && !z) return null;
  // Figures, amounts and codes ("14,975", "S$108,000", "2026") have nothing to translate.
  if (!z && !/\p{L}{2,}/u.test(e)) return null;
  if (!z) return { kind: 'missing', label: '中文 missing' };
  if (review) return { kind: 'review', label: 'Needs review' };
  if (z === e) return { kind: 'kept', label: 'English kept' };
  return { kind: 'ok', label: 'Translated' };
}
const pairsOf = (col) => (col.fields || []).filter((f) => (col.fields || []).some((g) => g.key === f.key + '_zh'));
export function itemTranslation(col, v) {
  const states = pairsOf(col).map((f) => pairState(v?.[f.key], v?.[f.key + '_zh'], v?.zh_review)).filter(Boolean);
  return { missing: states.filter((s) => s.kind === 'missing').length, review: !!v?.zh_review && states.length > 0, pairs: states.length };
}

export async function editCollection(id, { addNew = false, prefill = {}, focus = null, filter = 'all' } = {}) {
  const cols = await get('collections');
  const col = cols.find((c) => c.id === id);
  if (!col) return toast('Unknown data list', 'error');
  if (col.kind === 'map') return editMap(col);
  const items = (col.value || []).map((v, i) => ({ v: structuredClone(v), i }));
  let current = null;
  let dirty = false;
  const hasPairs = pairsOf(col).length > 0;

  const listEl = h('div', { class: 'data-list', role: 'listbox', 'aria-label': col.label });
  const formEl = h('div', { class: 'data-form' });
  const search = h('input', { type: 'search', placeholder: `Search ${col.label.toLowerCase()}…`, 'aria-label': `Search ${col.label}` });
  const show = h('select', { 'aria-label': 'Show', onchange: () => renderList() },
    h('option', { value: 'all' }, 'All items'), hasPairs ? h('option', { value: 'missing' }, '中文 missing') : null, hasPairs ? h('option', { value: 'review' }, 'Translation needs review') : null);
  show.value = hasPairs ? filter : 'all';
  const countEl = h('span', { class: 'data-count', role: 'status' });
  // col.altTitle: a second key to use when the first is empty (publications that only have a full citation)
  const keyOf = (c, v) => String(v?.[c.title] ?? (c.altTitle ? v?.[c.altTitle] : '') ?? '');
  const titleOf = (v) => (keyOf(col, v) || '(untitled)').slice(0, 120);

  function renderList() {
    const q = search.value.toLowerCase();
    const shown = items.map((it, idx) => ({ it, idx })).filter(({ it }) => {
      if (q && !JSON.stringify(it.v).toLowerCase().includes(q)) return false;
      const tr = itemTranslation(col, it.v);
      return show.value === 'missing' ? tr.missing > 0 : show.value === 'review' ? tr.review : true;
    });
    countEl.textContent = shown.length === items.length ? `${items.length} item${items.length === 1 ? '' : 's'}` : `${shown.length} of ${items.length} shown`;
    listEl.replaceChildren(...shown.map(({ it, idx }) => {
      const tr = itemTranslation(col, it.v);
      return h('button', { type: 'button', role: 'option', class: `data-item ${it === current ? 'on' : ''}`, 'aria-selected': String(it === current), onclick: () => select(it) },
        h('span', { class: 'n' }, idx + 1), h('span', { class: 't' }, titleOf(it.v)),
        h('span', { class: 'meta' }, it.v.year ? h('span', { class: 'tag' }, it.v.year) : it.v.date ? h('span', { class: 'tag' }, String(it.v.date).slice(0, 4)) : null,
          tr.missing ? h('span', { class: 'tag warn', title: 'Some 中文 text is missing; the website shows English there' }, '中文 missing') : tr.review ? h('span', { class: 'tag', title: 'Marked for translation review' }, 'Review') : null));
    }));
    if (!shown.length) listEl.append(h('p', { class: 'empty-pane' }, items.length ? 'Nothing matches.' : 'This list is empty. Use Add to create the first item.'));
  }

  function fieldEl(f, v, onChange) {
    const set = (val) => { v[f.key] = val; dirty = true; if (f.key === col.title || f.key === col.altTitle) renderList(); onChange?.(); };
    const id = `df-${f.key}`;
    if (f.type === 'textarea') { const t = h('textarea', { id, rows: f.key === 'abstract' || /description|summary/.test(f.key) ? 5 : 3, oninput: () => set(t.value) }, v[f.key] ?? ''); return t; }
    if (f.type === 'multi') {
      const src = cols.find((c) => c.id === f.options.collection);
      const opts = (src?.value || []).map((o) => o[f.options.value]);
      const labels = Object.fromEntries((src?.value || []).map((o) => [o[f.options.value], o[f.options.label || f.options.value]]));
      const cur = new Set(v[f.key] || []);
      return h('div', { class: 'multi', role: 'group', 'aria-label': f.label }, opts.map((o) => {
        const cb = h('input', { type: 'checkbox', checked: cur.has(o), onchange: () => { if (cb.checked) cur.add(o); else cur.delete(o); set(opts.filter((x) => cur.has(x))); } });
        return h('label', { class: 'check' }, cb, ' ', labels[o] ?? o);
      }));
    }
    // A file kept on the site (e.g. the paper's PDF in assets/papers), opened in a new browser tab.
    if (f.type === 'file') {
      const inp = h('input', { id, type: 'text', value: v[f.key] ?? '', spellcheck: 'false', placeholder: '/assets/papers/name.pdf', oninput: () => set(inp.value) });
      return h('div', { class: 'url-field' }, inp, h('button', { class: 'btn small', type: 'button', onclick: async () => {
        const r = await pickAsset({ kind: 'file', dir: f.dir || '', title: 'Choose or upload a PDF' });
        if (r?.[0]) { inp.value = r[0]; set(r[0]); }
      } }, icon('file-up'), ' Choose'));
    }
    // A list of figures (image, caption, 中文 caption) shown as a carousel; order = display order.
    if (f.type === 'figures') {
      const list = Array.isArray(v[f.key]) ? v[f.key] : [];
      const box = h('div', { class: 'figure-list' });
      const save = () => set(list);
      const draw = () => box.replaceChildren(...list.map((fig, i) => h('div', { class: 'figure-row' },
        fig.src ? h('img', { src: fig.src, alt: '' }) : h('span', { class: 'muted' }, 'No image'),
        h('div', { class: 'figure-fields' },
          ...[['src', 'Image'], ['caption', 'Caption (English)'], ['caption_zh', 'Caption (中文)']].map(([k, label]) => {
            const inp = h('input', { type: 'text', value: fig[k] || '', placeholder: label, 'aria-label': `Figure ${i + 1}: ${label}`, oninput: () => { fig[k] = inp.value; save(); } });
            return inp;
          })),
        h('div', { class: 'figure-tools' },
          h('button', { class: 'icon-btn', type: 'button', title: 'Change image', 'aria-label': `Change image of figure ${i + 1}`, onclick: async () => { const r = await pickAsset({ kind: 'image', dir: f.dir || 'images' }); if (r?.[0]) { fig.src = r[0]; save(); draw(); } } }, icon('image')),
          h('button', { class: 'icon-btn', type: 'button', title: 'Move up', 'aria-label': `Move figure ${i + 1} up`, disabled: i === 0, onclick: () => { list.splice(i - 1, 0, list.splice(i, 1)[0]); save(); draw(); } }, icon('arrow-up')),
          h('button', { class: 'icon-btn danger', type: 'button', title: 'Remove figure', 'aria-label': `Remove figure ${i + 1}`, onclick: async () => { if (!(await confirmDialog('Remove figure', 'Remove this figure from the publication? (The image file stays on the site.)', { okLabel: 'Remove', danger: true }))) return; list.splice(i, 1); save(); draw(); } }, icon('trash-2'))))),
        h('button', { class: 'btn small', type: 'button', onclick: async () => { const r = await pickAsset({ kind: 'image', dir: f.dir || 'images', multiple: true }); for (const src of r || []) list.push({ src, caption: '' }); if (r?.length) { v[f.key] = list; save(); draw(); } } }, icon('plus'), ' Add figures'));
      draw();
      return box;
    }
    if (f.type === 'select') { const s = h('select', { id, onchange: () => set(s.value) }, ['', ...f.choices].map((o) => h('option', { value: o, selected: (v[f.key] ?? '') === o }, o || '(none)'))); return s; }
    const inp = h('input', { id, type: f.type === 'date' ? 'date' : 'text', value: v[f.key] ?? '', spellcheck: f.type === 'url' || f.type === 'image' || f.key === 'doi' ? 'false' : 'true', oninput: () => set(inp.value) });
    if (f.type === 'image') {
      return h('div', { class: 'url-field' }, inp, h('button', { class: 'btn small', type: 'button', onclick: async () => {
        const r = await pickAsset({ kind: 'image', dir: f.dir || 'images' });
        if (r?.[0]) { inp.value = r[0]; set(r[0]); }
      } }, icon('image'), ' Choose'));
    }
    return inp;
  }

  // English and 中文 side by side, with the state of the translation and two shortcuts.
  function pairEl(f, z, v) {
    const pill = h('span', { class: 'tr', role: 'status' });
    const upd = () => { const s = pairState(v[f.key], v[z.key], v.zh_review); pill.hidden = !s; if (s) { pill.className = `tr ${s.kind}`; pill.textContent = s.label; } renderListSoon(); };
    const en = fieldEl(f, v, upd), zh = fieldEl(z, v, upd);
    const keep = h('button', { class: 'btn small', type: 'button', title: 'For names and official titles that stay in English: copy the English into 中文 so it is not listed as missing', onclick: () => {
      const target = zh.querySelector?.('input, textarea') || zh;
      v[z.key] = v[f.key] ?? ''; target.value = v[z.key]; dirty = true; upd();
    } }, icon('languages'), ' Keep in English');
    upd();
    const base = f.label.replace(/\s*\(.*\)$/, '');
    return h('div', { class: 'bi', role: 'group', 'aria-label': base },
      h('div', { class: 'bi-head' }, h('span', { class: 'flabel' }, base, f.required ? ' *' : ''), pill),
      h('div', { class: 'bi-cols' }, h('label', {}, h('span', { class: 'lang' }, 'ENGLISH'), en), h('label', {}, h('span', { class: 'lang' }, '中文 (SIMPLIFIED)'), zh)),
      f.type === 'textarea' ? null : h('div', { class: 'bi-tools' }, keep));
  }
  let lt = null;
  const renderListSoon = () => { clearTimeout(lt); lt = setTimeout(renderList, 250); };

  function select(it) {
    current = it;
    renderList();
    if (!it) { formEl.replaceChildren(h('p', { class: 'muted' }, 'Choose an item on the left, or add a new one.')); return; }
    const idx = items.indexOf(it);
    const v = it.v;
    const review = h('input', { type: 'checkbox', checked: !!v.zh_review, onchange: () => { if (review.checked) v.zh_review = true; else delete v.zh_review; dirty = true; select(it); } });
    const blocks = [];
    for (const f of col.fields) {
      if (f.key.endsWith('_zh') && col.fields.some((g) => g.key === f.key.slice(0, -3))) continue;
      const z = col.fields.find((g) => g.key === f.key + '_zh');
      blocks.push(z ? pairEl(f, z, v) : h('div', { class: 'field' }, h('label', { for: `df-${f.key}` }, f.label, f.required ? ' *' : ''), fieldEl(f, v)));
    }
    formEl.replaceChildren(
      h('div', { class: 'toolbar' },
        h('button', { class: 'btn small', type: 'button', disabled: idx === 0, onclick: () => { items.splice(idx, 1); items.splice(idx - 1, 0, it); dirty = true; select(it); } }, icon('arrow-up'), ' Up'),
        h('button', { class: 'btn small', type: 'button', disabled: idx === items.length - 1, onclick: () => { items.splice(idx, 1); items.splice(idx + 1, 0, it); dirty = true; select(it); } }, icon('arrow-down'), ' Down'),
        h('button', { class: 'btn small', type: 'button', onclick: () => { const c = { v: structuredClone(it.v), i: null }; items.splice(idx + 1, 0, c); dirty = true; select(c); } }, icon('copy'), ' Duplicate'),
        h('span', { class: 'spacer' }),
        h('button', { class: 'btn small danger', type: 'button', onclick: async () => {
          if (!(await confirmDialog('Delete', `Delete "${titleOf(it.v)}"? It disappears from the website when you save and publish.`, { okLabel: 'Delete', danger: true }))) return;
          items.splice(idx, 1); dirty = true; select(items[Math.min(idx, items.length - 1)] || null);
        } }, icon('trash-2'), ' Delete')),
      ...blocks,
      hasPairs ? h('label', { class: 'check muted small' }, review, ' Mark the 中文 of this item as needing review (shown only here, not on the website)') : null);
    formEl.querySelector('input:not([type=checkbox]), textarea')?.focus();
  }

  const add = () => {
    const v = Object.fromEntries(col.fields.map((f) => [f.key, f.type === 'multi' ? [] : '']));
    Object.assign(v, prefill);
    const it = { v, i: null };
    items.unshift(it);
    dirty = true;
    search.value = '';
    show.value = 'all';
    select(it);
  };

  search.addEventListener('input', renderList);
  const body = h('div', { class: 'data-editor' },
    h('div', { class: 'data-side' }, h('div', { class: 'row gap' }, search, h('button', { class: 'btn primary small', type: 'button', onclick: add }, icon('plus'), ' Add')),
      h('div', { class: 'row gap' }, hasPairs ? show : null, h('span', { class: 'spacer' }), countEl), listEl),
    formEl);
  if (addNew) add(); else select((focus && items.find((it) => keyOf(col, it.v).trim() === String(focus).trim())) || (show.value !== 'all' && items.find((it) => (show.value === 'missing' ? itemTranslation(col, it.v).missing : it.v.zh_review))) || items[0] || null);
  if (focus) setTimeout(() => listEl.querySelector('.data-item.on')?.scrollIntoView({ block: 'center' }), 50);

  // Empty optional fields of new items are not written ("" would only add noise to the data file).
  const clean = (v, isNew) => (isNew ? Object.fromEntries(Object.entries(v).filter(([, x]) => !(x === '' || (Array.isArray(x) && !x.length)))) : v);
  const ok = await dialog({ title: col.label, wide: true, className: 'tall', body,
    beforeDismiss: async () => !dirty || confirmDialog('Discard changes?', `You changed ${col.label.toLowerCase()} without saving. Close and lose those changes?`, { okLabel: 'Discard changes', danger: true }),
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save changes', primary: true, value: true, validate: async () => {
      const problems = await api('data/check', { id: col.id, items: items.map(({ v }) => v) }).catch(() => []);
      const bad = problems.find((p) => p.level === 'error');
      if (bad) { select(items[bad.index]); showProblems(problems.filter((p) => p.index === bad.index)); toast(`${titleOf(items[bad.index].v)}: ${bad.message}`, 'error'); return false; }
      const warns = problems.filter((p) => p.level === 'warning');
      if (warns.length) {
        const go = await dialog({ title: 'Save anyway?', body: h('div', { class: 'form' }, h('p', {}, 'These look unusual. They do not stop saving; check them if you are unsure.'),
          h('ul', { class: 'problems' }, warns.slice(0, 12).map((p) => h('li', {}, h('strong', {}, titleOf(items[p.index]?.v)), ': ', p.message))), warns.length > 12 ? h('p', { class: 'muted' }, `…and ${warns.length - 12} more.`) : null),
        buttons: [{ label: 'Go back', value: false }, { label: 'Save anyway', primary: true, value: true }] });
        if (!go) { const w = warns[0]; select(items[w.index]); showProblems(warns.filter((p) => p.index === w.index)); return false; }
      }
      return true;
    } }] });
  function showProblems(list) {
    formEl.querySelector('.problems')?.remove();
    formEl.querySelector('.toolbar')?.after(h('ul', { class: 'problems', role: 'alert' }, list.map((p) => h('li', { class: p.level }, p.message))));
  }
  if (!ok || !dirty) return false;
  const out = items.map(({ v, i }) => clean(v, i == null));
  await api('data/seq', { file: col.file, path: col.path || [], items: out, origin: items.map((it) => it.i) });
  toast(`${col.label} saved on this computer. Publish when you are ready.`, 'ok');
  return true;
}

// Every list that has English/中文 pairs, with how much is translated, kept in English or to review.
export async function translationReview({ onOpen } = {}) {
  const cols = (await get('collections')).filter((c) => pairsOf(c).length && Array.isArray(c.value));
  const rows = cols.map((c) => {
    let pairs = 0, done = 0, kept = 0, missing = 0, review = 0, itemsMissing = 0;
    for (const v of c.value) {
      let m = 0;
      for (const f of pairsOf(c)) {
        const s = pairState(v?.[f.key], v?.[f.key + '_zh'], v?.zh_review);
        if (!s) continue;
        pairs++;
        if (s.kind === 'missing') { missing++; m++; } else { done++; if (s.kind === 'kept') kept++; }
      }
      if (m) itemsMissing++;
      if (v?.zh_review) review++;
    }
    return { c, pairs, done, kept, missing, review, itemsMissing };
  });
  const total = rows.reduce((a, r) => ({ pairs: a.pairs + r.pairs, done: a.done + r.done }), { pairs: 0, done: 0 });
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 100);
  const open = (r, filter) => () => { close?.(true); onOpen?.(r.c.id, filter); };
  let close;
  await dialog({ title: 'Translations (English / 中文)', wide: true, className: 'tall', onOpen: (_b, c) => { close = c; },
    body: h('div', { class: 'form' },
      h('p', { class: 'note' }, icon('languages'), ` ${pct(total.done, total.pairs)}% of the English text in the site data has 中文 (${total.done} of ${total.pairs}). Where 中文 is missing, the website shows the English text; nothing is hidden and no marker appears. "English kept" means the 中文 field holds the English on purpose (names, official titles).`),
      h('table', { class: 'tr-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'List'), h('th', {}, 'Translated'), h('th', {}, '中文 missing'), h('th', {}, 'English kept'), h('th', {}, 'To review'), h('th', {}, ''))),
        h('tbody', {}, rows.map((r) => h('tr', {},
          h('td', {}, h('strong', {}, r.c.label), h('div', { class: 'tr-bar', 'aria-hidden': 'true' }, h('span', { style: { width: `${pct(r.done, r.pairs)}%` } }))),
          h('td', { class: 'num' }, `${pct(r.done, r.pairs)}%`),
          h('td', { class: 'num' }, r.missing ? h('button', { class: 'linkish', type: 'button', onclick: open(r, 'missing') }, `${r.missing} in ${r.itemsMissing} item${r.itemsMissing === 1 ? '' : 's'}`) : '—'),
          h('td', { class: 'num' }, r.kept || '—'),
          h('td', { class: 'num' }, r.review ? h('button', { class: 'linkish', type: 'button', onclick: open(r, 'review') }, String(r.review)) : '—'),
          h('td', {}, h('button', { class: 'btn small', type: 'button', onclick: open(r, r.missing ? 'missing' : 'all') }, 'Open')))))),
      h('p', { class: 'muted small' }, 'Publication titles, journal names, author names, DOIs and course codes are bibliographic and are not translated; they have no 中文 field.')),
    buttons: [{ label: 'Close', primary: true, value: true }] });
}

// Delete one item straight from the page (the n-th item whose title matches).
export async function deleteItem(id, title, nth = 0) {
  const col = (await get('collections')).find((c) => c.id === id);
  const items = col?.value || [];
  const hits = items.map((v, i) => [v, i]).filter(([v]) => String(v?.[col.title] ?? (col.altTitle ? v?.[col.altTitle] : '') ?? '').trim() === String(title).trim());
  const hit = hits[nth] || hits[0];
  if (!hit) { toast('That item was not found in the site data. Open the data list to edit it.', 'error'); return false; }
  if (!(await confirmDialog('Delete', `Delete "${String(title).slice(0, 120)}" from ${col.label.toLowerCase()}?`, { okLabel: 'Delete', danger: true }))) return false;
  const keep = items.map((_v, i) => i).filter((i) => i !== hit[1]);
  await api('data/seq', { file: col.file, path: col.path || [], items: keep.map((i) => items[i]), origin: keep });
  toast('Deleted', 'ok');
  return true;
}

async function editMap(col) {
  const entries = Object.entries(col.value || {});
  const rows = h('div', { class: 'map-rows' });
  const model = entries.map(([k, v]) => ({ k, v, orig: k }));
  const render = () => rows.replaceChildren(...model.map((m, i) => {
    const key = h('input', { type: 'text', value: m.k, 'aria-label': 'Page', oninput: () => { m.k = key.value; } });
    const val = h('input', { type: 'text', value: m.v, 'aria-label': 'Image', oninput: () => { m.v = val.value; } });
    return h('div', { class: 'map-row' }, key, h('div', { class: 'url-field' }, val, h('button', { class: 'btn small', type: 'button', onclick: async () => {
      const r = await pickAsset({ kind: 'image', dir: '' });
      if (r?.[0]) { m.v = r[0].replace(/^\/images\//, ''); val.value = m.v; }
    } }, icon('image'), ' Choose')), h('button', { class: 'icon-btn danger', type: 'button', 'aria-label': 'Remove', onclick: () => { model.splice(i, 1); render(); } }, icon('trash-2')));
  }));
  render();
  const ok = await dialog({ title: col.label, wide: true, body: h('div', {}, h('p', { class: 'muted' }, 'Left: page name (its slug). Right: image file inside /images/.'), rows,
    h('button', { class: 'btn', type: 'button', onclick: () => { model.push({ k: 'page', v: 'img1.jpeg' }); render(); } }, icon('plus'), ' Add')),
  buttons: [{ label: 'Cancel', value: false }, { label: 'Save', primary: true, value: true }] });
  if (!ok) return false;
  for (const m of model) if (m.k && (m.k !== m.orig || col.value[m.orig] !== m.v)) await api('data/set', { file: col.file, path: [m.k], value: m.v });
  for (const [k] of entries) if (!model.some((m) => m.k === k)) await api('data/delete', { file: col.file, path: [k] });
  toast('Saved', 'ok');
  return true;
}

// Find the n-th item whose title (or altTitle) is `title`, as the page shows it.
const colKey = (c, v) => String(v?.[c.title] ?? (c.altTitle ? v?.[c.altTitle] : '') ?? '').trim();
export async function locate(id, title, nth) {
  const col = (await get('collections')).find((c) => c.id === id);
  const items = col?.value || [];
  const hits = items.map((v, i) => [v, i]).filter(([v]) => colKey(col, v) === String(title).trim());
  return { col, items, at: (hits[nth] || hits[0])?.[1] };
}

// Swap two items of the list (the page passes the neighbour shown next to it).
export async function moveItem(id, title, nth, otherTitle, otherNth) {
  const { col, items, at } = await locate(id, title, nth);
  const { at: to } = await locate(id, otherTitle, otherNth);
  if (at == null || to == null) { toast('That item was not found in the site data. Open the data list to move it.', 'error'); return false; }
  const order = items.map((_v, i) => i);
  [order[at], order[to]] = [order[to], order[at]];
  await api('data/seq', { file: col.file, path: col.path || [], items: order.map((i) => items[i]), origin: order });
  toast('Moved', 'ok');
  return true;
}

// Copy an item right after itself; the copy is then opened for editing.
export async function duplicateItem(id, title, nth) {
  const { col, items, at } = await locate(id, title, nth);
  if (at == null) { toast('That item was not found in the site data.', 'error'); return false; }
  const out = [...items.slice(0, at + 1), structuredClone(items[at]), ...items.slice(at + 1)];
  const origin = [...items.map((_v, i) => i).slice(0, at + 1), null, ...items.map((_v, i) => i).slice(at + 1)];
  await api('data/seq', { file: col.file, path: col.path || [], items: out, origin });
  toast('Copied. Edit the copy to change it.', 'ok');
  return true;
}
