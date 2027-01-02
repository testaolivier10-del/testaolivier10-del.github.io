/* Validator for collegecalculus/data/tools/slice-force-lab.json (Slice and Add Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way. The tank or gate is
   read back from the words of the problem, its slices are measured from the outline (corner points and circles) and added up in 3,000 thin
   pieces, and every printed integral is read back from its TeX and worked out the same way. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|- -|\$\$|e[+-]\d|\d\.\d{9}|\(\(/, near = (a, b, t) => Math.abs(a - b) <= t;

/* the figure as the words tell it: outline(t) = half of the width at height t */
export function read(text) {
  const g = (re, i = 1) => { const m = re.exec(text); return m ? +m[i] : null; }, U = '(?:meters?|feet|foot)', us = /feet|foot/.test(text), F = { us };
  if (/tank|trough/.test(text)) {
    F.tab = 'pump'; F.o = g(new RegExp(`outlet ([\\d.]+) ${U} above`)) || 0;
    if (/round tank/.test(text)) { F.R = g(/radius ([\d.]+)/); F.h = g(/height ([\d.]+)/); F.pts = [[F.R, 0], [F.R, F.h]]; F.round = 1; }
    else if (/cone/.test(text)) { F.R = g(/radius ([\d.]+)/); F.h = g(new RegExp(`it is ([\\d.]+) ${U} deep`)); F.pts = [[0, 0], [F.R, F.h]]; F.round = 1; }
    else if (/half ball/.test(text)) { F.R = F.h = g(/radius ([\d.]+)/); F.round = 1; }
    else if (/box-shaped/.test(text)) { F.L = g(new RegExp(`is ([\\d.]+) ${U} long`)); const w = g(new RegExp(`([\\d.]+) ${U} wide`)); F.h = g(new RegExp(`([\\d.]+) ${U} deep`)); F.pts = [[w / 2, 0], [w / 2, F.h]]; }
    else { F.L = g(new RegExp(`is ([\\d.]+) ${U} long`)); const w = g(new RegExp(`([\\d.]+) ${U} wide`)); F.h = g(new RegExp(`([\\d.]+) ${U} deep`)); F.pts = [[0, 0], [w / 2, F.h]]; }
    F.f = g(new RegExp(`water in it is ([\\d.]+) ${U} deep`)) || F.h;
  } else {
    F.tab = 'gate'; F.s = g(new RegExp(`lies ([\\d.]+) ${U} below the water level`)) || 0; F.h = F.f = g(new RegExp(`([\\d.]+) ${U} tall`));
    if (/half disk/.test(text)) { F.R = F.h = F.f = g(/radius ([\d.]+)/); } else if (/tip down/.test(text)) F.pts = [[0, 0], [g(new RegExp(`([\\d.]+) ${U} wide at the top`)) / 2, F.h]]; else if (/tip up/.test(text)) F.pts = [[g(new RegExp(`([\\d.]+) ${U} wide at the bottom`)) / 2, 0], [0, F.h]];
    else if (/straight sides/.test(text)) F.pts = [[g(new RegExp(`([\\d.]+) ${U} wide at the bottom`)) / 2, 0], [g(new RegExp(`([\\d.]+) ${U} wide at the top`)) / 2, F.h]]; else { const w = g(/is ([\d.]+) (?:meters?|feet|foot) wide/); F.pts = [[w / 2, 0], [w / 2, F.h]]; }
  }
  F.half = t => F.pts ? F.pts[0][0] + (F.pts[1][0] - F.pts[0][0]) * t / F.h : Math.sqrt(Math.max(0, F.R ** 2 - (F.R - t) ** 2)); F.w = us ? 62.4 : 9800;
  F.size = t => F.tab === 'gate' ? 2 * F.half(t) : F.round ? Math.PI * F.half(t) ** 2 : 2 * F.half(t) * F.L; F.dist = t => F.tab === 'gate' ? F.s + F.h - t : F.h + F.o - t;
  F.total = (N = 3000) => { let s = 0; const d = F.f / N; for (let i = 0; i < N; i++) { const t = (i + 0.5) * d; s += F.size(t) * F.dist(t) * d; } return s * F.w; }; return F;
}
const memo = new Map(); export function texValue(t) {
  if (memo.has(t)) return memo.get(t); const { Cas } = runtime('slice-force-lab'), m = /^(?:[WF] = )?([\d.]*)\\int_\{([\d.-]+)\}\^\{([\d.-]+)\} (.*)\\,d([yz])$/.exec(t); if (!m) return NaN; let e = m[4]; for (let i = 0; i < 5; i++) e = e.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\^\{([^{}]*)\}/g, '^($1)');
  e = e.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\pi/g, ' pi ').replace(/\\,/g, '*').trim(); const f = Cas.fn(e, [m[5]]), a = +m[2], b = +m[3], N = 2000, d = (b - a) / N; let s = 0; for (let i = 0; i < N; i++) s += f(a + (i + 0.5) * d); const v = s * d * (m[1] ? +m[1] : 1); memo.set(t, v); return v;
}

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('slice-force-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const { G } = p, P = G.tab === 'pump';
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level'); if (p.topic !== (P ? 'work-pumping' : 'hydrostatic-force')) bad('topic');
  const F = read(p.text), T = F.total(); if (F.tab !== G.tab || !(T > 0)) { bad('the figure of the words'); return; } for (const q of [0.1, 0.45, 0.9]) { const t = q * F.f; if (!near(X.size(G, t), F.size(t), 1e-9 * (1 + F.size(t))) || !near(X.dist(G, t), F.dist(t), 1e-9)) bad(`slice at ${t}`); } if (X.top(G) !== F.f || F.us !== !!G.us) bad('height or units'); if (!near(X.total(G), T, 1e-4 * T)) bad(`total ${X.total(G)} vs ${T}`);
  if (P && !(F.f <= F.h && F.o >= 0)) bad('water above the rim');
  // the last letter named is the one the answer uses; where the slice at that letter lies
  const L = [...p.text.matchAll(/[Ll]et \$([yz])\$ be the (height above the lowest point|depth below the (?:rim|water level))/g)].pop(), v = L && L[1], pos = u => v === 'y' ? u : (P ? F.h : F.s + F.h) - u, lo = v === 'y' ? 0 : P ? F.h - F.f : F.s, hi = v === 'y' ? F.f : P ? F.h : F.s + F.h; if (L && (v === 'y') !== /height/.test(L[2])) bad('letter');
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
  }
  if (p.type === 'integral' || p.type === 'zero') for (const o of p.options) { const x = texValue(o.t.slice(1, -1)); if (!isFinite(x) || near(x, T, 5e-5 * T) !== (o.key === 'ok')) bad(`${o.t} = ${x}, total ${T}`); if (!o.t.endsWith(`d${v}$`)) bad('letter of the integral'); }
  if (p.type === 'zero') { const m = /Then \$(.*?)\$\./.exec(p.text); if (!near(texValue(m[1]), T, 1e-4 * T)) bad(`given integral ${m[1]}`); }
  if (p.type === 'limits') for (const o of p.options) { const m = /= ([\d.-]+)\$ to \$[yz] = ([\d.-]+)\$/.exec(o.t); if ((near(+m[1], lo, 1e-9) && near(+m[2], hi, 1e-9)) !== (o.key === p.answer)) bad(`limits ${o.t}, really ${lo} to ${hi}`); }
  if (p.type === 'same' && /Which of them changes/.test(p.text)) { const flat = near(F.size(0.2 * F.f), F.size(0.8 * F.f), 1e-9); if (p.answer !== (flat ? 'dist' : 'both')) bad('key'); }
  for (const t of [...p.solution, ...p.hints, p.ans]) for (const m of t.matchAll(/\$([^$]*\\int[^$]*)\$/g)) { const z = m[1].replace(/^[WF] = /, '').split(' = ')[0], x = texValue(z); if (!near(x, /^\\int/.test(z) ? T / F.w : T, 1e-4 * x)) bad(`worked line ${m[1]} = ${x}`); }
  const typed = (t, ok, m) => { const g = X.check(p, { e: t }); if (g.ok !== ok || g.blank || !ok && !g.why[0]) bad(`${m || ''} ${t} graded ${g.ok}${g.blank ? ' blank' : ''}`); };
  if (p.fields) { if (!X.check(p, { e: ' ' }).blank || !X.check(p, { e: '3+' }).blank) bad('blank graded'); typed(p.key.e, true, 'key'); const f = X.field(p, 'e', p.key.e); if (!f.ok || Tex.check(`$${f.tex}$`).length) bad('preview of the key'); }
  if (p.v) {
    if (p.v !== v) bad('letter of the answer'); const f = Cas.fn(p.key.e, [v]), want = u => p.type === 'size' ? F.size(pos(u)) : F.dist(pos(u)), at = [0.07, 0.4, 0.93].map(q => lo + q * (hi - lo)); for (const u of at) if (!near(f(u), want(u), 1e-9 * (1 + want(u)))) bad(`key at ${u}: ${f(u)} vs ${want(u)}`); if (!near(p.dom[0], lo, 1e-9) || !near(p.dom[1], hi, 1e-9)) bad('domain');
    for (const m of p.mistakes) { const h = Cas.fn(m.expr, [v]), eq = at.every(u => near(h(u), f(u), 1e-7 * (1 + Math.abs(f(u))))); if (eq) bad(`the slip ${m.expr} is right`); else typed(m.expr, false, 'slip'); } typed(`(${p.key.e})*2+1`, false);
  } else if (p.fields) { if (!near(p.val, T, 1e-4 * T)) bad(`key ${p.val} vs ${T}`); if (p.val > 200) typed(String(Math.round(p.val)), true); typed(p.val.toPrecision(3), true); if (p.val > 200) typed(X.th(Math.round(p.val)) + (P ? (F.us ? ' ft-lb' : ' J') : F.us ? ' lb' : ' N'), true); typed(String(p.val * 1.011), false); typed(String(p.val / 10), false); typed(String(-p.val), false); for (const m of p.slips) typed(String(+m.v.toPrecision(10)), false, 'slip'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('slice-force-lab'); if (!X) return ['no model'];
  if (data.slug !== 'slice-force-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (!topicOk(p.topic, map)) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
