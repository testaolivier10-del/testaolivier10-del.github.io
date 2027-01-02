/* Validator for generalchemistry/data/tools/limiting-reactant-lab.json (Limiting Reactant Lab), run by
   check-generalchemistry-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type, each
   answered again here without the tool's formulas: react() removes molecules one run at a time, and extent() finds how far a
   reaction goes by halving an interval until a reactant would go below zero. Molar masses are added up here from their own table. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
// IUPAC abridged standard atomic weights (2021), typed apart from the course's table
const W = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Li: 6.94, Na: 22.990, Mg: 24.305, Al: 26.982, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Ti: 47.867, Cr: 51.996, Fe: 55.845, Zn: 65.38, Br: 79.904, Sn: 118.71, I: 126.90 };
export const atomsOf = f => { const o = {}; for (const [, e, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[e] = (o[e] || 0) + (+n || 1); return o; };
export const mass = f => Object.entries(atomsOf(f)).reduce((s, [e, n]) => s + W[e] * n, 0);
export const react = (x, a, b) => { let n = [a, b], k = 0; while (n[0] >= x.r[0][0] && n[1] >= x.r[1][0]) { n = [n[0] - x.r[0][0], n[1] - x.r[1][0]]; k++; } return { k, left: n, made: x.p.map(p => p[0] * k) }; };
export const extent = (x, a, b) => { let lo = 0, hi = 1e4; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (a - x.r[0][0] * m < 0 || b - x.r[1][0] * m < 0) hi = m; else lo = m; } return lo; };
const code = q => q.made.join('.') + '/' + q.left.join('.');
const close = (a, b, r) => Math.abs(a - b) <= r * Math.max(Math.abs(b), 1e-9);

export function recheck(p, w, errs) {
  const { model: X } = runtime('limiting-reactant-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const x = arr(X.rx(p.rx));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(words)) bad('a choice is named by its place');
  if (/\b1 runs\b|\b1 times\b/.test(words)) bad('one run in the plural');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    const n = p.type === 'first' ? 3 : 4; if (p.options.length !== n || new Set(p.options.map(o => o.key)).size !== n || new Set(p.options.map(o => o.t)).size !== n) bad('options are not all different');
    if (!p.options.some(o => o.key === p.answer)) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'after') { const q = react(x, ...p.n); if (code(q) !== p.answer) bad(`key ${p.answer}, taking molecules out gives ${code(q)}`); if (Math.max(...p.n) > 18) bad('too many molecules'); }
  if (p.z) {
    const m = x.r.map(r => mass(r[1])), n = p.inMol ? p.z.n : p.z.g.map((g, i) => g / m[i]), k = extent(x, ...n), left = n.map((v, i) => v - x.r[i][0] * k), lim = left[0] < left[1] ? 0 : 1; // the one that hits zero
    const L = Math.abs(left[0]) < 1e-6 * n[0] ? 0 : 1; if (Math.abs(left[L]) > 1e-6 * n[L]) bad('nothing runs out'); if (lim !== L && Math.abs(left[lim]) > 1e-9) bad('limiting');
    if (Math.abs(left[0] / x.r[0][0] - left[1] / x.r[1][0]) < 0.08 * k) bad('too close to the exact ratio');
    if (p.type === 'first' && p.answer !== String(L)) bad(`key ${p.answer}, ${x.r[L][1]} runs out`);
    if (p.cell) {
      const made = x.p.map(q => q[0] * k * mass(q[1])), rest = left[1 - L] * m[1 - L], want = p.type === 'make' ? made.find(v => close(v, p.cell.answer, 0.004)) : close(rest, p.cell.answer, 0.02) || Math.abs(rest - p.cell.answer) < 0.004 * p.z.g[1 - L] ? rest : undefined; if (want === undefined) bad(`${p.cell.answer} g is not what forms or is left`);
      if (!close(made.reduce((a, b) => a + b, 0) + rest, p.z.g[0] + p.z.g[1], 0.002)) bad('mass is not conserved');
      const A = p.cell.answer; for (const s of [A.toPrecision(3), A.toPrecision(4) + ' g', String(A).slice(0, 7), (A / 1000).toPrecision(4) + ' kg']) if (!X.check(p, s).ok) bad(`"${s}" is not accepted`); if (!X.check(p, '').blank) bad('an empty box is graded');
      for (const q of p.cell.mistakes) { const g = X.check(p, String(q.value)); if (g.ok || !g.why[0]) bad('a known slip is accepted'); } if (X.check(p, String(A * 1.3)).ok) bad('30% off is accepted');
    }
  }
  if (p.type === 'graph') {
    const g = p.g, amt = v => { const n = [0, 0]; n[g.fixed] = x.r[g.fixed][0] * p.k; n[g.vary] = v; return extent(x, ...n); }, y = v => amt(v) * x.p[0][0];
    if (!close(y(g.bend), g.top, 1e-6) || y(g.bend - 0.5) > g.top - 1e-3 || !close(y(g.max), g.top, 1e-6)) bad('the line is not the reaction');
    if (p.ask === 'fixed' && +p.answer !== x.r[g.fixed][0] * p.k) bad('fixed amount'); if (p.ask === 'much' && !close(y(p.tryAt), +p.answer, 1e-6)) bad('amount after the bend');
    if (p.ask === 'where') { const v = y(p.tryAt + 0.01) - y(p.tryAt) > 1e-6 ? 'f' : 'v'; if (v !== p.answer || p.tryAt === g.bend) bad('what is left at the dot'); }
  }
  if (p.type === 'mix') {
    const c = x.r.map(r => r[0]); let n = 0; for (let a = 0; a <= 6 * c[0]; a++) for (let b = 0; b <= 6 * c[1]; b++) { if (!a && !b) continue; const q = react(x, a, b), g = X.check(p, [a, b]); if (g.ok !== (code(q) === p.answer)) bad(`${a}, ${b} graded ${g.ok}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); n += g.ok; }
    if (n !== 1) bad(`${n} settings work`); if (!X.check(p, [0, 0]).blank) bad('an empty box is graded'); if (!X.check(p, p.way).ok) bad('the shown answer is wrong'); if (p.way.some((v, i) => v > 6 * c[i])) bad('the shown answer is off the track');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('limiting-reactant-lab');
  if (data.slug !== 'limiting-reactant-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
