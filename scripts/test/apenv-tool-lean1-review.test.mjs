/* AP® Environmental Science tools v2, lean group 1: one test per must fix of the independent review
   (docs/tools-v2-reviews/apenv-lean1-review-2026-12-20.md, M1 to M9). Each test runs the model code the pages run
   (the runtime() sandbox the validators use) over many seeds, and checks it against facts written out here by hand,
   never against the model's own tables. M10 is in apenv-tool-depth.test.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apenv-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apenv-build.mjs';

const { M, model: CY } = runtime('cycles');
const E = runtime('earth-climate').model;
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const right = s => s.options[s.correct];
const SEEDS = 3000;

test('M1: the seasons solution always puts aphelion in early July and perihelion in early January', () => {
  for (let s = 1; s <= SEEDS; s++) {
    const p = E.generate(M.rng(s), { id: 'seasons', topic: 'solar-radiation-seasons' }, 'seasons');
    const all = [plain(p.text), ...p.solution].join(' ');
    for (const m of all.matchAll(/(farthest|closest)[^.]*?early (\w+)/g)) {
      assert.equal(m[2], m[1] === 'farthest' ? 'July' : 'January', `seed ${s}: "${m[0]}"`);
    }
    // S14: a winter place's hemisphere leans away; the line never says the other hemisphere leans toward it
    const line = p.solution[1];
    assert.ok(new RegExp((p.given.lat > 0 ? 'Northern' : 'Southern') + ' Hemisphere').test(line), `seed ${s}: ${line}`);
    assert.ok(p.given.summer ? /leans toward/.test(line) : /leans away from/.test(line), `seed ${s}: ${line}`);
  }
});

test('M2: circulation cells ask sinking and dry only of real subtropical or polar deserts, and every place is right', () => {
  // written by hand from each place's latitude and climate (Köppen B or polar E deserts)
  const DESERTS = new Set(['over the Sahara in southern Algeria', 'over Egypt’s Western Desert', 'over Riyadh, Saudi Arabia', 'over the Empty Quarter of Arabia',
    'over the Namib Desert', 'over the Atacama Desert', 'over central Australia', 'over the Kalahari, Botswana', 'over northern Greenland', 'over the Antarctic ice sheet', 'over McMurdo Station, Antarctica']);
  const WET_NOT_DRY = ['Tokyo', 'Kansas', 'Cuba', 'Hawaii', 'Puerto Rico'];
  const seen = new Set();
  for (let s = 1; s <= SEEDS; s++) {
    const p = E.generate(M.rng(s), { id: 'cells', topic: 'global-wind-patterns' }, 'cells'), g = p.given;
    seen.add(g.where);
    const cl = p.steps.find(x => x.key === 'climate');
    if (cl && /^Dry/.test(right(cl))) assert.ok(DESERTS.has(g.where), `seed ${s}: "dry" keyed at ${g.where}`);
    if (DESERTS.has(g.where)) assert.ok(cl && /^Dry/.test(right(cl)), `seed ${s}: ${g.where} must be keyed dry`);
    assert.ok(!WET_NOT_DRY.some(w => g.where.includes(w)) || !cl, `seed ${s}: a climate step at ${g.where}`);
    if (/Sahara/.test(g.where)) {
      assert.ok(Math.abs(g.lat - 23) <= 2, 'the Sahara sits near 23°N');
      const w = p.steps.find(x => x.key === 'wind'), c = p.steps.find(x => x.key === 'cell');
      assert.ok(!w || /^Northeast trade/.test(right(w)), 'the Sahara has the northeast trades');
      assert.ok(!c || /^Hadley/.test(right(c)), 'the Sahara is in the Hadley cell');
    }
    const w = p.steps.find(x => x.key === 'wind');
    if (w) assert.ok(Math.abs(Math.abs(g.lat) - 30) >= 4 && Math.abs(Math.abs(g.lat) - 60) >= 4 && Math.abs(g.lat) >= 7, `seed ${s}: wind asked at ${g.lat}, on a cell edge`);
  }
  assert.ok(seen.size >= 40, `only ${seen.size} places`);
  assert.ok(!/Tokyo|Kansas/.test([...seen].join()), 'Tokyo and Kansas are gone');
});

/* The real direction of each reservoir after decades of each human change, written by hand. A pair left out here
   must never be asked (ammonium under waterlogging turns with the years; land life and soil under sewage do not
   change in the model's world, where sewage phosphate comes from elsewhere). */
