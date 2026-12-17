/* Burns mode of the body map (nremt/assets/burns.js): the Rule of Nines
   numbers, the child chart, and every quiz answer. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/burns.js', 'utf8'), { window });
const P = window.NremtBurns.pure;
const all = child => Object.fromEntries(P.REGIONS.map(r => [r.id, 1]));
const part = (name, child) => P.total(Object.fromEntries(P.PARTS[name].map(id => [id, 1])), child);

test('the whole body is 100% on both charts', () => {
  assert.equal(P.total(all(), false), 100);
  assert.equal(P.total(all(), true), 100);
});

test('adult Rule of Nines', () => {
  assert.equal(part('head', false), 9);
  assert.equal(part('right arm', false), 9);
  assert.equal(part('left arm', false), 9);
  assert.equal(part('anterior trunk', false), 18);
  assert.equal(part('back', false), 18);
  assert.equal(part('right leg', false), 18);
  assert.equal(part('left leg', false), 18);
  assert.equal(part('genitals', false), 1);
});

test('child chart: head 18, each leg 13.5, everything else as adult', () => {
  assert.equal(part('head', true), 18);
  assert.equal(part('right leg', true), 13.5);
  assert.equal(part('left leg', true), 13.5);
  for (const n of ['right arm', 'left arm', 'anterior trunk', 'back', 'genitals']) assert.equal(part(n, true), part(n, false), n);
});

test('a half mark is half the region', () => {
  assert.equal(P.total({ chest: 0.5 }, false), 4.5);
  assert.equal(P.total({ 'rleg-f': 0.5 }, true), 3.375);
});

test('estimate questions: the answer is offered once, and textbook cases come out right', () => {
  const by = Object.fromEntries(P.ESTIMATE.map(q => [q.id, q]));
  assert.equal(P.scenarioAnswer(by['arm-trunk']), 27); // bank question: anterior trunk + one arm = 27
  assert.equal(P.scenarioAnswer(by['both-arms']), 18);
  assert.equal(P.scenarioAnswer(by['c-head']), 18);    // bank question 533: infant head about 18
  assert.equal(P.scenarioAnswer(by['c-head-legs']), 45);
  for (const q of P.ESTIMATE) {
    const c = P.choices(q), ans = P.scenarioAnswer(q);
    assert.equal(c.filter(v => v === ans).length, 1, q.id);
    assert.ok(c.length >= 3, q.id);
    assert.equal(new Set(c).size, c.length, q.id);
  }
});

test('every paint target is reachable with whole and half regions', () => {
  for (const q of P.PAINT) {
    const vals = P.REGIONS.map(r => (q.child ? r.child : r.adult));
    // subset-sum over full and half marks, in quarter-percent steps
    let reach = new Set([0]);
    for (const v of vals) {
      const next = new Set(reach);
      for (const s of reach) { next.add(s + v * 4); next.add(s + v * 2); }
      reach = next;
    }
    assert.ok(reach.has(q.target * 4), q.id);
  }
});

/* Generated questions (depth round 2026-12): every answer recomputed here from the course's own chart, written out
   again (not read from burns.js), and the pools are hundreds of distinct cases. */
const ADULT = { 'head-f':4.5,'head-b':4.5, chest:9, abdomen:9, upback:9, lowback:9, genitals:1,
  'rarm-f':4.5,'rarm-b':4.5,'larm-f':4.5,'larm-b':4.5,'rleg-f':9,'rleg-b':9,'lleg-f':9,'lleg-b':9 };
const CHILD = { ...ADULT, 'head-f':9, 'head-b':9, 'rleg-f':6.75,'rleg-b':6.75,'lleg-f':6.75,'lleg-b':6.75 };
const sum = (m, child) => Object.entries(m).reduce((a, [k, f]) => a + (child ? CHILD : ADULT)[k] * f, 0);
const SEEDS = 20000;

