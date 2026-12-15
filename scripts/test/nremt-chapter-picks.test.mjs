/* Chapters 1 and 5 to 7 practise questions picked by hand (CHAPTER_PICKS in nremt/practice-engine.js): every id is in
   the bank, a stop's 8 questions can be filled, and the path (assets/course/path.js) asks for the same keys. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const engine = readFileSync('nremt/practice-engine.js', 'utf8');
const picks = new Function('return ' + engine.match(/const CHAPTER_PICKS = (\{[\s\S]*?\n\});/)[1])();
const bank = JSON.parse(readFileSync('nremt/assets/questions-core.json', 'utf8'));
const path = readFileSync('assets/course/path.js', 'utf8');
const T2 = new Function('return ' + path.match(/var T2 = (\{[^}]*\})/)[1])();

test('every picked question exists, once, and each chapter can fill its stop', () => {
  const ids = new Set(bank.map((q) => String(q.id)));
  const all = Object.values(picks).flat();
  assert.equal(new Set(all).size, all.length, 'a question is picked for two chapters');
  for (const [k, list] of Object.entries(picks)) {
    assert.ok(list.length >= 8, k + ' has fewer than 8');
    for (const id of list) assert.ok(ids.has(String(id)), k + ' ' + id);
  }
});

test('every chapter of the path has questions of its own', () => {
  for (let n = 1; n <= 40; n++) assert.ok(T2[n], 'chapter ' + n);
  assert.deepEqual([T2[1], T2[5], T2[6], T2[7]], Object.keys(picks));
});
