/* The number picked in Practice is exact: questions sharing a graph or passage count one by one (docs/set-step.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const files = fs.readdirSync('.').map((d) => d + '/assets/pages/practice.js').filter((f) => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('function take('));
const load = (f) => new Function(/ {2}function take\([\s\S]*?\n {2}\}/.exec(fs.readFileSync(f, 'utf8'))[0] + '\nreturn take;')();
const set = (s, n) => ({ stimulus: s, topic: 't', items: Array.from({ length: n }, (_, i) => ({ id: s + i })) });
const ids = (bs) => bs.flatMap((b) => b.items.map((q) => q.id));

test('every course with sets is covered', () => assert.ok(files.length >= 12, files.join()));
for (const f of files) {
  test('exact count: ' + f, () => {
    const take = load(f), blocks = [set('a', 3), set('b', 4), set('c', 1), set('d', 5)], before = JSON.stringify(blocks);
    for (let n = 1; n <= 13; n++) assert.equal(ids(take(blocks, n)).length, n);
    assert.deepEqual(ids(take(blocks, 5)), ['a0', 'a1', 'a2', 'b0', 'b1']);
    assert.deepEqual(ids(take(blocks, 5, (q) => q.id === 'b3')), ['a0', 'a1', 'a2', 'b0', 'b3'], 'a due or missed question is never the one cut');
    assert.equal(ids(take(blocks, 40)).length, 13);
    assert.equal(take(blocks, 0), blocks);
    assert.equal(JSON.stringify(blocks), before, 'the bank itself is not changed');
  });
}
