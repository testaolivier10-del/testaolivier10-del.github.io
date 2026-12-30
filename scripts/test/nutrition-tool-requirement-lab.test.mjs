/* Requirement Lab: the hundred people against a separate normal curve and the published iron table, the counts of the group tab
   against a separate simulation, the sentences, and its validator over many seeded problems of each kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck, below, DRI, AI } from '../lib/nutrition-tool-checks/requirement-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('requirement-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'requirement-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), set = id => X.SETS.find(k => k.id === id);
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const HARD = X.SETS.filter(k => k.ai == null);

test('the standards of Explore are the published ones, and vitamin C follows EAR + 2 SD as the topic works it (72 rounded to 75; 90)', () => {
  for (const [id, name, m] of [['cw', 'vitamin C', 0], ['cm', 'vitamin C', 1]]) { const k = set(id), d = DRI[name]; assert.deepEqual([k.ear, k.rda, k.ul], [d[m], d[2 + m], d[4]]); near(k.sd, k.ear * 0.1, 1e-9); }
  near(set('cw').ear + 2 * set('cw').sd, 72, 1e-9); near(set('cm').ear + 2 * set('cm').sd, 90, 1e-9); assert.deepEqual([set('fe').ear, set('fe').rda, set('fe').ul], [8.1, 18, 45]); assert.equal(set('ai').ai, AI.fiber[0]); for (const q of X.REAL) { const d = DRI[q[0]], m = q[2] === 'men' ? 1 : 0; assert.deepEqual([q[3], q[4]], [d[m], d[2 + m]], q[0]); if (q[5] != null) assert.equal(q[5], d[4], q[0]); }
});

test('at every stop the number covered is the normal curve’s, rises, and is 50 at the EAR and 97 to 99 at the RDA', () => {
  for (const k of HARD) { let last = -1; for (const v of X.stops(k)) { const c = X.covered(k, v); assert.ok(c >= last, `${k.id} ${v}`); last = c; if (!k.pct) near(c, below((v - k.ear) / k.sd) * 100, 1.01, `${k.id} ${v}`); } assert.equal(X.covered(k, k.ear), 50); assert.ok(X.covered(k, k.rda) >= 97 && X.covered(k, k.rda) <= 99); assert.equal(X.covered(k, k.hi), 100); assert.equal(X.covered(k, k.lo), 0); assert.ok(X.stops(k).includes(k.ear) && X.stops(k).includes(k.rda) && X.stops(k).includes(k.ul) && X.stops(k)[0] === 0 && X.stops(k).at(-1) > k.ul); }
});

test('iron: every percentile of the published table lies where it should', () => {
  for (const [p, v] of [[2.5, 4.42], [5, 4.88], [10, 5.45], [20, 6.22], [30, 6.87], [40, 7.46], [50, 8.07], [60, 8.76], [70, 9.63], [80, 10.82], [90, 13.05], [95, 15.49], [97.5, 18.23]]) near(X.covered(set('fe'), v), p, 0.51, `percentile ${p}`);
});

test('a real group: the hundred dealt people agree with 60,000 drawn at random; the EAR is close, the RDA counts far too many, and iron breaks the rule', () => {
  for (const k of HARD) {
    const r = M.rng(77), n = 60000, L = X.needs(k); let short = 0, bel = 0, rda = 0; const g = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
    for (let i = 0; i < n; i++) { const need = k.pct ? L[Math.floor(r() * 100)] : k.ear + k.sd * g(), eat = k.eat[0] + k.eat[1] * g(); short += eat < need; bel += eat < k.ear; rda += eat < k.rda; }
    const t = X.tally(k, k.ear), u = X.tally(k, k.rda), pc = x => x / n * 100; near(t.short, pc(short), 1.3, `${k.id} short`); near(t.below, pc(bel), 1.1, `${k.id} below EAR`); near(u.below, pc(rda), 1.1, `${k.id} below RDA`); assert.equal(t.below - t.fine + t.missed, t.short); assert.ok(u.below > u.short + 15);
    if (k.pct) assert.ok(t.short - t.below >= 7, 'iron: the count at the EAR must miss many'); else near(t.below, t.short, 2.01, `${k.id} EAR against the truth`);
    const e = X.eaters(k), mr = (a, b) => { const A = e.map(a), B = e.map(b), m = q => q.reduce((x, y) => x + y) / 100, ma = m(A), mb = m(B); return A.reduce((s, x, i) => s + (x - ma) * (B[i] - mb), 0) / Math.sqrt(A.reduce((s, x) => s + (x - ma) ** 2, 0) * B.reduce((s, x) => s + (x - mb) ** 2, 0)); }; near(mr(p => p.need, p => p.eat), 0, 0.12, `${k.id}: intake and need must not be tied`);
  }
});

test('the sentence under the picture says the counts of the picture, at every stop', () => {
  for (const k of X.SETS) for (const v of X.stops(k)) { const s = X.oneSays(k, v); assert.ok(!/undefined|NaN|null/.test(s) && s.length < 190, s); if (k.ai != null) { assert.ok(!/\d+ of 100/.test(s)); continue; } const m = /\[\[ok\|(?:all )?(\d+)/.exec(s); if (m) assert.equal(+m[1], X.covered(k, v), s); if (v >= k.ul) assert.ok(/UL/.test(s) && !/\d%/.test(s), s); }
  for (const k of HARD) for (let v = k.span[0]; v <= k.span[1]; v += k.step) for (const c of [v, k.ear, k.rda]) { const s = X.groupSays(k, c), t = X.tally(k, c); assert.ok(s.includes(`[[cut|${t.below} `) && s.includes(`[[no|${t.short}]]`) && s.length < 200, s); }
});

test('problems of each kind, solved again from the question; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) {
    const errs = [], seen = new Set(), keys = {}; for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text + p.todo); if (p.options && t.value !== 'mend') keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 4), []); assert.ok(seen.size > 200, `${t.value}: ${seen.size} different`); for (const k in keys) assert.ok(keys[k] / SEEDS < 0.45, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
