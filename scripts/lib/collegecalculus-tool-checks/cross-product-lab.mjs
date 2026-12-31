/* Validator for collegecalculus/data/tools/cross-product-lab.json (Cross Product Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way: vectors, points and
   lengths are read from the words, the product is found by solving for the direction at a right angle to both and scaling it to the area
   (Lagrange's identity) with its side from the turn, never by the formula of the model. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|- -|\$\$|\d\.\d{9}|(^|[^\d.])1m\b/, near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * (1 + Math.abs(b));
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const det3 = (a, b, c) => { // by elimination, not by the rule of the model
  const m = [a.slice(), b.slice(), c.slice()]; let d = 1; for (let i = 0; i < 3; i++) { let p = i; for (let r = i; r < 3; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r; if (Math.abs(m[p][i]) < 1e-12) return 0; if (p !== i) { [m[p], m[i]] = [m[i], m[p]]; d = -d; } d *= m[i][i]; for (let r = i + 1; r < 3; r++) { const f = m[r][i] / m[i][i]; for (let k = i; k < 3; k++) m[r][k] -= f * m[i][k]; } } return d; };
/* The one vector n with n · x = det(a, b, x) for every x: that is the definition of the cross product. */
export const product = (a, b) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => det3(a, b, e));
const same = (a, b) => a.every((v, i) => near(v, b[i], 1e-9));
const vecs = t => [...t.matchAll(/\\left\\langle ([^\\]*?) \\right\\rangle/g)].map(m => m[1].split(',').map(x => +x)), points = t => [...t.matchAll(/\$([PQR]) = \((-?\d+), (-?\d+), (-?\d+)\)\$/g)].map(m => [m[1], [+m[2], +m[3], +m[4]]]);
const minus = (a, b) => a.map((v, i) => v - b[i]), plus = (a, b) => a.map((v, i) => v + b[i]), times = (a, k) => a.map(v => v * k);

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('cross-product-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const T = p.text, V = vecs(T);
  for (const t of [T, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)]) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); if (/(^|[^$\w(.,=\s])\s-\d/.test(t.replace(/\$[^$]*\$/g, ''))) bad(`hyphen for a minus: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level'); if (p.topic !== (p.type === 'plane' ? 'lines-planes' : 'cross-product')) bad('topic');
  const typed = (t, ok, m) => { const g = X.check(p, typeof t === 'string' ? { e: t } : t); if (g.ok !== ok || g.blank || !ok && !g.why[0]) bad(`${m || ''} ${JSON.stringify(t)} graded ${g.ok}${g.blank ? ' blank' : ''} (${g.why && g.why[0]})`); return g; }, three = v => ({ x: String(v[0]), y: String(v[1]), z: String(v[2]) });
  if (p.fields) { if (!X.check(p, {}).blank || !X.check(p, p.fields.length > 1 ? { x: '1', y: '', z: '2' } : { e: '3+' }).blank) bad('blank graded'); typed(p.key, true, 'key'); for (const f of p.fields) { const q = X.field(p, f.id, p.key[f.id]); if (!q.ok || Tex.check(`$${q.tex}$`).length) bad('preview of the key'); } }
  if (p.options) { if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); } }
  for (const m of p.slips || []) { if (p.fields.length > 1) typed(three(m.v), false, 'slip'); else typed(String(+m.v.toPrecision(9)), false, 'slip'); }
  const right = p.options && p.options.find(o => o.key === p.answer).t;
  if (p.type === 'side') {
    if (p.axes) { // products of i, j, k read from the words
      const m = /What is \$(-?)\\mathbf\{(\w)\} \\times \(?(-?)\\mathbf\{(\w)\}\)?\$/.exec(T), e = (s, l) => 'ijk'.split('').map(x => x === l ? (s ? -1 : 1) : 0), c = product(e(m[1], m[2]), e(m[3], m[4])), k = c.findIndex(v => v), want = k < 0 ? '$\\mathbf{0}$, the zero vector' : `$${c[k] < 0 ? '-' : ''}\\mathbf{${'ijk'[k]}}$`; if (right !== want) bad(`${T}: ${right}, not ${want}`); if (!same(e(m[1], m[2]), p.a) || !same(e(m[3], m[4]), p.b)) bad('drawn vectors');
    } else { // the angle of the turn, seen from above
      const m = /does \$\\mathbf\{(\w)\} \\times \\mathbf\{(\w)\}\$ point/.exec(T); if (p.a[2] || p.b[2] || m[1] === m[2] || (m[1] === 'b') !== p.swap) bad('level vectors'); const f = m[1] === 'a' ? p.a : p.b, s = m[1] === 'a' ? p.b : p.a; let d = Math.atan2(s[1], s[0]) - Math.atan2(f[1], f[0]); d -= 2 * Math.PI * Math.round(d / 2 / Math.PI); const on = Math.abs(Math.sin(d)) < 1e-9, want = on ? /^Nowhere/ : d > 0 ? /^Up$/ : /^Down$/; if (!want.test(right)) bad(`side ${right} for a turn of ${d}`); if (!on && Math.abs(Math.sin(d)) < 0.28) bad('too narrow to see'); if (!on && !p.solution[0].includes(d > 0 ? 'counterclockwise' : ' clockwise')) bad('turn in words'); }
  }
  if (p.type === 'size') {
    const A = +/\|\\mathbf\{a\}\| = (\d+)\$/.exec(T)[1], B = +/\|\\mathbf\{b\}\| = (\d+)\$/.exec(T)[1], tri = (u, v, g) => { const c = Math.sqrt(u * u + v * v - 2 * u * v * Math.cos(g)), s = (u + v + c) / 2; return Math.sqrt(Math.max(0, s * (s - u) * (s - v) * (s - c))); }; // Heron
    if (p.ask === 'angle') { const L = Cas.number(X.field({ type: 'size' }, 'e', '') && /times \\mathbf\{b\}\| = ([^$]*)\$/.exec(T)[1].replace(/\\frac\{(.*)\}\{2\}/, '($1)/2').replace(/\\sqrt\{(\d+)\}/, 'sqrt($1)')); if (!near(2 * tri(A, B, p.val * Math.PI / 180), L, 1e-9) || p.val > 90) bad(`angle ${p.val} for ${L}`); typed(`${p.val}°`, true); typed(String(180 - p.val), p.val === 90); }
    else { const g = +/angle of \$(\d+)\^/.exec(T)[1], v = tri(A, B, g * Math.PI / 180) * (/triangle/.test(T) ? 1 : 2); if (!near(v, p.val, 1e-9)) bad(`size ${p.val} vs ${v}`); typed(v.toFixed(3), true); typed((v * 1.1).toFixed(3), false); }
    const g = Math.acos(dot(p.a, p.b) / Math.hypot(...p.a) / Math.hypot(...p.b)) * 180 / Math.PI, G = p.ask === 'angle' ? p.val : +/angle of \$(\d+)\^/.exec(T)[1]; if (!near(g, G, 1e-7) || !near(Math.hypot(...p.a) / Math.hypot(...p.b), A / B, 1e-9)) bad('drawn vectors');
  }
  if (p.type === 'compute') { const o = /Compute \$\\mathbf\{(\w)\}/.exec(T)[1], c = o === 'a' ? product(V[0], V[1]) : product(V[1], V[0]); if (!same(V[0], p.a) || !same(V[1], p.b) || !same(c, p.c)) bad(`product ${p.c} vs ${c}`); typed(three(c), true); typed(three(times(c, -1)), false); if (p.slips.length < 3) bad('few slips named'); const n = p.solution.slice(0, 3).map(t => +/= (-?\d+)\$\.$/.exec(t)[1]); if (!same(n, c)) bad('worked lines'); for (const t of p.solution.slice(0, 3)) { const m = /\$: \$(.*) = (-?\d+)\$|front: \$(.*) = (-?\d+)\$/.exec(t); if (!near(Cas.number((m[1] || m[3]).replace(/\\cdot/g, '*')), +(m[2] || m[4]))) bad(`worked line ${t}`); } }
  if (p.type === 'missing') { const m = /\\times \\mathbf\{b\} = \\left\\langle ([^\\]*) \\right\\rangle/.exec(T)[1].split(', '), c = product(V[0], V[1]), h = m.indexOf('m'); if (h !== p.hole || !m.every((v, i) => i === h || near(+v, c[i])) || !near(c[h], p.val)) bad(`missing ${p.val}`); if (!V[0][h] && !V[1][h]) bad('cannot be solved by the dot product'); typed(`m = ${c[h]}`, true); typed(String(c[h] + 1), false); const q = /^\$(.*) = 0\$\.$/.exec(p.solution[1])[1].replace(/\\cdot/g, '*'); if (!near(Cas.fn(q, ['m'])(c[h]), 0, 1e-9)) bad(`worked line ${q}`); }
  if (p.type === 'rules') { // the two factors are built again from the words, with the vectors a and b behind the problem
    const e = /What is \$(.*)\$\?/.exec(T)[1].split(' \\times '), ev = t => { const f = i => Cas.fn(t.replace(/\\mathbf\{(\w)\}/g, '$1'), ['a', 'b'])({ a: p.a0[i], b: p.b0[i] }); return [f(0), f(1), f(2)]; }, u = ev(e[0]), v = ev(e[1]), c = product(u, v); if (!same(product(p.a0, p.b0), V[0])) bad('known product'); if (!same(u, p.a) || !same(v, p.b)) bad('drawn vectors'); if (!same(c, p.c)) bad(`rule ${p.form}: ${p.c} vs ${c}`); typed(three(c), true); typed(three(plus(c, [0, 1, 0])), false); if (!p.slips.length) bad('no slips named'); }
  if (p.type === 'triangle') { const q = points(T).map(z => z[1]), l = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => Math.hypot(...minus(q[i], q[j]))), s = (l[0] + l[1] + l[2]) / 2, v = Math.sqrt(s * (s - l[0]) * (s - l[1]) * (s - l[2])); if (q.length !== 3 || !near(v, p.val, 1e-7)) bad(`area ${p.val} vs ${v}`); if (!same(minus(q[1], q[0]), p.a) || !same(minus(q[2], q[0]), p.b)) bad('drawn vectors'); typed(v.toFixed(2), true); typed((2 * v).toFixed(2), false); }
  if (p.type === 'plane') {
    const q = points(T).map(z => z[1]), P = q[0], pts = p.two ? [P, plus(P, V[0]), plus(P, V[1])] : q, sides = p.key.e.split('='), f = x => Cas.fn(sides[0], ['x', 'y', 'z'])({ x: x[0], y: x[1], z: x[2] }) - Cas.number(sides[1].trim()); if (pts.length !== 3) bad('three points'); for (const z of pts) if (!near(f(z), 0, 1e-9)) bad(`${z} is not on ${p.key.e}`); if (near(f(plus(P, product(p.a, p.b))), 0, 1e-9)) bad('the normal vector lies in it'); if (!same(minus(pts[1], P), p.a) || !same(minus(pts[2], P), p.b)) bad('drawn vectors');
    const c = product(p.a, p.b); typed(`${2 * c[0]}x + (${2 * c[1]})y + (${2 * c[2]})z = ${2 * dot(c, P)}`, true, 'doubled'); typed(`(${c[0]})(x-(${P[0]})) + (${c[1]})(y-(${P[1]})) + (${c[2]})(z-(${P[2]})) = 0`, true, 'point form'); typed(`${p.key.e}+1`, false); typed('x+y+z=x+y+z', false); for (const m of p.mistakes) if (typed(m.expr, false, 'slip').why[0] !== m.why && !p.mistakes.some(o => o !== m && o.why === X.check(p, { e: m.expr }).why[0])) bad(`slip not named: ${m.expr}`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('cross-product-lab'); if (!X) return ['no model'];
  if (data.slug !== 'cross-product-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) recheck(X.generate(M.rng(seedOf(i)), t.value), `${t.value} ${seedOf(i)}`, errs); }
  return errs.slice(0, 40);
}
