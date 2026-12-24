/* Tools v2, Micro lean group 3 (Game lab, Graph studio): depth and fairness of every Test yourself kind
   (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmicro-{game-lab,graph-studio}-brief.md).
   The measure of apmacro-tool-macro3-depth.test.mjs on this course's models. For each context and kind, N seeds:
     - floors on distinct problems (the text, the matrix, the starting curves, every step's label and options), on
       distinct final answer sets (each step's key: a number, the keyed option, a matrix step's matrix, a graph's key
       and starting curves) and, for Graph studio, on distinct situations (scenarios);
     - every choice step with three or more options faces the option-pattern guessers of
       scripts/lib/apmicro-tool-checks/_patterns.mjs and, across problems, the unique-word guesser and the macro3
       cross-problem guesser (how often each option's text, first word, first two words, last word or length is the
       key, learned on half the seeds and used on the other half): none finds the key more than 40% of the time;
     - a step fixed in place keeps its key in no one place more than 40% of the time, and no two options read alike. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmicro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmicro-build.mjs';
import { hits, hits2, uniqueWords } from '../lib/apmicro-tool-checks/_patterns.mjs';

const plain = s => String(s).replace(/<[^>]+>/g, '');
// Seeds per tool: game lab's generators search for games of a wanted shape (slower), graph studio's are quick.
const SEEDS = { 'game-lab': +(process.env.GL_N || 800), 'graph-studio': +(process.env.GS_N || 1500) };
// [distinct problems, distinct answer sets(, distinct scenarios)], about 80% of what the seeds gave on 2026-12-23.
export const FLOORS = {
  'game-lab': { 'fares/dominant': [640, 640], 'fares/nash': [640, 640], 'fares/best': [640, 640], 'fares/change': [640, 640], 'fares/sequential': [640, 76], 'fares/cartel': [640, 618], 'ads/dominant': [640, 640], 'ads/nash': [640, 640], 'ads/best': [640, 640], 'ads/change': [640, 640], 'ads/sequential': [640, 76], 'ads/cartel': [640, 618], 'output/dominant': [640, 640], 'output/nash': [640, 640], 'output/best': [640, 640], 'output/change': [640, 640], 'output/sequential': [640, 76], 'output/cartel': [640, 618], 'launch/dominant': [640, 640], 'launch/nash': [640, 640], 'launch/best': [640, 640], 'launch/change': [640, 640], 'launch/sequential': [640, 76], 'launch/cartel': [640, 618] },
  'graph-studio': { 'ppc/draw': [228, 19, 12], 'ppc/shift': [129, 14, 7], 'ppc/mark': [100, 4, 5], 'sd/draw': [1192, 549, 15], 'sd/shift': [1192, 549, 15], 'sd/move': [165, 16, 18], 'surplus/draw': [50, 2, 5], 'surplus/shade': [50, 2, 5], 'controls/draw': [227, 11, 15], 'controls/shift': [57, 4, 6], 'controls/shade': [302, 4, 4], 'controls/mark': [43, 3, 4], 'trade/draw': [171, 5, 6], 'trade/shade': [171, 5, 6], 'costs/draw': [84, 7, 11], 'costs/shift': [51, 4, 6], 'costs/mark': [32, 3, 4], 'pc/draw': [224, 7, 10], 'pc/shift': [44, 3, 5], 'pc/mark': [329, 4, 4], 'monopoly/draw': [204, 15, 17], 'monopoly/shift': [57, 6, 7], 'monopoly/shade': [38, 4, 4], 'monopoly/mark': [189, 4, 5], 'monocomp/draw': [134, 8, 8], 'monocomp/shade': [32, 3, 4], 'monocomp/mark': [170, 4, 4], 'labor/draw': [488, 64, 7], 'labor/shift': [317, 36, 4], 'labor/mark': [421, 28, 2], 'monopsony/draw': [610, 78, 10], 'monopsony/shift': [227, 28, 3], 'monopsony/shade': [228, 14, 3], 'monopsony/mark': [415, 36, 4], 'externality/draw': [93, 50, 10], 'externality/shift': [43, 28, 4], 'externality/mark': [50, 21, 5], 'lorenz/draw': [51, 6, 6], 'lorenz/shift': [44, 5, 5] }
};
function answerOf(p, s) {
  if (s.kind === 'num') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return plain(s.options[s.correct]);
  if (s.kind === 'graph') { const sp = s.spec || {}; return JSON.stringify([sp.key || null, sp.start || null]); }
  if (s.kind === 'matrix') return JSON.stringify([s.spec.payoffs, s.spec.change || null, s.spec.ask || null]);
  return '';
}
/* Across problems (review 2026-12-23): how often each option's text, first word, first two words, last word or length
   is the key, learned on the first half of the seeds and used on the second half: a guesser that picks the option
   whose feature has keyed most often. */
