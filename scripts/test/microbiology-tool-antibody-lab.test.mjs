/* Antibody Lab: the response model against a separate RK4 solver and against every number its "?" sheet cites,
   the rule that memory makes the second answer faster and larger, and its validator (seeded problems of every
   type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, solve, modelErrs } from '../lib/microbiology-tool-checks/antibody-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('antibody-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'tools', 'antibody-lab.json'), 'utf8'));

test('the model agrees with a separate solver, and with every number the tool cites', () => {
  assert.deepEqual(modelErrs(), []);
});

test('the second response is faster, larger and mostly IgG, whenever the second meeting comes', () => {
  const first = X.run({ T: 220, first: 0 });
  const peak1 = X.peak(first, 'Gg', 0, 220);
  for (const second of [40, 60, 90, 120, 150, 200, 260]) {
    const r = X.run({ T: second + 120, first: 0, second, match: 1 });
    const base = X.at(r, second).Gg, p2 = X.peak(r, 'Gg', second, second + 120);
    const ff = X.firstDay(r, 'Gg', base * 4, second);
    assert.ok(ff != null && ff - second <= 7, `day ${second}: fourfold after ${ff == null ? 'never' : (ff - second).toFixed(1)} days`);
    assert.ok(p2.v > peak1.v * 8, `day ${second}: the second peak is only ${(p2.v / peak1.v).toFixed(1)} times the first`);
    assert.ok(p2.t - second < peak1.t, `day ${second}: the second response peaks no sooner than the first`);
    assert.ok(p2.v > X.peak(r, 'Gm', second, second + 120).v * 6, `day ${second}: the second response is not mostly IgG`);
    assert.equal(X.illDays(r, second, second + 90), 0, `day ${second}: a repeat should not become an illness`);
  }
});

test('how much of the strain matches decides how much of the memory can answer', () => {
  const peaks = [0, 0.25, 0.5, 0.75, 1].map(m => X.peak(X.run({ T: 320, first: 0, second: 120, match: m }), 'Gg', 120, 320).v);
  for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i] > peaks[i - 1], `the peak does not rise with the match: ${peaks.join(', ')}`);
  const ill = [0, 0.5, 1].map(m => X.illDays(X.run({ T: 320, first: 0, second: 120, match: m }), 120, 320));
  assert.ok(ill[0] > 0 && ill[2] === 0, `days ill by match: ${ill.join(', ')}`);
});

test('a vaccine leaves the same memory and no illness', () => {
  const v = X.run({ T: 320, first: 0, firstKind: 'vaccine', second: 150 });
  const i = X.run({ T: 320, first: 0, firstKind: 'infection', second: 150 });
  assert.equal(X.illDays(v, 0, 120), 0, 'a vaccine must not be an illness in this model');
  assert.ok(X.illDays(i, 0, 120) > 0, 'a first infection must be one');
  const pv = X.peak(v, 'Gg', 150, 320).v, pi = X.peak(i, 'Gg', 150, 320).v;
  assert.ok(Math.abs(Math.log10(pv / pi)) < 0.2, `the memory a vaccine leaves should answer like the memory an infection leaves: ${pv.toFixed(1)} vs ${pi.toFixed(1)}`);
  assert.equal(X.illDays(v, 150, 300), 0, 'a vaccinated person meeting the microbe should not be ill here');
});

test('the drug of this tool is time: nothing before an exposure moves when the exposure moves', () => {
  const a = X.run({ T: 320, first: 0, second: 100, match: 1 }), b = X.run({ T: 320, first: 0, second: 200, match: 1 });
  for (const t of [10, 25, 50, 80, 99]) {
    const p = X.at(a, t), q = X.at(b, t);
    assert.ok(Math.abs(p.Gg - q.Gg) < 1e-9 && Math.abs(p.Gm - q.Gm) < 1e-9, `day ${t} changed when the second meeting moved`);
  }
});

test('a reported titer is the last tube of a two-fold series', () => {
  for (const [u, t] of [[0, 0], [0.9, 0], [1, 10], [1.99, 10], [2, 20], [7.9, 40], [8, 80], [2048, 20480]])
    assert.equal(X.titer(u), t, `titer(${u})`);
});

test('the data file passes its own validator', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('300 problems of every type hold up when solved again', () => {
  const errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= 300; i++) recheck(X.generate(M.rng(seedOf(i)), t.value), `${t.value} ${i}`, errs);
  assert.deepEqual(errs.slice(0, 5), []);
});

test('each type gives many different problems', () => {
  for (const t of X.TYPES) {
    const seen = new Set();
    for (let i = 1; i <= 400; i++) seen.add(X.generate(M.rng(i * 7919 + 13), t.value).text);
    assert.ok(seen.size >= 30, `${t.value}: only ${seen.size} different problems in 400 seeds`);
  }
});

test('nothing in the tool gives health advice or tells anyone to be vaccinated', () => {
  const js = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'antibody-lab.js'), 'utf8');
  const model = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'math', 'antibody-lab.js'), 'utf8');
  for (const [name, src] of [['page', js], ['model', model], ['data', JSON.stringify(data)]])
    assert.ok(!/\b(you should|get vaccinated|make sure you|talk to your doctor about|ask for a booster)\b/i.test(src), `${name} gives health advice`);
  assert.ok(/question for a doctor/i.test(js), 'the page must say that this is not advice');
  // no brand of vaccine is named anywhere
  assert.ok(!/\b(Pfizer|Moderna|Gardasil|Infanrix|Boostrix|Comirnaty|Shingrix|MMR-?II)\b/i.test(js + model + JSON.stringify(data)), 'a brand of vaccine is named');
});

test('the model never promises more than the sources do', () => {
  const js = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'antibody-lab.js'), 'utf8');
  assert.ok(/CDC/.test(js) && /Amanna/.test(js), 'the "?" sheet must cite its sources');
  assert.ok(/What is simplified/.test(js), 'the "?" sheet must say what is simplified');
  // the one claim the tool must not make: that antibody alone decides whether a person falls ill
  assert.ok(/depends on far more than the antibody level/.test(js), 'the "?" sheet must say that illness is not only the antibody level');
});
