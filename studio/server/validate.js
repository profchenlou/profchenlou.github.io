// Content checks shown before saving a data list and before publishing. "error" stops publishing (the
// website would break or show editor leftovers); "warning" is advice and never blocks. Nothing here
// changes any file. Missing Chinese translations are not reported: they show English on the website and
// are listed in Site data → Translations instead.
import fs from 'node:fs';
import path from 'node:path';
import { parseYaml } from './yaml-edit.js';
import { splitFrontMatter } from './segment.js';
import { gateErrors } from './assemble.js';

const URL_OK = /^(https?:\/\/[^\s]+|mailto:[^\s]+|\/[^\s]*|#[\w-]*)$/i;
const DOI_OK = /^(https?:\/\/(dx\.)?doi\.org\/)?10\.\d{4,9}\/\S+$/i;
const YEAR = /^(19|20)\d{2}$/;
const DATE = /^(19|20)\d{2}(-\d{2}(-\d{2})?)?$/;
// "2024 - 2026", "2025 - present", "2023 - 2025 (IGP)", "2026", "2026 (in progress)", "Jan 2025 - present"
const SIDE = String.raw`(\d{1,2} )?([A-Za-z]{3,9}\.? )?(19|20)\d{2}( [A-Za-z]{3,9}\.?)?`;
const RANGE = new RegExp(String.raw`^${SIDE}(\s*[-–]\s*(${SIDE}|present))?(\s*\(.+\))?$`, 'i');

const label = (f) => f.label.replace(/\s*\(.*\)$/, '');

/** Problems with one item of a collection: [{ level, field, message }]. */
export function checkItem(col, item, root) {
  const out = [];
  const add = (level, f, message) => out.push({ level, field: f?.key, message });
  for (const f of col.fields || []) {
    const v = item?.[f.key];
    const s = typeof v === 'string' ? v.trim() : v;
    if (f.required && (s == null || s === '' || (Array.isArray(s) && !s.length))) { add('error', f, `${label(f)} is empty`); continue; }
    if (typeof s !== 'string' || !s) continue;
    if (f.type === 'url' && !URL_OK.test(s)) add('warning', f, `${label(f)} does not look like a web address (start it with https://)`);
    if (f.key === 'doi' && !DOI_OK.test(s)) add('warning', f, 'The DOI should look like 10.1080/00913367.2019.1640000 (or a https://doi.org/ link)');
    if (f.key === 'year' && !YEAR.test(s) && !/^(forthcoming|in press)$/i.test(s) && !RANGE.test(s)) add('warning', f, `Year "${s}" is not a four-digit year`);
    if (f.key === 'date' && !DATE.test(s)) add('warning', f, `Date "${s}" should be a year (2026) or a full date (2026-11-12)`);
    if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(s)) add('warning', f, `${label(f)} should be a date like 2026-12-11`);
    if (/^(years|period)$/.test(f.key) && !RANGE.test(s)) add('warning', f, `"${s}" is not a year or a range like "2024 - 2026" or "2025 - present"`);
    if (/^(years|period)$/.test(f.key)) {
      const m = /((19|20)\d{2})\s*[-–]\s*((19|20)\d{2})/.exec(s);
      if (m && +m[3] < +m[1]) add('warning', f, `The range ${m[1]}–${m[3]} ends before it starts`);
    }
    if ((f.type === 'image' || f.type === 'file') && s.startsWith('/') && root && !fs.existsSync(path.join(root, decodeURI(s.split(/[?#]/)[0])))) add('warning', f, `${label(f)}: the file ${s} is not on this computer`);
  }
  for (const fig of Array.isArray(item?.figures) ? item.figures : []) {
    if (fig?.src?.startsWith('/') && root && !fs.existsSync(path.join(root, decodeURI(fig.src)))) out.push({ level: 'warning', field: 'figures', message: `Figure image ${fig.src} is not on this computer` });
  }
  return out;
}

/** Problems with one whole list: per-item problems plus duplicate identifiers. */
export function checkCollection(col, items, root) {
  const out = [];
  (items || []).forEach((it, i) => { for (const p of checkItem(col, it, root)) out.push({ ...p, index: i }); });
  const seen = new Map();
  (items || []).forEach((it, i) => {
    const id = it && typeof it.id === 'string' ? it.id.trim() : '';
    if (!id) return;
    if (seen.has(id)) out.push({ level: 'warning', index: i, field: 'id', message: `The identifier "${id}" is used twice` });
    seen.set(id, i);
  });
  return out;
}

/** Checks for the files about to be published: [{ level, file, message }]. */
export function checkFiles(site, files) {
  const out = [];
  for (const f of files) {
    if (f.status === 'deleted' || f.conflicted) continue;
    const rel = f.path;
    let text;
    try { text = site.read(rel); } catch { continue; }
    if (/\.ya?ml$/.test(rel)) {
      let doc;
      try { doc = parseYaml(text); } catch (e) { out.push({ level: 'error', file: rel, message: `This data file cannot be read by the website: ${e.message.split('\n')[0]}` }); continue; }
      for (const col of site.profile.collections.filter((c) => c.file === rel && !(c.path || []).includes('*'))) {
        const items = (col.path || []).reduce((o, k) => o?.[k], doc);
        if (!Array.isArray(items)) continue;
        for (const p of checkCollection(col, items, site.root)) {
          const t = String(items[p.index]?.[col.title] ?? '').slice(0, 60);
          out.push({ level: p.level, file: rel, message: `${col.label}${t ? `, “${t}”` : ` #${p.index + 1}`}: ${p.message}` });
        }
      }
    } else if (/\.(md|markdown|html)$/.test(rel) && !rel.startsWith('studio/')) {
      if (text.startsWith('---')) {
        try { parseYaml(splitFrontMatter(text).fm || ''); } catch (e) { out.push({ level: 'error', file: rel, message: `The page settings at the top cannot be read: ${e.message.split('\n')[0]}` }); }
      }
      for (const m of gateErrors(text)) out.push({ level: 'error', file: rel, message: m });
      if (text.includes('/images/placeholder.svg')) out.push({ level: 'warning', file: rel, message: 'A picture has not been chosen yet: the grey placeholder is still on this page' });
    }
  }
  return out;
}
