/* Practice depth (owner 2026-12-16, docs/tools-v2-builder-brief.md "Depth, not just breadth"): every kind of
   problem a student drills in these AP® Statistics tools must come from a generated pool of genuinely different
   problems, never the same few. Drawn as the drill draws them (a context that allows the kind, then the model's
   generate), and counted as the depth audit counts them (docs/tools-v2-depth-audit-2026-12.md): the problem text
   and each step's right answer, with option order, distractors, hints and solutions left out. The minimums are the
   pool sizes written in each tool's brief, rounded down. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apstat-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apstat-build.mjs';

const load = slug => JSON.parse(readFileSync(join(ROOT, 'statistics', 'data', 'tools', `${slug}.json`), 'utf8'));
const answer = s => s.options ? s.options[s.correct] : s.cell ? +Number(s.cell.answer).toPrecision(6) : null;
const keyOf = p => JSON.stringify([p.text, p.steps.map(s => [s.label, answer(s)])]);
function pool(slug, type, draws) {
  const { M, model } = runtime(slug), data = load(slug), seen = new Set(), stories = new Set();
  const ok = data.contexts.filter(c => (c.types || []).includes(type));
  for (let i = 1; i <= draws; i++) {
    const r = M.rng(i * 7919 + 13), p = model.generate(r, r.pick(ok), type);
    seen.add(keyOf(p)); stories.add(p.text.replace(/\d+(\.\d+)?/g, '#'));
  }
  return { problems: seen.size, stories: stories.size };
}

test('design randomizer depth: every kind has 100 or more different studies, from 20 contexts', () => {
  const MIN = { design: 500, variables: 150, scope: 400, procedure: 150, confound: 150 };
  assert.ok(load('design-randomizer').contexts.length >= 20);
  for (const [type, min] of Object.entries(MIN)) {
    const n = pool('design-randomizer', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= 50, `${type}: only ${n.stories} different sentences`);
  }
});

// 60 studies since 2026-12-22: the 20 goodness of fit framings went (out of the revised course, apstat-spec decision 8).
test('chi-square lab depth: "Choose and set up the test" has 60 studies whose right test changes, in balance', () => {
  const { M, model } = runtime('chi-square-lab'), data = load('chi-square-lab'), studies = new Set(), withCond = new Set(), tests = {};
  assert.ok(data.contexts.length >= 20);
  for (let i = 1; i <= 6000; i++) {
    const r = M.rng(i * 7919 + 13), p = model.generate(r, r.pick(data.contexts), 'chooser'), right = s => s.options[s.correct];
    const t = right(p.steps[0]); tests[t] = (tests[t] || 0) + 1;
    studies.add(p.text + '|' + t); withCond.add(p.text + '|' + t + '|' + right(p.steps[2]).slice(0, 3));
  }
  assert.ok(studies.size >= 60, `only ${studies.size} studies`);
  assert.ok(withCond.size >= 120, `only ${withCond.size} studies with the condition met or not`);
  assert.equal(Object.keys(tests).length, 3, 'homogeneity, independence and the z test all appear');
  assert.ok(!Object.keys(tests).some(t => /goodness of fit/i.test(t)), 'goodness of fit is not a right answer (decision 8)');
  for (const [t, n] of Object.entries(tests)) assert.ok(n > 6000 / 3 * 0.8, `${t} only ${n} of 6000`);
  const n = pool('chi-square-lab', 'expected', 4000);
  assert.ok(n.stories >= 20, `carry out the test: only ${n.stories} stories`);
});

test('distribution areas depth: every kind has a thousand or more different problems, from 12 contexts each', () => {
  const MIN = { normal: [4000, 30], inverse: [1500, 20], empirical: [1000, 12], binomial: [2000, 50] };
  for (const [type, [min, st]] of Object.entries(MIN)) {
    const n = pool('distribution-areas', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= st, `${type}: only ${n.stories} different sentences (want ${st})`);
  }
  const ctx = load('distribution-areas').contexts;
  for (const t of ['normal', 'binomial']) assert.ok(ctx.filter(c => c.types.includes(t)).length >= 12, `${t}: fewer than 12 contexts`);
});

test('probability trees depth: every kind has thousands of different problems, from 12 contexts', () => {
  const MIN = { tree: [5000, 12], table: [5000, 12], rules: [5000, 24] };
  for (const [type, [min, st]] of Object.entries(MIN)) {
    const n = pool('probability-trees', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= st, `${type}: only ${n.stories} different sentences (want ${st})`);
  }
  // mutually exclusive pairs in the rules problems are never complements (their chances need not add to 1)
  for (const c of load('probability-trees').contexts) assert.ok(c.rules.disjoint.A !== c.ev.A || c.rules.disjoint.B !== c.ev.nA, c.id);
});

test('regression lab depth: every kind is a fresh data set each time, from 10 or more contexts', () => {
  // a describe or correlation problem is its scatterplot: count the drawn points too
  const { M, model } = runtime('regression-lab'), data = load('regression-lab');
  for (const type of ['describe', 'correlation', 'predict', 'residual', 'lsrl']) {
    const ok = data.contexts.filter(c => (c.types || []).includes(type)), seen = new Set(), stories = new Set();
    assert.ok(ok.length >= 10, `${type}: only ${ok.length} contexts`);
    for (let i = 1; i <= 3000; i++) {
      const r = M.rng(i * 7919 + 13), p = model.generate(r, r.pick(ok), type);
      seen.add(keyOf(p) + JSON.stringify(p.figure ? [p.figure.xs, p.figure.ys] : null)); stories.add(p.text.replace(/\d+(\.\d+)?/g, '#').replace(/<[^>]+>/g, ''));
    }
    assert.ok(seen.size >= 2900, `${type}: only ${seen.size} different problems of 3000`);
    assert.ok(stories.size >= 10, `${type}: only ${stories.size} different stories`);
  }
});

test('sampling lab depth: every kind is drawn from 12 contexts, with the sample size changing too', () => {
  // method: context x method x sample size; procedure: context x n; bias: authored scenarios (3 or 4 a context);
  // numbers: k, the allocation for one stratum, or the number of clusters, each over the context's sample sizes
  const MIN = { method: [350, 60], procedure: [90, 12], bias: [36, 36], numbers: [250, 30] };
  assert.ok(load('sampling-lab').contexts.length >= 12);
  for (const [type, [min, st]] of Object.entries(MIN)) {
    const n = pool('sampling-lab', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= st, `${type}: only ${n.stories} different sentences (want ${st})`);
  }
});

test('sampling distributions depth: every kind has 10 or more contexts and a fresh problem each time', () => {
  const MIN = { shape: [170, 12], estimator: [1800, 12], mean: [5000, 12], prop: [2800, 12], diff: [5000, 10] };
  for (const [type, [min, st]] of Object.entries(MIN)) {
    const n = pool('sampling-distributions', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= st, `${type}: only ${n.stories} different sentences (want ${st})`);
  }
});
