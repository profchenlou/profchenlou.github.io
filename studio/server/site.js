// One site repo: pages, canvas payloads, saves (with conflict checks), drafts and preview rendering.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseDocument } from 'htmlparser2';
import { decodeHTML } from 'entities';
import { loadSite, createEngine, createMarkdown, renderPage, siteDrop, pageInfo, isExcluded, markdownToHtml } from './render.js';
import { splitFrontMatter, joinFile } from './segment.js';
import { buildCanvas, sanitize } from './canvas-html.js';
import { assembleBody, gateErrors } from './assemble.js';
import { setValue, parseYaml } from './yaml-edit.js';
import { appDataDir } from './config.js';

export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const MARKER = '<studio-content></studio-content>';

export class SiteContext {
  constructor(profile) {
    this.profile = profile;
    this.root = profile.root;
    this.sessions = new Map();
    this.draftDir = path.join(appDataDir(), 'drafts', profile.id);
    fs.mkdirSync(this.draftDir, { recursive: true });
  }

  exists() { return fs.existsSync(path.join(this.root, '_config.yml')); }

  // Re-read on every request: the files are small and this keeps us honest after git pulls or outside edits.
  load() {
    const site = loadSite(this.root);
    const md = createMarkdown();
    return { site, md, engine: createEngine(site, md) };
  }

  file(rel) {
    const full = path.resolve(this.root, rel);
    if (!full.startsWith(this.root + path.sep)) throw Object.assign(new Error('Path outside the site'), { status: 400 });
    return full;
  }

  read(rel) { return fs.readFileSync(this.file(rel), 'utf8'); }

  write(rel, text) {
    const full = this.file(rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = full + '.studio-tmp';
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, full);
  }

  pages() {
    if (!this.mirrorsChecked) { this.mirrorsChecked = true; for (const m of this.profile.mirrors || []) try { this.syncMirror(m.from); } catch {} }
    const { site } = this.load();
    const hidden = new Set((this.profile.mirrors || []).map((m) => m.to));
    return site.pages.filter((p) => !hidden.has(p.path)).map((p) => ({ path: p.path, url: p.url, title: p.title, layout: p.front.layout || null, draft: !!this.getDraft(p.path),
      alsoAt: (this.profile.mirrors || []).filter((m) => m.from === p.path).map((m) => m.front?.permalink).filter(Boolean) }));
  }

  // Mirror pages (KSL: /news/ shows the same content as /events/). The copy is rewritten from its
  // source whenever the source is saved, so only the source is ever edited.
  syncMirror(fromRel) {
    for (const m of (this.profile.mirrors || []).filter((x) => x.from === fromRel)) {
      const src = splitFrontMatter(this.read(m.from));
      let fm = src.fm;
      for (const [k, v] of Object.entries(m.front || {})) fm = setValue(fm, [k], v);
      fm = `# Copy of ${m.from}, kept in sync by Site Studio. Edit that page, not this one.\n${fm}`;
      const text = joinFile({ ...src, fmRaw: src.fmRaw.replace(src.fm, () => fm) }, src.body);
      if (!fs.existsSync(this.file(m.to)) || this.read(m.to) !== text) this.write(m.to, text);
    }
  }

  // Layout rendered around a marker; the client mounts the editable content where the marker is.
  chrome(ctx, page, fileText) {
    const full = renderPage(ctx.site, ctx.engine, ctx.md, page, { contentMarker: MARKER, fileText });
    const head = (/<head[^>]*>([\s\S]*?)<\/head>/i.exec(full) || [])[1] || '';
    const htmlAttrs = attrsOf((/<html([^>]*)>/i.exec(full) || [])[1] || '');
    const bodyM = /<body([^>]*)>([\s\S]*)<\/body>/i.exec(full);
    const styles = [];
    const css = [];
    for (const n of flatten(parseDocument(head).children)) {
      if (n.name === 'link' && /stylesheet/i.test(n.attribs.rel || '') && n.attribs.href) styles.push(n.attribs.href);
      if (n.name === 'style') css.push(n.children.map((c) => c.data || '').join(''));
    }
    return { htmlAttrs, bodyAttrs: attrsOf(bodyM ? bodyM[1] : ''), body: sanitize(bodyM ? bodyM[2] : MARKER), styles, css };
  }

