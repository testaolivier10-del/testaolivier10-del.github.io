/* Oscillator lab: its model (physics/assets/tools/math/oscillator-lab.js) and its
   validator (scripts/lib/apphys-tool-checks/oscillator-lab.mjs). OWNED BY THIS
   TOOL ONLY. Same seed same problem; the shipped data passes (300 seeds per
   context, every key recomputed); planted mistakes are caught; energy is
   conserved within 0.1% in undamped runs; the measured period matches
   2π√(m/k) and 2π√(ℓ/g) and does not depend on amplitude (spring) or mass. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runtime } from '../lib/apphys-tool-checks/_shared.mjs';
import { check } from '../lib/apphys-tool-checks/oscillator-lab.mjs';
import { loadMap, ROOT } from '../lib/apphys-build.mjs';

const data = JSON.parse(readFileSync(`${ROOT}/physics/data/tools/oscillator-lab.json`, 'utf8'));
const { M, model } = runtime('oscillator-lab');
const close = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.abs(b) + 1e-12;
const TAU = 2 * Math.PI;

test('oscillator-lab: the shipped data passes its validator', () => {
  const map = loadMap();
  assert.deepEqual(check(data, map), []);
  assert.ok(check({ ...data, kind: 'drill' }, map).some(e => /kind/.test(e)));
});

test('oscillator-lab: same seed, same problem; every type generates', () => {
  for (const c of data.contexts) for (const t of c.types) {
    const a = model.generate(M.rng(5150), c, t), b = model.generate(M.rng(5150), c, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.type, t);
  }
});

test('oscillator-lab: the validator catches a planted wrong key and a wrong factor', () => {
  const map = loadMap(), gen = model.generate;
  try {
    model.generate = (r, c, t) => { const p = gen(r, c, t); const s = p.steps.find(x => x.cell); s.cell = M.cell(s.cell.answer * 2, 0.02, []); return p; };
    assert.ok(check(data, map).length >= data.contexts.length);
    model.generate = (r, c, t) => { const p = gen(r, c, t); if (p.type === 'change') { const s = p.steps.find(x => x.key === 'factor'); s.correct = (s.correct + 1) % 4; } return p; };
    assert.ok(check(data, map).some(e => /factor/.test(e)));
  } finally { model.generate = gen; }
});

test('oscillator-lab: energy is conserved within 0.1% in undamped runs', () => {
  for (const sys of [
    { type: 'spring', m: 0.4, k: 30, A: 0.12, g: 9.8 },
    { type: 'vspring', m: 1.2, k: 45, A: 0.08, g: 9.8 },
    { type: 'pendulum', m: 0.5, L: 0.9, A: 12, g: 9.8 },
    { type: 'pendulum', m: 0.5, L: 2, A: 70, g: 1.62 }
  ]) {
    let s = model.init(sys); const E0 = model.energy(sys, s).E;
    let worst = 0;
    for (let i = 0; i < 1200; i++) { s = model.advance(sys, s, 1 / 60); worst = Math.max(worst, Math.abs(model.energy(sys, s).E - E0) / E0); }
    assert.ok(worst < 1e-3, `${sys.type}: worst energy error ${worst}`);
  }
});

test('oscillator-lab: the measured period matches the formula; amplitude and pendulum mass do not change it', () => {
  for (const [m, k] of [[0.25, 25], [1, 16], [2, 200]]) for (const A of [0.02, 0.2]) {
    const sys = { type: 'spring', m, k, A, g: 9.8 };
    assert.ok(close(model.measure(sys, 4), TAU * Math.sqrt(m / k), 1e-4));
    assert.ok(close(model.period({ ...sys, type: 'vspring' }), TAU * Math.sqrt(m / k)));
  }
  for (const [L, g] of [[0.5, 9.8], [1.5, 1.62], [1, 24.8]]) for (const m of [0.1, 5]) {
    const sys = { type: 'pendulum', m, L, A: 3, g };
    assert.ok(close(model.measure(sys, 3), TAU * Math.sqrt(L / g), 2e-4), `small-angle pendulum L=${L} g=${g}`);
  }
  // Large angle: longer than 2π√(ℓ/g), as the series says.
  const big = { type: 'pendulum', m: 1, L: 1, A: 60, g: 9.8 };
  assert.ok(close(model.measure(big, 3), model.period(big) * model.largeAngle(60), 2e-4));
  assert.ok(model.largeAngle(60) > 1.07);
});

test('oscillator-lab: at x = 0 speed is greatest; at the ends acceleration is greatest', () => {
  const sys = { type: 'spring', m: 0.5, k: 50, A: 0.1, g: 9.8 };
  let s = model.init(sys), vmax = 0, xAtVmax = 1;
  for (let i = 0; i < 2000; i++) { s = model.step(sys, s, 1e-4 * 3); if (Math.abs(s.v) > vmax) { vmax = Math.abs(s.v); xAtVmax = s.x; } }
  assert.ok(Math.abs(xAtVmax) < 0.002);
  assert.ok(close(vmax, 0.1 * Math.sqrt(100), 1e-3));
  assert.ok(close(Math.abs(model.accel(sys, 0.1)), 10));
});

/* Depth (tools v2, 2026-12-22): every kind of problem has its own deep pool. Over 3000 seeds, at least 300 different
   problems and, where the last step is a number, at least 100 different final answers (to 4 significant figures).
   And no "a 8", "a 11", "a 18" or "a 80" anywhere a student reads. */
