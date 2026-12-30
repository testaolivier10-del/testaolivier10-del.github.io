/* Food Label Lab: the label rules of 21 CFR 101.9 on cases worked by hand, every food at every helping, and its validator
   over many seeded problems of each kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck, percentOf, printable, DV } from '../lib/nutrition-tool-checks/food-label-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('food-label-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'food-label-lab.json'), 'utf8'));

test('amounts are printed as the law says: Calories, fat, sodium, sugars, and calcium by FDA’s questions and answers', () => {
  const cases = [['kcal', 4, 0], ['kcal', 47, 45], ['kcal', 96, 100], ['kcal', 253, 250], ['fat', 0.4, 0], ['fat', 3.3, 3.5], ['fat', 7.6, 8], ['sodium', 4, 0], ['sodium', 137, 135], ['sodium', 143, 140], ['sodium', 566, 570], ['sugar', 0.4, 0], ['sugar', 11.6, 12], ['fiber', 2.4, 2], ['calcium', 176, 180], ['potassium', 243, 240], ['iron', 1.24, 1.2], ['vitd', 2.04, 2]];
  for (const [id, x, want] of cases) assert.ok(Math.abs(X.print(id, x) - want) < 1e-9, `${id} ${x}: ${X.print(id, x)}, not ${want}`);
});

test('percents: whole for sodium and sugars, steps of 2, 5 and 10 for vitamins and minerals; and the topic’s own worked pizza', () => {
  for (const [id, x, want] of [['sodium', 640, 28], ['sugar', 12, 24], ['sugar', 31, 62], ['calcium', 180, 15], ['calcium', 260, 20], ['calcium', 100, 8], ['iron', 6, 35], ['potassium', 240, 6], ['potassium', 90, 0]]) { assert.equal(X.percent(id, x), want, `${id} ${x}`); assert.equal(percentOf(id, x), want); }
  assert.equal(Math.round(2 * 640 / DV.sodium * 100), 56);
});

test('Explore: every label is printable, its percents agree with the slip at one serving, and every helping is the label times the servings', () => {
  for (const f of X.FOODS) {
    assert.ok(printable('kcal', f.kcal)); assert.equal(!!f.dual, f.sv >= 2 && f.sv <= 3, `${f.id}: a second column is for 2 to 3 servings`);
    for (const id of X.MAIN) { assert.ok(printable(id, f.n[id]), `${f.id} ${id}`); assert.equal(percentOf(id, f.n[id]), Math.round(f.n[id] / DV[id] * 100), `${f.id} ${id}: the label and the slip show different percents`); if (f.dual) { assert.ok(printable(id, f.n[id] * f.sv)); assert.equal(percentOf(id, f.n[id] * f.sv), Math.round(f.n[id] * f.sv / DV[id] * 100)); } }
    for (let i = 0; i <= Math.round(f.sv / f.step); i++) { const n = i * f.step, o = X.serve(f, n); for (const id of X.MAIN) { assert.ok(Math.abs(o.amt[id] - f.n[id] * n) < 1e-6); assert.ok(o.pct[id] < 180, `${f.id} ${id} runs over the jar`); } const say = X.says(f, n); assert.ok(!/undefined|NaN/.test(say) && say.length < 190, say); if (n) assert.ok(say.includes(X.amt(f.focus, o.amt[f.focus])), say); }
    assert.ok(X.whole(f).length < 110);
  }
});

test('two foods: the serving sizes differ, equal weight can be reached, and the words name the food that has more', () => {
  for (const p of X.PAIRS) {
    assert.notEqual(p.a.per, p.b.per); assert.equal(p.b.per % 5, 0); assert.equal(p.a.per % 5, 0); assert.ok(p.b.per < p.max); assert.ok(printable(p.nut, p.a.amt) && printable(p.nut, p.b.amt));
    const w = X.weigh(p, p.b.per); assert.ok(w.even); const say = X.weighSays(p, p.b.per); const more = w.a > w.b + 1e-9 ? p.a.name.toLowerCase() : w.a < w.b - 1e-9 ? p.b.name.toLowerCase() : 'both hold'; assert.ok(say.includes(more), say);
    assert.ok(/not a fair/.test(X.weighSays(p, p.a.per)));
  }
  assert.ok(X.PAIRS.some(p => p.a.amt < p.b.amt && p.a.amt / p.a.per > p.b.amt / p.b.per), 'at least one pair must turn round at equal weight');
});

test('answers are read however they are typed', () => {
  for (const [s, v] of [['1,280 mg', 1280], ['56%', 56], ['56 %', 56], ['2 1/2', 2.5], ['2½', 2.5], ['½', 0.5], ['3/4', 0.75], ['about 4.5 servings', 4.5], ['.5', 0.5], ['12,5', 12.5], ['= 30 g', 30], ['22.6 percent', 22.6]]) assert.equal(X.readNum(s), v, s);
  assert.equal(X.readNum('  '), null); assert.ok(Number.isNaN(X.readNum('a lot')));
});

test('400 problems of each kind, solved again from the label; every kind is deep and no answer key is lopsided', () => {
  for (const t of X.TYPES) {
    const errs = [], seen = new Set(), keys = {}; for (let i = 1; i <= +(process.env.N || 400); i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text + JSON.stringify(p.pair || p.food.n)); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 3), []); assert.ok(seen.size > 220, `${t.value}: ${seen.size} different`); for (const k in keys) assert.ok(keys[k] / +(process.env.N || 400) < 0.62, `${t.value}: ${k} is right ${keys[k]} times of 400`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
