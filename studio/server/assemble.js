// Edited canvas tree + source map -> new page body. Unchanged nodes are copied byte-for-byte from the
// original; changed nodes reuse their original tags and whitespace wherever possible.
//
// Tree nodes sent by the client (public/js/serialize.js):
//   "text"                          decoded text
//   { s, same: 1 }                  source element, unchanged
//   { s, tag, at, ad, ch }          source element, changed (at = all attrs, ad = attrs changed since load)
//   { tag, at, ch }                 new element
//   { c: "comment text" }           comment
//   { l: id }                       inline Liquid chip
//   { s?, raw: "text" }             source typed in "Edit code", written verbatim
import { decodeHTML } from 'entities';
import { VOID_TAGS } from './segment.js';

const URL_ATTRS = new Set(['href', 'src', 'poster', 'data-src', 'action']);
const BOOL_ATTRS = new Set(['controls', 'playsinline', 'autoplay', 'muted', 'loop', 'allowfullscreen', 'disabled', 'checked', 'selected', 'hidden', 'defer', 'async', 'open', 'novalidate', 'required', 'readonly', 'multiple', 'reversed']);

function entityMap(ents = []) {
  const m = new Map();
  for (const e of ents) {
    const ch = e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : decodeHTML(`&${e};`);
    if (ch && ch !== `&${e};` && !'&<>'.includes(ch)) m.set(ch, `&${e};`);
  }
  return m;
}