  // Pages and site parts (_includes/*.html). Parts render with the home page's styles but no layout.
  openPage(rel, { fromDraft = false } = {}) {
    const ctx = this.load();
    const part = rel.startsWith('_includes/');
    const home = ctx.site.pages.find((p) => p.url === '/') || ctx.site.pages[0];
    const page = part ? { ...home, path: rel, url: home.url, markdown: false } : ctx.site.pages.find((p) => p.path === rel) || pageInfo(this.root, rel, ctx.site.config);
    const fileText = this.read(rel);
    const hash = sha(fileText);
    const draft = this.getDraft(rel);
    const useDraft = fromDraft && draft && draft.baseHash === hash;
    const text = useDraft ? draft.text : fileText;
    const split = splitFrontMatter(text);
    const front = parseYaml(split.fm) || {};
    const drop = { site: siteDrop(ctx.site), page: { ...front, url: page.url, path: rel } };
    const renderLiquid = (tpl) => ctx.engine.parseAndRenderSync(tpl, drop);
    const { html, map } = buildCanvas(split.body, { renderLiquid, md: page.markdown ? ctx.md : noMarkdown(ctx.md), site: ctx.site.config });
    let chrome = this.chrome(ctx, part ? home : page, part ? this.read(home.path) : text);
    if (part) chrome = { ...chrome, body: MARKER };
    const loadId = crypto.randomUUID();
    this.sessions.set(loadId, { rel, split, map, hash, front });
    return {
      loadId, path: rel, url: page.url, title: page.title, front, frontText: split.fm, hash,
      canvas: html, chrome, part,
      draft: draft && !useDraft && draft.baseHash === hash ? { savedAt: draft.savedAt } : null,
      restoredDraft: !!useDraft,
    };
  }

  // Layout around the page with unsaved front-matter edits applied (live hero/title preview).
  chromeFor(rel, frontChanges = {}) {
    const ctx = this.load();
    const page = ctx.site.pages.find((p) => p.path === rel);
    if (!page) throw Object.assign(new Error('Unknown page'), { status: 404 });
    const split = splitFrontMatter(this.read(rel));
    let fm = split.fm;
    for (const [k, v] of Object.entries(frontChanges || {})) fm = setValue(fm, [k], v);
    return this.chrome(ctx, page, joinFile({ ...split, fmRaw: split.fmRaw.replace(split.fm, () => fm) }, split.body));
  }

  // Original source of one element (for "Edit code") and a sanitized render of edited source.
  source(loadId, sid) {
    const s = this.sessions.get(loadId);
    const rec = s?.map.sids[sid];
    if (!rec) throw Object.assign(new Error('Unknown block'), { status: 404 });
    return { text: s.split.body.slice(rec.start, rec.end) };
  }

  renderSnippet(loadId, text) {
    const s = this.sessions.get(loadId);
    if (!s) throw Object.assign(new Error('Reload the page'), { status: 410 });
    const ctx = this.load();
    const page = ctx.site.pages.find((p) => p.path === s.rel) || { url: '/', path: s.rel };
    const drop = { site: siteDrop(ctx.site), page: { ...s.front, url: page.url, path: s.rel } };
    let html = ctx.engine.parseAndRenderSync(text, drop);
    if (s.rel.endsWith('.md')) html = markdownToHtml(ctx.md, html);
    return { html: sanitize(html) };
  }

  // Assemble without writing: shared by save, draft and diff preview.
  assemble(loadId, tree, frontChanges) {
    const s = this.sessions.get(loadId);
    if (!s) throw Object.assign(new Error('This page was opened before Site Studio restarted. Reload the page.'), { status: 410 });
    const body = assembleBody(s.split.body, s.map, tree);
    let fm = s.split.fm;
    for (const [k, v] of Object.entries(frontChanges || {})) fm = setValue(fm, [k], v);
    const fmRaw = s.split.fmRaw ? s.split.fmRaw.replace(s.split.fm, () => fm) : '';
    const text = joinFile({ ...s.split, fmRaw: fmRaw || (fm ? `---\n${fm}---\n` : '') }, body);
    const errors = gateErrors(body);
    try { this.load().engine.parse(body); } catch (e) { errors.push('Liquid error: ' + e.message); }
    return { s, text, errors };
  }

