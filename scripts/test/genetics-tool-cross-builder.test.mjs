/* Cross Builder: its model (genetics/assets/tools/math/cross-builder.js) against a full enumeration of eggs and
   pollen for every pair of parents up to three genes, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, expect, genos, seedOf } from '../lib/genetics-tool-checks/cross-builder.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, Calc, model: X } = runtime('cross-builder');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'cross-builder.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)); // out of the vm realm

test('every pair of parents, 1 to 3 genes: classes, ratio, gametes and drawn offspring match full enumeration', () => {
  let pairs = 0;
  for (const n of [1, 2, 3]) for (const A of genos(n)) for (const B of genos(n)) {
    pairs++;
    const e = expect(A, B), c = arr(X.classes(A, B));
    assert.deepEqual(c, e, `${A} x ${B}`);
    assert.equal(c.reduce((a, b) => a + b), 4 ** n);
    const ga = X.gametes(A), gb = X.gametes(B);
    assert.equal(ga.length, 2 ** A.filter(d => d === 1).length);
    assert.equal(new Set(ga.map(String)).size, ga.length);
    // the way the page makes a seed: any egg with any pollen grain, all pairs equally likely
    const made = new Array(2 ** n).fill(0);
    for (const x of ga) for (const y of gb) {
      const o = X.offspring(x, y); made[o.cls]++;
      assert.ok(o.geno.every((d, i) => d === x[i] + y[i]));
      assert.equal(X.clsOf(o.geno), o.cls);
    }
    assert.ok(made.every((m, i) => m * 4 ** n === e[i] * ga.length * gb.length));
  }
  assert.equal(pairs, 9 + 81 + 729);
});

test('one gene agrees with GenCalc; the known ratios come out in jar order', () => {
  const name = d => (d === 2 ? 'R/R' : d === 1 ? 'R/r' : 'r/r');
  for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) {
    const rec = Calc.evaluate({ fn: 'crossProb', args: [name(a), name(b), 'r/r'] });
    assert.ok(Math.abs(X.gene(a, b)[1] / 4 - rec) < 1e-12);
  }
  assert.deepEqual(arr(X.ratio([1, 1], [1, 1])), [9, 3, 3, 1]);
  assert.deepEqual(arr(X.ratio([1, 1], [1, 0])), [3, 3, 1, 1]);
  assert.deepEqual(arr(X.ratio([1, 1], [0, 0])), [1, 1, 1, 1]);
  assert.deepEqual(arr(X.ratio([1, 1, 1], [1, 1, 1])), [27, 9, 9, 3, 9, 3, 3, 1]);
  assert.equal(X.className(5, 3), 'wrinkled, yellow, white flowers');
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const p = X.generate(M.rng(seedOf(3)), 'ratio'), errs = [];
  recheck({ ...p, key: arr(p.key).map((x, i) => x + (i ? 0 : 1)) }, 'planted', errs);
  assert.ok(errs.length);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /ratio/.test(e)));
});

test('wrong answers name the slip', () => {
  const p = { type: 'chance', n: 2, A: [1, 1], B: [1, 1], cls: 0, num: 9, den: 16, key: 9 / 16 };
  assert.match(X.gradeChance(p, 1.5).why[0], /added/);
  assert.match(X.gradeChance(p, 0.75).why[0], /One gene is missing/);
  assert.match(X.gradeChance(p, 3 / 8).why[0], /looks/);
  assert.ok(X.gradeChance(p, 0.56).ok && X.gradeChance(p, 9 / 16).ok);
  const b = { type: 'back', n: 1, A: [1], B: [1], counts: [75, 25] };
  assert.match(X.gradeParents(b, [1], [0]).why[0], /75 round and 25 wrinkled/);
  assert.ok(X.gradeParents(b, [1], [null]).blank);
});

test('the page script parses, and the tool is registered free on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'cross-builder.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'cross-builder');
  assert.equal(t.topic, data.topic); assert.ok(!t.premium && t.kit2 && t.studio);
});
