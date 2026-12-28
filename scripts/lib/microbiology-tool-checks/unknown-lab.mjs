/* Validator for microbiology/data/tools/unknown-lab.json (Unknown Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here from TABLE, which is
   typed by hand from the published sources (docs/tools-v2-unknown-lab-brief.md) and shares nothing with the tool's own table. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));
export const GN = ['ox', 'lac', 'ind', 'mr', 'vp', 'cit', 'ure', 'h2s', 'mot'], GP = ['cat', 'blo', 'coa', 'man', 'nov', 'bac', 'opt', 'bil'];
/* v: varies; . : not used; for the blood plate two letters where strains differ */
export const TABLE = {
  coli: '- + + + - - - - v', shig: '- - - + - - - - -', salm: '- - - + - + - + +', citr: '- v - + - + v v +', kleb: '- + - - + + + - -', ente: '- + - - + + v - +',
  serr: '- - - v + + v - +', pmir: '- - - + v v + + +', pvul: '- - + + - v + + +', morg: '- - + + - - + - +', pseu: '+ - - - - + v - +',
  aur: '+ b + + S . . .', epi: '+ bg - - S . . .', sap: '+ g - v R . . .', pyo: '- b . . . S . -', aga: '- b . . . R . -', pne: '- a . . . . S v', vir: '- ag . . . . R -', fae: '- ag . . . . R +' };
export const cell = (id, t) => { const L = GN.includes(t) ? GN : GP; return TABLE[id].split(' ')[L.indexOf(t)]; };
export const gives = (id, t, o) => { const c = cell(id, t); return c === '.' || c === 'v' || c.includes(o); };
export const left = (pool, res) => pool.filter(id => Object.entries(res).every(([t, o]) => gives(id, t, o)));
const outs = t => t === 'blo' ? ['b', 'a', 'g'] : /nov|bac|opt/.test(t) ? ['S', 'R'] : ['+', '-'];
export const worst = (pool, t) => Math.max(...outs(t).map(o => pool.filter(id => cell(id, t) !== '.' && gives(id, t, o)).length));
const used = (pool, t) => pool.every(id => cell(id, t) !== '.');
/* the fewest tests that always end with one name, by trying every order up to n tests */
export function canDo(pool, n) { if (pool.length < 2) return true; if (!n) return false; const T = GN.includes('ox') && TABLE[pool[0]].split(' ').length === 9 ? GN : GP; return T.some(t => used(pool, t) && worst(pool, t) < pool.length && outs(t).every(o => { const L = left(pool, { [t]: o }); return !L.length || canDo(L, n - 1); })); }
const digits = r => [0, 3, 6].map(k => [1, 2, 4].reduce((a, w, j) => a + (r[GN[k + j]] === '+' ? w : 0), 0)).join('');

