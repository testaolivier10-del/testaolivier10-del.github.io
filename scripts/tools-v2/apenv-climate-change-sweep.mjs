/* Tools v2 sweep for AP® Environmental Science Climate change (docs/tools-v2-apenv-climate-change-brief.md), on the lean
   runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-climate-change-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Greenhouse: the CO₂ molecules drawn and the infrared rays sent back are the counts for
   the drawn CO₂, the pill and the cause line give the same ppm and warming; Ozone: the whole ozone molecules give the
   Dobson units on the pill and in the cause line; Ocean: the dial's pill and the cause line give the same pH; Sea level:
   the ruler pill is the drawn water line, +0 m with only the sea ice melted, +7.4 m with Greenland. After the states:
   a real tap on the sea ice melts it and the ruler does not move. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ccv, s = X.S(), d = X.D(), G = X.G(), K = window.ApEnvMath.climateChange, out = [];
  const cz = document.querySelector('.ccv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const F1 = v => (Math.round(v * 10) / 10).toFixed(1);
  if (s.tab === 'greenhouse') {
    const mols = document.querySelectorAll('.ccv-mol:not(.is-off)').length; if (mols !== Math.round(d.ppm / 28)) out.push(mols + ' molecules for ' + d.ppm);
    const back = document.querySelectorAll('.ccv-caught').length; if (back !== X.caughtFor(d.ppm)) out.push(back + ' rays back for ' + d.ppm);
    if (!s.take && !cz.includes(Math.round(d.ppm / 10) * 10 + ' ppm')) out.push('cause line ppm ' + cz);
    const wp = [...document.querySelectorAll('.ccv-pill.is-warm text')].map(t => t.textContent)[0]; if (!s.take && !cz.includes(wp.replace(' over time', '').replace('+', 'about +'))) out.push('warming ' + wp + ' vs ' + cz);
  } else if (s.tab === 'ozone') {
    const whole = document.querySelectorAll('.ccv-o3w:not(.is-broken)').length, du = Math.round(whole / 26 * 300);
    const pill = [...document.querySelectorAll('.ccv-pill.is-o3 text')].map(t => t.textContent)[0]; if (pill !== 'Ozone ' + du + ' DU') out.push('pill ' + pill + ' for ' + du);
    if (!s.take && d.cl >= 0.05 && !cz.includes(du + ' DU')) out.push('cause line ' + cz);
  } else if (s.tab === 'ocean') {
    const ph = K.ph(d.oppm).toFixed(2), pill = [...document.querySelectorAll('.ccv-pill.is-ph text')].map(t => t.textContent)[0];
    if (pill !== 'pH ' + ph) out.push('pill ' + pill + ' for ' + ph);
    if (!s.take && !cz.includes('pH ' + ph)) out.push('cause line ' + cz);
  } else {
    const rise = G.riseDrawn, pill = [...document.querySelectorAll('.ccv-pill.is-sea text')].map(t => t.textContent)[0];
    const want = K.expansion(K.BETA, 700, d.dT) + d.gl * K.GREENLAND;
    if (Math.abs(rise - want) > 0.02) out.push('water line ' + rise.toFixed(2) + ' m for ' + want.toFixed(2));
    if (s.ice && !s.gl && !s.dT && rise > 0.001) out.push('sea ice raised the sea ' + rise);
    if (!pill.startsWith('Sea level +')) out.push('pill ' + pill);
  }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__ccv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'greenhouse', ppm: 420 }, 'g-420'), T({ ppm: 280 }, 'g-280'), T({ ppm: 560 }, 'g-560'), T({ ppm: 1200, take: true }, 'g-1200-take'), T({ ppm: 700 }, 'g-700'),
  T({ tab: 'ozone', cl: 0 }, 'o-none'), T({ cl: 0.25 }, 'o-low'), T({ cl: 0.85 }, 'o-today'), T({ cl: 1, take: true }, 'o-peak-take'),
  T({ tab: 'ocean', oppm: 280 }, 'oc-280'), T({ oppm: 420 }, 'oc-420'), T({ oppm: 560 }, 'oc-560'), T({ oppm: 1200, take: true }, 'oc-1200-take'),
  T({ tab: 'sea', reset: true }, 's-start'), T({ ice: 1 }, 's-seaice'), T({ gl: 1 }, 's-greenland'), T({ dT: 3 }, 's-warm'), T({ reset: true, dT: 0 }, 's-reset'), T({ dT: 1.5 }, 's-warm-only'),
  T({ tab: 'greenhouse' }, 'back-greenhouse')
];
const fitNeed = `const s = window.__ccv.S(); return s.tab === 'greenhouse' ? { 'plume knob': document.querySelector('.ccv .tk2-drag:not([hidden]) .tk2-knob'), 'thermometer': document.querySelector('.ccv-tube') } : s.tab === 'sea' ? { 'ruler': document.querySelector('.ccv-rpost') } : { 'knob': document.querySelector('.ccv .tk2-drag:not([hidden]) .tk2-knob') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ccv.set({ tab: 'sea', reset: true, dT: 0 })); await page.waitForTimeout(300);
  const b = await page.locator('.ccv .tk2-tap:not([hidden])').first().boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); n++;
  await o.settle(page);
  const s = await page.evaluate(() => window.__ccv.S()); if (s.ice !== 1 || s.gl) out.push('a tap on the sea ice gave ice ' + s.ice + ', Greenland ' + s.gl);
  const r = await page.evaluate(() => window.__ccv.G().riseDrawn); if (r > 0.001) out.push('the sea rose ' + r + ' m after the sea ice melted');
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the tap: ' + m));
  return { out, n };
}
await run({ name: 'Climate change', page: '/environmental-science/tools/climate-change.html', api: '__ccv', premium: true, cueKeys: ['apenv-cc-plume', 'apenv-cc-cl', 'apenv-cc-ocean', 'apenv-cc-seaice'], sceneSel: '.ccv-scene', rootSel: '.ccv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let p = 280; p <= 1200; p += 20) { await page.evaluate(p => window.__ccv.set({ ppm: p, anim: true }), p); await page.waitForTimeout(16); } } });
