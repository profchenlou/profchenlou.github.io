// GrapesJS set up for editing one page (or site part) inside its real layout.
import grapesjs from '/__studio/vendor/grapesjs/grapes.mjs';
import studioTypes from './types/index.js';
import { snapshot, exportTree } from './serialize.js';
import { onKeydown, onPaste, trackSelection, editingCtx } from './rte.js';
import { isLang, hostOf, dropUntouchedCopy, dropEmptyNew } from './bilingual.js';

export const DEVICES = [
  { id: 'desktop', name: 'Desktop', width: '1440px' },
  { id: 'laptop', name: 'Laptop', width: '1280px' },
  { id: 'tablet', name: 'Tablet', width: '820px' },
  { id: 'mobile', name: 'Phone', width: '390px' },
];

const NAMES = { h1: 'Heading', h2: 'Heading', h3: 'Heading', h4: 'Heading', h5: 'Heading', h6: 'Heading', p: 'Paragraph', li: 'List item', ul: 'Bulleted list', ol: 'Numbered list', a: 'Link', img: 'Image', figure: 'Figure', figcaption: 'Caption', section: 'Section', article: 'Card', blockquote: 'Quote', table: 'Table', span: 'Text', strong: 'Bold text', em: 'Italic text', button: 'Button', hr: 'Divider', video: 'Video', iframe: 'Embed' };
const pieces = (c) => c?.components().filter((k) => !(k.get('type') === 'textnode' && !String(k.get('content')).trim()));
const isDetailRow = (c) => { const k = pieces(c); return !!k && k.length > 1 && !k.some(isLang) && k.every((x) => ['span', 'time', 'small', 'a'].includes(x.get('tagName'))); };
export const isDetailLine = isDetailRow;
const autoName = (c) => (['span', 'time', 'small'].includes(c.get('tagName')) && isDetailRow(c.parent()) ? 'Detail' : null)
  || (['div', 'p'].includes(c.get('tagName')) && isDetailRow(c) ? 'Detail line' : null)
  || NAMES[c.get('tagName')];
export const friendlyName = (c) => c.get('name') || autoName(c) || (c.get('tagName') === 'div' ? 'Box' : c.getName());

const CANVAS_CSS = `
  [data-gjs-type="wrapper"] { min-height: 160px; padding-top: 0 !important; }
  iframe { pointer-events: none; }
  studio-liquid { display: inline; border-radius: 3px; box-shadow: 0 0 0 1px rgba(52,70,109,.35); }
  studio-liquid[data-block] { display: block; }
  studio-liquid:empty { display: none; } /* code that prints nothing right now, e.g. a CV link without a CV file */
  .t-en:empty, .t-zh:empty, .t-fallback:empty { display: inline-block; min-width: 8em; min-height: 1em; }
  .t-en:empty::before, .t-zh:empty::before, .t-fallback:empty::before { content: "Type here…"; opacity: .45; }
  html[data-lang="zh"] .t-en:empty { display: none; }
  .studio-typing { outline: 2px solid #34466d !important; outline-offset: 3px; border-radius: 2px; cursor: text; }
  .studio-drop { outline: 3px dashed #34466d !important; outline-offset: -8px; }
  .studio-add-end { margin: 28px 0 0; }
  /* The header part holds two menus; say which one is the phone's. */
  [data-gjs-type="wrapper"] .mobile-nav::before { content: "Menu on phones"; font: 600 11px/1 Roboto, system-ui, sans-serif; color: #34466d; }
  studio-raw { display: block; font: 12px system-ui, sans-serif; color: #475569; background: #f1f5f9; border: 1px dashed #94a3b8; padding: 6px 10px; border-radius: 6px; margin: 6px 0; }
  [data-studio-locked]:hover { outline: 2px dashed rgba(52,70,109,.6) !important; outline-offset: 3px; }
  studio-md { display: contents; }
  .studio-add { margin-left: 12px; font: 600 12px/1 Roboto, system-ui, sans-serif; color: #fff; background: #19254d; border: 0; border-radius: 999px; padding: 6px 12px; cursor: pointer; vertical-align: middle; box-shadow: 0 2px 6px rgba(52,70,109,.35); }
  .studio-add-row { display: block; margin: 0 0 6px; }
  .studio-add-row .studio-add { margin-left: 0; }
  /* Editing the search box and site tools part: show the closed dialogs and the drawer in place. */
  [data-gjs-type="wrapper"] dialog { display: block; position: static; inset: auto; margin: 0 0 24px; opacity: 1; translate: none; }
  [data-gjs-type="wrapper"] .fab-stack { position: static; pointer-events: auto; justify-items: start; }
  [data-gjs-type="wrapper"] .fab-panel, [data-gjs-type="wrapper"] .fab--top { position: static; visibility: visible; opacity: 1; translate: none; pointer-events: auto; }
  .studio-add:hover { background: #101b38; }
  .studio-editable-item { position: relative; }
  .studio-editable-item:hover { outline: 2px dashed rgba(52,70,109,.5); outline-offset: 4px; cursor: pointer; }
  .studio-item-bar { position: absolute; top: 4px; right: 4px; display: none; gap: 4px; z-index: 5; }
  .studio-editable-item:hover > .studio-item-bar { display: inline-flex; }
  .studio-item-btn { font: 600 11px/1 Roboto, system-ui, sans-serif; color: #fff; background: #19254d; border: 0; border-radius: 6px; padding: 5px 9px; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.25); }
  .studio-item-btn.danger { background: #b3261e; }
  [data-studio-chrome] { cursor: default; }
  button[data-studio-chrome] { display: none !important; } /* floating jump-to-top / theme buttons */
  [data-studio-chrome-hover] { outline: 2px dashed rgba(52,70,109,.45); outline-offset: -2px; }
  /* Selection in the page: the site's navy, so it reads as Studio and not as website content. */
  .gjs-selected { outline: 2px solid #34466d !important; outline-offset: -2px !important; }
  .gjs-selected-parent { outline: 2px dashed rgba(52,70,109,.55) !important; }
  .studio-add:focus-visible, .studio-item-btn:focus-visible { outline: 2px solid #b4c3e7; outline-offset: 2px; }
`;

