/* No repeats in the shared practice drills (every course adapter's drill and
   skills tool: a new problem draws fresh seeds until it is not among the
   recent ones). The guard is one block, the same in every adapter, between
   the "no-repeat: start" and "no-repeat: end" comments. This test checks the
   block is identical everywhere and wired into each adapter, then runs it on
   real generators with small pools (AP Statistics "Spot the bias", AP
   Precalculus unit circle): 30 problems in a row with no repeats while the
   pool allows, a seed still making exactly its problem, the list surviving a
   reload through sessionStorage, and a tiny pool cycling without looping. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../lib/apstat-build.mjs';
import { runtime as statRuntime } from '../lib/apstat-tool-checks/_shared.mjs';
import { runtime as pcalcRuntime } from '../lib/apprecalc-tool-checks/_shared.mjs';

const ADAPTERS = ['bio/assets/tools/bio-tools.js', 'calculus/assets/tools/calc-tools.js', 'chem/assets/tools/chem-tools.js',
  'environmental-science/assets/tools/env-tools.js', 'genetics/assets/tools/gen-tools.js', 'human-geography/assets/tools/hug-tools.js',
  'macroeconomics/assets/tools/mac-tools.js', 'microeconomics/assets/tools/mic-tools.js', 'physics/assets/tools/phys-tools.js',
  'precalculus/assets/tools/pcalc-tools.js', 'psychology/assets/tools/psy-tools.js', 'statistics/assets/tools/stat-tools.js'];
const src = f => readFileSync(join(ROOT, f), 'utf8');
function blockOf(text) {
  const a = text.indexOf('  /* no-repeat: start'), b = text.indexOf('  /* no-repeat: end */');
  assert.ok(a > -1 && b > a, 'no-repeat block present');
  return text.slice(a, b);
}
const BLOCK = blockOf(src('statistics/assets/tools/stat-tools.js'));

// A deterministic Math.random, so the test does not depend on luck.
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function store() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; }
// The block as a page runs it: its own freshSeed, a session store, a fresh page (RECENT empty).
function guard(session, seed = 7) {
  const ctx = { sessionStorage: session, Math: Object.create(Math), JSON };
  ctx.Math.random = mulberry(seed);
  vm.createContext(ctx);
  vm.runInContext('function freshSeed(){ return 10000 + Math.floor(Math.random() * 89999); }\n' + BLOCK + '\nthis.api = { recentOf: recentOf, unseenSeed: unseenSeed };', ctx);
  return ctx.api;
}
// What the drill does on "New problem": a seed not seen lately, then draw (which adds the problem shown).
function run(api, key, make, n) {
  const shown = [];
  for (let i = 0; i < n; i++) {
    const rec = api.recentOf(key), seed = api.unseenSeed(rec, make), p = make(seed);
    rec.add(p);
    shown.push({ seed, p, text: p.text, json: JSON.stringify(p) });
  }
  return shown;
}
const distinct = (xs, k) => new Set(xs.map(x => x[k])).size;

test('no-repeat: the block is the same in every course adapter and wired into its drill and skills tool', () => {
  for (const f of ADAPTERS) {
    const s = src(f);
    assert.equal(blockOf(s), BLOCK, `${f}: block differs from stat-tools.js`);
    assert.match(s, /seed = unseenSeed\(recentOf\(slug\), practiceInput\); else at\+\+;/, `${f}: skills tool New problem`);
    assert.match(s, /if\(cur\.code\) recentOf\(slug\)\.add\(cur\.input\);/, `${f}: skills tool remembers the shown problem`);
    if (/function drill\(app, data, o\)/.test(s)) {
      const d = s.slice(s.indexOf('function drill(app, data, o)'));
      const body = d.slice(0, d.indexOf('\n  /* ---'));
      assert.doesNotMatch(body, /seed = freshSeed\(\)/, `${f}: a drill path still draws a bare fresh seed`);
      assert.match(body, /recentOf\(slug \+ ':' \+ \(type \|\| 'all'\)\)\.add\(p\);/, `${f}: drill remembers the shown problem`);
      assert.match(body, /seed = seedFromUrl\(\) \|\| nextSeed\(\)/, `${f}: a ?seed= link still wins`);
    }
  }
});

