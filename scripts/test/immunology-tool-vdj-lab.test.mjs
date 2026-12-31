/* V(D)J Lab: the model against every rule and number its "?" sheet cites, the one idea it teaches (choice makes
   thousands, the ragged seam makes the rest, and two joints in three are unreadable), and its validator (seeded
   problems of every type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/immunology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, modelErrs } from '../lib/immunology-tool-checks/vdj-lab.mjs';
import { ROOT, loadMap } from '../lib/immunology-build.mjs';

const { M, model: X } = runtime('vdj-lab');
const P = X.P;
const data = JSON.parse(readFileSync(join(ROOT, 'immunology', 'data', 'tools', 'vdj-lab.json'), 'utf8'));
const js = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'vdj-lab.js'), 'utf8');
const css = readFileSync(join(ROOT, 'immunology', 'assets', 'tools', 'vdj-lab.css'), 'utf8');

test('the model matches every rule and number the tool cites', () => {
  assert.deepEqual(modelErrs(), []);
});

test('the 12/23 rule, and why a heavy chain always takes a D', () => {
  assert.equal(X.join({ locus: 'heavy', left: 'V1', right: 'J1' }).ok, false);
  assert.match(X.join({ locus: 'heavy', left: 'V1', right: 'J1' }).why, /23/);
  assert.equal(X.join({ locus: 'heavy', left: 'V1', right: 'D1' }).ok, true);
  assert.equal(X.join({ locus: 'heavy', left: 'D1', right: 'J1' }).ok, true);
  assert.equal(X.join({ locus: 'kappa', left: 'V1', right: 'J1' }).ok, true, 'kappa joins V straight to J');
});

test('P nucleotides mirror the end beside them, and a trimmed end has none', () => {
  assert.equal(X.revComp('GA'), 'TC', 'the notes\u2019 own example');
  const j = X.join({ locus: 'kappa', left: 'V1', right: 'J1', trimL: 0, trimR: 0, n: 0, seed: 3 });
  assert.equal(j.pL, X.revComp('TGTCAGCAG'.slice(-P.PLEN)));
  assert.equal(j.pR, X.revComp('TGGACGTTCGGC'.slice(0, P.PLEN)));
  const t = X.join({ locus: 'kappa', left: 'V1', right: 'J1', trimL: 1, trimR: 2, n: 0, seed: 3 });
  assert.equal(t.pL, '');
  assert.equal(t.pR, '');
  assert.equal(t.lost, 3);
});

test('only a remainder of zero reads through', () => {
  for (const n of [0, 1, 2, 3, 4, 5, 6]) {
    const j = X.join({ locus: 'kappa', left: 'V1', right: 'J1', n, seed: 9 });
    assert.equal(j.extra, 2 * P.PLEN + n);
    assert.equal(j.inFrame, j.extra % 3 === 0);
  }
  const trimmed = X.join({ locus: 'kappa', left: 'V1', right: 'J1', trimL: 2, trimR: 2, n: 1, seed: 9 });
  assert.equal(trimmed.extra, 1);
  assert.equal(trimmed.lost, 4);
  assert.equal(trimmed.shift, ((1 - 4) % 3 + 3) % 3);
});

test('the counting the course notes work out', () => {
  const c = X.combos({ hv: 12, hd: 5, hj: 4, kv: 10, kj: 3, lv: 6, lj: 2 });
  assert.equal(c.heavy, 240);
  assert.equal(c.kappa, 30);
  assert.equal(c.lambda, 12);
  assert.equal(c.light, 42, 'kappa or lambda, so added');
  assert.equal(c.whole, 10080);
  assert.ok(Math.abs(X.tries(2) - 5 / 9) < 1e-12);
  assert.equal(X.trecDivisions(32), 5);
});

test('a joint between two units the page has merged uses the ends they still have', () => {
  const dj = X.joinOn({ n: 'D1', seq: 'GGTATAACT', rss: 12 }, { n: 'J2', seq: 'TACTTTGACTAC', rss: 23 }, { n: 2, seed: 4 });
  assert.equal(dj.ok, true);
  const v = X.joinOn({ n: 'V1', seq: 'TGTGCGAGA', rss: 23 },
    { n: 'D1J2', seq: dj.seq, leftSeq: 'GGTATAACT', rss: 12 }, { n: 1, seed: 5 });
  assert.equal(v.ok, true);
  assert.equal(v.pR, X.revComp('GGTATAACT'.slice(0, P.PLEN)), 'the D keeps its own V-side end');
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
  const want = { who: 8, rule: 20, frame: 30 };
  for (const t of X.TYPES) {
    const seen = new Set();
    for (let i = 1; i <= 400; i++) {
      const p = X.generate(M.rng(i * 101 + 3), t.value);
      seen.add(p.text + '|' + (p.options || []).map(o => o.t).join('/') + '|' + p.key);
    }
    assert.ok(seen.size >= (want[t.value] || 60), `${t.value} has only ${seen.size} different problems`);
  }
});

test('the page keeps the house rules', () => {
  assert.ok(!/[\u2013\u2014]/.test(js), 'no dashes used as punctuation');
  assert.ok(!/\b(colour|behaviour|analyse|recognise|labelled)\b/.test(js), 'American spelling');
  assert.ok(/window\.__vj/.test(js), 'the checks can drive the page');
  assert.ok(/vj-hit/.test(js) && /aria-pressed/.test(js), 'the segments are real buttons, so a keyboard works');
  assert.ok(/max-height:\s*none/.test(css), 'Check is never hidden in the stage scroll box on a small laptop');
  assert.ok(/orientation:\s*landscape/.test(css), 'a phone on its side is handled');
  assert.ok(/transition:\s*none/.test(css), 'with motion off a new height must not lag a frame');
  for (const t of X.TYPES) assert.ok(js.includes("'" + t.value + "'"), `the page handles the type ${t.value}`);
});
