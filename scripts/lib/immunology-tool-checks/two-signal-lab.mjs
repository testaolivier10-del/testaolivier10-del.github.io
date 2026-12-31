/* Validator for immunology/data/tools/two-signal-lab.json (Two Signal Lab), run by check-immunology-content.mjs.
   check(data, map) -> problems: the frame, then the model against every number the tool's "?" sheet cites and
   every claim its picture makes, then 300 seeded problems of every type, each solved again here with separate
   code (the occupancies and the steady state are worked out from the question's own numbers, never from the
   model's answer). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol;

export function modelErrs() {
  const { model: X } = runtime('two-signal-lab');
  const errs = [], say = m => errs.push(m), P = X.P;

  // 1. the steady state rule, with the course notes' own numbers
  if (Math.round(X.steady(200, 0.5)) !== 144) say(`200 copies an hour with a half-life of 0.5 h gives ${X.steady(200, 0.5)}, the notes give 144`);
  if (Math.round(X.steady(600, 2)) !== 1731 && Math.round(X.steady(600, 2)) !== 1732) say(`600 an hour with 2 h gives ${X.steady(600, 2)}, the notes give 1,732`);
  if (!near(X.steady(600, 2) / X.steady(200, 0.5), 12, 0.05)) say('the rise with CD28 must be twelvefold');

  // 2. the two Kd values, and the notes' worked problem on who gets the ligand
  if (P.KD28 !== 4) say(`CD28 is given a Kd of ${P.KD28} µM, the measurement is 4`);
  if (!near(P.KDCT, 0.42, 0.001)) say(`CTLA-4 is given a Kd of ${P.KDCT} µM, the measurement is 0.42`);
  if (!near(X.occ(1, P.KDCT), 0.704, 0.01)) say(`at 1 µM CTLA-4 is ${(X.occ(1, P.KDCT) * 100).toFixed(0)}% filled, the notes give about 71%`);
  if (!near(X.occ(1, P.KD28), 0.2, 0.005)) say(`at 1 µM CD28 is ${(X.occ(1, P.KD28) * 100).toFixed(0)}% filled, the notes give 20%`);
  if (!near(X.occ(0.1, P.KD28), 0.024, 0.002)) say('at 0.1 µM CD28 should be about 2.4% filled');
  if (!(X.occ(0.1, P.KDCT) / X.occ(0.1, P.KD28) > 7)) say('when the ligand is scarce CTLA-4 must hold far more of it than CD28');

  // 3. the decision: both signals, or none
  const quiet = X.run({ alarm: 0 }), loud = X.run({ alarm: 1 });
  if (quiet.start != null) say('a dendritic cell that has sensed nothing must not start a naive T cell');
  if (quiet.anergy == null) say('signal 1 alone must silence the cell, not leave it where it was');
  if (loud.start == null) say('a dendritic cell that has sensed a microbe must start the cell');
  if (loud.anergy != null) say('a cell that starts must not also be silenced');
  const noPeptide = X.run({ alarm: 1, peptide: 0 });
  if (noPeptide.start != null || noPeptide.anergy != null) say('with no peptide to read, nothing happens at all');
  // the dial: there is a point where signal 2 starts to count, and it is where CD28 clears its threshold
  let first = null;
  for (let a = 0; a <= 1.0001; a += 0.01) { if (X.run({ alarm: a }).start != null) { first = a; break; } }
  if (first == null) say('no setting of the dial starts the cell');
  else if (!(X.occ(X.b7Of(first), P.KD28) >= P.T2 && X.occ(X.b7Of(first - 0.01), P.KD28) < P.T2))
    say('the cell starts at a setting that does not match the CD28 threshold');

  // 4. anergy has a memory: a later meeting with both signals gets nothing
  const later = X.run({ alarm: 0, later: 48 });
  if (later.start != null) say('an anergic cell must not start when both signals come later');
  for (const t of [50, 72, 120, 168]) {
    const a = X.at(later, t);
    if (!(a.free > 1)) say(`at hour ${t} the second dendritic cell should have its B7 up`);
    if (a.il2 > 1) say(`at hour ${t} an anergic cell still makes ${a.il2.toFixed(0)} copies of the IL-2 message`);
    if (a.n !== 1) say(`an anergic cell must not divide (it is ${a.n} at hour ${t})`);
  }
  // a cell that read nothing the first time is not silenced, so the same later meeting does start it
  const fresh = X.run({ alarm: 0, peptide: 0, later: 48 });
  if (fresh.anergy != null) say('a cell that could read no peptide must not be silenced');

  // 5. the IL-2 message: it rises to the steady number and comes down when the brake arrives
  const l0 = X.at(loud, 0).il2, l12 = X.at(loud, 12).il2, l24 = X.at(loud, 24).il2;
  if (!(l0 < 10)) say('the message starts near nothing, not at its steady number');
  if (!(l12 > 0.9 * X.steady(P.P2, P.H2))) say(`the message is ${l12.toFixed(0)} at 12 hours; it should be near its steady number by then`);
  const nob = X.run({ alarm: 1, ctla4: 0 });
  if (!near(X.at(nob, 168).il2, X.steady(P.P2, P.H2), 5)) say('with no CTLA-4 the message should sit at its steady number all week');
  if (!(X.at(loud, 60).il2 < 0.6 * l24)) say(`CTLA-4 should bring the message down: ${l24.toFixed(0)} at 24 h against ${X.at(loud, 60).il2.toFixed(0)} at 60 h`);
  if (!(X.at(loud, 60).occ28 < X.at(loud, 12).occ28 / 2)) say('CTLA-4 must take B7 away, so CD28 empties');
  if (!(X.at(loud, 60).free < X.at(loud, 12).free)) say('the free B7 must fall once CTLA-4 is up');
  const sig1 = X.at(X.run({ alarm: 0 }), 12).il2;
  if (!near(sig1, X.steady(P.P1, P.H1), 3)) say(`signal 1 alone should settle at ${X.steady(P.P1, P.H1).toFixed(0)} copies, not ${sig1.toFixed(0)}`);

  // 6. the clone, and what the effectors do
  if (!(X.peakN(loud) > 500 && X.peakN(loud) < 5000)) say(`the clone peaks at ${X.peakN(loud).toFixed(0)} cells, which is outside what the notes describe`);
  if (!(X.at(loud, 168).n < X.peakN(loud) / 2)) say('the contraction after the peak is missing');
  const kTissue = X.killTime(loud), kTum = X.killTime(X.run({ alarm: 1, tissue: 'tumour' })), kBlock = X.killTime(X.run({ alarm: 1, tissue: 'tumour', blocker: 1 }));
  if (kTissue == null) say('effector cells must clear a tissue cell that shows the peptide, with no B7 anywhere');
  if (kTum != null) say('a tumour showing PD-L1 should not be cleared inside the week');
  if (kBlock == null || !(kBlock < kTissue)) say(`with the PD-1 brake blocked the tumour should be cleared (it was ${kBlock})`);
  if (!(X.at(X.run({ alarm: 1, tissue: 'tumour' }), 120).pdl1 > 0.5)) say('a tumour must show PD-L1 once effectors reach it');
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('two-signal-lab'), P = X.P;
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(you should|your doctor|take your|should be given|we recommend)\b/i.test(text)) bad('a text gives medical advice');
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

  if (p.type === 'cases') {
    const words = { self: /silenced for a long time/, quiet: /silenced for a long time/, dc: /Both signals/, effector: /already passed/ };
    if (!words[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
    // the model has to agree: a cell with no B7 silences a naive T cell, one with B7 starts it
    const r = X.run({ alarm: p.kind === 'dc' ? 1 : 0 });
    if (p.kind === 'dc' && r.start == null) bad('the model does not start the cell in the case the key calls both signals');
    if ((p.kind === 'self' || p.kind === 'quiet') && r.anergy == null) bad('the model does not silence the cell in a signal 1 only case');
  } else if (p.type === 'il2') {
    const s1 = p.p1 * p.h1 / Math.LN2, s2 = p.p2 * p.h2 / Math.LN2;
    if (!near(s1, p.s1, 1e-9) || !near(s2, p.s2, 1e-9)) bad('the steady numbers in the question are not production x half-life / 0.693');
    const key = p.ask === 'fold' ? s2 / s1 : p.ask === 'with' ? Math.round(s2) : Math.round(s1);
    if (!near(key, p.key, Math.max(1e-9, Math.abs(key) * 1e-9))) bad(`key ${p.key}, by hand ${key}`);
    if (!(p.p2 > p.p1 && p.h2 > p.h1)) bad('CD28 must raise both the production and the half-life');
  } else if (p.type === 'ligand') {
    const L = p.which === 'drop' ? p.L2 : p.L, kd = p.which === 'ctla4' ? P.KDCT : P.KD28;
    const key = L / (L + kd) * 100;
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, by hand ${key}`);
    if (p.which === 'drop' && !(p.L2 < p.L)) bad('the free ligand has to fall in a question about it falling');
  } else if (p.type === 'brake') {
    if (p.ask === 'partner') {
      if (p.who === 'ctla4' && right !== 'CD80 and CD86') bad(`CTLA-4 binds CD80 and CD86, the key says ${right}`);
      if (p.who === 'pd1' && right !== 'PD-L1 and PD-L2') bad(`PD-1 binds PD-L1 and PD-L2, the key says ${right}`);
    } else if (p.ask === 'how') {
      if (p.who === 'ctla4' && !/takes the ligand away/.test(right)) bad('CTLA-4 works by taking the ligand');
      if (p.who === 'pd1' && !/phosphatase/.test(right)) bad('PD-1 works by bringing a phosphatase');
    } else if (p.ask === 'time') {
      if (!/CD28, but not yet CTLA-4/.test(right)) bad('CD28 is there first, CTLA-4 a day later');
      if (!(p.hrs < 24)) bad('this question only works inside the first day');
    } else {
      if (p.place === 'node' && !/CTLA-4/.test(right)) bad('the brake at the start, in the node, is CTLA-4');
      if (p.place === 'tissue' && !/PD-1/.test(right)) bad('the brake in the tissue, later, is PD-1');
    }
  } else if (p.type === 'effector') {
    if (!/check is made once/.test(right)) bad(`the right option must be about the check being made once: ${right}`);
  } else if (p.type === 'anergy') {
    const words = { anergic: /^Anergic/, exhausted: /^Exhausted/, naive: /^Still naive/ };
    if (!words[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
  } else if (p.type === 'tumour') {
    const words = { good: /^Yes/, nob2m: /beta-2 microglobulin/, cold: /few mutations and no T cells/ };
    if (!words[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
    if (p.kind === 'cold' && p.muts > 100) bad('a cold tumour in this question should have few mutations');
    if (p.kind !== 'cold' && p.muts < 200) bad('a hot tumour in this question should have many mutations');
    if (!/invented/i.test(p.solution.join(' '))) bad('a tumour sample must be marked as invented');
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('two-signal-lab');
  if (data.slug !== 'two-signal-lab') errs.push(`slug "${data.slug}" must be "two-signal-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (/\b(you should|your doctor|should be given)\b/i.test(data.intro + data.howItWorks)) errs.push('the data file gives medical advice');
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