const S = statRuntime('sampling-lab');
const SL = JSON.parse(src('statistics/data/tools/sampling-lab.json'));
const P = pcalcRuntime('unit-circle');
const UC = JSON.parse(src('precalculus/data/tools/unit-circle.json'));
// The drill's own make(seed): rng(seed), pick a context that has the kind, generate.
function maker(M, model, contexts, type) {
  const ok = contexts.filter(c => !type || (c.types ? c.types.includes(type) : c.mode ? c.mode === type : c.kind === type));
  return seed => { const r = M.rng(seed); return model.generate(r, r.pick(ok.length ? ok : contexts), type); };
}

test('no-repeat: AP Statistics Spot the bias, 30 new problems in a row (pool of 37 texts)', () => {
  const make = maker(S.M, S.model, SL.contexts, 'bias');
  const shown = run(guard(store()), 'sampling-lab:bias', make, 30);
  assert.equal(distinct(shown, 'text'), 30);
  // The code shown is the seed that made the problem: its link opens the same problem anywhere.
  for (const x of shown) assert.equal(JSON.stringify(make(x.seed)), x.json);
});

test('no-repeat: AP Precalculus unit circle, each kind and mixed, no repeats while the pool allows', () => {
  for (const type of [...P.model.KINDS, undefined]) {
    const make = maker(P.M, P.model, UC.contexts, type);
    const shown = run(guard(store(), 11), 'unit-circle:' + (type || 'all'), make, 30);
    // "graphs" has 2 texts but 192 different problems: new numbers count when no new text is left.
    assert.equal(distinct(shown, 'json'), 30, `${type}: a problem came back`);
    const texts = new Set(); for (let s = 10000; s < 11000; s++) texts.add(make(s).text);
    assert.equal(distinct(shown, 'text'), Math.min(30, texts.size) , `${type}: a text came back while new ones were left`);
    for (const x of shown.slice(0, 5)) assert.equal(JSON.stringify(make(x.seed)), x.json);
  }
});

test('no-repeat: a reload keeps the recent list (sessionStorage), a new tab or kind starts clean', () => {
  const session = store(), make = maker(S.M, S.model, SL.contexts, 'bias');
  const first = run(guard(session, 3), 'sampling-lab:bias', make, 15);
  const after = run(guard(session, 4), 'sampling-lab:bias', make, 10);
  assert.equal(distinct([...first, ...after], 'text'), 25);
  assert.ok([...session.m.keys()].every(k => k.startsWith('levl_recent_')));
  // Another kind has its own list: switching kinds forgets nothing of this one.
  run(guard(session, 5), 'sampling-lab:method', maker(S.M, S.model, SL.contexts, 'method'), 5);
  assert.equal(JSON.parse(session.getItem('levl_recent_sampling-lab:bias')).t.length, 25);
});

test('no-repeat: a tiny pool cycles without looping and never shows the same problem twice in a row', () => {
  const pool = ['a', 'b', 'c', 'd'], make = seed => ({ text: pool[seed % 4] });
  const shown = run(guard(store(), 9), 't:all', make, 30);
  assert.equal(distinct(shown.slice(0, 4), 'text'), 4);
  for (let i = 1; i < shown.length; i++) assert.notEqual(shown[i].text, shown[i - 1].text);
  // One problem only: it still returns (no endless loop).
  assert.equal(run(guard(store()), 'one', () => ({ text: 'x' }), 5).length, 5);
});

test('no-repeat: no sessionStorage (private mode) still works for the page visit', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const shown = run(guard(broken), 'sampling-lab:bias', maker(S.M, S.model, SL.contexts, 'bias'), 20);
  assert.equal(distinct(shown, 'text'), 20);
});
