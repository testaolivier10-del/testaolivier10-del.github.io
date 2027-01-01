/* Gill Flow Lab: the closed equations against a stepwise integration, the notes' example, the measured trout, the line under the
   picture for every setting, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/generalbiology-tool-checks/_shared.mjs';
import { check, own, seedOf } from '../lib/generalbiology-tool-checks/gill-flow-lab.mjs';
import { ROOT, loadMap } from '../lib/generalbiology-build.mjs';

const { M, model: X } = runtime('gill-flow-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'generalbiology', 'data', 'tools', 'gill-flow-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
const all = f => { for (const opp of [true, false]) for (let r = 0.5; r <= 4; r += 0.5) for (let len = 20; len <= 100; len += 10) f({ opp, r, len }); };

test('the closed equations agree with a stepwise integration at every setting', () => all(o => { const a = X.out(o), b = own(o.opp, o.r, o.len / 25); near(a.blood, b.blood, 2e-4, JSON.stringify(o)); near(a.water, b.water, 2e-4, JSON.stringify(o)); }));
test('equal streams: 80% against 50% on a full plate; 44% against 40% on a short one', () => { near(X.out({ opp: true, r: 1, len: 100 }).blood, 0.8, 1e-9); near(X.out({ opp: false, r: 1, len: 100 }).blood, 0.5, 0.001); near(X.out({ opp: true, r: 1, len: 20 }).blood, 0.444, 0.001); near(X.out({ opp: false, r: 1, len: 20 }).blood, 0.399, 0.001); near(X.out({ opp: true, r: 1, len: 50 }).blood, 0.667, 0.001); near(X.out({ opp: false, r: 1, len: 50 }).blood, 0.491, 0.001); });
test('the figure in the notes: opposite, a difference of 10 all along, blood leaves with 90', () => { const n = X.solve(true, 1, 0.9); near(n, 9, 1e-6); for (const x of [0, 0.3, 1]) { const q = X.profile({ opp: true, r: 1, n }, x); near(q.w - q.b, 0.1, 1e-6); } });
test('a trout at rest: blood nearly full, water gives up about a quarter to a third', () => { const q = X.out(X.PRESETS.find(p => p.id === 'rest')); assert.ok(q.blood > 0.95 && q.taken > 0.2 && q.taken < 0.35, JSON.stringify(q)); });
test('nothing is lost: the blood gains what the water gives, and crossing never turns around', () => all(o => { const q = X.out(o); near(q.blood, o.r * (1 - q.water), 1e-9); const e = X.profile(o, 0), f = X.profile(o, 1); near(e.w, 1, 1e-9); near(o.opp ? e.b : f.b, q.blood, 1e-9); near(o.opp ? f.b : e.b, 0, 1e-9); near(f.w, q.water, 1e-9); for (let x = 0; x <= 1; x += 0.1) { const z = X.profile(o, x); assert.ok(z.w >= z.b - 1e-12); } }));
test('opposite is never worse than the same way, and the same way never passes r / (1 + r)', () => all(o => { if (!o.opp) return; const s = X.out({ ...o, opp: false }).blood; assert.ok(X.out(o).blood >= s); assert.ok(s <= o.r / (1 + o.r) + 1e-12); }));
test('the line under the picture is whole for every setting', () => { for (const leg of [0, 1]) all(o => { const q = X.out(o), stops = []; for (let i = 0; i <= 40; i++) { const z = X.profile(o, i / 40); if (!o.opp && z.w - z.b < 0.03) { stops.push(i / 40); break; } } const t = plain(X.line({ ...o, leg }, { blood: q.blood, water: q.water, stop: stops[0] ?? null })); assert.doesNotMatch(t, /undefined|NaN|[[\]|→—]|wants|-\d/); assert.ok(t.length < 200, t); if (!leg) assert.ok(t.includes(`${Math.round(q.blood * 100)}% full`), t); }); });
test('typed numbers are read forgivingly', () => { for (const [s, v] of [['45%', 45], ['about 45 percent', 45], ['27,5 °C', 27.5], ['12 degrees', 12], ['.5', 0.5]]) near(X.readNum(s), v, 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('more'))); });
test('every kind of problem has hundreds of different ones', () => { for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify(p.start || '')); } assert.ok(seen.size >= 900, `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
