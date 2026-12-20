/* Tools v2 sweep for AP® Environmental Science Cycles (docs/tools-v2-apenv-cycles-brief.md), on the lean group's
   runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-cycles-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the atom sits beside the card of the reservoir it is in; the labelled choices are
   exactly the processes that leave that reservoir; the cause line names the last process taken (or the reservoir);
   every card's amount is the model's at the drawn year (carbon in GtC and ppm, water in km³); no two cards overlap.
   After the states: a real tap on the first choice moves the atom along it, and a real tap on the human actor
   switches the change on. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__cyv, s = X.S(), G = X.G(), out = [];
  const cz = document.querySelector('.cyv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const b = G.box[s.at], tok = document.querySelector('.cyv-tok'), m = /translate\\(([\\d.\\-]+) ([\\d.\\-]+)\\)/.exec(tok.getAttribute('transform'));
  if (!X.busy() && m && Math.hypot(+m[1] - (b.x + b.w), +m[2] - b.y) > 30) out.push('the atom is not at ' + s.at);
  const pills = [...document.querySelectorAll('.cyv-opill text')].map(t => t.textContent.replace(/^\\d\\. /, ''));
  const want = X.options().map(id => window.ApEnvMath.cycles.proc(s.cy, id).name);
  if (!X.busy() && JSON.stringify(pills.slice().sort()) !== JSON.stringify(want.slice().sort())) out.push('choices ' + pills + ' for ' + want);
  if (!s.take) {
    if (s.last === 'run' && s.on) { if (!/Year \\d+/.test(cz)) out.push('cause line has no year: ' + cz); }
    else if (s.trail.length && X.options().length) { const p = window.ApEnvMath.cycles.proc(s.cy, s.trail[s.trail.length - 1]); if (!cz.includes(p.name)) out.push('cause line misses ' + p.name + ': ' + cz); }
  }
  const P = X.pools(), Y = window.ApEnvMath.cycles.CYCLES[s.cy];
  if (!Y.relative) Y.reservoirs.forEach(r => { const card = document.querySelector('.cyv-card[data-id="' + r.id + '"] .cyv-ramt'); if (!card) return out.push('no card ' + r.id); const v = P[r.id]; if (v < 1e6 && !card.textContent.startsWith(Math.round(v).toLocaleString('en-US'))) out.push(r.id + ' card ' + card.textContent + ' for ' + Math.round(v)); });
  const ids = Object.keys(G.box); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const A = G.box[ids[i]], B = G.box[ids[j]]; if (!(A.x + A.w <= B.x || B.x + B.w <= A.x || A.y + A.h <= B.y || B.y + B.h <= A.y)) out.push('cards ' + ids[i] + ' and ' + ids[j] + ' overlap'); }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__cyv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ cy: 'carbon', at: 'atm', trail: [], on: false }, 'c-start'), T({ at: 'plants', trail: ['photo'] }, 'c-plants'), T({ at: 'soil', trail: ['photo', 'death'] }, 'c-soil'),
  T({ at: 'fossil', trail: ['death', 'burial'] }, 'c-fossil-stuck'), T({ at: 'ocean', trail: ['uptake'] }, 'c-ocean'), T({ at: 'rock', trail: ['sediment'] }, 'c-rock'),
  T({ on: true, year: 40 }, 'c-run40'), T({ on: true, year: 100, take: true }, 'c-run-end'), T({ on: false }, 'c-off'),
  T({ cy: 'nitrogen', at: 'n2', trail: [], on: false }, 'n-start'), T({ at: 'nh4', trail: ['fix'] }, 'n-nh4'), T({ at: 'no3', trail: ['fix', 'nitr'] }, 'n-no3'), T({ at: 'dead', trail: ['assim', 'waste'] }, 'n-dead'),
  T({ on: true, year: 60 }, 'n-run'), T({ at: 'water', trail: ['leach'], on: true, year: 60 }, 'n-water-run'),
  T({ cy: 'phosphorus', at: 'rock', trail: [], on: false }, 'p-start'), T({ at: 'soil', trail: ['weather'] }, 'p-soil'), T({ at: 'sed', trail: ['runoff', 'sediment'] }, 'p-sed'), T({ on: true, year: 50 }, 'p-run'),
  T({ cy: 'water', at: 'ocean', trail: [], on: false }, 'w-start'), T({ at: 'atm', trail: ['evap'] }, 'w-atm'), T({ at: 'soil', trail: ['evap', 'lprecip'] }, 'w-soil'), T({ at: 'ground', trail: ['infil'] }, 'w-ground'),
  T({ at: 'ice', trail: [] }, 'w-ice-stuck'), T({ on: true, year: 80 }, 'w-run'),
  T({ cy: 'carbon', on: false, at: 'atm', trail: [] }, 'back-carbon')
];
const fitNeed = `return { 'first choice': document.querySelector('.cyv-otap:not([hidden])') || document.querySelector('.cyv-atap'), 'human actor': document.querySelector('.cyv-atap'), 'atom': document.querySelector('.cyv-tok') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__cyv.set({ cy: 'carbon', at: 'atm', trail: [], on: false })); await page.waitForTimeout(300);
  const b = await page.locator('.cyv-otap:not([hidden])').first().boundingBox();
  const lab = await page.locator('.cyv-otap:not([hidden])').first().getAttribute('aria-label');
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); await o.settle(page); n++;
  const s = await page.evaluate(() => window.__cyv.S());
  if (s.at === 'atm') out.push('a tap on "' + lab + '" did not move the atom');
  const a = await page.locator('.cyv-atap').boundingBox();
  await page.mouse.click(a.x + a.width / 2, a.y + a.height / 2); await page.waitForTimeout(400); n++;
  const s2 = await page.evaluate(() => window.__cyv.S()); if (!s2.on) out.push('a tap on the power plant did not start the change');
  await o.settle(page);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the taps: ' + m));
  await page.evaluate(() => window.__cyv.set({ on: false }));
  return { out, n };
}
await run({ name: 'Cycles', page: '/environmental-science/tools/cycles.html', api: '__cyv', cueKeys: ['apenv-cycles-move'], sceneSel: '.cyv-scene', rootSel: '.cyv', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__cyv.set({ cy: 'carbon', on: true, year: 0 })); for (let y = 0; y <= 100; y += 2) { await page.evaluate(y => window.__cyv.set({ on: true, year: y }), y); await page.waitForTimeout(16); } for (const p of ['photo', 'death', 'decomp']) { await page.evaluate(p => window.__cyv.move(p), p); await page.waitForTimeout(1300); } } });
