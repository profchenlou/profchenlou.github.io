// Bullets and numbering that understand each site's own bullet look:
//  - class bullets:  <ul class="pub-bullet-list"> whose li::before draws the red dot (KSL, HAIL)
//  - glyph bullets:  <li><span>&bull;</span><span>text</span></li> (KSL About / Research)
//  - native markers: plain Markdown/HTML lists (Kwan Min Lee)
// Every change is made on the component's HTML and swapped in, so undo and saving work as usual.
import { hostOf, langKids } from './bilingual.js';

let cfg = { class: null, classes: [] };
export function setBulletConfig(b) { cfg = { class: b?.class || null, classes: b?.classes || (b?.class ? [b.class] : []) }; }
export const siteBulletClass = () => cfg.class;

export const BULLETS = ['disc', 'circle', 'square'];
export const NUMBERS = ['decimal', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'];
const GLYPH = { site: '•', disc: '•', circle: '◦', square: '▪' };
const GLYPH_RE = /^[•·▪◦■○●]$/;
const BLOCK_TAGS = /^(P|DIV|H[1-6]|UL|OL|TABLE|FIGURE|BLOCKQUOTE|SECTION|ARTICLE|PRE|HR)$/;
const TEXT_BLOCKS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'blockquote', 'span', 'a', 'strong', 'em', 'li']);

const isListEl = (el) => el?.nodeType === 1 && (el.tagName === 'UL' || el.tagName === 'OL');
const isListComp = (c) => !!c && ['ul', 'ol'].includes(c.get('tagName'));

function glyphSpan(li) {
  const f = li?.firstElementChild;
  if (!f || f.tagName !== 'SPAN' || !GLYPH_RE.test(f.textContent.trim())) return null;
  for (let n = li.firstChild; n && n !== f; n = n.nextSibling) if (n.textContent.trim()) return null;
  return f;
}

// How a list shows its bullets now: 'glyph' | 'class' | 'native'.
export function listKind(list) {
  const win = list.ownerDocument.defaultView;
  const li = [...list.children].find((c) => c.tagName === 'LI');
  if (!li || win.getComputedStyle(list).listStyleType !== 'none') return 'native';
  if (glyphSpan(li)) return 'glyph';
  const b = win.getComputedStyle(li, '::before').content;
  return b && b !== 'none' && b !== 'normal' ? 'class' : 'native';
}

// The style the ribbon should show: 'site', a list-style-type, or 'none'.
export function bulletStyle(list) {
  const kind = listKind(list);
  if (kind === 'class') return 'site';
  if (kind === 'glyph') {
    const g = glyphSpan([...list.children].find((c) => c.tagName === 'LI')).textContent.trim();
    return g === '◦' || g === '○' ? 'circle' : g === '▪' || g === '■' ? 'square' : 'site';
  }
  const t = list.ownerDocument.defaultView.getComputedStyle(list).listStyleType;
  return !cfg.class && list.tagName === 'UL' && t === 'disc' ? 'site' : t;
}

// HTML for a brand-new list in the site's own style.
export function listHtml(kind, items = ['First point', 'Second point']) {
  const cls = kind === 'ul' && cfg.class ? ` class="${cfg.class}"` : '';
  return `<${kind}${cls}>${items.map((t) => `<li>${t}</li>`).join('')}</${kind}>`;
}

// --- each list's own design ---------------------------------------------------------------------------
// Sections style their lists differently (KSL: pub-bullet-list, pub-bib-list, red bullet spans with
// their own sizes…). A list's design is captured so that taking bullets away and putting them back
// restores it, and a new list copies the lists already in its section rather than a site default.
const remembered = new Map(); // component cid -> design
const SKIP_ATTR = /^(id|data-sid|data-gjs.*|contenteditable|draggable)$/;
function attrsOf(el) {
  const out = {};
  for (const a of el?.attributes || []) {
    if (SKIP_ATTR.test(a.name)) continue;
    if (a.name === 'class') { const c = a.value.split(/\s+/).filter((x) => x && !x.startsWith('gjs-')).join(' '); if (c) out.class = c; continue; }
    out[a.name] = a.value;
  }
  return out;
}
const attrText = (at) => Object.entries(at).map(([k, v]) => ` ${k}="${String(v).replace(/"/g, '&quot;')}"`).join('');

