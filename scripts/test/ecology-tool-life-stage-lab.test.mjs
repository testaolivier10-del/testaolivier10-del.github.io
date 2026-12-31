/* Life Stage Lab: the turtle table, matrix and results of the 1987 paper, the worked problems of the notes, every place of the slider against separate code,
   the sentences, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { ahead, check, factor, seedOf } from '../lib/ecology-tool-checks/life-stage-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('life-stage-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'life-stage-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const lam = (pl, v) => X.lambda(X.matrix(X.survive(pl, v)));

/* Crouse, Crowder and Caswell 1987, Ecology 68:1412-1423, read at math.csi.cuny.edu/~poje/Teach/Papers/LoggerHeadTurtles.pdf on 2026-12-31 */
const T3 = { s: [0.6747, 0.7857, 0.6758, 0.7425, 0.8091, 0.8091, 0.8091], F: [0, 0, 0, 0, 127, 4, 80] };
const T4 = { P: [0, 0.7370, 0.6610, 0.6907, 0, 0, 0.8089], G: [0.6747, 0.0486, 0.0147, 0.0518, 0.8091, 0.8091] };
const T5 = [20.65, 66.975, 11.46, 0.66, 0.04, 0.03, 0.18];

test('the table and the matrix are those of the paper', () => { assert.deepEqual([...X.STAGES.map(q => q.s)], T3.s); assert.deepEqual([...X.STAGES.map(q => q.F)], T3.F); const A = X.matrix(X.base()); T4.P.forEach((v, i) => near(A[i][i], v, 0.0003, 'P' + (i + 1))); T4.G.forEach((v, i) => near(A[i + 1][i], v, 0.00006, 'G' + (i + 1))); });

test('λ 0.945, the stable shares, and the results of the paper', () => {
  near(lam(null), 0.945, 0.0006); X.stable(X.matrix(X.base())).forEach((v, i) => near(v * 100, T5[i], 0.03, 'share ' + (i + 1))); const n = X.start(); near(n[4] + n[5] + n[6], 100, 1e-6);
  near(Math.log(lam(0, 1)), -0.0357, 0.0006, 'every egg lives'); near(lam(2, 0.77), 1, 0.004, 'large juveniles to 0.77'); near(lam('nets'), 1.06, 0.003, 'nets'); for (const k of [1, 2, 3]) assert.ok(lam(k, 1) > 1, 'stage ' + k); });

test('every place of the slider: λ by separate code, and a higher survival never lowers it', () => { for (let k = 0; k < 5; k++) { let last = 0; for (let v = 60; v <= 100; v += 5) { const l = lam(k, v / 100); near(l, factor(X.matrix(X.survive(k, v / 100)), undefined, 2500), 1e-5, `${k} ${v}`); assert.ok(l >= last); assert.ok(l > 0.8 && l < 1.15, `${k} ${v} ${l}`); last = l; } } });

test('the walk is the matrix used year after year', () => { const s = X.survive(2, 0.77), A = X.matrix(s), L = X.walk(s, 50); let n = [...X.start()]; for (let i = 0; i < 50; i++) n = ahead(A, n); n.forEach((v, i) => near(L[50][i], v, 1e-6 * v)); const B = X.walk(X.base(), 50); near(X.sum(B[50]) / X.sum(B[0]), 0.06, 0.002, 'fifty years without help'); });

test('the game bird and the shrub of the notes', () => { const A = [[0, 1, 3], [0.5, 0, 0], [0, 0.6, 0.5]]; let n = X.times(A, [60, 20, 10]); assert.deepEqual([...n], [50, 30, 17]); n = X.times(A, n); near(n[0], 81, 1e-9); near(n[1], 25, 1e-9); near(n[2], 26.5, 1e-9); near(X.lambda(A), 1.28, 0.004); near(X.lambda([[0, 0.5], [0.2, 0.9]]), 1, 1e-9); });

test('the sentences fit the state', () => {
  for (const pl of [null, 0, 1, 2, 3, 4, 'nets']) for (const v of [0.6, 0.67, 0.68, 0.74, 0.77, 0.79, 0.81, 0.9, 1]) { const l = lam(pl, v), t = X.say({ pl, v, l }); assert.doesNotMatch(t, /NaN|undefined|null|--|—/); assert.ok(t.replace(/\[\[\w\||\]\]/g, '').length < 225, t); assert.ok(t.includes(l.toFixed(3)), t); if (/still shrink|the turtles shrink/.test(t)) assert.ok(l < 1); if (/turtles grow/.test(t)) assert.ok(l > 1); }
  assert.match(X.say({ pl: 0, v: 1, l: lam(0, 1) }), /^Every egg.*still shrink by 3.5%/); assert.match(X.say({ pl: 2, v: 0.77, l: lam(2, 0.77) }), /decline has stopped/); const A = X.matrix(X.base()); let c = 0; for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) { const b = X.box(A, r, k); assert.equal(!!b, A[r][k] > 0); if (b) { c++; assert.doesNotMatch(b, /NaN|undefined/); } } assert.equal(c, 13); });

test('numbers are read forgivingly', () => { for (const [s, v] of [['1.03', 1.03], ['λ = 1.03', 1.03], ['0,945', 0.945], ['1,200', 1200], ['.95', 0.95], ['12,000 turtles', 12000], ['5%', 5], ['97/90', 97 / 90]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no answer is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + JSON.stringify(p.A || p.E || '')); if (p.options) { const k = t.value === 'box' ? p.options.findIndex(o => o.key === p.answer) : p.answer; keys[k] = (keys[k] || 0) + 1; } } assert.ok(seen.size >= 200, `${t.value}: ${seen.size}`); for (const k in keys) assert.ok(keys[k] < 1500 * 0.5, `${t.value} ${JSON.stringify(keys)}`); console.log(t.value, seen.size, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
