/* Avidity Lab: the model against every number its "?" sheet cites, the one idea it teaches (affinity is one site;
   avidity needs two sites to reach two epitopes at once, so the spacing decides it), and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/avidity-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const SLUG = 'avidity-lab';
const { M, model: X } = runtime(SLUG), P = X.P;
const read = (...p) => readFileSync(join(ROOT, 'immunology', ...p), 'utf8');
const data = JSON.parse(read('data', 'tools', SLUG + '.json')), js = read('assets', 'tools', SLUG + '.js'), css = read('assets', 'tools', SLUG + '.css');

test('the model matches every measured number the tool cites', () => assert.deepEqual(modelErrs(), []));

test('affinity is one site: a second arm changes nothing without a second epitope', () => {
  for (const kd of [1e-9, 3e-8, 3e-7]) {
    assert.equal(X.kdApp({ kd, free: true }).kd, kd);
    assert.equal(X.kdApp({ kd, nm: 10, ab: 'fab' }).kd, kd);
    assert.equal(X.share(kd, kd), 0.5);
  }
});

test('avidity is geometry: the same antibody gains much and then nothing as the epitopes move apart', () => {
  const kd = 3e-8, g = nm => X.kdApp({ kd, nm, ab: 'igg' });
  assert.ok(g(P.FLU.nm).beta > 15, 'a densely covered virus');
  assert.ok(g(P.HIV.nm).beta < g(P.FLU.nm).beta / 2, 'spikes far apart');
  assert.equal(g(34).beta, 1, 'out of reach');
  assert.equal(g(34).kd, kd, 'and the site keeps its own Kd');
});

test('the notes\u2019 own worked numbers', () => {
  assert.equal(Math.round(100 * X.share(5e-9, 1e-9)), 83);
  assert.equal(Math.round(100 * X.share(5e-9, 45e-9)), 10);
  assert.deepEqual([...X.marks(1e-9).map(m => Math.round(m[1] * 100))], [9, 50, 90]);
});

test('every problem of every type is sound, over 300 seeds', async () => {
  const map = await loadMap(), errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= 300; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); assert.equal(p.type, t.value); assert.ok(map.topicById(p.topic)); recheck(p, `${t.value} seed ${seedOf(i)}`, errs); }
  assert.deepEqual(errs.slice(0, 5), []);
});

test('the data file and the page pass the content check', async () => assert.deepEqual(check(data, await loadMap()), []));

test('every type has enough different problems to feel endless', () => {
  const want = { which: 60, arms: 60 };
  for (const t of X.TYPES) { const seen = new Set();
    for (let i = 1; i <= 400; i++) { const p = X.generate(M.rng(i * 101 + 3), t.value); seen.add(p.text + (p.options || []).map(o => o.t).join('/') + p.key); }
    assert.ok(seen.size >= (want[t.value] || 150), `${t.value} has only ${seen.size} different problems`); }
});

test('the page keeps the house rules', () => {
  assert.ok(!/[\u2013\u2014]/.test(js), 'no dashes used as punctuation');
  assert.ok(!/\b(colour|behaviour|analyse|recognise|labelled)\b/.test(js), 'American spelling');
  assert.ok(/invented/.test(js) && /not advice/.test(js), 'says it is invented and not advice');
  assert.ok(/avidity<\/b>, never higher affinity/.test(js), 'the named slip is answered on "?"');
  assert.ok(/K\.handle/.test(js), 'the spacing is a kit knob, so a keyboard works');
  assert.ok(/max-height:\s*none/.test(css) && /orientation:\s*landscape/.test(css) && /transition:\s*none/.test(css), 'small laptops, landscape phones and reduced motion');
  assert.ok(!/@@/.test(js + css), 'no template marks left');
});
