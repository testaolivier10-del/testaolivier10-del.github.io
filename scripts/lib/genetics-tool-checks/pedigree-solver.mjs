/* Validator for genetics/data/tools/pedigree-solver.json (Pedigree Solver), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame of the data file, then 300 seeded problems of every type, autosomal and
   X-linked, each rebuilt with the model the page runs and checked against all(), a separate enumeration written here:
   people are pairs of chromosomes, children take one from each parent, and sex follows from the Y. The model never
   marks its own work. */
import { runtime, topicOk, SKILLS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
export const MODES = ['AR', 'AD', 'XR', 'XD', 'Y'];
const BAD = /NaN|undefined|Infinity|\[object|null/;
// every pair of chromosomes a man or a woman can have; "1" marks the allele for the trait
const KINDS = {
  AR: { m: [['0', '0'], ['0', '1'], ['1', '1']] }, AD: { m: [['0', '0'], ['0', '1'], ['1', '1']] },
  XR: { f: [['X0', 'X0'], ['X0', 'X1'], ['X1', 'X1']], m: [['X0', 'Y'], ['X1', 'Y']] }, XD: { f: [['X0', 'X0'], ['X0', 'X1'], ['X1', 'X1']], m: [['X0', 'Y'], ['X1', 'Y']] },
  Y: { f: [['X', 'X']], m: [['X', 'Y0'], ['X', 'Y1']] },
};
KINDS.AR.f = KINDS.AR.m; KINDS.AD.f = KINDS.AD.m;
export const copies = g => g.filter(c => c.endsWith('1')).length;
const ill = (g, mode) => { const n = copies(g); return mode === 'AR' ? n === 2 : mode === 'XR' ? n === g.filter(c => c[0] === 'X').length : n > 0; };
const auto = m => m === 'AR' || m === 'AD';
/* P(this child's pair | the parents' pairs): all four draws of one chromosome from each, kept when they give its sex. */
function pass(dad, mom, sex, mode) {
  const out = new Map(); let n = 0;
  for (const a of dad) for (const b of mom) {
    const male = a.startsWith('Y') || b.startsWith('Y');
    if (!auto(mode) && male !== (sex === 'm')) continue;
    n++; const k = [a, b].sort().join(); out.set(k, (out.get(k) || 0) + 1);
  }
  for (const k of out.keys()) out.set(k, out.get(k) / n);
  return out;
}
/* Every way the whole family can be, with its chance given the founders. only: genotype rule for founders (risk). */
export function all(P, mode, only) {
  const B = Object.fromEntries(P.people.map(p => [p.id, p])), ids = P.people.map(p => p.id), out = [], g = {};
  const go = (i, w) => {
    if (i === ids.length) { out.push([{ ...g }, w]); return; }
    const p = B[ids[i]], t = p.parents && pass(g[p.parents[0]], g[p.parents[1]], p.sex, mode);
    for (const k of KINDS[mode][p.sex]) {
      if (ill(k, mode) !== !!p.affected || (only && !p.parents && !only(p, k))) continue;
      const q = t ? t.get([...k].sort().join()) || 0 : 1; if (!q) continue;
      g[p.id] = k; go(i + 1, w * q);
    }
    delete g[p.id];
  };
  go(0, 1);
  return out;
}
export const possible = (list, id) => [...new Set(list.map(([g]) => copies(g[id])))].sort();
/* The groups that cannot be, found by blanking: forget the symbols of everyone outside the group. */
const blank = (P, ids, mode) => {
  const B = Object.fromEntries(P.people.map(p => [p.id, p])), kid = ids.find(i => B[i].parents && ids.some(j => B[i].parents.includes(j))) || ids[0], c = B[kid];
  const kinds = id => KINDS[mode][B[id].sex].filter(k => !ids.includes(id) || ill(k, mode) === !!B[id].affected);
  if (!c.parents) return kinds(kid).length > 0;
  return kinds(c.parents[0]).some(a => kinds(c.parents[1]).some(b => { const t = pass(a, b, c.sex, mode); return kinds(kid).some(k => t.has([...k].sort().join())); }));
};
export const cannot = (P, ids, mode) => !blank(P, ids, mode);
/* The risk for the next child, with open founders taken as not carrying the allele. */
export function chance(P, mode, next, event) {
  const ex = all(P, mode), free = new Set(P.people.filter(p => !p.parents && possible(ex, p.id).length > 1).map(p => p.id));
  let hit = 0, tot = 0;
  for (const [g, w] of all(P, mode, (p, k) => !free.has(p.id) || copies(k) === 0)) {
    tot += w;
    for (const s of next.sex ? [next.sex] : ['m', 'f']) for (const [k, q] of pass(g[next.parents[0]], g[next.parents[1]], s, mode)) {
      const on = ill(k.split(','), mode), car = !on && copies(k.split(',')) === 1;
      if (event === 'carrier' ? car : on) hit += w * q / (next.sex ? 1 : 2);
    }
  }
  return hit / tot;
}

export function recheck(p, w, errs) {
  const { M, model: X, Pedigree } = runtime('pedigree-solver');
  const bad = m => errs.push(`${w}: ${m}`), P = p.P;
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints].join(' '))) bad('a text prints NaN, undefined or null');
  if (!p.solution.length || p.hints.length < 2) bad('no solution or hints');
  if (!SKILLS.has(p.practice)) bad(`practice ${p.practice}`);
  // the drawing: the course's own pedigree code numbers the people the same way
  const pb = Pedigree.check({ trait: 'x', people: P.people.map(q => ({ ...q, ...(q.parents ? { parents: [...q.parents] } : {}), ...(P.next && P.next.parents[0] === q.id ? { partners: [P.next.parents[1]] } : {}) })) });
  if (pb.length) bad(`GenPedigree: ${pb[0]}`);
  if (P.rows.some(r => r.length > 6)) bad('a row is wider than six');
  if (p.type === 'modes') {
    const want = p.modes.filter(m => all(P, m).length);
    if (want.join() !== p.key.join()) bad(`key ${p.key}, enumeration ${want}`);
    if (!want.length || (p.x && want.length === 5)) bad('nothing to decide');
    const n = p.modes.length;
    for (let k = 0; k < 2 ** n; k++) { const a = {}; p.modes.forEach((m, i) => { a[m] = !!((k >> i) & 1); }); const g = X.gradeModes(p, a), ok = p.modes.every(m => a[m] === want.includes(m)); if (g.ok !== ok || (!ok && !g.why.length)) bad(`graded ${JSON.stringify(a)} as ${g.ok}`); }
  } else if (p.type === 'breaker') {
    if (all(P, p.mode).length) bad(`${p.mode} fits this family`);
    const size = p.x ? 2 : 3, ids = P.people.map(q => q.id), B = Object.fromEntries(P.people.map(q => [q.id, q])), right = [];
    if (P.people.some(q => cannot(P, [q.id], p.mode))) bad('one person alone rules it out');
    for (const c of P.people) if (c.parents) for (const g of size === 2 ? c.parents.map(q => [q, c.id]) : [[...c.parents, c.id]]) if (cannot(P, g, p.mode)) right.push(g);
    if (right.length !== 1 || [...right[0]].sort().join() !== [...p.key].sort().join()) bad(`key ${p.key}, enumeration ${JSON.stringify(right)}`);
    if (size === 2) for (const c of P.people) if (c.parents && cannot(P, [...c.parents, c.id], p.mode) && !c.parents.some(q => cannot(P, [q, c.id], p.mode))) bad('another child and both parents rule it out too');
    if (size === 3) for (const c of P.people) if (c.parents && c.parents.some(q => cannot(P, [q, c.id], p.mode))) bad('a pair is enough');
    const pick = (n, from = 0, cur = []) => (cur.length === n ? [cur] : ids.slice(from).flatMap((x, i) => pick(n, from + i + 1, [...cur, x])));
    for (const s of pick(size)) { const g = X.gradeBreaker(p, s), ok = [...s].sort().join() === [...p.key].sort().join(); if (g.ok !== ok || (!ok && !g.why.length)) bad(`graded ${s} as ${g.ok}`); }
    void B;
  } else if (p.type === 'geno') {
    const s = possible(all(P, p.mode), p.who), key = s.length > 1 ? 'open' : String(s[0]);
    if (!s.length) bad(`${p.mode} does not fit`);
    if (key !== p.key) bad(`key ${p.key}, enumeration ${s}`);
    if (p.choices.filter(c => X.gradeGeno(p, c.value).ok).length !== 1) bad('not exactly one right choice');
    for (const c of p.choices) if (!X.gradeGeno(p, c.value).ok && !X.gradeGeno(p, c.value).why.length) bad('a wrong choice has no reason');
  } else {
    const v = chance(P, p.mode, P.next, p.event);
    if (!Number.isFinite(v) || Math.abs(v - p.key) > 1e-9 || Math.abs(p.num / p.den - v) > 1e-9) bad(`key ${p.num}/${p.den}, enumeration ${v}`);
    if (!X.gradeRisk(p, v).ok || (v && !X.gradeRisk(p, M.round(v, 3)).ok)) bad('its key is graded wrong');
    if (!new RegExp(`(^|[^\\d/])${p.num === p.den ? '1' : p.num === 0 ? '0' : `${p.num}/${p.den}`}([^\\d/]|$)`).test(p.solution[p.solution.length - 1])) bad('the solution does not end at the answer');
    for (const [x, why] of p.slips) if (X.gradeRisk(p, x).ok || !why) bad(`the slip ${x} is graded right`);
    for (let d = 2; d <= 12; d++) for (let n = 0; n <= d; n++) if (Math.abs(n / d - v) > 0.006 && X.gradeRisk(p, n / d).ok) bad(`${n}/${d} is graded right`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('pedigree-solver');
  if (data.slug !== 'pedigree-solver') errs.push(`slug "${data.slug}" must be "pedigree-solver"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
  for (const x of [false, true]) for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const w = `${t.value}${x ? ' X' : ''} seed ${seedOf(i)}`, p = X.generate(M.rng(seedOf(i)), t.value, x), before = errs.length;
    if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
    if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
    if (!x && /X-linked|Y-linked|<sup>/.test([p.text, p.todo, ...p.solution, ...p.hints].join(' '))) errs.push(`${w}: an autosomal problem speaks of the X`);
    recheck(p, w, errs);
    if (errs.length > before + 3) return errs;
  }
  return errs;
}
