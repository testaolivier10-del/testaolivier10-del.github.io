/* AP® Environmental Science tools v2, lean group 2: one test per must fix of the independent review
   (docs/tools-v2-reviews/apenv-lean2-review-2026-12-22.md, M1 to M4). M1 and M2 run the model code the pages run (the
   runtime() sandbox the validators use) over many seeds and check it against the rule the course teaches, written out
   here. M3 and M4 are Explore numbers: the browser sweep (scripts/tools-v2/apenv-climate-change-sweep.mjs) checks them on
   screen; these tests pin the page code that makes them agree, with the model's numbers worked by hand. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apenv-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apenv-build.mjs';

const { M, model: ST } = runtime('soil-texture');
const DR = runtime('dose-response').model;
const CC = runtime('climate-change').model;
const SEEDS = 3000;

test('M1: a soil comparison keys only the sample that also wins by the sand and clay rule, never by silt\'s rate', () => {
  const seen = { drain: 0, hold: 0, pores: 0 };
  for (let s = 1; s <= SEEDS; s++) {
    const p = ST.generate(M.rng(s), { id: 'c', topic: 't' }, 'porosity'), c = p.givens.cmp, st = p.steps.find(x => x.key === 'p1');
    seen[c.prop]++;
    assert.equal(st.correct, c.best, `seed ${s}`);
    const b = c.pts[c.best];
    c.pts.forEach((pt, i) => {
      if (i === c.best) return;
      // a second defensible answer: another sample with as much sand (drainage) or as much clay (water held, pore space)
      if (c.prop === 'drain') assert.ok(b[0] > pt[0] && b[2] < pt[2], `seed ${s}: drains fastest keyed ${b} against ${pt}`);
      else assert.ok(b[0] < pt[0] && b[2] > pt[2], `seed ${s}: ${c.prop} keyed ${b} against ${pt}`);
    });
    if (c.prop === 'drain') assert.ok(!c.ids.includes('silt'), `seed ${s}: silt compared on drainage`);
    // every reason is true for the samples shown
    const why = st.why[c.best];
    if (c.prop === 'drain') assert.match(why, /the most sand and the least clay of the samples/);
    if (c.prop === 'hold') assert.match(why, /the most clay and the least sand of the samples/);
    st.why.forEach((w, i) => { if (i !== c.best) assert.match(w, c.prop === 'drain' ? /has more sand and less clay, so it drains faster/ : /has more clay and less sand/, `seed ${s}`); });
  }
  for (const k of Object.keys(seen)) assert.ok(seen[k] > SEEDS / 5, `${k} asked ${seen[k]} times`);
  // the classify drill's drainage step for silt does not rest on silt's invented rate
  assert.equal(ST.drainVsLoam('silt'), 2);
});

test('M2: either pesticide can be the more toxic one, and the key follows the smaller LD50', () => {
  const data = JSON.parse(readFileSync(join(ROOT, 'environmental-science', 'data', 'tools', 'dose-response.json'), 'utf8'));
  const ctx = data.contexts.find(c => (c.types || []).includes('compare'));
  const count = {};
  for (let s = 1; s <= 1200; s++) {
    const p = DR.generate(M.rng(s), ctx, 'compare'), st = p.steps.find(x => x.key === 'which'), key = st.options[st.correct];
    const g = p.given, low = g.L1 < g.L2 ? g.names[0] : g.names[1];
    assert.ok(key.toLowerCase().startsWith(low.toLowerCase() + ', the one with the lower'), `seed ${s}: ${key} for ${g.names} ${g.L1}/${g.L2}`);
    count[low] = (count[low] || 0) + 1;
  }
  for (const n of ctx.chems.slice(0, 2)) assert.ok((count[n] || 0) > 400, `${n} keyed ${count[n] || 0} of 1200 times`);
});

const page = readFileSync(join(ROOT, 'environmental-science', 'assets', 'tools', 'climate-change.js'), 'utf8');

test('M3: the thermometer reaches the model\'s warming at 1,200 ppm, so its pill and cause line read the model', () => {
  // 3 °C per doubling: 3 × log2(1150/280) = 6.11, 3 × log2(1200/280) = 6.30
  assert.equal(Math.round(CC.warming(1150) * 10) / 10, 6.1);
  assert.equal(Math.round(CC.warming(1200) * 10) / 10, 6.3);
  const top = +/var TH_MAX = (\d+(?:\.\d+)?)/.exec(page)[1];
  assert.ok(top >= CC.warming(1200), `the scale tops out at +${top} °C`);
  // the mercury is the model's warming clamped to the scale, and the pill reads the mercury back
  assert.match(page, /hpx = \(Th\.y1 - Th\.y0\) \* clamp\(w, 0, TH_MAX\) \/ TH_MAX \+ 8/);
  assert.match(page, /var wd = \(hpx - 8\) \/ \(Th\.y1 - Th\.y0\) \* TH_MAX/);
  // and the CO₂ in the cause line is the pill's ppm (should fix 4)
  assert.match(page, /var pr = Math\.round\(p\),/);
});

test('M4: the sea level pill and every cause line print the rise with one rounding', () => {
  const seaM = m => (m < 0.005 ? '+0' : '+' + (Math.round(m * (m < 1 ? 100 : 10)) / (m < 1 ? 100 : 10)).toFixed(m < 1 ? 2 : 1)) + ' m';
  // warm 3 °C then tap the sea ice: 0.00021 × 700 × 3 = 0.441 m; Greenland then 0.5 °C: 0.0735 + 7.4 = 7.4735 m
  assert.equal(seaM(CC.expansion(CC.BETA, 700, 3)), '+0.44 m');
  assert.equal(seaM(CC.expansion(CC.BETA, 700, 0.5) + CC.GREENLAND), '+7.5 m');
  assert.match(page, /function seaM\(m\)\{ return \(m < 0\.005 \? '\+0' : '\+' \+ fx\(m, m < 1 \? 2 : 1\)\) \+ ' m'; \}/);
  const sea = page.slice(page.indexOf('function paintSea('), page.indexOf('function iceReset('));
  assert.ok(!/'sea level \+'/.test(sea), 'a cause line still rounds the rise on its own');
  assert.ok(!/sea level \+0 m/.test(sea), 'the sea ice line still says +0 m whatever the ruler shows');
  assert.equal((sea.match(/\{ t: seaTxt, role: 'sea' \}/g) || []).length, 3, 'the sea ice, Greenland and warming lines all print seaTxt');
  assert.match(sea, /'Sea level ' \+ seaM\(risen\)/);
});
