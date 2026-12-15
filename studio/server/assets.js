// Uploads into the repo and the asset picker listing.
import fs from 'node:fs';
import path from 'node:path';

const EXT = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'],
  video: ['mp4', 'webm', 'm4v', 'mov'],
  file: ['pdf', 'docx', 'pptx', 'xlsx', 'zip', 'txt', 'csv'],
};
const MAX = 95 * 1024 * 1024; // GitHub refuses files over 100 MB

export const slug = (s, fallback = 'file') => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || fallback;

// A kind may have several top folders (KSL keeps e-books in assets/ebooks, other files in assets/files).
export const bases = (site, kind) => [].concat(site.profile.uploads?.[kind] || (kind === 'video' ? 'videos' : kind === 'file' ? 'assets/files' : 'images'));

// Every folder an upload of each kind may go to (existing sub-folders included), for the upload dialog.
export function places(site) {
  const out = {};
  for (const kind of Object.keys(EXT)) {
    const dirs = new Set(bases(site, kind));
    for (const b of bases(site, kind)) {
      const root = path.join(site.root, b);
      if (fs.existsSync(root)) for (const e of fs.readdirSync(root, { withFileTypes: true })) if (e.isDirectory() && !e.name.startsWith('.')) dirs.add(`${b}/${e.name}`);
    }
    out[kind] = [...dirs];
  }
  return { places: out, ext: EXT };
}

export function list(site, kind) {
  const out = [];
  for (const base of bases(site, kind)) listInto(site, kind, base, out);
  return out.sort((a, b) => b.mtime - a.mtime);
}

function listInto(site, kind, base, out) {
  const exts = new Set(EXT[kind] || EXT.image);
  const root = path.join(site.root, base);
  (function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (exts.has(path.extname(e.name).slice(1).toLowerCase())) {
        const st = fs.statSync(f);
        out.push({ url: '/' + path.relative(site.root, f).split(path.sep).join('/'), name: e.name, size: st.size, mtime: st.mtimeMs });
      }
    }
  })(root);
}

export function upload(site, q, buf) {
  const kind = EXT[q.kind] ? q.kind : 'image';
  const orig = String(q.name || 'upload');
  const ext = path.extname(orig).slice(1).toLowerCase();
  if (ext === 'heic' || ext === 'heif') throw Object.assign(new Error('HEIC photos (from iPhone) can\'t be shown on the web. Export the photo as JPEG and upload that.'), { status: 400 });
  if (!EXT[kind].includes(ext)) throw Object.assign(new Error(`.${ext || '?'} files can't be uploaded as ${kind}. Allowed: ${EXT[kind].join(', ')}`), { status: 400 });
  if (buf.length > MAX) throw Object.assign(new Error('That file is over 95 MB. GitHub can\'t store files that large; compress it or host it elsewhere (YouTube for videos).'), { status: 413 });
  if (ext === 'svg' && /<script|\son\w+\s*=|javascript:/i.test(buf.toString('utf8'))) throw Object.assign(new Error('That SVG contains scripts and was refused.'), { status: 400 });
  const base = bases(site, kind).includes(q.base) ? q.base : bases(site, kind)[0];
  const sub = String(q.dir || '').split(/[\\/]/).map((x) => slug(x, '')).filter(Boolean).join('/');
  const dir = path.join(site.root, base, sub);
  if (!dir.startsWith(path.join(site.root, base))) throw Object.assign(new Error('Bad folder'), { status: 400 });
  fs.mkdirSync(dir, { recursive: true });
  const stem = slug(path.basename(orig, path.extname(orig)));
  let name = `${stem}.${ext === 'jpeg' ? 'jpg' : ext}`;
  for (let n = 2; fs.existsSync(path.join(dir, name)) && q.overwrite !== '1'; n++) name = `${stem}-${n}.${ext === 'jpeg' ? 'jpg' : ext}`;
  fs.writeFileSync(path.join(dir, name), buf);
  const url = '/' + path.relative(site.root, path.join(dir, name)).split(path.sep).join('/');
  return { url, size: buf.length, warning: buf.length > 50 * 1024 * 1024 ? 'Large file (over 50 MB): GitHub will warn about it.' : null };
}
