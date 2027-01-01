/* Blood Flow Lab: the course's own numbers, the circuit solved a second way, the sentence against the state, and the validator over many
   problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, circuit } from '../lib/humanphysiology-tool-checks/blood-flow-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('blood-flow-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'blood-flow-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('at rest the picture shows the numbers of the notes', () => {
  // Regional circulations, alt text of the figure: 5.2 L/min; gut, liver and kidneys 2.5, muscle 1.0, brain 0.75
  near(X.REST.co, 5.2, 1e-9); near(X.REST.flow.gut + X.REST.flow.kidneys, 2.5, 1e-9); near(X.REST.flow.muscle, 1, 1e-9); near(X.REST.flow.brain, 0.75, 1e-9); near(X.REST.tpr, 90 / 5.2, 1e-9);
  // Blood flow and resistance, worked problem: radius 20 to 17 leaves 52% of the flow
  near(X.solve(X.state({ r: { gut: 17 / 20 }, hold: 'pressure' })).flow.gut / 1.4, 0.52, 0.003);
});

test('the model agrees with an own circuit at random settings, the lungs carry the sum, and the limits hold', () => {
  const r = M.rng(99);
  for (let i = 0; i < 3000; i++) {
    const st = X.state({ hold: r.pick(['output', 'pressure']) }); for (const k of X.IDS) st.r[k] = r() < 0.15 ? 0 : X.RMIN + r() * (X.RMAX - X.RMIN); if (!X.IDS.some(k => st.r[k])) continue;
    const a = X.solve(st), b = circuit(st.r, st.hold); near(a.P, b.P, 1e-6); near(a.tpr, b.tpr, b.tpr * 1e-9); let sum = 0; for (const k of X.IDS) { near(a.flow[k], b.flow[k], 1e-9); sum += a.flow[k]; } near(a.lungs, sum, 1e-9); assert.ok(a.P <= X.PMAX + 1e-9 && a.co <= X.COMAX + 1e-9);
  }
  const shut = X.state(); for (const k of X.IDS) shut.r[k] = 0; const o = X.solve(shut); assert.equal(o.co, 0); assert.equal(o.P, X.PMAX);
});

test('shutting any organ raises the total and, at a steady output, every other flow; at a steady pressure it changes no other', () => {
  for (const k of X.IDS) { const a = X.solve(X.state({ r: { [k]: 0 } })), b = X.solve(X.state({ r: { [k]: 0 }, hold: 'pressure' })); assert.ok(a.tpr > X.REST.tpr); for (const j of X.IDS) if (j !== k) { assert.ok(a.flow[j] > X.REST.flow[j]); near(b.flow[j], X.REST.flow[j], 1e-9); } }
});

test('the easy run and the meal follow their sources', () => {
  const run = X.solve(X.state({ r: X.preset('run').r, hold: 'pressure' })).flow, R = (k, a, b) => near(run[k] / X.REST.flow[k], a / b, 0.03, k); // OpenStax A&P: mild exercise over rest
  R('muscle', 4500, 1200); R('heart', 350, 250); R('kidneys', 900, 1100); R('gut', 1100, 1400); R('skin', 1500 + 400, 500 + 600); near(run.brain, 0.75, 1e-9);
  near(X.solve(X.state({ r: X.preset('meal').r, hold: 'pressure' })).flow.gut - 1.4, 1.0, 0.06, 'meal'); // PMC5032199: +1.0 L/min
});

test('the sentence reads the state, in two or three sentences', () => {
  const r = M.rng(5); for (let i = 0; i < 1500; i++) {
    const st = X.state({ hold: r.pick(['output', 'pressure']) }), n = r.int(0, 3); let did = null; for (let j = 0; j < n; j++) { did = r.pick(X.IDS); st.r[did] = r() < 0.2 ? 0 : +(X.RMIN + r() * 1.3).toFixed(2); }
    const s = plain(X.says(st, did)), o = X.solve(st); assert.ok(!/undefined|NaN|Infinity|—|  /.test(s) && s.length < 290, `${s.length}: ${s}`); if (n && X.IDS.some(k => st.r[k] !== 1) && o.co > 0) assert.ok(s.includes(X.num(o.tpr, 1)), s);
    if (st.hold === 'output' && /climbs to|drops to/.test(s)) assert.ok(s.includes(Math.round(o.P) + ' mmHg'), s);
  }
  for (const p of X.PRESETS) for (const h of ['output', 'pressure']) assert.ok(plain(X.says(X.state({ r: p.r, hold: h }))).length < 260);
});

test('answers are read with units, commas and either unit of volume', () => {
  const p = { unit: 'mL/min', key: 1720, tol: 40, slips: [] }; for (const a of ['1720', '1,720', '1720 mL/min', '1.72 L/min', '≈ 1700 ml']) assert.ok(X.check(p, a).ok, a);
  const q = { unit: 'L/min', key: 6.3, tol: 0.06, slips: [] }; for (const a of ['6.3', '6.30 L/min', '6300 mL/min', '6.3 liters per minute']) assert.ok(X.check(q, a).ok, a);
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > ({ turn: 90, set: 110 }[t.value] || SEEDS * 0.5), `${t.value}: only ${seen.size} different problems`); for (const k in keys) assert.ok(keys[k] / SEEDS < 0.68, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
