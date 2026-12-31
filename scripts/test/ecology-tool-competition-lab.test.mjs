/* Competition Lab: the worked problems of the notes, every pair of newts and hundreds of line positions against plain small steps, the bars, the
   sentences against the outcome, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { check, fate, run, seedOf } from '../lib/ecology-tool-checks/competition-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('competition-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'competition-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const V = p => ({ K1: p.K1, a: p.a12, K2: p.K2, b: p.a21 });

test('the sunfish of the notes stay together at 214 and 143, and the ends are 300, 500, 250, 500', () => { const p = { K1: 300, a12: 0.6, K2: 250, a21: 0.5 }, c = X.cross(p), e = X.ends(p); assert.equal(X.outcome(p), 'both'); near(c[0], 214, 0.5); near(c[1], 143, 0.5); near(e.x2, 500, 1e-9); near(e.y1, 500, 1e-9); });

test('the newts of the notes: 75 of 90 and 106 of 80, and whoever comes first keeps the pond', () => { const p = X.set('first').p; assert.equal(X.outcome(p), 'first'); near(X.used(p, 1, [60, 10]), 75, 1e-9); near(X.used(p, 2, [60, 10]), 106, 1e-9); const A = X.rest(p, [60, 10]), B = X.rest(p, [10, 60]); near(A[0], 90, 0.01); assert.equal(A[1], 0); near(B[1], 80, 0.01); assert.equal(B[0], 0); });

test('the gobies of the notes: 27 and 21.7 a year; goby 2 wins, and with an effect of 0.8 both stay', () => { const p = { K1: 1000, a12: 2, K2: 600, a21: 0.25, r1: 0.3, r2: 0.2 }, v = X.rate(p, [300, 200]); near(v[0], 27, 1e-9); near(v[1], 21.7, 0.05); assert.equal(X.outcome(p), '2'); assert.equal(X.outcome({ ...p, a12: 0.8 }), 'both'); });

test('every case does what its name says', () => { for (const s of X.SETS) { assert.equal(X.outcome(s.p), s.id); if (s.id !== 'same') assert.equal(fate(V(s.p)), s.id); const e = X.ends(s.p); for (const k in e) assert.ok(e[k] >= 20 && e[k] <= X.MAX, s.id + k); } });

test('any place of the four ends: the outcome from the ends is what small steps find', () => {
  const r = M.rng(5), L = []; for (let i = 0; i < 400; i++) L.push(['x1', 'y1', 'x2', 'y2'].map(() => 20 + 5 * Math.floor(r() * 37)));
  let n = 0; for (const [x1, y1, x2, y2] of L) { if (Math.abs(x1 - x2) < 15 || Math.abs(y1 - y2) < 15) continue; n++; const p = X.fromEnds({ x1, y1, x2, y2 }), e = X.ends(p); near(e.y1, y1, 1e-9); near(e.x2, x2, 1e-9); assert.equal(fate(V(p)), X.outcome(p), JSON.stringify({ x1, y1, x2, y2 })); } assert.ok(n > 250);
});

test('the walk is the same as small steps on the way, and ends at the same place', () => { for (const s of X.SETS) for (const st of [s.s, [100, 100], [5, 150]]) { let n = st.slice(); for (let i = 0; i < 100; i++) n = X.step(s.p, n, 0.03); const e = run(V(s.p), ...st, 1, 1, 3, 0.0005); near(n[0], e[0], 0.05, s.id); near(n[1], e[1], 0.05, s.id); } });

test('one species twice: the mix stays and the total is K', () => { const p = X.set('same').p, n = X.rest(p, [20, 40]); near(n[0] + n[1], 120, 0.01); near(n[1] / n[0], 2, 1e-3); });

test('the sentences fit the numbers', () => {
  for (const s of X.SETS) for (const n of [[20, 40], [60, 10], [150, 60], [10, 150]]) {
    const d = X.during(s.p, n), a = X.used(s.p, 1, n) < s.p.K1 - 0.5, b = X.used(s.p, 2, n) < s.p.K2 - 0.5, e = X.rest(s.p, n), t = X.end(s.p, e, n); for (const x of [d, t]) assert.doesNotMatch(x, /NaN|undefined|null/);
    assert.match(d, a && b ? /both grow/ : a ? /newt 1 grows and newt 2 shrinks/ : b ? /newt 2 grows and newt 1 shrinks/ : /both shrink/);
    if (s.id === 'both') assert.match(t, /^Both stay/); else if (s.id === 'same') assert.match(t, /together 120/); else assert.match(t, e[0] ? /^\[\[a\|Newt 1/ : /^\[\[b\|Newt 2/); }
  assert.match(X.during(X.set('both').p, [140, 30]), /100 of 100\]\]\. So newt 2 stands still and newt 1 shrinks/); // just full is not too full
  assert.match(X.end(X.set('both').p, [120, 0], [50, 0]), /Alone, \[\[a\|newt 1/); assert.match(X.end(X.set('first').p, X.cross(X.set('first').p), [30, 30]), /knife/);
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['250', 250], ['K₁ = 250', 250], ['N1 = 214', 214], ['1,200', 1200], ['−16', -16], ['-9 a year', -9], ['0,6', 0.6], ['3/5', 0.6], ['.4', 0.4], ['α₁₂ = 1.5', 1.5]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no answer is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo); if (p.options) { const k = t.value === 'save' ? p.options.findIndex(o => o.key === p.answer) : p.answer; keys[k] = (keys[k] || 0) + 1; } } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); for (const k in keys) assert.ok(keys[k] < 1500 * 0.5, `${t.value} ${JSON.stringify(keys)}`); console.log(t.value, seen.size, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
