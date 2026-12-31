/* Validator for ecology/data/tools/crowding-lab.json (Crowding Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: the lines are
   read from the words the student sees, K is found by walking N up until deaths catch births, and "what happens next" by stepping years. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

/* "Births per head: 0.7 − 0.00625N. Deaths per head: 0.2 + 0.00625N." */
export function readLines(text) {
  const t = text.replace(/<[^>]+>/g, ''), one = w => { const m = t.match(new RegExp(w + ': ([\\d.]*\\d)(?: ([−+]) ([\\d.]*\\d)N)?')); return m && [+m[1], m[3] ? (m[2] === '−' ? -1 : 1) * +m[3] : 0]; };
  const b = one('Births(?: per head)?'), d = one('Deaths(?: per head)?'); return b && d && { b: n => Math.max(0, b[0] + b[1] * n), d: n => d[0] + d[1] * n, raw: [b, d] };
}
export function meet(L, hi = 5000) { if (L.b(0) <= L.d(0)) return 0; let a = 0, z = hi; if (L.b(z) > L.d(z)) return null; for (let i = 0; i < 80; i++) { const m = (a + z) / 2; if (L.b(m) > L.d(m)) a = m; else z = m; } return (a + z) / 2; }
export function years(L, n, t = 400, dt = 0.02) { for (let i = 0; i < t / dt && n < 1e6; i++) { const g = x => (L.b(x) - L.d(x)) * x; n += g(n + g(n) * dt / 2) * dt; } return n; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('crowding-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  const typed = key => { for (const s of [String(key), String(key).replace('-', '−'), key + ' ' + q.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`); if (!X.check(p, ' ').blank) bad('an empty box is graded'); for (const s of q.slips) { const g = X.check(p, String(+s.value.toFixed(5))); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); } };
  if (q.L) { const L = { b: n => X.b(q.L, n), d: n => X.d(q.L, n) }; if (q.K != null && !near(meet(L), q.K, 1e-3)) bad(`K ${q.K}, found ${meet(L)}`); }
  if (q.type === 'k') { const L = readLines(q.todo), k = meet(L); if (!near(k, q.key, 1e-3)) bad(`key ${q.key}, solved ${k}`); typed(q.key); if (!q.hideK || !q.noX) bad('the picture shows the answer'); }
  else if (q.type === 'shift') {
    const L = readLines(q.todo), m = q.text.match(/adds? ([\d.]*\d) to (births|the death)/), sl = q.text.match(/(lowers|raises) (births|deaths) per head by ([\d.]*\d)/); let [b, d] = L.raw.map(x => x.slice());
    if (m) { if (m[2] === 'births') b[0] += +m[1]; else d[0] += +m[1]; } else if (sl) { if (sl[2] === 'births') b[1] = -sl[3]; else d[1] = +sl[3]; } else bad('no change in the words');
    const k = meet({ b: n => Math.max(0, b[0] + b[1] * n), d: n => d[0] + d[1] * n }); if (!near(k, q.key, 1e-2)) bad(`key ${q.key}, solved ${k}`); if (q.key === q.K) bad('K does not move'); typed(q.key);
  } else if (q.type === 'gain') {
    const L = readLines(q.todo), n = +q.text.match(/<b>(\d+)/)[1], g = L.b(n) - L.d(n), key = q.ask === 'tot' ? g * n : q.ask === 'per' ? g : L.b(n) * n; if (!near(key, q.key, 1e-5)) bad(`key ${q.key}, solved ${key}`); typed(q.key); if (X.check(p, String(-q.key)).ok) bad('the wrong sign passes');
  } else if (q.type === 'fast') {
    const f = q.options.map(o => { const n = parseInt(o.key, 10), g = X.b(q.L, n) - X.d(q.L, n); return [q.per ? g : g * n, o.key]; }).sort((a, b) => b[0] - a[0]); if (f[0][1] !== q.answer) bad(`key ${q.answer}, solved ${f[0][1]}`); if (f[0][0] - f[1][0] < 0.03 * Math.abs(f[0][0])) bad('two answers are too close');
  } else if (q.type === 'next') {
    const L = { b: n => X.b(q.L, n), d: n => X.d(q.L, n) }, e = years(L, q.N), k = near(e, q.N, 0.01) ? 'same' : e >= 1e5 ? 'end' : e < 0.5 ? 'out' : e > q.N ? 'up' : 'dn'; if (k !== q.answer) bad(`key ${q.answer}, solved ${k} (${q.N} to ${e})`);
  } else if (q.type === 'which') {
    const dep = q.rows.filter(r => !near(r.a / q.S, r.z / q.C, 0.015)).map(r => r.name); if (dep.sort().join() !== q.key.slice().sort().join()) bad(`key ${q.key}, solved ${dep}`); if (!dep.length) bad('nothing depends on density'); if (q.rows.some(r => r.z < r.a)) bad('fewer deaths in the crowd');
    if (q.rows.reduce((t, r) => t + r.z, 0) >= q.C || q.rows.reduce((t, r) => t + r.a, 0) >= q.S) bad('more die than live there'); if (!X.check(p, q.key.slice().reverse()).ok) bad('right marks graded wrong'); if (!X.check(p, []).blank) bad('blank graded'); for (const r of q.rows) { const a = q.key.includes(r.name) ? q.key.filter(x => x !== r.name) : [...q.key, r.name]; if (!a.length) continue; const g = X.check(p, a); if (g.ok || !g.why[0]) bad('a wrong mark is not named'); }
  } else bad('unknown type');
  if (q.options) { if (q.options.length !== 4 || new Set(q.options.map(o => o.t)).size !== 4) bad('not four different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('crowding-lab');
  if (data.slug !== 'crowding-lab') errs.push(`slug "${data.slug}"`);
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
