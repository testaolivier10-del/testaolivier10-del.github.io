/* Tools v2 sweep for AP® Macroeconomics PPC and trade (docs/tools-v2-apmacro-ppc-trade-brief.md), on the lean runner
   (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-ppc-trade-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: The PPC: the kitchen's pizzas and the factory's robots are the drawn point's, every worker
   is drawn, the robot makers and idle ones are counted right, the step's pill is the next worker's cost; Who has the
   advantage: the table's numbers and costs are the countries' (hours = 120 ÷ output), comparative advantage names the
   lower cost; Gains from trade: each consumption label and gain matches ApMacroMath.ppcTrade.trade. After the states:
   a real drag of the point two workers right, and of the terms knob into the band. Free tool (no Premium stub). */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ptx, s = X.S(), out = [], txt = sel => [...document.querySelectorAll(sel)].map(t => t.textContent), PT = window.ApMacroMath.ppcTrade, n = PT.n, nn = v => n(Math.round(v * 100) / 100);
  if (s.tab === 'ppc') { const P = s.p, c = X.crew(P.shape, P.ev), set = P.skr === P.kr && P.sidle === P.idle;
    if (set) { const r = X.robotsAt(c, P.kr), p = X.pizzasAt(c, P.kr, P.idle), o = txt('.ptx-out').join(' ');
      if (!o.includes(String(Math.round(p))) || !o.includes(String(Math.round(r)))) out.push('outputs ' + o + ' for ' + r + ' robots, ' + p + ' pizzas');
      if (document.querySelectorAll('.ptx-wk').length !== c.N) out.push(document.querySelectorAll('.ptx-wk').length + ' workers drawn for ' + c.N);
      if (document.querySelectorAll('.ptx-wk.is-r').length !== P.kr) out.push('robot makers ' + document.querySelectorAll('.ptx-wk.is-r').length + ' for ' + P.kr);
      if (document.querySelectorAll('.ptx-wk.is-i').length !== P.idle) out.push('idle ' + document.querySelectorAll('.ptx-wk.is-i').length + ' for ' + P.idle);
      const g = X.G(); if (g.piles && (g.piles.pz !== Math.round(Math.round(p) / 5) || g.piles.rb !== Math.round(Math.round(r) / 5) || document.querySelectorAll('.ptx-pz').length !== g.piles.pz || document.querySelectorAll('.ptx-rb2').length !== g.piles.rb)) out.push('piles ' + JSON.stringify(g.piles) + ' for ' + p + ' pizzas and ' + r + ' robots');
      const pill = txt('.ptx-costp text').join(''); if (P.idle === 0 && P.kr < c.N) { const cost = c.p[P.kr] * c.k; if (!pill.includes('cost ' + nn(cost) + ' pizzas: ' + nn(cost / c.r) + ' each')) out.push('step pill ' + pill + ' for ' + cost); } } }
  else if (s.tab === 'adv') { const A = s.a.A, B = s.a.B, td = txt('.ptx-td'), inp = s.a.view === 'input';
    const want = [A, B].flatMap(k => [inp ? n(120 / k.x) : n(k.x), inp ? n(120 / k.y) : n(k.y)]);
    const got = [td[1], td[2], td[6], td[7]]; if (got.join() !== want.join()) out.push('table ' + got.join() + ' for ' + want.join());
    const res = txt('.ptx-res.is-ca').join(' '), aw = A.y / A.x, bw = B.y / B.x;
    if (Math.abs(aw - bw) > 1e-9 && !res.includes('in wheat: ' + (aw < bw ? 'Avalon' : 'Brio'))) out.push('comparative advantage ' + res); }
  else { const sc = PT.SCENARIOS[s.t.sc], T1 = PT.trade(sc, s.t.sT, true), set = s.t.son === (s.t.on ? 1 : 0) && s.t.sT === s.t.t, cv = txt('.ptx-cv');
    if (set && s.t.on) ['A', 'B'].forEach((k, i) => { const a = T1.after[k]; if (!cv[i] || !cv[i].includes(nn(a[0]) + ', ' + nn(a[1]))) out.push(sc[k].name + ' consumes ' + cv[i] + ' for ' + a.map(nn).join(', ')); const g = T1.gain[k]; if (Math.abs(g) > 0.01 && !cv[i].includes(nn(Math.abs(g)))) out.push(sc[k].name + ' gain ' + cv[i] + ' for ' + g); }); }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__ptx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'ppc', p: { shape: 'bowed', ev: null, prevEv: null, kr: 4, idle: 0, last: null } }, 'p-start'),
  T({ p: { kr: 0, last: 'move' } }, 'p-all-pizza'), T({ p: { kr: 9, last: 'move' } }, 'p-nine'), T({ p: { kr: 10, last: 'move' } }, 'p-all-robots'),
  T({ p: { kr: 3, idle: 4, last: 'move' } }, 'p-inside'), T({ p: { shape: 'straight', kr: 5, idle: 0, last: 'shape' } }, 'p-straight'),
  T({ p: { shape: 'bowed', ev: 'tech', prevEv: null, kr: 4, idle: 0, last: 'tech' } }, 'p-tech'), T({ p: { ev: 'more', prevEv: null, kr: 4, last: 'more' } }, 'p-more'),
  T({ p: { ev: 'disaster', prevEv: null, kr: 4, last: 'disaster' } }, 'p-disaster'), T({ p: { ev: null, prevEv: null, kr: 4, idle: 3, last: 'recession' } }, 'p-recession'),
  T({ tab: 'adv', a: { A: { x: 40, y: 20 }, B: { x: 30, y: 30 }, view: 'output', last: 'A' } }, 'a-start'),
  T({ a: { view: 'input' } }, 'a-hours'), T({ a: { A: { x: 60, y: 60 }, B: { x: 10, y: 20 }, view: 'output', last: 'A' } }, 'a-both-abs'),
  T({ a: { A: { x: 20, y: 20 }, B: { x: 30, y: 30 }, last: 'B' } }, 'a-same-cost'), T({ a: { A: { x: 10, y: 60 }, B: { x: 60, y: 10 }, view: 'input', last: 'B' } }, 'a-extreme'),
  T({ tab: 'trade', t: { sc: 0, on: false, t: 0.75 } }, 't-alone'), T({ t: { on: true, t: 0.75 } }, 't-trade'), T({ t: { on: true, t: 0.4 } }, 't-below'), T({ t: { on: true, t: 1.4 } }, 't-above'),
  T({ t: { sc: 1, on: true, t: 0.7 } }, 't-cars'), T({ t: { sc: 2, on: true, t: 0.6 } }, 't-tea'), T({ t: { sc: 2, on: true, t: 1.6 } }, 't-tea-top'), T({ t: { sc: 0, on: true, t: 0.15 } }, 't-left-end'),
  T({ tab: 'ppc', p: { shape: 'bowed', ev: null, prevEv: null, kr: 4, idle: 0, last: null } }, 'back-ppc')
];
const fitNeed = `return { 'main knob': [...document.querySelectorAll('.ptx .tk2-handle:not([hidden]) .tk2-knob, .ptx .tk2-drag:not([hidden]) .tk2-knob')][0], 'picture': document.querySelector('.ptx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ptx.set({ tab: 'ppc', p: { shape: 'bowed', ev: null, prevEv: null, kr: 4, idle: 0, last: null } })); await page.waitForTimeout(250);
  const k = await page.locator('.ptx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const tgt = await page.evaluate(() => { const g = window.__ptx.G(), c = window.__ptx.crew('bowed', null), xm = Math.max(c.N * c.r, 60) * 1.12, ym = Math.max(window.__ptx.pizzasAt(c, 0, 0), 120) * 1.12, r = document.querySelector('.ptx-scene').getBoundingClientRect();
    return [r.left + g.plot.x + 30 / xm * g.plot.w, r.top + g.plot.y + g.plot.h - window.__ptx.pizzasAt(c, 6, 0) / ym * g.plot.h]; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + (tgt[0] - k.x - k.width / 2) * i / 10, k.y + k.height / 2 + (tgt[1] - k.y - k.height / 2) * i / 10); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__ptx.S()); if (s.p.kr !== 6 || s.p.idle !== 0) out.push('a drag along the PPC to 30 robots left ' + s.p.kr + ' robot makers, ' + s.p.idle + ' idle');
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the point drag: ' + m));
  await page.evaluate(() => window.__ptx.set({ tab: 'trade', t: { sc: 0, on: true, t: 0.3 } })); await page.waitForTimeout(250);
  await page.locator('.ptx .tk2-drag:not([hidden]) .tk2-knob').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(150);
  const kt = await page.locator('.ptx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(), U = await page.evaluate(() => window.__ptx.G().ruler);
  const tx = await page.evaluate(U => document.querySelector('.ptx-scene').getBoundingClientRect().left + U.x0 + (0.75 - 0.15) / (1.6 - 0.15) * (U.x1 - U.x0), U);
  await page.mouse.move(kt.x + kt.width / 2, kt.y + kt.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(kt.x + kt.width / 2 + (tx - kt.x - kt.width / 2) * i / 10, kt.y + kt.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__ptx.S()); if (Math.abs(s.t.t - 0.75) > 0.051) out.push('the terms dragged to 0.75 read ' + s.t.t);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the terms drag: ' + m));
  return { out, n };
}
await run({ name: 'PPC and trade', page: '/macroeconomics/tools/ppc-trade.html', api: '__ptx', premium: false, sceneSel: '.ptx-scene', rootSel: '.ptx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-ptx', 'apmacro-ptx-a', 'apmacro-ptx-t', 'apmacro-ptx-pt', 'apmacro-ptx-end', 'apmacro-ptx-terms'],
  perf: async page => { const k = await page.locator('.ptx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 80 * Math.sin(i / 8), k.y + k.height / 2 + 40 * Math.sin(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
