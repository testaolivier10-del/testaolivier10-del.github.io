/* Galvanic Cell Lab: its model against electron bookkeeping, the numbers in the notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, seedOf, TABLE } from '../lib/generalchemistry-tool-checks/galvanic-cell-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('galvanic-cell-lab'), arr = x => JSON.parse(JSON.stringify(x)), read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'galvanic-cell-lab.json'));

test('the voltages in the notes come out the same', () => { for (const [a, b, v] of [['Sn', 'Cu', 0.48], ['Zn', 'Cu', 1.10], ['Mg', 'Cu', 2.71], ['Al', 'Fe', 1.21]]) { assert.equal(X.cell(a, b).V, v); assert.equal(X.cell(b, a).V, v); assert.equal(X.cell(a, b).an, a); assert.equal(X.cell(b, a).an, a); assert.equal(X.cell(a, b).side, -1); assert.equal(X.cell(b, a).side, 1); } });
test('both sides trade the same number of electrons, the smallest one that fits', () => { for (const a of X.METALS) for (const b of X.METALS) { const c = X.cell(a.k, b.k); if (a === b) { assert.equal(c.V, 0); assert.equal(c.an, null); continue; } const x = X.met(c.an), y = X.met(c.ca); assert.ok(x.E < y.E); assert.equal(c.a * x.n, c.q); assert.equal(c.c * y.n, c.q); for (let q = 1; q < c.q; q++) assert.ok(q % x.n || q % y.n); } });
test('the table is the one the validator holds, and the ladder is in order', () => { for (const m of X.METALS) assert.deepEqual([m.k, m.n, m.E, m.M], TABLE[m.name]); const E = arr(X.RUNGS).map(k => X.met(k).E); assert.deepEqual(E, [...E].sort((a, b) => a - b)); });
test('the words under the picture are never broken', () => { for (const h of ['off', 'run', 'blind', 'stuck', 'dead']) for (const l of ['salt', 'wire', 'none']) for (const [a, b] of [['Zn', 'Cu'], ['Cu', 'Zn']]) { const t = X.chain(h, l, X.cell(a, b)).map(c => c.t).join(' '); assert.doesNotMatch(t, /undefined|NaN|null/); if (h === 'stuck') assert.match(t, a === 'Zn' ? /left \+2, right −2/ : /left −2, right \+2/); } for (const a of X.RUNGS) for (const b of X.RUNGS) assert.doesNotMatch(X.chainPair(X.cell(a, b)).map(c => c.t).join(' '), /undefined|NaN|null/); });
test('numbers are read however they are written', () => { for (const [s, v] of [['1.10', 1.1], ['1,10', 1.1], ['+0.34 V', 0.34], ['−0.45', -0.45], ['- 0.45 V', -0.45], ['0.585 g', 0.585]]) assert.ok(Math.abs(X.num(s).v - v) < 1e-12, s); assert.equal(X.num('abc'), null); });
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES.map(q => q.value)) { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else if (p.set) { [p.an, p.ca] = [p.ca, p.an]; p.dir = -p.dir; } else p.cell.answer = p.cell.answer * 1.2 + 1; recheck(p, 'planted', e); assert.ok(e.length, t); }
});
test('there are many problems of every type, and every kind of question comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = t => new Set(some(t, 2000).map(p => p.text + (p.options || []).map(o => o.t).sort())).size;
  for (const [t, least] of [['path', 430], ['salt', 700], ['line', 600], ['volt', 750], ['build', 200], ['mass', 1000], ['stop', 1500]]) assert.ok(size(t) >= least, `${t} ${size(t)}`); for (const [t, n] of [['path', 7], ['volt', 2], ['build', 7], ['mass', 3], ['line', 6]]) assert.equal(new Set(some(t, 300).map(p => p.ask)).size, n); assert.equal(new Set(some('stop', 300).map(p => p.answer)).size, 3);
});
test('the page script parses, and the tool is registered as Premium', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'galvanic-cell-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'galvanic-cell-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
