/* Three-Point Mapper: its model against a separate simulation and the course's threePoint recipe, and its validator
   (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, solve, forward, seedOf } from '../lib/genetics-tool-checks/three-point-mapper.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, Calc, model: X } = runtime('three-point-mapper');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'three-point-mapper.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)); // out of the vm realm
const name = c => X.text(c);

/* Strands walked base by base: a gamete starts on one homolog and changes homolog at a crossover in an interval. */
function simulate(r, at, pA, N) {
  const genes = [0, 1, 2].sort((a, b) => at[a] - at[b]), out = new Array(8).fill(0);
  for (let i = 0; i < N; i++) {
    let strand = r() < 0.5 ? pA : 7 - pA, c = 0;
    genes.forEach((g, k) => { if (k && r() < (at[g] - at[genes[k - 1]]) / 100) strand = 7 - strand; c |= strand & (4 >> g); });
    out[c]++;
  }
  return out;
}

test('every place of three genes: the expected counts match a walk along the strands, and read back to the same map', () => {
  let maps = 0;
  for (let a = 0; a <= X.MAX; a += 3) for (let b = 0; b <= X.MAX; b += 3) for (let c = 0; c <= X.MAX; c += 3) {
    const at = [a, b, c];
    if (Math.abs(a - b) < X.GAP || Math.abs(a - c) < X.GAP || Math.abs(b - c) < X.GAP) continue;
    maps++;
    const m = X.mapOf(at), e = arr(X.expected(m, 10000)), f = forward(arr(m.order), 7, m.r1, m.r2, 1, 10000);
    e.forEach((x, i) => assert.ok(Math.abs(x - f[i]) < 1e-6));
    const s = solve(e);
    assert.equal(s.mid, m.order[1]);
    const lo = Math.min(m.r1, m.r2), hi = Math.max(m.r1, m.r2);
    assert.ok(Math.abs(Math.min(s.r1, s.r2) - lo) < 1e-9 && Math.abs(Math.max(s.r1, s.r2) - hi) < 1e-9 && Math.abs(s.interf) < 1e-9);
    // the middle gene swapped alone is always the rarest pair
    assert.equal(Math.min(...e), e[X.flip(7, m.order[1])]);
  }
  assert.ok(maps > 1000, String(maps));
});

test('300 random maps: offspring drawn by the page agree with a separate simulation, and with the recipe', () => {
  const r = M.rng(4242), q = M.rng(99);
  for (let t = 0; t < 300; t++) {
    let at; do at = [r.int(0, 42), r.int(0, 42), r.int(0, 42)]; while ([[0, 1], [0, 2], [1, 2]].some(([i, j]) => Math.abs(at[i] - at[j]) < 6));
    const m = X.mapOf(at), N = 4000, mine = new Array(8).fill(0), sim = simulate(q, at, 7, N), e = arr(X.expected(m, N));
    for (let i = 0; i < N; i++) mine[X.classAt(X.draw(r), m)]++;
    for (const obs of [mine, sim]) obs.forEach((o, i) => assert.ok(Math.abs(o - e[i]) < 5 * Math.sqrt(e[i]) + 3, `${at}: ${o} vs ${e[i]}`));
    const a = X.analyse(mine), P = a.clear && Calc.evaluate({ fn: 'threePoint', args: [mine.map((n, i) => [name(i), n])], pick: 'd1' });
    if (a.clear) assert.ok(Math.abs(P - 100 * a.r1) < 1e-9);
    assert.ok(Math.abs(a.r1 + a.r2 - a.outer - 2 * a.D / N) < 1e-9); // the outer pair misses two exchanges per double
  }
});

