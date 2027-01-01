/* Validator for the Confounder Lab (nutrition/data/tools/confounder-lab.json and the model NtrMath.confounderLab). It solves every kind
   of problem again, from the words and tables or by counting the people drawn, and checks that the grader agrees and that each slip is
   wrong. Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-confounder-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t, num = s => +String(s).replace(/,/g, '');
export const risk = (L, d, f = () => true) => { const g = L.filter(p => p.d === d && f(p)); return { n: g.length, y: g.filter(p => p.y).length, p: g.filter(p => p.y).length / g.length * 100 }; };
export const ratio = (L, f) => risk(L, 1, f).p / risk(L, 0, f).p;
// two sided chance of a gap at least this large, by walking through every split of the same sick people
export function shuffleP(n, a, b) { const y = a + b, w = []; let t = 1, s = 0, hit = 0; const lo = Math.max(0, y - n), hi = Math.min(n, y); for (let i = lo; i <= hi; i++) { w.push([i, t]); s += t; t *= (n - i) / (i + 1) * (y - i) / (n - y + i + 1); if (s > 1e200) { s /= 1e200; t /= 1e200; w.forEach(x => { x[1] /= 1e200; }); } } for (const [i, v] of w) if (Math.abs(2 * i - y) >= Math.abs(a - b)) hit += v; return hit / s; }
const kindOf = (all, rows) => { const la = Math.log(all), l = rows.map(Math.log), m = (l[0] + l[1]) / 2; return Math.abs(m) < 0.02 ? 'gone' : la * m < 0 ? 'turned' : Math.abs(la - m) < 0.02 ? 'same' : 'less'; };

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' # ');
  if (/undefined|NaN|Infinity|null|—|  /.test(words.replace(/# +#/g, '#'))) bad('a broken word, a dash or two spaces: ' + (words.replace(/# +#/g, '#').match(/.{0,30}(undefined|NaN|Infinity|null|—|  ).{0,20}/) || [])[0]);
  if (/\byour (own )?(risk|diet|intake|weight)\b|calorie|overweight|odds/i.test(words)) bad('speaks about the reader, weight or odds');
  if (POS_RE.test(words)) bad('names an option by its place');
  const c = p.c, L = p.tr ? p.tr.L : X.people(c);
  if (L.length > 200 || risk(L, 0).n !== risk(L, 1).n) bad('the picture needs two equal groups of at most 100');
  if (!p.tr) for (const [d, k] of [[0, 0], [1, 1]]) { const s = L.filter(q => q.d === d && q.t[c.main || 0]).length; if (s !== Math.round(c.share[k])) bad(`the picture has ${s} with the habit, the story ${c.share[k]}`); }
  if (p.type === 'find') {
    const all = ratio(L), moved = [0, 1, 2].filter(k => { const r = [true, false].map(v => ratio(L, q => q.t[k] === v)); return Math.abs(Math.log(r[0] * r[1]) / 2 - Math.log(all)) > 0.25; }), key = moved.length ? c.traits[moved[0]] : 'none'; if (moved.length > 1) bad(`two habits change the picture: ${moved}`); if (key !== p.answer) bad(`key ${p.answer}, sorted ${key}`);
    const m = /disease \w (?:([\d.]+) times|(half|twice)) as often/.exec(t); if (!m || !near(m[1] ? +m[1] : m[2] === 'half' ? 0.5 : 2, all, 0.051)) bad(`the text says ${m && m[0]}, the picture ${all}`);
  } else if (p.type === 'inside') {
    const T = p.table, name = /Look only at (.+?)\. What/.exec(t), at = r => r.g.map(g => g.y / g.n), sum = [0, 1].map(d => (T[0].g[d].y + T[1].g[d].y) / (T[0].g[d].n + T[1].g[d].n)), row = name ? (/not|normal|younger/.test(name[1]) ? 1 : 0) : null; let key;
    if (/risk ratio/.test(t)) { const r = row === null ? sum : at(T[row]); key = r[1] / r[0]; } else key = at(T[row])[/of those who (eat|drink) none/.test(t) ? 0 : 1] * 100;
    if (!near(key, p.key, 1e-6 * Math.max(1, key))) bad(`key ${p.key}, solved ${key}`); if (!X.check(p, String(+key.toFixed(p.ask === 'risk' ? 0 : 1))).ok || !X.check(p, X.num(key, 2) + p.unit).ok) bad(`refuses ${key}`); if (X.check(p, String(key * 1.7 + 1)).ok || X.check(p, String(key / 2.2)).ok) bad('accepts a wrong number');
    for (const s of p.slips) if (near(s.value, key, p.tol) || X.check(p, String(s.value)).ok) bad(`a slip is right: ${s.value}`); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('no number is graded');
    T.forEach((r, i) => [0, 1].forEach(d => { const q = risk(L, d, x => x.t[0] === !i); if (q.n * p.m !== r.g[d].n || q.y * p.m !== r.g[d].y) bad('the table is not the picture'); }));
  } else if (p.type === 'after') {
    const R = p.rows, key = kindOf(R[0][1] / R[0][2], [R[1][1] / R[1][2], R[2][1] / R[2][2]]); if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`); [null, true, false].forEach((v, i) => [1, 0].forEach((d, j) => { const q = risk(L, d, x => v === null || x.t[0] === v); if (!near(q.p, R[i][1 + j], 0.51)) bad(`the table says ${R[i][1 + j]}, the picture ${q.p}`); }));
  } else if (p.type === 'role') {
    const f = [...t.matchAll(/([\d.]+)%/g)].map(m => +m[1]), key = /can bring it on/.test(t) ? 'step' : f[0] === f[1] ? 'dis' : f[2] === f[3] ? 'diet' : 'conf'; if (key !== p.answer) bad(`key ${p.answer}, read ${key}`); if (f.length !== 4) bad(`numbers ${f}`); if (key === 'step' && (f[0] === f[1] || f[2] === f[3])) bad('a step has to be linked with both');
    [0, 1].forEach(i => { const q = risk(L, 0, x => x.t[0] === !i); if (!near(q.p, f[2 + i], 0.51)) bad(`the text says ${f[2 + i]}%, the picture ${q.p}`); });
  } else if (p.type === 'claim') {
    const f = [...t.matchAll(/(\d+)%/g)].map(m => +m[1]), key = !/Chance decided/.test(t) ? 'link' : /In both groups/.test(t) ? 'none' : 'cause'; if (key !== p.answer) bad(`key ${p.answer}, read ${key}`); const a = f[0], b = key === 'none' ? a : f[1]; if (!near(risk(L, 1).p, a, 0.01) || !near(risk(L, 0).p, b, 0.01)) bad(`the text says ${a} and ${b}, the picture ${risk(L, 1).p} and ${risk(L, 0).p}`);
    if (key === 'cause') { const n = p.n / 2, ch = Math.abs(a - b) / 100 / Math.sqrt((a + b) / 200 * (1 - (a + b) / 200) * 2 / n); if (ch < 3.3) bad(`luck could do it: z ${ch}`); for (const o of p.options) if (o.key === 'cause' || o.key === 'link') if (/rais|more/.test(o.t) !== a > b) bad(`direction: ${o.t}`); }
  } else if (p.type === 'luck') {
    const m = /(\d[\d,]*) of (\d[\d,]*) with .*?, and (\d[\d,]*) of/.exec(t), a = num(m[1]), n = num(m[2]), b = num(m[3]), P = shuffleP(n, a, b), k = /comes up (?:(once)|([\d,]+) times)/.exec(t), said = k[1] ? 1 : num(k[2]); if (!near(P * 1000, said, 0.51)) bad(`chance ${P * 1000} in 1,000, the text ${said}`); if ((P > 0.05 ? 'luck' : 'cause') !== p.answer || P > 0.012 && P < 0.2) bad(`key ${p.answer}, p ${P}`);
  } else bad('unknown type');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('confounder-lab');
  if (data.slug !== 'confounder-lab') errs.push(`slug "${data.slug}"`);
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
      recheck(X, p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
