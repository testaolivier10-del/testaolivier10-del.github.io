/* Tools v2 layout sweep for AP® Calculus AB Curve analyzer (docs/tools-v2-calc-curve-analyzer-brief.md). Tab 1: every
   curve with the hiker at its start, at each end, at every critical point and point of inflection, and between two of
   them, both before and after the whole road has been walked. Tab 2: every scene at its start, at each end, at the best
   size and on each side of it, and the box mid fold. At each width given, in the theme given (dark asserted):
     - nothing on the picture clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a knob;
     - tab 1: the hiker's knob is on the road at the drawn x; the strips are filled only over the walked stretch; every
       walked feature has its mark and no unwalked one does; the cause line's x and f′(x) are those of the drawn hiker,
       its words match the sign of f′ there (or name the feature the hiker stands on, with the right kind);
     - tab 2: the knob is on the drawn part it moves; the box's drawn base is (W − 2x) on the sheet's scale and its drawn
       sides x; the fence's drawn sides are x and 240 − 2x on one scale; the can's drawn height is 355/(πr²) on its
       scale; the number on the scene is the objective at the drawn size; the graph's point is (x, objective); the cause
       line's derivative is the derivative at the drawn size and says "= 0" only at the best size;
     - the road (tab 1) or the scene (tab 2) is the largest thing; the cause line at most two rows on a phone; no
       sideways scroll; no console errors; on a first visit one cue, whole, over nothing.
   --fit, --frames as in the other calc sweeps (frames: Walk across and a tap far along the road, every frame; Try every
   size and the box's fold, every frame).

     node scripts/tools-v2/calc-curve-analyzer-sweep.mjs [widths] [--dark] [--shots dir] [--fit] [--frames]  */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const o = await start(process.argv);
const KEYS = ['tk2c:apcalc-curve-analyzer', 'tk2h:apcalc-curve-analyzer', 'tk2h:apcalc-curve-analyzer-best', 'tk2t:apcalc-curve-analyzer'];
const PAGE = '/calculus/tools/curve-analyzer.html';
const PROBE = { scene: '.ca2-scene', labels: ['.ca2-labs text', '.ca2-svg .ca2-tick', '.ca2 .tk2-tag'], marks: ['.ca2 .tk2-dot'], cause: '.ca2 .tk2-cause' };

