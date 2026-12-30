/* Validator for collegecalculus/data/tools/shells-washers-lab.json (Shells and Washers Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way. A volume comes from
   Pappus' theorem (2 pi times the distance of the center of area from the axis, times the area), added up over 4,000 thin columns of the region,
   whichever way the problem cuts it. Every printed integral is read back from its TeX and worked out with a plain midpoint sum. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|\$\$|\b1[xy]\b/;
export const arr = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t) => Math.abs(a - b) <= t;
/* the volume by Pappus: columns of the region (its up side), or rows if that side has no formula */
const memo = new Map(), once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); }; // the same few hundred regions and setups come back often
export const pappus = (R, A) => once('P' + JSON.stringify([R.up, R.level, A]), () => pappus0(R, A));
function pappus0(R, A) {
  const { Cas } = runtime('shells-washers-lab'), way = R.up.none ? 'level' : 'up', W = R[way], lo = Cas.fn(W.lo, [W.v]), hi = Cas.fn(W.hi, [W.v]), hi2 = W.at != null ? Cas.fn(W.hi2, [W.v]) : null;
  let s = 0; const cuts = [W.a, ...(W.at != null ? [W.at] : []), W.b];
  for (let c = 1; c < cuts.length; c++) { const N = 4000, a = cuts[c - 1], b = cuts[c], d = (b - a) / N; for (let i = 0; i < N; i++) { const t = a + (i + 0.5) * d, l = lo(t), h = (c > 1 ? hi2 : hi)(t), len = h - l, along = A.d === 'v' === (way === 'up'); s += 2 * Math.PI * Math.abs((along ? t : (l + h) / 2) - A.c) * len * d; } }
  return s;
}
/* reads "2\pi\int_{a}^{b} ... \,dx + ..." back into a number */
export const texValue = t => once('T' + t, () => texValue0(t));
function texValue0(t) {
  const { Cas } = runtime('shells-washers-lab'); let s = 0;
  for (const m of t.matchAll(/(2?)\\pi\\int_\{([^}]*)\}\^\{([^}]*)\} (.*?)\\,d([xy])(?= \+ |$)/g)) {
    const num = q => q === '\\pi' ? Math.PI : +q, a = num(m[2]), b = num(m[3]); let e = m[4]; for (let k = 0; k < 6; k++) e = e.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\[3\]\{([^{}]*)\}/g, 'cbrt($1)').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\^\{([^{}]*)\}/g, '^($1)');
    e = e.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\,/g, '*').replace(/\\sin/g, 'sin').replace(/\\pi/g, 'pi').trim(); const f = Cas.fn(e, [m[5]]), N = 3000, d = (b - a) / N; let q = 0; for (let i = 0; i < N; i++) q += f(a + (i + 0.5) * d); s += (m[1] ? 2 : 1) * Math.PI * q * d;
  }
  return s;
}

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('shells-washers-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const { R, A, way } = p;
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const V = pappus(R, A), v = R[way].v, along = (way === 'up') === (A.d === 'v'), b = R.box; if (A.d === 'v' ? A.c > b[0] + 1e-9 && A.c < b[1] - 1e-9 : A.c > b[2] + 1e-9 && A.c < b[3] - 1e-9) bad('the axis cuts the region');
  // the region of the text is the region of the picture, and both ways of cutting it agree
  for (const y of ['up', 'level']) { const u = once('V' + JSON.stringify([R.up, R.level, A, y]), () => X.volume(R, y, A)); if (!near(u, V, 2e-4 * V)) bad(`${y}: ${u} vs ${V}`); }
  const curve = /\$([xy]) = ([^$]*)\$/g, W = R[R.up.none ? 'level' : 'up']; for (const m of p.text.split(' is turned')[0].matchAll(curve)) { if (/^[\d.]+$/.test(m[2])) continue; const e = m[2].replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\{([^{}]*)\}/g, '($1)'), u = m[1] === 'x' ? 'y' : 'x', S = R[u === 'x' ? 'up' : 'level'], f = Cas.fn(e, [u]), t = S.a + 0.37 * ((S.at ?? S.b) - S.a); if (S.none || ![S.lo, S.hi, S.hi2].filter(z => z != null).some(z => near(Cas.fn(z, [u])(t), f(t), 1e-9))) bad(`the curve ${m[0]} is not a side of the region`); }
  if (p.options) { if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); } }
  for (const t of p.solution) { const m = /^\$V = (.*\\int.*)\$\.$/.exec(t); if (m && !near(texValue(m[1]), V, 3e-4 * V)) bad(`worked setup ${m[1]} = ${texValue(m[1])}, volume ${V}`); const o = /strips: \$(.*\\int.*)\$\. It gives/.exec(t); if (o && !near(texValue(o[1]), V, 3e-4 * V)) bad(`other way ${o[1]}`); }
  if (p.type === 'name') { if (p.answer !== (along ? 'shell' : 'washer') + v) bad('key'); }
  else if (p.type === 'easy') { if (R[way].none || R[way].at != null) bad('the key takes more than one integral'); const o = R[way === 'up' ? 'level' : 'up']; if (!o.none && o.at == null) bad('the other way is as easy'); if (p.answer !== way + (along ? 'shell' : 'washer')) bad('key'); }
  else if (p.type === 'part') {
    const f = Cas.fn(p.key.e, [v]), lo = Cas.fn(R[way].lo, [v]), hi = Cas.fn(R[way].hi, [v]); for (const q of [0.15, 0.5, 0.85]) { const t = p.dom[0] + q * (p.dom[1] - p.dom[0]), d = [Math.abs(lo(t) - A.c), Math.abs(hi(t) - A.c)], want = { r: along ? Math.abs(t - A.c) : Math.min(...d), R: Math.max(...d), h: hi(t) - lo(t) }[p.ask]; if (!near(f(t), want, 1e-9)) bad(`${p.ask} at ${t}: ${f(t)} vs ${want}`); }
    if (!X.check(p, p.key).ok || !X.check(p, { e: `r = ${p.key.e}` }).ok) bad('its own key fails'); if (!X.check(p, { e: '' }).blank || !X.check(p, { e: '3+' }).blank) bad('blank graded'); for (const m of [...p.mistakes.map(z => z.expr), `(${p.key.e})*2`, `(${p.key.e})+1`]) { const eq = [0.2, 0.6, 0.9].every(q => { const t = p.dom[0] + q * (p.dom[1] - p.dom[0]); return near(Cas.fn(m, [v])(t), f(t), 1e-7); }), g = X.check(p, { e: m }); if (g.ok !== eq || !eq && !g.why[0]) bad(`${m} graded ${g.ok}`); }
  } else if (p.type === 'integral') for (const o of p.options) { const x = texValue(o.t.slice(1, -1)); if (near(x, V, 1e-3 * V) !== (o.key === 'ok')) bad(`${o.t} = ${x}, volume ${V}`); }
  else if (p.type === 'mistake') { const T = /What is wrong\? \$(.*)\$$/.exec(p.text)[1], x = texValue(T), L = /_\{([^}]*)\}\^\{([^}]*)\}/.exec(T), W0 = R[way]; if ((+L[1] !== W0.a || +L[2] !== W0.b) !== (p.answer === 'lim')) bad(`limits ${L[1]}, ${L[2]}, key ${p.answer}`); if (near(x, V, 1e-3 * V) !== (p.answer === 'none')) bad(`shown setup is ${x}, volume ${V}, key ${p.answer}`); if (p.wrong != null && !near(x, p.wrong, 2e-3 * Math.abs(p.wrong) + 1e-6)) bad('the shown value'); }
  else if (p.type === 'volume') {
    if (!near(p.val, V, 2e-4 * V)) bad(`key ${p.val}, Pappus ${V}`); if (!near(Cas.number(p.key.e), p.val, 1e-7 * p.val)) bad(`the exact key ${p.key.e}`); for (const [t, want] of [[p.key.e, true], [p.val.toFixed(3), true], [`V = ${p.key.e.replace('pi', 'π')}`, true], [String(p.val / Math.PI), false], [String(p.val * 2), false], [String(-p.val), false], ['0', false]]) { const g = X.check(p, { e: t }); if (g.ok !== want || g.blank || !want && !g.why[0]) bad(`${t} graded ${g.ok}`); }
    if (!X.check(p, { e: ' ' }).blank || !X.check(p, { e: 'abc' }).blank) bad('blank or text graded');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('shells-washers-lab'); if (!X) return ['no model'];
  if (data.slug !== 'shells-washers-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== x.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
