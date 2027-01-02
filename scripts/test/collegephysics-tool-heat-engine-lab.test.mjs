/* Heat Engine Lab: work, heat and energy against small steps of the real process, the engines against Carnot's and Otto's formulas,
   the shaded areas against the work, the numbers of the Chapter 15 notes, and its validator. Work done by the gas is +. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, arr, seedOf, walk } from '../lib/collegephysics-tool-checks/heat-engine-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('heat-engine-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'heat-engine-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), sum = a => a.reduce((x, y) => x + y, 0);

test('800 random legs of every kind: W, U and Q against small steps', () => {
  const r = M.rng(4); for (let i = 0; i < 800; i++) {
    const k = r.pick(['P', 'V', 'T', 'S', 'L']), a = [0.6 + 4 * r(), 40 + 340 * r()], V = k === 'V' ? a[0] : 0.6 + 4 * r(), b = [V, /V|L/.test(k) ? 40 + 340 * r() : X.pAt(k, a, V)], l = X.leg(k, a, b), n = walk(l), t = 1e-3 * (Math.abs(n.W) + Math.abs(n.U)) + 0.05;
    near(X.work(l), n.W, t, k + ' W'); near(X.change(l), n.U, t, k + ' U'); near(X.heat(l), n.Q, t, k + ' Q'); near(n.end[1], b[1], 1e-3 * b[1] + 0.02, k + ' P');
    const p = X.points(l, 200); near(p.at(-1)[1], b[1], 1e-6, 'last point'); if (k === 'P') assert.equal(Math.sign(X.work(l)), Math.sign(b[0] - a[0]));
  }
});

test('engines: net heat is net work, U comes back, Carnot reaches the limit and no other passes it', () => {
  const r = M.rng(8), n = {}; for (let i = 0; i < 9000; i++) {
    const t = r.pick(X.CYCLES).value, L = X.cycle(t, [0.6 + 4.2 * r(), 30 + 350 * r()], [0.6 + 4.2 * r(), 30 + 350 * r()]); if (!L) continue; n[t] = (n[t] || 0) + 1; const B = X.books(L);
    near(B.U, 0, 1e-6); near(B.Qin - B.Qout, B.W, 1e-6); assert.ok(B.W > 0 && B.e > 0 && B.e <= B.limit + 1e-9, t); if (t === 'carnot') near(B.e, B.limit, 1e-9); if (t === 'otto') near(B.e, 1 - Math.pow(L[1].a[0] / L[0].a[0], -2 / 3), 1e-9);
    const C = X.books(X.back(L)); near(C.W, -B.W, 1e-6); near(C.Qout, B.Qin, 1e-6);
  }
  for (const t of X.CYCLES) { assert.ok(n[t.value] > 40, JSON.stringify(n)); assert.ok(X.cycle(t.value, ...X.OPEN[t.value]), t.value); }
});

test('the shaded area is the work, on any path, with areas crossed twice counted out', () => {
  const r = M.rng(2); for (let i = 0; i < 250; i++) {
    const c = [[1 + 3 * r(), 60 + 300 * r()]]; for (let j = 0; j < 7; j++) c.push([0.7 + 4 * r(), 40 + 330 * r()]); if (r() < 0.5) c.push(c[0].slice()); const W = sum(c.slice(1).map((b, j) => X.work(X.leg('L', c[j], b)))); let A = 0; const n = 4000; for (let j = 0; j < n; j++) for (const [lo, hi, k] of X.wind(c, 0.6 + 4.4 * (j + 0.5) / n)) A += k * (hi - lo) * 4.4 / n;
    near(A, W, 4, 'area');
  }
});

test('the notes: 450 J rectangle, the slow syringe, the balloon, the shape of the adiabat', () => {
  const L = X.cycle('box', [4, 250], [1, 100]), B = X.books(L); near(B.W, 450, 1e-9); near(B.out, 750, 1e-9); near(B.back, -300, 1e-9); near(X.work(X.leg('T', [0.06, 100], [0.02, 300])), -6.6, 0.01);
  const V = 0.16 * 8.31 * 278 / 105; const l = X.leg('P', [V, 105], [V * 298 / 278, 105]); near(X.work(l), 26.6, 0.05); near(X.change(l), 39.9, 0.05); near(X.heat(l), 66.5, 0.05); near(X.pAt('S', [2, 100], 1), 100 * 2 ** (5 / 3), 1e-9);
});

test('typed answers are read forgivingly', () => {
  for (const [t, u, v] of [['-450', 'J', -450], ['−450 J', 'J', -450], ['0.45 kJ', 'J', 450], ['1,200', 'J', 1200], ['0,45 kJ', 'J', 450], ['24%', '%', 24], ['0.24', '%', 24], ['24', '%', 24], ['0.8%', '%', 0.8]]) near(X.readN(t, u), v, 1e-9, t);
  assert.equal(X.readN(' ', 'J'), null); for (const t of ['abc', '1/2', '4 Q']) assert.ok(Number.isNaN(X.readN(t, 'J')), t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, other = p => { p.answer = p.options.find(o => o.key !== p.answer).key; };
  for (const t of ['compare', 'line']) bad(t, other); bad('signs', p => { p.key.W = p.key.W === '+' ? '-' : '+'; }); for (const t of ['work', 'loop', 'first', 'table', 'engine']) bad(t, p => { p.key *= 1.05; });
});

test('every kind goes on and on, and every answer is used', () => {
  for (const t of X.TYPES) { const S = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(JSON.stringify([p.legs, p.other, p.text, p.q, p.w, p.ask])); if (p.answer) n[p.answer] = (n[p.answer] || 0) + 1; } console.log(t.value, S.size); assert.ok(S.size >= 500, `${t.value}: ${S.size}`); for (const k in n) assert.ok(n[k] > 100, `${t.value} ${JSON.stringify(n)}`); }
});
