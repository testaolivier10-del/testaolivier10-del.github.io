/* AP® Biology tools v2, lean group 3 (Graph builder; Hardy-Weinberg and the forces of evolution), 2026-12-22:
   the validators pass, the depth floors hold (distinct problems and distinct answers per kind), every old record id and
   deep link is kept, and a planted wrong key is caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apbio-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apbio-build.mjs';
import * as GB from '../lib/apbio-tool-checks/graph-builder.mjs';
import * as HW from '../lib/apbio-tool-checks/hardy-weinberg-drift.mjs';

const { M, P } = runtime();
const data = slug => JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'tools', `${slug}.json`), 'utf8'));
const src = f => readFileSync(join(ROOT, 'bio', 'assets', 'tools', f), 'utf8');

test('graph builder: the validator passes and every kind clears its floors', () => {
  const d = data('graph-builder');
  assert.deepEqual(GB.check(d, null), []);
  const tb = GB.checkTemplates(d, 200, null), gt = GB.checkGtype(d, 300, null);
  for (const k of ['line', 'bar', 'scatter']) {
    assert.ok(tb.count[k] >= GB.FLOORS.tables.problems[k] && tb.answers[k] >= GB.FLOORS.tables.answers[k], `tables ${k}`);
    assert.ok(gt.count[k] >= GB.FLOORS.gtype.problems[k] && gt.answers[k] >= GB.FLOORS.gtype.answers[k], `Which graph? ${k}`);
  }
});

test('graph builder: the six authored data sets and their record ids are kept; old links open Plot the data', () => {
  const d = data('graph-builder');
  assert.deepEqual(d.datasets.map(x => x.id), ['catalase-temperature', 'potato-sucrose', 'fertilizer', 'seed-mass', 'agar-cubes', 'yeast-sugars']);
  const js = src('graph-builder.js');
  assert.ok(js.includes("id: SLUG + ':' + dset.id + ':' + key"), 'graph-builder:<data set>:<criterion>');
  for (const k of ['type', 'justify', 'axes', 'labels', 'scale', 'points', 'error-bars']) assert.ok(js.includes("add('" + k + "'"), k);
  assert.ok(/#plot-/.test(js), 'an old #<data set> link becomes #plot-<data set>');
});

test('graph builder: a planted wrong Which graph? key and a bad template scale are caught', () => {
  const d = data('graph-builder'), real = P.solve.gtype;
  // a solver that keys every graph as a line graph
  P.solve.gtype = x => { const s = real(x); s.parts[1].correct = 0; return s; };
  try { assert.ok(GB.check(d, null).some(e => /graph key/.test(e))); } finally { P.solve.gtype = real; }
  const d2 = data('graph-builder');
  d2.templates.find(t => t.id === 'fertilizers').type = 'line';
  assert.ok(GB.check(d2, null).length > 0);
});

test('graph builder: a generated table has a full-credit scale the page grades as full credit', () => {
  const d = data('graph-builder');
  for (const t of d.templates) for (let s = 1; s <= 20; s++) {
    const ds = P.graphData(M.rng(s * 31 + 5), t), yi = 1;
    const ys = ds.rows.map(r => r[yi]), all = ys.concat(ds.err ? ys.map((v, k) => v + ds.err[k]).concat(ys.map((v, k) => v - ds.err[k])) : []);
    assert.ok(M.graph.checkScale(ds.scale.y, all, { bar: ds.type === 'bar' }).every(x => x.ok), t.id);
  }
});

test('forces of evolution: the validator passes and Predict the population clears its floors', () => {
  const d = data('hardy-weinberg-drift');
  assert.deepEqual(HW.check(d, null), []);
  const r = HW.checkPractice(d, 300, null);
  for (const k in HW.FLOORS.problems) {
    assert.ok(r.count[k] >= HW.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= HW.FLOORS.answers[k], `${k}: ${r.answers[k]} answers`);
  }
});

test('forces of evolution: a planted wrong force key is caught', () => {
  const d = data('hardy-weinberg-drift'), real = P.solve.hwd;
  // a solver that keys the second part of Which force one option off
  P.solve.hwd = x => { const s = real(x); if (x.ask === 'force') s.parts[1].correct = (s.parts[1].correct + 1) % s.parts[1].options.length; return s; };
  try { assert.ok(HW.check(d, null).some(e => /force and what it changes/.test(e))); } finally { P.solve.hwd = real; }
});

test('forces of evolution: Guess N, the questions and their ids are kept', () => {
  const js = src('hardy-weinberg-drift.js'), d = data('hardy-weinberg-drift');
  assert.ok(js.includes("SLUG + ':guess-n' + N + ':a'"));
  assert.ok(/value: 'guess'/.test(js), '#guess opens Guess N');
  assert.deepEqual(d.questions.map(q => q.id), ['hardy-weinberg-drift:drift:1', 'hardy-weinberg-drift:flow:2', 'hardy-weinberg-drift:sel:3', 'hardy-weinberg-drift:hwe:4', 'hardy-weinberg-drift:hwe:5']);
});

test('forces of evolution: selection practice matches the model one generation on', () => {
  const d = data('hardy-weinberg-drift'), c = d.practice.contexts.find(x => x.ask === 'sel');
  for (let s = 1; s <= 50; s++) {
    const x = P.generate.hwd(M.rng(s), c), sol = P.solve.hwd(x);
    const run = M.popgen.simulate({ p0: x.p, N: 0, gens: 1, reps: 1, seed: 1, w: x.wv, u: 0, v: 0, m: 0, pm: 0.5, F: 0, event: null }).reps[0];
    assert.ok(Math.abs(1 - run.p[1] - sol.parts[0].answer) < 0.0006, 'q′ as the simulator computes it');
  }
});

/* ---- review fixes 2026-12-22 (docs/tools-v2-reviews/bio-lean3-review-2026-12-22.md): one test per must fix ---- */

