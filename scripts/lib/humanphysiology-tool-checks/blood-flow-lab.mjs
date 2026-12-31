/* Validator for the Blood Flow Lab (humanphysiology/data/tools/blood-flow-lab.json and the model HphMath.bloodFlowLab).
   It solves every kind of problem again from the words of the problem with its own circuit, checks the grader and the slips, and that
   the state the picture shows at the end holds the same numbers.
   Read by check-humanphysiology-content.mjs and scripts/test/humanphysiology-tool-blood-flow-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const REST = { brain: 0.75, heart: 0.25, gut: 1.4, kidneys: 1.1, muscle: 1.0, skin: 0.7 }, IDS = Object.keys(REST);
const NAME = { 'the brain': 'brain', 'the heart muscle': 'heart', 'the gut and liver': 'gut', 'the kidneys': 'kidneys', 'skeletal muscle': 'muscle', 'skin and the rest': 'skin' }, ANY = '(the brain|the heart muscle|the gut and liver|the kidneys|skeletal muscle|skin and the rest)';
const num = s => +String(s).replace(/,/g, ''), near = (a, b, rel = 0.012, abs = 1e-9) => Math.abs(a - b) <= Math.abs(b) * rel + abs;
/* an own circuit: resistances side by side between 92 and 2 mmHg */
export function circuit(r, hold) {
  const R = {}; let g = 0; for (const k of IDS) { R[k] = r[k] > 0 ? 90 / REST[k] / r[k] ** 4 : Infinity; g += 1 / R[k]; }
  let dp = hold === 'pressure' ? 90 : 5.2 / g; if (dp > 198) dp = 198; if (dp * g > 25) dp = 25 / g;
  const flow = {}; for (const k of IDS) flow[k] = dp / R[k]; return { R, tpr: 1 / g, co: dp * g, P: dp + 2, flow };
}

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), t = p.text;
  if (!t || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const L = [t, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const x of L) if (/undefined|NaN|Infinity|null|—|  |\.\./.test(x)) bad('a broken word: ' + x);
  if (POS_RE.test(L.join(' # '))) bad('names an option by its place');
  if (/\byour (own )?(blood|pressure|heart|body)\b/i.test(L.join(' '))) bad('speaks about the reader’s own body');
  const end = circuit(p.to.r, p.to.hold), mine = X.solve(p.to); for (const k of IDS) if (!near(mine.flow[k], end.flow[k], 1e-6)) bad(`the model gives ${k} ${mine.flow[k]}, solved ${end.flow[k]}`);
  const key = v => { if (!near(p.key, v, 0.012, 0.012)) bad(`key ${p.key}, solved ${v}`); if (!X.check(p, String(p.key)).ok || !X.check(p, X.num(p.key, p.unit === 'mL/min' || p.unit === 'mmHg' ? 0 : p.unit === 'L/min' ? 2 : 1) + ' ' + p.unit).ok) bad('refuses its own key'); if (X.check(p, String(p.key * 1.5 + 1)).ok) bad('accepts a wrong number'); };

  if (p.type === 'radius') {
    const m = new RegExp(`arterioles of ${ANY} (narrow|widen) from a radius of (\\d+) to (\\d+) μm`).exec(t); if (!m) return bad('does not read back');
    const f = +m[4] / +m[3], id = NAME[m[1]], old = /The flow was ([\d,]+)/.exec(t); if (f < 1 !== (m[2] === 'narrow')) bad('narrow or widen');
    key(old ? num(old[1]) * f ** 4 : 100 * f ** 4); if (!near(end.flow[id] / REST[id], f ** 4)) bad('the picture ends elsewhere'); if (old && num(old[1]) !== REST[id] * 1000) bad('not the flow on the picture');
  } else if (p.type === 'need') {
    const m = new RegExp(`arterioles of ${ANY} have a radius of (\\d+) μm, and the flow is ([\\d,]+) mL/min.* what radius gives ([\\d,]+) mL/min`).exec(t); if (!m) return bad('does not read back');
    key(+m[2] * (num(m[4]) / num(m[3])) ** 0.25); if (!near(end.flow[NAME[m[1]]] * 1000, num(m[4]))) bad('the picture ends elsewhere');
  } else if (p.type === 'total') {
    const R = [...t.matchAll(/([\d.]+) \(/g)].map(m => +m[1]); if (R.length !== p.organs.length || R.length < 2) return bad('does not read back');
    key(1 / R.reduce((a, x) => a + 1 / x, 0)); if (!near(end.tpr, p.key)) bad(`the picture ends at ${end.tpr}`); if (p.key >= Math.min(...R)) bad('not below the smallest');
  } else if (p.type === 'turn') {
    const up = /clamp|narrow|removed/.test(t); if (p.answer !== (up ? 'up' : 'down')) bad('the wrong way'); if (end.tpr > circuit(X.state().r).tpr !== up) bad('the picture goes the other way');
  } else if (p.type === 'who') {
    const m = new RegExp(`^The arterioles of ${ANY} (shut|narrow|open)`).exec(t), o = new RegExp(`The arterioles of ${ANY} do not change`).exec(t); if (!m || !o) return bad('does not read back');
    const a = end.flow[NAME[o[1]]] / REST[NAME[o[1]]], want = Math.abs(a - 1) < 1e-9 ? 'same' : a > 1 ? 'more' : 'less'; if (want !== p.answer) bad(`key ${p.answer}, solved ${want}`); if (/stays the same/.test(t) !== (p.to.hold === 'pressure')) bad('what is held');
  } else if (p.type === 'press') {
    let now = 5.2; const then = t.slice(t.indexOf('Then'));
    for (const m of then.matchAll(new RegExp(`arterioles of ${ANY} (?:(shut)|(?:narrow|open) until their resistance is (twice|half of|[\\d.]+(?: times| of)))`, 'g'))) { const R = m[2] ? Infinity : m[3] === 'twice' ? 2 : m[3] === 'half of' ? 0.5 : parseFloat(m[3]); now -= REST[NAME[m[1]]] * (1 - 1 / R); }
    key(/keeps pumping/.test(t) ? 2 + 90 * 5.2 / now : now); if (!near(p.to.hold === 'output' ? end.P : end.co, p.key)) bad('the picture ends elsewhere');
  } else if (p.type === 'share') {
    if (p.back) { const m = /pumps ([\d.]+) L\/min, .* gets? ([\d,]+) mL\/min/.exec(t); if (!m) return bad('does not read back'); key(num(m[2]) / +m[1] / 10); }
    else { const m = /alone is ([\d.,]+) mmHg per L\/min\. The total resistance of the body is (\d+(?:\.\d+)?)/.exec(t); if (!m) return bad('does not read back'); key(+m[2] / num(m[1]) * 100); }
    if (!near(end.flow[p.organ] / end.co * 100, p.key, 0.03, 0.5)) bad('the picture ends elsewhere');
  } else if (p.type === 'lungs') {
    if (p.kind === 'beat') { const m = /pumps (\d+) mL .* (\d+) times a minute/.exec(t); key(+m[1] * +m[2] / 1000); }
    else { const f = [...t.slice(t.indexOf('Flows in')).matchAll(/ ([\d,]+)(?=[,.])/g)].map(m => num(m[1])), s = f.reduce((a, b) => a + b, 0); if (f.length !== (p.kind === 'sum' ? 6 : 5)) return bad(`reads ${f.length} flows`); key(p.kind === 'sum' ? s / 1000 : num(/carry ([\d.]+)/.exec(t)[1]) * 1000 - s); }
    if (p.kind !== 'miss' && !near(end.co, p.key, 0.02)) bad('the picture ends elsewhere');
  } else if (p.type === 'set') {
    const g = p.goal, v = g.of === 'pressure' ? end.P : g.of === 'flow' ? end.flow[g.id] : end.co; if (!(v >= g.lo && v <= g.hi)) bad(`its own solution gives ${v}, not ${g.lo} to ${g.hi}`);
    for (const k of IDS) { if (p.lock.includes(k) && p.to.r[k] !== p.from.r[k]) bad(`the solution moves ${k}, which is locked`); if (p.to.r[k] > X.RMAX || (p.to.r[k] && p.to.r[k] < X.RMIN)) bad(`${k} at ${p.to.r[k]} is off the rail`); }
    if (!X.check(p, p.from).blank) bad('an untouched picture is graded'); if (!X.check(p, p.to).ok) bad('refuses its own solution');
    const o = X.state(p.to), free = IDS.find(k => !p.lock.includes(k)); o.r[free] = o.r[free] > 1 ? 0.5 : 1.55; const c = X.check(p, o); if (c.ok || !c.why[0]) bad('accepts a wrong setting');
  } else bad('unknown type');

  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || g.why[0] === 'Not this one.')) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else if (p.type !== 'set') { if (!X.check(p, '').blank || !X.check(p, 'lots').blank) bad('an empty or wordy answer is graded'); for (const s of p.slips || []) if (X.check(p, String(s.value)).ok) bad(`a slip is accepted: ${s.value}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('blood-flow-lab');
  if (data.slug !== 'blood-flow-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks', 'reference']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(X, p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
