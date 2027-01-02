/* Validator for evolution/data/tools/island-drift-lab.json (Island Drift Lab), run by check-evolution-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its numbers (with the
   course's own recipes in EvoCalc where there is one), never with the tool's formulas. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;

/* Everyone in one list: every butterfly as its two copies, so FST comes from counting. ps: orange share, w: butterflies (made even). */
export function count(ps, w = ps.map(() => 1)) {
  const all = w.reduce((a, b) => a + b, 0), p = ps.reduce((a, x, i) => a + x * w[i], 0) / all;
  const hs = ps.reduce((a, x, i) => a + (1 - x * x - (1 - x) ** 2) * w[i], 0) / all, ht = 1 - p * p - (1 - p) ** 2;
  return { p, hs, ht, f: ht > 1e-12 ? 1 - hs / ht : null };
}

export function recheck(p, w, errs) {
  const { model: X, Calc } = runtime('island-drift-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.pic && p.pic.isl && p.pic.isl.some(o => !(o.p >= 0 && o.p <= 1))) bad('an island outside 0 to 1');
  const typed = (key, forms) => {
    if (!near(p.key, key, 1e-6 * Math.max(1, Math.abs(key)))) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(key), ...(forms || [])]) if (!X.check(p, s).ok) bad(`${s} is graded wrong (key ${key})`);
    if (!X.check(p, ' ').blank) bad('an empty box is graded'); for (const d of [3 * p.tol, -3 * p.tol]) if (X.check(p, String(key + d)).ok) bad('a wrong number is graded right');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  };
  if (p.type === 'fst') {
    const c = count(p.ps, p.w || undefined), key = p.ask === 'F' ? Calc.fst(c.ht, c.hs) : p.ask === 'HS' ? c.hs : c.ht; typed(key, [key.toFixed(2), key.toFixed(3)]);
  } else if (p.type === 'net') {
    const n = p.n, two = x => n * 2 * x * (1 - x), seen = two(p.a) + two(p.b), m = (p.a + p.b) / 2, want = 2 * n * 2 * m * (1 - m);
    if (!near(seen, p.seen, 1e-6) || !near(want, p.want, 1e-6)) bad(`seen ${p.seen} expected ${p.want}, solved ${seen} ${want}`);
    const key = { miss: want - seen, seen, want, F: 1 - seen / want }[p.ask]; if (p.ask === 'F' && !near(key, count([p.a, p.b]).f, 1e-9)) bad('the missing share is not FST'); typed(p.ask === 'F' ? key : Math.round(key), p.ask === 'F' ? [key.toFixed(2)] : []);
  } else if (p.type === 'flow') {
    if (p.ask === 'F') { const key = 1 / (4 * p.N * p.m + 1); if (!near(Calc.nmFromFst(key), p.nm, 1e-6)) bad('Nm'); typed(key, [key.toFixed(2), key.toFixed(3)]); }
    else { const nm = Calc.nmFromFst(p.f), key = p.ask === 'Nm' ? nm : nm / p.N; typed(key, p.ask === 'Nm' ? [key.toFixed(2)] : [(100 * key).toPrecision(3) + '%']); }
  } else if (p.type === 'time') {
    let left = 1, t = 0; if (p.ask === 't') { while (left > 1 - p.goal && t < 5000) { left *= 1 - 1 / (2 * p.N); t++; } if (Math.abs(p.key - t) > 1) bad(`${p.key} generations, counted ${t}`); typed(p.key, [String(Math.round(p.key))]); }
    else { for (; t < p.t; t++) left *= 1 - 1 / (2 * p.N); const key = p.ask === 'F' ? 1 - left : left; if (!near(p.key, key, 1e-9)) bad(`key ${p.key}, counted ${key}`); typed(p.key, [key.toFixed(2)]); }
  } else if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
    if (p.type === 'cause') { // the answer read from the table alone
      const d = p.b.map((x, i) => x - p.a[i]), up = d.filter(x => x > 0.05).length, down = d.filter(x => x < -0.05).length, sp = l => Math.max(...l) - Math.min(...l);
      const key = Math.max(...p.a) === 0 ? 'mut' : up === 4 || down === 4 ? 'sel' : sp(p.b) < sp(p.a) * 0.2 ? 'flow' : up && down && sp(p.b) > sp(p.a) + 0.3 ? 'drift' : '?';
      if (key !== p.answer) bad(`key ${p.answer}, the table says ${key}`); if (key === 'flow' && Math.abs(avg(p.a) - avg(p.b)) > 0.01) bad('the average moved'); if (key === 'drift' && Math.abs(avg(p.a) - avg(p.b)) > 0.14) bad('the average moved too far for a clean case');
    }
  } else if (p.type === 'make') {
    if (p.on === 'net') {
      const ok = (a, b) => { const g = [a, b].map(x => 25 * 2 * (x / 5) * (1 - x / 5)), c = count([a / 5, b / 5]); return near(c.p, p.mean, 1e-9) && near(Math.round(50 * c.ht - g[0] - g[1]), p.miss); }; let n = 0;
      for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const g = X.check(p, { a, b }); if (g.ok !== ok(a, b)) bad(`${a} ${b} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); n += g.ok; } if (n !== p.ways || !n) bad(`${n} ways, says ${p.ways}`); if (ok(p.start.a, p.start.b)) bad('the start already does it');
    } else if (p.few) { // the fewest visitors that keep the settled value, as shown, at or below the limit
      const val = V => { const e = X.expected(p.N, V, 1200); return +((e.at(-1).F + e.at(-2).F) / 2).toFixed(2); }, first = X.VS.filter(V => V && val(V) <= p.lim)[0]; if (first !== p.way.V) bad(`fewest visitors ${p.way.V}, solved ${first}`);
      let n = 0; for (const N of X.NS) for (const V of X.VS) { const g = X.check(p, { N, V }); if (g.ok) n++; else if (!g.why[0]) bad('no reason'); } if (n !== 1 || !X.check(p, p.way).ok) bad(`${n} settings pass`); if (X.check(p, p.start).ok) bad('the start already does it');
    } else {
      let best = null; for (const N of X.NS) for (const V of X.VS) if (V && near(V / N, p.m)) { const f = X.longRun(N, V); if (!best || (p.hi ? f > best.f : f < best.f)) best = { N, V, f }; }
      if (!best || best.N !== p.way.N || best.V !== p.way.V) bad('not the best setting'); let n = 0; for (const N of X.NS) for (const V of X.VS) { const g = X.check(p, { N, V }); if (g.ok) n++; else if (!g.why[0]) bad('no reason'); } if (n !== 1 || !X.check(p, p.way).ok) bad(`${n} settings pass`); if (X.check(p, p.start).ok) bad('the start already does it');
    }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('island-drift-lab');
  if (data.slug !== 'island-drift-lab') errs.push(`slug "${data.slug}"`);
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
