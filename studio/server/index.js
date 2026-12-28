// Chen Lou Studio server: a hub on :4610 and one origin for the site (:4611), all bound to 127.0.0.1.
//   /__studio/          editor UI          /__studio/api/*   JSON API (cookie + X-Studio header)
//   everything else     live preview of the site, drafts applied
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { loadConfig, launchToken, APP_DIR } from './config.js';
import { hostOk, apiAuthorized, send, json, serveFile, safeJoin, COOKIE } from './http.js';
import { SiteContext } from './site.js';
import { handleApi } from './api.js';
import * as gh from './github.js';

const PUBLIC = path.join(APP_DIR, 'public');
const VENDOR = {
  grapesjs: path.join(APP_DIR, 'node_modules', 'grapesjs', 'dist'),
};
const ICONS = path.join(APP_DIR, 'node_modules', 'lucide-static', 'icons');

export function start(cfg = loadConfig(), token = launchToken()) {
  gh.configure(cfg);
  const servers = [];
  const listen = (port, handler) => new Promise((resolve, reject) => {
    const s = http.createServer((req, res) => handler(req, res).catch((e) => { console.error(e); if (!res.headersSent) send(res, 500, 'Internal error'); }));
    s.on('error', reject);
    s.listen(port, '127.0.0.1', () => resolve(s));
    servers.push(s);
  });

  const sites = cfg.sites.map((p) => new SiteContext(p));
  const ready = Promise.all([
    listen(cfg.hubPort, (req, res) => hub(req, res, cfg, sites, token)),
    ...sites.map((site) => listen(site.profile.port, (req, res) => siteHandler(req, res, site, token))),
  ]);
  return { ready, close: () => Promise.all(servers.map((s) => new Promise((r) => s.close(r)))), sites, token };
}

async function hub(req, res, cfg, sites, token) {
  if (!hostOk(req, cfg.hubPort)) return send(res, 421, 'Wrong host');
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.searchParams.get('t')) {
    if (url.searchParams.get('t') !== token) return send(res, 403, 'This link has expired. Start Chen Lou Studio again.');
    return send(res, 302, '', 'text/plain', { Location: '/', 'Set-Cookie': `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000` });
  }
  if (url.pathname === '/favicon.ico') return send(res, 204, '');
  const authed = (req.headers.cookie || '').includes(`${COOKIE}=${token}`);
  const css = `http://127.0.0.1:${sites[0]?.profile.port}/__studio/hub.css`;
  const cards = sites.map((s) => {
    const p = s.profile;
    const here = s.exists();
    const origin = `http://127.0.0.1:${p.port}`;
    return `<a class="card" href="${origin}/__studio/" style="--site-l:${esc(p.accent?.light || p.color || '#0f6cbd')};--site-d:${esc(p.accent?.dark || p.color || '#60a5fa')}">
      <span class="band"></span>
      <span class="logo">${here ? `<img src="${origin}${esc(logoOf(s.root, p.logo))}" alt="" class="${/portrait|\.jpe?g$/i.test(p.logo || '') ? 'photo' : ''}" onerror="this.remove()">` : ''}<b>${esc(p.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 3))}</b></span>
      <span class="body"><strong>${esc(p.name)}</strong><span class="domain">${esc(p.domain || p.repo)}</span><span class="tag">${esc(p.tagline || '')}</span></span>
      <span class="foot"><span class="state ${here ? 'ok' : 'missing'}">${here ? 'On this computer' : 'Not downloaded yet'}</span><span class="go">${here ? 'Open editor' : 'Download'} &rarr;</span></span>
    </a>`;
  }).join('');
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  send(res, 200, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chen Lou Studio</title>
<link rel="stylesheet" href="${css}"><link rel="icon" href="${css.replace('hub.css', 'logo.svg')}" type="image/svg+xml"></head><body>
<header class="top"><span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"/><path d="M4 8.5h16M8 12.5h5M8 15.5h3"/><path d="M21.1 14.4a1.6 1.6 0 0 0-2.3-2.3l-4.9 4.9a1 1 0 0 0-.25.42l-.65 2.2a.3.3 0 0 0 .37.37l2.2-.65a1 1 0 0 0 .42-.25z"/></svg></span><span>Chen Lou Studio</span></header>
<main>
  <section class="hero"><p class="eyebrow">${hello}</p><h1>Welcome to your website editor</h1>
  <p class="lead">Edit pages like a document, see every change instantly, and publish when you're ready. Nothing goes live until you press <strong>Publish</strong>.</p></section>
  ${authed ? `<div class="cards">${cards}</div>
  <ul class="tips">
    <li><span>1</span><div><strong>Click</strong> anything to select it, <strong>double-click</strong> text to type.</div></li>
    <li><span>2</span><div><strong>Save</strong> (⌘S) keeps changes on this computer, with drafts saved automatically.</div></li>
    <li><span>3</span><div><strong>Publish</strong> puts your saved changes on the live website in about a minute.</div></li>
  </ul>` : '<div class="notice">Open Chen Lou Studio with the launcher (<strong>Start Chen Lou Studio</strong>) to use it in this browser.</div>'}
</main></body></html>`, 'text/html; charset=utf-8');
}

// The optimizer may have renamed a logo (hail-logo.png -> hail-logo.avif): find it by name.
function logoOf(root, logo = '/favicon.ico') {
  if (fs.existsSync(path.join(root, logo))) return logo;
  const dir = path.posix.dirname(logo);
  const stem = path.posix.basename(logo, path.posix.extname(logo));
  const hit = fs.existsSync(path.join(root, dir)) && fs.readdirSync(path.join(root, dir)).find((f) => path.parse(f).name === stem);
  return hit ? path.posix.join(dir, hit) : logo;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function siteHandler(req, res, site, token) {
  const port = site.profile.port;
  if (!hostOk(req, port)) return send(res, 421, 'Wrong host');
  const url = new URL(req.url, `http://127.0.0.1:${port}`);
  const p = url.pathname;

  if (p.startsWith('/__studio/api/')) {
    const why = apiAuthorized(req, port, token);
    if (why) return json(res, 401, { error: why, code: 'session' });
    return handleApi(site, req, res, url);
  }
  if (p === '/__studio/icons.svg') return send(res, 200, iconSprite(url.searchParams.get('n') || ''), 'image/svg+xml');
  if (p.startsWith('/__studio/vendor/')) {
    const [, , , pkg, ...rest] = p.split('/');
    const root = VENDOR[pkg];
    const file = root && safeJoin(root, rest.join('/'));
    if (file && serveFile(req, res, file)) return;
    return send(res, 404, 'Not found');
  }
  if (p === '/__studio' || p.startsWith('/__studio/')) {
    const rel = p.replace(/^\/__studio\/?/, '') || 'index.html';
    const file = safeJoin(PUBLIC, rel);
    if (file && serveFile(req, res, file)) return;
    return send(res, 404, 'Not found');
  }
  if (!site.exists()) return send(res, 302, '', 'text/plain', { Location: '/__studio/' });
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Preview is read-only');
  const out = site.preview(p);
  if (out?.html) return send(res, 200, out.html, 'text/html; charset=utf-8');
  if (out?.file && serveFile(req, res, out.file)) return;
  const nf = site.preview('/404.html');
  return send(res, 404, nf?.html || 'Not found', 'text/html; charset=utf-8');
}

