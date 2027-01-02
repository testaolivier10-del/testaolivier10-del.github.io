/* Validator for collegecalculus/data/tools/mixing-tank-lab.json (Mixing Tank Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way. The tank is read
   back from the words of the problem (or from its printed equation), the amount is stepped with Runge-Kutta from dA/dt = in - out, and
   every typed key, formula, equation and slip is compared with that, never with the closed formulas of the model. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|- -|\$\$|e[+-]\d|\d\.\d{9}/, n = s => +String(s).replace(/,/g, ''), near = (a, b, t) => Math.abs(a - b) <= t;

/* the amount after t minutes, stepped */
export function step(S, t, N = 1500) {
  const h = t / N, f = (x, A) => S.c * S.ri - S.ro * A / (S.V0 + (S.ri - S.ro) * x); let A = S.A0;
  for (let i = 0; i < N; i++) { const x = i * h, a = f(x, A), b = f(x + h / 2, A + h * a / 2), c = f(x + h / 2, A + h * b / 2), d = f(x + h, A + h * c); A += h * (a + 2 * b + 2 * c + d) / 6; }
  return A;
}
/* the tank as the words tell it */
export function read(text) {
  const m = /holds ([\d,.]+) (L|gal) of (?:water with (?:some \w+|([\d,.]+) (kg|g|lb) of (\w+)) in it|pure water)\. (?:Water with ([\d.]+) (kg|g|lb) of (\w+) per (liter|gallon)|Pure water) flows in at ([\d.]+) (?:L|gal)\/min, and the stirred mixture flows out at ([\d.]+) (?:L|gal)\/min/.exec(text);
  return m && { V0: n(m[1]), A0: m[3] ? n(m[3]) : /some/.test(m[0]) ? null : 0, c: m[6] ? +m[6] : 0, ri: +m[10], ro: +m[11] };
}
const plain = t => { let s = t; for (let i = 0; i < 4; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\^\{([^{}]*)\}/g, '^($1)'); return s.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*'); };

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('mixing-tank-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const { S } = p;
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  // the tank of the words is the tank of the picture
  const R = read(p.text), eqn = /\\frac\{dA\}\{dt\} = ([\d.]+) - ([\d.]+)A\$/.exec(p.text), want = /holds ([\d,.]+) (?:L|gal)\. Water with \w+ in it flows in at ([\d.]+) .* should hold ([\d,.]+) /.exec(p.text);
  if (R) { for (const k of ['V0', 'c', 'ri', 'ro']) if (!near(R[k], S[k], 1e-9)) bad(`${k}: text ${R[k]}, tank ${S[k]}`); if (R.A0 != null && !near(R.A0, S.A0, 1e-9)) bad(`start: text ${R.A0}, tank ${S.A0}`); }
  else if (eqn) { if (!near(+eqn[1], S.c * S.ri, 1e-9) || !near(+eqn[2], S.ro / S.V0, 1e-9)) bad(`equation ${eqn[0]}`); const a = /At the start \$A = ([\d.]+)\$/.exec(p.text); if (!a || +a[1] !== S.A0) bad('start of the equation'); }
  else if (want) { if (n(want[1]) !== S.V0 || +want[2] !== S.ri) bad('tank of the words'); } else bad('no tank in the text');
  const d = S.ri - S.ro, tEnd = d > 0 ? (S.cap - S.V0) / d : d < 0 ? S.V0 / -d : 5 * S.V0 / S.ro; if (S.A0 < 0 || S.V0 >= S.cap) bad('tank');
  const right = (A, t) => S.c * S.ri - S.ro * A / (S.V0 + d * t);
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
  }
  if (p.type === 'eq') for (const o of p.options) { const f = Cas.fn(plain(/= (.*)\$$/.exec(o.t)[1]), ['A', 't']), same = [[3, 0.1], [40, 0.4], [170, 0.7]].every(([A, q]) => near(f({ A, t: q * tEnd }), right(A, q * tEnd), 1e-6 * (1 + Math.abs(right(A, q * tEnd))))); if (same !== (o.key === p.answer)) bad(`${o.t} is ${same ? '' : 'not '}the equation`); }
  if (p.type === 'term') { const now = /So \$\\frac\{dA\}\{dt\} = (-?[\d.]+)\$ at the start/.exec(p.text); if (now && !near(+now[1], right(S.A0, 0), 1e-9)) bad('rate at the start'); }
  const typed = (t, ok, m) => { const g = X.check(p, { e: t }); if (g.ok !== ok || g.blank || !ok && !g.why[0]) bad(`${m || ''} ${t} graded ${g.ok}${g.blank ? ' blank' : ''}`); };
  if (p.fields) { if (!X.check(p, { e: ' ' }).blank || !X.check(p, { e: '3+' }).blank) bad('blank graded'); typed(p.key.e, true, 'key'); const f = X.field(p, 'e', p.key.e); if (!f.ok || Tex.check(`$${f.tex}$`).length) bad('preview of the key'); }
  if (p.vars) {
    const f = Cas.fn(p.key.e, p.vars), at = (A, t) => p.vars.length > 1 ? f({ A, t }) : f(p.vars[0] === 'A' ? A : t);
    if (p.type === 'rate') for (const [A, q] of [[5, 0.2], [60, 0.8]]) { const v = S.ro * A / (S.V0 + d * q * tEnd); if (!near(at(A, q * tEnd), v, 1e-9 * v)) bad(`rate out ${at(A, q * tEnd)} vs ${v}`); }
    if (p.type === 'volume') for (const q of [0, 0.3, 0.8]) if (!near(at(0, q * tEnd), S.V0 + d * q * tEnd, 1e-9 * S.V0)) bad('volume');
    if (p.type === 'formula') { for (const q of [0, 0.15, 0.5, 0.85]) { const v = step(S, q * tEnd); if (!near(at(0, q * tEnd), v, 1e-6 * (1 + Math.abs(v)))) bad(`A(${q * tEnd}) = ${at(0, q * tEnd)}, stepped ${v}`); } const g = Cas.fn(plain(/= (.*)\$\.$/.exec(p.ans)[1]), ['t']); if (!near(g(0.4 * tEnd), at(0, 0.4 * tEnd), 1e-6 * (1 + Math.abs(at(0, 0.4 * tEnd))))) bad('printed formula'); }
    const D = p.dom || { A: [1, 60], t: [0, d ? tEnd * 0.9 : 50] }; for (const m of p.mistakes) { const h = Cas.fn(m.expr, p.vars), eq = [0.21, 0.55, 0.9].every(q => { const s = {}; p.vars.forEach((v, i) => { s[v] = D[v][0] + (D[v][1] - D[v][0]) * (i ? 1 - q : q); }); const arg = p.vars.length > 1 ? s : s[p.vars[0]]; return near(h(arg), f(arg), 1e-7 * (1 + Math.abs(f(arg)))); }); typed(m.expr, eq, 'slip'); if (!eq && X.check(p, { e: m.expr }).why[0] !== m.why && !p.mistakes.some(z => z.why === X.check(p, { e: m.expr }).why[0])) bad(`reason for ${m.expr}`); }
  } else if (p.fields) {
    let v; if (p.type === 'rate') v = S.c * S.ri; if (p.type === 'steady') v = want ? n(want[3]) / S.V0 : step({ ...S, A0: S.A0 }, 40 * S.V0 / S.ro, 4000);
    if (p.type === 'amount') { const t = /after (\d+) minutes\?/.exec(p.text), g = /does it hold ([\d.]+) /.exec(p.text); if (t) { v = step(S, +t[1]); if (+t[1] > tEnd) bad('after the end'); } else { let a = 0, b = 60 * S.V0 / S.ro; const X1 = +g[1], up = X1 > S.A0; for (let i = 0; i < 46; i++) { const m = (a + b) / 2; if ((step(S, m, 400) < X1) === up) a = m; else b = m; } v = a; } }
    if (p.type === 'volume') { const t = /[Aa]fter (\d+) minutes/.exec(p.text), g = /finds ([\d.]+) /.exec(p.text), room = /room for ([\d,.]+) /.exec(p.text); v = g ? +g[1] / (S.V0 + d * t[1]) : t ? S.V0 + d * t[1] : room ? (n(room[1]) - S.V0) / d : S.V0 / -d; if (g) { const s = step(S, +t[1]); if (!near(s, +g[1], 1e-5 * s) || S.A0 < 0) bad(`the test finds ${g[1]}, the tank has ${s}`); } if (t && +t[1] > tEnd) bad('after the end'); }
    if (!near(p.val, v, 2e-5 * Math.abs(v) + 1e-9)) bad(`key ${p.val}, worked out ${v}`); if (!near(Cas.number(p.key.e), p.val, 1e-6 * Math.abs(p.val))) bad(`typed key ${p.key.e}`);
    typed(`${X.tn(p.val)}`, true); typed(String(p.val * 1.3 + 1), false); typed(String(-p.val), false); if (p.type === 'amount') typed(p.val.toFixed(2), true); for (const m of p.slips) typed(String(+m.v.toPrecision(12)), near(m.v, p.val, p.type === 'amount' ? 0.0051 : 1e-6 * Math.abs(p.val)), 'slip');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('mixing-tank-lab'); if (!X) return ['no model'];
  if (data.slug !== 'mixing-tank-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (!topicOk(p.topic, map)) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
