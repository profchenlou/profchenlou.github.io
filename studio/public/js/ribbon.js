// Office-style ribbon rendered from a config: tabs -> groups -> items.
// Item kinds: button (lg|sm), split (button + menu), color, select, row (icon-only buttons), stack (small buttons).
import { h, icon, menu } from './ui.js';

// The site's own colours first (ink, steel blues), then a few plain extras.
const SWATCHES = ['#111319', '#293345', '#3c475c', '#ffffff', '#344f78', '#21395c', '#59769f', '#9fabc4', '#b6c1d2', '#edf1f8', '#b42318', '#b45309', '#2f6b3a', '#0f766e', '#4338ca', '#7e22ce'];
const HILITES = ['#fff3a3', '#fde68a', '#bbf7d0', '#bae6fd', '#e9d5ff', '#fecdd3', '#fed7aa', 'transparent'];

export class Ribbon {
  constructor(root, tabs, ctx) {
    this.root = root;
    this.tabs = tabs;
    this.ctx = ctx;
    this.items = [];
    this.state = {};
    this.active = localStorage.getItem('studio.tab') || tabs[0].id;
    this.render();
  }

  render() {
    const bar = h('div', { class: 'rtabs', role: 'tablist' }, this.tabs.map((t) => h('button', {
      role: 'tab', class: 'rtab', 'data-tab': t.id, 'aria-selected': String(t.id === this.active), onclick: () => this.select(t.id),
    }, t.label)));
    this.body = h('div', { class: 'rbody' });
    this.root.replaceChildren(bar, this.body);
    this.select(this.active);
  }

  select(id) {
    if (!this.tabs.some((t) => t.id === id)) id = this.tabs[0].id;
    this.active = id;
    localStorage.setItem('studio.tab', id);
    this.root.querySelectorAll('.rtab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
    const tab = this.tabs.find((t) => t.id === id);
    this.items = [];
    this.body.replaceChildren(...tab.groups.filter((g) => !g.hidden?.(this.state)).map((g) => h('div', { class: 'rgroup', role: 'group', 'aria-label': g.label },
      h('div', { class: 'ritems' }, g.items.filter((it) => !it.hidden?.(this.state)).map((it) => this.item(it))),
      h('div', { class: 'rlabel' }, g.label))));
    this.update(this.state);
  }

  item(it) {
    if (it.kind === 'row' || it.kind === 'stack') return h('div', { class: it.kind }, it.items.map((x) => this.item({ size: 'sm', ...x, iconOnly: it.kind === 'row' })));
    if (it.kind === 'select') {
      const sel = h('select', { class: 'rselect', title: it.label, 'aria-label': it.label, style: { width: it.width || '120px' }, onchange: () => { it.run(this.ctx, sel.value); sel.blur(); } },
        (typeof it.options === 'function' ? it.options(this.state) : it.options).map((o) => h('option', { value: o.value ?? o }, o.label ?? o)));
      this.items.push({ it, el: sel });
      return sel;
    }
    const lg = it.size === 'lg';
    const btn = h('button', {
      class: `rbtn ${lg ? 'lg' : 'sm'} ${it.iconOnly ? 'icon-only' : ''}`, type: 'button', title: it.title || it.label + (it.hint ? ` (${it.hint})` : ''), 'aria-label': it.label,
      onmousedown: (e) => e.preventDefault(),
      onclick: (e) => {
        if (it.kind === 'color') return this.colorMenu(btn, it);
        if (it.kind === 'menu') return Promise.resolve(it.menu(this.ctx, this.state)).then((items) => menu(btn, items));
        it.run(this.ctx, e);
      },
    }, icon(it.icon), it.iconOnly ? null : h('span', { class: 'rtxt' }, it.label), it.kind === 'color' ? h('span', { class: 'cbar', style: { background: it.last || it.default || '#344f78' } }) : null,
    it.kind === 'menu' ? icon('chevron-down', 'caret') : null);
    if (it.kind === 'split') {
      const arrow = h('button', { class: `rbtn split-arrow ${lg ? 'lg' : 'sm'}`, type: 'button', 'aria-label': `${it.label} options`, onmousedown: (e) => e.preventDefault(), onclick: () => Promise.resolve(it.menu(this.ctx, this.state)).then((items) => menu(arrow, items)) }, icon('chevron-down'));
      const wrap = h('div', { class: `split ${lg ? 'lg' : 'sm'}` }, btn, arrow);
      this.items.push({ it, el: btn, extra: arrow });
      return wrap;
    }
    this.items.push({ it, el: btn });
    return btn;
  }

  colorMenu(btn, it) {
    const list = it.palette === 'hilite' ? HILITES : SWATCHES;
    const pick = (c) => { it.last = c; btn.querySelector('.cbar').style.background = c; it.run(this.ctx, c); };
    const custom = h('input', { type: 'color', value: it.last && it.last.startsWith('#') ? it.last : '#344f78', 'aria-label': 'Custom colour' });
    document.querySelectorAll('.menu').forEach((m) => m.remove());
    const r = btn.getBoundingClientRect();
    const m = h('div', { class: 'menu colors', onmousedown: (e) => e.stopPropagation(), style: { left: `${r.left}px`, top: `${r.bottom + 2}px` } },
      h('div', { class: 'swatches' }, list.map((c) => h('button', { class: 'sw', title: c === 'transparent' ? 'None' : c, style: { background: c === 'transparent' ? 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0/8px 8px' : c }, onmousedown: (e) => e.preventDefault(), onclick: () => { m.remove(); pick(c); } }))),
      ...(it.themeColors ? [h('div', { class: 'menu-label' }, 'Site colours'), h('div', { class: 'swatches' }, it.themeColors(this.ctx).map(({ name, value }) => h('button', { class: 'sw', title: name, style: { background: value }, onmousedown: (e) => e.preventDefault(), onclick: () => { m.remove(); pick(`var(${name})`); } })))] : []),
      h('label', { class: 'custom-color' }, custom, ' Custom colour…'));
    custom.addEventListener('change', () => { m.remove(); pick(custom.value); });
    document.body.append(m);
    const off = (e) => { if (!m.contains(e.target) && !btn.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', off, true); } };
    setTimeout(() => document.addEventListener('mousedown', off, true));
  }

  update(state) {
    this.state = state;
    for (const { it, el, extra } of this.items) {
      const on = it.enabled ? !!it.enabled(state) : true;
      el.disabled = !on;
      if (extra) extra.disabled = !on;
      if (it.active) el.classList.toggle('on', !!it.active(state));
      if (it.kind === 'select' && it.value) { const v = it.value(state); if (v != null && el.value !== v) el.value = v; }
      if (it.dynamicLabel) { const t = el.querySelector('.rtxt'); if (t) t.textContent = it.dynamicLabel(state); }
      if (it.dynamicColor) { const bar = el.querySelector('.cbar'); const c = it.dynamicColor(state); if (bar) bar.style.background = c || it.last || it.default || 'transparent'; }
    }
  }
}