export function designOf(list) {
  const li = [...list.children].find((c) => c.tagName === 'LI');
  const g = li && glyphSpan(li);
  const text = g && [...li.children].find((c) => c !== g && c.tagName === 'SPAN');
  let glyph = null;
  if (g) { const copy = g.cloneNode(true); for (const a of [...copy.attributes]) if (SKIP_ATTR.test(a.name) || a.name === 'class' && /gjs-/.test(a.value)) copy.removeAttribute(a.name); glyph = copy.outerHTML; }
  return { tag: list.tagName.toLowerCase(), attrs: attrsOf(list), li: attrsOf(li), glyph, text: text ? attrsOf(text) : null };
}

// A paragraph that came out of a bullet-span list still holds its styled text <span>: reuse it.
const isOneSpan = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.childNodes.length === 1 && t.content.firstChild.tagName === 'SPAN'; };
function buildList(d, items) {
  const item = (it) => {
    const { html, li = d.li } = typeof it === 'string' ? { html: it } : it;
    return d.glyph ? `<li${attrText(li)}>${d.glyph}${d.text && !isOneSpan(html) ? `<span${attrText(d.text)}>${html}</span>` : html.trim()}</li>` : `<li${attrText(li)}>${html}</li>`;
  };
  return `<${d.tag}${attrText(d.attrs)}>${items.map(item).join('')}</${d.tag}>`;
}

// The closest list of that kind around a component: in the same box first, then its section.
const topIn = (scope, c) => { let x = c; while (x && x.parent() !== scope) x = x.parent(); return x; };
function nearestDesign(comp, tag) {
  const el = comp.getEl();
  for (let scope = comp.parent(), depth = 0; scope && depth < 4; scope = scope.parent(), depth++) {
    let lists = (scope.find?.('ul, ol') || []).filter((l) => l.get('tagName') === tag && l.getEl() && !l.getEl().contains(el) && !l.getEl().parentElement?.closest('li'));
    if (scope.get('type') === 'wrapper') {
      // A page without <section>s: its sections run from one main heading to the next.
      const kids = scope.components().models;
      const me = kids.indexOf(topIn(scope, comp));
      let lo = me;
      while (lo > 0 && !/^h[12]$/.test(kids[lo].get('tagName'))) lo--;
      let hi = me + 1;
      while (hi < kids.length && !/^h[12]$/.test(kids[hi].get('tagName'))) hi++;
      lists = lists.filter((l) => { const i = kids.indexOf(topIn(scope, l)); return i >= lo && i < hi; });
    }
    if (lists.length) {
      const before = lists.filter((l) => l.getEl().compareDocumentPosition(el) & 4);
      return designOf((before.at(-1) || lists[0]).getEl());
    }
    if (['section', 'article'].includes(scope.get('tagName')) || scope.get('type') === 'wrapper') break;
  }
  return null;
}

// --- pure DOM transforms (on a detached copy) -----------------------------------------------------
function retagEl(el, tag) {
  const n = el.ownerDocument.createElement(tag);
  for (const a of el.attributes) n.setAttribute(a.name, a.value);
  n.append(...el.childNodes);
  el.replaceWith(n);
  return n;
}

function trimEdges(el) {
  while (el.firstChild?.nodeType === 3 && !el.firstChild.nodeValue.trim()) el.firstChild.remove();
  while (el.lastChild?.nodeType === 3 && !el.lastChild.nodeValue.trim()) el.lastChild.remove();
  if (el.firstChild?.nodeType === 3) el.firstChild.nodeValue = el.firstChild.nodeValue.replace(/^\s+/, '');
  if (el.lastChild?.nodeType === 3) el.lastChild.nodeValue = el.lastChild.nodeValue.replace(/\s+$/, '');
}

