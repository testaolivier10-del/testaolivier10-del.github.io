/* Population growth trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T1). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.populationGrowth (environmental-science/assets/tools/math/population-growth.js),
   the content environmental-science/data/tools/population-growth.json (served
   filtered as assets/tool-data/population-growth.json).

   Explore (tools v2, docs/tools-v2-apenv-population-growth-brief.md; kit assets/course/tool-kit2.js): three tabs,
     kept apart on purpose (the exam's r/K vs survivorship mix-up): Growth (an island meadow with the herd drawn, the
     fence as K, the 40 year curve in phase colours), Survivorship (100 newborns walk the age road) and r and K (a flood
     on mice and elephants). See explore() below.
   Test yourself: ApEnvTools.drill over the model's generate(): doubling time
   and year, projections, reading K and the fastest growth off a logistic
   curve, overshoot and dieback, survivorship curves, r and K traits. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath, P = window.ApEnvPlot;
  if(!T || !M || !M.populationGrowth) return;
  var S = M.populationGrowth, esc = T.esc, nf = S.nf;
  var app0 = document.getElementById('app');
  if(app0 && !app0.getAttribute('data-details-title')) app0.setAttribute('data-details-title', 'Numbers & settings');
  function r1(v){ return Math.round(v * 10) / 10; }
  function tx(x, y, s, cls, anchor){ return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(s) + '</text>'; }
  function reduced(){ return P && P.reduced ? P.reduced() : T.reduced(); }
  var PHASE = { lag: 'Lag', exponential: 'Exponential', slowing: 'Slowing', 'at K': 'At K', overshoot: 'Overshoot', dieback: 'Dieback' };
  var PHASE_CLS = { lag: 'ph-lag', exponential: 'ph-exp', slowing: 'ph-slow', 'at K': 'ph-k', overshoot: 'ph-over', dieback: 'ph-die' };

  T.mount('population-growth', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'population-growth',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* The herd itself: the island at the marked year, one drawn deer for each
     tenth of K, its grass browning as the herd outgrows (or has damaged) the
     range. x, y: top left; N deer, K0 the starting carrying capacity, Kc this
     year's (lower after overgrazing). */
  function island(x, y, w, h, N, K0, Kc, ph){
    var out = [], cx = x + w / 2, cy = y + h * 0.58, rx = w * 0.42, ry = h * 0.3;
    var load = N / Math.max(1, K0), dmg = Math.max(0, Math.min(1, Math.max(load - 1, 0) * 0.8 + (1 - Kc / K0) * 1.6));
    var g0 = [96, 160, 72], g1 = [176, 150, 92], gc = 'rgb(' + [0, 1, 2].map(function(k){ return Math.round(g0[k] + (g1[k] - g0[k]) * dmg); }).join(',') + ')';
    out.push('<rect class="pg-isl-card" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="10"/>');
    out.push('<rect class="pg-isl-sea" x="' + r1(x + 3) + '" y="' + r1(y + h * 0.24) + '" width="' + r1(w - 6) + '" height="' + r1(h * 0.76 - 3) + '" rx="8"/>');
    out.push('<ellipse class="pg-isl-sand" cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx + 4) + '" ry="' + r1(ry + 4) + '"/><ellipse style="fill:' + gc + '" cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '"/>');
    // a few trees at the back
    [[-0.7, -0.45], [0.62, -0.5], [-0.15, -0.72]].forEach(function(t){ var tx0 = cx + t[0] * rx, ty0 = cy + t[1] * ry; out.push('<rect class="pg-trunk" x="' + r1(tx0 - 1) + '" y="' + r1(ty0 - 2) + '" width="2" height="5"/><circle class="pg-tree" cx="' + r1(tx0) + '" cy="' + r1(ty0 - 5) + '" r="' + (ph ? 3.5 : 5) + '"/>'); });
    var nd = N > 0 ? Math.max(1, Math.min(30, Math.round(load * 10))) : 0, sc = ph ? 0.75 : 1.25, cols = 10;
    for(var i = 0; i < nd; i++){
      var row = Math.floor(i / cols), col = i % cols, fx = -0.8 + (col + (row % 2) * 0.5) / (cols - 0.5) * 1.6, fy = -0.25 + row * 0.42;
      var dx = cx + fx * rx * 0.92, dy = cy + fy * ry * 0.95;
      out.push('<g transform="translate(' + r1(dx) + ' ' + r1(dy) + ') scale(' + sc + ')"><path class="pg-deer-l" d="M-3 1 L-3.6 6 M-1 1 L-1 6 M2.5 1 L2.5 6 M4 1 L4.5 6 M5 -3 L6 -7 M6 -6 L7.5 -7"/><ellipse class="pg-deer" cx="0.5" cy="-0.5" rx="5" ry="2.6"/><path class="pg-deer" d="M3.5 -2 L5.6 -5.6 L7.4 -4.6 L5.2 -1Z"/></g>');
    }
    var cap = load > 3 ? 'far over K: the island is overrun' : load > 1.02 ? 'over K: the grass is eaten faster than it grows' : Kc < K0 * 0.9 ? 'the range is damaged: K is lower' : 'one deer drawn = ' + nf(K0 / 10);
    // A phone's inset is narrow: a short label, millions written as such (pass 3).
    out.push(tx(x + 8, y + 15, ph ? (N >= 1e6 ? nf(N / 1e6, 1) + ' million deer' : nf(N) + ' deer') : nf(N) + ' deer on the island', 'pg-isl-t', 'start'));
    if(!ph) out.push(tx(x + 8, y + h - 6, cap, 'pg-isl-s', 'start'));
    return out.join('');
  }

  /* ------------------------------------------------- the growth plot */
  /* sim from S.simulate; o: { W, H, upto (the last year drawn), marker,
     showK, Kline (the changing K' of overshoot), td (mark the doubling),
     unit, tu, yMax, labels } */
  function growthSvg(sim, o){
    var W = o.W, H = o.H, ph = W < 520, L = ph ? 46 : 64, R = W - (ph ? 12 : 22), T0 = ph ? 30 : 34, B = H - (ph ? 42 : 46);
    var K0 = sim.K[0], Y = sim.t.length - 1, upto = o.upto == null ? Y : o.upto;
    var yMax = o.yMax || niceUp(Math.max(K0 * 1.25, sim.model === 'exp' ? K0 * 1.6 : 0, sim.model === 'over' ? sim.peak * 1.08 : 0));
    var x = function(t){ return L + (R - L) * t / Y; }, y = function(v){ return B - (B - T0) * Math.min(v, yMax * 1.02) / yMax; };
    var out = [], ticks = P ? P.ticks(0, yMax, ph ? 4 : 5) : [0, yMax / 2, yMax];
    ticks.forEach(function(v){ out.push('<line class="pg-grid" x1="' + L + '" x2="' + R + '" y1="' + r1(y(v)) + '" y2="' + r1(y(v)) + '"/>' + tx(L - 7, y(v) + 4, nf(v), 'pg-tk', 'end')); });
    // A tick label in the stage's Enlarge corner (bottom right, about 56 px) is
    // left out; its tick mark stays.
    (P ? P.ticks(0, Y, ph ? 4 : 8) : [0, Y]).forEach(function(t){ out.push('<line class="pg-tick" x1="' + r1(x(t)) + '" x2="' + r1(x(t)) + '" y1="' + B + '" y2="' + (B + 4) + '"/>' + ((o.enl && x(t) > W - 60) || t === 0 ? '' : tx(x(t), B + 17, String(t), 'pg-tk', 'middle'))); });
    out.push('<line class="pg-axis" x1="' + L + '" x2="' + R + '" y1="' + B + '" y2="' + B + '"/><line class="pg-axis" x1="' + L + '" x2="' + L + '" y1="' + T0 + '" y2="' + B + '"/>');
    out.push(tx(L, T0 - 12, (o.unit || 'population'), 'pg-axl', 'start'), tx((L + R) / 2, H - 4, (o.tu || 'year') + 's', 'pg-axl', 'middle'));
    var placed = [];
    if(o.ghost && upto < Y) out.push('<polyline class="pg-ghost" points="' + sim.n.map(function(v, t){ return r1(x(t)) + ',' + r1(y(v)); }).join(' ') + '"/>');
    if(o.showK !== false){
      out.push('<line class="pg-K" x1="' + L + '" x2="' + R + '" y1="' + r1(y(K0)) + '" y2="' + r1(y(K0)) + '"/>');
      out.push(tx(R - 4, y(K0) - 7, 'K = ' + nf(K0), 'pg-Kl', 'end'));
      if(sim.model === 'over' && o.Kline !== false){
        var kp = sim.K.slice(0, upto + 1).map(function(k, i){ return r1(x(i)) + ',' + r1(y(k)); }).join(' ');
        out.push('<polyline class="pg-K2" points="' + kp + '"/>');
        if(sim.K[upto] < K0 * 0.9){ var kx = x(upto) - 4, ky = y(sim.K[upto]) + 18, kLeft = kx - 125 < L + 6; if(kLeft) kx = x(upto) + 6; out.push(tx(kx, ky, 'K after overgrazing', 'pg-K2l', kLeft ? 'start' : 'end')); placed.push(kLeft ? [kx + 50, ky] : [kx - 70, ky], kLeft ? [kx + 100, ky] : [kx - 20, ky]); }
      }
    }
    // The curve in phase colours: one polyline per run of the same phase.
    // A J-curve that leaves the chart ends at the top edge with an arrow
    // (tool review 2026-11: a flat line along the top read as leveling off).
    var runs = [], cur = null, offAt = null;
    for(var i = 0; i <= upto; i++){
      var phz = S.phase(sim, i), pt = [x(i), y(sim.n[i])];
      if(sim.n[i] > yMax){
        var tc = i > 0 ? i - 1 + (yMax - sim.n[i - 1]) / (sim.n[i] - sim.n[i - 1]) : 0;
        offAt = [x(tc), y(yMax)]; pt = offAt;
      }
      // each segment takes the colour of the year it ends at, so the curve up to year i is in the phase the cause
      // line names for year i (review S18, 2026-12-20)
      if(!cur || cur.ph !== phz){ var last = cur ? cur.pts[cur.pts.length - 1] : null; cur = { ph: phz, pts: last ? [last, pt] : [pt], i0: i }; runs.push(cur); }
      else cur.pts.push(pt);
      if(offAt) break;
    }
    runs.forEach(function(rn){ out.push('<polyline class="pg-curve ' + (o.mono ? 'ph-exp' : PHASE_CLS[rn.ph]) + '" points="' + rn.pts.map(function(p){ return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>'); });
    if(offAt){
      out.push('<path class="pg-offh ' + (o.mono ? 'ph-exp' : PHASE_CLS[cur.ph]) + '" d="M' + r1(offAt[0] - 8) + ' ' + r1(offAt[1] + 6) + ' L' + r1(offAt[0] + 2) + ' ' + r1(offAt[1] - 10) + ' L' + r1(offAt[0] + 9) + ' ' + r1(offAt[1] + 8) + 'Z"/>');
      var offT = 'off the chart: ' + (sim.n[upto] >= 1e6 ? nf(sim.n[upto] / 1e6, 1) + ' million' : nf(sim.n[upto])) + ' by ' + (o.tu || 'year') + ' ' + upto, offW = offT.length * 6.9, offR = offAt[0] + 14 + offW > R;
      out.push(tx(offR ? Math.max(L + offW + 6, Math.min(R, offAt[0] + offW / 2)) : offAt[0] + 14, offAt[1] + (offR ? 26 : 4), offT, 'pg-axl pg-offl', offR ? 'end' : 'start'));
    }
    // Phase names under the curve, only where a run is wide enough to hold one.
    if(o.labels !== false && !o.mono){
      runs.forEach(function(rn){
        var w = rn.pts[rn.pts.length - 1][0] - rn.pts[0][0]; if(w < (ph ? 46 : 64)) return;
        var mid = rn.pts[Math.floor(rn.pts.length / 2)], lx = mid[0], ly = Math.min(B - 8, mid[1] + (rn.ph === 'overshoot' ? -14 : 20));
        if(rn.ph === 'at K') ly = mid[1] + 20;
        // On a steep rise a centred label under the point sits on the curve;
        // put it below and to the right, where a rising curve leaves room.
        var a0 = rn.pts[0], a1 = rn.pts[rn.pts.length - 1], anc = 'middle';
        if(rn.ph !== 'overshoot' && (a0[1] - a1[1]) / Math.max(1, a1[0] - a0[0]) > 0.6){ lx = mid[0] + 10; ly = Math.min(B - 8, mid[1] + 14); anc = 'start'; }
        if(placed.some(function(p){ return Math.abs(p[0] - lx) < 80 && Math.abs(p[1] - ly) < 18; })) return;
        placed.push([lx, ly]);
        out.push(tx(lx, ly, PHASE[rn.ph], 'pg-phl ' + PHASE_CLS[rn.ph], anc));
      });
    }
    if(o.td){
      var xd = x(o.td), yd = y(sim.n[0] * 2);
      out.push('<line class="pg-guide" x1="' + L + '" x2="' + r1(xd) + '" y1="' + r1(yd) + '" y2="' + r1(yd) + '"/><line class="pg-guide" x1="' + r1(xd) + '" x2="' + r1(xd) + '" y1="' + r1(yd) + '" y2="' + B + '"/>');
      out.push('<circle class="pg-dot" cx="' + r1(xd) + '" cy="' + r1(yd) + '" r="5"/>');
      out.push(tx(xd + 6, B - 8, o.tdLabel || 'doubled', 'pg-axl', 'start'));
    }
    if(o.island && o.marker != null){
      var iw = ph ? 140 : 236, ih = ph ? 78 : 128, mi0 = Math.max(0, Math.min(upto, o.marker));
      out.push(island(R - iw - 8, B - ih - 8, iw, ih, sim.n[mi0], K0, sim.K[mi0], ph));
    }
    if(o.marker != null){
      var mi = Math.max(0, Math.min(upto, o.marker)), mx = x(mi), my = y(sim.n[mi]);
      out.push('<line class="pg-now" x1="' + r1(mx) + '" x2="' + r1(mx) + '" y1="' + T0 + '" y2="' + B + '"/>' + (offAt && sim.n[mi] > yMax ? '' : '<circle class="pg-mark" cx="' + r1(mx) + '" cy="' + r1(my) + '" r="7"/>'));
    }
    // a wrong reading of the graph (Test yourself): a dashed red line at the student's value
    if(o.tryV != null && isFinite(o.tryV) && o.tryV >= 0 && o.tryV <= yMax * 1.02){
      var ty = y(o.tryV);
      out.push('<line class="pg-try" x1="' + L + '" x2="' + R + '" y1="' + r1(ty) + '" y2="' + r1(ty) + '"/>' + tx(R - 4, ty - 6, 'Yours: ' + nf(o.tryV), 'pg-try-t', 'end'));
    }
    return out.join('');
  }
  function niceUp(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), m = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < m.length; i++) if(v <= m[i] * p + 1e-9) return m[i] * p; return 10 * p; }

  /* ---------------------------------------------- survivorship plot */
  function survSvg(W, H, sel){
    var ph = W < 520, L = ph ? 48 : 64, R = W - (ph ? 54 : 90), T0 = 30, B = H - 44, lo = Math.log10(1), hi = Math.log10(1000);
    var x = function(i){ return L + (R - L) * i / 10; }, y = function(v){ return B - (B - T0) * (Math.log10(Math.max(1, v)) - lo) / (hi - lo); };
    var out = [];
    [1, 10, 100, 1000].forEach(function(v){ out.push('<line class="pg-grid" x1="' + L + '" x2="' + R + '" y1="' + r1(y(v)) + '" y2="' + r1(y(v)) + '"/>' + tx(L - 7, y(v) + 4, nf(v), 'pg-tk', 'end')); });
    [0, 25, 50, 75, 100].forEach(function(p){ var xx = x(p / 10); out.push(tx(xx, B + 18, p + '%', 'pg-tk', 'middle')); });
    out.push('<line class="pg-axis" x1="' + L + '" x2="' + R + '" y1="' + B + '" y2="' + B + '"/><line class="pg-axis" x1="' + L + '" x2="' + L + '" y1="' + T0 + '" y2="' + B + '"/>');
    out.push(tx(L, T0 - 12, 'survivors of 1,000 (log scale)', 'pg-axl', 'start'), tx(R, H - 6, 'age, % of the longest life span', 'pg-axl', 'end'));
    ['III', 'II', 'I'].forEach(function(t){
      var on = !sel || sel === t, pts = S.CURVES[t].map(function(v, i){ return r1(x(i)) + ',' + r1(y(v)); }).join(' ');
      out.push('<polyline class="pg-surv s-' + t + (on ? '' : ' is-dim') + (sel === t ? ' is-sel' : '') + '" points="' + pts + '"/>');
      var ly = { I: y(S.CURVES.I[8]) - 8, II: y(S.CURVES.II[5]) - 10, III: y(S.CURVES.III[3]) + 18 }[t], lx = { I: x(8), II: x(5), III: x(3) }[t];
      // Type II falls in a straight line: its label starts just right of the
      // point, above the line, so a narrow plot's slope never crosses it.
      out.push('<g class="pg-sl s-' + t + (on ? '' : ' is-dim') + '">' + tx(t === 'II' ? lx + 4 : lx, t === 'II' ? ly - 2 : ly, 'Type ' + t, '', t === 'II' ? 'start' : 'middle') + '</g>');
    });
    return out.join('');
  }

  /* ---------------------------------------- r and K: the two strategies */
  function rkSvg(W, H, st){
    var ph = W < 520, half = W / 2, out = [];
    // Top: the brood. Many small eggs for r, one large young with a parent for K.
    var top = ph ? 10 : 14, bh = ph ? 108 : 132;
    out.push('<rect class="pg-panel" x="6" y="' + top + '" width="' + (half - 12) + '" height="' + bh + '" rx="14"/><rect class="pg-panel" x="' + (half + 6) + '" y="' + top + '" width="' + (half - 12) + '" height="' + bh + '" rx="14"/>');
    out.push(tx(half / 2, top + 22, 'r-selected', 'pg-h', 'middle'), tx(half * 1.5, top + 22, 'K-selected', 'pg-h', 'middle'));
    var cx = half / 2, cy = top + (ph ? 58 : 66);
    for(var i = 0; i < 30; i++){ var a = i * 2.39996, rr = 4.2 * Math.sqrt(i + 0.5) * (ph ? 0.95 : 1.15); out.push('<circle class="pg-egg" cx="' + r1(cx + Math.cos(a) * rr * 1.6) + '" cy="' + r1(cy + Math.sin(a) * rr * 0.75) + '" r="' + (ph ? 3.4 : 4) + '"/>'); }
    var kx = half * 1.5, ky = top + (ph ? 62 : 72);
    out.push('<ellipse class="pg-parent" cx="' + r1(kx - 18) + '" cy="' + r1(ky) + '" rx="' + (ph ? 26 : 32) + '" ry="' + (ph ? 18 : 22) + '"/><circle class="pg-parent" cx="' + r1(kx - (ph ? 42 : 52)) + '" cy="' + r1(ky - 14) + '" r="' + (ph ? 10 : 12) + '"/>');
    out.push('<ellipse class="pg-young" cx="' + r1(kx + (ph ? 26 : 32)) + '" cy="' + r1(ky + 6) + '" rx="' + (ph ? 14 : 17) + '" ry="' + (ph ? 10 : 12) + '"/><circle class="pg-young" cx="' + r1(kx + (ph ? 40 : 50)) + '" cy="' + r1(ky - 2) + '" r="' + (ph ? 6 : 7) + '"/>');
    out.push('<path class="pg-care" d="M' + r1(kx + 6) + ' ' + r1(ky - 26) + 'c-6-8 -16-2 -10 6l10 9 10-9c6-8-4-14-10-6z"/>');
    out.push(tx(half / 2, top + bh - 8, ph ? 'many eggs, no care' : 'many small eggs, no care', 'pg-axl', 'middle'), tx(half * 1.5, top + bh - 8, ph ? 'one young, much care' : 'one large young, years of care', 'pg-axl', 'middle'));
    // Bottom: the disturbance. Two populations at K, both cut to 20%, recovering at their own r.
    var g0 = top + bh + (ph ? 18 : 24), gh = Math.min(H - g0 - 30, ph ? 999 : 300), gw = half - 30, ys = st.series;
    [['r', 12], ['K', half + 12]].forEach(function(s){
      var x0 = s[1] + 12, n = ys[s[0]], Y = n.length - 1, xx = function(t){ return x0 + gw * t / Y; }, yy = function(v){ return g0 + gh - gh * v / 1.15; };
      out.push('<line class="pg-axis" x1="' + x0 + '" x2="' + r1(x0 + gw) + '" y1="' + r1(g0 + gh) + '" y2="' + r1(g0 + gh) + '"/><line class="pg-axis" x1="' + x0 + '" x2="' + x0 + '" y1="' + g0 + '" y2="' + r1(g0 + gh) + '"/>');
      out.push('<line class="pg-K" x1="' + x0 + '" x2="' + r1(x0 + gw) + '" y1="' + r1(yy(1)) + '" y2="' + r1(yy(1)) + '"/>' + tx(x0 + gw, yy(1) - 6, 'K', 'pg-Kl', 'end'));
      var upto = st.upto == null ? Y : st.upto;
      out.push('<polyline class="pg-curve ' + (s[0] === 'r' ? 'ph-exp' : 'ph-k') + '" points="' + n.slice(0, upto + 1).map(function(v, t){ return r1(xx(t)) + ',' + r1(yy(v)); }).join(' ') + '"/>');
      if(st.hit != null && upto >= st.hit) out.push('<path class="pg-bolt" d="M' + r1(xx(st.hit) - 5) + ' ' + r1(g0 - 4) + 'l8 0 -5 9 7 0 -11 14 3 -10 -6 0z"/>');
      out.push(tx(x0 + gw / 2, g0 + gh + 18, 'years', 'pg-axl', 'middle'));
      var rec = st.rec && st.rec[s[0]];
      if(st.upto === Y && rec != null) out.push(tx(x0 + gw / 2, g0 + 14, 'back near K in ' + rec + ' yr', 'pg-phl ' + (s[0] === 'r' ? 'ph-exp' : 'ph-k'), 'middle'));
    });
    return out.join('');
  }
  /* Two populations at K, cut to 20% at year 4, recovering by the logistic model with each strategy's r. */
  function disturbance(){
    var Y = 40, hit = 4, out = { r: [], K: [] }, rec = {};
    [['r', 0.9], ['K', 0.12]].forEach(function(s){
      var N = 1, arr = [];
      for(var t = 0; t <= Y; t++){ if(t === hit) N = 0.2; arr.push(N); N = N + s[1] * N * (1 - N); }
      out[s[0]] = arr;
      for(var u = hit + 1; u <= Y; u++) if(arr[u] >= 0.9){ rec[s[0]] = u - hit; break; }
      if(rec[s[0]] == null) rec[s[0]] = '> ' + (Y - hit);
    });
    return { series: out, hit: hit, rec: rec, Y: Y };
  }

  /* ------------------------------------------------------- explore (tools v2) */
  /* docs/tools-v2-apenv-population-growth-brief.md. Three tabs, one idea each:
       Growth        an island meadow with the herd drawn (one deer for a named number), a fence across the island
                     (how much meadow the herd can graze: K, the main control; its far end is "No limit", the
                     J-curve), a quiet "slow to feel crowding" sign on the fence (overshoot) and a quiet growth rate
                     knob on a doe with her fawns; the 40 year curve in phase colours beside or under it; the time
                     bar and "Watch it happen".
       Survivorship  tap elephants, songbirds or oysters: 100 newborns walk the age road and drop out where that
                     species loses them, while the curve draws on a log axis.
       r and K       mice in a field and elephants on a savanna, both at K; tap the river: a flood takes 80% of
                     each, then the years run and the mice swing back past K while the elephants creep back. */
  var KMIN = 500, KMAX = 4000, KOFF = 4500, N0 = 100, YEARS = 40;
  var SCALES = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 1e5, 2e5, 2.5e5, 5e5, 1e6, 2e6, 5e6, 1e7];
  var SPECIES = [
    { id: 'I', key: 'elephant', name: 'Elephants', curve: 'I', life: 70, why: 'one calf at a time and years of care: most live to old age' },
    { id: 'II', key: 'bird', name: 'Songbirds', curve: 'II', life: 10, why: 'about the same share dies each year at every age' },
    { id: 'III', key: 'oyster', name: 'Oysters', curve: 'III', life: 20, why: 'millions of larvae and no care: almost all die young' }
  ];
  var RK = { mK: 200, mPer: 5, eK: 40, ePer: 1, left: 0.2, mr: 0.9, er: 0.12 };
  function grp(v){ return nf(Math.round(v)); }
  function big(v){ return v >= 1e6 ? nf(v / 1e6, v >= 1e7 ? 0 : 1) + ' million' : grp(v); }
  /* r and K recovery after the flood: mice every half year (a lagged logistic, so they swing past K and settle),
     elephants every year (logistic, slow). The mice feel crowding a year late (two half year steps), the delay that
     makes them swing. Values are shares of K, one per year from 0 (just after the flood). */
  function rkRun(){
    var m = [RK.left], e = [RK.left], h = [RK.left, RK.left, RK.left], b = RK.left;
    for(var t = 1; t <= YEARS; t++){
      for(var k = 0; k < 2; k++){ var n = h[h.length - 1], past = h[h.length - 3]; h.push(Math.max(0.01, n + RK.mr / 2 * n * (1 - past))); }
      m.push(h[h.length - 1]);
      b = b + RK.er * b * (1 - b); e.push(b);
    }
    return { m: m, e: e };
  }
  function at(arr, t){ var i = Math.floor(t), f = t - i; if(i >= arr.length - 1) return arr[arr.length - 1]; return arr[i] + (arr[i + 1] - arr[i]) * f; }
  /* survivors out of 1,000 at a fraction x (0..1) of the longest life span, log-interpolated between the tenths */
  function survAt(type, x){
    var c = S.CURVES[type], u = Math.max(0, Math.min(10, x * 10)), i = Math.min(9, Math.floor(u)), f = u - i;
    return Math.pow(10, Math.log10(c[i]) + (Math.log10(c[i + 1]) - Math.log10(c[i])) * f);
  }
  /* the age (fraction of the life span) at which the k-th of 100 newborns (k = 1 the last to die) dies */
  function deathAge(type, k){
    var need = k * 10, lo = 0, hi = 1;
    if(survAt(type, 1) >= need) return 1;
    for(var it = 0; it < 40; it++){ var mid = (lo + hi) / 2; if(survAt(type, mid) >= need) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  function explore(host, data){
    var K = window.LevlKit2;
    var S0 = { tab: 'growth', K: 2000, r: 0.35, lag: false, year: YEARS, sp: null, sx: 0, rk: 'before', rt: 0, flood: 0, mode: 'explore', take: false };
    var st = S0, LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0;
    try{ var q = new URLSearchParams(location.search).get('ch'); if(q === 'survivorship' || q === 'rk' || q === 'growth') st.tab = q; }catch(e){}
    var stage = document.createElement('div'); stage.className = 'pgv';
    var tabs = K.tabs({ label: 'Population growth', value: st.tab, big: true, items: [{ value: 'growth', label: 'Growth' }, { value: 'survivorship', label: 'Survivorship' }, { value: 'rk', label: 'r and K' }],
      onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { growth: 'How a population grows toward what its habitat can hold', survivorship: 'When in life each species tends to die', rk: 'Who bounces back after a disaster, and how fast' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'pgv-scene'; window.LevlFx.live(sceneBox);
    sceneBox.innerHTML = '<svg class="pgv-svg pg-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="pgv-bg"></g><g class="pgv-mid"></g><g class="pgv-top"></g></svg><div class="pgv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.pgv-bg'), gMid = svg.querySelector('.pgv-mid'), gTop = svg.querySelector('.pgv-top'), fade = sceneBox.querySelector('.pgv-fade');
    var layer = K.layer(sceneBox);
    var timeRow = document.createElement('div'); timeRow.className = 'pgv-time';
    var prog = K.progress({ label: 'Year', min: 0, max: YEARS, step: 1, value: YEARS, big: true, valuetext: function(v){ return 'year ' + Math.round(v) + ' of ' + YEARS; },
      onStart: function(){ hideCue(true); player.stop(); cause.take(null); },
      onInput: function(v){ if(st.tab === 'growth'){ st.year = v; } else if(st.tab === 'rk' && st.rk === 'after'){ st.rt = v; } tourDid('time'); paint(); } });
    var player = K.player({ min: 0, max: YEARS, speed: 5, labels: { play: 'Watch it happen', again: 'Watch it happen' },
      get: function(){ return st.tab === 'rk' ? st.rt : st.year; },
      set: function(v){ if(st.tab === 'rk') st.rt = v; else st.year = v; prog.value(Math.floor(v)); paint(); },
      before: function(){ hideCue(true); cause.take(null); if(st.tab === 'rk' && st.rk !== 'after') return false; if(st.tab === 'growth' && st.year >= YEARS) { st.year = 0; } if(st.tab === 'rk' && st.rt >= YEARS) st.rt = 0; },
      onEnd: function(){ st.take = true; paint(); } });
    player.el.classList.add('is-sm');
    timeRow.appendChild(prog.el); timeRow.appendChild(player.el);
    stage.appendChild(timeRow);
    var lines = document.createElement('div'); lines.className = 'pgv-lines';
    var cause = K.cause({ label: 'Why' });
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm pgv-again'; again.textContent = 'Start over'; again.hidden = true;
    again.addEventListener('click', function(){ hideCue(true); rkReset(); });
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'pgv-ref';

    /* ---------------------------------------------------- the model at the current settings */
    var memo = {};
    function model(){ return st.K >= KOFF ? 'exp' : st.lag ? 'over' : 'log'; }
    function sim(){
      var key = model() + '/' + st.K + '/' + st.r;
      if(!memo[key]) memo[key] = S.simulate({ model: model(), r: st.r, K: st.K >= KOFF ? KMAX : st.K, n0: N0, years: YEARS, lag: 2, crash: 0.55 });
      return memo[key];
    }
    function scaleFor(s){ var mx = Math.max.apply(null, s.n), cap = G && G.phone ? 70 : 110; for(var i = 0; i < SCALES.length; i++) if(mx / SCALES[i] <= cap) return SCALES[i]; return SCALES[SCALES.length - 1]; }
    var RKS = rkRun();

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 150 : 128;
      if(phone) return clamp(window.innerHeight - lh - 30, 470, 640);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 380, 820);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12.5, num: 13.5, small: 11.5, pill: 13 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // Growth: the island and the graph side by side (wide) or stacked
      if(g.wide){ g.isl = { x: 0, y: 0, w: Math.round(W * 0.58), h: H }; g.gr = { x: g.isl.w + 10, y: 12, w: W - g.isl.w - 22, h: H - 24 }; }
      else { var ih = Math.round(H * (g.phone ? 0.56 : 0.58)); g.isl = { x: 0, y: 0, w: W, h: ih }; g.gr = { x: 6, y: ih + 6, w: W - 12, h: H - ih - 10 }; }
      var I = g.isl, m = g.phone ? 16 : 26;
      g.land = { x0: I.x + m, x1: I.x + I.w - m, y0: I.y + (g.phone ? 92 : 100), y1: I.y + I.h - (g.phone ? 34 : 40) };
      var L = g.land;
      g.fx = function(Kv){ var f = 0.24 + 0.72 * (Math.min(Kv, KOFF) - KMIN) / (KOFF - KMIN); return L.x0 + (L.x1 - L.x0) * f; };
      // the fence's knob rides a track above the island, from the smallest meadow to "No limit"
      g.ktrack = [g.fx(KMIN), L.y0 - (g.phone ? 26 : 30), g.fx(KOFF), L.y0 - (g.phone ? 26 : 30)];
      // the doe and her fawns at the meadow's lower left; the r knob under them
      g.doe = { x: L.x0 + (g.phone ? 34 : 50), y: L.y1 - (g.phone ? 26 : 30) };
      g.rtrack = [L.x0 + 8, L.y1 + (g.phone ? 14 : 16), L.x0 + (g.phone ? 128 : 176), L.y1 + (g.phone ? 14 : 16)];
      // Survivorship: the three species (a column at the left when wide, a row on top otherwise), the road, the graph
      // the road: a band of 10 rows; the 100 newborns walk as a block 10 wide, so the road starts a block's length in
      g.band = g.phone ? 92 : 118; g.rowH = (g.band - 14) / 10; g.bw = g.rowH * 1.2; var blk = g.bw * 10 + 14;
      if(g.wide){ g.spw = 170; g.sp = [0, 1, 2].map(function(i){ var hh = (H - 40) / 3; return { x: 14, y: 20 + i * hh, w: g.spw - 20, h: hh - 14 }; }); g.road = { x0: g.spw + 20 + blk, x1: W - 36, y: 40 + 30 + g.band / 2 }; g.sg = { x: g.spw + 24, y: g.road.y + g.band / 2 + 52, w: W - g.spw - 48, h: 0 }; g.sg.h = H - g.sg.y - 14; }
      else { var sh = g.phone ? 92 : 104, sw = (W - 24) / 3; g.sp = [0, 1, 2].map(function(i){ return { x: 8 + i * (sw + 4), y: 8, w: sw, h: sh }; }); g.road = { x0: 12 + blk, x1: W - (g.phone ? 22 : 36), y: sh + 8 + 40 + g.band / 2 }; g.sg = { x: 6, y: g.road.y + g.band / 2 + 50, w: W - 12, h: 0 }; g.sg.h = H - g.sg.y - 8; }
      // r and K: two habitats side by side (or stacked on a phone), the river across their feet, the graph under
      if(g.phone){ var ph2 = Math.round(H * 0.3); g.hab = [{ x: 0, y: 0, w: W, h: ph2 }, { x: 0, y: ph2 + 4, w: W, h: ph2 }]; g.river = { y: 2 * ph2 + 4, h: 40 }; }
      else { var hh2 = Math.round(H * 0.5); g.hab = [{ x: 0, y: 0, w: W / 2 - 3, h: hh2 }, { x: W / 2 + 3, y: 0, w: W / 2 - 3, h: hh2 }]; g.river = { y: hh2, h: 46 }; }
      g.rg = { x: 6, y: g.river.y + g.river.h + 6, w: W - 12, h: H - g.river.y - g.river.h - 10 };
      return g;
    }

    /* ---------------------------------------------------- drawing helpers */
    var NS = 'http://www.w3.org/2000/svg';
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; return '<g class="pgv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    var A = window.LevlFx.art, ANI = '../../assets/course/animals/';
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML =
        '<linearGradient id="pgv-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pgv-sea0"/><stop offset="1" class="pgv-sea1"/></linearGradient>' +
        '<linearGradient id="pgv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pgv-sky0"/><stop offset="1" class="pgv-sky1"/></linearGradient>' +
        '<linearGradient id="pgv-mead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pgv-m0"/><stop offset="1" class="pgv-m1"/></linearGradient>' +
        '<linearGradient id="pgv-sav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pgv-s0"/><stop offset="1" class="pgv-s1"/></linearGradient>' +
        '<linearGradient id="pgv-riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pgv-r0"/><stop offset="1" class="pgv-r1"/></linearGradient>' +
        // a deer (facing right, about 26 x 20, feet at 0)
        '<g id="pgv-deer"><ellipse cx="0" cy="-.4" rx="10" ry="1.6" fill="#12240F" opacity=".22"/><image href="' + ANI + 'deer.webp" x="-10.5" y="-25" width="21" height="25" transform="scale(-1 1)"/></g>' +
        '<g id="pgv-fawn"><ellipse cx="0" cy="-.3" rx="6" ry="1.2" fill="#12240F" opacity=".22"/><image href="' + ANI + 'deer.webp" x="-6.7" y="-16" width="13.4" height="16" transform="scale(-1 1)"/></g>' +
        '<g id="pgv-mouse"><ellipse cx="0" cy="0" rx="8" ry="1.2" fill="#12240F" opacity=".25"/><path fill="none" stroke="#C99A8D" stroke-width="1" stroke-linecap="round" d="M-7 -1.6C-10 -.6 -12 -2.6 -15 -1.6"/><path fill="#8D7355" d="M-8 -2C-8 -7.6 -2 -9 2.4 -7.6C4.4 -8.4 7 -7.6 8.6 -5.4L11 -3C11 -1.6 9 -1 7 -1H-6C-7.4 -1 -8 -1.4 -8 -2Z"/><path fill="#B79B78" d="M-7 -1.4C-4 -3 3 -3.4 6 -2.6L10.6 -2.4C10 -1.2 8.6 -1 7 -1H-6Z"/><circle cx="3.6" cy="-7.8" r="2.3" fill="#8D7355"/><circle cx="3.8" cy="-7.7" r="1.4" fill="#E2B0A4"/><circle cx="7" cy="-5" r=".8" fill="#1C140C"/><circle cx="11" cy="-3" r=".7" fill="#D98A80"/><path stroke="#C99A8D" stroke-width="1.1" stroke-linecap="round" d="M-3 -1V0M4.6 -1V0"/></g>' +
        '<g id="pgv-ele"><ellipse cx="0" cy="-1.6" rx="17" ry="2" fill="#12240F" opacity=".22"/><path fill="#6E757E" d="M-9 -12H-4.4V-2H-9ZM6 -12H10.4V-2H6Z"/><path fill="#8B929B" d="M-15 -14C-15.6 -23 -8 -27.6 -1 -27C3 -26.8 6 -26.6 8 -27.4C13 -29.4 18.4 -26 19 -20C19.5 -15.5 18.4 -10 20 -5.6C20.4 -4 22 -4 22.6 -5L23.4 -4C22.6 -1.8 19 -1.6 17.8 -4.4C16.6 -7.6 16.6 -11 15.4 -13.6C13.6 -12.4 11.4 -12.6 9.6 -13.6L9 -2H3.4L3 -10.6C-1 -9.8 -4 -10 -7.2 -10.8L-7.6 -2H-13L-13.4 -10C-14.4 -11 -15 -12.4 -15 -14Z"/><path fill="#A7AEB6" opacity=".7" d="M-13 -20C-10 -25 -4 -26 2 -25.6C-3 -23.4 -8 -22 -13 -20Z"/><path fill="#757C86" d="M4.4 -25C.4 -23 .6 -14 4.6 -11.4C8.6 -12 11 -18 10.4 -23.4C9 -25.4 6.4 -26 4.4 -25Z"/><path fill="#9A8F92" d="M5 -23C2.6 -21 3 -15.4 5.2 -13.4C7.6 -14.6 9 -18.4 8.8 -22Z"/><path fill="#F7F1DF" d="M15 -13.4C16.8 -10.6 19.4 -10 21.4 -11.4C19.6 -12 18 -13.4 17.4 -15Z"/><circle cx="14.4" cy="-20.4" r="1" fill="#1B1B1B"/><path fill="none" stroke="#6E757E" stroke-width="1" stroke-linecap="round" d="M-15 -17C-17 -14 -16.6 -11 -16.8 -8.6"/><path fill="#E6E2D8" d="M-12.8 -3H-7.8V-2H-12.8ZM3.6 -3H8.8V-2H3.6Z"/></g>' +
        '<g id="pgv-bird"><ellipse cx="0" cy="0" rx="6" ry="1" fill="#12240F" opacity=".2"/><path stroke="#7A5A38" stroke-width="1" stroke-linecap="round" fill="none" d="M.4 -3L0 0M-1.4 0H1.6M3 -3L3.2 0M1.8 0H4.8"/><path fill="#5D3B22" d="M-4 -6L-13 -2.6L-12.4 -5L-4 -9Z"/><path fill="#8A5A34" d="M-6 -6C-5 -10.4 0 -11.4 3 -11C3.6 -13.6 6 -14.6 8.2 -13.8C10 -13 10.6 -11.6 10.4 -10C10 -5.6 6 -2.4 1.4 -2.6C-2.4 -2.8 -5 -4 -6 -6Z"/><path fill="#E8743B" d="M9.9 -9.6C9.4 -5.8 6 -2.7 2 -2.7C3 -5.6 4.4 -8.4 7 -9.8Z"/><path fill="#5D3B22" d="M-6 -6.4C-4.6 -9.6 -.6 -10 2 -8.4C1 -5.4 -2 -4.4 -7.6 -4.4Z"/><path fill="#F2B63C" d="M10.2 -12.2L13.4 -11L10.3 -10.2Z"/><circle cx="8.2" cy="-11.6" r=".9" fill="#161009"/></g>' +
        '<g id="pgv-oyster"><ellipse cx="0" cy="-.6" rx="9" ry="1.4" fill="#12240F" opacity=".22"/><path fill="#7F786B" d="M-9 -2C-11 -7 -6 -12.4 1 -12C7 -11.6 11 -7 9 -2C6 .6 -6 .6 -9 -2Z"/><path fill="#B9B1A1" d="M-7.6 -2.6C-9 -6.6 -5 -11 1 -10.8C6 -10.6 9 -6.8 7.8 -2.8C5 -1 -5 -.8 -7.6 -2.6Z"/><path fill="none" stroke="#7F786B" stroke-width=".9" d="M-5.6 -2.4C-6 -5.6 -3.4 -8.4 1 -8.6C5 -8.4 6.4 -5.6 6 -2.6M-3.2 -2C-3.4 -4.4 -1.6 -6.2 1 -6.2C3.4 -6.2 4.4 -4.4 4 -2.2"/><path fill="#EFE8DA" opacity=".8" d="M-6 -8.4C-4 -10.4 -1 -10.6 1 -10.4C-1 -9.6 -4 -9 -6 -8.4Z"/></g>' +
        '<g id="pgv-tuft"><path class="pgv-tuft" d="M-4 0 C-4 -4 -3 -6 -2 -8 M0 0 C0 -5 0 -7 0.5 -10 M3.5 0 C3.5 -3.5 3 -5.5 2 -7.5"/></g>' +
        '<g id="pgv-tree"><rect class="pgv-trunk" x="-2" y="-12" width="4" height="12"/><circle class="pgv-crown" cx="0" cy="-20" r="11"/><circle class="pgv-crown2" cx="-5" cy="-23" r="6"/></g>' +
        '<g id="pgv-acacia"><path class="pgv-trunk-l" d="M0 0 L0 -14 M0 -12 L-6 -20 M0 -13 L6 -19"/><ellipse class="pgv-crown" cx="0" cy="-22" rx="18" ry="5"/></g>';
    }
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function drop(e){ e.classList.add('is-out'); setTimeout(function(){ if(e.parentNode) e.parentNode.removeChild(e); }, K.reduced() ? 0 : 380); }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }

    /* ---------------------------------------------------- controls on the picture */
    var cK = K.drag(layer, { key: 'apenv-pop-fence', label: 'Carrying capacity: drag the fence (how much meadow the herd can graze)', min: KMIN, max: KOFF, step: 100, value: st.K, chip: false, track: [0, 0, 1, 0],
      valuetext: function(v){ return v >= KOFF ? 'No limit: unlimited food' : 'K = ' + grp(v) + ' deer'; }, tag: function(v){ return v >= KOFF ? 'No limit' : 'K = ' + grp(v); }, tagSide: 'up',
      onInput: function(v){ if(v > KMAX && v < KOFF){ v = v - KMAX < KOFF - v ? KMAX : KOFF; cK.value(v); } hideCue(true); tourDid('fence'); setK(v); } });
    var cR = K.drag(layer, { label: 'Growth rate r: the share the herd adds each year when food is plentiful', min: 0.05, max: 0.6, step: 0.05, value: st.r, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'r = ' + v.toFixed(2) + ' a year'; }, tag: function(v){ return 'Grows ' + Math.round(v * 100) + '% a year'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('rate'); st.r = v; settingChanged(); } });
    var cLag = K.tap(layer, { label: 'Slow to feel crowding: the herd keeps breeding for 2 years after the meadow is full', box: [0, 0, 10, 10], pressed: false, chip: false,
      onClick: function(){ hideCue(true); st.lag = !st.lag; cLag.pressed(st.lag); settingChanged(); } });
    var spTaps = SPECIES.map(function(sp, i){ return K.tap(layer, { key: i === 0 ? 'apenv-pop-species' : null, label: sp.name + ': watch 100 newborns grow old', box: [0, 0, 10, 10], pressed: false, chip: false,
      onClick: function(){ hideCue(true); tourDid('species'); pickSpecies(sp.id); } }); });
    var cRiver = K.tap(layer, { key: 'apenv-pop-river', label: 'The river: tap to flood both habitats', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('flood'); flood(); } });
    cRiver.el.classList.add('pgv-rtap');
    var cue = K.cue(layer, { key: 'apenv-pop-fence', text: 'Drag the fence', side: 'below', at: function(){ return G ? cueAt() : [0, 0]; } });
    function cueAt(){
      if(st.tab === 'growth') return [G.fx(st.K) - 2, G.ktrack[1] + 26];
      if(st.tab === 'survivorship'){ var b = G.sp[0]; return [b.x + b.w / 2, b.y + b.h + 6]; }
      return [G.W * (G.phone ? 0.5 : 0.5), G.river.y + G.river.h + 4];
    }
    var cueTabs = {};
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      stopAll(); st.tab = v; st.take = false;
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml();
      if(!cueTabs[v] && K.reduced() === K.reduced()){ cueTabs[v] = true; }
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function stopAll(){ player.stop(); cancelAnimationFrame(raf); raf = 0; walkOn = false; floodOn = false; }

    /* ---------------------------------------------------- Growth */
    function setK(v){ st.K = v; settingChanged(); }
    function settingChanged(){ player.stop(); st.year = YEARS; prog.value(YEARS); st.take = false; cLag.el.hidden = st.tab !== 'growth' || st.K >= KOFF; paint(); }
    var herdEls = [], tuftEls = [];
    function drawGrowthStatic(){
      var I = G.isl, L = G.land, out = [];
      out.push('<rect x="' + I.x + '" y="' + I.y + '" width="' + I.w + '" height="' + I.h + '" fill="url(#pgv-sea)"/>');
      // the sea: slow swells, clipped to the picture
      out.push('<clipPath id="pgv-seac"><rect x="' + I.x + '" y="' + I.y + '" width="' + I.w + '" height="' + I.h + '"/></clipPath><g clip-path="url(#pgv-seac)">' + [0.05, 0.2, 0.38, 0.56, 0.74, 0.92].map(function(q, i){ return A.wave(I.x, I.x + I.w, I.y + I.h * q, 3, 56, null, 'fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="2" stroke-dasharray="26 30"', { d: 7 + i, back: i % 2 }); }).join('') + '</g>');
      // the island: an irregular coast around the land box
      var cx = (L.x0 + L.x1) / 2, cy = (L.y0 + L.y1) / 2, rx = (L.x1 - L.x0) / 2, ry = (L.y1 - L.y0) / 2, pts = [], sand = [];
      for(var a = 0; a < 48; a++){ var t = a / 48 * Math.PI * 2, wob = 1 + 0.035 * Math.sin(3 * t + 1) + 0.025 * Math.sin(7 * t), sx = Math.cos(t), sy = Math.sin(t), sq = Math.pow(Math.abs(sx), 0.6) * Math.sign(sx), sqy = Math.pow(Math.abs(sy), 0.6) * Math.sign(sy);
        pts.push([cx + sq * rx * wob, cy + sqy * ry * wob]); sand.push([cx + sq * (rx + 9) * wob, cy + sqy * (ry + 8) * wob]); }
      var path = function(P){ return 'M' + P.map(function(p){ return r1(p[0]) + ' ' + r1(p[1]); }).join(' L') + 'Z'; };
      G.coast = pts;
      out.push('<path class="fx-breathe" style="--fx-d:5s" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="9" stroke-linejoin="round" d="' + path(sand) + '"/><path d="' + path(sand) + '" transform="translate(0 5)" fill="#8E7A48" opacity=".55"/><path class="pgv-sand" d="' + path(sand) + '"/>');
      out.push('<clipPath id="pgv-isl-clip"><path d="' + path(pts) + '"/></clipPath>');
      out.push('<path class="pgv-rough" d="' + path(pts) + '"/>');
      // the land the herd cannot use (rock, boulders, trees): the meadow is drawn over its left part, up to the fence
      out.push('<g clip-path="url(#pgv-isl-clip)"><rect class="pgv-rock" x="' + r1(L.x0 - 20) + '" y="' + r1(L.y0 - 20) + '" width="' + r1(L.x1 - L.x0 + 40) + '" height="' + r1(L.y1 - L.y0 + 40) + '"/>');
      for(var b0 = 0; b0 < 44; b0++){ var bx = L.x0 + 10 + hash(b0, 7) * (L.x1 - L.x0), by = L.y0 + hash(b0, 8) * (L.y1 - L.y0); var bs = (0.6 + hash(b0, 9)) * (G.phone ? 0.75 : 1); out.push('<g transform="translate(' + r1(bx) + ' ' + r1(by) + ') scale(' + bs.toFixed(2) + ')"><ellipse cy="3" rx="9" ry="3" fill="#000" opacity=".18"/><path fill="#7E776B" d="M-8 3L-9 -2L-4 -7L3 -8L8 -3L8.4 3Z"/><path fill="#A9A294" d="M-9 -2L-4 -7L3 -8L1 -3L-5 -1Z"/><path fill="#918A7C" d="M1 -3L3 -8L8 -3L8.4 3L3 3Z"/></g>'); }
      for(var t2 = 0; t2 < 14; t2++){ var tx2 = L.x0 + 16 + hash(t2, 11) * (L.x1 - L.x0 - 10), ty2 = L.y0 + 22 + hash(t2, 12) * (L.y1 - L.y0 - 30); if(tx2 < L.x1 - 6 && inIsland(tx2, ty2)) out.push(A.tree(tx2, ty2, G.phone ? 28 : 40, t2 % 3 ? 'pine' : 'oak', 1, t2)); }
      out.push('</g>');
      gBg.innerHTML = out.join('');
    }
    function inIsland(x, y){
      var P = G.coast, c = false;
      for(var i = 0, j = P.length - 1; i < P.length; j = i++){ if(((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c; }
      return c;
    }
    /* the spots where deer stand: a jittered grid over the meadow (left of the fence, inside the coast, off the doe) */
    var spotMemo = {};
    function spots(fx, n){
      var mk0 = r1(fx) + '/' + G.W + 'x' + G.H;
      if(spotMemo.k !== mk0){ spotMemo = { k: mk0, v: spots0(fx) }; }
      return spotMemo.v;
    }
    function spots0(fx){
      var n = 200, L = G.land, s = G.phone ? 22 : 28, out = [], cols = Math.max(3, Math.floor((fx - L.x0 - 10) / s));
      for(var row = 0; out.length < n + 40 && row < 40; row++){
        for(var col = 0; col < cols; col++){
          var x = L.x0 + 14 + (col + 0.5 + (row % 2) * 0.5) * (fx - L.x0 - 24) / cols + (hash(row * 31 + col, 1) - 0.5) * s * 0.4;
          var y = L.y0 + 20 + row * s * 0.62 + (hash(row * 31 + col, 2) - 0.5) * 5;
          if(y > L.y1 - 6) break;
          if(x > fx - 14 || !inIsland(x - 14, y) || !inIsland(x + 18, y - 18)) continue;
          if(Math.abs(x - G.doe.x) < (G.phone ? 46 : 60) && y > G.doe.y - 28) continue;
          out.push([x, y]);
        }
      }
      // fill from the middle outward so a small herd sits together
      var mx = (L.x0 + fx) / 2, my = (L.y0 + L.y1) / 2;
      out.sort(function(a, b){ return Math.hypot(a[0] - mx, (a[1] - my) * 1.4) - Math.hypot(b[0] - mx, (b[1] - my) * 1.4); });
      return out;
    }
    function paintGrowth(){
      var s = sim(), sc = scaleFor(s), yi = Math.floor(st.year), N = s.n[yi], Kt = s.K[yi], L = G.land, fx = G.fx(st.K), mdl = model();
      var load = mdl === 'exp' ? 0 : N / Math.max(1, Kt), dmg = mdl === 'over' ? Math.max(0, 1 - Kt / s.K[0]) : 0;
      // the meadow (left of the fence) over the land the herd cannot use: the land, boulders and trees are drawn once
      // (drawGrowthStatic); per frame only the meadow's width, the fence's place, the sign and the grass change
      var nf2 = st.r >= 0.45 ? 3 : st.r >= 0.25 ? 2 : 1, tufts = Math.round(34 * Math.max(0, 1 - Math.min(1, load * 0.75) - dmg * 0.6)), gcol = grassColor(load, dmg), nBare = dmg > 0.02 ? Math.round(dmg * 26) : 0;
      if(!G.mid){
        gMid.innerHTML = '<clipPath id="pgv-mclip"><rect class="pgv-mclipr" x="0" y="0" width="10" height="10"/></clipPath><g clip-path="url(#pgv-isl-clip)"><rect class="pgv-mead"/></g>' +
          '<g class="pgv-grass" clip-path="url(#pgv-mclip)"></g><g class="pgv-fencew"></g><g class="pgv-signw"></g><g class="pgv-doew"></g>';
        G.mid = { mead: gMid.querySelector('.pgv-mead'), clip: gMid.querySelector('.pgv-mclipr'), grass: gMid.querySelector('.pgv-grass'), fence: gMid.querySelector('.pgv-fencew'), sign: gMid.querySelector('.pgv-signw'), doe: gMid.querySelector('.pgv-doew') };
        var fy0 = L.y0 - 6, fy1 = L.y1 + 6, posts = Math.max(4, Math.round((fy1 - fy0) / 22)), fo = ['<line x1="0" y1="' + r1(fy0) + '" x2="0" y2="' + r1(fy1) + '" class="pgv-rail"/><line x1="3" y1="' + r1(fy0 + 4) + '" x2="3" y2="' + r1(fy1 - 4) + '" class="pgv-rail2"/>'];
        for(var k = 0; k <= posts; k++){ var yy = fy0 + (fy1 - fy0) * k / posts; fo.push('<rect class="pgv-post" x="-3" y="' + r1(yy - 7) + '" width="7" height="12" rx="1.5"/>'); }
        G.mid.fence.innerHTML = '<g class="pgv-fence">' + fo.join('') + '</g>';
      }
      var M0 = G.mid;
      M0.mead.setAttribute('x', r1(L.x0 - 20)); M0.mead.setAttribute('y', r1(L.y0 - 20)); M0.mead.setAttribute('width', r1(Math.max(0, fx - L.x0 + 20))); M0.mead.setAttribute('height', r1(L.y1 - L.y0 + 40)); M0.mead.style.fill = gcol;
      M0.clip.setAttribute('x', r1(L.x0 - 20)); M0.clip.setAttribute('y', r1(L.y0 - 20)); M0.clip.setAttribute('width', r1(Math.max(0, fx - L.x0 + 18))); M0.clip.setAttribute('height', r1(L.y1 - L.y0 + 40));
      var gKey0 = tufts + '/' + nBare;
      if(M0.gk !== gKey0){ M0.gk = gKey0; var go = [];
        for(var p = 0; p < nBare; p++){ var px = L.x0 + 10 + hash(p, 21) * (L.x1 - L.x0 - 20) * 0.8, py = L.y0 + 10 + hash(p, 22) * (L.y1 - L.y0 - 20); if(inIsland(px, py)) go.push('<ellipse class="pgv-bare" cx="' + r1(px) + '" cy="' + r1(py) + '" rx="' + r1(10 + hash(p, 23) * 14) + '" ry="' + r1(5 + hash(p, 23) * 6) + '"/>'); }
        for(var u = 0; u < tufts * 1.6; u++){ var ux = L.x0 + 8 + hash(u, 31) * (L.x1 - L.x0 - 16), uy = L.y0 + 12 + hash(u, 32) * (L.y1 - L.y0 - 16); if(inIsland(ux, uy)) go.push('<use href="#pgv-tuft" transform="translate(' + r1(ux) + ' ' + r1(uy) + ')"/>'); }
        M0.grass.innerHTML = go.join(''); }
      M0.fence.hidden = mdl === 'exp'; M0.fence.firstChild.setAttribute('transform', 'translate(' + r1(fx) + ' 0)');
      if(mdl !== 'exp'){
        var sgx = fx + 8, sgy = L.y1 - (G.phone ? 36 : 44), lab = 'Slow to feel crowding', fs = G.f.small, w0 = tw(lab, fs, 800) + 34;
        var sx0 = Math.min(sgx, L.x1 + 12 - w0);
        if(sx0 < sgx - 2) sx0 = Math.max(fx - w0 - 6, L.x0);
        G.sign = [sx0, sgy - 15, w0, 30];
        var sKey = r1(sx0) + '/' + st.lag;
        if(M0.sk !== sKey){ M0.sk = sKey; M0.sign.innerHTML = '<g class="pgv-sign' + (st.lag ? ' is-on' : '') + '"><rect x="' + r1(sx0) + '" y="' + r1(sgy - 14) + '" width="' + r1(w0) + '" height="28" rx="8"/><circle cx="' + r1(sx0 + 14) + '" cy="' + r1(sgy) + '" r="6" class="pgv-sign-dot"/>' + T_(sx0 + 25, sgy + fs * 0.36, lab, 'pgv-sign-t', 'start', fs) + '</g>'; }
      } else { G.sign = null; M0.sign.innerHTML = ''; M0.sk = null; }
      if(M0.nf !== nf2){ M0.nf = nf2; var dd = ['<g class="pgv-doe">' + A.animal('deer-graze', G.doe.x, G.doe.y, G.phone ? 27 : 34, { flip: 1 })];
        for(var fw = 0; fw < nf2; fw++) dd.push('<g class="fx-hop" style="--fx-l:-' + (fw * 1.1).toFixed(1) + 's"><use href="#pgv-fawn" transform="translate(' + r1(G.doe.x - (G.phone ? 26 : 34) - fw * (G.phone ? 15 : 19)) + ' ' + r1(G.doe.y + 2) + ') scale(' + (G.phone ? 1 : 1.25) + ')"/></g>');
        M0.doe.innerHTML = dd.join('') + '</g>'; }
      // the herd: one element per drawn deer, kept between frames (new ones grow in, removed ones fade)
      var n = Math.round(N / sc), sp = spots(fx, n), gh = gTop.querySelector('.pgv-herd');
      if(!gh){ gh = mk('g', 'pgv-herd'); gTop.appendChild(gh); }
      // while a value is moving fast (a drag, the time bar, Watch it happen) the deer follow it directly; a single step eases
      var nowT = performance.now(); gh.classList.toggle('is-live', nowT - (G.lastHerd || 0) < 120); G.lastHerd = nowT;
      var fit = Math.min(n, sp.length);
      for(var i = 0; i < Math.max(fit, herdEls.length); i++){
        var e = herdEls[i];
        if(i < fit){
          if(!e){ if(i % 6 === 2 && i < 60){ e = mk('g', 'pgv-d is-in', {}); e.innerHTML = A.animal('deer-graze', 0, 0, 22.4, { flip: 1, l: -(i * 0.83 % 6).toFixed(1) }); } else { e = mk('use', 'pgv-d is-in', {}); e.setAttribute('href', '#pgv-deer'); } gh.appendChild(e); herdEls[i] = e; requestAnimationFrame((function(x){ return function(){ x.classList.remove('is-in'); }; })(e)); }
          e.classList.remove('is-out');
          var flip = hash(i, 41) > 0.5 ? -1 : 1, s0 = G.phone ? 0.78 : 0.95;
          e.style.transform = 'translate(' + r1(sp[i][0]) + 'px,' + r1(sp[i][1]) + 'px) scale(' + (flip * s0) + ',' + s0 + ')';
        } else if(e){ drop(e); herdEls[i] = null; }
      }
      herdEls.length = fit;
      G.drawnDeer = fit; G.scale = sc; G.N = N; G.over = n > sp.length;
      // the count and the scale, top left of the island
      var I = G.isl, top = [];
      top.push(pill(I.x + 12, I.y + 22, 'Year ' + yi + ': ' + big(N) + ' deer', 'pgv-count', G.f.pill, 'start'));
      // a herd smaller than one drawn deer says so, instead of an empty meadow without a word (review S20)
      top.push(T_(I.x + 14, I.y + 50, fit < 1 && N > 0 ? 'Too few to draw: 1 deer drawn = ' + grp(sc) : '1 deer drawn = ' + grp(sc), 'pgv-scale', 'start', G.f.small));
      var cap = gTop.querySelector('.pgv-cap'); if(!cap){ cap = mk('g', 'pgv-cap'); gTop.insertBefore(cap, gh); }
      cap.innerHTML = top.join('');
      // the graph
      var gg = gTop.querySelector('.pgv-graph'); if(!gg){ gg = mk('g', 'pgv-graph'); gTop.appendChild(gg); }
      var gr = G.gr, o = { W: gr.w, H: gr.h, marker: yi, unit: 'deer', labels: true, ghost: st.year < YEARS, upto: yi };
      if(mdl === 'exp'){ o.showK = false; o.yMax = 6000; }
      gg.setAttribute('transform', 'translate(' + r1(gr.x) + ' ' + r1(gr.y) + ')');
      var gKey = [mdl, st.K, st.r, yi, o.ghost, gr.w, gr.h].join('|');
      if(gKey !== G.gKey){ G.gKey = gKey; gg.innerHTML = '<rect class="pgv-gcard" x="0" y="0" width="' + r1(gr.w) + '" height="' + r1(gr.h) + '" rx="12"/>' + growthSvg(s, o); }
      // controls on the picture
      cK.place([G.ktrack[0], G.ktrack[1], G.ktrack[2], G.ktrack[3]]);
      cR.place(G.rtrack);
      if(G.sign) cLag.place(G.sign);
      cLag.el.hidden = !G.sign;
      // the cause line
      var phz = S.phase(s, yi), setting = mdl === 'exp' ? 'No limit' : 'K = ' + grp(st.K) + ' deer';
      var PW = { lag: 'Lag: few breeders', exponential: mdl === 'exp' ? 'Exponential: no limit' : 'Exponential: fast growth', slowing: 'Slowing: the meadow fills', 'at K': 'At K: births = deaths', overshoot: 'Overshoot: past K', dieback: 'Dieback: food runs out' };
      var low = mdl === 'over' && yi > s.peakT;
      if(low && phz === 'at K') PW['at K'] = 'Settles at a lower K';
      if(low && phz === 'slowing') PW.slowing = 'Regrowing, lower K';
      if(low && phz === 'exponential') PW.exponential = 'Regrowing after the crash';
      var res = mdl === 'exp' ? 'Year ' + yi + ': ' + big(N) + ' deer' : yi >= YEARS && phz === 'at K' && !low ? 'Levels off at ' + grp(N) : 'Year ' + yi + ': ' + big(N) + ' deer';
      if(st.take && st.year >= YEARS) cause.take(mdl === 'exp' ? 'With unlimited food the herd grows faster and faster: a J-curve. No real habitat allows that for long.' : mdl === 'over' ? 'A herd slow to feel crowding overshoots K, eats the meadow bare and crashes below the old carrying capacity.' : 'Limited food bends the J into an S: growth slows as the meadow fills and levels off at the carrying capacity.');
      else cause.set([{ t: setting, role: 'k' }, { t: PW[phz], role: PHASE_CLS[phz] }, { t: res, role: 'n' }]);
      live.textContent = cause.text();
      prog.name('Year ' + yi);
    }
    function grassColor(load, dmg){
      var g0 = [98, 158, 70], g1 = [184, 160, 96], f = Math.max(0, Math.min(1, (load - 0.55) * 0.9 + dmg * 1.2));
      if(document.documentElement.getAttribute('data-theme') === 'dark'){ g0 = [52, 104, 52]; g1 = [112, 98, 60]; }
      return 'rgb(' + [0, 1, 2].map(function(k){ return Math.round(g0[k] + (g1[k] - g0[k]) * f); }).join(',') + ')';
    }

    /* ---------------------------------------------------- Survivorship */
    var walkOn = false, walkers = [];
    function pickSpecies(id){
      st.sp = id; st.take = false; spTaps.forEach(function(t, i){ t.pressed(SPECIES[i].id === id); });
      cancelAnimationFrame(raf); raf = 0;
      if(K.reduced()){ st.sx = 1; xfade(); paint(); st.take = true; paint(); return; }
      st.sx = 0; walkOn = true; var t0 = 0;
      function fr(t){ if(!walkOn) return; if(!t0) t0 = t; st.sx = Math.min(1, (t - t0) / 3600); paint(); if(st.sx < 1) raf = requestAnimationFrame(fr); else { walkOn = false; raf = 0; st.take = true; paint(); } }
      raf = requestAnimationFrame(fr);
    }
    function drawSurvStatic(){
      var out = ['<rect x="0" y="0" width="' + G.W + '" height="' + G.H + '" fill="url(#pgv-sky)"/>'];
      // the three species cards
      SPECIES.forEach(function(sp, i){
        var b = G.sp[i], cx = b.x + b.w / 2;
        out.push('<rect class="pgv-spcard" x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" rx="14"/>');
        var ih = b.h - 26, ground = ['#D9BC74', '#9CCB6A', '#5FA8D3'][i], sk = ['#F6E3B8', '#CFE8F7', '#BFE3F3'][i], cid = 'pgv-spc' + i;
        out.push('<clipPath id="' + cid + '"><rect x="' + r1(b.x + 5) + '" y="' + r1(b.y + 5) + '" width="' + r1(b.w - 10) + '" height="' + r1(ih - 2) + '" rx="10"/></clipPath><g clip-path="url(#' + cid + ')"><rect x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" fill="' + sk + '"/>' + (i === 2 ? '<rect x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" fill="#7CC0E0"/>' + A.wave(b.x, b.x + b.w, b.y + 14, 2, 26, b.y, 'fill="#D9F1FB"', { d: 4 }) + '<rect x="' + r1(b.x) + '" y="' + r1(b.y + b.h * 0.55) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" fill="#D8C79A"/>' + A.weed(b.x + b.w * 0.16, b.y + b.h * 0.62, b.h * 0.34, 1) + A.weed(b.x + b.w * 0.86, b.y + b.h * 0.62, b.h * 0.28, 2) : '<path fill="' + ground + '" d="M' + r1(b.x) + ' ' + r1(b.y + b.h * 0.5) + 'q' + r1(b.w * 0.3) + ' -8 ' + r1(b.w * 0.55) + ' 0t' + r1(b.w * 0.5) + ' -3V' + r1(b.y + b.h) + 'H' + r1(b.x) + 'Z"/>') + '</g>');
        var sc = (G.phone ? 1.6 : 2.2) * (sp.key === 'elephant' ? 1 : sp.key === 'bird' ? 1.25 : 1.3), cy = b.y + b.h * 0.6;
        out.push('<use href="#pgv-' + (sp.key === 'elephant' ? 'ele' : sp.key) + '" transform="translate(' + r1(cx - 2) + ' ' + r1(cy) + ') scale(' + sc + ')"/>');
        out.push(T_(cx, b.y + b.h - 8, sp.name, 'pgv-spname', 'middle', G.f.lab));
      });
      // the age road
      var R = G.road, y = R.y, hb = G.band / 2, x0 = (G.wide ? G.spw + 14 : 6);
      out.push('<rect class="pgv-road" x="' + r1(x0) + '" y="' + r1(y - hb) + '" width="' + r1(R.x1 + 14 - x0) + '" height="' + r1(G.band) + '" rx="10"/>');
      out.push('<line class="pgv-start" x1="' + r1(R.x0) + '" x2="' + r1(R.x0) + '" y1="' + r1(y - hb) + '" y2="' + r1(y + hb) + '"/>');
      [0, 0.25, 0.5, 0.75, 1].forEach(function(f){ var x = R.x0 + (R.x1 - R.x0) * f; out.push('<line class="pgv-rtick" x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(y + hb) + '" y2="' + r1(y + hb + 6) + '"/>' + T_(x, y + hb + 20, f === 0 ? 'birth' : Math.round(f * 100) + '%', 'pgv-tk', f === 1 ? 'end' : 'middle', G.f.small)); });
      out.push(T_(R.x1 + 12, y - hb - 10, 'age: % of the longest life', 'pgv-axl', 'end', G.f.small));
      gBg.innerHTML = out.join('');
    }
    function survY(v){ var g = G.sg, T0 = 44, B = g.h - 44; return g.y + B - (B - T0) * Math.log10(Math.max(1, v)) / 3; }
    function survX(f){ var g = G.sg, L = G.phone ? 46 : 60, R = g.w - (G.phone ? 16 : 26); return g.x + L + (R - L) * f; }
    function paintSurv(){
      var sp = SPECIES.filter(function(x){ return x.id === st.sp; })[0], R = G.road, out = [];
      // the 100 walkers: a block of 10 x 10 that walks right; each stops and fades where it dies
      var gw = gMid.querySelector('.pgv-walk'); if(!gw){ gw = mk('g', 'pgv-walk'); gMid.appendChild(gw); }
      var key = sp ? sp.key : '';
      if(gw.getAttribute('data-k') !== key){ gw.innerHTML = ''; walkers = []; gw.setAttribute('data-k', key);
        if(sp){ for(var i = 0; i < 100; i++){ var e = mk('use', 'pgv-wk'); e.setAttribute('href', '#pgv-' + (sp.key === 'elephant' ? 'ele' : sp.key)); gw.appendChild(e); walkers.push({ el: e, k: 100 - i, d: deathAge(sp.curve, 100 - i) }); } } }
      var alive = 0, x = st.sx, rows = 10, bw = G.bw, rowH = G.rowH, s0 = sp ? rowH * 1.55 / ({ elephant: 26, bird: 11, oyster: 12 })[sp.key] : 1;
      walkers.forEach(function(w, i){
        var row = i % rows, col = Math.floor(i / rows), dead = w.d < x - 1e-9, xx = Math.min(x, w.d);
        var px = R.x0 + (R.x1 - R.x0) * xx - (col + 0.5) * bw + (row % 2) * bw * 0.3, py = R.y - G.band / 2 + 8 + (row + 1) * rowH;
        w.el.style.transform = 'translate(' + r1(px) + 'px,' + r1(py) + 'px) scale(' + r1(s0 * 100) / 100 + ')';
        w.el.classList.toggle('is-dead', dead);
        if(!dead) alive++;
      });
      G.alive = alive;
      gMid.querySelectorAll('.pgv-wlab').forEach(function(e){ e.remove(); });
      // the graph: all three curves faint for comparison, the chosen one drawing as they walk
      var g = G.sg, gg = gTop.querySelector('.pgv-sgraph'); if(!gg){ gg = mk('g', 'pgv-sgraph'); gTop.appendChild(gg); }
      var L = survX(0), Rr = survX(1), o = [];
      o.push('<rect class="pgv-gcard" x="' + r1(g.x) + '" y="' + r1(g.y) + '" width="' + r1(g.w) + '" height="' + r1(g.h) + '" rx="12"/>');
      [1, 10, 100, 1000].forEach(function(v){ var yy = survY(v); o.push('<line class="pg-grid" x1="' + r1(L) + '" x2="' + r1(Rr) + '" y1="' + r1(yy) + '" y2="' + r1(yy) + '"/>' + T_(L - 7, yy + 4, nf(v), 'pg-tk', 'end')); });
      [0.5, 1].forEach(function(f){ o.push(T_(survX(f), survY(1) + 22, Math.round(f * 100) + '%', 'pg-tk', f === 1 ? 'end' : 'middle')); });
      o.push(T_(survX(0), survY(1) + 22, 'birth', 'pg-tk', 'start'));
      o.push(T_(L, g.y + 18, 'survivors of 1,000 born (log scale)', 'pg-axl', 'start'));
      ['I', 'II', 'III'].forEach(function(t){
        var on = sp && sp.curve === t, pts = [];
        for(var j = 0; j <= 50; j++){ var f = j / 50; if(on && f > x + 1e-9) break; pts.push(r1(survX(f)) + ',' + r1(survY(survAt(t, f)))); }
        if(on && x < 1) pts.push(r1(survX(x)) + ',' + r1(survY(survAt(t, x))));
        o.push('<polyline class="pg-surv s-' + t + (on ? ' is-sel' : ' is-dim') + '" points="' + pts.join(' ') + '"/>');
        var lf = { I: 0.62, II: 0.3, III: 0.2 }[t], ly = survY(survAt(t, lf)) + (t === 'III' ? 18 : -10), lx = survX(lf) + (t === 'II' ? 6 : 0);
        if(!on || x >= lf) o.push('<g class="pg-sl s-' + t + (on ? '' : ' is-dim') + '">' + T_(lx, ly, 'Type ' + t, '', t === 'II' ? 'start' : 'middle') + '</g>');
      });
      if(sp){ var cy2 = survY(Math.max(1, survAt(sp.curve, x))); o.push('<circle class="pgv-sdot s-' + sp.curve + '" cx="' + r1(survX(x)) + '" cy="' + r1(cy2) + '" r="6"/>'); }
      gg.innerHTML = o.join('');
      // the count on the road
      var cg = gTop.querySelector('.pgv-left'); if(!cg){ cg = mk('g', 'pgv-left'); gTop.appendChild(cg); }
      var py0 = R.y - G.band / 2 - 20, px0 = G.wide ? G.spw + 14 : 6;
      if(sp) cg.innerHTML = pill(px0, py0, alive + ' of 100 alive', 'pgv-count', G.f.pill, 'start');
      else cg.innerHTML = pill((R.x0 + R.x1) / 2, R.y, 'Tap a species', 'pgv-ask', G.f.pill, 'middle');
      SPECIES.forEach(function(s2, i){ var b = G.sp[i]; spTaps[i].place([b.x, b.y, b.w, b.h]); spTaps[i].el.hidden = false; });
      if(!sp){ cause.set([{ t: 'Pick a species', role: 'n' }, { t: '100 newborns walk to old age', role: 'k' }]); return; }
      var pct = Math.round(x * 100);
      if(st.take && x >= 1) cause.take('Survivorship curves show when individuals die: Type I late in life, Type II at a steady rate, Type III mostly young.');
      else cause.set([{ t: sp.name, role: 'sp' }, { t: 'Type ' + sp.curve + ': ' + (sp.curve === 'I' ? 'most die old' : sp.curve === 'II' ? 'steady losses' : 'most die young'), role: 's-' + sp.curve }, { t: (x <= 0 ? 'Birth' : 'Age ' + pct + '%') + ': ' + alive + ' of 100 alive', role: 'n' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- r and K */
    var floodOn = false, rkEls = { m: [], e: [] };
    function flood(){
      if(st.rk !== 'before') return;
      cancelAnimationFrame(raf);
      cRiver.el.hidden = true; again.hidden = false;
      if(K.reduced()){ st.rk = 'after'; st.rt = 0; st.flood = 0; prog.value(0); xfade(); paint(); return; }
      st.rk = 'flood'; st.flood = 0; floodOn = true; var t0 = 0;
      function fr(t){ if(!floodOn) return; if(!t0) t0 = t; st.flood = Math.min(1, (t - t0) / 2000); paint(); if(st.flood < 1) raf = requestAnimationFrame(fr); else { floodOn = false; raf = 0; st.rk = 'after'; st.rt = 0; st.flood = 0; prog.value(0); paint(); player.start(); } }
      raf = requestAnimationFrame(fr);
    }
    function rkReset(){ stopAll(); st.rk = 'before'; st.rt = 0; st.flood = 0; st.take = false; again.hidden = true; cRiver.el.hidden = false; xfade(); paint(); }
    function rkNow(){
      // shares of K drawn now: before = 1; during the flood the water takes 80% as it peaks; after = the recovery
      if(st.rk === 'before') return { m: 1, e: 1 };
      if(st.rk === 'flood'){ var f = Math.min(1, Math.max(0, (st.flood - 0.25) / 0.35)); return { m: 1 - (1 - RK.left) * f, e: 1 - (1 - RK.left) * f }; }
      return { m: at(RKS.m, st.rt), e: at(RKS.e, st.rt) };
    }
    function drawRkStatic(){
      var out = [];
      G.hab.forEach(function(h, i){
        out.push('<rect x="' + r1(h.x) + '" y="' + r1(h.y) + '" width="' + r1(h.w) + '" height="' + r1(h.h) + '" fill="url(#pgv-sky)"/>');
        var gy = h.y + h.h * 0.42;
        out.push('<path class="pgv-hill' + (i ? ' is-sav' : '') + '" d="M' + r1(h.x) + ' ' + r1(gy) + ' C' + r1(h.x + h.w * 0.3) + ' ' + r1(gy - 18) + ' ' + r1(h.x + h.w * 0.6) + ' ' + r1(gy + 8) + ' ' + r1(h.x + h.w) + ' ' + r1(gy - 10) + ' L' + r1(h.x + h.w) + ' ' + r1(h.y + h.h) + ' L' + r1(h.x) + ' ' + r1(h.y + h.h) + 'Z" fill="url(#' + (i ? 'pgv-sav' : 'pgv-mead') + ')"/>');
        out.push(A.cloud(h.x + h.w * 0.44, h.y + h.h * 0.24, Math.min(90, h.w * 0.2), { i: i + 1, op: 0.85, amp: 20 }));
        if(i === 0){ out.push(A.grass(h.x, h.x + h.w, gy + 8, 11, Math.round(h.w / 7), 4)); for(var w = 0; w < 18; w++) out.push('<use href="#pgv-tuft" transform="translate(' + r1(h.x + 10 + hash(w, 51) * (h.w - 20)) + ' ' + r1(gy + 10 + hash(w, 52) * (h.h * 0.55)) + ') scale(1.2)"/>'); }
        else { for(var a = 0; a < 3; a++) out.push('<g transform="translate(' + r1(h.x + h.w * (0.18 + a * 0.32)) + ' ' + r1(gy + 3) + ') scale(' + (G.phone ? 1 : 1.5) * [1, 1.2, 0.9][a] + ')"><ellipse rx="15" ry="1.8" fill="#000" opacity=".18"/><g class="fx-sway" style="--fx-l:-' + a * 1.4 + 's"><path fill="none" stroke="#6B4F2A" stroke-width="2" stroke-linecap="round" d="M0 0Q1 -8 0 -13M0 -11L-8 -20M0 -12L7 -20M0 -13L0 -21"/><path fill="#4E7A34" d="M-19 -20Q-17 -25 -8 -25Q0 -29 9 -25Q18 -25 19 -20Q0 -17 -19 -20Z"/><path fill="#7FA84C" d="M-15 -22Q-10 -25.6 0 -26Q9 -26 14 -22.6Q0 -23.6 -15 -22Z"/></g></g>'); }
        out.push(pill(h.x + 12, h.y + 22, i ? 'Elephants (K-selected)' : 'Field mice (r-selected)', 'pgv-hname', G.f.pill, 'start'));
      });
      gBg.innerHTML = out.join('');
    }
    function placeAnimals(h, n, kind, rows){
      var gy = h.y + h.h * 0.5, xs = [], cols = Math.ceil(40 / rows), sx = (h.w - 40) / cols, sy = (h.y + h.h - 12 - gy) / rows;
      for(var i = 0; i < n; i++){ var row = i % rows, col = Math.floor(i / rows) % cols, layer2 = Math.floor(i / 40); xs.push([h.x + 24 + (col + 0.5 + (row % 2) * 0.4) * sx + (hash(i, kind === 'm' ? 61 : 62) - 0.5) * sx * 0.5 + layer2 * 6, gy + 8 + (row + 0.6) * sy + layer2 * 4]); }
      return xs;
    }
    function paintRk(){
      var now = rkNow(), hm = G.hab[0], he = G.hab[1], nm = Math.round(now.m * RK.mK / RK.mPer), ne = Math.round(now.e * RK.eK / RK.ePer);
      var drown = st.rk === 'flood' ? st.flood : 0;
      [['m', hm, nm, 'pgv-mouse', G.phone ? 0.9 : 1.15, 4], ['e', he, ne, 'pgv-ele', G.phone ? 0.42 : 0.62, 4]].forEach(function(a){
        var kind = a[0], h = a[1], n = a[2], gg = gMid.querySelector('.pgv-' + kind); if(!gg){ gg = mk('g', 'pgv-' + kind); gMid.appendChild(gg); }
        var pos = placeAnimals(h, Math.max(n, rkEls[kind].length), kind, a[5]), els = rkEls[kind];
        for(var i = 0; i < Math.max(n, els.length); i++){
          var e = els[i];
          if(i < n){ if(!e){ e = mk('use', 'pgv-an is-in'); e.setAttribute('href', '#' + a[3]); gg.appendChild(e); els[i] = e; requestAnimationFrame((function(x){ return function(){ x.classList.remove('is-in'); }; })(e)); } e.style.transform = 'translate(' + r1(pos[i][0]) + 'px,' + r1(pos[i][1] - (drown > 0 && drown < 0.6 ? Math.sin(drown * 9 + i) * 2 : 0)) + 'px) scale(' + (hash(i, 71) > 0.5 ? -a[4] : a[4]) + ',' + a[4] + ')'; }
          else if(e){ drop(e); els[i] = null; }
        }
        els.length = n;
      });
      // the counts
      var cg = gTop.querySelector('.pgv-rkc'); if(!cg){ cg = mk('g', 'pgv-rkc'); gTop.appendChild(cg); }
      var M = Math.round(now.m * RK.mK), E = Math.round(now.e * RK.eK);
      cg.innerHTML = pill(hm.x + hm.w - 12, hm.y + 22, grp(M) + ' mice', 'pgv-count is-m', G.f.pill, 'end') + pill(he.x + he.w - 12, he.y + 22, grp(E) + ' elephants', 'pgv-count is-e', G.f.pill, 'end') +
        T_(hm.x + 14, hm.y + 50, '1 mouse drawn = ' + RK.mPer, 'pgv-scale', 'start', G.f.small);
      // the river, and the flood water over both habitats
      var R = G.river, rv = gMid.querySelector('.pgv-river'); if(!rv){ rv = mk('g', 'pgv-river'); gMid.appendChild(rv); }
      var lvl = st.rk === 'flood' ? Math.sin(Math.min(1, st.flood) * Math.PI) : 0, top = R.y - lvl * (G.phone ? 2 * G.hab[0].h * 0.6 : G.hab[0].h * 0.62);
      rv.innerHTML = '<rect class="pgv-water" x="0" y="' + r1(top) + '" width="' + G.W + '" height="' + r1(R.y + R.h - top) + '" fill="url(#pgv-riv)"/>' +
        A.wave(0, G.W, top + 2, 2.5, 40, top + 10, 'fill="#fff" opacity=".4"', { d: 2.6 }) + [0.35, 0.7].map(function(q, i){ return A.wave(0, G.W, top + (R.y + R.h - top) * q, 2, 60, null, 'fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" stroke-dasharray="30 44"', { d: 3 + i }); }).join('') +
        (st.rk === 'before' ? T_(G.W / 2, R.y + R.h / 2 + 5, 'River', 'pgv-rname', 'middle', G.f.lab) : '');
      cRiver.place([G.W * 0.25, R.y + 2, G.W * 0.5, R.h - 4]);
      cRiver.el.hidden = st.rk !== 'before';
      // the graph: both as a share of K over the years after the flood
      var g = G.rg, gg2 = gTop.querySelector('.pgv-rgraph'); if(!gg2){ gg2 = mk('g', 'pgv-rgraph'); gTop.appendChild(gg2); }
      var L = g.x + (G.phone ? 46 : 58), Rr = g.x + g.w - (G.phone ? 14 : 24), T0 = g.y + 30, B = g.y + g.h - 34, yMax = 1.5;
      var X = function(t){ return L + (Rr - L) * t / YEARS; }, Y = function(v){ return B - (B - T0) * Math.min(v, yMax) / yMax; }, o = [];
      o.push('<rect class="pgv-gcard" x="' + r1(g.x) + '" y="' + r1(g.y) + '" width="' + r1(g.w) + '" height="' + r1(g.h) + '" rx="12"/>');
      [0, 0.5, 1, 1.5].forEach(function(v){ o.push('<line class="pg-grid" x1="' + r1(L) + '" x2="' + r1(Rr) + '" y1="' + r1(Y(v)) + '" y2="' + r1(Y(v)) + '"/>' + T_(L - 6, Y(v) + 4, Math.round(v * 100) + '%', 'pg-tk', 'end')); });
      [10, 20, 30, 40].forEach(function(t){ o.push(T_(X(t), B + 17, String(t), 'pg-tk', 'middle')); });
      o.push('<line class="pg-K" x1="' + r1(L) + '" x2="' + r1(Rr) + '" y1="' + r1(Y(1)) + '" y2="' + r1(Y(1)) + '"/>' + T_(L + 4, Y(1) - 6, 'K', 'pg-Kl', 'start'));
      o.push(T_(L, g.y + 18, 'share of K (100% = full)', 'pg-axl', 'start'));
      if(g.w > 360) o.push(T_(Rr, g.y + 18, 'years after the flood', 'pg-axl', 'end'));
      if(st.rk === 'after'){
        var upto = st.rt;
        ['m', 'e'].forEach(function(k){ var arr = RKS[k], pts = []; for(var t = 0; t <= Math.floor(upto); t++) pts.push(r1(X(t)) + ',' + r1(Y(arr[t]))); pts.push(r1(X(upto)) + ',' + r1(Y(at(arr, upto)))); o.push('<polyline class="pgv-rline is-' + k + '" points="' + pts.join(' ') + '"/><circle class="pgv-rdot is-' + k + '" cx="' + r1(X(upto)) + '" cy="' + r1(Y(at(arr, upto))) + '" r="5.5"/>'); });
        var lm = Y(at(RKS.m, upto)), le = Y(at(RKS.e, upto)), xd = X(upto), endR = xd > Rr - 96, xe = endR ? xd - 10 : xd + 10;
        if(endR){ lm -= 12; le -= 12; }
        if(Math.abs(lm - le) < 22){ if(lm < le) le = lm + 22; else lm = le + 22; }
        if(endR && Math.abs(Math.max(lm, le) - (Y(at(RKS.m, upto)) + Y(at(RKS.e, upto))) / 2) < 9){ var dd = 10; lm -= dd; le -= dd; }
        o.push(T_(xe, lm + 4, 'mice', 'pgv-rl is-m', endR ? 'end' : 'start'), T_(xe, le + 4, 'elephants', 'pgv-rl is-e', endR ? 'end' : 'start'));
      } else o.push(T_((L + Rr) / 2, (T0 + B) / 2 + 5, st.rk === 'flood' ? 'The flood' : 'Both steady at K before the flood', 'pgv-axl', 'middle', G.f.lab));
      gg2.innerHTML = o.join('');
      prog.el.classList.toggle('is-off', st.rk !== 'after'); prog.input.disabled = st.rk !== 'after';
      prog.name(st.rk === 'after' ? 'Year ' + Math.floor(st.rt) + ' after the flood' : 'Before the flood');
      if(st.rk === 'before') cause.set([{ t: grp(M) + ' mice', role: 'm' }, { t: grp(E) + ' elephants', role: 'e' }, { t: 'Both steady at K', role: 'k' }]);
      else if(st.rk === 'flood') cause.set([{ t: 'Flood', role: 'n' }, { t: 'Both lose 80%', role: 'ph-die' }]);
      else if(st.take && st.rt >= YEARS) cause.take('After a disaster many fast breeders (r-selected) bounce back in a few years; few slow breeders (K-selected) take decades.');
      else { var t2 = Math.floor(st.rt); cause.set([{ t: 'Year ' + t2, role: 'n' }, { t: grp(M) + ' mice' + (M > RK.mK * 1.02 ? ': past K' : M >= RK.mK * 0.95 ? ': back' : ''), role: 'm' }, { t: grp(E) + ' elephants' + (E >= RK.eK * 0.95 ? ': back' : ''), role: 'e' }]); }
      live.textContent = cause.text();
      G.rkDrawn = { m: rkEls.m.length, e: rkEls.e.length, M: M, E: E };
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; G.mid = null; G.gKey = null; gMid.innerHTML = ''; gTop.innerHTML = ''; herdEls = []; walkers = []; rkEls = { m: [], e: [] }; drawStatic(); }
      var gtab = st.tab === 'growth';
      cK.hide(!gtab); cR.hide(!gtab); cLag.el.hidden = !gtab || st.K >= KOFF;
      spTaps.forEach(function(t){ t.el.hidden = st.tab !== 'survivorship'; });
      cRiver.el.hidden = st.tab !== 'rk' || st.rk !== 'before';
      again.hidden = st.tab !== 'rk' || st.rk === 'before';
      timeRow.hidden = st.tab === 'survivorship';
      if(gtab) paintGrowth(); else if(st.tab === 'survivorship') paintSurv(); else paintRk();
      if(cue.active()) cue.place();
    }
    function drawStatic(){ defsOnce(); if(st.tab === 'growth') drawGrowthStatic(); else if(st.tab === 'survivorship') drawSurvStatic(); else drawRkStatic(); }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      prog.value(st.tab === 'rk' ? Math.floor(st.rt) : Math.floor(st.year));
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobOf(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'growth' ? [
        { id: 'fence', text: 'Drag the fence: more meadow feeds more deer (a higher carrying capacity, K). Its far end is No limit.', target: function(){ return knobOf(cK); } },
        { id: 'time', text: 'Drag the years or press Watch it happen to see the herd grow.', target: function(){ return prog.el; } },
        { id: 'rate', text: 'The doe sets how fast the herd breeds (r); the sign on the fence makes the herd slow to feel crowding.', target: function(){ return knobOf(cR); } }]
        : st.tab === 'survivorship' ? [
        { id: 'species', text: 'Tap a species: 100 newborns walk toward old age.', target: function(){ return spTaps[0].el; } },
        { id: 'curve', text: 'They drop out where that species loses them, and the curve draws below on a log scale.', target: function(){ return sceneBox; } }]
        : [
        { id: 'flood', text: 'Tap the river: a flood takes most of both populations.', target: function(){ return cRiver.el.hidden ? again : cRiver.el; } },
        { id: 'time', text: 'Then the years run: watch who comes back and how fast.', target: function(){ return prog.el; } }];
      tour = K.tour({ key: 'apenv-pop-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var s = sim(), td = S.doublingTime(st.r);
      var rows = S.TRAITS.map(function(t){ return [esc(t.trait), esc(t.r), esc(t.K)]; });
      ref.innerHTML = '<p class="pgv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Growth</h3>' +
        '<p><b>Exponential growth</b> (no limit): each year the herd adds r times its size, N(next year) = N + rN, so it grows faster and faster: a J-curve. Doubling time by the rule of 70 = 70 ÷ (r × 100) = 70 ÷ ' + Math.round(st.r * 100) + ' ≈ ' + nf(td, 1) + ' years.</p>' +
        '<p><b>Logistic growth</b> (a carrying capacity K): N(next year) = N + rN(1 − N/K). Near zero it grows like the J-curve; as N nears K, births and deaths come into balance and it levels off: an S-curve. The fastest growth is at half of K.</p>' +
        '<p><b>Overshoot and dieback</b>: a herd that feels crowding only after a delay (here 2 years) keeps breeding past K, eats the meadow down, and the damaged range then holds fewer (here 55% of K). The 2 year delay is a teaching model; the classic real case is the reindeer of St. Matthew Island (29 released in 1944, about 6,000 in 1963, 42 after the crash; Klein 1968).</p>' +
        '<p><b>Settings now</b>: start ' + N0 + ' deer (fixed), r = ' + st.r.toFixed(2) + ' a year, ' + (st.K >= KOFF ? 'no limit' : 'K = ' + grp(st.K) + ' deer') + '. After 40 years: ' + big(s.n[YEARS]) + ' deer. One drawn deer stands for a number of deer, named on the island, so the herd on the picture always matches the count.</p>' +
        '<h3 class="ls-title-l">Survivorship curves</h3>' +
        '<p>Survivors out of 1,000 newborns at each age (a share of the longest life span), on a log scale. <b>Type I</b>: most live to old age, then die (elephants, humans). <b>Type II</b>: the same share dies at every age, a straight line on a log scale (many songbirds, squirrels). <b>Type III</b>: most die very young, and the few survivors live long (oysters, sea turtles, most fish). Real species fall between the idealized types.</p>' +
        '<h3 class="ls-title-l">r- and K-selected species</h3>' +
        T.dataTable(['Trait', 'r-selected', 'K-selected'], rows, 'The two reproductive strategies (a continuum: most species fall between)') +
        '<p class="bt-small">Survivorship (when individuals die) and r and K (how they reproduce) are related but not the same idea: many K-selected species have Type I curves and many r-selected species Type III, but not all. In the r and K screen the flood takes 80% of each; the mice then grow every half year with a 1 step delay (so they swing past K before settling) and the elephants every year at r = 0.12 (both logistic, teaching models).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });

    function studio(pane, s){
      LS = s;
      K.on(s);
      s.add('stage', stage, { mode: 'explore' });
      s.add('details', ref, { mode: 'explore' });
      stage.setAttribute('data-ls-only', 'explore'); ref.setAttribute('data-ls-only', 'explore');
      var ab = pane.querySelector('details.tool-about, .tool-about'); if(ab) s.add('about', ab, { mode: 'explore' });
      s.mode(s.mode());
      layoutNow(true); refHtml();
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      window.addEventListener('resize', function(){ setTimeout(function(){ layoutNow(); }, 60); });
      if(s.mode() === 'explore' && st.tab === 'growth') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }
    var refT = null, paint0 = paint;
    paint = function(){ paint0(); if(!walkOn && !floodOn && !player.playing()){ clearTimeout(refT); refT = setTimeout(refHtml, 150); } };

    // test hooks (read only, plus set for the sweeps)
    window.__pgv = { G: function(){ return G; }, S: function(){ return st; }, sim: sim, busy: function(){ return !!raf || player.playing(); },
      set: function(o){ stopAll(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.K != null){ cK.value(o.K); st.K = o.K; } if(o.r != null){ cR.value(o.r); st.r = o.r; } if(o.lag != null){ st.lag = o.lag; cLag.pressed(o.lag); }
        if(o.K != null || o.r != null || o.lag != null){ st.year = YEARS; st.take = false; }
        if(o.year != null){ st.year = o.year; prog.value(o.year); }
        if(o.sp !== undefined){ st.sp = o.sp; spTaps.forEach(function(t, i){ t.pressed(SPECIES[i].id === o.sp); }); st.sx = o.sx == null ? 1 : o.sx; st.take = false; }
        if(o.rk){ st.rk = o.rk; st.rt = o.rt || 0; st.flood = o.flood || 0; if(o.rk === 'after') prog.value(Math.floor(st.rt)); }
        paint(); },
      species: function(id){ pickSpecies(id); }, flood: flood, reset: rkReset };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { stopAll(); if(st.tab === 'survivorship' && st.sp){ st.sx = 1; } if(st.rk === 'flood'){ st.rk = 'after'; st.rt = 0; st.flood = 0; } stopTour(); hideCue(false); }
      }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'population-growth', noun: 'problem',
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      types: S.TYPES, typeLabel: 'Kind of problem',
      title: function(p){ var t = S.TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; api.st.try = null; figure(api.fig, api.problem, api.st); doneLine(host, s, right, api); },
      // a wrong reading of K or of the peak is drawn on the graph
      onTry: function(s, att, api){ if(s.key === 'k' || s.key === 'read'){ api.st.try = { key: s.key, v: att.value }; figure(api.fig, api.problem, api.st); } },
      refit: function(api){ figure(api.fig, api.problem, api.st); }
    });
  }
  /* After the last step: say plainly that every answer is now right, and how
     many were right the first time (what is recorded), so a miss on a first
     try never reads as a wrong final answer. Runs after the shared drill's own
     summary (env-tools.js studioDrill done), which it replaces. */
  function doneLine(host, s, right, api){
    api.firsts = (api.firsts || 0) + (right ? 1 : 0);
    var steps = api.problem.steps, n = steps.length;
    if(s !== steps[n - 1]) return;
    var r = api.firsts, st = T.studioOf(host);
    api.firsts = 0;
    setTimeout(function(){
      var msg = r === n ? '<b>All ' + n + ' steps right the first time.</b> The worked solution is under Explanation.'
        : '<b>Done: every answer is now in.</b> First tries: ' + r + ' of ' + n + ' right (the misses go to your review queue). The worked solution is under Explanation.';
      if(st){ st.caption(msg, 'quiz'); st.pills([{ html: r + ' of ' + n + ' first try', tone: r === n ? 'good' : 'warn' }], 'left', 'quiz'); }
    }, 0);
  }

  function figure(el, p, st){
    var g = p.figure, ph = (window.innerWidth || 1280) <= 640, W = ph ? 360 : 640, H = T.figSize(W, ph ? 300 : 340, { max: 0.8 })[1], inner;
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'sim'){
      var s = S.simulate(g), o = { W: W, H: H, unit: g.unit || g.noun, tu: g.tu, labels: false };
      if(g.model === 'log'){ o.showK = !!st.k; if(st.phase) o.marker = s.n.findIndex(function(v){ return v >= g.K / 2; }); }
      if(g.model === 'over'){ o.Kline = !!st.why; o.mono = !st.phase; o.labels = !!st.phase; if(st.read) o.marker = s.peakT; }
      if(g.model === 'log') o.mono = true;
      if(st.try && g.model !== 'exp'){ var sc = g.unitScale || 1; o.tryV = st.try.v * sc; }
      if(g.model === 'exp'){ o.showK = false; o.mono = true; o.yMax = niceUp(Math.max.apply(null, s.n) * 1.05); if(g.mark && st.answer) { o.td = g.mark; o.tdLabel = 'doubled'; } if(g.marks && st.answer){ o.marker = s.t.length - 1; } }
      inner = '<svg class="pg-svg pg-qsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(qAria(g, s, st)) + '">' + growthSvg(s, o) + '</svg>';
    } else if(g.kind === 'surv'){
      inner = '<svg class="pg-svg pg-qsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Survivorship curves Type I, II and III on a log scale">' + survSvg(W, H, st.curve ? g.show : null) + '</svg>';
    } else if(g.kind === 'traits'){
      var d = disturbance();
      inner = '<svg class="pg-svg pg-qsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The two reproductive strategies: many small eggs (r) and one large young with a parent (K); below, how fast each recovers after a disturbance">' + rkSvg(W, H, { series: d.series, hit: d.hit, upto: st.rk ? d.Y : d.hit - 1, rec: d.rec }) + '</svg>';
    }
    el.innerHTML = '<figure class="cd-fig pg-qfig">' + inner + '</figure>';
  }
  function qAria(g, s, st){
    if(g.model === 'log') return 'A logistic growth curve of the ' + g.noun + ' over ' + g.years + ' ' + (g.tu || 'year') + 's, rising from ' + nf(g.n0) + ' and levelling off near ' + nf(g.K) + '.';
    if(g.model === 'over') return 'The ' + g.noun + ' grows past the dashed line at ' + nf(g.K) + ', peaks at about ' + nf(s.peak) + ' in year ' + s.peakT + ', then falls and settles lower.';
    return 'Exponential growth from ' + nf(g.n0) + ': a J-shaped curve.';
  }
})();
