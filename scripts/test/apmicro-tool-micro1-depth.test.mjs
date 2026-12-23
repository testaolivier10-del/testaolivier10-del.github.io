/* Tools v2, Micro lean group 1 (Cost lab, Firm and market, Elasticity lab): depth and fairness of every Test yourself
   kind (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmicro-*-brief.md).
   For each context and kind, 1,500 seeds: floors on distinct problems (the text, the figure and the steps) and on
   distinct final answers (each step's key: a number, the keyed option, or a graph's key; Firm and market's options
   come in several wordings, so its keyed option counts by its place, which is its meaning); for every choice step the
   key is the only longest option, or the only shortest, at most 40% of the time; and a majority-vote pick (the option
   whose parts, split at the colon, appear most often in the other options) finds the key at most 40% of the time
   (the lesson of docs/tools-v2-reviews/macro1-review-2026-12-23.md M1), and so does the reverse pick (the option sharing
   the fewest parts). */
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
    const probs = new Set(), ans = new Set(), bias = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      probs.add(plain(p.text) + '|' + JSON.stringify(p.figure || null) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, s.spec || null])));
      ans.add(p.steps.map(s => answerOf(slug, s)).join('|'));
      for (const s of p.steps) if (s.kind === 'choice' && s.options.length >= 3) {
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
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, bias };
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
    }
  });
}
