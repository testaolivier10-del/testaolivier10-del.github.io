/* Plate Count Lab: its model (microbiology/assets/tools/math/plate-count-lab.js) against the sums written out by hand
   and against the worked examples of its two sources, the claims its words make, and its validator (300 problems of
   each type). Nothing here calls the model to work out what the model should say. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, step, cfuOf, poolOf, SEEDS } from '../lib/microbiology-tool-checks/plate-count-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('plate-count-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'tools', 'plate-count-lab.json'), 'utf8'));
const near = (a, b, r, m) => assert.ok(Math.abs(a / b - 1) <= r, `${m || ''} ${a} vs ${b}`);

test('a transfer of 1 mL into 9 mL is 1 in 10, and into 99 mL is 1 in 100', () => {
  assert.equal(X.stepOf({ take: 1, into: 9 }), 0.1);
  assert.equal(X.stepOf({ take: 1, into: 99 }), 0.01);
  assert.equal(X.stepOf({ take: 0.1, into: 9.9 }), 0.01);
  near(X.stepOf({ take: 0.1, into: 9 }), 1 / 91, 1e-12, '0.1 mL into 9 mL');
  for (const k of [1, 2, 3, 6]) near(X.dilution(Array(k).fill({ take: 1, into: 9 })), 10 ** -k, 1e-12, `${k} steps`);
  const t = X.tubes(2e9, Array(4).fill({ take: 1, into: 9 }));
  assert.equal(t.length, 4);
  t.forEach((x, i) => { near(x.d, 10 ** -(i + 1), 1e-12); near(x.conc, 2e9 * 10 ** -(i + 1), 1e-12); });
});

test('CFU per mL divides by the dilution and by the volume plated', () => {
  /* the worked problem in the notes: 1 mL into 99, then 1 mL into 9, 0.2 mL spread, 84 colonies */
  near(X.cfu(84, 1e-3, 0.2), 4.2e5, 1e-12, 'the notes worked problem');
  near(X.cfu(150, 1e-5, 0.1), 1.5e8, 1e-12);
  near(X.cfu(150, 1e-5, 1), 1.5e7, 1e-12, 'a pour plate is ten times lower than the same count spread');
  for (const [c, k, mL] of [[37, 4, 0.1], [288, 2, 1], [94, 7, 0.1]]) near(X.cfu(c, 10 ** -k, mL), cfuOf(c, k, mL), 1e-12);
});

test('the pooled value is FDA BAM chapter 3 D-1, on its own worked example', () => {
  const plates = [{ n: 232, d: 1e-2, mL: 1 }, { n: 244, d: 1e-2, mL: 1 }, { n: 33, d: 1e-3, mL: 1 }, { n: 28, d: 1e-3, mL: 1 }];
  const P = X.pooled(plates, X.BAM);                       // BAM counts 25 to 250, so the plate of 28 stays in
  assert.equal(P.used, 4);
  near(P.den, 0.022, 1e-12, 'the denominator BAM prints');
  assert.equal(Math.round(P.value), 24409);                 // BAM prints 24,409, reported as 24,000
  /* with the course's 30 to 300 the plate of 28 drops out, and the sum says so */
  const Q = X.pooled(plates);
  assert.equal(Q.used, 3);
  near(Q.value, (232 + 244 + 33) / (1e-2 + 1e-2 + 1e-3), 1e-12);
  /* one countable plate on its own is the plain formula again */
  near(X.pooled([{ n: 120, d: 1e-4, mL: 0.1 }, { n: 9, d: 1e-5, mL: 0.1 }]).value, X.cfu(120, 1e-4, 0.1), 1e-12);
  assert.equal(X.pooled([{ n: 4, d: 1e-6, mL: 0.1 }]), null, 'no countable plate reports nothing');
  for (const p of [[[{ n: 60, d: 1e-3, mL: 1 }, { n: 80, d: 1e-3, mL: 1 }], (60 + 80) / 0.002]])
    near(X.pooled(p[0]).value, p[1], 1e-12, 'duplicates at one dilution');
});

