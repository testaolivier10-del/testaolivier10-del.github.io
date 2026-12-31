/* Cross Product Lab: its model (collegecalculus/assets/tools/math/cross-product-lab.js) against the definition of the product and the numbers of
   the notes, the words of every setting Explore can show, typed answers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, product, dot, arr, seedOf } from '../lib/collegecalculus-tool-checks/cross-product-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, Tex, Cas, model: X } = runtime('cross-product-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'cross-product-lab.json'), 'utf8')), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the numbers of the notes', () => {
  assert.deepEqual(arr(X.cross([2, 1, -1], [3, 4, 2])), [6, -7, 5]); assert.deepEqual(arr(X.cross([1, 2, 0], [-1, 1, 2])), [4, -2, 3]); const t = X.CASES.find(c => c.id === 'tri'), f = X.facts({ c: t, a: t.a, b: t.b }); assert.deepEqual(arr(f.c), [-5, 0, 5]); near(f.half, 5 * Math.SQRT2 / 2, 1e-12);
  const p = X.CASES.find(c => c.id === 'plane'); assert.match(X.extraTex({ c: p, a: p.a, b: p.b }), /2x - y \+ 4z = 10/);
});

test('every setting Explore can show: right angles, the length, the side, the words, the formula', () => {
  let n = 0; for (const c of X.CASES) for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (let k = -3; k <= 3; k++) for (const swap of [false, true]) {
    const b = [i / 2, j / 2, k / 2], Z = { c, a: c.a, b, swap }, f = X.facts(Z), v = arr(f.c), w = swap ? product(b, c.a) : product(c.a, b); n++; v.forEach((x, q) => near(x, w[q], 1e-9)); near(dot(v, c.a), 0, 1e-9); near(dot(v, b), 0, 1e-9); const g = X.flat(c.a, b); near(g.base * g.height, f.area, 1e-6, 'base times height');
    const t = X.because(Z), plain = t.replace(/\[\[\w\|(.*?)\]\]/g, '$1'); assert.ok(!/NaN|undefined|--/.test(t) && plain.length < 185, plain); const z = v[2]; if (f.none) assert.match(plain, /zero vector/); else { let d = Math.atan2(b[1], b[0]) - Math.atan2(c.a[1], c.a[0]); d -= 2 * Math.PI * Math.round(d / 2 / Math.PI); if (swap) d = -d; if (Math.abs(z) < 1e-9) assert.match(plain, /lies level/); else { assert.match(plain, z > 0 ? /counterclockwise, so the mast points up/ : / clockwise, so the mast points down/); assert.ok(Math.sign(d) === Math.sign(z), `${d} ${z}`); } const s = +/: ([\d.]+)\.$/.exec(plain)[1]; near(s, c.shape === 'tri' ? f.area / 2 : f.area, 0.0051); }
    const l = X.lineTex(Z), e = X.extraTex(Z); assert.deepEqual(arr(Tex.check(`$${l}$`)), []); if (e) assert.deepEqual(arr(Tex.check(`$${e}$`)), []); const r = [...l.matchAll(/langle ([^\\]*?) \\right/g)].map(m => m[1].split(',').map(Number)); assert.deepEqual(r[2].map(x => x + 0), v.map(x => x + 0)); if (c.shape === 'plane' && e) { const q = /Plane: \} (.*) = (.*)$/.exec(e), P = c.P; near(Cas.fn(q[1], ['x', 'y', 'z'])({ x: P[0], y: P[1], z: P[2] }), +q[2], 1e-9); near(Cas.fn(q[1], ['x', 'y', 'z'])({ x: P[0] + b[0], y: P[1] + b[1], z: P[2] + b[2] }), +q[2], 1e-9); }
    if (e && /\| =|\| \\approx/.test(e)) near(+/([\d.]+)$/.exec(e.replace(/\\sqrt\{\d+\}$/, ''))[1], c.shape === 'tri' ? f.area / 2 : f.area, 0.0051); }
  assert.ok(n > 8000);
});

test('after an action the words name it: a swap, the pole carried past the line, a cloth that grew', () => {
  const c = X.CASES[0], Z = { c, a: c.a, b: [0, -2, 0], swap: false }; assert.match(X.because(Z, null, 'swap'), /swapped the order/); assert.match(X.because(Z, 7.5, 'past'), /past the line.*shrank from 7.5 to 6/); assert.match(X.because({ c, a: c.a, b: [0, 3, 0] }, 7.5), /grew from 7.5 to 9/); assert.match(X.because({ c, a: c.a, b: [-2, 0, 0] }), /one line/);
});

test('typed answers are read forgivingly', () => {
  const s = { type: 'triangle', val: Math.sqrt(50) / 2, slips: [] }; for (const t of ['3.54', '3,54', '5sqrt(2)/2', '5√2/2', 'sqrt(50)/2', 'A = 3.54']) assert.ok(X.check(s, { e: t }).ok, t); const v = { type: 'compute', c: [6, -7, 5], slips: [] }; assert.ok(X.check(v, { x: '6', y: '−7', z: '10/2' }).ok); assert.deepEqual(arr(X.check(v, { x: '6', y: '7', z: '5' }).bad), ['y']);
  const p = { type: 'plane', c: [4, -2, 3], d: 7, P: [1, 0, 1], Q: [2, 2, 1], R: [0, 1, 3], mistakes: [] }; for (const t of ['4x-2y+3z=7', '4x + 3z = 7 + 2y', '4(x-1) - 2y + 3(z-1) = 0', '7 = 4x − 2y + 3z', '-8x+4y-6z=-14']) assert.ok(X.check(p, { e: t }).ok, t); assert.match(X.check(p, { e: '4x-2y+3z=8' }).why[0], /Put \$P\$/); assert.ok(X.check(p, { e: '4x-2y+3z' }).blank);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(i * 31 + 7), t.value); s.add(p.text + (t.value === 'side' ? [p.a, p.b] : '')); } assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f, i = 4) => { const p = arr(X.generate(M.rng(seedOf(i)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, swap = p => { const a = p.options.find(o => o.key === p.answer), b = p.options.find(o => o.key !== p.answer); [a.t, b.t] = [b.t, a.t]; };
  for (let i = 1; i < 9; i++) bad('side', swap, i); bad('size', p => { p.val *= 1.2; }); bad('compute', p => { p.c[1] *= -1; p.key.y = String(p.c[1]); }); bad('missing', p => { p.val += 1; }); bad('rules', p => { p.c = p.c.map(v => -v); }); bad('triangle', p => { p.val *= 2; }); bad('plane', p => { p.d += 1; });
});
