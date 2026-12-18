#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, Regression lab (docs/tools-v2-stat-regression-lab-brief.md). The checks are in
   scripts/tools-v2/stat-lean-sweep-lib.mjs. States: the first visit with its cue; a point dragged far right (influence),
   high and low; a point added and one removed; Undo; each data set; Beat the line with the handles at their ends and
   on the best line; Start over; Test yourself and back. AGREE: the least squares line of the points AS DRAWN (their
   drawn positions and sizes) must be the rod, the equation, r, the residual plot and the cause line; in Beat the line
   the squares' drawn sides give your total, and the piles and the cause line must say it.
   Usage: node scripts/tools-v2/stat-regression-lab-sweep.mjs [--width <px>] [--frames] [--shots <dir>] */
import { fileURLToPath } from 'node:url';
import { run } from './stat-lean-sweep-lib.mjs';

const H = 'ApStatRegressionLab';
const AGREE = () => {
  const X = window.ApStatRegressionLab, G = X.G(), P = X.P(), S = X.S, out = [], R = window.ApStatMath.regressionLab, fx = window.ApStatMath.fixed;
  if (!G || !P) return ['no picture'];
  const sc = document.querySelector('.rl2-scene'); if (!sc.getBoundingClientRect().width) return [];
  const pts = [];
  for (const g of document.querySelectorAll('.rl2-pts .rl2-pt')) {
    if (g.style.display === 'none') continue;
    const m = /translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(g.getAttribute('transform')); if (!m) continue;
    pts.push({ x: G.ix(+m[1]), y: G.iy(+m[2]), w: +m[3] / (G.phone ? 0.9 : 1) });
  }
  let W = 0, sx = 0, sy = 0; pts.forEach(p => { W += p.w; sx += p.w * p.x; sy += p.w * p.y; });
  const mx = sx / W, my = sy / W; let sxx = 0, sxy = 0, syy = 0; pts.forEach(p => { sxx += p.w * (p.x - mx) ** 2; sxy += p.w * (p.x - mx) * (p.y - my); syy += p.w * (p.y - my) ** 2; });
  const b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy); let sse = 0; pts.forEach(p => { sse += p.w * (p.y - a - b * p.x) ** 2; });
  const dp = (v) => R.dpFor(v), mn = (t) => t.replace(/^-/, '−');
  const near = (t, f, v, rel) => [v * (1 - rel), v, v * (1 + rel), v - rel, v + rel].some(q => t === f(q));
  const xl = S.ds.x.lo, xh = S.ds.x.hi;
  if (G.tab === 'p') {
    const y1 = G.sy(a + b * xl), y2 = G.sy(a + b * xh);
    if (Math.abs(+P.rod.getAttribute('y1') - y1) > 0.05 || Math.abs(+P.rod.getAttribute('y2') - y2) > 0.05) out.push(`rod ${P.rod.getAttribute('y1')},${P.rod.getAttribute('y2')} vs the drawn points' line ${y1.toFixed(2)},${y2.toFixed(2)}`);
    const eq = P.eqT.textContent, want = (q) => 'ŷ = ' + mn(fx(a, dp(a))) + (b < 0 ? ' − ' : ' + ') + fx(Math.abs(b), dp(b)) + 'x';
    // positions are written to 0.001 px, so a and b read back from them carry a tiny error: accept either rounding
    const eqs = new Set(); for (const ea of [-1e-3, 0, 1e-3]) for (const eb of [-1e-4, 0, 1e-4]) { const A = a + ea, B = b + eb * Math.max(1, Math.abs(b)); eqs.add('ŷ = ' + mn(fx(A, dp(A))) + (B < 0 ? ' − ' : ' + ') + fx(Math.abs(B), dp(B)) + 'x'); }
    if (!eqs.has(eq)) out.push(`equation "${eq}" vs ${want()}`);
    if (!near(P.rT.textContent, q => 'r = ' + mn(fx(q, 2)), r, 1e-4)) out.push(`"${P.rT.textContent}" vs r ${r.toFixed(4)}`);
    // the residual plot: each dot at its point's residual (inside the plot's scale)
    const dots = [...P.dots2.querySelectorAll('circle')];
    dots.forEach((c, i) => { const p = pts[i]; if (!p) return; const e = p.y - a - b * p.x; if (Math.abs(e) < X.Dr.eMax * 0.999) { const cy = G.ry(e); if (Math.abs(+c.getAttribute('cy') - cy) > 0.05) out.push(`residual dot ${i} at ${c.getAttribute('cy')} vs ${cy.toFixed(2)}`); } });
    const cz = document.querySelector('.rl2 .tk2-cause'); if (!cz.classList.contains('is-take') && S.dragId == null) {
      const pl = [...cz.querySelectorAll('.tk2-cz')].map(e => e.textContent);
      if (pl.length === 3) { if (!near(pl[1].replace(/^(slope|b) /, ''), q => mn(fx(q, dp(q))), b, 1e-4)) out.push(`cause "${pl[1]}" vs b ${b}`); if (!near(pl[2], q => 'r = ' + mn(fx(q, 2)), r, 1e-4)) out.push(`cause "${pl[2]}" vs r`); }
    }
  } else {
    const m = X.mine(), k = (G.b - G.top) / (S.ds.y.hi - S.ds.y.lo);
    let tot = 0; [...P.squares.querySelectorAll('rect')].forEach((q, i) => { const side = +q.getAttribute('width') / k; tot += (pts[i] ? pts[i].w : 1) * side * side; });
    let want = 0; pts.forEach(p => { want += p.w * (p.y - m.a - m.b * p.x) ** 2; });
    if (Math.abs(tot - want) > Math.max(0.01, want * 1e-4)) out.push(`squares total ${tot.toFixed(3)} vs your residuals ${want.toFixed(3)}`);
    const fS = (v) => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? fx(v, 0) : v >= 10 ? fx(v, 1) : fx(v, 2);
    if (!near(P.pYt.textContent, fS, tot, 1e-4)) out.push(`your pile "${P.pYt.textContent}" vs ${tot}`);
    if (!near(P.pBt.textContent, fS, sse, 1e-4)) out.push(`best pile "${P.pBt.textContent}" vs ${sse}`);
    const hY = +P.pY.getAttribute('height'), hB = +P.pB.getAttribute('height');
    const hM = Math.max(hY, hB), mxv = Math.max(tot, sse); if (Math.abs(hY - tot / mxv * hM) > 0.11 || Math.abs(hB - sse / mxv * hM) > 0.11) out.push('pile heights not in proportion');
    if (tot < sse * (1 - 1e-3)) out.push('your line beats the least squares line');
  }
  return out;
};
const ex = (code) => new Function(`const X = window.${H}; ${code}`);
const states = [
  { name: 'first visit', first: true },
  { name: 'far right high', run: ex(`const x = X.S.ds.x, y = X.S.ds.y; X.move(X.S.pts.length - 1, x.hi, y.hi);`), take: true },
  { name: 'far right low', run: ex(`const x = X.S.ds.x, y = X.S.ds.y; X.move(X.S.pts.length - 1, x.hi, y.lo);`) },
  { name: 'undo', run: ex(`X.undo();`) },
  { name: 'added', run: ex(`const x = X.S.ds.x, y = X.S.ds.y; X.add(x.lo + 0.9 * (x.hi - x.lo), y.lo + 0.1 * (y.hi - y.lo));`), take: true },
  { name: 'removed', run: ex(`X.remove(0);`) },
  { name: 'cars', run: ex(`X.setDs('cars');`) },
  { name: 'cars far point', run: ex(`const x = X.S.ds.x, y = X.S.ds.y; X.move(0, x.lo, y.lo);`) },
  { name: 'stopping', run: ex(`X.setDs('stopping');`) },
  { name: 'beat the line', run: ex(`X.setTab('b');`) },
  { name: 'handles high and low', run: ex(`X.ya(X.S.ds.y.hi); X.yb(X.S.ds.y.lo);`) },
  { name: 'on the best line', run: ex(`X.best();`), take: true },
  { name: 'study beat', run: ex(`X.setDs('study');`) },
  { name: 'start over', run: ex(`X.reset();`) },
  { name: 'back to points', run: ex(`X.setTab('p');`) }
];
const frames = [
  { name: 'drag a point far and back', minFrames: 4, run: async (page) => {
    const b = await page.locator('.rl2-ptb').last().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(x + 14 * i, y - 6 * i); await page.waitForTimeout(16); }
    for (let i = 14; i >= 0; i--) { await page.mouse.move(x + 14 * i, y); await page.waitForTimeout(16); } await page.mouse.up(); } },
  { name: 'add on the paper', minFrames: 4, run: async (page, w) => { const r = await page.evaluate(() => { const G = window.ApStatRegressionLab.G(), s = document.querySelector('.rl2-scene').getBoundingClientRect(), k = s.width / G.W; return [s.left + (G.r - 30) * k, s.top + (G.b - 30) * k]; }); await page.mouse.click(r[0], r[1]); } },
  { name: 'drag off the page', minFrames: 4, run: async (page) => {
    const b = await page.locator('.rl2-ptb').first().boundingBox(), s = await page.locator('.rl2-scene').boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(x - (x - s.x + 30) * i / 10, y); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(500); await page.click('.rl2-undo'); } },
  { name: 'keys', run: async (page) => { await page.locator('.rl2-ptb').nth(3).focus(); for (const k of ['ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowDown']) { await page.keyboard.press(k); await page.waitForTimeout(80); } } },
  { name: 'beat: handles and the best line', minFrames: 6, run: async (page) => { await page.evaluate(() => window.ApStatRegressionLab.setTab('b')); await page.waitForTimeout(400);
    const b = await page.locator('.rl2 .rl2-knob .tk2-knob').first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(x, y + 8 * i); await page.waitForTimeout(16); } await page.mouse.up();
    await page.click('.rl2-show'); } },
  { name: 'leave mid change and back', run: async (page) => { await page.evaluate(() => { const x = window.ApStatRegressionLab.S.ds.x, y = window.ApStatRegressionLab.S.ds.y; window.ApStatRegressionLab.add((x.lo + x.hi) / 2, (y.lo + y.hi) / 2); }); await page.waitForTimeout(60);
    await page.click('.bt-mode[data-m="quiz"]'); await page.waitForTimeout(400); await page.click('.bt-mode[data-m="explore"]'); await page.waitForTimeout(500); },
    check: () => window.ApStatRegressionLab.busy() ? 'still animating after coming back' : '' },
  { name: 'touch drag', only: (w) => w < 600, run: async (page) => {
    const b = await page.locator('.rl2-ptb').nth(5).boundingBox(), y0 = await page.evaluate(() => window.scrollY), v0 = await page.evaluate(() => JSON.stringify(window.ApStatRegressionLab.S.pts.map(p => [p.x, p.y])));
    const cdp = await page.context().newCDPSession(page), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 4 * i, y: y - 6 * i }] }); await page.waitForTimeout(20); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(300);
    const v1 = await page.evaluate(() => JSON.stringify(window.ApStatRegressionLab.S.pts.map(p => [p.x, p.y]))), sy = await page.evaluate(() => window.scrollY);
    if (Math.abs(sy - y0) > 2) throw new Error('the page scrolled'); if (v1 === v0) throw new Error('the point did not move'); } },
  { name: 'reduced motion', reduced: true, run: async (page) => { await page.evaluate(() => { const X = window.ApStatRegressionLab, x = X.S.ds.x, y = X.S.ds.y; X.add((x.lo + x.hi) / 2, y.hi); X.remove(0); }); await page.waitForTimeout(80); },
    check: () => window.ApStatRegressionLab.busy() ? 'animating with reduced motion' : '' }
];
await run({
  name: 'stat-regression-lab', script: fileURLToPath(import.meta.url), page: 'regression-lab', hook: H,
  ready: '.rl2-scene .rl2-rod', cueKeys: ['tk2c:apstat-regression-lab'],
  sel: { scene: '.rl2-scene', cause: '.rl2 .tk2-cause', labels: '.rl2-eqbox, .rl2-pilet, .rl2-pilen, .rl2-an', ruler: '.rl2-tl', lines: '.none', big: '.rl2-gridr' },
  agree: AGREE, states, frames,
  fitStates: [{ name: 'points', run: ex(`X.setTab('p');`) }, { name: 'beat', run: ex(`X.setTab('b');`) }],
  refCheck: () => { const r = document.querySelector('.rl2-ref'); return !r || r.textContent.length < 400 ? 'empty' : ''; }
});
