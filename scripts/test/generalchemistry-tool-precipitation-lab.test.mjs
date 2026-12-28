/* Precipitation Lab: its table of what dissolves against the rules in the notes, its counts against taking solids out one at a
   time, its equations counted atom by atom, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, rule, unclear, solid, pour, mass, sides, balanced, Q, seedOf } from '../lib/generalchemistry-tool-checks/precipitation-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('precipitation-lab'), arr = x => JSON.parse(JSON.stringify(x)), C = Object.keys(X.CAT), A = Object.keys(X.AN);
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'precipitation-lab.json'));

test('charges, formulas and what dissolves follow the notes, wherever the tool uses a pair', () => {
  for (const c of C) assert.equal(X.z(c), Q[c]); for (const a of A) assert.equal(X.z(a), Q[a]);
  for (const c of C) for (const a of A) { assert.deepEqual(arr(X.ratio(c, a)), solid(c, a)); const f = X.fate(c, a); if (f !== 'x') assert.equal(f === 's', rule(c, a), `${c} ${a}`); if (unclear(c, a)) assert.equal(f, 'x', `${c} ${a} is unclear`); }
  assert.equal(X.formula('Mg', 'PO4'), 'Mg3(PO4)2'); assert.equal(X.formula('NH4', 'SO4'), '(NH4)2SO4'); assert.equal(X.formula('Fe', 'OH'), 'Fe(OH)3'); assert.equal(X.ionU('SO4'), 'SO₄²⁻'); assert.equal(X.ionU('Fe'), 'Fe³⁺');
});
test('every pair of bottles in Explore, at every setting, agrees with taking solids out one at a time', () => {
  let n = 0; for (const s1 of X.LEFT) for (const s2 of X.RIGHT) { if (!X.usable(s1, s2)) continue; for (let a = 0; a <= X.MAX; a++) for (let b = 0; b <= X.MAX; b++) { const m = X.mix(s1, s2, a, b), q = pour(s1, s2, a, b); assert.equal(m.units, q.units); assert.deepEqual(arr(m.free), q.free); let ch = 0; for (const k in m.free) ch += m.free[k] * Q[k]; assert.equal(ch, 0, 'the water stays neutral'); const t = X.chain2(s1, s2, a, b).map(x => x.t).join(' '); assert.doesNotMatch(t, /undefined|NaN/); if (a && b && m.units) assert.ok(t.includes('solid ' + X.uni(m.solid)), t); n++; } } assert.ok(n > 600, String(n));
  for (const s of X.LEFT) assert.ok(X.RIGHT.some(q => X.usable(s, q))); for (const s of X.RIGHT) assert.ok(X.LEFT.some(q => X.usable(q, s)));
});
test('whole number equations balance, atoms and charge, for every usable pair of bottles', () => {
  let n = 0; for (const c1 of C) for (const a1 of A) for (const c2 of C) for (const a2 of A) { if (c1 === c2 || a1 === a2 || X.fate(c1, a1) !== 's' || X.fate(c2, a2) !== 's' || !X.usable([c1, a1], [c2, a2])) continue; const b = X.balance([c1, a1], [c2, a2]), m = X.mix([c1, a1], [c2, a2], 1, 1); if (!b) { assert.equal(m.hit, null); continue; }
    const F = q => X.html(X.formula(q[0], q[1])), aq = X.st('aq'); assert.ok(balanced(X.cf(b.n1) + F([c1, a1]) + aq + ' + ' + X.cf(b.n2) + F([c2, a2]) + aq + ' → ' + X.cf(b.k) + F(m.hit) + X.st('s') + ' + ' + X.cf(b.no) + F(b.other) + aq), `${c1}${a1} ${c2}${a2}`); assert.ok(balanced(X.netH(m.hit[0], m.hit[1]))); const e = X.mix([c1, a1], [c2, a2], b.n1, b.n2); assert.equal(e.units, b.k); for (const [k, v] of b.wat) assert.equal(e.free[k], v); for (const k of m.hit) assert.equal(e.free[k], 0); n++; } assert.ok(n > 900, String(n));
});
test('the worked problems in the notes come out the same', () => {
  const q = X.mix(['Ba', 'NO3'], ['Na', 'SO4'], 0.0400 * 0.250, 0.0600 * 0.150); assert.equal(q.solid, 'BaSO4'); assert.equal((q.max * mass('BaSO4')).toFixed(2), '2.10'); assert.equal(sides(X.netH('Mg', 'PO4')).map(s => s.terms.map(t => t.n).join()).join('/'), '3,2/1'); assert.equal(X.mix(['Ag', 'NO3'], ['K', 'CrO4'], 2, 1).solid, 'Ag2CrO4');
});
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['solid', 'picture', 'watch', 'net', 'pour']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('mass', p => { p.cell.answer *= 1.1; }); bad('build', p => { p.want.units++; });
});
test('there are many problems of every type, and every kind of answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = (t, n) => new Set(some(t, n).map(p => p.text + p.answer + JSON.stringify((p.options || []).map(o => o.key).sort()))).size;
  for (const [t, least] of [['solid', 1100], ['picture', 450], ['watch', 450], ['net', 1100], ['mass', 1900], ['pour', 250], ['build', 120]]) assert.ok(size(t, 2000) >= least, `${t} ${size(t, 2000)}`); const none = some('solid', 400).filter(p => p.answer === 'none').length; assert.ok(none > 60 && none < 200, String(none)); assert.ok(new Set(some('picture', 300).flatMap(p => p.options.map(o => o.key))).size >= 8);
});
test('the page script parses, and the tool is registered as Premium', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'precipitation-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'precipitation-lab'); assert.equal(t.topic, data.topic); assert.equal(t.premium, 'tools'); assert.ok(t.kit2 && t.studio); });
