/* Electron Transport Lab: its model (biochemistry/assets/tools/math/electron-transport-lab.js) against the numbers of the
   Chapter 9 notes, against a second solver that steps the force instead of halving it, and its validator (seeded problems of
   every type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biochemistry-tool-checks/_shared.mjs';
import { check, recheck, solve, hPerPair, everyChamber, seedOf, H, H_ATP } from '../lib/biochemistry-tool-checks/electron-transport-lab.mjs';
import { ROOT, loadMap } from '../lib/biochemistry-build.mjs';

const { M, model: X } = runtime('electron-transport-lab');
const read = f => readFileSync(join(ROOT, 'biochemistry', f), 'utf8');
const data = JSON.parse(read('data/tools/electron-transport-lab.json'));
const arr = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const chamber = (fuel, adp, adds) => { const st = X.fresh(fuel); st.adp = !!adp; (adds || []).forEach(a => { st.add[a] = true; }); return st; };
const q = (...a) => X.steady(chamber(...a));

test('the proton counts and the ATP cost are the ones the notes give', () => {
  const etc = read('data/notes/electron-transport-complexes.html'), syn = read('data/notes/atp-synthase.html');
  assert.deepEqual(arr(X.H_PER_PAIR), { I: 4, II: 0, III: 4, IV: 2 });
  assert.equal(X.H_PER_ATP, 4);
  assert.match(etc.replace(/<[^>]+>/g, ' '), /Complex I\s*NADH\s*Q\s*FMN, iron-sulfur clusters\s*4/);
  assert.match(etc.replace(/<[^>]+>/g, ' '), /Complex II\s*Succinate\s*Q\s*FAD, iron-sulfur clusters\s*0/);
  assert.ok(syn.includes('10 protons / 4') && syn.includes('6 protons / 4'));
  assert.equal(X.FUEL.nadh.h, 10); assert.equal(X.FUEL.succinate.h, 6);
  assert.equal(X.FUEL.nadh.po, 2.5); assert.equal(X.FUEL.succinate.po, 1.5);
  for (const st of everyChamber(X)) assert.equal(X.steady(st).hPerPair, hPerPair(st) || 0);
});

test('the force without ADP is the 211 mV of the notes, split as 0.170 V and 0.70 of a pH unit, worth 20.4 kJ/mol', () => {
  const pmf = read('data/notes/proton-motive-force.html');
  assert.ok(pmf.includes('0.170 V') && pmf.includes('20.4 kJ/mol'));
  const r = q('nadh', false, []);
  near(r.dp, 211, 3, 'force without ADP');
  near(r.psi / 1000, 0.170, 0.004, 'the charge part in volts');
  near(r.dpH, 0.70, 0.02, 'the pH part');
  near(r.gH, 20.4, 0.4, 'kJ for one proton');
  near(5.7 * r.dpH + 96.5 * r.psi / 1000, r.gH, 1e-9, 'the notes’ equation');
});

test('the chamber behaves as the oxygen trace of the notes does: slow, fast with ADP, slow again, slow with oligomycin, fastest with DNP, flat with cyanide', () => {
  const inh = read('data/notes/respiration-inhibitors.html');
  assert.ok(inh.includes('90/15'), 'the notes’ worked ratio');
  const s4 = q('nadh', false, []), s3 = q('nadh', true, []), olig = q('nadh', true, ['oligomycin']), dnp = q('nadh', true, ['dnp']);
  near(s4.o2, 15, 2, 'state 4'); near(s3.o2, 90, 6, 'state 3');
  near(s3.o2 / s4.o2, 6, 0.8, 'respiratory control ratio');
  near(olig.o2, s4.o2, 0.5, 'oligomycin is as slow as state 4');
  assert.equal(olig.atp, 0); assert.equal(dnp.atp, 0);
  assert.ok(dnp.o2 > s3.o2 * 1.2, `an uncoupler is the fastest of all: ${dnp.o2} vs ${s3.o2}`);
  assert.ok(dnp.dp < s3.dp * 0.6, 'the force collapses under an uncoupler');
  for (const poison of ['rotenone', 'antimycin', 'cyanide']) {
    const r = q('nadh', true, [poison]);
    assert.equal(r.o2, 0, poison); assert.equal(r.atp, 0); assert.equal(r.dp, 0);
  }
  // oligomycin then an uncoupler: O2 use comes back, ATP does not (the notes' last column)
  const both = q('nadh', true, ['oligomycin', 'dnp']);
  assert.ok(both.o2 > s3.o2, 'an uncoupler frees a chamber held by oligomycin'); assert.equal(both.atp, 0);
  for (const poison of ['rotenone', 'antimycin', 'cyanide']) assert.equal(q('nadh', true, [poison, 'dnp']).o2, 0, `an uncoupler cannot restore ${poison}`);
});

test('succinate goes round a Complex I block, and nothing goes round a block further down', () => {
  assert.ok(q('succinate', true, ['rotenone']).o2 > 20, 'succinate runs with rotenone');
  assert.equal(q('nadh', true, ['rotenone']).o2, 0);
  for (const poison of ['antimycin', 'cyanide']) assert.equal(q('succinate', true, [poison]).o2, 0, poison);
  // fewer protons per pair, so fewer ATP and a faster chain for the same proton flow
  const n = q('nadh', true, []), s = q('succinate', true, []);
  assert.equal(n.hPerPair, 10); assert.equal(s.hPerPair, 6);
  assert.ok(s.o2 > n.o2, 'succinate must carry more pairs for the same protons');
  assert.ok(s.atp < n.atp, 'and pays for less ATP');
  near(n.atp / n.pairs, 2.5, 0.35, 'ATP per pair on NADH'); near(s.atp / s.pairs, 1.5, 0.35, 'ATP per pair on succinate');
});

test('the crossover point: carriers before a block fill up and carriers after it empty', () => {
  const rot = q('nadh', true, ['rotenone']), anti = q('nadh', true, ['antimycin']), cy = q('nadh', true, ['cyanide']);
  assert.ok(rot.red.nadh > 0.9 && rot.red.q < 0.1 && rot.red.c < 0.1, JSON.stringify(rot.red));
  assert.ok(anti.red.q > 0.9 && anti.red.c < 0.1, JSON.stringify(anti.red));
  assert.ok(cy.red.q > 0.9 && cy.red.c > 0.9, JSON.stringify(cy.red));
  // running freely, the faster the flow the more oxidized the carriers
  const s4 = q('nadh', false, []), s3 = q('nadh', true, []), dnp = q('nadh', false, ['dnp']);
  assert.ok(s4.red.q > s3.red.q && s3.red.q > dnp.red.q, 'Q empties as the chain speeds up');
  assert.equal(q('succinate', false, []).red.nadh, null, 'no NADH pool is claimed with succinate');
});

test('every chamber solves to one force, and the second solver agrees', () => {
  for (const st of everyChamber(X)) {
    const r = X.steady(st), mine = solve(st, X), w = `${st.fuel}${st.adp ? '+ADP' : ''} ${X.added(st).map(a => a.id).join('+')}`;
    near(r.dp, mine.dp, 0.6, w); near(r.o2, mine.o2, Math.max(0.4, mine.o2 * 0.02), w); near(r.atp, mine.atp, Math.max(1, mine.atp * 0.03), w);
    assert.ok(r.dp >= 0 && r.dp < 260 && r.o2 >= 0 && r.atp >= 0, w);
    if (!r.stop) near(r.hOut, r.hSyn + r.hLeak + r.hUnc, Math.max(2, r.hOut * 0.02), `${w}: protons out must equal protons back`);
    if (r.atp > 0) near(r.atp, r.hSyn / H_ATP, 1e-9, w);
  }
});

test('the picture, the words and the numbers agree, for every chamber', () => {
  for (const st of everyChamber(X)) {
    const r = X.steady(st), line = X.chain(st).map(x => x.t).join(' / ');
    assert.doesNotMatch(line, /NaN|undefined|Infinity/);
    if (r.stop) { assert.match(line, /blocks|no ATP/); assert.equal(r.o2, 0); }
    else {
      assert.match(line, new RegExp(`${r.hPerPair} H`), line);
      assert.equal(/no ATP made/.test(line), r.atp === 0, line);
      if (st.add.dnp) assert.match(line, /DNP/);
      if (st.add.oligomycin) assert.match(line, /synthase shut/);
      assert.ok(X.chain(st).length <= 4, `the cause line has ${X.chain(st).length} parts`);
    }
  }
});

test('the shipped data passes: seeded problems of every type, each solved again', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(91), t.value)), arr(X.generate(M.rng(91), t.value)));
  const bad = (t, f) => {
    const p = arr(X.generate(M.rng(seedOf(6)), t)), e = [];
    f(p); recheck(p, 'planted', e, X, M);
    assert.ok(e.length, `${t}: a planted mistake went unseen`);
  };
  for (const t of ['count']) bad(t, p => { p.key += 1.5; });
  for (const t of ['poison', 'predict', 'sides']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; });
  bad('trace', p => { p.trace[0].o2 += 9; });
  bad('make', p => { p.goal = 'no-such-goal'; });
});

test('the questions vary, every answer comes up, and each type keeps its own asks', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['trace', 120], ['poison', 40], ['predict', 120], ['count', 65], ['sides', 9], ['make', 6]]) {
    const s = new Set(all(t).map(p => p.text + JSON.stringify(p.trace || p.rows || p.options || p.goal)));
    assert.ok(s.size >= least, `${t}: only ${s.size} different questions`);
  }
  const poisons = {}; for (const p of all('poison')) poisons[p.answer] = (poisons[p.answer] || 0) + 1;
  assert.equal(Object.keys(poisons).length, 5, JSON.stringify(poisons));
  assert.ok(Math.min(...Object.values(poisons)) >= 15, JSON.stringify(poisons));
  const ways = {}; for (const p of all('predict')) ways[p.answer] = (ways[p.answer] || 0) + 1;
  for (const k of ['up', 'down', 'stop']) assert.ok(ways[k] >= 10, `${k}: ${JSON.stringify(ways)}`);
  const goals = new Set(all('make').map(p => p.goal));
  assert.equal(goals.size, X.GOALS.length);
});

test('typed numbers are read forgivingly, and a word or a blank is not graded', () => {
  for (const [s, v] of [['2.5', 2.5], ['2,5', 2.5], [' 10 ', 10], ['90 nmol', 90], ['about 6', 6]]) near(X.readNum(s), v, 1e-9, s);
  assert.equal(X.readNum('  '), null);
  const p = X.generate(M.rng(seedOf(2)), 'count');
  assert.ok(X.check(p, '').blank && X.check(p, 'abc').blank);
});

test('the page script parses, and the tool is registered on its topic as Premium', () => {
  const js = read('assets/tools/electron-transport-lab.js'), css = read('assets/tools/electron-transport-lab.css');
  assert.doesNotThrow(() => new Function(js));
  assert.ok(js.includes("SLUG = 'electron-transport-lab'") && js.includes('T.mount(SLUG'));
  assert.ok(/transition:\s*none/.test(css), 'the scene must not animate its own size');
  const pages = JSON.parse(read('data/pages.json')), row = pages.tools.find(t => t.slug === 'electron-transport-lab');
  assert.ok(row, 'no entry in data/pages.json');
  assert.equal(row.topic, 'electron-transport-complexes');
  assert.equal(row.premium, 'tools');
  assert.equal(row.kind, 'simulator');
  assert.ok(row.studio && row.kit2);
  assert.ok(loadMap().topicById(row.topic));
  const cover = JSON.parse(readFileSync(join(ROOT, 'assets', 'covers', 'tools', 'biochemistry', 'index.json'), 'utf8'));
  assert.ok(cover.some(c => c.slug === 'electron-transport-lab'), 'no cover');
});

test('uncouplers and poisons are chemistry here: no dose and no weight-loss framing anywhere in the tool', () => {
  const all = [read('assets/tools/electron-transport-lab.js'), read('assets/tools/math/electron-transport-lab.js'), JSON.stringify(data)].join(' ');
  assert.doesNotMatch(all, /\b(mg\/kg|dose|dosage|diet pill|weight loss|slimming|fat burn)/i);
});
