// Mimics what GrapesJS hands back for an untouched canvas: decoded text, newline whitespace dropped.
import { parseDocument } from 'htmlparser2';

export function canvasTree(html, map, { deep = false } = {}) {
  const doc = parseDocument(html, { decodeEntities: true });
  return walk(doc.children);

  function walk(nodes) {
    const out = [];
    nodes.forEach((n, i) => {
      if (n.type === 'text') {
        const t = n.data;
        const firstOrLast = i === 0 || i === nodes.length - 1;
        if (t !== ' ' && !t.trim() && (firstOrLast || t.includes('\n'))) return;
        if (typeof out[out.length - 1] === 'string') out[out.length - 1] += t; else out.push(t);
        return;
      }
      if (n.type === 'comment') { out.push({ c: n.data }); return; }
      if (n.type !== 'tag' && n.type !== 'script' && n.type !== 'style') return;
      const a = { ...n.attribs };
      if (a['data-lq'] != null) { out.push({ l: +a['data-lq'] }); return; }
      if (a['data-sid'] != null) {
        const s = +a['data-sid'];
        const rec = map.sids[s];
        if (!deep || rec.kind !== 'el') { out.push({ s, same: 1 }); return; }
        delete a['data-sid'];
        out.push({ s, tag: n.name, at: a, ad: {}, ch: walk(n.children) });
        return;
      }
      out.push({ tag: n.name, at: a, ch: walk(n.children) });
    });
    return out;
  }
}
