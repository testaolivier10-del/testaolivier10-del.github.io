/* Backbone Lab: its model (biochemistry/assets/tools/math/backbone-lab.js) against a second construction of the atoms, the numbers and the
   map of the Chapter 3 notes, the sign and hand conventions, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, build, isOpen, twist, handOf, seedOf, sub, len, dot, cross } from '../lib/biochemistry-tool-checks/backbone-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, model: X } = runtime('backbone-lab');
const read = f => readFileSync(join(ROOT, 'biochemistry', f), 'utf8'), data = JSON.parse(read('data/tools/backbone-lab.json'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), off = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

test('phi and psi follow the sign rule, the peptide groups are flat and trans, and the residue is L', () => {
  for (let f = -170; f <= 180; f += 35) for (let s = -175; s <= 180; s += 35) {
    const o = arr(X.residue('A', f, s)); assert.ok(off(twist(o.C0, o.N, o.CA, o.C), f) < 1e-6, `phi ${f}`); assert.ok(off(twist(o.N, o.CA, o.C, o.N2), s) < 1e-6, `psi ${s}`);
    assert.ok(off(twist(o.CA0, o.C0, o.N, o.CA), 180) < 1e-6); assert.ok(off(twist(o.CA, o.C, o.N2, o.CA2), 180) < 1e-6); assert.ok(off(twist(o.O0, o.C0, o.N, o.H), 180) < 1e-6); assert.ok(off(twist(o.O, o.C, o.N2, o.H2), 180) < 1e-6);
    assert.ok(dot(cross(sub(o.N, o.CA), sub(o.C, o.CA)), sub(o.CB, o.CA)) > 0, 'L residue: from the H, C=O, R and N read clockwise');
  }
});

test('bond lengths and angles are the averages of real proteins, at every pair', () => {
  const D = { 'N CA': 1.458, 'CA C': 1.525, 'C N2': 1.329, 'C0 N': 1.329, 'C O': 1.231, 'C0 O0': 1.231, 'N2 CA2': 1.458, 'CA CB': 1.53, 'N H': 1.01 };
  for (const [f, s] of [[-60, -45], [120, 10], [-120, 130]]) { const o = arr(X.residue('A', f, s)); for (const k in D) { const [a, b] = k.split(' '); near(len(sub(o[a], o[b])), D[k], 1e-9, k); } const u = sub(o.N, o.CA), v = sub(o.C, o.CA); near(Math.acos(dot(u, v) / len(u) / len(v)) * 180 / Math.PI, 110, 1e-6); near(len(sub(o.CA2, o.CA)), 3.8, 0.03, 'alpha carbon to alpha carbon'); }
});

test('the map is the clash test: 6,000 pairs against atoms turned as whole plates', () => {
  const r = M.rng(9); for (let i = 0; i < 2000; i++) for (const k of ['A', 'G', 'P']) { const f = r.int(-180, 180), s = r.int(-180, 180), a = build(k, f, s), b = X.residue(k, f, s); near(len(sub(a.O0, a.O)), len(sub(arr(b.O0), arr(b.O))), 1e-9); const v = isOpen(k, f, s); assert.equal(X.open(k, f, s), v, `${k} ${f} ${s}`); assert.equal(X.clashes(k, f, s).length === 0, v, `${k} ${f} ${s}`); }
  for (const k of ['A', 'G', 'P']) for (let i = -180; i <= 180; i += 5) { assert.equal(X.open(k, -180, i), X.open(k, 180, i)); assert.equal(X.open(k, i, -180), X.open(k, i, 180)); }
});

test('the map and the shares in the notes and the question set come from this model', () => {
  const svg = read('figures/ramachandran-map.svg'), paths = [...svg.matchAll(/ d="(M[^"]+z)"/g)].map(m => m[1]).filter(d => /^M[\d.]+ [\d.]+h[\d.]+v1\.88/.test(d)); assert.equal(paths.length, 2);
  [['A', 44, 0], ['G', 236, 0]].forEach(([k, x0, most], j) => { const on = new Set(), c = 156 / 90; for (const m of paths[j].matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)v/g)) for (let i = 0, a = Math.round((m[1] - x0) / c), b = Math.round((m[2] - 56) / c); i < Math.round(m[3] / c); i++) on.add(b * 90 + a + i);
    let diff = 0; for (let b = 0; b < 90; b++) for (let a = 0; a < 90; a++) if (X.open(k, -178 + 4 * a, 178 - 4 * b) !== on.has(b * 90 + a)) diff++; assert.ok(diff / 8100 <= most, `${k}: ${diff} of 8100 cells differ`); });
  const say = read('data/notes/ramachandran.html'), set = JSON.parse(read('data/questions/ramachandran.json')).stimuli['ramachandran-s3'].table.rows, A = X.share('A').toFixed(0), G = X.share('G').toFixed(0); assert.ok(say.includes(`about ${A}% of the map to alanine`) && say.includes(`about ${G}% of the map is open to it`)); assert.deepEqual(set.slice(0, 2).map(r => r[1]), [G, A]); assert.ok(X.share('P') < X.share('A') / 3);
  for (const [k, f, s, v] of [['A', -60, -45, true], ['A', -120, 130, true], ['A', 60, 45, true], ['A', 70, -60, false], ['G', 85, 10, true], ['A', 85, 10, false], ['P', -65, -40, true], ['P', -65, 145, true], ['P', -120, 130, false], ['A', 0, 0, false], ['G', 0, 0, false]]) assert.equal(X.open(k, f, s), v, `${k} ${f} ${s}`);
  let a = 0, b = 0; for (let f = -180; f <= 180; f++) if (X.closes(f)) { a = a || f; b = f; } near((a + b) / 2, -65, 8, 'proline ring'); 
});

test('the repeated pairs give the numbers of the notes, with the right hand', () => {
  const h = X.helix(-60, -45); near(h.per, 3.6, 0.03); near(h.rise, 1.5, 0.03); near(h.pitch, 5.4, 0.05); assert.equal(h.hand, 'R'); assert.equal(X.helix(60, 45).hand, 'L'); near(X.helix(-120, 130).rise, 3.4, 0.06);
  for (const [f, s, hand] of [[-60, -45, 'R'], [60, 45, 'L'], [-57, -47, 'R'], [-75, 145, 'L']]) { const c = arr(X.chain('A', f, s, 12)), ca = c.map(r => r.CA); assert.equal(handOf(ca), hand); assert.equal(X.helix(f, s).hand, hand); near(len(sub(ca[3], ca[2])), 3.8, 0.03); const e = X.helix(f, s); ca.forEach((p, i) => near(p[1] - ca[0][1], i * e.rise, 1e-6, 'upright')); }
  const b = arr(X.hbonds(X.chain('A', -60, -45, 10))); assert.equal(b.length, 6); for (const x of b){ assert.equal(x.h - x.o, 4); near(x.d, 2, 0.15); }
  assert.deepEqual([X.form(-60, -45), X.form(60, 45), X.form(-120, 130), X.form(-75, 145)], ['alpha', 'left', 'beta', 'stretch']); assert.equal(X.selfHit(X.chain('A', -60, -45, 12)), null); assert.equal(X.hbonds(X.chain('A', -120, 130, 10)).length, 0);
});

test('a second strand is a turned copy, not a mirror, with real hydrogen bonds and no clash', () => {
  for (const [f, s, n] of [[-120, 130, 4], [-130, 135, 4], [-140, 135, 6]]) { const A = arr(X.chain('A', f, s, 8)), p = arr(X.partner(A)), B = p.chain; assert.ok(p.bonds.length >= n, `${f} ${s}: ${p.bonds.length}`); assert.equal(p.clash, 0); for (const b of p.bonds) near(b.d, 2, 0.45);
    assert.ok(dot(sub(A[7].CA, A[0].CA), sub(B[7].CA, B[0].CA)) < 0, 'runs the other way'); for (const o of B) assert.ok(dot(cross(sub(o.N, o.CA), sub(o.C, o.CA)), sub(o.CB, o.CA)) > 0, 'still L'); }
});

test('the words agree with the test', () => {
  for (const k of ['A', 'G', 'P']) for (let f = -180; f <= 180; f += 15) for (let s = -180; s <= 180; s += 15) { const t = X.cause(f, s, k, false).map(x => x.t).join(' / '); assert.doesNotMatch(t, /undefined|NaN/); assert.equal(/open/.test(t), X.open(k, f, s), t); }
  assert.match(X.cause(-60, -45, 'A', true).map(x => x.t).join(), /right-handed α helix.*4 residues on/); assert.match(X.cause(-120, 130, 'A', true, false).map(x => x.t).join(), /β strand.*second strand/);
  for (const [t, v] of [['40.5 Å', 40.5], ['40,5', 40.5], ['12 residues', 12], ['−5', -5], ['1,024', 1024]]) near(X.readNum(t), v, 1e-9, t); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('1/2')));
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['helix', 'angles']) bad(t, p => { p.key += 2; }); for (const t of ['who', 'table', 'see']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('free', p => { p.key = [p.phi, p.psi]; }); bad('shape', p => { p.key = [0, 0]; });
});

test('the problems vary, and every answer comes up', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))); for (const [t, least] of [['free', 250], ['who', 200], ['table', 290], ['shape', 250], ['see', 200], ['helix', 200], ['angles', 200]]) { const s = new Set(all(t).map(p => p.text + p.phi + p.psi + JSON.stringify(p.rows || ''))); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  for (const t of ['who', 'see']) { const n = {}; for (const p of all(t)) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, 4, JSON.stringify(n)); assert.ok(Math.min(...Object.values(n)) >= 25, JSON.stringify(n)); }
});

test('the page script parses, its views are turns and not mirrors, and the tool is registered on its topic as Premium', () => {
  const js = read('assets/tools/backbone-lab.js'); assert.doesNotThrow(() => new Function(js));
  // the two maps from model to picture, read out of the page: the determinant of each must be +1, or a right-handed helix would look left-handed
  const det = f => { const o = f([0, 0, 0]), c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => sub(f(v), o)); return dot(cross(c[0], c[1]), c[2]); };
  const F0 = new Function('X', `return ${/var F0 = (\(function\(\)\{[\s\S]*?\}\)\(\));/.exec(js)[1]};`)(X); near(det(F0), 1, 1e-9);
  const lay = new Function('sn', 'cs', `${/function lay\(v\)\{.*?\}/.exec(js)[0]} return lay;`)(Math.sin(0.7), Math.cos(0.7)); near(det(lay), 1, 1e-9);
  const cam = new Function(`${/function camera\(w, u, x, y\)\{.*?\}; \}/.exec(js)[0]} return camera;`)()({ yaw: 0.4, pitch: 0.3 }, 1, 0, 0), un = v => { const q = cam(v); return [q[0] / q[3], -q[1] / q[3], q[2]]; }; near(det(un), 1, 1e-9);
  const t = JSON.parse(read('data/pages.json')).tools.find(x => x.slug === 'backbone-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
