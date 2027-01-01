/* False Memory Lab: its boards, the six words of the question, the measured values against the papers, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/intropsychology-tool-checks/_shared.mjs';
import { check, MEASURED, seedOf } from '../lib/intropsychology-tool-checks/false-memory-lab.mjs';
import { ROOT, loadMap } from '../lib/intropsychology-build.mjs';

const { M, model: X } = runtime('false-memory-lab');

test('no loose word hangs on a board whose theme it points to', () => {
  const bad = (w, t) => (X.CLASH[t] || '').split(' ').includes(w);
  for (const t of Object.keys(X.CLASH)) { assert.ok(X.THEMES.some(T => T[0] === t), t); for (const w of X.CLASH[t].split(' ')) assert.ok(X.FILL.includes(w), w); }
  for (let s = 1; s <= 400; s++) { const d = X.deal(M.rng(s), s % 16); for (const c of [...d.cards, ...d.test]) assert.ok(c.fits || !bad(c.w, d.word), `${c.w} on ${d.word}`);
    const p = X.generate(M.rng(s), 'lure'); for (const c of p.pic.cards) for (const o of p.options.filter(o => o.key !== 'd')) assert.ok(!bad(c.w, o.t), `${c.w}: ${o.t}`);
    for (const b of X.generate(M.rng(s), 'pull').pic.boards) for (const c of b.cards) assert.ok(!bad(c.w, b.word), `${c.w} on ${b.word}`); }
});

test('a board: 15 different words, n of them of the theme, and never the missing word', () => {
  for (let s = 1; s <= 60; s++) for (const n of [0, 1, 8, 15]) { const d = X.deal(M.rng(s), n), T = X.THEMES[d.theme]; assert.equal(d.cards.length, 15); assert.equal(new Set([...d.cards].map(c => c.w)).size, 15); assert.equal([...d.cards].filter(c => T[1].includes(c.w)).length, n); assert.equal([...d.cards].filter(c => c.fits).length, n); assert.ok(![...d.cards].some(c => c.w === d.word)); }
});

test('the six words: three that were there, two new ones and the missing one', () => {
  for (let s = 1; s <= 60; s++) { const d = X.deal(M.rng(s), s % 16), on = [...d.cards].map(c => c.w), k = q => [...d.test].filter(t => t.kind === q).map(t => t.w); assert.equal(d.test.length, 6); assert.equal(k('shown').length, 3); assert.ok(k('shown').every(w => on.includes(w))); assert.deepEqual([...k('missing')], [d.word]); assert.equal(k('new').length, 2); assert.ok(k('new').every(w => !on.includes(w))); }
});

test('another number of fitting words changes only the cards that must change', () => {
  for (let s = 1; s <= 30; s++) { const d = X.deal(M.rng(s), 15); let was = [...d.cards].map(c => c.w); for (let n = 14; n >= 0; n--) { const now = [...X.refit(d, n).cards].map(c => c.w); assert.equal(now.filter((w, i) => w !== was[i]).length, 1); assert.equal(new Set(now).size, 15); was = now; } }
});

test('the measured values are those of the papers', () => { for (const [k, v] of Object.entries(MEASURED)) assert.equal(X.FACTS[k], v); });

test('the light grows with the fitting words, a warning before halves it, one after changes nothing', () => { for (let n = 1; n <= 15; n++) assert.ok(X.glow(n, '') > X.glow(n - 1, '')); assert.equal(X.glow(0, ''), 0); assert.equal(X.glow(12, 'before'), X.glow(12, '') / 2); assert.equal(X.glow(12, 'after'), X.glow(12, '')); });

test('the line under the picture: the missing word only once the board is open, no score, no number that nobody measured', () => {
  for (const step of ['ready', 'show', 'pick', 'done']) for (const n of [0, 1, 3, 8, 15]) for (const warn of ['', 'before', 'after']) for (const picked of [true, false, null]) { const d = X.deal(M.rng(n + 3), n), t = X.sentence({ step, n, warn, picked }, d); assert.doesNotMatch(t, /NaN|undefined|%|wrong|correct|score/); assert.equal(t.toLowerCase().includes(d.word), step === 'done'); }
});

test('typed numbers are read forgivingly', () => { for (const [s, v] of [['25', 25], ['25 %', 25], ['0.25', 25], ['10/40', 25], ['12,5', 12.5]]) assert.ok(Math.abs(X.readNum(s) - v) < 1e-9, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('few'))); });

test('every kind of problem has many different ones', () => {
  const least = { lure: 1100, pull: 1100, read: 900, kind: 380, sure: 180, ask: 24 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1200; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), c = p.pic; seen.add(p.text + (c.cards ? [...c.cards].map(x => x.w).join() : '') + (c.boards ? [...c.boards].map(b => [...b.cards].map(x => x.w).join()).join() : '')); } assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});

test('the validator passes', () => { const data = JSON.parse(readFileSync(join(ROOT, 'intropsychology', 'data', 'tools', 'false-memory-lab.json'), 'utf8')); assert.deepEqual(check(data, loadMap()), []); });
