/* Tools v2 sweep for AP® Macroeconomics Policy chain (docs/tools-v2-apmacro-policy-chain-brief.md), on the lean
   runner (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-policy-chain-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the cause line lists one pill per link reached (a phone: the first, "…" and the newest
   two), each market shows E2 only once its own link has fully arrived, and the rate carried to investment demand is
   the level the investment point sits at. After the states: a real drag of the lever up starts the chain, frames
   during the run, and the run ends with every link in the line (or the takeaway). */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__pcx, s = X.S(), CH = X.CH(), out = [];
  const pills = [...document.querySelectorAll('.pcx .tk2-cz')].map(e => e.textContent), take = !!document.querySelector('.pcx .tk2-cause.is-take');
  if (!s.d) { if (!pills.join(' ').includes('push the lever')) out.push('no "push the lever" before the lever moves: ' + pills.join(' / ')); }
  else if (!take) { const n = Math.min(Math.floor(s.st + 0.02), CH.links.length - 1) + 1, want = innerWidth < 640 && n > 3 ? 4 : n; if (pills.length !== want) out.push(pills.length + ' pills for ' + n + ' links reached: ' + pills.join(' / ')); }
  const M = X.markets(), G = X.G(), svgs = [...document.querySelectorAll('.pcx-graphs > svg, .pcx-graphs > g.pcx-id')];
  let vi = 0; M.forEach((m, i) => { if (G.one) { return; } const el = svgs[i]; if (!el || m.kind === 'invest') return;
    const e2 = [...el.querySelectorAll('.mac-gr-pt .mac-gr-plabel')].length; const want = !!(m.state && m.state.eq);
    if (e2 && !m.done) out.push(m.kind + ': an E label before its link has arrived'); if (want && !e2) out.push(m.kind + ': no E label once its link has arrived'); });
  const carry = document.querySelector('.pcx-carry'); if (carry) { const y = +carry.getAttribute('d').split(' ')[1].replace(/H.*/, ''); const pt = document.querySelector('.pcx-id circle.mac-gr-eq:not(.is-old)') || document.querySelector('.pcx-id circle.mac-gr-eq'); if (pt && Math.abs(+pt.getAttribute('cy') - y) > 0.6) out.push('the carried rate (' + y + ') is not the investment point (' + pt.getAttribute('cy') + ')'); }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__pcx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ fam: 'monetary', variant: 'ample', d: 0, t: 0 }, 'mon-ample-rest'), T({ fam: 'monetary', variant: 'ample', d: 1, t: 0 }, 'mon-ample-0'), T({ d: 1, t: 1 }, 'mon-ample-1'), T({ d: 1, t: 2 }, 'mon-ample-2'),
  T({ d: 1, t: 3 }, 'mon-ample-3'), T({ d: 1, t: 4.5 }, 'mon-ample-4-half', { noCauseH: true }), T({ d: 1, t: 5 }, 'mon-ample-end', { noCauseH: true }),
  T({ fam: 'monetary', variant: 'limited', d: -1, t: 5 }, 'mon-bonds-sell', { noCauseH: true }), T({ fam: 'monetary', variant: 'discount', d: 1, t: 3 }, 'mon-discount-3'), T({ fam: 'monetary', variant: 'rr', d: -1, t: 4 }, 'mon-rr-4'),
  T({ fam: 'fiscal', variant: 'spend', d: 1, t: 2 }, 'fis-spend-end', { noCauseH: true }), T({ fam: 'fiscal', variant: 'tax', d: -1, t: 2 }, 'fis-tax-2'), T({ fam: 'fiscal', variant: 'transfer', d: 1, t: 1 }, 'fis-transfer-1'),
  T({ fam: 'crowding', variant: 'deficit', d: 1, t: 3 }, 'crowd-3'), T({ fam: 'crowding', variant: 'taxcut', d: -1, t: 4 }, 'crowd-taxcut-end', { noCauseH: true }),
  T({ fam: 'open', variant: 'rates', d: 1, t: 5 }, 'open-home-end', { noCauseH: true }), T({ fam: 'open', variant: 'abroad', d: 1, t: 3 }, 'open-abroad-3'),
  T({ fam: 'selfadjust', variant: 'gap', d: 1, t: 2 }, 'self-inf-2'), T({ fam: 'selfadjust', variant: 'gap', d: -1, t: 3 }, 'self-rec-end', { noCauseH: true }),
  T({ fam: 'monetary', variant: 'ample', d: 1, t: 3, pick: 2 }, 'mon-pick-adas'), T({ fam: 'monetary', variant: 'ample', d: 0, t: 0 }, 'back-rest')
];
const fitNeed = `return { 'lever': document.querySelector('.pcx .tk2-drag:not([hidden]) .tk2-knob'), 'a market': document.querySelector('.pcx-graphs > *'), 'time bar': document.querySelector('.pcx .tk2-prog') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__pcx.set({ fam: 'monetary', variant: 'ample', d: 0, t: 0 })); await page.waitForTimeout(250);
  const k = await page.locator('.pcx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 60 * i / 8); await page.waitForTimeout(25); }
  await page.mouse.up(); n++;
  for (let f = 0; f < 6; f++) { await page.waitForTimeout(450); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('run frame ' + f + ': ' + m)); n++; }
  await o.settle(page);
  const s = await page.evaluate(() => window.__pcx.S()); if (s.d !== 1) out.push('the lever dragged up gave d ' + s.d); if (s.t < 5 - 1e-6) out.push('the run stopped at ' + s.t);
  const take = await page.evaluate(() => !!document.querySelector('.pcx .tk2-cause.is-take')); if (!take) out.push('no takeaway at the end of the chain');
  return { out, n };
}
await run({ name: 'Policy chain', page: '/macroeconomics/tools/policy-chain.html', api: '__pcx', premium: true, sceneSel: '.pcx-scene', rootSel: '.pcx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-pcx', 'apmacro-pcx-lever'],
  perf: async page => { await page.evaluate(() => window.__pcx.set({ fam: 'monetary', variant: 'ample', d: 1, t: 0 })); const p = await page.locator('.pcx .tk2-prog input').boundingBox(); await page.mouse.move(p.x + 4, p.y + p.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(p.x + 4 + (p.width - 8) * Math.abs(Math.sin(i / 10)), p.y + p.height / 2); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
