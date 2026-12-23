/* Tools v2 sweep for AP® Human Geography Map reader (docs/tools-v2-aphug-map-reader-brief.md), on the lean runner
   (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-map-reader-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Map types: only the chosen kind is drawn, its card is the one marked, the "Hides" line
   and the cause line name that kind, the choropleth's value pills are the provinces' densities, the symbols' areas
   are proportional to the people they stand for; Projections: the cause line's Africa to Greenland ratio is the one
   measured from the drawn outlines, the four boxes read the chosen projection's words (never cut short), the card
   marked is the chosen one; Class breaks: every province's shade is the class its value falls in between the
   drawn breaks, the cause line's counts are those shades, one tick per province. After the states: a tap on every
   map card and on every projection card (each morph ends on the right picture) and a real drag of a break. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__mrx, s = X.S(), G = X.G(), R = window.ApHugMath.mapReader, out = [];
  const cz = document.querySelector('.mrx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const pills = [...document.querySelectorAll('.mrx-labs .mrx-pill text')].map(t => t.textContent);
  const SHORT = { reference: 'Reference', choropleth: 'Choropleth', dot: 'Dot density', symbol: 'Graduated symbol', isoline: 'Isoline', cartogram: 'Cartogram' };
  if (s.tab === 'types') {
    document.querySelectorAll('.mrx-kind').forEach(g => { const k = [...g.classList].find(c => c.startsWith('is-')).slice(3), op = +g.getAttribute('opacity'); if ((k === s.type) !== (op > 0.99) || (k !== s.type && op > 0.01)) out.push('kind ' + k + ' drawn at ' + op); });
    const sel = [...document.querySelectorAll('.mrx-cardg.is-sel')].map(c => c.dataset.v); if (sel.length !== 1 || sel[0] !== s.type) out.push('marked card ' + sel);
    if (!s.take && !(cz.includes(SHORT[s.type]) || (s.type === 'symbol' && cz.includes('Symbol')))) out.push('cause does not name ' + s.type + ': ' + cz);
    if (!pills.some(t => t.startsWith('Hides: '))) out.push('no Hides line');
    if (s.type === 'choropleth') { const d = R.exploreSpec('country-a', 'choropleth', { seed: 150 }).data.density; X.ids.forEach(id => { if (!pills.includes(Math.round(d[id]) + (G.phone ? '' : ' per km²'))) out.push('no pill for ' + id); });
      const cls = R.exploreSpec('country-a', 'choropleth', { seed: 150 }).spec.values; document.querySelectorAll('.mrx-kind.is-choropleth .mrx-ch').forEach((p, i) => { const id = R.base('country-a').features[i].id; if (!p.classList.contains('c' + cls[id])) out.push('shade of ' + id); }); }
    if (s.type === 'symbol') { const sy = X.sym(), k0 = sy[0].r * sy[0].r / sy[0].v; sy.forEach(q => { if (Math.abs(q.r * q.r / q.v / k0 - 1) > 0.02) out.push('circle area of ' + q.id + ' not in proportion'); }); }
  } else if (s.tab === 'proj') {
    const m = X.measured(), r = m.ratio, want = r >= 1.95 ? 'Africa drawn ' + Math.round(r) + '× Greenland' : r >= 1.05 ? 'Africa drawn ' + (Math.round(r * 10) / 10).toFixed(1).replace(/\\.0$/, '') + '× Greenland' : 'Greenland drawn as big as Africa';
    if (!s.take && !cz.includes(want)) out.push('cause ' + cz + ' against measured ' + want);
    if (!s.take && !cz.includes(m.bend > 0.06 ? 'bends' : 'almost straight')) out.push('route words against bend ' + m.bend.toFixed(3));
    const P = R.PROJS[s.proj], bv = [...document.querySelectorAll('.mrx-badge .mrx-bv')].map(t => t.textContent);
    if (bv.join('|') !== [P.area, P.shape, P.distance, P.direction].join('|')) out.push('badges ' + bv.join('|'));
    if (bv.some(t => t.includes('…'))) out.push('a badge cut short');
    const sel = [...document.querySelectorAll('.mrx-cardg.is-sel')].map(c => c.dataset.v); if (sel.length !== 1 || sel[0] !== s.proj) out.push('marked card ' + sel);
    ['Greenland', 'Africa', 'London', 'Los Angeles'].forEach(n => { if (!pills.includes(n)) out.push('no label ' + n); });
    if (s.proj === 'peters' || s.proj === 'azimuthal' && false) { if (Math.abs(r / 14 - 1) > 0.06) out.push('equal area but ratio ' + r.toFixed(2)); }
  } else {
    const counts = [0, 0, 0, 0];
    X.ids.forEach(id => { const c = X.classOf(id); counts[c]++; const p = document.querySelector('.mrx-mid .mrx-ch[data-id="' + id + '"]'); if (!p || !p.classList.contains('c' + c)) out.push('shade of ' + id + ' is not class ' + c); });
    if (!s.take && !cz.includes(counts.join(', ') + ' per shade')) out.push('cause counts ' + cz + ' for ' + counts);
    if (document.querySelectorAll('.mrx-tick').length !== 8) out.push('ticks ' + document.querySelectorAll('.mrx-tick').length);
    X.ids.forEach(id => { if (!pills.includes(String(Math.round(X.valOf(id))))) out.push('no value pill for ' + id); });
    if (s.totals !== pills.some(t => t.startsWith('Totals:'))) out.push('totals line');
  }
  return { out, n: 12 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__mrx.set(${JSON.stringify(o)});` }, extra || {});
const states = [];
for (const k of ['reference', 'choropleth', 'dot', 'symbol', 'isoline', 'cartogram']) states.push(T({ tab: 'types', type: k, take: false }, 't-' + k));
states.push(T({ tab: 'types', type: 'cartogram', take: true }, 't-take'));
for (const p of ['mercator', 'robinson', 'peters', 'azimuthal']) states.push(T({ tab: 'proj', proj: p, take: false }, 'p-' + p));
states.push(T({ tab: 'proj', proj: 'azimuthal', take: true }, 'p-take'));
states.push(T({ tab: 'breaks', totals: false, breaks: [20, 40, 60], take: false }, 'b-even'), T({ breaks: [10, 30, 45] }, 'b-moved'), T({ breaks: [5, 8, 12] }, 'b-low'),
  T({ totals: true, breaks: [200, 400, 600], take: false }, 'b-totals'), T({ totals: true, breaks: [200, 400, 600], take: true }, 'b-take'), T({ tab: 'types', type: 'choropleth', totals: false, take: false }, 'back'));
const fitNeed = `const s = window.__mrx.S(); return s.tab === 'breaks' ? { 'break knob': document.querySelector('.mrx .tk2-handle .tk2-knob'), 'map': document.querySelector('.mrx-mid .mrx-ch') } : { 'cards': document.querySelector('.mrx-card:last-child'), 'map': document.querySelector('.mrx-mid path, .mrx-mid g') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__mrx.set({ tab: 'types', type: 'choropleth', take: false })); await page.waitForTimeout(300);
  for (const k of ['dot', 'symbol', 'isoline', 'cartogram', 'reference', 'choropleth']) { await page.locator('.mrx-card[data-v="' + k + '"]').click(); await o.settle(page); n++; const s = await page.evaluate(() => window.__mrx.S()); if (s.type !== k) out.push('a tap on ' + k + ' gave ' + s.type); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the tap on ' + k + ': ' + m)); }
  await page.evaluate(() => window.__mrx.set({ tab: 'proj', proj: 'mercator', take: false })); await page.waitForTimeout(300);
  for (const k of ['robinson', 'peters', 'azimuthal', 'mercator']) { await page.locator('.mrx-card[data-v="' + k + '"]').click(); await o.settle(page); n++; const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the tap on ' + k + ': ' + m)); }
  // a real drag of the first break along the bar
  await page.evaluate(() => window.__mrx.set({ tab: 'breaks', totals: false, breaks: [20, 40, 60], take: false })); await page.waitForTimeout(300);
  const kb = await page.locator('.mrx .tk2-handle .tk2-knob').first().boundingBox();
  const G = await page.evaluate(() => { const G = window.__mrx.G(), r = document.querySelector('.mrx-scene').getBoundingClientRect(); return { k: r.width / G.W, x: r.left + G.bar.x * r.width / G.W, w: G.bar.w * r.width / G.W }; });
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  const to = G.x + G.w * 33 / 80;
  for (let i = 1; i <= 12; i++) { await page.mouse.move(kb.x + kb.width / 2 + (to - kb.x - kb.width / 2) * i / 12, kb.y + kb.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  const s = await page.evaluate(() => window.__mrx.S()); if (Math.abs(s.breaks[0] - 33) > 3) out.push('a drag of the first break ended at ' + s.breaks[0]);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the break drag: ' + m));
  return { out, n };
}
await run({ name: 'Map reader', page: '/human-geography/tools/map-reader.html', api: '__mrx', cueKeys: ['aphug-mr-card', 'aphug-mr-break'], sceneSel: '.mrx-scene', rootSel: '.mrx', agreeSrc, states, fitNeed, after,
  perf: async page => {
    await page.evaluate(() => window.__mrx.set({ tab: 'proj', proj: 'mercator' })); await page.waitForTimeout(400);
    for (const k of ['robinson', 'azimuthal', 'peters', 'mercator']) { await page.locator('.mrx-card[data-v="' + k + '"]').click(); await page.waitForTimeout(1100); }
    await page.evaluate(() => window.__mrx.set({ tab: 'types', type: 'choropleth' })); await page.waitForTimeout(300);
    for (const k of ['dot', 'symbol', 'cartogram', 'isoline']) { await page.locator('.mrx-card[data-v="' + k + '"]').click(); await page.waitForTimeout(900); }
  } });
