/* Validator for collegephysics/data/tools/circuit-lab.json (Circuit Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by a separate solver:
   posts joined by wire are merged first, and the junction rule is then solved in exact fractions (BigInt), never with the
   tool's own numbers. rules(st, s) tests a solution against Kirchhoff's two rules and energy. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
export const arr = x => JSON.parse(JSON.stringify(x));
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
class Q { constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); } sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); } div(o) { return new Q(this.n * o.d, this.d * o.n); } num() { return Number(this.n) / Number(this.d); } }
const q = x => new Q(BigInt(Math.round(x * 10)), 10n), Z = new Q(0n);
/* posts: h<i><j> joins (i, j) and (i + 1, j); v<i><j> joins (i, j) and (i, j + 1); battery + at (0, 1), - at (0, 2). */
export const ends = e => { const i = +e[1], j = +e[2], n = 4 * j + i; return [n, e[0] === 'h' ? n + 1 : n + 4]; };
export const ohms = p => p.k === 'bulb' ? 10 : p.k === 'res' ? p.R : 0;
const passes = p => !(p.k === 'switch' && p.open) && !(p.k === 'bulb' && p.out);
/* -> { state, I, i: { load edge: signed amps } } */
export function exact(st) {
  const f = Array.from({ length: 12 }, (_, i) => i), find = x => f[x] === x ? x : (f[x] = find(f[x]));
  const live = Object.entries(st.parts).filter(([, p]) => passes(p)); for (const [e, p] of live) if (!ohms(p)) { const [a, b] = ends(e); f[find(a)] = find(b); }
  const P = find(4), N = find(8); if (P === N) return { state: 'short', I: 0, i: {} };
  const L = live.filter(([, p]) => ohms(p)).map(([e, p]) => { const [a, b] = ends(e); return { e, a: find(a), b: find(b), G: new Q(1n, BigInt(p.R || 10)) }; });
  const seen = new Set([P]); for (let go = true; go;) { go = false; for (const x of L) if (seen.has(x.a) !== seen.has(x.b)) { seen.add(x.a); seen.add(x.b); go = true; } }
  if (!seen.has(N)) return { state: 'open', I: 0, i: Object.fromEntries(L.map(x => [x.e, 0])) };
  const free = [...seen].filter(n => n !== P && n !== N), at = new Map(free.map((n, i) => [n, i])), A = free.map(() => Array(free.length + 1).fill(Z));
  for (const x of L) for (const [n, m] of [[x.a, x.b], [x.b, x.a]]) if (n !== m && at.has(n)) { const r = A[at.get(n)]; r[at.get(n)] = r[at.get(n)].add(x.G); if (m === P) r[free.length] = r[free.length].add(x.G.mul(q(st.V))); else if (m !== N) r[at.get(m)] = r[at.get(m)].sub(x.G); }
  const k = free.length; for (let c = 0; c < k; c++) { const p = A.findIndex((r, i) => i >= c && r[c].n !== 0n); [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < k; r++) if (r !== c && A[r][c].n !== 0n) { const m = A[r][c].div(A[c][c]); for (let j = c; j <= k; j++) A[r][j] = A[r][j].sub(m.mul(A[c][j])); } }
  const v = n => n === P ? q(st.V) : n === N ? Z : at.has(n) ? A[at.get(n)][k].div(A[at.get(n)][at.get(n)]) : Z, i = {}; let I = Z;
  for (const x of L) { const y = seen.has(x.a) ? v(x.a).sub(v(x.b)).mul(x.G) : Z; i[x.e] = y.num(); if (x.a === P) I = I.add(y); if (x.b === P) I = I.sub(y); }
  return { state: 'ok', I: I.num(), i };
}
const near = (a, b, t = 0.002) => Math.abs(a - b) <= t;
/* Kirchhoff's rules and energy for the tool's own solution. */
export function rules(st, s) {
  const out = [], sum = Array(12).fill(0); if (s.state !== 'ok') { if (s.I !== 0 || Object.values(s.i).some(x => x)) out.push('current without a path'); return out; }
  sum[4] += s.I; sum[8] -= s.I; let W = 0; for (const [e, y] of Object.entries(s.i)) { const [a, b] = ends(e); sum[a] -= y; sum[b] += y; if (y) { const R = ohms(st.parts[e]); W += y * y * R; if (!near(s.v[a] - s.v[b], y * R, 0.002)) out.push(`Ohm's law at ${e}`); } }
  sum.forEach((x, n) => { if (!near(x, 0, 0.0015)) out.push(`junction rule at post ${n}: ${x}`); }); if (!near(W, st.V * s.I, 0.002 * st.V * s.I + 1e-6)) out.push(`energy: ${W} vs ${st.V * s.I}`); return out;
}
const amp = (x, e) => Math.abs(e === 'v01' ? x.I : x.i[e]);
/* the current in any edge of a ladder, wire too: cut the edge open and put a 10 in it would change it, so follow the branches */
function through(st, x, e) { const col = +e[1]; if (e === 'v01') return x.I; if (e[0] === 'v') { const l = ['v' + col + 0, 'v' + col + 1].find(k => ohms(st.parts[k])); return Math.abs(x.i[l]); } return st.rungs.filter(c => c > col).reduce((a, c) => a + through(st, x, 'v' + c + 0), 0); }

