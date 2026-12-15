import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseEmbed, embedHtml } from '../../public/js/embeds.js';
import { buildCanvas } from '../../server/canvas-html.js';
import { assembleBody, gateErrors, prettyStyle, encodeText } from '../../server/assemble.js';
import { createMarkdown } from '../../server/render.js';
import { varsFor } from '../../server/theme.js';
import * as assets from '../../server/assets.js';
import * as git from '../../server/git.js';

const md = createMarkdown();
const ctx = { md, renderLiquid: () => '', site: { baseurl: '' } };

test('embeds: YouTube link forms, start time, LinkedIn link/code, Vimeo, iframe, refusals', () => {
  for (const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90', 'https://youtu.be/dQw4w9WgXcQ?t=1m30s', 'https://youtube.com/shorts/dQw4w9WgXcQ?t=90s', 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=90']) {
    const e = parseEmbed(u);
    assert.equal(e.src, 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=90', u);
  }
  assert.equal(parseEmbed('https://youtu.be/dQw4w9WgXcQ').src, 'https://www.youtube.com/embed/dQw4w9WgXcQ');
  assert.match(parseEmbed('https://www.linkedin.com/posts/leekwanmin_x-ugcPost-7254727236333821953-KmYW/').src, /urn:li:ugcPost:7254727236333821953$/);
  assert.match(parseEmbed('https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000002/').src, /urn:li:activity:7000000000000000002$/);
  const code = parseEmbed('<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7000000000000000001?collapsed=1" height="670" width="504" title="Embedded post"></iframe>');
  assert.equal(code.height, '670');
  assert.match(code.src, /urn:li:share:7000000000000000001/);
  assert.ok(parseEmbed('https://www.linkedin.com/in/someone/').error, 'profile links have no post id');
  assert.equal(parseEmbed('https://vimeo.com/123456').src, 'https://player.vimeo.com/video/123456');
  assert.ok(parseEmbed('http://example.com').error);
  assert.ok(parseEmbed('javascript:alert(1)').error);
  assert.ok(parseEmbed('not a url').error);
  assert.match(embedHtml(parseEmbed('https://www.google.com/maps/embed?pb=x"onload="x')), /src="https:\/\/www\.google\.com\/maps\/embed\?pb=x%22onload=%22x"/);
});

const roundTrip = (src, edit) => {
  const { html, map } = buildCanvas(src, ctx);
  const tree = edit(html, map);
  return assembleBody(src, map, tree);
};

test('assemble: changed attribute is spliced in place, other attributes and line breaks kept', () => {
  const src = '<div class="a">\n  <img\n    src="{{ \'/images/a.jpg\' | relative_url }}"\n    alt="A &amp; B"\n    loading="lazy"\n  >\n</div>\n';
  const out = roundTrip(src, (html, map) => {
    const sidDiv = 0, sidImg = 1;
    return [{ s: sidDiv, tag: 'div', at: { class: 'a' }, ad: {}, ch: [{ s: sidImg, tag: 'img', at: {}, ad: { src: '/images/b.jpg', loading: null, title: 'New' } }] }];
  });
  assert.equal(out, '<div class="a">\n  <img\n    src="{{ \'/images/b.jpg\' | relative_url }}"\n    alt="A &amp; B" title="New"\n  >\n</div>\n');
});

test('assemble: text keeps entity style, escapes Liquid braces, encodes nbsp', () => {
  const src = '<p>Go &rarr; there</p>\n';
  const out = roundTrip(src, () => [{ s: 0, tag: 'p', at: {}, ad: {}, ch: ['Go → now {{ x }}  & done'] }]);
  assert.equal(out, '<p>Go &rarr; now &#123;{ x }} &nbsp;&amp; done</p>\n');
  assert.equal(encodeText('a<b>', new Map()), 'a&lt;b&gt;');
});

test('assemble: new blocks at root get blank lines; moved blocks keep kramdown separation', () => {
  const src = '## A\n\nText.\n\n<div>X</div>\n';
  const { html, map } = buildCanvas(src, ctx);
  const [h2, p, div] = [0, 1, 2];
  const out = assembleBody(src, map, [{ s: div, same: 1 }, { tag: 'section', at: { style: 'margin:0' }, ch: [{ tag: 'h2', at: {}, ch: ['New'] }] }, { s: h2, same: 1 }, { s: p, same: 1 }]);
  assert.equal(out, '<div>X</div>\n\n<section style="margin: 0;"><h2>New</h2></section>\n\n## A\n\nText.\n');
  assert.ok(html.includes('data-sid'));
});

test('assemble: raw "Edit code" node is written verbatim; markdown block edited becomes HTML with its id', () => {
  const src = '## Hello World\n\n{% for x in site.data.y %}{{ x }}{% endfor %}\n';
  const { map } = buildCanvas(src, ctx);
  const out = assembleBody(src, map, [{ s: 0, tag: 'h2', at: { id: 'hello-world' }, ad: {}, ch: ['Hello there'] }, { s: 1, raw: '{% for x in site.data.z %}{{ x }}{% endfor %}' }]);
  assert.equal(out, '<h2 id="hello-world">Hello there</h2>\n\n{% for x in site.data.z %}{{ x }}{% endfor %}\n');
});

test('gate refuses editor markup', () => {
  for (const bad of ['<p data-sid="3">x</p>', '<studio-liquid>', '<p contenteditable="true">', '<img src="data:image/png;base64,AAA">', '<div class="gjs-selected">']) assert.ok(gateErrors(bad).length, bad);
  assert.deepEqual(gateErrors('<p class="x" data-year="2027">ok</p>'), []);
  assert.equal(prettyStyle('color:red;margin:0 0 1px;background:url(a;b.png)'), 'color: red; margin: 0 0 1px; background: url(a;b.png);');
});

test('theme: reads top-level variables only (not inside @media)', () => {
  const css = '/* :root { --x: 1 } */\n:root {\n  --a: #fff;\n  --b: 1px solid var(--a);\n}\n@media (max-width: 9px) { :root { --a: #000; } }\nhtml.dark-mode { --c: red }\n';
  assert.deepEqual(varsFor(css, ':root'), [{ name: '--a', value: '#fff' }, { name: '--b', value: '1px solid var(--a)' }]);
  assert.deepEqual(varsFor(css, 'html.dark-mode'), [{ name: '--c', value: 'red' }]);
});

test('uploads: names slugified, folders contained, bad types refused, no overwrite', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-up-'));
  const site = { root, profile: { uploads: { image: 'images', video: 'videos', file: 'assets/files' } } };
  const r = assets.upload(site, { kind: 'image', name: 'Événement Photo (1).JPEG', dir: '../../etc/Events 2027' }, Buffer.from('x'));
  assert.equal(r.url, '/images/etc/events-2027/evenement-photo-1.jpg');
  assert.equal(assets.upload(site, { kind: 'image', name: 'Événement Photo (1).JPEG', dir: '../../etc/Events 2027' }, Buffer.from('y')).url, '/images/etc/events-2027/evenement-photo-1-2.jpg');
  assert.throws(() => assets.upload(site, { kind: 'image', name: 'x.heic' }, Buffer.from('x')), /HEIC/);
  assert.throws(() => assets.upload(site, { kind: 'image', name: 'x.exe' }, Buffer.from('x')), /can't be uploaded/);
  assert.throws(() => assets.upload(site, { kind: 'image', name: 'x.svg' }, Buffer.from('<svg onload="x()">')), /scripts/);
  assert.equal(assets.list(site, 'image').length, 2);
  fs.rmSync(root, { recursive: true });
});

test('git: status parsing, protected branches, bad names, no Claude identity', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-git-'));
  const g = (...a) => execFileSync('git', ['-C', dir, ...a]).toString();
  g('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(dir, 'a.md'), 'one\n');
  g('add', '.');
  g('-c', 'user.name=T', '-c', 'user.email=t@x', 'commit', '-qm', 'init');
  fs.writeFileSync(path.join(dir, 'a.md'), 'two\n');
  fs.writeFileSync(path.join(dir, 'new file.md'), 'n\n');
  const st = await git.status(dir);
  assert.equal(st.branch, 'main');
  assert.deepEqual(st.files.map((f) => [f.path, f.status]).sort(), [['a.md', 'modified'], ['new file.md', 'new']]);
  await assert.rejects(git.createBranch(dir, { name: 'bad name..x' }), /not a valid branch name/);
  await assert.rejects(git.createBranch(dir, { name: '--force' }), /not a valid branch name/);
  await assert.rejects(git.deleteBranch(dir, { name: 'main' }), /protected/);
  await assert.rejects(git.commit(dir, { message: '  ' }, { name: 'X', email: 'x@y' }), /short message/);
  await assert.rejects(git.discard(dir, { path: 'new file.md' }), /Confirm/);
  await assert.rejects(git.diff(dir, { path: '../outside' }), /outside the repository/);
  const r = await git.commit(dir, { message: 'Edit' }, { name: 'Manan Sethia', email: '1+manansethia@users.noreply.github.com' });
  assert.match(r.head, /^[0-9a-f]{40}$/);
  const log = g('log', '-1', '--format=%an|%B');
  assert.ok(!/claude|anthropic/i.test(log), 'commit must not carry Claude attribution');
  fs.rmSync(dir, { recursive: true });
});

test('inline styles keep their shorthands (no browser longhand explosion)', async () => {
  const { parseInlineStyle } = await import('../../public/js/types/index.js');
  assert.deepEqual(parseInlineStyle('border: 0; list-style:none; background:url("a;b.png") no-repeat; --My-Var: 1px; text-decoration: underline /* c */'),
    { border: '0', 'list-style': 'none', background: 'url("a;b.png") no-repeat', '--My-Var': '1px', 'text-decoration': 'underline' });
  assert.deepEqual(parseInlineStyle(''), {});
});

test('optimizer: body photos become AVIF with links updated; banner photos stay JPEG; nothing is redone', async () => {
  const sharp = (await import('sharp')).default;
  const { optimizeSite, MANIFEST } = await import('../../server/optimize.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-opt-'));
  const g = (...a) => execFileSync('git', ['-C', dir, ...a]);
  g('init', '-q', '-b', 'main');
  fs.mkdirSync(path.join(dir, 'images'));
  // A noisy photo (incompressible as PNG) so the optimizer has something to gain.
  const raw = Buffer.alloc(600 * 400 * 3).map(() => Math.floor(Math.random() * 256));
  const photo = await sharp(raw, { raw: { width: 600, height: 400, channels: 3 } }).png().toBuffer();
  fs.writeFileSync(path.join(dir, 'images/body photo.png'), photo);
  fs.writeFileSync(path.join(dir, 'images/banner.png'), photo);
  fs.writeFileSync(path.join(dir, 'images/icon.png'), photo);
  fs.mkdirSync(path.join(dir, '_includes'));
  fs.writeFileSync(path.join(dir, '_includes/head.html'), '<link rel="icon" type="image/png" href="/images/icon.png">\n');
  fs.writeFileSync(path.join(dir, 'page.md'), '---\nhero_image: "/images/banner.png"\n---\n<img src="{{ \'/images/body%20photo.png\' | relative_url }}">\n');
  g('add', '-A');
  const r = await optimizeSite(dir);
  const by = Object.fromEntries(r.results.map((x) => [x.rel, x]));
  // Whichever is smaller wins for page photos; front-matter (banner) images may become JPEG, never AVIF.
  const body = by['images/body photo.png'].to;
  assert.ok(['images/body photo.avif', 'images/body photo.jpg'].includes(body), body);
  assert.equal(by['images/banner.png'].to, 'images/banner.jpg');
  assert.ok(!by['images/icon.png'].renamed, 'icons named in <head> keep their format and name');
  const page = fs.readFileSync(path.join(dir, 'page.md'), 'utf8');
  assert.ok(page.includes(`/${encodeURI(body)}`), page);
  assert.match(page, /hero_image: "\/images\/banner\.jpg"/);
  assert.ok(!fs.existsSync(path.join(dir, 'images/banner.png')));
  assert.ok(fs.existsSync(path.join(dir, MANIFEST)));
  g('add', '-A');
  const again = await optimizeSite(dir);
  assert.equal(again.changed, 0, 'a second run must not touch optimized files');
  fs.rmSync(dir, { recursive: true });
});

