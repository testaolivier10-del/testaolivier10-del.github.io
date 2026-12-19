/* Related rates: its model (calculus/assets/tools/math/related-rates.js) and its
   validator (scripts/lib/apcalc-tool-checks/related-rates.mjs). OWNED BY THIS
   TOOL ONLY. Same seed same problem, every scene's rates equal to the time
   derivatives of its quantities, the classic answers, the named misses
   (substituting before differentiating, the wrong sign), planted mistakes
   caught, and the shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runtime } from '../lib/apcalc-tool-checks/_shared.mjs';
import { check, sceneProblems } from '../lib/apcalc-tool-checks/related-rates.mjs';
import { loadMap, ROOT } from '../lib/apcalc-build.mjs';

const { M, model } = runtime('related-rates');
const data = () => JSON.parse(readFileSync(`${ROOT}/calculus/data/tools/related-rates.json`, 'utf8'));

test('related-rates: the shipped data passes its validator (300 problems per context, keys recomputed)', () => {
  assert.deepEqual(check(data(), loadMap()), []);
});

test('related-rates: the frame is checked', () => {
  const map = loadMap(), d = data();
  assert.ok(check({ ...d, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...d, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...d, contexts: [{ id: 'x', topic: 'related-rates-intro', kind: 'kite' }] }, map).some(e => /kind/.test(e)));
});

test('related-rates: the textbook answers', () => {
  const L = model.SCENES.ladder.at(5, 2);
  assert.ok(Math.abs(L.q.y - 12) < 1e-12 && Math.abs(L.d.y + 10 / 12) < 1e-12);
  const C = model.SCENES.cone.at(5, 3);          // r = 2h/5: dh/dt = 3 / (π (4/25) 25) = 3/(4π)
  assert.ok(Math.abs(C.d.h - 3 / (4 * Math.PI)) < 1e-12 && Math.abs(C.d.r - 0.4 * C.d.h) < 1e-12);
  const S = model.SCENES.shadow.at(20, 5);        // s = 2x/3 at every distance
  assert.ok(Math.abs(S.d.s - 10 / 3) < 1e-12 && Math.abs(S.d.z - 25 / 3) < 1e-12);
  const R = model.SCENES.ripple.at(4, 3);
  assert.ok(Math.abs(R.d.A - 24 * Math.PI) < 1e-12);
  const B = model.SCENES.balloon.at(500, 140);    // sec² = 2: dθ/dt = 140/1000
  assert.ok(Math.abs(B.d.t - 0.14) < 1e-12);
});

test('related-rates: every scene\'s readout rates are the derivatives along its motion', () => {
  assert.deepEqual(sceneProblems(model), []);
  // The cone plays exactly: equal volume steps, not equal depth steps.
  const C = model.SCENES.cone, h1 = C.advance(3, 3, 2);
  assert.ok(Math.abs(C.vol(h1) - C.vol(3) - 6) < 1e-9);
  // Play stops at the ends.
  assert.equal(model.step(model.SCENES.ladder, 12.3, 2, 5), model.SCENES.ladder.driver.max);
});

test('related-rates: same seed, same problem; the misses are named', () => {
  const ctx = { id: 'ladder', topic: 'related-rates-intro', kind: 'ladder' };
  const a = model.generate(M.rng(42), ctx), b = model.generate(M.rng(42), ctx);
  assert.equal(a.text, b.text);
  assert.deepEqual(a.steps.map(s => s.cell && s.cell.answer), b.steps.map(s => s.cell && s.cell.answer));
  for (let i = 1; i < 60; i++) {
    const p = model.generate(M.rng(i), ctx), rate = p.steps.find(s => s.key === 'rate');
    // Substituting before differentiating gives 0: named.
    assert.match(M.diagnose(rate.cell, 0).why, /before differentiating/);
    // The opposite sign is named, not passed.
    const g = M.diagnose(rate.cell, -rate.cell.answer);
    assert.equal(g.ok, false); assert.match(g.why, /sign|negative|positive/i);
    // The derivative with x held constant (substituted first) is named.
    const diff = p.steps.find(s => s.key === 'diff'), held = p.values.top ? '2x*dx/dt' : '2y*dy/dt';
    const ge = M.diagnoseExpr(diff.cell, held);
    assert.equal(ge.ok, false); assert.match(ge.why, /constant|substitute/i);
    assert.equal(M.diagnoseExpr(diff.cell, '2x dx/dt + 2y dy/dt').ok, true);
    assert.equal(M.diagnoseExpr(diff.cell, '2y(dy/dt) + 2x(dx/dt)').ok, true);
  }
});

test('related-rates: a planted wrong key is caught', () => {
  const real = model.generate;
  model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'cone') p.steps.find(s => s.key === 'rate').cell.answer *= 3; return p; };
  try { assert.ok(check(data(), loadMap()).some(e => /dh\/dt/.test(e))); }
  finally { model.generate = real; }
});

/* Depth (owner 2026-12-16, docs/tools-v2-calc-related-rates-brief.md "Depth"): every scene draws from a generated pool.
   Distinct problems over 3,000 seeds, per scene. */
