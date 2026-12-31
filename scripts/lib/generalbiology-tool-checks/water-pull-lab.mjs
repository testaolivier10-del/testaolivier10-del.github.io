/* Validator for generalbiology/data/tools/water-pull-lab.json (Water Pull Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words
   (the numbers in the question text), with this file's own arithmetic. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}|−0\.0+ |(?<![\w.])-\d/;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
export const nums = t => [...t.replace(/(\d),(\d{3})/g, '$1$2').replace(/CO2/g, 'CO').replace(/−/g, '-').matchAll(/(?<![\d.])-?\d+(?:\.\d+)?/g)].map(m => +m[0]);
/* the model by hand: weight 0.01 MPa/m, friction 0.01 MPa/m at pores 100% and humidity 50% */
export const own = (rh, pore, h, soil) => { const f = (pore / 100) * (100 - rh) / 50; return { f, leaf: soil - h / 100 - (h / 100) * f }; };

export function recheck(p, w, errs) {
  const { model: X } = runtime('water-pull-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(wants?|sucks?|suction|tries|likes)\b/i.test(t || ''))) bad('water or a tree with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = key => {
    if (!near(p.key, key, 1e-3)) bad(`key ${p.key}, solved ${key}`);
    const shown = String(Math.round(p.key * 100) / 100); for (const s of [shown, 'about ' + shown, shown + ' ' + p.unit, shown.replace('-', '−')]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const s of ['', ' ', 'many']) if (!X.check(p, s).blank) bad('an empty box or a word is graded');
    for (const d of [2.6, -2.6]) { const g = X.check(p, String(p.key + d * p.tol)); if (g.ok || !g.why[0]) bad('a wrong number is graded right'); }
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !p.slips.some(q => q.why === g.why[0])) bad(`slip ${s.value} is not named`); }
  };
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const right = p.options && p.options.find(o => o.key === p.answer).t, T = nums(p.text);
  if (p.pic) for (const [k, v] of Object.entries(p.pic.tags)) if (v !== '?' && !T.some(n => near(n, v, 0.0051))) bad(`the picture tells ${k} ${v}, the text does not`);
  if (p.type === 'way') {
    if (p.id === 'pair') { const m = /MPa in ([a-z ]+?) and .*MPa in ([a-z ]+?)\./.exec(p.text), [a, b] = T, want = a > b ? `From ${m[1]} to ${m[2]}` : `From ${m[2]} to ${m[1]}`; if (!right.startsWith(want)) bad(`"${right}", solved ${want}`); }
    else if (p.id === 'order') { const v = T.slice(0, 5).sort((a, b) => b - a), k = ['the soil', 'the root xylem', 'the middle of the trunk', 'the leaf', 'the air outside'].findIndex(n => p.text.includes('belongs to ' + n)); if (new Set(v).size !== 5 || nums(right)[0] !== v[k]) bad(`"${right}", solved ${v[k]}`); if (p.options.some(o => !v.includes(nums(o.t)[0]))) bad('an option outside the list'); }
    else { const [, s, x] = T; if (!right.startsWith(s === x ? 'It stays' : x < s ? 'It enters' : 'It leaves')) bad(`"${right}", soil ${s}, root ${x}`); }
  } else if (p.type === 'need') {
    if (p.ask === 'top') typed(T[1] - 0.02 * T[0]); else if (p.ask === 'part') typed(T[2] - T[0] * 0.01 * (1 + T[1] / 100)); else if (p.ask === 'still') typed(T[1] - 0.01 * T[0]); else if (p.ask === 'tall') typed((T[1] - T[0]) / 0.02); else if (p.ask === 'soil') typed(T[1] + 0.01 * T[0]); else typed(0.02 * (T[1] - T[0]));
  } else if (p.type === 'hold') {
    if (p.id === 'one') { const [h, s, sn] = T, L = s - 0.02 * h; if (!right.startsWith(L > sn ? 'Yes' : 'No') || !near(nums(right)[0], L, 0.006)) bad(`"${right}", leaf ${L}, snaps at ${sn}`); }
    else { const names = [...p.text.matchAll(/([A-Z][A-Za-z -]*?): \d/g)].map(m => m[1].toLowerCase()), m = [0, 1, 2].map(i => T[3 * i + 1] - 0.02 * T[3 * i] - T[3 * i + 2]), k = m.indexOf(Math.min(...m)); if (!right.toLowerCase().startsWith(`the ${names[k]}:`) || !near(nums(right)[0], m[k], 0.006)) bad(`"${right}", solved ${names[k]} ${m[k]}`); if (T[3 * k] === Math.max(T[0], T[3], T[6])) bad('the tallest is the answer'); }
  } else if (p.type === 'change') {
    const L0 = T[1]; let a, b; const h = T[0];
    if (p.id === 'soil') { const [, , s0, s1] = T; if (!right.startsWith(s1 < s0 ? 'The leaf falls' : 'The leaf rises') || !/the flow stays$/.test(right) || !near(nums(right)[0], Math.abs(s1 - s0), 0.011)) bad(`"${right}"`); }
    else { const [, , x, y, soil] = T, f0 = (soil - h / 100 - L0) / (h / 100), f1 = p.id === 'rh' ? f0 * (100 - y) / (100 - x) : f0 * y / x; a = L0; b = soil - h / 100 - (h / 100) * f1; const less = f1 < f0; if (!right.startsWith(b < a ? 'The leaf falls' : 'The leaf rises') || !right.endsWith(f1 < 1e-6 ? 'the flow stops' : less ? 'the flow shrinks' : 'the flow grows') || !near(nums(right)[0], Math.abs(b - a), 0.05)) bad(`"${right}", solved ${b - a}`); }
  } else if (p.type === 'proof') {
    if (p.id === 'root') { if (!right.startsWith(`${Math.round(T[1] * 100)} m at most`) || T[1] * 100 >= T[0]) bad(`"${right}"`); }
    else if (p.id === 'bubble') { if (!near(nums(right)[0], 100 * (T[0] - T[1]) / T[0], 0.06)) bad(`"${right}"`); }
    else if (p.id === 'girth') { if (T[0] <= T[3] || !/under tension/.test(right)) bad('the band'); }
    else if (p.id === 'dead') { if (!/^The trunk does not lift/.test(right)) bad('the dead trunk'); }
    else if (p.id === 'bomb') { if (nums(right)[0] !== -T[1]) bad(`"${right}"`); }
    else if (!near(nums(right)[0], T[1] * 1000 / T[0], 0.6)) bad(`"${right}"`);
  } else if (p.type === 'set') {
    const x = p.text, g = re => { const m = re.exec(x); return m ? +m[1].replace('−', '-') : null; }, soil = g(/soil is at (−?[\d.]+)/), snap = g(/snap below (−?[\d.]+)/), c = { fmin: g(/flow of at least (\d+)%/), hmin: g(/tree (\d+) m tall or taller/) || g(/at least (\d+) m tall/), hmax: g(/may be (\d+) m tall at most/), rhmax: g(/air of (\d+)% humidity or less/), pmin: g(/at least (\d+)% open/), low: g(/down to (−[\d.]+) MPa or lower/), floor: g(/not fall below (−[\d.]+)/), at: g(/top leaf of a tree at (−[\d.]+)/), whole: /no thread may snap/i.test(x), still: /stand still/.test(x) };
    if (soil !== p.soil || snap !== p.snap) bad('soil or snap'); if (Object.values(c).filter(v => v != null && v !== false).length < 2) bad('too few conditions');
    const ok = (rh, pore, h) => { const q = own(rh, pore, h, soil), e = 1e-6; return !(c.fmin && q.f * 100 < c.fmin - e || c.hmin && h < c.hmin || c.hmax && h > c.hmax || c.rhmax && rh > c.rhmax || c.pmin && pore < c.pmin || c.low && q.leaf > c.low + e || c.floor && q.leaf < c.floor - e || c.at && Math.abs(q.leaf - c.at) > 0.005 || c.whole && q.leaf < snap - e || c.still && q.f > e); };
    if (ok(p.start.rh, p.start.pore, p.start.h)) bad('starts solved'); if (!ok(...p.way)) bad('the shown way misses');
    for (let rh = 10; rh <= 98; rh += 8) for (let pore = 0; pore <= 100; pore += 20) for (let h = 10; h <= 130; h += 6) { const r = X.check(p, { rh, pore, h }); if (r.ok !== ok(rh, pore, h)) return bad(`${rh}, ${pore}, ${h}: graded ${r.ok}`); if (!r.ok && !r.why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('water-pull-lab');
  if (data.slug !== 'water-pull-lab') errs.push(`slug "${data.slug}"`);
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
