/* Sugar Flow Lab: pressures and speeds against the notes and the measured vine, the line under the picture for every setting,
   and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, own, seedOf } from '../lib/generalbiology-tool-checks/sugar-flow-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('sugar-flow-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'sugar-flow-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const steps = []; for (let i = 4; i <= 26; i++) steps.push(i / 10);

test('the tomato of the notes: 1.3 MPa in the leaf, 0.7 MPa in the fruit, sap to the fruit', () => { const q = X.state('tomato', 2.1, 1.2); assert.deepEqual([q.pA, q.pB, q.d, q.to], [1.3, 0.7, 0.6, 'fruit']); });
test('1 mol/L of sucrose gives 2.44 MPa at 20 °C', () => { near(X.RT, 2.437, 0.001); near(X.conc(2.1), 0.862, 0.001); });
test('the measured vine: 1.08 and 0.59 MPa, 123 µm a second', () => { near(X.K * (1.08 - 0.59), 123e-6 * 3600, 0.01); });
test('only the difference moves the sap: equal ends stand still, however high; a cut tube stands still, however different', () => {
  for (const a of steps) for (const b of steps) for (const k of Object.keys(X.CASES)) { const q = X.state(k, a, b), [x, y] = own(k, a, b); assert.equal(q.pA, x); assert.equal(q.pB, y); near(q.v, k === 'cut' ? 0 : 0.9 * (x - y), 1e-9); if (x === y) near(q.v, 0, 1e-12); }
});
test('the cases show what they say', () => { const P = Object.fromEntries(X.PRESETS.map(p => [p.id, X.state(p.kind, p.a, p.b)])); near(P.high.v, 0, 1e-12); assert.ok(P.high.pA > P.sun.pA); assert.equal(P.spring.to, 'bud'); assert.ok(P.dry.v > 0 && P.dry.v < P.sun.v && P.dry.pA < P.sun.pA && P.dry.pB < P.sun.pB); assert.equal(P.cut.d, P.sun.d); });
test('the line under the picture is whole for every setting and agrees with the numbers', () => {
  for (const kind of Object.keys(X.CASES)) for (const a of steps) for (const b of steps) for (const did of ['a up', 'a down', 'b up', 'b down']) {
    const t = X.line({ kind, a, b, did, id: null }), plain = t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), q = X.state(kind, a, b); assert.doesNotMatch(plain, /undefined|NaN|[[\]|→—]|wants|-\d/); assert.ok(plain.length < 205, plain); assert.equal(/Sap runs to/.test(plain), !!q.v, plain); if (q.v) assert.ok(plain.includes(`Sap runs to the ${q.to}`), plain);
  }
  for (const p of X.PRESETS) { const plain = X.line({ ...p, did: null }).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); assert.ok(plain.length < 205 && !/[[\]|]/.test(plain), plain); }
});
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['1.3', 1.3], ['about 1,3 MPa', 1.3], ['−0.5 MPa', -0.5], ['0.86 mol/L', 0.86], ['400 mL', 400], ['1,200 mL', 1200], ['30 g of sugar', 30], ['0.14 g/mL', 0.14], ['2.5 hours', 2.5], ['3/4', 0.75]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('more'))); });
test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.a, p.b])); } assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
