// Page structure helpers: where the selection sits (breadcrumbs), heading-led sub-sections that have
// no wrapper element of their own, the text styles this page already uses, and section templates.
import { parseInlineStyle } from './types/index.js';
import { pairHtml as bi, isLang } from './bilingual.js';
import { PLACEHOLDER_IMG } from './blocks.js';

const HEADING = /^h[1-6]$/;
const level = (c) => (HEADING.test(c?.get('tagName') || '') ? +c.get('tagName')[1] : 0);
const isFiller = (c) => c.get('type') === 'comment' || (c.get('type') === 'textnode' && !String(c.get('content') || '').trim());
// innerText skips hidden text, so a bilingual heading is named in the language being shown.
const textOf = (c) => { const el = c.getEl(); return (el?.innerText ?? el?.textContent ?? '').replace(/\s+/g, ' ').trim(); };
const clip = (s, n = 34) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// "Section: Books", "Heading: Journal Articles", "List", …
export function crumbLabel(c, friendlyName) {
  const tag = c.get('tagName');
  if (['section', 'article', 'div'].includes(tag)) {
    const h = c.find('h1, h2, h3, h4')[0];
    const name = tag === 'section' ? 'Section' : tag === 'article' ? 'Card' : 'Box';
    return h ? `${name}: ${clip(textOf(h), 26)}` : name;
  }
  if (HEADING.test(tag)) return `Heading: ${clip(textOf(c), 26)}`;
  return friendlyName(c);
}

export function ancestors(c, wrapper) {
  const out = [];
  for (let p = c; p && p !== wrapper; p = p.parent()) if (p.get('selectable') !== false) out.unshift(p);
  return out;
}

// A heading and everything after it up to the next heading of the same or a higher level: the
// sub-section it introduces (e.g. "Academic Publications" inside the Books section).
export function headingGroup(head) {
  const lv = level(head);
  const parent = head.parent();
  if (!lv || !parent) return null;
  const list = parent.components().models;
  const i = list.indexOf(head);
  let j = i + 1;
  while (j < list.length && !(level(list[j]) && level(list[j]) <= lv) && !['section', 'hr'].includes(list[j].get('tagName'))) j++;
  // Trailing comments/blank text belong to the next group (they usually label it).
  while (j - 1 > i && isFiller(list[j - 1])) j--;
  return { parent, items: list.slice(i, j), level: lv };
}

// Neighbouring group of the same level (for move up/down), or null at the edge of its section.
function neighbour(g, dir) {
  const list = g.parent.components().models;
  if (dir < 0) {
    for (let k = list.indexOf(g.items[0]) - 1; k >= 0; k--) {
      const lv = level(list[k]);
      if (lv && lv < g.level) return null;
      if (lv === g.level) return headingGroup(list[k]);
    }
    return null;
  }
  let k = list.indexOf(g.items.at(-1)) + 1;
  while (k < list.length && isFiller(list[k])) k++;
  return list[k] && level(list[k]) === g.level ? headingGroup(list[k]) : null;
}

export function moveGroup(g, dir) {
  const other = neighbour(g, dir);
  if (!other) return false;
  const [first, second] = dir < 0 ? [other, g] : [g, other];
  const list = g.parent.components();
  const start = list.indexOf(first.items[0]);
  const between = list.models.slice(list.indexOf(first.items.at(-1)) + 1, list.indexOf(second.items[0]));
  [...second.items, ...between, ...first.items].forEach((c, k) => { if (list.indexOf(c) !== start + k) c.move(g.parent, { at: start + k }); });
  return true;
}

export function duplicateGroup(g) {
  const list = g.parent.components();
  const at = list.indexOf(g.items.at(-1)) + 1;
  const copies = g.items.map((c) => c.clone());
  copies.forEach((c, k) => list.add(c, { at: at + k }));
  return copies;
}

export function removeGroup(g) { g.items.forEach((c) => c.remove()); }

// --- styles this page already uses --------------------------------------------------------------------
const STYLE_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'div', 'blockquote', 'small', 'strong', 'em']);
const KIND = { h1: 'Title', h2: 'Heading', h3: 'Sub-heading', h4: 'Small heading', h5: 'Small heading', h6: 'Small heading', p: 'Paragraph', span: 'Detail', div: 'Text', blockquote: 'Quote', small: 'Small text', strong: 'Bold text', em: 'Italic text' };

// Distinct text looks on the page (tag + classes + inline style), most used first. These are the
// baseline for new content: "make this look like the other sub-headings".
export function pageStyles(editor, max = 14) {
  const seen = new Map();
  const walk = (c) => {
    const type = c.get('type');
    if (['studio-locked', 'studio-liquid', 'studio-raw'].includes(type)) return;
    const tag = c.get('tagName');
    if (STYLE_TAGS.has(tag) && !isLang(c) && ['text', 'studio-bi', 'default', ''].includes(type || '') && textOf(c)) {
      const cls = c.getClasses().filter((x) => !x.startsWith('gjs-')).join(' ');
      const style = c.getStyle();
      const styleText = Object.entries(style).map(([k, v]) => `${k}: ${v}`).join('; ');
      const plain = !cls && !styleText;
      if (!(plain && ['p', 'span', 'div', 'strong', 'em'].includes(tag))) {
        const key = `${tag}|${cls}|${styleText}`;
        const kids = c.components().filter((k) => !(k.get('type') === 'textnode' && !String(k.get('content')).trim()));
        const row = kids.length > 1 && !kids.some(isLang) && kids.every((k) => ['span', 'time', 'small', 'a'].includes(k.get('tagName')));
        const hit = seen.get(key) || { tag, cls, style, count: 0, sample: textOf(c), kind: row ? 'Detail line' : null };
        hit.count++;
        seen.set(key, hit);
      }
    }
    c.components().forEach(walk);
  };
  editor.getWrapper().components().forEach(walk);
  return [...seen.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag)).slice(0, max)
    .map((s) => ({ ...s, label: `${s.kind || KIND[s.tag] || s.tag} — like “${clip(s.sample, 30)}”` }));
}

