/* Validator for cellbiology/data/tools/protein-sorting-lab.json (Protein Sorting Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   answer code. goes() is a second, separately written statement of the sorting rules (a table of conditions, first match wins),
   sides() folds a membrane protein by parity, and the tables of the problems are read back as a student would. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));

// where a protein ends up, or 'open' when there is no general answer; broken: the part of the cell that does not work
export function goes(p, broken) {
  const all = [p.s, p.a, p.b, p.e], h = x => all.includes(x), end = p.e, first = p.s;
  if (first === 'er') {
    if (broken === 'srp') return 'cyt'; if (broken === 'sr') return 'ribo';
    if (end === 'kdel' && h('patch')) return 'open'; if (broken === 'copii') return 'er';
    if (end === 'kdel') return broken === 'kdelr' ? 'out' : 'er'; if (h('patch')) return broken === 'tag' ? 'out' : 'lys';
    return broken === 'snare' ? 'ves' : 'out';
  }
  // finished in the cytosol: receptors there compete
  const claims = [first === 'mt' && 'mat', h('nls') && 'nuc', end === 'skl' && 'px'].filter(Boolean);
  if (claims.length > 1) return 'open'; if (!claims.length) return 'cyt';
  if (claims[0] === 'mat') return broken === 'tom' ? 'cyt' : 'mat'; if (claims[0] === 'px') return broken === 'pex' ? 'cyt' : 'px';
  if (broken === 'imp') return 'cyt'; return h('nes') ? (broken === 'exp' ? 'nuc' : 'both') : 'nuc';
}
// the side of every part of a membrane protein: the first part from the signal or the charges, then alternating
export function sides(m) { const start = m.cut || m.plus === 'after' ? 1 : 0; return Array.from({ length: m.n + 1 }, (_, i) => (start + i) % 2 ? 'lum' : 'cyt'); }
// read a protein back from its words
export function readBack(t) {
  const p = { s: null, a: null, b: null, e: null }, W = [[/an? ER signal/i, 'er'], [/a mitochondrial signal/i, 'mt'], [/import signal/i, 'nls'], [/export signal/i, 'nes'], [/lysosome patch/i, 'patch'], [/KDEL/, 'kdel'], [/SKL/, 'skl']];
  if (/no sorting signal/i.test(t)) return p;
  for (const part of t.split(/, | and (?=an? |KDEL|SKL)/)) { const id = (W.find(w => w[0].test(part)) || [])[1]; if (!id) return null; const k = /at the start/.test(part) ? 's' : /at the very end/.test(part) ? 'e' : p.a ? 'b' : 'a'; p[k] = id; } return p;
}
const SEEN = { cyt: 'In the cytosol', ribo: 'Unfinished, on ribosomes', er: 'In the ER', out: 'Outside the cell', ves: 'In vesicles under the surface', lys: 'In lysosomes', mat: 'In mitochondria', px: 'In peroxisomes', both: 'In nucleus and cytosol' };

export function recheck(p, w, errs) {
  const { model: X } = runtime('protein-sorting-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const texts = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.slips || []).map(s => s.why), JSON.stringify(p.table || '')].join('\n');
  if (BAD.test(texts)) bad('a text prints NaN, undefined or null'); if (/\.\.|  | ,|—/.test(texts)) bad('punctuation');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const no = (a, m) => { const g = X.check(p, a); if (g.ok || g.blank || !g.why[0] || BAD.test(g.why.join())) bad(m); }, near = (a, b) => Math.abs(a - b) < 0.06, key = k => { if (p.options ? k !== p.answer : !near(k, p.key)) bad(`${p.sub}: solved ${k}, key ${p.options ? p.answer : p.key}`); };
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.filter(o => o.key === p.answer).length !== 1) bad('options');
    for (const o of p.options) if (o.key === p.answer) { if (!X.check(p, o.key).ok) bad('the key is graded wrong'); } else { if (!o.why) bad(`${o.key} has no reason`); no(o.key, `${o.key} graded right`); } if (!X.check(p, null).blank) bad('blank is graded');
  } else { for (const t of [String(p.key), X.comma(p.key).length > 3 && p.key % 1 === 0 ? X.comma(p.key) : String(p.key), `${p.key} ${p.unit}`]) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`); no(String(p.key * 2 + 3), 'a wrong number graded right'); for (const x of p.slips) no(String(x.v), 'a slip is graded right'); for (const t of ['', '??']) if (!X.check(p, t).blank) bad('blank or text is graded'); }
  const same = (a, b) => ['s', 'e'].every(k => a[k] === b[k]) && [a.a, a.b].filter(Boolean).sort().join() === [b.a, b.b].filter(Boolean).sort().join(), row = l => p.table.rows.find(r => r[0] === l);
  switch (p.sub) {
    case 'place': { const q = readBack(/has (.*?)\. Where/.exec(p.text)[1]); if (!q || !same(q, p.p)) bad('the words do not give the protein'); key(goes(p.p)); break; }
    case 'edit': { const q = readBack(/has (.*?)\. You/.exec(p.text)[1]); if (!q || !same(q, p.was)) bad('the words do not give the protein'); if (same(p.was, p.p)) bad('nothing changes'); key(goes(p.p)); break; }
    case 'pick': for (const o of p.options) { const q = readBack(o.t); if (!q || (goes(q) === p.dest) !== (o.key === p.answer) || goes(q) === 'open') bad(`option "${o.t}"`); } break;
    case 'table': { const need = p.table.rows.filter(r => r[1] === 'No').map(r => r[0]), can = p.table.rows.filter(r => r[2] === 'Yes').map(r => r[0]), L = 'ABCDE'; if (!can.length) bad('no signal'); if (p.q.to === 'mat' && can.join() !== 'A' || p.q.to === 'px' && can.join() !== 'E') bad('signal at the wrong end'); if (can.length === 1 && !need.includes(can[0]) || can.length === 2 && can.some(c => need.includes(c))) bad('the two tests contradict each other'); key(can.length === 2 ? 'two' : 'p' + L.indexOf(can[0])); break; }
    case 'claim': key(/loses/.test(p.text) ? (/still gets/.test(p.text) ? 'notneed' : 'need') : /now goes/.test(p.text) ? 'enough' : 'notenough'); break;
    case 'next': key(/^Without/.test(p.text) ? 'gfp' : 'cut'); break;
    case 'full': key(p.given.hi * p.given.ph / 100); if (p.key <= p.given.lo * p.given.pl / 100 || p.given.ph >= p.given.pl) bad('the numbers do not show a limit'); break;
    case 'pile': { const fits = X.PARTS.filter(x => X.CARGO.every(c => { const d = goes(arr(c.p), x.id); return row(c.name)[2] === (d === 'nuc' ? (c.id === 'shut' ? 'Only in the nucleus' : 'In the nucleus') : SEEN[d]); })); if (fits.length !== 1) bad(`${fits.length} parts fit the table`); key(fits[0] && fits[0].id); break; }
    case 'predict': key(goes(p.p, p.id)); break;
    case 'drug': { const [n0, n1, m0, m1] = [...p.table.rows[0].slice(1), ...p.table.rows[1].slice(1)].map(parseFloat); if (n0 < 60 || n1 > 25) bad('the normal protein does not shuttle'); key(m0 < 30 ? 'nes' : m1 > 60 ? 'nls' : 'none'); break; }
    case 'ends': { const s = sides(p.m); key(`${s[0]}-${s[s.length - 1]}`); break; }
    case 'count': { const n = /one peak/.test(p.text) ? 1 : +/shows (\d+) peaks/.exec(p.text)[1]; key(n - (/smaller\. No sugars/.test(p.text) ? 1 : 0)); break; }
    case 'loop': key(sides(p.m)[p.k]); break;
    case 'kind': p.options.forEach(o => { const m = p.ms[+o.key.slice(1)], s = sides(m); if ((`${s[0]}-${s[s.length - 1]}` === p.want) !== (o.key === p.answer)) bad('more or fewer than one design fits'); }); break;
    case 'protease': key(p.given.h + (sides(p.m)[0] === 'lum' ? p.given.a : p.given.b)); break;
    case 'sugar': key(2.5 * p.sites.reduce((t, v, i) => t + (sides(p.m)[i] === 'lum' ? v : 0), 0)); break;
    case 'start': key(p.ask === 'first' ? 'cyt' : ['out', 'er', 'lys'].includes(p.dest) ? 'erm' : 'free'); break;
    case 'how': key({ out: 'enter', er: 'enter', lys: 'enter', nuc: 'pore', mat: 'gates', px: 'folded' }[p.dest]); break;
    case 'band': { const g = p.given; if (Math.abs(p.key - ((g.tot - g.aa) * 0.11 + g.su * 2.5)) > 0.051) bad('band'); break; }
    case 'mix': { const inside = !/after the protein is finished|has lost its ER signal/.test(p.text), open = /detergent/.test(p.text); key(!inside ? (/has lost/.test(p.text) ? 'nosig' : 'late') : open ? 'det' : 'ok'); break; }
    default: bad(`unknown kind ${p.sub}`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('protein-sorting-lab');
  if (data.slug !== 'protein-sorting-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value}/${p.sub} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before + 3) break;
    }
  }
  return errs;
}
