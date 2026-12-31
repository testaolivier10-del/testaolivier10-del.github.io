/* Validator for the Food Label Lab (nutrition/data/tools/food-label-lab.json and the model NtrMath.foodLabelLab). It solves every
   kind of problem again from the numbers on the drawn label, with its own table of Daily Values and its own rounding, and checks
   that the grader agrees. Read by check-nutrition-content.mjs and by scripts/test/nutrition-tool-food-label-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
// 21 CFR 101.9(c)(8)(iv) and (c)(9), as the topic's table gives them
export const DV = { fat: 78, sodium: 2300, fiber: 28, sugar: 50, vitd: 20, calcium: 1300, iron: 18, potassium: 4700 };
const VIT = new Set(['vitd', 'calcium', 'iron', 'potassium']);
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
/* the rounding rules, written again: [below this, nearest step] ... */
const RULE = { kcal: [[5, 0], [50, 5], [Infinity, 10]], fat: [[0.5, 0], [5, 0.5], [Infinity, 1]], sodium: [[5, 0], [140, 5], [Infinity, 10]], fiber: [[0.5, 0], [Infinity, 1]], sugar: [[0.5, 0], [Infinity, 1]], calcium: [[Infinity, 10]], potassium: [[Infinity, 10]], iron: [[Infinity, 0.1]], vitd: [[Infinity, 0.1]] };
export const printable = (id, x) => { const r = RULE[id].find(q => x < q[0]); return r[1] === 0 ? x === 0 : near(x / r[1], Math.round(x / r[1]), 1e-6); };
export function percentOf(id, x) { const p = x / DV[id] * 100; if (!VIT.has(id)) return Math.round(p + 1e-9); if (p < 2) return 0; const s = p <= 10 ? 2 : p <= 50 ? 5 : 10; return Math.round(p / s + 1e-9) * s; }
const CLAIM = { good: p => p >= 10 && p <= 19, high: p => p >= 20 };

/* how many servings the words of the question describe */
export function servingsIn(t, f) {
  if (t === 'one serving') return 1; if (/^the whole /.test(t)) return f.sv; if (/^half the /.test(t)) return f.sv / 2; let m;
  if ((m = /^(\d+) slices? of the 8$/.exec(t))) return m[1] / 2; if ((m = /^(\d+) crackers$/.exec(t))) return m[1] / 10;
  if ((m = /^(\d+)(?: (\d)\/(\d))? cups?$/.exec(t))) { const cup = /^2\/3/.test(f.size) ? 2 / 3 : +/^(\d+)/.exec(f.size)[1]; return (+m[1] + (m[2] ? m[2] / m[3] : 0)) / cup; }
  if ((m = /^([\d,]+) (g|mL)$/.exec(t))) return m[1].replace(',', '') / +/\((\d+) (?:g|mL)\)/.exec(f.size)[1];
  return NaN;
}

