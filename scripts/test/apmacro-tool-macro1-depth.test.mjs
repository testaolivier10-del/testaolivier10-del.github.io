/* Tools v2, Macro lean group 1 (AD-AS lab, Multiplier lab, Policy chain): depth and fairness of every Test yourself
   kind (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmacro-*-brief.md).
   For each context and kind, 1,500 seeds: floors on distinct problems (the problem text and its steps) and on
   distinct final answers (each step's key: a number, the keyed option, or a graph's shifts), and for every choice
   step (two options or more) the key is the only longest option, or the only shortest, at most 40% of the time. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmacro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmacro-build.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
const FLOORS = {
  'adas-lab': { 'shocks/shock': [60, 4], 'shocks/growth': [40, 2], 'gaps/gap': [500, 150], 'selfadjust/selfadjust': [60, 2], 'phillips/phillips': [60, 4] },
  'multiplier-lab': { 'spending/multiplier': [120, 60], 'spending/total': [600, 180], 'gap/gap': [600, 120], 'money/money': [150, 140] },
  'policy-chain': { 'fiscal/fiscal': [1000, 6], 'monetary/monetary': [1000, 8], 'open/open': [150, 16], 'crowding/crowding': [250, 2], 'selfadjust/selfadjust': [1000, 2], 'write/write': [1000, 30] }
};
function answerOf(s) {
  if (s.kind === 'num') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return plain(s.options[s.correct]);
  if (s.kind === 'graph') { const k = s.spec.key || {}; return JSON.stringify({ shifts: k.shifts, point: k.point }); }
  return '';
}
function measure(slug) {
  const D = JSON.parse(readFileSync(join(ROOT, 'macroeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of c.types) {
    const probs = new Set(), ans = new Set(), bias = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      probs.add(plain(p.text) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, s.spec || null])));
      ans.add(p.steps.map(answerOf).join('|'));
      for (const s of p.steps) if (s.kind === 'choice' && s.options.length >= 2) {
        const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L);
        const b = bias[s.key] || (bias[s.key] = { n: 0, long: 0, short: 0 });
        b.n++;
        if (k === mx && L.filter(x => x === mx).length === 1) b.long++;
        if (k === mn && L.filter(x => x === mn).length === 1) b.short++;
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, bias };
  }
  return out;
}
for (const slug of Object.keys(FLOORS)) {
  test(`${slug}: every kind has a deep pool, varied answers and keys not told by length`, () => {
    const got = measure(slug);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(FLOORS[slug]).sort(), 'every context and kind has a floor');
    for (const [k, [fp, fa]] of Object.entries(FLOORS[slug])) {
      const g = got[k];
      assert.ok(g.problems >= fp, `${slug} ${k}: ${g.problems} distinct problems, floor ${fp}`);
      assert.ok(g.answers >= fa, `${slug} ${k}: ${g.answers} distinct answer sets, floor ${fa}`);
      for (const [step, b] of Object.entries(g.bias)) {
        assert.ok(b.long / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only longest option ${Math.round(100 * b.long / b.n)}% of the time`);
        assert.ok(b.short / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only shortest option ${Math.round(100 * b.short / b.n)}% of the time`);
      }
    }
  });
}
