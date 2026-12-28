/* Validator for collegephysics/data/tools/heat-engine-lab.json (Heat Engine Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type. Work, heat and energy are found again here in SI
   units from the process itself (its defining rule, PV = nRT, 4,000 small steps), never with the tool's closed forms. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, R = 8.314462618, NMOL = 1 / R; // nR = 1 J/K
export const arr = x => JSON.parse(JSON.stringify(x));
/* One leg in small steps: the next pressure follows from the rule of the process and the work done so far. */
export function walk(l, N = 4000) {
  let V = l.a[0] / 1000, P = l.a[1] * 1000, T = P * V / (NMOL * R), W = 0, Q = 0, U = 0; const V2 = l.b[0] / 1000, P2 = l.b[1] * 1000, dV = (V2 - V) / N, P1 = P;
  for (let i = 1; i <= N; i++) { let p; if (l.k === 'P') p = P; else if (l.k === 'V' || l.k === 'L') p = P1 + (P2 - P1) * i / N; else if (l.k === 'T') p = NMOL * R * T / (V + dV); else { let g = P; for (let j = 0; j < 4; j++) { const w = (P + g) / 2 * dV, t = T - w / (1.5 * NMOL * R); g = NMOL * R * t / (V + dV); } p = g; } // no heat: the gas pays for its work
    const w = (P + p) / 2 * dV; V += dV; P = p; const t = P * V / (NMOL * R), u = 1.5 * NMOL * R * (t - T); W += w; U += u; Q += u + w; T = t; }
  return { W, U, Q, end: [V * 1000, P / 1000] };
}
const add = L => L.map(l => walk(l, 1500)).reduce((a, b) => ({ W: a.W + b.W, U: a.U + b.U, Q: a.Q + b.Q }), { W: 0, U: 0, Q: 0 });
const near = (a, b, rel = 2e-3, abs = 0.3) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) + abs, sum = a => a.reduce((x, y) => x + y, 0);
const joined = (L, closed) => L.every((l, i) => { const n = L[i + 1] || (closed ? L[0] : null); return !n || (near(l.b[0], n.a[0], 1e-9, 1e-9) && near(l.b[1], n.a[1], 1e-9, 1e-9)); });

