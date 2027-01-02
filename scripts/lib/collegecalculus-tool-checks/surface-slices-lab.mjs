/* Validator for collegecalculus/data/tools/surface-slices-lab.json (Surface Slices Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way. Every surface and every
   curve is read back from the printed TeX as "left side minus right side", put into the plane, and the conic is named from its own matrix
   (determinants of the numbers measured at six points), never from the model's signs. What is drawn must lie on the printed surface. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|- -|\$\$|e[+-]\d|\d\.\d{9}|\(\(|\$\$|= -0\b/, near = (a, b, t) => Math.abs(a - b) <= t, L = ['x', 'y', 'z'];
const memo = new Map();
/* "z = \frac{x^2}{4} - 3y^2" -> f(x, y, z) = left - right */
export function eq(tex) {
  if (memo.has(tex)) return memo.get(tex); const { Cas } = runtime('surface-slices-lab'); let e = tex; for (let i = 0; i < 3; i++) e = e.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)'); e = e.replace(/\\approx/g, '=').replace(/\\,/g, ' '); const s = e.split('='); if (s.length !== 2) return null;
  const a = Cas.fn(s[0], L), b = Cas.fn(s[1], L), f = (x, y, z) => a({ x, y, z }) - b({ x, y, z }); memo.set(tex, f); return f;
}
/* the conic g(u, v) = A u² + B uv + C v² + D u + E v + F, measured */
export function conic(f, i, c) {
  const o = [0, 1, 2].filter(k => k !== i), g = (u, v) => { const p = [0, 0, 0]; if (i >= 0) p[i] = c; p[o[0]] = u; p[o[1]] = v; return f(...p); }, F = g(0, 0), A = (g(1, 0) + g(-1, 0)) / 2 - F, D = (g(1, 0) - g(-1, 0)) / 2, C = (g(0, 1) + g(0, -1)) / 2 - F, E = (g(0, 1) - g(0, -1)) / 2, B = g(1, 1) - A - C - D - E - F;
  const q = [A, B, C, D, E, F].map(x => Math.abs(x) < 1e-9 ? 0 : x); q.g = g; q.o = o; return q;
}
export function nameOf(q) {
  const [A, B, C, D, E, F] = q, d = B * B - 4 * A * C, det = A * (C * F - E * E / 4) - B / 2 * (B / 2 * F - E * D / 4) + D / 2 * (B * E / 4 - C * D / 2), z = Math.abs(det) < 1e-9;
  if (!A && !B && !C) return D || E ? 'line' : F ? 'none' : 'all'; if (d < 0) return z ? 'point' : det * (A + C) > 0 ? 'none' : A === C && !B ? 'circle' : 'ellipse'; if (d > 0) return z ? 'cross' : 'hyp'; if (!z) return 'par';
  const s = A ? D * D - 4 * A * F : E * E - 4 * C * F; return Math.abs(s) < 1e-9 ? 'line' : s > 0 ? 'lines' : 'none';
}
export function same(a, b) { const na = nameOf(a), nb = nameOf(b); if (na === 'none' || nb === 'none' || na === 'point' || nb === 'point') return na === nb; let m = 0; a.forEach((x, i) => { if (Math.abs(x) > Math.abs(a[m])) m = i; }); const r = b[m] / a[m]; return !!r && a.every((x, i) => near(x * r, b[i], 1e-6 * (1 + Math.abs(b[i])))); }

export function drawn(X, F, i, c, bad) { // the shell and the slice lie on the surface, inside the picture
  const s = X.slice(F, i, c), sz = Math.max(...F.lim.map(l => Math.abs(l[0]) + Math.abs(l[1]))), e = 1e-7 * (1 + Math.abs(F.k) + sz * sz * Math.max(...F.sq.map(Math.abs)));
  for (const g of X.grid(F)) for (const r of g) for (const p of r) { if (!near(X.val(F, p), F.k, e)) { bad(`shell point ${p}`); return s; } if (!X.inside(F, p)) { bad(`shell outside ${p}`); return s; } }
  for (const l of s.polys) for (const p of l) if (p[i] !== c || !near(X.val(F, p), F.k, e * 10) || !X.inside(F, p)) { bad(`slice point ${p}`); return s; } if ((s.name === 'none') !== (s.polys.length === 0)) bad(`${s.name} drawn with ${s.polys.length} lines`); return s;
}

