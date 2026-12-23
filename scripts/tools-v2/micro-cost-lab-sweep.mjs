/* Tools v2 sweep for AP® Microeconomics Cost lab (docs/tools-v2-apmicro-cost-lab-brief.md), on the lean runner
   (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-cost-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: one rack per baker hired, each labeled with that baker's
   marginal product and drawn to its height (heights in proportion to MP); one dot on MC, AVC, ATC and AFC per row
   hired, each at the row's value on the drawn axis; the card's MC is ΔTC ÷ ΔQ for the last row; on Total cost the
   card's TC is TVC + TFC; on Change a cost the cause line names exactly the curves that move. After the states: a real
   drag of the bakers knob, frames while the bakers walk in. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__clx, s = X.S(), M = X.model, out = [];
  if (X.busy()) return { out, n: 1 };
  const cz = document.querySelector('.clx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const T = [...document.querySelectorAll('.clx-svg text')].map(t => t.textContent);
  const usd = v => '$' + v.toFixed(2);
  const R = M.rows(s.F, s.m), L = s.tab === 'change' ? 8 : s.L, g = X.G();
  const racks = [...document.querySelectorAll('.clx-rack')];
  if (racks.length !== L) out.push(racks.length + ' racks for ' + L + ' bakers');
  if (racks.length > 1) { const k0 = racks[0].height.baseVal.value / R[1].mp; racks.forEach((r, i) => { const k = r.height.baseVal.value / R[i + 1].mp; if (Math.abs(k - k0) > k0 * 0.02) out.push('rack ' + (i + 1) + ' height out of proportion'); }); }
  if (s.tab !== 'change') for (let i = 1; i <= L; i++) if (!T.includes('+' + R[i].mp)) out.push('no rack label +' + R[i].mp);
  if (s.tab === 'hire' || s.tab === 'change') {
    const dots = document.querySelectorAll('.clx-dot').length; const want = 4 * L - [...Array(L).keys()].reduce((a, i) => a + ['afc', 'avc', 'atc', 'mc'].filter(k => R[i + 1][k] > s.stop).length, 0);
    if (dots !== want) out.push(dots + ' dots for ' + want);
    const Y = v => g.plot.y + g.plot.h - v / s.stop * g.plot.h;
    if (L) { const d = [...document.querySelectorAll('.clx-dot.is-avc')].pop(); if (d && Math.abs(d.cy.baseVal.value - Y(R[L].avc)) > 1) out.push('AVC dot at ' + d.cy.baseVal.value + ' for ' + Y(R[L].avc).toFixed(1)); }
  }
  if (s.tab === 'hire' && L) {
    const r = R[L];
    if (L === 1 && /lowest/.test(cz)) out.push('first baker said to be at the lowest AVC: ' + cz);
    if (!T.some(t => t.startsWith('MC = $' + (100 + s.m * r.mp).toFixed(0) + ' ÷ ' + r.mp + ' = ' + usd(r.mc)))) out.push('card MC for row ' + L);
    if (!cz.includes('MC ' + usd(r.mc))) out.push('cause line MC: ' + cz);
    if (!T.some(t => t.includes('AVC ' + usd(r.avc)))) out.push('card AVC ' + usd(r.avc));
  }
  if (s.tab === 'total') {
    const r = R[L], t = T.find(x => x.startsWith('TC $'));
    const m = t && t.match(/TC \\$([\\d,]+) = TVC \\$([\\d,]+) \\+ TFC \\$([\\d,]+)/);
    if (!m) out.push('no TC card'); else { const n = x => +x.replace(/,/g, ''); if (n(m[1]) !== n(m[2]) + n(m[3]) || n(m[1]) !== Math.round(r.tc)) out.push('TC card ' + t); }
  }
  if (s.tab === 'change') {
    const fc = Math.abs(s.F - 150) > 0.5, mc = s.m > 0.004;
    // review fix M3: the words come from each curve's own change (the node test checks them against the curves)
    if (fc || mc) { M.costCause(s.F, s.m, g.phone).forEach(t => { if (!cz.includes(t)) out.push('cause line lacks "' + t + '": ' + cz); }); if (!T.includes(M.costCard(s.F, s.m))) out.push('card lacks "' + M.costCard(s.F, s.m) + '"'); }
    if (/Moved up/.test(T.join(' '))) out.push('the old card wording');
    if (!T.includes('Rent $' + s.F + '/day')) out.push('rent sign');
    const on = document.querySelectorAll('.clx-sack.is-on').length; if (on !== Math.round(s.m * 10)) out.push(on + ' sacks for ' + s.m);
  }
  return { out, n: 9 };
};`;
const S = (o, label) => ({ label, go: `window.__clx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'hire', L: 3 }, 'h-3'), S({ L: 0 }, 'h-0'), S({ L: 1 }, 'h-1'), S({ L: 4 }, 'h-4'), S({ L: 5 }, 'h-5'), S({ L: 6 }, 'h-6'), S({ L: 8 }, 'h-8'),
  S({ tab: 'total', L: 0 }, 't-0'), S({ L: 2 }, 't-2'), S({ L: 5 }, 't-5'), S({ L: 8 }, 't-8'),
  S({ tab: 'change', F: 150, m: 0 }, 'c-start'), S({ F: 300, m: 0 }, 'c-rent-up'), S({ F: 50, m: 0 }, 'c-rent-down'), S({ F: 150, m: 1 }, 'c-flour'), S({ F: 300, m: 1 }, 'c-both'), S({ F: 70, m: 0 }, 'c-rent-70'), S({ F: 70, m: 0.3 }, 'c-mixed'), S({ F: 50, m: 1 }, 'c-mixed-up'),
  S({ tab: 'hire', L: 3 }, 'back-hire')
];
const fitNeed = `const s = window.__clx.S(); return { 'knob': document.querySelector('.clx .tk2-drag:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.clx-svg .dw-axis') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__clx.set({ tab: 'hire', L: 2 })); await page.waitForTimeout(250);
  const k = await page.locator('.clx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => { const g = window.__clx.G(); return (g.track.x1 - g.track.x0) / 8; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(k.x + k.width / 2 + step * 3 * i / 8, k.y + k.height / 2); await page.waitForTimeout(25); }
  await page.mouse.up();
  for (let f = 0; f < 5; f++) { const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('walk frame ' + f + ': ' + m)); await page.waitForTimeout(60); n++; }
  await o.settle(page);
  const s = await page.evaluate(() => window.__clx.S()); if (s.L !== 5) out.push('a drag of three stations ended at ' + s.L + ' bakers'); n++;
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  // review fix M5: Total cost opened by its link (what a reload on that tab does) draws TC on a dollars axis
  const u = new URL(page.url()); u.searchParams.set('ch', 'total'); await page.goto(u.href); for (let w = 0; w < 50 && !(await page.evaluate(() => !!(window.__clx && window.__clx.G() && !window.__clx.busy()))); w++) await page.waitForTimeout(100); await page.waitForTimeout(300);
  const tt = await page.evaluate(() => { const s = window.__clx.S(), R = window.__clx.model.rows(s.F, s.m); return { tab: s.tab, stop: s.stop, tc: R[8].tc, ticks: [...document.querySelectorAll('.clx-svg .dw-axis text, .clx-svg text')].map(t => t.textContent).filter(t => /^\$\d[\d,]*$/.test(t)).length, tcPath: !!document.querySelector('.clx-c.is-tc') && document.querySelector('.clx-c.is-tc').getAttribute('d').length > 40 }; });
  if (tt.tab !== 'total' || tt.stop < tt.tc || tt.ticks < 3 || !tt.tcPath) out.push('?ch=total opens with ' + JSON.stringify(tt)); n++;
  return { out, n };
}
await run({ name: 'Cost lab', page: '/microeconomics/tools/cost-lab.html', api: '__clx', premium: true, sceneSel: '.clx-scene', rootSel: '.clx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-clx', 'apmicro-clx-total', 'apmicro-clx-change', 'apmicro-clx-staff', 'apmicro-clx-rent', 'apmicro-clx-flour'],
  perf: async page => { const k = await page.locator('.clx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 120 * Math.sin(i / 8), k.y + k.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(800); } });
