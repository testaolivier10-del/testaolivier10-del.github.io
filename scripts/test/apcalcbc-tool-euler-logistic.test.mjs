/* Euler and logistic: its model (calculus-bc/assets/tools/math/euler-logistic.js), page script and validator
   (scripts/lib/apcalcbc-tool-checks/euler-logistic.mjs). OWNED BY THIS TOOL ONLY (builder T3).
   Euler against a hand-worked table, the gallery's exact solutions against
   RK4, Euler's error shrinking with the step size, the logistic facts, same
   seed same problem, planted slips caught, and the shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
process.env.APCALC_COURSE = 'bc';
const { loadMap, ROOT } = await import('../lib/apcalc-build.mjs');
const { runtime } = await import('../lib/apcalcbc-tool-checks/_shared.mjs');
const { check } = await import('../lib/apcalcbc-tool-checks/euler-logistic.mjs');
const { M, model: E } = runtime('euler-logistic');
const DATA = join(ROOT, 'calculus-bc', 'data', 'tools', 'euler-logistic.json');
const data = JSON.parse(readFileSync(DATA, 'utf8'));
const map = loadMap();
const plain = v => JSON.parse(JSON.stringify(v));

test('euler-logistic: the model registers, the page script parses, and the validator checks the frame', () => {
  assert.ok(E && typeof E.generate === 'function' && !E.stub);
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'calculus-bc', 'assets', 'tools', 'euler-logistic.js'), 'utf8')));
  const ok = { slug: 'euler-logistic', kind: 'simulator', topic: 'eulers-method', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', kind: 'euler', topic: 'eulers-method' }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...ok, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...ok, contexts: [{ id: 'c1', kind: 'taylor', topic: 'eulers-method' }] }, map).some(e => /kind/.test(e)));
  const pages = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'pages.json'), 'utf8'));
  assert.equal(pages.tools.find(t => t.slug === 'euler-logistic').topic, 'eulers-method');
});

test('euler-logistic: Euler matches a hand-worked table', () => {
  // dy/dx = x + y, y(0) = 1, h = 0.5: (0, 1) m 1 -> 1.5; (0.5, 1.5) m 2 -> 2.5; (1, 2.5) m 3.5 -> 4.25
  const rows = E.euler((x, y) => x + y, 0, 1, 0.5, 3);
  assert.deepEqual(plain(rows.map(r => [r.x, r.y, r.m])), [[0, 1, 1], [0.5, 1.5, 2], [1, 2.5, 3.5], [1.5, 4.25, 5.75]]);
  assert.deepEqual(plain(rows.map(r => r.dy)), [0.5, 1, 1.75, 2.875]);
  // dy/dt = -0.2(H - 20), H(0) = 80, h = 1: 80 -> 68 -> 58.4
  const c = E.euler((t, H) => -0.2 * (H - 20), 0, 80, 1, 2);
  assert.deepEqual(plain(c.map(r => r.y)), [80, 68, 58.4]);
});

test('euler-logistic: the gallery solutions are exact, and Euler errs on the side its concavity says', () => {
  for (const d of E.GALLERY) {
    const [x0, y0] = d.start, ex = d.exact(x0, y0), x1 = x0 + 1;
    assert.ok(Math.abs(ex.fn(x0) - y0) < 1e-12, `${d.id}: through the start`);
    const t = E.rk4(d.f, x0, y0, x1, 4000);
    assert.ok(Math.abs(t - ex.fn(x1)) < 1e-8, `${d.id}: exact vs RK4 ${ex.fn(x1)} ${t}`);
    assert.ok(Math.abs(M.deriv2(ex.fn, x0 + 0.5) - d.f2(x0 + 0.5, ex.fn(x0 + 0.5))) < 1e-3 * Math.max(1, Math.abs(d.f2(x0 + 0.5, ex.fn(x0 + 0.5)))), `${d.id}: f2 along the solution`);
    // concave up at the start on these: Euler is low
    const e = E.euler(d.f, x0, y0, 0.25, 4);
    const up = d.f2(x0, y0) > 0;
    assert.equal(e[4].y < ex.fn(x1), up, `${d.id}: Euler ${e[4].y} vs true ${ex.fn(x1)}`);
  }
  // error is first order: halving h about halves it
  const d = E.de('y'), err = h => Math.abs(E.euler(d.f, 0, 1, h, Math.round(1 / h))[Math.round(1 / h)].y - Math.E);
  const q = err(0.01) / err(0.005);
  assert.ok(q > 1.9 && q < 2.1, `ratio ${q}`);
});

test('euler-logistic: logistic facts', () => {
  const L = E.logistic(0.5, 800, 100);
  assert.equal(L.half, 400); assert.equal(L.maxRate, 100);
  assert.ok(Math.abs(L.P(0) - 100) < 1e-12 && Math.abs(L.P(60) - 800) < 1e-6);
  assert.ok(Math.abs(L.P(L.tHalf) - 400) < 1e-9);
  assert.ok(Math.abs(M.deriv(L.P, 3) - L.rate(L.P(3))) < 1e-5);
  assert.ok(Math.abs(M.deriv2(L.P, L.tHalf)) < 1e-3);
});

test('euler-logistic: same seed, same problem; every kind generates', () => {
  for (const c of data.contexts) {
    const a = E.generate(M.rng(42), c, c.kind), b = E.generate(M.rng(42), c, c.kind);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.type, c.kind);
  }
});

test('euler-logistic: planted slips are caught', () => {
  const c = data.contexts.find(x => x.kind === 'euler');
  const p = E.generate(M.rng(7), c, 'euler');
  const s = p.steps.find(x => x.key === 'y1'), R = p.fig.rows[0];
  // the slips are named, and the key is not one of them
  assert.ok(M.diagnose(s.cell, s.cell.answer).ok);
  assert.match(M.diagnose(s.cell, R.y + R.m).why || '', /step size/);
  // a wrong key is caught by the validator
  const ctxs = [{ ...c }];
  const orig = E.generate;
  try {
    E.generate = (r, cc, t) => { const q = orig(r, cc, t); q.steps[1].cell.answer += 0.5; return q; };
    assert.ok(check({ ...data, contexts: ctxs }, map).some(e => /after step 1/.test(e)));
    E.generate = (r, cc, t) => { const q = orig(r, cc, t); q.steps[q.steps.length - 1].correct = (q.steps[q.steps.length - 1].correct + 1) % 4; return q; };
    assert.ok(check({ ...data, contexts: [data.contexts.find(x => x.kind === 'logistic')] }, map).some(e => /shape keyed/.test(e)));
    assert.ok(check({ ...data, contexts: [data.contexts.find(x => x.kind === 'overunder')] }, map).some(e => /keyed/.test(e)));
  } finally { E.generate = orig; }
});

test('euler-logistic: the shipped data passes the validator (300 problems per kind)', () => {
  assert.deepEqual(check(data, map), []);
});

/* Depth, clean text and fair choices (tools v2 lean round 2, 2026-12-23): every context draws from a generated pool with
   a floor on distinct problems (the text and every step's question) and on distinct final answers (the last typed
   answer) over 2,000 seeds; no string a student reads carries a TeX slip ("- -", "+ -", a 1 coefficient, a power 1,
   "= ≈", a bare value like NaN); no choice step offers two options that read the same, and the keyed option is not
   given away by its place or by being the longest or the shortest more than half the time. Review fixes (2026-12-23):
   the fair-choice counts are pooled per context (ctx.id), not per kind, by visible length (entities decoded), and the
   key may be the only longest or the only shortest option at most 40% of the time. */
