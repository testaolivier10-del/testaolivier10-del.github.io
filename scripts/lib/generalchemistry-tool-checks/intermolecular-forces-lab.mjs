/* Validator for generalchemistry/data/tools/intermolecular-forces-lab.json (Intermolecular Forces Lab), run by
   check-generalchemistry-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered
   again here. Electrons are added up from the formula with atomic numbers typed here, the kind of force comes from a table of its own
   (POLAR, HON), the boiling points are the measured ones, and a mark is inside a molecule only if both its atoms are joined by a bond. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const Z = { H: 1, He: 2, C: 6, N: 7, O: 8, F: 9, Ne: 10, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18, Ge: 32, As: 33, Se: 34, Br: 35, Kr: 36, I: 53, Xe: 54 };
export const electrons = f => { let s = 0; f = f.replace(/\(([^)]*)\)(\d*)/g, (_, g, n) => g.repeat(+n || 1)); for (const [, e, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) s += Z[e] * (+n || 1); return s; };
const HON = new Set(['HF', 'H2O', 'NH3', 'CH3OH', 'C2H5OH', 'C3H7OH', 'HOC2H4OH', 'CH3COOH', 'CH3NH2', 'C2H5NH2', 'H2O2', 'N2H4']);
const POLAR = new Set(['HCl', 'HBr', 'HI', 'H2S', 'H2Se', 'PH3', 'AsH3', 'CH3F', 'CH3Cl', 'CHCl3', 'SO2', 'CH3OCH3', 'C2H5OC2H5', 'CH3COCH3', 'CH3CHO', 'CH2O', '(CH3)3N']);
export const kindOf = id => HON.has(id) ? 'H' : POLAR.has(id) ? 'D' : 'L';
const hasNOF = id => /N(?!e)|O|F/.test(id);

export function recheck(p, w, errs) {
  const { model: X } = runtime('intermolecular-forces-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const S = id => arr(X.sub(id));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...p.options.flatMap(o => [o.t, o.why || ''])].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (POS_RE.test(words)) bad('a choice is named by its place'); if (/\ban C|\ba [FHONS]–/.test(words.replace(/<[^>]*>/g, ''))) bad('a or an');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const n = p.type === 'boil' ? p.L.length : p.type === 'where' ? p.marks.length : 4; if (p.options.length !== n || n < 2 || new Set(p.options.map(o => o.key)).size !== n || new Set(p.options.map(o => o.t)).size !== n) bad('options are not all different: ' + p.options.map(o => o.t).join(' | ')); if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the key is not among the options');
  for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad(`no reason for ${o.t}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  if (p.type === 'where') { const D = arr(X.DRAW[p.s]), inside = q => q.kind === 'in' && !!D.b[q.b]; for (const q of p.marks) { const right = p.ask === 'inside' ? inside(q) : q.kind === 'out'; if (right !== (String(q.n) === p.answer)) bad(`mark ${q.n}`); if (q.kind === 'in' && !(q.m >= 0 && q.m < 3)) bad('molecule'); } if (new Set(p.marks.map(q => q.kind === 'in' ? `${q.m}.${q.b}` : 'g' + q.g)).size !== n) bad('two marks on one spot'); if (p.ask === 'hb' && kindOf(p.s) !== 'H') bad('no hydrogen bond there'); }
  if (p.type === 'acts' && !p.pick && p.answer !== kindOf(p.s)) bad(`${p.s} ${p.answer}`); if (p.type === 'acts' && p.pick) { const v = p.L.filter(id => kindOf(id) === p.pick); if (v.length !== 1 || v[0] !== p.answer) bad(`${v.length} fit`); }
  if (p.type === 'boil') { const v = p.L.map(S).sort((a, b) => a.bp - b.bp), t = p.ask === 'highest' ? v[v.length - 1] : v[0]; if (t.id !== p.answer) bad('order'); for (let i = 1; i < v.length; i++) { if (v[i].bp - v[i - 1].bp < 4) bad(`${v[i].id} and ${v[i - 1].id} too close`); if (!X.why2(v[i], v[i - 1])) bad(`the rules do not put ${v[i].id} above ${v[i - 1].id}`); } }
  if (p.type === 'why') { const a = S(p.a), b = S(p.b); if (a.bp <= b.bp) bad('the wrong way round'); const k = p.answer; if (k === 'H' && !(kindOf(a.id) === 'H' && kindOf(b.id) !== 'H')) bad('hydrogen bonds'); if (k === 'D' && !(kindOf(a.id) === 'D' && kindOf(b.id) === 'L' && Math.abs(electrons(a.id) - electrons(b.id)) <= 0.1 * electrons(a.id) + 0.5)) bad('polarity'); if (k === 'size' && !(electrons(a.id) > electrons(b.id) && !(kindOf(a.id) === 'H' && kindOf(b.id) !== 'H'))) bad('size'); if (k === 'shape' && electrons(a.id) !== electrons(b.id)) bad('shape'); for (const o of p.options) if (o.key !== k) { if (o.key === 'H' && kindOf(a.id) === 'H' || o.key === 'D' && kindOf(a.id) !== 'L' || o.key === 'size' && electrons(a.id) > electrons(b.id) * 1.06) bad(`"${o.t}" is true as well`); } }
  if (p.type === 'change') { const r = p.options.find(o => o.key === p.answer).t; if (!/between the molecules$/.test(r)) bad('answer'); if (/Hydrogen bonds/.test(r) !== (kindOf(p.s) === 'H') || /Dipole/.test(r) !== (kindOf(p.s) === 'D')) bad('kind of force'); }
  if (p.type === 'mix') { const h = HON.has(p.a) || HON.has(p.b), want = !h ? 'nod' : hasNOF(p.a) && hasNOF(p.b) ? 'yes' : 'noa'; if (p.answer !== want) bad(`${p.a} ${p.b}: ${p.answer}, not ${want}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('intermolecular-forces-lab');
  if (data.slug !== 'intermolecular-forces-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const x of data.contexts || []) { if (!topicOk(x.topic, map)) errs.push(`context ${x.id}: unknown topic "${x.topic}"`); for (const t of x.types || []) at[t] = x.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
