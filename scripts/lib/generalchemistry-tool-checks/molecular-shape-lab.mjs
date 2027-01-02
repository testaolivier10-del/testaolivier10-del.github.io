/* Validator for generalchemistry/data/tools/molecular-shape-lab.json (Molecular Shape Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here. Lone pairs come from
   counting valence electrons, shapes from a table typed apart from the tool's, and polarity from symmetry: equal bonds cancel only in
   the seven even arrangements. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const COL = { H: 1, Be: 2, B: 13, C: 14, Si: 14, N: 15, P: 15, As: 15, O: 16, S: 16, Se: 16, Te: 16, Ge: 14, Sb: 15, F: 17, Cl: 17, Br: 17, I: 17, Xe: 18 }, val = e => COL[e] > 2 ? COL[e] - 10 : COL[e];
/* [atoms, lone pairs] around the center, from the electrons alone: fill the outer atoms, the rest sits on the center */
export const vsepr = s => { const e = val(s.c) + s.o.reduce((a, x) => a + val(x[0]), 0) - s.q, left = e - s.o.reduce((a, x) => a + (x[0] === 'H' ? 2 : 8), 0); return [s.o.length, left / 2]; };
const NAMES = [[, , 'linear', 'trigonal planar', 'tetrahedral', 'trigonal bipyramidal', 'octahedral'], [, , 'bent', 'trigonal pyramidal', 'seesaw', 'square pyramidal'], [, , 'bent', 'T-shaped', 'square planar'], [, , 'linear']];
export const nameOf = (b, l) => (NAMES[l] || [])[b], groupsOf = n => NAMES[0][n];
const EVEN = new Set(['2+0', '3+0', '4+0', '5+0', '6+0', '2+3', '4+2']);
export const polarOf = s => { const [b, l] = vsepr(s), el = new Set(s.o.map(x => x[0])); return el.size > 1 || !EVEN.has(`${b}+${l}`); };
const REAL = { 180: '2+0 2+3', 120: '3+0', 109.5: '4+0', 107: '3+1', 104.5: '2+2', 90: '6+0 4+2' };

export function recheck(p, w, errs) {
  const { model: X } = runtime('molecular-shape-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const S = id => arr(X.spec(id));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || ''])].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (POS_RE.test(words)) bad('a choice is named by its place'); if (/\b1 (bonds|atoms|groups|lone pairs)\b/.test(words)) bad('one in the plural');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    const n = p.type === 'angle' ? p.L.length : 4; if (p.options.length !== n || new Set(p.options.map(o => o.key)).size !== n || new Set(p.options.map(o => o.t)).size !== n) bad('options are not all different: ' + p.options.map(o => o.t).join(' | ')); if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t.toLowerCase();
  if (p.type === 'shape') { const [b, l] = vsepr(S(p.s)), want = p.ask === 'shape' ? nameOf(b, l) : p.ask === 'groups' ? groupsOf(b + l) : l ? `${l} lone pair${l > 1 ? 's' : ''}` : 'none'; if (right !== want.toLowerCase()) bad(`${p.s} ${p.ask}: key ${right}, electrons give ${want}`); if (p.ask === 'pairs' && !p.hide) bad('the drawing gives the answer away'); }
  if (p.type === 'build') { const v = vsepr(S(p.s)); for (let b = 2; b <= 6; b++) for (let l = 0; l <= 3; l++) { const g = X.check(p, [b, l]); if (g.ok !== (b === v[0] && l === v[1])) bad(`${b}+${l} graded ${g.ok}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); } if (!X.check(p, null).blank) bad('nothing set is graded'); }
  if (p.type === 'polar') { if ((p.answer === 'p') !== polarOf(S(p.s))) bad(`${p.s} polarity`); if (X.dipoles(p.m).polar !== polarOf(S(p.s))) bad(`${p.s}: the arrows say something else`); }
  if (p.type === 'odd') { const v = p.L.map(id => [id, polarOf(S(id))]), k = v.filter(x => x[1] === p.ask); if (k.length !== 1 || k[0][0] !== p.answer) bad(`${k.length} fit`); }
  if (p.type === 'angle') { const v = p.L.map(id => { const [b, l] = vsepr(S(id)), a = Object.keys(REAL).find(k => REAL[k].split(' ').includes(`${b}+${l}`)); return [id, +a]; }).sort((a, b) => a[1] - b[1]); if (v.some(x => !x[1]) || new Set(v.map(x => x[1])).size !== v.length) bad('angles'); if ((p.ask === 'largest' ? v[v.length - 1] : v[0])[0] !== p.answer) bad('order'); }
  if (p.type === 'part') { if (p.ask === 'shape' && right !== nameOf(p.b, p.l).toLowerCase()) bad('shape'); if (p.ask === 'angle') { const g = p.b + p.l, w = { 2: '180', 3: '120', 4: '109.5' }[g] + '°'; if (!right.endsWith(w) || /less/.test(right) !== p.l > 0) bad(`angle ${right}`); } }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('molecular-shape-lab');
  if (data.slug !== 'molecular-shape-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const x of data.contexts || []) { if (!topicOk(x.topic, map)) errs.push(`context ${x.id}: unknown topic "${x.topic}"`); for (const t of x.types || []) at[t] = x.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
