/* Review fixes for AP® Human Geography lean group 1 (docs/tools-v2-reviews/hug1-review-2026-12-23.md): one test per
   must fix (M1 to M6), the option cue scan over every choice step of Scale lab, Population lab and Diffusion lab (the
   key is not picked out by length), and the should fixes that live in the models (sex ratio range, brackets that add
   to 100, mixed diffusion wording, deeper kinds of migration). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/aphug-tool-checks/_shared.mjs';
import { bases } from '../lib/aphug-tool-checks/scale-lab.mjs';
import { ROOT } from '../lib/aphug-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'human-geography', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const step = (p, k) => p.steps.find(s => s.key === k);
const right = s => s.options[s.correct];

test('M1 scale lab: "streets of one town" only where Explore shows streets on the larger map and not on the other', () => {
  const { M, model } = runtime('scale-lab'), c = data('scale-lab').contexts.find(x => x.types.includes('mapscale'));
  let streets = 0, detail = 0;
  for (let s = 1; s <= 4000; s++) {
    const p = model.generate(M.rng(s), c, 'mapscale'), d = step(p, 'detail'), lo = Math.min(p.m1, p.m2), hi = Math.max(p.m1, p.m2);
    if (/streets/.test(d.label)) {
      streets++;
      assert.match(model.showsAt(lo), /street|house/, `seed ${s}: 1:${lo}`);
      assert.doesNotMatch(model.showsAt(hi), /street|house/, `seed ${s}: 1:${hi}`);
      assert.equal(d.correct, p.m1 < p.m2 ? 0 : 1);
      assert.ok(d.why[d.correct].includes(model.showsAt(lo)), 'the why uses Explore\'s words');
    } else if (/more detail/.test(d.label)) { detail++; assert.equal(d.correct, p.m1 < p.m2 ? 0 : 1); }
  }
  assert.ok(streets > 100 && detail > 100, `${streets} streets asks, ${detail} detail asks`);
  // seed 7919's pair from the review: 1:250,000 against 1:200,000 never asks about streets
  assert.doesNotMatch(model.showsAt(200000), /street|house/);
  // the "?" ladder's words are Explore's words
  for (const l of model.ladder()) if (l.denom <= 5000000) assert.equal(l.what, model.showsAt(l.denom), `ladder 1:${l.denom}`);
});

test('M2 scale lab: the link key is not the longest sentence, and only the key ends at the effect', () => {
  const { M, model } = runtime('scale-lab'), chains = data('scale-lab').contexts.filter(x => x.types.includes('chain'));
  let n = 0, longest = 0;
  for (const c of chains) for (const [i, j] of model.pairs(c.chain)) for (let s = 1; s <= 30; s++) {
    const p = model.generate(M.rng(s * 31 + i * 7 + j), c, 'chain'), lk = step(p, 'link'), L = lk.options.map(o => o.length), mx = Math.max(...L);
    if (p.pair[0] !== i || p.pair[1] !== j) continue;
    n++;
    const ties = L.filter(x => x === mx).length;
    if (L[lk.correct] === mx) longest += 1 / ties;
    assert.equal(lk.options.filter(o => o.endsWith(c.chain.steps[j - 1] + '.')).length, 1, `${c.id} ${i}-${j}`);
    assert.ok(!lk.options.some(o => /map scale/.test(o)), 'no stock map scale sentence');
    assert.ok(lk.options.filter(o => o.length < 0.7 * right(lk).length).length <= 1, `${c.id} ${i}-${j}: at most one short sentence`);
  }
  assert.ok(n > 50);
  assert.ok(longest / n <= 0.4, `the key is the longest in ${(100 * longest / n).toFixed(0)}% of problems`);
});

test('M3 population lab: on the road the stage tag and the RNI sign agree at every position, and with the drill\'s rule', () => {
  const { model, Calc } = runtime('population-lab');
  for (let s = 0.6; s <= 5.4 + 1e-9; s += 0.01) {
    const r = model.roadAt(s);
    assert.equal(r.stage, Calc.transitionStage({ cbr: r.b, cdr: r.d }).stage, `s ${s.toFixed(2)}`);
    assert.equal(r.stage === 5, r.rni < 0, `s ${s.toFixed(2)}: stage ${r.stage} with RNI ${r.rni}`);
  }
  // the review's case: s = 4.45 is no longer "Stage 4" with deaths above births
  const r = model.roadAt(4.45); assert.ok(r.stage === 4 && r.b >= r.d, `4.45: stage ${r.stage}, ${r.b}/${r.d}`);
  // stages run in order along the road, and each change is near a band edge (should fix 14)
  assert.equal(model.EDGES.length, 6);
  model.EDGES.slice(1, 5).forEach((e, k) => assert.ok(Math.abs(e - (k + 1.5)) < 0.06, `edge ${k + 1}/${k + 2} at ${e}`));
  // stage 4's tag "low and close": the printed gap at its start is small
  const st4 = model.roadAt(model.EDGES[3] + 0.01); assert.ok(st4.b - st4.d <= 4, `stage 4 starts at ${st4.b}/${st4.d}`);
});

test('M4 population lab: a generation that reaches 65 is retiring, not needing jobs', () => {
  const { model } = runtime('population-lab');
  for (const kind of ['boom', 'notch']) for (let lo = 0; lo <= 80; lo++) {
    const g = model.genNeed(lo, kind), hi = lo + 9;
    if (hi >= 65) { assert.equal(g.life, 'old'); assert.doesNotMatch(g.text, /jobs|workers/, `${kind} ${lo} to ${hi}: ${g.text}`); }
    if (hi >= 65 && lo < 65) assert.match(g.text, kind === 'boom' ? /many retiring/ : /fewer retiring/);
  }
  assert.equal(model.genNeed(60, 'boom').text, 'many retiring: more pensions and care');
  // the page reads the cause line from genNeed
  assert.match(readFileSync(join(ROOT, 'human-geography', 'assets', 'tools', 'population-lab.js'), 'utf8'), /A\.genNeed\(lo, st\.kind\)/);
});

test('M5 diffusion lab: a step migration case never offers rural-to-urban, nor the other way', () => {
  const { M, model } = runtime('diffusion-lab'), c = data('diffusion-lab').contexts.find(x => x.types.includes('kinds'));
  let step5 = 0, rural = 0;
  for (let s = 1; s <= 3000; s++) {
    const p = model.generate(M.rng(s), c, 'kinds'), o = step(p, 'kind').options;
    if (p.given.kind === 'step') { step5++; assert.ok(!o.includes('Rural-to-urban migration'), `seed ${s}`); }
    if (p.given.kind === 'rural') { rural++; assert.ok(!o.includes('Step migration'), `seed ${s}`); }
  }
  assert.ok(step5 > 100 && rural > 100);
});

test('M6 diffusion lab: every environmental factor is about climate, water, soil or hazards, not land for money', () => {
  const { model } = runtime('diffusion-lab');
  for (const role of Object.keys(model.FACTORS)) for (const f of model.FACTORS[role]) {
    if (f.k === 'environmental') assert.doesNotMatch(f.t, /farmland|job|pay|rent|cheap/i, f.t);
  }
  assert.ok(model.FACTORS.opportunity.some(f => f.k === 'environmental' && /rains|wells/.test(f.t)));
});

/* The option cue scan: every choice step whose options are shuffled (not a fixed list such as the four scales),
   over every context and type of the three tools. Options within 5% of the longest (or shortest) count as tied; the
   key is not the longest, nor the shortest, in more than 40% of problems. */
