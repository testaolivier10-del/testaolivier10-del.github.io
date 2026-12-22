/* Tools v2 sweep for AP® Environmental Science Soil texture (docs/tools-v2-apenv-soil-texture-brief.md), on the lean
   runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-soil-texture-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Texture: the point's three values are whole and add up to 100; the three value pills and
   the cause line give the same numbers and the class the USDA rules give; the knob's tag names that class; the grains
   shown in the magnifier are the counts for that mix; the water result pills appear only once the pour has ended, and
   "Keeps n%" is the class's water held after draining; Horizons: the card names the horizon the corer's tip is in, and
   the cause line gives the same depth and name. After the states: a real tap on "Pottery clay" moves the point there. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__stv, s = X.S(), G = X.G(), S = window.ApEnvMath.soilTexture, out = [];
  const cz = document.querySelector('.stv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'texture') {
    const p = s.pt; if (p[0] + p[1] + p[2] !== 100 || p.some(v => v !== Math.round(v) || v < 0)) out.push('point ' + p.join('/'));
    const name = S.nameOf(S.classify(p[0], p[1], p[2]));
    const pills = [...document.querySelectorAll('.stv-read .stv-pill text')].map(t => t.textContent);
    ['% clay', '% silt', '% sand'].forEach((u, i) => { const want = [p[2], p[1], p[0]][i] + u; if (!pills.includes(want)) out.push('no pill ' + want); });
    const r = X.run();
    if (!(r && r.ph >= 3 && s.take)) { if (!cz.includes(p[0] + '% sand, ' + p[1] + '% silt, ' + p[2] + '% clay')) out.push('cause line mix: ' + cz); if (!cz.includes(name)) out.push('cause line class: ' + cz); }
    const tag = document.querySelector('.stv .tk2-handle .tk2-tag, .stv .tk2-tag'); if (tag && tag.textContent.trim() !== name) out.push('knob tag ' + tag.textContent + ' for ' + name);
    const n = { sand: Math.round(p[0] / 100 * 16), silt: Math.round(p[1] / 100 * 110), clay: Math.round(p[2] / 100 * 160) };
    const shown = { sand: document.querySelectorAll('.stv-gsand:not(.is-off)').length, silt: document.querySelectorAll('.stv-gs:not(.is-off)').length, clay: document.querySelectorAll('.stv-gc:not(.is-off)').length };
    ['sand', 'silt', 'clay'].forEach(k => { if (n[k] !== shown[k]) out.push(k + ' grains ' + shown[k] + ' for ' + n[k]); });
    const keep = [...document.querySelectorAll('.stv-pill.is-held text')].map(t => t.textContent)[0];
    if (r && r.ph >= 3) { const t = S.TABLE[r.id], fc = t && t.fc != null ? t.fc : 0.30, held = Math.min(0.3, fc) / 0.3, want = 'Keeps ' + (held >= 0.995 ? 'all' : Math.round(held * 100) + '%'); if (keep !== want) out.push('held pill ' + keep + ' for ' + want); }
    else if (keep) out.push('a result pill before the pour has ended');
  } else {
    const d = s.depth, DEP = [[6, 'O'], [30, 'A'], [50, 'E'], [110, 'B'], [160, 'C'], [999, 'R']], z = DEP.find(x => d < x[0])[1];
    const card = document.querySelector('.stv-cardt').textContent;
    if (d > 0.5 && card !== z + ' horizon') out.push('card ' + card + ' at ' + d + ' cm');
    if (d > 0.5 && !s.take && !(cz.includes(Math.round(d) + ' cm down') && cz.includes(z + ' horizon'))) out.push('cause line ' + cz);
  }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__stv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'texture', pt: [40, 40, 20] }, 't-loam'), T({ pt: [92, 5, 3] }, 't-sand'), T({ pt: [82, 12, 6] }, 't-loamy-sand'), T({ pt: [10, 82, 8] }, 't-silt'),
  T({ pt: [20, 20, 60] }, 't-clay'), T({ pt: [55, 15, 30] }, 't-sandy-clay-loam'), T({ pt: [8, 50, 42] }, 't-silty-clay'), T({ pt: [100, 0, 0] }, 't-corner-sand'),
  T({ pt: [0, 100, 0] }, 't-corner-silt'), T({ pt: [0, 0, 100] }, 't-corner-clay'),
  T({ pt: [92, 5, 3], pour: true, done: true }, 't-sand-poured'), T({ pt: [20, 20, 60], pour: true, done: true, take: true }, 't-clay-take'), T({ pt: [40, 40, 20], pour: true, done: true }, 't-loam-poured'),
  T({ tab: 'horizons', depth: 0 }, 'h-surface'), T({ depth: 3 }, 'h-O'), T({ depth: 40 }, 'h-E'), T({ depth: 80 }, 'h-B'), T({ depth: 135 }, 'h-C'), T({ depth: 200, take: true }, 'h-R-take'),
  T({ tab: 'texture' }, 'back-texture')
];
const fitNeed = `const s = window.__stv.S(); return s.tab === 'texture' ? { 'knob': document.querySelector('.stv .tk2-handle .tk2-knob, .stv .tk2-knob'), 'column': document.querySelector('.stv-glass'), 'magnifier': document.querySelector('.stv-lensrim') } : { 'corer': document.querySelector('.stv .tk2-drag .tk2-knob') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__stv.set({ tab: 'texture', pt: [40, 40, 20] })); await page.waitForTimeout(300);
  const chip = page.locator('.stv .tk2-tap:not([hidden])').nth(2), b = await chip.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); n++;
  const s = await page.evaluate(() => window.__stv.S()); if (s.pt.join('/') !== '20/20/60') out.push('a tap on Pottery clay gave ' + s.pt.join('/'));
  await o.settle(page);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the pour: ' + m));
  return { out, n };
}
await run({ name: 'Soil texture', page: '/environmental-science/tools/soil-texture.html', api: '__stv', premium: true, cueKeys: ['apenv-soil-knob', 'apenv-soil-corer'], sceneSel: '.stv-scene', rootSel: '.stv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let c = 0; c <= 80; c += 2) { await page.evaluate(c => window.__stv.set({ pt: [Math.round((100 - c) * 0.6), 100 - c - Math.round((100 - c) * 0.6), c] }), c); await page.waitForTimeout(16); } } });
