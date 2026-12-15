// Jekyll-compatible rendering (enough of it for these sites) used for the canvas chrome and Preview.
import fs from 'node:fs';
import path from 'node:path';
import { Liquid, ForTag } from 'liquidjs';
import MarkdownIt from 'markdown-it';
import YAML from 'yaml';
import { decodeHTML } from 'entities';
import { splitFrontMatter, segmentBody } from './segment.js';

const yaml11 = (text) => YAML.parse(text, { version: '1.1' }) ?? {};

// --- markdown (kramdown GFM flavour) -------------------------------------------------------------
export function gfmId(text, counter) {
  // kramdown uses the header's text content: tags dropped, entities decoded.
  let id = decodeHTML(text.replace(/<[^>]*>/g, '')).toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- \t]/gu, '').replace(/[ \t]/g, '-');
  const n = (counter[id] = (counter[id] || 0) + 1);
  return n > 1 ? `${id}-${n - 1}` : id;
}

export function createMarkdown() {
  const md = new MarkdownIt({ html: true, typographer: true, quotes: '“”‘’' });
  md.disable(['replacements']);
  md.core.ruler.push('gfm_ids', (state) => {
    const counter = state.env.idCounter || (state.env.idCounter = {});
    const toks = state.tokens;
    for (let i = 0; i < toks.length; i++) {
      if (toks[i].type !== 'heading_open' || toks[i].attrGet('id')) continue;
      // kramdown builds the id from the raw source text of the heading line.
      const raw = state.src.split('\n').slice(toks[i].map[0], toks[i].map[1]).join(' ').replace(/^\s*#+\s*/, '').replace(/\s*#*\s*$/, '');
      toks[i].attrSet('id', gfmId(raw, counter));
    }
  });
  return md;
}

// kramdown-style conversion of a whole (Liquid-rendered) body: HTML blocks raw, markdown blocks rendered.
export function markdownToHtml(md, body, env = {}) {
  const { segs } = segmentBody(body);
  let out = '';
  let pos = 0;
  for (const s of segs) {
    out += body.slice(pos, s.start);
    const text = body.slice(s.start, s.end);
    out += s.kind === 'md' ? md.render(text, env).trimEnd() : text;
    pos = s.end;
  }
  return out + body.slice(pos);
}

// --- site loading ------------------------------------------------------------------------------
const SKIP_DIRS = new Set(['_site', 'node_modules', '.git', '.jekyll-cache', '.sass-cache', 'vendor']);

export function loadSite(root) {
  const config = yaml11(read(path.join(root, '_config.yml')) || '');
  const data = loadData(path.join(root, '_data'));
  const pages = listPages(root, config).map((rel) => pageInfo(root, rel, config));
  return { root, config, data, pages };
}

function read(f) { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } }

function loadData(dir) {
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out[ent.name] = loadData(full);
    else if (/\.ya?ml$/.test(ent.name)) out[ent.name.replace(/\.ya?ml$/, '')] = yaml11(read(full));
    else if (ent.name.endsWith('.json')) out[ent.name.slice(0, -5)] = JSON.parse(read(full));
  }
  return out;
}

