/* Tools v2 layout sweep for AP® Calculus AB Motion lab (docs/tools-v2-calc-motion-lab-brief.md). Both tabs, every motion,
   at t = 0, at the opening moment, at a quarter, a half and three quarters, at each turn and at the end. At each width
   given, in the theme given (dark asserted):
     - nothing on the picture clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a knob;
     - the knob sits on the time axis at the drawn time; the car stands at x(t) on the road's scale and faces the way v
       points; the v and a arrows' lengths are |v| and |a| on the motion's scale, pointing the way their signs say;
     - the brake lights are on exactly when the moment as printed is "slowing down";
     - the cause line's numbers are the model's at the moment as printed (v, a and their signs; tab 2: the areas above
       and below, net = above − below and driven = above + below as printed), and the odometers say the same;
     - tab 2's area reaches the drawn time;
     - the cause line at most two rows on a phone, one height; no sideways scroll; no console errors; on a first visit
       one cue, whole, over nothing.
   --fit: the time knob, the picture and the cause line in view together at the usual screens (calc-lean-lib).
   --frames: Drive in every motion, every frame checked as above; leaving for Test yourself mid drive stops it.

     node scripts/tools-v2/calc-motion-lab-sweep.mjs [widths] [--dark] [--shots dir] [--fit] [--frames]  */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const o = await start(process.argv);
const KEYS = ['tk2c:apcalc-motion-lab', 'tk2h:apcalc-motion-lab', 'tk2t:apcalc-motion-lab'];
const PAGE = '/calculus/tools/motion-lab.html';
const PROBE = { scene: '.ml2-scene', labels: ['.ml2-labs text'], marks: ['.ml2 .tk2-dot'], cause: '.ml2 .tk2-cause' };

