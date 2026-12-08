// JSON API for one site. Every handler gets (site, body, query, req) and returns data or throws {status}.
import fs from 'node:fs';
import path from 'node:path';
import { readJson, readBody, json } from './http.js';
import { parseYaml, setValue, replaceSeq, deleteKey } from './yaml-edit.js';
import { unifiedDiff } from './diff.js';
import * as theme from './theme.js';
import * as assets from './assets.js';
import { optimizeFile, optimizeSite, tools as optimizerTools } from './optimize.js';
import * as update from './update.js';
import * as git from './git.js';
import * as gh from './github.js';
import { pageTemplate } from './templates.js';

const jobs = new Map(); // site id -> optimizer progress

const routes = {
  'GET site/info': (site) => ({ id: site.profile.id, name: site.profile.name, accent: site.profile.accent || null, repo: site.profile.repo, root: site.root, exists: site.exists(), port: site.profile.port,
    cards: site.profile.cards, bullets: site.profile.bullets || null, collections: site.profile.collections.map(({ id, label, file, groups, title, kind, block, item }) => ({ id, label, file, groups, title, kind, block, item })),
    frontMatter: site.profile.frontMatter, hero: site.profile.hero || null, parts: site.profile.parts.filter((p) => fs.existsSync(path.join(site.root, p.file))), uploads: site.profile.uploads, theme: site.profile.theme, hasConfigFields: !!site.profile.config?.length }),
  'POST site/clone': async (site) => {
    if (site.exists()) return { ok: true };
    return git.clone(site.profile.repo, site.root, { token: gh.token() });
  },
  // --- pages ---------------------------------------------------------------------------------
  'GET pages': (site) => site.pages(),
  'GET parts': (site) => site.profile.parts.filter((p) => fs.existsSync(path.join(site.root, p.file))),
  'GET page': (site, _b, q) => site.openPage(q.path, { fromDraft: q.draft === '1' }),
  'POST page/save': (site, b) => site.savePage(b.loadId, b.tree, b.front, { force: !!b.force }),
  'POST page/draft': (site, b) => site.saveDraft(b.loadId, b.tree, b.front),
  'POST page/chrome': (site, b) => site.chromeFor(b.path, b.front),
  'POST page/source': (site, b) => site.source(b.loadId, b.sid),
  'POST page/render-snippet': (site, b) => site.renderSnippet(b.loadId, b.text),
  'POST page/discard-draft': (site, b) => { site.clearDraft(b.path); return { ok: true }; },
  'POST page/diff': (site, b) => {
    const { s, text, errors } = site.assemble(b.loadId, b.tree, b.front);
    return { diff: unifiedDiff(site.read(s.rel), text, s.rel), errors };
  },
  'POST page/create': (site, b) => {
    const slug = String(b.slug || b.title || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) throw Object.assign(new Error('Give the page a title'), { status: 400 });
    const rel = `_pages/${slug}.md`;
    if (fs.existsSync(site.file(rel))) throw Object.assign(new Error(`A page called ${slug} already exists`), { status: 409 });
    if (site.pages().some((p) => p.url === `/${slug}/`)) throw Object.assign(new Error(`/${slug}/ is already used by another page`), { status: 409 });
    site.write(rel, pageTemplate(site, { title: b.title, slug }));
    if (b.addToNav) addNavItem(site, { title: b.title, url: `/${slug}/` });
    return { path: rel, url: `/${slug}/` };
  },
  'POST page/delete': (site, b) => {
    if (!/^_pages\/[^/]+\.(md|html)$/.test(b.path)) throw Object.assign(new Error('Only pages in _pages can be deleted here'), { status: 400 });
    fs.rmSync(site.file(b.path));
    site.clearDraft(b.path);
    return { ok: true };
  },
  'POST page/rename': (site, b) => {
    const text = site.read(b.path);
    const m = /^(---\n)([\s\S]*?\n)(---)/.exec(text.replace(/\r\n/g, '\n'));
    if (!m) throw Object.assign(new Error('Page has no front matter'), { status: 400 });
    site.write(b.path, text.replace(m[2], () => setValue(m[2], ['title'], b.title)));
    return { ok: true };
  },

  // --- data files (YAML) ---------------------------------------------------------------------
  'GET data': (site, _b, q) => { const text = site.read(dataPath(q.file)); return { text, value: parseYaml(text) ?? null }; },
  'POST data/seq': (site, b) => writeYaml(site, b.file, (t) => replaceSeq(t, b.path || [], b.items, b.origin || [])),
  'POST data/set': (site, b) => writeYaml(site, b.file, (t) => setValue(t, b.path, b.value)),
  'POST data/delete': (site, b) => writeYaml(site, b.file, (t) => deleteKey(t, b.path)),
  'GET collections': (site) => site.profile.collections.map((c) => ({ ...c, value: safeYaml(site, c.file) })),
  'GET config-fields': (site) => {
    const cfg = parseYaml(site.read('_config.yml')) || {};
    return (site.profile.config || []).map((f) => ({ ...f, value: f.path.reduce((o, k) => (o == null ? o : o[k]), cfg) ?? '' }));
  },
  'POST config-fields': (site, b) => {
    let text = site.read('_config.yml');
    for (const { path: p, value } of b.changes || []) {
      if (!(site.profile.config || []).some((f) => f.path.join('.') === p.join('.'))) throw Object.assign(new Error('Not an editable setting'), { status: 400 });
      text = setValue(text, p, value);
    }
    site.write('_config.yml', text);
    return { ok: true };
  },

  // --- navigation ----------------------------------------------------------------------------
  'GET nav': (site) => {
    const { file, path: p } = site.profile.nav;
    return { file, items: p.reduce((o, k) => o?.[k], parseYaml(site.read(file))) || [] };
  },
  'POST nav': (site, b) => writeYaml(site, site.profile.nav.file, (t) => replaceSeq(t, site.profile.nav.path, b.items, b.origin || [])),
  'GET anchors': (site) => site.anchors(),

  // --- theme, assets -------------------------------------------------------------------------
  'GET theme': (site) => theme.read(site),
  'POST theme': (site, b) => theme.write(site, b),
  'GET assets': (site, _b, q) => assets.list(site, q.kind || 'image'),
  'GET upload/places': (site) => assets.places(site),
  // Uploads are optimized straight away: photos may become AVIF/JPEG (a new name comes back); videos
  // and PDFs keep their name and shrink in the background.
  'POST upload': async (site, _b, q, req) => {
    const r = assets.upload(site, q, await readBody(req, 100 * 1024 * 1024));
    const rel = r.url.slice(1);
    if (/\.(jpe?g|png)$/i.test(rel)) {
      const o = await optimizeFile(site.root, rel, { upload: true, banner: /hero|banner/i.test(`${q.base || ''}/${q.dir || ''}`) });
      if (o.to) Object.assign(r, { url: '/' + o.to, size: o.after, saved: o.before - o.after });
    } else if (/\.(mp4|m4v|pdf)$/i.test(rel)) optimizeFile(site.root, rel, { upload: true }).catch(() => {});
    return r;
  },
  'GET optimize/tools': async () => { const t = await optimizerTools(); return { images: !!t.sharp, videos: !!t.ffmpeg, pdfs: !!(t.gs || t.gsWasm) }; },
  'POST optimize/start': (site) => {
    const job = jobs.get(site.profile.id);
    if (job?.running) return job;
    const next = { running: true, done: 0, total: 0, current: null, startedAt: Date.now() };
    jobs.set(site.profile.id, next);
    optimizeSite(site.root, { onProgress: (p) => Object.assign(next, p) })
      .then((r) => Object.assign(next, { running: false, result: { ...r, results: r.results.filter((x) => x.to || x.error) } }))
      .catch((e) => Object.assign(next, { running: false, error: e.message }));
    return next;
  },
  'GET optimize/status': (site) => jobs.get(site.profile.id) || { running: false },

  // --- git -----------------------------------------------------------------------------------
  'GET git/status': (site) => git.status(site.root),
  'POST git/diff': (site, b) => git.diff(site.root, b),
  'POST git/commit': (site, b) => git.commit(site.root, b, gh.identity()),
  'POST git/push': (site, b) => git.push(site.root, { ...b, token: gh.token() }),
  'POST git/pull': (site) => git.pull(site.root, { token: gh.token() }),
  'POST git/publish': (site) => git.publish(site.root, { token: gh.token() }),
  'GET git/incoming': (site) => git.incoming(site.root),
  'POST git/incoming-diff': (site, b) => git.incomingDiff(site.root, b),
  // Site Studio's own updates (the same for every site window).
  'GET studio/update': (_site, _b, q) => update.check({ token: gh.token(), maxAge: q.force ? 0 : undefined }),
  'POST studio/update': async () => { const r = await update.apply({ token: gh.token() }); if (r.updated) update.restartSoon(); return r; },
  'POST git/fetch': (site) => git.fetch(site.root, { token: gh.token() }),
  'GET git/branches': (site) => git.branches(site.root),
  'POST git/branch/create': (site, b) => git.createBranch(site.root, b),
  'POST git/branch/switch': (site, b) => git.switchBranch(site.root, b),
  'POST git/branch/delete': (site, b) => git.deleteBranch(site.root, { ...b, token: gh.token() }),
  'POST git/merge': (site, b) => git.merge(site.root, b),
  'POST git/merge/abort': (site) => git.mergeAbort(site.root),
  'POST git/resolve': (site, b) => git.resolve(site.root, b),
  'GET git/log': (site, _b, q) => git.log(site.root, q),
  'POST git/show': (site, b) => git.show(site.root, b),
  'POST git/revert': (site, b) => git.revert(site.root, b, gh.identity()),
  'POST git/discard': (site, b) => git.discard(site.root, b),
  'GET git/stash': (site) => git.stashList(site.root),
  'POST git/stash/save': (site, b) => git.stashSave(site.root, b, gh.identity()),
  'POST git/stash/apply': (site, b) => git.stashApply(site.root, b),
  'POST git/stash/drop': (site, b) => git.stashDrop(site.root, b),

  // --- GitHub --------------------------------------------------------------------------------
  'GET auth/status': (site) => gh.status(site.profile.repo),
  'POST auth/device/start': () => gh.deviceStart(),
  'POST auth/device/poll': (site, b) => gh.devicePoll(b.device_code, site.profile.repo),
  'POST auth/token': (site, b) => gh.useToken(b.token, site.profile.repo),
  'POST auth/logout': () => gh.logout(),
  'POST github/pr': async (site, b) => gh.createPull(site.profile.repo, { ...b, head: b.head || (await git.status(site.root)).branch }),
  'GET github/pages': async (site) => gh.pagesStatus(site.profile.repo, (await git.status(site.root)).head),
};

