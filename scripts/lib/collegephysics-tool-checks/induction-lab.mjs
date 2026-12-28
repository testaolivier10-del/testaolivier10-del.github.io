/* Validator for collegephysics/data/tools/induction-lab.json (Induction Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type. The direction of every current is found again
   here with cross products in 3D, never with the tool's flux: where something moves, the emf is the sum of (v x B) . dl around
   the loop; where a field changes, the current must make (Biot-Savart, dl x r) a field against the change. Pushes are I dl x B. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
export const arr = x => JSON.parse(JSON.stringify(x));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k), add = (a, b) => a.map((x, i) => x + b[i]), len = a => Math.hypot(...a), MU = 4e-7 * Math.PI;

/* Pieces of the loop in meters: { p, dl, v }, in the order that is counterclockwise as you see it, and `eye`, the way to you.
   Ring: x to the right, y up; you look from the right, so eye = +x. Face: eye = +z. */
export function pieces(st, n = 720) {
  const out = []; if (st.view === 'ring') { const a = 0.05, x = (st.rx - st.mx) / 100, eye = [1, 0, 0], v = [(st.vr - st.vm) / 100, 0, 0]; // in the magnet's frame
    for (let i = 0; i < n; i++) { const f = 2 * Math.PI * (i + 0.5) / n, p = [x, a * Math.cos(f), a * Math.sin(f)], t = cross(eye, [0, Math.cos(f), Math.sin(f)]); out.push({ p, dl: mul(t, a * 2 * Math.PI / n), v }); } return { eye, list: out, mid: [x, 0, 0] }; }
  const L = st.loop, X = L.w / 2, Y = L.h / 2; let c = L.shape === 'circle' ? Array.from({ length: 96 }, (_, i) => [L.cx + X * Math.cos(i * Math.PI / 48), L.cy + Y * Math.sin(i * Math.PI / 48)]) : L.shape === 'tri' ? [[L.cx - X, L.cy - Y], [L.cx + X, L.cy], [L.cx - X, L.cy + Y]] : [[L.cx - X, L.cy - Y], [L.cx + X, L.cy - Y], [L.cx + X, L.cy + Y], [L.cx - X, L.cy + Y]];
  const m = Math.ceil((n > 400 ? 960 : n) / c.length); c.forEach((a, i) => { const b = c[(i + 1) % c.length]; for (let j = 0; j < m; j++) { const x = a[0] + (b[0] - a[0]) * (j + 0.5) / m, y = a[1] + (b[1] - a[1]) * (j + 0.5) / m, g = (st.gw || 0) * (x - (L.cx - X)) / L.w; out.push({ p: [x / 100, y / 100, 0], dl: [(b[0] - a[0]) / m / 100, (b[1] - a[1]) / m / 100, 0], v: [(st.v[0] + g) / 100, st.v[1] / 100, 0] }); } });
  return { eye: [0, 0, 1], list: out, mid: [L.cx / 100, L.cy / 100, 0] };
}
/* the field there, tesla, as a vector. The magnet: two poles, each spreading 0.64 mWb evenly. A wire: mu0 I x r / 2 pi r^2. */
export function Bat(st, p) {
  if (st.view === 'ring') { let B = [0, 0, 0]; for (const s of [1, -1]) { const r = sub(p, [s * 0.05, 0, 0]), R = len(r); B = add(B, mul(r, s * st.pole * 6.4e-4 / (4 * Math.PI * R ** 3))); } return B; }
  const f = st.field, x = p[0] * 100, y = p[1] * 100; if (f.kind === 'wide') return [0, 0, f.B]; if (f.kind === 'box') return [0, 0, x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1 ? f.B : 0];
  if (f.kind === 'wire') { const h = f.dir === 'h', I = h ? [f.I, 0, 0] : [0, f.I, 0], r = h ? [0, p[1] - f.pos / 100, 0] : [p[0] - f.pos / 100, 0, 0]; return mul(cross(I, r), MU / (2 * Math.PI * len(r) ** 2)); }
  let B = [0, 0, 0]; const n = 360; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, q = [f.R / 100 * Math.cos(a), f.R / 100 * Math.sin(a), 0], dl = [-Math.sin(a) * f.R / 100 * 2 * Math.PI / n, Math.cos(a) * f.R / 100 * 2 * Math.PI / n, 0], r = sub(p, q); B = add(B, mul(cross(dl, r), 1e-7 * f.I / len(r) ** 3)); } return B;
}
const still = e => !e.v.some(Boolean);
export const emfOf = st => { const q = pieces(st); return q.list.reduce((s, e) => still(e) ? s : s + dot(cross(e.v, Bat(st, e.p)), e.dl), 0); }; // + drives a counterclockwise current
export const own = (st, s) => { const q = pieces(st, 180); return dot(q.list.reduce((B, e) => { const r = sub(q.mid, e.p); return add(B, mul(cross(mul(e.dl, s), r), 1e-7 / len(r) ** 3)); }, [0, 0, 0]), q.eye); }; // the loop's own field at its middle, toward you
export function truth(st) { // the sign of the current, by cross products
  if (st.view === 'face' && st.k) { const dB = st.k * Bat(st, pieces(st, 8).mid.map((v, i) => i < 2 && st.field.kind === 'box' ? Math.max(i ? st.field.y0 / 100 + 1e-4 : st.field.x0 / 100 + 1e-4, Math.min(i ? st.field.y1 / 100 - 1e-4 : st.field.x1 / 100 - 1e-4, v)) : v))[2]; for (const s of [1, -1]) if (own(st, s) * dB < 0) return s; }
  const e = emfOf(st), q = pieces(st), top = q.list.reduce((s, z) => still(z) ? s : s + Math.abs(dot(cross(z.v, Bat(st, z.p)), z.dl)), 0); return Math.abs(e) < 2e-3 * top || !top ? 0 : Math.sign(e);
}
export const pushOf = (st, I) => pieces(st).list.reduce((F, e) => add(F, cross(mul(e.dl, I), Bat(st, e.p))), [0, 0, 0]);
const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) + 1e-12;

