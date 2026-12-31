/* Validator for generalbiology/data/tools/sugar-flow-lab.json (Sugar Flow Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words
   (the numbers in the question text), with this file's own arithmetic. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}|−0\.0 /;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t + Math.abs(b) * 1e-9;
const nums = t => [...t.replace(/−/g, '-').matchAll(/(?<![\d.])-?\d+(?:\.\d+)?/g)].map(m => +m[0]);
// our own plant: the pressures from the sugar at each end, by hand
const PSI = { tomato: [-0.8, -0.5], dry: [-1.5, -1.0], cut: [-0.8, -0.5], spring: [-0.4, -0.2] };
export const own = (kind, a, b) => PSI[kind].map((p, i) => Math.max(0, Math.round((p + [a, b][i]) * 10) / 10));

export function recheck(p, w, errs) {
  const { model: X } = runtime('sugar-flow-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(wants?|sucks?|tries|likes)\b/i.test(t || ''))) bad('a plant with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = key => {
    if (!near(p.key, key, 1e-6)) bad(`key ${p.key}, solved ${key}`);
    const shown = String(Math.round(p.key * 1000) / 1000); for (const s of [shown, 'about ' + shown, shown + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', ' ', 'many']) if (!X.check(p, s).blank) bad('an empty box or a word is graded');
    for (const d of [2.6, -2.6]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t, T = nums(p.text), the = s => s.replace(/^an? /, 'the ');
  if (p.type === 'way') {
    if (p.id === 'even') { if (T[0] !== T[1] || !/^It stands still/.test(right)) bad('equal ends'); return; }
    if (p.id === 'three') { const [leaf, f, r] = T, to = leaf - f > leaf - r ? 'fruit' : 'root'; if (!right.startsWith(`To the ${to}`) || !near(nums(right)[0], leaf - Math.min(f, r), 1e-6)) bad(`"${right}"`); return; }
    const places = [...p.text.matchAll(/beside (an? [a-z ]+?|the [a-z ]+?)(?=,| and |\. The| it is)/gi)].map(m => the(m[1])); if (places.length !== 2) return bad('two places: ' + places);
    const pr = p.id === 'two' ? T.slice(0, 2) : [T[0] - T[1], T[2] - T[3]]; if (pr.some(v => v < 0.1)) bad('a pressure below 0.1');
    const [h, l] = pr[0] > pr[1] ? places : [places[1], places[0]]; if (!right.startsWith(`It runs from ${h} to ${l}`)) bad(`"${right}", solved ${h} to ${l}`);
    if (p.id === 'psi' && (T[0] > T[2]) === (pr[0] > pr[1])) bad('total Ψ gives it away');
  } else if (p.type === 'press') {
    if (p.ask === 'p') typed(T[0] - T[1]); else if (p.ask === 'conc') typed(T[1] + 2.44 * T[0]); else if (p.ask === 'diff') typed(T[0] - T[1] - (T[2] - T[3])); else if (p.ask === 'psi') typed(T[1] + T[0]); else typed((T[1] - T[0]) / 2.44);
  } else if (p.type === 'fast') {
    if (p.id === 'three') { const names = [...p.text.matchAll(/in the ([a-z]+)/g)].map(m => m[1]), d = [0, 1, 2].map(i => T[2 * i] - T[2 * i + 1]), k = d.indexOf(Math.max(...d)); if (!right.startsWith(`The ${names[k]}:`)) bad(`"${right}"`); if (d.some((v, i) => i !== k && d[k] - v < 0.14)) bad('too close'); if (T[2 * k] === Math.max(T[0], T[2], T[4])) bad('the highest leaf is the answer'); }
    else if (p.id === 'ratio') { const [v, a, b, a2, b2] = T, key = v * (a2 - b2) / (a - b); if (!near(parseFloat(right), key, 0.006)) bad(`"${right}", solved ${key}`); for (const o of p.options) if (o.key !== p.answer && near(parseFloat(o.t), key, 0.006)) bad('two right answers'); }
    else { const eff = t => /^Both/.test(t) ? 0 : (/rises/.test(t) ? 1 : -1) * (/^The leaf|^A cloud/.test(t) ? 1 : -1), need = /run faster\?/.test(p.text) ? 1 : -1; for (const o of p.options) if ((eff(o.t) === need) !== (o.key === p.answer)) bad(`"${o.t}" and "${p.text}"`); if (nums(right)[0] && T[1] - (/falls/.test(right) && !/cloud/.test(right) ? nums(right)[0] : 0) < 0) bad('a pressure below zero'); }
  } else if (p.type === 'role') {
    if (p.id === 'net') { const n = T[0] - T[1] - T[2]; if (!right.startsWith(n > 0 ? 'A source' : 'A sink') || nums(right)[0] !== Math.abs(n)) bad(`"${right}", net ${n}`); }
    else if (p.id === 'season') { const src = /(spring|sending up|grown leaf in the sun|just come up)/.test(p.text); if (src !== right.startsWith('A source: sap runs away')) bad(`"${right}"`); }
    else if (p.id === 'cut') { if (!/^Sugar has built up above the ring/.test(right) || !/June/.test(p.text)) bad('the ring'); }
    else { const [, up, dn, whole] = T; if (!(Math.max(up, dn) > whole && Math.min(up, dn) < whole)) bad('data ' + T); if (/above/.test(right.split(':')[0]) !== up > dn) bad(`"${right}"`); }
  } else if (p.type === 'load') {
    if (p.ask === 'grams') typed(T[0] * T[1]); else if (p.ask === 'sap') typed(T[0] / (1 - T[1] / 100) / T[2]); else if (p.ask === 'burn') typed(T[0] * T[1] - T[2]); else if (p.ask === 'time') typed(T[1] / T[0]); else typed(T[0] / T[1]);
  } else if (p.type === 'set') {
    const from = /from the (\w+) to|give the (\w+) at least/.exec(p.text), src = from && (from[1] || from[2]), C = X.CASES[p.kind], g = nums(p.text);
    const ok = (a, b) => { const [x, y] = own(p.kind, a, b); if (p.goal === 'stop') return x === y && x >= g[0] - 1e-9; const s = src === C.A ? x : y, d = Math.round((src === C.A ? x - y : y - x) * 10) / 10; return p.goal === 'gap' ? near(d, g[0]) : p.goal === 'speed' ? near(d * 0.9, g[0], 0.006) : p.goal === 'back' ? d >= g[0] - 1e-9 : d >= g[0] - 1e-9 && s <= g[1] + 1e-9; };
    if (p.goal !== 'stop' && src !== C.A && src !== C.B) bad('no end is named'); if (ok(p.a, p.b)) bad('starts solved'); if (!ok(...p.way)) bad('the shown way misses');
    for (let i = 4; i <= 26; i += 2) for (let j = 4; j <= 26; j++) { const a = i / 10, b = j / 10, r = X.check(p, [a, b]); if (r.ok !== ok(a, b)) return bad(`${a}, ${b}: graded ${r.ok}`); if (!r.ok && !r.why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('sugar-flow-lab');
  if (data.slug !== 'sugar-flow-lab') errs.push(`slug "${data.slug}"`);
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
