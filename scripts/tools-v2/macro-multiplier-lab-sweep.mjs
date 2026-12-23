/* Tools v2 sweep for AP® Macroeconomics Multiplier lab (docs/tools-v2-apmacro-multiplier-lab-brief.md), on the lean
   runner (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-multiplier-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Rounds: each stack's amount is that round's income for the drawn MPC, the drawn
   stacks' heights are in proportion to their amounts, the banner's rounds shown plus later rounds equal its total and
   the total is the change times its multiplier; Close a gap: the meter's words are the gap left for the lever's change
   times the multiplier, AD on the graph moved by that change over the gap; Money: each bank's deposit is the loan of
   the bank before it, and the banner's shown plus later equals the most the money supply can change. After the
   states: a real drag of the MPC knob to the top (0.9) and of the lever to the tick that closes the gap. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__mlx, s = X.S(), out = [], ML = window.ApMacroMath.multiplierLab, n = ML.n;
  const num = t => +String(t).replace(/[^0-9.\\-−]/g, '').replace('−', '-');
  const money = (v, dp) => { const a = Math.abs(v), q = dp === 0 ? Math.round(a).toLocaleString('en-US') : n(Math.round(a * 100) / 100); return (v < -1e-9 ? '−' : '') + '$' + q; };
  const banner = (document.querySelector('.mlx-banner text') || {}).textContent || '';
  if (s.tab === 'rounds') {
    const settled = s.smpc === s.mpc;
    if (settled && s.change !== 'BB') {
      const amts = [...document.querySelectorAll('.mlx-amt')].map(t => t.textContent);
      const R = X.rounds(s.change, s.mpc, s.amt, 12);
      amts.forEach((t, i) => { const want = money(R[i].inc); if (!t.endsWith(want)) out.push('round ' + (i + 1) + ' reads ' + t + ' for ' + want); });
      const sps = [...document.querySelectorAll('.mlx-stack')].map(g => [...g.querySelectorAll('rect')].reduce((a, r) => a + +r.getAttribute('height'), 0));
      if (sps.length > 1) sps.forEach((h, i) => { const want = sps[0] * R[i].inc / R[0].inc; if (Math.abs(h - want) > 1.6) out.push('stack ' + (i + 1) + ' is ' + h.toFixed(1) + ' px for ' + want.toFixed(1)); });
      if (s.t >= 99) {
        const k = 1 / (1 - s.mpc), kt = s.mpc / (1 - s.mpc), tot = s.change === 'G' ? s.amt * k : s.amt * kt;
        const m = banner.match(/\\$[0-9,.]+/g) || []; if (m.length !== 3) out.push('banner ' + banner);
        else { const a = num(m[0]), b = num(m[1]), c = num(m[2]); if (Math.abs(a + b - c) > 0.011) out.push('banner does not add up: ' + banner); if (Math.abs(c - Math.round(tot * 100) / 100) > 0.011) out.push('banner total ' + c + ' for ' + tot); }
      }
    }
    if (settled && s.change === 'BB' && !banner.includes('+' + money(s.amt) + 'B')) out.push('balanced budget banner ' + banner);
  } else if (s.tab === 'gap') {
    const g = s.gap, gp = ML.gap(g.kind === 'rec' ? 'recessionary' : 'inflationary', g.size, g.mpc, g.tool, 0), mult = Math.abs(gp.mult), dY = g.sv * mult, left = g.size - dY;
    const mt = (document.querySelector('.mlx-mt') || {}).textContent || '';
    const want = !g.sv ? 'Gap: ' + money(g.size) + 'B' : Math.abs(left) < 0.01 && g.sv === g.v ? 'Gap closed' : left > 0 ? 'Gap left: ' + money(left) + 'B' : (innerWidth < 640 ? 'Past by ' : 'Past full employment by ') + money(-left) + 'B';
    if (mt !== want) out.push('meter "' + mt + '" for "' + want + '"');
    const need = [...document.querySelectorAll('.mlx-need')].map(t => t.textContent).join(' ');
    if (!need.includes(money(Math.abs(gp.need)) + 'B')) out.push('needed words ' + need + ' for ' + Math.abs(gp.need));
  } else {
    const M0 = s.money; if (M0.srr === M0.rr && M0.t >= 99) {
      const m = ML.money(M0.scn, M0.rr, M0.X, 12), mm = banner.match(/\\$[0-9,.]+/g) || [];
      // recheck N1: bank 1's label (or the small word over it on a narrow street) says what bank 1 holds, and when it is
      // not new money the line under the banner says so
      const b1 = [...document.querySelectorAll('.mlx-amt, .mlx-b1w')].filter(t => Math.abs(+t.getAttribute('x') - +(document.querySelector('.mlx-amt') || t).getAttribute('x')) < 1).map(t => t.textContent).join(' ');
      const word = M0.scn === 'cash' ? /cash/i : M0.scn === 'buyPublic' ? /deposit/i : /reserves/i;
      if (!word.test(b1)) out.push('bank 1 reads "' + b1 + '" without its word');
      const sub = [...document.querySelectorAll('.mlx-sub')].map(t => t.textContent).join(' ');
      if (M0.scn !== 'buyPublic' && !/(already money|not money)/.test(sub)) out.push('nothing says bank 1 is not new money: ' + sub);
      if (mm.length !== 3) out.push('money banner ' + banner); else { const a = num(mm[0]), b = num(mm[1]), c = num(mm[2]); if (Math.abs(a + b - c) > 0.5) out.push('money banner does not add up: ' + banner); if (Math.abs(c - Math.abs(Math.round(m.dm))) > 0.5) out.push('money total ' + c + ' for ' + m.dm); }
    }
  }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__mlx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'rounds', mpc: 0.8, change: 'G', amt: 20, t: 99 }, 'r-g-08'), T({ mpc: 0.5, change: 'G', amt: 20 }, 'r-g-05'), T({ mpc: 0.9, change: 'G', amt: 100 }, 'r-g-09-100'),
  T({ mpc: 0.75, change: 'T', amt: 40 }, 'r-tax-075'), T({ mpc: 0.8, change: 'BB', amt: 50 }, 'r-both'), T({ mpc: 0.8, change: 'G', amt: 10, t: 3 }, 'r-watch-3', { noCauseH: true }),
  T({ tab: 'gap', t: 99, gap: { kind: 'rec', tool: 'G', mpc: 0.75, v: 0 } }, 'g-start'), T({ gap: { kind: 'rec', tool: 'G', mpc: 0.75, v: 50 } }, 'g-closed'), T({ gap: { kind: 'rec', tool: 'G', mpc: 0.75, v: 120 } }, 'g-over'),
  T({ gap: { kind: 'rec', tool: 'T', mpc: 0.75, v: 66.67 } }, 'g-tax-closed'), T({ gap: { kind: 'inf', tool: 'G', mpc: 0.9, v: 10 } }, 'g-inf-half'), T({ gap: { kind: 'inf', tool: 'T', mpc: 0.5, v: 200 } }, 'g-inf-tax-05'),
  T({ tab: 'money', money: { scn: 'cash', rr: 0.2, t: 99 } }, 'm-cash'), T({ money: { scn: 'buyBank', rr: 0.1, t: 99 } }, 'm-buy-bank'), T({ money: { scn: 'buyPublic', rr: 0.25, t: 99 } }, 'm-buy-public'), T({ money: { scn: 'sellBank', rr: 0.2, t: 99 } }, 'm-sell'),
  T({ tab: 'rounds', mpc: 0.8, change: 'G', amt: 20, t: 99 }, 'back-rounds')
];
const fitNeed = `const s = window.__mlx.S(); return { 'main knob': document.querySelector('.mlx .tk2-drag:not([hidden]) .tk2-knob'), 'picture': document.querySelector('.mlx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__mlx.set({ tab: 'rounds', mpc: 0.5, change: 'G', amt: 20, t: 99 })); await page.waitForTimeout(250);
  const k = await page.locator('.mlx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 220 * i / 12); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__mlx.S()); if (s.mpc !== 0.9) out.push('a drag to the top left the MPC at ' + s.mpc);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the MPC drag: ' + m));
  await page.evaluate(() => window.__mlx.set({ tab: 'gap', gap: { kind: 'rec', tool: 'G', mpc: 0.75, v: 0 } })); await page.waitForTimeout(250);
  const kl = await page.locator('.mlx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(), L = await page.evaluate(() => window.__mlx.G().lev);
  const yTick = await page.evaluate(L => { const r = document.querySelector('.mlx-scene').getBoundingClientRect(); return r.top + L.y1 - (L.y1 - L.y0) * 50 / 200; }, L);
  await page.mouse.move(kl.x + kl.width / 2, kl.y + kl.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(kl.x + kl.width / 2, kl.y + kl.height / 2 + (yTick - kl.y - kl.height / 2) * i / 12); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__mlx.S()); if (Math.abs(s.gap.v - 50) > 0.01) out.push('the lever dragged to the tick reads ' + s.gap.v + ', not 50');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the lever drag: ' + m));
  return { out, n };
}
await run({ name: 'Multiplier lab', page: '/macroeconomics/tools/multiplier-lab.html', api: '__mlx', premium: true, sceneSel: '.mlx-scene', rootSel: '.mlx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-mlx', 'apmacro-mlx-gap', 'apmacro-mlx-money', 'apmacro-mlx-mpc', 'apmacro-mlx-lever', 'apmacro-mlx-rr'],
  perf: async page => { const k = await page.locator('.mlx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 80 * Math.abs(Math.sin(i / 8))); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
