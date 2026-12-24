/* Symbolic steps: its model (precalculus/assets/tools/math/symbolic-steps.js) and its
   validator (scripts/lib/apprecalc-tool-checks/symbolic-steps.mjs). OWNED BY THIS
   TOOL ONLY (builder T2). The shipped data passes (300 problems per context,
   every key rebuilt from the problem's parameters); the page entry is wired;
   hand values; same seed same problem; the named Q4 slips (a log rule run
   backward, the impossible root of a quadratic in e^x, a domain-rejected log
   root, an angle outside the principal range, tan^-1 as 1/tan, a missed
   second solution); planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, exploreProblems } from '../lib/apprecalc-tool-checks/symbolic-steps.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';
import { printProblems } from './apprecalc-tools-v2-print.mjs';

const { M, model } = runtime('symbolic-steps');
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'symbolic-steps.json'), 'utf8'));
const gen = (kind, i) => model.generate(M.rng(i), { id: kind, topic: 't', kind });
const step = (p, k) => p.steps.find(s => s.key === k);

test('symbolic-steps: the page entry is wired and the shipped data passes its validator', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'symbolic-steps');
  assert.ok(entry && entry.studio === true && entry.topic === data().topic && entry.kind === 'drill');
  assert.ok(!model.stub);
  assert.deepEqual(check(data(), loadMap()), []);
  // the trig contexts unlock with Unit 3
  const map = loadMap();
  for (const c of data().contexts.filter(c => /trig/.test(c.kind))) assert.equal(map.topicById(c.topic).chapter, 'unit-3');
});

test('symbolic-steps: hand values and the Explore checker', () => {
  assert.deepEqual(exploreProblems(model), []);
  assert.equal(model.ang(4, 6).s, '2pi/3'); assert.equal(model.ang(-1, 4).t, '-\\frac{\\pi}{4}');
  // ln(x^2) and 2 ln x: equal for x > 0 only
  const r = model.compareForms('ln(x^2)', '2ln(x)', [-3, 3]);
  assert.equal(r.pieces.length, 2); assert.equal(r.pieces[0].s, 'a'); assert.equal(r.pieces[1].s, 'same');
});

test('symbolic-steps: same seed, same problem; the named slips', () => {
  for (const kind of model.KINDS) assert.equal(JSON.stringify(gen(kind, 11)), JSON.stringify(gen(kind, 11)), kind);
  const seen = { neg: 0, two: 0, tan: 0 };
  for (let i = 1; i < 150; i++) {
    const l = gen('single-log', i), B = step(l, 'B');
    assert.match(M.diagnoseExpr(B.cell, B.cell.expr.mistakes[0].expr).why, /PRODUCT, not of a sum/);
    const q = gen('quad-ex', i), cnt = step(q, 'count');
    if (q.values.u1 * q.values.u2 < 0) { seen.neg++; assert.match(M.diagnose(cnt.cell, 2).why, /no solution: \$[^$]+ > 0\$/); }
    else seen.two++;
    const g = gen('log-eq', i);
    if (g.values.form === 'sum') assert.match(M.diagnose(step(g, 'x').cell, g.values.x2).why, /Reject it/);
    else assert.match(M.diagnose(step(g, 'count').cell, 1).why, /loses a solution/);
    const t = gen('trig-eq', i);
    if (step(t, 'count').cell.answer >= 2) assert.match(M.diagnose(step(t, 'count').cell, 1).why, /another angle|two full turns/);
    const v = gen('inv-trig', i);
    if (v.values.fn === 'arctan') { seen.tan++; const val = model.VAL[v.values.key].v; assert.match(M.diagnose(step(v, 'v').cell, 1 / Math.tan(val)).why || '', /INVERSE function/); }
    if (v.values.fn === 'arcsin' && v.values.ang < 0) assert.match(M.diagnose(step(v, 'v').cell, Math.PI - v.values.ang).why, /outside the range/);
  }
  assert.ok(seen.neg > 20 && seen.two > 20 && seen.tan > 10);
  // a typed exact answer is graded right: ln(3), 4pi/3
  let si = 1; while (!step(gen('quad-ex', si), 'x1')) si++;
  const q = gen('quad-ex', si), x1 = step(q, 'x1');
  assert.ok(M.diagnose(x1.cell, Math.log(Math.min(...[q.values.u1, q.values.u2].filter(u => u > 0))) / (q.values.B === 'e' ? 1 : Math.log(q.values.B))).ok);
});

test('symbolic-steps: a planted wrong key is caught', () => {
  const real = model.generate, map = loadMap(), d = data();
  try {
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'quad-ex') step(p, 'count').cell.answer = 2, step(p, 'count').cell.mistakes = []; return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'quad-ex') }, map).some(e => /real solutions|own key/.test(e)));
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'single-log') { const B = step(p, 'B'); B.cell.expr.answer = B.cell.expr.mistakes[0].expr; B.cell.expr.mistakes = []; } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'single-log') }, map).some(e => /single log/.test(e)));
  } finally { model.generate = real; }
});

/* Tools v2 (docs/tools-v2-pcalc-symbolic-steps-brief.md): depth per kind, clean exact forms, keys not given away,
   and the Explore data (every safe move keeps every solution; every tempting move changes them; the check ends on the
   original's solutions; each rewrite's takeaway agrees with the stretches compareForms finds). */