test('30 to 300 is the range, and the verdicts sit on its edges', () => {
  assert.equal(X.LO, 30); assert.equal(X.HI, 300);
  assert.deepEqual(Array.from(X.BAM), [25, 250]);
  for (const [n, v] of [[0, 'low'], [29, 'low'], [30, 'ok'], [150, 'ok'], [300, 'ok'], [301, 'high'], [4000, 'high']]) assert.equal(X.verdict(n), v, `${n}`);
  assert.equal(X.countable([{ n: 29 }, { n: 30 }, { n: 300 }, { n: 301 }]).length, 2);
  assert.equal(X.countable([{ n: 25 }, { n: 250 }], X.BAM).length, 2, 'the BAM range can be asked for');
});

test('the colonies are a Poisson count, which is why the range has a bottom', () => {
  for (const mean of [4, 40, 150, 800]) {
    let sum = 0, n = 4000; const r = M.rng(7);
    for (let i = 0; i < n; i++) sum += X.poisson(r, mean);
    near(sum / n, mean, 0.06, `mean ${mean}`);
  }
  /* the spread of a repeat plate, as the reference sheet claims */
  const [a, b] = X.spread(4); assert.ok(a === 0 && b >= 8 && b <= 10, `a mean of 4 swings ${a} to ${b}`);
  const [c, d] = X.spread(150); assert.ok((d - c) / 150 < 0.35, `a mean of 150 holds to ${((d - c) / 150 * 100).toFixed(0)} per cent`);
  assert.equal(X.poisson(M.rng(1), 0), 0);
});

test('a plate lands in the range for one number of 1 in 10 steps, and bestStep finds it', () => {
  for (const conc of [9.2e8, 1.5e5, 4e3, 7.7e6]) for (const mL of [0.1, 1]) {
    const k = X.bestStep(conc, mL), mean = conc * 10 ** -k * mL;
    assert.ok(mean >= 30 && mean <= 300, `${conc} at ${mL} mL: ${k} steps give ${mean.toFixed(0)}`);
    assert.ok(X.stepsInRange(conc, mL).includes(k));
  }
});

test('every slip is exact volume arithmetic, in the direction its words say', () => {
  near(X.SLIPS.tenth.ratio(), step(0.1, 9) / step(1, 9), 1e-12, '0.1 mL into 9 mL');
  near(1 / X.SLIPS.tenth.ratio(), 9.1, 1e-9, 'the reference sheet says 9.1 times too low');
  near(X.SLIPS.bigTube.ratio(), 0.1, 1e-12);
  assert.equal(X.SLIPS.whole.ratio(), 10);
  assert.equal(X.SLIPS.skip.ratio(), 10);
  for (const id of X.SLIP_IDS) {
    const S = X.SLIPS[id], r = S.ratio();
    assert.ok(S.name && S.line, `${id} has words`);
    if (id === 'none') { assert.equal(r, 1); continue; }
    assert.equal(/too (high|many)/.test(S.line), r > 1, `${id}: the words and the ratio disagree`);
    assert.equal(/too low/.test(S.line), r < 1, `${id}: the words and the ratio disagree`);
  }
});

test('the sample ranges are the ones the reference sheet sources', () => {
  const by = Object.fromEntries(X.SAMPLES.map(s => [s.id, s]));
  assert.ok(10 ** by.milk.hi >= 1e5 && 10 ** by.milk.lo <= 1e5, 'raw milk brackets the 100,000 per mL of the PMO');
  assert.ok(10 ** by.culture.lo >= 4e8 && 10 ** by.culture.hi <= 2.5e9, 'an overnight culture is about a billion per mL');
  for (const s of X.SAMPLES) {
    assert.ok(s.hi > s.lo && s.lo >= 2 && s.hi <= 10, `${s.id} range`);
    assert.ok(s.name && s.short && s.say && s.note, `${s.id} words`);
    /* a sample can always be brought into the range with the tool's six tubes */
    for (const mL of [0.1, 1]) assert.ok(X.bestStep(10 ** s.hi, mL) <= 7, `${s.id} needs more than seven tubes at ${mL} mL`);
  }
});

