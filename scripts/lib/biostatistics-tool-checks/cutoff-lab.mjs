/* Validator for biostatistics/data/tools/cutoff-lab.json (Cutoff Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind, each solved again here from its words and from the people on the floor. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/, near = (a, b, t = 1e-9) => Math.abs(a - b) <= t, up = (L, c) => L.filter(x => x >= c).length;
export const count = (ill, well, c) => ({ tp: up(ill, c), fn: ill.length - up(ill, c), fp: up(well, c), tn: well.length - up(well, c) });
export const pairs = (ill, well) => { let s = 0; for (const x of ill) for (const y of well) s += (Math.sign(x - y) + 1) / 2; return s / ill.length / well.length; };
// the chance after a result, by odds: before in percent, ratio = how many times as common the result is among the ill
export const after = (p, lr) => { const o = p / (100 - p) * lr; return 100 * o / (1 + o); };

export function recheck(p, w, errs) {
  const { model: X } = runtime('cutoff-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic;
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const x of words) if (typeof x !== 'string' || !x || BAD.test(x) || POS_RE.test(x)) bad('a text is broken: ' + x);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  for (const L of [c.ill, c.well, c.after?.ill || [], c.after?.well || []]) if (L.length > 100 || L.some(x => !Number.isInteger(x) || x < 0 || x > 10)) bad('a person stands beside the scale');
  if (p.options) {
    if (new Set(p.options.map(x => x.t)).size !== p.options.length || p.options.length < 3) bad('the options are not all different');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && g.why[0] === 'Look again.') bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else if (p.make) {
    if (p.ok.includes(p.start) || !X.check(p, p.start).blank) bad('the rope starts at the answer'); for (let k = 0; k <= 11; k++) if (k !== p.start) { const g = X.check(p, k); if (g.ok !== p.ok.includes(k) || !g.ok && !g.why[0]) bad(`rope ${k} graded wrong`); if (!g.ok && BAD.test(g.why[0])) bad(g.why[0]); }
  } else {
    const r = p.pct ? String(+p.key.toFixed(1)) : p.key.toFixed(2); if (!X.check(p, String(p.key)).ok || !X.check(p, r).ok || X.check(p, String(p.key + p.tol * 1.5 + 1e-4)).ok) bad(`the key ${p.key} is graded wrong`); if (p.pct && (!X.check(p, r + '%').ok || p.key > 1 && p.key < 99 && !X.check(p, String(p.key / 100)).ok)) bad('a percent typed another way'); if (!X.check(p, ' ').blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v) + (p.pct ? '%' : '')); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
  }
  const solve = (k, tol = 1e-9) => { if (!near(k, p.key, tol)) bad(`key ${p.key}, solved ${k}`); }, a = c.ill.length, b = c.well.length, m = count(c.ill, c.well, c.c), all = [...Array(12).keys()].map(k => ({ k, ...count(c.ill, c.well, k) }));
  if (p.type === 'read') { const k = +/score of (\d+) up/.exec(p.text)[1], q = count(c.ill, c.well, k); if (k !== c.c || !p.todo.includes(`${a} people are ill, ${b} are healthy`)) bad('the floor is not that of the text'); if (c.heads) bad('the picture gives the answer'); solve(/sensitivity\?/.test(p.text) ? 100 * q.tp / a : 100 * q.tn / b); }
  if (p.type === 'set') {
    const t = p.text, pc = /(\d+)%/.exec(t), T = pc ? +pc[1] / 100 : 1, w1 = /is (\d) times as bad/.exec(t); let L;
    if (/Find (all|at least)/.test(t)) { const q = all.filter(x => x.tp / a >= T - 1e-9); L = q.filter(x => x.fp === Math.min(...q.map(y => y.fp))); L = L.filter(x => x.tp === Math.max(...L.map(y => y.tp))); if (!L.some(x => p.ok.includes(x.k))) bad('find'); L = p.ok.map(k => all[k]).every(x => q.includes(x) && x.fp === Math.min(...q.map(y => y.fp))) ? null : []; }
    else if (/no healthy person|Clear at least/.test(t)) { const q = all.filter(x => x.tn / b >= T - 1e-9), f = Math.min(...q.map(y => y.fn)); L = q.filter(x => x.fn === f); if (p.ok.some(k => !L.some(x => x.k === k))) bad('clear'); L = null; }
    else { const h = x => !w1 ? x.fn + x.fp : /missed case is/.test(t) ? w1[1] * x.fn + x.fp : x.fn + w1[1] * x.fp, z = Math.min(...all.map(h)); L = all.filter(x => near(h(x), z)); }
    if (L && String(L.map(x => x.k)) !== String(p.ok)) bad(`the rope at ${p.ok}, solved ${L.map(x => x.k)}`);
  }
  if (p.type === 'way') { const [, k, fn, fp] = /rope at (\d+) misses (\d+) of 50 ill people and gives (\d+) of 50/.exec(p.text).map(Number); if (k !== c.c || fn !== m.fn || fp !== m.fp) bad('the floor is not that of the text'); const q = count(c.after.ill || c.ill, c.after.well || c.well, c.after.c); if (p.answer === 'down' ? !(q.fn < fn && q.fp >= fp) : p.answer === 'up' ? !(q.fp < fp && q.fn >= fn) : !(q.fn < fn && q.fp < fp)) bad('the picture after does not show it'); }
  if (p.type === 'curve') { const at = k => [all[k].fp / b, all[k].tp / a]; if (c.heads || c.dot) bad('the picture gives the answer'); if (p.make) { const g = at(c.mark), L = all.filter(x => near(at(x.k)[0], g[0]) && near(at(x.k)[1], g[1])).map(x => x.k); if (String(L) !== String(p.ok)) bad('the ring'); } else { const g = at(+/stands at (\d+)/.exec(p.text)[1]), L = c.pts.filter(x => near(at(x.c)[0], g[0]) && near(at(x.c)[1], g[1])); if (L.length !== 1 || L[0].n !== p.answer) bad('the point'); } }
  if (p.type === 'ratio') { const [, x, n1, y, n0] = /(\d+) of (\d+) ill people and (\d+) of (\d+) healthy/.exec(p.text).map(Number); if (x !== m.tp || y !== m.fp || n1 !== a || n0 !== b) bad('the floor'); solve(/the positive like/.test(p.text) ? x / n1 / (y / n0) : (n1 - x) / n1 / ((n0 - y) / n0)); }
  if (p.type === 'after') { const pre = +/come in, (\d+)% are ill/.exec(p.text)[1], pos = /One of them is positive/.test(p.text), l = /ratio of a \w+ result is ([\d.]+\d)/.exec(p.text), s = /sensitivity is ([\d.]+)% and its specificity ([\d.]+)%/.exec(p.text), lr = l ? +l[1] : pos ? +s[1] / (100 - s[2]) : (100 - s[1]) / +s[2]; solve(after(pre, lr), l ? 0.5 : 1e-6); if (c.p !== pre || a !== pre || a + b !== 100 || !c.blind || c.neg === pos) bad('the picture'); }
  if (p.type === 'who') { const [p0, p1] = [...p.text.matchAll(/(\d+)%/g)].map(x => +x[1]), q = X.measure(X.floor(c.q), c.c), f = P => ({ ppv: P * q.sens / (P * q.sens + (100 - P) * q.fpr), npv: (100 - P) * q.spec / ((100 - P) * q.spec + P * (1 - q.sens)) }), A = f(p0), B = f(p1), t = p.text, d = /positive results that are right/.test(t) ? B.ppv - A.ppv : /negative results that are right/.test(t) ? B.npv - A.npv : /that are false alarms/.test(t) ? A.ppv - B.ppv : 0, k = near(d, 0, 1e-6) ? 'same' : d > 0 ? 'up' : 'down'; if (k !== p.answer) bad(`${p.answer}, solved ${k}`); if (c.p !== p0 || c.after.p !== p1) bad('the clinics'); }
  if (p.type === 'pairs') { const A = pairs(c.ill, c.well); if (p.options) { if (!near(+/curve is ([\d.]+\d)/.exec(p.text)[1], A, 0.00501) || p.answer !== 'pair') bad('the area'); } else { solve(A); const L = /score (.*)\. The healthy ones score (.*)\. What/.exec(p.text); if (String(L[1].match(/\d+/g)) !== String(c.ill) || String(L[2].match(/\d+/g)) !== String(c.well)) bad('the people'); } }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cutoff-lab');
  if (data.slug !== 'cutoff-lab') errs.push(`slug "${data.slug}"`);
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
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
