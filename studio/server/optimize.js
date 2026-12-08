// Shrinks a website's media so pages load fast and the GitHub repo stays small:
//   images -> AVIF or JPEG, whichever is smaller (an image used by a banner, the page settings or site
//             data stays JPEG/PNG, because link previews on social media can't show AVIF)
//   videos -> H.264 MP4 (max 1920 px wide, "fast start" for streaming)
//   PDFs   -> photos re-encoded at 72 dpi of their size on the page; text and drawings untouched
// A file is replaced only when the result is at least 10% smaller. Every checked file's fingerprint
// goes into .studio-optimized.json (a dotfile, so Jekyll never publishes it), so nothing is
// re-encoded twice, even on another computer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';

const IMAGES = new Set(['jpg', 'jpeg', 'png']);
const VIDEOS = new Set(['mp4', 'm4v']);
const TEXT = /\.(md|markdown|html?|ya?ml|css|js|json|xml)$/i;
const KEEP = 0.9;
const MAX_SIDE = 2400;
export const MANIFEST = '.studio-optimized.json';

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const extOf = (f) => path.extname(f).slice(1).toLowerCase();
const run = (cmd, args, timeout = 30 * 60000) => new Promise((resolve, reject) => execFile(cmd, args, { timeout, maxBuffer: 1 << 26 }, (e, out, err) => (e ? reject(new Error(String(err || e.message).trim().split('\n').slice(-3).join(' '))) : resolve(out))));

// Optional tools: Site Studio still runs without them (the optimizer then says what is missing).
let toolCache = null;
export async function tools() {
  if (toolCache) return toolCache;
  const t = { sharp: null, ffmpeg: null, gs: null, gsWasm: null };
  try { t.sharp = (await import('sharp')).default; } catch {}
  try { const f = (await import('ffmpeg-static')).default; if (f && fs.existsSync(f)) t.ffmpeg = f; } catch {}
  for (const p of ['/opt/homebrew/bin/gs', '/usr/local/bin/gs', '/usr/bin/gs']) if (fs.existsSync(p)) { t.gs = p; break; }
  if (!t.gs) try { t.gsWasm = (await import('@jspawn/ghostscript-wasm')).default; } catch {}
  toolCache = t;
  return t;
}

