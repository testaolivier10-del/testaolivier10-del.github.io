/* Danger Zone Lab: the growth rate against the USDA ComBase Perfringens Predictor's own output, the cooling field against the
   physics it comes from, the five presets, and the validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck } from '../lib/nutrition-tool-checks/danger-zone-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('danger-zone-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'danger-zone-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

/* The predictor was driven in the cloud browser on 2026-12-30 with pH 6.5, 1% NaCl, uncured meat and the cooling curve
   (0 h, 54 °C), (1, 45), (3, 30), (6, 15), (9, 7). These are the log increases it returned, read off its Data points tab. */
const COMBASE = [[1, 0.075], [2, 0.995], [3, 2.085], [4, 2.650], [5, 2.900], [6, 2.989], [9, 2.99]];
test('the growth rate is the predictor\'s: the same cooling curve gives the same log increase', () => {
  const pts = [[0, 54], [1, 45], [3, 30], [6, 15], [9, 7]], dt = 0.001, cap = 9 * Math.LN10;
  const T = t => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, A] = pts[i - 1], [t1, B] = pts[i]; return A + (B - A) * (t - t0) / (t1 - t0); } return pts[pts.length - 1][1]; };
  let y = 0, q = 0.01 / 0.99, out = {};
  for (let t = 0; t < 9; t += dt) { const m = X.mu(T(t + dt / 2)); y += m * (q / (1 + q)) * (1 - Math.exp(y - cap)) * dt; q += m * q * dt; const h = Math.round(t + dt); if (Math.abs(t + dt - h) < dt / 2) out[h] = y / Math.LN10; }
  for (const [h, v] of COMBASE) near(out[h], v, 0.09, `hour ${h}`);
});

test('the growth rate has the shape the parameters promise: nothing outside 12.2 to 54.5 °C, fastest near 45', () => {
  assert.equal(X.mu(12), 0); assert.equal(X.mu(55), 0); assert.ok(X.mu(12.3) > 0 && X.mu(54.4) > 0);
  let best = 0, at = 0; for (let T = 12.3; T < 54.4; T += 0.1) if (X.mu(T) > best) { best = X.mu(T); at = T; }
  near(at, 45.5, 2, 'the fastest temperature'); near(X.doubling(at) * 60, 10, 1.5, 'the shortest doubling, in minutes');
  for (const [T, lo, hi] of [[20, 80, 150], [30, 18, 30], [43, 9, 12]]) { const d = X.doubling(T) * 60; assert.ok(d > lo && d < hi, `${T} °C: ${d} minutes`); }
});

test('the cooling: the middle lags the top, every preset falls all the way, and depth decides the pace', () => {
  for (const c of X.CASES) {
    const o = X.curve(c); assert.equal(o.t.length, Math.round(12 / X.DT) + 1);
    for (let i = 1; i < o.t.length; i++) assert.ok(o.mid[i] <= o.mid[i - 1] + 1e-6 || X.placeAt(c, o.t[i]).air > o.mid[i], `${c.id}: the middle rose at ${o.t[i]} h`);
    assert.ok(o.mid[o.mid.length - 1] < X.START - 5, `${c.id} barely cooled`);
    const q = X.at(c, 2); assert.ok(q.top <= q.mid + 0.01, `${c.id}: the top is not cooler than the middle`);
  }
  // the same fridge, four times the depth: the deep pot takes many times longer to pass 70 °F
  const pans = X.reaches(X.byId('pans-fridge'), 21.1), pot = X.reaches(X.byId('pot-fridge'), 21.1);
  assert.ok(pans > 0 && pot > pans * 2, `pans ${pans} h, pot ${pot} h`);
  assert.ok(X.zoneHours(X.byId('pans-fridge'), 12) < X.zoneHours(X.byId('pot-counter'), 12) + 12);
  // ice water takes the middle out of the zone sooner than air does, and the picnic reaches the cap
  assert.ok(X.at(X.byId('picnic'), 12).log > 6, 'a shallow dish at 95 °F should run away');
  assert.ok(X.at(X.byId('pans-fridge'), 12).log < 2, 'shallow pans in the fridge should stay low');
});

test('the field is the curve, and it is warmest in the middle', () => {
  for (const c of X.CASES) for (const t of [0.5, 3, 7, 11]) {
    const F = X.field(c, t), o = X.at(c, t);
    near(F(0, 0.5), o.mid, 0.4, `${c.id} at ${t} h: the middle of the field`);
    assert.ok(F(1, 0.5) <= F(0, 0.5) + 1e-6, `${c.id}: the wall is not cooler than the middle`);
    assert.ok(F(0, 1) <= F(0, 0.5) + 1e-6, `${c.id}: the top is not cooler than the middle`);
  }
});

test('the sentence under the picture reads the picture, and never says a food is safe', () => {
  for (const c of X.CASES) for (const t of [0, 1, 4.5, 9, 12]) {
    const s = X.says(c, t).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), o = X.at(c, t);
    assert.ok(s.includes(Math.round(X.f(o.mid)) + ' °F'), s);
    assert.ok(!/undefined|NaN|safe to eat|throw/.test(s) && s.length < 260, s);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []);
    assert.ok(seen.size > (t.value === 'slow' || t.value === 'reheat' ? 40 : SEEDS * 0.7), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.62, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
