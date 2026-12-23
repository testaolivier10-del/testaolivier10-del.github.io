/* AP® Biology tools v2, lean group 4 (Cell cycle checkpoints; Signal transduction and amplification), 2026-12-23:
   the validators pass, the depth floors hold (distinct problems and distinct answers per kind), every old record id
   and deep link is kept, a planted wrong key is caught, and the Explore models agree with ApBioMath. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apbio-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apbio-build.mjs';
import * as CC from '../lib/apbio-tool-checks/cell-cycle-checkpoints.mjs';
import * as SG from '../lib/apbio-tool-checks/signal-transduction-amplification.mjs';

const { M, P } = runtime();
const data = slug => JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'tools', `${slug}.json`), 'utf8'));
const src = f => readFileSync(join(ROOT, 'bio', 'assets', 'tools', f), 'utf8');

test('cell cycle: the validator passes and every ask of Predict the cells clears its floors', () => {
  const d = data('cell-cycle-checkpoints');
  assert.deepEqual(CC.check(d, null), []);
  const r = CC.checkPractice(d, 300, null);
  assert.deepEqual(r.errs, []);
  for (const k in CC.FLOORS.problems) {
    assert.ok(r.count[k] >= CC.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= CC.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
});

test('cell cycle: a planted wrong key is caught (arrest, gene, dna)', () => {
  const d = data('cell-cycle-checkpoints'), real = P.solve.cc;
  P.solve.cc = x => { const s = real(x); if (x.ask === 'arrest') s.parts[0].correct = (s.parts[0].correct + 1) % s.parts[0].options.length; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /keyed/.test(e))); } finally { P.solve.cc = real; }
  P.solve.cc = x => { const s = real(x); if (x.ask === 'gene') s.parts[1].correct = (s.parts[1].correct + 1) % 3; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /gene keys/.test(e))); } finally { P.solve.cc = real; }
  P.solve.cc = x => { const s = real(x); if (x.ask === 'dna') s.parts[0].answer *= 2; return s; };
  try { assert.ok(CC.checkPractice(d, 60, null).errs.some(e => /DNA or chromosome key/.test(e))); } finally { P.solve.cc = real; }
});

test('cell cycle: Find the broken checkpoint keeps its record ids and #find; the questions keep theirs', () => {
  const js = src('cell-cycle-checkpoints.js'), d = data('cell-cycle-checkpoints');
  assert.ok(js.includes("id: SLUG + ':find-' + f.cs.id + ':a'"), 'cell-cycle-checkpoints:find-<case>:a');
  for (const c of ['p53', 'growth', 'spindle', 'normal']) assert.ok(js.includes(`id: '${c}'`), c);
  assert.ok(js.includes("value: 'find'"), '#find opens the part');
  assert.deepEqual(d.questions.map(q => q.id), [1, 2, 3, 4, 5].map(i => `cell-cycle-checkpoints:dish:${i}`));
});

test('cell cycle: the dish draws the model one cell per 100, the kinds add up, and a held cell is damaged', () => {
  const d = data('cell-cycle-checkpoints'), C = M.cellCycle;
  for (const c of [{ gf: 1, damage: 0.02, p53: true }, { gf: 1, damage: 0.02, p53: false }, { gf: 0, damage: 0, p53: true }, { gf: 1, damage: 0.01, p53: true, spindle: true }]) {
    const sim = C.simulate(d.model, c);
    for (const t of [0, 24, 48, 72]) {
      const n = C.at(sim, t);
      assert.ok(n.held1 <= n.dam.G1 + 1e-9 && n.held2 <= n.dam.G2 + 1e-9, 'held cells are damaged cells');
      assert.ok(Math.abs(n.G0 + n.G1 + n.S + n.G2 + n.M - n.N) < 1e-6);
    }
  }
});

test('signal: the validator passes and every ask of Follow the signal clears its floors', () => {
  const d = data('signal-transduction-amplification');
  assert.deepEqual(SG.check(d, null), []);
  const r = SG.checkPractice(d, 300, null);
  assert.deepEqual(r.errs, []);
  for (const k in SG.FLOORS.problems) {
    assert.ok(r.count[k] >= SG.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= SG.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
});

test('signal: a planted wrong key is caught (amp, drug, off)', () => {
  const d = data('signal-transduction-amplification'), real = P.solve.sig;
  P.solve.sig = x => { const s = real(x); if (x.ask === 'amp') s.parts[1].answer += 1; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /amp keys/.test(e))); } finally { P.solve.sig = real; }
  P.solve.sig = x => { const s = real(x); if (x.ask === 'drug') s.parts[0].correct = (s.parts[0].correct + 1) % 3; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /keyed/.test(e))); } finally { P.solve.sig = real; }
  P.solve.sig = x => { const s = real(x); if (x.ask === 'off') s.parts[1].correct = (s.parts[1].correct + 1) % 4; return s; };
  try { assert.ok(SG.checkPractice(d, 40, null).errs.some(e => /off switch/.test(e))); } finally { P.solve.sig = real; }
});

test('signal: the questions keep their ids; drawn scales divide the model counts the picture shows', () => {
  const d = data('signal-transduction-amplification'), js = src('signal-transduction-amplification.js');
  assert.deepEqual(d.questions.map(q => q.id), [1, 2, 3, 4, 5].map(i => `signal-transduction-amplification:liver:${i}`));
  // every row's total, over its scale, is a whole number of drawn molecules
  const scales = { R: [100, 'Rtot'], AC: [500, 'ACtot'], G: [2000, 'Gtot'], PKA: [1000, 'PKAtot'], PhK: [10000, 'Ktot'], GP: [100000, 'Ptot'] };
  for (const k in scales) { const [s, tot] = scales[k]; assert.ok(Number.isInteger(d.model[tot] / s), k); assert.ok(js.includes(`{ id: '${k}', scale: ${s}, total: '${tot}' }`), `${k} scale in the page`); }
  // every setting's cAMP fits its row at 100,000 or (raised for that run) 1,000,000 a drawn molecule, glucose at 200,000
  for (const L of [1, 10, 200]) for (const g of ['normal', 'on']) for (const pde of [false, true]) {
    const s = M.signal.simulate(d.model, { L, tOff: 1e9, gprotein: g, pde }), mc = Math.max(...s.cAMP), mr = Math.max(...s.rate);
    assert.ok((mc / 1e5 <= 36 ? mc / 1e5 : mc / 1e6) <= 36.5 && mr / 2e5 <= 26.5, `L ${L}, ${g}, pde ${pde}`);
  }
  assert.ok(js.includes('function campScale(sim)'), 'cAMP scale raised for a run that would not fit');
});

test('both pages opt in to kit2 and load the practice problems; the shared adapter and its no-repeat block are untouched', () => {
  const pages = JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'pages.json'), 'utf8'));
  for (const s of ['cell-cycle-checkpoints', 'signal-transduction-amplification']) {
    const t = pages.tools.find(x => x.slug === s); assert.ok(t && t.kit2, s + ' kit2');
    const html = readFileSync(join(ROOT, 'bio', 'tools', `${s}.html`), 'utf8');
    assert.ok(html.includes('tools/bio-skill-problems.js') && html.includes('tool-kit2.js') && html.includes(`assets/tools/${s}.css`), s + ' page');
  }
  const bt = src('bio-tools.js');
  assert.ok(/function unseenSeed/.test(bt) || /no-repeat/i.test(bt), 'the no-repeat block is still in bio-tools.js');
});

/* Review fixes (2026-12-23, docs/tools-v2-reviews/bio4-review-2026-12-23.md): one test per content must fix (1 to 5).
   Must fix 6 (layout) is checked by the signal sweep's agree probe; the figures are also checked there in a browser. */
