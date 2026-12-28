/* Line Spectra Lab: its model against the Rydberg formula and measured lines, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalchemistry-tool-checks/_shared.mjs';
import { check, recheck, rydberg, joules, seedOf } from '../lib/generalchemistry-tool-checks/line-spectra-lab.mjs';
import { ROOT, loadMap } from '../lib/generalchemistry-build.mjs';

const { M, model: X } = runtime('line-spectra-lab'), arr = x => JSON.parse(JSON.stringify(x));
const read = (...p) => readFileSync(join(ROOT, 'generalchemistry', ...p), 'utf8'), data = JSON.parse(read('data', 'tools', 'line-spectra-lab.json'));

test('all 15 jumps agree with the Rydberg formula, and the notes with the tool', () => {
  assert.equal(X.JUMPS.length, 15); for (const Z of [1, 2, 3, 4]) for (const [i, f] of X.JUMPS) { assert.ok(Math.abs(X.nm(i, f, Z) / rydberg(i, f, Z) - 1) < 0.003); assert.ok(Math.abs(X.gap(i, f, Z) / joules(i, f, Z) - 1) < 0.003); }
  assert.deepEqual([[3, 2], [4, 2], [5, 2], [6, 2]].map(j => X.wl(X.nm(...j))), ['656 nm', '486 nm', '434 nm', '410 nm']); assert.equal(X.pw(X.gap(3, 2), 'J'), '3.03 × 10⁻¹⁹ J'); assert.equal(X.wl(X.nm(4, 1)), '97.2 nm');
});
test('hydrogen\'s four visible lines sit where the lamp table has them', () => { const H = arr(X.lamp('H').L).map(l => l[0]).sort((a, b) => a - b), J = [[6, 2], [5, 2], [4, 2], [3, 2]].map(j => X.nm(...j)); H.forEach((w, i) => assert.ok(Math.abs(w - J[i]) < 0.6, `${w} ${J[i]}`)); assert.ok(X.JUMPS.every(j => (X.band(X.nm(...j)) === 'vis') === (j[1] === 2 && j[0] > 2)), 'only the falls to level 2 are visible'); });
test('a photon is taken in only when it fits a gap', () => {
  for (const s of [1, 2]) for (let n = s + 1; n <= 6; n++) { assert.equal(X.meet(s, X.gap(s, n)).n, n); assert.equal(X.meet(s, X.gap(s, n) * 1.004).n, 0); assert.equal(X.meet(s, X.gap(s, n) * 0.996).n, 0); }
  assert.ok(X.meet(1, 2.19e-18).out); assert.ok(!X.meet(1, 2.17e-18).out); assert.ok(X.meet(2, 5.5e-19).out);
});
test('the strip keeps the order of wavelengths and stays on the strip', () => { let last = -1; for (let w = 90; w < 8000; w *= 1.003) { const x = X.pos(w); assert.ok(x > last && x <= 1, String(w)); last = x; } });
test('numbers are read however they are written', () => { for (const [s, v] of [['656', 656], ['656,3', 656.3], ['656 nm', 656], ['3.03 x 10^-19', 3.03e-19], ['3.03 × 10⁻¹⁹ J', 3.03e-19], ['3.03e-19', 3.03e-19], ['3.03*10^(-19)', 3.03e-19], ['10^-19', 1e-19], ['1,282', 1282], ['7.31·10^14', 7.31e14]]) assert.ok(Math.abs(X.num(s).v / v - 1) < 1e-9, s); assert.equal(X.num('abc'), null); });
test('the cause lines name what happened', () => { assert.match(X.chainJump([3, 2], true).map(q => q.t).join(' '), /Down from 3 to 2.*656 nm, red/); assert.match(X.chainJump([2, 5], true).map(q => q.t).join(' '), /no light/); assert.match(X.chainIn(2, X.gap(2, 4)).map(q => q.t).join(' '), /fits the gap 2 to 4.*dark line/); assert.match(X.chainIn(2, 3.6e-19).map(q => q.t).join(' '), /straight through/); });
test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });
test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f, k = 4) => { const p = arr(X.generate(M.rng(seedOf(k)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['which', 'rank', 'atom', 'lamp']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('photon', p => { p.cell.answer *= 1.02; }); bad('level', p => { p.cell.answer += 1; }); bad('make', p => { p.want = [[p.want[0][0] === 6 ? 5 : 6, p.want[0][1] === 1 ? 2 : 1]]; });
});
test('there are many problems of every type, and every answer comes up', () => {
  const some = (t, n) => Array.from({ length: n }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), size = (t, n) => new Set(some(t, n).map(p => p.text + p.answer + (p.v || '') + (p.options || []).map(o => o.t).sort())).size, out = {};
  for (const [t, least] of [['which', 100], ['make', 150], ['rank', 1500], ['atom', 1800], ['lamp', 600], ['photon', 250], ['level', 200]]) { out[t] = size(t, 2000); assert.ok(out[t] >= least, `${t} ${out[t]}`); } console.log(out);
  assert.equal(new Set(some('atom', 200).map(p => p.ask)).size, 4); const w = some('which', 300).filter(p => p.dark).length; assert.ok(w > 50 && w < 150);
});
test('the page script parses, and the tool is registered', () => { assert.doesNotThrow(() => new Function(read('assets', 'tools', 'line-spectra-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'line-spectra-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); });
