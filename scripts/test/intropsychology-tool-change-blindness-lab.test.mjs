/* Change Blindness Lab: the safety of the covers, when each cover hides the change, the calm version, the sentences, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, flashes, seedOf } from '../lib/intropsychology-tool-checks/change-blindness-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('change-blindness-lab'), covers = [...X.COVERS].map(c => c.value);

test('never more than one flash in any second, at least a second of clear view between, and the cover comes softly', () => {
  for (const c of covers) { const f = flashes(X, c, 120); assert.ok(f.worst <= 1, `${c}: ${f.worst}`); if (f.n) assert.ok(f.clear > 1.5, `${c}: ${f.clear}`); let last = 0; for (let i = 0; i < 120 * 60; i++) { const v = X.now(c, i / 60, 0.5).veil; assert.ok(Math.abs(v - last) < 0.2, `${c}: a jump of the cover of ${Math.abs(v - last)}`); last = v; } }
  assert.equal(flashes(X, 'blink', 120).n, Math.floor(120 / X.PERIOD + 0.2)); for (const c of covers.filter(c => c !== 'blink')) assert.equal(flashes(X, c).n, 0);
});

test('the change happens where it is hidden: behind the plain cover, behind the wagon, at the cut, or slowly', () => {
  for (const c of covers) for (const fx of [0.05, 0.3, 0.7, 0.95]) for (const wide of [0.42, 0.5, 0.86]) { let a = X.now(c, 0, fx, wide), n = 0; for (let i = 1; i < 60 * 200; i++) { const b = X.now(c, i / 200, fx, wide); if (a.v !== b.v) { n++; if (c === 'blink') assert.equal(b.veil, 1); if (c === 'wagon') { assert.notEqual(b.wagon, null); assert.ok(b.wagon < fx && b.wagon + wide > fx, `wagon at ${b.wagon}, thing at ${fx}`); assert.ok(Math.abs(b.wagon + wide / 2 - fx) < 0.02); } if (c === 'cut') assert.notEqual(a.close, b.close); } if (c === 'fade') assert.ok(Math.abs(a.mix - b.mix) < 0.001); a = b; } assert.ok(n >= 5, `${c}: ${n} changes in a minute`); }
});

test('the calm version stands still between presses and shows both looks', () => { for (const c of covers) { const v = new Set(); for (let n = 0; n < X.STEPS[c]; n++) { const o = X.press(c, n, 0.4); v.add(o.v); assert.deepEqual({ ...o }, { ...X.press(c, n + X.STEPS[c], 0.4) }); } assert.equal(v.size, 2, c); } });

test('33 things can change, each with a name and two looks', () => { assert.equal(X.IDS.length, 33); for (const id of X.IDS) { const s = X.SPOTS[id]; assert.ok(s[0] && s[1] && s[2] && s[1] !== s[2] && /^[cm]$/.test(s[3]), id); } });

test('the sentences name the thing only once it is found, and never rate the reader', () => {
  for (const c of covers) for (const id of X.IDS) for (const told of [false, true]) for (const calm of [false, true]) { const a = X.sentence({ phase: 'look', cover: c, spot: id, told, calm }), b = X.sentence({ phase: 'found', cover: c, spot: id, time: 12, told, calm, shown: false, guess: 'once' }); assert.ok(!a.includes(X.SPOTS[id][0]), a); assert.ok(b.includes(X.SPOTS[id][0]), b); assert.doesNotMatch(a + b, /undefined|NaN|null|\bgood\b|\bbad\b|score|[Ww]ell done|better than/); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['45', 45], ['45 points', 45], ['2,3', 2.3], ['1,200', 1200], [' 12.1 times', 12.1]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(''), null); assert.ok(Number.isNaN(X.readNum('many'))); });

test('every kind of problem has many different ones', () => { const least = { which: 300, faster: 150, chart: 70, help: 10, claim: 400 }; for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + (p.key || '') + (t.value === 'help' ? '' : (p.options || []).map(o => o.t).sort().join())); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); } });

test('the validator passes', () => { assert.deepEqual(check(JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'change-blindness-lab.json'), 'utf8')), loadMap()), []); });
