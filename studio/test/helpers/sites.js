// Chen Lou Studio lives in studio/ inside the site repo, so the site root is two levels up from test/helpers.
import fs from 'node:fs';
import path from 'node:path';

const siteRoot = path.resolve(import.meta.dirname, '../../..');
export const SITE_ROOTS = [siteRoot].filter((p) => fs.existsSync(path.join(p, '_config.yml')));

export function sitePages(root) {
  const files = [];
  for (const dir of ['', '_pages']) {
    const d = path.join(root, dir);
    for (const f of fs.readdirSync(d)) if (/\.(md|html)$/.test(f) && fs.readFileSync(path.join(d, f), 'utf8').startsWith('---')) files.push(path.join(d, f));
  }
  return files;
}

export function siteIncludes(root) {
  const d = path.join(root, '_includes');
  const out = [];
  (function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) out.push(f); } })(d);
  return out;
}
