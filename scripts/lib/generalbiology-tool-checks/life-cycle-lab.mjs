/* Validator for generalbiology/data/tools/life-cycle-lab.json (Life Cycle Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words, with
   this file's own table of parts and its own walk around the cycle. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d/;
export const nums = t => [...t.replace(/2n/g, 'N').matchAll(/(?<![\d.])\d+(?:\.\d+)?/g)].map(m => +m[0]);
// the sets of every part a question may name, by hand. Checked in this order
export const PARTS = [[/food store of the seed/, 1], [/food store that a second sperm/, 3], [/leaf of the green cushion|green thread|heart-shaped|spore in|a spore|a sperm|an egg/, 1], [/stalk that carries|wall of|a zygote|a root|a needle|seed coat|embryo|cone scale|a petal|a leaf|spore case/, 2]];
export const setsOf = t => (/wall of a spore case/.test(t) ? 2 : PARTS.find(([re]) => re.test(t))[1]);
// the walk, written out: from -> [division, to]
const PLANT = { zygote: ['mitosis', 'sporophyte'], sporophyte: ['meiosis', 'spore'], spore: ['mitosis', 'gametophyte'], gametophyte: ['mitosis', 'gametes'], gametes: ['fertilization', 'zygote'] };
const ANIMAL = { zygote: ['mitosis', 'animal'], animal: ['meiosis', 'gametes'], gametes: ['fertilization', 'zygote'] };
const TWO = new Set(['zygote', 'sporophyte', 'animal']);
const nameOf = t => (/zygote/.test(t) ? 'zygote' : /sporophyte/.test(t) ? 'sporophyte' : /gametophyte/.test(t) ? 'gametophyte' : /spore/.test(t) ? 'spore' : /egg and sperm/.test(t) ? 'gametes' : /grown animal/.test(t) ? 'animal' : null);
export const walk = (table, from, len) => { const ops = []; let z = from; for (let i = 0; i < len; i++) { ops.push(table[z][0]); z = table[z][1]; } return { ops, end: z }; };

export function recheck(p, w, errs) {
  const { model: X } = runtime('life-cycle-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t.replace(/\d\.\d m tall/g, ''))); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(wants?|tries|likes)\b/i.test(t || ''))) bad('a cell with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t, T = nums(p.text), R = right ? nums(right) : [];
  if (p.type === 'count') {
    let key; if (p.ask === 'part') { const m = /^In (.+?), (.+?) has (\d+) chromosomes\. How many are in (.+?)\?$/.exec(p.text); if (!m) return bad('words: ' + p.text); key = +m[3] / setsOf(m[2]) * setsOf(m[4]); if (key % 1) bad('half a chromosome'); } else { const [n2, k] = T; key = n2; for (let i = 0; i < k; i++) key = key + key; }
    if (p.key !== key) bad(`key ${p.key}, solved ${key}`); for (const s of [String(key), key + ' chromosomes', 'about ' + key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`); for (const s of ['', ' ', 'many']) if (!X.check(p, s).blank) bad('an empty box or a word is graded');
    for (const v of [key + 1, key - 1]) if (X.check(p, String(v)).ok) bad('a wrong number is graded right'); if (!p.slips.length) bad('no slip is named'); for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  } else if (p.type === 'which') {
    if (p.id === 'four' || p.id === 'animal') { const [a, b] = T, animal = /an animal/.test(p.text); if (a !== 2 * b || !right.startsWith(animal ? 'Meiosis, and the new cells can become sperm' : 'Meiosis, and the new cells are spores')) bad(`"${right}"`); }
    else if (p.id === 'two') { if (T[0] !== T[1] || right !== `Mitosis: the count stayed at ${T[0]}`) bad(`"${right}"`); }
    else if (p.id === 'join') { if (T[1] !== 2 * T[0] || right !== `It joined another cell with ${T[0]}: fertilization`) bad(`"${right}"`); }
    else if (right !== `By mitosis, ${T[0]} in each cell`) bad(`"${right}"`);
  } else if (p.type === 'body') {
    const x = +/cells have (\d+)/.exec(p.text)[1], m = /An? (egg|spore|zygote) of the same kind has (\d+)/.exec(p.text), one = m[1] === 'zygote' ? m[2] / 2 : +m[2], two = x === 2 * one; if (x !== one && !two) bad('neither one set nor two'); if (!right.startsWith(two ? 'The sporophyte' : 'The gametophyte') || /spores/.test(right) !== two) bad(`"${right}", ${x} and ${one}`);
    if (/stalk|leaves|tree|climbing/.test(p.text.split('. Its')[0]) !== two) bad('the look and the sets disagree');
  } else if (p.type === 'order') {
    const n = T[0], from = nameOf(/You are at the (.+?)\./.exec(p.text)[1]), len = { two: 2, three: 3, four: 4 }[/next (\w+) steps/.exec(p.text)[1]], want = []; let z = from; for (let i = 0; i < len; i++) { z = PLANT[z][1]; want.push(z + ' ' + (TWO.has(z) ? 2 * n : n)); }
    const got = t => t.split(', then ').map(s => nameOf(s) + ' ' + nums(s)[0]).join(); if (got(right) !== want.join()) bad(`"${right}", solved ${want}`); for (const o of p.options) if (o.key !== p.answer && got(o.t) === want.join()) bad('two right answers');
  } else if (p.type === 'compare') {
    if (p.id === 'seed') { const N = T[0], pea = /flowering/.test(p.text); if (R.join() !== [N, pea ? N * 1.5 : N / 2, N].join()) bad(`"${right}"`); }
    else if (p.id === 'water') { if (!/moss|ferns/.test(p.text) || !/^Fertilization/.test(right)) bad(`"${right}"`); }
    else if (p.id === 'pollen') { if (!/^A small gametophyte/.test(right) || R[0] !== T[0] / 2) bad(`"${right}"`); }
    else if (!/^The spore is one cell with one set/.test(right)) bad(`"${right}"`);
  } else if (p.type === 'set') {
    const animal = /One set of an animal/.test(p.text), m = /Start at (.+?) with (\d+)( in each)? and go on to (.+?), (\d) steps on/.exec(p.text); if (!m) return bad('words: ' + p.text); const n = T[0], from = nameOf(m[1]), to = nameOf(m[4]), q = walk(animal ? ANIMAL : PLANT, from, +m[5]);
    if (+m[2] !== (TWO.has(from) ? 2 * n : n)) bad('the count at the start'); if (q.end !== to) bad(`ends at ${q.end}, not ${to}`); if (q.ops.join() !== p.way.join() || !X.check(p, q.ops).ok) bad(`the way ${p.way}, solved ${q.ops}`); if (!X.check(p, []).blank) bad('no steps are graded');
    const all = ['mitosis', 'meiosis', 'fertilization']; q.ops.forEach((op, i) => { for (const o of all) if (o !== op) { const g = X.check(p, [...q.ops.slice(0, i), o, ...q.ops.slice(i + 1)]); if (g.ok || !g.why[0] || BAD.test(g.why[0])) bad(`step ${i + 1} as ${o}: ${g.why}`); } }); for (const s of [q.ops.slice(0, -1), [...q.ops, 'mitosis']]) { const g = X.check(p, s); if (g.ok || !g.why[0]) bad('too few or too many steps'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('life-cycle-lab');
  if (data.slug !== 'life-cycle-lab') errs.push(`slug "${data.slug}"`);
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
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
