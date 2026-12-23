/* Tools v2 sweep for AP® Human Geography Diffusion lab (docs/tools-v2-aphug-diffusion-lab-brief.md), on the lean
   runner (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-diffusion-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Diffusion: exactly the places the model has reached by the drawn time are lit (a
   changed diamond for stimulus), the cause line gives that count and the step, the chosen carrier is the one marked;
   Migration: the walked road ends at the family, the push, pull and obstacle tags are on the map (the opportunity,
   step and chain tags only when switched on), the cause line names what the family is at. After the states: a tap
   on each carrier, Play to the end, a real drag of the family along the road and a tap on the town. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__dlx, s = X.S(), G = X.G(), D = window.ApHugMath.diffusionLab, out = [];
  const cz = document.querySelector('.dlx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'spread') {
    const sp = X.spread(); let n = 0;
    D.PLACES.forEach(p => { const st = sp.steps[p.id], a = st ? X.lit(st, s.t) : 0, e = document.querySelector('.dlx-pl[data-s]') && [...document.querySelectorAll('.dlx-pl')].find(x => x.querySelector('.dlx-on').getAttribute('cx') === String(Math.round(G.P(p.x, p.y)[0] * 10) / 10) && x.querySelector('.dlx-on').getAttribute('cy') === String(Math.round(G.P(p.x, p.y)[1] * 10) / 10));
      if (!e) { out.push('no drawing for ' + p.id); return; }
      if (e.classList.contains('is-lit') !== (a >= 0.5)) out.push(p.id + ' lit ' + e.classList.contains('is-lit') + ' at ' + a.toFixed(2));
      if (a >= 0.5) n++;
      const chg = +e.querySelector('.dlx-chg').style.opacity, on = +e.querySelector('.dlx-on').style.opacity;
      if (sp.changed[p.id] ? on > 0.01 : chg > 0.01) out.push(p.id + ' drawn as the wrong version'); });
    if (!s.take && !cz.includes(n + ' of 36 places')) out.push('cause count ' + cz + ' for ' + n);
    if (!s.take && !cz.includes('Step ' + Math.floor(s.t + 1e-6))) out.push('cause step ' + cz);
    const sel = [...document.querySelectorAll('.dlx-card.is-sel')].map(c => c.dataset.k); if (sel.length !== 1 || sel[0] !== s.kind) out.push('marked carrier ' + sel);
    const pr = [...document.querySelectorAll('.dlx-car[aria-pressed="true"]')].map(c => c.dataset.k); if (pr.length !== 1 || pr[0] !== s.kind) out.push('pressed carrier ' + pr);
    if (![...document.querySelectorAll('.dlx-pill text')].some(t => t.textContent === 'Hearth')) out.push('no hearth label');
  } else {
    const u = X.shownU(), tags = [...document.querySelectorAll('.dlx-pill text')].map(t => t.textContent);
    ['Push: drought', 'Pull: jobs, a university', 'Obstacle: mountain pass'].forEach(t => { if (!tags.includes(t)) out.push('no tag ' + t); });
    if (s.opp !== tags.includes('Opportunity: new jobs')) out.push('opportunity tag ' + tags.includes('Opportunity: new jobs') + ' with opp ' + s.opp);
    if (s.chain !== tags.includes('Relatives already here')) out.push('chain tag');
    const d = document.querySelector('.dlx-routed').getAttribute('d') || '', pts = d.slice(1).split(' L').map(q => q.split(' ').map(Number));
    if (u > 0.02) { const last = pts[pts.length - 1], want = G.P(...X.ptAt(Math.floor(u * 100 + 1e-6) / 100)); if (Math.hypot(last[0] - want[0], last[1] - want[1]) > 1) out.push('walked road ends off the family'); }
    const town = X.uAt(X.TOWN_AT), pass = X.uAt(X.PASS_AT);
    if (!s.take) {
      if (u <= 0.02 && !cz.includes('Push')) out.push('home without push: ' + cz);
      else if (s.opp && u >= town - 0.003 && !cz.includes('intervening opportunity')) out.push('stopped without opportunity: ' + cz);
      else if (Math.abs(u - pass) < 0.05 && !(s.opp && u >= town) && !cz.includes('Intervening obstacle')) out.push('on the pass: ' + cz);
      else if (u >= 0.995 && !cz.includes('Pull')) out.push('arrived without pull: ' + cz);
    }
    if (s.opp && u > town + 0.001) out.push('the family went past the town with the opportunity on');
  }
  return { out, n: 20 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__dlx.set(${JSON.stringify(o)});` }, extra || {});
const states = [];
for (const k of ['contagious', 'hierarchical', 'relocation', 'stimulus']) for (const t of [1, 1.5, 2, 2.6, 3.3, 4]) states.push(T({ tab: 'spread', kind: k, t }, 's-' + k.slice(0, 4) + '-' + t));
states.push(T({ tab: 'spread', kind: 'hierarchical', t: 4, take: true }, 's-take'));
for (const [o, l] of [[{ u: 0 }, 'home'], [{ u: 0.12 }, 'road'], [{ u: 0.2 }, 'near-town'], [{ u: 0.4 }, 'pass'], [{ u: 0.75 }, 'coast'], [{ u: 1, take: true }, 'arrive']]) states.push(T(Object.assign({ tab: 'move', opp: false, step: false, chain: false }, o), 'm-' + l));
states.push(T({ tab: 'move', u: 0.3, opp: true }, 'm-opp'), T({ u: 0.3, opp: false, step: true }, 'm-step-town'), T({ u: 1, step: true, chain: true }, 'm-step-chain'), T({ u: 0.4, opp: false, step: false, chain: true }, 'm-chain-pass'));
states.push(T({ tab: 'spread', kind: 'contagious', t: 1 }, 'back-spread'));
const fitNeed = `const s = window.__dlx.S(); return s.tab === 'spread' ? { 'carriers': document.querySelector('.dlx-car:last-child'), 'map': document.querySelector('.dlx-pl') } : { 'family knob': document.querySelector('.dlx .tk2-handle .tk2-knob'), 'city': document.querySelector('.dlx-cityc') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__dlx.set({ tab: 'spread', kind: 'contagious', t: 1 })); await page.waitForTimeout(300);
  for (const k of ['relocation', 'hierarchical', 'stimulus', 'contagious']) { await page.locator('.dlx-car[data-k="' + k + '"]').click(); await page.waitForTimeout(120); n++; const s = await page.evaluate(() => window.__dlx.S()); if (s.kind !== k) out.push('a tap on ' + k + ' chose ' + s.kind); }
  // Play to the end; then the takeaway shows
  await page.locator('.dlx .tk2-play').first().click(); await page.waitForTimeout(200);
  await o.settle(page); n++;
  let s = await page.evaluate(() => window.__dlx.S()); if (s.t < 3.99 || !s.take) out.push('Play ended at ' + s.t + ' take ' + s.take);
  // a real drag of the family along the road
  await page.evaluate(() => window.__dlx.set({ tab: 'move', u: 0, opp: false, step: false, chain: false })); await page.waitForTimeout(300);
  const path = await page.evaluate(() => { const X = window.__dlx, G = X.G(), r = document.querySelector('.dlx-scene').getBoundingClientRect(), sc = r.width / G.W, out = []; for (let u = 0; u <= 0.8001; u += 0.02) { const p = G.P(...X.ptAt(u)); out.push([r.left + p[0] * sc, r.top + p[1] * sc]); } return out; });
  await page.mouse.move(path[0][0], path[0][1]); await page.mouse.down();
  for (const p of path) { await page.mouse.move(p[0], p[1]); await page.waitForTimeout(14); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__dlx.S()); if (Math.abs(s.u - 0.8) > 0.05) out.push('a drag along the road ended at ' + s.u);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the family drag: ' + m));
  await page.locator('.dlx .tk2-tap:not([hidden])').first().click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__dlx.S()); const town = await page.evaluate(() => window.__dlx.uAt(window.__dlx.TOWN_AT)); if (!s.opp || s.u > town + 0.001) out.push('a tap on the town: opp ' + s.opp + ', family at ' + s.u);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the town tap: ' + m));
  return { out, n };
}
await run({ name: 'Diffusion lab', page: '/human-geography/tools/diffusion-lab.html', api: '__dlx', premium: true, cueKeys: ['aphug-dl-carrier', 'aphug-dl-family'], sceneSel: '.dlx-scene', rootSel: '.dlx', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let t = 1; t <= 4; t += 0.04) { await page.evaluate(t => window.__dlx.set({ t }), t); await page.waitForTimeout(16); } await page.evaluate(() => window.__dlx.set({ tab: 'move', u: 0 })); for (let u = 0; u <= 1; u += 0.01) { await page.evaluate(u => window.__dlx.walk(u), u); await page.waitForTimeout(16); } } });
