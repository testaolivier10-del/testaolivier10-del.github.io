/* Validator for microbiology/data/tools/mic-lab.json (MIC Lab), run by check-microbiology-content.mjs. check(data, map) ->
   problems: the frame, then 300 seeded problems of every type, each solved again here with separate code: the plate by
   stepping the diffusion equation on a radial grid (never the formula of the tool), tubes and plates by counting. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));

/* The drug in the agar after h hours: finite volumes in rings, starting from a full 6 mm disk; mg/L at the middle of ring i. */
const memo = new Map();
export function rings(D, load, h = 8, depth = 4) {
  const key = [D, h].join(); let u = memo.get(key);
  const n = 160, dr = 0.25;
  if (!u) {
    u = Array.from({ length: n }, (_, i) => (i + 0.5) * dr < 3 ? 1 / (Math.PI * 9) : 0); const steps = Math.ceil(h / (0.2 * dr * dr / D)), dt = h / steps;
    for (let k = 0; k < steps; k++) { const f = [0]; for (let i = 1; i < n; i++) f[i] = D * i * dr * (u[i] - u[i - 1]) / dr; f[n] = 0; u = u.map((v, i) => v + dt * (f[i + 1] - f[i]) / ((i + 0.5) * dr * dr)); }
    memo.set(key, u);
  }
  return u.map(v => v * 1000 * load / depth);
}
export function zoneAgain(d, mic, depth = 4) {
  const u = rings(d.D, d.load, 8, depth), dr = 0.25; if (u[0] <= mic) return 6;
  const i = u.findIndex(v => v < mic), a = Math.log(u[i - 1]), b = Math.log(u[i]), r = (i - 0.5 + (a - Math.log(mic)) / (a - b)) * dr;
  return Math.max(6, 2 * r);
}
const word = (z, S, R) => z >= S ? 'S' : z <= R ? 'R' : 'I';

export function recheck(p, w, errs) {
  const { model: X } = runtime('mic-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || ''])].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(text)) bad('a text names an option by its place');
  if (/[–—]/.test(text)) bad('a dash in a text');
  if (!/made-up/.test(p.text) && !p.tubes) bad('does not say that drugs or strains are made up');
  if (p.solution.length < 3 || p.hints.length < 2 || !SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('solution, hints, practice or level');
  if (!X.check(p, null).blank) bad('no answer is graded');
  const all = p.options ? p.options.map(o => o.key) : p.tubes.map((_, i) => i);
  if (!all.includes(p.answer) || new Set(p.options ? p.options.map(o => o.t) : all).size !== all.length) bad('options');
  for (const k of all) { const g = X.check(p, k); if (g.ok !== (k === p.answer) || (!g.ok && (!g.why[0] || g.why[0] === 'Not that one.' || BAD.test(g.why[0])))) bad(`${k} graded ${g.ok}`); }
  if (p.tubes) {
    const L = p.tubes, clear = L.map((t, i) => [t, i]).filter(([t]) => t.clear).map(([, i]) => i), mic = clear[0], cells = p.start / 10, dead = clear.filter(i => L[i].col * 1000 <= cells), mbc = dead[0];
    if (L[0].c !== 0 || L[0].clear) bad('the tube with no drug must be cloudy');
    for (let i = 2; i < 8; i++) if (L[i].c !== 2 * L[i - 1].c) bad('not a twofold row');
    if (clear.some((x, k) => x !== mic + k) || clear.at(-1) !== 7) bad('a cloudy tube above a clear one');
    if (clear.some(i => i > mic && L[i].col > L[i - 1].col)) bad('more survivors in a stronger tube');
    if (clear.some(i => { const q = L[i].col * 1000 / cells; return q > 0.85 && q < 1.5; })) bad('a count too close to the cutoff');
    if (p.type === 'mic' && p.answer !== mic) bad(`MIC tube ${mic}, key ${p.answer}`);
    if (p.type === 'mbc' && (p.answer !== mbc || mbc === mic)) bad(`MBC tube ${mbc}, key ${p.answer}`);
    if (p.type === 'kill') { const q = L[mbc].c / L[mic].c; if (p.answer !== (q <= 4 ? 'kills' : 'stops') || q !== p.ratio) bad(`ratio ${q}, key ${p.answer}`); }
    return;
  }
  for (const [i, d] of p.drugs.entries()) {
    const z = zoneAgain(d, d.mic); if (Math.abs(z - d.z) > 0.6) bad(`drug ${d.id}: zone ${d.z}, solved ${z.toFixed(2)}`);
    if (p.pair) continue; const c = X.cuts(d), a = word(d.z, c.S, c.R), b = d.mic <= d.S ? 'S' : d.mic >= d.R ? 'R' : 'I';
    if (a !== b) bad(`drug ${d.id}: the zone says ${a}, the MIC says ${b}`); if (c.S - c.R < 2) bad('no room for intermediate');
  }
  const rep = d => { const c = X.cuts(d); return word(d.z, c.S, c.R); };
  if (p.type === 'report' && rep(p.drugs.find(d => d.id === p.ask)) !== p.answer) bad('wrong report');
  if (p.type === 'pick') { const s = p.drugs.filter(d => rep(d) === 'S'); if (s.length !== 1 || s[0].id !== p.answer) bad(`${s.length} susceptible`); if (p.drugs.every(d => d.z <= s[0]?.z)) bad('the answer has the largest zone'); }
  if (p.type === 'compare') {
    const [a, b] = p.drugs; if (Math.abs(a.z - b.z) < 1) bad('equal zones');
    if (p.pair === 'strains') { if (a.load !== b.load || a.D !== b.D) bad('not the same drug'); if (p.answer !== (a.mic < b.mic ? 'one' : 'two')) bad('wrong strain'); }
    else if (p.answer !== 'none') bad('the zones do not tell');
    if (p.pair === 'depth' && !(b.z < a.z && b.mic <= a.mic && b.load === a.load / 2)) bad('the deep plate would settle it');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('mic-lab');
  if (data.slug !== 'mic-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
