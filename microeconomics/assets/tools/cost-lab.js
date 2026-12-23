/* Cost lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-cost-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit). Explore draws a bakery and its
   cost graphs in dollars and loaves with ApMicroTools.draw from one production function, so the rack heights, the
   table, the card, the dots and the curves all agree; Test yourself is ApMicroTools.drill on ApMicroMath.costLab
   (tools/math/cost-lab.js), graph steps graded by ApMicroGrade.graph.

   EXPLORE, three tabs, one stage:
     Hire bakers    drag the bakers knob (0 to 8): each baker walks in and their rack fills with the loaves they add
                    (marginal product, rising then falling at the one oven); the row lands on MC, AVC, ATC and AFC,
                    each solid up to the output reached; MC crosses AVC and ATC at their marked minimums.
     Total cost     the same bakery with TC, TVC and TFC; the last baker's step on TC (ΔQ across, ΔTC up) is MC.
     Change a cost  the rent sign (a fixed cost) and the flour sacks (a cost per loaf) are knobs: which curves move,
                    the old ones faint with subscript 1.
   TEST YOURSELF: ApMicroTools.drill with the model's kinds; record ids cost-lab:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, CL = M && M.costLab, G = window.ApMicroGraph, GR = window.ApMicroGrade;
  var app = document.getElementById('app');
  if(!T || !CL || !G || !app) return;
  if(CL.stub){ app.innerHTML = '<p class="mic-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc;

  T.mount('cost-lab', function(app, data){
    T.kit2(app, { slug: 'cost-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ explore (tools v2) */
  /* The firm (teaching values, said in "?"): a bakery with one oven. Output Q(L) = L (60 + 9L - L^2) / 2 loaves a day
     with L bakers (0, 34, 74, 117, 160, 200, 234, 259, 272), so marginal product rises then falls. Each baker earns
     $100 a day; rent is a fixed cost (default $150 a day); flour and packaging are a cost per loaf (default $0).
     The table rows come from it, and so do the curves: continuous in L, TVC = wL + mQ, MC = w / MP(L) + m,
     AVC = wL / Q + m, ATC = AVC + F / Q, AFC = F / Q. So MC meets AVC and ATC exactly at their lowest points, every
     row's AVC, ATC and AFC sit exactly on their curves, and each row's MC (the change in TC over the change in Q, for
     the rise to that row) sits on the MC curve where it has that height, inside the row's quantities. */
  var WAGE = 100, F0 = 150, LMAX = 8;
  function Qc(L){ return L * (60 + 9 * L - L * L) / 2; }
  function MPc(L){ return (60 + 18 * L - 3 * L * L) / 2; }
  function rows(F, m){
    var out = [];
    for(var L = 0; L <= LMAX; L++){
      var q = Qc(L), tvc = WAGE * L + m * q, tc = F + tvc, r = { L: L, q: q, tfc: F, tvc: tvc, tc: tc };
      if(L){ var p = out[L - 1]; r.mp = q - p.q; r.mc = (tc - p.tc) / (q - p.q); r.afc = F / q; r.avc = tvc / q; r.atc = tc / q;
        // where the MC curve has the row's height: MP(L*) = the row's MP, L* inside (L - 1, L)
        var c = 2 * r.mp - 60, d = Math.sqrt(324 - 12 * c), a1 = (18 - d) / 6, a2 = (18 + d) / 6; r.lmc = a1 > L - 1 - 1e-9 && a1 < L + 1e-9 ? a1 : a2; r.qmc = Qc(r.lmc); }
      out.push(r);
    }
    return out;
  }
  function curveAt(L, F, m){ var q = Qc(L); return { q: q, mc: WAGE / MPc(L) + m, avc: WAGE * L / q + m, atc: WAGE * L / q + m + F / q, afc: F / q, tc: F + WAGE * L + m * q, tvc: WAGE * L + m * q }; }
  function minOf(key, F, m){ var lo = 0.5, hi = LMAX; for(var i = 0; i < 80; i++){ var a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if(curveAt(a, F, m)[key] < curveAt(b, F, m)[key]) hi = b; else lo = a; } var L = (lo + hi) / 2; return { L: L, q: Qc(L), v: curveAt(L, F, m)[key] }; }
  function niceTop(v){ var c = [4, 5, 6, 8, 10, 12, 14, 16, 20]; for(var i = 0; i < c.length; i++) if(v <= c[i] - 0.25) return c[i]; return 24; }
  function usd(v, d){ var s = (Math.round(v * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d)).toFixed(d == null ? 2 : d); return '$' + Number(s).toLocaleString('en-US', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d }); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  /* PURE-BEGIN: words and scales that must agree with the curves (review fixes M3, M4, M5, 2026-12-23); no DOM, so
     scripts/test/apmicro-tool-micro1-depth.test.mjs runs this block as it is. */
  /* Which way each curve moved from rent F0 and flour $0, read from the change itself: MC and AVC by m, AFC by
     (F - F0) / Q, ATC by m + (F - F0) / Q. When a lower rent and a flour cost pull ATC opposite ways, ATC falls below
     the output where they cancel, Q = (F0 - F) / m, and rises above it; "most outputs" is judged over the outputs
     the bakers make (the first baker's 34 loaves to the eighth's 272). */
  function costDirs(F, m){
    var dF = Math.abs(F - F0) > 0.5 ? F - F0 : 0, dm = m > 0.004 ? m : 0, out = { up: [], down: [], stay: [], atc: null, qx: null };
    if(!dF && !dm) return out;
    (dm ? out.up : out.stay).push('MC', 'AVC');
    var q1 = Qc(1), q8 = Qc(LMAX);
    if(dF >= 0 || !dm) out.atc = dF > 0 || dm ? 'up' : 'down';
    else { var qx = -dF / dm; out.qx = qx; out.atc = qx >= q8 ? 'down' : qx <= q1 ? 'up' : ((qx - q1) / (q8 - q1) >= 0.5 ? 'mostly down' : 'mostly up'); }
    if(out.atc === 'up') out.up.push('ATC'); else if(out.atc === 'down') out.down.push('ATC');
    (dF > 0 ? out.up : dF < 0 ? out.down : out.stay).push('AFC');
    return out;
  }
  function listAnd(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  /* the card's second line on Change a cost */
  function costCard(F, m){
    var d = costDirs(F, m), p = [];
    if(!d.up.length && !d.down.length && !d.atc) return 'Change the rent or the flour';
    if(d.up.length) p.push('Up: ' + d.up.join(', '));
    if(d.down.length) p.push((p.length ? 'down: ' : 'Down: ') + d.down.join(', '));
    if(d.atc === 'mostly down' || d.atc === 'mostly up') p.push('ATC shifts ' + d.atc.replace('mostly ', '') + ' at most outputs');
    if(d.stay.length) p.push(listAnd(d.stay) + (d.stay.length > 1 ? ' stay' : ' stays'));
    return p.join(' · ');
  }
  /* the cause line's words for the same change */
  function costCause(F, m, short){
    var d = costDirs(F, m), p = [];
    if(d.up.length) p.push(listAnd(d.up) + ' up');
    if(d.down.length) p.push(listAnd(d.down) + ' down');
    if(d.atc === 'mostly down' || d.atc === 'mostly up') p.push('ATC ' + d.atc.replace('mostly ', '') + ' at most outputs' + (short ? '' : (d.atc === 'mostly down' ? ', up past ' : ', down below ') + Math.round(d.qx) + ' loaves'));
    if(d.stay.length) p.push(listAnd(d.stay) + (d.stay.length > 1 ? ' stay' : ' stays'));
    return p;
  }
  /* Hire bakers: where this row's MC stands against AVC and ATC. The first baker's MC equals AVC because both start
     from zero output, not because AVC is at its lowest. */
  function rowTail(n, r){
    if(n === 1) return 'First baker: MC = AVC, both from zero';
    return r.mc < r.avc - 0.004 ? 'MC below AVC: AVC falling' : r.mc > r.avc + 0.004 ? (r.mc < r.atc - 0.004 ? 'MC above AVC, below ATC' : 'MC above ATC: both rising') : 'MC = AVC: AVC at its lowest';
  }
  /* the top of the price axis for a tab: per loaf on Hire and Change, total dollars on Total cost */
  function topOf(tab, F, m){ var R = rows(F, m), mx = 0; if(tab === 'total') return Math.max(400, Math.ceil(R[LMAX].tc / 200) * 200); R.slice(1).forEach(function(r){ mx = Math.max(mx, r.mc, r.atc); }); return niceTop(mx); }
  /* PURE-END */
  var ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'hire', mode: 'explore', L: 3, sL: 3, F: F0, m: 0, sF: F0, sm: 0, top: 8, stop: 8 };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['hire', 'total', 'change'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    if(st.tab === 'change'){ st.L = st.sL = LMAX; }
    st.top = st.stop = topOf(st.tab, st.F, st.m);
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'clx';
    var tabs = K.tabs({ label: 'Cost lab', value: st.tab, big: true, items: [{ value: 'hire', label: 'Hire bakers', short: 'Hire' }, { value: 'total', label: 'Total cost', short: 'Totals' }, { value: 'change', label: 'Change a cost', short: 'Change' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { hire: 'MC falls then rises, and cuts AVC and ATC at their lowest', total: 'MC is how steeply total cost climbs', change: 'A fixed cost moves ATC; a per-loaf cost moves MC too' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'clx-scene';
    sceneBox.innerHTML = '<svg class="clx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cost lab" data-ls-text="keep"><defs><pattern id="clx-loaves" width="12" height="7" patternUnits="userSpaceOnUse"><rect class="clx-lp-bg" width="12" height="7"/><ellipse class="clx-lp" cx="6" cy="3.6" rx="5" ry="2.7"/><path class="clx-lp-cut" d="M4 2.6l1 1.6M6.5 2.4l1 1.6"/></pattern></defs><g class="clx-f"></g><g class="clx-g"></g></svg><div class="clx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gF = svg.querySelector('.clx-f'), gG = svg.querySelector('.clx-g'), fade = sceneBox.querySelector('.clx-fade');
    var layer = K.layer(sceneBox);
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'clx-reset'; resetB.textContent = 'Back to rent $150, flour $0'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'clx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec clx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 0; return clamp(window.innerHeight - (sc.top + window.scrollY) - 92, 430, 700); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), t = st.tab;
      if(g.phone){
        var fh = t === 'change' ? 196 : 176;
        g.fac = { x0: 8, y0: 6, x1: W - 8, y1: fh };
        g.track = { x0: 52, x1: W - 40, y: fh - 22 };
        var pw = W - 100, ph = Math.min(pw * 0.92, 290);
        g.plot = { x: 54, y: fh + 34, w: pw, h: ph };
        var y = g.plot.y + ph + 48;
        g.card = { x0: 10, y0: y, x1: W - 10, y1: y + (t === 'change' ? 50 : 66) };
        g.H = g.card.y1 + 6;
        return g;
      }
      var sw = Math.min(520, W * 0.4);
      g.fac = { x0: 12, y0: 8, x1: 12 + sw, y1: H - (t === 'change' ? 84 : 112) };
      g.track = { x0: g.fac.x0 + 64, x1: g.fac.x1 - 40, y: g.fac.y1 - 26 };
      g.card = { x0: g.fac.x0, y0: g.fac.y1 + 10, x1: g.fac.x1, y1: H - 6 };
      var gx0 = g.fac.x1 + 76, gw = Math.min(W - gx0 - 40, (H - 90) * 1.3);
      g.plot = { x: gx0 + Math.max(0, (W - gx0 - 40 - gw) / 2), y: 34, w: gw, h: H - 34 - 58 };
      g.H = H;
      return g;
    }
    function mapNow(){ if(!Gm) return null; return D.map(Gm.plot, st.tab === 'total' ? { x0: 0, x1: 290, y0: 0, y1: st.stop } : { x0: 0, x1: 290, y0: 0, y1: st.stop }); }

    /* ---------------------------------------------------- the knobs */
    var kL = K.drag(layer, { key: 'apmicro-clx-staff', label: 'Bakers: drag to hire or let go one at a time', min: 0, max: LMAX, step: 1, value: st.L, track: [0, 0, 1, 0],
      valuetext: function(v){ var R = rows(st.F, st.m)[v]; return v + (v === 1 ? ' baker, ' : ' bakers, ') + R.q + ' loaves a day' + (v ? '; the last baker adds ' + R.mp : ''); },
      tag: function(v){ return v + (v === 1 ? ' baker' : ' bakers'); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('staff'); st.L = v; ease(); }, onEnd: function(){ paint(); } });
    var kF = K.drag(layer, { key: 'apmicro-clx-rent', label: 'Rent, a fixed cost: drag from $50 to $300 a day', min: 50, max: 300, step: 10, value: st.F, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'Rent $' + v + ' a day'; },
      onInput: function(v){ hideCue(true); tourDid('rent'); st.F = v; ease(); }, onEnd: function(){ paint(); } });
    var kM = K.drag(layer, { key: 'apmicro-clx-flour', label: 'Flour and packaging, a cost per loaf: drag from $0 to $1.00', min: 0, max: 1, step: 0.1, value: st.m, chip: false, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'Flour $' + v.toFixed(2) + ' a loaf'; },
      onInput: function(v){ hideCue(true); tourDid('flour'); st.m = Math.round(v * 10) / 10; ease(); }, onEnd: function(){ paint(); } });
    var CUES = {
      hire: K.cue(layer, { key: 'apmicro-clx', text: 'Drag to hire bakers', side: 'right', at: function(){ return Gm ? (Gm.phone ? [Gm.plot.x + 12, Gm.plot.y + 8] : [Gm.track.x0 + (Gm.track.x1 - Gm.track.x0) * st.sL / LMAX + 24, Gm.track.y + 2]) : [0, 0]; } }),
      total: K.cue(layer, { key: 'apmicro-clx-total', text: 'Drag to hire bakers', side: 'right', at: function(){ return Gm ? (Gm.phone ? [Gm.plot.x + Gm.plot.w * 0.08, Gm.plot.y + 8] : [Gm.track.x0 + (Gm.track.x1 - Gm.track.x0) * st.sL / LMAX + 24, Gm.track.y + 2]) : [0, 0]; } }),
      change: K.cue(layer, { key: 'apmicro-clx-change', text: 'Drag the rent', side: 'right', at: function(){ var r = Gm && Gm.rent; return r ? [r.x0 + (r.x1 - r.x0) * (st.sF - 50) / 250 + 24, r.y + 4] : [0, 0]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    resetB.addEventListener('click', function(){ hideCue(true); st.F = F0; st.m = 0; kF.value(F0); kM.value(0); ease(); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour();
      if(v === 'change'){ st.L = LMAX; kL.value(LMAX); }
      snap();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); CUES[v].show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function topFor(F, m){ return topOf(st.tab, F, m); }
    function snap(){ st.sL = st.L; st.sF = st.F; st.sm = st.m; st.top = st.stop = topFor(st.F, st.m); }
    function ease(){
      st.top = topFor(st.F, st.m);
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(k, tk, rate, lin, tol){ var d = st[tk] - st[k]; if(Math.abs(d) < tol){ st[k] = st[tk]; return; } moving = true; st[k] += d * Math.min(1, rate * dt) + Math.sign(d) * Math.min(Math.abs(d), lin * dt); }
        go('sL', 'L', 0, 2.6, 0.01); go('sF', 'F', 9, 40, 0.3); go('sm', 'm', 9, 0.3, 0.003); go('stop', 'top', 8, 2, 0.01);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return st.sL === st.L && st.sF === st.F && st.sm === st.m && st.stop === st.top; }

    /* ---------------------------------------------------- the bakery */
    var famCache = { k: '', s: '' };
    function bakery(C, sL, R, B){
      var ph = Gm.phone, W = C.x1 - C.x0, H = C.y1 - C.y0, s = '', fy = C.y1 - (ph ? 42 : 56), k = ph ? 0.72 : clamp(H / 360, 0.85, 1.25);
      // the building: wall, floor, a door on the left, the one oven on the right
      var key = [C.x0, C.y0, C.x1, C.y1, ph, st.tab].join(',');
      if(famCache.k !== key){
        var w = '';
        w += '<rect class="clx-wall" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(W) + '" height="' + D.r1(fy - C.y0) + '" rx="12"/>';
        w += '<rect class="clx-floor" x="' + D.r1(C.x0) + '" y="' + D.r1(fy) + '" width="' + D.r1(W) + '" height="' + D.r1(C.y1 - fy) + '"/>';
        var dw = 30 * k, dh = 62 * k; w += '<rect class="clx-door" x="' + D.r1(C.x0 + 10) + '" y="' + D.r1(fy - dh) + '" width="' + D.r1(dw) + '" height="' + D.r1(dh) + '" rx="3"/><circle class="clx-knob" cx="' + D.r1(C.x0 + 10 + dw - 6) + '" cy="' + D.r1(fy - dh / 2) + '" r="2"/>';
        var ow = 74 * k, oh = 92 * k, ox = C.x1 - ow - 10, oy = fy - oh;
        w += '<rect class="clx-oven" x="' + D.r1(ox) + '" y="' + D.r1(oy) + '" width="' + D.r1(ow) + '" height="' + D.r1(oh) + '" rx="6"/><rect class="clx-ovdoor" x="' + D.r1(ox + 8 * k) + '" y="' + D.r1(oy + oh * 0.36) + '" width="' + D.r1(ow - 16 * k) + '" height="' + D.r1(oh * 0.4) + '" rx="4"/><rect class="clx-fire" x="' + D.r1(ox + 14 * k) + '" y="' + D.r1(oy + oh * 0.62) + '" width="' + D.r1(ow - 28 * k) + '" height="' + D.r1(oh * 0.1) + '" rx="2"/><rect class="clx-flue" x="' + D.r1(ox + ow * 0.4) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(ow * 0.2) + '" height="' + D.r1(oy - C.y0) + '"/>';
        w += D.text(ox + ow / 2, oy + oh * 0.24, 'Oven', { cls: 'clx-ovt', anchor: 'middle', fs: ph ? 11 : 12.5 });
        famCache = { k: key, s: w };
      }
      s += famCache.s;
      var x0 = C.x0 + 52 * k, x1 = C.x1 - 96 * k, step = (x1 - x0) / LMAX, topRoom = st.tab === 'change' ? (ph ? 96 : 150) : (ph ? 22 : 40), rackMax = Math.max(24, fy - C.y0 - 40 * k - topRoom);
      // each baker at a station, with a rack of the loaves they add (height to scale: marginal product)
      for(var i = 1; i <= LMAX; i++){
        var p = clamp(sL - (i - 1), 0, 1); if(p <= 0) continue;
        var walk = clamp(p / 0.55, 0, 1), grow = clamp((p - 0.45) / 0.55, 0, 1), sx = x0 + (i - 0.5) * step, bx = C.x0 + 24 + (sx - C.x0 - 24) * walk;
        var mp = R[i].mp, hk = ph ? 0.9 : k * 1.45, rh = rackMax * mp / 43 * grow, rw = Math.min(step * 0.6, 30 * k), ry = fy - 40 * hk - rh;
        if(grow > 0){ s += '<rect class="clx-rack" x="' + D.r1(sx - rw / 2) + '" y="' + D.r1(ry) + '" width="' + D.r1(rw) + '" height="' + D.r1(rh) + '" fill="url(#clx-loaves)"/><rect class="clx-rackf" x="' + D.r1(sx - rw / 2) + '" y="' + D.r1(ry) + '" width="' + D.r1(rw) + '" height="' + D.r1(rh) + '"/>'; }
        if(grow >= 0.999 && st.tab !== 'change') s += D.text(sx, ry - 5, '+' + mp, { cls: 'clx-mp' + (i === st.L ? ' is-last' : ''), anchor: 'middle', fs: ph ? 11 : 12.5 }, B);
        // the baker: apron and hat
        s += '<g class="clx-baker' + (i === Math.round(st.L) && p >= 1 ? ' is-last' : '') + '"><circle class="clx-head" cx="' + D.r1(bx) + '" cy="' + D.r1(fy - 27 * hk) + '" r="' + D.r1(4.6 * hk) + '"/><path class="clx-hat" d="M' + D.r1(bx - 5 * hk) + ' ' + D.r1(fy - 31 * hk) + 'h' + D.r1(10 * hk) + 'v-5a3 3 0 0 0 -10 0z"/><path class="clx-body" d="M' + D.r1(bx - 6 * hk) + ' ' + D.r1(fy) + 'v' + D.r1(-14 * hk) + 'a6 6 0 0 1 ' + D.r1(12 * hk) + ' 0v' + D.r1(14 * hk) + 'z"/><rect class="clx-apron" x="' + D.r1(bx - 3.5 * hk) + '" y="' + D.r1(fy - 17 * hk) + '" width="' + D.r1(7 * hk) + '" height="' + D.r1(16 * hk) + '" rx="1.5"/></g>';
      }
      return s;
    }

    /* ---------------------------------------------------- paint */
    var lastF = null, lastG = null, curveCache = { k: '', d: null };
    function curvesFor(F, m, top){
      var key = [F, m, top, Gm.plot.x, Gm.plot.w, Gm.plot.h, st.tab].join(',');
      if(curveCache.k === key) return curveCache.d;
      var M = mapNow(), out = { mc: [], avc: [], atc: [], afc: [], tc: [], tvc: [] };
      for(var L = 0.25; L <= LMAX + 1e-9; L += 0.05){ var c = curveAt(L, F, m); ['mc', 'avc', 'atc', 'afc', 'tc', 'tvc'].forEach(function(k){ out[k].push([c.q, c[k], L]); }); }
      curveCache = { k: key, d: out };
      return out;
    }
    function clipPath(M, pts, uptoQ){ var top = M.d.y1, d = '', pen = false; for(var i = 0; i < pts.length; i++){ var p = pts[i]; if(uptoQ != null && p[0] > uptoQ + 1e-9) break; if(p[1] > top || p[1] < 0){ pen = false; continue; } d += (pen ? 'L' : 'M') + D.r1(M.X(p[0])) + ' ' + D.r1(M.Y(p[1])); pen = true; } return d; }
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], f = '', g = '', M = mapNow(), Li = Math.round(st.sL), done = Math.floor(st.sL + 1e-6), R = rows(st.sF, st.sm), rest = settled();
      kL.hide(t === 'change'); kF.hide(t !== 'change'); kM.hide(t !== 'change'); resetB.hidden = t !== 'change';
      f += bakery(Gm.fac, t === 'change' ? LMAX : st.sL, R, B);
      if(t === 'change') f += costProps(Gm.fac, B);
      // the staff track's ends
      if(t !== 'change'){ var T0 = Gm.track; f += D.text(T0.x0 - 12, T0.y + 5, '0', { cls: 'clx-tick', anchor: 'end', fs: 12 }) + D.text(T0.x1 + 12, T0.y + 5, '8', { cls: 'clx-tick', anchor: 'start', fs: 12 }); kL.place([T0.x0, T0.y, T0.x1, T0.y]); }
      var r = t === 'total' ? paintTotal(M, R, done, B, rest) : paintUnit(M, R, t === 'change' ? LMAX : done, B, rest);
      g += r.g;
      if(f !== lastF){ lastF = f; gF.innerHTML = f; } if(g !== lastG){ lastG = g; gG.innerHTML = g; }
      svg.setAttribute('aria-label', r.label);
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function costProps(C, B){
      // the rent sign on the wall and the sacks of flour by the oven, each with its knob's track under it
      var ph = Gm.phone, s = '', fs = ph ? 11.5 : 13, W = C.x1 - C.x0;
      var rx = C.x0 + (ph ? 54 : 66), ry = C.y0 + (ph ? 12 : 18), rw = ph ? 98 : 124, rh = ph ? 26 : 32;
      s += '<rect class="clx-sign" x="' + D.r1(rx) + '" y="' + D.r1(ry) + '" width="' + D.r1(rw) + '" height="' + D.r1(rh) + '" rx="4"/>' + D.text(rx + rw / 2, ry + rh / 2 + fs * 0.36, 'Rent ' + usd(st.sF, 0) + '/day', { cls: 'clx-signt', anchor: 'middle', fs: fs, w: 900 }, B);
      // the flour: its price over a row of ten sacks, one filled for each 10 cents a loaf
      var sx = C.x0 + W * (ph ? 0.56 : 0.55), sk = ph ? 0.8 : 1, nS = Math.round(st.sm * 10);
      s += D.text(sx, ry + rh / 2 + fs * 0.36, 'Flour ' + usd(st.sm) + '/loaf', { cls: 'clx-signt is-flour', fs: fs, w: 900 }, B);
      for(var i = 0; i < 10; i++){ var x = sx + i * 13 * sk, y = ry + rh + 4; s += '<rect class="clx-sack' + (i < nS ? ' is-on' : '') + '" x="' + D.r1(x) + '" y="' + D.r1(y) + '" width="' + D.r1(10.5 * sk) + '" height="' + D.r1(13 * sk) + '" rx="3"/>'; }
      return s;
    }
    function lab(M, B, txt, sub, pts, cls, lim){
      // a curve's name at the last point of it that is drawn, then nearby spots along it
      var vis = pts.filter(function(p){ return p[1] <= M.d.y1 && p[1] >= 0; }); if(!vis.length) return '';
      var e = vis[vis.length - 1], cands = [[M.X(e[0]) + 6, M.Y(e[1]) + 5, 'start'], [M.X(e[0]) + 6, M.Y(e[1]) - 9, 'start'], [M.X(e[0]) + 6, M.Y(e[1]) + 18, 'start']];
      [0.94, 0.88, 0.8, 0.7, 0.6, 0.5, 0.4].forEach(function(f){ var q = vis[Math.floor((vis.length - 1) * f)]; cands.push([M.X(q[0]) + 8, M.Y(q[1]) - 9, 'start'], [M.X(q[0]) - 8, M.Y(q[1]) - 9, 'end'], [M.X(q[0]) + 8, M.Y(q[1]) + 19, 'start'], [M.X(q[0]) - 8, M.Y(q[1]) + 19, 'end']); });
      return D.place(cands, txt, { cls: cls, fs: 14, sub: sub }, B, lim);
    }
    function dot(M, q, v, cls, rr){ return v > M.d.y1 ? '' : '<circle class="clx-dot ' + cls + '" cx="' + D.r1(M.X(q)) + '" cy="' + D.r1(M.Y(v)) + '" r="' + (rr || 4) + '"/>'; }
    function paintUnit(M, R, n, B, rest){
      var t = st.tab, g = '', cv = curvesFor(st.sF, st.sm, st.stop), upto = n ? R[n].q : 0, lim = [M.r.x + 2, M.r.y - 6, Math.min(Gm.W - 4, M.r.x + M.r.w + 60), M.r.y + M.r.h - 2];
      var yt = []; var stp = st.stop > 12 ? 4 : st.stop > 8 ? 2 : 1; for(var y = 0; y <= st.stop + 1e-9; y += stp) yt.push(y);
      g += D.axes(M, { xt: [0, 50, 100, 150, 200, 250], yt: yt, fy: function(v){ return '$' + v; }, xTitle: 'Loaves a day', yTitle: 'Cost per loaf' }, B);
      var changed = t === 'change' && (Math.abs(st.sF - F0) > 0.5 || st.sm > 0.004);
      if(changed){ var c0 = curvesFor(F0, 0, st.stop); curveCache.k = ''; ['afc', 'avc', 'atc', 'mc'].forEach(function(k){ if(k === 'afc' || (k === 'atc') || st.sm > 0.004) g += '<path class="clx-c is-' + k + ' is-old" d="' + clipPath(M, c0[k]) + '"/>'; }); cv = curvesFor(st.sF, st.sm, st.stop); }
      ['afc', 'avc', 'atc', 'mc'].forEach(function(k){
        if(t === 'hire'){ g += '<path class="clx-c is-' + k + ' is-faint" d="' + clipPath(M, cv[k]) + '"/>'; if(n) g += '<path class="clx-c is-' + k + '" d="' + clipPath(M, cv[k], upto + 0.01) + '"/>'; }
        else g += '<path class="clx-c is-' + k + '" d="' + clipPath(M, cv[k]) + '"/>';
      });
      // the lowest points of AVC and ATC, where MC crosses them
      var mv = minOf('avc', st.sF, st.sm), ma = minOf('atc', st.sF, st.sm);
      g += '<circle class="clx-min" cx="' + D.r1(M.X(mv.q)) + '" cy="' + D.r1(M.Y(mv.v)) + '" r="6.5"/><circle class="clx-min" cx="' + D.r1(M.X(ma.q)) + '" cy="' + D.r1(M.Y(ma.v)) + '" r="6.5"/>';
      // the rows hired so far: AVC, ATC and AFC at each row's output, MC where the curve has the row's value
      for(var i = 1; i <= n; i++){ var r = R[i], big = t === 'hire' && i === n ? 5.5 : 3.6; g += dot(M, r.q, r.afc, 'is-afc', big) + dot(M, r.q, r.avc, 'is-avc', big) + dot(M, r.q, r.atc, 'is-atc', big) + dot(M, r.qmc, r.mc, 'is-mc', big); }
      // labels: the curves first, then the minimums
      var sub = changed ? '2' : '';
      g += lab(M, B, 'MC', sub, cv.mc, 'clx-l is-mc', lim) + lab(M, B, 'ATC', sub, cv.atc, 'clx-l is-atc', lim) + lab(M, B, 'AVC', sub, cv.avc, 'clx-l is-avc', lim) + lab(M, B, 'AFC', sub, cv.afc, 'clx-l is-afc', lim);
      B.push([M.X(mv.q) - 7, M.Y(mv.v) - 7, M.X(mv.q) + 7, M.Y(mv.v) + 7], [M.X(ma.q) - 7, M.Y(ma.v) - 7, M.X(ma.q) + 7, M.Y(ma.v) + 7]);
      function around(q, v){ var x = M.X(q), y = M.Y(v); return [[x, y + 24, 'middle'], [x - 10, y - 12, 'end'], [x, y - 14, 'middle'], [x + 10, y + 22, 'start'], [x - 10, y + 22, 'end'], [x, y + 38, 'middle'], [x - 10, y + 36, 'end'], [x, y - 28, 'middle'], [x + 12, y - 14, 'start'], [x - 14, y - 30, 'end'], [x, y + 54, 'middle'], [x - 14, y + 52, 'end'], [x - 40, y + 30, 'end'], [x, y - 44, 'middle']]; }
      g += D.place(around(mv.q, mv.v), 'min AVC', { cls: 'clx-l2 is-avc', fs: 12 }, B, lim);
      g += D.place(around(ma.q, ma.v).slice(1).concat([around(ma.q, ma.v)[0]]), 'min ATC', { cls: 'clx-l2 is-atc', fs: 12 }, B, lim);
      if(changed){ var c1 = curvesFor(F0, 0, st.stop); curveCache.k = ''; g += lab(M, B, 'ATC', '1', c1.atc, 'clx-l is-atc is-old', lim); if(Math.abs(st.sF - F0) > 0.5) g += lab(M, B, 'AFC', '1', c1.afc, 'clx-l is-afc is-old', lim); if(st.sm > 0.004){ g += lab(M, B, 'MC', '1', c1.mc, 'clx-l is-mc is-old', lim) + lab(M, B, 'AVC', '1', c1.avc, 'clx-l is-avc is-old', lim); } curvesFor(st.sF, st.sm, st.stop); }
      // the card: this row's numbers (Hire), or what moved (Change)
      var c = Gm.card, cf = Gm.phone ? 12 : 13.5, lh = Math.round(cf * 1.42 + (Gm.phone ? 5 : 7)), x = c.x0 + 12, y0 = c.y0 + cf + 8, s = '<rect class="clx-card" x="' + D.r1(c.x0) + '" y="' + D.r1(c.y0) + '" width="' + D.r1(c.x1 - c.x0) + '" height="' + D.r1(c.y1 - c.y0) + '" rx="12"/>';
      if(t === 'hire'){
        if(!n) s += D.text(x, y0, 'No bakers yet: no loaves, so no cost per loaf.', { cls: 'clx-ct', fs: cf, w: 750 }) + D.text(x, y0 + lh, 'Rent ' + usd(st.sF, 0) + ' a day is paid anyway (fixed cost).', { cls: 'clx-ct', fs: cf, w: 700 });
        else {
          var r1 = R[n];
          var L1 = 'The ' + ORD[n] + ' baker adds ' + r1.mp + ' loaves (MP): ' + r1.q + ' a day', L2 = 'MC = $' + (WAGE + st.sm * r1.mp).toFixed(0) + ' ÷ ' + r1.mp + ' = ' + usd(r1.mc), L3 = 'AVC ' + usd(r1.avc) + ' · ATC ' + usd(r1.atc) + ' · AFC ' + usd(r1.afc);
          if(Gm.phone){ s += D.text(x, y0, L1, { cls: 'clx-ct', fs: cf, w: 750 }) + D.text(x, y0 + lh, L2 + ' · ' + 'AVC ' + usd(r1.avc), { cls: 'clx-ct is-mc', fs: cf, w: 800 }) + D.text(x, y0 + 2 * lh, 'ATC ' + usd(r1.atc) + ' · AFC ' + usd(r1.afc), { cls: 'clx-ct', fs: cf, w: 700 }); }
          else { s += D.text(x, y0, L1, { cls: 'clx-ct', fs: cf, w: 800 }) + D.text(x, y0 + lh, L2 + ' (the change in cost ÷ the change in loaves)', { cls: 'clx-ct is-mc', fs: cf, w: 800 }) + D.text(x, y0 + 2 * lh, L3, { cls: 'clx-ct', fs: cf, w: 700 }); }
        }
      } else {
        s += D.text(x, y0, 'Rent ' + usd(st.sF, 0) + ' a day · flour ' + usd(st.sm) + ' a loaf', { cls: 'clx-ct', fs: cf, w: 800 });
        s += D.text(x, y0 + lh, costCard(st.F, st.m), { cls: 'clx-ct is-mc', fs: cf, w: 800 });
      }
      g += s;
      causeUnit(R, n, rest);
      return { g: g, label: t === 'hire' ? (n + ' bakers make ' + R[n].q + ' loaves a day' + (n ? '; marginal cost ' + usd(R[n].mc) + ', average variable cost ' + usd(R[n].avc) + ', average total cost ' + usd(R[n].atc) : '') + '. MC crosses AVC and ATC at their lowest points.') : 'Rent ' + usd(st.sF, 0) + ', flour ' + usd(st.sm) + ' a loaf: the cost curves.' };
    }
    function causeUnit(R, n, rest){
      if(!rest){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone;
      if(st.tab === 'change'){
        var fc = Math.abs(st.F - F0) > 0.5, mc = st.m > 0.004;
        if(!fc && !mc){ cause.set([{ t: 'Rent $150, flour $0', role: 'muted' }, { t: 'drag the rent or the flour', role: 'muted' }]); return; }
        var parts = [];
        // on a phone the change is one part and the crossing point is left to the card and the curves, so the line keeps to two rows
        if(ph && fc && mc) parts.push({ t: 'Rent ' + usd(st.F, 0) + ', flour ' + usd(st.m), role: 'atc' });
        else { if(fc) parts.push({ t: 'Rent ' + (st.F > F0 ? 'up' : 'down') + ' to ' + usd(st.F, 0), role: 'atc' }); if(mc) parts.push({ t: 'flour ' + usd(st.m) + '/loaf', role: 'mc' }); }
        costCause(st.F, st.m, ph).forEach(function(t){ parts.push({ t: t, role: /^(MC|AVC)/.test(t) ? 'mc' : 'atc' }); });
        cause.set(parts); live.textContent = cause.text(); return;
      }
      if(!n){ cause.set([{ t: 'No bakers', role: 'muted' }, { t: 'drag to hire', role: 'muted' }]); return; }
      var r = R[n], prev = n > 1 ? R[n - 1] : null, rising = prev && r.mp < prev.mp, flat = prev && r.mp === prev.mp;
      var tail = rowTail(n, r);
      if(st.tab === 'total'){ cause.set([{ t: (ph ? '' : 'Baker ') + n + ': +' + r.mp + ' loaves', role: 'mp' }, { t: 'TC +$' + (r.tc - R[n - 1].tc).toFixed(0), role: 'tc' }, { t: 'slope ' + usd(r.mc) + ' a loaf = MC', role: 'mc' }]); live.textContent = cause.text(); return; }
      cause.set([{ t: (ph ? '' : 'Baker ') + n + ': +' + r.mp + ' loaves', role: 'mp' }, { t: 'MC ' + usd(r.mc) + (prev ? (rising ? ' (rising)' : flat ? ' (same)' : ' (falling)') : ''), role: 'mc' }, { t: tail, role: 'avc' }]);
      live.textContent = cause.text();
    }
    function paintTotal(M, R, n, B, rest){
      var g = '', cv = curvesFor(st.sF, st.sm, st.stop), lim = [M.r.x + 2, M.r.y - 6, Math.min(Gm.W - 4, M.r.x + M.r.w + 60), M.r.y + M.r.h - 2], yt = [];
      for(var y = 0; y <= st.stop + 1e-9; y += 200) yt.push(y);
      g += D.axes(M, { xt: [0, 50, 100, 150, 200, 250], yt: yt, fy: function(v){ return '$' + v; }, xTitle: 'Loaves a day', yTitle: 'Total cost a day' }, B);
      // TFC flat, TVC from zero, TC = TVC + TFC: the gap between TC and TVC is the rent at every output
      g += '<path class="clx-c is-tfc" d="M' + D.r1(M.X(0)) + ' ' + D.r1(M.Y(st.sF)) + 'H' + D.r1(M.X(280)) + '"/>';
      g += '<path class="clx-c is-tvc" d="M' + D.r1(M.X(0)) + ' ' + D.r1(M.Y(0)) + clipPath(M, cv.tvc).replace(/^M/, 'L') + '"/><path class="clx-c is-tc" d="M' + D.r1(M.X(0)) + ' ' + D.r1(M.Y(st.sF)) + clipPath(M, cv.tc).replace(/^M/, 'L') + '"/>';
      for(var i = 0; i <= n; i++){ var r = R[i]; g += dot(M, r.q, r.tc, 'is-tc', i === n ? 5.5 : 3.6) + dot(M, r.q, r.tvc, 'is-tvc', i === n ? 5 : 3.2); }
      // the step of the last baker on TC: across by the change in loaves, up by the change in cost
      if(n){ var a = R[n - 1], b = R[n];
        g += '<path class="clx-step" d="M' + D.r1(M.X(a.q)) + ' ' + D.r1(M.Y(a.tc)) + 'H' + D.r1(M.X(b.q)) + 'V' + D.r1(M.Y(b.tc)) + '"/>';
        B.push([M.X(a.q) - 4, M.Y(b.tc) - 4, M.X(b.q) + 4, M.Y(a.tc) + 4]);
        g += D.place([[(M.X(a.q) + M.X(b.q)) / 2, M.Y(a.tc) + 17, 'middle'], [M.X(b.q) + 8, M.Y(a.tc) + 16, 'start']], 'ΔQ ' + b.mp, { cls: 'clx-l2 is-mp', fs: 12 }, B, lim);
        g += D.place([[M.X(b.q) + 8, (M.Y(a.tc) + M.Y(b.tc)) / 2 + 5, 'start'], [M.X(a.q) - 8, (M.Y(a.tc) + M.Y(b.tc)) / 2 + 5, 'end'], [M.X(a.q) - 8, M.Y(b.tc) + 4, 'end'], [M.X(a.q) - 8, M.Y(a.tc) - 6, 'end'], [M.X(a.q) - 30, (M.Y(a.tc) + M.Y(b.tc)) / 2 + 22, 'end']], 'ΔTC $' + (b.tc - a.tc).toFixed(0), { cls: 'clx-l2 is-tc', fs: 12 }, B, lim);
      }
      var e = function(v){ return [[M.X(280) + 6, M.Y(v) + 5, 'start'], [M.X(272), M.Y(v) - 9, 'end'], [M.X(272), M.Y(v) + 18, 'end']]; };
      g += D.place(e(cv.tc[cv.tc.length - 1][1]), 'TC', { cls: 'clx-l is-tc', fs: 14 }, B, lim) + D.place(e(cv.tvc[cv.tvc.length - 1][1]), 'TVC', { cls: 'clx-l is-tvc', fs: 14 }, B, lim) + D.place(e(st.sF), 'TFC', { cls: 'clx-l is-tfc', fs: 14 }, B, lim);
      var c = Gm.card, cf = Gm.phone ? 12 : 13.5, lh = Math.round(cf * 1.42 + (Gm.phone ? 5 : 7)), x = c.x0 + 12, y0 = c.y0 + cf + 8;
      g += '<rect class="clx-card" x="' + D.r1(c.x0) + '" y="' + D.r1(c.y0) + '" width="' + D.r1(c.x1 - c.x0) + '" height="' + D.r1(c.y1 - c.y0) + '" rx="12"/>';
      var rN = R[n];
      g += D.text(x, y0, n + (n === 1 ? ' baker: ' : ' bakers: ') + rN.q + ' loaves a day', { cls: 'clx-ct', fs: cf, w: 800 });
      g += D.text(x, y0 + lh, 'TC ' + usd(rN.tc, 0) + ' = TVC ' + usd(rN.tvc, 0) + ' + TFC ' + usd(rN.tfc, 0), { cls: 'clx-ct is-tc', fs: cf, w: 800 });
      if(n) g += D.text(x, y0 + 2 * lh, 'MC = ΔTC ÷ ΔQ = $' + (rN.tc - R[n - 1].tc).toFixed(0) + ' ÷ ' + rN.mp + ' = ' + usd(rN.mc), { cls: 'clx-ct is-mc', fs: cf, w: 800 });
      causeUnit(R, n, rest);
      return { g: g, label: n + ' bakers: total cost ' + usd(rN.tc, 0) + ' (variable ' + usd(rN.tvc, 0) + ' plus fixed ' + usd(rN.tfc, 0) + ') for ' + rN.q + ' loaves.' };
    }
    function placeCtl(){
      var g = Gm, M = mapNow();
      if(st.tab === 'change'){
        var C = g.fac, ph = g.phone, W = C.x1 - C.x0;
        var ty = C.y0 + (ph ? 76 : 104);
        g.rent = { x0: C.x0 + (ph ? 40 : 52), x1: C.x0 + (ph ? 40 : 52) + (ph ? 116 : 160), y: ty };
        g.flour = { x0: C.x0 + W * (ph ? 0.56 : 0.55) + 8, x1: C.x0 + W * (ph ? 0.56 : 0.55) + (ph ? 104 : 130), y: ty };
        kF.place([g.rent.x0, g.rent.y, g.rent.x1, g.rent.y]); kM.place([g.flour.x0, g.flour.y, g.flour.x1, g.flour.y]);
        resetB.style.left = (ph ? g.W - 196 : M.r.x + 30) + 'px'; resetB.style.top = (ph ? M.r.y - 30 : M.r.y + M.r.h + 26) + 'px';
      }
    }

    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm) return;
      lastW = W; lastH = H0; Gm = geo(W); famCache.k = ''; curveCache.k = '';
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      D.reset(); paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function boxOf(r){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.h, width: r.w, height: r.h }; }
    function cardRect(){ var b = sceneBox.getBoundingClientRect(), c = Gm.card; return { left: b.left + c.x0, top: b.top + c.y0, right: b.left + c.x1, bottom: b.top + c.y1, width: c.x1 - c.x0, height: c.y1 - c.y0 }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var t = st.tab, steps = t === 'change' ? [
        { id: 'rent', text: 'Drag the rent: a fixed cost. Only ATC and AFC move; MC and AVC stay.', target: function(){ return knobEl(kF); } },
        { id: 'flour', text: 'Drag the flour: a cost on every loaf. MC, AVC and ATC all move up.', target: function(){ return knobEl(kM); } },
        { id: 'graph', text: 'The old curves stay faint with subscript 1.', target: function(){ return boxOf(Gm.plot); } }] : [
        { id: 'staff', text: 'Drag to hire bakers one at a time. Each rack is what that baker adds (marginal product).', target: function(){ return knobEl(kL); } },
        { id: 'graph', text: t === 'total' ? 'Each baker’s step on TC: across by the loaves added, up by the cost added. Its slope is MC.' : 'Each row lands on the curves. MC falls while MP rises, then climbs, and cuts AVC and ATC at their lowest points.', target: function(){ return boxOf(Gm.plot); } },
        { id: 'card', text: 'The row’s arithmetic: MC is the change in total cost divided by the change in loaves.', target: cardRect }];
      tour = K.tour({ key: 'apmicro-clx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function tableHtml(){
      var R = rows(st.F, st.m), h = '<table class="ls-tbl clx-table"><caption>The bakery’s cost table: rent ' + usd(st.F, 0) + ' a day, each baker $100 a day, flour ' + usd(st.m) + ' a loaf (invented)</caption><thead><tr><th scope="col">L</th><th scope="col">Q</th><th scope="col">MP</th><th scope="col">TFC</th><th scope="col">TVC</th><th scope="col">TC</th><th scope="col">MC</th><th scope="col">AFC</th><th scope="col">AVC</th><th scope="col">ATC</th></tr></thead><tbody>';
      R.forEach(function(r){ h += '<tr><th scope="row">' + r.L + '</th><td>' + r.q + '</td><td>' + (r.L ? r.mp : '') + '</td><td>' + usd(r.tfc, 0) + '</td><td>' + usd(r.tvc, 0) + '</td><td>' + usd(r.tc, 0) + '</td><td>' + (r.L ? usd(r.mc) : '') + '</td><td>' + (r.L ? usd(r.afc) : '') + '</td><td>' + (r.L ? usd(r.avc) : '') + '</td><td>' + (r.L ? usd(r.atc) : '') + '</td></tr>'; });
      return T.wrapTables(h + '</tbody></table>');
    }
    function refHtml(){
      ref.innerHTML = '<p class="clx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Marginal product and diminishing returns</h3><p>The bakery has one oven: a fixed input in the short run. Each baker adds output (marginal product, MP: the rack beside them). The first few add more and more as they split the work; then they crowd the one oven and each adds less: diminishing marginal returns.</p>' +
        '<h3 class="ls-h">Marginal cost</h3><p>MC = ΔTC ÷ ΔQ: the extra cost of the extra loaves, per loaf. Divide by the change in output, not by one worker. Here each baker costs $100 a day, so MC = $100 ÷ MP (plus the flour per loaf): when MP rises MC falls, when MP falls MC rises. A row’s MC is for the rise to that row, so it is drawn on the MC curve between that row’s output and the one before.</p>' +
        '<h3 class="ls-h">Averages, and why MC cuts them at their lowest</h3><p>AFC = TFC ÷ Q, AVC = TVC ÷ Q, ATC = TC ÷ Q = AVC + AFC. While the next loaf costs less than the average (MC below it), it pulls the average down; once it costs more, it pulls it up. So MC crosses AVC and ATC exactly at their minimums (marked). In the short run a firm shuts down only if price is below minimum AVC; minimum ATC is the break-even price.</p>' +
        '<h3 class="ls-h">Fixed cost against a cost per unit</h3><p>A fixed cost (rent, a license, a lump-sum tax) changes TFC, TC, AFC and ATC, never MC or AVC: it does not change with output. A cost on every unit (flour, a per-unit tax) moves MC, AVC and ATC up by that amount; AFC stays.</p>' +
        '<h3 class="ls-h">Total cost</h3><p>TC = TVC + TFC. TFC is flat; the gap between TC and TVC is the fixed cost at every output. MC is the slope of TC (and of TVC): the step for one more baker rises ΔTC over ΔQ.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values for an invented bakery: output Q = L(60 + 9L − L²) ÷ 2 loaves a day with L bakers, $100 a baker a day, rent $150 a day unless you change it. The curves are drawn from the same formula, so every row lands on them. The price axis grows or shrinks smoothly when the costs need more room.</p>' +
        '<h3 class="ls-h">The table</h3>' + tableHtml() +
        '<p class="ls-sub">The old lab’s Hire worker button is the bakers knob; its table moved here, and the row you are on is on the card under the bakery. Every old kind of problem is in Test yourself.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();

    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ D.reset(); lastF = lastG = null; famCache.k = ''; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); CUES[st.tab].show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; snap(); stopTour(); hideCue(false); }
    }
    var refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    var oldEase = ease; ease = function(){ refLater(); oldEase(); };
    window.__clx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.L != null){ st.L = o.L; kL.value(o.L); } if(o.F != null){ st.F = o.F; kF.value(o.F); } if(o.m != null){ st.m = o.m; kM.value(o.m); }
        snap(); paint(); },
      model: { rows: rows, curveAt: curveAt, minOf: minOf, Qc: Qc, WAGE: WAGE, costCard: costCard, costCause: costCause, rowTail: rowTail, topOf: topOf } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'cost-lab', noun: 'drill',
      generate: function(r, ctx, type){ return CL.generate(r, ctx, type); },
      types: [{ value: 'table', label: 'MP and MC from a labor table' }, { value: 'mc', label: 'MC and averages from total cost' }, { value: 'min', label: 'The minimums of AVC and ATC' }, { value: 'shutdown', label: 'Shutdown and break-even prices' }, { value: 'fixed', label: 'Fixed cost or per-unit cost' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { table: 'Costs from a labor table', mc: 'Marginal cost from a table', min: 'The lowest averages', shutdown: 'Shutdown or keep going', fixed: 'Which curves move' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        var f = document.createElement('figure');
        f.className = 'cd-fig cl-qfig';
        f.innerHTML = '<div class="cl-qgraph" hidden></div><div class="table-wrap cl-qtw" tabindex="0" role="region" aria-label="The problem’s table">' + p.figure.table + '</div>';
        el.appendChild(f);
        api.gslot = f.querySelector('.cl-qgraph');
      },
      graphHost: function(s, api){
        var d = api.gslot; d.hidden = false; d.innerHTML = '';
        var box = document.createElement('div'); d.appendChild(box);
        api.gr = G.mount(box, s.spec, {});
        return api.gr;
      },
      onStep: function(s, right, api){
        if(s.kind !== 'graph' || !api.gr) return;
        if(!GR.graph(s.spec, api.gr.get()).correct) api.gr.set(G.keyResponse(s.spec));
      }
    });
  }
})();
