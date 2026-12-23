/* Rate of change: its model (precalculus/assets/tools/math/rate-of-change.js)
   and its validator (scripts/lib/apprecalc-tool-checks/rate-of-change.mjs).
   OWNED BY THIS TOOL ONLY (builder T1). The shipped data passes (300 problems
   per context, keys recomputed); secants, trends and concavity against hand
   values; the Q2 slips named (the secant through (0, 0), a line not through
   its point, over/under from the function's direction); quadratics' rates
   change by 2aw; no calculus wording; planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, exploreProblems } from '../lib/apprecalc-tool-checks/rate-of-change.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('rate-of-change');
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'rate-of-change.json'), 'utf8'));
const plain = s => String(s).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');

test('rate-of-change: the page entry is wired and the shipped data passes its validator', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'rate-of-change');
  assert.ok(entry && entry.studio === true && !entry.premium, 'free, on the Tool Studio');
  assert.equal(data().topic, entry.topic);
  assert.deepEqual(check(data(), loadMap()), []);
  const map = loadMap();
  assert.ok(check({ ...data(), functions: [{ id: 'rocket', topic: 'rates-of-change' }] }, map).some(e => /unknown function/.test(e)));
  assert.ok(check({ ...data(), contexts: [{ id: 'x', topic: 'rates-of-change', kind: 'tangent' }] }, map).some(e => /kind must be/.test(e)));
});

test('rate-of-change: secants, trends and estimates against hand values', () => {
  assert.deepEqual(exploreProblems(model), []);
  const ball = model.FUNCS.ball;
  const S = model.secants(ball.f, 0, 1, 4).map(s => +s.m.toFixed(9));
  assert.deepEqual([...S], [14.7, 4.9, -4.9, -14.7]);                 // 19.6 - 4.9(2t + 1)
  assert.equal(model.trend(S), 'down');
  assert.equal(model.trend([1, 1, 1]), 'same');
  assert.equal(model.trend([1, 3, 2]), 'mixed');
  assert.equal(model.concOn(model.FUNCS.cubic, 0, 1.5), -1);
  assert.equal(model.concOn(model.FUNCS.cubic, 2.5, 4), 1);
  assert.ok(Number.isNaN(model.concOn(model.FUNCS.cubic, 1, 3)), 'the inflection at 2 is inside');
  const E = model.estimate(x => x * x, 0, 2, 1);
  assert.equal(E.m, 2); assert.equal(E.est, 2); assert.equal(E.true, 1); assert.ok(E.over);
  assert.match(model.arocSentence(ball, 1, 2), /slope of the secant line/);
  assert.doesNotMatch(model.trendSentence(ball, 'down', 0, 4), /at a decreasing rate|derivative|instantaneous/);
});

test('rate-of-change: same seed, same problem; the slips are named', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(model.generate(M.rng(3), ctx).text, model.generate(M.rng(3), ctx).text, kind);
  }
  for (let i = 1; i < 60; i++) {
    const a = model.generate(M.rng(i), { id: 'a', topic: 't', kind: 'aroc' }), v = a.values, f = x => model.peval(v.c, x);
    const d = M.diagnose(a.steps[0].cell, f(v.b) / v.b);
    if (Math.abs(f(v.b) / v.b - v.m) > 1e-3) assert.match(plain(d.why || ''), /\(0, ?0\)/, 'the secant through the origin is named');
    const e = model.generate(M.rng(i), { id: 'e', topic: 't', kind: 'estimate' }), w = e.values;
    const slip = M.diagnose(e.steps[1].cell, model.peval(w.c, w.p) + w.E.m * w.x0);
    assert.equal(slip.ok, false); assert.match(plain(slip.why), /passes through/);
    const dir = plain(e.steps[2].why[2]);
    assert.match(dir, /verdict is right but the reason is not/, 'a right verdict with a false reason is refused');
    const q = model.generate(M.rng(i), { id: 'q', topic: 't', kind: 'quadratic' }).values;
    assert.equal(q.dd, 2 * q.c[0] * q.w);
  }
});

test('rate-of-change: the validator catches planted mistakes', () => {
  const g0 = model.generate;
  try {
    model.generate = (r, c, t) => { const p = g0(r, c, t); if (p.type === 'estimate') { const o = p.steps[2]; [o.options[0], o.options[1]] = [o.options[1], o.options[0]]; } return p; };
    assert.ok(check(data(), loadMap()).some(e => /keyed conclusion/.test(e)));
    model.generate = (r, c, t) => { const p = g0(r, c, t); if (p.type === 'quadratic') p.steps[2].cell.answer *= p.values.w; return p; };
    assert.ok(check(data(), loadMap()).some(e => /2aw/.test(e)));
  } finally { model.generate = g0; }
  const f0 = model.FUNCS.ball.conc;
  try { model.FUNCS.ball.conc = () => 1; assert.ok(exploreProblems(model).some(e => /ball/.test(e))); } finally { model.FUNCS.ball.conc = f0; }
});

/* Tools v2 (docs/tools-v2-pcalc-rate-of-change-brief.md): depth per kind, clean forms, no calculus words, the new
   "both" step (f increasing or decreasing, kept apart from its rate of change), keys not given away by length. */
