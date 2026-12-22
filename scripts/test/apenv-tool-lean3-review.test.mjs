/* AP® Environmental Science tools v2, lean group 3: one test per must fix of the independent review
   (docs/tools-v2-reviews/apenv-lean3-review-2026-12-22.md, M1 to M6). The models run in the same sandbox the
   validators use; Explore numbers that only the page draws are pinned by the page code and by the browser sweeps
   (scripts/tools-v2/apenv-{energy-chain,air-pollution,calculation-studio}-sweep.mjs, which also drag the start knob). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apenv-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apenv-build.mjs';

const LB = 0.45359237;
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8');
const data = slug => JSON.parse(read('environmental-science', 'data', 'tools', `${slug}.json`));
const EC = runtime('energy-chain'), CS = runtime('calculation-studio'), AP = runtime('air-pollution');
const s3 = x => +x.toPrecision(3);

test('M1: coal and gas carry one CO2 figure each, the same in both tools, their data, their drills and their text', () => {
  const E = EC.model, coal = E.SOURCES.coal.co2 * LB, gas = E.SOURCES.gas.co2 * LB;   // kg CO2 per kWh at the plant
  // every value the models hold or compute, in kg per kWh, to three figures
  const seen = { coal: [['Energy chain SOURCES', coal], ['Energy chain CO2 tab', E.co2Bag('coal').g / 1000]], gas: [['Energy chain SOURCES', gas], ['Energy chain CO2 tab', E.co2Bag('gas').g / 1000]] };
  const S = CS.model, plant = S.chainState(S.CHAINS.plant, 5000000, S.keyOrder(S.CHAINS.plant));
  seen.coal.push(['Calculation studio Explore chain', plant.value * 2000 * LB / 5000000]);   // short tons
  const cp = data('calculation-studio').contexts.find(c => c.id === 'coal-plant');
  seen.coal.push(['Calculation studio coal-plant drill', cp.factors[0][0]]);
  assert.match(cp.lead, new RegExp(`releases ${cp.factors[0][0]} kg of CO₂ per kWh`));
  // the Energy chain CO2 drill, over many seeds: the figure it states for the plant it names
  const ctx = data('energy-chain').contexts.find(c => c.types.includes('co2'));
  for (let s = 1; s <= 400; s++) {
    const p = E.generate(EC.M.rng(s), ctx, 'co2'), id = p.given.source, m = /releases about <b>([\d.]+) lb of CO₂ per kWh/.exec(p.text);
    assert.ok(m, `seed ${s}: no figure in the text`);
    seen[id].push([`Energy chain drill seed ${s}`, +m[1] * LB]);
    const sw = p.steps.find(x => x.key === 'switch'), other = id === 'coal' ? 'gas' : 'coal', fo = +new RegExp(`\\(([\\d.]+) lb/kWh\\)`).exec(sw.label)[1];
    seen[other].push([`Energy chain drill switch seed ${s}`, fo * LB]);
  }
  for (const [id, list] of Object.entries(seen)) {
    const want = s3(list[0][1]);
    for (const [where, v] of list) assert.equal(s3(v), want, `${id}: ${where} gives ${v.toFixed(4)} kg/kWh, not ${want}`);
  }
  assert.equal(s3(coal), 1.05); assert.equal(s3(gas), 0.435);
  // no life cycle figure below the plant figure, and the old ones are gone from data, models and pages
  assert.equal(E.SOURCES.coal.life, null); assert.equal(E.SOURCES.gas.life, null);
  const files = [['environmental-science', 'data', 'tools', 'energy-chain.json'], ['environmental-science', 'data', 'tools', 'calculation-studio.json'],
    ['environmental-science', 'assets', 'tools', 'energy-chain.js'], ['environmental-science', 'assets', 'tools', 'math', 'energy-chain.js'],
    ['environmental-science', 'assets', 'tools', 'calculation-studio.js'], ['environmental-science', 'assets', 'tools', 'math', 'calculation-studio.js']];
  for (const f of files) {
    const t = read(...f);
    assert.doesNotMatch(t, /coal 820|gas 490|life: 820|life: 490|0\.9 kg (of )?CO|19,?000,?000|19 million BTU/, f.join('/'));
    // every "X lb ... per kWh" figure written out is coal's or gas's
    for (const m of t.matchAll(/([\d.]+) lb (?:of CO₂ |CO₂ )?per kWh/g)) assert.ok(['2.31', '0.96'].includes(m[1]), `${f.join('/')}: ${m[0]}`);
  }
  // every ratio a takeaway or drill states is the ratio of the figures shown: gas is less than half of coal
  const ratio = E.SOURCES.gas.co2 / E.SOURCES.coal.co2;
  assert.equal(Math.round(ratio * 100), 42);
  const page = read('environmental-science', 'assets', 'tools', 'energy-chain.js');
  assert.match(page, /Math\.round\(k\.gas \/ k\.coal \* 100\) \+ '% of coal’s CO₂ at the plant: less than half/);
  const p = E.generate(EC.M.rng(7), ctx, 'co2'), sw = p.steps.find(x => x.key === 'switch');
  assert.ok(ratio < 0.5 && /more than half|More than double/.test(sw.options[sw.correct]));
  assert.ok(sw.why[sw.correct].includes('less than half') || p.given.source === 'gas');
});

test('M2: the wind takeaway says the rest passes the blades, not only heat', () => {
  const page = read('environmental-science', 'assets', 'tools', 'energy-chain.js');
  assert.match(page, /st\.src === 'wind' \? 'the rest passes the blades or leaves as heat\.' : 'the rest leaves as heat\.'/);
});

test('M3: the inversion question reads the same with or without an inversion, and only the table gives the key', () => {
  const ctx = data('air-pollution').contexts.find(c => c.types.includes('inversion'));
  const labels = new Set(), keys = { on: 0, off: 0 };
  for (let s = 1; s <= 2000; s++) {
    const p = AP.model.generate(AP.M.rng(s), ctx, 'inversion'), L = p.steps.find(x => x.key === 'layer');
    labels.add(L.label);
    assert.ok(L.options.some(o => /^No inversion/.test(o)), `seed ${s}: no "no inversion" choice`);
    L.options.forEach(o => { if (/^From/.test(o)) assert.match(o, /^From \d+ m to \d+ m$/, `seed ${s}: ${o}`); });
    assert.equal(new Set(L.options).size, L.options.length, `seed ${s}: a choice twice`);
    assert.equal(L.options.length, 4, `seed ${s}: ${L.options.length} choices (the count must not give the key away)`);
    keys[p.given.on ? 'on' : 'off']++;
    // realistic ground temperatures for the city and the time of the sounding
    const t0 = p.given.t0;
    if (p.given.city === 'Mexico City') assert.ok(t0 >= 2, `seed ${s}: Mexico City at ${t0} °C`);
    if (/winter|January|December/.test(p.text) && /Salt Lake|Denver/.test(p.given.city)) assert.ok(t0 <= 0, `seed ${s}: a winter morning at ${t0} °C`);
  }
  assert.equal(labels.size, 1);
  assert.ok(keys.on > 1000 && keys.off > 300, JSON.stringify(keys));
});

test('M4: the biomagnification setup prints the concentration as given, never float noise', () => {
  for (const c of data('calculation-studio').contexts.filter(x => x.types.includes('biomag'))) {
    for (let s = 1; s <= 1200; s++) {
      const p = CS.model.generate(CS.M.rng(s), c, 'biomag'), st = p.steps.find(x => x.key === 'setup'), expr = st.cell.setup.answer;
      assert.doesNotMatch(expr, /\d0{5,}[1-9]|9{5,}/, `${c.id} seed ${s}: ${expr}`);
      assert.ok(expr.startsWith(String(p.given.c0) + ' ppm'), `${c.id} seed ${s}: ${expr}`);
      assert.ok(String(p.given.c0).replace(/^0\.0*/, '').length <= 3, `${c.id} seed ${s}: c0 ${p.given.c0}`);
    }
  }
});

