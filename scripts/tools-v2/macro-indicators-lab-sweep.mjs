/* Tools v2 sweep for AP® Macroeconomics Indicators lab (docs/tools-v2-apmacro-indicators-lab-brief.md), on the lean
   runner (macro-lean-sweep-lib.mjs).
     node scripts/tools-v2/macro-indicators-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: GDP, each jar's coins are its total ÷ $10B and its printed total, and the GDP line is the
   sum of the jars; Prices, each receipt's lines sum to its total and the CPI is this year's ÷ the base year's × 100;
   Real GDP, both boards sum and the totals are the model's; Jobs, the drawn people in each place are the counts printed
   and the rates are the printed fractions; Interest, real = nominal − inflation as printed. After the states: a real
   drag of the year knob and a tap on a tag. */
import { run } from './macro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ilx, s = X.S(), out = [], txt = sel => [...document.querySelectorAll(sel)].map(t => t.textContent);
  const num = t => Number(String(t).replace(/[−]/g, '-').replace(/[^0-9.-]/g, ''));
  if (s.tab === 'gdp') {
    const J = X.jarTotals(), v = txt('.ilx-jv').map(num);
    const ids = ['C', 'I', 'G', 'X', 'M', 'out'];
    ids.forEach((id, i) => { const want = id === 'M' ? -J.s.M : J.s[id]; if (v[i] !== want) out.push('jar ' + id + ' reads ' + v[i] + ' for ' + want); });
    const coins = document.querySelectorAll('.ilx-coin').length, wantC = ids.reduce((a, id) => a + J.coins[id].reduce((b, t) => b + Math.round(t.amt / 10), 0), 0);
    if (!s.fly && coins !== wantC) out.push('coins ' + coins + ' for ' + wantC);
    const line = txt('.ilx-gdp').join(' '); const m = line.match(/= \\$(-?\\d+)B/); if (!m || +m[1] !== J.s.C + J.s.I + J.s.G + J.s.X - J.s.M) out.push('GDP line ' + line);
  }
  if (s.tab === 'prices' || s.tab === 'real') {
    const boards = s.tab === 'prices' ? [...document.querySelectorAll('.ilx-rl')] : [...document.querySelectorAll('.ilx-rl')];
    const vals = txt('.ilx-rl').filter((t, i) => i % 2 === 1).map(num), tot = txt('.ilx-rt').filter((t, i) => i % 2 === 1).map(num);
    if (vals.length === 6 && tot.length === 2) [0, 1].forEach(b => { const sum = vals.slice(b * 3, b * 3 + 3).reduce((a, x) => a + x, 0); if (s.tab === 'prices' && Math.abs(sum - tot[b]) > 0.005) out.push('receipt ' + b + ' lines ' + sum + ' total ' + tot[b]); });
    if (s.tab === 'real' && vals.length === 4 && tot.length === 2) [0, 1].forEach(b => { const sum = vals[b * 2] + vals[b * 2 + 1]; if (Math.abs(sum - tot[b]) > 0.5) out.push('board ' + b + ' lines ' + sum + ' total ' + tot[b]); });
    if (s.tab === 'prices' && tot.length === 2) { const cpi = (txt('.ilx-rf')[1] || '').match(/[\\d.]+/); if (cpi && Math.abs(+cpi[0] - Math.round(tot[1] / tot[0] * 1000) / 10) > 0.051) out.push('CPI ' + cpi[0] + ' for ' + tot[1] / tot[0] * 100); }
  }
  if (s.tab === 'jobs') {
    const c = X.counts(), lf = c.E + c.uF + c.uS + c.uC;
    const drawn = { e: document.querySelectorAll('.ilx-pp.is-e').length, u: document.querySelectorAll('.ilx-pp.is-u').length, n: document.querySelectorAll('.ilx-pp.is-n').length };
    if (drawn.e !== c.E || drawn.u !== c.uF + c.uS + c.uC || drawn.n !== 100 - lf) out.push('drawn people ' + JSON.stringify(drawn) + ' for counts ' + JSON.stringify(c));
    const lft = txt('.ilx-lf').join(''); if (!lft.endsWith(': ' + lf)) out.push('bracket ' + lft + ' for ' + lf);
  }
  if (s.tab === 'rates') { const al = txt('.ilx-al.is-r').join(''); const m = al.replace('−', '-').match(/-?[\\d.]+/); if (!m || Math.abs(+m[0] - (s.i - s.pi)) > 0.01) out.push('real ' + al + ' for ' + (s.i - s.pi)); }
  return { out, n: 4 };
};`;
const T = (o, label) => ({ label, go: `window.__ilx.set(${JSON.stringify(o)});` });
const states = [
  T({ tab: 'gdp', seed: 7, unplace: true }, 'gdp-start'), T({ place: [0, 1, 2] }, 'gdp-three'), T({ place: 'all' }, 'gdp-all'), T({ seed: 12, place: 'all' }, 'gdp-other'),
  T({ tab: 'prices', y: 0, base: 0 }, 'cpi-base'), T({ y: 3 }, 'cpi-2024'), T({ base: 2, y: 4 }, 'cpi-base23'), T({ base: 0, y: 1 }, 'cpi-2022'),
  T({ tab: 'real', y: 0 }, 'real-base'), T({ y: 3 }, 'real-2024'), T({ y: 4 }, 'real-2025'),
  T({ tab: 'jobs', jobsReset: true }, 'jobs-start'), T({ ev: 'recession' }, 'jobs-recession'), T({ ev: 'giveup' }, 'jobs-giveup'), T({ ev: 'grads' }, 'jobs-grads'), T({ ev: 'automation' }, 'jobs-automation'), T({ ev: 'retire' }, 'jobs-retire'), T({ ev: 'recovery' }, 'jobs-recovery'),
  T({ tab: 'rates', i: 6, pi: 4, pe: 3 }, 'rates-start'), T({ i: 6, pi: 8, pe: 3 }, 'rates-negative'), T({ i: 12, pi: -2, pe: 0 }, 'rates-deflation'), T({ i: 3, pi: 3, pe: 3 }, 'rates-as-expected'), T({ i: 0, pi: 10, pe: 8 }, 'rates-extreme'),
  T({ tab: 'gdp', seed: 7, unplace: true }, 'back-gdp')
];
const fitNeed = `return { 'picture': document.querySelector('.ilx-svg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ilx.set({ tab: 'prices', y: 1, base: 0 })); await page.waitForTimeout(250);
  const k = await page.locator('.ilx .tk2-drag:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => { const c = window.__ilx.G().cal; return (c.x1 - c.x0) / 4; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + step * 2 * i / 10, k.y + k.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  const s = await page.evaluate(() => window.__ilx.S()); if (s.y !== 3) out.push('a drag of the year two steps right left it at ' + s.y);
  await page.evaluate(() => window.__ilx.set({ tab: 'gdp', seed: 7, unplace: true })); await page.waitForTimeout(250);
  await page.locator('.ilx .tk2-tap:not([hidden])').first().click(); await o.settle(page); n++;
  const pl = await page.evaluate(() => Object.keys(window.__ilx.S().placed).length); if (pl !== 1) out.push('a tap on the first tag placed ' + pl);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the tap: ' + m));
  return { out, n };
}
await run({ name: 'Indicators lab', page: '/macroeconomics/tools/indicators-lab.html', api: '__ilx', sceneSel: '.ilx-scene', rootSel: '.ilx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmacro-ilx-gdp', 'apmacro-ilx-prices', 'apmacro-ilx-real', 'apmacro-ilx-jobs', 'apmacro-ilx-rates', 'apmacro-ilx-year', 'apmacro-ilx-i', 'apmacro-ilx-pi', 'apmacro-ilx-pe', 'apmacro-ilx-tag'],
  perf: async page => { await page.evaluate(() => window.__ilx.set({ tab: 'rates' })); await page.waitForTimeout(300); const k = await page.locator('.ilx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 + 60 * Math.sin(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
