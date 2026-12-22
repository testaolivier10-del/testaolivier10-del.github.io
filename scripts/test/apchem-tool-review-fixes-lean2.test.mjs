/* AP® Chemistry lean group 2, the four must fixes of docs/tools-v2-reviews/chem-lean2-review-2026-12-22.md, as tests
   that read the same code and data the pages run:
   1. Predict the shift: the live beaker's particle counts give a Q within 10% of the Q printed beside them at every
      state shown (ApChemMath.eqk.beakerCounts), with at most 40 particles a state; "One particle ≈ x M" only then, and
      "not to scale" otherwise.
   2. Explore, Shift: the cause line's direction follows the drawing (ApChemMath.eqk.drawTarget and shiftWord): over
      many simulated shifts the words never reverse within one change, and end at the nearest whole molecule.
   3. ICE tables: N₂O₄'s small K range is the gas-phase range of the Explore model (Kc 0.0014 to 0.0035), ids kept.
   4. Predict the shift, named temperature: the K printed is Q of the printed mixture, so "Q = K" and "Q is still"
      quote one number. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apchem-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apchem-build.mjs';

const { M } = runtime();
const E = M.eqk;
const data = slug => JSON.parse(readFileSync(join(ROOT, 'chem', 'data', 'tools', `${slug}.json`), 'utf8'));
const page = slug => readFileSync(join(ROOT, 'chem', 'assets', 'tools', `${slug}.js`), 'utf8');
const EK = data('equilibrium-kinetics'), RX = Object.fromEntries(EK.reactions.map(r => [r.id, r]));
const SHIFT = EK.contexts.filter(c => c.types[0] === 'shift');
const gas = s => s.phase !== 's' && s.phase !== 'l';

/* The states the drill's beaker shows, and the Q printed with each (as equilibrium-kinetics.js builds them). */
function shownStates(f) {
  const st = [{ c: f.c0, Q: f.K }, { c: f.c2, Q: f.q2 }];
  if (f.newEq && f.what !== 2) st.push({ c: f.newEq, Q: f.what === 0 ? f.K2 : f.K });
  return st;
}

test('must fix 1: the beaker counts agree with the printed Q at every state (10%), or the beaker is not to scale', () => {
  let drawn = 0, total = 0;
  for (const c of SHIFT) {
    for (let s = 1; s <= 60; s++) {
      const p = E.generate(M.rng(s * 31 + 7), c, RX[c.reaction]), f = p.fig, st = shownStates(f);
      const b = E.beakerCounts(f.species, st, 40, 0.1);
      total++;
      if (!b) continue;
      drawn++;
      // the page's own rule for a count: max(1, round(c / per)) for each gas present
      st.forEach((x, k) => {
        const n = f.species.map((sp, i) => (gas(sp) ? Math.max(x.c[i] > 0 ? 1 : 0, Math.round(x.c[i] / b.per)) : 0));
        assert.deepEqual(n, b.counts[k], `${c.id} seed ${s}: the counts the page draws`);
        assert.ok(n.reduce((a, v) => a + v, 0) <= 40, `${c.id} seed ${s}: at most 40 particles`);
        const q = M.Q(f.species, n.map(v => v * b.per));
        assert.ok(Math.abs(q / x.Q - 1) <= 0.1 + 1e-12, `${c.id} seed ${s} state ${k}: Q from the counts ${q} vs printed ${x.Q}`);
      });
    }
  }
  // most problems are drawn to scale (N₂ + O₂ ⇌ 2NO, K near 0.002, cannot be drawn with 40 particles)
  assert.ok(drawn / total > 0.7, `${drawn} of ${total} drawn to scale`);
});

test('must fix 1: the review cases (HI, NO) never show counts that contradict the printed Q', () => {
  // HI at 680 K drawn 1, 1, 9 printed "Q 57 = K 57" (counts give 81); now any HI scale is within 10%
  const b = E.beakerCounts(RX.hi.species, [{ c: [0.0213, 0.0213, 0.161], Q: 57.1 }], 40, 0.1);
  assert.ok(b);
  const q = M.Q(RX.hi.species, b.counts[0].map(v => v * b.per));
  assert.ok(Math.abs(q / 57.1 - 1) <= 0.1);
  // K far from 1 with a few particles: no scale, so the page captions it "not to scale"
  assert.equal(E.beakerCounts(RX.no.species, [{ c: [0.1, 0.1, 0.0042], Q: 0.0018 }], 40, 0.1), null);
});

