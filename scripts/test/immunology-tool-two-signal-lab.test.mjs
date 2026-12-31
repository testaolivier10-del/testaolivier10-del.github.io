/* Two Signal Lab: the model against every number its "?" sheet cites, the one idea it teaches (signal 1 says what,
   signal 2 says dangerous, and signal 1 alone silences the cell), and its validator (seeded problems of every
   type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/two-signal-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const { M, model: X } = runtime('two-signal-lab');
const P = X.P;
const data = JSON.parse(readFileSync(join(ROOT, 'immunology', 'data', 'tools', 'two-signal-lab.json'), 'utf8'));
const js = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'two-signal-lab.js'), 'utf8');
const model = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'math', 'two-signal-lab.js'), 'utf8');

test('the model matches every number the tool cites', () => {
  assert.deepEqual(modelErrs(), []);
});

test('the steady state rule is the course notes\u2019 own worked problem', () => {
  assert.equal(Math.round(X.steady(200, 0.5)), 144);
  assert.equal(Math.round(X.steady(600, 2) / 1) >= 1731 && Math.round(X.steady(600, 2)) <= 1732, true);
  assert.ok(Math.abs(X.steady(600, 2) / X.steady(200, 0.5) - 12) < 0.05, 'the rise is twelvefold');
});

test('a T cell starts only on both signals, at every setting of the dial', () => {
  for (let a = 0; a <= 1.0001; a += 0.05) {
    const r = X.run({ alarm: a }), filled = X.occ(X.b7Of(a), P.KD28);
    const started = r.start != null;
    assert.equal(started, filled >= P.T2, `alarm ${a.toFixed(2)}: CD28 ${(filled * 100).toFixed(1)}% filled, started ${started}`);
    assert.equal(r.anergy != null, !started, `alarm ${a.toFixed(2)}: a cell that does not start must be silenced`);
  }
});

test('signal 1 alone is not nothing: the cell cannot answer both signals later', () => {
  for (const later of [24, 48, 72, 120]) {
    const r = X.run({ alarm: 0, later });
    assert.equal(r.start, null, `a cell silenced at hour ${r.anergy} started again at hour ${later}`);
    const a = X.at(r, later + 24);
    assert.ok(a.free > 1, 'the dendritic cell that arrives has its B7 up');
    assert.ok(a.il2 < 1, `it still makes ${a.il2.toFixed(0)} copies of the IL-2 message`);
    assert.equal(a.n, 1, 'and it does not divide');
  }
});

test('CTLA-4 takes the B7 away, so CD28 empties and the message falls', () => {
  const r = X.run({ alarm: 1 }), nob = X.run({ alarm: 1, ctla4: 0 });
  assert.ok(r.ctla > r.start + 20, 'CTLA-4 reaches the surface a day after the start');
  assert.ok(X.at(r, 12).il2 > X.at(r, 60).il2 * 1.8, 'the message falls once the brake is up');
  assert.ok(X.at(r, 60).free < X.at(r, 12).free, 'the free B7 falls');
  assert.ok(X.at(r, 60).occ28 < X.at(r, 12).occ28, 'CD28 empties');
  assert.ok(Math.abs(X.at(nob, 160).il2 - X.steady(P.P2, P.H2)) < 5, 'with no CTLA-4 nothing brings it down');
  // and CTLA-4, with its tighter grip, still holds the ligand that CD28 has lost
  const late = X.at(r, 60);
  assert.ok(X.occ(late.free, P.KDCT) > late.occ28 * 2, 'the brake holds more of what is left than the gas pedal does');
  // and the scarcer it gets, the wider that gap: the two Kd values are ten times apart
  assert.ok(X.occ(0.1, P.KDCT) / X.occ(0.1, P.KD28) > 7, 'when the ligand is scarce CD28 is the first to fall silent');
});

test('an effector needs no B7, and PD-L1 is what stops one', () => {
  const tissue = X.killTime(X.run({ alarm: 1 }));
  const tumour = X.killTime(X.run({ alarm: 1, tissue: 'tumour' }));
  const blocked = X.killTime(X.run({ alarm: 1, tissue: 'tumour', blocker: 1 }));
  assert.ok(tissue != null, 'a tissue cell that never showed B7 is still cleared');
  assert.equal(tumour, null, 'a tumour showing PD-L1 is not cleared inside the week');
  assert.ok(blocked != null && blocked < tissue, 'blocking PD-1 clears it');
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

test('nothing here is a real patient, a dose or advice', () => {
  for (const [name, src] of [['page', js], ['model', model], ['data', JSON.stringify(data)]]) {
    // "what a person should be given ... is a question for a doctor" is the opposite of advice, so it is allowed
    const bare = src.replace(/what a person should be given, and when, is a question for a doctor/g, '');
    assert.ok(!/\b(you should|your doctor|should be given|mg\/kg|every 3 weeks|take this)\b/i.test(bare), `${name} gives advice or a dose`);
  }
  assert.ok(/invented/i.test(js), 'the "?" sheet must say that the cases are invented');
  assert.ok(/a question for a doctor/i.test(js), 'the "?" sheet must say that this is not advice');
  // a checkpoint inhibitor may be named with its date, never recommended
  assert.ok(/ipilimumab \(CTLA-4\) in 2011/.test(js), 'the dates of the first approvals belong on "?"');
});

test('the "?" sheet says where the numbers come from and what is chosen', () => {
  assert.ok(/van der Merwe/.test(js) && /1997/.test(js), 'the measured Kd values must be cited');
  assert.ok(/course notes/.test(js), 'the course notes must be cited');
  assert.ok(/What is simplified/.test(js), 'the sheet must say what is simplified');
  assert.ok(/chosen for this tool, not measured/i.test(js), 'the chosen numbers must be named as chosen');
});
