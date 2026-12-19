/* AP® Chemistry lean group 1, the five must fixes of docs/tools-v2-reviews/chem-lean1-review-2026-12-19.md, as
   tests that read the same code and data the pages run:
   1. Periodic trends Explore: for every ordered pair of the table's atoms (and every atom/ion pair) on all three
      trends, the cause line's reasoning predicts the direction the data shown go; equal values print "same" and
      no reasoning; the radius set has O > F and Ge > As.
   2. Spectrum: the step line's claim about which way each shared peak moves matches the peaks, for every pair.
   3. The "?" text says noble gases rarely bond (not "form no bonds").
   4. Particle diagrams: no explanation prints "0.0%".
   5. Explore and the drill draw a weak acid by one rule (ApChemMath.particles.weakPairs: at least one ion pair). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apchem-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apchem-build.mjs';

const { M } = runtime();
const TR = M.trends;
const data = slug => JSON.parse(readFileSync(join(ROOT, 'chem', 'data', 'tools', `${slug}.json`), 'utf8'));
const page = slug => readFileSync(join(ROOT, 'chem', 'assets', 'tools', `${slug}.js`), 'utf8');

const PT = data('periodic-trends-pes');
const TABLE = PT.elements.filter(e => [1, 2, 13, 14, 15, 16, 17, 18].includes(e.g) && e.p <= 4);
const bySym = Object.fromEntries(PT.elements.map(e => [e.s, e]));
const IONS = Object.fromEntries((PT.ions || []).filter(x => bySym[x.el] && bySym[x.el].p <= 4).map(x => [x.el, x]));

/* What the reasoning part claims, as a predicted change of the value from a to b (+1 up, -1 down), or 0 for none. */
function predicted(parts, a, b, key, ia, ib) {
  const txt = parts.slice(0, -1).map(p => p.t).join(' | ');
  const nb = ib ? ib.s : b.s;
  const pullB = d => (key === 'r' ? -d : d);         // b pulls harder (+1) → radius down, IE and EN up
  if (/compare the data/.test(txt)) return 0;
  let m;
  if ((m = /exception: d electrons shield poorly, so (\w+) pulls harder/.exec(txt))) return pullB(m[1] === b.s ? 1 : -1);
  if ((m = /^(\w+): new \dp subshell/.exec(txt)) || (m = /^(\w+): two \dp electrons pair up/.exec(txt))) return m[1] === b.s ? -1 : 1;
  if ((m = /exception: (\w+)’s (lone|paired) \dp electron/.exec(txt))) return m[1] === b.s ? -1 : 1;
  if (/stronger pull/.test(txt)) return pullB(1);
  if (/weaker pull/.test(txt)) return pullB(-1);
  if (/more repulsion|outer shell back/.test(txt)) return key === 'r' ? 1 : 0;
  if (/outer shell gone|less repulsion/.test(txt)) return key === 'r' ? -1 : 0;
  throw new Error(`unknown reasoning for ${a.s}→${nb} ${key}: ${txt}`);
}
function checkPair(a, b, key, ia, ib) {
  const parts = TR.exploreCause(a, b, key, ia, ib), res = parts[parts.length - 1].t, w = `${ia ? ia.s : a.s} → ${ib ? ib.s : b.s} (${key}): ${parts.map(p => p.t).join(' | ')}`;
  const va = TR.drawnValue(a, ia, key), vb = TR.drawnValue(b, ib, key);
  if (va == null || vb == null) { assert.match(res, /^no (bonded radius|value) for /, w); return; }
  const sa = parseFloat(TR.valText(a, ia, key)), sb = parseFloat(TR.valText(b, ib, key)), dir = Math.sign(sb - sa);
  const word = /^(\w+):/.exec(res)[1];
  assert.equal(word, dir === 0 ? 'same' : key === 'r' ? (dir > 0 ? 'larger' : 'smaller') : (dir > 0 ? 'higher' : 'lower'), w);
  const want = predicted(parts, a, b, key, ia, ib);
  if (dir === 0) assert.equal(want, 0, `equal values must not carry a reasoning: ${w}`);
  else if (want !== 0) assert.equal(want, dir, `the reasoning leads to the wrong result: ${w}`);
  return parts.map(p => p.t).join(' | ');
}

test('trends data: one covalent radius set with O > F and Ge > As (Cordero 2008)', () => {
  assert.ok(bySym.O.r > bySym.F.r, `O ${bySym.O.r}, F ${bySym.F.r}`);
  assert.ok(bySym.Ge.r > bySym.As.r, `Ge ${bySym.Ge.r}, As ${bySym.As.r}`);
  assert.match(PT.sources.radius, /Cordero/);
});

test('trends Explore: every ordered pair of atoms on every trend gives a cause that leads to the data shown', () => {
  let n = 0;
  for (const key of ['r', 'ie', 'en']) for (const a of TABLE) for (const b of TABLE) if (a !== b) { checkPair(a, b, key); n++; }
  assert.equal(n, 3 * TABLE.length * (TABLE.length - 1));
});

test('trends Explore: pairs with ions (atom and its ion, ion and ion, ion and another atom) give no wrong cause', () => {
  const ionAtoms = TABLE.filter(e => IONS[e.s]);
  for (const key of ['r', 'ie', 'en']) for (const a of TABLE) for (const b of TABLE) for (const ia of [null, IONS[a.s]]) for (const ib of [null, IONS[b.s]]) {
    if ((ia === undefined) || (ib === undefined) || (a === b && !!ia === !!ib)) continue;
    if (!ia && !ib) continue;
    checkPair(a, b, key, ia || null, ib || null);
  }
  assert.ok(ionAtoms.length >= 10);
});