import { printProblems } from './apprecalc-tools-v2-print.mjs';
test('rate-of-change v2: depth, clean forms, both questions kept apart', () => {
  const { M: M2, model: R } = runtime('rate-of-change');
  const g2 = (k, i) => R.generate(M2.rng(i), { id: k, topic: 't', kind: k });
  const strs = p => [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why)])];
  const bad = [], longest = { n: 0, right: 0 };
  for (const kind of R.KINDS) {
    const P = new Set(), A = new Set();
    for (let i = 1; i <= 4000; i++) {
      const p = g2(kind, i);
      P.add(p.text); A.add(JSON.stringify(p.steps.map(s => s.kind === 'choice' ? s.options[s.correct] : +(+s.cell.answer).toFixed(6))));
      if (i <= 600) {
        bad.push(...printProblems(strs(p)).map(x => `${kind} ${i}: ${x}`));
        const all = strs(p).join(' ').replace(/pcalc-trap[^<]*/g, '');
        if (/derivative|instantaneous|at a (de|in)creasing rate/i.test(all)) bad.push(`${kind} ${i}: calculus wording`);
        for (const s of p.steps.filter(s => s.kind === 'choice')) { const L = s.options.map(o => o.replace(/<[^>]+>/g, '').length), mx = Math.max(...L); if (L.filter(l => l === mx).length === 1) { longest.n++; if (L[s.correct] === mx) longest.right++; } }
      }
    }
    assert.ok(P.size >= 1500, `${kind}: ${P.size} distinct problems`);
    assert.ok(A.size >= ({ concavity: 400, quadratic: 200 }[kind] || 1000), `${kind}: ${A.size} distinct answer sets`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
  assert.ok(longest.right / longest.n < 0.5, `the right option is the single longest in ${longest.right} of ${longest.n} choices`);
  // review S2 (2026-12-23): per step, under every way of counting (the markup, the text, the spoken text), the key of
  // aroc `means` and estimate `ou` is the only longest option at most half the time, and never the only shortest
  const spoken = o => { const m = /<span class="sr-only">([\s\S]*?)<\/span>/.exec(o); return m ? m[1] : o.replace(/<[^>]+>/g, ''); };
  for (const [kind, key] of [['aroc', 'means'], ['estimate', 'ou']]) for (const len of [o => o.length, o => o.replace(/<[^>]+>/g, '').length, o => spoken(o).length]) {
    let n = 0, lo = 0, sh = 0;
    for (let i = 1; i <= 2000; i++) {
      const s = g2(kind, i).steps.find(t => t.key === key), L = s.options.map(len), mx = Math.max(...L), mn = Math.min(...L);
      n++; if (L[s.correct] === mx && L.filter(l => l === mx).length === 1) lo++; if (L[s.correct] === mn && L.filter(l => l === mn).length === 1) sh++;
    }
    assert.ok(lo / n <= 0.5, `${kind} ${key}: the key is the only longest in ${lo} of ${n}`);
    assert.ok(sh / n <= 0.5, `${kind} ${key}: the key is the only shortest in ${sh} of ${n}`);
  }
  // the both step: its key matches the table's signs and trend
  for (let i = 1; i <= 300; i++) {
    const p = g2('concavity', i), b = p.steps.find(s => s.key === 'both'), v = p.values, right = b.options[b.correct];
    assert.ok(b && right.includes(v.inc ? 'is increasing and' : 'is decreasing and') && right.includes('rate of change of') && right.includes(v.trend === 'up' ? 'is increasing.' : 'is decreasing.'), `seed ${i}`);
    assert.equal(new Set(b.options).size, 4);
  }
});

/* Review scan (2026-12-23): no second defensible option. An average rate of 0 would make "a total change of 0" true,
   so it never happens; in `ou` and `conc` only the key carries the right verdict (a right verdict with a wrong reason
   could be defended). */
test('rate-of-change: the right verdict appears twice, once with a false reason; no average rate of 0', () => {
  const sp = o => { const m = /<span class="sr-only">([\s\S]*?)<\/span>/.exec(o); return m ? m[1] : o.replace(/<[^>]+>/g, ''); };
  for (let i = 1; i <= 2000; i++) {
    const a = model.generate(M.rng(i), { id: 'aroc', topic: 't', kind: 'aroc' });
    assert.ok(Math.abs(a.values.m) > 1e-9, `seed ${i}: an average rate of 0`);
    const e = model.generate(M.rng(i), { id: 'estimate', topic: 't', kind: 'estimate' }), ou = e.steps.find(s => s.key === 'ou');
    const verdict = o => sp(o).split(':')[0];
    // recheck 2026-12-23: verdicts split two and two (one wrong option has the right verdict with a false reason), so the reason must be read
    const twinO = ou.options.filter((o, j) => j !== ou.correct && verdict(o) === verdict(ou.options[ou.correct]));
    assert.equal(twinO.length, 1, `estimate seed ${i}: ${ou.options.map(sp).join(' | ')}`);
    const upO = e.values.up; assert.match(sp(twinO[0]), upO ? /concave down/ : /concave up/, `estimate seed ${i}: the twin's reason is false`);
    const c = model.generate(M.rng(i), { id: 'concavity', topic: 't', kind: 'concavity' }), cc = c.steps.find(s => s.key === 'conc');
    const twinC = cc.options.filter((o, j) => j !== cc.correct && verdict(o) === verdict(cc.options[cc.correct]));
    assert.equal(twinC.length, 1, `concavity seed ${i}: ${cc.options.map(sp).join(' | ')}`);
    assert.match(sp(twinC[0]), c.values.trend === 'up' ? /rates of change decrease/ : /rates of change increase/, `concavity seed ${i}: the twin's reason is false`);
  }
});
