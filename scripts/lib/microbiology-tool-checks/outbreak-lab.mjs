/* Validator for microbiology/data/tools/outbreak-lab.json (Outbreak Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then seeded problems of every type, each answered again here from what the student
   sees (the numbers in the text, cards, table, bars, tree or dots), sharing no code with the tool's model. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 150;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const N = s => +String(s).replace(/<[^>]+>/g, '').replace(/[,%]/g, '');
/* the fewest of 100 people to vaccinate, counted up by hand: c people, a share E protected (rounded half up), a share q of meetings stopped */
export function fewest(r0, E, q) { for (let c = 0; c <= 100; c++) { const P = Math.round(c * E / 100 + 1e-9); if (r0 * (1 - q) * (100 - P) <= 100 + 1e-7) return c; } return null; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('outbreak-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || '']), ...(p.mistakes || []).map(m => m.why)], words = all.join(' | '), pt = p.text.replace(/<[^>]+>/g, ''), s = p.show;
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (/\b[aA] [aeio]\w/.test(words.replace(/<[^>]+>/g, ''))) bad('"a" before a vowel'); for (const x of all) if (x !== x.trim() || /  |\.\.|,\.|::/.test(x)) bad(`punctuation: ${x}`); if (POS_RE.test(words.replace(/<[^>]+>/g, ''))) bad('a choice is named by its place');
  if (!p.solution.length || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) { const keys = p.options.map(o => o.key); if (new Set(keys).size !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('options'); if (!keys.includes(p.answer)) bad('the key is not among the options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (g.why[0] || '').length < 12) bad(`no reason: ${o.t}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
  else if (!p.live) { if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('an empty answer is graded'); if (!X.check(p, String(+p.key.toFixed(p.unit === '' ? 2 : 1))).ok) bad('the rounded key is not accepted'); if (!X.check(p, X.keyText(p)).ok) bad(`the shown answer ${X.keyText(p)} is not accepted`); if (p.unit === '%' && p.key > 2 && (!X.check(p, String(p.key / 100)).ok || !X.check(p, `${p.key}%`).ok)) bad('a fraction or a percent sign is not accepted'); for (const m of p.mistakes) { const g = X.check(p, String(m.v)); if (g.ok || !g.why[0]) bad(`the slip ${m.v} is accepted`); } if (X.check(p, String(p.key * 3 + 7)).ok) bad('a wrong number is accepted'); }
  const is = (v, t) => { if (!near(p.key, v, t)) bad(`key ${p.key}, here ${v}`); }, card = k => { const c = s.items.find(i => i[0].replace(/<[^>]+>/g, '') === k); return c ? N(c[1]) : NaN; }, R0 = () => N(/R0 = ([\d.]+\d|\d)/.exec(pt)[1]);
  if (p.type === 'attack') {
    if (p.way === 'rate') is(s.ill / s.n * 100); else if (p.way === 'count') is(N(s.items[0][1]) * card('attack rate') / 100); else if (p.way === 've') { const [a, b] = s.rows.map(r => N(r[1]) / N(r[2])); is((1 - a / b) * 100); }
    else { const rr = s.rows.map(r => { const [a, b] = r[1].split(' / ').map(Number), [c, d] = r[2].split(' / ').map(Number); if (a + c !== N(/(\d+) of/.exec(pt)[1]) || b + d !== N(/of (\d+) people/.exec(pt)[1])) bad('a row does not add up'); return [r[0].toLowerCase(), (a / b) / (c / d), a]; }).sort((a, b) => b[1] - a[1]); if (rr[0][0] !== p.answer || rr[1][1] * 2 > rr[0][1]) bad(`suspect ${JSON.stringify(rr)}`); if (Math.max(...rr.map(r => r[2])) === rr[0][2]) bad('the suspect also has the most ill eaters'); }
  } else if (p.type === 'time') {
    if (s.rows.some(r => r[1] < 1 || r[0] > s.days || r[1] < r[0])) bad('a bar is off the picture'); const fresh = () => { let k = 0; for (const [a] of s.rows) for (let d = s.win[0]; d <= s.win[1]; d++) if (a === d) k++; return k; };
    if (p.way === 'new') is(fresh()); else if (p.way === 'rate') is(fresh() / s.n * 1000); else if (p.way === 'prev') is(s.rows.filter(([a, b]) => s.day >= a && s.day <= b).length / s.n * 100);
    else { const inc = /far fewer people catch/.test(pt) ? 'down' : /reaches more people/.test(pt) ? 'up' : 'same', dur = /much shorter/.test(pt) ? 'down' : /live for years/.test(pt) ? 'up' : 'same'; if (p.answer !== `${inc}-${inc !== 'same' ? inc : dur}`) bad(`key ${p.answer}`); if (s.win || s.day) bad('a day is marked for nothing'); }
  } else if (p.type === 'chain') {
    const lv = s.par.map(() => 0); s.par.forEach((q, i) => { if (i) lv[i] = lv[q] + 1; }); const g = [0, 1, 2, 3].map(k => lv.filter(x => x === k).length); if (g.join() !== s.sizes.join()) bad('the tree does not match its rounds'); const kids = k => { const L = s.par.map((_, i) => i).filter(i => lv[i] === k); return L.map(i => s.par.filter(q => q === i).length); }, avg = L => L.reduce((a, b) => a + b, 0) / L.length;
    if (p.way === 'avg') is(avg(kids(+/of round (\d)/.exec(pt)[1]))); else if (p.way === 'all') is(avg([...kids(0), ...kids(1), ...kids(2)])); else if (p.way === 'next') is(g[3] * avg(kids(2))); else if (p.answer !== (avg(kids(2)) > 1 ? 'up' : 'down')) bad('key');
  } else if (p.type === 'reff') {
    if (p.way === 'r') { is(R0() * (1 - N(/where (\d+)%/.exec(pt)[1]) / 100)); if (s.prot !== N(/where (\d+)%/.exec(pt)[1])) bad('picture'); } else if (p.way === 'new') is(card('cases now') * card('R0') * (1 - card('protected') / 100)); else if (p.way === 'back') is((1 - card('R now') / card('R0')) * 100, 0.03); else if (p.way === 'iso') is(card('R0') * (1 - card('protected') / 100) * (1 - card('meetings stopped') / 100)); else { const R = s.rows.map(r => N(r[1]) * (1 - N(r[2]) / 100)), up = R.map((x, i) => i).filter(i => R[i] > 1); if (up.length !== 1 || p.answer !== `t${up[0]}`) bad(`R ${R}`); }
  } else if (p.type === 'herd') { if (p.way === 'thr') is((R0() - 1) / R0() * 100); else if (p.way === 'back') is(100 / (100 - card('threshold'))); else if (p.way === 'max') is(card('people') / card('R0')); else if (p.way === 'more') is(N(/town of ([\d,]+)/.exec(pt)[1]) * ((R0() - 1) / R0() - s.prot / 100)); else if (p.answer !== 'k') bad('key'); }
  else if (p.type === 'cover') { const r0 = card('R0'), t = (r0 - 1) / r0, E = card('vaccine works in') / 100; if (p.way === 'cov') { is(t / E * 100); if (p.key > 100) bad('more than everyone'); } else if (p.way === 'people') is(card('people') * t / E); else if (p.way === 'min') is(t * 100); else { const yes = card('vaccinated') / 100 * E > t; if (p.answer !== (yes ? 'yes' : 'no')) bad('key'); if (p.options.filter(o => o.t.startsWith('Yes')).length !== 2) bad('two of each'); } }
  else if (p.type === 'town') { const E = N(/in (\d+)% of people/.exec(pt)[1]), q = /stops (\d+)% of the meet/.exec(pt), k = fewest(R0(), E, q ? +q[1] / 100 : 0); if (k !== p.key) bad(`key ${p.key}, here ${k}`); for (let c = 0; c <= 100; c++) { const g = X.check(p, c); if (g.ok !== (c === k) || !g.ok && !g.why[0]) bad(`grades ${c}`); } }
  else if (p.type === 'runs') { if (s.tot.length !== 20 || s.tot.some(x => x < 0 || x > 100)) bad('runs'); const sm = s.tot.filter(x => x < 10).length; if (p.way === 'share') is(sm * 5); if (p.way === 'mean' && s.tot.some(x => Math.abs(x - s.tot.reduce((a, b) => a + b, 0) / 20) <= 5)) bad('a run is near the average'); if (p.way === 'chain' ? s.R >= 1 : s.R <= 1) bad(`R ${s.R}`); }
  if (p.fin) { const R = p.fin.r0 * (100 - Math.round(p.fin.c * p.fin.E / 100 + 1e-9)) / 100 * (1 - p.fin.q); if (!(p.fin.c >= 0 && p.fin.c <= 100)) bad('the town shown with the answer'); if (/herd|cover/.test(p.type) && p.way !== 'enough' && R > 1.0001 + (p.way === 'back' ? 0.01 : 0)) bad(`the town shown with the answer has R ${R}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('outbreak-lab');
  if (data.slug !== 'outbreak-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) { if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), n = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > n) break; } }
  return errs;
}
