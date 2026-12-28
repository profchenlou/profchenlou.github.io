// Component types that let GrapesJS recognise what is already on the pages: Liquid-driven blocks,
// inline Liquid, scripts, embeds (YouTube, LinkedIn, any iframe), local videos and editable lists.
import { embedKind } from '../embeds.js';
import { isHostEl, isLangEl, hostOf, enOf, zhOf, addChinese, editText, langKids } from '../bilingual.js';

const inert = { droppable: false, editable: false, stylable: false, copyable: false, traits: [] };
// Drag any edge or corner to resize (sizes are kept responsive in editor.js).
export const RESIZE = { tl: 1, tc: 1, tr: 1, cl: 1, cr: 1, bl: 1, bc: 1, br: 1, minDim: 40 };

// Children are shown as inert HTML (not components) so clicks select the block itself.
const opaque = (type, extra = {}) => (el) => ({ type, components: [], content: el.innerHTML, ...extra });

// Inline styles are split into declarations as written. GrapesJS's default runs them through the
// browser's CSS parser, which turns every shorthand into a pile of longhands (`border: 0` became twenty
// properties, `text-decoration: underline` gained `-thickness: initial`…) and that junk got saved.
export function parseInlineStyle(str) {
  const out = {};
  const src = String(str || '').replace(/\/\*[\s\S]*?\*\//g, '');
  let buf = '';
  let depth = 0;
  let quote = null;
  const decls = [];
  for (const ch of src) {
    if (quote) { buf += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ';' && !depth) { decls.push(buf); buf = ''; continue; }
    buf += ch;
  }
  decls.push(buf);
  for (const d of decls) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    const name = d.slice(0, i).trim();
    const value = d.slice(i + 1).trim();
    if (name && value) out[name.startsWith('--') ? name : name.toLowerCase()] = value;
  }
  return out;
}

