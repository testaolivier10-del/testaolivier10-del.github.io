/* Validator for microbiology/data/tools/resistance-lab.json (Resistance Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate
   code (plain powers of ten for the counting ones, the option tables for the rest), and the population model stepped
   again with its own RK4 solver, so the tool's own stepper is never trusted. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));

/* The flask again, by RK4 on the published equations, with no mutation and no transfer: S and R only. */
export function flask(o, times, h = 0.002) {
  const { model: X } = runtime('resistance-lab'), TOP = X.TOP, L10 = Math.LN10, PD = X.PD;
  const psi = c => (c <= 0 ? PD.max : PD.max - (PD.max - PD.min) * Math.pow(c, PD.k) / (Math.pow(c, PD.k) + (-PD.min / PD.max)));
  const der = (t, y) => {
    const on = o.dose > 0 && t >= o.at && t < o.at + o.course, a = on ? o.dose * PD.z : 0, room = Math.max(0, 1 - (y[0] + y[1]) / TOP);
    const gs = L10 * PD.max * room + L10 * Math.min(0, psi(a / PD.z) - PD.max);
    const gr = L10 * PD.max * room * (1 - (o.cost ?? 0.05)) + L10 * Math.min(0, psi(a / (PD.z * X.MULT)) - PD.max);
    return [gs * y[0], gr * y[1]];
  };
  let y = [o.N0 ?? 1e5, o.R0 ?? 0], t = 0; const out = [], add = (a, b, k) => a.map((v, i) => v + b[i] * k);
  for (const T of [...times].sort((a, b) => a - b)) {
    while (t < T - 1e-9) {
      const k = Math.min(h, T - t), A = der(t, y), B = der(t + k / 2, add(y, A, k / 2)), C = der(t + k / 2, add(y, B, k / 2)), E = der(t + k, add(y, C, k));
      y = y.map((v, i) => v + k / 6 * (A[i] + 2 * B[i] + 2 * C[i] + E[i])); t += k;
      if (y[0] < 1) y[0] = 0; if (y[1] > 0 && y[1] < 1) y[1] = 0;
    }
    out.push({ t: T, S: y[0], R: y[1] });
  }
  return out;
}

