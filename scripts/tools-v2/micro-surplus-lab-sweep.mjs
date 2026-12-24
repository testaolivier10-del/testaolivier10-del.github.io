/* Tools v2 sweep for AP® Microeconomics Surplus lab (docs/tools-v2-apmicro-surplus-lab-brief.md), on the lean runner
   (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-surplus-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: every shaded area's drawn size (its path's corners, in px,
   divided by px per dollar times px per bottle) is the model's area, and its label reads that area's name and size;
   the buyers holding a bottle are the quantity sold in tens, the stands selling the quantity home sellers sell; a
   binding ceiling's buyers with empty hands are the shortage in tens and a floor's unsold crates the surplus; the tax
   jar holds a coin for every $10; the ship carries the buyers' bottles that home stands do not sell; the cause line
   names the deadweight loss. After the states: a real drag of the price line, frames during it. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__slx, s = X.S(), out = [];
  if (X.busy()) return { out, n: 1 };
  const r = X.model.solve(X.model.nowO()), g = X.G(), ph = g.phone, yTop = s.tab === 'tax' ? 16 : 12;
  const sx = g.P.w / 100, sy = g.P.h / yTop;
  const T = [...document.querySelectorAll('.slx-svg text')].map(t => t.textContent);
  const cz = document.querySelector('.slx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const d0 = v => (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
  const NAME = { cs: 'CS', ps: 'PS', dwl: 'DWL', rev: 'Revenue', cost: ph ? 'Cost' : 'Subsidy cost', gain: ph ? 'Gain' : 'Gain from trade', rent: ph ? 'Quota' : 'Quota holders' };
  // the drawn areas, in the order the model lists them (plain fills first, then the hatched ones)
  const paths = [...document.querySelectorAll('.slx-svg path.slx-a')];
  const want = r.areas.filter(a => !a.over).concat(r.areas.filter(a => a.over));
  if (paths.length !== want.length) out.push(paths.length + ' areas drawn for ' + want.length);
  paths.forEach((p, i) => { const a = want[i]; if (!a) return; if (!p.classList.contains('is-' + a.id)) out.push('area ' + i + ' is not ' + a.id);
    const pts = p.getAttribute('d').replace(/[MZ]/g, '').split('L').map(q => q.trim().split(' ').map(Number));
    let A = 0; for (let k = 0; k < pts.length; k++) { const u = pts[k], w = pts[(k + 1) % pts.length]; A += u[0] * w[1] - w[0] * u[1]; }
    const v = Math.abs(A) / 2 / (sx * sy); if (Math.abs(v - a.v) > Math.max(0.6, a.v * 0.01)) out.push(a.id + ' drawn ' + v.toFixed(1) + ' for ' + a.v.toFixed(1));
    if (a.v >= 0.5 && !T.includes(NAME[a.id] + ' ' + d0(a.v))) out.push('no label ' + NAME[a.id] + ' ' + d0(a.v)); });
  const n = v => Math.round(Math.max(0, Math.min(100, v)) / 10);
  const buy = document.querySelectorAll('.slx-p.is-buy').length; if (buy !== n(r.q)) out.push(buy + ' buyers with a bottle for ' + r.q.toFixed(1));
  const sell = document.querySelectorAll('.slx-stand.is-sell').length, wantS = s.tab === 'trade' ? n(r.qs) : n(r.q); if (sell !== wantS) out.push(sell + ' stands selling for ' + wantS);
  if (s.tab === 'ctl' && r.bind && r.ceil) { const sh = document.querySelectorAll('.slx-p.is-short').length; if (sh !== n(r.qd) - n(r.qs)) out.push(sh + ' empty-handed buyers for a shortage of ' + (r.qd - r.qs).toFixed(1)); if (!cz.includes('shortage ' + Math.round(r.qd - r.qs))) out.push('cause line shortage: ' + cz); }
  if (s.tab === 'ctl' && r.bind && !r.ceil) { const un = document.querySelectorAll('.slx-cr.is-unsold').length; if (un !== n(r.qs) - n(r.qd)) out.push(un + ' unsold crates for a surplus of ' + (r.qs - r.qd).toFixed(1)); }
  if (s.tab === 'tax' && r.t > 0) { const coins = document.querySelectorAll('.slx-coin').length, rv = r.v.rev || r.v.cost; if (coins !== Math.round(rv / 10)) out.push(coins + ' coins for ' + rv.toFixed(1)); if (!T.includes(d0(rv))) out.push('jar label ' + d0(rv)); }
  if (s.tab === 'trade') { const cr = document.querySelectorAll('.slx-cr.is-imp, .slx-cr.is-exp').length; if (cr !== Math.abs(n(r.qd) - n(r.qs))) out.push(cr + ' crates on the ship'); }
  if (r.v.dwl > 0.5 && !cz.includes('DWL ' + d0(r.v.dwl))) out.push('cause line DWL: ' + cz);
  return { out, n: 8 };
};`;
const S = (o, label) => ({ label, go: `window.__slx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'ctl', cmode: 'ceiling', p: 5 }, 'ctl-start'), S({ p: 3.5 }, 'ctl-ceiling'), S({ p: 1.5 }, 'ctl-ceiling-low'), S({ p: 7 }, 'ctl-ceiling-loose'),
  S({ cmode: 'floor', p: 7 }, 'ctl-floor'), S({ p: 9 }, 'ctl-floor-high'), S({ p: 4 }, 'ctl-floor-loose'),
  S({ tab: 'tax', tmode: 'tax', t: 0, b: 0.1 }, 'tax-start'), S({ t: 2 }, 'tax-2'), S({ t: 4, b: 0.2 }, 'tax-steep'), S({ t: 2, b: 0.04 }, 'tax-flat'),
  S({ tmode: 'subsidy', t: 2, b: 0.1 }, 'sub-2'), S({ t: 4, b: 0.04 }, 'sub-flat'), S({ t: 1, b: 0.2 }, 'sub-steep'),
  S({ tab: 'trade', rmode: 'free', w: 3 }, 'tr-free'), S({ w: 1.5 }, 'tr-low'), S({ w: 7.5 }, 'tr-export'), S({ w: 5 }, 'tr-same'),
  S({ rmode: 'tariff', w: 2.5, f: 1 }, 'tr-tariff'), S({ f: 3 }, 'tr-tariff-stop'), S({ rmode: 'quota', w: 2.5, q: 20 }, 'tr-quota'), S({ q: 0 }, 'tr-quota-0'), S({ q: 70 }, 'tr-quota-loose'),
  S({ tab: 'ctl', cmode: 'ceiling', p: 5 }, 'back-ctl')
];
const fitNeed = `const s = window.__slx.S(); return { 'price or tax knob': document.querySelector('.slx .tk2-handle:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.slx-svg .dw-axis') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__slx.set({ tab: 'ctl', cmode: 'ceiling', p: 5 })); await page.waitForTimeout(250);
  const k = await page.locator('.slx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__slx.G().P.h / 12);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 + step * 2.5 * i / 10); await page.waitForTimeout(25); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('drag frame ' + i + ': ' + m)); n++; }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__slx.S()); if (!(s.ctl.p < 3.5)) out.push('a drag down left the ceiling at ' + s.ctl.p); n++;
  // a switch glides: frames while it moves agree too (the shown state is what is drawn)
  await page.evaluate(() => window.__slx.set({ tab: 'tax', tmode: 'tax', t: 0 })); await page.waitForTimeout(150);
  await page.keyboard.press('Tab');
  await page.locator('.slx .slx-reset').click(); await page.waitForTimeout(60);
  for (let f = 0; f < 3; f++) { const a2 = await page.evaluate(() => { const X = window.__slx; const b = X.busy; X.busy = () => false; const r = window.__agree(); X.busy = b; return r; }); a2.out.filter(m => !/cause line/.test(m)).forEach(m => out.push('glide frame ' + f + ': ' + m)); await page.waitForTimeout(60); n++; }
  await o.settle(page);
  // each tab's first-visit cue: whole, inside the stage, covering no text
  for (const [tab, key] of [['tax', 'apmicro-slx-tax'], ['trade', 'apmicro-slx-trade'], ['ctl', 'apmicro-slx']]) {
    await page.evaluate(([t, k]) => { localStorage.removeItem('tk2c:' + k); window.__slx.set({ tab: t === 'ctl' ? 'trade' : 'ctl' }); window.__slx.set({ tab: t, cmode: 'ceiling', p: 5, tmode: 'tax', t: 0, b: 0.1, rmode: 'free', w: 3, f: 1, q: 20 }); }, [tab, key]); await page.waitForTimeout(800);
    const bad = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.slx .tk2-cue')].filter(e => e.getClientRects().length)[0]; if (!q) return ['no cue'];
      const r = R(q), S = R(document.querySelector('.slx-scene')), o2 = [];
      if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) o2.push('cue clipped');
      [...document.querySelectorAll('.slx-svg text')].filter(e => e.getClientRects().length && e.textContent.trim()).forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) o2.push('cue covers "' + e.textContent.trim().slice(0, 24) + '"'); });
      return o2; });
    bad.forEach(m => out.push(tab + ' first visit: ' + m)); n++;
    await page.evaluate(k => localStorage.setItem('tk2c:' + k, '1'), key);
  }
  return { out, n };
}
await run({ name: 'Surplus lab', page: '/microeconomics/tools/surplus-lab.html', api: '__slx', premium: true, sceneSel: '.slx-scene', rootSel: '.slx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-slx', 'apmicro-slx-tax', 'apmicro-slx-trade', 'apmicro-slx-p', 'apmicro-slx-t', 'apmicro-slx-b', 'apmicro-slx-w', 'apmicro-slx-f', 'apmicro-slx-q'],
  perf: async page => { const k = await page.locator('.slx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 + 60 * Math.sin(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
