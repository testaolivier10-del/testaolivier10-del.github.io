/* Validator for cellbiology/data/tools/cell-cycle-lab.json (Cell Cycle Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   simulation: fate() is the Chapter 15 table of gates written as plain logic, and trips() integrates the cyclin B, Wee1, Cdc25
   switch with a separate Runge-Kutta solver. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));

/* Where a cell first stops. at: the phase it is in now ('G1', 'S', 'G2', 'M'; 'late' = sisters already apart). */
export function fate(q, at = 'G1', cyclin = 'enough') {
  const o = q.off, before = p => ['G1', 'S', 'G2', 'M', 'late'].indexOf(at) <= ['G1', 'S', 'G2', 'M', 'late'].indexOf(p);
  if (before('G1') && q.brk && !o.p53) return 'G1';
  if (before('G2')) {
    if (q.syn === false && cyclin !== 'enough') return 'G2';
    if (!o.Wee1 && (q.brk || o.Cdc25)) return 'G2'; // a block that nothing removes
  }
  if (before('M') && (q.loose || o.APC)) return 'meta';
  return o.cyc ? 'late' : 'ok';
}
/* The amount of cyclin B (% of peak) at which the kinase jumps, with cyclin raised very slowly. */
export function trips(off = {}, dna = false) {
  const h = A => A ** 4 / (15 ** 4 + A ** 4), f = A => off.Cdc25 || dna ? 0 : 0.04 + h(A), w = A => off.Wee1 ? 0 : 1.04 - h(A);
  let A = 0; for (let C = 1; C <= 125; C++) { const g = a => f(a) * (C - a) - w(a) * a; if (off.Wee1) A = C; else for (let i = 0; i < 1500; i++) { const d = 0.1, a = g(A), b = g(A + d / 2 * a), c = g(A + d / 2 * b), e = g(A + d * c); A += d / 6 * (a + 2 * b + 2 * c + e); } if (A > C / 2 && C > 5) return C; } return null;
}
const now = s => s.ph === 'M' ? s.sep >= 1 ? 'late' : 'M' : s.ph;

export function recheck(p, w, errs) {
  const { model: X } = runtime('cell-cycle-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.table || []).flat(), ...(p.options || []).map(o => o.t)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 1 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  let key = null;
  if (p.type === 'stop') key = p.when === 'G2' ? fate({ ...p.set }, 'G2') : fate(p.set);
  else if (p.type === 'next') { key = fate(p.after, now(p.from), p.from.C >= 99 ? 'enough' : 'short'); if (!X.stop(p.from, p.set) && /is held|is stuck|has waited/.test(p.text)) bad('the text says it is held, and it is not'); }
  else if (p.type === 'part') {
    const t = Object.fromEntries(p.table), act = parseFloat(t['CDK1 activity']), c = parseFloat(t['Cyclin B']), see = t['Under the microscope'], block = t['Blocking phosphate on CDK1'] === 'yes';
    key = /X-rays/.test(p.text) ? 'p53' : /does not stop/.test(p.text) ? 'Wee1' : block ? 'Cdc25' : /joined/.test(see) ? 'APC' : 'cyc';
    if (act > c || c > 100) bad(`activity ${act}, cyclin ${c}`); if (block !== act < 10) bad('the phosphate and the activity disagree');
    const f = fate(p.set); if (f !== { p53: 'G2', Wee1: 'ok', Cdc25: 'G2', APC: 'meta', cyc: 'late' }[key]) bad(`that cell ends in ${f}`);
  } else if (p.type === 'held') {
    const [c, n, a, b] = p.table.map(r => parseFloat(r[1])), top = Math.min(c, n); if (a > b || b > top) bad(`activity ${a}, ${b} above ${top}`);
    key = b - a > 15 ? 'P' : top > 50 ? 'none' : c < n ? 'cyc' : 'cdk'; if (b - a > 4 && b - a <= 15) bad('too close to call');
  } else if (p.type === 'pause') {
    const [u, a, b] = p.table.map(r => parseFloat(r[1])); key = u < 50 ? 'cycle' : b / a > 2.5 ? 'pause' : a > 45 ? 'normal' : 'repair';
  } else if (p.type === 'make') {
    const g = p.goal, ok = q => { const e = fate(q); return e === g.end && (!g.early || q.off.Wee1) && (g.brk == null || q.brk === g.brk) && (g.loose == null || q.loose === g.loose) && (g.parts == null || !Object.values(q.off).some(Boolean)); };
    if (!ok(p.way)) bad('the shown answer is wrong'); if (X.check(p, p.set).ok) bad('nothing has to be done');
    for (const k of p.lock) if ((k === 'brk' ? p.way.brk !== p.set.brk : p.way.off[k] !== p.set.off[k])) bad(`the shown answer changes ${k}`);
    for (let m = 0; m < 128; m++) { const q = { brk: !!(m & 1), loose: !!(m & 2), syn: true, off: { p53: !!(m & 4), Wee1: !!(m & 8), Cdc25: !!(m & 16), APC: !!(m & 32), cyc: !!(m & 64) } }, v = X.check(p, q); if (v.ok !== ok(q)) { bad(`set-up ${m} graded ${v.ok}`); break; } if (!v.ok && !v.why[0]) bad('no reason'); }
    return;
  }
  if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`);
  if (new Set(p.options.map(o => o.key)).size !== p.options.length) bad('an option twice'); if (!p.options.some(o => o.key === key)) bad('the answer is not offered');
  for (const o of p.options) { const v = X.check(p, o.key); if (v.ok !== (o.key === key)) bad('graded wrong'); if (!v.ok && (!v.why[0] || BAD.test(v.why[0]))) bad(`no reason for ${o.key}`); }
  if (!X.check(p, null).blank) bad('blank is graded');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cell-cycle-lab');
  if (data.slug !== 'cell-cycle-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    const seen = new Set();
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      if (t.value === 'make') { if (seen.has(p.id)) continue; seen.add(p.id); }
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
