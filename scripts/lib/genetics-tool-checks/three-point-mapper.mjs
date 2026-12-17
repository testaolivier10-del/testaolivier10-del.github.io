/* Validator for genetics/data/tools/three-point-mapper.json (Three-Point Mapper), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type. Every number is
   worked out again here by solve(), which never calls the tool's model: it tries all three gene orders and takes the one
   that needs the fewest crossovers, and by the course's threePoint recipe. */
import { runtime, topicOk } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const name = c => [4, 2, 1].map((b, i) => (c & b ? 'RDT' : 'rdt')[i]).join(' ');
const ORDERS = [[1, 0, 2], [0, 1, 2], [0, 2, 1]]; // middle gene 0, 1, 2
const sum = l => l.reduce((a, b) => a + b, 0);

/* Counts -> map, by brute force: the parental pair is the most common; for each order count the crossovers every
   offspring would need; the right order needs the fewest, and it must win clearly. */
export function solve(counts) {
  const N = sum(counts), pA = [4, 5, 6, 7].reduce((b, c) => (counts[c] + counts[7 - c] > counts[b] + counts[7 - b] ? c : b), 4);
  const orig = (c, g) => ((c ^ pA) >> (2 - g)) & 1, cross = (c, o) => [orig(c, o[0]) ^ orig(c, o[1]), orig(c, o[1]) ^ orig(c, o[2])];
  const need = ORDERS.map(o => sum(counts.map((n, c) => n * sum(cross(c, o))))), mid = need.indexOf(Math.min(...need)), o = ORDERS[mid];
  const R = [0, 1].map(k => sum(counts.map((n, c) => n * cross(c, o)[k]))), D = sum(counts.map((n, c) => n * cross(c, o)[0] * cross(c, o)[1]));
  return { N, pA, mid, order: o, need, r1: R[0] / N, r2: R[1] / N, D, interf: 1 - D / (R[0] * R[1] / N) };
}
/* A map -> the expected count of each class, by walking each homolog gene by gene. */
export function forward(order, pA, r1, r2, coin, N) {
  const out = new Array(8).fill(0), both = coin * r1 * r2, P = { '00': 1 - r1 - r2 + both, '10': r1 - both, '01': r2 - both, '11': both };
  for (const start of [pA, 7 - pA]) for (const k in P) {
    let h = start, c = 0;
    order.forEach((g, i) => { if (i && k[i - 1] === '1') h = 7 - h; c |= h & (4 >> g); });
    out[c] += N * P[k] / 2;
  }
  return out;
}

