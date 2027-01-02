/* Validator for generalchemistry/data/tools/precipitation-lab.json (Precipitation Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here without the tool's
   tables: rule() reads the solubility rules of the course's notes from the top, as a student does; solid() tries small whole
   numbers until the charges cancel; and every equation is taken apart from its printed text and counted, atoms and charge. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /\bNaN\b|undefined|Infinity|\[object|null/; // NaNO3 is not a NaN
const arr = x => JSON.parse(JSON.stringify(x));
export const Q = { Na: 1, K: 1, NH4: 1, Ag: 1, Pb: 2, Ba: 2, Sr: 2, Ca: 2, Mg: 2, Cu: 2, Ni: 2, Zn: 2, Co: 2, Fe: 3, Al: 3, NO3: -1, Cl: -1, Br: -1, I: -1, OH: -1, SO4: -2, CO3: -2, CrO4: -2, S: -2, PO4: -3 };
const W = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.990, Mg: 24.305, Al: 26.982, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Cr: 51.996, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Sr: 87.62, Ag: 107.87, I: 126.90, Ba: 137.33, Pb: 207.2 };
const G1 = new Set(['Na', 'K', 'NH4']), G2 = new Set(['Mg', 'Ca', 'Sr', 'Ba']);
/* the table in the notes, first line that fits wins; true: dissolves */
export function rule(c, a) {
  if (G1.has(c) || a === 'NO3') return true;
  if (['Cl', 'Br', 'I'].includes(a)) return !['Ag', 'Pb'].includes(c);
  if (a === 'SO4') return !['Ba', 'Sr', 'Pb'].includes(c);
  if (['CO3', 'PO4', 'CrO4'].includes(a)) return false;
  if (a === 'S') return G2.has(c);
  if (a === 'OH') return ['Ba', 'Sr'].includes(c);
}
/* pairs a careful course would not use as a clean example, typed apart from the tool */
export const unclear = (c, a) => ['Ag|SO4', 'Ca|SO4', 'Pb|Cl', 'Pb|Br', 'Ag|OH', 'Ca|OH', 'NH4|OH', 'Al|OH', 'Cu|I', 'Fe|I', 'Mg|CO3', 'Al|CO3', 'Fe|CO3', 'Al|S', 'Fe|S'].includes(`${c}|${a}`);
export function solid(c, a) { for (let n = 2; n < 9; n++) for (let i = 1; i < n; i++) if (i * Q[c] + (n - i) * Q[a] === 0) return [i, n - i]; }
export function atoms(f, k = 1, o = {}) { const re = /\(([^()]+)\)(\d*)|([A-Z][a-z]?)(\d*)/g; let m; while ((m = re.exec(f))) { if (m[1]) atoms(m[1], k * (+m[2] || 1), o); else o[m[3]] = (o[m[3]] || 0) + k * (+m[4] || 1); } return o; }
export const mass = f => Object.entries(atoms(f)).reduce((s, [e, n]) => s + W[e] * n, 0);
/* "2 Ag^+(aq) + ..." from the printed HTML -> { atoms, charge, terms } for each side */
export function sides(html) {
  return html.replace(/\u00a0/g, ' ').replace(/−/g, '-').split('→').map(t => { const o = {}, terms = []; let q = 0; for (const x of t.split(' + ')) { const st = /<small>\((\w+)\)<\/small>/.exec(x)[1], y = x.replace(/<small>.*?<\/small>/, '').trim(), sup = /<sup>(\d*)([+-])<\/sup>/.exec(y), z = y.replace(/<sup>.*?<\/sup>/, '').replace(/<\/?sub>/g, ''), m = /^(\d+) (.*)$/.exec(z), n = m ? +m[1] : 1, f = m ? m[2] : z; atoms(f, n, o); if (sup) q += n * (+sup[1] || 1) * (sup[2] === '+' ? 1 : -1); terms.push({ n, f, st, ion: !!sup }); } return { atoms: Object.fromEntries(Object.entries(o).sort()), q, terms }; });
}
export const balanced = html => { const [l, r] = sides(html); return JSON.stringify(l.atoms) === JSON.stringify(r.atoms) && l.q === r.q; };
/* put whole units together, take solids out one at a time */
export function pour(s1, s2, n1, n2) { const have = {}; for (const [s, n] of [[s1, n1], [s2, n2]]) { const r = solid(...s); s.forEach((k, i) => { have[k] = (have[k] || 0) + r[i] * n; }); } const hit = [[s1[0], s2[1]], [s2[0], s1[1]]].filter(p => !rule(...p)); let u = 0; const free = { ...have }; if (hit.length === 1) { const [c, a] = hit[0], r = solid(c, a); while (free[c] >= r[0] - 1e-12 && free[a] >= r[1] - 1e-12) { free[c] -= r[0]; free[a] -= r[1]; u++; } } return { have, hit, free, units: u }; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('precipitation-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (POS_RE.test(words)) bad('a choice is named by its place'); if (/\b1 units\b/.test(words)) bad('one unit in the plural');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.key)).size !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason for ' + o.key); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  for (const s of [p.s1, p.s2]) if (s && (!rule(...s) || unclear(...s))) bad(`${s} is not a bottle you can make`);
  let q = null; if (p.s1 && p.s2) { q = pour(p.s1, p.s2, p.n1 || 1, p.n2 || 1); for (const x of [[p.s1[0], p.s2[1]], [p.s2[0], p.s1[1]]]) if (unclear(...x)) bad(`${x} is not a clear case`); if (q.hit.length > 1) bad('two solids'); if (p.s1[0] === p.s2[0] || p.s1[1] === p.s2[1]) bad('the bottles share an ion'); }
  const f = q && q.hit[0] ? X.formula(...q.hit[0]) : null; if (f) { const r = solid(...q.hit[0]); if (JSON.stringify(arr(X.ratio(...q.hit[0]))) !== JSON.stringify(r)) bad('formula'); }
  if (p.type === 'solid' && p.answer !== (f || 'none')) bad(`key ${p.answer}, the rules say ${f}`);
  if (p.type === 'watch') { const sp = Object.keys(q.have).filter(k => !q.hit[0].includes(k)).sort().join('+'); if (sp !== p.answer) bad(`key ${p.answer}, ${sp} stay`); }
  if (p.type === 'net') {
    const good = p.options.filter(o => { const [l, r] = sides(o.t), s = r.terms; return balanced(o.t) && l.terms.every(t => t.ion && t.st === 'aq') && s.length === 1 && s[0].st === 's' && s[0].f === f && s[0].n === 1; }); if (good.length !== 1 || good[0].key !== p.answer) bad(`${good.length} options are right`);
    const wh = p.options.find(o => o.key === 'whole'); if (wh && !balanced(wh.t)) bad('the whole formula equation is not balanced');
  }
  if (p.type === 'mass') {
    const n = [0, 1].map(i => p.vol[i] / 1000 * p.conc[i]), r1 = solid(...p.s1), r2 = solid(...p.s2), have = {}; p.s1.forEach((k, i) => { have[k] = r1[i] * n[0]; }); p.s2.forEach((k, i) => { have[k] = r2[i] * n[1]; }); const [c, a] = q.hit[0], r = solid(c, a), lim = Math.min(have[c] / r[0], have[a] / r[1]), g = lim * mass(f);
    if (Math.abs(p.cell.answer - g) > 0.003 * g) bad(`${p.cell.answer} g, worked out again ${g}`); if (Math.abs(have[c] / r[0] - have[a] / r[1]) < 0.08 * lim) bad('too close to the exact ratio'); for (const s of [g.toPrecision(3), g.toPrecision(4) + ' g', (g * 1000).toPrecision(4) + ' mg']) if (!X.check(p, s).ok) bad(`"${s}" is not accepted`); if (!X.check(p, '').blank) bad('an empty box is graded'); for (const m of p.cell.mistakes) { const z = X.check(p, String(m.value)); if (z.ok || !z.why[0]) bad('a known slip is accepted'); }
  }
  if (p.type === 'pour') { const [A, B] = p.ions, fit = p.options.filter(o => { if (unclear(A, o.key) || unclear(B, o.key)) bad(`${o.key} is not a clear case`); return !rule(A, o.key) && rule(B, o.key); }); if (fit.length !== 1 || fit[0].key !== p.answer) bad(`${fit.length} bottles work`); }
  if (p.type === 'picture') {
    const count = sp => { const n = {}; const add = (k, m) => { if (m) n[k] = (n[k] || 0) + m; }; for (const k in sp.free || {}) add(k, sp.free[k]); for (const [c, a, u] of [...(sp.units || []), ...(sp.solid ? [sp.solid] : [])]) { const r = solid(c, a); add(c, r[0] * u); add(a, r[1] * u); } if (sp.bits) add(sp.bits[0], sp.bits[1]); return JSON.stringify(Object.entries(n).sort()); };
    const have = p.alone ? pour(p.s1, ['K', 'NO3'], p.n1, 0).have : q.have; if (p.alone) { delete have.K; delete have.NO3; const r = solid(...p.s1); p.s1.forEach((k, i) => { have[k] = r[i] * p.n1; }); } const want = JSON.stringify(Object.entries(have).filter(e => e[1]).sort());
    const right = p.options.filter(o => { const s = o.spec; if (count(s) !== want || (s.units || []).some(x => x[2] > 0) || s.bits) return false; return p.alone ? !s.solid : !!s.solid && s.solid[2] === q.units && s.solid[0] === q.hit[0][0] && s.solid[1] === q.hit[0][1]; }); if (right.length !== 1 || right[0].key !== p.answer) bad(`${right.length} pictures are right`); if (!p.alone && q.units < 2) bad('one unit of solid looks like a loose one');
    for (const o of p.options) { if (o.key !== 'count' && count(o.spec) !== want) bad(`${o.key}: ions lost or made`); if (Object.values(o.spec.free || {}).some(v => v < 0)) bad('negative count'); if ((o.spec.units || []).some(x => !x[2])) bad(`${o.key}: no unit drawn, so it looks like another picture`); }
  }
  if (p.type === 'build') { let n = 0; for (let a = 0; a <= X.MAX; a++) for (let b = 0; b <= X.MAX; b++) { if (!a && !b) continue; const z = pour(p.s1, p.s2, a, b), [c, d] = z.hit[0], fit = z.units === p.want.units && z.free[c] === p.want.c && z.free[d] === p.want.a, g = X.check(p, [a, b]); if (g.ok !== fit) bad(`${a}, ${b} graded ${g.ok}`); if (!g.ok && BAD.test(g.why[0])) bad('no reason'); n += fit; } if (n !== 1) bad(`${n} settings work`); if (!X.check(p, p.way).ok) bad('the shown answer is wrong'); if (!X.check(p, [0, 0]).blank) bad('nothing poured is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('precipitation-lab');
  if (data.slug !== 'precipitation-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const t of X.TYPES) { if (!at[t.value]) errs.push(`no context for the type "${t.value}"`); for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; } }
  return errs;
}
