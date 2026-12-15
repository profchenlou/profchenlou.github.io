// Regression tests for the final integration: dates and translations rendered the way the website
// renders them, the research record kept apart from OpenAlex figures, theme defaults, content checks,
// credential redaction, and the two-person Git workflow (in temporary repositories only).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createEngine, createMarkdown, loadSite } from '../../server/render.js';
import { checkItem, checkCollection, checkFiles } from '../../server/validate.js';
import { safeJoin } from '../../server/http.js';
import * as theme from '../../server/theme.js';
import * as git from '../../server/git.js';
import { SITE_ROOTS } from '../helpers/sites.js';

const ROOT = SITE_ROOTS[0];
const md = createMarkdown();
const engine = createEngine({ root: ROOT, config: {} }, md);
const render = (tpl, vars = {}) => engine.parseAndRenderSync(tpl, vars);
const yr = (v, extra = '') => render(`{% include year-range.html v=v${extra} %}`, { v }).trim();

test('year ranges: compact English academic years, full Chinese years, long dates break only at the dash', () => {
  assert.equal(yr('2024 - 2026'), '<span class="date-range">2024–26</span>');
  assert.equal(yr('2023 - 2025 (IGP)'), '<span class="date-range">2023–25</span> (IGP)');
  assert.equal(yr('2025 - present'), '<span class="date-range">2025–present</span>');
  assert.equal(yr('1998 - 2002'), '<span class="date-range">1998–2002</span>', 'no abbreviation across centuries');
  assert.equal(yr('2026'), '<span class="date-range">2026</span>');
  assert.equal(yr('2022 – 2023', ' full=true'), '<span class="date-range">2022–2023</span>', 'Chinese keeps both years');
  assert.equal(yr('1 March 2026 - 29 February 2028'), '<span class="date-range date-range--long"><span class="date-range__side">1 March 2026</span> – <span class="date-range__side">29 February 2028</span></span>');
});

test('translations: Chinese shown when present, English shown plainly (never a marker) when absent', () => {
  const both = render('{% include t.html en=a zh=b %}', { a: 'Courses', b: '课程' });
  assert.equal(both, '<span class="t-en" lang="en">Courses</span><span class="t-zh" lang="zh-Hans" hidden>课程</span>');
  for (const zh of [undefined, null, '']) {
    const one = render('{% include t.html en=a zh=b %}', { a: 'ResearchGate', b: zh });
    assert.equal(one, '<span class="t-fallback" lang="en">ResearchGate</span>');
  }
  const site = loadSite(ROOT);
  const visible = JSON.stringify(site.data);
  assert.ok(!/<<|>>|«|»|undefined|\[missing/.test(visible.replace(/\\u003c/g, '<')), 'no placeholder markers in the site data');
});

test('research record: shown from research_record.yml, separate from the OpenAlex figures in metrics.yml', () => {
  const site = loadSite(ROOT);
  const cards = site.data.research_record.cards;
  assert.deepEqual(cards.map((c) => c.value), ['14,975', '33', 'Top 2%', 'Ranked #1']);
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length, 'stable, unique identifiers');
  assert.equal(site.data.metrics.source, 'OpenAlex');
  assert.notEqual(String(site.data.metrics.cited_by), cards[0].value.replace(/,/g, ''), 'OpenAlex count is a different figure');
  const research = fs.readFileSync(path.join(ROOT, '_pages/research.md'), 'utf8');
  assert.match(research, /site\.data\.research_record\.cards/);
  assert.ok(!/site\.data\.metrics/.test(research), 'the cards never read metrics.yml');
  const out = render(research.split('---').slice(2).join('---').split('<p class="research-source">')[0], { site: { data: site.data } });
  assert.equal((out.match(/research-record__card/g) || []).length, 4);
  assert.match(out, /<strong class="research-record__value">14,975<\/strong>/);
});

