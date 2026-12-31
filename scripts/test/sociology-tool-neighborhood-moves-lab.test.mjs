/* Neighborhood Moves Lab: its towns and moves followed one by one with neighbors counted by distance, what wishes and closed doors do on average, its
   sentences, its facts about US cities, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, seedOf, alike, near8, xy, flagOf } from '../lib/sociology-tool-checks/neighborhood-moves-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('neighborhood-moves-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'neighborhood-moves-lab.json'), 'utf8')), plain = x => JSON.parse(JSON.stringify(x)), CLEAN = /NaN|undefined|\[|—| {2}/;
const share = pos => { let s = 0, n = 0; pos.forEach((j, h) => { const [a, k] = alike(pos, j, h); if (k) { s += a / k; n++; } }); return s / n; }, content = (pos, h, w) => { const [a, n] = alike(pos, pos[h], h); return !n || a * 10 >= Math.round(w * 10) * n; };

test('neighbors: the houses around, by distance, and the share is counted from them', () => { for (let j = 0; j < 144; j++) { const [a, b] = xy(j); assert.deepEqual(plain(X.NB[j]).sort((p, q) => p - q), [...Array(144).keys()].filter(k => k !== j && Math.abs(xy(k)[0] - a) <= 1 && Math.abs(xy(k)[1] - b) <= 1)); } const t = plain(X.town(3)); assert.ok(Math.abs(X.share(t) - share(t)) < 1e-9); assert.equal(near8(t, t[0], 0).includes(0), false); });

test('wishes: only a household with too few like neighbors moves, into an empty house, and at the end all are content', () => {
  for (const w of plain(X.WANTS)) for (let s = 1; s <= 12; s++) { const r = plain(X.wishRun(s, w)), pos = r.start.slice(); for (const m of r.moves) { assert.equal(pos[m.h], m.from); assert.ok(!content(pos, m.h, w)); assert.ok(!pos.includes(m.to)); pos[m.h] = m.to; } assert.ok(pos.every((j, h) => content(pos, h, w)), `want ${w} town ${s}`); assert.equal(new Set(pos).size, 126); }
});

test('mild wishes divide a town far more than anyone asked for; no wishes leave it as it is', () => {
  const avg = w => { let a = 0; for (let s = 1; s <= 60; s++) a += X.share(X.at(X.wishRun(s, w), 1e9)) / 60; return a; }; const v = plain(X.WANTS).map(avg); console.log('end share', v.map(x => x.toFixed(2)).join(' ')); assert.ok(Math.abs(v[0] - 0.5) < 0.02); assert.ok(v[3] > 0.72 && v[3] < 0.8); assert.ok(v[5] > 0.84); v.forEach((x, i) => assert.ok(!i || x > v[i - 1]));
  const g = X.wishRun(4, 0, 'sorted'); assert.equal(g.moves.length, 0); assert.ok(X.share(g.start) > 0.7);
});

test('a closed door: every move is allowed by the rule of that year', () => {
  for (const door of ['none', 'law', 'deed', 'loan']) for (const end of ['stays', 'ends', 'gap']) for (let s = 1; s <= 8; s++) {
    const r = plain(X.yearRun(s, door, end)), pos = r.start.slice(); assert.equal(r.upto.length, 41); let y = 0;
    r.moves.forEach((m, i) => { while (i >= r.upto[y + 1]) y++; assert.equal(pos[m.h], m.from); assert.ok(!pos.includes(m.to)); const oak = xy(m.to)[0] > 7, on = end === 'stays' || y < 20; if (on && oak && flagOf(m.h) === 'orange' && door !== 'none') assert.ok(door === 'deed' && y < 12, `${door} ${end} year ${y}`); pos[m.h] = m.to; }); assert.deepEqual(plain(X.at(r, 1e9)), pos);
  }
});

test('what the rules do on average: all divide the town, lenders most; without a rule it stays mixed; the money gap keeps the map', () => {
  const at = (d, e, y) => { let a = 0; for (let s = 1; s <= 60; s++) { const r = X.yearRun(s, d, e); a += X.share(X.at(r, r.upto[y])) / 60; } return a; };
  assert.ok(Math.abs(at('none', 'stays', 40) - 0.5) < 0.02); for (const d of ['law', 'deed', 'loan']) assert.ok(at(d, 'stays', 40) > 0.72); assert.ok(at('loan', 'stays', 20) > at('law', 'stays', 20) + 0.05); assert.ok(at('law', 'ends', 40) < 0.55); assert.ok(at('loan', 'gap', 40) > at('loan', 'ends', 40) + 0.08);
});

test('the sentences carry the numbers of the picture', () => {
  for (const w of plain(X.WANTS)) for (const from of ['mixed', 'sorted']) for (let s = 1; s <= 10; s++) { const r = X.wishRun(s, w, from), n = r.moves.length; for (const m of [0, Math.floor(n / 2), n]) { const p = X.at(r, m), l = X.plain(X.lineWish(w, from, m, n, X.share(r.start), X.share(p), X.unhappy(p, w).length)); assert.doesNotMatch(l, CLEAN); if (m || !w) assert.ok(l.includes(X.pct(X.share(p))), l); } }
  for (const d of ['none', 'law', 'deed', 'loan']) for (const e of ['stays', 'ends', 'gap']) { const r = X.yearRun(1, d, e); for (let t = 0; t <= 40; t++) { const v = X.share(X.at(r, r.upto[t])), l = X.plain(X.lineYears(d, e, t, 0.5, v, X.share(X.at(r, r.upto[20])))); assert.doesNotMatch(l, CLEAN); if (t) assert.ok(l.includes(X.pct(v)), l); assert.equal(/The rule ended/.test(l), d !== 'none' && e !== 'stays' && t > 20); } }
  assert.match(X.REAL.law, /1910.*1917/); assert.match(X.REAL.deed, /1948/); assert.match(X.REAL.loan, /1934 into the 1960s/); assert.match(X.REAL.ended, /1968.*73 in 1980 and 55 in 2020/);
});

test('the index of dissimilarity: the lesson’s town, and the ends of the scale', () => { assert.ok(Math.abs(X.dissim([70, 20, 10], [20, 30, 50]) - 50) < 1e-9); assert.equal(X.dissim([5, 5], [20, 20]), 0); assert.equal(X.dissim([9, 0], [0, 4]), 100); });

test('answers are read forgivingly', () => { for (const [s, v] of [['32%', 32], ['32 points', 32], ['3/8', 37.5], ['3 of 8', 37.5], ['2,5', 2.5], ['4 neighbors', 4], ['about 12 households', 12]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('a lot'))); });

test('depth: over a thousand different problems of every kind', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.table, p.mark, p.seed && p.pos ? p.seed : 0, (p.options || []).map(o => o.t).sort()])); } console.log(t.value, seen.size); assert.ok(seen.size >= 1000, `${t.value}: ${seen.size}`); } });

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
