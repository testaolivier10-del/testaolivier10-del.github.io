/* Tools v2 sweep for AP® Human Geography Scale lab (docs/tools-v2-aphug-scale-lab-brief.md), on the lean runner
   (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-scale-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Scale of analysis: one dot per unit at that scale, each at its value on the ramp and in
   the color of its value, every province (or region group) filled with its value's color, the pills give the drawn
   values, the cause line gives the lowest and highest value, one stop name is on and the four names sit apart and
   inside the stage; Map scale: the ratio card and the cause line give the drawn ratio, the scale bar's length is its
   distance times px per meter, the words name the detail drawn (houses, streets, patches or dots) and the house and
   street layers show at the opacity the detail rule gives. After the states: a real drag of the units knob to
   Global, a tap on "Regional", frames during a split (no labels until it ends, every dot in its drawn color) and a
   real drag of the zoom knob. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__slx, s = X.S(), G = X.G(), S = window.ApHugMath.scaleLab, out = [];
  const cz = document.querySelector('.slx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const col = e => getComputedStyle(e).fill;
  const rgb = c => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
  const near = (a, b) => { const x = (a.match(/\\d+/g) || []).map(Number), y = (b.match(/\\d+/g) || []).map(Number); if (x.length < 3 || y.length < 3) { out.push('no color: ' + a + ' / ' + b); return true; } return x.every((v, i) => Math.abs(v - y[i]) <= 3); };
  if (s.tab === 'analysis') {
    const units = X.unitsAt(s.scale), dots = [...document.querySelectorAll('.slx-dot')].filter(e => e.style.display !== 'none');
    if (dots.length !== units.length) out.push(dots.length + ' dots for ' + units.length + ' units');
    const R = G.ramp, xs = units.map(u => R.x0 + (R.x1 - R.x0) * u.value / 100).sort((a, b) => a - b), dx = dots.map(e => +e.getAttribute('cx')).sort((a, b) => a - b);
    xs.forEach((x, i) => { if (Math.abs(x - dx[i]) > 0.6) out.push('dot ' + i + ' at ' + dx[i] + ' for ' + x.toFixed(1)); });
    dots.forEach(e => { const v = (+e.getAttribute('cx') - R.x0) / (R.x1 - R.x0) * 100; if (!near(col(e), rgb(X.ramp(v)))) out.push('a dot not in its value color'); });
    const ds = X.ds(), sc = S.SCALES[s.scale];
    if (sc === 'local' || sc === 'national') ds.provinces.forEach(p => { const e = document.querySelector('.slx-prov[d="' + window.ApHugBaseA.features.find(f => f.id === p.id).d + '"]'); const want = sc === 'local' ? p.value : Math.round(ds.national); if (e && !near(col(e), rgb(X.ramp(want)))) out.push('province ' + p.id + ' not in its color'); });
    const vals = units.map(u => u.value), lo = Math.min(...vals), hi = Math.max(...vals);
    if (!s.take && !(cz.includes(lo + '%') && (units.length === 1 || cz.includes(hi + '%')))) out.push('cause line ' + cz);
    const pills = [...document.querySelectorAll('.slx-pill text')].map(t => t.textContent);
    if (sc === 'local' && pills.length !== 8) out.push(pills.length + ' province pills');
    if (sc === 'local') ds.provinces.forEach(p => { if (!pills.includes(p.value + '%')) out.push('no pill for ' + p.id); });
    if (sc === 'global' && !pills.includes('World ' + ds.world + '%')) out.push('world pill ' + pills.join('/'));
    const on = [...document.querySelectorAll('.slx-stop.is-on')].map(b => +b.dataset.i); if (on.length !== 1 || on[0] !== s.scale) out.push('stop names on: ' + on);
    const sb = document.querySelector('.slx-scene').getBoundingClientRect(), bs = [...document.querySelectorAll('.slx-stop')].map(b => b.getBoundingClientRect());
    bs.forEach((b, i) => { if (b.left < sb.left - 0.5 || b.right > sb.right + 0.5 || b.bottom > sb.bottom + 0.5) out.push('stop name ' + i + ' clipped'); if (i && b.left < bs[i - 1].right + 2) out.push('stop names ' + (i - 1) + ' and ' + i + ' touch'); });
    const ob = document.querySelector('.slx-other').getBoundingClientRect(); if (ob.right > sb.right + 0.5 || ob.left < sb.left) out.push('Other data clipped');
    const rt = [...document.querySelectorAll('.slx-svg text')].find(t => t.textContent === 'Each dot: one value'); if (rt) { const r = rt.getBoundingClientRect(); if (!(r.right + 4 <= ob.left)) out.push('Other data touches its row label'); }
  } else {
    const k = G.drawnK, D = G.drawnD, card = [...document.querySelectorAll('.slx-card text')].map(t => t.textContent);
    if (card[0] !== S.ratio(Math.round(D))) out.push('card ' + card[0] + ' for ' + D);
    if (Math.abs(k - 3780 / D) > 1e-9) out.push('k is not 1 cm = 37.8 px at ' + D);
    const b = G.bar; if (Math.abs(b.px - b.m * k) > 0.5) out.push('scale bar ' + b.px + ' px for ' + b.m + ' m');
    const bw = [...document.querySelectorAll('.slx-barA, .slx-barB')].reduce((a, e) => a + +e.getAttribute('width'), 0); if (Math.abs(bw - b.px) > 0.3) out.push('drawn bar ' + bw + ' for ' + b.px);
    const L = X.lod(k), words = L.house >= 0.5 ? 'each house shows' : L.street >= 0.5 ? 'streets and blocks show' : L.homePx >= 4 ? 'towns show as patches' : 'towns show only as dots';
    if (!s.take && !cz.includes(words)) out.push('cause words ' + cz + ' for ' + words);
    if (!s.take && !cz.includes(S.ratio(Math.round(D)))) out.push('cause ratio ' + cz);
    const ho = +(document.querySelector('.slx-houses').style.opacity || 0); if (Math.abs(ho - L.house) > 0.002) out.push('houses at ' + ho + ' for ' + L.house);
  }
  return { out, n: 8 };
};
fetch('/human-geography/figures/base/country-a.json').then(r => r.json()).then(b => { window.ApHugBaseA = b; });`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__slx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'analysis', scale: 3, data: 0 }, 'a-local'), T({ scale: 2 }, 'a-national'), T({ scale: 1 }, 'a-regional'), T({ scale: 0 }, 'a-global'),
  T({ scale: 3, data: 3 }, 'a-local-garden'), T({ scale: 1, data: 4 }, 'a-regional-library'), T({ scale: 3, data: 5, take: true }, 'a-local-take'),
  T({ tab: 'map', f: 0 }, 'm-5000'), T({ f: 0.15 }, 'm-15'), T({ f: 0.3 }, 'm-30'), T({ f: 0.45 }, 'm-45'), T({ f: 0.6 }, 'm-60'), T({ f: 0.75 }, 'm-75'), T({ f: 0.9 }, 'm-90'), T({ f: 1, take: true }, 'm-take'),
  T({ tab: 'analysis', scale: 3, data: 0 }, 'back-analysis')
];
const fitNeed = `const s = window.__slx.S(); return s.tab === 'analysis' ? { 'units knob': document.querySelector('.slx .tk2-drag:not([hidden]) .tk2-knob'), 'stop names': document.querySelector('.slx-stop:last-child'), 'map': document.querySelector('.slx-svg') } : { 'zoom knob': document.querySelector('.slx .tk2-drag:not([hidden]) .tk2-knob'), 'ratio': document.querySelector('.slx-card') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__slx.set({ tab: 'analysis', scale: 3, data: 0 })); await page.waitForTimeout(300);
  // a real drag of the units knob from Local to Global
  const k = await page.locator('.slx .tk2-drag:not([hidden]) .tk2-knob').boundingBox();
  const t0 = await page.evaluate(() => { const G = window.__slx.G(), r = document.querySelector('.slx-scene').getBoundingClientRect(), sc = r.width / G.W; return [r.left + G.track[0] * sc, r.top + G.track[1] * sc]; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 16; i++) { await page.mouse.move(k.x + k.width / 2 + (t0[0] - k.x - k.width / 2) * i / 16, t0[1]); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__slx.S()); if (s.scale !== 0) out.push('a drag to Global ended at stop ' + s.scale);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  // a tap on the name "Regional"
  await page.locator('.slx-stop[data-i="1"]').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__slx.S()); if (s.scale !== 1) out.push('a tap on Regional left stop ' + s.scale);
  // frames during a split: no pills until it ends; every dot in its drawn color
  await page.evaluate(() => window.__slx.set({ scale: 2 })); await page.waitForTimeout(200);
  const fr = await page.evaluate(() => new Promise(res => { const X = window.__slx, bad = []; let f = 0; X.go(3);
    const rgb = c => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
    const tick = () => { try { f++; const busy = X.busy(), G = X.G(), R = G.ramp;
      if (busy && document.querySelectorAll('.slx-pill').length) bad.push('labels during the split');
      document.querySelectorAll('.slx-dot').forEach(e => { if (e.style.display === 'none') return; const v = (+e.getAttribute('cx') - R.x0) / (R.x1 - R.x0) * 100; const a = getComputedStyle(e).fill.match(/\d+/g).map(Number), b = rgb(X.ramp(v)).match(/\d+/g).map(Number); if (a.some((x, i) => Math.abs(x - b[i]) > 3)) bad.push('dot color off its place'); });
      if (busy && f < 200) requestAnimationFrame(tick); else res({ bad: [...new Set(bad)], f }); } catch (e) { res({ bad: ['frame check error ' + e.message], f }); } };
    requestAnimationFrame(tick); }));
  n += fr.f; fr.bad.forEach(m => out.push('split frames: ' + m));
  await o.settle(page);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the split: ' + m));
  // a real drag of the zoom knob
  await page.evaluate(() => window.__slx.set({ tab: 'map', f: 0.2 })); await page.waitForTimeout(300);
  const z = await page.locator('.slx .tk2-drag:not([hidden]) .tk2-knob').boundingBox();
  await page.mouse.move(z.x + z.width / 2, z.y + z.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(z.x + z.width / 2 + i * 14, z.y + z.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__slx.S()); if (!(s.f > 0.25)) out.push('a drag of the zoom knob left it at ' + s.f);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the zoom drag: ' + m));
  return { out, n };
}
await run({ name: 'Scale lab', page: '/human-geography/tools/scale-lab.html', api: '__slx', premium: false, cueKeys: ['aphug-sl-units', 'aphug-sl-zoom'], sceneSel: '.slx-scene', rootSel: '.slx', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let f = 0; f <= 1; f += 0.02) { await page.evaluate(f => window.__slx.zoom(f), f); await page.waitForTimeout(16); } await page.evaluate(() => window.__slx.set({ tab: 'analysis', scale: 0 })); for (const i of [1, 2, 3, 2, 1, 0]) { await page.evaluate(i => window.__slx.go(i), i); await page.waitForTimeout(900); } } });
