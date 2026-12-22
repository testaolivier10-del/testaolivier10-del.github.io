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
  const d = data('hardy-weinberg-drift');
  d.practice.contexts.find(c => c.ask === 'force').scenes[0].what = 1;
  assert.ok(HW.check(d, null).some(e => /force and what it changes/.test(e)));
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