export function recheck(p, w, errs) {
  const { model: X } = runtime('circuit-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const x = exact(p.st);
  if (p.options) { if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, null).blank) bad('blank graded'); }
  if (p.num) {
    const u = p.num.unit; for (const [v, want] of [[p.key, true], [p.key * 1.12 + 0.02, false], [p.key * 5, false], [0, false]]) { const g = X.check(p, String(v)); if (g.ok !== want) bad(`${v} graded ${g.ok}, key ${p.key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); }
    if (!X.check(p, `${p.key} ${u}`).ok || !X.check(p, u === 'Ω' ? `${p.key} ohms` : `${p.key * 1000} m${u}`).ok) bad('a unit is not read'); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text graded');
    for (const s of p.num.cell.mistakes) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad('a slip is graded right'); }
  }
  if (p.type === 'rank') {
    if (x.state !== 'ok') bad('no current'); const B = X.bulbs(p.st).map(e => x.i[e] ** 2), txt = p.answer.split(' '), n = txt.filter((_, i) => i % 2 === 0).map(Number); if (new Set(n).size !== B.length || n.length !== B.length) bad('not every bulb ranked');
    for (let i = 1; i < n.length; i++) { const a = B[n[i - 1] - 1], b = B[n[i] - 1], sign = txt[2 * i - 1]; if (sign === '=' ? !near(a, b, 1e-9) : !(a > b * 1.2)) bad(`${p.answer}: ${a} ${b}`); }
  } else if (p.type === 'change') {
    const y = exact(p.after), a = amp(x, p.mark), b = amp(y, p.mark) || 0, key = b < 1e-3 ? 'zero' : near(a, b, 1e-6) ? 'same' : b > a ? 'up' : 'down'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${a} to ${b})`); if (key !== 'same' && Math.abs(b - a) < 0.09 * Math.max(a, b)) bad('too close to see'); if (y.state === 'short') bad('a short');
  } else if (p.type === 'junction') {
    if (!near(p.key, through(p.st, x, p.mark), 0.016)) bad(`key ${p.key}, solved ${through(p.st, x, p.mark)}`); for (const e in p.given) if (!near(p.given[e], through(p.st, x, e), 0.011)) bad(`reading at ${e}`); if (p.mark in p.given) bad('the answer is shown'); if (!Object.keys(p.given).length) bad('no reading');
  } else if (p.type === 'loop') {
    const d = e => e === 'v01' ? p.st.V : Math.abs(x.i[e]) * ohms(p.st.parts[e]); if (!near(p.key, d(p.mark), 0.16)) bad(`key ${p.key}, solved ${d(p.mark)}`); for (const e in p.given) if (!near(p.given[e], d(e), 0.051)) bad(`reading at ${e}`);
    const on = p.path.map(s => s.e).filter(e => ohms(p.st.parts[e])), rest = on.filter(e => e !== p.mark); if (rest.some(e => !(e in p.given))) bad('the path cannot be finished'); const S = rest.reduce((a, e) => a + p.given[e], 0); if (!near(p.mark === 'v01' ? S : p.st.V - S, p.key, 0.001)) bad('the readings do not add up'); if (p.mark in p.given) bad('the answer is shown');
  } else if (p.type === 'solve') {
    const I = amp(x, p.mark || 'v01'), want = { Req: p.st.V / x.I, I: x.I, part: I, volt: p.mark && I * ohms(p.st.parts[p.mark] || {}) }[p.ask]; if (!near(p.key, want, 1e-3 * want)) bad(`key ${p.key}, solved ${want}`); if (!near(arr(X.steps(p.st)).R, p.st.V / x.I, 1e-9 * 100)) bad('the worked steps end elsewhere');
  } else if (p.type === 'build') {
    const y = exact(p.way), g = X.check(p, p.way); if (!near(y.I, p.target, 0.0051) || !g.ok) bad(`the shown answer misses: ${y.I}`); if (X.check(p, p.st).ok) bad('already solved'); if (X.bulbs(p.way).length !== p.n) bad('bulb count');
    const c = arr(p.way), b = X.bulbs(p.way)[0]; c.parts[b] = { k: 'wire' }; if (X.check(p, c).ok) bad('one bulb too few passes'); const sh = arr(p.way); for (const e in sh.parts) sh.parts[e] = { k: 'wire' }; if (p.fix) sh.parts[p.fix] = arr(p.way.parts[p.fix]); if (X.check(p, sh).ok) bad('wires pass');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('circuit-lab'); if (!X) return ['no model'];
  if (data.slug !== 'circuit-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