const allText = p => [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why), ...((s.cell && s.cell.expr && s.cell.expr.mistakes) || []).map(m => m.why)])];

test('symbolic-steps v2: every kind has depth (distinct problems and answer sets in 6000 seeds)', () => {
  const FLOOR = { 'single-power': [600, 100], 'single-log': [280, 90], 'exp-eq': [600, 40], 'log-eq': [300, 120], 'quad-ex': [150, 100], 'inv-trig': [500, 60], 'trig-eq': [300, 40], 'trig-factor': [200, 40], 'trig-id': [250, 40] };
  for (const kind of model.KINDS) {
    const P = new Set(), A = new Set();
    for (let i = 1; i <= 6000; i++) { const p = gen(kind, i); P.add(p.text + JSON.stringify(p.values)); A.add(JSON.stringify(p.steps.map(s => s.kind === 'expr' ? s.cell.expr.answer : s.kind === 'choice' ? s.options[s.correct] : +(+s.cell.answer).toFixed(6)))); }
    const [fp, fa] = FLOOR[kind];
    assert.ok(P.size >= fp, `${kind}: ${P.size} distinct problems, floor ${fp}`);
    assert.ok(A.size >= fa, `${kind}: ${A.size} distinct answer sets, floor ${fa}`);
  }
});

test('symbolic-steps v2: exact forms print cleanly and counts are not a giveaway', () => {
  const bad = [], counts = {};
  for (const kind of model.KINDS) for (let i = 1; i <= 800; i++) {
    const p = gen(kind, i);
    bad.push(...printProblems(allText(p)).map(x => `${kind} seed ${i}: ${x}`));
    const c = p.steps.find(s => s.key === 'count'); if (c) (counts[kind] = counts[kind] || new Set()).add(c.cell.answer);
  }
  assert.deepEqual(bad.slice(0, 12), []);
  for (const k of ['log-eq', 'quad-ex', 'trig-eq', 'trig-factor']) assert.ok(counts[k].size >= 2, `${k}: the number of solutions is always ${[...counts[k]]}`);
  assert.ok(counts['trig-eq'].size >= 3 && counts['trig-factor'].size >= 3 && counts['quad-ex'].size === 3);
});

test('symbolic-steps v2: Explore, every equation and every rewrite', () => {
  const near = (a, b) => Math.abs(a - b) < 1e-4;
  const same = (A, B) => A.length === B.length && A.every((x, i) => near(x, B[i]));
  for (const E of model.EQS) {
    const orig = model.crossings(E.L, E.R, E.win);
    assert.ok(orig.length >= 1, E.id);
    let cur = orig;
    E.stages.forEach((st, i) => {
      assert.ok(st.some(m => m.ok), `${E.id} stage ${i}: no safe move`);
      for (const m of st) {
        const cr = model.crossings(m.L, m.R, E.win);
        assert.ok(m.rule && m.rule.split(' ').length <= 3, `${E.id}: rule "${m.rule}" is not 1 to 3 words`);
        if (m.ok) {
          // a safe move never loses a solution of the original
          assert.ok(orig.every(x => cr.some(y => near(x, y))), `${E.id} stage ${i} ${m.rule}: loses a solution`);
          if (m.final) assert.ok(same(cr, orig), `${E.id}: the check does not end on the original's solutions`);
          for (const [x] of m.reject || []) assert.ok(cur.some(y => near(x, y)) && !orig.some(y => near(x, y)), `${E.id}: rejects ${x}, not a candidate`);
        } else assert.ok(!same(cr, orig) || m.rule === 'Keep both', `${E.id} stage ${i} ${m.rule}: a tempting move that changes nothing`);
      }
      cur = model.crossings(st.find(m => m.ok).L, st.find(m => m.ok).R, E.win);
    });
    assert.ok(E.stages[E.stages.length - 1].some(m => m.ok && m.final), `${E.id}: no final check`);
  }
  for (const F of model.FORMS) for (const R of F.rw) {
    const c = model.compareForms(F.e, R.e, F.win), kinds = new Set(c.pieces.filter(p => p.b - p.a > (F.win[1] - F.win[0]) * 0.01).map(p => p.s));
    assert.ok(c.ok, `${F.id} ${R.e}`);
    if (/for every x/.test(R.take)) assert.ok(!kinds.has('diff') && !kinds.has('b'), `${F.id} ${R.e}: "for every x" but they differ`);
    if (/only for/.test(R.take)) assert.ok(kinds.has('same') && kinds.size > 1, `${F.id} ${R.e}: "only for" without both`);
    assert.ok(R.p.length <= 22 && F.p.length <= 22, `${F.id}: a label is long`);
  }
});

