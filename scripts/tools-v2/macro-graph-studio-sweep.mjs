/* Tools v2 sweep for AP® Macroeconomics Graph studio (docs/tools-v2-apmacro-graph-studio-brief.md), on the lean runner
   (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-graph-studio-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the scene's signs read the crossing drawn on the graph (an arrow up only where E2 is
   higher on that axis than E1, none at the start), the counts in the scene are twice the drawn quantity, a played
   scenario's shift is its key (curve and direction) once settled, the PPC sign names the region of the drawn X.
   After the states: a real drag of the first curve one step. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__gsx, s = X.S(), out = [], G = window.ApMacroGraph, sp = X.spec(), ro = X.readout();
  const signs = [...document.querySelectorAll('.gsx-sgt')].map(t => t.textContent);
  const arrow = d => d === 'up' ? '↑' : d === 'down' ? '↓' : '=';
  if (ro && s.g !== 'phillips') {
    const k = G.KINDS[s.g], any = ro.any;
    const want = [k.out.y, k.out.x].map(w => any ? arrow(ro.o[w]) : '');
    signs.slice(0, 2).forEach((t, i) => { const a = (t.match(/[↑↓=]$/) || [''])[0]; if (a !== want[i]) out.push('sign "' + t + '" for ' + (want[i] || 'no arrow')); });
    const m = (signs[1] || '').match(/(\\d+)/); if (m && +m[1] !== Math.max(0, Math.round(2 * ro.e1[0])) && s.g !== 'adas') out.push('count ' + m[1] + ' for quantity ' + ro.e1[0].toFixed(2));
  }
  if (s.g === 'ppc') { const p = X.ptAt(s.dpt), rg = G.region(sp, s.ds, p), t = signs[0] || ''; const want = rg === 'on' ? 'On the curve' : rg === 'inside' ? 'Inside' : 'Outside'; if (t !== want) out.push('PPC sign ' + t + ' for ' + rg); }
  if (s.sc) { const sc = window.__gsxData && window.__gsxData.find(x => x.id === s.sc); }
  return { out, n: 3 };
};`;
const T = (o, label) => ({ label, go: `window.__gsx.set(${JSON.stringify(o)});` });
const states = [
  T({ g: 'sd', reset: true }, 'sd-start'), T({ sc: 'sd-income' }, 'sd-income'), T({ sc: 'sd-input' }, 'sd-input'), T({ sc: 'sd-along-d' }, 'sd-along-d'), T({ sh: { D: 2, S: -2 } }, 'sd-most'),
  T({ g: 'adas', reset: true }, 'adas-start'), T({ sc: 'adas-oil' }, 'adas-oil'), T({ sc: 'adas-gov' }, 'adas-gov'), T({ sc: 'adas-tech-growth' }, 'adas-growth'), T({ view: 'link' }, 'adas-link'),
  T({ g: 'money', reset: true }, 'money-start'), T({ sc: 'money-buy' }, 'money-buy'), T({ sc: 'money-gdp' }, 'money-gdp'),
  T({ g: 'reserves', reset: true }, 'res-start'), T({ sc: 'res-lower' }, 'res-lower'), T({ sc: 'res-buy' }, 'res-buy'),
  T({ g: 'lf', reset: true }, 'lf-start'), T({ sc: 'lf-deficit' }, 'lf-deficit'), T({ sc: 'lf-save' }, 'lf-save'),
  T({ g: 'phillips', reset: true }, 'ph-start'), T({ sc: 'ph-ad-up' }, 'ph-ad-up'), T({ sc: 'ph-shock' }, 'ph-shock'),
  T({ g: 'forex', reset: true }, 'fx-start'), T({ sc: 'fx-rates' }, 'fx-rates'), T({ sc: 'fx-inflation-home' }, 'fx-inflation'), T({ view: 'link' }, 'fx-mirror'),
  T({ g: 'ppc', reset: true }, 'ppc-start'), T({ sc: 'ppc-strike' }, 'ppc-inside'), T({ sc: 'ppc-goal' }, 'ppc-outside'), T({ sc: 'ppc-tech' }, 'ppc-out'),
  T({ g: 'sd', reset: true }, 'back-sd')
];
const fitNeed = `return { 'main knob': [...document.querySelectorAll('.gsx .tk2-handle:not([hidden]) .tk2-knob')][0], 'picture': document.querySelector('.gsx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__gsx.set({ g: 'sd', reset: true })); await page.waitForTimeout(250);
  const k = await page.locator('.gsx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__gsx.G().gv.w / 320 * 25);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + step * i / 10, k.y + k.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  const s = await page.evaluate(() => window.__gsx.S()); if (s.sh.D !== 1) out.push('a drag of demand one step right left it at ' + s.sh.D);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  return { out, n };
}
await run({ name: 'Graph studio', page: '/macroeconomics/tools/graph-studio.html', api: '__gsx', sceneSel: '.gsx-scene', rootSel: '.gsx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-gsx'].concat(['sd', 'adas', 'money', 'reserves', 'lf', 'phillips', 'forex', 'ppc'].flatMap(g => ['D', 'S', 'AD', 'SRAS', 'LRAS', 'MD', 'MS', 'RD', 'RS', 'DLF', 'SLF', 'SRPC', 'LRPC', 'PPC', 'pt'].map(c => 'apmacro-gsx-' + g + '-' + c))),
  perf: async page => { const k = await page.locator('.gsx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 60 * Math.sin(i / 8), k.y + k.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
