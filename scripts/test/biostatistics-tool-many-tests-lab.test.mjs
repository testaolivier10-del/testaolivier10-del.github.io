/* Many Tests Lab: the notes' numbers (12.4), drawers whose p-values really are luck, the three corrections against their definitions, the words
   under the picture, and the validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/biostatistics-tool-checks/_shared.mjs';
import { check, any, pass, seedOf } from '../lib/biostatistics-tool-checks/many-tests-lab.mjs';
import { ROOT, loadMap } from '../lib/biostatistics-build.mjs';

const { M, model: X } = runtime('many-tests-lab'), near = (a, b, t = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= t, `${m} ${a} vs ${b}`), plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), HOWS = ['none', 'bonf', 'holm', 'bh'];

test('the notes: ten tests 40%, the skin cream (Bonferroni 1, Holm 4), the ten markers (6, 1, 1, 3)', () => {
  near(X.anyOf(10), 0.40, 0.005); near(X.anyOf(20), 0.64, 0.005); near(X.anyOf(14), 0.51, 0.005); const set = i => X.setOf(X.SETS.fair[i]).map(x => x.p);
  assert.deepEqual([...set(1)], [0.002, 0.013, 0.016, 0.03]); assert.deepEqual(HOWS.map(h => X.fair(set(1), h).k), [4, 1, 4, 4]); assert.deepEqual(HOWS.map(h => X.fair(set(0), h).k), [6, 1, 1, 3]); near(X.fair(set(0), 'bh').bar[3], 0.02); near(X.fair(set(1), 'holm').bar[1], 0.05 / 3);
});

test('a drawer is a real t-test on what is drawn, and its p-value is luck: 5 in 100 below 0.05, spread evenly', () => {
  let n = 0, low = 0, half = 0, cab = 0; for (let s = 1; s <= 600; s++) { let c = 0; for (let i = 0; i < 20; i++) { const q = X.study(s, i, 0); n++; if (q.p < 0.05) c++; if (q.p < 0.5) half++; if (s < 20) { assert.equal(q.a.length, 8); assert.ok([...q.a, ...q.b].every(h => h >= 3 && h < 24)); const av = L => L.reduce((x, y) => x + y, 0) / 8, v = L => L.reduce((x, y) => x + (y - av(L)) ** 2, 0) / 7, t = Math.abs(av(q.a) - av(q.b)) / Math.sqrt((v(q.a) + v(q.b)) / 8); assert.equal(q.p < 0.05, t > 2.1448); assert.equal(q.up, av(q.a) > av(q.b)); } } low += c; if (c) cab++; } near(low / n, 0.05, 0.006); near(half / n, 0.5, 0.015); near(cab / 600, X.anyOf(20), 0.05);
  const a = X.study(132, 13, 0), b = X.study(132, 13, 0); assert.deepEqual(a, b); const w = X.SETS.wall[2]; assert.equal(Array.from({ length: w.m }, (_, i) => X.study(w.seed, i, 0).p < 0.05).filter(Boolean).length, 1, 'the first cabinet has one finding');
});

test('the corrections against their definitions, and Holm never finds less than Bonferroni', () => {
  const r = M.rng(5); for (let z = 0; z < 3000; z++) { const m = 1 + Math.floor(r() * 20), ps = Array.from({ length: m }, () => r() < 0.5 ? r() * 0.05 : r()).sort((a, b) => a - b), k = HOWS.map(h => X.fair(ps, h).k); HOWS.forEach((h, j) => { assert.equal(k[j], pass(ps, h), h); const A = X.adjusted(ps, h); assert.equal(A.filter(p => p <= 0.05 + 1e-12).length, k[j], 'adjusted ' + h); A.forEach((p, i) => assert.ok(p <= 1 && (!i || p >= A[i - 1] - 1e-15))); }); assert.ok(k[1] <= k[2] && k[2] <= k[3] && k[3] <= k[0]); }
  for (let m = 1; m <= 40; m++) near(X.anyOf(m), any(m), 1e-12);
});

test('“Five real of 20”: each beam finds more than the one before, and only the lack of one lets false alarms in', () => { const L = X.setOf(X.SETS.fair[2]), s = HOWS.map(h => X.score(L, X.fair(L.map(x => x.p), h).k)); assert.equal(s[0].real, 5); assert.ok(s[1].hit < s[2].hit && s[2].hit < s[3].hit && s[0].fake > 0 && s[3].fake === 0); const N = X.setOf(X.SETS.fair[3]); assert.ok(N.every(x => !x.real) && X.fair(N.map(x => x.p), 'none').k > 0 && X.fair(N.map(x => x.p), 'bh').k === 0); });

test('the lines under the picture say what the numbers say', () => {
  for (const m of X.COUNTS) { for (let k = 0; k <= 3; k++) { const t = plain(X.sayAll(m, k)); assert.match(t, /plain water/); assert.doesNotMatch(t, /NaN|undefined|\[\[/); if (m > 1) assert.ok(t.includes(X.hund(any(m)) + ' of 100')); } assert.ok(plain(X.sayCount(m)).includes((m === 1 ? '5' : X.hund(any(m))) + ' of 100')); }
  for (let s = 1; s <= 80; s++) for (const real of [0, 5]) { const L = X.setOf({ m: 20, real }, s); for (const h of HOWS) for (const truth of [false, true]) { const t = plain(X.sayFair(L, h, truth)), k = pass(L.map(x => x.p), h), f = L.slice(0, k).filter(x => !x.real).length; assert.doesNotMatch(t, /NaN|undefined|\[\[|1 false alarms/); assert.match(t, k ? new RegExp(`\\b${k} of 20 pass`) : /Nobody passes/); if (truth && real && f) assert.ok(t.includes(`${f} false alarm`), t); if (truth && real) assert.ok(t.includes(`${k - f} of 5 real`)); } }
  for (const g of X.GROUPS) assert.match(X.headline(g, { up: true }, true).join(' '), /^Sage works (on|in|by|with) /);
});

test('answers may be typed in many ways', () => { for (const [t, v] of [['0.0125', 0.0125], ['.0125', 0.0125], ['0,0125', 0.0125], ['0.05/4', 0.0125], ['1,000', 1000], ['p = 0.03', 0.03]]) near(X.readNum(t), v, 1e-12, t); const p = { pct: true, key: 64.15, tol: 0.6, slips: [], type: 'any', al: 0.05 }; for (const t of ['64', '64%', '0.64', '64.2']) assert.ok(X.check(p, t).ok, t); assert.ok(!X.check(p, '100').ok); });

test('every kind of problem has many different ones, and answers are not lopsided', () => { const least = { any: 200, expect: 200, mark: 950, adjust: 650, which: 60, hidden: 250, share: 90 }; for (const t of X.TYPES) { const seen = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (p.make ? p.ps : '')); if (p.answer) n[p.answer] = (n[p.answer] || 0) + 1; } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); for (const k in n) assert.ok(n[k] > 120 && n[k] < 560, `${t.value} ${JSON.stringify(n)}`); } });

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'biostatistics', 'data', 'tools', 'many-tests-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
