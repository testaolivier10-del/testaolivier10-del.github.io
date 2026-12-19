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
