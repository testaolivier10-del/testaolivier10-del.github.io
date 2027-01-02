/* Validator for biochemistry/data/tools/peptide-charge-lab.json (Peptide Charge Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here a different way: the
   average charge comes from a partition function over every on and off pattern of the groups (2^n states, Ka values), not from
   the tool's share of each group; the hand pI from walking those patterns' charges. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t) => Math.abs(a - b) <= t;
export const SIDE = { D: [3.7, 0], E: [4.2, 0], H: [6.0, 1], C: [8.2, 0], Y: [10.1, 0], K: [10.5, 1], R: [12.5, 1] }; // pKa, charge with H+ on
export const list = s => [s.length === 1 ? [2.2, 0] : [3.3, 0], ...[...s].filter(l => SIDE[l]).map(l => SIDE[l]), s.length === 1 ? [9.5, 1] : [8.0, 1]];
export function mean(s, pH) {
  const g = list(s), h = 10 ** -pH; let Z = 0, Q = 0;
  for (let m = 0; m < 1 << g.length; m++) { let w = 1, q = 0; g.forEach(([pk, on], i) => { if (m >> i & 1) { w *= 10 ** -pk / h; q += on - 1; } else q += on; }); Z += w; Q += w * q; }
  return Q / Z;
}
export function crossing(s) { let a = 0, b = 15; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (mean(s, m) > 0) a = m; else b = m; } return (a + b) / 2; }
export function handPI(s) { const g = list(s).sort((a, b) => a[0] - b[0]), n = g.filter(x => x[1]).length; return (g[n - 1][0] + g[n][0]) / 2; } // n plus charges with all on, so the zero form has lost n H+

export function recheck(p, w, errs) {
  const { model: X } = runtime('peptide-charge-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const s = p.seqs[0];
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(x => x.why)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  for (const q of p.seqs) if (q.length > 8 || /[^DEHCYKRAGSVLNQF]/.test(q)) bad(`sequence ${q}`);
  const numeric = key => {
    if (!near(p.key, key, p.tol / 4 + 1e-9)) bad(`key ${p.key}, solved ${key}`);
    for (const [x, want] of [[p.key, true], [p.key + 0.7 * p.tol, true], [p.key + 1.4 * p.tol + 0.001, false], [p.key + 9 * p.tol + 3, false]]) { const g = X.check(p, x.toFixed(6)); if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); }
    for (const m of p.slips) { const g = X.check(p, m.value.toFixed(6)); if (g.ok || g.why[0] !== m.why) bad(`slip ${m.value} is graded right or named wrong`); }
    if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text is graded');
  }, options = () => { if (p.options.filter(o => o.key === p.answer).length !== 1 || new Set(p.options.map(o => o.key)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank is graded'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); } };
  if (p.type === 'groups') { const L = list(s); numeric(p.ask === 'all' ? L.length : L.filter(x => x[1] === (p.ask === 'base' ? 1 : 0)).length); }
  else if (p.type === 'whole') { const q = p.was ? mean(s, 7) - mean(p.was, 7) : mean(s, p.pH); if (!near(q, p.key, 0.26)) bad(`charge ${q}, key ${p.key}`); numeric(Math.round(q)); }
  else if (p.type === 'charge' || p.ask === 'charge') numeric(mean(s, p.pH));
  else if (p.type === 'pi' || p.ask === 'pi') { numeric(handPI(s)); if (!near(crossing(s), p.key, 0.06)) bad(`the curve crosses at ${crossing(s)}, hand pI ${p.key}`); }
  else if (p.ask === 'far') { options(); const o = p.seqs.map(q => [mean(q, p.pH) * (p.up ? 1 : -1), q]).sort((a, b) => b[0] - a[0]); if (o[0][1] !== p.answer || o[0][0] - o[1][0] < 0.5 || o[0][0] < 0.6) bad('not clearly the farthest'); if (new Set(p.seqs.map(q => q.length)).size > 1) bad('lengths differ'); }
  else if (p.ask === 'way') { options(); const q = mean(s, p.pH); if (p.answer === 'stay' ? Math.abs(q) > 0.035 : p.answer === 'minus' ? q < 0.3 : q > -0.3) bad(`charge ${q}, answer ${p.answer}`); }
  else if (p.type === 'match') { options(); if (p.answer !== s) bad('the curve drawn is of another peptide'); for (const o of p.options) if (o.key !== p.answer) { let d = 0; for (let x = 1; x <= 13; x += 0.25) d = Math.max(d, Math.abs(mean(o.key, x) - mean(p.answer, x))); if (d < 0.6) bad(`${o.key} has nearly the same curve`); } }
  else if (p.type === 'sep') { if (!X.check(p, p.key).ok) bad('the key is refused'); if (X.check(p, p.pH).ok) bad('right before the student moves'); for (let x = 0; x <= 14; x += 0.1) { const a = mean(p.seqs[0], x), b = mean(p.seqs[1], x), g = X.check(p, x), ok = a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) >= 0.15; if (Math.abs(Math.min(Math.abs(a), Math.abs(b)) - 0.15) > 1e-6 && g.ok !== ok) bad(`pH ${x} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (p.seqs[0].length !== p.seqs[1].length) bad('lengths differ'); }
  else bad('unknown kind');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('peptide-charge-lab');
  if (data.slug !== 'peptide-charge-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
