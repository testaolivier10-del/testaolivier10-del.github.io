/* Shuffle Lab: every deal counted one by one against the model's quick count, the notes' snails and hens (10.5), random piles against the exact p,
   the words under the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, count, deals, seedOf } from '../lib/biostatistics-tool-checks/shuffle-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X } = runtime('shuffle-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`), D = (a, b) => ({ v: [...a, ...b], n1: a.length });

test('the notes: six snails 4/20, eleven hens 8/462 with 6 on one side', () => { const s = D([14, 17, 19], [8, 11, 15]); near(X.real(s).gap, 5.333, 0.001); assert.deepEqual({ ...X.exact(s, 2) }, { hits: 4, all: 20, p: 0.2 }); const h = D([31, 36, 40, 52, 75], [18, 22, 25, 29, 34, 37]); near(X.real(h).gap, 19.3, 0.001); assert.equal(X.exact(h, 2).hits, 8); assert.equal(X.exact(h, 1).hits, 6); assert.equal(X.exact(h, 2).all, 462); });

test('the quick count is the count of every deal, one by one, for random groups of any size', () => { const r = M.rng(11); for (let i = 0; i < 250; i++) { const n1 = 2 + Math.floor(r() * 5), n2 = 2 + Math.floor(r() * 5), v = Array.from({ length: n1 + n2 }, () => 5 + Math.floor(r() * 20)), d = { v, n1 }; for (const side of [1, 2]) { const a = X.exact(d, side), b = count(v, n1, side); assert.equal(a.hits, b.hits); assert.equal(a.all, b.all); } } });

test('the examples: same plants with and without a feed that works, the same gap with wild scatter, 0.10 as the floor for three against three', () => {
  const S = Object.fromEntries(X.SETS.map(s => [s.id, s])), p = (id, add) => { const d = X.study(S[id], add ?? S[id].add), c = count([...d.v], d.n1, 2); near(X.exact(d, 2).p, c.p); return c; };
  near(p('clear').p, 414 / 12870); near(p('none').p, 11424 / 12870); near(p('clear').gap, p('wild').gap); near(p('wild').p, 4474 / 12870); for (let a = 4; a <= 8; a++) near(p('three', a).p, 0.1); near(p('odd').p, 9254 / 12870); let last = 2; for (let a = 0; a <= 8; a++) { const q = p('clear', a).p; assert.ok(q < last); last = q; }
});

test('a random deal: right number of names, every deal as likely, and many of them give the exact p', () => { const r = M.rng(4), d = X.study(X.SETS[0], 3), n = 20000; let k = 0; const seat = Array(16).fill(0); for (let i = 0; i < n; i++) { const on = [...X.deal(r, d)]; assert.equal(on.filter(Boolean).length, 8); on.forEach((x, j) => { if (x) seat[j]++; }); if (X.big(d, X.sumOf(d, on), 2)) k++; } near(k / n, X.exact(d, 2).p, 0.007); seat.forEach(s => near(s / n, 0.5, 0.015)); });

test('the real deal always counts, and swapping the groups mirrors the pile', () => { for (const s of X.SETS) for (let a = 0; a <= 8; a++) { const d = X.study(s, a); assert.ok(X.big(d, X.real(d).s, 1) && X.big(d, X.real(d).s, 2)); const w = [...X.ways(d)], T = X.sum(d.v); assert.equal(w.reduce((q, x) => q + x.c, 0), deals([...d.v], d.n1).length); w.forEach(x => assert.equal(x.c, w.find(y => y.s === T - x.s).c)); } });

test('the line under the picture', () => { for (const s of X.SETS) for (let a = 0; a <= 8; a++) for (const side of [1, 2]) { const d = X.study(s, a), L = [X.sayStart(d), X.sayOne(d, X.real(d).s, side), X.sayMany(d, 0, 100, side), X.sayMany(d, 3, 12, side), X.sayMany(d, 40, 1000, side), X.sayAll(d, a, side, s.id === 'odd')]; for (const t of L) assert.doesNotMatch(t, /NaN|undefined|proves|the feed works/); const e = X.exact(d, side); assert.ok(L[5].includes(X.whole(e.hits))); if (a > 0 && e.p > 0.1 && s.id !== 'odd' && s.id !== 'three') assert.match(L[5], /does not show that nothing happened/); } assert.match(X.sayMany(X.study(X.SETS[0], 4), 0, 100, 2), /less than 0\.01/); });

test('answers may be typed as a decimal, a percent or a fraction', () => { for (const [t, v] of [['0.08', 0.08], ['.08', 0.08], ['0,08', 0.08], ['8%', 0.08], ['8 percent', 0.08], ['2/25', 0.08], ['2 / 12,870', 2 / 12870], ['p = 0.08', 0.08], ['2 of 25', 0.08]]) near(X.readNum(t), v, 1e-12, t); assert.ok(Number.isNaN(X.readNum('abc')) && X.readNum('  ') === null); });

test('every kind of problem has many different ones, and answers are not lopsided', () => { for (const t of X.TYPES) { const seen = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.pic.d.v.join()); if (t.value === 'change') n[p.answer] = (n[p.answer] || 0) + 1; if (t.value === 'which' || t.value === 'mean') { const j = p.options.findIndex(o => o.key === p.answer); n[j] = (n[j] || 0) + 1; } } assert.ok(seen.size > 900, `${t.value}: ${seen.size}`); for (const k in n) assert.ok(n[k] > 150 && n[k] < 560, `${t.value} ${JSON.stringify(n)}`); } });

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'shuffle-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
