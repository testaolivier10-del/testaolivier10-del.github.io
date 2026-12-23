/* AP® Psychology tools v2 practice depth, lean group 2 (Article analysis studio, Evidence builder, Sensation), as
   scripts/test/appsych-tool-depth.test.mjs does for group 1 (docs/tools-v2-builder-brief.md "Depth, not just breadth").
   For every kind of problem: the distinct problems (story text, data, figure and step labels, never the order of the
   options) and the distinct keyed answer sets over 1,200 seeds a context, against the floors in each tool's brief
   ("Pool sizes"); for the category kinds, the distinct scenes behind the text, per category; and the key not given away
   by its length (the longest option at most 40% of the time). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { ROOT } from '../lib/appsych-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', `${slug}.json`), 'utf8'));
const ans = s => s.kind === 'choice' ? s.options[s.correct] : s.cell ? String(Math.round(s.cell.answer * 100) / 100) : '';
function pool(slug, type, seeds = 1200, ctxTypes = c => c.types) {
  const { M, model } = runtime(slug), d = data(slug), P = new Set(), A = new Set();
  for (const c of d.contexts.filter(c => (ctxTypes(c) || [type]).includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type);
    P.add(c.id + '|' + JSON.stringify([p.text, p.figure || null, p.built ? [p.built.title, p.built.participants, p.built.dv, p.built.ethics] : null, p.study || p.nums || null, p.steps.map(x => x.key + ':' + x.label)]));
    A.add(JSON.stringify(p.steps.map(ans)));
  }
  return { problems: P.size, answers: A.size };
}
function floors(slug, list, ctxTypes) {
  for (const [type, fp, fa] of list) {
    const n = pool(slug, type, 1200, ctxTypes);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${n.problems} problems (floor ${fp}), ${n.answers} answer sets (floor ${fa})`);
    assert.ok(n.problems >= fp, `${slug} ${type}: ${n.problems} distinct problems (floor ${fp})`);
    assert.ok(n.answers >= fa, `${slug} ${type}: ${n.answers} distinct answer sets (floor ${fa})`);
  }
}
test('sensation: every kind has its pool', () => floors('sensation', [
  // review 2026-12-23 (M4): hearing 40, Gestalt 40, vision 60, depth 49; adaptation 6 keys once M1 took the vision
  // scenes out of it (adaptation, habituation, phantom limb, gate control, place, frequency)
  ['sdt', 2400, 360], ['threshold', 1300, 10], ['weber', 800, 120], ['afterimage', 1600, 30], ['adapt', 40, 6], ['vision', 60, 4], ['hearing', 40, 2], ['depth', 49, 7], ['gestalt', 40, 4]
]));
test('article studio: every kind has its pool', () => floors('article-studio', [
  ['full', 6000, 5000], ['design', 3000, 33], ['results', 6000, 4000], ['ethics', 3000, 120]
], () => ['full', 'design', 'results', 'ethics']));
test('evidence builder: every kind has its pool', () => floors('evidence-builder', [
  ['full', 6000, 600], ['evidence', 6000, 3000], ['reasoning', 6000, 300]
], () => ['full', 'evidence', 'reasoning']));
/* Category kinds count scenes, not names: the distinct scenes 1,200 seeds reach for each answer. */
function scenes(slug, type, field, key) {
  const { M, model } = runtime(slug), d = data(slug), by = {};
  for (const c of d.contexts.filter(c => (c.types || []).includes(type))) for (let s = 1; s <= 1200; s++) {
    const g = model.generate(M.rng(s), c, type).given; (by[g[key]] = by[g[key]] || new Set()).add(g[field]);
  }
  return by;
}
test('sensation: category kinds have several scenes per answer', () => {
  for (const [type, field, key, per] of [['depth', 'scene', 'cue', 7], ['gestalt', 'scene', 'law', 10], ['vision', 'case', 'key', 15], ['hearing', 'case', 'key', 20], ['afterimage', 'shape', 'color', 8]]) {
    const by = scenes('sensation', type, field, key);
    if (process.env.DEPTH_LOG) console.log(`sensation ${type}: ` + Object.entries(by).map(([k, v]) => k + ' ' + v.size).join(', '));
    for (const [k, v] of Object.entries(by)) assert.ok(v.size >= per, `sensation ${type}: ${k} has ${v.size} scenes (floor ${per})`);
  }
  const { M, model } = runtime('sensation'), d = data('sensation'), kinds = {};
  for (let s = 1; s <= 2400; s++) { const g = model.generate(M.rng(s), d.contexts.find(c => c.id === 'everyday-senses'), 'adapt').given; (kinds[g.kind || g.key] = kinds[g.kind || g.key] || new Set()).add(g.case); }
  assert.ok(kinds.adapt.size >= 12 && kinds.habituate.size >= 12, `adaptation ${kinds.adapt.size}, habituation ${kinds.habituate.size} scenes (floor 12 each)`);
});
test('article studio: the factory gives many different studies, designs and operational definitions', () => {
  const { M, model } = runtime('article-studio'), d = data('article-studio'), tpl = new Set(), designs = {}, dvs = new Set();
  for (const c of d.contexts.filter(c => c.factory)) for (let s = 1; s <= 1200; s++) {
    const p = model.generate(M.rng(s), c, 'design'); tpl.add(p.given.tpl); designs[p.built.method] = (designs[p.built.method] || 0) + 1; dvs.add(p.built.dv.what);
  }
  if (process.env.DEPTH_LOG) console.log(`article studio factory: ${tpl.size} template-designs, ${dvs.size} operational definitions, designs ${JSON.stringify(designs)}`);
  assert.ok(tpl.size >= 22, `${tpl.size} template and design pairs`);
  assert.ok(dvs.size >= 20, `${dvs.size} operational definitions`);
  for (const m of ['experiment', 'correlational', 'naturalistic']) assert.ok(designs[m] >= 60, `${m}: ${designs[m]} problems`);
});
test('evidence builder: every question deals many different source sets', () => {
  const { M, model } = runtime('evidence-builder'), d = data('evidence-builder');
  for (const c of d.contexts) { const set = new Set(); for (let s = 1; s <= 600; s++) set.add(model.generate(M.rng(s), c, 'full').given.dealt); assert.ok(set.size >= 24, `${c.id}: ${set.size} dealt orders`); assert.ok(c.pool.length >= 5, `${c.id}: a pool of five`); }
  assert.ok(d.contexts.length >= 12, 'twelve questions (review 2026-12-23: 12 to 15)');
});
test('lean group 2: the right option is not usually the longest one', () => {
  for (const slug of ['sensation', 'article-studio', 'evidence-builder']) {
    const { M, model } = runtime(slug), d = data(slug);
    let longest = 0, all = 0;
    for (const c of d.contexts) for (const t of c.types || model.TYPES) for (let s = 1; s <= 200; s++) {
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

/* Review fixes (docs/tools-v2-reviews/psych2-review-2026-12-23.md). M4's floors are in the two sensation tests above. */
test('review M1: no vision scene in the adaptation kind offers a cell and a theory that are both right', () => {
  const { M, model } = runtime('sensation'), d = data('sensation');
  const CELL = ['Rods', 'Cones'], THEORY = ['Young-Helmholtz trichromatic theory', 'Trichromatic theory', 'Opponent-process theory'];
  let n = 0;
  for (const c of d.contexts.filter(c => (c.types || []).includes('adapt'))) for (let s = 1; s <= 4000; s++) {
    const p = model.generate(M.rng(s), c, 'adapt'), g = p.given; n++;
    assert.ok(!model.VISION.includes(g.key), `${c.id} seed ${s}: vision scene ${g.case} in the adaptation kind`);
    for (const st of p.steps) if (st.kind === 'choice') assert.ok(!(st.options.some(o => CELL.includes(o)) && st.options.some(o => THEORY.includes(o))), `${c.id} seed ${s}: a cell and a color theory offered together`);
  }
  assert.ok(n >= 4000);
  // and in the vision kind, a step offers cells only or theories only
  for (const c of d.contexts.filter(c => (c.types || []).includes('vision'))) for (let s = 1; s <= 2000; s++) {
    const st = model.generate(M.rng(s), c, 'vision').steps[0];
    assert.ok(!(st.options.some(o => CELL.includes(o)) && st.options.some(o => /theory/i.test(o))), `vision seed ${s}: a cell beside a theory`);
  }
});
test('review M2: every evidence source measures what each claim it is keyed to support is about', () => {
  const d = data('evidence-builder');
  for (const c of d.contexts) {
    const claims = Object.fromEntries(c.claims.map(x => [x.id, x]));
    for (const cl of c.claims.filter(x => x.defensible)) assert.ok(Array.isArray(cl.measures) && cl.measures.length, `${c.id} ${cl.id}: no measures`);
    for (const s of c.pool) {
      assert.ok(typeof s.measure === 'string' && s.measure, `${c.id} ${s.id}: no measure`);
      for (const id of s.supports) { const cl = claims[id]; assert.ok(cl && cl.defensible, `${c.id} ${s.id}: supports ${id}, not a defensible claim`); assert.ok(cl.measures.includes(s.measure), `${c.id} ${s.id} measured ${s.measure}, but claim ${id} is about ${cl.measures.join(' or ')}`); }
    }
  }
  // the camper on the climbing wall: a behavior, not a belief rating
  const s4 = d.contexts.find(c => c.id === 'watching-others').pool.find(s => s.id === 's4');
  assert.equal(s4.measure, 'behavior'); assert.ok(!/rated|sure|confiden/i.test(s4.ev + s4.res + s4.axis), 'the climbing-wall source still measures a rating');
});
test('review M3: Part E keys cannot be found from verdict counts (thousands of seeds)', () => {
  const { M, model } = runtime('article-studio'), d = data('article-studio');
  const vOf = o => o.split(':')[0], pat = {};
  let n = 0, noPop = 0;
  for (const c of d.contexts) for (let s = 1; s <= 600; s++) for (const t of ['full', 'ethics']) {
    const pr = model.generate(M.rng(s), c, t), st = pr.steps.find(x => x.key === 'gen'); n++;
    // second recheck: the key is not picked out as the only option without the population phrase
    const pop = String(pr.given.pop || '').toLowerCase(), lacks = st.options.map(o => !o.toLowerCase().includes(pop));
    if (pop && lacks[st.correct] && lacks.filter(Boolean).length === 1) noPop++;
    const V = st.options.map(vOf), kv = V[st.correct], reason = st.options[st.correct].slice(kv.length);
    assert.ok(V.filter(v => v === kv).length >= 2, `${c.id} ${t} seed ${s}: the key's verdict ${kv} is the only one`);
    assert.ok(st.options.every((o, i) => i === st.correct || !o.endsWith(reason)), `${c.id} ${t} seed ${s}: another option repeats the key's reason`);
    const key = V.slice().sort().join(','); (pat[key] = pat[key] || { n: 0, by: {} }).n++; pat[key].by[kv] = (pat[key].by[kv] || 0) + 1;
  }
  assert.ok(n >= 6000, `${n} problems scanned`);
  if (process.env.CUE_LOG) console.log("noPop", noPop / n);
  assert.ok(noPop / n <= 0.25, `the key is the only option without the population phrase ${(100 * noPop / n).toFixed(0)}% of the time`);
  // the best guess that sees only the verdicts: pick the likeliest verdict for the pattern, then one option with it
  let hit = 0;
  for (const [k, p] of Object.entries(pat)) { const V = k.split(','); hit += Math.max(...Object.entries(p.by).map(([v, m]) => m / V.filter(x => x === v).length)); }
  assert.ok(hit / n <= 0.5, `verdict counting finds the key ${(100 * hit / n).toFixed(0)}% of the time`);
});
test('review: per step, the key is the only longest option at most 40% of the time', () => {
  for (const slug of ['sensation', 'article-studio', 'evidence-builder']) {
    const { M, model } = runtime(slug), d = data(slug), by = {};
    for (const c of d.contexts) for (const t of c.types || model.TYPES) for (let s = 1; s <= 200; s++) for (const x of model.generate(M.rng(s), c, t).steps) {
      if (x.kind !== 'choice' || x.options.length < 3) continue;
      const L = x.options.map(o => o.replace(/<[^>]+>/g, '').length), k = x.key; by[k] = by[k] || [0, 0]; by[k][1]++;
      if (L[x.correct] === Math.max(...L) && L.filter(l => l === L[x.correct]).length === 1) by[k][0]++;
    }
    for (const [k, [a, n]] of Object.entries(by)) assert.ok(a / n <= 0.4, `${slug} ${k}: the key is the only longest option ${(100 * a / n).toFixed(0)}% of the time`);
  }
});
/* Review recheck (2026-12-23): no second right answer among the wrong options of the evidence builder. A concept
   offered as wrong for a source in B(ii) never links another source that measured the same thing (by the links data)
   unless the data says why it still does not fit this source (offFor), and is never one the data marks too close to
   call (notOffered); a source offered as not backing the claim in B(i) never measured what the claim is about unless
   the data says why (against). In both cases the feedback is then that source-specific reason, not the general one. */
test('review recheck: B(ii) wrong concepts and B(i) wrong sources are wrong for that source, and say why', () => {
  const { M, model } = runtime('evidence-builder'), d = data('evidence-builder');
  for (const c of d.contexts) {
    const P = Object.fromEntries(c.pool.map(s => [s.id, s]));
    for (const k of c.concepts) for (const [sid, why] of Object.entries(k.offFor || {})) assert.ok(P[sid] && !k.links[sid] && why.length > 30, `${c.id} ${k.id}: offFor ${sid}`);
    for (const s of c.pool) for (const [cid, why] of Object.entries(s.against || {})) assert.ok(!s.supports.includes(cid) && why.length > 20, `${c.id} ${s.id}: against ${cid}`);
    for (let seed = 1; seed <= 1500; seed++) for (const t of ['full', 'reasoning', 'evidence']) {
      const p = model.generate(M.rng(seed), c, t), q = p.built, g = p.given;
      const conB = p.steps.find(x => x.key === 'conB');
      if (conB) for (let i = 0; i < conB.options.length; i++) {
        if (i === conB.correct) continue;
        const k = c.concepts.find(x => x.name.toLowerCase() === conB.options[i].toLowerCase()); if (!k) continue; // a restricted word
        const s = q.sources[g.b], same = Object.keys(k.links).some(id => P[id].measure === s.measure);
        assert.ok(!k.links[s.id], `${c.id} seed ${seed}: ${k.id} links ${s.id} but is offered as wrong`);
        assert.ok(!(k.notOffered || []).includes(s.id), `${c.id} seed ${seed}: ${k.id} is not to be offered for ${s.id}`);
        if (same) { assert.ok(k.offFor && k.offFor[s.id], `${c.id} seed ${seed}: ${k.id} explains other ${s.measure} sources and is offered as wrong for ${s.id} with no reason`); assert.ok(conB.why[i].includes(k.offFor[s.id]), `${c.id} seed ${seed}: feedback for ${k.id} on ${s.id} is not its own reason`); }
      }
      const evB = p.steps.find(x => x.key === 'evB'), cl = c.claims.find(x => x.id === g.claim);
      if (evB) for (let i = 0; i < evB.options.length; i++) {
        const m = /does not support your claim/.test(evB.why[i]) && evB.options[i].match(/^According to Source (\d)/); if (!m) continue;
        const s = q.sources[+m[1] - 1];
        assert.ok(!s.supports.includes(cl.id), `${c.id} seed ${seed}: ${s.id} backs ${cl.id} but is offered as not backing it`);
        if (cl.measures.includes(s.measure)) assert.ok(s.against && s.against[cl.id] && evB.why[i].includes(s.against[cl.id]), `${c.id} seed ${seed}: ${s.id} measured what ${cl.id} is about and is offered as not backing it with no reason`);
      }
    }
    // every source still has a wrong concept to offer
    for (const s of c.pool) assert.ok(c.concepts.some(k => !k.links[s.id] && !(k.notOffered || []).includes(s.id) && ((k.offFor || {})[s.id] || !Object.keys(k.links).some(id => P[id].measure === s.measure))), `${c.id} ${s.id}: no wrong concept left to offer`);
  }
});
