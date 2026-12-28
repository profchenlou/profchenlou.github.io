// Model -> save tree. Elements whose HTML is unchanged since load are sent as {s, same}, so the server
// copies their original bytes; changed ones carry their attrs, the attrs changed since load, and children.
import { isLang, enOf, zhOf, isBlank } from './bilingual.js';

const LOCKED = new Set(['studio-locked', 'studio-raw']);

function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + ':' + s.length;
}

const sidOf = (c) => c.getAttributes()['data-sid'];

function cleanAttrs(c) {
  const out = {};
  for (const [k, v] of Object.entries(c.getAttrToHTML())) {
    if (k === 'data-sid' || k.startsWith('data-gjs') || k.startsWith('data-studio') || k === 'contenteditable' || k === 'draggable') continue;
    if (k === 'class') { const cls = String(v).split(/\s+/).filter((x) => x && !x.startsWith('gjs-')).join(' '); if (cls) out.class = cls; continue; }
    out[k] = v;
  }
  return out;
}

export function snapshot(root) {
  const fp = new Map();
  const at = new Map();
  const ids = new Set();
  const visit = (c) => {
    const sid = sidOf(c);
    const realId = c.get('attributes')?.id;
    if (realId) ids.add(realId);
    if (sid != null && !fp.has(sid)) { fp.set(sid, hash(c.toHTML())); at.set(sid, cleanAttrs(c)); }
    c.components().forEach(visit);
  };
  root.components().forEach(visit);
  return { fp, at, ids };
}

// Browsers leave a <br> at the end of a heading/paragraph while you type ("Title<br></h2>"); it shows
// nothing, so it is not saved. A <br> that is the block's only content stays (it keeps it open).
const BLOCK = /^(h[1-6]|p|li|td|th|blockquote|figcaption|dt|dd)$/;
function dropTrailingBr(tag, ch) {
  if (!BLOCK.test(tag)) return ch;
  let i = ch.length - 1;
  while (i >= 0 && typeof ch[i] === 'string' && !ch[i].trim()) i--;
  const last = ch[i];
  const before = ch.slice(0, i).some((x) => (typeof x === 'string' ? x.trim() : !x?.c));
  return last && typeof last === 'object' && last.tag === 'br' && !last.ch?.length && before ? [...ch.slice(0, i), ...ch.slice(i + 1)] : ch;
}

function attrDiff(base = {}, cur) {
  const d = {};
  for (const k of new Set([...Object.keys(base), ...Object.keys(cur)])) if (String(base[k] ?? '\0') !== String(cur[k] ?? '\0')) d[k] = cur[k] ?? null;
  return d;
}

// HTML held as `content` (inserted blocks, RTE output) becomes plain nodes. Live RTE markup also carries
// the canvas's own ids/draggable flags on inner elements; only ids that really exist on the page are kept.
function htmlNodes(html, snap) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const walk = (n) => {
    if (n.nodeType === 3) return n.nodeValue;
    if (n.nodeType === 8) return { c: n.nodeValue };
    if (n.nodeType !== 1) return null;
    if (n.tagName === 'STUDIO-LIQUID' && n.dataset.lq != null) return { l: +n.dataset.lq };
    const at = {};
    for (const a of n.attributes) {
      if (a.name === 'contenteditable' || a.name === 'draggable' || a.name.startsWith('data-gjs')) continue;
      if (a.name === 'id' && !snap.ids.has(a.value)) continue;
      if (a.name === 'class') { const cls = a.value.split(/\s+/).filter((x) => x && !x.startsWith('gjs-')).join(' '); if (cls) at.class = cls; continue; }
      at[a.name] = a.value;
    }
    const sid = at['data-sid'];
    delete at['data-sid'];
    const tag = n.tagName.toLowerCase();
    return { ...(sid != null ? { s: +sid, ad: attrDiff(snap.at.get(sid), at) } : {}), tag, at, ch: dropTrailingBr(tag, [...n.childNodes].map(walk).filter((x) => x != null)) };
  };
  return [...tpl.content.childNodes].map(walk).filter((x) => x != null);
}

// `live` = { comp, html }: the text being typed in right now, read from the DOM so autosave never
// has to interrupt editing.
export function exportTree(root, snap, live = null) {
  // One language emptied: the other is shown in both, as the site does for text without 中文. Never a gap.
  const only = (host) => {
    const en = enOf(host), zh = zhOf(host);
    if (!en || !zh) return null;
    const blank = (k) => isBlank(live?.comp === k ? live.html : k.getInnerHTML());
    return blank(en) === blank(zh) ? null : blank(zh) ? { keep: en, drop: zh, at: { class: 't-fallback', lang: 'en' } } : { keep: zh, drop: en, at: { class: 't-fallback', lang: 'zh-Hans', hidden: null } };
  };
  const node = (c, over = null) => {
    const type = c.get('type');
    if (type === 'textnode') return c.get('content') ?? '';
    if (type === 'comment') return { c: c.get('content') ?? '' };
    const attrs = c.getAttributes();
    if (attrs['data-lq'] != null) return { l: +attrs['data-lq'] };
    const sid = attrs['data-sid'];
    const raw = c.get('studioRaw');
    if (raw != null) return sid != null ? { s: +sid, raw } : { raw };
    if (sid != null && (LOCKED.has(type) || (type === 'studio-liquid'))) return { s: +sid, same: 1 };
    const isLive = live && live.comp === c;
    if (!isLive && !over && sid != null && snap.fp.get(sid) === hash(c.toHTML())) return { s: +sid, same: 1 };
    const at = Object.fromEntries(Object.entries({ ...cleanAttrs(c), ...over }).filter(([, v]) => v != null));
    const one = !isLive && c.components().some(isLang) ? only(c) : null;
    const kids = one ? c.components().filter((k) => k !== one.drop) : c.components().models;
    const tag = c.get('tagName') || 'div';
    const ch = dropTrailingBr(tag, isLive ? htmlNodes(live.html, snap) : kids.length ? kids.map((k) => node(k, one?.keep === k ? one.at : null)) : c.get('content') ? htmlNodes(c.get('content'), snap) : []);
    return sid != null ? { s: +sid, tag, at, ad: attrDiff(snap.at.get(sid), at), ch } : { tag, at, ch };
  };
  return root.components().map((c) => node(c));
}
