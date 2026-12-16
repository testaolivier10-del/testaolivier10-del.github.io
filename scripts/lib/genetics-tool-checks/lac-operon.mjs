/* Validator for genetics/data/tools/lac-operon.json (Lac Operon), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with a separate
   model: single repressor molecules that meet every operator, one by one, instead of the tool's rules. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));

/* The cell as molecules: each working I gene puts one repressor in the cytoplasm. Each repressor tries each operator. It
   binds when the site fits it and no inducer has pulled it off; a superrepressor has no pocket for the inducer. */
export function cell(copies, lac, glu) {
  const molecules = copies.filter(c => c.I !== '-').map(c => ({ pocket: c.I === '+' }));
  let Z = 0, Y = 0; const level = [];
  for (const c of copies) {
    let covered = false;
    for (const m of molecules) { const inducerOn = lac && m.pocket, siteFits = c.O === '+'; if (siteFits && !inducerOn) covered = true; }
    const mRNA = c.P === '+' && !covered ? (glu ? 1 : 2) : 0;
    level.push(mRNA); if (c.Z === '+' && mRNA > Z) Z = mRNA; if (c.Y === '+' && mRNA > Y) Y = mRNA;
  }
  return { Z, Y, level };
}
export const table = cs => { const a = cell(cs, false, false), b = cell(cs, true, false); return { Z: [a.Z, b.Z], Y: [a.Y, b.Y] }; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const genos = () => ['+', '-', 's'].flatMap(I => ['+', '-'].flatMap(P => ['+', 'c'].flatMap(O => ['+', '-'].flatMap(Z => ['+', '-'].map(Y => ({ I, P, O, Z, Y }))))));
const one = key => { const g = { I: '+', P: '+', O: '+', Z: '+', Y: '+' }; if (key !== 'wt') g[key[0]] = key[1]; return g; };

export function recheck(p, w, errs) {
  const { model: X } = runtime('lac-operon'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.type === 'predict') {
    const e = cell(p.cells, p.sugars.lac, p.sugars.glu); let right = 0;
    for (const Z of [0, 1, 2]) for (const Y of [0, 1, 2]) { const g = X.check(p, { Z, Y }), want = Z === e.Z && Y === e.Y; if (g.ok !== want) bad(`${Z}${Y} graded ${g.ok}`); if (!g.ok && (!g.why.length || BAD.test(g.why.join()))) bad('no reason'); right += g.ok; }
    if (right !== 1) bad(`${right} right answers`);
  } else if (p.type === 'diploid') {
    const t = table(p.cells), key = [...t.Z, ...t.Y].map(x => (x ? 1 : 0)); let right = 0;
    if (p.cells.length !== 2) bad('not two copies');
    for (let k = 0; k < 16; k++) { const v = [0, 1, 2, 3].map(b => (k >> b) & 1), g = X.check(p, { Z: v.slice(0, 2), Y: v.slice(2) }); if (g.ok !== eq(v, key)) bad(`${v} graded ${g.ok}`); if (!g.ok && (!g.why.length || BAD.test(g.why.join()))) bad('no reason'); right += g.ok; }
    if (right !== 1) bad(`${right} right answers`);
  } else if (p.type === 'find' || p.type === 'twin') {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.key)).size !== 4) bad('not four different options');
    if (!eq(table([one(p.mut)]), p.table)) bad('the first table is not the strain’s');
    if (p.type === 'twin' && !eq(table([one(p.mut), p.f]), p.table2)) bad('the second table is not the strain’s');
    const fit = p.options.filter(o => eq(table([one(o.key)]), p.table) && (p.type === 'find' || eq(table([one(o.key), p.f]), p.table2)));
    if (fit.length !== 1 || fit[0].key !== p.answer) bad(`${fit.length} listed strains fit the data`);
    if (p.type === 'twin' && p.options.filter(o => eq(table([one(o.key)]), p.table)).length !== 2) bad('the first table alone should leave two');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'make') {
    const right = genos().filter(g => eq(table([g, p.f]), p.target)); let n = 0;
    for (const g of genos()) { const v = X.check(p, g); if (v.ok) n++; if (v.ok !== eq(table([g, p.f]), p.target)) bad(`${Object.values(g).join('')} graded ${v.ok}`); if (!v.ok && !v.why[0]) bad('no reason'); }
    if (!right.length || right.length !== p.ways || n !== right.length) bad(`says ${p.ways} ways, enumeration finds ${right.length}`);
    if (right.some(g => Object.values(g).every(x => x === '+'))) bad('the normal chromosome already does it');
    if (Math.min(...right.map(g => Object.values(g).filter(x => x !== '+').length)) > 2) bad('needs more than two breaks');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('lac-operon');
  if (data.slug !== 'lac-operon') errs.push(`slug "${data.slug}" must be "lac-operon"`);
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
