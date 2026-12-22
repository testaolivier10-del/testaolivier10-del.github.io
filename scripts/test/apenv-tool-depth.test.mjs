/* AP® Environmental Science tools v2 practice depth (docs/tools-v2-builder-brief.md "Depth, not just breadth"): every
   kind of problem a rebuilt tool's Test yourself serves must have a pool of dozens to hundreds of genuinely different
   problems, not a menu. Each test counts distinct problems by what changes the question (the process and its scene,
   the place and the date, the species and its numbers), never by the order of the options, over seeds, and checks the
   floor the tool's brief states (docs/tools-v2-apenv-<tool>-brief.md, "Pool sizes"). Lean group 1: Cycles, Earth and
   climate, Population growth. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apenv-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apenv-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'environmental-science', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
/* distinct problems of one kind over the contexts that serve it */
function pool(slug, type, keyOf, seeds = 1200, only) {
  const { M, model } = runtime(slug), d = data(slug), seen = new Set();
  for (const c of d.contexts.filter(c => (c.types || []).includes(type) && (!only || only(c)))) {
    for (let s = 1; s <= seeds; s++) seen.add(c.id + '|' + keyOf(model.generate(M.rng(s), c, type), c));
  }
  return seen.size;
}

test('cycles: every kind has its pool, per cycle', () => {
  const g = p => JSON.stringify(p.givens);
  const floors = [
    ['process', p => p.givens.process + '|' + p.givens.scene, { carbon: 40, nitrogen: 40, phosphorus: 33, water: 40 }],
    ['reservoir', g, { carbon: 100, nitrogen: 30, phosphorus: 30, water: 100 }],
    ['human', g, { carbon: 40, nitrogen: 40, phosphorus: 40, water: 40 }],
    ['residence', g, { carbon: 60, water: 100 }],
    ['budget', g, { carbon: 200 }],
    ['nitrogen', g, { nitrogen: 40 }]
  ];
  for (const [type, key, per] of floors) for (const [cy, floor] of Object.entries(per)) {
    const n = pool('cycles', type, key, 1200, c => c.cycle === cy);
    if (process.env.DEPTH_LOG) console.log(`${type} ${cy}: ${n} distinct (floor ${floor})`);
    assert.ok(n >= floor, `${type} ${cy}: ${n} distinct (floor ${floor})`);
  }
});

test('earth and climate: every kind has its pool', () => {
  const floors = {
    sun: [p => p.given.place + '|' + p.given.decl, 150],
    seasons: [p => p.given.place + '|' + p.given.month, 150],
    // the place and which questions it asks (review S13: forms that depend on the place's kind, and the wet or dry belt)
    cells: [p => plain(p.text) + '|' + p.steps.map(s => s.key + ':' + s.options[s.correct]).sort().join('|'), 100],
    shadow: [p => plain(p.text), 150],
    enso: [p => plain(p.text), 150]
  };
  for (const [type, [key, floor]] of Object.entries(floors)) {
    const n = pool('earth-climate', type, key);
    if (process.env.DEPTH_LOG) console.log(`${type}: ${n} distinct (floor ${floor})`);
    assert.ok(n >= floor, `${type}: ${n} distinct (floor ${floor})`);
  }
});