export default function studioTypes(editor) {
  editor.Parser.parseStyle = parseInlineStyle;
  const dc = editor.DomComponents;

  dc.addType('studio-locked', {
    isComponent: (el) => el.nodeType === 1 && el.hasAttribute?.('data-studio-locked') && opaque('studio-locked')(el),
    model: { defaults: { ...inert, name: 'Data block (from site data)', removable: true, draggable: true } },
  });

  dc.addType('studio-liquid', {
    isComponent: (el) => el.tagName === 'STUDIO-LIQUID' && opaque('studio-liquid')(el),
    // Not selectable: a click picks the element around the code (e.g. the name in the header), so
    // sizes/colours land on something that is saved, not on the code placeholder.
    model: { defaults: { ...inert, name: 'Site code (kept as is)', removable: true, draggable: true, textable: true, selectable: false, hoverable: false } },
    view: { onRender() { this.el.setAttribute('contenteditable', 'false'); } },
  });

  dc.addType('studio-raw', {
    isComponent: (el) => el.tagName === 'STUDIO-RAW' && { type: 'studio-raw', components: [] },
    model: { defaults: { ...inert, name: 'Script (kept as is)', removable: true } },
    view: { onRender() { this.el.textContent = `⚙ ${this.model.getAttributes()['data-label'] || 'script'} (kept as is)`; } },
  });

  dc.addType('studio-md', {
    isComponent: (el) => el.tagName === 'STUDIO-MD' && { type: 'studio-md' },
    model: { defaults: { name: 'Text block' } },
  });

  dc.addType('studio-embed', {
    isComponent: (el) => el.tagName === 'IFRAME' && { type: 'studio-embed' },
    model: {
      defaults: {
        name: 'Embed', droppable: false, editable: false, resizable: RESIZE,
        traits: [{ type: 'text', name: 'src', label: 'Address' }, { type: 'text', name: 'title', label: 'Title' }, { type: 'text', name: 'height', label: 'Height' }],
      },
      init() { this.on('change:attributes:src', this.updateName); this.updateName(); },
      updateName() { this.set('name', embedKind(this.getAttributes().src).label, { silent: true }); },
    },
  });

  dc.addType('studio-video', {
    isComponent: (el) => el.tagName === 'VIDEO' && { type: 'studio-video' },
    model: {
      defaults: { name: 'Video', droppable: false, resizable: RESIZE, traits: [{ type: 'text', name: 'src', label: 'Video file', changeProp: false }, { type: 'checkbox', name: 'controls' }, { type: 'checkbox', name: 'autoplay' }, { type: 'checkbox', name: 'muted' }, { type: 'checkbox', name: 'loop' }] },
      // <video src> and every <source src> must point at the same file.
      setSrc(src) {
        const attrs = this.getAttributes();
        if (attrs.src != null || !this.components().length) this.addAttributes({ src });
        this.components().forEach((c) => c.get('tagName') === 'source' && c.addAttributes({ src }));
      },
      getSrc() { return this.getAttributes().src || this.components().find((c) => c.get('tagName') === 'source')?.getAttributes().src || ''; },
    },
  });

  // A block with its English and 中文 text inside: selected, moved and styled as one block; a
  // double-click anywhere on it types in the language being shown (see bilingual.js).
  dc.addType('studio-bi', {
    isComponent: (el) => isHostEl(el) && !el.hasAttribute('data-studio-locked') && { type: 'studio-bi' },
    model: { defaults: { droppable: false } },
    view: {
      events: { dblclick: 'startTyping' },
      onActive() { if (langKids(this.model).length) editText(this.model); }, // a block just dropped on the page
      startTyping(ev) { if (editor.getEditing() || !langKids(this.model).length) return; ev.stopPropagation(); editText(this.model); },
    },
  });
  const textView = dc.getType('text').view.prototype;
  dc.addType('studio-lang', {
    extend: 'text',
    isComponent: (el) => isLangEl(el) && !el.hasAttribute('data-studio-locked') && { type: 'studio-lang' },
    model: { defaults: { selectable: false, hoverable: false, highlightable: false, draggable: false, copyable: false, layerable: false } },
    view: {
      onActive(ev) {
        const host = hostOf(this.model);
        // Typing in 中文 view where there is only English: that starts the translation.
        if (this.el.ownerDocument.documentElement.dataset.lang === 'zh' && !zhOf(host) && enOf(host) === this.model && this.model.getAttributes().lang !== 'zh-Hans') {
          ev?.stopPropagation?.();
          return addChinese(host).getView().onActive();
        }
        return textView.onActive.call(this, ev);
      },
    },
  });

  // A list whose items hold only inline text (and nested lists) is edited as one rich-text region:
  // Enter makes a bullet, Tab/Shift+Tab nest. Fake-bullet lists stay containers (Add item clones one).
  dc.addType('studio-list', {
    extend: 'text',
    isComponent: (el) => isRichList(el) && { type: 'studio-list' },
    model: { defaults: { name: 'List' } },
  });
}

const INLINE = new Set(['A', 'ABBR', 'B', 'BR', 'CITE', 'CODE', 'EM', 'I', 'MARK', 'S', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'U', 'DEL', 'INS', 'Q', 'TIME', 'STUDIO-LIQUID']);

export function isRichList(el) {
  if (el.nodeType !== 1 || (el.tagName !== 'UL' && el.tagName !== 'OL')) return false;
  if (/list-style\s*:\s*none/i.test(el.getAttribute('style') || '')) return false;
  if (el.hasAttribute('data-studio-locked')) return false;
  // Bilingual items are blocks of their own (Enter makes the next one).
  if (el.querySelector('.t-en, .t-zh, .t-fallback')) return false;
  const okItem = (li) => {
    if (li.tagName !== 'LI') return false;
    const first = li.firstElementChild;
    if (first && first.tagName === 'SPAN' && /^[•·▪◦–-]$/.test(first.textContent.trim())) return false;
    return [...li.children].every((c) => INLINE.has(c.tagName) ? c.querySelectorAll('div,p,h1,h2,h3,h4,figure,img,video,iframe,table').length === 0 : (c.tagName === 'UL' || c.tagName === 'OL') && isRichList(c));
  };
  const items = [...el.children];
  return items.length > 0 && items.every(okItem);
}
