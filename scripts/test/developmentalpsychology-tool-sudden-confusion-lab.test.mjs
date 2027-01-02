/* Sudden Confusion Lab: its courses against the published descriptions, its sentences, its safety lines and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, readCourse, seedOf, UNKIND } from '../lib/developmentalpsychology-tool-checks/sudden-confusion-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('sudden-confusion-lab');
const read = f => readFileSync(join(ROOT, 'developmentalpsychology', f), 'utf8');
const data = JSON.parse(read('data/tools/sudden-confusion-lab.json'));
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');
const S = (k, i) => X.state(X.CASES[k], i), hours = [...Array(X.LAST - X.HOURS + 1)].map((_, i) => X.HOURS + i);

test('the road: two years by month, then weeks, then three days by two hours', () => {
  assert.equal(X.clock(0).text, '2 years ago'); assert.equal(X.clock(12).text, '1 year ago'); assert.equal(X.clock(X.WEEKS).days, 91); assert.ok(Math.abs(X.clock(X.HOURS).days - 3) < 1e-9); assert.equal(X.clock(X.HOURS).text, 'Monday, 8 am'); assert.equal(X.clock(42).text, 'Tuesday, 2 am'); assert.equal(X.clock(X.LAST).text, 'Now, Thursday, 8 am');
  for (let i = 1; i <= X.LAST; i++) assert.ok(X.clock(i).days < X.clock(i - 1).days, `stop ${i}`);
});
test('all five stories begin with the same man', () => { for (const k of X.ORDER) for (const q of ['att', 'mem', 'mood']) assert.ok(Math.abs(S(k, 0)[q] - X.USUAL[q]) < 0.01, `${k} ${q}`); });
test('each preset reads as its own course from its rows alone', () => { const want = { slow: 'dementia', quiet: 'delirium', restless: 'delirium', both: 'both', low: 'low' }; for (const k of X.ORDER) assert.equal(readCourse(X, X.CASES[k]), want[k]); });
test('delirium: begins within a day, hits attention, is worse at night than at noon, every night', () => {
  for (const k of ['quiet', 'restless', 'both']) { const on = X.onset(X.CASES[k]); assert.ok((on - X.HOURS) * 2 <= 24, k); for (const d of [0, 12]) assert.ok(S(k, 48 + d).att - S(k, 54 + d).att > 30, `${k} day ${d}`); assert.equal(X.level(S(k, 54).att), 0); for (let i = 0; i < X.HOURS; i++) assert.equal(S(k, i).sudden, 0); }
  assert.ok(S('quiet', 54).wake < -0.8 && S('restless', 54).wake > 0.8);
});
test('dementia: slow, memory more than attention, and the same at noon and at night', () => {
  for (let i = 1; i <= X.LAST; i++) { assert.ok(S('slow', i - 1).mem - S('slow', i).mem < 4 && S('slow', i).mem <= S('slow', i - 1).mem + 1e-9); }
  assert.ok(S('slow', 0).mem - S('slow', X.LAST).mem > 3 * (S('slow', 0).att - S('slow', X.LAST).att)); const a = hours.map(i => S('slow', i).att); assert.ok(Math.max(...a) - Math.min(...a) < 1);
});
test('low mood: begins within weeks, mood first, no swing by the hour, and he follows a question', () => { assert.ok(S('low', 20).mood > 80 && S('low', X.HOURS).mood < 35); for (const i of hours) assert.equal(X.level(S('low', i).att), 2); });
test('sudden confusion always says: medical care now', () => {
  for (const k of X.ORDER) for (let i = 0; i <= X.LAST; i++) { const s = plain(X.line(X.CASES[k], i)); assert.doesNotMatch(s, /undefined|NaN|[[\]|→]/); assert.doesNotMatch(s, UNKIND); assert.ok(s.length < 230, s); assert.equal(/medical care now/.test(s), X.urgent(X.CASES[k], i), `${k} ${i}: ${s}`); }
});
test('what he says fits what the rows show', () => { for (const k of X.ORDER) for (let i = 0; i <= X.LAST; i++) { const s = S(k, i), a = X.says(s); assert.equal(!a, s.asleep); if (!a) continue; assert.doesNotMatch(a.att + a.mem, UNKIND); if (s.att >= 85) assert.match(a.att, /September/); if (X.level(s.att) === 0) assert.doesNotMatch(a.att, /November/); } });
test('the page says it is no test, and takes nothing from the reader', () => {
  const js = read('assets/tools/sudden-confusion-lab.js'); assert.match(js, /sudden confusion needs medical care right away/); assert.match(js, /cannot check you or anyone else/); assert.match(js, /call 911/); assert.doesNotMatch(js, /type="(text|number)"|<textarea/);
  assert.doesNotMatch(js + read('assets/tools/math/sudden-confusion-lab.js') + JSON.stringify(data), /suicid|self-harm|988/i);
});
test('how many different problems there are', () => { const least = { course: 350, find: 400, sign: 700, usual: 700, quiet: 1200, report: 900, next: 500 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (p.options || []).map(o => o.t).sort().join() + (p.type === 'course' ? JSON.stringify(p.P) : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