const attrText = (s) => `${s.cls ? ` class="${s.cls}"` : ''}${Object.keys(s.style).length ? ` style="${Object.entries(s.style).map(([k, v]) => `${k}: ${v}`).join('; ').replace(/"/g, '&quot;')};"` : ''}`;
export const styledHtml = (s, text) => `<${s.tag}${attrText(s)}>${text}</${s.tag}>`;

// Give a component the look of a page style: same tag, classes and inline style; its text stays.
export function applyPageStyle(comp, s) {
  let target = comp;
  if (comp.get('tagName') !== s.tag) {
    const keep = { ...comp.getAttributes() };
    delete keep.class;
    delete keep.style;
    const keepText = Object.entries(keep).filter(([k]) => k !== 'id').map(([k, v]) => ` ${k}="${String(v).replace(/"/g, '&quot;')}"`).join('');
    target = [].concat(comp.replaceWith(`<${s.tag}${keepText}${attrText(s)}>${comp.getInnerHTML()}</${s.tag}>`))[0];
    return target;
  }
  target.setClass(s.cls ? s.cls.split(' ') : []);
  target.setStyle({ ...s.style });
  return target;
}

// --- section templates (drag from the Add panel) --------------------------------------------------------
export function sectionTemplates(editor) {
  const st = pageStyles(editor, 40);
  const pick = (tag) => st.find((s) => s.tag === tag);
  const h2 = (t) => (pick('h2') ? styledHtml(pick('h2'), t) : `<h2>${t}</h2>`);
  const h3 = (t) => (pick('h3') ? styledHtml(pick('h3'), t) : `<h3>${t}</h3>`);
  const p = (t) => `<p>${t}</p>`;
  const sec = (inner) => `<section class="page-section">${inner}</section>`;
  return [
    { id: 'sec-text', label: 'Heading + text', icon: 'text', html: sec(h2(bi('Section title', '章节标题')) + p(bi('Write something here.', '在此填写内容。'))) },
    { id: 'sec-sub', label: 'Sub-heading + text', icon: 'heading-2', html: h3(bi('Sub-heading', '小标题')) + p(bi('Write something here.', '在此填写内容。')) },
    { id: 'sec-video', label: 'Video section', icon: 'youtube', html: sec(h2(bi('Videos', '视频')) + '<iframe src="https://www.youtube.com/embed/" title="Video" style="width: 100%; max-width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 12px;" allowfullscreen></iframe>') },
    { id: 'sec-media', label: 'Text beside image', icon: 'columns-2', html: sec(`<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 2rem; align-items: center;"><div>${h3(bi('Title', '标题'))}${p(bi('Describe the picture or event here.', '在此介绍图片或活动。'))}</div><img src="${PLACEHOLDER_IMG}" alt="" style="width: 100%;"></div>`) },
    { id: 'sec-cards', label: 'Three cards', icon: 'layout-grid', html: sec(h2(bi('Highlights', '亮点')) + `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem;">${[1, 2, 3].map((n) => `<div style="border: 1px solid var(--color-rule, #dfe1ea); border-radius: var(--image-radius, 10px); padding: 1.25rem;"><h3 style="margin-top: 0;">${bi(`Card ${n}`, `卡片 ${n}`)}</h3>${p(bi('Short text.', '简短文字。'))}</div>`).join('')}</div>`) },
  ];
}

// Copies of this page's own sections, to drag a look-alike somewhere else.
export function pageSectionBlocks(editor) {
  return editor.getWrapper().find('section').filter((c) => !c.find('[data-studio-locked], studio-liquid').length).slice(0, 12).map((c, i) => ({
    id: `copy-${i}`, label: `Copy of “${clip(textOf(c.find('h1, h2, h3')[0] || c) || 'section', 24)}”`, icon: 'copy',
    html: c.toHTML().replace(/\sdata-sid="\d+"/g, '').replace(/\sid="[^"]*"/g, ''),
  }));
}

// --- spacing -------------------------------------------------------------------------------------------
export const SPACING = [
  ['margin-top', 'Space above'], ['margin-bottom', 'Space below'], ['padding', 'Padding inside'], ['gap', 'Gap between items'], ['width', 'Width'], ['max-width', 'Max width'],
];

// "20" -> "20px"; keeps rem/em/%/auto as typed.
export function cssLength(v) {
  const t = String(v).trim();
  if (!t) return '';
  return /^-?\d+(\.\d+)?$/.test(t) ? `${t}px` : t;
}

export { parseInlineStyle };
