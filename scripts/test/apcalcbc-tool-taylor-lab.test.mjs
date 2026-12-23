/* Taylor lab: its model (calculus-bc/assets/tools/math/taylor-lab.js), page script and validator
   (scripts/lib/apcalcbc-tool-checks/taylor-lab.mjs). OWNED BY THIS TOOL ONLY (builder T1).
   Every gallery derivative against a numeric derivative, P_n agreeing with f at the center to
   order n, the Lagrange bound never below the true error (and the band containing f), the
   alternating bound where it applies, same seed same problem, planted slips caught, and the
   shipped data passing its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
process.env.APCALC_COURSE = 'bc';
const { loadMap, ROOT } = await import('../lib/apcalc-build.mjs');
const { runtime } = await import('../lib/apcalcbc-tool-checks/_shared.mjs');
const { check } = await import('../lib/apcalcbc-tool-checks/taylor-lab.mjs');

const { M, model: TL } = runtime('taylor-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'taylor-lab.json'), 'utf8'));

test('taylor-lab: the model registers, the page script parses, and the validator checks the frame', () => {
  assert.ok(TL && typeof TL.generate === 'function' && !TL.stub);
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'calculus-bc', 'assets', 'tools', 'taylor-lab.js'), 'utf8')));
  const map = loadMap();
  const ok = { slug: 'taylor-lab', kind: 'simulator', topic: 'taylor-polynomials', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', kind: 'coef', topic: 'taylor-polynomials' }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, topic: 'nope' }, map).some(e => /topic/.test(e)));
  assert.ok(check({ ...ok, slug: 'other' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...ok, contexts: [{ id: 'c1', kind: 'euler', topic: 'taylor-polynomials' }] }, map).some(e => /kind/.test(e)));
  const pages = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'pages.json'), 'utf8'));
  assert.equal(pages.tools.find(t => t.slug === 'taylor-lab').topic, 'taylor-polynomials');
});

test('taylor-lab: every derivative formula matches a numeric derivative of the one before', () => {
  for (const F of TL.FUNCS) {
    for (const t of [F.centers[0], (F.centers[0] + F.centers[1]) / 2 + 0.13, F.centers[1]]) {
      assert.ok(Math.abs(F.d(0, t) - F.f(t)) < 1e-12, `${F.id}: d(0) is f`);
      for (let k = 0; k < 7; k++) {
        const h = 1e-5, num = (F.d(k, t + h) - F.d(k, t - h)) / (2 * h), want = F.d(k + 1, t);
        assert.ok(Math.abs(num - want) < 1e-5 * Math.max(1, Math.abs(want)), `${F.id}: d(${k + 1}) at ${t}: ${want} vs ${num}`);
      }
    }
  }
});

test('taylor-lab: P_n matches f at the center to order n, and the Maclaurin polynomials are the known ones', () => {
  for (const F of TL.FUNCS) for (const c of [0, F.centers[1] / 2]) for (const n of [1, 3, 6]) {
    assert.ok(Math.abs(TL.poly(F, c, n, c) - F.f(c)) < 1e-12);
    const r = h => Math.abs(F.f(c + h) - TL.poly(F, c, n, c + h)) / Math.abs(h) ** (n + 1);
    assert.ok(r(0.02) < 2 * r(0.04) + 1e-3, `${F.id} about ${c}, n = ${n}: not of order ${n + 1}`);
  }
  const e = TL.funcById('exp'), s = TL.funcById('sin');
  assert.deepEqual(Array.from(TL.coef(e, 0, 4), a => +a.toFixed(12)), [1, 1, 0.5, +(1 / 6).toFixed(12), +(1 / 24).toFixed(12)]);
  assert.equal(TL.polyTex(s, 0, 5), 'x - \\frac{x^{3}}{6} + \\frac{x^{5}}{120}');
  assert.ok(!/cdots/.test(TL.polyTex(e, 0, 6)), 'a polynomial is written without + ...');
});

test('taylor-lab: the Lagrange bound is never below the true error, and the alternating bound holds where it applies', () => {
  for (const F of TL.FUNCS) for (const c of [0, F.centers[0] / 2]) for (const n of [0, 1, 2, 4, 7]) {
    for (let i = 0; i <= 40; i++) {
      const x = F.view.x[0] + (F.view.x[1] - F.view.x[0]) * i / 40;
      if (!(x > F.lo && x < F.hi) || !isFinite(F.f(x))) continue;
      const err = Math.abs(F.f(x) - TL.poly(F, c, n, x)), L = TL.lagrange(F, c, n, x);
      assert.ok(err <= L.bound * (1 + 1e-9) + 1e-12, `${F.id} about ${c}, n = ${n}, x = ${x}: error ${err} > Lagrange ${L.bound}`);
      const A = TL.altBound(F, c, n, x);
      if (A) assert.ok(err <= A.bound * (1 + 1e-9) + 1e-12, `${F.id}, n = ${n}, x = ${x}: error ${err} > alternating ${A.bound}`);
    }
  }
  // sin: P_3 at 0.5, the bound is the x^5 term (the x^4 term is 0)
  const A = TL.altBound(TL.funcById('sin'), 0, 3, 0.5);
  assert.equal(A.k, 5); assert.ok(Math.abs(A.bound - 0.5 ** 5 / 120) < 1e-15);
  assert.equal(TL.altBound(TL.funcById('exp'), 0, 3, 0.5), null, 'e^x at a positive x does not alternate');
  // M for sin, n = 2, on [0, 2]: |f'''| = |cos| reaches 1 at 0
  assert.equal(TL.maxAbsDeriv(TL.funcById('sin'), 3, 0.2, 2), Math.max(Math.abs(Math.cos(0.2)), Math.abs(Math.cos(2))));
  assert.equal(TL.maxAbsDeriv(TL.funcById('sin'), 4, 0.2, 2), 1);
});

test('taylor-lab: same seed, same problem; every context generates its kind', () => {
  for (const c of data.contexts) {
    const a = TL.generate(M.rng(4242), c), b = TL.generate(M.rng(4242), c);
    assert.equal(JSON.stringify(a), JSON.stringify(b), c.id);
    assert.equal(a.type, c.kind);
  }
});

test('taylor-lab: the validator catches planted mistakes', () => {
  const map = loadMap(), gen = TL.generate;
  const one = id => ({ ...data, contexts: data.contexts.filter(c => c.id === id) });
  const plant = (id, f, re) => {
    TL.generate = (r, c, t) => f(gen(r, c, t));
    try { const errs = check(one(id), map); assert.ok(errs.some(e => re.test(e)), `${id}: ${errs.slice(0, 3).join(' | ') || 'no error'}`); }
    finally { TL.generate = gen; }
  };
  const step = (p, k) => p.steps.find(s => s.key === k);
  plant('table', p => { const s = step(p, 'c3') || step(p, 'd3'); s.cell.answer *= 6; return p; }, /step (c3|d3) keyed/);
  plant('table', p => { const s = step(p, 'P3'); if (s) s.cell.expr.answer = s.cell.expr.answer + ' + (x)^3'; else step(p, 'd2').cell.answer += 1; return p; }, /P3 key|step d2/);
  plant('known', p => { step(p, 'Pn').cell.expr.answer += ' + x^2'; return p; }, /order|coefficient|keyed/);
  plant('known', p => { step(p, 'dm').cell.answer /= 2; return p; }, /step dm keyed/);
  plant('built', p => { const s = step(p, 'how'); s.correct = (s.correct + 1) % s.options.length; return p; }, /"how" option/);
  plant('lagrange', p => { step(p, 'B').cell.answer *= 3; return p; }, /step B keyed/);
  plant('lagrange', p => { const s = step(p, 'tol'); s.correct = (s.correct + 1) % s.options.length; return p; }, /tolerance keyed/);
  plant('altseries', p => { step(p, 'N').cell.answer += 1; return p; }, /step N keyed/);
  plant('alttaylor', p => { step(p, 'B').cell.answer *= 5; return p; }, /step B keyed/);
});

test('taylor-lab: the shipped data passes its validator', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

/* Depth, clean text and fair choices (tools v2 lean round 2, 2026-12-23): every context draws from a generated pool with
   a floor on distinct problems (the text and every step's question) and on distinct final answers (the last typed
   answer) over 2,000 seeds; no string a student reads carries a TeX slip ("- -", "+ -", a 1 coefficient, a power 1,
   "= ≈", a bare value like NaN); no choice step offers two options that read the same, and the keyed option is not
   given away by its place or by being the longest or the shortest more than half the time. Review fixes (2026-12-23):
   the fair-choice counts are pooled per context (ctx.id), not per kind, by visible length (entities decoded), and the
   key may be the only longest or the only shortest option at most 40% of the time. */
