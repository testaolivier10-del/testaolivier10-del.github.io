/* Tools v2 sweep for AP® Macroeconomics Forex lab (docs/tools-v2-apmacro-forex-lab-brief.md), on the lean runner
   (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-forex-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the board reads the price of the val at the drawn crossing and the lum's as exactly 1 ÷
   it; the crates on each ship are the exports and imports at that rate (with the change's own push when it starts in
   trade: review M1, both steps of all six trade events, crates the change's way and the cause line's counts); on Balance of payments the financial account is
   20 billion vals per point of rate difference and the current account its mirror, and the sum reads 0. After the
   states: a real drag of the demand for vals one step right. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__fxx, s = X.S(), out = [], txt = sel => [...document.querySelectorAll(sel)].map(t => t.textContent), r2 = v => (Math.round(v * 100) / 100).toFixed(2);
  const y = s.tab === 'market' ? 5 + (s.sd - s.ss) / 2 : 5 + (s.sr - 3) / 2, p = X.priceVal(y), bv = txt('.fxx-bv');
  if (bv[0] !== '1 val = ' + r2(p) + ' lums') out.push('board ' + bv[0] + ' for ' + r2(p));
  if (bv[1] !== '1 lum = ' + r2(1 / p) + ' vals') out.push('board ' + bv[1] + ' for ' + r2(1 / p));
  const ex = document.querySelectorAll('.fxx-ship.is-v .fxx-crate').length, im = document.querySelectorAll('.fxx-ship.is-l .fxx-crate').length;
  const tr = s.tr || { ex: 0, im: 0 }, wEx = X.exportsAt(p, tr.ex), wIm = X.importsAt(p, tr.im);
  if (ex !== wEx || im !== wIm) out.push('crates ' + ex + '/' + im + ' for ' + wEx + '/' + wIm);
  // review M1: a change that starts in trade moves its ship its own way at step 1 and is still that way after the rate
  // (step 2), and the cause line's crate counts are the ships' at each step
  const ev = s.tab === 'market' && s.ev && X.EVENTS.find(e => e.id === s.ev);
  if (ev && ev.tr) {
    const line = document.querySelector('.fxx-lines').textContent, B = X.priceVal(5);
    const n1 = { ex: X.exportsAt(B, tr.ex), im: X.importsAt(B, tr.im) }, got = { ex, im };
    for (const k of ['ex', 'im']) {
      const name = k === 'ex' ? 'exports' : 'imports';
      if (tr[k] && Math.sign(n1[k] - 10) !== tr[k]) out.push(ev.id + ': step 1 moves ' + name + ' against the change');
      if (tr[k] && Math.sign(got[k] - 10) !== tr[k]) out.push(ev.id + ': ' + name + ' ' + got[k] + ' crates run against the change (from 10)');
      if (tr[k] && !line.includes(name + ' 10 → ' + n1[k])) out.push(ev.id + ': the cause line lacks step 1 "' + name + ' 10 → ' + n1[k] + '"');
      if (s.step === 2 && !line.includes(name + ' ' + (tr[k] ? n1[k] : 10) + ' → ' + got[k])) out.push(ev.id + ': the cause line lacks step 2 "' + name + ' → ' + got[k] + '"');
      if (s.step === 1 && got[k] !== (tr[k] ? n1[k] : 10)) out.push(ev.id + ': at step 1 the ' + name + ' ship shows ' + got[k]);
    }
  }
  if (s.tab === 'bop') { const fa = 20 * (s.sr - 3), lv = txt('.fxx-lv'); const want = [fa, -fa].map(v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)));
    if (lv[0] !== want[0] || lv[1] !== want[1]) out.push('ledger ' + lv.join(',') + ' for ' + want.join(','));
    if (!txt('.fxx-sum').join('').endsWith('= 0')) out.push('the sum does not read 0'); }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__fxx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'market', d: 0, s: 0, view: 'val' }, 'm-start'),
  T({ ev: 'rate-h' }, 'm-rate-home'), T({ ev: 'rate-f' }, 'm-rate-abroad'), T({ ev: 'inc-f' }, 'm-income-abroad'), T({ ev: 'inc-h' }, 'm-income-home'),
  T({ ev: 'price-h' }, 'm-prices-home'), T({ ev: 'price-f' }, 'm-prices-abroad'), T({ ev: 'tour' }, 'm-tourists'), T({ ev: 'taste-h' }, 'm-tastes-home'),
  T({ ev: 'inc-f', step: 1 }, 'm-income-abroad-1'), T({ ev: 'inc-h', step: 1 }, 'm-income-home-1'), T({ ev: 'price-h', step: 1 }, 'm-prices-home-1'),
  T({ ev: 'price-f', step: 1 }, 'm-prices-abroad-1'), T({ ev: 'tour', step: 1 }, 'm-tourists-1'), T({ ev: 'taste-h', step: 1 }, 'm-tastes-home-1'),
  T({ d: 2, s: -2, base: { d: 0, s: 0 } }, 'm-most-up'), T({ d: -2, s: 2, base: { d: 0, s: 0 } }, 'm-most-down'), T({ d: 1, s: 1, base: { d: 0, s: 0 } }, 'm-cancel'),
  T({ ev: 'rate-h', view: 'lum' }, 'm-mirror-view'),
  T({ tab: 'bop', r: 3, rb: 3 }, 'b-start'), T({ r: 4.5, rb: 3 }, 'b-in'), T({ r: 1, rb: 3 }, 'b-out'), T({ r: 5, rb: 1 }, 'b-most'),
  T({ tab: 'market', d: 0, s: 0, view: 'val' }, 'back-market')
];
const fitNeed = `return { 'main knob': [...document.querySelectorAll('.fxx .tk2-handle:not([hidden]) .tk2-knob, .fxx .tk2-drag:not([hidden]) .tk2-knob')][0], 'picture': document.querySelector('.fxx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__fxx.set({ tab: 'market', d: 0, s: 0, view: 'val' })); await page.waitForTimeout(250);
  const k = await page.locator('.fxx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__fxx.G().gv.w / 320 * 25);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + step * i / 10, k.y + k.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  const s = await page.evaluate(() => window.__fxx.S()); if (s.d !== 1) out.push('a drag of demand one step right left it at ' + s.d);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  return { out, n };
}
await run({ name: 'Forex lab', page: '/macroeconomics/tools/forex-lab.html', api: '__fxx', premium: true, sceneSel: '.fxx-scene', rootSel: '.fxx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-fxx', 'apmacro-fxx-b', 'apmacro-fxx-d', 'apmacro-fxx-s', 'apmacro-fxx-r'],
  perf: async page => { const k = await page.locator('.fxx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 60 * Math.sin(i / 8), k.y + k.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
