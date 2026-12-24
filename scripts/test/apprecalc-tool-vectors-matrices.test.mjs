/* Vectors and matrices: its model (precalculus/assets/tools/math/vectors-matrices.js)
   and its validator (scripts/lib/apprecalc-tool-checks/vectors-matrices.mjs).
   OWNED BY THIS TOOL ONLY (builder T4). The page entry (Unit 4, beyond the
   exam); same seed, same problem; presets and helpers against hand values;
   every drill key against an independent computation; the named slips
   (rows for columns, ad + bc, Δx/Δy, reciprocal entries); no calculus
   wording; the shipped data passing; planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, presetProblems } from '../lib/apprecalc-tool-checks/vectors-matrices.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('vectors-matrices');
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'vectors-matrices.json'), 'utf8'));
const plain = s => String(s).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '');
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

test('vectors-matrices: page entry wired to a Unit 4 topic, marked beyond the exam', () => {
  assert.ok(model && !model.stub);
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'vectors-matrices'), map = loadMap();
  assert.ok(entry && entry.studio === true && entry.topic === data().topic);
  assert.equal(map.topicById(entry.topic).chapter, 'unit-4');
  assert.match(entry.desc, /Beyond the exam/);
  assert.match(data().intro, /Beyond the exam/);
});

test('vectors-matrices: the shipped data passes its validator (300 problems per context, keys recomputed)', () => {
  assert.deepEqual(check(data(), loadMap()), []);
});

test('vectors-matrices: presets and helpers match hand values', () => {
  assert.deepEqual(presetProblems(model), []);
  assert.equal(model.det([[2, 1], [4, 2]]), 0);
  assert.equal(model.inverse([[2, 1], [4, 2]]), null);
  assert.deepEqual([...model.inverse([[2, 1], [1, 1]]).map(r => [...r])], [[1, -1], [-1, 2]]);
  assert.deepEqual([...model.apply([[0, -1], [1, 0]], [2, 1])], [-1, 2]);
  assert.equal(model.dot([1, 2], [-2, 1]), 0);
  assert.equal(model.rootTex(148), '2\\sqrt{37}'); assert.equal(model.rootTex(25), '5');
  assert.equal(model.frac(-6, 4), '-\\frac{3}{2}');
  assert.equal(model.dirWords(-1, 2), 'left and up');
  const R = model.avgRates(model.PATHS.line, 0, 2);
  assert.ok(near(R.rx, 1.5) && near(R.ry, -1) && near(R.slope, -2 / 3));
});

test('vectors-matrices: same seed, same problem; keys independent; the slips are named', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(model.generate(M.rng(7), ctx).text, model.generate(M.rng(7), ctx).text, kind);
  }
  let sing = 0;
  for (let i = 1; i <= 200; i++) {
    const t = model.generate(M.rng(i), { id: 'transform', topic: 't', kind: 'transform' }), A = t.values.A, p = t.values.p;
    const qx = t.steps.find(s => s.key === 'qx');
    assert.equal(qx.cell.answer, A[0][0] * p[0] + A[0][1] * p[1]);
    const colsFirst = A[0][0] * p[0] + A[1][0] * p[1];
    if (colsFirst !== qx.cell.answer) assert.match(plain(M.diagnose(qx.cell, colsFirst).why), /column/);
    const ar = t.steps.find(s => s.key === 'area'), plus = A[0][0] * A[1][1] + A[0][1] * A[1][0];
    if (Math.abs(plus) !== ar.cell.answer) assert.match(plain(M.diagnose(ar.cell, plus).why), /subtracts/);
    const inv = model.generate(M.rng(i), { id: 'inverse', topic: 't', kind: 'inverse' }), B = inv.values.A, D = B[0][0] * B[1][1] - B[0][1] * B[1][0];
    if (!D) { sing++; assert.match(plain(inv.steps.find(s => s.key === 'inv').options[0]), /has no inverse$/); }
    else { const i11 = inv.steps.find(s => s.key === 'i11'); assert.ok(near(i11.cell.answer, B[1][1] / D)); }
    const pr = model.generate(M.rng(i), { id: 'prates', topic: 't', kind: 'prates' }), m = pr.steps.find(s => s.key === 'm'), v = pr.values;
    const dx = model.pEval(v.cx, v.t2) - model.pEval(v.cx, v.t1), dy = model.pEval(v.cy, v.t2) - model.pEval(v.cy, v.t1);
    assert.ok(near(m.cell.answer, dy / dx));
    if (!near(dx / dy, dy / dx)) assert.match(plain(M.diagnose(m.cell, dx / dy).why), /upside down/);
    for (const q of [t, inv, pr]) for (const s of q.steps) for (const mm of (s.cell && s.cell.mistakes) || []) assert.doesNotMatch(plain(mm.why), /derivative|instantaneous/i);
  }
  assert.ok(sing > 10, `singular matrices in 200 seeds: ${sing}`);
});

test('vectors-matrices: a planted wrong key is caught', () => {
  const real = model.generate;
  model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'transform') { const s = p.steps.find(x => x.key === 'area'); s.cell.answer = p.values.det + 100; s.cell.mistakes = []; } return p; };
  try { const d = data(); assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'transform') }, loadMap()).some(e => /area keyed/.test(e))); }
  finally { model.generate = real; }
  assert.ok(check({ ...data(), intro: '<p>No note.</p>' }, loadMap()).some(e => /beyond the exam/.test(e)));
  assert.ok(check({ ...data(), matrices: ['spin'] }, loadMap()).some(e => /unknown matrix/.test(e)));
});

/* Tools v2 (docs/tools-v2-pcalc-vectors-matrices-brief.md): depth per kind, clean exact forms, option lengths and verdicts,
   equivalent typed forms accepted (fractions, roots, π, three decimals), the transition situations' steady states. */
