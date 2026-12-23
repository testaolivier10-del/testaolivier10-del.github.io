/* Tools v2 sweep for AP® Human Geography Population lab (docs/tools-v2-aphug-population-lab-brief.md), on the lean
   runner (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-population-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Transition: the pills and the cause line give the rates of the drawn position (and
   the RNI from them), every row of figures is as wide as the model's share for that row (0.5% a figure), the three
   brackets give the drawn shares, the town has exactly the buildings those shares call for; Generations: the rows
   are the base pyramid with the marked generation at the drawn year, its age label and the cause line give the same
   ages, the town follows. After the states: a real drag of the country along the road, a tap on a pyramid row, a
   tap on Notch and a real drag of the years. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__plx, s = X.S(), G = X.G(), A = window.ApHugMath.populationLab, out = [], sh = X.shown();
  const cz = document.querySelector('.plx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const rows = [...document.querySelectorAll('.plx-row')], p = G.pyr, k = p.iw / X.UNIT;
  let M, F, on = null;
  if (s.tab === 'trans') { const te = X.tfrE0(sh.s), pyr = A.pyramid(te.tfr, te.e0); M = pyr.male; F = pyr.female;
    const r = X.rates(sh.s), pills = [...document.querySelectorAll('.plx-pill text')].map(t => t.textContent);
    if (!pills.includes('Births ' + r.b + ' per 1,000') || !pills.includes('Deaths ' + r.d + ' per 1,000')) out.push('pills ' + pills.join('/') + ' for ' + r.b + '/' + r.d);
    const band = A.roadAt(sh.s).stage;
    if (band !== window.ApHugCalc.transitionStage({ cbr: r.b, cdr: r.d }).stage) out.push('stage ' + band + ' for the printed rates ' + r.b + '/' + r.d);
    if ((band === 5) !== (r.b < r.d)) out.push('stage ' + band + ' with RNI ' + (r.b - r.d) / 10);
    if (!s.take && !(cz.includes('Stage ' + band + ':') && cz.includes('RNI ' + A.nf((r.b - r.d) / 10, 1) + '%'))) out.push('cause line ' + cz);
    const now = document.querySelector('.plx-now'); if (Math.abs(+now.getAttribute('x1') - (G.ch.x0 + (G.ch.x1 - G.ch.x0) * (sh.s - 0.5) / 5)) > 0.2) out.push('the now line is off the knob');
  } else { const g = X.genRows(s.g0, sh.years, s.kind); M = g.male; F = g.female; on = g.on;
    const lo = Math.max(0, Math.round(s.g0 * 5 + sh.years)); if (g.p < 17) { const lab = document.querySelector('.plx-age'); if (!lab || lab.textContent !== lo + ' to ' + (lo + 9)) out.push('age label ' + (lab && lab.textContent)); if (!s.take && !cz.includes('is ' + lo + ' to ' + (lo + 9))) out.push('cause line ' + cz); if (!s.take && !cz.includes(A.genNeed(lo, s.kind).text)) out.push('need ' + cz); }
  }
  for (let i = 0; i < 17; i++) { const wm = +rows[2 * i].getAttribute('width'), wf = +rows[2 * i + 1].getAttribute('width'); if (Math.abs(wm - M[i] * k) > 0.15 || Math.abs(wf - F[i] * k) > 0.15) out.push('row ' + i + ' drawn ' + wm + '/' + wf + ' for ' + (M[i] * k).toFixed(1) + '/' + (F[i] * k).toFixed(1)); }
  const br = X.broadOf(M, F), P = A.pct100([br.young, br.work, br.old]), shs = { young: P[0], work: P[1], old: P[2] };
  if (P[0] + P[1] + P[2] !== 100) out.push('brackets add to ' + (P[0] + P[1] + P[2]));
  const bt = [...document.querySelectorAll('.plx-brk')].length; if (bt !== 3) out.push(bt + ' brackets');
  const labs = [...document.querySelectorAll('.plx-bl, .plx-bv')].map(t => t.textContent).join(' ');
  ['young', 'work', 'old'].forEach(kk => { if (!labs.includes(Math.round(shs[kk]) + '%')) out.push('bracket ' + kk + ' lacks ' + Math.round(shs[kk]) + '% in ' + labs); });
  const c = X.counts(shs); ['young', 'work', 'old'].forEach(kk => { const n = document.querySelectorAll('.plx-b.is-' + kk + '.is-on').length; if (n !== c[kk]) out.push(kk + ' buildings ' + n + ' for ' + c[kk]); });
  return { out, n: 40 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__plx.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'trans', s: 1 }, 't-1'), T({ s: 1.6 }, 't-16'), T({ s: 2 }, 't-2'), T({ s: 2.5 }, 't-25'), T({ s: 3 }, 't-3'), T({ s: 3.5 }, 't-35'), T({ s: 4 }, 't-4'), T({ s: 4.45 }, 't-445'), T({ s: 4.5 }, 't-45'), T({ s: 4.6 }, 't-46'), T({ s: 5.4, take: true }, 't-take'), T({ s: 0.6 }, 't-06'),
  T({ tab: 'gen', years: 0, g0: 0, kind: 'boom' }, 'g-0'), T({ years: 10 }, 'g-10'), T({ years: 25 }, 'g-25'), T({ years: 45 }, 'g-45'), T({ years: 58 }, 'g-58'), T({ years: 60 }, 'g-60'), T({ years: 60, take: true }, 'g-60-take'),
  T({ years: 0, g0: 5, kind: 'notch' }, 'g-notch-0'), T({ years: 30 }, 'g-notch-30'), T({ years: 60, g0: 12 }, 'g-gone'),
  T({ tab: 'trans', s: 2 }, 'back-trans')
];
const fitNeed = `const s = window.__plx.S(); return s.tab === 'trans' ? { 'country knob': document.querySelector('.plx .tk2-handle .tk2-knob'), 'pyramid': document.querySelector('.plx-row'), 'chart': document.querySelector('.plx-now') } : { 'years knob': document.querySelector('.plx .tk2-drag:not([hidden]) .tk2-knob'), 'pyramid': document.querySelector('.plx-row') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__plx.set({ tab: 'trans', s: 1 })); await page.waitForTimeout(300);
  const k = await page.locator('.plx .tk2-handle .tk2-knob').boundingBox();
  const end = await page.evaluate(() => { const G = window.__plx.G(), r = document.querySelector('.plx-scene').getBoundingClientRect(), sc = r.width / G.W; return [r.left + (G.ch.x0 + (G.ch.x1 - G.ch.x0) * 4.5 / 5) * sc, r.top + G.knobY * sc]; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 24; i++) { await page.mouse.move(k.x + k.width / 2 + (end[0] - k.x - k.width / 2) * i / 24, end[1]); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__plx.S()); if (Math.abs(s.s - 5) > 0.15) out.push('a drag along the road ended at ' + s.s);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the road drag: ' + m));
  await page.evaluate(() => window.__plx.set({ tab: 'gen', years: 0, g0: 0, kind: 'boom' })); await page.waitForTimeout(300);
  // a tap on the row for ages 30 to 34 marks the generation there
  const rp = await page.evaluate(() => { const G = window.__plx.G(), r = document.querySelector('.plx-scene').getBoundingClientRect(), sc = r.width / G.W, p = G.pyr; return [r.left + (p.cx - 30) * sc, r.top + (p.bot - 6.5 * p.rowH) * sc]; });
  await page.mouse.click(rp[0], rp[1]); await o.settle(page); n++;
  s = await page.evaluate(() => window.__plx.S()); if (Math.round(s.g0) !== 6) out.push('a tap on row 6 marked row ' + s.g0);
  await page.locator('.plx-kind button[data-k="notch"]').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__plx.S()); if (s.kind !== 'notch') out.push('a tap on Notch left ' + s.kind);
  const y = await page.locator('.plx .tk2-drag:not([hidden]) .tk2-knob').boundingBox();
  await page.mouse.move(y.x + y.width / 2, y.y + y.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(y.x + y.width / 2 + i * 10, y.y + y.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__plx.S()); if (!(s.years > 0)) out.push('a drag of the years left ' + s.years);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the years drag: ' + m));
  // frames while the country glides after a key jump: every frame agrees
  await page.evaluate(() => window.__plx.set({ tab: 'trans', s: 1 })); await page.waitForTimeout(200);
  const fr = await page.evaluate(() => new Promise(res => { const bad = []; let f = 0; window.__plx.drag(4.2); const tick = () => { try { f++; const a = window.__agree(); a.out.forEach(m => bad.push(m)); if (window.__plx.busy() && f < 200) requestAnimationFrame(tick); else res({ bad: [...new Set(bad)].slice(0, 5), f }); } catch (e) { res({ bad: ['frame error ' + e.message], f }); } }; requestAnimationFrame(tick); }));
  n += fr.f; fr.bad.forEach(m => out.push('glide frames: ' + m));
  return { out, n };
}
await run({ name: 'Population lab', page: '/human-geography/tools/population-lab.html', api: '__plx', premium: true, cueKeys: ['aphug-pl-road', 'aphug-pl-years'], sceneSel: '.plx-scene', rootSel: '.plx', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let v = 0.6; v <= 5.4; v += 0.06) { await page.evaluate(v => window.__plx.drag(v), v); await page.waitForTimeout(16); } await page.evaluate(() => window.__plx.set({ tab: 'gen' })); for (let y = 0; y <= 60; y += 1) { await page.evaluate(y => window.__plx.age(y), y); await page.waitForTimeout(16); } } });
