/* Growth Chart Lab: its model against the percentile columns printed in the WHO tables, the limits of NICE NG75, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, cdf, kg, seedOf } from '../lib/developmentalpsychology-tool-checks/growth-chart-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('growth-chart-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'developmentalpsychology', 'data', 'tools', 'growth-chart-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

/* the 1st, 3rd, 15th, 50th, 85th, 97th and 99th percentile as the WHO prints them (one decimal), months 0 to 12 */
const P = [1, 3, 15, 50, 85, 97, 99], WHO = {
  w: {
    b: ['2.3 2.5 2.9 3.3 3.9 4.3 4.6', '3.2 3.4 3.9 4.5 5.1 5.7 6.0', '4.1 4.4 4.9 5.6 6.3 7.0 7.4', '4.8 5.1 5.6 6.4 7.2 7.9 8.3', '5.4 5.6 6.2 7.0 7.9 8.6 9.1', '5.8 6.1 6.7 7.5 8.4 9.2 9.7', '6.1 6.4 7.1 7.9 8.9 9.7 10.2', '6.4 6.7 7.4 8.3 9.3 10.2 10.7', '6.7 7.0 7.7 8.6 9.6 10.5 11.1', '6.9 7.2 7.9 8.9 10.0 10.9 11.4', '7.1 7.5 8.2 9.2 10.3 11.2 11.8', '7.3 7.7 8.4 9.4 10.5 11.5 12.1', '7.5 7.8 8.6 9.6 10.8 11.8 12.4'],
    g: ['2.3 2.4 2.8 3.2 3.7 4.2 4.4', '3.0 3.2 3.6 4.2 4.8 5.4 5.7', '3.8 4.0 4.5 5.1 5.9 6.5 6.9', '4.4 4.6 5.1 5.8 6.7 7.4 7.8', '4.8 5.1 5.6 6.4 7.3 8.1 8.6', '5.2 5.5 6.1 6.9 7.8 8.7 9.2', '5.5 5.8 6.4 7.3 8.3 9.2 9.7', '5.8 6.1 6.7 7.6 8.7 9.6 10.2', '6.0 6.3 7.0 7.9 9.0 10.0 10.6', '6.2 6.6 7.3 8.2 9.3 10.4 11.0', '6.4 6.8 7.5 8.5 9.6 10.7 11.3', '6.6 7.0 7.7 8.7 9.9 11.0 11.7', '6.8 7.1 7.9 8.9 10.2 11.3 12.0']
  },
  l: {
    b: ['45.5 46.3 47.9 49.9 51.8 53.4 54.3', '50.2 51.1 52.7 54.7 56.7 58.4 59.3', '53.8 54.7 56.4 58.4 60.5 62.2 63.1', '56.7 57.6 59.3 61.4 63.5 65.3 66.2', '59.0 60.0 61.7 63.9 66.0 67.8 68.7', '61.0 61.9 63.7 65.9 68.1 69.9 70.8', '62.6 63.6 65.4 67.6 69.8 71.6 72.6', '64.1 65.1 66.9 69.2 71.4 73.2 74.2', '65.5 66.5 68.3 70.6 72.9 74.7 75.7', '66.8 67.7 69.6 72.0 74.3 76.2 77.2', '68.0 69.0 70.9 73.3 75.6 77.6 78.6', '69.1 70.2 72.1 74.5 77.0 78.9 80.0', '70.2 71.3 73.3 75.7 78.2 80.2 81.3'],
    g: ['44.8 45.6 47.2 49.1 51.1 52.7 53.5', '49.1 50.0 51.7 53.7 55.7 57.4 58.2', '52.3 53.2 55.0 57.1 59.2 60.9 61.8', '54.9 55.8 57.6 59.8 62.0 63.8 64.7', '57.1 58.0 59.8 62.1 64.3 66.2 67.1', '58.9 59.9 61.7 64.0 66.3 68.2 69.2', '60.5 61.5 63.4 65.7 68.1 70.0 71.0', '61.9 62.9 64.9 67.3 69.7 71.6 72.7', '63.2 64.3 66.3 68.7 71.2 73.2 74.3', '64.5 65.6 67.6 70.1 72.6 74.7 75.8', '65.7 66.8 68.9 71.5 74.0 76.1 77.2', '66.9 68.0 70.2 72.8 75.4 77.5 78.6', '68.0 69.2 71.3 74.0 76.7 78.9 80.0']
  }
};

