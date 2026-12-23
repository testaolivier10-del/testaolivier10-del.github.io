/* Polar graphs (simulator, Unit 3, Premium; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.polarGraphs (precalculus/assets/tools/math/polar-graphs.js).

   EXPLORE (tools v2, docs/tools-v2-pcalc-polar-graphs-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   A drawing board with a polar grid and an arm on a brass pivot beside graph paper with r against θ. Two tabs:
     1. Pen sweep: drag the angle knob round the board (or scrub along the graph): the arm turns to θ and the pen
        slides to r = f(θ) along it, to the far side of the pole when r < 0, inking the curve. Ink and graph share
        colours: blue where r is increasing, orange where it is decreasing, lighter where r < 0; rings on the θ axis
        where r = 0. The r segment stands in the same colour in both views. "Sweep" plays 0 to 2π, holding where r
        turns or is 0, and ends on the takeaway.
     2. Average rate of r: θ₁ and θ₂ on the θ axis; the secant line on the graph with its slope, the part of the curve
        for [θ₁, θ₂] inked on the board.
   "?" holds how it works, your own curve (family, a, b, n, cos or sin) and the keys.

   TEST YOURSELF (the shared drill): three kinds, record ids polar-graphs:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Curve & numbers');
  })();
  if(!T || !M || !M.polarGraphs || M.polarGraphs.stub || !P) return;
  var PG = M.polarGraphs, F = T.F, esc = T.esc, PI = Math.PI, TAU = 2 * PI;
  function html(s){ return X ? X.html(s) : s; }
  function tex(s){ return X ? X.render(s) : esc(s); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function num(v, d){ return d == null ? PG.n(v, 2).replace(/^-/, '−') : F(v, d); }
  function studioNow(){ var app = document.getElementById('app'); return window.LevlStudio && app && app.getAttribute('data-studio') ? window.LevlStudio.get() : null; }
  function phoneNow(){ var s = studioNow(); return !!(s && s.root && s.root.classList.contains('ls-phone')) || (window.innerWidth || 1280) <= 640; }

  /* =================================================== the scene (shared) */
  /* scene(o) -> svg inner markup. o: { w, h, c (curve), polar, graph (bool),
     theta, traced (θ drawn up to; null: the whole curve solid), ghost (the
     rest faint), point, bands, interval [t1, t2], secant { t1, r1, m, cls },
     extra { polar: [], graph: [] } (functions (geometry) -> markup), rmax } */
  function niceR(m){ return m <= 1 ? 1 : m <= 6 ? Math.ceil(m - 1e-9) : 2 * Math.ceil(m / 2 - 1e-9); }
  function layout(o){
    var w = o.w, h = o.h, g = {};
    var both = o.polar && o.graph, wide = w >= h * 1.15;
    var P0 = 26; // room for angle labels
    if(o.polar){
      var S = !both ? Math.min(w, h) : wide ? Math.min(h, w * 0.5) : Math.min(w, h * 0.6);
      g.cx = !both ? w / 2 : wide ? S / 2 : w / 2; g.cy = !both ? h / 2 : wide ? h / 2 : S / 2; g.R = S / 2 - P0;
      g.S = S;
    }
    if(o.graph){
      var gx0 = !both ? 0 : wide ? g.S + 10 : 0, gy0 = !both ? 0 : wide ? Math.max(0, (h - Math.min(h, (w - g.S) * 0.9)) / 2) : g.S + 4;
      var gw = w - gx0, gh = !both ? h : wide ? h - 2 * gy0 : h - gy0;
      g.gx0 = gx0; g.gy0 = gy0; g.gw = gw; g.gh = gh;
      g.gL = gx0 + 38; g.gR = gx0 + gw - 12; g.gT = gy0 + 12; g.gB = gy0 + gh - 24;
    }
    g.wide = wide; g.both = both;
    return g;
  }
  function samples(c, a, b, n){ var out = []; for(var i = 0; i <= n; i++){ var t = a + (b - a) * i / n; out.push([t, c.f(t)]); } return out; }
  /* Paths of a run of [θ, r] split where r changes sign: { pos, neg }. */
  function splitPaths(pts, toXY){
    var pos = [], neg = [], cur = [], sign = 0;
    function flush(){ if(cur.length > 1) (sign >= 0 ? pos : neg).push('M' + cur.join('L')); cur = []; }
    pts.forEach(function(p, i){
      var s = p[1] > 1e-9 ? 1 : p[1] < -1e-9 ? -1 : 0, xy = toXY(p[0], p[1]), pt = r1(xy[0]) + ' ' + r1(xy[1]);
      if(s && sign && s !== sign){ cur.push(pt); flush(); }
      if(s) sign = s;
      cur.push(pt);
    });
    flush();
    return { pos: pos.join(''), neg: neg.join('') };
  }
  function scene(o){
    var g = layout(o), c = o.c, out = [], R = o.rmax || niceR(c ? c.maxR : 1);
    var bandsOf = c && o.bands ? PG.pieces(c) : [];
    if(o.polar){
      var k = g.R / R, cx = g.cx, cy = g.cy;
      var xy = function(t, r){ return [cx + r * Math.cos(t) * k, cy - r * Math.sin(t) * k]; };
      g.xy = xy; g.k = k;
      var step = R <= 6 ? 1 : 2, rings = [];
      for(var q = step; q <= R + 1e-9; q += step) rings.push(q);
      out.push('<g class="pg-grid">' + rings.map(function(q){ return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(q * k) + '"' + (Math.abs(q - R) < 1e-9 ? ' class="pg-rim"' : '') + '/>'; }).join('') +
        Array.apply(null, Array(12)).map(function(_, i){ var t = i * PI / 6, e = xy(t, R); return '<line' + (i % 3 ? '' : ' class="pg-ax"') + ' x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(e[0]) + '" y2="' + r1(e[1]) + '"/>'; }).join('') + '</g>');
      // angle labels round the rim; ring numbers along θ = 0
      var labs = [];
      for(var i = 0; i < 12; i++){
        if(g.R < 120 && i % 3) continue;
        var t = i * PI / 6, e = xy(t, R + 13 / k), an = Math.abs(Math.cos(t)) < 0.2 ? 'middle' : Math.cos(t) > 0 ? 'start' : 'end';
        labs.push('<text x="' + r1(e[0] + (an === 'start' ? -4 : an === 'end' ? 4 : 0)) + '" y="' + r1(e[1] + 4) + '" text-anchor="' + an + '">' + PG.piText(2 * i) + '</text>');
      }
      rings.forEach(function(q){ var e = xy(0, q); labs.push('<text class="pg-rn" x="' + r1(e[0] - 3) + '" y="' + r1(e[1] + 13) + '" text-anchor="end">' + q + '</text>'); });
      out.push('<g class="pg-alab">' + labs.join('') + '</g>');
      if(c){
        var tr = o.traced == null ? TAU : o.traced;
        // pass 3: one stroke, colored by its band (moving away / toward), not a glow under a blue line:
        // where a curve retraces itself the glows of both passes showed as a doubled outline.
        if(o.ghost && tr < TAU){ var gp = splitPaths(samples(c, tr, TAU, 360), xy); out.push('<path class="pg-ghost" d="' + gp.pos + gp.neg + '"/>'); }
        if(tr > 0 && bandsOf.length){
          bandsOf.forEach(function(pc){
            var a = pc.a, b = Math.min(pc.b, tr); if(b <= a + 1e-9) return;
            var sp1 = splitPaths(samples(c, a, b, Math.max(12, Math.round(720 * (b - a) / TAU))), xy);
            out.push('<path class="pg-curve is-' + pc.dist + '" d="' + sp1.pos + '"/><path class="pg-curve is-neg is-' + pc.dist + '" d="' + sp1.neg + '"/>');
          });
        } else if(tr > 0){ var sp = splitPaths(samples(c, 0, tr, Math.max(12, Math.round(720 * tr / TAU))), xy); out.push('<path class="pg-curve" d="' + sp.pos + '"/><path class="pg-curve is-neg" d="' + sp.neg + '"/>'); }
        if(o.interval){
          var ia = o.interval[0], ib = o.interval[1], ip = splitPaths(samples(c, ia, ib, 160), xy);
          out.push('<path class="pg-arc" d="' + ip.pos + ip.neg + '"/>');
          [ia, ib].forEach(function(t){ var z = xy(t, c.f(t)); out.push('<circle class="pg-ipt" cx="' + r1(z[0]) + '" cy="' + r1(z[1]) + '" r="5"/>'); });
        }
      }
      (o.extra && o.extra.polar || []).forEach(function(fn){ out.push(fn(g)); });
      if(o.point && c){
        var th = o.theta, rv = c.f(th), ray = xy(th, R), pt = xy(th, rv);
        out.push('<line class="pg-ray" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(ray[0]) + '" y2="' + r1(ray[1]) + '"/>');
        if(th > 0.02){
          var ar = 20, large = th > PI ? 1 : 0, ae = xy(th, ar / k);
          out.push('<path class="pg-ang" d="M' + r1(cx + ar) + ' ' + r1(cy) + 'A' + ar + ' ' + ar + ' 0 ' + large + ' 0 ' + r1(ae[0]) + ' ' + r1(ae[1]) + '"/>');
          var lp = xy(th / 2, (ar + 11) / k); out.push('<text class="pg-th" x="' + r1(lp[0]) + '" y="' + r1(lp[1] + 4) + '" text-anchor="middle">θ</text>');
        }
        out.push('<line class="pg-rad' + (rv < 0 ? ' is-neg' : '') + '" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(pt[0]) + '" y2="' + r1(pt[1]) + '"/>');
        out.push('<circle class="pg-pt" cx="' + r1(pt[0]) + '" cy="' + r1(pt[1]) + '" r="6.5"/>');
      }
    }
    if(o.graph && c){
      var lo = 0, hi = 0;
      samples(c, 0, TAU, 360).forEach(function(p){ lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
      var pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
      var gxf = function(t){ return g.gL + t / TAU * (g.gR - g.gL); }, gyf = function(v){ return g.gT + (hi - v) / (hi - lo) * (g.gB - g.gT); };
      g.gxf = gxf; g.gyf = gyf; g.lo = lo; g.hi = hi;
      out.push('<rect class="pg-panel" x="' + r1(g.gL) + '" y="' + r1(g.gT) + '" width="' + r1(g.gR - g.gL) + '" height="' + r1(g.gB - g.gT) + '" rx="6"/>');
      bandsOf.forEach(function(pc){ if(pc.dist === 'steady') return; out.push('<rect class="pg-band is-' + pc.dist + '" x="' + r1(gxf(pc.a)) + '" y="' + r1(g.gT) + '" width="' + r1(gxf(pc.b) - gxf(pc.a)) + '" height="' + r1(g.gB - g.gT) + '"/>'); });
      var dense = g.gR - g.gL > 420, xt = []; for(var j = 0; j <= (dense ? 8 : 4); j++) xt.push(j * TAU / (dense ? 8 : 4));
      var yt = P.ticks(lo, hi, Math.max(3, Math.round((g.gB - g.gT) / 50)));
      if(yt.length < 3) yt = P.ticks(lo, hi, 6);   // a range such as −4.6 to 4.6 would keep only 0: an axis with no scale
      out.push('<g class="pg-ggrid">' + xt.map(function(t){ return '<line x1="' + r1(gxf(t)) + '" y1="' + r1(g.gT) + '" x2="' + r1(gxf(t)) + '" y2="' + r1(g.gB) + '"/>'; }).join('') +
        yt.map(function(v){ return '<line' + (Math.abs(v) < 1e-12 ? ' class="pg-zero"' : '') + ' x1="' + r1(g.gL) + '" y1="' + r1(gyf(v)) + '" x2="' + r1(g.gR) + '" y2="' + r1(gyf(v)) + '"/>'; }).join('') + '</g>');
      out.push('<g class="pg-gtk">' + xt.map(function(t){ return '<text x="' + r1(gxf(t)) + '" y="' + r1(g.gB + 16) + '" text-anchor="middle">' + PG.angleText(t) + '</text>'; }).join('') +
        yt.map(function(v){ return '<text x="' + r1(g.gL - 6) + '" y="' + r1(gyf(v) + 4) + '" text-anchor="end">' + F(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1) + '</text>'; }).join('') +
        '<text class="pg-axl" x="' + r1(g.gR - 4) + '" y="' + r1(gyf(0) - 6) + '" text-anchor="end">θ</text><text class="pg-axl" x="' + r1(g.gL + 6) + '" y="' + r1(g.gT + 14) + '">r</text></g>');
      var gp2 = splitPaths(samples(c, 0, TAU, 720), function(t, v){ return [gxf(t), gyf(v)]; });
      out.push('<path class="pg-curve" d="' + gp2.pos + '"/><path class="pg-curve is-neg" d="' + gp2.neg + '"/>');
      if(o.interval){
        var a1 = o.interval[0], b1 = o.interval[1];
        out.push('<rect class="pg-ishade" x="' + r1(gxf(a1)) + '" y="' + r1(g.gT) + '" width="' + r1(gxf(b1) - gxf(a1)) + '" height="' + r1(g.gB - g.gT) + '"/>');
      }
      if(o.secant){
        var s = o.secant, ext = (o.interval ? o.interval[1] - o.interval[0] : 1) * 0.35, ta = clamp(s.t1 - ext, 0, TAU), tb = clamp((o.interval ? o.interval[1] : s.t1 + 1) + ext, 0, TAU);
        var ya = s.r1 + s.m * (ta - s.t1), yb = s.r1 + s.m * (tb - s.t1);
        out.push('<line class="pg-sec' + (s.cls ? ' ' + s.cls : '') + '" x1="' + r1(gxf(ta)) + '" y1="' + r1(gyf(clamp(ya, lo, hi))) + '" x2="' + r1(gxf(tb)) + '" y2="' + r1(gyf(clamp(yb, lo, hi))) + '"/>');
      }
      if(o.interval) o.interval.forEach(function(t){ out.push('<circle class="pg-ipt" cx="' + r1(gxf(t)) + '" cy="' + r1(gyf(c.f(t))) + '" r="5"/>'); });
      (o.extra && o.extra.graph || []).forEach(function(fn){ out.push(fn(g)); });
      if(o.point){
        var tt = o.theta, rr = c.f(tt), px = r1(gxf(tt));
        out.push('<line class="pg-cur" x1="' + px + '" y1="' + r1(g.gT) + '" x2="' + px + '" y2="' + r1(g.gB) + '"/>');
        out.push('<line class="pg-rad' + (rr < 0 ? ' is-neg' : '') + '" x1="' + px + '" y1="' + r1(gyf(0)) + '" x2="' + px + '" y2="' + r1(gyf(rr)) + '"/>');
        out.push('<circle class="pg-pt" cx="' + px + '" cy="' + r1(gyf(rr)) + '" r="6.5"/>');
      }
    }
    return { svg: out.join(''), g: g };
  }

  /* ============================================================ explore */
  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-polar-graphs-brief.md) */
  var uid2 = 0;
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  function gcd2(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  var U = PI / 24;                       // the angle moves in steps of π/24, so every angle prints exactly
  function thText(t){ var k = Math.round(t / U); if(Math.abs(k * U - t) > 1e-7) return mn(M.fixed(t, 3)); if(!k) return '0'; var g = gcd2(k, 24), n = k / g, d = 24 / g; return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d); }
  function eq3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); if(s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-9 ? '= ' : '≈ ') + mn(s); }
  function n3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); return mn(s === '-0' ? '0' : s); }
  var TAB2 = { sweep: { label: 'Pen sweep', short: 'Sweep' }, rate: { label: 'Average rate of r', short: 'Rate' } };
  var PURPOSE2 = { sweep: 'As θ turns, the pen sits r = f(θ) from the pole.', rate: 'The average rate of r: the slope of a secant line.' };
  var TAKE2 = 'Same signs for r and its rate of change: moving away from the pole. Opposite signs: toward it. r = 0: at the pole.';

  function explore(host, data){
    var K = window.LevlKit2, id = 'pg' + (++uid2);
    var ids = (data.curves || PG.ORDER).filter(function(k){ return PG.PRESETS[k]; });
    var S = { tab: 'sweep', mode: 'explore', id: ids[0], spec: JSON.parse(JSON.stringify(PG.PRESETS[ids[0]].spec)), th: PI / 4, dth: PI / 4, t1: 0, t2: PI / 2, took: false };
    var C = PG.curve(S.spec), G = null, LS = null, raf = 0, BOX = [], STATIC = [];
    function snapT(t){ return Math.round(t / U) * U; }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'pg2');
    var tabs = K.tabs({ label: 'What the tool shows', items: ['sweep', 'rate'].map(function(v){ return { value: v, label: TAB2[v].label, short: TAB2[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'pg2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var curveSel = el('select', 'pg2-sel'); curveSel.setAttribute('aria-label', 'Curve');
    function paintSel(){ curveSel.innerHTML = ids.map(function(k){ return '<option value="' + k + '">' + esc(PG.PRESETS[k].name + ': ' + plainTex(PG.curve(PG.PRESETS[k].spec).tex)) + '</option>'; }).join('') + (S.id === 'own' ? '<option value="own">Your curve: ' + esc(plainTex(C.tex)) + '</option>' : ''); curveSel.value = S.id; }
    function plainTex(t){ return X ? X.text(t) : t; }
    curveSel.addEventListener('change', function(){ setCurve(curveSel.value); hideCue(true); tourDid('opt'); });
    function setCurve(k, spec){
      if(player.playing()) player.stop();
      S.id = k; S.spec = spec || JSON.parse(JSON.stringify(PG.PRESETS[k].spec)); C = PG.curve(S.spec); S.took = false;
      paintSel(); layout(); flash();
    }

    var scene = el('div', 'pg2-scene');
    scene.innerHTML = '<svg class="pg2-svg" role="img" aria-label="" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs><filter id="' + id + '-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".18"/></filter><radialGradient id="' + id + '-brass"><stop offset="0" class="pg2s-b0"/><stop offset="1" class="pg2s-b1"/></radialGradient><clipPath id="' + id + '-gclip"><rect x="0" y="0" width="10" height="10"/></clipPath></defs><g class="pg2-static"></g><g class="pg2-dyn"></g><g class="pg2-labs"></g></svg>';
    stage.appendChild(scene);
    var svg = scene.querySelector('svg'), gS = svg.querySelector('.pg2-static'), gD = svg.querySelector('.pg2-dyn'), gL = svg.querySelector('.pg2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'pg2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'pg2-acts'); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- the sweep (Play) */
    var player = K.player({ min: 0, max: TAU, speed: TAU / 7, hold: 0.45,
      labels: { play: 'Sweep θ', again: 'Sweep again', pause: 'Pause', next: 'Next stop', rest: 'To 2π' },
      get: function(){ return S.th; }, set: function(v){ S.th = v; S.took = false; thK.value(snapT(v)); placeAll(); draw(); },
      stops: function(){ return C.breaks.filter(function(b){ return b > 1e-6 && b < TAU - 1e-6; }); },
      before: function(){ if(S.th >= TAU - 1e-6){ S.th = 0; } return true; },
      onStart: function(){ hideCue(true); tourDid('play'); },
      onEnd: function(){ S.th = TAU; S.took = true; thK.value(TAU); placeAll(); draw(); cause.take(TAKE2); say(TAKE2); } });
    player.el.classList.add('is-sm');

    /* ---------------------------------------------------- geometry: the drawing board (polar) and graph paper (r against θ) */
    function niceR(m){ return m <= 1 ? 1 : m <= 6 ? Math.ceil(m - 1e-9) : 2 * Math.ceil(m / 2 - 1e-9); }
    function geo(W, H){
      var g = { W: W, H: H, phone: W < 560 }, wide = W >= 700 && W / H >= 1.15;
      g.wide = wide;
      if(wide){ var side = Math.min(H - 20, W * 0.48); g.board = [10, (H - side) / 2, 10 + side, (H + side) / 2]; g.paper = [g.board[2] + 12, 10, W - 10, H - 10]; }
      else { var sd = Math.min(W - 20, H * (S.tab === 'rate' ? 0.42 : 0.56)); g.board = [(W - sd) / 2, 10, (W + sd) / 2, 10 + sd]; g.paper = [10, g.board[3] + 10, W - 10, H - 10]; }
      g.cx = (g.board[0] + g.board[2]) / 2; g.cy = (g.board[1] + g.board[3]) / 2;
      g.rim = (g.board[2] - g.board[0]) / 2 - 22;              // the ring the angle knob runs on
      g.R = niceR(C.maxR); g.s = (g.rim - 18) / g.R;             // pixels per unit of r
      g.px = function(r, t){ return [g.cx + r * Math.cos(t) * g.s, g.cy - r * Math.sin(t) * g.s]; };
      // graph paper: θ from 0 to 2π, r from −R to R
      g.L = g.paper[0] + (g.phone ? 40 : 48); g.Rr = g.paper[2] - 16; g.T = g.paper[1] + (g.phone ? 18 : 34); g.B = g.paper[3] - (S.tab === 'rate' ? 62 : 34);
      g.tx = function(t){ return g.L + t / TAU * (g.Rr - g.L); };
      g.it = function(p){ return (p - g.L) / (g.Rr - g.L) * TAU; };
      g.ry = function(r){ return g.T + (g.R - r) / (2 * g.R) * (g.B - g.T); };
      return g;
    }

    /* ---------------------------------------------------- the knobs */
    function bnd(){ return G ? [8, 8, G.W - 8, G.H - 8] : null; }
    // θ₁ and θ₂ stay far enough apart that their knobs never touch (at least 38 px on the axis)
    function gapT(){ if(!G) return U; var per = (G.Rr - G.L) / 48; return Math.max(1, Math.ceil(38 / per)) * U; }
    function fitInt(){ var g = gapT(); if(S.t2 - S.t1 < g - 1e-9){ S.t2 = Math.min(TAU, S.t1 + g); S.t1 = Math.min(S.t1, S.t2 - g); } }
    var thK = K.handle(layer, { key: 'apprecalc-polar-graphs-play', label: 'The angle θ: drag the knob round the board (or along the r against θ graph). The pen moves to r = f(θ) on that ray. Arrow keys turn it by π/24.',
      value: S.th, min: 0, max: TAU, step: U,
      at: function(){ return G ? [G.cx + G.rim * Math.cos(S.th), G.cy - G.rim * Math.sin(S.th)] : null; },
      dir: function(){ return -(S.th * 180 / PI) - 90; },
      pick: function(x, y){ if(!G) return null; var a = Math.atan2(G.cy - y, x - G.cx); if(a < 0) a += TAU; var best = a, bd = 1e9; [a - TAU, a, a + TAU].forEach(function(c){ var d = Math.abs(c - S.th); if(d < bd){ bd = d; best = c; } }); return Math.max(0, Math.min(TAU, snapT(best))); },
      keys: function(v, k, sh){ var s = sh ? 4 * U : U; if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(TAU, snapT(S.th + s)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(0, snapT(S.th - s)); if(k === 'Home') return 0; if(k === 'End') return TAU; return null; },
      tag: function(){ return 'θ = ' + thText(S.th); }, tagSide: function(){ return Math.sin(S.th) > 0.55 ? 'down' : 'up'; }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); if(player.playing()) player.stop(); }, onInput: function(v){ S.th = v; S.took = false; hideCue(true); tourDid('knob'); placeAll(); draw(); },
      onEnd: function(){ if(S.th >= TAU - 1e-9){ S.took = true; cause.take(TAKE2); say(TAKE2); } } });
    var scrub = K.scrub(scene, { key: 'apprecalc-polar-graphs-scrub', label: 'θ on the graph of r against θ', min: 0, max: TAU, step: U, value: S.th, rect: [0, 0, 1, 1], knob: false,
      onStart: function(){ hideCue(true); if(player.playing()) player.stop(); }, onInput: function(v){ if(S.tab !== 'sweep') return; S.th = snapT(+v); S.took = false; thK.value(S.th); placeAll(); draw(); } });
    var t1K = K.handle(layer, { key: 'apprecalc-polar-graphs-t1', quiet: true, label: 'Start of the interval θ₁: drag along the θ axis.', value: 0, min: 0, max: TAU, step: U,
      at: function(){ return G ? [G.tx(S.t1), G.B] : null; }, dir: function(){ return 0; },
      pick: function(x){ return Math.max(0, Math.min(S.t2 - gapT(), snapT(G.it(x)))); },
      keys: function(v, k, sh){ var s = sh ? 4 * U : U; if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(S.t2 - gapT(), snapT(S.t1 + s)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(0, snapT(S.t1 - s)); return null; },
      tag: function(){ return 'θ₁ = ' + thText(S.t1); }, tagSide: function(){ return 'up'; }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.t1 = v; hideCue(true); placeAll(); draw(); } });
    var t2K = K.handle(layer, { key: 'apprecalc-polar-graphs-t2', label: 'End of the interval θ₂: drag along the θ axis.', value: PI / 2, min: 0, max: TAU, step: U,
      at: function(){ return G ? [G.tx(S.t2), G.B] : null; }, dir: function(){ return 0; },
      pick: function(x){ return Math.max(S.t1 + gapT(), Math.min(TAU, snapT(G.it(x)))); },
      keys: function(v, k, sh){ var s = sh ? 4 * U : U; if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(TAU, snapT(S.t2 + s)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(S.t1 + gapT(), snapT(S.t2 - s)); return null; },
      tag: function(){ return 'θ₂ = ' + thText(S.t2); }, tagSide: function(){ return 'down'; }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.t2 = v; hideCue(true); tourDid('knob'); placeAll(); draw(); } });
    var KNOBS = { sweep: [thK], rate: [t2K, t1K] };
    function placeAll(){ if(!G) return; [thK, t1K, t2K].forEach(function(k){ k.hide(KNOBS[S.tab].indexOf(k) < 0); });
      thK.value(snapT(S.th)); t1K.value(S.t1); t2K.value(S.t2); KNOBS[S.tab].forEach(function(k){ k.place(); });
      scrub.place([G.L, G.T, G.Rr, G.B], 0, TAU); scrub.el.hidden = S.tab !== 'sweep'; }

    /* ---------------------------------------------------- labels */
    var MC = null, MW = {};
    function textW(s, fs){ fs = fs || 13; var key = fs + '|' + s; if(MW[key]) return MW[key]; if(!MC){ try{ MC = document.createElement('canvas').getContext('2d'); }catch(e){} } var w = String(s).length * fs * 0.64;
      if(MC){ MC.font = '800 ' + fs + 'px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); w = MC.measureText(String(s)).width; } return (MW[key] = w); }
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 5 <= c[0] || c[2] + 5 <= b[0] || b[3] + 5 <= c[1] || c[3] + 5 <= b[1]); }); }
    function inside(b){ return b[0] >= 8 && b[1] >= 8 && b[2] <= G.W - 8 && b[3] <= G.H - 8; }
    function lab(o, s, cls, cands, pill, fs){
      fs = fs || 13; var w = textW(s, fs) + (pill ? 18 : 6), h = pill ? 22 : 16;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(!inside(b) || hits(b)) continue;
        BOX.push(b);
        o.push('<g class="pg2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + h + '" rx="11"/>' : '') + '<text class="pg2-lt" x="' + r1(b[0] + w / 2) + '" y="' + r1(c[1] + fs * 0.35) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(s) + '</text></g>');
        return b;
      }
      return null;
    }
    function tb(x, y, s, fs, anchor){ var w = textW(s, fs) + 4, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, y - fs, x0 + w, y + 3]; }

    /* ---------------------------------------------------- the static layer: the board's grid, the graph paper's grid */
    function drawStatic(){
      if(!G) return;
      var g = G, o = [];
      STATIC = [];
      // the drawing board: a wooden square, a paper disk, the polar grid
      o.push('<rect class="pg2-wood" x="' + r1(g.board[0]) + '" y="' + r1(g.board[1]) + '" width="' + r1(g.board[2] - g.board[0]) + '" height="' + r1(g.board[3] - g.board[1]) + '" rx="12" filter="url(#' + id + '-sh)"/>');
      o.push('<circle class="pg2-disk" cx="' + r1(g.cx) + '" cy="' + r1(g.cy) + '" r="' + r1(g.rim + 10) + '"/>');
      for(var k = 1; k <= g.R; k++) o.push('<circle class="pg2-ring' + (k === g.R ? ' is-out' : '') + '" cx="' + r1(g.cx) + '" cy="' + r1(g.cy) + '" r="' + r1(k * g.s) + '"/>');
      for(var j = 0; j < 12; j++){ var a = j * PI / 6, p = g.px(g.R, a); o.push('<line class="pg2-ray' + (j % 3 ? '' : ' is-axis') + '" x1="' + r1(g.cx) + '" y1="' + r1(g.cy) + '" x2="' + r1(p[0]) + '" y2="' + r1(p[1]) + '"/>'); }
      var step = g.R <= 4 ? 1 : 2;
      for(var q = step; q <= g.R; q += step){ var lx = g.cx + q * g.s + 3, ly = g.cy + 14; STATIC.push(tb(lx, ly, String(q), 12, 'start')); o.push('<text class="pg2-tk" x="' + r1(lx) + '" y="' + r1(ly) + '">' + q + '</text>'); }
      // the graph paper
      o.push('<rect class="pg2-paper" x="' + r1(g.paper[0]) + '" y="' + r1(g.paper[1]) + '" width="' + r1(g.paper[2] - g.paper[0]) + '" height="' + r1(g.paper[3] - g.paper[1]) + '" rx="10" filter="url(#' + id + '-sh)"/>');
      o.push('<rect class="pg2-neg" x="' + r1(g.L) + '" y="' + r1(g.ry(0)) + '" width="' + r1(g.Rr - g.L) + '" height="' + r1(g.B - g.ry(0)) + '"/>');
      var tts = [0, PI / 2, PI, 3 * PI / 2, TAU], rts = []; for(var v = -g.R; v <= g.R; v += step) rts.push(v);
      o.push('<g class="pg2-grid">' + tts.map(function(t){ return '<line x1="' + r1(g.tx(t)) + '" y1="' + r1(g.T) + '" x2="' + r1(g.tx(t)) + '" y2="' + r1(g.B) + '"/>'; }).join('') + rts.map(function(v){ return '<line x1="' + r1(g.L) + '" y1="' + r1(g.ry(v)) + '" x2="' + r1(g.Rr) + '" y2="' + r1(g.ry(v)) + '"/>'; }).join('') + '</g>');
      o.push('<line class="pg2-axis" x1="' + r1(g.L) + '" y1="' + r1(g.ry(0)) + '" x2="' + r1(g.Rr) + '" y2="' + r1(g.ry(0)) + '"/><line class="pg2-axis" x1="' + r1(g.L) + '" y1="' + r1(g.T) + '" x2="' + r1(g.L) + '" y2="' + r1(g.B) + '"/>');
      tts.forEach(function(t){ var s = thText(t), x = g.tx(t), y = g.B + 18; STATIC.push(tb(x, y, s, 12.5, 'middle')); o.push('<text class="pg2-tk" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle">' + s + '</text>'); });
      rts.forEach(function(v){ var s = mn(v), y = g.ry(v) + 4; STATIC.push(tb(g.L - 6, y, s, 12.5, 'end')); o.push('<text class="pg2-tk" x="' + r1(g.L - 6) + '" y="' + r1(y) + '" text-anchor="end">' + s + '</text>'); });
      STATIC.push(tb(g.Rr - 2, g.ry(0) - 8, 'θ', 13, 'end')); o.push('<text class="pg2-axl" x="' + r1(g.Rr - 2) + '" y="' + r1(g.ry(0) - 8) + '" text-anchor="end">θ</text>');
      STATIC.push(tb(g.L + 8, g.T + 12, 'r', 13, 'start')); o.push('<text class="pg2-axl" x="' + r1(g.L + 8) + '" y="' + r1(g.T + 12) + '">r</text>');
      gS.innerHTML = o.join('');
      var cp = svg.querySelector('#' + id + '-gclip rect'); if(cp){ cp.setAttribute('x', r1(g.L)); cp.setAttribute('y', r1(g.T)); cp.setAttribute('width', r1(g.Rr - g.L)); cp.setAttribute('height', r1(g.B - g.T)); }
    }

    /* ---------------------------------------------------- pieces: r up or down, r positive or negative, r = 0 */
    var EPS = 1e-9;
    function stateAt(t){
      var r = C.f(t), s = C.slope(t), tol = 1e-9;
      var pc = PG.pieceAt(C, Math.min(TAU, t + 1e-7)), turn = C.breaks.some(function(b){ return Math.abs(b - t) < 1e-9; }) && Math.abs(r) > tol;
      return { r: r, zero: Math.abs(r) < 1e-9, up: s > tol || (Math.abs(s) <= tol && pc.ds > 0), down: s < -tol || (Math.abs(s) <= tol && pc.ds < 0), flat: Math.abs(s) <= tol, turn: turn && Math.abs(s) <= 1e-7, pc: pc };
    }
    function cls(rs, ds){ return (ds > 0 ? 'is-up' : ds < 0 ? 'is-down' : 'is-flat') + (rs < 0 ? ' is-neg' : ''); }
    // a curve split by pieces and drawn with map(t) -> [x, y]; only up to tMax
    function piecesPath(o, map, tMax, extra, wcls){
      var ps = PG.pieces(C), out = [];
      ps.forEach(function(pc){
        var a = pc.a, b = Math.min(pc.b, tMax); if(b <= a + 1e-9) return;
        var n = Math.max(4, Math.ceil((b - a) / TAU * 360)), pts = [];
        for(var i = 0; i <= n; i++){ var t = a + (b - a) * i / n, p = map(t); pts.push(r1(p[0]) + ' ' + r1(p[1])); }
        out.push('<path class="' + (wcls || 'pg2-ink') + ' ' + cls(pc.rs, pc.ds) + '" d="M' + pts.join('L') + '"' + (extra || '') + '/>');
      });
      o.push(out.join(''));
    }

    /* ---------------------------------------------------- TAB 1: the pen sweeping */
    function drawSweep(o, L){
      var g = G, th = S.th, st = stateAt(th), r = st.r, pen = g.px(r, th), polarMap = function(t){ return g.px(C.f(t), t); }, graphMap = function(t){ return [g.tx(t), g.ry(C.f(t))]; };
      // board: the faint whole curve (where the pen will go), the inked trail so far
      o.push('<path class="pg2-faint" d="' + pathOf(polarMap, 0, TAU) + '"/>');
      piecesPath(o, polarMap, th);
      // the arm: a ruler through the pivot along θ (both ways, since r can be negative), the r segment in its colour
      var far = g.px(g.R + 0.15, th), back = g.px(-(g.R + 0.15), th);
      o.push('<line class="pg2-arm" x1="' + r1(back[0]) + '" y1="' + r1(back[1]) + '" x2="' + r1(far[0]) + '" y2="' + r1(far[1]) + '"/>');
      o.push('<line class="pg2-armdir" x1="' + r1(g.cx) + '" y1="' + r1(g.cy) + '" x2="' + r1(far[0]) + '" y2="' + r1(far[1]) + '"/>');
      if(!st.zero) o.push('<line class="pg2-rseg ' + cls(r < 0 ? -1 : 1, st.up ? 1 : st.down ? -1 : 0) + '" x1="' + r1(g.cx) + '" y1="' + r1(g.cy) + '" x2="' + r1(pen[0]) + '" y2="' + r1(pen[1]) + '"/>');
      o.push('<circle class="pg2-pivot" cx="' + r1(g.cx) + '" cy="' + r1(g.cy) + '" r="6" fill="url(#' + id + '-brass)"/>');
      // the pen: a nib at the point
      o.push('<g class="pg2-pen" transform="translate(' + r1(pen[0]) + ' ' + r1(pen[1]) + ')"><path class="pg2-nib" d="M0 0 L7 -16 L13 -13 Z"/><circle class="pg2-tip" r="4"/></g>');
      BOX.push([pen[0] - 9, pen[1] - 20, pen[0] + 16, pen[1] + 8], [g.cx - 9, g.cy - 9, g.cx + 9, g.cy + 9]);
      // graph paper: the whole curve in its pieces' colours, the r segment at θ, zeros as rings on the axis
      piecesPath(o, graphMap, TAU, ' clip-path="url(#' + id + '-gclip)"', 'pg2-gcurve');
      var X = g.tx(th), Y = g.ry(r), Y0 = g.ry(0);
      o.push('<line class="pg2-cur" x1="' + r1(X) + '" y1="' + r1(g.T) + '" x2="' + r1(X) + '" y2="' + r1(g.B) + '"/>');
      if(!st.zero) o.push('<line class="pg2-rseg ' + cls(r < 0 ? -1 : 1, st.up ? 1 : st.down ? -1 : 0) + '" x1="' + r1(X) + '" y1="' + r1(Y0) + '" x2="' + r1(X) + '" y2="' + r1(Y) + '"/>');
      o.push('<circle class="pg2-gpt" cx="' + r1(X) + '" cy="' + r1(Y) + '" r="6"/>');
      BOX.push([X - 8, Y - 8, X + 8, Y + 8]);
      zeros().forEach(function(t){ var zx = g.tx(t); o.push('<circle class="pg2-zero" cx="' + r1(zx) + '" cy="' + r1(Y0) + '" r="5"/>'); BOX.push([zx - 6, Y0 - 6, zx + 6, Y0 + 6]); });
      // labels: r at the pen and on the graph (most important), then the names of the colours where there is room
      var rl = 'r ' + eq3(r);
      var dirx = Math.cos(th) * (r < 0 ? -1 : 1), diry = -Math.sin(th) * (r < 0 ? -1 : 1);
      L.push([rl, 'is-r ' + cls(r < 0 ? -1 : 1, st.up ? 1 : st.down ? -1 : 0), [[pen[0] + dirx * 34, pen[1] + diry * 34, 'middle'], [pen[0] + 30, pen[1] - 22, 'start'], [pen[0] - 30, pen[1] - 22, 'end'], [pen[0] + 30, pen[1] + 22, 'start'], [pen[0] - 30, pen[1] + 22, 'end']], true, 5]);
      L.push([rl, 'is-r ' + cls(r < 0 ? -1 : 1, st.up ? 1 : st.down ? -1 : 0), [[X + 12, Y + (r >= 0 ? -16 : 16), 'start'], [X - 12, Y + (r >= 0 ? -16 : 16), 'end'], [X + 12, Y + (r >= 0 ? 18 : -18), 'start'], [X - 12, Y + (r >= 0 ? 18 : -18), 'end']], true, 5]);
      if(zeros().length) L.push(['r = 0', 'is-zero', zeros().map(function(t){ return [g.tx(t), Y0 - 14, 'middle']; }).concat(zeros().map(function(t){ return [g.tx(t), Y0 + 16, 'middle']; })), false, 2]);
      L.push(['r < 0', 'is-negt', [[g.Rr - 28, g.B - 12, 'middle'], [g.L + 34, g.B - 12, 'middle']], false, 1]);
      legend(o, L);
    }
    function legend(o, L){
      // where the trail and the graph change colour: a key of 1 to 3 words on the paper's top edge
      var g = G, y = g.paper[1] + 16, items = [['r increasing', 'is-up'], ['r decreasing', 'is-down']], x = g.L + 26;
      if(g.phone) return;     // on a phone the cause line names the colour of the current part
      items.forEach(function(it){ var w = textW(it[0], 12) + 26; if(x + w > g.Rr - 30) return; o.push('<line class="pg2-key ' + it[1] + '" x1="' + r1(x) + '" y1="' + r1(y) + '" x2="' + r1(x + 16) + '" y2="' + r1(y) + '"/>'); L.push([it[0], 'is-keyt ' + it[1], [[x + 20, y, 'start']], false, 4, 12]); x += w + 12; });
    }
    function pathOf(map, a, b){ var pts = [], n = 360; for(var i = 0; i <= n; i++){ var t = a + (b - a) * i / n, p = map(t); pts.push(r1(p[0]) + ' ' + r1(p[1])); } return 'M' + pts.join('L'); }
    var ZC = null;
    function zeros(){ if(ZC && ZC.tex === C.tex) return ZC.z; var z = C.breaks.filter(function(b){ return Math.abs(C.f(b)) < 1e-9 && b < TAU - 1e-9; }); ZC = { tex: C.tex, z: z }; return z; }
    function causeSweep(){
      if(S.took) return;
      var st = stateAt(S.th), th = 'θ = ' + thText(S.th);
      if(st.zero){ cause.set([{ t: th, role: 'm' }, { t: 'r = 0', role: 'zero' }, { t: 'the pen is at the pole', role: 'zero' }]); return; }
      var side = st.r < 0 ? 'r < 0: opposite side' : null, away = (st.r > 0 && st.up) || (st.r < 0 && st.down);
      var parts = [{ t: th, role: 'm' }, { t: 'r ' + eq3(st.r) + (st.r < 0 ? ': opposite side' : ''), role: st.r < 0 ? 'neg' : 'm' }];
      if(st.turn) parts.push({ t: 'r turns here', role: 'm' }, { t: 'farthest from the pole on this part', role: 'm' });
      else parts.push({ t: st.up ? 'r increasing' : 'r decreasing', role: st.up ? 'up' : 'down' }, { t: away ? 'moving away from the pole' : 'moving toward the pole', role: away ? 'away' : 'toward' });
      cause.set(parts);
    }

    /* ---------------------------------------------------- TAB 2: average rate of r */
    function drawRate(o, L){
      var g = G, a = S.t1, b = S.t2, ra = C.f(a), rb = C.f(b), m = (rb - ra) / (b - a), polarMap = function(t){ return g.px(C.f(t), t); }, graphMap = function(t){ return [g.tx(t), g.ry(C.f(t))]; };
      // board: the whole curve faint, the part for θ in [θ₁, θ₂] inked, the two rays and points
      o.push('<path class="pg2-faint is-mid" d="' + pathOf(polarMap, 0, TAU) + '"/>');
      o.push('<path class="pg2-arc" d="' + pathOf(polarMap, a, b) + '"/>');
      [[a, ra], [b, rb]].forEach(function(q, i){ var far = g.px(g.R + 0.15, q[0]), p = g.px(q[1], q[0]); o.push('<line class="pg2-iray' + (i ? ' is-2' : '') + '" x1="' + r1(g.cx) + '" y1="' + r1(g.cy) + '" x2="' + r1(far[0]) + '" y2="' + r1(far[1]) + '"/><circle class="pg2-ipt' + (i ? ' is-2' : '') + '" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="6"/>'); BOX.push([p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]); });
      o.push('<circle class="pg2-pivot" cx="' + r1(g.cx) + '" cy="' + r1(g.cy) + '" r="6" fill="url(#' + id + '-brass)"/>');
      // graph paper: the curve, the interval band, the secant and its two points
      o.push('<rect class="pg2-band" x="' + r1(g.tx(a)) + '" y="' + r1(g.T) + '" width="' + r1(g.tx(b) - g.tx(a)) + '" height="' + r1(g.B - g.T) + '"/>');
      piecesPath(o, graphMap, TAU, ' clip-path="url(#' + id + '-gclip)"', 'pg2-gcurve');
      var A = [g.tx(a), g.ry(ra)], B = [g.tx(b), g.ry(rb)];
      o.push('<line class="pg2-sec" x1="' + r1(A[0]) + '" y1="' + r1(A[1]) + '" x2="' + r1(B[0]) + '" y2="' + r1(B[1]) + '"/>');
      o.push('<line class="pg2-rise" x1="' + r1(A[0]) + '" y1="' + r1(A[1]) + '" x2="' + r1(B[0]) + '" y2="' + r1(A[1]) + '"/><line class="pg2-rise" x1="' + r1(B[0]) + '" y1="' + r1(A[1]) + '" x2="' + r1(B[0]) + '" y2="' + r1(B[1]) + '"/>');
      o.push('<circle class="pg2-ipt" cx="' + r1(A[0]) + '" cy="' + r1(A[1]) + '" r="6"/><circle class="pg2-ipt is-2" cx="' + r1(B[0]) + '" cy="' + r1(B[1]) + '" r="6"/>');
      BOX.push([A[0] - 8, A[1] - 8, A[0] + 8, A[1] + 8], [B[0] - 8, B[1] - 8, B[0] + 8, B[1] + 8]);
      var mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], up = B[1] < A[1];
      L.push(['slope ' + eq3(m), 'is-sec', [[mid[0], mid[1] - 18, 'middle'], [mid[0], mid[1] + 20, 'middle'], [mid[0] + 12, mid[1], 'start'], [mid[0] - 12, mid[1], 'end'], [mid[0], g.T + 16, 'middle'], [(g.L + g.Rr) / 2, g.T + 16, 'middle'], [g.Rr - 10, g.T + 16, 'end'], [g.L + 40, g.T + 16, 'start'], [(g.L + g.Rr) / 2, g.B - 40, 'middle']], true, 5]);
      L.push(['r(θ₁) ' + eq3(ra), 'is-p1', [[A[0] - 10, A[1] - 16, 'end'], [A[0] + 10, A[1] - 16, 'start'], [A[0] - 10, A[1] + 18, 'end'], [A[0] + 10, A[1] + 18, 'start']], false, 4]);
      L.push(['r(θ₂) ' + eq3(rb), 'is-p2', [[B[0] + 10, B[1] - 16, 'start'], [B[0] - 10, B[1] - 16, 'end'], [B[0] + 10, B[1] + 18, 'start'], [B[0] - 10, B[1] + 18, 'end']], false, 4]);
      L.push(['θ₁', 'is-p1', (function(){ var p = g.px(g.R + 0.45, a); return [[p[0], p[1], 'middle']]; })(), false, 3]);
      L.push(['θ₂', 'is-p2', (function(){ var p = g.px(g.R + 0.45, b); return [[p[0], p[1], 'middle']]; })(), false, 3]);
    }
    function causeRate(){
      var a = S.t1, b = S.t2, ra = C.f(a), rb = C.f(b), m = (rb - ra) / (b - a);
      cause.set([{ t: 'r goes from ' + n3(ra) + ' to ' + n3(rb), role: 'm', say: 'r(' + thText(a) + ') ' + eq3(ra) + ' and r(' + thText(b) + ') ' + eq3(rb) },
        { t: 'over ' + thText(b - a) + ' radians', role: 'm' },
        { t: 'average rate ' + eq3(m) + ' per radian', role: m > 0 ? 'up' : m < 0 ? 'down' : 'm' }]);
    }

    /* ---------------------------------------------------- draw */
    function draw(){
      if(!G) return;
      var o = [], L = [], lo = [];
      BOX = STATIC.slice();
      var cover = [];
      KNOBS[S.tab].forEach(function(k){ var p = k === thK ? [G.cx + G.rim * Math.cos(S.th), G.cy - G.rim * Math.sin(S.th)] : k === t1K ? [G.tx(S.t1), G.B] : [G.tx(S.t2), G.B]; var r = k === t1K ? 16 : 22; cover.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]);
        var tag = k.el.querySelector('.tk2-tag'), tw = (tag && tag.textContent ? textW(tag.textContent, 13) : 60) + 20, down = k !== thK, tx0 = Math.max(8, Math.min(G.W - 8 - tw, p[0] - tw / 2));
        var dn = k === thK ? Math.sin(S.th) > 0.55 : k === t2K; cover.push(dn ? [tx0, p[1] + r - 6, tx0 + tw, p[1] + r + 30] : [tx0, p[1] - r - 34, tx0 + tw, p[1] - r + 6]); });
      gS.querySelectorAll('text').forEach(function(t, i){ var b = STATIC[i]; if(!b) return; var hid = cover.some(function(c){ return !(b[2] + 4 <= c[0] || c[2] + 4 <= b[0] || b[3] + 4 <= c[1] || c[3] + 4 <= b[1]); }); t.style.visibility = hid ? 'hidden' : ''; if(hid){ var ix = BOX.indexOf(b); if(ix > -1) BOX.splice(ix, 1); } });
      BOX = BOX.concat(cover);
      if(cue.active()){ var cr = layer.el.querySelector('.tk2-cue'); if(cr){ var R0 = cr.getBoundingClientRect(), SR = scene.getBoundingClientRect(), kq = (SR.width / G.W) || 1; BOX.push([(R0.left - SR.left) / kq - 3, (R0.top - SR.top) / kq - 3, (R0.right - SR.left) / kq + 3, (R0.bottom - SR.top) / kq + 3]); } }
      if(S.tab === 'sweep') drawSweep(o, L); else drawRate(o, L);
      gD.innerHTML = o.join('');
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ lab(lo, l[0], l[1], l[2], !!l[3], l[5]); });
      gL.innerHTML = lo.join('');
      if(S.tab === 'sweep') causeSweep(); else causeRate();
      svg.setAttribute('aria-label', 'Polar curve ' + plainTex(C.tex) + ' on a drawing board, and the graph of r against theta. ' + srState());
    }
    function srState(){ var c = cause.el.textContent; return c.replace(/→/g, ', ').replace(/\s+/g, ' '); }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === S.tab) return;
      if(player.playing()) player.stop();
      hideCue(true);
      S.tab = v; S.took = false; chrome(); layout(); flash(); tourDid('tabs');
      say(TAB2[v].label + '. ' + srState());
    }
    function chrome(){
      head.purpose(PURPOSE2[S.tab]); stage.setAttribute('data-tab', S.tab);
      if(typeof cueO !== 'undefined') cueO.text = CUE[S.tab];
      opt.innerHTML = ''; opt.appendChild(curveSel); acts.innerHTML = '';
      if(S.tab === 'sweep') acts.appendChild(player.el);
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var CUE = { sweep: 'Drag θ round the board', rate: 'Drag θ₂ along the axis' };
    var cueO = { key: 'apprecalc-polar-graphs', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; if(S.tab === 'sweep'){ var p = [G.cx + G.rim * Math.cos(S.th), G.cy - G.rim * Math.sin(S.th)]; return [Math.max(120, Math.min(G.W - 120, p[0])), p[1] + 70]; } return [G.tx(S.t2), G.B - 60]; },
      side: 'below' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-polar-graphs', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag the knob round the board: the arm turns to θ and the pen slides to r = f(θ) on it, inking the curve. The same r stands on the graph of r against θ.', target: function(){ return (KNOBS[S.tab][0].el.querySelector('.tk2-dot')) || scene; } },
      { id: 'play', text: 'Sweep θ from 0 to 2π: the pen stops wherever r turns or reaches 0.', target: function(){ return S.tab === 'sweep' ? player.el : tabs.el; } },
      { id: 'tabs', text: 'The second tab draws a secant on the graph of r against θ: its slope is the average rate of change of r.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" (with your own curve) */
    var ref = el('div', 'pg2-ref');
    function refHtml(){
      var sp = S.spec;
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? html(data.howItWorks) : '') +
        '<h3>What you see</h3><ul><li><b>Pen sweep.</b> The arm turns to the angle θ; the pen slides along it to r = f(θ). When r &lt; 0 the pen is on the other side of the pole, along the opposite ray. The ink is blue where r is increasing and orange where r is decreasing, lighter where r &lt; 0, the same colours on the graph of r against θ. A ring on the θ axis marks r = 0: there the pen passes through the pole.</li>' +
        '<li><b>Moving away or toward.</b> The distance from the pole is |r|. It grows where r &gt; 0 and r is increasing, or r &lt; 0 and r is decreasing; it shrinks in the other two cases.</li>' +
        '<li><b>Average rate of r.</b> On [θ₁, θ₂], (r(θ₂) − r(θ₁)) / (θ₂ − θ₁), the slope of the secant line on the graph of r against θ; on the board, the part of the curve drawn as θ runs over the interval.</li></ul>' +
        '<h3>Your own curve</h3><form class="pg2-own"><label>Family <select name="fam"><option value="rose">rose: r = a·cos(nθ)</option><option value="limacon">limaçon: r = a + b·cos θ</option><option value="circle">circle: r = a·cos θ</option></select></label>' +
        '<label>a <input name="a" type="number" step="1" min="-6" max="6" value="' + (sp.a || 2) + '"></label><label>b <input name="b" type="number" step="1" min="-6" max="6" value="' + (sp.b || 2) + '"></label><label>n <input name="n" type="number" step="1" min="1" max="8" value="' + (sp.n || 3) + '"></label>' +
        '<label>with <select name="trig"><option value="cos">cos</option><option value="sin"' + (sp.trig === 'sin' ? ' selected' : '') + '>sin</option></select></label><button type="submit" class="tk2-how">Draw it</button></form>' +
        '<h3>Keys</h3><ul><li>The angle knob and the θ knobs: arrow keys turn by π/24 (Shift: π/6), Home and End go to 0 and 2π.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b || b.type === 'submit') return; if(LS) LS.close(); setTimeout(startTour, 60); });
    ref.addEventListener('submit', function(e){
      e.preventDefault(); var f = e.target, fam = f.fam.value, a = Math.max(-6, Math.min(6, Math.round(+f.a.value || 2))), b = Math.max(-6, Math.min(6, Math.round(+f.b.value || 1))), n = Math.max(1, Math.min(8, Math.round(+f.n.value || 2)));
      if(!a) a = 1;
      var spec = fam === 'rose' ? { fam: 'rose', a: a, n: n, trig: f.trig.value } : fam === 'limacon' ? { fam: 'limacon', a: a, b: b || 1, trig: f.trig.value } : { fam: 'circle', a: a, trig: f.trig.value };
      if(LS) LS.close(); setCurve('own', spec);
    });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      G = geo(W, H); lastWH = W + 'x' + H;
      fitInt(); drawStatic(); placeAll(); draw(); refHtml(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(scene); }
    else window.addEventListener('resize', layout);
    function boot(){
      paintSel(); chrome(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; MW = {}; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(player.playing()) player.stop(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); }, pause: function(){ if(player.playing()) player.stop(); },
      // for the sweep only: window.ApPrecalcPolarGraphs is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, C: function(){ return C; }, PG: PG, cause: cause, stateAt: stateAt, zeros: zeros,
        set: function(o){
          if(player.playing()) player.stop();
          if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
          if(o.id && o.id !== S.id) setCurve(o.id, o.spec);
          ['th', 't1', 't2'].forEach(function(k){ if(o[k] != null) S[k] = o[k]; });
          S.took = false; layout();
          if(S.tab === 'sweep' && S.th >= TAU - 1e-9){ S.took = true; cause.take(TAKE2); }
        } }
    };
  }

  /* ============================================================ test yourself */
  var METHOD = {
    x: 'x = r cos θ: multiply r, sign included, by the cosine of the angle (radians).',
    y: 'y = r sin θ: multiply r, sign included, by the sine of the angle (radians).',
    quad: 'Read the signs of x and y you found. A negative r puts the point on the ray opposite the angle.',
    r: 'Put the angle into the equation, then use exact values: cos(π/3) = 1/2, sin(π/4) = √2/2 and so on.',
    t: 'First find the quadrant from the signs of x and y, then the angle there whose tangent is y/x.',
    shape: 'Rose: r = a cos(nθ) or a sin(nθ). Limaçon: r = a + b cos θ; compare |a| with |b|. Circle: r = a cos θ.',
    max: 'Find the largest value of |r|: where the trig part is 1 or −1.',
    avg: 'Average rate of change = (r(θ₂) − r(θ₁)) / (θ₂ − θ₁), with θ in radians.',
    reason: 'On the graph of r against θ: above or below the θ-axis gives the sign of r; rising or falling gives its direction.',
    dist: 'The distance is |r|. Same signs (r > 0 and increasing, or r < 0 and decreasing): increasing. Opposite: decreasing.'
  };
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'polar-graphs', noun: 'drill',
      types: PG.KINDS.map(function(k){ return { value: k, label: PG.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: PG.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        fig = drillFig(el, p);
        var s = studioNow();
        if(s) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); }, 0);
      },
      method: function(s){ return METHOD[s.key]; },
      onStep: function(s){ if(fig) fig.step(s.key); },
      onTry: function(s, t){ return fig ? fig.tryOn(s, t) : false; } });
  }
  /* The drill's figure: a polar grid (convert, graph) or the graph of r
     against θ (rates), filled in as each step is answered. */
  function drillFig(el, p){
    var f = p.fig, box = document.createElement('div'); box.className = 'pg-figwrap';
    box.innerHTML = '<svg class="pg-fig" role="img"></svg>'; el.appendChild(box);
    var svgEl = box.querySelector('svg'), done = {}, wrong = null, c = f.spec ? PG.curve(f.spec) : null, trace = null, traced = TAU;
    function dims(){
      var W = window.innerWidth || 1280, Hh = window.innerHeight || 800, bw = box.clientWidth, bh = box.clientHeight;
      if(bw > 100 && bh > 100) return [Math.round(bw), Math.round(bh)];
      if(W <= 640) return [340, Math.round(Math.max(260, Math.min(420, Hh * 0.58 - 80)))];
      return [600, 400];
    }
    function draw(){
      var d = dims(), o = { w: d[0], h: d[1], extra: { polar: [], graph: [] } }, label;
      if(f.kind === 'convert'){
        var R = Math.max(2, Math.ceil(Math.abs(f.r))), shown = f.shown || done.quad || done.y;
        o.polar = true; o.rmax = R; o.c = null;
        o.extra.polar.push(function(g){
          var out = [], cx = g.cx, cy = g.cy, k = g.k, toRect = !f.shown;
          var ray = function(t, cls){ var e = g.xy(t, R); return '<line class="' + cls + '" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(e[0]) + '" y2="' + r1(e[1]) + '"/>'; };
          if(toRect || done.t) out.push(ray(f.t, 'pg-ray is-strong'));
          if(toRect || done.r) out.push('<circle class="pg-ring" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(Math.abs(f.r) * k) + '"/>');
          if(wrong && wrong.t != null){ out.push(ray(wrong.t, 'pg-yours')); var e = g.xy(wrong.t, R + 0.0); out.push('<text class="pg-yours-t" x="' + r1(e[0]) + '" y="' + r1(e[1] - 6) + '" text-anchor="middle">yours</text>'); }
          if(shown){
            var px = cx + f.x * k, py = cy - f.y * k;
            out.push('<line class="pg-proj" x1="' + r1(px) + '" y1="' + r1(py) + '" x2="' + r1(px) + '" y2="' + r1(cy) + '"/><line class="pg-proj" x1="' + r1(px) + '" y1="' + r1(py) + '" x2="' + r1(cx) + '" y2="' + r1(py) + '"/>');
            out.push('<line class="pg-rad' + (f.r < 0 ? ' is-neg' : '') + '" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(px) + '" y2="' + r1(py) + '"/><circle class="pg-pt" cx="' + r1(px) + '" cy="' + r1(py) + '" r="6.5"/>');
            out.push('<text class="pg-plab" x="' + r1(px + (f.x >= 0 ? 10 : -10)) + '" y="' + r1(py + (f.y >= 0 ? -10 : 18)) + '" text-anchor="' + (f.x >= 0 ? 'start' : 'end') + '">(' + num(f.x) + ', ' + num(f.y) + ')</text>');
          }
          return out.join('');
        });
        label = f.shown ? 'Polar grid with the point at x = ' + num(f.x) + ', y = ' + num(f.y) : 'Polar grid with the ray at θ = ' + PG.angleText(f.t) + ' and the circle of radius ' + Math.abs(f.r);
      } else if(f.kind === 'graph'){
        o.polar = true; o.c = c; o.rmax = niceR(c.maxR);
        if(done.shape){ o.traced = traced; o.ghost = false; o.bands = false; }
        else { o.traced = 0; }
        if(done.r){ o.point = true; o.theta = f.t; }
        if(done.max) o.extra.polar.push(function(g){ return '<circle class="pg-ring is-max" cx="' + r1(g.cx) + '" cy="' + r1(g.cy) + '" r="' + r1(c.maxR * g.k) + '"/>'; });
        if(!done.r) o.extra.polar.push(function(g){ var e = g.xy(f.t, o.rmax); return '<line class="pg-ray is-strong" x1="' + r1(g.cx) + '" y1="' + r1(g.cy) + '" x2="' + r1(e[0]) + '" y2="' + r1(e[1]) + '"/>'; });
        label = 'Polar grid for ' + X.text(c.tex) + (done.shape ? ', with the curve drawn' : '');
      } else {
        var after = done.dist;
        o.c = c; o.graph = true; o.polar = !!after; o.bands = !!after; o.interval = [f.t1, f.t2];
        if(done.avg) o.secant = { t1: f.t1, r1: f.r1, m: f.avg };
        if(wrong && wrong.m != null && isFinite(wrong.m)) o.extra.graph.push(function(g){
          var ta = f.t1, tb = f.t2 + (f.t2 - f.t1) * 0.3, ya = f.r1, yb = f.r1 + wrong.m * (tb - f.t1);
          return '<line class="pg-yours" x1="' + r1(g.gxf(ta)) + '" y1="' + r1(g.gyf(clamp(ya, g.lo, g.hi))) + '" x2="' + r1(g.gxf(tb)) + '" y2="' + r1(g.gyf(clamp(yb, g.lo, g.hi))) + '"/>';
        });
        label = 'Graph of r against θ for ' + X.text(c.tex) + ', with the interval from ' + PG.angleText(f.t1) + ' to ' + PG.angleText(f.t2) + ' marked';
      }
      var sc = scene(o);
      svgEl.setAttribute('viewBox', '0 0 ' + o.w + ' ' + o.h);
      svgEl.setAttribute('aria-label', label);
      svgEl.innerHTML = sc.svg;
    }
    function step(key){
      done[key] = true; wrong = null;
      if(f.kind === 'graph' && key === 'shape'){
        traced = 0;
        if(trace) trace.stop();
        trace = P.loop(function(dt, t){ traced = Math.min(TAU, TAU * t / 2.4); draw(); if(traced >= TAU) return false; }, { duration: 2.4, still: function(){ traced = TAU; }, onEnd: function(){ traced = TAU; draw(); } });
        trace.start();
      }
      draw();
    }
    function tryOn(s, t){
      if(t.ok) return false;
      if(f.kind === 'convert' && s.key === 't' && isFinite(t.value)){ wrong = { t: t.value }; draw(); return 'Your angle is the dashed ray; the point is on the solid one.'; }
      if(f.kind === 'rates' && s.key === 'avg' && isFinite(t.value)){ wrong = { m: t.value }; draw(); return 'The dashed line has your slope from the left end point; the secant line must pass through both marked points.'; }
      return false;
    }
    draw();
    var last = '';
    if(window.ResizeObserver) new ResizeObserver(function(){ var k = box.clientWidth + 'x' + box.clientHeight; if(k !== last){ last = k; draw(); } }).observe(box);
    return { step: step, tryOn: tryOn };
  }
  function boot(){
    T.mount('polar-graphs', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'polar-graphs',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcPolarGraphs = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
