/* Validator for the Filtration Lab (humanphysiology/data/tools/filtration-lab.json and the model HphMath.filtrationLab).
   It solves the glomerulus a second way (its own march along the capillary and its own search for the pressure inside),
   checks the course's own rest numbers and the direction of every row of the notes' table, re-solves every kind of problem from
   the words of the problem, and checks the grader, the slips and this course's safety rules: the kidney is invented, and nothing
   here advises anyone. Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-filtration-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 8089 + 23;
const near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
// no tool of this course tells a reader what to do about their own kidneys
const ADVICE = /you should (take|stop|see|drink)|talk to your doctor|your kidneys|your blood pressure|take .* medicine/i;

/* the same glomerulus, written again: a finer march along the capillary and a different search for the pressure inside */
export function solveAgain(X, st, ra) {
  const B = X.B, Re = B.Re0 / Math.pow(st.re, 4), Ra = B.Ra0 / Math.pow(ra == null ? st.ra : ra, 4), N = 240;
  const run = Pg => {
    const RPF = (st.Pa - Pg) / Ra;
    if (!(RPF > 0)) return { RPF: 0, GFR: 0, mean: 0 };
    let filt = 0, sum = 0;
    for (let i = 0; i < N; i++) { const C = st.C * RPF / Math.max(1e-6, RPF - filt), net = Pg - st.Pbs - X.oncotic(C); sum += net; filt += Math.max(0, B.Kf / N * net); }
    return { RPF, GFR: filt, mean: sum / N };
  };
  let lo = B.Pv, hi = st.Pa, Pg = 0, o = null;
  for (let i = 0; i < 90; i++) { Pg = (lo + hi) / 2; o = run(Pg); if ((Pg - B.Pv) / Re > o.RPF - o.GFR) hi = Pg; else lo = Pg; }
  Pg = (lo + hi) / 2; o = run(Pg);
  return { Pg, RPF: o.RPF, GFR: o.GFR, net: o.mean, FF: o.RPF > 0 ? o.GFR / o.RPF : 0 };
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
  const key = v => { if (!near(p.key, v, 0.012, 0.02)) bad(`key ${p.key}, solved ${v}`); if (!X.check(p, String(p.key)).ok) bad('refuses its own key'); if (X.check(p, String(p.key * 1.9 + 7)).ok) bad('accepts a wrong number'); if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded'); for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); };

  if (p.type === 'net') {
    const Pg = +(/(?:capillary|pressure in the capillary) (?:pressure of )?(\d+) mmHg/.exec(t) || /is (\d+) mmHg/.exec(t) || [])[1];
    const Pbs = +(/capsule (?:pressure of |pushes back with )(\d+)/.exec(t) || [])[1], pi = +(/(?:pull from the proteins of |proteins pull with )(\d+)/.exec(t) || [])[1];
    if (!isFinite(Pg) || !isFinite(Pbs) || !isFinite(pi)) return bad('does not read back');
    const net = Pg - Pbs - pi;
    if (p.ask === 'net') key(net); else if (p.ask === 'gfr') key(+(/coefficient of (\d+(?:\.\d+)?)/.exec(t) || [])[1] * net); else key(+(/filters ([\d,]+) mL/.exec(t) || [])[1].replace(/,/g, '') / net);
  } else if (p.type === 'tap') {
    const m = /from ([\d,]+) to ([\d,]+) mL\/min and the filtrate from ([\d,]+) to ([\d,]+)/.exec(t); if (!m) return bad('does not read back');
    const [f0, f1, g0, g1] = m.slice(1).map(x => +x.replace(/,/g, ''));
    const want = f1 > f0 ? (g1 > g0 ? 'affUp' : 'effUp') : (g1 > g0 ? 'effDown' : 'affDown');
    if (want !== p.answer) bad(`key ${p.answer}, the numbers say ${want}`);
    const o = solveAgain(X, X.state({ ra: p.st.ra, re: p.st.re }));
    if (!near(o.RPF, f1, 0.02, 1) || !near(o.GFR, g1, 0.02, 1)) bad(`the numbers in the words (${f1}, ${g1}) are not this setting's (${o.RPF.toFixed(0)}, ${o.GFR.toFixed(0)})`);
  } else if (p.type === 'ff') {
    if (p.ask === 'ff') key(+(/filters ([\d,]+) mL/.exec(t) || [])[1].replace(/,/g, '') / +(/plasma flow of ([\d,]+)/.exec(t) || [])[1].replace(/,/g, '') * 100);
    else if (p.ask === 'rpf') key(+(/filters ([\d,]+) mL/.exec(t) || [])[1].replace(/,/g, '') / (+(/that is ([\d.]+)%/.exec(t) || [])[1] / 100));
    else key(+(/plasma flow of ([\d,]+)/.exec(t) || [])[1].replace(/,/g, '') * (+(/filters ([\d.]+)% of it/.exec(t) || [])[1] / 100));
  } else if (p.type === 'load') {
    const GFR = +(/GFR of (\d+) mL\/min/.exec(t) || [])[1], P = +(/plasma is ([\d.]+)/.exec(t) || [])[1];
    key(p.ask === 'min' ? GFR / 1000 * P : GFR / 1000 * P * 1440);
  } else if (p.type === 'table') {
    const aff = /afferent/.test(t), narrow = /narrows/.test(t);
    const q = /plasma flow/.test(t) ? 'flow' : /pressure in the glomerulus/.test(t) ? 'press' : /the GFR/.test(t) ? 'gfr' : 'ff';
    const want = q === 'flow' ? (narrow ? 'down' : 'up') : q === 'press' ? (aff === narrow ? 'down' : 'up') : q === 'gfr' ? (aff === narrow ? 'down' : 'up') : aff ? 'same' : (narrow ? 'up' : 'down');
    if (want !== p.answer) bad(`key ${p.answer}, the row says ${want} (${aff ? 'afferent' : 'efferent'}, ${narrow ? 'narrows' : 'widens'}, ${q})`);
    if (aff && q === 'ff') bad('the fraction is not asked of the afferent tap: the model and the notes disagree there');
  } else if (p.type === 'change') {
    const Pg = +(/pressure of (\d+) mmHg/.exec(t) || [])[1], Pbs = +(/capsule pressure of (\d+)/.exec(t) || [])[1], pi = +(/pull of (\d+) mmHg/.exec(t) || [])[1];
    const GFR = +(/GFR of (\d+) mL/.exec(t) || [])[1], d = +(/by (\d+) mmHg/.exec(t) || [])[1], up = /rises by/.test(t);
    const net = Pg - Pbs - pi; key(GFR / net * (net + (up ? d : -d)));
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('filtration-lab');
  if (data.slug !== 'filtration-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the kidney is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the course's own rest numbers
  const R = X.REST;
  for (const [k, v, tol] of [['Pg', 55, 0.5], ['RPF', 600, 4], ['GFR', 120, 2]]) if (Math.abs(R[k] - v) > tol) errs.push(`at rest ${k} is ${R[k].toFixed(1)}, not ${v}`);
  if (Math.abs(R.FF - 0.2) > 0.01) errs.push(`the filtration fraction at rest is ${(R.FF * 100).toFixed(1)}%, not 20%`);
  if (Math.abs(X.oncotic(7) - 25.6) > 0.3) errs.push(`the proteins of plasma pull with ${X.oncotic(7).toFixed(1)}, not about 25 mmHg`);
  // the model and this file's own solver agree at every case
  for (const P of X.PRESETS) {
    const st = X.state(P.s), a = X.solve(st), b = solveAgain(X, st, a.ra);
    for (const k of ['Pg', 'RPF', 'GFR']) if (!near(a[k], b[k], 0.02, 0.6)) errs.push(`${P.id}: the model gives ${k} ${a[k].toFixed(2)}, solved ${b[k].toFixed(2)}`);
    const say = X.says(st, a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 460) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(a.RPF) + ' mL')) errs.push(`${P.id}: the sentence does not give the plasma flow of the state`);
    if (ADVICE.test(say)) errs.push(`${P.id}: the sentence gives advice`);
  }
  // the notes' table, row by row
  const base = X.REST, aff = X.solve(X.state({ ra: 0.92 })), affUp = X.solve(X.state({ ra: 1.08 })), eff = X.solve(X.state({ re: 0.9 })), effUp = X.solve(X.state({ re: 1.1 }));
  if (!(aff.RPF < base.RPF && aff.Pg < base.Pg && aff.GFR < base.GFR)) errs.push('a narrower afferent arteriole should lower the flow, the pressure and the filtrate');
  if (!(affUp.RPF > base.RPF && affUp.Pg > base.Pg && affUp.GFR > base.GFR)) errs.push('a wider afferent arteriole should raise all three');
  if (!(eff.RPF < base.RPF && eff.Pg > base.Pg && eff.GFR > base.GFR && eff.FF > base.FF)) errs.push('a narrower efferent arteriole should lower the flow and raise the pressure, the filtrate and the fraction');
  if (!(effUp.RPF > base.RPF && effUp.Pg < base.Pg && effUp.GFR < base.GFR && effUp.FF < base.FF)) errs.push('a wider efferent arteriole should raise the flow and lower the rest');
  // squeezed hard, the efferent tap turns against itself
  const peak = X.solve(X.state({ re: 0.85 })), hard = X.solve(X.state({ re: 0.7 }));
  if (!(peak.GFR > base.GFR && hard.GFR < peak.GFR)) errs.push(`the efferent tap should rise to a peak and then fall (${base.GFR.toFixed(0)}, ${peak.GFR.toFixed(0)}, ${hard.GFR.toFixed(0)})`);
  // autoregulation holds the filtrate from 80 to 180 mmHg, and not below
  for (const Pa of [80, 100, 140, 180]) { const o = X.solve(X.state({ Pa, autoreg: true })); if (Math.abs(o.GFR - 120) > 6) errs.push(`autoregulation at ${Pa} mmHg gives ${o.GFR.toFixed(0)} mL/min`); }
  if (!(X.solve(X.state({ Pa: 60, autoreg: true })).GFR < 110)) errs.push('below about 80 mmHg the filtrate should fall even with autoregulation on');
  for (const Pa of [80, 140]) { const o = X.solve(X.state({ Pa })); if (Math.abs(o.GFR - 120) < 20) errs.push(`with autoregulation off, ${Pa} mmHg should move the filtrate a long way`); }
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(X, p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
