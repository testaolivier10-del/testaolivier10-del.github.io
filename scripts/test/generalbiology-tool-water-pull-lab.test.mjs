/* Water Pull Lab: the column against the notes and the cited numbers, the line under the picture for every setting, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, own, seedOf } from '../lib/generalbiology-tool-checks/water-pull-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('water-pull-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'water-pull-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the worked problem of the notes: 60 m, soil at −0.2, full flow gives −1.4; pores shut gives −0.8', () => { near(X.state({ rh: 50, pore: 100, h: 60, soil: -0.2, snap: -3 }).leaf, -1.4, 1e-9); near(X.state({ rh: 50, pore: 0, h: 60, soil: -0.2, snap: -3 }).leaf, -0.8, 1e-9); });
test('air at 20 °C: 98% −2.7, 90% −14, 50% −94 MPa; RT over V of water is 135', () => { near(X.air(98), -2.7, 0.05); near(X.air(90), -14.2, 0.05); near(X.air(50), -93.6, 0.1); near(8.314 * 293.15 / 18.05, 135, 0.2); });
test('water always has somewhere lower to go: soil, root, trunk, leaf, air, for every setting with flow', () => {
  for (let rh = 10; rh <= 96; rh += 2) for (let pore = 0; pore <= 100; pore += 10) for (let h = 10; h <= 130; h += 20) for (const soil of [-0.2, -1.6]) { const q = X.state({ rh, pore, h, soil, snap: -3 }), o = own(rh, pore, h, soil); near(q.leaf, o.leaf, 1e-9); near(q.flow, o.f, 1e-9); assert.ok(q.root <= q.soil && q.trunk < q.root && q.leaf < q.trunk); if (q.flow && q.leaf > -4) assert.ok(q.air < q.leaf, `${rh} ${pore} ${h}`); }
});
test('the cases show what they say', () => { const P = Object.fromEntries(X.PRESETS.map(p => [p.id, { ...X.state(p), snap: p.snap }])); assert.equal(P.noon.broken + P.morning.broken + P.night.broken + P.redwood.broken, 0); assert.ok(P.drought.broken > 0); assert.ok(P.morning.flow < P.noon.flow / 4); assert.equal(P.night.flow, 0); assert.ok(P.redwood.leaf > -2 && P.redwood.leaf < -1.6); assert.ok(X.state({ ...X.PRESETS[4], pore: 100 }).broken > 0); });
test('threads snap below the breaking point only, one more for each 0.15 MPa, never all', () => { assert.equal(X.broken(-3, -3), 0); assert.equal(X.broken(-3.01, -3), 1); assert.equal(X.broken(-3.16, -3), 2); assert.equal(X.broken(-9, -3), 6); });
test('the line under the picture is whole for every setting', () => {
  for (let rh = 10; rh <= 98; rh += 4) for (let pore = 0; pore <= 100; pore += 20) for (let h = 10; h <= 130; h += 12) for (const soil of [-0.2, -1.6]) for (const did of ['rh', 'pore', 'h']) for (const up of [true, false]) { const o = { rh, pore, h, soil, snap: -3, did, up, id: null }, q = X.state(o), t = plain(X.line(o, q)); assert.doesNotMatch(t, /undefined|NaN|[[\]|→—]|wants|-\d/); assert.ok(t.length < 200, t); assert.equal(/snapped/.test(t), !!q.broken, t); assert.ok(t.includes(X.neg(q.leaf)), t); assert.equal(/stand still/.test(t), !q.broken && q.flow < 0.004, t); }
  for (const p of X.PRESETS) { const t = plain(X.line({ ...p, did: null }, X.state(p))); assert.ok(t.length < 200 && !/[[\]|]/.test(t), t); }
});
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['-1.4', -1.4], ['−1,4 MPa', -1.4], ['about 40 m', 40], ['40 meters', 40], ['.6', 0.6]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('more'))); });
test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.start || '')); } assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
