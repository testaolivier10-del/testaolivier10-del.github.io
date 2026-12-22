/* The teacher home's picture (assets/teach-home.js) shows the sample class (assets/class/teach-demo.js), not a made-up
   one: same students, same question, same picks; and the question reads as it does in the bank. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { module: { exports: {} } };
vm.runInNewContext(readFileSync('assets/teach-home.js', 'utf8'), ctx);
const H = JSON.parse(JSON.stringify(ctx.module.exports));
const demo = readFileSync('assets/class/teach-demo.js', 'utf8');

test('the same 18 students and the same picks as the sample class', () => {
  const names = vm.runInNewContext(/var NAMES = (\[[^\]]*\])/.exec(demo)[1]);
  assert.deepEqual([...names], H.NAMES);
  assert.equal(H.PICKS.a.length, 18); assert.equal(H.PICKS.b.length, 18);
  assert.equal(new RegExp(`'${H.Q.id}': '(\\d+)'`).exec(demo)[1], H.PICKS.a);
  assert.deepEqual(H.BANDS.flatMap((b) => b[2].split(',')).sort(), [...H.NAMES].sort());
  for (const [n] of H.NEED) assert.ok(H.NAMES.includes(n));
});

test('the question is the bank\u2019s, word for word', () => {
  const it = JSON.parse(readFileSync('bio/assets/bank/unit-2.json', 'utf8')).items.find((x) => x.id === H.Q.id);
  assert.equal(it.q, H.Q.q); assert.deepEqual(it.options, H.Q.options); assert.equal(it.correct, H.Q.correct);
});

test('the teacher home is in the HTML, not drawn by a script', () => {
  const html = readFileSync('teach/index.html', 'utf8');
  for (const t of ['See what they got wrong.', 'What they picked', 'Ready for 16 courses', '$5 a student']) assert.ok(html.includes(t), t);
});
