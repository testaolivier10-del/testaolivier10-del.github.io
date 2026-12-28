/* Validator for biochemistry/data/tools/purification-lab.json (Purification Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here a different way.

   The separate code: `spread` rebuilds every step's 24 slices from its own definition (a normal curve by its own
   formula for a column, a logistic by its own for the salt cut) without touching the tool's slices(); `tableOf`
   rebuilds specific activity, yield and fold straight from the milligrams and the units, the way the notes do it.
   So every number the tool shows is checked twice. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object/, arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t) => Math.abs(a - b) <= t;

/* ---- the model, written again from its own description */
const N = 24, AS = 4, REC = { as: 0.90, iex: 0.92, sec: 0.95, aff: 0.85 };
const norm = a => { const s = a.reduce((x, y) => x + y, 0); return a.map(x => x / s); };
const gauss = (peak, w) => norm(Array.from({ length: N }, (_, i) => Math.exp(-((i - peak) ** 2) / (2 * w * w))));
const sigm = x => 1 / (1 + Math.exp(-x));

export function center(p, step, tagged) {
  if (step.value === 'sec') { const t = Math.min(1, Math.max(0, Math.log(600 / p.native) / Math.log(60))); return { peak: 3 + 18 * t, w: 1.6, bound: true }; }
  if (step.value === 'aff') return tagged ? { peak: 19, w: 0.9, bound: true } : { peak: 2, w: 1.2, bound: false };
  const pull = step.resin === 'cation' ? p.pI - step.pH : step.pH - p.pI;
  if (pull < 0.4) return { peak: 2, w: 1.1, bound: false };
  return { peak: 7 + 15 * Math.min(1, (pull - 0.4) / 3.6), w: 1.3, bound: true };
}
export function spread(PROT, mg, step, target, tag) {
  const out = {};
  for (const id of Object.keys(mg)) {
    const p = PROT[id];
    let a;
    if (step.value === 'as') {
      const f = s => sigm((s - p.as) / 4.2), lo = f(0), hi = f(N * AS);
      a = Array.from({ length: N }, (_, i) => (f((i + 1) * AS) - f(i * AS)) / (hi - lo));
    } else {
      const q = center(p, step, id === target && tag);
      a = gauss(q.peak, q.w);
      if (step.value === 'aff' && !q.bound) { const c = gauss(19, 0.9); a = a.map((x, j) => 0.98 * x + 0.02 * c[j]); }
    }
    out[id] = a.map(x => x * mg[id] * REC[step.value]);
  }
  return out;
}
export function tableOf(rows) { // rows: [{ mg, units }], crude first
  const sa0 = rows[0].units / rows[0].mg;
  return rows.map(r => ({ sa: r.units / r.mg, keep: r.units / rows[0].units, fold: r.units / r.mg / sa0 }));
}
const mass = (mm, a, bq) => 10 ** (Math.log10(a[0]) - (mm - a[1]) * (Math.log10(a[0]) - Math.log10(bq[0])) / (bq[1] - a[1]));

