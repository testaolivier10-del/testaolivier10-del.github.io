/* Integration methods: its model (calculus-bc/assets/tools/math/integration-methods.js), page script and validator
   (scripts/lib/apcalcbc-tool-checks/integration-methods.mjs). OWNED BY THIS TOOL ONLY (builder T3).
   The parts gallery against numeric integrals, the uv picture adding up,
   partial fractions recombining, improper limits, same seed same problem,
   planted slips caught, and the shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
process.env.APCALC_COURSE = 'bc';
const { loadMap, ROOT } = await import('../lib/apcalc-build.mjs');
const { runtime } = await import('../lib/apcalcbc-tool-checks/_shared.mjs');
const { check } = await import('../lib/apcalcbc-tool-checks/integration-methods.mjs');
const { M, model: I } = runtime('integration-methods');
const data = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'integration-methods.json'), 'utf8'));
const map = loadMap();

test('integration-methods: the model registers, the page script parses, and the validator checks the frame', () => {
  assert.ok(I && typeof I.generate === 'function' && !I.stub);
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'calculus-bc', 'assets', 'tools', 'integration-methods.js'), 'utf8')));
  const ok = { slug: 'integration-methods', kind: 'skill', topic: 'integration-by-parts', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', kind: 'parts', topic: 'integration-by-parts' }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...ok, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...ok, contexts: [{ id: 'c1', kind: 'euler', topic: 'integration-by-parts' }] }, map).some(e => /kind/.test(e)));
  const pages = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'pages.json'), 'utf8'));
  assert.equal(pages.tools.find(t => t.slug === 'integration-methods').topic, 'integration-by-parts');
});

test('integration-methods: each parts antiderivative matches a numeric integral, and the uv picture adds up', () => {
  for (const g of I.PARTS) {
    const b = g.b0, num = M.integral(g.f, g.a, b, 1e-11);
    assert.ok(Math.abs(g.F(b) - g.F(g.a) - num) < 1e-8, `${g.id}: ${num}`);
    const P = I.partsPicture(g, b);
    // ∫u dv + ∫v du = [uv]: the v du area by a numeric integral of v(x) u'(x)
    const vdu = M.integral(x => g.v(x) * M.deriv(g.u, x), g.a, b, 1e-10);
    assert.ok(Math.abs(P.vdu - vdu) < 1e-6, `${g.id}: v du ${P.vdu} vs ${vdu}`);
    assert.ok(Math.abs(P.udv + P.vdu - (P.uvb - P.uva)) < 1e-12);
  }
  // ∫_0^1 x e^x dx = 1, ∫_1^e ln x dx = 1
  assert.ok(Math.abs(I.parts('xex').F(1) - I.parts('xex').F(0) - 1) < 1e-12);
  assert.ok(Math.abs(I.parts('lnx').F(Math.E) - I.parts('lnx').F(1) - 1) < 1e-12);
});

test('integration-methods: partial fractions recombine, improper limits are right', () => {
  for (const g of I.PF) for (const x of [-4.3, -0.4, 0.7, 5.1]) {
    const whole = (g.c * x + g.d) / ((x - g.p) * (x - g.q)), split = g.A / (x - g.p) + g.B / (x - g.q);
    assert.ok(Math.abs(whole - split) < 1e-12, `${g.id} at ${x}`);
  }
  for (const g of I.IMPROPER) {
    const far = g.kind === 'inf' ? 1e9 : 1e-9, v = I.partial(g, far);
    if (Number.isFinite(g.limit)) assert.ok(Math.abs(v - g.limit) < 1e-3, `${g.id}: ${v}`);
    else assert.ok(v > 15, `${g.id} should diverge: ${v}`);
    const b = g.kind === 'inf' ? g.a + 2 : g.a / 3, sim = g.kind === 'inf' ? M.integral(g.f, g.a, b, 1e-11) : M.integral(g.f, b, g.a, 1e-11);
    assert.ok(Math.abs(I.partial(g, b) - sim) < 1e-8, `${g.id}: partial`);
  }
});

test('integration-methods: same seed, same problem; every kind generates', () => {
  for (const c of data.contexts) {
    const a = I.generate(M.rng(42), c, c.kind), b = I.generate(M.rng(42), c, c.kind);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.type, c.kind);
  }
});

test('integration-methods: planted slips are caught', () => {
  const ctx = k => [data.contexts.find(x => x.kind === k)];
  const p = I.generate(M.rng(9), ctx('partial')[0], 'partial'), fa = p.steps[0];
  assert.match(M.diagnose(fa.cell, p.fig.B).why || '', /That is B/);
  const pr = I.generate(M.rng(3), ctx('parts')[0], 'parts'), last = pr.steps.find(s => s.key === 'pr');
  const wrongSign = last.cell.expr.mistakes.find(m => /Sign/.test(m.why));
  assert.ok(wrongSign && !M.diagnoseExpr(last.cell, wrongSign.expr + ' + C').ok);
  assert.match(M.diagnoseExpr(last.cell, wrongSign.expr + ' + C').why || '', /Sign/);
  const orig = I.generate;
  try {
    I.generate = (r, c, t) => { const q = orig(r, c, t); if (q.type === 'partial') q.steps[0].cell.answer += 1; return q; };
    assert.ok(check({ ...data, contexts: ctx('partial') }, map).some(e => /A keyed/.test(e)));
    I.generate = (r, c, t) => { const q = orig(r, c, t); const s = q.steps.find(x => x.key === 'ic'); s.correct = (s.correct + 1) % 4; return q; };
    assert.ok(check({ ...data, contexts: ctx('improper') }, map).some(e => /keyed/.test(e)));
    I.generate = (r, c, t) => { const q = orig(r, c, t); const s = q.steps.find(x => x.key === 'cm'); s.correct = (s.correct + 1) % 4; return q; };
    assert.ok(check({ ...data, contexts: ctx('choose') }, map).some(e => /method keyed/.test(e)));
    I.generate = (r, c, t) => { const q = orig(r, c, t); const s = q.steps.find(x => x.key === 'tr'); s.cell.expr.answer += ' + x'; return q; };
    assert.ok(check({ ...data, contexts: ctx('tabular') }, map).some(e => /antiderivative is wrong|graded/.test(e)));
  } finally { I.generate = orig; }
});

test('integration-methods: the shipped data passes the validator (300 problems per kind)', () => {
  assert.deepEqual(check(data, map), []);
});

/* Depth (owner 2026-12-16 and the tools v2 build 2026-12-22): every kind of practice problem draws from a generated
   pool, with a floor on distinct problems (the text and every step's question) and on distinct final answers (the
   last typed answer) over 2,000 seeds. */