// List -> plain paragraphs: no bullet and no indentation left behind. Nested lists stay lists.
// `range` [from, to] takes the bullets off only those items; the rest stay a list before/after them.
// Every piece is marked with the item it came from (removed again right away, see change()), so
// pressing Bullets again rebuilds each item exactly as it was.
const ITEM = 'data-studio-item';
export function unlist(list, range = null, gap = null) {
  const doc = list.ownerDocument;
  const lis = [...list.children];
  const [from, to] = range || [0, lis.length - 1];
  const out = [];
  let before = null;
  let after = null;
  const split = !!range;
  const mark = (el, idx, how) => { el.setAttribute(ITEM, `${idx}:${how}`); return el; };
  lis.forEach((li, idx) => {
    if (idx < from) { (before ||= list.cloneNode(false)).append(li); return; }
    if (idx > to) {
      if (!after) { after = list.cloneNode(false); if (before) after.removeAttribute('data-sid'); }
      after.append(li);
      return;
    }
    if (li.tagName !== 'LI') { out.push(li); return; }
    li.setAttribute(ITEM + '-li', JSON.stringify(attrsOf(li)));
    glyphSpan(li)?.remove();
    const nested = [...li.children].filter(isListEl);
    nested.forEach((n) => n.remove());
    trimEdges(li);
    const liAttrs = li.getAttribute(ITEM + '-li');
    if ([...li.children].some((c) => BLOCK_TAGS.test(c.tagName))) {
      for (const n of [...li.childNodes]) {
        if (n.nodeType === 1) out.push(mark(n, idx, 'b'));
        else if (n.nodeType === 3 && n.nodeValue.trim()) { const p = doc.createElement('p'); p.append(n); out.push(mark(p, idx, 'w')); }
      }
    } else if (li.textContent.trim() || li.querySelector('img, video, iframe')) {
      const p = doc.createElement('p');
      // Between items of a list, the freed sentence sits at the list's own item spacing.
      if (split) p.setAttribute('style', 'margin: 0;');
      p.append(...li.childNodes);
      out.push(mark(p, idx, 'w'));
    }
    nested.forEach((n) => out.push(mark(n, idx, 'b')));
    out.filter((n) => n.getAttribute?.(ITEM)?.startsWith(`${idx}:`)).forEach((n) => n.setAttribute(ITEM + '-li', liAttrs));
  });
  // Appended as text: going through el.style would rewrite the element's whole style attribute.
  const addStyle = (el, decl) => { const cur = (el.getAttribute('style') || '').trim().replace(/;\s*$/, ''); el.setAttribute('style', `${cur ? cur + '; ' : ''}${decl};`); };
  if (split && gap) {
    if (before) addStyle(before, `margin-bottom: ${gap}`);
    if (after) addStyle(after, `margin-top: ${gap}`);
    if (!before && out[0]?.style && !out[0].style.marginTop) addStyle(out[0], 'margin-top: 0');
  }
  return [before, ...out, after].filter(Boolean);
}

// Change the bullet/number style of one list, in the way that list draws its markers.
export function restyle(list, style, kind, design = null) {
  const wantOl = NUMBERS.includes(style);
  let el = list;
  if (wantOl !== (el.tagName === 'OL')) el = retagEl(el, wantOl ? 'ol' : 'ul');
  if (kind === 'glyph' && !wantOl) {
    for (const li of el.children) { const g = glyphSpan(li); if (g) g.textContent = GLYPH[style] || '•'; }
    return el;
  }
  if (kind === 'glyph') {
    // Numbers need real list items: drop the bullet spans and the flex row that held them.
    for (const li of el.children) { glyphSpan(li)?.remove(); li.style.removeProperty('display'); li.style.removeProperty('align-items'); li.style.removeProperty('gap'); if (!li.getAttribute('style')) li.removeAttribute('style'); trimEdges(li); }
  }
  if (style === 'site' && design && kind === 'native') {
    // Back to this section's own design (classes and style of the list it was / the lists around it).
    for (const a of [...el.attributes]) if (a.name === 'class' || a.name === 'style') el.removeAttribute(a.name);
    for (const [k, v] of Object.entries(design.attrs)) if (k === 'class' || k === 'style') el.setAttribute(k, v);
    if (design.glyph) for (const li of el.children) { if (li.tagName !== 'LI' || glyphSpan(li)) continue; const t = el.ownerDocument.createElement('template'); t.innerHTML = buildList(design, [li.innerHTML]); li.replaceWith(t.content.firstElementChild.firstElementChild); }
  } else if (style === 'site' && cfg.class) {
    if (!cfg.classes.some((c) => el.classList.contains(c))) el.classList.add(cfg.class);
    for (const p of ['list-style', 'list-style-type', 'padding-left']) el.style.removeProperty(p);
  } else {
    for (const c of cfg.classes) el.classList.remove(c);
    if (!el.classList.length) el.removeAttribute('class');
    el.style.removeProperty('list-style');
    el.style.listStyleType = style === 'site' ? 'disc' : style;
  }
  if (!el.getAttribute('style')) el.removeAttribute('style');
  return el;
}

// --- components -----------------------------------------------------------------------------------
const pathTo = (root, el) => { const p = []; for (let n = el; n && n !== root; n = n.parentElement) p.unshift([...n.parentElement.children].indexOf(n)); return p; };
const compOf = (comp, el) => { for (let c = comp; c; c = c.parent()) if (c.getEl() === el) return c; return null; };

