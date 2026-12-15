// Source scanning shared by the canvas builder, the assembler and the renderer.
// Everything works on offsets into the original page body so unchanged parts can be
// written back byte-for-byte.
import { Parser } from 'htmlparser2';
import MarkdownIt from 'markdown-it';

// kramdown treats these as span-level: a line starting with them is a paragraph, not an HTML block.
export const SPAN_TAGS = new Set('a abbr acronym b big bdo br button cite code del dfn em i img input ins kbd label mark option q rb rbc rp rt rtc ruby s samp select small span strike strong sub sup textarea tt u var'.split(' '));
export const VOID_TAGS = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const BLOCK_LIQUID = new Set(['for', 'if', 'unless', 'case', 'capture', 'tablerow']);
const MASK = '';

export function splitFrontMatter(text) {
  let bom = '';
  if (text.charCodeAt(0) === 0xfeff) { bom = '﻿'; text = text.slice(1); }
  const eol = /\r\n/.test(text) ? '\r\n' : '\n';
  text = text.replace(/\r\n/g, '\n');
  const m = /^---[ \t]*\n([\s\S]*?\n)?---[ \t]*(?:\n|$)/.exec(text);
  if (!m) return { bom, eol, fmRaw: '', fm: '', body: text };
  return { bom, eol, fmRaw: m[0], fm: m[1] || '', body: text.slice(m[0].length) };
}

export function joinFile({ bom, eol, fmRaw }, body) {
  const out = fmRaw + body;
  return bom + (eol === '\r\n' ? out.replace(/\n/g, '\r\n') : out);
}

