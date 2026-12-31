/* True n Lab: its plants and chambers counted again, both tests against the course's calculator and the notes' trout (13.5), how often each count is
   fooled (simulated again), the words under the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, avg, sd, seedOf } from '../lib/biostatistics-tool-checks/true-n-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X, Calc } = runtime('true-n-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`);

test('a study: 30 plants a side whatever the chambers, chamber means are the means of their plants, both tests agree on the gap', () => {
  const r = M.rng(5); for (const k of X.KS) for (const icc of X.ICC) { const g = X.study(k, icc, r); for (const s of [0, 1]) { assert.equal(g.v[s].length, 30); assert.equal(g.u[s].length, k); g.u[s].forEach((u, j) => near(u, avg([...g.v[s]].slice(j * 30 / k, (j + 1) * 30 / k)))); } near(g.a.d, avg([...g.v[0]]) - avg([...g.v[1]])); assert.equal(g.a.df, 58); if (k === 1) assert.equal(g.b, null); else { near(g.b.d, g.a.d); assert.equal(g.b.df, 2 * k - 2); } if (k === 30) near(g.b.p, g.a.p); }
});

test('the t-test is the one of the notes: eight tanks of trout, t 3.06 with 6 df, p 0.022', () => { const q = X.test([17, 21, 22, 20], [12, 15, 18, 15]); near(q.t, 3.06, 0.005); assert.equal(q.df, 6); near(q.p, 0.022, 0.0006); near(q.p, Calc.tP(q.t, 6)); assert.equal(X.test([1], [2]), null); });

test('moving the knob keeps the same plants: only what they share changes', () => { const L = X.fromSeed(9), a = X.grow(1, 0, L), b = X.grow(30, 0, L); assert.deepEqual([...a.v[0]], [...b.v[0]]); });

test('scatter: the total stays, and the chambers have the share they should', () => { for (const icc of [0, 0.3, 0.5]) { const r = M.rng(3), v = [], u = []; for (let i = 0; i < 700; i++) { const g = X.study(15, icc, r); v.push(...g.v[0]); u.push(...g.c[0]); } near(sd(v), 4.2, 0.08); near(sd(u) ** 2, icc, 0.03); } });

test('false alarms: the table holds when it is run again, and counting chambers stays near 5', () => {
  const r = M.rng(2027), n = 3000; X.ICC.forEach((icc, i) => X.KS.forEach((k, j) => { const L = X.many(k, icc, n, r), a = 100 * X.alarms(L, 'a') / n, b = 100 * X.alarms(L, 'b') / n; near(a, X.ALARM[i][j], 3, `icc ${icc}, k ${k}`); if (k > 1) near(b, 5, 1.6, `chambers, icc ${icc}, k ${k}`); }));
});

test('the first example: every count of plants up to five chambers is fooled, no count of chambers is', () => { const s = X.SETS[0], L = X.fromSeed(s.seed); for (const k of X.KS) { const g = X.grow(k, s.icc, L); assert.equal(g.a.p < 0.05, k <= 5, `k ${k} p ${g.a.p}`); if (g.b) assert.ok(g.b.p > 0.05); } for (const s of X.SETS) { const g = X.grow(s.k, s.icc, X.fromSeed(s.seed), s.kind); assert.equal(g.a.p < 0.05, !['all', 'alike'].includes(s.id), s.id); } });

test('the line under the picture never says that the pack works, and says no test where there is none', () => {
  const r = M.rng(8); for (const kind of ['plant', 'fish', 'mouse']) for (const k of X.KS) for (let i = 0; i < 40; i++) { const g = X.study(k, 0.4, r, kind), t = X.say(g, kind); assert.doesNotMatch(t, /NaN|undefined/); if (k === 1) assert.match(t, /No test can/); else if (k < 30 && g.a.p < 0.05 && g.b.p >= 0.05) assert.match(t, /no sign/); else if (k < 30 && g.a.p < 0.05) assert.match(t, /Both counts are fooled/); else if (k < 30) assert.match(t, /This time neither|This time/); const m = X.sayMany(X.many(k, 0.4, 100, r), k, kind); assert.doesNotMatch(m, /NaN|undefined/); }
});

test('every kind of problem has many different ones', () => { const least = { what: 500, can: 350, avg: 850, pay: 850, rep: 20, slip: 600, alarm: 40 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (t.value === 'pay' ? p.options.map(o => o.t).join() : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });

test('answers are not lopsided', () => { for (const t of ['can', 'slip', 'rep', 'alarm']) { const n = {}; for (let i = 1; i <= 900; i++) { const a = X.generate(M.rng(seedOf(i)), t).answer; n[a] = (n[a] || 0) + 1; } for (const k in n) assert.ok(n[k] > 90 && n[k] < 560, `${t} ${JSON.stringify(n)}`); } });

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'true-n-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
