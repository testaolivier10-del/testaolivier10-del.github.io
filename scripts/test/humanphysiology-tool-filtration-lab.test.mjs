/* Filtration Lab: the glomerulus solved a second way, the course's own numbers, every row of the notes' table, the turn in the
   efferent squeeze, autoregulation, and the validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, solveAgain } from '../lib/humanphysiology-tool-checks/filtration-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('filtration-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'filtration-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('at rest the numbers are the course’s own', () => {
  const o = X.REST;
  near(o.Pg, 55, 0.5, 'glomerular pressure'); near(o.RPF, 600, 4, 'plasma flow'); near(o.GFR, 120, 2, 'GFR'); near(o.FF * 100, 20, 1, 'filtration fraction');
  near(X.oncotic(7), 25.6, 0.3, 'the pull of plasma proteins at 7 g/dL');
  near(o.Pg - X.B.Pbs0 - o.pi, o.net, 1e-9, 'the three forces add up to the net pressure');
  assert.ok(o.net > 6 && o.net < 12, `the net pressure is ${o.net.toFixed(1)}, not near the notes' 10 mmHg`);
});

test('the model and a second solver agree at 600 settings', () => {
  const r = M.rng(13);
  for (let i = 0; i < 600; i++) {
    const st = X.state({ ra: r.between(X.B.rLo, X.B.rHi, 3), re: r.between(X.B.rLo, X.B.rHi, 3), Pa: r.int(12, 36) * 5, Pbs: r.pick([15, 15, 22, 28]), C: r.pick([7, 7, 5.5, 4.5]) });
    const a = X.solve(st), b = solveAgain(X, st, a.ra);
    for (const k of ['Pg', 'RPF', 'GFR']) near(a[k], b[k], Math.max(0.6, Math.abs(b[k]) * 0.02), `${k} at ra ${st.ra} re ${st.re}`);
    assert.ok(a.GFR >= 0 && a.GFR <= a.RPF + 1e-9, 'more cannot be filtered than arrives');
    assert.ok(a.Pg > X.B.Pv - 1 && a.Pg < st.Pa + 1, `the glomerulus is at ${a.Pg.toFixed(1)} with ${st.Pa} coming in`);
  }
});

test('every row of the notes’ table comes out', () => {
  const b = X.REST, aff = X.solve(X.state({ ra: 0.92 })), affUp = X.solve(X.state({ ra: 1.08 })), eff = X.solve(X.state({ re: 0.9 })), effUp = X.solve(X.state({ re: 1.1 }));
  assert.ok(aff.RPF < b.RPF && aff.Pg < b.Pg && aff.GFR < b.GFR, 'afferent narrows');
  assert.ok(affUp.RPF > b.RPF && affUp.Pg > b.Pg && affUp.GFR > b.GFR, 'afferent widens');
  assert.ok(eff.RPF < b.RPF && eff.Pg > b.Pg && eff.GFR > b.GFR && eff.FF > b.FF, 'efferent narrows');
  assert.ok(effUp.RPF > b.RPF && effUp.Pg < b.Pg && effUp.GFR < b.GFR && effUp.FF < b.FF, 'efferent widens');
  // the one row where this model and the notes part company, kept here so that a change is noticed
  assert.ok(aff.FF < b.FF && aff.FF > b.FF - 0.06, `the fraction with a narrower afferent tap is ${(aff.FF * 100).toFixed(1)}%, against ${(b.FF * 100).toFixed(1)}% at rest`);
});

test('a hard efferent squeeze turns against itself, and the other cases move the right way', () => {
  const b = X.REST, peak = X.solve(X.state({ re: 0.85 })), hard = X.solve(X.state({ re: 0.7 }));
  assert.ok(peak.GFR > b.GFR + 20 && hard.GFR < peak.GFR, `${b.GFR.toFixed(0)} then ${peak.GFR.toFixed(0)} then ${hard.GFR.toFixed(0)}`);
  assert.ok(hard.FF > peak.FF, 'the fraction keeps rising even as the filtrate falls');
  const block = X.solve(X.state({ Pbs: X.B.Pbs0Block })), prot = X.solve(X.state({ C: X.B.Clow }));
  assert.ok(block.GFR < b.GFR * 0.5 && block.Pg > b.Pg, 'a blocked ureter: the capsule pushes back and little is filtered');
  assert.ok(prot.GFR > b.GFR + 40, 'low blood protein: less pull back, so more is filtered');
});

test('autoregulation holds the filtrate between 80 and 180 mmHg, and not below', () => {
  for (const Pa of [80, 100, 140, 180]) near(X.solve(X.state({ Pa, autoreg: true })).GFR, 120, 6, `autoregulated at ${Pa}`);
  assert.ok(X.solve(X.state({ Pa: 60, autoreg: true })).GFR < 110, 'below the range it cannot hold');
  assert.ok(X.solve(X.state({ Pa: 80 })).GFR < 90 && X.solve(X.state({ Pa: 140 })).GFR > 180, 'with it off the filtrate follows the pressure');
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(8);
  for (let i = 0; i < 600; i++) {
    const st = X.state({ ra: r.between(X.B.rLo, X.B.rHi, 3), re: r.between(X.B.rLo, X.B.rHi, 3), Pa: r.int(12, 36) * 5, Pbs: r.pick([15, 28]), C: r.pick([7, 4.5]), autoreg: r() < 0.3 });
    const o = X.solve(st), say = plain(X.says(st, o));
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 470, `${say.length}: ${say}`);
    assert.ok(say.includes(X.num(o.RPF) + ' mL'), say);
    assert.ok(!/you should|your kidneys|see a doctor/i.test(say), say);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 50021 + 9), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > ({ tap: 3, table: 12 }[t.value] || SEEDS * 0.4), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.75, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
