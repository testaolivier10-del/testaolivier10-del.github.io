/* Validator for developmentalpsychology/data/tools/positive-screen-lab.json (Positive Screen Lab), run by
   check-developmentalpsychology-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type, each
   solved again here from the numbers in its text or on the picture, with this file's own table of risks and its own counting. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}/;
// no word that judges a pregnancy, a child or a choice
export const JUDGE = /\b(abnormal|defects?|normal|bad news|good news|suffer\w*|tragic|unfortunately|terminat\w*|abort\w*|you should|must have|perfect|healthy baby)\b/i;
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const num = s => +String(s).replace(/,/g, '');
/* American Family Physician 2020 (trisomy 21); Snijders 1995 at 16 weeks (trisomy 18, 13); Gil 2017 (cell-free DNA) */
export const RISK = { t21: { 20: 1177, 25: 1040, 30: 700, 35: 296, 40: 86 }, t18: { 20: 3590, 25: 3179, 30: 2103, 35: 837, 40: 227 }, t13: { 20: 11042, 25: 9778, 30: 6470, 35: 2576, 40: 698 } };
const FIND = { t21: 99.7, t18: 97.9, t13: 99 }, OLDFP = { 20: 4.9, 25: 4.9, 30: 4.9, 35: 4.6, 40: 3.8 };
/* one town, counted group by group */
export function tally(N, one, find, flag) { const has = Math.round(N / one), not = N - has, tp = Math.round(has * find / 100 + 1e-9), fp = Math.round(not * flag / 100 + 1e-9); return { has, not, tp, fp, miss: has - tp, pos: tp + fp, neg: N - tp - fp, clear: not - fp }; }
export const real = (cond, age, old) => tally(100000, RISK[cond][age], old ? 81 : FIND[cond], old ? OLDFP[age] : 0.04);

export function recheck(p, w, errs) {
  const { model: X } = runtime('positive-screen-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const right = p.options ? [p.options.find(o => o.key === p.answer).t] : [], all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = all.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (all.some(t => t === undefined) || broken !== undefined) bad('a text is broken: ' + broken);
  for (const t of [p.text, ...p.solution, ...right]) if (JUDGE.test(t)) bad('a word that judges: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const same = (o, t) => { for (const k of ['has', 'not', 'tp', 'fp', 'miss', 'pos', 'neg', 'clear']) if (o[k] !== t[k]) bad(`${k} ${o[k]}, counted ${t[k]}`); };
  const typed = (key, t = 0.51) => {
    if (!near(p.key, key, t)) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(p.key), 'about ' + p.key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty box or a word is graded');
    for (const d of [2, -2]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'count' || p.type === 'share') { // everything from the words of the question
    const N = num(/(?:Take|take) ([\d,]+) pregnancies/.exec(p.text)[1]), one = num(/1 in ([\d,]+)/.exec(p.text)[1]), find = +/finds ([\d.]+)%/.exec(p.text)[1], flag = +/positive result in ([\d.]+)%/.exec(p.text)[1], t = tally(N, one, find, flag); same(p.o, t);
    if (!p.real && !/^An invented screen/.test(p.text)) bad('an invented screen that does not say so');
    if (p.real) { const old = /older/.test(p.text); same(p.o, real(p.st.cond, p.st.age, old)); if (one !== RISK[p.st.cond][p.st.age]) bad('risk'); }
    typed(p.type === 'share' ? 100 * t.tp / t.pos : { tp: t.tp, fp: t.fp, pos: t.pos, miss: t.miss }[p.ask], 1e-6);
  } else if (p.type === 'term') {
    same(p.o, real(p.st.cond, p.st.age, p.st.test === 'old')); const q = p.text;
    const m = /^Of ([\d,]+) (.*?), ([\d,]+) (.*)\. Which/.exec(q), key = m ? (/positive results/.test(m[2]) ? 'ppv' : /negative results/.test(m[2]) ? 'npv' : /with trisomy/.test(m[2]) ? 'det' : /without/.test(m[2]) ? 'fpr' : 'prev') : /has a positive result/.test(q) ? 'ppv' : /has a negative result/.test(q) ? 'npv' : /Before any test/.test(q) ? 'prev' : /false alarm/.test(q) ? 'fpr' : 'det'; if (p.answer !== key) bad(`key ${p.answer}, read ${key}`);
    if (m) { const c = [num(m[1]), num(m[3])], t = p.o, want = { ppv: [t.pos, t.tp], npv: [t.neg, t.clear], det: [t.has, t.tp], fpr: [t.not, t.fp], prev: [100000, t.has] }[key]; if (c[0] !== want[0] || c[1] !== want[1]) bad('the counts in the text'); }
  } else if (p.type === 'group') {
    const a = p.a.tp / p.a.pos, b = p.b.tp / p.b.pos, key = p.way === 'size' ? 'same' : a > b ? 'a' : 'b'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`); if (p.way !== 'size' && Math.abs(a - b) < 0.05) bad('too close to call'); if (p.way === 'size' && Math.abs(a - b) > 0.06) bad('rounding pulls the equal shares apart');
    for (const o of [p.a, p.b]) if (o.tp + o.miss !== o.has || o.fp + o.clear !== o.not || o.has + o.not !== o.N) bad('counts');
  } else if (p.type === 'neg') {
    if (p.o) same(p.o, real(p.st.cond, p.st.age, p.st.test === 'old')); if (p.id === 'miss') typed(p.o.has - Math.round(p.o.has * 0.81)); if (p.id === 'mean' && !/not ruled out/.test(right[0])) bad('a negative screen is not certainty');
  } else if (p.type === 'next') {
    if (p.id === 'week') { const k = p.week >= 10 && p.week <= 13 ? 'cvs' : p.week >= 15 ? 'amnio' : 'wait'; if (k !== p.answer) bad(`week ${p.week}: ${p.answer}`); }
    if (p.id === 'loss') { const n = num(/Out of ([\d,]+)/.exec(p.text)[1]), per = num(/1 in ([\d,]+)/.exec(p.text)[1]); if (per !== (/CVS/.test(p.text) ? 455 : 900)) bad('risk of loss'); typed(n / per); }
    if (p.id === 'say') { const t = real(p.st.cond, p.st.age); if (!right[0].includes(Math.round(100 * t.tp / t.pos) + ' of 100')) bad('the counselor’s number'); if (/\b(should|would|have the|do not)\b/i.test(right[0])) bad('the counselor steers'); }
  } else if (p.type === 'make') {
    const ok = a => X.check(p, a).ok; if (!ok(p.way) || ok(p.start)) bad('the start or the answer'); for (let a = 20; a <= 40; a++) { const o = X.town({ cond: p.cond, age: a, test: 'cf' }), hit = Math.abs(Math.round(100 * o.tp / o.pos) - p.goal) <= 2; if (ok(a) !== hit) bad(`age ${a}`); if (hit !== p.ok.includes(a)) bad('the list of ages'); if (!hit && !X.check(p, a).why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('positive-screen-lab');
  if (data.slug !== 'positive-screen-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) { if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`); else if (JUDGE.test(data[k].replace('what anyone should choose', ''))) errs.push(`"${k}" judges`); }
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
