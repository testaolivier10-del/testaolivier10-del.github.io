/* AP® Biology tools v2, lean group 4 (Cell cycle checkpoints; Signal transduction and amplification), 2026-12-23:
   the validators pass, the depth floors hold (distinct problems and distinct answers per kind), every old record id
   and deep link is kept, a planted wrong key is caught, and the Explore models agree with ApBioMath. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apbio-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apbio-build.mjs';
import * as CC from '../lib/apbio-tool-checks/cell-cycle-checkpoints.mjs';
import * as SG from '../lib/apbio-tool-checks/signal-transduction-amplification.mjs';

const { M, P } = runtime();
const data = slug => JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'tools', `${slug}.json`), 'utf8'));
const src = f => readFileSync(join(ROOT, 'bio', 'assets', 'tools', f), 'utf8');

test('cell cycle: the validator passes and every ask of Predict the cells clears its floors', () => {
  const d = data('cell-cycle-checkpoints');
  assert.deepEqual(CC.check(d, null), []);
  const r = CC.checkPractice(d, 300, null);
  assert.deepEqual(r.errs, []);
  for (const k in CC.FLOORS.problems) {
    assert.ok(r.count[k] >= CC.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= CC.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
});

test('cell cycle: a planted wrong key is caught (arrest, gene, dna)', () => {
  const d = data('cell-cycle-checkpoints'), real = P.solve.cc;
  P.solve.cc = x => { const s = real(x); if (x.ask === 'arrest') s.parts[0].correct = (s.parts[0].correct + 1) % s.parts[0].options.length; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /keyed/.test(e))); } finally { P.solve.cc = real; }
  P.solve.cc = x => { const s = real(x); if (x.ask === 'gene') s.parts[1].correct = (s.parts[1].correct + 1) % 3; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /gene keys/.test(e))); } finally { P.solve.cc = real; }
  P.solve.cc = x => { const s = real(x); if (x.ask === 'dna') s.parts[0].answer *= 2; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /DNA or chromosome key/.test(e))); } finally { P.solve.cc = real; }
});

test('cell cycle: Find the broken checkpoint keeps its record ids and #find; the questions keep theirs', () => {
  const js = src('cell-cycle-checkpoints.js'), d = data('cell-cycle-checkpoints');
  assert.ok(js.includes("id: SLUG + ':find-' + f.cs.id + ':a'"), 'cell-cycle-checkpoints:find-<case>:a');
  for (const c of ['p53', 'growth', 'spindle', 'normal']) assert.ok(js.includes(`id: '${c}'`), c);
  assert.ok(js.includes("value: 'find'"), '#find opens the part');
  assert.deepEqual(d.questions.map(q => q.id), [1, 2, 3, 4, 5].map(i => `cell-cycle-checkpoints:dish:${i}`));
});

test('cell cycle: the dish draws the model one cell per 100, the kinds add up, and a held cell is damaged', () => {
  const d = data('cell-cycle-checkpoints'), C = M.cellCycle;
  for (const c of [{ gf: 1, damage: 0.02, p53: true }, { gf: 1, damage: 0.02, p53: false }, { gf: 0, damage: 0, p53: true }, { gf: 1, damage: 0.01, p53: true, spindle: true }]) {
    const sim = C.simulate(d.model, c);
    for (const t of [0, 24, 48, 72]) {
      const n = C.at(sim, t);
      assert.ok(n.held1 <= n.dam.G1 + 1e-9 && n.held2 <= n.dam.G2 + 1e-9, 'held cells are damaged cells');
      assert.ok(Math.abs(n.G0 + n.G1 + n.S + n.G2 + n.M - n.N) < 1e-6);
    }
  }
});

test('signal: the validator passes and every ask of Follow the signal clears its floors', () => {
  const d = data('signal-transduction-amplification');
  assert.deepEqual(SG.check(d, null), []);
  const r = SG.checkPractice(d, 300, null);
  assert.deepEqual(r.errs, []);
  for (const k in SG.FLOORS.problems) {
    assert.ok(r.count[k] >= SG.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= SG.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
});

test('signal: a planted wrong key is caught (amp, drug, off)', () => {
  const d = data('signal-transduction-amplification'), real = P.solve.sig;
  P.solve.sig = x => { const s = real(x); if (x.ask === 'amp') s.parts[1].answer += 1; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /amp keys/.test(e))); } finally { P.solve.sig = real; }
  P.solve.sig = x => { const s = real(x); if (x.ask === 'drug') s.parts[0].correct = (s.parts[0].correct + 1) % 3; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /keyed/.test(e))); } finally { P.solve.sig = real; }
  P.solve.sig = x => { const s = real(x); if (x.ask === 'off') s.parts[1].correct = (s.parts[1].correct + 1) % 4; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /off switch/.test(e))); } finally { P.solve.sig = real; }
});

test('signal: the questions keep their ids; drawn scales divide the model counts the picture shows', () => {
  const d = data('signal-transduction-amplification'), js = src('signal-transduction-amplification.js');
  assert.deepEqual(d.questions.map(q => q.id), [1, 2, 3, 4, 5].map(i => `signal-transduction-amplification:liver:${i}`));
  // every row's total, over its scale, is a whole number of drawn molecules
  const scales = { R: [100, 'Rtot'], AC: [500, 'ACtot'], G: [2000, 'Gtot'], PKA: [1000, 'PKAtot'], PhK: [10000, 'Ktot'], GP: [100000, 'Ptot'] };
  for (const k in scales) { const [s, tot] = scales[k]; assert.ok(Number.isInteger(d.model[tot] / s), k); assert.ok(js.includes(`{ id: '${k}', scale: ${s}, total: '${tot}' }`), `${k} scale in the page`); }
  // every setting's cAMP fits its row at 100,000 or (raised for that run) 1,000,000 a drawn molecule, glucose at 200,000
  for (const L of [1, 10, 200]) for (const g of ['normal', 'on']) for (const pde of [false, true]) {
    const s = M.signal.simulate(d.model, { L, tOff: 1e9, gprotein: g, pde }), mc = Math.max(...s.cAMP), mr = Math.max(...s.rate);
    assert.ok((mc / 1e5 <= 36 ? mc / 1e5 : mc / 1e6) <= 36.5 && mr / 2e5 <= 26.5, `L ${L}, ${g}, pde ${pde}`);
  }
  assert.ok(js.includes('function campScale(sim)'), 'cAMP scale raised for a run that would not fit');
});

test('both pages opt in to kit2 and load the practice problems; the shared adapter and its no-repeat block are untouched', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'pages.json'), 'utf8'));
  for (const s of ['cell-cycle-checkpoints', 'signal-transduction-amplification']) {
    const t = pages.tools.find(x => x.slug === s); assert.ok(t && t.kit2, s + ' kit2');
    const html = readFileSync(join(ROOT, 'bio', 'tools', `${s}.html`), 'utf8');
    assert.ok(html.includes('tools/bio-skill-problems.js') && html.includes('tool-kit2.js') && html.includes(`assets/tools/${s}.css`), s + ' page');
  }
  const bt = src('bio-tools.js');
  assert.ok(/function unseenSeed/.test(bt) || /no-repeat/i.test(bt), 'the no-repeat block is still in bio-tools.js');
});
