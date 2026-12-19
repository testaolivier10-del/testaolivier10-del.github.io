/* Tools v2 width sweep for AP® Precalculus Exponential and log lab (docs/tools-v2-pcalc-exp-log-lab-brief.md); the
   shared checks are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States in every tab: add or
   multiply at steps 0, 4 and 8 with slow, fast, shrinking and flat exponentials; inverse in bases 2, 3 and 10 at
   several points and mid fold and folded; the slide rule's product, quotient and power at small, large and edge
   values; every semi-log data set before and after Straighten. The tool's own check: the coins in each jar are the
   jar's value in coins of the size on the shelf; the pills and the cause line give L and E at the step; the inverse
   knob sits on y = b^x and the pin at the swapped point, labelled with it; the slide rule's result is u·v, u/v or
   u^k and the hairline sits at its log position; after Straighten the line's slope is the fit's.
     node scripts/tools-v2/pcalc-exp-log-lab-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o);
for (const [m, b] of [[3, 1.5], [8, 3], [1, 0.5], [5, 1]]) for (const x of [0, 4, 8]) st.push([`ratios-m${m}-b${b}-x${x}`, set, { tab: 'ratios', m, b, x }]);
for (const ib of [2, 3, 10]) { for (const px of [-2, 0, 1, 2.5, 9]) st.push([`inverse-b${ib}-p${px}`, set, { tab: 'inverse', ib, px, fold: 0 }]); st.push([`inverse-b${ib}-fold-half`, set, { tab: 'inverse', ib, px: 1, fold: 0.5 }]); st.push([`inverse-b${ib}-folded`, set, { tab: 'inverse', ib, px: 1, fold: 1 }]); }
for (const [rule, u, v, kp] of [['product', 2, 3, 3], ['product', 1.5, 6, 3], ['product', 9.5, 1, 3], ['product', 1, 1, 3], ['quotient', 8, 2, 3], ['quotient', 10, 9, 3], ['quotient', 2, 1.9, 3], ['power', 2, 3, 3], ['power', 1.2, 3, 9], ['power', 3, 3, 2], ['power', 9, 3, 1]])
  st.push([`rules-${rule}-${u}-${v}-${kp}`, set, { tab: 'rules', rule, u, v, kp }]);
for (const s of ['bacteria', 'drug', 'savings', 'linear']) for (const logy of [0, 1]) st.push([`semilog-${s}-${logy}`, set, { tab: 'semilog', set: s, logy }]);
function check(T) {
  const out = [], S = T.S, G = T.G(), EL = T.EL, sc = document.querySelector('.el2-scene').getBoundingClientRect(), k = sc.width / G.W;
  const labs = [...document.querySelectorAll('.el2-labs .el2-lab')].map(e => e.textContent), g3 = v => String(+(+v).toFixed(3)).replace('-', '−');
  const c = document.querySelector('.el2 .tk2-cause'), ct = c.textContent, take = c.classList.contains('is-take');
  if (S.tab === 'ratios') {
    const L = T.Lv(S.x), E = T.Ev(S.x), unitL = labs.find(t => t.startsWith('each coin = ')), unit = unitL ? +unitL.slice(12) : NaN;
    if (!labs.includes('L(' + S.x + ') = ' + g3(L))) out.push('no pill L(' + S.x + ') = ' + g3(L));
    if (!labs.includes('E(' + S.x + ') = ' + g3(E))) out.push('no pill E(' + S.x + ') = ' + g3(E));
    if (!take && (!ct.includes('= ' + g3(L)) || !ct.includes('= ' + g3(E)))) out.push('cause line "' + ct + '" lacks L or E');
    const coins = document.querySelectorAll('.el2-dyn .el2-coin:not(.is-part)').length, want = Math.floor(L / unit + 1e-9) + Math.floor(E / unit + 1e-9);
    if (coins !== want) out.push(coins + ' coins drawn, the jars hold ' + want + ' whole coins of ' + unit);
  } else if (S.tab === 'inverse') {
    const kn = document.querySelector('.tk2-handle:not([hidden]) .tk2-knob').getBoundingClientRect(), y = Math.pow(S.ib, S.px);
    const off = Math.hypot(kn.left + kn.width / 2 - (sc.left + G.sx(S.px) * k), kn.top + kn.height / 2 - (sc.top + G.sy(y) * k)); if (off > 1.5) out.push('the point is off y = b^x by ' + off.toFixed(1));
    const pin = document.querySelector('.el2-pin'); if (Math.abs(+pin.getAttribute('cx') - G.sx(y)) > 0.6 || Math.abs(+pin.getAttribute('cy') - G.sy(S.px)) > 0.6) out.push('the mirror pin is not at the swapped point');
    if (!labs.includes('(' + g3(y) + ', ' + g3(S.px) + ')')) out.push('the mirror point is not labelled (' + g3(y) + ', ' + g3(S.px) + ')');
    if (S.fold >= 1 && !take) out.push('folded but no takeaway');
  } else if (S.tab === 'rules') {
    const want = S.rule === 'product' ? S.u * S.v : S.rule === 'quotient' ? S.u / S.v : Math.pow(S.u, S.kp);
    if (Math.abs(S.res - want) > 1e-9) out.push('the rule reads ' + S.res + ', expected ' + want);
    if (want > 10 + 1e-9 || want < 1 - 1e-9) out.push('the result ' + want + ' is off the scale');
    const hair = document.querySelector('.el2-hair'), hx = +hair.getAttribute('x1'), at = S.rule === 'quotient' ? G.pos(S.u) : G.pos(want);
    if (Math.abs(hx - at) > 0.6) out.push('the hairline is not at the reading');
    if (!ct.includes(g3(want))) out.push('cause line "' + ct + '" lacks ' + g3(want));
    // the middle pill adds up as written: shown parts give the shown sum
    const mid = c.querySelectorAll('.tk2-cz')[1], nums = ((mid && mid.textContent) || '').replace(/^\d+ · /, '').match(/−?\d+\.\d{3}/g)?.map(t => +t.replace('−', '-')) || [];
    if (!take) { const want2 = S.rule === 'product' ? nums[0] + nums[1] : S.rule === 'quotient' ? nums[0] - nums[1] : S.kp * nums[0], got = nums[S.rule === 'power' ? 1 : 2];
      if (got == null || !(Math.abs(want2 - got) < 1e-9)) out.push('cause line "' + ct + '" does not add up'); }
  } else {
    const F = EL.fit(EL.DATASETS[S.set].pts);
    const Z = EL.semiShown(F);
    if (S.logy >= 1 && S.set !== 'linear' && !labs.some(t => t.includes('slope ' + Z.m.replace('-', '−')))) out.push('no slope label ' + Z.m);
    // the printed numbers agree as written: 10^(shown slope) rounds to the shown b, 10^(shown intercept) to the shown a
    if (S.logy >= 1 && S.set !== 'linear' && !take) { const mm = /b = 10\^(−?[\d.]+) ≈ ([\d.]+)/.exec(ct), aa = /a = 10\^(−?[\d.]+) ≈ ([\d.]+)/.exec(ct);
      if (!mm || !aa) out.push('cause line "' + ct + '" lacks b = 10^… or a = 10^…');
      else { const p10 = s => Math.pow(10, +s.replace('−', '-')); if (p10(mm[1]).toFixed(3) !== mm[2]) out.push('10^' + mm[1] + ' is not ' + mm[2]); if (p10(aa[1]).toFixed(3) !== aa[2]) out.push('10^' + aa[1] + ' is not ' + aa[2]); } }
    if (S.logy >= 1 && S.set === 'linear' && !labs.some(t => t.startsWith('not a line'))) out.push('the linear set is not called "not a line"');
  }
  return out;
}
await sweep({ page: '/precalculus/tools/exp-log-lab.html', root: '.el2', scene: '.el2-scene', ready: '.el2-svg .el2-dyn *', premium: true,
  labels: '.el2-labs .el2-lab', ticks: '.el2-static text, .el2-dyn text', knob: '.el2 .tk2-drag:not([hidden]) .tk2-dot', play: '.el2 .tk2-play', ref: '.el2-ref',
  keys: ['tk2c:apprecalc-exp-log-lab', 'tk2h:apprecalc-exp-log-lab-slider', 'tk2t:apprecalc-exp-log-lab', 'tk2h:apprecalc-exp-log-lab-point', 'tk2h:apprecalc-exp-log-lab-slide'], hook: 'ApPrecalcExpLogLab', states: st, check,
  after: async (page, run, fail, count) => {
    // Count the steps to its takeaway (reduced motion: a step per press); Fold to its takeaway; Straighten
    await page.evaluate(() => window.ApPrecalcExpLogLab.set({ tab: 'ratios', x: 0, m: 3, b: 1.5 }));
    for (let i = 0; i < 12; i++) { if (await page.evaluate(() => document.querySelector('.el2 .tk2-cause').classList.contains('is-take'))) break; await page.click('.el2 .tk2-play'); await page.waitForTimeout(40); }
    count(); if (!(await page.evaluate(() => document.querySelector('.el2 .tk2-cause').classList.contains('is-take')))) fail('count', ['no takeaway after Count the steps']);
    await run('ratios-counted', () => {}, null);
    await page.evaluate(() => window.ApPrecalcExpLogLab.set({ tab: 'inverse', fold: 0, px: 2, ib: 2 }));
    for (let i = 0; i < 4; i++) { if (await page.evaluate(() => document.querySelector('.el2 .tk2-cause').classList.contains('is-take'))) break; await page.click('.el2 .tk2-play'); await page.waitForTimeout(40); }
    count(); if (!(await page.evaluate(() => window.ApPrecalcExpLogLab.S.fold === 1))) fail('fold', ['the fold did not finish']);
    await run('inverse-fold-played', () => {}, null);
    await page.evaluate(() => window.ApPrecalcExpLogLab.set({ tab: 'semilog', set: 'bacteria', logy: 0 }));
    await page.click('.el2 .el2-straight'); await page.waitForTimeout(80);
    count(); if (!(await page.evaluate(() => window.ApPrecalcExpLogLab.S.logy === 1 && document.querySelector('.el2 .tk2-cause').classList.contains('is-take')))) fail('straighten', ['Straighten did not end on the takeaway']);
    await run('semilog-straightened', () => {}, null);
  } });
