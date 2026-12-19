/* Tools v2 layout sweep for AP® Calculus AB Area and volume (docs/tools-v2-calc-area-volume-brief.md). Every region in
   every tab: the slice at both ends, a quarter, the middle and three quarters; Spin it about each axis direction the
   region allows, with the axis at its default, at both ends of its range and next to the region; the strips both ways
   where the region allows; Cross sections with each shape. At each width given, in the theme given (dark asserted):
     - nothing on the board clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a knob;
       the solid's words (drawn on its canvas) inside it and 4 px apart;
     - the slice knob sits on the board's edge at the drawn slice, the slat is drawn there from the bottom curve to the
       top one; the axis knob sits on the axis rod;
     - the cause line is the model's at the slice as printed, each number worked from the printed ones before it
       (top − bottom = strip; π(R² − r²); s², (√3/4)s², (π/8)s²), "disc" exactly when r prints as 0, and the solid's
       slice says the same word;
     - the board is the largest thing on the picture (tab 1) or as large as the solid; the cause line at most two rows on
       a phone, one height; no sideways scroll; no console errors; on a first visit one cue, whole, over nothing.
   --fit: the slice knob, the picture and the cause line in view together at the usual screens.
   --frames: Sweep across, Spin it and Build it in every region, every frame checked; leaving mid run stops it.

     node scripts/tools-v2/calc-area-volume-sweep.mjs [widths] [--dark] [--shots dir] [--fit] [--frames]  */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const o = await start(process.argv);
const KEYS = ['tk2c:apcalc-area-volume', 'tk2h:apcalc-area-volume', 'tk2h:apcalc-area-volume-axis', 'tk2t:apcalc-area-volume'];
const PAGE = '/calculus/tools/area-volume.html';
const PROBE = { scene: '.av2-scene', labels: ['.av2-labs text'], marks: ['.av2 .tk2-dot'], cause: '.av2 .tk2-cause' };