test('must fix 1: the page states a molar scale only when the counts are to scale', () => {
  const src = page('equilibrium-kinetics');
  assert.match(src, /E\.beakerCounts\(f\.species, shownS, BK_MAX, 0\.1\)/);
  assert.match(src, /toScale \? 'One particle ≈ '/);
  assert.match(src, /F\.toScale \? 'One particle ≈ '/);
  assert.match(src, /'The mixture, not to scale'/);
  assert.doesNotMatch(src, /per = mx \/ 9;\s*\n\s*var cnt/, 'the old fixed scale is gone');
});

/* Must fix 2: a shift drawn the way Explore draws it. X approaches the exact extent xe (never past it); the drawing
   follows drawTarget one whole reaction at a time, each reaction taking a few frames; the cause line says
   shiftWord(drawn, ne). */
function simulate(xe, ne, rate) {
  let X = 0, k = 0, busy = 0, dir = 0;
  const words = [];
  for (let t = 0; t < 4000; t++) {
    X += (xe - X) * rate;
    if (Math.abs(xe - X) < 1e-9) X = xe;
    if (busy > 0) { busy--; if (busy === 3) k += dir; }   // the product counts halfway through the event
    if (!busy) { const target = E.drawTarget(X, xe, ne); if (target !== k) { dir = target > k ? 1 : -1; busy = 6; } }
    words.push(E.shiftWord(k, ne));
  }
  return { words, k };
}
test('must fix 2: the cause line never names a direction the drawing is not moving in', () => {
  let runs = 0;
  for (let xe = -6.95; xe <= 6.95; xe += 0.05) {
    for (const ne of new Set([Math.floor(xe), Math.ceil(xe)])) {
      for (const rate of [0.004, 0.02, 0.1]) {
        const { words, k } = simulate(xe, ne, rate);
        runs++;
        assert.equal(k, ne, `xe ${xe.toFixed(2)} ne ${ne}: the drawing ends at the nearest step`);
        assert.equal(words[words.length - 1], 'at');
        const dirs = words.filter(w => w !== 'at');
        assert.ok(new Set(dirs).size <= 1, `xe ${xe.toFixed(2)} ne ${ne}: the direction reversed (${[...new Set(dirs)]})`);
        const firstAt = words.indexOf('at');
        if (firstAt >= 0) assert.ok(words.slice(firstAt).every(w => w === 'at'), `xe ${xe.toFixed(2)} ne ${ne}: a direction after "at"`);
        if (dirs.length) assert.equal(dirs[0], ne > 0 ? 'f' : 'r');
      }
    }
  }
  assert.ok(runs > 500);
});
test('must fix 2: the page takes its direction words from the drawing, not from a frame where an event is mid flight', () => {
  const src = page('equilibrium-kinetics');
  assert.match(src, /E\.shiftWord\(k, ne\)/);
  assert.match(src, /E\.drawTarget\(/);
  assert.doesNotMatch(src, /at: k === ne && !EV\.length/);
  // while the piston glides, a way is named only when the drawn Q and the final way agree
  assert.match(src, /w = wq === w \? wq : 'wait'/);
  // a valve press that moves Q by less than one molecule says the way and "less than 1 molecule"
  assert.match(src, /by less than 1 molecule/);
});

test('must fix 3: the ICE drill\'s N₂O₄ small K is the gas-phase range (Kc 0.0014 to 0.0035), ids and kinds kept', () => {
  const ice = data('ice-table-drills'), c = ice.contexts.find(x => x.id === 'dinitrogen-tetroxide');
  assert.deepEqual(c.Ksmall, [-2.85, -2.45]);
  assert.deepEqual(c.types, ['findK', 'smallx']);
  // within the Explore model's K (280 K and up), which is above N₂O₄'s freezing point
  assert.ok(10 ** c.Ksmall[0] >= E.Kc(RX.n2o4, 279) && 10 ** c.Ksmall[1] <= E.Kc(RX.n2o4, 300));
  let n = 0;
  for (let s = 1; s <= 300; s++) {
    const p = M.ice.generate(M.rng(s), c, 'smallx');
    if (!p) continue;
    const K = p.K != null ? p.K : p.Kc;
    if (K != null) assert.ok(K >= 10 ** -2.86 && K <= 10 ** -1.89, `seed ${s}: K ${K}`);
    n++;
  }
  assert.ok(n > 200);
});

test('must fix 4: at a named temperature the printed K is Q of the printed mixture, and the solution quotes one number', () => {
  for (const c of SHIFT.filter(x => x.namedT)) {
    for (let s = 1; s <= 300; s++) {
      const p = E.generate(M.rng(s), c, RX[c.reaction]), sp = RX[c.reaction].species;
      const q0 = M.Q(sp, p.c0);
      assert.ok(Math.abs(p.K / q0 - 1) < 1e-12, `${c.id} seed ${s}: K ${p.K} vs Q ${q0}`);
      const Ks = M.fmt(p.K, 3);
      assert.ok(p.text.includes('= ' + Ks + ')'), `${c.id} seed ${s}: the text states K = ${Ks}`);
      assert.ok(p.solution[0].includes('= ' + Ks), `${c.id} seed ${s}: "Before: Q = K = ${Ks}"`);
      if (p.what === 0) assert.ok(p.solution[1].includes('Q is still ' + Ks), `${c.id} seed ${s}: ${p.solution[1]}`);
      if (p.what === 2) assert.ok(!/still/.test(p.solution[1]) || p.solution[1].includes(Ks));
    }
  }
});

test('depth: inert gas at constant pressure and the Δn = 0 stresses have real range', () => {
  const finals = (c, n) => {
    const m = new Map();
    for (let s = 1; s <= n; s++) {
      const p = E.generate(M.rng(s * 13 + 1), c, RX[c.reaction]);
      const fin = p.steps.map(x => (x.cell ? M.fmt(x.cell.answer, 3) : x.options[x.correct])).join('|');
      if (!m.has(p.stress)) m.set(p.stress, new Set());
      m.get(p.stress).add(fin);
    }
    return m;
  };
  for (const c of SHIFT) {
    assert.ok(c.stresses.includes('inertP'), `${c.id} offers argon at constant pressure`);
    const m = finals(c, 600);
    // argon at constant pressure always asks for Q right after, with many different answers
    assert.ok(m.get('inertP').size >= 20, `${c.id}: inertP has ${m.get('inertP').size} answer sets`);
    // the share of problems whose answers are a fixed menu of choices (catalyst, argon at constant volume, solids,
    // and heat or cool without a named temperature) stays at or under half (it was about 60% for HI, NO and WGS)
    let fixed = 0, all = 0;
    for (let s = 1; s <= 600; s++) { const p = E.generate(M.rng(s * 13 + 1), c, RX[c.reaction]); all++; if (!p.steps.some(x => x.cell)) fixed++; }
    assert.ok(fixed / all <= (['hi', 'no', 'wgs'].includes(c.reaction) ? 0.35 : 0.5), `${c.id}: ${fixed} of ${all} have only choice answers`);
    if (['hi', 'no', 'wgs'].includes(c.reaction)) {
      for (const st of ['heatCompress', 'coolExpand', 'compress', 'expand']) assert.ok(m.get(st).size >= 15, `${c.id} ${st}: ${m.get(st).size} answer sets`);
    }
    // Q ÷ K at three figures: H₂ + I₂ heated gives 1.01 to 1.06 (ΔH° is small), so its floor is lower
    if (c.namedT) for (const st of ['heat', 'cool']) assert.ok(m.get(st).size >= (c.reaction === 'hi' && st === 'heat' ? 5 : 25), `${c.id} ${st}: ${m.get(st).size} answer sets (Q ÷ K)`);
  }
});
