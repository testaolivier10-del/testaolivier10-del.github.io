/* Validator for generalbiology/data/tools/gill-flow-lab.json (Gill Flow Lab), run by check-generalbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its own words
   (the numbers in the question text). Set problems are solved with this file's own integration of the two streams. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\d\.\d{5}|−0%|(?<![\w.])-\d/;
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
export const nums = t => [...t.replace(/−/g, '-').matchAll(/(?<![\d.])-?\d+(?:\.\d+)?/g)].map(m => +m[0]);
/* two streams marched along the plate in small steps (midpoint rule); for opposite flow the blood that leaves is found by halving */
const memo = new Map();
export function own(opp, r, n) {
  const key = [opp, r, n].join(); if (memo.has(key)) return memo.get(key);
  const N = 1200, h = 1 / N, s = opp ? -1 : 1, march = b0 => { let w = 1, b = b0; for (let i = 0; i < N; i++) { const d = w - b, dm = d + (h / 2) * (-(n / r) - s * n) * d; w -= h * (n / r) * dm; b += s * h * n * dm; } return { w, b }; };
  let out; if (!opp) { const q = march(0); out = { blood: q.b, water: q.w }; } else { let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (march(m).b > 0) hi = m; else lo = m; } out = { blood: lo, water: march(lo).w }; }
  memo.set(key, out); return out;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('gill-flow-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined || words.some(t => t === undefined)) bad('a text is broken: ' + broken);
  if (words.some(t => /\b(wants?|sucks?|tries|likes)\b/i.test(t || ''))) bad('a stream with a wish');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = key => {
    if (!near(p.key, key, 1e-3)) bad(`key ${p.key}, solved ${key}`);
    const shown = String(Math.round(p.key * 10) / 10); for (const s of [shown, 'about ' + shown, shown + ' ' + p.unit]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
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
  if (p.pic) {
    for (const [k, v] of Object.entries(p.pic.tags)) if (v !== '?' && !T.some(n => near(n, parseFloat(v), 0.051))) bad(`the picture tells ${k} ${v}, the text does not`);
    // the drawn plate ends where the tags say
    const f = p.pic.full, q = own(p.pic.after ? p.pic.after.opp : p.pic.opp, p.pic.after ? p.pic.after.r : p.pic.r, p.pic.after ? p.pic.after.n : p.pic.n), w0 = p.pic.w0 ?? 100, b0 = p.pic.b0 ?? 0;
    for (const [k, v] of [['bo', q.blood], ['wo', q.water]]) if (f[k] != null && !near(parseFloat(f[k]), b0 + (w0 - b0) * v, 1.1)) bad(`tag ${k} ${f[k]}, drawn ${b0 + (w0 - b0) * v}`);
  }
  if (p.type === 'flow') {
    const wv = T.slice(0, 5), bv = T.slice(5, 10); if (wv.some((v, i) => i && v > wv[i - 1])) bad('water gains oxygen'); if (wv.some((v, i) => v < bv[i])) bad('blood above the water beside it');
    if (p.id === 'gap') { const d = wv.map((v, i) => v - bv[i]), m = Math.max(...d); if (nums(right)[0] !== m || d.filter(v => v === m).length > 1 || !right.startsWith(['Where the water comes in', 'A quarter', 'In the middle', 'Three quarters', 'Where the water leaves'][d.indexOf(m)])) bad(`"${right}", differences ${d}`); }
    else if (right.startsWith('Opposite') !== bv[0] > bv[4]) bad(`"${right}", blood ${bv}`);
  } else if (p.type === 'limit') {
    const [P, Q] = T, mid = (P + Q) / 2; if (p.id === 'long') { if (!/^Nothing/.test(right) || T[2] !== mid) bad('the long plate'); } else { const best = /opposite ways/.test(p.text) ? P : mid; if (nums(right)[0] !== best) bad(`"${right}", solved ${best}`); for (const o of p.options) if (o.key !== p.answer && near(nums(o.t)[0], best, 2.9)) bad(`"${o.t}" is nearly right too`); }
  } else if (p.type === 'balance') {
    if (p.ask === 'gap') typed(T[0] - (T[1] - T[2])); else if (p.ask === 'fast') { if (T[0] !== T[2]) bad('two factors'); typed(T[5] + T[0] * (T[3] - T[4])); } else if (p.ask === 'share') typed(100 * (T[0] - T[1]) / T[0]); else if (p.ask === 'blood') typed(T[2] + T[0] - T[1]); else typed(T[2] - (T[1] - T[0]));
  } else if (p.type === 'change') {
    const [, wo, , A] = T, a = own(p.a.opp, p.a.r, p.a.n), b = own(p.b.opp, p.b.r, p.b.n); if (Math.round(100 * a.blood) !== A && !near(100 * a.blood, A, 0.6) || !near(100 * a.water, wo, 0.6)) bad(`the model before: ${100 * a.blood}, ${100 * a.water}`);
    const d = Math.round(100 * b.blood) - A, x = p.text; if (/turned around/.test(x) !== (p.a.opp !== p.b.opp) || /twice as fast/.test(x) !== p.b.r > p.a.r || /half as fast/.test(x) !== p.b.r < p.a.r || /twice as long/.test(x) !== p.b.n > p.a.n || /half as long/.test(x) !== p.b.n < p.a.n) bad('words and model differ');
    if (p.id === 'half' ? !/^It leaves at \d+% as before/.test(right) || Math.abs(d) > 1 : !right.startsWith(d > 0 ? 'It leaves fuller' : 'It leaves less full') || Math.abs(d) < 4) bad(`"${right}", change ${d}`);
  } else if (p.type === 'leg') {
    if (p.ask === 'foot') typed(T[0] - (T[2] - T[1])); else if (p.ask === 'back') typed(T[2] + T[0] - T[1]); else if (p.ask === 'share') typed(100 * (T[2] - T[1]) / (T[0] - T[1])); else if (p.ask === 'same') typed((T[0] + T[1]) / 2); else if (!/^It loses less heat/.test(right) || T[1] >= T[0]) bad('the cold foot');
  } else if (p.type === 'set') {
    const x = p.text, g = re => { const m = re.exec(x); return m ? +m[1] : null; }, c = { bmin: g(/blood(?: still)? leave at least (\d+)% full/) ?? g(/between (\d+)%/), bmax: g(/and (\d+)% full, with/), tmin: g(/at least (\d+)% of the oxygen/), rmax: g(/no faster than ×(\d+(?:\.\d+)?)/), lmax: g(/plate may be (\d+)%/), lmin: g(/plate of at least (\d+)%/), same: /same way/.test(x) }; if (c.bmin == null) bad('no goal for the blood');
    const R = Math.round, ok = (o, r, l) => { const q = own(o, r, 4 * l / 100), B = R(100 * q.blood + 1e-7), t = R(100 * q.blood / r + 1e-7); return !(c.same && o || c.rmax && r > c.rmax || c.lmax && l > c.lmax || c.lmin && l < c.lmin || c.tmin && t < c.tmin || B < c.bmin || c.bmax && B > c.bmax); };
    if (ok(p.start.opp, p.start.r, p.start.len)) bad('starts solved'); if (!ok(...p.way)) bad('the shown way misses');
    for (const o of [true, false]) for (let r = 1; r <= 8; r++) for (let l = 20; l <= 100; l += 10) { const v = X.check(p, { opp: o, r: r / 2, len: l }), q = own(o, r / 2, l / 25), edge = [q.blood, q.blood / (r / 2)].some(z => Math.abs((100 * z) % 1 - 0.5) < 0.02); if (!edge && v.ok !== ok(o, r / 2, l)) return bad(`${o}, ${r / 2}, ${l}: graded ${v.ok}`); if (!v.ok && !v.why[0]) bad('no reason'); }
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('gill-flow-lab');
  if (data.slug !== 'gill-flow-lab') errs.push(`slug "${data.slug}"`);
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
