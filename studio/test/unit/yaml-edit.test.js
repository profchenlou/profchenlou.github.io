import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setValue, replaceSeq, deleteKey, parseYaml } from '../../server/yaml-edit.js';
import { SITE_ROOTS } from '../helpers/sites.js';
import { lineDiff } from '../helpers/line-diff.js';

const site = SITE_ROOTS[0];
const read = (r, f) => fs.readFileSync(path.join(r, f), 'utf8');
// A large real-world publications file kept as a fixture.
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
  const src = read(site, '_data/team.yml');
  const items = parseYaml(src);
  const out = replaceSeq(src, [], [...items, { group: 'Ph.D.', name: 'Dr. New Person', years: '2026' }], items.map((_, i) => i));
  assert.equal(lineDiff(src, out).removed.length, 0);
  assert.match(out, /name: ("Dr\. New Person"|Dr\. New Person)\n/);
});

test('navigation children add/rename', () => {
  const src = read(site, '_data/navigation.yml');
  const nav = parseYaml(src);
  const next = structuredClone(nav.main);
  next[0].title = 'Curriculum Vitae';
  (next[1].children ||= []).push({ title: 'New child', url: '/research/#new' });
  const out = replaceSeq(src, ['main'], next, next.map((_, i) => i));
  assert.deepEqual(parseYaml(out).main, next);
});

test('setValue keeps quoting and touches one line', () => {
  const src = read(site, '_data/author.yml');
  const out = setValue(src, ['role'], 'Associate "Professor"');
  assert.equal(parseYaml(out).role, 'Associate "Professor"');
  const d = lineDiff(src, out);
  assert.equal(d.removed.length, 1);
  assert.equal(d.added.length, 1);
  const added = setValue(src, ['github'], 'https://github.com/x');
  assert.equal(parseYaml(added).github, 'https://github.com/x');
  assert.equal(lineDiff(src, added).removed.length, 0);
  assert.equal(parseYaml(deleteKey(added, ['github'])).github, undefined);
});

test('front matter style edits', () => {
  const fm = 'layout: page\ntitle: "Events & News"\npermalink: /events/\nhero_crop: "center 30%"\n';
  assert.equal(setValue(fm, ['title'], 'Events'), 'layout: page\ntitle: "Events"\npermalink: /events/\nhero_crop: "center 30%"\n');
  assert.equal(parseYaml(setValue(fm, ['hero_subtitle'], 'Line one\nLine two')).hero_subtitle, 'Line one\nLine two');
  assert.equal(parseYaml(setValue(fm, ['hero_crop'], "it's 50%")).hero_crop, "it's 50%");
});

test('flat map data file (author)', () => {
  const src = read(site, '_data/author.yml');
  const out = setValue(src, ['email'], 'x@example.org');
  assert.equal(parseYaml(out).email, 'x@example.org');
  assert.equal(out.split('\n')[0], src.split('\n')[0]);
});