test('the grader names the slip behind a wrong answer', () => {
  const p = X.generate(M.rng(2024), 'count'), key = cfuOf(p.n, p.k, p.mL);
  assert.ok(X.grade(p, { v: key }).ok);
  assert.ok(X.grade(p, { v: key * 1.02 }).ok, 'two per cent out is still right');
  assert.ok(!X.grade(p, { v: key * 1.4 }).ok);
  assert.equal(X.grade(p, { v: null }).blank, true);
  const mult = X.grade(p, { v: p.n * 10 ** -p.k * p.mL });
  assert.ok(!mult.ok && /multiplied/.test(mult.why[0]), mult.why[0]);
  const d = X.generate(M.rng(77), 'design');
  assert.ok(X.grade(d, { v: d.key }).ok);
  assert.ok(/steps/.test(X.grade(d, { v: 10 ** -d.key }).why[0]), 'a dilution typed in place of the steps is named');
  assert.ok(/Too many steps/.test(X.grade(d, { v: d.key + 1 }).why[0]));
  assert.ok(/Too few steps/.test(X.grade(d, { v: d.key - 1 }).why[0]));
});

test('every problem of every type holds up, 300 seeds each', () => {
  const errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= SEEDS; i++) {
    const p = X.generate(M.rng(seedOf(i)), t.value);
    assert.equal(p.type, t.value);
    recheck(p, `${t.value} seed ${seedOf(i)}`, errs);
    if (errs.length) break;
  }
  assert.deepEqual(errs, []);
});

test('the same seed gives the same problem, and a problem never repeats its own answer in the question', () => {
  for (const t of X.TYPES) {
    const a = X.generate(M.rng(4242), t.value), b = X.generate(M.rng(4242), t.value);
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), t.value);
    if (!a.options && a.type !== 'design' && a.type !== 'slip') assert.ok(!a.text.includes(X.sciT(a.key)), `${t.value} gives its answer away`);
  }
});

/* `count` and `design` name one of the four samples and must stay inside that sample's own sourced range
   (review 2026-12-28), so their pools are finite: 2,671 and 811 different questions. Drawing 300 seeds from
   a pool of 811 can only be about 251 different ones, so the floor for those two is the size of the pool
   itself, which is the thing "endless" actually means. The other three draw from an open range. */
const POOL = { count: 2000, design: 700 };
test('there is depth in every kind: 300 seeds give many different problems', async () => {
  for (const t of X.TYPES) {
    const seen = new Set();
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(JSON.stringify([p.text, p.plates, p.rows, p.key, p.n, p.k, p.mL])); }
    const floor = POOL[t.value] ? SEEDS * 0.7 : SEEDS * 0.9;
    assert.ok(seen.size >= floor, `${t.value}: only ${seen.size} different problems in ${SEEDS}`);
  }
});

test('the pools `count` and `design` draw from are large, and every sample is honest about itself', async () => {
  for (const [type, want] of Object.entries(POOL)) {
    const texts = new Set();
    for (let i = 1; i <= 60000; i++) texts.add(X.generate(M.rng((i * 2654435761) % 2147483647), type).text);
    assert.ok(texts.size >= want, `${type}: only ${texts.size} different questions reachable`);
  }
  /* a problem that says "raw milk" states a number raw milk really has */
  for (const type of ['count', 'design']) {
    for (let i = 1; i <= 3000; i++) {
      const p = X.generate(M.rng(i * 7919 + type.length), type);
      /* `count`'s answer is read back from a whole number of colonies, so it can sit a per cent or two
         outside the true concentration; 5% catches what matters (raw milk at 10^9, not raw milk at 10^5.31). */
      const s = X.sampleById(p.sample), said = type === 'count' ? p.key : p.conc;
      assert.ok(said >= 10 ** s.lo / 1.05 && said <= 10 ** s.hi * 1.05,
        `${type} seed ${i}: ${p.sample} stated as ${said.toExponential(2)}, sourced range 10^${s.lo} to 10^${s.hi}`);
    }
  }
});

test('its validator passes on the shipped data file', async () => {
  assert.deepEqual(check(data, await loadMap()), []);
});
