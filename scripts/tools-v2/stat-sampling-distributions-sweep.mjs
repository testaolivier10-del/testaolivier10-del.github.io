#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, Sampling distributions (docs/tools-v2-stat-sampling-distributions-brief.md). The
   checks are in scripts/tools-v2/stat-lean-sweep-lib.mjs. States: the first visit (one sample, the cue); Take 1;
   +100 and +1,000 at a small and a large n; every population of every tab; n at each end; Draw your own with a bar
   changed; Start over. AGREE: the pile's title counts the statistics drawn in it (dots, or bars whose heights add up
   to the same count); the cause line's center and SD are those of the drawn statistics; the sample's label is the
   statistic of the values on the tray; the true value's line and label sit at the formula's center; the n in the
   title is the knob's.
   Usage: node scripts/tools-v2/stat-sampling-distributions-sweep.mjs [--width <px>] [--frames] [--shots <dir>] */
import { fileURLToPath } from 'node:url';
import { run } from './stat-lean-sweep-lib.mjs';

const H = 'ApStatSamplingDistributions';
const AGREE = () => {
  const X = window.ApStatSamplingDistributions, S = X.S, G = X.G(), out = [], E = X.els(), B = X.BIN();
  if (!G || !B) return ['no picture'];
  const sc = document.querySelector('.sd2-scene'); if (!sc.getBoundingClientRect().width) return [];
  const k = S.drawnN, vals = S.stats.slice(0, k);
  const t = E.pile.title.textContent, tk = +(/: ([\d,]+) sample/.exec(t) || [])[1].replace(/,/g, '');
  if (tk !== k) out.push(`pile title "${t}" vs ${k} drawn`);
  if (S.dotsFit) { const nd = ((E.pile.dots.getAttribute('d') || '').match(/M/g) || []).length; if (nd !== k) out.push(`${nd} dots drawn, ${k} counted`); }
  else { let tot = 0; for (const m of (E.pile.bars.getAttribute('d') || '').matchAll(/v(-[\d.]+)/g)) tot += -m[1]; if (Math.abs(tot / S.unit - k) > Math.max(2, k * 0.004)) out.push(`bars add to ${(tot / S.unit).toFixed(1)}, ${k} counted`); }
  const pills = [...document.querySelectorAll('.sd2 .tk2-cause .tk2-cz')].map(e => e.textContent.trim());
  const take = document.querySelector('.sd2 .tk2-cause').classList.contains('is-take');
  const cp = pills.find(p => /^center /.test(p));
  if (cp && !take) { const m = vals.reduce((a, b) => a + b, 0) / k, sd = Math.sqrt(vals.reduce((a, b) => a + (b - m) * (b - m), 0) / (k - 1)), prop = X.statSym().includes('p̂');
    const want = 'center ' + X.vF(m) + ', SD ' + X.vF(sd, prop ? 3 : 2), want2 = 'center ' + X.vF(m), sp = pills.find(p => /^SD /.test(p));
    if (cp !== want && !(cp === want2 && sp && sp.startsWith('SD ' + X.vF(sd, prop ? 3 : 2) + ' '))) out.push(`cause "${cp}" vs ${want}`); }
  const sm = S.sample, sl = E.samp.lab.textContent;
  if (sm && sl && !X.busy()) {
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const st = sm.groups ? mean(sm.groups[0].xs) - mean(sm.groups[1].xs) : mean(sm.xs);
    if (sl !== X.statSym() + ' = ' + X.vF(st)) out.push(`sample label "${sl}" vs ${X.vF(st)}`);
    const nd = ['dots', 'yes'].reduce((a, c) => a + ((E.samp[c].getAttribute('d') || '').match(/M/g) || []).length, 0);
    if (nd !== sm.spots.length) out.push(`${nd} sample dots drawn, ${sm.spots.length} values`);
  }
  const th = X.theo(), ml = E.muLab.textContent;
  if (ml !== X.parSym() + ' = ' + X.vF(th.center, X.statSym().includes('p̂') ? 2 : 1)) out.push(`true value label "${ml}"`);
  if (Math.abs(+E.muLine.getAttribute('data-x') - X.xs(th.center)) > 0.2) out.push('the true value line is off');
  if (E.sigLab && E.sigLab.textContent !== 'σ = ' + window.ApStatTools.F(S.pops[0].sigma, 1)) out.push('σ label');
  if (!new RegExp('n = ' + X.n() + '$').test(E.samp.title.textContent) || +X.nKnob().input.value !== S.nIdx[S.tab]) out.push(`n title "${E.samp.title.textContent}" vs knob`);
  return out;
};
const ex = (code) => new Function(`const X = window.${H}; ${code}`);
const states = [
  { name: 'first visit', first: true },
  { name: 'take 1', run: ex(`X.takeOne(); X.finish();`) },
  { name: 'plus 100', run: ex(`X.pour(100); X.finish();`) },
  { name: 'plus 1000', run: ex(`X.pour(1000); X.finish();`), take: true },
  { name: 'n end', run: ex(`X.setN(17); X.pour(1000); X.finish();`), take: true },
  { name: 'n 1', run: ex(`X.setN(0); X.pour(1000); X.finish();`), take: true },
  ...[1, 2, 3].map(i => ({ name: 'mean pop ' + i, run: ex(`X.setPop(${i}); X.setN(9); X.pour(1000); X.finish();`), take: true })),
  { name: 'draw your own', run: ex(`X.setPop(4); X.setBar(3, 0.3); X.pour(100); X.finish();`) },
  { name: 'proportions', run: ex(`X.setTab('prop'); X.pour(1000); X.finish();`), take: true },
  { name: 'proportions n 500', run: ex(`X.setN(15); X.pour(1000); X.finish();`), take: true },
  { name: 'bond', run: ex(`X.setPop(1); X.setN(0); X.takeOne(); X.finish();`) },
  { name: 'differences', run: ex(`X.setTab('diff'); X.pour(1000); X.finish();`), take: true },
  { name: 'two towns', run: ex(`X.setPop(1); X.setN(12); X.pour(100); X.finish();`) },
  { name: 'start over', run: ex(`X.startOver();`) },
  { name: 'back to means', run: ex(`X.setTab('mean');`) }
];
const frames = [
  { name: 'take 1, fly and drop', minFrames: 20, run: async (page, w, h) => { await page.click('.sd2-one'); await h.still(); } },
  { name: 'pour 100 and 1,000', minFrames: 30, run: async (page, w, h) => { await page.click('.sd2-100'); await h.still(); await page.click('.sd2-1000'); await h.still(); } },
  { name: 'proportions and differences', minFrames: 20, run: async (page, w, h) => { await page.evaluate(() => window.ApStatSamplingDistributions.setTab('prop')); await page.click('.sd2-one'); await h.still(); await page.evaluate(() => window.ApStatSamplingDistributions.setTab('diff')); await page.click('.sd2-one'); await h.still(); await page.click('.sd2-100'); await h.still(); } },
  { name: 'n keys mid pour', run: async (page) => { await page.click('.sd2-1000'); await page.waitForTimeout(200); await page.focus('.sd2-kn .tk2-knob, .sd2-kn input'); for (const k of ['ArrowRight', 'ArrowRight', 'End', 'Home']) { await page.keyboard.press(k); await page.waitForTimeout(80); } } },
  { name: 'leave mid change and back', run: async (page) => { await page.click('.sd2-one'); await page.waitForTimeout(200);
    await page.click('.bt-mode[data-m="quiz"]'); await page.waitForTimeout(400); await page.click('.bt-mode[data-m="explore"]'); await page.waitForTimeout(500); },
    check: () => window.ApStatSamplingDistributions.busy() ? 'still animating after coming back' : '' },
  { name: 'touch drag n', only: (w) => w < 600, run: async (page) => {
    const b = await page.locator('.sd2-kn .tk2-knob').first().boundingBox(), y0 = await page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 6 * i, y }] }); await page.waitForTimeout(20); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(300);
    if (Math.abs(await page.evaluate(() => window.scrollY) - y0) > 2) throw new Error('the page scrolled'); },
    check: () => window.ApStatSamplingDistributions.S.nIdx.mean === 7 ? 'the touch drag did not move n' : '' },
  { name: 'reduced motion', reduced: true, run: async (page) => { await page.click('.sd2-one'); await page.waitForTimeout(60); await page.click('.sd2-1000'); await page.waitForTimeout(60); },
    check: () => window.ApStatSamplingDistributions.busy() ? 'animating with reduced motion' : '' }
];

await run({
  name: 'stat-sampling-distributions', script: fileURLToPath(import.meta.url), page: 'sampling-distributions', hook: H,
  ready: '.sd2-scene .sd2-panel', cueKeys: ['tk2c:apstat-sampling-distributions'],
  sel: { scene: '.sd2-scene', cause: '.sd2 .tk2-cause', labels: '.sd2-labs text', ruler: '.none', lines: '.sd2-mu', own: '.sd2-mut, .sd2-tk', big: '.sd2-bg .sd2-panel:nth-of-type(3)' },
  agree: AGREE, states, frames,
  fitStates: [{ name: 'means', run: ex(`X.setTab('mean');`) }, { name: 'differences', run: ex(`X.setTab('diff');`) }],
  refCheck: () => { const X = window.ApStatSamplingDistributions, r = document.querySelector('.sd2-ref'); if (!r || r.textContent.length < 400) return 'empty'; if (X.busy()) return ''; const th = X.theo(), v = X.vF(th.sd, X.statSym().includes('p̂') ? 4 : 3); return r.textContent.indexOf(v) < 0 ? '"?" does not name the SD ' + v : ''; }
});
