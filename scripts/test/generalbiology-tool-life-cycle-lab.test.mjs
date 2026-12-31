/* Life Cycle Lab: every choice at every stop of every life, the counts, the line under the picture, and its validator (seeded
   problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, seedOf } from '../lib/generalbiology-tool-checks/life-cycle-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('life-cycle-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'life-cycle-lab.json'), 'utf8'));
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the counts of the real species', () => { assert.deepEqual([...X.ORDER].map(k => X.SPECIES[k].n), [13, 39, 12, 7, 39]); });
test('in a plant meiosis makes spores and mitosis makes egg and sperm; in an animal meiosis makes egg and sperm', () => {
  for (const sp of ['moss', 'fern', 'pine', 'pea']) { assert.equal(X.right(sp, 's'), 'meiosis'); assert.equal(X.next(sp, 's'), 'p'); assert.equal(X.right(sp, 'g'), 'mitosis'); assert.equal(X.next(sp, 'g'), 'c'); assert.match(plain(X.apply(sp, 's', 'meiosis').say), /spores/); } assert.equal(X.next('wolf', 's'), 'c'); assert.equal(X.stops('wolf').length, 3);
});
test('the right choices lead once around and back, with the sets of each stop; just one choice works at each', () => {
  for (const sp of X.ORDER) { const a = X.stops(sp); let k = a[0]; for (let i = 0; i < a.length; i++) { assert.equal([...X.OPS].filter(op => X.apply(sp, k, op).ok).length, 1); const o = X.apply(sp, k, X.right(sp, k)); assert.equal(o.sets, X.SETS[o.next], `${sp} ${k}`); assert.equal(o.count, o.sets * X.SPECIES[sp].n); k = o.next; } assert.equal(k, a[0]); }
});
test('a wrong choice leads nowhere: one set is never halved, and mitosis in place of meiosis keeps two sets', () => {
  for (const sp of X.ORDER) for (const k of X.stops(sp)) for (const op of X.OPS) { const o = X.apply(sp, k, op); if (o.ok) continue; assert.equal(o.next, null); if (op === 'meiosis' && X.SETS[k] === 1) assert.ok(o.stuck); if (op === 'fertilization') assert.ok(o.stuck); if (k === 's' && op === 'mitosis') { assert.equal(o.sets, 2); assert.ok(plain(o.say).includes(`${4 * X.SPECIES[sp].n} chromosomes`)); } }
});
test('every line under the picture is whole and short', () => { for (const sp of X.ORDER) for (const k of X.stops(sp)) for (const t of [X.before(sp, k), ...X.OPS.map(op => X.apply(sp, k, op).say), ...X.OPS.map(X.during)]) { const p = plain(t); assert.doesNotMatch(p, /undefined|NaN|[[\]|→—]|wants/); assert.ok(p.length < 215, `${p.length} ${p}`); } });
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['24', 24], ['24 chromosomes', 24], ['2n = 24', 24], ['about 1,024', 1024]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('more'))); });
test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) seen.add(X.generate(M.rng(seedOf(i)), t.value).text); assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