test('every shuffled choice step of the three tools: the key is not systematically the longest or the shortest option', () => {
  const out = [];
  for (const slug of ['scale-lab', 'population-lab', 'diffusion-lab']) {
    const { M, model } = runtime(slug), d = data(slug), B = slug === 'scale-lab' ? bases() : undefined, st = {};
    for (const c of d.contexts) for (const t of c.types || []) for (let s = 1; s <= 200; s++) {
      const p = model.generate(M.rng(s * 7919 + 13), c, t, B);
      for (const x of p.steps) {
        if (x.kind !== 'choice' || x.fixed) continue;
        const k = `${slug} ${p.type || t}/${x.key}`, o = st[k] || (st[k] = { n: 0, L: 0, S: 0 });
        const L = x.options.map(v => plain(v).length), mx = Math.max(...L), mn = Math.min(...L);
        const tl = L.filter(v => v >= 0.95 * mx).length, ts = L.filter(v => v <= 1.05 * mn).length;
        o.n++; if (L[x.correct] >= 0.95 * mx) o.L += 1 / tl; if (L[x.correct] <= 1.05 * mn) o.S += 1 / ts;
      }
    }
    for (const [k, o] of Object.entries(st)) {
      if (process.env.CUE_LOG) console.log(k, (o.L / o.n).toFixed(2), (o.S / o.n).toFixed(2));
      if (o.L / o.n > 0.4) out.push(`${k}: key longest ${(100 * o.L / o.n).toFixed(0)}%`);
      if (o.S / o.n > 0.4) out.push(`${k}: key shortest ${(100 * o.S / o.n).toFixed(0)}%`);
    }
  }
  assert.deepEqual(out, []);
});

test('should fixes in the models: sex ratio range, brackets add to 100, one mixed diffusion wording, deeper kinds', () => {
  const P = runtime('population-lab'), pc = data('population-lab').contexts.find(x => x.types.includes('cohort'));
  const ratios = [];
  for (let s = 1; s <= 1500; s++) { const p = P.model.generate(P.M.rng(s), Object.assign({}, pc, { kinds: ['men'] }), 'cohort'); ratios.push(step(p, 'ratio').cell.answer); }
  assert.ok(Math.min(...ratios) < 140 && Math.max(...ratios) > 230, `sex ratios ${Math.min(...ratios).toFixed(0)} to ${Math.max(...ratios).toFixed(0)}`);
  for (const xs of [[44.4, 54.8, 1.6], [36.2, 60.3, 3.4], [33.33, 33.33, 33.34], [1, 1, 1]]) assert.equal(P.model.pct100(xs).reduce((a, b) => a + b, 0), 100);
  const D = runtime('diffusion-lab'), mc = data('diffusion-lab').contexts.find(x => x.types.includes('mixed'));
  for (let s = 1; s <= 200; s++) {
    const p = D.model.generate(D.M.rng(s), mc, 'mixed');
    assert.match(p.text, /arrows, if any, show people moving/);
    for (const w of step(p, 'mix').why) assert.doesNotMatch(w, /^Yes\. Right\./);
  }
  const per = {}; for (const sc of D.model.MSCENES) per[sc.k] = (per[sc.k] || 0) + 1;
  for (const k of Object.keys(D.model.MKINDS)) assert.ok(per[k] >= 4, `${k}: ${per[k]} scenes`);
  for (const sc of D.model.MSCENES.filter(x => x.k === 'transhumance')) assert.doesNotMatch(sc.t, /\{o\}|\{d\}/, 'transhumance names a hill province or none');
});
