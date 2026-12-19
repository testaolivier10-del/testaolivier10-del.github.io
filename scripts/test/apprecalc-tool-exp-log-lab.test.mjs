/* Exponential and log lab: its model (precalculus/assets/tools/math/exp-log-lab.js) and its
   validator (scripts/lib/apprecalc-tool-checks/exp-log-lab.mjs). OWNED BY THIS
   TOOL ONLY (builder T2). The shipped data passes (300 problems per context,
   every key recomputed from the problem's own text); the page entry is wired;
   hand values (the table, the overtaking point, the log rules, the semi-log
   fit); same seed same problem; the named slips (a rounded b, the slope read
   as b, a ratio for a difference); planted mistakes caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apprecalc-tool-checks/_shared.mjs';
import { check, exploreProblems } from '../lib/apprecalc-tool-checks/exp-log-lab.mjs';
import { loadMap, ROOT } from '../lib/apprecalc-build.mjs';

const { M, model } = runtime('exp-log-lab');
const data = () => JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'tools', 'exp-log-lab.json'), 'utf8'));

test('exp-log-lab: the page entry is wired and the shipped data passes its validator', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'precalculus', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'exp-log-lab');
  assert.ok(entry && entry.studio === true && entry.topic === data().topic);
  assert.ok(!model.stub);
  assert.deepEqual(check(data(), loadMap()), []);
});

test('exp-log-lab: the frame and the lists are checked', () => {
  const map = loadMap(), d = { ...data(), contexts: [] };
  assert.ok(check({ ...d, views: [{ id: 'nope', topic: 'semi-log-plots' }] }, map).some(e => /unknown view/.test(e)));
  assert.ok(check({ ...d, datasets: [{ id: 'nope', topic: 'semi-log-plots' }] }, map).some(e => /unknown data set/.test(e)));
  assert.ok(check({ ...d, contexts: [{ id: 'q', topic: 'semi-log-plots', kind: 'nope' }] }, map).some(e => /unknown kind/.test(e)));
});

test('exp-log-lab: hand values', () => {
  assert.deepEqual(exploreProblems(model), []);
  const rows = model.table(2, 3, 1.5, 4, 1);
  assert.equal(rows[3].L, 11); assert.equal(rows[3].E, 6.75); assert.equal(rows[2].dL, 3); assert.equal(rows[4].rE, 1.5);
  // 2·1.5^x passes 2 + 3x between x = 5 and x = 6
  const t = model.overtake(2, 3, 1.5); assert.ok(t > 5 && t < 6);
  assert.equal(model.overtake(2, 3, 0.9), null);
  const p = model.rule('product', 2, 2, 4); assert.ok(Math.abs(p.lhs - 3) < 1e-12 && Math.abs(p.rhs - 3) < 1e-12);
  assert.ok(Math.abs(model.rule('power', 3, 9, 2).lhs - 4) < 1e-12);
  // exact exponential data fit exactly
  const f = model.fit([[0, 5], [1, 10], [2, 20], [3, 40]]);
  assert.ok(Math.abs(f.b - 2) < 1e-12 && Math.abs(f.a - 5) < 1e-12 && Math.abs(f.r - 1) < 1e-12);
  // the linear data set is visibly less straight on a semi-log plot than the exponential ones
  assert.ok(Math.abs(model.fit(model.DATASETS.linear.pts).r) < Math.abs(model.fit(model.DATASETS.bacteria.pts).r));
});

test('exp-log-lab: same seed, same problem; the named slips', () => {
  for (const kind of model.KINDS) {
    const ctx = { id: kind, topic: 't', kind };
    assert.equal(JSON.stringify(model.generate(M.rng(11), ctx)), JSON.stringify(model.generate(M.rng(11), ctx)), kind);
  }
  let rounded = 0, lin = 0, exp = 0;
  for (let i = 1; i < 120; i++) {
    const m = model.generate(M.rng(i), { id: 'model', topic: 't', kind: 'model' }), pr = m.steps.find(s => s.key === 'pred');
    if (pr.cell.mistakes.some(x => /rounded \$b\$/.test(x.why))) rounded++;
    const s = model.generate(M.rng(i), { id: 'semilog', topic: 't', kind: 'semilog' }), b = s.steps.find(x => x.key === 'b');
    assert.match(M.diagnose(b.cell, s.values.m).why, /slope is \$\\log_\{10\} b\$/);
    const tb = model.generate(M.rng(i), { id: 'table', topic: 't', kind: 'table' });
    if (tb.values.lin) lin++; else { exp++; const k = tb.steps.find(x => x.key === 'k'); assert.match(M.diagnose(k.cell, tb.values.ys[1] - tb.values.ys[0]).why || '', /first difference/); }
    const ty = tb.steps.find(x => x.key === 'type'), vague = ty.options.findIndex(o => /because/.test(o));
    assert.match(ty.why[vague], /reason earns nothing/);
  }
  assert.ok(rounded > 60, 'the rounded-b slip is offered on most model problems');
  assert.ok(lin > 20 && exp > 20);
});

test('exp-log-lab: a planted wrong key is caught', () => {
  const real = model.generate, map = loadMap(), d = data();
  try {
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'semilog') { const s = p.steps.find(x => x.key === 'b'); s.cell.answer = Math.exp(p.values.m); s.cell.mistakes = []; } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'semilog') }, map).some(e => /semi-log model/.test(e)));
    model.generate = (r, c, t) => { const p = real(r, c, t); if (p.type === 'table') { const s = p.steps.find(x => x.key === 'next'); s.cell.answer += 1; s.cell.mistakes = []; } return p; };
    assert.ok(check({ ...d, contexts: d.contexts.filter(c => c.kind === 'table') }, map).some(e => /next value/.test(e)));
  } finally { model.generate = real; }
});

/* Tools v2 depth (docs/tools-v2-pcalc-exp-log-lab-brief.md): every kind is a generated pool, the two new kinds
   (forms, equations) included, and their keys solve their own equations. */
