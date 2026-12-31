/* Validator for ecology/data/tools/life-stage-lab.json (Life Stage Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: numbers are read from the
   words the student sees (and the matrix from the picture's own boxes); λ is found by moving a population ahead, for "What matters most" year of age by year of age. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d|\{\}|\d\.\d{6}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const strip = t => t.replace(/<[^>]+>/g, '');
const N = s => +s.replace(/,/g, '').replace('−', '-');

/* one year ahead, person by person of the matrix: every column hands out its members */
export function ahead(A, n) { const z = n.map(() => 0); for (let from = 0; from < n.length; from++) for (let to = 0; to < n.length; to++) z[to] += n[from] * A[to][from]; return z; }
/* the yearly factor after many years, averaged over a stretch so that a matrix that swings is read rightly */
export function factor(A, n = A.map(() => 1), T = 3000, W = 240) { let k = 0, at = 0; for (let t = 0; t < T; t++) { n = ahead(A, n); const s = n.reduce((a, b) => a + b, 0); k += Math.log(s); n = n.map(x => x / s); if (t === T - W - 1) at = k; } return Math.exp((k - at) / W); }
/* a life written out by age: first year s0, then d juvenile years with sj, then breeders with sa and F young */
export function byAge(s0, d, sj, sa, F) { const m = d + 2, A = Array.from({ length: m }, () => Array(m).fill(0)); A[1][0] = s0; for (let i = 1; i <= d; i++) A[i + 1][i] = sj; A[m - 1][m - 1] = sa; A[0][m - 1] = F; return A; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('life-stage-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(strip(t))) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (!q.options) {
    for (const s of [String(q.key), q.key + ' ' + q.unit, 'λ = ' + q.key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, ' ').blank || !X.check(p, 'many').blank) bad('an empty box is graded');
    if (!q.slips.length) bad('no slips');
    for (const s of q.slips) { const g = X.check(p, String(+s.value.toFixed(5))); if (g.ok || !q.slips.some(z => z.why === g.why[0])) bad(`slip ${s.value} is not named: ${g.why}`); }
  }
  const t = strip(q.todo), ask = strip(q.text), one = (s, re) => { const m = s.match(re); return m ? N(m[1]) : NaN; };
  let key;
  if (q.type === 'next') { const n = t.match(/(\d+) young, (\d+) juveniles and (\d+) adults/).slice(1).map(Number), z = ahead(q.A, n), i = ['young', 'juveniles', 'adults'].findIndex(k => ask.includes('many ' + k)); key = i < 0 ? z[0] + z[1] + z[2] : z[i]; if (!near(key, q.key, 1e-6)) bad(`key ${q.key}, moved ${key}`); if (i < 0 && !/in all/.test(ask)) bad('asks for something else'); if (n.join() !== q.n.join()) bad('the picture shows other numbers'); }
  else if (q.type === 'box') {
    const v = one(ask, /box, ([\d.]*\d), say/), [to, from] = q.b, S = ['young', 'juveniles', 'adults']; if (v !== q.A[to][from]) bad('another box is marked'); const o = q.options.find(o => o.key === q.answer).t; const re = to === 0 ? new RegExp(`^Each of the ${S[from]} adds ${v} young`) : new RegExp(`^${+(v * 100).toFixed(4)}% of the ${S[from]} live and are (still )?${S[to]} next year`); if (!re.test(o)) bad('the answer says something else: ' + o);
    const others = q.options.filter(o => o.key !== q.answer).map(o => o.t); if (others.some(x => re.test(x))) bad('two right answers'); for (const x of others) { const d = x.match(/^([\d.]+)% of the (\w+) die/); if (d) { const c = S.indexOf(d[2]), dead = 100 * (1 - q.A[1][c] * (c < 2) - q.A[2][c]); if (near(dead, +d[1], 1e-6) && c === 1) bad('the share that dies is right as well'); } }
  } else if (q.type === 'grow') {
    if (q.ask === 'later') { const n = one(t, /^([\d,]*\d) /), l = one(t, /λ = ([\d.]*\d)/), y = one(ask, /after (\d+) years/); key = n; for (let i = 0; i < y; i++) key *= l; if (!near(key, q.key, 0.51)) bad(`key ${q.key}, ran ${key}`); }
    else if (q.ask === 'pc') { const l = one(t, /λ = ([\d.]*\d)/); if (!near(Math.abs(l * 100 - 100), q.key, 1e-6) || (l > 1) !== /grow/.test(ask)) bad(`key ${q.key} for λ ${l}`); }
    else if (q.ask === 'lam') { const m = t.match(/year ([\d,]*\d) .* became ([\d,]*\d)\./); if (!near(N(m[2]) / N(m[1]), q.key, 1e-6)) bad(`key ${q.key}`); }
    else { const n = one(t, /are ([\d,]*\d) /), l = one(t, /been ([\d.]*\d) all/), y = one(ask, /turtles there (\d+) years ago/) || one(ask, /(\d+) years ago/); key = n; for (let i = 0; i < y; i++) key /= l; if (!near(key, q.key, Math.max(0.6, q.key * 0.011))) bad(`key ${q.key}, ran back ${key}`); }
  } else if (q.type === 'steady') { const S = q.table.rows.map(r => r.map(N)); let n = q.n; for (let y = 0; y <= 14; y++) { const r = S.find(r => r[0] === y), s = n.reduce((a, b) => a + b, 0); if (r && !near(r[1], s, 0.51)) bad(`year ${y}: ${r[1]}, ran ${s}`); n = ahead(q.A, n); } const l = factor(q.A), a = S[S.length - 1][1] / S[S.length - 2][1]; if (!near(l, q.key, 0.0185)) bad(`key ${q.key}, λ ${l}`); if (!near(a, q.key, 0.0055)) bad(`the last step gives ${a}`); }
  else if (q.type === 'two') { const g = one(t, /chance of ([\d.]*\d)/), s = one(t, /([\d.]*\d)% of the adults/) / 100, F = q.ask === 'l' ? one(t, /adds ([\d.]*\d) young/) : q.key, l = factor([[0, F], [g, s]]); if (!near(l, q.ask === 'l' ? q.key : 1, 1e-4)) bad(`key ${q.key}, ran ${l}`); }
  else if (q.type === 'elas') {
    const E = Object.fromEntries(q.table.rows.map(r => [r[0].split(' ').pop().toLowerCase(), +r[1]])), pick = s => /births/i.test(s) ? E.births : /juveniles/.test(s) ? E.juveniles : E.adults; if (!near(E.births + E.juveniles + E.adults, 1, 1e-9)) bad('the elasticities do not add up to 1');
    if (q.ask === 'num') { const l = one(t, /λ = ([\d.]*\d)/), a = one(ask, /by (\d+)%/); key = l + l * pick(ask) * a / 100; if (!near(key, q.key, 0.00051)) bad(`key ${q.key}, solved ${key}`); }
    else { const m = t.match(/Plan A raises (.*?) by (\d+)%\. Plan B raises (.*?) by (\d+)%/), a = pick(m[1]) * m[2], b = pick(m[3]) * m[4]; key = near(a, b, 1e-9) ? 'same' : a > b ? 'A' : 'B'; if (key !== q.answer) bad(`key ${q.answer}, solved ${key}`); if (key !== 'same' && Math.abs(a - b) < 0.3) bad('a near thing'); }
  } else if (q.type === 'which') {
    const d = one(t, /juvenile for (\d+) years/) || 0, s0 = one(t, /([\d.]*\d)% of the young/) / 100, sj = one(t, /([\d.]*\d)% of the juveniles/) / 100 || 0, sa = one(t, /([\d.]*\d)% of the adults/) / 100, F = one(t, /adds ([\d.]*\d) young/), L = (a, b, c) => factor(byAge(s0, d, sj * a, sa * b, F * c), undefined, 1500), l = L(1, 1, 1), e = { j: d ? L(1.01, 1, 1) - l : -1, a: L(1, 1.01, 1) - l, b: L(1, 1, 1.01) - l }; key = Object.keys(e).sort((x, y) => e[y] - e[x])[0]; if (key !== q.answer) bad(`key ${q.answer}, year by year ${key} ${JSON.stringify(e)}`);
    if (!d !== !/juvenile/.test(q.options.map(o => o.t).join())) bad('juveniles among the answers of a life without them');
  } else bad('unknown type');
  if (q.options) { if (q.options.length !== (q.type === 'which' ? 3 : 4) || new Set(q.options.map(o => o.t)).size !== q.options.length) bad('not enough different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('life-stage-lab');
  if (data.slug !== 'life-stage-lab') errs.push(`slug "${data.slug}"`);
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
