// The site keeps both languages inside one block: <p><span class="t-en">…</span><span class="t-zh" hidden>…</span></p>
// (or one t-fallback span when there is no 中文). The block (the "host") is what is selected, moved,
// styled and deleted; the span of the language being shown is what is typed in.
const LANG_RE = /(^|\s)t-(en|zh|fallback)(\s|$)/;
const TEXT_TAG = /^(p|h[1-6]|li|blockquote|figcaption|td|th|div)$/;

export const isLangEl = (el) => el?.nodeType === 1 && el.tagName === 'SPAN' && LANG_RE.test(el.className);
// Text printed by site code (<studio-liquid>) is not page text: it is edited in the data it comes from.
export const isHostEl = (el) => el?.nodeType === 1 && el.tagName !== 'STUDIO-LIQUID' && [...el.children].some(isLangEl);
export const isLang = (c) => c?.get?.('tagName') === 'span' && c.getClasses().some((x) => LANG_RE.test(x));
export const hostOf = (c) => (isLang(c) ? c.parent() : c);
export const langKids = (host) => (host?.components?.().models || []).filter(isLang);
const kid = (host, cls) => langKids(host).find((k) => k.getClasses().includes(cls));
export const enOf = (host) => kid(host, 't-en') || kid(host, 't-fallback');
export const zhOf = (host) => kid(host, 't-zh');

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
export const pairHtml = (en, zh) => `<span class="t-en" lang="en">${en}</span><span class="t-zh" lang="zh-Hans" hidden>${zh}</span>`;
export const oneHtml = (html, zh = false) => `<span class="t-fallback" lang="${zh ? 'zh-Hans' : 'en'}">${html}</span>`;
export const isBlank = (html) => !String(html).replace(/<(?!img|studio-liquid|svg)[^>]*>/gi, '').replace(/&nbsp;|[\s\u00a0\u200b]/g, '');
const inner = (c) => (c ? c.getInnerHTML().replace(/\sdata-sid="\d+"/g, '') : '');

const showsZh = (c) => c.getEl()?.ownerDocument.documentElement.dataset.lang === 'zh';

// Translation state of a block, in the words the data editor uses.
export function hostState(host) {
  if (!langKids(host).length) return null;
  const zh = zhOf(host);
  if (!zh || isBlank(inner(zh))) return { kind: 'missing', label: '中文 missing' };
  return inner(zh) === inner(enOf(host)) ? { kind: 'kept', label: 'English kept' } : { kind: 'ok', label: 'Translated' };
}

// Give a block its own 中文 text (starting as a copy of the English); returns the 中文 span.
export function addChinese(host) {
  const en = enOf(host);
  if (!en) { // plain text without language spans
    const html = inner(host);
    host.components(pairHtml(html, html));
    return zhOf(host);
  }
  en.setClass(['t-en']);
  en.addAttributes({ lang: 'en' });
  const zh = host.components().add(`<span class="t-zh" lang="zh-Hans" hidden>${inner(en)}</span>`, { at: host.components().indexOf(en) + 1 });
  const made = Array.isArray(zh) ? zh[0] : zh;
  made.set('studioCopy', true);
  return made;
}

// A copy nobody translated goes back to "English shown in both", so it stays listed as missing.
export function dropUntouchedCopy(zh) {
  if (!zh?.get('studioCopy') || !zh.parent()) return;
  const en = enOf(zh.parent());
  if (en && inner(en) === inner(zh)) { en.setClass(['t-fallback']); zh.remove(); } else zh.unset('studioCopy');
}

// Start typing in a block, in the language being shown.
export function editText(host, caret = null) {
  const zhView = showsZh(host);
  let c = langKids(host).length ? (zhView ? zhOf(host) || addChinese(host) : enOf(host)) : host;
  if (!c) c = langKids(host)[0];
  const view = c?.getView();
  if (!view?.onActive) return false;
  return Promise.resolve(view.onActive()).then(() => {
    const el = c.getEl(), win = el.ownerDocument.defaultView;
    const r = el.ownerDocument.createRange();
    if (caret == null) r.selectNodeContents(el);
    else { const at = caretAt(el, caret); r.setStart(at.node, at.offset); r.collapse(true); }
    el.focus({ preventScroll: true });
    win.getSelection().removeAllRanges();
    win.getSelection().addRange(r);
    return true;
  });
}

function caretAt(el, chars) {
  const walk = el.ownerDocument.createTreeWalker(el, 4);
  let left = chars, last = null;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (left <= n.length) return { node: n, offset: left }; left -= n.length; last = n; }
  return last ? { node: last, offset: last.length } : { node: el, offset: 0 };
}

