/* Validator for immunology/data/tools/avidity-lab.json (Avidity Lab), run by check-immunology-content.mjs.
   check(data, map) -> problems: the frame, then the model against every number its "?" sheet cites, then 300 seeded
   problems of every type, each solved again here from the question's own numbers with separate code. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b || 1);
const occ = (L, kd) => L / (L + kd);                 // worked out here, not taken from the model

export function modelErrs() {
  const { model: X } = runtime('avidity-lab'), P = X.P;
  const errs = [], say = m => errs.push(m);
  // the measured avidity factors, exactly where they were measured
  for (const [nm, b] of P.BETA) if (!near(X.beta(nm, 'igg'), b, 1e-9)) say(`beta at ${nm} nm is ${X.beta(nm, 'igg')}, measured ${b}`);
  // outside the window two arms gain nothing, and the curve never goes below one
  if (X.beta(2, 'igg') !== 1 || X.beta(30, 'igg') !== 1 || X.beta(60, 'igg') !== 1) say('outside the window the factor must be exactly 1');
  for (let nm = 1; nm <= 60; nm += 0.25) { const b = X.beta(nm, 'igg'); if (!(b >= 1) || b > 31) say(`beta out of range at ${nm}: ${b}`); }
  if (X.beta(10, 'fab') !== 1) say('one arm can never gain');
  // the curve has one hump, and its top is at the spacing the origami measured as best
  let top = 0, at = 0;
  for (let nm = 3; nm <= 29; nm += 0.1) { const b = X.beta(nm, 'igg'); if (b > top) { top = b; at = nm; } }
  if (Math.abs(at - P.BETA[1][0]) > 0.6) say(`the best spacing is ${at} nm, the measured one ${P.BETA[1][0]}`);
  if (Math.abs(top - 30) > 0.01) say(`the top of the curve is ${top}, measured 30`);
  // ten arms reach further than two and never less
  for (let nm = 3; nm <= 40; nm += 0.5) if (X.beta(nm, 'igm') < X.beta(nm, 'igg')) say(`IgM holds worse than IgG at ${nm} nm`);
  if (X.beta(34, 'igm') <= 1 || X.beta(34, 'igg') !== 1) say('only IgM still holds beyond the IgG window');
  // the occupancy equation, and the notes' own worked numbers
  if (!near(occ(5e-9, 1e-9), 0.83, 0.005) || !near(occ(5e-9, 45e-9), 0.10, 0.01)) say('the notes give 83% and 10%');
  for (const kd of [1e-9, 3e-8]) {
    if (!near(X.share(kd, kd), 0.5, 1e-12)) say('at the Kd exactly half the sites are filled');
    if (!near(X.share(kd / 10, kd), 1 / 11, 1e-12) || !near(X.share(9 * kd, kd), 0.9, 1e-12)) say('the marks at a tenth and nine times the Kd are wrong');
    if (!near(X.need(0.5, kd), kd, 1e-12)) say('half the sites must need exactly the Kd');
    for (const sh of [0.05, 0.5, 0.9]) if (!near(X.share(X.need(sh, kd), kd), sh, 1e-9)) say('need() and share() do not undo each other');
  }
  // a second arm always lowers the apparent Kd, and never changes the site's own
  const g = X.kdApp({ kd: 2e-8, nm: 13, ab: 'igg' });
  if (!near(g.kd, 2e-8 / 30, 1e-9)) say('the apparent Kd must be the real one over the factor');
  if (X.kdApp({ kd: 2e-8, free: true }).kd !== 2e-8) say('free antigen can give no gain');
  // the worked case of the notes: about a hundredfold on a covered virus
  const flu = X.kdApp({ kd: 3e-8, nm: P.FLU.nm, ab: 'igg' });
  if (!(flu.beta > 15 && flu.beta < 31)) say(`a densely covered virus gives ${flu.beta}, which is outside the measured range`);
  if (!(X.beta(P.HIV.nm, 'igg') < flu.beta / 2)) say('spikes far apart must give much less than a dense surface');
  // the presets say what they show
  for (const s of X.SURFACES) { const k = X.kdApp({ kd: s.kd || P.KD, nm: s.nm, ab: s.ab || 'igg', free: s.free });
    if (s.id === 'free' && k.beta !== 1) say('the free case must show no gain');
    if (s.id === 'far' && k.beta > 9) say(`the far apart case gains ${k.beta}`);
    if (s.id === 'best' && k.beta < 20) say('the best fit case must be near the top of the curve'); }
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('avidity-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(colour|behaviour|analyse|recognise|labelled|per cent)\b/i.test(text)) bad('a British spelling');
  if (!p.text || !p.todo) bad('no question or no instruction');
  if ((p.solution || []).length < 3 || (p.hints || []).length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!X.grade(p, null).blank) bad('no answer is graded');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || !p.answer || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && (!g.why[0] || g.why[0] === 'Not that one.'))) bad(`${o.id} graded ${g.ok}, ${g.why[0]}`); }
  } else {
    if (!(p.key > 0)) bad('a typed question with no answer');
    for (const v of [p.key, +p.key.toPrecision(3)]) if (!X.grade(p, { v }).ok) bad(`its own answer ${v} is graded wrong`);
    if (X.grade(p, { v: p.key * 3 }).ok) bad('three times the answer is graded right');
  }
  const right = p.options ? p.options.find(o => o.ok).t : '';
  if (p.type === 'share') {
    const k = p.ask === 'free' ? 100 * (1 - occ(p.L, p.kd)) : 100 * occ(p.L, p.kd);
    if (!near(p.key, k, 1e-9)) bad(`key ${p.key}, by hand ${k}`);
    if (!/empty/.test(p.text) === (p.ask === 'free')) bad('the question and what it asks for disagree');
  } else if (p.type === 'cross') {
    if (p.ask === 'share') { const k = 100 * occ(p.L, p.kd * p.f); if (!near(p.key, k, 1e-9)) bad(`key ${p.key}, by hand ${k}`); }
    else if ((p.f <= 10) !== /^Yes/.test(right)) bad(`${p.f} times weaker: ${right}`);
  } else if (p.type === 'marks') {
    const k = p.kd * p.sh / (1 - p.sh) * 1e9; if (!near(p.key, k, 1e-9)) bad(`key ${p.key}, by hand ${k}`);
    if (!near(occ(p.key * 1e-9, p.kd), p.sh, 1e-6)) bad('the answer does not fill the share it asks for');
  } else if (p.type === 'gain') {
    const k = p.ask === 'factor' ? p.kd / p.app : p.kd / p.b * 1e9; if (!near(p.key, k, 1e-6)) bad(`key ${p.key}, by hand ${k}`);
  } else if (p.type === 'tight') {
    // read both constants from the words the student sees: the tighter one is the key, and it is not always the first
    const nM = n => { const z = p.text.match(new RegExp(`Antibody ${n} has a (Kd|Ka) of ([\\d.]+)(?: x 10\\^(\\d+))? ?(nM|pM|per M)`)); return !z ? NaN : z[1] === 'Ka' ? 1e9 / (z[2] * 10 ** z[3]) : z[2] * (z[4] === 'pM' ? 1e-3 : 1); };
    if (!(p.a < p.b)) bad('a must be the lower Kd');
    if (right !== (nM(1) < nM(2) ? 'Antibody 1' : 'Antibody 2')) bad(`the key is ${right}`);
    const powers = (p.text.match(/10\^(-?\d+)/g) || []); if (p.form === 'kd' && powers.length) bad('a Kd question should not print a power');
  } else if (p.type === 'spacing') {
    const b1 = X.beta(p.from, 'igg'), b2 = X.beta(p.to, 'igg'), up = b2 > b1;
    if (!new RegExp(up ? '^It is held more tightly' : '^It is held less tightly').test(right)) bad(`${p.from} to ${p.to} nm: ${right}`);
    if (Math.abs(b1 - b2) < 2) bad('the two spacings barely differ');
  } else if (p.type === 'which' || p.type === 'arms') { if (!p.kind && !p.which) bad('no variant'); }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('avidity-lab');
  if (data.slug !== 'avidity-lab') errs.push(`slug "${data.slug}" must be "avidity-lab"`);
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
