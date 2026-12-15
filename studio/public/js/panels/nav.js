// Navbar editor: menu items with optional submenus. Unknown fields on items (e.g. slug) are kept.
import { h, icon, dialog, toast, confirmDialog } from '../ui.js';
import { api, get } from '../api.js';
import { linkDialog } from './dialogs.js';

export async function editNav() {
  const { items } = await get('nav');
  const model = items.map((it, i) => ({ ...structuredClone(it), __i: i }));
  const tree = h('div', { class: 'nav-tree' });

  const field = (obj, key, ph) => {
    const inp = h('input', { type: 'text', value: obj[key] ?? '', placeholder: ph, 'aria-label': ph, oninput: () => { obj[key] = inp.value; } });
    return inp;
  };
  const urlField = (obj) => {
    const inp = field(obj, 'url', 'Link, e.g. /about/');
    inp.spellcheck = false;
    const pick = h('button', { class: 'icon-btn', type: 'button', title: 'Pick a page', 'aria-label': 'Pick a page', onclick: async () => {
      const r = await linkDialog({ href: obj.url || '', newTab: false });
      if (r && r !== 'remove') { obj.url = r.href; inp.value = r.href; }
    } }, icon('link'));
    return h('div', { class: 'url-field' }, inp, pick);
  };
  const move = (list, i, d) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; render(); };

  const row = (list, it, i, depth) => h('div', { class: `nav-row depth-${depth}` },
    h('div', { class: 'nav-controls' },
      h('button', { class: 'icon-btn', type: 'button', title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: () => move(list, i, -1) }, icon('arrow-up')),
      h('button', { class: 'icon-btn', type: 'button', title: 'Move down', 'aria-label': 'Move down', disabled: i === list.length - 1, onclick: () => move(list, i, 1) }, icon('arrow-down'))),
    field(it, 'title', 'Menu label'), field(it, 'title_zh', '中文名称'), urlField(it),
    depth === 0 ? h('button', { class: 'btn small', type: 'button', title: 'Add a submenu item', onclick: () => { (it.children ||= []).push({ title: 'New item', url: it.url || '/' }); render(); } }, icon('plus'), ' Sub-item') : null,
    h('button', { class: 'icon-btn danger', type: 'button', title: 'Remove', 'aria-label': 'Remove', onclick: async () => {
      if (it.children?.length && !(await confirmDialog('Remove menu item', `Remove "${it.title}" and its ${it.children.length} sub-items?`, { okLabel: 'Remove', danger: true }))) return;
      list.splice(i, 1); render();
    } }, icon('trash-2')));

  function render() {
    tree.replaceChildren(...model.flatMap((it, i) => [
      row(model, it, i, 0),
      ...(it.children || []).map((c, j) => row(it.children, c, j, 1)),
    ]));
  }
  render();

  const ok = await dialog({
    title: 'Navigation menu', wide: true,
    body: h('div', {}, h('p', { class: 'muted' }, 'Menu items appear in the top bar (and the mobile menu). Sub-items show as a dropdown. Links to sections use #, e.g. /research/#projects.'), tree,
      h('button', { class: 'btn', type: 'button', onclick: () => { model.push({ title: 'New page', url: '/' }); render(); tree.lastElementChild?.querySelector('input')?.focus(); } }, icon('plus'), ' Add menu item')),
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save menu', primary: true, value: true }],
  });
  if (!ok) return false;
  const clean = (it) => {
    const { __i, ...rest } = it;
    if (rest.children && !rest.children.length) delete rest.children;
    if (rest.children) rest.children = rest.children.map(clean);
    return rest;
  };
  const out = model.map(clean);
  if (out.some((it) => !it.title?.trim() || !it.url?.trim() || it.children?.some((c) => !c.title?.trim() || !c.url?.trim()))) { toast('Every menu item needs a label and a link.', 'error'); return editNav(); }
  await api('nav', { items: out, origin: model.map((it) => it.__i ?? null) });
  toast('Menu saved', 'ok');
  return true;
}
