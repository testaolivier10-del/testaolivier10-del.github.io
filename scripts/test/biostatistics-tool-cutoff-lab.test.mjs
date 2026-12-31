/* Cutoff Lab: the notes' numbers (5.5, 5.6, 5.7), the five tests against the area formula for normal scores, the trade at every rope, 10,000 people
   coming in, the words under the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, count, pairs, after, seedOf } from '../lib/biostatistics-tool-checks/cutoff-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X, Calc: C } = runtime('cutoff-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`), plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the notes: the swab, the breath test, apnea from 40% to 80% and 23%, the town at 15%', () => {
  const L = (n, k) => [...Array(n - k).fill(2), ...Array(k).fill(7)], f = X.measure({ ill: L(20, 18), well: L(80, 8) }, 5); near(f.sens, 0.9); near(f.spec, 0.9); const g = X.measure({ ill: L(50, 38), well: L(100, 6) }, 5); near(g.sens, 0.76); near(g.spec, 0.94);
  near(after(40, 0.6 / 0.1), 80); near(after(40, 0.4 / 0.9), 22.9, 0.05); near(100 * C.ppv(0.01, 0.9, 0.95), 15.4, 0.05);
});

test('the five tests: 50 and 50 whole people, the area rises from a coin toss, and lies near the one of the normal curves', () => {
  let last = 0; const phi = z => { let s = 0; for (let x = -8; x < z; x += 0.001) s += Math.exp(-x * x / 2) * 0.001; return s / Math.sqrt(2 * Math.PI); };
  for (let q = 0; q < 5; q++) { const f = X.floor(q), A = X.area(f); assert.equal(f.ill.length, 50); assert.equal(f.well.length, 50); near(A, pairs(f.ill, f.well)); if (!q) near(A, 0.5); else assert.ok(A > last + 0.03); last = A; near(A, phi(X.GAP[q] / Math.hypot(1.55, q ? 1.8 : 1.55)), 0.015);
    const P = X.roc(f); let t = 0; for (let i = 0; i < 11; i++) t += (P[i][0] - P[i + 1][0]) * (P[i][1] + P[i + 1][1]) / 2; near(t, A, 1e-9, 'the area under the drawn curve'); assert.deepEqual([...P[0], ...P[11]], [1, 1, 0, 0]); }
});

test('the idea: a rope moved down never misses more and never gives fewer false alarms; a better test cuts both at the best rope', () => {
  for (let q = 0; q < 5; q++) for (let c = 1; c <= 11; c++) { const a = X.measure(X.floor(q), c), b = X.measure(X.floor(q), c - 1), k = count(X.floor(q).ill, X.floor(q).well, c); assert.ok(b.fn <= a.fn && b.fp >= a.fp); assert.deepEqual([a.tp, a.fn, a.fp, a.tn], [k.tp, k.fn, k.fp, k.tn]); if (!q) near(a.sens, a.fpr); }
  for (let q = 1; q < 5; q++) { const a = X.measure(X.floor(q - 1), 5), b = X.measure(X.floor(q), 5); assert.ok(b.fn < a.fn && b.fp < a.fp); }
  const S = X.SETS.rope, m = i => X.measure(X.floor(S[i].q), S[i].c); assert.equal(m(1).fn, 0); assert.equal(m(2).fp, 0); assert.ok(m(4).fn + m(4).fp < m(0).fn + m(0).fp); for (let c = 0; c <= 11; c++) assert.ok(X.measure(X.floor(3), c).youden <= m(0).youden + 1e-12);
});

test('10,000 people come in: whole numbers, and the formulas for both predictive values', () => { for (let q = 0; q < 5; q++) for (let c = 0; c <= 11; c++) { const m = X.measure(X.floor(q), c); let last = -1; for (let p = 1; p <= 50; p++) { const o = X.come(p, q, c); assert.equal(o.tp + o.fn + o.fp + o.tn, 10000); near(o.tp, 100 * p * m.sens, 1e-6); near(o.fp, 100 * (100 - p) * m.fpr, 1e-6); if (o.pos) { near(o.ppv, C.ppv(p / 100, m.sens, m.spec), 1e-9); assert.ok(o.ppv >= last - 1e-12); last = o.ppv; } if (o.neg && m.fn && m.spec > 0) near(o.npv, C.npv(p / 100, m.sens, m.spec), 1e-9); } } });

test('the lines under the picture say what the numbers say', () => {
  for (let q = 0; q < 5; q++) for (let c = 0; c <= 11; c++) { const m = X.measure(X.floor(q), c); for (const c0 of [null, 0, 3, 5, 8, 11]) { const t = plain(X.sayRope(q, c, c0)); assert.doesNotMatch(t, /NaN|undefined|\b1 people|\b1 more ill people|\[\[/); if (c && (m.tp || m.fp) && c0 != null && c0 !== c) { const k = X.measure(X.floor(q), c0), d = Math.abs(m.tp - k.tp), e = Math.abs(m.fp - k.fp); assert.match(t, c < c0 ? /rope down/ : /rope up/); for (const x of [d, e]) if (x) assert.ok(t.includes(` ${x} `), t); } } for (let q0 = 0; q0 < 5; q0++) assert.doesNotMatch(plain(X.sayTest(q, c, q0)), /NaN|undefined|\[\[/); for (const p of [1, 2, 10, 50]) { const o = X.come(p, q, c), t = plain(X.sayCome(p, q, c)); if (o.pos) assert.ok(t.includes(X.n0(o.tp)) && t.includes(X.n0(o.fp)) && t.includes(X.inHundred(o.ppv) + ' of 100')); } }
});

test('answers may be typed in many ways', () => { for (const [t, v] of [['0.33', 0.33], ['1/3', 1 / 3], ['46 of 50', 0.92], ['0,25', 0.25], ['LR = 2.5', 2.5]]) near(X.readNum(t), v, 1e-12, t); const p = { pct: true, key: 92, tol: 0.6, slips: [], type: 'read', ask: 'spec', c: 5 }; for (const t of ['92', '92%', '0.92', '46/50', '46 of 50']) assert.ok(X.check(p, t).ok, t); assert.ok(!X.check(p, '46').ok); const q = { key: 0.875, tol: 0.0075, slips: [], type: 'pairs' }; for (const t of ['0.88', '0.875', '87.5%', '10.5/12', '87.5']) assert.ok(X.check(q, t).ok, t); });

test('every kind of problem has many different ones, and answers are not lopsided', () => { const least = { read: 950, set: 900, way: 300, curve: 900, ratio: 800, after: 450, who: 500, pairs: 800 }; for (const t of X.TYPES) { const seen = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (/read|set|curve/.test(t.value) ? p.pic.ill + '|' + p.pic.well : '')); if (p.answer && t.value !== 'pairs') n[p.answer] = (n[p.answer] || 0) + 1; } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); for (const k in n) assert.ok(n[k] > 90 && n[k] < 560, `${t.value} ${JSON.stringify(n)}`); } });

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'cutoff-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
