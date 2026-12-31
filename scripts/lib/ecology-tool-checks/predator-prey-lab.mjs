/* Validator for ecology/data/tools/predator-prey-lab.json (Predator-Prey Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: numbers are read from the
   words the student sees; balances are found by looking for the place where nothing changes, and swings by running both species for a long time. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|-\d|\{\w*\}|\d\.\d{6}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const strip = t => t.replace(/<[^>]+>/g, '');

/* the change of both now. q: { r, K, a, h, c, m, R } */
export function push(q, x, y) { const open = Math.max(0, x - (q.R || 0)), eaten = q.a * open * y / (1 + q.a * (q.h || 0) * open), grow = q.K ? q.r * x - q.r * x * x / q.K : q.r * x; return [grow - eaten, q.c * eaten - q.m * y]; }
/* both numbers year by year, by the midpoint rule */
export function run(q, x, y, T, h = 0.004, each) { for (let i = 0; i < T / h; i++) { const [a, b] = push(q, x, y), X = Math.max(0, x + a * h / 2), Y = Math.max(0, y + b * h / 2), [c, d] = push(q, X, Y); x = Math.max(0, x + c * h); y = Math.max(0, y + d * h); if (each) each((i + 1) * h, x, y); } return [x, y]; }
/* the place where nothing changes: prey by halving on the growth of one predator, then predators by halving on the growth of the prey */
export function balance(q) { let a = (q.R || 0) + 1e-9, b = q.K || 1e6; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; push(q, m, 1)[1] > 0 ? b = m : a = m; } const x = (a + b) / 2; let l = 0, u = 1e6; for (let i = 0; i < 200; i++) { const m = (l + u) / 2; push(q, x, m)[0] > 0 ? l = m : u = m; } return [x, (l + u) / 2]; }
/* true when a small push away from the balance (3%) has died down after 22 long swings */
export function fades(q) { const [x, y] = balance(q), P = 2 * Math.PI / Math.sqrt(q.r * q.m) * 1.6; let l = 0; const T = 22 * P; run(q, x * 1.03, y, T, P / 700, (t, X) => { if (t > T - 4 * P) l = Math.max(l, Math.abs(X - x) / x); }); return l < 0.03; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('predator-prey-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p);
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...Object.values(q.whys || {}), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(strip(t))) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (!q.options) {
    for (const s of [String(q.key), q.key + ' ' + q.unit, 'N = ' + q.key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, ' ').blank || !X.check(p, 'many').blank) bad('an empty box is graded');
    if (!q.slips.length) bad('no slips');
    for (const s of q.slips) { const g = X.check(p, String(+s.value.toFixed(5))); if (g.ok || !q.slips.some(z => z.why === g.why[0])) bad(`slip ${s.value} is not named: ${g.why}`); }
  }
  const t = strip(q.todo), ask = strip(q.text), one = (s, re) => { const m = s.match(re); return m ? +m[1].replace(/,/g, '') : NaN; }, val = k => one(t, new RegExp(`\\b${k} = ([\\d.,]*\\d)`));
  if (q.type === 'next') { const n = ask.match(/are (\d+) \w+ and (\d+) \w+ now/), v = push(q.p, +n[1], +n[2]), k = v[0] > 0 ? v[1] > 0 ? '1' : '4' : v[1] > 0 ? '2' : '3'; if (k !== q.answer) bad(`key ${q.answer}, moves ${k}`); const o = q.options.find(o => o.key === k).t; if ((v[0] > 0) !== (/both grow/i.test(o) || new RegExp(q.w.prey + ' grow', 'i').test(o))) bad('the words say something else: ' + o); }
  else if (q.type === 'moment' || q.type === 'lag') {
    // the wave made again here from the place where the graph begins
    const f = X.fromId(q.f), W = f.W, L = []; run(q.p, W[0][1], W[0][2], q.T, 0.005, (t, x, y) => L.push([t, x, y])); const at = t => L[Math.max(0, Math.round(t / 0.005) - 1)], pk = j => { const a = []; for (let i = 1; i < L.length - 1; i++) if (L[i][j] > L[i - 1][j] && L[i][j] >= L[i + 1][j]) a.push(L[i][0]); return a; };
    for (const v of W) { const u = at(v[0]); if (v[0] > 0 && !near(u[1], v[1], Math.max(4, v[1] * 0.02))) { bad(`the drawn wave is off at ${v[0]}`); break; } }
    if (q.type === 'moment') { q.marks.forEach((m, i) => { const v = push(q.p, ...at(m).slice(1)), k = v[0] > 0 ? v[1] > 0 ? 1 : 4 : v[1] > 0 ? 2 : 3; if (('ABCD'[i] === q.answer) !== (k === q.ph)) bad(`mark ${'ABCD'[i]} is phase ${k}`); }); const u = ask.replace(/\?$/, ''); if (({ 1: /both grow/, 2: /already fall/, 3: /both fall/, 4: /grow again/ })[q.ph].test(u) !== true) bad('asks for something else'); }
    else { const a = pk(1), b = pk(2).filter(t => t > a[0]), key = q.ask === 'lag' ? b[0] - a[0] : a[1] - a[0]; if (!near(key, q.key, 0.16)) bad(`key ${q.key}, read ${key}`); }
  } else if (q.type === 'eq') { const f = one(ask, /death rate of ([\d.]*\d)/) || 0, z = { r: val('r') - f, a: val('a'), h: 0, c: val('c'), m: val('m') + f }, e = balance(z), key = new RegExp('many ' + q.w.prey).test(ask) ? e[0] : e[1]; if (!near(key, q.key, q.key * 1e-3 + 1e-3)) bad(`key ${q.key}, found ${key}`); }
  else if (q.type === 'change') {
    const s = q.p, z = { ...s }, pc = 1 + one(ask, /by (\d+)%/) / 100, f = one(ask, /death rate of ([\d.]*\d)/); if (/K of/.test(ask)) z.K *= pc; else if (/r rises/.test(ask)) z.r *= pc; else if (/a rises/.test(ask)) z.a *= pc; else if (/c rises/.test(ask)) z.c *= pc; else if (/both species/.test(ask)) { z.r -= f; z.m += f; } else if (/only/.test(ask)) z.m += f; else return bad('unknown change');
    const A = balance(s), B = balance(z), g = (a, b) => near(a, b, a * 1e-3) ? '=' : b > a ? '+' : '-', k = g(A[0], B[0]) + g(A[1], B[1]); if (k !== q.answer) bad(`key ${q.answer}, found ${k}`); if (!(A[1] > 0) || !(B[1] > 0) || s.K && !fades(s)) bad('no steady balance to compare');
    const o = q.options.find(o => o.key === k).t, W = { '=+': /^Same.*more/, '+-': /^More.*fewer/, '+=': /^More.*same/, '--': /^Fewer of both/, '-=': /^Fewer.*same/ }; if (!W[k].test(o)) bad('the words of the answer: ' + o);
  } else if (q.type === 'swing') {
    const a = val('a'), h = val('h'), n0 = one(t, /steady at (\d+)/), m = 0.4, z = K => ({ r: 2, a, h, c: m / (a * n0) + m * h, m, K }); if (!near(balance(z(1e5))[0], n0, n0 * 1e-3)) bad('the line of the predators is elsewhere');
    if (q.ask === 'two') { const K = [...ask.matchAll(/from ([\d,]*\d) to ([\d,]*\d)/g)][0].slice(1).map(v => +v.replace(/,/g, '')), k = K.map(v => fades(z(v)) ? 'f' : 'l').join(''); if (k !== q.answer) bad(`key ${q.answer}, ran ${k}`); }
    else if (q.ask === 'crit') { if (!fades(z(q.key * 0.94)) || fades(z(q.key * 1.06))) bad(`the border is not at ${q.key}`); } else { const K = val('K'), s = z(K); let best = 0, at = 0; for (let i = 1; i < 4000; i++) { const x = K * i / 4000, y = s.r * (1 - x / K) * (1 + a * h * x) / a; if (y > best) { best = y; at = x; } } if (!near(at, q.key, K / 1500)) bad(`the hump is at ${at}`); }
  } else if (q.type === 'hide') { const R = one(t, /, (\d+) \w+ can hide/), A = one(t, /when (\d+) \w+ are in the open/), all = one(t, /Then (\d+)/), x = /twice/.test(ask) ? 2 : /three times/.test(ask) ? 3 : /half as many again/.test(ask) ? 1.5 : /half as many/.test(ask) ? 0.5 : 1, key = q.ask === 'back' ? all - A : /in the open at/.test(ask) ? A : R * x + A; if (key !== q.key) bad(`key ${q.key}, solved ${key}`); }
  else bad('unknown type');
  if (q.options) { if (q.options.length !== 4 || new Set(q.options.map(o => o.t)).size !== 4) bad('not four different options'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('predator-prey-lab');
  if (data.slug !== 'predator-prey-lab') errs.push(`slug "${data.slug}"`);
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
