/* Validator for the Heart Loop Lab (humanphysiology/data/tools/heart-loop-lab.json and the model HphMath.heartLoopLab).
   It solves the beat a second way (its own closed form and its own numeric area), re-solves every kind of problem from the words
   of the problem, and checks the grader, the slips and this course's safety rules: every patient is invented, and nothing advises anyone.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-heart-loop-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 6967 + 29;
const near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
// no tool of this course tells a reader what to do about their own heart
const ADVICE = /you should (take|stop|see|drink)|talk to your doctor|your heart|your own heart|if you faint|take .* medicine/i;

/* the beat, written again: the filling curve inverted, then the end-systolic line and the load solved together */
export function solve(X, st) {
  const B = X.B, a = B.alpha * (st.stiff || 1), EDV = Math.pow(st.fill / a, 1 / B.beta), Ea = st.ea * (1 - st.leak);
  // Pes = Ea (EDV - V0) - (Ea/E) Pes, found here by bisection instead of by the model's algebra
  let lo = 0, hi = 400;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Ea * (EDV - B.V0 - m / st.E) > m) lo = m; else hi = m; }
  const Pes = (lo + hi) / 2, ESV = B.V0 + Pes / st.E;
  return { EDV, Pes, ESV, SV: EDV - ESV, fwd: (EDV - ESV) * (1 - st.leak), EF: (EDV - ESV) / EDV, EDP: a * Math.pow(EDV, B.beta) };
}

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const L = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const x of L) if (/undefined|NaN|Infinity|null|—|  |\.\./.test(x)) bad('a broken word: ' + x);
  if (POS_RE.test(L.join(' # '))) bad('names an option by its place');
  if (ADVICE.test(L.join(' '))) bad('gives advice: ' + (L.join(' ').match(ADVICE) || [])[0]);
  if (!/invented/.test(t)) bad('a person who is not said to be invented');
  const key = v => { if (!near(p.key, v, 0.012, 0.012)) bad(`key ${p.key}, solved ${v}`); if (!X.check(p, String(p.key)).ok) bad('refuses its own key'); if (X.check(p, String(p.key * 1.7 + 2.5)).ok) bad('accepts a wrong number'); if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded'); for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); };

  if (p.type === 'read') {
    const m = /right side at (\d+) mL/.exec(t); if (!m) return bad('does not read back');
    const EDV = +m[1], left = /left side at (\d+) mL/.exec(t), wide = /is (\d+) mL wide/.exec(t);
    const ESV = left ? +left[1] : EDV - +wide[1], SV = EDV - ESV;
    if (p.ask === 'esv' && left) bad('the question prints the answer');
    if (p.ask === 'sv') key(SV); else if (p.ask === 'ef') key(SV / EDV * 100); else if (p.ask === 'esv') key(ESV);
    else { const hr = +(/beats (\d+) times/.exec(t) || [])[1]; key(SV * hr / 1000); }
  } else if (p.type === 'corner') {
    // asked either way round: from the corner to the valve, or from the valve to the corner
    const want = p.rev ? (/mitral valve shut/.test(t) ? 'br' : /aortic valve open/.test(t) ? 'tr' : /aortic valve shut/.test(t) ? 'tl' : 'bl')
      : (/bottom right/.test(t) ? 'br' : /pressure stops climbing/.test(t) ? 'tr' : /top left/.test(t) ? 'tl' : 'bl');
    if (want !== p.answer) bad(`key ${p.answer}, the corner says ${want}`);
  } else if (p.type === 'phase') {
    const want = p.rev ? (/stretch of filling/.test(t) ? 'fill' : /isovolumetric contraction/.test(t) ? 'iso' : /stretch of ejection/.test(t) ? 'eject' : 'relax')
      : (/volume rises/.test(t) ? 'fill' : /pressure climbs steeply/.test(t) ? 'iso' : /volume falls/.test(t) ? 'eject' : 'relax');
    if (want !== p.answer) bad(`key ${p.answer}, the words say ${want}`);
  } else if (p.type === 'which') {
    const m = /Before: right side (\d+) mL, left side (\d+) mL, end-systolic pressure (\d+) mmHg\. After: (\d+) mL, (\d+) mL and (\d+) mmHg/.exec(t); if (!m) return bad('does not read back');
    const [E0, S0, P0, E1, S1, P1] = m.slice(1).map(Number);
    const want = E1 > E0 + 8 ? 'pre' : S1 < S0 - 6 ? 'cont' : 'after';
    if (want !== p.answer) bad(`key ${p.answer}, the numbers say ${want} (${E0}->${E1}, ${S0}->${S1}, ${P0}->${P1})`);
    if (E1 - S1 <= 0 || E0 - S0 <= 0) bad('a stroke volume that is not positive');
    if (p.answer === 'after' && !(S1 > S0 && P1 > P0)) bad('a heavier load that did not raise both');
  } else if (p.type === 'sv') {
    const E = +(/E = (\d+(?:\.\d+)?) mmHg per mL/.exec(t) || [])[1], V0 = +(/V₀ = (\d+) mL/.exec(t) || [])[1];
    if (p.ask === 'E') { const P = +(/at (\d+) mmHg/.exec(t) || [])[1], ESV = +(/with (\d+(?:\.\d+)?) mL left/.exec(t) || [])[1]; key(P / (ESV - V0)); }
    else { const EDV = +(/fills to (\d+) mL/.exec(t) || [])[1], P = +(/ends the beat at (\d+) mmHg/.exec(t) || [])[1]; key(p.ask === 'esv' ? V0 + P / E : EDV - V0 - P / E); }
  } else if (p.type === 'work') {
    const SV = +(/ejects (\d+) mL/.exec(t) || [])[1], P = +(/average pressure of (\d+) mmHg/.exec(t) || [])[1];
    key(p.ask === 'joule' ? SV * P * 0.000133 : p.ask === 'right' ? SV * P / 6 : SV * P);
  } else if (p.type === 'valve') {
    const want = p.rev ? (/leaking mitral/.test(t) ? 'mr' : /leaking aortic/.test(t) ? 'ar' : /narrowed aortic/.test(t) ? 'as' : 'ms')
      : (/right side of the loop is not upright/.test(t) ? 'mr' : /left side of the loop is not upright/.test(t) ? 'ar' : /tall and narrow/.test(t) ? 'as' : 'ms');
    if (want !== p.answer) bad(`key ${p.answer}, the picture says ${want}`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('heart-loop-lab');
  if (data.slug !== 'heart-loop-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the person is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the rest beat is the course's own worked problem
  const R = X.REST;
  for (const [k, v, tol] of [['EDV', 120, 0.6], ['ESV', 55, 0.6], ['SV', 65, 0.6], ['Pes', 90, 0.6], ['EDP', 8, 0.1]]) if (Math.abs(R[k] - v) > tol) errs.push(`the rest beat's ${k} is ${R[k].toFixed(1)}, not ${v}`);
  // every case: the model and this file's own solver agree, the loop closes, and the sentence reads the state
  for (const P of X.PRESETS) {
    const st = X.state(P.s), a = X.beat(st), b = solve(X, st);
    for (const k of ['EDV', 'ESV', 'SV', 'Pes', 'EDP']) if (!near(a[k], b[k], 0.004)) errs.push(`${P.id}: the model gives ${k} ${a[k].toFixed(2)}, solved ${b[k].toFixed(2)}`);
    const path = X.path(st, a), vs = path.map(q => q[0]), ps = path.map(q => q[1]);
    if (Math.min(...vs) < a.ESV - 0.01 || Math.max(...vs) > a.EDV + 0.01) errs.push(`${P.id}: the drawn loop leaves its two volumes`);
    // the drawn ejection arc may round a little above the peak it is aimed at
    if (Math.max(...ps) > a.peak * 1.06 || Math.min(...ps) < 0) errs.push(`${P.id}: the drawn loop leaves its pressures`);
    if (!(a.work > 500 && a.work < 20000)) errs.push(`${P.id}: stroke work ${a.work.toFixed(0)} mmHg·mL`);
    const say = X.says(st, a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 420) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(a.SV) + ' mL')) errs.push(`${P.id}: the sentence does not give the stroke volume of the state`);
    if (ADVICE.test(say)) errs.push(`${P.id}: the sentence gives advice`);
  }
  // each influence moves its own side of the loop, and only that side
  const base = X.beat(X.state());
  const more = X.beat(X.state({ fill: 16 })), load = X.beat(X.state({ ea: 2.3 })), str = X.beat(X.state({ E: 3.4 }));
  if (!(more.EDV > base.EDV + 8 && Math.abs(more.ESV - base.ESV) < 10)) errs.push('more filling should move the right side far and the left side little');
  if (!(load.ESV > base.ESV + 8 && Math.abs(load.EDV - base.EDV) < 0.5 && load.Pes > base.Pes + 10)) errs.push('a heavier load should move the left side right at a higher pressure, with the right side still');
  if (!(str.ESV < base.ESV - 8 && Math.abs(str.EDV - base.EDV) < 0.5 && str.SV > base.SV + 8)) errs.push('a stronger muscle should move the left side left and widen the loop');
  const leak = X.beat(X.state({ leak: 0.4, fill: 13 }));
  if (!(leak.SV > base.SV && leak.fwd < base.SV && leak.Pes < base.Pes)) errs.push('a leaking mitral valve should widen the loop, lower its top and send less forward');
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(X, p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
