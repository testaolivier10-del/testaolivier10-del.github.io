/* Regression lab (simulator; docs/apstat-spec.md section 6). OWNED BY THIS TOOL
   ONLY. The model is ApStatMath.regressionLab (statistics/assets/tools/math/
   regression-lab.js); every number on the page is computed from the points on
   the screen (ApStatDist.lsrl underneath).

   Explore: a scatterplot over a residual plot on one x scale. Drag any point
   (mouse, touch, or focus it and use the arrow keys: left and right move x,
   up and down move y) or tap empty space to add one; the least-squares line,
   r, r², s and the residual plot follow at once. The dock holds three
   overlays (residuals as segments, their squares, your own line to beat the
   least-squares sum of squares) and the "Predict at x" slider with its
   extrapolation warning. A dragged point reports its residual, its leverage
   and what the fit would be without it (influence). Why explains; the
   second sheet has every number, the point table and the data set chooser.
   Test yourself: ApStatTools.drill over the model's generate(); the stage
   shows the problem's points, and answers draw the line, the prediction,
   the residual and the residual plot there. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath, P = window.ApStatPlot;
  if(!T || !M || !M.regressionLab || !P) return;
  var R = M.regressionLab, esc = T.esc;
  var NS = 'http://www.w3.org/2000/svg';
  var app0 = document.getElementById('app');
  if(app0 && !app0.getAttribute('data-details-title')) app0.setAttribute('data-details-title', 'Data & numbers');

  function boot(){
    T.mount('regression-lab', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, { slug: 'regression-lab',
        explore: function(pane){ ex = explore2(pane, data); if(window.LevlToolTest) window.ApStatRegressionLab = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
    });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApStatBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; sc0.onerror = boot; document.head.appendChild(sc0);
  }

  function fx(v, d){ return T.F(v, d == null ? 2 : d); }
  function nf(v){ return M.fmt(M.round(v, 4), 6); }
  function phone(){ return (window.innerWidth || 1280) <= 640; }
  function cap(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function eqText(a, b, dA, dB){ return 'ŷ = ' + fx(a, dA) + (b < 0 ? ' − ' : ' + ') + M.fixed(Math.abs(b), dB) + 'x'; }
  function sig(v){ var d = R.dpFor(v); return d; }

  /* ------------------------------------------------------- the picture */
  /* inner(o, W, H) -> { html, sx, sy, ix, iy, pts, sc }: the scatterplot and,
     under it, the residual plot. o: { xs, ys, x: { lo, hi, name, unit },
     y: { lo, hi, name, unit }, fit (null: no line), line ({ a, b } drawn as
     the line, default the fit), show: { seg, squares, resid, mine }, mine:
     { a, b, p: [[x, y], [x, y]] }, sel, drag, at (prediction x), far,
     residPanel } */
  function inner(o, W, H){
    var out = [], small = W < 520, fs = small ? 12 : 13.5;
    var padL = small ? 40 : 48, padR = small ? 14 : 24, top = 8, axisH = 40, gap = 16;
    var xs = o.xs, ys = o.ys, n = xs.length, X = o.x, Y = o.y, sh = o.show || {};
    var hasRes = o.residPanel !== false;
    var avail = H - top - axisH, hS = hasRes ? avail * 0.68 : avail;
    var sc = { y0: top, y1: top + hS }, rp = hasRes ? { y0: sc.y1 + gap, y1: H - axisH } : null;
    var pw = W - padL - padR;
    function sx(v){ return padL + (v - X.lo) / (X.hi - X.lo) * pw; }
    function ix(p){ return X.lo + (p - padL) / pw * (X.hi - X.lo); }
    function sy(v){ return sc.y1 - (v - Y.lo) / (Y.hi - Y.lo) * (sc.y1 - sc.y0 - 6); }
    function iy(p){ return Y.lo + (sc.y1 - p) / (sc.y1 - sc.y0 - 6) * (Y.hi - Y.lo); }
    var F = o.fit, L = o.line || F;
    var xt = P.ticks(X.lo, X.hi, small ? 5 : 8), yt = P.ticks(Y.lo, Y.hi, small ? 5 : 6);
    // grid, axes
    out.push('<g class="rl-grid" aria-hidden="true">' + xt.map(function(t){ var x = sx(t).toFixed(1); return '<line x1="' + x + '" x2="' + x + '" y1="' + sc.y0 + '" y2="' + (rp ? rp.y1 : sc.y1) + '"/>'; }).join('') +
      yt.map(function(t){ var y = sy(t).toFixed(1); return '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y + '" y2="' + y + '"/>'; }).join('') + '</g>');
    out.push('<g class="rl-axis" aria-hidden="true"><line x1="' + padL + '" x2="' + padL + '" y1="' + sc.y0 + '" y2="' + sc.y1 + '"/><line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + sc.y1 + '" y2="' + sc.y1 + '"/>' +
      yt.map(function(t){ var y = sy(t); return '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" style="font-size:' + (fs - 1) + 'px">' + esc(M.fmt(t, 6)) + '</text>'; }).join('') +
      '<text class="rl-axt" x="' + (padL + 6) + '" y="' + (sc.y0 + 12) + '" style="font-size:' + (fs - 0.5) + 'px">' + esc(cap(Y.name) + ' (' + Y.unit + ')') + '</text></g>');
    var base = rp ? rp.y1 : sc.y1;
    out.push('<g class="rl-axis" aria-hidden="true">' + (rp ? '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + base + '" y2="' + base + '"/>' : '') +
      xt.filter(function(t){ return !small || sx(t) < W - 46; }).map(function(t){ var x = sx(t).toFixed(1); return '<line x1="' + x + '" x2="' + x + '" y1="' + base + '" y2="' + (base + 5) + '"/><text x="' + x + '" y="' + (base + 17) + '" text-anchor="middle" style="font-size:' + (fs - 0.5) + 'px">' + esc(M.fmt(t, 6)) + '</text>'; }).join('') +
      '<text class="rl-axt" x="' + (padL + pw / 2) + '" y="' + (H - 5) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(cap(X.name) + ' (' + X.unit + ')') + '</text></g>');
    out.push('<defs><clipPath id="' + o.clip + '"><rect x="' + padL + '" y="' + sc.y0 + '" width="' + pw + '" height="' + (sc.y1 - sc.y0) + '"/></clipPath></defs>');
    var g = '<g clip-path="url(#' + o.clip + ')">';
    // the line the residuals are measured from (yours, in "your line" mode)
    var ref = sh.mine && o.mine ? o.mine : L;
    if(ref && (sh.seg || sh.squares)){
      xs.forEach(function(x, i){
        var yh = ref.a + ref.b * x, y1 = sy(ys[i]), y2 = sy(yh), xx = sx(x), side = Math.abs(y1 - y2);
        if(sh.squares){ var right = xx + side <= W - padR, x0 = right ? xx : xx - side; g += '<rect class="rl-sq' + (ys[i] >= yh ? ' is-pos' : ' is-neg') + '" x="' + x0.toFixed(1) + '" y="' + Math.min(y1, y2).toFixed(1) + '" width="' + side.toFixed(1) + '" height="' + side.toFixed(1) + '"/>'; }
        if(sh.seg || sh.squares) g += '<line class="rl-seg' + (o.sel === i ? ' is-sel' : '') + '" x1="' + xx.toFixed(1) + '" x2="' + xx.toFixed(1) + '" y1="' + y1.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
      });
    }
    // a single residual (drills)
    if(o.segOnly != null && L){ var j = o.segOnly, yh2 = L.a + L.b * xs[j]; g += '<line class="rl-seg is-sel" x1="' + sx(xs[j]).toFixed(1) + '" x2="' + sx(xs[j]).toFixed(1) + '" y1="' + sy(ys[j]).toFixed(1) + '" y2="' + sy(yh2).toFixed(1) + '"/>'; }
    if(L){
      g += '<line class="rl-line" x1="' + sx(X.lo).toFixed(1) + '" x2="' + sx(X.hi).toFixed(1) + '" y1="' + sy(L.a + L.b * X.lo).toFixed(1) + '" y2="' + sy(L.a + L.b * X.hi).toFixed(1) + '"/>';
      // the data's x range, solid; beyond it, dashed: extrapolation
      if(o.dataRange){ var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
        g += '<line class="rl-line is-ext" x1="' + sx(X.lo).toFixed(1) + '" x2="' + sx(mn).toFixed(1) + '" y1="' + sy(L.a + L.b * X.lo).toFixed(1) + '" y2="' + sy(L.a + L.b * mn).toFixed(1) + '"/><line class="rl-line is-ext" x1="' + sx(mx).toFixed(1) + '" x2="' + sx(X.hi).toFixed(1) + '" y1="' + sy(L.a + L.b * mx).toFixed(1) + '" y2="' + sy(L.a + L.b * X.hi).toFixed(1) + '"/>'; }
    }
    if(sh.mine && o.mine){
      g += '<line class="rl-mine" x1="' + sx(X.lo).toFixed(1) + '" x2="' + sx(X.hi).toFixed(1) + '" y1="' + sy(o.mine.a + o.mine.b * X.lo).toFixed(1) + '" y2="' + sy(o.mine.a + o.mine.b * X.hi).toFixed(1) + '"/>';
    }
    // the prediction
    if(o.at != null && L){
      var xa = Math.max(X.lo, Math.min(X.hi, o.at)), ya = L.a + L.b * xa, outR = o.extrap;
      g += '<line class="rl-at' + (outR ? ' is-warn' : '') + '" x1="' + sx(xa).toFixed(1) + '" x2="' + sx(xa).toFixed(1) + '" y1="' + sc.y1 + '" y2="' + sy(ya).toFixed(1) + '"/>' +
        '<line class="rl-at' + (outR ? ' is-warn' : '') + '" x1="' + padL + '" x2="' + sx(xa).toFixed(1) + '" y1="' + sy(ya).toFixed(1) + '" y2="' + sy(ya).toFixed(1) + '"/>' +
        '<circle class="rl-hat' + (outR ? ' is-warn' : '') + '" cx="' + sx(xa).toFixed(1) + '" cy="' + sy(ya).toFixed(1) + '" r="6"/>';
    }
    // the target x of a prediction, before it is answered: a guide up to the line
    if(o.guide != null && L && o.at == null){
      var xg = Math.max(X.lo, Math.min(X.hi, o.guide));
      g += '<line class="rl-at" x1="' + sx(xg).toFixed(1) + '" x2="' + sx(xg).toFixed(1) + '" y1="' + sc.y1 + '" y2="' + sy(L.a + L.b * xg).toFixed(1) + '"/>';
    }
    // the student's answer: a predicted point, or a residual from the chosen point
    if(o.yours){
      var Yo = o.yours;
      if(Yo.kind === 'point'){ var ypx = sy(Yo.y); g += '<circle class="stat-yours" cx="' + sx(Yo.x).toFixed(1) + '" cy="' + ypx.toFixed(1) + '" r="7"/>'; }
      if(Yo.kind === 'resid' && o.sel != null && o.sel > -1){ var jx = sx(xs[o.sel]), yh3 = L ? L.a + L.b * xs[o.sel] : ys[o.sel]; g += '<line class="stat-yours" x1="' + (jx + 6).toFixed(1) + '" x2="' + (jx + 6).toFixed(1) + '" y1="' + sy(yh3).toFixed(1) + '" y2="' + sy(yh3 + Yo.e).toFixed(1) + '"/><circle class="stat-yours-f" cx="' + (jx + 6).toFixed(1) + '" cy="' + sy(yh3 + Yo.e).toFixed(1) + '" r="4"/>'; }
    }
    g += '</g>';
    out.push(g);
    if(o.yours){
      var yl = 'yours: ' + o.yours.t, yy0 = o.yours.kind === 'point' ? sy(o.yours.y) : sc.y0 + 30, yx = o.yours.kind === 'point' ? sx(o.yours.x) : W - padR - 4;
      var yclip = o.yours.kind === 'point' && (o.yours.y < Y.lo || o.yours.y > Y.hi);
      var yw = yl.length * fs * 0.56, isPt = o.yours.kind === 'point';
      out.push('<text class="stat-yours-t" x="' + (isPt ? Math.max(padL + yw / 2, Math.min(W - padR - yw / 2, yx)) : yx).toFixed(1) + '" y="' + (isPt ? Math.max(sc.y0 + 30, Math.min(sc.y1 - 6, yy0 - 14)) : yy0).toFixed(1) + '" text-anchor="' + (isPt ? 'middle' : 'end') + '" style="font-size:' + fs + 'px">' + esc(yl + (yclip ? (o.yours.y > Y.hi ? ' ↑' : ' ↓') : '')) + '</text>');
    }
    if(o.at != null && L){
      var xa2 = Math.max(X.lo, Math.min(X.hi, o.at)), ya2 = L.a + L.b * xa2, ly = sy(ya2), t = 'ŷ = ' + nf(M.round(ya2, sig(ya2))) + (o.extrap ? ' (extrapolation)' : '');
      // on the y axis end of the dashed guide, clear of the points
      out.push('<text class="rl-hatl' + (o.extrap ? ' is-warn' : '') + '" x="' + (padL + 6) + '" y="' + Math.max(sc.y0 + 30, ly - 7).toFixed(1) + '" style="font-size:' + fs + 'px">' + esc(t) + '</text>');
    }
    if(o.far != null){
      var fxp = W - padR - 4;
      out.push('<text class="rl-hatl is-warn" x="' + fxp + '" y="' + (sc.y1 - 10) + '" text-anchor="end" style="font-size:' + fs + 'px">' + esc('x = ' + nf(o.far) + ' is off the scale →') + '</text>');
    }
    // the points
    var pts = [], pg = '<g class="rl-pts">', rad = small ? 7 : 7.5;
    xs.forEach(function(x, i){
      var cx = sx(x), cy = sy(ys[i]), cls = 'rl-pt' + (o.sel === i ? ' is-sel' : '') + (o.flag && o.flag[i] ? ' is-flag' : '');
      pts.push({ i: i, cx: cx, cy: cy });
      pg += o.drag ? '<circle class="' + cls + '" data-i="' + i + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + rad + '" tabindex="0" role="slider" aria-roledescription="draggable point" aria-label="Point ' + (i + 1) + '" aria-valuenow="' + ys[i] + '" aria-valuemin="' + Y.lo + '" aria-valuemax="' + Y.hi + '" aria-valuetext="' + esc(X.name + ' ' + nf(x) + ' ' + X.unit + ', ' + Y.name + ' ' + nf(ys[i]) + ' ' + Y.unit) + '" aria-describedby="' + o.clip + '-k"/>'
        : '<circle class="' + cls + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + rad + '"/>';
    });
    out.push(pg + '</g>');
    if(o.flag && o.flag.some(Boolean)) out.push('<g class="rl-key" aria-hidden="true"><circle cx="' + (W - padR - 8) + '" cy="' + (sc.y0 + 8) + '" r="5"/><text x="' + (W - padR - 18) + '" y="' + (sc.y0 + 12) + '" text-anchor="end" style="font-size:' + (fs - 1) + 'px">outlier or influential</text></g>');
    if(o.drag) out.push('<desc id="' + o.clip + '-k">Arrow keys move the point: left and right change ' + esc(X.name) + ', up and down change ' + esc(Y.name) + '. Shift moves farther. Delete removes it.</desc>');
    if(sh.mine && o.mine && o.drag){
      o.mine.p.forEach(function(q, k){ out.push('<g class="rl-handle" data-h="' + k + '" tabindex="0" role="slider" aria-label="Your line, ' + (k ? 'right' : 'left') + ' handle" aria-valuenow="' + M.round(q[1], 3) + '" aria-valuemin="' + Y.lo + '" aria-valuemax="' + Y.hi + '" aria-valuetext="' + esc('at x = ' + nf(q[0]) + ', y = ' + nf(M.round(q[1], 2))) + '" transform="translate(' + sx(q[0]).toFixed(1) + ' ' + sy(q[1]).toFixed(1) + ')"><rect x="-9" y="-9" width="18" height="18" rx="4"/><path d="M-4 -2 L0 -6 L4 -2 M-4 2 L0 6 L4 2"/></g>'); });
    }
    // the selected point's label
    if(o.sel != null && o.sel > -1 && o.sel < n){
      var sp = pts[o.sel], lab = '(' + nf(xs[o.sel]) + ', ' + nf(ys[o.sel]) + ')', lw = lab.length * fs * 0.55;
      var la = sp.cx + 12 + lw < W - padR ? 'start' : 'end';
      out.push('<text class="rl-sell" x="' + (la === 'start' ? sp.cx + 12 : sp.cx - 12).toFixed(1) + '" y="' + (sp.cy - 10).toFixed(1) + '" text-anchor="' + la + '" style="font-size:' + fs + 'px">' + esc(lab) + '</text>');
    }

    // ---- residual plot
    if(rp){
      var res = L ? xs.map(function(x, i){ return ys[i] - (L.a + L.b * x); }) : null;
      var m = res ? Math.max.apply(null, res.map(Math.abs).concat([1e-9])) : 1;
      // A round tick step, then the scale to the first tick past the largest residual.
      var rs = (function(x){ var p = Math.pow(10, Math.floor(Math.log10(x))), k = x / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10) * p; })(m / 1.6);
      var rtop = Math.ceil(m / rs - 1e-9) * rs, rm = Math.max(rtop, m) * 1.12, rticks = [];
      for(var rk = rs; rk <= rtop + 1e-9; rk += rs) rticks.push(+rk.toPrecision(6));
      if(rticks.length > 2) rticks = [rticks[Math.floor((rticks.length - 1) / 2)], rticks[rticks.length - 1]];
      var ry = function(e){ return (rp.y0 + rp.y1) / 2 - e / rm * ((rp.y1 - rp.y0) / 2 - 4); };
      var rg = '<g class="rl-res"><text class="rl-axt" x="' + (padL + 6) + '" y="' + (rp.y0 + 2) + '" style="font-size:' + (fs - 0.5) + 'px">Residual plot: y − ŷ (' + esc(Y.unit) + ')' + (sh.mine ? ', from the least-squares line' : '') + '</text>' +
        '<line class="rl-axis-l" x1="' + padL + '" x2="' + padL + '" y1="' + rp.y0 + '" y2="' + rp.y1 + '"/>';
      if(res){
        rg += '<line class="rl-zero" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + ry(0).toFixed(1) + '" y2="' + ry(0).toFixed(1) + '"/>' +
          rticks.slice(-1).concat(rticks.slice(-1).map(function(v){ return -v; })).map(function(v){ return '<line class="rl-rgrid" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + ry(v).toFixed(1) + '" y2="' + ry(v).toFixed(1) + '"/><text class="rl-rt" x="' + (padL - 6) + '" y="' + (ry(v) + 4).toFixed(1) + '" text-anchor="end" style="font-size:' + (fs - 1) + 'px">' + esc(String(v).replace('-', '−')) + '</text>'; }).join('') +
          '<text class="rl-rt" x="' + (padL - 6) + '" y="' + (ry(0) + 4).toFixed(1) + '" text-anchor="end" style="font-size:' + (fs - 1) + 'px">0</text>';
        res.forEach(function(e, i){ var x = sx(xs[i]).toFixed(1); rg += '<line class="rl-stem' + (o.sel === i ? ' is-sel' : '') + '" x1="' + x + '" x2="' + x + '" y1="' + ry(0).toFixed(1) + '" y2="' + ry(e).toFixed(1) + '"/><circle class="rl-rpt' + (o.sel === i ? ' is-sel' : '') + '" cx="' + x + '" cy="' + ry(e).toFixed(1) + '" r="' + (small ? 4.5 : 5) + '"/>'; });
      } else rg += '<text class="rl-ph" x="' + (padL + pw / 2) + '" y="' + ((rp.y0 + rp.y1) / 2 + 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">The residual plot appears with the line.</text>';
      out.push(rg + '</g>');
    }
    return { html: out.join(''), sx: sx, sy: sy, ix: ix, iy: iy, pts: pts, sc: sc };
  }

  /* ================================================================ EXPLORE (tools v2) */
  /* docs/tools-v2-stat-regression-lab-brief.md. A page of graph paper on a study desk; the points are what was
     measured (students as faces, cars, test stops); the least squares line is a steel rod held to every point by a
     vertical spring (equal springs pull the rod to rest exactly on the least squares line).
       One point moves the line  drag any point (or tap empty paper to add one, drag one off the page to remove it): the
                                 rod, its equation, r and the residual plot under it follow at once; the cause line names
                                 the dragged point's residual and the slope with and without it.
       Beat the line             your own rod (orange) with two handles; each residual of yours is a square of side
                                 |residual|; the pile of your squares against the pile of the best line's squares.
     Every number is computed from the points as DRAWN in that frame (an added point grows in and a removed one shrinks
     out; while it does, it counts by its drawn size, a weight from 0 to 1). */
  var NSV = 'http://www.w3.org/2000/svg';
  function n1(v){ return Math.round(v * 10) / 10; }
  function n3(v){ return (Math.round(v * 1000) / 1000).toFixed(3); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NSV, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function stx(e, s){ if(e.textContent !== s) e.textContent = s; }
  function easeOut(k){ return 1 - Math.pow(1 - k, 3); }
  var mctx = null, mCache = {}, FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
  function twd(s, px, wt){
    var k = (wt || 800) + '|' + px + '|' + s;
    if(mCache[k] != null) return mCache[k];
    if(!mctx){ var c = document.createElement('canvas'); mctx = c.getContext('2d'); }
    mctx.font = (wt || 800) + ' ' + px + 'px ' + FONT;
    return (mCache[k] = mctx.measureText(s).width);
  }
  // the least squares line of weighted points (weights are the drawn sizes; settled points weigh 1)
  function wfit(pts){
    var W = 0, sx = 0, sy = 0;
    pts.forEach(function(p){ W += p.w; sx += p.w * p.x; sy += p.w * p.y; });
    if(W < 1e-9) return null;
    var mx = sx / W, my = sy / W, sxx = 0, sxy = 0, syy = 0;
    pts.forEach(function(p){ var dx = p.x - mx, dy = p.y - my; sxx += p.w * dx * dx; sxy += p.w * dx * dy; syy += p.w * dy * dy; });
    var b = sxx > 1e-12 ? sxy / sxx : 0, a = my - b * mx, r = sxx > 1e-12 && syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0, sse = 0;
    pts.forEach(function(p){ var e = p.y - (a + b * p.x); sse += p.w * e * e; });
    return { a: a, b: b, r: r, r2: r * r, n: W, sse: sse, s: W > 2 ? Math.sqrt(sse / (W - 2)) : NaN, xbar: mx, ybar: my, sxx: sxx };
  }
  function ssr(pts, a, b){ var s = 0; pts.forEach(function(p){ var e = p.y - (a + b * p.x); s += p.w * e * e; }); return s; }
  // a token drawn at (0, 0), about 18 px across: a face, a car, a stopping car's tyre
  function token(kind){
    if(kind === 'car') return '<path class="rl2-tk" d="M-9 2v-3.2l2.6-4.3h12.4l3 4.3v3.2z"/><path class="rl2-tw" d="M-5.4 -4.6h4.6v3h-6.4zM.6 -4.6h4.2l1.8 3h-6z"/><circle class="rl2-tt" cx="-5" cy="3" r="2.6"/><circle class="rl2-tt" cx="5" cy="3" r="2.6"/>';
    if(kind === 'tire') return '<circle class="rl2-tt" r="8"/><circle class="rl2-tk" r="4.2"/><path class="rl2-tc" d="M0-6.6v2.4M0 4.2v2.4M-6.6 0h2.4M4.2 0h2.4"/>';
    return '<circle class="rl2-tk" r="8.2"/><circle class="rl2-te" cx="-2.8" cy="-1.6" r="1.1"/><circle class="rl2-te" cx="2.8" cy="-1.6" r="1.1"/><path class="rl2-tc" d="M-3.4 2.4q3.4 3 6.8 0"/>';
  }

  function explore2(host, data){
    var K = window.LevlKit2, E = data.explore || {}, dss = E.datasets || [];
    var S = { tab: 'p', ds: null, pts: [], mode2: 'explore', touched: false, take: null, took: {}, pre: '', drag: -1, undo: null, ya: 0, yb: 0 };
    var Dr = { ya: 0, yb: 0, eMax: 1 }, TW = {}, seed = 1 + Math.floor(Math.random() * 99999), uidp = 0;
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function X(){ return S.ds.x; } function Y(){ return S.ds.y; }
    function fmtX(v){ return M.fixed(v, X().dp || 0); } function fmtY(v){ return M.fixed(v, Y().dp || 0); }
    function sgn(v, d){ var t = M.fixed(Math.abs(v), d); return (v < 0 && +t !== 0 ? '−' : v > 0 && +t !== 0 ? '+' : '') + t; }
    function dp(v){ return R.dpFor(v); }
    function eqOf(F){ return 'ŷ = ' + M.fixed(F.a, dp(F.a)).replace(/^-/, '−') + (F.b < 0 ? ' − ' : ' + ') + M.fixed(Math.abs(F.b), dp(F.b)) + 'x'; }
    function live(){ return S.pts.filter(function(p){ return p.w > 0.0005; }); }
    function fitNow(){ return wfit(live()); }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'rl2');
    var tabs = K.tabs({ label: 'What to explore', items: [{ value: 'p', label: 'One point moves the line', short: 'Move a point' }, { value: 'b', label: 'Beat the line', short: 'Beat the line' }], value: 'p', onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'rl2-pick'), pick = el('select', 'rl2-sel');
    pickWrap.innerHTML = '<span class="rl2-pick-k">Data</span>';
    pick.setAttribute('aria-label', 'Data set');
    pick.innerHTML = dss.map(function(s){ return '<option value="' + esc(s.id) + '">' + esc(s.short || s.name) + '</option>'; }).join('');
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'rl2-scene');
    sceneBox.innerHTML = '<svg class="rl2-svg" role="img" xmlns="' + NSV + '" data-ls-text="keep"><title></title><defs></defs><g class="rl2-back"></g><g class="rl2-mid"></g><g class="rl2-pts"></g><g class="rl2-labs"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), sTitle = svg.querySelector('title'), sDefs = svg.querySelector('defs'), gBack = svg.querySelector('.rl2-back'),
      gMid = svg.querySelector('.rl2-mid'), gPts = svg.querySelector('.rl2-pts'), gLabs = svg.querySelector('.rl2-labs');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'rl2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'rl2-acts');
    acts.innerHTML = '<button type="button" class="rl2-b rl2-undo" disabled>Undo</button><button type="button" class="rl2-b rl2-show">Put my line on the best line</button><button type="button" class="tk2-link rl2-reset">Start over</button>';
    var bUndo = acts.querySelector('.rl2-undo'), bShow = acts.querySelector('.rl2-show'), bReset = acts.querySelector('.rl2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var liveR = el('p', 'tk2-sr'); liveR.setAttribute('aria-live', 'polite'); stage.appendChild(liveR);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; liveR.textContent = ''; setTimeout(function(){ liveR.textContent = t; }, 40); }
    var ref = el('div', 'rl2-ref');

    /* ---------------------------------------------------- geometry */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H || !S.ds) return null;
      var g = { W: W, H: H, phone: W < 600, tab: S.tab };
      g.fs = g.phone ? 12 : 13.5;
      g.l = g.phone ? 44 : 58; g.r = W - (g.phone ? 12 : 22);
      if(S.tab === 'b'){ g.pileW = g.phone ? 96 : 150; g.r -= g.pileW + (g.phone ? 8 : 16); }
      g.top = g.phone ? 30 : 36;
      var axisH = g.phone ? 42 : 48;
      if(S.tab === 'p'){ var av = H - g.top - axisH - (g.phone ? 18 : 22); g.b = g.top + av * 0.68; g.rt = g.b + (g.phone ? 18 : 22); g.rb = H - axisH; }
      else { g.b = H - axisH; g.rt = g.rb = null; }
      var x = X(), y = Y();
      g.sx = function(v){ return g.l + (v - x.lo) / (x.hi - x.lo) * (g.r - g.l); };
      g.ix = function(p){ return x.lo + (p - g.l) / (g.r - g.l) * (x.hi - x.lo); };
      g.sy = function(v){ return g.b - (v - y.lo) / (y.hi - y.lo) * (g.b - g.top); };
      g.iy = function(p){ return y.lo + (g.b - p) / (g.b - g.top) * (y.hi - y.lo); };
      if(g.rt != null){ g.ry0 = (g.rt + g.rb) / 2; g.ry = function(e){ return g.ry0 - e / Dr.eMax * (g.rb - g.rt) / 2; }; }
      return g;
    }
    function niceStep(raw){ var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

    /* ---------------------------------------------------- the static picture */
    var P = {};
    function drawStatic(){
      var g = G, x = X(), y = Y();
      svg.setAttribute('class', 'rl2-svg' + (g.phone ? ' is-ph' : ''));
      sDefs.innerHTML = '<pattern id="rl2-grid-' + seed + '" patternUnits="userSpaceOnUse" width="16" height="16"><path class="rl2-g1" d="M16 0H0V16"/></pattern>' +
        '<linearGradient id="rl2-steel-' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-s0"/><stop offset=".5" class="rl2-s1"/><stop offset="1" class="rl2-s2"/></linearGradient>' +
        '<pattern id="rl2-tiles-' + seed + '" patternUnits="userSpaceOnUse" width="10" height="10"><rect class="rl2-tile" x="1" y="1" width="8" height="8" rx="1.5"/></pattern>' +
        '<pattern id="rl2-tilesB-' + seed + '" patternUnits="userSpaceOnUse" width="10" height="10"><rect class="rl2-tile is-best" x="1" y="1" width="8" height="8" rx="1.5"/></pattern>' +
        '<symbol id="rl2-tok-' + seed + '" overflow="visible">' + token(S.ds.token || 'face') + '</symbol>' +
        '<clipPath id="rl2-clip-' + seed + '"><rect x="' + n1(g.l) + '" y="' + n1(g.top) + '" width="' + n1(g.r - g.l) + '" height="' + n1(g.b - g.top) + '"/></clipPath>';
      gBack.textContent = ''; gMid.textContent = ''; gPts.textContent = ''; gLabs.textContent = ''; P = { pts: {} };
      mk('rect', 'rl2-desk', { x: 0, y: 0, width: g.W, height: g.H }, gBack);
      mk('rect', 'rl2-paper', { x: g.l - 6, y: g.top - 6, width: g.r - g.l + 12, height: g.b - g.top + 12, rx: 4 }, gBack);
      mk('rect', 'rl2-gridr', { x: g.l, y: g.top, width: g.r - g.l, height: g.b - g.top, fill: 'url(#rl2-grid-' + seed + ')' }, gBack);
      mk('path', 'rl2-axis', { d: 'M' + n1(g.l) + ' ' + n1(g.top) + 'V' + n1(g.b) + 'H' + n1(g.r) }, gBack);
      P.tl = [];
      var xs = niceStep((x.hi - x.lo) / (g.phone ? 5 : 8)), ys = niceStep((y.hi - y.lo) / (g.phone ? 5 : 7)), xb = g.rb != null ? g.rb : g.b;
      for(var v = Math.ceil(x.lo / xs - 1e-9) * xs; v <= x.hi + 1e-9; v += xs){ var px = g.sx(v); mk('line', 'rl2-tick', { x1: px, y1: xb, x2: px, y2: xb + 5 }, gBack); var t = mk('text', 'rl2-tl', { x: px, y: xb + (g.phone ? 17 : 19), 'text-anchor': 'middle' }, gBack); t.textContent = String(+v.toPrecision(8)); P.tl.push(t); }
      for(var u = Math.ceil(y.lo / ys - 1e-9) * ys; u <= y.hi + 1e-9; u += ys){ var py = g.sy(u); if(py < g.top + 6 || (g.rb == null && py > g.b - 10)) continue; mk('line', 'rl2-tick', { x1: g.l - 5, y1: py, x2: g.l, y2: py }, gBack); var t2 = mk('text', 'rl2-tl', { x: g.l - 8, y: py + 4.5, 'text-anchor': 'end' }, gBack); t2.textContent = String(+u.toPrecision(8)); P.tl.push(t2); }
      var xn = mk('text', 'rl2-an', { x: (g.l + g.r) / 2, y: g.H - (g.phone ? 6 : 8), 'text-anchor': 'middle' }, gBack); xn.textContent = cap(x.name) + ' (' + (x.short || x.unit) + ')';
      var yn = mk('text', 'rl2-an', { x: g.l - (g.phone ? 38 : 50), y: g.top - (g.phone ? 12 : 14), 'text-anchor': 'start' }, gBack); yn.textContent = cap(y.name) + ' (' + (y.short || y.unit) + ')';
      P.names = [xn, yn];
      if(g.rt != null){
        mk('rect', 'rl2-paper', { x: g.l - 6, y: g.rt - 4, width: g.r - g.l + 12, height: g.rb - g.rt + 8, rx: 4 }, gBack);
        mk('rect', 'rl2-gridr', { x: g.l, y: g.rt, width: g.r - g.l, height: g.rb - g.rt, fill: 'url(#rl2-grid-' + seed + ')' }, gBack);
        P.zero = mk('line', 'rl2-rod0', { x1: g.l, y1: g.ry0, x2: g.r, y2: g.ry0 }, gMid);
        var rn = mk('text', 'rl2-an is-res', { x: g.l + 6, y: g.rt + (g.phone ? 13 : 15), 'text-anchor': 'start' }, gLabs); rn.textContent = 'Residuals'; P.rn = rn;
        // the residual plot's scale: thin lines at plus and minus s, the typical prediction error
        P.sLines = mk('path', 'rl2-sline', null, gMid); P.sP = mk('text', 'rl2-an is-s', { 'text-anchor': 'end' }, gLabs); P.sM = mk('text', 'rl2-an is-s', { 'text-anchor': 'end' }, gLabs);
        P.springs2 = mk('g', 'rl2-springs is-res', null, gMid); P.dots2 = mk('g', 'rl2-rdots', null, gMid);
      }
      var cl = 'url(#rl2-clip-' + seed + ')';
      P.springs = mk('g', 'rl2-springs', { 'clip-path': cl }, gMid);
      P.squares = mk('g', 'rl2-squares', { 'clip-path': cl }, gMid);
      P.rodB = mk('line', 'rl2-rodbest', { 'clip-path': cl }, gMid);
      P.rod = mk('line', 'rl2-rod', { 'clip-path': cl, stroke: 'url(#rl2-steel-' + seed + ')' }, gMid);
      P.rodHi = mk('line', 'rl2-rodhi', { 'clip-path': cl }, gMid);
      P.mine = mk('line', 'rl2-mine', { 'clip-path': cl }, gMid);
      P.eq = mk('g', 'rl2-eqg', null, gLabs); P.eqR = mk('rect', 'rl2-eqbox', { rx: 8 }, P.eq); P.eqT = mk('text', 'rl2-eqt', null, P.eq); P.rT = mk('text', 'rl2-rt', null, P.eq);
      if(S.tab === 'b'){
        var px0 = g.r + (g.phone ? 10 : 18), pw = (g.W - px0 - (g.phone ? 6 : 12));
        P.pile = { x: px0, w: pw };
        P.pY = mk('rect', 'rl2-pile', { fill: 'url(#rl2-tiles-' + seed + ')' }, gMid); P.pB = mk('rect', 'rl2-pile is-best', { fill: 'url(#rl2-tilesB-' + seed + ')' }, gMid);
        P.pYt = mk('text', 'rl2-pilet', { 'text-anchor': 'middle' }, gLabs); P.pBt = mk('text', 'rl2-pilet is-best', { 'text-anchor': 'middle' }, gLabs);
        P.pYn = mk('text', 'rl2-pilen', { 'text-anchor': 'middle' }, gLabs); P.pBn = mk('text', 'rl2-pilen is-best', { 'text-anchor': 'middle' }, gLabs);
        P.pYn.textContent = 'Yours'; P.pBn.textContent = 'Best';
        P.pTitle = mk('text', 'rl2-an', { x: px0 + pw / 2, y: g.top - (g.phone ? 12 : 14), 'text-anchor': 'middle' }, gLabs); P.pTitle.textContent = g.phone ? 'Squares' : 'Total of squares';
      }
      S.pts.forEach(function(p){ ptEl(p); });
    }
    function ptEl(p){
      var gg = mk('g', 'rl2-pt', null, gPts);
      var u = mk('use', null, { href: '#rl2-tok-' + seed }, gg); u.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#rl2-tok-' + seed);
      P.pts[p.id] = gg;
      return gg;
    }
    function zig(x, y0, y1, w){
      var len = y1 - y0, n = Math.max(3, Math.min(12, Math.round(Math.abs(len) / 7))), d = 'M' + n1(x) + ' ' + n1(y0);
      if(Math.abs(len) < 6) return d + 'L' + n1(x) + ' ' + n1(y1);
      var a = y0 + len * 0.12, b = y1 - len * 0.12; d += 'L' + n1(x) + ' ' + n1(a);
      for(var i = 1; i < n; i++){ d += 'L' + n1(x + (i % 2 ? w : -w)) + ' ' + n1(a + (b - a) * i / n); }
      return d + 'L' + n1(x) + ' ' + n1(b) + 'L' + n1(x) + ' ' + n1(y1);
    }

    /* ---------------------------------------------------- one frame */
    function lineAt(F){ var g = G, x = X(); return [g.sx(x.lo), g.sy(F.a + F.b * x.lo), g.sx(x.hi), g.sy(F.a + F.b * x.hi)]; }
    function placeEq(F, avoid){
      var g = G, fs = g.phone ? 12.5 : 14, t1 = eqOf(F), t2 = 'r = ' + M.fixed(F.r, 2).replace(/^-/, '−'), w = Math.max(twd(t1, fs, 900), twd(t2, fs, 800)) + 20, h = g.phone ? 44 : 50, pad = 8;
      var cands = [[g.l + pad, g.top + pad], [g.r - pad - w, g.b - pad - h], [g.r - pad - w, g.top + pad], [g.l + pad, g.b - pad - h]];
      if(F.b < 0) cands = [cands[2], cands[3], cands[0], cands[1]];
      var L = lineAt(F), best = cands[0], bestBad = 1e9;
      cands.forEach(function(c){
        var bad = 0;
        avoid.forEach(function(q){ if(q[0] > c[0] - 12 && q[0] < c[0] + w + 12 && q[1] > c[1] - 12 && q[1] < c[1] + h + 12) bad += 10; });
        // the rod through the box
        for(var k = 0; k <= 8; k++){ var xx = c[0] + w * k / 8, yy = L[1] + (L[3] - L[1]) * (xx - L[0]) / (L[2] - L[0]); if(yy > c[1] - 4 && yy < c[1] + h + 4){ bad += 3; break; } }
        if(bad < bestBad){ bestBad = bad; best = c; }
      });
      at(P.eqR, { x: best[0], y: best[1], width: w, height: h });
      at(P.eqT, { x: best[0] + 10, y: best[1] + (g.phone ? 18 : 21) }); stx(P.eqT, t1);
      at(P.rT, { x: best[0] + 10, y: best[1] + (g.phone ? 36 : 41) }); stx(P.rT, t2);
    }
    function paint(){
      if(!G) return null;
      var g = G, pts = live(), F = wfit(pts), d = { F: F, pts: pts };
      S.pts.forEach(function(p){
        var e = P.pts[p.id]; if(!e) e = ptEl(p);
        var sc = Math.max(0.001, p.w) * (g.phone ? 0.9 : 1);
        e.setAttribute('transform', 'translate(' + n3(g.sx(p.x)) + ' ' + n3(g.sy(p.y)) + ') scale(' + sc.toFixed(4) + ')');
        e.setAttribute('class', 'rl2-pt' + (p.id === S.dragId ? ' is-drag' : '') + (p.out ? ' is-out' : ''));
        e.style.display = p.w > 0.0005 ? '' : 'none';
      });
      var springs = '', springs2 = '', dots2 = '', sq = '';
      if(F){
        var L = lineAt(F);
        at(P.rod, { x1: n3(L[0]), y1: n3(L[1]), x2: n3(L[2]), y2: n3(L[3]) }); at(P.rodHi, { x1: L[0], y1: L[1] - 1.6, x2: L[2], y2: L[3] - 1.6 });
        P.rod.style.display = P.rodHi.style.display = S.tab === 'p' ? '' : 'none';
        pts.forEach(function(p){
          var px = g.sx(p.x), py = g.sy(p.y), yh = g.sy(F.a + F.b * p.x), e = p.y - (F.a + F.b * p.x);
          if(S.tab === 'p'){
            springs += '<path d="' + zig(px, py, yh, 3.2 * p.w) + '" style="opacity:' + p.w.toFixed(3) + '"/>';
            if(g.rt != null){ var ey = g.ry(clamp(e, -Dr.eMax, Dr.eMax)); springs2 += '<path d="' + zig(px, g.ry0, ey, 2.4 * p.w) + '" style="opacity:' + p.w.toFixed(3) + '"/>'; dots2 += '<circle cx="' + n3(px) + '" cy="' + n3(ey) + '" r="' + (3.6 * p.w).toFixed(2) + '"/>'; }
          }
        });
        at(P.rodB, { x1: L[0], y1: L[1], x2: L[2], y2: L[3] }); P.rodB.style.display = S.tab === 'b' ? '' : 'none';
      }
      P.springs.innerHTML = springs; if(P.springs2){ P.springs2.innerHTML = springs2; P.dots2.innerHTML = dots2; }
      if(P.sLines){ var sOk = F && isFinite(F.s) && F.s > 0 && F.s < Dr.eMax * 0.95, yP = sOk ? g.ry(F.s) : 0, yM = sOk ? g.ry(-F.s) : 0, sT = sOk ? 's = ' + M.fixed(F.s, 1) : '';
        at(P.sLines, { d: sOk ? 'M' + n1(g.l) + ' ' + n3(yP) + 'H' + n1(g.r) + 'M' + n1(g.l) + ' ' + n3(yM) + 'H' + n1(g.r) : 'M0 0' });
        at(P.sP, { x: g.r - 4, y: yP - 4 }); stx(P.sP, sOk ? '+' + sT : ''); at(P.sM, { x: g.r - 4, y: yM + (g.phone ? 13 : 14) }); stx(P.sM, sOk ? '−' + sT : ''); }
      if(S.tab === 'b'){
        var m = mineLine(), Lm = [g.sx(X().lo), g.sy(m.a + m.b * X().lo), g.sx(X().hi), g.sy(m.a + m.b * X().hi)], tot = 0;
        at(P.mine, { x1: Lm[0], y1: Lm[1], x2: Lm[2], y2: Lm[3] }); P.mine.style.display = '';
        pts.forEach(function(p){
          var px = g.sx(p.x), py = g.sy(p.y), yh = g.sy(m.a + m.b * p.x), side = Math.abs(py - yh), right = px + side < g.r - 2 ? 1 : -1;
          sq += '<rect x="' + n3(right > 0 ? px : px - side) + '" y="' + n3(Math.min(py, yh)) + '" width="' + n3(side) + '" height="' + n3(side) + '"/>';
          var e = p.y - (m.a + m.b * p.x); tot += p.w * e * e;
        });
        P.squares.innerHTML = sq; d.mine = m; d.ssrM = tot; d.ssrB = F ? F.sse : 0;
        paintPiles(d);
      } else { P.mine.style.display = 'none'; P.squares.innerHTML = ''; }
      if(F) placeEq(F, pts.map(function(p){ return [g.sx(p.x), g.sy(p.y)]; }));
      P.eq.style.display = F && S.tab === 'p' ? '' : 'none';
      placeKnobs(); placePtBtns(); words(d);
      return d;
    }
    function units2(){ return (Y().short || Y().unit) + '²'; }
    function fmtS(v){ return v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? M.fixed(v, 0) : v >= 10 ? M.fixed(v, 1) : M.fixed(v, 2); }
    function paintPiles(d){
      var g = G, pl = P.pile, mx = Math.max(d.ssrM, d.ssrB, 1e-9), hMax = g.b - g.top - (g.phone ? 44 : 52), bw = (pl.w - (g.phone ? 8 : 16)) / 2;
      var hY = d.ssrM / mx * hMax, hB = d.ssrB / mx * hMax, xY = pl.x, xB = pl.x + bw + (g.phone ? 8 : 16);
      at(P.pY, { x: xY, y: g.b - hY, width: bw, height: hY }); at(P.pB, { x: xB, y: g.b - hB, width: bw, height: hB });
      at(P.pYn, { x: xY + bw / 2, y: g.b + (g.phone ? 16 : 18) }); at(P.pBn, { x: xB + bw / 2, y: g.b + (g.phone ? 16 : 18) });
      at(P.pYt, { x: xY + bw / 2, y: g.b - hY - 7 }); stx(P.pYt, fmtS(d.ssrM)); at(P.pBt, { x: xB + bw / 2, y: g.b - hB - 7 }); stx(P.pBt, fmtS(d.ssrB));
    }

    /* ---------------------------------------------------- the words and the cause line, from what is drawn */
    var settledKey = '';
    function words(d){
      var F = d.F, ph = G.phone, parts, title;
      if(!F){ parts = [{ t: 'no points', role: 'n' }]; title = 'An empty page.'; }
      else if(S.tab === 'p'){
        var dg = S.dragId != null ? S.pts.filter(function(p){ return p.id === S.dragId; })[0] : null;
        if(dg && d.pts.length > 2){
          var e = dg.y - (F.a + F.b * dg.x), wo = wfit(d.pts.filter(function(p){ return p !== dg; }));
          parts = [{ t: (ph ? 'residual ' : 'this point: residual ') + sgn(e, dp(e)), role: 'pt' }, { t: (ph ? 'b ' : 'slope ') + M.fixed(F.b, dp(F.b)).replace(/^-/, '−'), role: 'line' }, { t: 'without it ' + (wo ? M.fixed(wo.b, dp(wo.b)).replace(/^-/, '−') : '…'), role: 'wo' }];
        } else parts = [{ t: n0(F.n) + ' points', role: 'n' }, { t: (ph ? 'b ' : 'slope ') + M.fixed(F.b, dp(F.b)).replace(/^-/, '−'), role: 'line' }, { t: 'r = ' + M.fixed(F.r, 2).replace(/^-/, '−'), role: 'r' }];
        title = 'Scatterplot of ' + Y().name + ' against ' + X().name + ', ' + n0(F.n) + ' points, the least squares line ' + eqOf(F) + ', r = ' + M.fixed(F.r, 2) + ', with springs to each point and the residual plot under it.';
      } else {
        var close = d.ssrM <= d.ssrB * 1.005 + 1e-9;
        parts = [{ t: 'yours ' + fmtS(d.ssrM), role: 'mine' }, { t: 'best ' + fmtS(d.ssrB), role: 'line' }, { t: close ? (ph ? 'matched' : 'you matched it') : (ph ? 'best wins' : 'the least squares line wins'), role: 'win' }];
        title = 'Your line ŷ = ' + M.fixed(d.mine.a, 2) + ' + ' + M.fixed(d.mine.b, 3) + 'x with its squared residuals as squares, total ' + fmtS(d.ssrM) + ' ' + units2() + ', against the least squares line, total ' + fmtS(d.ssrB) + '.';
      }
      stx(sTitle, title);
      var key = JSON.stringify(parts) + S.pre;
      if(S.take && !busy()){ cause.take(S.take); say(S.take); S.take = null; settledKey = key; return; }
      if(cause.el.classList.contains('is-take') && !busy() && key === settledKey) return;
      settledKey = key;
      cause.set(parts, S.pre);
      if(!busy()) say(cause.text());
    }
    function n0(v){ return String(Math.round(v * 100) / 100); }

    /* ---------------------------------------------------- animation (points growing in or shrinking out, your line) */
    var raf = 0, grow = [];
    function busy(){ for(var k in TW) return true; return grow.length > 0; }
    function tween(k, to, dur){ if(calm() || !dur){ Dr[k] = to; delete TW[k]; return; } TW[k] = { a: Dr[k], b: to, t0: now(), dur: dur }; }
    function kick(){ if(!raf && busy()) raf = requestAnimationFrame(frame); }
    function frame(){
      raf = 0;
      if(S.mode2 !== 'explore' || !G) return;
      var t = now();
      for(var k in TW){ var w = TW[k], q = clamp((t - w.t0) / w.dur, 0, 1); Dr[k] = w.a + (w.b - w.a) * easeOut(q); if(q >= 1){ Dr[k] = w.b; delete TW[k]; } }
      grow = grow.filter(function(gw){ var q = clamp((t - gw.t0) / gw.dur, 0, 1); gw.p.w = gw.a + (gw.b - gw.a) * easeOut(q); if(q >= 1){ gw.p.w = gw.b; if(gw.b === 0) dropPt(gw.p); return false; } return true; });
      paint();
      if(busy()) kick(); else settled();
    }
    function dropPt(p){ var i = S.pts.indexOf(p); if(i > -1) S.pts.splice(i, 1); var e = P.pts[p.id]; if(e){ e.remove(); delete P.pts[p.id]; } }
    function go(){ if(busy()){ if(cause.el.classList.contains('is-take')) settledKey = ''; kick(); } else { paint(); settled(); } }
    function finish(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } for(var k in TW){ Dr[k] = TW[k].b; delete TW[k]; } grow.forEach(function(gw){ gw.p.w = gw.b; if(gw.b === 0) dropPt(gw.p); }); grow = []; }
    // the residual plot's scale: room for the largest residual two and a half times over; it zooms (300 ms) when a
    // change has settled and the largest residual left it far from that
    function eTarget(){ var F = fitNow(), m = 0; if(F) live().forEach(function(p){ m = Math.max(m, Math.abs(p.y - (F.a + F.b * p.x))); }); return Math.max(2.5 * m, 0.04 * (Y().hi - Y().lo)); }
    function settled(){ var t = eTarget(); if(S.tab === 'p' && Math.abs(t - Dr.eMax) > 0.15 * Dr.eMax && !drag){ tween('eMax', t, 300); kick(); return; } paint(); refHtml(); }
    function growPt(p, to){ if(calm()){ p.w = to; if(to === 0) dropPt(p); fade(); return; } grow = grow.filter(function(gw){ return gw.p !== p; }); grow.push({ p: p, a: p.w, b: to, t0: now(), dur: 280 }); }
    function fade(){ sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); }

    /* ---------------------------------------------------- your line (tab 2): two handles on it */
    function mineLine(){ var x = X(), xa = x.lo + 0.15 * (x.hi - x.lo), xb = x.lo + 0.85 * (x.hi - x.lo), b = (Dr.yb - Dr.ya) / (xb - xa); return { a: Dr.ya - b * xa, b: b, xa: xa, xb: xb }; }
    function hOpts(key, which){
      return { key: key, label: which === 'a' ? 'Your line, left handle' : 'Your line, right handle', value: 0, min: 0, max: 1, step: 1, chip: false,
        at: function(){ if(!G || S.tab !== 'b') return null; var m = mineLine(); return [G.sx(which === 'a' ? m.xa : m.xb), G.sy(which === 'a' ? Dr.ya : Dr.yb)]; },
        pick: function(x, y){ if(!G || S.tab !== 'b') return null; var lim = hLim(); return clamp(M.round(G.iy(y), (Y().dp || 0) + 1), lim[0], lim[1]); },
        dir: function(){ return 90; },
        valuetext: function(v){ var a = which === 'a' ? v : S.ya, b = which === 'a' ? S.yb : v, m = mineLine(), tot = ssr(live(), a - (b - a) / (m.xb - m.xa) * m.xa, (b - a) / (m.xb - m.xa)); return 'height ' + fmtY(v) + ' ' + Y().unit + '; your total of squares ' + fmtS(tot) + ', the least squares line ' + fmtS(fitNow() ? fitNow().sse : 0); },
        onStart: function(){ hideCue(true); },
        onInput: function(v){ S[which === 'a' ? 'ya' : 'yb'] = v; tween(which === 'a' ? 'ya' : 'yb', v, (which === 'a' ? kA : kB).dragging() ? 0 : 200); S.pre = ''; go(); tourDid('mine'); },
        onEnd: function(){ endMine(); } };
    }
    var oA = hOpts('apstat-regression-lab-mine', 'a'), oB = hOpts('apstat-regression-lab-mine-2', 'b');
    var kA = K.handle(layer, oA), kB = K.handle(layer, oB); kA.el.classList.add('rl2-knob'); kB.el.classList.add('rl2-knob', 'is-mine');
    // your line's handles stay on the paper, clear of the axis name above it
    function hLim(){ var y = Y(); if(!G || G.tab !== 'b') return [y.lo, y.hi]; var d = (y.dp || 0) + 1; return [M.round(Math.max(y.lo, G.iy(G.b - 4)), d), M.round(Math.min(y.hi, G.iy(G.top + 24)), d)]; }
    function knobLimits(){ var y = Y(), st = Math.pow(10, -((y.dp || 0) + 1)) * 10, lim = hLim(); [oA, oB].forEach(function(o){ o.min = lim[0]; o.max = lim[1]; o.step = st; }); [kA, kB].forEach(function(k){ k.knob.setAttribute('aria-valuemin', String(lim[0])); k.knob.setAttribute('aria-valuemax', String(lim[1])); }); }
    function placeKnobs(){ kA.hide(S.tab !== 'b'); kB.hide(S.tab !== 'b'); kA.place(); kB.place(); if(cue.active()) cue.place(); }
    function endMine(){
      var F = fitNow(), m = mineLine(), tot = ssr(live(), m.a, m.b);
      if(F && tot <= F.sse * 1.005 && !S.took['match' + S.ds.id]){ S.took['match' + S.ds.id] = 1; S.take = (E.takeaways || {}).match || 'You matched the least squares line: no line has a smaller total of squared residuals.'; }
      if(S.take && !busy()){ paint(); settled(); }
    }
    function mineFlat(){ var F = fitNow(), yb = F ? F.ybar : (Y().lo + Y().hi) / 2; S.ya = S.yb = M.round(yb, (Y().dp || 0) + 1); }
    bShow.addEventListener('click', function(){ hideCue(true); var F = fitNow(); if(!F) return; var m = mineLine(); S.ya = F.a + F.b * m.xa; S.yb = F.a + F.b * m.xb; kA.value(S.ya); kB.value(S.yb); tween('ya', S.ya, 600); tween('yb', S.yb, 600); S.pre = ''; if(calm()) fade(); go(); });

    /* ---------------------------------------------------- the points: buttons over the picture (drag, keys) */
    var ptBox = el('div', 'rl2-ptbtns'); layer.el.appendChild(ptBox);
    function placePtBtns(){
      var k = layer.scale(), g = G, have = {};
      Array.prototype.forEach.call(ptBox.children, function(b){ have[b.getAttribute('data-id')] = b; });
      S.pts.forEach(function(p, i){
        var b = have[p.id];
        if(!b){ b = el('button', 'rl2-ptb'); b.type = 'button'; b.setAttribute('data-id', p.id); ptBox.appendChild(b); }
        delete have[p.id];
        b.hidden = S.tab !== 'p' || p.w < 0.5;
        var r = (g.phone ? 20 : 22) * k;
        b.style.left = (g.sx(p.x) * k - r) + 'px'; b.style.top = (g.sy(p.y) * k - r) + 'px'; b.style.width = b.style.height = 2 * r + 'px';
        b.setAttribute('aria-label', cap(S.ds.noun1 || 'point') + ' ' + (i + 1) + ': ' + fmtX(p.x) + ' ' + X().unit + ', ' + fmtY(p.y) + ' ' + Y().unit + '. Arrow keys move it; Delete removes it.');
      });
      for(var id in have) have[id].remove();
    }
    var drag = null;
    function local(e){ var r = sceneBox.getBoundingClientRect(), k = G.W / Math.max(1, r.width); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
    function snap(v, ax){ var s = ax.step || Math.pow(10, -(ax.dp || 0)); return M.round(Math.round(v / s) * s, (ax.dp || 0) + 1); }
    function startDrag(p, e){
      hideCue(true); finish();
      S.undo = { pts: S.pts.map(function(q){ return { id: q.id, x: q.x, y: q.y }; }) };
      drag = { p: p, id: e.pointerId, from: { x: p.x, y: p.y } }; S.dragId = p.id; S.pre = '';
      try{ sceneBox.setPointerCapture(e.pointerId); }catch(x){}
      e.preventDefault(); tourDid('drag');
    }
    ptBox.addEventListener('pointerdown', function(e){ var b = e.target.closest('.rl2-ptb'); if(!b || !G || S.tab !== 'p' || (e.pointerType === 'mouse' && e.button !== 0)) return; var p = S.pts.filter(function(q){ return String(q.id) === b.getAttribute('data-id'); })[0]; if(p) startDrag(p, e); });
    sceneBox.addEventListener('pointermove', function(e){
      if(!drag || e.pointerId !== drag.id) return;
      var q = local(e), g = G, p = drag.p, x = X(), y = Y();
      // off the page (12 px past the paper) the point shows it will go: it fades until released
      p.out = q[0] < g.l - 18 || q[0] > g.r + 18 || q[1] < g.top - 18 || q[1] > g.b + 18;
      p.x = clamp(snap(g.ix(q[0]), x), x.lo, x.hi); p.y = clamp(snap(g.iy(q[1]), y), y.lo, y.hi);
      paint();
    });
    function endDrag(e){
      if(!drag || (e && e.pointerId !== drag.id)) return;
      var p = drag.p, from = drag.from; drag = null; S.dragId = null;
      if(p.out && live().length > 3){ p.out = false; growPt(p, 0); bUndo.disabled = false; S.take = 'Removed. The line, r and every residual changed with it.'; }
      else { p.out = false; bUndo.disabled = false; influenceTake(p, from); }
      go();
    }
    sceneBox.addEventListener('pointerup', endDrag); sceneBox.addEventListener('pointercancel', endDrag);
    // a press on empty paper adds a point there (tab 1)
    sceneBox.addEventListener('pointerdown', function(e){
      if(!G || S.mode2 !== 'explore' || S.tab !== 'p' || drag || e.target.closest('.rl2-ptb, .tk2-knob, button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var q = local(e), g = G;
      if(q[0] < g.l || q[0] > g.r || q[1] < g.top || q[1] > g.b) return;
      if(S.pts.length >= 30){ S.take = 'The page holds 30 points; drag one off to make room.'; go(); return; }
      hideCue(true); finish();
      S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) };
      var p = { id: ++uidp, x: clamp(snap(g.ix(q[0]), X()), X().lo, X().hi), y: clamp(snap(g.iy(q[1]), Y()), Y().lo, Y().hi), w: 0 };
      S.pts.push(p); ptEl(p); growPt(p, 1); bUndo.disabled = false; S.pre = '';
      if(!S.took.add){ S.took.add = 1; S.take = 'Added. Every point pulls on the line, so the line and r moved.'; }
      tourDid('drag'); go();
    });
    ptBox.addEventListener('keydown', function(e){
      var b = e.target.closest('.rl2-ptb'); if(!b) return;
      var p = S.pts.filter(function(q){ return String(q.id) === b.getAttribute('data-id'); })[0]; if(!p) return;
      var x = X(), y = Y(), sx = (x.step || 1) * (e.shiftKey ? 10 : 1), sy = (y.step || 1) * (e.shiftKey ? 10 : 1), k = e.key;
      if(k === 'Delete' || k === 'Backspace'){ if(live().length > 3){ e.preventDefault(); S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) }; growPt(p, 0); bUndo.disabled = false; go(); } return; }
      var dx = k === 'ArrowRight' ? sx : k === 'ArrowLeft' ? -sx : 0, dy = k === 'ArrowUp' ? sy : k === 'ArrowDown' ? -sy : 0;
      if(!dx && !dy) return;
      e.preventDefault(); hideCue(true);
      S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) }; bUndo.disabled = false;
      var from = { x: p.x, y: p.y };
      p.x = clamp(M.round(p.x + dx, (x.dp || 0) + 1), x.lo, x.hi); p.y = clamp(M.round(p.y + dy, (y.dp || 0) + 1), y.lo, y.hi);
      S.dragId = p.id; paint(); S.dragId = null; influenceTake(p, from); go();
    });
    function influenceTake(p, from){
      var pts = live(); if(pts.length < 4) return;
      var F = wfit(pts), wo = wfit(pts.filter(function(q){ return q !== p; })), xm = wo ? wo.xbar : F.xbar, sd = Math.sqrt((wo ? wo.sxx : F.sxx) / Math.max(1, pts.length - 2));
      if(wo && Math.abs(p.x - xm) > 2 * sd && Math.abs(F.b - wo.b) > 0.2 * Math.abs(wo.b) && !S.took['infl' + S.ds.id]){ S.took['infl' + S.ds.id] = 1; S.take = (E.takeaways || {}).influence || 'Far from the other x values, one point pulls the line hard: it is influential. Near the middle it barely tilts it.'; }
      void from;
    }
    bUndo.addEventListener('click', function(){ if(!S.undo) return; hideCue(true); finish(); var u = S.undo; S.undo = null; bUndo.disabled = true;
      var old = {}; S.pts.forEach(function(p){ old[p.id] = p; });
      S.pts.forEach(function(p){ if(!u.pts.some(function(q){ return q.id === p.id; })) growPt(p, 0); });
      u.pts.forEach(function(q){ var p = old[q.id]; if(p){ p.x = q.x; p.y = q.y; } else { p = { id: q.id, x: q.x, y: q.y, w: 0 }; S.pts.push(p); ptEl(p); growPt(p, 1); } });
      S.pre = ''; go(); });

    /* ---------------------------------------------------- Start over, the data set, the tab */
    bReset.addEventListener('click', function(){ hideCue(true); setDs(S.ds.id, true); });
    pick.addEventListener('change', function(){ hideCue(true); setDs(pick.value, true); });
    function setDs(idv, doFade){
      var c = dss.filter(function(s){ return s.id === idv; })[0] || dss[0];
      finish();
      S.ds = c; pick.value = c.id; S.take = null; S.pre = ''; S.undo = null; bUndo.disabled = true;
      S.pts = c.xs.map(function(x, i){ return { id: ++uidp, x: x, y: c.ys[i], w: 1 }; });
      mineFlat(); Dr.ya = S.ya; Dr.yb = S.yb; knobLimits(); kA.value(S.ya); kB.value(S.yb); Dr.eMax = eTarget();
      ptBox.textContent = '';
      if(doFade) fade();
      G = null; relayout(true); refHtml();
    }
    function setTab(v){
      if(v === S.tab && G && S.tabSet) return;
      S.tabSet = 1;
      finish(); S.take = null; S.pre = '';
      S.tab = v; tabs.value(v);
      head.purpose(((E.purpose || {})[v]) || (v === 'p' ? 'Every point pulls on the least squares line' : 'No line has smaller squared residuals'));
      bUndo.hidden = v !== 'p'; bShow.hidden = v !== 'b';
      if(v === 'b'){ mineFlat(); Dr.ya = S.ya; Dr.yb = S.yb; kA.value(S.ya); kB.value(S.yb); }
      sceneBox.setAttribute('data-tab', v);
      fade(); G = null; relayout(true); refHtml(); tourDid('tab');
      if(cue.active()) cue.hide(false);
      setTimeout(cueShow, 60);
    }

    /* ---------------------------------------------------- the first visit cue and "Show me how" */
    function farPt(){ var F = fitNow(), best = null, bd = -1; S.pts.forEach(function(p){ var d = Math.abs(p.x - (F ? F.xbar : 0)); if(d > bd){ bd = d; best = p; } }); return best; }
    var cueO = { key: 'apstat-regression-lab', text: 'Drag a point', side: 'left',
      at: function(){ if(!G) return [0, 0]; if(S.tab === 'b'){ var m = mineLine(); return [G.sx(m.xb) - 22, G.sy(Dr.yb)]; } var p = farPt(); if(!p) return [0, 0]; var x = G.sx(p.x), left = x > G.W / 2; cueO.side = left ? 'left' : 'right'; var b = layer.el.querySelector('.tk2-cue'); if(b) b.className = 'tk2-cue is-' + cueO.side; return [x + (left ? -20 : 20), G.sy(p.y)]; } };
    var cue = K.cue(layer, cueO);
    function hideCue(used){ if(used) S.touched = true; if(cue.active()) cue.hide(used); }
    var tour = K.tour({ key: 'apstat-regression-lab', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag a point: the steel line is the least squares line, and every spring is a residual. Tap empty paper to add a point; drag one off the page to remove it.', target: function(){ var b = ptBox.querySelector('.rl2-ptb:not([hidden])'); return b || tabs.el; } },
      { id: 'tab', text: 'Beat the line: move your own line and watch your total of squared residuals. It can match the least squares line, never beat it.', target: function(){ return tabs.el; } },
      { id: 'mine', text: 'Drag either handle of your orange line. Each square’s area is one squared residual.', target: function(){ return S.tab === 'b' ? kA.knob : tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode2 !== 'explore') return; hideCue(false); tour.start(true); }
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);

    /* ---------------------------------------------------- layout */
    function relayout(force){
      var g = layout(); if(!g) return;
      var key = g.W + 'x' + g.H + ':' + S.ds.id + ':' + S.tab;
      if(!force && G && key === G.key) return;
      g.key = key; G = g;
      stage.classList.toggle('rl2-xs', g.phone);
      svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
      drawStatic(); settledKey = ''; knobLimits();
      if(S.tab === 'b'){ var lim = hLim(); S.ya = clamp(S.ya, lim[0], lim[1]); S.yb = clamp(S.yb, lim[0], lim[1]); Dr.ya = clamp(Dr.ya, lim[0], lim[1]); Dr.yb = clamp(Dr.yb, lim[0], lim[1]); kA.value(S.ya); kB.value(S.yb); }
      paint();
      if(busy()) kick();
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = vw < 600 ? (cause.el.offsetHeight || 70) + 12 : lines.offsetHeight || 120;
      var hh = Math.round(vh - (vw < 600 ? top : Math.min(top, vh * 0.34)) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 330 : 380) : 440, vw < 600 ? 640 : Math.min(800, Math.round(vw * 0.75))) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ relayout(); }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- the reference behind "?" */
    function tx(s){ var Tx = window.ApStatTex; return Tx ? Tx.html(String(s), { wrap: true }) : esc(s); }
    function refHtml(){
      if(!S.ds) return;
      var pts = live(), F = wfit(pts), c = S.ds, x = X(), y = Y();
      var h = '<p class="rl2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      h += '<h3>What you are looking at</h3><p><b>The data.</b> ' + esc(c.story || c.name) + ' Each ' + esc(c.noun1 || 'point') + ' is one point: ' + esc(x.name) + ' across, ' + esc(y.name) + ' up.</p>';
      h += '<p><b>The steel rod</b> is the least squares line ' + (F ? tx('$\\hat{y} = ' + M.fixed(F.a, dp(F.a)) + (F.b < 0 ? ' - ' : ' + ') + M.fixed(Math.abs(F.b), dp(F.b)) + 'x$') : '') + '. Each point hangs on it by a vertical spring whose stretch is the point’s residual. Springs of equal stiffness pull hardest where they stretch most; the rod comes to rest where the total of the squared stretches is smallest, and that is exactly the least squares line: ' + tx('$b = r\\frac{s_y}{s_x}$') + ' and the line passes through ' + tx('$(\\bar{x}, \\bar{y})$') + '. The residual plot under it lays the same springs on the zero line.</p>';
      if(F){
        var r2 = Math.round(F.r2 * 100);
        h += '<h3>Reading the numbers in context</h3><ul class="rl2-list">' +
          '<li><b>Slope.</b> ' + esc(x.per || 'For each additional unit of x') + ', the predicted ' + esc(y.name) + ' ' + (F.b >= 0 ? 'increases' : 'decreases') + ' by about ' + M.fixed(Math.abs(F.b), dp(F.b)) + ' ' + esc(y.unit) + '.</li>' +
          '<li><b>Correlation.</b> ' + tx('$r = ' + M.fixed(F.r, 3) + '$') + ': a ' + R.strength(F.r) + ', ' + R.direction(F.r) + ' linear association (r has no units; it measures a linear association only).</li>' +
          '<li><b>' + tx('$r^2 = ' + M.fixed(F.r2, 3) + '$') + '.</b> About ' + r2 + '% of the variation in ' + esc(y.name) + ' is accounted for by the linear model using ' + esc(x.name) + '.</li>' +
          (isFinite(F.s) ? '<li><b>' + tx('$s = ' + M.fixed(F.s, 2) + '$') + '.</b> The typical prediction error: actual ' + esc(y.name) + ' is typically about ' + M.fixed(F.s, 2) + ' ' + esc(y.unit) + ' from the predicted value.</li>' : '') +
          '<li><b>Residual</b> = actual − predicted, ' + tx('$y - \\hat{y}$') + '. Positive: the point is above the line (more than predicted); negative: below.</li></ul>';
        h += '<h3>Outliers, leverage and influence</h3><p>A point far from the line has a large residual (an outlier in y). A point far from the other x values has high leverage: it can pull the rod hard, and it is influential when removing it changes the slope or r a lot. While you drag a point the cause line gives the slope with and without it. Rules of thumb (the course has no fixed cutoffs): ' + esc(R.RULES.leverage + ' ' + R.RULES.influential) + '</p>';
        h += '<h3>Predicting</h3><p>Put x into the line: ' + tx('$\\hat{y} = a + bx$') + '. Predicting for an x outside the data, from ' + fmtX(Math.min.apply(null, pts.map(function(p){ return p.x; }))) + ' to ' + fmtX(Math.max.apply(null, pts.map(function(p){ return p.x; }))) + ' ' + esc(x.unit) + ' here, is extrapolation: the line may not hold there. Correlation is not causation unless the data come from a randomized experiment. (Test yourself has prediction problems.)</p>';
        h += '<h3>Every number</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Every number"><table class="ls-tbl"><tbody>' +
          '<tr><th scope="row">n</th><td>' + n0(F.n) + '</td></tr><tr><th scope="row">' + tx('$\\bar{x}$, $\\bar{y}$') + '</th><td>' + M.fixed(F.xbar, 3) + ', ' + M.fixed(F.ybar, 3) + '</td></tr>' +
          '<tr><th scope="row">b, a</th><td>' + M.fixed(F.b, 4) + ', ' + M.fixed(F.a, 4) + '</td></tr><tr><th scope="row">r, ' + tx('$r^2$') + '</th><td>' + M.fixed(F.r, 4) + ', ' + M.fixed(F.r2, 4) + '</td></tr>' +
          '<tr><th scope="row">s</th><td>' + (isFinite(F.s) ? M.fixed(F.s, 4) : 'needs 3 points') + '</td></tr><tr><th scope="row">Sum of squared residuals</th><td>' + M.fixed(F.sse, 3) + ' ' + esc(units2()) + '</td></tr></tbody></table></div>';
        h += '<details class="rl2-pts-t"><summary>The points</summary><div class="table-wrap" tabindex="0" role="region" aria-label="The points"><table class="ls-tbl"><thead><tr><th scope="col">' + esc(cap(x.name)) + '</th><th scope="col">' + esc(cap(y.name)) + '</th><th scope="col">Residual</th></tr></thead><tbody>' +
          pts.map(function(p){ var e = p.y - (F.a + F.b * p.x); return '<tr><td>' + fmtX(p.x) + '</td><td>' + fmtY(p.y) + '</td><td>' + sgn(e, 2) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
      }
      h += '<h3>Beat the line</h3><p>Your line (orange) has two handles. Each of its residuals is drawn as a square with that side, so its area is the squared residual; the piles total them. The least squares line has the smallest total of any line, so your pile can equal the best pile but never be smaller. “Put my line on the best line” shows it.</p>';
      h += '<h3>Keys</h3><p>Each point is a button: arrow keys move it one step (Shift for ten), Delete removes it. Tap empty paper to add a point (up to 30); drag one off the page to remove it. Undo puts back the last change. Your line’s handles: up and down arrows.</p>';
      h += '<div class="rl2-about">' + (data.intro ? tx(data.intro) : '') + '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + tx(data.howItWorks || '') + '</div>';
      if(ref._h !== h){ ref._h = h; ref.innerHTML = h; var hw = ref.querySelector('[data-how]'); if(hw) hw.addEventListener('click', function(){ startTour(); }); }
    }

    function boot(){ setDs(dss[0].id, false); setTab('p'); fitHeight(); relayout(true); setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60); }
    function cueShow(){
      if(S.mode2 !== 'explore' || !G || S.tab !== 'p' || cue.active() || tour.active() || S.touched) return;
      try{ if(localStorage.getItem('tk2c:' + cueO.key)) return; }catch(e){}
      cue.show();
    }
    function shown(m){
      S.mode2 = m;
      if(m !== 'explore'){ finish(); if(drag){ drag = null; S.dragId = null; } if(G) paint(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    if(!dss.length) return { kit2: function(){ return { stage: el('p', 'bt-small', 'The explore data sets arrive with their unit.'), ref: null }; }, plain: function(){}, shown: function(){}, _t: {} };
    return {
      kit2: function(){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown,
      // for the sweep test only: window.ApStatRegressionLab when the test sets window.LevlToolTest before the page loads
      _t: { S: S, Dr: Dr, P: function(){ return P; }, G: function(){ return G; }, busy: busy, fit: fitNow, mine: mineLine,
        setDs: function(id){ setDs(id, true); }, setTab: function(v){ tabs.value(v); setTab(v); },
        move: function(i, x, y){ var p = S.pts[i]; S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) }; var f = { x: p.x, y: p.y }; p.x = x; p.y = y; bUndo.disabled = false; influenceTake(p, f); go(); },
        add: function(x, y){ var p = { id: ++uidp, x: x, y: y, w: 0 }; S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) }; S.pts.push(p); ptEl(p); growPt(p, 1); bUndo.disabled = false; go(); },
        remove: function(i){ S.undo = { pts: S.pts.map(function(r){ return { id: r.id, x: r.x, y: r.y }; }) }; growPt(S.pts[i], 0); bUndo.disabled = false; go(); },
        undo: function(){ bUndo.click(); }, ya: function(v){ kA.value(v, true); endMine(); }, yb: function(v){ kB.value(v, true); endMine(); }, best: function(){ bShow.click(); },
        reset: function(){ bReset.click(); }, cue: cue, tour: tour, kA: kA, kB: kB, relayout: relayout,
        go: function(m){ var b = document.querySelector('.bt-mode[data-m="' + m + '"]'); if(b) b.click(); } }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    var o = { slug: 'regression-lab', noun: 'drill', types: R.TYPES, typeLabel: 'Kind of problem',
      // a table or the summary statistics are read from the text, so it sits on the stage
      generate: function(r, ctx, type){ var p = R.generate(r, ctx, type); o.textOnStage = p.type === 'residual' || p.type === 'lsrl' || p.type === 'predict'; return p; },
      title: function(p){ return ({ describe: 'Describe the scatterplot', correlation: 'Correlation', predict: 'Predict and interpret', residual: 'A residual', lsrl: 'The line from summary statistics' })[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.shown = {}; figure(el, p, api.shown); },
      onStep: function(s, right, api){ var f = api.problem.figure, k = f.reveal && f.reveal[s.key]; api.shown.yours = null; if(k) api.shown[k] = true; figure(api.fig, api.problem, api.shown); },
      // A wrong ŷ is drawn as a point above x, a wrong residual as a segment from the line.
      onTry: function(s, t, api){
        if(t.right || s.kind !== 'num' || !isFinite(t.value)) return;
        var f = api.problem.figure, d = s.d != null ? s.d : 2;
        if(s.key === 'yhat' && f.at != null) api.shown.yours = { kind: 'point', x: f.at, y: t.value, t: 'ŷ = ' + M.fixed(t.value, d) };
        else if(s.key === 'resid' && f.sel != null){ api.shown.seg = true; api.shown.yours = { kind: 'resid', e: t.value, t: 'residual ' + M.fixed(t.value, d) }; }
        else api.shown.yours = { kind: 'tag', t: M.fixed(t.value, d) };
        figure(api.fig, api.problem, api.shown);
      },
      method: function(s, p){
        var d = p.data || {};
        var H = { dir: 'As x increases, does y tend to increase (positive) or decrease (negative)?', form: 'Does a straight line follow the points, or do they bend?',
          str: 'How tightly do the points hug a line? Close is strong, loose is weak.', pickr: 'r has the sign of the slope, and its size grows as the points hug a line.',
          rmeans: 'r measures the direction and strength of a linear association only.', units: 'r has no units: changing units does not change it.',
          yhat: 'Put x into the line: ŷ = a + b·x. The dashed guide marks that x; your ŷ is the red circle.',
          who: 'The slope describes the predicted y, not individual values.', how: 'Use the sign and the size of the slope, per one unit of x.',
          extrap: 'Compare x with the smallest and largest x values in the data.',
          resid: 'Residual = actual − predicted: y − ŷ, with ŷ from the line at that x. Your residual is the red segment.',
          rsign: 'A positive residual means the point is above the line: the actual value is more than predicted.',
          plot: 'A good linear fit leaves residuals scattered with no curve or fan.', b: 'b = r · s_y / s_x, using the summary statistics.',
          a: 'a = ȳ − b·x̄, with the slope from step 1.', r2: 'r² is the share of the variation in y accounted for by the linear model.', s: 's is the typical size of a residual: the typical prediction error.' };
        return H[s.key] || null;
      }
    };
    T.drill(host, data, o);
  }
  var qid = 0;
  function figure(el, p, shown){
    var f = p.figure, xs = f.xs, ys = f.ys, F = R.fit(xs, ys);
    var L = f.line ? { a: f.line.a, b: f.line.b } : { a: F.a, b: F.b };
    var showLine = !!(f.line && p.type !== 'lsrl') || !!shown.line;
    function rng(v, pad, dp){ var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), sp = (mx - mn) || 1, st = P.ticks(mn, mx, 5), s1 = st.length > 1 ? st[1] - st[0] : sp / 5; return { lo: Math.floor((mn - sp * pad) / s1) * s1, hi: Math.ceil((mx + sp * pad) / s1) * s1 }; }
    var xr = rng(xs, 0.08), yv = ys.slice(); if(showLine) yv.push(L.a + L.b * xr.lo, L.a + L.b * xr.hi);
    var yr = rng(yv, 0.08);
    if(Math.min.apply(null, ys) >= 0 && yr.lo < 0) yr.lo = 0;
    var o = { xs: xs, ys: ys, x: { lo: xr.lo, hi: xr.hi, name: f.x.name, unit: f.x.unit }, y: { lo: yr.lo, hi: yr.hi, name: f.y.name, unit: f.y.unit },
      fit: F, line: showLine ? L : null, show: {}, residPanel: !!f.residPlot && !!shown.resid, sel: f.sel != null ? f.sel : -1, segOnly: shown.seg && f.sel != null ? f.sel : null,
      at: shown.at ? f.at : null, far: shown.far ? f.far : null, clip: 'rlq' + (++qid), dataRange: false, guide: f.at, yours: shown.yours || null };
    if(!showLine) o.fit = null;
    function render(){
      var box = el.querySelector('.rl-qfig') || el, rc = box.getBoundingClientRect();
      var W = Math.round(rc.width) || 520, H = Math.round(rc.height);
      if(!(H >= 200)) H = phone() ? 320 : 380;
      W = Math.max(280, Math.min(1200, W)); H = Math.min(H, 760);
      var g = inner(o, W, H);
      el.innerHTML = '<figure class="rl-qfig"><svg class="rl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Scatterplot of ' + f.y.name + ' against ' + f.x.name + ', ' + xs.length + ' points' + (o.line ? ', with the line ' + eqText(L.a, L.b, sig(L.a), sig(L.b)) : '') + (o.residPanel ? ', and its residual plot' : '') + '.') + '">' + g.html + '</svg></figure>';
    }
    render();
    if(window.ResizeObserver && !el.__rlRO){ var t = null; el.__rlRO = new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(function(){ if(el.__rlDraw) el.__rlDraw(); }, 60); }); el.__rlRO.observe(el); }
    el.__rlDraw = render;
  }
})();
