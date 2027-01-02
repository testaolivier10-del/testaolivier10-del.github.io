/* A key with no unit takes the same number typed as a percent (16% for 0.16), in every college course (2027-01-02). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
const COLLEGE = ['biochemistry', 'biostatistics', 'cellbiology', 'collegecalculus', 'collegephysics', 'developmentalpsychology', 'ecology', 'evolution',
  'generalbiology', 'generalchemistry', 'genetics', 'humanphysiology', 'immunology', 'intropsychology', 'microbiology', 'nutrition', 'sociology'];
const libs = new Set(readdirSync(new URL('../lib/', import.meta.url)));
for (const c of COLLEGE) test(`${c}: 16% is 0.16`, async () => {
  assert.ok(libs.has(`${c}-mathlib.mjs`));
  const { Grade } = await import(`../lib/${c}-mathlib.mjs`);
  const key = { answer: 0.16, places: 2, prob: false };
  for (const typed of ['0.16', '16%', '16 %']) assert.ok(Grade.numeric(key, typed).correct, `${typed} should be right`);
  for (const typed of ['17%', '0.16%', '16', '1.6%']) assert.ok(!Grade.numeric(key, typed).correct, `${typed} should be wrong`);
  // A number with a unit is still not a percent.
  assert.ok(!Grade.numeric({ answer: 0.16, places: 2, prob: false, unit: 'mol' }, '16%').correct);
});
