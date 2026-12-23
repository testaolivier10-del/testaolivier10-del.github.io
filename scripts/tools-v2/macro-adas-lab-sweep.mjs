/* Tools v2 sweep for AP® Macroeconomics AD-AS lab (docs/tools-v2-apmacro-adas-lab-brief.md), on the lean runner
   (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-adas-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the town's numbers are read off the drawn crossing (real GDP, unemployment, the price
   level, the wage in the long run), lit windows and the queue match them, the crossing on the graph is where the
   drawn AD and SRAS meet, E2 (or E3) and the gap's label show only once the curves rest, the gap's words match the
   side of LRAS the crossing is on, and the cause line names each curve that moved, its way. After the states: a real
   drag of the AD knob one step left, frames during the glide (no E2 until it rests), a tap on a cause, and the long
   run played to the end. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__adx, s = X.S(), out = [], G = window.ApMacroGraph;
  const cz = document.querySelector('.adx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const pills = [...document.querySelectorAll('.adx-pill text')].map(t => t.textContent);
  const money = v => '$' + Math.round(v).toLocaleString('en-US');
  if (s.tab === 'sr' || s.tab === 'lr') {
    let e, yf = 5, wage = null;
    if (s.tab === 'sr') { e = G.eq({ kind: 'adas' }, { AD: s.sa, SRAS: s.ss }); yf = 5 + s.sl; }
    else { const a = s.lr.kind === 'rec' ? -1 : 1, sh = -a * s.lr.st; e = G.eq({ kind: 'adas' }, { AD: a, SRAS: sh }); wage = 20 - 0.8 * sh; }
    const n = X.nums(e[0], e[1], yf);
    if (!pills.includes('Real GDP ' + money(n.gdp) + ' bn')) out.push('GDP pill ' + pills.join(' / ') + ' for ' + money(n.gdp));
    if (!pills.includes('Unemployment ' + n.u.toFixed(1) + '%')) out.push('unemployment pill for ' + n.u.toFixed(1));
    if (!pills.includes('Price level ' + n.pl.toFixed(0))) out.push('price pill for ' + n.pl.toFixed(0));
    const lit = document.querySelectorAll('.adx-win.is-lit').length, want = Math.max(0, Math.min(12, Math.round(6 + 3 * (e[0] - 5))));
    if (lit !== want) out.push(lit + ' lit windows for ' + want);
    const ppl = document.querySelectorAll('.adx-person').length; if (ppl !== Math.floor(n.u + 1e-9)) out.push(ppl + ' people for ' + n.u.toFixed(1) + '%');
    if (wage != null) { const wt = [...document.querySelectorAll('.adx-wtext')].map(t => t.textContent)[0]; if (wt !== 'Wage $' + wage.toFixed(2) + '/h') out.push('wage ' + wt + ' for ' + wage.toFixed(2)); }
    const rest = s.tab === 'sr' ? (!s.drag && s.sa === s.a && s.ss === s.s && s.sl === s.l) : (s.lr.st === s.lr.t);
    const eLab = [...document.querySelectorAll('.adx .mac-gr-pt .mac-gr-plabel')].map(t => t.textContent);
    const moved = s.tab === 'sr' ? (s.a || s.s) : (s.lr.t <= 0 || s.lr.t >= 1);
    if (!rest && eLab.length) out.push('an E label while the curves move');
    if (rest && moved && s.tab === 'sr' && !eLab.includes('E2')) out.push('no E2 at rest');
    if (rest && s.tab === 'lr' && s.lr.t >= 1 && !eLab.includes('E3')) out.push('no E3 at the end of the long run');
    const gl = [...document.querySelectorAll('.adx-gapl text')].map(t => t.textContent);
    const side = e[0] < yf - 0.01 ? 'Recessionary gap' : e[0] > yf + 0.01 ? 'Inflationary gap' : '';
    if (s.tab === 'sr' && rest && (gl[0] || '') !== side) out.push('gap label "' + gl[0] + '" for ' + (side || 'no gap'));
    if (s.tab === 'sr' && rest) {
      if (s.a && !cz.includes('AD ' + (s.a > 0 ? 'right' : 'left'))) out.push('cause line misses AD: ' + cz);
      if (s.s && !cz.includes('SRAS ' + (s.s > 0 ? 'right' : 'left'))) out.push('cause line misses SRAS: ' + cz);
      if (s.l && !cz.includes('LRAS ' + (s.l > 0 ? 'right' : 'left'))) out.push('cause line misses LRAS: ' + cz);
      if ((s.a || s.s) && side && !cz.toLowerCase().includes(side.toLowerCase())) out.push('cause line gap: ' + cz);
    }
    if (s.tab === 'lr' && s.lr.t > 0 && s.lr.t < 1 && !cz.includes('$' + wage.toFixed(2))) out.push('long run cause line wage: ' + cz);
  } else {
    const o = s.pc, rest = !s.drag && o.sa === o.a && o.ss === o.s;
    if (rest && (o.a || o.s)) { const b = [...document.querySelectorAll('.adx .mac-gr-pt[data-pt="point"] text')].map(t => t.textContent); if (!b.includes('B')) out.push('no point B on the Phillips curves'); }
    if (rest && o.a && !cz.includes('along SRPC')) out.push('cause line: ' + cz);
    if (rest && o.s && !cz.includes('SRPC shifts ' + (o.s > 0 ? 'left' : 'right'))) out.push('cause line SRPC: ' + cz);
  }
  return { out, n: 10 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__adx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'sr', a: 0, s: 0, l: 0 }, 'sr-start'), T({ a: -1, s: 0, l: 0, cause: 'conf-down' }, 'sr-confidence-down'), T({ a: 0, s: -1, l: 0, cause: 'oil-up' }, 'sr-oil-shock'),
  T({ a: 0, s: 2, l: 1, cause: 'tech' }, 'sr-technology'), T({ a: 1, s: -1, l: 0 }, 'sr-both'), T({ a: 2, s: 0, l: 0 }, 'sr-ad-two'), T({ a: -2, s: 2, l: -1 }, 'sr-extreme'),
  T({ tab: 'lr', kind: 'rec', t: 0 }, 'lr-rec-now'), T({ kind: 'rec', t: 0.5 }, 'lr-rec-half'), T({ kind: 'rec', t: 1 }, 'lr-rec-end'), T({ kind: 'inf', t: 0 }, 'lr-inf-now'), T({ kind: 'inf', t: 1 }, 'lr-inf-end'),
  T({ tab: 'pc', pc: { a: 1, s: 0 } }, 'pc-ad-right'), T({ pc: { a: 0, s: -1 } }, 'pc-sras-left'), T({ pc: { a: -1, s: 1 } }, 'pc-both'),
  T({ tab: 'sr', a: 0, s: 0, l: 0 }, 'back-sr')
];
const fitNeed = `const s = window.__adx.S(); return s.tab === 'lr' ? { 'time knob': document.querySelector('.adx .tk2-drag:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.adx-graphs svg') } : { 'AD knob': document.querySelector('.adx .tk2-handle:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.adx-graphs svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__adx.set({ tab: 'sr', a: 0, s: 0, l: 0 })); await page.waitForTimeout(250);
  const k = await page.locator('.adx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => { const G = window.__adx.G(), r = G.graph; return r.w / 320 * 25; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 - step * i / 10, k.y + k.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up();
  // frames during the glide to the whole step: no E2 until it rests
  for (let f = 0; f < 6; f++) { const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('glide frame ' + f + ': ' + m)); await page.waitForTimeout(40); n++; }
  await o.settle(page);
  let s = await page.evaluate(() => window.__adx.S()); if (s.a !== -1) out.push('a drag of one step left ended at AD ' + s.a); n++;
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  await page.locator('.adx-tile[data-c="oil-up"]').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__adx.S()); if (s.s !== -1) out.push('the oil tile left SRAS at ' + s.s);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the oil tile: ' + m));
  await page.evaluate(() => window.__adx.set({ tab: 'lr', kind: 'rec', t: 0 })); await page.waitForTimeout(200);
  await page.locator('.adx-play').click(); await page.waitForTimeout(400);
  for (let f = 0; f < 4; f++) { const a2 = await page.evaluate(() => window.__agree()); a2.out.forEach(m => out.push('long run frame ' + f + ': ' + m)); await page.waitForTimeout(250); n++; }
  await o.settle(page); s = await page.evaluate(() => window.__adx.S()); if (s.lr.t < 1) out.push('Play stopped at ' + s.lr.t);
  return { out, n };
}
await run({ name: 'AD-AS lab', page: '/macroeconomics/tools/adas-lab.html', api: '__adx', premium: true, sceneSel: '.adx-scene', rootSel: '.adx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-adx', 'apmacro-adx-lr', 'apmacro-adx-ad', 'apmacro-adx-sras', 'apmacro-adx-lras', 'apmacro-adx-time'],
  perf: async page => { const k = await page.locator('.adx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 60 * Math.sin(i / 8), k.y + k.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
