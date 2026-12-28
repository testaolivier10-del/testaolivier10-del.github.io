/* Protein Sorting Lab: its model (cellbiology/assets/tools/math/protein-sorting-lab.js) against a second statement of the rules for
   every protein that can be built and every broken part, membrane proteins by parity, the two signal tests, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf, goes, sides } from '../lib/cellbiology-tool-checks/protein-sorting-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('protein-sorting-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'protein-sorting-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), at = k => [null, ...X.ORDER.filter(id => X.SIG[id].at.includes(k))];
const every = []; for (const s of at('s')) for (const a of at('a')) for (const b of at('b')) for (const e of at('e')) every.push(X.make({ s, a, b, e }));

test('every protein that can be built, in a healthy cell and with each part broken', () => {
  assert.ok(every.length > 1000); let open = 0;
  for (const p of every) for (const br of [null, ...X.PARTS.map(x => x.id)]) {
    const r = X.route(p, br), g = goes(arr(p), br), t = `${JSON.stringify(p)} without ${br}`; assert.ok(X.legal(p));
    if (g === 'open') { assert.ok(r.open && r.routes.length === 2, t); if (!br) open++; } else { assert.ok(!r.open, t); assert.equal(r.dest, g, t); }
    assert.equal(r.steps[0].id, 'make', 'every protein starts on a ribosome in the cytosol'); assert.ok(r.why && !/undefined|null/.test(JSON.stringify(r.chain) + r.why), t);
    if (!br && !r.open) assert.equal(r.steps.some(x => x.id === 'enter'), p.s === 'er', t); if (r.cut) assert.equal(r.cut, p.s);
  }
  assert.ok(open > 50);
});

test('the rules students mix up', () => {
  const to = o => X.route(X.make(o)).dest;
  assert.equal(to({}), 'cyt'); assert.equal(to({ e: 'kdel' }), 'cyt', 'KDEL without an ER signal does nothing'); assert.equal(to({ s: 'er', b: 'kdel' }), 'out', 'KDEL inside the chain is not read'); assert.equal(to({ s: 'skl' }), 'cyt');
  assert.equal(to({ s: 'er', a: 'nls' }), 'out', 'the ER signal is read first'); assert.equal(to({ s: 'er', e: 'skl' }), 'out'); assert.equal(to({ a: 'patch' }), 'cyt'); assert.equal(to({ a: 'nes' }), 'cyt'); assert.equal(to({ s: 'er', b: 'patch' }), 'lys');
  for (const o of [{ s: 'mt', a: 'nls' }, { s: 'mt', e: 'skl' }, { a: 'nls', e: 'skl' }, { s: 'er', b: 'patch', e: 'kdel' }]) assert.ok(X.route(X.make(o)).open);
});

test('a broken part moves only the proteins that use it, and no two parts look alike', () => {
  const sig = new Set(); for (const x of X.PARTS) { const c = X.cell(x.id), m = X.CARGO.filter(k => c[k.id].moved).map(k => k.id); assert.ok(m.length >= 1 && m.length < X.CARGO.length, x.id); sig.add(X.CARGO.map(k => c[k.id].dest).join()); assert.ok(X.BRK[x.id]); if (['srp', 'sr'].includes(x.id)) assert.deepEqual(arr(m), ['sec', 'erp', 'lyso']); if (x.id === 'tag') assert.deepEqual(arr(m), ['lyso']); if (x.id === 'exp') assert.deepEqual(arr(m), ['shut']); }
  assert.equal(sig.size, X.PARTS.length); assert.ok(Object.values(arr(X.cell(null))).every(o => !o.moved));
});

test('membrane proteins: sides alternate, the first side follows the signal or the charges', () => {
  for (const cut of [true, false]) for (const plus of ['before', 'after']) for (let n = 0; n < 8; n++) { const m = { cut, n, plus }, x = X.membrane(m), s = !cut && !n ? ['cyt'] : sides(m); assert.deepEqual(arr(x.loops), s); assert.equal(x.enters, cut || n > 0); assert.equal(x.kinds.length, n); x.kinds.forEach((k, i) => assert.equal(k, !cut && !i ? 'anchor' : s[i] === 'cyt' ? 'start' : 'stop')); assert.ok(!/undefined/.test(X.memWhy(m))); }
});

test('needed and enough: the verdict says no more than the tests that were done', () => {
  const kinds = new Set(); for (let i = 0; i < 400; i++) { const q = X.mystery(M.rng(seedOf(i))); kinds.add(q.kind + q.to); if (q.to === 'mat') assert.deepEqual(arr(q.sig), [0]); if (q.to === 'px') assert.deepEqual(arr(q.sig), [4]); assert.ok(!q.sig.includes(q.prop)); for (let k = 0; k < 5; k++) { assert.equal(X.alone(q, k), q.sig.includes(k)); assert.equal(X.without(q, k), k !== q.prop && !(q.sig.length === 1 && q.sig[0] === k)); assert.ok(!/It is the signal/.test(X.verdict(q, k, true, false) + X.verdict(q, k, false, true)), 'one test never proves both'); assert.equal(/needed and enough/.test(X.verdict(q, k, true, true)), q.sig.length === 1 && q.sig[0] === k); } }
  assert.equal(kinds.size, 7);
});

test('forgiving numbers', () => { const p = X.generate(M.rng(5), 'membrane', 'count'); for (const t of [`${p.key}`, ` ${p.key} times`, `${p.key}.0`]) assert.ok(X.check(p, t).ok, t); assert.equal(X.readNum('163,200'), 163200); assert.equal(X.readNum('12,5'), 12.5); assert.equal(X.readNum('three'), 3); });

test('the validator passes, and catches planted mistakes', () => {
  assert.deepEqual(check(data, loadMap()), []);
  const spoil = (type, sub, f) => { const p = X.generate(M.rng(seedOf(3)), type, sub), e = []; f(p); recheck(p, 'x', e); assert.ok(e.length, `${type}/${sub}`); };
  spoil('where', 'place', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); spoil('membrane', 'sugar', p => { p.key += 2.5; }); spoil('broken', 'pile', p => { p.table.rows[0][2] = 'In lysosomes'; }); spoil('signal', 'table', p => { p.table.rows.forEach(r => { r[2] = 'No'; }); }); spoil('membrane', 'ends', p => { p.m.n++; });
});
