/* Collision lab: its model (physics/assets/tools/math/collision-lab.js) and its
   validator (scripts/lib/apphys-tool-checks/collision-lab.mjs). OWNED BY THIS
   TOOL ONLY. Momentum conserved in every collision, the center of mass at
   constant velocity, impulse = area = Δp whatever the stiffness, the same
   seed giving the same problem, slips named, planted mistakes caught, and
   the shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runtime } from '../lib/apphys-tool-checks/_shared.mjs';
import { check } from '../lib/apphys-tool-checks/collision-lab.mjs';
import { loadMap } from '../lib/apphys-build.mjs';

const { M, model: C } = runtime('collision-lab');
const data = () => JSON.parse(readFileSync(new URL('../../physics/data/tools/collision-lab.json', import.meta.url), 'utf8'));
const ctx = { id: 't', topic: 'collisions' };
const KE = (m1, m2, a, b) => 0.5 * m1 * a * a + 0.5 * m2 * b * b;

test('collision-lab: the frame is checked (slug, topic)', () => {
  const map = loadMap();
  const ok = { slug: 'collision-lab', kind: 'simulator', topic: 'collisions', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', topic: 'collisions', types: ['cm'] }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...ok, slug: 'other' }, map).some(e => /slug/.test(e)));
});

test('momentum is conserved in every collision, elastic to sticky, and K only when e = 1', () => {
  const r = M.rng(11);
  for (let i = 0; i < 400; i++) {
    const m1 = 0.25 + 3 * r(), m2 = 0.25 + 3 * r(), v1 = 3 * r() - 0.5, v2 = v1 - 0.2 - 3 * r(), e = i % 5 === 0 ? 1 : i % 5 === 1 ? 0 : r();
    const f = C.outcome(m1, m2, v1, v2, e);
    assert.ok(Math.abs(m1 * f.v1 + m2 * f.v2 - (m1 * v1 + m2 * v2)) < 1e-9);
    const K0 = KE(m1, m2, v1, v2), K1 = KE(m1, m2, f.v1, f.v2);
    if (e === 1) assert.ok(Math.abs(K1 - K0) < 1e-9 * K0); else assert.ok(K1 < K0);
    if (e === 0) assert.ok(Math.abs(f.v1 - f.v2) < 1e-12, 'sticky: one common velocity');
  }
});

test('the animated run: p constant at every instant, CM at constant velocity, ends at the outcome', () => {
  for (const o of [{ m1: 1, m2: 0.5, v1: 1.5, v2: -0.5, e: 1, k: 2000 }, { m1: 2, m2: 1, v1: 1.2, v2: 0, e: 0, k: 600 }, { m1: 0.5, m2: 2, v1: 2, v2: -1, e: 0.5, k: 9000 }]) {
    const R = C.run(o), p0 = o.m1 * o.v1 + o.m2 * o.v2;
    for (let t = 0; t < 3; t += 0.0005) {
      const s = R.at(t);
      assert.ok(Math.abs(o.m1 * s.v1 + o.m2 * s.v2 - p0) < 1e-9);
      assert.ok(Math.abs((o.m1 * s.x1 + o.m2 * s.x2) / (o.m1 + o.m2) - (R.xcm0 + R.vcm * t)) < 1e-9);
      assert.ok(s.x2 - s.x1 >= R.L - R.xm - 1e-9, 'the carts never pass through each other');
    }
    const f = C.outcome(o.m1, o.m2, o.v1, o.v2, o.e), end = R.at(2.95);
    assert.ok(Math.abs(end.v1 - f.v1) < 1e-9 && Math.abs(end.v2 - f.v2) < 1e-9);
  }
});

test('impulse = area under F-t = Δp; a stiffer bumper is shorter and taller with the same area', () => {
  const base = { m1: 1, m2: 0.5, v1: 1.5, v2: -0.5, e: 1 };
  const soft = C.run({ ...base, k: 1000 }), stiff = C.run({ ...base, k: 16000 });
  const dp = 0.5 * (soft.v2f - base.v2);
  for (const R of [soft, stiff]) assert.ok(Math.abs(C.area(R.pulse, 0, R.Tc) - dp) < 1e-6 * dp);
  assert.ok(stiff.Tc < soft.Tc / 3.9 && stiff.Fmax > soft.Fmax * 3.9, 'k × 16: a quarter of the time, four times the peak');
  const sticky = C.run({ ...base, e: 0, k: 3000 });
  assert.ok(Math.abs(C.area(sticky.pulse, 0, sticky.Tc) - 0.5 * (sticky.v2f - base.v2)) < 1e-6);
});

test('explosion from rest: total momentum 0, CM stays put, K equals the spring energy', () => {
  const R = C.run({ mode: 'explode', m1: 1.5, m2: 0.5, E: 2, k: 4000 });
  assert.ok(Math.abs(1.5 * R.v1f + 0.5 * R.v2f) < 1e-12);
  assert.ok(Math.abs(KE(1.5, 0.5, R.v1f, R.v2f) - 2) < 1e-12);
  for (let t = 0; t < 2; t += 0.01) { const s = R.at(t); assert.ok(Math.abs((1.5 * s.x1 + 0.5 * s.x2) / 2 - R.xcm0) < 1e-9); }
});

test('generators: same seed same problem, every type comes out', () => {
  for (const t of C.TYPES) {
    const a = C.generate(M.rng(9), ctx, t), b = C.generate(M.rng(9), ctx, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.type, t);
  }
});

test('feedback names the slips: energy for a sticky collision, the sign of a leftward cart, peak force × time, ΔK as ½m(Δv)²', () => {
  let signSeen = false;
  for (let i = 1; i < 60; i++) {
    const p = C.generate(M.rng(i), ctx, 'sticky'), v = p.values, vf = p.steps.find(s => s.key === 'vf');
    assert.match(M.diagnose(vf.cell, Math.sqrt(2 * KE(v.m1, v.m2, v.v1, v.v2) / (v.m1 + v.m2))).why || '', /Energy conservation does not hold|Start from momentum/);
    const pp = p.steps.find(s => s.key === 'p');
    if (v.v2 < 0) { assert.match(M.diagnose(pp.cell, v.m1 * v.v1 - v.m2 * v.v2).why, /negative/); signSeen = true; }
  }
  assert.ok(signSeen);
  for (let i = 1; i < 40; i++) {
    const p = C.generate(M.rng(i), ctx, 'impulse'), f = p.figure;
    if (f.shape === 'rect') continue;
    assert.match(M.diagnose(p.steps[0].cell, f.dir * f.Fm * f.dt).why, /area/);
    break;
  }
});

test('the shipped data passes, and the validator catches planted mistakes', () => {
  const map = loadMap(), d = data();
  assert.deepEqual(check(d, map), []);
  const orig = C.generate;
  try {
    C.generate = (r, c, t) => { const p = orig(r, c, t); if (p.type === 'sticky') p.steps[1].cell.answer *= 1.1; return p; };
    assert.ok(check(d, map).some(e => /step vf/.test(e)));
    C.generate = (r, c, t) => { const p = orig(r, c, t); if (p.type === 'bars') p.steps[0].cells[5].answer += 1; return p; };
    assert.ok(check(d, map).some(e => /bar fT/.test(e)));
    C.generate = (r, c, t) => { const p = orig(r, c, t); if (p.type === 'ke') p.steps[2].correct = 1 - p.steps[2].correct; return p; };
    assert.ok(check(d, map).some(e => /step cons keyed/.test(e)));
  } finally { C.generate = orig; }
});

/* Depth (tools v2, 2026-12-22): every kind of problem has its own deep pool. Over 3000 seeds, at least 300 different
   problems and, where the last step is a number, at least 100 different final answers (to 4 significant figures).
   And no "a 8", "a 11", "a 18" or "a 80" anywhere a student reads. */
