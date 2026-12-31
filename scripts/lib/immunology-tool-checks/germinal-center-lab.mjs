/* Validator for immunology/data/tools/germinal-center-lab.json (Germinal Center Lab), run by
   check-immunology-content.mjs. check(data, map) -> problems: the frame, then the model against every claim the
   tool's "?" sheet makes (the landscape the mutations are drawn from, the rate, the ceiling, and what each of the
   five cases does), then 300 seeded problems of every type, each solved again here with separate code.

   The model is stochastic, so this file never re-runs its draw order: it measures the model the way a reader would,
   over many seeds, and it re-derives every problem's answer from the numbers in the problem's own text. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;

/* Every number the "?" sheet promises, checked against the model as the page runs it. */
export function modelErrs() {
  const { M, model: X } = runtime('germinal-center-lab');
  const errs = [], say = m => errs.push(m), P = X.P;

  // 1. the landscape the mutations are drawn from, measured over 200,000 draws
  const r = M.rng(99);
  let sil = 0, del = 0, enh = 0, cdr = 0, worst = 0, best = 0, broke = 0, n = 200000;
  for (let i = 0; i < n; i++) {
    const z = X.mutate(r);
    if (z.s) { sil++; continue; }
    if (z.cdr) cdr++;
    if (z.br) broke++;
    if (z.d <= -0.3) del++; else if (z.d >= 0.3) enh++;
    worst = Math.min(worst, z.d); best = Math.max(best, z.d);
  }
  const rep = n - sil;
  if (Math.abs(sil / n - P.PSILENT) > 0.01) say(`${(sil / n * 100).toFixed(1)}% of mutations are silent, the model says ${P.PSILENT * 100}%`);
  if (Math.abs(del / rep - P.PDEL) > 0.01) say(`${(del / rep * 100).toFixed(1)}% of replacements lose 0.3 log10 or more, the measured landscape gives 31.4%`);
  // an enhancing draw in the framework is scaled down, so fewer than PENH of all replacements end at or above 0.3
  if (!(enh / rep > 0.02 && enh / rep <= P.PENH + 0.005)) say(`${(enh / rep * 100).toFixed(2)}% of replacements gain 0.3 log10 or more; the landscape gives 4.3% before the framework is allowed for`);
  if (!(del / Math.max(enh, 1) >= 6 && del / Math.max(enh, 1) <= 14)) say(`${(del / enh).toFixed(1)} deleterious for every enhancing replacement; the paper says about ten`);
  if (worst < P.DWORST - 1e-9 || best > P.DBEST + 1e-9) say(`effects ran from ${worst.toFixed(2)} to ${best.toFixed(2)}, outside the measured -3.0 to +0.91`);
  if (Math.abs(cdr / rep - 0.4) > 0.01) say(`${(cdr / rep * 100).toFixed(1)}% of replacements land in a CDR, the model says 40%`);
  if (!(broke > 0.02 * rep && broke / rep < 0.12)) say(`${(broke / rep * 100).toFixed(2)}% of replacements cost 2 log10 or more and are read as a spoiled fold: that should be a tail of the measured losses, not none and not most`);

  // 2. the rate: Poisson with a mean of 700 x 1e-3 per division
  let tot = 0;
  const r2 = M.rng(5);
  for (let i = 0; i < 200000; i++) tot += X.poisson(r2, P.VBP * P.AID);
  if (Math.abs(tot / 200000 - 0.7) > 0.02) say(`the mutation rate draws ${(tot / 200000).toFixed(3)} per division, not 0.7`);

  // 3. the Kd scale and its ceiling
  if (X.kd(0) !== P.KD0) say(`a naive cell binds at ${X.kd(0)} nM, the sources give 40`);
  if (Math.abs(X.kd(P.CEIL) - 0.1) > 0.002) say(`the ceiling sits at ${X.kd(P.CEIL)} nM, the notes give about 0.1 nM`);
  if (X.kd(4) !== X.kd(P.CEIL)) say('past the ceiling a tighter receptor must gather no more');
  if (!(X.fold(1) === 10 && X.fold(2) === 100)) say('fold(g) must be 10^g up to the ceiling');

  // 4. what each of the five cases does, over five seeds each
  const med = o => { const run = X.run(o); return run.rounds[run.rounds.length - 1].med; };
  const over = (o, f) => [1, 2, 3, 4, 5].map(seed => f({ ...o, seed }));
  const scarce = over({ a: 1 }, med);
  if (!scarce.every(v => v >= 1.2)) say(`with antigen scarce the middle cell should climb well past ten times: ${scarce.map(v => v.toFixed(2)).join(', ')}`);
  if (!scarce.every(v => v <= P.CEIL)) say('no cell may pass the ceiling');
  const flood = over({ a: 10000 }, med);
  if (!flood.every(v => v < 0.1)) say(`flooded, the middle should not climb: ${flood.map(v => v.toFixed(2)).join(', ')}`);
  if (!(flood.filter(v => v < -0.03).length >= 3)) say(`flooded, the middle should drift down in most runs: ${flood.map(v => v.toFixed(2)).join(', ')}`);
  const noaid = over({ a: 1, aid: 0 }, med);
  if (!noaid.every(v => v === 0)) say(`with no AID nothing may change: ${noaid.join(', ')}`);
  const fade = over({ a: 1000, fade: 1 }, med);
  if (!fade.every(v => v >= 1)) say(`with the antigen fading affinity should climb: ${fade.map(v => v.toFixed(2)).join(', ')}`);
  for (const seed of [1, 2, 3]) {
    const run = X.run({ a: 1, help: 0.05, seed });
    const gone = run.rounds.findIndex(q => q.n === 0);
    if (!(gone > 0 && gone <= 7)) say(`with no T cell help the centre should empty within a few rounds, it emptied at ${gone}`);
    if (run.rounds[gone].med !== null) say('an empty centre must report no middle cell at all');
  }
  // the scarcer the antigen, the stricter the contest
  const byA = [10000, 1000, 100, 10, 1].map(a => med({ a, seed: 3 }));
  for (let i = 1; i < byA.length; i++) if (!(byA[i] > byA[i - 1] - 0.05)) say(`affinity should rise as antigen falls: ${byA.map(v => v.toFixed(2)).join(', ')}`);

  // 5. the bookkeeping of a round
  const run = X.run({ a: 1, seed: 11 });
  for (let i = 1; i < run.rounds.length; i++) {
    const q = run.rounds[i], p = run.rounds[i - 1];
    if (q.grown !== 4 * p.n) say(`round ${i}: ${p.n} cells became ${q.grown}, not ${4 * p.n}`);
    if (q.n > q.places || q.n > P.N0) say(`round ${i}: ${q.n} cells kept, with ${q.places} places`);
    if (q.dead !== q.grown - q.n) say(`round ${i}: ${q.dead} died of ${q.grown} with ${q.n} kept`);
    if (q.p10 != null && !(q.p10 <= q.med && q.med <= q.p90 && q.p90 <= q.best)) say(`round ${i}: the spread is out of order`);
    if (q.sample.length && q.sample.length !== P.SHOW) say(`round ${i}: ${q.sample.length} cells drawn, the picture takes ${P.SHOW}`);
  }
  if (run.rounds[0].n !== P.N0 || run.rounds[0].med !== 0) say('a centre starts with N0 naive cells at no gain at all');
  // the same seed gives the same run
  const a = X.run({ a: 1, seed: 8 }).rounds.map(q => q.med).join(','), b = X.run({ a: 1, seed: 8 }).rounds.map(q => q.med).join(',');
  if (a !== b) say('the same seed must give the same run');
  return errs;
}

