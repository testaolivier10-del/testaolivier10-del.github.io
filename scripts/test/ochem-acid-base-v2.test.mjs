/* Acid/Base Comparator, tools v2 (docs/tools-v2-acid-base-brief.md): the Explore picture agrees with the course's
   pKa table, every series teaches its one factor in the right direction, the charge shares are the resonance
   contributors', and every Test yourself part has the depth the brief claims (pool sizes counted here). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('../../ochem/assets/tools/acid-base.js', import.meta.url), 'utf8');
const EXP = readFileSync(new URL('../../ochem/assets/tools/acid-base-explore.js', import.meta.url), 'utf8');
// the data blocks of acid-base.js, run on their own (the page part needs a document)
function block(name){
  const i = SRC.indexOf('var ' + name + ' = ');
  assert.ok(i >= 0, name);
  const open = SRC.indexOf(name === 'ACIDS' || name === 'MULTI' ? '[' : '{', i);
  let d = 0, j = open;
  for(; j < SRC.length; j++){ const c = SRC[j]; if(c === '[' || c === '{') d++; else if(c === ']' || c === '}'){ d--; if(!d) break; } else if(c === "'"){ j = SRC.indexOf("'", j + 1); while(SRC[j - 1] === '\\') j = SRC.indexOf("'", j + 1); } }
  return JSON.parse(JSON.stringify(vm.runInNewContext('(' + SRC.slice(open, j + 1) + ')')));
}
const ACIDS = block('ACIDS'), MULTI = block('MULTI'), CB = block('CB'), MULTI_DRAWN = block('MULTI_DRAWN'), DRAWN = block('DRAWN');
const byId = Object.fromEntries(ACIDS.map(a => [a.id, a]));
const win = {}; vm.runInNewContext(EXP, { window: win, document: {}, Math, Object, String });
const TABS = JSON.parse(JSON.stringify(win.OchemAcidBaseExplore.TABS));

test('Explore: every acid shown is in the course table with the same pKa', () => {
  for(const t of TABS) for(const s of t.series){
    assert.ok(byId[s.id], s.id + ' is not in ACIDS');
    assert.equal(s.pKa, byId[s.id].pKa, s.id);
    const last = s.off[s.off.length - 1].t;
    assert.equal(last, 'pKa ' + (s.pKaText || (s.pKa < 0 ? '−' + (-s.pKa) : s.pKa)), s.id + ' cause line number');
  }
});

test('Explore: each series gets stronger step by step, and each tab changes only its factor', () => {
  for(const t of TABS){
    const k = t.series.map(s => s.pKa);
    for(let i = 1; i < k.length; i++) assert.ok(k[i] < k[i - 1], t.id + ': ' + k.join(', '));
  }
  const tab = id => TABS.find(t => t.id === id).series;
  // Atom: across a row then down a column; the charge always on one atom
  assert.deepEqual(tab('atom').map(s => s.atoms.X[0]), ['C', 'N', 'O', 'F', 'Cl', 'Br']);
  tab('atom').forEach(s => assert.deepEqual(Object.keys(s.q), ['X']));
  // Resonance: one O, then O with the ortho and para carbons (O largest), then two O equally
  const [eth, phen, acet] = tab('res');
  assert.deepEqual(eth.q, { O: 1 });
  assert.deepEqual(Object.keys(phen.q).sort(), ['C2', 'O', 'r4', 'r6']);
  assert.ok(phen.q.O > phen.q.C2 && phen.q.C2 === phen.q.r4 && phen.q.r4 === phen.q.r6);
  assert.deepEqual(acet.q, { O: 0.5, O2: 0.5 });
  // ring positions: C2 and r6 are bonded to C1 (ortho), r4 is opposite C1 (para)
  const nb = (s, a) => s.bonds.filter(b => b[0] === a || b[1] === a).map(b => b[0] === a ? b[1] : b[0]);
  assert.deepEqual(nb(phen, 'C1').filter(x => x !== 'O').sort(), ['C2', 'r6']);
  assert.ok(!nb(phen, 'r4').some(x => x === 'C2' || x === 'r6') && nb(phen, 'r4').includes('r3') && nb(phen, 'r4').includes('r5'));
  // Induction: the charge stays on two O; the number of pulling Cl grows, and the far Cl pulls least
  tab('ind').forEach(s => assert.deepEqual(s.q, { O: 0.5, O2: 0.5 }));
  assert.deepEqual(tab('ind').map(s => (s.pull || []).length), [0, 1, 1, 2, 3]);
  assert.ok(tab('ind')[1].atoms.C3 && tab('ind')[1].pull[0][0] === 'C3', '3-chloropropanoic acid: the Cl is on the far carbon');
  const th = tab('ind').map(s => s.thin); for(let i = 1; i < th.length; i++) assert.ok(th[i] < th[i - 1]);
  // Orbital: 25, 33, 50% s on the same carbon
  assert.deepEqual(tab('orb').map(s => s.s), [25, 33, 50]);
  assert.deepEqual(tab('orb').map(s => s.hyb), ['sp³', 'sp²', 'sp']);
  for(const t of TABS) for(const s of t.series){
    const sum = Object.values(s.q).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, s.id + ' shares add to 1');
    assert.ok(s.atoms.Ha && s.bonds.some(b => b.includes('Ha')), s.id + ' has its acidic H');
  }
});

test('Explore: the course values the picture uses (OpenStax, Klein)', () => {
  const want = { ethane: 50, ethene: 44, ethyne: 25, ammonia: 38, water: 15.7, hf: 3.2, hcl: -7, hbr: -9, ethanol: 16, phenol: 10,
    acetic: 4.76, chloroacetic: 2.86, dichloroacetic: 1.29, trichloroacetic: 0.65, chloropropanoic: 4.0 };
  for(const [k, v] of Object.entries(want)) assert.equal(byId[k].pKa, v, k);
});

// pool sizes (the brief's "Practice depth")
const pairs = [];
for(let i = 0; i < ACIDS.length; i++) for(let j = i + 1; j < ACIDS.length; j++) pairs.push([ACIDS[i], ACIDS[j]]);
test('Compare two and the quiz: hundreds of pairs', () => {
  const newPair = pairs.filter(([a, b]) => { const d = Math.abs(a.pKa - b.pKa); return d >= 0.3 && d <= 8; }).length;
  const quiz = pairs.filter(([a, b]) => Math.abs(a.pKa - b.pKa) >= 1.5).length;
  console.log(`  pool: ${ACIDS.length} acids; ${pairs.length} pairs by picking; ${newPair} New pair and ${quiz} quiz pairs before the fairness filter (counted after it below)`);
  assert.ok(newPair >= 150 && quiz >= 500);
});
test('Rank four: thousands of sets', () => {
  let n = 0;
  for(let a = 0; a < ACIDS.length; a++) for(let b = a + 1; b < ACIDS.length; b++) for(let c = b + 1; c < ACIDS.length; c++) for(let d = c + 1; d < ACIDS.length; d++){
    const v = [ACIDS[a], ACIDS[b], ACIDS[c], ACIDS[d]].map(x => x.pKa);
    let ok = true; for(let i = 0; i < 4 && ok; i++) for(let j = i + 1; j < 4; j++) if(Math.abs(v[i] - v[j]) < 1){ ok = false; break; }
    if(ok) n++;
  }
  console.log(`  pool: Rank four ${n} sets of four`);
  assert.ok(n >= 10000);
});
test('Which side wins?: every ordered pair at least 2 pKa apart, and the side is the weaker acid', () => {
  const pool = [];
  ACIDS.forEach(a => ACIDS.forEach(b => { if(a !== b && Math.abs(a.pKa - b.pKa) >= 2 && CB[a.id] && CB[b.id]) pool.push([a, b]); }));
  console.log(`  pool: Which side wins? ${pool.length} reactions`);
  assert.ok(pool.length >= 1000);
  // HA + B⁻ ⇌ A⁻ + HB: products favored exactly when HA is the stronger acid
  const right = (a, b) => a.pKa < b.pKa;
  assert.equal(right(byId.acetic, byId.water), true);       // acetic acid + hydroxide: acetate wins
  assert.equal(right(byId.ethanol, byId.acetic), false);    // ethanol + acetate: stays on the left
  assert.equal(right(byId.ethyne, byId.ammonia), true);     // ethyne + amide: acetylide forms (the textbook case)
  assert.ok(SRC.includes("var right = side.a.pKa < side.b.pKa") || SRC.includes('right = A.pKa < B.pKa'));
  for(const a of ACIDS){ assert.ok(DRAWN[a.id], a.id + ' is drawn'); assert.ok(CB[a.id], a.id + ' has a conjugate base'); }
});
test('Which proton?: 14 molecules, every site drawn and ranked by a distinct pKa', () => {
  assert.equal(MULTI.length, 14);
  let sites = 0;
  for(const m of MULTI){
    const d = MULTI_DRAWN[m.id];
    assert.ok(d, m.id + ' is drawn');
    const labels = m.sites.map(s => s.label);
    Object.keys(d.at).forEach(l => assert.ok(labels.includes(l), m.id + ': ' + l));
    const k = m.sites.map(s => s.pKa); assert.equal(new Set(k).size, k.length, m.id);
    const first = m.sites.slice().sort((a, b) => a.pKa - b.pKa)[0];
    assert.ok(d.at[first.label], m.id + ': the right answer can be tapped');
    sites += m.sites.length;
  }
  console.log(`  pool: Which proton? ${MULTI.length} molecules, ${sites} sites`);
  // the classic cases: the acid group always first; size beats electronegativity for SH against OH
  const by = Object.fromEntries(MULTI.map(m => [m.id, m]));
  assert.equal(by.mercaptoethanol.sites.sort((a, b) => a.pKa - b.pKa)[0].label, 'SH');
  assert.equal(by.propargyl.sites.sort((a, b) => a.pKa - b.pKa)[0].label, 'O–H');
  assert.equal(by.aspartic.sites.sort((a, b) => a.pKa - b.pKa)[0].label, 'α COOH');
});
test('No em dashes in student text', () => {
  const strings = s => (s.match(/'(?:[^'\\\n]|\\.)*'/g) || []).join('\n');
  assert.ok(!/—/.test(strings(EXP)), 'explore');
  assert.ok(!/[^']—|—[^']/.test(strings(SRC)), 'acid-base.js (a lone dash marks an empty table cell)');
});

// the factor walk and its notes, run on their own (review 2026-12-17)
const walk = vm.createContext({});
vm.runInContext('var ACIDS=' + JSON.stringify(ACIDS) + ';' +
  "function esc(s){ return String(s); }" +
  SRC.slice(SRC.indexOf('var ATOM_RANK'), SRC.indexOf('/* ---- Drawn structures')) + ';this.analyse=analyse;this.fairPair=fairPair;this.disagreeWhy=disagreeWhy;', walk);
test('Compare two and the quiz draw only pairs the factors call right; wrong calls say their real cause', () => {
  let fair = 0, newPair = 0, quiz = 0, wrong = 0;
  for(const [a, b] of pairs){
    const r = walk.analyse(a, b), d = Math.abs(a.pKa - b.pKa);
    if(walk.fairPair(a, b)){ fair++; assert.equal(r.deciding.winner.id, r.truth.id); if(d >= 0.3 && d <= 8) newPair++; if(d >= 1.5) quiz++; continue; }
    if(!r.deciding) continue;
    wrong++;
    const why = walk.disagreeWhy(r, a, b);
    if(d >= 2) assert.ok(!/solvation/.test(why), a.id + '/' + b.id + ': solvation named at a gap of ' + d);
    if(/⁺/.test(a.formula) !== /⁺/.test(b.formula)) assert.ok(/positive ion/.test(why), a.id + '/' + b.id);
    assert.ok(!/Usually/.test(why));
  }
  console.log(`  pool: fair pairs ${fair} of ${pairs.length}; New pair ${newPair}; quiz ${quiz}; ${wrong} pairs the factors get wrong (Pick your own only, with their cause)`);
  assert.ok(newPair >= 150 && quiz >= 150);
  assert.ok(/!fairPair\(a, b\) \|\|\s*Math\.abs\(a\.pKa - b\.pKa\) < 1\.5/.test(SRC), 'the quiz draws fair pairs');
  assert.ok(/\|\| !fairPair\(a, b\) \|\| Math\.abs\(a\.pKa - b\.pKa\) > 8/.test(SRC), 'New pair draws fair pairs');
  assert.equal(byId['nitromethane-ab'].carrier, 'O');
  // the cause is named: acetic acid against H₂S is two-O resonance against atom size
  assert.ok(/resonance over 2 atoms/.test(walk.disagreeWhy(walk.analyse(byId.acetic, byId.h2s), byId.acetic, byId.h2s)));
  assert.ok(/positive ion/.test(walk.disagreeWhy(walk.analyse(byId.water, byId.ethylammonium), byId.water, byId.ethylammonium)));
});
test('Which side wins?: the weaker acid’s conjugate base is the one that ends up protonated', () => {
  assert.ok(/esc\(weak\.name\) \+ '’s conjugate base is the less stable, stronger base of the two, so it is the one that ends up protonated/.test(SRC));
  assert.ok(!/esc\(strong\.name\) \+ '’s conjugate base is the less stable/.test(SRC));
});
test('Which proton?: aspartic acid’s side chain COOH is one carbon further from the ⁺NH₃', () => {
  const asp = MULTI.find(m => m.id === 'aspartic').sites.find(s => s.label === 'side chain COOH');
  assert.ok(/one carbon further/.test(asp.why) && !/two carbons/.test(asp.why));
  assert.ok(!/neutralizes nothing/.test(SRC));
});
