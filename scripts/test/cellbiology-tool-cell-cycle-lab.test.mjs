/* Cell Cycle Lab: its model (cellbiology/assets/tools/math/cell-cycle-lab.js) against the gates of Chapter 15 written as plain
   logic and a separate solver for the switch, the numbers of the notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, fate, trips, seedOf } from '../lib/cellbiology-tool-checks/cell-cycle-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('cell-cycle-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'cell-cycle-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x));
const every = f => { for (let m = 0; m < 128; m++) f({ brk: !!(m & 1), loose: !!(m & 2), syn: true, off: { p53: !!(m & 4), Wee1: !!(m & 8), Cdc25: !!(m & 16), APC: !!(m & 32), cyc: !!(m & 64) } }, m); };

test('a healthy cell takes about a day: 11, 8, 4 and 1 hours, with cyclin B at 100% when the kinase jumps', () => {
  let s = X.birth(), q = X.set0(), jump = null, peak = 0; const h = {};
  while (s.out < 1) { const b = s; s = X.step(s, q, X.DT); h[b.ph] = (h[b.ph] || 0) + s.h - b.h; if (s.ph === 'M' && jump == null) jump = [b.C, b.A]; peak = Math.max(peak, s.C); assert.ok(s.A <= s.C + 1e-9 && s.C >= 0 && s.deg >= b.deg - 1e-9); if (s.ph === 'G2' && s.C < 90) assert.ok(s.A < 0.08 * s.C); }
  for (const [k, v] of [['G1', 11], ['S', 8], ['G2', 4], ['M', 1]]) assert.ok(Math.abs(h[k] - v) < 0.35, `${k} ${h[k]}`);
  assert.ok(Math.abs(jump[0] - 100) < 4, `${jump}`); assert.ok(peak < 106); assert.ok(s.C < 1 && s.h > 23 && s.h < 24.6);
});

test('a separate solver finds the switch at the same amount of cyclin B', () => {
  assert.ok(Math.abs(trips() - 100) <= 5, String(trips())); assert.equal(trips({ Cdc25: true }), null); assert.equal(trips({}, true), null); assert.ok(trips({ Wee1: true }) < 10);
});

test('all 128 set-ups, and DNA broken in G2, end where the gates say; the cause line and the walk say so too', () => {
  every((q, m) => {
    const r = X.run(q); assert.equal(r.end, fate(q), `set-up ${m}`); assert.equal(r.early, r.end === 'ok' && q.off.Wee1, `early ${m}`);
    const end = X.chain(r.s, q).at(-1).t, last = X.walk(q, r).at(-1) || ''; if (r.end !== 'ok') assert.match(end, { G1: /stopped in G1/, G2: /stopped in G2/, meta: /stopped in metaphase/, late: /late mitosis/ }[r.end]);
    if (m) assert.match(last, { G1: /waits in G1/, G2: /G2 gate/, meta: /spindle gate/, late: /stays on/, ok: /splits|nothing to do/ }[r.end]);
    if (q.brk) assert.equal(X.run(q, null, 'G2').end, fate(q, 'G2'), `G2 ${m}`);
  });
});

test('mending, attaching and repairing a part let a held cell go on, from every stop', () => {
  every((q, m) => { const r = X.run(q); if (r.end === 'ok' || r.end === 'late') return; assert.equal(X.run(X.set0(), r.s).end, 'ok', `set-up ${m}`); });
});

test('daughters are half the size, and a break made in mitosis stops the next G1', () => {
  const s = X.until(X.set0(), { ph: 'M', w: 0.3 }), q = X.copy(X.set0(), { brk: true }), r = X.run(q, s); assert.equal(r.end, 'ok'); assert.equal(X.run(q, X.birth(r.s.size / 2)).end, 'G1');
});

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['stop', 'part', 'held', 'next', 'pause']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; });
  bad('make', p => { p.goal.end = p.goal.end === 'late' ? 'G1' : 'late'; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /stop/.test(e)));
});

test('the problems vary, and every answer comes up', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least, keys] of [['stop', 120, 5], ['part', 100, 5], ['held', 150, 4], ['next', 40, 4], ['pause', 150, 4]]) { const L = all(t), n = {}; assert.ok(new Set(L.map(p => p.text + JSON.stringify(p.vals || ''))).size >= least, t); for (const p of L) n[p.answer] = (n[p.answer] || 0) + 1; assert.equal(Object.keys(n).length, keys, JSON.stringify(n)); assert.ok(Math.min(...Object.values(n)) >= 20, `${t} ${JSON.stringify(n)}`); }
  assert.equal(new Set(all('make').map(p => p.id)).size, X.TASKS.length); assert.equal(new Set(all('next').map(p => p.id)).size, X.TREAT.length);
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'cell-cycle-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'cell-cycle-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio); assert.equal(t.premium, 'tools');
});
