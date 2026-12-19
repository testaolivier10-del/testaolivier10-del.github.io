/* Tools v2 layout sweep for AP® Calculus AB Related rates (docs/tools-v2-calc-related-rates-brief.md). Every scene at
   its start, at both ends of the moving part, in the middle, watching each quantity it has, with the given rate at its
   least, at its most and at 0. At each width given, in the theme given (dark asserted):
     - nothing on the picture clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a knob;
     - the knob sits on the moving part; each arrow's drawn length is its rate times the scene's scale for that unit,
       pointing the way the rate's sign says (a rate of 0 draws no arrow); both rates are named on the picture;
     - the cause line's numbers (the moment, the watched value, the watched rate) are the model's at the drawn moment;
     - the scene is the largest thing; the cause line at most two rows on a phone; no sideways scroll; no console errors;
       on a first visit one cue, whole, over nothing.
   --fit and --frames as in the other calc sweeps (frames: Run in every scene, every frame; leaving mid run stops it).

     node scripts/tools-v2/calc-related-rates-sweep.mjs [widths] [--dark] [--shots dir] [--fit] [--frames]  */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const o = await start(process.argv);
const KEYS = ['tk2c:apcalc-related-rates', 'tk2h:apcalc-related-rates', 'tk2h:apcalc-related-rates-rate', 'tk2t:apcalc-related-rates'];
const PAGE = '/calculus/tools/related-rates.html';
const PROBE = { scene: '.rr2-scene', labels: ['.rr2-labs text', '.rr2-back text'], marks: ['.rr2 .tk2-dot'], cause: '.rr2 .tk2-cause' };

