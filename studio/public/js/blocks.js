// Things that can be inserted: generic blocks, media/embeds, and "site items" cloned from the page itself.
import { embedHtml } from './embeds.js';
import { listHtml } from './lists.js';
import { pairHtml as bi } from './bilingual.js';

// The website's own design tokens, so inserted blocks follow its theme and dark mode.
const ACCENT = 'var(--color-accent, #19254d)', RULE = 'var(--color-rule, #dfe1ea)', SOFT = 'var(--color-surface-warm, #f5f6fa)', MUTED = 'var(--color-ink-muted, #3a3f52)', RADIUS = 'var(--image-radius, 10px)';
const GRID = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 2rem; margin: 1.5rem 0;';
const TH = `text-align: left; padding: 0.6rem; border-bottom: 2px solid ${RULE};`, TD = `padding: 0.6rem; border-bottom: 1px solid ${RULE};`;
export const PLACEHOLDER_IMG = '/images/placeholder.svg';

export const BLOCKS = [
  { id: 'section', label: 'Section', icon: 'layout-template', html: `<section class="page-section"><h2>${bi('Section title', '章节标题')}</h2><p>${bi('Write something here.', '在此填写内容。')}</p></section>` },
  { id: 'heading', label: 'Heading', icon: 'heading', html: `<h2>${bi('Heading', '标题')}</h2>` },
  { id: 'text', label: 'Paragraph', icon: 'pilcrow', html: `<p>${bi('Write something here.', '在此填写内容。')}</p>` },
  // In the site's own bullet style (read when inserted, after the site profile is known).
  { id: 'bullets', label: 'Bulleted list', icon: 'list', get html() { return listHtml('ul'); } },
  { id: 'numbers', label: 'Numbered list', icon: 'list-ordered', get html() { return listHtml('ol', [bi('First step', '第一步'), bi('Second step', '第二步')]); } },
  { id: 'columns', label: 'Two columns', icon: 'columns-2', html: `<div style="${GRID}"><div><h3>${bi('Column one', '第一栏')}</h3><p>${bi('Text for the first column.', '第一栏的内容。')}</p></div><div><h3>${bi('Column two', '第二栏')}</h3><p>${bi('Text for the second column.', '第二栏的内容。')}</p></div></div>` },
  { id: 'callout', label: 'Callout box', icon: 'message-square-quote', html: `<div style="border-left: 4px solid ${ACCENT}; background: ${SOFT}; padding: 1.25rem 1.5rem; border-radius: 8px; margin: 1.5rem 0;"><p style="margin: 0;">${bi('Write the highlight here.', '在此填写重点内容。')}</p></div>` },
  { id: 'quote', label: 'Quote', icon: 'quote', html: `<blockquote style="margin: 1.5rem 0; padding-left: 1.25rem; border-left: 3px solid ${ACCENT}; font-style: italic;"><p>${bi('Quotation text.', '引文内容。')}</p><p style="font-style: normal; font-size: 0.9rem;">${bi('Name, Role', '姓名，职务')}</p></blockquote>` },
  { id: 'button', label: 'Button', icon: 'mouse-pointer-click', html: `<p><a href="/" style="display: inline-block; padding: 0.7rem 1.3rem; border-radius: 8px; background: ${ACCENT}; color: var(--color-canvas, #fff); font-weight: 500; text-decoration: none;">${bi('Button text', '按钮文字')}</a></p>` },
  { id: 'divider', label: 'Divider', icon: 'minus', html: `<hr style="margin: 2.5rem 0; border: 0; border-top: 1px solid ${RULE};">` },
  { id: 'table', label: 'Table', icon: 'table', html: `<table style="width: 100%; border-collapse: collapse; margin: 1.5rem 0;"><thead><tr>${`<th style="${TH}">${bi('Heading', '标题')}</th>`.repeat(2)}</tr></thead><tbody>${`<tr>${`<td style="${TD}">${bi('Cell', '内容')}</td>`.repeat(2)}</tr>`.repeat(2)}</tbody></table>` },
  { id: 'spacer', label: 'Spacer', icon: 'move-vertical', html: '<div style="height: 2rem;"></div>' },
];

export const media = {
  image: (src, alt = '') => `<img src="${src}" alt="${alt}">`,
  figure: (src, alt = '') => `<figure style="margin: 1.5rem 0;"><img src="${src}" alt="${alt}" style="width: 100%;"><figcaption style="font-size: 0.9rem; color: ${MUTED}; padding-top: 6px;">${bi('Caption', '图片说明')}</figcaption></figure>`,
  gallery: (srcs) => `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; margin: 1.5rem 0;">${srcs.map((s) => `<figure style="margin: 0;"><img src="${s}" alt="" style="width: 100%; aspect-ratio: 4 / 3; object-fit: cover;"></figure>`).join('')}</div>`,
  video: (src) => `<video controls playsinline preload="metadata" src="${src}" style="width: 100%; border-radius: ${RADIUS}; background: #000;"></video>`,
  post: (src, href = 'https://') => `<article style="border: 1px solid ${RULE}; border-radius: ${RADIUS}; overflow: hidden; max-width: 520px; margin: 1.5rem 0;"><img src="${src}" alt="" style="width: 100%; border-radius: 0;"><div style="padding: 1rem 1.25rem;"><p style="margin: 0 0 0.5rem; font-weight: 600;">${bi('Post title', '标题')}</p><p style="margin: 0;">${bi('Short description of the post.', '简短说明。')}</p><p style="margin: 0.75rem 0 0;"><a href="${href}" target="_blank" rel="noopener noreferrer">${bi('View post', '查看原文')}</a></p></div></article>`,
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
  const top = /^\s*<section\b/i.test(html);
  const isSection = (c) => c?.get('tagName') === 'section' && !['studio-locked', 'studio-raw'].includes(c.get('type'));
  if (!into && !top && (!sel || sel === root)) {
    // Nothing selected: into the page's last section, where its text is laid out like the rest.
    const last = root.components().filter((c) => c.getEl()?.nodeType === 1).at(-1);
    if (isSection(last)) { parent = last; at = last.components().length; }
  } else if (!into && !top && isSection(sel)) {
    parent = sel;
    at = sel.components().length;
  } else if (!into && sel && sel !== root) {
    // Climb out of text so a block never lands inside a paragraph.
    let anchor = sel;
    // A whole section goes between sections, never inside one.
    while (anchor.parent() && anchor.parent() !== root && (top || anchor.parent().is('text') || anchor.parent().get('type') === 'studio-list' || ['p', 'li', 'a', 'span', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'table', 'thead', 'tbody', 'tr', 'figure'].includes(anchor.parent().get('tagName')))) anchor = anchor.parent();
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
