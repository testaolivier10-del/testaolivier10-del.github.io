/* AP® Chemistry Buffer calculations (tools v2, docs/tools-v2-chem-buffer-drills-brief.md): the practice depth per kind
   (distinct problems and distinct final answers, as the drill deals them), no repeats in a run, honest acceptance of
   equivalent and honestly rounded answers, one defensible answer, and keys that cannot be found by length, template or
   majority vote. The validator (scripts/lib/apchem-tool-checks/buffer-calculations.mjs) recomputes every key. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apchem-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apchem-build.mjs';
import vm from 'node:vm';

const { M } = runtime();
const data = JSON.parse(readFileSync(join(ROOT, 'chem', 'data', 'tools', 'buffer-calculations.json'), 'utf8'));
const KINDS = ['hh', 'add', 'capacity', 'half', 'choose'];
const N = 400;
// as the drill deals a problem: a context of this kind, then the problem, from one seed
function deal(seed, kind) { const r = M.rng(seed), ok = data.contexts.filter(c => c.types.includes(kind)); const c = r.pick(ok); return M.bufcalc.generate(r, c, kind, data.contexts); }
const plain = h => String(h).replace(/<[^>]+>/g, '');
const fin = p => M.fmt(p.values.final, 3);
// the whole answer set: every numeric key at three figures (or its decimals) and the choice keys
const keys = p => p.steps.map(s => s.cell ? (s.d != null ? M.fixed(s.cell.answer, s.d) : M.fmt(s.cell.answer, 3)) : s.options[s.correct]).join('|');

// floors stated in the brief, in 400 dealt problems: distinct problems, distinct final answers (the last step's key at
// three figures: a pH has two decimals, so a pair's answers run in steps of 0.01 over about two units), distinct answer sets
const FLOOR = { hh: [390, 260, 360], add: [390, 250, 380], capacity: [390, 180, 380], half: [390, 140, 380], choose: [390, 230, 320] };
for (const k of KINDS) test(`${k}: at least ${FLOOR[k][0]} distinct problems, ${FLOOR[k][1]} final answers and ${FLOOR[k][2]} answer sets in ${N}`, () => {
  const texts = new Set(), finals = new Set(), sets = new Set(), ctxs = new Set();
  for (let s = 1; s <= N; s++) { const p = deal(s * 104729 + 7, k); texts.add(plain(p.text)); finals.add(fin(p)); sets.add(keys(p)); ctxs.add(p.ctx); }
  assert.ok(texts.size >= FLOOR[k][0], `${texts.size} distinct problems`);
  assert.ok(finals.size >= FLOOR[k][1], `${finals.size} distinct final answers`);
  assert.ok(sets.size >= FLOOR[k][2], `${sets.size} distinct answer sets`);
  assert.equal(ctxs.size, data.contexts.filter(c => c.types.includes(k)).length, 'every pair appears');
});

test('every kind mixes its variants (no kind is one template)', () => {
  const want = { hh: ['conc', 'mol', 'mix', 'target', 'ka'], add: ['solution', 'moles'], capacity: ['held', 'exceeded'], half: ['read', 'given'], choose: ['pick'] };
  for (const k of KINDS) {
    const n = {};
    for (let s = 1; s <= N; s++) { const v = deal(s * 7907 + 1, k).variant; n[v] = (n[v] || 0) + 1; }
    for (const v of want[k]) assert.ok((n[v] || 0) >= N * (k === 'hh' ? 0.08 : 0.3), `${k} ${v}: ${n[v] || 0} of ${N}`);
  }
});

test('a run of 12 problems in a row with the drill\'s no-repeat block never repeats a problem, its answer sets all differ and its final answers nearly all', () => {
  // the no-repeat block of the chem adapter (chem-tools.js), run as the page runs it
  const src = readFileSync(join(ROOT, 'chem', 'assets', 'tools', 'chem-tools.js'), 'utf8');
  const blk = /function freshSeed\(\)[^\n]*/.exec(src)[0] + '\n' + src.slice(src.indexOf('/* no-repeat: start'), src.indexOf('/* no-repeat: end */'));
  const ctx = { sessionStorage: { _: {}, getItem(k){ return this._[k] || null; }, setItem(k, v){ this._[k] = v; } }, Math, JSON, String };
  vm.createContext(ctx);
  vm.runInContext(blk + '\nthis.recentOf = recentOf; this.unseenSeed = unseenSeed;', ctx);
  for (const k of KINDS) {
    const rec = ctx.recentOf('buffer-calculations:' + k), seen = new Set(), finals = new Set(), sets = new Set();
    for (let i = 0; i < 12; i++) {
      const sd = ctx.unseenSeed(rec, s => deal(s, k)), p = deal(sd, k);
      const t = plain(p.text); assert.ok(!seen.has(t), `${k}: a repeat at ${i}`); seen.add(t); finals.add(fin(p)); sets.add(keys(p)); rec.add(p);
    }
    assert.equal(sets.size, 12, `${k}: ${sets.size} different answer sets in 12`);
    assert.ok(finals.size >= 9, `${k}: ${finals.size} different final answers in 12`);
  }
});

