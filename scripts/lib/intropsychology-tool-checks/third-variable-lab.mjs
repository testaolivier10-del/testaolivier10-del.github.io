/* Validator for intropsychology/data/tools/third-variable-lab.json (Third Variable Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every type. Each answer is found again here from the
   dots on the picture and the words of the question, never with the tool's own verdicts. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
/* Pearson's r written out from its definition */
export function pearson(l, x = 'x', y = 'y') { const a = avg(l.map(u => u[x])), b = avg(l.map(u => u[y])); let p = 0, q = 0, s = 0; for (const u of l) { p += (u[x] - a) ** 2; q += (u[y] - b) ** 2; s += (u[x] - a) * (u[y] - b); } return s / Math.sqrt(p * q); }
const num = t => +t.replace('−', '-').replace('+', '');

export function recheck(p, w, errs) {
  const { M, model: X } = runtime('third-variable-lab'), C = M.confounding, bad = m => errs.push(`${w}: ${m}`), L = [...p.pic.cloud];
  const words = [p.text, p.todo, p.pic.ax, p.pic.ay, ...p.solution, ...p.hints, ...p.options.map(o => o.t), ...p.options.filter(o => o.key !== p.answer).map(o => p.whys[o.key])];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4 || p.options.filter(o => o.key === p.answer).length !== 1) bad('not four different options with one answer');
  for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); }
  if (!X.check(p, null).blank) bad('no answer is graded');
  if (L.length !== 48 || L.some(u => !Number.isFinite(u.x) || !Number.isFinite(u.y) || Math.abs(u.x) > 2.75)) bad('the dots');
  const all = pearson(L), inside = [0, 1, 2, 3, 4].map(k => pearson(L.filter(u => u.k === k)));
  // what a coin does: the two halves after X is set for everybody
  const P = [...C.push(p.pic.cloud, 1)], gap = avg(P.filter(u => u.coin > 0).map(u => u.y)) - avg(P.filter(u => u.coin < 0).map(u => u.y)), g0 = avg(L.filter(u => u.coin > 0).map(u => u.y)) - avg(L.filter(u => u.coin < 0).map(u => u.y));
  if (L.filter(u => u.coin > 0).length !== 24 || Math.abs(g0) > 0.081) bad(`the halves do not start level (${g0})`);
  const story = Math.max(...inside.map(Math.abs)) < 0.2 ? 'third' : Math.abs(gap) < 0.1 ? 'back' : Math.max(...inside.map(Math.abs)) < 0.78 * Math.abs(all) ? 'both' : 'cause';
  if (p.type === 'mystery' || p.type === 'inside') {
    if (story !== p.kind) bad(`the picture shows ${story}, the problem says ${p.kind}`); if (Math.sign(all) !== p.sign || Math.abs(all) < 0.6) bad('the link');
    if (story === 'both' && Math.min(...inside.map(Math.abs)) < 0.25) bad('nothing clear is left');
  }
  if (p.type === 'mystery' && p.answer !== story) bad('answer');
  if (p.type === 'inside') {
    const r = inside[p.keep], key = Math.abs(r) < 0.2 ? 'zero' : Math.abs(r) < 0.78 * Math.abs(all) ? 'half' : 'same'; if (key !== p.answer) bad(`key ${p.answer}, solved ${key} (${r})`);
    if (!p.text.includes('keep only ' + p.pic.steps[p.keep])) bad('the kept step is not named'); if (Math.abs(num(/r = ([+−]?\d\.\d\d)/.exec(p.todo)[1]) - all) > 0.0051) bad('r in the text');
  }
  if (p.type === 'third') { if (Math.sign(all) !== 1 && p.sign === 1 || Math.sign(all) !== -1 && p.sign === -1) bad('the sign of the picture'); const s = /\b(fewer|less)\b/.test(p.text.split('.')[0]) ? -1 : 1; if (s !== p.sign) bad('the sentence and the sign'); }
  if (p.type === 'arrows') {
    const rs = [...p.text.matchAll(/r = ([+−]?\d\.\d\d)/g)].map(m => num(m[1])); if (rs.length !== 2 || Math.abs(rs[0] - all) > 0.0051) bad('r in the text');
    let key = Math.abs(rs[1]) < 0.12 ? 'z' : 'open'; const t = /changes in (.+?) come first, then changes in (.+?)\. Which/.exec(p.text), A = p.pic.a, B = p.pic.b;
    if (t) key = t[1] === A && t[2] === B ? 'ab' : t[1] === B && t[2] === A ? 'ba' : '?'; else if (/a coin decides/.test(p.text)) key = /Both groups end up the same/.test(p.text) ? 'ba' : 'ab';
    if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`); if (key !== 'z' && Math.abs(rs[1]) < 0.3) bad('the link that stays is weak');
    if (key === 'ba' && Math.abs(gap) > 0.1 || key === 'ab' && Math.abs(gap) < 0.4) bad('the picture would answer the coin otherwise');
  }
  if (p.type === 'claim') { const key = /a coin decides/.test(p.text) ? /both groups are the same/.test(p.text) ? 'none' : 'ab' : 'link'; if (key === 'none' && Math.abs(gap) > 0.1 || key === 'ab' && Math.abs(gap) < 0.4) bad('the picture and the coin'); if (key !== p.answer) bad('key'); const m = /r between .+? is ([+−]\d\.\d\d)|find r = ([+−]\d\.\d\d)/.exec(p.text); if (m && Math.abs(num(m[1] || m[2]) - all) > 0.0051) bad('r in the text'); }
  if (p.type === 'check') { const key = /stands? behind both/.test(p.text) ? 'z' : /other way/.test(p.text) ? 'dir' : 'cause'; if (key !== p.answer) bad('key'); const t = p.options.find(o => o.key === key).t; if (!(key === 'z' ? /^Compare only/ : key === 'dir' ? /changes first$/ : /^Let a coin/).test(t)) bad('step'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('third-variable-lab');
  if (data.slug !== 'third-variable-lab') errs.push(`slug "${data.slug}"`);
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
      recheck(p, w, errs);
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
