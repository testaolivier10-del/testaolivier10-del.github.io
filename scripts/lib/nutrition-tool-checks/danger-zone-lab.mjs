/* Validator for the Danger Zone Lab (nutrition/data/tools/danger-zone-lab.json and the model NtrMath.dangerZoneLab). It solves
   every kind of problem again from the words of the problem, and checks that the grader agrees and that each slip is wrong.
   Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-danger-zone-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t, num = s => +String(s).replace(/,/g, '');

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' # ');
  if (/undefined|NaN|Infinity|null|—|  /.test(words.replace(/# +#/g, '#'))) bad('a broken word, a dash or two spaces: ' + (words.replace(/# +#/g, '#').match(/.{0,30}(undefined|NaN|Infinity|null|—|  ).{0,20}/) || [])[0]);
  if (/\byour (own )?(food|fridge|kitchen|leftovers)\b|is safe to eat|still safe|perfectly fine to eat|calorie/i.test(words)) bad('tells the reader that a food is safe, or speaks about their own kitchen');
  if (POS_RE.test(words)) bad('names an option by its place');

  if (p.type === 'double') {
    const m = /holds ([\d,]+) bacteria.*?double every (\d+) minutes.*?after ([\d.]+|1) hours?\?/.exec(t); if (!m) return bad('the text does not read back');
    const n0 = num(m[1]), dm = +m[2], hrs = +m[3], k = Math.round(hrs * 60 / dm), key = n0 * 2 ** k;
    if (!near(k, p.k) || !near(key, p.key)) bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(key)).ok || !X.check(p, key.toLocaleString('en-US')).ok) bad(`refuses ${key}`);
    if (X.check(p, String(key * 2)).ok || X.check(p, String(Math.round(key / 2))).ok) bad('accepts a wrong number');
  } else if (p.type === 'steps') {
    const m = /from ([\d,]+) bacteria to ([\d,]+)\. They double every (\d+) minutes/.exec(t); if (!m) return bad('the text does not read back');
    const n0 = num(m[1]), n1 = num(m[2]), dm = +m[3], k = Math.round(Math.log2(n1 / n0)), key = p.ask === 'k' ? k : k * dm / 60;
    if (Math.abs(n0 * 2 ** k - n1) > 0.5) bad('the two counts are not a whole number of doublings apart');
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(+key.toFixed(4))).ok) bad(`refuses ${key}`);
    if (X.check(p, String(key + 1)).ok) bad('accepts a wrong number');
  } else if (p.type === 'zone') {
    const mins = [...t.matchAll(/(\d+) minutes/g)].map(m => +m[1]), key = mins.reduce((a, b) => a + b, 0) / 60;
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, read ${mins} -> ${key}`);
    if (mins.length !== p.legs.length) bad('the stretches of the text are not the stretches of the problem');
    if (!X.check(p, String(+key.toFixed(2))).ok) bad(`refuses ${key}`);
    if (X.check(p, String(mins.reduce((a, b) => a + b, 0))).ok) bad('takes minutes for hours');
  } else if (p.type === 'rule') {
    const mins = [...t.matchAll(/(\d+) minutes/g)].map(m => +m[1]), tot = mins.reduce((a, b) => a + b, 0), hot = /95 °F/.test(t), lim = hot ? 60 : 120;
    if (mins.length !== 2) bad(`stretches ${mins}`);
    if (tot !== p.tot || lim !== p.lim) bad(`total ${tot} against ${p.tot}, limit ${lim} against ${p.lim}`);
    const key = tot <= lim ? 'in' : 'out'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${tot} against ${lim})`);
    if (Math.abs(tot - lim) < 10) bad('too near the limit to be a fair question');
  } else if (p.type === 'slow') {
    const K = { deep: 'pans', where: 'ice', part: 'mid', twice: 'four' }; if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
  } else if (p.type === 'reheat') {
    const K = { toxin: 'kills-not-toxin', spore: 'spores', living: 'living', smell: 'nothing' }; if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
    if (!/throw it out|USDA/.test(p.solution.join(' '))) bad('the answer has to point at the rule, not at a judgement of the food');
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is not graded');
    for (const s of p.slips || []) { if (Math.abs(s.value - p.key) <= p.tol) bad(`a slip is right: ${s.value}`); if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('danger-zone-lab');
  if (data.slug !== 'danger-zone-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the five presets: every one has to run and say something
  for (const c of X.CASES) {
    const o = X.at(c, 12);
    if (!(o.mid > 0 && o.mid < X.START + 1)) errs.push(`${c.id}: the middle ends at ${o.mid} °C`);
    if (!(o.log >= 0 && o.log <= 9.01)) errs.push(`${c.id}: the count ends at ${o.log} logs`);
    const say = X.says(c, 6).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN/.test(say) || say.length > 260) errs.push(`${c.id}: the sentence is ${say.length} characters: ${say}`);
  }
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(X, p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
