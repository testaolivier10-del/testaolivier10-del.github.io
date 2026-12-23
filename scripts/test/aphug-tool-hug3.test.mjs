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
    dispute: [1000, 900, { dispute: ['Definitional', 'Locational', 'Operational', 'Allocational'] }],
    forces: [700, 9, { force: ['Centripetal', 'Centrifugal'], factor: ['Physical geography', 'Ethnic separatism', 'Terrorism', 'Economic and social problems', 'Irredentism'], outcome: ['Better transportation', 'Stronger cultural cohesion', 'Greater equality', 'Ethnonationalism'] }],
    governance: [1000, 10, { term: ['Sovereignty', 'Unitary state', 'Federal state', 'Devolution', 'Supranationalism'] }],
    sea: [900, 150, { ship: ['Innocent passage', 'Freedom of navigation', 'Country A: the fish', 'No state', 'Stop and search', 'Nothing under customs law', 'Country A: the seabed', 'Not Country A'] }]
  });
});

test('city lab: every kind has its pool, every category is keyed, keys give nothing away', () => {
  floors('city-lab', {
    rings: [900, 20, { ringAt: ['Dairy', 'Forest', 'Grain', 'Ranching'] }],
    bidrent: [1000, 1000],
    models: [900, 24, { model: ['Concentric', 'Sector', 'Multiple nuclei', 'Galactic', 'Latin American', 'Southeast Asian', 'African'] }],
    density: [900, 500, { trend: ['Density fell near', 'Density rose near', 'Density fell in the very'] }],
    tracts: [900, 600, { pattern: ['Rings', 'One wedge', 'Several'] }],
    growth: [900, 500],
    change: [1000, 80, { process: ['Gentrification', 'Urban renewal', 'Informal settlement', 'Suburbanization'] }],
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

/* ---- Review fixes (docs/tools-v2-reviews/hug3-review-2026-12-23.md) */
const gen = (slug, type, seeds = 1500) => { const { M, model } = runtime(slug), d = data(slug), out = [];
  for (const c of d.contexts.filter(c => c.types.includes(type))) for (let s = 1; s <= seeds; s++) out.push(model.generate(M.rng(s), c, type)); return out; };
const stepOf = (p, k) => p.steps.find(s => s.key === k);

test('M1 city lab: census tract fit uses fixed zones; only the matching model fits well, and none reads 100%', () => {
  const { M, model } = runtime('city-lab');
  const table = model.exploreTracts(M.rng).map(t => [t.v, t.pattern, ...['rings', 'sector', 'nuclei'].map(k => model.fit(t.values, k))]);
  for (const [v, pat, ...fits] of table) ['rings', 'sector', 'nuclei'].forEach((k, i) => {
    const f = fits[i], word = model.fitWord(f);
    if (k === pat) { assert.equal(word, 'well', `${v} (${pat}) with ${k}: ${Math.round(100 * f)}% should fit well`); assert.ok(Math.round(100 * f) <= 97, `${v} with ${k}: ${Math.round(100 * f)}% reads unreal`); }
    else assert.notEqual(word, 'well', `${v} (${pat}) with ${k}: ${Math.round(100 * f)}% reads "fits well"`);
  });
  // the same holds for any seed with Explore's settings, so the table is not a lucky draw
  for (let s = 1; s <= 300; s++) for (const x of model.EXPLORE_TRACTS) {
    const t = model.tractCity(M.rng(s), x.pattern, x.v, { nuclei: model.NUCLEI, noise: model.EXPLORE_NOISE });
    for (const k of ['rings', 'sector', 'nuclei']) assert.equal(model.fitWord(model.fit(t.values, k)) === 'well', k === x.pattern, `seed ${s} ${x.v} (${x.pattern}) with ${k}`);
  }
  // the page asks the model, and its Centers circles are the model's fixed centers
  const page = readFileSync(join(ROOT, 'human-geography', 'assets', 'tools', 'city-lab.js'), 'utf8');
  assert.match(page, /return CL\.fit\(vals, kind\)/); assert.match(page, /CL\.NUCLEI\.forEach/); assert.doesNotMatch(page, /sort\(function\(p, q\)\{ return vals\[q - 1\]/);
});

test('M3 borders lab forces: one right outcome (equality scenes name no transport, transport scenes no equal spending)', () => {
  const { model } = runtime('borders-lab'), TRANS = /\broads?\b|rail|bridge|highway|\bbus\b|network|phone|internet|trains?/i, EQ = /same amount|same as|paid for|equal|evenly/i;
  for (const t of model.CP.equality) assert.doesNotMatch(t, TRANS, `equality scene names transport: ${t}`);
  for (const t of model.CP.transport) assert.doesNotMatch(t, EQ, `transport scene names equal spending: ${t}`);
  for (const p of gen('borders-lab', 'forces', 600)) { const s = stepOf(p, 'outcome'); if (s && p.given.key === 'equality') assert.doesNotMatch(p.given.scene, TRANS); }
});

test('M5 city lab central places: no second good of the key\'s order is offered', () => {
  const { model } = runtime('city-lab'), ORD = Object.fromEntries(model.GOODS.map(g => [g.name, g.order]));
  for (const p of gen('city-lab', 'central', 800)) {
    const s = stepOf(p, 'order'), big = /largest/.test(s.label), want = big ? 'high' : 'low';
    assert.equal(s.options.filter(o => ORD[o] === want).length, 1, `${s.label}: ${s.options}`);
    assert.equal(ORD[s.options[s.correct]], want);
    s.why.forEach((w, i) => { if (i !== s.correct) assert.doesNotMatch(w, big ? /high-order \w+, so its range and threshold are smaller/ : /low-order \w+, so its range and threshold are larger/, w); });
  }
});

test('M4 borders lab disputes: the neutral key has no form signal (years, case words, verdict-free near misses)', () => {
  const YR = /\b(1[6-9]\d\d|20\d\d)s?\b/, words = t => new Set(t.toLowerCase().match(/[a-z]{4,}/g) || []);
  let n = 0, onlyYear = 0, onlyCase = 0, far15 = 0, nearSame = 0;
  for (const p of gen('borders-lab', 'dispute', 1500)) {
    const s = stepOf(p, 'neutral'), k = s.correct, text = p.text.replace(/<[^>]+>/g, ''), tw = words(text); n++;
    const yrs = s.options.map(o => YR.test(o)); if (yrs[k] && yrs.filter(Boolean).length === 1) onlyYear++;
    const share = s.options.map(o => [...words(o)].filter(w => tw.has(w)).length), mx = Math.max(...share);
    if (share[k] === mx && share.filter(x => x === mx).length === 1) onlyCase++;
    if (share[k] >= 1.5 * Math.max(...share.filter((x, i) => i !== k))) far15++;
    // at least two wrong options are near misses from the same case: they share its date or its place
    const caseYear = (text.match(YR) || [])[0];
    if (s.options.filter((o, i) => i !== k && (caseYear && o.includes(caseYear.replace(/s$/, '')))).length >= 2) nearSame++;
  }
  assert.ok(onlyYear / n <= 0.1, `the key is the only option with a year ${Math.round(100 * onlyYear / n)}% of the time`);
  assert.ok(onlyCase / n <= 0.35, `the key shares the most case words (unique top) ${Math.round(100 * onlyCase / n)}% of the time`);
  assert.ok(far15 / n <= 0.1, `the key shares 1.5 times the case words of every other option ${Math.round(100 * far15 / n)}% of the time`);
  assert.ok(nearSame / n >= 0.9, `two near misses from the same case only ${Math.round(100 * nearSame / n)}% of the time`);
});

test('depth floors: governance, disputes and change have 40 or more scenes, and their second step needs the scene', () => {
  const B = runtime('borders-lab').model, C = runtime('city-lab').model;
  const gov = Object.values(B.banks.GT).flat(), dis = Object.values(B.banks.DT).flat(), chg = Object.values(C.banks.PT).flat();
  assert.ok(new Set(gov.map(x => x.t)).size >= 40, `governance: ${gov.length} scenes`);
  assert.ok(new Set(dis.map(x => x[0])).size + B.DREAL.length >= 40, `disputes: ${dis.length} + ${B.DREAL.length} scenes`);
  assert.ok(new Set(chg.map(x => x.t)).size + C.PREAL.length >= 40, `change: ${chg.length} + ${C.PREAL.length} scenes`);
  for (const k of B.GIDS) assert.ok(B.banks.GT[k].length >= 8, `governance ${k}: ${B.banks.GT[k].length} scenes`);
  for (const k of B.DIDS) assert.ok(B.banks.DT[k].length >= 10, `disputes ${k}: ${B.banks.DT[k].length}`);
  for (const k of C.PIDS) assert.ok(C.banks.PT[k].length >= 10, `change ${k}: ${C.banks.PT[k].length}`);
  // the second step is not one to one with the first: each first key goes with several second keys
  const pairs = (slug, type, a, b) => { const m = {}; for (const p of gen(slug, type, 800)) { const x = stepOf(p, a), y = stepOf(p, b); (m[x.options[x.correct]] = m[x.options[x.correct]] || new Set()).add(y.options[y.correct]); } return m; };
  for (const [term, set] of Object.entries(pairs('borders-lab', 'governance', 'term', 'holder'))) assert.ok(set.size >= 2, `governance ${term}: the holder is always ${[...set]}`);
  for (const [proc, set] of Object.entries(pairs('city-lab', 'change', 'process', 'both'))) assert.ok(set.size >= 15, `change ${proc}: only ${set.size} different keys`);
  for (const [type, set] of Object.entries(pairs('borders-lab', 'dispute', 'dispute', 'neutral'))) assert.ok(set.size >= 50, `dispute ${type}: only ${set.size} different neutral keys`);
  // each process has its own years
  for (const p of gen('city-lab', 'change', 600)) if (!p.given.real) { const y = +p.text.match(/\b(19|20)\d\d\b/)[0], yr = C.PROC[p.given.proc].years; assert.ok(y >= yr[0] && y <= yr[1], `${p.given.proc} in ${y}`); }
  // antecedent stories never draw the border before the time bar starts (1700)
  for (const p of gen('borders-lab', 'boundary', 800)) assert.ok(p.given.drawn >= 1700 && p.given.settled >= 1700, `border ${p.given.drawn}, farms ${p.given.settled}`);
});

test('should fixes: the wording the review asked for', () => {
  const B = runtime('borders-lab').model, C = runtime('city-lab').model;
  // city model limits never name or hint at their own model by a word of its description
  const STOP = new Set(['their', 'there', 'which', 'cities', 'city', 'that', 'with', 'from', 'into', 'model', 'center', 'centers', 'downtown', 'one', 'where', 'people', 'about', 'other', 'every', 'around', 'after', 'before']);
  for (const k of C.CITY_IDS) { const m = C.CITY[k], own = new Set((m.sig + ' ' + m.clues.join(' ')).toLowerCase().match(/[a-z]{5,}/g).filter(w => !STOP.has(w)));
    const hit = (m.limit.toLowerCase().match(/[a-z]{5,}/g) || []).filter(w => own.has(w));
    assert.deepEqual(hit, [], `${k}'s limit shares ${hit} with its description`);
    assert.doesNotMatch(m.limit, /Latin|Southeast|Asian|Africa|colonial|United States|galactic|concentric|sector|nuclei/i, `${k}'s limit names a model or region`); }
  // the tract "hides" key varies, and near duplicates never come together
  const hk = new Set(); for (const p of gen('city-lab', 'tracts', 400)) { const s = stepOf(p, 'hides'); hk.add(s.options[s.correct]);
    assert.ok(s.options.filter(o => /^Where each tract sits/.test(o)).length <= 1 && s.options.filter(o => /^Which tracts (are|have) higher/.test(o)).length <= 1, s.options.join(' | ')); }
  assert.ok(hk.size >= 4, `hides keys: ${[...hk]}`);
  // the perforated example carries no bracket; the smuggling answer reads as an answer; supranationalism is in "?"
  for (const p of gen('borders-lab', 'shape', 400)) assert.ok(stepOf(p, 'example').options.every(o => !/\(/.test(o)));
  assert.ok(B.SHAPES.perforated.ex.every(e => !/\(/.test(e)));
  assert.ok(gen('borders-lab', 'sea', 400).some(p => stepOf(p, 'ship').options.includes('Nothing under customs law: that reach ends at 24 nautical miles')));
  assert.match(readFileSync(join(ROOT, 'human-geography', 'assets', 'tools', 'borders-lab.js'), 'utf8'), /<b>Supranationalism<\/b> is states joining a body above them/);
  // real cases: the highway act named and dated, the dam's talks and inauguration dated with no verdict
  const ren = C.PREAL.find(x => x.proc === 'renewal').text; assert.match(ren, /Housing Act of 1949/); assert.match(ren, /1956 the Federal-Aid Highway Act/);
  const dam = B.DREAL.find(x => /Blue Nile/.test(x.text)); assert.match(dam.text, /broke down in late 2023/); assert.match(dam.text, /inaugurated the dam in 2025/); assert.doesNotMatch(dam.text + dam.neutral, /\bright\b|fair|unfair|should/i);
  // gentrification figures: two colours that are not skin tones (the old brown is gone)
  const css = readFileSync(join(ROOT, 'human-geography', 'assets', 'tools', 'city-lab.css'), 'utf8');
  for (const v of ['--cl-old', '--cl-new']) for (const m of css.matchAll(new RegExp(v + ':(#[0-9A-Fa-f]{6})', 'g'))) { const h = m[1], r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    assert.ok(!(r > g && g > b && r - b > 40), `${v} ${h} reads as a skin tone (red over green over blue)`); }
});

/* ---- Recheck fixes (2026-12-23) */
test('recheck M4: no wrong option is the key with a tail; in real cases the key is not the only option naming a country', () => {
  const COUNTRY = /United States|Mexico|Ethiopia|Egypt|Sudan/;
  let real = 0;
  for (const p of gen('borders-lab', 'dispute', 1500)) {
    const s = stepOf(p, 'neutral'), key = s.options[s.correct], stem = key.replace(/\.$/, '');
    s.options.forEach((o, i) => { if (i !== s.correct) assert.ok(!o.startsWith(stem), `"${o}" is the key with a tail`); });
    if (p.given.real) { real++; assert.ok(s.options.filter(o => COUNTRY.test(o)).length >= 2, `only the key names a country: ${s.options.join(' | ')}`); }
  }
  assert.ok(real > 50, `${real} real cases seen`);
});

test('recheck: no governance scene names the UN before 1946', () => {
  for (const p of gen('borders-lab', 'governance', 3000)) { const t = p.text.replace(/<[^>]+>/g, ''), y = +(t.match(/\b(19|20)\d\d\b/) || [0])[0];
    if (/\bUN\b/.test(t)) assert.ok(y >= 1946, t); }
  // the watershed dispute is about the treaty's word, not a survey (it would read as locational too)
  const def = runtime('borders-lab').model.banks.DT.definitional.map(t => t[0]).join(' ');
  assert.doesNotMatch(def, /survey/i);
});

test('recheck: the change step\'s detail from another case shares no content word with the case; facts are plain; legends show one value', () => {
  const C = runtime('city-lab').model;
  for (const p of gen('city-lab', 'change', 1500)) {
    const t = p.text.replace(/<[^>]+>/g, ''), mine = C.contentWords(t), s = stepOf(p, 'both');
    const other = C.PIDS.filter(k => k !== p.given.proc).flatMap(k => C.banks.PT[k]);
    const far = s.options.map(o => other.find(x => [x.g, x.c].some(d => d.charAt(0).toUpperCase() + d.slice(1) === o))).filter(Boolean);
    assert.equal(far.length, 1, s.options.join(' | '));
    const w = C.contentWords(far[0].t + ' ' + far[0].g + ' ' + far[0].c);
    const shared = [...w].filter(x => mine.includes(x)); assert.equal(shared.length, 0, `shared ${shared} with the case: ${t.slice(0, 60)}`);
  }
  for (const k of C.PIDS) for (const x of C.banks.PT[k]) assert.notEqual(x.f, 'Orchards once covered the land'), assert.notEqual(x.f, 'The land belongs to the state');
  const { M } = runtime('city-lab');
  for (const v of Object.keys(C.TVARS)) for (const pat of C.TVARS[v].patterns) for (let s = 1; s <= 200; s++) { const t = C.tractCity(M.rng(s), pat, v);
    for (const c of C.classes(t.values, v)) assert.ok(!/^(.+) to \1$/.test(c.label), `legend "${c.label}"`); }
  for (const t of C.exploreTracts(M.rng)) for (const c of t.classes) assert.ok(!/^(.+) to \1$/.test(c.label), c.label);
});
