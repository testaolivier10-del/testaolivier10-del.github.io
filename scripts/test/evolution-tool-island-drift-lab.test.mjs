/* Island Drift Lab: its islands against the known results of the island model (Wright), run many times over, the notes' worked
   numbers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/evolution-tool-checks/_shared.mjs';
import { check, count, avg, seedOf } from '../lib/evolution-tool-checks/island-drift-lab.mjs';
import { ROOT, loadMap } from '../lib/evolution-build.mjs';

const { M, model: X } = runtime('island-drift-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'evolution', 'data', 'tools', 'island-drift-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const run = (N, V, gens, seed) => { const r = M.rng(seed); let p = X.start(N); for (let g = 1; g <= gens; g++) p = X.breed(X.land(p, X.flights(N, V, g, r)), r); return p.map(X.freq); };

test('nobody crosses: with many islands FST follows 1 - (1 - 1/2N)^t, and with six it is the exact value for six', () => {
  for (const N of X.NS) { const e = X.expected(N, 0, 40, 1e7); for (const t of [1, 10, 40]) near(e[t].F, 1 - (1 - 1 / (2 * N)) ** t, 1e-5); const F = 1 - (1 - 1 / (2 * N)) ** 40; near(X.expected(N, 0, 40)[40].F, (F - F / 6) / (1 - F / 6), 1e-9); }
});

test('visitors: with many large islands the long run is 1 / (4Nm + 1), whatever N', () => {
  for (const N of [1000, 2000]) for (const V of [1, 2, 4]) near(X.longRun(N, V, 3000), 1 / (4 * V + 1), 0.0015, `${N} ${V}`);
});

test('the drawn butterflies agree with the exact expectation (700 runs each)', () => {
  for (const [N, V, gens] of [[10, 0, 12], [10, 1, 24], [20, 2, 24], [5, 0.5, 14], [30, 4, 16]]) {
    let hs = 0, ht = 0; for (let k = 0; k < 700; k++) { const c = count(run(N, V, gens, 31 * k + 7)); hs += c.hs; ht += c.ht; } const e = X.expected(N, V, gens)[gens];
    near(hs / 700, e.HS, 0.014, `HS ${N} ${V}`); near(ht / 700, e.HT, 0.014, `HT ${N} ${V}`); near(1 - hs / ht, e.F, 0.025, `FST ${N} ${V}`);
  }
});

test('drift has no direction: the average over many runs stays at one half, and nobody is lost in flight', () => {
  const all = []; for (let k = 0; k < 600; k++) all.push(avg(run(10, 1, 10, 7907 * k + 11))); near(avg(all), 0.5, 0.02);
  for (const N of X.NS) for (const V of X.VS) { const r = M.rng(N * 100 + V), p = X.start(N), f = X.flights(N, V, 1, r), q = X.land(p, f); assert.equal(f.length, 6 * Math.ceil(V)); assert.ok(f.every(x => x.from !== x.to)); assert.deepEqual(plainSort(q), plainSort(p)); q.forEach(a => assert.equal(a.length, N)); assert.ok(p.every(a => X.freq(a) === 0.5)); }
});
const plainSort = p => JSON.stringify([...p].flatMap(a => [...a]).sort());

test('one net: every pair of islands counted by hand, and the notes’ two ponds give 16 instead of 25', () => {
  const two = X.net(1, 4); assert.deepEqual([two.seen, two.want, two.miss], [16, 25, 9]);
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const n = X.net(a, b), c = count([a / 5, b / 5]); assert.equal([...n.all].reduce((x, y) => x + y), 50); assert.equal(2 * n.all[0] + n.all[1], 10 * (a + b)); near(n.want, 50 * c.ht, 1e-9); if (c.f != null) near(n.miss / n.want, c.f, 1e-9); }
  near(count([0.2, 0.5, 0.8]).f, 0.24, 1e-9); near(X.stats([0.2, 0.5, 0.8]).F, 0.24, 1e-9);
});

test('the cause line and the takeaway name the setting, long and short', () => {
  for (const N of X.NS) for (const V of X.VS) { for (const short of [false, true]) { const t = X.chain(N, V, short).map(o => o.t).join(' '); assert.ok(t.includes(V ? X.f2(X.longRun(N, V)) : 'heads for 1'), t); assert.doesNotMatch(t, /NaN|undefined/); } for (const ps of [[1, 1, 1, 1, 1, 1], [0, 1, 0.5, 0.2, 0.3, 0.9]]) assert.doesNotMatch(X.takeaway(N, V, X.stats(ps)), /NaN|undefined/); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['0.24', 0.24], ['FST = ,24', 0.24], ['24%', 0.24], ['9/25', 0.36], ['1,250', 1250], ['m=.02', 0.02]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has many different ones', () => {
  const least = { fst: 900, net: 400, flow: 500, time: 250, cause: 900, explain: 300, make: 100 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + JSON.stringify([p.start, (p.options || []).map(o => o.t).sort()])); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
