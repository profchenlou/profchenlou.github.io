// Theme: site colours and fonts. Defaults come from main.css; a theme stores only what differs.
import { h, icon, dialog, toast, formDialog, confirmDialog } from '../ui.js';
import { api, get } from '../api.js';

const isColor = (v) => /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|var\(--)/i.test(v.trim()) && !/,\s*\d+px/.test(v);
const isFont = (n, v) => /font/i.test(n) && !/size|weight/i.test(n) && /[a-z]/i.test(v);
const label = (n) => KEY[n] || n.replace(/^--(color-)?/, '').replace(/-/g, ' ').replace(/^\w/, (m) => m.toUpperCase());
// The colours people actually change, in plain words; every other variable stays under "More colours".
const KEY = {
  '--color-accent': 'Accent (headings, buttons, active menu)', '--color-accent-hover': 'Accent when pointed at', '--color-accent-fill': 'Secondary accent',
  '--color-link': 'Links', '--color-ink': 'Text', '--color-ink-muted': 'Secondary text', '--color-canvas': 'Page background', '--color-surface': 'Panels and cards',
  '--color-border': 'Lines and borders', '--fab-bg': 'Floating buttons', '--font-family': 'Website font',
};
const okColor = (v) => /^var\(--[\w-]+\)$/.test(v.trim()) || CSS.supports('color', v.trim());

function resolveColor(v, vars) {
  for (let i = 0; i < 5 && /^var\(/.test(v); i++) { const m = /^var\((--[\w-]+)(?:,\s*([^)]+))?\)/.exec(v); v = vars[m?.[1]] ?? m?.[2] ?? v; }
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillStyle = v;
  return /^#[0-9a-f]{6}$/i.test(ctx.fillStyle) ? ctx.fillStyle : '#000000';
}