test('the L, M and S of every month give back the percentiles the WHO prints, 364 numbers', () => {
  let n = 0; for (const m of ['w', 'l']) for (const s of ['b', 'g']) WHO[m][s].forEach((row, mo) => row.split(' ').forEach((v, i) => { near(X.value(m, s, mo, P[i]), +v, 0.0501, `${m} ${s} month ${mo} P${P[i]}`); near(kg(X, m, s, mo, P[i]), X.value(m, s, mo, P[i]), 1e-3); n++; })); assert.equal(n, 364);
});

test('percentile and value undo each other, also between months, and grow with age and place', () => {
  for (const m of ['w', 'l']) for (const s of ['b', 'g']) for (let mo = 0; mo <= 12; mo += 0.5) for (let p = 1; p <= 99; p += 7) { const v = X.value(m, s, mo, p); near(X.pct(m, s, mo, v), p, 1e-3); assert.ok(X.value(m, s, mo, p + 0.5) > v); if (mo) assert.ok(v > X.value(m, s, mo - 0.5, p)); }
  for (let z = -3; z <= 3; z += 0.25) near(X.phi(z), cdf(z), 2e-6);
});

test('an outside example: a boy of 6 months and 7.8 kg is near the 44th percentile (infantchart.com, opened 2026-12-30)', () => near(X.pct('w', 'b', 6, 7.8), 43.6, 0.6));

test('NICE NG75 1.2.1: one, two or three spaces by birth weight, or below the 2nd', () => {
  const at = (p, spaces) => 100 * X.phi(X.z(p) - spaces * 2 / 3), flat = (a, b) => [a, a, a, a, a, b].map(Number);
  for (const [birth, need] of [[5, 1], [8, 1], [9, 2], [50, 2], [91, 2], [92, 3], [97, 3]]) { assert.equal(X.need(birth), need); assert.equal(X.read(flat(birth, at(birth, need + 0.02))).look, true, `${birth}`); const less = at(birth, need - 0.05); if (less >= 2) assert.equal(X.read(flat(birth, less)).look, false, `${birth}`); }
  assert.equal(X.read([3, 2, 2, 2, 2, 1]).look, true); assert.equal(X.read([3, 3, 3, 3, 3, 3]).look, false);
});

test('each preset reads as its button says, and Ines is the case in the notes', () => {
  const k = Object.fromEntries(X.PRESETS.map(p => [p.id, X.read(p.w).kind])); assert.deepEqual(k, { small: 'steady', big: 'steady', down: 'fall', back: 'back', settle: 'settle' });
  const ines = X.PRESETS.find(p => p.id === 'down'); assert.deepEqual([...ines.w].filter((x, i) => i !== 0 && i !== 2), [70, 41, 18, 6]); assert.equal(X.read(ines.l).kind, 'steady');
  for (const p of X.PRESETS) for (let i = 1; i < 6; i++) assert.ok(X.value('w', p.sex, X.VISITS[i], p.w[i]) > X.value('w', p.sex, X.VISITS[i - 1], p.w[i - 1]) - 0.35, p.id);
});

test('one dot out of line is a reason to measure again, not a fall', () => { assert.equal(X.read([10, 9, 10, 60, 10, 9]).kind, 'odd'); assert.equal(X.read([50, 50, 5, 50, 50, 50]).look, false); assert.equal(X.read([50, 50, 50, 50, 50, 5]).look, true); });

test('the line under the picture is whole for thousands of paths, names the count, and calls no fall a diagnosis', () => {
  const r = M.rng(5); for (let i = 0; i < 6000; i++) { const n = r.int(1, 6), p = Array.from({ length: n }, () => r.int(1, 99)), did = r() < 0.5 ? { i: n - 1, from: r.int(1, 99) } : null, t = X.line({ name: 'Noor', sex: r.pick(['g', 'b']), meas: r.pick(['w', 'l']), month: X.VISITS[n - 1], p: p[n - 1], path: p, did }), plain = t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
    assert.doesNotMatch(plain, /undefined|NaN|[[\]|→]|\d\.\d/); assert.ok(plain.includes(p[n - 1] + ' of 100'), plain); assert.ok(plain.length < 215, plain); if (did && did.from !== p[n - 1]) assert.match(plain, /^You made Noor (lighter|heavier|shorter|longer) /); if (X.read(p).look) assert.match(plain, /not a diagnosis/); assert.ok(n === 1 || X.takeaway(X.read(p).kind)); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['12', 12], ['about 6,2 kg', 6.2], ['the 30th', 30], ['30th percentile', 30], ['97 of 100', 97], ['64.5 cm', 64.5], ['7 babies', 7], ['3/4', 0.75]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('low'))); });

test('every kind of problem has hundreds of different ones', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.paths, p.w, p.l])); } assert.ok(seen.size >= 700, `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
