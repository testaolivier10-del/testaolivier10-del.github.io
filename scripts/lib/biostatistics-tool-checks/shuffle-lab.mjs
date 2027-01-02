/* Validator for biostatistics/data/tools/shuffle-lab.json (Shuffle Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind, each solved again here from the words of the text and by dealing
   the names in every way, one deal after the other (the model counts them another way). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/, near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
export const sum = l => l.reduce((a, b) => a + b, 0), avg = l => sum(l) / l.length;
export const sd = l => Math.sqrt(sum(l.map(x => (x - avg(l)) ** 2)) / (l.length - 1));
/* every deal, one by one */
export function deals(v, k) { const out = [], go = (i, left, s) => { if (!left) { out.push(s); return; } if (v.length - i < left) return; go(i + 1, left - 1, s + v[i]); go(i + 1, left, s); }; go(0, k, 0); return out; }
export function count(v, k, side, list) { const T = sum(v), g = s => s / k - (T - s) / (v.length - k), g0 = g(sum(v.slice(0, k))), L = list || deals(v, k), hits = L.filter(s => side === 1 ? g(s) >= g0 - 1e-9 : Math.abs(g(s)) >= Math.abs(g0) - 1e-9).length; return { hits, all: L.length, p: hits / L.length, gap: g0 }; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('shuffle-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic, v = [...c.d.v], k = c.d.n1, n2 = v.length - k;
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (v.some(x => !Number.isInteger(x) || x < 1) || v.some(x => x > c.d.top)) bad('a height');
  if (p.options) {
    if (p.options.length !== (p.type === 'change' ? 3 : 4) || new Set(p.options.map(x => x.t)).size !== p.options.length) bad('the options are not all different');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && g.why[0] === 'Look again.') bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    if (!X.check(p, String(p.key)).ok || !X.check(p, X.num(p.key)).ok || !X.check(p, (p.key * 100).toFixed(4) + '%').ok || X.check(p, String(p.key + p.tol * 1.5 + 1e-6)).ok) bad('the key is graded wrong'); if (!X.check(p, ' ').blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v)); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
  }
  const [, a, N] = /which (\d+) of (\d+)/.exec(p.text).map(Number); if (a !== k || N !== v.length) bad('the picture has other groups than the text');
  const said = /(\d+\.\d) cm taller/.exec(p.text), e = p.type === 'read' ? count(v, k, c.side, [...c.pile]) : p.type === 'which' ? count(v, k, 2, [0]) : count(v, k, c.side); if (said && !near(+said[1], e.gap, 0.0501)) bad(`gap ${said[1]}, solved ${e.gap}`);
  const side = /one-sided p-value/.test(p.text) ? 1 : 2; if (['read', 'all', 'least'].includes(p.type) && side !== c.side) bad('the sides');
  if (p.type === 'read') { const n = +/shuffled (\d+) times/.exec(p.text)[1]; if (n !== c.pile.length || !near(e.hits / n, p.key)) bad(`p ${p.key}, solved ${e.hits}/${n}`); const all = new Set(deals(v, k)); if ([...c.pile].some(s => !all.has(s))) bad('a tile that no deal can give'); if ([...c.pile].some(s => Math.abs(s / k - (sum(v) - s) / n2) > c.d.ax)) bad('a tile off the scale'); }
  if (p.type === 'all') { const [A, B] = [/heights are ([\d, ]+) cm/.exec(p.text)[1], /others reach ([\d, ]+) cm/.exec(p.text)[1]].map(t => t.split(', ').map(Number)), x = count([...A, ...B], A.length, side); if (A.concat(B).join() !== v.join() || !near(x.p, p.key)) bad(`p ${p.key}, solved ${x.p}`); }
  if (p.type === 'least') { let all = 1; for (let i = 0; i < a; i++) all = all * (N - i) / (i + 1); if (!near(side / Math.round(all), p.key) || side === 2 && a * 2 !== N) bad(`smallest p ${p.key}`); if (!near(e.p, p.key) || Math.min(...v.slice(0, k)) <= Math.max(...v.slice(k))) bad('the picture is not the clearest result'); }
  if (p.type === 'which') { const S = +/SD of (\d+\.\d)/.exec(p.text)[1]; if (!near(S, sd(v), 0.0501)) bad('the SD'); const D = N <= 12 ? deals(v, k).map(s => s / k - (sum(v) - s) / n2) : null; if (D && !near(sd(D), p.se, p.se * 0.03)) bad(`the pile has SD ${sd(D)}, not ${p.se}`); if (p.options.map(o => o.curve).sort().join() !== 'at,ok,pos,wide') bad('the piles'); }
  if (p.type === 'mean') { const s = +/p = (0\.\d\d)/.exec(p.text)[1]; if (!near(s, e.p, 0.00501) || p.k !== Math.round(e.p * 100)) bad(`p ${s}, solved ${e.p}`); const t = p.options.find(o => o.key === p.answer).t; if (!/^(If .* did nothing, about|Of 100 deals made by chance alone, about)/.test(t) || !t.includes(String(p.k))) bad('the right sentence'); if (p.options.some(o => o.key !== p.answer && /^If|by chance alone/.test(o.t))) bad('two right sentences'); }
  if (p.type === 'change') { const x = count([...p.d2.v], p.d2.n1, p.s2), dir = Math.abs(Math.log(x.p / e.p)) < 1e-9 ? 'same' : x.p < e.p ? 'down' : 'up'; if (dir !== p.answer) bad(`${p.what}: ${dir}, the answer is ${p.answer}`); if (!near(x.p, p.p1) || !near(e.p, p.p0)) bad('p before or after'); const o = l => [avg(l.slice(0, l.length / 2)), avg(l.slice(l.length / 2))], q = o(v), y = o([...p.d2.v]); if (/spread|twice/.test(p.what) && (!near(q[0], y[0]) || !near(q[1], y[1]))) bad('the averages moved'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('shuffle-lab');
  if (data.slug !== 'shuffle-lab') errs.push(`slug "${data.slug}"`);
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
