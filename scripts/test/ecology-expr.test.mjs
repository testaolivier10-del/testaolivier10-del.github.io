/* EcoExpr.gradeSetup compares by size: a tiny value is graded as strictly as a large one. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';

const { Expr } = runtime();
const grade = (answer, typed, mistakes) => Expr.gradeSetup({ setup: { answer, mistakes } }, typed);

test('a tiny wrong value is wrong, and a tiny right one is right', () => {
  const key = '3 * 10^(-9) / 4'; // 7.5e-10
  assert.equal(grade(key, '3 * 10^(-9) / 4').correct, true);
  assert.equal(grade(key, '0.75 * 10^(-9)').valueOk, true);
  for (const t of ['4 * 10^(-9) / 3', '3 * 10^(-9) * 4', '3 * 10^(-8) / 4', '3 * 10^(-9) / 4.01']) assert.equal(grade(key, t).valueOk, false, t);
});

test('a tiny slip gets its own reason, not that of a slip near it', () => {
  const g = grade('2 * 10^(-8) / 5', '5 / (2 * 10^8)', [{ expr: '2 * 10^(-8) * 5', why: 'times' }, { expr: '5 / (2 * 10^8)', why: 'turned round' }]);
  assert.equal(g.correct, false); assert.deepEqual([...g.notes], ['turned round']);
});

test('ordinary and large values, and a key of zero, are graded as before', () => {
  assert.equal(grade('600000 / 240000', '600000/240000').correct, true);
  assert.equal(grade('1/3 * 6', '6 * 0.33333333').valueOk, true);
  assert.equal(grade('1/3 * 6', '6 * 0.333').valueOk, false);
  assert.equal(grade('5 * 10^9 / 2', '5 * 10^9 / 2').correct, true);
  assert.equal(grade('0.3 - 0.1 - 0.2', '0.3 - 0.2 - 0.1').valueOk, true);
  assert.equal(grade('4 - 4', '5 - 5').valueOk, true);
  assert.equal(grade('4 - 4', '5 - 4.999').valueOk, false);
});