test('must fix 1: no error bar goes below what the quantity can be; a reading of 0 has none; the scale starts at 0', () => {
  const d = data('graph-builder');
  for (const t of d.templates) {
    if (!t.err) continue;
    const lo = t.floor ?? (t.type === 'bar' ? 0 : null), hi = t.ceil ?? null;
    for (let s = 1; s <= 200; s++) {
      const ds = P.graphData(M.rng(s * 131 + 7), t), ys = ds.rows.map(r => r[1]);
      ys.forEach((y, k) => {
        const e = ds.err[k];
        assert.ok(e >= 0, `${t.id}: a negative error`);
        if (lo != null) assert.ok(y - e >= lo - 1e-9, `${t.id}: ${y} ± ${e} goes below ${lo}`);
        if (hi != null) assert.ok(y + e <= hi + 1e-9, `${t.id}: ${y} ± ${e} goes above ${hi}`);
        if (lo != null && Math.abs(y - lo) < 1e-9) assert.equal(e, 0, `${t.id}: a reading at ${lo} has no spread`);
      });
      if (lo != null && t.type !== 'bar') assert.ok(ds.scale.y.min >= lo - 1e-9, `${t.id}: the reference y-scale starts at ${ds.scale.y.min}`);
    }
  }
  // the review's three cases: a student's y-axis from 0, with the reference maximum and interval, is full credit
  for (const id of ['yeast-time', 'substrate-rate', 'bacteria-time']) {
    const t = d.templates.find(x => x.id === id);
    for (let s = 1; s <= 200; s++) {
      const ds = P.graphData(M.rng(s * 977 + 3), t), ys = ds.rows.map(r => r[1]);
      const all = ys.concat(ys.map((v, k) => v + ds.err[k]), ys.map((v, k) => v - ds.err[k]));
      assert.ok(Math.min(...all) >= 0, `${id}: a low end below 0`);
      assert.equal(ds.scale.y.min, 0, `${id}: the reference y-scale starts at 0`);
      assert.ok(M.graph.checkScale({ min: 0, max: ds.scale.y.max, interval: ds.scale.y.interval }, all, {}).every(x => x.ok), `${id}: an axis from 0 fails`);
    }
  }
  // the page grades a missing error bar as right where the table gives ±0
  assert.ok(src('graph-builder.js').includes("qe = q.e == null && e === 0 ? 0 : q.e"));
});

