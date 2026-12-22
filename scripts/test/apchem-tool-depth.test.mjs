/* AP® Chemistry tools v2 practice depth (docs/tools-v2-builder-brief.md "Depth, not just breadth"): every kind of
   problem a rebuilt tool's Test yourself serves must have a pool of dozens to hundreds of genuinely different problems,
   not a menu. Each test counts distinct problems (by what changes the question, never by layout seeds) over seeds and
   checks the floor the tool's brief states. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apchem-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apchem-build.mjs';

const { M } = runtime();
const data = slug => JSON.parse(readFileSync(join(ROOT, 'chem', 'data', 'tools', `${slug}.json`), 'utf8'));

test('titration curve reader: every context draws at least 150 different curves in 200 seeds', () => {
  for (const c of data('titration-curve-reader').contexts) {
    const seen = new Set();
    for (let s = 1; s <= 200; s++) { const p = M.titration.generate(M.rng(s), c); seen.add(JSON.stringify(p.sys) + '|' + p.point.v); }
    assert.ok(seen.size >= 150, `${c.id}: ${seen.size} distinct curves`);
  }
});

test('titration curve reader: the Explore flasks match their drill contexts and put equivalence at 25.00 mL', () => {
  const d = data('titration-curve-reader');
  for (const a of d.explore.analytes) {
    const c = d.contexts.find(x => x.id === a.ctx);
    assert.ok(c, a.id + ' names a drill context');
    const sys = { kind: c.kind, Ca: a.Ca, Va: a.Va, Ct: a.Ct, Ka: c.Ka, Kb: c.Kb };
    assert.equal(M.titration.eq(sys)[0], 25);
    const half = M.titration.pH(sys, 12.5), pKa = c.kind === 'wa' ? -Math.log10(c.Ka[0]) : c.kind === 'wb' ? 14 + Math.log10(c.Kb) : null;
    if (pKa != null) assert.ok(Math.abs(half - pKa) < 0.02, `${a.id}: pH at half-equivalence ${half} vs pKa ${pKa}`);
    const eq = M.titration.pH(sys, 25);
    if (c.kind === 'sa') assert.ok(Math.abs(eq - 7) < 0.01); else if (c.kind === 'wa') assert.ok(eq > 7.5); else assert.ok(eq < 6.5);
    const ind = M.titration.INDICATORS.find(x => x.name === a.ind);
    // its range holds the equivalence pH, or lies wholly on the jump within two drops (0.10 mL) of equivalence
    const lo = Math.min(M.titration.pH(sys, 24.9), M.titration.pH(sys, 25.1)), hi = Math.max(M.titration.pH(sys, 24.9), M.titration.pH(sys, 25.1));
    assert.ok(ind && ((ind.lo <= eq && eq <= ind.hi) || (lo <= ind.lo && ind.hi <= hi)), `${a.id}: the default indicator ${a.ind} changes colour at the equivalence point (pH ${eq})`);
  }
});

test('periodic trends: each kind of question has its pool (the dips are bounded by the real dips)', () => {
  const d = data('periodic-trends-pes'), floor = { radius: 150, ionization: 150, electronegativity: 150, ions: 40, 'pes-identify': 100, 'pes-compare': 150, 'ionization-dips': 30 };
  for (const c of d.contexts) {
    const seen = new Set();
    for (let s = 1; s <= 1500; s++) {
      const p = M.trends.generate(M.rng(s), c, d.elements, d.ions);
      seen.add(JSON.stringify([p.pair, p.ions, p.el, p.tri, p.steps.map(x => x.key + ':' + x.label.replace(/<[^>]+>/g, ''))]));
    }
    assert.ok(seen.size >= floor[c.id], `${c.id}: ${seen.size} distinct (floor ${floor[c.id]})`);
  }
});

test('periodic trends: a rank question orders the three or four by the data and its explanation names the dip', () => {
  const d = data('periodic-trends-pes'), c = d.contexts.find(x => x.kind === 'ie-dip'), byZ = Object.fromEntries(d.elements.map(e => [e.z, e]));
  let ranks = 0;
  for (let s = 1; s <= 200; s++) {
    const p = M.trends.generate(M.rng(s), c, d.elements, d.ions);
    const [a, b] = p.pair.map(z => byZ[z]); assert.ok(a.ie > b.ie && a.p === b.p);
    if (!p.tri) continue; ranks++;
    const st = p.steps[0], want = p.tri.map(z => byZ[z]).sort((x, y) => x.ie - y.ie).map(e => e.s).join(' < ');
    assert.equal(st.key, 'rank'); assert.equal(st.options[st.correct], want);
    assert.equal(p.steps[1].key, 'why');
  }
  assert.ok(ranks > 50);
});

test('particle diagrams: every kind of picture has dozens of different problems', () => {
  const d = data('particle-diagrams'), floor = { 'ions-in-water': 30, 'salts-in-water': 28, 'limiting-reactant': 60, 'equilibrium-counts': 40, 'acid-strength': 60 };
  for (const c of d.contexts) {
    const seen = new Set();
    for (let s = 1; s <= 1500; s++) {
      const p = M.particles.generate(M.rng(s), c), e = p.extra || {};
      const key = p.type === 'limiting' ? p.text.replace(/<svg[\s\S]*?<\/svg>/g, '').slice(0, 80) + JSON.stringify(e.start) : p.type === 'equilibrium' ? JSON.stringify(e.eq) + e.K
        : p.type === 'hydration' ? e.ion + e.waters : p.type === 'acid' ? e.formula + e.c + 'x' + e.N : e.salt + e.n;
      seen.add(key);
    }
    assert.ok(seen.size >= floor[c.id], `${c.id}: ${seen.size} distinct (floor ${floor[c.id]})`);
  }
});

test('particle diagrams: a salt dissolves into its ions in the formula ratio, never as units or atoms', () => {
  const d = data('particle-diagrams'), c = d.contexts.find(x => x.kind === 'dissolve');
  for (let s = 1; s <= 120; s++) {
    const p = M.particles.generate(M.rng(s), c), salt = c.salts.find(x => x.formula === p.extra.salt);
    assert.equal(p.extra.cat * salt.na, p.extra.an * salt.nc);
    const key = p.steps[0].options[p.steps[0].correct];
    assert.match(key, new RegExp(p.extra.cat + ' ' + salt.cat + ' ions'));
    assert.doesNotMatch(key, /formula units|neutral/);
  }
});

/* Equilibrium and kinetics, and ICE tables (lean group 2, docs/tools-v2-chem-equilibrium-kinetics-brief.md and
   docs/tools-v2-chem-ice-tables-brief.md): each kind's pool over 400 seeds, counted as distinct problems (the text and
   the figure's numbers) and distinct final answers (every numeric key at three figures, with the keys of the choice
   steps); then a test as a student meets it (ten problems in a row, skipping one seen in the last 30, as the drill's
   no-repeat block does) keeps varied answers. */
