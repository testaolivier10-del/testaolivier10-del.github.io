/* Partial Slopes Lab: its model (collegecalculus/assets/tools/math/partial-slopes-lab.js) against slopes measured by small steps, the numbers of the notes,
   typed answers, the shared surface() of ccl-solid.js, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, landscape, slope, fun, arr, seedOf } from '../lib/collegecalculus-tool-checks/partial-slopes-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, Tex, model: X } = runtime('partial-slopes-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'partial-slopes-lab.json'), 'utf8')), by = id => X.LAND.find(f => f.id === id), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the hill of the notes at (1, 1): height 2.5, slopes -2 and -1, and its tangent plane', () => {
  const F = by('hill'); near(X.val(F, 1, 1), 2.5, 1e-12); near(X.dx(F, 1, 1), -2, 1e-12); near(X.dy(F, 1, 1), -1, 1e-12); assert.equal(X.planeTex(F, 1, 1), 'z = 2.5 - 2(x - 1) - (y - 1)'); assert.match(X.because(F, 0, 0), /Level both ways.*top/); assert.match(X.because(by('ridge'), 1, 1), /\[\[e\|0\]\], level/);
});

test('every spot Explore can show: slopes by small steps, the words, the plane touches the ground', () => {
  for (const F of X.LAND) { landscape(X, F, m => assert.fail(m)); const f = (x, y) => X.val(F, x, y); for (let i = 0; i <= Math.round((F.X[1] - F.X[0]) * 10); i++) for (let j = 0; j <= Math.round((F.Y[1] - F.Y[0]) * 10); j++) { const x = +(F.X[0] + i / 10).toFixed(1), y = +(F.Y[0] + j / 10).toFixed(1), a = X.dx(F, x, y), b = X.dy(F, x, y); near(a, slope(f, x, y, 0), 1e-6); near(b, slope(f, x, y, 1), 1e-6);
    const t = X.because(F, x, y), n = [...t.matchAll(/slope \[\[([en])\|([−\d.]+)\]\], (\w+)/g)]; assert.ok(!/NaN|undefined/.test(t) && t.replace(/\[\[\w\|(.*?)\]\]/g, '$1').length < 175, t); for (const m of n) { const v = m[1] === 'e' ? a : b; near(+m[2].replace('−', '-'), v, 0.00501); assert.equal(m[3], Math.abs(v) < 0.005 ? 'level' : v > 0 ? 'uphill' : 'downhill'); }
    if (i % 5 === 0 && j % 5 === 0) { const p = X.planeTex(F, x, y); assert.deepEqual(arr(Tex.check(`$${p}$`)), []); const g = fun(p.replace(/^z (=|\\approx) /, '')); near(g(x, y), f(x, y), 0.006); near(g(x + 1, y) - g(x, y), a, 0.0051); near(g(x, y + 1) - g(x, y), b, 0.0051); } } }
});

test('surface() of ccl-solid.js puts z = f(x, y) where the tool draws its points', async () => {
  await import('../../collegecalculus/assets/tools/ccl-solid.js'); const D = globalThis.CclSolid, V = D.view({ yaw: -0.6, pitch: 0.5 }), S = D.scene(V), F = by('pass'), W = S.surface((x, y) => X.val(F, x, y), F.X, F.Y, { n: 10, m: 10, scale: [1, 1, 0.6], color: () => [100, 150, 80] }); assert.equal(S.items.length, 100); assert.deepEqual(W(1, 2, 3), [1, 3 * 0.6, -2]); const c = S.items[0]; assert.equal(c.q.length, 4); const p = V.at(W(F.X[0], F.Y[0], X.val(F, F.X[0], F.Y[0]))); assert.ok(c.q.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9));
});

test('typed answers are read forgivingly', () => {
  const p = { type: 'compute', w: 0, F: { X: [0.3, 1.9], Y: [0.3, 1.9] }, key: { e: '2xy+y*cos(xy)' }, mistakes: [{ expr: 'x^2+x*cos(xy)', why: 'other letter' }] }; for (const t of ['f_x = 2xy + y cos(xy)', 'y(2x + cos(x*y))', '2yx+cos(yx)y', 'f_x(x,y)=2xy+ycos(xy)']) assert.ok(X.check(p, { e: t }).ok, t); assert.equal(X.check(p, { e: 'x^2+x cos(xy)' }).why[0], 'other letter');
  const q = { type: 'plane', F: { X: [0, 2], Y: [0, 2] }, key: { e: '2.5-2(x-1)-(y-1)' }, mistakes: [] }; for (const t of ['z = 2.5 - 2(x-1) - (y-1)', '5.5 - 2x - y', 'z=11/2-2x-y']) assert.ok(X.check(q, { e: t }).ok, t); const s = { type: 'step', val: 33.85, tol: 0.17, slips: [] }; for (const t of ['33.85', '33,85', '31+7.5*0.3+6*0.1', '≈ 33.9']) assert.ok(X.check(s, { e: t }).ok, t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) s.add(X.generate(M.rng(i * 31 + 7), t.value).text); assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, swap = p => { const a = p.options.find(o => o.key === p.answer), b = p.options.find(o => o.key !== p.answer); [a.t, b.t] = [b.t, a.t]; };
  bad('sign', swap); bad('table', p => { p.val *= 1.2; p.lo *= 1.2; p.hi *= 1.2; }); bad('compute', p => { p.key.e += '+1'; }); bad('at', p => { p.val += 1; }); bad('meaning', swap); bad('step', p => { p.val += 0.5; }); bad('plane', p => { p.key.e += '+x'; });
});