// Rewrite the element at `path` inside a component and swap the component for the result.
function transform(comp, path, fn) {
  const doc = comp.getEl()?.ownerDocument || document;
  const tpl = doc.createElement('template');
  tpl.innerHTML = comp.toHTML();
  const root = tpl.content.firstElementChild;
  const target = path.reduce((el, i) => el?.children[i], root);
  if (!target) return [];
  const res = [].concat(fn(target));
  if (target === root) {
    if (!res.length) { comp.remove(); return []; }
    const html = res.map((n) => (n.nodeType === 1 ? n.outerHTML : n.nodeType === 3 ? n.nodeValue : '')).join('');
    return [].concat(comp.replaceWith(html));
  }
  if (res.length !== 1 || res[0] !== target) target.replaceWith(...res);
  return [].concat(comp.replaceWith(root.outerHTML));
}

// Native markers need room on the left, or they hang outside the text column.
function fixIndent(comps) {
  for (const c of comps) {
    const lists = isListComp(c) ? [c] : c.find?.('ul, ol') || [];
    for (const l of lists) {
      const el = l.getEl();
      if (!el) continue;
      const cs = el.ownerDocument.defaultView.getComputedStyle(el);
      if (cs.listStyleType !== 'none' && parseFloat(cs.paddingLeft) < 16) l.addStyle({ 'padding-left': '1.5em' });
    }
  }
}

async function stopEditing(ed) {
  const comp = ed.getEditing();
  if (comp) await comp.getView()?.disableEditing?.();
}

// What a list command acts on: the list under the cursor/selection, every list inside a selected
// block ("whole body"), or the selected paragraph(s) to turn into a list.
async function resolve(ed, editingCtx) {
  const c = editingCtx(ed);
  if (c) {
    const sel = c.win.getSelection();
    let n = sel.anchorNode;
    n = n?.nodeType === 1 ? n : n?.parentElement;
    const list = n && c.el.contains(n) ? n.closest('ul, ol') : null;
    const target = list && !c.el.contains(list) && list !== c.el ? { comp: compOf(c.comp, list), el: list } : null;
    // The items the cursor/selection touches: removing bullets takes them off only those.
    const r = sel.rangeCount ? sel.getRangeAt(0) : null;
    const lis = list ? [...list.children] : [];
    const hit = lis.map((li, i) => (r && r.intersectsNode(li) ? i : -1)).filter((i) => i >= 0);
    const info = list ? { kind: listKind(list), tag: list.tagName.toLowerCase(), range: hit.length && hit.length < lis.length ? [hit[0], hit.at(-1)] : null } : null;
    const path = list && (list === c.el || c.el.contains(list)) ? pathTo(c.el, list) : null;
    const comp = hostOf(c.comp); // both languages of the text become one item
    await stopEditing(ed);
    if (path) return { lists: [{ comp: c.comp, path, ...info }] };
    if (target?.comp) return { lists: [{ comp: target.comp, path: [], ...info }] };
    return { blocks: [comp] };
  }
  const all = ed.getSelectedAll().filter((s) => s !== ed.getWrapper());
  if (!all.length) return {};
  // Selected list items (one or several of the same list): only those.
  const parent = all[0].parent();
  if (all.every((x) => x.get('tagName') === 'li' && x.parent() === parent) && isListComp(parent)) {
    const lis = parent.components().filter((k) => k.get('tagName') === 'li');
    const idx = all.map((x) => lis.indexOf(x)).sort((a, b) => a - b);
    return { lists: [{ comp: parent, path: [], kind: listKind(parent.getEl()), tag: parent.get('tagName'), range: idx.length < lis.length ? [idx[0], idx.at(-1)] : null }] };
  }
  if (all.length > 1) return { blocks: all };
  const s = all[0];
  // Something inside an item (its heading, a sentence, a link): just that item.
  let li = s;
  while (li && li.get('tagName') !== 'li' && !isListComp(li) && li.get('type') !== 'wrapper') li = li.parent();
  if (li?.get('tagName') === 'li' && isListComp(li.parent())) {
    const list = li.parent();
    const lis = list.components().filter((k) => k.get('tagName') === 'li');
    const i = lis.indexOf(li);
    return { lists: [{ comp: list, path: [], kind: listKind(list.getEl()), tag: list.get('tagName'), range: lis.length > 1 ? [i, i] : null }] };
  }
  let l = s;
  while (l && !isListComp(l) && l.get('type') !== 'wrapper') l = l.parent();
  if (isListComp(l)) return { lists: [{ comp: l, path: [], kind: listKind(l.getEl()), tag: l.get('tagName') }] };
  const inside = (s.find?.('ul, ol') || []).filter((x, _i, arr) => !arr.some((y) => y !== x && y.getEl()?.contains(x.getEl())));
  if (inside.length) return { lists: inside.map((x) => ({ comp: x, path: [], kind: listKind(x.getEl()), tag: x.get('tagName') })) };
  return { blocks: [s] };
}

