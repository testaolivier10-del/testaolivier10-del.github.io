/* Predator-Prey Lab: the worked problems of the notes, the forest of Explore against plain small steps by separate code, its sentences, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { balance, check, fades, push, run, seedOf } from '../lib/ecology-tool-checks/predator-prey-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('predator-prey-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'predator-prey-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the lizards and the mites of the notes', () => { const l = { r: 0.6, a: 0.03, h: 0, c: 0.005, m: 0.12 }, b = X.bal(l), v = X.rate(l, [1000, 25]); near(b.N, 800, 1e-6); near(b.P, 20, 1e-9); near(v[0], -150, 1e-9); near(v[1], 0.75, 1e-9); const o = { r: 0.24, a: 0.01, h: 0, c: 0.05, m: 0.18 }; near(X.bal(o).N, 360, 1e-6); near(X.bal(o).P, 24, 1e-9); });

test('the beetles of the notes: hump at 65 and 105, border at K = 210; the figure of the notes, ten times larger', () => { const p = K => ({ r: 1, a: 0.01, h: 2, c: 0.1, m: 0.1 * 0.8 / (1 + 1.6), K, R: 0 }); near(X.need(p(200)), 80, 1e-6); near(X.hump(p(180)), 65, 1e-9); near(X.hump(p(260)), 105, 1e-9); assert.equal(X.steady(p(205)), true); assert.equal(X.steady(p(215)), false); near(X.need(X.set(1000)), 250, 1e-9); assert.equal(X.steady(X.set(1490)), true); assert.equal(X.steady(X.set(1510)), false); });

test('every food from 800 to 2400, those of the tool among them, with and without a thicket: the balance and the fate of the swings, by separate code', () => { for (const hide of [false, true]) for (const K of [800, 1000, 1200, 1400, 1600, 1800, 2000, 2400]) { const p = X.set(K, hide), b = X.bal(p), e = balance(p); near(b.N, e[0], 0.01, 'N ' + K); near(b.P, e[1], 0.001, 'P ' + K); assert.equal(X.steady(p), fades(p), `${K} ${hide}`); } });

test('the steps agree with small steps by separate code', () => { for (const [K, hide, n] of [[1000, false, [600, 3]], [1600, false, [100, 9]], [2400, false, [400, 3]], [2400, true, [150, 12]]]) { let a = n.slice(); const p = X.set(K, hide); for (let i = 0; i < 160; i++) a = X.step(p, a, 0.05); const e = run(p, n[0], n[1], 8, 0.001); near(a[0], e[0], Math.max(0.5, e[0] * 0.005), 'N ' + K); near(a[1], e[1], 0.03, 'P ' + K); } });

test('the presets: 1000 settles, 1400 too, 1600 circles between about 90 and 550, 2000 between about 12 and 1140, and hiding places calm it at 350', () => { const last = (K, hide) => { let lo = 1e9, hi = 0; run(X.set(K, hide), 500, 3, 400, 0.004, (t, x) => { if (t > 340) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }); return [lo, hi]; }; let e = last(1000); near(e[0], 250, 1); near(e[1], 250, 1); e = last(1600); near(e[0], 87, 4); near(e[1], 546, 8); e = last(2000); near(e[0], 12.4, 1); near(e[1], 1140, 12); assert.ok(e[1] < X.XM); e = last(2000, true); near(e[0], 350, 1); near(e[1], 350, 1); });

test('the cycle takes about 9 years and the lynx peak about 2 years after the hares, as in the notes', () => { const W = X.wave(X.set(1600), [500, 3], 200, 0.05).filter(v => v[0] > 150), a = X.peaks(W, 1), b = X.peaks(W, 2).filter(t => t > a[0]); near(a[1] - a[0], 9, 0.3); near(b[0] - a[0], 2, 0.2); });

test('a phase is what the two numbers do', () => { const p = X.set(1600), r = M.rng(3); for (let i = 0; i < 500; i++) { const n = [1 + 2400 * r(), 0.1 + 15 * r()], q = X.phase(p, n), v = push(p, ...n); if (q) assert.equal(q, v[0] >= 0 ? v[1] >= 0 ? 1 : 4 : v[1] >= 0 ? 2 : 3); else near(n[0], 250, 1.5); } });

test('the sentences fit the state', () => {
  for (const K of X.FOODS) for (const hide of [false, true]) { const p = X.set(K, hide); for (const n of [[0, 0], [0, 5], [300, 0], [K, 0], [600, 2], [600, 14], [60, 12], [3, 6], [60, 1], [0.4, 0.3], [X.bal(p).N, X.bal(p).P]]) { const t = X.say(p, n); assert.doesNotMatch(t, /NaN|undefined|null|--|—/); assert.ok(t.replace(/\[\[\w\||\]\]/g, '').length < 210, t); const q = X.phase(p, n); if (n[0] && n[1] && q) assert.match(t, [null, /still grow as well/, /hares crash/, /starve/, /recover/][q]); } for (const f of [X.sayK(p, 900), X.sayK(p, 2500), X.sayHide(p)]) { assert.doesNotMatch(f, /NaN|undefined|null/); assert.ok(f.length < 230, f.length + f); } }
  assert.match(X.sayK(X.set(1600), 1000), /to 300 hares.*stays at 250.*rising side/); assert.match(X.sayK(X.set(1000), 1600), /out of the graph.*falling side/); assert.match(X.say(X.set(1000), [250, 4.6875]), /Swings fade/); assert.match(X.say(X.set(1600), [250, X.bal(X.set(1600)).P]), /knife/); assert.equal(X.hares(4), 'fewer than 10 hares');
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['250', 250], ['N = 250', 250], ['1,200 hares', 1200], ['0,6', 0.6], ['.4', 0.4], ['about 2 years', 2]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no answer is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + (p.f || '') + (p.p ? JSON.stringify(p.p) : '')); if (p.options) { const k = t.value === 'change' ? p.options.findIndex(o => o.key === p.answer) : p.answer; keys[k] = (keys[k] || 0) + 1; } } assert.ok(seen.size >= 450, `${t.value}: ${seen.size}`); for (const k in keys) assert.ok(keys[k] < 1500 * 0.45, `${t.value} ${JSON.stringify(keys)}`); console.log(t.value, seen.size, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
