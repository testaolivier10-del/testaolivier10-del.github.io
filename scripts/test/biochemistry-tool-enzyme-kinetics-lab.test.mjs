/* Enzyme Kinetics Lab: its model (biochemistry/assets/tools/math/enzyme-kinetics-lab.js) against a separate mass balance,
   against BchCalc and the worked problems of the notes, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, balance, measured, seedOf } from '../lib/biochemistry-tool-checks/enzyme-kinetics-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, Calc, model: X } = runtime('enzyme-kinetics-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'tools', 'enzyme-kinetics-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x));
const near = (a, b, m, r = 1e-9) => assert.ok(Math.abs(a - b) <= r * Math.max(1, Math.abs(b)), `${m}: ${a}, want ${b}`);

test('every setting of every tab: rate and shares match a mass balance, apparent constants match what the curve shows', () => {
  for (const id of Object.keys(X.TABS)) for (const pref of id === 'mix' ? ['e', 'both', 'es'] : ['']) for (let i = 0; i <= 10; i++) {
    const t = X.TABS[id], k = id === 'mix' ? X.PREF[pref] : t, I = t.Imax * i / 10, w = `${id} ${pref} I ${I}`;
    const on = I > 0, me = measured(X.ENZ.V, X.ENZ.Km, I, on ? k.Ki : null, on ? k.Kip : null);
    for (const S of [0, 0.05, 0.7, 1.5, 6]) {
      const a = X.tab(id, S, I, pref), b = balance(X.ENZ.V, X.ENZ.Km, S, I, on ? k.Ki : null, on ? k.Kip : null);
      near(a.v, b.v, `${w} S ${S} v`); for (const f of X.FORMS) near(a.share[f], b.share[f], `${w} S ${S} ${f}`);
      near(a.V, me.V, `${w} Vmax`, 1e-6); near(a.Km, me.Km, `${w} Km`, 1e-6);
      const n = X.count(a.share, 20); assert.equal(n.E + n.ES + n.EI + n.ESI, 20); for (const f of X.FORMS) assert.ok(Math.abs(n[f] - 20 * a.share[f]) < 1, `${w} S ${S} ${f} drawn ${n[f]}`);
      if (on) near(a.v, Calc.evaluate({ fn: 'mixed', args: [X.ENZ.V, X.ENZ.Km, S, I, k.Ki, k.Kip], pick: 'v' }), 'BchCalc');
    }
  }
});

test('each kind moves the constants its own way', () => {
  const b = X.tab('none', 1, 0), c = X.tab('comp', 1, 3), u = X.tab('unc', 1, 0.32), e = X.tab('mix', 1, 2, 'e'), n = X.tab('mix', 1, 2, 'both'), s = X.tab('mix', 1, 2, 'es');
  assert.deepEqual([b.V, b.Km], [220, 0.7]);
  assert.ok(c.V === b.V && c.Km > b.Km); near(c.a, 1 + 3 / 1.88, 'alpha');
  assert.ok(u.V === 110 && u.Km === 0.35); near(u.V / u.Km, b.V / b.Km, 'same slope');
  assert.ok(e.V < b.V && e.Km > b.Km && n.V < b.V && s.V < b.V && s.Km < b.Km); near(n.Km, b.Km, 'noncompetitive Km');
});

test('the worked problems of the notes', () => {
  const m = X.at(90, 6, 15, 8, 2, 8); near(m.v, 22.5, 'v'); near(m.V, 45, 'V'); near(m.Km, 15, 'Km'); near(m.a, 5, 'a'); near(m.ap, 2, 'ap');
  const c = X.at(80, 10, 1, 12, 4, null); near(c.Km, 40, 'Km'); near(c.V, 80, 'V');
});

test('the shipped data passes: 300 problems of every type and 300 whole runs', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, every kind turns up, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const kinds = new Set(); for (let i = 1; i < 60; i++) kinds.add(X.data(M.rng(seedOf(i))).kind); assert.equal(kinds.size, 4);
  const q = arr(X.generate(M.rng(seedOf(3)), 'rate')), e1 = []; q.key[0] *= 1.2; recheck(q, 'planted', e1); assert.ok(e1.length);
  const k = arr(X.generate(M.rng(seedOf(4)), 'kind')), e2 = []; const i = k.options.findIndex(o => o.ok); k.options[i].ok = false; k.options[(i + 1) % 4].ok = true; recheck(k, 'planted', e2); assert.ok(e2.length);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
});
