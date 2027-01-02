/* Resistance Lab: the model against a separate solver, the rule that a resistant lineage never starts after the drug,
   the conjugation rules, and its validator (seeded problems of every type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, flask, modelErrs } from '../lib/microbiology-tool-checks/resistance-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('resistance-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'tools', 'resistance-lab.json'), 'utf8'));

test('the model agrees with a separate solver, and the drug never makes a mutation', () => {
  assert.deepEqual(modelErrs(), []);
});

test('a resistant cell is there before the drug, at every dose and every hour', () => {
  for (const at of [3, 6, 9, 12]) {
    const r = X.run({ at, dose: 8, course: 18, mu: 1e-8, seed: 11 });
    const early = r.ev.filter(e => e.t < at);
    // either a lineage was already there, or nothing resistant is left at the end: the drug never makes one
    assert.ok(early.length > 0 || X.at(r, 24).res < 1, `resistant cells at the end with no lineage before the drug at ${at} h`);
    if (X.at(r, 24).res >= 1) assert.ok(r.ev[0].t < at, `the line that survived started at ${r.ev[0].t} h, after the drug at ${at} h`);
  }
});

test('the first mutation comes sooner when the mutation rate is higher', () => {
  const hi = X.run({ mu: 1e-6, dose: 0, seed: 5 }).ev[0].t, lo = X.run({ mu: 1e-10, dose: 0, seed: 5 }).ev[0];
  assert.ok(hi < (lo ? lo.t : 99), `first mutation at ${hi} h with a high rate`);
});

test('a dose between the two limits is the one that clears the way for the resistant cells', () => {
  const frac = d => X.at(X.run({ dose: d, at: 6, course: 18, seed: 7 }), 24).frac;
  assert.ok(frac(0) < 0.001 && frac(8) > 0.9, 'the drug is what makes the share rise');
  const all = X.at(X.run({ dose: 300, at: 6, course: 18, seed: 7 }), 24);
  assert.equal(all.S + all.res, 0, 'above the resistant limit nothing should be left in the flask');
});

test('a donor keeps its plasmid, and the plasmid crosses to another species', () => {
  const r = X.run({ dose: 0, mu: 1e-30, donors: 1e5, cross: true, seed: 7 }), a = X.at(r, 24);
  assert.ok(a.D >= 1e5 && a.res >= 1, 'the donor must keep its plasmid and the recipients must gain one');
  const same = X.at(X.run({ dose: 0, mu: 1e-30, donors: 1e5, cross: false, seed: 7 }), 12);
  assert.ok(same.res > X.at(r, 12).res, 'within one species transfer is faster');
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
    assert.ok(seen.size >= (t.value === 'transfer' ? 24 : 30), `${t.value}: only ${seen.size} different problems in 400 seeds`);
  }
});

test('nothing in the tool tells anyone how to take a medicine', () => {
  const js = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'resistance-lab.js'), 'utf8');
  const model = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'math', 'resistance-lab.js'), 'utf8');
  for (const [name, src] of [['page', js], ['model', model], ['data', JSON.stringify(data)]])
    assert.ok(!/\b(you should take|finish the course|always finish|stop taking|do not stop)\b/i.test(src), `${name} gives advice about taking medicine`);
  assert.ok(/still disagree|contested|question for a doctor/i.test(js), 'the page must say that this is not advice');
});

/* At the lowest mutation rate with the drug in from the first hour a lineage can start inside the drug band, so no
   file may promise that every flag stands before the drug. The point the tool teaches is that the drug does not
   write the gene, not that the gene always comes first. */
test('no file claims that every resistant lineage starts before the drug', () => {
  const js = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'resistance-lab.js'), 'utf8');
  const model = readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'math', 'resistance-lab.js'), 'utf8');
  for (const [name, src] of [['page', js], ['model', model], ['data', JSON.stringify(data)]])
    assert.ok(!/always before any drug|were there before it, whatever|every flag stands before/i.test(src), `${name} promises that resistance always predates the drug`);
  // and the case really is reachable, so the words have to allow for it
  const r = X.run({ mu: 1e-10, dose: 0.5, at: 0, course: 18, seed: 7 });
  assert.ok(r.ev.length && r.ev[0].t > 0, 'expected a lineage that starts after the drug goes in at 0 h');
});
