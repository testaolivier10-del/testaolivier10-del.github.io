/* Surface Slices Lab: its model (collegecalculus/assets/tools/math/surface-slices-lab.js) against conics measured from the printed equations, typed
   answers, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegecalculus-tool-checks/_shared.mjs';
import { check, recheck, conic, nameOf, same, eq, drawn, arr, seedOf } from '../lib/collegecalculus-tool-checks/surface-slices-lab.mjs';
import { ROOT, loadMap } from '../lib/collegecalculus-build.mjs';

const { M, Tex, model: X } = runtime('surface-slices-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegecalculus', 'data', 'tools', 'surface-slices-lab.json'), 'utf8')), by = id => X.CASES.find(f => f.id === id);

test('the notes: slices of the bowl, the saddle, the tube and the hyperboloids', () => {
  const n = (id, i, c) => X.cut(by(id), i, c), is = (id, i, c, name, tex) => { const s = n(id, i, c); assert.equal(s.name, name, `${id} ${i} ${c}`); if (tex) assert.equal(s.tex, tex); };
  is('bowl', 2, 4, 'ellipse', 'x^2 + 2y^2 = 4'); is('bowl', 2, 0, 'point'); is('bowl', 2, -0.5, 'none'); is('bowl', 0, 0, 'par', 'z = 2y^2'); is('bowl', 1, 0, 'par', 'z = x^2'); is('saddle', 2, 1, 'hyp', 'y^2 - x^2 = 1'); is('saddle', 2, 0, 'cross'); is('saddle', 1, 1, 'par', 'z = 1 - x^2'); is('saddle', 2, -1, 'hyp', 'x^2 - y^2 = 1');
  is('one', 2, 0, 'circle', 'x^2 + y^2 = 1'); is('one', 0, 1, 'cross'); is('two', 2, 0, 'none'); is('two', 2, 1, 'point'); is('two', 2, 2, 'circle', 'x^2 + y^2 = 3'); is('cone', 0, 0, 'cross'); is('cone', 0, 1, 'hyp', 'z^2 - y^2 = 1'); is('tube', 2, 1.3, 'circle', 'x^2 + y^2 = 4'); is('tube', 0, 2, 'line'); is('tube', 0, 2.2, 'none'); is('tube', 0, 0, 'lines', 'y^2 = 4'); is('gutter', 2, 1, 'lines'); is('gutter', 0, 1, 'line', 'z = 1');
});

test('every slice Explore can show: named by its matrix, drawn on the surface, the printed line is the same curve', () => {
  let n = 0; for (const F of X.CASES) { const S = eq(F.tex); for (const g of X.grid(F)) for (const r of g) for (const p of r) assert.ok(Math.abs(S(...p)) < 1e-6, `${F.id} ${p}`);
    for (const i of [0, 1, 2]) { const [a, b] = X.range(F, i); for (let k = Math.ceil(a * 10); k <= b * 10 + 1e-9; k++) { const c = k / 10, G = conic(S, i, c), s = drawn(X, F, i, c, m => assert.fail(`${F.id} ${i} ${c}: ${m}`)); n++; assert.equal(s.name, nameOf(G), `${F.id} ${i} ${c}`);
      if (s.exact && !/none|point/.test(s.name)) assert.ok(same(conic(eq(s.tex), i, 0.37), G), `${F.id} ${i} ${c}: ${s.tex}`); assert.deepEqual(arr(Tex.check(`$${s.tex}$`)), []); const t = X.because(F, i, c); assert.ok(!/NaN|undefined|null/.test(t) && t.length > 50 && t.replace(/\[\[\w\|(.*?)\]\]/g, '$1').length < 175, t); }
      assert.ok(X.many(F, i).length >= 5 && X.after(F, i).length > 40); } } assert.ok(n > 800, String(n));
});

test('typed equations count in any equal form', () => {
  const p = { type: 'eq', F: by('one'), i: 0, c: 2, K: -3, mistakes: [{ K: 5, why: 'sign' }] }; // y² − z² = −3
  for (const t of ['z^2 - y^2 = 3', 'y² - z² = -3', 'z^2 = y^2+3', '2z^2 = 2y^2 + 6', '4 + y^2 - z^2 = 1', 'Z^2-Y^2=3']) assert.ok(X.check(p, { e: t }).ok, t); assert.equal(X.check(p, { e: 'y^2 - z^2 = 5' }).why[0], 'sign'); assert.match(X.check(p, { e: 'x^2 + y^2 - z^2 = 1' }).why[0], /is 2\. Put/); assert.ok(X.check(p, { e: 'z^2 - y^2' }).blank); assert.ok(!X.check(p, { e: 'z^2 = 3' }).ok);
  const q = { type: 'eq', F: by('bowl'), i: 0, c: 2, K: -4, mistakes: [] }; for (const t of ['2y^2 + 4', 'z = 4+2y^2', 'z - 4 = 2y^2']) assert.ok(X.check(q, { e: t }).ok, t); const r = { type: 'size', val: 2 * Math.sqrt(3), slips: [] }; for (const t of ['2sqrt(3)', '3.46', 'sqrt 12', '2√3']) assert.ok(X.check(r, { e: t }).ok, t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('depth: many different problems of every type, and the same seed gives the same one', () => {
  for (const t of X.TYPES) { const s = new Set(); for (let i = 1; i <= 1500; i++) s.add(X.generate(M.rng(i * 31 + 7), t.value).text); assert.ok(s.size > 150, `${t.value}: ${s.size}`); assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value))); }
});

test('planted mistakes are caught', () => {
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, swap = p => { const a = p.options.find(o => o.key === p.answer), b = p.options.find(o => o.key !== p.answer); [a.t, b.t] = [b.t, a.t]; };
  bad('curve', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('eq', p => { p.K += 1; }); bad('size', p => { p.val *= 1.01; }); bad('back', p => { p.val += 1; }); bad('empty', swap); bad('axis', swap); bad('which', swap);
});