export function recheck(p, w, errs) {
  const { model: X } = runtime('induction-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const st = p.st;
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || '']), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) { if (new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.length < 3) bad('options'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad(`${o.t} graded ${g.ok}`); if (!g.ok && !(g.why[0] || '').length) bad(`no reason for ${o.t}`); } if (!X.check(p, null).blank) bad('blank graded'); }
  const played = s => { const a = truth(s); for (const t of [0.01, 0.5, 1]) { const q = X.at(s, t * X.T0); if (truth(q) !== a || X.sense(q) !== a) bad(`the current changes while it plays (${t})`); if (a && own(q, a) * (X.flux(X.at(s, t * X.T0 + 0.01)) - X.flux(X.at(s, t * X.T0 - 0.01))) >= 0) bad('its own field helps the change'); } return a; };
  if (/ring|loop|wire/.test(p.type)) { const a = played(st); if (String(a) !== p.answer) bad(`answer ${p.answer}, cross product ${a}`); const word = { 1: 'counterclockwise', '-1': ' clockwise', 0: 'no current' }[a]; if (!p.solution.join(' ').includes(word)) bad('the solution names another direction');
    if (a) { const dir = own(st, a) > 0, side = st.view === 'ring' ? (dir ? 'point right' : 'point left') : dir ? 'point out of the page' : 'point into the page'; if (!p.solution[2].includes(side)) bad(`own field: ${p.solution[2]}`); const thumb = st.view === 'ring' ? (dir ? 'to the right' : 'to the left') : dir ? 'toward you' : 'away from you'; if (!p.solution[3].includes(thumb)) bad('thumb'); }
    const q = pieces(st, 8), at = st.view === 'ring' ? q.mid : q.mid, ext = st.view === 'ring' ? X.flux(st) : Bat(st, st.field.kind === 'box' ? [Math.max(st.field.x0, Math.min(st.field.x1, st.loop.cx)) / 100 * 0.99, Math.max(st.field.y0, Math.min(st.field.y1, st.loop.cy)) / 100 * 0.99, 0] : at)[2], says = st.view === 'ring' ? (ext > 0 ? 'points right' : 'points left') : ext > 0 ? 'out of the page' : 'into the page'; if (!p.solution[0].replace(/points out of the page where/, 'out of the page where').includes(says) && p.kind.indexOf('coil')) bad(`the field: ${p.solution[0]}`);
  } else if (p.type === 'back') { for (const o of p.options) { const a = played(o.st); if ((a === p.shown) !== (o.key === p.answer)) bad(`${o.t}: ${a}, shown ${p.shown}`); if (o.why && /same, and/.test(o.why) !== !a) bad(`reason for ${o.t}`); } if (truth(p.after) !== p.shown) bad('the picture played after'); }
  else if (p.type === 'force') { const a = played(st), F = pushOf(st, a), f = F[p.ax], big = Math.max(...pieces(st).list.map(e => len(Bat(st, e.p)))) * 0.05, key = !a || Math.abs(f) < 1e-2 * big ? 'none' : p.ax ? (f > 0 ? 'up' : 'down') : f > 0 ? 'right' : 'left'; if (key !== p.answer) bad(`push ${p.answer}, solved ${key} ${f}`); if (Math.abs(F[1 - p.ax]) > 0.02 * Math.max(big, Math.abs(f))) bad(`a push sideways ${F}`); if (a && (st.v[0] || st.v[1]) && dot(F, [st.v[0], st.v[1], 0]) >= 0) bad('the push helps the motion'); }
  else if (p.type === 'graph') { const m = [0, 1, 2, 3].map(j => (st.y[j + 1] - st.y[j]) / (st.t[j + 1] - st.t[j])), b = m.map(Math.abs), k = +p.answer[1] - 1; const ok = p.ask === 'max' ? b.every((x, j) => j === k || x < b[k]) : p.ask === 'min' ? b.every((x, j) => j === k || x > b[k]) : p.ask === 'zero' ? m.every((x, j) => (x === 0) === (j === k)) : m.every((x, j) => j === k || j === p.ref - 1 || Math.sign(x) !== Math.sign(m[p.ref - 1])) && Math.sign(m[k]) === Math.sign(m[p.ref - 1]) && m[k]; if (!ok) bad(`graph ${JSON.stringify(st)} ${p.ask} ${p.answer}`); }
  else if (p.type === 'emf') { const d = p.d, A = d.w / 100 * d.h / 100, E = p.kind === 'mot' ? d.B * d.h / 100 * d.v : d.N * Math.abs(d.B2 - d.B) * A / d.t, want = p.ask === 'cur' ? E / d.R : p.ask === 'v' ? d.v : p.ask === 't' ? d.t : p.ask === 'N' ? d.N : E; if (!near(p.key, want, 6e-3)) bad(`key ${p.key}, solved ${want}`); if (!near(E, d.E, 1e-9)) bad('emf');
    if (p.kind === 'mot') { const s = { ...st, field: { ...st.field, B: d.B }, v: [d.v * 100, 0], loop: { ...st.loop, cx: st.field.x0 } }; if (!near(Math.abs(emfOf(s)), E, 2e-3)) bad(`v x B gives ${emfOf(s)}, BLv ${E}`); }
    for (const [v, ok] of [[p.key, true], [+p.key.toPrecision(3), true], [p.key * 1.08, false], [p.key * 7.3, false], [0, false]]) { const g = X.check(p, String(v)); if (g.ok !== ok) bad(`${v} graded ${g.ok}, key ${p.key}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (p.num.unit === 'V' && !X.check(p, `${(p.key * 1000).toPrecision(3)} mV`).ok) bad('millivolts are not read'); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text graded'); for (const s of p.num.cell.mistakes) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad('a slip is graded right'); } }
  else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('induction-lab'); if (!X) return ['no model'];
  if (data.slug !== 'induction-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