const agree = () => {
  const out = [], T = window.ApCalcCurveAnalyzer, st = T.st, G = T.G(), num = s => +String(s).replace(/−/g, '-');
  const sc = document.querySelector('.ca2-scene').getBoundingClientRect(), k = sc.width / G.W;
  const ce = document.querySelector('.ca2 .tk2-cause'), ct = ce.textContent.replace(/\s+/g, ' '), take = ce.classList.contains('is-take');
  if (st.tab === 'read') {
    const c = T.c(), x = st.xd, kn = T.Hk.knob.getBoundingClientRect(), kx = (kn.left + kn.width / 2 - sc.left) / k, ky = (kn.top + kn.height / 2 - sc.top) / k;
    if (Math.abs(kx - G.sx(x)) > 1.2 || Math.abs(ky - G.sy(c.f(x))) > 1.2) out.push('the hiker knob is off the road at the drawn x');
    const v1 = document.querySelector('.ca2-vis1'), vx0 = +v1.getAttribute('x'), vw = +v1.getAttribute('width');
    if (st.vis && (Math.abs(vx0 + 0.5 - G.sx(st.vis[0])) > 1.2 || Math.abs(vx0 + vw - 0.5 - G.sx(st.vis[1])) > 1.6)) out.push('the strips are not filled exactly over the walked stretch');
    const seen = T.feats().filter(f => st.vis && f.x >= st.vis[0] - 1e-9 && f.x <= st.vis[1] + 1e-9).length;
    const marks = document.querySelectorAll('.ca2-marks .ca2-flag, .ca2-marks .ca2-stone, .ca2-marks .ca2-bend').length;
    if (marks !== seen) out.push(marks + ' marks drawn, ' + seen + ' features walked');
    if (!take) {
      const near = T.feats().find(f => Math.abs(G.sx(f.x) - G.sx(x)) < 1.5);
      if (near) {
        if (near.type === 'crit' && near.kind === 'max' && !/relative maximum/.test(ct)) out.push('on a maximum but: ' + ct);
        if (near.type === 'crit' && near.kind === 'min' && !/relative minimum/.test(ct)) out.push('on a minimum but: ' + ct);
        if (near.type === 'crit' && near.kind === 'none' && !/no max or min/.test(ct)) out.push('on a flat spot but: ' + ct);
        if (near.type === 'infl' && !/inflection/.test(ct)) out.push('on an inflection point but: ' + ct);
      } else {
        const m = ct.match(/f′\(([-\d.−]+)\) = ([-\d.−]+)/);
        if (!m) out.push('no f′(x) in the cause line: ' + ct);
        else {
          if (Math.abs(num(m[1]) - x) > 0.0051) out.push('cause line x ' + m[1] + ', hiker at ' + x.toFixed(3));
          if (Math.abs(num(m[2]) - c.fp(num(m[1]))) > 0.0051 + Math.abs(c.fp(num(m[1]))) * 1e-3) out.push('cause line f′ ' + m[2] + ' vs ' + c.fp(num(m[1])).toFixed(3));
          const s = c.fp(x);
          if (s > 1e-9 && !/increasing/.test(ct)) out.push('f′ > 0 but: ' + ct);
          if (s < -1e-9 && !/decreasing/.test(ct)) out.push('f′ < 0 but: ' + ct);
          const p = c.fpp(x); if (p > 1e-9 && !/concave up/.test(ct)) out.push('f″ > 0 but: ' + ct); if (p < -1e-9 && !/concave down/.test(ct)) out.push('f″ < 0 but: ' + ct);
        }
      }
    }
  } else {
    const s = T.scene(), x = st.qd, S = T.S(), kn = T.Hb.knob.getBoundingClientRect(), kx = (kn.left + kn.width / 2 - sc.left) / k, ky = (kn.top + kn.height / 2 - sc.top) / k;
    if (Math.abs(kx - S.knobAt[0]) > 1.2 || Math.abs(ky - S.knobAt[1]) > 1.2) out.push('the knob is off its part');
    const pts = d => [...(d || '').matchAll(/([-\d.]+)[ ,]([-\d.]+)/g)].map(q => [+q[1], +q[2]]);
    if (s.id === 'box' && st.fold >= 1) {
      const cuts = document.querySelectorAll('.ca2-cut-sq'), cut = cuts[0];
      const side = +cuts[1].getAttribute('x') + +cuts[1].getAttribute('width') - +cuts[0].getAttribute('x'), kk = side / s.W;
      if (Math.abs(+cut.getAttribute('width') - x * kk) > 0.6) out.push('the cut square is not x on the sheet');
      const base = pts(document.querySelector('.ca2-face.is-base').getAttribute('d'));
      if (x < s.W / 2 - 0.01) { const bw = Math.abs(base[1][0] - base[0][0]); if (Math.abs(bw - (s.W - 2 * x) * kk) > 0.6) out.push('the box base is ' + (bw / kk).toFixed(2) + ' in, not ' + (s.W - 2 * x).toFixed(2)); }
      const fr = pts(document.querySelector('.ca2-face.is-front').getAttribute('d'));
      if (fr.length > 3 && x > 0.01) { const h = Math.abs(fr[0][1] - fr[3][1]); if (Math.abs(h - x * kk) > 0.6) out.push('the box sides are not x high'); }
    }
    if (s.id === 'fence') {
      const f = pts(document.querySelector('.ca2-field').getAttribute('d')), w = Math.abs(f[1][0] - f[0][0]), h = Math.abs(f[2][1] - f[1][1]);
      if (x > 0.5 && x < 119.5 && Math.abs(w / h - (240 - 2 * x) / x) > 0.02 * ((240 - 2 * x) / x) + 0.02) out.push('the field is not x by 240 − 2x');
    }
    if (s.id === 'can') { const cn = S.can, h = (cn.baseY - cn.top) / cn.k; if (Math.abs(h - 355 / (Math.PI * x * x)) > 0.05) out.push('the can is ' + h.toFixed(2) + ' cm tall, not ' + (355 / (Math.PI * x * x)).toFixed(2)); }
    const val = [...document.querySelectorAll('.ca2-labs text')].find(t => t.style.display !== 'none' && t.textContent.startsWith(s.sym + ' = '));
    if (!val) out.push('no ' + s.sym + ' on the scene'); else if (Math.abs(num(val.textContent.split(' = ')[1].replace(/,/g, '').split(' ')[0]) - s.obj(x)) > 0.51) out.push('the scene says ' + val.textContent + ', ' + s.sym + '(' + x + ') = ' + s.obj(x).toFixed(2));
    const pt = document.querySelector('.ca2-pt');
    if (Math.abs(+pt.getAttribute('cx') - G.gx(x)) > 0.6 || Math.abs(+pt.getAttribute('cy') - G.gy(s.obj(x))) > 0.6) out.push('the graph point is not at (x, ' + s.sym + ')');
    if (!take) {
      const best = Math.abs(G.gx(x) - G.gx(s.best)) < 0.75;
      if (best && !/′ = 0/.test(ct)) out.push('at the best size but: ' + ct);
      if (!best) { const m = ct.match(/′\(([-\d.−]+)\) = ([-\d.−]+)/); if (!m) out.push('no derivative in the cause line: ' + ct); else { const d = s.dobj(num(m[1]));   /* the derivative at the size as shown (review 2026-12-18) */ if (Math.abs(num(m[1]) - x) > (s.step < 1 ? 0.0051 : 0.51)) out.push('cause line size ' + m[1] + ', drawn at ' + x.toFixed(3)); if (Math.abs(num(m[2]) - d) > (Math.abs(d) < 10 ? 0.051 : 0.51)) out.push('cause line ' + m[2] + ' vs ' + d.toFixed(2)); if ((d > 0) !== /> 0/.test(ct)) out.push('the sign word is wrong: ' + ct); } }
    }
  }
  return out;
};

