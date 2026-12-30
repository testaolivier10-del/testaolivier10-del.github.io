/* Validator for sociology/data/tools/job-chairs-lab.json (Job Chairs Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   counts: seat() below hands out the jobs one by one, and best() finds the most jobs any matching could fill. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\bhe\b|\bshe\b|\bhis\b|\bher\b/;
const plain = x => JSON.parse(JSON.stringify(x));

/* The rule in the text, played person by person. Returns the people on the bench and the empty jobs. */
export function seat(J, c, tr) {
  const jobs = Array.from({ length: J }, (_, i) => ({ cert: i < c, by: null })), has = p => tr.includes(p), line = Array.from({ length: 20 }, (_, i) => i);
  const go = (p, ok) => { const j = jobs.find(x => x.by == null && ok(x)); if (j) j.by = p; return !!j; }, placed = new Set();
  for (const p of line.filter(has)) if (go(p, j => j.cert)) placed.add(p);
  for (const p of [...line.filter(has), ...line.filter(p => !has(p))]) if (!placed.has(p) && go(p, j => !j.cert)) placed.add(p);
  return { left: line.filter(p => !placed.has(p)), empty: jobs.filter(j => j.by == null).length, filled: placed.size };
}
/* The largest matching, by augmenting paths: no other way to hand out the jobs fills more. */
export function best(J, c, tr) {
  const by = Array(J).fill(-1); let n = 0;
  const tryP = (p, seen) => { for (let j = 0; j < J; j++) if (!seen[j] && (j >= c || tr.includes(p))) { seen[j] = 1; if (by[j] < 0 || tryP(by[j], seen)) { by[j] = p; return true; } } return false; };
  for (let p = 0; p < 20; p++) if (tryP(p, [])) n++;
  return n;
}
const at = s => seat(s.J, Math.min(s.c, s.J), s.tr);

export function recheck(p, w, errs) {
  const { model: X } = runtime('job-chairs-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  for (const s of [p.st, p.type === 'which' && p.to, p.way, ...(p.type === 'remedy' ? Object.values(p.to) : [])].filter(Boolean)) {
    if (s.J < 8 || s.J > 22 || s.c < 0 || s.c > 14 || new Set(s.tr).size !== s.tr.length || s.tr.some(x => x < 0 || x > 19)) bad('a town out of range ' + JSON.stringify(s));
  }
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.type === 'count') {
    const h = at(p.st), key = { left: h.left.length, empty: h.empty, least: seat(p.st.J, p.st.c, [...Array(20).keys()]).left.length, rate: h.left.length / 20 * 100 }[p.ask];
    if (p.ask === 'need') { let k = 0; const tr = p.st.tr.slice(); while (tr.length < p.st.c) { tr.push([...Array(20).keys()].find(x => !tr.includes(x))); k++; } if (p.key !== k) bad(`need ${p.key}, solved ${k}`); }
    else if (Math.abs(p.key - key) > 1e-9) bad(`${p.ask} ${p.key}, solved ${key}`);
    for (const s of [String(p.key), ` ${p.key} `, p.key + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`); for (const d of [1, -1, 5]) if (X.check(p, String(p.key + d)).ok) bad('a wrong number is graded right');
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded'); for (const s of p.slips) if (X.check(p, String(s.value)).why[0] !== s.why) bad(`slip ${s.value} is not named`);
  } else if (p.type === 'which') {
    const a = at(p.st), b = at(p.to), key = b.left.length < a.left.length ? 'fewer' : b.left.length > a.left.length ? 'more' : a.left.join() === b.left.join() ? 'same' : 'other'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`);
    if (p.st.star >= 0 && a.left.includes(p.st.star) !== /on the bench and/.test(p.text)) bad('the marked person is not where the text says'); if (!p.text.includes(a.left.length + ' people are left out')) bad('the text gives another number');
  } else if (p.type === 'claim') {
    const h = at(p.st), all = seat(p.st.J, p.st.c, [...Array(20).keys()]), L = h.left.length, gap = L - all.left.length;
    if (/^(all|one|effort)$/.test(p.id) ? gap !== 0 || h.empty !== 0 : gap <= 0) bad('the town does not fit the claim'); if (p.id === 'equal' && p.st.J !== 20) bad('not 20 jobs'); if (p.id === 'only' && !p.options.some(o => o.key === 'ok' && o.t.includes(`Only for ${all.left.length} of the ${L}. The other ${gap} `))) bad('the split is wrong');
    if (p.id !== 'equal' && p.id !== 'never' && p.id !== 'one' && !p.text.includes(' ' + L + ' ')) bad('the text gives another number');
  } else if (p.type === 'case') {
    const b = p.board, r1 = b.a1 / b.n1, r2 = b.a2 / b.n2, key = b.y1 == null ? 'more' : r2 / r1 > 2 ? (/ And /.test(p.text) ? 'both' : 'issue') : Math.abs(r2 / r1 - 1) < 0.16 ? 'trouble' : '?'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${r1} ${r2})`);
    if (![b.a1, b.a2, b.n1, b.n2].every(v => Number.isInteger(v) && v > 0)) bad('counts'); if (Math.abs(b.r2 - r2 * 100) > 1e-9) bad('rate');
  } else if (p.type === 'remedy') {
    const n = Object.fromEntries(p.options.map(o => [o.key, at(p.to[o.key]).left.length])), low = Math.min(...Object.values(n)); if (n[p.answer] !== low || Object.values(n).filter(v => v === low).length !== 1) bad('the best plan is not the only best ' + JSON.stringify(n));
    for (const o of p.options) if (o.key !== p.answer && !new RegExp(`Now ${n[o.key]} `).test(p.whys[o.key])) bad('a reason gives another number');
  } else if (p.type === 'make') {
    const g = p.goal, ok = s => { const h = at(s); return h.left.length === g.left && (g.empty == null || h.empty === g.empty) && (g.star == null || !h.left.includes(g.star)); };
    if (!X.check(p, p.way).ok || !ok(p.way)) bad('the shown answer misses'); if (X.check(p, p.st).ok) bad('the start already does it');
    for (let J = 8; J <= 22; J += 2) for (const c of [0, 3, 6]) { const s = { J, c, tr: p.st.tr }, r = X.check(p, s), locked = p.lock === 'jobs' && (J !== p.st.J || c !== p.st.c); if (r.ok !== (ok(s) && !locked)) bad(`${J} ${c} graded ${r.ok}`); if (!r.ok && !r.why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('job-chairs-lab');
  if (data.slug !== 'job-chairs-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
