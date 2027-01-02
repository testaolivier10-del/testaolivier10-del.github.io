/* Breeder Lab: its harvests counted pair by pair against h2 = VA / VP and R = h2 S, its generations against the breeder's equation on
   average, the notes' worked numbers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/evolution-tool-checks/_shared.mjs';
import { check, harvestOf, avg, seedOf } from '../lib/evolution-tool-checks/breeder-lab.mjs';
import { ROOT, loadMap } from '../lib/evolution-build.mjs';

const { M, model: X } = runtime('breeder-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'evolution', 'data', 'tools', 'breeder-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const varOf = l => avg(l.map(x => (x - avg(l)) ** 2));

test('every field and every fence: the slope through the 40 pairs is h2, and the kept pairs’ young gain h2 x S', () => {
  for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) {
    const q = harvestOf(X, f, c), h = X.HS[f]; assert.equal(q.kept.length, X.KEEP[c]); near(q.b, h, 0.002, `slope ${f}`); near(q.S, q.H.S, 0.002); near(q.R, h * q.S, 0.01, `R ${f} ${c}`); near(q.H.R, q.R, 0.01);
    near(h, X.VA / (X.VA + q.H.VE), 1e-12); near(varOf(q.all.map(p => p[0])), (X.VA + q.H.VE) / 2, 0.02, 'variance of pair means'); // half the variance of single plants
  }
});

test('a patchier field moves the parents and nothing else; a stricter fence always gains more', () => {
  const by = f => [...X.pairs(f)].sort((a, b) => a.i - b.i); for (let f = 1; f < 5; f++) by(f).forEach((p, i) => { const q = by(0)[i]; assert.equal(p.y, q.y); assert.equal(p.a, q.a); near(p.x - p.luck, q.x, 1e-9); });
  for (let f = 0; f < 5; f++) for (let c = 1; c < 5; c++) assert.ok(X.harvest(f, c).R > X.harvest(f, c - 1).R);
});

test('one generation of the 60 plants follows the breeder’s equation on average, and genes only ever stop varying', () => {
  for (const keep of X.KEEPN) { let R = 0, W = 0; for (let s = 1; s <= 250; s++) { const a = X.begin(s), b = X.next(a, keep, s); R += b.R; W += b.want; near(a.mean, 20, 1e-9); assert.equal(b.plants.length, 60); near(avg(b.plants.map(p => p.w)), b.mean, 1e-9); } near(R / W, 1, 0.06, `keep ${keep}`); }
  for (const keep of X.KEEPN) { let p = X.begin(4); for (let g = 0; g < X.GENS; g++) { const q = X.next(p, keep, 4); p.freq.forEach((f, l) => { if (f === 0 || f === 1) assert.equal(q.freq[l], f); }); assert.ok(q.left <= p.left); p = q; } }
});

test('strict selection gains fast and then stalls; the shown run is like the average of 60', () => {
  const run = (s, k) => { let p = X.begin(s); const h = [p.mean]; for (let g = 0; g < 12; g++) { p = X.next(p, k, s); h.push(p.mean); } return h; };
  for (const k of X.KEEPN) { const all = []; for (let s = 1; s <= 60; s++) all.push(run(s, k)); run(4, k).forEach((m, g) => near(m, avg(all.map(h => h[g])), 1.1, `keep ${k} generation ${g}`)); if (k === 6) { const m = all[0].map((_, g) => avg(all.map(h => h[g]))); assert.ok(m[4] - m[0] > 3.5 * (m[12] - m[8])); } }
});

test('the notes’ numbers: finches 0.41 mm, mustard 0.28', () => { near(0.78 * (9.84 - 9.31), 0.41, 0.005); const p = { rows: [{ m: 40, s: 36 }, { m: 39, s: 35 }], last: 37.8 }; near((p.last - 40) / p.rows.reduce((a, r) => a + r.s - r.m, 0), 0.275, 1e-9); });

test('the cause lines and takeaways are whole', () => {
  for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) { const H = X.harvest(f, c); for (const short of [false, true]) { const t = X.chain(H, short).map(o => o.t).join(' '); assert.doesNotMatch(t, /NaN|undefined/); if (c) assert.ok(t.includes(X.f1(H.S)) && t.includes(X.f1(H.R)), t); } assert.doesNotMatch(X.takeaway(H), /NaN|undefined|-/); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['0.4', 0.4], ['−5,5 cm', -5.5], ['h² = 40%', 0.4], ['3/12', 0.25], ['21.5kg', 21.5], ['4 generations', 4]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('heavy'))); });

test('every kind of problem has many different ones', () => {
  const least = { next: 1000, slope: 200, real: 900, var: 700, plan: 900, explain: 250, make: 200 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + JSON.stringify([p.start, (p.options || []).map(o => o.t).sort()])); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
