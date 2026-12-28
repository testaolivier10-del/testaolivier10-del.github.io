/* Validator for generalchemistry/data/tools/titration-lab.json (Titration Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here without the tool's formulas:
   neutral() adds the titrant one hundredth of a mmol at a time, and acidity() finds the pH with Newton steps on the proton balance
   (the tool halves an interval on the charge balance). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const close = (a, b, r) => Math.abs(a - b) <= r * Math.max(Math.abs(b), 1e-12);
const plain = s => String(s).replace(/<[^>]+>/g, '');
// the sample and the titrant meet bit by bit; what is there at the end (mmol)?
export const neutral = (n, t) => { let left = n, made = 0, extra = 0; const d = 0.0005; for (let i = Math.round(t / d); i > 0; i--) if (left > d / 2) { left -= d; made += d; } else extra += d; return { left: Math.max(0, left), made, extra }; };
// pH from the proton balance in x = pH, by Newton steps from several starts, kept inside 0 to 14
export const acidity = (s, v) => {
  const V = s.V + v, c = s.C * s.V / V, t = s.Ct * v / V, L = Math.LN10, K = s.kind === 'sa' ? null : 10 ** -s.pKa;
  const f = x => { const h = 10 ** -x, o = 1e-14 / h; return s.kind === 'sa' ? h - o + t - c : s.kind === 'wa' ? h - o + t - c / (1 + h / K) : h - o - t + c / (1 + K / h); };
  let x = 7; for (const st of [2, 5, 7, 9, 12]) { x = st; for (let i = 0; i < 400; i++) { const y = f(x), g = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6; const d = Math.max(-0.3, Math.min(0.3, y / g)); x -= d; if (Math.abs(d) < 1e-10) break; } if (Math.abs(f(x)) < 1e-9 * Math.max(1e-6, 10 ** -x + 1e-14 / 10 ** -x + t)) break; } return x;
};

export function recheck(p, w, errs) {
  const { model: X } = runtime('titration-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, p.answerText || '', ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (/[_^]/.test(plain(words))) bad('a formula is not set'); if (POS_RE.test(plain(words).replace(/Acid [A-Z]/g, ''))) bad('a choice is named by its place');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    const n = p.type === 'two' ? 3 : 4; if (p.options.length !== n || new Set(p.options.map(o => o.key)).size !== n || new Set(p.options.map(o => o.t)).size !== n) bad('options are not all different'); if (!p.options.some(o => o.key === p.answer)) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.cell) {
    const A = p.cell.answer, forms = p.ask === 'ka' ? [A.toExponential(1), (A * 1.5).toExponential(2), A.toExponential(1).replace('e-', ' x 10^-')] : [A.toFixed(p.type === 'ph' || p.ask === 'pka' ? 2 : 3), String(A)]; for (const f of forms) if (!X.check(p, f).ok) bad(`"${f}" is not accepted for ${A}`); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('an empty box is graded');
    for (const m of p.cell.mistakes) { const g = X.check(p, String(m.value)); if (g.ok || !g.why[0]) bad(`a known slip is accepted: ${m.value} for ${A}`); } if (X.check(p, String(A * 1.4 + 2)).ok) bad('far off is accepted');
  }
  const s = p.s, n = s && s.C * s.V, ve = s && n / s.Ct; if (s && !close(p.ve, ve, 1e-6)) bad(`equivalence at ${p.ve}, not ${ve}`);
  if (p.type === 'flask') { const q = neutral(n, s.Ct * p.v), key = q.extra > 0.002 ? 'over' : q.left > 0.002 ? 'both' : 'made'; if (key !== p.answer) bad(`key ${p.answer}, mixing gives ${key}`); if (p.v <= 0) bad('nothing added'); }
  if (p.type === 'plan') { const q = neutral(n, s.Ct * p.v), key = p.v === 0 ? 'start' : q.extra > 0.002 ? 'after' : q.left > 0.002 ? 'between' : 'eq'; if (key !== p.answer) bad(`key ${p.answer}, mixing gives ${key}`); }
  if (p.type === 'ph') { const v = acidity(s, p.v); if (Math.abs(v - p.cell.answer) > 0.0101) bad(`pH ${p.cell.answer}, the full balance gives ${v}`); }
  if (p.type === 'spot') {
    const q = neutral(20, 20 * p.way / ve); if (Math.round(q.left) !== p.d.left || Math.round(q.extra) !== p.d.extra || Math.round(q.made) !== p.d.made) bad(`the flask at ${p.way}: ${JSON.stringify(q)}`); if (!X.check(p, p.way).ok) bad('the shown answer is wrong'); if (!X.check(p, null).blank) bad('no answer is graded');
    let ok = 0, all = 0; for (let v = 0; v <= p.vmax + 1e-9; v += p.vmax / 150) { const g = X.check(p, v); all++; ok += g.ok; if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); if (g.ok && p.k !== 20 && p.k && (v > ve + 1e-6) !== (p.k > 20)) bad(`${v} is on the other side of the steep part`); } if (ok < 3 || ok > 0.12 * all) bad(`${ok} of ${all} places are right`);
  }
  if (p.type === 'read') { const pk = acidity(s, ve / 2), v = { pka: pk, ka: 10 ** -pk, veq: ve, conc: n / s.V, mass: +(/<b>(\d+) mg/.exec(p.text) || [])[1] / n }[p.ask]; if (p.ask === 'pka' ? Math.abs(v - p.cell.answer) > 0.12 : p.ask === 'ka' ? Math.abs(Math.log10(v / p.cell.answer)) > 0.12 : !close(p.cell.answer, v, 0.002)) bad(`${p.cell.answer}, not ${v}`); }
  if (p.type === 'two') {
    const [a, b] = p.two, k = q => q.s.kind === 'sa' ? -3 : q.s.pKa, e = q => acidity(q.s, q.ve), m = q => q.s.C * q.s.V; for (const q of p.two) if (!close(q.ve, m(q) / q.s.Ct, 1e-9)) bad('equivalence volume');
    const pick = (x, y) => Math.abs(x - y) < 1e-9 ? '=' : x > y ? a.n : b.n, key = { weak: pick(k(a), k(b)), conj: pick(k(a), k(b)), strongacid: pick(-k(a), -k(b)), conc: pick(m(a), m(b)), vol: pick(m(a), m(b)), eqph: pick(e(a), e(b)) }[p.ask]; if (key !== p.answer) bad(`key ${p.answer}, not ${key}`); if (p.ask === 'eqph' && Math.abs(e(a) - e(b)) < 0.4) bad('too close to tell'); if (p.ask === 'strongacid' && (a.s.kind === 'sa') === (b.s.kind === 'sa')) bad('not one strong acid'); if (m(a) !== m(b) && Math.abs(a.ve - b.ve) < 4) bad('steep parts too close');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('titration-lab');
  if (data.slug !== 'titration-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
