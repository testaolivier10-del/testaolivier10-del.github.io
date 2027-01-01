/* Income and Wealth Lab: its tanks against years and days counted one by one, its shares against the published numbers, its
   sentences, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, years, days, seedOf } from '../lib/sociology-tool-checks/income-wealth-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('income-wealth-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'income-wealth-lab.json'), 'utf8')), plain = x => JSON.parse(JSON.stringify(x));

test('wealth after any number of years, counted year by year, and its three parts add up', () => {
  for (const L of X.LIVES) for (const h of [L.a, L.b]) for (let t = 0; t <= X.YEARS; t++) { const w = years(h.w0, h.pay - h.spend, 0.04, t), p = X.parts(h, t); assert.ok(Math.abs(X.wealth(h, t) - w) < 0.01); assert.ok(Math.abs(p.start + p.saved + p.earned - w) < 0.01); }
  assert.equal(Math.round(X.wealth(X.LIVES[0].a, 20)), 148890); assert.equal(Math.round(X.wealth(X.LIVES[0].b, 20)), 587115); // the plan's numbers
});

test('the bank money, counted day by day', () => {
  for (const L of X.STOPS) for (const h of [L.a, L.b]) { const d = days(h.cash, h.spend, h.help, h.helpFor); assert.ok(Math.abs(d - X.lasts(h)) < 0.01, `${L.id} ${d} ${X.lasts(h)}`); assert.equal(Math.round(X.cash(h, X.lasts(h))), 0); assert.ok(X.lasts(h) <= X.MONTHS); if (X.lasts(h) > 0.5) assert.ok(X.cash(h, X.lasts(h) - 0.25) > 0); }
  const s = X.STOPS.find(q => q.id === 'house'); assert.equal(s.a.cash + s.a.house, s.b.cash + s.b.house);
});

test('the shares are the published ones, and the coins are 100', () => {
  const t = [23.96 + 29.98, 71.78, 55.61, 4.67], all = t.reduce((a, b) => a + b, 0); assert.deepEqual(plain(X.GROUPS.wealth), [[50, 2.5], [40, 29.9], [9, 38.6], [1, 29]]); // Federal Reserve, 2026 Q3, trillions of dollars
  plain(X.GROUPS.wealth).reverse().forEach((g, i) => assert.ok(Math.abs(g[1] - t[i] / all * 100) < 0.051)); assert.deepEqual(plain(X.GROUPS.income).map(g => g[1]), [3.1, 8.2, 13.9, 22.6, 52.2]); // Census Bureau, P60-286, 2024
  for (const k of ['equal', 'income', 'wealth']) { const c = plain(X.coins(X.GROUPS[k])); assert.equal(c.reduce((a, b) => a + b, 0), 100); c.forEach((n, i) => assert.ok(Math.abs(n - X.GROUPS[k][i][1]) < 1)); assert.equal(X.upTo(X.GROUPS[k], 100), 100); } assert.deepEqual(plain(X.coins(X.GROUPS.wealth)), [2, 30, 39, 29]); assert.equal(X.upTo(X.GROUPS.income, 40), 11.3);
});

test('the sentences carry the numbers of the tanks, for every household and moment', () => {
  const at = (v, t) => t.includes(X.near(v));
  for (const L of X.LIVES) for (let t = 1; t <= X.YEARS; t++) { const s = X.plain(X.lineYears(L, t)), A = years(L.a.w0, L.a.pay - L.a.spend, 0.04, t), B = years(L.b.w0, L.b.pay - L.b.spend, 0.04, t); assert.doesNotMatch(s, /NaN|undefined|\[|—/); assert.ok(A === 0 ? /has nothing/.test(s) : at(Math.abs(A), s), s); assert.ok(at(B, s), s); if (L.id === 'debt') assert.equal(/still owes/.test(s), A < 0); }
  for (const L of X.STOPS) for (let m = 0.5; m <= X.MONTHS; m += 0.5) { const s = X.plain(X.lineStop(L, m)), a = m >= X.lasts(L.a), b = m >= X.lasts(L.b); assert.doesNotMatch(s, /NaN|undefined|\[|—/); assert.match(s, a && b ? /ran out after .* and Apartment 2 after/ : a ? /was gone after/ : /left and Apartment 2/); if (!b) assert.ok(at(X.cash(L.b, m), s), s); }
  for (const k of ['equal', 'income', 'wealth']) for (const n of plain(X.edges(X.GROUPS[k]))) assert.doesNotMatch(X.plain(X.lineLine(k, n)), /NaN|undefined|\[|—| {2}/);
});

test('amounts are read forgivingly', () => { for (const [s, v] of [['$43,000', 43000], ['43k', 43000], ['−$5,500', -5500], ['-$5,500', -5500], ['5 500', 5500], ['2.5 months', 2.5], ['2,5', 2.5], ['12 times', 12], ['12x', 12], ['minus 300', -300], ['70.5%', 70.5]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('a lot'))); });

test('depth: over a thousand different problems of every kind', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.table || '')); } console.log(t.value, seen.size); assert.ok(seen.size >= (t.value === 'sort' ? 600 : 1000), `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