test('theme: Roboto first, approved palette is the default and no override is active', () => {
  assert.equal(theme.FONTS[0], 'Roboto');
  assert.ok(!theme.FONTS.includes('Plus Jakarta Sans'), 'the retired font is not offered');
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/main.css'), 'utf8');
  const light = Object.fromEntries(theme.varsFor(css, ':root').map((v) => [v.name, v.value]));
  const dark = Object.fromEntries(theme.varsFor(css, ':root[data-theme="dark"]').map((v) => [v.name, v.value]));
  assert.deepEqual([light['--color-accent'], light['--color-accent-hover'], light['--color-accent-fill']].map((s) => s.toLowerCase()), ['#19254d', '#101b38', '#34466d']);
  assert.deepEqual([dark['--color-accent'], dark['--color-accent-hover'], dark['--color-accent-fill']].map((s) => s.toLowerCase()), ['#b4c3e7', '#dce5fa', '#94a9d4']);
  assert.equal(light['--max-width'], '1440px');
  assert.equal(light['--header-max-width'], '1660px');
  assert.equal(light['--sidebar-width'], '224px');
  const site = loadSite(ROOT);
  const active = site.data.theme.palettes?.[site.data.theme.active_palette];
  assert.ok(!active || !Object.keys(active.vars || {}).length, 'theme.yml changes nothing: the approved design is what is shown');
});

test('content checks: blocking problems vs advice; Chinese gaps and retained English never block', () => {
  const col = { fields: [{ key: 'title', label: 'Title', required: true }, { key: 'title_zh', label: 'Title (中文)' }, { key: 'url', label: 'Link', type: 'url' }, { key: 'doi', label: 'DOI' }, { key: 'year', label: 'Year' }, { key: 'years', label: 'Years' }] };
  assert.deepEqual(checkItem(col, { title: 'ResearchGate', title_zh: 'ResearchGate', url: 'https://x.org', doi: '10.1080/00913367.2019.1640000', year: '2026', years: '2024 - 2026' }), []);
  assert.deepEqual(checkItem(col, { title: 'No Chinese yet' }), [], 'a missing translation is not a problem');
  const bad = checkItem(col, { title: '', url: 'www.x.org', doi: 'doi 12', year: '26', years: '2026 - 2024' });
  assert.deepEqual(bad.map((p) => p.level), ['error', 'warning', 'warning', 'warning', 'warning']);
  const dup = checkCollection({ fields: [] }, [{ id: 'a' }, { id: 'a' }]);
  assert.equal(dup[0].message, 'The identifier "a" is used twice');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-check-'));
  fs.mkdirSync(path.join(tmp, '_data'));
  fs.writeFileSync(path.join(tmp, '_data/x.yml'), 'a: [1, 2\n');
  fs.writeFileSync(path.join(tmp, 'p.md'), '---\ntitle: T\n---\n<p data-gjs-type="text">x</p>\n');
  const site = { root: tmp, read: (rel) => fs.readFileSync(path.join(tmp, rel), 'utf8'), profile: { collections: [] } };
  const res = checkFiles(site, [{ path: '_data/x.yml', status: 'modified' }, { path: 'p.md', status: 'modified' }]);
  assert.deepEqual(res.map((r) => [r.level, r.file]), [['error', '_data/x.yml'], ['error', 'p.md']]);
  fs.rmSync(tmp, { recursive: true });
});

test('file access: requests cannot leave the site folder', () => {
  const root = path.resolve(os.tmpdir(), 'site-root');
  for (const bad of ['../secret', '..%2f..%2fetc', '%2e%2e/x', 'a/../../x', 'x%00.png']) assert.equal(safeJoin(root, bad) === null || safeJoin(root, bad).startsWith(root + path.sep), true, bad);
  assert.equal(safeJoin(root, 'x%00.png'), null);
  assert.equal(safeJoin(root, 'images/a.jpg'), path.join(root, 'images', 'a.jpg'));
});

test('credentials never reach messages: URLs, headers and tokens are redacted', () => {
  const tok = 'ghp_' + 'A'.repeat(36);
  const fine = 'github_pat_' + 'B'.repeat(40);
  const s = git.redact(`fatal: unable to access 'https://user:${tok}@github.com/x.git': 403\nAUTHORIZATION: basic eHl6\n${fine}`);
  assert.ok(!s.includes(tok) && !s.includes(fine) && !s.includes('eHl6'), s);
  assert.equal(git.problem("remote: Invalid username or token.\nfatal: Authentication failed for 'https://github.com/x'"), 'auth');
  assert.equal(git.problem(' ! [rejected]        main -> main (fetch first)'), 'rejected');
  assert.equal(git.problem('fatal: unable to access: Could not resolve host: github.com'), 'offline');
  const env = git.authEnv(tok);
  assert.ok(!Object.keys(env).some((k) => k.includes(tok)), 'token travels in the environment, not in arguments');
});