test('symbolic-steps v2: a choice key is not the single longest or shortest option', () => {
  const pl = o => o.replace(/\$|\\[a-z]+/g, '');
  let n = 0, long = 0, short = 0;
  for (let i = 1; i <= 600; i++) for (const s of gen('single-log', i).steps.filter(s => s.kind === 'choice')) {
    const L = s.options.map(o => pl(o).length), mx = Math.max(...L), mnn = Math.min(...L); n++;
    if (L[s.correct] === mx && L.filter(l => l === mx).length === 1) long++;
    if (L[s.correct] === mnn && L.filter(l => l === mnn).length === 1) short++;
  }
  assert.ok(long / n < 0.5 && short / n < 0.5, `longest ${long}, shortest ${short} of ${n}`);
});

/* Review fix M2 (docs/tools-v2-reviews/pcalc2-review-2026-12-23.md): a single cosine is graded as cos(A) against
   cos(key), so A or −A is right (cosine is even); a single sine takes π − A, a single tangent A + π. The slip with
   the wrong sign inside is still wrong, and the original expression typed back is refused by its form. */
test('symbolic-steps M2: cos(A) or cos(−A) both right; equal single functions right; slips and the original wrong', () => {
  const G = runtime('symbolic-steps').Expr;
  const seen = { 'dif-cos': 0, 'sum-cos': 0, 'dbl-cos': 0, 'sum-sin': 0, tan: 0 };
  for (let i = 1; i <= 3000; i++) {
    const p = gen('trig-id', i), V = p.values, A = step(p, 'A'), key = A.cell.expr.answer;
    const inner = /^\w+\((.*)\)$/.exec(key)[1], fn = /^(\w+)\(/.exec(key)[1];
    assert.ok(G.grade(A.cell, key).correct, `seed ${i}: the key ${key} is not graded right`);
    if (fn === 'cos') {
      assert.ok(G.grade(A.cell, `cos(-(${inner}))`).correct, `seed ${i}: cos(−A) for ${key} is graded wrong`);
      if (V.id === 'dif-cos') {
        assert.ok(G.grade(A.cell, `cos(pi/${V.K} - ${V.a === 1 ? '' : V.a}x)`).correct, `seed ${i}: π/K − ax is graded wrong`);
        assert.ok(!G.grade(A.cell, `cos(${V.a === 1 ? '' : V.a}x + pi/${V.K})`).correct, `seed ${i}: the wrong sign inside is graded right`);
      }
      seen[V.id]++;
    }
    if (V.id === 'sum-sin') { assert.ok(G.grade(A.cell, `sin(pi - (${inner}))`).correct); seen['sum-sin']++; }
    if (fn === 'tan') { assert.ok(G.grade(A.cell, `tan(${inner} + pi)`).correct); seen.tan++; }
    // recheck 2026-12-23: the asked function is enforced (an equal sine is not "a single cosine")
    if (fn === 'cos') assert.ok(!G.grade(A.cell, `sin(pi/2 - (${inner}))`).correct, `seed ${i}: a sine is accepted for a single cosine`);
    if (fn === 'sin') assert.ok(!G.grade(A.cell, `cos(pi/2 - (${inner}))`).correct, `seed ${i}: a cosine is accepted for a single sine`);
    if (fn === 'tan') assert.ok(!G.grade(A.cell, `cot(pi/2 - (${inner}))`).correct, `seed ${i}: a cotangent is accepted for a single tangent`);
    for (const m of A.cell.expr.mistakes || []) assert.ok(!G.grade(A.cell, m.expr).correct, `seed ${i}: the slip ${m.expr} is graded right`);
    // typing the original back is equal in value but not a single function
    if (V.id === 'dif-cos') { const a = V.a === 1 ? '' : V.a; assert.ok(!G.grade(A.cell, `cos(${a}x)cos(pi/${V.K}) + sin(${a}x)sin(pi/${V.K})`).correct); }
  }
  for (const k in seen) assert.ok(seen[k] > 30, `${k}: only ${seen[k]} problems`);
});

test('symbolic-steps M2: the validator catches a single function key that is not equal to the original', () => {
  const real = model.generate, map = loadMap(), d = data();
  try {
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'trig-id') { const A = step(p, 'A'); A.cell.expr.answer = A.cell.expr.answer.replace(/\)$/, '+1)'); } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'trig-id') }, map).some(e => /k times the single function/.test(e)));
  } finally { model.generate = real; }
});
