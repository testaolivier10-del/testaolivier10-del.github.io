/* Validator for the Loop of Henle Lab (humanphysiology/data/tools/loop-of-henle-lab.json and the model HphMath.loopOfHenleLab).
   It runs the two moves again in this file, checks the course's own figures (a step of 200, 300 coming in, about 1200 at the tip,
   about 100 leaving the loop, 50 to 1200 in the urine), re-solves every kind of problem from the words of the problem, and checks
   the grader, the slips and this course's safety rules: the kidney is invented, and nothing here advises anyone.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-loop-of-henle-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7349 + 17;
const near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
// no tool of this course tells a reader what to do about their own kidneys
const ADVICE = /you should (take|stop|see|drink)|talk to your doctor|your kidneys|drink more water|take .* medicine/i;

/* the two moves, written again */
export function roundAgain(X, st) {
  const B = X.B, n = st.n, I = st.I.slice(), A = st.A.slice(), D = st.D.slice();
  if (st.leaky) for (let i = 0; i < n; i++) { const avg = (A[i] + I[i]) / 2; I[i] = avg; A[i] = avg; D[i] = avg; }
  else {
    if (st.pumps) for (let i = 0; i < n; i++) { const avg = (A[i] + I[i]) / 2; I[i] = avg + B.step / 2; A[i] = avg - B.step / 2; }
    for (let i = 0; i < n; i++) D[i] = I[i];
  }
  const out = A[0];
  for (let i = 0; i < n - 1; i++) A[i] = A[i + 1];
  A[n - 1] = D[n - 1];
  for (let i = n - 1; i > 0; i--) D[i] = D[i - 1];
  D[0] = B.plasma;
  for (let i = 0; i < n; i++) I[i] = I[i] - X.wash(st, i) * (I[i] - B.plasma);
  return { I, A, D, out };
}
export function runAgain(X, o, rounds) {
  let st = X.state(o);
  for (let r = 0; r < rounds; r++) { const q = roundAgain(X, st); st = X.state({ len: st.len, pumps: st.pumps, fast: st.fast, adh: st.adh, leaky: st.leaky, I: q.I, A: q.A, D: q.D, rounds: r + 1, phase: 'flow', left: q.out }); }
  return st;
}

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const L = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const x of L) if (/undefined|NaN|Infinity|null|—|  |\.\./.test(x)) bad('a broken word: ' + x);
  if (POS_RE.test(L.join(' # '))) bad('names an option by its place');
  if (ADVICE.test(L.join(' '))) bad('gives advice: ' + (L.join(' ').match(ADVICE) || [])[0]);
  if (!/invented/.test(t)) bad('a kidney that is not said to be invented');
  const key = v => { if (!near(p.key, v, 0.012, 0.6)) bad(`key ${p.key}, solved ${v}`); if (!X.check(p, String(Math.round(p.key))).ok) bad('refuses its own key'); if (X.check(p, String(p.key * 1.8 + 60)).ok) bad('accepts a wrong number'); if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded'); for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); };

  if (p.type === 'next') {
    const m = /rising limb holds ([\d,]+) mOsm\/L and the tissue beside it ([\d,]+)/.exec(t); if (!m) return bad('does not read back');
    const A = +m[1].replace(/,/g, ''), I = +m[2].replace(/,/g, ''), avg = (A + I) / 2;
    key(p.ask === 'tissue' ? avg + X.B.step / 2 : p.ask === 'limb' ? avg - X.B.step / 2 : avg);
  } else if (p.type === 'leaves') {
    const want = /the falling limb/.test(t) ? 'water' : /the rising limb/.test(t) ? 'salt' : /collecting duct/.test(t) ? 'water' : 'both';
    if (want !== p.answer) bad(`key ${p.answer}, the wall says ${want}`);
  } else if (p.type === 'after') {
    const m = /with (\d+) levels/.exec(t), r = /let flow (\d+) times/.exec(t); if (!m || !r) return bad('does not read back');
    if (+m[1] !== X.B.LEN[p.len]) bad('the number of levels in the words is not this loop’s');
    const st = runAgain(X, { len: p.len }, +r[1]);
    key(p.ask === 'tip' ? X.tip(st) : X.tip(st) - st.I[0]);
    if (Math.abs(X.tip(X.after(X.state({ len: p.len }), +r[1])) - X.tip(st)) > 0.5) bad('the model and this file disagree on the rounds');
  } else if (p.type === 'flat') {
    const want = /pumps of the rising limb are blocked/.test(t) ? 'pump' : /blood runs through the medulla much faster/.test(t) ? 'fast' : /only short loops/.test(t) ? 'short' : 'leak';
    if (want !== p.answer) bad(`key ${p.answer}, the change says ${want}`);
  } else if (p.type === 'urine') {
    const tip = +(/tip is ([\d,]+) mOsm/.exec(t) || [])[1].replace(/,/g, ''), out = +(/leaving the loop is ([\d,]+)/.exec(t) || [])[1].replace(/,/g, '');
    const n = +(/flowed (\d+) times/.exec(t) || [])[1], own = runAgain(X, { len: p.len, adh: p.adh }, n);
    if (Math.abs(X.tip(own) - tip) > 1) bad(`the tip in the words is ${tip}, solved ${X.tip(own).toFixed(0)}`);
    const adh = /ADH is high/.test(t);
    if (adh !== !!p.adh) bad('the words and the state disagree about ADH');
    key(adh ? Math.max(out, tip) : Math.max(X.B.minUrine, out - 50));
  } else if (p.type === 'dilute') {
    const want = /most dilute/.test(t) ? 'end' : 'bend';
    if (want !== p.answer) bad(`key ${p.answer}, the question asks for ${want}`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('loop-of-henle-lab');
  if (data.slug !== 'loop-of-henle-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the kidney is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the course's own figures, from the usual loop left running
  const end = X.steady(X.state(), 600);
  if (Math.abs(X.tip(end) - 1200) > 40) errs.push(`the usual loop settles at ${X.tip(end).toFixed(0)} at the tip, not near 1200`);
  if (Math.abs(end.I[0] - 300) > 40) errs.push(`the cortex settles at ${end.I[0].toFixed(0)}, not near 300`);
  if (Math.abs(X.out(end) - 100) > 25) errs.push(`the fluid leaving the loop is ${X.out(end).toFixed(0)}, not near 100`);
  if (Math.abs(X.urine(end) - X.tip(end)) > 1) errs.push('with ADH the urine should end at the tissue of the tip');
  const noadh = X.steady(X.state({ adh: false }), 600);
  if (!(X.urine(noadh) >= 50 && X.urine(noadh) < 120)) errs.push(`without ADH the urine is ${X.urine(noadh).toFixed(0)}, outside the notes' 50 to about 100`);
  // every case: the model and this file's own moves agree, and the sentence reads the state
  for (const P of X.PRESETS) {
    const a = X.after(X.state(P.s), 25), b = runAgain(X, P.s, 25);
    for (let i = 0; i < a.n; i++) for (const k of ['I', 'A', 'D']) if (!near(a[k][i], b[k][i], 0.002, 0.02)) errs.push(`${P.id}: level ${i + 1} ${k}: the model gives ${a[k][i].toFixed(2)}, solved ${b[k][i].toFixed(2)}`);
    const say = X.says(a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 460) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(X.tip(a)))) errs.push(`${P.id}: the sentence does not give the tissue at the tip`);
    if (ADVICE.test(say)) errs.push(`${P.id}: the sentence gives advice`);
  }
  // what each change does to the gradient
  const usual = X.tip(X.steady(X.state(), 600));
  if (!(X.tip(X.steady(X.state({ len: 'short' }), 600)) < usual - 200)) errs.push('a short loop should reach much less far');
  if (!(X.tip(X.steady(X.state({ len: 'long' }), 600)) > usual + 150)) errs.push('a long loop should reach further');
  if (!(X.tip(X.steady(X.state({ fast: true }), 600)) < usual - 300)) errs.push('fast blood should wash the gradient down');
  if (Math.abs(X.tip(X.steady(X.state({ pumps: false }), 600)) - 300) > 1) errs.push('with the pumps blocked everything should come back to plasma');
  if (Math.abs(X.tip(X.steady(X.state({ leaky: true }), 600)) - 300) > 1) errs.push('with water let through the rising limb there should be no gradient');
  // the notes' own worked step: a level at 400 and 400 goes to 500 in the tissue and 300 in the limb
  const one = X.state(); one.A = one.A.map(() => 400); one.I = one.I.map(() => 400); X.pump(one);
  if (Math.abs(one.I[0] - 500) > 1e-9 || Math.abs(one.A[0] - 300) > 1e-9) errs.push(`the notes' worked step gives ${one.I[0]} and ${one.A[0]}, not 500 and 300`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(X, p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
