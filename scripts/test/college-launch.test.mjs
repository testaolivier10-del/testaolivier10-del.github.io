/* Biochemistry, Microbiology, Cell and Molecular Biology: live, listed everywhere, and on sale
   (docs/college-bio-courses.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { byKey, isOpen } from '../lib/courses.mjs';
import { premiumData } from '../lib/premium-data.mjs';
import { premiumCourse } from '../vault/rules.mjs';

for (const [key, chapters, topics] of [['biochemistry', 18, 99], ['microbiology', 14, 77], ['cellbiology', 16, 88]]) {
  test(`${key}: every chapter published, live, linked from the site's lists, out of the sitemap`, () => {
    assert.equal(byKey(key).status, 'live'); assert.equal(isOpen(byKey(key)), true); assert.equal(byKey(key).paid, true);
    assert.equal(JSON.parse(readFileSync(`${key}/data/published.json`, 'utf8')).chapters.length, chapters);
    assert.equal(JSON.parse(readFileSync(`${key}/assets/notes-index.json`, 'utf8')).length, topics);
    for (const f of ['index.html', '404.html', 'search.html', 'llms.txt']) assert.match(readFileSync(f, 'utf8'), new RegExp(`["'/]${key}/`), `${f} links the course`);
    assert.doesNotMatch(readFileSync('sitemap.xml', 'utf8'), new RegExp(`levlprep\\.com/${key}/`));
  });
  test(`${key}: on sale, the free chapters match, and later lessons are vaulted`, async () => {
    const { FREE_CHAPTERS } = await import(`../lib/${key}-build.mjs`);
    const P = premiumData().COURSES[key];
    assert.equal(P.onSale, undefined, 'on sale since 2026-12-27');
    assert.deepEqual([...P.freeChapters], FREE_CHAPTERS);
    assert.deepEqual([...P.passes].map((p) => p.id), [`${key}-semester`, `${key}-year`]);
    const page = '<script type="application/json" id="x-page-data">{"topic":"t","free":false}</script>';
    // A lesson behind a pass nobody can buy would be out of reach for everyone.
    assert.equal(premiumCourse(`${key}/lessons/t.html`, page), P.onSale === false ? null : key);
    assert.equal(premiumCourse('genetics/lessons/t.html', page), 'genetics', 'a course on sale is still vaulted');
  });
}
