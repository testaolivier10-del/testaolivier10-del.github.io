/* Polar graphs: its model (precalculus/assets/tools/math/polar-graphs.js) and its
   validator (scripts/lib/apprecalc-tool-checks/polar-graphs.mjs). OWNED BY THIS
   TOOL ONLY (builder T4). The page entry; same seed, same problem; the
   curves' shapes, pieces and conversions against hand values; every drill
   key against an independent computation; the named slips (negative r,
   tan⁻¹ in the wrong quadrant, degrees, the rate of |r| for the rate of r)
   and no calculus wording; the shipped data passing; planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, curveProblems, rOf } from '../lib/apprecalc-tool-checks/polar-graphs.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('polar-graphs');
const PI = Math.PI;
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'polar-graphs.json'), 'utf8'));
const plain = s => String(s).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '');
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

test('polar-graphs: page entry wired to its topic; the model is built', () => {
  assert.ok(model && !model.stub, 'ApPrecalcMath.polarGraphs is the built model');
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'polar-graphs');
  assert.ok(entry && entry.studio === true && entry.topic === data().topic);
  assert.ok(loadMap().topicById(entry.topic));
});

test('polar-graphs: the shipped data passes its validator (300 problems per context, keys recomputed)', () => {
  assert.deepEqual(check(data(), loadMap()), []);
});

test('polar-graphs: curves, pieces and conversions match hand values', () => {
  assert.deepEqual(curveProblems(model), []);
  const rose = model.curve({ fam: 'rose', a: 3, n: 2, trig: 'cos' });
  assert.equal(rose.shape, '4-petal rose');
  assert.equal(model.curve({ fam: 'rose', a: 3, n: 3, trig: 'sin' }).shape, '3-petal rose');
  assert.equal(model.curve({ fam: 'limacon', a: 1, b: 2, trig: 'cos' }).shape, 'limaçon with an inner loop');
  assert.equal(model.curve({ fam: 'limacon', a: 2, b: -2, trig: 'sin' }).shape, 'cardioid');
  assert.equal(model.curve({ fam: 'limacon', a: 3, b: 1, trig: 'cos' }).maxR, 4);
  // r = 1 + 2cos θ: r < 0 on (2π/3, 4π/3); |r| grows on (2π/3, π) (r < 0 and falling)
  const lim = model.curve({ fam: 'limacon', a: 1, b: 2, trig: 'cos' }), ps = model.pieces(lim);
  assert.deepEqual([...ps.map(p => p.dist)], ['toward', 'away', 'toward', 'away']);
  assert.ok(near(ps[1].a, 2 * PI / 3) && near(ps[1].b, PI) && ps[1].rs === -1 && ps[1].ds === -1);
  // the point (−1, √3) is (2, 2π/3); (r, θ) = (−2, π/6) is (−√3, −1)
  const [r, t] = model.polar(-1, Math.sqrt(3));
  assert.ok(near(r, 2) && near(t, 2 * PI / 3));
  const [x, y] = model.rect(-2, PI / 6);
  assert.ok(near(x, -Math.sqrt(3)) && near(y, -1));
  assert.equal(model.piText(10), '5π/6'); assert.equal(model.piTex(3), '\\frac{\\pi}{4}'); assert.equal(model.piText(24), '2π');
  assert.equal(model.eTyped(model.rExact({ fam: 'limacon', a: 2, b: -2, trig: 'cos' }, 2)), '2 - sqrt(3)');
  assert.ok(near(model.eVal(model.rExact({ fam: 'rose', a: 4, n: 3, trig: 'sin' }, 1)), 4 * Math.sin(PI / 4)));
});

test('polar-graphs: same seed, same problem; keys against independent values; the slips are named', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(model.generate(M.rng(11), ctx).text, model.generate(M.rng(11), ctx).text, kind);
  }
  let neg = 0, trap = 0, quad = 0;
  for (let i = 1; i <= 200; i++) {
    const c = model.generate(M.rng(i), { id: 'convert', topic: 't', kind: 'convert' }), v = c.values, th = v.k * PI / 12;
    if (c.variant === 'toRect') {
      const xs = c.steps.find(s => s.key === 'x');
      assert.ok(near(xs.cell.answer, v.r * Math.cos(th)));
      if (v.r < 0) { neg++; assert.ok(M.diagnose(xs.cell, -xs.cell.answer).why.includes('opposite')); }
    } else {
      const ts = c.steps.find(s => s.key === 't'), raw = Math.atan(v.y / v.x);
      assert.ok(near(ts.cell.answer, Math.atan2(v.y, v.x) < 0 ? Math.atan2(v.y, v.x) + 2 * PI : Math.atan2(v.y, v.x)));
      if (v.q === 2 || v.q === 3) { quad++; assert.match(plain(M.diagnose(ts.cell, raw).why), /add π/); }
      assert.match(plain(M.diagnose(ts.cell, v.k * 15).why), /degrees/);
    }
    const r = model.generate(M.rng(i), { id: 'rates', topic: 't', kind: 'rates' }), rv = r.values, f = rOf(rv.spec);
    const t1 = rv.k1 * PI / 12, t2 = rv.k2 * PI / 12, avg = r.steps.find(s => s.key === 'avg');
    assert.ok(near(avg.cell.answer, (f(t2) - f(t1)) / (t2 - t1)));
    assert.match(plain(M.diagnose(avg.cell, f(t2) - f(t1)).why), /Divide by the change in/);
    if (!rv.pos) { trap++; assert.match(plain(M.diagnose(avg.cell, (Math.abs(f(t2)) - Math.abs(f(t1))) / (t2 - t1)).why), /distance/); }
    for (const p of [c, r]) for (const s of p.steps) for (const m of (s.cell && s.cell.mistakes) || []) assert.doesNotMatch(plain(m.why), /derivative|antiderivative|instantaneous/i);
  }
  assert.ok(neg > 5 && trap > 5 && quad > 5, `negative r ${neg}, negative-r rates ${trap}, quadrant II/III ${quad}`);
  // the shared sign message (which names a derivative) never shows: a sign slip has this tool's words
  const g = model.generate(M.rng(5), { id: 'graph', topic: 't', kind: 'graph' }), rs = g.steps.find(s => s.key === 'r');
  assert.doesNotMatch(plain(M.diagnose(rs.cell, -rs.cell.answer).why), /derivative/);
});

test('polar-graphs: a planted wrong key is caught', () => {
  const real = model.generate;
  model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'rates') { const s = p.steps.find(x => x.key === 'avg'); s.cell.answer = p.values.r2 - p.values.r1; s.cell.mistakes = []; } return p; };
  try { const d = data(); assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'rates') }, loadMap()).some(e => /average rate keyed/.test(e))); }
  finally { model.generate = real; }
  model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'graph') { const s = p.steps.find(x => x.key === 'shape'); [s.options[0], s.options[1]] = [s.options[1], s.options[0]]; } return p; };
  try { const d = data(); assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'graph') }, loadMap()).some(e => /shape key/.test(e))); }
  finally { model.generate = real; }
  assert.ok(check({ ...data(), curves: ['spiral'] }, loadMap()).some(e => /unknown curve/.test(e)));
});

/* Tools v2 (docs/tools-v2-pcalc-polar-graphs-brief.md): depth per kind, clean forms, every Explore curve's zeros and
   pieces (r = 0 at the zeros the board marks; on a piece r keeps its sign and direction). */