export function recheck(p, w, errs) {
  const { model: X } = runtime('heat-engine-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const L = p.legs;
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || '']), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  for (const l of [...(L || []), ...(p.other || []), ...(p.fan || [])]) { for (const s of [l.a, l.b]) if (!(s[0] >= 0.5 && s[0] <= 4.95 && s[1] >= 10 && s[1] <= 400)) bad(`off the graph ${s}`); if (l.k === 'P' && l.a[1] !== l.b[1] || l.k === 'V' && l.a[0] !== l.b[0]) bad('a line does not fit its name'); const e = walk(l, 800).end; if (!near(e[1], l.b[1], 2e-3, 0.05)) bad(`${l.k} ends at ${e[1]}, drawn ${l.b[1]}`); }
  if (L && !joined(L, p.type === 'loop')) bad('a gap in the path');
  if (p.options) { if (new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.length < 3) bad('options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad(`${o.t} graded ${g.ok}`); if (!g.ok && !(g.why[0] || '').length) bad(`no reason for ${o.t}`); } if (!X.check(p, null).blank) bad('blank graded'); }
  let want = null; const t = p.type;
  if (t === 'work') want = add(L).W; else if (t === 'loop') { const a = add(L); want = p.ask === 'W' ? a.W : a.Q; if (Math.abs(a.U) > 0.3) bad('the loop does not close'); if (!p.solution.at(-1).includes(want > 0 ? ' clockwise' : 'counterclockwise')) bad('direction'); let s = 0; for (const l of L) s += (l.b[0] - l.a[0]) * (l.b[1] + l.a[1]); if ((s > 0) !== (want > 0)) bad('orientation'); }
  else if (t === 'compare') { const a = add(L), b = add(p.other), d = k => Math.abs(Math.abs(a[k]) - Math.abs(b[k])) < 0.5 ? 'same' : Math.abs(a[k]) > Math.abs(b[k]) ? 'p1' : 'p2'; if (!near(L[0].a[0], p.other[0].a[0], 1e-9, 1e-9) || !near(L.at(-1).b[1], p.other.at(-1).b[1], 1e-9, 1e-9)) bad('different ends'); if (p.ask === 'Q' && (a.Q <= 0 || b.Q <= 0)) bad(`heat not taken in ${a.Q} ${b.Q}`); if (d(p.ask) !== p.answer) bad(`answer ${p.answer}, solved ${d(p.ask)}`); if (Math.abs(a.U - b.U) > 0.5) bad('U depends on the path'); }
  else if (t === 'signs') { const a = walk(L[0]), z = v => Math.abs(v) < 0.4 ? '0' : v > 0 ? '+' : '-'; for (const k of ['Q', 'U', 'W']) if (z(a[k]) !== p.key[k]) bad(`${k} ${p.key[k]}, solved ${a[k]}`); if (!X.check(p, p.key).ok) bad('the key is not accepted'); for (const k of ['Q', 'U', 'W']) for (const s of ['+', '0', '-']) { const g = X.check(p, { ...p.key, [k]: s }); if (g.ok !== (s === p.key[k]) || (!g.ok && !g.why[0])) bad('sign grading'); } if (!X.check(p, { W: '+' }).blank) bad('blank graded'); const x = p.text.toLowerCase(); if (/expands|lifts|warms|pushes a (piston|loose)|pushes a/.test(x) && !/you/.test(x) && p.key.W !== '+') bad(`story ${p.text}`); if (/squeezed|sinks|balloon cools|slam|push the plunger|moves in/.test(x) && p.key.W !== '-') bad(`story ${p.text}`); }
  else if (t === 'line') { const l = p.fan[+p.answer[1] - 1]; if (l.k !== p.kind || new Set(p.fan.map(z => z.k)).size !== 4) bad('the line'); const x = p.text, k = /insulated|no heat/i.test(x) ? 'S' : /tank|locked/.test(x) ? 'V' : /water bath|temperature/.test(x) ? 'T' : 'P'; if (k !== p.kind) bad(`story ${p.text} is ${k}, keyed ${p.kind}`); const out = l.b[0] > l.a[0]; if (k !== 'V' && out !== !/squeezed|cools|slam|push the plunger|moves in/.test(x)) bad(`direction of ${p.text}`); if (k === 'V' && (l.b[1] > l.a[1]) !== /heated/.test(x)) bad('tank'); }
  else if (t === 'first') { const { Q, U, W } = p.bars; if (Math.abs(Q - W - U) > 1e-9) bad('the books do not balance'); want = p.bars[p.ask]; const n = [...p.text.replace(/\u00a0/g, ' ').matchAll(/([\d.]+) (J|kPa|L)/g)].map(m => +m[1]); if (p.kind === 'three') { const o = ['Q', 'U', 'W'].filter(k => k !== p.ask).map(k => Math.abs(p.bars[k])).sort(); if (JSON.stringify(n.sort()) !== JSON.stringify(o)) bad(`text ${n}, bars ${o}`); } if (p.kind === 'P' && !near(Math.abs(W), n[1] * n[2])) bad('P dV'); if (/gives off/.test(p.text) && Q >= 0 || /goes into/.test(p.text) && Q <= 0 || /does \d/.test(p.text) && W <= 0 || /done on it/.test(p.text) && W >= 0 || /grows by/.test(p.text) && U <= 0 || /drops by/.test(p.text) && U >= 0) bad(`words and signs: ${p.text}`); }
  else if (t === 'table') { if (Math.abs(sum(p.q) - sum(p.w)) > 1e-9) bad('net heat is not net work'); want = p.col === 'Q' ? sum(p.w) - sum(p.q.filter((_, i) => i !== p.at)) : sum(p.q) - sum(p.w.filter((_, i) => i !== p.at)); }
  else if (t === 'engine') { const { H, W, C } = p.flow, n = [...p.text.replace(/\u00a0/g, ' ').matchAll(/([\d.]+) ?(J|%|°C)/g)].map(m => +m[1]); if (!near(H, W + C, 1e-6, 1e-6)) bad('heat in is not work and waste'); const a = n[0], b = n[1]; want = { eW: () => 100 * b / a, eC: () => 100 * (a - b) / a, cold: () => a - b, hot: () => b / (a / 100), W: () => b / (1 - a / 100) - b, max: () => 100 * (1 - (b + 273) / (a + 273)), best: () => n[2] * (1 - (b + 273) / (a + 273)) }[p.kind](); if (p.T && !near(1 - p.T[1] / p.T[0], W / H, 1e-6, 1e-6)) bad('limit'); }
  else bad('unknown type');
  if (want != null) {
    if (!near(p.key, want)) bad(`key ${p.key}, solved ${want}`); const s = String(p.key); for (const [v, ok] of [[s, true], [`${Math.round(p.key)} ${p.num.unit}`, Math.abs(p.key) > 40 || p.num.unit === '%' ? true : null], [String(p.key * 1.09 + Math.sign(p.key)), false], [String(-p.key), false], [String(p.key * 6.7), false]]) { const g = X.check(p, v); if (ok != null && g.ok !== ok) bad(`${v} graded ${g.ok}, key ${p.key}`); if (!g.ok && !g.why[0]) bad('no reason'); }
    if (p.num.unit === 'J' && !X.check(p, `${p.key / 1000} kJ`).ok) bad('kilojoules are not read'); if (p.num.unit === '%' && !X.check(p, String(p.key / 100)).ok) bad('a share is not read'); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text graded'); for (const m of p.num.cell.mistakes) { const g = X.check(p, String(m.value)); if (g.ok || !g.why[0]) bad('a slip is graded right'); }
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('heat-engine-lab'); if (!X) return ['no model'];
  if (data.slug !== 'heat-engine-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
