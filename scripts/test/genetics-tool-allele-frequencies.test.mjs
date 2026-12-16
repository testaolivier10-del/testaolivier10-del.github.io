/* Allele Frequencies: its model (genetics/assets/tools/math/allele-frequencies.js) against GenCalc, the numbers of the
   Chapter 12 notes, separate copy counting and simulation, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, mate, pool, seedOf } from '../lib/genetics-tool-checks/allele-frequencies.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, Calc, model: X } = runtime('allele-frequencies');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'allele-frequencies.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-9, m) => assert.ok(Math.abs(a - b) <= t, m || `${a}, want ${b}`);

test('the numbers of the notes', () => {
  near(X.freq([148, 164, 88]), 0.575);
  near(1 - X.select(0.5, [1, 1, 0.2]), 0.375); near(1 - X.select(0.95, [1, 1, 0.2]), 0.0481, 5e-5);
  near(X.migrate(0.05, 0.1, 0.8), 0.125); near(X.migrate(0.125, 0.1, 0.8), 0.1925);
  near(X.balance([0.88, 1, 0.2]), 0.87, 0.001);
});

test('selection, migration and Hardy-Weinberg agree with GenCalc and with counting copies', () => {
  for (let p = 0; p <= 1.0001; p += 0.05) {
    p = Math.min(1, +p.toFixed(2)); X.hw(p).forEach((v, i) => near(v, mate(p)[i]));
    for (const who of ['white', 'both', 'ends']) for (const w of [0.8, 0.5, 0]) {
      const f = arr(X.fitness(who, w)); if (X.mean(p, f) === 0) continue;
      near(X.select(p, f), pool(mate(p).map((v, i) => v * f[i]))); near(X.select(p, f), Calc.evaluate({ fn: 'selectNext', args: [p, f] }));
    }
    for (const m of [0.01, 0.05, 0.2]) near(X.migrate(p, m, 0.1), Calc.evaluate({ fn: 'migrate', args: [p, 0.1, m] }));
  }
  // black and white caught: every start ends at the balance, 2/3
  for (const w of [0.8, 0.5, 0]) for (const s of [0.1, 0.5, 0.9]) { let p = s; for (let i = 0; i < 2000; i++) p = X.select(p, X.fitness('ends', w)); near(p, 2 / 3, 1e-6); near(X.balance(X.fitness('ends', w)), 2 / 3); }
});

test('whole birds add up and stay within one of the expected count', () => {
  for (const n of [10, 40, 100, 160]) for (let k = 0; k <= 100; k++) { const c = arr(X.flock(k / 100, n)), e = X.hw(k / 100); assert.equal(c.reduce((a, b) => a + b), n); c.forEach((v, i) => assert.ok(Math.abs(v - e[i] * n) <= 1 + 1e-9)); if (Number.isInteger(+(n * k / 50).toFixed(6))) assert.ok(Math.abs(X.freq(c) - k / 100) < 1e-9, `${n} birds at ${k / 100}`); }
});

test('drift: no direction, the right spread, heterozygosity lost at 1/(2N), fixation at the starting frequency', () => {
  const r = M.rng(5), N = 10, reps = 20000; let s = 0, s2 = 0, het = 0, none = 0;
  const birds = []; X.flock(0.5, N).forEach((c, i) => { for (let k = 0; k < c; k++) birds.push(2 - i); }); const p0 = birds.reduce((a, b) => a + b) / (2 * N);
  for (let i = 0; i < reps; i++) { const o = X.chicks(r, birds), p = o.birds.reduce((a, b) => a + b) / (2 * N); s += p; s2 += p * p; het += 2 * p * (1 - p); none += o.kids.filter(k => !k).length; }
  const m = s / reps; near(m, p0, 0.003); near(s2 / reps - m * m, p0 * (1 - p0) / (2 * N), 0.0006); near(het / reps, 2 * p0 * (1 - p0) * (1 - 1 / (2 * N)), 0.002);
  near(none / reps / N, (1 - 1 / N) ** (2 * N), 0.005); // two parents drawn for each of N chicks
  let B = 0; for (let i = 0; i < 1500; i++) { const l = X.path(r, 0.3, 10, 250), e = l[250]; if (e > 0.5) B++; } near(B / 1500, X.freq(X.flock(0.3, 10)), 0.045);
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of ['count', 'expected', 'carrier', 'select', 'migrate']) { const q = arr(X.generate(M.rng(seedOf(3)), t)), errs = []; q.key[0] += 0.5; recheck(q, 'planted', errs); assert.ok(errs.length, t); }
  const q = arr(X.generate(M.rng(seedOf(3)), 'name')), errs = []; q.kind = q.kind === 'drift' ? 'none' : 'drift'; recheck(q, 'planted', errs); assert.ok(errs.length);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /count/.test(e)));
});

test('wrong answers name the slip; every push comes up', () => {
  const q = X.generate(M.rng(seedOf(2)), 'select');
  assert.match(X.grade(q, [1 - q.key[0]]).why[0], /frequency of <i>B/);
  const c = X.generate(M.rng(seedOf(2)), 'carrier'); assert.match(X.grade(c, [c.q0]).why[0], /That is q/);
  assert.equal(new Set(Array.from({ length: 80 }, (_, i) => X.generate(M.rng(seedOf(i)), 'name').kind)).size, 4);
});

test('the page script parses, and the tool is registered as Premium on its topic', () => {
  const js = readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'allele-frequencies.js'), 'utf8');
  assert.doesNotThrow(() => new Function(js));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'allele-frequencies');
  assert.equal(t.topic, data.topic); assert.ok(t.premium === 'tools' && t.kit2 && t.studio);
});
