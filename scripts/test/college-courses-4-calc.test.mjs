// The calculators of docs/college-courses-4.md: known answers, and typed expressions in any equivalent form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cas, Calc as C, isProblem } from '../lib/collegecalculus-mathlib.mjs';
import { Calc as N, Grade } from '../lib/nutrition-mathlib.mjs';
import { Calc as S } from '../lib/sociology-mathlib.mjs';
const near = (Q, fn, args, want, tol = 1e-6) => { const got = Q.evaluate({ fn, args }); assert.ok(Math.abs(got - want) <= tol, `${fn}: ${got}, want ${want}`); };
test('calculus recipes', () => {
  near(C, 'derivAt', ['x^2*sin(x)', 1.3], 2.6 * Math.sin(1.3) + 1.69 * Math.cos(1.3)); near(C, 'secondAt', ['e^(2x)', 0.5], 4 * Math.E);
  near(C, 'integral', ['1/x', 1, 3], Math.log(3)); near(C, 'avgValue', ['x^2', 0, 3], 3); near(C, 'simpson', ['x^3', 0, 2, 4], 4);
  near(C, 'leftSum', ['x^2', 0, 2, 4], 1.75); near(C, 'trapSum', ['x^2', 0, 2, 4], 2.75); near(C, 'newton', ['x^2-2', 1, 4], Math.SQRT2);
  near(C, 'euler', ['x+y', 0, 1, 0.5, 2], 2.5); near(C, 'partialSum', ['1/2^n', 0, 3], 1.875); near(C, 'arcLength', ['1.5*x^(1/2)', 0, 4], 8 / 27 * (10 ** 1.5 - 1), 1e-5);
});
test('typed expressions', () => {
  const ok = (E, t) => Cas.grade({ expr: E }, t).correct;
  assert.ok(ok({ answer: '2x*cos(x^2)' }, 'cos(x^2)*2*x')); assert.ok(!ok({ answer: '2x*cos(x^2)' }, 'cos(x^2)')); assert.ok(ok({ answer: '2*sin(x)*cos(x)' }, 'sin(2x)'));
  assert.ok(ok({ answer: '(e^x-e^-x)/2' }, 'sinh x')); assert.ok(ok({ answer: 'ln(x+sqrt(x^2+1))' }, 'sinh^-1(x)')); assert.ok(ok({ answer: 'sin(h)', vars: ['h'] }, 'sinh'));
  assert.ok(ok({ answer: 'x^2/2', mode: 'constant' }, '0.5x^2 + C')); assert.ok(!ok({ answer: 'x^2/2', mode: 'constant' }, '0.5x^2')); assert.ok(isProblem({ type: 'expr' }));
});
test('typed expressions: ask instead of marking wrong', () => {
  const g = (a, t) => Cas.grade({ expr: { answer: a } }, t);
  for (const [a, t] of [['32/3', '10 2/3'], ['sqrt(x)*e^x', '√x e^x']]) assert.equal(g(a, t).valid, false, t);
  for (const [a, t] of [['sin(sqrt(x))', 'sin √x'], ['x^(1/3)', '∛x'], ['1/8', '0.125'], ['sin(x)/2', 'sin x/2']]) assert.ok(g(a, t).correct, t);
  for (const [a, t] of [['pi', '3.14159'], ['pi/12', '0.2618']]) assert.equal(g(a, t).correct, false, t);
});
test('nutrition and social data recipes', () => {
  near(N, 'kcal', [50, 10, 8, 0], 312); near(N, 'nitrogenBalance', [75, 8], 0); near(N, 'gramsFor', [50, 2000, 4], 250);
  near(S, 'spread', [[2, 4, 6]], 2); near(S, 'dependencyRatio', [30, 20, 100], 50); near(S, 'median', [[1, 9, 4, 2]], 3);
  assert.ok(Grade.numeric({ answer: 0.16 }, '16%').correct); assert.ok(Grade.numeric({ answer: 312, unit: 'kcal' }, { value: '312', unit: 'kilocalories' }).correct);
});
