/* Polar lab: its model (calculus-bc/assets/tools/math/polar-lab.js), page script and validator
   (scripts/lib/apcalcbc-tool-checks/polar-lab.mjs). OWNED BY THIS TOOL ONLY (builder T2).
   The shipped data passes (300 problems per context, keys recomputed from the givens); the frame
   and curve list are checked; polar areas against their closed forms and a numeric integral (the
   cardioid 6π, a petal 3π/4, the limaçon's inner loop π − 3√3/2); dy/dx in polar; toward or away
   from the sign of r·dr/dθ; same seed same problem; the named slips (the ½ dropped, r not squared,
   (R − r)², dr/dθ as the slope); a planted wrong key caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
process.env.APCALC_COURSE = 'bc';
const { loadMap, ROOT } = await import('../lib/apcalc-build.mjs');
const { runtime } = await import('../lib/apcalcbc-tool-checks/_shared.mjs');
const { check, curveProblems } = await import('../lib/apcalcbc-tool-checks/polar-lab.mjs');

const { M, Expr, model } = runtime('polar-lab');
const data = () => JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'polar-lab.json'), 'utf8'));
const close = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const S = (p, k) => p.steps.find(s => s.key === k);
const PI = Math.PI;

test('polar-lab: the shipped data passes its validator (300 problems per context, keys recomputed)', () => {
  assert.deepEqual(check(data(), loadMap()), []);
});

test('polar-lab: the page script parses, pages.json names the topic, the frame and curve list are checked', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'calculus-bc', 'assets', 'tools', 'polar-lab.js'), 'utf8')));
  const pages = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'pages.json'), 'utf8'));
  assert.equal(pages.tools.find(t => t.slug === 'polar-lab').topic, 'polar-derivatives');
  const map = loadMap(), d = { ...data(), contexts: [] };
  assert.ok(check({ ...d, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...d, curves: [{ id: 'nope', topic: 'polar-derivatives' }] }, map).some(e => /unknown curve/.test(e)));
  assert.ok(check({ ...d, curves: [{ id: 'moon', topic: 'polar-derivatives' }] }, map).some(e => /polar-area-between/.test(e)));
  assert.ok(check({ ...d, contexts: [{ id: 'x', topic: 'polar-derivatives', kind: 'area' }] }, map).some(e => /belongs to topic/.test(e)));
});

test('polar-lab: areas against closed forms and a numeric integral; slopes; toward or away', () => {
  assert.deepEqual(curveProblems(model, Expr), []);
  const C = model.CURVES;
  assert.ok(close(model.area(C.cardioid, 0, 2 * PI), 6 * PI));
  assert.ok(close(model.area(C.rose3, 0, PI / 3), 3 * PI / 4));
  assert.ok(close(model.area(C.rose3, 0, PI), 9 * PI / 4));
  assert.ok(close(model.area(C.limacon, 2 * PI / 3, 4 * PI / 3), PI - 3 * Math.sqrt(3) / 2));
  assert.ok(close(model.area(C.limacon, 0, 2 * PI), 3 * PI));                 // the inner loop counted twice
  for (const id of model.PORDER) { const p = model.PAIRS[id], L = model.limits(p); assert.ok(close(model.area(p, L[0].v, L[1].v), p.exact)); }
  // a polar area against a plain midpoint sum of ½r²
  const f = Expr.fn(C.rose4.r, ['theta']); let s = 0; const n = 50000, h = (PI / 2) / n;
  for (let i = 0; i < n; i++) { const r = f(-PI / 4 + (i + 0.5) * h); s += r * r / 2 * h; }
  assert.ok(close(model.area(C.rose4, -PI / 4, PI / 4), s, 1e-8));
  const a = model.at(C.cardioid, PI / 2);                                      // r = 2, r' = -2: slope 1
  assert.ok(close(a.slope, 1) && close(a.x, 0) && close(a.y, 2));
  assert.equal(model.motion(2, -1), 'toward');
  assert.equal(model.motion(-2, 1), 'toward');                                 // r < 0: |r| shrinks
  assert.equal(model.motion(-2, -1), 'away');
});

test('polar-lab: same seed, same problem; the slips are named', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(model.generate(M.rng(7), ctx).text, model.generate(M.rng(7), ctx).text, kind);
  }
  let negR = 0;
  for (let i = 1; i < 80; i++) {
    const ar = model.generate(M.rng(i), { id: 'a', topic: 't', kind: 'area' }), A = ar.values.area;
    assert.match(M.diagnose(S(ar, 'area').cell, 2 * A).why || '', /½|1}{2}|frac/);                  // the ½ dropped
    assert.match(String(S(ar, 'setup').why[2]), /Square/);                                          // r not squared
    const bt = model.generate(M.rng(i), { id: 'b', topic: 't', kind: 'between' });
    assert.match(String(S(bt, 'setup').why[1]), /R\^2 - r\^2|R2|squar|Square/i);                     // (R − r)²
    const co = model.generate(M.rng(i), { id: 'c', topic: 't', kind: 'coords' });
    assert.match(M.diagnose(S(co, 'dydx').cell, co.values.dr).why || '', /rate of change of/);       // dr/dθ as the slope
    if (Expr.fn(co.values.given.r, ['theta'])(co.values.th) < 0) negR++;
  }
  assert.ok(negR > 0, 'some coordinate problems have r < 0');
});

test('polar-lab: a planted wrong key is caught', () => {
  const real = model.generate;
  model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'area') { const s = S(p, 'area'); s.cell.answer *= 2; s.cell.mistakes = []; } return p; };
  try { const d = data(); assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'area') }, loadMap()).some(e => /area key/.test(e))); }
  finally { model.generate = real; }
});

/* Depth (owner 2026-12-16 and the tools v2 build 2026-12-22): every kind of practice problem draws from a generated
   pool, with a floor on distinct problems (the text and every step's question) and on distinct final answers (the
   last typed answer) over 2,000 seeds. */
