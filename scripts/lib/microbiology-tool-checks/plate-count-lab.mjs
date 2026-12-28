/* Validator for microbiology/data/tools/plate-count-lab.json (Plate Count Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate
   code. Nothing below calls the tool's arithmetic: dilutions are built from the volumes, CFU/mL is worked out with its
   own expression, and the pooled value is the FDA BAM weighted mean written out by hand. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));
const LO = 30, HI = 300;

/* The three sums of this tool, written again from the words of the notes. */
export const step = (take, into) => take / (take + into);                 // 1 mL into 9 mL is 1 in 10
export const cfuOf = (colonies, k, mL) => colonies / (10 ** -k) / mL;     // no MbiCalc here
export const poolOf = (plates, lo = LO, hi = HI) => {
  const use = plates.filter(p => p.n >= lo && p.n <= hi);
  if (!use.length) return null;
  let sum = 0, den = 0;
  for (const p of use) { sum += p.n; den += p.mL * 10 ** -p.k; }
  return { sum, den, value: sum / den, used: use.length };
};
const close = (a, b, r = 0.005) => Math.abs(a / b - 1) <= r;

export function recheck(p, w, errs) {
  const { model: X } = runtime('plate-count-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why])].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(text)) bad('a text names an option by its place');
  if (/[–—]/.test(text)) bad('a dash in a text');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.topic !== 'counting-cells') bad(`topic ${p.topic}`);
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || !g.why[0]) bad(`${o.id} graded ${g.ok}`); }
  }

  if (p.type === 'count') {
    const key = cfuOf(p.n, p.k, p.mL);
    if (!close(p.key, key)) bad(`key ${p.key}, by hand ${key}`);
    if (p.n < LO || p.n > HI) bad(`the plate it asks about has ${p.n} colonies, outside the countable range`);
    if (!X.grade(p, { v: key }).ok) bad('its own answer is graded wrong');
    for (const v of [p.n * 10 ** -p.k * p.mL, p.n, key * 10, key / 10].filter(v => !close(v, key, 0.04))) {
      const g = X.grade(p, { v }); if (g.ok) bad(`${v} graded right`); else if (!g.why[0]) bad(`${v} has no reason`);
    }
  } else if (p.type === 'pick') {
    const ok = p.plates.filter(x => x.n != null && x.n >= LO && x.n <= HI);
    if (ok.length !== 1) bad(`${ok.length} countable plates, must be exactly one`);
    if (p.answer !== 'k' + ok[0].k) bad(`the key names ${p.answer}, countable is 10^-${ok[0].k}`);
    const ks = p.plates.map(x => x.k);
    if (ks.some((k, i) => i && k !== ks[i - 1] + 1)) bad('the tubes are not four in a row');
    for (const x of p.plates) if (x.n != null && x.n > 2500) bad(`a plate of ${x.n} is drawn, not called a lawn`);
    if (!close(p.key, cfuOf(ok[0].n, ok[0].k, p.mL))) bad('the key number does not match the countable plate');
  } else if (p.type === 'design') {
    const mean = p.conc * 10 ** -p.key * p.mL;
    if (mean < LO || mean > HI) bad(`${p.key} steps give ${mean.toFixed(0)} colonies, outside 30 to 300`);
    const one = p.conc * 10 ** -(p.key - 1) * p.mL, other = p.conc * 10 ** -(p.key + 1) * p.mL;
    if (one <= HI || other >= LO) bad('another number of steps would also be countable');
    if (!X.grade(p, { v: p.key }).ok) bad('its own answer is graded wrong');
    for (const v of [p.key - 1, p.key + 1]) { const g = X.grade(p, { v }); if (g.ok) bad(`${v} steps graded right`); else if (!g.why[0]) bad(`${v} has no reason`); }
  } else if (p.type === 'pool') {
    const P = poolOf(p.plates);
    if (!P || P.used < 2) bad('fewer than two countable plates');
    if (!close(p.key, P.value)) bad(`key ${p.key}, by hand ${P && P.value}`);
    if (!X.grade(p, { v: P.value }).ok) bad('its own answer is graded wrong');
    const all = p.plates.reduce((a, x) => a + x.n, 0) / p.plates.reduce((a, x) => a + x.mL * 10 ** -x.k, 0);
    if (!close(all, P.value, 0.045)) { const g = X.grade(p, { v: all }); if (g.ok) bad('keeping every plate graded right'); else if (!g.why[0]) bad('keeping every plate has no reason'); }
    if (!p.rows.every(r2 => r2.mL === p.mL)) bad('the rows do not share one plating volume');
  } else if (p.type === 'slip') {
    const S = X.SLIPS[p.slip];
    const want = { tenth: step(0.1, 9) / step(1, 9), bigTube: step(1, 99) / step(1, 9), whole: 10, skip: 10 }[p.slip];
    if (!close(p.ratio, want)) bad(`the slip's ratio is ${p.ratio}, by hand ${want}`);
    if (!close(p.reported, cfuOf(p.n, p.k, p.mL))) bad('the reported number is not what the plate gives');
    if (!close(p.key, cfuOf(p.n, p.k, p.mL) / want)) bad(`key ${p.key}, by hand ${cfuOf(p.n, p.k, p.mL) / want}`);
    if (p.n < LO || p.n > HI) bad(`the counted plate has ${p.n} colonies, outside the countable range`);
    if (!S || !S.line) bad(`no line for the slip ${p.slip}`);
    if (!X.grade(p, { v: p.key }).ok) bad('its own answer is graded wrong');
    const g = X.grade(p, { v: p.reported }); if (g.ok) bad('the reported number graded right'); else if (!g.why[0]) bad('the reported number has no reason');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('plate-count-lab');
  if (!X) return ['the model MbiMath.plateCountLab did not load'];
  if (data.slug !== 'plate-count-lab') errs.push(`slug "${data.slug}" must be "plate-count-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);

  /* the countable range and the weighted mean, against their sources */
  if (X.LO !== 30 || X.HI !== 300) errs.push(`the countable range is ${X.LO} to ${X.HI}, the course uses 30 to 300`);
  if (String(X.BAM) !== '25,250') errs.push('the BAM range quoted in the reference is not 25 to 250');
  /* FDA BAM chapter 3, D-1's own worked example: 232 and 244 at 10^-2, 33 and 28 at 10^-3, 1 mL plates */
  const bamPlates = [{ n: 232, d: 1e-2, mL: 1 }, { n: 244, d: 1e-2, mL: 1 }, { n: 33, d: 1e-3, mL: 1 }, { n: 28, d: 1e-3, mL: 1 }];
  const bam = X.pooled(bamPlates, X.BAM);
  if (!bam || Math.abs(bam.den - 0.022) > 1e-9 || Math.round(bam.value) !== 24409) errs.push(`the pooled sum does not reproduce BAM's example (got ${bam && bam.value})`);
  /* 1 mL into 9 mL is 1 in 10, not 1 in 9 */
  if (Math.abs(X.stepOf({ take: 1, into: 9 }) - 0.1) > 1e-12) errs.push('1 mL into 9 mL is not read as 1 in 10');
  if (Math.abs(X.stepOf({ take: 1, into: 99 }) - 0.01) > 1e-12) errs.push('1 mL into 99 mL is not read as 1 in 100');

  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
