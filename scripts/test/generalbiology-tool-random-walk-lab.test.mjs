/* Random Walk Lab: does the tank do what diffusion does although its rule knows nothing about sides? Then the times, the lines
   under the picture, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, seedOf } from '../lib/generalbiology-tool-checks/random-walk-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('random-walk-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'random-walk-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const go = (s, sec) => { for (let i = 0; i < sec * 50; i++) s.step(0.02); return s; };

test('no molecule is lost, none leaves the tank, and every crossing is counted once', () => {
  const s = X.sim(M.rng(3), { groups: [{ left: 30, right: 10 }], pore: X.PORE.wide }); for (let k = 0; k < 40; k++) { go(s, 1); assert.equal(s.at(null, -1) + s.at(null, 1), 40); assert.equal(30 - s.crossed.r + s.crossed.l, s.at(null, -1)); for (const p of s.P) assert.ok(Math.abs(p.x) <= 0.99 && p.y >= 0.02 && p.y <= X.H - 0.02 && p.x * p.s >= -X.GATE - 1e-9); } assert.equal(s.P.reduce((a, p) => a + p.n, 0), s.crossed.r + s.crossed.l);
});

test('a shut pore lets nothing through, and the molecules still move', () => { const s = X.sim(M.rng(4), { groups: [{ left: 20, right: 5 }], pore: 0 }), x = s.P.map(p => p.x); go(s, 30); assert.equal(s.crossed.r + s.crossed.l, 0); assert.ok(s.P.every((p, i) => p.x !== x[i])); });

test('steps have no direction: the marked one is as likely to go left as right, wherever it is', () => {
  for (const side of [-1, 1]) { let r = 0, n = 0; for (let i = 0; i < 4000; i++) { const s = X.sim(M.rng(i * 31 + 7), { groups: [{ left: side < 0 ? 1 : 0, right: side < 0 ? 0 : 1 }], pore: X.PORE.wide }); const p = s.P[0]; r += p.vx > 0; n++; } near(r / n, 0.5, 0.025); }
});

test('the crowd evens out, and at equilibrium equally many cross each way without stopping', () => {
  const s = go(X.sim(M.rng(11), { groups: [{ left: 1200, right: 0 }], pore: X.PORE.wide }), 90); near(s.at(null, 1), 600, 60); const w = s.win(); assert.ok(w.r > 250 && w.l > 250); near(w.r / w.l, 1, 0.12);
});

test('crossings from a side go with the number on it: twice as many there, twice as many leave', () => {
  let L = 0, R = 0, r = 0, l = 0; for (let k = 0; k < 6; k++) { const s = X.sim(M.rng(12 + k), { groups: [{ left: 1600, right: 800 }], pore: X.PORE.narrow }); go(s, 2); const a = { ...s.crossed }; for (let i = 0; i < 150; i++) { s.step(0.02); L += s.at(null, -1); R += s.at(null, 1); } r += s.crossed.r - a.r; l += s.crossed.l - a.l; } assert.ok(L / R > 1.6); near((r / l) / (L / R), 1, 0.15);
});

test('a wider pore is faster, and two dyes ignore each other', () => {
  const f = pore => go(X.sim(M.rng(5), { groups: [{ left: 800, right: 0 }], pore }), 10).at(null, 1); assert.ok(f(X.PORE.wide) > 1.5 * f(X.PORE.narrow));
  const both = go(X.sim(M.rng(6), { groups: [{ left: 800, right: 0 }, { left: 0, right: 800 }], pore: X.PORE.wide }), 10), alone = f(X.PORE.wide); near(both.at(0, 1), alone, 60); near(both.at(1, -1), alone, 60);
});

test('with 24 molecules the count at equilibrium is usually within 2 or 3 of 12', () => { near(X.wobble(24), 2.45, 0.01); const v = []; for (let i = 0; i < 160; i++) v.push(go(X.sim(M.rng(900 + i), { groups: [{ left: 12, right: 12 }], pore: X.PORE.wide }), 25).at(null, -1)); near(Math.sqrt(v.reduce((a, x) => a + (x - 12) ** 2, 0) / v.length), 2.45, 0.45); });

test('time grows with the square of the distance; the numbers agree with the notes', () => {
  near(X.time(10), 0.083, 0.001); near(X.time(1e4) / 3600, 23.1, 0.1); near(X.time(1e6) / 31557600, 26.4, 0.1); for (const u of X.STOPS) { near(X.time(10 * u) / X.time(u), 100, 1e-9); near(X.stretch(X.time(u)), u, u * 1e-9); assert.match(X.say(X.time(u)), /^[\d.]+ (ms|seconds?|minutes?|hours?|days?|years?)$/); assert.ok(X.like(X.time(u))); }
});

test('the lines under the picture are whole, and give no molecule a wish', () => {
  const ok = t => { const p = t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); assert.doesNotMatch(p, /undefined|NaN|[[\]|→—]|wants?\b|seeks?\b|tr(y|ies)\b/); assert.ok(p.length < 190, p); return p; };
  for (let n = 1; n <= 40; n += 3) for (let l = 0; l <= n; l++) for (const t of [1, 20]) for (const two of [false, true]) for (const pore of [0, X.PORE.wide]) { const p = ok(X.line({ left: l, right: n - l, win: { r: l % 9, l: n % 7 }, pore, t, two, from: [n, 0] })); if (/(More went from|more leave) the (left|right)/.test(p)) assert.equal(/(from|leave) the left/.test(p), l > n - l); if (/not because they aim/.test(p)) assert.ok((l % 9 - n % 7) * (2 * l - n) > 0, p); if (/about even/.test(p)) assert.ok(Math.abs(2 * l - n) <= Math.max(2, Math.sqrt(n))); }
  for (const a of X.STOPS) for (const b of [0, ...X.STOPS]) ok(X.farLine({ um: a, was: b }));
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['12', 12], ['about 0,25 s', 0.25], ['400 ms', 400], ['1,200', 1200], ['16 times', 16], ['750 µm', 750], ['8 minutes', 8], ['31 molecules', 31], ['1/4', 0.25]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('none'))); });

test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (p.start ?? '')); } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); } });

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
