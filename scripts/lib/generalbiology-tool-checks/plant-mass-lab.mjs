/* Validator for generalbiology/data/tools/plant-mass-lab.json (Plant Mass Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words
   and picture, with this file's own step by step plant (small time steps, no formula shared with the model). */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}/;
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const nums = t => [...t.replace(/(\d),(\d{3})/g, '$1$2').matchAll(/\d+(?:\.\d+)?/g)].map(m => +m[0]);

/* our own plant: steps of a hundredth of a day. L in % of full sun; 5% burned a day; 30% x L / (L + 20) made a day */
export function grow(kind, L, days, m0) {
  let o = m0 * 0.96, min = m0 * 0.04, inn = 0, out = 0; const h = 0.002, n = Math.round(days / h);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) * h, x = Math.min(1, Math.max(0, (t - 3) / 3)), f = kind === 'seed' ? x * x * (3 - 2 * x) : 1, k = 0.3 * L / (L + 20) * f - 0.05, mid = o * (1 + k * h / 2); inn += 0.3 * L / (L + 20) * f * mid * h; out += 0.05 * mid * h; o += k * mid * h; }
  return { mass: o + Math.max(min, o * 0.04 / 0.96), org: o, inn, out };
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('plant-mass-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(wants?|sucks?|tries|likes)\b/i.test(t || ''))) bad('a plant with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = key => {
    if (!near(p.key, key, 1e-6 + Math.abs(key) * 1e-6)) bad(`key ${p.key}, solved ${key}`);
    const shown = String(Math.round(p.key * 100) / 100); for (const s of [shown, 'about ' + shown, shown + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', ' ', 'many']) if (!X.check(p, s).blank) bad('an empty box or a word is graded');
    for (const d of [2.6, -2.6]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t, T = nums(p.text.replace(/CO₂|O₂|H₂O/g, ''));
  if (p.type === 'fate') {
    if (p.id === 'rates') { const [a, h, b] = T, net = a * h - b * 24, word = net > 0 ? 'heavier' : net < 0 ? 'lighter' : 'same'; if (!right.includes(word)) bad(`right answer "${right}", net ${net}`); if (net && !right.includes(`${a * h} mg`)) bad('the total'); if (net && Math.abs(net) / (b * 24) < 0.15) bad('too close to call'); for (const o of p.options) if (o.key !== p.answer && o.t.startsWith(right.slice(0, 22)) && o.t.includes(`${b * 24} mg out each day`)) bad('two right answers'); }
    if (p.id === 'seed' && !/^Less than .* left as CO₂ and water$/.test(right)) bad('the seeds');
    if (p.id === 'jar' && !right.startsWith(`Still ${T[0]}`) && !right.startsWith(`Still ${T[0].toFixed(1)}`)) bad('the closed jar');
    if (p.id === 'wet') { const [, f0, f1, d0, d1] = T; if (!(f1 > f0 && d1 < d0 && d1 > d0 * 0.4)) bad(`fresh ${f0} ${f1}, dry ${d0} ${d1}`); }
  } else if (p.type === 'grams') {
    const g = { co2: 264 / 180, water: 108 / 180, o2: 192 / 180, loss: 264 / 180 }[p.ask]; typed(p.ask === 'gain' ? p.x * 180 / 264 : p.ask === 'both' ? (p.x - p.y) * 180 / 264 : p.x * g); if (!T.some(v => near(v, p.x)) || p.ask === 'both' && !T.some(v => near(v, p.y))) bad('a number is not in the text');
  } else if (p.type === 'atom') {
    if (p.id === 'budget' || p.id === 'share') { const [tot, , a, b, c] = T; typed(p.id === 'budget' ? tot - a - b - c : 100 * (a + b + c) / tot); }
    else if (p.id === 'from') { const q = p.text, key = /CO₂ it gives off at night/.test(q) ? 'Sugar the plant made earlier' : /the carbon|oxygen in the sugar/.test(q) ? 'CO₂ in the air' : /hydrogen|the O₂/.test(q) ? 'Water' : 'Minerals in the soil'; if (right !== key) bad(`"${right}", solved "${key}"`); }
    else { const q = p.text, key = /dark room/.test(q) ? 'In CO₂ that' : /oxygen-18/.test(q) ? 'In the O₂' : /nitrogen-15/.test(q) ? 'In its proteins' : 'First in the sugar'; if (!right.startsWith(key)) bad(`"${right}"`); }
  } else if (p.type === 'net') {
    if (p.ask === 'net') typed(T[0] - T[1]); else if (p.ask === 'gross') typed(T[0] + T[1]); else if (p.ask === 'day') typed(T[0] * T[1] - 24 * T[2]); else if (p.ask === 'hours') typed(24 * T[1] / T[0]); else typed(T[0] * 24 * T[1] * 180 / 264);
  } else if (p.type === 'trace') {
    const at = h => { const i = p.pts.findIndex(q => q[0] >= h), [a, b] = [p.pts[Math.max(0, i - 1)], p.pts[i]]; return a[0] === b[0] ? b[1] : a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]); };
    if (p.pts.length !== 7 || p.pts.some(q => q[1] % 5)) bad('a corner off the grid'); const up = (at(p.off) - at(p.on)) / (p.off - p.on), dn = (at(p.off) - at(24 + p.on)) / (24 + p.on - p.off); if (!(up > 0 && dn > 0)) bad('slopes');
    if (p.ask === 'night') typed(at(p.off) - at(24 + p.on)); else if (p.ask === 'rate') typed(dn); else if (p.ask === 'gross') typed(up + dn); else if (p.ask === 'total') typed(at(48) - at(0)); else if (p.ask === 'more') typed(24 * dn / (up + dn));
    else { const key = p.sub === 'night' ? 'All 48 hours' : p.sub === 'on' ? `From hour ${p.on} to hour ${p.off}` : `From hour ${p.off} to hour ${24 + p.on}`; if (right !== key) bad(`"${right}", solved "${key}"`); }
  } else if (p.type === 'set') {
    if (p.ok.includes(p.start)) bad('the lamp starts at an answer'); if (!p.ok.includes(p.way)) bad('the shown setting misses');
    for (const L of X.LIGHTS) {
      const q = grow(p.kind, L, p.D, p.m0), x = 0.3 * L / (L + 20) / 0.05, ok = p.goal === 'ratio' ? Math.abs(x / p.n - 1) < 0.012 : p.goal === 'hold' ? Math.abs(q.mass / p.m0 - 1) < 0.0151 : p.goal === 'lose' ? L > 0 && q.mass <= p.hi + 1e-6 : p.goal === 'seed' ? q.mass >= 0.4 : q.mass >= p.lo && q.mass <= p.hi;
      const g = X.check(p, L); if (g.ok !== ok) bad(`lamp ${L}: graded ${g.ok}, solved ${ok}`); if (!g.ok && !g.why[0]) bad('no reason'); if (!g.ok && p.goal !== 'lose') { const more = /more light\.$/.test(g.why[0]), need = p.goal === 'ratio' ? x < p.n : q.mass < p.lo; if (more !== need) bad(`lamp ${L}: sent the wrong way`); }
    }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('plant-mass-lab');
  if (data.slug !== 'plant-mass-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/dry mass/.test(data.intro)) errs.push('the intro must say dry mass');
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
