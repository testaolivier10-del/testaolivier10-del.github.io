/* Mobility Ladder Lab: its US moves against the published table, its counts against children counted one by one, its sentences against
   the picture's numbers, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, families, seedOf } from '../lib/sociology-tool-checks/mobility-ladder-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('mobility-ladder-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'mobility-ladder-lab.json'), 'utf8')), plain = x => JSON.parse(JSON.stringify(x)), sum = a => a.reduce((p, q) => p + q, 0);

test('the US moves are Table II of Chetty, Hendren, Kline and Saez 2014, as printed (rows: the child, columns: the parents)', () => {
  const printed = [[33.7, 24.2, 17.8, 13.4, 10.9], [28.0, 24.2, 19.8, 16.0, 11.9], [18.4, 21.7, 22.1, 20.9, 17.0], [12.3, 17.6, 22.0, 24.4, 23.6], [7.5, 12.3, 18.3, 25.4, 36.5]];
  for (let s = 0; s < 5; s++) { assert.deepEqual(plain(X.US[s]), printed.map(r => r[s])); assert.ok(Math.abs(sum(plain(X.US[s])) - 100) < 0.11); } for (const r of printed) assert.ok(Math.abs(sum(r) - 100) < 0.6); // every fifth of children is a fifth
});

test('whole children: a hundred, each within one of the percent; invented countries keep their fifths', () => {
  for (const c of X.PLACES) for (let s = 0; s < 5; s++) { const h = plain(X.hundred(c.m[s])); assert.equal(sum(h), 100); h.forEach((n, j) => assert.ok(Math.abs(n - c.m[s][j]) < 1)); if (!c.real) assert.equal(sum(c.m.map(r => r[s])), 100); }
});

test('who earns more and who stands higher, counted child by child', () => {
  for (const c of X.PLACES) for (let s = 0; s < 5; s++) for (let g = X.LO; g <= X.HI; g += X.STEP) for (const top of [false, true]) {
    const inc = plain(X.INC).map((v, j) => top && g > 0 ? v + (j === 4 ? sum(plain(X.INC)) * g / 100 : 0) : v * (100 + g) / 100), ids = plain(X.hundred(c.m[s])).flatMap((n, j) => Array(n).fill(j)), t = X.tally(c.m[s], s, g, top);
    assert.equal(t.more, ids.filter(j => inc[j] > X.INC[s] + 0.5).length); assert.equal(t.up, ids.filter(j => j > s).length); assert.equal(t.more + t.same + t.less, 100); assert.equal(t.up + t.stay + t.down, 100);
    if (top && g > 0) assert.ok(Math.abs(sum(inc) - sum(plain(X.INC)) * (100 + g) / 100) < 1); // the same growth in all, only shared in another way
    const l = X.plain(X.lineStairs(c, s, g, top)); assert.doesNotMatch(l, /NaN|undefined|\[|—| {2}/); if (g !== 0) assert.match(l, new RegExp(t.more ? `${t.more} earns? more` : 'none earns more')); if (t.up) assert.match(l, new RegExp(`${t.up} stands? higher`));
    const n = plain(t.n), low = sum(n.filter((q, j) => j < s && inc[j] > X.INC[s] + 0.5)); assert.equal(/even earn more on a lower landing/.test(l), low > 0); if (low) assert.match(l, new RegExp(`${low} of them even`));
  }
});

test('growth changes who earns more and never who stands higher; at no growth the two are the same', () => {
  for (const c of X.PLACES) for (let s = 0; s < 5; s++) { const a = X.tally(c.m[s], s, 0); assert.equal(a.more, a.up); let was = -1; for (let g = X.LO; g <= X.HI; g += X.STEP) { const t = X.tally(c.m[s], s, g); assert.equal(t.up, a.up); assert.ok(t.more >= was); was = t.more; } }
});

test('new jobs and traded places, family by family', () => {
  for (let J = X.JLO; J <= X.JHI; J += 5) for (let E = 0; E <= X.EMAX; E += 5) { const f = families(X.P0, J, E), q = X.jobs(X.P0, J, E), up = f.filter(x => !x[0] && x[1]).length, dn = f.filter(x => x[0] && !x[1]).length; assert.equal(f.filter(x => x[1]).length, J); assert.equal(q.up, up); assert.equal(q.down, dn); assert.equal(q.S, Math.abs(up - dn)); const l = X.plain(X.lineJobs(J, E)); assert.doesNotMatch(l, /NaN|undefined|\[|—| {2}/); if (q.S) assert.match(l, new RegExp(`${q.S} (new )?office jobs`)); if (E) assert.match(l, new RegExp(`${E} `)); }
});

test('answers are read forgivingly', () => { for (const [s, v] of [['8%', 8], ['8 percent', 8], ['36/450', 8], ['36 of 450', 8], ['2,5', 2.5], ['4 times', 4], ['4x', 4], ['60 children', 60], ['about 12', 12]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('a lot'))); });

test('depth: over a thousand different problems of every kind', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.table, p.inc, p.m])); } console.log(t.value, seen.size); assert.ok(seen.size >= 1000, `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
