/* Tools v2 sweep for AP® Psychology Stats lab (docs/tools-v2-appsych-stats-lab-brief.md), on the lean runner
   (appsych-lean-sweep-lib.mjs, used unchanged).
     node scripts/tools-v2/appsych-stats-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state (every number on screen against the dots drawn at that moment):
     Center    the wedge sits at the mean of the drawn dots and its label says it; the median flag and label; the mode
               ring count and label; the board's sum and mean.
     Spread    the range bracket spans the lowest to the highest drawn dot and its label is their difference; the SD
               band is the mean plus and minus the SD of the drawn dots; one stick per dot.
     Skew      the 40 drawn people; the mean, median and mode labels are those of the drawn scores; the shape pill.
     Normal    the people lit are those whose score is below yours, and "n of 200" matches; the board's z and
               percent (the rule at whole SDs).
     Correlation  r on the board is Pearson's r of the drawn points.
     Significance the means of the drawn rows; the p value and verdict from the drawn difference and n. */
import { run } from './appsych-lean-sweep-lib.mjs';
import { layoutSrc } from './appsych-lean3-layout.mjs';
const agreeSrc = `window.__agree = function(){
  const A = window.__sl2, s = A.S(), G = A.G(), out = [], SL = A.SL, St = window.ApPsychStats;
  const T = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => e.textContent.trim());
  const f1 = x => window.ApPsychMath.fixed(x, 1).replace(/^-/, '−'), f2 = x => window.ApPsychMath.fixed(x, 2).replace(/^-/, '−');
  const cz = document.querySelector('.sl2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'center' || s.tab === 'spread') {
    const v = s.vals, mean = St.evaluate({ fn: 'mean', args: [v] }), med = St.evaluate({ fn: 'median', args: [v] }), sd = St.evaluate({ fn: 'sd', args: [v] });
    const dots = [...document.querySelectorAll('.sl2-dot')].map(c => +c.getAttribute('cx'));
    if (dots.length !== 9) out.push(dots.length + ' dots drawn');
    const xs = v.map(x => G.P.X(x)).sort((a, b) => a - b), dd = dots.slice().sort((a, b) => a - b);
    if (xs.some((x, i) => Math.abs(x - dd[i]) > 0.6)) out.push('dots not at their values');
    const wx = +(document.querySelector('.sl2-wedge').getAttribute('d').match(/^M([\\d.]+)/) || [])[1];
    if (Math.abs(wx - G.P.X(mean)) > 0.6) out.push('wedge at ' + wx + ' for mean ' + mean);
    if (s.tab === 'center') {
      if (!T('.sl2-mean').includes('Mean ' + f1(mean))) out.push('mean label ' + T('.sl2-mean').join('|'));
      if (!T('.sl2-med').includes('Median ' + f1(med))) out.push('median label');
      const mi = SL.modeInfo(v), mt = mi.modes.length ? (mi.modes.length === 1 ? 'Mode ' + mi.modes[0] : 'Modes ' + mi.modes.join(' and ')) : 'No mode';
      if (!T('.sl2-mode').includes(mt)) out.push('mode label ' + T('.sl2-mode').join('|') + ' for ' + mt);
      if (document.querySelectorAll('.sl2-modering').length !== mi.modes.length) out.push('mode rings');
      if (!cz.includes('Mean ' + f1(mean))) out.push('cause ' + cz);
    } else {
      const lo = Math.min(...v), hi = Math.max(...v);
      if (!T('.sl2-rangetx').includes('Range ' + (hi - lo))) out.push('range label');
      const band = document.querySelector('.sl2-sdband'), bx = +band.getAttribute('x'), bw = +band.getAttribute('width');
      if (Math.abs(bx - G.P.X(mean - sd)) > 0.6 || Math.abs(bx + bw - G.P.X(mean + sd)) > 0.6) out.push('SD band not mean ± SD');
      if (document.querySelectorAll('.sl2-dev').length !== 9) out.push('sticks');
      if (!cz.includes('SD ' + f1(sd))) out.push('cause ' + cz);
    }
  } else if (s.tab === 'skew') {
    const v = A.skewVals(s.sk).map(x => Math.round(x / 5) * 5), mean = St.evaluate({ fn: 'mean', args: [v] }), med = St.evaluate({ fn: 'median', args: [v] });
    if (document.querySelectorAll('.sl2-tok').length !== 40) out.push('people drawn');
    if (!T('.sl2-mean').includes('Mean ' + f1(mean))) out.push('mean label ' + T('.sl2-mean').join('|') + ' for ' + f1(mean));
    if (!T('.sl2-med').includes('Median ' + f1(med))) out.push('median label');
    const g = mean - med, sh = g > 1.2 ? 'Positive skew' : g < -1.2 ? 'Negative skew' : 'Roughly symmetric';
    if (!T('.sl2-pill text').includes(sh)) out.push('shape pill for ' + sh);
  } else if (s.tab === 'normal') {
    const n = A.normAt(s.x), lit = document.querySelectorAll('.sl2-tok.is-on').length;
    if (lit !== n.below) out.push(lit + ' lit for ' + n.below);
    if (!T('.sl2-lit').includes(n.below + ' of 200 score lower')) out.push('lit label');
    if (Math.abs(lit / 2 - n.pct) > 0.5 + 0.26) out.push('count ' + lit + ' of 200 far from ' + n.pct + '%');
    const zt = (n.z > 0 ? '+' : '') + f2(n.z); if (!T('.sl2-v').some(t => t.endsWith('= ' + zt))) out.push('z on the board for ' + zt);
  } else if (s.tab === 'corr') {
    const ys = [...document.querySelectorAll('.sl2-pt')].length; if (ys !== 20) out.push(ys + ' points');
    const r = A.rNow(); if (Math.abs(r - s.r / 10) > 0.005) out.push('drawn r ' + r + ' for ' + s.r / 10);
    if (!T('.sl2-big').includes('r = ' + f2(s.r / 10))) out.push('board r ' + T('.sl2-big').join('|'));
  } else if (s.tab === 'sig') {
    const st = A.sigNow(s.diff / 2), p = st.p < 0.001 ? 'p < .001' : 'p = ' + window.ApPsychMath.fixed(st.p, st.p < 0.01 ? 3 : 2).replace(/^0/, '');
    if (!T('.sl2-big').includes(p)) out.push('p ' + T('.sl2-big').join('|') + ' for ' + p);
    if (!T('.sl2-pill text').includes(st.p < 0.05 ? 'Statistically significant' : 'Not statistically significant')) out.push('verdict');
    if (document.querySelectorAll('.sl2-gd').length !== 2 * A.NS[s.n]) out.push('dots ' + document.querySelectorAll('.sl2-gd').length);
    if (!T('.sl2-gmtx').includes('Mean 50.0')) out.push('silence mean');
  }
  ${layoutSrc('.sl2', '.sl2-scene')}.forEach(m => out.push(m));
  return { out, n: 7 };
};`;
const S = (o, label, extra) => Object.assign({ label, go: `window.__sl2.set(${JSON.stringify(Object.assign({ now: true }, o))});` }, extra || {});
const states = [
  S({ tab: 'center', set: 0 }, 'c-texts'), S({ vals: [3, 4, 4, 5, 6, 6, 6, 8, 30] }, 'c-outlier'), S({ vals: [3, 4, 5, 6, 7, 8, 9, 10, 11] }, 'c-nomode'), S({ vals: [4, 4, 4, 6, 7, 9, 9, 9, 12] }, 'c-twomodes'), S({ set: 1 }, 'c-sleep'), S({ set: 2 }, 'c-recall'),
  S({ tab: 'spread', set: 0 }, 's-texts'), S({ vals: [6, 6, 6, 6, 6, 6, 6, 6, 6] }, 's-same'), S({ vals: [0, 2, 5, 6, 6, 7, 10, 20, 30] }, 's-wide'), S({ set: 1 }, 's-sleep'),
  S({ tab: 'skew', sk: 4 }, 'k-sym'), S({ sk: 8 }, 'k-right'), S({ sk: 0 }, 'k-left'), S({ sk: 6 }, 'k-right-some'), S({ sk: 2 }, 'k-left-some'),
  S({ tab: 'normal', sc: 0, x: 115 }, 'n-115'), S({ x: 100 }, 'n-100'), S({ x: 70 }, 'n-70'), S({ x: 145 }, 'n-145'), S({ x: 108 }, 'n-108'), S({ x: 55 }, 'n-55'), S({ sc: 1, x: 600 }, 'n-entrance'), S({ sc: 2, x: 34 }, 'n-memory'), S({ sc: 0, x: 115 }, 'n-back'),
  S({ tab: 'corr', pair: 1, r: -6 }, 'r-neg6'), S({ r: 9 }, 'r-9'), S({ r: 0 }, 'r-0'), S({ r: -10 }, 'r-neg10'), S({ r: 3, third: true }, 'r-third'), S({ pair: 0, third: false }, 'r-study'), S({ pair: 2 }, 'r-shoe'),
  S({ tab: 'sig', n: 1, diff: 8 }, 'g-8-20'), S({ diff: 0 }, 'g-0'), S({ diff: 24 }, 'g-24'), S({ n: 3, diff: 8 }, 'g-8-80'), S({ n: 0, diff: 12 }, 'g-12-10'),
  S({ tab: 'center', set: 0 }, 'back-center')
];
const fitNeed = `return { 'board': document.querySelector('.sl2-board'), 'knob': [...document.querySelectorAll('.sl2 .tk2-handle')].filter(e => !e.hidden && e.getClientRects().length).map(e => e.querySelector('.tk2-knob') || e)[0] };`;
async function after(page, o) {
  const out = []; let n = 0;
  // drag the highest dot far to the right: the mean follows, the median barely moves
  await page.evaluate(() => window.__sl2.set({ tab: 'center', set: 0, now: true })); await page.waitForTimeout(300);
  const g = await page.evaluate(() => { const G = window.__sl2.G(), s = window.__sl2.S(), r = document.querySelector('.sl2-scene').getBoundingClientRect(), k = r.width / G.W, i = s.vals.indexOf(Math.max(...s.vals)); const h = [...document.querySelectorAll('.sl2 .tk2-handle')].filter(e => !e.hidden && e.getClientRects().length)[i].querySelector('.tk2-knob').getBoundingClientRect(); return { x0: h.left + h.width / 2, y: h.top + h.height / 2, x1: r.left + G.P.X(25) * k }; });
  await page.mouse.move(g.x0, g.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(g.x0 + (g.x1 - g.x0) * i / 12, g.y); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__sl2.S()); if (Math.max(...s.vals) < 23) out.push('a drag of a dot did not move it out (' + s.vals.join(',') + ')');
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the dot drag: ' + m));
  // the score on the normal curve, a real drag
  await page.evaluate(() => window.__sl2.set({ tab: 'normal', sc: 0, x: 100, now: true })); await page.waitForTimeout(300);
  const kb = await page.locator('.sl2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(), to = await page.evaluate(() => { const G = window.__sl2.G(), r = document.querySelector('.sl2-scene').getBoundingClientRect(); return r.left + G.P.X(130) * r.width / G.W; });
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(kb.x + kb.width / 2 + (to - kb.x - kb.width / 2) * i / 10, kb.y + kb.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__sl2.S()); if (Math.abs(s.x - 130) > 2) out.push('a drag of the score gave ' + s.x);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the score drag: ' + m));
  // leaving mid animation stops cleanly
  await page.evaluate(() => window.__sl2.set({ tab: 'corr', r: -10 })); await page.evaluate(() => window.__sl2.set({ r: 10 })); await page.evaluate(() => window.__sl2.set({ tab: 'sig' })); await page.waitForTimeout(150); n++;
  if (await page.evaluate(() => window.__sl2.busy())) { await page.waitForTimeout(1500); if (await page.evaluate(() => window.__sl2.busy())) out.push('an animation kept running after leaving the tab'); }
  return { out, n };
}
const KEYS = ['center', 'spread', 'skew', 'normal', 'corr', 'sig'].map(t => 'appsych-sl-' + t).concat(['sk', 'x', 'r', 'd'].map(k => 'appsych-sl-' + k));
await run({ name: 'Stats lab', page: '/psychology/tools/stats-lab.html', api: '__sl2', premium: true, cueKeys: KEYS,
  sceneSel: '.sl2-scene', rootSel: '.sl2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__sl2.set({ tab: 'corr' })); for (let r = -10; r <= 10; r++) { await page.evaluate(r => window.__sl2.set({ r }), r); await page.waitForTimeout(40); } } });