const draws = (slug, kind, ask, n, pick) => {
  const d = data(slug), out = [], ctxs = d.practice.contexts.filter(c => !ask || c.ask === ask);
  for (const c of ctxs) for (let s = 1; s <= n; s++) out.push(P.generate[kind](M.rng(s * 104729 + 17), { model: d.model, ...c, ...(pick || {}) }));
  return out;
};

test('must fix 1: the Predict the cells figure names the phases without Explore\u2019s hours', () => {
  const js = src('cell-cycle-checkpoints.js');
  // the figure calls phaseLabels bare; run phaseLabels itself (with the constants it reads) both ways
  const body = js.slice(js.indexOf('function ccStage('), js.indexOf('// test hooks'));
  assert.ok(/phaseLabels\(g, fs, true\)/.test(body) && !/phaseLabels\(g, fs\)/.test(body), 'ccStage draws bare phase labels');
  const grab = re => { const m = js.match(re); assert.ok(m, String(re)); return m[0]; };
  const code = [grab(/var RAD = [^;]+;/), grab(/var SEC = [^;]+;/), grab(/var HRS = [^;]+;/), grab(/function n1\(v\)\{[^}]+\}/), grab(/function pt\(g, a, r\)\{[^}]+\}/),
    js.slice(js.indexOf('function phaseLabels('), js.indexOf('/* ----', js.indexOf('function phaseLabels(')))].join('\n') + '\nreturn phaseLabels;';
  const phaseLabels = new Function(code)(), g = { cx: 150, cy: 150, R: 100, phone: false };
  assert.match(phaseLabels(g, 12), /cc2-hrs/, 'Explore keeps its hours');
  const bare = phaseLabels(g, 12, true);
  assert.doesNotMatch(bare, /cc2-hrs|\d\s*h<|½/, 'no hours on the practice figure');
  for (const ph of ['G1', 'S', 'G2', 'M']) assert.match(bare, new RegExp('>' + ph + '<'));
  // and the time problems' keys come from their own data, which the figure no longer contradicts
  for (const x of draws('cell-cycle-checkpoints', 'cc', 'time', 40)) assert.ok(x.T >= 12 && x.T <= 48 && /hours/.test(x.text), 'the cycle length is in the problem');
});

