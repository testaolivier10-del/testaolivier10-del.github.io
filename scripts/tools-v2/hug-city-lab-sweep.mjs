/* Tools v2 sweep for AP® Human Geography City lab (docs/tools-v2-aphug-city-lab-brief.md), on the lean runner
   (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-city-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Bid rent: the cause line's year, edge and center density are the model's for that year,
   and the edge line is drawn at that distance; Census tracts: every tract's shade is the class its value falls in, the
   card marked is the variable shown, the fit pill is the fit computed from the values; Sprawl: the new district's drawn
   radius is the area the density needs (to the map's scale), and the cause line's numbers agree; Neighborhood change:
   the long-time households drawn and the homes drawn are the model's for that year. Census tracts also: no legend
   swatch or line, button or knob covers a tract (sampled points inside it), and no tract runs off the stage. After the states: real drags of
   the year knob, the plan knob and the time knob, taps on every variable, model and scene. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__clx, s = X.S(), G = X.G(), CL = window.ApHugMath.cityLab, out = [];
  const cz = document.querySelector('.clx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const pills = [...document.querySelectorAll('.clx-top .clx-pill text')].map(t => t.textContent);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  if (s.tab === 'growth') {
    const c = CL.city(s.year), D = Math.round(c.density(0) / 100) * 100;
    if (!cz.startsWith(s.year + ':')) out.push('cause year ' + cz);
    if (!cz.includes('edge ' + Math.round(c.edge) + ' km')) out.push('cause edge ' + cz + ' for ' + c.edge);
    if (!cz.includes('center ' + fmt(D) + ' per km²')) out.push('cause density ' + cz);
    const e = document.querySelector('.clx-mid .clx-edgeline'), x = parseFloat(e.getAttribute('d').slice(1)), want = G.ax.x + (G.ax.x1 - G.ax.x) * c.edge / 30;
    if (Math.abs(x - want) > 1) out.push('edge line at ' + x + ', model ' + want);
    if (!pills.includes('Edge ' + Math.round(c.edge) + ' km')) out.push('no edge pill');
  } else if (s.tab === 'tracts') {
    const D = X.TD[s.v];
    document.querySelectorAll('.clx-mid .clx-tract').forEach(p => { const n = +p.dataset.n, c = CL.classOf(D.values[n - 1], D.classes); if (!p.classList.contains('c' + c)) out.push('tract ' + n + ' shaded wrong'); });
    const sel = [...document.querySelectorAll('.clx-btn[data-k="var"][aria-pressed="true"]')].map(b => b.dataset.v); if (sel.join() !== s.v) out.push('marked card ' + sel);
    if (s.lay) { const f = X.fit(); if (!pills.some(t => t.includes(Math.round(f * 100) + '% of the differences'))) out.push('fit pill for ' + f); }
    if (s.tract && !pills.some(t => t.startsWith('Tract ' + s.tract + ': ' + CL.TVARS[s.v].fmt(D.values[s.tract - 1])))) out.push('tract value pill');
    // no legend or control covers a tappable map shape: sample each legend swatch and line, each button and each
    // knob, and none of the points may fall inside a tract; and every tract lies wholly inside the stage
    const svgEl = document.querySelector('.clx-svg'), inv = svgEl.getScreenCTM().inverse(), tracts = [...document.querySelectorAll('.clx-mid .clx-tract')];
    for (const c of document.querySelectorAll('.clx-top .clx-sw, .clx-top .clx-legt, .clx-top .clx-legi, .clx-btn, .clx .tk2-handle:not([hidden]) .tk2-knob, .clx .tk2-handle:not([hidden]) .tk2-tag')) {
      const r = c.getBoundingClientRect(); if (!r.width || !r.height) continue;
      let hit = null;
      for (let i = 0; i <= 4 && !hit; i++) for (let j = 0; j <= 2 && !hit; j++) { const pt = new DOMPoint(r.left + 1 + (r.width - 2) * i / 4, r.top + 1 + (r.height - 2) * j / 2).matrixTransform(inv); hit = tracts.find(t => t.isPointInFill(pt)); }
      if (hit) out.push('the ' + (c.getAttribute('class') || c.tagName).split(' ')[0] + ' "' + (c.textContent || c.getAttribute('aria-label') || '').trim().slice(0, 20) + '" covers tract ' + hit.dataset.n);
    }
    const sc = document.querySelector('.clx-scene').getBoundingClientRect();
    tracts.forEach(t => { const r = t.getBoundingClientRect(); if (r.left < sc.left + 4 || r.right > sc.right - 4 || r.top < sc.top || r.bottom > sc.bottom) out.push('tract ' + t.dataset.n + ' runs off the stage'); });
  } else if (s.tab === 'sprawl') {
    const A = 100000 / s.dens, k = G.map.w / 30, c = document.querySelector('.clx-mid .clx-new'), r = +c.getAttribute('r'), want = Math.sqrt(A / Math.PI) * k;
    if (Math.abs(r - want) > 0.6) out.push('district radius ' + r + ' for ' + want);
    if (!cz.includes(fmt(s.dens) + ' people per km²')) out.push('cause density ' + cz);
    if (!cz.includes((Math.round(A * 10) / 10).toLocaleString('en-US') + ' km² built')) out.push('cause land ' + cz);
    if (!cz.includes(Math.round(Math.min(1, Math.PI * 0.64 / A) * 100) + '% of homes')) out.push('cause share ' + cz);
  } else {
    if (s.scen === 'gent') { const g = X.gent(s.t), olds = document.querySelectorAll('.clx-mid .clx-old-h').length; if (olds !== 8 - g.gone) out.push(olds + ' long-time households drawn for ' + (8 - g.gone)); if (!cz.includes(g.gone + ' of 8 families moved out')) out.push('cause ' + cz); if (!cz.includes('Rent up ' + (g.rent - 100) + '%')) out.push('cause rent ' + cz); }
    else { const f = X.inf(s.t), n = document.querySelectorAll('.clx-mid .clx-shack, .clx-mid .clx-brick').length; if (n !== f.homes) out.push(n + ' homes drawn for ' + f.homes); if (f.homes && !cz.includes(f.homes + ' self-built homes')) out.push('cause ' + cz); if (document.querySelectorAll('.clx-mid .clx-tap').length !== (f.water ? 3 : 0)) out.push('water taps'); }
    if (!cz.startsWith(s.t + ':')) out.push('cause year ' + cz);
  }
  return { out, n: 8 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__clx.set(${JSON.stringify(o)});` }, extra || {});
const states = [];
for (const y of [1920, 1945, 1970, 1995, 2020]) states.push(T({ tab: 'growth', year: y }, 'g-' + y));
for (const v of ['income', 'built', 'renters', 'degree']) states.push(T({ tab: 'tracts', v, lay: null, tract: null }, 'tr-' + v));
for (const l of ['rings', 'sector', 'nuclei']) states.push(T({ tab: 'tracts', v: 'income', lay: l, tract: 9 }, 'tr-lay-' + l));
states.push(T({ tab: 'tracts', v: 'degree', lay: 'nuclei', tract: 30 }, 'tr-deg-nuc'));
for (const d of [1000, 1500, 2500, 4000, 6000, 10000]) states.push(T({ tab: 'sprawl', dens: d }, 's-' + d));
for (const t of [2000, 2008, 2015, 2025]) states.push(T({ tab: 'change', scen: 'gent', t }, 'c-gent-' + t));
for (const t of [1985, 1995, 2009, 2016, 2025]) states.push(T({ tab: 'change', scen: 'informal', t }, 'c-inf-' + t));
states.push(T({ tab: 'growth', year: 1920 }, 'back'));
const fitNeed = `const s = window.__clx.S(); return s.tab === 'tracts' ? { 'cards': document.querySelector('.clx-btn[data-k="var"]'), 'map': document.querySelector('.clx-tract') } : { 'knob': document.querySelector('.clx .tk2-handle:not([hidden]) .tk2-knob'), 'picture': document.querySelector('.clx-mid') };`;
async function drag(page, o, sel, toFrac, steps, label, out, ag) {
  const kb = await page.locator(sel).first().boundingBox();
  const G = await page.evaluate(() => { const G = window.__clx.G(), r = document.querySelector('.clx-scene').getBoundingClientRect(); return { x: r.left + G.tl.x * r.width / G.W, x1: r.left + G.tl.x1 * r.width / G.W }; });
  const to = G.x + (G.x1 - G.x) * toFrac;
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(kb.x + kb.width / 2 + (to - kb.x - kb.width / 2) * i / steps, kb.y + kb.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); await ag(label);
}
async function after(page, o) {
  const out = []; let n = 0;
  const ag = async label => { const a = await page.evaluate(() => window.__agree()); a.out.forEach(m => out.push(label + ': ' + m)); n++; };
  const K = '.clx .tk2-handle:not([hidden]) .tk2-knob';
  await page.evaluate(() => window.__clx.set({ tab: 'growth', year: 1920 })); await page.waitForTimeout(300);
  await drag(page, o, K, 0.5, 14, 'after the year drag', out, ag);
  let s = await page.evaluate(() => window.__clx.S()); if (Math.abs(s.year - 1970) > 3) out.push('the year drag ended at ' + s.year);
  await page.evaluate(() => window.__clx.set({ tab: 'tracts', v: 'built', lay: null, tract: null })); await page.waitForTimeout(300);
  for (const v of ['income', 'renters', 'degree', 'built']) { await page.locator('.clx-btn[data-k="var"][data-v="' + v + '"]').click(); await o.settle(page); await ag('after the tap on ' + v); }
  for (const l of ['rings', 'sector', 'nuclei']) { await page.locator('.clx-btn[data-k="lay"][data-v="' + l + '"]').click(); await o.settle(page); await ag('after the tap on ' + l); }
  await page.evaluate(() => window.__clx.set({ tab: 'sprawl', dens: 1000 })); await page.waitForTimeout(300);
  await drag(page, o, K, 0.6, 14, 'after the plan drag', out, ag);
  await page.evaluate(() => window.__clx.set({ tab: 'change', scen: 'gent', t: 2000 })); await page.waitForTimeout(300);
  await page.locator('.clx-btn[data-k="scen"][data-v="informal"]').click(); await o.settle(page); await ag('after the tap on informal');
  s = await page.evaluate(() => window.__clx.S()); if (s.t !== 2025) out.push('the informal run ended at ' + s.t);
  await drag(page, o, K, 0.4, 12, 'after the time drag', out, ag);
  return { out, n };
}
await run({ name: 'City lab', page: '/human-geography/tools/city-lab.html', api: '__clx', premium: true, cueKeys: ['aphug-cl-year', 'aphug-cl-card', 'aphug-cl-dens', 'aphug-cl-time'], sceneSel: '.clx-scene', rootSel: '.clx', agreeSrc, states, fitNeed, after,
  perf: async page => {
    await page.evaluate(() => window.__clx.set({ tab: 'growth', year: 1920 })); await page.waitForTimeout(300);
    const kb = await page.locator('.clx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
    await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
    for (let i = 1; i <= 60; i++) { await page.mouse.move(kb.x + kb.width / 2 + i * 8, kb.y + kb.height / 2); await page.waitForTimeout(16); }
    await page.mouse.up();
    await page.evaluate(() => window.__clx.set({ tab: 'sprawl', dens: 1000 })); await page.waitForTimeout(300);
    const k2 = await page.locator('.clx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
    await page.mouse.move(k2.x + k2.width / 2, k2.y + k2.height / 2); await page.mouse.down();
    for (let i = 1; i <= 50; i++) { await page.mouse.move(k2.x + k2.width / 2 + i * 6, k2.y + k2.height / 2); await page.waitForTimeout(16); }
    await page.mouse.up();
  } });
