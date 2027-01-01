/* Cohort Lab: its five towns, the club, the worked problems of the notes, its sentences and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, causeOf, designOf, seedOf, UNKIND } from '../lib/developmentalpsychology-tool-checks/cohort-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('cohort-lab'), data = JSON.parse(readFileSync(join(ROOT, 'developmentalpsychology', 'data', 'tools', 'cohort-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('each town has the cause its name says, read from the balloons alone', () => { const want = { birth: 'birth', age: 'age', both: 'both', hide: 'both', year: 'year' }; for (const k of X.ORDER) assert.equal(causeOf(X, X.WORLD[k]), want[k]); });
test('snapshot and life agree only where age is the cause', () => {
  const gap = k => X.snapshot(X.WORLD[k], 2025).gap, life = k => X.film(X.WORLD[k], 1945, 2025).change;
  assert.deepEqual([gap('birth'), life('birth')], [-21, 0]); assert.deepEqual([gap('age'), life('age')], [-30, -30]); assert.deepEqual([gap('both'), life('both')], [-30, -15]); assert.deepEqual([gap('hide'), life('hide')], [-12, 12]); assert.deepEqual([gap('year'), life('year')], [0, 20]);
});
test('the snapshot is the same as walking through the groups one by one', () => { for (const k of X.ORDER) for (let Y = 1965; Y <= 2025; Y += 10) { const w = X.WORLD[k], v = X.BIRTHS.filter(b => Y - b >= 20 && Y - b <= 80).map(b => X.score(w, b, Y)); assert.equal(v.length, 7); near(v[0] - v[6], X.snapshot(w, Y).gap, 1); assert.ok(Math.min(...v) >= 22 && Math.max(...v) <= 80, `${k} ${Y}`); } });
test('the club: all lose the same, and only selective leaving hides it', () => {
  for (const who of ['weak', 'any', 'none']) for (let a = 65; a <= 85; a++) { const c = X.club(a, who), here = c.list.filter(p => !p.gone); assert.equal(here.length, c.n); near(c.mean, here.reduce((s, p) => s + p.now, 0) / c.n, 1e-9); for (const p of c.list) near(p.start - p.now, 0.4 * (a - 65), 1e-9); near(c.sameFirst - c.mean, 0.4 * (a - 65), 1e-9); }
  near(X.club(65, 'weak').mean, 37, 1e-9); assert.ok(X.club(85, 'weak').mean > 35.5 && X.club(85, 'any').mean < 30.5 && X.club(85, 'none').mean === 29); assert.equal(X.club(85, 'weak').n, 6); assert.equal(X.club(85, 'any').n, 6);
});
test('the lines under the picture are whole at every setting and carry the numbers', () => {
  for (const k of X.ORDER) for (let Y = 1965; Y <= 2025; Y++) for (const b of X.BIRTHS.filter(X.followable)) { const s = plain(X.line(k, X.WORLD[k], Y, b)), f = X.film(X.WORLD[k], b, Y); assert.doesNotMatch(s, /undefined|NaN|[[\]|→]|--|—/); assert.doesNotMatch(s, UNKIND); assert.ok(s.length < 240, s); assert.ok(s.includes(String(Y)) && s.includes(String(b)), s); if (f.a1 - f.a0 >= 12 && Math.abs(f.change) >= 2 && !/jumped|before/.test(s)) assert.ok(s.includes(Math.abs(f.change) + ' point'), s); if (/jumped/.test(s)) assert.ok(f.end >= 2000 && Y >= 2000, s); }
  for (const who of ['weak', 'any', 'none']) for (let a = 65; a <= 85; a++) { const s = plain(X.line2(a, who)), c = X.club(a, who); assert.doesNotMatch(s, /undefined|NaN|[[\]|]/); assert.ok(s.includes(X.f1(c.mean)), s); if (a > 65) assert.ok(s.includes(X.f1(0.4 * (a - 65)) + ' kg'), s); }
});
test('designs are read from the cells: a column, a row, rows, a slanted line', () => { const g = on => ({ births: [1940, 1950, 1960], years: [1980, 1990, 2000], on }); assert.equal(designOf(g([[0, 1], [1, 1], [2, 1]])), 'cross'); assert.equal(designOf(g([[1, 0], [1, 1], [1, 2]])), 'long'); assert.equal(designOf(g([[0, 0], [1, 1], [2, 2]])), 'lag'); assert.equal(designOf(g([[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]])), 'seq'); });
test('the repair problem of the notes: 100 members with 34, 60 back with 33, once 38: 5 lost, and those who left had 28', () => { assert.equal(38 - 33, 5); assert.equal((100 * 34 - 60 * 38) / 40, 28); const p = { type: 'stay', ask: 'loss', key: 5, tol: 0.05, unit: 'kg', slips: [{ value: 1, why: 'x' }] }; for (const s of ['5', '-5', '5 kg', 'about 5', '5.0']) assert.ok(X.check(p, s).ok, s); assert.equal(X.check(p, '1').ok, false); });
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['7', 7], ['7 points', 7], ['7,5', 7.5], ['−3', -3], ['about 12 kg', 12]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('few'))); });
test('how many different problems there are', () => { const least = { world: 400, design: 600, split: 1200, stay: 1200, claim: 1000, pick: 200, repair: 350 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.grid || p.w || 0)); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
