#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, Sampling lab (docs/tools-v2-stat-sampling-lab-brief.md). The checks are in
   scripts/tools-v2/stat-lean-sweep-lib.mjs. States: the first visit with its cue; one sample of each method; Draw 100
   for a random and a nonrandom row (the takeaway); a tapped unit; n at each end; each population (the field has no
   voluntary row); Start over. AGREE: every row's count is the number of dots drawn in it; a row's center bar and the
   cause line's center are the mean of its drawn dots; the lit units are the ones the cause line counts, and its x̄ is
   their mean; the μ line and its label sit at the population mean; the n label is the knob's value; the newest dot's
   ring sits on the newest dot.
   Usage: node scripts/tools-v2/stat-sampling-lab-sweep.mjs [--width <px>] [--frames] [--shots <dir>] */
import { fileURLToPath } from 'node:url';
import { run } from './stat-lean-sweep-lib.mjs';

const H = 'ApStatSamplingLab';
const AGREE = () => {
  const X = window.ApStatSamplingLab, S = X.S, G = X.G(), out = [], E = X.els();
  if (!G) return ['no picture'];
  const sc = document.querySelector('.sl2-scene'); if (!sc.getBoundingClientRect().width) return [];
  const fx = (v, d) => window.ApStatTools.F(v, d), dd = (S.sc.decimals == null ? 1 : S.sc.decimals) + 1;
  const pop = S.pop, drawn = X.drawn();
  const pills = [...document.querySelectorAll('.sl2 .tk2-cause .tk2-cz')].map(e => e.textContent.trim());
  const take = document.querySelector('.sl2 .tk2-cause').classList.contains('is-take');
  for (const m of ['srs', 'strat', 'cluster', 'sys', 'conv', 'vol']) {
    const d = E.rowPath[m].getAttribute('d') || '', k = (d.match(/M/g) || []).length;
    if (k !== drawn[m].length) out.push(`${m}: ${k} dots drawn, ${drawn[m].length} counted`);
    const t = E.rowCnt[m].textContent;
    if (!/not here/.test(t) && +t.replace(/\D/g, '') !== k) out.push(`${m}: the card says "${t}", ${k} dots drawn`);
    if (drawn[m].length >= 20) {
      const c = X.meanOf(drawn[m]), bx = +(/^M([-\d.]+)/.exec(E.rowCenter[m].getAttribute('d')) || [])[1];
      if (Math.abs(bx - X.xs(c)) > 0.6) out.push(`${m}: center bar at ${bx}, mean ${X.xs(c)}`);
      if (m === S.method && !take && S.sel < 0 && !X.busy() && pills[2] && pills[2] !== 'center ' + fx(c, dd)) out.push(`cause "${pills[2]}" vs center ${fx(c, dd)}`);
    }
  }
  // lit units: the drawn class, the rings, the cause line's count and x̄
  const lit = [...document.querySelectorAll('.sl2-u.is-pick')].map(e => +e.getAttribute('data-i'));
  const rings = [...document.querySelectorAll('.sl2-ring')].filter(e => e.style.display !== 'none').length;
  if (rings !== lit.length) out.push(`${rings} rings, ${lit.length} lit`);
  const want = S.cur ? Math.min(S.lit, S.cur.order.length) : 0;
  if (lit.length !== want) out.push(`${lit.length} lit, ${want} picked so far`);
  const pk = pills.find(p => /^picking/.test(p)); if (pk && +(/picking (\d+)/.exec(pk) || [])[1] !== lit.length) out.push(`cause "${pk}" vs ${lit.length} lit`);
  const xb = pills.find(p => /^x̄ = \d/.test(p));
  if (xb && lit.length) { const v = lit.reduce((a, i) => a + pop.units[i].value, 0) / lit.length; if (xb !== 'x̄ = ' + fx(v, dd)) out.push(`cause "${xb}" vs the lit mean ${fx(v, dd)}`); }
  // μ
  if (E.muLab.textContent !== 'μ = ' + fx(pop.mu, dd)) out.push(`μ label "${E.muLab.textContent}"`);
  if (Math.abs(+E.muLine.getAttribute('x1') - X.xs(pop.mu)) > 0.2) out.push('μ line off μ');
  const mp = pills.find(p => /μ = /.test(p)); if (mp && mp.slice(mp.indexOf('μ')) !== 'μ = ' + fx(pop.mu, dd)) out.push(`cause "${mp}" vs μ`);
  // n
  if (E.nLab.textContent !== 'n = ' + S.n || +X.kN().input.value !== S.n) out.push(`n label "${E.nLab.textContent}", knob ${X.kN().input.value}, n ${S.n}`);
  // the newest dot's ring
  const lr = E.rowLast[S.method];
  if (lr && lr.style.display !== 'none') { const st = X.stack(S.method, drawn[S.method]), p = st.pos[st.pos.length - 1]; if (Math.hypot(+lr.getAttribute('cx') - p[0], +lr.getAttribute('cy') - p[1]) > 0.3) out.push('the newest ring is not on the newest dot'); }
  return out;
};
const ex = (code) => new Function(`const X = window.${H}; ${code}`);
const states = [
  { name: 'first visit', first: true },
  ...['srs', 'strat', 'cluster', 'sys', 'conv', 'vol'].map(m => ({ name: 'one ' + m, run: ex(`X.setMethod('${m}'); X.drawOne(); X.finish();`) })),
  { name: 'srs 100', run: ex(`X.setMethod('srs'); X.drawMany(100); X.finish();`), take: true },
  { name: 'conv 100', run: ex(`X.setMethod('conv'); X.drawMany(100); X.finish();`), take: true },
  { name: 'strat 100', run: ex(`X.setMethod('strat'); X.drawMany(100); X.finish();`), take: true },
  { name: 'tap a unit', run: ex(`X.tapUnit(37);`) },
  { name: 'n 24', run: ex(`X.tapUnit(-1); X.setN(24); X.setMethod('cluster'); X.drawOne(); X.finish();`) },
  { name: 'n 4', run: ex(`X.setN(4); X.setMethod('sys'); X.drawMany(100); X.finish();`), take: true },
  { name: 'field', run: ex(`X.setScene(1); X.setMethod('sys'); X.drawOne(); X.finish();`) },
  { name: 'field voluntary', run: ex(`X.setMethod('vol');`) },
  { name: 'field conv 100', run: ex(`X.setMethod('conv'); X.drawMany(100); X.finish();`), take: true },
  { name: 'school', run: ex(`X.setScene(2); X.setMethod('strat'); X.drawOne(); X.finish();`) },
  { name: 'school cluster 100', run: ex(`X.setMethod('cluster'); X.drawMany(100); X.finish();`), take: true },
  { name: 'school vol', run: ex(`X.setMethod('vol'); X.drawOne(); X.finish();`) },
  { name: 'start over', run: ex(`X.startOver();`) },
  { name: 'households again', run: ex(`X.setScene(0);`) }
];
const frames = [
  { name: 'one sample, light and drop', minFrames: 20, run: async (page, w, h) => { await page.click('.sl2-draw'); await h.still(); } },
  { name: 'each method in turn', minFrames: 40, run: async (page, w, h) => { for (const m of ['strat', 'cluster', 'sys', 'conv', 'vol']) { await page.evaluate((m) => window.ApStatSamplingLab.setMethod(m), m); await page.click('.sl2-draw'); await h.still(); } } },
  { name: 'draw 100', minFrames: 10, run: async (page, w, h) => { await page.click('.sl2-100'); await h.still(); } },
  { name: 'switch method mid sample', run: async (page) => { await page.click('.sl2-draw'); await page.waitForTimeout(250); await page.evaluate(() => window.ApStatSamplingLab.setMethod('conv')); await page.waitForTimeout(200); await page.click('.sl2-draw'); await page.waitForTimeout(120); await page.click('.sl2-100'); } },
  { name: 'n knob keys', run: async (page) => { await page.click('.sl2-100'); await page.waitForTimeout(200); await page.focus('.sl2-kn .tk2-knob, .sl2-kn input'); for (const k of ['ArrowRight', 'ArrowRight', 'End', 'Home']) { await page.keyboard.press(k); await page.waitForTimeout(80); } } },
  { name: 'leave mid change and back', run: async (page) => { await page.click('.sl2-draw'); await page.waitForTimeout(200);
    await page.click('.bt-mode[data-m="quiz"]'); await page.waitForTimeout(400); await page.click('.bt-mode[data-m="explore"]'); await page.waitForTimeout(500); },
    check: () => window.ApStatSamplingLab.busy() ? 'still animating after coming back' : '' },
  { name: 'touch a unit', only: (w) => w < 600, run: async (page) => {
    const b = await page.locator('.sl2-u').nth(44).boundingBox(), y0 = await page.evaluate(() => window.scrollY);
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
    const sel = await page.evaluate(() => window.ApStatSamplingLab.S.sel);
    if (sel !== 44) throw new Error('the tapped unit is ' + sel);
    if (Math.abs(await page.evaluate(() => window.scrollY) - y0) > 2) throw new Error('the page scrolled'); } },
  { name: 'reduced motion', reduced: true, run: async (page) => { await page.click('.sl2-draw'); await page.waitForTimeout(60); await page.click('.sl2-100'); await page.waitForTimeout(60); },
    check: () => window.ApStatSamplingLab.busy() ? 'animating with reduced motion' : '' }
];

