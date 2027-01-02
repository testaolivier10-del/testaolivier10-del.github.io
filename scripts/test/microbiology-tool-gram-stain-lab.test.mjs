/* Gram Stain Lab: its model (microbiology/assets/tools/math/gram-stain-lab.js) against the table of a lab manual and a separate
   step by step solver, the Chapter 1 notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, rule, solve, nameOf, seedOf } from '../lib/microbiology-tool-checks/gram-stain-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('gram-stain-lab');
const read = (...p) => readFileSync(join(ROOT, 'microbiology', ...p), 'utf8');
const data = JSON.parse(read('data', 'tools', 'gram-stain-lab.json')), arr = x => JSON.parse(JSON.stringify(x));
const all = f => { for (const a of X.STEPS[0].stops) for (const b of X.STEPS[1].stops) for (const c of X.STEPS[2].stops) for (const d of X.STEPS[3].stops) f([a, b, c, d]); };

test('the steps, in the order of the notes, and what the notes say each slip does', () => {
  assert.deepEqual(arr(X.STEPS.map(s => s.name)), ['Crystal violet', 'Iodine', 'Alcohol', 'Safranin']);
  const see = (t, old) => X.code(X.result({ t, old: !!old })), D = arr(X.DEF);
  assert.equal(see([60, 0, 0, 0]), 'purple/purple'); assert.equal(see([60, 60, 0, 0]), 'purple/purple'); assert.equal(see([60, 60, 10, 0]), 'purple/colorless'); assert.equal(see(D), 'purple/pink');
  assert.equal(see([60, 60, 1, 60]), 'purple/purple'); assert.equal(see([60, 60, 60, 60]), 'pink/pink'); assert.equal(see([60, 0, 10, 60]), 'pink/pink'); assert.equal(see([0, 60, 10, 60]), 'pink/pink'); assert.equal(see(D, true), 'mixed/pink');
});

test('all 8,748 settings agree with the table of a lab manual wherever it is clear, fresh and old', () => {
  let n = 0; all(t => { for (const k of ['pos', 'neg', 'weak', 'none']) { const r = rule(k, t); if (r === null) continue; assert.equal(X.field(k, t).color, r, `${k} ${t}`); n++; } }); assert.ok(n > 8000, String(n));
});

test('one cell agrees with a step by step solver, and more alcohol never puts dye back', () => {
  for (const k of Object.keys(X.WALL)) for (const f of [0.6, 1, 1.4]) { let last = 2; for (const c of X.STEPS[2].stops) for (const [a, b, d] of [[60, 60, 60], [15, 10, 30], [5, 5, 5], [60, 0, 0]]) {
    const t = [a, b, c, d], q = X.cell(k, t, f), e = solve(X.WALL[k], t, f); assert.ok(Math.abs(q.p - e.p) < 0.002 && Math.abs(q.s - e.s) < 0.002, `${k} ${f} ${t}: ${q.p} ${e.p}`); if (Math.abs(q.p - 0.5) > 0.01 && Math.abs(q.s - 0.5) > 0.01) assert.equal(X.colorOf(q), nameOf(e)); if (a === 60 && b === 60) { assert.ok(q.p <= last + 1e-12); last = q.p; } } }
});

test('the cause line always names the colors of the model, and "trust this slide" only for purple and pink', () => {
  all(t => { for (const old of [false, true]) for (const up of [0, 1, 2, 3, 4]) { const u = t.map((v, i) => i < up ? v : 0), r = X.result({ t: u, old }), c = X.chain({ t: u, old }, up), s = c.map(x => x.t).join(' | '); assert.ok(s.includes(r.pos.words) && s.includes(r.neg.words), s); assert.doesNotMatch(s, /undefined|NaN/); assert.ok(c.length >= 2, s);
    if (up === 4) assert.equal(/trust this slide/.test(s), r.pos.color === 'purple' && r.neg.color === 'pink', `${u} ${old}: ${s}`); if (/trust/.test(s)) assert.doesNotMatch(s, /Too |No |no saf|let go(?! )/, `${u}: ${s}`); if (/Too little alcohol/.test(s)) assert.ok(u[2] > 0 && u[2] <= 3, s); if (/Too much alcohol/.test(s)) assert.ok(u[2] >= 30, s); } });
});

test('the shipped data passes: seeded problems of every type, each answered again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); }, other = p => { p.answer = p.options.find(o => o.key !== p.answer).key; };
  for (const t of ['look', 'slip', 'unknown', 'wall']) bad(t, other); bad('make', p => { p.way = p.st.t; }); bad('look', p => { p.text = 'The gram stain.'; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /look/.test(e)));
});

test('the problems vary, and every answer, slip, case and target comes up', () => {
  const some = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t))), count = (L, f) => { const n = {}; for (const p of L) n[f(p)] = (n[f(p)] || 0) + 1; return n; };
  for (const [t, least] of [['look', 200], ['slip', 25], ['unknown', 60], ['wall', 15], ['make', 40]]) { const s = new Set(some(t).map(p => p.text + p.answer + p.st.t)); assert.ok(s.size >= least, `${t}: ${s.size}`); }
  assert.ok(Object.keys(count(some('look'), p => p.answer)).length >= 5); assert.equal(Object.keys(count(some('slip'), p => p.answer)).length, 7);
  for (const t of ['unknown', 'wall']) { const n = count(some(t), p => p.answer); assert.equal(Object.keys(n).length, 4, t); assert.ok(Math.min(...Object.values(n)) >= 15, JSON.stringify(n)); }
  assert.equal(Object.keys(count(some('wall'), p => p.id)).length, X.CASES.length); assert.equal(Object.keys(count(some('make'), p => p.answer)).length, 5);
});

test('the page script parses, and the tool is registered on both topics', () => {
  assert.doesNotThrow(() => new Function(read('assets', 'tools', 'gram-stain-lab.js')));
  const t = JSON.parse(read('data', 'pages.json')).tools.find(x => x.slug === 'gram-stain-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio); assert.equal(t.also[0].topic, 'bacterial-cell-walls');
});