function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), f = p.food, L = p.nut && p.nut !== 'kcal' ? p.nut : null;
  if (!p.text || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [p.text, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' ');
  if (/undefined|NaN|Infinity|null|—/.test(words)) bad('a broken word or a dash: ' + words.match(/.{0,30}(undefined|NaN|Infinity|null|—).{0,20}/)[0]);
  if (/\b(healthy choice|healthier|good food|bad food|better choice|junk|guilt|diet food|you should|your goal|eat less|lose weight|too much)\b/i.test(words)) bad('a judging word');
  if (POS_RE.test(words)) bad('names an option by its place');
  if (f) {
    for (const id of f.rows) { if (!printable(id, f.n[id])) bad(`${id} ${f.n[id]} cannot stand on a label`); if (f.pct[id] !== percentOf(id, f.n[id])) bad(`${id}: ${f.pct[id]}%, solved ${percentOf(id, f.n[id])}%`); }
    if (!printable('kcal', f.kcal)) bad(`Calories ${f.kcal}`);
    if (f.sv >= 2 && f.sv <= 3) bad('US law wants a second column on a package of 2 to 3 servings');
    if (L && !f.rows.includes(L)) bad(`asks for ${L}, which is not on the label`);
    if (p.h && !near(servingsIn(p.h.t, f), p.n, 1e-3)) bad(`"${p.h.t}" is ${servingsIn(p.h.t, f)} servings, not ${p.n}`);
    if (p.n > f.sv + 1e-9 && p.type !== 'reach') bad('serves more than the package holds');
  }
  const right = v => { if (!X.check(p, v).ok) bad(`refuses ${v}`); }, wrong = v => { const g = X.check(p, v); if (g.ok) bad(`accepts ${v}, key ${p.key}`); if (!g.why[0]) bad(`no reason for ${v}`); };
  const typed = (key, tol) => {
    if (!near(p.key, key, 1e-6 * Math.max(1, key))) return bad(`key ${p.key}, solved ${key}`);
    right(String(key)); right(' ' + key.toFixed(p.unit === '%' ? 0 : key < 20 ? 1 : 0) + ' ' + (p.unit === '%' ? '%' : '')); wrong(String(key * 1.5 + 3)); wrong(String(key / 2.7)); wrong('0');
    for (const s of p.slips) { if (near(s.value, key, tol)) bad(`a slip is right: ${s.value}`); const g = X.check(p, String(s.value)); if (g.ok) bad(`accepts the slip ${s.value} (key ${key})`); }
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('no number is graded');
  };
  if (p.type === 'amount') typed((p.nut === 'kcal' ? f.kcal : f.n[p.nut]) * p.n, p.tol);
  else if (p.type === 'dv') typed(f.n[p.nut] * p.n / DV[p.nut] * 100, p.tol);
  else if (p.type === 'reach') { typed(DV[p.nut] * p.share / 100 / f.n[p.nut], p.tol); right(String(p.share / f.pct[p.nut])); }
  else if (p.type === 'back') { typed(percentOf(p.nut, f.n[p.nut]) / 100 * DV[p.nut] * p.n, p.tol); right(String(f.n[p.nut] * p.n)); }
  else if (p.type === 'compare') {
    const { a, b } = p.pair, u = a.amt / a.per, v = b.amt / b.per, key = near(u, v) ? 'same' : u > v ? 'a' : 'b';
    if (a.per === b.per) bad('the servings weigh the same'); for (const o of [a, b]) if (!printable(p.nut, o.amt)) bad(`${o.amt} cannot stand on a label`);
    if (p.answer !== key) bad(`key ${p.answer}, solved ${key}`); if (key !== 'same' && Math.max(u, v) / Math.min(u, v) < 1.15) bad('too close to call');
  } else if (p.type === 'claim') {
    const n = p.nut, one = n && f.n[n]; let key;
    if (p.food.kcal < 9 * (p.food.n.fat || 0) + 4 * (p.food.n.sugar || 0) - 6) bad('the Calories are fewer than its fat and sugars give'); // 21 CFR 101.61 and 101.62: a serving of 30 g or less must also meet the limit in 50 g
    if (p.id === 'good' || p.id === 'high') key = CLAIM[p.id](percentOf(n, one)) ? 'yes' : 'no'; else if (p.id === 'lowna') key = one <= 140 && (p.food.per > 30 || one * 50 / p.food.per <= 140) ? 'yes' : 'no'; else if (p.id === 'freesug') key = one < 0.5 ? 'yes' : 'no'; else if (p.id === 'lowfat') key = one <= 3 && (p.food.per > 30 || one * 50 / p.food.per <= 3) ? 'yes' : 'no'; else if (p.id === 'reduced') key = one <= 0.75 * p.reg ? 'yes' : 'no'; else key = 'none';
    if (p.answer !== key) bad(`"${p.claim}" key ${p.answer}, solved ${key}`); if (!p.text.includes(p.claim)) bad('the claim is not in the question');
  } else if (p.type === 'make') {
    const top = Math.min(f.sv, 5); if (!near(p.n / f.step, Math.round(p.n / f.step)) || p.n > top + 1e-9) bad(`${p.n} servings cannot be served`); let ways = 0;
    for (let i = 0; i <= Math.round(top / f.step); i++) ways += X.check(p, i * f.step).ok ? 1 : 0; if (ways !== 1) bad(`${ways} helpings are right`);
    const got = f.n[p.nut] * p.n, goal = +p.goal.replace(',', '').match(/[\d.]+/)[0], say = p.how === 'w' ? p.n * f.per : p.how === 'pct' ? got / DV[p.nut] * 100 : got; if (!near(say, goal, 0.51)) bad(`goal ${p.goal}, served ${say}`);
  } else bad('unknown type');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('food-label-lab');
  if (data.slug !== 'food-label-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const [k, v] of Object.entries(DV)) if (X.DV[k] !== v) errs.push(`Daily Value of ${k}: ${X.DV[k]}, not ${v}`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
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
export { recheck };
