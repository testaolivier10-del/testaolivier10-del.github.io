/* Tools v2 layout and agreement sweep for the AP® Calculus BC lean round 1 (Integration methods, Parametric motion,
   Polar lab; docs/tools-v2-calcbc-<tool>-brief.md). For one tool, at each width given, in the theme given (dark
   asserted), every tab and every item at its landmark values:
     - nothing on the picture clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a
       knob, no sideways scroll, the cause line at most two rows on a phone (one height), no console errors;
     - the knob sits where the value is drawn (the ring at θ, the time axis at t, the plot's corner at b, the ruler at
       x, the powers-of-ten axis at b);
     - every number in the cause line is the model's at the value as printed, worked from the printed numbers before
       it (polar: r, ½r², the area so far; parametric: x′, y′, the slope and speed from them, the distance and the trip
       meter; integration: uv, ∫v du and ∫u dv = uv − ∫v du, the exact pieces and their sum, the area so far);
     - the drawn thing agrees (the drone at (x(t), y(t)) with its velocity arrow ⟨x′, y′⟩ to scale; the stacked
       blocks end at f(x); the jet's tip at r(θ));
     - on a first visit one cue, whole, over nothing.
   --fit: the main control, the picture and the cause line in view together at the usual screens.
   --frames: each tool's run (Sweep, Fly, Grow, Paint, Split) with every frame checked; leaving for Test yourself mid
   run stops it.

     node scripts/tools-v2/calcbc-lean1-sweep.mjs <integration-methods|parametric-motion|polar-lab> [widths] [--dark] [--shots dir] [--fit] [--frames] */
import { join } from 'node:path';
import { start, probe, fitCheck, FIT_SIZES } from './calc-lean-lib.mjs';
const TOOL = process.argv[2];
const o = await start([process.argv[0], process.argv[1]].concat(process.argv.slice(3)));
const CFG = {
  'polar-lab': { page: '/calculus-bc/tools/polar-lab.html', key: 'apcalcbc-polar-lab', root: '.pl2', hook: 'ApCalcBCPolarLab' },
  'parametric-motion': { page: '/calculus-bc/tools/parametric-motion.html', key: 'apcalcbc-parametric-motion', root: '.pm2', hook: 'ApCalcBCParametric' },
  'integration-methods': { page: '/calculus-bc/tools/integration-methods.html', key: 'apcalcbc-integration-methods', root: '.im2', hook: 'ApCalcBCIntegration' }
}[TOOL];
if (!CFG) { console.error('tool?'); process.exit(2); }
const KEYS = [CFG.key, CFG.key + '-x', CFG.key + '-b', CFG.key + '-between', CFG.key + '-dist', CFG.key + '-pf', CFG.key + '-imp'].flatMap(k => ['tk2c:' + k, 'tk2h:' + k, 'tk2t:' + k]);
const R = CFG.root, PROBE = { scene: R + '-scene', labels: [R + '-labs text'], marks: [R + ' .tk2-dot'], cause: R + ' .tk2-cause' };