// Liquid tokens with their offsets; raw/comment blocks are single opaque tokens.
export function scanLiquid(src) {
  const toks = [];
  const re = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g;
  let m;
  while ((m = re.exec(src))) {
    const text = m[0];
    const tok = { kind: text[1] === '{' ? 'out' : 'tag', start: m.index, end: m.index + text.length, text, name: '' };
    if (tok.kind === 'tag') {
      tok.name = (/^\{%-?\s*(\w+)/.exec(text) || [])[1] || '';
      if (tok.name === 'raw' || tok.name === 'comment') {
        const close = new RegExp(`\\{%-?\\s*end${tok.name}\\s*-?%\\}`, 'g');
        close.lastIndex = tok.end;
        const c = close.exec(src);
        if (c) { tok.end = c.index + c[0].length; tok.text = src.slice(tok.start, tok.end); re.lastIndex = tok.end; }
      }
    }
    toks.push(tok);
  }
  // Pair block tags so a whole {% for %}..{% endfor %} region can be locked as one unit.
  const stack = [];
  const blocks = [];
  for (const t of toks) {
    if (t.kind !== 'tag') continue;
    if (BLOCK_LIQUID.has(t.name)) stack.push(t);
    else if (t.name.startsWith('end') && BLOCK_LIQUID.has(t.name.slice(3))) {
      const want = t.name.slice(3);
      while (stack.length && stack[stack.length - 1].name !== want) stack.pop();
      const open = stack.pop();
      if (open) blocks.push({ open, close: t, start: open.start, end: t.end });
    }
  }
  return { toks, blocks };
}

// Same-length mask so HTML scanning never sees Liquid, while every offset stays valid.
export function maskText(src, toks) {
  const chars = src.split('');
  for (const t of toks) for (let i = t.start; i < t.end; i++) if (chars[i] !== '\n') chars[i] = MASK;
  // Markdown autolinks would otherwise open bogus elements that swallow the rest of the page.
  return chars.join('').replace(/<(?:https?:|ftp:|mailto:)[^\s>]*>|<[^\s<>@]+@[^\s<>]+>/g, (s) => ''.repeat(s.length));
}

// Element tree with source offsets (end-exclusive).
export function parseTree(masked) {
  const root = { t: 'root', name: '#root', start: 0, openEnd: 0, closeStart: masked.length, end: masked.length, children: [], parent: null };
  let cur = root;
  const p = new Parser({
    onopentag(name) {
      const el = { t: 'el', name, start: p.startIndex, openEnd: p.endIndex + 1, closeStart: null, end: null, children: [], parent: cur };
      cur.children.push(el);
      cur = el;
    },
    onclosetag(name, implied) {
      if (cur === root) return;
      if (VOID_TAGS.has(name)) { cur.end = cur.openEnd; cur.void = true; }
      else if (implied && p.endIndex + 1 === cur.openEnd) { cur.end = cur.openEnd; cur.selfClosing = true; }
      else if (implied) { cur.end = Math.max(p.startIndex, lastEnd(cur)); cur.implied = true; }
      else { cur.closeStart = p.startIndex; cur.end = p.endIndex + 1; }
      cur = cur.parent;
    },
    ontext() { cur.children.push({ t: 'text', start: p.startIndex, end: p.endIndex + 1, parent: cur }); },
    oncomment() { cur.children.push({ t: 'comment', start: p.startIndex, end: p.endIndex + 1, parent: cur }); },
  }, { decodeEntities: false, lowerCaseTags: true, lowerCaseAttributeNames: false, recognizeSelfClosing: true });
  p.write(masked);
  p.end();
  // htmlparser2 splits long text into several ontext events; merge neighbours.
  (function merge(n) {
    if (!n.children) return;
    const out = [];
    for (const c of n.children) {
      const prev = out[out.length - 1];
      if (c.t === 'text' && prev && prev.t === 'text' && prev.end === c.start) prev.end = c.end;
      else out.push(c);
      merge(c);
    }
    n.children = out;
  })(root);
  return root;
}

function lastEnd(el) {
  const last = el.children[el.children.length - 1];
  return last ? (last.end ?? last.start) : el.openEnd;
}

// Start-tag attributes with raw text positions (run on the masked start tag so Liquid quotes can't confuse it).
export function parseAttrs(masked, src, el) {
  const tag = masked.slice(el.start, el.openEnd);
  const re = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  re.lastIndex = 1 + el.name.length;
  const attrs = [];
  let m;
  while ((m = re.exec(tag))) {
    if (m[0] === '/' ) continue;
    const vIdx = m[2] != null ? m.index + m[0].length - m[2].length - 1 : m[3] != null ? m.index + m[0].length - m[3].length - 1 : m[4] != null ? m.index + m[0].length - m[4].length : -1;
    const vLen = m[2] ?? m[3] ?? m[4];
    attrs.push({
      at: m.index,
      name: src.slice(el.start + m.index, el.start + m.index + m[1].length),
      raw: src.slice(el.start + m.index, el.start + m.index + m[0].length),
      value: vLen == null ? null : src.slice(el.start + vIdx, el.start + vIdx + vLen.length),
      maskedName: m[1],
    });
  }
  return attrs;
}

const lineStartOf = (s, i) => s.lastIndexOf('\n', i - 1) + 1;
const lineEndOf = (s, i) => { const e = s.indexOf('\n', i); return e < 0 ? s.length : e; };

// Top-level blocks the way kramdown sees them: block HTML, comments, Liquid tag lines, markdown blocks.
export function segmentBody(body) {
  const { toks, blocks } = scanLiquid(body);
  const masked = maskText(body, toks);
  const root = parseTree(masked);
  const segs = [];

  const inElement = (pos) => root.children.some((c) => c.t === 'el' && pos > c.start && pos < c.end);
  // Root-level Liquid regions: block pairs plus standalone tag lines.
  const regions = [];
  for (const b of blocks) if (!inElement(b.start)) regions.push({ start: b.start, end: b.end });
  for (const t of toks) {
    if (t.kind !== 'tag' || inElement(t.start) || regions.some((r) => t.start >= r.start && t.end <= r.end)) continue;
    const ls = lineStartOf(body, t.start), le = lineEndOf(body, t.end);
    if (!body.slice(ls, t.start).trim() && !body.slice(t.end, le).trim()) regions.push({ start: t.start, end: t.end });
  }
  regions.sort((a, b) => a.start - b.start);
  // Merge overlaps and swallow any element that straddles a region edge.
  const merged = [];
  for (const r of regions) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end); else merged.push({ ...r });
  }
  for (const r of merged) {
    for (const c of root.children) {
      if (c.t !== 'el') continue;
      if (c.start < r.end && c.end > r.start) { r.start = Math.min(r.start, c.start); r.end = Math.max(r.end, c.end); }
    }
  }
  const inRegion = (pos) => merged.find((r) => pos >= r.start && pos < r.end);

  for (const r of merged) segs.push({ kind: 'liquid', start: r.start, end: r.end });
  // Block HTML: an element/comment starting a line (<=3 spaces). Nodes chained on the same line stay together.
  const rootNodes = root.children.filter((c) => c.t !== 'text' && !inRegion(c.start));
  for (let i = 0; i < rootNodes.length; i++) {
    const c = rootNodes[i];
    if (!/^ {0,3}$/.test(body.slice(lineStartOf(body, c.start), c.start))) continue;
    if (c.t === 'el' && SPAN_TAGS.has(c.name)) continue;
    const nodes = [c];
    let j = i;
    for (;;) {
      const last = nodes[nodes.length - 1];
      if (!body.slice(last.end, lineEndOf(body, last.end)).trim()) break;
      const nx = rootNodes[j + 1];
      const between = nx ? body.slice(last.end, nx.start) : 'x';
      if (nx && !between.trim() && !between.includes('\n')) { nodes.push(nx); j++; } else { nodes.length = 0; break; }
    }
    if (!nodes.length) continue;
    segs.push({ kind: 'html', start: c.start, end: nodes[nodes.length - 1].end, nodes });
    i = j;
  }
  segs.sort((a, b) => a.start - b.start);

  // Whatever is left is markdown; split it into blocks with markdown-it line maps.
  const out = [];
  let pos = 0;
  const pushMd = (a, b) => {
    const text = body.slice(a, b);
    if (!text.trim()) return;
    const lineStarts = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
    const tokens = mdForSplit.parse(text, {});
    for (const t of tokens) {
      if (t.level !== 0 || !t.map || t.nesting === -1) continue;
      const s = lineStarts[t.map[0]];
      const eLine = t.map[1];
      let e = eLine < lineStarts.length ? lineStarts[eLine] - 1 : text.length;
      // Trim only line breaks: trailing spaces are part of the line (a Markdown hard break).
      while (e > s && (text[e - 1] === '\n' || text[e - 1] === '\r')) e--;
      out.push({ kind: 'md', start: a + s, end: a + e });
    }
  };
  for (const s of segs) {
    if (s.start > pos) pushMd(pos, s.start);
    out.push(s);
    pos = s.end;
  }
  if (pos < body.length) pushMd(pos, body.length);
  return { toks, blocks, masked, root, segs: out };
}

const mdForSplit = new MarkdownIt({ html: true });
