// Page body -> canvas HTML for GrapesJS + a source map that lets assemble.js reuse original bytes.
// Every source element gets data-sid; Liquid becomes resolved URLs, inline chips or locked previews.
import { parseTree, parseAttrs, segmentBody, SPAN_TAGS } from './segment.js';
import { decodeHTML } from 'entities';
import { parseDocument } from 'htmlparser2';

const RAW_TAGS = new Set(['script', 'style', 'noscript', 'template']);
const URL_LIQUID = /^\{\{-?\s*(['"])(.*?)\1\s*\|\s*(relative_url|absolute_url)\s*-?\}\}$/;
const ENTITY_RE = /&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi;

export function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// Strip anything executable from a rendered preview (inserted same-origin with the editor).
export function sanitize(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/\s(on[a-z]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|action)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

/**
 * @param {string} body page body (front matter removed, LF line endings)
 * @param {{ renderLiquid: (tpl: string) => string, md: import('markdown-it').default, site: { baseurl?: string, url?: string } }} ctx
 */
export function buildCanvas(body, ctx) {
  const seg = segmentBody(body);
  const { masked, toks } = seg;
  const sids = [];
  const lq = [];
  const env = { idCounter: {} };
  const baseurl = ctx.site?.baseurl || '';
  const resolveUrl = (m) => (m[3] === 'absolute_url' ? (ctx.site?.url || '') : '') + baseurl + m[2];

  // Assigns/captures earlier in the page, replayed before rendering a locked preview so it sees them.
  // Only page-level ones: those inside a loop or condition belong to it, and a capture needs its end tag.
  const nested = (x) => seg.blocks.some((b) => b.start < x.start && b.end > x.end);
  const assigns = [...toks.filter((t) => t.kind === 'tag' && t.name === 'assign'), ...seg.blocks.filter((b) => b.open.name === 'capture')]
    .filter((x) => !nested(x)).sort((a, b) => a.start - b.start);
  const assignsBefore = (pos) => assigns.filter((x) => x.end <= pos).map((x) => body.slice(x.start, x.end)).join('');
  const render = (pos, tpl) => {
    try { return ctx.renderLiquid(assignsBefore(pos) + tpl); } catch (e) { return `<span class="studio-liquid-error">${escapeAttr(e.message)}</span>`; }
  };

  // Smallest element containing each Liquid block gets locked.
  const lockSet = new Set();
  const tree = seg.root;
  const smallest = (node, a, b) => {
    for (const c of node.children || []) if (c.t === 'el' && c.start < a && c.end >= b) return smallest(c, a, b) || c;
    return null;
  };
  for (const b of seg.blocks) { const el = smallest(tree, b.start, b.end); if (el) lockSet.add(el); }
  const tokIn = (a, b) => toks.filter((t) => t.start >= a && t.end <= b);
  const ents = (a, b) => [...new Set((body.slice(a, b).match(ENTITY_RE) || []).map((e) => e.slice(1, -1)))];
  const indentOf = (pos) => { const ls = body.lastIndexOf('\n', pos - 1) + 1; const pre = body.slice(ls, pos); return /^[ \t]*$/.test(pre) ? pre : null; };

  const newSid = (rec) => { sids.push(rec); return sids.length - 1; };

  function emitLocked(el, kind = 'locked') {
    const slice = body.slice(el.start, el.end);
    const sid = newSid({ kind, start: el.start, end: el.end, name: el.name, ents: ents(el.start, el.end) });
    if (RAW_TAGS.has(el.name)) return { sid, html: `<studio-raw data-sid="${sid}" data-label="${el.name}"></studio-raw>` };
    const rendered = sanitize(render(el.start, slice)).replace(/^\s*<([a-zA-Z][\w-]*)/, (m, n) => `<${n} data-sid="${sid}" data-studio-locked="1"`);
    return { sid, html: rendered };
  }

  // Children of an element as pieces: ws / text / el / comment / lq.
  function pieces(el) {
    const out = [];
    for (const c of el.children) {
      if (c.t !== 'text') { out.push({ type: c.t, node: c }); continue; }
      let pos = c.start;
      for (const t of tokIn(c.start, c.end)) {
        if (t.start > pos) out.push(textPiece(pos, t.start));
        out.push({ type: 'lq', tok: t });
        pos = t.end;
      }
      if (pos < c.end) out.push(textPiece(pos, c.end));
    }
    return out;
  }
  const textPiece = (a, b) => ({ type: body.slice(a, b).trim() ? 'text' : 'ws', start: a, end: b });
  const isInline = (p) => p && (p.type === 'text' || p.type === 'lq' || (p.type === 'el' && SPAN_TAGS.has(p.node.name)));

  function emitChildren(el, rec) {
    const ps = pieces(el);
    rec.comments = [];
    let html = '';
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const lead = i > 0 && ps[i - 1].type === 'ws' ? body.slice(ps[i - 1].start, ps[i - 1].end) : '';
      if (p.type === 'ws') {
        const text = body.slice(p.start, p.end);
        // GrapesJS drops newline whitespace; between inline neighbours that would glue words together.
        html += text.includes('\n') && isInline(ps[i - 1]) && isInline(ps[i + 1]) ? ' ' : text;
        if (i === ps.length - 1) rec.tail = text;
      } else if (p.type === 'text') {
        html += body.slice(p.start, p.end);
      } else if (p.type === 'comment') {
        rec.comments.push({ text: body.slice(p.node.start + 4, p.node.end - 3), lead });
        html += body.slice(p.node.start, p.node.end);
      } else if (p.type === 'lq') {
        const id = lq.push({ text: p.tok.text, lead }) - 1;
        const out = sanitize(render(p.tok.start, p.tok.text));
        const block = /<(div|p|section|ul|ol|h[1-6]|hr|figure|table|article|nav|header|footer)\b/i.test(out);
        html += `<studio-liquid data-lq="${id}"${block ? ' data-block="1"' : ''}>${out}</studio-liquid>`;
      } else {
        const r = emitEl(p.node, lead);
        html += r.html;
      }
    }
    return html;
  }

  function emitEl(el, lead) {
    const attrs = parseAttrs(masked, body, el);
    let locked = lockSet.has(el) || RAW_TAGS.has(el.name);
    const canvasAttrs = [];
    for (const a of attrs) {
      if (a.maskedName.includes('')) { locked = true; break; }
      if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value || '')) { locked = true; break; }
      let value = a.value;
      if (value != null && value.includes('{')) {
        const inner = toks.filter((t) => t.start >= el.start && t.end <= el.openEnd && value.includes(t.text));
        for (const t of inner) {
          const m = URL_LIQUID.exec(t.text);
          if (!m) { locked = true; break; }
          value = value.replace(t.text, resolveUrl(m));
        }
        if (locked) break;
      }
      canvasAttrs.push({ ...a, canvasRaw: value });
    }
    if (locked) {
      const r = emitLocked(el);
      sids[r.sid].lead = lead;
      return r;
    }
    const rec = {
      kind: 'el', name: el.name, start: el.start, end: el.end, openEnd: el.openEnd, closeStart: el.closeStart,
      implied: !!el.implied, void: !!el.void, selfClosing: !!el.selfClosing, lead, tail: '', indent: indentOf(el.start), ents: ents(el.start, el.end),
      attrs: canvasAttrs.map((a) => ({ name: a.name, raw: a.raw, value: a.value, at: a.at })),
    };
    const sid = newSid(rec);
    const startTag = `<${el.name} data-sid="${sid}"` + canvasAttrs.map((a) => (a.canvasRaw == null ? ` ${a.name}` : ` ${a.name}="${escapeAttr(decodeHTML(a.canvasRaw))}"`)).join('') + '>';
    if (el.void) return { sid, html: startTag };
    const inner = emitChildren(el, rec);
    // Whitespace hugging the text inside e.g. <p>\n  text\n</p>, restored when the text is re-emitted.
    const firstT = el.children[0], lastT = el.children[el.children.length - 1];
    if (firstT?.t === 'text') rec.innerLead = /^\s*/.exec(body.slice(firstT.start, firstT.end))[0];
    if (lastT?.t === 'text') rec.innerTail = /\s*$/.exec(body.slice(lastT.start, lastT.end))[0];
    return { sid, html: startTag + inner + `</${el.name}>` };
  }

  // Root: segments in order with the gaps between them as leads.
  const root = { kind: 'root', comments: [], tail: '', firstLead: '' };
  let html = '';
  let pos = 0;
  let first = true;
  let rootIdx = 0;
  const markRoot = (sid) => Object.assign(sids[sid], { root: true, rootIdx: rootIdx++ });
  const takeLead = (start) => { const g = body.slice(pos, start); if (first) { root.firstLead = g; first = false; } return g; };
  for (const s of seg.segs) {
    if (s.kind === 'html') {
      for (const n of s.nodes) {
        const lead = takeLead(n.start);
        if (n.t === 'comment') {
          root.comments.push({ text: body.slice(n.start + 4, n.end - 3), lead, rootIdx: rootIdx++ });
          html += body.slice(n.start, n.end) + '\n';
        } else {
          const r = emitEl(n, lead);
          markRoot(r.sid);
          html += r.html + '\n';
        }
        pos = n.end;
      }
      continue;
    }
    const lead = takeLead(s.start);
    pos = s.end;
    const text = body.slice(s.start, s.end);
    if (s.kind === 'liquid') {
      const sid = newSid({ kind: 'raw', start: s.start, end: s.end, lead });
      markRoot(sid);
      html += `<studio-liquid data-sid="${sid}" data-block="1">${sanitize(render(s.start, text))}</studio-liquid>\n`;
      continue;
    }
    // Markdown block.
    const inner = tokIn(s.start, s.end);
    let src = text;
    let locked = false;
    for (const t of inner) {
      const m = URL_LIQUID.exec(t.text);
      if (m) src = src.replace(t.text, resolveUrl(m)); else locked = true;
    }
    const rendered = locked ? ctx.md.render(render(s.start, text), env) : ctx.md.render(src, env);
    const sid = newSid({ kind: locked ? 'locked' : 'md', start: s.start, end: s.end, lead, ents: [] });
    markRoot(sid);
    const doc = parseDocument(rendered);
    const roots = doc.children.filter((c) => c.type !== 'text' || c.data.trim());
    const extra = locked ? ' data-studio-locked="1"' : '';
    html += (roots.length === 1 && roots[0].type === 'tag'
      ? rendered.trim().replace(/^<([a-zA-Z][\w-]*)/, (m0, n) => `<${n} data-sid="${sid}"${extra}`)
      : `<studio-md data-sid="${sid}"${extra}>${rendered.trim()}</studio-md>`) + '\n';
  }
  root.tail = body.slice(pos);
  return { html, map: { root, sids, lq } };
}
