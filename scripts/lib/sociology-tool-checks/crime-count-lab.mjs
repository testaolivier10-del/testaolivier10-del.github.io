/* Validator for sociology/data/tools/crime-count-lab.json (Crime Count Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by walking every
   theft through the town one by one (walk below), never with the tool's own counts. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\brobbed\b/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;

/* Each theft in turn: is the victim among the callers, is the report written down? */
export function walk(y) {
  let called = 0, log = 0; const cards = [];
  for (let i = 0; i < y.T; i++) cards.push(i % 20 < y.r / 5);          // rows of twenty, as drawn: r is always a multiple of 5
  for (const c of cards) if (c) called++;
  const keep = called * y.k / 100; for (let i = 0; i < called; i++) if (i < Math.round(keep)) log++;
  return { called, log, whole: near(keep, Math.round(keep)) };
}
const inside = y => y.T >= 60 && y.T <= 200 && y.T % 20 === 0 && y.r >= 10 && y.r <= 80 && y.r % 5 === 0 && y.k >= 50 && y.k <= 100 && y.k % 10 === 0;

export function recheck(p, w, errs) {
  const { model: X } = runtime('crime-count-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  for (const y of [p.a, p.b, p.way].filter(Boolean)) if (!inside(y) || !walk(y).whole) bad('a year out of range or in broken slips ' + JSON.stringify(y));
  const a = p.a && walk(p.a), b = walk(p.b);
  if (p.options) {
    if (new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.length < 3) bad('options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'log' || p.type === 'truth') {
    const key = p.type === 'log' ? { count: b.log, dark: p.b.T - b.log, change: Math.round((b.log - a.log) / a.log * 100) }[p.ask] : p.ask === 'all' ? p.b.T : b.log / p.b.T * 100;
    if (!near(p.key, key)) bad(`${p.ask} ${p.key}, solved ${key}`);
    if (p.type === 'truth' && p.ask === 'all') { const [, v, n] = /(\d+) of (\d+) victims/.exec(p.text); if (!near(v / n * 100, p.b.r)) bad('the share in the text'); if (!p.text.includes(`holds ${b.log} thefts`)) bad('the log in the text'); if (!near(b.log / (v / n) / (p.b.k / 100), p.b.T, 1e-6)) bad('working back misses'); }
    for (const s of [String(p.key), String(p.key).replace('-', '−'), ` ${p.key} `, p.key + (p.unit === 'percent' ? '%' : ' thefts')]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const d of [1, -1]) if (X.check(p, String(p.key + d * (3 * p.tol + 1))).ok) bad('a wrong number is graded right'); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  } else if (p.type === 'what' || p.type === 'headline') {
    const same = p.a.T === p.b.T, kind = p.a.k !== p.b.k ? 'record' : p.a.r === p.b.r ? 'crime' : same ? 'report' : 'both'; if (kind !== p.kind) bad(`kind ${p.kind}, solved ${kind}`); if (kind === 'record' && (!same || p.a.r !== p.b.r)) bad('two things changed'); if (kind === 'both' && !(p.b.T < p.a.T && p.b.r > p.a.r && b.log > a.log)) bad('not in opposite directions');
    if (p.type === 'what') { if (p.answer !== kind) bad('key'); for (const n of [a.log, b.log, p.a.T, p.b.T]) if (!p.text.includes(String(n))) bad(`the text lacks ${n}`); }
    else { const t = p.options.find(o => o.key === 'ok').t, up = b.log > a.log; if (!({ crime: /two sources agree/, report: up ? /unchanged, more victims/ : /unchanged, fewer victims/, record: up ? /down more reports/ : /down fewer reports/, both: /^Fewer thefts, but more/ })[kind].test(t)) bad('headline ' + t); }
  } else if (p.type === 'source') { if (!['police', 'survey', 'self'].includes(p.answer)) bad('source'); if (/\{/.test(p.text)) bad('a gap is left open'); }
  else if (p.type === 'make') {
    const g = p.goal, ok = y => { const t = walk(y); return (g.T == null || y.T === g.T) && (g.r == null || y.r === g.r) && (g.k == null || y.k === g.k) && (g.log == null || t.log === g.log) && (!g.up || t.log > a.log); }; let n = 0;
    if (!ok(p.way)) bad('the shown answer misses'); if (ok(p.b)) bad('the start already does it');
    for (let T = 60; T <= 200; T += 20) for (let r = 10; r <= 80; r += 5) for (let k = 50; k <= 100; k += 10) { const y = { T, r, k }, v = X.check(p, y); if (v.ok !== ok(y)) bad(`${T} ${r} ${k} graded ${v.ok}`); if (!v.ok && !v.why[0]) bad('no reason'); n += v.ok; } if (n !== p.ways) bad(`${n} ways, says ${p.ways}`);
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('crime-count-lab');
  if (data.slug !== 'crime-count-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
