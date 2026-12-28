/* Validator for generalchemistry/data/tools/galvanic-cell-lab.json (Galvanic Cell Lab), run by check-generalchemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each answered again here from its printed words with
   this file's own table and its own bookkeeping (it moves electrons one bit at a time; it never calls the tool's cell()). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
// name: symbol, charge, standard reduction potential (V, 25 °C), molar mass
export const TABLE = { magnesium: ['Mg', 2, -2.37, 24.31], aluminum: ['Al', 3, -1.66, 26.98], zinc: ['Zn', 2, -0.76, 65.38], iron: ['Fe', 2, -0.45, 55.85], cadmium: ['Cd', 2, -0.40, 112.41], tin: ['Sn', 2, -0.14, 118.71], lead: ['Pb', 2, -0.13, 207.2], copper: ['Cu', 2, 0.34, 63.55], silver: ['Ag', 1, 0.80, 107.87] };
const NAMES = Object.keys(TABLE), bySym = s => NAMES.find(n => TABLE[n][0] === s), E = n => TABLE[n][2];
const BAD = /NaN(?!O)|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x)), plain = s => String(s).replace(/<[^>]+>/g, '').replace(/−/g, '-'), close = (a, b, r) => Math.abs(a - b) <= r * Math.max(Math.abs(b), 1e-12);
// solids that the course's solubility rules give (cation, anion)
const SOLID = { Cl: ['Ag', 'Pb'], Br: ['Ag', 'Pb'], I: ['Ag', 'Pb'], SO4: ['Pb'], CO3: ['Ag', 'Pb', 'Mg', 'Al', 'Zn', 'Fe', 'Cd', 'Sn', 'Cu'], PO4: ['Ag', 'Pb', 'Mg', 'Al', 'Zn', 'Fe', 'Cd', 'Sn', 'Cu'], OH: ['Ag', 'Pb', 'Mg', 'Al', 'Zn', 'Fe', 'Cd', 'Sn', 'Cu'], NO3: [] };
const anion = k => { const t = k.replace(/_/g, ''); return ['NO3', 'SO4', 'CO3', 'PO4', 'OH', 'Cl', 'Br', 'I'].find(a => t.endsWith(a)); };

export function recheck(p, w, errs) {
  const { model: X } = runtime('galvanic-cell-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, p.answerText || '', ...(p.options || []).map(o => o.t)].join(' ');
  if (BAD.test(words)) bad('a text prints NaN, undefined or null'); if (/[_^]/.test(plain(words))) bad('a formula is not set'); if (POS_RE.test(plain(words))) bad('a choice is named by its place');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.key)).size !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('options are not all different'); if (!p.options.some(o => o.key === p.answer)) bad('the key is not among the options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.cell) {
    const A = p.cell.answer; for (const f of [A.toFixed(p.type === 'volt' ? 2 : 4), String(A), A.toPrecision(3)]) if (!X.check(p, f).ok) bad(`"${f}" is not accepted for ${A}`); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('an empty box is graded');
    for (const m of p.cell.mistakes) { const g = X.check(p, String(m.value)); if (p.type === 'mass' && m.value < 0) continue; if (g.ok || !g.why[0]) bad(`a known slip is accepted: ${m.value} for ${A}`); } if (X.check(p, String(Math.abs(A) * 1.7 + 3)).ok) bad('far off is accepted');
  }
  const T = plain(p.text), key = p.options && plain(p.options.find(o => o.key === p.answer).t), two = /has (\w+) in \S+ on the left and (\w+) in \S+ on the right/.exec(T), an = two && (E(two[1]) < E(two[2]) ? two[1] : two[2]), ca = two && (an === two[1] ? two[2] : two[1]);
  if (two && Math.abs(E(an) - E(ca)) < 0.09) bad('too close to tell');
  if (p.type === 'path') { const want = { wire: `From ${an} to ${ca}, through the wire`, cross: 'Ions of its salt, positive ones one way and negative ones the other', anion: `To the ${an} side, where positive ions form`, cation: `To the ${ca} side, where positive ions vanish`, gain: `The ${an} strip gets lighter, the ${ca} strip heavier`, charge: 'Charge builds up in both beakers and stops the electrons' }[p.ask] || (/^More (\w\w)/.exec(key) && RegExp.$1 === TABLE[an][0] && RegExp(`less ${TABLE[ca][0]}`).test(key) ? key : ''); if (key !== want) bad(`key "${key}", not "${want}"`); }
  if (p.type === 'salt') { const S = two.slice(1).map(n => TABLE[n][0]); for (const o of p.options) { const a = anion(o.key), clash = S.some(s => SOLID[a].includes(s)); if (clash === (o.key === p.answer)) bad(`${o.key} with ${S}: ${clash ? 'makes' : 'makes no'} solid`); } }
  if (p.type === 'line' && p.ask === 'rxn') { // atoms and charge on both sides, and downhill
    const m = /written (\w\w)\(s\).*\| (\w\w)\(s\)/.exec(T), a = bySym(m[1]), c = bySym(m[2]), side = t => { const o = {}; let z = 0; for (const s of t.split(' + ')) { const k = /^(\d?)([A-Z][a-z])(?:(\d?)(\+))?$/.exec(s), n = +(k[1] || 1); o[k[2]] = (o[k[2]] || 0) + n; if (k[4]) z += n * (k[3] || 1); } return JSON.stringify([Object.entries(o).sort(), z]); }, [L, R] = key.split(' → ');
    if (E(a) >= E(c)) bad('that cell would not run'); if (side(L) !== side(R)) bad(`not balanced: ${key}`); if (!RegExp(`^\\d?${m[1]} \\+ \\d?${m[2]}\\d?\\+ →`).test(key)) bad(`key ${key}`);
  } else if (p.type === 'line' && p.ask === 'seen') {
    const m = /On the left, (\w+) stands in (\S+)\. On the right, (\w+) stands in \S+\. .*the (\w+) strip gets (\w+)/.exec(T), o = m[4] === m[1] ? m[3] : m[1], a = m[5] === 'lighter' ? m[4] : o, c = a === m[4] ? o : m[4], q = n => TABLE[n][0] + (TABLE[n][1] > 1 ? TABLE[n][1] : '') + '+(aq)'; if (E(a) >= E(c)) bad('that cell would not run'); if (key !== `${TABLE[a][0]}(s) | ${q(a)} || ${q(c)} | ${TABLE[c][0]}(s)`) bad(`notation ${key}`);
  } else if (p.type === 'line' && p.ask === 'conc') { // the Nernst equation says whether these concentrations could turn the cell round
    const m = /On the left, (\w+) in (\S+) M \S+\. On the right, (\w+) in (\S+) M/.exec(T), v = (n, x) => E(n) + 0.02569 / TABLE[n][1] * Math.log(+x), d = v(m[3], m[4]) - v(m[1], m[2]), [a, xa, c, xc] = d > 0 ? [m[1], m[2], m[3], m[4]] : [m[3], m[4], m[1], m[2]], q = (n, x) => `${TABLE[n][0]}${TABLE[n][1] > 1 ? TABLE[n][1] : ''}+(${x} M)`; if (Math.abs(d) < 0.15) bad('too close to tell with these concentrations'); if (key !== `${TABLE[a][0]}(s) | ${q(a, xa)} || ${q(c, xc)} | ${TABLE[c][0]}(s)`) bad(`notation ${key}`);
  } else if (p.type === 'line') { if (!p.back) { const m = /runs on (\d?)(\w\w) \+ (\d?)([A-Z][a-z])(\d?)\+ → /.exec(T); if (m) { const a = TABLE[bySym(m[2])], c = TABLE[bySym(m[4])]; if ((m[1] || 1) * a[1] !== (m[3] || 1) * c[1] || a[2] >= c[2]) bad('that equation is wrong'); } const [a, c] = m ? [TABLE[bySym(m[2])], TABLE[bySym(m[4])]] : [an, ca].map(n => TABLE[n]), q = z => z[0] + (z[1] > 1 ? z[1] : '') + '+(aq)'; if (key !== `${a[0]}(s) | ${q(a)} || ${q(c)} | ${c[0]}(s)`) bad(`notation ${key}`); } else { const m = /written (\w\w)\(s\).*\| (\w\w)\(s\)/.exec(T), a = bySym(m[1]), c = bySym(m[2]); if (E(a) > E(c)) bad('that cell would not run'); if (key.toLowerCase() !== `${a} is oxidized, and ${c} grows`) bad(`key ${key}`); } }
  if (p.type === 'volt') { if (p.ask === 'cell') { const v = Math.round(100 * Math.max(E(two[1]), E(two[2])) - 100 * Math.min(E(two[1]), E(two[2]))) / 100; if (Math.abs(v - p.cell.answer) > 1e-9) bad(`${p.cell.answer}, not ${v}`); } else { const m = /cell with (\w+) \((\S+) V\)\. The meter shows (\d\.\d\d) V, and the X strip gets (\w+)/.exec(T), k = E(m[1]); if (Math.abs(+m[2] - k) > 1e-9) bad('printed potential'); const v = m[4] === 'heavier' ? k + +m[3] : k - +m[3]; if (Math.abs(v - p.cell.answer) > 1e-9) bad(`${p.cell.answer}, not ${v}`); } }
  if (p.type === 'mass') { const m = /cell (\w\w)\(s\).*?\| (\w\w)\(s\), (?:the (\w+) strip gets (\S+) g (\w+)|(\S+) mol)/.exec(T), a = TABLE[bySym(m[1])], c = TABLE[bySym(m[2])], e = m[6] ? +m[6] : +m[4] / (m[5] === 'lighter' ? a : c)[3] * (m[5] === 'lighter' ? a : c)[1], o = m[6] || m[5] === 'heavier' ? a : c; if (!close(p.cell.answer, e / o[1] * o[3], 0.006)) bad(`${p.cell.answer}, not ${e / o[1] * o[3]}`); if (E(bySym(m[1])) > E(bySym(m[2]))) bad('that cell would not run'); }
  if (p.type === 'stop') { const m = /has a (\S+) g (\w+) strip.*and (\d+) mL of (\S+) M (\w\w)/.exec(T), a = TABLE[m[2]], c = TABLE[bySym(m[5])]; let give = +m[1] / a[3] * a[1], take = m[3] / 1000 * m[4] * c[1]; const step = Math.min(give, take) / 500; let i = 0; while (give > step && take > step && i++ < 9000) { give -= step; take -= step; } const k = give <= step && take <= step * 5 || take <= step && give <= step * 5 ? 'both' : give <= step ? 'strip' : 'ion'; if (k !== p.answer) bad(`key ${p.answer}, counting gives ${k}`); }
  if (p.type === 'build') {
    const R = arr(X.RUNGS).map(bySym); let ok = 0; if (!X.check(p, p.way).ok) bad('the shown answer is wrong'); if (!X.check(p, [null, 'Zn']).blank) bad('half an answer is graded');
    for (const l of R) for (const r of R) {
      const g = X.check(p, [TABLE[l][0], TABLE[r][0]]); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); let yes = false;
      if (l !== r) { const lo = E(l) < E(r) ? l : r, hi = lo === l ? r : l, v = (E(hi) - E(lo)).toFixed(2), said = (/(\d\.\d\d) V/.exec(T) || [])[1];
        const at = (/(?:dissolves|grows) on the (left|right)/.exec(T) || [])[1], fits = n => !at || at === (n === l ? 'left' : 'right'); if (p.ask === 'give') yes = RegExp(`which ${lo} dissolves`).test(T) && v === said && fits(lo); if (p.ask === 'grow') yes = RegExp(`which ${hi} grows`).test(T) && v === said && fits(hi);
        if (p.ask === 'rxn') { const m = /runs on (\d?)(\w\w) \+ (\d?)([A-Z][a-z])(\d?)\+ → (\d?)(\w\w)(\d?)\+ \+ (\d?)(\w\w), with the anode on the (left|right)/.exec(T); if ((m[3] || 1) * (m[5] || 1) !== (m[6] || 1) * (m[8] || 1) || m[1] !== m[6] || m[3] !== m[9]) bad('that equation is not balanced'); yes = bySym(m[2]) === lo && bySym(m[4]) === hi && m[11] === (lo === l ? 'left' : 'right'); }
        if (p.ask === 'min') { const m = /Use (\w+) as the (\w+)/.exec(T); yes = m[2] === 'anode' ? lo === m[1] && !R.some(x => E(x) > E(lo) && E(x) < E(hi)) : hi === m[1] && !R.some(x => E(x) < E(hi) && E(x) > E(lo)); } if (p.ask === 'dir') yes = v === said && /from left to right/.test(T) === (lo === l); if (p.ask === 'volt') yes = T.includes(lo) && T.includes(hi) && /on the left/.test(T) === (hi === l);
        if (p.ask === 'max') { const m = /Use (\w+) as the (\w+)/.exec(T); yes = m[2] === 'anode' ? lo === m[1] && R.every(x => E(x) <= E(hi)) : hi === m[1] && R.every(x => E(x) >= E(lo)); } }
      if (yes !== g.ok) bad(`${l}, ${r}: ${g.ok ? 'accepted' : 'refused'}`); ok += g.ok;
    } if (ok < 1 || ok > 4) bad(`${ok} of 36 cells are right`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('galvanic-cell-lab');
  if (data.slug !== 'galvanic-cell-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const at = {}; for (const c of data.contexts || []) { if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`); for (const t of c.types || []) at[t] = c.topic; }
  for (const m of X.METALS) { const t = TABLE[m.name]; if (!t || t[0] !== m.k || t[1] !== m.n || t[2] !== m.E || t[3] !== m.M) errs.push(`the table entry of ${m.name}`); }
  for (const t of X.TYPES) {
    if (!at[t.value]) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (p.topic !== at[t.value]) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
