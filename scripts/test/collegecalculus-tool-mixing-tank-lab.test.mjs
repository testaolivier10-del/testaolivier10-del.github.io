/* Mixing Tank Lab: its model (collegecalculus/assets/tools/math/mixing-tank-lab.js) against a stepped solution and the numbers of the notes, typed
   answers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, step, arr, seedOf } from '../lib/collegecalculus-tool-checks/mixing-tank-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, model: X } = runtime('mixing-tank-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'mixing-tank-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), S0 = X.CASES[0].S;

test('the numbers of the notes', () => {
  assert.equal(X.eq(S0), '1 - 0.02A'); assert.equal(X.formTex(S0), '50 - 40e^{-0.02t}'); assert.equal(X.steady(S0), 50); near(X.amt(S0, 50), 50 - 40 * Math.exp(-1), 1e-9); near(X.amt(S0, 50), 35.3, 0.02);
  const low = { V0: 60, A0: 3, c: 0, ri: 1, ro: 3, cap: 80 }; near(X.amt(low, 20), 3 * (20 / 60) ** 1.5, 1e-12, 'the tank that runs low'); assert.equal(X.end(low).t, 30); assert.equal(X.eq(low), '-\\frac{3A}{60 - 2t}');
});

test('every tank Explore can show: the curve against a stepped solution, the balance, both ends', () => {
  for (const ri of [5, 10, 20, 35, 40]) for (const ro of [5, 10, 20, 35, 40]) for (const c of [0, 0.05, 0.1]) for (const V0 of [500, 1000]) for (const A0 of [0, 10, 50, 100]) {
    const S = { c, ri, ro, V0, A0, cap: X.CAP }, T = X.span(S), E = X.end(S); assert.ok(isFinite(T) && T > 0);
    for (const q of [0.1, 0.5, 0.95]) { const t = q * T, h = T * 1e-5; near(X.amt(S, t), step(S, t, 800), 1e-3, JSON.stringify(S)); near((X.amt(S, t + h) - X.amt(S, t - h)) / (2 * h), X.rate(S, t), 1e-4 + 1e-4 * Math.abs(X.rate(S, t))); near(X.inn(S) - X.out(S, t), X.rate(S, t), 1e-12); }
    if (E.why === 'full') near(X.vol(S, E.t), X.CAP, 1e-6); if (E.why === 'empty') { near(X.vol(S, E.t), 0, 1e-6); assert.equal(X.amt(S, E.t), 0); } if (!E.why) near(X.amt(S, 60 * V0 / ro), c * V0, 1e-6);
    for (const q of [0, 0.3, 1]) { const s = X.because(S, q * T); assert.ok(!/NaN|undefined|Infinity/.test(s) && s.length > 20, s); }
  }
});

test('typed answers are read forgivingly', () => {
  assert.equal(X.clean('1,000 L'), '1000'); assert.equal(X.clean('A(t) = 50-40e^(-0.02t)'), '50-40e^(-0.02t)'); assert.equal(X.clean('0,5 kg/min'), '0.5'); assert.equal(X.clean('dA/dt = 0.02A kg/min'), '0.02A'); assert.equal(X.clean('12,500'), '12500'); assert.equal(X.clean('20ln(2) minutes'), '20ln(2)');
  const p = { type: 'formula', S: S0, v: 't', vars: ['t'], dom: { t: [0, 200] }, key: { e: X.formX(S0) }, mistakes: [] }; for (const t of ['50-40e^(-0.02t)', '50 − 40e^(−t/50)', 'A = 10+40(1-e^(-t/50))', '50-40exp(-.02t)']) assert.ok(X.check(p, { e: t }).ok, t); assert.ok(!X.check(p, { e: '50+40e^(-0.02t)' }).ok);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) s.add(X.generate(M.rng(i * 31 + 7), t.value).text); assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('eq', p => { const a = p.options.find(o => o.key === 'ok'), b = p.options.find(o => o.key !== 'ok'); [a.t, b.t] = [b.t, a.t]; }); bad('steady', p => { p.val *= 1.01; }); bad('amount', p => { p.val *= 1.001; }); bad('volume', p => { p.text = p.text.replace(/out at [\d.]+/, 'out at 99'); }); bad('formula', p => { p.key.e += '+1'; }); bad('term', p => { p.S.A0 += 1; }); bad('rate', p => { p.S.ro += 1; });
});
