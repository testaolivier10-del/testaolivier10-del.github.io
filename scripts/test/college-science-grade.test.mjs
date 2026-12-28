/* Units and setups of General Chemistry and College Physics (docs/college-science-courses.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Grade as Phys, Expr as PE, Calc as P } from '../lib/collegephysics-mathlib.mjs';
import { Grade as Chem, Expr as CE, Calc as C } from '../lib/generalchemistry-mathlib.mjs';
const near = (a, b, r = 0.003) => assert.ok(Math.abs(a - b) <= Math.abs(b) * r, `${a} is not ${b}`);
test('spelled out units match their symbols, and case still matters', () => {
  for (const [a, b] of [['meters', 'm'], ['12 m per second'.slice(3), 'm/s'], ['meters per second', 'm/s'], ['m/s^2', 'm/s²'], ['newtons', 'N'], ['amps', 'A'], ['A', 'A'], ['ohms', 'Ω'], ['degrees', '°'], ['cm', 'cm']])
    assert.ok(Phys.unitIs(a, [b]), `${a} should be ${b}`);
  assert.ok(!Phys.unitIs('mm', ['m'])); assert.ok(!Phys.unitIs('s', ['A'])); assert.ok(!Phys.unitIs('J', ['']));
  for (const [a, b] of [['grams per mole', 'g/mol'], ['liters', 'L'], ['degrees C', '°C'], ['kJ/mol', 'kJ/mol'], ['moles', 'mol']]) assert.ok(Chem.unitIs(a, [b]), `${a} should be ${b}`);
  assert.ok(!Chem.unitIs('m', ['M'])); assert.ok(!Chem.unitIs('mM', ['M']));
});
test('a tiny key does not accept a wrong setup', () => {
  const item = { setup: { answer: '6.626e-34 * 2.998e8 / 500e-9' } };
  assert.ok(CE.gradeSetup(item, '2.998e8 * 6.626e-34 / 500e-9').correct);
  assert.ok(!CE.gradeSetup(item, '6.626e-34 * 500e-9 / 2.998e8').correct);
});
test('trig is in degrees', () => near(PE.evaluate('10 * sin(30)', {}, []).value, 5, 1e-9));
test('known values', () => {
  near(C.molarMass('CuSO4.5H2O'), 249.68); near(C.line(3, 2), 656.3); near(C.weakTitration(0.1, 50, 0.1, 50, 1.8e-5), 8.72);
  near(C.gasV(1, 273.15, 1), 22.41); near(C.binding(2, 4, 4.002602), 28.3);
  near(P.snell(1, 30, 1.33), 22.08); near(P.image(10, 30), 15); near(P.photonEV(500), 2.48); near(P.orbitT(5.972e24, 6.778e6) / 60, 92.6);
});
