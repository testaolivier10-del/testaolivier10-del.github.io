/* Tools v2 width sweep for AP® Precalculus Regression lab (docs/tools-v2-pcalc-regression-lab-brief.md); the shared
   checks are in pcalc-lean-sweep-lib.mjs. States: every situation with every model it allows, the prediction at the
   left end, inside and at the right end, and fresh data. The tool's own check: the curve and every residual are the
   regression's; the verdict, the shaded runs and the cause line say what the residual plot shows; the picture's number
   is the stored model's prediction to three decimals.
     node scripts/tools-v2/pcalc-regression-lab-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o), MODELS = ['linear', 'quadratic', 'cubic', 'quartic', 'exponential', 'logarithmic', 'sinusoidal'];
for (const id of ['crickets', 'stopping', 'box', 'caffeine', 'practice', 'daylight']) {
  MODELS.forEach((kind, i) => { if (id === 'caffeine' && kind === 'logarithmic') return; st.push([`${id}-${kind}`, set, { id, kind, at: [0.55, 0, 1, 0.3][i % 4] }]); });
  st.push([`${id}-fresh`, set, { id, kind: { crickets: 'linear', stopping: 'quadratic', box: 'cubic', caffeine: 'exponential', practice: 'logarithmic', daylight: 'sinusoidal' }[id], seed: 4321, at: 0.8 }]);
}
function check(T) {
  const out = [], G = T.G(), D = T.data(), F = T.fit(), V = T.verdict(), S = T.S, t = document.querySelector('.rl2 .tk2-cause').textContent, near = (a, b) => Math.abs(a - b) < 0.7;
  const nums = e => (e.getAttribute('d').match(/-?[\d.]+/g) || []).map(Number);
  const pts = [...document.querySelectorAll('.rl2-pt')], rp = [...document.querySelectorAll('.rl2-rpt')];
  if (pts.length !== D.xs.length || rp.length !== D.xs.length) out.push('points missing');
  const mid = (G.RT + G.RB) / 2, m = Math.max(...F.res.map(Math.abs));
  D.xs.forEach((x, i) => {
    if (!near(+pts[i].getAttribute('cx'), G.sx(x)) || !near(+pts[i].getAttribute('cy'), G.sy(D.ys[i]))) out.push('point ' + i + ' is off');
    const e = (mid - +rp[i].getAttribute('cy')) / (G.RB - G.RT) * 2 * 1.18; if (Math.abs(e - F.res[i] / m) > 0.03) out.push('residual ' + i + ' drawn ' + e.toFixed(2) + ', is ' + (F.res[i] / m).toFixed(2));
    if (rp[i].classList.contains('is-pos') !== F.res[i] >= 0) out.push('residual ' + i + ' has the wrong color');
    if (+rp[i].getAttribute('cy') < G.RT || +rp[i].getAttribute('cy') > G.RB) out.push('residual ' + i + ' leaves its plot');
  });
  const c = nums(document.querySelector('.rl2-curve')); for (let i = 0; i < c.length; i += 32) { const y = F.f(G.ix(c[i])); if (y > G.y[0] && y < G.y[1] && Math.abs(c[i + 1] - G.sy(y)) > 2.5) out.push('the curve is not the regression at x ' + G.ix(c[i])); }
  const lab = [...document.querySelectorAll('.rl2-labs .rl2-lab')].map(e => e.textContent);
  if (!lab.includes(V.pattern ? 'A pattern' : 'No pattern')) out.push('verdict label ' + lab.join('|'));
  if (V.pattern !== /wrong shape/.test(t)) out.push('cause line against the verdict: ' + t);
  if (V.simpler ? !/is simpler/.test(t) : !V.pattern && !/a good fit/.test(t)) out.push('cause line on the simplest model: ' + t);
  if (V.pattern !== document.querySelectorAll('.rl2-run').length > 0) out.push('runs shaded without a pattern, or a pattern without them');
  const p = F.f(S.x), s = (Math.round(Math.abs(p) * 1000 + 1e-7) / 1000).toFixed(3); if (!lab.some(l => l.includes(s))) out.push('no prediction ' + p + ' in ' + lab.join('|'));
  const kb = document.querySelector('.rl2 .tk2-dot').getBoundingClientRect(), sb = document.querySelector('.rl2-scene').getBoundingClientRect(); if (Math.abs(kb.left + kb.width / 2 - sb.left - G.sx(S.x) * sb.width / G.W) > 1.5) out.push('the knob is off its line');
  const ax = [...document.querySelectorAll('.rl2-dyn text')].map(e => +e.textContent.replace('−', '-').replace(/,/g, '')); if (Math.abs(ax[0] - m) > Math.max(0.5, m * 0.02)) out.push('residual axis says ' + ax[0] + ', the largest is ' + m);
  const eq = document.querySelector('.rl2-eq'); if (eq.scrollWidth > eq.clientWidth + 1) out.push('the equation is cut off by ' + (eq.scrollWidth - eq.clientWidth) + ' px at ' + eq.style.fontSize);
  [...document.querySelectorAll('.rl2-m span')].forEach(e => { if (e.scrollWidth > e.parentNode.clientWidth) out.push('model name cut: ' + e.textContent); });
  return out;
}
await sweep({ page: '/precalculus/tools/regression-lab.html', root: '.rl2', scene: '.rl2-scene', ready: '.rl2-svg .rl2-dyn *', premium: true,
  labels: '.rl2-labs .rl2-lab', ticks: '.rl2-static text', knob: '.rl2 .tk2-handle:not([hidden]) .tk2-dot', play: '.rl2-m', ref: '.rl2-ref',
  keys: ['tk2c:apprecalc-regression-lab', 'tk2t:apprecalc-regression-lab', 'tk2h:apprecalc-regression-lab-x'], hook: 'ApPrecalcRegressionLab', states: st, check,
  after: async (page, run, fail, ok) => {
    // Home then End: the knob, its line and the prediction move together (review 2026-12-24)
    await page.evaluate(() => ApPrecalcRegressionLab.set({ id: 'stopping', kind: 'quadratic', at: 0.5 }));
    await page.focus('.rl2 .tk2-knob'); await page.keyboard.press('Home'); await page.keyboard.press('End'); await page.waitForTimeout(80);
    const off = await page.evaluate(() => { const T = ApPrecalcRegressionLab, G = T.G(), k = document.querySelector('.rl2 .tk2-dot').getBoundingClientRect(), s = document.querySelector('.rl2-scene').getBoundingClientRect(); return Math.abs(k.left + k.width / 2 - s.left - G.sx(T.S.x) * s.width / G.W); });
    ok(); if (off > 1.5) fail('keys', ['the knob is ' + off.toFixed(0) + ' px from its line after End ']);
  } });
