/* The Genetics generator against the real map and the placeholder sample in scripts/test/fixtures/genetics-data (one
   Chapter 3 topic with a pedigree set, and one written problem; never in genetics/data): with Chapter 3 published it
   writes every page kind, math rendered and the family drawn; the pages pass the course's own site rule; with
   nothing published every page is noindex; keys are recomputed by GenCalc; a tool is built only when its data file
   exists and its topic is published; the free chapters agree with assets/premium.js. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import rule from '../site-rules/genetics-course.mjs';
import { FREE_CHAPTERS } from '../lib/genetics-build.mjs';
import { premiumData } from '../lib/premium-data.mjs';
import { byKey, isOpen } from '../lib/courses.mjs';
import { premiumCourse } from '../vault/rules.mjs';

const FIX = 'scripts/test/fixtures/genetics-data';
const T = 'pedigree-probability', CH = 'pedigrees', D = 'genetics';
const envOf = (data, published) => ({ ...process.env, GENETICS_DATA: data, ...(published === undefined ? {} : { GENETICS_PUBLISHED: published }) });
function build(published, data = FIX) {
  const root = mkdtempSync(join(tmpdir(), 'genetics-build-'));
  execFileSync(process.execPath, ['scripts/build-genetics.mjs', '--out', join(root, D)], { env: envOf(data, published), stdio: 'pipe' });
  const files = [];
  const walk = d => { for (const n of readdirSync(d)) { const f = join(d, n); statSync(f).isDirectory() ? walk(f) : files.push(f); } };
  walk(root);
  return { root, files, html: files.filter(f => f.endsWith('.html')), rel: files.map(f => f.slice(root.length + 1)), read: p => readFileSync(join(root, D, p), 'utf8') };
}
const copy = () => { const d = mkdtempSync(join(tmpdir(), 'genetics-data-')); cpSync(FIX, d, { recursive: true }); return d; };
const one = build(CH);

test('a published chapter builds every page kind, and the course rule passes', () => {
  for (const p of ['index.html', 'learn.html', 'glossary.html', `chapters/${CH}.html`, `chapter-sheets/${CH}.html`, `lessons/${T}.html`, `notes/${T}.html`, 'practice.html', 'exams.html', 'frq.html', 'dashboard.html', 'frq/frq-placeholder-family.html', `assets/bank/${CH}.json`, `assets/bank/${CH}-why.json`, 'assets/bank/index.json', 'assets/gen-curriculum.js', 'assets/frq/index.json'])
    assert.ok(one.rel.includes(`${D}/${p}`), p);
  for (const p of ['cram.html', 'justify.html', 'formula-sheet.html', 'score-calculator.html', 'teachers.html']) assert.ok(!one.rel.includes(`${D}/${p}`), `${p} is an AP® page`);
  assert.ok(!one.rel.some(r => /unit-tests|unit-sheets|\/units\//.test(r)), 'chapters, not units');
  const fails = [];
  rule({ ROOT: one.root, fail: m => fails.push(m), htmlFiles: one.html });
  assert.deepEqual(fails, []);
});

test('the lesson: math as MathML, the family drawn, scripts in order, Premium outside Chapters 1 and 2', () => {
  const lesson = one.read(`lessons/${T}.html`);
  assert.match(lesson, /<body class="gen"/);
  assert.match(lesson, /<math class="gen-m"><semantics>/);
  assert.match(lesson, /<svg[^>]*role="img"[^>]*aria-label="Pedigree for cystic fibrosis: 3 generations, 6 people/, 'the pedigree is in the page with its description');
  assert.doesNotMatch(lesson, /"isAccessibleForFree": true/);
  assert.equal(premiumCourse(`${D}/lessons/${T}.html`, lesson), 'genetics', 'the deploy vaults a Premium lesson');
  const srcs = [...lesson.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].replace(/^.*assets\//, '')), at = f => srcs.indexOf(f);
  assert.ok(at('gen-expr.js') > -1 && at('gen-expr.js') < at('gen-math.js') && at('gen-math.js') < at('gen-calc.js') && at('gen-calc.js') < at('gen-grade.js') && at('gen-grade.js') < at('gen-questions.js'), srcs.join(' '));
});

test('the bank: keys recomputed by GenCalc, the set kind in the index, the family never carries its mode', () => {
  const bank = JSON.parse(one.read(`assets/bank/${CH}.json`)), by = n => bank.items.find(q => q.id === `gen-${T}-${n}`);
  assert.ok(Math.abs(by(1).numeric.answer - 2 / 3) < 1e-9);
  assert.equal(by(7).numeric.answer, 0.25);
  assert.equal(by(4).setup.then.answer, 9 / 16);
  assert.match(by(4).setup.answerHtml, /<mfrac>/);
  const codes = JSON.parse(one.read('assets/bank/index.json')).t[T].split(',').map(e => e.split('.').pop());
  assert.equal(codes.filter(x => x === 'p').length, 3, 'three items in a pedigree set');
  assert.doesNotMatch(JSON.stringify(bank.stimuli), /"mode"|"AR"/, 'the mode of inheritance is the answer, not data for the page');
});

test('the curriculum: 12 chapters, the first two free, the same two in premium.js', () => {
  const CU = JSON.parse(one.read('assets/gen-curriculum.js').match(/window\.GenCurriculum = (.*);/)[1]);
  assert.equal(CU.units.length, 12);
  assert.ok(CU.topics.every(t => !!t.free === FREE_CHAPTERS.includes(t.unit)));
  const P = premiumData().COURSES.genetics;
  assert.deepEqual([...P.freeChapters], FREE_CHAPTERS);
  assert.equal(P.onSale, false, 'not on sale before the launch');
  assert.deepEqual([...P.passes].map(p => [p.id, p.price]), [['genetics-semester', 29], ['genetics-year', 49]]);
});

test('live: listed everywhere it is registered; with nothing published every page is noindex', () => {
  assert.equal(byKey('genetics').status, 'live'); assert.equal(isOpen(byKey('genetics')), true);
  for (const f of ['index.html', '404.html', 'premium.html', 'search.html', 'llms.txt']) assert.match(readFileSync(f, 'utf8'), /["'/]genetics\//, `${f} links the course`);
  assert.doesNotMatch(readFileSync('sitemap.xml', 'utf8'), /levlprep\.com\/genetics\//, 'held out of the sitemap (scripts/sitemap-hold.json)');
  const none = build('');
  assert.ok(none.html.length > 5);
  assert.ok(!none.rel.some(f => /\/(lessons|notes|chapters)\//.test(f)));
  for (const f of none.html) assert.match(readFileSync(f, 'utf8'), /<meta name="robots" content="noindex/, f);
});

test('written problems: 6 to 10 points, the check computed, the sample answer not in the page', () => {
  const f = JSON.parse(one.read('assets/frq/frq-placeholder-family.json'));
  assert.equal(f.points, 6); assert.ok(f.parts.every(p => p.rubric.length === p.points && p.sample));
  assert.ok(Math.abs(f.parts[1].check.numeric.answer - 2 / 3) < 1e-9);
  const page = one.read('frq/frq-placeholder-family.html');
  for (const s of ['gen-expr.js', 'gen-math.js', 'gen-calc.js', 'gen-grade.js']) assert.ok(page.indexOf(`assets/${s}"`) > -1 && page.indexOf(`assets/${s}"`) < page.indexOf('pages/frq-kit.js'), `${s} before frq-kit.js`);
  assert.ok(!page.includes(f.parts[0].sample.slice(0, 40)));
});

test('tools: built only with a data file and a published topic, the model after the shared math', () => {
  assert.ok(!one.rel.some(f => /\/tools\/[^/]+\.html$/.test(f)), 'no tool page without data');
  const data = copy(); mkdirSync(join(data, 'tools'), { recursive: true });
  const pj = JSON.parse(readFileSync(join(data, 'pages.json'), 'utf8')), [a, b] = pj.tools;
  assert.deepEqual(pj.tools.filter(t => !t.premium).map(t => t.slug), ['cross-builder', 'chi-square-lab'], 'the two free tools');
  a.topic = T;
  writeFileSync(join(data, 'pages.json'), JSON.stringify(pj));
  for (const t of [a, b]) writeFileSync(join(data, 'tools', `${t.slug}.json`), JSON.stringify({ slug: t.slug, kind: t.kind, topic: t.topic, intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', topic: t.topic }] }));
  const out = build(CH, data), page = out.read(`tools/${a.slug}.html`);
  const srcs = [...page.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), at = f => srcs.findIndex(s => s.endsWith(f));
  assert.ok(at('tools/gen-tool-math.js') > -1 && at('tools/gen-tools.js') > at('tools/gen-tool-math.js'), srcs.join(' '));
  // The tool's own files, once its builder has written them.
  if (existsSync(`${D}/assets/tools/math/${a.slug}.js`)) assert.ok(at(`tools/math/${a.slug}.js`) > at('tools/gen-tool-math.js'));
  if (existsSync(`${D}/assets/tools/${a.slug}.js`)) assert.ok(at(`tools/${a.slug}.js`) > at('tools/gen-tools.js'));
  assert.ok(!out.rel.includes(`${D}/tools/${b.slug}.html`), `${b.slug}'s chapter is not published here`);
});

test('a TeX typo, an unknown recipe or a broken family in a built topic stops the build', () => {
  for (const [file, from, to, re] of [[`lessons/${T}.json`, 'three genotypes are possible', '$\\\\frak{1}{2}$', /frak/], [`questions/${T}.json`, '"fn": "crossProb"', '"fn": "noSuchRecipe"', /noSuchRecipe/], [`questions/${T}.json`, '"sex": "u"', '"sex": "q"', /sex/]]) {
    const data = copy(), p = join(data, file), s = readFileSync(p, 'utf8');
    assert.ok(s.includes(from), from); writeFileSync(p, s.replace(from, to));
    assert.throws(() => build(CH, data), re);
  }
});

const check = (data) => { try { return execFileSync(process.execPath, ['scripts/check-genetics-content.mjs', '--check'], { env: data ? envOf(data) : process.env, encoding: 'utf8', stdio: 'pipe' }); } catch (e) { return `${e.stdout}${e.stderr}`; } };
test('the content check: the real data has no failing published chapter; the sample fails only for its size', () => {
  assert.match(check(), /Genetics content: .* 0 failing.*bank 0, written problems 0, meta 0, tools 0/);
  const lines = check(FIX).split('\n').filter(l => /FAIL: /.test(l));
  assert.ok(lines.every(l => /need at least|at least 40%|700\+|at least two worked|at least one figure/.test(l)), lines.join('\n'));
});

test('the content check names a wrong key, a wrong family and a leftover word', () => {
  const data = copy(), p = join(data, 'questions', `${T}.json`), q = JSON.parse(readFileSync(p, 'utf8'));
  q.items[0].numeric.answer = 0.5;
  q.items[6].q = 'Placeholder: in Unit 3, what is the chance that a child is affected?';
  q.stimuli[`${T}-s1`].pedigree.people[2].parents = ['I-1', 'I-9'];
  writeFileSync(p, JSON.stringify(q));
  const out = check(data);
  assert.match(out, new RegExp(`gen-${T}-1: numeric\\.answer 0\\.5 disagrees with its recipe: conditional gives 0\\.666`));
  assert.match(out, /"Unit 3" is an AP® course's word/);
  assert.match(out, /pedigree: .*I-9/);
  assert.match(out, /\+1 in unpublished chapters/);
});
