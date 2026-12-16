/* GenCalc (genetics/assets/gen-calc.js) and GenGrade (gen-grade.js): every recipe against values worked by hand
   or read from a published table, and a probability typed as a fraction, a decimal or a percent. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Calc as C, Grade as G } from '../lib/genetics-mathlib.mjs';

const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);
const ev = (fn, args, pick) => C.evaluate({ fn, args, ...(pick !== undefined ? { pick } : {}) });

test('product, sum, complement, at least one, conditional', () => {
  near(ev('product', [1 / 2, 1 / 2]), 0.25);
  near(ev('product', [[1 / 2, 1 / 4, 1 / 2]]), 1 / 16);
  near(ev('sum', [1 / 4, 1 / 2]), 0.75);
  near(ev('complement', [1 / 4]), 0.75);
  near(ev('atLeastOne', [1 / 4, 3]), 37 / 64); // 1 - (3/4)^3
  near(ev('conditional', [1 / 2, 3 / 4]), 2 / 3);
  assert.throws(() => ev('sum', [0.75, 0.5]), /more than 1/);
  assert.throws(() => ev('product', [1.2, 0.5]), /between 0 and 1/);
});

test('a fraction may be typed as text in a recipe; a genotype stays text', () => {
  near(ev('product', ['3/4', '1/4']), 3 / 16);
  near(ev('crossProb', ['C1/C2', 'C1/C2', 'C1/C1']), 0.25);
  assert.throws(() => ev('product', ['3/0', 1]));
});

test('binomial, a range of it, and the multinomial', () => {
  near(ev('choose', [5, 2]), 10);
  near(ev('factorial', [5]), 120);
  near(ev('binomial', [5, 2, 1 / 4]), 270 / 1024); // 10 × 1/16 × 27/64
  near(ev('binomial', [4, 4, 1 / 2]), 1 / 16);
  near(ev('binomial', [6, 0, 1 / 4]), (3 / 4) ** 6);
  near(ev('binomialRange', [4, 3, 4, 1 / 2]), 5 / 16); // 4/16 + 1/16
  near(ev('binomialRange', [5, 0, 5, 0.3]), 1);
  near(ev('multinomial', [[1, 2, 1], [1 / 4, 1 / 2, 1 / 4]]), 12 / 64); // 4!/(1!2!1!) × 1/4 × 1/4 × 1/4
  near(ev('multinomial', [[1, 2, 1], [1, 2, 1]]), 12 / 64, 1e-9);
  assert.throws(() => ev('binomial', [3, 4, 0.5]));
  assert.throws(() => ev('binomial', [2.5, 1, 0.5]), /whole/);
});

test('kinds of gamete, genotype and phenotype', () => {
  near(ev('gameteTypes', [3]), 8);
  near(ev('gameteTypes', ['Aa Bb CC Dd']), 8);
  near(ev('genotypeCount', [3]), 27);
  near(ev('phenotypeCount', [4]), 16);
  near(ev('phenotypeCount', ['Aa BB Cc']), 4);
});

test('crosses gene by gene', () => {
  near(ev('crossProb', ['Aa', 'Aa', 'aa']), 1 / 4);
  near(ev('crossProb', ['Aa', 'Aa', 'A_']), 3 / 4);
  near(ev('crossProb', ['Aa Bb', 'Aa Bb', 'A_ bb']), 3 / 16);
  near(ev('crossProb', ['Aa Bb', 'Aa Bb', 'Aa Bb']), 1 / 4);
  near(ev('crossProb', ['Aa Bb Cc', 'aa Bb cc', 'aa B_ cc']), 3 / 16); // 1/2 × 3/4 × 1/2
  near(ev('crossProb', ['Aa Bb', 'aa bb', 'bb']), 1 / 2, 1e-12); // a gene the target leaves out is free
  near(ev('offspring', ['Aa Bb', 'Aa Bb'], 'A_ bb'), 3 / 16);
  const all = C.offspring('Aa Bb', 'Aa Bb', 'genotype');
  assert.equal(Object.keys(all).length, 9);
  near(Object.values(all).reduce((a, b) => a + b, 0), 1);
  assert.throws(() => ev('crossProb', ['Aa', 'Aa Bb', 'aa']));
});

test('chi-square: Mendel\'s 315, 108, 101 and 32, the table values and p', () => {
  near(ev('ratioExpected', [556, [9, 3, 3, 1], 0]), 312.75);
  near(ev('chiTerm', [48, 60]), 2.4);
  near(ev('chiSquare', [[315, 108, 101, 32], [9, 3, 3, 1]]), 0.470, 5e-4);
  near(ev('chiSquare', [[192, 48, 62, 18], [180, 60, 60, 20]]), 3.4667, 1e-4);
  near(ev('df', [4]), 3);
  near(ev('df', [3, 1]), 1);
  // Standard chi-square table.
  for (const [df, a, v] of [[1, 0.05, 3.841], [2, 0.05, 5.991], [3, 0.05, 7.815], [4, 0.05, 9.488], [1, 0.01, 6.635], [2, 0.01, 9.21], [5, 0.05, 11.07], [10, 0.05, 18.307]]) near(ev('criticalValue', [df, a]), v, 1e-9);
  near(ev('pValue', [3.841, 1]), 0.05, 1e-4);
  near(ev('pValue', [5.991, 2]), 0.05, 1e-4);
});

test('arithmetic nests; an unknown recipe or a non-number is an error, never a silent key', () => {
  near(ev('mul', [{ fn: 'crossProb', args: ['Aa', 'Aa', 'aa'] }, 200]), 50);
  near(ev('round', [2.3456, 2]), 2.35);
  for (const fn of ['mapDistanceX', 'hardyWeinberg', 'toString', 'constructor']) assert.throws(() => ev(fn, [1]), /unknown recipe/);
  assert.throws(() => ev('offspring', ['Aa', 'Aa']), /pick/);
  assert.throws(() => ev('product', ['half', 1]), /finite number/);
});

/* ---- typed answers ---- */
const ok = (N, v, unit = '') => G.numeric(N, { value: v, unit });

