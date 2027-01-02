/* Membrane Potential Lab: its model (cellbiology/assets/tools/math/membrane-potential-lab.js) against a separate solver that
   looks for zero current, the numbers of the Chapter 9 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, eq, volt, current, seedOf } from '../lib/cellbiology-tool-checks/membrane-potential-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('membrane-potential-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'membrane-potential-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the numbers of the notes: 61.5 mV per tenfold, −94, +125, −95, +67, −70, and a rest of −72', () => {
  near(X.nernst('K', 15, 150), -61.5, 0.06); near(X.nernst('K', 4.5, 150), -94, 0.6); near(X.nernst('Ca', 1.2, 0.0001), 125, 0.6);
  near(X.nernst('K', 4, 140), -95, 0.5); near(X.nernst('Na', 145, 12), 67, 0.5); near(X.nernst('Cl', 110, 8), -70, 0.5);
  assert.equal(X.mv(X.goldman(X.rest())), '−72 mV'); assert.equal(X.goldman({ ...X.rest(), n: { K: 0, Na: 0, Cl: 0 } }), null);
});

test('every setting of the three knobs (4,095) and every pair of concentrations agrees with the zero current solver', () => {
  let n = 0; for (const K of X.STOPS) for (const Na of X.STOPS) for (const Cl of X.STOPS) { const c = arr(X.rest()); c.n = { K, Na, Cl }; const V = X.goldman(c), e = volt(c); if (e == null) { assert.equal(V, null); continue; } near(V, e, 0.02, `${K} ${Na} ${Cl}`); n++;
    const E = ['K', 'Na', 'Cl'].filter(k => c.n[k]).map(k => X.nernst(k, ...c[k])); assert.ok(V >= Math.min(...E) - 1e-6 && V <= Math.max(...E) + 1e-6); const said = X.chain(c, V).slice(0, -1).map(q => /toward ([−+]?\d+)/.exec(q.t)).filter(Boolean).map(m => +m[1].replace('−', '-')); if (said.length > 1) assert.ok(V >= Math.min(...said) - 0.6 && V <= Math.max(...said) + 0.6, `the cause line leaves out an ion: ${K} ${Na} ${Cl}`); assert.match(X.chain(c, V).at(-1).t, new RegExp(X.mv(V).replace('+', '\\+'))); }
  assert.equal(n, 4095);
  for (const ion of ['K', 'Na', 'Cl', 'Ca']) for (const o of X.stops(ion, 0)) for (const i of X.stops(ion, 1)) { near(X.nernst(ion, o, i), eq(ion, o, i), 0.02, `${ion} ${o} ${i}`); assert.ok(Math.abs(X.nernst(ion, o, i)) <= 150); assert.ok(X.chainOne(ion, o, i).length >= 3); }
});

test('flux has the sign of the current equation, and charge in equals charge out where the voltage settles', () => {
  const Z = { K: 1, Na: 1, Cl: -1, Ca: 2 };
  for (const ion of ['K', 'Na', 'Cl', 'Ca']) for (const V of [-120, -72, -20, 0, 35, 110]) { const a = X.flux(ion, V, 30, 7, 5), b = current(Z[ion], V / 1000, 30, 7, 5) / Z[ion]; assert.equal(Math.sign(a), Math.sign(b)); near(a / b, X.flux(ion, 50, 30, 7, 5) / (current(Z[ion], 0.05, 30, 7, 5) / Z[ion]), 1e-6); }
  for (const n of [{ K: 80, Na: 3, Cl: 0 }, { K: 20, Na: 50, Cl: 30 }]) { const c = arr(X.rest()); c.n = n; const V = X.goldman(c), j = k => X.flux(k, V, ...c[k], n[k]) * Z[k]; near(j('K') + j('Na') + j('Cl'), 0, 1e-6 * Math.abs(j('K'))); }
});

test('typed voltages are read forgivingly', () => {
  for (const [s, v] of [['-61.5', -61.5], ['−61.5 mV', -61.5], ['–61,5', -61.5], ['+67', 67], [' 67 millivolts ', 67], ['-0.0615 V', -61.5], ['- 61.5mv', -61.5]]) near(X.readMv(s), v, 1e-9, s);
  assert.equal(X.readMv('  '), null); for (const s of ['abc', '1/2', '5-3', '61.5.2']) assert.ok(Number.isNaN(X.readMv(s)), s);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('nernst', p => { p.key = -p.key; }); bad('goldman', p => { p.key += 6; }); bad('drive', p => { p.key.dir = p.key.dir === 'in' ? 'out' : 'in'; });
  bad('change', p => { p.answer = p.answer === 'same' ? 'more' : 'same'; }); bad('patch', p => { p.answer = p.answer === 'K' ? 'Na' : 'K'; }); bad('make', p => { p.target += 40; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /nernst/.test(e)));
});

test('the problems vary, every ion comes up, and every answer of the choice types is used', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['nernst', 100], ['drive', 200], ['goldman', 150], ['change', 100], ['patch', 150], ['make', 100]]) { const s = new Set(all(t).map(p => p.text + JSON.stringify(p.cell || p.one))); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  assert.equal(new Set(all('nernst').map(p => p.one.ion)).size, 4); const N = all('nernst'); assert.ok(N.filter(p => p.key > 0).length > 80 && N.filter(p => p.key < 0).length > 80);
  for (const t of ['change', 'patch']) { const n = {}; for (const p of all(t)) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, 4, JSON.stringify(n)); assert.ok(Math.min(...Object.values(n)) >= 20, JSON.stringify(n)); }
  assert.equal(new Set(all('change').map(p => p.change)).size, X.CHANGES.length);
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'membrane-potential-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'membrane-potential-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && !t.premium);
});
