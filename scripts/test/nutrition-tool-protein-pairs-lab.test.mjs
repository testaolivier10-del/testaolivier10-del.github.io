/* Protein Pairs Lab: the USDA profiles and the FAO/WHO patterns checked against published facts, the mixing and the scoring
   worked out a second way, the five pairs, and the validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck, profile, scoreOf, mixOf } from '../lib/nutrition-tool-checks/protein-pairs-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('protein-pairs-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'protein-pairs-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the two patterns are the published ones', () => {
  // Millward, Br J Nutr (2012) 108 (Suppl 2) table 1: the 1985 preschool pattern kept by the 1991 consultation, and the 2007 adult pattern
  assert.deepEqual([X.PATTERNS.child.His, X.PATTERNS.child.Ile, X.PATTERNS.child.Leu, X.PATTERNS.child.Lys, X.PATTERNS.child.SAA, X.PATTERNS.child.AAA, X.PATTERNS.child.Thr, X.PATTERNS.child.Trp, X.PATTERNS.child.Val],
    [19, 28, 66, 58, 25, 63, 34, 11, 35]);
  assert.deepEqual([X.PATTERNS.adult.His, X.PATTERNS.adult.Ile, X.PATTERNS.adult.Leu, X.PATTERNS.adult.Lys, X.PATTERNS.adult.SAA, X.PATTERNS.adult.AAA, X.PATTERNS.adult.Thr, X.PATTERNS.adult.Trp, X.PATTERNS.adult.Val],
    [15, 30, 59, 45, 22, 38, 23, 6, 39]);
  for (const id of ['Lys', 'SAA', 'Thr', 'AAA', 'Trp']) assert.ok(X.PATTERNS.adult[id] < X.PATTERNS.child[id], `the adult pattern asks as much ${id}`);
});

test('the profiles are the USDA figures, and each food limits where the literature says it does', () => {
  for (const f of Object.keys(X.FOODS)) {
    const mine = profile(X, f), his = X.mg(f), raw = X.FOODS[f];
    for (const x of X.AAS) near(his[x.id], mine[x.id], 0.051, `${f} ${x.id}`);
    assert.ok(raw.P > 5 && raw.P < 90, `${f}: protein ${raw.P} g per 100 g`);
    // every amino acid of a gram of protein is a few tens of milligrams, as a real profile is
    for (const x of X.AAS) assert.ok(his[x.id] >= 0 && his[x.id] < 180, `${f} ${x.id} = ${his[x.id]} mg/g protein`);
    const total = X.AAS.reduce((s, x) => s + his[x.id], 0);
    assert.ok(f === 'gelatin' || (total > 250 && total < 540), `${f}: the nine add up to ${Math.round(total)} mg/g`);
  }
  // PMC7551844 table 2 names the first limiting amino acid of each plant protein; ours agree
  const want = { rice: 'Lys', wheat: 'Lys', corn: 'Lys', peanut: 'Lys', lentil: 'SAA', bean: 'SAA' };
  for (const f in want) {
    const s2007 = X.score(X.mg(f), X.PATTERNS.adult);
    assert.equal(s2007.aa, want[f], `${f} limits on ${s2007.aa}, the literature says ${want[f]}`);
  }
  // Soybeans are the one exception: PMC7551844 calls the sulphur amino acids first limiting, and this USDA profile (which is
  // high in methionine and cysteine) makes valine or lysine the lowest instead. Said in the brief and in "?".
  assert.ok(['Val', 'SAA', 'Lys'].includes(X.score(X.mg('soy'), X.PATTERNS.adult).aa));
  assert.equal(X.score(X.mg('gelatin'), X.PATTERNS.child).aa, 'Trp');
  assert.equal(Math.round(X.score(X.mg('gelatin'), X.PATTERNS.child).pct), 0, 'gelatin has practically no tryptophan');
});

test('mixing is a protein weighted mean, and scoring picks the lowest ratio', () => {
  for (const pr of X.PAIRS) for (const fb of [0, 0.17, 0.5, 0.83, 1]) {
    const mine = mixOf(X, pr.a, pr.b, fb), his = X.mix(pr.a, pr.b, fb);
    for (const x of X.AAS) near(his[x.id], mine[x.id], 0.06, `${pr.id} ${x.id}`);
    const s = X.score(his, X.PATTERNS.child), s2 = scoreOf(X, mine, X.PATTERNS.child);
    near(s.pct, s2.pct, 0.1, pr.id); assert.equal(s.aa, s2.aa);
    for (const x of X.AAS) assert.ok(his[x.id] / X.PATTERNS.child[x.id] * 100 >= s.pct - 1e-6, `${pr.id}: ${x.id} is below the score`);
  }
  // a mix can beat both foods, and it can also be worse than one of them
  const rl = X.best('rice', 'lentil', X.PATTERNS.child);
  assert.ok(rl.pct > X.score(X.mg('rice'), X.PATTERNS.child).pct && rl.pct > X.score(X.mg('lentil'), X.PATTERNS.child).pct, 'rice and lentils should beat both');
  assert.ok(rl.at > 20 && rl.at < 80, `the best mix is at ${rl.at}%`);
  const wg = X.score(X.mix('wheat', 'gelatin', 1), X.PATTERNS.child).pct;
  assert.ok(wg < X.score(X.mg('wheat'), X.PATTERNS.child).pct, 'gelatin should drag wheat down');
  // two foods short of the same amino acid do not complement each other
  assert.equal(X.switches('wheat', 'peanut', X.PATTERNS.child).length, 0, 'wheat and peanuts are both short of lysine');
  assert.ok(X.best('wheat', 'peanut', X.PATTERNS.child).at === 100, 'wheat and peanuts should only climb');
  // the shortest stave changes hands where the plan says the lesson is
  assert.ok(X.switches('rice', 'lentil', X.PATTERNS.child).length === 1);
  assert.ok(X.switches('corn', 'bean', X.PATTERNS.child).length >= 1);
});

test('how much to add: the search agrees with a sweep, and a goal out of reach gives nothing', () => {
  for (const pr of X.PAIRS) for (const goal of [60, 70, 80, 90, 100, 130]) {
    const L = X.least(pr.a, pr.b, X.PATTERNS.child, goal);
    let want = null; for (let i = 0; i <= 100; i++) if (scoreOf(X, mixOf(X, pr.a, pr.b, i / 100), X.PATTERNS.child).pct >= goal - 1e-9) { want = i; break; }
    assert.equal(L, want, `${pr.id} to ${goal}%`);
    if (L != null) assert.ok(X.score(X.mix(pr.a, pr.b, L / 100), X.PATTERNS.child).pct >= goal - 1e-6);
  }
  assert.equal(X.least('wheat', 'peanut', X.PATTERNS.child, 90), null, 'wheat and peanuts never reach 90%');
});

test('the sentence under the picture reads the picture and never tells anyone what to eat', () => {
  for (const pr of X.PAIRS) for (let i = 0; i <= 10; i++) {
    const s = X.says(pr, i / 10, X.PATTERNS.child).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), o = X.score(X.mix(pr.a, pr.b, i / 10), X.PATTERNS.child);
    assert.ok(s.includes(Math.round(o.pct) + '%') && s.includes(X.aaOf(o.aa).name), s);
    assert.ok(!/undefined|NaN|you should|must eat/.test(s) && s.length < 250, s);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text + p.key); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []);
    // Score one food has 7 foods x 2 patterns and no more; the brief says so. The other kinds are endless.
    assert.ok(seen.size > (t.value === 'read' ? 4 : t.value === 'one' ? 13 : t.value === 'least' ? 40 : t.value === 'limit' ? 40 : 20), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.45, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
