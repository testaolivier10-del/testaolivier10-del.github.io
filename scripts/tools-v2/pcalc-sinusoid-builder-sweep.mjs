/* Tools v2 width sweep for AP® Precalculus Sinusoid builder (docs/tools-v2-pcalc-sinusoid-builder-brief.md); the
   shared checks are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States, in every situation:
   the opening, the curve fitted to every point (sin, then cos: the takeaway), the clock part way, the peak at the left
   edge, the shortest and longest periods, a tall amplitude, a low midline. The tool's own check: each knob sits where
   the drawn values put it; the formula label is the model's formula; the bracket labels read a and the period; the
   count of green points matches the fit; the cause line's count agrees and it is the takeaway exactly when every point
   fits; the scene's marked point (seat, water, weight, thermometer) sits at the real value at the clock's time.
     node scripts/tools-v2/pcalc-sinusoid-builder-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const states = [];
for (const sid of ['ferris', 'tide', 'spring', 'temp']) {
  states.push([sid + '-open', (T, a) => { T.set({ sid: a }); }, sid]);
  states.push([sid + '-fit', (T) => { const f = T.truthFit(); T.set(Object.assign(f, { form: 'sin', last: 'pk' })); }, null]);
  states.push([sid + '-fit-cos', (T) => { const f = T.truthFit(); T.set(Object.assign(f, { form: 'cos', last: 'pk', tc: f.T * 0.6 })); }, null]);
  states.push([sid + '-left', (T) => T.set({ tp: 0, a: 1, last: 'pk', form: 'sin', tc: 0 }), null]);
  states.push([sid + '-short', (T) => T.set({ T: 0.01, last: 'nx' }), null]);
  states.push([sid + '-long', (T) => T.set({ T: 999, tp: 0, last: 'nx' }), null]);
  states.push([sid + '-tall', (T) => T.set({ a: 999, d: -999, T: 4, tp: 1, last: 'pk' }), null]);
  states.push([sid + '-low', (T) => T.set({ a: 1, d: -999, last: 'md', tc: 3 }), null]);
}
function check(T) {
  const out = [], S = T.S, G = T.G(), sc = document.querySelector('.sb2-scene').getBoundingClientRect(), k = sc.width / G.W;
  const knob = (c, x, y, n) => { const e = document.querySelector('.' + c + ' .tk2-knob'); if (!e) { out.push('no ' + n); return; } const r = e.getBoundingClientRect(); const off = Math.hypot(r.left + r.width / 2 - (sc.left + x * k), r.top + r.height / 2 - (sc.top + y * k)); if (off > 1.5) out.push(n + ' is off its point by ' + off.toFixed(1)); };
  knob('sb2-pk-h', G.gx(S.tp), G.vy(S.d + S.a), 'the peak'); knob('sb2-nx-h', G.gx(S.tp + S.T), G.vy(S.d + S.a), 'the next peak'); knob('sb2-md-h', G.gx(T.midT()), G.vy(S.d), 'the midline knob');
  const labs = [...document.querySelectorAll('.sb2-labs .sb2-lab')].map(e => e.textContent), nt = T.SB.nt;
  if (!labs.includes(T.formulaText())) out.push('no formula label reads ' + T.formulaText());
  if (!labs.includes('a = ' + nt(S.a))) out.push('no bracket label a = ' + nt(S.a));
  if (!labs.includes('period ' + nt(S.T))) out.push('no bracket label period ' + nt(S.T));
  const f = T.fitList(), n = f.filter(Boolean).length, green = document.querySelectorAll('.sb2-pt.is-ok').length;
  if (green !== n) out.push(green + ' green points, the fit says ' + n);
  const c = document.querySelector('.sb2 .tk2-cause'), take = c.classList.contains('is-take'), ct = c.textContent;
  if (take !== (n === f.length)) out.push('takeaway shown: ' + take + ', but ' + n + ' of ' + f.length + ' fit');
  if (!take && S.last !== 'form' && !ct.startsWith(n + ' of ' + f.length + ' points fit')) out.push('cause line count "' + ct.slice(0, 30) + '" is not ' + n + ' of ' + f.length);
  if (take && !ct.includes(T.formulaText())) out.push('the takeaway does not name the formula');
  const seat = document.querySelector('.sb2-art .sb2-seat'); const want = G.sy(T.tr().f(S.tc));
  if (Math.abs(+seat.getAttribute('cy') - want) > 1.2) out.push('the scene shows ' + seat.getAttribute('cy') + ', the real value is at ' + want.toFixed(1));
  return out;
}
await sweep({ page: '/precalculus/tools/sinusoid-builder.html', root: '.sb2', scene: '.sb2-scene', ready: '.sb2-svg .sb2-curve', premium: true,
  labels: '.sb2-labs .sb2-lab', ticks: '.sb2-static text, .sb2-art text', knob: '.sb2-pk-h .tk2-dot', play: '.sb2 .tk2-play', ref: '.sb2-ref',
  keys: ['tk2c:apprecalc-sinusoid-builder', 'tk2h:apprecalc-sinusoid-builder-fit', 'tk2t:apprecalc-sinusoid-builder'], hook: 'ApPrecalcSinusoidBuilder', states, check,
  after: async (page, run, fail, count) => {
    // Run the clock to its end (reduced motion: a quarter cycle per press)
    await page.evaluate(() => window.ApPrecalcSinusoidBuilder.set({ sid: 'ferris', tc: 0 }));
    for (let i = 0; i < 12; i++) { const end = await page.evaluate(() => window.ApPrecalcSinusoidBuilder.S.tc >= 19.99); if (end) break; await page.click('.sb2 .tk2-play'); await page.waitForTimeout(40); }
    count(); const tc = await page.evaluate(() => window.ApPrecalcSinusoidBuilder.S.tc); if (tc < 19.99) fail('run', ['the clock did not reach the end: ' + tc]);
    await run('run-end', () => {}, null);
  } });
