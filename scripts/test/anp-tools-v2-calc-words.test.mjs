/* A&P Calculators and Word roots, tools v2 (docs/tools-v2-anp-calculators-brief.md, docs/tools-v2-anp-word-roots-brief.md):
   the generated Test yourself pools. Depth (owner 2026-12-16, "depth, not just breadth"): every kind, and every variant
   of a kind, has its own floor on distinct problems and distinct answers. Calculators: every answer is finite, graded
   right when typed as shown, right in the other unit the course uses (5,040 mL/min for 5.04 L/min), and the picture's
   inputs are inside what the picture can draw. Word roots: options are distinct, no distractor shares a content word
   with the key (no second defensible answer), and the key is the only longest or only shortest option at most 40% of
   the time; every body place's terms are built from its roots. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
function load(file, extra) {
  const window = {};
  const ctx = { window, location: { hash: '', search: '', pathname: '/' }, sessionStorage: { getItem: () => null, setItem() {} }, Math, JSON, console, ...extra };
  vm.createContext(ctx);
  vm.runInContext(read(file), ctx);
  return window;
}
const N = 4000;

test('calculators: every kind and variant is deep, finite and graded right', () => {
  const X = load('anatomy-physiology/assets/tools/calculators-explore.js').AnpCalcExplore;
  assert.equal(X.KINDS.length, 8, 'eight kinds, one per screen');
  for (const k of X.KINDS) {
    const texts = new Set(), answers = new Set(), byV = {};
    for (let s = 1; s <= N; s++) {
      const p = X.gen(k.id, s);
      assert.ok(isFinite(p.ans) && p.ans > 0, `${k.id} seed ${s}: answer ${p.ans}`);
      assert.ok(X.grade(p, p.ans.toFixed(p.dp)).ok, `${k.id} seed ${s}: the shown answer grades right`);
      assert.ok(X.grade(p, p.ans.toFixed(p.dp) + ' ' + p.unit).ok, `${k.id} seed ${s}: the answer with its unit grades right`);
      assert.ok(!X.grade(p, String(p.ans * 1.2 + 1)).ok, `${k.id} seed ${s}: a wrong answer grades wrong`);
      if (p.alt && p.alt[0] && /ml\/min|l\/min/.test(p.alt[0][0])) assert.ok(X.grade(p, String(p.ans * p.alt[0][1]) + ' ' + p.alt[0][0]).ok, `${k.id}: the other unit converts`);
      assert.equal(X.gen(k.id, s).text, p.text, `${k.id}: a seed always makes the same problem`);
      texts.add(p.text); answers.add(p.ans.toFixed(p.dp));
      (byV[p.v] = byV[p.v] || { t: new Set(), a: new Set() }).t.add(p.text); byV[p.v].a.add(p.ans.toFixed(p.dp));
      // the picture can draw these values
      const v = p.vals;
      if (k.scene === 'heart') assert.ok(v.HR * v.SV / 1000 <= 30, 'heart: fits 30 bottles');
      if (k.scene === 'breath') assert.ok(v.TV * v.RR / 1000 <= 30, 'breath: fits 30 bottles');
      if (k.scene === 'oxygen') assert.ok(v.CO * 10 <= 200 && v.CV < v.CA, 'oxygen: fits the tiles, venous below arterial');
      if (k.scene === 'kidney' && p.mask.C) assert.ok(v.U * v.V / v.P <= 800, 'kidney: fits the cylinder');
      if (k.scene === 'doses') assert.ok(v.KG * v.PER / v.CONC <= 16.5, 'doses: fits the syringe');
    }
    assert.ok(texts.size >= 1000, `${k.id}: ${texts.size} distinct problems (floor 1,000)`);
    assert.ok(answers.size >= 150, `${k.id}: ${answers.size} distinct answers (floor 150)`);
    for (const [v, o] of Object.entries(byV)) {
      assert.ok(o.t.size >= 150, `${k.id} variant ${v}: ${o.t.size} distinct problems (floor 150)`);
      assert.ok(o.a.size >= 25, `${k.id} variant ${v}: ${o.a.size} distinct answers (floor 25)`);
    }
  }
});

test('calculators: the formulas agree with the course', () => {
  const X = load('anatomy-physiology/assets/tools/calculators-explore.js').AnpCalcExplore;
  const S = Object.fromEntries(X.SCENES.map(s => [s.id, s]));
  assert.equal(S.heart.derive({ HR: 72, SV: 70 }).co, 5.04);
  assert.equal(S.oxygen.derive({ CO: 5, CV: 15 }).vo2, 250);
  assert.equal(Math.round(S.pressure.derive({ SBP: 120, DBP: 80 }).map), 93);
  const b = S.breath.derive({ TV: 500, RR: 12 }); assert.equal(b.ve, 6); assert.equal(b.va, 4.2);
  assert.equal(S.kidney.derive({ U: 120, V: 1 }).c, 120);
  assert.equal(S.body.derive({ KG: 70, H: 175 }).bmi.toFixed(1), '22.9');
  assert.equal(S.body.derive({ KG: 70, H: 175 }).bv, 4.9);
  assert.equal(Math.round(S.solutes.derive({ NA: 140, GL: 90 }).osm), 290);
  assert.equal(S.doses.derive({ KG: 70, PER: 2 }).ml, 2.8);
});

test('word roots: every kind is deep, options are fair and have one defensible answer', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data);
  assert.equal(M.KINDS.length, 5);
  const floors = { 'prefix-meaning': [300, 60], 'root-meaning': [600, 250], 'suffix-meaning': [600, 60], 'term-meaning': [800, 800], 'body-place': [150, 20] };
  for (const k of M.KINDS) {
    const qs = new Set(), answers = new Set();
    let n = 0, longest = 0, shortest = 0;
    for (let s = 1; s <= N; s++) {
      const q = M.gen(k.id, s);
      qs.add(q.key);
      if (q.options) {
        const key = q.options[q.answer];
        answers.add(key);
        assert.equal(new Set(q.options.map(o => o.toLowerCase())).size, q.options.length, `${k.id}: options are distinct`);
        assert.ok(q.options.length >= 3, `${k.id} seed ${s}: at least three options`);
        if (k.id !== 'term-meaning') q.options.forEach((o, i) => { if (i !== q.answer) assert.ok(!W.shares(o, key), `${k.id} seed ${s}: "${o}" shares a word with the key "${key}"`); });
        const L = q.options.map(o => o.length), mx = Math.max(...L), mn = Math.min(...L);
        n++;
        if (L[q.answer] === mx && L.filter(x => x === mx).length === 1) longest++;
        if (L[q.answer] === mn && L.filter(x => x === mn).length === 1) shortest++;
      } else answers.add(q.place);
    }
    const [fq, fa] = floors[k.id];
    assert.ok(qs.size >= fq, `${k.id}: ${qs.size} distinct questions (floor ${fq})`);
    assert.ok(answers.size >= fa, `${k.id}: ${answers.size} distinct answers (floor ${fa})`);
    if (n) {
      assert.ok(longest / n <= 0.4, `${k.id}: the key is the only longest option ${(longest / n * 100).toFixed(0)}% of the time`);
      assert.ok(shortest / n <= 0.4, `${k.id}: the key is the only shortest option ${(shortest / n * 100).toFixed(0)}% of the time`);
    }
  }
});

test('word roots: the body places name real roots and only terms about them', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const parts = new Map(data.parts.map(p => [p.id, p])), terms = new Map(data.terms.map(t => [t.id, t]));
  assert.ok(data.body.length >= 25, 'at least 25 places on the body');
  for (const pl of data.body) {
    for (const r of pl.roots) assert.equal(parts.get(r)?.type, 'root', `${pl.id}: ${r} is a root`);
    for (const id of pl.terms) assert.ok(terms.get(id)?.segs.some(s => pl.roots.includes(s[1])), `${pl.id}: ${id} is built from its roots`);
  }
  // per part type, dozens to hundreds of real terms
  const per = { prefix: new Set(), root: new Set(), suffix: new Set() };
  data.terms.forEach(t => t.segs.forEach(s => { if (s[1] && parts.has(s[1])) per[parts.get(s[1]).type].add(t.id); }));
  assert.ok(per.prefix.size >= 300 && per.root.size >= 800 && per.suffix.size >= 800, JSON.stringify(Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v.size]))));
});
