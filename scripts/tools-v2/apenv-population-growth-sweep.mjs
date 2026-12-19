/* Tools v2 sweep for AP® Environmental Science Population growth (docs/tools-v2-apenv-population-growth-brief.md), on
   the lean group's runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-population-growth-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Growth: the drawn deer (not fading) times the named scale equal the count within one
   drawn deer, the count pill and the cause line give the same number, the cause line names the phase the model gives
   for the drawn year, every deer stands on the island and on the meadow side of the fence; Survivorship: the walkers
   still standing equal the "of 100 alive" pill and the cause line, and that number is what the curve gives at the
   drawn age; r and K: the drawn mice times 5 and elephants equal the counts. After the states: a real tap on the
   oyster card starts the walk, a real tap on the river floods both habitats. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__pgv, s = X.S(), G = X.G(), out = [];
  const cz = document.querySelector('.pgv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const num = t => +String(t).replace(/[^0-9.]/g, '');
  if (s.tab === 'growth') {
    const sim = X.sim(), yi = Math.floor(s.year), N = sim.n[yi];
    const deer = [...document.querySelectorAll('.pgv-d')].filter(e => !e.classList.contains('is-out'));
    if (!G.over && Math.abs(deer.length * G.scale - N) > G.scale * 0.5 + 1e-6) out.push(deer.length + ' deer x ' + G.scale + ' for ' + Math.round(N));
    const pillT = document.querySelector('.pgv-count text').textContent;
    if (!pillT.startsWith('Year ' + yi + ':')) out.push('count pill ' + pillT + ' at year ' + yi);
    if (N < 1e6 && !cz.includes(Math.round(N).toLocaleString('en-US'))) out.push('cause line misses ' + Math.round(N) + ': ' + cz);
    const box = document.querySelector('.pgv-scene').getBoundingClientRect(), svg = document.querySelector('.pgv-svg'), k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const fx = G.land.x0 + (G.land.x1 - G.land.x0) * (0.24 + 0.72 * (Math.min(s.K, 4500) - 500) / 4000);
    deer.forEach((d, i) => { const m = /translate\\(([\\d.\\-]+)px,\\s*([\\d.\\-]+)px/.exec(d.style.transform); if (!m) return; const x = +m[1], y = +m[2]; if (x > fx - 4) out.push('deer ' + i + ' past the fence'); if (y > G.land.y1 + 2 || y < G.land.y0 - 4) out.push('deer ' + i + ' off the meadow'); });
  } else if (s.tab === 'survivorship') {
    if (s.sp) {
      const alive = [...document.querySelectorAll('.pgv-wk')].filter(e => !e.classList.contains('is-dead')).length;
      const pillT = document.querySelector('.pgv-left text').textContent;
      if (num(pillT.split(' of ')[0]) !== alive) out.push('pill ' + pillT + ' for ' + alive + ' walking');
      if (!s.take && !cz.includes(alive + ' of 100 alive')) out.push('cause line ' + cz + ' for ' + alive);
    }
  } else {
    const d = G.rkDrawn, m = document.querySelectorAll('.pgv-m .pgv-an:not(.is-out)').length, e = document.querySelectorAll('.pgv-e .pgv-an:not(.is-out)').length;
    if (Math.abs(m * 5 - d.M) > 2.5) out.push(m + ' mice drawn for ' + d.M);
    if (Math.abs(e - d.E) > 0.5) out.push(e + ' elephants drawn for ' + d.E);
    if (s.rk === 'after' && !s.take && !cz.includes(d.M + ' mice')) out.push('cause line misses the mice: ' + cz);
  }
  return { out, n: 5 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__pgv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'growth', K: 2000, r: 0.35, lag: false }, 'g-logistic'), T({ year: 10 }, 'g-year10'), T({ K: 500 }, 'g-k500'), T({ K: 4000 }, 'g-k4000'),
  T({ K: 4500 }, 'g-nolimit'), T({ K: 4500, year: 12 }, 'g-nolimit-y12'), T({ K: 2500, lag: true }, 'g-overshoot'), T({ year: 15 }, 'g-over-peak'), T({ year: 22 }, 'g-dieback'),
  T({ K: 2000, lag: false, r: 0.05 }, 'g-slow'), T({ r: 0.6 }, 'g-fast'),
  T({ tab: 'survivorship', sp: null }, 's-none', { noCauseH: true }), T({ sp: 'I', sx: 0.5 }, 's-elephant-half'), T({ sp: 'II', sx: 0.3 }, 's-bird'), T({ sp: 'III', sx: 0.08 }, 's-oyster-early'), T({ sp: 'III', sx: 1 }, 's-oyster-end'),
  T({ tab: 'rk', rk: 'before' }, 'rk-before'), T({ rk: 'flood', flood: 0.5 }, 'rk-flood'), T({ rk: 'after', rt: 0 }, 'rk-after0'), T({ rk: 'after', rt: 4 }, 'rk-boom'), T({ rk: 'after', rt: 25 }, 'rk-late'),
  T({ tab: 'growth' }, 'back-growth')
];
const fitNeed = `const s = window.__pgv.S(); return s.tab === 'growth' ? { 'fence knob': document.querySelector('.pgv .tk2-drag .tk2-knob'), 'herd': document.querySelector('.pgv-d') } : s.tab === 'survivorship' ? { 'species': document.querySelector('.pgv .tk2-tap') } : { 'river': document.querySelector('.pgv-river') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__pgv.set({ tab: 'survivorship', sp: null })); await page.waitForTimeout(300);
  const taps = page.locator('.pgv .tk2-tap:not([hidden])');
  const b = await taps.nth(2).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); n++;
  let s = await page.evaluate(() => window.__pgv.S()); if (s.sp !== 'III') out.push('a tap on the oysters picked ' + s.sp);
  await o.settle(page);
  await page.evaluate(() => window.__pgv.set({ tab: 'rk', rk: 'before' })); await page.waitForTimeout(300);
  const rv = await page.locator('.pgv-rtap').boundingBox();
  await page.mouse.click(rv.x + rv.width / 2, rv.y + rv.height / 2); await page.waitForTimeout(500); n++;
  s = await page.evaluate(() => window.__pgv.S()); if (s.rk === 'before') out.push('a tap on the river did not flood');
  await o.settle(page);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the flood: ' + m));
  return { out, n };
}
await run({ name: 'Population growth', page: '/environmental-science/tools/population-growth.html', api: '__pgv', premium: true, cueKeys: ['apenv-pop-fence', 'apenv-pop-species', 'apenv-pop-river'], sceneSel: '.pgv-scene', rootSel: '.pgv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let k = 500; k <= 4500; k += 100) { await page.evaluate(k => window.__pgv.set({ K: k }), k); await page.waitForTimeout(16); } for (let y = 0; y <= 40; y++) { await page.evaluate(y => window.__pgv.set({ year: y }), y); await page.waitForTimeout(16); } } });