const agree = () => {
  const out = [], T = window.ApCalcRelatedRates, st = T.st, s = T.scene(), G = T.G(), sc = T.scale(), num = x => +String(x).replace(/−/g, '-').replace(/,/g, '');
  const A = s.at(st.ud, st.rate), gk = s.rate.key, wk = st.watch;
  // the words are the model's at the moment as shown (snapped to its printed places, review 2026-12-18); arrows at the drawn moment
  const RRm = window.ApCalcMath.relatedRates, un = RRm.snap(s.id, st.ud), An = s.at(un, st.rate), P = RRm.PREC[s.id];
  const box = document.querySelector('.rr2-scene').getBoundingClientRect(), k = box.width / G.W;
  const kn = T.Hd.knob.getBoundingClientRect(), kx = (kn.left + kn.width / 2 - box.left) / k, ky = (kn.top + kn.height / 2 - box.top) / k;
  if (Math.abs(kx - G.knob[0]) > 1.2 || Math.abs(ky - G.knob[1]) > 1.2) out.push('the knob is off the moving part');
  [['given', gk, '.rr2-arrow.is-given'], ['watched', wk, '.rr2-arrow.is-watch']].forEach(([n, key, sel]) => {
    const e = document.querySelector(sel), want = Math.abs(A.d[key]) * sc[key], d = e.getAttribute('d') || '';
    if (want < 1.5) { if (d) out.push('the ' + n + ' arrow is drawn for a rate of ' + A.d[key].toFixed(3)); return; }
    let len = 0; try { len = e.getTotalLength(); } catch (err) {}
    // longer than the room: drawn to the room with a break mark (review 2026-12-18)
    const capL = +(e.dataset.cap || T.cap()), capped = want > capL;
    if (capped) { if (Math.abs(len - capL) > 1 || !e.dataset.capped) out.push('the ' + n + ' arrow needs ' + want.toFixed(1) + ' px: it must stop at ' + capL.toFixed(1) + ' with a break mark'); }
    else if (Math.abs(len - want) > 1) out.push('the ' + n + ' arrow is ' + len.toFixed(1) + ' px, its rate needs ' + want.toFixed(1));
    const lab = [...document.querySelectorAll('.rr2-labs text')].find(t => t.style.display !== 'none' && t.classList.contains(n === 'given' ? 'is-given' : 'is-watch') && /\/dt|tip/.test(t.textContent) && / = /.test(t.textContent));
    if (!lab) out.push('the ' + n + ' rate is not named on the picture');
    else { const v = num(lab.textContent.split(' = ')[1].split(' ')[0]); if (Math.abs(v - An.d[key]) > Math.max(0.0051, Math.abs(An.d[key]) * 0.006)) out.push('the ' + n + ' label says ' + v + ', the rate is ' + An.d[key].toFixed(4)); }
  });
  const ce = document.querySelector('.rr2 .tk2-cause');
  if (!ce.classList.contains('is-take')) {
    const pills = [...ce.querySelectorAll('.tk2-cz')].map(p => p.textContent);
    const last = pills[pills.length - 1], v = num(last.split(' = ').pop().split(' ')[0]);
    if (Math.abs(v - An.d[wk]) > Math.max(0.0051, Math.abs(An.d[wk]) * 0.006)) out.push('cause line rate ' + v + ' vs ' + An.d[wk].toFixed(4));
    const d0 = num(pills[0].split(' = ')[1].split(' ')[0]); if (Math.abs(d0 - un) > 1e-9) out.push('cause line moment ' + d0 + ' vs ' + un);
    // every printed value is the snapped moment's, at its places (the chain checks by hand)
    if (pills.length > 2) { const wv = num(pills[1].split(' = ')[1].split(' ')[0]), want = Math.round(An.q[wk] * 10 ** P[wk]) / 10 ** P[wk]; if (Math.abs(wv - want) > 1e-9) out.push('cause line ' + wk + ' = ' + wv + ', the shown moment gives ' + want); }
  }
  return out;
};
async function setState(page, x) {
  await page.evaluate(async x => {
    const T = window.ApCalcRelatedRates, wait = ms => new Promise(r => setTimeout(r, ms));
    if (T.st.si !== x.i) { T.setScene(x.i); await wait(80); }
    const s = T.scene(), d = T.dom();
    T.rate(x.rate === 'min' ? s.rate.min : x.rate === 'max' ? s.rate.max : x.rate === 0 ? 0 : s.rate.value);
    T.at(x.at === 'a' ? d[0] : x.at === 'b' ? d[1] : x.at === 'mid' ? (d[0] + d[1]) / 2 : Math.max(d[0], Math.min(d[1], s.driver.start)));
    const ks = s.qs.map(q => q.key).filter(k => k !== s.rate.key);
    if (x.w != null) T.watch(ks[x.w % ks.length]);
  }, x);
  await page.waitForTimeout(60); await o.settle(page);
}
function states() {
  const s = [];
  for (let i = 0; i < 5; i++) {
    for (const at of ['start', 'a', 'b', 'mid']) for (const w of [0, 1]) s.push({ i, at, w, n: `s${i}-${at}-w${w}` });
    for (const rate of ['min', 'max', 0]) s.push({ i, at: 'mid', w: 0, rate, n: `s${i}-rate-${rate}` });
  }
  return s;
}
if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rr2-labs text' });
    for (const i of [0, 1, 4]) { await setState(page, { i, at: 'start', w: 0 }); const list = await page.evaluate(fitCheck, { scene: '.rr2-scene', top: '.rr2 .tk2-head', cause: '.rr2 .tk2-cause' }); o.report(w + 'x' + h, 'fit ' + i, list.concat(errs)); }
    await ctx.close();
  }
  await o.end('related-rates fit');
}
for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, cue: true, ready: '.rr2-labs text', wait: 700 });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.rr2 .tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator('.rr2').screenshot({ path: join(o.SHOTS, `rr-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rr2-labs text' });
  const heights = new Set();
  for (const x of states()) {
    await setState(page, x);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree);
    if (w <= 640) heights.add(r.ch);
    o.report(w, x.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && /start-w0/.test(x.n)) await page.locator('.rr2').screenshot({ path: join(o.SHOTS, `rr-${w}-${o.THEME}-${x.n}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const m = await o.open(w, h, PAGE, { keys: KEYS, ready: '.rr2-labs text', motion: true, wait: 900 });
    const bad = await m.page.evaluate(async (src) => {
      const agreeF = new Function('return (' + src + ')()'), T = window.ApCalcRelatedRates, out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); } };
      for (let i = 0; i < 5; i++) { T.setScene(i); await frames(100); T.player.start(); await frames(2500); T.player.stop(); }
      T.player.start(); await frames(300); document.querySelector('.bt-mode[data-m="quiz"]').click(); await frames(200);
      if (T.player.playing()) out.push('Run still going in Test yourself');
      return [...new Set(out)];
    }, agree.toString());
    o.report(w, 'frames', bad.concat(m.errs.splice(0)));
    await m.ctx.close();
  }
  await ctx.close();
}
await o.end('related-rates sweep');
