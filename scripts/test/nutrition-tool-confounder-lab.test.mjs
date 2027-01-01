/* Confounder Lab: the 200 people of every study counted by hand, what each sort does, the sentence against the picture, trials of
   three sizes against the risks behind them, and the validator over many problems. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck, risk, ratio, shuffleP } from '../lib/nutrition-tool-checks/confounder-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('confounder-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'confounder-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 500), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
const WANT = { dessert: ['gone', 34, 18], beans: ['turned', 34, 29], soup: ['less', 18, 36], kelp: ['same', 38, 19], salt: ['gone', 34, 18] };

test('every study: 100 a group, the promised shares, and the habit inside each group as the story says', () => {
  for (const c of X.CASES) { const L = X.people(c), [v, a, b] = WANT[c.id]; assert.equal(X.verdict(c), v); assert.deepEqual([risk(L, 1).n, risk(L, 1).y, risk(L, 0).n, risk(L, 0).y], [100, a, 100, b]); for (const d of [0, 1]) for (const h of [0, 1]) { const q = risk(L, d, p => p.t[0] === !!h); assert.equal(q.n, h ? c.share[d] : 100 - c.share[d]); near(q.p, c.risk[h][d], 1e-9, `${c.id} ${d}${h}`); } assert.equal(new Set(L.map(p => p.i)).size, 200); }
});

test('sorting by the other two traits leaves the gap within 4 points; sorting by the right one does what the study is for', () => {
  for (const c of X.CASES) { const L = X.people(c), gap = risk(L, 1).p - risk(L, 0).p; for (const k of [1, 2]) for (const v of [true, false]) near(risk(L, 1, p => p.t[k] === v).p - risk(L, 0, p => p.t[k] === v).p, gap, 4, `${c.id} ${c.traits[k]}`); }
  const inside = id => { const L = X.people(X.CASES.find(c => c.id === id)); return [true, false].map(v => ratio(L, p => p.t[0] === v)); }; for (const r of inside('dessert').concat(inside('salt'))) near(r, 1, 1e-9); for (const r of inside('beans')) near(r, 0.8, 1e-9); for (const r of inside('soup')) near(r, 0.75, 1e-9); for (const r of inside('kelp')) near(r, 2, 1e-9);
});

test('a confounder and a step on the way have the same numbers and different trials', () => {
  const [d, s] = ['dessert', 'salt'].map(id => X.CASES.find(c => c.id === id)); assert.deepEqual([d.share, d.risk], [s.share, s.risk]); near(X.truth(d)[0], X.truth(d)[1], 1e-9); near(X.truth(d)[1], 26, 1e-9); assert.deepEqual([...X.truth(s)].map(Math.round), [18, 34]); assert.ok(/step on the way/.test(X.says(s, 0)) && /had made it/.test(X.says(d, 0)));
});

test('the sentence gives the shares of the picture', () => { for (const c of X.CASES) for (const k of [null, 0, 1, 2]) { const s = plain(X.says(c, k)), L = X.people(c), want = (k === null ? [() => true] : [p => p.t[k], p => !p.t[k]]).flatMap(f => [Math.round(risk(L, 1, f).p), Math.round(risk(L, 0, f).p)]); assert.deepEqual([...s.matchAll(/(\d+)%/g)].map(m => +m[1]), want, s); assert.ok(!/undefined|NaN|—|  /.test(s) && s.length < 260, s); } });

test('trials: chance evens out the habit, the mean of many is the true gap, and luck shrinks with size as it should', () => {
  for (const c of X.CASES) { const T = X.truth(c), D = T[1] - T[0]; for (const [n, reps] of [[20, 1500], [200, 700], [20000, 300]]) {
    let s = 0, ss = 0, bal = 0; for (let i = 0; i < reps; i++) { const o = X.trial(c, n, M.rng(i * 7 + 3)); s += o.diff; ss += o.diff ** 2; bal += (o.arms[1].c - o.arms[0].c) / o.arms[0].n * 100; assert.equal(o.arms[0].n, n / 2); assert.equal(o.L.length, Math.min(n, 200)); assert.equal(new Set(o.L.map(p => p.i)).size, o.L.length); if (n > 200) for (const d of [0, 1]) near(risk(o.L, d).p, o.arms[d].p, 0.51); else near(risk(o.L, 1).p - risk(o.L, 0).p, o.diff, 1e-9); if (i < 20) { const t = plain(X.saysTrial(c, o)); assert.ok(!/undefined|NaN|—/.test(t) && t.length < 290, t); } }
    const m = s / reps, sd = Math.sqrt(ss / reps - m * m), want = Math.sqrt((T[0] * (100 - T[0]) + T[1] * (100 - T[1])) / (n / 2)); near(m, D, 4 * want / Math.sqrt(reps) + 0.05, `${c.id} ${n} mean`); near(sd / want, 1, 0.13, `${c.id} ${n} spread`); near(bal / reps, c.step ? c.share[1] - c.share[0] : 0, n === 20 ? 2.5 : 1, `${c.id} ${n} balance`); } }
});

test('how often luck does it: against another way of counting and against real shuffles', () => { for (const [n, a, b] of [[10, 3, 1], [25, 12, 5], [80, 26, 19], [400, 90, 60], [1000, 510, 460]]) near(X.luck(n, a, b), shuffleP(n, a, b), 1e-6); const r = M.rng(9); let hit = 0; for (let i = 0; i < 20000; i++) { let s = 0, left = 17; for (let j = 0; j < 25; j++) if (r() < left / (50 - j)) { s++; left--; } if (Math.abs(2 * s - 17) >= 7) hit++; } near(hit / 20000, X.luck(25, 12, 5), 0.012); });

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {}; for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text + JSON.stringify(p.rows || p.table || '')); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; } assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > SEEDS * 0.75, `${t.value}: ${seen.size} different`); for (const k in keys) assert.ok(keys[k] / SEEDS < (t.value === 'luck' ? 0.6 : 0.56), `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`); }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
