/* BchCalc against values worked by hand or fixed by definition (docs/biochemistry-spec.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Calc, Expr } from '../lib/biochemistry-mathlib.mjs';

const near = (a, b, d = 0.005) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
test('acids and buffers', () => {
  near(Calc.ph(1e-7), 7, 1e-9);
  near(Calc.weakAcidPh(0.1, 4.76), 2.88);
  near(Calc.hh(6.86, 1, 1), 6.86, 1e-9);
  near(Calc.hh(4.76, 10, 1), 5.76, 1e-9);
  near(Calc.fractionAcid(3.76, 4.76), 10 / 11, 1e-9);
  near(Calc.addAcid(6.86, 50, 50, 4), 6.86 + Math.log10(46 / 54), 1e-9);
  near(Calc.bicarbonatePh(24, 40), 7.4);
  near(Calc.netCharge(7, [2.34], [9.6]), 0, 0.01);
  near(Calc.pI(2.34, 9.6), 5.97, 1e-9);
  assert.throws(() => Calc.addAcid(6.86, 5, 5, 8));
});
test('binding and enzymes', () => {
  near(Calc.bound(3, 1), 0.75, 1e-9);
  near(Calc.hill(26, 26, 2.8), 0.5, 1e-9);
  near(Calc.mm(100, 5, 5), 50, 1e-9);
  const c = Calc.mixed(100, 5, 5, 2, 2, null), u = Calc.mixed(100, 5, 5, 2, null, 2);
  near(c.vmaxApp, 100, 1e-9); near(c.kmApp, 10, 1e-9); near(c.v, 100 / 3, 1e-9);
  near(u.vmaxApp, 50, 1e-9); near(u.kmApp, 2.5, 1e-9);
});
test('energy', () => {
  near(Calc.dG0(1), 0, 1e-9); near(Calc.dG0(10), -5.71); near(Calc.keq(Calc.dG0(42)), 42, 1e-6);
  near(Calc.redoxDG(2, 1.14), -220, 0.1);
  near(Calc.nernst(-0.32, 2, 1, 1), -0.32, 1e-9);
  near(Calc.transportDG(10, 1), 5.71); near(Calc.transportDG(1, 1, 1, 0.1), 9.65);
});
test('typed setups read logs and laboratory units', () => {
  const v = (s, u) => Expr.evaluate(s, {}, u || []).value;
  near(v('6.1 + log(24 / (0.03 * 40))'), 7.401);
  near(v('4.76 + log(6 mmol / 2 mmol)'), 5.237);
});
