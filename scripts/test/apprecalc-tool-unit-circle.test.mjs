/* Unit circle: its model (precalculus/assets/tools/math/unit-circle.js) and its
   validator (scripts/lib/apprecalc-tool-checks/unit-circle.mjs). OWNED BY THIS
   TOOL ONLY (builder T3). Same seed, same problem; every exact value against
   a hand table; the validator clean on the shipped data; planted mistakes
   caught; the page entry wired (free, on the Tool Studio). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, recheck, texValue, optText } from '../lib/apprecalc-tool-checks/unit-circle.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('unit-circle');
const S3 = Math.sqrt(3), S2 = Math.SQRT2, PI = Math.PI;
const near = (a, b) => Math.abs(a - b) < 1e-12;
const DATA = join(ROOT, 'precalculus', 'data', 'tools', 'unit-circle.json');

test('unit-circle: the page entry is wired, free and on the Tool Studio', () => {
  assert.ok(model && !model.stub, 'ApPrecalcMath.unitCircle is built');
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'unit-circle');
  assert.ok(entry && entry.studio === true && !entry.premium);
  assert.equal(entry.topic, 'sine-cosine-tangent');
  assert.ok(loadMap().topicById(entry.topic));
  assert.ok(existsSync(DATA));
});

test('unit-circle: exact values by hand', () => {
  const hand = { // m (twelfths of pi): [cos, sin, tan (NaN: not defined), reference angle]
    0: [1, 0, 0, 0], 2: [S3 / 2, 0.5, S3 / 3, PI / 6], 3: [S2 / 2, S2 / 2, 1, PI / 4], 4: [0.5, S3 / 2, S3, PI / 3], 6: [0, 1, NaN, PI / 2],
    8: [-0.5, S3 / 2, -S3, PI / 3], 10: [-S3 / 2, 0.5, -S3 / 3, PI / 6], 12: [-1, 0, 0, 0], 15: [-S2 / 2, -S2 / 2, 1, PI / 4],
    16: [-0.5, -S3 / 2, S3, PI / 3], 18: [0, -1, NaN, PI / 2], 21: [S2 / 2, -S2 / 2, -1, PI / 4], 22: [S3 / 2, -0.5, -S3 / 3, PI / 6]
  };
  for (const [m, [c, s, t, r]] of Object.entries(hand)) {
    const a = model.angle(+m);
    assert.ok(near(a.cos.v, c) && near(a.sin.v, s), `cos and sin at ${a.text}`);
    if (Number.isNaN(t)) assert.ok(a.tan.undef, `tan at ${a.text} is not defined`); else assert.ok(near(a.tan.v, t), `tan at ${a.text}`);
    assert.ok(near(texValue(a.cos.tex), c) && near(texValue(a.sin.tex), s), `the TeX of ${a.text} reads back`);
    assert.ok(near(model.refOf(a).theta, r), `reference angle of ${a.text}`);
  }
  assert.equal(model.angle(10).tex, '\\frac{5\\pi}{6}');
  assert.equal(model.angle(10).quadrant, 2);
  assert.equal(model.angle(6).quadrant, 0);
  assert.ok(near(model.nextSpecial(PI / 6, 1), PI / 4) && near(model.nextSpecial(PI / 6, -1), 0));
  assert.ok(near(model.snap(PI / 3 + 0.03, 0.05), PI / 3) && model.snap(1.2, 0.05) === 1.2);
  assert.equal(model.at(2).quadrant, 2);
});

test('unit-circle: the same seed gives the same problem', () => {
  for (const kind of model.KINDS) {
    const a = model.generate(M.rng(4242), { id: kind, topic: 't' }, kind), b = model.generate(M.rng(4242), { id: kind, topic: 't' }, kind);
    assert.equal(JSON.stringify(a.steps), JSON.stringify(b.steps), kind);
    assert.equal(a.text, b.text);
  }
});

test('unit-circle: the validator is clean on the shipped data', () => {
  assert.deepEqual(check(JSON.parse(readFileSync(DATA, 'utf8')), loadMap()), []);
});

test('unit-circle: planted mistakes are caught', () => {
  const gen = kind => model.generate(M.rng(777), { id: kind, topic: 't' }, kind);
  const run = p => { const errs = []; recheck(model, p, null, 'w', errs); return errs; };
  for (const kind of model.KINDS) assert.deepEqual(run(gen(kind)), [], kind);
  // a key off by a little
  let p = gen('ray'); p.steps.find(s => s.key === 'sin').cell.answer += 0.01; assert.ok(run(p).length);
  // the right option moved to a wrong one
  p = gen('coords'); const t = p.steps.find(s => s.key === 'tan'); t.correct = (t.correct + 1) % t.options.length; assert.ok(run(p).length);
  p = gen('graphs'); const r = p.steps.find(s => s.key === 'rate'); r.correct = (r.correct + 1) % r.options.length; assert.ok(run(p).length);
  p = gen('values'); const g = p.steps.find(s => s.key === 'signs'); g.correct = (g.correct + 1) % g.options.length; assert.ok(run(p).length);
  // a given that no longer matches the keys
  p = gen('radian'); p.given.r += 1; assert.ok(run(p).length);
  // calculus wording is refused
  p = gen('graphs'); p.solution.push('The derivative is negative.'); assert.ok(run(p).some(e => /calculus/.test(e)));
  assert.equal(optText('<span class="cd-opt-t"><span class="sr-only">(π/2, π)</span><span aria-hidden="true">x</span></span>'), '(π/2, π)');
});

/* Tools v2 depth (docs/tools-v2-pcalc-unit-circle-brief.md): each kind is a generated pool, never a short menu. */
test('unit-circle: every kind has a deep pool, every special angle in degrees and radians, all quadrants', () => {
  const seen = {}, coordsForms = new Set(), quads = new Set(), degForms = new Set();
  for (const kind of model.KINDS) seen[kind] = new Set();
  for (let i = 1; i <= 6000; i++) for (const kind of model.KINDS) {
    const p = model.generate(M.rng(i * 7919 + 13), { id: kind, topic: 't' }, kind);
    seen[kind].add(JSON.stringify(p.given));
    if (kind === 'coords') { const m = ((p.given.m % 24) + 24) % 24; coordsForms.add(m + (p.given.deg ? 'd' : 'r')); if (p.given.m < 0 || p.given.m >= 24) coordsForms.add('coterminal'); }
    if (kind === 'degrees') { degForms.add(p.given.m + (p.given.fromDeg ? 'd' : 'r')); quads.add(model.angle(p.given.m0).quadrant); }
  }
  const MIN = { radian: 90, coords: 80, ray: 100, values: 150, graphs: 90, degrees: 90 };
  for (const kind of model.KINDS) assert.ok(seen[kind].size >= MIN[kind], `${kind}: ${seen[kind].size} different problems, expected at least ${MIN[kind]}`);
  for (const m of model.SPECIAL.filter(x => x)) for (const f of ['d', 'r']) assert.ok(coordsForms.has(m + f), `coords never asks ${model.angle(m).text} in ${f === 'd' ? 'degrees' : 'radians'}`);
  assert.ok(coordsForms.has('coterminal'), 'coords asks coterminal angles');
  assert.deepEqual([...quads].sort(), [1, 2, 3, 4]);
  assert.ok(degForms.size >= 90, `degrees: ${degForms.size} angle and direction pairs`);
});

test('unit-circle: degrees problems are exact (both directions, coterminal, reference angle)', () => {
  for (let i = 1; i <= 400; i++) {
    const p = model.generate(M.rng(i * 31), { id: 'degrees', topic: 't' }, 'degrees'), g = p.given, st = Object.fromEntries(p.steps.map(s => [s.key, s]));
    const t = g.m * PI / 12, w = g.m0 * PI / 12;
    if (g.fromDeg) { assert.ok(near(st.rad.cell.answer, t)); assert.ok(near(st.cot.cell.answer, w)); assert.ok(near(st.refd.cell.answer, Math.round(Math.acos(Math.abs(Math.cos(t))) * 180 / PI))); }
    else { assert.ok(Math.abs(st.deg.cell.answer - g.m * 15) < 1e-9); assert.ok(Math.abs(st.cotd.cell.answer - g.m0 * 15) < 1e-9); assert.ok(near(st.ref.cell.answer, Math.acos(Math.abs(Math.cos(t))))); }
    assert.ok(g.m0 >= 0 && g.m0 < 24 && (g.m - g.m0) % 24 === 0);
  }
});
