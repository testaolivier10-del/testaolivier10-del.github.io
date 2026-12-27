/* Buffer Lab: its model (biochemistry/assets/tools/math/buffer-lab.js) against a separate charge balance solver, the numbers of
   the Chapter 1 and 2 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, pushed, titrated, solvePh, forms, seedOf, PK, Q0 } from '../lib/biochemistry-tool-checks/buffer-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, Calc, model: X } = runtime('buffer-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'tools', 'buffer-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the pKa values are the ones the notes give', () => {
  const buffers = readFileSync(join(ROOT, 'biochemistry/data/notes/buffers.html'), 'utf8'), tit = readFileSync(join(ROOT, 'biochemistry/data/notes/titration-curves.html'), 'utf8'), aa = readFileSync(join(ROOT, 'biochemistry/data/notes/amino-acid-charge.html'), 'utf8');
  for (const t of ['acetate (4.76)', 'MES (6.10)', 'phosphate (6.86)', 'HEPES (7.50)', 'Tris (8.07)']) assert.ok(buffers.includes(t), t);
  assert.ok(tit.includes('2.15, 6.86 and 12.4')); assert.ok(aa.includes('2.2 and 9.5 for the shared groups'));
  for (const b of Object.keys(PK)) { assert.deepEqual(arr(X.MOL[b].pk), PK[b]); assert.equal(X.MOL[b].forms[0][1], Q0[b]); assert.equal(X.MOL[b].forms.length, PK[b].length + 1); }
});

test('worked numbers of the notes: MES 6.28 to 6.10, phosphate moved by 0.07, weak acid 2.73, charge of phosphate −1.30', () => {
  const m = X.mixture('mes', 60, 40); near(X.pHof(m, 0), 6.28, 0.01); near(X.pHof(m, -10), 6.10, 0.01);
  near(X.pHof(X.buffer('phosphate', 6.86, 100), 0) - X.pHof(X.buffer('phosphate', 6.86, 100), -4), 0.07, 0.005);
  near(solvePh([-Math.log10(1.7e-5)], 0, 0.2, 0), 2.73, 0.01); near(X.lost(PK.phosphate, 6.5), 1.30, 0.01);
});

test('every buffer, pH and amount a student can set agrees with the charge balance solver', () => {
  let n = 0; for (const b of X.BUFS) for (let i = 40; i <= 90; i += 2) { const st = X.buffer(b, i / 10); near(X.pHof(st, 0), i / 10, 1e-6); let last = -9; for (let v = -6; v <= 6.001; v += 0.25) { const p = X.pHof(st, v); near(p, pushed(b, i / 10, v), 0.001, `${b} ${i / 10} ${v}`); assert.ok(p > last); last = p; n++; st.v = v; assert.ok(!/NaN|undefined/.test(X.chain(st).map(q => q.t).join())); } }
  assert.equal(n, 5 * 26 * 49);
  for (const b of X.TITS) { const st = X.titration(b); for (let x = 0; x <= st.max + 1e-9; x += 0.025) { near(X.pHof(st, x), titrated(PK[b], Q0[b], x), 0.001, `${b} ${x}`); st.v = x; assert.ok(!/NaN|undefined/.test(X.chain(st).map(q => q.t).join())); } }
});

test('the picture: molecules always add up, amounts match the shares, and pH equals pKa where the forms are equal', () => {
  for (const b of X.TITS) { const st = X.titration(b); for (let x = 0; x <= st.max; x += 0.05) for (const N of [20, 40]) { const c = X.counts(st, x, N), f = forms(PK[b], c.pH); assert.equal(c.n.reduce((a, q) => a + q, 0), N); c.n.forEach((k, i) => near(k, f[i] * N, 1)); } }
  near(X.pHof(X.titration('acetate'), 0.5), 4.76, 0.005); near(X.pHof(X.titration('glycine'), 1.5), 9.5, 0.005); near(X.pHof(X.titration('phosphate'), 1.5), 6.86, 0.005); near(X.pHof(X.titration('glycine'), 1), (2.2 + 9.5) / 2, 0.01);
  near(X.pHof(X.mixture('hepes', 6, 4), -2), Calc.addAcid(7.5, 6, 4, 2), 0.005);
  const end = X.counts(X.buffer('hepes', 7.4), -6, 40); assert.deepEqual(arr(end.n), [40, 0]); near(end.h * 0.25, 1.57, 0.13);
});

test('typed numbers are read forgivingly', () => {
  for (const [s, v] of [['7.25', 7.25], ['pH 7.25', 7.25], ['pH=7,25', 7.25], ['−1.30', -1.3], ['+0.24', 0.24], ['61%', 61], ['30 mmol', 30]]) near(X.readNum(s), v, 1e-9, s);
  assert.equal(X.readNum(' '), null); for (const s of ['abc', '1/2', '7.2.5']) assert.ok(Number.isNaN(X.readNum(s)), s);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('choose', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('share', p => { p.key = 100 - p.key; }); bad('after', p => { p.key += 0.2; }); bad('place', p => { p.key += 0.5; }); bad('equiv', p => { p.key *= 2; }); bad('charge', p => { p.key += 1; });
});

test('the problems vary, and every buffer is the answer sometimes', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['choose', 60], ['share', 50], ['after', 120], ['place', 100], ['equiv', 25], ['charge', 20]]) { const s = new Set(all(t).map(p => p.text + JSON.stringify([p.options, p.pk, p.ml]))); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  const n = {}; for (const p of all('choose')) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, 5, JSON.stringify(n)); assert.ok(Math.min(...Object.values(n)) >= 20, JSON.stringify(n));
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'biochemistry', 'assets', 'tools', 'buffer-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'buffer-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && !t.premium);
});

test('the cause line keeps to the numbers beside it', () => {
  const say = (b, set, v) => { const st = X.buffer(b, set); st.v = v; return X.chain(st).map(x => x.t).join(' / '); };
  assert.match(say('hepes', 7.4, 0.25), /hardly changes/); assert.match(say('hepes', 7.4, 1), /changes a little/);
  assert.match(say('phosphate', 7.4, 1), /changes a lot/); // 3.5 to 7.3 base form for each acid form
  assert.match(say('phosphate', 4, 0.25), /from H₃PO₄ first/); // the acid form grows here
  for (const b of X.BUFS) for (let s = 40; s <= 90; s++) for (let v = -24; v <= 24; v++) assert.doesNotMatch(say(b, s / 10, v / 4), /only under|NaN|undefined/);
});
