/* Validator for bio/data/tools/hardy-weinberg-drift.json (simulator).
   Checks the data's shape, every stimulus question and the mini FRQ, then the
   science through the model itself (ApBioMath.popgen): a very large
   population with no forces stays at Hardy-Weinberg; complete selection
   against aa follows q/(1 + tq); heterozygote advantage settles at
   s_aa/(s_AA + s_aa); mutation settles at v/(u + v); migration pulls p to
   the migrants' p; inbreeding F lowers heterozygotes to 2pq(1 − F); drift
   is unbiased, reproducible from its seed, and fixes alleles sooner in small
   populations; a bottleneck shrinks the population only while it lasts.
   Every number in the stimulus tables (seeded runs included) and the numeric
   answer is recomputed from the model.
   Tools v2 (2026-12-22, docs/tools-v2-bio-hardy-weinberg-drift-brief.md): Predict the population (kind hwd), every
   context drawn 300 times, every key recomputed here from its own formula (not the page's solver), with floors on
   distinct problems and distinct answers per kind; Explore's words block. */
import { runtime, base, question, frq, topicOk } from './_shared.mjs';

/* Floors (300 draws a context, 2026-12-22). force: 18 scenes, each with its own second question in a new order. */
export const FLOORS = {
  problems: { sel: 200, flow: 250, mate: 180, het: 120, found: 120, force: 100 },
  answers: { sel: 120, flow: 250, mate: 100, het: 30, found: 50, force: 15 }
};
const WHAT = { 'Genetic drift': 0, 'Natural selection': 1, 'Gene flow': 2, 'Non-random mating': 3, 'Mutation': 4 };
/* every force has at least two scenes whose second part asks something different (2026-12-22) */
/* Each draw's keys, recomputed by hand: one generation of selection from p², 2pq, q²; the island model; the
   inbreeding genotypes; q* = s / (s + t); (1 − q)^(2n). */