test('publish merges a change someone else pushed meanwhile; incoming lists what GitHub has', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pub-'));
  const sh = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=T', '-c', 'user.email=t@x', ...a]).toString();
  sh(base, 'init', '-q', '--bare', '-b', 'main', 'remote.git');
  const remote = path.join(base, 'remote.git');
  for (const who of ['a', 'b']) execFileSync('git', ['clone', '-q', remote, path.join(base, who)]);
  const A = path.join(base, 'a'), B = path.join(base, 'b');
  fs.writeFileSync(path.join(A, 'page.md'), 'one\ntwo\nthree\n');
  sh(A, 'add', '.'); sh(A, 'commit', '-qm', 'init'); sh(A, 'push', '-q', '-u', 'origin', 'main');
  sh(B, 'pull', '-q', 'origin', 'main'); sh(B, 'branch', '-q', '--set-upstream-to=origin/main', 'main');
  // A publishes a change to line 1; B, still on the old version, edits line 3.
  fs.writeFileSync(path.join(A, 'page.md'), 'ONE\ntwo\nthree\n'); sh(A, 'commit', '-qam', 'A edit'); sh(A, 'push', '-q');
  fs.writeFileSync(path.join(B, 'page.md'), 'one\ntwo\nTHREE\n'); sh(B, 'commit', '-qam', 'B edit');
  await git.fetch(B);
  const inc = await git.incoming(B);
  assert.equal(inc.behind, 1);
  assert.deepEqual(inc.files, [{ status: 'modified', path: 'page.md' }]);
  const r = await git.publish(B, {});
  assert.equal(r.ok, true);
  assert.equal(r.merged, 1);
  assert.equal(sh(remote, 'show', 'main:page.md'), 'ONE\ntwo\nTHREE\n', 'both edits reach GitHub');
  fs.rmSync(base, { recursive: true });
});

