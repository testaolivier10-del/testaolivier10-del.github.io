/* Chromosome Lab: its model (genetics/assets/tools/math/chromosome-lab.js) against separate enumerations, and its
   validator (300 problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/genetics-tool-checks/_shared.mjs';
import { check, recheck, meiosis, rejoin, canon, fits, seedOf } from '../lib/genetics-tool-checks/chromosome-lab.mjs';
import { ROOT, loadMap } from '../lib/genetics-build.mjs';

const { M, model: X } = runtime('chromosome-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'tools', 'chromosome-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), srt = a => [...a].sort().join(' ');

test('every mistake, alone or together, facing every way: 16,384 meioses match chromatids moved one by one', () => {
  const bits = (k, n) => Array.from({ length: n }, (_, i) => (k >> i) & 1);
  for (let k = 0; k < 1 << 14; k++) {
    const b = bits(k, 14), o = { mi: b.slice(0, 2), mii: b.slice(2, 6), face: b.slice(6, 8), side: b.slice(8, 10), sideII: b.slice(10, 14) };
    const a = arr(X.run(o)), e = meiosis(o);
    assert.deepEqual(a.gam.map(srt), e.gam.map(srt)); assert.deepEqual(a.mid.map(srt), e.mid.map(srt));
    assert.equal(a.gam.flat().length, 8);
  }
  const lab = o => arr(X.run(o)).gam.map(g => X.nLabel(g, 2)).sort();
  assert.deepEqual(lab({}), ['n', 'n', 'n', 'n']);
  assert.deepEqual(lab({ mi: [1, 0] }), ['n + 1', 'n + 1', 'n − 1', 'n − 1']);
  assert.deepEqual(lab({ mii: [0, 1, 0, 0] }), ['n', 'n', 'n + 1', 'n − 1']);
  assert.equal(X.nLabel([0, 1], 2), 'n + 1 − 1');
});

test('every inversion of up to 7 regions, every centromere, every crossover: products match cut and rejoin', () => {
  let n = 0;
  for (let L = 3; L <= 7; L++) for (let k = 0; k <= L; k++) {
    const seq = 'ABCDEFG'.slice(0, L).split(''); seq.splice(k, 0, 'o');
    for (let i0 = 0; i0 < seq.length; i0++) for (let i1 = i0 + 1; i1 < seq.length; i1++) for (const s of arr(X.spots({ seq, i0, i1 }))) {
      const c = { seq, i0, i1 }, x = arr(X.cross(c, s.g)); n++;
      assert.deepEqual(x.slice(1, 3).map(q => canon(X.text(q.items))).sort(), rejoin(c, s.g).map(canon).sort());
      const cen = x.map(q => q.items.filter(z => z.c === 'o').length);
      assert.equal(cen[1] + cen[2], 2); // nothing is lost between the two
      const per = X.peri(c), left = i0, right = seq.length - 1 - i1;
      if (!s.inside) assert.ok(x.every(q => q.fate.ok));
      else if (!per) assert.deepEqual(x.slice(1, 3).map(q => q.fate.kind).sort(), ['none', 'two']);
      else assert.ok(x.slice(1, 3).every(q => q.fate.kind === (left || right ? 'dup' : 'cross')));
    }
  }
  assert.ok(n > 1000);
});

test('the two examples of the notes come out letter for letter', () => {
  assert.equal(X.text(X.order(X.PARA, 1).map(c => ({ h: 1, c }))), '○ a d c b e');
  const a = X.cross(X.PARA, 2); assert.equal(X.text(a[1].items), '○ A B c d a ○'); assert.equal(X.text(a[2].items), 'e b C D E');
  const b = X.cross(X.PERI, 1); assert.equal(X.text(b[1].items), 'A B ○ c a'); assert.equal(X.text(b[2].items), 'd b ○ C D');
  assert.equal(X.fateText(b[1].fate), 'A twice, no D'); assert.equal(X.fateText(b[2].fate), 'D twice, no A');
});

test('a translocation carrier: alternate is balanced, both adjacent patterns are not, as the notes say', () => {
  const t = l => X.dupText(X.transFate(X.TRANS, l).twice, X.transFate(X.TRANS, l).none) || 'balanced';
  assert.deepEqual(['alternate', 'adj1', 'adj2'].map(s => arr(X.SEG[s].pairs).map(t)), [['balanced', 'balanced'], ['B twice, no D', 'D twice, no B'], ['A twice, no C', 'C twice, no A']]);
  for (const s of ['alternate', 'adj1', 'adj2']) for (const p of X.SEG[s].pairs) assert.equal(X.segOf(p), s);
});

test('families of the notes, and every family with markers 1 to 5', () => {
  assert.deepEqual(arr(X.origins([1, 2], [3, 4], [1, 2, 3])), ['mo1']); assert.deepEqual(arr(X.origins([1, 2], [3, 4], [1, 3, 3])), ['fa2']);
  assert.deepEqual(arr(X.origins([2, 6], [4, 6], [2, 4, 4])), ['fa2']); assert.deepEqual(arr(X.origins([2, 6], [4, 6], [2, 4, 6])), ['mo1', 'fa1']);
  const v = [1, 2, 3, 4, 5];
  for (const a of v) for (const b of v) for (const c of v) for (const d of v) for (const x of v) for (const y of v) for (const z of v) if (x <= y && y <= z)
    assert.deepEqual(arr(X.origins([a, b], [c, d], [x, y, z])).sort(), fits([a, b], [c, d], [x, y, z]).sort());
});

test('the shipped data passes: 300 problems of every type, one right answer each', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of ['lineup', 'origin', 'strand', 'fate', 'trans']) { const p = arr(X.generate(M.rng(seedOf(3)), t)), errs = []; p.answer = p.options.find(o => o.key !== p.answer).key; recheck(p, 'planted', errs); assert.ok(errs.length, t); }
  const q = arr(X.generate(M.rng(5), 'make')), e2 = []; q.face = [1 - q.face[0], q.face[1]]; q.target = [0, 2, 3]; recheck(q, 'planted', e2);
  assert.ok(check({ ...data, topic: 'nope' }, loadMap()).some(e => /topic/.test(e)));
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /lineup/.test(e)));
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'genetics', 'assets', 'tools', 'chromosome-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'genetics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'chromosome-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio);
});
