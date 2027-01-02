/* Flow Gating Lab: the model against every number its "?" sheet cites, the one idea it teaches (a percentage means
   nothing until you say what it is a percentage of), and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/flow-gating-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const SLUG = 'flow-gating-lab';
const { M, model: X } = runtime(SLUG);
const read = (...p) => readFileSync(join(ROOT, 'immunology', ...p), 'utf8');
const data = JSON.parse(read('data', 'tools', SLUG + '.json')), js = read('assets', 'tools', SLUG + '.js'), css = read('assets', 'tools', SLUG + '.css');

test('the model matches every number and range the tool cites', () => assert.deepEqual(modelErrs(), []));

test('the same cells are two percentages: of the gate, and of everything', () => {
  const all = X.cells('healthy'), g = X.gated(all, X.LGATE), pos = g.filter(c => c.CD4 >= X.P.CUT).length;
  assert.ok(Math.abs(100 * pos / all.length - (100 * g.length / all.length) * (100 * pos / g.length) / 100) < 1e-9);
  assert.ok(100 * pos / g.length > 2 * (100 * pos / all.length));
});

test('moving the gate changes the percentage and no cell', () => {
  const all = X.cells('healthy'), before = JSON.stringify(all.slice(0, 50));
  const a = X.gated(all, X.LGATE), b = X.gated(all, { ...X.LGATE, x1: 900, y1: 950 });
  const pc = l => 100 * l.filter(c => c.CD4 >= X.P.CUT).length / l.length;
  assert.ok(pc(a) > pc(b) + 10); assert.equal(JSON.stringify(X.cells('healthy').slice(0, 50)), before);
});

test('raising the line can only lower the share positive', () => {
  const g = X.gated(X.cells('healthy'), X.LGATE); let last = 101;
  for (let cut = 30; cut < 2e5; cut *= 1.4) { const q = X.quads(g, 'CD4', 'CD8', cut), v = q.xnP + q.xyP; assert.ok(v <= last + 1e-9); last = v; }
});

test('an empty gate is safe', () => { const q = X.quads([], 'CD4', 'CD8', 400); assert.equal(q.xnP, 0); assert.equal(X.median([], 'CD4'), 0); });

test('every problem of every type is sound, over 300 seeds', async () => {
  const map = await loadMap(), errs = [];
  for (const t of X.TYPES) for (let i = 1; i <= 300; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); assert.equal(p.type, t.value); assert.ok(map.topicById(p.topic)); recheck(p, `${t.value} seed ${seedOf(i)}`, errs); }
  assert.deepEqual(errs.slice(0, 5), []);
});

test('the data file and the page pass the content check', async () => assert.deepEqual(check(data, await loadMap()), []));

test('every type has enough different problems to feel endless', () => {
  for (const t of X.TYPES) { const seen = new Set();
    for (let i = 1; i <= 400; i++) { const p = X.generate(M.rng(i * 101 + 3), t.value); seen.add(p.text + (p.options || []).map(o => o.t).join('/') + p.key + JSON.stringify([p.a, p.b, p.ids])); }
    assert.ok(seen.size >= 100, `${t.value} has only ${seen.size} different problems`); }
});

test('the page keeps the house rules', () => {
  assert.ok(!/[\u2013\u2014]/.test(js), 'no dashes used as punctuation');
  assert.ok(!/\b(colour|behaviour|analyse|recognise|labelled|per cent)\b/.test(js), 'American spelling');
  assert.ok(/invented/.test(js) && /not advice/.test(js), 'says that the samples are invented and that this is not advice');
  assert.ok(/K\.handle/.test(js), 'the gate is moved by kit knobs, which work with a keyboard');
  assert.ok(/max-height:\s*none/.test(css) && /orientation:\s*landscape/.test(css) && /transition:\s*none/.test(css), 'small laptops, landscape phones and reduced motion');
  assert.ok(!/@@/.test(js + css), 'no template marks left');
});