test('mirror page: /news/ is rewritten from /events/ on save and hidden from the page list', async () => {
  const { SiteContext } = await import('../../server/site.js');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-mirror-'));
  process.env.SITE_STUDIO_DATA = path.join(root, '.appdata'); // drafts of this test site stay in the temp folder
  fs.writeFileSync(path.join(root, '_config.yml'), 'title: T\ninclude: ["_pages"]\n');
  fs.mkdirSync(path.join(root, '_pages'));
  fs.writeFileSync(path.join(root, '_pages/events.md'), '---\ntitle: "Events"\npermalink: /events/\n---\n\n## Events\n\nHello.\n');
  fs.writeFileSync(path.join(root, '_pages/news.md'), '---\ntitle: old\npermalink: /news/\n---\nredirect\n');
  const sc = new SiteContext({ id: 't', root, collections: [], parts: [], mirrors: [{ from: '_pages/events.md', to: '_pages/news.md', front: { permalink: '/news/', canonical_url: '/events/' } }] });
  const pages = sc.pages();
  assert.ok(!pages.some((p) => p.path === '_pages/news.md'));
  assert.deepEqual(pages.find((p) => p.path === '_pages/events.md').alsoAt, ['/news/']);
  const news = fs.readFileSync(path.join(root, '_pages/news.md'), 'utf8');
  assert.match(news, /permalink: \/news\//);
  assert.match(news, /canonical_url: "?\/events\/"?/);
  assert.ok(news.endsWith('\n## Events\n\nHello.\n'));
  fs.rmSync(root, { recursive: true });
});
