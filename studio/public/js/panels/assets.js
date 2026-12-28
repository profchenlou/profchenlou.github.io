// Pick or upload an image / video / file. Large photos are downscaled in the browser before upload.
import { h, icon, dialog, toast } from '../ui.js';
import { api, get } from '../api.js';

const MAX_SIDE = 2400;
const ACCEPT = { image: 'image/*', video: 'video/mp4,video/webm,video/quicktime', file: '.pdf,.docx,.pptx,.xlsx,.zip,.txt,.csv' };

async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const img = await createImageBitmap(file).catch(() => null);
  if (!img || Math.max(img.width, img.height) <= MAX_SIDE) return file;
  const scale = MAX_SIDE / Math.max(img.width, img.height);
  const canvas = new OffscreenCanvas(Math.round(img.width * scale), Math.round(img.height * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: file.type === 'image/png' ? 'image/png' : 'image/jpeg', quality: 0.86 });
  return new File([blob], file.name.replace(/\.(png|webp)$/i, file.type === 'image/png' ? '.png' : '.jpg'), { type: blob.type });
}

export async function uploadFile(file, { kind = 'image', dir = '', base = '' } = {}) {
  if (/\.(heic|heif)$/i.test(file.name)) throw new Error("iPhone HEIC photos can't be shown on websites. Export as JPEG first.");
  if (file.size > 95 * 1024 * 1024) throw new Error(`${file.name} is over 95 MB, which GitHub can't store. Compress it, or upload videos to YouTube and embed them.`);
  if (file.size > 50 * 1024 * 1024) toast(`${file.name} is large (${Math.round(file.size / 1e6)} MB). It will work, but pages load slower.`, 'info', 6000);
  const ready = kind === 'image' ? await shrink(file) : file;
  return api('upload', undefined, { raw: ready, query: { kind, name: ready.name, dir, base } });
}

/** Opens the picker. Resolves with { url } or null. */
export function pickAsset({ kind = 'image', title, dir = '', multiple = false } = {}) {
  let chosen = null;
  const grid = h('div', { class: 'asset-grid' }, h('p', { class: 'muted' }, 'Loading…'));
  const search = h('input', { type: 'search', placeholder: 'Search files on this site…', 'aria-label': 'Search files' });
  const sub = h('input', { type: 'text', value: dir, placeholder: 'e.g. events, people', 'aria-label': 'Folder' });
  const fileIn = h('input', { type: 'file', accept: ACCEPT[kind], multiple, hidden: true });
  let all = [];
  let resolveDialog;

  const renderGrid = () => {
    const q = search.value.toLowerCase();
    const list = all.filter((a) => a.url !== '/images/placeholder.svg' && a.url.toLowerCase().includes(q)).slice(0, 300);
    grid.replaceChildren(...(list.length ? list.map((a) => h('button', { class: 'asset', type: 'button', title: a.url, onclick: () => { chosen = [a.url]; resolveDialog([a.url]); } },
      kind === 'image' ? h('img', { src: a.url, alt: '', loading: 'lazy', onload: (e) => { const d = e.target.parentElement.querySelector('.dim'); if (d) d.textContent = `${e.target.naturalWidth} × ${e.target.naturalHeight}${a.size ? ` · ${Math.round(a.size / 1024)} KB` : ''}`; } }) : h('div', { class: 'asset-file' }, icon(kind === 'video' ? 'film' : 'file-text')),
      h('span', {}, a.name), h('span', { class: 'dim' }, a.size ? `${Math.round(a.size / 1024)} KB` : ''))) : [h('p', { class: 'muted' }, 'No files found.')]));
  };

  const onFiles = async (files) => {
    const urls = [];
    for (const f of files) {
      const t = toast(`Uploading ${f.name}…`);
      try { const r = await uploadFile(f, { kind, dir: sub.value }); urls.push(r.url); t.remove(); if (r.warning) toast(r.warning); } catch (e) { t.remove(); toast(e.message, 'error'); }
    }
    if (urls.length) { chosen = urls; resolveDialog(urls); }
  };
  fileIn.addEventListener('change', () => onFiles([...fileIn.files]));

  const drop = h('div', { class: 'dropzone', tabindex: '0', role: 'button', onclick: () => fileIn.click(), onkeydown: (e) => (e.key === 'Enter' || e.key === ' ') && fileIn.click(),
    ondragover: (e) => { e.preventDefault(); drop.classList.add('over'); }, ondragleave: () => drop.classList.remove('over'),
    ondrop: (e) => { e.preventDefault(); drop.classList.remove('over'); onFiles([...e.dataTransfer.files]); } },
  icon('upload'), h('strong', {}, `Drop ${kind === 'image' ? 'photos' : kind === 'video' ? 'a video' : 'files'} here or click to choose`),
  h('small', {}, kind === 'image' ? 'JPEG, PNG, WebP, GIF or SVG. Big photos are resized automatically.' : kind === 'video' ? 'MP4 recommended, under 95 MB. For long videos use YouTube.' : 'PDF and office files, under 95 MB.'), fileIn);

  search.addEventListener('input', renderGrid);
  get('assets', { kind }).then((r) => { all = r; renderGrid(); }).catch((e) => grid.replaceChildren(h('p', { class: 'error' }, e.message)));

  return dialog({
    title: title || (kind === 'image' ? 'Choose an image' : kind === 'video' ? 'Choose a video' : 'Choose a file'), wide: true,
    body: h('div', { class: 'assets' }, drop, h('div', { class: 'field inline' }, h('label', {}, 'Upload into folder'), sub), h('div', { class: 'asset-tools' }, search), grid),
    buttons: [{ label: 'Cancel', value: null }],
    onOpen: (_box, close) => { resolveDialog = close; },
  }).then((v) => v || chosen);
}

