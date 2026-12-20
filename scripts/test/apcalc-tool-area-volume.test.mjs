/* Area and volume: its model (calculus/assets/tools/math/area-volume.js) and its
   validator (scripts/lib/apcalc-tool-checks/area-volume.mjs). OWNED BY THIS
   TOOL ONLY. Gallery areas and volumes against values worked by hand, the
   crossings found numerically, the 3D mesh and slice agreeing with the radii,
   same seed same problem, planted mistakes caught, and the shipped data
   passing the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apcalc-tool-checks/_shared.mjs';
import { check } from '../lib/apcalc-tool-checks/area-volume.mjs';
import { loadMap, ROOT } from '../lib/apcalc-build.mjs';

const { M, model: A } = runtime('area-volume');
const data = JSON.parse(readFileSync(join(ROOT, 'calculus', 'data', 'tools', 'area-volume.json'), 'utf8'));
const near = (a, b, tol = 1e-8) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const PI = Math.PI, H = at => ({ dir: 'h', at }), V = at => ({ dir: 'v', at });

test('area-volume: the model registers, and the validator checks the frame', () => {
  assert.ok(M && A && typeof A.generate === 'function');
  const map = loadMap();
  const ok = { slug: 'area-volume', kind: 'simulator', topic: 'area-between-curves-x', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', kind: 'areaX', topic: 'area-between-curves-x' }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...ok, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...ok, contexts: [{ id: 'c1', kind: 'shells', topic: 'area-between-curves-x' }] }, map).some(e => /kind/.test(e)));
});

test('area-volume: gallery crossings and areas match hand work', () => {
  const sq = A.region('sqrt-sq');
  assert.ok(near(sq.a, 0, 1e-9) && near(sq.b, 1, 1e-9));
  assert.ok(near(A.area(sq).total, 1 / 3));
  assert.ok(near(A.area(A.region('para-line')).total, 9 / 2));
  const cu = A.region('cubic');
  assert.deepEqual([cu.a, ...cu.cuts, cu.b].map(x => Math.round(x * 1e9) / 1e9), [-2, 0, 2]);
  assert.ok(near(A.area(cu).total, 8) && near(A.area(cu).net, 0, 1e-9));
  assert.ok(near(A.area(A.region('in-y')).total, 9 / 2));
  assert.ok(near(A.area(A.region('sqrt-sq', true)).total, 1 / 3), 'the same region in y');
  const cp = A.region('cos-para'); // 2cos x = x^2 - 1, solved numerically
  assert.ok(Math.abs(2 * Math.cos(cp.b) - (cp.b ** 2 - 1)) < 1e-9 && near(cp.a, -cp.b, 1e-9));
});

test('area-volume: volumes match hand work (discs, washers, other lines, cross sections)', () => {
  const sq = A.region('sqrt-sq'), sqy = A.region('sqrt-sq', true), us = A.region('under-sqrt'), usy = A.region('under-sqrt', true);
  const rev = axis => ({ kind: 'rev', axis });
  assert.ok(near(A.volume(sq, rev(H(0))), 3 * PI / 10));
  assert.ok(near(A.volume(sqy, rev(V(0))), 3 * PI / 10));
  assert.ok(near(A.volume(sq, rev(H(-1))), 29 * PI / 30));
  assert.ok(near(A.volume(us, rev(H(0))), 8 * PI));
  assert.ok(near(A.volume(us, rev(H(2))), 40 * PI / 3));
  assert.ok(near(A.volume(usy, rev(V(0))), PI * (32 - 32 / 5)), 'washer about the y-axis');
  assert.ok(near(A.volume(sq, { kind: 'cross', shape: 'square' }), 9 / 70));
  assert.ok(near(A.volume(sq, { kind: 'cross', shape: 'tri' }), Math.sqrt(3) / 4 * 9 / 70));
  assert.ok(near(A.volume(sq, { kind: 'cross', shape: 'semi' }), PI / 8 * 9 / 70));
  assert.ok(A.axisOk(sq, H(0)) && A.axisOk(sq, H(1)) && !A.axisOk(sq, H(0.5)) && !A.axisOk(sq, V(0)), 'axes that slice a region in x');
  assert.ok(A.axisOk(sqy, V(-1)) && !A.axisOk(sqy, H(0)));
});

test('area-volume: the 3D mesh and the slice come from the same radii', () => {
  const sq = A.region('sqrt-sq'), setup = { kind: 'rev', axis: H(-1) };
  const sl = A.slice(sq, setup, 0.25, 36), q = A.radii(sq, setup.axis, 0.25);
  assert.ok(near(sl.R, Math.sqrt(0.25) + 1) && near(sl.r, 0.0625 + 1) && near(q.R, sl.R));
  for (const p of sl.loops[0]) assert.ok(near(Math.hypot(p[1] + 1, p[2]), sl.R, 1e-12) && p[0] === 0.25);
  const m = A.mesh(sq, setup, 20, 24);
  assert.equal(m.quads.length, 20 * 24 * 2 + 2 * 24);
  const cs = A.slice(sq, { kind: 'cross', shape: 'tri' }, 0.25, 24);
  assert.ok(near(cs.s, 0.5 - 0.0625));
  const apex = cs.loops[0][2];
  assert.ok(near(apex[2], cs.s * Math.sqrt(3) / 2), 'equilateral height');
});

test('area-volume: same seed, same problem; every kind generates', () => {
  for (const c of data.contexts) {
    const a = A.generate(M.rng(4242), c), b = A.generate(M.rng(4242), c);
    assert.equal(JSON.stringify(a), JSON.stringify(b), c.id);
    assert.equal(a.type, c.kind);
  }
});

test('area-volume: the named misses are there and graded wrong', () => {
  const c = data.contexts.find(x => x.kind === 'washerOther');
  for (let i = 1; i < 40; i++) {
    const p = A.generate(M.rng(i * 31 + 7), c), ig = p.steps.find(s => s.key === 'ig');
    const whys = ig.cell.expr.mistakes.map(m => m.why).join(' ');
    assert.match(whys, /Missing π/); assert.match(whys, /\(R − r\)²/); assert.match(whys, /measured from the/);
    for (const m of ig.cell.expr.mistakes) assert.equal(M.diagnoseExpr(ig.cell, m.expr).ok, false);
    assert.equal(M.diagnoseExpr(ig.cell, ig.cell.expr.answer).ok, true);
  }
});

test('area-volume: the validator catches planted mistakes', () => {
  const map = loadMap();
  const one = kind => ({ ...data, contexts: data.contexts.filter(c => c.kind === kind).slice(0, 1) });
  const orig = A.generate;
  const plant = (kind, fn, re) => {
    A.generate = (r, c, t) => { const p = orig(r, c, t); if (p.type === kind) fn(p); return p; };
    try { const e = check(one(kind), map); assert.ok(e.some(x => re.test(x)), `${kind}: ${e[0] || 'no error'}`); } finally { A.generate = orig; }
  };
  plant('areaX', p => { const s = p.steps.find(x => x.key === 'A'); s.cell.answer *= 1.01; }, /area keyed/);
  plant('washerOther', p => { const s = p.steps.find(x => x.key === 'V'); s.cell.answer /= PI; }, /volume keyed/);
  plant('discOther', p => { const s = p.steps.find(x => x.key === 'R'); s.cell.expr.answer = p.reg.bot === 'x^2' || p.reg.bot === 'y^2' ? p.reg.bot : p.reg.top; }, /outer radius/);
  plant('crossTri', p => { p.fig.shape = p.fig.shape === 'tri' ? 'semi' : 'tri'; }, /cross section|cross-section area/);
  plant('areaY', p => { p.steps[0].cell.answer += 0.5; }, /lo limit|step lo/);
});

test('area-volume: the shipped data passes its validator', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

/* Depth (owner 2026-12-16, docs/tools-v2-calc-area-volume-brief.md "Depth"): every kind draws from a generated pool.
   Distinct problems over 3,000 seeds, per kind; the floors sit a little under what the generators give. */
