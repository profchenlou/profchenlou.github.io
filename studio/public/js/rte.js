// Text formatting. While a text is being edited, actions apply to the selection inside it; otherwise
// they apply to the selected component as a whole (inline style / tag change).
import { toggleList, setListStyle, bulletStyle, inheritListClass } from './lists.js';
import { hostOf, isLang, canSplit, splitBlock, joinPrevious, addBlocksAfter } from './bilingual.js';

let savedRange = null;

export function editingCtx(editor) {
  const comp = editor.getEditing();
  const rte = editor.RichTextEditor.globalRte;
  if (!comp || !rte?.el) return null;
  return { comp, rte, el: rte.el, doc: rte.el.ownerDocument, win: rte.el.ownerDocument.defaultView };
}

export function trackSelection(editor) {
  editor.on('canvas:frame:load', ({ window: win }) => {
    win.document.addEventListener('selectionchange', () => {
      const c = editingCtx(editor);
      const sel = win.getSelection();
      if (c && sel.rangeCount && c.el.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
    });
  });
}

function restore(c) {
  c.el.focus({ preventScroll: true });
  if (savedRange && c.el.contains(savedRange.startContainer)) {
    const sel = c.win.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }
}

function exec(c, cmd, value = null, css = false) {
  restore(c);
  if (css) c.doc.execCommand('styleWithCSS', false, true);
  c.doc.execCommand(cmd, false, value);
  if (css) c.doc.execCommand('styleWithCSS', false, false);
  normalize(c.el);
  c.rte.updateActiveActions?.();
}

// Keep the markup clean: no <font>, semantic strong/em, no nested-list-in-list.
export function normalize(root) {
  for (const f of root.querySelectorAll('font')) {
    const span = root.ownerDocument.createElement('span');
    if (f.color) span.style.color = f.color;
    if (f.face) span.style.fontFamily = f.face;
    span.append(...f.childNodes);
    f.replaceWith(span);
  }
  for (const [from, to] of [['b', 'strong'], ['i', 'em']]) {
    for (const el of root.querySelectorAll(from)) {
      if (el.attributes.length) continue; // <i class="fa-..."> icons stay
      const n = root.ownerDocument.createElement(to);
      n.append(...el.childNodes);
      el.replaceWith(n);
    }
  }
  for (const s of root.querySelectorAll('span:not([class]):not([id]):not([data-sid])')) {
    if (!s.getAttribute('style')) s.replaceWith(...s.childNodes);
  }
  for (const l of root.querySelectorAll('ul > ul, ul > ol, ol > ul, ol > ol')) {
    const prev = l.previousElementSibling;
    if (prev?.tagName === 'LI') prev.append(l);
  }
  inheritListClass(root);
}

const firstFamily = (f) => String(f || '').split(',')[0].replace(/['"]/g, '').trim();
const rgbHex = (c) => {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c || '');
  if (!m || m[4] === '0') return null;
  return '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('');
};

// What formatting is already there, so the ribbon can show it (and toggles can undo it).
export function formatState(editor) {
  const c = editingCtx(editor);
  let el;
  const out = {};
  if (c) {
    const q = (cmd) => { try { return c.doc.queryCommandState(cmd); } catch { return false; } };
    Object.assign(out, { bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'), sup: q('superscript'), sub: q('subscript'), ul: q('insertUnorderedList'), ol: q('insertOrderedList') });
    const sel = c.win.getSelection();
    el = sel.anchorNode ? (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement) : c.el;
    if (!c.el.contains(el)) el = c.el;
    out.link = !!el.closest('a');
  } else {
    const comp = editor.getSelected();
    el = comp && comp !== editor.getWrapper() ? comp.getEl() : null;
    if (!el || el.nodeType !== 1) return out;
    const cs0 = el.ownerDocument.defaultView.getComputedStyle(el);
    const deco = cs0.textDecorationLine || cs0.textDecoration || '';
    Object.assign(out, { bold: parseInt(cs0.fontWeight, 10) >= 600, italic: cs0.fontStyle === 'italic', underline: deco.includes('underline'), strike: deco.includes('line-through'),
      link: el.tagName === 'A' || !!el.closest('a') });
  }
  const cs = el.ownerDocument.defaultView.getComputedStyle(el);
  out.fontSize = `${Math.round(parseFloat(cs.fontSize))}px`;
  out.fontFamily = firstFamily(cs.fontFamily);
  out.color = rgbHex(cs.color);
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const bg = rgbHex(n.ownerDocument.defaultView.getComputedStyle(n).backgroundColor);
    if (bg) { out.highlight = bg; break; }
    if (c && n === c.el) break;
  }
  const block = el.closest('p, h1, h2, h3, h4, h5, h6, li, blockquote, div, td, th, figcaption') || el;
  out.block = block.tagName.toLowerCase();
  out.align = block.ownerDocument.defaultView.getComputedStyle(block).textAlign.replace('start', 'left');
  // Lists: the site's own bullets (red dots drawn by CSS, or a bullet <span>) count as bullets too.
  const list = el.closest('ul, ol');
  out.ul = list?.tagName === 'UL';
  out.ol = list?.tagName === 'OL';
  if (list) out.listStyle = bulletStyle(list);
  return out;
}

// Whole-block toggle: if the block already looks bold/italic/…, switch it off instead of adding again.
function toggleComp(ed, prop, on, off, isOn) {
  const t = target(ed);
  if (!t) return false;
  t.addStyle({ [prop]: isOn ? off : on });
  return true;
}
const TEXT_BLOCKS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'blockquote', 'li', 'span', 'a', 'strong', 'em']);

// The whole block, never just its English or 中文 half.
function target(editor) {
  return hostOf(editor.getEditing() || editor.getSelected());
}

async function stopEditing(editor) {
  const comp = editor.getEditing();
  if (comp) { await comp.getView()?.disableEditing?.(); }
}

function styleComp(editor, style) {
  const t = target(editor);
  if (!t) return false;
  t.addStyle(style);
  return true;
}

function closestInSel(c, sel) {
  const s = c.win.getSelection();
  let n = s.anchorNode;
  while (n && n !== c.el.parentNode) { if (n.nodeType === 1 && n.matches(sel)) return n; n = n.parentNode; }
  return null;
}

export const actions = {
  bold: (ed) => { const c = editingCtx(ed); c ? exec(c, 'bold') : toggleComp(ed, 'font-weight', '700', '400', formatState(ed).bold); },
  italic: (ed) => { const c = editingCtx(ed); c ? exec(c, 'italic') : toggleComp(ed, 'font-style', 'italic', 'normal', formatState(ed).italic); },
  underline: (ed) => { const c = editingCtx(ed); c ? exec(c, 'underline') : toggleComp(ed, 'text-decoration', 'underline', 'none', formatState(ed).underline); },
  strike: (ed) => { const c = editingCtx(ed); c ? exec(c, 'strikeThrough') : toggleComp(ed, 'text-decoration', 'line-through', 'none', formatState(ed).strike); },
  superscript: (ed) => { const c = editingCtx(ed); c && exec(c, 'superscript'); },
  subscript: (ed) => { const c = editingCtx(ed); c && exec(c, 'subscript'); },
  color: (ed, v) => { const c = editingCtx(ed); c ? exec(c, 'foreColor', v, true) : styleComp(ed, { color: v }); },
  highlight: (ed, v) => { const c = editingCtx(ed); c ? exec(c, 'hiliteColor', v, true) : styleComp(ed, { 'background-color': v }); },
  fontFamily: (ed, v) => { const c = editingCtx(ed); c ? exec(c, 'fontName', v, true) : styleComp(ed, { 'font-family': v }); },
  fontSize: (ed, v) => {
    const c = editingCtx(ed);
    if (!c) return styleComp(ed, { 'font-size': v });
    // execCommand only knows sizes 1-7: apply 7, then swap that keyword for the real size.
    exec(c, 'fontSize', '7', true);
    for (const el of c.el.querySelectorAll('[style*="xxx-large"], [style*="-webkit-xxx-large"]')) el.style.fontSize = v;
    for (const f of c.el.querySelectorAll('font[size="7"]')) { const s = c.doc.createElement('span'); s.style.fontSize = v; s.append(...f.childNodes); f.replaceWith(s); }
  },
  clear: (ed) => {
    const c = editingCtx(ed);
    if (c) { exec(c, 'removeFormat'); exec(c, 'unlink'); return; }
    const t = ed.getSelected();
    t && t.setStyle({});
  },
  link: (ed, { href, newTab }) => {
    const c = editingCtx(ed);
    if (!/^(https?:|mailto:|tel:|\/|#)/i.test(href)) throw new Error('Links must start with https://, mailto:, / or #');
    if (c) {
      const a = closestInSel(c, 'a');
      if (a) a.setAttribute('href', href);
      else exec(c, 'createLink', href);
      const link = a || [...c.el.querySelectorAll('a')].find((x) => x.getAttribute('href') === href);
      if (link) {
        if (newTab) { link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener noreferrer'); } else { link.removeAttribute('target'); link.removeAttribute('rel'); }
      }
      return;
    }
    const t = ed.getSelected();
    if (t?.get('tagName') === 'a') t.addAttributes(newTab ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href, target: '', rel: '' });
  },
  unlink: (ed) => {
    const c = editingCtx(ed);
    if (c) return exec(c, 'unlink');
    const t = ed.getSelected();
    if (t?.get('tagName') === 'a') t.replaceWith(t.getInnerHTML ? t.getInnerHTML() : t.components().map((x) => x.toHTML()).join(''));
  },
  currentLink: (ed) => {
    const c = editingCtx(ed);
    const a = c ? closestInSel(c, 'a') : ed.getSelected()?.get('tagName') === 'a' ? ed.getSelected().getEl() : null;
    return a ? { href: a.getAttribute('href') || '', newTab: a.getAttribute('target') === '_blank' } : null;
  },
  // Bullets/Numbering and their styles act on whole lists (see lists.js).
  list: (ed, kind) => toggleList(ed, kind, editingCtx),
  listStyle: (ed, type) => setListStyle(ed, type, editingCtx),
  indent: (ed) => { const c = editingCtx(ed); if (c && closestInSel(c, 'li')) return exec(c, 'indent'); shiftMargin(ed, 1); },
  outdent: (ed) => { const c = editingCtx(ed); if (c && closestInSel(c, 'li')) return exec(c, 'outdent'); shiftMargin(ed, -1); },
  align: (ed, v) => styleComp(ed, { 'text-align': v }),
  heading: async (ed, tag) => {
    const t = target(ed);
    if (!t || !TEXT_BLOCKS.has(t.get('tagName')) || t.get('tagName') === tag) return;
    if (t.get('tagName') === 'li') throw new Error('Remove the bullet first (Bullets → Remove bullets), then choose a style.');
    await stopEditing(ed);
    ed.select(retag(ed, t, tag));
  },
};

// Change an element's tag (p -> h2, ul -> ol) keeping attributes, styles and content.
function retag(ed, comp, tag) {
  const old = comp.get('tagName');
  const html = comp.toHTML().replace(new RegExp(`^<${old}\\b`), `<${tag}`).replace(new RegExp(`</${old}>$`), `</${tag}>`);
  return [].concat(comp.replaceWith(html))[0];
}

function shiftMargin(ed, dir) {
  const t = target(ed);
  if (!t) return;
  const cur = parseFloat(t.getStyle()['margin-left']) || 0;
  const next = Math.max(0, cur + dir * 2);
  t.addStyle({ 'margin-left': next ? `${next}rem` : '' });
}

// Keyboard: Tab nests list items, Enter adds a line break outside lists; never interfere with IME (Korean).
export function onKeydown({ ev, rte }, editor) {
  if (ev.isComposing || ev.keyCode === 229) return;
  const doc = rte.doc;
  const ctx = editingCtx(editor);
  if (ctx && canSplit(ctx.comp) && (isLang(ctx.comp) || ctx.comp.get('type') === 'text')) {
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); splitBlock(editor, ctx); return; }
    if (ev.key === 'Backspace' && !ev.ctrlKey && !ev.metaKey && atStart(ctx)) { ev.preventDefault(); joinPrevious(editor, ctx); return; }
  }
  const inList = doc.queryCommandState('insertOrderedList') || doc.queryCommandState('insertUnorderedList');
  if (ev.key === 'Tab' && inList) {
    ev.preventDefault();
    doc.execCommand(ev.shiftKey ? 'outdent' : 'indent');
    normalize(rte.el);
  } else if (ev.key === 'Enter' && (!inList || ev.shiftKey)) {
    doc.execCommand('insertLineBreak');
    ev.preventDefault();
  }
}

function atStart({ el, win, doc }) {
  const sel = win.getSelection();
  if (!sel.isCollapsed || !el.contains(sel.anchorNode)) return false;
  const r = doc.createRange();
  r.selectNodeContents(el);
  r.setEnd(sel.anchorNode, sel.anchorOffset);
  return !r.toString();
}

const ALLOWED = { P: [], BR: [], STRONG: [], B: [], EM: [], I: [], U: [], S: [], SUB: [], SUP: [], A: ['href'], UL: [], OL: [], LI: [], H2: [], H3: [], H4: [], SPAN: ['style'], BLOCKQUOTE: [] };
const KEEP_STYLE = /^(color|background-color|font-weight|font-style|text-decoration(-line)?)$/;

// Paste from Word / Google Docs / web pages: keep structure and basic emphasis, drop everything else.
export function cleanPaste(html, doc) {
  const tpl = doc.createElement('template');
  tpl.innerHTML = html.replace(/<!--[\s\S]*?-->/g, '');
  const walk = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) continue;
      if (n.nodeType !== 1) { n.remove(); continue; }
      walk(n);
      const keep = ALLOWED[n.tagName];
      if (!keep) { n.replaceWith(...n.childNodes); continue; }
      for (const a of [...n.attributes]) if (!keep.includes(a.name)) n.removeAttribute(a.name);
      if (n.tagName === 'A' && !/^(https?:|mailto:|tel:|\/|#)/i.test(n.getAttribute('href') || '')) n.removeAttribute('href');
      if (n.tagName === 'SPAN') {
        const st = [...n.style].filter((p) => KEEP_STYLE.test(p) && !/normal|400|none|transparent|rgb\(0, 0, 0\)/.test(n.style.getPropertyValue(p)));
        const css = st.map((p) => `${p}: ${n.style.getPropertyValue(p)}`).join('; ');
        if (css) n.setAttribute('style', css); else n.replaceWith(...n.childNodes);
      }
    }
  };
  walk(tpl.content);
  const div = doc.createElement('div');
  div.append(tpl.content);
  normalize(div);
  return div.innerHTML;
}

