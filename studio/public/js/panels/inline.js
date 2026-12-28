// Type straight on the page into text that comes from the site data (news, CV rows, the profile, the
// menu). The text on the page is matched to the field that holds exactly that text; anything the page
// composes from several fields (dates, references) has no match and is edited in its form instead.
import { api, get } from '../api.js';
import { toast } from '../ui.js';
import { locate } from './data.js';

export const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
export const isZhKey = (k) => k === 'zh' || String(k).endsWith('_zh');
const zhKeyFor = (k) => (k === 'en' ? 'zh' : `${k}_zh`);

/** Every { path, key } in a YAML value whose text is `text`, in the asked language. */
export function findText(value, text, zh, path = []) {
  const want = norm(text);
  if (!want || value == null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => {
    const p = [...path, Array.isArray(value) ? +k : k];
    if (v && typeof v === 'object') return findText(v, text, zh, p);
    return isZhKey(k) === zh && norm(v) === want ? [{ path: p, key: k }] : [];
  });
}

// From the clicked element outwards (to `stop`): the first one that `match` recognises.
async function climb(target, stop, match) {
  for (let n = target; n && n.nodeType === 1; n = n.parentElement) {
    const hit = await match(n.textContent, !!n.closest('.t-zh'));
    if (hit) return { el: n, ...hit };
    if (n === stop) break;
  }
  return null;
}

/** The field of a data item (n-th one titled `title`) that shows the clicked text, or null. */
export async function itemField(id, title, nth, target, item) {
  const { col, items, at } = await locate(id, title, nth);
  if (at == null) return null;
  const typed = new Set(col.fields.filter((f) => !f.type || f.type === 'textarea').map((f) => f.key));
  const hit = await climb(target, item, (text, zh) => { const f = findText(items[at], text, zh).find((x) => x.path.length === 1 && typed.has(x.key)); return f && { key: f.key }; });
  if (!hit) return null;
  const field = (key) => col.fields.find((f) => f.key === key);
  return { el: hit.el, zhKey: field(zhKeyFor(hit.key)) ? zhKeyFor(hit.key) : null, required: !!field(hit.key).required, key: hit.key,
    async save(key, text) {
      const path = [...(col.path || []), at, key];
      // An existing field changes on its own line; a new one (first 中文) rewrites that entry.
      if (key in items[at]) await api('data/set', { file: col.file, path, value: text });
      else await api('data/seq', { file: col.file, path: col.path || [], items: items.map((v, i) => (i === at ? { ...v, [key]: text } : v)), origin: items.map((_v, i) => i) });
    } };
}

/** The same for text around the page: name, roles, office, profile links, menu entries, labels. */
export async function siteField(files, target, stop) {
  const docs = await Promise.all(files.map(async (file) => ({ file, value: (await get('data', { file }).catch(() => null))?.value })));
  const hit = await climb(target, stop, (text, zh) => { for (const d of docs) { const [f] = findText(d.value, text, zh); if (f) return { file: d.file, path: f.path, key: f.key, value: d.value }; } return null; });
  if (!hit) return null;
  const entry = hit.path.slice(0, -1).reduce((o, k) => o?.[k], hit.value);
  const zhKey = zhKeyFor(hit.key);
  return { el: hit.el, key: hit.key, zhKey: zhKey in (entry || {}) ? zhKey : null, required: true,
    save: (key, text) => api('data/set', { file: hit.file, path: [...hit.path.slice(0, -1), key], value: text }) };
}

/** Make `el` editable in place. Enter or clicking away saves, Escape cancels. Resolves to the new text or null. */
export function typeInto(el, { required = false } = {}) {
  return new Promise((resolve) => {
    const before = el.innerHTML, was = norm(el.textContent);
    const drag = el.closest('[draggable="true"]');
    drag?.setAttribute('draggable', 'false');
    const hush = ['mousedown', 'mouseup', 'click', 'dblclick', 'keyup', 'keypress', 'input', 'paste'];
    const stop = (e) => e.stopPropagation();
    hush.forEach((t) => el.addEventListener(t, stop));
    const end = (keep) => {
      hush.forEach((t) => el.removeEventListener(t, stop));
      el.removeEventListener('keydown', key);
      el.removeEventListener('blur', blur);
      el.removeAttribute('contenteditable');
      el.classList.remove('studio-typing');
      drag?.setAttribute('draggable', 'true');
      const now = norm(el.textContent);
      if (keep && required && !now) toast('This text cannot be empty. To remove the whole entry, use Delete.', 'error');
      if (!keep || now === was || (required && !now)) { el.innerHTML = before; el.blur(); return resolve(null); }
      resolve(now);
    };
    const key = (e) => {
      e.stopPropagation();
      if (e.isComposing || e.keyCode === 229) return; // choosing Chinese characters
      if (e.key === 'Enter') { e.preventDefault(); end(true); } else if (e.key === 'Escape') { e.preventDefault(); end(false); }
    };
    const blur = () => end(true);
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
    el.classList.add('studio-typing');
    el.addEventListener('keydown', key);
    el.focus({ preventScroll: true });
    const sel = el.ownerDocument.defaultView.getSelection();
    if (!el.contains(sel.anchorNode)) sel.selectAllChildren(el);
    el.addEventListener('blur', blur);
  });
}
