/* Spectroscopy Lab, tools v2 (docs/tools-v2-spectroscopy-brief.md): the drills ask only what the data answers, every
   band kind's range holds the bands it names, the splitting the course's compounds show is the n + 1 rule's, and the
   generated pools have the depth the brief claims (counted here; the predicted molecules are counted in the browser by
   scripts/tools-v2/spectroscopy-sweep.mjs). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('../../ochem/assets/tools/spectroscopy.js', import.meta.url), 'utf8');
const EXP = readFileSync(new URL('../../ochem/assets/tools/spectroscopy-explore.js', import.meta.url), 'utf8');
function span(start, open){
  const i = SRC.indexOf(start); assert.ok(i >= 0, start);
  const o = SRC.indexOf(open, i); let d = 0, j = o;
  for(; j < SRC.length; j++){ const c = SRC[j]; if(c === '[' || c === '{') d++; else if(c === ']' || c === '}'){ d--; if(!d) break; } else if(c === "'"){ j = SRC.indexOf("'", j + 1); while(SRC[j - 1] === '\\') j = SRC.indexOf("'", j + 1); } else if(c === '/' && SRC[j + 1] !== '/' && SRC[j + 1] !== '*' && /[(,:|]\s*$/.test(SRC.slice(j - 3, j))){ j = SRC.indexOf('/', j + 1); while(SRC[j - 1] === '\\') j = SRC.indexOf('/', j + 1); } }
  return SRC.slice(i, j + 1);
}
const ctx = vm.createContext({ Math });
vm.runInContext([span('var COMPOUNDS = ', '['), span('var IR_BANDS = ', '['), span('var KINDS = ', '['), span('var EXTRA = ', '['),
  span('var LUMPED = ', '{'), span('var NOSPLIT = ', '{'), span('function kindOf(', '{'), span('function parseFormula(', '{'), span('function degreesOfUnsaturation(', '{'), span('function douPool(', '{'),
  "var SUB = '₀₁₂₃₄₅₆₇₈₉';", span('function sub(', '{'), span('function fText(', '{')].join(';\n'), ctx);
const { COMPOUNDS, KINDS, EXTRA } = ctx;

test('Name the band: every taught band of the 18 compounds has one kind, inside that kind’s range', () => {
  let n = 0;
  for(const c of COMPOUNDS) for(const b of c.ir){
    const k = ctx.kindOf(b.label);
    if(/substitut/.test(b.label)) { assert.equal(k, null, 'ring bends are not asked'); continue; }
    assert.ok(k, c.id + ': ' + b.label + ' has no kind');
    assert.ok(b.cm >= k.lo - 40 && b.cm <= k.hi + 40, c.id + ': ' + b.label + ' ' + b.cm + ' outside ' + k.k + ' ' + k.lo + '–' + k.hi);
    // at least three kinds absorb nowhere near it, so there are always three honest wrong choices
    assert.ok(KINDS.filter(x => x !== k && (b.cm < x.lo - 60 || b.cm > x.hi + 60)).length >= 3);
    n++;
  }
  console.log(`  pool: Name the band ${n} bands in the 18 compounds, plus the bands of ${EXTRA.length} predicted molecules`);
  assert.ok(n >= 45);
});

test('Read the signal: the course compounds split by the n + 1 rule, O–H and N–H are singlets', () => {
  const by = Object.fromEntries(COMPOUNDS.map(c => [c.id, c]));
  const m = (id, label) => by[id].nmr.find(s => s.label === label).mult;
  assert.equal(m('ethanol', 'CH₃'), 't'); assert.equal(m('ethanol', 'CH₂'), 'q'); assert.equal(m('ethanol', 'OH'), 's');
  assert.equal(m('isopropanol-sp', 'CH'), 'sept'); assert.equal(m('isopropanol-sp', '2 × CH₃'), 'd');
  assert.equal(m('etac', 'OCH₂'), 'q'); assert.equal(m('etac', 'CH₃C=O'), 's');
  assert.equal(m('acetone', '2 × CH₃'), 's'); assert.equal(m('pxylene', '4 × Ar–H'), 's');
  assert.equal(m('ethylamine', 'NH₂'), 's');
  let n = 0, mol = 0;
  for(const c of COMPOUNDS){ mol++; for(const s of c.nmr) if(/^(s|d|t|q|quint|sext|sept)$/.test(s.mult)) n++; }
  console.log(`  pool: Read the signal ${n} signals and ${mol} signal counts in the 18 compounds, plus ${EXTRA.filter(e => e[2]).length} predicted molecules`);
  assert.ok(n >= 35);
  // the predicted molecules used for splitting leave out the patterns that are not plain n + 1
  const nmrOff = EXTRA.filter(e => !e[2]).map(e => e[0]);
  ['1-butyne', '1-butene', 'Ethyl formate', 'N-methylacetamide', 'Methyl acrylate'].forEach(x => assert.ok(nmrOff.includes(x), x));
});

test('Degrees of unsaturation: hundreds of formulas, each answer the formula’s own', () => {
  const pool = ctx.douPool();
  console.log(`  pool: Degrees of unsaturation ${pool.length} formulas`);
  assert.ok(pool.length >= 500);
  const seen = new Set();
  for(const f of pool){
    const t = ctx.fText(f); seen.add(t);
    assert.equal(ctx.degreesOfUnsaturation(ctx.parseFormula(t)), f.u, t);
    assert.ok(f.h >= f.c - 2 && f.u <= Math.ceil(f.c * 0.7));
  }
  assert.equal(seen.size, pool.length, 'no formula twice');
  assert.equal(ctx.degreesOfUnsaturation(ctx.parseFormula('C₇H₆O')), 5);
  assert.equal(ctx.degreesOfUnsaturation(ctx.parseFormula('C₂H₃N')), 2);
});

test('Explore: neighbours never include O–H or N–H, and n + 1 lines from the multiplicity', () => {
  assert.ok(/!\/\^\(O\|N\)\$\/\.test\(m\.atoms\[k\]\.el\)/.test(EXP), 'exchangeable H do not split');
  assert.ok(/NEIGH = \{ s:0, d:1, t:2, q:3, quint:4, sext:5, sept:6/.test(EXP));
});

test('No em dashes in student text', () => {
  const strings = s => (s.match(/'(?:[^'\\\n]|\\.)*'/g) || []).join('\n');
  assert.ok(!/—/.test(strings(EXP)), 'explore');
  assert.ok(!/—/.test(strings(SRC)), 'spectroscopy.js');
});

test('Read the signal leaves out lumped counts, the ≡C–H 4 bond triplet and nitromethane’s predicted shift (review 2026-12-17)', () => {
  const { LUMPED, NOSPLIT } = ctx;
  ['toluene', 'benzaldehyde', 'phenol-sp', 'hexyne', 'styrene'].forEach(id => assert.ok(LUMPED[id], id + ' is not asked how many signals'));
  assert.ok(NOSPLIT['hexyne:≡CH']);
  assert.ok(/!NOSPLIT\[c\.id \+ ':' \+ s\.label\]/.test(SRC) && /if\(!LUMPED\[c\.id\]\) out\.push/.test(SRC));
  assert.equal(EXTRA.find(e => e[0] === 'Nitromethane')[2], 0, 'nitromethane is IR only');
  // the compounds still asked for a count list one signal per symmetry set
  const by = Object.fromEntries(COMPOUNDS.map(c => [c.id, c]));
  const sets = { ethanol: 3, acetone: 1, acetic: 2, etac: 3, ether: 2, ethylamine: 3, pxylene: 2, benzoic: 4, 'acetamide-sp': 2, 'acetonitrile-sp': 1, cyclohexanone: 3, 'nitrobenzene-sp': 3, 'isopropanol-sp': 3 };
  Object.entries(sets).forEach(([id, n]) => assert.equal(by[id].nmr.length, n, id));
  assert.equal(Object.keys(sets).length + Object.keys(LUMPED).length, COMPOUNDS.length);
});