const agree = () => {
  const out = [], T = window.ApCalcAreaVolume, st = T.st, G = T.G(), reg = T.reg(), A = window.ApCalcMath.areaVolume, num = x => +String(x).replace(/−/g, '-').replace(/[^0-9.+-]/g, '');
  if (!G || !reg) return ['no layout'];
  if (!document.querySelector('.av2-scene').offsetWidth) return [];
  const box = document.querySelector('.av2-scene').getBoundingClientRect(), ud = st.ud, un = T.snapU(ud), V = T.vals(un), B = G.B, pl = G.pl;
  const kn = T.Hu.knob.getBoundingClientRect(), kx = kn.left + kn.width / 2 - box.left, ky = kn.top + kn.height / 2 - box.top;
  const wantK = reg.v === 'x' ? [B.x + G.sx(st.u), B.y + pl.b] : [B.x + pl.l, B.y + G.sy(st.u)];
  if (Math.abs(kx - wantK[0]) > 1.2 || Math.abs(ky - wantK[1]) > 1.2) out.push('the slice knob is off the board edge (' + kx.toFixed(1) + ',' + ky.toFixed(1) + ' vs ' + wantK.map(x => x.toFixed(1)) + ')');
  const sl = document.querySelector('.av2-slat'), x = +sl.getAttribute('x'), y = +sl.getAttribute('y'), w = +sl.getAttribute('width'), h = +sl.getAttribute('height');
  const top = A.hi(reg, ud), bot = A.lo(reg, ud);
  if (reg.v === 'x') { if (Math.abs(x + w / 2 - G.sx(ud)) > 1 || Math.abs(y - G.sy(top)) > 1 || (h > 2 && Math.abs(y + h - G.sy(bot)) > 1)) out.push('the slat is not from the bottom curve to the top one at the slice'); }
  else if (Math.abs(y + h / 2 - G.sy(ud)) > 1 || Math.abs(x - G.sx(bot)) > 1 || (w > 2 && Math.abs(x + w - G.sx(top)) > 1)) out.push('the slat is not from the left curve to the right one at the slice');
  if (st.tab === 'rev') {
    const ak = T.Hk.knob.getBoundingClientRect(), ax = ak.left + ak.width / 2 - box.left, ay = ak.top + ak.height / 2 - box.top;
    if (st.axDir === 'h' ? Math.abs(ay - (B.y + G.sy(st.k))) > 1.2 : Math.abs(ax - (B.x + G.sx(st.k))) > 1.2) out.push('the axis knob is off the rod');
    if (A.extent(reg)[0] < st.kd - 1e-9 && A.extent(reg)[1] > st.kd + 1e-9) out.push('the axis cuts through the region');
  }
  const ce = document.querySelector('.av2 .tk2-cause');
  if (!ce.classList.contains('is-take')) {
    const p = [...ce.querySelectorAll('.tk2-cz')].map(e => e.textContent);
    if (st.tab === 'area') {
      const u = num(p[0].split('=')[1]), mt = /^[a-z]+ ([−\d.]+) − [a-z]+ ([−\d.]+)$/.exec(p[1]), tb = mt ? [num(mt[1]), num(mt[2])] : [NaN, NaN], strip = num(p[2]);
      if (Math.abs(u - Math.round(un * 100) / 100) > 1e-9) out.push('cause slice ' + u + ' vs ' + un);
      if (Math.abs(tb[0] - V.tp) > 1e-9 || Math.abs(tb[1] - V.bp) > 1e-9) out.push('cause top/bottom ' + tb + ' vs ' + V.tp + ', ' + V.bp);
      if (Math.abs(strip - Math.round((tb[0] - tb[1]) * 100) / 100) > 1e-9) out.push('strip ' + strip + ' is not top − bottom as printed');
    } else if (st.tab === 'rev') {
      const m = /R = ([−\d.]+), r = ([−\d.]+)/.exec(p[0]), Rp = num(m[1]), rp = num(m[2]), ar = num(p[1].split('=').pop());
      if (Math.abs(Rp - V.Rp) > 1e-9 || Math.abs(rp - V.rp) > 1e-9) out.push('cause R, r ' + Rp + ', ' + rp + ' vs ' + V.Rp + ', ' + V.rp);
      if (Math.abs(ar - Math.round(Math.PI * (Rp * Rp - rp * rp) * 100) / 100) > 1e-9) out.push('slice area ' + ar + ' is not π(R² − r²) as printed');
      if (/disc/.test(p[1]) !== (rp === 0)) out.push('"disc" in the cause line while r = ' + rp);
      if (st.phi >= 2 * Math.PI - 1e-6) { const words = T.solid().labs().map(l => l[4]); if (!words.includes(rp === 0 ? 'disc' : 'washer')) out.push('the solid names its slice ' + words.filter(t => /disc|washer/.test(t)).join() + ' while r = ' + rp); }
    } else {
      const s = num(p[0].split('=')[1]), ar = num(p[1].split('=').pop()), f = { square: s * s, tri: Math.sqrt(3) / 4 * s * s, semi: Math.PI / 8 * s * s }[st.shape];
      if (Math.abs(s - V.sp) > 1e-9) out.push('cause side ' + s + ' vs ' + V.sp);
      if (Math.abs(ar - Math.round(f * 100) / 100) > 1e-9) out.push('slab area ' + ar + ' does not follow from s = ' + s);
    }
  }
  if (st.tab !== 'area') {
    const labs = T.solid().labs(), cv = document.querySelector('.av2-canvas'), cw = cv.clientWidth, chh = cv.clientHeight;
    labs.forEach((a, i) => { if (a[0] < 2 || a[2] > cw - 2 || a[1] < 2 || a[3] > chh - 2) out.push('the solid\'s word "' + a[4] + '" is clipped'); labs.slice(i + 1).forEach(b => { if (a[0] < b[2] + 4 && b[0] < a[2] + 4 && a[1] < b[3] + 4 && b[1] < a[3] + 4) out.push('the solid\'s words "' + a[4] + '" and "' + b[4] + '" are closer than 4 px'); }); });
    const bA = B.w * B.h, sA = G.S.w * G.S.h; if (bA < 0.8 * sA) out.push('the board is much smaller than the solid');
  }
  return out;
};
async function setState(page, x) {
  await page.evaluate(async x => {
    const T = window.ApCalcAreaVolume, wait = ms => new Promise(r => setTimeout(r, ms));
    if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(60); T.player.stop(); }
    if (T.st.rid !== x.rid) { T.setRegion(x.rid); await wait(60); }
    if (x.tab === 'rev') { if (x.dir && T.st.axDir !== x.dir) { T.dir(x.dir); await wait(40); } T.player.stop(); T.st.phi = 2 * Math.PI; T.st.spun = true; T.solid().sweep(2 * Math.PI); const ks = T.allowedK(T.st.axDir); if (x.k != null) T.axis(x.k === 'lo' ? ks[0] : x.k === 'hi' ? ks[ks.length - 1] : x.k === 'near' ? ks.reduce((b, k) => { const e = window.ApCalcMath.areaVolume.extent(T.reg()); const d = Math.min(Math.abs(k - e[0]), Math.abs(k - e[1])); return d < b[1] ? [k, d] : b; }, [ks[0], 1e9])[0] : x.k); }
    if (x.strips && T.st.tab !== 'rev') { const b = document.querySelector('.av2-strips [data-k="' + x.strips + '"]'); if (b && !b.closest('[hidden]')) { b.click(); await wait(40); } }
    if (x.shape) T.shape(x.shape);
    const r = T.reg(); T.at(T.snapU(r.a + (r.b - r.a) * x.f));
  }, x);
  await page.waitForTimeout(120); await o.settle(page);
}
function states() {
  const R = ['sqrt-sq', 'under-sqrt', 'para-line', 'cubic', 'cos-para', 'in-y'], s = [];
  for (const rid of R) {
    for (const f of [0, 0.25, 0.5, 0.75, 1]) s.push({ tab: 'area', rid, f, strips: 'x', n: `area-${rid}-${f}` });
    if (rid === 'sqrt-sq' || rid === 'under-sqrt') for (const f of [0.1, 0.5, 0.9]) s.push({ tab: 'area', rid, f, strips: 'y', n: `area-${rid}-y${f}` });
    for (const dir of ['h', 'v']) for (const k of ['def', 'lo', 'hi', 'near']) for (const f of k === 'def' ? [0, 0.3, 0.5, 1] : [0.5]) s.push({ tab: 'rev', rid, dir, k: k === 'def' ? null : k, f, n: `rev-${rid}-${dir}-${k}-${f}` });
    for (const shape of ['square', 'tri', 'semi']) for (const f of [0.2, 0.5]) s.push({ tab: 'cross', rid, shape, f, strips: 'x', n: `cross-${rid}-${shape}-${f}` });
  }
  return s;
}
if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.av2-labs text' });
    for (const x of [{ tab: 'area', rid: 'sqrt-sq', f: 0.5 }, { tab: 'rev', rid: 'sqrt-sq', dir: 'h', f: 0.5 }, { tab: 'cross', rid: 'para-line', shape: 'tri', f: 0.5 }]) { await setState(page, x); const list = await page.evaluate(fitCheck, { scene: '.av2-scene', top: '.av2 .tk2-tabs', cause: '.av2 .tk2-cause', control: '.av2-scene .tk2-knob' }); o.report(w + 'x' + h, 'fit ' + x.tab, list.concat(errs)); }
    await ctx.close();
  }
  await o.end('area-volume fit');
}
for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, cue: true, ready: '.av2-labs text', wait: 700 });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.av2 .tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator('.av2').screenshot({ path: join(o.SHOTS, `av-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, PAGE, { keys: KEYS, ready: '.av2-labs text' });
  const heights = new Set();
  for (const x of states()) {
    await setState(page, x);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree);
    if (w <= 640) heights.add(r.ch);
    o.report(w, x.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && /-0\.5$/.test(x.n) && /sqrt-sq|cubic|in-y/.test(x.n) && !/lo|hi|near|tri|semi/.test(x.n)) await page.locator('.av2').screenshot({ path: join(o.SHOTS, `av-${w}-${o.THEME}-${x.n}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const mm = await o.open(w, h, PAGE, { keys: KEYS, ready: '.av2-labs text', motion: true, wait: 900 });
    const bad = await mm.page.evaluate(async (src) => {
      const agreeF = new Function('return (' + src + ')()'), T = window.ApCalcAreaVolume, out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF()); } };
      for (const rid of ['sqrt-sq', 'cubic', 'in-y']) { T.setRegion(rid); for (const tab of ['area', 'rev', 'cross']) { T.setTab(tab); await frames(200); T.player.stop(); T.player.start(); await frames(tab === 'rev' ? 3200 : 4800); T.player.stop(); T.Hu.knob.focus(); for (let i = 0; i < 6; i++){ T.Hu.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await frames(60); } } T.setTab('area'); }
      T.setTab('rev'); T.player.start(); await frames(300); document.querySelector('.bt-mode[data-m="quiz"]').click(); await frames(200);
      if (T.player.playing()) out.push('a run still going in Test yourself');
      return [...new Set(out)];
    }, agree.toString());
    o.report(w, 'frames', bad.concat(mm.errs.splice(0)));
    await mm.ctx.close();
  }
  await ctx.close();
}
await o.end('area-volume sweep');
