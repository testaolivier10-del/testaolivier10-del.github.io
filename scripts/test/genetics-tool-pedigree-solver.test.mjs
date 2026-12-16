/* Pedigree Solver: its model (genetics/assets/tools/math/pedigree-solver.js) against a separate enumeration of every
   way a family can be, for hundreds of random families in every mode, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, all, possible, cannot, seedOf, MODES } from '../lib/genetics-tool-checks/pedigree-solver.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, model: X } = runtime('pedigree-solver');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'pedigree-solver.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)); // out of the vm realm
const plain = h => h.replace(/<[^>]+>/g, '');

test('1,500 random families, each in every mode: fit, the people who break it and every genotype match enumeration', () => {
  const fits = {};
  for (const m of MODES) for (let i = 0; i < 300; i++) {
    const r = M.rng(i * 31 + 7 + MODES.indexOf(m) * 100003), P = X.roll(r, m, () => true);
    // half of them with symbols changed, as a student does in Explore
    if (i % 2) for (let k = 0; k < 1 + i % 3; k++) { const q = r.pick(P.people); q.affected = !q.affected; }
    else assert.ok(X.fits(P, m), 'a family rolled in a mode fits it');
    for (const t of MODES) {
      const ways = all(P, t), w = X.walk(P, t), b = X.breaks(P, t), at = `${m} ${i} as ${t}`;
      assert.equal(w.fits, ways.length > 0, at);
      assert.equal(b.length === 0, ways.length > 0, at);
      for (const g of b) assert.ok(cannot(P, [...g.ids], t), `${at}: ${g.ids} can be`);
      if (!ways.length) continue;
      fits[t] = (fits[t] || 0) + 1;
      const e = X.exact(P, t);
      for (const p of P.people) { assert.deepEqual(arr(w.sets[p.id]), possible(ways, p.id), `${at} ${p.id}`); assert.deepEqual(arr(e[p.id]), possible(ways, p.id)); }
    }
  }
  for (const m of MODES) assert.ok(fits[m] >= 150, `${m} fitted ${fits[m]} families`);
});

test('the opening family: recessive fits in five steps, dominant breaks at the first couple and their son', () => {
  const P = X.starter(), w = X.walk(P, 'AR'), d = X.walk(P, 'AD');
  assert.ok(w.fits); assert.equal(w.steps.length, 5);
  assert.deepEqual(arr(d.conflict.ids), ['I-1', 'I-2', 'II-3']);
  assert.match(plain(d.steps[1].text), /dominant is out. II-3 needs an A. I-1 and I-2 are both aa/);
  assert.ok(!X.fits(P, 'XR') && !X.fits(P, 'XD') && !X.fits(P, 'Y'));
});

test('genotypes are written as the notes write them', () => {
  const g = (m, s, set) => plain(X.gt(m, s, set).replace(/<sup>/g, '^'));
  assert.equal(g('AR', 'f', [0, 1]), 'A_'); assert.equal(g('AR', 'm', [2]), 'aa'); assert.equal(g('AD', 'm', [1, 2]), 'A_'); assert.equal(g('AD', 'f', [0]), 'aa');
  assert.equal(g('XR', 'f', [1]), 'X^AX^a'); assert.equal(g('XR', 'm', [1]), 'X^aY'); assert.equal(g('XD', 'm', [1]), 'X^AY'); assert.equal(g('XD', 'f', [0]), 'X^aX^a');
});

test('the shipped data passes: 300 problems of every type, autosomal and X-linked, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('known risks come out', () => {
  const seen = {};
  for (let i = 1; i <= 400; i++) for (const x of [false, true]) { const p = X.generate(M.rng(seedOf(i)), 'risk', x); (seen[p.idea] = seen[p.idea] || new Set()).add(`${p.num}/${p.den}`); }
  const s = k => [...seen[k]].sort();
  assert.deepEqual(s('sure'), ['1/2', '1/4']); assert.deepEqual(s('sib'), ['1/3', '1/6', '1/9']); assert.deepEqual(s('grand'), ['1/6']);
  assert.deepEqual(s('bayes'), ['1/10', '1/4', '1/6']); assert.deepEqual(s('dom'), ['1/2', '3/4']); assert.ok(seen.xbayes.has('1/36') && seen.xbayes.has('1/8'));
});

test('every question states its assumptions, and a tie for a rare trait still names the less likely modes', () => {
  let tie = 0;
  for (const t of X.TYPES) for (const x of [false, true]) for (let i = 1; i <= 60; i++) {
    const p = X.generate(M.rng(seedOf(i)), t.value, x);
    assert.ok(p.todo.includes(X.ASSUME), `${t.value} ${i}`);
    if (t.value !== 'modes' || p.key.length < 2) continue;
    const v = X.verdict(p.P, p.key); for (const m of p.key) assert.ok(v.includes(X.modeName(m)) || /not/.test(v), v);
    if (/settle which/.test(v)) { tie++; for (const m of p.key) assert.ok(v.includes(X.modeName(m)), v); }
  }
  assert.ok(tie > 0);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) for (const x of [false, true]) assert.deepEqual(arr(X.generate(M.rng(77), t.value, x)), arr(X.generate(M.rng(77), t.value, x)));
  const planted = (t, f) => { const p = arr(X.generate(M.rng(seedOf(3)), t, false)), e = []; f(p); recheck(p, 'planted', e); return e.length; };
  assert.ok(planted('modes', p => { p.key = p.key.length > 1 ? ['AR'] : ['AR', 'AD']; }));
  assert.ok(planted('geno', p => { p.key = p.key === '1' ? '0' : '1'; }));
  assert.ok(planted('risk', p => { p.num += 1; }));
  assert.ok(planted('breaker', p => { p.key = p.key.slice(1); }));
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'pedigree-solver.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'pedigree-solver');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio);
});
