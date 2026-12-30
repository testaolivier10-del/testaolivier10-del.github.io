/* Validator for collegecalculus/data/tools/epsilon-delta-lab.json (Epsilon-Delta Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by brute force: the function
   is written again (val), and the largest delta is found by walking away from a in small steps and halving, never with the tool's
   inverses. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|\b1x|\$\$/;
export const arr = x => JSON.parse(JSON.stringify(x));
/* the function, written a second time */
export function val(c, x) {
  const m = c.m ? c.m[0] / c.m[1] : 0;
  switch (c.k) { case 'line': return m * x + c.b; case 'hole': return m * x + c.b; case 'root': return x >= 0 ? c.c * x ** 0.5 : NaN; case 'square': return x ** 2 + c.q; case 'recip': return c.c / x; default: return m * x + c.b + (x >= c.a ? c.J : 0); }
}
/* the largest delta by search: 0 if inputs right next to a already fail */
export function largest(c, eps, top) {
  const ok = t => [c.a - t, c.a + t].every(x => Math.abs(val(c, x) - c.L) < eps);
  if (!ok(1e-9) && !ok(1e-7)) return 0;
  const step = top / 4000; let t = step; while (t < top && ok(t)) t += step; if (t >= top) return Infinity;
  let a = t - step, b = t; if (a <= 0) a = 1e-9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; } return a;
}
const near = (a, b, t) => Math.abs(a - b) <= t;

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('epsilon-delta-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const c = p.c;
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.lines || []).map(l => l.t), ...(p.slips || []).map(s => s.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  // the printed formula is the function of the picture (a fraction, for a hole)
  if (c.k !== 'jump') { const s = X.tex(c).replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{x\}/g, 'sqrt(x)'), g = Cas.fn(s); for (const d of [0.37, -0.21, 0.05]) if (!near(g(c.a + d), val(c, c.a + d), 1e-7)) bad(`formula ${s}: ${g(c.a + d)} vs ${val(c, c.a + d)}`); if (!p.text.includes(X.tex(c))) bad('the function is not in the text'); }
  const G = (e, top) => largest(c, e, top || 60);
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four options'); if (!X.check(p, null).blank) bad('blank graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
    if (p.type === 'which') { const L = G(p.eps), n = p.D.filter(d => d <= L).length; if (String(n) !== p.answer) bad(`${n} work, key ${p.answer}`); if (p.D.some(d => Math.abs(d / L - 1) < 0.02)) bad('too close to call'); if (p.D.some(d => !p.text.includes(`= ${d}$`))) bad('a delta is missing'); }
    else { const es = p.options.slice(0, 3).map(o => +/= ([\d.]+)/.exec(o.t)[1]), none = es.filter(e => G(e) === 0); if (p.answer === 'all' ? none.length : none.length !== 1 || es[+p.answer.slice(1)] !== none[0]) bad(`no delta for ${none}, key ${p.answer}`); if (p.showEps !== (none[0] ?? Math.min(...es))) bad('the picture shows another demand'); }
  } else if (p.lines) {
    if (p.lines.length !== 6 || p.order.length !== 5) bad('lines'); if (p.order.join('') !== (p.sq ? 'edxbf' : 'edxfz')) bad('the order'); if (!X.check(p, p.order).ok) bad('the right order fails'); if (!X.check(p, []).blank) bad('empty graded'); for (const o of [p.order.slice(0, 4), p.order.slice().reverse(), p.order.concat('w'), ['w', ...p.order.slice(1)], [p.order[1], p.order[0], ...p.order.slice(2)]]) { const g = X.check(p, o); if (g.ok || !g.why[0]) bad(`order ${o} passes`); }
    const dl = /delta = (.*)\$/.exec(p.lines.find(l => l.key === 'd').t)[1].replace(/\\min\\left\(1, /, '').replace(/\\right\)/, '').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\varepsilon/g, 'E'), g = Cas.fn(dl, ['E']); for (const e of [0.01, 0.3, 1, 4]) { const d = p.sq ? Math.min(1, g(e)) : g(e), L = G(e, 80); if (d > L * (1 + 1e-6)) bad(`the proof's delta ${d} fails for ${e}: ${L}`); if (!p.sq && !near(d, L, 1e-6 * L)) bad('not the natural delta'); }
  } else {
    const key = p.key.d; if (!X.check(p, { d: key }).ok) bad(`its own key fails: ${key}`); if (!X.check(p, { d: '' }).blank || !X.check(p, { d: 'abc' }).blank) bad('blank or text graded');
    if (p.type === 'graph' || p.type === 'algebra') {
      const L = G(p.eps); if (!near(p.val, L, p.type === 'graph' ? 0.0051 : 1e-7)) bad(`key ${p.val}, found ${L}`); for (const v of [L * 1.2, L * 0.7, -L, 0]) { const g = X.check(p, { d: String(v) }); if (g.ok || !g.why[0]) bad(`${v} passes`); }
      if (p.marks) for (const x of p.marks) if (!near(Math.abs(val(c, x) - c.L), p.eps, 0.0051 * Math.abs((val(c, x + 1e-4) - val(c, x - 1e-4)) / 2e-4) + 1e-6)) bad(`mark ${x}`);
      for (const s of p.slips) if (Math.abs(s.v - p.val) > 2 * p.tol) { const g = X.check(p, { d: String(s.v) }); if (g.ok || !g.why[0]) bad('a slip passes'); }
    } else if (p.type === 'bound' && p.ask === 'M') { const M = 2 * c.a + p.cap; if (p.B !== M || +key !== M) bad('M'); for (const v of [M - 1, M + 1, 2 * c.a, c.a + p.cap]) if (v !== M && X.check(p, { d: String(v) }).ok) bad(`${v} passes`); }
    else {
      const cap = p.cap || Infinity, s = p.type === 'terms' ? c.m[1] / Math.abs(c.m[0]) : 1 / p.B, T = e => `${e}`; for (const e of [0.001, 0.05, 0.7, 2, 9]) { const L = G(e, 200), d = Math.min(cap, s * e); if (d > L * (1 + 1e-6)) bad(`key fails for ${e}: ${d} > ${L}`); if (p.type === 'terms' && !near(d, L, 1e-6 * L)) bad('not the largest'); }
      if (p.type === 'bound') { const e = p.B * cap, L = G(e, 200); if (!near(L, cap, 1e-6)) bad('the bound could be larger'); }
      const N = p.type === 'terms' ? `${c.m[1]}*epsilon/${Math.abs(c.m[0])}` : `ε/${p.B}`; for (const [t, want] of [[N, true], [`δ = ${N}`, true], [`(${N})/2`, true], [`(${N})*1.1`, false], [T(0.1), false], [`${N}+1`, false], [`-${N}`, false], [`0`, false]]) { const g = X.check(p, { d: t }); if (g.ok !== want || g.blank) bad(`${t} graded ${g.ok}`); if (!want && !g.why[0]) bad('no reason'); }
      if (p.type === 'bound' && !X.check(p, { d: `min(${p.cap}, e/${p.B})` }).ok) bad('min( , ) is not read');
    }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('epsilon-delta-lab'); if (!X) return ['no model'];
  if (data.slug !== 'epsilon-delta-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== x.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