const DEPTH_FLOORS = { table: [1900, 900], known: [250, 120], built: [150, 68], lagrange: [520, 155], altseries: [360, 20], alttaylor: [125, 68] };
const strip = s => String(s).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const texOf = s => { const o = []; String(s).replace(/<annotation[^>]*>([\s\S]*?)<\/annotation>/g, (m, t) => { o.push(t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); }); return o; };
const SLIPS = [[/[-−]\s*[-−]/, 'double minus'], [/\+\s*[-−]/, '+ -'], [/(^|[^\d.\w}])1\s*(?:[a-z](?![a-z])|\\ln|\\sin|\\cos|\\sqrt|\\arctan|\\left\()/, '1 coefficient'], [/e\^\{1\}|\^\{1\}(?![\d])|\^1(?![\d.\/])/, 'power 1'], [/=\s*≈|= \\approx/, '= ≈'], [/\\frac\{[^{}]*\}\{1\}/, 'over 1']];
test('taylor-lab' + ': every context has depth in problems and in final answers', () => {
  const D = runtime('taylor-lab'), dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'taylor-lab' + '.json'), 'utf8'));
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
test('taylor-lab' + ': no TeX slips, no repeated options, keys not given away by place or length', () => {
  const D = runtime('taylor-lab'), dat = JSON.parse(readFileSync(join(ROOT, 'calculus-bc', 'data', 'tools', 'taylor-lab' + '.json'), 'utf8')), st = {};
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

/* Review fixes (2026-12-23), one test per must fix. */
const { createServer } = await import('node:http');
const { existsSync, statSync } = await import('node:fs');
const { normalize, extname } = await import('node:path');
let chromium = null;
try { ({ chromium } = await import('playwright')); } catch (e) { chromium = null; }
const EXE = process.env.CHROME || process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(existsSync);
test('taylor-lab must fix 1: every Test yourself item draws its figure without a page error, for every function (arctan included)', { skip: !chromium || !EXE ? 'playwright or Chromium not installed' : false }, async () => {
  const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const server = createServer((req, res) => {
    const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
    if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: EXE });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1000, height: 900 }, serviceWorkers: 'block' })).newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const prem = readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;');
    await page.route('**/assets/premium.js', r => r.fulfill({ body: prem, contentType: 'application/javascript' }));
    await page.addInitScript(() => { window.LevlToolTest = true; });
    await page.goto('http://127.0.0.1:' + server.address().port + '/calculus-bc/tools/taylor-lab.html', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window.ApCalcBCTaylorFigure === 'function', null, { timeout: 15000 });
    const out = await page.evaluate((contexts) => {
      const M = window.ApCalcMath, TL = M.taylorLab, fig = window.ApCalcBCTaylorFigure, seen = {}, thrown = [];
      const host = document.createElement('div'); host.style.width = '480px'; document.body.appendChild(host);
      for (const ctx of contexts) for (let s = 1; s <= 400; s++) {
        const p = TL.generate(M.rng(s), ctx, ctx.kind), f = p.fig.f || p.fig.kind;
        seen[ctx.id + ':' + p.fig.kind + ':' + f] = (seen[ctx.id + ':' + p.fig.kind + ':' + f] || 0) + 1;
        const el = document.createElement('div'); host.appendChild(el);
        try { const h = fig(el, p); if (h) p.steps.forEach(st => h.after(st)); } catch (e) { thrown.push(ctx.id + ' seed ' + s + ' (' + f + '): ' + e.message); }
        el.remove();
      }
      return { seen, thrown };
    }, data.contexts);
    await page.waitForTimeout(300);
    assert.deepEqual(out.thrown.slice(0, 5), [], 'a figure threw');
    assert.deepEqual(errs.slice(0, 5), [], 'page errors');
    for (const f of ['sin', 'cos', 'expneg', 'atan', 'ln', 'exp']) assert.ok(out.seen['alttaylor:talt:' + f], 'alttaylor drew ' + f);
    for (const f of ['exp', 'ln', 'sin', 'cos']) assert.ok(out.seen['lagrange:lag:' + f], 'lagrange drew ' + f);
  } finally { await browser.close(); server.close(); }
});