/* ---- the simulator itself, step by step, against the code above */
export function checkSim(X, errs) {
  const bad = m => errs.push(`sim: ${m}`);
  for (const mix of X.MIXES) {
    const list = X.listOf(mix);
    if (list[0] !== mix.target) bad(`${mix.id}: the enzyme is not first in the list`);
    if (Math.abs(X.totalMg(mix.mg) - 800) > 1e-9) bad(`${mix.id}: ${X.totalMg(mix.mg)} mg, not 800`);
    if (mix.units !== 2400) bad(`${mix.id}: ${mix.units} units, not 2400`);
    for (const id of Object.keys(mix.mg)) if (!X.PROT[id]) bad(`${mix.id}: no protein "${id}"`);
    const cfgs = [{ value: 'as' }, { value: 'sec' }, { value: 'aff' }];
    for (const resin of ['cation', 'anion']) for (const pH of [4, 5, 6, 7, 8, 9, 10]) cfgs.push({ value: 'iex', resin, pH });
    for (const c of cfgs) {
      const step = Object.assign({}, X.stepOf(c.value), c), st = X.start(mix.id), sl = X.slices(st, step),
        want = spread(X.PROT, st.mg, step, mix.target, mix.tag);
      for (const id of Object.keys(st.mg)) {
        for (let i = 0; i < N; i++) if (!near(sl.amt[id][i], want[id][i], 1e-9)) { bad(`${mix.id} ${c.value}${c.resin || ''}${c.pH || ''} ${id} slice ${i}: ${sl.amt[id][i]} vs ${want[id][i]}`); break; }
        const got = sl.amt[id].reduce((a, b) => a + b, 0);
        if (!near(got, st.mg[id] * REC[c.value], 1e-9)) bad(`${mix.id} ${c.value} ${id}: ${got} mg off the column, expected ${st.mg[id] * REC[c.value]}`);
      }
      for (let i = 0; i < N; i++) {
        const t = Object.keys(st.mg).reduce((a, id) => a + want[id][i], 0);
        if (!near(sl.tot[i], t, 1e-9)) bad(`${mix.id} ${c.value}: total in slice ${i}`);
        if (!near(sl.tgt[i], want[mix.target][i], 1e-9)) bad(`${mix.id} ${c.value}: the enzyme in slice ${i}`);
      }
      // a pooled run of slices, then the table
      const lo = 3, hi = 12, mg = X.pool(sl, lo, hi), next = X.after(st, step, lo, hi);
      for (const id of Object.keys(st.mg)) { let s = 0; for (let i = lo; i <= hi; i++) s += want[id][i]; if (!near(mg[id], s, 1e-9)) bad(`${mix.id} ${c.value} ${id}: pooled ${mg[id]} vs ${s}`); }
      const tm = Object.keys(mg).reduce((a, id) => a + mg[id], 0);
      if (!near(X.totalMg(mg), tm, 1e-9)) bad(`${mix.id} ${c.value}: total pooled`);
      if (!near(next.units, 2400 * mg[mix.target] / mix.mg[mix.target], 1e-9)) bad(`${mix.id} ${c.value}: units ${next.units}`);
      const tb = X.table(next), mine = tableOf([{ mg: 800, units: 2400 }, { mg: tm, units: next.units }]);
      for (const k of ['sa', 'keep', 'fold']) for (let i = 0; i < 2; i++) if (!near(tb[i][k], mine[i][k], 1e-9)) bad(`${mix.id} ${c.value}: ${k} row ${i}: ${tb[i][k]} vs ${mine[i][k]}`);
      if (!near(tb[0].sa, 3, 1e-12)) bad('the crude extract is not 3.0 units/mg');
      // the names and the picture never disagree: a bound protein comes off later than a protein that washes through
      if (c.value === 'iex') for (const id of Object.keys(st.mg)) {
        const q = center(X.PROT[id], step, false);
        if (sl.bound[id] !== q.bound) bad(`${mix.id} iex ${id}: bound ${sl.bound[id]}`);
        if (q.bound && sl.peak[id] <= 2.5) bad(`${mix.id} iex ${id}: a bound protein at slice ${sl.peak[id]}`);
      }
    }
    // four steps in a row still add up
    let st = X.start(mix.id);
    for (const c of [{ value: 'as' }, { value: 'iex', resin: 'anion', pH: 8 }, { value: 'sec' }]) {
      const step = Object.assign({}, X.stepOf(c.value), c), before = st.mg[mix.target], sl = X.slices(st, step);
      st = X.after(st, step, 4, 14);
      if (st.mg[mix.target] > before + 1e-9) bad(`${mix.id}: a step gained enzyme`);
      if (st.units > 2400 + 1e-9) bad(`${mix.id}: more units than the start`);
    }
    const tb = X.table(st), mine = tableOf([{ mg: 800, units: 2400 }].concat(st.rows.map(r => ({ mg: r.mg, units: r.units }))));
    for (let i = 0; i < mine.length; i++) for (const k of ['sa', 'keep', 'fold']) if (!near(tb[i][k], mine[i][k], 1e-9)) bad(`${mix.id} chain: ${k} row ${i}`);
  }
  // the log(mass) line both ways
  for (const [k, mm] of [[66, 21], [22, 45], [38, 33]]) {
    const cal = [[66, 21], [22, 45]];
    if (!near(X.gelMm(k, cal), mm, 0.6)) errs.push(`gelMm(${k}) = ${X.gelMm(k, cal)}, expected about ${mm}`);
    if (!near(X.gelMass(mm, cal), k, 0.6)) errs.push(`gelMass(${mm}) = ${X.gelMass(mm, cal)}, expected about ${k}`);
    if (!near(X.gelMass(mm, cal), mass(mm, cal[0], cal[1]), 1e-9)) errs.push(`gelMass(${mm}) does not match the line worked out here`);
  }
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('purification-lab'), bad = m => errs.push(`${w}: ${m}`);
  p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(x => x.why), ...(p.body || []).flat()].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or Infinity');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!/[.?]$/.test(p.text.trim())) bad('the question does not end in a full stop or a question mark');
  const numeric = key => {
    if (!near(p.key, key, p.tol / 4 + 1e-9)) bad(`key ${p.key}, solved ${key}`);
    for (const [x, want] of [[p.key, true], [p.key + 0.7 * p.tol, true], [p.key + 1.4 * p.tol, false], [p.key + 9 * p.tol + 5, false]]) {
      const g = X.check(p, x.toFixed(8));
      if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${key}`);
      if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason');
    }
    for (const m of p.slips || []) { const g = X.check(p, m.value.toFixed(8)); if (g.ok || g.why[0] !== m.why) bad(`slip ${m.value} is graded right or named wrong`); }
    if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text is graded');
  };
  const options = () => {
    if (p.options.filter(o => o.key === p.answer).length !== 1 || new Set(p.options.map(o => o.key)).size !== p.options.length) bad('options');
    if (new Set(p.options.map(o => o.t)).size !== p.options.length) bad('two options read the same');
    if (!X.check(p, null).blank) bad('blank is graded');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad(`no reason for "${o.key}"`); }
  };
  if (p.type === 'table') {
    const t = tableOf(p.rows), x = t[p.row];
    numeric(p.col === 'sa' ? x.sa : p.col === 'keep' ? 100 * x.keep : x.fold);
    if (p.body.length !== p.rows.length) bad('the table shown has the wrong number of rows');
    if (p.body.filter(r => r.indexOf('?') >= 0).length !== 1) bad('exactly one cell must be hidden');
  } else if (p.type === 'units') {
    numeric(p.dA / p.eps * 1000 * p.vol / (p.samp / 1000));
  } else if (p.type === 'read') {
    options();
    const t = tableOf(p.rows), same = p.rows[0].mg === p.rows[1].mg && p.rows[0].units === p.rows[1].units,
      want = same ? 'dilute' : t[1].keep > 1 ? 'over' : t[1].keep < 0.6 && p.rows[1].mg / p.rows[0].mg > 0.85 ? 'dead' : t[1].fold > 3 ? 'good' : 'pure';
    if (p.answer !== want) bad(`the numbers say "${want}" and the answer is "${p.answer}"`);
    if (want === 'pure' && !(t[1].fold > 0.8 && t[1].fold < 1.6)) bad('"close to pure" needs units/mg barely moving');
    if (want === 'good' && !(t[1].keep > 0.6)) bad('a good step must keep the enzyme');
  } else if (p.type === 'beads') {
    options();
    const t = X.PROT[p.tgt], c = X.PROT[p.con], want = t.pI > p.pH ? 'cation' : 'anion',
      beads = want === 'cation' ? 'Negative beads' : 'Positive beads', right = p.options.filter(o => o.key === p.answer)[0];
    if (p.answer !== 'ok') bad(`the right option is keyed "${p.answer}", not "ok"`);
    if (!((t.pI - p.pH) * (c.pI - p.pH) < 0)) bad('both proteins have the same sign at that pH');
    if (p.want !== want) bad('the exchanger named does not hold the enzyme');
    if (right.t.indexOf(beads) !== 0 || right.t.indexOf('pH ' + p.pH.toFixed(1)) < 0) bad(`the right option reads "${right.t}" and should name ${beads} at pH ${p.pH.toFixed(1)}`);
    if (Math.min(Math.abs(t.pI - p.pH), Math.abs(c.pI - p.pH)) < 0.7) bad('a protein sits too near its pI');
  } else if (p.type === 'sec') {
    numeric(mass(p.v, [p.m1, p.v1], [p.m2, p.v2]));
    if (!(p.v > p.v1 && p.v < p.v2)) bad('the protein is outside the two markers');
  } else if (p.type === 'gel') {
    if (p.ask === 'build') { options();
      if (p.answer !== 'ok') bad(`the right option is keyed "${p.answer}", not "ok"`);
      const right = p.options.filter(o => o.key === p.answer)[0], words = { 2: 'Four chains: two pairs', 3: 'Six chains: three pairs' };
      if (right.t.indexOf(words[p.n]) !== 0) bad(`the right option reads "${right.t}" and should start "${words[p.n]}"`);
      if (right.t.indexOf(`${p.a} kDa joined to a ${p.z} kDa`) < 0) bad('the right option does not name the two chains');
      if (!(p.a > p.z && p.n * (p.a + p.z) > 0)) bad('the masses do not make sense'); }
    else { numeric(mass(p.d, [p.k1, p.d1], [p.k2, p.d2])); if (!(p.d > p.d1 && p.d < p.d2)) bad('the band is outside the two markers'); }
  } else if (p.type === 'pool') {
    const mix = X.mixOf(p.mix);
    if (mix.id !== p.mix) bad('unknown mixture');
    let st = X.start(p.mix);
    if (p.before) st = X.after(st, Object.assign({}, X.stepOf(p.before.value), p.before), p.before.lo, p.before.hi);
    const step = Object.assign({}, X.stepOf(p.sv), { resin: p.resin, pH: p.pH }), sl = X.slices(st, step),
      want = spread(X.PROT, st.mg, step, mix.target, mix.tag);
    const at = (lo, hi) => { let t = 0, y = 0; for (const id of Object.keys(st.mg)) for (let i = lo; i <= hi; i++) { t += want[id][i]; if (id === mix.target) y += want[id][i]; } return { keep: y / st.mg[mix.target], pure: t > 0 ? y / t : 0 }; };
    const k = at(p.key[0], p.key[1]);
    if (!(k.keep >= p.keepMin - 1e-9 && k.pure >= p.want - 1e-9)) bad(`the answer pool keeps ${k.keep} at ${k.pure} pure, asked for ${p.keepMin} and ${p.want}`);
    if (!X.check(p, { keep: k.keep, purity: k.pure }).ok) bad('the answer pool is refused');
    if (X.check(p, { keep: 1, purity: X.purity(st) }).ok) bad('pooling everything is accepted');
    if (X.check(p, { keep: p.keepMin - 0.05, purity: 1 }).ok) bad('too little enzyme is accepted');
    if (!X.check(p, {}).blank) bad('an empty pool is graded');
    // the pool asked for must be reachable and the thresholds must bite
    let best = null;
    for (let i = 0; i < N; i++) for (let j = i; j < N; j++) { const q = at(i, j); if (q.keep < p.keepMin) continue; if (!best || q.pure > best.pure) best = q; }
    if (!best || best.pure < p.want - 1e-9) bad('no pool reaches what is asked for');
    if (p.want <= X.purity(st) * 1.2) bad('the purity asked for is barely above the start');
  } else if (p.type === 'plan') {
    if (p.ask === 'chain') numeric(100 * Math.pow(p.each, p.n));
    else { options(); if (p.answer !== 'ok') bad(`the right option is keyed "${p.answer}", not "ok"`);
      for (const o of p.options) if (o.key !== 'repeat' && o.t === p.first + ' again') bad('a second option repeats the first step'); }
  } else bad('unknown kind');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('purification-lab');
  if (data.slug !== 'purification-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  checkSim(X, errs);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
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
