/* Polynomials and rationals: its model (precalculus/assets/tools/math/poly-rational.js) and its
   validator (scripts/lib/apprecalc-tool-checks/poly-rational.mjs). OWNED BY THIS
   TOOL ONLY (builder T2). The shipped data passes (300 problems per context,
   every key recomputed); the page entry is wired; hand-worked functions
   (zeros, holes, one-sided limits, end behavior, slant asymptote, sign
   chart); same seed same problem; the named slips; planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, presetProblems } from '../lib/apprecalc-tool-checks/poly-rational.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('poly-rational');
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'poly-rational.json'), 'utf8'));
const plain = s => String(s);

test('poly-rational: the page entry is wired and the shipped data passes its validator', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'poly-rational');
  assert.ok(entry && entry.studio === true && entry.topic === data().topic);
  assert.ok(!model.stub);
  assert.deepEqual(check(data(), loadMap()), []);
});

test('poly-rational: the frame and the lists are checked', () => {
  const map = loadMap(), d = { ...data(), contexts: [] };
  assert.ok(check({ ...d, slug: 'x' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...d, presets: [{ id: 'nope', topic: 'rational-holes' }] }, map).some(e => /unknown preset/.test(e)));
  assert.ok(check({ ...d, contexts: [{ id: 'q', topic: 'rational-holes', kind: 'nope' }] }, map).some(e => /unknown kind/.test(e)));
});

test('poly-rational: hand-worked functions', () => {
  assert.deepEqual(presetProblems(model), []);
  // (x + 2)(x - 3) / ((x + 2)(x - 1)): hole at (-2, 5/3), zero 3, asymptote x = 1, y = 1
  const R = model.analyze(model.PRESETS.hole.spec);
  assert.deepEqual([...R.zeros.map(z => z.x)], [3]);
  assert.equal(R.holes.length, 1); assert.equal(R.holes[0].x, -2); assert.ok(Math.abs(R.holes[0].y - 5 / 3) < 1e-12);
  assert.equal(model.frac(R.holes[0].y), '\\frac{5}{3}');
  assert.equal(R.vas[0].x, 1); assert.equal(R.vas[0].left, 1); assert.equal(R.vas[0].right, -1);
  assert.equal(R.end.kind, 'ha'); assert.equal(R.end.ha, 1);
  // 3(x + 2)/(x - 2)^2: both sides go to +infinity
  const D = model.analyze(model.PRESETS.double.spec);
  assert.equal(D.vas[0].left, 1); assert.equal(D.vas[0].right, 1); assert.equal(D.end.ha, 0);
  // 0.5(x + 3)(x - 3)/(x - 1): slant y = 0.5x + 0.5
  const S = model.analyze(model.PRESETS.slant.spec);
  assert.equal(S.end.kind, 'slant'); assert.equal(S.slant.m, 0.5); assert.equal(S.slant.b, 0.5);
  // -0.1(x + 4)(x + 1)^2(x - 3): even degree, a < 0: both ends down; touches at -1
  const Q = model.analyze(model.PRESETS.quartic.spec);
  assert.equal(Q.end.left, -Infinity); assert.equal(Q.end.right, -Infinity);
  assert.equal(Q.zeros.find(z => z.x === -1).cross, false);
  assert.deepEqual([...Q.signs.map(g => g.s)], [-1, 1, 1, -1]);
  // (x - 1)^2 over (x - 1): a hole on the x-axis, not a zero
  const H = model.analyze({ a: 1, factors: [{ r: 1, m: 2, where: 'num' }, { r: 1, m: 1, where: 'den' }] });
  assert.equal(H.zeros.length, 0); assert.equal(H.holes[0].y, 0);
  // the limit sentences use one-sided limit notation with signs
  assert.match(model.vaText(R.vas[0]), /\\lim_\{x \\to 1\^\{-\}\} f\(x\) = \\infty/);
  assert.match(model.vaText(R.vas[0]), /\\lim_\{x \\to 1\^\{\+\}\} f\(x\) = -\\infty/);
  assert.match(model.endText(Q), /\\lim_\{x \\to -\\infty\} f\(x\) = -\\infty/);
  assert.equal(model.tex(model.PRESETS.ha.spec), 'f(x) = 2\\frac{x + 1}{x - 2}');
});

test('poly-rational: same seed, same problem; the named slips', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(JSON.stringify(model.generate(M.rng(11), ctx)), JSON.stringify(model.generate(M.rng(11), ctx)), kind);
  }
  let flip = 0, words = 0;
  for (let i = 1; i < 80; i++) {
    const h = model.generate(M.rng(i), { id: 'hole', topic: 't', kind: 'hole' });
    const hy = h.steps.find(s => s.key === 'hy');
    if (h.values.y !== 0) assert.match(M.diagnose(hy.cell, 0).why || '', /not always on the \$x\$-axis/);
    const hx = h.steps.find(s => s.key === 'hx');
    assert.match(M.diagnose(hx.cell, h.values.p).why, /does not cancel/);
    const z = model.generate(M.rng(i), { id: 'rzeros', topic: 't', kind: 'rzeros' });
    assert.match(M.diagnose(z.steps[0].cell, z.values.h).why, /hole, not a zero/);
    const e = model.generate(M.rng(i), { id: 'end', topic: 't', kind: 'end' });
    if (/ - x\)/.test(e.text)) flip++;
    // tools v2: no option says the end behavior in words (it would be a second true answer the grader marks wrong)
    const r = e.steps.find(s => s.key === 'right');
    assert.ok(r.options.every(o => /^\$\\lim_/.test(o)), 'every end option is in limit notation'); words++;
  }
  assert.ok(flip > 10, 'the (c - x) factor appears');
  assert.ok(words > 0);
});

test('poly-rational: a planted wrong key is caught', () => {
  const real = model.generate, map = loadMap(), d = data();
  try {
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'hole') { const s = p.steps.find(x => x.key === 'hy'); s.cell.answer = s.cell.answer + 1; s.cell.mistakes = []; } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'hole') }, map).some(e => /height/.test(e)));
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'va') { const s = p.steps.find(x => x.key === 'left'); s.correct = (s.correct + 1) % s.options.length; } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'va') }, map).some(e => /left limit/.test(e)));
  } finally { model.generate = real; }
});

/* Tools v2 (docs/tools-v2-pcalc-poly-rational-brief.md): depth per kind, clean exact forms, option lengths and verdicts,
   every equivalent typed form accepted and forms that do not answer refused, the Explore presets and turning points. */
