/* Shells and Washers Lab: its model (collegecalculus/assets/tools/math/shells-washers-lab.js) against Pappus' theorem and the numbers of the
   notes, the shared 3D file ccl-solid.js, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, pappus, texValue, arr, seedOf } from '../lib/collegecalculus-tool-checks/shells-washers-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, model: X } = runtime('shells-washers-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'shells-washers-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const by = id => X.REG.find(r => r.id === id), PI = Math.PI;

test('the numbers of the notes and the plan', () => {
  near(X.volume(by('cubic'), 'up', { d: 'v', c: 0 }), 512 * PI / 5, 1e-6); near(X.volume(by('root'), 'up', { d: 'v', c: 0 }), 64 * PI / 15, 1e-8); near(X.volume(by('root'), 'level', { d: 'h', c: 0 }), 8 * PI / 3, 1e-8); near(X.volume(by('line'), 'up', { d: 'v', c: 2 }), PI / 2, 1e-8);
  const R = X.FAM.cubeline({ int: () => 2 }); near(X.volume(R, 'up', { d: 'v', c: 0 }), 128 * PI / 15, 1e-7); near(X.volume(R, 'level', { d: 'v', c: 0 }), 128 * PI / 15, 1e-7); assert.equal(X.piText(128 * PI / 15), '128pi/15');
});

test('every region and axis of Explore: both ways, Pappus, the printed setups and the thick pieces of the picture', () => {
  for (const R of X.REG) for (const a of R.axes) { const A = X.axis(a), P = pappus(arr(R), A); for (const w of ['up', 'level']) {
    const V = X.volume(R, w, A); near(V, P, 1e-5 * P, `${R.id} ${a} ${w}`); near(X.sum(R, w, A, 12), V, 0.025 * V, 'twelve pieces'); near(X.sum(R, w, A, 400), V, 1e-3 * V, 'many pieces'); const t = X.setup(R, w, A); if (t) near(texValue(t), V, 2e-4 * V, t); else assert.ok(R[w].none);
    const S = X.strips(R, w, 12); for (const x of S.at) { const p = X.piece(R, w, A, x, S.d); assert.equal(p.kind, (w === 'up') === (A.d === 'v') ? 'shell' : 'washer'); assert.ok(p.r1 > p.r0 - 1e-12 && p.h1 > p.h0 && p.r0 >= 0, JSON.stringify(p)); const s = X.because(R, w, A, x); assert.ok(!/NaN|undefined/.test(s) && /shell|washer|disk/.test(s), s); } } }
});

test('the 3D file: frames, the area of a ring seen from the front, a tube that unrolls to a slab of the same length', () => {
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(readFileSync(join(ROOT, 'collegecalculus', 'assets', 'tools', 'ccl-solid.js'), 'utf8'), ctx); const C = ctx.CclSolid;
  const F = C.frame([1, 2, 3], [0, 1, 0], [1, 0, 0]), p = F.at(2, 5, PI / 2); near(Math.hypot(p[0] - 1, p[2] - 3), 2, 1e-12); near(p[1], 7, 1e-12); near(C.dot(F.u, F.v), 0, 1e-12);
  const V = C.view({ far: 0 }); V.use(V.fit([[-1, -1, 0], [1, 1, 0]], [0, 0, 100, 100])); const a = V.at([1, 1, 0]), b = V.at([-1, -1, 0]); near(a[0], 100, 1e-9); near(a[1], 0, 1e-9); near(b[0], 0, 1e-9); near(b[1], 100, 1e-9);
  const S = C.scene(V), G = C.frame([0, 0, 0], [0, 0, 1], [1, 0, 0]); S.ring(G, { r0: 0.5, r1: 1, h0: 0, h1: 0.1, n: 200, color: [200, 100, 50] }); let area = 0; for (const f of S.items) if (f.q) { let s = 0; f.q.forEach((q, i) => { const r = f.q[(i + 1) % f.q.length]; s += q[0] * r[1] - r[0] * q[1]; }); area += Math.abs(s / 2); } near(area / 2500, PI * 0.75, 0.01, 'only the front face is kept');
  for (const open of [0, 0.4, 1]) { const T = C.scene(V), q = T.sheet(F, { r: 2, thick: 0.1, h0: 0, h1: 1, open, color: [1, 2, 3] }); let L = 0, prev = null; for (let i = 0; i <= 400; i++) { const z = q.at(-2 * PI + 4 * PI * i / 400, 0, 0); if (prev) L += Math.hypot(...z.map((v, k) => v - prev[k])); prev = z; } near(L, 4 * PI, 2e-3, `open ${open}`); }
  const W = C.scene(V).surface((x, y) => x * y, [0, 1], [0, 1], { n: 2, color: [9, 9, 9] }); assert.deepEqual(arr(W(1, 2, 3)), [1, 3, -2]);
});

test('typed answers are read forgivingly', () => {
  const p = { type: 'part', v: 'x', dom: [0, 4], key: { e: 'sqrt(x)-x/2' }, mistakes: [], R: by('root') }; for (const t of ['√x − x/2', 'x^0.5 - 0.5x', 'h = sqrt(x)-x/2', 'x^(1/2)-x/2']) assert.ok(X.check(p, { e: t }).ok, t); assert.ok(!X.check(p, { e: 'x/2-sqrt(x)' }).ok);
  const q = { type: 'volume', val: 64 * PI / 15, slips: [], R: by('root'), A: { d: 'v', c: 0 }, way: 'up' }; for (const t of ['64pi/15', '64π/15', '13.404', '(64/15)pi', 'V=4.266666666667 pi']) assert.ok(X.check(q, { e: t }).ok, t); for (const t of ['13.4', '4.267', '26.8']) assert.ok(!X.check(q, { e: t }).ok, t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(i * 31 + 7), t.value); s.add(p.text + p.way); } assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('mistake', p => { p.answer = p.answer === 'lim' ? 'none' : 'lim'; }); for (const t of ['name', 'easy']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('integral', p => { const a = p.options.find(o => o.key === 'ok'), b = p.options.find(o => o.key !== 'ok'); [a.t, b.t] = [b.t, a.t]; }); bad('part', p => { p.key.e += '+1'; }); bad('volume', p => { p.val *= 1.01; });
});
