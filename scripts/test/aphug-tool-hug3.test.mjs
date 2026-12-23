/* AP® Human Geography lean group 3 (Borders lab, City lab; docs/tools-v2-aphug-{borders-lab,city-lab}-brief.md).
   Practice depth and fairness, counted over 1,200 seeds per context and kind:
     - floors on distinct problems (by the text, the drawn figure and every step's options as a set, never by option
       order) and on distinct keyed answer sets (every step's key together), from the briefs' "Pool sizes";
     - every category a kind keys comes up as a key (each origin and form, shape, dispute type, factor and outcome,
       term, zone, process, pattern, density change, city model);
     - no step keeps a fixed option order (the drill shows every step in a fresh order);
     - key length: in every step whose options are longer than two words, the key is the only longest option at most
       40% of the time and the only shortest at most 40%;
     - Explore's drawings agree with the model (the history cards, the shapes, the city's eras, the tract classes). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/aphug-tool-checks/_shared.mjs';
import { shapeOf } from '../lib/aphug-tool-checks/borders-lab.mjs';
import { ROOT } from '../lib/aphug-build.mjs';

const data = slug => JSON.parse(readFileSync(join(ROOT, 'human-geography', 'data', 'tools', `${slug}.json`), 'utf8'));
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
const keyed = s => s.kind === 'choice' ? s.options[s.correct] : s.kind === 'model' ? 'model' : JSON.stringify(s.cell && s.cell.answer);
function pool(slug, type, seeds = 1200) {
  const { M, model } = runtime(slug), d = data(slug), probs = new Set(), answers = new Set(), keys = {}, len = {}, fixed = [];
  for (const c of d.contexts.filter(c => c.types.includes(type))) for (let s = 1; s <= seeds; s++) {
    const p = model.generate(M.rng(s), c, type);
    probs.add(plain(p.text) + JSON.stringify(p.figure || '') + p.steps.map(x => x.label + (x.options || []).slice().sort().join('|')).join('#'));
    answers.add(p.steps.map(keyed).join('|'));
    for (const st of p.steps) {
      if (st.kind !== 'choice') continue;
      if (st.fixed) fixed.push(st.key);
      (keys[st.key] = keys[st.key] || new Set()).add(st.options[st.correct]);
      if (st.options.length < 3 || st.options.every(o => plain(o).trim().split(/\s+/).length <= 2)) continue;
      const L = st.options.map(o => plain(o).length), k = L[st.correct], mx = Math.max(...L), mn = Math.min(...L), o = len[st.key] || (len[st.key] = { n: 0, long: 0, short: 0 });
      o.n++; if (k === mx && L.filter(x => x === mx).length === 1) o.long++; if (k === mn && L.filter(x => x === mn).length === 1) o.short++;
    }
  }
  return { problems: probs.size, answers: answers.size, keys, len, fixed };
}
function floors(slug, table) {
  for (const [type, [fp, fa, cats]] of Object.entries(table)) {
    const r = pool(slug, type);
    if (process.env.DEPTH_LOG) console.log(`${slug} ${type}: ${r.problems} problems (floor ${fp}), ${r.answers} answer sets (floor ${fa})`);
    assert.ok(r.problems >= fp, `${slug} ${type}: ${r.problems} distinct problems (floor ${fp})`);
    assert.ok(r.answers >= fa, `${slug} ${type}: ${r.answers} distinct answer sets (floor ${fa})`);
    assert.deepEqual(r.fixed, [], `${slug} ${type}: steps with a fixed option order: ${[...new Set(r.fixed)]}`);
    for (const [step, list] of Object.entries(cats || {})) for (const c of list) assert.ok([...(r.keys[step] || [])].some(k => k.startsWith(c)), `${slug} ${type}: "${c}" is never the key of step ${step}`);
    for (const [step, o] of Object.entries(r.len)) {
      assert.ok(o.long / o.n <= 0.4, `${slug} ${type} ${step}: the key is the only longest ${Math.round(100 * o.long / o.n)}% of the time`);
      assert.ok(o.short / o.n <= 0.4, `${slug} ${type} ${step}: the key is the only shortest ${Math.round(100 * o.short / o.n)}% of the time`);
    }
  }
}

test('borders lab: every kind has its pool, every category is keyed, keys give nothing away', () => {
  floors('borders-lab', {
    boundary: [900, 11, { when: ['Antecedent', 'Subsequent'], form: ['Geometric', 'Physical', 'Cultural'], extra: ['Consequent', 'Superimposed', 'Relict'], function: ['Yes', 'No: it splits'] }],
    shape: [900, 15, { shape: ['Compact', 'Elongated', 'Prorupted', 'Perforated', 'Fragmented'] }],
    dispute: [700, 200, { dispute: ['Definitional', 'Locational', 'Operational', 'Allocational'] }],
    forces: [700, 9, { force: ['Centripetal', 'Centrifugal'], factor: ['Physical geography', 'Ethnic separatism', 'Terrorism', 'Economic and social problems', 'Irredentism'], outcome: ['Better transportation', 'Stronger cultural cohesion', 'Greater equality', 'Ethnonationalism'] }],
    governance: [600, 5, { term: ['Sovereignty', 'Unitary state', 'Federal state', 'Devolution', 'Supranationalism'] }],
    sea: [900, 150, { ship: ['Innocent passage', 'Freedom of navigation', 'Country A: the fish', 'No state', 'Stop and search', 'Not enforce', 'Country A: the seabed', 'Not Country A'] }]
  });
});

test('city lab: every kind has its pool, every category is keyed, keys give nothing away', () => {
  floors('city-lab', {
    rings: [900, 20, { ringAt: ['Dairy', 'Forest', 'Grain', 'Ranching'] }],
    bidrent: [1000, 1000],
    models: [900, 24, { model: ['Concentric', 'Sector', 'Multiple nuclei', 'Galactic', 'Latin American', 'Southeast Asian', 'African'] }],
    density: [900, 500, { trend: ['Density fell near', 'Density rose near', 'Density fell in the very'] }],
    tracts: [900, 200, { pattern: ['Rings', 'One wedge', 'Several'] }],
    growth: [900, 500],
    change: [600, 4, { process: ['Gentrification', 'Urban renewal', 'Informal settlement', 'Suburbanization'] }],
    central: [900, 400, { open: ['Yes', 'No'] }],
    ranksize: [300, 25, { pattern: ['They roughly follow', 'The largest city is a primate'] }]
  });
});

test('borders lab: the outlines measure as their shape; Explore\'s histories are the model\'s', () => {
  const { M, model } = runtime('borders-lab');
  for (const k of model.SHAPE_IDS) for (let s = 1; s <= 1500; s++) assert.equal(shapeOf(model.outline(M.rng(s), k)), k, `${k} seed ${s}`);
  for (const [k, h] of Object.entries(model.EXPLORE_HISTORIES)) {
    assert.equal(h.when === 'antecedent', h.drawn < h.settled, `${k}: drawn ${h.drawn}, farms ${h.settled}`);
    if (k === 'consequent' || k === 'superimposed') assert.equal(h.extra, k);
    if (k === 'relict') assert.ok(h.joined > h.drawn && h.joined <= 2000);
    assert.ok(model.VARIANTS.some(v => v.v === h.v && h.forms.every(f => v.forms.includes(f))), `${k}: forms the model allows`);
  }
  // the zones as UNCLOS sets them
  assert.equal(model.zoneAt(12).id, 'ts'); assert.equal(model.zoneAt(24).id, 'cz'); assert.equal(model.zoneAt(200).id, 'eez'); assert.equal(model.zoneAt(201).id, 'hs');
});

test('city lab: the city spreads and its gradient flattens; tract classes are full and in order', () => {
  const { M, model } = runtime('city-lab');
  let last = null;
  for (let y = 1920; y <= 2020; y += 5) {
    const c = model.city(y);
    assert.equal(c.bands.map(b => b.id).join(), 'core,flats,houses', `${y}: bands`);
    if (last) { assert.ok(c.edge >= last.edge - 1e-9, `${y}: the edge moves in`); assert.ok(c.density(0) <= last.density(0) + 1e-9, `${y}: the center gets denser`); }
    last = c;
  }
  for (const v of Object.keys(model.TVARS)) for (const p of model.TVARS[v].patterns) for (let s = 1; s <= 300; s++) {
    const t = model.tractCity(M.rng(s), p, v), cls = model.classes(t.values, v), counts = [0, 0, 0, 0];
    t.values.forEach(x => counts[model.classOf(x, cls)]++);
    assert.ok(counts.every(n => n > 0), `${v} ${p} seed ${s}: an empty class ${counts}`);
    assert.ok(cls.every((c, i) => c.lo <= c.hi && (!i || c.lo === cls[i - 1].hi + model.TVARS[v].step)), `${v} ${p} seed ${s}: classes ${JSON.stringify(cls)}`);
  }
  // sprawl: land = people / density
  assert.equal(model.growthPlan(100000, 2000), 50);
});
