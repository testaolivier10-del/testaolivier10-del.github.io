/* AP® Human Geography lean group 2, review fixes (docs/tools-v2-reviews/hug2-review-2026-12-23.md):
   - M1: the epidemiological transition's assumptions no longer say medicine decides the stage; "getting richer moves a
     country through the stages" is keyed by its own cases (Sri Lanka, Costa Rica).
   - M2: Paris is gone from Hoyt; Houston is the Explore fail (several job centers, keyed to one main center).
   - M3: Lagos's business districts are far apart, not "three".
   - M4: Map reader's travel time lines close around the capital (0 at the star, rising outward), in Explore; the drill's
     straight lines show a variable that can run across the country (rainfall, frost, temperature), never travel time.
   - Where it fails depth: 8 cases a model, every assumption keyed by at least two, at least half real and dated, and
     every assumption keyed in the generated problems.
   - The six undrawn models: 300 distinct problems and 12 answer sets each, keys balanced in length.
   - No key at a fixed position: in every step whose options keep their order, no option position holds the key in
     more than 60% of problems. The pattern slip keys more than one wording.
   - Key length: the key is the only longest or the only shortest option at most 40% of the time (the six undrawn
     models; the drawn ones and Map reader in aphug-tool-hug2.test.mjs). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/aphug-tool-checks/_shared.mjs';
import { ROOT } from '../lib/aphug-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'human-geography', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const keyed = s => s.kind === 'choice' ? s.options[s.correct] : s.kind === 'model' ? JSON.stringify(s.model.key) : JSON.stringify(s.cell && s.cell.answer);
const mr = () => { const r = runtime('map-reader'), b = {}; for (const id of ['country-a', 'world', 'metro', 'sub-saharan-africa', 'europe', 'latin-america', 'south-asia']) b[id] = JSON.parse(readFileSync(join(ROOT, 'human-geography', 'figures', 'base', `${id}.json`), 'utf8')); r.model.setBases(b); return { ...r, bases: b }; };
const ctxOf = (d, id) => d.contexts.find(c => c.id === id);
function lengthShare(problems) {
  const out = {};
  for (const p of problems) for (const s of p.steps) {
    // a fixed list of category names (the same options every time, in order) cannot cue the key by its length
    if (s.kind !== 'choice' || s.fixed || s.options.length < 3 || s.options.every(o => plain(o).trim().split(/\s+/).length <= 2)) continue;
    const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L), o = out[s.key] || (out[s.key] = { n: 0, long: 0, short: 0 });
    o.n++; if (k === mx && L.filter(x => x === mx).length === 1) o.long++; if (k === mn && L.filter(x => x === mn).length === 1) o.short++;
  }
  return out;
}

test('M1: no assumption says medicine decides the stage; wealth is keyed by its own cases', () => {
  const E = ctxOf(data('model-studio'), 'epidemiological').fails;
  assert.ok(!E.assume.some(a => /medicine/i.test(a)), 'no "medicine decides" assumption');
  assert.ok(!/medicine/i.test(E.tags.join(' ')), 'no "medicine" tag');
  const w = E.assume.findIndex(a => /richer/i.test(a));
  assert.ok(w >= 0, 'the wealth assumption is listed');
  for (const id of ['srilanka', 'costarica']) assert.equal(E.cases.find(c => c.id === id).breaks, w, `${id} keys the wealth assumption`);
  // COVID and HIV key the comeback assumption, not the wealth one
  for (const id of ['covid', 'hiv']) assert.ok(/come back/.test(E.assume[E.cases.find(c => c.id === id).breaks]), id);
});

test('M2 and M3: Hoyt fails at Houston, not Paris; Lagos has districts far apart', () => {
  const d = data('model-studio'), H = ctxOf(d, 'hoyt'), A = ctxOf(d, 'african');
  assert.ok(!H.fails.cases.some(c => /Paris/.test(c.text)), 'no Paris case');
  assert.ok(!JSON.stringify(H.explore).includes('Paris'), 'no Paris on the picture');
  assert.match(H.explore.fail.place, /Houston/);
  assert.equal(H.fails.assume[H.fails.cases.find(c => c.id === 'houston').breaks], 'The city has one main center');
  const lagos = A.fails.cases.find(c => c.id === 'lagos');
  assert.match(lagos.text, /far apart/); assert.ok(!/each act as business districts/.test(lagos.text));
  assert.ok(A.explore.fail.c.includes('districts far apart'));
});

test('M4: travel time lines close around the capital; the drill draws no travel time across the country', () => {
  const { M, model, Map, bases } = mr(), x = model.exploreSpec('country-a', 'isoline', {}), c = model.CAP_STAR, L = x.spec.isolines.lines;
  assert.match(x.spec.isolines.unit, /hours of travel to the capital/);
  assert.equal(Map.check(x.spec, bases['country-a']).length, 0, 'the explore isoline map passes ApHugMap.check');
  const dist = q => Math.hypot(q[0] - c[0], q[1] - c[1]);
  L.forEach((l, i) => {
    const a = l.points[0], z = l.points[l.points.length - 1];
    assert.ok(Math.hypot(a[0] - z[0], a[1] - z[1]) < 0.5, `line ${l.value} h is closed`);
    // the line goes all the way round the star
    let turn = 0; for (let j = 1; j < l.points.length; j++) { const p = l.points[j - 1], q = l.points[j]; let da = Math.atan2(q[1] - c[1], q[0] - c[0]) - Math.atan2(p[1] - c[1], p[0] - c[0]); da = (da + 3 * Math.PI) % (2 * Math.PI) - Math.PI; turn += da; }
    assert.ok(Math.abs(Math.abs(turn) - 2 * Math.PI) < 0.01, `line ${l.value} h circles the capital`);
    if (i) { assert.ok(l.value > L[i - 1].value, 'values rise outward'); l.points.forEach((q, j) => assert.ok(dist(q) > dist(L[i - 1].points[j]), `the ${l.value} h line lies outside the ${L[i - 1].value} h line`)); }
  });
  // closer together where roads are poor: the west gap is narrower than the east gap
  const at = (l, deg) => l.points[Math.round(deg / 6)];
  assert.ok(dist(at(L[1], 180)) - dist(at(L[0], 180)) < dist(at(L[1], 0)) - dist(at(L[0], 0)), 'lines closer together in the west');
  const d = data('map-reader');
  for (const c2 of d.contexts.filter(q => q.types.includes('isoline'))) for (let s = 1; s <= 300; s++) {
    const p = model.generate(M.rng(s), c2, 'isoline');
    assert.ok(!/travel time|hours of travel/i.test(p.text + JSON.stringify(p.figure)), `seed ${s}: no travel time on straight lines`);
  }
});

test('where it fails: 8 cases a model, every assumption keyed, half real and dated, no repeat of the apply case', () => {
  const { M, model } = runtime('model-studio'), d = data('model-studio');
  for (const c of d.contexts.filter(x => x.fails)) {
    const F = c.fails;
    assert.ok(F.cases.length >= 8, `${c.id}: ${F.cases.length} cases`);
    for (let i = 0; i < 4; i++) assert.ok(F.cases.filter(x => x.breaks === i).length >= 2, `${c.id}: assumption ${i} keyed by two cases`);
    const real = F.cases.filter(x => !/invented/i.test(x.text) && /\b1[6-9]\d\d|\b20\d\d/.test(x.text)).length;
    assert.ok(real * 2 >= F.cases.length, `${c.id}: ${real} real and dated`);
    const keyedSeen = new Set();
    for (let s = 1; s <= 600; s++) {
      const p = model.generate(M.rng(s), c, c.types[0]), lim = p.steps.find(x => x.key === 'limits');
      if (!lim.caseId) continue;
      keyedSeen.add(lim.options[lim.correct]);
      const cs = F.cases.find(x => x.id === lim.caseId), applyText = p.steps.filter(x => x.key === 'apply').map(x => plain(x.label)).join(' ');
      for (const w of cs.clash || []) assert.ok(!applyText.includes(w), `${c.id} seed ${s}: case ${cs.id} repeats the apply case (${w})`);
    }
    assert.equal(keyedSeen.size, 4, `${c.id}: every assumption is keyed in practice`);
  }
});

test('the six undrawn models: 300 problems, 12 answer sets, balanced keys', () => {
  const { M, model } = runtime('model-studio'), d = data('model-studio');
  for (const id of ['malthus', 'diffusion', 'boundaries', 'galactic', 'bid-rent', 'rank-size']) {
    const c = ctxOf(d, id), probs = new Set(), ans = new Set(), list = [];
    for (let s = 1; s <= 1200; s++) {
      const p = model.generate(M.rng(s), c, c.types[0]);
      probs.add(JSON.stringify(p.steps[0].model.pieces.map(x => x.text).sort()) + JSON.stringify(p.apply.fig || '') + p.steps.slice(1).map(x => plain(x.label) + (x.options || []).slice().sort().join('/')).join('|'));
      ans.add(p.steps.slice(1).map(keyed).join('|'));
      if (list.length < 600) list.push(p);
    }
    if (process.env.DEPTH_LOG) console.log(`model-studio ${id}: ${probs.size} problems, ${ans.size} answer sets`);
    assert.ok(probs.size >= 300, `${id}: ${probs.size} problems (floor 300)`);
    assert.ok(ans.size >= 12, `${id}: ${ans.size} answer sets (floor 12)`);
    for (const [k, o] of Object.entries(lengthShare(list))) { assert.ok(o.long / o.n <= 0.4, `${id} ${k}: key longest ${Math.round(100 * o.long / o.n)}%`); assert.ok(o.short / o.n <= 0.4, `${id} ${k}: key shortest ${Math.round(100 * o.short / o.n)}%`); }
  }
});

test('no key at a fixed position, and the pattern slip has more than one key wording', () => {
  const pos = {};
  const add = (tool, p) => { for (const s of p.steps) if (s.kind === 'choice' && s.fixed && s.options.length >= 3) { const k = tool + ' ' + s.key + ' (' + s.options.length + ')', o = pos[k] || (pos[k] = { n: 0, at: {} }); o.n++; o.at[s.correct] = (o.at[s.correct] || 0) + 1; } };
  const R = mr(), dm = data('map-reader'), slip = new Set();
  for (const c of dm.contexts) for (const t of c.types) for (let s = 1; s <= 300; s++) { const p = R.model.generate(R.M.rng(s), c, t); add('map-reader ' + t, p); const sl = p.steps.find(x => x.key === 'slip'); if (sl) slip.add(sl.options[sl.correct]); }
  const S = runtime('model-studio'), ds = data('model-studio');
  for (const c of ds.contexts) for (let s = 1; s <= 300; s++) add('model-studio ' + c.id, S.model.generate(S.M.rng(s), c, c.types[0]));
  for (const [k, o] of Object.entries(pos)) { const top = Math.max(...Object.values(o.at)); assert.ok(top / o.n <= 0.6, `${k}: the key sits at one position in ${Math.round(100 * top / o.n)}% of ${o.n}`); }
  assert.ok(slip.size >= 3, `pattern slip: ${slip.size} key wordings`);
});

test('projections: at least half of Mercator problems are a pair Mercator flips; no outline far off its true area', () => {
  const { M, model } = mr(), c = data('map-reader').contexts.find(x => x.id === 'projection-world');
  let n = 0, flip = 0;
  for (let s = 1; s <= 800; s++) { const g = model.generate(M.rng(s), c, 'projection').given; if (g.proj !== 'mercator') continue; n++; if ((g.look > 1) !== (g.real > 1)) flip++; }
  assert.ok(flip * 2 >= n, `${flip} of ${n} Mercator problems flip`);
  for (let s = 1; s <= 400; s++) { const g = model.generate(M.rng(s), c, 'projection').given; assert.ok(!['saudi-arabia', 'somalia'].includes(g.b), `seed ${s}: ${g.b}`); }
});

test('recheck: the diffusion generator never calls the Capital Region rural; the DTM "numbers" case has one key', () => {
  const { M, model } = runtime('model-studio'), d = data('model-studio'), c = ctxOf(d, 'diffusion');
  let n = 0;
  for (let s = 1; s <= 1200; s++) {
    const p = model.generate(M.rng(s), c, 'diffusion');
    if (p.apply.gen !== 'diffusion') continue;
    const st = p.steps.find(x => x.key === 'apply'), t = plain(st.label);
    assert.ok(!/rural Capital Region/.test(t), `seed ${s}: the capital called rural`);
    if (p.apply.given.type === 'hierarchical') { n++; assert.notEqual(p.apply.given.last, 'capital', `seed ${s}`); }
    assert.ok(!/ (appears|starts) .* (appears|starts)/.test(t) && !/rentals appears/.test(t), `seed ${s}: grammar`);
    assert.ok(!/to (farmer|neighbor) starts/.test(t), `seed ${s}: the comma after the trait`);
  }
  assert.ok(n > 50, `${n} hierarchical problems`);
  // DTM "numbers": births stay above deaths, so it breaks only "deaths fall first", not "ends with low, even rates"
  const D = ctxOf(d, 'dtm').fails, num = D.cases.find(x => x.id === 'numbers'), m = /from (\d+) to (\d+) per 1,000.*near (\d+)/.exec(num.text);
  assert.ok(m, 'numbers text reads its rates');
  assert.ok(+m[2] > +m[3], `the birth rate (${m[2]}) stays above the death rate (${m[3]})`);
  assert.equal(num.breaks, 0);
  // the authored 49th parallel item offers no type the line could also be
  const b = ctxOf(d, 'boundaries').apply.pool.find(x => /49th parallel/.test(x.q));
  assert.ok(!b.wrong.some(w => w.t === 'Superimposed'));
});
