import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { splitFrontMatter, joinFile } from '../../server/segment.js';
import { buildCanvas } from '../../server/canvas-html.js';
import { assembleBody, gateErrors } from '../../server/assemble.js';
import { createMarkdown } from '../../server/render.js';
import { SITE_ROOTS, sitePages, siteIncludes } from '../helpers/sites.js';
import { canvasTree } from '../helpers/fake-editor.js';

const md = createMarkdown();
// Like real Liquid, captured text prints nothing where it is captured.
const ctx = { md, renderLiquid: (t) => t.replace(/\{%-?\s*capture\b[\s\S]*?\bendcapture\s*-?%\}/g, '').replace(/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/g, ''), site: { baseurl: '' } };

for (const root of SITE_ROOTS) {
  // head.html is a <head> fragment (Liquid inside <title>); it is not offered for editing, so it is not round-tripped.
  for (const file of [...sitePages(root), ...siteIncludes(root)].filter((f) => !f.replace(/\\/g, '/').endsWith('_includes/head.html'))) {
    const name = path.relative(path.dirname(root), file);
    test(`round-trip ${name}`, () => {
      const text = fs.readFileSync(file, 'utf8');
      const split = splitFrontMatter(text);
      const { html, map } = buildCanvas(split.body, ctx);
      const noop = assembleBody(split.body, map, canvasTree(html, map));
      assert.equal(joinFile(split, noop), text, 'no-op save must be byte-identical');
      const deep = assembleBody(split.body, map, canvasTree(html, map, { deep: true }));
      assert.equal(deep, split.body, 're-emitting every element must reproduce the source');
      if (map.sids.length) assert.ok(gateErrors(html).length > 0, 'canvas html carries sids, so the gate would catch a leak');
      assert.deepEqual(gateErrors(noop), [], 'saved text is clean');
    });
  }
}
