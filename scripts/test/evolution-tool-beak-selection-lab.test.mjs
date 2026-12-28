/* Beak Selection Lab: its model against the drawn birds counted one by one, the numbers of Boag and Grant (1981), and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/evolution-tool-checks/_shared.mjs';
import { check, yearOf, avg, seedOf } from '../lib/evolution-tool-checks/beak-selection-lab.mjs';
import { ROOT, loadMap } from '../lib/evolution-build.mjs';

const { M, model: X } = runtime('beak-selection-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'evolution', 'data', 'tools', 'beak-selection-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const HS = [0, 0.25, 0.5, 0.75, 1];

test('the flock is like the measured one: mean 9.42 mm, variance 0.68; a drought like 1977 leaves about 13% and moves the mean about 0.54 mm', () => {
  const { all, left, m0, m1 } = yearOf(X, 0, 5, 0.75); assert.equal(all.length, 50); near(m0, 9.42, 0.03); near(avg(all.map(x => (x - m0) ** 2)), 0.68, 0.06);
  near(left.length / 50, 85 / 642, 0.02); near(m1 - m0, 0.54, 0.07);
});

test('every setting of the two knobs, from five starting flocks: the young keep the inherited part of the survivors’ shift, and there are 50 of them', () => {
  for (let shift = -2; shift <= 2; shift++) for (let s = -5; s <= 5; s++) for (const h of HS) {
    const q = yearOf(X, shift, s, h); assert.equal(q.young.length, 50); near(q.m2, q.m0 + h * (q.m1 - q.m0), 0.0041, `${shift} ${s} ${h}`); near(q.y.m1, q.m1, 1e-9); near(q.y.m2, q.m2, 1e-9);
    near(Math.sqrt(avg(q.young.map(x => (x - q.m2) ** 2))), 0.8, 0.06); if (h === 0) near(q.m2, q.m0, 1e-9);
  }
});

test('from the start: no selection moves nothing, larger seeds push up steadily, and small seeds are the mirror image', () => {
  let last = 0; near(yearOf(X, 0, 0, 1).m1, 9.4, 1e-9); assert.equal(yearOf(X, 0, 0, 1).left.length, 40);
  for (let s = 1; s <= 5; s++) { const a = yearOf(X, 0, s, 1), b = yearOf(X, 0, -s, 1); assert.ok(a.m1 - a.m0 > last + 0.02); last = a.m1 - a.m0; near(b.m1 - b.m0, -last, 1e-9); assert.equal(a.left.length, b.left.length); }
});

test('six generations of any push stay on the ruler, and without inheritance the mean never leaves 9.40', () => {
  for (let s = -5; s <= 5; s++) for (const h of HS) { let f = X.flock(); for (let g = 0; g < X.GENS; g++) { f = X.year(f, s, h).young; assert.ok(X.cols(f)[0] >= X.LO && X.cols(f).at(-1) <= X.HI, `${s} ${h} ${X.cols(f)}`); } if (h === 0) near(X.mean(f), 9.4, 1e-9); if (h && Math.abs(s) >= 3) assert.ok((X.mean(f) - 9.4) * s > 0.3); }
});

test('the cause line names the numbers of the picture, long and short', () => {
  for (let s = -5; s <= 5; s++) for (const h of HS) { const q = yearOf(X, 0, s, h); for (const short of [false, true]) { const t = X.chain(q.y, short).map(o => o.t).join(' '); assert.ok(t.includes(q.m2.toFixed(2)), t); if (s) assert.ok(t.includes(q.m1.toFixed(2)), t); assert.doesNotMatch(t, /NaN|undefined/); } }
});

test('typed numbers are read forgivingly', () => {
  for (const [s, v] of [['0.35', 0.35], ['−0,35 mm', -0.35], ['S = .4', 0.4], ['40%', 0.4], ['3/4', 0.75], ['+1.2cm', 1.2]]) near(X.readNum(s), v, 1e-9, s);
  assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('deep')));
});

test('every kind of problem has hundreds of different ones', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.line ? [p.line.n, p.line.a] : [p.a, p.b, p.shift])); } assert.ok(seen.size >= (t.value === 'make' ? 200 : 1000), `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
