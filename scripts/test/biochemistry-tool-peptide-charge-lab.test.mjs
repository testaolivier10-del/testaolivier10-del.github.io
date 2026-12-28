/* Peptide Charge Lab: its model (biochemistry/assets/tools/math/peptide-charge-lab.js) against a separate count over every on and
   off pattern, the numbers of the Chapter 2 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, mean, crossing, handPI, seedOf, SIDE } from '../lib/biochemistry-tool-checks/peptide-charge-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, Calc, model: X } = runtime('peptide-charge-lab');
const read = f => readFileSync(join(ROOT, 'biochemistry', f), 'utf8'), data = JSON.parse(read('data/tools/peptide-charge-lab.json'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the pKa values are the ones the notes give', () => {
  const aa = read('data/notes/amino-acid-charge.html'), pep = read('data/notes/peptide-charge.html');
  assert.ok(aa.includes('2.2 and 9.5 for the shared groups')); for (const [l, [pk]] of Object.entries(SIDE)) { assert.equal(X.AA[l].pk, pk); assert.ok(aa.includes(`${l} ${pk.toFixed(1)}`), l); }
  assert.deepEqual(arr(X.ENDS), { chain: { N: 8, C: 3.3 }, free: { N: 9.5, C: 2.2 } }); assert.match(pep.replace(/<[^>]+>/g, ' '), /3\.3 \(C-terminus\)/); assert.match(pep.replace(/<[^>]+>/g, ' '), /8\.0 \(N-terminus\)/);
});

test('worked numbers of the notes: DAKC −0.23 at pH 7.2 and pI 5.85, EAKHGR pI 9.25, His +0.24 at 6.5, Arg pI 11.0, Tyr pI 5.85', () => {
  near(X.net('DAKC', 7.2), -0.23, 0.005); near(X.pI('DAKC').avg, 5.85, 1e-9); assert.equal(X.pI('DAKC').text, '5.85'); near(X.pI('EAKHGR').avg, 9.25, 1e-9); near(X.net('H', 6.5), 0.24, 0.005); near(X.pI('R').avg, 11, 1e-9); near(X.pI('Y').avg, 5.85, 1e-9);
  near(X.net('DAKC', 7.2), Calc.netCharge(7.2, [3.3, 3.7, 8.2], [8.0, 10.5]), 1e-9);
});

test('800 random peptides agree with the count over every on and off pattern, at every pH', () => {
  const r = M.rng(5); for (let i = 0; i < 800; i++) { const s = X.randomSeq(r, { min: 1, max: 8, k: r.int(1, 6) }); let last = 99; for (let p = 0; p <= 14; p += 0.5) { const q = X.net(s, p); near(q, mean(s, p), 1e-9, s); assert.ok(q < last); last = q; assert.doesNotMatch(X.chain(s, p).map(x => x.t).join(), /NaN|undefined/); } near(X.zero(s), crossing(s), 1e-6, s); near(X.pI(s).avg, handPI(s), 1e-9, s); }
});

test('the words, the arrow and the numbers agree', () => {
  for (const s of ['DAKC', 'G', 'EAKHGR', ...X.MIXES.flatMap(m => arr(m.list))]) for (let i = 0; i <= 140; i++) { const q = X.net(s, i / 10), c = X.chain(s, i / 10).map(x => x.t).join(' / '), w = X.way(q); assert.match(c, w === 'stay' ? /stays put/ : w === 'minus' ? /to the − electrode/ : /to the \+ electrode/); if (w !== 'stay') assert.ok(X.qf(q)[0] === (q > 0 ? '+' : '−')); }
  assert.equal(X.qf(-0.001), '0'); assert.equal(X.qf(1), '+1'); assert.equal(X.qf(-0.234), '−0.23'); assert.equal(X.qf(0.86), '+0.86');
  for (const m of X.MIXES) { let ok = false; for (let i = 20; i <= 125; i++) { const w = new Set(arr(m.list).map(s => X.way(X.net(s, i / 10)))); if (w.size === 3) ok = true; } assert.ok(ok, `${m.name}: a pH where one goes each way and one stays`); }
});

test('only a pH at the pI is called the pI, though the charge is near zero over a wide stretch', () => {
  for (const s of ['AAAA', 'DAKC', 'EAKHGR', 'KKKKKKKK']) for (let i = 0; i <= 140; i++) if (/this is the pI/.test(X.chain(s, i / 10).map(x => x.t).join())) near(i / 10, crossing(s), 0.1, s);
});

test('typed numbers are read forgivingly', () => {
  for (const [s, v] of [['-0.23', -0.23], ['−0,23', -0.23], ['+1', 1], ['2+', 2], ['3−', -3], ['pI = 5.85', 5.85]]) near(X.readNum(s), v, 1e-9, s);
  assert.equal(X.readNum(' '), null); for (const s of ['abc', '1/2', '7.2.5']) assert.ok(Number.isNaN(X.readNum(s)), s);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['groups', 'whole', 'charge', 'pi', 'amino']) bad(t, p => { p.key += 1; }); for (const t of ['move', 'match']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('sep', p => { p.key = p.pH; });
});

test('the problems vary, and every answer comes up', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['groups', 250], ['whole', 250], ['charge', 250], ['pi', 250], ['move', 250], ['match', 250], ['sep', 250], ['amino', 90]]) { const s = new Set(all(t).map(p => p.text + p.seqs)); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  const n = {}; for (const p of all('move')) if (p.ask === 'way') n[p.answer] = (n[p.answer] || 0) + 1; assert.ok(Math.min(n.minus, n.plus, n.stay) >= 15, JSON.stringify(n));
});

test('the page script parses, and the tool is registered on its topic as Premium', () => {
  assert.doesNotThrow(() => new Function(read('assets/tools/peptide-charge-lab.js')));
  const t = JSON.parse(read('data/pages.json')).tools.find(x => x.slug === 'peptide-charge-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
