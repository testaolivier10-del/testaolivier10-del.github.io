/* The recipes Microbiology and Cell and Molecular Biology add to BchCalc's (docs/college-bio-courses.md), by hand-worked values. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Calc as M } from '../lib/microbiology-mathlib.mjs';
import { Calc as C } from '../lib/cellbiology-mathlib.mjs';

const near = (a, b, d = 0.005) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
test('microbes', () => {
  near(M.magnify(10, 100), 1000, 0); near(M.generations(1e3, 8e3), 3, 1e-9); near(M.generationTime(60, 1e3, 8e3), 20, 1e-9);
  near(M.grow(100, 60, 20), 800, 1e-6); near(M.cfu(150, 1e-5, 0.1), 1.5e8, 1); near(M.dValue(6, 1e6, 1e3), 2, 1e-9);
  near(M.survivors(1e6, 6, 2), 1e3, 1e-6); near(M.herd(5), 0.8, 1e-9); near(M.rate(12, 4000, 1000), 3, 1e-9);
});
test('cells', () => {
  near(C.pcr(10, 3), 80, 1e-9); near(C.ddCt(20, 15, 23, 15), 8, 1e-9); near(C.frap(100, 20, 60), 0.5, 1e-9);
  near(C.equilibriumMv(1, 5, 140), -89.05, 0.1); near(C.equilibriumMv(2, 10, 10), 0, 1e-9); near(C.surfaceToVolume(3), 1, 1e-9);
});