function kindPool(gen, contexts, kind, seeds) {
  const probs = new Set(), finals = new Set(), list = [];
  const pick = contexts.filter(c => (c.types || ['shift']).includes(kind));
  for (let s = 1; s <= seeds; s++) {
    const r = M.rng(s * 7919 + 3), c = r.pick(pick), p = gen(r, c, kind);
    const fin = p.steps.filter(x => x.cell).map(x => M.fmt(x.cell.answer, 3)).join(',') + '|' + p.steps.filter(x => x.kind === 'choice').map(x => x.options[x.correct]).join('/');
    const id = p.text.replace(/<[^>]+>/g, '') + JSON.stringify(p.fig || '');
    probs.add(id); finals.add(fin); list.push({ id, fin });
  }
  return { probs: probs.size, finals: finals.size, list };
}
function aTest(list, minFinals) {
  const recent = [], tests = [];
  let cur = [];
  for (const x of list) { if (recent.includes(x.id)) continue; recent.push(x.id); if (recent.length > 30) recent.shift(); cur.push(x); if (cur.length === 10) { tests.push(cur); cur = []; } }
  assert.ok(tests.length >= 30, 'enough tests');
  for (const t of tests) assert.ok(new Set(t.map(x => x.fin)).size >= minFinals, `a test of ten has ${new Set(t.map(x => x.fin)).size} different answers (floor ${minFinals})`);
}
test('equilibrium and kinetics: every kind has hundreds of problems and answers', () => {
  const d = data('equilibrium-kinetics'), RX = Object.fromEntries(d.reactions.map(r => [r.id, r]));
  const gen = (r, c) => M.eqk.generate(r, c, RX[c.reaction]);
  const floor = { shift: [380, 200, 7], energy: [380, 380, 9], collide: [250, 250, 9] };
  for (const [k, [fp, ff, ft]] of Object.entries(floor)) {
    const p = kindPool(gen, d.contexts, k, 400);
    assert.ok(p.probs >= fp, `${k}: ${p.probs} distinct problems (floor ${fp})`);
    assert.ok(p.finals >= ff, `${k}: ${p.finals} distinct final answers (floor ${ff})`);
    aTest(p.list, ft);
  }
  // every reaction and every stress of Predict the shift turns up
  const seen = new Set();
  for (let s = 1; s <= 3000; s++) { const r = M.rng(s), c = r.pick(d.contexts.filter(x => x.types[0] === 'shift')), p = gen(r, c); seen.add(c.id + ':' + p.stress); }
  for (const c of d.contexts.filter(x => x.types[0] === 'shift')) for (const st of c.stresses) assert.ok(seen.has(c.id + ':' + st), `${c.id} ${st}`);
});
test('ICE tables: every kind has hundreds of problems and answers', () => {
  const d = data('ice-table-drills');
  const gen = (r, c, k) => M.ice.generate(r, c, k);
  const floor = { findK: [380, 320, 9], smallx: [380, 350, 9], square: [350, 280, 9] };
  for (const [k, [fp, ff, ft]] of Object.entries(floor)) {
    const p = kindPool(gen, d.contexts, k, 400);
    assert.ok(p.probs >= fp, `${k}: ${p.probs} distinct problems (floor ${fp})`);
    assert.ok(p.finals >= ff, `${k}: ${p.finals} distinct final answers (floor ${ff})`);
    aTest(p.list, ft);
  }
});
