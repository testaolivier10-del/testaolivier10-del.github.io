/* Electric Field Lab: its model (collegephysics/assets/tools/math/electric-field-lab.js) against Coulomb's law in SI units, the slope of
   the potential, energy for the moving bead, the numbers of the Chapter 16 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, coulomb, volts, arr, seedOf } from '../lib/collegephysics-tool-checks/electric-field-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('electric-field-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'electric-field-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const random = (r, n) => ({ balls: Array.from({ length: n }, () => ({ q: r.nonzero(-5, 5), x: r() * 12 - 6, y: r() * 8 - 4 })), p: { x: 0, y: 0 } });

test('4,000 random set-ups: the total is the sum of Coulomb forces on a test charge, and the slope of the potential', () => {
  const r = M.rng(3); let n = 0; while (n < 4000) { const st = random(r, r.int(1, 4)), x = r() * 14 - 7, y = r() * 10 - 5; if (st.balls.some(b => Math.hypot(b.x - x, b.y - y) < 1)) continue; n++; st.p = { x, y }; const a = X.field(st, x, y), b = coulomb(st.balls, x, y), s = X.parts(st).max, h = 1e-3; near(a.x, b.x, 1e-6 * s); near(a.y, b.y, 1e-6 * s);
    near(a.x, -(volts(st.balls, x + h, y) - volts(st.balls, x - h, y)) / (2 * h / 100), 1e-4 * s); near(a.y, -(volts(st.balls, x, y + h) - volts(st.balls, x, y - h)) / (2 * h / 100), 1e-4 * s); const q = X.parts(st); near(q.each.reduce((z, f) => z + f.x, 0), q.total.x, 1e-9 * s); }
});

test('the numbers of the notes: +7 nC at 15 cm, and two +5 nC balls 5 cm from the point', () => {
  near(X.one({ q: 7, x: 0, y: 0 }, 15, 0).E, 2800, 10); const q = X.parts({ balls: [{ q: 5, x: -3, y: 0 }, { q: 5, x: 3, y: 0 }], p: { x: 0, y: 4 } }); near(q.each[0].E, 1.8e4, 60); near(q.total.E, 2.9e4, 300); near(q.total.x, 0, 1e-6);
});

test('a bead let go: kinetic energy equals charge times the voltage it crosses, it starts along the force, and it ends on a ball or keeps going', () => {
  const r = M.rng(9); let hits = 0, runs = 0; while (runs < 300) { const st = random(r, r.int(1, 3)), q = r.pick([1, -1]), s = { x: r() * 8 - 4, y: r() * 6 - 3, vx: 0, vy: 0, t: 0, q }; if (st.balls.some((b, i) => Math.hypot(b.x - s.x, b.y - s.y) < 1.4 || st.balls.some((c, j) => j > i && Math.hypot(b.x - c.x, b.y - c.y) < 1.8))) continue; runs++; const V0 = volts(st.balls, s.x, s.y), f = X.field(st, s.x, s.y), x0 = s.x, y0 = s.y; let hit = 0, first = true;
    for (let k = 0; k < 600 && !hit; k++) { hit = X.fall(st, s, 1 / 60); if (first) { first = false; assert.ok((s.x - x0) * f.x * q + (s.y - y0) * f.y * q > 0, 'starts along the force'); } if (Math.hypot(s.x, s.y) > 14) break; }
    const KE = 0.5 * X.MASS * (s.vx ** 2 + s.vy ** 2) / 1e4, W = q * 1e-9 * (V0 - volts(st.balls, s.x, s.y)); near(KE, W, 0.004 * Math.abs(W) + 2e-9, 'energy'); if (hit) { hits++; assert.ok(st.balls[hit - 1].q * q < 0 || st.balls.length > 1); } }
  assert.ok(hits > 60, String(hits));
});

test('field lines follow the field, and their number follows the charge', () => {
  for (const k in X.START) { const st = X.start(k), L = X.lines(st, [-7, -5, 7, 5]); for (const l of L) { assert.ok(l.length > 3); for (let i = 1; i < l.length; i += 9) { const a = l[i - 1], b = l[i], f = X.field(st, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), d = Math.hypot(b[0] - a[0], b[1] - a[1]); const c = ((b[0] - a[0]) * f.x + (b[1] - a[1]) * f.y) / d / Math.hypot(f.x, f.y); assert.ok(c > 0.97, `${k} ${c}`); } }
    for (const b of st.balls) if (b.q > 0) assert.equal(L.filter(l => Math.hypot(l[0][0] - b.x, l[0][1] - b.y) < X.RB + 0.01).length, 4 * b.q, k); else near(L.filter(l => { const e = l[l.length - 1]; return Math.hypot(e[0] - b.x, e[1] - b.y) < X.RB + 0.02; }).length, -4 * b.q, 2, k); }
});

test('typed answers are read forgivingly', () => {
  for (const [t, u, v] of [['18000', 'N/C', 18000], ['18,000', 'N/C', 18000], ['1.8e4', 'N/C', 18000], ['1.8 x 10^4', 'N/C', 18000], ['1.8 × 10⁴ N/C', 'N/C', 18000], ['18 kN/C', 'N/C', 18000], ['36 μN', 'N', 3.6e-5], ['36 uN', 'N', 3.6e-5], ['3.6×10⁻⁵', 'N', 3.6e-5], ['3.6 x 10^-5 N', 'N', 3.6e-5], ['4.5 nC', 'nC', 4.5], ['4.5e-9 C', 'nC', 4.5]]) near(X.readN(t, u) / v, 1, 1e-9, t);
  assert.equal(X.readN(' ', 'N'), null); for (const t of ['abc', '1/2', '5 N/C']) assert.ok(Number.isNaN(X.readN(t, 'N')), t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('arrow', p => { p.key += 40; }); bad('zero', p => { p.x += 0.5; }); bad('change', p => { p.factor += 1; }); bad('single', p => { p.key *= 1.1; }); bad('line', p => { p.key.dir = p.key.dir === 'left' ? 'right' : 'left'; }); bad('corner', p => { p.key *= 1.1; }); bad('force', p => { p.key.dir = 'up'; p.q = -p.q; });
});

test('every kind goes on and on', () => {
  for (const t of X.TYPES) { const S = new Set(), k = new Set(); for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(JSON.stringify([p.st, p.after, p.q, p.ask, p.text])); if (p.kind) k.add(p.kind); } assert.ok(S.size >= 380, `${t.value}: ${S.size}`); if (t.value === 'change') assert.equal(k.size, 9); }
});

test('the page script parses, and the tool is registered as Premium on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'collegephysics', 'assets', 'tools', 'electric-field-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'electric-field-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
