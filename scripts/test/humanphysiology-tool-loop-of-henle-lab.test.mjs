/* Loop of Henle Lab: the two moves run a second way, the course's own figures, what each change does to the gradient, and the
   validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, roundAgain, runAgain } from '../lib/humanphysiology-tool-checks/loop-of-henle-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('loop-of-henle-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'loop-of-henle-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`), plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the notes’ own worked step', () => {
  // "the bottom level has 400 on both sides ... 500 in the descending limb and tissue, 300 in the ascending limb"
  const st = X.state(); st.A = st.A.map(() => 400); st.I = st.I.map(() => 400); X.pump(st);
  near(st.I[0], 500, 1e-9, 'the tissue'); near(st.A[0], 300, 1e-9, 'the rising limb'); near(st.D[0], 500, 1e-9, 'the falling limb follows the tissue');
  // and the top level of the notes' panel: 300 and 200 give 350 and 150
  const q = X.state(); q.A = q.A.map(() => 200); q.I = q.I.map(() => 300); X.pump(q);
  near(q.I[0], 350, 1e-9); near(q.A[0], 150, 1e-9);
});

test('the usual loop settles where the course says', () => {
  const end = X.steady(X.state(), 600);
  near(X.tip(end), 1200, 40, 'the tissue at the tip');
  near(end.I[0], 300, 40, 'the cortex');
  near(X.out(end), 100, 25, 'the fluid leaving the rising limb');
  near(X.urine(end), X.tip(end), 1, 'with ADH the urine matches the tip');
  const off = X.steady(X.state({ adh: false }), 600);
  assert.ok(X.urine(off) >= 50 && X.urine(off) < 120, `without ADH the urine is ${X.urine(off).toFixed(0)}`);
  assert.ok(X.tip(off) > 1000, 'the gradient itself does not depend on ADH in this model');
});

test('the model and a second run of the same two moves agree', () => {
  for (const o of [{}, { len: 'short' }, { len: 'long' }, { fast: true }, { pumps: false }, { leaky: true }]) {
    for (const r of [1, 2, 7, 30]) {
      const a = X.after(X.state(o), r), b = runAgain(X, o, r);
      for (let i = 0; i < a.n; i++) for (const k of ['I', 'A', 'D']) near(a[k][i], b[k][i], 0.02, `${JSON.stringify(o)} after ${r}, level ${i + 1} ${k}`);
      assert.equal(a.rounds, r);
    }
  }
});

test('it climbs round by round and then stops climbing', () => {
  let last = 300;
  for (const r of [1, 2, 5, 10, 20, 60]) { const t = X.tip(X.after(X.state(), r)); assert.ok(t > last, `round ${r}: ${t.toFixed(0)} is not above ${last.toFixed(0)}`); last = t; }
  const a = X.tip(X.after(X.state(), 300)), b = X.tip(X.after(X.state(), 900));
  assert.ok(b - a < 6, `it is still climbing after 300 rounds: ${a.toFixed(0)} then ${b.toFixed(0)}`);
  // the tissue is saltier the deeper it goes, and the rising limb is the most dilute thing in the picture
  const end = X.steady(X.state(), 600);
  for (let i = 1; i < end.n; i++) assert.ok(end.I[i] > end.I[i - 1] + 20, `level ${i + 1} is not saltier than the one above it`);
  assert.ok(X.out(end) < end.I[0], 'the fluid leaving the loop should be more dilute than the cortex');
});

test('each change does what the notes say it should', () => {
  const usual = X.tip(X.steady(X.state(), 600));
  assert.ok(X.tip(X.steady(X.state({ len: 'short' }), 600)) < usual - 200, 'a short loop');
  assert.ok(X.tip(X.steady(X.state({ len: 'long' }), 600)) > usual + 150, 'a long loop');
  assert.ok(X.tip(X.steady(X.state({ fast: true }), 600)) < usual - 300, 'fast blood washes it out');
  near(X.tip(X.steady(X.state({ pumps: false }), 600)), 300, 1e-6, 'blocked pumps');
  near(X.tip(X.steady(X.state({ leaky: true }), 600)), 300, 1e-6, 'water through the rising limb');
  // a gradient already built washes away when the pumps stop
  const built = X.steady(X.state(), 600), stop = X.state({ len: built.len, pumps: false, I: built.I, A: built.A, D: built.D, rounds: built.rounds });
  assert.ok(X.tip(X.after(stop, 12)) < X.tip(built) - 300, 'the gradient should fall away with the pumps blocked');
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(4);
  for (let i = 0; i < 400; i++) {
    const st = X.after(X.state({ len: r.pick(['short', 'usual', 'long']), pumps: r() < 0.8, fast: r() < 0.3, adh: r() < 0.7, leaky: r() < 0.2 }), r.int(0, 30));
    const say = plain(X.says(st));
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 470, `${say.length}: ${say}`);
    if (st.rounds) assert.ok(say.includes(X.num(X.tip(st))), say);
    assert.ok(!/you should|your kidneys|see a doctor/i.test(say), say);
  }
});

test('the sentence never claims a step, a climb or a gradient that is not there', () => {
  const say = st => plain(X.says(st)), at = (o, r, half) => { const s = X.after(X.state(o), r); if (half) X.pump(s); return s; };
  assert.match(say(X.state()), /Everything is at 300/); assert.doesNotMatch(say(at({}, 0, true)), /Everything is at 300/);
  for (const o of [{ pumps: false }, { leaky: true }]) for (const r of [0, 3, 40]) for (const h of [false, true]) { const t = say(at(o, r, h)); if (r || h) { assert.doesNotMatch(t, /200 mOsm|climbing|as much as the pumps add/, t); assert.match(t, /no gradient/, t); } }
  for (const o of [{}, { len: 'short' }, { len: 'long' }]) for (const h of [false, true]) { assert.match(say(at(o, 2, h)), /still climbing/); assert.match(say(at(o, 400, h)), /as far as this loop goes/); }
  const built = X.steady(X.state(), 400), fast = X.state({ fast: true, I: built.I, A: built.A, D: built.D, rounds: 9 }); assert.match(say(X.after(fast, 2)), /washing down/);
  assert.ok(X.tip(X.after(fast, 2)) < X.tip(built));
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 65537 + 3), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []); assert.ok(seen.size > ({ leaves: 5, flat: 5, dilute: 60 }[t.value] || SEEDS * 0.4), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.75, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
