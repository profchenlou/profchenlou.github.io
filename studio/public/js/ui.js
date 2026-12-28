// Small DOM toolkit: element builder, icons, dialogs, toasts, menus. No framework.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

const usedIcons = new Set();
export function icon(name, cls = '') {
  usedIcons.add(name);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `ico ${cls}`);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  loadIcons();
  return svg;
}

let iconTimer = null;
const loaded = new Set();
function loadIcons() {
  clearTimeout(iconTimer);
  iconTimer = setTimeout(async () => {
    const missing = [...usedIcons].filter((n) => !loaded.has(n));
    if (!missing.length) return;
    missing.forEach((n) => loaded.add(n));
    const svg = await (await fetch(`/__studio/icons.svg?n=${missing.join(',')}`)).text();
    const div = document.createElement('div');
    div.innerHTML = svg;
    document.getElementById('icon-sprites').append(...div.firstElementChild.childNodes);
  }, 0);
}

export function toast(msg, kind = 'info', ms = 3500) {
  const t = h('div', { class: `toast ${kind}`, role: kind === 'error' ? 'alert' : 'status' }, icon(kind === 'error' ? 'circle-alert' : kind === 'ok' ? 'circle-check' : 'info'), h('span', {}, msg));
  document.getElementById('toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? Math.max(ms, 7000) : ms);
  return t;
}

// Modal dialog. Resolves with the button value (or null when dismissed).
// beforeDismiss(): async, return false to keep the dialog open when it is closed without a button
// (Escape, ×, click outside, or a button whose value is false/null), e.g. to protect unsaved edits.
// A button's ref(el) receives its element (to enable/disable it while the dialog is open).
export function dialog({ title, body, buttons = [{ label: 'OK', value: true, primary: true }], wide = false, onOpen, className = '', beforeDismiss }) {
  return new Promise((resolve) => {
    const prev = document.activeElement;
    const close = (v) => { overlay.remove(); document.removeEventListener('keydown', key, true); prev?.focus?.(); resolve(v); };
    const dismiss = async (v = null) => { if (beforeDismiss && !(await beforeDismiss())) return; close(v); };
    const key = (e) => {
      if (e.key === 'Escape' && overlay === document.getElementById('modal-root').lastElementChild) { e.stopPropagation(); dismiss(); }
      // Keep keyboard focus inside the dialog.
      if (e.key === 'Tab' && overlay === document.getElementById('modal-root').lastElementChild) {
        const f = [...box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    const btns = buttons.map((b) => {
      const el = h('button', { class: `btn ${b.primary ? 'primary' : ''} ${b.danger ? 'danger' : ''}`, type: 'button', onclick: async () => {
        if (b.validate) { const ok = await b.validate(); if (!ok) return; }
        const v = typeof b.value === 'function' ? b.value() : b.value;
        if (v === false || v == null) return dismiss(v);
        close(v);
      } }, b.label);
      b.ref?.(el);
      return el;
    });
    const box = h('div', { class: `dialog ${wide ? 'wide' : ''} ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', {}, h('h2', {}, title), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: () => dismiss(null) }, icon('x'))),
      h('div', { class: 'dialog-body' }, body),
      buttons.length ? h('footer', {}, btns) : null);
    const overlay = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === overlay) dismiss(null); } }, box);
    document.getElementById('modal-root').append(overlay);
    document.addEventListener('keydown', key, true);
    onOpen?.(box, close);
    (box.querySelector('[autofocus]') || box.querySelector('input, textarea, select') || btns[btns.length - 1])?.focus();
  });
}

export const confirmDialog = (title, message, { okLabel = 'OK', danger = false } = {}) =>
  dialog({ title, body: h('p', {}, message), buttons: [{ label: 'Cancel', value: false }, { label: okLabel, value: true, primary: !danger, danger }] });

// Form dialog from a field list: [{ key, label, type: text|textarea|url|select|checkbox|color, value, options, placeholder, help }]
export function formDialog(title, fields, { okLabel = 'Save', wide = false, intro } = {}) {
  const inputs = {};
  const rows = fields.map((f) => {
    let input;
    const id = 'f-' + f.key + '-' + Math.random().toString(36).slice(2, 6);
    if (f.type === 'textarea') input = h('textarea', { id, rows: f.rows || 4, placeholder: f.placeholder || '' }, f.value ?? '');
    else if (f.type === 'select') input = h('select', { id }, f.options.map((o) => h('option', { value: o.value ?? o, selected: (o.value ?? o) === f.value }, o.label ?? o)));
    else if (f.type === 'checkbox') input = h('input', { id, type: 'checkbox', checked: !!f.value });
    else input = h('input', { id, type: f.type === 'image' || f.type === 'file' ? 'text' : f.type === 'url' ? 'url' : f.type === 'color' ? 'color' : f.type === 'number' ? 'number' : 'text', value: f.value ?? '', placeholder: f.placeholder || '', spellcheck: f.type === 'url' ? 'false' : 'true' });
    if (f.autofocus) input.setAttribute('autofocus', '');
    inputs[f.key] = input;
    // f.pick(): opens a picker and resolves to the chosen address (photo, PDF).
    if (f.pick) return h('div', { class: 'field' }, h('label', { for: id }, f.label), h('div', { class: 'url-field' }, input, h('button', { class: 'btn small', type: 'button', onclick: async () => { const v = await f.pick(); if (v) input.value = v; } }, icon(f.type === 'image' ? 'image' : 'file-up'), ' Choose')));
    return f.type === 'checkbox'
      ? h('label', { class: 'check' }, input, ' ', f.label)
      : h('div', { class: 'field' }, h('label', { for: id }, f.label), input, f.help ? h('small', {}, f.help) : null);
  });
  const read = () => Object.fromEntries(fields.map((f) => [f.key, f.type === 'checkbox' ? inputs[f.key].checked : inputs[f.key].value]));
  return dialog({
    title, wide,
    body: h('form', { class: 'form', onsubmit: (e) => e.preventDefault() }, intro ? h('p', { class: 'muted' }, intro) : null, rows),
    buttons: [{ label: 'Cancel', value: null }, { label: okLabel, primary: true, value: read, validate: () => fields.every((f) => !f.required || read()[f.key].trim() || (inputs[f.key].focus(), toast(`${f.label} is required`, 'error'), false)) }],
  });
}

export function menu(anchor, items) {
  document.querySelectorAll('.menu').forEach((m) => m.remove());
  const r = anchor.getBoundingClientRect();
  const m = h('div', { class: 'menu', role: 'menu', onmousedown: (e) => e.stopPropagation(), style: { left: `${Math.max(8, Math.min(r.left, innerWidth - 260))}px`, top: `${r.bottom + 2}px` } },
    items.map((it) => it === '-' ? h('hr') : h('button', { role: 'menuitem', class: it.active ? 'active' : '', disabled: it.disabled, onclick: () => { m.remove(); it.run(); } },
      it.icon ? icon(it.icon) : it.swatch ? h('span', { class: 'swatch', style: { background: it.swatch } }) : h('span', { class: 'ico' }), h('span', {}, it.label), it.hint ? h('kbd', {}, it.hint) : null)));
  document.body.append(m);
  m.style.top = `${Math.max(8, Math.min(r.bottom + 2, innerHeight - m.offsetHeight - 8))}px`;
  const off = (e) => { if (!m.contains(e.target) && e.target !== anchor) { m.remove(); document.removeEventListener('mousedown', off, true); } };
  setTimeout(() => document.addEventListener('mousedown', off, true));
  m.querySelector('button:not([disabled])')?.focus();
  m.addEventListener('keydown', (e) => {
    const bs = [...m.querySelectorAll('button:not([disabled])')];
    const i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length]?.focus(); }
    if (e.key === 'Escape') { m.remove(); anchor.focus(); }
  });
  return m;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function busy(btn, fn) {
  return async (...a) => {
    btn?.classList.add('busy');
    btn && (btn.disabled = true);
    try { return await fn(...a); } finally { btn?.classList.remove('busy'); btn && (btn.disabled = false); }
  };
}