export function createEditor({ container, payload, hosts = {}, onChromeClick, onChromeDblclick, onAssets, onReady, toolbar }) {
  const chromeDoc = new DOMParser().parseFromString(`<!doctype html><body>${payload.chrome.body}</body>`, 'text/html');
  const marker = chromeDoc.querySelector('studio-content');
  // The editable root takes the place (and tag/attributes) of the element that held {{ content }},
  // so the site's CSS — including child selectors — applies exactly as on the live page.
  let wrapper = { tagName: 'div', attributes: {} };
  let replaceParent = false;
  const P = marker?.parentElement;
  if (P && P.tagName !== 'BODY' && [...P.childNodes].every((n) => n === marker || n.nodeType === 8 || (n.nodeType === 3 && !n.textContent.trim()))) {
    wrapper = { tagName: P.tagName.toLowerCase(), attributes: Object.fromEntries([...P.attributes].map((a) => [a.name, a.value])) };
    replaceParent = true;
  }
  const origin = location.origin;
  const abs = (u) => (u.startsWith('//') || /^https?:/.test(u) ? u : origin + (u.startsWith('/') ? u : '/' + u));

  const editor = grapesjs.init({
    container,
    height: '100%',
    width: 'auto',
    fromElement: false,
    storageManager: false,
    telemetry: false,
    avoidInlineStyle: false,
    forceClass: false,
    protectedCss: '',
    baseCss: ' ',
    canvasCss: CANVAS_CSS,
    showOffsets: true,
    panels: { defaults: [] },
    undoManager: { trackSelection: false, maximumStackLength: 300 },
    cssIcons: '', // GrapesJS would load an icon font from a CDN; Studio has its own icons
    selectorManager: { componentFirst: true, appendTo: hosts.selectors },
    styleManager: { appendTo: hosts.styles, sectors: STYLE_SECTORS },
    layerManager: { appendTo: hosts.layers },
    traitManager: { appendTo: hosts.traits },
    blockManager: { appendTo: hosts.blocks, blocks: [] },
    assetManager: { custom: true },
    deviceManager: { devices: DEVICES },
    parser: { optionsHtml: { allowScripts: false, allowUnsafeAttr: false } },
    canvas: { styles: payload.chrome.styles.map(abs), scripts: [], frameStyle: ' ', customBadgeLabel: friendlyName, notTextable: ['button', 'input[type=checkbox]', 'input[type=radio]'] },
    richTextEditor: { onKeydown: (o) => onKeydown(o, editor), onPaste: (o) => onPaste(o, editor) },
    pageManager: { pages: [{ id: 'page', component: { type: 'wrapper', tagName: wrapper.tagName, attributes: wrapper.attributes, components: '<body>' + payload.canvas, stylable: false } }] },
    plugins: [studioTypes],
  });
  trackSelection(editor);
  if (toolbar) editor.on('component:select:before', (c) => {
    while (c && !c.get('selectable')) c = c.parent(); // a click lands on the text inside; its block gets selected
    if (c && c !== editor.getWrapper()) c.set('toolbar', toolbar(c));
  });
  // After typing: forget a 中文 copy nobody translated and a new block left empty.
  editor.on('rte:disable', (view) => { const c = view?.model; if (c) setTimeout(() => { if (editor.getEditing() === c) return; const host = hostOf(c); dropUntouchedCopy(c); dropEmptyNew(host); }, 0); });

  // Resizing. Media keep their proportions (height follows width) unless they have none of their own;
  // a figure/box holding just the media (and its caption) is resized with it, so no empty space or
  // black bars are left around it. Sections and boxes get side/bottom handles: width up to the full
  // column, and a minimum height (a fixed height would cut text off on phones).
  const MEDIA = new Set(['image', 'studio-video', 'studio-embed']);
  const BOXES = new Set(['section', 'article', 'div', 'figure', 'aside', 'blockquote']);
  const isBox = (c) => BOXES.has(c.get('tagName')) && !['wrapper', 'text', 'studio-locked', 'studio-list'].includes(c.get('type')) && c.get('selectable') !== false;
  const mediaBox = (c) => {
    const p = c.parent();
    if (!p || !['figure', 'div', 'picture'].includes(p.get('tagName')) || p.get('type') === 'wrapper') return null;
    const kids = [...p.getEl().children];
    return kids.every((k) => k === c.getEl() || k.tagName === 'FIGCAPTION') ? p : null;
  };
  editor.on('component:resize:init', (opts) => {
    if (!opts.resizable && isBox(opts.component)) opts.resizable = { tl: 0, tc: 0, tr: 0, bl: 0, br: 1, cl: 1, cr: 1, bc: 1, minDim: 40 };
  });
  editor.on('component:resize:update', ({ component, style, updateStyle, partial }) => {
    const s = { ...style };
    const el = component.getEl();
    const cs = el.ownerDocument.defaultView.getComputedStyle(el);
    if (!MEDIA.has(component.get('type'))) {
      if (s.height) { s['min-height'] = s.height; delete s.height; }
      if (s.width) s['max-width'] = '100%';
      return updateStyle(s);
    }
    const ratio = component.get('type') !== 'studio-embed' || (cs.aspectRatio && cs.aspectRatio !== 'auto');
    if (ratio && s.width) s.height = 'auto';
    const box = s.width && mediaBox(component);
    if (box) {
      box.addStyle({ width: s.width, 'max-width': '100%' }, { avoidStore: partial });
      return updateStyle({ width: '100%', ...(s.height ? { height: s.height } : {}) });
    }
    if (s.width) s['max-width'] = '100%';
    updateStyle(s);
  });

  editor.on('asset:custom', (props) => props.open && onAssets?.(props, editor));

  let snap = null;
  let frameDoc = null;
  editor.on('canvas:frame:load:body', ({ window: win }) => {
    const doc = (frameDoc = win.document);
    for (const [k, v] of Object.entries(payload.chrome.htmlAttrs)) doc.documentElement.setAttribute(k, v);
    if (!doc.documentElement.lang) doc.documentElement.lang = 'en';
    for (const [k, v] of Object.entries(payload.chrome.bodyAttrs)) if (k !== 'class') doc.body.setAttribute(k, v);
    if (payload.chrome.bodyAttrs.class) doc.body.classList.add(...payload.chrome.bodyAttrs.class.split(/\s+/).filter(Boolean));
    doc.body.spellcheck = true;
    for (const css of payload.chrome.css) { const s = doc.createElement('style'); s.textContent = css; doc.head.append(s); }
    mountChrome(doc, editor.getWrapper().getEl());
    // The site's main area and links take focus on a click; GrapesJS would then treat it as typing in a
    // field and ignore Delete, undo, copy and paste.
    doc.addEventListener('focusin', (e) => { if (e.target.matches?.('a, [tabindex]') && !e.target.isContentEditable && !e.target.closest('.studio-add, .studio-item-bar')) e.target.blur(); });
    // Menus live in the outer window, which does not see clicks in here.
    doc.addEventListener('mousedown', () => document.querySelectorAll('.menu').forEach((m) => m.remove()), true);
    // Embedded pages ignore the mouse inside the editor (so they can't steal clicks); a click on one
    // selects it instead of the box behind it.
    doc.addEventListener('click', (e) => {
      if (editor.getEditing()) return;
      const hit = [...doc.querySelectorAll('[data-gjs-type="wrapper"] iframe')].find((f) => { const r = f.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      const comp = hit && editor.getWrapper().find('iframe').find((c) => c.getEl() === hit);
      if (!comp) return;
      e.preventDefault();
      e.stopPropagation();
      editor.select(comp);
    }, true);
    snap = snapshot(editor.getWrapper());
    // Readable names in Layers (names are model-only, never written to the page).
    editor.getWrapper().forEachChild((c) => { const n = !c.get('name') && autoName(c); if (n) c.set('name', n, { silent: true }); });
    // Show the page once its styles are in, not a flash of unstyled text.
    const links = [...doc.querySelectorAll('link[rel="stylesheet"]')].filter((l) => !l.sheet);
    const styled = Promise.all(links.map((l) => new Promise((r) => { l.addEventListener('load', r); l.addEventListener('error', r); })));
    Promise.race([styled, new Promise((r) => { setTimeout(r, 4000); })]).then(() => { if (frameDoc === doc && doc.defaultView) onReady?.(editor, doc); });
  });

  function mountChrome(doc, wrapperEl, listen = true) {
    const nodes = [...doc.importNode(chromeDoc.body, true).childNodes];
    for (const n of nodes) {
      if (n.nodeType === 1) n.setAttribute('data-studio-chrome', '');
      doc.body.insertBefore(n, wrapperEl);
    }
    const m = doc.querySelector('studio-content');
    if (m) (replaceParent ? m.parentElement : m).replaceWith(wrapperEl);
    if (!listen) return;
    // Chrome is the site's own header/footer: not editable here, but clicking it opens its editor.
    const outside = (e) => e.target.closest?.('[data-studio-chrome]') && !e.target.closest('[data-gjs-type="wrapper"], .studio-add, .studio-typing');
    doc.addEventListener('click', (e) => {
      if (!outside(e)) return;
      e.preventDefault();
      e.stopPropagation();
      onChromeClick?.(e.target, editor);
    }, true);
    doc.addEventListener('dblclick', (e) => { if (outside(e)) onChromeDblclick?.(e.target, editor); }, true);
    let hovered = null;
    doc.addEventListener('mouseover', (e) => {
      const region = outside(e) ? e.target.closest('header, nav, footer, aside, .masthead, .sidebar, [class*="hero"], .site-footer') : null;
      if (hovered === region) return;
      hovered?.removeAttribute('data-studio-chrome-hover');
      region?.setAttribute('data-studio-chrome-hover', '');
      hovered = region;
    });
  }

  // Swap the surrounding layout (after hero/nav/footer edits) without touching the editable content.
  function setChrome(chrome) {
    const doc = frameDoc;
    const wrapperEl = editor.getWrapper().getEl();
    doc.body.append(wrapperEl);
    doc.querySelectorAll('[data-studio-chrome]').forEach((n) => { if (!n.contains(wrapperEl)) n.remove(); });
    chromeDoc.body.innerHTML = chrome.body;
    mountChrome(doc, wrapperEl, false);
  }

  return {
    editor,
    setChrome,
    doc: () => frameDoc,
    tree: (live) => exportTree(editor.getWrapper(), snap, live),
    isReady: () => !!snap,
    // GrapesJS refreshes the canvas 150 ms after a scroll (debounced); switching pages inside that
    // window would run it on the destroyed editor.
    destroy: () => { const em = editor.getModel(); editor.destroy(); em.refreshCanvas = () => {}; },
  };
}

const STYLE_SECTORS = [
  { id: 'type', name: 'Text', open: true, properties: ['font-family', 'font-size', 'font-weight', 'color', 'line-height', 'letter-spacing', 'text-align', 'text-decoration', 'text-transform', 'font-style'] },
  { id: 'box', name: 'Spacing & size', open: false, properties: ['margin', 'padding', 'width', 'max-width', 'height', 'min-height'] },
  { id: 'bg', name: 'Background & border', open: false, properties: ['background-color', 'background', 'border', 'border-radius', 'box-shadow', 'opacity'] },
  { id: 'layout', name: 'Layout', open: false, properties: ['display', 'flex-direction', 'justify-content', 'align-items', 'gap', 'float', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'list-style-type', 'object-fit', 'object-position', 'aspect-ratio'] },
];