test('1/8, 0.125, .125, 12.5% and 2/16 are the same answer', () => {
  const N = { answer: 1 / 8 };
  for (const v of ['1/8', '0.125', '.125', '12.5%', '12.5 %', '2/16', ' 1 / 8 ', '1 in 8', '1 out of 8', '0.13']) assert.ok(ok(N, v).correct, v);
  for (const v of ['1/4', '0.0125', '8', '1.25%', '0.1', '']) assert.ok(!ok(N, v).correct, v);
});

test('rounded decimals for fractions that do not end; a tighter tolerance is respected', () => {
  for (const v of ['2/3', '0.67', '0.667', '66.7%', '67%', '4/6']) assert.ok(ok({ answer: 2 / 3 }, v).correct, v);
  for (const v of ['0.6', '0.7', '1/3', '0.65']) assert.ok(!ok({ answer: 2 / 3 }, v).correct, v);
  assert.ok(ok({ answer: 3 / 16 }, '0.19').correct);
  assert.ok(!ok({ answer: 3 / 16, tol: 0.001 }, '0.19').correct);
});

test('a percent key and a count key', () => {
  assert.ok(ok({ answer: 25, unit: '%' }, '25').correct, 'the question asks for a percent');
  assert.ok(ok({ answer: 25, unit: '%' }, '25%').correct);
  assert.ok(ok({ answer: 25, unit: '%' }, '1/4').correct);
  assert.ok(ok({ answer: 60 }, '60').correct);
  assert.ok(!ok({ answer: 60 }, '60%').correct, 'a count is not a percent');
  assert.ok(!ok({ answer: 1, prob: false }, '100%').correct, 'prob: false marks a small count');
});

test('the usual slips are named: the complement, and a percent typed without its sign', () => {
  assert.match(ok({ answer: 1 / 4 }, '3/4').notes.join(' '), /does not happen/);
  assert.match(ok({ answer: 1 / 4 }, '25').notes.join(' '), /%|percent/i);
});

test('a key shows as a fraction with its decimal', () => {
  assert.equal(G.formatKey({ answer: 1 / 8 }), '1/8 (0.125)');
  assert.match(G.formatKey({ answer: 60 }), /^60$/);
});

