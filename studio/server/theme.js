// Theme colours/fonts: defaults are the CSS variables in main.css; overrides live in _data/theme.yml
// and are printed by _includes/theme-vars.html, so main.css itself is never rewritten.
import fs from 'node:fs';
import path from 'node:path';
import { parseYaml, setValue } from './yaml-edit.js';

// Roboto is self-hosted by the website (assets/fonts); the others load from Google Fonts when chosen.
export const FONTS = ['Roboto', 'Inter', 'Noto Sans SC', 'Noto Serif SC', 'Source Serif 4', 'Merriweather', 'Lora', 'Open Sans', 'Montserrat', 'Playfair Display', 'IBM Plex Sans'];

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));

// Top-level rule blocks whose selector matches exactly (ignores the same selector inside @media).
// shortcut: hand-rolled brace scanner, fine for plain CSS; switch to postcss if a site adopts nesting.
export function varsFor(css, selector) {
  const src = stripComments(css);
  const want = selector.replace(/\s+/g, ' ').trim();
  const vars = [];
  let depth = 0, selStart = 0;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      if (depth === 0 && src.slice(selStart, i).replace(/\s+/g, ' ').trim() === want) {
        const end = src.indexOf('}', i);
        for (const m of src.slice(i + 1, end).matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) vars.push({ name: m[1], value: m[2].trim() });
      }
      depth++;
    } else if (ch === '}') { depth = Math.max(0, depth - 1); if (depth === 0) selStart = i + 1; }
    else if (ch === ';' && depth === 0) selStart = i + 1;
  }
  return vars;
}

export function hooked(site) {
  const inc = path.join(site.root, '_includes', 'theme-vars.html');
  if (!fs.existsSync(inc)) return false;
  const dirs = ['_layouts', '_includes'].map((d) => path.join(site.root, d));
  return dirs.some((d) => fs.existsSync(d) && fs.readdirSync(d).some((f) => f.endsWith('.html') && fs.readFileSync(path.join(d, f), 'utf8').includes('theme-vars.html')));
}

export function read(site) {
  const t = site.profile.theme;
  const css = site.read(t.css);
  const file = path.join(site.root, t.file);
  const data = fs.existsSync(file) ? parseYaml(fs.readFileSync(file, 'utf8')) || {} : {};
  return {
    selectors: t.selectors.map((selector) => ({ selector, vars: varsFor(css, selector) })),
    active: data.active_palette || null,
    palettes: data.palettes || {},
    hooked: hooked(site),
    fonts: FONTS,
  };
}

const NAME = /^[\w][\w -]{0,40}$/;
const VALUE = /^[^;{}<>]{0,300}$/;

export function write(site, { active, palettes }) {
  if (!hooked(site)) throw Object.assign(new Error('This site is missing the theme hook (_includes/theme-vars.html).'), { status: 409 });
  const t = site.profile.theme;
  const clean = {};
  for (const [name, p] of Object.entries(palettes || {})) {
    if (!NAME.test(name)) throw Object.assign(new Error(`Bad theme name "${name}"`), { status: 400 });
    const vars = {};
    for (const [sel, decls] of Object.entries(p.vars || {})) {
      if (!t.selectors.includes(sel)) throw Object.assign(new Error(`Unknown selector ${sel}`), { status: 400 });
      const d = {};
      for (const [k, v] of Object.entries(decls || {})) {
        if (!/^--[\w-]+$/.test(k) || !VALUE.test(String(v))) throw Object.assign(new Error(`Bad value for ${k}`), { status: 400 });
        d[k] = String(v);
      }
      if (Object.keys(d).length) vars[sel] = d;
    }
    const font = p.font_url && /^https:\/\/fonts\.googleapis\.com\/css2\?[\w=:;@&+.,%-]+$/.test(p.font_url) ? p.font_url : undefined;
    clean[name] = { ...(p.label ? { label: String(p.label).slice(0, 60) } : {}), ...(font ? { font_url: font } : {}), vars };
  }
  if (active != null && active !== '' && !clean[active]) throw Object.assign(new Error('Active theme not found'), { status: 400 });
  const rel = t.file;
  let text = fs.existsSync(path.join(site.root, rel)) ? site.read(rel) : '# Site Studio theme settings\n';
  text = setValue(text, ['palettes'], clean);
  text = setValue(text, ['active_palette'], active || '');
  site.write(rel, text);
  return read(site);
}

export const INCLUDE = `{%- comment -%} Site Studio: prints only the theme values changed in _data/theme.yml (nothing when unchanged). {%- endcomment -%}
{%- assign studio_theme = site.data.theme.palettes[site.data.theme.active_palette] -%}
{%- if studio_theme -%}
{%- if studio_theme.font_url %}
<link rel="stylesheet" href="{{ studio_theme.font_url }}">
{%- endif -%}
{%- if studio_theme.vars %}
<style id="studio-theme">
{%- for rule in studio_theme.vars %}
{{ rule[0] }} { {% for v in rule[1] %}{{ v[0] }}: {{ v[1] }}; {% endfor %}}
{%- endfor %}
</style>
{%- endif -%}
{%- endif -%}
`;
