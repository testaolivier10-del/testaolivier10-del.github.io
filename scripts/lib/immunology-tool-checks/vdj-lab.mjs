/* Validator for immunology/data/tools/vdj-lab.json (V(D)J Lab), run by check-immunology-content.mjs.
   check(data, map) -> problems: the frame, then the model against every rule and number the tool's "?" sheet
   cites, then 300 seeded problems of every type, each solved again here with separate code (the P runs, the
   frame arithmetic, the combination counts and the circle ratios are worked out from the question's own numbers,
   never from the model's answer). */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const rc = s => s.split('').reverse().map(c => COMP[c]).join('');

export function modelErrs() {
  const { model: X } = runtime('vdj-lab');
  const errs = [], say = m => errs.push(m), P = X.P;
  const H = X.locus('heavy'), Kp = X.locus('kappa');

  // 1. the signals, as the course notes' table gives them
  for (const v of H.V) if (v.rss !== 23) say(`a heavy chain V carries a 23 signal, not ${v.rss}`);
  for (const d of H.D) if (d.rss !== 12) say(`a D carries a 12 signal on both sides, not ${d.rss}`);
  for (const j of H.J) if (j.rss !== 23) say(`a heavy chain J carries a 23 signal, not ${j.rss}`);
  for (const v of Kp.V) if (v.rss !== 12) say(`a kappa V carries a 12 signal, not ${v.rss}`);
  for (const j of Kp.J) if (j.rss !== 23) say(`a kappa J carries a 23 signal, not ${j.rss}`);
  if (!H.hasD || Kp.hasD) say('only the heavy chain has D segments');
  if (H.chrom !== '14' || Kp.chrom !== '2') say('the loci are on chromosomes 14 and 2');

  // 2. the 12/23 rule, and what it forces
  if (X.join({ locus: 'heavy', left: 'V1', right: 'J1' }).ok) say('V to J must be barred on the heavy chain: 23 with 23');
  if (!X.join({ locus: 'heavy', left: 'V1', right: 'D1' }).ok) say('V to D must be allowed on the heavy chain');
  if (!X.join({ locus: 'heavy', left: 'D1', right: 'J1' }).ok) say('D to J must be allowed on the heavy chain');
  if (!X.join({ locus: 'kappa', left: 'V1', right: 'J1' }).ok) say('kappa must join V straight to J: 12 with 23');
  if (X.legal({ rss: 12 }, { rss: 12 }) || X.legal({ rss: 23 }, { rss: 23 })) say('two signals of the same length are never held together');
  if (!X.legal({ rss: 12 }, { rss: 23 })) say('one of each length is exactly what RAG takes');

  // 3. P nucleotides: the mirror image of the end beside them, and none at all on a trimmed end
  for (const v of Kp.V) {
    const p = X.pOf(v.seq, 'left', 0);
    if (p !== rc(v.seq.slice(-P.PLEN))) say(`the P run beside ${v.n} is not the mirror image of its end`);
    if (X.pOf(v.seq, 'left', 1) !== '') say('a trimmed end must show no P nucleotides');
  }
  for (const j of Kp.J) {
    const p = X.pOf(j.seq, 'right', 0);
    if (p !== rc(j.seq.slice(0, P.PLEN))) say(`the P run beside ${j.n} is not the mirror image of its start`);
  }
  // the notes' own example: an end that reads GA gains TC
  if (X.revComp('GA') !== 'TC') say('an end that reads GA must gain TC');

  // 4. the frame
  for (const n of [0, 1, 2, 3, 4, 5, 6]) {
    const j = X.join({ locus: 'kappa', left: 'V1', right: 'J1', trimL: 0, trimR: 0, n, seed: 5 });
    const extra = 2 * P.PLEN + n;                       // both ends untrimmed, so both give P runs
    if (j.extra !== extra) say(`with ${n} added bases the seam should hold ${extra}, not ${j.extra}`);
    if (j.inFrame !== (extra % 3 === 0)) say(`the frame at ${extra} extra bases is wrong`);
  }
  const trimmed = X.join({ locus: 'kappa', left: 'V1', right: 'J1', trimL: 2, trimR: 2, n: 0, seed: 5 });
  if (trimmed.pL || trimmed.pR) say('two trimmed ends must give no P nucleotides at all');
  if (trimmed.lost !== 4) say('two bases off each end is four bases lost');
  if (trimmed.inFrame !== ((0 - 4) % 3 === 0)) say('the frame must count what trimming took away as well');

  // 5. the counting the notes work out
  const c = X.combos({ hv: 12, hd: 5, hj: 4, kv: 10, kj: 3, lv: 6, lj: 2 });
  if (c.heavy !== 240) say(`the notes' kit gives 240 heavy chains, not ${c.heavy}`);
  if (c.light !== 42) say(`kappa 30 plus lambda 12 is 42 light chains, not ${c.light}`);
  if (c.whole !== 10080) say(`240 x 42 is 10,080 antibodies, not ${c.whole}`);
  if (!near(X.tries(2), 5 / 9, 1e-12)) say('two tries must give 5/9');
  if (!near(X.tries(1), 1 / 3, 1e-12)) say('one try must give 1/3');
  if (X.trecDivisions(32) !== 5) say('1 circle in 32 cells is 5 divisions');

  // 6. the real segment counts quoted on "?"
  if (P.REAL.heavy.D !== '23' || P.REAL.heavy.J !== '6' || P.REAL.kappa.J !== '5') say('the IMGT counts on "?" do not match the course notes');
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('vdj-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(colour|behaviour|analyse|recognise|labelled)\b/i.test(text)) bad('a British spelling');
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

  if (p.type === 'seam') {
    // rebuild the seam by hand from the two ends
    const wantL = p.j.trimL > 0 ? '' : rc(X.locus(p.j.locus) && p.left.slice(-X.P.PLEN));
    const wantR = p.j.trimR > 0 ? '' : rc(p.right.slice(0, X.P.PLEN));
    if (p.pL !== wantL) bad(`the P run beside ${p.j.left} is ${p.pL}, by hand ${wantL}`);
    if (p.pR !== wantR) bad(`the P run beside ${p.j.right} is ${p.pR}, by hand ${wantR}`);
    if (p.seam !== p.pL + p.nSeq + p.pR) bad('the seam is not its own parts joined up');
    if (p.key !== p.seam.length - p.pL.length - p.pR.length) bad(`key ${p.key}, by hand ${p.seam.length - p.pL.length - p.pR.length}`);
    if (!(p.key >= 1)) bad('a seam question must have at least one N nucleotide to find');
    if (p.j.trimL > 0 && p.pL) bad('a trimmed end was given P nucleotides');
  } else if (p.type === 'frame') {
    const shift = ((p.extra - p.lost) % 3 + 3) % 3;
    if (shift !== p.shift) bad(`shift ${p.shift}, by hand ${shift}`);
    if (p.inFrame !== (shift === 0)) bad('in frame and the shift disagree');
    if (shift === 0 && !/^Yes/.test(right)) bad(`the key must say yes at shift 0: ${right}`);
    if (shift !== 0 && !new RegExp('off a multiple of three').test(right)) bad(`the key must name the shift: ${right}`);
    if (shift === 1 && !/one base off/.test(right)) bad('a shift of one must be named as one');
    if (shift === 2 && !/two bases off/.test(right)) bad('a shift of two must be named as two');
  } else if (p.type === 'tries') {
    const good = 1 - Math.pow(2 / 3, p.n);
    const key = p.ask === 'count' ? Math.round(p.cells * good) : (p.ask === 'share' ? good : 1 - good) * 100;
    if (!near(key, p.key, 1e-6)) bad(`key ${p.key}, by hand ${key}`);
    if (p.n === 2 && p.ask === 'share' && !near(p.key, 500 / 9, 1e-6)) bad('two tries must give 5/9');
  } else if (p.type === 'combos') {
    const k = p.kit, heavy = k.hv * k.hd * k.hj, light = k.kv * k.kj + k.lv * k.lj;
    const key = p.ask === 'heavy' ? heavy : p.ask === 'light' ? light : heavy * light;
    if (key !== p.key) bad(`key ${p.key}, by hand ${key}`);
    if (!/or/.test(p.solution.join(' '))) bad('the solution must say why kappa and lambda are added');
  } else if (p.type === 'rule') {
    if (p.ask === 'pair') {
      const ok = p.a !== p.b;
      if (ok !== /^Yes: one signal of each length/.test(right)) bad(`${p.a} with ${p.b} graded wrong`);
    } else if (p.ask === 'whyD') {
      if (!/23 with 23/.test(right)) bad('the reason a heavy chain takes a D is that V to J would be 23 with 23');
    } else if (p.ask === 'kappa') {
      if (!/12 spacer and J carries a 23/.test(right)) bad('kappa is legal because V carries 12 and J carries 23');
    } else if (!/one turn of the helix/.test(right)) bad('the spacer sets how far the two blocks lie apart');
  } else if (p.type === 'left') {
    const gone = [];
    for (let i = p.vi + 1; i <= p.nv; i++) gone.push('V' + i);
    for (let i = 1; i < p.ji; i++) gone.push('J' + i);
    if (p.ask === 'second') {
      if (gone.includes('V' + p.v2) || gone.includes('J' + p.j2)) bad('a second joint was called possible with a segment that has gone');
      if (!/^Yes/.test(right)) bad(`the key must be yes: ${right}`);
    } else {
      if (!gone.includes('V' + p.vGone)) bad(`V${p.vGone} is still on the chromosome, so the key is wrong`);
      if (!/^No/.test(right)) bad(`the key must be no: ${right}`);
    }
  } else if (p.type === 'trec') {
    if (p.ask === 'div' && p.key !== Math.log2(p.ratio)) bad(`key ${p.key}, by hand ${Math.log2(p.ratio)}`);
    if (p.ask === 'cells' && p.key !== Math.pow(2, p.n)) bad('the cells per circle must be 2 to the power n');
    if (p.ask === 'per' && p.key !== p.sample / p.ratio) bad('the circles left must be the cells divided by 2 to the power n');
    if (p.key % 1 !== 0) bad('the answer must be a whole number');
  } else if (p.type === 'who') {
    if (!p.which) bad('no variant');
    if (/RAG/.test(right) && /adds/.test(right)) bad('RAG must never be credited with adding bases');
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('vdj-lab');
  if (data.slug !== 'vdj-lab') errs.push(`slug "${data.slug}" must be "vdj-lab"`);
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