test('trends Explore: the review cases name their exception, in both orders', () => {
  const cases = [['Al', 'Ga', 'r', /d electrons shield poorly/], ['Al', 'Ga', 'ie', /d electrons shield poorly/], ['Al', 'Ga', 'en', /d electrons shield poorly/],
    ['Si', 'Ge', 'en', /d electrons shield poorly/], ['Ca', 'Ga', 'ie', /new 4p subshell/], ['Al', 'Ca', 'ie', /Al’s lone 3p electron/],
    ['O', 'F', 'r', /(stronger|weaker) pull/], ['Ge', 'As', 'r', /(stronger|weaker) pull/], ['Ge', 'Se', 'r', /compare the data.*same:/]];
  for (const [x, y, key, re] of cases) for (const [a, b] of [[x, y], [y, x]]) {
    const t = checkPair(bySym[a], bySym[b], key);
    assert.match(t, re, `${a} → ${b} ${key}: ${t}`);
  }
});

test('trends Spectrum: every step line says truly which way each shared peak moves', () => {
  const withPes = TABLE.filter(e => e.pes);
  const pairsSeen = new Set();
  for (const a of withPes) for (const b of withPes) if (a !== b) {
    const parts = TR.specCompare(a, b), t = parts.map(p => p.t).join(' | ');
    const A = Object.fromEntries(a.pes.map(p => [p[0], p[1]])), shared = b.pes.filter(p => A[p[0]] != null);
    const move = p => (p[1] > A[p[0]] ? 'left' : p[1] < A[p[0]] ? 'right' : 'none');
    let m;
    if ((m = /(?:every shared peak|the peak) moves (left|right)/.exec(t))) { for (const p of shared) assert.equal(move(p), m[1], `${t} (${p[0]})`); continue; }
    m = /inner peaks move (left|right)/.exec(t); assert.ok(m, t);
    const odd = /\| (\dp) moves (left|right)/.exec(t); assert.ok(odd, `no named exception: ${t}`);
    for (const p of shared) assert.equal(move(p), p[0] === odd[1] ? odd[2] : m[1], `${t} (${p[0]})`);
    pairsSeen.add([a.s, b.s].sort().join('-'));
  }
  assert.deepEqual([...pairsSeen].sort(), ['As-Se', 'N-O', 'P-S']);
});

test('trends "?": noble gases rarely bond (Kr and Xe form a few compounds), and the spectrum text names the pairing exception', () => {
  const src = page('periodic-trends-pes');
  assert.doesNotMatch(src, /form no bonds/);
  assert.match(src, /Noble gases rarely form bonds \(krypton and xenon form a few compounds with fluorine and oxygen\)/);
  assert.doesNotMatch(src, /every peak moves left/);
  assert.match(src, /the outer p peak moves a little right/);
});

test('particle diagrams: no explanation or solution prints 0.0% (two significant figures)', () => {
  const d = data('particle-diagrams'), c = d.contexts.find(x => x.kind === 'acid');
  for (const pct of [0.0025, 0.0079, 0.024, 1.3, 7.9]) assert.doesNotMatch(M.particles.pctText(pct), /^0\.0$|^0$/);
  for (let s = 1; s <= 600; s++) {
    const p = M.particles.generate(M.rng(s), c), all = JSON.stringify([p.why, p.solution, p.steps]);
    assert.doesNotMatch(all, /\b0\.0+%/, `seed ${s}`);
    if (!p.extra.strong) assert.ok(all.includes(M.particles.pctText(p.extra.pct) + '%'), `seed ${s}: the real percent is printed`);
  }
});

test('particle diagrams: Explore and the drill draw a weak acid by the same rule (at least one ion pair)', () => {
  const d = data('particle-diagrams'), c = d.contexts.find(x => x.kind === 'acid'), EX = d.explore;
  // the drill: the keyed weak acid picture has weakPairs(pct, N) ion pairs, and the no-ion picture is explained
  let weak = 0;
  for (let s = 1; s <= 600; s++) {
    const p = M.particles.generate(M.rng(s), c);
    if (p.extra.strong) continue; weak++;
    const key = p.options[p.correct].svg, ions = (key.match(/>O⁺</g) || []).length;   // each H₃O⁺ carries one O⁺ label
    assert.equal(ions, M.particles.weakPairs(p.extra.pct, p.extra.N), `seed ${s}`);
    assert.match(JSON.stringify(p.why), /a picture with no ions shows no acid behavior/);
  }
  assert.ok(weak > 100);
  // Explore: its weak acids use the same function, so acetic acid (1.3%) draws one pair of ten, never zero
  const src = page('particle-diagrams');
  assert.match(src, /M\.particles\.weakPairs\(pct, EX\.acidN\)/);
  assert.doesNotMatch(src, /none of these/);
  for (const x of EX.acids) {
    const a = c.acids.find(y => y.formula === x.formula);
    if (a.strong) continue;
    const pct = M.weakAcid(EX.acidC, a.Ka).percent, n = M.particles.weakPairs(pct, EX.acidN);
    assert.ok(n >= 1 && n <= Math.max(1, Math.round(EX.acidN * pct / 100)), `${a.formula}: ${n}`);
  }
  // the generator's filter and the validator describe the code: one pair may overstate, never understate
  const math = readFileSync(join(ROOT, 'chem', 'assets', 'tools', 'chem-tool-math.js'), 'utf8');
  assert.match(math, /if\(!acid\.strong && weakPairs\(pct, N\) !== 1\) return null;/);
  assert.doesNotMatch(math, /must not overstate the ionization/);
  const val = readFileSync(join(ROOT, 'scripts', 'lib', 'apchem-tool-checks', 'particle-diagrams.mjs'), 'utf8');
  assert.doesNotMatch(val, /overstates "mostly un-ionized"/);
});