test('taylor-lab must fix 2: no Lagrange problem on sin with odd n or cos with even n (P_n = P_(n+1)); the validator catches one', () => {
  const ctx = data.contexts.find(c => c.id === 'lagrange');
  let trig = 0;
  for (let s = 1; s <= 3000; s++) {
    const p = TL.generate(M.rng(s), ctx, ctx.kind), C = p.chk;
    if (C.f === 'sin' || C.f === 'cos') {
      trig++;
      assert.equal(C.n % 2, C.f === 'sin' ? 0 : 1, `seed ${s}: ${C.f} with n = ${C.n}`);
      // the next Taylor term is nonzero, so the Lagrange bound is the sharp one, and "not guaranteed" is honest
      const F = TL.funcById(C.f);
      assert.ok(Math.abs(F.d(C.n + 1, 0)) > 0.5, `seed ${s}: f^(${C.n + 1})(0) = 0`);
    }
  }
  assert.ok(trig > 300, 'trig problems drawn');
  // seed 1 of the review (cos x, P_2(0.5)) cannot come back: plant it and the validator says so
  const map = loadMap(), gen = TL.generate;
  TL.generate = (r, c, t) => { const p = gen(r, c, t); if (p.chk.f === 'sin' || p.chk.f === 'cos') p.chk.n += 1; return p; };
  try { const errs = check({ ...data, contexts: [ctx] }, map); assert.ok(errs.some(e => /sharper bound/.test(e)), errs.slice(0, 3).join(' | ')); }
  finally { TL.generate = gen; }
});