test('integration-methods: every kind has depth in problems and in final answers', () => {
  const D = runtime('integration-methods'), floors = { parts: [160, 150],tabular: [330, 330],partial: [680, 390],improper: [260, 150],choose: [155, 155] };
  const dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'integration-methods.json'), 'utf8'));
  for (const kind of D.model.KINDS) {
    const ctx = dat.contexts.find(c => c.kind === kind), probs = new Set(), finals = new Set();
    for (let s = 1; s <= 2000; s++) {
      const p = D.model.generate(D.M.rng(s), ctx, kind);
      probs.add(p.text + '|' + p.steps.map(x => x.label).join('|'));
      const typed = p.steps.filter(x => x.kind !== 'choice'), last = typed[typed.length - 1];
      finals.add(last.kind === 'expr' ? last.cell.expr.answer : String(Math.round(last.cell.answer * 1e6) / 1e6));
    }
    assert.ok(floors[kind], kind + ' has a floor');
    assert.ok(probs.size >= floors[kind][0], kind + ': ' + probs.size + ' distinct problems, floor ' + floors[kind][0]);
    assert.ok(finals.size >= floors[kind][1], kind + ': ' + finals.size + ' distinct final answers, floor ' + floors[kind][1]);
  }
});

test('integration-methods: a definite parts value is printed exactly and equals the integral', () => {
  let n = 0;
  for (let s = 1; s <= 1500; s++) {
    const p = I.generate(M.rng(s), data.contexts.find(c => c.kind === 'parts'), 'parts');
    if (p.fig.A == null) continue;
    n++;
    assert.ok(Math.abs(p.fig.exactV - M.integral(M.fn(p.fig.integrand, ['x']), p.fig.A, p.fig.B, 1e-11)) < 1e-7, 'seed ' + s + ': ' + p.fig.exact);
    assert.ok(!/=\s*\\approx|= ≈/.test(p.solution.join(' ')), 'seed ' + s + ': "= ≈" in the solution');
  }
  assert.ok(n > 300);
});