test('M5: a card the wrong way up shows a readable unit (kWh², never kWkWhh)', () => {
  const S = CS.model;
  assert.equal(S.chainState(S.CHAINS.plant, 5000000, [{ id: 'hr', flipped: true }]).leftText, 'kWh²/BTU');
  assert.equal(S.unitText([{ u: 'kW', s: 1 }, { u: 'h', s: 1 }]), 'kWh');
  assert.equal(S.unitText([{ u: 'h', s: 1 }, { u: 'kW', s: 1 }, { u: 'BTU', s: -1 }]), 'kWh/BTU');
  assert.equal(S.unitText([{ u: 'mi', s: 1 }, { u: 'mi', s: 1 }, { u: 'yr', s: -1 }, { u: 'gal', s: -1 }]), 'mi²/yr·gal');
  for (const id of Object.keys(S.CHAINS)) {
    const scn = S.CHAINS[id];
    for (const t of scn.tray) for (const fl of [true, false]) assert.doesNotMatch(S.chainState(scn, scn.start.value, [{ id: t.id, flipped: fl }]).leftText, /kWkW|hh/, `${id} ${t.id}`);
  }
});

test('M6: the start knob\'s range is the scene\'s, in the kit\'s options as well as the input (page code)', () => {
  const page = read('environmental-science', 'assets', 'tools', 'calculation-studio.js');
  assert.match(page, /var startKnob = K\.drag\(layer, knobO\);/);
  assert.match(page, /knobO\.max = n; startKnob\.input\.max = String\(n\);/);
  // the kit reads o.max live (frac, set, fromPt), which is what makes knobO.max work without a kit change
  const kit = read('assets', 'course', 'tool-kit2.js'), drag = kit.slice(kit.indexOf('K.drag = function'), kit.indexOf('K.handle = function'));
  assert.match(drag, /function frac\(v\)\{ return \(v - o\.min\) \/ \(o\.max - o\.min\); \}/);
  assert.match(drag, /clamp\(Math\.round\(\(v - o\.min\) \/ step\) \* step \+ o\.min, o\.min, o\.max\)/);
});