export function recheck(p, w, errs) {
  const { model: X, Tex } = runtime('surface-slices-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const F = p.F, i = p.i, c = p.c;
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level'); if (p.topic !== 'quadric-surfaces') bad('topic');
  const S = eq(p.type === 'which' ? p.options.find(o => o.key === 'ok').t.slice(1, -1) : (/(?:surface|of) \$([^$]*=[^$]*)\$/.exec(p.text) || [])[1] || ''); if (!S) { bad('no surface in the words'); return; }
  for (const g of X.grid(F)) for (const r of g) for (const q of [r[0], r[r.length >> 1]]) if (!near(S(...q), 0, 1e-6 * (1 + Math.abs(q[0] ** 2) + q[1] ** 2 + q[2] ** 2) * 10)) { bad(`the drawn surface is not ${p.text}`); return; }
  const G = conic(S, i, c), N = nameOf(G), s = drawn(X, F, i, c, bad); if (s.name !== N) bad(`the slice is ${N}, the model says ${s.name}`);
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
  }
  const pl = /plane \$([xyz]) = (-?\d+)\$/.exec(p.text); if (/curve|eq|size/.test(p.type) && (!pl || L.indexOf(pl[1]) !== i || +pl[2] !== c)) bad('the plane of the words');
  for (const t of [...p.solution, p.ans]) for (const m of t.matchAll(/What is left is \$([^$]*)\$|^\$([^$]*=[^$]*)\$\.$|: \$([^$]*)\$\.$/g)) { const e = m[1] || m[2] || m[3]; if (p.type === 'which' || !/[xyz]/.test(e) || !/=/.test(e) || p.type === 'back' || p.type === 'axis' || p.type === 'empty') continue; const q = conic(eq(e), i, 0.37); if (!same(q, G)) bad(`worked line ${e}`); }
  const typed = (t, ok, m) => { const g = X.check(p, { e: t }); if (g.ok !== ok || g.blank || !ok && !g.why[0]) bad(`${m || ''} ${t} graded ${g.ok}${g.blank ? ' blank' : ''} (${g.why && g.why[0]})`); };
  if (p.fields) { if (!X.check(p, { e: ' ' }).blank || !X.check(p, { e: '3+' }).blank) bad('blank graded'); typed(p.key.e, true, 'key'); const f = X.field(p, 'e', p.key.e); if (!f.ok || Tex.check(`$${f.tex}$`).length) bad('preview of the key'); }
  if (p.type === 'curve' && p.answer !== N) bad(`key ${p.answer}, really ${N}`);
  if (p.type === 'eq') {
    const [a, b] = p.key.e.split('='); typed(`${b.trim()} = ${a.trim()}`, true, 'sides changed'); typed(`3(${a}) = 3(${b})`, true, 'times 3'); typed(`${a} - (${b}) = 0`, true, 'all left'); typed(`${a} = ${b} + 1`, false); typed(`${a} = -(${b})`, G[5] === 0 && !G[3] && !G[4], 'sign'); const raw = p.key.e.replace(/ /g, ''); typed(raw, true); for (const m of p.mistakes) { const [A, , C, D, E] = G, r = (A || C) / (F.sq[G.o[0]] || F.sq[G.o[1]]); const o = G.o.map(k => L[k]), t = `${A / r}*${o[0]}^2 + ${C / r}*${o[1]}^2 + ${D / r}*${o[0]} + ${E / r}*${o[1]} = ${m.K}`.replace(/\+ -/g, '- '); typed(t, false, 'slip'); if (X.check(p, { e: t }).why[0] !== m.why) { const first = p.mistakes.find(z => z.K === m.K); if (first === m) bad(`slip not named: ${t}`); } }
    const st = /surface \$([^$]*)\$/.exec(p.text)[1]; if (!/frac/.test(st)) { const r = X.check(p, { e: st }); if (r.ok) bad('the surface itself graded right'); }
  }
  if (p.type === 'size') { const u = G.o.indexOf(p.w), a = G[u ? 2 : 0], d = G[u ? 4 : 3], D = d * d - 4 * a * G[5], v = Math.sqrt(D) / Math.abs(a); if (!near(v, p.val, 1e-7 * v)) bad(`length ${p.val} vs ${v}`); typed(p.val.toFixed(3), true); typed(String(p.val * 1.02), false); typed(String(-p.val), false); for (const m of p.slips) typed(String(+m.v.toPrecision(10)), false, 'slip'); if (/hyperbola/.test(p.text) !== (N === 'hyp') || /parallel/.test(p.text) !== (N === 'lines')) bad('words of the length'); }
  if (p.type === 'back') { const h = /plane \$([xyz]) = c\$/.exec(p.text)[1], cu = conic(eq(/curve \$([^$]*)\$/.exec(p.text)[1]), i, 0.37); if (L.indexOf(h) !== i) bad('letter'); if (!same(cu, G)) bad('the curve of the words'); const fit = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(k => (/positive/.test(p.text) ? k > 0 : true) && same(cu, conic(S, i, k))); if (fit.length !== 1 || fit[0] !== p.val) bad(`fits at ${fit}`); typed(`c = ${p.val}`, true); typed(`${L[i]} = ${p.val}`, true); typed(String(p.val + 1), false); for (const m of p.slips) typed(String(+m.v.toPrecision(10)), false, 'slip'); }
  if (p.type === 'empty') { const h = L[i], inn = t => { const z = t.replace(/\$/g, '').replace(/\\frac\{([^{}]*(?:\{[^{}]*\})?[^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)').replace(/(\d)(\\,)?\s*Math/g, '$1*Math'); if (/^For no/.test(z)) return () => false; const m = z.replace(/^Only /, ''); let q; if ((q = /^(.*) < [xyz] < (.*)$/.exec(m))) return x => x > ev(q[1]) && x < ev(q[2]); if ((q = /^[xyz] < (.*) and [xyz] > (.*)$/.exec(m))) return x => x < ev(q[1]) || x > ev(q[2]); if ((q = /^[xyz] ([<>]) (.*)$/.exec(m))) return x => q[1] === '<' ? x < ev(q[2]) : x > ev(q[2]); if ((q = /^[xyz] = (.*)$/.exec(m))) return x => x === ev(q[1]); bad(`cannot read ${t}`); return () => false; }, ev = t => Function(`return (${t})`)(), pts = []; for (let x = -30.0123; x <= 30; x += 0.07) pts.push(x); pts.push(0, 1, 2, 4, 5, -1, -3); const really = pts.map(x => nameOf(conic(S, i, x)) === 'none'); for (const o of p.options) { const f = inn(o.t), ok = pts.every((x, k) => f(x) === really[k]); if (ok !== (o.key === p.answer)) bad(`${o.t} is ${ok}`); } if (!p.text.includes(`$${h} = c$`)) bad('letter'); }
  if (p.type === 'axis') { const o = p.options.find(z => z.key === 'ok').t, l = (/\$([xyz])\$/.exec(o) || [])[1], a = L.indexOf(l), root = k => { const f = t => { const q = [0, 0, 0]; q[k] = t; return S(...q); }, A = (f(1) + f(-1)) / 2 - f(0), B = (f(1) - f(-1)) / 2; return A ? B * B - 4 * A * f(0) > 1e-9 : B !== 0; }, r = [0, 1, 2].map(root); if (a !== i) bad('axis'); if (/hole/.test(p.text) && !(r.filter(z => !z).length === 1 && !r[a]) || /two pieces/.test(p.text) && !(r.filter(z => z).length === 1 && r[a])) bad('axis of a hyperboloid');
    if (/double cone/.test(p.text) && ![0, 1, 2].every(k => /circle|ellipse/.test(nameOf(conic(S, k, 1))) === (k === a))) bad('axis of the cone'); if (/Which picture/.test(p.text) && !(near(S(1, 2, 3), S(...[1, 2, 3].map((v, k) => k === a ? 9 : v)), 1e-9))) bad('the free letter'); if (/It is a bowl/.test(p.text)) { const at = v => { const f = t => { const q = [v, v, v]; q[a] = t; return S(...q); }; return -f(0) / (f(1) - f(0)); }; if ((at(1) > at(0)) !== /Upward|positive/.test(o)) bad('way the bowl opens'); } }
  if (p.type === 'which') { const sl = [...p.text.matchAll(/With \$([xyz]) = (-?\d+)\$: (?:\$([^$]*)\$|nothing)/g)]; if (sl.length !== 3) bad('three slices'); const fits = o => sl.every(m => { const k = L.indexOf(m[1]), q = conic(eq(o.t.slice(1, -1)), k, +m[2]); return m[3] ? same(conic(eq(m[3]), k, 0.37), q) : nameOf(q) === 'none'; }); for (const o of p.options) if (fits(o) !== (o.key === 'ok')) bad(`${o.t} fits ${fits(o)}`); sl.forEach((m, k) => { if (p.at[k] !== +m[2]) bad('planes drawn'); drawn(X, F, k, p.at[k], bad); }); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('surface-slices-lab'); if (!X) return ['no model'];
  if (data.slug !== 'surface-slices-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) recheck(X.generate(M.rng(seedOf(i)), t.value), `${t.value} ${seedOf(i)}`, errs); }
  return errs.slice(0, 40);
}
