/* Practice depth (owner 2026-12-16, docs/tools-v2-builder-brief.md "Depth, not just breadth"): every kind of
   problem a student drills in these AP® Statistics tools must come from a generated pool of genuinely different
   problems, never the same few. Drawn as the drill draws them (a context that allows the kind, then the model's
   generate), and counted as the depth audit counts them (docs/tools-v2-depth-audit-2026-12.md): the problem text
   and each step's right answer, with option order, distractors, hints and solutions left out. The minimums are the
   pool sizes written in each tool's brief, rounded down. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apstat-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apstat-build.mjs';

const load = slug => JSON.parse(readFileSync(join(ROOT, 'statistics', 'data', 'tools', `${slug}.json`), 'utf8'));
const answer = s => s.options ? s.options[s.correct] : s.cell ? +Number(s.cell.answer).toPrecision(6) : null;
const keyOf = p => JSON.stringify([p.text, p.steps.map(s => [s.label, answer(s)])]);
function pool(slug, type, draws) {
  const { M, model } = runtime(slug), data = load(slug), seen = new Set(), stories = new Set();
  const ok = data.contexts.filter(c => (c.types || []).includes(type));
  for (let i = 1; i <= draws; i++) {
    const r = M.rng(i * 7919 + 13), p = model.generate(r, r.pick(ok), type);
    seen.add(keyOf(p)); stories.add(p.text.replace(/\d+(\.\d+)?/g, '#'));
  }
  return { problems: seen.size, stories: stories.size };
}

test('design randomizer depth: every kind has 100 or more different studies, from 20 contexts', () => {
  const MIN = { design: 500, variables: 150, scope: 400, procedure: 150, confound: 150 };
  assert.ok(load('design-randomizer').contexts.length >= 20);
  for (const [type, min] of Object.entries(MIN)) {
    const n = pool('design-randomizer', type, 6000);
    assert.ok(n.problems >= min, `${type}: only ${n.problems} different problems (want ${min})`);
    assert.ok(n.stories >= 50, `${type}: only ${n.stories} different sentences`);
  }
});