// --- two people, one GitHub repository (a temporary bare repository stands in for GitHub) ---------
function twoUsers() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-two-'));
  const sh = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=T', '-c', 'user.email=t@x', ...a]).toString();
  sh(base, 'init', '-q', '--bare', '-b', 'main', 'remote.git');
  const remote = path.join(base, 'remote.git');
  const M = path.join(base, 'manan'), P = path.join(base, 'prof');
  execFileSync('git', ['clone', '-q', remote, M]);
  fs.mkdirSync(path.join(M, '_data'));
  fs.writeFileSync(path.join(M, '_data/news.yml'), '- title: one\n- title: two\n- title: three\n');
  fs.writeFileSync(path.join(M, 'index.md'), 'Biography line one.\nline two\n');
  sh(M, 'add', '.'); sh(M, 'commit', '-qm', 'init'); sh(M, 'push', '-q', '-u', 'origin', 'main');
  execFileSync('git', ['clone', '-q', remote, P]);
  for (const d of [M, P]) { sh(d, 'config', 'user.name', path.basename(d)); sh(d, 'config', 'user.email', `${path.basename(d)}@example.invalid`); }
  return { base, remote, M, P, sh, done: () => fs.rmSync(base, { recursive: true, force: true }) };
}

test('scenario A + B: a clean copy gets the other person\'s publish; unrelated local edits and remote edits are both kept', async () => {
  const { M, P, remote, sh, done } = twoUsers();
  try {
    fs.writeFileSync(path.join(M, '_data/news.yml'), '- title: ONE (research change)\n- title: two\n- title: three\n');
    await git.commit(M, { message: 'Research change', paths: ['_data/news.yml'] });
    await git.publish(M, {});
    // A: the professor's clean copy.
    await git.fetch(P);
    assert.equal((await git.status(P)).behind, 1);
    const pulled = await git.pull(P, {});
    assert.equal(pulled.ok, true);
    assert.match(fs.readFileSync(path.join(P, '_data/news.yml'), 'utf8'), /research change/);
    // B: she edits her biography (not yet saved as a version) while Manan publishes again.
    fs.writeFileSync(path.join(P, 'index.md'), 'Biography line one, edited by the professor.\nline two\n');
    fs.writeFileSync(path.join(M, '_data/news.yml'), '- title: ONE (research change)\n- title: two\n- title: THREE\n');
    await git.commit(M, { message: 'Another research change', paths: ['_data/news.yml'] });
    await git.publish(M, {});
    await git.fetch(P);
    const r = await git.pull(P, {}); // --autostash keeps the unsaved biography edit
    assert.equal(r.ok, true);
    assert.match(fs.readFileSync(path.join(P, 'index.md'), 'utf8'), /edited by the professor/);
    assert.match(fs.readFileSync(path.join(P, '_data/news.yml'), 'utf8'), /THREE/);
    await git.commit(P, { message: 'Biography', paths: ['index.md'] });
    await git.publish(P, {});
    assert.match(sh(remote, 'show', 'main:index.md'), /edited by the professor/);
    assert.match(sh(remote, 'show', 'main:_data/news.yml'), /THREE/);
  } finally { done(); }
});

test('scenario C: both edit the same record, publishing stops with a conflict and overwrites nobody', async () => {
  const { M, P, remote, sh, done } = twoUsers();
  try {
    fs.writeFileSync(path.join(M, '_data/news.yml'), '- title: one (Manan)\n- title: two\n- title: three\n');
    await git.commit(M, { message: 'M', paths: ['_data/news.yml'] });
    await git.publish(M, {});
    fs.writeFileSync(path.join(P, '_data/news.yml'), '- title: one (Prof)\n- title: two\n- title: three\n');
    await git.commit(P, { message: 'P', paths: ['_data/news.yml'] });
    const r = await git.publish(P, {});
    assert.equal(r.ok, false);
    assert.deepEqual(r.conflicts, ['_data/news.yml']);
    assert.match(sh(remote, 'show', 'main:_data/news.yml'), /one \(Manan\)/, 'GitHub still has Manan\'s version');
    assert.ok((await git.status(P)).merging, 'the professor is asked to choose; her version is in the merge');
    await git.mergeAbort(P);
    assert.match(fs.readFileSync(path.join(P, '_data/news.yml'), 'utf8'), /one \(Prof\)/, 'cancelling restores her version');
  } finally { done(); }
});