export function checkPractice(data, n, map) {
  const { M, P } = runtime(), errs = [], seen = {}, ans = {}, near = (a, b, t) => Math.abs(a - b) <= t;
  const ids = new Set(), pos = {};
  for (const c of (data.practice && data.practice.contexts) || []) {
    if (!c.id || ids.has(c.id)) errs.push(`practice ${c.id}: missing or duplicate id`); ids.add(c.id);
    if (map !== undefined && !topicOk(c.topic, map)) errs.push(`practice ${c.id}: unknown topic`);
    for (let s = 1; s <= n; s++) {
      const x = P.generate.hwd(M.rng(s * 7919 + c.id.length), c), sol = P.solve.hwd(x), pt = sol.parts, w = `practice ${c.id} draw ${s}`;
      if (/\{\w+\}/.test(x.text)) errs.push(`${w}: a {placeholder} was left unfilled`);
      const key = pt.map(q => q.type === 'num' ? q.answer : q.correct);
      if (x.ask === 'sel') {
        const p = x.p, q = 1 - p, wv = x.wv, mean = p * p * wv[0] + 2 * p * q * wv[1] + q * q * wv[2], q1 = (p * q * wv[1] + q * q * wv[2]) / mean;
        if (!near(pt[0].answer, q1, 0.0006)) errs.push(`${w}: q′ ${pt[0].answer}, by hand ${q1.toFixed(4)}`);
        const dir = q1 < q - 1e-9 ? 1 : q1 > q + 1e-9 ? 0 : 2;
        if (pt[1].correct !== dir) errs.push(`${w}: the direction key is wrong`);
        if (x.rec ? !(wv[2] < 1 && wv[0] === 1) : !(wv[0] < 1 && wv[0] === wv[1])) errs.push(`${w}: the fitnesses do not match the phenotype selected against`);
      } else if (x.ask === 'flow') {
        const p1 = (1 - x.m) * x.p + x.m * x.pm, pt2 = x.pm + (x.p - x.pm) * Math.pow(1 - x.m, x.t);
        if (!near(pt[0].answer, p1, 0.0006) || !near(pt[1].answer, pt2, 0.0006)) errs.push(`${w}: gene flow keys ${key}, by hand ${p1.toFixed(4)}, ${pt2.toFixed(4)}`);
      } else if (x.ask === 'mate') {
        const q = 1 - x.p, het = 2 * x.p * q * (1 - x.F), AA = x.p * x.p * (1 - x.F) + x.p * x.F;
        if (!near(pt[0].answer, het, 0.0006) || !near(pt[1].answer, AA, 0.0006) || pt[2].correct !== 2) errs.push(`${w}: inbreeding keys ${key}`);
      } else if (x.ask === 'het') {
        const qs = x.s / (x.s + x.t);
        if (!near(pt[0].answer, qs, 0.0006) || pt[1].correct !== 0) errs.push(`${w}: heterozygote advantage keys ${key}, by hand ${qs.toFixed(4)}`);
        if (!(x.s > 0 && x.t > 0)) errs.push(`${w}: both homozygotes must be less fit than Aa`);
      } else if (x.ask === 'found') {
        const none = Math.pow(1 - x.q, 2 * x.n), r = 1 / (2 * x.n) / x.q, cmp = r >= 2 - 1e-9 ? 0 : r <= 0.5 + 1e-9 ? 2 : r >= 0.8 && r <= 1.25 ? 1 : -1;
        if (!near(pt[0].answer, none, 0.0006)) errs.push(`${w}: founders key ${pt[0].answer}, by hand ${none.toFixed(4)}`);
        if (cmp < 0) errs.push(`${w}: one copy in 2n against q is a borderline comparison (ratio ${r.toFixed(2)})`);
        else if (pt[1].correct !== cmp) errs.push(`${w}: the comparison key is wrong`);
      } else if (x.ask === 'force') {
        // review 2026-12-22: the second part is the scene's own question; its key is the scene's authored answer, the
        // scene's text must not contain it, and its place changes from draw to draw
        const sc = c.scenes.find(z => z.id === x.sc), right = sc && P.fill(sc.what.options[sc.what.correct], x.vv || {});
        if (!(x.force in WHAT)) errs.push(`${w}: unknown force ${x.force}`);
        else if (pt[0].options[pt[0].correct] !== x.force || !sc || pt[1].options[pt[1].correct] !== right || pt[1].options.length !== sc.what.options.length) errs.push(`${w}: the force and what it changes do not match`);
        if (right && x.text.toLowerCase().includes(right.toLowerCase())) errs.push(`${w}: the scene states the answer to its second part`);
        if (/\{\w+\}/.test(pt[1].label + pt[1].options.join(' '))) errs.push(`${w}: a {placeholder} was left unfilled in the second part`);
        (pos[x.sc] = pos[x.sc] || new Set()).add(pt[1].correct);
      } else errs.push(`${w}: unknown ask ${x.ask}`);
      (seen[x.ask] = seen[x.ask] || new Set()).add(x.text);
      (ans[x.ask] = ans[x.ask] || new Set()).add(JSON.stringify(key));
    }
  }
  for (const k in pos) if (pos[k].size < 3) errs.push(`practice force ${k}: the second part's answer sits in only ${pos[k].size} places`);
  const count = {}, answers = {};
  for (const k in seen) { count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}

const SLUG = 'hardy-weinberg-drift';
const NOFORCE = { p0: 0.5, N: 0, gens: 50, reps: 1, seed: 1, w: [1, 1, 1], u: 0, v: 0, m: 0, pm: 0.5, F: 0, event: null };

/* The rows a table's "check" spec gives (also used to write the tables). */
export function expectedRows(ck, M) {
  const G = M.popgen, f = (x, d) => M.fixed(x, d);
  if (ck.x === 'fates') return ck.rows.map(r => { const s = G.simulate({ ...ck.base, ...r.set }).fates; return [...r.cells, String(s.fixed), String(s.lost), String(s.poly)]; });
  if (ck.x === 'course') {
    const run = G.simulate({ ...ck.base, reps: 1 }).reps[0];
    return ck.times.map(t => [String(t), ...ck.fields.map(k => f(k === 'p' ? run.p[t] : k === 'q' ? 1 - run.p[t] : k === 'AA' ? run.g[t][0] : k === 'Aa' ? run.g[t][1] : run.g[t][2], ck.d))]);
  }
  if (ck.x === 'geno') {
    const chis = ck.pops.map(c => { const run = G.simulate({ ...c, reps: 1 }).reps[0]; return G.chi(run.g[ck.gen], run.n[ck.gen]); });
    return ['AA', 'Aa', 'aa'].map((name, i) => [name, ...[].concat(...chis.map(x => [String(x.obs[i]), f(x.exp[i], ck.d)]))]);
  }
  throw new Error(`unknown check x "${ck.x}"`);
}
export function chiOf(ck, k, M) {
  const c = ck.pops[k], run = M.popgen.simulate({ ...c, reps: 1 }).reps[0];
  return M.popgen.chi(run.g[ck.gen], run.n[ck.gen]);
}

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, SLUG, map, errs, 'simulator');
  const G = M.popgen, near = (a, b, t) => Math.abs(a - b) <= t;
  const D = data.defaults;
  if (!D) { errs.push('no "defaults"'); return errs; }
  for (const k of ['p0', 'N', 'gens', 'reps', 'seed', 'u', 'v', 'm', 'pm', 'F']) if (typeof D[k] !== 'number') errs.push(`defaults.${k} must be a number`);
  if (!Array.isArray(D.w) || D.w.length !== 3) errs.push('defaults.w must be [wAA, wAa, waa]');
  if (!Array.isArray(data.sizes) || !data.sizes.includes(0) || data.sizes.some(n => !Number.isInteger(n) || n < 0 || n > 2000)) errs.push('"sizes" must be whole numbers up to 2000, with 0 for a very large population');
  for (const p of data.presets || []) {
    if (!p.id || !p.label || !p.set) errs.push(`preset ${p.id}: id, label and set are required`);
    for (const k of Object.keys(p.set || {})) if (!(k in D) && k !== 'event') errs.push(`preset ${p.id}: unknown setting "${k}"`);
  }
  // Hardy-Weinberg: no forces, very large population
  const hw = G.simulate({ ...NOFORCE, p0: 0.3 }).reps[0];
  if (!hw.p.every(p => near(p, 0.3, 1e-12)) || !near(hw.g[50][1], 2 * 0.3 * 0.7, 1e-12)) errs.push('with no forces a very large population must stay at p and at p², 2pq, q²');
  // selection against aa: q_t = q0 / (1 + t q0)
  const sel = G.simulate({ ...NOFORCE, w: [1, 1, 0] }).reps[0];
  if (![1, 5, 20, 50].every(t => near(1 - sel.p[t], 0.5 / (1 + 0.5 * t), 1e-9))) errs.push('complete selection against aa must follow q/(1 + tq)');
  // heterozygote advantage
  const het = G.simulate({ ...NOFORCE, p0: 0.1, gens: 300, w: [0.8, 1, 0.6] }).reps[0];
  if (!near(het.p[300], 0.4 / 0.6, 1e-3)) errs.push('heterozygote advantage must settle at s_aa / (s_AA + s_aa)');
  // mutation and migration equilibria
  const mu = G.simulate({ ...NOFORCE, p0: 0.9, gens: 300, u: 0.02, v: 0.01 }).reps[0];
  if (!near(mu.p[300], 1 / 3, 1e-3)) errs.push('mutation must settle at v / (u + v)');
  const mig = G.simulate({ ...NOFORCE, p0: 0.9, gens: 300, m: 0.05, pm: 0.2 }).reps[0];
  if (!near(mig.p[300], 0.2, 1e-3)) errs.push('migration must pull p to the migrants\' p');
  const inb = G.simulate({ ...NOFORCE, p0: 0.4, F: 0.25 }).reps[0];
  if (!near(inb.g[10][1], 2 * 0.4 * 0.6 * 0.75, 1e-12) || !near(inb.p[10], 0.4, 1e-12)) errs.push('inbreeding must lower heterozygotes to 2pq(1 − F) without changing p');
  // drift: reproducible, unbiased, faster in small populations
  const dr = { ...NOFORCE, N: 20, gens: 30, reps: 200, seed: 99 };
  const a = G.simulate(dr), b = G.simulate(dr);
  if (JSON.stringify(a.reps.map(r => r.p)) !== JSON.stringify(b.reps.map(r => r.p))) errs.push('the same seed must give the same run');
  const meanP = a.reps.reduce((s, r) => s + r.p[30], 0) / a.reps.length;
  if (!near(meanP, 0.5, 0.06)) errs.push(`drift must not push p one way (mean p ${meanP.toFixed(3)})`);
  const lost = n => { const f = G.simulate({ ...dr, N: n, gens: 100, reps: 100 }).fates; return f.fixed + f.lost; };
  if (!(lost(10) > lost(50) && lost(50) > lost(500))) errs.push('drift must fix or lose alleles sooner in smaller populations');
  const more = G.simulate({ ...dr, reps: 210 });
  if (JSON.stringify(more.reps.slice(0, 200).map(r => r.p)) !== JSON.stringify(a.reps.map(r => r.p))) errs.push('adding replicates must not change the earlier ones');
  const bot = G.simulate({ ...NOFORCE, N: 500, gens: 20, reps: 1, seed: 5, event: { gen: 5, size: 4, len: 2 } }).reps[0];
  if (!(bot.n[4] === 500 && bot.n[5] === 4 && bot.n[6] === 4 && bot.n[7] === 500)) errs.push('a bottleneck must last exactly its length');
  // the stimulus tables, recomputed from the model
  for (const [sid, s] of Object.entries(data.stimuli || {})) for (const t of s.tables || []) {
    if (!t.check) { errs.push(`${sid}: every table needs a "check" spec`); continue; }
    let want;
    try { want = expectedRows(t.check, M); } catch (e) { errs.push(`${sid}: ${e.message}`); continue; }
    if (t.rows.length !== want.length) { errs.push(`${sid} "${t.caption}": ${t.rows.length} rows, the check gives ${want.length}`); continue; }
    want.forEach((row, i) => row.forEach((v, j) => {
      if (t.rows[i][j] !== v) errs.push(`${sid} "${t.caption}": row ${i + 1} column ${j + 1} says ${t.rows[i][j]}, the model gives ${v}`);
    }));
  }
  const qids = new Set();
  for (const q of data.questions || []) question(q, SLUG, map, data.stimuli, errs, qids);
  const n = (data.questions || []).length;
  if (n < 3 || n > 5) errs.push(`a simulator has 3-5 stimulus questions (${n})`);
  // the numeric item: χ² for population Q in Table 3; both df give the same decision
  const q4 = (data.questions || []).find(q => q.id === `${SLUG}:hwe:4`);
  const t3 = data.stimuli && data.stimuli['hw-s1'] && data.stimuli['hw-s1'].tables[2];
  if (q4 && t3) {
    const x = chiOf(t3.check, 1, M), p = chiOf(t3.check, 0, M);
    if (Math.abs(q4.numeric.answer - Number(M.fixed(x.chi2, q4.numeric.decimals))) > 1e-9) errs.push(`${SLUG}:hwe:4: answer ${q4.numeric.answer}, Table 3 gives ${M.fixed(x.chi2, q4.numeric.decimals)}`);
    if (x.reject1 !== x.reject2 || p.reject1 !== p.reject2) errs.push('Table 3: df 1 and df 2 must give the same decision (needs-author hw-chi-square-df)');
    if (!x.reject2 || p.reject2) errs.push('Table 3: population Q must depart from Hardy-Weinberg and population P must not');
    if (x.small || p.small) errs.push('Table 3: an expected count is below 5');
  }
  if (!data.frq) errs.push('a simulator ends with a mini FRQ'); else frq(data.frq, SLUG, map, errs);
  const pr = checkPractice(data, 300, map);
  errs.push(...pr.errs.slice(0, 20));
  if (data.practice) for (const k in FLOORS.problems) {
    if (!(pr.count[k] >= FLOORS.problems[k])) errs.push(`Predict the population too thin in ${k}: ${pr.count[k]} problems (floor ${FLOORS.problems[k]})`);
    if (!(pr.answers[k] >= FLOORS.answers[k])) errs.push(`Predict the population too thin in ${k}: ${pr.answers[k]} answer sets (floor ${FLOORS.answers[k]})`);
  }
  const EX = data.explore;
  if (!EX) errs.push('no "explore" block');
  else for (const k of ['drift', 'sel', 'flow', 'mate']) if (!EX.tabs?.[k] || !EX.purpose?.[k]) errs.push(`explore: tab ${k} needs a name and a purpose line`);
  if (!(data.sizes || []).includes(4) || !(data.sizes || []).includes(1000)) errs.push('"sizes" must run from 4 to 1000 (the shoreline)');
  return errs;
}
