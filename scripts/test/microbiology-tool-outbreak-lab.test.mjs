/* Outbreak Lab: the town's model (microbiology/assets/tools/math/outbreak-lab.js) against exact chances worked out here, the threshold
   against a count, the course's own numbers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, fewest } from '../lib/microbiology-tool-checks/outbreak-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('outbreak-lab'), read = (...p) => readFileSync(join(ROOT, 'microbiology', ...p), 'utf8'), arr = x => JSON.parse(JSON.stringify(x)), data = JSON.parse(read('data', 'tools', 'outbreak-lab.json'));
/* Reed-Frost final size by the textbook recursion (Bailey): for every j, sum over k <= j of C(n-k, j-k) P(k) / q^((n-j)(k+1)) = C(n, j). */
function bailey(n, p) { const q = 1 - p, C = (a, b) => { let c = 1; for (let i = 0; i < b; i++) c = c * (a - i) / (i + 1); return c; }, P = []; for (let j = 0; j <= n; j++) { let s = 0; for (let k = 0; k < j; k++) s += C(n - k, j - k) * P[k] / q ** ((n - j) * (k + 1)); P.push((C(n, j) - s) * q ** ((n - j) * (j + 1))); } return P; }

test('the exact chances of each outbreak size agree with the textbook recursion', () => {
  for (const [n, r0] of [[1, 5], [2, 30], [10, 12], [15, 20]]) { const a = arr(X.exact(n, r0, 0)), b = bailey(n, r0 / 100); a.forEach((x, j) => assert.ok(Math.abs(x - b[j]) < 1e-6, `n ${n}, size ${j}: ${x} and ${b[j]}`)); }
});

test('200 outbreaks and the town that is drawn both follow those chances', () => {
  for (const [open, r0, q] of [[100, 1.3, 0], [100, 3, 0], [40, 3, 0], [60, 5, 0.5], [100, 0.8, 0]]) {
    const e = X.exact(open, r0, q), mean = e.reduce((a, x, i) => a + x * i, 0), small = e.slice(0, 10).reduce((a, x) => a + x, 0), k = X.many(M.rng(5), 6000, open, r0, q); assert.ok(Math.abs(e.reduce((a, x) => a + x, 0) - 1) < 1e-9);
    assert.ok(Math.abs(k.avg - mean) < 1.6, `${open} ${r0}: ${k.avg}, exact ${mean}`); assert.ok(Math.abs(k.small / 6000 - small) < 0.025);
    let t = 0; const r = M.rng(8), T = 1500; for (let i = 1; i <= T; i++) { let s = X.dress(X.order(i), 100 - open, 100), c = [100]; while (c.length) { const z = X.round(r, s, c, r0, q); s = z.s; c = arr(z.fresh); } t += X.count(s).R; } assert.ok(Math.abs(t / T - mean) < 3.2, `drawn town ${t / T}, exact ${mean}`); }
});

test('each round is consistent: every new case was met, nobody protected or recovered is infected, and the first round averages R', () => {
  const r = M.rng(4); let sum = 0, met = 0; const T = 4000;
  for (let i = 1; i <= T; i++) { const s = X.dress(X.order(i), 60, 80), z = X.round(r, s, [100], 5, 0.25), f = arr(z.fresh), h = arr(z.hits); assert.equal(X.count(s).P, 48); assert.equal(new Set(f).size, f.length); for (const b of f) assert.ok(s[b] === 'S' || s[b] === 'F'); for (const x of h) if (x.x === 'prot') assert.equal(s[x.b], 'P'); assert.deepEqual(h.filter(x => x.x === 'new').map(x => x.b), f); sum += f.length; met += h.length; }
  assert.ok(Math.abs(sum / T - X.rNow(5, 52, 0.25)) < 0.08); assert.ok(Math.abs(met / T - 5) < 0.12);
});

test('raising vaccination only adds people, and the threshold agrees with a count and with the course', () => {
  const ord = X.order(9); for (const E of [100, 95, 80, 50]) { let was = null; for (let c = 0; c <= 100; c++) { const s = arr(X.dress(ord, c, E)), n = X.count(s); assert.equal(n.P + n.F, c); assert.equal(n.P, X.prot(c, E)); if (was) s.forEach((x, i) => assert.ok(was[i] === x || was[i] === 'S')); was = s; } }
  for (const r0 of [0.5, 1, 1.3, 2, 2.8, 5, 8, 15, 18]) for (const E of [100, 95, 80, 50]) for (const q of [0, 0.25, 0.5, 0.75]) assert.equal(X.need(r0, E, q), fewest(r0, E, q));
  assert.equal(M.round(X.threshold(8) / 0.96 * 100, 0), 91); assert.match(read('data', 'notes', 'vaccines.html'), /91\\%/); assert.equal(X.threshold(2), 0.5); assert.equal(X.threshold(10), 0.9); assert.equal(X.rNow(5, 40, 0), 2); // the notes' worked problems
  const d = arr(X.DIS); assert.equal(d.find(x => x.id === 'mea').range, '12 to 18'); for (const x of d) assert.ok(/^https:\/\/(pmc|pubmed)\./.test(x.url) && /\d{4}$/.test(x.src));
});

test('the cause line says what R does', () => { for (const [r0, o, q, w] of [[3, 100, 0, 'it can grow'], [5, 20, 0, 'on the edge'], [5, 19, 0, 'it fades'], [4, 100, 0.75, 'on the edge']]) { const c = arr(X.chain(r0, o, q)).map(x => x.t); assert.equal(c.at(-1), w); assert.ok(c.at(-2).startsWith('R = ')); } });

test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) for (const i of [3, 4, 9, 20]) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)), e = []; assert.deepEqual(p, arr(X.generate(M.rng(seedOf(i)), t.value))); if (p.options) { if (p.type === 'runs') continue; p.answer = p.options.find(o => o.key !== p.answer).key; } else p.key = p.live ? p.key - 1 : p.key * 1.2 + 1; recheck(p, 'planted', e); assert.ok(e.length, `${t.value} ${i}`); }
});

test('the problems vary, and each answer place is used', () => {
  for (const t of X.TYPES) { const L = Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), n = new Set(L.map(p => p.text + JSON.stringify(p.show))).size; assert.ok(n >= 150, `${t.value}: ${n}`); const at = [0, 0, 0, 0]; let k = 0; L.forEach(p => { if (p.options && p.way !== 'grow') { k++; at[p.options.findIndex(o => o.key === p.answer)]++; } }); if (k > 60) assert.ok(Math.min(...at) > k * 0.12, `${t.value}: ${at}`); }
});

test('no blame, no fear, no advice in any text of the tool', () => {
  const js = read('assets', 'tools', 'outbreak-lab.js') + read('assets', 'tools', 'math', 'outbreak-lab.js') + JSON.stringify(data); assert.doesNotMatch(js, /anti-?vax|refus|selfish|deadly|irresponsib|you should|get vaccinated|exempt|infect innocent/i); assert.match(js, /not health advice/);
});

test('the page script parses, and the tool is registered on its three topics', () => {
  assert.doesNotThrow(() => new Function(read('assets', 'tools', 'outbreak-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'outbreak-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); assert.deepEqual(t.also.map(a => a.topic), ['transmission', 'vaccines']);
});