export function isExcluded(rel, config) {
  const parts = rel.split('/');
  if (parts.some((p) => SKIP_DIRS.has(p))) return true;
  const included = (config.include || []).some((inc) => rel === inc || rel.startsWith(inc + '/'));
  if (!included && parts.some((p) => p.startsWith('_') || p.startsWith('.'))) return true;
  return (config.exclude || []).some((ex) => {
    if (ex.includes('*')) return new RegExp('^' + ex.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(parts[parts.length - 1]);
    return rel === ex || rel.startsWith(ex.replace(/\/$/, '') + '/');
  });
}

function listPages(root, config) {
  const out = [];
  (function walk(dir) {
    for (const ent of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${ent.name}` : ent.name;
      if (isExcluded(rel, config)) continue;
      if (ent.isDirectory()) walk(rel);
      else if (/\.(md|markdown|html)$/.test(ent.name) && read(path.join(root, rel)).startsWith('---')) out.push(rel);
    }
  })('');
  return out.sort();
}

export function pageInfo(root, rel, config) {
  const { fm } = splitFrontMatter(read(path.join(root, rel)));
  const front = yaml11(fm);
  const base = path.basename(rel).replace(/\.(md|markdown|html)$/, '');
  let url = front.permalink;
  if (!url) url = base === 'index' ? '/' + path.dirname(rel).replace(/^\.$/, '').replace(/^_pages\/?/, '') : `/${base}/`;
  url = url.replace(/\/+/g, '/');
  return { path: rel, url, title: front.title || base, front, markdown: !rel.endsWith('.html') };
}

// --- liquid ------------------------------------------------------------------------------------
// Jekyll's Liquid exposes forloop.parentloop; liquidjs does not.
class JekyllFor extends ForTag {
  *render(ctx, emitter) {
    const parent = ctx.getSync(['forloop']);
    const push = ctx.push;
    ctx.push = function (scope) {
      if (scope && scope.forloop && !('parentloop' in scope.forloop)) scope.forloop.parentloop = parent;
      return push.call(this, scope);
    };
    try { yield* super.render(ctx, emitter); } finally { ctx.push = push; }
  }
}

export function urlEncode(s) {
  try { return encodeURI(decodeURI(s)); } catch { return encodeURI(s); }
}

export function createEngine(site, md) {
  const engine = new Liquid({
    root: [path.join(site.root, '_includes')],
    partials: [path.join(site.root, '_includes')],
    extname: '',
    jekyllInclude: true,
    jekyllWhere: true,
    dynamicPartials: false,
    relativeReference: false,
    cache: false,
    strictFilters: false,
    strictVariables: false,
  });
  engine.registerTag('for', JekyllFor);
  const baseurl = () => site.config.baseurl || '';
  const rel = (input) => {
    if (input == null) return input;
    const s = String(input);
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith('//')) return s;
    return urlEncode(baseurl() + (s.startsWith('/') ? s : '/' + s));
  };
  engine.registerFilter('relative_url', rel);
  engine.registerFilter('absolute_url', (input) => {
    const r = rel(input);
    return r && !/^[a-z][a-z0-9+.-]*:/i.test(r) ? (site.config.url || '') + r : r;
  });
  engine.registerFilter('markdownify', (s) => md.render(String(s ?? '')).trimEnd());
  engine.registerFilter('jsonify', (v) => JSON.stringify(v));
  engine.registerFilter('slugify', (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  engine.registerFilter('xml_escape', (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  engine.registerFilter('number_of_words', (s) => String(s ?? '').split(/\s+/).filter(Boolean).length);
  return engine;
}

export function siteDrop(site, now = new Date()) {
  return { ...site.config, data: site.data, pages: site.pages.map((p) => ({ ...p.front, url: p.url, path: p.path })), time: now };
}

// Render one page through Liquid, markdown and its layout chain.
// opts.body overrides the page body (drafts); opts.contentMarker replaces {{ content }} in the outermost layout pass.
export function renderPage(site, engine, md, page, opts = {}) {
  const fileText = opts.fileText ?? read(path.join(site.root, page.path));
  const split = splitFrontMatter(fileText);
  const front = opts.front ?? yaml11(split.fm);
  const pageDrop = { ...front, url: page.url, path: page.path, content: '' };
  const ctx = { site: siteDrop(site), page: pageDrop, layout: {} };
  let content = opts.contentMarker ?? engine.parseAndRenderSync(opts.body ?? split.body, ctx);
  if (opts.contentMarker == null && page.markdown) content = markdownToHtml(md, content, {});
  let layoutName = front.layout;
  const seen = new Set();
  while (layoutName && !seen.has(layoutName)) {
    seen.add(layoutName);
    const lf = read(path.join(site.root, '_layouts', layoutName + '.html'));
    if (lf == null) break;
    const ls = splitFrontMatter(lf);
    const lfront = yaml11(ls.fm);
    content = engine.parseAndRenderSync(ls.body, { ...ctx, page: { ...pageDrop, content }, layout: lfront, content });
    layoutName = lfront.layout;
  }
  return content;
}
