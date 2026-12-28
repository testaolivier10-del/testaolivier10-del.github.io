/* Molecular Shape Lab: lone pairs from counting electrons, the drawn directions against measured angles, polarity by symmetry, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, vsepr, nameOf, groupsOf, polarOf, seedOf } from '../lib/generalchemistry-tool-checks/molecular-shape-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('molecular-shape-lab'), arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, d = 0.1) => assert.ok(Math.abs(a - b) <= d, `${a} ${b}`);
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'molecular-shape-lab.json'));
const angles = (b, l) => { const D = arr(X.dirs(b, l)), o = []; for (let i = 0; i < b; i++) for (let j = 0; j < i; j++) o.push(Math.round(X.angle(D[i], D[j]) * 10) / 10); return o.sort((x, y) => x - y); };

test('every species has the lone pairs its electrons give, its atoms match its formula, and bonds use up the electrons', () => {
  assert.ok(X.SPEC.length >= 70); assert.equal(new Set(X.SPEC.map(s => s.id)).size, X.SPEC.length);
  for (const s of arr(X.SPEC)) { const [b, l] = vsepr(s); assert.equal(l, s.l, s.id); assert.ok(X.can(b, l), s.id); assert.equal(X.shape(b, l), nameOf(b, l), s.id); const n = {}, f = {}; for (const e of [s.c, ...s.o.map(x => x[0])]) n[e] = (n[e] || 0) + 1; for (const [, e, k] of s.id.replace(/\^.*/, '').matchAll(/([A-Z][a-z]?)(\d*)/g)) f[e] = (f[e] || 0) + (+k || 1); assert.deepEqual(n, f, s.id); }
});
test('the drawn directions are unit vectors with the measured angles of the example', () => {
  for (const k of Object.keys(X.SHAPE)) { const [b, l] = k.split('+').map(Number); assert.equal(X.GROUPS[b + l], groupsOf(b + l)); const D = arr(X.dirs(b, l)); assert.equal(D.length, b + l); D.forEach(v => near(Math.hypot(...v), 1, 1e-6)); }
  assert.deepEqual(angles(2, 0), [180]); assert.deepEqual(angles(3, 0), [120, 120, 120]); near(angles(2, 1)[0], 119.3); angles(4, 0).forEach(a => near(a, 109.5)); angles(3, 1).forEach(a => near(a, 107)); near(angles(2, 2)[0], 104.5); const s = angles(4, 1); near(s[5], 173); near(s[4], 101.6); s.slice(0, 4).forEach(a => near(a, 87.8, 0.3)); near(angles(3, 2)[0], 87.5); near(angles(3, 2)[2], 175); near(angles(2, 3)[0], 180); near(angles(5, 1)[0], 84.8, 0.5); assert.deepEqual(angles(4, 2), [90, 90, 90, 90, 180, 180]);
  for (const [b, l] of [[2, 2], [3, 1], [4, 1], [3, 2], [5, 1]]) { const D = arr(X.dirs(b, l)), a = []; for (let i = b; i < b + l; i++) for (let j = 0; j < b; j++) a.push(X.angle(D[i], D[j])); assert.ok(Math.min(...a) > angles(b, l)[0], `lone pairs get more room in ${b}+${l}`); }
});
test('the arrows agree with symmetry for every molecule asked about, and with measured dipoles', () => {
  for (const id of [...X.POLAR, ...X.NONPOL]) { const s = arr(X.spec(id)); assert.equal(s.q, 0, id); assert.equal(polarOf(s), X.POLAR.includes(id), id); assert.equal(X.dipoles({ c: s.c, o: s.o.map(x => x[0]), l: s.l }).polar, polarOf(s), id); if (X.DEBYE[id] != null) assert.equal(X.DEBYE[id] > 0, polarOf(s), id); }
  for (const B of arr(X.BASES)) { const sw = B.sw || []; const go = o => { if (o.length === B.o.length) { const m = { c: B.c, o, l: B.l }, f = X.formula(B.c, o), d = X.DEBYE[f]; if (d != null) assert.equal(X.dipoles(m).polar, d > 0, f); assert.doesNotMatch(X.chainPolar(m).map(q => q.t).join(' '), /undefined|NaN|\b1 polar bonds/); return; } for (const e of sw.length ? sw : [B.o[0]]) go([...o, e]); }; go([]); }
  assert.equal(X.formula('C', ['Cl', 'H', 'Cl', 'Cl']), 'CHCl3'); assert.equal(X.formula('O', ['H', 'Cl']), 'HOCl'); assert.equal(X.formula('C', ['O', 'S']), 'COS');
});
test('the larger molecules: the number of groups is right for every atom asked about', () => { for (const a of X.IN) { assert.ok(X.can(a[3], a[4]), a.join()); assert.ok(a[3] + a[4] >= 2 && a[3] + a[4] <= 4); } });
test('the larger molecules are drawn whole, and the marked atom has the bonds and lone pairs of the answer', () => {
  const V = { H: 1, B: 3, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7 }, used = {};
  for (const a of X.IN) { const D = arr(X.draw(a[0])), n = {}, f = {}; for (const x of D.a) n[x[0]] = (n[x[0]] || 0) + 1; for (const [, e, k] of a[0].replace(/\(([^)]*)\)(\d*)/g, (_, g, c) => g.repeat(+c || 1)).matchAll(/([A-Z][a-z]?)(\d*)/g)) f[e] = (f[e] || 0) + (+k || 1); assert.deepEqual(n, f, a[0]);
    for (let i = 0; i < D.a.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(D.a[i][1] - D.a[j][1], D.a[i][2] - D.a[j][2]) > 0.85, `${a[0]}: atoms ${i} and ${j} overlap`);
    for (const k of a.at) { const N = arr(X.around(D, k)), o = N.reduce((s, x) => s + x[1], 0), e = D.a[k][0], w = `${a[0]}, ${a[2]}`; assert.equal(N.length, a[3], w); assert.equal(Math.max(0, Math.floor((V[e] - o) / 2)), a[4], w); const el = { carbon: 'C', oxygen: 'O', nitrogen: 'N', sulfur: 'S', phosphorus: 'P', chlorine: 'Cl', boron: 'B', silicon: 'Si' }[/(carbon|oxygen|nitrogen|sulfur|phosphorus|chlorine|boron|silicon)/.exec(a[2])[1]]; assert.equal(e, el, w); if (/carries H/.test(a[2])) assert.ok(N.some(x => x[0] === 'H'), w); if (/CH<sub>3/.test(a[2])) assert.equal(N.filter(x => x[0] === 'H').length, 3, w); used[a[0] + k] = 1; } }
  assert.equal(Object.keys(X.SK).length, new Set(X.IN.map(a => a[0])).size);
});
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }; for (const t of ['shape', 'polar', 'odd', 'angle', 'part']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('build', p => { p.want[1] = p.want[1] ? 0 : 1; });
});
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = (t, n) => new Set(some(t, n).map(p => p.text + p.answer + (p.L || '') + p.hide)).size, out = {};
  for (const [t, least] of [['shape', 280], ['build', 105], ['polar', 60], ['odd', 1700], ['angle', 1000], ['part', 90]]) { out[t] = size(t, 2000); assert.ok(out[t] >= least, `${t} ${out[t]}`); } console.log(out); const n = some('polar', 400).filter(p => p.answer === 'p').length; assert.ok(n > 160 && n < 280);
});
test('the page script parses, and the tool is registered', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'molecular-shape-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'molecular-shape-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