test('scenario F + G: a failed push keeps the saved version; the retry sends it once; a race is merged', async () => {
  const { M, P, remote, sh, done } = twoUsers();
  try {
    fs.writeFileSync(path.join(P, 'index.md'), 'Biography line one.\nline two, changed\n');
    await git.commit(P, { message: 'Prof edit', paths: ['index.md'] });
    // F: GitHub unreachable for this push.
    sh(P, 'remote', 'set-url', 'origin', path.join(path.dirname(remote), 'missing.git'));
    await assert.rejects(git.publish(P, {}));
    const st = await git.status(P);
    assert.equal(st.clean, true);
    assert.equal(st.ahead, 1, 'the version is still here, waiting to be sent');
    sh(P, 'remote', 'set-url', 'origin', remote);
    // G: Manan publishes in between; the retry merges and sends exactly one new version of hers.
    fs.writeFileSync(path.join(M, '_data/news.yml'), '- title: one\n- title: two (M)\n- title: three\n');
    await git.commit(M, { message: 'M race', paths: ['_data/news.yml'] });
    await git.publish(M, {});
    const r = await git.publish(P, {});
    assert.equal(r.ok, true);
    const subjects = sh(remote, 'log', '--format=%s', 'main').trim().split('\n');
    assert.equal(subjects.filter((s) => s === 'Prof edit').length, 1, 'no duplicate commit');
    assert.match(sh(remote, 'show', 'main:_data/news.yml'), /two \(M\)/);
    assert.match(sh(remote, 'show', 'main:index.md'), /changed/);
  } finally { done(); }
});

test('publishing only commits the chosen files; an empty choice is refused', async () => {
  const { P, done } = twoUsers();
  try {
    fs.writeFileSync(path.join(P, 'index.md'), 'content change\n');
    fs.writeFileSync(path.join(P, 'debug-script.js'), 'console.log(1)\n');
    await assert.rejects(git.commit(P, { message: 'x', paths: [] }), /Choose at least one/);
    const counts = await git.numstat(P);
    assert.deepEqual(counts['index.md'], { added: 1, removed: 2 });
    await git.commit(P, { message: 'Only content', paths: ['index.md'] });
    const st = await git.status(P);
    assert.deepEqual(st.files.map((f) => f.path), ['debug-script.js'], 'the unrelated file stays unpublished');
    await assert.rejects(git.commit(P, { message: 'x', paths: ['../outside.txt'] }), /outside the repository/);
  } finally { done(); }
});

test('GitHub sign-in: an expired token is reported as expired, not as offline', async () => {
  const gh = await import('../../server/github.js');
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ message: 'Bad credentials' }), { status: 401 });
  try {
    gh._test.setState({ token: 'x'.repeat(40), user: { login: 'someone', id: 1 }, source: 'token' });
    gh._test.perms.clear();
    const s = await gh.status('profchenlou/profchenlou.github.io');
    assert.equal(s.signedIn, true);
    assert.equal(s.problem, 'expired');
    await assert.rejects(gh.requirePush('profchenlou/profchenlou.github.io'), (e) => e.code === 'signin' && !/x{40}/.test(e.message));
    globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
    gh._test.perms.clear();
    assert.equal((await gh.status('profchenlou/profchenlou.github.io')).problem, 'offline');
  } finally { globalThis.fetch = realFetch; gh._test.setState({ token: null, user: null, source: null }); }
});

test('with publishing switched on, editing and saving still work without a GitHub sign-in; publishing does not', async () => {
  const gh = await import('../../server/github.js');
  const { handleApi } = await import('../../server/api.js');
  gh.configure({ allowPublish: true });
  gh._test.setState({ token: null, user: null, source: null });
  const call = async (name, body = {}) => {
    const cleared = [];
    const site = { exists: () => true, root: os.tmpdir(), profile: { repo: 'o/r', collections: [] }, clearDraft: (p) => cleared.push(p) };
    const req = Object.assign((async function* () { yield Buffer.from(JSON.stringify(body)); })(), { method: 'POST', headers: {} });
    let status = 0, out = '';
    const res = { writeHead: (s) => { status = s; }, end: (b) => { out = b; } };
    await handleApi(site, req, res, new URL(`http://127.0.0.1/__studio/api/${name}`));
    return { status, body: JSON.parse(out || '{}'), cleared };
  };
  const local = await call('page/discard-draft', { path: 'index.md' });
  assert.equal(local.status, 200);
  assert.deepEqual(local.cleared, ['index.md']);
  const pub = await call('git/publish');
  assert.equal(pub.status, 401);
  assert.equal(pub.body.code, 'signin');
  gh.configure({ allowPublish: false });
});
