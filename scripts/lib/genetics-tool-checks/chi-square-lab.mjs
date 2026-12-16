/* Validator for genetics/data/tools/chi-square-lab.json (Chi-Square Lab), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type and 300 whole tests.
   Every number is worked out again here from the counts with separate code: the upper tail of chi-square comes from
   its closed forms (df 1: the normal tail; df 2 and 3: exact), not from the page's GenCalc. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null\b/;
const add = l => l.reduce((a, b) => a + b, 0);

/* Two sided normal tail by Simpson's rule on the density: good to 1e-9 where the tool needs it. */
function normalTail(z) { // P(|Z| >= z)
  const n = 4000, h = z / n, f = t => Math.exp(-t * t / 2);
  let s = f(0) + f(z);
  for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2);
  return 1 - 2 * (s * h / 3) / Math.sqrt(2 * Math.PI);
}
export function tail(x, df) {
  if (df === 1) return normalTail(Math.sqrt(x));
  if (df === 2) return Math.exp(-x / 2);
  if (df === 3) return normalTail(Math.sqrt(x)) + Math.sqrt(2 * x / Math.PI) * Math.exp(-x / 2);
  throw new Error('df');
}
export const CRIT = { 1: 3.841, 2: 5.991, 3: 7.815 };

export function recheck(q, w, errs) {
  const { model: X } = runtime('chi-square-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  if (BAD.test([q.text, q.todo, ...q.hints, ...q.solution, ...(q.options || []).flatMap(o => [o.t, o.ok ? '' : o.why])].join(' '))) bad('a text prints NaN, undefined or null');
  if (!SKILLS.has(q.practice)) bad(`practice ${q.practice}`);
  if (/\baccept\b|\bprove/i.test(q.solution.join(' ').replace(/not proven|never proves/g, ''))) bad('a solution says accept or prove');
  if (q.type === 'pile') {
    const n = add(q.trays), right = add(q.trays.slice(q.wall));
    if (n !== q.n || q.vals.length !== n || q.vals.filter(v => v >= q.chi - 1e-9).length !== right) bad('the trays do not hold the ears');
    if (Math.abs(q.key[0] - right / n) > 1e-12) bad('key');
    if (!X.grade(q, [right / n]).ok || !X.grade(q, [Math.round(right / n * 100) / 100]).ok) bad('its key is graded wrong');
    for (let k = 0; k <= n; k++) if (Math.abs(k / n - right / n) > 0.0052) { const g = X.grade(q, [k / n]); if (g.ok || !g.why.length) return bad(`${k}/${n} is graded right, or without a reason`); }
    return;
  }
  const T = add(q.hyp), N = add(q.obs), e = q.hyp.map(x => N * x / T), t = q.obs.map((o, i) => (o - e[i]) ** 2 / e[i]), chi = add(t), df = q.hyp.length - 1;
  if (N !== q.N || q.list.length !== N || q.list.some(x => x < 0 || x > df) || q.obs.some((o, i) => o !== q.list.filter(x => x === i).length)) bad('the counts are not the kernels');
  if (e.some(x => x < 5)) bad('an expected count is below 5');
  if (Math.abs(chi - q.chi) > 1e-9 || q.df !== df || q.crit !== CRIT[df]) bad('chi-square, df or the critical value is off');
  if (Math.abs(tail(chi, df) - q.p) > 1e-6) bad(`p ${q.p}, want ${tail(chi, df)}`);
  if (q.reject !== chi > CRIT[df] || (q.p < 0.05) !== q.reject) bad('the decision and p disagree');
  if (q.options) {
    if (q.options.filter(o => o.ok).length !== 1) bad('not exactly one right option');
    if (new Set(q.options.map(o => o.t)).size !== q.options.length) bad('two options read the same');
    for (const o of q.options) { const g = X.grade(q, o.id); if (g.ok !== o.ok || (!o.ok && !g.why[0])) bad(`option ${o.id}`); }
    const right = q.options.find(o => o.ok);
    if (q.type === 'decision' && right.id !== (chi > CRIT[df] ? 'reject' : 'fail')) bad('the wrong decision is marked right');
    if (q.type === 'meaning' && right.id !== 'right') bad('the wrong meaning is marked right');
    if (q.type === 'meaning') { const m = / (?:about )?(\d+) in (100|1,000) ears/.exec(right.t); if (!m || Math.abs(+m[1] / +m[2].replace(',', '') - q.p) > 0.5001 / +m[2].replace(',', '')) bad(`"${right.t}" does not say p = ${q.p}`); }
  } else {
    const key = q.type === 'expected' ? e : q.type === 'terms' ? t : [df], rnd = q.type === 'expected' ? x => Math.round(x * 10) / 10 : x => Math.round(x * 100) / 100;
    if (key.some((x, i) => Math.abs(x - q.key[i]) > 1e-9)) bad('key');
    if (!X.grade(q, key).ok || !X.grade(q, key.map(rnd)).ok) bad('its key, or the key rounded, is graded wrong');
    // the known slips are graded wrong, each with a reason
    const slips = q.type === 'expected' ? [q.obs, q.hyp.map(x => 100 * x / T), q.hyp.map(x => x / T)] : q.type === 'terms' ? [q.obs.map((o, i) => o - e[i]), q.obs.map((o, i) => (o - e[i]) ** 2), q.obs.map((o, i) => (o - e[i]) ** 2 / o)] : [[N - 1], [N], [df + 1], [0]];
    const close = (a, b) => a.every((x, i) => Math.abs(x - b[i]) <= (q.type === 'expected' ? 0.051 : Math.max(0.0075, 0.004 * b[i])));
    for (const s of slips) if (!close(s, key)) { const g = X.grade(q, s); if (g.ok || !g.why.length) bad(`the slip ${s} is graded right, or without a reason`); }
    if (!X.grade(q, key.map(() => null)).blank) bad('an empty answer is not blank');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('chi-square-lab');
  if (data.slug !== 'chi-square-lab') errs.push(`slug "${data.slug}" must be "chi-square-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
  for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const q = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
    if (q.type !== t.value) errs.push(`${w}: got ${q.type}`);
    if (!topicOk(q.topic, map)) errs.push(`${w}: unknown topic ${q.topic}`);
    recheck(q, w, errs);
    if (errs.length > before) break;
  }
  for (let i = 1; i <= SEEDS; i++) {
    const l = X.steps(seedOf(i)), before = errs.length;
    if (l.map(q => q.type).join() !== 'expected,terms,df,decision,meaning' || new Set(l.map(q => q.obs.join())).size !== 1) errs.push(`whole test ${seedOf(i)}: not five questions on one ear`);
    for (const q of l) recheck(q, `whole test ${seedOf(i)}, ${q.type}`, errs);
    if (errs.length > before) break;
  }
  return errs;
}
