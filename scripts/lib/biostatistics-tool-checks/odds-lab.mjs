/* Validator for biostatistics/data/tools/odds-lab.json (Odds Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind, each solved again here from the words of the text. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/, near = (a, b, t = 1e-9) => Math.abs(a - b) <= t, nums = t => (t.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(\.\d+)?/g) || []).map(Number);
const odds = p => p / (1 - p), prob = o => o / (1 + o);
export const table = (a, n1, c, n0) => ({ rr: a / n1 / (c / n0), or: a * (n0 - c) / ((n1 - a) * c) });

export function recheck(p, w, errs) {
  const { model: X } = runtime('odds-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic, t = c.t;
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const x of words) if (typeof x !== 'string' || !x || BAD.test(x) || POS_RE.test(x)) bad('a text is broken: ' + x);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  for (const q of [t, c.after]) if (q && [q.a, q.b, q.c, q.d].some(x => !Number.isInteger(x) || x < 0 || x > 200)) bad('a bird is cut in pieces: ' + JSON.stringify(q));
  if (p.options) {
    if (new Set(p.options.map(x => x.t)).size !== p.options.length || p.options.length !== (p.type === 'move' ? 3 : 4)) bad('the options are not all different');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && g.why[0] === 'Look again.') bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    const r = p.pct ? String(+p.key.toFixed(1)) : p.key.toFixed(p.key < 0.1 ? 3 : 2); if (!X.check(p, String(p.key)).ok || !X.check(p, r).ok || X.check(p, String(p.key + p.tol * 1.5 + 1e-4)).ok) bad(`the key ${p.key} is graded wrong`); if (p.pct && (!X.check(p, r + '%').ok || p.key > 1 && !X.check(p, String(p.key / 100)).ok)) bad('a percent typed another way'); if (!X.check(p, ' ').blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v) + (p.pct ? '%' : '')); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
  }
  const N = nums(p.text), solve = (k, tol = 1e-9) => { if (!near(k, p.key, tol)) bad(`key ${p.key}, solved ${k}`); };
  if (p.type === 'conv') { if (p.back) { const [, a, b] = /are (\d+) to (\d+)/.exec(p.text).map(Number), n = N[0]; solve(100 * a / (a + b)); if (!near(c.after.a / n, a / (a + b)) || c.after.a + c.after.b !== n) bad('the flock'); } else { const [n, x] = N; solve(x / (n - x)); if (t.a !== x || t.b !== n - x) bad('the flock'); } }
  if (p.type === 'table') { const [n1, n0, a, k] = N, m = table(a, n1, k, n0); solve(/odds ratio\?/.test(p.text) ? m.or : m.rr); if (t.a !== a || t.a + t.b !== n1 || t.c !== k || t.c + t.d !== n0) bad('the flocks'); }
  if (p.type === 'back') { const or = +/odds ratio of ([\d.]+)/.exec(p.text)[1], p0 = +/(\d+)% /.exec(p.text)[1] / 100, p1 = prob(or * odds(p0)); solve(/risk ratio\?/.test(p.text) ? p1 / p0 : 100 * p1); if (!c.hide[0] || c.after.a !== Math.round(100 * p1) || t.c !== Math.round(100 * p0)) bad('the flocks'); }
  if (p.type === 'head') { const or = +/ is ([\d.]+) for /.exec(p.text)[1], m = /(\d+) in ([\d,]+) /.exec(p.text), p0 = m && +m[1] / +m[2].replace(',', ''), rr = m && prob(or * odds(p0)) / p0, k = !m ? 'cant' : Math.abs(rr / or - 1) < 0.045 ? 'ok' : Math.abs(rr / or - 1) > 0.1 ? 'no' : 'unclear'; if (k !== p.answer) bad(`headline ${p.answer}, solved ${k} (${rr} and ${or})`); if (k === 'no' && !near(+/about ([\d.]+)/.exec(p.options.find(o => o.key === 'no').t)[1], rr, 0.0051)) bad('the right number'); if (!c.hide[0]) bad('the picture gives it away'); }
  if (p.type === 'may') { const cs = /^A team picks \d+ \w+ that (?!.*watches them)/.test(p.text), k = cs ? 'or' : 'both'; if (k !== p.answer || c.cases !== cs) bad(`the design: ${p.answer}, solved ${k}`); const n = N; if (cs ? t.a !== n[2] || t.b !== n[3] || t.a + t.c !== n[0] || t.b + t.d !== n[1] : /^Lots/.test(p.text) ? t.a !== n[2] || t.a + t.b !== n[0] || t.c !== n[3] || t.c + t.d !== n[4] || n[0] + n[4] !== n[1] : t.a !== n[2] || t.a + t.b !== n[0] || t.c !== n[3] || t.c + t.d !== n[1]) bad('the flocks are not those of the text'); }
  if (p.type === 'move') {
    if (/shore/.test(p.text)) { const [a, b] = [...p.text.matchAll(/(\d+)%/g)].map(m => +m[1] / 100), or = +/ is (\d+)\. Compare/.exec(p.text)[1], f = q => prob(or * odds(q)) / q, k = Math.abs(Math.log(f(b))) < Math.abs(Math.log(f(a))) ? 'near' : 'far'; if (k !== p.answer) bad(`${p.answer}, solved ${k}`); }
    else { const k0 = +/with (\d+) that did not/.exec(p.text)[1] / 20, k1 = +/picked (\d+) healthy/.exec(p.text)[1] / 20, a = +/(\d+) of the 20 /.exec(p.text)[1], q = k => ({ or: a * 16 * k / (4 * k * (20 - a)), r: a / (a + 4 * k) }), x = q(k0), y = q(k1), k = /the odds ratio\?/.test(p.text) ? near(x.or, y.or) ? 'same' : 'x' : /the share of ill/.test(p.text) ? y.r < x.r ? 'down' : 'up' : 'same'; if (k !== p.answer) bad(`${p.answer}, solved ${k}`); if (t.a !== a || t.b !== 4 * k0 || c.after.b !== 4 * k1 || t.d !== 16 * k0) bad('the flocks'); }
  }
  if (p.type === 'logit') { const b = +/ is (−?[\d.]+\d)/.exec(p.text)[1].replace('−', '-'), k = /for each day/.test(p.text) ? +/for (\d+) more days/.exec(p.text)[1] : 1; solve(Math.exp(b * k)); if (c.after.a !== Math.round(100 * prob(Math.exp(b * k) * 0.25)) || t.c !== 20) bad('the flocks'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('odds-lab');
  if (data.slug !== 'odds-lab') errs.push(`slug "${data.slug}"`);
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
