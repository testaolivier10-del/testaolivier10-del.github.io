/* AP® Psychology tools v2 practice depth (docs/tools-v2-builder-brief.md "Depth, not just breadth"): every kind of
   problem a rebuilt tool's Test yourself serves must have a pool of dozens to hundreds of genuinely different problems,
   not a menu, and enough different keyed answers. Each test counts, over 1,200 seeds a context, the distinct problems
   (the story text and the data drawn, never the order of the options) and the distinct keyed answer sets (the right
   option or number of every step), and checks the floors stated in each tool's brief
   (docs/tools-v2-appsych-<tool>-brief.md, "Pool sizes"). Lean group 1: Memory lab, Conditioning lab, Development.
   A classification step has as many answers as the course has categories (four consequences, four schedules, four
   attachment patterns); the floor on answer sets there counts the categories crossed with the other steps. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { ROOT } from '../lib/appsych-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', `${slug}.json`), 'utf8'));
const ans = s => s.kind === 'choice' ? s.options[s.correct] : s.cell ? String(Math.round(s.cell.answer * 100) / 100) : '';
function pool(slug, type, seeds = 1200) {
  const { M, model } = runtime(slug), d = data(slug), P = new Set(), A = new Set();
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) {
    for (let s = 1; s <= seeds; s++) {
      const p = model.generate(M.rng(s), c, type);
      P.add(c.id + '|' + JSON.stringify([p.text, p.figure, p.steps.map(x => x.key + ':' + x.label)]));
      A.add(JSON.stringify(p.steps.map(ans)));
    }
  }
  return { problems: P.size, answers: A.size };
}
function floors(slug, list) {
  for (const [type, fp, fa] of list) {
    const n = pool(slug, type);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${n.problems} problems (floor ${fp}), ${n.answers} answer sets (floor ${fa})`);
    assert.ok(n.problems >= fp, `${slug} ${type}: ${n.problems} distinct problems (floor ${fp})`);
    assert.ok(n.answers >= fa, `${slug} ${type}: ${n.answers} distinct answer sets (floor ${fa})`);
  }
}
test('memory lab: every kind has its pool', () => floors('memory-lab', [
  ['serial', 900, 300], ['spacing', 1800, 1000], ['interference', 400, 36], ['forgetting', 1800, 300]
]));
test('conditioning lab: every kind has its pool', () => floors('conditioning-lab', [
  ['labels', 900, 400], ['phases', 1000, 150], ['schedule', 400, 8], ['operant', 400, 4]
]));
test('development: every kind has its pool', () => floors('development', [
  ['piaget', 600, 9], ['erikson', 500, 8], ['attachment', 900, 16], ['parenting', 750, 16], ['adolescence', 450, 8], ['adultcog', 650, 4], ['methods', 900, 600]
]));
/* Review fix M5 (2026-12-23): the floors above count names and ages too, so for the category kinds this counts the
   distinct stories (the template behind the text) that 1,200 seeds reach, per category: at least 4 scenes for each
   Erikson stage, 8 study descriptions for each design, and the thin kinds widened (should fix 12). */
function stories(slug, type, cat) {
  const { M, model } = runtime(slug), d = data(slug), by = {};
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= 1200; s++) {
    const g = model.generate(M.rng(s), c, type).given;
    (by[g[cat]] = by[g[cat]] || new Set()).add(g.tpl);
  }
  return by;
}
test('development: category kinds count stories, not names', () => {
  for (const [type, cat, per, total] of [['erikson', 'stage', 4, 40], ['methods', 'design', 8, 20], ['piaget', 'concept', 2, 24], ['adolescence', 'concept', 2, 18], ['adultcog', 'concept', 3, 14]]) {
    const by = stories('development', type, cat), all = Object.values(by).reduce((n, x) => n + x.size, 0);
    if (process.env.DEPTH_LOG) console.log(`development ${type}: ${all} stories; fewest per ${cat} ${Math.min(...Object.values(by).map(x => x.size))}`);
    for (const [k, v] of Object.entries(by)) assert.ok(v.size >= per, `development ${type}: ${k} has ${v.size} stories (floor ${per})`);
    assert.ok(all >= total, `development ${type}: ${all} stories (floor ${total})`);
  }
});
/* The key is not given away by its length (authoring guide: the longest option at most 40% of the time, over every
   choice step with three or more options). */
test('the right option is not usually the longest one', () => {
  for (const slug of ['memory-lab', 'conditioning-lab', 'development']) {
    const { M, model } = runtime(slug), d = data(slug);
    let longest = 0, all = 0;
    for (const c of d.contexts) for (const t of c.types || []) for (let s = 1; s <= 200; s++) {
      for (const x of model.generate(M.rng(s), c, t).steps) {
        if (x.kind !== 'choice' || x.options.length < 3) continue;
        const L = x.options.map(o => o.length); all++;
        if (L[x.correct] === Math.max(...L) && L.filter(l => l === L[x.correct]).length === 1) longest++;
      }
    }
    if (process.env.DEPTH_LOG) console.log(`${slug}: key longest ${(100 * longest / all).toFixed(0)}%`);
    assert.ok(longest / all <= 0.4, `${slug}: the key is the longest option ${(100 * longest / all).toFixed(0)}% of the time`);
  }
});
