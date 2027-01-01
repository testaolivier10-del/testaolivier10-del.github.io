/* Validator for biostatistics/data/tools/many-tests-lab.json (Many Tests Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind, each solved again here from its words. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/, near = (a, b, t = 1e-9) => Math.abs(a - b) <= t, nums = t => (t.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(\.\d+)?/g) || []).map(Number);
export const any = (m, a = 0.05) => { let q = 1; for (let i = 0; i < m; i++) q *= 1 - a; return 1 - q; };
// how many of the sorted p-values pass, written from the definitions and not from the model
export const pass = (ps, how, a = 0.05) => { const m = ps.length; if (how === 'none') return ps.filter(p => p <= a + 1e-12).length; if (how === 'bonf') return ps.filter(p => p * m <= a + 1e-12).length; if (how === 'holm') { let k = 0; for (const p of ps) { if (p * (m - k) > a + 1e-12) break; k++; } return k; } return Math.max(0, ...ps.map((p, i) => p * m / (i + 1) <= a + 1e-12 ? i + 1 : 0)); };

export function recheck(p, w, errs) {
  const { model: X } = runtime('many-tests-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic, t = p.text.replace(/(\d),(\d{3})/g, '$1$2');
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const x of words) if (typeof x !== 'string' || !x || BAD.test(x) || POS_RE.test(x)) bad('a text is broken: ' + x);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (c.scene === 'wall' && !(c.m >= 1 && c.m <= 30)) bad(`a cabinet of ${c.m} drawers`); if (c.scene === 'field' && [c.n, c.real, c.hit, c.fake].some(x => !Number.isInteger(x) || x < 0 || x > 100) || c.hit > c.real || c.real + c.fake > c.n) bad('the field'); if (c.scene === 'bed' && c.L.some((x, i) => i && x.p < c.L[i - 1].p)) bad('the stakes are not in order');
  if (p.options) {
    if (new Set(p.options.map(x => x.t)).size !== p.options.length || p.options.length !== 3) bad('the options are not all different');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && g.why[0] === 'Look again.') bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else if (p.make) {
    const m = p.ps.length; for (let bits = 0; bits < 2 ** m; bits++) { const L = p.ps.map((_, i) => !!(bits >> i & 1)), g = X.check(p, L), right = L.every((v, i) => v === i < p.key); if (g.ok !== right || !right && !g.why[0]) bad(`marks ${L} graded wrong`); }
  } else {
    const r = String(+p.key.toPrecision(3)); if (!X.check(p, String(p.key)).ok || !X.check(p, r).ok || X.check(p, String(p.key + p.tol * 1.5 + 1e-6)).ok) bad(`the key ${p.key} is graded wrong`); if (!X.check(p, ' ').blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v) + (p.pct ? '%' : '')); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
  }
  const solve = (k, tol = 1e-9) => { if (!near(k, p.key, tol)) bad(`key ${p.key}, solved ${k}`); }, al = /α = ([\d.]+\d)/.exec(t), a = al ? +al[1] : 0.05;
  if (p.type === 'any') { if (p.back) { const T = +/alarm (\d+)% or more/.exec(t)[1] / 100; let m = 1; while (any(m, a) < T - 1e-12) m++; solve(m); if (!c.bare) bad('the cabinet gives the answer'); } else { const m = +/tests (\d+)/.exec(t)[1]; solve(100 * any(m, a), 1e-9); if (c.m !== m) bad('the cabinet'); } if (!c.blind) bad('the picture gives the answer'); }
  if (p.type === 'expect') { const m = +/tests (\d+)/.exec(t)[1], x = /\. (\d+) of them have a real/.exec(t); solve((m - (x ? +x[1] : 0)) * a, 1e-6); if (!near(c.per * 100, m)) bad('the field'); }
  if (p.type === 'mark') { const ps = c.L.map(x => x.p), how = /Bonferroni/.test(t) ? 'bonf' : /Holm/.test(t) ? 'holm' : 'bh'; if (pass(ps, how) !== p.key || String(ps) !== String(p.ps) || +/^(\d+)/.exec(t)[1] !== ps.length) bad(`${how}: ${p.key}, solved ${pass(ps, how)}`); }
  if (p.type === 'adjust') {
    if (p.kind === 'bar') { const m = +/has (\d+) tests/.exec(t)[1], q = +/α of ([\d.]+\d)/.exec(t)[1]; solve(q / m); }
    else { const ps = nums(/ are (.*?)\. W/.exec(t)[1]), m = ps.length, x = +(/which has ([\d.]+\d)/.exec(t) || /\(([\d.]+\d)\)/.exec(t))[1], i = ps.indexOf(x), h = /Holm/.test(t) ? 'holm' : /Hochberg/.test(t) ? 'bh' : 'bonf'; if (m !== +/of (\d+) herbs/.exec(t)[1] || i < 0) bad('the list'); if (p.kind === 'adj') { let v = Math.min(1, x * (h === 'bonf' ? m : m - i)); if (h === 'holm') for (let j = 0; j < i; j++) v = Math.max(v, ps[j] * (m - j)); solve(v, 1e-9); } else solve(h === 'holm' ? 0.05 / (m - i) : 0.05 * (i + 1) / m); if (c.L[c.sel].p !== x) bad('the stake'); }
  }
  if (p.type === 'which') { const k = /There is one test|once\./.test(t) ? 'none' : /\d{4}/.test(t) ? 'bh' : 'holm'; if (k !== p.answer) bad(`${p.answer}, solved ${k}`); }
  if (p.type === 'hidden') { const n = nums(t.split(', p =')[0].replace(/The (poster|flyer|abstract|report).*/, '')), g = /every pair/.test(t), m = g ? n[0] * (n[0] - 1) / 2 : n.reduce((x, y) => x * y, 1) * (/men and women/.test(t) ? 2 : 1); solve(/How many tests/.test(t) ? m : m * 0.05); if (c.m !== m || !c.bare) bad('the cabinet'); }
  if (p.type === 'share') { if (p.fdr) solve(+/rate at ([\d.]+\d)/.exec(t)[1] * +/list has (\d+)/.exec(t)[1]); else { const m = +/tests (\d+)/.exec(t)[1], r = +/correction\. (\d+) of/.exec(t)[1], q = +/chance of (\d+)%/.exec(t)[1] / 100; solve(100 * (m - r) * 0.05 / ((m - r) * 0.05 + r * q), 1e-9); } if (!c.blind) bad('the field gives the answer'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('many-tests-lab');
  if (data.slug !== 'many-tests-lab') errs.push(`slug "${data.slug}"`);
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
