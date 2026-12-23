/* Tools v2, Macro lean group 3 (Indicators lab, Graph studio): depth and fairness of every Test yourself kind
   (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmacro-{indicators-lab,
   graph-studio}-brief.md). For each context and kind, 1,500 seeds:
     - floors on distinct problems (the problem text, its table or figure, the starting curves, every step's label and
       options) and on distinct final answers (each step's key: a number, the keyed option, or a graph's shifts, point
       and starting curves), and for Graph studio a floor on distinct situations (scenarios) behind each kind;
     - every choice step with three or more options faces the option-pattern guessers of
       scripts/lib/apmicro-tool-checks/_patterns.mjs (subject counts, verdicts, majority and minority, length and
       number rank, stem echo, openings) and, across problems, the unique-word guesser: none finds the key more than
       40% of the time;
     - a step fixed in place (shift or movement; the gap; who gains) keeps its key in no one place more than 40% of
       the time, and no two options of a step read the same. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmacro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmacro-build.mjs';
import { hits, uniqueWords } from '../lib/apmicro-tool-checks/_patterns.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
// [distinct problems, distinct answer sets(, distinct scenarios)], about 80% of what 1,500 seeds gave on 2026-12-23.
// Graph answers are few by nature (a reserve market has four moves); the starting curves and the result's wording
// multiply them, the scenarios are the real range.
export const FLOORS = {
  'indicators-lab': { 'gdp/gdp-count': [1200, 600], 'gdp/gdp-calc': [1200, 170], 'jobs/unemp': [750, 470], 'jobs/utype': [1200, 20], 'jobs/natural': [580, 64],
    'prices/cpi': [1200, 1200], 'real/real': [870, 430], 'rates/irate': [570, 320] },
  'graph-studio': { 'ppc/draw': [86, 7, 16], 'ppc/shift': [86, 7, 16], 'sd/draw': [1190, 140, 20], 'sd/shift': [1190, 140, 20], 'move/move': [100, 4, 22],
    'adas/draw': [1090, 70, 25], 'adas/shift': [1090, 70, 25], 'adas/move': [21, 4, 20], 'money/draw': [1130, 140, 11], 'money/shift': [1130, 140, 11],
    'reserves/draw': [810, 16, 8], 'reserves/shift': [810, 16, 8], 'lf/draw': [1110, 140, 10], 'lf/shift': [1110, 140, 10],
    'phillips/draw': [330, 30, 10], 'phillips/shift': [330, 30, 10], 'forex/draw': [1170, 370, 13], 'forex/shift': [1170, 370, 13] }
};
function answerOf(p, s) {
  if (s.kind === 'num') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return plain(s.options[s.correct]);
  if (s.kind === 'graph') { const k = (p.spec && p.spec.key) || {}; return JSON.stringify([k.shifts || null, k.point || null, (p.spec && p.spec.start) || null]); }
  return '';
}
export function measure(slug) {
  const D = JSON.parse(readFileSync(join(ROOT, 'macroeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of c.types) {
    const probs = new Set(), ans = new Set(), scen = new Set(), pat = {}, uniq = {}, pos = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t, D);
      probs.add(plain(p.text) + '|' + JSON.stringify((p.spec && p.spec.start) || null) + '|' + JSON.stringify(p.fig || null) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null])));
      ans.add(p.steps.map(s => answerOf(p, s)).join('|'));
      if (p.scenario) scen.add(p.scenario);
      for (const s of p.steps) if (s.kind === 'choice') {
        assert.equal(new Set(s.options.map(plain)).size, s.options.length, `${slug} ${c.id}/${t} step ${s.key}: two options read the same`);
        if (s.fixed) { const b = pos[s.key] || (pos[s.key] = { n: 0, at: {} }); b.n++; b.at[s.correct] = (b.at[s.correct] || 0) + 1; }
        if (s.options.length < 3) continue;
        const a = pat[s.key] || (pat[s.key] = { n: 0, h: {} }); a.n++;
        for (const [k, v] of Object.entries(hits(s, plain(p.text) + ' ' + plain(s.label)))) a.h[k] = (a.h[k] || 0) + v;
        (uniq[s.key] || (uniq[s.key] = uniqueWords())).add(s);
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, scenarios: scen.size, pat, uniq, pos };
  }
  return out;
}
for (const slug of Object.keys(FLOORS)) {
  test(`${slug}: every kind has a deep pool, and no pattern guesser finds its keys`, () => {
    const got = measure(slug);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(FLOORS[slug]).sort(), 'every context and kind has a floor');
    for (const [k, [fp, fa, fs]] of Object.entries(FLOORS[slug])) {
      const g = got[k];
      assert.ok(g.problems >= fp, `${slug} ${k}: ${g.problems} distinct problems, floor ${fp}`);
      assert.ok(g.answers >= fa, `${slug} ${k}: ${g.answers} distinct answer sets, floor ${fa}`);
      if (fs) assert.ok(g.scenarios >= fs, `${slug} ${k}: ${g.scenarios} distinct scenarios, floor ${fs}`);
      for (const [step, a] of Object.entries(g.pat)) for (const [name, v] of Object.entries(a.h)) assert.ok(v / a.n <= 0.4, `${slug} ${k} step ${step}: the ${name} guesser finds the key ${(100 * v / a.n).toFixed(0)}%`);
      for (const [step, u] of Object.entries(g.uniq)) { const w = u.worst(0.1); assert.ok(w.rate <= 0.4, `${slug} ${k} step ${step}: the word "${w.word}" marks the key ${(100 * w.rate).toFixed(0)}%`); }
      for (const [step, b] of Object.entries(g.pos)) for (const [at, m] of Object.entries(b.at)) assert.ok(m / b.n <= 0.4, `${slug} ${k} step ${step}: the key is option ${at} ${(100 * m / b.n).toFixed(0)}% of the time`);
    }
  });
}
