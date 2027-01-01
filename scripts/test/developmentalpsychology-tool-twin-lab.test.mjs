/* Twin Lab: the split, the dealt people, the worked problems of the notes, the sentences, the safety rule and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, recheck, shares, seedOf, TOOMUCH, UNKIND } from '../lib/developmentalpsychology-tool-checks/twin-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('twin-lab'), at = f => join(ROOT, 'developmentalpsychology', f);
const data = JSON.parse(readFileSync(at('data/tools/twin-lab.json'), 'utf8')), page = readFileSync(at('assets/tools/twin-lab.js'), 'utf8'), model = readFileSync(at('assets/tools/math/twin-lab.js'), 'utf8');
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the worked problem of the notes: 0.80 and 0.55 give 0.50, 0.30 and 0.20', () => {
  const s = shares(0.80, 0.55); near(s.h2, 0.50, 1e-12); near(s.c2, 0.30, 1e-12); near(s.e2, 0.20, 1e-12);
  const w = X.world({ c: 30 }); near(w.rMZ, 0.80, 1e-12); near(w.rDZ, 0.55, 1e-12); near(w.h2, 0.50, 1e-12); // the street starts on exactly that street
});
test('the three shares always add up to 1, and only C moves', () => {
  for (let c = 0; c <= X.CMAX; c++) { const w = X.world({ c }, 1); near(w.h2 + w.c2 + w.e2, 1, 1e-12, `c=${c}`); near(w.A, X.A0, 1e-12); near(w.E, X.E0, 1e-12); near(X.world({ c, food: 1 }, 1).h2, w.h2, 1e-12); }
  assert.ok(X.world({ c: 0 }, 1).h2 > X.world({ c: X.CMAX }, 1).h2); // more unequal homes, smaller genetic share
});
test('the people on the screen give the model’s correlations exactly, in every setting', () => {
  for (const apart of [false, true]) for (const towns of [false, true]) for (const food of [0, 1]) for (let c = 0; c <= X.CMAX; c += 3) {
    const st = { c, apart, towns, food }, w = X.world(st);
    near(w.shown.rMZ, w.rMZ, 5e-4, `mz c=${c} apart=${apart} towns=${towns}`); near(w.shown.rDZ, w.rDZ, 5e-4, `dz c=${c}`);
    const P = X.people(st, w); assert.equal(P.mz.length, towns ? 2 * X.PAIRS : X.PAIRS);
    for (const p of P.mz.concat(P.dz)) for (const h of p.h) assert.ok(h > 120 && h < 215, `a height off the pole: ${h}`);
  }
});
test('raised apart: the likeness of identical pairs is the heritability itself', () => { for (let c = 0; c <= X.CMAX; c += 5) { const w = X.world({ c, apart: true }); near(w.rMZ, w.h2, 1e-12); near(w.shown.rMZ, w.h2, 5e-4); near(w.rDZ, w.h2 / 2, 1e-12); } });
test('two towns: the number inside a town is unchanged, and only the averages differ', () => {
  const a = X.world({ c: 12 }), b = X.world({ c: 12, towns: true }); near(b.shown.h2, a.h2, 5e-4);
  const P = X.people({ c: 12, towns: true }, b), t0 = P.mz.filter(p => !p.town), t1 = P.mz.filter(p => p.town);
  const mean = l => l.reduce((s, p) => s + p.h[0] + p.h[1], 0) / (2 * l.length); near(mean(t0) - mean(t1), b.gap, 1e-9);
});
test('the sentence under the picture is whole in every setting, and carries the warning', () => {
  for (const apart of [false, true]) for (const towns of [false, true]) for (const food of [0, 1]) for (let c = 0; c <= X.CMAX; c += 4) {
    const s = plain(X.line({ c, apart, towns, food })); assert.doesNotMatch(s, /undefined|NaN|[[\]|]|--|—/); assert.doesNotMatch(s, UNKIND); assert.ok(s.length < 340, s);
    if (towns) assert.match(s, /says nothing about a gap between groups/);
  }
  assert.match(X.CARE, /within one group/); assert.doesNotMatch(plain(X.line({ c: 30 })), TOOMUCH);
});
test('nothing in the model or on the page ties this to a real group', () => { for (const f of [page, model]) { assert.doesNotMatch(f, /\brace\b|racial|ethnic|\bIQ\b/i); assert.doesNotMatch(f, UNKIND); } assert.match(page, /not a share of one person/); assert.match(page, /does not explain a gap between groups/); });
test('typed shares and percentages are read forgivingly', () => {
  const p = X.generate(M.rng(4242), 'shares'); for (const s of [String(p.key), ' ' + p.key, 'about ' + p.key, String(Math.round(p.key * 100))]) assert.ok(X.check(p, s).ok, s);
  const q = X.generate(M.rng(99), 'conc'); for (const s of [String(q.key), q.key + '%', String(q.key / 100)]) assert.ok(X.check(q, s).ok, s);
  assert.equal(X.check(p, '').blank, true); assert.ok(Number.isNaN(X.readNum('most')));
});
test('how many different problems there are', () => {
  const least = { shares: 1200, predict: 1000, conc: 1200, allowed: 1200, gap: 1000, broken: 300 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.options?.map(o => o.t).sort().join()); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});
test('every kind is graded the same way over 400 more seeds', () => { for (const t of X.TYPES) for (let i = 1; i <= 400; i++) { const errs = []; recheck(X.generate(M.rng(i * 104729 + 7), t.value), `${t.value} ${i}`, errs); assert.equal(errs.join(' | '), ''); } });
test('the validator passes: 300 problems of each kind', () => { assert.equal(check(data, loadMap()).join(' | '), ''); });