function readManifest(root) { try { return JSON.parse(fs.readFileSync(path.join(root, MANIFEST), 'utf8')); } catch { return { version: 1, files: {} }; } }
function writeManifest(root, m) {
  m.files = Object.fromEntries(Object.entries(m.files).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(path.join(root, MANIFEST), JSON.stringify(m, null, 1) + '\n');
}

// Files git knows about (tracked or new, not ignored): never _site/, node_modules/…
function repoFiles(root) {
  const out = execFileSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString();
  return [...new Set(out.split('\0').filter(Boolean))].filter((f) => fs.existsSync(path.join(root, f)));
}

// Where each media file is mentioned. A mention in YAML or front matter is "data": that image may
// feed a social-media preview, so it may become JPEG but never AVIF. A mention in a layout or the
// <head> (icons, logos with type="image/png") is "head": the file keeps its format and name.
function referenceIndex(root, files) {
  const texts = files.filter((f) => TEXT.test(f) && !f.startsWith('assets/js/vendor') && fs.statSync(path.join(root, f)).size < 2e6)
    .map((f) => {
      const text = fs.readFileSync(path.join(root, f), 'utf8');
      const fm = /^---\r?\n[\s\S]*?\r?\n---/.exec(text);
      return { f, text, fmEnd: fm ? fm[0].length : 0, data: /\.ya?ml$/i.test(f), head: f.startsWith('_layouts/') || /(^|\/)(head|meta|seo)[^/]*\.html$/i.test(f) };
    });
  return (rel) => {
    const forms = [rel, encodeURI(rel)];
    const base = path.basename(rel);
    const refs = [];
    let bareName = false;
    for (const t of texts) {
      let hit = false;
      for (const form of forms) {
        for (let i = t.text.indexOf(form); i >= 0; i = t.text.indexOf(form, i + 1)) {
          hit = true;
          refs.push({ file: t.f, protected: t.data || t.head || i < t.fmEnd, head: t.head });
        }
      }
      if (!hit && t.text.includes(base) && /\.ya?ml$/i.test(t.f)) bareName = true;
    }
    return { refs, bareName };
  };
}

function rewriteRefs(root, files, fromRel, toRel) {
  for (const f of new Set(files)) {
    const full = path.join(root, f);
    let text = fs.readFileSync(full, 'utf8');
    for (const [a, b] of [[fromRel, toRel], [encodeURI(fromRel), encodeURI(toRel)]]) text = text.split(a).join(b);
    fs.writeFileSync(full, text);
  }
}

function freeName(root, rel, newExt) {
  const dir = path.dirname(rel);
  const stem = path.basename(rel, path.extname(rel));
  let name = `${stem}.${newExt}`;
  for (let n = 2; fs.existsSync(path.join(root, dir, name)); n++) name = `${stem}-${n}.${newExt}`;
  return path.posix.join(dir.split(path.sep).join('/'), name);
}

async function encodeImage(sharp, buf, src, { avif, jpeg }) {
  const meta = await sharp(buf, { failOn: 'none' }).metadata();
  if ((meta.pages || 1) > 1) return [];
  const big = Math.max(meta.width || 0, meta.height || 0) > MAX_SIDE;
  const base = () => { let p = sharp(buf, { failOn: 'none' }).rotate(); if (big) p = p.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true }); return p; };
  const opaque = !meta.hasAlpha || (await sharp(buf, { failOn: 'none' }).stats()).isOpaque;
  const out = [];
  if (src === 'png') out.push(['png', await base().png({ palette: true, quality: 90, compressionLevel: 9, effort: 7 }).toBuffer()]);
  if (src === 'jpg' || src === 'jpeg' || (jpeg && opaque)) out.push([src === 'jpeg' ? 'jpeg' : 'jpg', await base().flatten({ background: '#ffffff' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()]);
  if (avif) out.push(['avif', await base().avif({ quality: 55, effort: 4 }).toBuffer()]);
  return out;
}

async function encodeVideo(ffmpeg, file) {
  const out = path.join(os.tmpdir(), `studio-${crypto.randomUUID()}.mp4`);
  try {
    await run(ffmpeg, ['-y', '-v', 'error', '-i', file, '-map_metadata', '-1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-vf', "scale='min(1920,iw)':-2", '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
    return fs.readFileSync(out);
  } finally { fs.rmSync(out, { force: true }); }
}

// Ghostscript passes JPEG photos through untouched by default, so they must be re-encoded on purpose
// (PassThroughJPEGImages=false). Images are scaled to 72 dpi of their size on the page (photos in
// e-books are often placed oversized and cropped, so a fixed pixel cap would blur what is visible).
const JPEG_DICT = '<< /QFactor 0.76 /Blend 1 /HSamples [2 1 1 2] /VSamples [2 1 1 2] >>';
const GS_ARGS = ['-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.5', '-dNOPAUSE', '-dQUIET', '-dBATCH', '-dDetectDuplicateImages=true', '-dSubsetFonts=true', '-dCompressFonts=true',
  '-dPassThroughJPEGImages=false', '-dPassThroughJPXImages=false',
  '-dDownsampleColorImages=true', '-dColorImageDownsampleType=/Bicubic', '-dColorImageResolution=72', '-dColorImageDownsampleThreshold=1.0',
  '-dDownsampleGrayImages=true', '-dGrayImageDownsampleType=/Bicubic', '-dGrayImageResolution=72', '-dGrayImageDownsampleThreshold=1.0',
  '-dDownsampleMonoImages=true', '-dMonoImageResolution=300',
  '-dAutoFilterColorImages=false', '-dColorImageFilter=/DCTEncode', '-dAutoFilterGrayImages=false', '-dGrayImageFilter=/DCTEncode'];
const GS_DICTS = ['-c', `<< /ColorImageDict ${JPEG_DICT} /GrayImageDict ${JPEG_DICT} >> setdistillerparams`, '-f'];
async function encodePdf(t, file) {
  if (t.gs) {
    const out = path.join(os.tmpdir(), `studio-${crypto.randomUUID()}.pdf`);
    try { await run(t.gs, [...GS_ARGS, `-sOutputFile=${out}`, ...GS_DICTS, file]); return fs.readFileSync(out); } finally { fs.rmSync(out, { force: true }); }
  }
  const gs = await t.gsWasm({ print() {}, printErr() {} });
  gs.FS.writeFile('/in.pdf', fs.readFileSync(file));
  gs.callMain([...GS_ARGS, '-sOutputFile=/out.pdf', ...GS_DICTS, '/in.pdf']);
  return Buffer.from(gs.FS.readFile('/out.pdf'));
}

/**
 * Optimize one file (path relative to the site root). `refsOf` tells where it is mentioned; for a
 * fresh upload pass { upload: true, banner } instead. Returns what happened, never throws for a
 * file it can't handle.
 */
export async function optimizeFile(root, rel, { refsOf = null, upload = false, banner = false, dryRun = false, manifest = null } = {}) {
  const t = await tools();
  const file = path.join(root, rel);
  const kind = IMAGES.has(extOf(rel)) ? 'image' : VIDEOS.has(extOf(rel)) ? 'video' : extOf(rel) === 'pdf' ? 'pdf' : null;
  if (!kind) return { rel, skipped: 'type' };
  const buf = fs.readFileSync(file);
  const before = buf.length;
  const m = manifest || readManifest(root);
  if (m.files[rel] === sha(buf)) return { rel, skipped: 'done' };
  const remember = (b) => { m.files[rel] = sha(b); if (!manifest && !dryRun) writeManifest(root, m); };
  let cands = [];
  let refs = { refs: [], bareName: false };
  try {
    if (kind === 'image') {
      if (!t.sharp) return { rel, skipped: 'missing image tool (run the installer)' };
      if (refsOf) refs = refsOf(rel);
      const referenced = refs.refs.length > 0 && !refs.bareName && !refs.refs.some((r) => r.head);
      const avif = upload ? !banner : referenced && refs.refs.every((r) => !r.protected);
      const jpeg = upload || referenced;
      cands = await encodeImage(t.sharp, buf, extOf(rel), { avif, jpeg });
    } else if (kind === 'video') {
      if (!t.ffmpeg) return { rel, skipped: 'missing video tool (run the installer)' };
      cands = [[extOf(rel), await encodeVideo(t.ffmpeg, file)]];
    } else {
      if (!t.gs && !t.gsWasm) return { rel, skipped: 'missing PDF tool (run the installer)' };
      cands = [['pdf', await encodePdf(t, file)]];
    }
  } catch (e) { return { rel, error: e.message }; }
  const best = cands.filter(([, b]) => b?.length).sort((a, b) => a[1].length - b[1].length)[0];
  if (!best || best[1].length > before * KEEP) { remember(buf); return { rel, before, after: before, kept: true }; }
  const [ext, data] = best;
  const same = ext === extOf(rel) || (ext === 'jpg' && extOf(rel) === 'jpeg');
  const toRel = same ? rel : freeName(root, rel, ext);
  if (!dryRun) {
    fs.writeFileSync(path.join(root, toRel), data);
    if (!same) {
      fs.rmSync(file);
      rewriteRefs(root, refs.refs.map((r) => r.file), rel, toRel);
      delete m.files[rel];
    }
    m.files[toRel] = sha(data);
    if (!manifest) writeManifest(root, m);
  }
  return { rel, to: toRel, before, after: data.length, renamed: !same, refsUpdated: same ? 0 : new Set(refs.refs.map((r) => r.file)).size };
}

/** Optimize every image, video and PDF in a site. `onProgress({ done, total, current })`. */
export async function optimizeSite(root, { dryRun = false, onProgress = () => {} } = {}) {
  const files = repoFiles(root);
  const media = files.filter((f) => (IMAGES.has(extOf(f)) || VIDEOS.has(extOf(f)) || extOf(f) === 'pdf') && !f.startsWith('_site/'));
  const manifest = readManifest(root);
  const results = [];
  let refsOf = referenceIndex(root, files);
  for (const [i, rel] of media.entries()) {
    onProgress({ done: i, total: media.length, current: rel });
    const r = await optimizeFile(root, rel, { refsOf, dryRun, manifest });
    results.push(r);
    // Renames rewrite pages, so mentions must be re-read before the next file.
    if (r.renamed && !dryRun) refsOf = referenceIndex(root, repoFiles(root));
  }
  if (!dryRun) writeManifest(root, manifest);
  onProgress({ done: media.length, total: media.length, current: null });
  const changed = results.filter((r) => r.to);
  return {
    checked: results.length, changed: changed.length,
    before: changed.reduce((s, r) => s + r.before, 0), after: changed.reduce((s, r) => s + r.after, 0),
    errors: results.filter((r) => r.error), missing: [...new Set(results.map((r) => r.skipped).filter((s) => s && s.startsWith('missing')))],
    results,
  };
}
