/* Tools v2, Macro lean group 1 (AD-AS lab, Multiplier lab, Policy chain): depth and fairness of every Test yourself
   kind (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmacro-*-brief.md).
   For each context and kind, 1,500 seeds: floors on distinct problems (the problem text and its steps) and on
   distinct final answers (each step's key: a number, the keyed option, or a graph's shifts), and for every choice
   step (two options or more) the key is the only longest option, or the only shortest, at most 40% of the time.
   Review fixes (docs/tools-v2-reviews/macro1-review-2026-12-23.md): a majority-vote pick (the option sharing the most
   parts with the other options) finds the key at most 40% of the time in every option set built of parts: each
   Write it out step (parts: the links) and Close the output gap's kind step (parts: the gap type and the number);
   the Money creation banner adds up from the labels drawn; the growth and self-adjust floors with a varying step. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmacro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmacro-build.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
const FLOORS = {
  'adas-lab': { 'shocks/shock': [60, 4], 'shocks/growth': [60, 4], 'gaps/gap': [500, 150], 'selfadjust/selfadjust': [60, 4], 'phillips/phillips': [60, 4] },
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

/* The parts an option is built of, for the majority-vote scan: the links of a written chain, or the gap type and the
   dollar amount of a kind step. null: not an option set built of parts. */
function parts(slug, step, o) {
  const t = plain(o).replace(/\.$/, '');
  if (slug === 'policy-chain' && t.includes(' → ')) return t.split(' → ').map(x => x.toLowerCase());
  if (slug === 'multiplier-lab' && step.key === 'kind') return [t.split(':')[0].toLowerCase(), (/\$[\d,]+/.exec(t) || ['none'])[0]];
  return null;
}
/* The share of problems where picking the option whose parts appear most often in the other options finds the key
   (a tie between k options counts 1/k). */
function majority(slug, type, ctx) {
  const { M, model } = runtime(slug);
  let n = 0, hit = 0;
  for (let i = 0; i < N; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), ctx, type);
    for (const s of p.steps) {
      if (s.kind !== 'choice') continue;
      const P = s.options.map(o => parts(slug, s, o));
      if (P.some(x => !x || x.length < 2)) continue;
      const score = P.map((a, k) => a.reduce((t, part) => t + P.filter((b, j) => j !== k && b.includes(part)).length, 0));
      const mx = Math.max(...score), top = score.filter(x => x === mx).length;
      n++; if (score[s.correct] === mx) hit += 1 / top;
    }
  }
  return { n, rate: n ? hit / n : 0 };
}
test('majority vote: picking the option that shares the most parts finds the key at most 40% of the time', () => {
  for (const [slug, type, id] of [['policy-chain', 'write', 'write'], ['multiplier-lab', 'gap', 'gap']]) {
    const D = JSON.parse(readFileSync(join(ROOT, 'macroeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
    const ctx = D.contexts.find(c => c.id === id);
    const fams = slug === 'policy-chain' ? ['fiscal', 'monetary', 'open', 'crowding', 'selfadjust'] : [null];
    for (const f of fams) {
      const c = f ? { ...ctx, families: [f] } : ctx, g = majority(slug, type, c);
      assert.ok(g.n >= N, `${slug} ${f || type}: ${g.n} option sets scanned`);
      assert.ok(g.rate <= 0.4, `${slug} ${f || type}: the majority pick finds the key ${Math.round(100 * g.rate)}% of the time`);
    }
  }
});

test('multiplier-lab Money creation: the banner adds up from the new-money labels drawn, plus later', () => {
  const { model } = runtime('multiplier-lab');
  for (const scn of ['cash', 'buyBank', 'buyPublic', 'sellBank']) for (const rr of [0.1, 0.2, 0.25]) for (const X of [150, 1000, 1500]) for (const nb of [1, 2, 3, 4, 5]) {
    const S = model.street(scn, rr, X, nb), m = model.money(scn, rr, X, 12);
    const labeled = S.banks.filter(b => b.isNew).reduce((a, b) => a + b.value, 0);
    assert.equal(S.shown, labeled, `${scn} ${rr} ${X} ${nb}: shown is the sum of the new-money labels`);
    assert.equal(S.shown + S.later, S.total, `${scn} ${rr} ${X} ${nb}: shown + later = total`);
    assert.equal(S.total, Math.round(m.dm), `${scn} ${rr} ${X} ${nb}: the total is the largest change`);
    // bank 1 is new money only when the public deposits the Fed's payment; cash and reserves are not
    assert.equal(S.banks[0].isNew, scn === 'buyPublic');
    // every later label is the loan of the bank before it, as drawn
    S.banks.slice(1).forEach((b, k) => assert.equal(b.value, Math.round(Math.abs(m.rounds[k])) * Math.sign(m.ex)));
  }
  // the review's cases: 390, Fed buys, 10%: labels +1,000 reserves, 1,000, 900 -> shown 1,900 + later 8,100
  const a = model.street('buyBank', 0.1, 1000, 3);
  assert.deepEqual([a.shown, a.later, a.total], [1900, 8100, 10000]);
  const b = model.street('cash', 0.1, 1000, 5);
  assert.deepEqual([b.shown, b.later], [900 + 810 + 729 + 656, 9000 - 3095]);
});

test('adas-lab growth: "which other change also shifts LRAS" never offers an arguable long-run shifter (recheck N2)', async () => {
  const { ARGUABLE } = await import('../lib/apmacro-tool-checks/adas-lab.mjs');
  const { M, model } = runtime('adas-lab');
  const D = JSON.parse(readFileSync(join(ROOT, 'macroeconomics', 'data', 'tools', 'adas-lab.json'), 'utf8'));
  const ctx = D.contexts.find(c => c.types.includes('growth'));
  const seen = new Set();
  for (let i = 0; i < N; i++) {
    const s = model.generate(M.rng(1000 + i * 7919), ctx, 'growth').steps.find(x => x.key === 'also');
    s.ids.forEach(id => seen.add(id));
    for (const id of s.ids) assert.ok(!ARGUABLE.includes(id), `seed ${i}: "${id}" offered`);
  }
  assert.ok(!seen.has('tax-cut') && !seen.has('tax-up'));
  assert.ok(seen.size >= 20, `${seen.size} distinct options`);
});