import { printProblems } from './apprecalc-tools-v2-print.mjs';
const { Tex: TexV2, Expr: ExprV2 } = runtime('poly-rational');
const plainV2 = s => { let t = String(s); try { t = TexV2.plain(t); } catch (e) {} return t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
const g2 = (k, i) => model.generate(M.rng(i * 7919 + 13), { id: k, topic: 't', kind: k });
const allText = p => [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why), ...((s.cell && s.cell.expr && s.cell.expr.mistakes) || []).map(m => m.why)])];
export const PR_FLOOR = { zeros: [2000, 800], rates: [2000, 350], end: [2000, 60], ha: [2000, 50], slant: [2000, 500], rzeros: [1500, 250], va: [1500, 350], hole: [1500, 1000] };

test('poly-rational v2: depth per kind (distinct problems and distinct answer sets in 4000 seeds)', () => {
  for (const kind of model.KINDS) {
    const P = new Set(), A = new Set();
    for (let i = 1; i <= 4000; i++) { const p = g2(kind, i); P.add(p.text + '|' + p.steps.map(s => s.label).join('|')); A.add(JSON.stringify(p.steps.map(s => s.kind === 'choice' ? plainV2(s.options[s.correct]) : s.kind === 'expr' ? s.cell.expr.answer : +(+s.cell.answer).toFixed(6)))); }
    assert.ok(P.size >= PR_FLOOR[kind][0], `${kind}: ${P.size} distinct problems`);
    assert.ok(A.size >= PR_FLOOR[kind][1], `${kind}: ${A.size} distinct answer sets`);
  }
});

