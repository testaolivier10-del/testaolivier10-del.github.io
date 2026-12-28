/* Validator for generalchemistry/data/tools/reaction-rate-lab.json (Reaction Rate Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here without the tool's
   formulas: ball() climbs the drawn hill in small steps, kAt() works with powers of ten and R in joules, and lines are read off at
   their ends. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, RJ = 8.31446;
const arr = x => JSON.parse(JSON.stringify(x));
const close = (a, b, r) => Math.abs(a - b) <= r * Math.max(Math.abs(b), 1e-12);
// a ball with energy E goes up from the reactants one step at a time; does it reach the top?
export const ball = (from, top, E) => { let h = 0; while (h < top - from) { h += 0.5; if (E < h) return false; } return true; };
export const ratio = (Ea, T1, T2) => 10 ** (Ea * 1000 / (RJ * Math.LN10) * (T2 - T1) / (T1 * T2));
const plain = s => String(s).replace(/<[^>]+>/g, '');

export function recheck(p, w, errs) {
  const { model: X } = runtime('reaction-rate-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, p.answerText || '', ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(plain(words))) bad('a choice is named by its place');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    const n = p.type === 'change' && p.ev === 'why' ? 4 : 3; if (p.options.length !== n || new Set(p.options.map(o => o.key)).size !== n || new Set(p.options.map(o => o.t)).size !== n) bad('options are not all different');
    if (!p.options.some(o => o.key === p.answer)) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    const A = p.cell.answer, forms = p.type === 'hill' ? [String(A), A + ' kJ/mol', String(A).replace('-', '−')] : [A.toPrecision(3), A.toPrecision(4), A.toExponential(3)];
    if (p.type === 'ea') forms.push(A.toFixed(1) + ' kJ/mol', (A * 1000).toFixed(0) + ' J/mol'); if (p.type === 'factor' && A > 100) { const e = Math.floor(Math.log10(A)); forms.push((A / 10 ** e).toFixed(2) + ' x 10^' + e, (A / 10 ** e).toFixed(2) + ' × 10' + e.toString().replace(/^/, '^')); }
    for (const f of forms) if (!X.check(p, f).ok) bad(`"${f}" is not accepted for ${A}`); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('an empty box is graded');
    for (const m of p.cell.mistakes) { const g = X.check(p, String(m.value)); if (g.ok || !g.why[0]) bad('a known slip is accepted'); } if (X.check(p, String(A + 0.3 * Math.abs(A) + 9)).ok) bad('far off is accepted');
  }
  if (p.type === 'hit') {
    const g = p.g, top = g.cat ?? g.top, ok = ball(g.r, top, g.E), said = /hits the <?b?>?(\w) end/.exec(p.text)[1], want = p.text[p.text.indexOf('→') + 3]; // A + BC → AB: the second letter of the product
    const key = said !== want ? 'side' : ok ? 'yes' : 'low'; if (key !== p.answer) bad(`key ${p.answer}, climbing gives ${key}`); if (said !== want && !ok) bad('both reasons at once'); if (g.E <= 0 || g.p < 0 || g.p > g.top - 10 || (g.cat != null && (g.cat <= Math.max(g.r, g.p) - 0 && g.cat <= g.r))) bad('the hill is not a hill');
    if (g.cat != null && g.cat <= g.p) bad('the catalyst path ends above its top');
  }
  if (p.type === 'hill') { const g = p.g, v = { fwd: g.top - g.r, rev: g.top - g.p, dh: g.p - g.r, cat: g.cat - g.r, catrev: g.cat - g.p }[p.ask]; if (v !== p.cell.answer) bad(`${p.cell.answer}, the picture says ${v}`); if (g.top <= Math.max(g.r, g.p) || (g.cat != null && (g.cat <= Math.max(g.r, g.p) || g.cat >= g.top)) || g.p < 0 || g.r === g.p) bad('the hill is not a hill'); if (p.ask !== 'dh' && v < 10) bad('no climb'); }
  if (p.type === 'change') {
    if (p.ev === 'why') { const g = p.g, m = Math.sqrt(g.T[1] / g.T[0]); if (p.answer !== 'share' || p.f < 1.25 * m * m) bad('the reason is not clear'); }
    else { const [a, b] = p.g.T, d = { hill: p.g.cat ? -1 : 0, share: p.g.cat ? 1 : Math.sign(b - a), often: Math.sign(b - a) || (p.g.many > 1 ? 1 : 0), dh: 0, made: 0 }[p.ask]; if (({ 1: '+', '-1': '-', 0: '0' })[d] !== p.answer) bad(`key ${p.answer}`); }
  }
  if (p.type === 'factor') { const g = p.g, v = g.cat != null ? 10 ** ((g.Ea - g.cat) * 1000 / (RJ * g.T[0] * Math.LN10)) : ratio(g.Ea, g.T[0], g.T[1]); if (!close(p.cell.answer, v, 0.004)) bad(`${p.cell.answer}, not ${v}`); if (g.cat != null && g.cat < 5) bad('catalyst barrier'); }
  if (p.type === 'ea') { const [[a, k1], [b, k2]] = p.pts, v = RJ / 1000 * Math.LN10 * Math.log10(k2 / k1) * a * b / (b - a); if (!close(p.cell.answer, v, 0.002) || v < 30 || v > 130) bad(`${p.cell.answer}, not ${v}`); }
  if (p.type === 'lines') { const at = x => p.g.L.map(l => [l.c + l.m * (x - 3), l.n]).sort((u, v) => v[0] - u[0]), hot = at(p.g.x[0]), cold = at(p.g.x[1]), drop = p.g.L.map(l => [hot.find(q => q[1] === l.n)[0] - cold.find(q => q[1] === l.n)[0], l.n]).sort((u, v) => v[0] - u[0]); const key = { steep: drop[0][1], warm: drop[0][1], flat: drop[2][1], cat: drop[2][1], hot: hot[0][1], cold: cold[0][1] }[p.ask]; if (key !== p.answer) bad(`key ${p.answer}, not ${key}`); if (drop[2][0] < 1) bad('a line without a barrier'); if (hot[0][0] - hot[1][0] < 1 || cold[0][0] - cold[1][0] < 1 || drop[0][0] - drop[1][0] < 1) bad('too close to tell'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('reaction-rate-lab');
  if (data.slug !== 'reaction-rate-lab') errs.push(`slug "${data.slug}"`);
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
