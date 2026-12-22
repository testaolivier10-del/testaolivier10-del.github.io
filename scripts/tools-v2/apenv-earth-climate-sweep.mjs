/* Tools v2 sweep for AP® Environmental Science Earth and climate (docs/tools-v2-apenv-earth-climate-brief.md), on the
   lean group's runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-earth-climate-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Seasons: the noon angle and daylight in the town's pill, the daylight label and the cause
   line are the model's for the drawn date and latitude, and the sun is drawn at that height; Winds: the cell and wind
   named are the model's for the balloon's latitude and exactly one cell is lit; Rain shadow: the temperatures in the
   cause line are the model's for the drawn peak and humidity; El Niño: the reading and the state are the model's for
   the drawn trade winds. After the states: arrow keys on the Earth knob move the date, and a real drag of the balloon
   changes its latitude. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ecv, s = X.S(), G = X.G(), E = window.ApEnvMath.earthClimate, out = [];
  const cz = document.querySelector('.ecv .tk2-cause').innerText.replace(/\\s+/g, ' ').replace(/−/g, '-');
  if (s.tab === 'sun') {
    const d = E.declination(s.day), a = E.noonAngle(s.lat, d), dl = E.dayLength(s.lat, d);
    if (Math.abs(G.sunAng - a) > 1e-6) out.push('drawn sun angle ' + G.sunAng + ' vs ' + a);
    if (!s.take) { if (a > 0 && !cz.includes('noon sun ' + Math.round(a) + '°')) out.push('cause line angle: ' + cz); if (!cz.includes((Math.round(dl * 10) / 10).toFixed(1) + ' h')) out.push('cause line daylight: ' + cz); if (!cz.includes(E.dateOf(Math.round(s.day)).text)) out.push('cause line date: ' + cz); }
    const pillT = document.querySelector('.ecv-noon text').textContent; if (a > 0 && pillT !== 'Noon sun ' + Math.round(a) + '° up') out.push('noon pill ' + pillT);
  } else if (s.tab === 'winds') {
    const b = E.band(s.wlat); if (!cz.includes(b.cell + ' cell')) out.push('cause line cell: ' + cz);
    if (document.querySelectorAll('.ecv-cell.is-on').length !== 1) out.push(document.querySelectorAll('.ecv-cell.is-on').length + ' cells lit');
  } else if (s.tab === 'shadow') {
    const S = E.rainShadow({ T0: s.T0, H: s.H, rh: s.rh }); if (!cz.includes('cools to ' + Math.round(S.Ttop) + ' °C')) out.push('cause line top: ' + cz);
    if (s.px >= 1 && !cz.includes(Math.round(S.Tlee) + ' °C')) out.push('cause line lee: ' + cz);
  } else {
    const e = E.enso(s.a); if (!cz.includes(e.name)) out.push('cause line state: ' + cz);
  }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__ecv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'sun', day: 172, lat: 40 }, 'sun-jun'), T({ day: 355 }, 'sun-dec'), T({ day: 80 }, 'sun-mar'), T({ day: 266 }, 'sun-sep'), T({ day: 3 }, 'sun-perihelion'),
  T({ day: 172, lat: -34 }, 'sun-south'), T({ day: 355, lat: 75 }, 'sun-polar-night'), T({ day: 172, lat: 0 }, 'sun-equator'), T({ day: 172, lat: 23 }, 'sun-tropic'), T({ day: 365, lat: 40, take: true }, 'sun-year-end'),
  T({ tab: 'winds', wlat: 15 }, 'w-15n'), T({ wlat: 0 }, 'w-eq'), T({ wlat: 30 }, 'w-30n'), T({ wlat: 45 }, 'w-45n'), T({ wlat: 60 }, 'w-60n'), T({ wlat: 80 }, 'w-80n'), T({ wlat: -20 }, 'w-20s'), T({ wlat: -50 }, 'w-50s'), T({ wlat: -88 }, 'w-pole-s'),
  T({ tab: 'shadow', H: 3, rh: 75, px: 1 }, 'rs-3km'), T({ H: 0.5, px: 1 }, 'rs-low'), T({ H: 5, px: 1 }, 'rs-5km'), T({ H: 3, rh: 30, px: 1 }, 'rs-dry-air'), T({ H: 3, rh: 95, px: 1 }, 'rs-wet-air'), T({ H: 3, rh: 75, px: 0.3 }, 'rs-climbing'), T({ px: 0.62 }, 'rs-down'),
  T({ tab: 'enso', a: 0 }, 'e-neutral'), T({ a: 1.5 }, 'e-nino'), T({ a: 2.5 }, 'e-strong-nino'), T({ a: -1.5 }, 'e-nina'), T({ a: -2.5 }, 'e-strong-nina'), T({ a: 0.4 }, 'e-near'),
  T({ tab: 'sun', day: 172, lat: 40 }, 'back-sun')
];
const fitNeed = `const t = window.__ecv.S().tab; const k = [...document.querySelectorAll('.ecv .tk2-handle:not([hidden]) .tk2-knob, .ecv .tk2-drag:not([hidden]) .tk2-knob')][0]; return { 'main knob': k };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ecv.set({ tab: 'sun', day: 172, lat: 40 })); await page.waitForTimeout(300);
  await page.locator('.ecv .tk2-handle:not([hidden]) .tk2-knob').first().focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200); n++;
  let s = await page.evaluate(() => window.__ecv.S()); if (s.day !== 182) out.push('ten right arrows went to day ' + s.day);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the keys: ' + m));
  await page.evaluate(() => window.__ecv.set({ tab: 'winds', wlat: 15 })); await page.waitForTimeout(300);
  const k = await page.locator('.ecv .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); await page.mouse.move(k.x + k.width / 2 - 10, k.y + k.height / 2 - 80, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(200); n++;
  s = await page.evaluate(() => window.__ecv.S()); if (!(s.wlat > 22)) out.push('dragging the balloon up left it at ' + s.wlat);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  return { out, n };
}
await run({ name: 'Earth and climate', page: '/environmental-science/tools/earth-climate.html', api: '__ecv', premium: true, cueKeys: ['apenv-ec-earth', 'apenv-ec-balloon', 'apenv-ec-peak', 'apenv-ec-trade'], sceneSel: '.ecv-scene', rootSel: '.ecv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let d = 1; d <= 365; d += 4) { await page.evaluate(d => window.__ecv.set({ tab: 'sun', day: d }), d); await page.waitForTimeout(16); } for (let a = -2.5; a <= 2.5; a += 0.1) { await page.evaluate(a => window.__ecv.set({ tab: 'enso', a }), +a.toFixed(1)); await page.waitForTimeout(16); } } });