test('exp-log-lab: every kind has a deep pool; forms and equations are exact', () => {
  const { M: MM, model: ELm } = runtime('exp-log-lab');
  const MIN = { table: 1000, model: 1000, inverse: 300, rules: 500, semilog: 150, forms: 1000, equations: 1000 };
  for (const kind of ELm.KINDS) {
    const seen = new Set();
    for (let i = 1; i <= 6000; i++) seen.add(JSON.stringify(ELm.generate(MM.rng(i * 7919 + 11), { id: kind, kind, topic: 't' }, kind).values));
    assert.ok(seen.size >= (MIN[kind] || 100), `${kind}: ${seen.size} different problems, expected at least ${MIN[kind]}`);
  }
  const variants = new Set();
  for (let i = 1; i <= 600; i++) {
    const f = ELm.generate(MM.rng(i * 13), { id: 'forms', kind: 'forms', topic: 't' }, 'forms'), v = f.values, S = Object.fromEntries(f.steps.map(s => [s.key, s]));
    assert.ok(Math.abs(S.eval.cell.answer - Math.log(v.c ** v.q) / Math.log(v.c ** v.p)) < 1e-12);
    assert.ok(Math.abs(S.solve.cell.answer - v.b ** v.j2) < 1e-12);
    assert.ok(S.form.options[S.form.correct].includes('\\log_{' + v.b + '}'));
    const e = ELm.generate(MM.rng(i * 17), { id: 'equations', kind: 'equations', topic: 't' }, 'equations'), w = e.values, x = e.steps.find(s => s.key === 'x').cell.answer;
    variants.add(w.v);
    if (w.v === 'same') assert.ok(Math.abs((w.c ** w.e1) ** (x + w.u) - (w.c ** w.e2) ** (x + w.w)) < 1e-6 * Math.max(1, (w.c ** w.e1) ** (x + w.u)));
    else if (w.v === 'iso') assert.ok(Math.abs(w.a * w.b ** x + w.k - w.C) < 1e-9);
    else { assert.ok(x + w.h > 0); assert.ok(Math.abs(Math.log(x + w.h) / Math.log(w.b) + w.k - w.m) < 1e-9); }
  }
  assert.deepEqual([...variants].sort(), ['iso', 'log', 'same']);
});