  savePage(loadId, tree, frontChanges, { force = false } = {}) {
    const { s, text, errors } = this.assemble(loadId, tree, frontChanges);
    if (errors.length) throw Object.assign(new Error(errors.join('\n')), { status: 422 });
    const current = this.read(s.rel);
    if (sha(current) !== s.hash && !force) throw Object.assign(new Error('This file changed on disk since you opened it (another edit or a git pull).'), { status: 409, code: 'conflict' });
    if (text !== current) this.write(s.rel, text);
    this.syncMirror(s.rel);
    // Later saves still assemble from the original source and map; only the conflict baseline moves.
    s.hash = sha(text);
    this.clearDraft(s.rel);
    return { ok: true, changed: text !== current, hash: s.hash };
  }

  saveDraft(loadId, tree, frontChanges) {
    const { s, text } = this.assemble(loadId, tree, frontChanges);
    const rec = { text, baseHash: s.hash, savedAt: new Date().toISOString() };
    if (text === this.read(s.rel)) { this.clearDraft(s.rel); return { ok: true, clean: true }; }
    fs.mkdirSync(this.draftDir, { recursive: true });
    fs.writeFileSync(this.draftFile(s.rel), JSON.stringify(rec));
    return { ok: true, savedAt: rec.savedAt };
  }

  draftFile(rel) { return path.join(this.draftDir, encodeURIComponent(rel) + '.json'); }
  getDraft(rel) { try { return JSON.parse(fs.readFileSync(this.draftFile(rel), 'utf8')); } catch { return null; } }
  clearDraft(rel) { fs.rmSync(this.draftFile(rel), { force: true }); }

  // Pages and their section ids, for the link picker.
  anchors() {
    const ctx = this.load();
    return ctx.site.pages.map((p) => {
      let html = '';
      try {
        const split = splitFrontMatter(this.read(p.path));
        const drop = { site: siteDrop(ctx.site), page: { ...p.front, url: p.url, path: p.path } };
        html = ctx.engine.parseAndRenderSync(split.body, drop);
        if (p.markdown) html = markdownToHtml(ctx.md, html);
      } catch {}
      const anchors = [...html.matchAll(/<(h[1-4]|section|div|article)\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]{0,300}?)<\/\1>/gi)]
        .map((m) => ({ id: m[2], label: decodeHTML(m[3].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 80) || m[2] }));
      return { url: p.url, title: p.title, anchors };
    });
  }

  // Preview: rendered pages (drafts applied) and static files.
  preview(urlPath) {
    const ctx = this.load();
    const want = decodeURIComponent(urlPath).replace(/index\.html$/, '');
    const page = ctx.site.pages.find((p) => p.url === want || p.url === want + '/' || p.url.replace(/\.html$/, '') === want);
    if (page) {
      const draft = this.getDraft(page.path);
      const fileText = this.read(page.path);
      const text = draft && draft.baseHash === sha(fileText) ? draft.text : fileText;
      const split = splitFrontMatter(text);
      return { html: renderPage(ctx.site, ctx.engine, ctx.md, page, { fileText: text, body: split.body, front: parseYaml(split.fm) || {} }) };
    }
    const rel = want.replace(/^\/+/, '');
    if (!rel || isExcluded(rel, ctx.site.config)) return null;
    return { file: this.file(rel) };
  }
}

function attrsOf(s) {
  const out = {};
  for (const m of s.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) out[m[1]] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}

function flatten(nodes, out = []) {
  for (const n of nodes) { out.push(n); if (n.children) flatten(n.children, out); }
  return out;
}

// .html pages are Liquid but not markdown: render markdown blocks as plain text passthrough.
function noMarkdown(md) {
  return { render: (s) => s, parse: md.parse.bind(md) };
}
