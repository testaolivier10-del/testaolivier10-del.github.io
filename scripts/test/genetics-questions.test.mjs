/* GenQuestions (genetics/assets/gen-questions.js): numeric items with a probability typed any way, setup items with
   a value step (setup.then) and an answer typed in place of the setup, "specific" items slot by slot, select-all
   partial credit, order, and sets kept together in authored order. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBrowser } from './harness.mjs';

const B = createBrowser();
for (const f of ['gen-expr.js', 'gen-math.js', 'gen-calc.js', 'gen-grade.js']) B.load(`genetics/assets/${f}`);
const Q = B.load('genetics/assets/gen-questions.js').GenQuestions;

test('numeric: a probability as a fraction, a decimal or a percent', () => {
  const q = { type: 'numeric', numeric: { answer: 0.125 } };
  for (const v of ['1/8', '0.125', '.125', '12.5%', '2/16']) assert.equal(Q.grade(q, v).correct, true, v);
  assert.equal(Q.grade(q, '1/4').correct, false);
  assert.equal(Q.grade(q, 'two').valid, false);
  assert.equal(Q.formatKey({ answer: 0.125 }), '1/8 (0.125)');
});

test('setup with a value step: both steps graded, the record right only when both are', () => {
  const q = { type: 'setup', setup: { answer: '3/4 * 1/4', then: { answer: 3 / 16 } } };
  assert.equal(Q.grade(q, { expr: '3/4 * 1/4', value: '3/16' }).correct, true);
  assert.equal(Q.grade(q, { expr: '3/4 * 1/4', value: '0.19' }).correct, true);
  const half = Q.grade(q, { expr: '3/4 * 1/4', value: '1/16' });
  assert.equal(half.correct, false); assert.equal(half.score, 0.5);
  assert.equal(Q.grade(q, { expr: '3/4 + 1/4', value: '3/16' }).correct, false);
  assert.equal(Q.grade(q, { expr: '3/4 * 1/4', value: '' }).valid, false);
});

test('setup: only the answer typed in both boxes is not graded', () => {
  const q = { type: 'setup', setup: { answer: '3/4 * 1/4', then: { answer: 3 / 16 } } };
  const r = Q.grade(q, { expr: '3/16', value: '3/16' });
  assert.equal(r.valid, false); assert.equal(r.correct, false); assert.match(r.error, /Type the setup/);
  assert.equal(Q.grade({ type: 'setup', setup: { answer: '3/4 * 1/4' } }, '3/16').valid, false, 'a setup alone, the same');
});

test('"specific": graded slot by slot, partial credit', () => {
  const q = { type: 'specific', specific: { slots: { cause: { options: ['a', 'b'], correct: 0 }, effect: { options: ['c', 'd'], correct: 1 } } } };
  assert.equal(Q.grade(q, { cause: 0, effect: 1 }).correct, true);
  const r = Q.grade(q, { cause: 0, effect: 0 });
  assert.equal(r.score, 0.5); assert.deepEqual({ ...r.slots }, { cause: true, effect: false });
});

test('single, multi and order', () => {
  assert.equal(Q.grade({ type: 'single', options: ['a', 'b', 'c', 'd'], correct: 2 }, 2).correct, true);
  assert.equal(Q.grade({ type: 'single', options: ['a', 'b', 'c', 'd'], correct: 2 }, 1).correct, false);
  const m = Q.grade({ type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] }, [0, 1]);
  assert.equal(m.correct, false); assert.equal(m.score, 0.5);
  assert.equal(Q.grade({ type: 'order', options: ['a', 'b', 'c'] }, [0, 1, 2]).correct, true);
  for (let i = 0; i < 20; i++) { const s = Q.orderStart(4); assert.ok(!s.every((v, k) => v === k), 'never starts solved'); }
});

test('sets: consecutive items sharing a stimulus, authored order kept; the kind is labeled', () => {
  const g = Q.group([{ id: 1, stimulus: 's' }, { id: 2, stimulus: 's' }, { id: 3 }, { id: 4, stimulus: 't' }]);
  assert.deepEqual(JSON.parse(JSON.stringify(g.map(x => [x.stimulus, x.items.map(i => i.id)]))), [['s', [1, 2]], [null, [3]], ['t', [4]]]);
  for (const [kind, re] of [['quantitative', /Data/], ['pedigree', /Pedigree|Family/i], ['text', /The case|Passage/]]) assert.match(Q.stimulusPanel('s', { kind, title: 'T', html: '<p>x</p>' }), re, kind);
});

test('an authored slip keeps its genotype markup; anything else stays text', () => {
  assert.equal(Q.rich('That is <i>X<sup>A</sup>X<sup>a</sup></i>, not F<sub>2</sub>.'), 'That is <i>X<sup>A</sup>X<sup>a</sup></i>, not F<sub>2</sub>.');
  assert.equal(Q.rich('3 < 4 <img src=x onerror=alert(1)> <i onclick="x">'), '3 &lt; 4 &lt;img src=x onerror=alert(1)&gt; &lt;i onclick=&quot;x&quot;&gt;');
  assert.equal(Q.rich('A &times; a'), 'A &times; a');
});
