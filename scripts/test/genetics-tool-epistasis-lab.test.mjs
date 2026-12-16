/* Epistasis Lab: its model (genetics/assets/tools/math/epistasis-lab.js) against a full enumeration of eggs and pollen
   walked along every pathway, and its validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, expect, grow, groups, six, GENOS, seedOf } from '../lib/genetics-tool-checks/epistasis-lab.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, model: X } = runtime('epistasis-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'epistasis-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)); // out of the vm realm
const sorted = o => Object.fromEntries(Object.entries(o).sort());

test('every pathway with every pair of parents matches full enumeration', () => {
  let n = 0;
  for (const [mid, end] of [['yellow', 'orange'], ['yellow', 'red'], ['pink', 'red'], ['yellow', 'pink']]) for (const c of six(mid, end)) {
    for (const g of GENOS) assert.equal(X.color(c, ...g), grow(c, ...g), `${c.job} ${c.mid} ${g}`);
    for (const P of GENOS) for (const Q of GENOS) {
      n++;
      assert.deepEqual(arr(X.weights(P, Q)), groups(P, Q));
      assert.deepEqual(sorted(arr(X.shares(c, P, Q))), sorted(expect(c, P, Q)), `${c.job} ${c.mid} ${P} x ${Q}`);
      // the boxes on the page: every group once, in a box of its own color, adding up
      const w = arr(X.parts(P, Q)), cl = arr(X.classes(c, w));
      assert.deepEqual(cl.flatMap(k => k.groups).sort(), [0, 1, 2, 3].filter(i => w[i]));
      for (const k of cl) { assert.equal(k.n, k.groups.reduce((s, i) => s + w[i], 0)); for (const i of k.groups) assert.equal(grow(c, i < 2 ? 1 : 0, i % 2 ? 0 : 1), k.col); }
      assert.equal(new Set(cl.map(k => k.col)).size, cl.length);
    }
  }
  assert.equal(n, 4 * 6 * 81);
});

test('the known ratios come out of their causes, selfed and testcrossed', () => {
  const r = (c, Q) => arr(X.classes(c, X.parts([1, 1], Q))).map(k => `${k.n} ${k.col}`).join(' : '), [n, nw, s, b, bw, o] = six('yellow', 'orange');
  assert.equal(r(n, [1, 1]), '9 orange : 3 yellow : 4 white');
  assert.equal(r(nw, [1, 1]), '9 orange : 7 white');
  assert.equal(r(s, [1, 1]), '15 orange : 1 white');
  assert.equal(r(b, [1, 1]), '12 white : 3 orange : 1 yellow');
  assert.equal(r(bw, [1, 1]), '13 white : 3 orange');
  assert.equal(r(o, [1, 1]), '9 orange : 3 yellow : 3 pink : 1 white');
  assert.deepEqual([n, nw, s, b, bw, o].map(c => r(c, [0, 0]).replace(/[a-z ]/g, '')), ['1:1:2', '1:3', '3:1', '2:1:1', '3:1', '1:1:1:1']);
});

test('the words under the picture agree with the plant', () => {
  for (const c of six('yellow', 'orange')) for (const a of [0, 1]) for (const b of [0, 1]) {
    const l = arr(X.chain(c, a, b)), col = grow(c, a, b), t = l.map(x => x.t).join(' | ');
    assert.equal(l.at(-1).t, `${col} flower`);
    if (!(c.job === 'block' && b)) assert.equal(/no enzyme A/.test(t), !a, t);
    // a gene whose step the pathway never reaches changes nothing, so it is not named when it is broken
    if (!(c.job === 'next' && !a)) assert.equal(/no enzyme B|no blocker|no enzyme A or B/.test(t), !b, t);
    assert.ok(X.why(c, (a ? 0 : 2) + (b ? 0 : 1)).includes(col) || c.job === 'own', t);
  }
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, every pathway is asked, and planted mistakes are caught', () => {
  for (const t of X.TYPES) {
    assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
    const seen = new Set(); for (let i = 0; i < 200; i++) seen.add(X.key(X.generate(M.rng(seedOf(i)), t.value).c));
    assert.equal(seen.size, 6, t.value);
  }
  const p = X.generate(M.rng(seedOf(3)), 'ratio'), errs = [];
  recheck({ ...p, key: arr(p.key).map((x, i) => x + (i ? 0 : 1)) }, 'planted', errs);
  const q = X.generate(M.rng(seedOf(3)), 'parent'), e2 = [];
  recheck({ ...q, B: GENOS.find(g => String(g) !== String(q.B)) }, 'planted', e2);
  assert.ok(errs.length && e2.length);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
});

test('a wrong answer is told what is wrong', () => {
  const c = { job: 'next', mid: 'yellow', end: 'orange' }, p = { type: 'ratio', c, cols: ['orange', 'yellow', 'white'], key: [9, 3, 4], w: [9, 3, 3, 1], A: [1, 1], B: [1, 1] };
  assert.match(X.gradeRatio(p, [9, 4, 3]).why[0], /1 <i>aa bb<\/i> plant/);
  assert.match(X.gradeRatio(p, [9, 6, 1]).why[0], /3 <i>aa B_<\/i> plants/);
  assert.ok(X.gradeRatio(p, [9, null, 4]).blank);
  assert.ok(X.gradeRatio(p, [0.5625, 0.1875, 0.25]).ok);
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'epistasis-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'epistasis-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio);
});

test('a ratio typed as rounded decimals or percents is right, whole parts must be exact', () => {
  const p = { c: { job: 'same', mid: 'white', end: 'orange' }, A: [1, 1], B: [1, 1], w: [9, 3, 3, 1], cols: ['orange', 'white'], key: [15, 1] };
  for (const l of [[15, 1], [30, 2], [0.94, 0.06], [94, 6], [15 / 16, 1 / 16]]) assert.equal(X.gradeRatio(p, l).ok, true, l.join(':'));
  for (const l of [[16, 1], [14, 2], [14, 1], [0.92, 0.08], [1, 15]]) assert.equal(X.gradeRatio(p, l).ok, false, l.join(':'));
});

test('each count in "Find gene B\'s job" rounds to its part of 16', () => {
  for (let s = 1; s <= 200; s++) {
    const p = X.generate(M.rng(s), 'job'), sh = X.shares(p.c, p.A, p.B);
    for (const k of Object.keys(sh)) assert.equal(Math.round(p.counts[k] * 16 / p.N), sh[k], 'seed ' + s);
  }
});
