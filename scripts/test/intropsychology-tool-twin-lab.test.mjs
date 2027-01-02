/* Twin Lab of Introductory Psychology: the pairs that are drawn against the twin formulas, the two fields, the words, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, likeness, avg, seedOf } from '../lib/intropsychology-tool-checks/twin-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('twin-lab'), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const VS = Array.from({ length: 21 }, (_, i) => i / 2), ropes = P => [...P].flatMap(p => [p[0].rope, p[1].rope]), all = q => [...q.mz, ...q.dz];

test('the drawn pairs are as alike as the formulas say, in every setting', () => {
  for (const v of VS) for (const lift of [0, 1]) for (const apart of [0, 1]) { const C = 0.8 * v * v, V = 48 + 32 + C, s = apart ? 0 : C, q = X.sky({ v, lift, apart }); near(likeness(q.mz), (48 + s) / V, 1e-9, `mz ${v}`); near(likeness(q.dz), (24 + s) / V, 1e-9, `dz ${v}`); near(q.h, 48 / V, 0.021, 'h'); if (!apart) { near(q.c, C / V, 0.021, 'c'); near(q.h + q.c + q.e, 1, 0.0101, 'sum'); } }
});

test('every height is home + rope + gust; identical twins have equal ropes; a pair shares its home unless raised apart', () => {
  for (const v of VS) for (const apart of [0, 1]) { const q = X.sky({ v, lift: 0, apart }); for (const p of all(q)) { for (const u of p) near(u.y, u.land + u.rope + u.gust, 1e-9); if (!apart || !v) near(p[0].land, p[1].land, 1e-9); } for (const p of q.mz) near(p[0].rope, p[1].rope, 1e-9); assert.ok([...q.dz].some(p => Math.abs(p[0].rope - p[1].rope) > 3)); }
});

test('no gene and no gust ever moves: only homes do', () => { const a = X.sky({ v: 5, lift: 0, apart: 0 }); for (const v of VS) for (const lift of [0, 1]) for (const apart of [0, 1]) { const b = X.sky({ v, lift, apart }); assert.deepEqual(ropes(b.mz), ropes(a.mz)); assert.deepEqual(ropes(b.dz), ropes(a.dz)); all(b).forEach((p, i) => [0, 1].forEach(k => near(p[k].gust, all(a)[i][k].gust, 1e-12))); } });

test('better homes for all lift the average by 8 and change no share', () => { for (const v of VS) { const a = X.sky({ v, lift: 0, apart: 0 }), b = X.sky({ v, lift: 1, apart: 0 }); near(a.mean, 50, 1e-9); near(b.mean, 58, 1e-9); assert.equal(a.h, b.h); assert.equal(a.rMZ, b.rMZ); } });

test('everything fits the sky, no rope is shorter than nothing', () => { for (const v of VS) for (const lift of [0, 1]) for (const apart of [0, 1]) for (const p of all(X.sky({ v, lift, apart }))) for (const u of p) { assert.ok(u.y > 5 && u.y < 90, `y ${u.y}`); assert.ok(u.land > 1 && u.rope > 8, `${u.land} ${u.rope}`); } });

test('the fields: 80% inside each, the gap is soil plus seeds', () => { for (const soil of [0, 10, 40]) for (const seeds of [0, 12]) { const f = X.fields({ soil, seeds }); near(f.h, 0.8, 1e-9); near(f.gap, soil + seeds, 1e-9); near(avg([...f.plants[0]]) - avg([...f.plants[1]]), soil + seeds, 1e-9); for (const L of f.plants) { const m = avg([...L]); near(avg([...L].map(x => (x - m) ** 2)), 160, 1e-6); } } });

test('the line under the picture: never about one person, never a gap explained by the number', () => {
  for (const v of VS) for (const lift of [0, 1]) for (const apart of [0, 1]) { const t = X.sentence({ tab: 'sky', v, lift, apart }); assert.doesNotMatch(t, /NaN|undefined|null|\byour\b/); assert.ok(t.includes(X.pc(X.sky({ v, lift, apart }).h)), t); }
  for (const soil of [0, 30]) for (const seeds of [0, 12]) { const t = X.sentence({ tab: 'fields', soil, seeds }); assert.match(t, /80%/); assert.match(t, soil || seeds ? /all soil|could not tell|cannot tell/ : /no gap/); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['12', 12], ['12 cm', 12], ['12,5', 12.5], ['zero', 0], ['−8', 8]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('most'))); });

test('every kind of problem has many different ones', () => {
  const least = { compare: 1000, claim: 500, world: 80, adopt: 800, inter: 1000, seeds: 700 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) seen.add(X.generate(M.rng(seedOf(i)), t.value).text); assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('no answer wins by its frequency, and the mistake a problem is about never gives the right number', () => {
  for (const [t, most] of [['compare', 0.5], ['world', 0.35]]) { const c = {}; for (let i = 1; i <= 1500; i++) { const a = X.generate(M.rng(seedOf(i)), t).answer; c[a] = (c[a] || 0) + 1; } for (const [a, n] of Object.entries(c)) assert.ok(n / 1500 < most, `${t} ${a}: ${n}`); assert.ok(c.same || t === 'world'); }
  for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), 'seeds'), { f1, f2, h } = p.nums; if (p.key) for (const w of [h, 100 - h]) assert.ok(Math.abs(w * (f1 - f2) / 100 - p.key) > 0.5, p.text); }
  for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), 'inter'), n = p.nums, g = Math.abs((n.a1 - n.a0) - (n.b1 - n.b0)); assert.ok(g !== n.a1 - n.b1 && g !== n.a0 - n.b0, p.text); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'twin-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