test('must fix 2: the off figure draws the curve its key is read from, with the asked time marked', () => {
  const d = data('signal-transduction-amplification'), js = src('signal-transduction-amplification.js'), xs = draws('signal-transduction-amplification', 'sig', 'off', 120);
  assert.ok(xs.length >= 120);
  const seen = new Set();
  for (const x of xs) {
    const cv = P.sigLeftCurve(d.model, x.L, x.agent), f = cv[x.dt], key = P.solve.sig(x).parts[0];
    assert.equal(cv.length, 181);
    assert.ok(cv.every(v => v >= 0 && v <= 1), 'the curve is a share of the rise, capped at 100%');
    const cls = P.sigFallClass(f);
    assert.notEqual(cls, null, `${x.L} nM, ${x.agent}, ${x.dt} s sits near a border on the curve`);
    assert.equal(key.correct, cls, 'the key is the class the curve gives at the asked time');
    assert.match(key.label, new RegExp('^Read the curve: glucose release ' + x.dt + ' s after washout'));
    assert.ok(!/(10[1-9]|1[1-9]\d)% of the rise/.test(P.solve.sig(x).steps.join(' ')), 'no more than 100% left');
    seen.add(cls);
  }
  assert.equal(seen.size, 3, 'all three answers occur');
  assert.ok(/function offFigure\(/.test(js) && /PB\.sigLeftCurve\(/.test(js) && /data-dt=/.test(js), 'the page draws ApBioProblems.sigLeftCurve and marks dt');
  assert.ok(d.explore.pracCurve && d.explore.pracCurve.yTicks.join() === '0%,5%,10%,50%,100%', 'the curve figure has its words');
});

test('must fix 3: cholera toxin cells are treated an hour beforehand (drug and off asks)', () => {
  const xs = draws('signal-transduction-amplification', 'sig', 'drug', 150).concat(draws('signal-transduction-amplification', 'sig', 'off', 150));
  const ch = xs.filter(x => /cholera toxin/.test(x.text));
  assert.ok(ch.length > 10, 'cholera toxin cases are drawn');
  for (const x of ch) {
    assert.match(x.text, /An hour beforehand, the cells( in the second dish)? were treated with <b>cholera toxin/);
    assert.doesNotMatch(x.text, /cholera toxin[^<]*<\/b> from the start|at time 0, together with <b>cholera/);
  }
  // keys unchanged: G proteins, cAMP, PKA and glucose are higher with the toxin
  for (const x of ch.filter(x => x.ask === 'drug')) P.solve.sig(x).parts.forEach(q => { if (q.key !== 'R') assert.equal(q.options[q.correct], 'Higher'); });
});

test('must fix 4: a mutant G protein is made by the cells, never added with the hormone', () => {
  const xs = draws('signal-transduction-amplification', 'sig', 'off', 300).concat(draws('signal-transduction-amplification', 'sig', 'drug', 150));
  const mut = xs.filter(x => /mutant G protein/.test(x.text));
  assert.ok(mut.length > 5);
  for (const x of mut) {
    assert.match(x.text, /In place of the normal G protein, the cells( in the second dish)? make <b>a mutant G protein/);
    assert.doesNotMatch(x.text, /together with <b>a mutant|gets <b>a mutant/);
  }
  for (const x of xs) assert.doesNotMatch(x.text, /<\/b> from the start/, 'the appositive does not swallow "from the start"');
});

test('must fix 5: every gene sentence reads (the copy before the change; amplification on its own)', () => {
  for (const gn of P.CC_GENE) for (const ch of P.CC_CHG) {
    // draw until this gene and change come up
    let x = null; for (let s = 1; s < 4000 && !x; s++) { const y = P.generate.cc(M.rng(s), { ask: 'gene' }); if (y.gene === gn.name && y.chg === ch.id) x = y; }
    assert.ok(x, `${gn.name} ${ch.id} drawn`);
    const t = x.text.replace(/<[^>]+>/g, ''), parts = P.solve.cc(x).parts;
    assert.doesNotMatch(t, /in one of its copies of the/);
    if (ch.id === 'amp') { assert.match(t, new RegExp('the ' + gn.name + ' gene has been copied many times over')); assert.doesNotMatch(t, /one of its two copies/); assert.equal(parts.length, 2, 'no copies question for amplification'); }
    else if (ch.id === 'del') assert.match(t, new RegExp('has lost one of its two copies of the ' + gn.name + ' gene to a deletion'));
    else assert.match(t, new RegExp('^In one of its two copies of the ' + gn.name + ' gene, a cell in the [a-z ]+ has '));
    if (gn.name === 'cyclin D' && ch.id === 'on') assert.doesNotMatch(t, /switched on all the time/, 'cyclin D builds up rather than being switched on');
  }
  // should fix 2: a lost accelerator copy "does not push the cell to divide"
  assert.equal(P.CC_GQ.push[2], 'No: it does not push the cell to divide');
});