/* Review fixes (docs/tools-v2-reviews/pcalc-lean1-review-2026-12-18.md, must fixes 1 to 4): what the page prints
   agrees as written, and no TeX shows outside $…$. */
test('exp-log-lab review: the semi-log cause line, 10^(shown exponent) rounds to the shown b and a', () => {
  for (const id of model.DATASET_ORDER.filter(k => k !== 'linear')) {
    const F = model.fit(model.DATASETS[id].pts), Z = model.semiShown(F);
    assert.equal(Z.m, F.m.toFixed(4), id + ' slope'); assert.equal(Z.c, F.c.toFixed(4), id + ' intercept');
    assert.equal(Math.pow(10, +Z.m).toFixed(3), Z.b, id + ': 10^' + Z.m + ' is not ' + Z.b);
    assert.equal(Math.pow(10, +Z.c).toFixed(3), Z.a, id + ': 10^' + Z.c + ' is not ' + Z.a);
  }
});

test('exp-log-lab review: the slide rule cause line adds up as written (every grid state)', () => {
  let n = 0;
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  for (let i = 10; i <= 100; i++) for (let j = 10; j <= 100; j++) {
    const u = i / 10, v = j / 10;
    if (u * v <= 10 + 1e-9) { const q = model.ruleLine('product', u, v); assert.ok(near(+q.parts[0] + +q.parts[1], +q.sum), `${q.parts.join(' + ')} = ${q.sum}`); n++; }
    if (v <= u) { const q = model.ruleLine('quotient', u, v); assert.ok(near(+q.parts[0] - +q.parts[1], +q.sum), `${q.parts.join(' - ')} = ${q.sum}`); n++; }
  }
  for (let i = 11; i <= 100; i++) { const u = i / 10, km = Math.max(1, Math.floor(1 / Math.log10(u) + 1e-9)); for (let k = 1; k <= km; k++) { const q = model.ruleLine('power', u, k); assert.ok(near(k * +q.parts[0], +q.sum), `${k} · ${q.parts[0]} = ${q.sum}`); n++; } }
  // each shown part is the log to three decimals, and the case the review saw
  assert.equal(JSON.stringify(model.ruleLine('product', 1.1, 1.1)), JSON.stringify({ parts: ['0.041', '0.041'], sum: '0.082', k: null }));
  assert.ok(n > 4000);
});

function strings(o, out = []) { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(v => strings(v, out)); return out; }
test('exp-log-lab review: no TeX outside $…$, a negative base in parentheses, the small wording fixes', () => {
  for (const kind of model.KINDS) for (let seed = 1; seed <= 600; seed++) {
    const p = model.generate(M.rng(seed * 7919 + 13), { id: kind, kind, topic: 't' }, kind);
    for (const s of strings({ text: p.text, steps: p.steps, solution: p.solution })) {
      const out = s.replace(/\$[^$]*\$/g, '');
      assert.ok(!/\\[a-z]|\^\{|_\{/.test(out), `${kind} seed ${seed}: TeX outside $…$ in "${s}"`);
      assert.ok(!/(^|[^(\d])-\d+\^/.test(s), `${kind} seed ${seed}: a negative base without parentheses in "${s}"`);
      assert.ok(!/\b\dth root|\+ 0 =|added 0\b|\$1\(x/.test(s), `${kind} seed ${seed}: "${s}"`);
    }
    if (kind === 'equations' && p.values.v === 'log' && p.values.h === 0) assert.equal(p.steps.length, 1);
  }
});