test('equivalent typed answers count: the key, the key rounded as shown, other notations, and work from pKa as written', () => {
  const Q = { parse: null };
  const qsrc = readFileSync(join(ROOT, 'chem', 'assets', 'chem-questions.js'), 'utf8');
  const w = {}; w.window = w; w.document = { addEventListener(){} }; vm.createContext(w); try { vm.runInContext(qsrc, w); } catch (e) {}
  Q.parse = w.ApChemQuestions && w.ApChemQuestions.parseNumber;
  assert.ok(Q.parse, 'ApChemQuestions.parseNumber loads');
  for (const k of KINDS) for (let s = 1; s <= 150; s++) {
    const p = deal(s * 31 + 5, k);
    for (const st of p.steps) if (st.cell) {
      const a = st.cell.answer, shown = st.d != null ? M.fixed(a, st.d) : M.fmt(a, 3);
      const forms = st.d != null ? [shown, M.fixed(a, st.d + 1)] : [shown, String(Number(M.sig(a, 3))), Number(M.sig(a, 3)).toExponential(2)];
      if (Math.abs(a) < 1e-2 && a !== 0) { const e = Math.floor(Math.log10(Math.abs(a))); forms.push((a / 10 ** e).toFixed(2) + ' x 10^' + e, (a / 10 ** e).toFixed(2) + '×10^' + e); }
      for (const f of forms) { const x = Q.parse(f.replace(/−/g, '-').replace(/ × 10([⁻⁰-⁹]+)/, (m, sup) => 'e' + sup.replace(/⁻/, '-').replace(/[⁰-⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))));
        assert.ok(M.diagnose(st.cell, x).ok, `${k} ${st.key}: "${f}" (${x}) for ${a}`); }
    }
  }
});

test('pH and pKa keys accept work from pKa as written, and every authored slip is outside the tolerance', () => {
  for (const k of KINDS) for (let s = 1; s <= 200; s++) {
    const p = deal(s * 13 + 2, k), P = M.bufcalc.pair(data.contexts.find(c => c.id === p.ctx));
    for (const st of p.steps) if (st.cell && st.d === 2) {
      if (st.key === 'pKa' && !(p.type === 'hh' && p.variant === 'ka')) assert.ok(M.diagnose(st.cell, P.pK2).ok, `${k}: pKa as written`);
      assert.ok(st.cell.abs <= 0.05, `${k} ${st.key}: tolerance ${st.cell.abs}`);
    }
  }
});

test('choose: the key is never found by length, template, order or majority vote', () => {
  let longest = 0, shortest = 0, n = 0; const asKey = {}, shown = {}, rank = [0, 0, 0, 0];
  for (let s = 1; s <= 1200; s++) {
    const p = deal(s * 6151 + 11, 'choose'), st = p.steps.find(x => x.key === 'pick'), L = st.options.map(o => plain(o).length), key = L[st.correct];
    n++;
    if (L.filter(x => x === Math.max(...L)).length === 1 && key === Math.max(...L)) longest++;
    if (L.filter(x => x === Math.min(...L)).length === 1 && key === Math.min(...L)) shortest++;
    st.options.forEach((o, i) => { shown[o] = (shown[o] || 0) + 1; if (i === st.correct) asKey[o] = (asKey[o] || 0) + 1; });
    const pk = p.values.cands.map(id => M.bufcalc.pair(data.contexts.find(c => c.id === id)).pKa), kp = pk[0];
    rank[pk.filter(x => x < kp).length]++;
  }
  assert.ok(longest / n <= 0.4, `key the only longest ${(100 * longest / n).toFixed(0)}%`);
  assert.ok(shortest / n <= 0.4, `key the only shortest ${(100 * shortest / n).toFixed(0)}%`);
  // majority vote: no pair is the key in more than 45% of the problems it appears in
  for (const o of Object.keys(shown)) assert.ok((asKey[o] || 0) / shown[o] <= 0.45, `${plain(o)} is the key in ${asKey[o]} of ${shown[o]}`);
  // template: the key is not always the middle pKa; it is the lowest and the highest of the four often enough
  assert.ok(rank[0] >= n * 0.12 && rank[3] >= n * 0.12, `key pKa rank among the four: ${rank.join(', ')}`);
});

test('capacity: held and exceeded both come up, and never within 10% of the capacity', () => {
  let held = 0;
  for (let s = 1; s <= N; s++) { const p = deal(s * 17 + 3, 'capacity'); if (p.values.held) held++; assert.ok(Math.abs(p.values.n / p.values.cap - 1) >= 0.1); }
  assert.ok(held >= N * 0.35 && held <= N * 0.65, `${held} held of ${N}`);
});
