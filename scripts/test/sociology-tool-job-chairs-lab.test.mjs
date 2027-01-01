/* Job Chairs Lab: its model against jobs handed out one by one and against the largest matching, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, seat, best, seedOf } from '../lib/sociology-tool-checks/job-chairs-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('job-chairs-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'job-chairs-lab.json'), 'utf8'));
const plain = x => JSON.parse(JSON.stringify(x));

test('every town: the counts, the people on the bench and the most jobs any matching could fill', () => {
  for (let J = 8; J <= 22; J++) for (let c = 0; c <= Math.min(12, J); c++) for (let T = 0; T <= 20; T += 1) {
    const tr = plain(M.shuffle(M.rng(J * 1000 + c * 50 + T), [...Array(20).keys()])).slice(0, T).sort((a, b) => a - b), h = X.hall(J, c, T), q = seat(J, c, tr), w = plain(X.place(J, c, tr));
    assert.deepEqual([h.left, h.empty, h.filled], [q.left.length, q.empty, q.filled], `${J} ${c} ${T}`); assert.deepEqual(w.left, q.left); assert.equal(best(J, c, tr), h.filled);
    assert.equal(h.least + h.fit, h.left); assert.equal(new Set([...w.cert, ...w.open, ...w.left]).size, 20); assert.ok(w.cert.every(p => tr.includes(p)));
  }
});

test('the two cases of the plan: training changes who, or how many', () => {
  for (const T of [0, 4, 8]) assert.equal(X.hall(14, 0, T).left, 6);
  assert.deepEqual([2, 4, 6, 8, 10].map(T => X.hall(20, 8, T).left), [6, 4, 2, 0, 0]);
  const a = seat(14, 0, []).left, b = seat(14, 0, [a[0]]).left; assert.equal(a.length, b.length); assert.notDeepEqual(a, b); assert.ok(!b.includes(a[0]));
});

test('the sentence under the picture names the number on the sign, at rest and after every step', () => {
  for (let J = 8; J <= 22; J++) for (let c = 0; c <= 12; c++) for (let T = 0; T <= 12; T++) {
    const h = X.hall(J, c, T), n = l => (l === 0 ? /nobody is left out|Everyone has a job/ : new RegExp(`\\b${l}\\b`)); assert.match(X.plain(X.line(h)), h.left ? new RegExp(`\\b${h.left} (person is|people are) left out`) : /^Everyone has a job/); if (h.least && h.fit) assert.match(X.plain(X.line(h)), new RegExp(`: ${h.least} because .* and ${h.fit} more`));
    for (const [what, b] of [['train', X.hall(J, c, T + 1)], ['untrain', X.hall(J, c, Math.max(0, T - 1))], ['cert', X.hall(J, c + 1, T)], ['uncert', X.hall(J, Math.max(0, c - 1), T)]]) for (const moved of [true, false]) { const t = X.plain(X.after(h, b, moved, what)); assert.match(t, n(b.left), t); assert.doesNotMatch(t, /\[|NaN|undefined/); }
  }
});

test('nobody is left out or trained by look: the bench of the first town holds all six looks', () => {
  const ORDER = [[0, 1, 2, 3, 4, 5], [3, 4, 5, 1, 0, 2], [1, 5, 3, 0, 2, 4], [5, 1, 0, 3, 4, 2]], src = readFileSync(join(ROOT, 'sociology', 'assets', 'tools', 'job-chairs-lab.js'), 'utf8');
  assert.ok(src.includes(JSON.stringify(ORDER).replace(/,/g, ', ')), 'the order in the tool changed'); assert.equal(new Set(plain(X.place(14, 0, [])).left.map(p => ORDER[Math.floor(p / 6)][p % 6])).size, 6);
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['7', 7], [' 7 people ', 7], ['35%', 35], ['35 percent', 35], ['1 job', 1]]) assert.equal(X.readNum(s), v); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('some'))); });

test('every kind has hundreds of different problems', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.st || p.board)); } assert.ok(seen.size >= 1000, `${t.value}: ${seen.size}`); } });

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
