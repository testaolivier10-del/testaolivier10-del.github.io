/* The Genetics ordering check (scripts/lib/genetics-map.mjs), forked from the AP® Environmental Science tests.

   The check's job is to fail. The real map passes it, so these tests hand it small maps with one deliberate mistake
   each and assert it names that mistake, then do the same for pages and question banks: a term used before it is
   taught fails, and the same term inside a preview box does not. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadMap, validateMap, scanPage, scanPages, scanQuestions, stripForScan, courseOrder, bankQuestions, splitMath } from '../lib/genetics-map.mjs';

const real = loadMap(new URL('../../docs/genetics-dependency-map.json', import.meta.url));

function tiny() {
  return {
    practices: [{ id: 1, name: 'Explain' }, { id: 4, name: 'Calculate' }],
    parts: [{ id: 'course', title: 'Course' }],
    chapters: [
      { id: 'one', n: 1, part: 'course', title: 'One', tools: {} },
      { id: 'two', n: 2, part: 'course', title: 'Two', tools: {} },
    ],
    topics: [
      { id: 'water', ced: '1.1', title: 'Water', chapter: 'one', kind: 'concept', practices: [1] },
      { id: 'means', ced: '1.2', title: 'Means', chapter: 'one', kind: 'concept', practices: [4] },
      { id: 'cells', ced: '2.1', title: 'Cells', chapter: 'two', kind: 'concept', practices: [1] },
    ],
    concepts: [
      { id: 'polarity', term: 'polarity', aliases: ['polar'], taughtIn: 'water', dependsOn: [] },
      { id: 'mean', term: 'mean (statistics)', aliases: ['sample mean'], taughtIn: 'means', dependsOn: [] },
      { id: 'organelle', term: 'organelle', aliases: ['organelles'], taughtIn: 'cells', dependsOn: ['polarity'] },
    ],
    circularDependencies: [],
  };
}
const errorsOf = m => validateMap(m).errors;
const page = t => `<html><head><title>x</title></head><body><p>${t}</p></body></html>`;

test('the real map passes: 12 chapters, numbered topics, every skill used', () => {
  assert.deepEqual(errorsOf(real), []);
  assert.equal(real.chapters.length, 12);
  for (const c of real.chapters) real.topics.filter(t => t.chapter === c.id).forEach((t, i) => assert.equal(t.ced, `${c.n}.${i + 1}`, t.id));
  assert.deepEqual(real.practices.map(p => p.id), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...new Set(real.topics.flatMap(t => t.practices))].sort(), [1, 2, 3, 4, 5, 6]);
});

test('the real map: the spine of Chapter 2 is in order, and a later term fails early', () => {
  const at = id => courseOrder(real).findIndex(t => t.id === id), taught = id => at(real.concepts.find(c => c.id === id).taughtIn);
  for (const c of real.concepts) for (const d of c.dependsOn) assert.ok(taught(d) <= taught(c.id), `${c.id} uses ${d}`);
  assert.match(scanPage(real, page('Now run a chi-square test.'), 'one-gene-crosses').join(' '), /chi-square/);
  assert.deepEqual(scanPage(real, page('Now run a chi-square test.'), 'chi-square-crosses'), []);
});

test('a small valid map passes, in course order', () => {
  assert.deepEqual(errorsOf(tiny()), []);
  assert.deepEqual(courseOrder(tiny()).map(t => t.id), ['water', 'means', 'cells']);
});

test('depending on something taught later fails', () => {
  const m = tiny();
  m.concepts[0].dependsOn = ['organelle'];
  assert.ok(errorsOf(m).some(e => e.startsWith('ORDER: polarity')));
});

test('a preview needs a topic preview box and a circularDependencies entry, and must be used', () => {
  const m = tiny();
  m.concepts[0].dependsOn = ['organelle'];
  m.topics[0].previews = [{ concept: 'organelle', reason: 'needs the word' }];
  assert.ok(errorsOf(m).some(e => e.includes('no circularDependencies entry')));
  m.circularDependencies.push({ id: 'x', problem: 'p', detail: 'd', resolution: 'preview', into: ['water'], concepts: ['organelle'], fullIn: ['cells'] });
  assert.deepEqual(errorsOf(m).filter(e => !e.startsWith('dependency cycle')), []);
  m.concepts[0].dependsOn = [];
  assert.ok(errorsOf(m).some(e => e.includes('no concept in this topic depends on it')));
});

test('a pulled-forward short version must be recorded', () => {
  const m = tiny();
  m.concepts[0].fullIn = ['cells'];
  assert.ok(errorsOf(m).some(e => e.includes('no pull-forward')));
  m.circularDependencies.push({ id: 'pf', problem: 'p', detail: 'd', resolution: 'pull-forward', into: ['water'], concepts: ['polarity'], fullIn: ['cells'] });
  assert.deepEqual(errorsOf(m), []);
  m.concepts[0].fullIn = ['water'];
  assert.ok(errorsOf(m).some(e => e.includes('is not after')));
});

test('a cycle fails even inside one topic', () => {
  const m = tiny();
  m.concepts.push({ id: 'x', term: 'x thing', aliases: [], taughtIn: 'water', dependsOn: ['y'] });
  m.concepts.push({ id: 'y', term: 'y thing', aliases: [], taughtIn: 'water', dependsOn: ['x'] });
  assert.ok(errorsOf(m).some(e => e.startsWith('dependency cycle')));
});

test('unknown ids fail', () => {
  const m = tiny();
  m.concepts[2].dependsOn = ['nope'];
  m.concepts[0].taughtIn = 'nowhere';
  const e = errorsOf(m);
  assert.ok(e.some(x => x.includes('unknown concept "nope"')));
  assert.ok(e.some(x => x.includes('taughtIn unknown topic "nowhere"')));
});

test('one word standing for two concepts fails, qualified labels included', () => {
  const m = tiny();
  m.concepts[2].aliases = ['Polar'];
  assert.ok(errorsOf(m).some(e => e.includes('belongs to both')));
  const n = tiny();
  n.concepts[2].aliases = ['mean (statistics)'];
  assert.ok(errorsOf(n).some(e => e.includes('belongs to both')));
});

test('a page may not use a term before the topic that teaches it', () => {
  const problems = scanPage(tiny(), page('Water is polar and dissolves things in organelles.'), 'water');
  assert.equal(problems.length, 1);
  assert.match(problems[0], /organelle/);
});

test('the same use inside a preview box or a nav reference passes', () => {
  const html = '<body><aside class="gen-preview"><div><p>An organelle is a compartment.</p></div></aside><p>Water is polar.</p><a class="gen-nav-ref">Next: organelles</a></body>';
  assert.deepEqual(scanPage(tiny(), html, 'water'), []);
  assert.doesNotMatch(stripForScan(html), /organelle/);
});

test('a qualified label is not scanned; an acronym matches by case', () => {
  const m = tiny();
  m.concepts[2].aliases = ['ATP'];
  assert.deepEqual(scanPage(m, page('The mean of the data. Atp? No.'), 'water'), []);
  assert.equal(scanPage(m, page('ATP is made.'), 'water').length, 1);
});

test('splitMath keeps prose and math apart', () => {
  const { prose, tex } = splitMath('Area $A = \\pi r^2$ and $$\\sum_{i=1}^n i$$ for \\$3.');
  assert.deepEqual(tex, ['A = \\pi r^2', '\\sum_{i=1}^n i']);
  assert.match(prose, /for \$3\./);
});

test('question banks: q, options, stimulus and why are all read; sets share their stimulus', () => {
  const bank = [
    { id: 'gen-1', q: 'Why is water polar?', options: ['Because of organelles', 'Electronegativity'], why: 'Shared electrons.' },
    { id: 'set-1', stimulus: { text: 'Table of polar molecules', rows: [['organelle', '3']] }, questions: [{ id: 'gen-2', q: 'Which is polar?', options: [{ text: 'water' }], why: { text: 'It is.' } }] },
  ];
  const qs = bankQuestions(bank, 'water');
  assert.deepEqual(qs.map(q => q.id), ['gen-1', 'set-1 (stimulus)', 'gen-2']);
  const root = mkdtempSync(join(tmpdir(), 'genetics-'));
  try {
    assert.deepEqual(scanQuestions(tiny(), root), []);       // no genetics/ yet: nothing to read
    assert.deepEqual(scanPages(tiny(), root), []);
    mkdirSync(join(root, 'genetics', 'data', 'questions'), { recursive: true });
    writeFileSync(join(root, 'genetics', 'data', 'questions', 'water.json'), JSON.stringify({ questions: bank }));
    const res = scanQuestions(tiny(), root);
    assert.deepEqual(res.filter(r => r.problems.length).map(r => r.id), ['gen-1', 'set-1 (stimulus)']);
    writeFileSync(join(root, 'genetics', 'water.html'), '<html><head><meta name="gen-topic" content="water"></head><body><p>Organelles.</p></body></html>');
    assert.equal(scanPages(tiny(), root)[0].problems.length, 1);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