test('the notes’ worked problems: buckwheat, the missing pair, and both predictions', () => {
  // buckwheat R E K as genes 0, 1, 2: R e K 701, r E k 688, R e k 188, r E K 183, r e k 107, R E K 104, r e K 15, R E k 14
  const c = new Array(8).fill(0); Object.assign(c, { 5: 701, 2: 688, 4: 188, 3: 183, 0: 107, 7: 104, 1: 15, 6: 14 });
  const a = X.analyse(c);
  assert.equal(a.mid, 0); assert.equal(X.cm(a.r1), '12.0'); assert.equal(X.cm(a.r2), '20.0'); assert.equal(X.dec(a.expD, 1), '48'); assert.equal(X.dec(a.interf, 1), '0.4');
  const d = new Array(8).fill(0); Object.assign(d, { 7: 268, 0: 263, 3: 19, 4: 17, 5: 16, 2: 17 });
  const b = X.analyse(d); assert.equal(b.mid, 2); assert.equal(X.cm(b.r1), '6.0'); assert.equal(X.cm(b.r2), '5.5');
  const sorted = co => arr(X.expected({ order: [0, 1, 2], pA: 5, r1: 0.1, r2: 0.2, coin: co }, 1000)).map(x => Math.round(x)).sort((x, y) => x - y);
  assert.deepEqual(sorted(1), [10, 10, 40, 40, 90, 90, 360, 360]);
  assert.deepEqual(sorted(0.6), [6, 6, 44, 44, 94, 94, 356, 356]);
});

test('a gene slides past another without moving it, and never sits on it', () => {
  for (let a = 0; a <= 42; a++) for (let b = a + 6; b <= 42; b++) for (let v = -5; v <= 50; v += 5) {
    const x = X.place([a, b, 0], 2, v);
    assert.ok(x == null || (x >= 0 && x <= 42 && Math.abs(x - a) >= 6 && Math.abs(x - b) >= 6));
  }
  assert.equal(X.place([4, 16, 36], 1, 17, 1), 17);
  assert.equal(X.place([4, 30, 36], 1, 31, 1), 42);
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('problems vary: every middle gene, every phase, missing classes; the same seed repeats; planted mistakes are caught', () => {
  const l = Array.from({ length: 300 }, (_, i) => X.generate(M.rng(seedOf(i)), 'steps'));
  for (const g of [0, 1, 2]) assert.ok(l.filter(p => p.a.mid === g).length > 60);
  for (const c of [4, 5, 6, 7]) assert.ok(l.filter(p => p.pA === c).length > 40);
  const miss = l.filter(p => p.missing).length; assert.ok(miss > 30 && miss < 100, String(miss));
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const p = arr(l[0]), errs = [], k = p.counts.indexOf(Math.max(...p.counts)); p.counts[k] -= 5;
  recheck(p, 'planted', errs); assert.ok(errs.length);
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /steps/.test(e)));
});

test('wrong answers name the slip; any sensible way to write a distance is read', () => {
  const p = X.generate(M.rng(5), 'steps'), a = p.a;
  if (a.D) assert.match(X.gradeDist(p, 1, 100 * (a.R1 - a.D) / a.N).why[0], /left out the double/);
  assert.match(X.gradeIntf(p, a.coin).why[0], /coincidence/);
  assert.match(X.gradePair(p, 'dco', a.par).why[0], /parental/);
  for (const [t, v] of [['12.4', 12.4], ['12.4 cM', 12.4], ['12.4%', 12.4], ['1,200', 1200], ['12 map units', 12], ['', null]]) assert.equal(X.readNum(t), v);
});

test('a typed unit is believed, and a rounded distance is asked again, not marked wrong', () => {
  let n = 0;
  for (let sd = 1; sd <= 60; sd++) {
    const p = X.generate(M.rng(sd), 'steps'), v = 100 * p.a.R1 / p.a.N;
    assert.ok(X.gradeDist(p, 1, v / 100, false).ok); assert.ok(!X.gradeDist(p, 1, v / 100, true).ok); assert.ok(X.gradeDist(p, 1, v, true).ok);
    if (v % 1 && X.gradeDist(p, 1, Math.round(v)).blank) n++;
    const jars = X.recClasses(p.counts, p.a, 1); // in the order of the jars: the singles, then the doubles
    assert.deepEqual(arr(jars.map(c => X.kind(c, p.a.pA, p.a.order))), [1, 1, 3, 3]); assert.ok(jars[0] > jars[1] && jars[2] > jars[3]);
  }
  assert.ok(n > 30);
  for (const [t, u] of [['0.5 cM', true], ['12%', true], ['0.124', false], ['12 map units', true]]) assert.equal(X.hasUnit(t), u);
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'three-point-mapper.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'three-point-mapper');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio);
});
