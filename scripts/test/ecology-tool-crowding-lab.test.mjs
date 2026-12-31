/* Crowding Lab: the notes' turtles, every combination of switches against a walk in small steps, the sentences against the numbers, the two
   islands counted, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { check, meet, years, seedOf } from '../lib/ecology-tool-checks/crowding-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('crowding-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'crowding-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const all = []; for (let m = 0; m < 32; m++) { const on = {}; X.SW.forEach((s, i) => { if (m >> i & 1) on[s.id] = true; }); all.push(on); }
const f = L => ({ b: n => X.b(L, n), d: n => X.d(L, n) });

test('the turtles of the notes: 0.24 - 0.0004N against 0.08 holds 400, against 0.12 holds 300', () => { near(X.cap({ b0: 0.24, be: 0.0004, d0: 0.08, de: 0 }), 400, 1e-9); near(X.cap({ b0: 0.24, be: 0.0004, d0: 0.12, de: 0 }), 300, 1e-9); });

test('every combination of the five switches: K is where the lines cross, and from both sides the birds end there', () => {
  for (const on of all) { const L = X.lines(on), k = X.cap(L); if (on.flat) { assert.equal(k, null); assert.ok(X.b(L, 90) > X.d(L, 90)); continue; } near(k, meet(f(L)), 1e-6); for (const n of [2, 100]) { near(years(f(L), n, 60), k, 0.05); near(X.at(L, n, 60), k, 0.05); } assert.ok(k > 10 && k < 90); }
});

test('the walk is the exact logistic curve', () => { for (const on of all) for (const n of [2, 10, 50, 100]) for (const t of [0.5, 2]) { const L = X.lines(on); near(X.at(L, n, t), years(f(L), n, t, 0.0005), 0.05, JSON.stringify(on)); } });

test('each switch moves K the way its sentence says, and the usual island has K = 50', () => {
  const k = on => X.cap(X.lines(on)); near(k({}), 50, 1e-9); near(k({ food: true }), 75, 1e-9); near(k({ nests: true }), 25, 1e-9); near(k({ cold: true }), 35, 1e-9); assert.equal(Math.round(k({ sick: true })), 32);
  const at0 = on => [X.lines(on).b0, X.lines(on).d0], base = at0({}); assert.deepEqual([...at0({ nests: true })], [...base]); assert.deepEqual([...at0({ sick: true })], [...base]); // steeper lines start at the same place
});

test('the sentence names the K and the rates of the picture', () => {
  for (const on of all) for (const n of [5, 30, 50, 95]) for (const what of ['drag', ...X.SW.map(s => s.id)]) { const L = X.lines(on), t = X.say(L, on, what, n), k = X.cap(L); assert.doesNotMatch(t, /NaN|undefined|null/); if (k == null) { assert.match(t, /no K/); continue; } assert.ok(t.includes('K = ' + Math.round(k)), t); const m = t.match(/With (\d+) birds.*?\[\[up\|([\d.]+) births.*?\[\[dn\|([\d.]+) deaths/); if (m) { near(+m[2], X.b(L, +m[1]), 0.0051); near(+m[3], X.d(L, +m[1]), 0.0051); assert.equal(+m[1] < k, t.includes('rose')); } }
});

test('one hard event: the frost takes the same share of both islands, the other two do not, and the sentence has the shares', () => {
  for (const e of X.EVENTS) { const s = e.dead.map((d, i) => d / X.TWO[i]); assert.equal(Math.abs(s[0] - s[1]) > 0.01, e.dep, e.id); assert.ok(e.dead[1] > e.dead[0]); const t = X.sayEvent(e.id); for (const v of s) assert.ok(t.includes(Math.round(v * 100) + '%'), t); }
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['250', 250], ['K = 250 voles', 250], ['1,200', 1200], ['−0.12', -0.12], ['-9 a year', -9], ['0,3', 0.3], ['12%', 0.12], ['.4', 0.4]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no choice is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + JSON.stringify(p.L || p.rows)); keys[p.key] = (keys[p.key] || 0) + 1; } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); if (t.value === 'next') assert.ok(Math.max(...Object.values(keys)) < 1500 * 0.4, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
