/* Slit Lab: its model (collegephysics/assets/tools/math/slit-lab.js) against waves added over a period and places found by search, the
   numbers of the Chapter 24 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, power, ways, spacing, arr, seedOf } from '../lib/collegephysics-tool-checks/slit-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('slit-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'slit-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('4,000 random points: the extra path, and the brightness of the two waves added', () => {
  const r = M.rng(4); for (let i = 0; i < 4000; i++) { const st = { nm: 400 + r() * 300, d: 1.5 + r() * 2.5, y: r() * 6.8 - 3.4 }, W = ways(st.d, X.NL, st.y), q = X.paths(st); near(q.extra, (W[1] - W[0]) / st.nm, 1e-9); near(X.light(q.extra), power(W[0], W[1], st.nm), 1e-9); const e = q.extra; near(X.yOf(st, e), st.y, 1e-6); }
});

test('bright, dark and in between', () => { for (const [e, k] of [[0, 'bright'], [1, 'bright'], [-2, 'bright'], [0.5, 'dark'], [-1.5, 'dark'], [0.25, 'between'], [1.8, 'between'], [0.97, 'bright']]) assert.equal(X.kindOf(e), k, String(e)); assert.ok(Number.isNaN(X.yOf({ nm: 500, d: 2 }, 4.1))); });

test('the far wall: λL/d against the exact pattern, in water too', () => {
  const r = M.rng(8); for (let i = 0; i < 400; i++) { const st = { nm: 410 + r() * 280, d: 0.1 + r() * 0.3, L: 1 + r() * 3, n: r() < 0.3 ? 1.33 : 1 }, D = X.dy(st); near(D / spacing(st.nm, st.d, st.L, st.n), 1, 1e-3); near(X.extraFar({ ...st, y: D }), 1, 1e-3); }
});

test('the numbers of the notes: 532 nm through 0.200 mm at 3.60 m, and two antennas 5.00 m apart with 2.10 m waves', () => {
  near(X.dy({ nm: 532, d: 0.2, L: 3.6 }), 9.58, 0.005); assert.equal(X.beams(2100, 5), 5); near(M.Calc().slit(1, 2.1e9, 5), 24.8, 0.05); near(M.Calc().slit(2, 2.1e9, 5), 57.1, 0.05);
});

test('typed answers are read forgivingly', () => {
  for (const [t, u, v] of [['1.5', 'λ', 1.5], ['1½ λ', 'λ', 1.5], ['1 1/2', 'λ', 1.5], ['½', 'λ', 0.5], ['1/2 wavelength', 'λ', 0.5], ['2 wavelengths', 'λ', 2], ['λ', 'λ', 1], ['5.3 mm', 'mm', 5.3], ['0.53 cm', 'mm', 5.3], ['5.3e-3 m', 'mm', 5.3], ['5.3 × 10⁻³ m', 'mm', 5.3], ['530', 'nm', 530], ['0.53 µm', 'nm', 530], ['5.3 x 10^-7 m', 'nm', 530], ['1,050 nm', 'nm', 1050], ['24.8°', '°', 24.8], ['24.8 degrees', '°', 24.8], ['5 beams', 'beams', 5], ['2,5', 'mm', 2.5]]) near(X.readN(t, u) / v, 1, 1e-9, t);
  assert.equal(X.readN(' ', 'mm'), null); for (const [t, u] of [['abc', 'mm'], ['5 mm', 'λ'], ['5 s', 'mm']]) assert.ok(Number.isNaN(X.readN(t, u)), t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('waves', p => { p.key += 0.5; }); bad('what', p => { p.answer = p.answer === 'dark' ? 'bright' : 'dark'; }); bad('place', p => { p.key *= 1.4; }); bad('order', p => { p.key *= 1.5; }); bad('change', p => { p.after.d *= 2; p.after.one = false; p.kind = 'd'; }); bad('spacing', p => { p.key *= 2; }); bad('angle', p => { p.key *= 1.2; });
});

test('every kind goes on and on', () => {
  for (const t of X.TYPES) { const S = new Set(), k = new Set(); for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(JSON.stringify([p.st, p.after, p.text])); if (p.kind) k.add(p.kind); } assert.ok(S.size >= 800, `${t.value}: ${S.size}`); if (t.value === 'change') assert.equal(k.size, 8); }
});

test('the page script parses, and the tool is registered as Premium on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'collegephysics', 'assets', 'tools', 'slit-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'slit-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