test('population growth: every kind has its pool', () => {
  const floors = {
    doubling: [p => JSON.stringify(p.given || p.givens) + plain(p.text).slice(0, 60), 150],
    project: [p => JSON.stringify(p.given || p.givens) + plain(p.text).slice(0, 60), 150],
    logistic: [p => JSON.stringify(p.figure), 100],
    phase: [p => JSON.stringify(p.figure), 40],
    survivorship: [p => p.given.species + '|' + JSON.stringify(p.given.table), 300],
    // review M10 (2026-12-20): the traits counted as a set, sorted, never by the order they are shown in
    rk: [p => p.given.name + '|' + [...p.given.traits].map(t => JSON.stringify(t)).sort().join('/'), 100]
  };
  for (const [type, [key, floor]] of Object.entries(floors)) {
    const n = pool('population-growth', type, key);
    if (process.env.DEPTH_LOG) console.log(`${type}: ${n} distinct (floor ${floor})`);
    assert.ok(n >= floor, `${type}: ${n} distinct (floor ${floor})`);
  }
  // species pools: each survivorship pool context holds one curve type only, and each r and K pool one strategy
  for (const c of data('population-growth').contexts.filter(c => c.pool)) {
    assert.ok(c.pool.length >= 6, `${c.id}: ${c.pool.length} species`);
    if (c.curve) assert.ok(['I', 'II', 'III'].includes(c.curve));
    if (c.strategy) assert.ok(c.pool.every(x => x.traits.length >= 4), `${c.id}: every species lists at least 4 traits`);
  }
});

/* Lean group 2 (Climate change, Soil texture, Dose and response): distinct problems AND distinct final answers per kind
   (owner 2026-12-21: floors on both). A problem is told apart by everything a student reads (its text and every step's
   question and keyed answer, never the order of the options); its final answer is the key the kind is about, named per
   kind below. Floors are the brief's "Pool sizes" table (docs/tools-v2-apenv-<tool>-brief.md). */
const stepKey = (p, k) => { const s = p.steps.find(x => x.key === k); return s.kind === 'choice' ? s.options[s.correct] : s.kind === 'unit' ? s.cell.numeric.answer : s.cell.answer; };
const readKey = p => plain(p.text) + '|' + p.steps.map(s => plain(s.label) + ':' + (s.options ? s.options[s.correct] : '')).join('|');
function pool2(slug, type, ans, seeds = 1200) {
  const { M, model } = runtime(slug), d = data(slug), P = new Set(), A = new Set();
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type); P.add(c.id + '|' + readKey(p)); A.add(String(ans(p)));
  }
  return [P.size, A.size];
}
function floors2(slug, table) {
  for (const [type, [ans, fp, fa]] of Object.entries(table)) {
    const [np, na] = pool2(slug, type, ans);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${np} problems (floor ${fp}), ${na} final answers (floor ${fa})`);
    assert.ok(np >= fp, `${slug} ${type}: ${np} distinct problems (floor ${fp})`);
    assert.ok(na >= fa, `${slug} ${type}: ${na} distinct final answers (floor ${fa})`);
  }
}

test('climate change: every kind has its pool and its spread of answers', () => {
  floors2('climate-change', {
    gases: [p => p.steps.map(s => s.options[s.correct]).join('|'), 300, 150],      // the set of three keyed answers
    co2: [p => stepKey(p, 'answer'), 60, 60],
    ph: [p => stepKey(p, 'times'), 250, 30],
    sealevel: [p => stepKey(p, 'cm'), 500, 150],
    gwp: [p => stepKey(p, 'co2e'), 250, 150]
  });
});

test('soil texture: every kind has its pool and its spread of answers', () => {
  floors2('soil-texture', {
    classify: [p => stepKey(p, 'class'), 300, 12],                                   // all twelve classes
    missing: [p => stepKey(p, 'ans'), 500, 60],
    porosity: [p => stepKey(p, 'p1'), 800, 500],                                     // the keyed sample, with its numbers
    horizons: [p => stepKey(p, 'h1') + '|' + stepKey(p, 'h2'), 350, 30],             // every ordered pair of horizons
    erosion: [p => stepKey(p, 'e3'), 800, 180],
    percolation: [p => stepKey(p, 'ans'), 350, 200]
  });
});

test('dose and response: every kind has its pool and its spread of answers', () => {
  floors2('dose-response', {
    read: [p => stepKey(p, 'ld50'), 200, 25],
    dose: [p => stepKey(p, 'answer'), 1500, 400],
    magnify: [p => stepKey(p, 'top'), 160, 80],
    compare: [p => stepKey(p, 'times'), 600, 20]
  });
});
