/* Validator for microbiology/data/tools/growth-curve-lab.json (Growth Curve Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate
   code: closed formulas for growth, and an RK4 run of the flask (its own step and equations) for anything read off a curve. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));

/* The flask again: living cells, dead whole cells, food and hours starved, by RK4 on the published equations. */
export function flask(o, times, h = 0.004) {
  const g = o.g / 60, food = o.food ?? 1, lag = o.lag ?? 2, d = o.drug, sg = (x, w) => 1 / (1 + Math.exp(-x / w));
  const f = (t, [L, , R]) => {
    const ready = sg(t - lag, 0.06), eat = Math.max(R, 0) / (5e5 + Math.max(R, 0)), s = d ? sg(t - d.at - 0.12, 0.03) : 0, can = Math.log(2) / g * ready * eat;
    return { can, s, eat, ready, L };
  };
  const der = (t, y) => {
    const q = f(t, y), die = 0.23 * sg(y[3] - 8, 0.2) + (d?.type === 'kill' ? Math.log(10) * q.s : 0), pop = d?.type === 'burst' ? 2 * q.can * q.s : 0, born = q.can * (1 - q.s);
    return [(born - die - pop) * y[0], die * y[0], -born * y[0], q.ready * (1 - q.eat)];
  };
  let y = [o.N0 || 1e5, 0, 2e9 * food, 0], t = 0; const out = [], want = [...times].sort((a, b) => a - b);
  const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
  for (const T of want) {
    while (t < T - 1e-9) { const k = Math.min(h, T - t), a = der(t, y), b = der(t + k / 2, add(y, a, k / 2)), c = der(t + k / 2, add(y, b, k / 2)), e = der(t + k, add(y, c, k)); y = y.map((v, i) => v + k / 6 * (a[i] + 2 * b[i] + 2 * c[i] + e[i])); t += k; }
    out.push({ t: T, L: y[0], W: y[0] + y[1], food: y[2] / 2e9 });
  }
  return out;
}
const slope = (o, t) => { const [a, b] = flask(o, [Math.max(0, t - 0.25), t + 0.25]); return Math.log2(b.L / a.L) / (b.t - a.t); };
export const kindAt = (o, t) => { const k = slope(o, t), [a] = flask(o, [t]); return k > 0.3 ? 'log' : k < -0.1 ? 'death' : a.L > (o.N0 || 1e5) * 3 ? 'stationary' : 'lag'; };

export function recheck(p, w, errs, deep = true) {
  const { model: X } = runtime('growth-curve-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why])].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(p.type === 'measure' ? text.replace(/A and B/g, 'the points') : text)) // A and B are its two points
     bad('a text names an option by its place');
  if (/[–—]/.test(text)) bad('a dash in a text');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && !g.why[0])) bad(`${o.id} graded ${g.ok}`); }
  }
  if (p.type === 'measure') {
    const [a, b] = flask(p.cult, p.show), g = (b.t - a.t) * 60 / Math.log2(b.L / a.L);
    if (Math.abs(g / p.key - 1) > 0.03) bad(`the shown points give ${g.toFixed(1)} min, the key is ${p.key}`);
    if (p.show[0] < p.cult.lag || p.show[1] - p.show[0] < 1.4) bad('the shown points are not a good pair');
    const at = { A: p.show[0], B: p.show[1] }, n = Math.log2(b.L / a.L);
    if (!X.grade(p, { v: Math.round(g), ...at }).ok) bad('its own answer is graded wrong');
    if (!X.grade(p, { v: p.key / 60, unit: 'h', ...at }).ok) bad('the answer with "h" is graded wrong');
    for (const v of [p.key * 1.12, p.key * 0.88, (b.t - a.t) * 60 / (b.L / a.L)]) if (Math.abs(v / p.key - 1) > 0.06 && X.grade(p, { v, ...at }).ok) bad(`${v} graded right`);
    if (Math.abs(n / p.key - 1) > 0.06 && X.grade(p, { v: n, ...at }).ok) bad('n graded right');
  } else if (p.type === 'count') {
    let N = p.a; for (let i = 0; i < p.n; i++) N += N;
    if (N !== p.key || Math.abs(p.t * 60 - p.n * p.g) > 1e-9) bad(`key ${p.key}, doubling by hand gives ${N}`);
    const [e] = flask(p.cult, [p.t]); if (Math.abs(e.L / N - 1) > 0.05) bad(`the drawn curve ends at ${e.L}`);
    if (N > 1e9 || p.t > 30) bad('more than the flask can feed'); if (!X.grade(p, { v: N }).ok) bad('graded wrong');
    for (const v of [N * 2, N / 2, 2 ** p.n, p.a * p.n]) { const g = X.grade(p, { v }); if (g.ok || !g.why[0]) bad(`${v} graded ${g.ok}`); }
  } else if (p.type === 'lag') {
    const L = p.pts.at(-1), back = L[0] - Math.log2(L[1] / p.pts[0][1]) * p.cult.g / 60;
    if (Math.abs(back - p.key) > 0.06) bad(`the counts give ${back.toFixed(2)} h, the key is ${p.key}`);
    if (p.pts.filter(x => x[0] > p.key).length < 3) bad('fewer than three rising counts');
    for (const [t, N] of p.pts) { const [e] = flask(p.cult, [t]); if (Math.abs(e.L / N - 1) > 0.16) bad(`the dot at ${t} h is off the drawn curve`); }
    if (!X.grade(p, { v: p.key }).ok || !X.grade(p, { v: p.key * 60, unit: 'min' }).ok) bad('graded wrong');
    for (const v of [p.key - 0.5, p.key + 0.5]) if (X.grade(p, { v }).ok || !X.grade(p, { v }).why[0]) bad(`${v} graded right`);
  } else if (p.type === 'phase') {
    const k = deep ? kindAt(p.cult, p.mark) : p.answer; if (k !== p.answer) bad(`the flask is in ${k} at ${p.mark} h, the key says ${p.answer}`);
  } else if (p.type === 'change') {
    const a = p.first, b = p.cult, is = { fast: b.g < a.g, slow: b.g > a.g, rich: b.food === a.food * 4, poor: b.food === a.food / 4, late: b.lag > a.lag, early: b.lag < a.lag, stop: b.drug?.type === 'stop', kill: b.drug?.type === 'kill' };
    const t = Object.keys(is).filter(k => is[k]); if (t.length !== 1 || t[0] !== p.answer) bad(`really changed: ${t}`);
    if (deep) { const A = flask(a, [2, 4, 6, 8, 10, 12, 16]), B = flask(b, [2, 4, 6, 8, 10, 12, 16]); if (!A.some((x, i) => Math.abs(Math.log10(x.L / B[i].L)) > 0.45)) bad('the two curves look the same'); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('growth-curve-lab');
  if (data.slug !== 'growth-curve-lab') errs.push(`slug "${data.slug}" must be "growth-curve-lab"`);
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
      recheck(p, w, errs, i <= 40);
      if (errs.length > before) break;
    }
  }
  return errs;
}
