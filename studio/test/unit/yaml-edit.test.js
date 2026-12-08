import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setValue, replaceSeq, deleteKey, parseYaml } from '../../server/yaml-edit.js';
import { SITE_ROOTS } from '../helpers/sites.js';
import { lineDiff } from '../helpers/line-diff.js';

const hail = SITE_ROOTS.find((r) => r.endsWith('hail'));
const kml = SITE_ROOTS.find((r) => r.endsWith('profkwanminlee.github.io'));
const read = (r, f) => fs.readFileSync(path.join(r, f), 'utf8');
// HAIL's publications moved to a plain page; the old data file stays as a large real-world fixture.
const FIXTURES = path.join(import.meta.dirname, '..', 'fixtures');

test('edit one folded abstract: only that entry changes', () => {
  const src = read(FIXTURES, 'publications.yml');
  const items = parseYaml(src);
  const next = items.map((x) => ({ ...x }));
  next[2].abstract = 'A new abstract with "quotes", a colon: and Korean 한국어.';
  const out = replaceSeq(src, [], next, next.map((_, i) => i));
  assert.deepEqual(parseYaml(out), next);
  const d = lineDiff(src, out);
  assert.ok(d.removed.length <= 12 && d.added.length <= 12, `diff too large: -${d.removed.length} +${d.added.length}`);
  assert.ok(d.added.some((l) => l.includes('한국어')));
});

test('add, delete, reorder publications keep other entries byte-identical', () => {
  const src = read(FIXTURES, 'publications.yml');
  const items = parseYaml(src);
  const origin = items.map((_, i) => i);
  const fresh = { title: 'New paper', meta: 'Lee, K. M. (2027). Journal.', year: '2027', abstract: '', url: '', themes: ['Human Robot Interaction'] };
  // add at top
  let out = replaceSeq(src, [], [fresh, ...items], [null, ...origin]);
  assert.equal(lineDiff(src, out).removed.length, 0);
  // delete #5
  out = replaceSeq(src, [], items.filter((_, i) => i !== 5), origin.filter((i) => i !== 5));
  assert.equal(lineDiff(src, out).added.length, 0);
  // swap 0 and 1
  const swapped = [items[1], items[0], ...items.slice(2)];
  out = replaceSeq(src, [], swapped, [1, 0, ...origin.slice(2)]);
  assert.deepEqual(parseYaml(out), swapped);
  const d = lineDiff(src, out);
  assert.equal(d.added.length, d.removed.length);
});

test('spaced lists keep their blank lines', () => {
  const src = read(hail, '_data/alumni.yml');
  const items = parseYaml(src);
  const out = replaceSeq(src, [], [...items, { name: 'Dr. New Person', role: 'Alumna', image: '/images/people/new.jpg' }], items.map((_, i) => i));
  assert.equal(lineDiff(src, out).removed.length, 0);
  assert.match(out, /\n\n- name: "Dr\. New Person"\n/);
});

test('navigation children add/rename', () => {
  const src = read(hail, '_data/navigation.yml');
  const nav = parseYaml(src);
  const next = structuredClone(nav.main);
  next[0].title = 'About HAIL';
  (next[1].children ||= []).push({ title: 'New child', url: '/research/#new' });
  const out = replaceSeq(src, ['main'], next, next.map((_, i) => i));
  assert.deepEqual(parseYaml(out).main, next);
});

test('setValue keeps quoting and touches one line', () => {
  const src = read(kml, '_config.yml');
  const out = setValue(src, ['author', 'title'], 'Endowed Chair "Professor"');
  assert.equal(parseYaml(out).author.title, 'Endowed Chair "Professor"');
  const d = lineDiff(src, out);
  assert.equal(d.removed.length, 1);
  assert.equal(d.added.length, 1);
  const added = setValue(src, ['author', 'github'], 'https://github.com/x');
  assert.equal(parseYaml(added).author.github, 'https://github.com/x');
  assert.equal(lineDiff(src, added).removed.length, 0);
  assert.equal(parseYaml(deleteKey(added, ['author', 'github'])).author.github, undefined);
});

test('front matter style edits', () => {
  const fm = 'layout: page\ntitle: "Events & News"\npermalink: /events/\nhero_crop: "center 30%"\n';
  assert.equal(setValue(fm, ['title'], 'Events'), 'layout: page\ntitle: "Events"\npermalink: /events/\nhero_crop: "center 30%"\n');
  assert.equal(parseYaml(setValue(fm, ['hero_subtitle'], 'Line one\nLine two')).hero_subtitle, 'Line one\nLine two');
  assert.equal(parseYaml(setValue(fm, ['hero_crop'], "it's 50%")).hero_crop, "it's 50%");
});

test('map collections (hero images)', () => {
  const src = read(kml, '_data/hero_images.yml');
  const out = setValue(src, ['awards'], 'awards-banner.jpg');
  assert.equal(parseYaml(out).awards, 'awards-banner.jpg');
  assert.ok(out.startsWith('# Hero images'));
});