/** Opens the theme editor. `preview(css)` live-applies CSS to the canvas. */
export async function editTheme({ preview }) {
  const t = await get('theme');
  if (!t.hooked) { toast('This site is missing its theme hook; update the site first (see README).', 'error'); return false; }
  const defaults = Object.fromEntries(t.selectors.map((s) => [s.selector, Object.fromEntries(s.vars.map((v) => [v.name, v.value]))]));
  const palettes = structuredClone(t.palettes || {});
  let active = t.active && palettes[t.active] ? t.active : '';
  // Working copy = defaults overlaid with the active theme.
  let work = {};
  let font = '';
  const load = () => {
    work = structuredClone(defaults);
    for (const [sel, decl] of Object.entries(palettes[active]?.vars || {})) Object.assign(work[sel] ||= {}, decl);
    font = palettes[active]?.font_url || '';
  };
  load();

  const cssOf = () => t.selectors.map((s) => `${s.selector}{${Object.entries(diff()[s.selector] || {}).map(([k, v]) => `${k}:${v}`).join(';')}}`).join('\n');
  const diff = () => {
    const d = {};
    for (const [sel, decl] of Object.entries(work)) for (const [k, v] of Object.entries(decl)) if (String(v).trim() !== String(defaults[sel]?.[k] ?? '').trim()) (d[sel] ||= {})[k] = v;
    return d;
  };
  const live = () => preview(cssOf(), font);

  const themeSel = h('select', { 'aria-label': 'Theme', onchange: () => { active = themeSel.value; load(); render(); live(); } });
  const sections = h('div', { class: 'theme-sections' });
  const fontList = t.fonts;

  function render() {
    themeSel.replaceChildren(h('option', { value: '' }, 'Approved design (default)'), ...Object.keys(palettes).map((n) => h('option', { value: n, selected: n === active }, palettes[n].label || (n === 'default' && !Object.keys(palettes[n].vars || {}).length ? 'Default (same as the approved design)' : n))));
    themeSel.value = active;
    sections.replaceChildren(...t.selectors.map((s) => {
      const vars = Object.keys(defaults[s.selector]);
      const colors = vars.filter((n) => isColor(defaults[s.selector][n]));
      const fonts = vars.filter((n) => isFont(n, defaults[s.selector][n]));
      const flat = Object.assign({}, ...Object.values(work));
      const row = (n) => {
        const val = work[s.selector][n];
        const changed = String(val).trim() !== String(defaults[s.selector][n]).trim();
        const text = h('input', { type: 'text', value: val, spellcheck: 'false', 'aria-label': `${label(n)} (${n})`, oninput: () => {
          const good = !isColor(defaults[s.selector][n]) || okColor(text.value);
          text.classList.toggle('bad', !good);
          text.setAttribute('aria-invalid', String(!good));
          if (!good) return; // keep the last valid colour until the value makes sense
          work[s.selector][n] = text.value; swatch.value = resolveColor(text.value, flat); live();
        } });
        const swatch = h('input', { type: 'color', value: resolveColor(val, flat), 'aria-label': `${label(n)} colour`, oninput: () => { work[s.selector][n] = swatch.value; text.value = swatch.value; live(); } });
        const reset = h('button', { class: 'icon-btn', type: 'button', title: 'Back to default', 'aria-label': 'Reset', hidden: !changed, onclick: () => { work[s.selector][n] = defaults[s.selector][n]; render(); live(); } }, icon('rotate-ccw'));
        return h('div', { class: `theme-row ${changed ? 'changed' : ''}` }, swatch, h('label', { title: n }, label(n), h('small', {}, n)), text, reset);
      };
      const fontRow = (n) => {
        const cur = String(work[s.selector][n]);
        const first = cur.split(',')[0].replace(/['"]/g, '').trim();
        const sel = h('select', { 'aria-label': label(n), onchange: () => {
          const fam = sel.value;
          work[s.selector][n] = fam === first ? cur : `'${fam}', ${cur.split(',').slice(1).join(',').trim() || 'sans-serif'}`;
          font = googleFontsUrl([...new Set(Object.values(work).flatMap((d) => Object.entries(d).filter(([k, v]) => isFont(k, String(v))).map(([, v]) => String(v).split(',')[0].replace(/['"]/g, '').trim())))].filter((f) => fontList.includes(f)));
          live();
        } }, [...new Set([first, ...fontList])].map((f) => h('option', { value: f, selected: f === first }, f)));
        return h('div', { class: 'theme-row' }, h('span', { class: 'font-ico' }, icon('type')), h('label', {}, label(n)), sel);
      };
      const key = colors.filter((n) => KEY[n]);
      const more = colors.filter((n) => !KEY[n]);
      return h('section', {}, h('h3', {}, s.selector.includes('dark') ? 'Dark mode colours' : 'Light mode colours'),
        key.length ? h('div', { class: 'theme-grid' }, key.map(row)) : null,
        more.length ? h('details', {}, h('summary', {}, `More colours (${more.length})`), h('div', { class: 'theme-grid' }, more.map(row))) : null,
        fonts.length ? [h('h3', {}, 'Font'), h('div', { class: 'theme-grid' }, fonts.map(fontRow))] : null,
        s.selector.includes('dark') ? null : h('p', { class: 'muted small' }, 'Sizes (page width, header width, sidebar…) are under Design → Page layout.'));
    }));
  }
  render();

  const saveAs = async () => {
    const r = await formDialog('Save as a new theme', [{ key: 'name', label: 'Theme name', value: '', required: true, autofocus: true, placeholder: 'e.g. Spring 2027' }], { okLabel: 'Save theme' });
    if (!r) return;
    const name = r.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme';
    palettes[name] = { label: r.name.trim(), font_url: font || undefined, vars: diff() };
    active = name;
    render();
    toast(`Theme "${r.name}" created. Click Apply to use it on the site.`, 'ok');
  };

  const res = await dialog({
    title: 'Theme: colours & fonts', wide: true, className: 'tall',
    body: h('div', { class: 'theme-editor' },
      h('div', { class: 'row gap' }, h('label', {}, 'Theme '), themeSel,
        h('button', { class: 'btn small', type: 'button', onclick: saveAs }, icon('plus'), ' Save as new theme'),
        h('button', { class: 'btn small', type: 'button', onclick: async () => {
          if (!active || !(await confirmDialog('Delete theme', `Delete the theme "${palettes[active].label || active}"?`, { okLabel: 'Delete', danger: true }))) return;
          delete palettes[active]; active = ''; load(); render(); live();
        } }, icon('trash-2'), ' Delete theme')),
      h('p', { class: 'muted' }, 'Changes preview instantly on the page and are saved only when you press Apply. "Approved design" is the website\'s own colours (assets/css/main.css); a theme stores only what differs from it. Choosing "Approved design" and Apply undoes every change.'), sections),
    buttons: [{ label: 'Cancel', value: null }, { label: 'Apply to site', primary: true, value: 'apply' }],
  });
  if (res !== 'apply') { preview('', ''); return false; }
  if (sections.querySelector('input.bad')) { toast('Some colours are not valid; they were left unchanged.', 'info', 7000); }
  if (active) palettes[active] = { ...palettes[active], font_url: font || undefined, vars: diff() };
  else if (Object.keys(diff()).length) {
    // Edits on "Site default" become a theme called "custom" so the original stays recoverable.
    palettes.custom = { label: 'Custom', font_url: font || undefined, vars: diff() };
    active = 'custom';
  }
  for (const p of Object.values(palettes)) if (!p.font_url) delete p.font_url;
  await api('theme', { active, palettes });
  toast('Theme applied', 'ok');
  return true;
}

export function googleFontsUrl(families) {
  const list = families.filter((f) => f && f !== 'Roboto'); // Roboto is self-hosted by the website
  if (!list.length) return '';
  return 'https://fonts.googleapis.com/css2?' + list.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`).join('&') + '&display=swap';
}

/**
 * Page layout: content width, header height, sidebar width… (the site's own size variables, listed in
 * the profile). Sliders preview live on the page; Apply stores them in the active theme.
 */
export async function editLayout({ preview, fields }) {
  const t = await get('theme');
  if (!t.hooked) { toast('This site is missing its theme hook; update the site first (see README).', 'error'); return false; }
  const root = t.selectors.find((s) => s.selector === ':root') || t.selectors[0];
  const defaults = Object.fromEntries(root.vars.map((v) => [v.name, v.value]));
  const palettes = structuredClone(t.palettes || {});
  const active = t.active && palettes[t.active] ? t.active : '';
  const cur = { ...defaults, ...(palettes[active]?.vars?.[root.selector] || {}) };
  const work = {};
  const live = () => preview(`${root.selector}{${Object.entries(work).map(([k, v]) => `${k}:${v}`).join(';')}}`, '');
  const rows = fields.filter((f) => f.var in defaults).map((f) => {
    const unit = f.unit || 'px';
    const start = parseFloat(cur[f.var]) || f.min;
    const out = h('output', {}, `${start}${unit}`);
    const set = (v) => { work[f.var] = `${v}${unit}`; out.value = `${v}${unit}`; num.value = v; range.value = v; live(); };
    const range = h('input', { type: 'range', min: f.min, max: f.max, step: f.step || 1, value: start, 'aria-label': f.label, oninput: () => set(range.value) });
    const num = h('input', { type: 'number', min: f.min, max: f.max, step: f.step || 1, value: start, 'aria-label': `${f.label} (${unit})`, onchange: () => set(num.value) });
    const reset = h('button', { class: 'icon-btn', type: 'button', title: `Back to the original (${defaults[f.var]})`, 'aria-label': 'Reset', onclick: () => set(parseFloat(defaults[f.var])) }, icon('rotate-ccw'));
    return h('div', { class: 'layout-row' }, h('label', {}, f.label), range, num, h('span', { class: 'muted' }, unit), reset);
  });
  if (!rows.length) { toast('This site has no adjustable layout sizes.', 'error'); return false; }
  const res = await dialog({ title: 'Page layout', wide: true,
    body: h('div', { class: 'layout-editor' }, h('p', { class: 'muted' }, 'Drag the sliders: the page updates as you go. These sizes apply to every page of the site.'), ...rows),
    buttons: [{ label: 'Cancel', value: null }, { label: 'Apply to site', primary: true, value: 'apply' }] });
  if (res !== 'apply' || !Object.keys(work).length) { preview('', ''); return false; }
  const name = active || 'custom';
  palettes[name] ||= { label: 'Custom', vars: {} };
  palettes[name].vars ||= {};
  const decl = (palettes[name].vars[root.selector] ||= {});
  for (const [k, v] of Object.entries(work)) { if (String(v) === String(defaults[k]).trim()) delete decl[k]; else decl[k] = v; }
  await api('theme', { active: name, palettes });
  toast('Layout applied to the whole site', 'ok');
  return true;
}
