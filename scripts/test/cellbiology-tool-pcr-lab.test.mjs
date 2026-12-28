/* PCR Lab: its model (cellbiology/assets/tools/math/pcr-lab.js), the numbers of the pcr-qpcr notes, and its validator (seeded
   problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, counts, sites } from '../lib/cellbiology-tool-checks/pcr-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X, Calc } = runtime('pcr-lab'), K = X.K, W = X.W;
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'pcr-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('every strand of every cycle: a copy starts at a primer, runs opposite to its template and stops where the template stops', () => {
  for (let c = 1; c <= 6; c++) for (const d of X.tree(c)) { const s = d[d.fresh], t = d[d.fresh === 'top' ? 'bot' : 'top']; assert.equal(d.top.d, 1); assert.equal(d.bot.d, -1); assert.ok(s, 'both primers are there, so every strand is copied'); assert.equal(s.d, -t.d);
    if (s.d === 1) { assert.equal(s.a, W.a, 'the 5′ end is the forward primer’s'); assert.equal(s.b, t.b, 'it ends at the template’s 5′ end'); } else { assert.equal(s.b, W.b); assert.equal(s.a, t.a); } }
});

test('the count: strands of target length from cycle 2, double strands from cycle 3, the same as copying real letters', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => X.census(n).target), [0, 0, 2, 8, 22, 52]); assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => X.census(n).dsTarget), [0, 0, 0, 2, 8, 22]);
  for (let n = 0; n <= 9; n++) { const a = X.census(n), b = counts(n); for (const k of ['old', 'long', 'target', 'ds', 'dsTarget']) assert.equal(a[k], b[k], `${k} after ${n}`); if (n <= 6) { const t = X.tree(n), kinds = t.flatMap(d => [d.top, d.bot]).map(s => X.kind(s)); assert.equal(kinds.filter(k => k === 'target').length, a.target); assert.equal(t.length, a.ds); } }
  const z = X.census(30); assert.equal(z.long, 60); assert.equal(z.ds, 2 ** 30); assert.equal(z.all, 2 ** 31); near(z.ds, Calc.pcr(1, 30, 1), 0, 'the notes’ recipe'); assert.equal(X.census(30, W, 'F').long, 30, 'one primer adds, it does not double'); assert.equal(X.census(30, W, 'F').target, 0);
});

test('time: the temperature and the strands go step by step, and new strands only ever grow at the 3′ end', () => {
  for (let c = 0; c < 4; c++) { let a = null; for (let v = c + 0.071; v < c + 1; v += 0.002) { const r = X.run(v); assert.equal(r.c, c); assert.ok(r.T >= 55 && r.T <= 95); if (r.part > 0 && r.part < 1) assert.ok(r.T > 85, 'strands part only when hot'); if (r.land > 0.02 && r.land < 0.98) assert.ok(r.T < 63, 'primers land when cool'); if (r.ext > 0.05 && r.ext < 1) assert.ok(r.T > 70, 'copying at 72'); if (a) { near(r.T, a.T, 1.5); assert.ok(r.ext >= a.ext); } a = r; } }
  for (const s of [{ d: 1, a: 300, b: 1000 }, { d: -1, a: 0, b: 700 }, { d: 1, a: 300, b: 700 }]) { let a = null; for (let e = 0; e <= 1.0001; e += 0.01) { const g = X.grown(s, Math.min(e, 1)); if (s.d === 1) { assert.equal(g.a, s.a); if (a) assert.ok(g.b >= a.b); } else { assert.equal(g.b, s.b); if (a) assert.ok(g.a <= a.a); } assert.ok(g.b - g.a >= W.p); a = g; } assert.deepEqual([a.a, a.b], [s.a, s.b]); }
  assert.equal(X.run(1).c, 0, 'at the end of a cycle its picture stays'); assert.equal(X.run(4).tree.length, 8); assert.equal(X.run(K.END).done, 30); for (let v = 0; v <= K.END; v += 0.01) assert.ok(!/undefined|NaN/.test(JSON.stringify(X.chain(v))));
});

test('primers on β-globin: real letters, the strand each one sits on, and where it grows', () => {
  const b = X.GENES.HBB.s, d = X.GENES.HBD.s; assert.equal(b.length, 444); assert.equal(d.length, 444); for (const g of Object.values(X.GENES)) { assert.match(g.s, /^ATG[ACGT]+(TAA|TAG|TGA)$/); assert.equal(g.s.length % 3, 0); } assert.equal([...b].filter((c, i) => c !== d[i]).length, 32);
  for (const F of [{ x: 22, n: 18 }, { x: 0, n: 15 }, { x: 100, n: 22 }]) for (const R of [{ x: 268, n: 18 }, { x: 444, n: 20 }]) for (const fo of [false, true]) for (const ro of [false, true]) {
    const st = { F: { ...F, out: fo }, R: { ...R, out: ro }, T: 40 }, f = X.primer(st, 'F'), r = X.primer(st, 'R');
    const sf = sites(b, f.seq).find(s => s.a === f.a), sr = sites(b, r.seq).find(s => s.b === r.b); assert.ok(sf && sr); assert.equal(sf.grows, f.d); assert.equal(sf.on, f.on); assert.equal(sr.grows, r.d); assert.equal(sr.on, r.on); assert.equal(f.d, fo ? -1 : 1); assert.equal(r.d, ro ? 1 : -1);
    const o = X.outcome(st, 'HBB'); assert.equal(o.how, !fo && !ro ? 'double' : 'line'); assert.equal(o.bp, R.x - F.x);
  }
});

test('temperature: the 2 + 4 rule of the course, too hot, too cool, and the last letter', () => {
  assert.equal(X.tm('ATGC'), 12); const st = X.start(); assert.equal(X.primer(st, 'F').tm, 54); assert.equal(X.primer(st, 'R').tm, 56); assert.equal(X.outcome(st, 'HBB').how, 'double'); assert.equal(X.outcome(st, 'HBD').how, 'none');
  const at = T => ({ ...arr(st), T }); assert.equal(X.outcome(at(54), 'HBB').how, 'double'); assert.equal(X.outcome(at(55), 'HBB').how, 'line'); assert.equal(X.outcome(at(57), 'HBB').how, 'none'); assert.equal(X.fits(st, 'F', 'HBD').miss.length, 4); assert.equal(X.fits(st, 'F', 'HBD').tm, 34); assert.ok(X.fits(at(34), 'F', 'HBD').grows); assert.ok(!X.fits(at(35), 'F', 'HBD').grows);
  const same = { F: { x: 130, n: 18, out: false }, R: { x: 240, n: 18, out: false }, T: 48 }; assert.equal(X.outcome(same, 'HBD').how, 'double', 'where the genes are alike, both are copied');
  const end = { ...arr(st), T: 30 }; end.F.x = 20; const f = X.fits(end, 'F', 'HBD'); assert.ok(f.lands && !f.end && !f.grows, 'a wrong last letter stops the copying');
  for (const T of [30, 45, 55, 75]) for (const o of [[false, false], [true, false], [false, true], [true, true]]) { const s = at(T); s.F.out = o[0]; s.R.out = o[1]; assert.ok(!/undefined|NaN/.test(JSON.stringify(X.chainPrimers(s)))); }
});

test('qPCR: the crossings of the notes, and the glow meets the line there', () => {
  near(X.ct(1e6), 16, 1e-9); near(X.ct(1e4), 22.6, 0.05); near(X.ct(100), 29.3, 0.05); near(X.ct(1e5) - X.ct(1e6), 3.32, 0.01); for (const c of [12, 18, 27.5]) { near(X.startOf(c) * 2 ** c, K.LINE, 1); near(X.glow(X.startOf(c), c), K.GLINE, 1e-9); near(X.glowAt(c, c), K.GLINE, 1e-9); } near(X.glow(X.startOf(20), 40), K.TOP, 0.01);
});

test('typed answers are read forgivingly', () => {
  for (const [s, v] of [["5'-ACGT-3'", 'ACGT'], ['a c g t', 'ACGT'], ['3′-TGCA-5′', 'ACGT'], ['A–C–G', 'ACG']]) assert.equal(X.readBases(s), v, s); assert.equal(X.readBases(' '), null); assert.ok(Number.isNaN(X.readBases('hello')));
  for (const [s, v] of [['4.2e9', 4.2e9], ['4.2 x 10^9', 4.2e9], ['4.2×10⁹', 4.2e9], ['4.2 billion', 4.2e9], ['4,200,000', 4.2e6], ['39 thousand', 39000], ['1/2', 0.5], ['2^10', 1024], ['about 250 bp', 250], ['cycle 21.9', 21.9], ['.5', 0.5], ['1,9', 1.9], ['1,900', 1900], ['50 °C', 50]]) near(X.readNum(s), v, v * 1e-9, s); assert.equal(X.readNum(''), null);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES) for (const sub of new Set(X.SUBS[t.value][1])) { if (sub === 'end' || sub === 'load') continue; const p = arr(X.generate(M.rng(seedOf(4)), t.value, sub)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else if (p.dna) p.key = (p.key[0] === 'A' ? 'C' : 'A') + p.key.slice(1); else p.key *= 1.13; recheck(p, 'planted', e); assert.ok(e.some(x => !/no reason|graded/.test(x)), `${t.value} ${sub}: ${e}`); }
});

test('the problems vary, and letters give nothing away', () => {
  for (const t of X.TYPES) { const all = Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), s = new Set(all.map(p => p.text + JSON.stringify([p.fig, p.table, p.options]))); assert.ok(s.size >= 200, `${t.value}: ${s.size}`); }
  for (const [t, sub] of [['design', 'pair'], ['cycles', 'which'], ['cycles', 'grow'], ['ct', 'read']]) { const n = {}; for (let i = 1; i <= 300; i++) { const a = X.generate(M.rng(seedOf(i)), t, sub).answer; n[a] = (n[a] || 0) + 1; } assert.equal(Object.keys(n).length, 4); assert.ok(Math.min(...Object.values(n)) > 45, sub + JSON.stringify(n)); }
});

test('the page script parses, and the tool is registered, Premium, on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'pcr-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'pcr-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