// Pasted paragraphs, headings and bullets as separate pieces of inline text.
export function pasteBlocks(html, doc) {
  const box = doc.createElement('div');
  box.innerHTML = html;
  const out = [''];
  const walk = (node) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 1 && /^(P|H\d|LI|UL|OL|BLOCKQUOTE)$/.test(n.tagName)) { out.push(''); walk(n); out.push(''); } else out[out.length - 1] += n.nodeType === 1 ? n.outerHTML : n.nodeType === 3 ? n.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) : '';
    }
  };
  walk(box);
  return out.map((x) => x.replace(/^(\s|<br>)+|(\s|<br>)+$/g, '')).filter(Boolean);
}

export function onPaste({ ev, rte }, editor) {
  const data = ev.clipboardData;
  const html = data.getData('text/html');
  const text = data.getData('text/plain');
  ev.preventDefault();
  const out = html ? cleanPaste(html, rte.doc) : text.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]).replace(/\r?\n/g, '<br>');
  const ctx = editingCtx(editor);
  if (ctx && canSplit(ctx.comp) && ctx.comp.get('type') !== 'studio-list') {
    const [first = '', ...rest] = pasteBlocks(html ? out : out.replace(/(<br>\s*){2,}/g, '</p><p>').replace(/^/, '<p>').concat('</p>'), rte.doc);
    rte.doc.execCommand('insertHTML', false, first);
    if (rest.length) addBlocksAfter(ctx.comp, rest);
    return;
  }
  rte.doc.execCommand('insertHTML', false, out);
}
