/* Third Variable Lab: its shared model (IpsMath.confounding) against textbook formulas and the drawn dots, its five cases, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, pearson, avg, seedOf } from '../lib/intropsychology-tool-checks/third-variable-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('third-variable-lab'), C = M.confounding;
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const zs = L => [...L].map(u => ({ z: u.z, x: u.x, y: u.y }));

test('a third variable alone: r is the product of its two paths over everybody, and about 0 once it is held still', () => {
  for (const [a, b] of [[0.9, 0.9], [0.8, 0.7], [0.6, -0.8]]) for (let i = 1; i <= 40; i++) {
    const L = C.cloud({ a, b, c: 0, s: Math.sqrt(1 - b * b), w: 0.05 }, M.rng(seedOf(i))); near(pearson([...L]), a * b, 0.03);
    for (let k = 0; k < 5; k++) near(pearson([...L].filter(u => u.k === k)), 0, 0.0501);
  }
});

test('partial correlation: the formula agrees with the residuals of two regressions on Z', () => {
  for (let i = 1; i <= 40; i++) {
    const L = zs(C.cloud({ a: 0.7, b: 0.5, c: 0.4, s: 0.5 }, M.rng(seedOf(i)))), res = v => { const s = avg(L.map(u => u.z * u[v])) / avg(L.map(u => u.z ** 2)); return L.map(u => u[v] - s * u.z); }, rx = res('x'), ry = res('y');
    near(C.partial(pearson(L), pearson(L, 'x', 'z'), pearson(L, 'y', 'z')), pearson(rx.map((x, j) => ({ x, y: ry[j] }))), 1e-6);
  }
  near(C.partial(0.81, 0.9, 0.9), 0, 1e-12);
});

test('r and the line of the tool are Pearson’s r and least squares, also with weights', () => {
  const L = X.make(X.CASES[1]); near(C.corr(L), pearson([...L]), 1e-12); near(C.corr(L, u => u.k < 2 ? 1 : 0), pearson([...L].filter(u => u.k < 2)), 1e-12);
  const q = C.line(L); near(q.m, pearson([...L]), 1e-9); near(q.k, 0, 1e-9); // both in standard units: slope = r
});

test('each case shows its own thing in the gate, at every one of its five steps', () => {
  const want = { towns: 'gone', reading: 'less', fires: 'turned', music: 'same', lamps: 'same' };
  for (const c of X.CASES) { const L = X.make(c), all = pearson([...L]); assert.ok(Math.abs(all) > 0.6, c.id); assert.equal(c.steps.length, 5);
    for (let k = 0; k < 5; k++) { const r = pearson([...L].filter(u => u.k === k)); assert.equal(C.read(L, k, k).verdict, want[c.id]); if (want[c.id] === 'gone') assert.ok(Math.abs(r) < 0.2); if (want[c.id] === 'turned') assert.ok(r * all < 0 && Math.abs(r) > 0.3); if (want[c.id] === 'less') assert.ok(r * all > 0 && Math.abs(r) < 0.78 * Math.abs(all) && Math.abs(r) > 0.3); if (want[c.id] === 'same') assert.ok(r / all > 0.9); } }
});

test('the coin: halves start level, X no longer depends on Z, and Y follows only where the story has the arrow', () => {
  const follows = { towns: 0, reading: 1, fires: -1, music: -1, lamps: 0 };
  for (const c of X.CASES) { const L = X.make(c), P = [...C.push(L, 1)], gap = l => avg(l.filter(u => u.coin > 0).map(u => u.y)) - avg(l.filter(u => u.coin < 0).map(u => u.y));
    near(gap([...L]), 0, 0.081, c.id); near(pearson(P, 'x', 'z'), 0, 0.17, c.id); assert.ok(follows[c.id] ? gap(P) * follows[c.id] > 1 : Math.abs(gap(P)) < 0.09, `${c.id} ${gap(P)}`);
    if (!follows[c.id]) P.forEach((u, i) => near(u.y, L[i].y, 1e-12)); near(pearson([...C.push(L, 0)]), pearson([...L]), 1e-12); }
});

test('the signs and the line under the picture agree with the dots', () => {
  for (const c of X.CASES) { const L = X.make(c);
    for (let lo = 0; lo < 5; lo++) for (let hi = lo; hi < 5; hi++) {
      const r = pearson([...L].filter(u => u.k >= lo && u.k <= hi)), t = X.sentence(c, L, { tab: 'gate', lo, hi }, r), E = X.stories(L, { lo, hi }); assert.ok(t.includes(X.f2(r)), t); assert.doesNotMatch(t, /NaN|undefined/);
      if (lo !== hi) assert.deepEqual({ ...E }, { ab: 'ok', ba: 'ok', z: 'ok' }); }
    const E = X.stories(L, { t: 1 }); assert.equal(E.ab, ['reading', 'fires', 'music'].includes(c.id) ? 'yes' : 'out'); assert.deepEqual({ ...X.stories(L, { t: 0.5 }) }, { ab: 'ok', ba: 'ok', z: 'ok' });
    for (const t of [0, 0.5, 1]) assert.doesNotMatch(X.sentence(c, L, { tab: 'step', t, lo: 0, hi: 4 }, 0.1), /NaN|undefined/); }
});

test('every kind of problem has many different ones', () => {
  const least = { mystery: 1000, inside: 800, third: 100, arrows: 600, claim: 400, check: 65 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + (t.value === 'third' ? [...p.options.map(o => o.t)].sort() : t.value === 'mystery' ? p.answer + p.pic.cloud[0].x : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'third-variable-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