test('polar-lab: every kind has depth in problems and in final answers', () => {
  const D = runtime('polar-lab'), floors = { coords: [500, 180],area: [95, 62],between: [200, 100] };
  const dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'polar-lab.json'), 'utf8'));
  for (const kind of D.model.KINDS) {
    const ctx = dat.contexts.find(c => c.kind === kind), probs = new Set(), finals = new Set();
    for (let s = 1; s <= 2000; s++) {
      const p = D.model.generate(D.M.rng(s), ctx, kind);
      probs.add(p.text + '|' + p.steps.map(x => x.label).join('|'));
      const typed = p.steps.filter(x => x.kind !== 'choice'), last = typed[typed.length - 1];
      finals.add(last.kind === 'expr' ? last.cell.expr.answer : String(Math.round(last.cell.answer * 1e6) / 1e6));
    }
    assert.ok(floors[kind], kind + ' has a floor');
    assert.ok(probs.size >= floors[kind][0], kind + ': ' + probs.size + ' distinct problems, floor ' + floors[kind][0]);
    assert.ok(finals.size >= floors[kind][1], kind + ': ' + finals.size + ' distinct final answers, floor ' + floors[kind][1]);
  }
});

test('polar-lab: every area between two curves equals its exact value, and the region is the right one', () => {
  const ctx = data().contexts.find(c => c.kind === 'between');
  for (let s = 1; s <= 1500; s++) {
    const p = model.generate(M.rng(s), ctx, 'between'), v = p.values, R = model.fn(v.given.R), r = model.fn(v.given.r);
    assert.ok(Math.abs(M.integral(t => (R(t) ** 2 - r(t) ** 2) / 2, v.a, v.b, 1e-12) - v.area) < 1e-7, 'seed ' + s);
    assert.ok(Math.abs(R(v.a) - r(v.a)) < 1e-9 && Math.abs(R(v.b) - r(v.b)) < 1e-9, 'seed ' + s + ': the limits are where they meet');
    for (let i = 1; i < 40; i++) { const t = v.a + (v.b - v.a) * i / 40; assert.ok(R(t) >= r(t) - 1e-9 && r(t) >= 0, 'seed ' + s + ': R is outside r'); }
    assert.ok(v.exact && v.exact !== '0', 'seed ' + s + ': exact value');
  }
  // the Explore regions' exact areas
  for (const id of model.ORDER) for (const g of model.CURVES[id].regions) { const L = model.limits(g); assert.ok(Math.abs(model.area(model.CURVES[id], L[0].v, L[1].v) - g.exact) < 1e-8, id + ' ' + g.id); }
});

/* Review fixes (docs/tools-v2-reviews/calcbc1-review-2026-12-23.md, should fixes). */
test('polar-lab: between is deeper, its (R − r)² slip fires and is printed with parentheses, and no region spills', () => {
  const ctx = data().contexts.find(c => c.kind === 'between'), areas = new Map(), meets = new Set();
  const tex = h => (String(h).match(/x-tex">([\s\S]*?)<\/annotation>/) || [])[1] || '';
  for (let s = 1; s <= 2000; s++) {
    const p = model.generate(M.rng(s), ctx, 'between'), v = p.values, R = model.fn(v.given.R), r = model.fn(v.given.r);
    const k = Math.round(v.area * 1e6); areas.set(k, (areas.get(k) || 0) + 1); meets.add(Math.round(v.meet * 1e6));
    const sqA = M.integral(t => (R(t) - r(t)) ** 2 / 2, v.a, v.b, 1e-12);
    if (Math.abs(sqA - v.area) > 1e-3) assert.match(M.diagnose(S(p, 'area').cell, sqA).why || '', /R - r|R − r/, 'seed ' + s + ': the (R − r)² slip is named');
    const slip = tex(S(p, 'setup').options.find((o, i) => /Square each radius first/.test(S(p, 'setup').why[i])));
    if (/[-+]/.test(v.given.r)) assert.match(slip, /- \\left\(/, 'seed ' + s + ': ' + slip);
    // nothing outside [a, b] is inside R and outside r (R ≤ r there, or R ≤ 0 and the point is on the other side)
    for (let i = 0; i < 720; i++) { const t = i * Math.PI / 360, m = ((t - v.a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (m > 1e-6 && m < v.b - v.a - 1e-6) continue; assert.ok(R(t) <= r(t) + 1e-9 || R(t) <= 1e-9, `seed ${s}: inside R and outside r at θ = ${t}`); }
    assert.ok(!/^-/.test(v.exact), 'seed ' + s + ': a positive term leads ' + v.exact);
  }
  const top = Math.max(...areas.values());
  assert.ok(areas.size >= 90, areas.size + ' distinct areas');
  assert.ok(meets.size >= 7, meets.size + ' distinct meeting angles');
  assert.ok(top / 2000 < 0.06, 'the most common area is ' + top + ' of 2000');
});

test('polar-lab: the calculator family keeps r ≥ 0 on its interval', () => {
  const ctx = data().contexts.find(c => c.kind === 'area');
  for (let s = 1; s <= 3000; s++) {
    const p = model.generate(M.rng(s), ctx, 'area'), v = p.values; if (v.fam !== 'calc') continue;
    const f = model.fn(v.given.r); for (let i = 0; i <= 600; i++) assert.ok(f(v.a + (v.b - v.a) * i / 600) >= 0, 'seed ' + s + ': r < 0 on ' + v.given.r);
  }
});
