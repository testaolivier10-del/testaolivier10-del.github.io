/* Validator for sociology/data/tools/neighborhood-moves-lab.json (Neighborhood Moves Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its words, its table and the town it draws:
   neighbors are counted by distance on the map, never with the tool's own neighbor list. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\{[yt]\}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
export const xy = j => [j % 16, Math.floor(j / 16)], flagOf = h => (h < 63 ? 'blue' : 'orange');
/* Households around house j that are not `skip`, by distance. */
export function near8(pos, j, skip) { const [a, b] = xy(j); return pos.map((q, h) => [q, h]).filter(([q, h]) => h !== skip && q >= 0 && q !== j && Math.abs(xy(q)[0] - a) <= 1 && Math.abs(xy(q)[1] - b) <= 1).map(q => q[1]); }
export function alike(pos, j, h) { const n = near8(pos, j, h); return [n.filter(k => flagOf(k) === flagOf(h)).length, n.length]; }
const wantIn = t => /at least half/.test(t) ? 0.5 : +(/at least (\d) in 10/.exec(t) || [])[1] / 10;
const enough = ([a, n], w) => !n || a * 10 >= Math.round(w * 10) * n;

export function recheck(p, w, errs) {
  const { model: X } = runtime('neighborhood-moves-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.pos) { const l = p.pos.filter(j => j >= 0); if (l.length !== 126 || new Set(l).size !== 126 || l.some(j => j > 143)) bad('two households in one house, or one lost'); }
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    let key; if (p.type === 'alike') { const h = p.pos.indexOf(p.mark[0]), [a, n] = alike(p.pos, p.mark[0], h); if (p.ask === 'pct') key = 100 * a / n; else { const q = wantIn(p.text); key = 0; while (key * 10 < Math.round(q * 10) * n) key++; } }
    else { const R = p.table.rows, all = R.at(-1), d = R.slice(0, 4); if (d.reduce((a, r) => a + r[1], 0) !== all[1] || d.reduce((a, r) => a + r[2], 0) !== all[2]) bad('the table does not add up'); const over = d.reduce((a, r) => a + Math.max(0, r[1] / all[1] - r[2] / all[2]), 0); key = p.ask === 'D' ? over * 100 : p.ask === 'move' ? over * all[1] : Math.abs(100 * (d.find(r => p.text.includes('district ' + r[0]))[1] / all[1] - d.find(r => p.text.includes('district ' + r[0]))[2] / all[2])); if (d.some(r => r[1] + r[2] > 36 || all[1] * r[2] / all[2] + r[2] > 36)) bad('a district is too full to draw'); }
    if (!near(p.key, key, 1e-6)) bad(`${p.ask} ${p.key}, solved ${key}`); const r = Math.round(p.key * 10) / 10; for (const s of [String(r), ` ${r} `, `${r} ${p.unit}`]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`); if (p.unit === 'percent' && !X.check(p, Math.round(p.key) + '%').ok) bad('a whole percent is refused');
    for (const d of [1, -1]) if (X.check(p, String(p.key + d * (3 * p.tol + 0.1))).ok) bad('a wrong number is graded right'); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded'); for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  }
  if (p.type === 'alike' && p.options) { const q = wantIn(p.text), out = p.mark.map((j, i) => enough(alike(p.pos, j, p.pos.indexOf(j)), q) ? '' : 'ABC'[i]).filter(Boolean), want = out.length === 1 ? out[0] : out.length ? '?' : 'N'; if (want !== p.answer) bad(`wants to move: ${out}, key ${p.answer}`); }
  if (p.type === 'open') {
    const q = wantIn(p.text), orange = /an orange flag/.test(p.text); if ((flagOf(p.who) === 'orange') !== orange) bad('another flag than the words'); if (p.mark.some(j => p.pos.includes(j))) bad('a lettered house is not empty');
    const law = /city law/.test(p.text), deed = /deed on its lawn/.test(p.text), fit = p.mark.map((j, i) => { const oak = xy(j)[0] > 7, no = orange && oak && (law || deed && ((j * 7919 + 31) % 100 < 40 || Math.ceil(((j * 7919 + 31) % 100 - 40) / 5) <= p.year)); return !no && enough(alike(p.pos, j, p.who), q) ? 'ABCD'[i] : ''; }).filter(Boolean); if (fit.join() !== p.answer) bad(`fits: ${fit}, key ${p.answer}`); if (p.mark['ABCD'.indexOf(p.answer)] !== p.to) bad('the picture takes another house');
  }
  if (p.type === 'pattern') { const n = [...p.text.matchAll(/(\d+)%/g)].map(m => +m[1]), q = wantIn(p.text) * 100, t = p.options.find(o => o.key === p.answer).t; if (!(n[1] > q + 25)) bad('the town is not more divided than wanted'); if (!/more divided than any|add up to a pattern|you cannot tell/.test(t)) bad('the right answer: ' + t); if (p.options.filter(o => /more divided than any|add up to a pattern|you cannot tell/.test(o.t)).length !== 1) bad('two right answers'); }
  if (p.type === 'cause') { const R = /deeds on|map from the bank|refused on Oak|showed orange buyers|city law|turned down/, W = /In a survey|had too few neighbors|open to everybody|No family was ever/, k = t => R.test(t) ? 'rule' : W.test(t) ? 'wish' : 'none', want = /for a closed door\?/.test(p.text) ? 'rule' : 'wish', hit = p.options.filter(o => k(o.t) === want); if (hit.length !== 1 || hit[0].key !== p.answer) bad('evidence: ' + p.options.map(o => k(o.t))); }
  if (p.type === 'history') { const t = p.text, k = /city council|the city has set aside|A city rule/.test(t) ? 'A law on who may live where' : /papers for a lot|contracts forbid|same clause/.test(t) ? 'A restrictive covenant' : /every loan|lending map|insures loans/.test(t) ? 'Redlining' : /shows a Black couple|sees twelve homes|not feel at home/.test(t) ? 'Racial steering' : /tells white owners|ten calls|spreads fear/.test(t) ? 'Blockbusting' : 'Exclusionary zoning', y = +/\b(1[89]\d\d|20\d\d)\b/.exec(t)[1], a = p.options.find(o => o.key === p.answer).t; if (a !== k) bad(`${t}: says ${a}, read as ${k}`); if (k.startsWith('A law') && !(y > 1909 && y < 1917) || k === 'A restrictive covenant' && y > 1947 || k === 'Redlining' && (y < 1934 || y > 1967)) bad('a year outside the practice: ' + y); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('neighborhood-moves-lab');
  if (data.slug !== 'neighborhood-moves-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > 12) break; }
  }
  return errs;
}
