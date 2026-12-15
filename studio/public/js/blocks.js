// Things that can be inserted: generic blocks, media/embeds, and "site items" cloned from the page itself.
import { embedHtml } from './embeds.js';
import { listHtml } from './lists.js';

const ACCENT = 'var(--color-accent, var(--color-primary, var(--link-color, #344f78)))';

export const BLOCKS = [
  { id: 'section', label: 'Section', icon: 'layout-template', html: '<section style="margin: 2.5rem 0;"><h2>Section title</h2><p>Write something here.</p></section>' },
  { id: 'heading', label: 'Heading', icon: 'heading', html: '<h2>Heading</h2>' },
  { id: 'text', label: 'Paragraph', icon: 'pilcrow', html: '<p>Write something here.</p>' },
  // In the site's own bullet style (read when inserted, after the site profile is known).
  { id: 'bullets', label: 'Bulleted list', icon: 'list', get html() { return listHtml('ul'); } },
  { id: 'numbers', label: 'Numbered list', icon: 'list-ordered', get html() { return listHtml('ol', ['First step', 'Second step']); } },
  { id: 'columns', label: 'Two columns', icon: 'columns-2', html: '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 2rem; margin: 2rem 0;"><div><h3>Column one</h3><p>Text for the first column.</p></div><div><h3>Column two</h3><p>Text for the second column.</p></div></div>' },
  { id: 'callout', label: 'Callout box', icon: 'message-square-quote', html: `<div style="border-left: 4px solid ${ACCENT}; background: rgba(0, 0, 0, 0.035); padding: 1.25rem 1.5rem; border-radius: 8px; margin: 1.5rem 0;"><p style="margin: 0;"><strong>Note:</strong> Write the highlight here.</p></div>` },
  { id: 'quote', label: 'Quote', icon: 'quote', html: `<blockquote style="margin: 1.5rem 0; padding-left: 1.25rem; border-left: 3px solid ${ACCENT}; font-style: italic;"><p>Quotation text.</p><p style="font-style: normal; font-size: 0.9rem;">— Name, Role</p></blockquote>` },
  { id: 'button', label: 'Button', icon: 'mouse-pointer-click', html: `<p><a href="/" style="display: inline-block; padding: 0.7rem 1.3rem; border-radius: 999px; background: ${ACCENT}; color: #fff; font-weight: 600; text-decoration: none;">Button text</a></p>` },
  { id: 'divider', label: 'Divider', icon: 'minus', html: '<hr style="margin: 2.5rem 0; border: 0; border-top: 1px solid rgba(0, 0, 0, 0.12);">' },
  { id: 'table', label: 'Table', icon: 'table', html: '<table style="width: 100%; border-collapse: collapse; margin: 1.5rem 0;"><thead><tr><th style="text-align: left; padding: 0.6rem; border-bottom: 2px solid rgba(0, 0, 0, 0.15);">Heading</th><th style="text-align: left; padding: 0.6rem; border-bottom: 2px solid rgba(0, 0, 0, 0.15);">Heading</th></tr></thead><tbody><tr><td style="padding: 0.6rem; border-bottom: 1px solid rgba(0, 0, 0, 0.08);">Cell</td><td style="padding: 0.6rem; border-bottom: 1px solid rgba(0, 0, 0, 0.08);">Cell</td></tr></tbody></table>' },
  { id: 'spacer', label: 'Spacer', icon: 'move-vertical', html: '<div style="height: 2rem;"></div>' },
];

export const media = {
  image: (src, alt = '') => `<img src="${src}" alt="${alt}" style="max-width: 100%; height: auto; border-radius: 12px;">`,
  figure: (src, alt = '', caption = 'Caption') => `<figure style="margin: 1.5rem 0;"><img src="${src}" alt="${alt}" style="width: 100%; height: auto; border-radius: 12px; display: block;"><figcaption style="font-size: 0.85rem; opacity: 0.75; padding-top: 6px;">${caption}</figcaption></figure>`,
  gallery: (srcs) => `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; margin: 1.5rem 0;">${srcs.map((s) => `<figure style="margin: 0;"><img src="${s}" alt="" style="width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 10px; display: block;"></figure>`).join('')}</div>`,
  video: (src) => `<video controls playsinline preload="metadata" src="${src}" style="width: 100%; border-radius: 12px; background: #000;"></video>`,
  post: (src, href = 'https://') => `<article style="border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 14px; overflow: hidden; max-width: 520px; margin: 1.5rem 0;"><img src="${src}" alt="" style="width: 100%; display: block;"><div style="padding: 1rem 1.25rem;"><p style="margin: 0 0 0.5rem; font-weight: 600;">Post title</p><p style="margin: 0;">Short description of the post.</p><p style="margin: 0.75rem 0 0;"><a href="${href}" target="_blank" rel="noopener noreferrer">View post &rarr;</a></p></div></article>`,
  embed: embedHtml,
};

