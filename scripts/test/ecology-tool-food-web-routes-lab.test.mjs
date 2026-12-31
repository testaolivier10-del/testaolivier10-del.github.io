/* Food Web Routes Lab: the route shares against a simulation in time, the measured swings it was set to, the sentences against the counts,
   the rule "routes that agree decide the sign" over random strengths, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { check, settle, seedOf, net, allRoutes } from '../lib/ecology-tool-checks/food-web-routes-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('food-web-routes-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'food-web-routes-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const each = f => { for (const id of Object.keys(X.PLACES)) X.PLACES[id].sp.forEach((k, s) => { for (const lev of [-1, 1]) for (const cut of id === 'lake' ? [0, 1, 2, 3, 4] : [1]) f(id, k, s, lev, cut); }); };

test('every setting of Explore: the shares of the routes add up to where the web settles in time', () => {
  each((id, k, s, lev, cut) => { const a = X.act(id, s, lev, cut), x = settle(a.web.e, s, lev * Math.log(3)); x.forEach((v, i) => near(a.x[i], v, 1e-6, `${id} ${k} ${lev} ${cut}`)); });
});

test('the swings from few to many that were set to measurements: kelp 12 times, foxes 10 times (1,312 to 133), skunks 17 times', () => {
  const swing = (id, s, i) => X.act(id, s, 1).n[i] / X.act(id, s, -1).n[i];
  near(swing('kelp', 0, 2), 12, 0.6); near(1 / swing('island', 0, 2), 1312 / 133, 1.2); near(swing('island', 0, 3), 17, 1);
});

test('the lake: the snail route wins below the middle, the pondweed route above it, and they cancel in the middle', () => {
  [1, 1, 0, -1, -1].forEach((sg, cut) => { const d = Math.round(X.act('lake', 0, 1, cut).n[3]) - 8; assert.equal(Math.sign(d), sg, `cut ${cut}: ${d}`); });
});

test('the sentence names the numbers of the picture and never says that something moves when its count stays', () => {
  each((id, k, s, lev, cut) => { const a = X.act(id, s, lev, cut), t = X.line(id, s, lev, cut); assert.doesNotMatch(t, /still|NaN|undefined/, t);
    for (const m of t.matchAll(/\[\[(up|dn)\|[^\]]*from (\d+) to (\d+)\]\]/g)) assert.ok(a.n.some((v, i) => a.web.n[i] === +m[2] && Math.round(v) === +m[3] && (m[1] === 'up') === (+m[3] > +m[2])), `${id} ${k} ${lev}: ${t}`); });
});

test('nobody is counted below zero, and the picture has room for every count', () => { each((id, k, s, lev, cut) => X.act(id, s, lev, cut).n.forEach((v, i) => assert.ok(v > 0 && Math.round(v) <= X.most(id)[i] && X.most(id)[i] <= 34))); });

test('routes that agree decide the sign, whatever the strengths; routes that disagree can go either way', () => {
  for (let i = 1; i <= 120; i++) {
    const r = M.rng(seedOf(i) + 5), p = X.generate(r, 'net'), a = p.web.sp[p.s], b = p.web.sp[p.to], v = net(p.web, a, b), seen = new Set(); let used = 0;
    for (let k = 0; k < 400 && used < 60; k++) { const w = X.webOf(p.web.sp, r); if (!X.settles(w.e)) continue; used++; const x = X.solve(w.e, p.s, 1)[p.to]; if (Math.abs(x) > 1e-6) seen.add(Math.sign(x)); }
    if (v !== 'both') assert.deepEqual([...seen], [v], `${a} on ${b}`);
  }
  let both = 0, all = 0; for (let i = 1; i <= 120; i++) { const r = M.rng(seedOf(i) + 9), p = X.generate(r, 'net'); if (p.key !== 'both') continue; all++; const seen = new Set(); for (let k = 0; k < 900; k++) { const w = X.webOf(p.web.sp, r); if (X.settles(w.e)) seen.add(Math.sign(X.solve(w.e, p.s, 1)[p.to])); } if (seen.size === 2) both++; } assert.equal(both, all);
});

test('answers are read forgivingly', () => { for (const [s, v] of [['54', 54], [' 54 wolves', 54], ['1,200', 1200], ['= 8', 8], ['108/2', 54]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no answer is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.web.sp.join() + p.text + p.path + (p.options && t.value === 'help' ? p.options.map(o => o.key).sort() : '')); keys[p.key] = (keys[p.key] || 0) + 1; } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); if (t.value === 'net' || t.value === 'type') assert.ok(Math.max(...Object.values(keys)) < 1500 * 0.5, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
