/* Oxygen Binding Lab: its model (biochemistry/assets/tools/math/oxygen-binding-lab.js) against separate code, the numbers of
   the Chapter 5 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, solve, halfAt, pctFull, seedOf } from '../lib/biochemistry-tool-checks/oxygen-binding-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, model: X } = runtime('oxygen-binding-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'tools', 'oxygen-binding-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the numbers of the notes', () => {
  const hb = (p, h = 26) => 100 * X.hill(p, h, 2.8);
  near(hb(100), 98, 0.5); near(hb(30), 60, 0.5); near(hb(45), 82, 0.5); near(hb(20), 32, 0.6); // cooperativity, bohr figure
  near(100 * X.hill(100, 26, 1), 79, 0.5); near(100 * X.hill(30, 26, 1), 54, 0.5); near(100 * X.hill(20, 2.8, 1), 88, 0.5); near(100 * X.hill(4, 2.8, 1), 59, 0.5);
  const u = arr(X.usual()); near(X.p50(u, 't'), 26, 1e-9); near(X.p50({ ...u, ph: 6.9 }, 't'), 45, 0.5); near(X.p50({ ...u, ph: 7.6 }, 't'), 21, 0.5); near(X.p50({ ...u, ph: 7.2 }, 't'), 32, 0.5); near(hb(26, X.p50({ ...u, ph: 6.9 }, 't')), 18, 0.6);
  near(X.p50({ ...u, ph: 6.9 }, 'l'), 26, 1e-9); // the lungs stay at pH 7.4
  near(hb(25), 47, 0.5); near(hb(25, 20), 65, 0.5); near(X.bpgP50(0), 15, 1e-9);
});

test('BPG: about 1 mmHg per mM near the usual 5 mM, a third lower when nine tenths are gone', () => {
  const s = X.bpgP50(5.5) - X.bpgP50(4.5); assert.ok(s > 0.8 && s < 1.4, String(s)); near(X.bpgP50(0.5) / 26, 0.67, 0.02);
  for (const b of X.BPGS) near(X.bpgP50(b), halfAt(b), 1e-6);
});

test('every setting of both tabs agrees with the separate solver, and more always unloads in thinner muscle air', () => {
  let n = 0; for (const k of ['hb', 'mb', 'one']) for (const pl of X.LUNG) { let last = 101; for (const pt of X.MUSCLE) { const st = { ...arr(X.usual()), k, pl, pt }, a = X.out(st), b = solve(st); near(a.l, b.l, 1e-6); near(a.t, b.t, 1e-6); assert.ok(a.d >= -1e-9 && a.d < last); last = a.d; assert.match(X.chain(st, 'load').at(-1).t, new RegExp(`^${Math.round(a.l) - Math.round(a.t)} of 100`)); n++; } }
  for (const ph of X.PHS) for (const bpg of X.BPGS) { const st = { ...arr(X.usual()), ph, bpg }, a = X.out(st), b = solve(st); near(a.d, b.d, 1e-6); assert.ok(a.d > 0); const c = X.chain(st, 'shift').map(x => x.t).join(' '); const p = X.p50(st, 't'); if (/T state/.test(c)) assert.ok(p > 26); if (/R state/.test(c)) assert.ok(p < 26); n++; }
  assert.equal(n, 3 * 15 * 15 + 13 * 21);
});

test('the drawn carriers add up to the shown share, and the muscle never leaves one fuller than the lungs did', () => {
  for (const team of [true, false]) for (let i = 0; i <= 200; i++) { const th = i / 200, d = arr(X.deal(th, team)); assert.equal(d.length, 10); assert.equal(d.reduce((a, b) => a + b, 0), Math.round(40 * th), `${team} ${th}`); assert.deepEqual(d, [...d].sort()); assert.ok(d.every(k => k >= 0 && k <= 4)); const w = X.shares(th, team); near(w[1] + 2 * w[2] + 3 * w[3] + 4 * w[4], 4 * th, 1e-6); }
  for (const team of [true, false]) for (let a = 0; a <= 40; a++) for (let b = a; b <= 40; b++) { const x = X.deal(a / 40, team), y = X.deal(b / 40, team); for (let j = 0; j < 10; j++) assert.ok(x[j] <= y[j], `${team} ${a} ${b}: ${x} ${y}`); }
});

test('typed answers are read forgivingly', () => {
  for (const [s, v] of [['82', 82], ['82%', 82], [' 82 percent ', 82], ['82,5', 82.5], ['21 points', 21], ['32 mmHg', 32], ['n = 2.8', 2.8]]) near(X.readNum(s).x, v, 1e-9, s);
  assert.equal(X.readNum('  '), null); for (const s of ['abc', '1/2', '5-3']) assert.ok(Number.isNaN(X.readNum(s).x), s);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('full', p => { p.key += 5; }); bad('deliver', p => { p.key += 5; }); bad('bohr', p => { p.key += 3; }); bad('hill', p => { p.key += 0.3; }); bad('change', p => { p.answer = p.answer === 'same' ? 'more' : 'same'; }); bad('make', p => { p.target += 30; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /full/.test(e)));
});

test('the problems vary, and every answer and every change is used', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['full', 80], ['deliver', 60], ['bohr', 80], ['hill', 80], ['change', 60], ['make', 100]]) { const s = new Set(all(t).map(p => p.text)); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  const c = all('change'), n = {}; for (const p of c) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, 3); assert.ok(Math.min(...Object.values(n)) >= 45, JSON.stringify(n)); assert.equal(new Set(c.map(p => p.change)).size, X.CHANGES.length);
  const up = all('make').filter(p => p.target > solve(p.st).d).length; assert.ok(up > 60 && up < 240, String(up));
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'biochemistry', 'assets', 'tools', 'oxygen-binding-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'oxygen-binding-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
pctFull(26, 26, 1);
