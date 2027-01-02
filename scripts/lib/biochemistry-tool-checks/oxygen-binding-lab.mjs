/* Validator for biochemistry/data/tools/oxygen-binding-lab.json (Oxygen Binding Lab), run by
   check-biochemistry-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type, each
   solved again here with separate code: the log odds of a full site rise in a straight line with log pressure (the Hill
   plot), and the half point under BPG is found by bisection on its fourth power, never with the tool's formulas. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));

export const pctFull = (p, half, n) => 100 / (1 + Math.exp(-n * (Math.log(p) - Math.log(half)))); // from the log odds
export function halfAt(bpg) { // 15 mmHg with no BPG, 26 at 5 mM; h^4 rises in a straight line with BPG
  const want = 15 ** 4 + (26 ** 4 - 15 ** 4) * bpg / 5; let a = 1, b = 100;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (m * m * m * m > want) b = m; else a = m; } return a;
}
export function solve(st) {
  const base = st.k === 'mb' ? 2.8 : st.k === 'one' ? 26 : st.k === 'x' ? st.p50 : halfAt(st.bpg), n = st.k === 'hb' ? 2.8 : st.k === 'x' ? st.n : 1;
  const there = st.k === 'hb' || st.k === 'x' ? Math.exp(Math.log(base) + Math.LN10 * 0.48 * (7.4 - st.ph)) : base, l = pctFull(st.pl, base, n), t = pctFull(st.pt, there, n);
  return { l, t, d: l - t, half: there };
}
const near = (a, b, t = 0.01) => Math.abs(a - b) <= t;

export function recheck(p, w, errs) {
  const { model: X } = runtime('oxygen-binding-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(s => s.why)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const o = solve(p.st);
  const numeric = key => {
    if (!near(p.key, key, 0.02)) bad(`key ${p.key}, solved ${key}`);
    for (const [x, want] of [[key, true], [key + 0.95 * p.tol, true], [key - 0.95 * p.tol, true], [key + 1.2 * p.tol, false], [key * 3, false]]) { const g = X.check(p, String(x)); if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); }
    for (const s of p.slips) { if (near(s.value, key, 2 * p.tol)) bad('a slip sits on the key'); const g = X.check(p, String(s.value) + (p.unit === '%' || p.unit === 'points' ? '%' : '')); if (g.ok || !g.why[0]) bad('a slip is graded right or has no reason'); }
    if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text is graded');
  };
  if (p.type === 'full') { numeric(o.t); if (!X.check(p, `${Math.round(o.t)}%`).ok || !X.check(p, (o.t / 100).toFixed(2)).ok) bad('82% or 0.82 is refused'); }
  else if (p.type === 'deliver') numeric(o.d);
  else if (p.type === 'bohr') numeric(o.half);
  else if (p.type === 'hill') {
    const [p1, a, p2, b] = p.given, L = v => Math.log10(v / (100 - v)); numeric((L(b) - L(a)) / (Math.log10(p2) - Math.log10(p1)));
    if (!near(o.t, a) || !near(o.l, b)) bad(`the picture shows ${o.t} and ${o.l}, the problem says ${a} and ${b}`); if (!X.check(p, p.key.toFixed(1)).ok) bad('one decimal is refused');
  } else if (p.type === 'change') {
    const n = solve(p.after), d = n.d - o.d, key = Math.abs(d) <= 2 ? 'same' : d > 0 ? 'more' : 'less'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${d})`); if (Math.abs(d) > 2 && Math.abs(d) < 4.9) bad(`too close to call: ${d}`);
    if (p.options.length !== 3) bad('not three options'); for (const q of p.options) { const g = X.check(p, q.key); if (g.ok !== (q.key === key)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'make') {
    if (Math.abs(o.d - p.target) <= p.tol + 4) bad('the usual setting already does it'); if (!X.check(p, { ...p.st, ...p.way }).ok) bad('the shown answer misses'); let n = 0;
    for (const ph of X.PHS) for (const bpg of X.BPGS) { const s = { ...p.st, ph, bpg }, d = solve(s).d, g = X.check(p, s); if (Math.abs(Math.abs(d - p.target) - p.tol) < 1e-6) continue; if (g.ok !== Math.abs(d - p.target) <= p.tol) bad(`${ph} ${bpg} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); n += g.ok; }
    if (n < 2) bad(`only ${n} settings work`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('oxygen-binding-lab');
  if (data.slug !== 'oxygen-binding-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!(data.contexts || []).some(c => (c.types || []).includes(t.value) && c.topic === X.TOPICS[t.value])) errs.push(`no context for the type "${t.value}" on its topic`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
