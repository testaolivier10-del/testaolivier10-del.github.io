/* The six college courses after Genetics: live, listed everywhere, and on sale
   (docs/college-bio-courses.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { byKey, isOpen } from '../lib/courses.mjs';
import { premiumData } from '../lib/premium-data.mjs';
import { premiumCourse } from '../vault/rules.mjs';

const HELD = new Set(JSON.parse(readFileSync('scripts/sitemap-hold.json', 'utf8')).hold);

for (const [key, chapters, topics] of [['biochemistry', 18, 99], ['microbiology', 14, 77], ['cellbiology', 16, 88],
  ['generalchemistry', 22, 120], ['collegephysics', 26, 127], ['evolution', 15, 83],
  ['generalbiology', 36, 182], ['biostatistics', 18, 110], ['humanphysiology', 22, 140], ['ecology', 19, 115], ['immunology', 20, 117],
  ['collegecalculus', 21, 140], ['intropsychology', 15, 130], ['sociology', 22, 144], ['developmentalpsychology', 20, 139], ['nutrition', 19, 151]]) {
  test(`${key}: every chapter published, live, linked from the site's lists, and in the sitemap unless held`, () => {
    assert.equal(byKey(key).status, 'live'); assert.equal(isOpen(byKey(key)), true); assert.equal(byKey(key).paid, true);
    assert.equal(JSON.parse(readFileSync(`${key}/data/published.json`, 'utf8')).chapters.length, chapters);
    assert.equal(JSON.parse(readFileSync(`${key}/assets/notes-index.json`, 'utf8')).length, topics);
    for (const f of ['index.html', '404.html', 'search.html', 'llms.txt']) assert.match(readFileSync(f, 'utf8'), new RegExp(`["'/]${key}/`), `${f} links the course`);
    // The three college biology courses joined the sitemap on 2026-12-28, on the owner's word; a course still listed
    // in scripts/sitemap-hold.json stays out of it (docs/site-health.md, 'New courses and the sitemap').
    const inSitemap = new RegExp(`levlprep\\.com/${key}/`), sitemap = readFileSync('sitemap.xml', 'utf8');
    if (HELD.has(key)) assert.doesNotMatch(sitemap, inSitemap); else assert.match(sitemap, inSitemap);
  });
  test(`${key}: on sale, the free chapters match, and later lessons are vaulted`, async () => {
    const { FREE_CHAPTERS } = await import(`../lib/${key}-build.mjs`);
    const P = premiumData().COURSES[key];
    assert.equal(P.onSale, ['generalbiology', 'biostatistics', 'humanphysiology', 'ecology', 'immunology', 'collegecalculus', 'intropsychology', 'sociology', 'developmentalpsychology', 'nutrition'].includes(key) ? false : undefined, 'on sale: biology since 2026-12-27, science since 2026-12-28');
    assert.deepEqual([...P.freeChapters], FREE_CHAPTERS);
    assert.deepEqual([...P.passes].map((p) => p.id), [`${key}-semester`, `${key}-year`]);
    const page = '<script type="application/json" id="x-page-data">{"topic":"t","free":false}</script>';
    // A lesson behind a pass nobody can buy would be out of reach for everyone.
    assert.equal(premiumCourse(`${key}/lessons/t.html`, page), P.onSale === false ? null : key);
    assert.equal(premiumCourse('genetics/lessons/t.html', page), 'genetics', 'a course on sale is still vaulted');
  });
}

test('every practice panel reads its own course: the curriculum it names is defined by a script on the page', () => {
  // The three college courses launched with the panel pointed at Genetics' data: no chapters, and ?topic= ignored.
  for (const dir of ['bio', 'chem', 'physics', 'calculus', 'calculus-bc', 'statistics', 'environmental-science', 'psychology',
    'precalculus', 'macroeconomics', 'microeconomics', 'human-geography', 'genetics', 'biochemistry', 'microbiology', 'cellbiology', 'generalchemistry', 'collegephysics', 'evolution', 'generalbiology', 'biostatistics', 'humanphysiology', 'ecology', 'immunology', 'collegecalculus', 'intropsychology', 'sociology', 'developmentalpsychology', 'nutrition']) {
    const html = readFileSync(`${dir}/practice.html`, 'utf8');
    const { glob } = JSON.parse(html.match(/id="ppConfig">([\s\S]*?)<\/script>/)[1]);
    const scripts = [...html.matchAll(/<script[^>]* src="([^"?]+)/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
    const named = scripts.some((u) => readFileSync(new URL(u, `file://${process.cwd()}/${dir}/`), 'utf8').includes(`window.${glob}Curriculum`));
    assert.ok(named, `${dir}: no script on practice.html defines ${glob}Curriculum`);
  }
});