export function recheck(p, w, errs) {
  const { model: X } = runtime('unknown-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...p.options.flatMap(o => [o.t, o.why || ''])], words = all.join(' | ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (/\b[aA] [aeio]\w/.test(words.replace(/<[^>]+>/g, ''))) bad('"a" before a vowel'); for (const x of all) if (x !== x.trim() || /  |\.\.|,\.|::/.test(x)) bad(`punctuation: ${x}`);
  if (POS_RE.test(words.replace(/<[^>]+>/g, ''))) bad('a choice is named by its place');
  if (!p.solution.length || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const keys = p.options.map(o => o.key); if (new Set(keys).size !== keys.length || new Set(p.options.map(o => o.t)).size !== keys.length) bad('two options are the same'); if (p.type !== 'find' && keys.length !== 4) bad(`${keys.length} options`);
  if (!keys.includes(p.answer)) bad('the key is not among the options');
  if (p.type !== 'find') { for (const k of keys) { const g = X.check(p, k); if (g.ok !== (k === p.answer)) bad('graded wrong'); if (!g.ok && (!(g.why[0] || '').trim() || BAD.test(g.why[0]))) bad('no reason'); } if (!X.check(p, null).blank) bad('no answer is graded'); }
  if (p.type === 'read') { if (p.show === 'two') { if (p.answer !== p.two.map(t => p.res[t]).join('')) bad('key'); if (!Object.keys(TABLE).some(id => p.two.every(t => cell(id, t) !== '.' && gives(id, t, p.res[t])))) bad('no species gives this pair'); } else if (p.answer !== p.o) bad('key'); return; }
  if (p.type === 'rule') { const L = left(p.pool, p.res); if (L.join() !== p.answer) bad(`key ${p.answer}, the table says ${L}`); if (!used(p.pool, p.t)) bad('this test is not used on all of them'); return; }
  if (p.type === 'next') { const W = Object.fromEntries(keys.map(t => [t, worst(p.pool, t)])), m = Math.min(...Object.values(W)); if (W[p.answer] !== m || Object.values(W).filter(x => x === m).length !== 1) bad(`worst cases ${JSON.stringify(W)}, key ${p.answer}`); if (p.two && m !== 1) bad('does not separate the two'); if (!keys.every(t => used(p.pool, t))) bad('a test that is not used on all of them'); return; }
  if (p.type === 'name' || p.type === 'code') { if (left(p.pool, p.res).length !== 1) bad(`fits ${left(p.pool, p.res)}`); if (p.type === 'name' || p.way === 'who') { if (left(p.pool, p.res)[0] !== p.answer) bad('wrong name'); } if (p.type === 'code') { const d = digits(p.res); if (p.code !== d) bad(`code ${p.code}, not ${d}`); if (p.way === 'make' && p.answer !== d) bad('key'); if (p.way === 'read' && p.answer !== 'k' + d[p.group]) bad('digit'); } return; }
  if (p.type === 'trust' && p.way === 'control') { const [P, N] = outs(p.t); if (cell(p.known[0], p.t) !== P || cell(p.known[1], p.t) !== N) bad('a known culture has no clear result'); const [a, b, u] = p.three, k = a === P && b === N ? (u === P ? 'pos' : 'neg') : a === N && b === N ? 'dead' : a === P && b === P ? 'dirty' : '?'; if (k !== p.answer) bad(`key ${p.answer}, the tubes say ${k}`); return; }
  if (p.type === 'trust') { if (left(p.pool, p.res).length) bad('one row fits after all'); const fit = []; p.pool.forEach((x, i) => p.pool.slice(i + 1).forEach(y => { if (Object.entries(p.res).every(([t, o]) => o === '+' ? gives(x, t, '+') || gives(y, t, '+') : gives(x, t, '-') && gives(y, t, '-'))) fit.push([x, y].join()); })); if (fit.join('|') !== p.answer) bad(`pairs that fit: ${fit.join(' | ')}, key ${p.answer}`); return; }
  if (p.type === 'find') {
    if (!canDo(p.pool, p.budget) || canDo(p.pool, p.budget - 1)) bad(`${p.budget} is not the fewest`); if (p.way.length > p.budget) bad('the shown way is too long');
    const res = {}; for (const t of p.way) { if (!used(left(p.pool, res), t)) bad(`${t} is run too early`); res[t] = p.u.res[t]; } if (left(p.pool, res).join() !== p.answer) bad('the shown way does not end with the name');
    if (!X.check(p, p.answer, res).ok) bad('the shown way is not accepted'); if (!X.check(p, null, {}).blank) bad('no test is graded'); const o = keys.find(k => k !== p.answer), g = X.check(p, o, res); if (g.ok || !g.why[0] || BAD.test(g.why[0])) bad('a wrong name is accepted');
    if (Object.keys(p.u.res).length > p.budget) { const all = X.check(p, p.answer, p.u.res); if (all.ok || !all.over) bad('too many tests are accepted'); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('unknown-lab');
  if (data.slug !== 'unknown-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), n = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (at[t.value] && p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > n) break; }
  }
  return errs;
}
