/* Validator for ecology/data/tools/harvest-lab.json (Harvest Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: the numbers are
   read from the words the student sees, and what becomes of a stock is found by letting it run year after year, never from the formula of the balance points. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d|\{\}|\d\.\d{5}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const N = s => +s.replace(/,/g, '').replace('−', '-');
const strip = t => t.replace(/<[^>]+>/g, '');

/* the stock after many years, in small plain steps. H tonnes and E of the stock are landed each year */
export function run(r, K, n, H = 0, E = 0, T = 400, h = 0.005) { for (let i = 0; i < T / h; i++) { const d = r * n - r * n * n / K - H - E * n; n += d * h; if (n <= K * 1e-4) return 0; if (Math.abs(d) < K * 1e-10) break; } return n; }
/* the sizes at which a yearly catch H just equals the growth, by looking at every size (K / 200,000 apart) */
export function meets(r, K, H) { const L = [], f = n => r * n * (1 - n / K) - H, d = K / 200000; for (let i = 0; i < 200000; i++) { const a = f(i * d), b = f((i + 1) * d); if (a === 0 || a * b < 0) L.push(i * d + d * Math.abs(a) / (Math.abs(a) + Math.abs(b) || 1)); } return L; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('harvest-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(strip(t))) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (!q.options) {
    for (const s of [String(q.key), q.key + ' ' + q.unit, 'N = ' + q.key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, ' ').blank || !X.check(p, 'many').blank) bad('an empty box is graded');
    if (q.slips.length < 2) bad('fewer than two slips');
    for (const s of q.slips) { const g = X.check(p, String(+s.value.toFixed(5))); if (g.ok || !q.slips.some(z => z.why === g.why[0])) bad(`slip ${s.value} is not named: ${g.why}`); }
  }
  const t = strip(q.todo), ask = strip(q.text), f = t.match(/r = ([\d.]*\d)/), k = t.match(/K = ([\d.,]*\d)/), r = f && +f[1], K = k && N(k[1]), one = (s, re) => { const m = s.match(re); return m ? N(m[1]) : NaN; }, half = q.unit === '%' ? 0.051 : 0.051;
  let key;
  if (q.type === 'read') {
    const n = one(ask, /stand at ([\d,.]*\d) t/), H = one(ask, /year ([\d,.]*\d) t are/), e = run(r, K, n, H); key = !e ? 'gone' : e > n ? 'up' : 'dn'; if (key !== q.answer) bad(`key ${q.answer}, ran to ${e}`);
    const o = q.options.find(o => o.key === q.answer).t.match(/settles at ([\d,.]*\d)/); if (o && !near(N(o[1]), e, K * 1e-3)) bad(`settles at ${e}, not ${o[1]}`); if (Math.abs(r * n * (1 - n / K) - H) < H * 0.02) bad('almost on the line');
  } else if (q.type === 'grow') { const n = one(ask, /at ([\d,.]*\d) t/), a = run(r, K, n, 0, 0, 1e-4, 1e-4); key = (a - n) / 1e-4; if (!near(key, q.key, q.key * 1e-3 + 1e-3)) bad(`key ${q.key}, grew ${key}`); }
  else if (q.type === 'msy') {
    if (q.ask === 'K') { const Y = one(ask, /is ([\d,.]*\d) t a year/), top = K0 => { let m = 0; for (let i = 0; i <= 1000; i++) m = Math.max(m, r * i * K0 / 1000 * (1 - i / 1000)); return m; }; if (!near(top(q.key), Y, Y * 1e-6)) bad(`K ${q.key} gives ${top(q.key)}`); }
    else { let m = 0, at = 0; for (let i = 0; i <= 2000; i++) { const g = r * i * K / 2000 * (1 - i / 2000); if (g > m) { m = g; at = i * K / 2000; } } key = q.ask === 'Y' ? m : q.ask === 'N' ? at : m / at * 100; if (!near(key, q.key, 1e-6 * K)) bad(`key ${q.key}, found ${key}`); }
    if ((q.ask === 'Y') !== /largest catch the/.test(ask) || (q.ask === 'E') !== /share/.test(ask)) bad('asks for something else');
  } else if (q.type === 'bal') {
    const H = one(t, /Quota: ([\d,.]*\d) t/), L = meets(r, K, H); if (L.length !== 2) return bad(`${L.length} balance points`); const up = run(r, K, K, H); if (!near(up, L[1], K * 1e-3)) bad('the upper point does not hold');
    if (run(r, K, L[0] * 0.97, H) || !near(run(r, K, L[0] * 1.03, H), L[1], K * 1e-3)) bad('the lower point is no tipping point'); key = /settle/.test(ask) ? L[1] : /no longer recover/.test(ask) ? L[0] : (1 - L[0] / L[1]) * 100; if (!near(key, q.key, Math.max(half, q.key * 1e-3))) bad(`key ${q.key}, found ${key}`);
    const g = t.match(/One of them is ([\d,.]*\d)/), s = t.match(/steady at ([\d,.]*\d)/); if (g && !near(N(g[1]), /settle/.test(ask) ? L[0] : L[1], K * 1e-3) || s && !near(N(s[1]), L[1], K * 1e-3)) bad('the given point is wrong');
  } else if (q.type === 'share') { const m = t.match(/Each of (\d+) boats takes ([\d.]*\d)%/), E = m[1] * m[2] / 100, e = run(r, K, K, 0, E, 2000); key = /landed/.test(ask) ? E * e : e; if (!near(key, q.key, Math.max(1e-3, q.key * 1e-4))) bad(`key ${q.key}, ran to ${key}`); }
  else if (q.type === 'rule') { const n = one(ask, /left ([\d,.]*\d) t/), H = one(t, /lands ([\d,.]*\d) t every/), E = one(t, /lands ([\d.]*\d)%/) / 100, a = run(r, K, n, H, 0, 600) > 0, b = run(r, K, n, 0, E, 600) > K * 0.01; key = a && b ? 'both' : a ? 'A' : b ? 'B' : 'none'; if (key !== q.answer) bad(`key ${q.answer}, ran ${key}`); if (Math.abs(r * n * (1 - n / K) - H) < H * 0.03) bad('Bay A is a near thing'); }
  else if (q.type === 'books') {
    const m = t.match(/(fell|rose) from ([\d,]*\d) to ([\d,]*\d) t/), C = one(t, /([\d,]*\d) t (?:were|are) landed/), g = one(t, /adde?d?s? ([\d,]*\d) t/); if (m && (m[1] === 'fell') !== (N(m[3]) < N(m[2]))) bad('fell or rose');
    key = q.ask === 'next' ? one(t, /at ([\d,]*\d) t\./) + g - C : q.ask === 'catch' ? N(m[2]) + g - N(m[3]) : N(m[3]) - N(m[2]) + C; if (key !== q.key) bad(`key ${q.key}, solved ${key}`);
  } else bad('unknown type');
  if (q.options) { if (q.options.length !== 4 || new Set(q.options.map(o => o.t)).size !== 4) bad('not four different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('harvest-lab');
  if (data.slug !== 'harvest-lab') errs.push(`slug "${data.slug}"`);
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