const liquidSafe = (s) => s.replace(/\{(?=[{%])/g, '&#123;');

export function encodeText(s, emap) {
  let out = '';
  for (const ch of s) {
    out += ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === ' ' ? '&nbsp;' : emap.get(ch) ?? ch;
  }
  return liquidSafe(out);
}

function encodeAttr(s, emap) {
  let out = '';
  for (const ch of s) {
    out += ch === '&' ? '&amp;' : ch === '"' ? '&quot;' : ch === '<' ? '&lt;' : ch === ' ' ? '&nbsp;' : emap.get(ch) ?? ch;
  }
  return liquidSafe(out);
}

const zero = (x) => (x === '0px' ? '0' : x);
const sides4 = (v) => { const t = String(v).trim().split(/\s+/).map(zero); return [t[0], t[1] ?? t[0], t[2] ?? t[0], t[3] ?? t[1] ?? t[0]]; };
const shortest = ([t, r, b, l]) => (r === l ? (t === b ? (t === r ? t : `${t} ${r}`) : `${t} ${r} ${b}`) : `${t} ${r} ${b} ${l}`);

// "color:red;margin:0" -> "color: red; margin: 0;" (the sites' own style). `orig` is the element's
// original style text: an unchanged margin/padding keeps exactly how it was written.
export function prettyStyle(css, orig = '') {
  let decls = css.split(/;(?![^(]*\))/).map((d) => d.trim()).filter(Boolean).map((d) => {
    const i = d.indexOf(':');
    return i < 0 ? [d, null] : [d.slice(0, i).trim(), d.slice(i + 1).trim()];
  });
  // The style panel expands margin/padding into four longhands; fold them back like the sites write them.
  for (const box of ['margin', 'padding']) {
    const sides = ['top', 'right', 'bottom', 'left'].map((s) => decls.find(([k]) => k === `${box}-${s}`));
    if (sides.some((x) => !x) || decls.some(([k]) => k === box)) continue;
    const four = sides.map(([, x]) => zero(x));
    const before = [...String(orig).matchAll(/(?:^|;)\s*([a-z-]+)\s*:\s*([^;]+)/gi)].find((m) => m[1] === box);
    const v = before && sides4(before[2]).join(' ') === four.join(' ') ? before[2].trim() : shortest(four);
    const at = decls.indexOf(sides[0]);
    decls = decls.filter((d) => !sides.includes(d));
    decls.splice(at, 0, [box, v]);
  }
  return decls.map(([k, v]) => (v == null ? k : `${k}: ${v}`)).join('; ') + ';';
}

function fmtAttr(name, v, emap, origStyle = '') {
  if (v === true || (v === '' && BOOL_ATTRS.has(name))) return name;
  v = String(v);
  if (name === 'style') v = prettyStyle(v, origStyle);
  if (URL_ATTRS.has(name) && /^\/(?!\/)/.test(v) && !v.includes("'") && !v.includes('{')) return `${name}="{{ '${encodeAttr(v, new Map())}' | relative_url }}"`;
  return `${name}="${encodeAttr(v, emap)}"`;
}

export function assembleBody(body, map, tree) {
  const { sids, lq, root } = map;

  function startTag(tag, attrs, emap) {
    return `<${tag}${Object.entries(attrs || {}).filter(([, v]) => v != null && v !== false).map(([k, v]) => ' ' + fmtAttr(k, v, emap)).join('')}>`;
  }

  // Splice only the changed attributes into the original start tag, keeping its line breaks.
  function changedStartTag(tag, rec, ad, emap, sameTag) {
    let text = body.slice(rec.start, rec.openEnd);
    for (const a of [...rec.attrs].sort((x, y) => y.at - x.at)) {
      if (!(a.name in ad)) continue;
      const v = ad[a.name];
      if (v == null || v === false) {
        let s = a.at;
        while (s > 0 && /\s/.test(text[s - 1])) s--;
        text = text.slice(0, s) + text.slice(a.at + a.raw.length);
      } else text = text.slice(0, a.at) + fmtAttr(a.name, v, emap, a.name === 'style' ? decodeHTML(a.value || '') : '') + text.slice(a.at + a.raw.length);
    }
    const added = Object.entries(ad).filter(([k, v]) => !rec.attrs.some((a) => a.name === k) && v != null && v !== false);
    if (added.length) {
      const m = /\s*\/?>$/.exec(text);
      text = text.slice(0, m.index) + added.map(([k, v]) => ' ' + fmtAttr(k, v, emap)).join('') + text.slice(m.index);
    }
    return sameTag ? text : text.replace(/^<[^\s>/]+/, `<${tag}`);
  }

  function emitNode(n, emap) {
    if (typeof n === 'string') return encodeText(n, emap);
    if (n.c != null) return `<!--${n.c}-->`;
    if (n.l != null) return lq[n.l]?.text ?? '';
    if (n.raw != null) return String(n.raw); // source edited by hand in "Edit code
    const rec = n.s != null ? sids[n.s] : null;
    if (rec && (n.same || rec.kind === 'locked' || rec.kind === 'raw')) return body.slice(rec.start, rec.end);
    const tag = n.tag;
    if (rec && rec.kind === 'md' && tag === 'studio-md') return emitChildren(n.ch || [], null, emap);
    if (!rec || rec.kind !== 'el') {
      const open = startTag(tag, n.at, emap);
      return VOID_TAGS.has(tag) ? open : open + emitChildren(n.ch || [], null, emap) + `</${tag}>`;
    }
    const m2 = rec.ents?.length ? entityMap(rec.ents) : emap;
    const sameTag = tag === rec.name;
    const ad = n.ad || {};
    const open = sameTag && !Object.keys(ad).length ? body.slice(rec.start, rec.openEnd) : changedStartTag(tag, rec, ad, m2, sameTag);
    if (VOID_TAGS.has(tag)) return open;
    const kids = n.ch || [];
    if (rec.selfClosing && sameTag && !kids.length) return open;
    const close = sameTag && rec.closeStart != null ? body.slice(rec.closeStart, rec.end) : `</${tag}>`;
    let inner = emitChildren(kids, rec, m2);
    if (typeof kids[0] === 'string' && rec.innerLead && !/^\s/.test(inner)) inner = rec.innerLead + inner;
    if (typeof kids[kids.length - 1] === 'string' && rec.innerTail && !/\s$/.test(inner)) inner += rec.innerTail;
    return open + inner + close;
  }

  function leadOf(n, rec, used) {
    if (typeof n === 'string') return null;
    if (n.l != null) return lq[n.l]?.lead ?? null;
    if (n.c != null) {
      const list = rec ? rec.comments || [] : [];
      const i = list.findIndex((x, j) => !used.has(j) && x.text === n.c);
      if (i < 0) return null;
      used.add(i);
      return list[i].lead;
    }
    if (n.s != null && sids[n.s]) return sids[n.s].lead ?? null;
    return null;
  }

  function emitChildren(chs, rec, emap) {
    const used = new Set();
    const leads = chs.map((c) => leadOf(c, rec, used));
    // New nodes copy the whitespace style of their original siblings.
    const guess = leads.find((l) => l != null && l !== '') ?? '';
    let out = '';
    let prevText = false;
    chs.forEach((c, i) => {
      // A lone space stands in for newline whitespace the canvas collapsed between inline nodes.
      if (c === ' ' && leads[i + 1] && leads[i + 1].includes('\n') && !leads[i + 1].trim()) { out += leads[i + 1]; prevText = true; return; }
      if (!prevText) out += leads[i] ?? (typeof c === 'string' ? '' : guess);
      out += emitNode(c, emap);
      prevText = typeof c === 'string';
    });
    return out + (prevText || !rec ? '' : rec.tail || '');
  }

  // Root: segments separated by their original gaps; moved/new blocks get a blank line so kramdown sees a new block.
  const used = new Set();
  let out = '';
  let prevIdx = null;
  const emptyMap = new Map();
  tree.forEach((n, i) => {
    let rec = null;
    let lead = null;
    if (typeof n === 'object' && n.c != null) {
      const j = root.comments.findIndex((x, k) => !used.has(k) && x.text === n.c);
      if (j >= 0) { used.add(j); rec = root.comments[j]; lead = rec.lead; }
    } else if (typeof n === 'object' && n.s != null && sids[n.s]?.root) {
      rec = sids[n.s];
      lead = rec.lead;
    }
    if (i === 0) lead = root.firstLead;
    else if (lead == null || ((!rec || rec.rootIdx !== prevIdx + 1) && !/\n[ \t]*\n/.test(lead))) lead = '\n\n';
    out += lead + (typeof n === 'string' ? `<p>${encodeText(n, emptyMap)}</p>` : emitNode(n, emptyMap));
    prevIdx = rec ? rec.rootIdx : null;
  });
  return out + (tree.length ? root.tail : '');
}

// Refuse to write anything that still carries editor-only markup.
export function gateErrors(text) {
  const bad = [/\sdata-sid=/, /\sdata-gjs/, /\scontenteditable=/i, /<\/?studio-/, /\sdata-studio-/, /\sclass="[^"]*\bgjs-/, /\ssrc="data:/];
  return bad.filter((re) => re.test(text)).map((re) => `Output still contains editor markup (${re.source})`);
}
