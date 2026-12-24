/* Rotation lab: its model (physics/assets/tools/math/rotation-lab.js) and its
   validator (scripts/lib/apphys-tool-checks/rotation-lab.mjs). OWNED BY THIS
   TOOL ONLY. Same seed same problem; the shipped data passes (300 seeds per
   context, every key recomputed); planted mistakes are caught; rolling speeds
   match energy conservation (closed form and integrated), the stool keeps L,
   and the integrated orbit keeps E and L (circular and elliptical). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runtime } from '../lib/apphys-tool-checks/_shared.mjs';
import { check } from '../lib/apphys-tool-checks/rotation-lab.mjs';
import { loadMap, ROOT } from '../lib/apphys-build.mjs';

const data = JSON.parse(readFileSync(`${ROOT}/physics/data/tools/rotation-lab.json`, 'utf8'));
const { M, model } = runtime('rotation-lab');
const close = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.abs(b) + 1e-12;

test('rotation-lab: the shipped data passes its validator; the frame and Kepler are checked', () => {
  const map = loadMap();
  assert.deepEqual(check(data, map), []);
  assert.ok(check({ ...data, slug: 'x' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...data, intro: data.intro + ' Kepler\'s second law.' }, map).some(e => /Kepler/.test(e)));
});

test('rotation-lab: same seed, same problem; every type generates', () => {
  for (const c of data.contexts) for (const t of c.types) {
    const a = model.generate(M.rng(77), c, t), b = model.generate(M.rng(77), c, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.type, t);
  }
});

test('rotation-lab: the validator catches a planted wrong key and a wrong winner', () => {
  const map = loadMap(), gen = model.generate;
  try {
    model.generate = (r, c, t) => { const p = gen(r, c, t); const s = p.steps.find(x => x.cell); s.cell = M.cell(s.cell.answer * 0.9, 0.02, []); return p; };
    assert.ok(check(data, map).length >= data.contexts.length);
    model.generate = (r, c, t) => { const p = gen(r, c, t); if (p.type === 'race') { const s = p.steps.find(x => x.key === 'first'); s.correct = (s.correct + 1) % 3; } return p; };
    assert.ok(check(data, map).some(e => /winner/.test(e)));
  } finally { model.generate = gen; }
});

test('rotation-lab: rolling speeds match energy conservation, closed form and integrated', () => {
  const g = 9.8, o = { theta: 25, len: 2, m: 1.5, r: 0.1, g }, h = 2 * Math.sin(25 * Math.PI / 180);
  const times = {};
  for (const sh of ['hoop', 'disk', 'sphere', 'block']) {
    const b = model.roll.SHAPES[sh].beta, end = model.roll.at(sh, 99, o);
    assert.ok(close(o.m * g * h, end.K + end.Krot, 1e-9), `${sh}: m g h = K + K_rot`);
    assert.ok(close(end.v, Math.sqrt(2 * g * h / (1 + b)), 1e-9));
    if (b) assert.ok(close(end.om * o.r, end.v), `${sh}: v = r omega`);
    // Integrate with small steps: same speed at the bottom.
    let st = { s: 0, v: 0 }; const dt = 1e-4; let t = 0;
    while (st.s < o.len) { st = model.roll.step(sh, st, dt, o); t += dt; }
    assert.ok(close(st.v, end.v, 2e-3), `${sh}: integrated ${st.v} vs ${end.v}`);
    times[sh] = end.tEnd;
  }
  assert.ok(times.block < times.sphere && times.sphere < times.disk && times.disk < times.hoop, 'race order: block, sphere, disk, hoop');
});

test('rotation-lab: the stool conserves angular momentum and K rises as the arms come in', () => {
  const o = { I0: 1.8, m: 3, d0: 0.8, w0: 2 };
  for (const d of [0.6, 0.4, 0.2]) {
    assert.ok(close(model.stool.I(o, d) * model.stool.omega(o, d), model.stool.I(o, 0.8) * 2));
    assert.ok(model.stool.K(o, d) > model.stool.K(o, 0.8));
  }
});

test('rotation-lab: the orbit integrator keeps E and L (circle and ellipse)', () => {
  const GM = 3.986e14;
  for (const k of [1, 1.15, 0.85]) {
    const r0 = 8e6; let s = model.orbit.start({ r0, k, GM }); const e0 = model.orbit.energy(s, GM, 500);
    let rmin = Infinity, rmax = 0;
    for (let i = 0; i < 40000; i++) { s = model.orbit.step(s, 1, GM); const r = Math.hypot(s.x, s.y); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); }
    const e1 = model.orbit.energy(s, GM, 500);
    assert.ok(close(e1.E, e0.E, 1e-4), `E drift at k=${k}`);
    assert.ok(close(e1.L, e0.L, 1e-6), `L drift at k=${k}`);
    if (k === 1) assert.ok(close(rmax, rmin, 1e-3), 'a circle stays a circle');
    else assert.ok(close(k > 1 ? rmax : rmin, model.orbit.farPoint(r0, k), 2e-3), 'the other turning point matches E and L');
  }
  assert.ok(close(model.orbit.vesc(GM, 7e6), Math.SQRT2 * model.orbit.vc(GM, 7e6)));
});

/* ---------------------------------------------------------------- tools v2 depth (docs/tools-v2-builder-brief.md,
   "Depth, not just breadth"): every kind of problem draws from a deep pool on its own (floors on different problems and
   different final answers over 3000 seeds), and no choice key is given away by being the only longest option. */
