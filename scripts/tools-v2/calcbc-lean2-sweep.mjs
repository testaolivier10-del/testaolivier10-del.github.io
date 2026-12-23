/* Tools v2 layout and agreement sweep for the AP® Calculus BC lean round 2 (Series lab, Taylor lab, Euler and logistic;
   docs/tools-v2-calcbc-<tool>-brief.md). For one tool, at each width given, in the theme given (dark asserted), every
   tab and every item at its landmark values:
     - nothing on the picture clipped, no rendered text under 11 px, no two labels closer than 4 px, no label under a
       knob, no sideways scroll, the cause line at most two rows on a phone, no console errors;
     - the knob sits where the value is drawn;
     - every number in the cause line is the model's at the value as printed, worked from the printed numbers before it
       (series: S_N, the bound a_(N+1), the sum of |a_n|, the ratio limit from the printed x; Taylor: the fitted stretch
       from the polynomial drawn, the error and the bound at the printed x with error <= bound; Euler: the end value is
       the table's last row, the gap from the printed values; logistic: P, dP/dt from the printed P, the fish count);
     - the drawn thing agrees (the current column's top at S_N; the brackets at the fitted ends; the last leg ends at
       the table's last row; one fish per L/40);
     - on a first visit one cue, whole, over nothing.
   --frames: each tool's run with every frame checked; leaving for Test yourself mid run stops it.

     node scripts/tools-v2/calcbc-lean2-sweep.mjs <series-lab|taylor-lab|euler-logistic> [widths] [--dark] [--shots dir] [--frames] */
import { join } from 'node:path';
import { start, probe } from './calc-lean-lib.mjs';
const TOOL = process.argv[2];
const o = await start([process.argv[0], process.argv[1]].concat(process.argv.slice(3)));
const CFG = {
  'series-lab': { page: '/calculus-bc/tools/series-lab.html', key: 'apcalcbc-series-lab', root: '.sl2', hook: 'ApCalcBCSeriesLab' },
  'taylor-lab': { page: '/calculus-bc/tools/taylor-lab.html', key: 'apcalcbc-taylor-lab', root: '.tl2', hook: 'ApCalcBCTaylorLab' },
  'euler-logistic': { page: '/calculus-bc/tools/euler-logistic.html', key: 'apcalcbc-euler-logistic', root: '.el2', hook: 'ApCalcBCEuler' }
}[TOOL];
if (!CFG) { console.error('tool?'); process.exit(2); }
const KEYS = ['', '-x', '-c', '-t', '-start', '-sums', '-tests', '-power', '-fit', '-err', '-build', '-euler', '-logi'].map(s => CFG.key + s).flatMap(k => ['tk2c:' + k, 'tk2h:' + k, 'tk2t:' + k]);
const R = CFG.root, PROBE = { scene: R + '-scene', labels: [R + '-labs text'], marks: [R + ' .tk2-dot'], cause: R + ' .tk2-cause' };

