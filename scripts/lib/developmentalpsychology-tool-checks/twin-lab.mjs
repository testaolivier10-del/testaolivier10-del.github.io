/* Validator for developmentalpsychology/data/tools/twin-lab.json (Twin Lab), run by check-developmentalpsychology-content.mjs.
   check(data, map) -> problems: the frame, the model itself (the drawn people must give the model's correlations exactly), then
   300 seeded problems of every kind, each solved again here from the words of the question, never from the key it carried.
   It also holds the tool to its rule: no sentence may make a heritability a share of one person or the cause of a gap between groups. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\d\.\d{4}/;
/* Sentences a heritability may never carry. The right answer of a problem is held to this; a wrong option may say it, and the
   reason beside it then has to take it back. */
export const TOOMUCH = /person[’']s (height|score|height or score)|comes from their genes|cannot be changed|must be genetic|fixed by genes|\brace\b|racial/i;
export const UNKIND = /\b(inferior|superior stock|good genes|bad genes|breeding|defective)\b/i;

/* The three shares, worked out here from the two correlations, the way the notes do. */
export const shares = (mz, dz) => ({ h2: 2 * (mz - dz), c2: 2 * dz - mz, e2: 1 - mz });

export function recheck(p, w, errs) {
  const { model: X } = runtime('twin-lab'), bad = m => errs.push(`${w}: ${m}`);
  const right = p.options ? p.options.find(o => o.key === p.answer) : null, plain = p.text.replace(/<[^>]+>/g, '');
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const t of all) { if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t); else if (UNKIND.test(t)) bad('unkind: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.st && (p.st.c < 0 || p.st.c > X.CMAX)) bad('a setting off the control');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!right) return bad('no right answer');
    if (TOOMUCH.test(right.t)) bad('the right answer says too much: ' + right.t);
    for (const o of p.options) {
      const g = X.check(p, o.key);
      if (g.ok !== (o.key === p.answer)) bad('graded wrong');
      if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`);
      if (!g.ok && TOOMUCH.test(o.t) && !/\b(not|never|nothing|cannot|still|only|but)\b/i.test(g.why[0])) bad(`the reason does not take the misreading back: ${o.t}`);
    }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const typed = key => {
    if (Math.abs(p.key - key) > 1e-9) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(p.key), 'about ' + p.key, p.unit === '%' ? p.key + '%' : String(p.key)]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, '').blank || !X.check(p, 'half').blank) bad('an empty box or a word is graded');
    for (const d of p.unit === '%' ? [7, 23] : [0.07, 0.23]) if (X.check(p, String(Math.round((p.key + d) * 1000) / 1000)).ok) bad('a wrong number passes');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value}`); }
  };
  const nums = s => (s.replace(/<[^>]+>/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);

  if (p.type === 'shares') { // the two correlations stand in the text, and the asked share follows from them
    const [mz, dz] = nums(plain).filter(v => v < 1 || Number.isInteger(v) === false).slice(0, 2), s = shares(mz, dz);
    if (!(mz > dz)) bad('fraternal above identical'); typed(Math.round(s[p.ask] * 10000) / 10000);
    if (s.h2 > 1.0001 || s.c2 < -0.0001 || s.e2 < 0) bad(`impossible shares ${JSON.stringify(s)}`);
    if (!/this group|these homes|in <b>this group/i.test(p.solution.join(' '))) bad('the solution does not say which group the number belongs to');
  } else if (p.type === 'predict') {
    const w0 = X.world(p.from), w = X.world(p.st), v = q => (q === 'h2' ? w.h2 : q === 'c2' ? w.c2 : q === 'mz' ? w.rMZ : w.mean), v0 = q => (q === 'h2' ? w0.h2 : q === 'c2' ? w0.c2 : q === 'mz' ? w0.rMZ : w0.mean);
    const move = v(p.ask) > v0(p.ask) + 0.004 ? 'rises' : v(p.ask) < v0(p.ask) - 0.004 ? 'falls' : 'does not move';
    if (!right.t.includes(move)) bad(`${p.kind}/${p.ask}: ${move}, answer says "${right.t}"`);
    if (p.kind === 'food' && Math.abs(w.h2 - w0.h2) > 1e-9) bad('better food must not move heritability');
    if (p.kind === 'apart' && Math.abs(w.h2 - w0.h2) > 1e-9) bad('raising apart must not move heritability itself');
  } else if (p.type === 'conc') {
    const n = nums(plain), [kMZ, nMZ, kDZ, nDZ] = n, both = /identical<\/b>/.test(p.text) || /<b>identical/.test(p.text);
    const key = Math.round((both ? kMZ / nMZ : kDZ / nDZ) * 100 * 10) / 10; typed(key);
    if (kMZ / nMZ <= kDZ / nDZ) bad('the identical rate is not the higher one');
    if (!/rates are compared, never the counts/.test(p.solution.join(' '))) bad('the counts and rates sentence is missing');
  } else if (p.type === 'allowed') {
    if (!/differences|group/i.test(right.t)) bad('the right answer is not about differences in a group: ' + right.t);
    for (const o of p.options) if (o.key !== p.answer && !TOOMUCH.test(o.t) && !/parenting|the same everywhere/i.test(o.t)) bad('a wrong option that is not a real misreading: ' + o.t);
  } else if (p.type === 'gap') {
    if (!/^No/.test(right.t)) bad('the right answer must say no: ' + right.t);
    if (!p.st.towns) bad('the picture must show the two towns');
  } else if (p.type === 'broken') {
    const want = { equal: /Equal environments/, place: /Selective placement/, range: /Range:/, zyg: /wrong group/ }[p.kind];
    if (!want || !want.test(right.t)) bad(`${p.kind}: ${right.t}`);
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('twin-lab');
  if (data.slug !== 'twin-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/invented/i.test(data.howItWorks || '')) errs.push('"howItWorks" must say that the people are invented');
  if (!/never a share of one person|never.*one person/i.test(data.howItWorks || '')) errs.push('"howItWorks" must say what a heritability is not');
  if (!/within one group|differences within/i.test(X.CARE)) errs.push('the line under the picture must say that it is about differences within a group');
  // the model: what the street shows is what the model says, in every setting the controls can reach
  for (const apart of [false, true]) for (const towns of [false, true]) for (let c = 0; c <= X.CMAX; c += 6) {
    const st = { c, apart, towns, food: 0 }, w = X.world(st);
    if (Math.abs(w.shown.rMZ - w.rMZ) > 5e-4 || Math.abs(w.shown.rDZ - w.rDZ) > 5e-4) errs.push(`c=${c} apart=${apart} towns=${towns}: the drawn people give ${w.shown.rMZ.toFixed(4)}/${w.shown.rDZ.toFixed(4)}, the model ${w.rMZ.toFixed(4)}/${w.rDZ.toFixed(4)}`);
    if (Math.abs(w.h2 + w.c2 + w.e2 - 1) > 1e-9) errs.push('the three shares do not add up to 1');
    if (Math.abs(X.world({ ...st, food: 1 }).h2 - w.h2) > 1e-9) errs.push('better food moved heritability');
    if (errs.length) return errs;
  }
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the kind "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