test('taylor-lab must fix 3: a coefficient cell never accepts 0 for a nonzero coefficient, and accepts the key as rounded', () => {
  let small = 0;
  for (const id of ['known', 'built']) {
    const ctx = data.contexts.find(c => c.id === id);
    for (let s = 1; s <= 2000; s++) {
      const p = TL.generate(M.rng(s), ctx, ctx.kind);
      for (const k of ['co', 'dm']) {
        const st = p.steps.find(x => x.key === k), a = st.cell.answer;
        if (a !== 0) { assert.equal(M.diagnose(st.cell, 0).ok, false, `${id} seed ${s} ${k}: 0 accepted for ${a}`); if (Math.abs(a) < 0.0011) small++; }
        assert.ok(M.diagnose(st.cell, +a.toFixed(st.d)).ok, `${id} seed ${s} ${k}: the key ${a} rounded to ${st.d} places is graded wrong`);
      }
    }
  }
  assert.ok(small > 20, 'small coefficients are drawn');
  // the review's seed 9 (known): sin(x/2), coefficient of x^5 = 1/3840
  const p9 = TL.generate(M.rng(9), data.contexts.find(c => c.id === 'known'), 'maclaurin'), co = p9.steps.find(x => x.key === 'co').cell;
  if (Math.abs(co.answer - 1 / 3840) < 1e-12) { assert.equal(M.diagnose(co, 0).ok, false); assert.equal(M.diagnose(co, 0.001).ok, false); assert.ok(M.diagnose(co, 1 / 3840).ok); }
});

test('taylor-lab review fixes: the at-a-point bound key moves (Lagrange for e^x at a positive x), the series "why" key moves', () => {
  const at = data.contexts.find(c => c.id === 'alttaylor'), se = data.contexts.find(c => c.id === 'altseries'), keys = new Set(), why = new Set();
  for (let s = 1; s <= 600; s++) {
    const p = TL.generate(M.rng(s), at, 'altbound'), st = p.steps.find(x => x.key === 'which');
    keys.add(p.codes.which[st.correct]);
    assert.ok(!/\\approx\s*[\d.]+\$?\s*\.?<\/p>/.test(p.text) || /approximates/.test(strip(p.text)), 'P_n(x) = value approximates f(x)');
    const q = TL.generate(M.rng(s), se, 'altbound'), w = q.steps.find(x => x.key === 'why'); why.add(q.codes.why[w.correct]);
  }
  assert.deepEqual([...keys].sort(), ['alt', 'lag']);
  assert.deepEqual([...why].sort(), ['ok-above', 'ok-below']);
});
