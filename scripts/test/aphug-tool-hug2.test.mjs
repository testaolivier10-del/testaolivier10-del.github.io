/* AP® Human Geography lean group 2 (Model studio and Map reader, tools v2): the review rules learned in
   docs/tools-v2-reviews/hug1-review-2026-12-23.md, checked over generated problems.
   - Depth: every kind has a pool of genuinely different problems and answer sets (floors in the briefs,
     docs/tools-v2-aphug-{model-studio,map-reader}-brief.md, "Pool sizes"), and every category answer comes up.
   - Key length: in every choice step whose options are sentences (more than two words), the key is the only longest
     option in at most 40% of problems and the only shortest in at most 40%.
   - Where it fails: each case's key is the assumption it breaks, the four assumptions differ, and every case is used.
   - Read the map: the zone under A is the key (recomputed from the drawing's zones), and every zone is asked.
   - Projections: equal-area drawings give Africa about 14 times Greenland; Mercator draws them about equal. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/aphug-tool-checks/_shared.mjs';
import { ROOT } from '../lib/aphug-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'human-geography', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const keyed = s => s.kind === 'choice' ? s.options[s.correct] : s.kind === 'model' ? JSON.stringify(s.model.key) : JSON.stringify(s.cell && s.cell.answer);
const mr = () => { const r = runtime('map-reader'), b = {}; for (const id of ['country-a', 'world', 'metro', 'sub-saharan-africa', 'europe', 'latin-america', 'south-asia']) b[id] = JSON.parse(readFileSync(join(ROOT, 'human-geography', 'figures', 'base', `${id}.json`), 'utf8')); r.model.setBases(b); return r; };
function lengths(problems, out) {
  for (const p of problems) for (const s of p.steps) {
    if (s.kind !== 'choice' || s.options.length < 3 || s.options.every(o => plain(o).trim().split(/\s+/).length <= 2)) continue;
    const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L);
    const o = out[s.key] || (out[s.key] = { n: 0, long: 0, short: 0 });
    o.n++; if (k === mx && L.filter(x => x === mx).length === 1) o.long++; if (k === mn && L.filter(x => x === mn).length === 1) o.short++;
  }
  return out;
}

test('map reader: every kind has its pool, and no key is the long or short one', () => {
  const { M, model } = mr(), d = data('map-reader');
  const FLOORS = { kind: [110, 6], legend: [250, 40], pattern: [200, 30], breaks: [250, 30], limits: [100, 8], isoline: [250, 20], projection: [150, 16], scale: [600, 40] };
  const byType = {};
  for (const c of d.contexts) for (const t of c.types) for (let s = 1; s <= 800; s++) {
    const p = model.generate(M.rng(s), c, t), b = byType[t] || (byType[t] = { probs: new Set(), ans: new Set(), last: new Set(), list: [] });
    b.probs.add(c.id + '|' + plain(p.text) + JSON.stringify(p.given) + JSON.stringify(p.figure) + p.steps.map(x => plain(x.label)).join('|'));
    b.ans.add(p.steps.map(keyed).join('|')); b.last.add(keyed(p.steps[p.steps.length - 1])); if (b.list.length < 400) b.list.push(p);
  }
  for (const [t, [fp, fa]] of Object.entries(FLOORS)) {
    const b = byType[t];
    if (process.env.DEPTH_LOG) console.log(`map-reader ${t}: ${b.probs.size} problems (floor ${fp}), ${b.ans.size} answer sets (floor ${fa})`);
    assert.ok(b.probs.size >= fp, `${t}: ${b.probs.size} problems (floor ${fp})`);
    assert.ok(b.ans.size >= fa, `${t}: ${b.ans.size} answer sets (floor ${fa})`);
    const L = lengths(b.list, {});
    for (const [k, o] of Object.entries(L)) { assert.ok(o.long / o.n <= 0.4, `${t} ${k}: key longest ${Math.round(100 * o.long / o.n)}%`); assert.ok(o.short / o.n <= 0.4, `${t} ${k}: key shortest ${Math.round(100 * o.short / o.n)}%`); }
  }
  // every projection and every scale is keyed
  const proj = new Set(), want = new Set();
  for (let s = 1; s <= 400; s++) { proj.add(model.generate(M.rng(s), d.contexts.find(c => c.id === 'projection-world'), 'projection').given.proj); want.add(model.generate(M.rng(s), d.contexts.find(c => c.id === 'scale-three-maps'), 'scale').given.want); }
  assert.deepEqual([...proj].sort(), ['azimuthal', 'mercator', 'peters', 'robinson']);
  assert.deepEqual([...want].sort(), ['country-a', 'metro', 'world']);
});

test('map reader: the projections draw what the words say', () => {
  const { model } = mr(), A = model.AFRICA, r = p => model.drawnArea(A, p) / model.drawnArea('greenland', p);
  assert.ok(Math.abs(r() / 14 - 1) < 0.05, `true ratio ${r().toFixed(2)}`);
  assert.ok(Math.abs(r('peters') / 14 - 1) < 0.05, `Gall-Peters ${r('peters').toFixed(2)}`);
  assert.ok(r('mercator') > 0.75 && r('mercator') < 1.25, `Mercator ${r('mercator').toFixed(2)}`);
  assert.ok(r('robinson') > 3 && r('robinson') < 12, `Robinson ${r('robinson').toFixed(2)}`);
  // the badges' true and stretched words: Gall-Peters keeps area, Mercator shape and direction
  assert.equal(model.PROJS.peters.area, 'True'); assert.equal(model.PROJS.mercator.shape, 'True'); assert.equal(model.PROJS.mercator.direction, 'True');
  assert.notEqual(model.PROJS.mercator.area, 'True'); assert.notEqual(model.PROJS.peters.shape, 'True');
  // the London to Los Angeles route bends on Mercator
  const g = model.greatCircle(model.ROUTE.from.at, model.ROUTE.to.at, 40);
  assert.ok(g.km > 8500 && g.km < 9000, `route ${g.km} km`);
  assert.ok(model.bend(g.pts.map(p => model.project('mercator', p[0], p[1]))) > 0.06);
});

const OWNER = ['von-thunen', 'burgess', 'hoyt', 'multiple-nuclei', 'latin-american', 'african', 'southeast-asian', 'central-place', 'least-cost', 'gravity', 'ravenstein', 'rostow', 'world-system', 'dtm', 'epidemiological'];
test('model studio: every drawn model has deep practice, real cases and balanced options', () => {
  const { M, model } = runtime('model-studio'), d = data('model-studio');
  for (const id of OWNER) {
    const c = d.contexts.find(x => x.id === id), probs = new Set(), ans = new Set(), cases = new Set(), zones = new Set(), list = [];
    for (let s = 1; s <= 1200; s++) {
      const p = model.generate(M.rng(s), c, c.types[0]);
      probs.add(JSON.stringify(p.steps[0].model.pieces.map(x => x.text).sort()) + JSON.stringify(p.apply.fig || '') + p.steps.slice(1).map(x => plain(x.label) + (x.options || []).slice().sort().join('/')).join('|'));
      ans.add(p.steps.slice(1).map(keyed).join('|'));
      const lim = p.steps.find(x => x.key === 'limits');
      if (lim.caseId) { cases.add(lim.caseId); const cs = c.fails.cases.find(x => x.id === lim.caseId); assert.equal(lim.options[lim.correct], c.fails.assume[cs.breaks], `${id} ${cs.id}`); }
      if (p.apply.fig && p.apply.fig.kind === 'scene') { const f = p.apply.fig, z = model.zoneAt(f.id, { rot: f.rot, widths: f.widths }, f.mark[0], f.mark[1]); const st = p.steps.find(x => x.key === 'apply'); assert.equal(z.name, st.options[st.correct], `${id} read`); zones.add(z.name); }
      if (list.length < 600) list.push(p);
    }
    if (process.env.DEPTH_LOG) console.log(`model-studio ${id}: ${probs.size} problems, ${ans.size} answer sets, ${cases.size} cases, ${zones.size} zones read`);
    assert.ok(probs.size >= 300, `${id}: ${probs.size} distinct problems (floor 300)`);
    assert.ok(ans.size >= 12, `${id}: ${ans.size} distinct answer sets (floor 12)`);
    assert.equal(cases.size, c.fails.cases.length, `${id}: every real case comes up`);
    assert.equal(new Set(c.fails.assume).size, 4, `${id}: four different assumptions`);
    if (model.SZ[id]) { const all = new Set(model.zones(id, {}).map(z => z.name).filter(n => n && n !== 'CBD' && n !== 'Market town' && !(model.READ_SKIP[id] || []).includes(n))); assert.deepEqual([...zones].sort(), [...all].sort(), `${id}: every zone is read`); }
    const L = lengths(list, {});
    for (const [k, o] of Object.entries(L)) { assert.ok(o.long / o.n <= 0.4, `${id} ${k}: key longest ${Math.round(100 * o.long / o.n)}%`); assert.ok(o.short / o.n <= 0.4, `${id} ${k}: key shortest ${Math.round(100 * o.short / o.n)}%`); }
    // the Explore words fit two rows at 360 px: three parts, each short
    for (const parts of [c.explore.c0, c.explore.fit.c, c.explore.fail.c]) { assert.equal(parts.length, 3); parts.forEach(t => assert.ok(t.length <= 24, `${id}: cause part "${t}" too long`)); }
    for (const t of [c.explore.fit.place, c.explore.fit.note, c.explore.fail.place, c.explore.fail.note, ...c.fails.tags]) assert.ok(t.split(/\s+/).length <= 4, `${id}: label "${t}"`);
  }
});
