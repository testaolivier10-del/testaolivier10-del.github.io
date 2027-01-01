/* Positive Screen Lab: its counts against the published predictive values, the worked problem in the notes, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, real, seedOf, JUDGE, RISK } from '../lib/developmentalpsychology-tool-checks/positive-screen-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('positive-screen-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'developmentalpsychology', 'data', 'tools', 'positive-screen-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('predictive values for trisomy 21 match American Family Physician 2020, tables 3 and 4', () => {
  [[20, 68, 1.3], [25, 71, 1.6], [30, 78, 2.3], [35, 89, 5.5], [40, 97, 19.1]].forEach(([age, cf, old]) => { near(X.town({ cond: 't21', age, test: 'cf' }).ppv * 100, cf, 0.6, `cf ${age}`); near(X.town({ cond: 't21', age, test: 'old' }).ppv * 100, old, 1, `old ${age}`); });
});
test('the worked problem in the notes: 1,163 affected at 40, 1,160 found, 40 false alarms, 96.7%', () => { const o = X.town({ cond: 't21', age: 40, test: 'cf' }); assert.deepEqual([o.has, o.not, o.tp, o.fp], [1163, 98837, 1160, 40]); near(o.ppv, 0.967, 0.0005); });
test('every table age counted again group by group, for all conditions and both tests', () => { for (const cond of Object.keys(RISK)) for (const age of X.AGES) for (const old of cond === 't21' ? [false, true] : [false]) { const o = X.town({ cond, age, test: old ? 'old' : 'cf' }), t = real(cond, age, old); for (const k of Object.keys(t)) assert.equal(o[k], t[k], `${cond} ${age} ${k}`); assert.equal(o.pos + o.neg, 100000); } });
test('between the table ages the condition only gets more common, and so does the share that is real', () => {
  for (const cond of Object.keys(RISK)) for (let a = 21; a <= 40; a++) { assert.ok(X.oneIn(cond, a) < X.oneIn(cond, a - 1)); assert.ok(X.exact({ cond, age: a, test: 'cf' }) > X.exact({ cond, age: a - 1, test: 'cf' })); const o = X.town({ cond, age: a, test: 'cf' }); near(o.fp, 40, 0.5); }
});
test('Dalia, 27, of the notes: roughly seven in ten', () => near(X.town({ cond: 't21', age: 27, test: 'cf' }).ppv, 0.72, 0.03));
test('the line under the picture is whole at every setting, carries the counts and judges nothing', () => {
  for (const cond of Object.keys(RISK)) for (let age = 20; age <= 40; age++) for (const t of cond === 't21' ? ['cf', 'old'] : ['cf']) for (const res of ['pos', 'neg']) for (const did of [null, { age: 30 }, { cond: 't18' }]) { const st = { cond, age, test: t, res }, o = X.town(st), s = plain(X.line(st, did)); assert.doesNotMatch(s, /undefined|NaN|[[\]|→]/); assert.doesNotMatch(s, JUDGE); assert.ok(s.length < 210, s); if (res === 'pos') assert.ok(s.includes(X.n0(o.tp)) && s.includes(X.n0(o.fp)) && s.includes(X.of100(o.ppv)), s); else assert.match(s, /not rule it out/); }
  for (const id of X.STEPS) for (let w = 10; w <= 22; w++) { const s = plain(X.line2(id, w)); assert.doesNotMatch(s, /undefined|[[\]|]/); assert.doesNotMatch(s, JUDGE); assert.equal(/too early|too late/.test(s), !X.open(id, w)); }
});
test('week 14 lies between CVS and amniocentesis', () => { assert.deepEqual([13, 14, 15].map(w => [X.open('cvs', w), X.open('amnio', w)]), [[true, false], [false, false], [false, true]]); });
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['1,160', 1160], ['about 71%', 71], ['96/136', 96 / 136], ['0,5', 0.5], ['40 people', 40], ['20 of 100', 20]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('few'))); const p = X.generate(M.rng(5), 'share'); assert.ok(X.check(p, `${p.o.tp}/${p.o.pos}`).ok); });
test('how many different problems there are', () => { const least = { count: 700, share: 700, term: 300, group: 60, neg: 200, next: 300, make: 90 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) seen.add(X.generate(M.rng(seedOf(i)), t.value).text); assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