function v2Pool(gen, ctxs, kindOf, N = 3000) {
  const by = {};
  for (let i = 1; i <= N; i++) for (const c of ctxs) for (const t of (kindOf(c))) {
    const p = gen(V2M.rng(i * 7919 + 13), c, t), k = p.type || c.id, last = p.steps[p.steps.length - 1];
    const b = by[k] || (by[k] = { probs: new Set(), ans: new Set(), long: {}, pos: {} });
    b.probs.add(p.text + JSON.stringify(p.values));
    b.ans.add(String(last.cell ? V2M.sig(last.cell.answer, 4) : last.options[last.correct]));
    for (const s of p.steps) if (s.kind === 'choice') {
      const L = s.options.map(o => String(o).replace(/<[^>]+>/g, '').length), mx = Math.max(...L), x = b.long[s.key] || (b.long[s.key] = [0, 0]);
      x[1]++; if (L.filter(v => v === mx).length === 1 && L[s.correct] === mx) x[0]++;
      if (s.fixed) (b.pos[s.key] || (b.pos[s.key] = new Set())).add(s.correct);
    }
  }
  return by;
}

const { M: V2M, model: V2 } = runtime('rotation-lab');
const V2D = JSON.parse(readFileSync(new URL('../../physics/data/tools/rotation-lab.json', import.meta.url), 'utf8'));
const V2POOL = v2Pool((r, c, t) => V2.generate(r, c, t), V2D.contexts, c => c.types);

test('tools v2: every kind draws from a deep pool (3000 seeds)', () => {
  const floor = { race: [1500, 60], speed: [800, 120], stool: [1500, 1000], orbit: [500, 150], ellipse: [250, 150] };
  for (const [k, [np, na]] of Object.entries(floor)) {
    const b = V2POOL[k]; assert.ok(b, k);
    assert.ok(b.probs.size >= np, `${k}: ${b.probs.size} different problems`);
    assert.ok(b.ans.size >= na, `${k}: ${b.ans.size} different final answers`);
  }
});

test('tools v2 Explore models: τ, α, ω and L agree; L is kept on the skater; the race follows the shares', () => {
  const E = V2.explore, W = E.WH;
  for (const F of [0.5, 1.5, 2.5]) for (const r of [0.06, 0.12, 0.18]) {
    const s = E.spin(F, r, W.PUSH), I = W.mRim * W.R ** 2 + 4 * W.mW * r ** 2;
    assert.ok(Math.abs(s.I - I) < 1e-12 && Math.abs(s.tau - W.R * F) < 1e-12);
    assert.ok(Math.abs(s.al - s.tau / I) < 1e-9 && Math.abs(s.om - s.al * W.PUSH) < 1e-9);
    assert.ok(Math.abs(s.L - s.tau * W.PUSH) < 1e-9, 'L = τt (angular impulse)');
    const later = E.spin(F, r, W.TEND); assert.ok(Math.abs(later.om - s.om) < 1e-12 && Math.abs(later.L - s.L) < 1e-12, 'no torque after the push');
  }
  // weights further out: larger I, smaller α for the same push
  assert.ok(E.spin(1, 0.18, 0.5).al < E.spin(1, 0.06, 0.5).al);
  for (const r of [0.2, 0.35, 0.5, 0.65, 0.8]) { const k = E.skater(r); assert.ok(Math.abs(k.I * k.om - E.SK.L) < 1e-9); assert.ok(Math.abs(k.K - 0.5 * k.I * k.om ** 2) < 1e-9); }
  assert.ok(E.skater(0.2).K > E.skater(0.8).K, 'pulling in raises K');
  for (const r of [0, 0.06, 0.12, 0.18]) {
    const R = E.race(r, 99), w = R.wheel, b = R.wheel.beta;
    assert.ok(Math.abs(b - (W.mRim * W.R ** 2 + 4 * W.mW * r * r) / (W.M * W.R ** 2)) < 1e-12);
    assert.ok(Math.abs(w.Kt + w.Kr - w.U0) / w.U0 < 1e-9, 'energy at the bottom');
    assert.ok(Math.abs(w.Kr / (w.Kt + w.Kr) - b / (1 + b)) < 1e-9);
    assert.equal(w.T < R.disk.T, b < 0.5);
  }
});

test('tools v2: no choice key is the only longest option most of the time, and a fixed order never pins the key', () => {
  for (const [k, b] of Object.entries(V2POOL)) {
    for (const [s, x] of Object.entries(b.long)) assert.ok(x[0] / x[1] <= 0.5, `${k} ${s}: the key is the only longest option in ${x[0]} of ${x[1]}`);
    for (const [s, set] of Object.entries(b.pos)) assert.ok(set.size > 1, `${k} ${s}: a fixed order always keys the same position`);
  }
});
