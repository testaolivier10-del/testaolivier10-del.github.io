/* Chi-Square Lab: its model (genetics/assets/tools/math/chi-square-lab.js) against separate code, the trough against
   the curve, the sampling against simulation, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, tail, seedOf } from '../lib/genetics-tool-checks/chi-square-lab.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, model: X } = runtime('chi-square-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'chi-square-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x));

test('chi-square, p and the critical values: scipy 1.18 values and the numbers of the notes', () => {
  // scipy.stats.chi2.sf
  for (const [x, df, p] of [[0.47, 3, 0.9254311], [1.2, 1, 0.2733217], [3.841458820694124, 1, 0.05], [7.814727903251179, 3, 0.05], [12, 1, 0.00053201], [9.84, 3, 0.0199763], [5, 2, 0.0820850]]) {
    assert.ok(Math.abs(X.p(x, df) - p) < 1e-6, `p(${x}, ${df}) = ${X.p(x, df)}`);
    assert.ok(Math.abs(tail(x, df) - p) < 1e-6);
  }
  assert.deepEqual([1, 2, 3, 4].map(d => X.crit(d)), [3.841, 5.991, 7.815, 9.488]);
  assert.equal(X.chi([315, 108, 101, 32], [9, 3, 3, 1]).toFixed(3), '0.470');
  assert.equal(X.chi([60, 40], [3, 1]), 12);
  assert.equal(X.chi([6, 4], [3, 1]).toFixed(1), '1.2');
  assert.equal(X.chi([110, 14, 12, 24], [9, 3, 3, 1]).toFixed(1), '43.4');
});

test('the trough: a wall at the critical value, trays that add to 1 and agree with the curve', () => {
  for (const df of [1, 3]) {
    assert.ok(Math.abs(X.width(df) * X.CUT[df] - X.crit(df)) < 1e-12);
    const sh = Array.from({ length: X.TRAYS + 1 }, (_, i) => X.share(i, df));
    assert.ok(Math.abs(sh.reduce((a, b) => a + b) - 1) < 1e-9);
    assert.ok(Math.abs(sh.slice(X.CUT[df]).reduce((a, b) => a + b) - 0.05) < 1e-4);
    // the area under the drawn curve over a tray is its share (trays 1 to 11; the curve of df 1 is endless at 0)
    for (let i = 1; i < X.TRAYS; i++) { let s = 0; const w = X.width(df), n = 2000; for (let k = 0; k < n; k++) s += X.density((i + (k + 0.5) / n) * w, df) * w / n; assert.ok(Math.abs(s - sh[i]) < 1e-5, `df ${df} tray ${i}`); }
    assert.equal(X.tray(X.crit(df) + 0.001, df), X.CUT[df]); assert.equal(X.tray(999, df), X.TRAYS);
  }
});

test('the plants: true hypotheses are rejected about 5 times in 100, false ones more often with more kernels', () => {
  // shares past the critical value from 200,000 draws each in numpy
  const want = { two: { hyp: [0.052, 0.055, 0.045], alt: [0.416, 0.679, 0.908] }, four: { hyp: [0.05, 0.049, 0.051], alt: [0.227, 0.394, 0.692] } };
  for (const id of ['two', 'four']) for (const w of ['hyp', 'alt']) [80, 160, 320].forEach((N, j) => {
    const S = X.SETS[id], r = M.rng(N + (w === 'alt' ? 7 : 1)); let past = 0; const n = 6000;
    for (let i = 0; i < n; i++) if (X.chi(X.tally(X.draw(r, N, S[w]), S.kinds.length), S.hyp) > X.crit(S.kinds.length - 1)) past++;
    assert.ok(Math.abs(past / n - want[id][w][j]) < 0.025, `${id} ${w} ${N}: ${past / n}`);
  });
  // 19 : 5 : 5 : 3 keeps 3 : 1 for each gene on its own
  const a = arr(X.SETS.four.alt); assert.equal((a[0] + a[1]) / (a[2] + a[3]), 3); assert.equal((a[0] + a[2]) / (a[1] + a[3]), 3);
});

test('the shipped data passes: 300 problems of every type and 300 whole tests, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const q = arr(X.generate(M.rng(seedOf(3)), 'expected')), errs = []; q.key[0] += 1; recheck(q, 'planted', errs); assert.ok(errs.length);
  const d = arr(X.generate(M.rng(seedOf(4)), 'decision')), e2 = []; d.options.forEach(o => { o.ok = o.id === 'accept'; }); recheck(d, 'planted', e2); assert.ok(e2.length);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /expected/.test(e)));
});

test('both decisions and every setup come up, and wrong answers name the slip', () => {
  const l = Array.from({ length: 300 }, (_, i) => X.generate(M.rng(seedOf(i + 1)), 'decision')), rej = l.filter(q => q.reject).length;
  assert.ok(rej > 100 && rej < 200, String(rej)); assert.equal(new Set(l.map(q => q.set)).size, 4);
  const q = { type: 'terms', key: [25 / 120, 25 / 40], obs: [115, 45], exp: [120, 40], hyp: [3, 1], N: 160, cells: ['purple', 'yellow'] };
  assert.match(X.grade(q, [25 / 115, 25 / 45]).why[0], /expected count goes on the bottom/);
  assert.match(X.grade(q, [25, 25]).why[0], /Divide it by the expected count/);
  assert.ok(X.grade(q, [0.21, 0.63]).ok);
  const x = { type: 'expected', key: [120, 40], obs: [115, 45], hyp: [3, 1], N: 160, cells: ['purple', 'yellow'] };
  assert.match(X.grade(x, [75, 25]).why[0], /percent/);
});

test('the page script parses, and the tool is registered free on its topic', () => {
  const js = readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'chi-square-lab.js'), 'utf8');
  assert.doesNotThrow(() => new Function(js));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'chi-square-lab');
  assert.equal(t.topic, data.topic); assert.ok(!t.premium && t.kit2 && t.studio);
});

test('a printed p never reads 0.05 on both sides of the critical value', () => {
  for (const [v, t] of [[0.0528, '0.053'], [0.0496, '0.0496'], [0.0504, '0.0504'], [0.0448, '0.04'], [0.056, '0.06'], [0.0004, '< 0.001'], [1, '1.00']]) assert.equal(X.pText(v), t);
  for (const id of ['two', 'four']) for (let i = 0; i < 3000; i++) {
    const S = X.SETS[id], x = X.chi(X.tally(X.draw(M.rng(i + 1), [80, 160, 320][i % 3], i % 2 ? S.alt : S.hyp), S.kinds.length), S.hyp), df = S.kinds.length - 1, shown = X.pText(X.p(x, df));
    if (shown !== '< 0.001') assert.equal(+shown < 0.05, x > X.crit(df), `${x} prints p ${shown}`);
  }
});
