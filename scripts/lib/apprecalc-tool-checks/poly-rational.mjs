/* Validator for precalculus/data/tools/poly-rational.json (Polynomials and rationals), run by
   scripts/check-apprecalc-content.mjs. OWNED BY THIS TOOL ONLY (builder T2).
   check(data, map) -> problems.

   The frame (slug, kind, topic, intro, howItWorks, contexts, trademark), the
   Explore presets (each known, each with a topic of the map), then every
   problem the drill can generate (300 seeds per context,
   scripts/lib/apprecalc-tool-checks/_drills.mjs) recomputed here WITHOUT the
   model's algebra: the function is evaluated from its own factor list, the
   degree and multiplicities are summed from it, a one-sided limit is read
   from values just beside the asymptote, a hole's height from values just
   beside it, end behavior and horizontal asymptotes from values at
   x = ±10^4, a sign from a test value; every string is strict TeX. The
   presets are analyzed the same way. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime, topicOk } from './_shared.mjs';

// The function from a spec's factor list, written out here (not the model's fn).
function evalSpec(spec, x) {
  let v = spec.a;
  for (const f of spec.factors) {
    const t = x - f.r;
    if (f.where === 'num') v *= t ** f.m;
    else if (f.where === 'den') v /= t ** f.m;
    else v *= t / t;
  }
  return v;
}
const near = (spec, x, h) => evalSpec(spec, x + h);
function texOk(Tex, s, w, errs) { try { Tex.html(String(s), { strict: true }); } catch (e) { errs.push(`${w}: TeX: ${e.message}`); } }
// The value a choice option claims (lim ... = v): +Inf, -Inf, a number, or null.
function limOf(opt) {
  const m = /\\lim_\{x \\to [^}]*\}[^=]*= (-?\\infty|-?\\frac\{\d+\}\{\d+\}|-?[\d.]+)\$/.exec(opt);
  if (!m) return null;
  const v = m[1];
  if (v === '\\infty') return Infinity;
  if (v === '-\\infty') return -Infinity;
  const f = /^(-?)\\frac\{(\d+)\}\{(\d+)\}$/.exec(v);
  return f ? (f[1] ? -1 : 1) * Number(f[2]) / Number(f[3]) : Number(v);
}
function yOpt(opt) {
  const m = /^\$y = (-?)(?:\\frac\{(\d+)\}\{(\d+)\}|([\d.]+))\$$/.exec(opt);
  if (!m) return null;
  return (m[1] ? -1 : 1) * (m[2] ? Number(m[2]) / Number(m[3]) : Number(m[4]));
}

/* Each preset: its zeros, holes and asymptotes against values of the function. */
export function presetProblems(model) {
  const errs = [];
  for (const [id, P] of Object.entries(model.PRESETS)) {
    const s = P.spec, R = model.analyze(s);
    for (const z of R.zeros) if (Math.abs(evalSpec(s, z.x)) > 1e-9) errs.push(`preset ${id}: f(${z.x}) is not 0`);
    for (const h of R.holes) {
      if (Number.isFinite(model.fn(s)(h.x))) errs.push(`preset ${id}: the model's f is defined at the hole ${h.x}`);
      if (!close((near(s, h.x, 1e-6) + near(s, h.x, -1e-6)) / 2, h.y, 1e-4, 1e-5)) errs.push(`preset ${id}: hole height ${h.y} is not the limit`);
    }
    for (const v of R.vas) {
      const L = near(s, v.x, -1e-6), Rv = near(s, v.x, 1e-6);
      if (!(Math.abs(L) > 1e4 && Math.sign(L) === v.left && Math.abs(Rv) > 1e4 && Math.sign(Rv) === v.right)) errs.push(`preset ${id}: one-sided limits at ${v.x} are wrong`);
    }
    const big = evalSpec(s, 1e4), neg = evalSpec(s, -1e4);
    if (R.end.kind === 'ha') { if (!close(big, R.end.ha, 1e-2, 1e-2) || !close(neg, R.end.ha, 1e-2, 1e-2)) errs.push(`preset ${id}: horizontal asymptote ${R.end.ha} is wrong`); }
    else if (Math.sign(big) !== Math.sign(R.end.right) || Math.sign(neg) !== Math.sign(R.end.left) || Math.abs(big) < 100) errs.push(`preset ${id}: end behavior is wrong`);
    if (R.slant && !close(evalSpec(s, 1e4) - (R.slant.m * 1e4 + R.slant.b), 0, 0, 1e-2)) errs.push(`preset ${id}: slant asymptote is wrong`);
    for (const g of R.signs) if (Math.sign(evalSpec(s, g.at)) !== g.s) errs.push(`preset ${id}: the sign on (${g.a}, ${g.b}) is wrong`);
  }
  return errs;
}