// --- Add files: any file, placed in the right folder automatically ---------------------------------
const mb = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
const kindOf = (file, ext) => {
  const e = file.name.split('.').pop().toLowerCase();
  return Object.keys(ext).find((k) => ext[k].includes(e === 'jpeg' ? 'jpg' : e) || ext[k].includes(e)) || null;
};

// Folder guess from the file and the page being edited: event photos go to images/events, an
// "Engaging Korea Volume 5" PDF to assets/ebooks… Returns [folder, sure].
export function guessFolder(kind, name, page, places) {
  const list = places[kind] || [];
  const words = `${page?.url || ''} ${page?.path || ''} ${page?.title || ''}`.toLowerCase();
  const sub = list.slice(1).find((d) => { const leaf = d.split('/').pop().toLowerCase(); return words.includes(leaf) || name.toLowerCase().includes(leaf.replace(/s$/, '')); });
  if (kind === 'file' && /\.pdf$/i.test(name)) {
    const books = list.find((d) => /book/i.test(d));
    if (books && (/book|volume|vol[ ._-]?\d|chapter/i.test(name) || /publication/.test(words))) return [books, true];
  }
  if (sub) return [sub, true];
  return [list[0], list.length <= 1 || kind === 'video'];
}

/** Add files to the website. Resolves with [{ url, kind, name, size }] of what was added. */
export async function addFilesDialog({ page }) {
  const info = await get('upload/places');
  const rows = h('div', { class: 'add-rows' });
  const insert = h('input', { type: 'checkbox', checked: true });
  const picked = [];
  const fileIn = h('input', { type: 'file', multiple: true, hidden: true, onchange: () => add([...fileIn.files]) });
  const render = () => rows.replaceChildren(...(picked.length ? picked.map((p, i) => {
    const kinds = Object.keys(info.places);
    const kindSel = h('select', { 'aria-label': 'What is this file?', onchange: () => { p.kind = kindSel.value; [p.folder, p.sure] = guessFolder(p.kind, p.file.name, page, info.places); render(); } },
      h('option', { value: '', disabled: true, selected: !p.kind }, 'What is this?'), ...kinds.map((k) => h('option', { value: k, selected: k === p.kind }, { image: 'Photo / image', video: 'Video', file: 'Document / PDF' }[k] || k)));
    const folderSel = p.kind ? h('select', { 'aria-label': 'Folder', onchange: () => { p.folder = folderSel.value; p.sure = true; } }, info.places[p.kind].map((d) => h('option', { value: d, selected: d === p.folder }, d + '/'))) : h('span', { class: 'muted' }, 'Choose the type first');
    return h('div', { class: `add-row ${p.kind && p.sure ? '' : 'ask'}` },
      icon(p.kind === 'image' ? 'image' : p.kind === 'video' ? 'film' : p.kind ? 'file-text' : 'circle-help'),
      h('div', { class: 'add-name' }, h('strong', {}, p.file.name), h('small', {}, `${mb(p.file.size)}${p.kind && !p.sure ? ' · please check the folder' : ''}`)),
      kindSel, folderSel,
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Remove', onclick: () => { picked.splice(i, 1); render(); } }, icon('x')));
  }) : [h('p', { class: 'muted' }, 'No files yet.')]));
  const add = (files) => {
    for (const file of files) {
      const kind = kindOf(file, info.ext);
      const [folder, sure] = kind ? guessFolder(kind, file.name, page, info.places) : [null, false];
      picked.push({ file, kind, folder, sure });
    }
    render();
  };
  const drop = h('div', { class: 'dropzone', tabindex: '0', role: 'button', onclick: () => fileIn.click(), onkeydown: (e) => (e.key === 'Enter' || e.key === ' ') && fileIn.click(),
    ondragover: (e) => { e.preventDefault(); drop.classList.add('over'); }, ondragleave: () => drop.classList.remove('over'),
    ondrop: (e) => { e.preventDefault(); drop.classList.remove('over'); add([...e.dataTransfer.files]); } },
  icon('upload'), h('strong', {}, 'Drop any files here, or click to choose'), h('small', {}, 'Photos, videos, PDFs and documents. Site Studio puts each one in the right folder and makes it smaller for the web.'), fileIn);
  render();
  const ok = await dialog({ title: 'Add files to the website', wide: true,
    body: h('div', { class: 'assets' }, drop, rows, h('label', { class: 'check' }, insert, ' Also put them on this page (after the selected block)')),
    buttons: [{ label: 'Cancel', value: false }, { label: 'Add files', primary: true, value: true, validate: () => (picked.length && picked.every((p) => p.kind && p.folder)) || (toast(picked.length ? 'Choose what each file is.' : 'Add a file first.', 'error'), false) }] });
  if (!ok) return null;
  const done = [];
  for (const p of picked) {
    const [base, ...rest] = info.places[p.kind].includes(p.folder) ? splitBase(p.folder, info.places[p.kind]) : [p.folder];
    const t = toast(`Adding ${p.file.name}…`);
    try {
      const r = await uploadFile(p.file, { kind: p.kind, base, dir: rest.join('/') });
      t.remove();
      done.push({ ...r, kind: p.kind, name: p.file.name });
      toast(`${p.file.name} added as ${r.url}${r.saved ? ` (${mb(r.saved)} smaller)` : ''}`, 'ok', 6000);
      if (r.warning) toast(r.warning);
    } catch (e) { t.remove(); toast(`${p.file.name}: ${e.message}`, 'error', 9000); }
  }
  return { files: done, insert: insert.checked };
}

// "assets/ebooks/2027" -> ["assets/ebooks", "2027"]: the top folder is one of the kind's bases.
function splitBase(folder, list) {
  const bases = list.filter((d) => !list.some((o) => o !== d && d.startsWith(o + '/')));
  const base = bases.find((b) => folder === b || folder.startsWith(b + '/')) || bases[0];
  return [base, ...folder.slice(base.length + 1).split('/').filter(Boolean)];
}

// --- Optimize all media on the site -------------------------------------------------------------------
export async function optimizeDialog() {
  const tools = await get('optimize/tools');
  const missing = Object.entries(tools).filter(([, ok]) => !ok).map(([k]) => k);
  const bar = h('progress', { max: 1, value: 0 });
  const line = h('p', { class: 'muted' }, 'Ready.');
  const out = h('div', { class: 'opt-out' });
  let started = false;
  const poll = async () => {
    const s = await get('optimize/status');
    bar.max = s.total || 1;
    bar.value = s.done || 0;
    line.textContent = s.running ? `Working on ${s.current || '…'} (${s.done}/${s.total})` : s.error ? `Stopped: ${s.error}` : s.result ? 'Finished.' : 'Ready.';
    if (s.result) {
      const r = s.result;
      out.replaceChildren(h('p', {}, h('strong', {}, `${r.changed} of ${r.checked} files made smaller: ${mb(r.before)} → ${mb(r.after)}.`), ' Pages that showed a renamed photo were updated too. Publish to put it on the live site.'),
        h('ul', { class: 'file-list' }, r.results.map((x) => h('li', {}, x.error ? `${x.rel}: ${x.error}` : `${x.rel}${x.renamed ? ` → ${x.to}` : ''}: ${mb(x.before)} → ${mb(x.after)}`))));
    }
    if (s.running) setTimeout(poll, 800);
  };
  const start = async () => { if (started) return; started = true; await api('optimize/start', {}); poll(); };
  poll();
  await dialog({ title: 'Make files smaller', wide: true,
    body: h('div', { class: 'form' },
      h('p', {}, 'Shrinks every photo, video and PDF on this site so pages load faster: photos become AVIF or JPEG (whichever is smaller; banner photos stay JPEG for link previews), videos MP4, PDFs a lighter PDF. A file is only replaced when it gets at least 10% smaller, and new uploads are done automatically.'),
      missing.length ? h('p', { class: 'warn' }, icon('circle-alert'), ` Missing tools for: ${missing.join(', ')}. Close Site Studio and open it again to install them.`) : null,
      h('button', { class: 'btn primary', type: 'button', onclick: start }, icon('wand-sparkles'), ' Start'), bar, line, out),
    buttons: [{ label: 'Close', value: true }] });
}
