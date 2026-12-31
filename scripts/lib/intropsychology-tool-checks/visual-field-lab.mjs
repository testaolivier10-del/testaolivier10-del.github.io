/* Validator for intropsychology/data/tools/visual-field-lab.json (Visual Field Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every type. The way of the light is worked out again here from a
   table of the eight fiber bundles, written down apart from the model, and every answer is found again from it. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/;

/* each part of the view: from, to, and for each eye the hemisphere it ends in and the places its fibers pass before they get there */
const WAYS = [
  { from: -90, to: -60, L: ['R', 'nerveL', 'cross', 'pathR'] },
  { from: -60, to: 0, L: ['R', 'nerveL', 'cross', 'pathR'], R: ['R', 'nerveR', 'pathR'] },
  { from: 0, to: 60, L: ['L', 'nerveL', 'pathL'], R: ['L', 'nerveR', 'cross', 'pathL'] },
  { from: 60, to: 90, R: ['L', 'nerveR', 'cross', 'pathL'] }];
export function solve(st, a) {
  const pts = st.free ? [-18, 18] : Math.abs(a) <= 2 ? [-1, 1] : [a], eyes = new Set(), hemi = new Set();
  for (const x of pts) for (const w of WAYS) { if (x < w.from || x > w.to) continue; for (const e of ['L', 'R']) { if (!w[e] || st.cover[e]) continue; eyes.add(e); if (!w[e].slice(1).some(c => st.cut[c])) hemi.add(w[e][0]); } }
  const know = new Set(hemi); if (hemi.size && !st.cut.bridge) { know.add('L'); know.add('R'); }
  return { eyes, hemi, know };
}
export function result(st) { const l = [[st.item, st.a]]; if (st.b != null) l.push([st.item2, st.b]); const s = l.map(([k, a]) => [k, solve(st, a)]); return { all: s, says: s.filter(x => x[1].know.has('L')).map(x => x[0]), draws: s.filter(x => x[1].know.has('R')).map(x => x[0]), seen: s.filter(x => x[1].know.size).map(x => x[0]) }; }
const two = z => z.size === 2 ? 'both' : z.size ? [...z][0] : 'none', plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

export function recheck(p, w, errs) {
  const { model: X } = runtime('visual-field-lab'), bad = m => errs.push(`${w}: ${m}`), st = p.st, r = result(st), me = r.all[0][1];
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), plain(X.sentence(st)), X.speech(st)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const o = X.out(st); if (o.says.join() !== r.says.join() || o.draws.join() !== r.draws.join() || two(new Set(['L', 'R'].filter(h => o.a.hemi[h]))) !== two(me.hemi) || two(new Set(['L', 'R'].filter(h => o.a.eyes[h]))) !== two(me.eyes)) bad('the picture shows something else than the table of fibers');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(x => x.t)).size !== 4) bad('not four different options');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
    // the words of the problem name every cover and cut, unless finding the cut is the question
    if (p.type !== 'cut') { for (const c of X.CUTS) if (st.cut[c] && c !== 'bridge' && !p.text.includes(X.PLACE[c])) bad(`the cut ${c} is not in the text`); for (const [e, n] of [['L', 'left'], ['R', 'right']]) if (st.cover[e] !== new RegExp(`The ${n} eye is covered`).test(p.text)) bad('covers'); }
  }
  if (p.type === 'hemi' && p.answer !== two(me.hemi)) bad(`answer ${p.answer}, solved ${two(me.hemi)}`);
  if (p.type === 'eyes' && p.answer !== two(me.eyes)) bad(`answer ${p.answer}, solved ${two(me.eyes)}`);
  if (p.type === 'says') {
    const t = p.options.find(x => x.key === p.answer).t, [a, b] = t.split(', left hand draws '), has = (s, l) => r.all.every(([k]) => s.includes(X.ITEMS[k]) === l.includes(k)); if (!has(a, r.says) || !has(b, r.draws)) bad(`answer "${t}", solved ${r.says} / ${r.draws}`); if (/bridge between the hemispheres is cut/.test(p.text) !== st.cut.bridge) bad('the bridge in the text');
  }
  if (p.type === 'cut') {
    const see = s => ['L', 'R'].map(e => [-75, -30, 30, 75].map(a => solve({ ...s, cover: { L: e !== 'L', R: e !== 'R' }, free: false }, a).hemi.size ? 1 : 0).join('')).join(' '), mine = see(st), hit = p.options.filter(x => see(X.state({ cut: { [x.key]: true } })) === mine).map(x => x.key); if (hit.length !== 1 || hit[0] !== p.answer) bad(`from the view: ${hit}, answer ${p.answer}`); if (st.cut.bridge && (r.says.length || !r.draws.length)) bad('the text of the bridge does not fit');
  }
  if (p.type === 'look') { const k = (r.says.length ? 'y' : 'n') + (result({ ...st, free: true }).says.length ? 'y' : 'n'); if (k !== p.answer) bad(`answer ${p.answer}, solved ${k}`); }
  if (p.type === 'set') {
    if (X.check(p, st).ok) bad('the start already does it'); if (!X.check(p, p.sol).ok) bad('the shown solution does not do it'); const g = X.check(p, st); if (!g.why[0] || BAD.test(g.why[0])) bad('no reason');
    const here = ['nerveL', 'cross', 'pathR', 'bridge']; if (Object.keys(p.sol.cut).some(c => p.sol.cut[c] && !here.includes(c))) bad('the solution needs a cut the picture does not offer');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('visual-field-lab');
  if (data.slug !== 'visual-field-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before + 3) break; }
  }
  return errs;
}
