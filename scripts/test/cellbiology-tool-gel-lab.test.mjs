/* Gel Lab: its model (cellbiology/assets/tools/math/gel-lab.js) against a separate one that walks the DNA block by block, the
   numbers of the Chapter 8 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, walk, dig, sizeAt, seedOf } from '../lib/cellbiology-tool-checks/gel-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('gel-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'gel-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const lens = (s, L, c) => arr(X.lens(X.pieces(s, L, c)));

test('the numbers of the notes: the 5.0 kb map, the gene in two directions, 1,700 bp at 41 mm', () => {
  const s = X.start(), d = k => X.lens(X.digest(s, k)).map(X.kb).join(' ');
  assert.equal(d('B'), '5.0'); assert.equal(d('A'), '3.6 1.4'); assert.equal(d('AB'), '3.6 1.1 0.3');
  near(X.dist(3000), 32, 1e-9); near(X.dist(1000), 50, 1e-9); assert.equal(X.two(X.size(41)), '1,700');
  assert.deepEqual(walk('circle', 60, [30, 44]), [46, 14]); assert.deepEqual(lens('circle', 60, [30, 56]), [34, 26]);
  assert.deepEqual(arr(X.chain(s, 'AB').map(c => c.t)), ['PstI gives 3.6 + 1.4', 'SalI cuts the 1.4', 'into 1.1 + 0.3 kb']);
});

test('pieces agree with the walk for every one, two and three cuts of a 5.0 kb circle and line', () => {
  let n = 0; for (const s of ['circle', 'line']) for (let a = 1; a < 50; a++) { assert.deepEqual(lens(s, 50, [a]), walk(s, 50, [a])); for (let b = a; b < 50; b++) { assert.deepEqual(lens(s, 50, [b, a]), walk(s, 50, [a, b])); for (let c = b + 1; c < 50; c += 3) { assert.deepEqual(lens(s, 50, [c, a, b]), walk(s, 50, [a, b, c])); n++; } } }
  assert.ok(n > 10000); assert.deepEqual(lens('circle', 50, []), [50]); assert.deepEqual(lens('line', 50, []), [50]);
});

test('shorter pieces always run farther, on a straight line against log size, and size undoes distance', () => {
  let last = -1; for (const x of [10000, 5000, 3000, 2000, 1000, 500, 250, 100]) { assert.ok(X.dist(x) > last && X.dist(x) < 88); last = X.dist(x); near(X.size(last), x, 1e-6 * x); near(sizeAt(last), x, 1e-4 * x); }
  near(X.dist(900) - X.dist(2700), X.dist(200) - X.dist(600), 1e-9);
});

test('the why line tells the truth for 3,000 random maps', () => {
  const r = M.rng(5); for (let i = 0; i < 3000; i++) { const s = { shape: r() < 0.5 ? 'circle' : 'line', L: 50, A: [], B: [], names: ['PstI', 'SalI'] }; for (const k of ['A', 'B']) for (let j = r.int(0, 3); j > 0; j--) s[k].push(r.int(1, 49));
    for (const k of ['A', 'B', 'AB']) { const c = arr(X.chain(s, k)), t = c.map(x => x.t).join(' | '); assert.doesNotMatch(t, /NaN|undefined/);
      if (k === 'AB') { const into = /into ([\d. +]+) kb/.exec(t); if (into) { const kids = into[1].split(' + ').map(x => Math.round(x * 10)), rest = dig(s, 'A'), cut = /cuts the ([\d., and]+) \|/.exec(t)[1].match(/\d\.\d/g).map(x => Math.round(x * 10)); cut.forEach(x => rest.splice(rest.indexOf(x), 1)); assert.deepEqual([...rest, ...kids].sort((a, b) => b - a), dig(s, 'AB'), t); } } } }
});

test('the reading line says what the ladder can say, at every half millimeter', () => {
  for (let mm = 6; mm <= 86; mm += 0.5) { const t = arr(X.chainRead(mm, false, true).map(c => c.t)), v = sizeAt(mm); assert.equal(t.length, 3); assert.match(t[2], v > 10200 ? /^longer than 10,000/ : v < 245 ? /^shorter than 250/ : /[\d,]+ bp$/, `${mm} ${t}`); const b = /between ([\d,]+) and ([\d,]+)/.exec(t[1]); if (b) assert.ok(v < +b[1].replace(',', '') && v > +b[2].replace(',', '')); }
});

test('typed sizes are read forgivingly', () => {
  for (const [s, v] of [['3.6, 1.1 and 0.3 kb', [36, 11, 3]], ['3600 1100 300', [36, 11, 3]], ['3,600; 1,100; 300 bp', [36, 11, 3]], ['3.6+1.1+.3', [36, 11, 3]], ['2.5,1.2', [25, 12]]]) { const g = X.readSizes(s); assert.equal(g.length, v.length, s); g.forEach((x, i) => near(x, v[i], 1e-9, s)); }
  assert.equal(X.readSizes(' '), null); assert.ok(Number.isNaN(X.readSizes('two')));
  for (const [s, v] of [['1,700 bp', 1700], ['1700', 1700], ['1.7 kb', 1700], ['1.7', 1700], ['about 1700', 1700], ['1,7 kb', 1700], ['850bp', 850]]) near(X.readBp(s), v, 1e-6, s);
  assert.equal(X.readBp(''), null); assert.ok(Number.isNaN(X.readBp('long')));
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('pieces', p => { p.key[0] += 1; }); bad('lane', p => { p.answer = String((+p.answer + 1) % 4); }); bad('size', p => { p.key *= 1.1; }); bad('count', p => { p.key++; p.answer = String(p.key); }); bad('map', p => { p.goal.AB[0] += 2; }); bad('orient', p => { p.answer = p.answer === 'left' ? 'right' : 'left'; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /pieces/.test(e)));
});

test('the problems vary, and every answer of the choice types is used', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['pieces', 250], ['lane', 250], ['size', 30], ['count', 200], ['map', 250], ['orient', 250]]) { const s = new Set(all(t).map(p => p.text + JSON.stringify(p.st || p.mm))); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  for (const [t, k] of [['lane', 4], ['count', 4], ['orient', 3]]) { const n = {}; for (const p of all(t)) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, k, JSON.stringify(n)); assert.ok(Math.min(...Object.values(n)) >= 12, JSON.stringify(n)); }
  for (const t of ['pieces', 'lane', 'count', 'map']) { const c = all(t).filter(p => p.st.shape === 'circle').length; assert.ok(c > 60 && c < 260, `${t}: ${c}`); }
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'gel-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'gel-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});

test('lengths typed in bp with or without spaces; a line whose first enzyme lies in the wrong order gets advice that can work', () => {
  for (const t of ['3600,1100,300', '3,600, 1,100, 300 bp', '3.6, 1.1, 0.3.']) assert.deepEqual(arr(X.readSizes(t)), [36, 11, 3], t);
  let seen = 0; for (let i = 1; i < 120; i++) {
    const p = X.generate(M.rng(seedOf(i)), 'map'), st = p.st, L = st.L; if (st.shape !== 'line' || st.A.length !== 2) continue;
    const [a, b] = st.A, ok = m => ['A', 'B', 'AB'].every(k => dig(m, k).every((x, j) => Math.abs(x - p.goal[k][j]) <= 1));
    for (const A of [[a, a + L - b], [b - a, b], [L - b, L - a], [b - a, L - a], [L - b, L - b + a]]) { // every order of the three pieces
      const places = []; for (let u = 1; u < L; u++) if (!A.includes(u) && ok({ ...st, A, B: [u] })) places.push(u);
      for (const u of [st.B[0], L - st.B[0]]) { if (A.includes(u)) continue; const g = X.check(p, { ...st, A, B: [u] }); if (g.ok) continue; assert.equal(/another order/.test(g.why[0]), !places.length, `seed ${seedOf(i)} ${A} ${u}`); seen++; }
    }
  } assert.ok(seen > 20);
});
