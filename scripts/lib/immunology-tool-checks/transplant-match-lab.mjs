/* Validator for immunology/data/tools/transplant-match-lab.json (Transplant Match Lab), run by
   check-immunology-content.mjs. check(data, map) -> problems: the frame, then the model against the rules and numbers
   its "?" sheet cites, then 300 seeded problems of every type, each solved again here from the question's own people
   with separate code. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the blood group rule as a table, donor to patient, not worked out from antigens as the model does
const GIVES = { O: ['O', 'A', 'B', 'AB'], A: ['A', 'AB'], B: ['B', 'AB'], AB: ['AB'] };
const all = p => new Set(p.haps.flatMap(h => [h.A, h.B, h.DR]));
const fresh = (d, p) => [...all(d)].filter(t => !all(p).has(t)).length;
const strong = p => Object.keys(p.abs).filter(t => p.abs[t] === 3);
const fails = (d, p) => !GIVES[d.blood].includes(p.blood) ? 'blood' : strong(p).some(t => all(d).has(t)) ? 'cross' : '';

export function modelErrs() {
  const { M, model: X } = runtime('transplant-match-lab');
  const errs = [], say = m => errs.push(m);
  for (const d of X.GROUPS) for (const p of X.GROUPS) if (X.compat(d, p) !== GIVES[d].includes(p)) say(`${d} into ${p} is wrong`);
  // the course notes' worked problem: a father's kidney for his son has 3 mismatches
  const P = (a, b) => ({ haps: [a, b], abs: {}, blood: 'O' }), h = (A, B, DR) => ({ A, B, DR });
  if (X.mism(P(h('A1', 'B8', 'DR3'), h('A68', 'B51', 'DR11')), P(h('A1', 'B8', 'DR3'), h('A29', 'B60', 'DR13'))) !== 3) say('the notes count 3 mismatches for the father');
  // 95% and 30 donors: 79%; 99.5%: 14%; two siblings: 7/16
  if (!near(X.atLeast(0.95, 30), 0.785, 0.001) || !near(X.atLeast(0.995, 30), 0.14, 0.001)) say('the notes give 79% and 14%');
  if (!near(X.sibs(2), 7 / 16, 1e-12)) say('two siblings give 7/16');
  // the three tests: more sensitive in the order killing, flow, beads
  if (!(X.TESTS.cdc.need > X.TESTS.flow.need && X.TESTS.flow.need > X.TESTS.bead.need)) say('the tests are out of order');
  // allele frequencies: each gene adds up to 1 or less, and the drawn pool stays near them
  for (const l of X.LOCI) { const sum = Object.values(X.FREQ[l]).reduce((a, b) => a + b, 0); if (sum > 1.0051 || sum < 0.93) say(`HLA-${l} frequencies add up to ${sum}`); }
  if (X.POOL.length !== 100) say('the pool must hold 100 donors');
  const big = 1 - (1 - 0.289) ** 2; if (!near(X.carriers('A2'), big, 0.13)) say(`A2 carriers ${X.carriers('A2')}, from the frequency ${big}`);
  if (X.cpra([]) !== 0) say('no antibodies, cPRA 0');
  // the cases show what their names promise
  const v = (c, pt, dn, t) => { const k = X.caseOf(c); return X.verdict(k.donors.find(d => d.id === dn), k.patients.find(p => p.id === pt), t || 'cdc'); };
  if (v('family', 'pt', 'fa').stop !== 'blood' || v('family', 'pt', 'si').count !== 0 || v('family', 'pt', 'br').count !== 6 || v('family', 'pt', 'mo').count !== 3) say('the family case is off');
  if (v('preg', 'pt', 'hu').stop !== 'cross' || v('preg', 'pt', 'da').stop !== 'cross' || v('preg', 'pt', 'so').stop) say('the pregnancy case is off');
  if (v('wrong', 'pt', 'si').stop !== 'blood' || v('wrong', 'pt', 'si').count !== 0 || v('wrong', 'pt', 'ng').stop) say('the wrong blood case is off');
  if (v('faint', 'pt', 'co').stop || v('faint', 'pt', 'co', 'flow').stop !== 'warn' || v('faint', 'pt', 'co', 'bead').stop !== 'warn') say('the faint antibody case is off');
  if (!v('swap', 'p1', 'd1').stop || !v('swap', 'p2', 'd2').stop || v('swap', 'p2', 'd1').stop || v('swap', 'p1', 'd2').stop) say('the swap must fail at home and work across');
  // a child has one haplotype from each parent, and nobody makes antibody to a type they carry
  for (const c of X.CASES.map(k => X.caseOf(k.id))) for (const p of c.patients) for (const t of Object.keys(p.abs)) if (all(p).has(t)) say(`${c.id}: ${p.name} has antibody against an own type ${t}`);
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('transplant-match-lab');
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
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && (!g.why[0] || g.why[0] === 'Not that one.'))) bad(`${o.id} graded ${g.ok}, ${g.why[0]}`); }
  } else {
    if (!(p.key > 0)) bad('a typed question with no answer');
    if (!X.grade(p, { v: p.key }).ok) bad('its own answer is graded wrong');
    if (!X.grade(p, { v: +p.key.toFixed(1) }).ok) bad('the answer to one decimal is graded wrong');
    if (X.grade(p, { v: p.key * 3 }).ok) bad('three times the answer is graded right');
  }
  const right = p.options ? p.options.find(o => o.ok).t : '';
  if (p.type === 'count') { if (p.key !== fresh(p.d, p.p)) bad(`key ${p.key}, by hand ${fresh(p.d, p.p)}`); if (p.rel === 'parent' && p.key > 3) bad('a parent can bring 3 new types at most'); }
  else if (p.type === 'stop') {
    const b = !GIVES[p.d].includes(p.p), want = b && p.cross ? /^Both/ : b ? /^The blood groups do not fit/ : p.cross ? /but the crossmatch/ : /nothing here rules it out/;
    if (!want.test(right)) bad(`${p.d} into ${p.p}, crossmatch ${p.cross}: ${right}`);
  } else if (p.type === 'serum') {
    const hit = o => o.t.match(/[A-Z]+\d+/g).some(t => p.ab.includes(t));
    for (const o of p.options) if ((p.ask === 'free' ? !hit(o) : hit(o)) !== !!o.ok) bad(`${o.t} against ${p.ab}`);
  } else if (p.type === 'swap') {
    const a = fails(p.dns[0], p.pts[1]), b = fails(p.dns[1], p.pts[0]);
    const want = !a && !b ? /^Yes/ : a && b ? /both arrows fail/ : a ? new RegExp('donor 1 to patient 2 fails on ' + (a === 'blood' ? 'blood' : 'antibodies')) : new RegExp('donor 2 to patient 1 fails on ' + (b === 'blood' ? 'blood' : 'antibodies'));
    if (!want.test(right)) bad(`arrows ${a || 'pass'} and ${b || 'pass'}: ${right}`);
    if (!fails(p.dns[0], p.pts[0]) || !fails(p.dns[1], p.pts[1])) bad('a couple that fits needs no swap');
    for (const q of p.pts) for (const t of Object.keys(q.abs)) if (all(q).has(t)) bad(`antibody against an own type ${t}`);
  } else if (p.type === 'haplo') {
    const ts = right.split(', '), par = p.ask === 'father' ? p.fa : p.mo, passed = p.ask !== 'motherOther';
    if (ts.length !== 3 || !ts.every(t => all(par).has(t))) bad(`${right} is not in that parent`);
    if (!ts.every(t => all(p.ch).has(t) === passed)) bad(`${right} and the child do not agree`);
    for (const o of p.options) if (!o.ok) { const q = o.t.split(', '); if (q.every(t => all(par).has(t)) && q.every(t => all(p.ch).has(t) === passed)) bad(`${o.t} would be right too`); }
  } else if (p.type === 'sibs') {
    // count the kinds of families one by one: 4 equal kinds of child
    let n = 0, tot = 4 ** p.k; for (let c = 0; c < tot; c++) { const kids = Array.from({ length: p.k }, (_, i) => Math.floor(c / 4 ** i) % 4), sh = kids.map(z => [2, 1, 1, 0][z]); if (p.ask === 'any' ? sh.includes(2) : p.ask === 'none' ? !sh.includes(2) : p.ask === 'half' ? sh.every(z => z === 1) : sh.every(z => z === 0)) n++; }
    if (!near(p.key, 100 * n / tot, 1e-9)) bad(`key ${p.key}, by counting ${100 * n / tot}`);
    if (!X.grade(p, { v: n / tot, frac: true, unit: '' }).ok) bad('the fraction is graded wrong');
  } else if (p.type === 'cpra') {
    let none = 1; if (p.ask === 'any') for (let i = 0; i < p.n; i++) none *= p.c / 100;
    const key = p.ask === 'any' ? 100 * (1 - none) : p.ask === 'expect' ? p.n - p.n * p.c / 100 : 100 * (p.k - 1) / p.k;
    if (!near(p.key, key, 1e-6)) bad(`key ${p.key}, by hand ${key}`);
  } else if (p.type === 'tests' && !p.which) bad('no variant');
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('transplant-match-lab');
  if (data.slug !== 'transplant-match-lab') errs.push(`slug "${data.slug}" must be "transplant-match-lab"`);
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
