/* Scaling drills: its model (physics/assets/tools/math/scaling-drills.js) and
   its validator (scripts/lib/apphys-tool-checks/scaling-drills.mjs). OWNED BY
   THIS TOOL ONLY. The textbook dependences ("4 times as long, twice the
   period"), unit text, conversions, contexts unlocking in course order (the
   math chapter first), the slips named, planted mistakes caught and the
   shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apphys-tool-checks/_shared.mjs';
import { check } from '../lib/apphys-tool-checks/scaling-drills.mjs';
import { loadMap, ROOT } from '../lib/apphys-build.mjs';

const { M, model: SD } = runtime('scaling-drills');
const map = loadMap();
const data = JSON.parse(readFileSync(join(ROOT, 'physics', 'data', 'tools', 'scaling-drills.json'), 'utf8'));
const near = (a, b, rel = 1e-12) => assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-15, `${a} vs ${b}`);
const p = (rel, sym) => SD.REL[rel].vars.find(v => v.sym === sym).p;

test('scaling-drills: the shipped data pass the validator (300 seeds per context and type)', () => {
  assert.deepEqual(check(data, map), []);
});

test('scaling-drills: the classic functional dependences', () => {
  near(SD.factor(p('pendulum', 'L'), 4), 2);        // L × 4 → T × 2
  near(SD.factor(p('pendulum', 'm'), 3), 1);        // the bob's mass does not matter
  near(SD.factor(p('ke', 'v'), 3), 9);              // K when speed triples
  near(SD.factor(p('gravity', 'r'), 2), 0.25);      // F when r doubles
  near(SD.factor(p('springT', 'm'), 4), 2);
  near(SD.factor(p('springT', 'k'), 4), 0.5);
  near(SD.factor(p('orbitv', 'r'), 4), 0.5);
  near(SD.factor(p('continuity', 'd'), 0.5), 4);    // half the diameter, four times the speed
  near(SD.factor(p('torricelli', 'h'), 4), 2);
});

test('scaling-drills: units text and conversions', () => {
  assert.equal(SD.dimsText([2, 1, -2]), 'kg·m²/s²');
  assert.equal(SD.dimsText([-1, 1, -2]), 'kg/(m·s²)');
  assert.equal(SD.dimsText([1, 0, -1]), 'm/s');
  assert.equal(SD.dimsText([0, 0, 1]), 's');
  near(72 * SD.CONV.kmh.k, 20);
  near(2.7 * SD.CONV.gcm3.k, 2700);
  near(125 * SD.CONV.cm3.k, 1.25e-4);
});

test('scaling-drills: contexts follow the course: the math chapter first, then each relation with its topic', () => {
  assert.equal(data.topic, 'math-proportional');
  const order = map.topics.map(t => t.id);
  const idx = data.contexts.map(c => order.indexOf(c.topic));
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b), 'contexts in course order');
  assert.equal(map.topicById(data.contexts[0].topic).chapter, 'skills-math');
  for (const c of data.contexts) for (const k of c.relations || []) assert.equal(SD.REL[k].topic, c.topic);
});

test('scaling-drills: same seed, same problem; the slips named', () => {
  for (const c of data.contexts) for (const t of c.types) assert.equal(JSON.stringify(SD.generate(M.rng(4), c, t)), JSON.stringify(SD.generate(M.rng(4), c, t)));
  const ctx = data.contexts.find(c => c.id === 'shm-period');
  for (let s = 1; s < 60; s++) {
    const q = SD.generate(M.rng(s), ctx, 'factor');
    if (q.values.v !== 'L' || q.values.k !== 4) continue;
    const cell = q.steps.find(x => x.key === 'k').cell;
    assert.match(M.diagnose(cell, 4).why, /linear/);    // "4 times as long, 4 times the period"
    assert.match(M.diagnose(cell, 16).why, /ROOT/);
    return;
  }
  assert.fail('no seed gave L × 4 on the pendulum');
});

test('scaling-drills: the validator catches planted mistakes', () => {
  const bad = structuredClone(data); bad.contexts[0].relations = ['ke'];
  assert.ok(check(bad, map).some(e => /taught in kinetic-energy/.test(e)));
  const r = SD.REL.ke.vars[0], keep = r.p;
  try { r.p = 1; assert.ok(check(data, map).some(e => /power of v/.test(e))); } finally { r.p = keep; }
  const c = SD.CONV.cm3, kk = c.k;
  try { c.k = 1e-4; assert.ok(check(data, map).some(e => /conversion cm3/.test(e))); } finally { c.k = kk; }
});

/* ---------------------------------------------------------------- tools v2 depth (docs/tools-v2-builder-brief.md,
   "Depth, not just breadth"): every kind of problem draws from a deep pool on its own (floors on different problems and
   different final answers over 3000 seeds), and no choice key is given away by being the only longest option. */
