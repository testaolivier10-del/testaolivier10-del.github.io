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