/* Review fixes (docs/tools-v2-reviews/calcbc1-review-2026-12-23.md): one test per must fix. */
const texOf = html => { const o = []; String(html || '').replace(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g, (m, t) => { o.push(t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')); }); return o; };

test('integration-methods, must fix 1: ∫ ln(kx) dx has no option that is the key with a notation slip', () => {
  const ctx = data.contexts.find(c => c.kind === 'parts');
  let n0 = 0;
  for (let s = 1; s <= 3000; s++) {
    const p = I.generate(M.rng(s), ctx, 'parts'), st = p.steps.find(x => x.key === 'pu'), opts = st.options.map(o => texOf(o).join(', '));
    const key = opts[st.correct];
    assert.ok(!/=\s*\\,/.test(key), 'seed ' + s + ': stray thin space in the key ' + key);
    if (!/^u = \\ln/.test(key) || !/dv = dx$/.test(key)) continue;   // the n = 0 case: ∫ ln(kx) dx
    n0++;
    assert.ok(!opts.some(o => /dv = 1$/.test(o)), 'seed ' + s + ': "dv = 1" offered beside ' + key);
    const norm = o => o.replace(/\\,?\s*dx$/, '').replace(/dv = 1$/, 'dv = ');
    assert.equal(new Set(opts.map(norm)).size, 4, 'seed ' + s + ': two options differ only in notation: ' + opts.join(' | '));
  }
  assert.ok(n0 > 50, n0 + ' problems with n = 0');
});

/* The Explore b axis (IM.bAt and IM.areaAt drive the page): every stop the knob can reach, by drag or by key. */
function stops(g) {
  const out = new Map(), m = I.sMax(g);
  for (let i = 0; i <= 4000; i++) { const b = I.bAt(g, Math.min(m, m * i / 4000)); out.set(b, I.areaAt(g, b)); }
  return out;
}

test('integration-methods, must fix 2: the e^(−x) area never prints as its limit, and the axis ends at b = 12', () => {
  const g = I.improper('ex');
  assert.equal(I.bAt(g, I.sMax(g)), 12);
  for (const [b, A] of stops(g)) {
    assert.ok(A.ap < 1 && A.ap.toFixed(A.d) !== '1.' + '0'.repeat(A.d), `b = ${b}: prints ${A.ap.toFixed(A.d)}`);
    assert.ok(Math.abs(A.ap - A.area) <= 0.5 * 10 ** -A.d + 1e-12, `b = ${b}: rounding`);
  }
  for (const g2 of I.IMPROPER.filter(x => x.limit < Infinity)) for (const [b, A] of stops(g2)) assert.ok(Math.abs(A.ap - g2.limit) > 1e-12, `${g2.id} b = ${b}: prints the limit`);
});

test('integration-methods, must fix 3: every printed b gives the printed area', () => {
  for (const g of I.IMPROPER) for (const [b, A] of stops(g)) {
    const shown = +I.bText(b).replace(/,/g, '');
    assert.equal(shown, b, `${g.id}: b = ${b} prints as ${I.bText(b)}`);
    const again = I.areaAt(g, shown);
    assert.equal(again.ap.toFixed(again.d), A.ap.toFixed(A.d), `${g.id}: b = ${I.bText(b)}`);
  }
  // the review's cases: 1/x² down to 0 at b = 0.0091 is 1/0.0091 − 1 = 108.89
  const z = I.improper('z1'), b = [...stops(z).keys()].find(x => Math.abs(x - 0.0091) < 1e-12);
  assert.ok(b && I.areaAt(z, b).ap.toFixed(2) === '108.89');
});

test('integration-methods, must fix 4: every TeX string prints cleanly (thousands of seeds), and F(b) is the key', () => {
  const BAD = [[/[-+]\s+-(?!\s*\\infty)|-\s+\+/, 'double sign'], [/(^|[^\d.\w}])1\s*\\(ln|sin|cos|pi|sqrt)\b/, '1 coefficient'], [/(^|[^\d.\w}])1\s*[a-z]\^/, '1 coefficient'], [/(^|[^\d.\w}^{])1x(?![\d^])/, '1 coefficient on x'],
    [/\^\{-?1\s*[a-z]\}/, 'power 1 in an exponent'], [/[a-z]\^\{1\}/, '^{1}'], [/(=|\{|^)\s*\\,/, 'stray thin space'], [/\\,\s*(\}|$)/, 'trailing thin space'],
    [/\\left\(\s*-?\d+\s*\\right\)/, 'a number in parentheses'], [/(^|[\s=])\(-?\d+(\/\d+)?\)/, 'a number in parentheses'], [/\*/, 'a star'],
    [/[-+]\s*0(?![.\d])/, 'a zero term'], [/\b0[a-z\\]/, 'a 0 coefficient'], [/=\s*\\approx/, '= ≈']];
  const fromTex = t => { let s = t.replace(/\\sqrt\[(\d)\]\{b\}/g, '(b^(1/$1))').replace(/\\sqrt\{b\}/g, 'sqrt(b)').replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\\ln b/g, 'ln(b)').replace(/\\ln (\d+)/g, 'ln($1)');
    for (let g = 0; g < 20 && /\\frac\{([^{}]*)\}\{([^{}]*)\}/.test(s); g++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/, '(($1)/($2))'); return s; };
  for (const c of data.contexts) for (let s = 1; s <= 2500; s++) {
    const p = I.generate(M.rng(s), c, c.kind), all = [p.text, ...p.solution];
    for (const st of p.steps) all.push(st.label, st.hint, ...(st.options || []), ...(st.why || []));
    for (const h of all) for (const t of texOf(h)) for (const [re, name] of BAD) assert.ok(!re.test(t), `${c.kind} seed ${s}: ${name} in ${t}`);
    if (c.kind === 'improper') {
      const t = texOf(p.solution[1]).pop(), F = M.fn(fromTex(t), ['b']), K = M.fn(p.fig.Fb, ['b']);
      for (const b of p.fig.inf ? [p.fig.a + 1.5, p.fig.a + 7.25] : [0.3 * p.fig.a, 0.71 * p.fig.a]) assert.ok(Math.abs(F(b) - K(b)) < 1e-9 * (1 + Math.abs(K(b))), `seed ${s}: ${t} is not ${p.fig.Fb}`);
    }
  }
});

test('integration-methods: "which method" for ∫ ln x dx does not call it a product', () => {
  const ctx = data.contexts.find(c => c.kind === 'choose');
  let n = 0;
  for (let s = 1; s <= 3000; s++) { const p = I.generate(M.rng(s), ctx, 'choose'); if (!/\\int \\ln x\\,dx/.test(texOf(p.text).join(' '))) continue; n++; assert.ok(!/product/i.test(p.solution[0]), 'seed ' + s); }
  assert.ok(n > 10, n + ' problems');
});
