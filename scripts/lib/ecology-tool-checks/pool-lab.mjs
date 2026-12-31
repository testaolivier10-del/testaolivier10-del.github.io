/* Validator for ecology/data/tools/pool-lab.json (Pool Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: numbers are read
   from the words or the table the student sees, curves are added up in small steps, and a leaking pool is stepped day by day. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d|\d\.\d{7}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const N = s => +s.replace(/,/g, '');
const strip = t => t.replace(/<[^>]+>/g, '');

/* a value on straight pieces, written apart from the model's own */
const on = (c, t) => { let k = 0; while (k < c.length - 2 && t > c[k + 1][0]) k++; const [a, b] = [c[k], c[k + 1]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); };
/* a pool that loses 1/T of itself, in small steps (midpoint) */
export function leak(S, inflow, T, t, n = 4000) { const h = t / n; for (let i = 0; i < n; i++) { const k = inflow((i + 0.5) * h) - (S + (inflow(i * h) - S / T) * h / 2) / T; S += k * h; } return S; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('pool-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(strip(t))) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (q.key !== undefined && !q.options) {
    for (const s of [String(q.key), q.key + ' ' + q.unit, X.num(q.key)]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, ' ').blank || !X.check(p, 'many').blank) bad('an empty box is graded');
    for (const s of q.slips) { const g = X.check(p, String(+s.value.toPrecision(8))); if (g.ok || g.why[0] !== s.why && !q.slips.some(z => z.why === g.why[0])) bad(`slip ${s.value} is not named: ${g.why}`); }
  }
  const t = strip(q.todo), ask = strip(q.text);
  if (q.type === 'peak' || q.type === 'now') {
    const net = u => on(q.I, u) - on(q.O, u); let S = 0; const V = [0]; for (let i = 1; i <= q.n * 100; i++) { S += net((i - 0.5) / 100) * 0.01; V.push(S); }
    for (const c of [q.I, q.O]) if (c.some(v => v[1] <= 0)) bad('a flux is not positive');
    if (q.type === 'peak') { const best = V.reduce((b, v, i) => (q.low ? v < V[b] : v > V[b]) ? i : b, 0) / 100; if (!near(best, +q.answer, 0.011)) bad(`key ${q.answer}, added up ${best}`); const top = q.I.reduce((a, v) => (q.low ? v[1] < a[1] : v[1] > a[1]) ? v : a)[0]; if (near(top, +q.answer, 0.9)) bad('the inflow turns where the pool does'); if (/least/.test(ask) !== !!q.low) bad('largest or smallest'); }
    else { const u = q.at, d = net(u), a = net(u - 1) < d - 1e-9, z = net(u + 1) > d + 1e-9, k = near(d, 0, 1e-5 * on(q.I, u)) ? 'same' : d < 0 ? 'down' : a && z ? 'fast' : !a && !z ? 'slow' : '?'; if (k !== q.answer) bad(`key ${q.answer}, found ${k}`); if (k !== 'same' && Math.abs(d) < 0.05 * Math.max(on(q.I, u), on(q.O, u))) bad('too close to tell on the picture'); if (!ask.includes('year ' + u)) bad('year'); }
  } else if (q.type === 'change') {
    const S0 = N(ask.match(/there are ([\d,]+)/)[1]), end = q.table.rows.reduce((s, r) => s + N(r[1]) - N(r[2]), S0); if (!near(end, q.key)) bad(`key ${q.key}, added up ${end}`); let run = S0; for (const r of q.table.rows) { run += N(r[1]) - N(r[2]); if (run <= 0) bad('the pool runs empty'); }
  } else if (q.type === 'time') {
    const u = q.w.unit.replace('/', '\\/'), hold = t.match(new RegExp(`holds ([\\d,.]+) ${u}`)), fl = [...t.matchAll(new RegExp(`(?:brings|takes in|add) ([\\d,.]+) ${u} a`, 'g'))].map(m => N(m[1])).reduce((a, b) => a + b, 0), T = t.match(/residence time is ([\d,.]*\d)/);
    const key = q.ask === 'S' ? fl * N(T[1]) : q.ask === 'F' ? N(hold[1]) / N(T[1]) : N(hold[1]) / fl; if (!near(key, q.key, Math.abs(key) * 1e-9)) bad(`key ${q.key}, solved ${key}`);
  } else if (q.type === 'settle') {
    const S = N(t.match(/steady at ([\d,.]*\d)/)[1]), F = N(t.match(/with ([\d,.]*\d)/)[1]), F2 = N(ask.match(/to ([\d,.]*\d)/)[1]), T = S / F, e = leak(S, () => F2, T, 25 * T); if (!near(e / q.key, 1, 1e-4)) bad(`key ${q.key}, settled at ${e}`); if (/rises/.test(ask) !== q.key > S) bad('rises or falls');
  } else if (q.type === 'left') {
    const S = N(t.match(/holds ([\d,.]*\d)/)[1]), F = N(t.match(/and ([\d,.]*\d)/)[1]), when = N(ask.match(/after ([\d,.]*\d)/)[1]), l = leak(100, () => 0, S / F, when), key = /gone/.test(ask) ? 100 - l : l; if (!near(key, q.key, 0.06)) bad(`key ${q.key}, stepped ${key}`); if (!X.check(p, (q.key / 100).toFixed(3)).ok) bad('a share is graded wrong');
  } else if (q.type === 'first') {
    const m = [...t.matchAll(/ ([AB]) holds ([\d,.]*\d) \S+ and ([\d,.]*\d)/g)].map(x => [x[1], N(x[2]) / N(x[3])]); const k = near(m[0][1], m[1][1]) ? 'same' : m[0][1] < m[1][1] ? 'A' : 'B'; if (m.length !== 2 || k !== q.answer) bad(`key ${q.answer}, solved ${k}`);
  } else bad('unknown type');
  if (q.options) { if (q.options.length !== 4 || new Set(q.options.map(o => o.t)).size !== 4) bad('not four different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('pool-lab');
  if (data.slug !== 'pool-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
