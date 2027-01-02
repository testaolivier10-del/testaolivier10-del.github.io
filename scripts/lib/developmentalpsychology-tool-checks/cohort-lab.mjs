/* Validator for developmentalpsychology/data/tools/cohort-lab.json (Cohort Lab), run by check-developmentalpsychology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here: the numbers from the words of
   the question, a design from the marked cells, a town from the scores on its balloons. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\d\.\d{4}/;
export const UNKIND = /\b(elderly|senile|old folks|suffer\w*|dead|died|snowflake|boomer\w*)\b/i;

/* the design, from the cells alone */
export function designOf(g) {
  const age = o => g.years[o[1]] - g.births[o[0]], uniq = a => [...new Set(a)], rows = uniq(g.on.map(o => o[0])), cols = uniq(g.on.map(o => o[1])), ages = uniq(g.on.map(age));
  if (ages.length === 1 && g.on.length > 1) return 'lag'; if (cols.length === 1) return 'cross'; if (rows.length === 1) return 'long';
  return rows.length >= 2 && g.on.length === rows.length * g.years.length ? 'seq' : 'none';
}
/* what is behind the scores, from the balloons alone: the same people 20 years apart, the same age 20 birth years apart, before and after 2000 */
export function causeOf(X, w) {
  const at = (b, Y) => X.score(w, b, Y), aging = at(1945, 1995) - at(1945, 1975), birth = at(1955, 1995) - at(1935, 1975), jump = at(1945, 2000) - at(1945, 1999) - (at(1945, 1999) - at(1945, 1998)), A = Math.abs(aging) > 2, B = Math.abs(birth) > 2;
  return Math.abs(jump) > 5 ? (A || B ? 'mixed' : 'year') : A && B ? 'both' : A ? 'age' : B ? 'birth' : 'none';
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('cohort-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const right = p.options ? p.options.find(o => o.key === p.answer) : null, all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)], nums = s => (s.replace(/<[^>]+>/g, '').match(/\d+/g) || []).map(Number);
  for (const t of all) { if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t); else if (UNKIND.test(t)) bad('unkind: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!right) bad('no right answer');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.grid) { const g = p.grid; for (const [i, j] of g.on) if (g.births[i] == null || g.years[j] == null || g.years[j] - g.births[i] < 0) bad('a marked cell outside the table'); if (g.births.some((b, i) => i && b <= g.births[i - 1]) || g.years.some((b, i) => i && b <= g.years[i - 1]) || g.years.at(-1) > 2025) bad('the table'); }
  const typed = key => {
    if (Math.abs(p.key - key) > 1e-9) bad(`key ${p.key}, solved ${key}`); for (const s of [String(p.key), 'about ' + p.key, p.key + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty box or a word is graded'); for (const d of [1, 11]) { const g = X.check(p, String(p.key + d)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} passes`); }
  };
  if (p.type === 'world') {
    const k = causeOf(X, p.w); if (k !== p.answer) bad(`key ${p.answer}, read ${k}`); for (let Y = 1965; Y <= 2025; Y++) for (const b of X.BIRTHS) { const a = Y - b; if (a >= 20 && a <= 80) { const v = X.score(p.w, b, Y); if (v < 20 || v > 90) bad(`score ${v} is off the picture`); } }
    if (p.follow + 20 > 1965 || p.follow + 80 < 2004) bad('the marked group is not there from the start until after 2000');
  } else if (p.type === 'design') { const k = designOf(p.grid); if (k !== p.answer) bad(`key ${p.answer}, read ${k}`); }
  else if (p.type === 'split') { // the sentences give year, two ages, two scores, then the third score
    const n = nums(p.text), back = /when these older/.test(p.text), [Y, a1, y1, a2, y2] = n, Yo = n[5], third = back ? n[7] : n[7], aging = back ? third - y2 : y1 - third, birth = back ? y1 - third : third - y2; if (back ? Y - Yo !== a2 - a1 : Yo - Y !== a2 - a1) bad('the years do not fit the ages');
    typed(p.ask === 'age' ? aging : birth); if (aging + birth !== y1 - y2 || aging < 0 || birth < 0) bad('the parts');
    const g = p.grid, v = (b, y) => g.val[g.births.indexOf(b)][g.years.indexOf(y)]; if (v(Y - a1, Y) !== y1 || v(Y - a2, Y) !== y2 || (back ? v(Y - a2, Yo) : v(Y - a1, Yo)) !== third) bad('the table differs from the text');
  } else if (p.type === 'stay') { const n = nums(p.text), [N, a, m, a2, k, m2, k2, s] = n; if (k !== k2 || a2 <= a) bad('text'); typed(p.ask === 'loss' ? s - m2 : (N * m - k * s) / (N - k)); const c = p.club; if (c.N !== N || c.n !== k || c.m !== m || c.m2 !== m2 || c.s !== s) bad('the picture differs from the text'); if ((N * m - k * s) / (N - k) >= s) bad('those who left were not weaker'); }
  else if (p.type === 'claim') { const k = p.way, d = designOf(p.grid); if ({ cross: 'cross', long: 'long', stay: 'long', seq: 'none' }[k] !== d) bad(`way ${k}, table ${d}`); if (/\b(prove|cause|will|always|never)/i.test(right.t)) bad('the right answer says too much'); if (k === 'cross') { const [Y, a, b, x, y] = nums(p.text), few = /fewer/.test(right.t); if (few !== x > y || !right.t.includes(String(b)) || p.grid.years[1] !== Y || p.grid.births[0] !== Y - b) bad('direction or table'); } }
  else if (p.type === 'pick') { const q = p.text; const k = /exactly|on the way|which steps|from try to try|switch from/i.test(q) ? 'micro' : /due to|born|generation|is aging/i.test(q) ? 'seq' : /this year|Friday|at the moment|this spring|first look/i.test(q) ? 'cross' : 'long'; if (k !== p.answer) bad(`key ${p.answer}, read ${k}`); if (k !== 'micro' && designOf({ ...p.grid, on: p.grid.after }) !== k) bad('the table after the answer'); }
  else if (p.type === 'repair') { const n = nums(p.text), g = p.grid, cells = g.on.map(([i, j]) => g.years[j] - g.births[i]); if (/born in/.test(p.text) ? !g.births.includes(n[0]) : !/bicycle/.test(p.text) && !cells.every(a => n.includes(a) || a === 65)) bad(`the table (${cells}) differs from the text`); }
  else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cohort-lab');
  if (data.slug !== 'cohort-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`); if (!/invented/.test(data.howItWorks || '')) errs.push('"howItWorks" must say that the numbers are invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
