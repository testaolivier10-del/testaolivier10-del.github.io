/* AP® Psychology tools v2 practice depth, lean group 3 (Social influence, Stats lab), as appsych-tool-depth2.test.mjs
   does for group 2 (docs/tools-v2-builder-brief.md "Depth, not just breadth"). For every kind: the distinct problems
   (story text and step labels, never the order of the options) and the distinct keyed answer sets over 1,200 seeds a
   context, against the floors in each tool's brief ("Pool sizes"); for the social kinds, the distinct scenes behind
   each answer; and in every choice step the key is the unique longest option at most 40% of the time and the unique
   shortest at most 40% of the time (review 2026-12-23: keys must not be found by length). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { ROOT } from '../lib/appsych-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', `${slug}.json`), 'utf8'));
const ans = s => s.kind === 'choice' ? s.options[s.correct] : s.cell ? String(Math.round(s.cell.answer * 100) / 100) : '';
function run(slug, type, seeds = 1200) {
  const { M, model } = runtime(slug), d = data(slug), P = new Set(), A = new Set(), len = {}, scenes = {};
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type);
    P.add(c.id + '|' + JSON.stringify([p.text, p.given && (p.given.data || p.given.points || p.given.a) || null, p.steps.map(x => x.key + ':' + x.label)]));
    A.add(JSON.stringify(p.steps.map(ans)));
    for (const st of p.steps.filter(x => x.kind === 'choice')) {
      const L = st.options.map(o => o.replace(/<[^>]+>/g, '').length), k = L[st.correct], e = len[st.key] = len[st.key] || { n: 0, long: 0, short: 0 };
      e.n++; if (L.filter(x => x >= k).length === 1) e.long++; if (L.filter(x => x <= k).length === 1) e.short++;
    }
    const g = p.given || {}; if (g.scene) (scenes[g.cls] = scenes[g.cls] || new Set()).add(g.scene);
  }
  return { problems: P.size, answers: A.size, len, scenes };
}
const cache = {};
const pool = (slug, type) => (cache[slug + type] = cache[slug + type] || run(slug, type));
function floors(slug, list) {
  for (const [type, fp, fa] of list) {
    const n = pool(slug, type);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${n.problems} problems (floor ${fp}), ${n.answers} answer sets (floor ${fa})`);
    assert.ok(n.problems >= fp, `${slug} ${type}: ${n.problems} distinct problems (floor ${fp})`);
    assert.ok(n.answers >= fa, `${slug} ${type}: ${n.answers} distinct answer sets (floor ${fa})`);
    for (const [k, e] of Object.entries(n.len)) {
      assert.ok(e.long / e.n <= 0.4, `${slug} ${type} step ${k}: the key is the unique longest ${Math.round(100 * e.long / e.n)}% of the time`);
      assert.ok(e.short / e.n <= 0.4, `${slug} ${type} step ${k}: the key is the unique shortest ${Math.round(100 * e.short / e.n)}% of the time`);
    }
  }
}
const SOCIAL = [['conformity', 950, 20], ['obedience', 750, 16], ['bystander', 1000, 340], ['groups', 700, 9], ['attribution', 540, 6], ['compliance', 570, 500], ['dissonance', 1000, 400], ['persuasion', 420, 8]];
const STATS = [['rule', 330, 90], ['between', 175, 11], ['zcompare', 200, 50], ['center', 3000, 1500], ['outlier', 3000, 800], ['scatter', 3000, 33], ['spread', 3000, 320], ['skew', 5000, 5], ['signif', 340, 10]];
test('social influence: every kind has its pool, and no key is given away by its length', () => floors('social-influence', SOCIAL));
test('stats lab: every kind has its pool, and no key is given away by its length', () => floors('stats-lab', STATS));
test('social influence: category kinds have many scenes per answer (10 or more each)', () => {
  for (const [type] of SOCIAL) {
    const by = pool('social-influence', type).scenes;
    if (process.env.DEPTH_LOG) console.log(`social ${type}: ` + Object.entries(by).map(([k, v]) => k + ' ' + v.size).join(', '));
    assert.ok(Object.keys(by).length >= 2, `${type}: the key comes from at least two concepts`);
    for (const [k, v] of Object.entries(by)) assert.ok(v.size >= 10, `${type}: ${k} has ${v.size} scenes (floor 10)`);
  }
});
test('social influence and stats lab: every context lists its kinds (the "Kind of problem" picker needs them)', () => {
  for (const slug of ['social-influence', 'stats-lab']) for (const c of data(slug).contexts) assert.ok((c.types || []).length, `${slug} ${c.id} lists no types`);
});
