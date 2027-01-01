/* Transplant Match Lab: the model against every rule and number its "?" sheet cites, the one idea it teaches (a match
   compares genes, a crossmatch looks for antibody, and only the second can stop an operation), and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/transplant-match-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const SLUG = 'transplant-match-lab';
const { M, model: X } = runtime(SLUG);
const read = (...p) => readFileSync(join(ROOT, 'immunology', ...p), 'utf8');
const data = JSON.parse(read('data', 'tools', SLUG + '.json')), js = read('assets', 'tools', SLUG + '.js'), css = read('assets', 'tools', SLUG + '.css');

test('the model matches every rule and number the tool cites', () => assert.deepEqual(modelErrs(), []));

test('match and crossmatch are independent: every combination exists among the cases', () => {
  const v = (c, d, t) => { const k = X.caseOf(c); return X.verdict(k.donors.find(x => x.id === d), k.patients[0], t || 'cdc'); };
  assert.equal(v('family', 'br').count, 6); assert.equal(v('family', 'br').stop, '', 'six new types do not stop it');
  assert.equal(v('wrong', 'si').count, 0); assert.equal(v('wrong', 'si').stop, 'blood', 'a full match does not save it');
  assert.equal(v('preg', 'da').count, v('preg', 'so').count, 'two children, equally mismatched');
  assert.equal(v('preg', 'da').stop, 'cross'); assert.equal(v('preg', 'so').stop, '');
});

test('mismatches are counted from donor to patient, and two equal copies count once', () => {
  const d = { haps: [{ A: 'A1', B: 'B8', DR: 'DR7' }, { A: 'A24', B: 'B57', DR: 'DR7' }] }, p = { haps: [{ A: 'A1', B: 'B8', DR: 'DR3' }, { A: 'A2', B: 'B44', DR: 'DR4' }] };
  assert.equal(X.mism(d, p), 3); assert.equal(X.mism(p, d), 4);
});

test('a more sensitive test never turns a positive crossmatch negative', () => {
  for (const lv of [0, 1, 2, 3]) { const d = { haps: [{ A: 'A2', B: 'B7', DR: 'DR1' }, { A: 'A3', B: 'B8', DR: 'DR4' }] }, r = ['cdc', 'flow', 'bead'].map(t => X.cross(d, { A2: lv }, t).positive);
    assert.deepEqual(r, [lv >= 3, lv >= 2, lv >= 1]); }
});

test('each further antibody can only raise the cPRA', () => {
  let last = 0; const L = [];
  for (const t of ['A2', 'B44', 'DR4', 'B7', 'DR15', 'A1', 'B35', 'A3']) { L.push(t); const c = X.cpra(L); assert.ok(c >= last); last = c; }
  assert.ok(last > 0.9 && last < 1, 'nearly everyone ruled out, not all');
});

test('every problem of every type is sound, over 300 seeds', async () => {
  const map = await loadMap(), errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= 300; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); assert.equal(p.type, t.value); assert.ok(map.topicById(p.topic)); recheck(p, `${t.value} seed ${seedOf(i)}`, errs); }
  assert.deepEqual(errs.slice(0, 5), []);
});

test('the data file and the page pass the content check', async () => assert.deepEqual(check(data, await loadMap()), []));

test('every type has enough different problems to feel endless', () => {
  const want = { tests: 12, sibs: 18 };
  for (const t of X.TYPES) { const seen = new Set();
    for (let i = 1; i <= 400; i++) { const p = X.generate(M.rng(i * 101 + 3), t.value); seen.add(p.text + (p.options || []).map(o => o.t).join('/') + p.key + JSON.stringify([p.d, p.p, p.dns, p.pts])); }
    assert.ok(seen.size >= (want[t.value] || 90), `${t.value} has only ${seen.size} different problems`); }
});

test('the page keeps the house rules', () => {
  assert.ok(!/[\u2013\u2014]/.test(js), 'no dashes used as punctuation');
  assert.ok(!/\b(colour|behaviour|analyse|recognise|labelled)\b/.test(js), 'American spelling');
  assert.ok(/invented/.test(js) && /not advice/.test(js), 'says that everyone is invented and that this is not advice');
  assert.ok(/tm-hit/.test(js) && /aria-pressed/.test(js), 'the people are real buttons');
  assert.ok(/max-height:\s*none/.test(css), 'Check is never hidden in the stage scroll box');
  assert.ok(/orientation:\s*landscape/.test(css) && /transition:\s*none/.test(css), 'landscape phones and reduced motion are handled');
  assert.ok(!/@@/.test(js + css), 'no template marks left');
  for (const t of X.TYPES) if (t.value !== 'tests') assert.ok(js.includes("'" + t.value + "'"), `the page draws the type ${t.value}`);
});
