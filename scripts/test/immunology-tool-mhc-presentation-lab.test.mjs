/* MHC Presentation Lab: the model against every number its "?" sheet cites, the one idea it teaches (where the
   protein was decides which class carries it, and the groove decides which pieces fit), and its validator
   (seeded problems of every type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/mhc-presentation-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const { M, model: X } = runtime('mhc-presentation-lab');
const P = X.P;
const data = JSON.parse(readFileSync(join(ROOT, 'immunology', 'data', 'tools', 'mhc-presentation-lab.json'), 'utf8'));
const js = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'mhc-presentation-lab.js'), 'utf8');
const css = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'mhc-presentation-lab.css'), 'utf8');
const at = (o, t) => X.at(X.run(o), t);

test('the model matches every number the tool cites', () => {
  assert.deepEqual(modelErrs(), []);
});

test('the supply is the course notes\u2019 own worked problem', () => {
  assert.equal(X.shownIn(4000, 0.25, 2000, 60), 30);
  assert.equal(X.shownPerMin(4000, 0.25, 2000), 0.5);
  assert.equal(X.supplyOf(), 30);
});

test('where the protein was decides which class carries it', () => {
  const a = at({ route: 'cytosol' }, 24), b = at({ route: 'outside' }, 24);
  assert.ok(a.cls1 > 100 && a.cls2 === 0, 'made inside: class I only');
  assert.ok(b.cls2 > 100 && b.cls1 === 0, 'taken in: class II only');
  const c = at({ route: 'cross' }, 24);
  assert.ok(c.cls1 > 0 && c.cls2 > 0, 'a dendritic cell cross-presents');
  assert.ok(Math.abs(c.cls1 / a.cls1 - P.CROSS) < 0.02);
});

test('one part out, one step stopped, and the other route runs on', () => {
  for (const [part, pool, route, dead, keep] of [
    ['prot', 'protein', 'cytosol', 'cls1', 'cls2'], ['tap', 'cyt', 'cytosol', 'cls1', 'cls2'],
    ['b2m', 'er', 'cytosol', 'cls1', 'cls2'], ['cath', 'swal', 'outside', 'cls2', 'cls1']]) {
    const broken = at({ route, ko: part }, 24), whole = at({ route }, 24);
    assert.equal(broken.stop, part);
    assert.ok(broken[pool] > 5 * Math.max(whole[pool], 1), `${part}: the pieces pile up at its step`);
    assert.ok(broken[dead] < 1, `${part}: nothing comes out behind it`);
    const other = route === 'cytosol' ? 'outside' : 'cytosol';
    assert.equal(at({ route: other, ko: part }, 24)[keep], at({ route: other }, 24)[keep], `${part}: the other route is untouched`);
  }
});

test('the three mice: a ready-cut peptide tells TAP from beta-2 microglobulin', () => {
  assert.ok(at({ route: 'cytosol', ko: 'tap' }, 24).cls1 < 1);
  assert.ok(at({ route: 'cytosol', ko: 'b2m' }, 24).cls1 < 1, 'both faults look the same without the test');
  assert.ok(at({ route: 'cytosol', ko: 'tap', add: 1 }, 24).cls1 > 50, 'the peptide steadies class I with no TAP');
  assert.ok(at({ route: 'cytosol', ko: 'b2m', add: 1 }, 24).cls1 < 1, 'with no beta-2 microglobulin there is nothing to steady');
});

test('the groove: the notes\u2019 own four peptides, graded with the measured table', () => {
  assert.equal(X.fit('GLNKTSEDV', 'A*02:01').verdict, 'fits');
  assert.notEqual(X.fit('GANKTSEDV', 'A*02:01').verdict, 'fits');
  assert.equal(X.fit('SLPRQGYAK', 'A*02:01').verdict, 'no');
  assert.equal(X.fit('TLPHQEAGL', 'A*02:01').verdict, 'fits');
  assert.ok(X.fit('GLNKTSEDV', 'A*02:01').score > X.fit('TLPHQEAGL', 'A*02:01').score, 'valine beats leucine at the last position');
  assert.equal(X.fit('GLNKTSEDVA', 'A*02:01').verdict, 'no', 'a closed groove fixes the length');
  assert.equal(X.fit('GRNKTSEDL', 'B*27:05').verdict, 'fits', 'B*27:05 wants arginine at position 2');
  assert.equal(X.fit('GLNKTSEDL', 'B*27:05').verdict, 'no');
});

test('the two sums the notes work out', () => {
  assert.equal(X.windows(150, 9), 142);
  assert.equal(X.windows(150, 15), 136);
  assert.equal(Math.round(X.specific(420, 1740, 3720)), 40);
});

test('every problem of every type is sound, over 300 seeds', async () => {
  const map = await loadMap(), errs = [];
  for (const t of X.TYPES) {
    for (let i = 1; i <= 300; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value);
      assert.equal(p.type, t.value);
      assert.ok(map.topicById(p.topic), `${t.value}: unknown topic ${p.topic}`);
      recheck(p, `${t.value} seed ${seedOf(i)}`, errs);
    }
  }
  assert.deepEqual(errs.slice(0, 5), []);
});

test('the data file and the page pass the content check', async () => {
  assert.deepEqual(check(data, await loadMap()), []);
});

test('every type has enough different problems to feel endless', () => {
  for (const t of X.TYPES) {
    const seen = new Set();
    for (let i = 1; i <= 400; i++) {
      const p = X.generate(M.rng(i * 101 + 3), t.value);
      seen.add(p.text + '|' + (p.options || []).map(o => o.t).join('/') + '|' + p.key);
    }
    const want = t.value === 'parts' ? 9 : 40;
    assert.ok(seen.size >= want, `${t.value} has only ${seen.size} different problems`);
  }
});

test('the page keeps the house rules', () => {
  assert.ok(!/[\u2013\u2014]/.test(js), 'no dashes used as punctuation');
  assert.ok(!/\b(colour|behaviour|analyse|recognise|labelled|tumour)\b/.test(js.replace(/aria-label/g, '')), 'American spelling');
  assert.ok(/window\.__mp/.test(js), 'the checks can drive the page');
  assert.ok(/max-height:\s*none/.test(css), 'Check is never hidden in the stage scroll box on a small laptop');
  assert.ok(/orientation:\s*landscape/.test(css), 'a phone on its side is handled');
  assert.ok(/transition:\s*none/.test(css), 'with motion off a new height must not lag a frame');
  for (const t of X.TYPES) assert.ok(js.includes("'" + t.value + "'"), `the page handles the type ${t.value}`);
});
