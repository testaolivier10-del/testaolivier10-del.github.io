/* Validator for cellbiology/data/tools/membrane-potential-lab.json (Membrane Potential Lab), run by
   check-cellbiology-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type, each
   solved again here with a separate model: the voltage is found by bisection as the place where the currents of all ions
   (Goldman-Hodgkin-Katz current equation, from R, T and F) add up to zero, never with the tool's closed formula. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const R = 8.314462618, T = 310.15, F = 96485.33212, Z = { K: 1, Na: 1, Cl: -1, Ca: 2 };

/* Current carried by one ion, outward positive, at V volts. */
export function current(z, V, out, inn, P) {
  const x = z * F * V / (R * T); if (Math.abs(x) < 1e-9) return P * z * F * (inn - out);
  return P * z * z * F * F * V / (R * T) * (inn - out * Math.exp(-x)) / (1 - Math.exp(-x));
}
export function settle(ions) { // [{ z, out, inn, P }] -> mV where the currents cancel
  let a = -0.4, b = 0.4; const sum = V => ions.reduce((s, i) => s + current(i.z, V, i.out, i.inn, i.P), 0);
  for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (sum(m) > 0) b = m; else a = m; }
  return 500 * (a + b);
}
export const eq = (ion, out, inn) => settle([{ z: Z[ion], out, inn, P: 1 }]);
export const volt = c => { const on = ['K', 'Na', 'Cl'].filter(k => c.n[k] > 0); return on.length ? settle(on.map(k => ({ z: Z[k], out: c[k][0], inn: c[k][1], P: c.n[k] }))) : null; };
const near = (a, b, t = 0.05) => Math.abs(a - b) <= t;

export function recheck(p, w, errs) {
  const { model: X } = runtime('membrane-potential-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(s => s.why)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const numeric = (key, wrap = x => x) => {
    for (const [x, want] of [[key, true], [Math.round(key), true], [key + 1.9, true], [key + 2.5, false], [-key, false], [key * 3, false], [0, false]]) {
      const g = X.check(p, wrap(String(x))); if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason');
    }
    for (const s of p.slips) { if (near(s.value, key, 4)) bad('a slip sits on the key'); const g = X.check(p, wrap(String(s.value))); if (g.ok || !g.why[0]) bad('a slip is graded right or has no reason'); }
    if (!X.check(p, wrap('')).blank || !X.check(p, wrap('abc')).blank) bad('blank or text is graded');
  };
  if (p.type === 'nernst') { const e = eq(p.one.ion, p.one.out, p.one.inn); if (!near(p.key, e)) bad(`key ${p.key}, solved ${e}`); numeric(e); }
  else if (p.type === 'goldman') { const e = volt(p.cell); if (!near(p.key, e)) bad(`key ${p.key}, solved ${e}`); numeric(e); }
  else if (p.type === 'drive') {
    const o = p.one, e = eq(o.ion, o.out, o.inn), d = o.hold - e, dir = current(Z[o.ion], o.hold / 1000, o.out, o.inn, 1) * Z[o.ion] > 0 ? 'out' : 'in'; // particles, not charge
    if (!near(p.key.mv, d) || p.key.dir !== dir) bad(`key ${p.key.mv} ${p.key.dir}, solved ${d} ${dir}`);
    numeric(d, mv => ({ mv, dir })); if (X.check(p, { mv: String(d), dir: dir === 'in' ? 'out' : 'in' }).ok) bad('the wrong direction is graded right'); if (!X.check(p, { mv: String(d) }).blank) bad('no direction is graded');
  } else if (p.type === 'change') {
    const a = volt(p.cell), b = volt(p.after), d = b - a, key = Math.abs(d) < 5 ? 'same' : d < 0 ? 'more' : b > 0 ? 'above' : 'less';
    if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${a} to ${b})`); if (Math.abs(b) < 5 || Math.abs(Math.abs(d) - 5) < 0.9) bad(`too close to call: ${a} to ${b}`);
    if (p.options.length !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === key)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'patch') {
    const c = p.cell, one = n => volt({ ...c, n: { K: 0, Na: 0, Cl: 0, ...n } }), v = { K: one({ K: 1 }), Na: one({ Na: 1 }), Cl: one({ Cl: 1 }), KNa: one({ K: 1, Na: 1 }) };
    const fit = p.options.filter(o => near(v[o.key], p.V, 7)); if (fit.length !== 1 || fit[0].key !== p.answer) bad(`${fit.length} choices fit ${p.V}`);
    if (new Set(p.options.map(o => o.key)).size !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'make') {
    if (Math.abs(volt(p.cell) - p.target) <= p.tol + 5) bad('the resting cell already does it');
    if (Math.abs(volt({ ...p.cell, n: p.way }) - p.target) > p.tol) bad('the shown answer misses'); let n = 0;
    for (const K of X.STOPS) for (const Na of X.STOPS) for (const Cl of [0, 10, 100]) { const c = { ...p.cell, n: { K, Na, Cl } }, V = volt(c), g = X.check(p, c), want = V != null && Math.abs(V - p.target) <= p.tol; if (V != null && Math.abs(Math.abs(V - p.target) - p.tol) < 0.02) continue; if (g.ok !== want) bad(`${K} ${Na} ${Cl} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); n += g.ok; }
    if (n < 2) bad(`only ${n} settings work`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('membrane-potential-lab');
  if (data.slug !== 'membrane-potential-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= (t.value === 'make' ? SEEDS / 3 : SEEDS); i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
