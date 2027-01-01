/* Pool Lab: the notes' lake, each place against small steps with separate code, the slow falls, the sources' numbers, the sentences against the state,
   and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/ecology-tool-checks/_shared.mjs';
import { check, leak, seedOf } from '../lib/ecology-tool-checks/pool-lab.mjs';
import { ROOT, loadMap } from '../lib/ecology-build.mjs';

const { M, model: X } = runtime('pool-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'ecology', 'data', 'tools', 'pool-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const KS = Object.keys(X.PLACES);

test('the lake of the notes: 600,000 m3 over 240,000 m3 a year is 2.5 years; 13.5% of a tracer is left after 5', () => { const p = X.PLACES.lake; near(p.S0 / p.I0, p.T, 1e-9); near(X.step(100, 0, p.T, 5), 13.5, 0.05); near(X.step(100, 0, p.T, p.T), 36.8, 0.05); });

test('the air: the numbers of the Global Carbon Budget 2025 give the pool and the residence time', () => { const p = X.PLACES.air; near((425.6 - 278) * p.ppm, p.S0, 0.1); near(278 * p.ppm, p.base, 0.1); near(p.S0 / p.T, 2.4 + 3.2, 0.01); near((p.I0 - p.S0 / p.T) / p.ppm, 2.5, 0.1); });

test('the forest floor is steady at the start, in the cool forest', () => { const p = X.PLACES.litter; near(p.S0 / p.T, p.I0, 1e-9); });

test('one step is exact: against small steps, filling, draining, dry, with the switch on and off', () => {
  for (const k of KS) for (const on of [false, true]) { const p = X.PLACES[k], T = X.Tof(k, on); for (const I of [0, p.I0 / 2, p.Imax]) for (const f of [0.2, 1, 3]) near(X.step(p.S0, I, T, f * T), leak(p.S0, () => I, T, f * T), p.S0 * 1e-4, k); }
});

test('a slow fall is exact too, also after the inflow has run dry, and the pool is highest where in meets out', () => {
  for (const k of KS) {
    const p = X.PLACES[k], f = p.fall, dry = f.from / f.g; for (const t of [0.3 * dry, 0.9 * dry, dry + p.T]) near(X.ramp(p.S0, f.from, f.g, p.T, t), leak(p.S0, u => Math.max(0, f.from - f.g * u), p.T, t, 20000), p.S0 * 1e-3, k);
    const tp = X.peakTime(p.S0, f.from, f.g, p.T), S = X.ramp(p.S0, f.from, f.g, p.T, tp); near(S / p.T, f.from - f.g * tp, 1e-6 * p.I0); for (const d of [-0.2, 0.2]) assert.ok(X.ramp(p.S0, f.from, f.g, p.T, tp + d * p.T) < S);
    assert.ok(tp > 0.05 * p.win && tp < 0.5 * p.win, `${k}: turns in view, year ${tp}`); assert.ok(f.from - f.g * tp < 0.9 * f.from, 'the inflow is well down by then');
  }
});

test('the ranges hold: no steady pool is larger than its picture', () => { for (const k of KS) { const p = X.PLACES[k]; if (k !== 'air') assert.ok(p.Imax * p.T <= p.Smax + 1e-9, k); else assert.ok(X.step(p.S0, p.Imax, p.T, p.win) <= p.Smax + 60, 'air within its chart'); } });

test('the sentence says what the numbers do', () => {
  for (const k of KS) { const p = X.PLACES[k], o = { S: p.S0, T: p.T, on: false, dir: '' };
    for (const dir of ['', 'up', 'dn']) for (const st of ['up', 'dn', 'eq']) { const t = X.say(k, { ...o, st, dir, I: p.I0 }); assert.doesNotMatch(t, /NaN|undefined|null/); if (st === 'up') assert.match(t, /rises|thicker|climbs/); if (st === 'dn') assert.match(t, /falls|thinner|drops/); if (st === 'eq') assert.match(t, /equal/); }
    assert.match(X.say(k, { ...o, st: 'up', dir: 'dn', I: p.I0 }), /You cut .* still /); assert.match(X.say(k, { ...o, run: 'sum', st: 'dn', tp: 3.2, I: 1 }), /until year 3/); assert.ok(X.say(k, { ...o, start: true, st: 'eq', I: p.I0 })); }
  assert.match(X.say('lake', { st: 'eq', dir: 'up', I: 360, T: 2.5, S: 900 }), /900,000 m³\]\]: 360,000 a year × 2\.5 years/);
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['600,000 m³', 600000], ['600 000', 600000], ['0.6 million', 600000], ['1,200,000', 1200000], ['2.5 years', 2.5], ['2,5', 2.5], ['5/2', 2.5], ['6e5', 600000], ['6 x 10^5', 600000], ['37%', 37], ['.4', 0.4], ['−40', -40]]) near(X.readNum(s), v, 1e-6, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has hundreds of different ones, and no choice is favored', () => {
  for (const t of X.TYPES) { const seen = new Set(), keys = {}; for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.todo + JSON.stringify([p.I, p.O, p.table])); if (p.options) { const j = p.options.findIndex(o => o.key === p.answer); keys[j] = (keys[j] || 0) + 1; } } assert.ok(seen.size >= 500, `${t.value}: ${seen.size}`); for (const j in keys) assert.ok(keys[j] < 1500 * 0.62, `${t.value} ${JSON.stringify(keys)}`); console.log(t.value, seen.size, JSON.stringify(keys)); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
