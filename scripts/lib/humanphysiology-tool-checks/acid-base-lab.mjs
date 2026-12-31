/* Validator for the Acid-Base Lab (humanphysiology/data/tools/acid-base-lab.json and the model HphMath.acidBaseLab).
   It works the blood out a second way from the words of each problem, re-solves every kind, and checks the grader, the slips and the
   safety rules of this tool: every person is invented, and nothing here advises anyone.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-acid-base-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 29;
const near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
// no tool of this course tells a reader what to do about their own blood
const ADVICE = /you should (take|stop|see|drink)|talk to your doctor|your blood|if you faint|take .* medicine|seek (medical|care)/i;

/* the Henderson-Hasselbalch of the notes, written again */
export const pH = (HCO, PCO) => 6.1 + Math.log10(HCO / (0.03 * PCO));
/* the expected answer, written again from the course's table */
export function expect(kind, { HCO, PCO, days }) {
  if (kind === 'ma') return 1.5 * HCO + 8;
  if (kind === 'mb') return Math.min(55, 40 + 0.7 * (HCO - 24));
  const per = kind === 'ra' ? (days ? 4 : 1) : (days ? 4.5 : 2);
  return Math.max(12, 24 + per * (PCO - 40) / 10);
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
  const key = v => {
    if (!near(p.key, v, 0.012, 0.012)) bad(`key ${p.key}, solved ${v}`);
    if (!X.check(p, String(p.key)).ok) bad('refuses its own key');
    if (X.check(p, String(p.key * 1.7 + 2.5)).ok) bad('accepts a wrong number');
    if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded');
    for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`);
  };
  // the numbers of a reading, read back out of the words
  const gas = () => {
    const m = /pH (\d\.\d\d), PCO₂ (\d+) mmHg, bicarbonate (\d+(?:\.\d+)?) mmol\/L/.exec(t);
    if (!m) { bad('the reading does not read back'); return null; }
    const g = { pH: +m[1], PCO: +m[2], HCO: +m[3], days: /lasted days/.test(t) };
    if (!near(g.pH, pH(g.HCO, g.PCO), 0, 0.006)) bad(`the words give pH ${g.pH}, the two values give ${pH(g.HCO, g.PCO).toFixed(3)}`);
    return g;
  };
  const kindOf = g => {
    const low = g.pH < 7.4;
    if (low) return g.HCO < 24 && (24 - g.HCO) / 24 > (g.PCO - 40) / 40 ? 'ma' : 'ra';
    return g.HCO > 24 && (g.HCO - 24) / 24 > (40 - g.PCO) / 40 ? 'mb' : 'rb';
  };

  if (p.type === 'ph') {
    const hco = +(/bicarbonate of (\d+(?:\.\d+)?) mmol/.exec(t) || [])[1], pco = +(/PCO₂ of (\d+) mmHg/.exec(t) || [])[1], h = +(/pH of (\d\.\d\d)/.exec(t) || [])[1];
    if (p.ask === 'ph') key(pH(hco, pco));
    else if (p.ask === 'hco') key(Math.pow(10, h - 6.1) * 0.03 * pco);
    else key(hco / (Math.pow(10, h - 6.1) * 0.03));
  } else if (p.type === 'name') {
    const g = gas(); if (!g) return; const want = kindOf(g);
    if (want !== p.answer) bad(`key ${p.answer}, the numbers say ${want}`);
    if (Math.abs(g.pH - 7.4) < 0.03) bad('the pH is too near normal to name a first disorder');
  } else if (p.type === 'expect') {
    const kind = /metabolic acidosis/.test(t) ? 'ma' : /metabolic alkalosis/.test(t) ? 'mb' : /respiratory acidosis/.test(t) ? 'ra' : 'rb';
    const HCO = +(/bicarbonate of (\d+(?:\.\d+)?)/.exec(t) || [])[1], PCO = +(/PCO₂ of (\d+)/.exec(t) || [])[1], days = /lasted for days/.test(t);
    if (!/lasted for days|began within the hour/.test(t) && (kind === 'ra' || kind === 'rb')) bad('a breathing problem with no age');
    key(expect(kind, { HCO, PCO, days }));
  } else if (p.type === 'fit') {
    const g = gas(); if (!g) return;
    const kind = /first disorder is a metabolic acidosis/.test(t) ? 'ma' : /metabolic alkalosis/.test(t) ? 'mb' : /respiratory acidosis/.test(t) ? 'ra' : 'rb';
    const met = kind === 'ma' || kind === 'mb', want = expect(kind, { HCO: g.HCO, PCO: g.PCO, days: g.days }), is = met ? g.PCO : g.HCO;
    const helps = (kind === 'ma' || kind === 'rb') ? -1 : 1, off = (is - want) * helps;
    const second = off > 2 ? (met ? (helps < 0 ? 'rb' : 'ra') : (helps > 0 ? 'mb' : 'ma')) : off < -2 ? (met ? (helps < 0 ? 'ra' : 'rb') : (helps > 0 ? 'ma' : 'mb')) : 'one';
    if (second !== p.answer) bad(`key ${p.answer}, the numbers say ${second} (expected ${want.toFixed(1)}, measured ${is})`);
  } else if (p.type === 'when') {
    const g = gas(); if (!g) return;
    const kind = /respiratory acidosis/.test(t) ? 'ra' : 'rb';
    const dh = expect(kind, { PCO: g.PCO, days: true }), hr = expect(kind, { PCO: g.PCO, days: false });
    const want = Math.abs(g.HCO - dh) < Math.abs(g.HCO - hr) ? 'days' : 'hours';
    if (want !== p.answer) bad(`key ${p.answer}: bicarbonate ${g.HCO}, hours would give ${hr.toFixed(1)} and days ${dh.toFixed(1)}`);
    if (Math.abs(dh - hr) < 2) bad(`the two timings are only ${Math.abs(dh - hr).toFixed(1)} mmol/L apart`);
  } else if (p.type === 'gap') {
    const Na = +(/[Ss]odium is (\d+)/.exec(t) || /sodium (\d+)/.exec(t) || [])[1], Cl = +(/chloride (\d+)/.exec(t) || [])[1], HCO = +(/bicarbonate (\d+)/.exec(t) || [])[1];
    if (!isFinite(Na) || !isFinite(Cl) || !isFinite(HCO)) return bad('does not read back');
    const g = Na - Cl - HCO;
    if (p.ask === 'value') key(g);
    else { const want = g > 12 ? 'added' : 'lost'; if (want !== p.answer) bad(`key ${p.answer} at a gap of ${g}`); }
    if (g > 12 && g < 18) bad(`a gap of ${g} is neither clearly high nor clearly normal`);
  } else if (p.type === 'organ') {
    const g = gas(); if (!g) return; const want = kindOf(g) === 'ma' || kindOf(g) === 'mb' ? 'lungs' : 'kidneys';
    if (want !== p.answer) bad(`key ${p.answer}, the numbers say ${want}`);
    const moved = want === 'lungs' ? Math.abs(g.PCO - 40) : Math.abs(g.HCO - 24);
    if (moved < 1.4) bad(`the answering value has hardly moved (${moved.toFixed(1)}), so nothing is answering`);
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('acid-base-lab');
  if (data.slug !== 'acid-base-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (ADVICE.test(data.intro + data.howItWorks + data.reference)) errs.push('the page text gives advice');
  if (!/invented/.test(data.intro)) errs.push('the page does not say that the person is invented');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  // every case: the model and this file's own arithmetic agree, and the sentence reads the state
  for (const P of X.PRESETS) {
    const st = X.state(P.s), o = X.blood(st), e = X.expect(st);
    if (!near(o.pH, pH(o.HCO, o.PCO), 0, 1e-9)) errs.push(`${P.id}: pH ${o.pH} against ${pH(o.HCO, o.PCO)}`);
    const kind = o.met ? (o.c.dir < 0 ? 'ma' : 'mb') : (o.c.dir > 0 ? 'ra' : 'rb');
    const want = expect(kind, { HCO: o.HCO, PCO: o.PCO, days: st.time === 'days' });
    if (!near(e.want, want, 0.004)) errs.push(`${P.id}: the model expects ${e.want.toFixed(2)}, solved ${want.toFixed(2)}`);
    // answered as the rule asks: the pH must come back toward 7.40 without crossing it
    const raw = X.blood(st, X.rest(st)), best = X.blood(st, e.want);
    const closer = Math.abs(best.pH - 7.4) < Math.abs(raw.pH - 7.4), crossed = (raw.pH - 7.4) * (best.pH - 7.4) < 0;
    if (!closer) errs.push(`${P.id}: the expected answer does not bring the pH back (${raw.pH.toFixed(2)} to ${best.pH.toFixed(2)})`);
    if (crossed) errs.push(`${P.id}: the expected answer overshoots the pH (${raw.pH.toFixed(2)} to ${best.pH.toFixed(2)})`);
    const say = X.says(X.state(Object.assign({}, P.s, { ans: e.want }))).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    if (/undefined|NaN|  |\.\./.test(say) || say.length > 460) errs.push(`${P.id}: the sentence is ${say.length} characters: ${say}`);
    if (!say.includes(X.num(best.pH, 2))) errs.push(`${P.id}: the sentence does not give the pH of the state`);
    if (ADVICE.test(say)) errs.push(`${P.id}: the sentence gives advice`);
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