const agree = () => {
  const out = [], T = window.ApCalcMotionLab, st = T.st, G = T.G(), m = T.mo(), I = T.info(), ML = window.ApCalcMath.motionLab, num = x => +String(x).replace(/−/g, '-').replace(/[^0-9.+-]/g, '');
  if (!G) return ['no layout'];
  if (!document.querySelector('.ml2-scene').offsetWidth) return []; // left for Test yourself
  const td = st.td, tn = T.snapT(td), A = T.moment(tn), box = document.querySelector('.ml2-scene').getBoundingClientRect();
  const kn = T.Ht.knob.getBoundingClientRect(), kx = kn.left + kn.width / 2 - box.left, ky = kn.top + kn.height / 2 - box.top;
  if (Math.abs(kx - G.st(st.t)) > 1.2 || Math.abs(ky - G.axisY) > 1.2) out.push('the knob is off the time axis (' + kx.toFixed(1) + ' vs ' + G.st(st.t).toFixed(1) + ')');
  const car = document.querySelector('.ml2-car'), tr = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(car.getAttribute('transform') || ''), want = G.sxr(ML.xAt(m, td));
  if (!tr || Math.abs(+tr[1] - want) > 0.6) out.push('the car is at ' + (tr && tr[1]) + ', x(t) is at ' + want.toFixed(1));
  const flip = /scale\((-?1) 1\)/.exec(car.firstChild.getAttribute('transform') || '');
  if (A.vp > 0 && (!flip || flip[1] !== '1')) out.push('the car faces left while v > 0');
  if (A.vp < 0 && (!flip || flip[1] !== '-1')) out.push('the car faces right while v < 0');
  if (car.classList.contains('is-brake') !== (A.state === 'down')) out.push('brake lights ' + (car.classList.contains('is-brake') ? 'on' : 'off') + ' while the moment is ' + A.state);
  const Ad = T.moment(td), maxL = G.phone ? 58 : 84;
  [['.ml2-arr.is-v', Ad.v / I.vmax * maxL, 'v'], ['.ml2-arr.is-a', st.tab === 'up' ? Ad.a / I.amax * maxL : 0, 'a']].forEach(([sel, len, n]) => {
    const d = document.querySelector(sel).getAttribute('d') || '';
    if (Math.abs(len) < 4) { if (d) out.push('the ' + n + ' arrow is drawn for ' + len.toFixed(1) + ' px'); return; }
    const mm = /^M([-\d.]+) [-\d.]+H([-\d.]+)M([-\d.]+)/.exec(d); if (!mm) { out.push('no ' + n + ' arrow'); return; }
    const L = +mm[3] - +mm[1]; if (Math.abs(L - len) > 0.8) out.push('the ' + n + ' arrow is ' + L.toFixed(1) + ' px, it needs ' + len.toFixed(1));
  });
  const ce = document.querySelector('.ml2 .tk2-cause');
  if (!ce.classList.contains('is-take')) {
    const pills = [...ce.querySelectorAll('.tk2-cz')].map(p => p.textContent);
    if (st.tab === 'up') {
      if (A.state === 'up' || A.state === 'down') {
        const v = num(pills[0].split('=')[1]), a = num(pills[1].split('=')[1]);
        if (Math.abs(v - A.vp) > 1e-9 || Math.abs(a - A.ap) > 1e-9) out.push('cause v ' + v + ', a ' + a + ' vs ' + A.vp + ', ' + A.ap);
        if ((v * a > 0) !== /same/.test(pills[2]) || (v * a > 0) !== /speeding/.test(pills[3])) out.push('cause signs do not match: ' + pills.join(' | '));
      } else if (A.state === 'turn' && !/turns around/.test(pills.join(' '))) out.push('a turn not named: ' + pills.join(' | '));
    } else {
      const P = num(pills[0]), N = num(pills[1].replace('−', '')), D = num(pills[2]), S = num(pills[3]);
      if (Math.abs(Math.abs(N) - A.N) > 1e-9 || Math.abs(P - A.P) > 1e-9) out.push('areas ' + P + ', ' + N + ' vs ' + A.P + ', ' + A.N);
      if (Math.abs(D - (P - Math.abs(N))) > 1e-9 || Math.abs(S - (P + Math.abs(N))) > 1e-9) out.push('net and driven do not follow from the printed areas: ' + pills.join(' | '));
      const odo = [...document.querySelectorAll('.ml2-labs text.ml2-odov')].filter(t => t.style.display !== 'none').map(t => num(t.textContent));
      if (odo.length !== 2 || Math.abs(odo[0] - D) > 1e-9 || Math.abs(odo[1] - S) > 1e-9) out.push('odometers ' + odo.join(', ') + ' vs net ' + D + ', driven ' + S);
      const ap = document.querySelector('.ml2-area.is-pos').getAttribute('d') || '', an = document.querySelector('.ml2-area.is-neg').getAttribute('d') || '', last = s => { const mt = [...s.matchAll(/L([-\d.]+) /g)]; return mt.length ? +mt[mt.length - 1][1] : null; };
      if (td > 0.02) { const e = last(ap) ?? last(an); if (e == null || Math.abs(e - G.st(td)) > 1.2) out.push('the area ends at ' + e + ', the time is at ' + G.st(td).toFixed(1)); }
    }
  }
  return out;
};
async function setState(page, x) {
  await page.evaluate(async x => {
    const T = window.ApCalcMotionLab, wait = ms => new Promise(r => setTimeout(r, ms));
    if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(80); }
    if (T.st.id !== x.id) { T.setMotion(x.id); await wait(80); }
    const m = T.mo(), tu = T.info().an.turns, t = x.at === 'open' ? T.snapT(0.35 * m.T) : x.at === 'end' ? m.T : /^turn/.test(x.at) ? tu[+x.at.slice(4)] : x.at * m.T;
    if (t != null) T.at(T.snapT(t));
  }, x);
  await page.waitForTimeout(40); await o.settle(page);
}
async function states(page) {
  const by = await page.evaluate(() => { const T = window.ApCalcMotionLab, ML = window.ApCalcMath.motionLab; const o = {}; ['up', 'dist'].forEach(k => T.byTab[k].forEach(id => { o[id] = { tab: k, turns: ML.analyze(ML.MOTIONS[id]).turns.length }; })); return o; });
  const s = [];
  for (const id in by) { for (const at of [0, 'open', 0.25, 0.5, 0.75, 'end']) s.push({ tab: by[id].tab, id, at, n: `${id}-${at}` }); for (let i = 0; i < by[id].turns; i++) s.push({ tab: by[id].tab, id, at: 'turn' + i, n: `${id}-turn${i}` }); }
  return s;
}
if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ml2-labs text' });
    for (const x of [{ tab: 'up', id: 'cubic', at: 'open' }, { tab: 'dist', id: 'vgraph', at: 'open' }]) { await setState(page, x); const list = await page.evaluate(fitCheck, { scene: '.ml2-scene', top: '.ml2 .tk2-tabs, .ml2 .tk2-head', cause: '.ml2 .tk2-cause', control: '.ml2 .tk2-knob' }); o.report(w + 'x' + h, 'fit ' + x.tab, list.concat(errs)); }
    await ctx.close();
  }
  await o.end('motion-lab fit');
}
for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, cue: true, ready: '.ml2-labs text', wait: 700 });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.ml2 .tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator('.ml2').screenshot({ path: join(o.SHOTS, `ml-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ml2-labs text' });
  const heights = new Set();
  for (const x of await states(page)) {
    await setState(page, x);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree);
    if (w <= 640) heights.add(r.ch);
    o.report(w, x.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && /open|turn0/.test(x.n)) await page.locator('.ml2').screenshot({ path: join(o.SHOTS, `ml-${w}-${o.THEME}-${x.n}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const mm = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ml2-labs text', motion: true, wait: 900 });
    const bad = await mm.page.evaluate(async (src) => {
      const agreeF = new Function('return (' + src + ')()'), T = window.ApCalcMotionLab, out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); } };
      for (const tab of ['up', 'dist']) { T.setTab(tab); for (const id of T.byTab[tab]) { T.setMotion(id); await frames(150); T.player.start(); await frames(2600); T.player.stop(); T.Ht.knob.focus(); T.Ht.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })); await frames(500); } }
      T.player.start(); await frames(300); document.querySelector('.bt-mode[data-m="quiz"]').click(); await frames(200);
      if (T.player.playing()) out.push('Drive still going in Test yourself');
      return [...new Set(out)];
    }, agree.toString());
    o.report(w, 'frames', bad.concat(mm.errs.splice(0)));
    await mm.ctx.close();
  }
  await ctx.close();
}
await o.end('motion-lab sweep');
