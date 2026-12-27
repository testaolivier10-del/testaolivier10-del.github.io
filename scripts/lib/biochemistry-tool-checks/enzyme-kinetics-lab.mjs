/* Validator for biochemistry/data/tools/enzyme-kinetics-lab.json (Enzyme Kinetics Lab), run by
   check-biochemistry-content.mjs. check(data, map) -> problems: the frame of the data file, then 300 seeded problems of
   every type and 300 whole runs. Every number is worked out again here from binding constants with separate code: the
   shares of E, ES, EI and ESI come from their mass balance, not from the model's alpha formula. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null\b/;

/* Free enzyme is 1; each complex follows from its dissociation constant. Only ES makes product. */
export function balance(V, Km, S, I, Ki, Kip) {
  const E = 1, ES = E * S / Km, EI = Ki == null ? 0 : E * I / Ki, ESI = Kip == null ? 0 : ES * I / Kip, T = E + ES + EI + ESI;
  return { v: V * ES / T, share: { E: E / T, ES: ES / T, EI: EI / T, ESI: ESI / T } };
}
/* Apparent constants read from the rates themselves: the limit at huge [S], and the [S] at half of it (bisection). */
export function measured(V, Km, I, Ki, Kip) {
  const v = S => balance(V, Km, S, I, Ki, Kip).v, Vm = v(1e12 * Km);
  let lo = 0, hi = 1e4 * Km;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (v(m) < Vm / 2) lo = m; else hi = m; }
  return { V: Vm, Km: (lo + hi) / 2 };
}
const close = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1e-9, Math.abs(b));

export function recheck(q, w, errs) {
  const { model: X } = runtime('enzyme-kinetics-lab');
  const bad = m => errs.push(`${w}: ${m}`), d = q.d;
  if (BAD.test([q.text, q.todo, ...q.hints, ...q.solution, ...(q.options || []).flatMap(o => [o.t, o.why])].join(' '))) bad('a text prints NaN, undefined or null');
  if (!SKILLS.has(q.practice)) bad(`practice ${q.practice}`);
  const m = measured(d.V, d.Km, d.I, d.Ki, d.Kip);
  if (!close(m.V, d.Va) || !close(m.Km, d.Ka)) bad(`apparent constants ${d.Va}, ${d.Ka}, want ${m.V}, ${m.Km}`);
  if (Math.max(d.Km, d.Ka) > d.X / 6 + 1e-9 || Math.min(d.Km, d.Ka) < d.X / 20 - 1e-9 || d.V > d.Y) bad('a constant cannot be read on the axes');
  // the kind, from which forms are bound
  const kind = d.Kip == null ? 'competitive' : d.Ki == null ? 'uncompetitive' : close(d.Ki, d.Kip) ? 'noncompetitive' : 'mixed';
  if (kind !== d.kind) bad(`kind ${d.kind}, want ${kind}`);
  if (q.options) {
    if (q.options.filter(o => o.ok).length !== 1) bad('not exactly one right option');
    if (new Set(q.options.map(o => o.t)).size !== q.options.length) bad('two options read the same');
    for (const o of q.options) { const g = X.grade(q, o.id); if (g.ok !== o.ok || (!o.ok && !g.why[0])) bad(`option ${o.id} has no reason or is graded wrong`); }
    const right = q.options.find(o => o.ok).id;
    if (q.type === 'kind' && right !== kind) bad('the wrong kind is marked right');
    if (q.type === 'more') { // the share of the rate left at very low and very high substrate
      const left = S => balance(d.V, d.Km, S, d.I, d.Ki, d.Kip).v / balance(d.V, d.Km, S, 0, null, null).v, lo = left(1e-9 * d.Km), hi = left(1e9 * d.Km);
      const want = close(hi, 1) ? 'full' : close(lo, hi) ? 'same' : hi > lo ? 'part' : 'worse';
      if (right !== want) bad(`more substrate: ${right}, want ${want}`);
    }
    return;
  }
  const a = d.Ki == null ? 1 : 1 + d.I / d.Ki, ap = d.Kip == null ? 1 : 1 + d.I / d.Kip;
  const key = { read: [d.V, d.Km], app: [m.V, m.Km], factor: [a, ap], ki: [d.Ki, d.Kip].filter(x => x != null), rate: [balance(d.V, d.Km, d.S, d.I, d.Ki, d.Kip).v] }[q.type];
  if (key.length !== q.key.length || key.some((x, i) => !close(x, q.key[i]))) bad(`key ${q.key}, want ${key}`);
  if (!X.grade(q, key).ok || !X.grade(q, key.map(x => +x.toPrecision(3))).ok) bad('its key, or the key rounded, is graded wrong');
  // the known slips are graded wrong, each with a reason, unless they equal the key
  const v = (x, y) => d.V * d.S / (x * d.Km + y * d.S);
  const slips = { read: [[d.V / 2, d.X / 2], [d.Y, d.V / 2]], app: [[d.V, d.Km], [m.V / 2, d.X / 2]], factor: [[ap, a], [m.Km / d.Km, ap], [1 / a, 1 / ap], [0, 0]], ki: [key.map((x, i) => d.I / [a, ap].filter(y => y > 1)[i]), key.map(x => 1 / x), [...key].reverse()], rate: [[v(1, 1)], [v(ap, a)], [v(a, 1)], [v(1, ap)]] }[q.type];
  for (const s of slips) if (s.some((x, i) => Math.abs(x - q.key[i]) > q.tol[i])) { const g = X.grade(q, s); if (g.ok || !g.why.length || BAD.test(g.why.join())) bad(`the slip ${s} is graded right, or without a reason`); }
  if (!X.grade(q, key.map(() => null)).blank) bad('an empty answer is not blank');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('enzyme-kinetics-lab');
  if (data.slug !== 'enzyme-kinetics-lab') errs.push(`slug "${data.slug}" must be "enzyme-kinetics-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const topicOf = Object.fromEntries((data.contexts || []).flatMap(c => (c.types || []).map(t => [t, c.topic])));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) if (!topicOf[t.value]) errs.push(`no context for the type "${t.value}"`);
  for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const q = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
    if (q.type !== t.value) errs.push(`${w}: got ${q.type}`);
    if (q.topic !== topicOf[q.type]) errs.push(`${w}: topic ${q.topic}, the data file says ${topicOf[q.type]}`);
    recheck(q, w, errs);
    if (errs.length > before) break;
  }
  for (let i = 1; i <= SEEDS; i++) {
    const l = X.steps(seedOf(i)), before = errs.length;
    if (l.map(q => q.type).join() !== X.STEP.join() || new Set(l.map(q => JSON.stringify(q.d))).size !== 1) errs.push(`whole run ${seedOf(i)}: not five questions on one inhibitor`);
    for (const q of l) recheck(q, `whole run ${seedOf(i)}, ${q.type}`, errs);
    if (errs.length > before) break;
  }
  return errs;
}
