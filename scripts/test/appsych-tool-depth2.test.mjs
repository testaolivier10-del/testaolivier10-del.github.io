/* AP® Psychology tools v2 practice depth, lean group 2 (Article analysis studio, Evidence builder, Sensation), as
   scripts/test/appsych-tool-depth.test.mjs does for group 1 (docs/tools-v2-builder-brief.md "Depth, not just breadth").
   For every kind of problem: the distinct problems (story text, data, figure and step labels, never the order of the
   options) and the distinct keyed answer sets over 1,200 seeds a context, against the floors in each tool's brief
   ("Pool sizes"); for the category kinds, the distinct scenes behind the text, per category; and the key not given away
   by its length (the longest option at most 40% of the time). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { ROOT } from '../lib/appsych-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', `${slug}.json`), 'utf8'));
const ans = s => s.kind === 'choice' ? s.options[s.correct] : s.cell ? String(Math.round(s.cell.answer * 100) / 100) : '';
function pool(slug, type, seeds = 1200, ctxTypes = c => c.types) {
  const { M, model } = runtime(slug), d = data(slug), P = new Set(), A = new Set();
  for (const c of d.contexts.filter(c => (ctxTypes(c) || [type]).includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type);
    P.add(c.id + '|' + JSON.stringify([p.text, p.figure || null, p.built ? [p.built.title, p.built.participants, p.built.dv, p.built.ethics] : null, p.study || p.nums || null, p.steps.map(x => x.key + ':' + x.label)]));
    A.add(JSON.stringify(p.steps.map(ans)));
  }
  return { problems: P.size, answers: A.size };
}
function floors(slug, list, ctxTypes) {
  for (const [type, fp, fa] of list) {
    const n = pool(slug, type, 1200, ctxTypes);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${n.problems} problems (floor ${fp}), ${n.answers} answer sets (floor ${fa})`);
    assert.ok(n.problems >= fp, `${slug} ${type}: ${n.problems} distinct problems (floor ${fp})`);
    assert.ok(n.answers >= fa, `${slug} ${type}: ${n.answers} distinct answer sets (floor ${fa})`);
  }
}
test('sensation: every kind has its pool', () => floors('sensation', [
  ['sdt', 2400, 360], ['threshold', 1300, 10], ['weber', 800, 120], ['afterimage', 1600, 30], ['adapt', 40, 8], ['vision', 28, 4], ['hearing', 14, 2], ['depth', 28, 7], ['gestalt', 16, 4]
]));
test('article studio: every kind has its pool', () => floors('article-studio', [
  ['full', 6000, 5000], ['design', 3000, 33], ['results', 6000, 4000], ['ethics', 3000, 120]
], () => ['full', 'design', 'results', 'ethics']));
test('evidence builder: every kind has its pool', () => floors('evidence-builder', [
  ['full', 6000, 600], ['evidence', 6000, 3000], ['reasoning', 6000, 300]
], () => ['full', 'evidence', 'reasoning']));
/* Category kinds count scenes, not names: the distinct scenes 1,200 seeds reach for each answer. */
function scenes(slug, type, field, key) {
  const { M, model } = runtime(slug), d = data(slug), by = {};
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= 1200; s++) {
    const g = model.generate(M.rng(s), c, type).given; (by[g[key]] = by[g[key]] || new Set()).add(g[field]);
  }
  return by;
}
test('sensation: category kinds have several scenes per answer', () => {
  for (const [type, field, key, per] of [['depth', 'scene', 'cue', 4], ['gestalt', 'scene', 'law', 5], ['vision', 'case', 'key', 8], ['hearing', 'case', 'key', 8], ['afterimage', 'shape', 'color', 8]]) {
    const by = scenes('sensation', type, field, key);
    if (process.env.DEPTH_LOG) console.log(`sensation ${type}: ` + Object.entries(by).map(([k, v]) => k + ' ' + v.size).join(', '));
    for (const [k, v] of Object.entries(by)) assert.ok(v.size >= per, `sensation ${type}: ${k} has ${v.size} scenes (floor ${per})`);
  }
  const { M, model } = runtime('sensation'), d = data('sensation'), kinds = {};
  for (let s = 1; s <= 2400; s++) { const g = model.generate(M.rng(s), d.contexts.find(c => c.id === 'everyday-senses'), 'adapt').given; (kinds[g.kind || g.key] = kinds[g.kind || g.key] || new Set()).add(g.case); }
  assert.ok(kinds.adapt.size >= 6 && kinds.habituate.size >= 6, `adaptation ${kinds.adapt.size}, habituation ${kinds.habituate.size} scenes`);
});
test('article studio: the factory gives many different studies, designs and operational definitions', () => {
  const { M, model } = runtime('article-studio'), d = data('article-studio'), tpl = new Set(), designs = {}, dvs = new Set();
  for (const c of d.contexts.filter(c => c.factory)) for (let s = 1; s <= 1200; s++) {
    const p = model.generate(M.rng(s), c, 'design'); tpl.add(p.given.tpl); designs[p.built.method] = (designs[p.built.method] || 0) + 1; dvs.add(p.built.dv.what);
  }
  if (process.env.DEPTH_LOG) console.log(`article studio factory: ${tpl.size} template-designs, ${dvs.size} operational definitions, designs ${JSON.stringify(designs)}`);
  assert.ok(tpl.size >= 22, `${tpl.size} template and design pairs`);
  assert.ok(dvs.size >= 20, `${dvs.size} operational definitions`);
  for (const m of ['experiment', 'correlational', 'naturalistic']) assert.ok(designs[m] >= 60, `${m}: ${designs[m]} problems`);
});
test('evidence builder: every question deals many different source sets', () => {
  const { M, model } = runtime('evidence-builder'), d = data('evidence-builder');
  for (const c of d.contexts) { const set = new Set(); for (let s = 1; s <= 600; s++) set.add(model.generate(M.rng(s), c, 'full').given.dealt); assert.ok(set.size >= 24, `${c.id}: ${set.size} dealt orders`); assert.ok(c.pool.length >= 5, `${c.id}: a pool of five`); }
  assert.ok(d.contexts.length >= 6, 'six questions');
});
test('lean group 2: the right option is not usually the longest one', () => {
  for (const slug of ['sensation', 'article-studio', 'evidence-builder']) {
    const { M, model } = runtime(slug), d = data(slug);
    let longest = 0, all = 0;
    for (const c of d.contexts) for (const t of c.types || model.TYPES) for (let s = 1; s <= 200; s++) {
      for (const x of model.generate(M.rng(s), c, t).steps) {
        if (x.kind !== 'choice' || x.options.length < 3) continue;
        const L = x.options.map(o => o.length); all++;
        if (L[x.correct] === Math.max(...L) && L.filter(l => l === L[x.correct]).length === 1) longest++;
      }
    }
    if (process.env.DEPTH_LOG) console.log(`${slug}: key longest ${(100 * longest / all).toFixed(0)}%`);
    assert.ok(longest / all <= 0.4, `${slug}: the key is the longest option ${(100 * longest / all).toFixed(0)}% of the time`);
  }
});
