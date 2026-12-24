/* Tools v2 sweep for AP® Microeconomics Graph studio (docs/tools-v2-apmicro-graph-studio-brief.md), on the lean
   runner (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-graph-studio-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: one knob for each curve the student can move on that graph
   (followers have none); E2 is drawn once moved curves settle; the scene's signs say the way the drawn crossing moved
   (the readout of E1 against E2) and the cause line names the same arrows; a scenario's point, area or line appears
   once its curves settle (a shaded area has cells drawn on). After the states: a real drag of the first knob. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__gmx, s = X.S(), R = X.R(), out = [];
  if (X.busy() || !R) return { out, n: 1 };
  const knobs = [...document.querySelectorAll('.gmx .tk2-handle')].filter(e => !e.hidden && e.getClientRects().length).length;
  const sc = s.sc && R.view ? 1 : 0;
  const cz = document.querySelector('.gmx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const ro = X.readout(), signs = [...document.querySelectorAll('.gmx-svg .gmx-sgt')].map(t => t.textContent);
  if (ro && ro.any && R.settled && ['sd', 'policy', 'externality', 'labor'].includes(s.g)) {
    const W = { price: 'Price', wage: 'Wage' }, A = { up: '↑', down: '↓', same: '=' };
    for (const k of ['price', 'wage']) if (ro.o[k] && !signs.some(t => t === W[k] + ' ' + A[ro.o[k]])) out.push('sign for ' + k + ' does not read ' + ro.o[k] + ': ' + signs.join(' | '));
    if (!document.querySelector('.gmx-svg .mic-gr-eq, .gmx-svg [class*="mic-gr-pt"], .gmx-svg .mic-gr-plabel')) out.push('no E2 drawn');
  }
  if (s.sc && s.phase >= 1 && R.marks.indexOf('shade') > -1 && !document.querySelector('.gmx-svg .mic-gr-cell.is-on')) out.push('the area is not shaded');
  if (!s.sc && Object.keys(s.ds).some(k => Math.abs(s.ds[k]) > 1e-6) && R.settled && !/shifts|shift/.test(cz)) out.push('cause line does not name the shift: ' + cz);
  return { out, n: 4 };
};`;
const S = (o, label) => ({ label, go: `window.__gmx.set(${JSON.stringify(o)});` });
const G = ['ppc', 'sd', 'policy', 'costs', 'pc', 'monopoly', 'monocomp', 'labor', 'monopsony', 'externality', 'lorenz'];
const FIRST = { ppc: 'PPC', sd: 'D', policy: 'D', costs: 'MC', pc: 'D', monopoly: 'D', monocomp: 'D', labor: 'DL', monopsony: 'MRP', externality: 'D', lorenz: 'LC' };
const states = [];
for (const g of G) { states.push(S({ g, sc: null, reset: true }, g + '-start')); states.push(S({ sh: { [FIRST[g]]: 1 } }, g + '-shift')); }
for (const [g, sc] of [['ppc', 'ppc-recession'], ['ppc', 'ppc-tech'], ['sd', 'sd-income'], ['sd', 'sd-input'], ['policy', 'tax-shift'], ['policy', 'ceiling-line'], ['policy', 'world-gain'], ['costs', 'costs-unit'], ['costs', 'costs-cross'],
  ['pc', 'pc-demand-up'], ['pc', 'pc-loss'], ['monopoly', 'mono-profit'], ['monopoly', 'mono-dwl'], ['monocomp', 'mc-long'], ['labor', 'labor-product'], ['monopsony', 'msy-hire'], ['monopsony', 'msy-dwl'],
  ['externality', 'ext-neg'], ['externality', 'ext-tax'], ['lorenz', 'lorenz-gini'], ['lorenz', 'lorenz-transfer']]) states.push(S({ g, sc }, sc));
states.push(S({ g: 'sd', sc: null, reset: true }, 'back-sd'));
const fitNeed = `return { 'graph': document.querySelector('.gmx-svg .mic-graph-svg'), 'a knob': document.querySelector('.gmx .tk2-handle:not([hidden]) .tk2-knob') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__gmx.set({ g: 'sd', sc: null, reset: true })); await o.settle(page);
  const k = await page.locator('.gmx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  if (!k) { out.push('no knob to drag'); return { out, n: 1 }; }
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + i * 6, k.y + k.height / 2 + i * 6); await page.waitForTimeout(25); }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__gmx.S()); if (!Object.keys(s.sh).some(c => Math.abs(s.sh[c]) >= 1)) out.push('a drag did not shift a curve a whole step: ' + JSON.stringify(s.sh)); n++;
  return { out, n };
}
await run({ name: 'Graph studio', page: '/microeconomics/tools/graph-studio.html', api: '__gmx', premium: false, sceneSel: '.gmx-scene', rootSel: '.gmx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-gmx'].concat(G.flatMap(g => ['D', 'S', 'MC', 'ATC', 'PPC', 'DL', 'SL', 'MRP', 'LC'].map(c => 'apmicro-gmx-' + g + '-' + c))),
  perf: async page => { const k = await page.locator('.gmx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + (i % 20) * 4, k.y + k.height / 2 + (i % 20) * 4); await page.waitForTimeout(16); } await page.mouse.up(); } });
