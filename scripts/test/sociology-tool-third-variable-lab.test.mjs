/* Third Variable Lab (Sociology): its percents against eighty people counted one by one, its sentence, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, tally, verdictOf, seedOf } from '../lib/sociology-tool-checks/third-variable-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('third-variable-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'third-variable-lab.json'), 'utf8'));
const mixes = [5, 10, 15, 20, 25, 30, 35], at = (c, a) => ({ a, b: 40 - a, r: c.st.r });

test('every case at every mix: the people counted one by one give the percents and the gaps', () => {
  for (const c of X.CASES) for (const a of mixes) {
    const st = at(c, a), t = tally(X, st), R = X.read(st); assert.equal(t.P.length, 80); assert.equal(t.pick(1, '').n, 40); assert.equal(t.pick('', 1).n, 40); assert.equal(t.pick(1, 1).n, a);
    for (const x of [0, 1]) for (const z of [0, 1]) assert.equal(t.pc(x, z), c.st.r[x][z]);
    assert.ok(Math.abs(t.out - R.out) < 1e-9); assert.equal(t.in(0), R.ins[0]); assert.equal(R.verdict, verdictOf(t.out, t.in(0)));
  }
});

test('the five cases end in five ways', () => { for (const c of X.CASES) assert.equal(X.read(c.st).verdict, c.id); assert.equal(X.gapOut(X.CASES[0].st), 20); });

test('moving the mix changes who is where, never what a person who stays has said', () => {
  for (const c of X.CASES) for (let i = 1; i < mixes.length; i++) { const p = X.people(at(c, mixes[i - 1])), q = X.people(at(c, mixes[i])); assert.equal(p.filter((u, j) => u.x !== q[j].x).length, 10); p.forEach((u, j) => { assert.equal(u.z, q[j].z); if (u.x === q[j].x) assert.equal(u.y, q[j].y); }); }
});

test('the sentence says what the people show, for every case, mix and view', () => {
  for (const c of X.CASES) for (const a of mixes) for (const did of [false, true]) {
    const st = at(c, a), t = tally(X, st), e = t.in(0), o = X.plain(X.line(c, st, false, did)), h = X.plain(X.line(c, st, true, did)); assert.doesNotMatch(o + h, /NaN|undefined|\[|—/);
    assert.ok(o.includes(`${X.pc(t.pc(1, ''))} of the ${c.x1}`) && o.includes(`${X.pc(t.pc(0, ''))} of the ${c.x0}`), o); if (a !== 20) assert.match(o, new RegExp(`${a} of 40 .* ${40 - a} of 40`));
    if (did) { assert.match(h, e ? new RegExp(`still ${e} points`) : /still no gap/); continue; }
    assert.match(h, { gone: /is gone/, less: /shrank from/, more: /grew from/, turned: /turned round/, hidden: /appears/, same: e ? /still \d+ points/ : /no gap/ }[verdictOf(t.out, e)]);
  }
});

test('no look goes with a crowd, a ticket or a flag', () => {
  const look = p => (p.id * 7 + (p.id >= 40 ? 5 : 0)) % 24, who = k => [[0, 1, 2, 3, 4, 5], [3, 4, 5, 1, 0, 2], [1, 5, 3, 0, 2, 4], [5, 1, 0, 3, 4, 2]][Math.floor(k / 6)][k % 6]; // as drawn
  for (const c of X.CASES) for (const v of ['x', 'z', 'y']) { const P = X.people(c.st); for (let w = 0; w < 6; w++) { const L = P.filter(p => who(look(p)) === w), s = L.filter(p => +p[v] === 1).length / L.length, all = P.filter(p => +p[v] === 1).length / 80; assert.ok(L.length >= 10 && Math.abs(s - all) < 0.27, `${c.id} ${v} look ${w}: ${s} of ${L.length}, all ${all}`); } }
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['35', 35], ['35%', 35], ['−20 points', -20], ['20 points behind', -20], ['minus 5', -5], ['14/40', 35], ['47,5', 47.5], ['10 percentage points', 10]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('a lot'))); });

test('depth: over a thousand different problems of four kinds, hundreds of the two in words', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.st, p.after, (p.options || []).map(o => o.t).sort()])); } console.log(t.value, seen.size); assert.ok(seen.size >= (['third', 'story'].includes(t.value) ? 500 : 1000), `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
