/* Validator for ecology/data/tools/competition-lab.json (Competition Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: the four numbers are
   read from the words the student sees, and who stays is found by letting both species run for a long time, never from the rule about the lines. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d|\{\}|\d\.\d{5}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const N = s => +s.replace(/,/g, '').replace('−', '-');

/* "Newt 1: K₁ = 90, α₁₂ = 1.5. Newt 2: K₂ = 80, α₂₁ = 1.6." */
export function read(t) { const m = t.match(/K₁ = ([\d.,]*\d), α₁₂ = ([\d.]*\d)\..*?K₂ = ([\d.,]*\d), α₂₁ = ([\d.]*\d)\./); return m && { K1: N(m[1]), a: +m[2], K2: N(m[3]), b: +m[4] }; }
/* both numbers after a long time, in small plain steps; r may differ */
export function run(q, x, y, r1 = 1, r2 = 1, T = 600, h = 0.01) { for (let i = 0; i < T / h; i++) { const dx = r1 * x * (1 - (x + q.a * y) / q.K1), dy = r2 * y * (1 - (y + q.b * x) / q.K2); x = Math.max(0, x + dx * h); y = Math.max(0, y + dy * h); if (Math.abs(dx) + Math.abs(dy) < 1e-9) break; } return [x < 0.01 ? 0 : x, y < 0.01 ? 0 : y]; }
const who = e => (e[0] ? '1' : '') + (e[1] ? '2' : '');
/* who stays, from a start with much of each */
export function fate(q) { const A = who(run(q, q.K1, q.K2 * 0.02)), B = who(run(q, q.K1 * 0.02, q.K2)); return A === B ? A === '12' ? 'both' : A : A === '1' && B === '2' ? 'first' : `${A}/${B}`; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('competition-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t.replace(/<[^>]+>/g, ''))) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (!q.options) {
    for (const s of [String(q.key), String(q.key).replace('-', '−'), q.key + ' ' + q.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, ' ').blank || !X.check(p, 'many').blank) bad('an empty box is graded');
    for (const s of q.slips) { const g = X.check(p, String(+s.value.toFixed(5))); if (g.ok || !q.slips.some(z => z.why === g.why[0])) bad(`slip ${s.value} is not named: ${g.why}`); }
  }
  const t = q.todo.replace(/<[^>]+>/g, ''), ask = q.text.replace(/<[^>]+>/g, ''), z = read(t);
  if (q.type !== 'line' && !z) return bad('the four numbers are not in the words: ' + t);
  if (q.type === 'move') { const n = [...ask.matchAll(/([\d,]*\d) of \w+ [12]/g)].map(m => N(m[1])), e = run(z, n[0], n[1], 1, 1, 0.001, 0.0005), k = (e[0] > n[0] ? '+' : '-') + (e[1] > n[1] ? '+' : '-'); if (k !== q.answer) bad(`key ${q.answer}, ran ${k}`); const a = (n[0] + z.a * n[1]) / z.K1, b = (n[1] + z.b * n[0]) / z.K2; if (Math.min(Math.abs(a - 1), Math.abs(b - 1)) < 0.09) bad('the point lies almost on a line'); }
  else if (q.type === 'room') { const m = t.match(/holds ([\d,]*\d) of \w+ 1 and ([\d,]*\d) of \w+ 2/), n = [N(m[1]), N(m[2])], i = +ask.match(/\w+ ([12])/)[1], K = i === 1 ? z.K1 : z.K2, used = i === 1 ? n[0] + z.a * n[1] : n[1] + z.b * n[0], r = t.match(/r = ([\d.]*\d)/), key = r ? +r[1] * n[i - 1] * (K - used) / K : K - used; if (!near(key, q.key, r ? 0.0501 : 1e-6)) bad(`key ${q.key}, solved ${key}`); if (X.check(p, String(-q.key)).ok) bad('the wrong sign passes'); }
  else if (q.type === 'line') {
    const i = +(q.ask === 'alpha' ? t.match(/line of \w+ ([12])/)[1] : ask.match(/line of \w+ ([12])/)[1]); let key;
    if (q.ask === 'alpha') { const m = t.match(/own axis at ([\d,.]*\d) and .* at ([\d,.]*\d)\./); key = N(m[1]) / N(m[2]); if (!ask.includes(i === 1 ? 'α₁₂' : 'α₂₁')) bad('the wrong α is asked for'); } else { const m = t.match(/K[₁₂] = ([\d,.]*\d), α[₁₂]+ = ([\d.]*\d)\./), j = +ask.match(/axis of \w+ ([12])/)[1]; key = i === j ? N(m[1]) : N(m[1]) / +m[2]; }
    if (!near(key, q.key, Math.abs(key) * 1e-3)) bad(`key ${q.key}, solved ${key}`);
  } else if (q.type === 'out') { const f = fate(z); if (f !== q.answer) bad(`key ${q.answer}, ran ${f}`); }
  else if (q.type === 'cross') { const i = +ask.match(/\w+ ([12]) settle/)[1]; for (const s of [[2, z.K2], [z.K1, 2]]) { const e = run(z, ...s, 1, 1, 2000); if (!near(e[i - 1], q.key, Math.max(0.01, q.key * 1e-3))) bad(`key ${q.key}, settled at ${e}`); } }
  else if (q.type === 'start') {
    const m = t.match(/A starts with (\d+) and (\d+), \w+ B with (\d+) and (\d+)/).slice(1).map(Number); for (const r of [[1, 1], [1.5, 1], [1, 1.5]]) { const A = who(run(z, m[0], m[1], ...r, 900)), B = who(run(z, m[2], m[3], ...r, 900)), k = A === B ? A === '12' ? 'both' : A : A === '1' && B === '2' ? 'first' : `${A}/${B}`; if (k !== q.answer) bad(`key ${q.answer}, ran ${k} with r ${r}`); }
  } else if (q.type === 'save') {
    const L = +ask.match(/^\w+ ([12]) loses/)[1], stays = (v, x, y, ...r) => who(run(v, x, y, ...r)).includes(String(L)), few = v => L === 1 ? [v.K1 * 0.02, v.K2] : [v.K1, v.K2 * 0.02]; if (stays(z, ...few(z)) || fate(z) !== String(3 - L)) bad('it does not lose');
    const map = { 'K₁': 'K1', 'K₂': 'K2', 'α₁₂': 'a', 'α₂₁': 'b' };
    for (const o of q.options) { const m = o.t.match(/^(K₁|K₂|α₁₂|α₂₁) (rises|falls) to ([\d,.]*\d)$/); let ok; if (m) { const v = { ...z, [map[m[1]]]: N(m[3]) }; if ((m[2] === 'rises') !== (v[map[m[1]]] > z[map[m[1]]])) bad('rises or falls: ' + o.t); ok = stays(v, ...few(v)); } else if (/breeds/.test(o.t)) ok = stays(z, ...few(z), L === 1 ? 3 : 1, L === 2 ? 3 : 1); else if (/start/i.test(o.t)) ok = stays(z, ...(L === 1 ? [z.K1 * 0.5, z.K2 * 0.05] : [z.K1 * 0.05, z.K2 * 0.5])); else bad('unknown change ' + o.t); if (ok !== (o.key === q.answer)) bad(`"${o.t}": stays ${ok}, key ${q.answer}`); }
  } else bad('unknown type');
  if (q.options) { if (q.options.length !== 4 || new Set(q.options.map(o => o.t)).size !== 4) bad('not four different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('competition-lab');
  if (data.slug !== 'competition-lab') errs.push(`slug "${data.slug}"`);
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
