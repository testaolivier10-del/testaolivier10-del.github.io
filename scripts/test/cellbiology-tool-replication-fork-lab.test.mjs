/* Replication Fork Lab: its model (cellbiology/assets/tools/math/replication-fork-lab.js), the numbers of the Chapter 4 notes, and
   its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, seedOf } from '../lib/cellbiology-tool-checks/replication-fork-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('replication-fork-lab'), K = X.K;
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'replication-fork-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const OUTS = [null, ...X.PROTEINS.map(p => p.id)];

test('at every moment, with every protein stopped, new DNA only ever grows at its 3′ end', () => {
  for (const out of OUTS) for (const at of [2000, 3150, 3900]) { let a = null;
    for (let t = K.T0; t <= K.T1; t += 10) { const s = X.state(t, out, at);
      assert.ok(s.lead.tip < s.f, 'the leading tip stays behind the fork'); if (a) { assert.ok(s.f >= a.f - 1e-9); assert.ok(s.lead.tip >= a.lead.tip - 1e-9, 'leading grows toward the fork'); assert.ok(s.frags.length >= a.frags.length); }
      s.frags.forEach((q, i) => { assert.equal(q.x, K.X1 + K.F * i); assert.ok(q.x < s.f, 'a primer lies on opened template'); assert.ok(q.tip <= q.x - K.P && q.tip >= q.end, 'a piece never runs over its neighbor'); const b = a && a.frags[i]; if (b) { assert.ok(q.tip <= b.tip + 1e-9, 'a piece grows away from the fork'); assert.ok(q.rna <= Math.max(b.rna, K.P * q.laid) + 1e-9); } });
      s.joins.forEach(j => { if (j.sealed) assert.equal(j.swap, 1, 'nothing is sealed while RNA is there'); }); s.bare.forEach(b => assert.ok(b[1] > b[0])); a = s; } }
});

test('each stopped protein leaves its own mark, and the healthy fork leaves none', () => {
  const at = id => X.state(K.T1, id), ok = at(null); near(ok.f, K.T1, 0); assert.equal(ok.frags.length, 5); assert.equal(ok.loose, 0); assert.ok(ok.joins.every(j => j.sealed));
  assert.equal(at('helicase').f, K.OUT); assert.equal(at('primase').frags.length, 1); near(at('primase').f, K.T1, 0); near(at('primase').lead.tip, ok.lead.tip, 0);
  assert.ok(at('topo').f < K.OUT + 701 && at('topo').turns > 60); near(at('topo').turns, (at('topo').f - K.OUT) / 10.5, 1e-9); assert.equal(at('ssb').fold, 1); assert.ok(at('ssb').f < K.OUT + 421);
  for (const id of ['pol3', 'clamp']) near(at(id).f, K.OUT + 0.035 * (K.T1 - K.OUT), 1e-6); near(at('pol3').lead.tip, K.OUT - K.LEAD, 1e-9); assert.ok(at('clamp').lead.tip > at('pol3').lead.tip);
  assert.ok(at('pol1').joins.length === 3 && at('pol1').joins.every(j => j.swap === 0 && !j.sealed)); assert.ok(at('ligase').joins.length === 3 && at('ligase').joins.every(j => j.swap === 1 && !j.sealed));
  for (const id of OUTS) assert.deepEqual(arr({ ...X.state(1990, id), out: 0 }), arr({ ...X.state(1990), out: 0 }), 'before the mark every fork is healthy');
});

test('nothing jumps: small steps in time move everything a little', () => {
  for (const out of OUTS) for (let t = K.T0; t < K.T1; t += 5) { const a = X.state(t, out), b = X.state(t + 5, out); near(a.f, b.f, 5.01); near(a.lead.tip, b.lead.tip, 5.01); near(a.cycle.lag.x, b.cycle.lag.x, 170, `lagging polymerase ${out} ${t}`); a.frags.forEach((q, i) => near(q.tip, b.frags[i].tip, 6)); a.joins.forEach((j, i) => near(j.swap, b.joins[i].swap, 0.02)); }
});

test('the chromosome end: TTAGGG repeats, 12 letters lost, telomerase adds GGTTAG at the 3′ end and nothing is lost', () => {
  const g = (a, b) => Array.from({ length: b - a }, (_, i) => X.gBase(a + i)).join(''); assert.ok(g(0, K.E).includes('TTAGGGTTAGGG')); assert.ok(g(0, K.E).endsWith('GGTTAG')); assert.equal(g(K.E, K.E + 18), 'GGTTAG'.repeat(3));
  assert.equal(X.rev(X.comp('CAAUCCCAAUC'.slice(5))), 'GATTGG', 'the RNA 3′-CCAAUC-5′ gives 5′-GGTTAG-3′'); assert.equal(X.comp('CAAUC'), g(K.E - 5, K.E), 'the RNA pairs with the last five letters');
  const off = X.endState(K.SG, false), on = X.endState(K.S1, true); assert.ok(off.gap); assert.equal(off.lagEnd, K.E - 12); assert.equal(off.leadTip, K.E); assert.equal(on.end, K.E + 18); assert.ok(on.lagEnd >= K.E); assert.equal(on.end - on.lagEnd, 12);
  let a = X.endState(0, true); for (let s = 0; s <= K.S1; s += 0.25) { const b = X.endState(s, true); assert.ok(b.end >= a.end && b.leadTip >= a.leadTip - 1e-9 && b.last.tip <= a.last.tip + 1e-9); a = b; const c = X.chainEnd(s, true); assert.ok(c.length > 1 && !/undefined/.test(JSON.stringify(c))); }
  assert.equal(X.telomere(0), 7500); assert.equal(X.telomere(36), 4980); assert.equal(X.telomere(36, true), 7500);
});

test('typed answers are read forgivingly', () => {
  for (const [s, v] of [["5'-ACGT-3'", 'ACGT'], ['a c g t', 'ACGT'], ['3′-TGCA-5′', 'ACGT'], ['A, C, G, U', 'ACGU'], ['A–C–G', 'ACG']]) assert.equal(X.readBases(s), v, s); assert.equal(X.readBases(' '), null); assert.ok(Number.isNaN(X.readBases('hello')));
  for (const [s, u, v] of [['3,070', 'pieces', 3070], ['about 3070 pieces', 'pieces', 3070], ['3 070', 'pieces', 3070], ['3.07k', 'pieces', 3070], ['9600 bp', 'kb', 9.6], ['9.6 kb', 'kb', 9.6], ['0.15 kb', 'bp', 150], ['3389 s', 'min', 56.483], ['1.5 h', 'min', 90]]) near(X.readNum(s, u), v, 0.01, s); assert.equal(X.readNum('', 'bp'), null);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  for (const t of X.TYPES) for (const sub of new Set(X.SUBS[t.value][1])) { if (sub === 'tube' || sub === 'why') continue; const p = arr(X.generate(M.rng(seedOf(4)), t.value, sub)), e = []; if (p.options) p.answer = p.options.find(o => o.key !== p.answer).key; else if (t.value === 'bases') p.key = (p.key[0] === 'A' ? 'C' : 'A') + p.key.slice(1); else p.key *= 1.1; recheck(p, 'planted', e); assert.ok(e.some(x => !/no reason|graded/.test(x)), `${t.value} ${sub}: ${e}`); }
});

test('the problems vary, and letters give nothing away', () => {
  for (const t of X.TYPES) { const all = Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), s = new Set(all.map(p => p.text + JSON.stringify([p.fig, p.strands, p.table, p.options]))); assert.ok(s.size >= 230, `${t.value}: ${s.size}`); }
  for (const sub of ['add', 'primer', 'seal']) { const n = {}; for (let i = 1; i <= 300; i++) { const a = X.generate(M.rng(seedOf(i)), 'fork', sub).answer; n[a] = (n[a] || 0) + 1; } assert.equal(Object.keys(n).length, 4); assert.ok(Math.min(...Object.values(n)) > 45, sub + JSON.stringify(n)); }
});

test('the page script parses, and the tool is registered, free, on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'replication-fork-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'replication-fork-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && !t.premium);
});
