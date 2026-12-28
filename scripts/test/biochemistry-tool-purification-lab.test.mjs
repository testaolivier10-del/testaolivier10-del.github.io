/* Purification Lab: its model (biochemistry/assets/tools/math/purification-lab.js) against the arithmetic of the
   Chapter 4 notes, against code written again in the validator, and its seeded problems of every type. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, checkSim, spread, tableOf, center, seedOf } from '../lib/biochemistry-tool-checks/purification-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, model: X } = runtime('purification-lab');
const read = f => readFileSync(join(ROOT, 'biochemistry', f), 'utf8'), data = JSON.parse(read('data/tools/purification-lab.json'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const N = X.N;

test('the worked purification table of the notes comes out of the model\u2019s own arithmetic', () => {
  // purification-tables: 800 mg / 2400 units, then 60 mg / 1800, then 12 mg / 1500
  const t = tableOf([{ mg: 800, units: 2400 }, { mg: 60, units: 1800 }, { mg: 12, units: 1500 }]);
  near(t[0].sa, 3.0, 1e-9); near(t[1].sa, 30, 1e-9); near(t[2].sa, 125, 1e-9);
  near(100 * t[1].keep, 75, 1e-9); near(100 * t[2].keep, 62.5, 0.01);
  near(t[1].fold, 10, 1e-9); near(t[2].fold, 125 / 3, 1e-9);
  // and the tool's own table() agrees with it on every route it can take
  const st = X.start('adh'), step = Object.assign({}, X.stepOf('sec'));
  const next = X.after(st, step, 5, 12), tb = X.table(next);
  const mine = tableOf([{ mg: 800, units: 2400 }, { mg: tb[1].mg, units: tb[1].units }]);
  for (const k of ['sa', 'keep', 'fold']) near(tb[1][k], mine[1][k], 1e-12, k);
});

test('the simulator agrees with code written again, over every mixture and every setting', () => {
  const errs = []; checkSim(X, errs); assert.deepEqual(errs, []);
});

test('the Beer-Lambert worked problem of the notes: 0.80 units/mL', () => {
  // ε 9000, 50 µL in a 2.0 mL reaction, absorbance up 0.18 a minute
  near(0.18 / 9000 * 1000 * 2.0 / (50 / 1000), 0.80, 1e-9);
  const p = { type: 'units', key: 0.8, tol: 0.02, slips: [], label: 'Units/mL' };
  assert.ok(X.check(p, '0.80').ok); assert.ok(!X.check(p, '0.08').ok);
});

test('the size-exclusion and gel worked problems of the notes come out right', () => {
  near(X.gelMass(60, [[150, 52], [15, 72]]), 60, 1.5, 'size exclusion: about 60 kDa');
  near(X.gelMass(33, [[66, 21], [22, 45]]), 38, 0.8, 'SDS gel: about 38 kDa');
  near(X.gelMm(38.1, [[66, 21], [22, 45]]), 33, 0.6);
  // and the two are inverses
  for (const k of [12, 25, 48, 97]) near(X.gelMass(X.gelMm(k, [[100, 10], [10, 60]]), [[100, 10], [10, 60]]), k, 1e-9, String(k));
});

test('a column never hands back more than it was given, and the enzyme\u2019s units follow its protein', () => {
  const r = M.rng(7);
  for (let i = 0; i < 200; i++) {
    const mix = r.pick(X.MIXES), sv = r.pick(['as', 'iex', 'sec', 'aff']);
    const step = Object.assign({}, X.stepOf(sv), sv === 'iex' ? { resin: r.pick(['cation', 'anion']), pH: r.int(8, 20) / 2 } : {});
    let st = X.start(mix.id);
    for (let k = 0; k < 3; k++) {
      const before = Object.assign({}, st.mg), sl = X.slices(st, step), lo = r.int(0, N - 2), hi = r.int(lo, N - 1);
      st = X.after(st, step, lo, hi);
      for (const id of Object.keys(st.mg)) assert.ok(st.mg[id] <= before[id] + 1e-9, `${id} grew`);
      near(st.units, 2400 * st.mg[mix.target] / mix.mg[mix.target], 1e-7, 'units follow the enzyme');
      assert.ok(st.units <= 2400 + 1e-9);
      const tb = X.table(st), mine = tableOf([{ mg: 800, units: 2400 }].concat(st.rows.map(x => ({ mg: x.mg, units: x.units }))));
      for (let j = 0; j < mine.length; j++) for (const kk of ['sa', 'keep', 'fold']) near(tb[j][kk], mine[j][kk], 1e-9, kk);
    }
  }
});

test('the picture and the words agree: an exchanger holds what its beads attract, and widening never loses enzyme', () => {
  for (const mix of X.MIXES) for (const resin of ['cation', 'anion']) for (let pH = 4; pH <= 10; pH += 0.5) {
    const step = Object.assign({}, X.stepOf('iex'), { resin, pH }), st = X.start(mix.id), sl = X.slices(st, step);
    for (const id of Object.keys(st.mg)) {
      const p = X.PROT[id], pos = p.pI > pH;
      if (Math.abs(p.pI - pH) >= 0.4) assert.equal(sl.bound[id], pos === (resin === 'cation'), `${id} at pH ${pH} on a ${resin} exchanger`);
      else assert.equal(sl.bound[id], false, `${id} sits at its pI`);
    }
    // wider always keeps at least as much enzyme, and the cause line never says something the numbers do not
    let last = -1;
    for (let hi = 6; hi < N; hi++) { const got = X.pool(sl, 6, hi)[mix.target]; assert.ok(got >= last - 1e-12); last = got; }
    const c = X.cause(st, step, sl, 5, 12).map(x => x.t).join(' / ');
    assert.doesNotMatch(c, /NaN|undefined|Infinity/);
  }
});

test('typed answers are read forgivingly', () => {
  for (const [s, v] of [['12.5', 12.5], [' 12,5 ', 12.5], ['x12.5', 12.5], ['12.5 kDa', 12.5], ['63%', 63], ['0.80 units/mg', 0.8], ['2.4e3', 2400]]) near(X.readNum(s), v, 1e-9, s);
  assert.equal(X.readNum(' '), null);
  for (const s of ['abc', '1/2', '7.2.5']) assert.ok(Number.isNaN(X.readNum(s)), s);
});

test('every protein is a real one with a published mass and pI, and the sources are named', () => {
  assert.match(X.SRC, /Cytiva|Bio-Rad/);
  for (const id of Object.keys(X.PROT)) {
    const p = X.PROT[id];
    assert.ok(p.kDa > 5 && p.kDa < 200, id); assert.ok(p.native >= p.kDa - 1e-9, id); assert.ok(p.pI > 3 && p.pI < 13, id);
    assert.ok(p.name && p.from, id);
  }
  // a few values against the standards they are sold as
  near(X.PROT.lyz.pI, 11.35, 0.001); near(X.PROT.bsa.kDa, 66.4, 0.1); near(X.PROT.ova.pI, 4.6, 0.01);
  near(X.PROT.cyc.kDa, 12.4, 0.1); near(X.PROT.bga.native, 465, 1); near(X.PROT.adh.native, 141, 1);
  // "?" on the page says which numbers are chosen for the tool
  const js = read('assets/tools/purification-lab.js');
  assert.match(js, /chosen for the tool, not taken from a source/);
  assert.match(js, /saturation at which each protein falls out of solution/);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f, why) => { let hit = false;
    for (let i = 1; i <= 40 && !hit; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t)), e = []; if (f(p) === false) continue; recheck(p, 'planted', e); hit = e.length > 0; }
    assert.ok(hit, why || t); };
  for (const t of ['table', 'units', 'sec', 'plan']) bad(t, p => { if (p.options) return false; p.key += 3 * p.tol + 1; });
  bad('gel', p => { if (!p.key) return false; p.key += 3 * p.tol + 1; });
  for (const t of ['read', 'beads']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; });
  bad('pool', p => { p.want = 0.999; });
  bad('pool', p => { p.key = [0, N - 1]; });
  bad('table', p => { p.solution = ['one line']; });
});

test('the problems vary, and every answer comes up', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['table', 250], ['units', 250], ['read', 250], ['beads', 200], ['sec', 250], ['gel', 250], ['pool', 80], ['plan', 140]]) {
    const s = new Set(all(t).map(p => p.text + JSON.stringify([p.options || null, p.key, p.body || null])));
    assert.ok(s.size >= least, `${t}: ${s.size}`);
  }
  const n = {}; for (const p of all('read')) n[p.answer] = (n[p.answer] || 0) + 1;
  assert.equal(Object.keys(n).length, 5, JSON.stringify(n));
  assert.ok(Math.min(...Object.values(n)) >= 25, JSON.stringify(n));
  const g = {}; for (const p of all('gel')) g[p.ask] = (g[p.ask] || 0) + 1;
  assert.ok(Math.min(g.mass, g.build) >= 80, JSON.stringify(g));
  const k = {}; for (const p of all('pool')) k[p.sv] = (k[p.sv] || 0) + 1;
  assert.ok(Object.keys(k).length >= 3, JSON.stringify(k));
  const c = {}; for (const p of all('table')) c[p.col] = (c[p.col] || 0) + 1;
  assert.ok(Math.min(c.sa, c.keep, c.fold) >= 40, JSON.stringify(c));
});

test('the page script parses, and the tool is registered on its topic as Premium', () => {
  assert.doesNotThrow(() => new Function(read('assets/tools/purification-lab.js')));
  const t = JSON.parse(read('data/pages.json')).tools.find(x => x.slug === 'purification-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
