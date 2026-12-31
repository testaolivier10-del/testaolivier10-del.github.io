/* Validator for immunology/data/tools/mhc-presentation-lab.json (MHC Presentation Lab), run by
   check-immunology-content.mjs. check(data, map) -> problems: the frame, then the model against every number the
   tool's "?" sheet cites and every claim its picture makes, then 300 seeded problems of every type, each solved
   again here with separate code (the supply, the window count, the specific killing and the anchor verdicts are
   worked out from the question's own numbers, never from the model's answer). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol;

export function modelErrs() {
  const { model: X } = runtime('mhc-presentation-lab');
  const errs = [], say = m => errs.push(m), P = X.P;
  const at = (o, t) => X.at(X.run(o), t);

  // 1. the supply, the notes' own worked problem
  if (X.shownIn(4000, 0.25, 2000, 60) !== 30) say(`the notes' supply problem gives ${X.shownIn(4000, 0.25, 2000, 60)}, not 30 complexes in an hour`);
  if (X.shownPerMin(4000, 0.25, 2000) !== 0.5) say('0.5 complexes a minute is the step the notes work through');
  if (P.MADE !== 4000 || P.DESTROY !== 0.25 || P.PER !== 2000) say('the tool must run on the notes\u2019 own supply numbers');

  // 2. the two routes are kept apart
  const inside = at({ route: 'cytosol' }, 24), outside = at({ route: 'outside' }, 24), cross = at({ route: 'cross' }, 24);
  if (!(inside.cls1 > 100)) say(`a protein made in the cytosol must end on class I (got ${inside.cls1.toFixed(0)})`);
  if (inside.cls2 !== 0) say('a protein made in the cytosol must put nothing on class II');
  if (!(outside.cls2 > 100)) say(`a protein taken in must end on class II (got ${outside.cls2.toFixed(0)})`);
  if (outside.cls1 !== 0) say('a protein taken in must put nothing on class I, except by cross-presentation');
  if (!(cross.cls1 > 0 && cross.cls2 > 0)) say('cross-presentation must put the same protein on both classes');
  if (!(cross.cls1 < inside.cls1)) say('cross-presentation must be the smaller of the two routes to class I');
  if (!near(cross.cls1 / inside.cls1, P.CROSS, 0.02)) say('the cross-presented share must be the one the "?" sheet states');

  // 3. one part out, one step stopped, and the pile-up in front of it
  const piles = { prot: 'protein', tap: 'cyt', b2m: 'er', cath: 'swal' };
  for (const [part, pool] of Object.entries(piles)) {
    const route = ['prot', 'tap', 'b2m'].includes(part) ? 'cytosol' : 'outside';
    const a = at({ route, ko: part }, 24), b = at({ route }, 24);
    if (a.stop !== part) say(`with ${part} out the tool must say the traffic stopped there (it said "${a.stop}")`);
    if (!(a[pool] > 5 * Math.max(b[pool], 1))) say(`with ${part} out the pieces must pile up at its step (${pool}: ${a[pool].toFixed(0)} against ${b[pool].toFixed(0)})`);
    const which = route === 'cytosol' ? 'cls1' : 'cls2';
    if (!(a[which] < 1)) say(`with ${part} out, ${which} must fall to nothing (got ${a[which].toFixed(0)})`);
    // the other route is untouched
    const other = route === 'cytosol' ? at({ route: 'outside', ko: part }, 24) : at({ route: 'cytosol', ko: part }, 24);
    const keep = route === 'cytosol' ? 'cls2' : 'cls1';
    const plain = route === 'cytosol' ? outside.cls2 : inside.cls1;
    if (!near(other[keep], plain, 1e-6)) say(`${part} must not touch the other route (${keep}: ${other[keep].toFixed(1)} against ${plain.toFixed(1)})`);
  }
  // no HLA-DM and no invariant chain: class II still reaches the surface, but not carrying this peptide
  const dm = at({ route: 'outside', ko: 'dm' }, 24), ii = at({ route: 'outside', ko: 'ii' }, 24);
  if (dm.stop !== 'dm' || ii.stop !== 'ii') say('the tool must name the step that is shut on the class II route');
  if (!(dm.clip > 4 * Math.max(dm.cls2, 1))) say('with no HLA-DM most class II at the surface must still be holding CLIP');
  if (!(dm.cls2 < outside.cls2 / 5)) say(`with no HLA-DM little class II can carry the real peptide (got ${dm.cls2.toFixed(0)} against ${outside.cls2.toFixed(0)})`);
  if (!(ii.cls2 < outside.cls2 / 5)) say(`with no invariant chain little class II can carry the swallowed peptide (got ${ii.cls2.toFixed(0)})`);
  if (!(ii.clip > 4 * Math.max(ii.cls2, 1))) say('with no invariant chain the class II that reaches the surface is not carrying this peptide');
  for (const part of ['dm', 'ii']) {
    const a = at({ route: 'cytosol', ko: part }, 24);
    if (!near(a.cls1, inside.cls1, 1e-6)) say(`${part} must not touch the class I route`);
  }

  // 4. the three mice: the ready-cut peptide tells TAP from beta-2 microglobulin
  const noTap = at({ route: 'cytosol', ko: 'tap' }, 24), noTapAdd = at({ route: 'cytosol', ko: 'tap', add: 1 }, 24);
  const noB2m = at({ route: 'cytosol', ko: 'b2m' }, 24), noB2mAdd = at({ route: 'cytosol', ko: 'b2m', add: 1 }, 24);
  if (!(noTap.cls1 < 1 && noB2m.cls1 < 1)) say('both faults must look the same without the test: little class I');
  if (!(noTapAdd.cls1 > 50)) say('a ready-cut peptide must steady class I on a cell with no TAP');
  if (!(noB2mAdd.cls1 < 1)) say('a ready-cut peptide must do nothing on a cell with no beta-2 microglobulin');

  // 5. nothing is at the surface before the route has run
  const t0 = at({ route: 'cytosol' }, 0), t1 = at({ route: 'cytosol' }, 1);
  if (t0.cls1 !== 0) say('nothing can be at the surface at hour zero');
  if (!(t1.cls1 > 0 && t1.cls1 < inside.cls1)) say('the surface count must build up through the day');
  for (const t of [2, 6, 12, 18]) if (!(at({ route: 'cytosol' }, t).cls1 < at({ route: 'cytosol' }, t + 1).cls1)) say(`class I must still be rising at hour ${t}`);

  // 6. the groove: the course notes' own worked problem, graded with the measured table
  const w = s => X.fit(s, 'A*02:01').verdict;
  if (w('GLNKTSEDV') !== 'fits') say('GLNKTSEDV must fit HLA-A*02:01 (L at 2, V at 9)');
  if (w('GANKTSEDV') === 'fits') say('GANKTSEDV must not be called a fit: A is not an anchor at position 2');
  if (w('SLPRQGYAK') !== 'no') say('SLPRQGYAK must not bind: K at the last position is turned away');
  if (w('TLPHQEAGL') !== 'fits') say('TLPHQEAGL binds, with L at the end (RB 2.7)');
  if (!(X.fit('GLNKTSEDV', 'A*02:01').score > X.fit('TLPHQEAGL', 'A*02:01').score)) say('valine at the last position must beat leucine');
  if (X.RB2.L !== 5.0 || X.RB2.M !== 6.9) say('the measured RB values at position 2 are L 5.0 and M 6.9');
  if (X.RB9.V !== 8.4 || X.RB9.L !== 2.7 || X.RB9.I !== 2.5 || X.RB9.M !== 2.1) say('the measured RB values at position 9 are V 8.4, L 2.7, I 2.5, M 2.1');
  if (X.fit('GLNKTSEDVA', 'A*02:01').verdict !== 'no') say('a peptide of ten cannot be gripped at both ends by a groove that takes nine');

  // 7. the two sums the notes work out
  if (X.windows(150, 9) !== 142 || X.windows(150, 15) !== 136) say('the window count must be N - k + 1 (142 and 136 for a protein of 150)');
  if (!near(X.specific(420, 1740, 3720), 40, 1e-9)) say('the notes\u2019 specific killing problem must give 40%');
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('mhc-presentation-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(colour|behaviour|analyse|recognise|labelled)\b/i.test(text)) bad('a British spelling');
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

  if (p.type === 'route') {
    const want = { inside: /class I, read by a CD8/, eaten: /class II/, eatenVirus: /class II/, cross: /^Cross-presentation/ };
    if (!want[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
    // the model has to agree with the key
    const r = X.at(X.run({ route: p.kind === 'inside' ? 'cytosol' : p.kind === 'cross' ? 'cross' : 'outside' }), 24);
    if (p.kind === 'inside' && !(r.cls1 > 0 && r.cls2 === 0)) bad('the model does not put a protein made inside on class I alone');
    if ((p.kind === 'eaten' || p.kind === 'eatenVirus') && !(r.cls2 > 0 && r.cls1 === 0)) bad('the model does not put a swallowed protein on class II alone');
    if (p.kind === 'cross' && !(r.cls1 > 0 && r.cls2 > 0)) bad('the model does not cross-present');
  } else if (p.type === 'mice') {
    const classOne = p.missing === 'tap' || p.missing === 'b2m';
    if (p.ask === 'what') {
      if (classOne && !/^The viral peptides/.test(right)) bad(`${p.missing} belongs to the class I route`);
      if (!classOne && !/^The yeast peptides/.test(right)) bad(`${p.missing} belongs to the class II route`);
      // and the model agrees, on both routes
      const a = X.at(X.run({ route: 'cytosol', ko: p.missing }), 24), b = X.at(X.run({ route: 'outside', ko: p.missing }), 24);
      if (classOne && !(a.cls1 < 1 && b.cls2 > 100)) bad('the model does not stop the class I route alone');
      if (!classOne && !(b.cls2 < X.at(X.run({ route: 'outside' }), 24).cls2 / 5 && a.cls1 > 100)) bad('the model does not stop the class II route alone');
    } else {
      if (!/ready-cut/.test(right)) bad(`the test that tells the two apart is the added peptide: ${right}`);
      if (!['tap', 'b2m'].includes(p.missing) || !['tap', 'b2m'].includes(p.other) || p.missing === p.other) bad('this question only works for TAP against beta-2 microglobulin');
      const keep = X.at(X.run({ route: 'cytosol', ko: 'tap', add: 1 }), 24), gone = X.at(X.run({ route: 'cytosol', ko: 'b2m', add: 1 }), 24);
      if (!(keep.cls1 > 50 && gone.cls1 < 1)) bad('the model does not make the test work');
    }
  } else if (p.type === 'anchors') {
    const scored = p.seqs.map(s => ({ s, f: X.fit(s, p.allele) }));
    const best = scored.slice().sort((a, b) => b.f.score - a.f.score)[0];
    if (best.s !== right) bad(`the key is ${right}, the measured table makes ${best.s} the best fit`);
    if (scored.filter(x => x.f.score === best.f.score).length !== 1) bad('two peptides tie for best');
    if (new Set(p.seqs).size !== 4) bad('the four peptides are not all different');
    for (const x of scored) if (x.s.length !== 9) bad(`${x.s} is not nine long`);
    if (!(best.f.rb2 >= 2 && best.f.rb9 >= 2)) bad('the best peptide must be favored at both anchors');
  } else if (p.type === 'windows') {
    if (p.key !== p.n - p.k + 1) bad(`key ${p.key}, by hand ${p.n - p.k + 1}`);
    if (!(p.n > p.k + 10)) bad('the protein must be clearly longer than the window');
    if (X.grade(p, { v: p.n - p.k }).ok) bad('the off-by-one answer is graded right');
  } else if (p.type === 'restrict') {
    const killed = p.rows.filter(r => r.killed), spared = p.rows.filter(r => !r.killed);
    if (killed.length !== 2 || spared.length !== 1) bad('two targets killed and one spared');
    const L = p.locus, mine = p.mine;
    for (const r of killed) if (r[L] !== mine) bad(`target ${r.name} was killed without ${L}${mine}`);
    if (spared[0][L] === mine) bad('the spared target must be the one that lacks the restricting molecule');
    // exactly one molecule of the T cells' own haplotype explains every row (a molecule of another haplotype
    // cannot restrict them, which is the step the solution spells out)
    const cands = ['K', 'D', 'I'].flatMap(k => ['b', 'd', 'k'].map(h => [k, h]))
      .filter(([k, h]) => p.rows.every(r => (r[k] === h) === r.killed));
    const own = cands.filter(([, h]) => h === mine);
    if (own.length !== 1) bad(`${own.length} molecules of the mouse's own haplotype fit the rows, not one`);
    if (own[0][0] !== L) bad(`the only own molecule the rows allow is ${own[0].join('')}, the key says ${L}${mine}`);
    if (!/not from the mouse the T cells came from/.test((p.solution || []).join(' '))) bad('the solution must say why a molecule of another haplotype is ruled out');
    if (!right.startsWith(L)) bad(`the key must name ${L}: ${right}`);
  } else if (p.type === 'killing') {
    const key = (p.test - p.spon) / (p.max - p.spon) * 100;
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, by hand ${key}`);
    if (!(p.spon < p.test && p.test < p.max)) bad('the three readings must rise in order');
  } else if (p.type === 'shown') {
    const key = p.made * p.frac / p.per * (p.ask === 'total' ? p.mins : 60);
    if (!near(key, p.key, 1e-9)) bad(`key ${p.key}, by hand ${key}`);
    if (p.key % 1 !== 0) bad('the answer must be a whole number of complexes');
  } else if (p.type === 'parts') {
    if (!p.which) bad('no variant');
    if (/I-A/.test(right) && !/class II|mouse/.test(right)) bad('I-A must never be given as class I');
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('mhc-presentation-lab');
  if (data.slug !== 'mhc-presentation-lab') errs.push(`slug "${data.slug}" must be "mhc-presentation-lab"`);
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
