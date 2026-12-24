/* Tools v2, Micro lean group 1 (Cost lab, Firm and market, Elasticity lab): depth and fairness of every Test yourself
   kind (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmicro-*-brief.md).
   For each context and kind, 1,500 seeds: floors on distinct problems (the text, the figure and the steps) and on
   distinct final answers (each step's key: a number, the keyed option, or a graph's key; Firm and market's options
   come in several wordings, so its keyed option counts by its place, which is its meaning); for every choice step the
   key is the only longest option, or the only shortest, at most 40% of the time; and a majority-vote pick (the option
   whose parts, split at the colon, appear most often in the other options) finds the key at most 40% of the time
   (the lesson of docs/tools-v2-reviews/macro1-review-2026-12-23.md M1), and so does the reverse pick (the option sharing
   the fewest parts).
   Review fixes (docs/tools-v2-reviews/micro1-review-2026-12-23.md): the key's place as the student sees it (a fixed
   step keeps its order, any other step is shuffled as the drill does) is at no one place more than 40% of the time,
   fixed steps included (M1); the shut-down case asks about producing q (M2); Cost lab's change card and cause line
   name each curve's direction as the drawn curves move, for every knob setting (M3); no "at its lowest" at the first
   baker (M4); Total cost opened by its link has TC in view (M5); the determinants drill deals no defensible wrong
   option, and each pair is decided by one determinant (M6, M7). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmicro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmicro-build.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
export const FLOORS = {
  'cost-lab': { 'labor/table': [1000, 300], 'output/mc': [1000, 900], 'output/min': [1000, 40], 'changes/fixed': [1000, 400], 'shutdown/shutdown': [1000, 600] },
  'firm-market': { 'quantity/quantity': [1000, 700], 'shutdown/shutdown': [1000, 200], 'longrun/longrun': [150, 2], 'monopoly/monopoly': [1000, 500], 'monocomp/monocomp': [150, 2] },
  'elasticity-lab': { 'ped/coef': [1000, 24], 'ped/trtest': [1000, 80], 'ped/range': [1000, 10], 'ped/determinants': [600, 300], 'other/income': [1000, 20], 'other/cross': [1000, 14], 'tax/incidence': [1000, 1000] }
};
function answerOf(slug, s) {
  if (s.kind === 'num' || s.kind === 'unit') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return slug === 'firm-market' ? 'i' + s.correct : plain(s.options[s.correct]);
  if (s.kind === 'graph') return JSON.stringify(s.spec.key || {});
  return '';
}
const parts = o => plain(o).split(/:|, so |; | → /).map(x => x.trim().toLowerCase()).filter(Boolean);
export function measure(slug) {
  const D = JSON.parse(readFileSync(join(ROOT, 'microeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of c.types) {
    const probs = new Set(), ans = new Set(), bias = {}, place = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      probs.add(plain(p.text) + '|' + JSON.stringify(p.figure || null) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, s.spec || null])));
      ans.add(p.steps.map(s => answerOf(slug, s)).join('|'));
      const sr = M.rng(77 + i * 104729);
      for (const s of p.steps) if (s.kind === 'choice' && s.options.length >= 3) {
        // where the student sees the key: a fixed step in its order, any other shuffled as the drill shuffles it
        const order = s.fixed ? s.options.map((x, k) => k) : M.shuffle(sr, s.options.map((x, k) => k));
        const pl = place[s.key] || (place[s.key] = { n: 0, at: {} }); pl.n++; const at = order.indexOf(s.correct); pl.at[at] = (pl.at[at] || 0) + 1;
        const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L);
        const b = bias[s.key] || (bias[s.key] = { n: 0, long: 0, short: 0, maj: 0, min: 0 });
        b.n++;
        if (k === mx && L.filter(x => x === mx).length === 1) b.long++;
        if (k === mn && L.filter(x => x === mn).length === 1) b.short++;
        // majority vote over the parts of each option (a tie of k options counts 1/k)
        const P = s.options.map(parts), score = P.map((ps, i) => ps.reduce((a, x) => a + P.filter((q, j) => j !== i && q.includes(x)).length, 0)), top = Math.max(...score), tops = score.filter(x => x === top).length;
        if (score[s.correct] === top) b.maj += 1 / tops;
        // and the reverse pick: the option sharing the fewest parts
        const low = Math.min(...score), lows = score.filter(x => x === low).length;
        if (score[s.correct] === low) b.min += 1 / lows;
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, bias, place };
  }
  return out;
}
for (const slug of Object.keys(FLOORS)) {
  test(`${slug}: every kind has a deep pool, varied answers, and keys told neither by length nor by majority`, () => {
    const got = measure(slug);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(FLOORS[slug]).sort(), 'every context and kind has a floor');
    for (const [k, [fp, fa]] of Object.entries(FLOORS[slug])) {
      const g = got[k];
      assert.ok(g.problems >= fp, `${slug} ${k}: ${g.problems} distinct problems, floor ${fp}`);
      assert.ok(g.answers >= fa, `${slug} ${k}: ${g.answers} distinct answer sets, floor ${fa}`);
      for (const [step, b] of Object.entries(g.bias)) {
        assert.ok(b.long / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only longest option ${Math.round(100 * b.long / b.n)}% of the time`);
        assert.ok(b.short / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only shortest option ${Math.round(100 * b.short / b.n)}% of the time`);
        assert.ok(b.maj / b.n <= 0.4, `${slug} ${k} step ${step}: a majority vote finds the key ${Math.round(100 * b.maj / b.n)}% of the time`);
        assert.ok(b.min / b.n <= 0.4, `${slug} ${k} step ${step}: picking the option that shares the least finds the key ${Math.round(100 * b.min / b.n)}% of the time`);
      }
      for (const [step, pl] of Object.entries(g.place)) for (const [at, c] of Object.entries(pl.at))
        assert.ok(c / pl.n <= 0.4, `${slug} ${k} step ${step}: the key is in place ${+at + 1} ${Math.round(100 * c / pl.n)}% of the time`);
    }
  });
}

/* ---------------------------------------------------------------- review fixes M2 to M7 */
const gen = (slug, type, n, f) => {
  const D = JSON.parse(readFileSync(join(ROOT, 'microeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const { M, model } = runtime(slug), ctx = D.contexts.find(c => c.types.includes(type));
  for (let i = 0; i < n; i++) f(model.generate(M.rng(5000 + i * 7919), ctx, type));
};
test('M2: in the shut-down case the profit step asks about producing q (or keys −TFC), and −TFC is answered', () => {
  let shut = 0;
  gen('firm-market', 'shutdown', N, p => {
    const a = p.answer, tfc = (a.atc - a.avc) * a.q, st = p.steps.find(s => s.key === 'profit');
    assert.ok(!/profit-maximizing output/.test(p.text), 'the stem does not call q the profit-maximizing output');
    if (a.decide !== 'shut') return;
    shut++;
    const keyTfc = Math.abs(st.cell.answer + tfc) < 1e-9, asks = /^If it produces/.test(st.label);
    assert.ok(keyTfc || asks, `shut case keys ${st.cell.answer} with label "${st.label}"`);
    const other = keyTfc ? (a.P - a.atc) * a.q : -tfc;
    assert.ok(st.cell.mistakes.some(m => Math.abs(m.value - other) < 1e-9), `no mistake line for ${other}`);
  });
  assert.ok(shut > N / 5);
});

// Cost lab's page: the block between PURE-BEGIN and PURE-END, with the production function above it, run as it is
const CL_SRC = readFileSync(join(ROOT, 'microeconomics', 'assets', 'tools', 'cost-lab.js'), 'utf8');
const CL = new Function(CL_SRC.slice(CL_SRC.indexOf('  var WAGE = 100'), CL_SRC.indexOf('/* PURE-END */')) + '; return { costDirs, costCard, costCause, rowTail, topOf, rows, curveAt, Qc, F0, LMAX };')();
const SETTINGS = []; for (let F = 50; F <= 300; F += 10) for (let k = 0; k <= 10; k++) SETTINGS.push([F, k / 10]);
// how each curve really moved from rent $150 and flour $0, over the bakers' outputs (L from 1 to 8)
function drawnMove(F, m, key) {
  let up = 0, down = 0, n = 0;
  for (let L = 1; L <= CL.LMAX + 1e-9; L += 0.01) { const d = CL.curveAt(L, F, m)[key] - CL.curveAt(L, CL.F0, 0)[key]; n++; if (d > 1e-9) up++; else if (d < -1e-9) down++; }
  // "most outputs" is judged evenly over the output range, so weight by output: sample in Q instead
  let uq = 0, dq = 0, q1 = CL.Qc(1), q8 = CL.Qc(CL.LMAX);
  for (let j = 0; j <= 400; j++) { const q = q1 + (q8 - q1) * j / 400; let lo = 1, hi = CL.LMAX; for (let t = 0; t < 60; t++) { const mid = (lo + hi) / 2; if (CL.Qc(mid) < q) lo = mid; else hi = mid; } const d = CL.curveAt(lo, F, m)[key] - CL.curveAt(lo, CL.F0, 0)[key]; if (d > 1e-9) uq++; else if (d < -1e-9) dq++; }
  if (up === n) return 'up'; if (down === n) return 'down'; if (!up && !down) return 'stay';
  return uq >= dq ? 'mostly up' : 'mostly down';
}
const names = t => t.replace(/ (stay|stays|up|down)$/, '').split(/, | and /).filter(Boolean);
test('M3: the change card and the cause line name each curve’s direction as the drawn curves move, at every knob setting', () => {
  for (const [F, m] of SETTINGS) {
    const want = {}; for (const k of ['mc', 'avc', 'atc', 'afc']) want[k.toUpperCase()] = drawnMove(F, m, k);
    const card = CL.costCard(F, m), cause = CL.costCause(F, m).concat(CL.costCause(F, m, true)), got = {}, gotC = {};
    if (Object.values(want).every(v => v === 'stay')) { assert.equal(card, 'Change the rent or the flour'); continue; }
    for (const seg of card.split(' · ')) {
      let mm;
      if ((mm = seg.match(/^(Up|up|Down|down): (.+)$/))) for (const c of mm[2].split(', ')) got[c] = mm[1].toLowerCase();
      else if ((mm = seg.match(/^ATC shifts (up|down) at most outputs$/))) got.ATC = 'mostly ' + mm[1];
      else if (/ stays?$/.test(seg)) for (const c of names(seg)) got[c] = 'stay';
      else assert.fail(`card segment "${seg}" at rent $${F}, flour $${m}`);
    }
    for (const seg of cause) {
      let mm;
      if ((mm = seg.match(/^ATC (up|down) at most outputs(, (up past|down below) \d+ loaves)?$/))) gotC.ATC = 'mostly ' + mm[1];
      else if ((mm = seg.match(/^(.+) (up|down|stay|stays)$/))) for (const c of names(mm[1])) gotC[c] = mm[2] === 'stays' ? 'stay' : mm[2];
      else assert.fail(`cause part "${seg}" at rent $${F}, flour $${m}`);
    }
    assert.deepEqual(got, want, `card "${card}" at rent $${F}, flour $${m}`);
    assert.deepEqual(gotC, want, `cause "${cause.join(' / ')}" at rent $${F}, flour $${m}`);
  }
});
test('M4: the first baker’s cause line never says AVC is at its lowest; later rows say it only at the lowest AVC', () => {
  for (const [F, m] of SETTINGS) {
    const R = CL.rows(F, m), minAvc = Math.min(...R.slice(1).map(r => r.avc));
    assert.ok(!/lowest/.test(CL.rowTail(1, R[1])), `row 1 at rent $${F}, flour $${m}: ${CL.rowTail(1, R[1])}`);
    for (let n = 2; n <= CL.LMAX; n++) if (/lowest/.test(CL.rowTail(n, R[n]))) assert.ok(R[n].avc - minAvc < 0.01, `row ${n} says lowest at AVC ${R[n].avc}, min ${minAvc}`);
  }
});
test('M5: every tab opened by its link sets its own price axis before the first paint, and Total cost has TC in view', () => {
  assert.match(CL_SRC, /st\.top = st\.stop = topOf\(st\.tab, st\.F, st\.m\);/);
  assert.ok(CL_SRC.indexOf('st.top = st.stop = topOf(st.tab') < CL_SRC.indexOf('function paint()'));
  for (const [F, m] of SETTINGS) {
    const R = CL.rows(F, m), top = CL.topOf('total', F, m);
    assert.ok(top >= R[CL.LMAX].tc && top >= 400, `total axis ${top} below TC ${R[CL.LMAX].tc}`);
    const unit = CL.topOf('hire', F, m); assert.ok(unit < 30 && R.slice(1).every(r => r.mc <= unit && r.atc <= unit));
  }
});
// a wrong option a teacher could defend: anything about substitutes, sellers or competition, need, budget, time or income
const DEFENSIBLE = /firms? sell|many (different )?(firms|sellers)|number of (firms|sellers)|compet|rival|substitut|brand|necess|luxur|budget|income|time|adjust|habit|addict/i;
const NECESSITY = /rent|housing|food|grocer|medicine|insulin|electric|water|heating|formula|fuel|gasoline/i;
test('M6, M7: the determinants drill deals no defensible wrong option, and only one determinant decides each pair', () => {
  gen('elasticity-lab', 'determinants', N, p => {
    const det = p.steps.find(s => s.key === 'det');
    det.options.forEach((o, i) => { if (i !== det.correct) assert.ok(!DEFENSIBLE.test(o), `defensible wrong option "${o}"`); });
    const a = p.answer;
    if (a.det === 'budget') assert.ok(!NECESSITY.test(a.el), `${a.el} (keyed more elastic by ${a.det}) is a necessity`);
    if (a.det === 'budget') assert.ok(!NECESSITY.test(a.inel) || /salt|matches|toothpick|shoelace/.test(a.inel));
  });
});
