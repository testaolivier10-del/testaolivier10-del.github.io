/* Validator for cellbiology/data/tools/gel-lab.json (Gel Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with a separate
   model: the DNA is a row of 100 bp blocks, a cut breaks the bond in front of a block, and pieces are found by walking from
   block to block, never with the tool's subtraction. Sizes on the gel are found by bisection. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const down = a => [...a].sort((x, y) => y - x), eq = (a, b) => a.length === b.length && down(a).every((x, i) => x === down(b)[i]);

/* Pieces, in blocks: join neighbors whose bond is whole (union find), then count each group. */
export function walk(shape, L, cuts) {
  const up = Array.from({ length: L }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i]; return i; }, cut = new Set(cuts);
  for (let i = shape === 'circle' ? 0 : 1; i < L; i++) if (!cut.has(i)) up[root(i)] = root((i - 1 + L) % L);
  const n = {}; for (let i = 0; i < L; i++) n[root(i)] = (n[root(i)] || 0) + 1; return down(Object.values(n));
}
export const dig = (st, k) => walk(st.shape, st.L, k === 'A' ? st.A : k === 'B' ? st.B : [...st.A, ...st.B]);
/* The size at a distance: a straight line through (ln 3000, 32) and (ln 1000, 50). */
export function sizeAt(mm) { let a = 1, b = 1e6; for (let i = 0; i < 200; i++) { const m = Math.sqrt(a * b), d = 32 + 18 * (Math.log(3000) - Math.log(m)) / (Math.log(3000) - Math.log(1000)); if (d > mm) a = m; else b = m; } return Math.sqrt(a * b); }
const kb = u => (u / 10).toFixed(1);