await run({
  name: 'stat-sampling-lab', script: fileURLToPath(import.meta.url), page: 'sampling-lab', hook: H,
  ready: '.sl2-scene .sl2-u', cueKeys: ['tk2c:apstat-sampling-lab'],
  sel: { scene: '.sl2-scene', cause: '.sl2 .tk2-cause', labels: '.sl2-labs text', ruler: '.none', lines: '.sl2-mu', own: '.sl2-mut, .sl2-tk', big: '.sl2-land > .sl2-panel' },
  agree: AGREE, states, frames,
  fitStates: [{ name: 'households', run: ex(`X.setScene(0);`) }, { name: 'school', run: ex(`X.setScene(2);`) }],
  // "?" names the population mean the picture shows, and the last sample's mean once there is one
  refCheck: () => { const X = window.ApStatSamplingLab, r = document.querySelector('.sl2-ref'); if (!r || r.textContent.length < 400) return 'empty'; if (X.busy()) return ''; const dd = (X.S.sc.decimals == null ? 1 : X.S.sc.decimals) + 1, mu = window.ApStatTools.F(X.S.pop.mu, dd); if (r.textContent.indexOf('μ = ' + mu) < 0) return '"?" does not name μ = ' + mu; if (X.S.cur && r.textContent.indexOf(window.ApStatTools.F(X.S.cur.mean, dd)) < 0) return '"?" does not name the last sample mean'; return ''; }
});