function v2Pool(gen, ctxs, kindOf, N = 3000) {
  const by = {};
  for (let i = 1; i <= N; i++) for (const c of ctxs) for (const t of (kindOf(c))) {
    const p = gen(V2M.rng(i * 7919 + 13), c, t), k = p.type || c.id, last = p.steps[p.steps.length - 1];
    const b = by[k] || (by[k] = { probs: new Set(), ans: new Set(), long: {}, pos: {} });
    b.probs.add(p.text + JSON.stringify(p.values));
    b.ans.add(String(last.cell ? V2M.sig(last.cell.answer, 4) : last.options[last.correct]));
    for (const s of p.steps) if (s.kind === 'choice') {
      const L = s.options.map(o => String(o).replace(/<[^>]+>/g, '').length), mx = Math.max(...L), x = b.long[s.key] || (b.long[s.key] = [0, 0]);
      x[1]++; if (L.filter(v => v === mx).length === 1 && L[s.correct] === mx) x[0]++;
      if (s.fixed) (b.pos[s.key] || (b.pos[s.key] = new Set())).add(s.correct);
    }
  }
  return by;
}

const { M: V2M, model: V2 } = runtime('scaling-drills');
const V2D = JSON.parse(readFileSync(new URL('../../physics/data/tools/scaling-drills.json', import.meta.url), 'utf8'));
const V2POOL = v2Pool((r, c, t) => V2.generate(r, c, t), V2D.contexts, c => c.types);

test('tools v2: every kind draws from a deep pool (3000 seeds)', () => {
  const floor = { factor: [450, 25], combo: [1500, 120], units: [44, 15], convert: [1500, 45] };
  for (const [k, [np, na]] of Object.entries(floor)) {
    const b = V2POOL[k]; assert.ok(b, k);
    assert.ok(b.probs.size >= np, `${k}: ${b.probs.size} different problems`);
    assert.ok(b.ans.size >= na, `${k}: ${b.ans.size} different final answers`);
  }
});

test('tools v2 Explore: the six drawn relations have the powers of the equations sheet and live contexts', () => {
  const want = { gravity: { r: -2, 'm₁': 1 }, spring: { x: 1, k: 1 }, ke: { v: 2, m: 1 }, centripetal: { v: 2, r: -1 }, pendulum: { L: 0.5, m: 0 }, torque: { r: 1, F: 1 } };
  const live = new Set(V2D.contexts.flatMap(c => c.relations || []));
  for (const [k, vars] of Object.entries(want)) {
    assert.ok(live.has(k), `${k} is in a context`);
    const R = V2.REL[k]; for (const [sym, p] of Object.entries(vars)) assert.equal(R.vars.find(v => v.sym === sym).p, p, `${k} ${sym}`);
  }
  // the page draws them in this order, each with its first two variables
  const page = readFileSync(new URL('../../physics/assets/tools/scaling-drills.js', import.meta.url), 'utf8');
  for (const k of Object.keys(want)) assert.match(page, new RegExp(`key: '${k}', chip:`));
});

test('tools v2: no choice key is the only longest option most of the time, and a fixed order never pins the key', () => {
  for (const [k, b] of Object.entries(V2POOL)) {
    for (const [s, x] of Object.entries(b.long)) assert.ok(x[0] / x[1] <= 0.5, `${k} ${s}: the key is the only longest option in ${x[0]} of ${x[1]}`);
    for (const [s, set] of Object.entries(b.pos)) assert.ok(set.size > 1, `${k} ${s}: a fixed order always keys the same position`);
  }
});