const FEATS = { text: o => plain(o), first: o => plain(o).split(/\s+/)[0], first2: o => plain(o).split(/\s+/).slice(0, 2).join(' '), last: o => plain(o).replace(/[.!?]$/, '').split(/\s+/).pop(), length: o => String(plain(o).length) };
function rateGuessers() {
  const train = {}, res = {};
  Object.keys(FEATS).forEach(f => { train[f] = {}; res[f] = { n: 0, h: 0 }; });
  return {
    learn(s) { for (const f in FEATS) s.options.forEach((o, i) => { const k = FEATS[f](o), e = train[f][k] || (train[f][k] = [0, 0]); e[1]++; if (i === s.correct) e[0]++; }); },
    test(s) { for (const f in FEATS) { const sc = s.options.map(o => { const e = train[f][FEATS[f](o)]; return e ? e[0] / e[1] : 0; }), mx = Math.max(...sc), top = sc.map((x, i) => x === mx ? i : -1).filter(i => i >= 0); res[f].n++; if (top.includes(s.correct)) res[f].h += 1 / top.length; } },
    worst() { let w = { f: null, r: 0 }; for (const f in res) if (res[f].n && res[f].h / res[f].n > w.r) w = { f, r: res[f].h / res[f].n }; return w; }
  };
}
export function measure(slug, only) {
  const D = JSON.parse(readFileSync(join(ROOT, 'microeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
  const N = SEEDS[slug];
  const { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of (c.types || model.TYPES)) { if (only && !only.includes(c.id)) continue;
    const probs = new Set(), ans = new Set(), scen = new Set(), pat = {}, uniq = {}, pos = {}, rate = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t, D);
      probs.add(plain(p.text) + '|' + JSON.stringify((p.spec && p.spec.start) || null) + '|' + JSON.stringify(p.matrix || null) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, (s.spec && s.spec.start) || null])));
      ans.add(p.steps.map(s => answerOf(p, s)).join('|'));
      if (p.scenario) scen.add(p.scenario);
      for (const s of p.steps) if (s.kind === 'choice') {
        assert.equal(new Set(s.options.map(plain)).size, s.options.length, `${slug} ${c.id}/${t} step ${s.key}: two options read the same`);
        if (s.fixed) { const b = pos[s.key] || (pos[s.key] = { n: 0, at: {} }); b.n++; b.at[s.correct] = (b.at[s.correct] || 0) + 1; }
        if (s.options.length < 3) continue;
        const a = pat[s.key] || (pat[s.key] = { n: 0, h: {} }); a.n++;
        for (const [k, v] of Object.entries(hits(s, plain(p.text) + ' ' + plain(s.label)))) a.h[k] = (a.h[k] || 0) + v;
        // the reason steps (and the cartel verdict) also face the no-absolute and word-majority guessers (review must fix 5)
        if (/^check-|^holds$/.test(s.key)) { for (const [k, v] of Object.entries(hits2(s))) a.h[k] = (a.h[k] || 0) + v; for (const [k, v] of Object.entries(hits2(s, { stop: false }))) a.h[k + '-nostop'] = (a.h[k + '-nostop'] || 0) + v; }
        // the cartel verdict: a student who knows the rule keeps only the options whose verdict follows their own numbers
        if (s.key === 'holds') { const cons = s.options.map((o, i) => { const m = plain(o).match(/(-?\d+) by keeping it and (-?\d+) by cheating; .* (-?\d+) by keeping and (-?\d+) by cheating, so (.*)$/); if (!m) return -1; const k1 = +m[1] > +m[2], k2 = +m[3] > +m[4], v = k1 && k2 ? /holds\.$/ : !k1 && !k2 ? /breaks down\.$/ : /by the rival\.$/; return v.test(m[5]) ? i : -1; }).filter(i => i >= 0);
          a.h.consistency = (a.h.consistency || 0) + (!cons.length ? 1 / s.options.length : cons.includes(s.correct) ? 1 / cons.length : 0); 
          // and one that picks the option sharing the most case pairs (the two numbers of a case, either order) with the others
          const pairs = s.options.map(o => { const m = plain(o).match(/(-?\d+) by keeping it and (-?\d+) by cheating; .* (-?\d+) by keeping and (-?\d+) by cheating/); return m ? [[+m[1], +m[2]].sort().join(','), [+m[3], +m[4]].sort().join(',')] : []; });
          const shared = pairs.map((ps, i) => ps.reduce((acc, q) => acc + pairs.filter((qs, j) => j !== i && qs.includes(q)).length, 0)), mx = Math.max(...shared), mn = Math.min(...shared), top = shared.map((x, i) => x === mx ? i : -1).filter(i => i >= 0);
          a.h['case-pairs'] = (a.h['case-pairs'] || 0) + (mx === mn ? 1 / s.options.length : top.includes(s.correct) ? 1 / top.length : 0); }
        // A reason step (Graph studio's check-n) asks for one fixed claim of its scenario: its keyed words are the claim
        // itself, so the across-problem guessers would measure memory of the answer, not a pattern (as micro2's two
        // fixed-claim steps); it faces every per-problem guesser above, and its wordings vary.
        if (/^check-/.test(s.key)) continue;
        (uniq[s.key] || (uniq[s.key] = uniqueWords())).add(s);
        const rg = rate[s.key] || (rate[s.key] = rateGuessers()); if (i < N / 2) rg.learn(s); else rg.test(s);
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, scenarios: scen.size, pat, uniq, pos, rate };
  }
  return out;
}
if (process.env.MEASURE_ONLY !== "1") for (const slug of Object.keys(FLOORS)) {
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
      for (const [step, rg] of Object.entries(g.rate)) { const w = rg.worst(); assert.ok(w.r <= 0.4, `${slug} ${k} step ${step}: the ${w.f}-rate guesser finds the key ${(100 * w.r).toFixed(0)}%`); }
      for (const [step, b] of Object.entries(g.pos)) for (const [at, m] of Object.entries(b.at)) assert.ok(m / b.n <= 0.4, `${slug} ${k} step ${step}: the key is option ${at} ${(100 * m / b.n).toFixed(0)}% of the time`);
    }
  });
}
