/* Validator for intropsychology/data/tools/twin-lab.json (Twin Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every type, each solved again from the words and numbers of its text. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\{|\}|\d\.\d{3}/;
const PEOPLE = /\b(race|racial|ethnic|black|white people|IQ|intelligen|women|men)\b/i; // no real group and no trait that was used against one
const nums = t => (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;

/* the likeness of pairs from their heights, each pair counted both ways round, written apart from the model */
export function likeness(P) { const x = P.flatMap(p => [p[0].y, p[1].y]), y = P.flatMap(p => [p[1].y, p[0].y]), m = avg(x); return x.reduce((s, v, i) => s + (v - m) * (y[i] - m), 0) / x.reduce((s, v) => s + (v - m) ** 2, 0); }

export function recheck(p, w, errs) {
  const { model: X } = runtime('twin-lab'), bad = m => errs.push(`${w}: ${m}`), N = nums(p.text);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) { if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t); if (PEOPLE.test(t)) bad('a word that has no place here: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(x => x.t)).size !== 4) bad('not four different options');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    for (const v of [String(p.key), p.key + ' cm', M1(p.key)]) if (!X.check(p, v).ok) bad(`${v} is graded wrong`); for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded');
    for (const s of p.slips) { const g = X.check(p, String(s.v)); if (g.ok || !g.why[0]) bad(`slip ${s.v}`); } if (X.check(p, String(p.key + 1)).ok) bad('a wrong number is graded right');
  }
  if (p.type === 'compare') { const [a1, a2, b1, b2] = N, a = 2 * (a1 - a2), b = 2 * (b1 - b2), s = near(a, b, 0.001) ? 'same' : a > b ? 'a' : 'b'; if (s !== p.answer) bad(`compare ${p.answer}, solved ${s}`); for (const [i, d] of [[a1, a2], [b1, b2]]) if (2 * d - i < -0.001 || 2 * (i - d) > 1 || i > 0.96) bad('an impossible twin study'); }
  if (p.type === 'claim') { const k = Object.keys(X.BANK.CL).filter(q => X.BANK.CL[q].some(t => p.text.includes(t.replace(/\{h\}/g, X.pc(p.h))))); if (k.length !== 1 || k[0] !== p.answer) bad(`the sentence is of kind ${k}`); if (!p.options.some(o => o.key === 'fine')) bad('“nothing is wrong” must be a choice'); const q = X.sky(p.pic.st); if (!near(q.h, p.h) || !p.text.includes(X.f2(p.h))) bad('the picture has another heritability'); }
  if (p.type === 'world') { const [a1, a2, m0, b1, b2, m1] = N, s = m1 > m0 ? 'lift' : near(b2, b1 / 2, 0.011) && b1 < a1 ? 'apart' : b1 > a1 ? 'unequal' : 'alike'; if (s !== p.answer) bad(`world ${p.answer}, solved ${s}: ${N}`); for (const [st, r] of [[p.pic.st, [a1, a2, m0]], [p.pic.to, [b1, b2, m1]]]) { const q = X.sky(st); if (!near(likeness(q.mz), r[0], 0.0051) || !near(likeness(q.dz), r[1], 0.0051) || Math.round(avg([...q.mz, ...q.dz].flatMap(x => [x[0].y, x[1].y]))) !== r[2]) bad('the pairs drawn do not show the numbers of the text'); } if (p.answer === 'lift' && (a1 !== b1 || a2 !== b2)) bad('the likeness moved'); }
  if (p.type === 'adopt') { const b = N[1], a = N[2], s = b >= 0.08 ? a >= 0.08 ? 'both' : 'genes' : a >= 0.08 ? 'home' : 'none'; if (s !== p.answer) bad(`adopt ${p.answer}, solved ${s}`); for (const v of [a, b]) if (v > 0.06 && v < 0.15) bad('too close to luck'); if (b !== p.pic.birth || a !== p.pic.adoptive) bad('the picture'); }
  if (p.type === 'inter') { const [a0, b0, a1, b1] = N, s = p.ask === 'more' ? Math.abs((a1 - a0) - (b1 - b0)) : p.ask === 'gap' ? a1 - b1 : Math.abs((a0 - b0) - (a1 - b1)); if (s !== p.key) bad(`key ${p.key}, solved ${s}`); if (p.ask === 'change' && /shrink/.test(p.text) !== (a1 - b1 < a0 - b0)) bad('shrink or grow'); if (p.ask === 'more') { const big = a1 - a0 > b1 - b0 ? p.pic.names[0] : p.pic.names[1]; if (!p.text.includes(`more does the compost do for ${big} than`)) bad('which kind gains more'); } if ([...p.pic.from, ...p.pic.to].join() !== [a0, b0, a1, b1].join()) bad('the picture'); }
  if (p.type === 'seeds') { const [f1, f2] = [/averages (\d+)/.exec(p.text), /only (\d+)/.exec(p.text)].map(m => +m[1]), t = /reach (\d+) and (\d+)/.exec(p.text), ask = /come from the (soil|seeds)\?$/.exec(p.text)[1], sd = t ? t[1] - t[2] : 0, s = ask === 'seeds' ? sd : f1 - f2 - sd; if (s !== p.key) bad(`key ${p.key}, solved ${s}`); if (!t && !/one well mixed bag/.test(p.text)) bad('nothing tells where the seeds are from'); if (sd >= f1 - f2) bad('more than the gap'); if (p.pic.m.join() !== [f1, f2].join()) bad('the picture'); }
}
const M1 = v => String(v).replace('.', ',');

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('twin-lab');
  if (data.slug !== 'twin-lab') errs.push(`slug "${data.slug}"`);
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
