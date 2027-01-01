/* Validator for the Lung Matching Lab (humanphysiology/data/tools/lung-matching-lab.json and the model HphMath.lungMatchingLab).
   It solves each half of the lung a second way, mixes the two streams itself, re-solves every kind of problem from the words, and checks
   the grader, the slips and the safety rules of this tool: every person is invented, and nothing here advises anyone.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-lung-matching-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 41;
const near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
const ADVICE = /you should (take|stop|see|breathe)|talk to your doctor|your lungs|if you cannot breathe|take .* medicine|seek (medical|care)/i;

/* the same physiology, written again: the standard curve, the content equation and the ventilation-perfusion relation */
export const sat = p => 1 / (23400 / (Math.max(0.1, p) ** 3 + 150 * Math.max(0.1, p)) + 1);
export const content = (p, Hb = 15) => 1.34 * Hb * sat(p) + 0.003 * p;
export function alveolar(r, PI = 0.21 * (760 - 47), Cv = 1.34 * 15 * 0.75 + 0.003 * 40) {
  if (!(r > 0)) return { PO2: 40, C: Cv };
  let lo = 0.5, hi = PI;
  for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; if (r * (PI - m) - 8.63 * (content(m) - Cv) > 0) lo = m; else hi = m; }
  const P = (lo + hi) / 2; return { PO2: P, C: content(P) };
}
export function fromContent(C, Hb = 15) { let lo = 0.1, hi = 760; for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; if (content(m, Hb) < C) lo = m; else hi = m; } return (lo + hi) / 2; }

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const L = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const x of L) if (/undefined|NaN|Infinity|null|—|  |\.\./.test(x)) bad('a broken word: ' + x);
  if (POS_RE.test(L.join(' # '))) bad('names an option by its place');
  if (ADVICE.test(L.join(' '))) bad('gives advice: ' + (L.join(' ').match(ADVICE) || [])[0]);
  if (!/invented/.test(t)) bad('a person who is not said to be invented');
  const key = v => {
    if (!near(p.key, v, 0.012, 0.012)) bad(`key ${p.key}, solved ${v}`);
    if (!X.check(p, String(p.key)).ok) bad('refuses its own key');
    if (X.check(p, String(p.key * 1.8 + 3)).ok) bad('accepts a wrong number');
    if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded');
    for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`);
  };

  if (p.type === 'content') {
    const Hb = +(/hemoglobin of (\d+(?:\.\d+)?)/.exec(t) || [])[1], P = +(/PO₂ of (\d+)/.exec(t) || [])[1];
    if (p.ask === 'c') { const S = +(/saturation of (\d+)%/.exec(t) || [])[1]; key(1.34 * Hb * S / 100 + 0.003 * P); }
    else { const C = +(/carries (\d+(?:\.\d+)?) mL/.exec(t) || [])[1]; key((C - 0.003 * P) / (1.34 * Hb) * 100); }
  } else if (p.type === 'mix') {
    const m = /(\d+)% of the blood passes well aired alveoli and leaves with (\d+(?:\.\d+)?) mL of oxygen per dL\. The other (\d+)% passes poorly aired alveoli and leaves with (\d+(?:\.\d+)?)/.exec(t);
    if (!m) return bad('does not read back');
    if (+m[1] + +m[3] !== 100) bad('the two shares do not make 100%');
    if (+m[4] >= +m[2]) bad('the poorly aired half is not poorer');
    key(+m[1] / 100 * +m[2] + +m[3] / 100 * +m[4]);
  } else if (p.type === 'sat') {
    const m = /hemoglobin of (\d+) g\/dL\. (\d+)% of the blood leaves well aired alveoli (\d+)% saturated and the rest leaves poorly aired alveoli (\d+)% saturated/.exec(t);
    if (!m) return bad('does not read back');
    key(+m[2] / 100 * +m[3] + (1 - +m[2] / 100) * +m[4]);
  } else if (p.type === 'shunt') {
    const Cc = +(/capillaries is (\d+(?:\.\d+)?) mL\/dL/.exec(t) || [])[1], Cv = +(/mixed venous content is (\d+(?:\.\d+)?)/.exec(t) || [])[1];
    if (p.ask === 'f') { const Ca = +(/arterial content is (\d+(?:\.\d+)?)/.exec(t) || [])[1]; key((Cc - Ca) / (Cc - Cv) * 100); }
    else { const f = +(/(\d+)% of the blood never meets air/.exec(t) || [])[1] / 100; key(Cc - f * (Cc - Cv)); }
  } else if (p.type === 'o2help') {
    const want = /no air at all/.test(t) ? 'little' : /A\u2013a difference is normal|A–a difference is normal/.test(t) ? 'co2' : 'lots';
    if (want !== p.answer) bad(`key ${p.answer}, the words say ${want}`);
  } else if (p.type === 'vq') {
    const P = +(/PO₂ of (\d+(?:\.\d+)?)/.exec(t) || [])[1], PC = +(/PCO₂ of (\d+(?:\.\d+)?)/.exec(t) || [])[1];
    if (!isFinite(P) || !isFinite(PC)) return bad('does not read back');
    const a = alveolar(p.r);
    if (!near(P, a.PO2, 0, 0.06)) bad(`the words give an alveolar PO2 of ${P}, solved ${a.PO2.toFixed(2)} at V/Q ${p.r}`);
    const want = p.r > 0.84 ? 'high' : 'low';
    if (want !== p.answer) bad(`key ${p.answer} at V/Q ${p.r}`);
    if (want === 'high' && (P < 110 || PC > 34)) bad(`a high V/Q with gases ${P} and ${PC}`);
    if (want === 'low' && (P > 78 || PC < 42)) bad(`a low V/Q with gases ${P} and ${PC}`);
  } else if (p.type === 'cause') {
    const shunt = /passes alveoli with no air/.test(t), dead = /goes to alveoli with no blood/.test(t);
    if (shunt === dead) bad('the words do not say which was stopped');
    if ((shunt ? 'shunt' : 'dead') !== p.answer) bad(`key ${p.answer}`);
    const pct = +(/(\d+)% of the/.exec(t) || [])[1], st = X.state(p.st), o = X.blood(st);
    if (shunt && !near(st.q, pct / 100, 0.02)) bad(`the words say ${pct}% of the blood, the state has ${(st.q * 100).toFixed(0)}%`);
    if (dead && !near(1 - st.v, pct / 100, 0.02)) bad(`the words say ${pct}% of the breathing, the state has ${((1 - st.v) * 100).toFixed(0)}%`);
    const said = +(/near (\d+) mmHg/.exec(p.solution.join(' ')) || /about (\d+) mmHg/.exec(p.solution.join(' ')) || [])[1];
    if (isFinite(said) && !near(said, o.PO2, 0, 0.6)) bad(`the solution says ${said} mmHg, the model gives ${o.PO2.toFixed(1)}`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('lung-matching-lab');
  if (data.slug !== 'lung-matching-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the person is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // the curve and the content equation, against the notes
  if (!near(sat(26.9), 0.5, 0, 0.01)) errs.push('this file\u2019s own curve does not have a P50 near 27');
  if (!near(X.sat(100), sat(100), 0, 0.002)) errs.push('the model and this file disagree about the curve');
  // every case: each half and the mixture, solved again
  for (const P of X.PRESETS) {
    const st = X.state(P.s), o = X.blood(st), PI = X.PI(st);
    for (const side of [0, 1]) {
      const h = side ? o.R : o.L; if (h.dead) continue;
      const a = alveolar(h.r, PI);
      if (!near(h.PO2, a.PO2, 0.004)) errs.push(`${P.id}: half ${side} PO2 ${h.PO2.toFixed(2)} against ${a.PO2.toFixed(2)}`);
      if (!near(h.C, a.C, 0.004)) errs.push(`${P.id}: half ${side} content ${h.C.toFixed(2)} against ${a.C.toFixed(2)}`);
    }
    const Qt = o.L.Qf + o.R.Qf, C = Qt <= 0 ? X.B.CvO2 : (o.L.Qf * o.L.C + o.R.Qf * o.R.C) / Qt;
    if (!near(o.C, C, 0.004)) errs.push(`${P.id}: the mixture is ${o.C.toFixed(2)}, solved ${C.toFixed(2)}`);
    if (!near(o.PO2, fromContent(C), 0.01)) errs.push(`${P.id}: the arterial PO2 does not come from the mixed content`);
    if (o.PO2 > o.ideal.PO2 + 0.5) errs.push(`${P.id}: mixing has made the blood better than a matched lung, which it cannot`);
    const say = X.says(st).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 520) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(o.PO2) + ' mmHg')) errs.push(`${P.id}: the sentence does not give the arterial PO2 of the state`);
    if (ADVICE.test(say)) errs.push(`${P.id}: the sentence gives advice`);
  }
  // the notes' own lung: matched, and the standing lung top and bottom
  const matched = X.alveolus(X.B.VA / X.B.Q);
  if (!near(matched.PO2, 101, 0, 2)) errs.push(`a matched lung gives an alveolar PO2 of ${matched.PO2.toFixed(0)}, not about 100`);
  if (!near(matched.PCO2, 40, 0, 2)) errs.push(`a matched lung gives an alveolar PCO2 of ${matched.PCO2.toFixed(0)}, not about 40`);
  const top = X.alveolus(3), bot = X.alveolus(0.6);
  if (!near(top.PO2, 130, 0, 8) || !near(top.PCO2, 28, 0, 3)) errs.push(`the top of the standing lung gives ${top.PO2.toFixed(0)} and ${top.PCO2.toFixed(0)}, not about 130 and 28`);
  if (!near(bot.PO2, 90, 0, 6) || !near(bot.PCO2, 42, 0, 3)) errs.push(`the bottom gives ${bot.PO2.toFixed(0)} and ${bot.PCO2.toFixed(0)}, not about 90 and 42`);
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
