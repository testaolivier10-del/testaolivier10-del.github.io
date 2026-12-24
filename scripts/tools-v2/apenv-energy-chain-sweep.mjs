/* Tools v2 sweep for AP® Environmental Science Energy chain (docs/tools-v2-apenv-energy-chain-brief.md), on the lean
   runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-energy-chain-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Energy flow: the packet's drawn radius is the measure of the energy it carries
   (R0 × √(units ÷ 100)) and its number is that energy; every passed step shows its heat (or the wind that passes)
   drawn to the same measure with the same number; the cause line ends on the packet's number; CO2 by source: each
   pile holds one bag per 25 kg (the last part full) of that source's life cycle CO2 for the meter's kWh, its pill
   gives the drawn mass, and the cause line gives coal's. After the states: real taps on the Wind board button and
   on the lamp, and a real pointer drag of the knob from the resource to the lamp. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ecv, s = X.S(), G = X.G(), ST = X.ST(), out = [];
  const cz = document.querySelector('.ecv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const fmt = x => x >= 9.95 ? String(Math.round(x)) : (Math.round(x * 10) / 10).toFixed(1);
  const grp = n => String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
  if (s.tab === 'flow') {
    const p = X.shown(), n = ST.length - 1, k = Math.min(n, Math.floor(p + 1e-6)), e = ST[k].e;
    const pk = document.querySelector('.ecv-packet'), r = +pk.getAttribute('r');
    if (Math.abs(r - Math.max(2, G.R0 * Math.sqrt(e / 100))) > 0.15) out.push('packet radius ' + r + ' for ' + e.toFixed(2) + ' units');
    const lab = document.querySelector('.ecv-pkn').textContent; if (lab !== fmt(e) + (k >= n ? ' light' : '')) out.push('packet label ' + lab + ' for ' + fmt(e));
    const hs = [...document.querySelectorAll('.ecv-heat')], hl = [...document.querySelectorAll('.ecv-heatn')].map(t => t.textContent);
    const want = ST.map((x, i) => i).filter(i => i >= 1 && i <= k && ST[i].loss > 0.001);
    if (hs.length !== want.length) out.push(hs.length + ' heat drawn for ' + want.length + ' steps passed');
    want.forEach((i, j) => { const L = ST[i].loss, rr = +(hs[j] && hs[j].getAttribute('r'));
      if (Math.abs(rr - Math.max(1.2, G.R0 * Math.sqrt(L / 100))) > 0.15) out.push(ST[i].name + ' heat radius ' + rr + ' for ' + L.toFixed(2));
      if (hl[j] !== fmt(L) + (ST[i].wind ? ' passes by' : ' heat')) out.push(ST[i].name + ' heat label ' + hl[j]); });
    // energy is conserved on the picture: what is drawn passed on plus what is drawn lost is 100
    const sum = e + want.reduce((a, i) => a + ST[i].loss, 0); if (Math.abs(sum - 100) > 1e-6) out.push('drawn energy adds to ' + sum);
    if (!s.take && k > 0 && ST[k].id !== 'out' && !cz.includes(fmt(e))) out.push('cause line ' + cz + ' for ' + fmt(e));
  } else {
    let n = 0;
    G.cells.forEach((c, i) => { const m = X.mass(c.id, s.kwh), pile = document.querySelectorAll('.ecv-pile')[i];
      const bags = pile.querySelectorAll('.ecv-bag:not(.is-gone)').length, part = !!pile.querySelector('.ecv-part');
      if (bags !== Math.floor(m / 25 + 1e-9)) out.push(c.id + ': ' + bags + ' bags for ' + m.toFixed(1) + ' kg');
      if (part !== (m / 25 - Math.floor(m / 25 + 1e-9) > 0.004)) out.push(c.id + ': part bag ' + part);
      const pill = [...document.querySelectorAll('.ecv-kg text')][i].textContent, kg = m >= 9.95 ? grp(m) : (Math.round(m * 10) / 10).toFixed(1);
      if (pill !== kg + ' kg') out.push(c.id + ' pill ' + pill + ' for ' + kg); n++; });
    const coal = X.mass('coal', s.kwh); if (!s.take && !cz.includes('coal ' + grp(coal) + ' kg')) out.push('cause line ' + cz);
  }
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__ecv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'flow', src: 'coal', v: 0 }, 'f-coal-0'), T({ v: 1 }, 'f-coal-1'), T({ v: 2 }, 'f-coal-2'), T({ v: 3.5 }, 'f-coal-3h'), T({ v: 4 }, 'f-coal-lines'), T({ v: 6, take: true }, 'f-coal-take'),
  T({ lamp: 'led', v: 6 }, 'f-coal-led'), T({ src: 'gas', lamp: 'inc', v: 6 }, 'f-gas-6'), T({ src: 'nuclear', v: 2 }, 'f-nuc-2'), T({ src: 'hydro', v: 6 }, 'f-hydro-6'),
  T({ src: 'wind', v: 1 }, 'f-wind-1'), T({ src: 'wind', v: 6 }, 'f-wind-6'), T({ src: 'solar', v: 5, take: true }, 'f-solar-take'),
  T({ tab: 'co2', kwh: 100 }, 'c-100'), T({ kwh: 900 }, 'c-900'), T({ kwh: 1450 }, 'c-1450'), T({ kwh: 2000, take: true }, 'c-2000-take'),
  T({ tab: 'flow', src: 'coal', v: 0 }, 'back-flow')
];
const fitNeed = `const s = window.__ecv.S(); return s.tab === 'flow' ? { 'energy knob': document.querySelector('.ecv .tk2-handle .tk2-knob'), 'packet': document.querySelector('.ecv-packet') } : { 'meter knob': document.querySelector('.ecv .tk2-drag:not([hidden]) .tk2-knob'), 'coal pile': document.querySelector('.ecv-kg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ecv.set({ tab: 'flow', src: 'coal', v: 0 })); await page.waitForTimeout(300);
  const taps = page.locator('.ecv .tk2-tap:not([hidden])');
  const b = await taps.nth(4).boundingBox();   // Wind on the board
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); n++;
  let s = await page.evaluate(() => window.__ecv.S()); if (s.src !== 'wind') out.push('a tap on Wind picked ' + s.src);
  const lb = await taps.nth(6).boundingBox();   // the lamp
  await page.mouse.click(lb.x + lb.width / 2, lb.y + lb.height / 2); await page.waitForTimeout(400); n++;
  s = await page.evaluate(() => window.__ecv.S()); if (s.lamp !== 'led') out.push('a tap on the lamp left ' + s.lamp);
  // a real drag of the knob along the track to the end
  const k = await page.locator('.ecv .tk2-handle .tk2-knob').boundingBox();
  const path = await page.evaluate(() => { const G = window.__ecv.G(), r = document.querySelector('.ecv-scene').getBoundingClientRect(), k = r.width / G.W; return G.poly.map(p => [r.left + p.x * k, r.top + (p.y + G.rail) * k]); });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], c = path[i]; for (let t = 1; t <= 8; t++) { await page.mouse.move(a[0] + (c[0] - a[0]) * t / 8, a[1] + (c[1] - a[1]) * t / 8); await page.waitForTimeout(12); } }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => ({ v: window.__ecv.S().v, n: window.__ecv.ST().length - 1 }));
  if (Math.abs(s.v - s.n) > 0.05) out.push('a drag to the lamp ended at ' + s.v + ' of ' + s.n);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  return { out, n };
}
await run({ name: 'Energy chain', page: '/environmental-science/tools/energy-chain.html', api: '__ecv', premium: true, cueKeys: ['apenv-ech-packet', 'apenv-ech-meter'], sceneSel: '.ecv-scene', rootSel: '.ecv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let v = 0; v <= 6; v += 0.1) { await page.evaluate(v => window.__ecv.drag(v), v); await page.waitForTimeout(16); } await page.evaluate(() => window.__ecv.set({ tab: 'co2' })); for (let k = 100; k <= 2000; k += 50) { await page.evaluate(k => window.__ecv.set({ kwh: k }), k); await page.waitForTimeout(16); } } });
