/* Titration Lab: its model against a second way of finding the pH, the worked problems in the notes, and its validator (seeded
   problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, acidity, neutral, seedOf } from '../lib/generalchemistry-tool-checks/titration-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('titration-lab'), arr = x => JSON.parse(JSON.stringify(x));
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'titration-lab.json'));
const wa = (Ka, C, V, Ct) => ({ kind: 'wa', pKa: -Math.log10(Ka), C, V, Ct }), wb = (Ka, C, V, Ct) => ({ kind: 'wb', pKa: -Math.log10(Ka), C, V, Ct }), near = (a, b, d, m) => assert.ok(Math.abs(a - b) <= d, `${m || ''} ${a} ${b}`);

test('the pH agrees with Newton steps on the proton balance, along every curve of Explore', () => { for (const f of ['wa', 'sa', 'wb']) for (let v = 0; v <= 37.5; v += 0.25) near(X.pH(X.sys(f), v), acidity(X.sys(f), v), 1e-4, `${f} ${v}`); for (let k = 2.6; k <= 9.6; k += 0.5) for (const v of [0, 5, 12.5, 25, 30]) near(X.pH(X.weak(k), v), acidity(X.weak(k), v), 1e-4, `${k} ${v}`); });
test('the worked problems in the notes come out the same', () => {
  const b = wa(6.3e-5, 0.08, 30, 0.1); for (const [v, p] of [[0, 2.65], [12, 4.20], [18, 4.68], [24, 8.42], [30, 12.00]]) near(X.pH(b, v), p, 0.02, `benzoic ${v}`); near(X.pH(wb(5.6e-10, 0.06, 50, 0.15), 20), 5.31, 0.01, 'ammonia');
  const hi = { kind: 'sa', C: 0.09, V: 40, Ct: 0.12 }; for (const [v, p] of [[0, 1.046], [20, 1.70], [30, 7.00], [35, 11.90]]) near(X.pH(hi, v), p, 0.01, `HI ${v}`); near(X.pH(wb(5.9e-6, 0.16, 25, 0.1), 40), 3.22, 0.01, 'pyridine');
});
test('the drawn particles are what mixing bit by bit gives, and the last one goes only at the equivalence point', () => { for (const f of ['wa', 'sa', 'wb']) for (let v = 0; v <= 37.5; v += 0.25) { const s = X.sys(f), d = X.drawn(s, v), q = neutral(2.5, 0.1 * v); assert.equal(d.left + d.made, 20); assert.ok(Math.abs(d.left - q.left * 8) < 1.01 && Math.abs(d.extra - q.extra * 8) < 1.01, `${f} ${v}`); assert.equal(d.left === 0, v >= 25); assert.equal(d.extra > 0, v > 25); } });
test('halfway the pH is the pKa, the equivalence volume does not depend on strength', () => { for (let k = 3.6; k <= 9.6; k += 0.1) { const s = X.weak(k); near(X.pH(s, 12.5), k, 0.03, String(k)); assert.equal(X.veq(s), 25); if (k > 4) assert.ok(X.pH(s, 25) > 8); } near(X.pH(X.sys('sa'), 25), 7, 1e-6); assert.ok(X.pH(X.sys('wb'), 25) < 7); });
test('the words under the picture are never broken, and never say 7 for a weak partner', () => { for (const f of ['wa', 'sa', 'wb']) for (let v = 0; v <= 37.5; v += 0.25) { const t = X.chain(f, v).map(c => c.t).join(' '); assert.doesNotMatch(t, /undefined|NaN/); if (v === 25) assert.equal(/not 7/.test(t), f !== 'sa'); } for (let k = 2.6; k <= 9.6; k += 0.1) assert.doesNotMatch(X.chainWeak(k).map(c => c.t).join(' '), /undefined|NaN/); });
test('numbers are read however they are written', () => { for (const [s, v] of [['4.74', 4.74], ['4,74', 4.74], ['pH 4.74', 4.74], ['pKa = 4.7', 4.7], ['1.8 x 10^-5', 1.8e-5], ['1.8 × 10^−5', 1.8e-5], ['1.8e-5', 1.8e-5], ['24 mL', 24], ['0.0840 M', 0.084]]) near(X.num(s).v, v, 1e-12, s); assert.equal(X.num('abc'), null); });
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES.map(q => q.value)) { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else if (p.set) p.way += 3; else p.cell.answer = p.cell.answer * 1.2 + 1; recheck(p, 'planted', e); assert.ok(e.length, t); }
});
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = t => new Set(some(t, 2000).map(p => p.text + JSON.stringify([p.s, p.two, p.k]) + (p.answer || p.cell?.answer))).size;
  for (const [t, least] of [['flask', 1700], ['spot', 600], ['plan', 1600], ['ph', 1600], ['read', 1800], ['two', 1800]]) assert.ok(size(t) >= least, `${t} ${size(t)}`); for (const [t, n] of [['flask', 3], ['plan', 4]]) assert.equal(new Set(some(t, 300).map(p => p.answer)).size, n); assert.equal(new Set(some('read', 300).map(p => p.ask)).size, 5); assert.equal(new Set(some('two', 300).map(p => p.ask)).size, 6);
});
test('the page script parses, and the tool is registered as Premium', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'titration-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'titration-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
