/* Validator for collegephysics/data/tools/slit-lab.json (Slit Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here: brightness by adding the
   two waves over one period, places by searching along the screen, never with the tool's own formulas. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) + 1e-9;
/* Mean square of the sum of two unit waves after paths a and b (same unit as lam), as a share of the most it can be. */
export function power(a, b, lam, n = 64) { let s = 0; for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n, u = Math.cos(2 * Math.PI * a / lam - t) + Math.cos(2 * Math.PI * b / lam - t); s += u * u; } return s / n / 2; }
/* Lengths of the two paths in nm, slits d um apart, screen Lum behind. */
export const ways = (d, L, y) => [d / 2, -d / 2].map(h => 1000 * Math.hypot(L, y - h));
/* Bright fringe spacing in mm beside the center, found on the exact pattern: the first y > 0 where the paths differ by one wavelength. */
export function spacing(nm, d, L, n = 1) { const lam = nm * 1e-6 / n, X = L * 1000; let a = 0, b = 200; for (let i = 0; i < 80; i++) { const y = (a + b) / 2, e = 2 * y * d / (Math.hypot(X, y + d / 2) + Math.hypot(X, y - d / 2)); if (e < lam) a = y; else b = y; } return a; }
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth'], NUM = { fourth: 4, fifth: 5, eighth: 8, tenth: 10 };

