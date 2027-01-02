/* Two Draws Lab: its town and its studies counted person by person, what each door does over many studies, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, recount, avg, seedOf } from '../lib/intropsychology-tool-checks/two-draws-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('two-draws-lab'), P = [...X.town()];
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), sd = l => Math.sqrt(avg(l.map(x => (x - avg(l)) ** 2)));
const runs = (f, i, n, k = 400) => { const r = M.rng(99); return Array.from({ length: k }, () => X.study(f, i, n, r)); };

test('the town: 120 people, keenness with mean 0 and SD 1, and the course adds exactly 4 on average', () => {
  assert.equal(P.length, 120); near(avg(P.map(p => p.m)), 0, 1e-9); near(sd(P.map(p => p.m)), 1, 1e-9); near(avg(P.map(p => p.y1 - p.y0)), 4, 1e-9);
  for (const p of P) near(p.y1 - p.y0, 4 + 3 * p.m, 1e-9); near(sd(P.map(p => p.y0 - 50 - 4 * p.m)), 2, 0.3);
});

test('every study counted again: heads, averages, and found = town + who came in + who went where', () => {
  for (const f of ['hat', 'self']) for (const i of ['hat', 'self']) for (const n of [60, 10]) for (const o of runs(f, i, n, 60)) { const q = recount(P, o); assert.equal(q.n, n); assert.equal(o.course.length, n / 2); near(q.found, o.found, 1e-9); near(q.these, o.these, 1e-9); near(o.found, 4 + o.who + o.where, 1e-9); }
});

test('each hat mends its own door and not the other', () => {
  const m = (f, i, k) => avg(runs(f, i, 60).map(o => o[k]));
  for (const i of ['hat', 'self']) { near(m('hat', i, 'who'), 0, 0.06); assert.ok(m('self', i, 'who') > 1.5); }
  for (const f of ['hat', 'self']) { near(m(f, 'hat', 'where'), 0, 0.2); assert.ok(m(f, 'self', 'where') > 4); }
  near(m('hat', 'hat', 'found'), 4, 0.25);
});

test('tiny groups are right on average and far off one by one', () => { const a = runs('hat', 'hat', 60).map(o => o.found), b = runs('hat', 'hat', 10).map(o => o.found); near(avg(b), 4, 0.6); assert.ok(sd(b) > 2 * sd(a), `${sd(b)} ${sd(a)}`); });

test('changing only the inner door keeps the people inside', () => { const r = M.rng(4), o = X.study('self', 'self', 60, r), q = X.study('self', 'hat', 60, r, o.inside); assert.deepEqual([...q.inside].sort(), [...o.inside].sort()); near(q.these, o.these, 1e-9); });

test('the line under the picture names the gap and never credits the wrong door', () => {
  for (const f of ['hat', 'self']) for (const i of ['hat', 'self']) for (const n of [60, 10]) { const o = runs(f, i, n, 1)[0], t = X.sentence(o); assert.ok(t.includes(X.f1(o.found)), t); assert.doesNotMatch(t, /NaN|undefined/); if (n === 60) assert.equal(/comes from the course/.test(t), i === 'hat', t); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['2.4', 2.4], ['−0,6', -0.6], ['+ 3.1 points', 3.1], ['.5', 0.5]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('more'))); });

test('every kind of problem has many different ones', () => {
  const least = { doors: 1000, draws: 80, conclude: 80, flaw: 400, fix: 120, read: 700 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (t.value === 'doors' ? [...p.pic.study.course].join() : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'two-draws-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