const REAL = {
  carbon: { fuel: { atm: 'up', plants: 'up', soil: 'up', fossil: 'down', ocean: 'up' }, forest: { atm: 'up', plants: 'down', fossil: 'none', ocean: 'up' }, trees: { atm: 'down', plants: 'up', fossil: 'none' } },
  nitrogen: { fert: { no3: 'up', org: 'up', dead: 'up', nh4: 'up', water: 'up' }, legume: { nh4: 'up', no3: 'up', org: 'up', dead: 'up', water: 'up' }, flood: { no3: 'down', water: 'down', org: 'down', dead: 'down' } },
  phosphorus: { mine: { soil: 'up', org: 'up', ocean: 'up', sed: 'up' }, erode: { soil: 'down', org: 'down', ocean: 'up', sed: 'up' }, sewage: { ocean: 'up', sed: 'up' } },
  water: { pave: { lakes: 'up', ground: 'down', soil: 'down', atm: 'down', ice: 'none' }, pump: { ground: 'down', soil: 'up', ice: 'none' }, warm: { ice: 'down', ocean: 'up' } }
};
const KEY = { up: 'It grows', down: 'It shrinks', none: 'It does not change' };

test('M3 to M5: every human change direction question is keyed with the real direction', () => {
  let asked = 0;
  for (const cy of CY.CYCLE_IDS) for (let s = 1; s <= SEEDS; s++) {
    const p = CY.generate(M.rng(s), { id: 'h-' + cy, topic: cy + '-cycle', cycle: cy }, 'human');
    p.givens.qs.forEach((q, j) => {
      if (!q || q.gen !== 'dir') return;
      asked++;
      const want = (REAL[cy][q.change] || {})[q.res];
      assert.ok(want, `${cy} seed ${s}: asked ${q.change} on ${q.res}, which has no honest answer`);
      const st = p.steps[j];
      assert.equal(right(st), KEY[want], `${cy} seed ${s}: ${q.change} on ${q.res} after ${q.years} years`);
      assert.ok(!st.options.includes('It stays about the same'), 'the old "about the same" option is gone');
      assert.ok(!/flows in and out stay balanced/.test(st.why.join(' ')), 'no false "balanced" explanation');
    });
  }
  assert.ok(asked > 1000, `only ${asked} direction questions`);
  // and the model agrees with the table at every year from 15 to 60, not only the years asked (20, 30, 40, 50).
  // Before year 12 a warmer climate's extra rain on land briefly outweighs the melt in the ocean; never asked.
  for (const cy in REAL) for (const ch in REAL[cy]) for (const id in REAL[cy][ch]) for (let y = 15; y <= 60; y++) {
    const r = CY.simulate(cy, [ch], y), f = (r.pools[y][id] - r.pools[0][id]) / r.pools[0][id];
    const got = f > 1e-9 ? 'up' : f < -1e-9 ? 'down' : 'none';
    assert.equal(got, REAL[cy][ch][id], `model: ${cy} ${ch} ${id} at year ${y} (${f})`);
  }
  // M4: sewage adds phosphate to the water and takes none from land life or soil
  const sw = CY.simulate('phosphorus', ['sewage'], 50);
  assert.ok(Math.abs(sw.pools[50].org - 100) < 1e-9 && Math.abs(sw.pools[50].soil - 100) < 1e-9 && sw.pools[50].ocean > 100);
});