/* ---------------------------------------------------- agreement, in the page (one function per tool) */
const agree = (tool) => {
  const out = [], num = x => +String(x).replace(/−/g, '-').replace(/[^0-9.+-]/g, '');
  const rnd = (v, d) => { const p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; };
  const sc = document.querySelector('[class$="-scene"]'); if (!sc || !sc.offsetWidth) return [];
  const box = sc.getBoundingClientRect(), ce = document.querySelector('.tk2-cause'), take = ce.classList.contains('is-take');
  const pills = [...ce.querySelectorAll('.tk2-cz')].map(p => p.textContent);
  const knobAt = (H, x, y, n) => { if (H.el.hidden) return; const kx = parseFloat(H.knob.style.left), ky = parseFloat(H.knob.style.top); // its set position (the site's reduced-motion rule gives every transition 1e-5 s, so a rect read right after can lag a frame)
    if (Math.abs(kx - x) > 1.5 || Math.abs(ky - y) > 1.5) out.push(n + ' knob at ' + kx.toFixed(1) + ',' + ky.toFixed(1) + ' not ' + x.toFixed(1) + ',' + y.toFixed(1)); };
  if (tool === 'polar-lab') {
    const T = window.ApCalcBCPolarLab, G = T.G(), st = T.st, I = T.info(), PL = window.ApCalcMath.polarLab, it = I.it;
    knobAt(T.Ht, G.cx + G.ringR * Math.cos(st.th), G.cy - G.ringR * Math.sin(st.th), 'arm');
    const th = st.thd, F = PL.compiled(it.c), tip = document.querySelector('.pl2-tip'), r = F.r(th);
    const want = [G.cx + r * Math.cos(th) * G.k, G.cy - r * Math.sin(th) * G.k];
    if (Math.abs(+tip.getAttribute('cx') - want[0]) > 0.6 || Math.abs(+tip.getAttribute('cy') - want[1]) > 0.6) out.push('the tip is not at r(θ)');
    if (!take) {
      const t = T.snapTh(th); if (Math.abs(t - th) > 1e-9) return out;
      const area = PL.area(it.c, I.a, th), ap = rnd(area, 2);
      if (it.two) {
        const Rp = rnd(F.R(th), 2), rp = rnd(r, 2), m = /R = (\S+), r = (\S+)/.exec(pills[1]);
        if (!m || num(m[1]) !== Rp || num(m[2]) !== rp) out.push('R, r ' + pills[1] + ' vs ' + Rp + ', ' + rp);
        const sl = num(pills[2].split('=').pop()); if (Math.abs(sl - rnd((Rp * Rp - rp * rp) / 2, 2)) > 1e-9) out.push('strip ' + sl + ' not from the printed R and r');
      } else {
        const rp = rnd(r, 2); if (num(pills[1].split('=')[1]) !== rp) out.push('r ' + pills[1] + ' vs ' + rp);
        const sl = num(pills[2].split('=').pop()); if (Math.abs(sl - rnd(rp * rp / 2, 2)) > 1e-9) out.push('slice ' + sl + ' not ½r² of the printed r');
      }
      const a2 = num(pills[3].replace('area so far', '')); if (Math.abs(a2 - ap) > 1e-9) out.push('area so far ' + a2 + ' vs ' + ap);
      if (pills[0] !== 'θ = ' + T.thTxt(th)) out.push('θ pill ' + pills[0]);
      if (th > I.a + 0.05 && !(document.querySelector('.pl2-wet').getAttribute('d') || '').length) out.push('no watered lawn');
    }
  }
  if (tool === 'parametric-motion') {
    const T = window.ApCalcBCParametric, G = T.G(), st = T.st, p = T.pa(), I = T.info(), PM = window.ApCalcMath.parametricMotion;
    knobAt(T.Ht, G.st(st.t), G.axisY, 'time');
    const td = st.td, s = PM.at(p, td), dr = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector('.pm2-drone').getAttribute('transform') || '');
    if (!dr || Math.abs(+dr[1] - G.sx(s.x)) > 0.6 || Math.abs(+dr[2] - G.sy(s.y)) > 0.6) out.push('the drone is not at (x(t), y(t))');
    const d = document.querySelector('.pm2-arr.is-v').getAttribute('d') || '', kv = G.Lv / I.vmax, L = Math.hypot(s.vx, s.vy) * kv;
    if (L >= 5) { const mm = /^M([-\d.]+) ([-\d.]+)L[-\d.]+ [-\d.]+M([-\d.]+) ([-\d.]+)/.exec(d); if (!mm) out.push('no velocity arrow'); else { const dx = +mm[3] - +mm[1], dy = +mm[4] - +mm[2]; if (Math.abs(dx - s.vx * kv) > 0.8 || Math.abs(dy + s.vy * kv) > 0.8) out.push('the velocity arrow is not ⟨x′, y′⟩ to scale'); } }
    else if (d) out.push('an arrow drawn for a speed of ' + L.toFixed(1) + ' px');
    if (!take) {
      const t = T.snapT(td); if (Math.abs(t - td) > 1e-9) return out;
      const A = T.moment(td);
      if (st.tab === 'vel') {
        const m = /x′ = (\S+), y′ = (\S+)/.exec(pills[1]); if (!m) out.push('no components: ' + pills[1]);
        else { const xp = num(m[1]), yp = num(m[2]);
          if (A.state === 'move' && (xp !== rnd(s.vx, 2) || yp !== rnd(s.vy, 2))) out.push('components ' + xp + ', ' + yp + ' vs ' + rnd(s.vx, 2) + ', ' + rnd(s.vy, 2));
          if (/^dy\/dx = -?[\d.]+$/.test(pills[2].replace('−', '-'))) { const sl = num(pills[2].split('=').pop()); if (Math.abs(sl - rnd(yp / xp, 2)) > 1e-9) out.push('slope ' + sl + ' not from the printed parts'); }
          const sp = num(pills[3]); if (Math.abs(sp - rnd(Math.hypot(xp, yp), 2)) > 1e-9) out.push('speed ' + sp + ' not from the printed parts'); }
      } else {
        const dist = rnd(PM.distTo(p, td), 2), a1 = num(pills[1].split('=').pop()), d1 = num(pills[2]);
        if (a1 !== dist || d1 !== dist) out.push('area ' + a1 + ', distance ' + d1 + ' vs ' + dist);
        const trip = [...document.querySelectorAll('.pm2-labs text')].find(e => e.style.display !== 'none' && /^trip /.test(e.textContent));
        if (trip && num(trip.textContent) !== dist) out.push('trip meter ' + trip.textContent + ' vs ' + dist);
      }
    }
  }
  if (tool === 'integration-methods') {
    const T = window.ApCalcBCIntegration, G = T.G(), st = T.st, IM = window.ApCalcMath.integrationMethods;
    if (st.tab === 'parts') {
      const g = IM.parts(st.pid), b = st.b; knobAt(T.Hb, G.sv(g.v(b)), G.su(g.u(b)), 'corner');
      if (!take && Math.abs(T.snapB(st.bd) - st.bd) < 1e-9) {
        const uv = rnd(g.u(b) * g.v(b), 2), udv = g.F(b) - g.F(g.a), vdu = rnd(g.u(b) * g.v(b) - udv, 2);
        const p1 = num(pills[1].split('=').pop()), p2 = num(pills[2].split('=').pop()), p3 = num(pills[3].split('=').pop());
        if (p1 !== uv || p2 !== vdu || Math.abs(p3 - rnd(uv - vdu, 2)) > 1e-9) out.push('parts ' + pills.join(' | ') + ' vs ' + uv + ', ' + vdu);
        if (Math.abs(p3 - udv) > 0.0151) out.push('∫u dv printed ' + p3 + ', true ' + udv.toFixed(4));
      }
    } else if (st.tab === 'pf') {
      const g = IM.pfOf(st.fid), x = st.x; knobAt(T.Hx, G.sx(x), G.axisY, 'x');
      const f = (g.c * x + g.d) / ((x - g.p) * (x - g.q)), fp = v => { const s = String(v).replace('−', '-').split('/'); return s.length > 1 ? +s[0] / +s[1] : +s[0]; };
      if (!take && st.split > 0.99 && Math.abs(st.xd - x) < 1e-9) {
        const v1 = fp(pills[1].split('=').pop().trim()), v2 = fp(pills[2].split('=').pop().trim()), vf = fp(pills[3].split('=').pop().trim());
        if (Math.abs(v1 - g.A / (x - g.p)) > 1e-9 || Math.abs(v2 - g.B / (x - g.q)) > 1e-9 || Math.abs(vf - f) > 1e-9) out.push('pieces ' + pills.join(' | '));
        const b2 = document.querySelector('.im2-bar.is-2'), y1 = +b2.getAttribute('y'), h = +b2.getAttribute('height'), top = Math.abs(f) <= 5.5 ? G.sy(f) : null;
        if (top != null && h > 0.5 && Math.min(Math.abs(y1 - top), Math.abs(y1 + h - top)) > 0.8) out.push('the blocks do not end at f(x)');
      }
    } else {
      const g = IM.improper(st.iid), s = st.s; knobAt(T.Hs, G.ss(s), G.axisY, 'b');
      if (!take && Math.abs(st.sd - s) < 1e-9) { const A = T.impAt(s), v = num(pills[1].split('=').pop()); if (Math.abs(v - A.ap) > 1e-9 || Math.abs(v - IM.partial(g, A.b)) > 0.006) out.push('area ' + v + ' vs ' + IM.partial(g, A.b)); }
    }
  }
  return out;
};

