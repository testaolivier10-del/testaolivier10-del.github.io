/* Validator for biochemistry/data/tools/backbone-lab.json (Backbone Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here a different way. The atoms are
   built a second time by turning whole groups with a rotation matrix (the tool places atoms one by one from twists), the limits are typed
   in again, and handedness is read from the triple product of four alpha carbons. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x)), R = Math.PI / 180;
export const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a);
/* Turn point p about the line from a to b by deg, right hand rule along a to b. */
export function turn(p, a, b, deg) { const u = sub(b, a).map(v => v / len(sub(b, a))), v = sub(p, a), c = Math.cos(deg * R), s = Math.sin(deg * R), k = dot(u, v), x = cross(u, v); return a.map((q, i) => q + v[i] * c + x[i] * s + u[i] * k * (1 - c)); }
/* The sign rule in words: look along b to c, near end first; the clockwise angle from a to d. */
export function twist(a, b, c, d) { const u = sub(c, b), n = len(u), z = u.map(v => v / n), flat = p => { const v = sub(p, b), k = dot(v, z); return v.map((q, i) => q - k * z[i]); }, x = flat(a), y = flat(d), cos = dot(x, y), sin = dot(z, cross(x, y)); return Math.atan2(sin, cos) / R; }
const LIM = { 'C C': 2.9, 'C N': 2.7, 'C O': 2.6, 'C H': 2.1, 'N N': 2.5, 'N O': 2.5, 'H N': 2.1, 'O O': 2.5, 'H O': 2.1, 'H H': 1.8 }, need = (a, b) => LIM[[a[0], b[0]].sort().join(' ')];
const FRONT = ['C0', 'CA0', 'O0', 'H', 'CD'], BACK = ['N2', 'O', 'CA2', 'H2'];
const base = {}; // the residue at 0, 0 from the tool; every other pair is made here by turning its two plates
export function build(k, phi, psi) {
  const { model: X } = runtime('backbone-lab'), b = base[k] || (base[k] = arr(X.residue(k, 0, 0))), o = {};
  for (const n in b) o[n] = FRONT.includes(n) ? turn(b[n], b.CA, b.N, phi) : BACK.includes(n) ? turn(b[n], b.CA, b.C, psi) : b[n]; return o; // the far end turned clockwise seen from the near end; for phi the far end is held and the near one turns back
}
const NEXT = { N: ['CA', 'C0', 'H', 'CD'], CA: ['N', 'C', 'CB', 'HA', 'HA2'], C: ['CA', 'O', 'N2'], C0: ['N', 'CA0', 'O0'], CA0: ['C0'], O0: ['C0'], H: ['N'], CD: ['N'], CB: ['CA'], HA: ['CA'], HA2: ['CA'], O: ['C'], N2: ['C', 'CA2', 'H2'], CA2: ['N2'], H2: ['N2'] };
function steps(a, b) { let s = new Set([a]), n = 0; while (!s.has(b)) { s = new Set([...s].flatMap(x => [x, ...NEXT[x]])); n++; } return n; }
export function hits(k, phi, psi) { // moving pairs three bonds apart or more that are too close
  const o = build(k, phi, psi), names = Object.keys(o).filter(n => n !== 'CG'), out = [], side = n => FRONT.includes(n) ? 1 : BACK.includes(n) ? 2 : 0;
  names.forEach((a, i) => names.slice(i + 1).forEach(b => { if (side(a) === side(b) || steps(a, b) < 3) return; if (k === 'P' && [a, b].sort().join() === 'CB,CD') return; const d = len(sub(o[a], o[b])); if (d < need(a, b)) out.push([a, b, d]); }));
  if (k === 'P') { const d = len(sub(o.CB, o.CD)); if (d > Math.sqrt(1.49 ** 2 + 1.5 ** 2 - 2 * 1.49 * 1.5 * Math.cos(109 * R))) out.push(['ring', 'ring', d]); } return out;
}
export const isOpen = (k, phi, psi) => !hits(k, phi, psi).length;
/* The hand of a coil from its alpha carbons alone: the sign of the twist of four in a row, for less than half a turn each. */
export function handOf(ca) { return dot(cross(sub(ca[1], ca[0]), sub(ca[2], ca[1])), sub(ca[3], ca[2])) > 0 ? 'R' : 'L'; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('backbone-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t + (o.sub || '')), ...(p.slips || []).map(x => x.why)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 1 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const why = g => { if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason'); return g; };
  if (p.options) { if (p.options.filter(o => o.key === p.answer).length !== 1 || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('options'); if (!X.check(p, null).blank) bad('blank is graded'); for (const o of p.options) if (why(X.check(p, o.key)).ok !== (o.key === p.answer)) bad('graded wrong'); }
  if (p.type === 'free') {
    const i = p.turn === 'phi' ? 0 : 1; if (isOpen(p.k, p.phi, p.psi)) bad('starts open'); if (!isOpen(p.k, ...p.key) || !X.check(p, p.key).ok) bad(`key ${p.key} clashes`); if (p.key[1 - i] !== [p.phi, p.psi][1 - i]) bad('the key moves both');
    for (let a = -180; a <= 180; a += 7) { const at = [p.phi, p.psi]; at[i] = a; const g = why(X.check(p, at)); if (!g.blank && g.ok !== isOpen(p.k, ...at)) bad(`${at} graded ${g.ok}`); } const both = p.key.slice(); both[1 - i] += both[1 - i] > 0 ? -3 : 3; if (X.check(p, both).ok) bad('moving the other bond is accepted');
  } else if (p.type === 'who') { const o = ['A', 'G', 'P'].filter(k => isOpen(k, p.phi, p.psi)).join('') || 'none'; if (o !== p.answer) bad(`open to ${o}, answer ${p.answer}`); }
  else if (p.type === 'table') {
    const near = (r, f, s) => Math.abs(r.phi - f) <= 18 && Math.abs(r.psi - s) <= 18, fit = { helix: r => near(r, -60, -45), strand: r => near(r, -120, 130), gly: r => !isOpen('A', r.phi, r.psi) && isOpen('G', r.phi, r.psi), odd: r => r.l !== 'G' && !isOpen('A', r.phi, r.psi) }[p.ask], L = p.rows.filter(fit);
    if (L.length !== 1 || L[0].show !== p.answer) bad(`${L.length} rows fit "${p.ask}"`); for (const r of p.rows) if (r.kind !== 'odd' && !isOpen(r.k, r.phi, r.psi)) bad(`${r.n} is closed`); if (p.ask === 'gly' && p.options.some(o => /Gly/.test(o.t))) bad('the name gives it away');
  } else if (p.type === 'shape') {
    if (!isOpen('A', p.phi, p.psi) || X.check(p, [p.phi, p.psi]).ok) bad('start'); if (!X.check(p, p.key).ok || !isOpen('A', ...p.key)) bad('the key is refused'); if (X.check(p, [0, 0]).ok) bad('a clash is accepted'); why(X.check(p, [p.phi, p.psi]));
    const ca = arr(X.chain('A', ...p.key, 10)).map(r => r.CA), h = handOf(ca), l = len(sub(ca[9], ca[1])) / 8; if (['alpha', 'bonds'].includes(p.ask) && h !== 'R' || ['left', 'three'].includes(p.ask) && h !== 'L') bad(`hand ${h}`); if (p.ask === 'longer' && l < 3.25) bad(`length ${l}`);
  } else if (p.type === 'see') { const ca = arr(X.chain('A', p.phi, p.psi, 10)).map(r => r.CA), l = len(sub(ca[9], ca[0])) / 9, h = handOf(ca), a = l < 2 ? (h === 'R' ? 'alpha' : 'left') : l > 3.25 ? 'beta' : 'stretch'; if (a !== p.answer) bad(`looks like ${a}, answer ${p.answer}`); if (!isOpen('A', p.phi, p.psi)) bad('closed'); }
  else if (p.type === 'helix' || p.type === 'angles') {
    const n = [...p.text.matchAll(/<b>([+−]?[\d.]+)/g)].map(m => +m[1].replace('−', '-')), k = { len: () => n[0] * 1.5, turns: () => n[0] / 3.6, bonds: () => n[0] - 4, n: () => n[0] / 1.5, cross: () => n[0] / 1.5, pair: () => n[0] + 4, pairb: () => n[0] - 4, strand: () => n[0] * 3.5, apart: () => p.type === 'helix' ? (n[1] - n[0]) * 1.5 : 360 - Math.abs(n[0] - n[1]), count: () => 2 * (n[0] - 1), back: () => (n[0] + 2) / 2, chains: () => n[0] * 2 * (n[1] - 1) }[p.ask]();
    if (Math.abs(k - p.key) > 1e-6) bad(`key ${p.key}, solved ${k}`); if (!X.check(p, String(p.key)).ok || !X.check(p, X.trim(p.key)).ok) bad('the key is refused'); if (X.check(p, String(p.key + 3 * p.tol + 1)).ok) bad('a wrong number is accepted');
    for (const m of p.slips) { const g = X.check(p, String(m.value)); if (g.ok || g.why[0] !== m.why) bad(`slip ${m.value} is graded right or named wrong`); } if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text is graded');
  } else bad('unknown kind');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('backbone-lab');
  if (data.slug !== 'backbone-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
