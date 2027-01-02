/* Validator for generalchemistry/data/tools/line-spectra-lab.json (Line Spectra Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here from the Rydberg formula
   (1/λ = R Z² (1/f² − 1/i²), R typed apart from the tool's constants) and, for unknown atoms, by subtracting every pair of levels. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, R = 1.0973731568e7, h = 6.62607015e-34, c = 299792458;
const arr = x => JSON.parse(JSON.stringify(x));
export const rydberg = (i, f, Z = 1) => 1e9 / (R * Z * Z * (1 / (f * f) - 1 / (i * i))); // nm
export const joules = (i, f, Z = 1) => h * c / (rydberg(i, f, Z) * 1e-9);
const close = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
const jumpsIn = t => [...t.matchAll(/level (\d) to level (\d)/g)].map(m => [+m[1], +m[2]]);

export function recheck(p, w, errs) {
  const { model: X } = runtime('line-spectra-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || ''])].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (POS_RE.test(words)) bad('a choice is named by its place');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.key)).size !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('options are not four different ones: ' + p.options.map(o => o.t).join(' | '));
    if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t;
  if (p.type === 'which') { // exactly one choice makes this line, and it goes the right way
    const L = p.options.map(o => ({ o, j: jumpsIn(o.t)[0] })).filter(q => q.j && close(rydberg(Math.max(...q.j), Math.min(...q.j)), p.w, 0.006) && (q.j[0] < q.j[1]) === p.dark); if (L.length !== 1 || L[0].o.key !== p.answer) bad(`jump for ${p.w} nm: ${L.length} fit`);
  }
  if (p.type === 'rank') { const v = p.options.map(o => ({ k: o.key, w: rydberg(...jumpsIn(o.t)[0]) })).sort((a, b) => a.w - b.w), long = /longest|least|lowest/.test(p.ask); if ((long ? v[3] : v[0]).k !== p.answer) bad('order'); for (let i = 1; i < 4; i++) if (v[i].w / v[i - 1].w < 1.01) bad('two jumps too close'); }
  if (p.type === 'atom') {
    const v = p.v, D = []; for (let i = 0; i < v.length; i++) for (let k = 0; k < i; k++) D.push({ i, k, d: v[i] - v[k] }); const has = x => D.filter(d => Math.abs(d.d - x) < 0.051), num = t => parseFloat(t);
    if (v.some((x, i) => x >= 0 || i && x <= v[i - 1])) bad('levels out of order'); D.sort((a, b) => a.d - b.d); for (let i = 1; i < D.length; i++) if (D[i].d - D[i - 1].d < 0.3) bad('two gaps too close');
    if (p.ask === 'not') for (const o of p.options) if (!!has(num(o.t)).length === (o.key === p.answer)) bad(`${o.t} wrong`);
    if (p.ask === 'absorb') for (const o of p.options) if (has(num(o.t)).some(d => d.k === 0) !== (o.key === p.answer)) bad(`${o.t} wrong`);
    if (p.ask === 'count' && parseInt(right) !== D.length) bad('count'); if (p.ask === 'long') { const j = jumpsIn(right.replace('Level', 'level'))[0], lo = /longest/.test(p.text), d = lo ? D[0] : D[D.length - 1]; if (j[0] !== d.i + 1 || j[1] !== d.k + 1) bad('longest or shortest'); }
  }
  if (p.type === 'lamp') { const lines = ids => ids.flatMap(id => X.lamp(id).L.map(l => l[0])), lit = lines(p.gas); let ok = 0; for (const o of p.options) { const ids = o.key.split('+'), all = lines(ids); if (all.length === lit.length && all.every(x => lit.includes(x))) { ok++; if (o.key !== p.answer) bad('another set of gases fits'); } for (const id of ids) if (!p.refs.includes(id)) bad(`no strip for ${id}`); } if (ok !== 1) bad(`${ok} sets fit`); }
  if (p.type === 'photon') {
    const A = p.cell.answer, want = p.unit === 'nm' ? rydberg(...p.j, p.Z) : p.unit === 'J' ? joules(...p.j, p.Z) : joules(...p.j, p.Z) / h; if (!close(A, want, 0.003)) bad(`${A} ${p.unit}, Rydberg gives ${want}`);
    const e = A.toExponential(2).split('e'), sup = String(+e[1]).replace(/[-\d]/g, x => x === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]); for (const s of [A.toExponential(2), `${e[0]} x 10^${+e[1]}`, `${e[0]} × 10${sup} ${p.unit}`, `${e[0]}*10^(${+e[1]})`, ...(p.unit === 'nm' ? [A.toPrecision(3), A.toPrecision(4) + ' nm', (A * 1e-9).toExponential(3) + ' m'] : [])]) if (!X.check(p, s).ok) bad(`"${s}" is not accepted`);
    if (!X.check(p, ' ').blank) bad('an empty box is graded'); for (const q of p.cell.mistakes) { const g = X.check(p, q.value.toExponential(4)); if (g.ok || !g.why[0]) bad('a known slip is accepted'); } if (X.check(p, (A * 1.05).toExponential(3)).ok) bad('5% off is accepted'); if (X.check(p, (A * 10).toExponential(3)).ok) bad('ten times is accepted');
  }
  if (p.type === 'level') { // the only whole level that fits what is printed
    const m = /<b>([\d.]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))? (nm|J)<\/b>/.exec(p.text); if (!m) bad('no photon'); else { const val = +m[1] * (m[2] ? 10 ** +m[2].replace(/./g, x => x === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x)) : 1), J = m[3] === 'J' ? val : h * c / (val * 1e-9), fit = []; for (let n = 1; n <= 12; n++) if (n !== p.known && (p.k === 1 ? n < p.known : n > p.known) && close(joules(Math.max(n, p.known), Math.min(n, p.known), p.Z), J, 0.006)) fit.push(n); if (fit.length !== 1 || fit[0] !== p.cell.answer) bad(`levels that fit: ${fit}, key ${p.cell.answer}`); }
    if (!X.check(p, String(p.cell.answer)).ok || !X.check(p, 'n = ' + p.cell.answer).ok) bad('answer not taken'); for (let n = 1; n < 9; n++) if (n !== p.cell.answer) { const g = X.check(p, String(n)); if (g.ok || !g.why[0] || BAD.test(g.why[0])) bad(`level ${n}`); }
  }
  if (p.type === 'make') {
    const all = arr(X.JUMPS), key = q => q.join('>'); if (!X.check(p, []).blank) bad('an empty strip is graded'); if (!X.check(p, p.want).ok) bad('the shown answer is wrong'); let n = 0; for (const j of all) { const g = X.check(p, [j]); if (g.ok) n++; else if (!g.why[0] || BAD.test(g.why[0])) bad('no reason'); if (g.ok !== (p.want.length === 1 && key(j) === key(p.want[0]))) bad(`${key(j)} graded ${g.ok}`); if (X.check(p, [...p.want, j]).ok !== p.want.some(q => key(q) === key(j))) bad('an extra line is accepted'); }
    if (p.want.length === 1 && n !== 1) bad(`${n} jumps work`); const nums = [...p.text.matchAll(/<b>([\d.]+) nm<\/b>/g)].map(m => +m[1]).sort((a, b) => a - b), w = p.want.map(q => rydberg(...q)).sort((a, b) => a - b); if (nums.length && !nums.every((x, i) => close(x, w[i], 0.006))) bad('wavelength in the text');
    if (p.ask === 'end' || p.ask === 'start') { const k = +/level (\d)/.exec(p.text)[1], L = all.filter(q => q[p.ask === 'end' ? 1 : 0] === k).sort((a, b) => rydberg(...a) - rydberg(...b)), t = /longest/.test(p.text) ? L[L.length - 1] : L[0]; if (key(t) !== key(p.want[0])) bad('longest or shortest'); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('line-spectra-lab');
  if (data.slug !== 'line-spectra-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const x of data.contexts || []) { if (!topicOk(x.topic, map)) errs.push(`context ${x.id}: unknown topic "${x.topic}"`); for (const t of x.types || []) at[t] = x.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
