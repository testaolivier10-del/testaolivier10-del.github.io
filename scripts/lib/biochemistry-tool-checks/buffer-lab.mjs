/* Validator for biochemistry/data/tools/buffer-lab.json (Buffer Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with a separate
   model: positive and negative charges in the beaker are added up from Ka values and concentrations in M, and the pH is the
   place where they cancel. The tool's own model goes the other way (from a pH to the amount added). */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
export const PK = { acetate: [4.76], mes: [6.10], phosphate: [2.15, 6.86, 12.4], hepes: [7.50], tris: [8.07], glycine: [2.2, 9.5] };
export const Q0 = { acetate: 0, mes: 0, phosphate: 0, hepes: 0, tris: 1, glycine: 1 }; // charge with every H+ on
const MAIN = { phosphate: 1 };

/* pH of C mol/L of a molecule whose fully protonated form has charge q0, with strong cations minus strong anions = SID (M). */
export function solvePh(pk, q0, C, SID) {
  const K = pk.map(p => 10 ** -p);
  const net = pH => { const h = 10 ** -pH; let t = 1, den = 1, q = q0; K.forEach((k, i) => { t *= k / h; den += t; q += t * (q0 - i - 1); }); return SID + h - 1e-14 / h + C * q / den; };
  let a = -1, b = 15; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (net(m) > 0) a = m; else b = m; } return (a + b) / 2;
}
export function forms(pk, pH) { const h = 10 ** -pH; let t = 1; const x = [1]; for (const p of pk) x.push(t *= 10 ** -p / h); const s = x.reduce((a, b) => a + b); return x.map(v => v / s); }
/* The same two setups as the tool: 100 mM buffer made up to a pH and then pushed; 0.50 M acid with 5.0 M NaOH. */
export function pushed(b, set, v, T = 10) {
  const C = 0.1, f = forms(PK[b], set), q = f.reduce((s, x, i) => s + x * (Q0[b] - i), 0), h = 10 ** -set, SID0 = 1e-14 / h - h - C * q;
  return solvePh(PK[b], Q0[b], C, SID0 + v / T * C);
}
export function titrated(pk, q0, x) { const dil = 1 + 0.1 * x, C = 0.5 / dil; return solvePh(pk, q0, C, C * (x - q0)); }
const near = (a, b, t = 0.01) => Math.abs(a - b) <= t;

export function recheck(p, w, errs) {
  const { model: X } = runtime('buffer-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(s => s.why)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const numeric = key => {
    if (!near(p.key, key, p.tol / 4)) bad(`key ${p.key}, solved ${key}`);
    for (const [x, want] of [[key, true], [key + 0.7 * p.tol, true], [key + 1.4 * p.tol, false], [key + 9 * p.tol, false], [key * 3 + 1, false]]) { const g = X.check(p, String(x)); if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); }
    for (const s of p.slips) { if (near(s.value, key, 2 * p.tol)) bad('a slip sits on the key'); const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad('a slip is graded right or has no reason'); }
    if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text is graded');
  };
  if (p.type === 'choose') {
    const moves = p.options.map(o => [Math.abs(pushed(o.key, p.set, p.push) - p.set), o.key]).sort((a, b) => a[0] - b[0]), dist = p.options.map(o => [Math.abs(PK[o.key][MAIN[o.key] || 0] - p.set), o.key]).sort((a, b) => a[0] - b[0]);
    if (moves[0][1] !== p.answer || dist[0][1] !== p.answer) bad(`key ${p.answer}, least moved ${moves[0][1]}, closest pKa ${dist[0][1]}`); if (moves[1][0] < moves[0][0] * 1.1) bad('too close to call');
    for (const [m, b] of moves) if (!near(p.moves[b], m)) bad(`${b} moves ${m}, tool says ${p.moves[b]}`);
    if (new Set(p.options.map(o => o.key)).size !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'share') {
    const i = MAIN[p.b] || 0, f = forms(PK[p.b], p.set), base = f[i + 1] / (f[i] + f[i + 1]) * 100; numeric(/base form/.test(p.label) ? base : 100 - base);
  } else if (p.type === 'after') {
    const i = MAIN[p.b] || 0, T = p.A + p.B, C = 0.1, q = i => Q0[p.b] - i, SID = -C * (q(i) * (p.A - p.push) + q(i + 1) * (p.B + p.push)) / T; // charge the two forms carry after the reaction
    const key = solvePh(PK[p.b], Q0[p.b], C, SID); if (!near(key, p.key, 0.012)) bad(`key ${p.key}, solved ${key}`); numeric(p.key); if (p.B + p.push <= 0 || p.A - p.push <= 0) bad('a form runs out');
  } else if (p.type === 'place') {
    const want = { h1: 0.5, h2: 1.5, e1: 1, e2: 2 }[p.ask], y = titrated(p.pk, 0, want); if (p.key !== want || want >= p.max) bad(`key ${p.key} of ${p.max}`);
    if (p.ask[0] === 'h') { if (!near(y, p.pk[want - 0.5], 0.04)) bad(`pH ${y} at the halfway point, pKa ${p.pk[want - 0.5]}`); } else { const sl = x => titrated(p.pk, 0, x + 0.01) - titrated(p.pk, 0, x - 0.01); if (sl(want) < 6 * sl(want - 0.5)) bad('the equivalence point is not steep'); }
    for (let x = 0.025; x <= p.max; x += 0.025) { const g = X.check(p, x), ok = Math.abs(x - want) <= p.tol + 1e-9; if (Math.abs(Math.abs(x - want) - p.tol) > 1e-6 && g.ok !== ok) bad(`${x} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, 0).blank) bad('an untouched point is graded');
  } else if (p.type === 'equiv') {
    const m = /to pH ([\d.]+)\?/.exec(p.text), key = m ? p.T * forms(PK[p.b], +m[1]).reduce((s, x, i) => s + i * x, 0) : p.T * (/second/.test(p.text) ? 2 : 1); if (Math.abs(key - p.key) > 0.005 * p.key) bad(`key ${p.key}, solved ${key}`); numeric(p.key);
  } else if (p.type === 'charge') numeric(forms(PK[p.b], p.set).reduce((s, x, i) => s + x * (Q0[p.b] - i), 0));
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('buffer-lab');
  if (data.slug !== 'buffer-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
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
