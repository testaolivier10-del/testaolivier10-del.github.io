/* Validator for the Protein Pairs Lab (nutrition/data/tools/protein-pairs-lab.json and the model NtrMath.proteinPairsLab).
   It rebuilds every profile from the USDA figures in the model, scores every problem again from the words of the problem, and
   checks that the grader agrees and that each slip is wrong.
   Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-protein-pairs-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

// the profile worked out here, from the raw per 100 g figures, without the model's own helper
export function profile(X, f) {
  const p = X.FOODS[f], k = g => Math.round(g / p.P * 1000 * 10) / 10;
  return { His: k(p.His), Ile: k(p.Ile), Leu: k(p.Leu), Lys: k(p.Lys), SAA: k(p.Met + p.Cys), AAA: k(p.Phe + p.Tyr), Thr: k(p.Thr), Trp: k(p.Trp), Val: k(p.Val) };
}
export function scoreOf(X, P, pat) {
  let lo = Infinity, aa = null;
  for (const x of X.AAS) { const r = P[x.id] / pat[x.id] * 100; if (r < lo) { lo = r; aa = x.id; } }
  return { pct: lo, aa };
}
export function mixOf(X, a, b, fb) { const A = profile(X, a), B = profile(X, b), o = {}; for (const x of X.AAS) o[x.id] = A[x.id] * (1 - fb) + B[x.id] * fb; return o; }

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text, pat = X.PATTERNS[p.pat];
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' # ');
  if (/undefined|NaN|Infinity|null|—|  /.test(words.replace(/# +#/g, '#'))) bad('a broken word, a dash or two spaces: ' + (words.replace(/# +#/g, '#').match(/.{0,30}(undefined|NaN|Infinity|null|—|  ).{0,20}/) || [])[0]);
  if (/\byour (own )?(diet|protein|meals?)\b|should eat|must eat|every meal must|calorie/i.test(words)) bad('tells the reader what to eat');
  if (/must (pair|combine)/i.test(words) && !/do not|does not|no\b/i.test(words)) bad('says plant foods must be paired at a meal');
  if (POS_RE.test(words)) bad('names an option by its place');

  if (p.type === 'limit' || p.type === 'one') {
    if (!pat) return bad(`unknown pattern ${p.pat}`);
    const P = p.food ? profile(X, p.food) : mixOf(X, p.a, p.b, p.share / 100), keep = p.rowsOf, sub = {};
    for (const id of keep) sub[id] = P[id];
    const s = scoreOf({ AAS: X.AAS.filter(x => keep.includes(x.id)) }, sub, pat);
    if (p.type === 'limit') { if (s.aa !== p.answer) bad(`key ${p.answer}, solved ${s.aa}`); }
    else {
      const key = Math.min(100, Math.round(scoreOf(X, P, pat).pct * 10) / 10);
      if (!near(key, p.key, 0.051)) bad(`key ${p.key}, solved ${key}`);
      if (!X.check(p, String(Math.round(key))).ok) bad(`refuses ${Math.round(key)}`);
      if (X.check(p, String(key + 12)).ok) bad('accepts a wrong number');
    }
  } else if (p.type === 'mix') {
    const P = mixOf(X, p.a, p.b, p.share / 100), key = Math.min(100, Math.round(scoreOf(X, P, pat).pct * 10) / 10);
    if (!near(key, p.key, 0.051)) bad(`key ${p.key}, solved ${key}`);
    const m = /(\d+)% of its protein from (.+?) and (\d+)% from (.+?)\./.exec(t);
    if (!m || +m[1] + +m[3] !== 100 || +m[3] !== p.share) bad(`the shares of the text do not match: ${m && m[0]}`);
    if (!X.check(p, String(Math.round(key))).ok) bad(`refuses ${Math.round(key)}`);
  } else if (p.type === 'least') {
    let L = null; for (let i = 0; i <= 100; i++) if (scoreOf(X, mixOf(X, p.a, p.b, i / 100), pat).pct >= p.goal - 1e-9) { L = i; break; }
    if (L !== p.key) bad(`key ${p.key}, solved ${L}`);
    if (L == null || L < 5 || L > 95) bad(`a share of ${L}% is not a fair question`);
    if (!X.check(p, String(L)).ok || !X.check(p, String(L + 2)).ok) bad(`refuses ${L}`);
    if (X.check(p, String(L + 12)).ok) bad('accepts a wrong share');
  } else if (p.type === 'pdcaas') {
    const raw = scoreOf(X, profile(X, p.food), pat).pct, cut = Math.round(Math.min(100, raw));
    if (Math.abs(cut - p.raw) > 1 && p.raw <= 100) bad(`the text says a score of ${p.raw}, the profile gives ${cut}`);
    const key = Math.round(cut / 100 * p.dig * 100) / 100, want = p.ask === 'grams' ? Math.round(p.grams * key * 100) / 100 : key;
    if (!near(want, p.key, 1e-9)) bad(`key ${p.key}, solved ${want}`);
    if (!X.check(p, String(want)).ok) bad(`refuses ${want}`);
    if (X.check(p, String(want * 1.9 + 0.3)).ok) bad('accepts a wrong number');
  } else if (p.type === 'read') {
    const K = { plate: 'plate', complete: 'complete', health: 'health', amount: 'amount', pattern: 'pattern' };
    if (K[p.kind] !== p.answer) bad(`key ${p.answer} for ${p.kind}`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    if (!X.check(p, '').blank || !X.check(p, 'a lot').blank) bad('an empty or wordy answer is not graded');
    for (const s of p.slips || []) { if (Math.abs(s.value - p.key) <= p.tol) bad(`a slip is right: ${s.value}`); if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('protein-pairs-lab');
  if (data.slug !== 'protein-pairs-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // every food: the model's profile is the USDA figures, and every food names its FoodData Central entry
  for (const f of Object.keys(X.FOODS)) {
    const mine = profile(X, f), his = X.mg(f);
    for (const x of X.AAS) if (!near(mine[x.id], his[x.id], 0.051)) errs.push(`${f} ${x.id}: ${his[x.id]} against ${mine[x.id]}`);
    if (!X.FOODS[f].fdc || !X.FOODS[f].full) errs.push(`${f}: no FoodData Central id or description`);
  }
  // every pair: the sentence reads the picture and never tells the reader what to eat
  for (const pr of X.PAIRS) for (const fb of [0, 0.3, 0.5, 0.8, 1]) {
    const say = X.says(pr, fb, X.PATTERNS.child).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    const s = X.score(X.mix(pr.a, pr.b, fb), X.PATTERNS.child);
    if (!say.includes(Math.round(s.pct) + '%')) errs.push(`${pr.id} at ${fb}: the sentence does not give ${Math.round(s.pct)}%`);
    if (!say.includes(X.aaOf(s.aa).name)) errs.push(`${pr.id} at ${fb}: the sentence does not name ${s.aa}`);
    if (/undefined|NaN/.test(say) || say.length > 250) errs.push(`${pr.id} at ${fb}: ${say}`);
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
