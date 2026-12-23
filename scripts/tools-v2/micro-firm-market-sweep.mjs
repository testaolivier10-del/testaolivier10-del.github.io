/* Tools v2 sweep for AP® Microeconomics Firm and market (docs/tools-v2-apmicro-firm-market-brief.md), on the lean
   runner (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-firm-market-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: the market price is where the drawn supply (the firms' MC)
   meets demand; one stall for every 10 firms and one crate for every 10 units the firm makes; the price mark and the
   cause line show that price; the drawn box's height is P − ATC at q and its label is (P − ATC) × q; on Long run the
   price reaches minimum ATC ($6.00) only at the end; on Monopoly Q is where MR = MC, the price is read from demand
   (above MC), and the queue is Q in tens. After the states: a real drag of market demand, frames during it. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__fmx, s = X.S(), M = X.model, out = [];
  if (X.busy()) return { out, n: 1 };
  const cz = document.querySelector('.fmx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const T = [...document.querySelectorAll('.fmx-svg text')].map(t => t.textContent);
  const c2 = v => '$' + Math.abs(v).toFixed(2), d0 = v => '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
  const g = X.G();
  if (s.tab === 'sr' || s.tab === 'lr') {
    const A = s.tab === 'sr' ? 11 + s.sa : 11 + 2 * s.lr.dir, n = s.tab === 'sr' ? 100 : 100 + (M.longRunN(A) - 100) * s.lr.st, e = M.market(A, n);
    if (!T.includes(c2(e.P))) out.push('no price mark ' + c2(e.P));
    if (!cz.includes(c2(e.P))) out.push('cause line price: ' + cz);
    const stalls = document.querySelectorAll('.fmx-stall').length; if (stalls !== Math.round(n / 10)) out.push(stalls + ' stalls for ' + n.toFixed(1) + ' firms');
    const crates = document.querySelectorAll('.fmx-crate').length; if (crates !== Math.round(e.q / 10)) out.push(crates + ' crates for q ' + e.q.toFixed(1));
    const atc = M.atc(e.q), box = document.querySelector('.fmx-profit, .fmx-loss');
    if (Math.abs(e.P - atc) > 0.004) { if (!box) out.push('no profit or loss box'); else { const hpx = box.height.baseVal.value, want = Math.abs(e.P - atc) / 12 * g.fm.h; if (Math.abs(hpx - want) > 1) out.push('box height ' + hpx.toFixed(1) + ' for ' + want.toFixed(1)); if (box.classList.contains('fmx-profit') !== (e.P > atc)) out.push('box colour'); } }
    const pr = (e.P - atc) * e.q; if (Math.abs(e.P - atc) > 0.03 && !T.some(t => t === (pr > 0 ? 'Profit ' : 'Loss ') + d0(pr))) out.push('box label for ' + pr.toFixed(0));
    if (s.tab === 'lr') { const end = s.lr.t >= 1; if (end && Math.abs(e.P - 6) > 0.005) out.push('long run ends at ' + e.P); if (end && !document.querySelector('.fmx .tk2-cause.is-take')) out.push('no takeaway at the end'); }
  } else {
    const e = M.mono(20 + s.smo);
    if (!T.includes(c2(e.P))) out.push('no monopoly price mark ' + c2(e.P));
    if (!(e.P > e.mc)) out.push('price not above MC');
    if (Math.abs(e.mr - e.mc) > 1e-6) out.push('MR is not MC at Q');
    if (!T.includes('Profit ' + d0(e.profit))) out.push('profit label ' + d0(e.profit));
    if (!cz.includes('DWL ' + d0(e.dwl))) out.push('cause line DWL: ' + cz);
    const buy = document.querySelectorAll('.fmx-person:not(.is-out)').length; if (buy !== Math.round(e.Q / 10)) out.push(buy + ' buying for Q ' + e.Q.toFixed(1));
    const priced = document.querySelectorAll('.fmx-person.is-out').length; if (priced !== Math.round(e.Qa / 10) - Math.round(e.Q / 10)) out.push(priced + ' priced out');
  }
  return { out, n: 9 };
};`;
const S = (o, label) => ({ label, go: `window.__fmx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'sr', a: 0 }, 'sr-start'), S({ a: 3 }, 'sr-high'), S({ a: 1.5 }, 'sr-up'), S({ a: -1.5 }, 'sr-down'), S({ a: -3 }, 'sr-low'),
  S({ tab: 'lr', dir: 1, t: 0 }, 'lr-up-now'), S({ t: 0.5 }, 'lr-up-half'), S({ t: 1 }, 'lr-up-end'), S({ dir: -1, t: 0 }, 'lr-down-now'), S({ t: 1 }, 'lr-down-end'),
  S({ tab: 'mono', mo: 0, cs: false }, 'm-start'), S({ mo: 4 }, 'm-high'), S({ mo: -4, cs: true }, 'm-low-cs'), S({ mo: 2, cs: true }, 'm-cs'),
  S({ tab: 'sr', a: 0 }, 'back-sr')
];
const fitNeed = `const s = window.__fmx.S(); return s.tab === 'lr' ? { 'time knob': document.querySelector('.fmx .tk2-drag:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.fmx-svg .dw-axis') } : { 'demand knob': document.querySelector('.fmx .tk2-handle:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.fmx-svg .dw-axis') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__fmx.set({ tab: 'sr', a: 0 })); await page.waitForTimeout(250);
  const k = await page.locator('.fmx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__fmx.G().mk.h / 12);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - step * 1.5 * i / 10); await page.waitForTimeout(25); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('drag frame ' + i + ': ' + m)); n++; }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__fmx.S()); if (!(s.a > 1)) out.push('a drag up left demand at ' + s.a); n++;
  await page.evaluate(() => window.__fmx.set({ tab: 'lr', dir: 1, t: 0 })); await page.waitForTimeout(200);
  await page.locator('.fmx-play').click(); await page.waitForTimeout(500);
  for (let f = 0; f < 4; f++) { const a2 = await page.evaluate(() => { const X = window.__fmx; const b = X.busy; X.busy = () => false; const r = window.__agree(); X.busy = b; return r; }); a2.out.filter(m => !/long run ends|takeaway/.test(m)).forEach(m => out.push('long run frame ' + f + ': ' + m)); await page.waitForTimeout(250); n++; }
  await o.settle(page); const s2 = await page.evaluate(() => window.__fmx.S()); if (s2.lr.t < 1) out.push('Play stopped at ' + s2.lr.t);
  return { out, n };
}
await run({ name: 'Firm and market', page: '/microeconomics/tools/firm-market.html', api: '__fmx', premium: true, sceneSel: '.fmx-scene', rootSel: '.fmx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-fmx', 'apmicro-fmx-lr', 'apmicro-fmx-mono', 'apmicro-fmx-d', 'apmicro-fmx-time'],
  perf: async page => { const k = await page.locator('.fmx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 + 60 * Math.sin(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
