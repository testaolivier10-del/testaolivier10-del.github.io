/* Acid-Base Lab: the equation and the compensation rules worked out a second way, the course's own worked problems, the limits of an
   answer, and the validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, pH, expect as expectOf } from '../lib/humanphysiology-tool-checks/acid-base-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('acid-base-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'acid-base-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the equation gives the notes\u2019 own worked answers', () => {
  near(X.ph(24, 40), 7.40, 0.005, 'the usual blood');                 // the notes: 24 over 1.2 is a ratio of 20, pH 7.40
  near(X.ph(18, 48), 7.20, 0.006, 'the notes\u2019 first worked problem');   // 18 and 48 give 7.20
  near(X.hcoFor(7.46, 34), 23.4, 0.15, 'the notes\u2019 second worked problem');
  near(X.ph(9.5, 23), 7.24, 0.01, 'the notes\u2019 one disorder case');
  near(X.ph(40, 62), 7.43, 0.01, 'the notes\u2019 mixed disorder case');
});

test('the expected answers are the course\u2019s rules, worked out a second way', () => {
  for (const [kind, o] of [['ma', { HCO: 10 }], ['ma', { HCO: 12 }], ['mb', { HCO: 36 }], ['mb', { HCO: 38 }],
    ['ra', { PCO: 60, days: false }], ['ra', { PCO: 60, days: true }], ['rb', { PCO: 28, days: false }], ['rb', { PCO: 28, days: true }]]) {
    const st = X.state(kindTo(kind, o)), e = X.expect(st);
    near(e.want, expectOf(kind, Object.assign({ HCO: 24, PCO: 40 }, o)), 0.001, `${kind} ${JSON.stringify(o)}`);
  }
  near(X.expect(X.state({ cause: 'keto', v: 12 })).want, 26, 0.001, 'Winters at a bicarbonate of 12');       // 1.5 x 12 + 8
  near(X.expect(X.state({ cause: 'sedative', v: 20 })).want, 26, 0.001, 'one per 10 mmHg in the first hours');
  near(X.expect(X.state({ cause: 'sedative', v: 20, time: 'days' })).want, 32, 0.001, 'four per 10 mmHg after days');
  // the notes' own respiratory acidosis example: PCO2 60 gives 7.26 in the first hours and 7.35 after days
  near(X.blood(X.state({ cause: 'sedative', v: 20, ans: 26 })).pH, 7.26, 0.006, 'first hours');
  near(X.blood(X.state({ cause: 'sedative', v: 20, time: 'days', ans: 32 })).pH, 7.35, 0.006, 'after days');
  // the lungs stop near 55 mmHg, and the kidneys at 12 mmol/L
  assert.ok(X.expect(X.state({ cause: 'vomit', v: 14 })).want <= X.B.capP + 1e-9, 'the lungs are capped');
  assert.ok(X.expect(X.state({ cause: 'altitude', v: 18, time: 'days' })).want >= X.B.floorH - 1e-9, 'the kidneys have a floor');
});
function kindTo(kind, o) {
  if (kind === 'ma') return { cause: 'keto', v: 24 - o.HCO };
  if (kind === 'mb') return { cause: 'vomit', v: o.HCO - 24 };
  if (kind === 'ra') return { cause: 'sedative', v: o.PCO - 40, time: o.days ? 'days' : 'hours' };
  return { cause: 'altitude', v: 40 - o.PCO, time: o.days ? 'days' : 'hours' };
}

test('an answer moves the pH back, never past 7.40, and the ratio is what decides', () => {
  for (const P of X.PRESETS) {
    const st = X.state(P.s), e = X.expect(st), raw = X.blood(st, X.rest(st)), best = X.blood(st, e.want);
    assert.ok(Math.abs(best.pH - 7.4) < Math.abs(raw.pH - 7.4), `${P.id}: the answer did not help`);
    assert.ok((raw.pH - 7.4) * (best.pH - 7.4) > 0, `${P.id}: the answer overshot`);
    near(best.pH, 6.1 + Math.log10(best.HCO / (0.03 * best.PCO)), 1e-9, `${P.id}: the ratio decides`);
    const V = X.verdict(X.state(Object.assign({}, P.s, { ans: e.want })));
    assert.equal(V.id, 'fits', `${P.id}: the expected answer should fit`);
    assert.ok(V.took > 0.15 && V.took < 0.95, `${P.id}: the answer took out ${(V.took * 100).toFixed(0)}% of the change`);
  }
});

test('the verdict names what the student did, at every setting of every case', () => {
  for (const C of X.CAUSES) for (let v = 0; v <= C.max; v += C.step) {
    const mid = X.state({ cause: C.id, v: v }), e = X.expect(mid), r = X.rest(mid);
    const helps = Math.sign(e.want - r);
    const at = a => X.verdict(X.state({ cause: C.id, v: v, ans: a })).id;
    if (v === 0) { assert.equal(at(r), 'calm'); continue; }
    // a disorder too small for the rule to ask for anything: the picture says so, and there is nothing to grade
    if (helps === 0 || Math.abs(e.want - r) < 1) { assert.equal(at(r), 'fits', `${C.id} ${v}: too small to answer`); continue; }
    assert.equal(at(r), 'none', `${C.id} ${v}: no answer`);
    assert.equal(at(e.want), 'fits', `${C.id} ${v}: the rule itself`);
    assert.equal(at(r - helps * 6), 'wrong', `${C.id} ${v}: the wrong way`);
    if (Math.abs(e.want - r) > 7) assert.equal(at(r + helps * (Math.abs(e.want - r) / 2)), 'under', `${C.id} ${v}: half an answer`);
    assert.equal(at(e.want + helps * 7), 'over', `${C.id} ${v}: past the rule`);
  }
});

test('the anion gap is high only where an acid was added', () => {
  for (const C of X.CAUSES) for (const v of [4, 10, 14]) {
    if (v > C.max) continue;
    const g = X.gapOf(X.state({ cause: C.id, v: v }));
    near(g.gap, g.Na - g.Cl - g.HCO, 1e-9, 'the gap is the three ions');
    if (C.id === 'keto') assert.ok(g.gap > X.B.gap0 + 3, `${C.id} ${v}: a new acid should raise the gap`);
    else near(g.gap, X.B.gap0, 1e-9, `${C.id} ${v}: the gap should stay normal`);
  }
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(5);
  for (let i = 0; i < 800; i++) {
    const C = r.pick(X.CAUSES), st = X.state({ cause: C.id, v: r.int(0, C.max / C.step) * C.step, time: r() < 0.5 ? 'days' : 'hours', ans: r.between(X.B.loH, X.B.hiP, 3) });
    const say = plain(X.says(st)), o = X.blood(st);
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 470, `${say.length}: ${say}`);
    assert.ok(say.includes(X.num(o.pH, 2)), say);
    assert.ok(!/you should|your blood|see a doctor|talk to your doctor/i.test(say), say);
    assert.ok(/invented/.test(say) || st.v === 0, say);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) {
    const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []);
    assert.ok(seen.size > SEEDS * 0.6, `${t.value}: only ${seen.size} different problems of ${SEEDS}`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.7, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the grader takes a number with or without its unit, and refuses words', () => {
  const p = X.generate(M.rng(42), 'expect');
  assert.ok(X.check(p, String(p.key)).ok); assert.ok(X.check(p, p.key + ' ' + p.unit).ok);
  assert.ok(X.check(p, '').blank); assert.ok(X.check(p, 'higher').blank);
  assert.ok(!X.check(p, String(p.key * 2 + 5)).ok);
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
