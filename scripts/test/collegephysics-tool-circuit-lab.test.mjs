/* Circuit Lab: its solver (collegephysics/assets/tools/math/circuit-lab.js) against exact fractions and Kirchhoff's rules on random
   boards of every kind, the numbers of the Chapter 18 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/collegephysics-tool-checks/_shared.mjs';
import { check, recheck, exact, rules, arr, seedOf } from '../lib/collegephysics-tool-checks/circuit-lab.mjs';
import { ROOT, loadMap } from '../lib/collegephysics-build.mjs';

const { M, model: X } = runtime('circuit-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'tools', 'circuit-lab.json'), 'utf8'));
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('6,000 random boards: junction rule at every post, Ohm in every part, energy, and exact fractions agree', () => {
  const n = { ok: 0, open: 0, short: 0 }, r = M.rng(5); let bridges = 0;
  for (let t = 0; t < 6000; t++) {
    const st = { V: r.pick(X.VOLTS), parts: {} }, fill = 0.45 + r() * 0.55, wire = r() * 0.6;
    for (const e of X.SLOTS) if (r() < fill) st.parts[e] = r() < wire ? { k: 'wire' } : r.pick([{ k: 'bulb' }, { k: 'bulb', out: r() < 0.1 }, { k: 'res', R: r.pick(X.OHMS) }, { k: 'switch', open: r() < 0.4 }]);
    const s = X.solve(st), x = exact(arr(st)); n[s.state]++; assert.equal(s.state, x.state, JSON.stringify(st)); assert.deepEqual(rules(arr(st), arr(s)), [], JSON.stringify(st));
    near(s.I, x.I, 2e-4 * (1 + x.I), 'battery'); for (const e in x.i) near(s.i[e], x.i[e], 2e-4 * (1 + x.I), e);
    for (const L of X.loops(st, s)) { near(L.reduce((a, q) => a + X.drop(st, s, q.e), 0), st.V, 0.002, 'loop rule'); if (L.some(q => q.e === 'h11')) bridges++; }
    const j = X.junction(st, s); if (j) near(j.into.reduce((a, b) => a + b, 0), j.out.reduce((a, b) => a + b, 0), 2e-3, 'junction shown'); assert.ok(X.chain(st, s).length === 3);
  }
  assert.ok(n.ok > 1500 && n.open > 500 && n.short > 250 && bridges > 200, JSON.stringify([n, bridges]));
});

test('the numbers of the notes: 24 V, 5 Ω and two branches; one lamp out', () => {
  const st = X.board(24, 'v00 h00:5 v10:4 v11 h10:4 h20 v30:8 v31 h22 h12 h02'), s = X.solve(st); near(s.Req, 8, 1e-3); near(s.I, 3, 1e-3); near(s.i.v30, 0.75, 1e-3); near(s.i.v10, 2.25, 1e-3);
  const a = X.start('mixed'), b = X.clone(a); b.parts.v30.out = true; const p = X.solve(a), q = X.solve(b), u = a.V / 10; near(p.i.h00 / u, 0.667, 1e-3); near(p.i.v10 / u, 0.333, 1e-3); near(q.i.h00 / u, 0.5, 1e-3); near(q.i.v10 / u, 0.5, 1e-3);
});

test('gaps, shorts and shorted parts', () => {
  const one = X.start('one'); one.parts.v20.out = true; assert.equal(X.solve(one).state, 'open'); assert.equal(X.solve({ V: 6, parts: {} }).state, 'open');
  assert.equal(X.solve(X.board(6, 'v00 h00 v10 v11 h02')).state, 'short'); assert.equal(X.solve(X.board(6, 'v00 h00 v10:s v11 h02')).state, 'short'); assert.equal(X.solve(X.board(6, 'v00 h00 v10:o v11 h02')).state, 'open');
  const s = X.solve(X.board(6, 'v00 h00 v10:b h10 v20 h11 h20 v30:b v31 h22 h12 h02')); assert.equal(s.i.v10, 0); near(s.I, 0.6, 1e-3); // bulb 1 has bare wire around it
});

test('typed answers are read forgivingly', () => {
  for (const [t, u, v] of [['0.6', 'A', 0.6], ['0,6 A', 'A', 0.6], ['600 mA', 'A', 0.6], ['.6amps', 'A', 0.6], ['4 volts', 'V', 4], ['15 Ω', 'Ω', 15], ['15 ohms', 'Ω', 15]]) near(X.read(t, u), v, 1e-9, t);
  assert.equal(X.read(' ', 'A'), null); for (const t of ['abc', '1/2', '4 V', '5m']) assert.ok(Number.isNaN(X.read(t, 'A')), t);
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('planted mistakes are caught, and the same seed gives the same problem', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('rank', p => { p.answer = p.options.find(o => o.key !== p.answer).key; }); bad('change', p => { p.answer = p.answer === 'up' ? 'down' : 'up'; }); bad('junction', p => { p.key += 0.1; }); bad('loop', p => { p.key += 0.5; }); bad('solve', p => { p.key *= 1.05; }); bad('build', p => { p.target += 0.3; });
});

test('every kind goes on and on, and every answer of the choice types is used', () => {
  const sig = p => JSON.stringify([p.st, p.after, p.mark, p.given, p.target, p.ask]);
  for (const t of X.TYPES) { const S = new Set(), n = {}; for (let i = 1; i <= 1000; i++) { const p = arr(X.generate(M.rng(seedOf(i)), t.value)); S.add(sig(p)); if (t.value === 'change') n[p.answer] = (n[p.answer] || 0) + 1; } assert.ok(S.size >= 400, `${t.value}: ${S.size}`); if (t.value === 'change') { assert.equal(Object.keys(n).length, 4); assert.ok(Math.min(...Object.values(n)) >= 60, JSON.stringify(n)); } }
});

test('the page script parses, and the tool is registered free on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'collegephysics', 'assets', 'tools', 'circuit-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'collegephysics', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'circuit-lab'); assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && !t.premium);
});