/* ---------------------------------------------------- states */
async function states(page) {
  return page.evaluate(tool => {
    const s = [];
    if (tool === 'polar-lab') { const T = window.ApCalcBCPolarLab; ['sweep', 'between'].forEach(tab => T.ITEMS[tab].forEach(it => [0, 'open', 0.25, 0.5, 0.75, 1].forEach(at => s.push({ tab, item: it.key, at, n: it.key + '-' + at })))); }
    if (tool === 'parametric-motion') { const T = window.ApCalcBCParametric, PM = window.ApCalcMath.parametricMotion; ['vel', 'dist'].forEach(tab => T.ids.forEach(id => { [0, 'open', 0.25, 0.5, 0.75, 1].forEach(at => s.push({ tab, item: id, at, n: tab + '-' + id + '-' + at })); if (tab === 'vel') { const S = PM.special(PM.PATHS[id]); [...S.vert, ...S.horiz, ...S.stop].forEach((z, i) => s.push({ tab, item: id, at: 'z' + z, n: 'vel-' + id + '-special' + i })); } })); }
    if (tool === 'integration-methods') { const IM = window.ApCalcMath.integrationMethods; IM.PARTS.forEach(g => [0, 'open', 0.5, 1].forEach(at => s.push({ tab: 'parts', item: g.id, at, n: 'parts-' + g.id + '-' + at }))); IM.PF.forEach(g => [0, 'open', 0.3, 0.6, 1].forEach(at => s.push({ tab: 'pf', item: g.id, at, n: 'pf-' + g.id + '-' + at }))); IM.IMPROPER.forEach(g => [0, 'open', 1, 2.5, 4].forEach(at => s.push({ tab: 'imp', item: g.id, at, n: 'imp-' + g.id + '-' + at }))); }
    return s;
  }, TOOL);
}
async function setState(page, x) {
  await page.evaluate(async ([tool, x]) => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    if (tool === 'polar-lab') { const T = window.ApCalcBCPolarLab; if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(60); } if (T.st.key !== x.item) { T.setItem(x.item); await wait(60); } const I = T.info(); if (x.at !== 'open') T.at(T.snapTh(I.a + x.at * (I.b - I.a))); else T.settle(); }
    if (tool === 'parametric-motion') { const T = window.ApCalcBCParametric; if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(60); } if (T.st.id !== x.item) { T.setPath(x.item); await wait(60); } const p = T.pa(); if (String(x.at).startsWith('z')) T.at(T.snapT(+x.at.slice(1))); else if (x.at !== 'open') T.at(T.snapT(p.t[0] + x.at * (p.t[1] - p.t[0]))); else T.settle(); }
    if (tool === 'integration-methods') {
      const T = window.ApCalcBCIntegration, IM = window.ApCalcMath.integrationMethods; if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(60); }
      const cur = x.tab === 'parts' ? T.st.pid : x.tab === 'pf' ? T.st.fid : T.st.iid; if (cur !== x.item) { T.setPick(x.item); await wait(60); }
      if (x.tab === 'pf') T.splitNow(1);
      if (x.at === 'open') return;
      if (x.tab === 'parts') { const g = IM.parts(x.item); T.atB(T.snapB(g.b[0] + x.at * (g.b[1] - g.b[0]))); }
      else if (x.tab === 'pf') { const g = IM.pfOf(x.item), lo = Math.min(g.p, g.q) - 2.5, hi = Math.max(g.p, g.q) + 2.5; T.atX(T.snapX(lo + 0.25 + x.at * (hi - lo - 0.5))); }
      else T.atS(T.snapS(x.at));
    }
  }, [TOOL, x]);
  await page.waitForTimeout(30); await o.settle(page); await page.waitForTimeout(40);
}
const ready = R + '-labs text';
if (o.FIT) {
  for (const [w, h] of FIT_SIZES) {
    const { page, errs, ctx } = await o.open(w, h, CFG.page, { keys: KEYS, ready });
    const all = await states(page), seen = new Set();
    for (const x of all) { if (seen.has(x.tab) || x.at !== 'open') continue; seen.add(x.tab); await setState(page, x); const list = await page.evaluate(fitCheck, { scene: R + '-scene', top: R + ' .tk2-tabs, ' + R + ' .tk2-head', cause: R + ' .tk2-cause', control: R + ' .tk2-handle:not([hidden]) .tk2-knob' }); o.report(w + 'x' + h, 'fit ' + x.tab, list.concat(errs)); }
    await ctx.close();
  }
  await o.end(TOOL + ' fit');
}
for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, CFG.page, { keys: [], cue: true, ready, wait: 800 });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator(R).screenshot({ path: join(o.SHOTS, `${TOOL}-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, CFG.page, { keys: KEYS, ready });
  const heights = new Set();
  for (const x of await states(page)) {
    await setState(page, x);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree, TOOL);
    if (w <= 640) heights.add(r.ch);
    o.report(w, x.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && x.at === 0.5) await page.locator(R).screenshot({ path: join(o.SHOTS, `${TOOL}-${w}-${o.THEME}-${x.n}.png`) });
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const mm = await o.open(w, h, CFG.page, { keys: KEYS, ready, motion: true, wait: 900 });
    const bad = await mm.page.evaluate(async ([src, tool]) => {
      const agreeF = new Function('t', 'return (' + src + ')(t)'), out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF(tool)); } };
      if (tool === 'polar-lab') { const T = window.ApCalcBCPolarLab; for (const tab of ['sweep', 'between']) { T.setTab(tab); for (const it of T.ITEMS[tab].slice(0, 4)) { T.setItem(it.key); await frames(100); T.player.start(); await frames(2200); T.player.stop(); T.Ht.knob.focus(); T.Ht.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })); await frames(500); } } T.player.start(); await frames(300); }
      if (tool === 'parametric-motion') { const T = window.ApCalcBCParametric; for (const tab of ['vel', 'dist']) { T.setTab(tab); for (const id of T.ids) { T.setPath(id); await frames(100); T.player.start(); await frames(1800); T.player.stop(); T.Ht.knob.focus(); T.Ht.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })); await frames(500); } } T.player.start(); await frames(300); }
      if (tool === 'integration-methods') { const T = window.ApCalcBCIntegration; T.setTab('parts'); for (const id of ['xex', 'lnx', 'x2ex']) { T.setPick(id); await frames(100); T.player.start(); await frames(1800); T.player.stop(); } T.setTab('pf'); for (const id of ['a', 'b']) { T.setPick(id); await frames(1300); T.splitB.click(); await frames(1300); T.splitB.click(); await frames(1300); } T.setTab('imp'); for (const id of ['p2', 'p1', 'z2']) { T.setPick(id); await frames(100); T.player.start(); await frames(1800); T.player.stop(); } T.player.start(); await frames(300); }
      document.querySelector('.bt-mode[data-m="quiz"]').click(); await frames(200);
      const T2 = window[{ 'polar-lab': 'ApCalcBCPolarLab', 'parametric-motion': 'ApCalcBCParametric', 'integration-methods': 'ApCalcBCIntegration' }[tool]];
      if (T2.player.playing()) out.push('the run still going in Test yourself');
      return [...new Set(out)];
    }, [agree.toString(), TOOL]);
    o.report(w, 'frames', bad.concat(mm.errs.splice(0)));
    await mm.ctx.close();
  }
  await ctx.close();
}
await o.end(TOOL + ' sweep');
