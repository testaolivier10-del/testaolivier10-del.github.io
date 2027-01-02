/* Parsimony Lab: Fitch's algorithm against a search over every state at every branch point, every move a student can make, the
   notes' worked numbers, the two real data sets, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/evolution-tool-checks/_shared.mjs';
import { check, steps, cost, allTrees, seedOf } from '../lib/evolution-tool-checks/parsimony-lab.mjs';
import { ROOT, loadMap } from '../lib/evolution-build.mjs';

const { M, model: X } = runtime('parsimony-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'evolution', 'data', 'tools', 'parsimony-lab.json'), 'utf8'));
const plain = x => JSON.parse(JSON.stringify(x)), sum = a => a.reduce((x, y) => x + y, 0), sites = D => plain(D.cols).map(c => c.s);

test('Fitch finds the fewest changes, and the changes it draws really give the table, on every tree of 3 to 6 taxa', () => {
  const r = M.rng(5); let n = 0;
  for (const m of [2, 3, 4, 5]) for (const t of plain(X.rooted(m))) for (let k = 0; k < (m === 5 ? 6 : 12); k++) {
    let s = ''; const L = 'ACGT'.slice(0, 2 + k % 3); for (let i = 0; i <= m; i++) s += L[Math.floor(r() * L.length)];
    const f = plain(X.fitch(t, s)); assert.equal(f.n, steps(t, s), `${JSON.stringify(t)} ${s}`); assert.equal(f.n, cost(t, s)); assert.equal(f.changes.length, f.n, 'as many marks as changes');
    const at = Object.fromEntries(f.changes.map(c => [c.clade, c.to])); (function down(x, st) { const key = X.key(x), now = at[key] || st; if (typeof x === 'number') assert.equal(now, s[x], 'a tip gets another state than the table says'); else x.forEach(y => down(y, now)); })(t, s[0]); n++;
  }
  assert.equal(n, 858);
});

test('all trees are there once: 3, 15, 105, 945', () => { for (const [m, k] of [[3, 3], [4, 15], [5, 105], [6, 945]]) { const a = plain(X.rooted(m)).map(t => X.canon(t)); assert.equal(a.length, k); assert.equal(new Set(a).size, k); const tips = Array.from({ length: m }, (_, i) => i + 1); assert.deepEqual(new Set(allTrees(tips).map(t => X.canon([0, t]))), new Set(a)); } });

test('the worked problem of the notes: 5, 6 and 7 changes', () => {
  const S = ['AACC', 'GGGG', 'TCTC', 'AAAT', 'GGTT'], T = { PQ: [0, [1, [2, 3]]], PR: [0, [2, [1, 3]]], PS: [0, [3, [1, 2]]] };
  assert.deepEqual([X.total(T.PQ, S), X.total(T.PR, S), X.total(T.PS, S)], [5, 6, 7]); assert.deepEqual(S.map(X.informative), [true, false, true, false, true]); assert.deepEqual(plain(X.score(T.PQ, S)), [1, 0, 2, 1, 1]);
});

test('any move gives a whole tree again, never the same one, and every tree can be reached from the start', () => {
  for (const D of [X.SETS.animals, X.SETS.whales]) { const m = D.taxa.length - 1, all = X.rooted(m).length, seen = new Set([X.canon(D.start)]); let edge = [plain(D.start)];
    while (edge.length) { const next = []; for (const t of edge) { const keys = []; (function w(x) { keys.push(X.key(x)); if (typeof x !== 'number') x.forEach(w); })(t[1]); for (const a of keys) for (const b of [...keys, '0']) { const u = X.move(t, a, b); if (!u) continue; assert.notEqual(b, '0'); assert.equal(plain(X.tips(u)).sort().join(), plain(X.tips(t)).sort().join()); assert.equal(u[0], 0); const c = X.canon(u); assert.notEqual(c, X.canon(t)); if (!seen.has(c)) { seen.add(c); next.push(plain(u)); } } } edge = next; }
    assert.equal(seen.size, all); }
});

test('animals: 9 changes on one tree of 945, the accepted one, and only wings change twice. Whales: 7 on one of 15, whale beside hippo', () => {
  const A = X.SETS.animals, z = X.search(6, sites(A)); assert.equal(z.min, 9); assert.equal(z.best.length, 1); assert.equal(X.canon(z.best[0]), X.canon([0, [1, [2, [[3, 4], [5, 6]]]]])); assert.deepEqual(plain(X.score(z.best[0], sites(A))), [1, 1, 1, 1, 1, 1, 1, 2]); assert.equal(X.total(A.start, sites(A)), 12); assert.equal(new Set(plain(A.cols).map(c => c.l)).size, 8);
  const W = X.SETS.whales, y = X.search(4, sites(W)); assert.equal(y.min, 7); assert.equal(y.best.length, 1); assert.equal(X.canon(y.best[0]), X.canon([0, [1, [2, [3, 4]]]])); assert.equal(X.total(W.start, sites(W)), 12);
});

test('the cause line tells the total and what a move did', () => {
  for (const D of [X.SETS.animals, X.SETS.whales]) { const S = sites(D), was = plain(X.score(D.start, S)); for (const t of plain(X.rooted(D.taxa.length - 1))) { const now = plain(X.score(t, S)); for (const c of [X.chain(D, now), X.chain(D, now, was, 7)]) { const w = c.map(o => o.t).join(' '); assert.ok(w.includes(`${sum(now)} changes in all`)); assert.doesNotMatch(w, /undefined|NaN/); } } }
});

test('every kind of problem has over a thousand different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(JSON.stringify([p.tree, p.sites])); } assert.ok(seen.size > 1000, `${t.value}: ${seen.size}`); } });

test('the validator passes: 300 problems of each type (100 full searches)', () => { assert.deepEqual(check(data, loadMap()), []); });