const DEPTH_FLOORS = { euler: [1100, 380], model: [650, 490], overunder: [1400, 85], logistic: [1300, 32] };
const strip = s => String(s).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const texOf = s => { const o = []; String(s).replace(/<annotation[^>]*>([\s\S]*?)<\/annotation>/g, (m, t) => { o.push(t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); }); return o; };
const SLIPS = [[/[-−]\s*[-−]/, 'double minus'], [/\+\s*[-−]/, '+ -'], [/(^|[^\d.\w}])1\s*(?:[a-z](?![a-z])|\\ln|\\sin|\\cos|\\sqrt|\\arctan|\\left\()/, '1 coefficient'], [/e\^\{1\}|\^\{1\}(?![\d])|\^1(?![\d.\/])/, 'power 1'], [/=\s*≈|= \\approx/, '= ≈'], [/\\frac\{[^{}]*\}\{1\}/, 'over 1']];
test('euler-logistic' + ': every context has depth in problems and in final answers', () => {
  const D = runtime('euler-logistic'), dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'euler-logistic' + '.json'), 'utf8'));
  for (const ctx of dat.contexts) {
    const probs = new Set(), finals = new Set();
    for (let s = 1; s <= 2000; s++) {
      const p = D.model.generate(D.M.rng(s), ctx, ctx.kind);
      probs.add(p.text + '|' + p.steps.map(x => x.label).join('|'));
      const typed = p.steps.filter(x => x.kind !== 'choice'), last = typed[typed.length - 1];
      finals.add(!last ? 'none' : last.cell ? (last.cell.expr ? last.cell.expr.answer : String(Math.round(last.cell.answer * 1e6) / 1e6)) : JSON.stringify(last.interval));
    }
    const f = DEPTH_FLOORS[ctx.id];
    assert.ok(f, ctx.id + ' has a floor');
    assert.ok(probs.size >= f[0], ctx.id + ': ' + probs.size + ' distinct problems, floor ' + f[0]);
    assert.ok(finals.size >= f[1], ctx.id + ': ' + finals.size + ' distinct final answers, floor ' + f[1]);
  }
});
test('euler-logistic' + ': no TeX slips, no repeated options, keys not given away by place or length', () => {
  const D = runtime('euler-logistic'), dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'euler-logistic' + '.json'), 'utf8')), st = {};
  for (const ctx of dat.contexts) for (let s = 1; s <= 600; s++) {
    const p = D.model.generate(D.M.rng(s), ctx, ctx.kind), strs = [p.text, ...(p.solution || [])];
    for (const x of p.steps) {
      strs.push(x.label, x.hint || '', ...(x.options || []), ...(x.why || []));
      if (x.cell) (x.cell.mistakes || []).forEach(m => strs.push(m.why || ''));
      if (x.kind === 'choice') {
        const P = x.options.map(strip), L = P.map(q => q.length), k = ctx.id + ':' + x.key, o = st[k] || (st[k] = { n: 0, long: 0, short: 0, pos: {} });
        assert.equal(new Set(P).size, P.length, `${ctx.id} seed ${s} step ${x.key}: two options read the same`);
        o.n++; o.pos[x.correct] = (o.pos[x.correct] || 0) + 1;
        const mx = Math.max(...L), mn = Math.min(...L);
        if (L[x.correct] === mx && L.filter(v => v === mx).length === 1) o.long++;
        if (L[x.correct] === mn && L.filter(v => v === mn).length === 1) o.short++;
      }
    }
    for (const t of strs) {
      assert.ok(!/NaN|undefined|Infinity|\bnull\b/.test(strip(t)), `${ctx.id} seed ${s}: a bad value in "${strip(t).slice(0, 80)}"`);
      for (const tt of texOf(t)) for (const [re, name] of SLIPS) assert.ok(!re.test(tt), `${ctx.id} seed ${s}: ${name} in ${tt}`);
    }
  }
  for (const [k, o] of Object.entries(st)) {
    assert.ok(o.long / o.n <= 0.4, `${k}: the key is the longest option ${Math.round(100 * o.long / o.n)}% of the time`);
    assert.ok(o.short / o.n <= 0.4, `${k}: the key is the shortest option ${Math.round(100 * o.short / o.n)}% of the time`);
    const places = Object.keys(o.pos).length; assert.ok(places >= 2, `${k}: the key is always in one place`);
    for (const c of Object.values(o.pos)) assert.ok(c / o.n <= 0.6, `${k}: one place holds the key ${Math.round(100 * c / o.n)}% of the time`);
  }
});
