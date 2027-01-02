/* Intermolecular Forces Lab: its data against formulas and the notes, the rules against measured boiling points, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, electrons, kindOf, seedOf } from '../lib/generalchemistry-tool-checks/intermolecular-forces-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('intermolecular-forces-lab'), arr = x => JSON.parse(JSON.stringify(x));
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'intermolecular-forces-lab.json'));

test('every substance has the electrons of its formula and the right kind of force', () => { assert.equal(new Set(X.SUB.map(s => s.id)).size, X.SUB.length); for (const s of X.SUB) { assert.equal(s.e, electrons(s.id), s.id); assert.equal(s.cl, kindOf(s.id), s.id); assert.equal(!!s.don, s.cl === 'H', s.id); } });
test('boiling points match the notes', () => { for (const [k, v] of [['CH3OH', 338], ['CH3F', 195], ['C2H6', 185], ['HI', 238], ['HCl', 188], ['C6H14', 342], ['(CH3)3CC2H5', 323], ['N2', 77]]) assert.equal(X.sub(k).bp, v, k); });
test('for every pair the rules decide, the measured boiling points agree', () => {
  assert.ok(X.PAIRS.length > 80, String(X.PAIRS.length)); for (const [a, b] of arr(X.PAIRS)) { const x = X.sub(a), y = X.sub(b); assert.ok(x.bp > y.bp, `${a} ${x.bp} ${b} ${y.bp}`); assert.ok(X.why2(x, y), `${a} ${b}: no reason`); }
});
test('the drawings hold the atoms of the formula, each bond joins two atoms, and partial charges sit on the right ones', () => {
  for (const s of X.SUB) assert.ok(X.DRAW[s.id], `${s.id} has no drawing`); for (const [id, D] of Object.entries(arr(X.DRAW))) { const at = {}; for (const a of D.a) at[a[0]] = (at[a[0]] || 0) + 1; const f = {}; for (const [, e, n] of id.replace(/\(([^)]*)\)(\d*)/g, (_, g, n) => g.repeat(+n || 1)).matchAll(/([A-Z][a-z]?)(\d*)/g)) f[e] = (f[e] || 0) + (+n || 1); for (const e in f) assert.equal(at[e], f[e], `${id} ${e}`); assert.equal(D.b.length, D.a.length - (id === 'C6H6' ? 0 : 1)); for (let i = 0; i < D.a.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(D.a[i][1] - D.a[j][1], D.a[i][2] - D.a[j][2]) > 0.65, `${id}: atoms ${i} and ${j} overlap`); D.a.forEach((a, k) => { const n = D.b.filter(b => b[0] === k || b[1] === k).reduce((s, b) => s + (b[2] || 1), 0), v = { H: 1, C: 4, N: 3, O: 2, F: 1, Si: 4, Ge: 4, P: 3, As: 3, S: id === 'SO2' ? 4 : 2, Se: 2, Cl: 1, Br: 1, I: 1 }[a[0]] || 0; assert.equal(n, v, `${id} ${a[0]}${k}: bonds`); }); for (const [i, j] of D.b) { const d = Math.hypot(D.a[i][1] - D.a[j][1], D.a[i][2] - D.a[j][2]); assert.ok(d > 0.8 && d < 2.7, `${id} ${i}-${j} ${d}`); } if (X.sub(id).cl === 'L') assert.ok(D.a.every(a => !a[3])); else if (X.SEE.some(s => s.id === id)) assert.ok(D.a.some(a => a[3] > 0)); }
});
test('pulling a cluster apart: molecules first, bonds only after, and the notes\' numbers for water', () => {
  const p = X.PULL.H2O; assert.equal(p.n * p.bond, 934); assert.equal(p.hv, 41); for (const id of Object.keys(X.PULL)) { let last = -1; const q = X.PULL[id]; for (let E = 0; E <= q.hv + q.n * q.bond; E++) { const s = X.pull(id, E, 8); assert.ok(!s.broken || s.free === 8); assert.ok(s.free + s.broken >= last); last = s.free + s.broken; } assert.equal(last, 16, id); assert.ok(q.n * q.bond > 9 * q.hv); }
});
test('the race: the first of each pair boils higher', () => { X.RACE.forEach((r, i) => { const a = X.sub(r[0]), b = X.sub(r[1]); assert.ok(a.bp > b.bp); assert.ok(X.DRAW[r[0]] && X.DRAW[r[1]]); assert.match(X.chainRace(i, b.bp - 5).map(q => q.t).join(), /neither/); assert.match(X.chainRace(i, b.bp + 5).map(q => q.t).join(), new RegExp(`has boiled at ${b.bp}`)); assert.match(X.chainRace(i, a.bp + 5).map(q => q.t).join(), /Both/); }); });
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => { for (const t of X.TYPES) { assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); const p = arr(X.generate(M.rng(seedOf(4)), t.value)), e = []; p.answer = p.options.find(o => o.key !== p.answer).key; recheck(p, 'planted', e); assert.ok(e.length, t.value); } });
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = (t, n) => new Set(some(t, n).map(p => p.text + p.answer + (p.L ? p.L.slice().sort() : '') + JSON.stringify(p.marks || ''))).size, out = {};
  for (const [t, least] of [['where', 700], ['acts', 1000], ['boil', 200], ['why', 80], ['change', 150], ['mix', 300]]) { out[t] = size(t, 2000); assert.ok(out[t] >= least, `${t} ${out[t]}`); } console.log(out); assert.equal(new Set(some('mix', 200).map(p => p.answer)).size, 3); assert.equal(new Set(some('acts', 400).filter(p => !p.pick).map(p => p.answer)).size, 3); assert.ok(new Set(some('why', 400).map(p => p.answer)).size === 4);
});
test('the page script parses, and the tool is registered', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'intermolecular-forces-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'intermolecular-forces-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
