/* Validator for precalculus/data/tools/symbolic-steps.json (Symbolic steps), run by
   scripts/check-apprecalc-content.mjs. OWNED BY THIS TOOL ONLY (builder T2).
   check(data, map) -> problems.

   The frame, then every problem the drill can generate (300 seeds per
   context, scripts/lib/apprecalc-tool-checks/_drills.mjs: every key graded
   right, every authored slip graded wrong) and each key rebuilt here from
   the problem's parameters WITHOUT the model's algebra: the original
   expression is evaluated directly and compared, at many points of the
   problem's domain, with the single power, log, sine or tangent the key
   describes; equations are checked by substituting the key back into the
   original equation, and the count of solutions by scanning the interval
   (or the domain) for sign changes; inverse trig values by Math.asin, acos,
   atan. Every string is strict TeX. The Explore checker is tested on fixed
   pairs. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

function texOk(Tex, s, w, errs) { try { Tex.html(String(s), { strict: true }); } catch (e) { errs.push(`${w}: TeX: ${e.message}`); } }
const pts = (a, b, n = 23) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);

export function exploreProblems(model) {
  const errs = [], kinds = p => p.pieces.map(q => q.s).join(',');
  const a = model.compareForms('ln(x^2)', '2ln(x)', [-4, 4]);
  if (kinds(a) !== 'a,same') errs.push(`compareForms ln(x^2) vs 2ln(x): ${kinds(a)}`);
  const b = model.compareForms('ln(x + 2)', 'ln(x) + ln(2)', [-4, 4]);
  if (!/diff/.test(kinds(b))) errs.push('compareForms: ln(x + 2) and ln x + ln 2 should differ');
  const c = model.compareForms('sin(2x)', '2sin(x)cos(x)', [-4, 4]);
  if (kinds(c) !== 'same') errs.push('compareForms: sin(2x) = 2 sin x cos x everywhere');
  if (!model.compareForms('sin(', 'x').error) errs.push('compareForms: an unreadable expression is not reported');
  for (const [p, q] of model.EXAMPLES) { const r = model.compareForms(p, q); if (!r.ok) errs.push(`example ${p} | ${q}: ${r.error}`); }
  return errs;
}

export function check(data, map) {
  const errs = [];
  frame(data, 'symbolic-steps', 'drill', map, errs);
  const { model, Tex, Expr } = runtime('symbolic-steps');
  if (!model) { errs.push('the model ApPrecalcMath.symbolicSteps is not registered (precalculus/assets/tools/math/symbolic-steps.js)'); return errs; }
  if (model.stub) { errs.push('the model is still the Phase 0 stub: build it before adding data (docs/apprecalc-briefs/t2.md)'); return errs; }
  for (const c of data.contexts || []) if (!model.KINDS.includes(c.kind)) errs.push(`context ${c.id}: unknown kind "${c.kind}"`);
  errs.push(...exploreProblems(model));

  const recheck = (p, c, w) => {
    const before = errs.length;
    for (const s of [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', s.lhs ? '$' + s.lhs + '$' : '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why), ...((s.cell && s.cell.expr && s.cell.expr.mistakes) || []).map(m => m.why)])]) texOk(Tex, s, w, errs);
    if (errs.length > before) return;
    const S = Object.fromEntries(p.steps.map(s => [s.key, s])), V = p.values;
    const key = k => S[k].cell.expr ? Expr.fn(S[k].cell.expr.answer, S[k].cell.expr.vars) : null, A = k => S[k].cell.answer;
    const same = (f, g, xs, what) => { for (const x of xs) { const a = f(x), b = g(x); if (Number.isFinite(a) && Number.isFinite(b) && !close(a, b, 1e-9, 1e-9)) { errs.push(`${w}: ${what} is wrong at x = ${x}`); return; } } };
    if (p.type === 'single-power') {
      const { p: b, m, a1, b1, a2, b2, op } = V, big = b ** m;
      const orig = x => op === 'mul' ? big ** (a1 * x + b1) * b ** (a2 * x + b2) : big ** (a1 * x + b1) / b ** (a2 * x + b2);
      same(x => b ** key('A')(x), x => big ** (a1 * x + b1), pts(-2, 2), 'the first power');
      same(x => b ** key('B')(x), orig, pts(-2, 2), 'the single power');
      if (!p.text.includes(`${big}^{`)) errs.push(`${w}: the text does not show ${big}`);
    } else if (p.type === 'single-log') {
      const { L, c: cc, d, k, sign } = V, lg = L === 'ln' ? Math.log : L === 'log_2' ? Math.log2 : Math.log10, co = cc === 'h' ? 0.5 : cc;
      const orig = x => co * lg(x) + lg(x + d) + sign * -1 * lg(k);
      const xs = pts(Math.max(0.15, -d + 0.15), 4.5);
      same(x => lg(key('A')(x)), x => co * lg(x), xs, 'the power rule');
      same(x => lg(key('B')(x)), orig, xs, 'the single log');
      const want = Math.max(0, -d), right = S.dom.options[S.dom.correct];
      if (right !== `$x > ${want}$`) errs.push(`${w}: the domain answer is wrong`);
    } else if (p.type === 'exp-eq') {
      const { a, k, c: cc, d, b } = V, base = b === 'e' ? Math.E : b;
      if (!close(a * base ** (k * A('x')) + cc, d, 1e-9, 1e-9)) errs.push(`${w}: x does not solve the equation`);
      if (!close(A('iso'), base ** (k * A('x')), 1e-9)) errs.push(`${w}: the isolated power is wrong`);
    } else if (p.type === 'log-eq') {
      const { form, b, c: cc } = V, lg = x => Math.log(x) / Math.log(b);
      const f = form === 'sum' ? x => lg(x + V.p) + lg(x + V.q) - cc : x => lg(x * x + V.s * x + V.t) - cc;
      if (!close(f(A('x')), 0, 0, 1e-9)) errs.push(`${w}: x does not solve the equation`);
      if (A('N') !== b ** cc) errs.push(`${w}: the exponential form is wrong`);
      // count: solutions of the original on its domain (a scan for sign changes and exact zeros)
      const sols = [], xs = pts(-60, 200, 52000);
      for (let i = 0; i + 1 < xs.length; i++) { const y0 = f(xs[i]), y1 = f(xs[i + 1]); if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 < 0) sols.push((xs[i] + xs[i + 1]) / 2); }
      for (const x of [V.x1, V.x2]) if (close(f(x), 0, 0, 1e-12) && !sols.some(s => Math.abs(s - x) < 0.02)) sols.push(x);
      if (A('count') !== sols.length) errs.push(`${w}: ${sols.length} solutions, not ${A('count')}`);
      if (A('x') !== Math.max(...sols.map(Math.round))) errs.push(`${w}: the asked solution is not the largest one`);
    } else if (p.type === 'quad-ex') {
      const { B, p: pp, c: cc } = V, base = B === 'e' ? Math.E : B, f = x => base ** (2 * x) + pp * base ** x + cc;
      same(u => key('u')(u), u => u * u + pp * u + cc, pts(-3, 3), 'the quadratic in u');
      const sols = []; const xs = pts(-12, 6, 36000);
      for (let i = 0; i + 1 < xs.length; i++) if (f(xs[i]) * f(xs[i + 1]) < 0) sols.push((xs[i] + xs[i + 1]) / 2);
      for (const u of [V.u1, V.u2]) if (u === 1 && !sols.some(s => Math.abs(s) < 0.01)) sols.push(0);
      sols.sort((a, b) => a - b);
      if (A('count') !== sols.length) errs.push(`${w}: ${sols.length} real solutions, not ${A('count')}`);
      if ((S.x1 && !close(A('x1'), sols[0], 0, 1e-3)) || (S.x2 && !close(A('x2'), sols[1], 0, 1e-3)) || (!S.x1 && sols.length)) errs.push(`${w}: the solutions are wrong`);
      if (S.x1 && !close(f(A('x1')), 0, 0, 1e-9)) errs.push(`${w}: x1 does not solve the equation`);
    } else if (p.type === 'inv-trig') {
      const F = { arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan }[V.fn];
      const arg = { arcsin: Math.sin, arccos: Math.cos, arctan: Math.tan }[V.fn](A('v'));
      if (!close(F(arg), A('v'), 0, 1e-9)) errs.push(`${w}: the angle is not in the principal range`);
      if (!close(F(arg), V.ang, 0, 1e-9)) errs.push(`${w}: the inverse value is wrong`);
      const th = { arcsin: Math.asin, arccos: Math.acos }[V.inner](V.x), out = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[V.outer](th);
      if (!close(A('comp'), out, 1e-9, 1e-12)) errs.push(`${w}: the composition is wrong`);
    } else if (p.type === 'trig-eq' || p.type === 'trig-factor') {
      const T = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
      let g;
      if (p.type === 'trig-eq') {
        const f = T[V.f];
        if (!p.text.includes('\\' + V.f)) errs.push(`${w}: the equation's function is not ${V.f}`);
        if (!close(V.A * V.v + V.Bv, V.Cv, 1e-9, 1e-9)) errs.push(`${w}: the equation does not hold at the isolated value`);
        if (!close(A('iso'), V.v, 1e-9, 1e-12)) errs.push(`${w}: the isolated value is wrong`);
        g = x => V.A * f(V.k * x) + V.Bv - V.Cv;
      } else {
        const f = T[V.f], o = T[V.f === 'sin' ? 'cos' : 'sin'], { a, b, c } = V;
        g = V.form === 'pyth' ? x => -a * o(x) ** 2 + b * f(x) + a + c : V.form === 'dbl' ? x => (V.f === 'cos' ? 1 : -1) * Math.cos(2 * x) + b * f(x) + c + 1 : x => a * f(x) ** 2 + b * f(x) + c;
        for (const u of V.roots) if (!close(a * u * u + b * u + c, 0, 0, 1e-9)) errs.push(`${w}: a root of the quadratic is wrong`);
        if (!close(A('r1'), Math.min(...V.roots), 0, 1e-12) || !close(A('r2'), Math.max(...V.roots), 0, 1e-12)) errs.push(`${w}: the roots in u are wrong`);
      }
      // every root in [0, 2π): sign changes (not across an asymptote), plus touching roots (a double root of sin or cos at ±1)
      const roots = [], N = 96000, h = 2 * Math.PI / N;
      if (Math.abs(g(0)) < 1e-9) roots.push(0);
      let prev = g(h / 2), px = h / 2;
      for (let i = 1; i < N; i++) {
        const x = (i + 0.5) * h, y = g(x);
        if (Number.isFinite(prev) && Number.isFinite(y) && prev * y < 0 && Math.abs(prev - y) < 1) roots.push((px + x) / 2);
        prev = y; px = x;
      }
      for (let k = 1; k < 48; k++) { const x = k * Math.PI / 24; if (Math.abs(g(x)) < 1e-9 && !roots.some(r => Math.abs(r - x) < 1e-3)) roots.push(x); }
      roots.sort((a, b) => a - b);
      if (A('count') !== roots.length) errs.push(`${w}: ${roots.length} solutions in [0, 2π), not ${A('count')}`);
      if ((S.x1 && !close(A('x1'), roots[0], 0, 1e-3)) || (S.x2 && !close(A('x2'), roots[roots.length - 1], 0, 1e-3))) errs.push(`${w}: the solutions are wrong`);
      for (const k of ['x1', 'x2']) if (S[k] && !close(g(A(k)), 0, 0, 1e-9)) errs.push(`${w}: ${k} does not solve the equation`);
    } else if (p.type === 'trig-id') {
      // the last step is the whole single function (review fix M2): its key equals the original over the window
      const { id, K, C, a, dv } = V, m = V.m || 1, s = Math.sin, co = Math.cos, t = Math.PI / K, xs = pts(-1.2 / a, 1.2 / a), two = dv === 1;
      const orig = { 'sum-sin': x => s(a * x) * co(t) + co(a * x) * s(t), 'dif-sin': x => s(a * x) * co(t) - co(a * x) * s(t), 'sum-cos': x => co(a * x) * co(t) - s(a * x) * s(t), 'dif-cos': x => co(a * x) * co(t) + s(a * x) * s(t),
        'dbl-sin': x => C * s(a * x) * co(a * x), 'dbl-cos': [x => co(a * x) ** 2 - s(a * x) ** 2, x => 1 - 2 * s(a * x) ** 2, x => 2 * co(a * x) ** 2 - 1][dv],
        'tan-dbl': two ? x => m * (1 - co(2 * a * x)) / s(2 * a * x) : x => m * s(2 * a * x) / (1 + co(2 * a * x)),
        'tan-pyth': two ? x => m * s(a * x) * co(a * x) / (1 - s(a * x) ** 2) : x => m * (1 - co(a * x) ** 2) / (s(a * x) * co(a * x)) }[id];
      const fnName = /^(\w+)\(/.exec(S.A.cell.expr.answer), want = id.startsWith('tan') ? 'tan' : id === 'dbl-sin' || id.endsWith('sin') ? 'sin' : 'cos';
      if (!fnName || fnName[1] !== want || !S.A.cell.expr.form || S.A.cell.expr.form.type !== 'trig') errs.push(`${w}: the last step is not a single ${want} typed whole`);
      const k = S.k ? A('k') : 1;
      same(x => k * key('A')(x), orig, xs, 'k times the single function');
      if (id === 'tan-dbl') {
        if (S.n) same(key('n'), two ? x => m * (1 - co(2 * a * x)) : x => m * s(2 * a * x), xs, 'the top');
        if (S.d) same(key('d'), two ? x => s(2 * a * x) : x => 1 + co(2 * a * x), xs, 'the bottom');
      }
      if (id === 'tan-pyth') {
        if (S.n) same(key('n'), x => m * (1 - co(a * x) ** 2), xs, 'the top');
        if (S.d) same(key('d'), x => 1 - s(a * x) ** 2, xs, 'the bottom');
      }
      // no slip is itself a right answer
      for (const st of p.steps) if (st.cell && st.cell.expr) for (const mi of st.cell.expr.mistakes || []) {
        const g = Expr.grade(st.cell, mi.expr); if (g.correct) errs.push(`${w}: the slip ${mi.expr} is graded right`);
      }
    } else errs.push(`${w}: unknown kind ${p.type}`);
  };
  sweep(data, errs, (r, c, t) => model.generate(r, c, t), recheck);
  return errs;
}