const agree = (tool) => {
  const out = [], num = x => +String(x).replace(/−/g, '-').replace(/[^0-9.eE+-]/g, '');
  const rnd = (v, d) => { const p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-9) / p; return v < 0 ? -a : a; };
  const sc = document.querySelector('[class$="-scene"]'); if (!sc || !sc.offsetWidth) return [];
  const ce = document.querySelector('.tk2-cause'), take = ce.classList.contains('is-take');
  const pills = [...ce.querySelectorAll('.tk2-cz')].map(p => p.textContent);
  const knob = (H, x, y, n) => { if (H.el.hidden) return; const kx = parseFloat(H.knob ? H.knob.style.left : H.el.querySelector('.tk2-knob, .tk2-dot').style.left), ky = parseFloat(H.knob ? H.knob.style.top : H.el.querySelector('.tk2-knob, .tk2-dot').style.top); if (isFinite(kx) && (Math.abs(kx - x) > 1.5 || Math.abs(ky - y) > 1.5)) out.push(n + ' knob at ' + kx.toFixed(1) + ',' + ky.toFixed(1) + ' not ' + x.toFixed(1) + ',' + y.toFixed(1)); };
  const labs = [...document.querySelectorAll('[class$="-labs"] text')].filter(e => e.style.display !== 'none');
  if (take) return out;
  if (tool === 'series-lab') {
    const T = window.ApCalcBCSeriesLab, st = T.st, G = T.G();
    if (st.tab === 'sums') {
      const g = T.gal(), Z = T.sumsOf(g), i = st.idx, N = T.idxToN(i);
      if (Math.abs(st.idxd - i) > 1e-6) return out;
      const sv = pills[0].split(' = ').slice(1).join(' = '), gap = g.sum != null ? Z.S[i] - g.sum : 1;
      if (/within 10⁻¹² of/.test(sv)) { if (Math.abs(gap) >= 1e-12) out.push('S pill ' + sv + ' but the gap is ' + gap); }
      else if (/ [−+] /.test(sv)) { const m = /([−+]) ([\d.]+) × 10⁻([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(sv), e = m ? +m[3].split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') : 0, v = m ? +m[2] * Math.pow(10, -e) * (m[1] === '−' ? -1 : 1) : NaN; if (!(Math.abs(v - gap) <= Math.abs(gap) * 0.006) || Math.abs(gap) >= 1e-3) out.push('S pill ' + sv + ' vs gap ' + gap); }
      else { const sp = num(sv); if (Math.abs(sp - rnd(Z.S[i], 3)) > 1e-9) out.push('S pill ' + pills[0] + ' vs ' + Z.S[i]); if (g.sum != null && Math.abs(gap) < 1e-3) out.push('S printed as a number within 0.001 of the sum'); }
      const cur = labs.find(e => /^S(?:[₀₁₂₃₄₅₆₇₈₉]+|\()/.test(e.textContent));
      if (cur && cur.textContent.split('=').pop().trim() !== pills[0].split('=').pop().trim()) out.push('S label ' + cur.textContent + ' vs pill ' + pills[0]);
      const cc = document.querySelector('.sl2-curcol'); if (cc) { const top = +cc.getAttribute('y') + 2, want = Math.min(G.gr.b - (Z.S[i] - st.yrd[0]) / (st.yrd[1] - st.yrd[0]) * (G.gr.b - G.gr.t), G.gr.b - (0 - st.yrd[0]) / (st.yrd[1] - st.yrd[0]) * (G.gr.b - G.gr.t)); if (Math.abs(top - want) > 1) out.push('current column top ' + top + ' not at S'); }
      const bp = pills.find(p => /^\|S − S/.test(p)); if (bp) { const b = Math.abs(g.a(g.n0 + N)); const v = num(bp.split('≤').pop()); if (Math.abs(v - b) > 0.5 * Math.pow(10, Math.floor(Math.log10(b)) - 2) * 1.001 + 1e-12) out.push('bound ' + bp + ' vs ' + b); if (g.sum != null && Math.abs(g.sum - Z.S[i]) > b + 1e-12) out.push('the sum is outside the bound'); }
      const ap = pills.find(p => /^Σ\|aₙ\| = /.test(p)); if (ap && Math.abs(num(ap.split('=')[1].split(' climbs')[0]) - rnd(Z.A[i], 2)) > 1e-9) out.push('abs pill ' + ap + ' vs ' + Z.A[i]);
      knob(T.Kn, G.xi(i), G.trackY, 'terms');
    } else if (st.tab === 'tests') {
      const g = T.gal(), b = g.board[st.test][0], last = pills[pills.length - 1];
      const want = { works: /converge|diverge|absolute/, inc: /no conclusion|not absolute/, na: /does not apply|not geometric|no conclusion|not absolute/ }[b];
      if (!want.test(last)) out.push('test ' + st.test + ' (' + b + ') ends "' + last + '"');
      document.querySelectorAll('.sl2-chip').forEach(c => { const t = c.getAttribute('data-t'); if (!c.classList.contains('is-' + g.board[t][0])) out.push('chip ' + t + ' shows the wrong status'); });
    } else {
      const P = T.pow(), x = st.x; if (Math.abs(st.xd - x) > 1e-9) return out;
      knob(T.Hx, G.sx(x), G.lineY, 'x');
      const xp = num(pills[0].split('=')[1]); if (Math.abs(xp - x) > 0.0051) out.push('x pill ' + pills[0] + ' vs ' + x);
      const lp = pills.find(p => /^ratio limit .* = /.test(p));
      if (lp && P.R > 0 && isFinite(P.R)) { const L = num(lp.split('=').pop()), want = P.id === 'p5' ? xp * xp / 4 : Math.abs(xp - P.center) / P.R; if (Math.abs(L - rnd(want, 2)) > 1e-9) out.push('ratio limit ' + lp + ' not from the printed x (' + rnd(want, 2) + ')'); const conv = /< 1/.test(pills[2]); if (conv !== (want < 1)) out.push('verdict ' + pills[2] + ' for L = ' + want); }
    }
  }
  if (tool === 'taylor-lab') {
    const T = window.ApCalcBCTaylorLab, st = T.st, G = T.G(), F = T.F();
    if (st.tab === 'build') { const Rr = T.RECIPES.find(q => q.id === st.rid); if (st.rs && !pills.some(p => p.startsWith(Rr.names[st.rs] + ' ='))) out.push('build pill does not name ' + Rr.names[st.rs]); return out; }
    if (st.u < 1 || Math.abs(st.cd - st.c) > 1e-9) return out;
    if (st.tab === 'fit') {
      const Ft = T.fitOf(st.c, st.n), m = /^from (.+) to (.+)$/.exec(pills[2]), side = (t, v, e) => /edge/.test(t) ? e : Math.abs(num(t) - rnd(v, 2)) < 1e-9;
      if (m) { if (!side(m[1], Ft.a, Ft.edgeA) || !side(m[2], Ft.b, Ft.edgeB)) out.push('fit ' + pills[2] + ' vs ' + Ft.a + ', ' + Ft.b); const E = T.E(); if (E.fitNow && (Math.abs(E.fitNow.a - Ft.a) > 1e-9 || Math.abs(E.fitNow.b - Ft.b) > 1e-9)) out.push('brackets not at the fitted ends'); }
      // the stretch really is within 0.01 and stops at the first point that is not
      for (let k = 0; k <= 40; k++) { const x = Ft.a + (Ft.b - Ft.a) * k / 40; if (Math.abs(F.f(x) - T.Pn(st.c, st.n, x)) >= 0.0100001) { out.push('not within 0.01 at ' + x); break; } }
      if (pills[0] !== 'n = ' + st.n) out.push('n pill ' + pills[0]);
    } else {
      if (Math.abs(st.xd - st.x) > 1e-9) return out;
      knob(T.Hx, G.sx(st.x), G.gr.b, 'x');
      const x = num(pills[0].split('=')[1]), err = Math.abs(F.f(x) - T.Pn(st.c, st.n, x)), B = T.boundAt(st.c, st.n, x);
      const pe = T.s3v(pills[1].replace('error ', '')), pb = T.s3v(pills[2].replace(/^≤ \S+ bound /, ''));
      if (pills[1] !== 'error ' + T.s3(err)) out.push('error pill ' + pills[1] + ' vs ' + T.s3(err));
      if (pills[2].split(' bound ')[1] !== T.s3(B.b)) out.push('bound pill ' + pills[2] + ' vs ' + T.s3(B.b));
      if (err > B.b * (1 + 1e-12)) out.push('error above the bound at x = ' + x);
      if (pe > pb) out.push('printed error above the printed bound');
    }
    knob(T.Kn, T.trackX(st.n), G.trackY, 'n');
  }
  if (tool === 'euler-logistic') {
    const T = window.ApCalcBCEuler, st = T.st, G = T.G();
    if (st.tab === 'euler') {
      if (st.u < 1 || st.prog < T.STEPS[st.si]) return out;
      const Rr = T.run(st.si), last = Rr.rows[Rr.n], V = T.verdict(Rr);
      const ep = pills.find(p => /^y\(/.test(p)); if (!ep || num(ep.split('≈').pop()) !== +last.y.toFixed(4)) out.push('Euler pill ' + ep + ' vs ' + last.y);
      { const dp = pills.find(p => /Δx = /.test(p)); if (dp && Math.abs(num(dp.split('Δx = ')[1]) - Rr.h) > 1e-12) out.push('Δx printed ' + dp + ', worked with ' + Rr.h); }
      for (let i = 0; i < Rr.n; i++) { const a = Rr.rows[i], b = Rr.rows[i + 1]; if (Math.abs(rnd(a.y + a.dy, 4) - b.y) > 1e-9) out.push('row ' + (i + 1) + ' y is not y + Δy as printed'); if (Math.abs(rnd(a.m * Rr.h, 4) - a.dy) > 1e-9) out.push('Δy is not (dy/dx)Δx as printed'); }
      const gp = pills.find(p => / (below|above) true /.test(p)); if (gp) { const g2 = num(gp.split(' ')[0]), yT = num(gp.split('true ')[1]); if (Math.abs(g2 - rnd(Math.abs(yT - last.y), 3)) > 1e-9) out.push('gap ' + gp + ' not from the printed values'); if (Math.abs(yT - rnd(T.trueY(last.x), 3)) > 1e-9) out.push('true value ' + yT); if ((yT > last.y) !== / below /.test(gp)) out.push('below/above wrong'); }
      const legs = [...document.querySelectorAll('.el2-leg.is-new')], lg = legs[legs.length - 1]; if (lg && (Math.abs(+lg.getAttribute('x2') - G.sx(last.x)) > 0.2 || Math.abs(+lg.getAttribute('y2') - G.sy(last.y)) > 0.2)) out.push('the last leg does not end at the table\'s last row');
      const end = [...document.querySelectorAll('.el2-tc.is-end')].pop(); if (end && num(end.textContent) !== +last.y.toFixed(4)) out.push('table end ' + end.textContent);
      knob(T.Ks, T.stepX(st.si), G.trackY, 'steps');
      if (!/concave up → under|concave down → over|, concavity changes/.test(pills[pills.length - 1]) && V.ok) out.push('no over or under');
      if (V.up && !/under/.test(pills[pills.length - 1])) out.push('concave up but not under');
      if (V.dn && !/over/.test(pills[pills.length - 1])) out.push('concave down but not over');
    } else {
      if (Math.abs(st.td - st.t) > 1e-9) return out;
      const Lg = T.LG(), M = T.logi(), t = num(pills[0].split('=')[1]), P = Math.round(M.P(t)), pp = num(pills[1].split('=')[1]), r = num(pills[2].split('=')[1]);
      if (pp !== P) out.push('P pill ' + pills[1] + ' vs ' + P);
      if (Math.abs(r - rnd(Lg.k * pp * (1 - pp / Lg.L), 1)) > 1e-9) out.push('rate ' + pills[2] + ' not from the printed P');
      const fish = document.querySelectorAll('.el2-fish path').length; if (fish !== Math.min(70, Math.round(pp / (Lg.L / 40)))) out.push('fish ' + fish + ' for P = ' + pp);
      knob(T.Ht, G.tx(st.t), G.gP.b, 'time');
    }
  }
  return out;
};

async function states(page) {
  return page.evaluate(tool => {
    const s = [];
    if (tool === 'series-lab') { const M = window.ApCalcMath.seriesLab; M.GALLERY.forEach(g => [1, 4, 10, 25, 40, 42, 45].forEach(i => s.push({ tab: 'sums', item: g.id, at: i, n: 'sums-' + g.id + '-' + i }))); M.GALLERY.forEach(g => ['nth', 'geo', 'p', 'integral', 'direct', 'limit', 'ratio', 'alt'].forEach(t => s.push({ tab: 'tests', item: g.id, at: t, n: 'tests-' + g.id + '-' + t }))); M.POWER.forEach(P => { const xs = [P.view[0], P.center, P.view[1], P.center + (P.view[1] - P.view[0]) * 0.13]; if (isFinite(P.R) && P.R > 0) xs.push(P.center - P.R, P.center + P.R, P.center + P.R * 0.5, P.center - P.R * 1.2); xs.forEach((x, j) => s.push({ tab: 'power', item: P.id, at: x, n: 'power-' + P.id + '-' + j })); }); }
    if (tool === 'taylor-lab') { const TL = window.ApCalcMath.taylorLab, T = window.ApCalcBCTaylorLab; TL.FUNCS.forEach(f => [0, 1, 3, 6, 12].forEach(n => [0, f.centers[1]].forEach((c, j) => s.push({ tab: 'fit', item: f.id, at: { n, c }, n: 'fit-' + f.id + '-' + n + '-c' + j })))); TL.FUNCS.forEach(f => [2, 6].forEach(n => [0.5, 1, -1, 2.5, -2.5].forEach((dx, j) => s.push({ tab: 'err', item: f.id, at: { n, x: dx }, n: 'err-' + f.id + '-' + n + '-' + j })))); T.RECIPES.forEach(q => { for (let k = 0; k <= q.ops.length; k++) s.push({ tab: 'build', item: q.id, at: k, n: 'build-' + q.id + '-' + k }); }); }
    if (tool === 'euler-logistic') { const E = window.ApCalcMath.eulerLogistic, T = window.ApCalcBCEuler; E.GALLERY.forEach(d => [0, 1, 2, 3, 4].forEach(i => s.push({ tab: 'euler', item: d.id, at: i, n: 'euler-' + d.id + '-' + i }))); T.LOGI.forEach(q => [0, 0.25, 0.5, 0.75, 1].forEach(f => s.push({ tab: 'logi', item: q.id, at: f, n: 'logi-' + q.id + '-' + f }))); }
    return s;
  }, TOOL);
}
async function setState(page, x) {
  await page.evaluate(async ([tool, x, hook]) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), T = window[hook];
    if (T.st.tab !== x.tab) { T.setTab(x.tab); await wait(60); }
    if (tool === 'series-lab') { const cur = x.tab === 'power' ? T.st.pid : T.st.gid; if (cur !== x.item) { T.setItem(x.item); await wait(60); } if (x.tab === 'sums') T.at(x.at); else if (x.tab === 'tests') T.setTest(x.at); else T.atX(x.at); }
    if (tool === 'taylor-lab') { const cur = x.tab === 'build' ? T.st.rid : T.st.fid; if (cur !== x.item) { T.setItem(x.item); await wait(60); } if (x.tab === 'build') T.atStep(x.at); else { T.atN(x.at.n); if (x.tab === 'fit') T.atC(x.at.c); else T.atX(T.st.c + x.at.x); } T.settle(); }
    if (tool === 'euler-logistic') { const cur = x.tab === 'euler' ? T.st.did : T.st.lid; if (cur !== x.item) { T.setItem(x.item); await wait(60); } if (x.tab === 'euler') T.atSteps(x.at); else T.atT(Math.round(T.LG().T * x.at * 10) / 10); T.settle(); }
  }, [TOOL, x, CFG.hook]);
  await page.waitForTimeout(30); await o.settle(page); await page.waitForTimeout(40);
}
const ready = R + ' .tk2-cause .tk2-cz';
for (const w of o.WIDTHS) {
  const h = w <= 640 ? 844 : w <= 1024 ? 900 : 1000;
  {
    const { page, errs, ctx } = await o.open(w, h, CFG.page, { keys: [], cue: true, ready, wait: 900 });
    const r = await page.evaluate(probe, PROBE), cues = await page.evaluate(() => document.querySelectorAll('.tk2-cue').length);
    o.report(w, 'first-visit', r.out.concat(cues === 1 ? [] : ['cues on screen: ' + cues], errs));
    if (o.SHOTS) await page.locator(R).screenshot({ path: join(o.SHOTS, `${TOOL}-${w}-${o.THEME}-first.png`) });
    await ctx.close();
  }
  const { page, errs, ctx } = await o.open(w, h, CFG.page, { keys: KEYS, ready });
  const heights = new Set(); let shot = {};
  for (const x of await states(page)) {
    await setState(page, x);
    const r = await page.evaluate(probe, PROBE), a = await page.evaluate(agree, TOOL);
    if (w <= 640) heights.add(r.ch);
    if (process.env.SWEEP_TRACE) console.log('state', x.n);
    o.report(w, x.n, r.out.concat(a, errs.splice(0)));
    if (o.SHOTS && !shot[x.tab + x.item]) { shot[x.tab + x.item] = 1; await page.locator(R).screenshot({ path: join(o.SHOTS, `${TOOL}-${w}-${o.THEME}-${x.n}.png`) }); }
  }
  if (heights.size > 2) o.report(w, 'cause-height', ['the cause line changes height on a phone: ' + [...heights].join(', ')]);
  if (o.FRAMES) {
    const mm = await o.open(w, h, CFG.page, { keys: KEYS, ready, motion: true, wait: 900 });
    const bad = await mm.page.evaluate(async ([src, tool, hook]) => {
      const agreeF = new Function('t', 'return (' + src + ')(t)'), out = [], frames = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); out.push(...agreeF(tool)); } };
      const T = window[hook], key = (H, k) => { H.knob ? H.knob.focus() : H.input.focus(); (H.knob || H.input).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); };
      if (tool === 'series-lab') { T.setTab('sums'); for (const id of ['geo', 'altharm', 'harm']) { T.setItem(id); T.at(1); await frames(80); T.player.start(); await frames(2500); T.player.stop(); await frames(400); } T.setTab('power'); for (const id of ['p1', 'p5']) { T.setItem(id); key(T.Hx, 'Home'); await frames(300); key(T.Hx, 'End'); await frames(300); } T.setTab('sums'); T.player.start(); await frames(300); }
      if (tool === 'taylor-lab') { T.setTab('fit'); for (const id of ['exp', 'ln', 'geo']) { T.setItem(id); T.atN(0); await frames(80); T.player.start(); await frames(2600); T.player.stop(); await frames(400); } T.setTab('err'); key(T.Hx, 'End'); await frames(500); T.setTab('build'); T.setItem('ln1x'); T.opBtn.click(); await frames(900); T.opBtn.click(); await frames(900); T.setTab('fit'); T.player.start(); await frames(300); }
      if (tool === 'euler-logistic') { T.setTab('euler'); for (const id of ['x+y', 'x-y', '-x/y']) { T.setItem(id); T.atSteps(3); await frames(80); T.player.start(); await frames(2500); T.player.stop(); await frames(500); } T.setTab('logi'); for (const id of ['small', 'above']) { T.setItem(id); T.atT(0); T.player.start(); await frames(2000); T.player.stop(); await frames(500); } T.setTab('euler'); T.player.start(); await frames(300); }
      document.querySelector('.bt-mode[data-m="quiz"]') && document.querySelector('.bt-mode[data-m="quiz"]').click(); await frames(200);
      if (T.player.playing()) out.push('the run did not stop when Test yourself opened');
      return [...new Set(out)].slice(0, 12);
    }, [agree.toString(), TOOL, CFG.hook]);
    o.report(w, 'frames', bad.concat(mm.errs));
    await mm.ctx.close();
  }
  await ctx.close();
}
await o.end(TOOL);