// Paragraph(s) -> one list. Pieces that came out of one item go back into one item exactly as they
// were (headings, styles, nested lists). Other paragraphs keep their own look: a styled paragraph's
// style moves to a <span> around its text; a heading stays a heading inside the item.
const itemMeta = new Map(); // component cid -> { op, item, wrapped, li }
const INLINE_BLOCK = new Set(['p', 'div', 'span']);
function itemsOf(blocks) {
  const groups = [];
  for (const b of blocks) {
    const m = itemMeta.get(b.cid);
    const last = groups.at(-1);
    if (m && last?.m && last.m.op === m.op && last.m.item === m.item) last.parts.push(b);
    else groups.push({ m, parts: [b] });
  }
  return groups.flatMap(({ m, parts }) => {
    if (m) return [{ html: parts.map((b) => (itemMeta.get(b.cid).wrapped ? b.getInnerHTML() : b.toHTML())).join(''), li: m.li }];
    const b = parts[0];
    const tag = b.get('tagName');
    if (!INLINE_BLOCK.has(tag)) return [{ html: b.toHTML() }];
    const at = Object.fromEntries(Object.entries(b.getAttributes()).filter(([k]) => k === 'style' || k === 'class'));
    const style = Object.entries(b.getStyle()).map(([k, v]) => `${k}: ${v}`).join('; ');
    if (style) at.style = style + ';';
    const lines = (langKids(b).length ? [b.getInnerHTML()] : b.getInnerHTML().split(/<br\s*\/?>/i)).map((x) => x.trim()).filter(Boolean);
    const wrap = (x) => (Object.keys(at).length ? `<span${attrText(at)}>${x}</span>` : x);
    return (lines.length ? lines : ['']).map((x) => ({ html: wrap(x) }));
  });
}

const sameList = (a, b) => a && b && a.get('tagName') === b.get('tagName') && ((remembered.get(a.cid) && remembered.get(a.cid) === remembered.get(b.cid))
  || ((a.getAttributes().class || '') === (b.getAttributes().class || '') && JSON.stringify(a.getStyle()) === JSON.stringify(b.getStyle())));
const realSibling = (c, dir) => { const list = c.parent()?.components(); if (!list) return null; for (let i = list.indexOf(c) + dir; i >= 0 && i < list.length; i += dir) { const x = list.at(i); if (!(x.get('type') === 'textnode' && !String(x.get('content')).trim()) && x.get('type') !== 'comment') return x; } return null; };

// A list rebuilt next to the rest of the list it came from joins it again.
function mergeNeighbours(made, design) {
  let list = made;
  let merged = false;
  const prev = realSibling(list, -1);
  if (sameList(prev, list)) { list.components().models.slice().forEach((li) => li.move(prev, { at: prev.components().length })); list.remove(); list = prev; merged = true; }
  const next = realSibling(list, 1);
  if (sameList(list, next)) { next.components().models.slice().forEach((li) => li.move(list, { at: list.components().length })); next.remove(); merged = true; }
  // The halves carried spacing for the split; the whole list goes back to its own.
  if (merged && design?.attrs) {
    list.setStyle(design.attrs.style ? Object.fromEntries(design.attrs.style.split(';').map((d) => d.split(':')).filter((x) => x[1]).map(([k, ...v]) => [k.trim(), v.join(':').trim()])) : {});
    if (design.attrs.class != null) list.setClass(design.attrs.class.split(/\s+/).filter(Boolean));
  }
  if (design) remembered.set(list.cid, design);
  return list;
}

function makeList(ed, blocks, kind) {
  const ok = blocks.filter((b) => itemMeta.has(b.cid) || TEXT_BLOCKS.has(b.get('tagName')));
  if (!ok.length) return [];
  const items = itemsOf(ok);
  const mem = remembered.get(ok[0].cid);
  const design = mem?.tag === kind ? mem : nearestDesign(ok[0], kind) || { tag: kind, attrs: kind === 'ul' && cfg.class ? { class: cfg.class } : {}, li: {}, glyph: null, text: null };
  ok.slice(1).forEach((b) => b.remove());
  const made = [].concat(ok[0].replaceWith(buildList(design, items.length ? items : [''])))[0];
  if (made && mem) remembered.set(made.cid, mem);
  return made ? [mergeNeighbours(made, mem || design)] : [];
}

