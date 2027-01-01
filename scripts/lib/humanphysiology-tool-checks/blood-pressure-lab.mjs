/* Validator for the Blood Pressure Lab (humanphysiology/data/tools/blood-pressure-lab.json and the model HphMath.bloodPressureLab).
   It rebuilds the circulation with its own solver, re-solves every kind of problem from the words of the problem, and checks the grader,
   the slips and the safety rules of this tool: every person is invented, and nothing here advises anyone.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-blood-pressure-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const num = s => +String(s).replace(/,/g, ''), near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
// no tool of this course tells a reader what to do about their own pressure
const ADVICE = /you should (take|stop|see|drink)|talk to your doctor|your blood pressure|if you faint|take .* medicine/i;

/* the same circulation, written again: venous return against a Frank-Starling curve, solved by bisection */
export function circuit(B, st, x) {
  const dH = st.cut.heart ? 0 : x - B.x0, dV = st.cut.vessel ? 0 : x - B.x0;
  const tilt = st.push === 'tilt' ? st.v / 90 : 0, bled = st.push === 'bleed' ? st.v / 1000 : 0, drug = st.push === 'drug' ? 1 - st.v / 100 : 1;
  const HR = B.HR0 * (1 + B.gH * dH), TPR = B.TPR0 * (1 + B.gR * dV) * drug, Pmf = B.Pmf0 + (-B.pool * tilt - bled + B.gV * dV) / B.C;
  const co = Pra => HR * B.SVp * (1 + B.gC * dH) / 1000 * (1 - Math.exp(-(Pra + 1.2) / 1.9));
  let lo = -4, hi = Math.max(-3.9, Pmf); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (co(m) > (Pmf - m) / B.Rvr) hi = m; else lo = m; }
  const Pra = (lo + hi) / 2, CO = Math.max(0, (Pmf - Pra) / B.Rvr), MAP = CO * TPR + Pra;
  return { HR, TPR, Pmf, Pra, CO, SV: CO * 1000 / HR, MAP, Pc: MAP - B.neck * tilt / 2 };
}
export function settle(X, st, off) {
  const B = X.B; let x = B.x0, o = circuit(B, st, x);
  if (off) return o;
  for (let i = 0; i < 4000; i++) { o = circuit(B, st, x); const want = st.cut.sensor ? B.x0 : 1 / (1 + Math.exp((o.Pc - (B.Pset + (st.reset || 0))) / B.k)); x += (want - x) * 0.03; }
  return o;
}

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const L = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const x of L) if (/undefined|NaN|Infinity|null|—|  |\.\./.test(x)) bad('a broken word: ' + x);
  if (POS_RE.test(L.join(' # '))) bad('names an option by its place');
  if (ADVICE.test(L.join(' '))) bad('gives advice: ' + (L.join(' ').match(ADVICE) || [])[0]);
  if (!/invented|baroreceptor reflex resets/.test(t)) bad('a person who is not said to be invented');
  const key = v => { if (!near(p.key, v, 0.012, 0.012)) bad(`key ${p.key}, solved ${v}`); if (!X.check(p, String(p.key)).ok) bad('refuses its own key'); if (X.check(p, String(p.key * 1.6 + 1.5)).ok) bad('accepts a wrong number'); if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded'); for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); };

  if (p.type === 'map') {
    const HR = +(/beats (\d+) times/.exec(t) || [])[1], SV = +(/pumps (\d+) mL/.exec(t) || [])[1], co = +(/cardiac output of (\d+(?:\.\d+)?)/.exec(t) || [])[1], map = +(/pressure of (\d[\d,]*(?:\.\d+)?) mmHg/.exec(t) || [])[1], tpr = +(/resistance of (\d[\d,]*(?:\.\d+)?) mmHg per/.exec(t) || [])[1], pra = +(/atrial pressure is (\d+)/.exec(t) || /right atrial pressure of (\d+)/.exec(t) || [])[1];
    if (!isFinite(pra)) return bad('does not read back');
    if (p.ask === 'map') key(HR * SV / 1000 * tpr + pra); else if (p.ask === 'tpr') key((map - pra) / co); else key((map - pra) / tpr);
  } else if (p.type === 'fire') {
    const up = /narrows the arterioles|into a vein|head down|legs raised/.test(t), want = p.kind === 'brain' ? (up ? 'less' : 'more') : up ? 'more' : 'less';
    if (want !== p.answer) bad(`key ${p.answer}, solved ${want}`); if (up !== p.up) bad('the push goes the other way');
  } else if (p.type === 'which') {
    const m = /heart rate (\d+) a minute, stroke volume (\d+) mL, total resistance (\d+(?:\.\d+)?) .*? After: (\d+), (\d+) mL and (\d+(?:\.\d+)?)/.exec(t); if (!m) return bad('does not read back');
    const hr = +m[4] / +m[1], tp = +m[6] / +m[3], want = hr > 1.01 && tp > 1.01 ? 'both' : hr > 1.01 ? 'rate' : tp > 1.01 ? 'vessels' : 'none';
    if (want !== p.answer) bad(`key ${p.answer}, solved ${want}`); if (+m[5] >= +m[2]) bad('the stroke volume did not fall');
    const before = +m[1] * +m[2] / 1000 * +m[3], after = +m[4] * +m[5] / 1000 * +m[6]; if (after > before + 5 || after < before - 30) bad(`the pressure went from ${before.toFixed(0)} to ${after.toFixed(0)}`);
  } else if (p.type === 'gain') {
    const d = +(/by (\d+) mmHg (?:if|with)/.exec(t) || [])[1], g = +(/gain of (\d+(?:\.\d+)?)/.exec(t) || [])[1], left = +(/lowers (?:the pressure|mean pressure) by (\d+(?:\.\d+)?) mmHg/.exec(t) || [])[1];
    if (p.ask === 'gain') key((d - left) / left); else if (p.ask === 'left') key(d / (g + 1)); else key(left * (g + 1));
  } else if (p.type === 'cut') {
    const o = settle(X, X.state(p.st)), base = settle(X, X.state()), hr = /rate is (\d+)/.exec(t), tp = /resistance (\d+(?:\.\d+)?)\. What/.exec(t);
    if (!hr || !tp) return bad('does not read back');
    if (!near(+hr[1], Math.round(o.HR), 0, 0.51)) bad(`the rate in the words is ${hr[1]}, solved ${o.HR.toFixed(1)}`);
    if (!near(+tp[1], o.TPR, 0.004)) bad(`the resistance in the words is ${tp[1]}, solved ${o.TPR.toFixed(2)}`);
    const moved = { heart: Math.abs(o.HR - base.HR) > 1.5, vessel: Math.abs(o.TPR - base.TPR) > 0.4 };
    const want = !moved.heart && !moved.vessel ? 'sensor' : !moved.heart ? 'heart' : !moved.vessel ? 'vessel' : 'none';
    if (want !== p.answer) bad(`key ${p.answer}, the numbers say ${want}`);
  } else if (p.type === 'reset') {
    if (p.kind === 'where') key(X.B.Pset + p.up); else if (!['defend', 'tell', 'kidney'].includes(p.answer)) bad(`key ${p.answer}`);
  } else if (p.type === 'time') {
    if (p.kind === 'secs') { const t2 = +(/(\d+) seconds later/.exec(t) || [])[1]; const want = t2 <= 3 ? 'rate' : 'vessels'; if (want !== p.answer) bad(`key ${p.answer} at ${t2} s`); }
    else if (!['rate', 'resist', 'vagus'].includes(p.answer)) bad(`key ${p.answer}`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('blood-pressure-lab');
  if (data.slug !== 'blood-pressure-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the person is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // every preset: the model and this file's own solver agree, and the sentence reads the state
  for (const P of X.PRESETS) {
    const st = X.state(P.s), a = X.settle(st).o, b = settle(X, st);
    for (const k of ['MAP', 'HR', 'SV', 'TPR', 'CO']) if (!near(a[k], b[k], 0.004)) errs.push(`${P.id}: the model gives ${k} ${a[k].toFixed(2)}, solved ${b[k].toFixed(2)}`);
    const say = X.says(st, X.settle(st).s).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 420) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(a.MAP) + ' mmHg')) errs.push(`${P.id}: the sentence does not give the pressure of the state`);
  }
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(X, p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
