/* Blood Pressure Lab: the circulation solved a second way, the course's own cases, the timing of the two answers, and the validator over
   many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, circuit, settle } from '../lib/humanphysiology-tool-checks/blood-pressure-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('blood-pressure-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'blood-pressure-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('lying still, the numbers are the course’s own', () => {
  const o = X.REST;                                   // the notes: output about 4.8 to 5 L/min, mean pressure about 90, filling pressure 7, venous return resistance 1.2
  near(o.MAP, 90, 0.4, 'mean pressure'); near(o.CO, 4.8, 0.1, 'output'); near(o.HR, 60, 0.5, 'rate'); near(o.Pmf, 7, 0.05, 'filling pressure');
  near((o.Pmf - o.Pra) / 1.2, o.CO, 1e-9, 'venous return and output must match');
  near(o.CO * o.TPR + o.Pra, o.MAP, 1e-9, 'pressure is output times resistance');
});

test('the model and a second solver agree at 2,000 settings, cuts and resets included', () => {
  const r = M.rng(11);
  for (let i = 0; i < 2000; i++) {
    const P = r.pick(X.PUSH), st = X.state({ push: P.id, v: r.int(0, P.max / P.step) * P.step, reset: r() < 0.2 ? r.int(10, 40) : 0, cut: { sensor: r() < 0.2, heart: r() < 0.2, vessel: r() < 0.2 } });
    const a = X.settle(st).o, b = settle(X, st); for (const k of ['MAP', 'HR', 'SV', 'TPR', 'CO', 'Pra']) near(a[k], b[k], Math.max(0.02, Math.abs(b[k]) * 0.004), `${P.id} ${st.v} ${k}`);
    assert.ok(a.MAP > 10 && a.MAP < 220 && a.HR > 30 && a.HR < 200 && a.SV > 0 && a.SV < 160, `${P.id} ${st.v}: ${a.MAP} ${a.HR} ${a.SV}`);
  }
});

test('the reflex answers in the right direction, and never all the way', () => {
  for (const P of [{ push: 'bleed', v: 500 }, { push: 'drug', v: 35 }, { push: 'bleed', v: 900 }, { push: 'drug', v: 20 }]) {
    const st = X.state(P), on = X.settle(st).o, off = X.settle(st, 1).o;
    assert.ok(on.MAP > off.MAP + 2, `${P.push}: the reflex did not hold the pressure up`);
    assert.ok(on.MAP < X.REST.MAP - 0.4, `${P.push}: the reflex took out the whole push, which a negative feedback cannot`);
    assert.ok(on.HR > X.REST.HR + 2 && on.TPR > off.TPR + 0.4, `${P.push}: the reflex did not move both handles`);
  }
  const g = X.gain(X.state({ push: 'bleed', v: 500 }));                      // the notes' worked problem: a gain of about 3
  assert.ok(g > 2.4 && g < 4, `gain ${g}`);
  const stand = X.settle(X.state({ push: 'tilt', v: 90 })).o;                // the notes' standing example: rate 60 to 78, stroke volume 80 to 56
  assert.ok(stand.HR > 70 && stand.HR < 85, `standing rate ${stand.HR}`); assert.ok(stand.SV > 46 && stand.SV < 60, `standing stroke volume ${stand.SV}`);
  assert.ok(Math.abs(stand.MAP - X.REST.MAP) < 4, `standing mean pressure ${stand.MAP}`);
});

test('cutting a link takes away that half of the answer, and only that half', () => {
  const st = o => X.settle(X.state(Object.assign({ push: 'bleed', v: 600 }, o))).o, base = st({});
  const h = st({ cut: { heart: true } }), v = st({ cut: { vessel: true } }), s = st({ cut: { sensor: true } });
  near(h.HR, X.B.HR0, 1e-9, 'heart nerves cut'); assert.ok(h.TPR > X.REST.TPR + 0.4, 'the vessels still answer');
  near(v.TPR, X.B.TPR0, 1e-9, 'vessel nerves cut'); assert.ok(v.HR > X.REST.HR + 2, 'the heart still answers');
  near(s.HR, X.B.HR0, 1e-9, 'sensor nerve cut'); near(s.TPR, X.B.TPR0, 1e-9, 'sensor nerve cut');
  assert.ok(s.MAP < h.MAP && s.MAP < v.MAP && base.MAP > h.MAP && base.MAP > v.MAP, 'the whole reflex holds the pressure best');
});

test('the heart answers within a beat or two and the vessels over 5 to 20 seconds', () => {
  const st = X.state({ push: 'bleed', v: 700 }); let s = { xf: X.B.x0, xs: X.B.x0 };
  const at = t => { let q = { xf: X.B.x0, xs: X.B.x0 }; for (let i = 0; i < t * 20; i++) q = X.advance(st, q, 0.05); return X.steady(st, q); };
  const end = X.settle(st).o, a2 = at(2), a20 = at(20);
  const fHR = (a2.HR - X.REST.HR) / (end.HR - X.REST.HR), fT = (a2.TPR - X.REST.TPR) / (end.TPR - X.REST.TPR);
  assert.ok(fHR > 0.6, `after 2 s the rate is only ${(fHR * 100).toFixed(0)}% of the way`);
  assert.ok(fT < 0.33, `after 2 s the resistance is already ${(fT * 100).toFixed(0)}% of the way`);
  assert.ok((a20.TPR - X.REST.TPR) / (end.TPR - X.REST.TPR) > 0.9, 'after 20 s the vessels should be nearly there');
});

test('a reset moves the whole curve, and the reflex then defends the new level', () => {
  for (const up of [20, 30, 40]) { const o = X.settle(X.state({ reset: up })).o; assert.ok(o.MAP > X.REST.MAP + up * 0.5 && o.MAP < X.B.Pset + up + 2, `reset ${up}: ${o.MAP.toFixed(1)}`); }
  assert.ok(X.firing(90, X.state({ reset: 30 })) < X.firing(90, X.state()), 'at the same pressure a reset sensor fires more slowly');
  assert.ok(Math.abs(X.firing(120, X.state({ reset: 30 })) - X.firing(90, X.state())) < 0.02, 'the curve moved with the reset');
  assert.equal(X.firing(40, X.state()), 0); assert.equal(X.firing(200, X.state()), 1);
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(3);
  for (let i = 0; i < 800; i++) {
    const P = r.pick(X.PUSH), st = X.state({ push: P.id, v: r.int(0, P.max / P.step) * P.step, reset: r() < 0.15 ? r.int(10, 40) : 0, cut: { sensor: r() < 0.15, heart: r() < 0.15, vessel: r() < 0.15 } });
    const s = X.settle(st), say = plain(X.says(st, s.s));
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 430, `${say.length}: ${say}`);
    assert.ok(say.includes(X.num(X.steady(st, s.s).MAP) + ' mmHg'), say);
    assert.ok(!/you should|your blood pressure|see a doctor/i.test(say), say);
    if (st.v || st.reset || st.cut.sensor || st.cut.heart || st.cut.vessel) assert.ok(plain(X.says(st, { xf: X.B.x0, xs: X.B.x0 }, true)).includes('at this moment'), 'while it is still answering');
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > ({ cut: 140, reset: 150, time: 150, fire: 150 }[t.value] || SEEDS * 0.5), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.7, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
