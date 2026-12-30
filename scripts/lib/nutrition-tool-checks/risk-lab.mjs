/* Validator for the Risk Lab (nutrition/data/tools/risk-lab.json and the model NtrMath.riskLab). It solves every kind of problem again
   from the words and numbers in the question and checks that the grader agrees, that each slip is wrong, and that the crowds drawn
   before and after hold the counts of the question. Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-risk-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const num = s => +s.replace(/,/g, '').replace('−', '-');
// a headline's words back to a ratio
export function ratioOf(t) {
  if (/\bdoubles?\b/.test(t)) return 2; if (/\btriples?\b/.test(t)) return 3; if (/\bhalves?\b/.test(t)) return 0.5; if (/not change/.test(t)) return 1;
  const m = /\b(raises?|cuts?) the risk of [\w ]+ by ([\d.]+)%/.exec(t); return m ? (m[1][0] === 'r' ? 1 + m[2] / 100 : 1 - m[2] / 100) : NaN;
}

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...Object.values(p.why || {}), ...(p.slips || []).map(s => s.why), ...(p.head || []), (p.parts || []).join('#')].join(' ');
  if (/undefined|NaN|Infinity|null|—|  /.test(words)) bad('a broken word, a dash or two spaces: ' + words.match(/.{0,30}(undefined|NaN|Infinity|null|—|  ).{0,20}/)[0]);
  if (/\byour (own )?(risk|diet|intake|weight)\b|calorie|overweight|odds/i.test(words)) bad('speaks about the reader, weight or odds');
  if (POS_RE.test(words)) bad('names an option by its place');
  for (const L of [p.before, p.after]) if (L) { if (L.length !== 2) bad('two crowds'); for (const c of L) if (!c.hide && (![c.any, c.ext, c.spared].every(v => Number.isInteger(v) && v >= 0) || c.any + c.ext + c.spared > 1000)) bad(`a crowd of ${JSON.stringify(c)}`); }
  const typed = key => {
    if (!near(p.key, key, 1e-6 * Math.max(1, key))) return bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(key)).ok || !X.check(p, ` ${X.num(key)} ${p.unit}`).ok) bad(`refuses ${key}`); for (const v of [key * 1.7 + 3, key / 2.6]) { const g = X.check(p, String(v)); if (g.ok) bad(`accepts ${v}, key ${key}`); if (!g.why[0]) bad(`no reason for ${v}`); }
    for (const s of p.slips) if (near(s.value, key, p.tol) || X.check(p, String(s.value)).ok) bad(`a slip is right: ${s.value} (key ${key})`);
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('no number is graded');
  };
  const per = /(\d+) in 1,000/g, all = [...t.matchAll(per)].map(m => +m[1]);
  const shown = (b, y) => { const [c0, c1] = p.after; if (c0.any + c0.ext !== b || c1.any + c1.ext !== y || c1.ext !== Math.max(0, y - b) || c1.spared !== Math.max(0, b - y)) bad(`the picture shows ${JSON.stringify(p.after)}, solved ${b} and ${y}`); };
  if (p.type === 'count') {
    const r = ratioOf(t), b = all[0], y = Math.round(b * r * 1e6) / 1e6, town = /A town has ([\d,]+) people/.exec(t); shown(b, y);
    typed(town ? Math.abs(y - b) * num(town[1]) / 1000 : /How many (more|fewer) cases/.test(t) ? Math.abs(y - b) : y); if (/How many fewer/.test(t) !== (y < b) && /How many (more|fewer)/.test(t)) bad('more or fewer');
  } else if (p.type === 'ratio') {
    const m = [...t.matchAll(/([\d,]+) of ([\d,]+)/g)].map(x => num(x[1]) / num(x[2]) * 1000), [y, b] = m, rr = y / b; shown(Math.round(b), Math.round(y));
    typed(Math.round((/risk ratio/.test(t) ? rr : /By how many/.test(t) ? Math.abs(y - b) : Math.abs(rr - 1) * 100) * 1e6) / 1e6); if (/what percent/.test(t) && /higher/.test(t) !== rr > 1) bad('higher or lower');
  } else if (p.type === 'nnt') {
    const b = +/(\d+) in 1,000(?: have disease \w)? without/.exec(t)[1], h = /(\d+) in 1,000 have disease \w with (?:it|them)/.exec(t), y = Math.round(h ? +h[1] : b * ratioOf(t)); shown(b, y); typed(1000 / Math.abs(y - b)); if (/one fewer/.test(t) !== y < b) bad('fewer or extra');
    if (!/chance decides/.test(t)) bad('a number needed to treat needs a trial');
  } else if (p.type === 'bigger') {
    const q = [...t.matchAll(/“([^”]+)” ([^“]*?\.)/g)].map(m => { const s = /(\d+) in 1,000/.exec(m[2]); return s ? Math.abs(ratioOf(m[1]) - 1) * s[1] : null; }); if (q.length !== 2) return bad('two headlines');
    const key = q.includes(null) ? 'cant' : near(q[0], q[1], 1e-6) ? 'same' : q[0] > q[1] ? 'a' : 'b'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`); q.forEach((v, i) => { const c = p.after[i]; if (v == null ? !c.hide : c.ext + c.spared !== Math.round(v)) bad('the picture does not show the change'); });
  } else if (p.type === 'missing') {
    const S = /“(.*)”/.exec(t)[1], has = { base: /in 1,000/.test(S), time: /\d+ years/.test(S), size: /group of [\d,]+ people/.test(S), group: /than people who/.test(S), dose: / a day /.test(S + ' ') }, gone = Object.keys(has).filter(k => !has[k]); if (gone.length !== 1 || gone[0] !== p.answer) bad(`missing ${gone}, key ${p.answer}: ${S}`);
  } else if (p.type === 'write') {
    const r = ratioOf(t), pc = /([\d.]+)% of those/.exec(t), n = /10,000 people who \w+ none, ([\d,]+)/.exec(t), b = pc ? pc[1] * 10 : num(n[1]) / 10, y = b * r, key = [y, b, Math.abs(y - b)].map(v => Math.round(v * 1e6) / 1e6); shown(key[1], key[0]);
    if (JSON.stringify(key) !== JSON.stringify(p.key)) bad(`key ${p.key}, solved ${key}`); if (new Set(p.tray).size !== p.tray.length || p.tray.length < 5 || !key.every(v => p.tray.includes(v)) || new Set(key).size !== 3) bad(`tray ${p.tray}`); let right = 0; for (const a of p.tray) for (const c of p.tray) for (const d of p.tray) { const g = X.check(p, [a, c, d]); if (g.ok) right++; else if (!g.why[0] || g.bad == null) bad('no reason'); } if (right !== 1) bad(`${right} right ways to fill it`); if (!X.check(p, [1, null, 2]).blank) bad('an empty gap is graded');
  } else if (p.type === 'make') {
    const r = ratioOf(p.head[0]), m = /it means (\d+) (extra|fewer)/.exec(t), ok = X.BASES.filter(b => X.check(p, b).ok); if (ok.length !== 1 || !near(Math.abs(ok[0] * (r - 1)), +m[1])) bad(`right stops ${ok}`); if (/fewer/.test(m[2]) !== r < 1) bad('extra or fewer'); if (p.base === p.key || !X.BASES.includes(p.base)) bad('starts at the answer'); if (!X.check(p, null).blank) bad('no move is graded'); for (const b of X.BASES) if (!X.check(p, b).ok && !X.check(p, b).why[0]) bad('no reason');
  } else bad('unknown type');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('risk-lab');
  if (data.slug !== 'risk-lab') errs.push(`slug "${data.slug}"`);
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