export function recheck(p, w, errs) {
  const { model: X, Calc } = runtime('three-point-mapper'), bad = m => errs.push(`${w}: ${m}`);
  const texts = p.steps.flatMap(s => { const a = X.ask(p, s); return [a.kicker, a.title, a.todo, X.answer(p, s), ...X.why(p, s), ...X.hints(p, s)]; });
  if (BAD.test(texts.join(' '))) bad('a text prints NaN, undefined or null');
  if (p.steps.some(s => X.why(p, s).length < 2 || X.hints(p, s).length < 2)) bad('no full explanation or hints');
  if ([...p.jars].sort().join('') !== '01234567') bad('the jars are not the eight classes');
  if (p.type === 'back') {
    const e = forward(p.order, p.pA, p.r1, p.r2, 1 - p.I, p.N);
    if (e.some((x, c) => Math.abs(x - p.key[c]) > 1e-6)) bad(`key ${p.key} is not ${e}`);
    if (Math.abs(sum(e) - p.N) > 1e-6 || new Set(p.key).size !== 4) bad('counts do not add up, or two kinds tie');
    if (new Set(p.ask.map(c => Math.min(c, 7 - c))).size !== 4) bad('the four classes asked are not one of each pair');
    const key = p.ask.map(c => p.key[c]);
    if (!X.gradeBack(p, key).ok) bad('its key is graded wrong');
    key.forEach((k, i) => { for (const d of [-1, 1, k]) { const g = X.gradeBack(p, key.map((x, j) => (j === i ? x + d : x))); if (g.ok || !g.why.length) bad('a wrong count is graded right, or without a reason'); } });
    return;
  }
  const s = solve(p.counts), c = p.counts, pairN = [4, 5, 6, 7].map(x => c[x] + c[7 - x]).sort((a, b) => a - b), nz = c.filter(Boolean);
  if (sum(c) !== p.N || c.some(x => x < 0 || x !== Math.round(x))) bad('counts are not whole numbers that add up');
  if (new Set(nz).size !== nz.length || new Set(pairN).size !== 4) bad('tied classes');
  if ((8 - nz.length) !== (p.missing ? 2 : 0)) bad('wrong number of missing classes');
  if (s.mid !== p.order[1] || s.pA !== p.pA || [...s.need].sort((a, b) => a - b)[1] <= s.need[s.mid] + 4) bad('the counts do not point clearly to its order');
  const rc = k => Calc.evaluate({ fn: 'threePoint', args: [c.map((n, i) => [name(i), n])], pick: k });
  const want = { mid: s.mid, d1: 100 * s.r1, d2: 100 * s.r2, i: s.interf };
  // the recipe lists its outer genes in table order, as this tool does
  if (rc('middle') !== want.mid || Math.abs(rc('d1') - want.d1) > 1e-9 || Math.abs(rc('d2') - want.d2) > 1e-9 || Math.abs(rc('interference') - want.i) > 1e-9) bad('the threePoint recipe disagrees');
  if (Math.abs(want.d1 * 10 - Math.round(want.d1 * 10)) > 1e-6 || Math.abs(want.d2 * 10 - Math.round(want.d2 * 10)) > 1e-6) bad('a distance needs more than one decimal');
  if (!(want.i > 0.1 && want.i <= 1)) bad(`interference ${want.i}`);
  // the pairs: exactly one right choice of two jars at each step
  const mirror = (a, b) => a + b === 7;
  for (const st of ['par', 'dco']) {
    const right = [];
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const g = X.gradePair(p, st, [a, b]); if (g.ok) right.push([a, b]); else if (!g.why.length) bad('no reason for a wrong pair'); }
    const n = st === 'par' ? pairN[3] : pairN[0];
    if (right.length !== 1 || !mirror(...right[0]) || c[right[0][0]] + c[right[0][1]] !== n) bad(`${st}: ${right.length} right choices`);
  }
  if ([0, 1, 2].filter(g => X.gradeMid(p, g).ok).join() !== String(s.mid)) bad('middle gene grading');
  for (const [k, d] of [[1, want.d1], [2, want.d2]]) {
    if (![d, d / 100, +d.toFixed(1)].every(x => X.gradeDist(p, k, x).ok)) bad('a right distance is graded wrong');
    for (const x of [d + 0.1, d - 0.1, 100 - d, k === 1 ? want.d2 : want.d1, d - 100 * s.D / s.N]) if (Math.abs(x - d) > 0.06) { const g = X.gradeDist(p, k, x); if (g.ok || !g.why.length) bad(`distance ${x} for ${d}`); }
  }
  if (!X.gradeIntf(p, want.i).ok || !X.gradeIntf(p, +want.i.toFixed(2)).ok) bad('interference graded wrong');
  for (const x of [want.i + 0.03, want.i - 0.03, 1 - want.i]) if (Math.abs(x - want.i) > 0.02 && X.gradeIntf(p, x).ok) bad(`interference ${x} for ${want.i}`);
  if (!X.gradeWhole(p, want).ok || X.gradeWhole(p, { ...want, mid: (want.mid + 1) % 3 }).ok || X.gradeWhole(p, { ...want, d2: want.d2 + 1 }).ok) bad('whole problem grading');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('three-point-mapper');
  if (data.slug !== 'three-point-mapper') errs.push(`slug "${data.slug}" must be "three-point-mapper"`);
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
