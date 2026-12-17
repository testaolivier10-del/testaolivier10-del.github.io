/* Validator for genetics/data/tools/cross-builder.json (Cross Builder), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type, each rebuilt with
   the model the page runs and checked against expect(), a separate full enumeration of every egg with every pollen
   grain written here, so the model never marks its own work. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;

/* Independent enumeration: write each parent as pairs of letters, list its 2^n gametes one by one (repeats kept),
   join every egg with every pollen grain and sort by what shows. -> counts per class out of 4^n. */
export function expect(A, B) {
  const n = A.length, pair = d => (d === 2 ? ['D', 'D'] : d === 1 ? ['D', 'r'] : ['r', 'r']);
  const gam = g => Array.from({ length: 2 ** n }, (_, k) => g.map((d, i) => pair(d)[(k >> i) & 1]));
  const out = new Array(2 ** n).fill(0);
  for (const e of gam(A)) for (const p of gam(B)) out[parseInt(e.map((a, i) => (a === 'D' || p[i] === 'D' ? '0' : '1')).join(''), 2)]++;
  return out;
}
export const genos = n => Array.from({ length: 3 ** n }, (_, k) => Array.from({ length: n }, (_, i) => Math.floor(k / 3 ** i) % 3));
const prop = (a, b) => { const s = a.reduce((x, y) => x + y, 0), t = b.reduce((x, y) => x + y, 0); return a.every((x, i) => Math.abs(x / s - b[i] / t) < 1e-9); };
const shown = g => g.map(d => (d ? 1 : 0)).join('');
const chi = (obs, exp) => { const N = obs.reduce((a, b) => a + b, 0), T = exp.reduce((a, b) => a + b, 0); return obs.reduce((s, o, i) => s + (exp[i] ? (o - N * exp[i] / T) ** 2 / (N * exp[i] / T) : o ? Infinity : 0), 0); };

export function recheck(p, w, errs) {
  const { model: X } = runtime('cross-builder');
  const bad = m => errs.push(`${w}: ${m}`), n = p.n, e = expect(p.A, p.B), all = genos(n);
  if (BAD.test([p.text, p.todo, ...p.solution, ...X.hints(p)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2) bad('no full solution');
  if (!SKILLS.has(p.practice)) bad(`practice ${p.practice}`);
  if (p.type === 'ratio') {
    if (!prop(p.key, e)) bad(`key ${p.key} is not ${e}`);
    if (!X.gradeRatio(p, p.key).ok || !X.gradeRatio(p, e).ok) bad('its key, or the same ratio unreduced, is graded wrong');
    // every other cross of this size with another ratio is graded wrong, with a reason
    for (const A of all) for (const B of all) { const q = expect(A, B); if (!prop(q, e)) { const g = X.gradeRatio(p, q); if (g.ok || !g.why.length) return bad(`${q} is graded right, or without a reason`); } }
  } else if (p.type === 'chance') {
    const v = e[p.cls] / 4 ** n;
    if (!(v > 0 && v < 1) || Math.abs(v - p.key) > 1e-12) bad(`key ${p.key} is not ${v}`);
    if (!X.gradeChance(p, v).ok || !X.gradeChance(p, Math.round(v * 1000) / 1000).ok) bad('its key is graded wrong');
    for (let k = 0; k <= 4 ** n; k++) if (k !== e[p.cls]) { const g = X.gradeChance(p, k / 4 ** n); if (g.ok || !g.why.length) return bad(`${k}/${4 ** n} is graded right, or without a reason`); }
  } else {
    const right = [];
    for (const A of all) for (const B of all) { const g = X.gradeParents(p, A, B); if (g.ok) right.push([A, B]); else if (!g.why.length) return bad('a wrong pair has no reason'); }
    const want = all.flatMap(A => all.map(B => [A, B])).filter(([A, B]) => prop(expect(A, B), e)
      && (p.type !== 'back' || A.join('') === p.A.join('')) && (p.type !== 'both' || (shown(A) === shown(p.A) && shown(B) === shown(p.B))));
    if (JSON.stringify(right) !== JSON.stringify(want)) bad(`accepts ${right.length} pairs, enumeration says ${want.length}`);
    if (!right.some(([A, B]) => A.join('') === p.A.join('') && B.join('') === p.B.join(''))) bad('its own answer is graded wrong');
    if (p.type !== 'target') {
      if (right.length !== 1) bad(`${right.length} answers, want exactly one`);
      if (p.counts.reduce((a, b) => a + b, 0) !== p.N) bad('the counts do not add up');
      // and the counts themselves point to that answer: no other allowed pair fits them better
      const here = chi(p.counts, e);
      for (const A of all) for (const B of all) if ((p.type === 'back' ? A.join('') === p.A.join('') : shown(A) === shown(p.A) && shown(B) === shown(p.B)) && !prop(expect(A, B), e) && chi(p.counts, expect(A, B)) <= here) return bad('another pair fits the counts as well');
    } else {
      if (!prop(p.target, e)) bad('the target is not its parents’ ratio');
      if (X.ways(p) !== want.length) bad(`says ${X.ways(p)} ways, enumeration finds ${want.length}`);
    }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cross-builder');
  if (data.slug !== 'cross-builder') errs.push(`slug "${data.slug}" must be "cross-builder"`);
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
