/* Limiting Reactant Lab: its model against molecules taken out one run at a time, the worked problems in the notes, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, react, extent, atomsOf, mass, seedOf } from '../lib/generalchemistry-tool-checks/limiting-reactant-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('limiting-reactant-lab'), arr = x => JSON.parse(JSON.stringify(x));
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'limiting-reactant-lab.json'));

test('every equation is balanced, named, and drawn with the right atoms', () => {
  for (const x of X.RX) {
    const sum = L => { const o = {}; for (const [n, f] of L) for (const [e, k] of Object.entries(atomsOf(f))) o[e] = (o[e] || 0) + n * k; return o; }; assert.deepEqual(sum(x.r), sum(x.p), x.id);
    for (const [, f] of [...x.r, ...x.p]) { assert.ok(X.name(f), f); assert.ok(Math.abs(X.mm(f) - mass(f)) < 0.011, `${f} ${X.mm(f)} ${mass(f)}`); if (!x.text && !x.heavy) { const o = {}; for (const a of X.SHAPE[f]) o[a[0]] = (o[a[0]] || 0) + 1; assert.deepEqual(o, atomsOf(f), f); } }
  }
  assert.equal(new Set(X.RX.map(x => X.eq(x))).size, X.RX.length);
});
test('the box agrees with taking molecules out one run at a time, for every setting of every drawn reaction', () => {
  for (const x of X.DRAWN) for (let a = 0; a <= 6 * x.r[0][0]; a++) for (let b = 0; b <= 6 * x.r[1][0]; b++) {
    const q = X.box(x, a, b), r = react(x, a, b); assert.equal(q.runs, r.k); assert.deepEqual(arr(q.left), r.left); assert.deepEqual(arr(q.made), arr(r.made));
    if (q.runs && !q.both) assert.ok(q.left[q.lim] < x.r[q.lim][0], `${x.id} ${a} ${b}`); if (!q.both && q.left.some(v => v === 0) && a && b) assert.equal(q.left[q.lim], 0);
    for (const f of [X.chain, X.chainG, X.chainAdd]) { const t = f(x, a, b).map(c => c.t).join(' '); assert.doesNotMatch(t, /undefined|NaN|\b1 runs/); if (f !== X.chainAdd && q.runs && !q.both) assert.ok(t.includes(X.name(x.r[q.lim][1]) + ' stops it'), t); }
  }
});
test('moles agree with a search for the point where something would go below zero', () => {
  const r = M.rng(5); for (let i = 0; i < 2000; i++) { const x = r.pick(X.RX), a = 0.01 + r() * 3, b = 0.01 + r() * 3, k = extent(x, a, b); assert.ok(Math.abs(X.run(x, a, b).runs - k) < 1e-9); }
});
test('the worked problems in the notes come out the same', () => {
  const al = X.rx('albr3'), q = X.run(al, 5.40 / X.mm('Al'), 32.0 / X.mm('Br2')); assert.equal(q.lim, 1); assert.equal((q.made[0] * X.mm('AlBr3')).toFixed(1), '35.6'); assert.equal((q.left[0] * X.mm('Al')).toFixed(2), '1.80');
  const p = X.run(X.rx('pcl3'), 15.0 / X.mm('P4'), 40.0 / X.mm('Cl2')); assert.equal(p.lim, 1); assert.equal(p.made[0].toFixed(3), '0.376'); assert.equal(p.left[0].toFixed(3), '0.027');
  assert.deepEqual(arr(X.box(X.rx('methanol'), 4, 6)), { runs: 3, sets: [4, 3], left: [1, 0], made: [3], lim: 1, both: false });
});
test('numbers are read however they are written', () => {
  for (const [s, v] of [['35.6', 35.6], ['35,6', 35.6], ['35.6 g', 35.6], [' 1,250 ', 1250], ['1.2x10^2', 120], ['1.2 × 10^2 g', 120], ['1.2e2', 120], ['.5', 0.5], ['about 12', 12]]) assert.equal(X.num(s).v, v, s); assert.equal(X.num('abc'), null);
});
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['after', 'first', 'graph']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('mix', p => { p.way = [p.way[0] + 1, p.way[1]]; }); for (const t of ['make', 'left']) bad(t, p => { p.cell.answer *= 1.2; });
});
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = (t, n) => new Set(some(t, n).map(p => p.text + p.answer + p.tryAt)).size;
  for (const [t, least] of [['after', 400], ['first', 1900], ['make', 1900], ['left', 1900], ['graph', 600], ['mix', 300]]) assert.ok(size(t, 2000) >= least, `${t} ${size(t, 2000)}`);
  const f = some('first', 400), n = f.filter(p => p.answer === '0').length; assert.ok(n > 130 && n < 270, String(n)); const trap = f.filter(p => +p.answer !== p.less).length; assert.ok(trap > 130, `the smaller amount is the wrong answer in ${trap} of 400`);
  assert.equal(new Set(some('graph', 200).map(p => p.ask)).size, 3);
});
test('the page script parses, and the tool is registered', () => {
  assert.doesNotThrow(() => new Function(read('assets', 'tools', 'limiting-reactant-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'limiting-reactant-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && !t.premium);
});
