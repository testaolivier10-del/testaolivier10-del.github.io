/* Odds Lab: the notes' tables (5.4, 3.6, 16.7), risks from odds ratios both ways, the case-control tab with any number of healthy birds, the words under
   the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, table, seedOf } from '../lib/biostatistics-tool-checks/odds-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X } = runtime('odds-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`);

test('the notes: pillows 1.5 and 3, pigeons 6, dogs 2.7, the well water share 0.47 that falls to 0.31', () => { const T = (a, b, c, d) => X.measures({ a, b, c, d }); near(T(45, 15, 30, 30).rr, 1.5); near(T(45, 15, 30, 30).or, 3); near(T(48, 32, 32, 128).or, 6); near(T(20, 30, 30, 120).or, 2.7, 0.04); near(T(36, 40, 44, 120).r1, 0.47, 0.005); near(T(36, 80, 44, 240).r1, 0.31, 0.005); near(T(36, 40, 44, 120).or, T(36, 80, 44, 240).or); near(X.odds(0.75), 3); near(X.prob(9), 0.9); });

test('from an odds ratio to risks and back, and the shortcut for the risk ratio', () => { for (let p = 1; p <= 90; p++) for (let i = 0; i < X.ORS.length; i++) { const or = X.orAt(i), q = X.flock(p / 100, or); near(X.odds(q.p1) / X.odds(q.p0), or, 1e-9); near(q.rr, X.rrOf(p / 100, or), 1e-9); assert.ok(q.p1 > 0 && q.p1 < 1); const d = q.draw; assert.ok(Math.abs(d.a - 100 * q.p1) <= 0.5 && d.a + d.b === 100 && d.c === p); } });

test('the idea: with the odds ratio held, the risk ratio moves toward 1 as the illness gets common, and never passes it', () => { for (let i = 0; i < X.ORS.length; i++) { const or = X.orAt(i); let last = Infinity; for (let p = 1; p <= 90; p++) { const l = Math.abs(Math.log(X.rrOf(p / 100, or))); if (or === 1) { near(l, 0); continue; } assert.ok(l < last && l < Math.abs(Math.log(or)) && Math.sign(Math.log(X.rrOf(p / 100, or))) === Math.sign(Math.log(or))); last = l; } } near(X.rrOf(0.01, 3), 2.94, 0.005); near(X.rrOf(0.1, 3), 2.5); near(X.rrOf(0.5, 3), 1.5); });

test('starting from the ill: whole birds, the same odds ratio for any number of healthy ones, and a “risk” ratio that is not', () => { for (let a = 2; a <= 18; a++) { const L = Array.from({ length: 10 }, (_, i) => X.cases(a, i + 1)); for (const m of L) { near(m.or, L[0].or, 1e-9); const q = table(m.t.a, m.t.a + m.t.b, m.t.c, m.t.c + m.t.d); near(m.or, q.or, 1e-9); near(m.rr, q.rr, 1e-9); assert.equal(m.t.a + m.t.c, 20); assert.equal(m.t.b * 5, 20 * m.k); } if (a !== 4) assert.ok(Math.abs(Math.log(L[9].rr / L[0].rr)) > 0.05); } near(X.cases(12, 2).or, 6); near(X.cases(4, 3).or, 1); });

test('the lines under the picture say what the numbers say', () => {
  for (let p = 1; p <= 90; p++) for (let i = 0; i < X.ORS.length; i++) { const or = X.orAt(i), t = X.sayFlock(p / 100, or), rr = X.rrOf(p / 100, or); assert.doesNotMatch(t, /NaN|undefined/); if (or === 1) assert.match(t, /Both ratios are 1/); else { assert.ok(t.includes(`[[risk|${X.r2(rr)} times]]`)); if (/almost the/.test(t)) assert.ok(Math.abs(Math.log(rr / or)) < 0.1); else { assert.match(t, /would be wrong/); assert.notEqual(X.r2(rr), X.r2(or), `${p} ${or}`); } } }
  for (let a = 2; a <= 18; a++) for (let k = 1; k <= 10; k++) { const t = X.sayCases(a, k); assert.match(t, a === 4 ? /No link/ : /odds ratio stays/); assert.doesNotMatch(t, /NaN|undefined/); if (k === 1 && a !== 4) assert.match(t, /1 healthy bird for/); }
});

test('answers may be typed in many ways', () => { for (const [t, v] of [['0.33', 0.33], ['1/3', 1 / 3], ['1 to 3', 1 / 3], ['1:3', 1 / 3], ['0,25', 0.25], ['x = 2.5', 2.5]]) near(X.readNum(t), v, 1e-12, t); const p = { pct: true, key: 60, tol: 0.6, slips: [], type: 'conv', back: true }; for (const t of ['60', '60%', '0.6', '3/5']) assert.ok(X.check(p, t).ok, t); assert.ok(!X.check(p, '6').ok); });

test('every kind of problem has many different ones, and answers are not lopsided', () => { const least = { conv: 400, table: 900, back: 450, head: 220, may: 900, move: 600, logit: 140 }; for (const t of X.TYPES) { const seen = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text); if (p.answer) n[p.answer] = (n[p.answer] || 0) + 1; } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); for (const k in n) assert.ok(n[k] > 120 && n[k] < 560, `${t.value} ${JSON.stringify(n)}`); } });

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'odds-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
