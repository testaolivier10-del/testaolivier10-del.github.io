/* GenExpr (genetics/assets/gen-expr.js): the setup parser. Friendly input (×, ÷, C(5, 2), 5!, 25%, count nouns),
   clear errors and no eval, gradeSetup by value, authored slips, and an answer typed in place of the setup: never
   graded, the student is asked for the work. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBrowser } from './harness.mjs';

const B = createBrowser();
B.load('genetics/assets/gen-expr.js');
const X = B.window.GenExpr;
const val = s => { const r = X.evaluate(s); assert.ok(r.ok, `${s}: ${r.error}`); return r.value; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('friendly input: the forms students type all read the same', () => {
  for (const s of ['3/4 * 1/2', '3/4 × 1/2', '3/4 x 1/2', '(3/4)(1/2)', '(3 ÷ 4) * (1 ÷ 2)', '75% * 50%', '0.75 * .5']) near(val(s), 0.375);
  near(val('C(5, 2) * (1/4)^2 * (3/4)^3'), 270 / 1024);
  near(val('5C2 * (1/4)^2 * (3/4)^3'), 270 / 1024);
  near(val('5!/(2! * 3!)'), 10);
  near(val('1 - (3/4)^3'), 37 / 64);
  near(val('1,600 * 9/16'), 900);
});

test('clear errors, and no eval anywhere', () => {
  const r = X.evaluate('(1 + 2');
  assert.equal(r.ok, false); assert.match(r.error, /bracket is not closed/);
  assert.equal(X.evaluate('').ok, false);
  assert.equal(X.evaluate('3 kWh').ok, false, 'no environmental units');
  assert.doesNotMatch(readFileSync('genetics/assets/gen-expr.js', 'utf8'), /\beval\(|new Function/);
});

test('count nouns ride with their number and change nothing', () => {
  near(val('1200 plants * 9/16'), 675);
  near(val('80 offspring * 1/4'), 20);
});

test('TeX for the preview and the key', () => {
  assert.match(X.evaluate('3/4 * 1/2').tex, /\\frac\{3\}\{4\} \\(times|cdot) \\frac\{1\}\{2\}/);
});

const S = { type: 'setup', setup: { answer: '3/4 * 1/4', mistakes: [{ expr: '3/4 + 1/4', why: 'Both must happen, so multiply.' }] } };
const g = (t, item = S) => X.gradeSetup(item, t);

test('gradeSetup: any setup with the right value passes; an authored slip gets its own words', () => {
  for (const t of ['3/4 * 1/4', '1/4 * 3/4', '(3/4)(1/4)', '0.75 * 0.25', '(1/2 + 1/4) * 1/4']) assert.equal(g(t).correct, true, t);
  const w = g('3/4 + 1/4');
  assert.equal(w.valid, true); assert.equal(w.correct, false); assert.deepEqual([...w.notes], ['Both must happen, so multiply.']);
  assert.equal(g('1/4 * 1/4').correct, false);
});

test('an answer typed in place of the setup is not graded: the question stays open and asks for the work', () => {
  for (const t of ['3/16', '0.1875', '18.75%', '(3/16)', '.19', '7', '3 / 16 ']) {
    const r = g(t);
    assert.equal(r.valid, false, `${t} is not graded, right or wrong`); assert.equal(r.correct, false); assert.equal(r.bare, true);
    assert.match(r.error, /setup/); assert.match(r.notes[0], /3\/4 \* 1\/2/);
  }
  assert.equal(g('40 plants', { setup: { answer: '160 * 1/4' } }).valid, false, 'a count with its noun is still an answer');
  assert.equal(g('10', { setup: { answer: 'C(5, 2)' } }).valid, false);
  assert.equal(g('-2', { setup: { answer: '3 - 5' } }).valid, false);
});

test('a key that is one value itself is accepted as one value', () => {
  assert.equal(g('1/4', { setup: { answer: '1/4' } }).correct, true);
  assert.equal(g('0.25', { setup: { answer: '1/4' } }).correct, true);
  assert.equal(g('8', { setup: { answer: '8' } }).correct, true);
});

test('gradeSetup: values that must or must not appear', () => {
  const M = { setup: { answer: '556 * 9/16', mustUse: ['556'], mustNotUse: ['315'] } };
  assert.equal(g('556 * 9/16', M).correct, true);
  assert.match(g('278 * 9/8', M).notes[0], /Show 556 in the setup/);
});
