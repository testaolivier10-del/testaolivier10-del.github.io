/* Induction Lab: every current direction against cross products (v x B around the loop, Biot-Savart for its own field), sizes
   against Faraday's law, pushes against I dl x B, the numbers of the Chapter 20 notes, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, arr, seedOf, emfOf, own, truth, pushOf, Bat } from '../lib/collegephysics-tool-checks/induction-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('induction-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'induction-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('magnet and ring: 1,500 random moments, emf from v x B at every piece of the ring, and its own field against the change', () => {
  const r = M.rng(3); let n = 0;
  for (let i = 0; i < 1500; i++) {
    const st = { view: 'ring', pole: r() < 0.5 ? 1 : -1, mx: -16 + 32 * r(), rx: -2 + 4 * r(), vm: -30 + 60 * r(), vr: r() < 0.5 ? 0 : -20 + 40 * r() }, x = st.mx - st.rx, e = emfOf(st), top = 6.4e-4 / 10 * Math.abs(st.vm - st.vr);
    near(e, -X.rate(st), 1e-3 * top, 'emf'); if (Math.abs(x) < 0.2) continue; n++;
    const s = X.sense(st); assert.equal(s, truth(st)); if (!s) continue; const d = X.flux({ ...st, mx: st.mx + st.vm * 1e-3, rx: st.rx + st.vr * 1e-3 }) - X.flux(st); assert.ok(own(st, s) * d < 0, 'Lenz');
    assert.equal(own(st, s) > 0 ? 'right' : 'left', X.toward(st, s));
  }
  assert.ok(n > 1400); assert.equal(truth({ view: 'ring', pole: 1, mx: -10, rx: 0, vm: 5, vr: 0 }), -1); // the figure of the notes: field to the right, growing
});

test('the four rows of the table in the notes', () => {
  for (const [B, k, s] of [[-0.5, 0.5, 1], [-0.5, -0.3, -1], [0.5, 0.5, -1], [0.5, -0.3, 1]]) { const st = { view: 'face', field: { kind: 'wide', B }, k, loop: { shape: 'rect', cx: 0, cy: 0, w: 6, h: 5 }, v: [0, 0] }; assert.equal(X.sense(st), s); assert.equal(truth(st), s); }
  const coil = { view: 'face', field: { kind: 'coil', R: 6, I: -4 }, k: 0.5, loop: { shape: 'circle', cx: 0, cy: 0, w: 6, h: 6 }, v: [0, 0] }; assert.equal(X.sense(coil), 1); assert.equal(truth(coil), 1); assert.ok(Bat(coil, [0, 0, 0])[2] < 0);
});

test('a loop crossing the field: 600 random moments of the second tab, emf, push and heat', () => {
  const r = M.rng(9); let live = 0;
  for (let i = 0; i < 600; i++) {
    const st = { view: 'face', field: { kind: 'box', x0: -6, x1: 6, y0: -5.5, y1: 5.5, B: (r() < 0.5 ? 1 : -1) * (0.1 + r()) }, k: 0, loop: { shape: r.pick(['rect', 'circle', 'tri']), cx: -13 + 26 * r(), cy: 0, w: 8, h: 7 }, v: [-30 + 60 * r(), 0] }, e = emfOf(st), rate = X.rate(st);
    near(e, -rate, 2.5e-2 * Math.abs(st.field.B * 0.07 * st.v[0] / 100) + 1e-9, 'emf'); const s = X.sense(st); if (Math.abs(e) < 1e-2 * Math.abs(st.field.B * 0.07 * st.v[0] / 100)) continue; live++; assert.equal(s, truth(st));
    const I = -rate / X.LOOP.R, F = X.force(st, I), G = pushOf(st, I); near(F[0], G[0], 0.05 * Math.abs(G[0]) + 1e-4, 'push'); assert.ok(F[0] * st.v[0] < 0, 'against the motion'); const top = (st.field.B * 0.07 * st.v[0] / 100) ** 2 / X.LOOP.R; near(-F[0] * st.v[0] / 100, I * I * X.LOOP.R, 0.015 * top, 'work becomes heat');
  }
  assert.ok(live > 250);
});

test('sizes: the rail problem of the notes, and field lines that count the flux', () => {
  const st = { view: 'face', field: { kind: 'box', x0: 0, x1: 100, y0: -50, y1: 50, B: 0.75 }, k: 0, loop: { shape: 'rect', cx: 0, cy: 0, w: 60, h: 40 }, v: [500, 0] }; near(Math.abs(X.rate(st)), 1.5, 1e-6); near(Math.abs(X.force(st, 0.5)[0]), 0.15, 1e-3);
  const n = 40, L = X.lines(n); for (const l of L) { let gap = 0; l.forEach((p, i) => { if (i && Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 3) gap = p[1]; }); assert.ok(!gap || gap > 15, 'a jump in sight ' + gap); } for (let x = -16; x <= 16; x += 0.5) { if (Math.abs(Math.abs(x) - 5) < 0.6) continue; const c = L.reduce((a, l) => a + X.linked(l, x), 0) / n; near(c, X.ringFlux(1, x) / X.RING.phi0, 0.045, `lines at ${x}`); }
});

test('typed answers are read forgivingly', () => {
  for (const [t, u, v] of [['0.024', 'V', 0.024], ['24 mV', 'V', 0.024], ['2.4 x 10^-2 V', 'V', 0.024], ['0,024', 'V', 0.024], ['350 mA', 'A', 0.35], ['50 cm/s', 'm/s', 0.5], ['50 turns', 'turns', 50], ['20 ms', 's', 0.02]]) near(X.readN(t, u), v, 1e-9, t);
  assert.equal(X.readN(' ', 'V'), null); for (const t of ['abc', '1/2', '4 Q']) assert.ok(Number.isNaN(X.readN(t, 'V')), t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, other = p => { p.answer = p.options.find(o => o.key !== p.answer).key; };
  for (const t of ['ring', 'loop', 'wire', 'back', 'force', 'graph']) bad(t, other); bad('emf', p => { p.key *= 1.05; });
});

test('every kind goes on and on, and every answer is used', () => {
  for (const t of X.TYPES) { const S = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(JSON.stringify([p.st, p.text, p.options && p.options.map(o => o.t)])); n[p.answer] = (n[p.answer] || 0) + 1; } assert.ok(S.size >= 900, `${t.value}: ${S.size}`); if (t.value !== 'emf') for (const k in n) assert.ok(n[k] > 60, `${t.value} ${JSON.stringify(n)}`); }
});
