/* Tests drawn from the bank (genetics/assets/pages/exam-pick.js): the length asked for, whole sets, every chapter
   weighted by its topics, and at least half the questions problems wherever the bank allows. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { Math, Object, Array, String, Number, Error }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync('genetics/assets/pages/exam-pick.js', 'utf8'), ctx);
const X = ctx.GenExamPick;

function bank(units, { per = 20, sets = 2, setSize = 4, numeric = 4 } = {}) {
  const items = [], topics = [];
  for (const [u, n] of Object.entries(units)) for (let t = 0; t < n; t++) {
    const id = `${u}t${t}`; topics.push({ id, unit: u });
    for (let i = 0; i < per; i++) items.push({ id: `gen-${id}-${i}`, topic: id, unit: u, type: i < sets * setSize ? 'single' : i < sets * setSize + numeric ? 'numeric' : 'single',
      ...(i < sets * setSize ? { stimulus: `${id}-s${Math.floor(i / setSize) + 1}` } : {}) });
  }
  return { items, topics };
}
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const draw = (b, chapters, n, seed) => X.draw(b.items, { chapters, n, rand: rng(seed) });
const drawn = r => [].concat(...r.blocks.map(x => x.items));

test('what counts as a problem', () => {
  for (const [q, v] of [[{ type: 'numeric' }, true], [{ type: 'setup' }, true], [{ type: 'single', stimulus: 'a-s1' }, true], [{ type: 'single' }, false], [{ type: 'order' }, false]]) assert.equal(!!X.isProblem(q), v, JSON.stringify(q));
});

test('a chapter test, a midterm and a final: the length, no repeats, whole sets, at least half problems', () => {
  const b = bank({ a: 5, b: 6, c: 4, d: 2 });
  for (const [chapters, n] of [[['a'], 20], [['b'], 25], [['a', 'b'], 30], [['a', 'b', 'c', 'd'], 40], [['a', 'b', 'c', 'd'], 50]]) for (let seed = 1; seed <= 60; seed++) {
    const r = draw(b, chapters, n, seed), qs = drawn(r);
    assert.equal(qs.length, n, `${chapters} ${n} seed ${seed}`);
    assert.equal(new Set(qs.map(q => q.id)).size, n, 'no question twice');
    assert.ok(qs.filter(q => X.isProblem(q)).length >= n / 2, `${qs.filter(q => X.isProblem(q)).length} of ${n} are problems`);
    assert.equal(r.problems, qs.filter(q => X.isProblem(q)).length);
    for (const x of r.blocks) if (x.stimulus) assert.equal(x.items.length, 4, 'a set comes whole');
    assert.ok(qs.every(q => chapters.includes(q.unit)));
  }
});

test('a midterm is weighted by how many topics each chapter has', () => {
  const b = bank({ big: 6, small: 2 });
  let big = 0, all = 0;
  for (let s = 1; s <= 80; s++) { const qs = drawn(draw(b, ['big', 'small'], 40, s)); big += qs.filter(q => q.unit === 'big').length; all += qs.length; }
  assert.ok(Math.abs(big / all - 0.75) < 0.06, `${big / all}`);
});

test('a bank with few problems gives every one it has, and a short bank gives what exists', () => {
  const b = bank({ a: 2 }, { sets: 0, numeric: 2 });
  const r = draw(b, ['a'], 20, 3);
  assert.equal(r.n, 20); assert.equal(r.problems, 4, 'all four problems there are');
  assert.equal(draw(bank({ a: 1 }, { per: 12, sets: 1, numeric: 4 }), ['a'], 20, 3).n, 12);
});

test('two draws differ', () => {
  const b = bank({ a: 6 });
  assert.notDeepEqual(drawn(draw(b, ['a'], 20, 1)).map(q => q.id), drawn(draw(b, ['a'], 20, 2)).map(q => q.id));
});

test('every written chapter can fill a chapter test that is half problems', () => {
  const dir = 'genetics/data/questions', by = {};
  for (const f of readdirSync(dir).filter(x => x.endsWith('.json'))) for (const q of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).items) (by[q.unit] = by[q.unit] || []).push(q);
  for (const [u, items] of Object.entries(by)) if (items.length >= 80) for (const n of [20, 25]) for (let s = 1; s <= 40; s++) {
    const r = X.draw(items, { chapters: [u], n, rand: rng(s) });
    assert.equal(r.n, n, `${u} ${n}`); assert.ok(r.problems >= n / 2, `${u}: ${r.problems} of ${n}`);
  }
});
