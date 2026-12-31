/* Harvest Lab: the worked problems of the notes, the balance points against plain small steps, the bay of Explore, its sentences, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { check, meets, run, seedOf } from '../lib/ecology-tool-checks/harvest-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('harvest-lab'), B = X.BAY;
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'harvest-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the deer and the mussels of the notes', () => { const d = { r: 0.36, K: 2000 }; near(X.msy(d), 180, 1e-9); near(X.grow(d, 1600), 115.2, 1e-9); const m = { r: 0.6, K: 900 }, s = { E: 12 * 0.025 }, q = X.points(m, s); near(q.up, 450, 1e-9); near(X.take(s, q.up), 135, 1e-9); near(X.msy(m), 135, 1e-9); });

test('the bay: a quota of 120 settles at 600 and tips at 300; 8 boats settle at the same 600 and land the same 120', () => { const q = X.points(B, { H: 120 }); near(q.up, 600, 1e-9); near(q.tip, 300, 1e-9); const s = { E: X.share(8) }, u = X.points(B, s); near(u.up, 600, 1e-9); assert.equal(u.tip, null); near(X.take(s, u.up), 120, 1e-9); });

test('one bad year heals under a quota of 120, two in a row do not; with 8 boats both heal', () => { const L = 1 - B.bad; near(X.step(B, { H: 120 }, 600 * L, 60), 600, 1); assert.equal(X.step(B, { H: 120 }, 600 * L * L, 80), 0); near(X.step(B, { E: 0.2 }, 600 * L * L, 60), 600, 1); });

test('nets twice as good: 8 boats land the same 120 in the end, from half the fish', () => { const s = { E: X.share(8, true) }, u = X.points(B, s).up; near(u, 300, 1e-9); near(X.take(s, u), 120, 1e-9); });

test('every quota and every number of boats: the points and the steps agree with separate code', () => {
  for (let H = 5; H <= B.Hmax; H += 5) { const q = X.points(B, { H }), L = meets(B.r, B.K, H); if (H < 135) { near(L[0], q.tip, 0.01, 'H' + H); near(L[1], q.up, 0.01, 'H' + H); } else if (H > 135) { assert.equal(L.length, 0); assert.equal(q.up, null); } for (const N of [90, 280, 500, 900]) near(X.step(B, { H }, N, 1.5), run(B.r, B.K, N, H, 0, 1.5, 0.0002), 0.4, `H ${H} from ${N}`); }
  for (let b = 0; b <= B.Bmax; b++) for (const nets of [false, true]) { const E = X.share(b, nets), u = X.points(B, { E }).up; if (E < B.r - 1e-9) near(run(B.r, B.K, 400, 0, E, 3000), u, 1, 'boats ' + b); else assert.equal(u, null); }
});

test('fate agrees with many years of steps', () => { for (const [s, N] of [[{ H: 120 }, 310], [{ H: 120 }, 290], [{ H: 140 }, 900], [{ E: 0.5 }, 20], [{ E: 0.7 }, 900], [{ H: 0 }, 50]]) { const f = X.fate(B, s, N), e = X.step(B, s, N, 400); if (f === 'gone') assert.ok(e < 1, JSON.stringify(s)); else near(e, f, 0.5); } });

test('the sentences fit the state', () => {
  const S = o => { const g = X.grow(B, o.N), t = X.take(o.s, o.N); return X.say({ boats: 8, why: '', st: o.N <= B.low ? 'low' : Math.abs(g - t) < 0.3 ? 'eq' : g > t ? 'up' : 'dn', ...o }); };
  for (const N of [9, 50, 250, 300, 420, 600, 880, 900]) for (const s of [{ H: 0 }, { H: 60 }, { H: 120 }, { H: 135 }, { H: 180 }, { E: 0.025 }, { E: 0.2 }, { E: 0.4 }, { E: 0.6 }]) for (const why of ['', 'bad', 'nets']) { const t = S({ N, s, why }); assert.doesNotMatch(t, /NaN|undefined|null|--|—/); assert.ok(t.replace(/\[\[\w\||\]\]/g, '').length < 215, t.length + ' ' + t); }
  assert.match(S({ N: 250, s: { H: 120 } }), /Past the tipping point/); assert.match(S({ N: 800, s: { H: 150 } }), /cannot last/); assert.match(S({ N: 420, s: { H: 120 }, why: 'bad' }), /^A cold year.*so it grows/); assert.match(S({ N: 600, s: { H: 120 } }), /Steady at 600 t.*Below 300/); assert.match(S({ N: 300, s: { E: 0.4 }, nets: true }), /leave 600 t .* land 120 t/); assert.match(S({ N: 900, s: { H: 0 } }), /nothing to spare/);
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['250', 250], ['N = 250 t', 250], ['1,200', 1200], ['12,000 t', 12000], ['1,200,000', 1200000], ['0,6', 0.6], ['.4', 0.4], ['30%', 30], ['135 t a year', 135]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no answer is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); for (const k in keys) assert.ok(keys[k] < 1500 * 0.5, `${t.value} ${JSON.stringify(keys)}`); console.log(t.value, seen.size, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