test('area-volume: every kind has a deep pool (distinct problems over 3,000 seeds)', () => {
  const MIN = { areaX: 120, areaY: 200, areaCross: 200, crossSq: 120, crossTri: 230, discAxes: 140, discOther: 95, washerAxes: 180, washerOther: 700 };
  for (const c of data.contexts) {
    const seen = new Set();
    for (let s = 1; s <= 3000; s++) seen.add(A.generate(M.rng(s), c).text);
    assert.ok(seen.size >= MIN[c.kind], `${c.kind}: ${seen.size} distinct problems, want ${MIN[c.kind]}`);
  }
});

/* Review 2026-12-20, must fix 2: distinct FINAL ANSWERS per kind, not only distinct texts (the parabola and chord family
   gave 4/3 or 9/2 almost every time). Floors sit a little under what the generators give over 3,000 seeds. */
test('area-volume: every kind has many distinct final answers (over 3,000 seeds)', () => {
  const MIN = { areaX: 45, areaY: 18, areaCross: 20, crossSq: 70, crossTri: 140, discAxes: 85, discOther: 32, washerAxes: 50, washerOther: 85 };
  for (const c of data.contexts) {
    const seen = new Set();
    for (let s = 1; s <= 3000; s++) {
      const p = A.generate(M.rng(s), c), last = p.steps[p.steps.length - 1];
      assert.ok(last.key === 'A' || last.key === 'V', `${c.kind}: the last step is the area or the volume`);
      seen.add(last.cell.answer.toFixed(6));
    }
    assert.ok(seen.size >= MIN[c.kind], `${c.kind}: ${seen.size} distinct answers, want ${MIN[c.kind]}`);
  }
});

