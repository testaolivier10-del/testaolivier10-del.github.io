/* Tools v2, Micro lean group 2 (Surplus lab, Externality lab, Factor lab): depth and fairness of every Test yourself
   kind (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmicro-{surplus-lab,
   externality-lab,factor-lab}-brief.md). The same measure as apmicro-tool-micro1-depth.test.mjs, with the problem's
   table counted as part of the problem (these tools put their data in p.table, which the student reads):
   for each context and kind, 1,500 seeds: floors on distinct problems and on distinct final answer sets (each step's
   key: a number, the keyed option's text, or a graph's key); for every choice step with three or more options the key
   is the only longest option, or the only shortest, at most 40% of the time; a majority-vote pick (the option whose
   parts, split at a colon, ", so ", "; " or an arrow, appear most often in the other options) and the reverse pick
   find it at most 40% of the time; the key's place as the student sees it (the drill shuffles every step that is not
   fixed) is at no one place more than 40% of the time; and no choice step of these three tools is fixed.
   Review fixes (docs/tools-v2-reviews/micro2-review-2026-12-23.md): every choice step also faces the option-pattern
   attacks of scripts/lib/apmicro-tool-checks/_patterns.mjs (options split at "because" and the other connectors; the
   subject named once or twice in the heads, the whole options or the reasons; the verdict the most or fewest heads
   give; majority and minority over the parts; each length rank; the only longest and shortest; the number rank), and
   none finds the key more than 40% of the time (the least-cost and incidence steps, M1 and M2, among them); and the
   kinds that gained a second form (exports in trade, the quota in tariff, the minimum wage in monopsony) have a deep
   pool of each form (VARIANTS). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmicro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmicro-build.mjs';
import { hits } from '../lib/apmicro-tool-checks/_patterns.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
// [distinct problems, distinct answer sets], each about 80% of what 1,500 seeds gave on 2026-12-23. Small answer
// sets are kinds whose answers are ideas, not numbers (the kind of externality, which point, which way): quantity
// has 24 (4 kinds x 2 points x the comparison's wordings), fix 30 (the per-unit amounts).
export const FLOORS = {
  'surplus-lab': { 'surplus/surplus': [900, 80], 'controls/control': [1200, 200], 'taxes/tax': [1000, 200], 'taxes/incidence': [1200, 150], 'subsidies/subsidy': [1200, 320], 'trade/trade': [1200, 110], 'trade/tariff': [1100, 60] },
  'externality-lab': { 'mill/quantity': [1100, 16], 'mill/dwl': [1100, 700], 'mill/fix': [700, 24], 'flu/quantity': [1100, 16], 'flu/dwl': [1100, 700], 'flu/fix': [700, 24],
    'bees/quantity': [1100, 16], 'bees/dwl': [1100, 700], 'bees/fix': [700, 24], 'music/quantity': [1100, 16], 'music/dwl': [1100, 700], 'music/fix': [700, 24],
    'lights/public': [1100, 450], 'fireworks/public': [1100, 450] },
  'factor-lab': { 'bakery/hire': [1200, 430], 'bakery/leastcost': [1100, 75], 'carwash/hire': [1200, 430], 'carwash/leastcost': [1100, 75], 'orchard/derived': [900, 240], 'print/derived': [900, 240], 'mill/monopsony': [1000, 550], 'clinic/monopsony': [1000, 550] }
};
// [distinct problems, distinct answer sets] of each second form, about 80% of what 1,500 seeds gave on 2026-12-23
export const VARIANTS = {
  'surplus-lab': { 'trade/trade/exports': [500, 100], 'trade/tariff/quota': [500, 400] },
  'factor-lab': { 'mill/monopsony/minwage': [250, 240], 'clinic/monopsony/minwage': [250, 240] }
};
function answerOf(s) {
  if (s.kind === 'num' || s.kind === 'unit') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return plain(s.options[s.correct]);
  if (s.kind === 'graph') return JSON.stringify(s.spec.key || {});
  return '';
}
const parts = o => plain(o).split(/:|, so |; | → /).map(x => x.trim().toLowerCase()).filter(Boolean);
export function measure(slug) {
  const D = JSON.parse(readFileSync(join(ROOT, 'microeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of c.types) {
    const probs = new Set(), ans = new Set(), bias = {}, place = {}, pat = {}, vars = {}; let fixed = 0;
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      const pk = plain(p.text) + '|' + plain(p.table || '') + '|' + JSON.stringify(p.figure || null) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, s.spec || null])), ak = p.steps.map(answerOf).join('|');
      probs.add(pk); ans.add(ak);
      if (p.variant) { const vv = vars[p.variant] || (vars[p.variant] = { probs: new Set(), ans: new Set() }); vv.probs.add(pk); vv.ans.add(ak); }
      for (const s of p.steps) if (s.kind === 'choice' && s.options.length >= 3) {
        const a = pat[s.key] || (pat[s.key] = { n: 0, h: {} }); a.n++;
        for (const [k, v] of Object.entries(hits(s))) a.h[k] = (a.h[k] || 0) + v;
      }
      const sr = M.rng(77 + i * 104729);
      for (const s of p.steps) if (s.kind === 'choice') {
        if (s.fixed) fixed++;
        if (s.options.length < 3) continue;
        const order = s.fixed ? s.options.map((x, k) => k) : M.shuffle(sr, s.options.map((x, k) => k));
        const pl = place[s.key] || (place[s.key] = { n: 0, at: {} }); pl.n++; const at = order.indexOf(s.correct); pl.at[at] = (pl.at[at] || 0) + 1;
        const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L);
        const b = bias[s.key] || (bias[s.key] = { n: 0, long: 0, short: 0, maj: 0, min: 0 });
        b.n++;
        if (k === mx && L.filter(x => x === mx).length === 1) b.long++;
        if (k === mn && L.filter(x => x === mn).length === 1) b.short++;
        const P = s.options.map(parts), score = P.map((ps, j) => ps.reduce((a, x) => a + P.filter((q, jj) => jj !== j && q.includes(x)).length, 0)), top = Math.max(...score), tops = score.filter(x => x === top).length;
        if (score[s.correct] === top) b.maj += 1 / tops;
        const low = Math.min(...score), lows = score.filter(x => x === low).length;
        if (score[s.correct] === low) b.min += 1 / lows;
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, bias, place, fixed, pat, vars };
  }
  return out;
}
for (const slug of Object.keys(FLOORS)) {
  test(`${slug}: every kind has a deep pool, varied answers, and keys told neither by length, by majority, by place nor by any option pattern`, () => {
    const got = measure(slug);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(FLOORS[slug]).sort(), 'every context and kind has a floor');
    for (const [k, [fp, fa]] of Object.entries(FLOORS[slug])) {
      const g = got[k];
      assert.ok(g.problems >= fp, `${slug} ${k}: ${g.problems} distinct problems, floor ${fp}`);
      assert.ok(g.answers >= fa, `${slug} ${k}: ${g.answers} distinct answer sets, floor ${fa}`);
      assert.equal(g.fixed, 0, `${slug} ${k}: a choice step is fixed, so its key sits at one place`);
      for (const [step, b] of Object.entries(g.bias)) {
        assert.ok(b.long / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only longest option ${Math.round(100 * b.long / b.n)}% of the time`);
        assert.ok(b.short / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only shortest option ${Math.round(100 * b.short / b.n)}% of the time`);
        assert.ok(b.maj / b.n <= 0.4, `${slug} ${k} step ${step}: a majority vote finds the key ${Math.round(100 * b.maj / b.n)}% of the time`);
        assert.ok(b.min / b.n <= 0.4, `${slug} ${k} step ${step}: picking the option that shares the least finds the key ${Math.round(100 * b.min / b.n)}% of the time`);
      }
      for (const [step, pl] of Object.entries(g.place)) for (const [at, c] of Object.entries(pl.at))
        assert.ok(c / pl.n <= 0.4, `${slug} ${k} step ${step}: the key is in place ${+at + 1} ${Math.round(100 * c / pl.n)}% of the time`);
      for (const [step, a] of Object.entries(g.pat)) for (const [atk, h] of Object.entries(a.h))
        assert.ok(h / a.n <= 0.4, `${slug} ${k} step ${step}: the option pattern "${atk}" finds the key ${Math.round(100 * h / a.n)}% of the time`);
    }
    for (const [kv, [fp, fa]] of Object.entries(VARIANTS[slug] || {})) {
      const [cid, t, v] = kv.split('/'), g = got[`${cid}/${t}`].vars[v];
      assert.ok(g, `${slug} ${kv}: the form is never dealt`);
      assert.ok(g.probs.size >= fp, `${slug} ${kv}: ${g.probs.size} distinct problems, floor ${fp}`);
      assert.ok(g.ans.size >= fa, `${slug} ${kv}: ${g.ans.size} distinct answer sets, floor ${fa}`);
    }
  });
}