// Lucide has no brand icons; these three are drawn here (GitHub mark from Octicons, MIT).
const BRANDS = {
  github: '<symbol id="i-github" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></symbol>',
  youtube: '<symbol id="i-youtube" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></symbol>',
  linkedin: '<symbol id="i-linkedin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7"/></symbol>',
};

const iconCache = new Map();
function iconSprite(names) {
  const symbols = [...new Set(names.split(',').filter((n) => /^[a-z0-9-]+$/.test(n)))].map((n) => {
    if (BRANDS[n]) return BRANDS[n];
    if (!iconCache.has(n)) {
      let svg = '';
      try { svg = fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8'); } catch {}
      const inner = (/<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg) || [])[1] || '';
      iconCache.set(n, `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`);
    }
    return iconCache.get(n);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols.join('')}</svg>`;
}

function openBrowser(url) {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  execFile(cmd, args, () => {});
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith(path.join('server', 'index.js'))) {
  const cfg = loadConfig();
  const app = start(cfg);
  app.ready.then(() => {
    const url = `http://127.0.0.1:${cfg.hubPort}/?t=${app.token}`;
    console.log(`\n  Chen Lou Studio is running.\n  Open: ${url}\n  (Keep this window open while editing. Press Ctrl+C to stop.)\n`);
    for (const s of app.sites) console.log(`  ${s.profile.name.padEnd(28)} http://127.0.0.1:${s.profile.port}/__studio/  ${s.exists() ? s.root : '(not downloaded yet)'}`);
    if (cfg.openBrowser) openBrowser(url);
  }, (e) => {
    // Started twice: show the Studio that is already running.
    if (e.code === 'EADDRINUSE' && cfg.openBrowser) openBrowser(`http://127.0.0.1:${cfg.hubPort}/?t=${app.token}`);
    console.error(e.code === 'EADDRINUSE' ? `\n  Port ${e.port} is busy: Chen Lou Studio is probably already running, so it was opened in your browser. After an update, close its old window first and start it again.\n` : e);
    process.exit(1);
  });
}
