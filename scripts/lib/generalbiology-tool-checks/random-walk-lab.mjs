/* Validator for generalbiology/data/tools/random-walk-lab.json (Random Walk Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}/;
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const nums = t => [...t.replace(/(\d),(\d{3})/g, '$1$2').replace(/CO₂|O₂/g, 'gas').matchAll(/\d+(?:\.\d+)?/g)].map(m => +m[0]);
const um = s => { const m = /([\d.]+) (µm|mm|cm|m)\b/.exec(s); return +m[1] * { 'µm': 1, mm: 1e3, cm: 1e4, m: 1e6 }[m[2]]; };
const dists = t => [...t.matchAll(/[\d.]+ (?:µm|mm|cm)(?!²)/g)].map(m => um(m[0]));

export function recheck(p, w, errs) {
  const { model: X } = runtime('random-walk-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const T = nums(p.text), right = p.options && p.options.find(o => o.key === p.answer).t;
  if (right && /\b(wants?|needs?|seeks?|tries|knows?|pulls?|pushe[sd])\b/i.test(right)) bad('the right answer gives a molecule a wish: ' + right);
  if (p.solution.some(t => /\b(molecules?|ions?) (want|seek|try)/i.test(t))) bad('a wish in the solution');
  const typed = key => {
    if (!near(p.key, key, 1e-9 + Math.abs(key) * 1e-9)) bad(`key ${p.key}, solved ${key}`);
    const shown = String(+p.key.toPrecision(4)); for (const s of [shown, 'about ' + shown, shown + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', ' ', 'many']) if (!X.check(p, s).blank) bad('an empty box or a word is graded');
    for (const d of [2.6, -2.6]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.view === 'tank' && p.groups.some(g => g.left + g.right < 2 || g.left + g.right > 60 || g.left < 0 || g.right < 0)) bad('the crowd in the picture');
  if (p.type === 'one') {
    if (/next|chance|back/.test(p.id) && (T[0] !== p.groups[0].left && T[1] !== p.groups[0].left || !T.includes(p.groups[0].right))) bad('text and picture differ');
    if (p.id === 'chance' && !right.startsWith(`Also ${T[2]}%`)) bad(right); if (p.id === 'next' && !/cannot be known/.test(right)) bad(right);
    if (p.id === 'path') { const t = T[1], d = Math.sqrt(2 * 600 * t); if (Math.abs(T[2] - d) > 6) bad(`${T[2]} µm in ${t} s, solved ${d}`); }
  } else if (p.type === 'net') {
    if (p.ask === 'diff') { typed(T[0] - T[1]); const g = p.groups[0]; if (/from the left and/.test(p.text) !== g.left > g.right) bad('the picture shows the other side full'); }
    else { const [L, R, c] = T, k = c / 100; if (p.ask !== 'end') { if (!Number.isInteger(L * k) || !Number.isInteger(R * k)) bad('not whole molecules'); typed({ chance: L * k - R * k, after: L - L * k + R * k, back: R * k }[p.ask]); } else { const v = /twice/.test(p.text) ? 2 : /three times/.test(p.text) ? 3 : /four times/.test(p.text) ? 4 : 1; if (!Number.isInteger((L + R) * v / (1 + v)) && v !== 1) bad('not whole molecules'); typed((L + R) * v / (1 + v)); } if (p.groups[0].left > p.groups[0].right !== L > R) bad('the picture shows the other side full'); }
  } else if (p.type === 'even') {
    if (p.id === 'rate' && !right.includes(String(T.find(v => v >= 20)).replace(/\B(?=(\d{3})+$)/g, ','))) bad(right); if (p.id === 'what' && !/equally many each way/.test(right)) bad(right); if (p.id === 'wob' && !/^Tank A: with few/.test(right)) bad(right);
    if (p.id === 'add') { const [, a, b] = /added to (the \w+(?: side)?|dish \w|chamber \d)\.[^]*?/.exec(p.text) || [0, '']; if (a && right.includes(a)) bad('net movement to the side that has more'); }
  } else if (p.type === 'mix') {
    const dirs = p.vals.map(v => v[0] > v[1] ? 'in' : v[0] < v[1] ? 'out' : 'no net movement'); p.names.forEach((n, i) => { if (!p.text.toLowerCase().includes(`${n}: ${p.vals[i][0]} mM outside, ${p.vals[i][1]} inside`.toLowerCase())) bad('the data'); const g = p.groups[i]; if (Math.sign(g.left - g.right) !== Math.sign(p.vals[i][0] - p.vals[i][1])) bad('the picture and the numbers differ'); });
    if (p.ask === 'all' && right !== p.names.map((n, i) => `${n} ${dirs[i]}`).join(', ')) bad(right); if (p.ask === 'which' && !right.endsWith(`goes ${dirs[p.i]}`)) bad(right); if (p.ask === 'effect' && !(right.startsWith('Nothing') && right.includes(`goes ${dirs[p.i]}`) && p.i !== p.j)) bad(right);
  } else if (p.type === 'far') {
    const D = dists(p.text);
    if (p.ask === 'form') { const d = /D = (\d+)/.exec(p.text)[1]; typed(D[0] ** 2 / (2 * d)); }
    else if (p.ask === 'times') typed(nums(p.text)[0] ** 2);
    else if (p.ask === 'time') { const t = +/takes ([\d.]+)/.exec(p.text)[1]; typed(t * (D[1] / D[0]) ** 2); }
    else { const a = +/ in ([\d.]+)/.exec(p.text)[1], b = +/get in ([\d.]+)/.exec(p.text)[1]; typed(D[0] * Math.sqrt(b / a)); }
    if (p.ask === 'time' || p.ask === 'back') { const u = /(ms|s|minutes)(?= to wander|\. About)/.exec(p.text)[1], t = p.ask === 'time' ? +/takes ([\d.]+)/.exec(p.text)[1] : +/ in ([\d.]+)/.exec(p.text)[1], d = D[0] ** 2 / (2 * t * { ms: 1e-3, s: 1, minutes: 60 }[u]); if (d < 55 || d > 2700) bad(`D would be ${d}, no real molecule in water`); }
    if (!(p.um >= 1 && p.um <= 1e6)) bad('the road');
  } else if (p.type === 'set') {
    if (p.start === p.way) bad('it starts at the answer'); const [N, , , c] = T; let hits = 0;
    for (let L = 0; L <= p.N; L++) { const l = L / c, r = (p.N - L) / c, ok = p.goal === 'even' ? l === r : p.goal === 'one' ? near(p.dir > 0 ? l : r, p.n) : near((l - r) * p.dir, p.n), g = X.check(p, L); hits += ok; if (g.ok !== ok) bad(`start ${L}: graded ${g.ok}, solved ${ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (hits !== 1 || N !== p.N || c !== p.c) bad(`${hits} right starts`);
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('random-walk-lab');
  if (data.slug !== 'random-walk-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/at random/.test(data.intro)) errs.push('the intro must say at random');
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