test('poly-rational v2: clean forms, no calculus words, keys not picked out by length or verdict', () => {
  const bad = [], CALC = /derivative|instantaneous|\b(increasing|decreasing) at an? (increasing|decreasing) rate/i;
  for (const kind of model.KINDS) {
    const ext = {};
    for (let i = 1; i <= 2000; i++) {
      const p = g2(kind, i);
      if (i <= 500) bad.push(...printProblems(allText(p)).map(x => `${kind} ${i}: ${x}`));
      for (const t of allText(p)) if (CALC.test(plainV2(t))) bad.push(`${kind} ${i}: calculus wording`);
      for (const s of p.steps) if (s.kind === 'choice') {
        const L = s.options.map(o => plainV2(o).length), k = L[s.correct], e = ext[s.key] || (ext[s.key] = { n: 0, long: 0, short: 0, lone: 0 });
        e.n++;
        if (L.filter(x => x === Math.max(...L)).length === 1 && k === Math.max(...L)) e.long++;
        if (L.filter(x => x === Math.min(...L)).length === 1 && k === Math.min(...L)) e.short++;
        // a verdict (the words before ':' or ',') that only the key has while every other option shares one
        const V = s.options.map(o => { const t = plainV2(o), m = /^([^:,]{1,40})[:,]/.exec(t); return m ? m[1] : null; });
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

test('poly-rational v2: equivalent typed forms are accepted, forms that do not answer are refused', () => {
  for (let i = 1; i <= 300; i++) {
    const p = g2('slant', i), s = p.steps.find(x => x.key === 'line'), { m, k } = p.values;
    const ok = [`${m}x + ${k}`, `${k} + ${m}x`, `${m}*x+${k}`, `(${2 * m}x + ${2 * k})/2`, `${m}(x + ${k / m})`].map(t => t.replace(/\+ -/g, '- ').replace(/\+-/g, '-'));
    for (const t of ok) assert.ok(M.diagnoseExpr(s.cell, t).ok, `slant ${i}: "${t}" should be right (key ${s.cell.expr.answer})`);
    // the whole function typed back, the quotient's first term alone, the line with the sign of p flipped: wrong
    const num = p.poly.num, rText = `(${num[2]}x^2 + ${num[1]}x + ${num[0]})/(x - ${p.values.p})`.replace(/\+ -/g, '- ').replace(/- -/g, '+ ');
    assert.ok(!M.diagnoseExpr(s.cell, rText).ok, `slant ${i}: the function itself is not its asymptote`);
    assert.ok(!M.diagnoseExpr(s.cell, `${m}x`).ok || k === 0);
  }
  // numbers: fractions, decimals rounded or cut at three places, both accepted
  for (let i = 1; i <= 200; i++) {
    const h = g2('hole', i), hy = h.steps.find(x => x.key === 'hy'), y = h.values.y, r = model.ratio(y);
    if (r) assert.ok(M.diagnose(hy.cell, Number(r[0]) / Number(r[1])).ok);
    assert.ok(M.diagnose(hy.cell, Math.round(y * 1000) / 1000).ok && M.diagnose(hy.cell, Math.trunc(y * 1000) / 1000).ok);
    const q = g2('rates', i), av = q.steps.find(x => x.key === 'avg');
    assert.ok(M.diagnose(av.cell, Math.trunc(q.values.rate * 1000) / 1000).ok && M.diagnose(av.cell, Math.round(q.values.rate * 1000) / 1000).ok);
  }
});

test('poly-rational v2: Explore presets by tab; turning points between consecutive zeros', () => {
  const d = data();
  for (const t of ['zeros', 'rational', 'ends']) assert.ok(d.presets.some(p => p.tab === t), `a preset for ${t}`);
  for (const p of d.presets.filter(q => q.tab === 'zeros')) {
    const sp = model.PRESETS[p.id].spec, zs = [...new Set(sp.factors.map(f => f.r))].sort((a, b) => a - b), T = model.turns(sp);
    // every real zero: exactly one turn strictly between two consecutive zeros, and the pieces alternate
    for (let i = 0; i < zs.length - 1; i++) assert.equal(T.filter(t => t.x > zs[i] && t.x < zs[i + 1]).length, 1, `${p.id}: one turn between ${zs[i]} and ${zs[i + 1]}`);
    const pc = model.incPieces(sp, -6, 6);
    for (let i = 1; i < pc.length; i++) assert.notEqual(pc[i].dir, pc[i - 1].dir, `${p.id}: rising and falling alternate`);
    const f = model.fn(sp);
    for (const q of pc) { const m = (q.a + q.b) / 2, h = 1e-4; assert.equal(Math.sign(f(m + h) - f(m - h)), q.dir, `${p.id}: direction on (${q.a}, ${q.b})`); }
  }
  for (const p of d.presets.filter(q => q.tab === 'ends')) assert.ok(model.analyze(model.PRESETS[p.id].spec).rational);
  const kinds = new Set(d.presets.filter(q => q.tab === 'ends').map(q => model.analyze(model.PRESETS[q.id].spec).end.kind + ':' + model.analyze(model.PRESETS[q.id].spec).d));
  assert.ok(kinds.size >= 4, 'the far-ends presets cover bottom higher, equal, one more and two more');
});

/* Review fixes (2026-12-23): the rzeros template tells are gone; a leading "y =" is accepted in the slant step. */
test('poly-rational review fixes: rzeros names each interval once; the "at" key varies; the slant takes y = ...', () => {
  const at = {};
  for (let i = 1; i <= 600; i++) {
    const p = g2('rzeros', i), sg = p.steps.find(s => s.key === 'sign'), a = p.steps.find(s => s.key === 'at');
    const ivs = sg.options.map(o => (/on \$\(([^)]*)\)\$/.exec(o) || [])[1]);
    assert.equal(sg.options.length, 4, `rzeros ${i}: four sign statements`);
    assert.equal(new Set(ivs).size, 4, `rzeros ${i}: an interval is printed twice: ${ivs.join(' | ')}`);
    const key = plainV2(a.options[a.correct]); at[key] = (at[key] || 0) + 1;
  }
  const keys = Object.keys(at);
  assert.equal(keys.length, 3, 'the "at" step keys a hole, an asymptote and a zero: ' + JSON.stringify(at));
  keys.forEach(k => assert.ok(at[k] / 600 < 0.5, `"${k}" is the key ${at[k]} times in 600`));
  for (let i = 1; i <= 60; i++) {
    const s = g2('slant', i).steps[0], ans = s.cell.expr.answer;
    for (const t of ['y = ' + ans, 'y=' + ans, ' y =  ' + ans, ans]) assert.ok(M.diagnoseExpr(s.cell, t).ok, `slant ${i}: "${t}" is refused`);
    assert.ok(!M.diagnoseExpr(s.cell, 'y = ' + ans + ' + 1').ok, `slant ${i}: a wrong line after y = is accepted`);
  }
});

/* Recheck (2026-12-23): an exact value is printed with "=", never "≈". For every "<expression> ≈ <number>" in the TeX of
   the text, solutions, labels, options and whys of 3000 seeds per kind, the expression is evaluated (roots, fractions,
   π, cos and sin) and must not be within 1e-9 of three places; every printed approximation shows three decimals. */
test('recheck: no exact value printed with ≈ (3000 seeds per kind)', () => {
  const { Expr: EX } = runtime('poly-rational');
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
  assert.ok(judged === 0 || judged > 200, 'expressions judged: ' + judged); // the poly drill prints no ≈ at all
});
