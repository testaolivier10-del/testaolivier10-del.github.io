/* Validator for genetics/data/tools/allele-frequencies.json (Allele Frequencies), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type. Each answer is worked
   out again here by following copies of the gene (a list of 2N copies, parents weighted one by one), never with the
   formulas of the page's model. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null\b/;
const D = [2, 1, 0]; // B copies in BB, BW, WW

/* Mate every egg with every sperm, from gametes carrying B with chance p. -> [BB, BW, WW] */
export function mate(p) {
  const out = [0, 0, 0], g = [[1, p], [0, 1 - p]];
  for (const [a, x] of g) for (const [b, y] of g) out[2 - a - b] += x * y;
  return out;
}
/* The gametes a set of adults makes: each adult gives B with chance (its copies / 2), weighted. -> frequency of B */
export const pool = weights => { let b = 0, all = 0; weights.forEach((w, i) => { b += w * D[i] / 2; all += w; }); return b / all; };

export function recheck(q, w, errs) {
  const { model: X } = runtime('allele-frequencies');
  const bad = m => errs.push(`${w}: ${m}`);
  if (BAD.test([q.text, q.todo, ...q.hints, ...q.solution, ...(q.options || []).flatMap(o => [o.t, o.ok ? '' : o.why])].join(' '))) bad('a text prints NaN, undefined or null');
  if (!SKILLS.has(q.practice)) bad(`practice ${q.practice}`);
  if (q.type === 'name') {
    if (q.options.filter(o => o.ok).length !== 1 || q.options.find(o => o.ok).id !== q.kind) bad('not exactly one right option');
    for (const o of q.options) { const g = X.grade(q, o.id); if (g.ok !== o.ok || (!o.ok && !g.why[0])) bad(`option ${o.id}`); }
    // what the lines do, measured from the lines alone, fits one option only
    const L = q.lines, steps = L.flatMap(l => l.slice(1).map((v, i) => v - l[i]));
    const flat = steps.every(d => Math.abs(d) < 1e-12), up = steps.every(d => d >= -1e-12), end = L.map(l => l[50]);
    const meet = end.every(v => Math.abs(v - q.pm) < 0.02), apart = Math.max(...end) - Math.min(...end) > 0.7;
    const seen = [flat && 'none', !flat && up && !meet && 'select', !flat && meet && 'migrate', !flat && !up && !meet && apart && 'drift'].filter(Boolean);
    if (seen.join() !== q.kind) bad(`the lines look like ${seen}, the answer is ${q.kind}`);
    if (L.length !== 6 || L.some(l => l.length !== 51 || l.some(v => v < 0 || v > 1))) bad('six lines of 51 points between 0 and 1');
    return;
  }
  let key;
  if (q.type === 'count') key = [pool(q.counts)];
  if (q.type === 'expected') { key = mate(q.p0).map(v => v * q.N); if (key.some(v => Math.abs(v - Math.round(v)) > 1e-6)) bad('an expected count is not whole'); }
  if (q.type === 'carrier') { key = [mate(1 - Math.sqrt(1 / q.one))[1]]; }
  if (q.type === 'select') { const h = mate(q.p0); key = [1 - pool(h.map((v, i) => v * q.w[i]))]; if (Math.max(...q.w) !== 1) bad('the best fitness is not 1'); }
  if (q.type === 'migrate') { const a = mate(q.p0), b = mate(q.pm); key = [pool(a.map((v, i) => (1 - q.m) * v + q.m * b[i]))]; }
  if (key.some((v, i) => Math.abs(v - q.key[i]) > 1e-9)) { bad(`key ${q.key}, want ${key}`); return; }
  const r = d => key.map(v => +v.toFixed(d));
  if (!X.grade(q, key).ok || (q.type !== 'carrier' && !X.grade(q, r(2)).ok) || (q.type === 'carrier' && !X.grade(q, [+key[0].toPrecision(3)]).ok)) bad('its key, or the key rounded, is graded wrong');
  // the known slips are wrong, each with a reason
  const c = q.counts, slips = q.type === 'count' ? [1 - key[0], c[0] / q.N, Math.sqrt(c[0] / q.N)] : q.type === 'carrier' ? [q.q0, q.q0 ** 2, q.q0 * (1 - q.q0)] : q.type === 'select' ? [1 - q.p0] : q.type === 'migrate' ? [q.p0] : [];
  for (const s of slips) if (Math.abs(s - key[0]) > (q.type === 'carrier' ? 0.02 * key[0] : 0.0052)) { const g = X.grade(q, [s]); if (g.ok || !g.why.length) bad(`the slip ${s} is graded right, or without a reason`); }
  if (q.type === 'expected') for (const s of [mate(q.p0), [key[0], key[1] / 2, key[2]], [q.p0 * q.N, key[1], key[2]]]) { const g = X.grade(q, s); if (g.ok || !g.why.length) bad(`the slip ${s} is graded right`); }
  if (!X.grade(q, key.map(() => null)).blank) bad('an empty answer is not blank');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('allele-frequencies');
  if (data.slug !== 'allele-frequencies') errs.push(`slug "${data.slug}" must be "allele-frequencies"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
  for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const q = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
    if (!topicOk(q.topic, map)) errs.push(`${w}: unknown topic ${q.topic}`);
    recheck(q, w, errs);
    if (errs.length > before) break;
  }
  return errs;
}