const AN_RE = /\b[Aa] (8|11|18|8\d)(\b|\.)/;
function allText(p){ return [p.text, ...(p.solution || []), ...p.steps.map(x => [x.label, x.hint || '', ...(x.why || []), ...(((x.cell && x.cell.mistakes) || []).map(m => m.why)), ...(x.options || [])].join(' '))].join(' '); }
test('collision-lab: every kind has a deep pool of problems and of final answers', () => {
  for (const c of data().contexts) for (const t of c.types) {
    const probs = new Set(), finals = new Set();
    for (let s = 1; s <= 3000; s++) {
      const p = C.generate(M.rng(s), c, t); probs.add(JSON.stringify(p.values) + '|' + p.text);
      const nums = p.steps.filter(x => x.cell); if (nums.length) finals.add(Number(nums[nums.length - 1].cell.answer).toPrecision(4));
      if (s <= 600) { const bad = allText(p).match(AN_RE); assert.ok(!bad, `${c.id}:${t} seed ${s}: "a" before a number said with a vowel: ${bad && bad[0]}`); }
    }
    assert.ok(probs.size >= 300, `${c.id}:${t} has only ${probs.size} different problems`);
    if (finals.size) assert.ok(finals.size >= 100, `${c.id}:${t} has only ${finals.size} different final answers`);
  }
});

