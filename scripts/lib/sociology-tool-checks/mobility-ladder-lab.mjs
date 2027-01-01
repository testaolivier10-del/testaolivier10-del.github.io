/* Validator for sociology/data/tools/mobility-ladder-lab.json (Mobility Ladder Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from the words and the
   table of the problem alone, by counting children one by one, never with the tool's own formulas. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const money = t => [...t.matchAll(/\$([\d,]+)/g)].map(m => Number(m[1].replace(/,/g, '')));
const FIFTHS = ['lowest', 'second', 'middle', 'fourth', 'highest'], fifthsIn = t => [...t.matchAll(/(lowest|second|middle|fourth|highest) fifth/g)].map(m => FIFTHS.indexOf(m[1]));

/* A hundred families, one by one: P office parents, J office children, E pairs that trade. Returns [parent, child] with 1 = office. */
export function families(P, J, E) {
  const f = Array.from({ length: 100 }, (_, i) => [i < P ? 1 : 0, i < P ? 1 : 0]); let have = P;
  for (const x of f) { if (have < J && !x[1]) { x[1] = 1; have++; } else if (have > J && x[1]) { x[1] = 0; have--; } } // the jobs change first
  for (let k = 0; k < E; k++) { f.find(x => x[0] === 0 && x[1] === 0).splice(1, 1, 1); f.find(x => x[0] === 1 && x[1] === 1).splice(1, 1, 0); } return f;
}

function solve(p) {

  if (p.type === 'share') {
    const T = p.table.rows, col = T.map(r => r[1]), N = +/followed (\d+)/.exec(p.text)[1], s = fifthsIn(p.text)[0]; if (col.reduce((a, b) => a + b, 0) !== N) return NaN;
    const ids = col.flatMap((c, j) => Array(c).fill(j)); // every child with the landing they are on
    return { top: () => ids.filter(j => j === 4).length / N * 100, higher: () => ids.filter(j => j > s).length / N * 100, lower: () => ids.filter(j => j < s).length / N * 100, even: () => N / 5, times: () => T[4][2] / T[4][1] }[p.ask]();
  }
  if (p.type === 'table') { const [[, mm, mo, m], [, om, oo, o], [, cm, co]] = p.table.rows; if (mm + mo !== m || om + oo !== o || mm + om !== cm || mo + oo !== co || m + o !== 100) return NaN; const t = p.text; return /same kind/.test(t) ? mm + oo : /parents had a manual job, what percent have an office/.test(t) ? mo / m * 100 : /have an office job, what percent come from a manual/.test(t) ? mo / co * 100 : /parents had an office job, what percent have a manual/.test(t) ? om / o * 100 : om / cm * 100; }
  // source: every way to fill the table that fits the words
  const P = +/(\d+) of 100 parents/.exec(p.text)[1], J = +/children (\d+) have one/.exec(p.text)[1], out = new Set(), says = w => { const m = new RegExp(`(\\d+) (?:children )?moved ${w}`).exec(p.text); return m && +m[1]; };
  for (let E = 0; E <= Math.min(P, 100 - P); E++) { if (100 - P < Math.max(0, J - P) + E || P < Math.max(0, P - J) + E) continue; const f = families(P, J, E), U = f.filter(x => !x[0] && x[1]).length, D = f.filter(x => x[0] && !x[1]).length; if ((says('up') != null && says('up') !== U) || (says('down') != null && says('down') !== D)) continue; out.add({ struct: Math.max(U, D) - Math.min(U, D), exch: 2 * Math.min(U, D), other: Math.min(U, D), all: U + D }[p.ask]); }
  return out.size === 1 ? [...out][0] : NaN;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('mobility-ladder-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (new Set(p.options.map(o => o.t)).size !== 4 || p.options.length !== 4) bad('options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'both') { const [then, now] = money(p.text), [s, e] = fifthsIn(p.text), want = `${now > then ? 'up' : 'down'}-${e > s ? 'up' : e < s ? 'down' : 'same'}`; if (want !== p.answer || then === now) bad(`read as ${want}, key ${p.answer}`); const t = p.options.find(o => o.key === p.answer).t, W = { up: 'up', down: 'down', same: 'no change' }, q = want.split('-'); if (t !== `Absolute mobility: ${W[q[0]]}. Relative mobility: ${W[q[1]]}.`) bad('the words of the right answer'); if (p.child !== now || p.parent !== then || Math.round(p.inc[e] * (100 + p.g) / 100) !== now) bad('the picture shows another income'); }
  else if (p.type === 'life') {
    const inter = !/^At \d+ (she|he) was/.test(p.text), LV = [/dishwasher|cleaner|farm worker|parking attendant/, /bus driver|a cook|store clerk|truck driver/, /electrician|plumber|office clerk|police officer/, /teacher|accountant|a nurse|engineer/, /surgeon|judge|director of a large company|university president/], lv = t => LV.findIndex(r => r.test(t)), a = lv(p.from), b = lv(p.to); if (a < 0 || b < 0 || !p.text.includes(p.from) || !p.text.includes(p.to)) bad('a job without a level');
    const want = `${inter ? 'inter' : 'intra'}-${b > a ? 'up' : b < a ? 'down' : 'side'}`; if (want !== p.answer) bad(`read as ${want}, key ${p.answer}`); if (a !== b && Math.abs(a - b) < 2) bad('the two jobs are too close to rank'); if ((a === b) !== /about the same pay and respect/.test(p.text)) bad('a sideways move must be said');
  } else if (p.type === 'make') {
    const par = p.inc[p.s], row = p.m[p.s], ids = row.flatMap((c, j) => Array(c).fill(j)); if (ids.length !== 100) bad('not a hundred children'); if (fifthsIn(p.text)[0] !== p.s) bad('another start than the words'); let any = 0;
    for (let g = X.LO; g <= X.HI; g += X.STEP) { const inc = p.inc.map(v => v * (100 + g) / 100), more = ids.filter(j => inc[j] > par + 1e-6).length, T = /until none/.test(p.text) ? 0 : +(/exactly (\d+)/.exec(p.text) || [])[1], j = fifthsIn(p.text)[1], want = p.goal === 'count' ? more === T : p.goal === 'fallen' ? inc[j] > par + 1e-6 : inc[j] < par - 1e-6, r = X.check(p, g); any += want; if (r.ok !== want) bad(`growth ${g} is graded ${r.ok}, not ${want}`); if (!r.ok && (!r.why[0] || BAD.test(r.why[0]))) bad('no reason'); if (!r.ok && /raise|Raise/.test(r.why[0]) && !p.ok.some(q => q > g)) bad('sends the wrong way'); if (!r.ok && /lower the|Lower/.test(r.why[0]) && !p.ok.some(q => q < g)) bad('sends the wrong way'); if (g === p.g0 && want) bad('solved before it starts'); } if (!any) bad('cannot be solved');
  } else {
    const key = solve(p); if (!near(p.key, key, 0.051)) bad(`${p.ask} ${p.key}, solved ${key}`); const r = Math.round(p.key * 10) / 10;
    for (const s of [String(r), ` ${r} `, `${r} ${p.unit}`, ...(p.unit === 'percent' ? [`${r}%`, String(Math.round(p.key))] : [])]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const d of [1, -1]) if (X.check(p, String(p.key + d * (3 * p.tol + 0.1))).ok) bad('a wrong number is graded right'); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('mobility-ladder-lab');
  if (data.slug !== 'mobility-ladder-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > 12) break; }
  }
  return errs;
}
