/* First Weeks Lab: its days against the sources, the two clocks, its sentences, its safety rules and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, seedOf, UNKIND, RISKY } from '../lib/developmentalpsychology-tool-checks/first-weeks-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('first-weeks-lab'), at = f => join(ROOT, 'developmentalpsychology', f), data = JSON.parse(readFileSync(at('data/tools/first-weeks-lab.json'), 'utf8')), page = readFileSync(at('assets/tools/first-weeks-lab.js'), 'utf8');
const plain = t => t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), ev = q => X.EVENTS.find(e => q.test(e.say)).d;

test('the days are the ones of the notes and the Carnegie stages', () => { assert.equal(ev(/heart begins to beat/), 22); assert.equal(X.TUBE, 28); assert.equal(ev(/tube is closed/), 28); assert.ok(ev(/flat plate/) >= 35 && ev(/flat plate/) <= 38); assert.ok(ev(/five rays/) >= 42 && ev(/five rays/) <= 48); assert.equal(ev(/fingers are free/), 56); });
test('the length lies inside each Carnegie range and the fetal table', () => { for (const [d, a, b] of [[20, 1.5, 2.5], [22.5, 2, 3.5], [28, 3, 6], [33, 5, 7], [36, 7, 9], [43, 11, 14], [46, 13, 17], [52, 18, 22], [55, 23, 28], [70, 56, 58], [84, 80, 82]]) assert.ok(X.mm(d) >= a && X.mm(d) <= b, `${d}: ${X.mm(d)}`); for (let d = 1; d <= 84; d++) assert.ok(X.mm(d) >= X.mm(d - 1)); });
test('a doctor’s clock is always two weeks ahead, as in the worked problems of the notes', () => { for (let w = 0; w <= 12; w++) assert.equal(X.preg(w * 7), w + 2); assert.equal(X.preg(28), 6); assert.equal(X.preg((14 - 2) * 7), 14); });
test('no part is built before day 14, the shapes are done by day 63, the brain goes on', () => { for (let d = 0; d < 14; d++) assert.equal(X.forming(d).length, 0); assert.equal(X.forming(70).map(p => p.id).join(), 'brain'); assert.equal(X.forming(35).map(p => p.id).join(), 'heart,limbs,eyes,ears,brain'); });
test('problems stay away from the edges, where charts differ', () => { for (const p of X.PARTS) { assert.ok(p.core[0] >= p.form[0] && p.core[1] <= p.form[1]); assert.equal(X.sure(p, p.form[0]), p.core[0] === p.form[0] ? 'in' : null); if (p.past) assert.ok(p.past >= p.form[1] + 7 && X.sure(p, p.form[1] + 1) === null); } });
test('the sentence is whole on every day, for every mark, and never gives a risk or blame', () => {
  for (let d = 0; d <= X.D1; d++) for (const m of [null, { d }, { d: 16, folic: 1 }]) { const s = plain(X.line(d, m)); assert.doesNotMatch(s, /undefined|NaN|[[\]|]|--|—/); assert.doesNotMatch(s, UNKIND); assert.doesNotMatch(s, RISKY); assert.ok(s.length < 330, s); if (!m) assert.ok(s.startsWith(`Day ${d}:`)); }
  assert.match(plain(X.line(28, null)), /14 days late, and a doctor would say 6 weeks/); assert.match(plain(X.line(10, null)), /nothing to notice/);
});
test('the page sends people to a clinician, on the picture and behind the question mark, and asks for no dates', () => { assert.match(X.CARE, /doctor or midwife/); assert.match(page, /MotherToBaby answers/); assert.match(page, /nothing the parents did/); assert.doesNotMatch(page, /type="date"/); });
test('typed answers are read forgivingly', () => { for (const [s, v] of [['12', 12], ['12 days', 12], ['about 6 weeks', 6], ['6 weeks pregnant', 6], ['12 days left', 12], ['week 6', 6]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('soon'))); });
test('how many different problems there are', () => { const least = { clock: 800, forming: 220, could: 1200, folic: 600, kind: 300, order: 330 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (p.options || []).map(o => o.t).sort()); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });
test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
