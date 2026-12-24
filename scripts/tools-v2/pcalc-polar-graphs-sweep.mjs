/* Tools v2 width sweep for AP® Precalculus Polar graphs (docs/tools-v2-pcalc-polar-graphs-brief.md); the shared checks
   are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States: every curve at angles in every
   quarter, at each r = 0 and at a turning point, at 2π (the takeaway), a custom curve; the rate tab on intervals where
   r rises, falls, changes sign. The tool's own check: the pen sits at (r cos θ, r sin θ) on the board, on the far side
   of the pole when r < 0; the graph's point is (θ, r); the r segment in the same colour in both views; the cause line's
   r, "increasing" or "decreasing" (from the curve), "opposite side", "at the pole" and "away" or "toward" agree with the
   numbers; in the rate tab the secant joins the two drawn points and its slope label is their slope.
     node scripts/tools-v2/pcalc-polar-graphs-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o), U = Math.PI / 24;
const IDS = ['limacon', 'rose', 'cardioid', 'circle', 'rose4', 'dimpled', 'loopsin', 'circlesin'];
for (const id of IDS) for (const k of [0, 6, 13, 20, 28, 34, 41, 48]) st.push([`sweep-${id}-${k}`, set, { tab: 'sweep', id, th: k * U }]);
st.push(['sweep-limacon-zero', set, { tab: 'sweep', id: 'limacon', th: 16 * U }]);
st.push(['sweep-rose-zero', set, { tab: 'sweep', id: 'rose', th: 4 * U }]);
st.push(['sweep-own', set, { tab: 'sweep', id: 'own', spec: { fam: 'rose', a: 5, n: 4, trig: 'cos' }, th: 9 * U }]);
for (const id of ['limacon', 'rose', 'cardioid', 'circlesin']) for (const [a, b] of [[0, 12], [12, 20], [14, 30], [30, 48], [3, 5]]) st.push([`rate-${id}-${a}-${b}`, set, { tab: 'rate', id, t1: a * U, t2: b * U }]);
function check(T) {
  const out = [], S = T.S, G = T.G(), C = T.C(), c = document.querySelector('.pg2 .tk2-cause'), ct = c.textContent, take = c.classList.contains('is-take');
  const eq3 = v => { let s = (+v).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); if (s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-9 ? '= ' : '≈ ') + s.replace('-', '−'); };
  const all = document.querySelector('.pg2').innerText;
  if (/derivative|dr\/dθ|instantaneous/i.test(all)) out.push('calculus wording');
  if (/=\s*≈|(^|[^\d.\w])1x\b|[−-]\s[−-]\s?\d/.test(all)) out.push('a misprint');
  if (S.tab === 'sweep') {
    const r = C.f(S.th), pen = document.querySelector('.pg2-pen'), m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(pen.getAttribute('transform'));
    const want = [G.cx + r * Math.cos(S.th) * G.s, G.cy - r * Math.sin(S.th) * G.s];
    if (Math.hypot(+m[1] - want[0], +m[2] - want[1]) > 0.8) out.push('the pen is not at (r cos θ, r sin θ)');
    const gp = document.querySelector('.pg2-gpt'); if (Math.abs(+gp.getAttribute('cy') - G.ry(r)) > 0.6 || Math.abs(+gp.getAttribute('cx') - G.tx(S.th)) > 0.6) out.push('the graph point is not at (θ, r)');
    const segs = [...document.querySelectorAll('.pg2-rseg')];
    if (Math.abs(r) > 1e-9 && (segs.length !== 2 || segs[0].getAttribute('class') !== segs[1].getAttribute('class'))) out.push('the r segment is not the same in both views');
    if (!take) {
      if (Math.abs(r) < 1e-9) { if (!/at the pole/.test(ct)) out.push('r = 0 but the cause line does not say the pole'); }
      else {
        if (!ct.includes('r ' + eq3(r))) out.push('cause line lacks r ' + eq3(r) + ': ' + ct);
        if (r < 0 && !/opposite side/.test(ct)) out.push('r < 0 but no "opposite side"');
        const s = T.stateAt(S.th);
        if (!s.turn) {
          if (s.up && !/r increasing/.test(ct)) out.push('r is increasing but the cause line: ' + ct);
          if (s.down && !/r decreasing/.test(ct)) out.push('r is decreasing but the cause line: ' + ct);
          const away = (r > 0 && s.up) || (r < 0 && s.down);
          if (!ct.includes(away ? 'away from' : 'toward')) out.push('away or toward is wrong: ' + ct);
        }
      }
    }
    if (S.th >= 2 * Math.PI - 1e-9 && !take) out.push('at 2π but no takeaway');
    if (document.querySelectorAll('.pg2-zero').length !== T.zeros().length) out.push('r = 0 rings do not match the zeros');
  } else {
    const r1 = C.f(S.t1), r2 = C.f(S.t2), m = (r2 - r1) / (S.t2 - S.t1), sec = document.querySelector('.pg2-sec');
    if (Math.abs(+sec.getAttribute('y1') - G.ry(r1)) > 0.6 || Math.abs(+sec.getAttribute('y2') - G.ry(r2)) > 0.6) out.push('the secant does not join the two points');
    if (!ct.includes('average rate ' + eq3(m))) out.push('cause line lacks average rate ' + eq3(m) + ': ' + ct);
    const labs = [...document.querySelectorAll('.pg2-labs .pg2-lab')].map(e => e.textContent);
    if (!labs.includes('slope ' + eq3(m))) out.push('no slope label ' + eq3(m));
  }
  return out;
}
await sweep({ page: '/precalculus/tools/polar-graphs.html', root: '.pg2', scene: '.pg2-scene', ready: '.pg2-svg .pg2-dyn *', premium: true,
  labels: '.pg2-labs .pg2-lab', ticks: '.pg2-static text', knob: '.pg2 .tk2-handle:not([hidden]) .tk2-dot', play: '.pg2 .tk2-play', ref: '.pg2-ref',
  keys: ['tk2c:apprecalc-polar-graphs', 'tk2h:apprecalc-polar-graphs-play', 'tk2t:apprecalc-polar-graphs', 'tk2h:apprecalc-polar-graphs-t2'], hook: 'ApPrecalcPolarGraphs', states: st, check,
  after: async (page, run, fail, count) => {
    // Sweep to its takeaway (reduced motion: a stop per press)
    await page.evaluate(() => window.ApPrecalcPolarGraphs.set({ tab: 'sweep', id: 'limacon', th: 0 }));
    for (let i = 0; i < 14; i++) { if (await page.evaluate(() => document.querySelector('.pg2 .tk2-cause').classList.contains('is-take'))) break; await page.click('.pg2 .tk2-play'); await page.waitForTimeout(40); }
    count(); if (!(await page.evaluate(() => document.querySelector('.pg2 .tk2-cause').classList.contains('is-take')))) fail('sweep', ['no takeaway after Sweep']);
    await run('sweep-played', () => {}, null);
  } });