export function check(data, map) {
  const errs = [];
  frame(data, 'poly-rational', 'simulator', map, errs);
  const { model, Tex } = runtime('poly-rational');
  if (!model) { errs.push('the model ApPrecalcMath.polyRational is not registered (precalculus/assets/tools/math/poly-rational.js)'); return errs; }
  if (model.stub) { errs.push('the model is still the Phase 0 stub: build it before adding data (docs/apprecalc-briefs/t2.md)'); return errs; }
  for (const p of data.presets || []) {
    if (!model.PRESETS[p.id]) { errs.push(`preset ${p.id}: unknown preset`); continue; }
    if (!topicOk(p.topic, map)) errs.push(`preset ${p.id}: unknown topic "${p.topic}"`);
    // tools v2: each preset belongs to one Explore tab; the zeros tab holds polynomials, the other two rational functions
    if (!['zeros', 'rational', 'ends'].includes(p.tab)) errs.push(`preset ${p.id}: tab "${p.tab}" is not zeros, rational or ends`);
    const R = model.analyze(model.PRESETS[p.id].spec);
    if (p.tab === 'zeros' && R.rational) errs.push(`preset ${p.id}: the zeros tab takes a polynomial`);
    if (p.tab !== 'zeros' && !R.rational) errs.push(`preset ${p.id}: the ${p.tab} tab takes a rational function`);
  }
  for (const t of ['zeros', 'rational', 'ends']) if ((data.presets || []).length && !(data.presets || []).some(p => p.tab === t)) errs.push(`no preset for the ${t} tab`);
  if (!(data.presets || []).length) errs.push('no presets for Explore');
  for (const c of data.contexts || []) if (!model.KINDS.includes(c.kind)) errs.push(`context ${c.id}: unknown kind "${c.kind}"`);
  errs.push(...presetProblems(model));

  const recheck = (p, c, w) => {
    const before = errs.length;
    for (const s of [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why)])]) texOk(Tex, s, w, errs);
    if (errs.length > before) return;
    const S = Object.fromEntries(p.steps.map(s => [s.key, s]));
    const pick = s => s.options[s.correct];
    // a limit step: the key's value is the true one (checked below) and no other option states the same value
    for (const s of p.steps) if (s.kind === 'choice' && s.options.every(o => limOf(o) !== null)) {
      const vals = s.options.map(limOf);
      if (new Set(vals.map(String)).size !== vals.length) errs.push(`${w}: step ${s.key}: two options state the same limit`);
    }
    const spec = p.fig;
    if (p.type === 'zeros') {
      const ms = spec.factors.map(f => f.m), even = spec.factors.filter(f => f.m % 2 === 0);
      if (S.deg.cell.answer !== ms.reduce((a, b) => a + b, 0)) errs.push(`${w}: the degree is wrong`);
      if (even.length !== 1 || S.touch.cell.answer !== even[0].r) errs.push(`${w}: the touching zero is wrong`);
      const x = Number(/x = (-?[\d.]+)/.exec(S.pass.label)[1]), f = spec.factors.find(g => g.r === x);
      // the sign really changes across an odd zero (and a multiplicity-3 zero is flat: small values beside it)
      const sl = evalSpec(spec, x - 1e-3), sr = evalSpec(spec, x + 1e-3);
      if (!f || f.m % 2 === 0 || Math.sign(sl) === Math.sign(sr)) errs.push(`${w}: the zero asked about does not cross`);
      // each option judged from the multiplicity: exactly one describes this zero
      const truth = o => /like a line/.test(o) ? f.m === 1 : /crosses the axis and flattens/.test(o) ? f.m === 3 : /touches and turns back|stays on one side/.test(o) ? f.m % 2 === 0 : null;
      const tv = S.pass.options.map(truth);
      if (tv.includes(null) || tv.filter(Boolean).length !== 1 || !tv[S.pass.correct]) errs.push(`${w}: the crossing answer is wrong or not the only true option`);
      if (!close(S.yint.cell.answer, evalSpec(spec, 0), 1e-9, 1e-9)) errs.push(`${w}: f(0) is wrong`);
    } else if (p.type === 'rates') {
      const { p: a0, q: b0, z1, z2 } = p.values;
      if (!close(S.avg.cell.answer, (evalSpec(spec, b0) - evalSpec(spec, a0)) / (b0 - a0), 1e-9, 1e-9)) errs.push(`${w}: the average rate is wrong`);
      if (!spec.factors.some(f => f.r === z1) || !spec.factors.some(f => f.r === z2) || spec.factors.some(f => f.r > z1 && f.r < z2)) errs.push(`${w}: the two zeros are not consecutive zeros`);
      // the shape between the zeros, read from a dense scan: the sign, and rising-then-falling or the reverse with one turn
      const N = 4000, ys = []; for (let i = 1; i < N; i++) ys.push(evalSpec(spec, z1 + (z2 - z1) * i / N));
      const sg = Math.sign(ys[N >> 1]), dirs = []; for (let i = 1; i < ys.length; i++) { const d = Math.sign(ys[i] - ys[i - 1]); if (d && d !== dirs[dirs.length - 1]) dirs.push(d); }
      if (ys.some(y => Math.sign(y) !== sg) || dirs.length !== 2) errs.push(`${w}: the graph between the zeros does not keep one sign and turn once`);
      const truth = o => { const m = /f\(x\) (&gt;|>|&lt;|<) 0\$ there, and \$f\$ (increases|decreases), then/.exec(o); return m ? (/>|gt/.test(m[1]) ? 1 : -1) === sg && (m[2] === 'increases' ? 1 : -1) === dirs[0] : null; };
      const tv = S.between.options.map(truth);
      if (tv.includes(null) || tv.filter(Boolean).length !== 1 || !tv[S.between.correct]) errs.push(`${w}: the between step's key is wrong or not the only true option`);
    } else if (p.type === 'slant') {
      const { num, den } = p.poly, ev = (c, x) => c.reduce((a, k, i) => a + k * x ** i, 0), r = x => ev(num, x) / ev(den, x);
      const { Expr } = runtime('poly-rational'), line = Expr.fn(S.line.cell.expr.answer);
      // the slant line: r(x) minus the line goes to 0 at both ends
      for (const x of [1e4, -1e4]) if (Math.abs(r(x) - line(x)) > 1e-2) { errs.push(`${w}: the slant line is wrong`); break; }
      if (Math.abs(ev(den, S.va.cell.answer)) > 1e-12 || Math.abs(ev(num, S.va.cell.answer)) < 1e-9) errs.push(`${w}: the vertical asymptote is wrong`);
      if (limOf(pick(S.right)) !== Math.sign(r(1e5)) * Infinity) errs.push(`${w}: the limit at ∞ is wrong`);
      if (limOf(pick(S.left)) !== Math.sign(r(-1e5)) * Infinity) errs.push(`${w}: the limit at -∞ is wrong`);
    } else if (p.type === 'end') {
      const deg = spec.factors.reduce((a, f) => a + f.m, 0);
      if (S.deg.cell.answer !== deg) errs.push(`${w}: the degree is wrong`);
      // the leading coefficient from the text's own factors: expand at a large x
      const fx = evalSpec(spec, 1e5) / 1e5 ** deg;
      if (!close(S.lead.cell.answer, fx, 1e-2)) errs.push(`${w}: the leading coefficient is wrong`);
      if (limOf(pick(S.right)) !== Math.sign(evalSpec(spec, 1e4)) * Infinity) errs.push(`${w}: the limit at ∞ is wrong`);
      if (limOf(pick(S.left)) !== Math.sign(evalSpec(spec, -1e4)) * Infinity) errs.push(`${w}: the limit at -∞ is wrong`);
      // the text's formula, read back, is the function the key describes
      const body = /\$f\(x\) = (.*)\$\.$/.exec(p.text)[1];
      const { Expr } = runtime('poly-rational');
      const g = Expr.fn(body);
      for (const x of [-2.3, 0.7, 1.9]) if (!close(g(x), evalSpec(spec, x), 1e-9, 1e-9)) { errs.push(`${w}: the text's formula is not the function graded`); break; }
    } else if (p.type === 'ha') {
      const { num, den } = p.poly, ev = (c, x) => c.reduce((a, k, i) => a + k * x ** i, 0), r = x => ev(num, x) / ev(den, x);
      const big = r(1e5), nd = num.length - 1, k = den.length - 1;
      const relOk = { less: nd < k, equal: nd === k, greater: nd > k }[p.values.rel];
      if (!relOk) errs.push(`${w}: the degree comparison is wrong`);
      const opt = pick(S.ha), y = yOpt(opt);
      if (nd > k) { if (!/no horizontal/.test(opt) || Math.abs(big) < 1e3) errs.push(`${w}: there is no horizontal asymptote here`); }
      else if (y === null || !close(big, y, 1e-3, 1e-3)) errs.push(`${w}: the horizontal asymptote is wrong`);
      const L = limOf(pick(S.lim));
      if (nd > k ? L !== Math.sign(big) * Infinity : !close(L, big, 1e-3, 1e-3)) errs.push(`${w}: the limit at ∞ is wrong`);
    } else if (p.type === 'rzeros') {
      const zeros = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(x => Number.isFinite(evalSpec(spec, x)) && evalSpec(spec, x) === 0);
      if (zeros.length !== 1 || S.zero.cell.answer !== zeros[0]) errs.push(`${w}: the zero is wrong`);
      // every sign statement judged by a scan of its interval: exactly one is true, and it is the key
      const truth = o => {
        const m = /^\$r\(x\) (>|<) 0\$ on \$\((-?[\d.]+|-\\infty), (-?[\d.]+|\\infty)\)\$$/.exec(o);
        if (!m) return null;
        const lo = m[2] === '-\\infty' ? -1e3 : Number(m[2]), hi = m[3] === '\\infty' ? 1e3 : Number(m[3]), want = m[1] === '>' ? 1 : -1;
        for (let i = 1; i < 200; i++) { const x = lo + (hi - lo) * i / 200, v = evalSpec(spec, x); if (Number.isFinite(v) && Math.sign(v) !== want) return false; }
        return true;
      };
      const tv = S.sign.options.map(truth);
      if (tv.includes(null) || tv.filter(Boolean).length !== 1 || !tv[S.sign.correct]) errs.push(`${w}: the sign key is wrong or not the only true statement`);
      // the "at" step asks at the hole, the asymptote or the zero: judge the key from the function itself
      const q = p.values.q, at = pick(S.at), fq = evalSpec(spec, q), nq = near(spec, q, 1e-6);
      const kind = Number.isFinite(fq) ? (fq === 0 ? 'zero' : 'none') : Math.abs(nq) > 1e4 ? 'va' : Number.isFinite(nq) ? 'hole' : 'none';
      if (!({ hole: /hole/, va: /vertical asymptote/, zero: /zero/ }[kind] || /^$/).test(at)) errs.push(`${w}: at x = ${q} the graph has a ${kind}, the key says "${at}"`);
      const ivs = S.sign.options.map(o => (/on \$\(([^)]*)\)\$/.exec(o) || [])[1]);
      if (new Set(ivs).size !== ivs.length) errs.push(`${w}: an interval is printed twice in the sign step`);
    } else if (p.type === 'va') {
      const x0 = S.x.cell.answer, L = near(spec, x0, -1e-6), Rv = near(spec, x0, 1e-6);
      if (!(Math.abs(L) > 1e4 && Math.abs(Rv) > 1e4)) errs.push(`${w}: x = ${x0} is not a vertical asymptote`);
      if (limOf(pick(S.left)) !== Math.sign(L) * Infinity) errs.push(`${w}: the left limit is wrong`);
      if (limOf(pick(S.right)) !== Math.sign(Rv) * Infinity) errs.push(`${w}: the right limit is wrong`);
      if (evalSpec(spec, S.zero.cell.answer) !== 0) errs.push(`${w}: the zero is wrong`);
    } else if (p.type === 'hole') {
      const h = S.hx.cell.answer;
      if (Number.isFinite(evalSpec(spec, h)) || !Number.isFinite(near(spec, h, 1e-6))) errs.push(`${w}: x = ${h} is not a hole`);
      const y = (near(spec, h, 1e-7) + near(spec, h, -1e-7)) / 2;
      if (!close(S.hy.cell.answer, y, 1e-5, 1e-6)) errs.push(`${w}: the hole's height is wrong`);
      const v = S.va.cell.answer;
      if (Math.abs(near(spec, v, 1e-6)) < 1e4) errs.push(`${w}: x = ${v} is not a vertical asymptote`);
    } else errs.push(`${w}: unknown kind ${p.type}`);
  };
  sweep(data, errs, (r, c, t) => model.generate(r, c, t), recheck);
  return errs;
}