/* Review 2026-12-20, must fix 1: an exact value is shown as a fraction or surd ("9/70 ≈ 0.129", "81√3/40 ≈ 3.507",
   "3π/10"), and when there is none the line reads "≈ 4.995", never "= ≈". */
test('area-volume: exact values, and never "= ≈" (eqText, eqTex)', () => {
  assert.equal(A.eqText(9 / 70, 1), '= 9/70 ≈ 0.129');
  assert.equal(A.eqText(81 / 10, 1), '= 81/10 ≈ 8.100');
  assert.equal(A.eqText(256 / 15, 1), '= 256/15 ≈ 17.067');
  assert.equal(A.eqText(8, 1), '= 8');
  assert.equal(A.eqText(Math.sqrt(3) / 4 * 9 / 70, 'sqrt3'), '= 9√3/280 ≈ 0.056');
  assert.equal(A.eqText(81 * Math.sqrt(3) / 40, 'sqrt3'), '= 81√3/40 ≈ 3.507');
  assert.equal(A.eqText(PI / 8 * 9 / 70, 'pi'), '= 9π/560 ≈ 0.050');
  assert.equal(A.eqText(8 * PI, 'pi'), '= 8π ≈ 25.133');
  assert.equal(A.eqText(4.995, 1, true), '≈ 4.995');
  assert.equal(A.eqTex(81 * Math.sqrt(3) / 40, 'sqrt3'), '= \\frac{81\\sqrt{3}}{40} \\approx 3.507');
  assert.equal(A.eqTex(4.995, 1, true), '\\approx 4.995');
});

test('area-volume: every Explore takeaway value is exact except the numerically found cos-para region', () => {
  let n = 0;
  for (const d of A.REGIONS) for (const inY of [false, true]) {
    if (inY && !d.alt) continue;
    const reg = A.region(d.id, inY), e = A.extent(reg), vals = [[A.area(reg).total, 1]];
    if (reg.v === 'x') vals.push([A.volume(reg, { kind: 'cross', shape: 'square' }), 1], [A.volume(reg, { kind: 'cross', shape: 'tri' }), 'sqrt3'], [A.volume(reg, { kind: 'cross', shape: 'semi' }), 'pi']);
    const dir = reg.v === 'x' ? 'h' : 'v';
    for (let k = Math.floor((e[0] - 1) * 4) / 4; k <= e[1] + 1 + 1e-9; k += 0.25) { const kk = +k.toFixed(2); if (kk <= e[0] + 1e-9 || kk >= e[1] - 1e-9) vals.push([A.volume(reg, { kind: 'rev', axis: { dir, at: kk } }), 'pi']); }
    for (const [v, base] of vals) {
      n++;
      const t = A.eqText(v, base, !!d.approx);
      assert.doesNotMatch(t, /=\s*≈/);
      if (d.approx) assert.match(t, /^≈ /, `${d.id}: ${t}`);
      else { const x = A.exact(v, base); assert.ok(x, `${d.id}${inY ? ' (in y)' : ''}: ${v} has no exact form`); assert.ok(Math.abs(x.n / x.d * (base === 'pi' ? PI : base === 'sqrt3' ? Math.sqrt(3) : 1) - v) < 1e-8 * Math.max(1, v)); }
    }
  }
  assert.ok(n > 90);
});

test('area-volume: Test yourself solutions give the exact value, and never "= ≈"', () => {
  for (const c of data.contexts) {
    for (let s = 1; s <= 400; s++) {
      const p = A.generate(M.rng(s), c), sol = p.solution.join(' '), tex = (sol.match(/application\/x-tex">([^<]*)/g) || []).join(' ');
      assert.doesNotMatch(tex, /=\s*\\approx/, `${c.kind} seed ${s}`);
      assert.doesNotMatch(sol.replace(/<[^>]+>/g, ' '), /=\s*≈/, `${c.kind} seed ${s}`);
      if (p.reg && !p.reg.calc && c.kind !== 'areaCross') {
        const last = p.solution[p.solution.length - 1].match(/application\/x-tex">([^<]*)/g).pop();
        assert.match(last, /= (-?\\frac|-?\d|\\pi|\\sqrt)/, `${c.kind} seed ${s}: ${last}`);
      }
    }
  }
});
