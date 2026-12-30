/* Slice and Add Lab: its model (collegecalculus/assets/tools/math/slice-force-lab.js) against the numbers of the notes and plain slices of the outline,
   typed answers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, texValue, arr, seedOf } from '../lib/collegecalculus-tool-checks/slice-force-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, Cas, model: X } = runtime('slice-force-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'slice-force-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), by = (t, id) => X.CASES[t].find(k => k.id === id).G, PI = Math.PI;

test('the numbers of the notes and the plan', () => {
  near(X.total(by('pump', 'barrel')), 1568 * PI * 0.7, 1e-6); near(X.total(by('pump', 'cone')), 92363, 1); near(X.total(by('pump', 'trough')), 98000 / 6, 1e-6); near(X.total(by('pump', 'bowl')), 9800 * PI * 4, 1e-5);
  near(X.total(by('gate', 'rect')), 196000, 1e-6); near(X.total(by('gate', 'down')), 58800, 1e-6); near(X.total(by('gate', 'up')), 117600, 1e-6); near(X.total(by('gate', 'disk')), 9800 * 2 * PI, 1e-4, 'the depth of the center times the area');
  for (const [i, k] of [1, 3, 5, 7, 9].entries()) near(X.one({ tab: 'pump', kind: 'box', W: 1, L: 1, h: 1, f: 1, o: 0 }, 4 - i, 5) / X.one({ tab: 'pump', kind: 'box', W: 1, L: 1, h: 1, f: 1, o: 0 }, 4, 5), k, 1e-9, 'five equal layers cost 1, 3, 5, 7, 9');
});

test('every figure Explore can show: both coordinates, the printed integral, ten slices and many', () => {
  for (const t of ['pump', 'gate']) for (const k of X.CASES[t]) for (let e = 0; e <= X.EXTRA[t].max; e += X.EXTRA[t].step) {
    const G = { ...k.G, [X.EXTRA[t].k]: e }, T = X.total(G); assert.ok(T > 0); near(X.sum(G, 400), T, 1e-3 * T); near(X.sum(G, 10), T, 0.02 * T, `${k.id} ten slices`);
    for (const c of ['bot', 'top']) { const s = X.setup(G, c), f = Cas.fn(s.size, [s.v]), d = Cas.fn(s.dist, [s.v]); near(X.value(s), T, 1e-6 * T); near(texValue(s.tex), T, 1e-3 * T, s.tex); for (const q of [0.1, 0.5, 0.9]) { const h = q * X.top(G), u = c === 'bot' ? h : (t === 'pump' ? G.h : G.s + G.h) - h; near(f(u), X.size(G, h), 1e-9 * (1 + X.size(G, h))); near(d(u), X.dist(G, h), 1e-9); } }
    for (let i = 0; i < X.N; i++) { const s = X.because(G, i, X.N); assert.ok(!/NaN|undefined/.test(s) && s.length > 60, s); } assert.ok(!/NaN/.test(X.after(G, 10)));
  }
});

test('typed answers are read forgivingly', () => {
  const p = { v: 'y', dom: [0, 3], key: { e: 'pi*(2y/3)^2' }, mistakes: [], G: by('pump', 'cone') }; for (const t of ['pi(2y/3)^2', '4/9 π y²', 'A(y) = 4pi y^2/9', '0.4444pi*y^2']) assert.ok(X.check(p, { e: t }).ok, t); assert.ok(!X.check(p, { e: 'pi*2y/3' }).ok); assert.match(X.check(p, { e: 'pi*z^2' }).why[0], /letter/);
  const q = { val: 92362.8, slips: [], G: by('pump', 'cone') }; for (const t of ['92,363 J', '92400', '9800*3pi', 'W = 92363', '29400π']) assert.ok(X.check(q, { e: t }).ok, t); assert.match(X.check(q, { e: '92.363' }).why[0], /factor of 1,000/); assert.ok(!X.check(q, { e: '93400' }).ok);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) s.add(X.generate(M.rng(i * 31 + 7), t.value).text); assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, swap = p => { const a = p.options.find(o => o.key === 'ok'), b = p.options.find(o => o.key !== 'ok'); [a.t, b.t] = [b.t, a.t]; };
  bad('integral', swap); bad('zero', swap); bad('limits', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('size', p => { p.key.e += '+1'; }); bad('dist', p => { p.key.e += '+1'; }); bad('compute', p => { p.val *= 1.001; }); bad('same', p => { p.G.h += 1; });
});