// What the browser put in the live text while typing, without the canvas's own ids and flags.
function liveHtml(box) {
  for (const el of box.querySelectorAll('*')) for (const a of [...el.attributes]) if (/^(data-(gjs|sid)|draggable$|contenteditable$|id$)/.test(a.name)) el.removeAttribute(a.name);
  return box.innerHTML.replace(/^(<br>)+$/, '');
}

const filler = (c) => c.get('type') === 'comment' || (c.get('type') === 'textnode' && !String(c.get('content') || '').trim());
const typeable = (c) => !!c && TEXT_TAG.test(c.get('tagName')) && (langKids(c).length > 0 || c.is('text'));

/** Can Enter make a new block here? (Not inside table cells, captions, or a list edited as one text.) */
export const canSplit = (comp) => { const h = hostOf(comp); return /^(p|h[1-6]|li)$/.test(h?.get('tagName') || ''); };

/** Enter: the text after the cursor becomes a new block of the same kind (after a heading: a paragraph). */
export async function splitBlock(editor, { comp, el, doc, win }) {
  const host = hostOf(comp);
  const sel = win.getSelection();
  if (!sel.rangeCount) return;
  const at = sel.getRangeAt(0);
  at.deleteContents();
  const tail = doc.createRange();
  tail.selectNodeContents(el);
  tail.setStart(at.startContainer, at.startOffset);
  const box = doc.createElement('div');
  box.append(tail.extractContents());
  const html = liveHtml(box);
  const nothing = isBlank(html) && isBlank(el.innerHTML);
  await comp.getView().disableEditing();
  const was = host.get('tagName');
  const parent = host.parent();
  // Enter on an empty bullet leaves the list.
  const leave = was === 'li' && nothing;
  const tag = /^h\d$/.test(was) || leave ? 'p' : was;
  const keep = tag === was ? ['class', 'style'].map((k) => [k, host.getAttrToHTML()[k]]).filter(([, v]) => v).map(([k, v]) => ` ${k}="${attr(v)}"`).join('') : '';
  const text = isLang(comp) ? oneHtml(isBlank(html) ? '' : html, showsZh(host)) : html;
  const into = leave ? parent.parent() : parent;
  const index = into.components().indexOf(leave ? parent : host) + 1;
  const made = [].concat(into.components().add(`<${tag}${keep}>${text}</${tag}>`, { at: index }))[0];
  if (leave) { host.remove(); if (!parent.components().filter((c) => !filler(c)).length) parent.remove(); }
  made.set('studioNew', true);
  editor.select(made);
  await editText(made, 0);
}

/** A block made with Enter and left empty is not kept. */
export function dropEmptyNew(host) {
  if (!host?.get('studioNew') || !host.parent()) return;
  if (isBlank(inner(host))) host.remove(); else host.unset('studioNew');
}

/** Backspace at the start: join this block to the one before it (both languages). False if there is none. */
export async function joinPrevious(editor, { comp, el }) {
  const host = hostOf(comp);
  const list = host.parent()?.components().models || [];
  let i = list.indexOf(host) - 1;
  while (i >= 0 && filler(list[i])) i--;
  const prev = list[i];
  if (!typeable(prev) || !canSplit(host)) return false;
  const blank = isBlank(el.innerHTML);
  await comp.getView().disableEditing();
  const seen = showsZh(host) ? zhOf(prev) || enOf(prev) || prev : enOf(prev) || prev;
  const caret = (seen.getEl()?.textContent || '').length;
  if (!blank && host.parent()) {
    const en = inner(enOf(host) || (langKids(host).length ? null : host)), zh = inner(zhOf(host));
    if (!langKids(prev).length) prev.components(inner(prev) + en);
    else {
      const pe = enOf(prev), pz = zhOf(prev);
      if (zh && !pz) addChinese(prev).components(inner(pe) + zh);
      else if (pz) pz.components(inner(pz) + (zh || en));
      pe?.components(inner(pe) + en);
    }
  }
  if (host.parent()) host.remove();
  editor.select(prev);
  await editText(prev, caret);
  return true;
}

/** Paste of several paragraphs: the first goes at the cursor, the others become blocks below. */
export function addBlocksAfter(comp, htmls) {
  const host = hostOf(comp);
  if (!canSplit(comp)) return false;
  const tag = host.get('tagName') === 'li' ? 'li' : 'p';
  const list = host.parent().components();
  htmls.forEach((x, i) => list.add(`<${tag}>${isLang(comp) ? oneHtml(x, showsZh(host)) : x}</${tag}>`, { at: list.indexOf(host) + 1 + i }));
  return true;
}