export function recheck(p, w, errs) {
  const { M, model: X } = runtime('slit-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const st = p.st;
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || '']), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' ');
  if (BAD.test(all)) bad('a text prints NaN, undefined or null'); if (p.options && POS_RE.test(all)) bad('names an option by place'); if (/(^|[^.\d])1 wavelengths/.test(all)) bad('1 wavelengths'); if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.scene === 'near' && Math.abs(p.type === 'place' ? p.key : st.y) > X.NY) bad('off the screen');
  const numeric = (key, tight) => {
    if (!near(p.key, key, 1e-3)) bad(`key ${p.key}, solved ${key}`); const u = p.num.unit;
    for (const [v, want] of [[key, true], [+key.toPrecision(3), key > 999 ? null : true], [key * 1.08, tight ? null : false], [key * 7, false], [0, false]]) { const g = X.check(p, String(v)); if (want !== null && g.ok !== want) bad(`${v} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
    if (!X.check(p, `${key} ${u}`).ok) bad('a unit is not read'); if (u === 'mm' && !X.check(p, `${key / 1000} m`).ok) bad('m not read'); if (u === 'nm' && !X.check(p, `${key / 1000} µm`).ok) bad('um not read'); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text graded');
    for (const s of p.num.cell.mistakes) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`a slip is graded right: ${s.why}`); }
  };
  if (p.type === 'waves') { const m = /upper path is (\d+) nm long and the lower one (\d+) nm\. The light has λ = (\d+) nm.*longer is the (lower|upper)/.exec(p.text), [a, b, l] = [+m[1], +m[2], +m[3]]; if ((b > a) !== (m[4] === 'lower')) bad('which path is longer'); const W = ways(st.d, X.NL, st.y); if (Math.abs(W[0] - a) > 0.51 || Math.abs(W[1] - b) > 0.51 || l !== st.nm) bad('the picture and the text'); numeric(Math.abs(b - a) / l); const L = power(a, b, l), s = p.solution[2]; if (/is bright/.test(s) !== L > 0.96 || /is dark/.test(s) !== L < 0.04) bad(`${s} at ${L}`); }
  else if (p.type === 'what') { const m = /travel ([\d.]+) λ from the upper slit and ([\d.]+) λ/.exec(p.text), L = power(+m[1], +m[2], 1), k = L > 0.97 ? 'bright' : L < 0.03 ? 'dark' : 'between', W = ways(st.d, X.NL, st.y); if (Math.abs(W[0] / st.nm - m[1]) > 0.02 || Math.abs(W[1] / st.nm - m[2]) > 0.02) bad('the picture and the text'); for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === k)) bad(`${o.key} graded ${g.ok}, light ${L}`); if (!g.ok && !g.why[0]) bad('no reason'); } }
  else if (p.type === 'place') {
    const e = y => { const W = ways(st.d, X.NL, y); return (W[1] - W[0]) / st.nm; }; if (Math.abs(e(p.key) - p.e) > 1e-6) bad(`${e(p.key)} at the key, asked ${p.e}`); if (Math.abs(e(st.y) - p.e) <= p.tolE) bad('starts on the answer'); for (let y = -X.NY; y <= X.NY; y += 0.05) { const g = X.check(p, y), d = Math.abs(e(y) - p.e); if (Math.abs(d - p.tolE) > 1e-3 && g.ok !== d < p.tolE) bad(`${y} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, null).blank) bad('blank graded');
    const L = power(...ways(st.d, X.NL, p.key), st.nm); if (p.way !== 'lam') { const m = /the (\w+) (bright|dark) fringe (above|below)/.exec(p.text), n = ORD.indexOf(m[1]); if (m[2] === 'bright' ? L < 0.999 : L > 0.001) bad('not on the fringe'); let c = 0, prev = 1, up = m[3] === 'above' ? 1 : -1, dir = -1; for (let y = 0.01; y < Math.abs(p.key) + 0.05; y += 0.01) { const v = power(...ways(st.d, X.NL, up * y), st.nm); if (Math.sign(v - prev) !== dir && v !== prev) { if (dir === (m[2] === 'dark' ? -1 : 1)) c++; dir = Math.sign(v - prev); } prev = v; } if (c !== n) bad(`fringe ${c}, asked ${n}`); }
  } else if (p.type === 'order') { const m = /the (\w+) (bright|dark) fringe (above|below)/.exec(p.text), n = ORD.indexOf(m[1]), e = m[2] === 'dark' ? n - 0.5 : n, W = ways(st.d, X.NL, st.y); if (Math.abs(Math.abs(W[1] - W[0]) / st.nm - e) > 1e-6 || (st.y > 0) !== (m[3] === 'above')) bad('the picture and the text'); numeric(p.num.unit === 'nm' ? e * st.nm : e); }
  else if (p.type === 'change') {
    const a = p.after, right = p.options.filter(o => X.check(p, o.key).ok), D0 = spacing(st.nm, st.d, st.L), D1 = spacing(a.nm, a.d, a.L, a.n); if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4 || right.length !== 1) bad('options'); for (const o of p.options) { const g = X.check(p, o.key); if (!g.ok && !g.why[0]) bad('no reason'); } if (Math.abs(D0 / p.D - 1) > 0.008 && p.kind !== 'first') bad(`spacing ${D0}, text ${p.D}`);
    if (p.kind === 'one') { if (!a.one || !/no fringes/.test(right[0].t)) bad('one slit'); } else if (p.kind === 'first') { const n = /first bright/.test(p.text) ? 1 : 2; if (right[0].t !== `${n} λ, as before`) bad('first fringe'); } else { const v = parseFloat(right[0].t); if (!(Math.abs(v / D1 - 1) <= 0.012)) bad(`${v} mm, solved ${D1}`); }
  } else if (p.type === 'spacing') { const D = spacing(st.nm, st.d, st.L), W = p.W / (p.N || 1); if (p.ask === 'y' || p.ask === 'm') { const m = p.ask === 'y' ? 1 : p.m; if (Math.abs(p.key / (m * D) - 1) > 0.003) bad(`key ${p.key}, solved ${m * D}`); numeric(p.key); } else { const t = /to the (\w+) one after it is ([\d.]+)|fringes are ([\d.]+)/.exec(p.text), one = t[3] ? +t[3] : +t[2] / NUM[t[1]]; if (!near(one, W, 1e-6)) bad('the text'); const back = p.ask === 'nm' ? spacing(p.key, st.d, st.L) : p.ask === 'd' ? spacing(st.nm, p.key, st.L) : spacing(st.nm, st.d, p.key); if (Math.abs(back / one - 1) > 0.003) bad(`back to ${back}, given ${one}`); numeric(p.key); } }
  else if (p.type === 'angle') { const R = 1e7, e = th => { const x = R * Math.cos(th), y = R * Math.sin(th); return 1000 * 2 * y * st.d / (Math.hypot(x, y + st.d / 2) + Math.hypot(x, y - st.d / 2)); }; if (p.ask === 'n') { let c = 0, prev = Math.floor(e(-Math.PI / 2) / st.nm); for (let i = 1; i <= 20000; i++) { const v = Math.floor(e(-Math.PI / 2 + Math.PI * i / 20000) / st.nm); c += v - prev; prev = v; } if (c !== p.key) bad(`${p.key} beams, counted ${c}`); numeric(c, true); if (X.check(p, String(p.key + 1)).ok) bad('one more graded right'); } else { const l = p.ask === 'nm' ? p.key : st.nm, d = p.ask === 'd' ? p.key : st.d, th = (p.ask === 'th' ? p.key : +/at ([\d.]+)°/.exec(p.text)[1]) * Math.PI / 180; const x = R * Math.cos(th), y = R * Math.sin(th), dif = 2000 * y * d / (Math.hypot(x, y + d / 2) + Math.hypot(x, y - d / 2)); if (Math.abs(dif / l / p.m - 1) > 1e-4) bad(`${dif / l} wavelengths, asked ${p.m}`); numeric(p.key); } }
  else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('slit-lab'); if (!X) return ['no model'];
  if (data.slug !== 'slit-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs); } }
  return errs.slice(0, 40);
}
