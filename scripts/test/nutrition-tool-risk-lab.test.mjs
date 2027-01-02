/* Risk Lab: the two crowds at every setting, the sentence against the crowds, the sourced example, and the validator over many problems. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck, ratioOf } from '../lib/nutrition-tool-checks/risk-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('risk-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'risk-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 500), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const every = f => { for (const c of X.SETS) for (const b of X.bases(c)) for (const r of X.ratios(c)) f(c, b, r, X.look(b, r)); };

test('the topic’s two worked examples: seeds that halve 10 in 1,000, and 40% on top of 5 in 1,000', () => { assert.deepEqual([X.look(10, 0.5).y, X.look(10, 0.5).d], [5, -5]); assert.deepEqual([X.look(5, 1.4).y, X.look(5, 1.4).d], [7, 2]); near(X.nn(10, 5), 200, 1e-9); });

test('processed meat: 39 in 1,000 (SEER, 3.9%) and 18% (IARC 2015) make 46, 7 more', () => { const c = X.SETS.find(s => s.real); assert.deepEqual([c.b, c.r], [39, 1.18]); near(X.look(39, 1.18).y, 46.02, 1e-9); assert.deepEqual([X.look(39, 1.18).any, X.look(39, 1.18).ext], [39, 7]); assert.ok(/39 in 1,000/.test(X.says(c, 39, 1.18)) && /about 46/.test(X.says(c, 39, 1.18))); assert.ok(!/Real/.test(X.says(c, 40, 1.18))); });

test('at every setting the crowds are whole, add up, and are within half a person of the exact risk; a change under one person is not drawn', () => {
  every((c, b, r, L) => { near(L.y, Math.min(1000, b * r), 1e-6); near(L.d, L.y - b, 1e-6); for (const k of ['any', 'ext', 'spared']) assert.ok(Number.isInteger(L[k]) && L[k] >= 0); assert.equal(L.any + L.spared, b); assert.ok(!(L.ext && L.spared)); if (Math.abs(L.d) >= 1) near(L.any + L.ext, L.y, 0.5 + 1e-9, `${b} ${r}`); else assert.equal(L.ext + L.spared, 0); });
});

test('the headline says the ratio, and only the ratio', () => { every((c, b, r) => { const h = X.headline(c, r); near(ratioOf(h), r, 1e-9, h); assert.ok(!/in 1,000/.test(h)); }); });

test('the sentence gives the numbers of the picture', () => {
  every((c, b, r, L) => {
    const s = X.says(c, b, r), w = s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); assert.ok(!/undefined|NaN|  |—/.test(s) && w.length < 210, w); assert.ok(w.includes(String(b)), w); if (r === 1) return assert.ok(/Nobody extra/.test(w)); if (/Real/.test(w)) return;
    const small = Math.abs(L.d) < 1 - 1e-9; assert.equal(/10,000/.test(w), small, w); if (small) near(+/That is (?:about )?(\d+) case/.exec(w)[1], Math.abs(L.d) * 10, 0.5, w); else near(+/That is (?:about )?([\d.]+) (?:extra|fewer)/.exec(w)[1], Math.abs(L.d), Math.abs(L.d) >= 20 ? 0.5 : 0.051, w); assert.equal(r > 1, /extra|more/.test(w), w);
  });
});

test('problems of each kind, solved again from the question; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) {
    const errs = [], seen = new Set(), keys = {}; for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 4), []); assert.ok(seen.size > (t.value === 'make' ? 20 : 300), `${t.value}: ${seen.size} different`); for (const k in keys) assert.ok(keys[k] / SEEDS < 0.45, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