test('collision-lab: Momentum or energy? draws from a wide set of situations, both answers keyed often', () => {
  const c = data().contexts.find(x => x.types.includes('choose')), seen = new Set(); let mom = 0, n = 0;
  for (let s = 1; s <= 3000; s++) { const p = C.generate(M.rng(s), c, 'choose'); p.values.picks.forEach(i => { seen.add(i); n++; if (C.CHOOSE[i].c === 0) mom++; }); }
  assert.ok(seen.size >= 40, `only ${seen.size} situations`);
  assert.ok(mom / n > 0.3 && mom / n < 0.7, `momentum keyed ${mom} of ${n}`);
});
test('collision-lab: momentum bar charts have many different answers', () => {
  for (const c of data().contexts.filter(x => x.types.includes('bars'))) {
    const ans = new Set(); for (let s = 1; s <= 3000; s++) { const v = C.generate(M.rng(s), c, 'bars').values; ans.add([v.kind, v.pA, v.pB, v.fA, v.fB].join()); }
    assert.ok(ans.size >= 40, `${c.id}: only ${ans.size} different bar charts`);
  }
});

/* Review fixes (2026-12-22, docs/tools-v2-reviews/phys-lean2-review-2026-12-22.md). */
const PERSON = /skater|astronaut|skateboarder|person|goalie|child/i;
const SOURCE = [[/spring released/i, /spring's stored elastic energy/], [/cannon/i, /gunpowder's chemical energy/], [/firework/i, /chemical energy of the explosive/],
  [/rocket stage/i, /energy of the separation/], [/nucleus/i, /nuclear energy/]];