/* Every resistant lineage must start before the drug goes in, whatever the settings. */
export function modelErrs() {
  const { model: X } = runtime('resistance-lab'), errs = [];
  for (const dose of [0, 0.5, 8, 300]) for (const at of [0, 0.2, 2, 6, 12]) for (const mu of [1e-6, 1e-8, 1e-10]) {
    const r = X.run({ dose, at, mu, course: 18, seed: 7 });
    // cells go on dividing below the amount that stops them, so a new lineage can start then as well. Where the
    // drug goes in after the culture has been growing (the case the tool teaches), the line that survives it was
    // already there. With the drug in from the very first hour there is no "before" to be in, and at the lowest
    // rate a lineage can start inside the band: that is real, and the cause line and "?" say which case it is.
    if (at >= 1 && dose >= 1 && X.at(r, 24).res >= 1 && !(r.ev.length && r.ev[0].t < at)) errs.push(`resistant cells at the end, but no lineage before the drug at ${at} h`);
    const no = X.run({ dose: 0, at, mu, course: 18, seed: 7 });
    if (JSON.stringify(r.ev.filter(e => e.t <= at)) !== JSON.stringify(no.ev.filter(e => e.t <= at)))
      errs.push(`the mutations before ${at} h change when the drug is given: the drug must not make them`);
  }
  // the model against a separate solver, with the mutation turned off and one resistant cell placed by hand
  for (const dose of [0, 0.5, 8, 300]) for (const course of [6, 18]) {
    const o = { dose, at: 6, course, mu: 1e-30, donors: 0, seed: 7 }, r = X.run(o);
    const want = flask({ ...o, N0: 1e5, R0: 0 }, [3, 6, 8, 12, 18, 24]);
    for (const w of want) {
      const got = X.at(r, w.t);
      // a group that falls under one cell per mL is gone, and when it does the two runs part company there, so
      // the counts are compared while both are well above that floor
      if (w.S > 1e3 && got.S > 1e3 && Math.abs(Math.log10(got.S / w.S)) > 0.02) errs.push(`dose ${dose}, ${w.t} h: S ${got.S.toExponential(2)}, the solver gives ${w.S.toExponential(2)}`);
      if ((got.S < 1) !== (w.S < 1) && Math.min(got.S, w.S) < 1 && Math.max(got.S, w.S) > 1e3) errs.push(`dose ${dose}, ${w.t} h: one run has the ordinary cells gone and the other does not`);
    }
  }
  // what the tool teaches: with the drug the resistant share must rise, without it they must stay rare
  const on = X.run({ dose: 8, at: 6, course: 18, seed: 7 }), off = X.run({ dose: 0, at: 6, course: 18, seed: 7 });
  if (!(X.at(on, 24).frac > 0.9)) errs.push('with the drug the resistant cells do not take over');
  if (!(X.at(off, 24).frac < 0.001)) errs.push('with no drug the resistant cells do not stay rare');
  if (!(X.at(off, 24).res >= 1)) errs.push('with no drug no resistant cell ever appears');
  const cross = X.run({ dose: 0, mu: 1e-30, donors: 1e5, cross: true, seed: 7 }), same = X.run({ dose: 0, mu: 1e-30, donors: 1e5, cross: false, seed: 7 });
  if (!(X.at(cross, 24).res >= 1)) errs.push('no plasmid crosses to another species in a day');
  if (!(X.at(same, 12).res > X.at(cross, 12).res)) errs.push('transfer within a species must be faster than between species');
  if (X.at(cross, 24).D < 1e5) errs.push('the donors lost their plasmid or died: a donor keeps its plasmid');
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('resistance-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => `${o.t} ${o.why || ''}`)].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(text)) bad('a text names an option by its place');
  if (/[–—]/.test(text)) bad('a dash in a text');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!X.grade(p, null).blank) bad('no answer is graded');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && !g.why[0])) bad(`${o.id} graded ${g.ok}`); }
  }
  if (p.type === 'already') {
    const key = p.N * Math.pow(10, -p.e);
    if (Math.abs(key / p.key - 1) > 1e-9) bad(`key ${p.key}, by hand ${key}`);
    if (!X.grade(p, { v: key }).ok) bad('its own answer is graded wrong');
    for (const v of [p.N, key * 10, key / 10]) if (X.grade(p, { v }).ok) bad(`${v} graded right`);
  } else if (p.type === 'arise') {
    const key = p.N * Math.pow(10, -p.e);
    if (Math.abs(key / p.key - 1) > 1e-9) bad(`key ${p.key}, by hand ${key}`);
    if (!X.grade(p, { v: key }).ok || X.grade(p, { v: key * 100 }).ok) bad('graded wrong');
  } else if (p.type === 'two') {
    const key = p.N * Math.pow(10, -(p.ea + p.eb));
    if (Math.abs(Math.log10(key / p.key)) > 1e-9) bad(`key ${p.key}, by hand ${key}`);
    if (!X.grade(p, { v: key }).ok) bad('its own answer is graded wrong');
    if (X.grade(p, { v: p.N * Math.pow(10, -p.ea) }).ok) bad('resisting A alone is graded right');
  } else if (p.type === 'window') {
    const want = p.dose < p.ms ? 'Both kinds keep growing' : p.dose < p.mr ? 'Only the resistant cells' : 'Neither kind grows';
    const right = p.options.find(o => o.ok);
    if (right.t !== want) bad(`at ${p.dose} mg/L with limits ${p.ms} and ${p.mr} the answer should be "${want}"`);
    if (p.mr <= p.ms) bad('the resistant cells must need more drug, not less');
  } else if (p.type === 'why') {
    if (!(p.first < p.atDrug)) bad(`the mutation at ${p.first} h is not before the drug at ${p.atDrug} h`);
    // the flask the page draws for this question must be the one the question describes
    const { model: Y } = runtime('resistance-lab'), drawn = Y.run({ mu: 1e-8, dose: 8, at: p.atDrug, course: 18, seed: p.seed });
    if (!drawn.ev.length || Math.abs(drawn.ev[0].t - p.first) > 0.06) bad(`the question says ${p.first} h, the picture shows ${drawn.ev.length ? drawn.ev[0].t.toFixed(2) : 'no'} h`);
    if (Y.at(drawn, 24).frac < 0.9) bad('the question says almost every cell is resistant, the picture does not show that');
    const right = p.options.find(o => o.ok);
    if (!/already resistant/.test(right.t)) bad('the right option is not the selection one');
    for (const o of p.options) if (!o.ok && !/drug|needed|person|tolerance|lucky|equally/.test(o.t)) bad(`a wrong option is not one of the misconceptions: ${o.t}`);
  } else if (p.type === 'transfer') {
    const right = p.options.find(o => o.ok);
    if (p.ask === 'donor' && !/kept|keeps|still/.test(right.t)) bad('the donor must keep its plasmid');
    if (p.ask === 'count' && right.t !== 'Two') bad('two cells hold the plasmid afterwards');
    if (p.ask === 'species' && !/^Yes/.test(right.t)) bad('plasmids do cross between species');
    if (p.donor === p.rec) bad('the donor and the recipient are the same species');
  } else if (p.type === 'route') {
    const dnase = p.dnase / p.base, filt = p.filter / p.base, right = p.options.find(o => o.ok).t;
    const want = dnase < 0.2 ? 'Transformation' : filt < 0.2 ? 'Conjugation' : 'Transduction';
    if (!right.startsWith(want)) bad(`DNase ${dnase.toFixed(2)}, filter ${filt.toFixed(2)} point at ${want}, the key says ${right}`);
    if (dnase < 0.2 && filt < 0.2) bad('both tests block it: no single route fits');
  } else if (p.type === 'persist') {
    const right = p.options.find(o => o.ok).t;
    if ((p.now === p.was) !== /Resting/i.test(right)) bad(`MIC ${p.was} then ${p.now}: the key says "${right}"`);
    if (p.now < p.was) bad('the offspring cannot need less drug than the strain did');
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('resistance-lab');
  if (data.slug !== 'resistance-lab') errs.push(`slug "${data.slug}" must be "resistance-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  // the note that this is a model and not advice lives in the tool's "?" sheet; the data file must give no advice
  if (/\b(you should|take your|finish your course|stop taking)\b/i.test(data.intro + data.howItWorks)) errs.push('the data file gives advice about taking medicine');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
