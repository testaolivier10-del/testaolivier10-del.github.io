/* Validator for the Requirement Lab (nutrition/data/tools/requirement-lab.json and the model NtrMath.requirementLab). It solves
   every kind of problem again from the numbers in the question, with its own normal curve and its own list of standards, and
   checks that the grader agrees. Read by check-nutrition-content.mjs and scripts/test/nutrition-tool-requirement-lab.test.mjs. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 60;
export const seedOf = i => i * 7919 + 13;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
// DRI summary tables, adults of 19 to 30 (NBK545442), typed again: EAR women, EAR men, RDA women, RDA men, UL from all sources
export const DRI = { 'vitamin C': [60, 75, 75, 90, 2000], 'vitamin B6': [1.1, 1.1, 1.3, 1.3, 100], 'vitamin B12': [2, 2, 2.4, 2.4], thiamin: [0.9, 1, 1.1, 1.2], riboflavin: [0.9, 1.1, 1.1, 1.3], folate: [320, 320, 400, 400], magnesium: [255, 330, 310, 400], zinc: [6.8, 9.4, 8, 11, 40], selenium: [45, 45, 55, 55, 400], calcium: [800, 800, 1000, 1000, 2500], phosphorus: [580, 580, 700, 700, 4000], 'vitamin A': [500, 625, 700, 900], copper: [700, 700, 900, 900, 10000], iodine: [95, 95, 150, 150, 1100] };
export const AI = { fiber: [25, 38], potassium: [2600, 3400], 'vitamin K': [90, 120], choline: [425, 550], manganese: [1.8, 2.3] };
// the share of a normal curve below z, by adding up its height
export function below(z) { let s = 0; const n = 4000, a = -8, h = (z - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * h; s += Math.exp(-x * x / 2) * h; } return s / Math.sqrt(2 * Math.PI); }
const numbers = t => [...t.replace(/<[^>]+>/g, '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m => +m[0].replace(/,/g, ''));

export function recheck(X, p, w, errs) {
  const bad = m => errs.push(`${w}: ${m}`), k = p.k;
  if (!p.text || !p.todo || !p.hints || p.hints.length !== 2 || !(p.solution || []).length) bad('text, todo, two hints and a solution are required');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level) || ![1, 2, 3].includes(p.diff)) bad('practice, level or diff');
  const words = [p.text, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)].join(' ');
  if (/undefined|NaN|Infinity|null|—/.test(words)) bad('a broken word or a dash: ' + words.match(/.{0,30}(undefined|NaN|Infinity|null|—).{0,20}/)[0]);
  if (/\b(you should|your (own )?(need|intake|goal)|eat less|lose weight|overweight|calorie)\b/i.test(words)) bad('speaks about the reader or about weight');
  if (POS_RE.test(words)) bad('names an option by its place');
  const typed = (key, tol) => {
    if (!near(p.key, key, 1e-6 * Math.max(1, key))) return bad(`key ${p.key}, solved ${key}`);
    if (!X.check(p, String(key)).ok || !X.check(p, ` ${X.num(key)} ${p.unit}`).ok) bad(`refuses ${key}`); for (const v of [key * 1.6 + 3, key / 2.6, 0]) { const g = X.check(p, String(v)); if (g.ok) bad(`accepts ${v}, key ${key}`); if (!g.why[0]) bad(`no reason for ${v}`); }
    for (const s of p.slips) if (near(s.value, key, tol) || X.check(p, String(s.value)).ok) bad(`a slip is right: ${s.value} (key ${key})`);
    if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('no number is graded');
  };
  const listed = (name, who, ear, rda, ul) => { const d = DRI[name], m = who === 'men' ? 1 : 0; if (!d) return bad(`${name} is not in the table`); if (d[m] !== ear || d[2 + m] !== rda) bad(`${name}, ${who}: EAR ${ear} RDA ${rda}, table ${d[m]} ${d[2 + m]}`); if (ul != null && d[4] !== ul) bad(`${name}: UL ${ul}, table ${d[4]}`); };
  if (p.type === 'rda') {
    const n = numbers(p.text), pct = /% of the EAR/.test(p.text), back = /What is the EAR/.test(p.text), a = n[0], b = n[n.length - 1]; if (back) typed(pct ? a / (1 + 2 * b / 100) : a - 2 * b, p.tol); else typed(pct ? a * (1 + 2 * b / 100) : a + 2 * b, p.tol);
  } else if (p.type === 'share') {
    const [ear, sd, n, v] = numbers(p.text), z = (v - ear) / sd, s = below(z), want = (/are short/.test(p.text) ? 1 - s : s) * n; if (Math.abs(p.key - want) > Math.max(1, n * 0.006)) bad(`key ${p.key}, solved ${want}`); if (!X.check(p, String(want)).ok) bad(`refuses the exact ${want}`); typed(p.key, p.tol);
  } else if (p.type === 'person') {
    let key; if (p.st === 'cant') { const d = AI[k.name][k.who === 'men' ? 1 : 0]; if (d !== k.ai) bad(`${k.name}: AI ${k.ai}, table ${d}`); if (!(p.v < k.ai)) bad('not below the AI'); key = 'cant'; } else { listed(k.name, k.who, k.ear, k.rda, p.ulv); const s = below((p.v - k.ear) / ((k.rda - k.ear) / 2)); key = p.ulv && p.v > p.ulv ? 'risk' : p.v >= k.rda ? 'sure' : s > 0.6 ? 'likely' : s < 0.03 ? 'short' : s < 0.4 ? 'unlikely' : '?'; }
    if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${p.v} ${k.unit})`); if (!p.text.includes(X.amt(k, p.v))) bad('the intake is not in the question');
  } else if (p.type === 'group') {
    listed(k.name, k.who, k.ear, k.rda); const n = numbers(p.text.replace(/vitamin [BC]\d*/g, '')), N = n[0], b = n[1], a = n[3]; if (!(a < b && b < N)) bad(`counts ${N} ${b} ${a}`); typed(/What percent/.test(p.text) ? a / N * 100 : a, p.tol);
    if (!(k.eat[1] > 1.5 * k.sd)) bad('intakes must differ more than needs'); if (a / N < 0.09 || a / N > 0.9) bad('the shortcut does not hold there'); const t = X.tally(k, k.ear); if (Math.abs(t.below - a / N * 100) > 1.6) bad(`the picture shows ${t.below} below the EAR, the question ${a / N * 100}`); if (Math.abs(t.short - t.below) > 7) bad(`the picture: ${t.short} short, ${t.below} below`);
  } else if (p.type === 'make') {
    const L = p.tab === 'one' ? X.stops(k) : (() => { const o = [k.ear]; for (let v = Math.ceil(k.span[0] / k.step) * k.step; v <= k.span[1]; v += k.step) o.push(v); return o; })(), right = L.filter(v => X.check(p, v).ok); if (!right.length || right.length > 4) bad(`${right.length} stops are right`);
    if (p.tab === 'one') { const c = X.covered(k, p.key), want = below(p.z) * 100; if (Math.abs(c - want) > 1.1) bad(`covers ${c}, wanted ${want}`); if (!L.some(v => near(v, p.key, 1e-6))) bad('the knob cannot stop at the answer'); } else { listed(k.name, k.who, k.ear, k.rda); if (p.key !== k.ear) bad('the line belongs at the EAR'); if (X.check(p, k.rda).ok) bad('accepts the RDA'); }
    for (const v of L) { const g = X.check(p, v); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, null).blank) bad('no move is graded');
  } else if (p.type !== 'which' && p.type !== 'mend') bad('unknown type');
  if (p.type === 'which') { const t = p.text, key = /sodium|salt/.test(t) ? 'cdrr' : /set an EAR|too few studies/.test(t) ? 'ai' : /too much|safe/.test(t) ? 'ul' : /What share|How many of them|how common|more common/.test(t) ? 'ear' : 'rda'; if (key !== p.answer) bad(`key ${p.answer}, read as ${key}`); if (!p.options.some(o => o.key === p.answer)) bad('the answer is not offered'); }
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('requirement-lab');
  if (data.slug !== 'requirement-lab') errs.push(`slug "${data.slug}"`);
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
      recheck(X, p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
