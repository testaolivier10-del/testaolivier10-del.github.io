/* Lens Lab: its model (collegephysics/assets/tools/math/lens-lab.js) against two traced rays, the free lens area by counting, the
   numbers of the Chapter 22 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, trace, area, arr, seedOf } from '../lib/collegephysics-tool-checks/lens-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('lens-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'lens-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('4,000 random set-ups: every ray from one point goes through its image, for real and virtual images', () => {
  const r = M.rng(5); for (let n = 0; n < 4000; n++) { const f = (r() < 0.5 ? -1 : 1) * (3 + r() * 20), d = 1 + r() * 40; if (Math.abs(1 / f - 1 / d) < 1e-3) continue; const q = X.img(f, d), t = trace(f, d); near(q.di / t.di, 1, 1e-9); near(q.m, t.m, 1e-9 * Math.abs(t.m)); assert.equal(q.real, t.real);
    for (let k = 0; k < 5; k++) { const h = r() * 6 - 3, y = r() * 10 - 5; near(X.after(f, d, h, y, q.di), q.m * h, 1e-6 * (1 + Math.abs(q.di))); } near(X.after(f, d, 2, 0, 1), -2 / d, 1e-9); near(X.after(f, d, 2, 2, Math.abs(f)), f > 0 ? 0 : 4, 1e-9); }
});

test('the screen: a point lands at k h + b y, sharp only at the image', () => {
  const r = M.rng(6); for (let n = 0; n < 1000; n++) { const f = 3 + r() * 12, d = f * (1.1 + r() * 3), s = 3 + r() * 40, h = r() * 6 - 3, y = r() * 10 - 5, q = X.spot(f, d, s); near(q.k * h + q.b * y, X.after(f, d, h, y, s), 1e-9); near(X.spot(f, d, X.img(f, d).di).b, 0, 1e-9); }
  near(X.spot(Infinity, 14, 10).b, 1 + 10 / 14, 1e-12); assert.ok(X.sharp({ f: 8, d: 14, s: 56 / 3 })); assert.ok(!X.sharp({ f: 8, d: 14, s: 16 }));
});

test('the free part of the lens: exact area against counting', () => {
  const r = M.rng(7); for (const k of ['card', 'coin', 'hole']) for (let i = 0; i < 12; i++) { const y = r() * 2 * X.OFF.card - X.OFF.card, L = r.pick([2.5, 5, 7.5, 10]), c = k === 'card' ? { k, y: y * L / 5, h: L } : { k, y: y * 0.7 }; near(X.share(c, L), area(c, L, X), 0.004, `${k} ${y} ${L}`); }
  near(X.share({ k: 'card', y: 5 }), 0.5, 1e-9); near(X.share({ k: 'coin', y: 0 }), 0.84, 1e-9); near(X.share({ k: 'hole', y: 0 }), 0.09, 1e-9); near(X.share({ k: 'card', y: 0 }), 0, 1e-9); near(X.share({ k: 'card', y: X.OFF.card }), 1, 1e-9);
});

test('the numbers of the notes: f = 15 cm with a wall at 240 cm, and the stamp seen through a diverging lens', () => {
  near(X.img(15, 16).di, 240, 1e-9); near(X.img(15, 16).m, -15, 1e-9); near(X.img(-8, 12).di, -4.8, 1e-9); near(X.img(-8, 12).m, 0.4, 1e-9); assert.ok(X.img(8, 8).none); near(X.img(Infinity, 14).di, -14, 0);
});

test('typed answers are read forgivingly', () => {
  for (const [t, v] of [['-4.8', -4.8], ['−4.8 cm', -4.8], ['-4,8', -4.8], ['-48 mm', -4.8], ['-0.048 m', -4.8], ['+4.80', 4.8], ['f = 12 cm', 12]]) near(X.readN(t, 'cm'), v, 1e-9, t); near(X.readN('−8 D', 'D'), -8, 0); near(X.readN('4 diopters', 'D'), 4, 0); assert.equal(X.readN(' ', 'cm'), null); for (const t of ['abc', '1/2', '4 D']) assert.ok(Number.isNaN(X.readN(t, 'cm')), t); assert.ok(Number.isNaN(X.readN('4 cm', 'D')));
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('cover', p => { p.answer = p.options.find(o => o.key !== 'k').key; delete p.options.find(o => o.key === 'k').why; }); bad('sharp', p => { p.key += 3; }); bad('aim', p => { p.key *= 1.2; }); bad('kind', p => { p.key.a = p.key.a === 'real' ? 'virtual' : 'real'; }); bad('image', p => { p.key = -p.key; }); bad('height', p => { p.ho *= 1.2; }); bad('lens', p => { p.key *= 1.1; });
});

test('every kind goes on and on', () => {
  for (const t of X.TYPES) { const S = new Set(), k = new Set(); for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(JSON.stringify([p.st, p.after, p.text])); if (p.kind) k.add(p.kind); } assert.ok(S.size >= 200, `${t.value}: ${S.size}`); if (t.value === 'cover') assert.equal(k.size, 10); }
});

test('the page script parses, and the tool is registered as Premium on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'collegephysics', 'assets', 'tools', 'lens-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'lens-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