async function setState(page, s) {
  await page.evaluate(async s => {
    const T = window.ApCalcCurveAnalyzer, wait = ms => new Promise(r => setTimeout(r, ms));
    if (T.st.tab !== s.tab) { T.setTab(s.tab); await wait(80); }
    if (s.tab === 'read') {
      if (T.st.ci !== s.i) { T.setCurve(s.i); await wait(80); }
      const c = T.c(), f = T.feats();
      const x = s.at === 'a' ? c.dom[0] : s.at === 'b' ? c.dom[1] : s.at === 'mid' ? (f.length > 1 ? (f[0].x + f[1].x) / 2 : (c.dom[0] + c.dom[1]) / 2) : s.at === 'start' ? c.dom[0] + (c.dom[1] - c.dom[0]) * 0.3 : f[s.at].x;
      if (s.all) T.walkAll(); T.jump(x, !s.all);
    } else {
      if (T.st.si !== s.i) { T.setScene(s.i); await wait(80); }
      const sc = T.scene(), x = s.at === 'a' ? sc.dom[0] : s.at === 'b' ? sc.dom[1] : s.at === 'best' ? sc.best : s.at === 'lo' ? sc.best - (sc.best - sc.dom[0]) * 0.4 : s.at === 'hi' ? sc.best + (sc.dom[1] - sc.best) * 0.4 : sc.start;
      T.size(+x.toFixed(4) === +sc.best.toFixed(4) ? sc.best : Math.round(x / sc.step) * sc.step);
    }
  }, s);
  await page.waitForTimeout(80);
  await o.settle(page);
}
function states() {
  const s = [];
  for (let i = 0; i < 6; i++) {
    for (const at of ['start', 'a', 'b', 'mid']) s.push({ tab: 'read', i, at, n: `c${i}-${at}` });
    for (let j = 0; j < 4; j++) s.push({ tab: 'read', i, at: j, all: true, n: `c${i}-f${j}`, opt: true });
    s.push({ tab: 'read', i, at: 'mid', all: true, n: `c${i}-mid-all` });
  }
  for (let i = 0; i < 3; i++) for (const at of ['start', 'a', 'b', 'best', 'lo', 'hi']) s.push({ tab: 'best', i, at, n: `s${i}-${at}` });
  return s;
}

if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ca2-road' });
    for (const st of [{ tab: 'read', i: 0, at: 'start' }, { tab: 'best', i: 0, at: 'best' }, { tab: 'best', i: 2, at: 'best' }]) { await setState(page, st); const list = await page.evaluate(fitCheck, { scene: '.ca2-scene', top: '.ca2 .tk2-tabs', cause: '.ca2 .tk2-cause' }); o.report(w + 'x' + h, 'fit ' + st.tab + st.i, list.concat(errs)); }
    await ctx.close();
  }
  await o.end('curve-analyzer fit');
}

for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, cue: true, ready: '.ca2-road', wait: 1400, motion: true });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.ca2 .tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator('.ca2').screenshot({ path: join(o.SHOTS, `ca-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ca2-road' });
  const heights = new Set();
  for (const s of states()) {
    const ok = await page.evaluate(s => !(s.opt && typeof s.at === 'number' && s.at >= window.ApCalcCurveAnalyzer.curves[s.i] && false), s);
    if (s.opt) { const n = await page.evaluate(async s => { const T = window.ApCalcCurveAnalyzer; if (T.st.tab !== 'read') { T.setTab('read'); await new Promise(r => setTimeout(r, 80)); } if (T.st.ci !== s.i) { T.setCurve(s.i); await new Promise(r => setTimeout(r, 80)); } return T.feats().length; }, s); if (s.at >= n) continue; }
    await setState(page, s);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree);
    if (w <= 640) heights.add(r.ch);
    o.report(w, s.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && /start|best|mid-all/.test(s.n)) await page.locator('.ca2').screenshot({ path: join(o.SHOTS, `ca-${w}-${o.THEME}-${s.n}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const m = await o.open(w, h, PAGE, { keys: KEYS, ready: '.ca2-road', motion: true, wait: 1400 });
    const bad = await m.page.evaluate(async (src) => {
      const agreeF = new Function('return (' + src + ')()'), T = window.ApCalcCurveAnalyzer, out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); } };
      T.setCurve(0); await frames(100); T.player.start(); await frames(9000); T.player.stop();
      T.jump(T.c().dom[0], true); T.Hk.value(T.c().dom[1], true); await frames(900);
      T.setTab('best'); await frames(1200); T.player.start(); await frames(7500); T.player.stop();
      T.setScene(2); await frames(300); T.player.start(); await frames(7500); T.player.stop();
      T.setTab('read'); T.player.start(); await frames(400); document.querySelector('.ls-root [data-m="quiz"], .bt-mode[data-m="quiz"]').click(); await frames(200);
      if (T.player.playing()) out.push('Walk across still running in Test yourself');
      return [...new Set(out)];
    }, agree.toString());
    o.report(w, 'frames', bad.concat(m.errs.splice(0)));
    await m.ctx.close();
  }
  await ctx.close();
}
await o.end('curve-analyzer sweep');
