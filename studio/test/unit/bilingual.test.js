import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isBlank, pairHtml, oneHtml } from '../../public/js/bilingual.js';
import { findText, norm } from '../../public/js/panels/inline.js';
import { buildCanvas } from '../../server/canvas-html.js';
import { createEngine, createMarkdown } from '../../server/render.js';
import { checkFiles } from '../../server/validate.js';

test('text pairs: blank detection and markup', () => {
  for (const x of ['', ' &nbsp;<br>', '<strong> </strong>', '\u200b']) assert.ok(isBlank(x), JSON.stringify(x));
  for (const x of ['a', '中', '<img src="/a.png">', '<studio-liquid></studio-liquid>']) assert.ok(!isBlank(x), x);
  assert.match(pairHtml('A', '甲'), /^<span class="t-en" lang="en">A<\/span><span class="t-zh" lang="zh-Hans" hidden>甲<\/span>$/);
  assert.match(oneHtml('甲', true), /class="t-fallback" lang="zh-Hans"/);
});

test('text on the page is matched to the field that holds it, per language', () => {
  const data = { main: [{ title: 'CV', title_zh: '简历', url: '/cv/' }, { title: 'Research', children: [{ title: 'Research  record', title_zh: '研究记录' }] }], word: { en: 'Menu', zh: '菜单' } };
  assert.deepEqual(findText(data, ' Research record ', false).map((f) => f.path), [['main', 1, 'children', 0, 'title']]);
  assert.deepEqual(findText(data, '简历', true), [{ path: ['main', 0, 'title_zh'], key: 'title_zh' }]);
  assert.deepEqual(findText(data, '菜单', true).map((f) => f.path), [['word', 'zh']]);
  assert.deepEqual(findText(data, '简历', false), [], 'never writes Chinese into an English field');
  assert.deepEqual(findText(data, '', false), []);
  assert.equal(norm(' a \n b '), 'a b');
});

test('captures inside a loop are not replayed before later blocks', async () => {
  const site = { config: {}, data: { rows: [{ y: '2024' }] }, baseurl: '', root: os.tmpdir() };
  const md = createMarkdown();
  const engine = createEngine(site, md);
  const ctx = { md, site, renderLiquid: (t) => engine.parseAndRenderSync(t, { site: { data: site.data } }) };
  const body = '{% capture top %}T{% endcapture %}\n<ul>{% for e in site.data.rows %}{% capture yr %}{{ e.y }}{% endcapture %}<li>{{ yr }}</li>{% endfor %}</ul>\n<ol>{% for e in site.data.rows %}<li>{{ top }}{{ e.y }}</li>{% endfor %}</ol>';
  const { html } = buildCanvas(body, ctx);
  assert.doesNotMatch(html, /studio-liquid-error|not closed/);
  assert.match(html, /T2024/);
});

test('publishing is on unless config.json turns it off; a forgotten placeholder is reported', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-cfg-'));
  const file = path.join(dir, 'config.json');
  const before = process.env.SITE_STUDIO_CONFIG;
  process.env.SITE_STUDIO_CONFIG = file;
  try {
    const { loadConfig } = await import('../../server/config.js');
    for (const [cfg, on] of [[{}, true], [{ allowPublish: true }, true], [{ allowPublish: false }, false]]) {
      fs.writeFileSync(file, JSON.stringify(cfg));
      assert.equal(loadConfig().allowPublish, on, JSON.stringify(cfg));
    }
  } finally { if (before == null) delete process.env.SITE_STUDIO_CONFIG; else process.env.SITE_STUDIO_CONFIG = before; }
  fs.writeFileSync(path.join(dir, 'a.md'), '<img src="{{ \'/images/placeholder.svg\' | relative_url }}" alt="">\n');
  const out = checkFiles({ root: dir, profile: { collections: [] }, read: (f) => fs.readFileSync(path.join(dir, f), 'utf8'), exists: () => true }, [{ path: 'a.md', status: 'modified' }]);
  assert.ok(out.some((p) => p.level === 'warning' && /placeholder/.test(p.message)), JSON.stringify(out));
  fs.rmSync(dir, { recursive: true });
});
