/* Plant Mass Lab: its model against a plant grown in small steps, the bookkeeping of atoms, the lines under the picture, and
   its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, grow, seedOf } from '../lib/generalbiology-tool-checks/plant-mass-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('plant-mass-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'plant-mass-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('one gram of sugar: 1.47 g CO2 and 0.60 g water in, 1.07 g O2 out, and nothing is lost', () => { near(X.CO2, 1.467, 0.001); near(X.H2O, 0.6, 1e-9); near(X.O2, 1.067, 0.001); near(X.CO2 + X.H2O - X.O2, 1, 1e-9); near(X.AIR, (72 + 96) / 180, 1e-9); near(X.AIR + X.WET, 1, 1e-9); });

test('the formula and a plant grown in small steps agree at every lamp setting, for plant and seed', () => {
  for (const k of ['plant', 'seed']) for (const L of X.LIGHTS) for (const d of [1, 4.5, 10]) { const a = X.read(k, L, d), b = grow(k, L, d, X.START[k]); near(a.mass, b.mass, 1e-3, `${k} ${L} ${d}`); near(a.sugarIn, b.inn, 1.5e-3, `in ${k} ${L} ${d}`); near(a.sugarOut, b.out, 1.5e-3, `out ${k} ${L} ${d}`); }
});

test('the books balance: change = from CO2 + from water + minerals, and the soil loses exactly the minerals', () => {
  for (const k of ['plant', 'seed']) for (const L of X.LIGHTS) for (let d = 0; d <= 10; d += 0.5) { const r = X.read(k, L, d); near(r.change, r.air + r.water + r.minerals, 1e-9); near(500 - r.soil, r.minerals, 1e-9); near(r.dOrg, r.sugarIn - r.sugarOut, 1e-9); assert.ok(r.minerals >= -1e-12 && r.minerals <= 0.3); if (L === 0) near(r.sugarIn, 0, 1e-6); }
});

test('4% of full sun holds the plant; less light loses, more light gains; full sun takes in five times what goes out', () => {
  for (const L of X.LIGHTS) { const r = X.read('plant', L, 10); if (L === X.EVEN) near(r.mass, 1, 1e-9); else assert.equal(r.mass > 1, L > X.EVEN); } const s = X.read('plant', 100, 10); near(s.inDay / s.outDay, 5, 1e-9); near(s.mass, 7.39, 0.005);
  for (const L of X.LIGHTS) assert.ok(X.read('seed', L, 3).mass < 0.4, 'a seed loses mass until its leaves open'); assert.ok(X.read('seed', 100, 10).mass > 0.9);
});

test('a dark grown bean seedling burns about a third of its store in eight days (measured in cultivar Cacahuet-72: 32.6%, number of days not given)', () => { const r = X.read('seed', 0, 8); near(r.sugarOut / (0.4 * 0.96), 0.326, 0.02); });

test('the line under the picture is whole for every state and agrees with the numbers', () => {
  for (const kind of ['plant', 'seed']) for (const L of X.LIGHTS) for (let day = 0; day <= 10; day++) for (const did of ['lamp up', 'lamp down', 'day', null]) {
    const t = X.line({ kind, L, day, did }), plain = t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), r = X.read(kind, L, day); assert.doesNotMatch(plain, /undefined|NaN|[[\]|→—]|wants|-\d/); assert.ok(plain.length < 205, plain);
    if (day > 0 && !(kind === 'seed' && day < 4)) { if (/heavier/.test(plain)) assert.ok(r.change > 0, plain); if (/lighter|has left|lost \d.*of dry mass/.test(plain)) assert.ok(r.change < 0, plain); if (/0\.00 g/.test(plain)) assert.fail(plain); }
  }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['12', 12], ['about 6,2 g', 6.2], ['14.67 g of CO₂', 14.67], ['−60 mg', -60], ['1,200 mg', 1200], ['7.5 mg/h', 7.5], ['64%', 64], ['9 hours', 9], ['+30', 30], ['3/4', 0.75]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('less'))); });

test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.pts, p.start])); } assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
