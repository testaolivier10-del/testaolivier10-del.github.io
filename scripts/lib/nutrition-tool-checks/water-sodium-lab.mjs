/* Validator for the Water Sodium Lab (nutrition/data/tools/water-sodium-lab.json and the model NtrMath.waterSodiumLab).
   It solves every kind of problem again from the words of the problem, checks the grader and the slips, and checks the safety
   rules of this tool: no drinking target, and every case says that confusion or a seizure after heavy drinking is an emergency.
   Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-water-sodium-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t, num = s => +String(s).replace(/,/g, '');
// no tool of this course may set a target, and this one may not hand out a drinking plan
const TARGET = /(drink|take in) (at least|about|around|[\d.]+ ?(l|litres?|liters?|cups?|ml)\b)|you should drink|aim (for|to drink)|recommended intake for you|eight glasses/i;

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' # ');
  if (/undefined|NaN|Infinity|null|—|  /.test(words.replace(/# +#/g, '#'))) bad('a broken word, a dash or two spaces: ' + (words.replace(/# +#/g, '#').match(/.{0,30}(undefined|NaN|Infinity|null|—|  ).{0,20}/) || [])[0]);
  if (TARGET.test(words)) bad('hands out a drinking target: ' + (words.match(TARGET) || [])[0]);
  if (/\byour (own )?(weight|sweat|blood|body)\b/i.test(words)) bad('speaks about the reader\'s own body');
  if (POS_RE.test(words)) bad('names an option by its place');
  if (['way', 'cause', 'osmo', 'case'].includes(p.type) && !/emergency/.test(p.solution.join(' '))) bad('a case without the emergency line');

  if (p.type === 'way') {
    const m = /drinking ([\d.]+) L of .*? an hour and sweating about ([\d.]+) L an hour/.exec(t), h = /spends (\d+) hours/.exec(t);
    if (!m || !h) return bad('the text does not read back');
    // Solved here from the Edelman relation, the tool's own physics, and not from the water alone: the sweat carries sodium
    // out too, so a runner who ends lighter can still read low. The water-only rule got the sign wrong in one case in ten.
    const drink = +m[1], sweat = +m[2], hrs = +h[1], sports = /L of a sports drink/.test(t);
    let w = 42, nak = 140 * 42;
    for (let x = 0; x < hrs - 1e-9; x += 0.1) {
      const dIn = drink * 0.1, dSw = sweat * 0.1, over = w - 42, dUr = over > 0 ? Math.min(0.02, over * 0.035) : 0;
      w += dIn - dSw - dUr; nak += dIn * (sports ? 20 : 0) - dSw * 43 - dUr * (nak / w) * 0.4;
    }
    const d = nak / w - 140, key = Math.abs(d) <= 0.7 ? 'same' : d < 0 ? 'down' : 'up';
    if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (ends at ${(nak / w).toFixed(1)} mmol/L)`);
    if (Math.abs(d) > 0.7 && Math.abs(d) < 2) bad(`too near the line to be a fair question (${(nak / w).toFixed(1)} mmol/L)`);
  } else if (p.type === 'cause') {
    const K = { water: 'extra', sodium: 'lost', both: 'swap' }; if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
    const na = +(/sodium is (\d+) mmol\/L/.exec(t) || [])[1];
    if (p.kind === 'sodium' ? na <= 145 : na >= 135) bad(`the reading ${na} does not fit ${p.kind}`);
  } else if (p.type === 'osmo') {
    const K = { low: 'in', high: 'out', brain: 'skull' }; if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
    const na = +(/(\d+) mmol\/L/.exec(t) || [])[1];
    if (p.kind === 'high' ? na <= 145 : na >= 135) bad(`the reading ${na} does not fit ${p.kind}`);
  } else if (p.type === 'balance') {
    const mL = [...t.matchAll(/([\d,]+) mL/g)].map(m => num(m[1]));
    if (mL.length !== 7) return bad(`the text gives ${mL.length} amounts`);
    const key = Math.round(mL[0] + mL[1] + mL[2] - mL[3] - mL[4] - mL[5] - mL[6]) / 1000;
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(+key.toFixed(2))).ok) bad(`refuses ${key}`);
    if (Math.abs(key) > 3 * p.tol && X.check(p, String(-key)).ok) bad('accepts the wrong sign');
  } else if (p.type === 'sweat') {
    const m = /weighs ([\d.]+) kg before .*? and ([\d.]+) kg after\. In those ([\d.]+) hours (?:([\d.]+) L was drunk|nothing was drunk) and (?:([\d.]+) L of urine was passed|no urine was passed)/.exec(t);
    if (!m) return bad('the text does not read back');
    const before = +m[1], after = +m[2], hrs = +m[3], drunk = m[4] ? +m[4] : 0, ur = m[5] ? +m[5] : 0;
    const sweatL = Math.round((before - after + drunk - ur) * 100) / 100;
    const key = p.ask === 'rate' ? Math.round(sweatL / hrs * 100) / 100 : Math.round((before - after) / before * 1000) / 10;
    if (!near(key, p.key, 0.011)) bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(key)).ok) bad(`refuses ${key}`);
    if (X.check(p, String(key * 1.7 + 0.4)).ok) bad('accepts a wrong number');
    if (before - after <= 0) bad('the runner did not lose weight');
  } else if (p.type === 'case') {
    const K = { over: 'over', under: 'under', fine: 'fine' }; if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
    if (p.kind === 'over' && !/needs medical care|emergency/.test([...(p.options || []).map(o => o.t), ...p.solution].join(' '))) bad('the heavy case has to point at care');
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
  const errs = [], { M, model: X } = runtime('water-sodium-lab');
  if (data.slug !== 'water-sodium-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (TARGET.test(data.intro + data.howItWorks)) errs.push('the page text hands out a drinking target');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the five cases: each runs, and its sentence reads the picture without a target
  for (const c of X.CASES) {
    const o = X.at(c, X.RUNNER.hours);
    if (!(o.na > 100 && o.na < 190)) errs.push(`${c.id}: sodium ends at ${o.na}`);
    const say = X.says(c, 2).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN/.test(say) || say.length > 280) errs.push(`${c.id}: the sentence is ${say.length} characters: ${say}`);
    if (TARGET.test(say)) errs.push(`${c.id}: the sentence hands out a target`);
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