export function recheck(p, w, errs) {
  const { model: X } = runtime('gel-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(s => s.why), ...(p.whys || [])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const st = p.st, no = (a, m) => { const g = X.check(p, a); if (g.ok || g.blank || !g.why[0] || BAD.test(g.why.join())) bad(m); };
  const options = () => { if (new Set(p.options.map(o => o.key)).size !== p.options.length || p.options.filter(o => o.key === p.answer).length !== 1) bad('options'); for (const o of p.options) { if (o.key === p.answer) { if (!X.check(p, o.key).ok) bad('the key is graded wrong'); } else no(o.key, `${o.key} graded right or without a reason`); } if (!X.check(p, null).blank) bad('blank is graded'); };
  if (st && [...st.A, ...st.B].some(c => !Number.isInteger(c) || c < 0 || c >= st.L)) bad('a site off the DNA');
  if (p.type === 'pieces') {
    const key = dig(st, p.lane); if (!eq(key, p.key)) bad(`key ${p.key}, solved ${key}`);
    for (const t of [key.map(kb).join(', '), key.map(kb).reverse().join(' '), key.map(u => u * 100).join(' ') + ' bp', key.map(kb).join(' and ') + ' kb']) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`);
    no(key.slice(1).map(kb).join(' ') || '9.9', 'a missing piece is graded right'); no([key[0] + 3, ...key.slice(1)].map(kb).join(' '), 'a wrong total is graded right'); no(p.wrong.shape.map(kb).join(' '), 'the other shape is graded right');
    if (!eq(p.wrong.shape, walk(st.shape === 'circle' ? 'line' : 'circle', st.L, p.lane === 'A' ? st.A : [...st.A, ...st.B]))) bad('the other shape'); for (const t of ['', 'abc']) if (!X.check(p, t).blank) bad('blank or text is graded');
  } else if (p.type === 'lane') {
    const key = dig(st, 'AB'), fit = p.lanes.map((l, i) => eq(l, key) ? String(i) : '').filter(Boolean); if (fit.length !== 1 || fit[0] !== p.answer) bad(`lanes ${fit} fit`); if (p.lanes.length !== 4) bad('not four lanes'); options();
  } else if (p.type === 'size') {
    const key = sizeAt(p.mm); if (Math.abs(key / p.key - 1) > 1e-6) bad(`key ${p.key}, solved ${key}`);
    const near = p.ladder.some((x, i) => i && x < key && key < p.ladder[i - 1]); if (!near) bad('outside the ladder');
    for (const f of [1, 1.07, 0.935]) if (!X.check(p, String(Math.round(key * f))).ok) bad(`${f} graded wrong`); if (!X.check(p, (key / 1000).toFixed(2) + ' kb').ok) bad('kb graded wrong');
    for (const f of [1.12, 0.88, 2, 0.5, 10, 0.1]) no(String(Math.round(key * f)), `${f} graded right`); for (const s of p.slips) no(String(Math.round(s.value)), 'a slip is graded right'); for (const t of ['', 'long']) if (!X.check(p, t).blank) bad('blank or text is graded');
  } else if (p.type === 'count') {
    const ls = dig(st, 'A'); if (!eq([...new Set(ls)], p.seen)) bad(`bands ${p.seen}, solved ${ls}`); if (st.A.length !== p.key) bad('key');
    // no other number of sites fits what is shown: every way to fill the length with the sizes seen, each at least once
    const fits = new Set(), go = (k, left, n) => { if (k === p.seen.length) { if (!left) fits.add(n); return; } for (let q = 1; q * p.seen[k] <= left && q < 6; q++) go(k + 1, left - q * p.seen[k], n + q); }; go(0, st.L, 0);
    const sites = [...fits].map(n => st.shape === 'circle' ? n : n - 1).filter(n => n >= 1 && n <= 4); if (sites.length !== 1 || sites[0] !== p.key) bad(`${sites} sites fit`); options();
  } else if (p.type === 'map') {
    for (const k of ['A', 'B', 'AB']) if (!eq(dig(st, k), p.goal[k])) bad(`goal ${k}`);
    if (!X.check(p, st).ok) bad('the map itself is graded wrong'); if (X.check(p, p.start).ok) bad('the start already fits');
    const L = st.L, C = st.shape === 'circle', turn = f => ({ ...st, A: st.A.map(f), B: st.B.map(f) }), same = C ? [turn(x => (x + 7) % L), turn(x => (L - x) % L)] : [turn(x => L - x)]; for (const m of same) if (!X.check(p, m).ok) bad('the same map, turned or read backward, is graded wrong');
    for (let d = 0; d < L; d++) { const B = st.B.map(x => (x + d) % L); if (B.some(x => st.A.includes(x) || !C && !x)) continue; const m = { ...st, B }, off = ['A', 'B', 'AB'].some(k => { const g = dig(m, k); return g.length !== p.goal[k].length || g.some((x, i) => Math.abs(x - p.goal[k][i]) > 1); }); const g = X.check(p, m); if (g.ok === off) bad(`shift ${d} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); }
    no({ ...st, B: [] }, 'no second enzyme graded right'); no({ ...st, A: [], B: [] }, 'uncut graded right');
  } else if (p.type === 'orient') {
    const { P, G, a, b } = p.parts, T = P + G, j = P; // the plasmid first, then the gene: the join at its left is at P
    const c = { left: walk('circle', T, [j - a, j + b]), right: walk('circle', T, [j - a, j + G - b]), none: walk('circle', P, [P - a]) }; for (const k of Object.keys(c)) if (!eq(c[k], p.cases[k])) bad(`case ${k}`);
    const fit = Object.keys(c).filter(k => eq(c[k], p.seen)); if (fit.length !== 1 || fit[0] !== p.answer) bad(`${fit} fit`); if (!eq(dig(p.after, 'A'), p.seen)) bad('the picture after'); options();
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('gel-lab');
  if (data.slug !== 'gel-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Map((data.contexts || []).flatMap(c => (c.types || []).map(t => [t, c.topic])));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (p.topic !== have.get(t.value)) errs.push(`${w}: topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
