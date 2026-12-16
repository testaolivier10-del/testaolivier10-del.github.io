/* Lac Operon: its model (genetics/assets/tools/math/lac-operon.js) against a separate molecule by molecule model for
   every genotype, partial diploid and sugar, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, cell, table, genos, seedOf } from '../lib/genetics-tool-checks/lac-operon.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, model: X } = runtime('lac-operon');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'lac-operon.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), G = genos();
const g = s => Object.fromEntries(['I', 'P', 'O', 'Z', 'Y'].map((k, i) => [k, s[i]]));

test('all 48 genotypes and 2,304 partial diploids in all 4 sugar conditions match the molecule model', () => {
  assert.equal(G.length, 48); let n = 0;
  for (const cs of [...G.map(a => [a]), ...G.flatMap(a => G.map(b => [a, b]))]) for (const lac of [false, true]) for (const glu of [false, true]) {
    const s = arr(X.state(cs, { lac, glu })), e = cell(cs, lac, glu); n++;
    assert.deepEqual([s.Z, s.Y, s.copies.map(c => c.level)], [e.Z, e.Y, e.level], JSON.stringify([cs, lac, glu]));
    s.copies.forEach((c, k) => { const t = X.chain(cs, { lac, glu }, k); assert.equal(t.at(-1).t, ['off', 'on, low', 'on, high'][c.level]); assert.ok(c.by == null || cs[k].O === '+'); });
  }
  assert.equal(n, 4 * (48 + 2304));
});

test('the tables and examples of the notes', () => {
  const wt = [g('+++++')], lv = (lac, glu) => X.LEVEL[X.state(wt, { lac, glu }).Z];
  assert.deepEqual([lv(false, false), lv(false, true), lv(true, false), lv(true, true)], ['off', 'off', 'high', 'low']);
  const k = cs => { const p = X.pattern(cs); return [X.kind(p.Z), X.kind(p.Y)]; };
  assert.deepEqual(k([g('+-+++'), g('+++-+')]), ['never', 'lactose']); // I+P-O+Z+Y+ / I+P+O+Z-Y+
  assert.deepEqual(k([g('++c+-'), g('+++-+')]), ['always', 'lactose']); // I+P+OcZ+Y- / I+P+O+Z-Y+
  assert.deepEqual(k([g('s+c++'), g('+++++')]), ['always', 'always']); // Is on an Oc copy is constitutive
  assert.deepEqual(k([g('s++++'), g('+++++')]), ['never', 'never']); // Is dominant
  assert.deepEqual(k([g('-++++'), g('+++++')]), ['lactose', 'lactose']); // I+ dominant to I-
  assert.deepEqual(k([g('-++++')]), k([g('++c++')])); assert.deepEqual(k([g('s++++')]), k([g('+-+++')])); // the two pairs one copy cannot tell apart
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const p = arr(X.generate(M.rng(seedOf(4)), 'find')), e1 = []; p.options[0] = { ...p.options[0], key: { 'I-': 'Oc', Oc: 'I-', Is: 'P-', 'P-': 'Is' }[p.answer] || 'zz' }; recheck(p, 'planted', e1); assert.ok(e1.length);
  const q = arr(X.generate(M.rng(5), 'diploid')), e2 = []; q.key.Z[0] = 1 - q.key.Z[0]; recheck(q, 'planted', e2); assert.ok(e2.length);
  const m = arr(X.generate(M.rng(6), 'make')), e3 = []; m.ways++; recheck(m, 'planted', e3); assert.ok(e3.length);
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /predict/.test(e)));
});

test('the problems vary: over 60 different of each type that can, in 300 seeds', () => {
  for (const [t, least] of [['predict', 60], ['diploid', 150], ['find', 60], ['twin', 60], ['make', 80]]) {
    const s = new Set(); for (let i = 1; i <= 300; i++) { const p = X.generate(M.rng(seedOf(i)), t); s.add(JSON.stringify([p.cells, p.sugars, p.f, (p.options || []).map(o => o.key)])); }
    assert.ok(s.size >= least, `${t}: ${s.size}`);
  }
});

test('a stem and its answers agree, and every reason belongs to the copy it names', () => {
  for (let i = 1; i <= 300; i++) assert.ok(!arr(X.generate(M.rng(seedOf(i)), 'twin')).options.some(o => o.key === 'wt'), '"one mutation" never offers the wild type');
  const p = { type: 'diploid', cells: [g('+-+++'), g('+++++')], key: { Z: [0, 1], Y: [0, 1] } }, w = X.check(p, { Z: [1, 1], Y: [0, 1] }).why[0];
  assert.match(w, /promoter broken.* on the chromosome; repressor on the operator.* on the F′/);
  for (let i = 1; i <= 300; i++) { const q = arr(X.generate(M.rng(seedOf(i)), 'predict')), c = q.cells[0]; assert.equal(/promoter is broken/.test(q.solution[1]), c.P === '-'); if (c.P === '+' && c.O === 'c') assert.match(q.solution[1], /no repressor can bind/); }
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'lac-operon.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'lac-operon');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio);
});
