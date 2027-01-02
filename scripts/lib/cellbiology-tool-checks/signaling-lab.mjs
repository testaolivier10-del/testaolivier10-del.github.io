/* Validator for cellbiology/data/tools/signaling-lab.json (Signaling Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   model. last() reads a path from its END: the last changed step decides, times the signs after it. ins() is the insulin path of
   Chapter 13 written as plain logic. solve() lists every straight path that explains the dishes; a problem that asks for an order
   must leave exactly one, and one that says "cannot tell" must leave both orders open. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const word = l => ['off', 'ok', 'rev', 'on'][(l[0] ? 2 : 0) + (l[1] ? 1 : 0)];

export function last(order, signs, set) { // [without, with] the signal
  let net = 1;
  for (let i = order.length - 1; i >= 0; i--) { net *= signs[i + 1]; if (set[order[i]]) { const v = (set[order[i]] === 'on') === (net > 0); return [v, v]; } }
  net *= signs[0]; return [net < 0, net > 0];
}
export const GROW = ['R', 'Ras', 'Raf', 'MEK', 'ERK'];
export function ins(set, sig) {
  const st = (id, v) => (set[id] ? set[id] === 'on' : v), r = st('R', sig), pi3k = st('PI3K', r);
  const pip3 = set.PI3K === 'off' ? false : pi3k || set.PTEN === 'off', akt = st('Akt', pip3), tsc = st('TSC', !akt), mtor = st('mTOR', !tsc);
  return { R: r, PI3K: pi3k, PTEN: set.PTEN !== 'off', pip3, Akt: akt, TSC: tsc, mTOR: mtor, out: mtor };
}
export function grow(set, sig) { const o = {}; let v = sig; for (const id of GROW) o[id] = v = set[id] ? set[id] === 'on' : v; o.out = v; return o; }
export const real = (id, set) => [false, true].map(g => (id === 'grow' ? grow : ins)(set, g).out);
export function solve(genes, rows) {
  const out = [], n = genes.length;
  const go = (left, order) => { if (left.length) return left.forEach(g => go(left.filter(x => x !== g), [...order, g]));
    for (let m = 0; m < 2 ** (n + 1); m++) { const signs = Array.from({ length: n + 1 }, (_, i) => (m >> i & 1 ? -1 : 1)); if (rows.every(w => word(last(order, signs, w.set)) === word(w.look))) out.push({ order, signs }); } };
  go(genes, []); return out;
}
const BLOT = { grow: { 'P-receptor': a => a.R, 'Ras with GTP': a => a.Ras, 'P-MEK': a => a.Raf, 'P-ERK': a => a.MEK, 'P-RSK': a => a.ERK }, ins: { 'P-receptor': a => a.R, 'PTEN protein': (a, s) => s.PTEN !== 'off', PIP3: a => a.pip3, 'P-Akt': a => a.Akt, 'TSC2 protein': (a, s) => s.TSC !== 'off', 'P-S6K': a => a.mTOR } };
export const TARGET = { Erlotinib: 'R', Trametinib: 'MEK', Ulixertinib: 'ERK', Pictilisib: 'PI3K', 'MK-2206': 'Akt', Rapamycin: 'mTOR' };
const lanes = (id, set, drug) => { const f = id === 'grow' ? grow : ins, L = [[set, false], [set, true]]; if (drug) L.push([{ ...set, [drug[1]]: 'off' }, true]); return Object.entries(BLOT[id]).map(([name, g]) => [name, ...L.map(([s, sig]) => !!g(f(s, sig), / protein$/.test(name) ? set : s))].join()); };

export function recheck(p0, w, errs) {
  const { model: X } = runtime('signaling-lab'), p = arr(p0), bad = m => errs.push(`${w}: ${m}`);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t)].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  let key = null;
  if (p.type === 'order') {
    const S = solve(p.genes, p.rows); if (S.length !== 1) return bad(`${S.length} paths fit the dishes`);
    if (S[0].order.join() !== p.truth.order.join() || S[0].signs.join() !== p.truth.signs.join()) bad('the key is not the path that fits');
    if (!X.check(p, p.truth).ok) bad('the key is graded wrong'); if (!X.check(p, { order: p.genes.map(() => null), signs: p.truth.signs }).blank) bad('an empty path is graded');
    const f = { order: p.truth.order, signs: p.truth.signs.map((q, i) => (i < 2 ? -q : q)) }, v = X.check(p, f); if (v.ok || !v.why[0] || BAD.test(v.why[0])) bad('a wrong sign passes');
    const r = { order: [...p.truth.order].reverse(), signs: p.truth.signs }; if (X.check(p, r).ok) bad('the reverse order passes');
    if (!p.solution.some(t => t.includes('Order: ' + p.truth.order.join(', then ')))) bad('the solution does not name the order'); return;
  }
  if (p.type === 'tell') {
    if (p.enz) { const pr = p.rows[3], a = p.rows[1].pile, b = p.rows[2].pile; if (a === b) bad('two enzymes leave the same pile'); key = !pr ? 'no' : pr.pile === a ? p.genes[0] : pr.pile === b ? p.genes[1] : '?'; }
    else { const f = [...new Set(solve(p.genes, p.rows).map(h => h.order[0]))]; if (!f.length) bad('no path fits'); key = f.length === 1 ? f[0] : 'no'; }
  } else if (p.type === 'double') {
    const P = typeof p.path === 'string' ? null : p.path, ids = Object.keys(p.set); if (ids.length !== 2) bad('not two changes');
    if (P && P.kind === 'enzyme') key = String(P.nodes.findIndex(n => p.set[n.id] === 'off')); else if (P) key = word(last(P.nodes.map(n => n.id), [P.s0, ...P.nodes.map(n => n.s)], p.set)); else { key = word(real(p.path, p.set)); if (p.set[TARGET[p.drug]] !== 'off' || !p.text.includes(p.drug === 'MK-2206' ? p.drug : p.drug.toLowerCase())) bad('the drug does not act on that step'); }
  } else if (p.type === 'settle') {
    const [a, b] = p.two; for (const h of p.two) if (!p.rows.every(r => word(last(h.order, h.signs, r.set)) === word(r.look))) bad('a path does not fit the dishes'); if (a.order.join() === b.order.join()) bad('the two paths have one order');
    const split = p.options.filter(o => word(last(a.order, a.signs, o.set)) !== word(last(b.order, b.signs, o.set))); if (split.length !== 1) bad(`${split.length} experiments tell the paths apart`); key = split[0]?.key;
  } else if (p.type === 'fault') {
    const shown = p.blot.map(r => [r.name, ...r.v].join()).join('|'), ok = X.FAULTS[p.path].filter(f => p.options.some(o => o.key === f[0] + f[1]) && lanes(p.path, { [f[0]]: f[1] }, p.drug).join('|') === shown); if (ok.length !== 1) bad(`${ok.length} offered faults explain the blot`); key = ok[0] && ok[0][0] + ok[0][1];
    if (p.drug && TARGET[p.drug[0]] !== p.drug[1]) bad('the drug does not act on that step');
  } else if (p.type === 'make') {
    const ids = p.path === 'grow' ? GROW : ['R', 'PI3K', 'PTEN', 'Akt', 'TSC', 'mTOR']; let n = 0; if (word(real(p.path, p.set)) === p.goal) bad('nothing has to be done');
    for (const id of ids) for (const v of ['off', 'on']) { if (p.set[id] || id === 'PTEN' && v === 'on') continue; const s = { ...p.set, [id]: v }, ok = !p.lock.includes(id) && word(real(p.path, s)) === p.goal, g = X.check(p, s); if (g.ok !== ok) bad(`${id} ${v} graded ${g.ok}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad(`no reason for ${id} ${v}`); n += ok; }
    if (!n || n !== p.ways.length) bad(`${n} ways, ${p.ways.length} listed`); if (!X.check(p, p.set).blank) bad('no change is graded'); return;
  }
  if (key !== p.answer) bad(`key ${p.answer}, solved ${key}`);
  if (new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('an option twice');
  for (const o of p.options) { const v = X.check(p, o.key); if (v.ok !== (o.key === key)) bad(`${o.key} graded wrong`); if (!v.ok && (!v.why[0] || BAD.test(v.why[0]))) bad(`no reason for ${o.key}`); }
  if (!X.check(p, null).blank) bad('blank is graded');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('signaling-lab');
  if (data.slug !== 'signaling-lab') errs.push(`slug "${data.slug}"`);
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
