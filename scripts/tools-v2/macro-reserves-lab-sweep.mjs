/* Tools v2 sweep for AP® Macroeconomics Reserves lab (docs/tools-v2-apmacro-reserves-lab-brief.md), on the lean runner
   (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-reserves-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Ample: the board's IORB rate, policy rate (where the drawn curves cross) and loan rate,
   one gold bar per $0.1 trillion of reserves; Limited: the banner's reserves × multiplier = money supply, one bar per
   $10 billion of reserves and one note per $10 billion of deposits, the money supply = reserves ÷ the ratio. After the
   states: a real drag of the IORB knob up two steps and of the bond desk to Buy $20B. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__rlx, s = X.S(), g = X.G(), out = [], txt = sel => [...document.querySelectorAll(sel)].map(t => t.textContent);
  const pc = v => (Math.round(v * 100) / 100).toFixed(2) + '%', bn = v => '$' + Math.round(v).toLocaleString('en-US') + 'B';
  if (s.tab === 'ample') {
    const A = s.a, rate = X.rate(A.si, A.sR), bv = txt('.rlx-bv');
    if (bv[0] !== pc(A.si)) out.push('board IORB ' + bv[0] + ' for ' + pc(A.si));
    if (bv[1] !== pc(rate)) out.push('board policy rate ' + bv[1] + ' for ' + pc(rate));
    if (bv[2] !== pc(rate + 3)) out.push('board loans ' + bv[2]);
    const bars = document.querySelectorAll('.rlx-bar').length; if (bars !== Math.round(A.sR * 4)) out.push(bars + ' bars for ' + A.sR);
    const res = txt('.rlx-res').join(' '); if (!res.includes('$' + (Math.round(A.sR * 4) / 10).toFixed(1))) out.push('reserves label ' + res);
    // the crossing drawn on the graph is the board's policy rate: flat part when reserves are ample
    if (A.sR >= 4 && Math.abs(rate - A.si) > 1e-9) out.push('policy rate off the flat part');
  } else {
    const L = s.l, now = X.limited(L), settled = L.sx === now.x;
    if (settled) {
      const ban = txt('.rlx-banner text').join(' ');
      if (!ban.includes(bn(now.R)) || !ban.includes(bn(now.M))) out.push('banner ' + ban + ' for ' + bn(now.R) + ' and ' + bn(now.M));
      if (Math.abs(now.M - now.R / L.rr) > 1e-6) out.push('money supply is not reserves ÷ ratio');
      // whole bars and notes, and a half one for $5 billion (review S11)
      const cnt = c => document.querySelectorAll(c).length - document.querySelectorAll(c + '.is-half').length / 2, half = v => Math.round(v * 2) / 2;
      const bars = cnt('.rlx-bar'), notes = cnt('.rlx-note');
      if (bars !== half(now.R / 10)) out.push(bars + ' bars for ' + now.R);
      if (notes !== half(now.M / 10)) out.push(notes + ' notes for ' + now.M);
    }
  }
  return { out, n: 5 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__rlx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'ample', a: { iorb: 3, R: 7 } }, 'a-start'),
  T({ a: { iorb: 4, base: { iorb: 3, R: 7 }, last: 'iorb' } }, 'a-iorb-up'),
  T({ a: { iorb: 1.5, base: { iorb: 3, R: 7 }, last: 'iorb' } }, 'a-iorb-down'),
  T({ a: { iorb: 3, R: 8.5, base: { iorb: 3, R: 7 }, last: 'R' } }, 'a-buy-bonds'),
  T({ a: { iorb: 3, R: 5, base: { iorb: 3, R: 7 }, last: 'R' } }, 'a-sell-ample'),
  T({ a: { iorb: 3, R: 2.5, base: { iorb: 3, R: 7 }, last: 'R' } }, 'a-scarce'),
  T({ a: { iorb: 5, R: 1.5, base: { iorb: 5, R: 4 }, last: 'R' } }, 'a-scarce-top'),
  T({ tab: 'limited', l: { bonds: 0, disc: 3.5, rr: 0.1 } }, 'l-start'),
  T({ l: { bonds: 20, base: { bonds: 0, disc: 3.5, rr: 0.1 }, last: 'bonds' } }, 'l-buy'),
  T({ l: { bonds: -30, base: { bonds: 0, disc: 3.5, rr: 0.1 }, last: 'bonds' } }, 'l-sell'),
  T({ l: { bonds: 0, disc: 2.5, base: { bonds: 0, disc: 3.5, rr: 0.1 }, last: 'disc' } }, 'l-discount-down'),
  T({ l: { bonds: 0, disc: 3.5, rr: 0.25, base: { bonds: 0, disc: 3.5, rr: 0.1 }, last: 'rr' } }, 'l-rr-up'),
  T({ l: { bonds: 15, disc: 3.5, rr: 0.2, base: { bonds: 0, disc: 3.5, rr: 0.2 }, last: 'bonds' } }, 'l-half-up'),
  T({ l: { bonds: -15, disc: 3.5, rr: 0.1, base: { bonds: 0, disc: 3.5, rr: 0.1 }, last: 'bonds' } }, 'l-half-down'),
  T({ l: { bonds: 30, disc: 2.5, rr: 0.1, base: { bonds: 30, disc: 2.5, rr: 0.2 }, last: 'rr' } }, 'l-most'),
  T({ tab: 'ample', a: { iorb: 3, R: 7 } }, 'back-ample')
];
const fitNeed = `return { 'main knob': [...document.querySelectorAll('.rlx .tk2-handle:not([hidden]) .tk2-knob, .rlx .tk2-drag:not([hidden]) .tk2-knob')][0], 'picture': document.querySelector('.rlx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__rlx.set({ tab: 'ample', a: { iorb: 3, R: 7 } })); await page.waitForTimeout(250);
  const k = await page.locator('.rlx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => { const g = window.__rlx.G().graph; return g.w / 320 * 22.6 * 0.5; });   // 0.5 of a graph unit: two 0.25 steps
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - step * i / 10); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__rlx.S()); if (Math.abs(s.a.iorb - 3.5) > 0.26) out.push('a drag of IORB up left it at ' + s.a.iorb);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the IORB drag: ' + m));
  await page.evaluate(() => window.__rlx.set({ tab: 'limited', l: { bonds: 0, disc: 3.5, rr: 0.1 } })); await page.waitForTimeout(250);
  const kb = await page.locator('.rlx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(), D = await page.evaluate(() => window.__rlx.G().desk);
  const sx = await page.evaluate(D => document.querySelector('.rlx-scene').getBoundingClientRect().left + D.x0 + (D.x1 - D.x0) * 50 / 60, D);
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(kb.x + kb.width / 2 + (sx - kb.x - kb.width / 2) * i / 10, kb.y + kb.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__rlx.S()); if (s.l.bonds !== 20) out.push('the bond desk dragged to Buy $20B reads ' + s.l.bonds);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the desk drag: ' + m));
  return { out, n };
}
await run({ name: 'Reserves lab', page: '/macroeconomics/tools/reserves-lab.html', api: '__rlx', premium: true, sceneSel: '.rlx-scene', rootSel: '.rlx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-rlx', 'apmacro-rlx-l', 'apmacro-rlx-iorb', 'apmacro-rlx-res', 'apmacro-rlx-bonds', 'apmacro-rlx-disc', 'apmacro-rlx-rr'],
  perf: async page => { const k = await page.locator('.rlx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 60 * Math.abs(Math.sin(i / 8))); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
