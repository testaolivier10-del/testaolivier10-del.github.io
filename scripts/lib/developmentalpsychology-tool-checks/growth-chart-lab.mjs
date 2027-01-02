/* Validator for developmentalpsychology/data/tools/growth-chart-lab.json (Growth Chart Lab), run by
   check-developmentalpsychology-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type,
   each solved again here from what the picture shows, with this file's own normal curve and its own reading of a path. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{4}/;
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const V = [0, 2, 4, 6, 9, 12];

/* our own normal curve: a plain sum of thin strips from the middle outward */
export function cdf(z) { const n = 2000, h = z / n; let s = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) * h; s += Math.exp(-x * x / 2); } return 0.5 + s * h / Math.sqrt(2 * Math.PI); }
const zc = new Map();
export function inv(p) { if (zc.has(p)) return zc.get(p); let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (cdf(m) * 100 < p) a = m; else b = m; } zc.set(p, (a + b) / 2); return (a + b) / 2; }
/* a value from the WHO table by the published formula */
export function kg(X, meas, sex, month, p) { const [L, M, S] = X.LMS[meas][sex][month]; return M * (1 + L * S * inv(p)) ** (1 / L); }
/* does the last visit ask for a closer look? NICE NG75 1.2.1, spaces of two thirds of an SD, from the highest earlier visit */
export function look(path) { const z = path.map(inv), last = z.at(-1), fall = (Math.max(...z) - last) * 1.5, need = path[0] < 9 ? 1 : path[0] > 91 ? 3 : 2; return { look: path.at(-1) < 2 || fall >= need, fall, need }; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('growth-chart-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(normal|abnormal|too (small|big|fat|thin)|obese|failure)\b/i.test(t || ''))) bad('a word that judges a baby');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = key => {
    if (!near(p.key, key, 1e-3)) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(p.key), 'about ' + p.key.toFixed(2)]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', ' ']) if (!X.check(p, s).blank) bad('an empty box is graded'); if (!X.check(p, 'many').blank) bad('a word is graded');
    for (const d of [2.5, -2.5]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'rank') {
    const k = p.k, N = p.N, said = [...p.text.matchAll(/(\d+)(?:st|nd|rd|th)/g)].map(m => +m[1]); let key;
    if (p.ask === 'between') key = (said[1] - said[0]) * N / 100; else if (p.ask === 'pct') { const m = /(\d+) of them (weighs|weigh|are|is) (less|more|shorter|longer)/.exec(p.text); const c = +m[1]; key = 100 * (/more|longer/.test(m[3]) ? N - c : c) / N; } else key = p.ask === 'less' ? said[0] * N / 100 : N - said[0] * N / 100;
    if (!Number.isInteger(k) || k < 1 || k >= N) bad('place in line'); if (p.ask !== 'pct' && !near(key, Math.round(key))) bad('not a whole number of babies'); typed(key);
  } else if (p.type === 'read') {
    const i = V.indexOf(p.month), o = p.paths[0], v = q => kg(X, p.meas, p.sex, V[q], o.p[q]);
    if (p.ask === 'val') typed(v(i)); else if (p.ask === 'gain') { typed(v(o.only[1]) - v(o.only[0])); if (p.key <= 0) bad('no growth'); } else if (p.ask === 'more') typed(100 - o.p[i]); else if (p.answer !== 'c' + o.p[i]) bad('curve');
  } else if (p.type === 'path') {
    const [a, b] = p.paths.map(o => look(o.p)), key = a.look && b.look ? 'both' : a.look ? 'a' : b.look ? 'b' : 'none'; if (p.answer !== key) bad(`key ${p.answer}, solved ${key}`);
    for (const q of [a, b]) if (Math.abs(q.fall - q.need) < 0.24) bad('a path too close to the limit');
  } else if (p.type === 'both') {
    const W = look(p.w), L = look(p.l), z = p.w.map(inv), zl = p.l.map(inv), rng = q => Math.max(...q) - Math.min(...q), dip = Math.max(...z.slice(0, 3)) - Math.min(...z);
    const key = W.look ? (zl[0] - zl[5] > 0.6 ? 'slow' : 'thin') : dip > 1.2 && rng(z) > 1.2 ? 'dip' : p.l[5] > 75 && p.w[5] < 35 ? 'long' : p.l[5] < 20 && p.w[5] < 20 ? 'small' : '?'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`); if (L.look && p.answer !== 'slow') bad('length falls');
  } else if (p.type === 'mean') {
    if (p.id === 'sexes') { const f = (s) => X.pct(p.meas, s, p.month, p.x); if (!(f('g') > f('b') + 5)) bad('the girl is not higher'); const t = kg(X, p.meas, 'g', p.month, p.pg); if (!near(t, p.x, p.meas === 'w' ? 0.05 : 0.15)) bad('percentile of the girl'); }
    if (p.id === 'ages') { if (!(p.q1 > p.q2)) bad('the younger is not higher'); if (!near(kg(X, 'w', p.sex, p.month, p.q1), p.x, 0.08) || !near(kg(X, 'w', p.sex, p.m2, p.q2), p.x, 0.08)) bad('percentiles of the ages'); }
    if (p.id === 'say') { const t = p.options.find(o => o.key === 'ok').t; if (!t.includes(`About ${p.k} of 100`) || !p.text.includes(X.ord(p.k))) bad('the meaning'); }
  } else if (p.type === 'make') {
    const ok = path => p.goals.every(g => path[g.v] >= g.lo && path[g.v] <= g.hi); if (!ok(p.way)) bad('the shown path misses'); if (ok(p.start)) bad('the start already does it'); if (!X.check(p, p.way).ok) bad('the shown path is graded wrong');
    if (p.goals.some(g => !(g.lo <= g.hi && g.lo >= 1 && g.hi <= 99))) bad('a goal is empty'); for (const g of p.goals) for (const x of [g.lo - 1, g.hi + 1]) { if (x < 1 || x > 99) continue; const q = p.way.slice(); q[g.v] = x; const r = X.check(p, q); if (r.ok || !r.why[0]) bad('a dot outside is graded right'); }
    const l = look(p.way); if ((p.story === 'fall') !== l.look && p.story !== 'kg') bad('the story and the reading differ'); if (p.goals.some(g => g.x && !near(kg(X, 'w', p.sex, V[g.v], p.way[g.v]), g.x, 0.12))) bad('the weights');
  } else if (p.type !== 'read') bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('growth-chart-lab');
  if (data.slug !== 'growth-chart-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/not a grade/.test(data.intro)) errs.push('the intro must say that a percentile is not a grade');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
