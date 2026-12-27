/* Growth Curve Lab: its model (microbiology/assets/tools/math/growth-curve-lab.js) against closed formulas and a separate
   RK4 run of the flask, the claims its words make, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, flask, seedOf } from '../lib/microbiology-tool-checks/growth-curve-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('growth-curve-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'tools', 'growth-curve-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, r, m) => assert.ok(Math.abs(a / b - 1) <= r, `${m || ''} ${a} vs ${b}`);
const T = [0, 1, 1.9, 3, 5, 7, 9, 10, 14, 20, 26, 30];

test('the flask matches a separate RK4 run, with and without a drug', () => {
  const setups = [20, 30, 60].flatMap(g => [1 / 16, 1 / 4, 1].map(food => ({ g, food }))).concat(['stop', 'burst', 'kill'].flatMap(type => [0, 1, 6, 8.5, 12, 24].map(at => ({ g: 30, food: 1, drug: { type, at } }))));
  for (const o of setups) { const c = X.culture(o); flask(o, T).forEach(e => { const a = X.at(c, e.t); if (e.L > 1) near(a.L, e.L, 0.06, JSON.stringify(o) + e.t); near(Math.max(a.W, 1), Math.max(e.W, 1), 0.06, 'whole ' + JSON.stringify(o) + e.t); assert.ok(Math.abs(a.food - e.food) < 0.03); }); }
});

test('log phase is N0 x 2^(t/g), the measured g is the set g, and the top is the food', () => {
  for (const g of [20, 30, 60]) {
    const c = X.culture({ g }), a = X.at(c, 3).L, b = X.at(c, 5).L; near(a, 1e5 * 2 ** (60 / g), 0.03); near(X.measure(a, b, 2).g, g, 0.01); assert.ok(X.straight(c, 3, 5));
    assert.ok(!X.straight(c, 1, 5)); assert.ok(X.measure(X.at(c, 0).L, b, 5).g > g * 1.3, 'the lag makes g too long'); assert.ok(!X.straight(c, 3, c.stat + 3)); near(X.at(c, c.stat + 2).L, 2e9, 0.01);
  }
});

test('4 times the food is 2 more doublings and moves the bend by 2 g', () => {
  for (const g of [20, 30, 60]) for (const f of [1 / 16, 1 / 4]) { const a = X.culture({ g, food: f }), b = X.culture({ g, food: f * 4 }); near(X.at(b, b.stat + 2).L / X.at(a, a.stat + 2).L, 4, 0.01); assert.ok(Math.abs(b.stat - a.stat - 2 * g / 60) < 0.06, `${b.stat - a.stat}`); }
});

test('the drugs do what the words say', () => {
  const at = (type, when, t) => X.at(X.culture({ g: 30, drug: { type, at: when } }), t), plain = t => X.at(X.culture({ g: 30 }), t);
  near(at('stop', 6, 7).L, at('stop', 6, 24).L, 0.001); // flat, none killed
  assert.ok(at('burst', 6, 9).L < 2e4 && X.cloud(at('burst', 6, 9).W) < 0.01); // falls and clears
  assert.ok(at('kill', 6, 9).L < 1e5 && at('kill', 6, 9).W > 2.4e7); // falls, still cloudy
  near(at('burst', 12, 15).L, plain(15).L, 0.01); near(at('stop', 12, 15).L, plain(15).L, 0.01); assert.ok(at('kill', 12, 15).L < plain(15).L / 500); // resting cells
  near(at('burst', 0.5, 1.5).L, 1e5, 0.01); assert.ok(at('burst', 0.5, 5).L < 100); // waits for growth
  const r = g => { const c = X.culture({ g, drug: { type: 'burst', at: 4 } }); return Math.log(X.at(c, 5).L / X.at(c, 6).L); }; near(r(30) / r(60), 2, 0.02); // killing follows the growth rate
  assert.equal(X.phase(X.culture({ g: 30, drug: { type: 'burst', at: 12 } }), 13), 'noeffect'); assert.equal(X.phase(X.culture({ g: 30, drug: { type: 'burst', at: 1 } }), 1.5), 'waits');
});

test('the broth looks clear until about 10 million cells per mL', () => { assert.ok(X.cloud(1e6) < 0.02 && X.cloud(1e7) < 0.2 && X.cloud(1e8) > 0.7 && X.cloud(1e9) > 0.99); });

test('numbers as words', () => { assert.equal(X.sci(9.96e6), '1.0 × 10<sup>7</sup>'); assert.equal(X.sciT(2.5e8), '2.5 × 10⁸'); assert.equal(X.sciSay(1e5), '1.0 times 10 to the 5'); });

test('worked problems of the notes', () => { const m = X.measure(3e3, 9.6e4, 2.5); near(m.n, 5, 1e-9); near(m.g, 30, 1e-9); near(X.measure(500, 90000, 5).g, 40, 0.01); });

test('the shipped data passes: 300 problems of every type', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const plant = (type, f) => { const p = arr(X.generate(M.rng(seedOf(4)), type)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, type); };
  plant('measure', p => { p.key *= 1.2; }); plant('count', p => { p.key *= 2; }); plant('lag', p => { p.key += 1; });
  plant('phase', p => { const o = p.options.find(x => !x.ok); p.options.forEach(x => { x.ok = x === o; }); p.answer = o.id; }); plant('change', p => { const o = p.options.find(x => !x.ok); p.options.forEach(x => { x.ok = x === o; }); p.answer = o.id; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /measure/.test(e)));
});

test('a wrong value gets the reason that fits it', () => {
  const p = { type: 'measure', key: 30, cult: { g: 30, lag: 2, food: 1 } }, c = X.culture(p.cult), m = X.measure(X.at(c, 0).L, X.at(c, 6).L, 6);
  assert.match(X.grade(p, { v: m.g, A: 0, B: 6 }).why[0], /The lag counts/); assert.match(X.grade(p, { v: 180 / 64, A: 3, B: 6 }).why[0], /fold increase/); assert.ok(X.grade(p, { v: 0.5, A: 3, B: 6 }).blank);
});

test('the problems vary', () => {
  for (const [t, least] of [['measure', 100], ['count', 100], ['lag', 60], ['phase', 100], ['change', 60]]) { const s = new Set(); for (let i = 1; i <= 300; i++) { const p = X.generate(M.rng(seedOf(i)), t); s.add(JSON.stringify([p.cult, p.mark, p.first, p.a])); } assert.ok(s.size >= least, `${t}: ${s.size}`); }
});