test('collision-lab: Momentum or energy? names the energy source of each situation (must fix 2)', () => {
  for (const c of C.CHOOSE) {
    if (/muscles/.test(c.w)) assert.ok(PERSON.test(c.t), `muscles named for: ${c.t}`);
    for (const [sit, src] of SOURCE) if (sit.test(c.t)) assert.ok(src.test(c.w), `${c.t} → ${c.w}`);
  }
  const seen = new Set();
  for (let s = 1; s <= 4000; s++) {
    const p = C.generate(M.rng(s), ctx, 'choose');
    for (const st of p.steps.filter(x => /^q\d/.test(x.key))) {
      seen.add(st.label);
      st.why.forEach(w => { if (/muscles/.test(w)) assert.ok(PERSON.test(st.label), `seed ${s}: muscles named for: ${st.label}`); });
      for (const [sit, src] of SOURCE) if (sit.test(st.label)) assert.ok(st.why.every(w => src.test(w)), `seed ${s}: ${st.label}`);
    }
  }
  assert.equal(seen.size, C.CHOOSE.length, 'every situation is drawn');
});
test('collision-lab: Explode takeaway: equal masses leave at the same speed (must fix 4)', () => {
  for (const m of [0.25, 0.5, 1, 1.5]) { const t = C.explodeTake(m, m); assert.ok(/same speed/.test(t) && !/lighter/.test(t), t); }
  assert.ok(/lighter one moves faster/.test(C.explodeTake(0.5, 1)));
  assert.ok(/lighter one moves faster/.test(C.explodeTake(1, 0.5)));
  const src = readFileSync(new URL('../../physics/assets/tools/collision-lab.js', import.meta.url), 'utf8');
  assert.ok(/C\.explodeTake\(st\.explode\.mA, st\.explode\.mB\)/.test(src) && !/the lighter one moves faster/.test(src), 'the page uses the model\'s takeaway');
});
test('collision-lab: printed momenta and energies agree as written; impulse speeds stay those of a lab cart', () => {
  const dec = t => (t.split('.')[1] || '').length, n = t => Number(t.replace('−', '-'));
  const diffOK = (a, b, d) => (n(a) - n(b)).toFixed(Math.max(dec(a), dec(b))) === d.replace('−', '-');
  for (let s = 1; s <= 4000; s++) {
    let p = C.generate(M.rng(s), ctx, 'ke'), sol = p.solution.join(' ');
    const mo = sol.match(/Momentum: ([−\d.]+) kg·m\/s before, ([−\d.]+) kg·m\/s after: conserved/);
    assert.ok(mo && mo[1] === mo[2], `seed ${s}: ${mo && mo[0]}`);
    const K = sol.match(/K before = .* = ([\d.]+) J \(.*K after = ([\d.]+) J\. (They agree|K went down by ([\d.]+) − ([\d.]+) = ([\d.]+) J)/);
    assert.ok(K, `seed ${s}: ${sol}`);
    if (K[3] === 'They agree') assert.equal(K[1], K[2], `seed ${s}: elastic but ${K[1]} and ${K[2]}`);
    else { assert.equal(K[4], K[1]); assert.equal(K[5], K[2]); assert.ok(diffOK(K[4], K[5], K[6]), `seed ${s}: ${K[0]}`); }
    p = C.generate(M.rng(s), ctx, 'sticky'); sol = p.solution.join(' ');
    const S = sol.match(/K before = ([\d.]+) J; K after = .* = ([\d.]+) J\. ([\d.]+) − ([\d.]+) = ([\d.]+) J became/);
    if (!/× 10/.test(sol)) assert.ok(S && S[1] === S[3] && S[2] === S[4] && diffOK(S[3], S[4], S[5]), `seed ${s}: ${sol}`);
    p = C.generate(M.rng(s), ctx, 'onefinal'); sol = p.solution.join(' ');
    const O = sol.match(/K before ([\d.]+) J, K after ([\d.]+) J: (the same|less)/);
    assert.ok(O, `seed ${s}: ${sol}`); if (O[3] === 'the same') assert.equal(O[1], O[2], `seed ${s}: ${O[0]}`);
    p = C.generate(M.rng(s), ctx, 'impulse');
    const v = p.values, J = v.shape === 'tri' ? 0.5 * v.Fm * v.dt : v.shape === 'rect' ? v.Fm * v.dt : v.Fm * v.dt * 0.75;
    assert.ok(J / v.m <= 4 + 1e-9 && Math.abs(v.v0 + v.dir * J / v.m) <= 4 + 1e-9, `seed ${s}: Δv ${J / v.m}, v_f ${v.v0 + v.dir * J / v.m}`);
  }
});
