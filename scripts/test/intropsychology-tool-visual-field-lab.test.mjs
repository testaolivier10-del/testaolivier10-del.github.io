/* Visual Field Lab: every state against a separate table of the fibers, the textbook losses, the sentences, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, solve, result, seedOf } from '../lib/intropsychology-tool-checks/visual-field-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('visual-field-lab'), set = o => [...o].sort().join(''), of = o => ['L', 'R'].filter(k => o[k]).join('');
function* states() { for (let c = 0; c < 64; c++) for (let v = 0; v < 4; v++) for (const free of [false, true]) yield { cut: Object.fromEntries(X.CUTS.map((k, i) => [k, !!(c >> i & 1)])), cover: { L: !!(v & 1), R: !!(v & 2) }, free }; }

test('all 512 combinations of cuts, covers and free eyes, at 13 angles, agree with the table of fibers', () => {
  let n = 0; for (const s of states()) for (const a of [-88, -75, -61, -59, -30, -5, 0, 5, 30, 59, 61, 75, 88]) { const st = X.state({ ...s, a }), m = X.look(st, a), t = solve(st, a); assert.equal(of(m.eyes), set(t.eyes)); assert.equal(of(m.hemi), set(t.hemi)); assert.equal(of(m.know), set(t.know)); n++; } assert.equal(n, 512 * 13);
});

test('the losses of the textbook', () => {
  const f = (cut, e) => [...X.field(X.state({ cut: { [cut]: true } }), e)].map(Number).join('');
  assert.deepEqual(['L', 'R', 'both'].map(e => f('none', e)), ['1110', '0111', '1111']);
  assert.deepEqual(['L', 'R', 'both'].map(e => f('nerveL', e)), ['0000', '0111', '0111']);
  assert.deepEqual(['L', 'R', 'both'].map(e => f('cross', e)), ['0010', '0100', '0110']);
  assert.deepEqual(['L', 'R', 'both'].map(e => f('pathR', e)), ['0010', '0011', '0011']);
  assert.deepEqual(['L', 'R', 'both'].map(e => f('pathL', e)), ['1100', '0100', '1100']);
  assert.deepEqual(['L', 'R', 'both'].map(e => f('bridge', e)), ['1110', '0111', '1111']);
});

test('covering one eye never sends a thing to the other hemisphere', () => { for (let a = -88; a <= 88; a += 2) for (const e of ['L', 'R']) { const all = of(X.look(X.state({ a }), a).hemi), one = of(X.look(X.state({ a, cover: { [e]: true } }), a).hemi); assert.ok(one === all || one === '', `${a} ${e}`); } });

test('the split-brain trials: what is said and what is drawn', () => {
  const r = o => { const q = X.out(X.state({ cut: { bridge: true }, ...o })); return [q.says.join(), q.draws.join()]; };
  assert.deepEqual(r({ a: -40 }), ['', 'candle']); assert.deepEqual(r({ a: 40 }), ['candle', '']); assert.deepEqual(r({ a: -40, b: 40 }), ['boot', 'candle']); assert.deepEqual(r({ a: -40, free: true }), ['candle', 'candle']); assert.deepEqual(r({ a: -40, b: 40, cut: {} }), ['candle,boot', 'candle,boot']);
});

test('the line under the picture fits what is said and drawn, in every state', () => {
  for (const s of states()) for (const a of [-75, -40, 0, 40, 75]) for (const b of [null, -30, 40]) {
    const st = X.state({ ...s, a, b }), t = X.sentence(st), r = result(st), say = X.speech(st); assert.doesNotMatch(t, /NaN|undefined|null| {2}|\.\./, t); assert.ok(t.length < 260, t);
    if (b == null) { if (!r.seen.length) { assert.match(t, /misses it|covered/, t); assert.match(say, /don’t see/); } else if (!r.says.length) { assert.match(t, /cannot pass the cut bridge/, t); assert.match(say, /can’t say/); } else { assert.doesNotMatch(t, /misses it|cannot/, t); assert.match(say, /I see a candle/); } }
  }
});

test('every kind of problem has many different ones', () => {
  const least = { hemi: 300, eyes: 100, says: 100, cut: 100, look: 200, set: 80 };
  for (const t of X.TYPES) { const seen = new Set(), ans = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + p.st.a + p.st.b + (p.answer || '')); ans.add(p.answer); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); if (t.value !== 'set') assert.ok(ans.size >= 3, `${t.value}: ${[...ans]}`); }
});

test('the validator passes', () => { assert.deepEqual(check(JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'visual-field-lab.json'), 'utf8')), loadMap()), []); });
