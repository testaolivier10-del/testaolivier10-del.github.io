/* Heart Loop Lab: the beat solved a second way, the course's own worked problems, the shape of the loop, and the validator over
   many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, solve } from '../lib/humanphysiology-tool-checks/heart-loop-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('heart-loop-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'heart-loop-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the rest beat is the course’s own worked problem', () => {
  const o = X.REST;                                      // the notes: E 2.0, V0 10, EDV 120, end-systolic pressure 90 gives ESV 55 and SV 65
  near(o.EDV, 120, 0.4, 'EDV'); near(o.ESV, 55, 0.4, 'ESV'); near(o.SV, 65, 0.4, 'SV'); near(o.Pes, 90, 0.4, 'end-systolic pressure'); near(o.EDP, 8, 0.05, 'filling pressure');
  near(X.B.V0 + o.Pes / X.B.E0, o.ESV, 1e-9, 'the end-systolic line holds');
  near(o.Pes / o.SV, X.B.Ea0, 1e-9, 'the load is the pressure over the volume ejected');
});

test('the notes’ three cases of load and strength come out', () => {
  // "A ventricle has E = 2.0 and V0 = 10. It fills to 120 mL. Compare 90 with 120 mmHg; then keep 120 and raise E to 3.0."
  const at = (P, E) => X.B.V0 + P / E;
  near(at(90, 2), 55, 1e-9); near(120 - at(90, 2), 65, 1e-9);
  near(at(120, 2), 70, 1e-9); near(120 - at(120, 2), 50, 1e-9);
  near(at(120, 3), 50, 1e-9); near(120 - at(120, 3), 70, 1e-9);
  // and the same cases through the tool, by setting the load that gives those pressures
  for (const [P, E] of [[90, 2], [120, 2], [120, 3]]) {
    const SV = 120 - at(P, E), st = X.state({ ea: P / SV, E: E }), o = X.beat(st);
    near(o.Pes, P, 0.3, `load for ${P} at E ${E}`); near(o.SV, SV, 0.3, 'stroke volume');
  }
});

test('the model and a second solver agree at 2,000 settings', () => {
  const r = M.rng(5);
  for (let i = 0; i < 2000; i++) {
    const st = X.state({ fill: r.between(X.B.fillLo, X.B.fillHi, 3), ea: r.between(X.B.EaLo, X.B.EaHi, 3), E: r.between(X.B.ELo, X.B.EHi, 3), stiff: r() < 0.3 ? r.between(1, 3, 3) : 1, leak: r() < 0.3 ? r.between(0.1, 0.55, 2) : 0 });
    const a = X.beat(st), b = solve(X, st);
    for (const k of ['EDV', 'ESV', 'SV', 'Pes', 'EDP']) near(a[k], b[k], Math.max(0.02, Math.abs(b[k]) * 0.004), `${k} at fill ${st.fill}`);
    assert.ok(a.EDV > 40 && a.EDV < 300 && a.ESV >= 0 && a.SV >= 0 && a.Pes > 0, `${JSON.stringify(st)}: ${a.EDV} ${a.ESV} ${a.Pes}`);
    assert.ok(a.EF >= 0 && a.EF <= 1, 'the ejection fraction is a share');
    assert.ok(a.fwd <= a.SV + 1e-9, 'no more goes forward than leaves');
  }
});

test('each influence moves its own side, and the loop closes', () => {
  const base = X.beat(X.state());
  const fill = X.beat(X.state({ fill: 16 })), load = X.beat(X.state({ ea: 2.3 })), str = X.beat(X.state({ E: 3.4 })), stiff = X.beat(X.state({ stiff: 2.4 }));
  assert.ok(fill.EDV > base.EDV + 8 && Math.abs(fill.ESV - base.ESV) < 10 && fill.SV > base.SV, 'more filling');
  assert.ok(Math.abs(load.EDV - base.EDV) < 0.4 && load.ESV > base.ESV + 8 && load.SV < base.SV, 'a heavier load');
  assert.ok(Math.abs(str.EDV - base.EDV) < 0.4 && str.ESV < base.ESV - 8 && str.SV > base.SV, 'a stronger muscle');
  assert.ok(stiff.EDV < base.EDV - 8 && stiff.EDP > base.EDP - 0.001, 'a stiff ventricle fills less at the same pressure');
  for (const st of [X.state(), X.state({ leak: 0.45, fill: 14 }), X.state({ E: 0.9, fill: 16 })]) {
    const o = X.beat(st), P = X.path(st, o), d = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]);
    assert.ok(d < 1.2, `the loop does not close: ${d.toFixed(2)}`);
    near(X.area(P), o.work, 1e-6, 'the area is the stroke work');
    assert.ok(o.mean > 30 && o.mean < 200, `the average ejection pressure is ${o.mean.toFixed(0)}`);
  }
});

test('a leaking mitral valve loses the upright sides', () => {
  const st = X.state({ leak: 0.4, fill: 13 }), o = X.beat(st), P = X.path(st, o), n = (P.length - 1) / 4;
  const rise = P.slice(n + 1, 2 * n + 1), fall = P.slice(3 * n + 1);
  assert.ok(Math.abs(rise[0][0] - rise[rise.length - 1][0]) > 4, 'the right side should slant');
  assert.ok(Math.abs(fall[0][0] - fall[fall.length - 1][0]) > 4, 'the left side should slant');
  const tight = X.state({ fill: 13 }), q = X.path(tight, X.beat(tight)), r2 = q.slice(n + 1, 2 * n + 1);
  assert.ok(Math.abs(r2[0][0] - r2[r2.length - 1][0]) < 1e-9, 'with a tight valve the right side is upright');
  assert.ok(o.fwd < o.SV && Math.abs(o.fwd - o.SV * 0.6) < 1e-6, 'six tenths of the beat goes forward');
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(9);
  for (let i = 0; i < 800; i++) {
    const st = X.state({ fill: r.between(X.B.fillLo, X.B.fillHi, 3), ea: r.between(X.B.EaLo, X.B.EaHi, 3), E: r.between(X.B.ELo, X.B.EHi, 3), leak: r() < 0.2 ? 0.4 : 0 });
    const o = X.beat(st), say = plain(X.says(st, o));
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 430, `${say.length}: ${say}`);
    assert.ok(say.includes(X.num(o.SV) + ' mL'), say);
    assert.ok(!/you should|your heart|see a doctor/i.test(say), say);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 99991 + 11), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > ({ corner: 7, phase: 7, valve: 7, which: 150 }[t.value] || SEEDS * 0.5), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.7, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