test('related-rates: every scene has a deep pool (distinct problems over 3,000 seeds)', () => {
  const { model, M } = runtime('related-rates');
  const d = JSON.parse(readFileSync(`${ROOT}/calculus/data/tools/related-rates.json`, 'utf8'));
  const MIN = { ladder: 250, ripple: 200, shadow: 600, cone: 400, balloon: 300 };
  for (const c of d.contexts) {
    const seen = new Set();
    for (let s = 1; s <= 3000; s++) { const p = model.generate(M.rng(s * 31 + 7), c); seen.add(p.text); }
    assert.ok(seen.size >= MIN[c.kind], `${c.kind}: ${seen.size} distinct problems, want ${MIN[c.kind]}`);
  }
});

test('related-rates: Explore numbers check by hand at the moment as shown (review 2026-12-18, must fix 5)', () => {
  const RR = model, DOMS = { ladder: [0.6, 12], cone: [1.5, 9.6], shadow: [0, 24], ripple: [0.5, 14], balloon: [0, 800] };
  const pr = (x, d) => Math.round(x * 10 ** d) / 10 ** d, s3 = x => +M.fmt(x, 3);
  assert.equal(RR.snap('cone', 7.14), 7.1); assert.equal(RR.snap('balloon', 312.6), 313); assert.equal(RR.snap('ladder', 5.65), 5.7);
  for (const id of RR.ORDER) {
    const S = RR.SCENES[id], [a, b] = DOMS[id], P = RR.PREC[id];
    assert.ok(P && P[S.driver.key] != null, id);
    for (let i = 0; i <= 400; i++) {
      const u = RR.snap(id, a + (b - a) * i / 400);
      for (const rt of [S.rate.min, S.rate.value, S.rate.max]) {
        const A = S.at(u, rt), q = {}; for (const k in A.q) q[k] = pr(A.q[k], P[k]);
        const w = `${id} at ${u}, rate ${rt}`;
        assert.equal(q[S.driver.key], u, w);
        if (id === 'cone') { assert.equal(q.r, pr(0.4 * q.h, 2), w); assert.equal(s3(A.d.h), s3(rt / (Math.PI * q.r * q.r)), w); assert.equal(s3(A.d.r), s3(0.4 * A.d.h), w); }
        if (id === 'ladder') { assert.equal(q.y, pr(Math.sqrt(169 - q.x * q.x), 3), w); assert.equal(s3(A.d.y), s3(-(q.x / q.y) * rt), w); }
        if (id === 'ripple') { assert.equal(q.A, pr(Math.PI * q.r * q.r, 1), w); assert.equal(s3(A.d.A), s3(2 * Math.PI * q.r * rt), w); }
        if (id === 'balloon') assert.equal(s3(A.d.s), s3((q.h / q.s) * rt), w);
      }
    }
  }
  // an exact value prints "=", a rounded one "≈"
  const ch = RR.SCENES.ladder.chain(5, 2).map(c => c.tex).join(' ');
  assert.match(ch, /\\sqrt\{169 - \(5\)\^2\} = 12/);
  assert.match(RR.SCENES.ladder.chain(5.7, 2).map(c => c.tex).join(' '), /\\approx 11\.684/);
  // a negative given rate has its own verb
  for (const id of RR.ORDER) assert.ok(RR.SCENES[id].rate.neg && RR.SCENES[id].rate.neg !== RR.SCENES[id].rate.label, id);
});

test('related-rates: the cone solution prints 1/π, never 1·(1/π) (review 2026-12-18)', () => {
  let seen = 0;
  for (let i = 1; i <= 3000; i++) {
    const p = model.generate(M.rng(i), { id: 'cone', topic: 't', kind: 'cone' });
    if (!p || !p.solution) continue;
    const t = p.solution.join(' ');
    assert.doesNotMatch(t, /(^|[^\d])1\s*(·|\\cdot)\s*\\frac\{1\}\{\\pi\}/, `seed ${i}`);
    if (/\\frac\{1\}\{\\pi\}/.test(t)) seen++;
  }
  assert.ok(seen > 0);
});
