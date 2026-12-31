/* Regression to the Mean Lab: its 80 people and their second scores against the classic result, the halves of the fair test, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, recount, avg, seedOf } from '../lib/intropsychology-tool-checks/regression-mean-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('regression-mean-lab'), P = [...X.people()], z1 = P.map(p => p.z);
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), sd = l => Math.sqrt(avg(l.map(x => (x - avg(l)) ** 2))), corr = (a, b) => avg(a.map((x, i) => (x - avg(a)) * (b[i] - avg(b)))) / sd(a) / sd(b);

test('80 people, highest first, mean 0 and SD 1', () => { assert.equal(P.length, 80); near(avg(z1), 0, 1e-9); near(sd(z1), 1, 1e-9); for (let i = 1; i < 80; i++) assert.ok(z1[i] < z1[i - 1]); });

test('the whole group keeps its average and its spread, and two scores correlate at rho', () => {
  for (const rho of [0, 0.25, 0.5, 0.75, 1]) for (let s = 1; s <= 25; s++) { const z2 = [...X.deal(s * 17, rho).z2]; near(avg(z2), 0, 0.02, `mean ${rho}`); near(sd(z2), 1, 0.02, `sd ${rho}`); near(corr(z1, z2), rho, 0.02, `r ${rho}`); }
});

test('a picked group ends on average at rho times its first score (400 deals), high and low, whoever is picked', () => {
  for (const rho of [0, 0.3, 0.5, 0.8]) for (const n of [5, 12, 30]) for (const side of ['high', 'low']) { const L = Array.from({ length: 400 }, (_, s) => X.study({ n, side, rho, seed: s + 1 })); near(avg(L.map(q => q.a2)), rho * L[0].a1, 0.05, `${rho} ${n} ${side}`); assert.ok(side === 'low' ? L[0].a1 < 0 : L[0].a1 > 0); }
});

test('with no luck nothing moves; with everybody picked nothing falls', () => { const a = X.study({ n: 11, rho: 1, seed: 3 }); near(a.a2, a.a1, 1e-9); const b = X.study({ n: 80, rho: 0.5, seed: 3 }); near(b.a1, 0, 1e-9); near(b.a2, 0, 0.02); });

test('the two halves are the picked people, split by coin, and only the cure makes a gap', () => {
  const G = [0, -2 / X.SD].map(eff => Array.from({ length: 300 }, (_, s) => X.study({ n: 21, rho: 0.5, seed: s + 1, eff, split: true }))); near(avg(G[0].map(q => q.gap)), 0, 0.05); near(avg(G[1].map(q => q.gap)), -2 / X.SD, 0.05);
  for (const q of G[1].slice(0, 30)) { assert.deepEqual([...q.a, ...q.b].sort((x, y) => x - y), Array.from({ length: 21 }, (_, i) => i)); assert.ok(Math.abs(q.a.length - q.b.length) === 1); const k = recount(P, q); near(k.a2, q.a2, 1e-9); near(k.b2, q.b2, 1e-9); }
});

test('the typical deal shows what a large study would', () => { for (let s = 1; s <= 30; s++) { const q = X.typical({ n: 20, side: 'high', rho: 0.5, split: true, eff: -1 }, s * 1000, 0.06); near(q.a2, 0.5 * q.a1 - 1, 0.061); near(q.b2, 0.5 * q.b1, 0.061); } });

test('the line under the picture never praises the socks', () => {
  for (const kase of ['head', 'throws']) for (const tab of ['sell', 'fair']) for (const time of [0, 1]) for (const rho of [0, 0.5, 1]) for (const n of [5, 11, 45, 80]) { if (kase === 'throws' && (tab === 'fair' || n > 40)) continue; const q = X.study({ n, rho, seed: 5, split: tab === 'fair' }), w = X.study({ n, rho, seed: 5, side: 'low' }), t = X.sentence({ kase, tab, time, cure: 'socks' }, q, w); assert.doesNotMatch(t, /NaN|undefined|socks work/); assert.ok(t.length > 30 && t.length < 260, t); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['62.5', 62.5], ['62,5 points', 62.5], ['.4', 0.4], ['40%', 0.4]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('half'))); });

test('every kind of problem has many different ones', () => {
  const least = { predict: 450, cause: 500, most: 700, design: 55, spot: 400, steady: 150 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (t.value === 'most' ? p.options.map(o => o.t).join() : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'regression-mean-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
