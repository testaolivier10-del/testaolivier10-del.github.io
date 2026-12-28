/* Validator for evolution/data/tools/breeder-lab.json (Breeder Lab), run by check-evolution-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from its numbers (with the
   course's own recipes in EvoCalc, a least squares line through the drawn points, or a harvest counted pair by pair). */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
export const slope = pts => { const mx = avg(pts.map(p => p[0])), my = avg(pts.map(p => p[1])); return pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0); };

/* A harvest counted from the 40 drawn pairs: who is right of the fence, what they weigh, what their young weigh. */
export function harvestOf(X, f, c) { const H = X.harvest(f, c), all = H.pairs.map(p => [p.x, p.y]), kept = all.filter(p => p[0] > H.fence); return { H, all, kept, S: avg(kept.map(p => p[0])) - avg(all.map(p => p[0])), R: avg(kept.map(p => p[1])) - avg(all.map(p => p[1])), b: slope(all) }; }

export function recheck(p, w, errs) {
  const { model: X, Calc } = runtime('breeder-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  const typed = (key, forms) => {
    if (!near(p.key, key, 1e-6 * Math.max(1, Math.abs(key)))) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(key), ...(forms || []), String(key).replace('-', '−')]) if (!X.check(p, s).ok) bad(`${s} is graded wrong (key ${key})`);
    if (!X.check(p, ' ').blank) bad('an empty box is graded'); for (const d of [3 * p.tol, -3 * p.tol]) if (X.check(p, String(key + d)).ok) bad('a wrong number is graded right');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  };
  if (p.pic && p.pic.lot) { const L = p.pic.lot; if (!near(slope(L.pts), p.pic.b, 1e-9)) bad('the points do not have the drawn slope'); if (L.keep) { const k = avg(L.pts.slice(0, L.keep).map(q => q[0])), out = L.pts.slice(L.keep).map(q => q[0]), worst = L.pts[L.keep - 1][0]; if (!near(k, p.xs, 0.51)) bad(`kept points average ${k}, the text says ${p.xs}`); if (out.some(x => (x - worst) * p.pic.dir > 0)) bad('the fence is not between kept and not kept'); } }
  if (p.type === 'next') { const S = (p.xs - p.m) / (p.one ? 2 : 1), R = Calc.response(p.h, S); typed(p.ask === 'R' ? R : p.m + R, [(p.ask === 'R' ? R : p.m + R).toFixed(2)]); }
  else if (p.type === 'slope') { const b = (p.p2[1] - p.p1[1]) / (p.p2[0] - p.p1[0]); if (!near(b, p.pic.b, 1e-9)) bad('the marked points are not on the line'); typed(+(p.one ? 2 * b : b).toFixed(9), [(100 * (p.one ? 2 * b : b)).toFixed(0) + '%']); }
  else if (p.type === 'real') { const S = p.rows.reduce((a, r) => a + r.s - r.m, 0), R = p.last - p.rows[0].m; typed(Calc.realizedH(R, S), [(R / S).toFixed(2)]); if (R / S <= 0) bad('a heritability below 0'); }
  else if (p.type === 'var') { if (p.ask === 've') { const tot = +/total variance of (\d+)/.exec(p.text)[1], h = +/is (0\.\d+)\./.exec(p.text)[1]; typed(tot * (1 - h)); } else { const ve = p.ask === 'even' ? p.v2 : p.ve, tot = p.va + p.vd + ve, k = p.ask === 'H' ? (p.va + p.vd) / tot : Calc.narrowH(p.va, tot); typed(k, [k.toFixed(2), k.toFixed(3)]); } }
  else if (p.type === 'plan') {
    if (p.ask === 'par') { if (!near(p.m + Calc.response(p.h, p.key - p.m), p.goal, 1e-6)) bad('these parents do not reach the goal'); typed(p.key, [p.key.toFixed(1)]); }
    else if (p.ask === 'gens') { let m = p.m, n = 0; while (Math.abs(m - p.goal) > Math.abs(p.h * p.S) / 2 && n < 50) { m += p.h * p.S; n++; } if (!near(m, p.goal, 0.06)) bad(`after ${n} generations ${m}, goal ${p.goal}`); typed(n); }
    else typed(Calc.response(p.h, p.S));
  } else if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else if (p.type === 'make') {
    const g = p.goal, ok = (f, c) => { const q = harvestOf(X, f, c); if (g.kind === 'ys') return near(20 + q.R, g.ys, 0.06); if (g.kind === 'SR') return near(q.S, g.S, 0.06) && near(q.R, g.R, 0.06); if (g.kind === 'patch') return c === g.c && q.R >= g.R - 0.005 && (f === 4 || harvestOf(X, f + 1, c).R < g.R + 0.005); return f === g.f && q.R >= g.R - 0.005 && (c === 0 || harvestOf(X, f, c - 1).R < g.R - 0.005); };
    let n = 0; for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) { const v = X.check(p, { f, c }); if (v.ok && !ok(f, c)) bad(`${f} ${c} passes and should not`); if (!v.ok && !v.why[0]) bad('no reason'); n += v.ok; } if (n !== p.ways || !n) bad(`${n} ways, says ${p.ways}`); if (!X.check(p, p.way).ok) bad('the shown answer misses'); if (X.check(p, p.start).ok) bad('the start already does it');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('breeder-lab');
  if (data.slug !== 'breeder-lab') errs.push(`slug "${data.slug}"`);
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
      if (errs.length > before) break;
    }
  }
  return errs;
}
