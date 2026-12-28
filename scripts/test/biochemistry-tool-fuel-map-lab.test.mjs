/* Fuel Map Lab: its model (biochemistry/assets/tools/math/fuel-map-lab.js) against separate code written from the
   Chapter 18 notes, against the papers the tool cites, and against its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, budget, someBodies, seedOf, windowShare, glyAgain } from '../lib/biochemistry-tool-checks/fuel-map-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, model: X } = runtime('fuel-map-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'biochemistry', 'data', 'tools', 'fuel-map-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const at = (t, work, ...off) => { const st = X.fresh(); st.t = t; if (work) st.work = work; off.forEach(k => { st.off[k] = true; }); return X.at(st); };

test('the numbers the sources measured', () => {
  // Owen 1969 (PMID 5773093): about 86 g of glucose a day at 5 to 6 weeks, half of it from the kidney
  const q = at(38 * 24);
  assert.ok(q.perDay > 70 && q.perDay < 100, `glucose a day ${q.perDay}`);
  near(q.gngKidney / q.gng, 0.5, 0.06, 'the kidney\u2019s share');
  // Owen 1967 (PMID 6061736): ketone bodies become the brain's main fuel
  assert.ok(q.kb >= 0.6 && q.brainKetone > q.brainGlucose * 0.9, `brain ketone share ${q.kb}`);
  // lean volunteers, through the 2026 review PMC13762781
  near(at(36).bhb, 0.62, 0.05); near(at(60).bhb, 2.24, 0.1); near(at(72).bhb, 3.0, 0.1);
  assert.ok(at(12).bhb < 0.5, 'after one night ketone bodies are still near nothing');
  // Rothman 1991 (PMID 1948033): an AVERAGE per stretch of the fast, so the tool's own averages are what must match
  near(windowShare(X, 0, 22), 0.64, 0.015); near(windowShare(X, 22, 36), 0.82, 0.015); near(windowShare(X, 36, 54), 0.96, 0.015);
  // what that leaves in the liver: most of its work done in the first day, the last grams over the next few days
  const again = glyAgain(X);
  for (const t of [12, 24, 36, 54, 72]) near(X.liverGlycogen(t), again(t), 0.6, `glycogen at ${t} h`);
  assert.ok(X.liverGlycogen(24) > 20 && X.liverGlycogen(24) < 45, `at a day ${X.liverGlycogen(24)} g`);
  assert.ok(X.liverGlycogen(72) > 2 && X.liverGlycogen(72) < 20, `at three days ${X.liverGlycogen(72)} g`);
  assert.ok(X.liverGlycogen(168) < 1, `at a week ${X.liverGlycogen(168)} g`);
  assert.ok(!at(72).flows.some(f => f.org === 'muscle' && f.fuel === 'glucose' && f.dir === 'out'), 'muscle never sends glucose out');
  // the chapter's figure: glucose settles near 4 mM, fatty acids climb to about 1.8
  near(at(960).bg, 3.6, 0.3); near(at(960).ffa, 1.8, 0.2); near(at(12).ffa, 0.5, 0.1);
});

test('the budget closes, worked a second way, at every hour the bar reaches', () => {
  for (let i = 0; i <= 120; i++) {
    const t = i <= 60 ? 24 * (i / 60) : 24 * Math.pow(960 / 24, (i - 60) / 60), q = at(t), b = budget(X, t);
    near(q.kb, b.kb, 1e-9, `t=${t}`);
    near(q.demand, b.demand, 0.02, `t=${t} need`);
    if (t >= X.MEAL_H) {
      near(q.gut + q.glycogenolysis + q.gng, q.demand, 0.03, `t=${t} supply`);
      near(q.liverOut, q.glycogenolysis + q.gngLiver, 1e-9, `t=${t} liver`);
      near(q.fatH, b.fat, 0.05, `t=${t} fat`);
    }
    assert.equal(q.gap, 0, `a healthy body falls short at t=${t}`);
    assert.ok(q.liverGly >= 0 && q.liverGly <= X.LIVER_GLY0);
    assert.ok(q.bg > 3 && q.bg < 8.2, `t=${t} glucose ${q.bg}`);
  }
});

test('the picture can never disagree with the numbers', () => {
  for (const st of someBodies(X)) {
    const q = X.at(st), w = `t=${st.t} ${st.work}${X.anyOff(st).map(a => ' -' + a.id).join('')}`;
    const out = q.flows.filter(f => f.fuel === 'ketone' && f.dir === 'out').reduce((s, f) => s + f.v, 0);
    const into = q.flows.filter(f => f.fuel === 'ketone' && f.dir === 'in').reduce((s, f) => s + f.v, 0);
    assert.ok(out >= into - 1e-6, `${w}: more ketone bodies taken in than made`);
    assert.ok(q.keto || out === 0, `${w}: ketone bodies flow with ketogenesis off`);
    const liv = q.flows.filter(f => f.org === 'liver' && f.fuel === 'glucose' && f.dir === 'out')[0];
    if (st.t >= X.MEAL_H) near(liv ? liv.v : 0, q.liverOut, 1e-9, `${w}: the drawn liver arrow`);
    for (const f of q.flows) assert.ok(f.v > 0 && isFinite(f.v), `${w}: a drawn flow has no size`);
    assert.ok(!/NaN|undefined/.test(X.chain(st).map(x => x.t).join(' ')), `${w}: the cause line`);
  }
});

test('each switch does what the chapter says', () => {
  const base = at(72);
  // no insulin at all: nothing clears glucose, nothing holds lipolysis back
  const ins = at(2, 'rest', 'insulin');
  assert.ok(ins.bg > 9 && ins.ffa > at(2).ffa && ins.bhb > 2, 'no insulin after a meal');
  // no glucagon: the liver is not told to give glucose out, so more glycogen is left and glucose falls
  const glg = at(24, 'rest', 'glucagon');
  assert.ok(glg.liverOut < at(24).liverOut && glg.liverGly > at(24).liverGly && glg.bg < at(24).bg, 'no glucagon');
  // phosphorylase out: the store stays whole and every gram has to be made new (the notes' worked problem)
  const ph = at(72, 'rest', 'phos');
  assert.ok(ph.liverGly > 60 && ph.glycogenolysis === 0 && ph.bg <= base.bg, 'phosphorylase out');
  // no lipase, no carnitine shuttle, no HMG-CoA synthase: each one ends the ketone bodies
  for (const k of ['lipase', 'cpt1', 'hmg']) assert.ok(at(72, 'rest', k).bhb < 0.05, `${k} still makes ketone bodies`);
  assert.equal(at(72, 'rest', 'lipase').flows.filter(f => f.fuel === 'fatty acid').length, 0);
  // only HMG-CoA synthase leaves the fatty acids flowing, and it sends the brain back to glucose
  const hmg = at(72, 'rest', 'hmg');
  assert.ok(hmg.ffa > 1 && hmg.kb === 0 && hmg.liverOut > base.liverOut, 'HMG-CoA synthase out');
});

test('a sprint and a long run run on what the chapter says they do', () => {
  const sp = at(12, 'sprint'), ru = at(12, 'run'), re = at(12);
  assert.ok(sp.flows.some(f => f.org === 'muscle' && f.fuel === 'lactate' && f.dir === 'out'), 'a sprint gives out lactate');
  assert.ok(sp.lactate > ru.lactate && ru.lactate > re.lactate, 'lactate rises with how hard the muscle works');
  assert.equal(sp.fatH, 0, 'fat cannot be mobilized and burned in seconds');
  assert.ok(ru.fatH > re.fatH && ru.muscleGly < re.muscleGly, 'a long run burns fat and empties muscle glycogen');
  assert.ok(ru.liverOut > re.liverOut, 'the liver gives out more while the muscle takes blood glucose');
  for (const q of [sp, ru]) assert.ok(!q.flows.some(f => f.org === 'muscle' && f.fuel === 'glucose' && f.dir === 'out'));
});

test('every goal can be met, and none is met by a healthy body at twelve hours', () => {
  const fresh = X.fresh();
  for (const g of X.GOALS) {
    assert.ok(!g.ok(X.at(fresh), fresh), `${g.id} is already met`);
    assert.ok(someBodies(X).some(st => g.ok(X.at(st), st)), `${g.id} cannot be reached`);
  }
});

test('typed answers are read forgivingly', () => {
  for (const s of ['36', ' 36 ', '36.0', '36 g', '36,0', '\u221236'.replace('\u2212', '')]) assert.equal(X.readNum(s) === null, false, s);
  assert.equal(X.readNum(''), null); assert.equal(X.readNum('abc'), null); assert.ok(Number.isNaN(X.readNum('1.2.3')) || X.readNum('1.2.3') !== null);
  const p = X.generate(M.rng(4242), 'budget');
  if (p.key !== undefined) { assert.ok(X.check(p, String(p.key)).ok); assert.ok(X.check(p, '').blank); assert.ok(X.check(p, 'x').blank); }
});

test('the validator passes on the tool\u2019s own data file', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('seeded problems of every type are graded and re-solved', () => {
  const map = loadMap(), errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= 60; i++) {
    const p = X.generate(M.rng(seedOf(i) + 7), t.value);
    assert.equal(p.type, t.value);
    recheck(p, `${t.value} ${i}`, errs, X, M);
  }
  assert.deepEqual(errs, []);
});
