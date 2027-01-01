/* Validator for intropsychology/data/tools/regression-mean-lab.json (Regression to the Mean Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every type. Every number is worked out again here, and every answer from
   the words and numbers of the text alone. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\{|\}|\d\.\d{4}/;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
const nums = t => (t.replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;

/* the averages of the picked people, from the people themselves */
export function recount(P, q) { const f = l => l.length ? avg(l.map(i => P[i].z)) : 0, g = l => l.length ? avg(l.map(i => q.z2[i])) : 0; return { a1: f([...q.a]), a2: g([...q.a]), b1: f([...q.b]), b2: g([...q.b]), all: avg([...q.z2]) }; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('regression-mean-lab'), P = X.people(), bad = m => errs.push(`${w}: ${m}`), c = p.pic, q = c.q, k = recount(P, q);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  for (const n of ['a1', 'a2', 'b1', 'b2']) if (!near(k[n], q[n])) bad('the averages of the picture');
  // the numbers written on the picture are those of the people drawn, up to rounding
  if (c.lab) [[k.a1, k.a2], [k.b1, k.b2]].slice(0, c.lab.length).forEach((v, i) => v.forEach((z, j) => { const t = +c.lab[i][j]; if (Math.abs(t - (c.m + c.s * z)) > Math.max(0.12, c.s * 0.08) + (c.s < 6 ? 0.06 : 0.51) + (p.answer === 'steady' ? 1 : 0)) bad(`the picture says ${t}, its people ${(c.m + c.s * z).toFixed(2)}`); }));
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(x => x.t)).size !== 4) bad('not four different options');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    for (const v of [String(p.key), String(+p.key.toFixed(p.type === 'steady' ? 2 : 1)), String(+p.key.toFixed(2)).replace('.', ',')]) if (!X.check(p, v).ok) bad(`${v} is graded wrong (${p.key})`);
    for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded'); for (const s of p.slips) { const g = X.check(p, String(s.v)); if (g.ok || !g.why[0]) bad(`slip ${s.v}`); }
    for (const d of [3, -3]) if (X.check(p, String(p.key + d * p.tol)).ok) bad('a wrong number is graded right');
  }
  const N = nums(p.text);
  if (p.type === 'predict') { const [m, r, , first] = N; if (!near(m + r * (first - m), p.key, 1e-6)) bad(`key ${p.key}, solved ${m + r * (first - m)}`); if (!(r > 0 && r < 1)) bad('r'); if (Math.abs(first - m) < c.s) bad('not an extreme group'); }
  if (p.type === 'steady') { const [m, first, second] = N; if (!near((second - m) / (first - m), p.key, 0.0051)) bad(`key ${p.key}, solved ${(second - m) / (first - m)}`); }
  if (p.type === 'cause') { const [a, b, d, e, f] = N, on = a - b, off = d - e, g = on - off, s = Math.abs(off) <= f ? g > f ? 'cure' : '?' : Math.abs(g) <= f ? 'back' : g > f ? 'both' : 'harm'; if (s !== p.answer) bad(`the numbers say ${s}, the key ${p.answer}: ${N}`); if (p.answer !== 'cure' && !(off > 0 && on > 0)) bad('somebody did not go down'); }
  if (p.type === 'most') { const m = N[0], L = p.options.map(o => { const [f, r] = nums(o.t); return { key: o.key, move: Math.abs(f - m) * (1 - r) }; }).sort((x, y) => y.move - x.move); if (L[0].key !== p.answer || L[0].move - L[1].move < 1) bad(`most ${p.answer}, solved ${L[0].key}`); }
  if (p.type === 'design') { const coin = /by coin/.test(p.text), s = p.v === 'plan' ? 'coin' : coin ? 'fine' : /those with the fewest/.test(p.text) ? 'low' : /write in when/.test(p.text) ? 'ask' : 'worst'; if (s !== p.answer) bad(`design ${p.answer}, solved ${s}`); if (p.v === 'plan' && !/coin/.test(p.options.find(o => o.key === p.answer).t)) bad('the fair plan has no coin'); }
  if (p.type === 'spot') { const { v1, v2, m } = p.nums, steady = X.BANK.ST.some(x => p.text.startsWith(x.t)), all = /\b(all of its|every one of its|every diver|its whole|the whole class)\b/.test(p.text), s = steady ? 'steady' : all ? 'all' : Math.abs(v2 - m) < Math.abs(v1 - m) ? 'back' : 'away'; if (s !== p.answer) bad(`spot ${p.answer}, solved ${s}: ${p.text}`); for (const v of all ? [v1, v2] : [v1, v2, m]) if (!p.text.includes(X.num(v))) bad(`${v} is not in the text`); if (s === 'steady' && Math.abs(v1 - v2) > 1.01) bad('not steady'); if (v1 === v2 && s !== 'steady') bad('nothing changed'); if (s === 'back' && Math.abs(v2 - m) > 0.75 * Math.abs(v1 - m)) bad('falls back too little to see'); if (s === 'back' && (v2 - m) * (v1 - m) < 0) bad('falls past the average'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('regression-mean-lab');
  if (data.slug !== 'regression-mean-lab') errs.push(`slug "${data.slug}"`);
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
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
