/* Validator for sociology/data/tools/third-variable-lab.json (Third Variable Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by counting the
   eighty people one by one (tally below), never with the tool's own percents. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;

/* The people themselves: n and yes for any crowd and any group ('' = both). */
export function tally(X, st) {
  const P = plain(X.people(st)), pick = (x, z) => { const L = P.filter(p => (x === '' || p.x === x) && (z === '' || p.z === z)); return { n: L.length, y: L.filter(p => p.y).length }; };
  const pc = (x, z) => { const c = pick(x, z); return c.y / c.n * 100; };
  return { P, pick, pc, out: pc(1, '') - pc(0, ''), in: z => pc(1, z) - pc(0, z) };
}
export const verdictOf = (o, e) => near(o, e) ? 'same' : near(e, 0) ? 'gone' : near(o, 0) ? 'hidden' : o * e < 0 ? 'turned' : Math.abs(e) < Math.abs(o) ? 'less' : 'more';
const legal = st => [st.a, st.b].every(v => v >= 5 && v <= 35 && v % 5 === 0) && [0, 1].every(x => st.r[x].every(v => v >= 0 && v <= 100 && v % 20 === 0));

export function recheck(p, w, errs) {
  const { model: X } = runtime('third-variable-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.why), p.c.x1, p.c.x0, p.c.s1, p.c.s0, p.c.y, p.c.z0, p.c.z1];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level'); if (!['in', 'out'].includes(p.view) || !['in', 'out'].includes(p.then)) bad('view');
  for (const st of [p.st, p.after].filter(Boolean)) if (!legal(st)) bad('a square with broken people ' + JSON.stringify(st));
  const t = tally(X, p.st), n = s => Number(String(s).replace(/,/g, ''));
  if (p.table) { // the table holds the people of the picture, times k
    for (const row of p.table.rows) { const z = row[0] === X.cap(p.c.z1) ? 1 : row[0] === X.cap(p.c.z0) ? 0 : null; if (z != null) [1, 0].forEach((x, i) => { const [y, m] = row[i + 1].split(' of ').map(n), c = t.pick(x, z); if (y !== c.y * p.k || m !== c.n * p.k) bad(`table ${row}`); }); else { const f = { Yes: c => c.y, No: c => c.n - c.y, Total: c => c.n }[row[0]]; if (!f || [t.pick(1, ''), t.pick(0, ''), t.pick('', '')].some((c, i) => n(row[i + 1]) !== f(c) * p.k)) bad(`table ${row}`); } }
  }
  if (p.options) {
    if (new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.length < 4) bad('options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    let key;
    if (p.type === 'base') { const inZ = p.text.includes(`“${p.c.z1}”`) ? 1 : 0, sx = p.text.includes(p.c.x1 + ' in it') || p.text.includes(`<b>${p.c.x1}</b> are`) ? 1 : 0; key = { col: () => t.pc(1, ''), col0: () => t.pc(0, ''), row: () => t.pick(1, '').y / t.pick('', '').y * 100, cell: () => t.pc(sx, inZ), mix: () => t.pick(sx, inZ).n / 40 * 100 }[p.ask](); }
    else if (p.type === 'gap') key = p.ask === 'out' ? t.out : p.ask === 'in' ? t.in(p.z) : tally(X, p.after).out;
    else if (p.type === 'std') { const f = x => [...Array(100)].reduce((s, _, i) => s + t.pc(x, i < p.w ? 1 : 0), 0) / 100; key = p.ask === 'one' ? f(p.x) : f(1) - f(0); if (!p.text.includes(`${p.w}% of the people are in the group “${p.c.z1}”`)) bad('the weight in the text'); }
    if (!near(p.key, key)) bad(`${p.ask} ${p.key}, counted ${key}`);
    const r = Math.round(p.key * 10) / 10; for (const s of [String(r), String(r).replace('-', '−'), ` ${Math.round(p.key)} `, r + (p.unit === 'percent' ? '%' : ' points')]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const d of [2, -2]) if (X.check(p, String(p.key + d)).ok) bad('a wrong number is graded right'); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  }
  if (p.type === 'what') { if (verdictOf(t.out, t.in(0)) !== p.answer || !near(t.in(0), t.in(1))) bad(`says ${p.answer}, counted ${t.out} and ${t.in(0)}`); if (!p.text.startsWith(`${X.pc(t.pc(1, ''))} of the ${p.c.x1}`)) bad('the percents in the text'); }
  if (p.type === 'third' || p.type === 'story') { if (verdictOf(t.out, t.in(0)) !== 'gone' || t.out < 5) bad('the picture must show a gap that the third variable makes'); }
  if (p.type === 'third' && !p.text.includes(`${X.pc(t.pc(1, ''))} against ${X.pc(t.pc(0, ''))}`)) bad('the percents in the text');
  if (p.type === 'third') { const t = k => p.options.find(o => o.key === k).t; if (!p.c.two.includes(t(p.answer)) || !p.c.a.includes(t('a')) || !p.c.b.includes(t('b')) || p.c.no !== t('no')) bad('the key is not tied to both things'); }
  if (p.type === 'story') { const lot = /\blots?\b|by lot/.test(p.text), sm = /Only \d+ |first survey had \d+ /.test(p.text), same = /come out the same|No gap was left/.test(p.text), want = lot ? 'cause' : sm ? 'chance' : same ? 'z' : 'back'; if (want !== p.answer) bad(`the clue says ${want}, the key ${p.answer}`); if (p.answer === 'chance' && !near(tally(X, p.after).out, 0)) bad('the second survey still has a gap'); if ((p.then === 'in') !== (p.answer === 'z')) bad('the halls open for the wrong story'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('third-variable-lab');
  if (data.slug !== 'third-variable-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
