/* Tools v2 sweep for AP® Human Geography Borders lab (docs/tools-v2-aphug-borders-lab-brief.md), on the lean runner
   (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-borders-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Boundary types: the border is drawn only from its year, the towns drawn are the towns
   founded by then, a relict line only after the countries join, and the cause line names the type only when the map
   shows it (and names the right one with its form); State shapes: the card marked is the shape drawn, the distance
   pill is the farthest point measured from the drawing, the rings reach it; Holding together: the arrows drawn are the
   arrows of the features switched on, in or out, and the count line agrees; Sea zones: the ship is drawn at its
   distance, its guide line skips the enlargement, and the cause line names the zone that distance is in; on Boundary
   types the year knob and its tag cover no card, form chip or time-bar label. After the states: a real drag of the year knob,
   a tap on every history and every shape (each run ends on the right picture), the features, a real drag of the ship. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__blx, s = X.S(), G = X.G(), B = window.ApHugMath.bordersLab, out = [];
  const cz = document.querySelector('.blx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const pills = [...document.querySelectorAll('.blx-top .blx-pill text')].map(t => t.textContent);
  const HN = { antecedent: 'Antecedent', subsequent: 'Subsequent', consequent: 'Consequent', superimposed: 'Superimposed', relict: 'Relict' };
  if (s.tab === 'types') {
    const f = X.facts(), y = s.year, line = document.querySelector('.blx-mid .blx-border');
    if (!!line !== (y >= f.drawn)) out.push('border drawn ' + !!line + ' at ' + y + ' (drawn ' + f.drawn + ')');
    if (line && line.classList.contains('is-relict') !== !!(f.joined && y >= f.joined)) out.push('relict style at ' + y);
    const towns = document.querySelectorAll('.blx-mid .blx-town').length, want = X.TOWNS.filter((t, i) => y >= X.founded(f, i)).length;
    if (towns !== want) out.push(towns + ' towns drawn, ' + want + ' founded by ' + y);
    const ty = X.typeNow();
    if (ty && !cz.includes(HN[ty] + ' · ' + B.FORMS[f.form].name)) out.push('cause ' + cz + ' should name ' + ty);
    if (!ty && Object.values(HN).some(n => cz.includes(n + ' ·'))) out.push('cause names a type before the map shows it: ' + cz);
    if (!cz.startsWith(y + ':')) out.push('cause year ' + cz);
    // no control covers a tappable card or form: the year knob and its tag stay clear of every card and chip, and of
    // every event label on the time bar
    const ov = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    const kn = [...document.querySelectorAll('.blx .tk2-handle:not([hidden]) .tk2-knob, .blx .tk2-handle:not([hidden]) .tk2-tag')].map(e => e.getBoundingClientRect()).filter(r => r.width);
    document.querySelectorAll('.blx-btn[data-k="hist"], .blx-btn[data-k="form"], .blx-mid .blx-evl').forEach(b => { const r = b.getBoundingClientRect(); if (kn.some(k => ov(k, r))) out.push('the year knob covers ' + (b.getAttribute('aria-label') || b.textContent)); });
    const sel = [...document.querySelectorAll('.blx-btn[data-k="hist"][aria-pressed="true"]')].map(b => b.dataset.v);
    if (sel.join() !== s.hist) out.push('marked card ' + sel);
  } else if (s.tab === 'shapes') {
    const km = X.far(), sel = [...document.querySelectorAll('.blx-btn[data-k="shape"][aria-pressed="true"]')].map(b => b.dataset.v);
    if (sel.join() !== s.shape) out.push('marked card ' + sel);
    if (!cz.includes(B.SHAPES[s.shape].name)) out.push('cause does not name the shape: ' + cz);
    if (['compact', 'elongated', 'prorupted'].includes(s.shape) && !pills.includes(km.toLocaleString('en-US') + ' km')) out.push('no ' + km + ' km pill: ' + pills);
    if (['compact', 'elongated', 'prorupted'].includes(s.shape) && !cz.includes(km.toLocaleString('en-US') + ' km')) out.push('cause km ' + cz);
    const rings = document.querySelectorAll('.blx-mid .blx-ring').length; if (rings !== Math.ceil(km / 300)) out.push(rings + ' rings for ' + km + ' km');
  } else if (s.tab === 'forces') {
    const on = Object.keys(s.on).filter(k => s.on[k]), nIn = on.filter(k => k === 'rail' || k === 'team').length, nOut = on.length - nIn;
    const want = on.reduce((a, k) => a + (k === 'rail' || k === 'team' ? 2 : 1), 0), drawn = document.querySelectorAll('.blx-mid .blx-ar').length;
    if (drawn !== want) out.push(drawn + ' arrows for ' + on);
    const ins = document.querySelectorAll('.blx-mid .blx-ar.is-in').length; if (ins !== 2 * nIn) out.push(ins + ' in arrows for ' + nIn + ' features');
    if (!pills.some(t => t === 'Pulling together: ' + nIn + ' · Pulling apart: ' + nOut)) out.push('count line ' + pills[0]);
  } else {
    const zOf = n => n <= 12 ? 'ts' : n <= 24 ? 'cz' : n <= 200 ? 'eez' : 'hs', z = zOf(s.nm), ZN = { ts: 'Territorial sea', cz: 'Contiguous zone', eez: 'EEZ', hs: 'High seas' }, mx = s.narrow ? 320 : 260, zb = zOf(mx - s.nm);
    if (!cz.includes(s.nm + ' nm out')) out.push('cause distance ' + cz);
    const wantZ = !s.narrow ? ZN[z] : (zb === 'ts' || zb === 'cz') ? 'Country B’s ' + ZN[zb].toLowerCase() : (z === 'eez' && zb === 'eez') ? 'EEZs overlap' : z === 'hs' ? 'Country B’s EEZ' : ZN[z];
    if (!cz.includes(wantZ)) out.push('cause zone ' + cz + ' at ' + s.nm + ' nm, want ' + wantZ);
    const pos = document.querySelector('.blx-mid .blx-pos'), d = pos.getAttribute('d'), x = parseFloat(d.slice(1)), want = G.strip.x + G.strip.w * s.nm / mx;
    if (Math.abs(x - want) > 1) out.push('ship at ' + x + ', distance says ' + want);
    // the ship's guide line never crosses the enlargement, where it would point at a zone the ship is not in
    const segs = d.match(/M[^M]+/g).map(m => m.match(/-?[\\d.]+/g).map(Number)), I = G.inset;
    if (segs.some(q => Math.min(q[1], q[2]) < I.y + I.h && Math.max(q[1], q[2]) > I.y)) out.push('the guide line crosses the enlarged first 30 nm');
  }
  return { out, n: 8 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__blx.set(${JSON.stringify(o)});` }, extra || {});
const states = [];
for (const h of ['antecedent', 'subsequent', 'consequent', 'superimposed', 'relict']) {
  const forms = { antecedent: ['physical', 'geometric'], subsequent: ['physical', 'geometric'], consequent: ['cultural'], superimposed: ['geometric', 'physical'], relict: ['geometric', 'physical'] }[h];
  for (const f of forms) states.push(T({ tab: 'types', hist: h, form: f, year: 2000 }, `t-${h}-${f}`));
  states.push(T({ tab: 'types', hist: h, form: forms[0], year: 1800 }, `t-${h}-1800`), T({ year: 1880 }, `t-${h}-1880`));
}
states.push(T({ tab: 'types', hist: 'relict', form: 'geometric', year: 1950 }, 't-relict-1950'));
for (const k of ['compact', 'elongated', 'prorupted', 'perforated', 'fragmented']) states.push(T({ tab: 'shapes', shape: k }, 's-' + k));
states.push(T({ tab: 'forces', on: {} }, 'f-none'));
for (const k of ['rail', 'team', 'hills', 'bessan', 'jobs', 'claim']) states.push(T({ tab: 'forces', on: { [k]: true } }, 'f-' + k));
states.push(T({ tab: 'forces', on: { rail: true, team: true, hills: true, bessan: true, jobs: true, claim: true }, take: true }, 'f-all'));
for (const nm of [3, 11, 13, 23, 25, 120, 199, 201, 258]) states.push(T({ tab: 'sea', nm, narrow: false }, 'sea-' + nm));
for (const nm of [60, 150, 250, 300, 315]) states.push(T({ tab: 'sea', nm, narrow: true }, 'sea-n' + nm));
states.push(T({ tab: 'types', hist: 'subsequent', form: 'physical', year: 2000 }, 'back'));
const fitNeed = `const s = window.__blx.S(); return s.tab === 'types' ? { 'year knob': document.querySelector('.blx .tk2-handle:not([hidden]) .tk2-knob'), 'map': document.querySelector('.blx-land') } : s.tab === 'sea' ? { 'ship': document.querySelector('.blx .tk2-handle:not([hidden]) .tk2-knob'), 'strip': document.querySelector('.blx-zedge') } : { 'buttons': document.querySelector('.blx-btn:last-child') };`;
async function after(page, o) {
  const out = []; let n = 0;
  const ag = async label => { const a = await page.evaluate(() => window.__agree()); a.out.forEach(m => out.push(label + ': ' + m)); n++; };
  // a real drag of the year knob back to 1750
  await page.evaluate(() => window.__blx.set({ tab: 'types', hist: 'subsequent', form: 'physical', year: 2000 })); await page.waitForTimeout(300);
  const kb = await page.locator('.blx .tk2-handle .tk2-knob').first().boundingBox();
  const G = await page.evaluate(() => { const G = window.__blx.G(), r = document.querySelector('.blx-scene').getBoundingClientRect(); return { x: r.left + G.tl.x * r.width / G.W, x1: r.left + G.tl.x1 * r.width / G.W }; });
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  const to = G.x + (G.x1 - G.x) * 50 / 300;
  for (let i = 1; i <= 14; i++) { await page.mouse.move(kb.x + kb.width / 2 + (to - kb.x - kb.width / 2) * i / 14, kb.y + kb.height / 2); await page.waitForTimeout(16); await ag('mid drag ' + i); }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__blx.S()); if (Math.abs(s.year - 1750) > 4) out.push('a drag of the year knob ended at ' + s.year);
  await ag('after the year drag');
  for (const h of ['antecedent', 'consequent', 'superimposed', 'relict', 'subsequent']) { await page.locator('.blx-btn[data-k="hist"][data-v="' + h + '"]').click(); await o.settle(page); const st = await page.evaluate(() => window.__blx.S()); if (st.hist !== h || st.year !== 2000) out.push('a tap on ' + h + ' gave ' + st.hist + ' ' + st.year); await ag('after the tap on ' + h); }
  await page.evaluate(() => window.__blx.set({ tab: 'shapes', shape: 'compact' })); await page.waitForTimeout(300);
  for (const k of ['elongated', 'prorupted', 'perforated', 'fragmented', 'compact']) { await page.locator('.blx-btn[data-k="shape"][data-v="' + k + '"]').click(); await o.settle(page); await ag('after the tap on ' + k); }
  await page.evaluate(() => window.__blx.set({ tab: 'forces', on: {} })); await page.waitForTimeout(300);
  for (const k of ['rail', 'bessan', 'claim', 'rail']) { await page.locator('.blx-btn[data-k="feat"][data-v="' + k + '"]').first().click(); await o.settle(page); await ag('after the tap on ' + k); }
  await page.evaluate(() => window.__blx.set({ tab: 'sea', nm: 5, narrow: false })); await page.waitForTimeout(300);
  const sb = await page.locator('.blx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const S = await page.evaluate(() => { const G = window.__blx.G(), r = document.querySelector('.blx-scene').getBoundingClientRect(); return { x: r.left + G.strip.x * r.width / G.W, w: G.strip.w * r.width / G.W }; });
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await page.mouse.down();
  const sto = S.x + S.w * 210 / 260;
  for (let i = 1; i <= 12; i++) { await page.mouse.move(sb.x + sb.width / 2 + (sto - sb.x - sb.width / 2) * i / 12, sb.y + sb.height / 2); await page.waitForTimeout(16); await ag('ship drag ' + i); }
  await page.mouse.up(); await o.settle(page);
  const s2 = await page.evaluate(() => window.__blx.S()); if (Math.abs(s2.nm - 210) > 4) out.push('a drag of the ship ended at ' + s2.nm);
  await ag('after the ship drag');
  return { out, n };
}
await run({ name: 'Borders lab', page: '/human-geography/tools/borders-lab.html', api: '__blx', premium: true, cueKeys: ['aphug-bl-year', 'aphug-bl-card', 'aphug-bl-feat', 'aphug-bl-ship'], sceneSel: '.blx-scene', rootSel: '.blx', agreeSrc, states, fitNeed, after,
  perf: async page => {
    await page.evaluate(() => window.__blx.set({ tab: 'types', hist: 'subsequent', year: 2000 })); await page.waitForTimeout(300);
    const kb = await page.locator('.blx .tk2-handle .tk2-knob').first().boundingBox();
    await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
    for (let i = 1; i <= 60; i++) { await page.mouse.move(kb.x + kb.width / 2 - i * 8, kb.y + kb.height / 2); await page.waitForTimeout(16); }
    await page.mouse.up();
    await page.locator('.blx-btn[data-k="hist"][data-v="relict"]').click(); await page.waitForTimeout(3200);
  } });