test('must fixes 2 and 3: Which graph? keys the predictor on the x-axis, and every scatter context says which predicts which', () => {
  const d = data('graph-builder'), C = Object.fromEntries(d.practice.contexts.map(c => [c.id, c]));
  const keyOf = id => { const x = P.generate.gtype(M.rng(5), C[id]), s = P.solve.gtype(x); return s.parts[0].options[s.parts[0].correct].toLowerCase(); };
  assert.equal(keyOf('gt-nests'), "the female's body mass");
  assert.match(C['gt-nests'].text, /heavier females lay more eggs/);
  assert.equal(keyOf('gt-students'), 'arm span');
  assert.match(C['gt-students'].text, /arm span can be used to predict height/);
  // the scan of all 31: a scatter context has no set variable, so its text must name its purpose
  for (const c of d.practice.contexts) if (c.type === 'scatter' && c.id !== 'gt-seed') assert.match(c.text, /to see (whether|how)/, `${c.id}: no purpose decides the x-axis`);
  assert.equal(d.practice.contexts.length, 31);
});

test('should fixes 1 and 2: the reason is dealt in its own order, and scatter for a line context is not called simply wrong', () => {
  const d = data('graph-builder'), c = d.practice.contexts.find(x => x.type === 'line'), places = new Set();
  for (let s = 1; s <= 60; s++) {
    const x = P.generate.gtype(M.rng(s), c), sol = P.solve.gtype(x), pw = sol.parts[2];
    places.add(pw.correct);
    assert.equal(pw.options[pw.correct], d.justifications[0]);
    const sc = sol.parts[1].slips.find(z => z.value === 2);
    assert.ok(sc && /Accepted by many rubrics/.test(sc.why) && sc.mark === 'Not the best');
  }
  assert.equal(places.size, 4);
});

test('must fix 4: gene flow draws only clear cases (no "nothing changed", no linear method graded right)', () => {
  const d = data('hardy-weinberg-drift'), c = d.practice.contexts.find(x => x.ask === 'flow');
  for (let s = 1; s <= 2000; s++) {
    const x = P.generate.hwd(M.rng(s), c), [a, b] = P.solve.hwd(x).parts, lin = x.p + x.t * (a.answer - x.p);
    assert.ok(Math.abs(a.answer - x.p) > 2 * a.tol, `draw ${s}: p′ ${a.answer} too close to p ${x.p}`);
    assert.ok(Math.abs(b.answer - lin) > 2 * b.tol, `draw ${s}: the linear ${lin} too close to ${b.answer}`);
    assert.ok(!/mainland/.test(b.hint) || x.source === 'mainland', `draw ${s}: the hint names the mainland for the ${x.source}`);
  }
});

test('must fix 5: F is the chance two copies are identical by descent, never a share of matings', () => {
  const js = src('hardy-weinberg-drift.js'), d = data('hardy-weinberg-drift'), bp = src('bio-skill-problems.js');
  for (const bad of [/share of matings/i, /matings related/i, /percent of matings/i]) {
    assert.ok(!bad.test(js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), `page: ${bad}`);
    assert.ok(!bad.test(bp), `problems: ${bad}`);
  }
  assert.ok(/Inbreeding \(F\)/.test(js), 'the control is named Inbreeding (F)');
  assert.ok(!/class="hd2-rel"/.test(js), 'no related pairs are drawn');
  assert.equal(d.explore.tabs.mate, 'Inbreeding (F)');
  assert.match(d.howItWorks, /identical by descent/);
  assert.ok(!/F, the share of matings/.test(d.howItWorks));
  const c = d.practice.contexts.find(x => x.ask === 'mate'), x = P.generate.hwd(M.rng(3), c), sol = P.solve.hwd(x);
  assert.match(x.text, /identical by descent/);
  assert.ok(sol.parts[0].slips.some(z => /Multiply 2pq by \(1 − F\)/.test(z.why)));
  assert.match(x.text, /Beyond the AP® exam/);
});

test('should fix 5: Which force asks its own second question, the scene never states it, and the answer moves', () => {
  const d = data('hardy-weinberg-drift'), c = d.practice.contexts.find(x => x.ask === 'force');
  assert.ok(c.scenes.length >= 18);
  const byForce = {};
  for (const sc of c.scenes) (byForce[sc.force] = byForce[sc.force] || new Set()).add(sc.what.q);
  for (const f of P.HWD_FORCE) assert.ok(byForce[f] && byForce[f].size >= 3, `${f}: fewer than 3 different second questions`);
  for (const sc of c.scenes) assert.ok(!/allele frequencies have not changed|stays the same/.test(sc.text), `${sc.id} states its answer`);
});
