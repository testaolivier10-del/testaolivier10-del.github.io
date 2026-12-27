/* Tools v2 sweep for AP® Environmental Science Air pollution (docs/tools-v2-apenv-air-pollution-brief.md), on the lean
   runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-air-pollution-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Smog day: each gas's dots are the model's value at that hour (one per 5 ppb over the
   whole air box, times the share of the box the air mixes through), every dot sits inside that layer (under the lid
   when the inversion is on), the pills and the cause line give the model's ppb, the strip's cursor is at the hour;
   Acid rain: the ruler's rain and lake pills are the model's pH for the drawn load and rock, the animals in the lake
   are exactly those whose limit the lake's pH meets, and the cause line gives the same numbers. After the states:
   real taps on the weather station and on the rock, and a real pointer drag of the sun along its arc. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__apv, s = X.S(), G = X.G(), A = window.ApEnvMath.airPollution, out = [];
  const cz = document.querySelector('.apv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'smog') {
    const d = X.day(), ceil = s.inv ? G.lid + 10 : G.ground - (G.ground - G.airTop) * Math.max(0.2, Math.min(1, A.mixAt(s.h) / 0.75)), frac = (G.ground - ceil) / (G.ground - G.airTop);
    const pills = [...document.querySelectorAll('.apv-pill text')].map(t => t.textContent);
    [['NO', 'NO'], ['NO2', 'NO₂'], ['O3', 'Ozone']].forEach(([k, nm], i) => {
      const dots = [...document.querySelectorAll('.apv-dots .apv-d.is-' + k)].filter(e => !e.classList.contains('is-off'));
      const want = Math.round(d.at(k, s.h) / 5 * frac);
      if (dots.length !== want) out.push(k + ' ' + dots.length + ' molecules for ' + want);
      if (dots.some(e => +e.getAttribute('cy') < ceil - 0.6 || +e.getAttribute('cy') > G.ground)) out.push(k + ' dots outside the mixed layer');
      const v = d.at(k, s.h), lab = Math.round(v) === 0 && v > 0 ? 'under 1' : String(Math.round(v)); if (pills[i] !== nm + ' ' + lab + ' ppb') out.push('pill ' + pills[i]);
    });
    const o3v = d.at('O3', s.h); if (!s.take && !cz.includes('ozone ' + (Math.round(o3v) === 0 && o3v > 0 ? 'under 1' : Math.round(o3v)) + ' ppb')) out.push('cause line ' + cz);
    const cur = document.querySelector('.apv-cursor'); if (Math.abs(+cur.getAttribute('x1') - G.sX(s.h)) > 0.2) out.push('cursor off the hour');
  } else {
    const F = X.shownF(), rain = A.rainPH(F), lake = A.lakePH(rain, s.lime);
    const pills = [...document.querySelectorAll('.apv-pill text')].map(t => t.textContent);
    if (!pills.includes('Rain ' + rain.toFixed(1))) out.push('rain pill ' + pills.join('/') + ' for ' + rain.toFixed(2));
    if (!pills.includes('Lake ' + lake.toFixed(1))) out.push('lake pill ' + pills.join('/') + ' for ' + lake.toFixed(2));
    const an = [...document.querySelectorAll('.apv-an')], lim = [6, 6, 5.5, 5.5, 5.5, 5, 5, 4.5, 4];
    an.forEach((e, i) => { if (e.classList.contains('is-gone') !== (lake < lim[i] - 1e-9)) out.push('animal ' + i + ' gone ' + e.classList.contains('is-gone') + ' at lake ' + lake.toFixed(2)); });
    if (!s.take && !(cz.includes('rain pH ' + rain.toFixed(1)) && cz.includes('lake pH ' + lake.toFixed(1)))) out.push('cause line ' + cz);
  }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__apv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'smog', h: 5, cars: 1, inv: false }, 's-5am'), T({ h: 7 }, 's-7am'), T({ h: 8.5 }, 's-830'), T({ h: 11 }, 's-11'), T({ h: 13.75 }, 's-peak'), T({ h: 17 }, 's-5pm'), T({ h: 20 }, 's-8pm'), T({ h: 21, take: true }, 's-take'),
  T({ h: 8.5, inv: true }, 's-inv-830'), T({ h: 16, inv: true }, 's-inv-4pm'), T({ h: 21, inv: true, take: true }, 's-inv-take'), T({ h: 14, inv: false, cars: 0.25 }, 's-cars-low'), T({ h: 14, cars: 1.5 }, 's-cars-high'),
  T({ tab: 'acid', f: 0, lime: false }, 'a-0'), T({ f: 0.3 }, 'a-30'), T({ f: 0.5 }, 'a-50'), T({ f: 0.75 }, 'a-75'), T({ f: 1, take: true }, 'a-100-take'), T({ f: 1, lime: true }, 'a-lime-100'), T({ f: 0.4, lime: true, take: true }, 'a-lime-take'),
  T({ tab: 'smog', h: 7, cars: 1, inv: false }, 'back-smog')
];
const fitNeed = `const s = window.__apv.S(); return s.tab === 'smog' ? { 'sun knob': document.querySelector('.apv .tk2-handle .tk2-knob'), 'curves': document.querySelector('.apv-cursor') } : { 'smoke knob': document.querySelector('.apv .tk2-drag:not([hidden]) .tk2-knob'), 'lake': document.querySelector('.apv-lakew') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__apv.set({ tab: 'smog', h: 7, inv: false })); await page.waitForTimeout(300);
  const b = await page.locator('.apv .tk2-tap:not([hidden])').first().boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); n++;
  let s = await page.evaluate(() => window.__apv.S()); if (!s.inv) out.push('a tap on the weather station left the inversion off');
  // a real drag of the sun along its arc, 7 a.m. to 3 p.m.
  const k = await page.locator('.apv .tk2-handle .tk2-knob').boundingBox();
  const path = await page.evaluate(() => { const G = window.__apv.G(), r = document.querySelector('.apv-scene').getBoundingClientRect(), sc = r.width / G.W, out = []; for (let h = 7; h <= 15.01; h += 0.25) { const a = Math.PI * (h - 6) / 13; out.push([r.left + (G.sky.cx - G.sky.rx * Math.cos(a)) * sc, r.top + (G.sky.cy - G.sky.ry * Math.sin(a)) * sc]); } return out; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (const p of path) { await page.mouse.move(p[0], p[1]); await page.waitForTimeout(14); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__apv.S()); if (Math.abs(s.h - 15) > 0.3) out.push('a drag of the sun to 3 p.m. ended at ' + s.h);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the sun drag: ' + m));
  await page.evaluate(() => window.__apv.set({ tab: 'acid', f: 0.8, lime: false })); await page.waitForTimeout(300);
  const rb = await page.locator('.apv .tk2-tap:not([hidden])').first().boundingBox();
  await page.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2); await page.waitForTimeout(400); await o.settle(page); n++;
  s = await page.evaluate(() => window.__apv.S()); if (!s.lime) out.push('a tap on the rock left granite');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the rock tap: ' + m));
  return { out, n };
}
await run({ name: 'Air pollution', page: '/environmental-science/tools/air-pollution.html', api: '__apv', premium: true, cueKeys: ['apenv-ap-sun', 'apenv-ap-smoke'], sceneSel: '.apv-scene', rootSel: '.apv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let h = 5; h <= 21; h += 0.25) { await page.evaluate(h => window.__apv.set({ h }), h); await page.waitForTimeout(16); } await page.evaluate(() => window.__apv.set({ tab: 'acid' })); for (let f = 0; f <= 1; f += 0.05) { await page.evaluate(f => window.__apv.smoke(f), f); await page.waitForTimeout(16); } } });
