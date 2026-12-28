/* Validator for collegephysics/data/tools/electric-field-lab.json (Electric Field Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from Coulomb's law in SI
   units: the force on a small positive test charge, divided by that charge, never with the tool's own field. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
export const arr = x => JSON.parse(JSON.stringify(x));
const EPS0 = 8.8541878128e-12;
/* N/C at (x, y) cm, from the force on a test charge of 1 fC. */
export function coulomb(balls, x, y) {
  const q0 = 1e-15; let Fx = 0, Fy = 0;
  for (const b of balls) { const rx = (x - b.x) / 100, ry = (y - b.y) / 100, F = b.q * 1e-9 * q0 / (4 * Math.PI * EPS0 * (rx * rx + ry * ry)), t = Math.atan2(ry, rx); Fx += F * Math.cos(t); Fy += F * Math.sin(t); }
  return { x: Fx / q0, y: Fy / q0, E: Math.hypot(Fx, Fy) / q0 };
}
export const volts = (balls, x, y) => balls.reduce((a, b) => a + b.q * 1e-9 / (4 * Math.PI * EPS0 * Math.hypot(x - b.x, y - b.y) / 100), 0);
const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) + 1e-12;
const turn = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

export function recheck(p, w, errs) {
  const { model: X } = runtime('electric-field-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const st = p.st, B = st.balls, f = B.length ? coulomb(B, st.p.x, st.p.y) : st.uni;
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(s => s.why), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  for (const s of [st, p.after].filter(Boolean)) { for (const b of s.balls) if (Math.abs(b.x) > 6.6 || Math.abs(b.y) > 4.5) bad(`a ball off the dish ${b.x} ${b.y}`); s.balls.forEach((b, i) => { if (Math.hypot(b.x - s.p.x, b.y - s.p.y) < 1.15 && p.type !== 'zero') bad('the point is in a ball'); s.balls.slice(i + 1).forEach(c => { if (Math.hypot(b.x - c.x, b.y - c.y) < 1.6) bad('balls touch'); }); }); }
  const numeric = (key, wrap = v => v) => {
    for (const [v, want] of [[key, true], [+key.toPrecision(3), true], [+key.toPrecision(2), Math.abs(+key.toPrecision(2) / key - 1) < 0.024 ? true : null], [key * 1.08, false], [key * 7, false], [0, false]]) { const g = X.check(p, wrap(String(v))); if (want !== null && g.ok !== want) bad(`${v} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); }
    if (!X.check(p, wrap(key.toExponential(2).replace('e', ' x 10^').replace('+', ''))).ok) bad('powers of ten are not read'); if (!X.check(p, wrap('')).blank || !X.check(p, wrap('abc')).blank) bad('blank or text graded');
    for (const s of p.num.cell.mistakes) { const g = X.check(p, wrap(String(s.value))); if (g.ok || !g.why[0]) bad('a slip is graded right'); }
  };
  if (p.type === 'arrow') {
    const a = Math.atan2(f.y, f.x) * 180 / Math.PI; if (turn(a, p.key) > 0.01) bad(`key ${p.key}, solved ${a}`); for (const [d, want] of [[0, true], [14, true], [-14, true], [17, false], [-17, false], [180, false]]) { const g = X.check(p, a + d); if (g.ok !== want) bad(`${d} degrees off graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } for (const s of p.slips) { const g = X.check(p, s.a); if (g.ok || !g.why[0]) bad('a slip is graded right'); } if (!X.check(p, null).blank) bad('blank graded');
  } else if (p.type === 'zero') {
    const z = coulomb(B, p.x, 0), m = Math.max(...B.map(b => coulomb([b], p.x, 0).E)); if (z.E > 1e-6 * m) bad(`not zero at ${p.x}`); let n = 0; for (let x = -7; x <= 7; x += 0.01) { if (B.some(b => Math.abs(x - b.x) < 0.8)) continue; const e = coulomb(B, x, 0), g = X.check(p, x), k = Math.abs(x - p.x); if (Math.abs(k - 0.35) > 0.011 && g.ok !== (k < 0.35)) bad(`${x} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); const e2 = coulomb(B, x + 0.01, 0); if (e.x * e2.x < 0) n++; } if (n !== 1) bad(`${n} zero spots`);
    // the advice always leads toward the spot
    const s = B[p.small - 1]; for (const x of [p.x - 0.6, p.x + 0.6]) { const g = X.check(p, x), m2 = /Move (closer to|farther from)/.exec(g.why[0] || ''); if (m2 && (m2[1] === 'closer to') !== (Math.abs(p.x - s.x) < Math.abs(x - s.x))) bad('the advice leads away'); }
  } else if (p.type === 'change') {
    const g0 = coulomb(p.after.balls, p.after.p.x, p.after.p.y), rel = g0.E / f.E; if (!near(p.E, f.E, 6e-3)) bad('the field before'); if (Math.abs(rel - p.factor) > 1e-6) bad(`factor ${p.factor}, solved ${rel}`); if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four options'); for (const o of p.options) { const g = X.check(p, o.key), want = Math.abs(o.f - rel) < 1e-6; if (g.ok !== want) bad(`${o.t} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'single') { if (p.ask === 'E') { if (!near(p.key, f.E)) bad(`key ${p.key}, solved ${f.E}`); numeric(f.E); } else { if (!near(p.key, Math.abs(B[0].q))) bad('charge'); numeric(p.key); } if (!near(Math.hypot(B[0].x - st.p.x, B[0].y - st.p.y), p.r)) bad('the distance in the text'); }
  else if (p.type === 'line') { const d = f.x > 0 ? 'right' : 'left'; if (!near(p.key.v, f.E) || p.key.dir !== d || Math.abs(f.y) > 1e-6 * f.E) bad(`key ${p.key.v} ${p.key.dir}, solved ${f.E} ${d}`); numeric(f.E, v => ({ v, dir: d })); if (X.check(p, { v: String(f.E), dir: d === 'left' ? 'right' : 'left' }).ok || !X.check(p, { v: String(f.E) }).blank) bad('direction not graded'); for (const [r, b] of [[p.r1, B[0]], [p.r2, B[1]]]) if (!near(r, Math.abs(b.x - st.p.x))) bad('a distance in the text'); }
  else if (p.type === 'corner') { if (!near(p.key, f.E)) bad(`key ${p.key}, solved ${f.E}`); numeric(f.E); if (!p.sym) { const [a, b] = B.map(z => [z.x - st.p.x, z.y - st.p.y]); if (Math.abs(a[0] * b[0] + a[1] * b[1]) > 1e-9) bad('not a right angle'); } }
  else if (p.type === 'force') { const F = Math.abs(p.q) * 1e-9 * Math.hypot(f.x, f.y), a = p.q * (f.x || f.y), d = f.x ? (a > 0 ? 'right' : 'left') : a > 0 ? 'up' : 'down'; if (!near(p.key.v, F) || p.key.dir !== d) bad(`key ${p.key.v} ${p.key.dir}, solved ${F} ${d}`); numeric(F, v => ({ v, dir: d })); if (F > 1e-9 && !X.check(p, { v: `${(F * 1e6).toPrecision(3)} µN`, dir: d }).ok) bad('micronewtons are not read'); if (X.check(p, { v: String(F), dir: { up: 'down', down: 'up', left: 'right', right: 'left' }[d] }).ok) bad('direction not graded'); }
  else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('electric-field-lab'); if (!X) return ['no model'];
  if (data.slug !== 'electric-field-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
