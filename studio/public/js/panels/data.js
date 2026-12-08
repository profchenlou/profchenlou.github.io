// Editor for site data lists (HAIL publications, themes, projects, alumni; banner images…).
// Fields not described in the site profile are kept untouched.
import { h, icon, dialog, toast, confirmDialog } from '../ui.js';
import { api, get } from '../api.js';
import { pickAsset } from './assets.js';

export async function editCollection(id, { addNew = false, prefill = {}, focus = null } = {}) {
  const cols = await get('collections');
  const col = cols.find((c) => c.id === id);
  if (!col) return toast('Unknown data list', 'error');
  if (col.kind === 'map') return editMap(col);
  const items = (col.value || []).map((v, i) => ({ v: structuredClone(v), i }));
  let current = null;
  let dirty = false;

  const listEl = h('div', { class: 'data-list', role: 'listbox', 'aria-label': col.label });
  const formEl = h('div', { class: 'data-form' });
  const search = h('input', { type: 'search', placeholder: `Search ${col.label.toLowerCase()}…`, 'aria-label': 'Search' });
  const titleOf = (v) => String(v?.[col.title] ?? '(untitled)').slice(0, 120);

  function renderList() {
    const q = search.value.toLowerCase();
    listEl.replaceChildren(...items.map((it, idx) => ({ it, idx })).filter(({ it }) => !q || JSON.stringify(it.v).toLowerCase().includes(q)).map(({ it, idx }) =>
      h('button', { type: 'button', role: 'option', class: `data-item ${it === current ? 'on' : ''}`, 'aria-selected': String(it === current), onclick: () => select(it) },
        h('span', { class: 'n' }, idx + 1), h('span', { class: 't' }, titleOf(it.v)), it.v.year ? h('span', { class: 'tag' }, it.v.year) : null)));
  }

  function fieldEl(f, v) {
    const set = (val) => { v[f.key] = val; dirty = true; if (f.key === col.title) renderList(); };
    if (f.type === 'textarea') { const t = h('textarea', { rows: f.key === 'abstract' || f.key === 'description' ? 7 : 3, oninput: () => set(t.value) }, v[f.key] ?? ''); return t; }
    if (f.type === 'multi') {
      const src = cols.find((c) => c.id === f.options.collection);
      const opts = (src?.value || []).map((o) => o[f.options.value]);
      const cur = new Set(v[f.key] || []);
      return h('div', { class: 'multi' }, opts.map((o) => {
        const cb = h('input', { type: 'checkbox', checked: cur.has(o), onchange: () => { cb.checked ? cur.add(o) : cur.delete(o); set(opts.filter((x) => cur.has(x))); } });
        return h('label', { class: 'check' }, cb, ' ', o);
      }));
    }
    const inp = h('input', { type: 'text', value: v[f.key] ?? '', spellcheck: f.type === 'url' || f.type === 'image' ? 'false' : 'true', oninput: () => set(inp.value) });
    if (f.type === 'image') {
      return h('div', { class: 'url-field' }, inp, h('button', { class: 'btn small', type: 'button', onclick: async () => {
        const r = await pickAsset({ kind: 'image', dir: 'people' });
        if (r?.[0]) { inp.value = r[0]; set(r[0]); }
      } }, icon('image'), ' Choose'));
    }
    return inp;
  }

  function select(it) {
    current = it;
    renderList();
    if (!it) { formEl.replaceChildren(h('p', { class: 'muted' }, 'Choose an item on the left, or add a new one.')); return; }
    const idx = items.indexOf(it);
    formEl.replaceChildren(
      h('div', { class: 'row gap' },
        h('button', { class: 'btn small', type: 'button', disabled: idx === 0, onclick: () => { items.splice(idx, 1); items.splice(idx - 1, 0, it); dirty = true; select(it); } }, icon('arrow-up'), ' Up'),
        h('button', { class: 'btn small', type: 'button', disabled: idx === items.length - 1, onclick: () => { items.splice(idx, 1); items.splice(idx + 1, 0, it); dirty = true; select(it); } }, icon('arrow-down'), ' Down'),
        h('button', { class: 'btn small', type: 'button', onclick: () => { const c = { v: structuredClone(it.v), i: null }; items.splice(idx + 1, 0, c); dirty = true; select(c); } }, icon('copy'), ' Duplicate'),
        h('button', { class: 'btn small danger', type: 'button', onclick: async () => {
          if (!(await confirmDialog('Delete', `Delete "${titleOf(it.v)}"?`, { okLabel: 'Delete', danger: true }))) return;
          items.splice(idx, 1); dirty = true; select(items[Math.min(idx, items.length - 1)] || null);
        } }, icon('trash-2'), ' Delete')),
      ...col.fields.map((f) => h('div', { class: 'field' }, h('label', {}, f.label, f.required ? ' *' : ''), fieldEl(f, it.v))));
    formEl.querySelector('input, textarea')?.focus();
  }

  const add = () => {
    const v = Object.fromEntries(col.fields.map((f) => [f.key, f.type === 'multi' ? [] : '']));
    Object.assign(v, prefill);
    const it = { v, i: null };
    items.unshift(it);
    dirty = true;
    search.value = '';
    select(it);
  };

  search.addEventListener('input', renderList);
  const body = h('div', { class: 'data-editor' },
    h('div', { class: 'data-side' }, h('div', { class: 'row gap' }, search, h('button', { class: 'btn primary small', type: 'button', onclick: add }, icon('plus'), ' Add')), listEl),
    formEl);
  if (addNew) add(); else select((focus && items.find((it) => String(it.v[col.title]).trim() === String(focus).trim())) || items[0] || null);
  if (focus) setTimeout(() => listEl.querySelector('.data-item.on')?.scrollIntoView({ block: 'center' }), 50);

  const ok = await dialog({ title: col.label, wide: true, className: 'tall', body,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save changes', primary: true, value: true, validate: () => {
      const bad = items.find((it) => col.fields.some((f) => f.required && !String(it.v[f.key] ?? '').trim()));
      if (bad) { select(bad); toast('Fill in the required fields (*).', 'error'); return false; }
      return true;
    } }] });
  if (!ok || !dirty) return false;
  const out = items.map(({ v }) => v);
  await api('data/seq', { file: col.file, path: [], items: out, origin: items.map((it) => it.i) });
  toast(`${col.label} saved`, 'ok');
  return true;
}

// Delete one item straight from the page (the n-th item whose title matches).
export async function deleteItem(id, title, nth = 0) {
  const col = (await get('collections')).find((c) => c.id === id);
  const items = col?.value || [];
  const hits = items.map((v, i) => [v, i]).filter(([v]) => String(v?.[col.title] ?? '').trim() === String(title).trim());
  const hit = hits[nth] || hits[0];
  if (!hit) { toast('That item was not found in the site data. Open the data list to edit it.', 'error'); return false; }
  if (!(await confirmDialog('Delete', `Delete "${String(title).slice(0, 120)}" from ${col.label.toLowerCase()}?`, { okLabel: 'Delete', danger: true }))) return false;
  const keep = items.map((_v, i) => i).filter((i) => i !== hit[1]);
  await api('data/seq', { file: col.file, path: [], items: keep.map((i) => items[i]), origin: keep });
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