function finish(ed, out) {
  const comps = out.filter((c) => c && c.get);
  fixIndent(comps);
  // Keep everything that came out selected (all paragraphs of a removed list), so pressing Bullets
  // again puts the whole list back.
  const freed = comps.filter((c) => itemMeta.has(c.cid));
  const sel = (freed.length ? freed : comps).filter((c) => c.get('selectable') !== false && !['textnode', 'comment'].includes(c.get('type')));
  if (sel.length) ed.select(sel.length > 1 ? sel : sel[0]);
  return comps;
}

// Bullets / Numbering buttons: on a list of that kind they remove it (plain paragraphs, no indent);
// on the other kind they switch it; on text they make a list in the site's style.
// Run fn on one list and remember the list's design on whatever replaces it.
function change(l, fn) {
  const live = l.path.reduce((el, i) => el?.children[i], l.comp.getEl());
  const design = remembered.get(l.comp.cid) || (live ? designOf(live) : null);
  const back = l.tag === 'ul' && l.kind === 'native' ? remembered.get(l.comp.cid) || (l.path.length ? null : nearestDesign(l.comp, 'ul')) : null;
  // The space between this list's items (flex gap, or an item's bottom margin).
  let gap = null;
  if (live && l.range) {
    const win = live.ownerDocument.defaultView;
    const cs = win.getComputedStyle(live);
    const li = [...live.children].find((c) => c.tagName === 'LI');
    gap = /flex|grid/.test(cs.display) && cs.rowGap !== 'normal' ? cs.rowGap : li ? win.getComputedStyle(li).marginBottom : '0px';
  }
  const out = transform(l.comp, l.path, (el) => fn(el, back, l.range, gap));
  const op = Symbol('unlist');
  for (const c of out) {
    if (!c?.cid) continue;
    if (!l.path.length && design) remembered.set(c.cid, design);
    const mark = c.getAttributes?.()[ITEM];
    if (mark != null) {
      const [item, how] = mark.split(':');
      itemMeta.set(c.cid, { op, item: +item, wrapped: how === 'w', li: JSON.parse(c.getAttributes()[ITEM + '-li'] || '{}') });
    }
  }
  // The markers never stay in the page.
  for (const c of out) for (const x of [c, ...(c?.find?.(`[${ITEM}], [${ITEM}-li]`) || [])]) x?.removeAttributes?.([ITEM, ITEM + '-li']);
  return out;
}

export async function toggleList(ed, kind, editingCtx) {
  const t = await resolve(ed, editingCtx);
  if (t.lists?.length) {
    const off = t.lists.every((l) => l.tag === kind);
    return finish(ed, t.lists.flatMap((l) => change(l, (el, back, range, gap) => (off ? unlist(el, range, gap) : restyle(el, kind === 'ol' ? 'decimal' : 'site', l.kind, back)))));
  }
  if (t.blocks?.length) return finish(ed, makeList(ed, t.blocks, kind));
  return [];
}

// Bullet/number style menu. 'none' removes the bullets (and their indentation).
export async function setListStyle(ed, style, editingCtx) {
  const t = await resolve(ed, editingCtx);
  if (t.lists?.length) return finish(ed, t.lists.flatMap((l) => change(l, (el, back, range, gap) => (style === 'none' ? unlist(el, range, gap) : restyle(el, style, l.kind, back)))));
  if (t.blocks?.length && style !== 'none') {
    const made = makeList(ed, t.blocks, NUMBERS.includes(style) ? 'ol' : 'ul');
    if (style === 'site' || !made[0]) return finish(ed, made);
    return finish(ed, transform(made[0], [], (el) => restyle(el, style, listKind(made[0].getEl()))));
  }
  return [];
}

// Sub-lists made with Tab inside a site-styled list get the same class, so they show the same
// red bullets instead of the browser's black ones.
export function inheritListClass(root) {
  if (!cfg.classes.length) return;
  for (const l of root.querySelectorAll('li > ul:not([class])')) {
    const parent = l.parentElement.closest('ul, ol');
    const cls = cfg.classes.find((c) => parent?.classList.contains(c));
    if (cls) l.classList.add(cls);
  }
  if (root.matches?.('li > ul:not([class])')) inheritListClass(root.parentElement);
}