// Writes require a GitHub sign-in with push access to this repo; reads don't.
const OPEN = new Set(['GET auth/status', 'POST auth/device/start', 'POST auth/device/poll', 'POST auth/token', 'POST auth/logout']);

export async function handleApi(site, req, res, url) {
  const name = `${req.method} ${url.pathname.replace(/^\/__studio\/api\//, '')}`;
  const fn = routes[name];
  if (!fn) return json(res, 404, { error: `Unknown API ${name}` });
  try {
    if (!site.exists() && !OPEN.has(name) && !name.startsWith('GET site/') && name !== 'POST site/clone') throw Object.assign(new Error('This website is not on this computer yet.'), { status: 404, code: 'missing' });
    if (req.method !== 'GET' && !OPEN.has(name)) await gh.requirePush(site.profile.repo);
    const body = req.method === 'POST' && name !== 'POST upload' ? await readJson(req) : {};
    const out = await fn(site, body, Object.fromEntries(url.searchParams), req);
    json(res, 200, out ?? { ok: true });
  } catch (e) {
    if (!e.status) console.error(e);
    json(res, e.status || 500, { error: e.message, code: e.code, detail: e.detail });
  }
}

function dataPath(file) {
  if (!/^(_data\/[\w./-]+\.ya?ml|_config\.yml)$/.test(file || '') || file.includes('..')) throw Object.assign(new Error('Not a data file'), { status: 400 });
  return file;
}

function writeYaml(site, file, edit) {
  const rel = dataPath(file);
  const before = fs.existsSync(site.file(rel)) ? site.read(rel) : '';
  const after = edit(before);
  if (after !== before) site.write(rel, after);
  return { ok: true, changed: after !== before, value: parseYaml(after) };
}

function safeYaml(site, file) {
  try { return parseYaml(site.read(file)); } catch { return null; }
}

function addNavItem(site, item) {
  const { file, path: p } = site.profile.nav;
  writeYaml(site, file, (t) => {
    const items = p.reduce((o, k) => o?.[k], parseYaml(t)) || [];
    return replaceSeq(t, p, [...items, item], items.map((_, i) => i));
  });
}
