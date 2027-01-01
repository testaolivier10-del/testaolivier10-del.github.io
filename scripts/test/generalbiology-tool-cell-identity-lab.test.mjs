/* Cell Identity Lab: the pairs of factors, all 256 sets of them, every cut, the lines under the picture, and its validator
   (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, PAIR, seedOf } from '../lib/generalbiology-tool-checks/cell-identity-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('cell-identity-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'cell-identity-lab.json'), 'utf8'));
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
const SETS = Array.from({ length: 256 }, (_, i) => [...X.TFS].filter((t, j) => i >> j & 1));

test('each gene has the pair of factors that the papers give', () => { for (const g of X.SPECIAL) assert.deepEqual([...g.tf], PAIR[g.name]); });
test('every one of the 256 sets: both factors run a gene, one gives a trickle, none leaves it silent; GAPDH is always on', () => {
  for (const S of SETS) { let on = []; for (const g of X.GENES) { const n = X.level(g, S); assert.equal(n, g.tf.length ? PAIR[g.name].filter(t => S.includes(t)).length : 2); if (g.tf.length && n === 2) on.push(g.cell); } assert.equal(X.cell(S), on.length === 1 ? on[0] : on.length ? 'mixed' : 'none'); }
});
test('the line under Make a cell is whole for every set and agrees with it', () => {
  for (const S of SETS) for (const did of [null, ['PDX1', true], ['PDX1', false]]) {
    const t = plain(X.line({ set: S, did })), on = X.SPECIAL.filter(g => X.level(g, S) === 2); assert.doesNotMatch(t, /undefined|NaN|[[\]|—]/); assert.ok(t.length < 235, t);
    if (on.length === 1) assert.ok(t.includes('you get a') && t.includes(on[0].cname), t); else assert.ok(!t.includes('you get a'), t); if (on.length > 1) for (const g of on) assert.ok(t.includes(g.name), t);
  }
});
test('a cut switch matters only in the cell that uses it; a cut gene matters in all', () => {
  const P = ['red', 'bcell', 'nerve', 'gene'];
  for (let i = 0; i < 16; i++) { const C = P.filter((x, j) => i >> j & 1); for (const u of X.USERS) assert.equal(X.made(u.id, C), !C.includes('gene') && !C.includes(u.id)); const t = plain(X.line2(C)); assert.doesNotMatch(t, /undefined|[[\]|—]/); assert.ok(t.length < 235, t); assert.equal(/fetal hemoglobin/.test(t), !X.made('red', C), t); }
});
test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.start, p.table])); } assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