// GrapesJS add() returns one component or an array depending on the input; always take the first.
export const firstOf = (r) => (Array.isArray(r) ? r[0] : r);

// Insert HTML after the selection (or at the end of the page).
export function insertHtml(editor, html, { into = null } = {}) {
  const sel = editor.getSelected();
  const root = editor.getWrapper();
  let parent = into || root;
  let at = parent.components().length;
  if (!into && sel && sel !== root) {
    // Climb out of text so a block never lands inside a paragraph.
    let anchor = sel;
    // A whole section goes between sections, never inside one.
    const top = /^\s*<section\b/i.test(html);
    while (anchor.parent() && anchor.parent() !== root && (top || anchor.parent().is('text') || anchor.parent().get('type') === 'studio-list' || ['p', 'li', 'a', 'span', 'h1', 'h2', 'h3', 'h4'].includes(anchor.parent().get('tagName')))) anchor = anchor.parent();
    parent = anchor.parent() || root;
    at = parent.components().indexOf(anchor) + 1;
  }
  const added = firstOf(parent.components().add(html, { at }));
  if (added) { editor.select(added); added.getEl()?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return added;
}

// --- site items (cards) --------------------------------------------------------------------------
const matches = (c, sel) => { const el = c.getEl?.(); return !!el && el.nodeType === 1 && el.matches(sel); };

export function findCard(component, cards) {
  for (let c = component; c && c.get('type') !== 'wrapper'; c = c.parent()) {
    const def = cards.find((d) => matches(c, d.selector));
    if (def) return { def, comp: c };
  }
  return null;
}

export function availableCards(editor, cards) {
  return cards.filter((d) => editor.getWrapper().getEl()?.querySelector(d.selector));
}

const PLACEHOLDER = { h1: 'New title', h2: 'New title', h3: 'New title', h4: 'New title', p: 'Write a short description here.', figcaption: 'Caption', a: 'Link text', li: 'Item', strong: 'Label', em: 'Detail', span: 'Detail', small: 'Detail', time: 'Date', div: 'Text', button: 'Button' };

// Clone an existing item of this kind, clear its texts, and insert it (top of the list or after the selection).
export function addCard(editor, def, after = null) {
  const wrapperEl = editor.getWrapper().getEl();
  const sample = wrapperEl.querySelector(def.selector);
  if (!sample) return null;
  const tpl = document.createElement('template');
  const sampleComp = editor.getWrapper().find(def.selector)[0];
  tpl.innerHTML = sampleComp.toHTML();
  const root = tpl.content.firstElementChild;
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim());
    if (!texts.length || el.closest('studio-liquid')) continue;
    texts.forEach((t, i) => { t.nodeValue = i === 0 ? (PLACEHOLDER[el.tagName.toLowerCase()] || 'Text') : ''; });
  }
  const parent = after ? after.parent() : sampleComp.parent();
  const list = parent.components();
  const at = after ? list.indexOf(after) + 1 : def.insert === 'first' ? list.indexOf(sampleComp) : list.indexOf(list.filter((c) => matches(c, def.selector)).at(-1)) + 1;
  const added = firstOf(list.add(root.outerHTML, { at }));
  editor.select(added);
  added.getEl()?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  return added;
}

// Move with its label comment (<!-- Event 2 ... -->) so source comments stay next to their item.
export function moveComponent(comp, dir) {
  const parent = comp.parent();
  if (!parent) return false;
  const units = [];
  let pending = [];
  for (const c of parent.components().models) {
    const t = c.get('type');
    if (t === 'comment' || (t === 'textnode' && !String(c.get('content') || '').trim())) { pending.push(c); continue; }
    units.push([...pending, c]);
    pending = [];
  }
  const i = units.findIndex((u) => u.includes(comp));
  const j = i + dir;
  if (i < 0 || j < 0 || j >= units.length) return false;
  [units[i], units[j]] = [units[j], units[i]];
  // Place each component at its final index in order; earlier slots are already settled.
  [...units.flat(), ...pending].forEach((c, k) => { if (parent.components().indexOf(c) !== k) c.move(parent, { at: k }); });
  return true;
}
