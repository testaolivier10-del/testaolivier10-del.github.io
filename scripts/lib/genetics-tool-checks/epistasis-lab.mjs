/* Validator for genetics/data/tools/epistasis-lab.json (Epistasis Lab), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type, each rebuilt with
   the model the page runs and checked against expect(), a separate enumeration written here: every egg with every
   pollen grain, and each offspring walked along the pathway as a small machine. The model never marks its own work. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
export const GENOS = [2, 1, 0].flatMap(a => [2, 1, 0].map(b => [a, b]));

/* One plant: start with the white compound, let each working enzyme act on what is there, and say what color is left. */
export function grow(c, a, b) {
  const has = new Set(['start']), steps = {
    next: [['start', 'mid', a > 0], ['mid', 'end', b > 0]],
    same: [['start', 'end', a > 0], ['start', 'end', b > 0]],
    block: [['start', 'mid', !(b > 0)], ['mid', 'end', a > 0]],
    own: [['start', 'y', a > 0], ['start', 'p', b > 0]],
  }[c.job];
  const made = new Set(['start']);
  for (const [from, to, works] of steps) if (works && made.has(from)) { made.add(to); has.add(to); if (c.job === 'next' || c.job === 'block') has.delete(from); }
  if (c.job === 'own') return has.has('y') && has.has('p') ? 'orange' : has.has('y') ? 'yellow' : has.has('p') ? 'pink' : 'white';
  return has.has('end') ? c.end : has.has('mid') ? c.mid : 'white';
}
const alleles = d => (d === 2 ? [1, 1] : d === 1 ? [1, 0] : [0, 0]);
const gametes = g => alleles(g[0]).flatMap(a => alleles(g[1]).map(b => [a, b]));
export function expect(c, P, Q) { // { color: boxes out of 16 }
  const out = {};
  for (const e of gametes(P)) for (const p of gametes(Q)) { const col = grow(c, e[0] + p[0], e[1] + p[1]); out[col] = (out[col] || 0) + 1; }
  return out;
}
export function groups(P, Q) { const w = [0, 0, 0, 0]; for (const e of gametes(P)) for (const p of gametes(Q)) w[(e[0] + p[0] ? 0 : 2) + (e[1] + p[1] ? 0 : 1)]++; return w; }
const total = o => Object.values(o).reduce((a, b) => a + b, 0);
// how badly counts fit: Pearson's statistic, infinite when a color cannot appear
export function chi(obs, exp) { const N = total(obs), T = total(exp); if (Object.keys(obs).some(k => obs[k] && !exp[k])) return Infinity; return Object.keys(exp).reduce((s, k) => { const e = N * exp[k] / T; return s + ((obs[k] || 0) - e) ** 2 / e; }, 0); }
export function six(mid, end) { return [['next', mid], ['next', 'white'], ['same', mid], ['block', mid], ['block', 'white'], ['own', mid]].map(([job, m]) => ({ job, mid: m, end })); }
const propTo = (l, cols, sh) => { const T = l.reduce((a, b) => a + b, 0), S = total(sh); return cols.every((k, i) => Math.abs(l[i] / T - (sh[k] || 0) / S) < 1e-9); };

export function recheck(p, w, errs) {
  const { model: X } = runtime('epistasis-lab');
  const bad = m => errs.push(`${w}: ${m}`), sh = expect(p.c, p.A, p.B);
  if (BAD.test([p.text, p.todo, ...p.solution, ...X.hints(p)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 3) bad('no full solution');
  if (!SKILLS.has(p.practice)) bad(`practice ${p.practice}`);
  if (Object.keys(sh).some(k => !p.cols.includes(k))) bad('a color of the cross has no box');
  if (p.type === 'ratio' || p.type === 'test') {
    if (p.type === 'test' && String(p.B) !== '0,0') bad('a testcross needs aa bb');
    if (!propTo(p.key, p.cols, sh)) bad(`key ${p.key} is not ${JSON.stringify(sh)}`);
    if (!X.gradeRatio(p, p.key).ok || !X.gradeRatio(p, p.cols.map(k => sh[k] || 0)).ok || !X.gradeRatio(p, p.key.map(x => x * 2.5)).ok) bad('its key, or the same ratio scaled, is graded wrong');
    // every split of 16 parts over the colors that is not the ratio is graded wrong, with a reason
    const n = p.cols.length, walk = (l, left) => { if (l.length === n - 1) { const q = [...l, left]; if (!propTo(q, p.cols, sh)) { const g = X.gradeRatio(p, q); if (g.ok || !g.why.length) bad(`${q} is graded right, or without a reason`); } return; } for (let k = 0; k <= left; k++) walk([...l, k], left - k); };
    walk([], 16);
    return;
  }
  if (total(p.counts) !== p.N) bad('the counts do not add up');
  const here = chi(p.counts, sh);
  if (!(here < 3)) bad(`the counts do not fit their own answer (${here})`);
  if (p.type === 'job') {
    const right = six('yellow', 'orange').filter(c => X.gradeJob(p, c).ok);
    if (right.length !== 1 || right[0].job !== p.c.job) bad(`${right.length} jobs accepted, want one`);
    for (const c of six('yellow', 'orange')) if (!X.gradeJob(p, c).ok) { if (chi(p.counts, expect(c, p.A, p.B)) < 12) bad(`${c.job}/${c.mid} fits the counts about as well`); if (!X.gradeJob(p, c).why.length) bad('a wrong job has no reason'); }
    if (X.gradeJob(p, p.start).ok) bad('the picture opens on the answer');
  } else {
    if (grow(p.c, ...p.B) !== p.looks) bad('the hidden plant does not look as the text says');
    const right = GENOS.filter(g => X.gradeParent(p, g).ok);
    if (right.length !== 1 || String(right[0]) !== String(p.B)) bad(`${right.length} genotypes accepted, want one`);
    for (const g of GENOS) if (String(g) !== String(p.B)) { if (grow(p.c, ...g) === p.looks && chi(p.counts, expect(p.c, p.A, g)) < 12) bad(`${g} fits the flower and the counts about as well`); if (!X.gradeParent(p, g).why.length) bad('a wrong genotype has no reason'); }
    if (!X.gradeParent(p, [null, 1]).blank) bad('an unset gene is not asked for');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('epistasis-lab');
  if (data.slug !== 'epistasis-lab') errs.push(`slug "${data.slug}" must be "epistasis-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
  for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
    if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
    if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
    recheck(p, w, errs);
    if (errs.length > before) break;
  }
  return errs;
}