const AN_RE = /\b[Aa] (8|11|18|8\d)(\b|\.)/;
function allText(p){ return [p.text, ...(p.solution || []), ...p.steps.map(x => [x.label, x.hint || '', ...(x.why || []), ...(((x.cell && x.cell.mistakes) || []).map(m => m.why)), ...(x.options || [])].join(' '))].join(' '); }
test('oscillator-lab: every kind has a deep pool of problems and of final answers', () => {
  for (const c of data.contexts) for (const t of c.types) {
    const probs = new Set(), finals = new Set();
    for (let s = 1; s <= 3000; s++) {
      const p = model.generate(M.rng(s), c, t); probs.add(JSON.stringify(p.values) + '|' + p.text);
      const nums = p.steps.filter(x => x.cell); if (nums.length) finals.add(Number(nums[nums.length - 1].cell.answer).toPrecision(4));
      if (s <= 600) { const bad = allText(p).match(AN_RE); assert.ok(!bad, `${c.id}:${t} seed ${s}: "a" before a number said with a vowel: ${bad && bad[0]}`); }
    }
    assert.ok(probs.size >= 300, `${c.id}:${t} has only ${probs.size} different problems`);
    if (finals.size) assert.ok(finals.size >= 100, `${c.id}:${t} has only ${finals.size} different final answers`);
  }
});


/* Review fixes (2026-12-22, docs/tools-v2-reviews/phys-lean2-review-2026-12-22.md, must fix 1). Every worked line
   computed from the printed values gives the printed result: over 5000 seeds of Read an x-t graph (T = 1.25 s printed
   as 1.25, not 1.3) and of What changes the period. And pendulums of the drill are at least 0.60 s. */