import { printProblems } from './apprecalc-tools-v2-print.mjs';
const { Tex: TexV2 } = runtime('vectors-matrices');
const plainV2 = s => { let t = String(s).replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ''); t = t.replace(/<math[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g, (m, x) => { try { return TexV2.plain('$' + x.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>') + '$'); } catch (e) { return x; } }); return t.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim(); };
const g2 = (k, i) => model.generate(M.rng(i * 7919 + 13), { id: k, topic: 't', kind: k });
const allText = p => [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why)])];
const VM_FLOOR = { param: [2000, 800], prates: [2000, 100], line: [2000, 2000], vectors: [2000, 1500], direction: [1200, 1000], dotangle: [1800, 900], transform: [2000, 1500], inverse: [1200, 150], markov: [1800, 1200] };

test('vectors-matrices v2: depth per kind (distinct problems and distinct answer sets in 4000 seeds)', () => {
  for (const kind of model.KINDS) {
    const P = new Set(), A = new Set();
    for (let i = 1; i <= 4000; i++) { const p = g2(kind, i); P.add(p.text + '|' + p.steps.map(s => s.label).join('|')); A.add(JSON.stringify(p.steps.map(s => s.kind === 'choice' ? plainV2(s.options[s.correct]) : +(+s.cell.answer).toFixed(6)))); }
    assert.ok(P.size >= VM_FLOOR[kind][0], `${kind}: ${P.size} distinct problems`);
    assert.ok(A.size >= VM_FLOOR[kind][1], `${kind}: ${A.size} distinct answer sets`);
  }
});

test('vectors-matrices v2: clean forms, keys not picked out by length or verdict', () => {
  const bad = [];
  for (const kind of model.KINDS) {
    const ext = {};
    for (let i = 1; i <= 2000; i++) {
      const p = g2(kind, i);
      if (i <= 400) bad.push(...printProblems(allText(p)).map(x => `${kind} ${i}: ${x}`));
      for (const s of p.steps) if (s.kind === 'choice') {
        const L = s.options.map(o => plainV2(o).length), k = L[s.correct], e = ext[s.key] || (ext[s.key] = { n: 0, long: 0, short: 0, lone: 0 });
        e.n++;
        if (L.filter(x => x === Math.max(...L)).length === 1 && k === Math.max(...L)) e.long++;
        if (L.filter(x => x === Math.min(...L)).length === 1 && k === Math.min(...L)) e.short++;
        const V = s.options.map(o => { const m = /(has an inverse|has no inverse|> 0|< 0|= 0|segment|square|parallelogram|point)/.exec(plainV2(o)); return m ? m[1] : null; });
        if (V.every(Boolean) && s.options.length >= 3) { const others = V.filter((v, j) => j !== s.correct); if (new Set(others).size === 1 && others[0] !== V[s.correct]) e.lone++; }
      }
    }
    for (const [key, e] of Object.entries(ext)) {
      assert.ok(e.long / e.n <= 0.4, `${kind}.${key}: the key is the only longest option in ${(100 * e.long / e.n).toFixed(0)}%`);
      assert.ok(e.short / e.n <= 0.4, `${kind}.${key}: the key is the only shortest option in ${(100 * e.short / e.n).toFixed(0)}%`);
      assert.equal(e.lone, 0, `${kind}.${key}: the key's verdict is the only one of its kind`);
    }
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test('vectors-matrices v2: exact typed forms and three decimals are accepted', () => {
  const read = t => M.parse ? NaN : NaN;
  const num = t => { const { Expr } = runtime('vectors-matrices'); return Expr.number(t); };
  let roots = 0, pis = 0;
  for (let i = 1; i <= 400; i++) {
    const p = g2('direction', i);
    for (const s of p.steps) {
      const a = s.cell.answer;
      assert.ok(M.diagnose(s.cell, Math.round(a * 1000) / 1000).ok && M.diagnose(s.cell, Math.trunc(a * 1000) / 1000).ok, `direction ${i} ${s.key}: three decimals`);
    }
    if (p.values.variant === 'from') {
      const m2 = p.values.v[0] ** 2 + p.values.v[1] ** 2, ms = p.steps.find(s => s.key === 'mag');
      assert.ok(M.diagnose(ms.cell, num(`sqrt(${m2})`)).ok); roots++;
    } else {
      const k = p.values.kn, ns = p.steps.find(s => s.key === 'neg');
      assert.ok(M.diagnose(ns.cell, num(`${k}pi/12`)).ok && M.diagnose(ns.cell, num(`${k}π/12`)).ok); pis++;
      const xs = p.steps.find(s => s.key === 'x');
      assert.ok(M.diagnose(xs.cell, num(`${p.values.mag}*cos(${p.values.k}*pi/12)`)).ok);
    }
    const q = g2('markov', i), ss = q.steps.find(s => s.key === 'ss'), v = q.values;
    assert.ok(M.diagnose(ss.cell, num(`${v.N}*${v.q}/(${1 - v.p}+${v.q})`)).ok, `markov ${i}: the steady state as a fraction`);
    const ln = g2('line', i), ts = ln.steps.find(s => s.key === 'ts');
    assert.ok(M.diagnose(ts.cell, ln.values.ts).ok);
    const d = g2('dotangle', i), pr = d.steps.find(s => s.key === 'proj'), vv = d.values.v[0] ** 2 + d.values.v[1] ** 2;
    assert.ok(M.diagnose(pr.cell, num(`${d.values.d}/sqrt(${vv})`)).ok);
  }
  assert.ok(roots > 50 && pis > 50);
});

test('vectors-matrices v2: the transition situations settle where the moves balance', () => {
  // the page's three situations (precalculus/assets/tools/vectors-matrices.js, TRANS)
  const src = readFileSync(join(ROOT, 'precalculus', 'assets', 'tools', 'vectors-matrices.js'), 'utf8');
  for (const [name, p, q, a, b] of [['bikes', 0.8, 0.3, 400, 100], ['bikes2', 0.8, 0.3, 100, 400], ['plans', 0.9, 0.2, 300, 700]]) {
    assert.match(src, new RegExp(name + ": \\{ name: '[^']+', p: " + p + ', q: ' + q + ', x0: \\[' + a + ', ' + b + '\\]'));
    let x = [a, b]; const T = [[p, q], [1 - p, 1 - q]];
    for (let i = 0; i < 500; i++) x = model.apply(T, x);
    const N = a + b, ss = N * q / (1 - p + q);
    assert.ok(near(x[0], ss, 1e-6) && near((1 - p) * ss, q * (N - ss), 1e-9), `${name}: steady state ${ss}`);
  }
  assert.deepEqual(data().transitions, ['bikes', 'bikes2', 'plans']);
});

/* Review fixes (2026-12-23): no option that is false for every pair (dotangle sign); direction angles are multiples of
   π/6 or π/4 only (as the brief says); approximations keep three places in the solutions. */
test('vectors-matrices review fixes: no always-false option, direction angles, three places', () => {
  const seen = new Map();
  for (let i = 1; i <= 2000; i++) {
    const p = g2('dotangle', i), s = p.steps.find(x => x.key === 'sign');
    s.options.forEach((o, j) => { const t = plainV2(o); if (!seen.has(t)) seen.set(t, 0); if (j === s.correct) seen.set(t, seen.get(t) + 1); });
  }
  for (const [t, n] of seen) assert.ok(n > 0, `"${t}" is never the key: it is false for every pair`);
  const ks = new Set();
  for (let i = 1; i <= 2000; i++) { const p = g2('direction', i); if (p.values.variant === 'to') { ks.add(p.values.k); assert.ok(p.values.k % 2 === 0 || p.values.k % 3 === 0, `direction ${i}: θ = ${p.values.k}π/12`); } }
  assert.ok(ks.size >= 10, 'the angles still vary: ' + [...ks].join(', '));
  for (let i = 1; i <= 400; i++) for (const k of ['dotangle', 'direction', 'line']) {
    const p = g2(k, i);
    for (const t of p.solution) { const m = /\\approx (-?\d+\.\d+)/g; let x; while ((x = m.exec(t))) assert.equal(x[1].split('.')[1].length, 3, `${k} ${i}: "${x[0]}" drops a trailing zero`); }
  }
});

/* Recheck (2026-12-23): an exact value is printed with "=", never "≈". For every "<expression> ≈ <number>" in the TeX of
   the text, solutions, labels, options and whys of 3000 seeds per kind, the expression is evaluated (roots, fractions,
   π, cos and sin) and must not be within 1e-9 of three places; every printed approximation shows three decimals. */
test('recheck: no exact value printed with ≈ (3000 seeds per kind)', () => {
  const { Expr: EX } = runtime('vectors-matrices');
  const texToExpr = t => { let s = t, o; do { o = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)'); } while (s !== o);
    return s.replace(/\\cdot/g, '*').replace(/\\pi/g, 'pi').replace(/\\(cos|sin)\s*/g, '$1 ').replace(/\\left|\\right/g, '').replace(/[{}]/g, ''); };
  const bad = []; let judged = 0;
  for (const kind of model.KINDS) for (let i = 1; i <= 3000; i++) {
    const p = g2(kind, i);
    for (const t of allText(p)) {
      const tex = [...String(t).matchAll(/<annotation[^>]*>([\s\S]*?)<\/annotation>/g)].map(m => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
      for (const x of tex) for (const m of x.matchAll(/([^=$]*?)\\approx\s*(-?\d+(?:\.\d+)?)/g)) {
        const d = m[2].split('.')[1] || '';
        if (d.length !== 3) bad.push(`${kind} ${i}: ≈ ${m[2]} (not three places)`);
        const lhs = m[1].trim().replace(/^.*\\approx\s*/, '');
        let v = NaN; try { const f = EX.fn(texToExpr(lhs), ['x']); v = f(0); } catch (e) {}
        if (Number.isFinite(v)) { judged++; if (Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9) bad.push(`${kind} ${i}: ${lhs} ≈ ${m[2]} is exact`); }
      }
    }
    if (bad.length > 8) break;
  }
  assert.deepEqual(bad, []);
  assert.ok(judged > 200, 'expressions judged: ' + judged);
});
