/* AP® Human Geography tools v2 practice depth (docs/tools-v2-builder-brief.md "Depth, not just breadth"): every kind
   of problem the rebuilt Scale lab, Population lab and Diffusion lab serve in Test yourself has a pool of genuinely
   different problems, and a floor on distinct problems AND on distinct final answers (the keyed answers of every
   step, as a set), counted over 1,200 seeds a context by what changes the question (the map, the data, the case,
   the rates), never by option order. Where a kind's answer is a category (a scale, a shape, a stage, a kind of
   migration), every category must come up. Floors: docs/tools-v2-aphug-<tool>-brief.md, "Pool sizes". */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/aphug-tool-checks/_shared.mjs';
import { bases } from '../lib/aphug-tool-checks/scale-lab.mjs';
import { ROOT } from '../lib/aphug-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'human-geography', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const keyed = s => s.kind === 'choice' ? s.options[s.correct] : JSON.stringify(s.cell && s.cell.answer);
function pool(slug, type, keyOf, seeds = 1200) {
  const { M, model } = runtime(slug), d = data(slug), probs = new Set(), answers = new Set(), last = new Set(), B = slug === 'scale-lab' ? bases() : undefined;
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type, B);
    probs.add(c.id + '|' + keyOf(p)); answers.add(p.steps.map(keyed).join('|')); last.add(keyed(p.steps[p.steps.length - 1]));
  }
  return { problems: probs.size, answers: answers.size, last };
}
function floors(slug, table) {
  for (const [type, [key, fp, fa, cats]] of Object.entries(table)) {
    const r = pool(slug, type, key);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${r.problems} problems (floor ${fp}), ${r.answers} answer sets (floor ${fa}), ${r.last.size} final answers`);
    assert.ok(r.problems >= fp, `${slug} ${type}: ${r.problems} distinct problems (floor ${fp})`);
    assert.ok(r.answers >= fa, `${slug} ${type}: ${r.answers} distinct answer sets (floor ${fa})`);
    if (cats) for (const c of cats) assert.ok([...r.last].some(x => x.startsWith(c)), `${slug} ${type}: the final answer "${c}" never comes up`);
  }
}

test('scale lab: every kind has its pool', () => {
  floors('scale-lab', {
    identify: [p => p.case + '|' + p.baseId + '|' + plain(p.text) + JSON.stringify(p.map.values || '') + JSON.stringify(p.map.marks || ''), 700, 4, ['Global', 'Regional', 'National', 'Local']],
    across: [p => JSON.stringify(p.table.rows) + p.steps[2].label, 1000, 200],
    chain: [p => p.pair.join('-'), 38, 38],
    limit: [p => p.question + '|' + p.variable + '|' + p.source, 220, 10],
    mapscale: [p => [p.denom, p.cm, p.m1, p.m2, p.steps[2].label].join('|'), 700, 700]
  });
});

test('population lab: every kind has its pool', () => {
  const g = p => JSON.stringify(p.given) + '|' + plain(p.text).slice(0, 40);
  floors('population-lab', {
    rates: [g, 1200, 55], growth: [g, 700, 40], dependency: [g, 250, 45],
    stage: [g, 400, 40], shape: [g, 1100, 3], cohort: [g, 1000, 500]
  });
  // categories: every stage and every shape is asked
  const { M, model } = runtime('population-lab'), d = data('population-lab'), st = new Set(), sh = new Set();
  for (const c of d.contexts) for (let s = 1; s <= 400; s++) { if (c.types.includes('stage')) st.add(model.generate(M.rng(s), c, 'stage').given.stage); if (c.types.includes('shape')) sh.add(model.generate(M.rng(s), c, 'shape').given.shape); }
  assert.deepEqual([...st].sort(), [1, 2, 3, 4, 5]); assert.deepEqual([...sh].sort(), ['constrictive', 'expansive', 'stationary']);
});

test('diffusion lab: every kind has its pool', () => {
  const g = p => JSON.stringify(p.given) + '|' + plain(p.text).slice(0, 60);
  floors('diffusion-lab', {
    diffusion: [g, 900, 16], mixed: [g, 900, 8, ['People who moved', 'They are the largest']],
    migration: [g, 900, 35], kinds: [g, 900, 8], ravenstein: [g, 550, 55]
  });
  // kinds of migration: real situations, not name swaps (review 2026-12-23, should fix 2): every scene comes up
  const { M, model } = runtime('diffusion-lab'), seen = new Set();
  for (const c of data('diffusion-lab').contexts.filter(c => c.types.includes('kinds'))) for (let s = 1; s <= 1200; s++) seen.add(model.generate(M.rng(s), c, 'kinds').given.scene);
  assert.ok(seen.size >= 32 && seen.size === model.MSCENES.length, `${seen.size} kinds scenes of ${model.MSCENES.length}`);
});
