/* Unknown Lab: its tables (microbiology/assets/tools/math/unknown-lab.js) against a second copy typed from the sources and against
   the course's own question table, its logic against a brute force search, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, TABLE, GN, GP, cell, left, worst, canDo } from '../lib/microbiology-tool-checks/unknown-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('unknown-lab'), read = (...p) => readFileSync(join(ROOT, 'microbiology', ...p), 'utf8');
const data = JSON.parse(read('data', 'tools', 'unknown-lab.json')), arr = x => JSON.parse(JSON.stringify(x)), ids = k => arr(X.SETS[k].sp.map(s => s.id));

test('every cell is the one in the sources', () => {
  assert.deepEqual(arr(X.RODS), GN); assert.deepEqual(arr(X.COCCI), GP); assert.deepEqual([...ids('rods'), ...ids('cocci')].sort(), Object.keys(TABLE).sort());
  for (const [id, row] of Object.entries(TABLE)) { const L = row.split(' ').length === 9 ? GN : GP; assert.equal(row.split(' ').length, L.length, id); for (const t of L) { const c = cell(id, t); assert.equal([...X.sp(id).r[t]].sort().join(''), c === '.' ? '' : c === 'v' ? '+-' : [...c].sort().join(''), `${id} ${t}`); } }
});

test('the table agrees with the course: the question set of topic biochemical-tests', () => {
  const rows = JSON.parse(read('data', 'questions', 'biochemical-tests.json')).stimuli['biochemical-tests-s1'].table.rows, T = ['lac', 'ind', 'mr', 'vp', 'cit', 'ure', 'h2s'], of = { coli: /coli/, kleb: /Klebsiella/, salm: /Salmonella/, pmir: /Proteus/ };
  for (const [id, re] of Object.entries(of)) { const r = rows.find(x => re.test(x[0])); T.forEach((t, i) => { const c = r[i + 1]; assert.equal(cell(id, t), /varies/.test(c) ? 'v' : /^\+/.test(c) ? '+' : '-', `${id} ${t}`); }); }
});

test('ruling out, splitting and the fewest tests agree with a brute force search', () => {
  for (const k of ['rods', 'cocci']) { const all = ids(k), r = M.rng(5); for (let i = 0; i < 400; i++) {
    const pool = all.filter(() => r() < 0.5); if (pool.length < 2) continue; for (const t of X.SETS[k].tests) if (X.usable(pool, t)) assert.equal(X.split(pool, t).worst, worst(pool, t), `${pool} ${t}`);
    const d = X.depth(pool, X.SETS[k].tests); if (d <= 4) { assert.ok(canDo(pool, d) && !canDo(pool, d - 1), `${pool}: ${d}`); } else if (pool.length < 6) assert.ok(!canDo(pool, 4), `${pool}`);
    const u = X.unknown(r, k); assert.deepEqual(arr(X.left(all, u.res)), [u.id]); assert.deepEqual(left(all, arr(u.res)), [u.id]); } }
});

test('any order of tests in Explore ends with the right name, and the cause line counts what is left', () => {
  for (const k of ['rods', 'cocci']) for (let i = 1; i <= 300; i++) { const r = M.rng(i), u = X.unknown(r, k); let pool = ids(k); const res = {}; let todo = M.shuffle(r, arr(X.SETS[k].tests)), guard = 0;
    while (pool.length > 1 && guard++ < 30) { const t = todo.find(x => X.usable(pool, x)); assert.ok(t, 'some test can always be run'); todo = todo.filter(x => x !== t); const c = arr(X.chain(pool, t, u.res[t])).map(q => q.t).join(' | '); res[t] = u.res[t]; const now = arr(X.left(pool, res)); assert.ok(now.includes(u.id)); assert.ok(now.length === 1 ? /only .* is left/.test(c) : c.includes(`${now.length} left`), c); assert.doesNotMatch(c, /undefined|<|NaN/); pool = now; }
    assert.deepEqual(pool, [u.id]); for (const t of X.SETS[k].tests) { const w = X.wait(ids(k), t); if (w) assert.ok(X.TESTS[w.first]); } }
});

test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES) for (const i of [3, 4, 9]) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)), e = []; p.answer = p.options.find(o => o.key !== p.answer).key; recheck(p, 'planted', e); assert.ok(e.length, t.value); }
});

test('the problems vary: many different ones of each type, and each answer place is used', () => {
  for (const t of X.TYPES) { const L = Array.from({ length: 400 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), n = new Set(L.map(p => p.text + p.answer + JSON.stringify(p.res || p.three || p.o) + (p.pool || []))).size; assert.ok(n >= (t.value === 'read' ? 110 : 220), `${t.value}: ${n}`); if (!/find|trust/.test(t.value)) { const at = [0, 0, 0, 0]; L.forEach(p => at[p.options.findIndex(o => o.key === p.answer)]++); assert.ok(Math.min(...at) > 60, `${t.value}: ${at}`); } }
});

test('the page script parses, and the tool is registered on both topics', () => {
  assert.doesNotThrow(() => new Function(read('assets', 'tools', 'unknown-lab.js'))); const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'unknown-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools'); assert.equal(t.also[0].topic, 'diagnosing-infections');
});

test('a best next test is found whenever one is sure to shorten the list, also where no order is sure to end', () => {
  assert.equal(X.depth(ids('rods'), arr(X.RODS)), Infinity); // Citrobacter can look just like Salmonella here
  for (const k of ['rods', 'cocci']) { const T = arr(X.SETS[k].tests);
    for (let seed = 1; seed <= 300; seed++) { const u = X.unknown(M.rng(seed), k), res = {}; let L = ids(k); while (L.length > 1) { const rest = T.filter(t => res[t] == null && u.res[t] != null && L.every(id => cell(id, t) !== '.')), sure = rest.filter(t => worst(L, t) < L.length), t = X.next(L, rest); assert.equal(sure.length ? sure.includes(t) : t === null, true, `${k} ${seed}: ${t} for ${L}`); const go = t || rest[0]; res[go] = u.res[go]; L = left(L, res); } assert.equal(L[0], u.id); } }
});
