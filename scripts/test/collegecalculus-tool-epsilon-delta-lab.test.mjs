/* Epsilon-Delta Lab: its model (collegecalculus/assets/tools/math/epsilon-delta-lab.js) against a search by brute force, the numbers of the
   notes, what the picture calls green and red, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, val, largest, arr, seedOf } from '../lib/collegecalculus-tool-checks/epsilon-delta-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, model: X } = runtime('epsilon-delta-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'epsilon-delta-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const by = id => X.CASES.find(c => c.id === id).c;

test('the numbers of the notes', () => {
  near(X.reach(by('pump'), 0.2).max, 0.04, 1e-12); near(X.reach(by('pump'), 0.02).max, 0.004, 1e-12);
  const r = X.reach(by('root'), 0.5); near(r.l, 1.75, 1e-12); near(r.r, 2.25, 1e-12); assert.equal(r.side, -1); near(X.reach(by('square'), 1).max, Math.sqrt(10) - 3, 1e-12);
  assert.equal(X.works(by('root'), 0.5, 1.75), true); assert.equal(X.works(by('root'), 0.5, 1.76), false);
});

test('every demand of Explore: the largest delta by search, and the red parts by testing 2,000 inputs', () => {
  for (const C of X.CASES) for (let i = 0; i < X.LEVELS; i++) {
    const { eps, z } = X.demand(C, i), L = largest(C.c, eps, 6 / z), m = X.reach(C.c, eps).max; near(m, L, 1e-8 / z + 1e-9, `${C.id} ${eps}`);
    for (const k of [0.1, 0.5, 0.92]) { const d = C.hx / z * k, B = X.bad(C.c, eps, d); assert.equal(X.works(C.c, eps, d), !B.length, `${C.id} ${eps} ${d}`);
      for (let j = 0; j < 2000; j++) { const x = C.c.a + d * (2 * (j + 0.5) / 2000 - 1), out = Math.abs(val(C.c, x) - C.c.L) >= eps, red = B.some(b => x > b[0] && x < b[1]), edge = B.some(b => Math.min(Math.abs(x - b[0]), Math.abs(x - b[1])) < 1e-9); if (!edge) assert.equal(red, out, `${C.id} ${eps} ${d} x=${x}`); }
      const t = X.chain(C.c, eps, d, false, C.step / z).map(q => q.t).join(' '); assert.ok(!/NaN|undefined|Infinity/.test(t), t); assert.ok(/kept|largest/.test(t) === X.works(C.c, eps, d), t); }
  }
  assert.ok(!X.real(by('jump')) && !X.real(by('wrong')) && X.real(by('hole'))); assert.equal(X.reach(by('jump'), 0.8).max, 0); assert.equal(X.reach(by('jump'), 1.5).max, 1); assert.ok(Number.isNaN(X.f(by('hole'), 2)));
});

test('a claim that sits exactly one epsilon away: the strict sign decides', () => {
  const up = { k: 'line', a: 2, m: [1, 1], b: 0, L: 3 }; assert.equal(X.reach(up, 1).max, 0); near(X.reach(up, 1.001).max, 0.001, 1e-9); // left outputs are below 2
  const j = { k: 'jump', a: 0, m: [1, 1], b: 0, J: 2, L: 1 }; assert.equal(X.reach(j, 1).l, 0); assert.equal(X.reach(j, 1).r, 0); const k = { ...j, m: [-1, 1] }; near(X.reach(k, 1).l, 2, 1e-9); near(X.reach(k, 1).r, 2, 1e-9);
});

test('typed answers are read forgivingly', () => {
  const p = X.generate(M.rng(5), 'algebra'); p.c = by('square'); p.eps = 1; p.val = Math.sqrt(10) - 3; p.tol = 0.00051; p.slips = [];
  for (const t of ['sqrt(10)-3', '√10 − 3', '0.162', 'δ = 0.1623', '.1623', '0,162']) assert.ok(X.check(p, { d: t }).ok, t); for (const t of ['0.16', '0.2', '-0.162', '0.317']) assert.ok(!X.check(p, { d: t }).ok, t);
  const q = { type: 'terms', c: { k: 'line', a: 9, m: [-2, 3], b: 3, L: -3 }, fields: [{ id: 'd' }] }; for (const t of ['3ε/2', '3e/2', '1.5 epsilon', 'E*3/2', 'δ=3ε/2', '(3/2)eps', 'min(1, 3e/2)', 'ε']) assert.ok(X.check(q, { d: t }).ok, t); for (const t of ['2ε/3 + 1', '2e', 'ε^2', '1', 'x']) assert.ok(!X.check(q, { d: t }).ok, t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: hundreds of different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1000; i++) { const p = X.generate(M.rng(i * 31 + 7), t.value); s.add(p.text + (p.wrong || '')); } assert.ok(s.size > 200, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('graph', p => { p.val *= 1.1; }); bad('algebra', p => { p.val *= 1.01; }); bad('which', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('fail', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('proof', p => { p.order.reverse(); }); bad('terms', p => { p.key.d = 'ε*50'; }); bad('bound', p => { p.B += 1; });
});