test('generated estimates: the key is the chart sum plus the palms, and it is among four distinct choices', () => {
  const seen = new Set();
  for (let s = 1; s <= SEEDS; s++) {
    const q = P.genEstimate(s);
    const want = Math.round((sum(q.marks, q.child) + q.palms) * 1000) / 1000;
    assert.equal(P.qAnswer(q), want, q.text);
    const ch = P.choicesG(q);
    assert.equal(ch.length, 4, q.text);
    assert.equal(new Set(ch).size, 4);
    assert.ok(ch.includes(want));
    assert.ok(want > 0 && want <= 100);
    assert.ok(!/[—–]| - /.test(q.text), 'no dash punctuation: ' + q.text);
    seen.add((q.child ? 'c' : 'a') + JSON.stringify(Object.entries(q.marks).sort()) + q.palms);
    assert.deepEqual(P.byId('ge' + s).q, q, 'rebuilt from its id');
  }
  console.log('distinct estimate cases (burn patterns x chart x palms):', seen.size);
  assert.ok(seen.size >= 500);
});

test('generated paint targets are reachable and marks questions use whole regions only', () => {
  const targets = new Set(), marks = new Set();
  for (let s = 1; s <= SEEDS; s++) {
    const p = P.genPaint(s);
    assert.ok(p.target > 0 && p.target <= 100);
    targets.add((p.child ? 'c' : 'a') + p.target);
    const m = P.genMark(s);
    assert.ok(Object.values(m.marks).every(v => v === 1), m.text);
    assert.ok(Object.keys(m.marks).every(k => k in ADULT));
    marks.add((m.child ? 'c' : 'a') + Object.keys(m.marks).sort().join());
  }
  console.log('distinct paint targets:', targets.size, 'distinct mark patterns:', marks.size);
  assert.ok(targets.size >= 40);
  assert.ok(marks.size >= 300);
});

test('the authored questions still open from their ids', () => {
  for (const q of P.ESTIMATE) assert.equal(P.qAnswer(P.byId(q.id).q), P.scenarioAnswer(q));
  for (const q of P.PAINT) assert.equal(P.byId(q.id).kind, 'paint');
  assert.equal(P.byId('nope'), null);
});

test('every estimate answer and choice is a whole number or a quarter', () => {
  for (let s = 1; s <= SEEDS; s++) for (const v of P.choicesG(P.genEstimate(s))) assert.ok(Number.isInteger(v * 4), s + ': ' + v);
});

test('articles: "an 18 month old", "an 80 year old"', () => {
  for (let s = 1; s <= 5000; s++) for (const t of [P.genEstimate(s).text, P.genMark(s).text]) assert.ok(!/\bA (8|11|18|8\d) /.test(t) && !/\bAn (?!8|11|18)\d/.test(t), t);
});

test('a scald, steam or oil story goes only with small burns on the front and top of the body (review 2026-12-16)', () => {
  const FRONT = new Set(['head-f', 'chest', 'abdomen', 'rarm-f', 'larm-f']);
  let splash = 0;
  for (let s = 1; s <= SEEDS; s++) for (const q of [P.genEstimate(s), P.genMark(s)]) {
    if (!/coffee|hot water|hot tea|steam|cooking oil/.test(q.text)) continue;
    splash++;
    assert.ok(Object.keys(q.marks).every(k => FRONT.has(k)), q.text);
    assert.ok(!q.palms, q.text);
    assert.ok(sum(q.marks, q.child) <= (q.child ? 10 : 18), q.text);
  }
  assert.ok(splash > 100, 'splash stories still appear: ' + splash);
  assert.ok(!P.AREAS.some(a => /upper half of the back/.test(a.t)), 'the upper back is the upper half of the back: 9%, not 4.5%');
});

test('a child is never burned only on the genitals or only the lower back and buttocks (recheck 2026-12-17)', () => {
  const DIAPER = new Set(['genitals', 'lowback']);
  let kids = 0;
  for (let s = 1; s <= 20000; s++) for (const q of [P.genEstimate(s), P.genMark(s)]) {
    if (!q.child) continue;
    kids++;
    assert.ok(!Object.keys(q.marks).every(k => DIAPER.has(k)), q.id + ': ' + q.text);
  }
  assert.ok(kids > 5000, 'child cases: ' + kids);
});
