/* Survival Curve Lab: its curve against the notes' worked tables (17.1 to 17.3), against a month by month recount and the course's own
   calculator, what one person can do to the curve, the words under the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, walk, seedOf } from '../lib/biostatistics-tool-checks/survival-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X, Calc } = runtime('survival-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`);
const some = (n, k, T, seed) => { const r = M.rng(seed); return Array.from({ length: k }, () => Array.from({ length: n }, () => ({ t: 1 + Math.floor(r() * T), e: r() < 0.55 }))); };

test('the ten kidney stone patients of the notes', () => {
  const L = X.SETS[0].L, K = X.km(L, 18); assert.deepEqual([...K.rows].map(r => [r.t, r.n, r.d, +r.S.toFixed(3)]), [[3, 10, 1, 0.9], [6, 8, 2, 0.675], [10, 5, 1, 0.54], [13, 4, 1, 0.405]]);
  assert.equal(X.median(L, 18), 13); near(K.S[12], 0.54); assert.equal(X.km(X.drop(L), 18).S[18], 0); near(X.km(X.never(L, 18), 18).S[18], 0.5);
});

test('the migraine trial of the notes: 3 against 5.42 expected, V 1.55, chi-square 3.76, p 0.05', () => {
  const s = X.SETS2[0], q = X.logrank(s.a, s.b); assert.equal(q.oa, 3); assert.equal(q.ob, 5); near(q.ea, 5.42, 0.005); near(q.eb, 2.58, 0.005); near(q.V, 1.55, 0.005); near(q.chi, 3.76, 0.005); near(q.p, 0.053, 0.001);
  assert.deepEqual([...q.rows].map(r => +r.ea.toFixed(3)), [0.5, 0.545, 0.6, 0.556, 0.667, 0.8, 0.75, 1]);
});

test('any ten people: the curve is that of a month by month recount and of BstCalc, only falls, and has a step at each event month and nowhere else', () => {
  for (const L of some(10, 400, 18, 5)) { const K = X.km(L, 18), W = walk(L, 18); K.S.forEach((s, i) => near(s, W.S[i])); if (K.rows.length) near(K.S[18], Calc.kaplan([...K.rows].map(r => [r.d, r.n]))); for (let t = 1; t <= 18; t++) assert.equal(K.S[t] < K.S[t - 1] - 1e-12, L.some(p => p.e && p.t === t), `month ${t}`); }
});

test('nobody leaves: the curve is the plain share still free', () => { for (const L of some(10, 100, 18, 6)) { const E = L.map(p => ({ t: p.t, e: true })), S = X.km(E, 18).S; S.forEach((s, t) => near(s, E.filter(p => p.t > t).length / 10)); } });

test('a leaver moves only the steps that lie between; earlier makes them bigger, never a new one', () => {
  for (const L of some(10, 400, 18, 7)) { const i = L.findIndex(p => !p.e), a = X.km(L, 18); if (i < 0) continue; for (let t = 1; t <= 18; t++) { const N = L.map((p, j) => j === i ? { t, e: false } : p), b = X.km(N, 18); assert.deepEqual([...b.rows].map(r => r.t), [...a.rows].map(r => r.t)); a.rows.forEach((r, k) => assert.equal(b.rows[k].n - r.n, (r.t <= t) - (r.t <= L[i].t))); } }
});

test('the shortcuts lie on both sides of the right curve', () => { for (const L of some(10, 300, 18, 8)) { if (!L.some(p => p.e)) continue; const k = X.km(L, 18).S, d = X.km(X.drop(L), 18).S, n = X.km(X.never(L, 18), 18).S, g = X.km(X.gone(L, 18), 18).S; k.forEach((s, t) => assert.ok(d[t] <= s + 1e-9 && n[t] >= s - 1e-9 && g[t] <= s + 1e-9)); } });

test('log-rank agrees with BstCalc, and the shares add up to all events', () => { for (const L of some(12, 200, 20, 9)) { const q = X.logrank(L.slice(0, 6), L.slice(6)); near(q.ea + q.eb, q.oa + q.ob); if (q.V > 1e-9) { const c = Calc.logrank([...q.rows].map(r => [r.da, r.na, r.db, r.nb])); near(q.chi, c.chi2, 1e-6); near(q.p, c.p, 1e-6); } } });

test('the line under the picture says what the change did', () => {
  for (const L of some(10, 200, 18, 10)) for (const i of [0, 4]) for (const N of [{ t: 3, e: false }, { t: 12, e: false }, { t: 18, e: false }, { t: 7, e: true }]) {
    const B = L.map((p, j) => j === i ? N : p), s = X.say(L, B, i, 18, 'Ana'), a = X.km(L, 18), b = X.km(B, 18); if (!s) { assert.ok(L[i].t === N.t && L[i].e === N.e); continue; } assert.doesNotMatch(s, /NaN|undefined/);
    if (/stays as it was/.test(s)) assert.ok(X.same(a, b), s); const m = /at month (\d+) only (\d+) are at risk, not (\d+)/.exec(s) || /counts at month (\d+): (\d+) at risk, not (\d+)/.exec(s); if (m) { assert.equal(b.rows.find(r => r.t === +m[1]).n, +m[2]); assert.equal(a.rows.find(r => r.t === +m[1]).n, +m[3]); }
    const d = /from (\d+)% to (\d+)%/.exec(s); if (d) { near(b.S[7] * 100, +d[2], 0.51); near(b.S[6] * 100, +d[1], 0.51); }
  }
});

test('typed shares are read forgivingly', () => { for (const [s, v] of [['0.54', 0.54], ['.54', 0.54], ['54%', 0.54], ['54', 0.54], ['0,54', 0.54], ['5/9', 5 / 9], ['about 54 percent', 0.54]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('half'))); assert.equal(X.readNum('7 people', true), 7); });

test('every kind of problem has hundreds of different ones, and choices are not lopsided', () => {
  for (const t of X.TYPES) { const seen = new Set(), ans = {}; for (let i = 1; i <= 900; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.pic.L.map(X.mark).join()); if (p.answer) ans[p.answer] = (ans[p.answer] || 0) + 1; } assert.ok(seen.size > 850, `${t.value}: ${seen.size}`); if (['change', 'shortcut'].includes(t.value)) for (const k in ans) assert.ok(ans[k] > 90 && ans[k] < 400, `${t.value} ${JSON.stringify(ans)}`); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'survival-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
