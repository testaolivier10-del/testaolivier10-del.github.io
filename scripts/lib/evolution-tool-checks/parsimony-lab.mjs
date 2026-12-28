/* Validator for evolution/data/tools/parsimony-lab.json (Parsimony Lab), run by check-evolution-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without Fitch's
   algorithm: the fewest changes are found by trying every state at every branch point (steps). */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
const plain = x => JSON.parse(JSON.stringify(x));
const sum = a => a.reduce((x, y) => x + y, 0);

/* Every way to put a state at every branch point: the fewest changes over all of them. */
export function steps(tree, site) {
  const inner = [], edges = [], states = [...new Set(site)];
  (function walk(t) { if (typeof t === 'number') return { tip: t }; const me = { at: inner.length }; inner.push(me); for (const k of t) edges.push([me, walk(k)]); return me; })(tree);
  let best = Infinity; const pick = Array(inner.length).fill(0), st = x => x.tip != null ? site[x.tip] : states[pick[x.at]];
  for (;;) { best = Math.min(best, edges.filter(([a, b]) => st(a) !== st(b)).length); let i = 0; while (i < pick.length && ++pick[i] === states.length) pick[i++] = 0; if (i === pick.length) return best; }
}
/* Changes for a table of costs (Sankoff), for the many trees of a full search. */
export function cost(tree, site) {
  const states = [...new Set(site)], c = t => typeof t === 'number' ? states.map(s => s === site[t] ? 0 : 99) : (([a, b]) => states.map((s, i) => Math.min(...a.map((x, j) => x + (i !== j))) + Math.min(...b.map((x, j) => x + (i !== j)))))(t.map(c)); return Math.min(...c(tree));
}
/* Every rooted tree of a set of tips, by splitting it in two in every way. */
export function allTrees(tips) { if (tips.length === 1) return [tips[0]]; const [f, ...rest] = tips, o = []; for (let m = 0; m < 2 ** rest.length - 1; m++) { const a = [f], b = []; rest.forEach((x, i) => (m >> i & 1 ? a : b).push(x)); for (const l of allTrees(a)) for (const r of allTrees(b)) o.push([l, r]); } return o; }
const range = m => Array.from({ length: m }, (_, i) => i + 1);
const inf = s => { const n = {}; for (const x of s) n[x] = (n[x] || 0) + 1; return Object.values(n).filter(x => x > 1).length > 1; };
const least = s => new Set(s).size - 1;

export function recheck(p, w, errs) {
  const { model: X } = runtime('parsimony-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  if (words.some(t => typeof t !== 'string' || !t || BAD.test(t))) bad('a text is broken: ' + words.find(t => typeof t !== 'string' || !t || BAD.test(t)));
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.sites.some(s => s.length !== p.m + 1 || /[^ACGT]/.test(s))) bad('the table is broken');
  if (p.tree && (p.tree[0] !== 0 || X.tips(p.tree).sort().join() !== [0, ...range(p.m)].join())) bad('the tree is broken');
  const n = p.tree ? p.sites.map(s => steps(p.tree, s)) : [];
  if (p.type === 'one' || p.type === 'score') {
    const key = sum(n); if (p.key !== key) bad(`key ${p.key}, solved ${key}`); if (!X.check(p, String(key)).ok || !X.check(p, ` ${key} `).ok) bad('the right number is graded wrong'); if (!X.check(p, '').blank || !X.check(p, '2.5').blank) bad('an empty box or a fraction is graded');
    for (let k = 0; k < 16; k++) if (k !== key) { const g = X.check(p, String(k)); if (g.ok || !g.why[0]) bad(`${k} is not answered`); } if (new Set(p.slips.map(s => s.value)).size !== p.slips.length) bad('two slips share a number');
  } else if (p.tapCols) {
    const key = p.sites.map((s, i) => (p.type === 'informative' ? inf(s) : n[i] > least(s)) ? i : -1).filter(i => i >= 0); if (key.join() !== p.key.join()) bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, []).blank) bad('nothing tapped is graded'); for (let m = 1; m < 2 ** p.sites.length; m++) { const a = p.sites.map((_, i) => i).filter(i => m >> i & 1), g = X.check(p, a); if (g.ok !== (a.join() === key.join())) bad(`${a} graded ${g.ok}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
  } else if (p.type === 'pick') {
    const c = [[0, [3, [1, 2]]], [0, [2, [1, 3]]], [0, [1, [2, 3]]]].map(t => sum(p.sites.map(s => steps(t, s)))), lo = Math.min(...c), key = c.filter(x => x === lo).length > 1 ? 'tie' : 'k' + c.indexOf(lo);
    if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${c})`); if (p.options.length !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === key)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, null).blank) bad('no answer is graded');
    if (key !== 'tie' && sum(p.sites.map(s => steps(p.best, s))) !== lo) bad('the tree shown at the end is not the best');
  } else if (p.type === 'best') {
    const all = allTrees(range(p.m)).map(t => [0, t]), c = all.map(t => sum(p.sites.map(s => cost(t, s)))), lo = Math.min(...c); if (all.length !== p.trees) bad(`${all.length} trees, says ${p.trees}`);
    if (p.min !== lo || c.filter(x => x === lo).length !== p.ways) bad(`fewest ${p.min} in ${p.ways} trees, solved ${lo}`); if (sum(n) < lo + 2) bad('the start is nearly there'); if (X.check(p, p.tree).ok || !X.check(p, p.best).ok) bad('graded wrong');
    all.forEach((t, i) => { if (X.check(p, t).ok !== (c[i] === lo)) bad(`${JSON.stringify(t)} graded wrong`); });
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('parsimony-lab');
  if (data.slug !== 'parsimony-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= (t.value === 'best' ? SEEDS / 3 : SEEDS); i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
