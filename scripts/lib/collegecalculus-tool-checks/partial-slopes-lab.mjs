/* Validator for collegecalculus/data/tools/partial-slopes-lab.json (Partial Slopes Lab), run by check-collegecalculus-content.mjs.
   check(data, map) -> problems: the frame, then 250 seeded problems of every type, each solved again here another way: the function is read back
   from its printed TeX and differentiated by small steps, readings and slopes are read from the words, and the stated meaning is built again from
   which letter moves. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 250;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null|--|\+ -|- -|\$\$|e[+-]\d|\d\.\d{9}|\(\(/, near = (a, b, t) => Math.abs(a - b) <= t;
const memo = new Map();
/* TeX in x and y -> f(x, y) */
export function fun(tex) {
  if (memo.has(tex)) return memo.get(tex); const { Cas } = runtime('partial-slopes-lab'); let e = tex; for (let i = 0; i < 4; i++) e = e.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\^\{([^{}]*)\}/g, '^($1)'); e = e.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\,/g, ' ').replace(/\\(sin|cos|ln)/g, ' $1');
  const f = Cas.fn(e, ['x', 'y']), g = (x, y) => f({ x, y }); memo.set(tex, g); return g;
}
export const slope = (f, x, y, w, h = 1e-4) => { const d = k => w ? (f(x, y + k) - f(x, y - k)) / (2 * k) : (f(x + k, y) - f(x - k, y)) / (2 * k); return (4 * d(h) - d(2 * h)) / 3; };
const pair = t => { const m = /\((-?[\d.]+), (-?[\d.]+)\)/.exec(t); return m && [+m[1], +m[2]]; };

export function landscape(X, F, bad) { // the drawn ground: its slopes and its contour lines
  const f = (x, y) => X.val(F, x, y), s = X.span(F); for (const a of [0.1, 0.37, 0.62, 0.9]) for (const b of [0.15, 0.5, 0.83]) { const x = F.X[0] + a * (F.X[1] - F.X[0]), y = F.Y[0] + b * (F.Y[1] - F.Y[0]), t = 1e-5 * (1 + Math.abs(X.dx(F, x, y)) + Math.abs(X.dy(F, x, y))); if (!near(X.dx(F, x, y), slope(f, x, y, 0), t) || !near(X.dy(F, x, y), slope(f, x, y, 1), t)) bad(`slopes of ${F.f} at ${x}, ${y}`); }
  const L = X.contours(F, 40), step = L.length > 1 ? L[1].z - L[0].z : 0; if (L.length < 3 || L.length > 24) bad(`${L.length} contour lines for ${F.f}`); if (F.step && !near(step, F.step, 1e-9)) bad('step of the lines'); for (const c of L) { if (!c.seg.length) bad(`no line at ${c.z}`); for (const q of c.seg) if (!near(f(q[0], q[1]), c.z, 2e-3 * (s[1] - s[0])) || !near(f(q[2], q[3]), c.z, 2e-3 * (s[1] - s[0]))) { bad(`contour ${c.z} of ${F.f}`); break; } }
}