test('linkage: map distance, classes, three-point crosses, mapping functions and LOD', () => {
  near(ev('mapDistance', [180, 1000]), 18);
  near(ev('linkedClass', [1000, 0.18, 'parental']), 410);
  near(ev('linkedClass', [1000, 0.18, 'recombinant']), 90);
  // Order A-B-C: 800 parental, 100 single between A and B, 80 between B and C, 20 doubles.
  const cls = [['A B C', 410], ['a b c', 390], ['A b c', 52], ['a B C', 48], ['A B c', 38], ['a b C', 42], ['A b C', 11], ['a B c', 9]];
  near(ev('threePoint', [cls], 'middle'), 1);
  near(ev('threePoint', [cls], 'd1'), 12);
  near(ev('threePoint', [cls], 'd2'), 10);
  near(ev('threePoint', [cls], 'outer'), 18); // the doubles are missed
  near(ev('threePoint', [cls], 'expectedDco'), 12);
  near(ev('threePoint', [cls], 'interference'), 1 - 20 / 12);
  // The same plants written with the middle gene last.
  const turned = cls.map(([g, n]) => { const [a, b, c] = g.split(' '); return [`${a} ${c} ${b}`, n]; });
  near(ev('threePoint', [turned], 'middle'), 2);
  near(ev('threePoint', [turned], 'length'), 22);
  near(ev('coincidence', [6, 1000, 0.12, 0.1]), 0.5);
  near(ev('interference', [6, 1000, 0.12, 0.1]), 0.5);
  near(ev('haldane', [ev('haldaneR', [30])]), 30, 1e-6);
  near(ev('kosambi', [0.2]), 25 * Math.log(1.4 / 0.6));
  near(ev('lod', [1, 9, 0.1]), Math.log10((0.1 * 0.9 ** 9) / 0.5 ** 10)); // 1.599
  near(ev('lod', [0, 10, 0]), 10 * Math.log10(2)); // 3.01
  near(ev('lodPhaseUnknown', [0, 10, 0.1]), Math.log10((0.9 ** 10 + 0.1 ** 10) / 2 / 0.5 ** 10));
  assert.throws(() => ev('mapDistance', [600, 1000]), /between 0 and 0.5/);
  assert.throws(() => ev('lod', [1, 9, 0]), /impossible/);
});

test('bacteria, phage and molecules', () => {
  near(ev('titer', [45, 1e-6, 0.1]), 4.5e8, 1);
  near(ev('cotransduction', [30, 200]), 0.15);
  near(ev('phageRf', [25, 1000]), 0.05);
  near(ev('poisson', [0, 2]), Math.exp(-2));
  near(ev('pcrCopies', [10, 5]), 320);
});

test('populations and quantitative traits', () => {
  near(ev('alleleFreq', [50, 40, 10]), 0.7);
  near(ev('hw', [0.7], 'Aa'), 0.42);
  near(ev('hwQ', [1 / 2500]), 0.02);
  near(ev('hwCarrier', [1 / 2500]), 0.0392);
  near(ev('hwCarrierUnaffected', [1 / 2500]), 0.0392 / 0.9996);
  near(ev('hwChiSquare', [[50, 40, 10]]), 1 / 49 + 4 / 42 + 1 / 9); // expected 49, 42, 9
  near(ev('inbredHet', [0.6, 0.25]), 0.36);
  near(ev('inbredHom', [0.4, 0.25]), 0.22);
  near(ev('inbreedingF', [[5, 5]]), 1 / 16); // first cousins
  near(ev('fFromHet', [0.36, 0.48]), 0.25);
  near(ev('selfingHet', [1, 3]), 0.125);
  near(ev('migrate', [0.8, 0.2, 0.1]), 0.74);
  near(ev('driftHet', [0.5, 10, 2]), 0.5 * 0.95 ** 2);
  near(ev('effectiveN', [10, 90]), 36);
  near(ev('selectNext', [0.5, [1, 1, 0]]), 2 / 3);
  near(ev('meanFitness', [0.5, [1, 1, 0]]), 0.75);
  near(ev('hetAdvantage', [0.1, 0.4]), 0.8);
  near(ev('balanceRecessive', [1e-6, 1]), 0.001);
  near(ev('balanceDominant', [1e-5, 0.5]), 2e-5);
  near(ev('variance', [[2, 4, 6]]), 4);
  near(ev('sd', [[2, 4, 6]]), 2);
  near(ev('broadH', [30, 20]), 0.6);
  near(ev('response', [0.4, 10]), 4);
  near(ev('extremeFraction', [3]), 1 / 64);
  near(ev('ldD', [0.4, 0.5, 0.6]), 0.1);
});
