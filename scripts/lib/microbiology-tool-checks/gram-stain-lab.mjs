/* Validator for microbiology/data/tools/gram-stain-lab.json (Gram Stain Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here twice, never with
   the tool's own formulas: rule() is the table a lab manual gives (which step was missing, too short or too long), and
   solve() steps the washing out in small slices of time. Both must agree with the key. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));

/* The lab manual's table, for clear cases only: null where a manual would not commit itself. */
export function rule(wall, [cv, iod, alc, saf]) {
  const some = v => v === 0 ? false : v >= 10 ? true : null; if ([cv, iod, saf].some(v => some(v) === null)) return null;
  const bare = saf ? 'pink' : 'colorless';
  if (!cv) return bare;
  if (alc === 0) return 'purple';
  if (!iod) return alc >= 5 ? bare : null;
  if (wall === 'pos') return alc <= 15 ? 'purple' : alc >= 60 ? bare : null;
  if (wall === 'neg') return alc === 1 ? 'purple' : alc >= 5 ? bare : null;
  if (wall === 'none') return alc >= 5 ? bare : null;
  if (wall === 'weak') return alc >= 8 && alc <= 15 && saf ? 'mixed' : null;
  return null;
}
/* The same washing out as a rate that grows with time, stepped by the midpoint rule. */
export function solve(W, t, f = 1) {
  const steps = 4000, go = (T, g) => { let x = 1; const h = T / steps; for (let i = 0; i < steps && T; i++) { const m = (i + 0.5) * h, r = g(m); x *= (1 - r * h / 2) / (1 + r * h / 2); } return x; };
  const wash = ([tau, n]) => go(t[2], m => n / (tau * f) * (m / (tau * f)) ** (n - 1));
  const a = 1 - go(t[0], () => 1 / 3), c = 1 - go(t[1], () => 1 / 3), s = 1 - go(t[3], () => 1 / 5);
  return { p: a * (c * wash(W.clump) + (1 - c) * wash(W.free)), s };
}
export const nameOf = q => q.p >= 0.5 ? 'purple' : q.s >= 0.5 ? 'pink' : q.p >= 0.3 ? 'purple' : 'colorless';
const g2 = st => [st.old ? 'weak' : 'pos', 'neg'];

export function recheck(p, w, errs) {
  const { model: X } = runtime('gram-stain-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null');
  if (/\bgram stain|[a-z,;:] Gram-/.test(words)) bad('Gram stain, gram-positive and gram-negative are written as in the notes');
  if (POS_RE.test(words)) bad('a choice is named by its place');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const see = st => g2(st).map(k => { const r = rule(k, st.t); if (r === null) bad(`${st.t} on ${k}: not a clear case`); return r; });
  if (p.type === 'make') {
    const start = see(p.st).join('/'); if (start === p.answer) bad('the start already does it');
    const way = see({ t: p.way }).join('/'); if (way !== p.answer) bad(`the shown answer gives ${way}, not ${p.answer}`); if (p.lock >= 0 && p.way[p.lock] !== p.st.t[p.lock]) bad('the shown answer changes the fixed step');
    let n = 0; for (const a of X.STEPS[0].stops) for (const b of [0, 5, 15, 60, 120]) for (const c of X.STEPS[2].stops) for (const d of [0, 15, 60]) {
      const t = [a, b, c, d], r = ['pos', 'neg'].map(k => rule(k, t)), g = X.check(p, t), fixed = p.lock < 0 || t[p.lock] === p.st.t[p.lock];
      if (!r.includes(null) && g.ok !== (fixed && r.join('/') === p.answer)) bad(`${t} graded ${g.ok}, the table says ${r}`); if (!g.ok && !(g.why[0] || '').trim()) bad('no reason'); n += g.ok;
    }
    if (n < 2) bad(`only ${n} settings work`); return;
  }
  if (p.options.length !== 4 || new Set(p.options.map(o => o.key)).size !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
  if (!p.options.some(o => o.key === p.answer)) bad('the key is not among the options');
  for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
  if (!X.check(p, null).blank) bad('no answer is graded');
  if (p.type === 'look') { const k = see(p.st).join('/'); if (k !== p.answer) bad(`key ${p.answer}, the table says ${k}`); }
  if (p.type === 'slip') { const shown = see(p.st).join('/'), fit = p.options.filter(o => see(p.states[o.key]).join('/') === shown); if (fit.length !== 1 || fit[0].key !== p.answer) bad(`${fit.length} slips fit ${shown}`); if (shown === 'purple/pink') bad('nothing is wrong on this slide'); }
  if (p.type === 'unknown') { const [a, b] = see(p.st), u = rule(p.unknown.g, p.st.t), k = a === 'purple' && b === 'pink' ? (u === 'purple' ? 'pos' : 'neg') : a === 'purple' && b === 'purple' ? 'short' : 'lost'; if (k !== p.answer) bad(`key ${p.answer}, the table says ${k}`); if (p.pair.some(s => X.SPEC[s].shape === p.unknown.shape)) bad('the unknown looks like a known cell'); }
  if (p.type === 'wall') { const k = rule(p.one.kind, p.st.t); if (k !== p.answer) bad(`${p.id}: key ${p.answer}, the table says ${k}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('gram-stain-lab');
  if (data.slug !== 'gram-stain-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= (t.value === 'make' ? SEEDS / 3 : SEEDS); i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map) || at[t.value] && p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