test('M6: name the process offers no second right answer', () => {
  // pairs where the wrong option is also true or defensible, by hand
  const BAD = { light: ['Nitrogen fixation'], denit: ['Denitrification in water'], evap: ['Evapotranspiration'], et: ['Evaporation'], decomp: ['Respiration'], sediment: ['Burial'],
    rivers: ['Runoff'], runoff: ['River flow'], oprecip: ['Precipitation on land'], lprecip: ['Precipitation on the ocean'], infil: ['Groundwater flow'], seep: ['Infiltration'], ammon: ['Death and waste'] };
  const BAD_AGENT = { fix: ['Lightning'], resp: ['Decomposers (bacteria and fungi)', 'Plants, algae and phytoplankton'], photo: ['Plants and animals'], denit: ['Bacteria in low-oxygen sediments'], rivers: ['Gravity'] };
  for (const cy of CY.CYCLE_IDS) for (let s = 1; s <= SEEDS; s++) {
    const p = CY.generate(M.rng(s), { id: 'p-' + cy, topic: cy + '-cycle', cycle: cy }, 'process'), id = p.givens.process;
    const name = p.steps.find(x => x.key === 'name'), ag = p.steps.find(x => x.key === 'agent');
    (BAD[id] || []).forEach(b => assert.ok(!name.options.includes(b), `${cy} seed ${s}: ${id} offers ${b}`));
    if (ag) (BAD_AGENT[id] || []).forEach(b => assert.ok(!ag.options.includes(b), `${cy} seed ${s}: ${id} agent offers ${b}`));
    assert.ok(!name.options.includes('Death and waste') || id !== 'ammon');
    assert.ok(!/puddle/i.test(p.givens.scene || ''), 'the puddle scene is gone');
    assert.equal(new Set(name.options).size, name.options.length);
  }
  // every scene against every option it can meet: no option's own word in the scene (a few shared words allowed)
  const OK_STEM = new Set(['rele', 'nitro', 'litt']); // "release" CO₂ (Ocean release), "nitrogen" (Nitrogen fixation), "litter" being decomposed
  const stem = n => n.toLowerCase().split(/\s+/).filter(x => x.length >= 5 && !['ocean', 'water', 'river'].includes(x)).map(x => x.slice(0, Math.max(4, x.length - 3)));
  for (const cy in CY.SCEN) for (const pid in CY.SCEN[cy]) for (const sc of CY.SCEN[cy][pid]) for (const q of CY.distractorsFor(cy, CY.proc(cy, pid)))
    for (const st of stem(q.name)) if (!OK_STEM.has(st)) assert.ok(!sc.toLowerCase().includes(st), `${cy} ${pid}: "${sc}" names ${q.name}`);
});

test('M7: the water table is flat at rest and its cone deepens with the years of pumping', () => {
  assert.equal(CY.waterTableDip(0, 40), 0);
  let prev = 0;
  for (let y = 1; y <= 100; y++) { const d = CY.waterTableDip(y, 40); assert.ok(d >= prev && d <= 40, `year ${y}`); prev = d; }
  assert.ok(CY.waterTableDip(100, 40) > CY.waterTableDip(20, 40));
  const src = readFileSync(join(ROOT, 'environmental-science', 'assets', 'tools', 'cycles.js'), 'utf8');
  assert.match(src, /table = aq \+ 2 \* dip/, 'the curve dips below the resting table (y grows downward)');
});

test('M8: the rain shadow parcel ends at sea level with the cause line\'s temperature', () => {
  for (const W of [360, 390, 768, 1024, 1440]) {
    const g = { W, seaX: W * 0.17, peakX: W * 0.5, leeX: W * 0.83 };
    for (const [H, rh] of [[3, 75], [1, 40], [5, 95], [2, 60]]) {
      const S = E.rainShadow({ T0: 25, H, rh }), end = E.parcelTrip(1, g, H);
      assert.equal(end[1], 0, `W ${W}: ends ${end[1]} km up`); assert.equal(end[2], 3);
      assert.ok(Math.abs(E.parcelTemp(S, end[1], end[2]) - S.Tlee) < 1e-9, `W ${W} H ${H}: label vs cause line`);
      let last = -1; for (let f = 0; f <= 1.0001; f += 0.01) { const t = E.parcelTrip(Math.min(1, f), g, H); assert.ok(t[0] >= last - 1e-9 && t[0] <= W); last = t[0]; }
      if (!S.cloud) assert.ok(Math.abs(S.Tlee - 25) < 1e-9, 'no cloud: back to its start');
    }
  }
});

test('M9: on the equinoxes the sun is overhead at the equator, 50° up at 40°N, with 12 hours of day', () => {
  for (const d of [79, 265]) {
    assert.ok(Math.abs(E.declination(d)) < 1e-9);
    assert.equal(Math.round(E.noonAngle(40, E.declination(d)) * 10) / 10, 50);
    assert.equal(Math.round(E.dayLength(40, E.declination(d)) * 10) / 10, 12);
  }
  assert.ok(Math.abs(E.declination(172) - 23.44) < 1e-9 && Math.abs(E.declination(355) + 23.44) < 1e-9);
  const src = readFileSync(join(ROOT, 'environmental-science', 'assets', 'tools', 'earth-climate.js'), 'utf8');
  assert.match(src, /\[\[79, 'March equinox'\], \[172, 'June solstice'\], \[265, 'September equinox'\], \[355, 'December solstice'\]\]/, 'the "?" table uses the equinox days');
  assert.match(src, /\[\[79, 'Mar 20'\], \[172, 'Jun 21'\], \[265, 'Sep 22'\], \[355, 'Dec 21'\]\]/, 'the orbit ticks use the same days');
});