import { printProblems } from './apprecalc-tools-v2-print.mjs';
test('polar-graphs v2: depth, clean forms and the Explore curves', () => {
  const { M: M2, model: PG } = runtime('polar-graphs');
  const g2 = (k, i) => PG.generate(M2.rng(i), { id: k, topic: 't', kind: k });
  const strs = p => [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why)])];
  const FLOOR = { convert: [150, 120], graph: [800, 200], rates: [1200, 150] }, bad = [];
  for (const kind of PG.KINDS) {
    const P = new Set(), A = new Set();
    for (let i = 1; i <= 6000; i++) { const p = g2(kind, i); P.add(p.text + JSON.stringify(p.values)); A.add(JSON.stringify(p.steps.map(s => s.kind === 'choice' ? s.options[s.correct] : +(+s.cell.answer).toFixed(6)))); if (i <= 500) bad.push(...printProblems(strs(p)).map(x => `${kind} ${i}: ${x}`)); }
    assert.ok(P.size >= FLOOR[kind][0], `${kind}: ${P.size} distinct problems`);
    assert.ok(A.size >= FLOOR[kind][1], `${kind}: ${A.size} distinct answer sets`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
  const d = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'polar-graphs.json'), 'utf8'));
  assert.ok(d.curves.length >= 8 && d.curves.every(id => PG.PRESETS[id]));
  for (const id of d.curves) {
    const C = PG.curve(PG.PRESETS[id].spec);
    for (const pc of PG.pieces(C)) for (let k = 1; k < 10; k++) {
      const t = pc.a + (pc.b - pc.a) * k / 10, r = C.f(t), h = 1e-5, up = C.f(t + h) > C.f(t - h);
      if (Math.abs(r) > 1e-6) assert.equal(Math.sign(r), pc.rs, `${id}: sign of r on a piece`);
      assert.equal(up ? 1 : -1, pc.ds, `${id}: direction of r on a piece`);
    }
    // zeros: every sign change of r on [0, 2π) is a break of the curve
    for (let i = 0; i < 2000; i++) { const a = i / 2000 * 2 * Math.PI, b = (i + 1) / 2000 * 2 * Math.PI; if (C.f(a) * C.f(b) < 0) assert.ok(C.breaks.some(x => x > a - 1e-9 && x < b + 1e-9), `${id}: a zero of r near ${a.toFixed(3)} is not a break`); }
  }
});

