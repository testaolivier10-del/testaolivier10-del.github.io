/* Reaction Rate Lab: its model against a gas of random hits, the worked problems in the notes, measured rate constants, and its
   validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, ratio, ball, seedOf } from '../lib/generalchemistry-tool-checks/reaction-rate-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('reaction-rate-lab'), arr = x => JSON.parse(JSON.stringify(x));
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'reaction-rate-lab.json'));

test('the share over the barrier is what two random motions give', () => { // the energy along the line of the hit is that of two squared velocity parts
  const r = M.rng(3); for (const [Ea, T] of [[5, 300], [2.16, 250], [8, 400]]) { let n = 0; const N = 200000; for (let i = 0; i < N; i++) { const a = M.normal(r), b = M.normal(r); if ((a * a + b * b) / 2 * 0.00831446 * T >= Ea) n++; } assert.ok(Math.abs(n / N - X.share(Ea, T)) < 0.004, `${Ea} ${T}: ${n / N} ${X.share(Ea, T)}`); }
});
test('the hits that roll in the picture have the right spread', () => { for (const T of [200, 300, 400]) { let s = 0, over = 0; for (let k = 1; k <= 50000; k++) { const e = X.energy((k * 0.6180339887498949 + 0.37) % 1, T); s += e; if (e >= 4) over++; } assert.ok(Math.abs(s / 50000 - X.R * T) < 0.01); assert.ok(Math.abs(over / 50000 - X.share(4, T)) < 0.001); } });
test('ozone: the evaluated rate constants at 298 K, and the barriers', () => {
  const k = p => Math.exp(X.lnk(p, 298)) * 1000 / 6.022e23; assert.ok(Math.abs(k('none') / 8.0e-15 - 1) < 0.02, String(k('none'))); assert.ok(Math.abs(k('cl') / 1.2e-11 - 1) < 0.03, String(k('cl'))); assert.equal(X.p3(X.ea('none')), '17.1'); assert.equal(X.p3(X.ea('cl')), '2.16');
  assert.equal(X.over(X.ea('none'), 300), 10); for (const p of ['none', 'cl']) { const s = (X.lnk(p, 400) - X.lnk(p, 200)) / (1 / 400 - 1 / 200) * -8.314 / 1000; assert.ok(Math.abs(s - X.ea(p)) < 1e-9); }
});
test('CO + NO2: the energy change follows from enthalpies of formation, and only one side works', () => { assert.ok(Math.abs(-393.5 + 91.3 + 110.5 - 33.2 - X.HIT.dH) < 2); for (let E = 10; E <= 250; E += 10) for (const s of ['co', 'oo', 'cn']) assert.equal(X.hit({ E, side: s }), s !== 'co' ? 'side' : ball(0, 134, E) ? 'yes' : 'low'); });
test('the worked problems in the notes come out the same', () => {
  const Ea = 0.008314 * Math.log(0.0550 / 0.0120) / (1 / 293.15 - 1 / 313.15); assert.equal(Ea.toFixed(1), '58.1'); assert.equal((0.0120 * ratio(58.1, 293.15, 278.15)).toFixed(5), '0.00332'); assert.ok(Math.abs(ratio(50, 298.15, 308.15) - 1.9) < 0.1); assert.ok(Math.abs(ratio(100, 298.15, 308.15) - 3.7) < 0.1);
  assert.ok(Math.abs(X.share(78, 310) / X.share(105, 310) / 3.54e4 - 1) < 0.01);
});
test('the words under the picture are never broken', () => { for (const s of ['co', 'oo', 'cn']) for (let E = 10; E <= 250; E += 10) for (const o of [null, 'yes']) assert.doesNotMatch(X.chainHit({ E, side: s }, o).map(c => c.t).join(' '), /undefined|NaN/); for (const p of ['none', 'cl']) for (let T = 200; T <= 400; T += 10) for (const c of [X.chainMany({ T, path: p }), X.chainPlot({ T, path: p }, 1), X.chainPlot({ T, path: p }, 4)]) assert.doesNotMatch(c.map(q => q.t).join(' '), /undefined|NaN|Infinity/); });
test('numbers are read however they are written', () => { for (const [s, v] of [['58.1 kJ/mol', 58.1], ['58,1', 58.1], ['1,250', 1250], ['3.54 x 10^4', 35400], ['3.54e4', 35400], ['−40', -40], ['about 2.5', 2.5]]) assert.equal(X.num(s).v, v, s); assert.equal(X.num('abc'), null); });
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES.map(q => q.value)) { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else p.cell.answer = p.cell.answer * 1.2 + 5; recheck(p, 'planted', e); assert.ok(e.length, t); }
});
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = t => new Set(some(t, 2000).map(p => p.text + JSON.stringify(p.g || '') + (p.answer || p.cell.answer))).size;
  for (const [t, least] of [['hit', 1800], ['hill', 1500], ['change', 1500], ['factor', 1900], ['ea', 1950], ['lines', 1900]]) assert.ok(size(t) >= least, `${t} ${size(t)}`);
  const h = some('hit', 400); for (const k of ['yes', 'low', 'side']) assert.ok(h.filter(p => p.answer === k).length > 50, k); assert.ok(h.filter(p => p.answer === 'yes' && p.g.E < (p.g.cat ?? p.g.top)).length > 40, 'the number at the top is a trap'); assert.equal(new Set(some('lines', 200).map(p => p.ask)).size, 6);
});
test('the page script parses, and the tool is registered as Premium', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'reaction-rate-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'reaction-rate-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