/* One problem, solved again here from the numbers in its own text. */
export function recheck(p, w, errs) {
  const { model: X } = runtime('germinal-center-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(you should|your doctor|take your|get vaccinated)\b/i.test(text)) bad('a text gives health advice');
  if (!p.text || !p.todo) bad('no question or no instruction');
  if ((p.solution || []).length < 3 || (p.hints || []).length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!X.grade(p, null).blank) bad('no answer is graded');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) {
      const g = X.grade(p, o.id);
      if (g.ok !== (o.id === p.answer) || (!g.ok && !g.why[0])) bad(`${o.id} graded ${g.ok}`);
    }
  } else {
    if (!(p.key > 0)) bad('a typed question with no answer');
    if (!X.grade(p, { v: p.key }).ok) bad('its own answer is graded wrong');
    if (X.grade(p, { v: p.key * 3 }).ok) bad('three times the answer is graded right');
  }
  const right = p.options ? p.options.find(o => o.ok).t : null;

  if (p.type === 'grip') {
    const ga = p.A / (p.A + p.kdA), gb = p.A / (p.A + p.kdB), ratio = gb / ga;
    if (!(p.kdB < p.kdA)) bad('cell B must be the tighter one');
    if (Math.abs(ga - p.ga) > 1e-9 || Math.abs(gb - p.gb) > 1e-9) bad('the shares in the question are not A / (A + Kd)');
    if ((ratio >= 2) !== p.scarce) bad(`a ratio of ${ratio.toFixed(2)} is called ${p.scarce ? 'scarce' : 'plentiful'}`);
    if (!(ratio >= 2.5 || ratio <= 1.25)) bad(`a ratio of ${ratio.toFixed(2)} is neither a wide margin nor hard to tell apart`);
    if (p.scarce !== /wide margin/.test(right)) bad(`the right option does not fit the numbers: ${right}`);
  } else if (p.type === 'hold') {
    const grown = p.n0 * Math.pow(2, p.div);
    if (grown !== p.grown) bad(`${p.n0} cells dividing ${p.div} times give ${grown}, the question says ${p.grown}`);
    if (p.ask === 'share') {
      if (Math.abs(p.key - p.n0 / grown * 100) > 1e-9) bad(`key ${p.key}, by hand ${p.n0 / grown * 100}`);
    } else {
      const mult = Math.pow(2, p.div) * p.share / 100, end = Math.round(p.n0 * Math.pow(mult, p.rounds));
      if (end !== p.key) bad(`key ${p.key}, by hand ${end}`);
      if (!(p.rounds >= 2 && p.rounds <= 4)) bad('a rounds count outside what the question promises');
    }
  } else if (p.type === 'switch') {
    // the model itself has to agree with the option that is marked right
    const o = { aid: { a: 1, aid: 0 }, help: { a: 1, help: 0.05 }, plenty: { a: 10000 }, fade: { a: 1000, fade: 1 } }[p.kind];
    const run = X.run({ ...o, seed: 4 }), last = run.rounds[run.rounds.length - 1], gone = run.rounds.findIndex(q => q.n === 0);
    const words = { aid: /Affinity hardly moves: the cells divide/, help: /centre empties/, plenty: /plenty for everyone/, fade: /goes on climbing/ };
    if (!words[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
    if (p.kind === 'aid' && last.med !== 0) bad('the model moves with AID off');
    if (p.kind === 'help' && !(gone > 0)) bad('the model does not empty the centre with no help');
    if (p.kind === 'plenty' && !(last.med < 0.1)) bad(`the model climbs ${last.med.toFixed(2)} when the arms are flooded`);
    if (p.kind === 'fade' && !(last.med > 1)) bad(`the model climbs only ${last.med.toFixed(2)} as the antigen fades`);
  } else if (p.type === 'order') {
    const kds = p.kds, names = p.names;
    for (let i = 0; i < 3; i++) {
      const want = i === p.silent ? kds[i] : kds[i] / p.gains[i];
      if (Math.abs(kds[i + 1] - Math.round(want * 10) / 10) > 1e-9) bad(`step ${i} does not follow its gain`);
    }
    if (kds[p.silent + 1] !== kds[p.silent]) bad('the silent step changes the Kd');
    const counts = names.map(n => p.cells.filter(c => c.has.includes(n)).length);
    if (counts.join(',') !== '3,2,1') bad(`the mutations are shared by ${counts.join(', ')} cells, which does not give an order`);
    if (p.cells.some(c => c.has.some((n, i) => n !== names[i]))) bad('a cell carries mutations out of order');
    if (p.ask === 'order' && right !== names.join(', then ')) bad(`the right option is "${right}", the order is ${names.join(', then ')}`);
    if (p.ask === 'which' && right !== names[p.silent]) bad(`the right option is "${right}", the silent one is ${names[p.silent]}`);
    if (p.ask === 'gain' && Math.abs(p.key - Math.round(kds[0] / kds[3] * 10) / 10) > 1e-9) bad(`key ${p.key}, by hand ${kds[0] / kds[3]}`);
  } else if (p.type === 'trace') {
    if (p.ask === 'read') {
      if (!(p.cdrR > p.cdrS && p.fwS > p.fwR)) bad(`the counts (CDR ${p.cdrR}/${p.cdrS}, framework ${p.fwR}/${p.fwS}) do not show selection`);
      if (!/selected on how well they bind/.test(right)) bad(`the right option does not read the pattern: ${right}`);
    } else if (p.ask === 'where') {
      if (p.part === 'cdr' && !/changes what the receptor binds/.test(right)) bad('a CDR replacement changes what is bound');
      if (p.part === 'fw' && !/spoils the fold/.test(right)) bad('a framework replacement spoils the fold');
    } else if (!/carried along/.test(right)) bad(`the silent answer must be about hitchhiking: ${right}`);
  } else if (p.type === 'count') {
    const rate = p.ask === 'normal' ? X.P.BG : X.P.AID, key = p.ask === 'normal' ? p.bp * rate * p.div : Math.round(p.bp * rate * p.div * 100) / 100;
    if (Math.abs(key - p.key) > 1e-12) bad(`key ${p.key}, by hand ${key}`);
    if (p.ask !== 'normal' && !(p.key > 0.5 && p.key < 30)) bad(`${p.key} mutations is outside what a germinal center does`);
  } else if (p.type === 'ceiling') {
    if (p.ask === 'fold') {
      if (Math.round(p.start / p.end) !== p.key) bad(`key ${p.key}, by hand ${p.start / p.end}`);
      if (!(p.end <= 0.5 && p.start >= 40)) bad('the pair must run from a naive Kd to a matured one');
    } else if (p.ask === 'enh') {
      if (Math.round(p.tot * X.P.PENH) !== p.key) bad(`key ${p.key}, by hand ${p.tot * X.P.PENH}`);
    } else if (!/taken into the cell/.test(right)) bad(`the ceiling answer must be about the receptor being taken in: ${right}`);
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('germinal-center-lab');
  if (data.slug !== 'germinal-center-lab') errs.push(`slug "${data.slug}" must be "germinal-center-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (/\b(you should|your doctor|get vaccinated)\b/i.test(data.intro + data.howItWorks)) errs.push('the data file gives health advice');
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
