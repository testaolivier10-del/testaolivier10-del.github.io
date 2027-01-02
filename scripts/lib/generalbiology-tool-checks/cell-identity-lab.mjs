/* Validator for generalbiology/data/tools/cell-identity-lab.json (Cell Identity Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words
   and table, with this file's own logic. Every option is judged, so that no problem has two right answers. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|  /;
const NUM = { two: 2, three: 3, four: 4 };
// our own list of the pairs, as the papers give them
export const PAIR = { insulin: ['PDX1', 'MAFA'], 'beta-globin': ['GATA1', 'KLF1'], rhodopsin: ['CRX', 'NRL'], 'creatine kinase': ['MYOD1', 'MEF2'] };
const words = t => t.toLowerCase().replace(/^factors? /, '').split(/, | and /).map(x => x.trim()).filter(Boolean);
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));

export function recheck(p, w, errs) {
  const { model: X } = runtime('cell-identity-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {})];
  const broken = all.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || all.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (all.some(t => /\b(wants to|tries|likes|knows|decides to)\b/i.test((t || '').replace('A lab wants to', '')))) bad('a cell with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const judge = f => { for (const o of p.options) if (!!f(o.t) !== (o.key === p.answer)) bad(`"${o.t}" judged ${!!f(o.t)}: ${p.text}`); };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options: ' + p.options.map(o => o.t).join(' / '));
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const needs = () => Object.fromEntries([...p.text.matchAll(/((?:Gene [A-Z])|Insulin|Beta-globin|Rhodopsin|Creatine kinase) needs (?:factors )?([^.]+)\./g)].map(m => [m[1].toLowerCase(), words(m[2])]));
  if (p.type === 'genes') {
    const N = needs(), have = words((/nucleus holds ([^.]+)\./.exec(p.text) || / cell has ([^.]+)\./.exec(p.text))[1]), yes = Object.keys(N).filter(g => N[g].every(t => have.includes(t)));
    if (Object.keys(N).length !== (p.id === 'real' ? 4 : 3) || !yes.length) bad('the genes'); if (p.id === 'real') for (const g in PAIR) if (!same(N[g], PAIR[g].map(x => x.toLowerCase()))) bad('a wrong pair for ' + g);
    judge(t => same(words(t), yes));
  } else if (p.type === 'factors' && p.id === 'rule') {
    const N = needs(), m = /In one cell (.+?) runs? strongly, but (.+?) do(?:es)? not/.exec(p.text), run = words(m[1]), not = words(m[2]); if (run.length + not.length !== 3) bad('three genes');
    judge(t => { const S = words(t); return run.every(g => N[g].every(x => S.includes(x))) && not.every(g => !N[g].every(x => S.includes(x))); });
  } else if (p.type === 'factors') {
    const lv = Object.fromEntries(Object.keys(PAIR).map(g => [g, p.text.includes('a lot of ' + g) ? 2 : p.text.includes('a little ' + g) ? 1 : 0]));
    judge(t => !/^All eight/.test(t) && Object.keys(PAIR).every(g => { const [a, b] = PAIR[g], one = new RegExp(`either ${a} or ${b}`, 'i').test(t), n = one ? 1 : [a, b].filter(x => t.includes(x)).length; return n === lv[g]; }));
  } else if (p.type === 'same') {
    if (p.pair[0] === p.pair[1]) bad('one cell twice');
    if (p.id === 'copies') { const n = +/takes (\d+)/.exec(p.text)[1]; judge(t => parseInt(t, 10) === 2 * n); }
    else if (p.id === 'why') judge(t => /transcription factors/.test(t));
    else if (p.id === 'half') judge(t => /^Yes: the nucleus still has/.test(t));
    else { const dna = /the DNA of the/.test(p.text), [, prot] = /for (?:the DNA of the |mRNA of the |the )(.+?)(?: gene| protein)\?? ?/.exec(p.text), user = X.KINDS.find(k => k.p === prot); if (!user) return bad('whose gene is ' + prot); judge(t => dna ? /^It is in both/.test(t) : t.startsWith(`Much of it in the ${user.n},`)); }
  } else if (p.type === 'cut') {
    const m = /has (\w+) switches, for ([^.]+)\./.exec(p.text), T = words(m[2]); if (NUM[m[1]] !== T.length) bad('the number of switches');
    if (p.id === 'one' || p.id === 'two') { const c = words(/You cut the (.+?) switch/.exec(p.text)[1]); if (!c.every(x => T.includes(x))) bad('cuts what is not there'); const left = T.filter(x => !c.includes(x)); judge(t => same(words(t).filter(x => x !== 'nowhere'), left)); }
    else if (p.id === 'gene') judge(t => t === 'Nowhere');
    else { const x = (/everywhere but in the (\w+)/.exec(p.text) || /in the (\w+), while/.exec(p.text))[1]; judge(t => t.startsWith(`The ${x} switch`)); }
  } else if (p.type === 'read') {
    const R = p.table.rows;
    if (p.id === 'map') { const t = /holds the (\w+) switch/.exec(p.text)[1], c = p.table.head.findIndex(h => h.toLowerCase() === t), lowRows = R.slice(1).filter(r => +r[c] < 30), other = 3 - c; if (c < 1 || lowRows.length !== 1 || R.slice(1).some(r => +r[c] >= 30 && +r[c] < 85)) return bad('the table'); if (R.slice(1).filter(r => +r[other] < 30).length !== 1 || +lowRows[0][other] < 85) bad('the other column'); judge(o => o === 'Piece ' + lowRows[0][0].slice(-1)); }
    else { const [z, a, b, ab] = R.map(r => +r[1]), hi = v => v >= 30; if ([z, a, b, ab].some(v => v > 12 && v < 30)) bad('a number in between'); judge(t => /only with both/.test(t) ? !hi(a) && !hi(b) && hi(ab) : /Either/.test(t) ? hi(a) && hi(b) && hi(ab) : /blocks/.test(t) ? hi(a) && !hi(b) && !hi(ab) : /does nothing/.test(t) ? hi(a) && !hi(b) && hi(ab) : ![z, a, b, ab].some(hi)); if (hi(z)) bad('on without factors'); }
  } else if (p.type === 'set') {
    const want = Object.keys(PAIR).map(g => { const i = p.text.indexOf(g), k = Math.max(p.text.lastIndexOf('a lot of', i), -1), l = p.text.lastIndexOf('trickle of', i), n = p.text.lastIndexOf(' no ', i); if (i < 0) bad(g + ' is not named'); return l > k && l > n ? 1 : n > k && n > l ? 0 : 2; }); if (want.join() !== p.want.join()) return bad(`wants ${p.want}, the words say ${want}`);
    const ok = S => Object.values(PAIR).every((f, i) => f.filter(t => S.includes(t)).length === want[i]), F = Object.values(PAIR).flat(); if (ok(p.start)) bad('starts solved'); if (!ok(p.way)) bad('the shown way misses');
    for (let i = 0; i < 256; i++) { const S = F.filter((t, j) => i >> j & 1), g = X.check(p, S); if (g.ok !== ok(S)) return bad(`${S}: graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cell-identity-lab');
  if (data.slug !== 'cell-identity-lab') errs.push(`slug "${data.slug}"`);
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
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
