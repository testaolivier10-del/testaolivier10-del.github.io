/* Validator for biostatistics/data/tools/true-n-lab.json (True n Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind, each solved again here from the words of the text. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\{[Nkm]\}/, LOT = /\b(by lot|lots|drawn by lot|shuffled list|draws lots)\b/i;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
export const sd = l => Math.sqrt(l.reduce((a, b) => a + (b - avg(l)) ** 2, 0) / (l.length - 1));
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t, nums = t => (t.match(/\d+(\.\d+)?/g) || []).map(Number);

export function recheck(p, w, errs) {
  const { model: X } = runtime('true-n-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic;
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (p.options.length !== (p.type === 'rep' ? 3 : 4) || new Set(p.options.map(x => x.t)).size !== p.options.length) bad('the options are not all different');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    if (!X.check(p, String(p.key)).ok || !X.check(p, p.tol < 0.02 ? String(p.key) : p.key.toFixed(2)).ok || X.check(p, String(p.key + p.tol * 1.5 + 0.02)).ok) bad('the key is graded wrong'); for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v)); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
  }
  const st = X.ST.find(s => s.us === c.us && s.ts === c.ts);
  if (p.type === 'what') { // half of all that is assigned
    const N = nums(p.text), big = p.single ? N.find(n => n === 2 * c.k) : N.find(n => n === 2 * c.k) || 2 * N[0]; if (!LOT.test(p.text)) bad('nothing says it was by lot'); if (p.key !== big / 2 || p.key !== c.k) bad(`n ${p.key}, solved ${big / 2}`); if (!p.single && !N.includes(c.m)) bad('how many were measured');
  }
  if (p.type === 'can') { const one = /\bOne\b.*\b(one|another)\b|in two flasks/i.test(p.text.split('. ').slice(0, 2).join('. ')) && !/\bof \d+\b|\d+ pregnant|in \d+ flasks/i.test(p.text); if ((p.answer === 'one') !== one || (c.k === 1) !== one) bad(`one of each: ${one}, the answer is ${p.answer}`); if (!one && !p.options.find(o => o.key === 'unit').t.includes(`n = ${c.k} ${c.us}`)) bad('the right option'); }
  if (p.type === 'avg') { const [A, B] = [/with it|are ([\d, ]+) with it/.exec(p.text)[1], /and ([\d, ]+) without/.exec(p.text)[1]].map(nums), k = A.length, sp = Math.sqrt((sd(A) ** 2 + sd(B) ** 2) / 2), se = sp * Math.sqrt(2 / k), key = { t: (avg(A) - avg(B)) / se, df: 2 * k - 2, se }[p.ask]; if (A.length !== B.length || !near(key, p.key, 0.02 + 0.006 * Math.abs(key))) bad(`${p.ask} ${p.key}, solved ${key}`); if (p.ask !== 'df' && !p.text.includes(sp.toFixed(2)) && !near(+/averages is ([\d.]+)/.exec(p.text)[1], sp, 0.0051)) bad('the pooled SD'); }
  if (p.type === 'pay') { const [vb, vw] = [.../variance (\d+), and .* variance (\d+)/.exec(p.text)].slice(1).map(Number), V = p.options.map(o => { const [k, m, n] = nums(o.t); if (n !== k * m || o.k !== k || o.m !== m) bad('a plan'); return { key: o.key, v: vb / k + vw / n, n }; }).sort((a, b) => a.v - b.v); if (V[0].key !== p.answer || V[1].v < V[0].v * 1.1) bad(`best plan ${V[0].key}`); if (Math.max(...V.map(v => v.n)) === V[0].n) bad('the largest plan is the best one'); }
  if (p.type === 'slip') { const lot = LOT.test(p.text), counts = !/are averaged for each/.test(p.text), k = !lot ? 'lot' : counts ? 'count' : 'none'; if (k !== p.answer || !lot && counts) bad(`slip ${p.answer}, solved ${k}`); const t = nums(p.text.split('t-test compares')[1]); if (t[0] !== (counts ? c.k * c.m : c.k)) bad('the numbers of the test'); }
  if (['what', 'can', 'slip'].includes(p.type) && !p.single && !st) bad('a picture of something else');
  if (p.type === 'rep' && !X.RS.some(r => r[0] === p.text && r[1] === p.answer)) bad('not in the bank');
  if (p.type === 'alarm') { const k = /has its own/.test(p.text) ? 30 : /is one/.test(p.text) ? 1 : +/are (\d+)/.exec(p.text)[1], icc = /exactly alike/.test(p.text) ? 0 : +/lies (\d+)%/.exec(p.text)[1] / 100, unit = new RegExp(`t-test on ${X.KINDS[c.kind].us} `).test(p.text), a = unit ? 5 : X.ALARM[Math.round(icc * 10)][X.KS.indexOf(k)]; if (k !== c.k || icc !== c.icc || unit !== p.by) bad('the words and the picture'); if (unit && k === 1) bad('no such test'); const best = [5, 15, 35, 60].sort((x, y) => Math.abs(x - a) - Math.abs(y - a))[0]; if ('a' + best !== p.answer || Math.abs(best - a) > 6) bad(`false alarms ${a}, the answer is ${p.answer}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('true-n-lab');
  if (data.slug !== 'true-n-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const s of X.ST) { if (!LOT.test(s.lot)) errs.push(`no word for chance: ${s.lot}`); if (LOT.test(s.hand) || LOT.test(s.solo)) errs.push(`a word for chance where there is none: ${s.hand} ${s.solo}`); }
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
