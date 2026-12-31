/* Germinal Center Lab: the model against every number its "?" sheet cites, the one idea it teaches (random change
   plus a contest for scarce antigen raises affinity, and neither half does it alone), and its validator
   (seeded problems of every type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/germinal-center-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const { M, model: X } = runtime('germinal-center-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'immunology', 'data', 'tools', 'germinal-center-lab.json'), 'utf8'));
const js = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'germinal-center-lab.js'), 'utf8');
const model = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'math', 'germinal-center-lab.js'), 'utf8');
const last = o => { const r = X.run(o); return r.rounds[r.rounds.length - 1]; };

test('the model matches every number the tool cites', () => {
  assert.deepEqual(modelErrs(), []);
});

test('it takes both halves: random change, and a contest for scarce antigen', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const contest = last({ a: 1, seed }).med;
    const noChange = last({ a: 1, aid: 0, seed }).med;         // mutation off: nothing to choose between
    const noContest = last({ a: 10000, seed }).med;            // antigen flooded: nothing is sorted
    assert.ok(contest > 1.2, `seed ${seed}: the contest raised affinity only ${contest.toFixed(2)} log10`);
    assert.equal(noChange, 0, `seed ${seed}: affinity moved with no AID`);
    assert.ok(noContest < 0.1, `seed ${seed}: affinity climbed ${noContest.toFixed(2)} log10 with the arms flooded`);
    assert.ok(contest - noContest > 1, `seed ${seed}: the two cases should be far apart`);
  }
});

test('the scarcer the antigen, the stricter the contest', () => {
  for (const seed of [2, 7]) {
    const by = [10000, 1000, 100, 10, 1, 0.1].map(a => last({ a, seed }).med);
    for (let i = 1; i < by.length; i++)
      assert.ok(by[i] > by[i - 1] - 0.08, `seed ${seed}: affinity does not rise as antigen falls: ${by.map(v => v.toFixed(2)).join(', ')}`);
  }
});

test('no cell passes the ceiling, and the ceiling is a Kd of about 0.1 nM', () => {
  assert.ok(Math.abs(X.kd(X.P.CEIL) - 0.1) < 0.002);
  for (const seed of [1, 2, 3]) {
    const r = X.run({ a: 0.03, seed });
    for (const q of r.rounds) if (q.best != null) assert.ok(X.kd(q.best) >= 0.0999, `a cell reached Kd ${X.kd(q.best)}`);
  }
});

test('with no T cell help the centre empties, whatever the antigen', () => {
  for (const a of [0.1, 1, 100, 10000]) {
    const r = X.run({ a, help: 0.05, seed: 3 });
    const gone = r.rounds.findIndex(q => q.n === 0);
    assert.ok(gone > 0 && gone <= 7, `at ${a} nM the centre emptied at round ${gone}`);
    assert.equal(r.rounds[gone].med, null, 'an empty centre reports no middle cell');
  }
});

test('a round is 1,000 in, four times as many, and the places that help allows', () => {
  const r = X.run({ a: 1, seed: 5 });
  for (let i = 1; i < r.rounds.length; i++) {
    const q = r.rounds[i], p = r.rounds[i - 1];
    assert.equal(q.grown, 4 * p.n, `round ${i}: two divisions must give four daughters each`);
    assert.ok(q.n <= X.P.N0 && q.n <= q.places, `round ${i}: more cells kept than there are places`);
    assert.equal(q.dead, q.grown - q.n, `round ${i}: the dead do not add up`);
  }
  // the notes' worked problem: holding the size means picking one in four
  assert.equal(X.P.N0 / (X.P.N0 * Math.pow(2, X.P.DIV)), 0.25);
});

test('the same seed gives the same centre, and another seed gives another one', () => {
  const a = X.run({ a: 1, seed: 12 }).rounds.map(q => q.med).join(',');
  assert.equal(a, X.run({ a: 1, seed: 12 }).rounds.map(q => q.med).join(','));
  assert.notEqual(a, X.run({ a: 1, seed: 13 }).rounds.map(q => q.med).join(','));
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

test('nothing in the tool is about a real person, and none of it is advice', () => {
  for (const [name, src] of [['page', js], ['model', model], ['data', JSON.stringify(data)]]) {
    assert.ok(!/\b(you should|your doctor|get vaccinated|talk to your doctor)\b/i.test(src), `${name} gives health advice`);
    assert.ok(!/\b(patient|diagnos)/i.test(src.replace(/invented/g, '')) || name !== 'data', `${name} talks about a patient`);
  }
  assert.ok(/Every cell, Kd and patient in this tool is invented/.test(js), 'the "?" sheet must say that nothing here is a real case');
});

test('the "?" sheet says where the numbers come from and what is simplified', () => {
  assert.ok(/PMC12258878/.test(js), 'the measured landscape must be cited');
  assert.ok(/course notes/.test(js), 'the course notes must be cited');
  assert.ok(/What is simplified/.test(js), 'the sheet must say what is simplified');
  assert.ok(/Chosen for this tool, not measured/.test(js), 'the sheet must separate the chosen numbers from the measured ones');
  // the three claims the picture must never make
  assert.ok(/not measured[\s\S]{0,400}quarter of the mutations are silent/.test(js), 'the assumed silent share must be named as an assumption');
});