const num_ = t => Number(String(t).replace('−', '-'));
const graphCtx = data.contexts.find(c => c.types.includes('graph')), changeCtx = data.contexts.find(c => c.types.includes('change'));
test('oscillator-lab: Read an x-t graph prints the period and every given value as used (must fix 1)', () => {
  let n125 = 0;
  for (let s = 1; s <= 5000; s++) {
    const p = model.generate(M.rng(s), graphCtx, 'graph'), v = p.values, sol = p.solution.join(' ');
    const T = sol.match(/one full repeat, ([\d.]+) s/), K = sol.match(/k = 4π² m \/ T² = 4π² × ([\d.]+) \/ ([\d.]+)² = ([\d.]+) N\/m/);
    const V = sol.match(/v_max = 2π A \/ T = 2π × ([\d.]+) \/ ([\d.]+) = ([\d.]+) m\/s/), A = sol.match(/above x = 0, ([\d.]+) m/);
    assert.ok(T && K && V && A, `seed ${s}: a worked line is missing`);
    assert.equal(num_(T[1]), v.T, `seed ${s}: period printed ${T[1]} for ${v.T}`);
    assert.equal(num_(A[1]), v.A, `seed ${s}: amplitude printed ${A[1]} for ${v.A}`);
    assert.equal(num_(K[2]), v.T); assert.equal(num_(K[1]), v.m);
    assert.equal(M.fmt(4 * Math.PI ** 2 * num_(K[1]) / num_(K[2]) ** 2, 3), K[3], `seed ${s}: k line does not hold as written`);
    assert.equal(M.fmt(TAU * num_(V[1]) / num_(V[2]), 3), V[3], `seed ${s}: v_max line does not hold as written`);
    const at = p.steps.find(x => x.key === 'at').label.match(/At t = ([\d.]+) s/);
    assert.ok(Math.abs(num_(at[1]) - v.q * v.T / 4) < 1e-12, `seed ${s}: the marked time ${at[1]} is not ${v.q * v.T / 4}`);
    if (v.T === 1.25) n125++;
  }
  assert.ok(n125 > 100, 'T = 1.25 s is drawn');
});
test('oscillator-lab: What changes the period holds as written; pendulums at least 0.60 s; plain wording', () => {
  for (let s = 1; s <= 5000; s++) {
    const p = model.generate(M.rng(s), changeCtx, 'change'), v = p.values, sol = p.solution.join(' ');
    const L = sol.match(/New period ([\d.]+) × (1\/3|[\d.]+) = ([\d.]+) s; frequency 1\/T = 1\/([\d.]+) = ([\d.]+) Hz/);
    assert.ok(L, `seed ${s}: no new period line: ${sol}`);
    const r = L[2] === '1/3' ? 1 / 3 : num_(L[2]);
    assert.equal(M.fmt(num_(L[1]) * r, 3), L[3], `seed ${s}: ${L[0]}`);
    assert.equal(L[4], L[3]);
    assert.equal(M.fmt(1 / num_(L[4]), 3), L[5], `seed ${s}: frequency from the printed period`);
    if (v.sys === 'pendulum') assert.ok(v.T0 >= 0.6, `seed ${s}: pendulum T0 ${v.T0} s`);
    assert.ok(!/spring's amplitude|gravitational field \(another planet\)/.test(p.text), `seed ${s}: ${p.text}`);
  }
});
test('oscillator-lab: Period and Energy at a point: 1/T and E − U are worked from the printed numbers', () => {
  const dec = t => (t.split('.')[1] || '').length;
  const eCtx = data.contexts.find(c => c.types.includes('energy')), pCtx = data.contexts.find(c => c.types.includes('period'));
  for (let s = 1; s <= 3000; s++) {
    let sol = model.generate(M.rng(s), eCtx, 'energy').solution.join(' ');
    const E = sol.match(/K = E − U = ([\d.]+) − ([\d.]+) = ([\d.]+) J, so v = √\(2K\/m\) = √\(2 × ([\d.]+) \/ ([\d.]+)\) = ([\d.]+)/);
    assert.ok(E, `seed ${s}: ${sol}`);
    assert.equal((num_(E[1]) - num_(E[2])).toFixed(Math.max(dec(E[1]), dec(E[2]))), E[3], `seed ${s}: ${E[0]}`);
    assert.equal(E[3], E[4]);
    assert.equal(M.fmt(Math.sqrt(2 * num_(E[4]) / num_(E[5])), 3), E[6], `seed ${s}: ${E[0]}`);
    sol = model.generate(M.rng(s), pCtx, 'period').solution.join(' ');
    const F = sol.match(/= ([\d.]+) s.*f = 1\/T = 1\/([\d.]+) = ([\d.]+) Hz/);
    assert.ok(F && F[1] === F[2], `seed ${s}: ${sol}`);
    assert.equal(M.fmt(1 / num_(F[2]), 3), F[3], `seed ${s}: ${F[0]}`);
  }
});
