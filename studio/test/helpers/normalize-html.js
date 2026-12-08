// Canonical form of an HTML document for comparing two renderers (whitespace, entities, attr order ignored).
import { parseDocument } from 'htmlparser2';

export function canonical(html) {
  const doc = parseDocument(html, { decodeEntities: true });
  const out = [];
  (function walk(n) {
    for (const c of n.children || []) {
      if (c.type === 'text') { const t = c.data.replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
      else if (c.type === 'tag' || c.type === 'script' || c.type === 'style') {
        const attrs = Object.entries(c.attribs).map(([k, v]) => `${k}="${v.replace(/\s+/g, ' ').trim()}"`).sort().join(' ');
        out.push(`<${c.name}${attrs ? ' ' + attrs : ''}>`);
        walk(c);
        out.push(`</${c.name}>`);
      }
    }
  })(doc);
  return out.join('\n')
    .replace(/\?v=\d+/g, '?v=X')
    .replace(/(Last updated )\d{1,2} \w+ \d{4}/g, '$1DATE')
    .replace(/&copy; \d{4}|© \d{4}/g, '© YEAR');
}