/* Review fixes M1 and S6 (docs/tools-v2-reviews/pcalc2-review-2026-12-23.md). M1: a cardioid is a limaçon without an
   inner loop, so that option was also true; every limaçon shape option is now judged by an independent reading of r
   (an inner loop iff r < 0 somewhere, a cardioid iff min |r| = 0 and r ≥ 0, "never passes through the pole" iff
   min |r| > 0), and exactly one option is true. S6: no rates interval has r = 0 at an end, so "r > 0 on the interval"
   holds on the closed interval, and exactly one reason option is true by a dense scan. */
test('polar-graphs M1: one true shape option for every limaçon (cardioids included); S6: one true reason on the closed interval', () => {
  const truth = (opt, f) => {
    let mn = Infinity, neg = false; for (let i = 0; i <= 20000; i++) { const y = f(2 * PI * i / 20000); mn = Math.min(mn, Math.abs(y)); if (y < -1e-9) neg = true; }
    if (/inner loop/.test(opt)) return neg;
    if (/cardioid/.test(opt)) return !neg && mn < 1e-6;
    if (/never passes through the pole/.test(opt)) return !neg && mn > 1e-6;   // r < 0 somewhere means r crosses 0
    if (/rose/.test(opt)) return false;
    throw new Error('unread option ' + opt);
  };
  let card = 0, lim = 0;
  for (let i = 1; i <= 3000; i++) {
    const p = model.generate(M.rng(i), { id: 'graph', topic: 't', kind: 'graph' }), v = p.values;
    if (v.spec.fam !== 'limacon') continue;
    const s = p.steps.find(t => t.key === 'shape'), f = rOf(v.spec), opts = s.options.map(plain);
    assert.ok(!opts.some(o => /without an inner loop/.test(o)), `seed ${i}: the old wording is back`);
    const T = opts.map(o => truth(o, f));
    assert.equal(T.filter(Boolean).length, 1, `seed ${i}: ${opts.filter((o, j) => T[j]).join(' | ')} are all true`);
    assert.ok(T[s.correct], `seed ${i}: the key is not the true option`);
    lim++; if (/cardioid/.test(opts[s.correct])) card++;
  }
  assert.ok(card > 20 && lim > 200, `cardioids ${card}, limaçons ${lim}`);
  for (let i = 1; i <= 3000; i++) {
    const p = model.generate(M.rng(i), { id: 'rates', topic: 't', kind: 'rates' }), v = p.values, f = rOf(v.spec), t1 = v.k1 * PI / 12, t2 = v.k2 * PI / 12;
    assert.ok(Math.abs(f(t1)) > 1e-9 && Math.abs(f(t2)) > 1e-9, `seed ${i}: r = 0 at an end of the interval`);
    let pos = true, negv = true, up = true, down = true, prev = f(t1);
    for (let j = 0; j <= 400; j++) { const t = t1 + (t2 - t1) * j / 400, y = f(t); if (!(y > 0)) pos = false; if (!(y < 0)) negv = false; if (j) { if (y < prev - 1e-12) up = false; if (y > prev + 1e-12) down = false; } prev = y; }
    const s = p.steps.find(t => t.key === 'reason'), opts = s.options.map(plain);
    const T = opts.map(o => (/r\s*(>|&gt;)\s*0/.test(o) ? pos : negv) && (/is increasing/.test(o) ? up : down));
    assert.equal(T.filter(Boolean).length, 1, `seed ${i}: ${opts.join(' | ')}`);
    assert.ok(T[s.correct], `seed ${i}: the key is not the true reason`);
  }
});