export function recheck(p, w, errs) {
  const { model: X, Tex, Cas } = runtime('partial-slopes-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const F = p.F, [a, b] = p.at, V = p.w ? 'y' : 'x';
  const texts = [p.text, p.todo, p.ans, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.mistakes || p.slips || []).map(m => m.why), ...(p.fields || []).map(f => f.label)];
  for (const t of texts) { if (BAD.test(t)) bad(`text: ${t}`); const e = Tex.check(t); if (e.length) bad(`math: ${e[0]} in ${t}`); if (POS_RE.test(t)) bad(`names an option by place: ${t}`); if (/(^|[^$\w(.,=\s])\s-\d/.test(t.replace(/\$[^$]*\$/g, ''))) bad(`hyphen for a minus: ${t}`); }
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level'); if (p.topic !== 'first-partial-derivatives') bad('topic');
  if (!(a >= F.X[0] && a <= F.X[1] && b >= F.Y[0] && b <= F.Y[1])) bad('the spot is off the ground'); landscape(X, F, bad); const f = (x, y) => X.val(F, x, y), P = slope(f, a, b, 0), R = slope(f, a, b, 1);
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
  }
  const typed = (t, ok, m) => { const g = X.check(p, { e: t }); if (g.ok !== ok || g.blank || !ok && !g.why[0]) bad(`${m || ''} ${t} graded ${g.ok}${g.blank ? ' blank' : ''} (${g.why && g.why[0]})`); return g; };
  if (p.fields) { if (!X.check(p, { e: ' ' }).blank || !X.check(p, { e: '3+' }).blank) bad('blank graded'); typed(p.key.e, true, 'key'); const q = X.field(p, 'e', p.key.e); if (!q.ok || Tex.check(`$${q.tex}$`).length) bad('preview of the key'); }
  if (p.type === 'sign') {
    const st = +/are ([\d.]+) apart/.exec(p.text)[1], at = pair(p.text); if (st !== F.step || at[0] !== a || at[1] !== b) bad('words of the map'); const h = 1e-3, E = f(a + h, b) - f(a, b), N = f(a, b + h) - f(a, b), t = p.options.find(o => o.key === p.answer).t;
    if (/Which signs/.test(p.text)) for (const o of p.options) { const m = /f_x ([<>]) 0\$ and \$f_y ([<>]) 0/.exec(o.t), ok = (m[1] === '>') === (E > 0) && (m[2] === '>') === (N > 0); if (ok !== (o.key === p.answer)) bad(`signs ${o.t}`); }
    else if (/larger in size/.test(p.text)) { if (!/f_x|f_y/.test(t) || /f_x/.test(t) !== (Math.abs(E) > Math.abs(N)) || Math.max(Math.abs(E), Math.abs(N)) < 1.5 * Math.min(Math.abs(E), Math.abs(N))) bad('steeper way'); } else { const r = { East: E, West: f(a - h, b) - f(a, b), North: N, South: f(a, b - h) - f(a, b) }; if (Object.keys(r).sort((u, v) => r[v] - r[u])[0] !== t) bad('fastest climb'); }
    for (const m of p.solution.join(' ').matchAll(/\$f_([xy])\$ is (positive|negative)\. In fact it is ([−\d.]+)\./g)) if (!near(+m[3].replace('−', '-'), m[1] === 'x' ? P : R, 0.006) || (m[2] === 'positive') !== ((m[1] === 'x' ? P : R) > 0)) bad(`worked slope ${m[0]}`);
  }
  if (p.type === 'table') {
    const r = [...p.text.matchAll(/\$f\((-?[\d.]+), (-?[\d.]+)\) = (-?[\d.]+)\$/g)].map(m => [+m[1], +m[2], +m[3]]), ask = /Estimate \$f_([xy])\((-?[\d.]+), (-?[\d.]+)\)\$/.exec(p.text); if (r.length !== 5 || ask[1] !== V || +ask[2] !== a || +ask[3] !== b) bad('readings'); r.forEach((q, i) => { if (!near(f(q[0], q[1]), q[2], 0.0051) || p.R[i].some((v, k) => v !== q[k])) bad(`reading ${q}`); });
    const k = p.w, line = r.filter(q => near(q[1 - k], [a, b][1 - k], 1e-9)).sort((u, v) => u[k] - v[k]); if (line.length !== 3) bad('three readings in a row'); const est = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => (line[j][2] - line[i][2]) / (line[j][k] - line[i][k])); for (const e of est) typed(e.toFixed(3), true, 'an estimate'); if (!near(p.val, est[2], 1e-6 * (1 + Math.abs(est[2])))) bad('value'); if (est.some(e => Math.sign(e) !== Math.sign(k ? R : P))) bad('sign of the readings'); for (const m of p.slips) typed(String(+m.v.toPrecision(8)), false, 'slip'); typed(String(-p.val), false); typed(String(p.val * 3), false);
  }
  const src = /(?:f\(x, y\)|\$z) = ([^$]*)\$/.exec(p.text), g = src && fun(src[1]);
  if (g) { for (const u of [0.2, 0.7]) { const x = F.X[0] + u * (F.X[1] - F.X[0]), y = F.Y[0] + (1 - u) * (F.Y[1] - F.Y[0]); if (!near(g(x, y), f(x, y), 1e-9 * (1 + Math.abs(f(x, y))))) bad('the drawn ground is another function'); } } else if (/compute|at|plane/.test(p.type) && p.type !== 'table') bad('no function in the words');
  if (p.type === 'compute') {
    if (!p.text.startsWith(`Find $f_${V}$`)) bad('letter'); const K = fun(Cas.toTex(Cas.parse(p.key.e, { vars: ['x', 'y'] }))), pts = [[0.5, 0.8], [1.2, 0.6], [1.7, 1.4], [0.9, 1.6]]; for (const [x, y] of pts) if (!near(K(x, y), slope(g, x, y, p.w), 1e-5 * (1 + Math.abs(K(x, y))))) bad(`key ${p.key.e}`); typed(`f_${V} = ${p.key.e}`, true); typed(`(${p.key.e})*2/2`, true); typed(`(${p.key.e})+1`, false); if (p.mistakes.length < 2) bad('few slips named');
    for (const m of p.mistakes) { const q = Cas.fn(m.expr, ['x', 'y']); if (pts.every(([x, y]) => near(q({ x, y }), K(x, y), 1e-9 * (1 + Math.abs(K(x, y)))))) bad(`the slip ${m.expr} is right`); else if (typed(m.expr, false, 'slip').why[0] !== m.why && !p.mistakes.some(o => o !== m && o.why === X.check(p, { e: m.expr }).why[0])) bad(`slip not named: ${m.expr}`); }
    for (const t of p.solution) { const m = /^\$([^$]*)\$ gives \$([^$]*)\$/.exec(t); if (!m) { bad(`worked line ${t}`); continue; } const u = fun(m[1]), v = fun(m[2]); if (!near(slope(u, 1.1, 0.7, p.w), v(1.1, 0.7), 1e-5 * (1 + Math.abs(v(1.1, 0.7))))) bad(`worked term ${t}`); }
  }
  if (p.type === 'at') { const m = /Find \$f_([xy])\((-?\d+), (-?\d+)\)\$/.exec(p.text); if (m[1] !== V || +m[2] !== a || +m[3] !== b) bad('point'); const v = slope(g, a, b, p.w, 1e-2); if (!near(v, p.val, 1e-6 * (1 + Math.abs(v)))) bad(`value ${p.val} vs ${v}`); typed(`f_${V}(${a}, ${b}) = ${p.val}`, true); typed(String(p.val + 1), !1); for (const q of p.slips) typed(String(q.v), false, 'slip'); }
  if (p.type === 'plane') { const m = pair(p.text); if (m[0] !== a || m[1] !== b) bad('point'); const K = Cas.fn(p.key.e, ['x', 'y']), k = (x, y) => K({ x, y }), z = g(a, b), u = slope(g, a, b, 0, 1e-2), v = slope(g, a, b, 1, 1e-2); for (const [x, y] of [[0, 0], [a, b], [a + 2, b - 1], [-3, 5]]) if (!near(k(x, y), z + u * (x - a) + v * (y - b), 1e-5 * (1 + Math.abs(z) + 8 * Math.abs(u) + 8 * Math.abs(v)))) bad(`plane ${p.key.e}`); typed(`z = ${p.key.e}`, true); typed(`${k(0, 0)} + (${k(1, 0) - k(0, 0)})x + (${k(0, 1) - k(0, 0)})y`, true, 'multiplied out'); typed(`${p.key.e}+1`, false); for (const q of p.mistakes) { const h = Cas.fn(q.expr, ['x', 'y']); if ([[0.3, 1.7], [2, -1], [-1.5, 0.4]].every(([x, y]) => near(h({ x, y }), k(x, y), 1e-8 * (1 + Math.abs(k(x, y)))))) continue; typed(q.expr, false, 'slip'); } }
  if (p.type === 'step') {
    const n = [...p.text.matchAll(/\$f(_[xy])?\((-?[\d.]+), (-?[\d.]+)\)(?: = (-?[\d.]+))?\$/g)], z = +n[0][4], u = +n[1][4], v = +n[2][4], to = /change/.test(p.text) ? pair(/way to \$(.*?)\$/.exec(p.text)[1]) : [+n[3][2], +n[3][3]]; if (n[1][1] !== '_x' || n[2][1] !== '_y') bad('words'); const d = u * (to[0] - a) + v * (to[1] - b), want = /change/.test(p.text) ? d : z + d; if (!near(want, p.val, 1e-9 * (1 + Math.abs(want))) || !near(f(to[0], to[1]), z + d, 1e-9 * (1 + z))) bad(`step ${p.val} vs ${want}`); typed(want.toFixed(2), true); for (const q of p.slips) typed(String(+q.v.toFixed(6)), false, 'slip'); if (p.to[0] !== to[0] || p.to[1] !== to[1]) bad('target drawn');
  }
  if (p.type === 'meaning') {
    const c = X.CTX[p.ctx], m = /What does \$(\w)_(\w)\((\d+), (\d+)\) = (-?[\d.]+)\$ mean/.exec(p.text), A = c.a, B = c.b, k = m[2] === A.v ? 0 : m[2] === B.v ? 1 : -1, me = k ? B : A, ot = k ? A : B, held = +m[k ? 3 : 4], g0 = +m[5]; if (k !== p.w || m[1] !== c.f || A.v === B.v || new Set([A.v, B.v, c.f]).size !== 3) bad('letters'); const ok = p.options.find(o => o.key === 'ok').t;
    if (!ok.startsWith(`At ${ot.at(held)}, `) || !ok.includes(g0 > 0 ? 'goes up' : 'goes down') || !ok.includes(`${Math.abs(g0)} ${c.u} for one more ${me.per}.`) || ok.includes(me.at(+m[k ? 4 : 3]))) bad(`meaning: ${ok}`); if (!near(k ? R : P, g0, 1e-6)) bad('drawn slope'); if (c.a.s && !k && Math.sign(g0) !== c.a.s || c.b.s && k && Math.sign(g0) !== c.b.s) bad('sign of the story');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('partial-slopes-lab'); if (!X) return ['no model'];
  if (data.slug !== 'partial-slopes-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const x = (data.contexts || []).find(z => z.types.includes(t.value)); if (!x) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(x.topic, map)) errs.push(`${x.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) recheck(X.generate(M.rng(seedOf(i)), t.value), `${t.value} ${seedOf(i)}`, errs); }
  return errs.slice(0, 40);
}
