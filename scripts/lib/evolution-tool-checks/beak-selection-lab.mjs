/* Validator for evolution/data/tools/beak-selection-lab.json (Beak Selection Lab), run by check-evolution-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from the counts on
   the picture (every animal written out one by one), never with the tool's own formulas. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const each = (v, n) => v.flatMap((x, i) => Array(n[i]).fill(x)); // one entry for each animal
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;

/* One year of the picture from the drawn birds: who is there, who lived. */
export function yearOf(X, shift, s, h) {
  const y = X.year(X.flock(shift), s, h), all = [], left = [], young = [];
  for (const c of Object.keys(y.live)) y.live[c].forEach(on => { const mm = 9.4 + 0.4 * +c; all.push(mm); if (on) left.push(mm); });
  for (const c of Object.keys(y.young)) for (let j = 0; j < y.young[c]; j++) young.push(9.4 + 0.4 * +c);
  return { y, all, left, young, m0: avg(all), m1: avg(left), m2: avg(young) };
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('beak-selection-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  if (words.some(t => typeof t !== 'string' || !t || BAD.test(t))) bad('a text is broken: ' + words.find(t => typeof t !== 'string' || !t || BAD.test(t)));
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const L = p.line; let all, left, m0, m1;
  if (L) {
    all = each(L.v, L.n); left = each(L.v, L.a); m0 = avg(all); m1 = avg(left);
    if (all.length > 60 || left.length < 5 || L.a.some((a, i) => a > L.n[i] || a < 0 || !Number.isInteger(a))) bad(`counts ${L.n} to ${L.a}`);
    if (!near(L.m0, m0) || !near(L.m1, m1) || !near(L.S, m1 - m0)) bad('the means do not match the counts');
    if (L.dir !== Math.sign(Math.round((m1 - m0) * 1e6))) bad('the direction does not match the counts');
    const share = L.n.map((n, i) => L.a[i] / n); if (L.dir && share.some((x, i) => i && (x - share[i - 1]) * L.dir <= 0)) bad('survival does not rise or fall steadily');
  }
  const typed = (key, tol) => {
    for (const s of [String(key), key.toFixed(2), key.toFixed(2).replace('-', '−')]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', '  ']) if (!X.check(p, s).blank) bad('an empty box is graded'); for (const d of [3 * tol, -3 * tol]) if (X.check(p, String(key + d)).ok) bad('a wrong number is graded right');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  };
  if (p.type === 'diff') { if (!near(p.key, m1 - m0)) bad(`S ${p.key}, solved ${m1 - m0}`); typed(m1 - m0, 0.021); }
  else if (p.type === 'fitness') {
    const w1 = L.a[p.mark] / L.n[p.mark], ref = p.ref === 'best' ? Math.max(...L.n.map((n, i) => L.a[i] / n)) : left.length / all.length;
    if (!near(p.key, w1 / ref)) bad(`fitness ${p.key}, solved ${w1 / ref}`); if (p.ref === 'best' && near(p.key, 1)) bad('it asks for the best type itself'); typed(w1 / ref, 0.021);
  } else if (p.type === 'next') {
    if (!near(p.m0, m0, 0.0051) || !near(p.m1, m1, 0.0051)) bad('the means in the text do not match the picture');
    const S = p.m1 - p.m0, kids = p.m0 + p.h * S; if (!near(p.m2, kids, 0.0051)) bad(`young ${p.m2}, solved ${kids}`);
    const key = p.ask === 'young' ? kids : p.ask === 'h' ? (p.m2 - p.m0) / S : p.m0 + (p.m2 - p.m0) / p.h; if (!near(p.key, key, 1e-6)) bad(`key ${p.key}, solved ${key}`);
    if (p.ask === 'h' && !near(key, p.h, 0.031)) bad('rounding moves the heritability too far'); if (p.ask === 'surv' && !near(key, p.m1, 0.031)) bad('rounding moves the survivors too far'); typed(key, p.tol);
  } else if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
    if (p.type === 'cause') { const key = near(m1, m0) ? 'none' : near(p.m2, m0) ? 'sel' : 'both'; if (p.answer !== key) bad(`key ${p.answer}, solved ${key}`); if (key === 'both' && Math.abs(p.m2 - m0) < 0.03) bad('the shift of the young is too small to see'); if (!near(p.m2, m0 + p.h * (m1 - m0))) bad('young'); }
    else if (!near(p.m2, p.id === 'back' ? m0 : m0 + p.h * (m1 - m0))) bad('young');
  } else if (p.type === 'make') {
    const ok = (s, h) => { const q = yearOf(X, p.shift, s, h); return (!p.both || near(q.m1, p.a, p.tol + 1e-9)) && near(q.m2, p.b, p.tol + 1e-9); }; let n = 0;
    if (!ok(p.way.s, p.way.h)) bad('the shown answer misses'); if (ok(0, 0.5)) bad('the start already does it');
    for (let s = -5; s <= 5; s++) for (const h of [0, 0.25, 0.5, 0.75, 1]) { const g = X.check(p, { s, h }); if (g.ok !== ok(s, h)) bad(`${s} ${h} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); n += g.ok; } if (n !== p.ways) bad(`${n} ways, says ${p.ways}`);
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('beak-selection-lab');
  if (data.slug !== 'beak-selection-lab') errs.push(`slug "${data.slug}"`);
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
