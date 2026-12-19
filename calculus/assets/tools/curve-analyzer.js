/* Curve analyzer, tools v2 (docs/tools-v2-calc-curve-analyzer-brief.md; the standard: docs/tools-v2-standard.md). On
   the shared kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2. OWNED BY THIS TOOL
   ONLY. Model: ApCalcMath.curveAnalyzer (calculus/assets/tools/math/curve-analyzer.js); ticks from ApCalcPlot.

   EXPLORE (free play, nothing graded, no side panel): two tabs.
     1 Read f from f′: the curve is a road over hills; drag the hiker along it (or Walk across, which stops at each
       feature). Two strips under it on the same x: f′ (uphill / downhill) and f″ (bowl / cap), filled in only where the
       hiker has walked; flags at relative maxima and minima, a stone at a flat spot with no turn, a diamond at each
       point of inflection. The cause line justifies what is under the hiker.
     2 Best size: an open box folded from a sheet, a fence along a river, a soda can; drag the one quantity on the scene
       and watch the objective's graph and its tangent; the cause line names the sign of the derivative.

   TEST YOURSELF (unchanged): increasing and decreasing, relative extrema with the first derivative test, absolute
   extrema by the candidates test, concavity and inflection, reading f from the graph of f′, and optimization with its
   justification; records curve-analyzer:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Formulas & numbers');
  })();
  if(!T || !M || !M.curveAnalyzer || !P) return;
  var CA = M.curveAnalyzer, F = T.F, esc = T.esc;
  function html(s){ return X ? X.html(s) : s; }
  function tex(s, d){ return X ? X.render(s, { display: !!d }) : esc(s); }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function xlabel(x, c){ var s = CA.xs(x); return /\\/.test(s) ? X.text(s) : F(x, 2); }
  function narrow(){ try{ return matchMedia('(max-width: 599.98px)').matches; }catch(e){ return false; } }
  function studioNow(){ var app = document.getElementById('app'); return window.LevlStudio && app && app.getAttribute('data-studio') ? window.LevlStudio.get() : null; }

  /* ============================================================ explore (tools v2) */
  /* docs/tools-v2-calc-curve-analyzer-brief.md. Two tabs, one idea each.
     1 Read f from f′: f is a road over hills; a hiker walks it (K.handle on the road). Under it, on the same x, two thin
       strips: f′ (blue, "uphill" / "downhill") and f″ (green, "bowl" / "cap"), with their faint curves; the signs fill in
       only where the hiker has been. A flag marks each relative maximum ("max") and minimum ("min"), a stone a flat spot
       with no turn ("flat"), a diamond each point of inflection ("inflection"), as the hiker reaches them.
     2 Best size: the real scene (a sheet cut and folded into an open box, a fence along a river, a soda can) with the one
       quantity dragged on it; the objective's graph beside it with the point at this size. */
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, o[k]); }
  function show(e, on){ e.style.display = on ? '' : 'none'; }
  function rnd(v, d){ var p = Math.pow(10, d == null ? 2 : d), a = Math.round(Math.abs(+v) * p + 1e-7) / p; return +v < 0 ? -a : a; }
  function num(v, d){ var s = String(rnd(v, d)); if(+s === 0) s = '0'; return s.replace('-', '−'); }
  function big(v){ var a = Math.round(v), s = String(Math.abs(a)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (a < 0 ? '−' : '') + s; }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }

  function explore(host, data){
    var K = window.LevlKit2, nid = 'ca2-' + (++uid), KEY = 'apcalc-curve-analyzer';
    var curves = (data.curves || CA.ORDER).filter(function(id){ return CA.CURVES[id]; }).map(function(id){ return CA.CURVES[id]; });
    // the can's radius starts at 2.2 cm here (h ≤ 23 cm), so one fixed scale shows every can large enough to see its shape
    var scenes = (data.optimize || CA.SORDER.map(function(id){ return { id: id }; })).map(function(o){ return CA.SCENES[o.id || o]; }).filter(Boolean)
      .map(function(s){ return s.id === 'can' ? Object.assign({}, s, { dom: [2.2, 8], start: 2.5 }) : s; });
    var st = { tab: 'read', ci: 0, si: 0, x: 0, xd: 0, vis: null, q: 0, qd: 0, fold: 1, mode: 'explore', took: false };
    var c = null, A = null, feats = [], G = null, LS = null, lastWH = '', tw = [], raf = 0;

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'ca2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: 'read',
      items: [{ value: 'read', label: 'Read f from f′', short: 'Read f from f′' }, { value: 'best', label: 'Best size', short: 'Best size' }],
      onChange: function(v){ userActs(); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'ca2-pick'), pick = el('select', 'ca2-sel'), pickK = el('span', 'ca2-pick-k');
    pickWrap.appendChild(pickK); pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el('div', 'ca2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="ca2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<linearGradient id="' + nid + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ca2s-sky0"/><stop offset="1" class="ca2s-sky1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ca2s-gr0"/><stop offset="1" class="ca2s-gr1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-can" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ca2s-c0"/><stop offset=".35" class="ca2s-c1"/><stop offset=".7" class="ca2s-c2"/><stop offset="1" class="ca2s-c0"/></linearGradient>' +
      '<linearGradient id="' + nid + '-wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ca2s-w0"/><stop offset="1" class="ca2s-w1"/></linearGradient>' +
      '<clipPath id="' + nid + '-c1"><rect class="ca2-clip1"/></clipPath><clipPath id="' + nid + '-c2"><rect class="ca2-clip2"/></clipPath><clipPath id="' + nid + '-vis1"><rect class="ca2-vis1"/></clipPath><clipPath id="' + nid + '-vis2"><rect class="ca2-vis2"/></clipPath>' +
      '</defs><g class="ca2-back"></g><g class="ca2-dyn"></g><g class="ca2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), defs = svg.querySelector('defs'), gBack = svg.querySelector('.ca2-back'), gD = svg.querySelector('.ca2-dyn'), gT = svg.querySelector('.ca2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'ca2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: 1 / 6, hold: 0.9, labels: { play: 'Walk across', pause: 'Pause', again: 'Walk again', rest: 'Walk across', next: 'Next stop' },
      get: function(){ return playGet(); }, set: function(v){ playSet(v); }, stops: function(){ return playStops(); }, before: function(){ return playStart(); }, onEnd: function(){ playEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function q(cls){ return svg.querySelector('.' + cls); }
    var clip1 = q('ca2-clip1'), clip2 = q('ca2-clip2'), vis1 = q('ca2-vis1'), vis2 = q('ca2-vis2');

    function fillPick(){
      pick.innerHTML = '';
      var list = st.tab === 'read' ? curves.map(function(cv){ return 'f(x) = ' + (X ? X.text(cv.tex.f) : cv.name); }) : scenes.map(function(s){ return s.name; });
      list.forEach(function(t, i){ var op = document.createElement('option'); op.value = String(i); op.textContent = t.replace(/\s+/g, ' '); pick.appendChild(op); });
      pick.value = String(st.tab === 'read' ? st.ci : st.si);
      pickK.textContent = st.tab === 'read' ? 'Curve' : 'Scene';
      pick.setAttribute('aria-label', st.tab === 'read' ? 'Curve' : 'Scene');
      head.purpose(st.tab === 'read' ? 'Where f′ is positive f rises; where f′ changes sign f turns.' : 'The best size is where the derivative is 0.');
    }

    /* ---------------------------------------------------- tab 1: the model */
    var piX = false;
    function loadCurve(i){
      st.ci = i; c = curves[i]; A = CA.analyze(c); piX = !!c.piX;
      feats = A.crit.map(function(k){ return { x: k.x, type: 'crit', kind: k.kind, undef: k.undef, left: k.left, right: k.right }; })
        .concat(A.infl.map(function(x){ return { x: x, type: 'infl', from: c.fpp(x - 1e-4) > 0 ? 1 : -1 }; })).sort(function(a, b){ return a.x - b.x; });
      st.x = st.xd = c.dom[0] + (c.dom[1] - c.dom[0]) * 0.12; st.vis = null; walkMid = false;
    }
    function xs(x){ var s = CA.xs(x); return /\\/.test(s) && X ? X.text(s) : num(x, 2); }
    function xNear(x){ var best = null; feats.forEach(function(f){ if(G && Math.abs(G.sx(f.x) - G.sx(x)) < 1.5 && (!best || Math.abs(f.x - x) < Math.abs(best.x - x))) best = f; }); return best; }
    function visit(x){ if(!st.vis) st.vis = [x, x]; st.vis[0] = Math.min(st.vis[0], x); st.vis[1] = Math.max(st.vis[1], x); }
    function seen(x){ return st.vis && x >= st.vis[0] - 1e-9 && x <= st.vis[1] + 1e-9; }

    /* ---------------------------------------------------- tab 1: geometry and the static picture */
    function geoRead(W, H){
      var phone = W <= 640, L = phone ? 26 : 34, R = W - (phone ? 26 : 34), tick = 24, gap = phone ? 8 : 12;
      var stripH = Math.max(48, Math.min(76, H * 0.13)), T = 8, B = H - tick - 6;
      var s2b = B, s2t = s2b - stripH, s1b = s2t - gap, s1t = s1b - stripH, roadB = s1t - gap - 4, roadT = T;
      var a = c.dom[0], b = c.dom[1], ys = [];
      for(var i = 0; i <= 400; i++){ var v = c.f(a + (b - a) * i / 400); if(isFinite(v)) ys.push(v); }
      var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = (hi - lo) * 0.18;
      var yT = roadT + 46, yB = roadB - 34;
      var g = { W: W, H: H, L: L, R: R, a: a, b: b, phone: phone, roadT: roadT, roadB: roadB, s1t: s1t, s1b: s1b, s2t: s2t, s2b: s2b, tickY: B + 18,
        sx: function(x){ return L + (x - a) / (b - a) * (R - L); }, ix: function(px){ return a + (px - L) / (R - L) * (b - a); },
        sy: function(y){ return yB - (y - (lo - pad * 0.3)) / ((hi + pad) - (lo - pad * 0.3)) * (yB - yT); } };
      // the strips' scales: f′ and f″ to the 92nd percentile of their size (spikes run off the strip, clipped)
      function sc(fn){ var v = []; for(var i = 1; i < 300; i++){ var y = Math.abs(fn(a + (b - a) * i / 300)); if(isFinite(y)) v.push(y); } v.sort(function(p, q){ return p - q; }); return (v[Math.floor(v.length * 0.92)] || 1) * 1.15; }
      g.k1 = sc(c.fp); g.k2 = sc(c.fpp);
      g.y1 = function(v){ return (s1t + s1b) / 2 - v / g.k1 * (stripH / 2 - 3); };
      g.y2 = function(v){ return (s2t + s2b) / 2 - v / g.k2 * (stripH / 2 - 3); };
      return g;
    }
    function pathOf(fn, ys, a, b, n){
      var d = '', pen = false;
      for(var i = 0; i <= n; i++){
        var x = a + (b - a) * i / n, y = fn(x);
        if(!isFinite(y) || Math.abs(y) > 1e6){ pen = false; continue; }
        d += (pen ? 'L' : 'M') + G.sx(x).toFixed(1) + ' ' + ys(y).toFixed(1); pen = true;
      }
      return d;
    }
    // the road's points, broken at a cusp's tip so it stays sharp
    function roadD(){ return pathOf(c.f, G.sy, G.a, G.b, 360); }
    var R = {};
    function drawReadBack(){
      var W = G.W, o = [], id = nid;
      o.push('<rect x="0" y="0" width="' + W + '" height="' + G.H + '" class="ca2-bg"/>');
      o.push('<rect x="0" y="' + G.roadT + '" width="' + W + '" height="' + (G.roadB - G.roadT) + '" fill="url(#' + id + '-sky)" rx="14"/>');
      // far hills: two soft ridges behind the road (decoration that never meets the road's numbers)
      var far = '', far2 = '';
      for(var i = 0; i <= 24; i++){ var px = W * i / 24; far += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + (G.roadT + (G.roadB - G.roadT) * (0.32 + 0.06 * Math.sin(i * 0.9) + 0.04 * Math.sin(i * 2.3))).toFixed(1); far2 += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + (G.roadT + (G.roadB - G.roadT) * (0.45 + 0.05 * Math.sin(i * 0.7 + 1) + 0.03 * Math.sin(i * 1.9))).toFixed(1); }
      o.push('<path class="ca2-far" d="' + far + 'L' + W + ' ' + G.roadB + 'L0 ' + G.roadB + 'Z"/><path class="ca2-far2" d="' + far2 + 'L' + W + ' ' + G.roadB + 'L0 ' + G.roadB + 'Z"/>');
      var rd = roadD(), m0 = rd.match(/^M([-\d.]+) ([-\d.]+)/), lastP = rd.match(/([-\d.]+) ([-\d.]+)$/);
      o.push('<path class="ca2-ground" fill="url(#' + id + '-gr)" d="' + rd + 'L' + lastP[1] + ' ' + G.roadB + 'L' + m0[1] + ' ' + G.roadB + 'Z"/>');
      o.push('<path class="ca2-roadedge" d="' + rd + '"/><path class="ca2-road" d="' + rd + '"/><path class="ca2-lane" d="' + rd + '"/>');
      // the strips: paper bands with a zero line, the faint curves, then (dynamic) the visited fill
      [['1', G.s1t, G.s1b], ['2', G.s2t, G.s2b]].forEach(function(s){
        o.push('<rect class="ca2-strip" x="' + G.L + '" y="' + s[1] + '" width="' + (G.R - G.L) + '" height="' + (s[2] - s[1]) + '" rx="8"/>');
        o.push('<line class="ca2-zero" x1="' + G.L + '" x2="' + G.R + '" y1="' + ((s[1] + s[2]) / 2).toFixed(1) + '" y2="' + ((s[1] + s[2]) / 2).toFixed(1) + '"/>');
      });
      o.push('<g clip-path="url(#' + id + '-c1)"><path class="ca2-faint1" d="' + pathOf(c.fp, G.y1, G.a, G.b, 360) + '"/></g>');
      o.push('<g clip-path="url(#' + id + '-c2)"><path class="ca2-faint2" d="' + pathOf(c.fpp, G.y2, G.a, G.b, 360) + '"/></g>');
      // x ticks under the strips
      var tk = piX ? P.piTicks(G.a, G.b) : P.ticks(G.a, G.b, G.phone ? 6 : 9);
      o.push('<g class="ca2-ticks">' + tk.map(function(t){ var px = G.sx(t); return px < G.L - 1 || px > G.R + 1 ? '' : '<line class="ca2-tk" x1="' + px.toFixed(1) + '" x2="' + px.toFixed(1) + '" y1="' + G.s2b + '" y2="' + (G.s2b + 5) + '"/><text class="ca2-tick" x="' + px.toFixed(1) + '" y="' + G.tickY + '" text-anchor="middle">' + esc(piX ? (X ? X.text(CA.xs(t)) : num(t)) : num(t, 2)) + '</text>'; }).join('') + '</g>');
      gBack.innerHTML = o.join('');
      at(clip1, { x: G.L, y: G.s1t, width: G.R - G.L, height: G.s1b - G.s1t }); at(clip2, { x: G.L, y: G.s2t, width: G.R - G.L, height: G.s2b - G.s2t });
      // dynamic parts, made once per layout and moved every frame
      gD.innerHTML = '<g clip-path="url(#' + id + '-c1)"><g clip-path="url(#' + id + '-vis1)"><path class="ca2-fill1p"/><path class="ca2-fill1n"/><path class="ca2-ink1"/></g></g>' +
        '<g clip-path="url(#' + id + '-c2)"><g clip-path="url(#' + id + '-vis2)"><path class="ca2-fill2p"/><path class="ca2-fill2n"/><path class="ca2-ink2"/></g></g>' +
        '<line class="ca2-guide"/><g class="ca2-marks"></g><g class="ca2-hiker">' + HIKER + '</g>';
      ['fill1p', 'fill1n', 'ink1', 'fill2p', 'fill2n', 'ink2', 'guide', 'marks', 'hiker'].forEach(function(k){ R[k] = q('ca2-' + k); });
      var pos = function(fn, ys, sg){ // the region between a curve and its zero line where it has sign sg
        var d = '', run = [], z = ys(0);
        for(var i = 0; i <= 360; i++){ var x = G.a + (G.b - G.a) * i / 360, y = fn(x); var ok = isFinite(y) && y * sg > 0; if(ok) run.push([G.sx(x), ys(Math.max(-1e6, Math.min(1e6, y)))]); if((!ok || i === 360) && run.length){ d += 'M' + run[0][0].toFixed(1) + ' ' + z.toFixed(1) + run.map(function(p){ return 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'L' + run[run.length - 1][0].toFixed(1) + ' ' + z.toFixed(1) + 'Z'; run = []; } }
        return d;
      };
      at(R.fill1p, { d: pos(c.fp, G.y1, 1) }); at(R.fill1n, { d: pos(c.fp, G.y1, -1) }); at(R.ink1, { d: pathOf(c.fp, G.y1, G.a, G.b, 360) });
      at(R.fill2p, { d: pos(c.fpp, G.y2, 1) }); at(R.fill2n, { d: pos(c.fpp, G.y2, -1) }); at(R.ink2, { d: pathOf(c.fpp, G.y2, G.a, G.b, 360) });
    }
    // the hiker, feet at the origin: boots, legs, a body, a backpack, a head with a cap, a stick
    var HIKER = '<ellipse class="ca2-hk-sh" cx="0" cy="1" rx="9" ry="2.6"/><path class="ca2-hk-leg" d="M-3 -1L-1 -12M4 -1L1 -12"/><rect class="ca2-hk-pack" x="-9" y="-25" width="7" height="11" rx="2"/>' +
      '<path class="ca2-hk-body" d="M-3 -12L3 -12L2.5 -25L-3 -25Z"/><circle class="ca2-hk-head" cx="0" cy="-29.5" r="4.4"/><path class="ca2-hk-cap" d="M-4.4 -30.5A4.4 4.4 0 0 1 4.4 -30.5L7 -30.5"/><path class="ca2-hk-stick" d="M3 -20L8 -1"/>';

    /* ---------------------------------------------------- tab 1: one frame */
    var LB = {};
    function lab(key, cls){ if(!LB[key]){ LB[key] = sv('text', { 'class': 'ca2-lab ' + (cls || '') }, gT); } return LB[key]; }
    function hideLabs(){ for(var k in LB) LB[k].style.display = 'none'; }
    function putLab(key, cls, text, x, y, anchor){ var t = lab(key, cls); t.textContent = text; at(t, { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor || 'middle' }); t.style.display = ''; return t; }
    function drawRead(){
      var x = st.xd, px = G.sx(x), py = G.sy(c.f(x));
      // what has been walked: the strips' fill and ink are clipped to it
      var v0 = st.vis ? G.sx(st.vis[0]) : px, v1 = st.vis ? G.sx(st.vis[1]) : px;
      at(vis1, { x: (v0 - 0.5).toFixed(1), y: G.s1t, width: Math.max(1, v1 - v0 + 1).toFixed(1), height: G.s1b - G.s1t });
      at(vis2, { x: (v0 - 0.5).toFixed(1), y: G.s2t, width: Math.max(1, v1 - v0 + 1).toFixed(1), height: G.s2b - G.s2t });
      at(R.guide, { x1: px.toFixed(1), x2: px.toFixed(1), y1: (py + 6).toFixed(1), y2: G.s2b });
      // the hiker leans a little into the slope
      var m = c.fp(x), ang = isFinite(m) ? Math.atan2(-(G.sy(c.f(x) + m * 0.01) - py), G.sx(x + 0.01) - px) * 180 / Math.PI : 0;
      R.hiker.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + (py - 19).toFixed(1) + ') rotate(' + (-Math.max(-14, Math.min(14, ang * 0.35))).toFixed(1) + ')');
      // markers reached so far
      var mk = '';
      feats.forEach(function(f){
        if(!seen(f.x)) return;
        var fx = G.sx(f.x), fy = G.sy(c.f(f.x));
        if(f.type === 'crit' && f.kind !== 'none') mk += '<g class="ca2-flag is-' + f.kind + '" transform="translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ')"><line x1="0" y1="0" x2="0" y2="' + (f.kind === 'max' ? -30 : -26) + '"/><path d="M0 ' + (f.kind === 'max' ? -30 : -26) + 'l13 4.5l-13 4.5Z"/></g>';
        else if(f.type === 'crit') mk += '<g class="ca2-stone" transform="translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ')"><ellipse cx="0" cy="-3" rx="7" ry="4"/></g>';
        else mk += '<g class="ca2-bend" transform="translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ')"><path d="M0 -7L6 0L0 7L-6 0Z"/></g>';
        // the sign change ticked on its strip
        var sy = f.type === 'crit' ? (G.s1t + G.s1b) / 2 : (G.s2t + G.s2b) / 2;
        mk += '<line class="ca2-cut" x1="' + fx.toFixed(1) + '" x2="' + fx.toFixed(1) + '" y1="' + (sy - 10) + '" y2="' + (sy + 10) + '"/>';
      });
      if(R.marks.innerHTML !== mk) R.marks.innerHTML = mk;
      Hk.place();
      placeReadLabels(x, px, py);
      words();
    }
    /* labels: names of the strips, the sign words in each visited stretch, the marker words; every one placed clear of
       the others (4 px), of the hiker, and inside its panel */
    var boxes = [];
    // the knob's tag (in the layer over the picture) is kept clear like any label, from where it is drawn
    function tagBox(H, at0){ var t = H.el.querySelector('.tk2-tag'); if(!t || t.hidden || !t.offsetWidth || !at0) return; var tw = t.offsetWidth, th = t.offsetHeight, ml = parseFloat(t.style.marginLeft) || 0; boxes.push([at0[0] - tw / 2 + ml, at0[1] + 26, at0[0] + tw / 2 + ml, at0[1] + 26 + th]); }
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return true; }
    function tryPut(key, cls, text, cands, px, area){
      var w = textW(text, px) + 6, h = px + 1;
      for(var i = 0; i < cands.length; i++){
        var cx = cands[i][0], cy = cands[i][1], an = cands[i][2] || 'middle', x0 = an === 'end' ? cx - w : an === 'middle' ? cx - w / 2 : cx, b = [x0 - 1, cy - h - 1, x0 + w - 1, cy + 5];
        if(area && (b[0] < area[0] || b[2] > area[2] || b[1] < area[1] || b[3] > area[3])) continue;
        if(!free(b)) continue;
        boxes.push(b); putLab(key, cls, text, cx, cy, an); return true;
      }
      return false;
    }
    function placeReadLabels(x, px, py){
      hideLabs(); boxes = [];
      var fs = G.phone ? 12 : 13;
      boxes.push([px - 14, py - 56, px + 14, py + 18]);   // the hiker and its knob
      tagBox(Hk, [px, py]);
      putLab('n1', 'ca2-sname is-fp', 'f′', G.L + 6, G.s1t + 15, 'start'); boxes.push([G.L + 4, G.s1t + 2, G.L + 22, G.s1t + 18]);
      putLab('n2', 'ca2-sname is-fpp', 'f″', G.L + 6, G.s2t + 15, 'start'); boxes.push([G.L + 4, G.s2t + 2, G.L + 22, G.s2t + 18]);
      // sign words in each visited stretch
      var stretches = function(signs, row){
        signs.forEach(function(s, i){
          if(!st.vis || s.s === 0) return;
          var a = Math.max(s.a, st.vis[0]), b = Math.min(s.b, st.vis[1]);
          if(b - a < 1e-9) return;
          var pa = G.sx(a), pb = G.sx(b), word = row === 1 ? (s.s > 0 ? 'uphill +' : 'downhill −') : (s.s > 0 ? 'bowl +' : 'cap −');
          if(textW(word, fs) + 10 > pb - pa) return;
          // a positive stretch is named in the strip's upper half (above its line), a negative one in the lower half
          // review 2026-12-18: the word never sits on the strip's curve. Candidates along the stretch, at the half's edge or
          // by the zero line; one is kept only if the curve stays clear of its box
          var top = row === 1 ? G.s1t : G.s2t, bot = row === 1 ? G.s1b : G.s2b, mid = (top + bot) / 2, yf = row === 1 ? G.y1 : G.y2, fn = row === 1 ? c.fp : c.fpp;
          var ys = s.s > 0 ? [top + fs + 2, mid - 4] : [bot - 5, mid + fs + 3], w = textW(word, fs) + 6, cands = [];
          [0.5, 0.3, 0.7, 0.18, 0.82].forEach(function(t){ ys.forEach(function(y){
            var cx = pa + (pb - pa) * t, x0 = cx - w / 2, x1 = cx + w / 2, y0 = y - fs - 2, y1 = y + 5, ok = x0 >= pa && x1 <= pb;
            for(var j = 0; ok && j <= 8; j++){ var xx = G.ix(x0 + (x1 - x0) * j / 8), v = fn(xx); if(!isFinite(v)) continue; var cy = Math.max(top, Math.min(bot, yf(v))); if(cy > y0 - 2 && cy < y1 + 2) ok = false; }
            if(ok) cands.push([cx, y]);
          }); });
          tryPut('w' + row + '-' + i, row === 1 ? 'is-fp' : 'is-fpp', word, cands, fs, [pa, top, pb, bot]);
        });
      };
      stretches(A.signFp, 1); stretches(A.signFpp, 2);
      // the markers' words, above (a max, a flat) or below (a min) their mark, else beside
      feats.forEach(function(f, i){
        if(!seen(f.x)) return;
        var fx = G.sx(f.x), fy = G.sy(c.f(f.x)), word = f.type === 'infl' ? 'inflection' : f.kind === 'none' ? 'flat' : f.kind;
        if(f.type === 'crit' && f.undef && f.kind !== 'none') word = f.kind + ' (cusp)';
        var up = f.kind === 'max', area = [G.L, G.roadT + 2, G.R, G.roadB - 2];
        tryPut('f' + i, f.type === 'infl' ? 'is-fpp' : 'is-fp', word, up ? [[fx, fy - 36], [fx + 18, fy - 22, 'start'], [fx - 18, fy - 22, 'end'], [fx, fy + 24]] : [[fx, fy + 24], [fx, fy - 32], [fx + 14, fy + 4, 'start'], [fx - 14, fy + 4, 'end']], fs, area);
      });
      tryPut('fname', 'is-f', 'f', G.sx(G.a + (G.b - G.a) * 0.03), G.sy(c.f(G.a + (G.b - G.a) * 0.03)) - 12, fs + 2, null);
    }
    function words(){
      if(st.tab !== 'read' || !c) return;
      var x = st.xd, f = xNear(x), lead = 'x = ' + (f ? xs(f.x) : num(x, 2));
      if(f && f.type === 'crit'){
        var sg = function(s){ return s > 0 ? '+' : '−'; };
        if(f.kind === 'none') cause.set([{ t: "f′(" + xs(f.x) + ') = 0', role: 'fp' }, { t: 'f′ is ' + sg(f.left) + ' on both sides', role: 'fp' }, { t: 'no max or min: flat', role: 'f' }]);
        else cause.set([{ t: (f.undef ? 'f′ undefined, ' : '') + 'f′ changes ' + sg(f.left) + ' to ' + sg(f.right) + ' at x = ' + xs(f.x), role: 'fp' }, { t: 'f has a relative ' + (f.kind === 'max' ? 'maximum' : 'minimum') + ' at ' + xs(f.x), role: 'f' }]);
      } else if(f){
        cause.set([{ t: 'f″ changes ' + (f.from > 0 ? '+ to −' : '− to +') + ' at x = ' + xs(f.x), role: 'fpp' }, { t: (f.from > 0 ? 'bowl to cap' : 'cap to bowl') + ': inflection point', role: 'f' }]);
      } else {
        // the numbers are those of the x shown (to 0.01, under a third of a pixel from the drawn one)
        var xr = rnd(x, 2), m = c.fp(xr), k = c.fpp(xr);
        cause.set([{ t: "f′(" + num(xr, 2) + ') = ' + num(m, 2), role: 'fp' }, { t: m > 0 ? 'uphill: f increasing' : m < 0 ? 'downhill: f decreasing' : 'level', role: 'f' }, { t: 'f″ ' + (k > 0 ? '> 0: concave up' : k < 0 ? '< 0: concave down' : '= 0'), role: 'fpp' }]);
      }
      svg.setAttribute('aria-label', 'The graph of f drawn as a road with a hiker at ' + lead + '; under it the signs of f′ and f″ where the hiker has walked. ' + cause.text());
    }

    /* ---------------------------------------------------- tab 2: scenes */
    var S = null;
    function scn(){ return scenes[st.si]; }
    function geoBest(W, H){
      var phone = W <= 640, wide = W >= 900, g = { W: W, H: H, phone: phone, wide: wide };
      if(wide){ g.sc = [14, 10, Math.round(W * 0.6) - 8, H - 20]; g.gr = [Math.round(W * 0.6) + 8, 10, W - Math.round(W * 0.6) - 22, H - 20]; }
      else {
        var s0 = scn(), gh = Math.max(150, Math.round(H * 0.3));
        // the fence's true shape is wide and shallow: its scene takes only the height it needs, the graph the rest
        if(s0.id === 'fence'){ var kf = (W - 60) / s0.P, need = Math.round((s0.P / 2 * kf + 50) / 0.84); gh = Math.max(gh, H - 22 - need - 8); }
        g.sc = [10, 8, W - 20, H - gh - 22]; g.gr = [10, H - gh - 6, W - 20, gh];
      }
      var s = scn();
      g.ga = s.dom[0]; g.gb = s.dom[1];
      var ys = []; for(var i = 0; i <= 200; i++){ var v = s.obj(g.ga + (g.gb - g.ga) * i / 200); if(isFinite(v)) ys.push(v); }
      var lo = s.goal === 'min' ? Math.min.apply(null, ys) : 0, hi = s.goal === 'min' ? Math.min(Math.max.apply(null, ys), s.obj(s.best) * 2.4) : Math.max.apply(null, ys);
      if(s.goal === 'min') lo = Math.max(0, s.obj(s.best) * 0.7);
      g.glo = lo; g.ghi = hi * 1.12;
      var r = g.gr, gl = r[0] + (phone ? 44 : 54), gR = r[0] + r[2] - 14, gt = r[1] + 30, gB = r[1] + r[3] - 26;
      g.gL = gl; g.gR = gR; g.gT = gt; g.gB = gB;
      g.gx = function(x){ return gl + (x - g.ga) / (g.gb - g.ga) * (gR - gl); };
      g.gy = function(y){ return gB - (Math.min(g.ghi, Math.max(g.glo, y)) - g.glo) / (g.ghi - g.glo) * (gB - gt); };
      return g;
    }
    function drawBestBack(){
      var s = scn(), r = G.sc, o = [], id = nid;
      o.push('<rect x="0" y="0" width="' + G.W + '" height="' + G.H + '" class="ca2-bg"/>');
      if(s.id === 'fence'){
        // a tall scene (phones) puts the river on the left, so the 240 m of fence can use the long side
        G.fv = false;
        o.push('<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" class="ca2-meadow" rx="14"/>');
        if(!G.fv){
          var rv = r[1] + Math.round(r[3] * 0.16); G.bank = rv;
          o.push('<path fill="url(#' + id + '-wat)" d="M' + r[0] + ' ' + r[1] + 'H' + (r[0] + r[2]) + 'V' + rv + 'Q' + (r[0] + r[2] * 0.75) + ' ' + (rv + 5) + ' ' + (r[0] + r[2] / 2) + ' ' + rv + 'T' + r[0] + ' ' + rv + 'Z" class="ca2-river"/>');
          for(var i = 0; i < 9; i++){ var wx = r[0] + 20 + i * (r[2] - 40) / 8, wy = r[1] + 12 + (i % 3) * (rv - r[1] - 24) / 2; o.push('<path class="ca2-ripple" d="M' + wx.toFixed(1) + ' ' + wy.toFixed(1) + 'q6 -4 12 0t12 0"/>'); }
        } else {
          var rvx = r[0] + Math.round(r[2] * 0.17); G.bank = rvx;
          o.push('<path fill="url(#' + id + '-wat)" d="M' + r[0] + ' ' + r[1] + 'V' + (r[1] + r[3]) + 'H' + rvx + 'Q' + (rvx + 5) + ' ' + (r[1] + r[3] * 0.75) + ' ' + rvx + ' ' + (r[1] + r[3] / 2) + 'T' + rvx + ' ' + r[1] + 'Z" class="ca2-river"/>');
          for(var i2 = 0; i2 < 9; i2++){ var wy2 = r[1] + 24 + i2 * (r[3] - 48) / 8, wx2 = r[0] + 8 + (i2 % 2) * (rvx - r[0] - 34) / 2; o.push('<path class="ca2-ripple" d="M' + wx2.toFixed(1) + ' ' + wy2.toFixed(1) + 'q6 -4 12 0t12 0"/>'); }
        }
        for(var t = 0; t < 40; t++){ var gx = (G.fv ? G.bank : r[0]) + 10 + ((t * 73) % Math.max(10, (G.fv ? r[0] + r[2] - G.bank : r[2]) - 20)), gy = (G.fv ? r[1] : G.bank) + 14 + ((t * 137 + (t % 7) * 29) % Math.max(10, (G.fv ? r[3] : r[1] + r[3] - G.bank) - 24)); o.push('<path class="ca2-tuft" d="M' + gx + ' ' + gy + 'l-2 -6M' + gx + ' ' + gy + 'l0 -7M' + gx + ' ' + gy + 'l2 -6"/>'); }
      } else if(s.id === 'box'){
        o.push('<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" class="ca2-table" rx="14"/>');
      } else {
        o.push('<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" class="ca2-shelf" rx="14"/>');
        o.push('<rect x="' + r[0] + '" y="' + (r[1] + r[3] - 26) + '" width="' + r[2] + '" height="26" class="ca2-shelfb"/>');
      }
      // the objective's graph: paper, axes, ticks, the curve
      var gr = G.gr, x0 = G.gL, x1 = G.gR, y0 = G.gT, y1 = G.gB;
      o.push('<rect class="ca2-paper" x="' + gr[0] + '" y="' + gr[1] + '" width="' + gr[2] + '" height="' + gr[3] + '" rx="12"/>');
      var xt = P.ticks(G.ga, G.gb, G.phone ? 5 : 6), yt = P.ticks(G.glo, G.ghi, 4);
      yt.forEach(function(v){ if(v < G.glo || v > G.ghi || (Math.abs(v) < 1e-9 && G.ga === 0)) return; var y = G.gy(v); o.push('<line class="ca2-grid" x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="ca2-tick" x="' + (x0 - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + esc(big(v)) + '</text>'); });
      xt.forEach(function(v){ if(v < G.ga - 1e-9 || v > G.gb + 1e-9) return; var x = G.gx(v); o.push('<line class="ca2-tk" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + y1 + '" y2="' + (y1 + 5) + '"/><text class="ca2-tick" x="' + x.toFixed(1) + '" y="' + (y1 + 18) + '" text-anchor="middle">' + esc(num(v, 2)) + '</text>'); });
      o.push('<line class="ca2-axis" x1="' + x0 + '" x2="' + x1 + '" y1="' + y1 + '" y2="' + y1 + '"/><line class="ca2-axis" x1="' + x0 + '" x2="' + x0 + '" y1="' + y0 + '" y2="' + y1 + '"/>');
      var d = '', n = 200; for(var j = 0; j <= n; j++){ var xx = G.ga + (G.gb - G.ga) * j / n, yy = s.obj(xx); if(!isFinite(yy)) continue; d += (d ? 'L' : 'M') + G.gx(xx).toFixed(1) + ' ' + G.gy(yy).toFixed(1); }
      o.push('<path class="ca2-obj" d="' + d + '"/>');
      o.push('<text class="ca2-gname" x="' + (gr[0] + 12) + '" y="' + (gr[1] + 20) + '">' + esc(s.sym + ' (' + s.ounit + ')') + '</text>');
      gBack.innerHTML = o.join('');
      gD.innerHTML = '<g class="ca2-sc"></g><line class="ca2-tan"/><line class="ca2-drop"/><circle class="ca2-pt" r="6"/>';
      S = { g: q('ca2-sc'), tan: q('ca2-tan'), drop: q('ca2-drop'), pt: q('ca2-pt') };
      buildScene();
    }
    /* the scene's persistent parts (made once, moved each frame) */
    function buildScene(){
      var s = scn(), g = S.g;
      g.innerHTML = '';
      if(s.id === 'box'){
        S.sheet = sv('path', { 'class': 'ca2-sheet' }, g); S.cuts = [0, 1, 2, 3].map(function(){ return sv('rect', { 'class': 'ca2-cut-sq' }, g); });
        S.folds = sv('path', { 'class': 'ca2-fold' }, g);
        S.faces = ['back', 'left', 'base', 'front', 'right'].map(function(n){ return sv('path', { 'class': 'ca2-face is-' + n }, g); });
      } else if(s.id === 'fence'){
        S.field = sv('path', { 'class': 'ca2-field' }, g); S.rails = sv('path', { 'class': 'ca2-rail' }, g); S.posts = sv('g', { 'class': 'ca2-posts' }, g);
      } else {
        S.shadow = sv('ellipse', { 'class': 'ca2-can-sh' }, g); S.side = sv('path', { 'class': 'ca2-can-side', fill: 'url(#' + nid + '-can)' }, g); S.band = sv('path', { 'class': 'ca2-can-band' }, g);
        S.bot = sv('path', { 'class': 'ca2-can-bot' }, g); S.top = sv('ellipse', { 'class': 'ca2-can-top' }, g); S.rim = sv('ellipse', { 'class': 'ca2-can-rim' }, g); S.tab = sv('path', { 'class': 'ca2-can-tab' }, g);
      }
    }
    // box geometry: the flat sheet on the left of the scene, the folded box on the right, one scale
    function boxGeo(){
      var s = scn(), r = G.sc, Wd = s.W, side = Math.min((r[2] - 40) * 0.42, r[3] - 70), k = side / Wd;
      var sx0 = r[0] + 18, sy0 = r[1] + Math.max(30, (r[3] - side) / 2);
      if(!G.wide && G.phone){ side = Math.min(r[2] * 0.42, r[3] - 80); k = side / Wd; sx0 = r[0] + 10; sy0 = r[1] + Math.max(30, (r[3] - side) / 2 - 6); }
      return { k: k, sx0: sx0, sy0: sy0, side: side, bx: sx0 + side + Math.max(28, (r[2] - 2 * side) * 0.14), by: Math.min(r[1] + r[3] - 46, sy0 + side * 0.92) };
    }
    function drawBest(){
      var s = scn(), x = st.qd, B = G;
      if(s.id === 'box'){
        var bg = boxGeo(), k = bg.k, W0 = s.W, cx = x * k, sx0 = bg.sx0, sy0 = bg.sy0, sd = bg.side;
        at(S.sheet, { d: 'M' + (sx0 + cx) + ' ' + sy0 + 'H' + (sx0 + sd - cx) + 'V' + (sy0 + cx) + 'H' + (sx0 + sd) + 'V' + (sy0 + sd - cx) + 'H' + (sx0 + sd - cx) + 'V' + (sy0 + sd) + 'H' + (sx0 + cx) + 'V' + (sy0 + sd - cx) + 'H' + sx0 + 'V' + (sy0 + cx) + 'H' + (sx0 + cx) + 'Z' });
        [[sx0, sy0], [sx0 + sd - cx, sy0], [sx0, sy0 + sd - cx], [sx0 + sd - cx, sy0 + sd - cx]].forEach(function(p, i){ at(S.cuts[i], { x: p[0].toFixed(1), y: p[1].toFixed(1), width: Math.max(0, cx).toFixed(1), height: Math.max(0, cx).toFixed(1) }); });
        at(S.folds, { d: cx > 0.5 ? 'M' + (sx0 + cx) + ' ' + (sy0 + cx) + 'H' + (sx0 + sd - cx) + 'V' + (sy0 + sd - cx) + 'H' + (sx0 + cx) + 'Z' : '' });
        // the folded box, oblique: base b × b, sides of height x lifted by the fold angle
        var b = (W0 - 2 * x) * k, hgt = x * k, ox = bg.bx, oy = bg.by, dx = 0.45, dy = -0.32, fa = st.fold * Math.PI / 2;
        var P3 = function(u, v, w){ return [ox + u + v * dx, oy - w + v * dy]; };
        var up = Math.sin(fa) * hgt, out = Math.cos(fa) * hgt;
        var pt = function(p){ return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
        var poly = function(ps){ return 'M' + ps.map(pt).join('L') + 'Z'; };
        var base = [P3(0, 0, 0), P3(b, 0, 0), P3(b, b, 0), P3(0, b, 0)];
        var front = [P3(0, 0, 0), P3(b, 0, 0), P3(b, -out, up), P3(0, -out, up)], back = [P3(0, b, 0), P3(b, b, 0), P3(b, b + out, up), P3(0, b + out, up)];
        var left = [P3(0, 0, 0), P3(0, b, 0), P3(-out, b, up), P3(-out, 0, up)], right = [P3(b, 0, 0), P3(b, b, 0), P3(b + out, b, up), P3(b + out, 0, up)];
        [back, left, base, front, right].forEach(function(ps, i){ at(S.faces[i], { d: b > 0.3 ? poly(ps) : '' }); });
        S.boxTop = P3(b / 2, b / 2, up); S.boxR = P3(b + out, 0, up / 2); S.boxBase = P3(b / 2, 0, 0);
        S.knobAt = [sx0 + cx, sy0 + cx];
      } else if(s.id === 'fence'){
        var r = B.sc, k2 = fenceK(), len = (s.P - 2 * x) * k2, dep = x * k2, mid = B.fv ? r[1] + r[3] / 2 : r[0] + r[2] / 2, y0 = B.bank;
        var l = mid - len / 2, rr = mid + len / 2, yb = y0 + dep;
        // (in the tall layout the same numbers are read sideways: y0 is the bank's x, yb the far side's x)
        var P2 = function(a, b){ return B.fv ? b.toFixed(1) + ' ' + a.toFixed(1) : a.toFixed(1) + ' ' + b.toFixed(1); };
        at(S.field, { d: 'M' + P2(l, y0) + 'L' + P2(rr, y0) + 'L' + P2(rr, yb) + 'L' + P2(l, yb) + 'Z' });
        at(S.rails, { d: 'M' + P2(l, y0) + 'L' + P2(l, yb) + 'L' + P2(rr, yb) + 'L' + P2(rr, y0) });
        var n = Math.max(2, Math.round((2 * dep + len) / 34)), ps = '';
        for(var i = 0; i <= n; i++){ var t = i / n * (2 * dep + len), p = t < dep ? [l, y0 + t] : t < dep + len ? [l + (t - dep), yb] : [rr, yb - (t - dep - len)]; var qx = B.fv ? p[1] : p[0], qy = B.fv ? p[0] : p[1]; ps += '<rect x="' + (qx - 2.5).toFixed(1) + '" y="' + (qy - 7).toFixed(1) + '" width="5" height="11" rx="1.5"/>'; }
        if(S.posts.innerHTML !== ps) S.posts.innerHTML = ps;
        if(B.fv){ S.knobAt = [yb, mid]; S.fb = { l: l, rr: rr, y0: y0, yb: yb, mid: mid }; } else
        S.knobAt = [mid, yb]; S.fb = { l: l, rr: rr, y0: y0, yb: yb, mid: mid };
      } else {
        var r3 = B.sc, Vh = 355, kk = Math.min((r3[3] - 92) / (Vh / (Math.PI * s.dom[0] * s.dom[0])), (r3[2] - 60) / (2 * s.dom[1] + 2)), rad = x * kk, h = Vh / (Math.PI * x * x) * kk, cx2 = r3[0] + r3[2] * 0.42, baseY = r3[1] + r3[3] - 30, ry = Math.max(3, rad * 0.22);
        var top = baseY - h;
        at(S.shadow, { cx: (cx2 + 6).toFixed(1), cy: (baseY + 2).toFixed(1), rx: (rad + 8).toFixed(1), ry: (ry + 2).toFixed(1) });
        at(S.side, { d: 'M' + (cx2 - rad).toFixed(1) + ' ' + top.toFixed(1) + 'V' + baseY.toFixed(1) + 'A' + rad.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 0 ' + (cx2 + rad).toFixed(1) + ' ' + baseY.toFixed(1) + 'V' + top.toFixed(1) + 'Z' });
        var b0 = top + h * 0.3, b1 = top + h * 0.7;
        at(S.band, { d: h > 12 ? 'M' + (cx2 - rad).toFixed(1) + ' ' + b0.toFixed(1) + 'A' + rad.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 0 ' + (cx2 + rad).toFixed(1) + ' ' + b0.toFixed(1) + 'V' + b1.toFixed(1) + 'A' + rad.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 1 ' + (cx2 - rad).toFixed(1) + ' ' + b1.toFixed(1) + 'Z' : '' });
        at(S.bot, { d: 'M' + (cx2 - rad).toFixed(1) + ' ' + baseY.toFixed(1) + 'A' + rad.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 0 ' + (cx2 + rad).toFixed(1) + ' ' + baseY.toFixed(1) });
        at(S.top, { cx: cx2.toFixed(1), cy: top.toFixed(1), rx: rad.toFixed(1), ry: ry.toFixed(1) });
        at(S.rim, { cx: cx2.toFixed(1), cy: top.toFixed(1), rx: Math.max(1, rad - 3).toFixed(1), ry: Math.max(1, ry - 1).toFixed(1) });
        at(S.tab, { d: 'M' + (cx2 - 5).toFixed(1) + ' ' + (top - 1).toFixed(1) + 'h10' });
        S.knobAt = [cx2 + rad, top]; S.can = { cx: cx2, rad: rad, top: top, baseY: baseY, k: kk };
      }
      // the graph's point, its tangent (the derivative's sign) and a drop line to the axis
      var gx = B.gx(x), gy = B.gy(s.obj(x)), m = s.dobj(x), sl = (B.gy(s.obj(x) + m * 0.001) - gy) / (B.gx(x + 0.001) - gx), L2 = 26;
      var dxn = L2 / Math.sqrt(1 + sl * sl);
      at(S.tan, { x1: (gx - dxn).toFixed(1), y1: (gy - sl * dxn).toFixed(1), x2: (gx + dxn).toFixed(1), y2: (gy + sl * dxn).toFixed(1) });
      S.tan.setAttribute('class', 'ca2-tan ' + (Math.abs(m) < tol0() ? 'is-zero' : m > 0 ? 'is-up' : 'is-down'));
      at(S.drop, { x1: gx.toFixed(1), x2: gx.toFixed(1), y1: gy.toFixed(1), y2: B.gB });
      at(S.pt, { cx: gx.toFixed(1), cy: gy.toFixed(1) });
      Hb.place();
      placeBestLabels(s, x);
      wordsBest();
    }
    function fenceK(){ var s = scn(), r = G.sc; return G.fv ? Math.min((r[3] - 40) / s.P, (r[0] + r[2] - G.bank - 40) / (s.P / 2 + 4)) : Math.min((r[2] - 40) / s.P, (r[1] + r[3] - G.bank - 40) / (s.P / 2 + 4)); }
    function atBest(){ var s = scn(); return Math.abs(G.gx(st.qd) - G.gx(s.best)) < 0.75; }
    function tol0(){ var s = scn(); return Math.abs(s.dobj(s.best + s.step) - s.dobj(s.best - s.step)) / 4 + 1e-9; }
    function placeBestLabels(s, x){
      hideLabs(); boxes = [];
      var fs = G.phone ? 12 : 13, r = G.sc, area = [r[0] + 4, r[1] + 4, r[0] + r[2] - 4, r[1] + r[3] - 4], ka = S.knobAt;
      boxes.push([ka[0] - 18, ka[1] - 18, ka[0] + 18, ka[1] + 18]);
      tagBox(Hb, ka);
      var val = s.obj(x), O = s.sym + ' = ' + big(val) + ' ' + s.ounit;
      if(s.id === 'box'){
        var bg = boxGeo();
        tryPut('top', 'is-ink', s.W + ' in', [[bg.sx0 + bg.side / 2, bg.sy0 - 8]], fs, area);
        tryPut('x', 'is-x', 'x', [[bg.sx0 + x * bg.k / 2, bg.sy0 + x * bg.k + 15], [bg.sx0 - 2 + x * bg.k / 2, bg.sy0 - 8]], fs, area);
        tryPut('val', 'is-obj', O, [[S.boxBase[0], S.boxBase[1] + 22], [S.boxTop[0], S.boxTop[1] - 14]], fs + 1, area);
        tryPut('cut', 'is-ink', 'cut', [[bg.sx0 + bg.side - x * bg.k / 2, bg.sy0 + x * bg.k + 15]], fs, area);
      } else if(s.id === 'fence'){
        var fb = S.fb, F2 = function(a, b, an){ return G.fv ? [b, a, an] : [a, b, an]; };
        tryPut('river', 'is-river', 'river', G.fv ? [[r[0] + 8, r[1] + 22, 'start']] : [[r[0] + 30, r[1] + 22, 'start']], fs, area);
        tryPut('x', 'is-x', 'x', G.fv ? [[(fb.y0 + fb.yb) / 2, fb.l - 10], [(fb.y0 + fb.yb) / 2, fb.rr + 20]] : [[fb.l - 8, (fb.y0 + fb.yb) / 2 + 4, 'end'], [fb.l + 10, (fb.y0 + fb.yb) / 2 + 4, 'start']], fs, area);
        tryPut('len', 'is-ink', num(s.P - 2 * x, 0) + ' m', [[fb.mid + 64, fb.yb + 54], [fb.mid - 64, fb.yb + 54], [fb.l + 8, fb.yb + 20, 'start'], [fb.rr - 8, fb.yb + 20, 'end'], [fb.mid, fb.yb - 10]], fs, area);
        tryPut('val', 'is-obj', O, [[fb.mid, (fb.y0 + fb.yb) / 2 + 5], [fb.mid, fb.yb + 62], [r[0] + r[2] - 10, r[1] + r[3] - 12, 'end'], [r[0] + 10, r[1] + r[3] - 12, 'start']], fs + 1, area);
      } else {
        var cn = S.can, h = 355 / (Math.PI * x * x);
        tryPut('h', 'is-x', 'h = ' + num(h, 2) + ' cm', [[cn.cx - cn.rad - 10, (cn.top + cn.baseY) / 2 + 4, 'end'], [cn.cx + cn.rad + 12, (cn.top + cn.baseY) / 2 + 4, 'start']], fs, area);
        tryPut('val', 'is-obj', O, [[cn.cx, cn.baseY + 20], [cn.cx + cn.rad + 12, cn.baseY - 8, 'start'], [r[0] + r[2] - 10, r[1] + 22, 'end']], fs + 1, area);
        if(atBest()) tryPut('h2r', 'is-ink', 'h = 2r', [[cn.cx + cn.rad + 12, cn.top + 52, 'start'], [cn.cx - cn.rad - 10, cn.top + 10, 'end'], [cn.cx, cn.top - 36]], fs, area);
      }
      tryPut('gpt', 'is-obj', big(val), [[G.gx(x) + 10, G.gy(val) - 10, 'start'], [G.gx(x) - 10, G.gy(val) - 10, 'end']], fs, [G.gr[0] + 4, G.gr[1] + 26, G.gr[0] + G.gr[2] - 4, G.gB]);
      // the axis name clear of the curve (review 2026-12-18: "x (in)" sat on the box's curve at its right end, V(6) = 0)
      var gxT = s.var + ' (' + s.unit + ')', gw = textW(gxT, fs) + 6, gc = [[G.gR, G.gB - 6, 'end'], [G.gR, G.gB - 6 - fs - 6, 'end'], [G.gR - gw - 30, G.gB - 6, 'end'], [G.gR, G.gT + fs, 'end']].filter(function(cd){
        var x1 = cd[0], x0 = x1 - gw, y0 = cd[1] - fs - 2, y1 = cd[1] + 5;
        for(var j = 0; j <= 10; j++){ var px0 = x0 + (x1 - x0) * j / 10, xv = G.ga + (px0 - G.gL) / (G.gR - G.gL) * (G.gb - G.ga), cy = G.gy(s.obj(xv)); if(cy > y0 - 3 && cy < y1 + 3) return false; }
        return true;
      });
      tryPut('gx', 'is-x', gxT, gc, fs, [G.gr[0], G.gr[1], G.gr[0] + G.gr[2], G.gB]);
    }
    function wordsBest(){
      if(st.tab !== 'best') return;
      // the derivative is computed at the size as shown (review 2026-12-18: "V′(6) = −0.1" at a value just under 6)
      var s = scn(), d = s.step < 0.05 ? 2 : s.step < 1 ? 2 : 0, p10 = Math.pow(10, d), x = Math.round(st.qd * p10) / p10, v = s.var, m = s.dobj(x), U = ' ' + s.unit, D = s.sym + '′(' + num(x, d) + ')';
      if(atBest()){
        var bx = num(s.best, s.id === 'can' ? 2 : 0);
        cause.set([{ t: v + ' = ' + bx + U, role: 'x' }, { t: s.sym + '′ = 0', role: 'fp' }, { t: (s.goal === 'max' ? 'largest ' : 'least ') + s.what + ', ' + big(s.obj(s.best)) + ' ' + s.ounit, role: 'obj' }]);
      } else {
        var more = s.id === 'box' ? 'bigger cut' : s.id === 'fence' ? 'deeper field' : 'wider can';
        var up = m > 0, md = Math.abs(m) < 10 ? 1 : 0;
        if(Math.abs(m) < 0.05 && s.id === 'box')   // the box's far end: the cut takes the whole side, V = 0 and V′ = 0 there
          cause.set([{ t: v + ' = ' + num(x, d) + U, role: 'x' }, { t: D + ' = 0', role: 'fp' }, { t: 'the end: no box left, ' + s.sym + ' = ' + big(s.obj(x)) + ' ' + s.ounit, role: 'obj' }]);
        else cause.set([{ t: v + ' = ' + num(x, d) + U, role: 'x' }, { t: D + ' = ' + num(m, md) + (up ? ' > 0' : ' < 0'), role: 'fp' }, { t: more + ', ' + (up ? 'more ' : 'less ') + (s.id === 'can' ? 'metal' : s.what), role: 'obj' }]);
      }
      svg.setAttribute('aria-label', s.name + ': ' + cause.text());
    }

    /* ---------------------------------------------------- the knobs */
    var hikeO = { key: KEY, label: 'The hiker: drag along the road', value: 0, min: 0, max: 1, step: 0.01, hint: 'Drag',
      at: function(){ return st.tab === 'read' && G && c ? [G.sx(st.xd), G.sy(c.f(st.xd))] : null; },
      pick: function(px){ if(!G || st.tab !== 'read') return null; var x = Math.max(c.dom[0], Math.min(c.dom[1], G.ix(px))); feats.forEach(function(f){ if(Math.abs(G.sx(f.x) - px) < 7) x = f.x; }); return x; },
      keys: function(v, k, big){
        var span = c.dom[1] - c.dom[0], s = span / (big ? 10 : 100), to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'Home' ? c.dom[0] : k === 'End' ? c.dom[1] : k === 'PageUp' ? v + span / 10 : k === 'PageDown' ? v - span / 10 : null;
        if(to == null) return null;
        // a key passes a feature only by stopping on it first
        var f = feats.filter(function(f){ return (to > v ? f.x > v + 1e-9 && f.x <= to + 1e-9 : f.x < v - 1e-9 && f.x >= to - 1e-9); }).sort(function(a, b){ return to > v ? a.x - b.x : b.x - a.x; })[0];
        return Math.max(c.dom[0], Math.min(c.dom[1], f ? f.x : to));
      },
      valuetext: function(){ return cause.text(); },
      tag: function(){ return 'x = ' + (xNear(st.xd) ? xs(xNear(st.xd).x) : num(st.xd, 2)); },
      tagSide: function(){ return 'down'; }, chipSide: function(){ return 'left'; }, bounds: function(){ return G ? [4, 4, G.W - 4, G.H - 4] : null; },
      onStart: function(){ userActs(); player.stop(); walkMid = false; },
      onInput: function(v){ walkMid = false; st.x = v; glide('xd', v); tourDid('drag'); },
      onEnd: function(){ refLater(); } };
    var Hk = K.handle(layer, hikeO);
    var bestO = { key: KEY + '-best', label: 'The size: drag it on the scene', value: 0, min: 0, max: 1, step: 0.01, hint: 'Drag',
      at: function(){ return st.tab === 'best' && S && S.knobAt ? S.knobAt : null; },
      pick: function(px, py){
        if(st.tab !== 'best' || !G) return null;
        var s = scn(), v;
        if(s.id === 'box'){ var bg = boxGeo(); v = ((px - bg.sx0) + (py - bg.sy0)) / 2 / bg.k; }
        else if(s.id === 'fence') v = ((G.fv ? px : py) - G.bank) / fenceK();
        else v = (px - S.can.cx) / S.can.k;
        v = Math.max(s.dom[0], Math.min(s.dom[1], Math.round(v / s.step) * s.step));
        if(Math.abs(G.gx(v) - G.gx(s.best)) < 7 || Math.abs(v - s.best) < s.step * 1.5) v = s.best;
        return +v.toFixed(4);
      },
      keys: function(v, k, big){ var s = scn(), d = s.step * (big ? 10 : (s.id === 'can' ? 5 : 1)), to = /Right|Up/.test(k) ? v + d : /Left|Down/.test(k) ? v - d : k === 'Home' ? s.dom[0] : k === 'End' ? s.dom[1] : null; if(to == null) return null;
        // stop on the best size once, then the next key goes past it (review 2026-12-18: a value rounded to 4 places sat
        // just under the best radius and every key snapped back to it)
        var on = Math.abs(v - s.best) < s.step / 2;
        if(!on && ((v < s.best && to > s.best) || (v > s.best && to < s.best))) return s.best;
        return Math.max(s.dom[0], Math.min(s.dom[1], +to.toFixed(4))); },
      valuetext: function(){ return cause.text(); },
      tag: function(){ var s = scn(); return s.var + ' = ' + num(st.qd, s.id === 'can' ? 2 : s.step < 1 ? 2 : 0) + ' ' + s.unit; },
      tagSide: function(){ return 'down'; }, chipSide: function(){ return scn().id === 'box' ? 'right' : 'up'; }, bounds: function(){ return G ? [4, 4, G.W - 4, G.H - 4] : null; },
      onStart: function(){ userActs(); player.stop(); },
      onInput: function(v){ st.q = v; glide('qd', v); tourDid('drag'); },
      onEnd: function(){ refLater(); } };
    var Hb = K.handle(layer, bestO);
    function limits(){ hikeO.min = c.dom[0]; hikeO.max = c.dom[1]; hikeO.step = (c.dom[1] - c.dom[0]) / 1000; var s = scn(); bestO.min = s.dom[0]; bestO.max = s.dom[1]; bestO.step = s.step;
      // the kit writes the ARIA range once, at creation (0 to 1): give each knob its real range (review 2026-12-18)
      [[typeof Hk !== 'undefined' && Hk, hikeO], [typeof Hb !== 'undefined' && Hb, bestO]].forEach(function(hp){ var k = hp[0] && hp[0].knob; if(k){ k.setAttribute('aria-valuemin', String(+hp[1].min.toFixed(4))); k.setAttribute('aria-valuemax', String(+hp[1].max.toFixed(4))); } }); }
    /* a drag follows the finger; a key or a tap glides there, walking (so the strips fill on the way) */
    function glide(k, v){
      var dragging = Hk.dragging() || Hb.dragging();
      if(dragging || K.reduced()){ tw = tw.filter(function(t){ return t.k !== k; }); st[k] = v; if(k === 'xd') visit(v); draw(); return; }
      var dist = Math.abs(k === 'xd' ? G.sx(v) - G.sx(st.xd) : G.gx(v) - G.gx(st.qd));
      tween(k, v, Math.max(120, Math.min(600, dist * 2.4)));
    }
    function tween(k, to, dur, done){
      tw = tw.filter(function(t){ return t.k !== k; });
      if(K.reduced() || !dur || st[k] === to){ st[k] = to; if(k === 'xd') visit(to); if(done) done(); draw(); return; }
      tw.push({ k: k, from: st[k], to: to, t0: performance.now(), dur: dur, done: done }); kick();
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
    function frame(now){
      raf = 0; var fin = [];
      tw.forEach(function(t){ var u = Math.min(1, (now - t.t0) / t.dur), v = u >= 1 ? t.to : t.from + (t.to - t.from) * ease(u); st[t.k] = v; if(t.k === 'xd') visit(v); if(u >= 1) fin.push(t); });
      tw = tw.filter(function(t){ return fin.indexOf(t) < 0; });
      draw(); fin.forEach(function(t){ if(t.done) t.done(); });
      if(tw.length) kick(); else refLater();
    }
    function stopTweens(){ tw = []; if(raf){ cancelAnimationFrame(raf); raf = 0; } }
    function draw(){
      if(!G) return;
      if(st.tab === 'read') drawRead(); else drawBest();
      if(cue.active()) cue.place();
    }
    // a tap on the road (tab 1) or the scene (tab 2) brings the knob there and drags on
    scene.addEventListener('pointerdown', function(e){
      if(e.target.closest('.tk2-handle, .tk2-knob, .tk2-in, .tk2-cue, button')) return;
      var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(st.tab === 'read'){ if(y > G.s2b + 4) return; hideCue(true); Hk.grab(e); }
      else { var sc = G.sc; if(x < sc[0] || x > sc[0] + sc[2] || y < sc[1] || y > sc[1] + sc[3]) return; hideCue(true); Hb.grab(e); }
    });

    /* ---------------------------------------------------- Walk across / Try every size */
    var pFrom = 0;
    var walkMid = false;
    function playGet(){ if(st.tab === 'read'){ return c ? (st.xd - c.dom[0]) / (c.dom[1] - c.dom[0]) : 0; } var s = scn(); return (st.qd - s.dom[0]) / (s.dom[1] - s.dom[0]); }
    function playSet(v){
      if(st.tab === 'read'){ var x = c.dom[0] + v * (c.dom[1] - c.dom[0]); st.x = st.xd = x; visit(x); Hk.value(x); }
      else { var s = scn(), q2 = s.dom[0] + v * (s.dom[1] - s.dom[0]); q2 = Math.abs(q2 - s.best) < 1e-9 ? s.best : q2; st.q = st.qd = q2; Hb.value(q2); }
      draw();
    }
    function playStops(){ if(st.tab === 'read') return feats.map(function(f){ return (f.x - c.dom[0]) / (c.dom[1] - c.dom[0]); }); var s = scn(); return [(s.best - s.dom[0]) / (s.dom[1] - s.dom[0])]; }
    function playStart(){
      userActs(); tourDid('walk'); stopTweens();
      // tab 1: a walk starts at the left end of the domain (review 2026-12-18), so the strips are read all the way
      // across; only a walk paused on the way (Pause, nothing moved since) goes on from where it stopped
      if(st.tab === 'read' ? !walkMid || playGet() >= 1 - 1e-9 : playGet() >= 1 - 1e-9){ if(st.tab === 'read'){ st.vis = null; player.reset(); } playSet(0); }
      walkMid = st.tab === 'read';
      if(st.tab === 'read' && window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' });
      return true;
    }
    function playEnd(){ walkMid = false; refLater(); cause.take(st.tab === 'read' ? 'Where f′ > 0 f rises, where f′ changes sign f turns, and where f″ changes sign f bends the other way.' : (scn().goal === 'max' ? 'The best size is where the objective stops rising and starts falling: its derivative is 0.' : 'The best size is where the objective stops falling and starts rising: its derivative is 0.')); say(cause.text() || ''); }

    /* ---------------------------------------------------- tabs, picker, layout */
    function setTab(v){
      stopTweens(); player.stop(); hideCue(false);
      st.tab = v; fillPick();
      player.labels(v === 'read' ? { play: 'Walk across', again: 'Walk again', rest: 'Walk across' } : { play: 'Try every size', again: 'Try again', rest: 'Try every size' });
      Hk.hide(v !== 'read'); Hb.hide(v === 'read');
      layout(true);
      if(v === 'best') foldIn();
      say(cause.text() || '');
    }
    function foldIn(){ if(scn().id !== 'box'){ st.fold = 1; return; } st.fold = K.reduced() ? 1 : 0; if(st.fold < 1) tween('fold', 1, 900); else draw(); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick'); stopTweens(); player.stop();
      var i = +pick.value;
      if(st.tab === 'read'){ loadCurve(i); limits(); Hk.value(st.x); layout(true); fade(); }
      else { st.si = i; var s = scn(); st.q = st.qd = s.start; limits(); Hb.value(st.q); layout(true); foldIn(); fade(); }
      say(cause.text() || '');
    });
    function fade(){ if(!K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); }
    function layout(force){
      if(stage.hidden || !stage.isConnected || !c) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh + st.tab === lastWH && G) return;
      lastWH = W + 'x' + Hh + st.tab;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB){ LB[k].remove(); } LB = {};
      if(st.tab === 'read'){ G = geoRead(W, Hh); drawReadBack(); } else { G = geoBest(W, Hh); drawBestBack(); }
      draw();
      refLater();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- the cue and "Show me how" */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cueO = { key: KEY, text: 'Drag the hiker along the road', side: 'right', at: function(){ if(!G || st.tab !== 'read') return [0, 0]; var px = G.sx(st.xd), py = G.sy(c.f(st.xd)); return cueO.side === 'right' ? [px + 26, py - 18] : [px, py + 56]; } };
    var cue = K.cue(layer, cueO);
    function cueShow(){ if(!G || st.tab !== 'read' || touched) return; cueO.side = G.R - G.sx(st.xd) > 260 ? 'right' : 'below'; cue.show(); }
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    var tour = K.tour({ key: KEY, label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the hiker along the road. Under it the signs of f′ (uphill or downhill) and f″ (bowl or cap) fill in where you have walked.', target: function(){ return Hk.knob; } },
      { id: 'walk', text: 'Walk across stops at each max, min and inflection point and says why it is one.', target: function(){ return player.el; } },
      { id: 'pick', text: 'Pick another curve. Best size (tab 2) finds the best box, fence or can.', target: function(){ return pick; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); if(st.tab !== 'read'){ tabs.value('read'); setTab('read'); } tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'ls-sec ca2-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var h = '<p class="ca2-howref"><button type="button" class="tk2-how">Show me how</button></p>';
      if(st.tab === 'read'){
        var fs = CA.features(c);
        h += '<h3 class="ls-title-l">This curve</h3><p>' + tex('f(x) = ' + c.tex.f) + ' on ' + tex('[' + CA.xs(c.dom[0]) + ', ' + CA.xs(c.dom[1]) + ']') + '</p><p>' + tex("f'(x) = " + c.tex.fp) + '</p><p>' + tex("f''(x) = " + c.tex.fpp) + '</p>' +
          '<h3 class="ls-h">Each feature, justified</h3><ul>' + fs.map(function(f){ return '<li>' + html(f.text) + '</li>'; }).join('') + '</ul>' +
          '<h3 class="ls-h">Sign charts</h3><p>' + A.signFp.map(function(s){ return tex("f' " + (s.s > 0 ? '> 0' : s.s < 0 ? '< 0' : '= 0') + '\\text{ on }(' + CA.xs(s.a) + ', ' + CA.xs(s.b) + ')'); }).join('; ') + '</p><p>' + A.signFpp.map(function(s){ return tex("f'' " + (s.s > 0 ? '> 0' : s.s < 0 ? '< 0' : '= 0') + '\\text{ on }(' + CA.xs(s.a) + ', ' + CA.xs(s.b) + ')'); }).join('; ') + '</p>' +
          '<h3 class="ls-h">Candidates test on the closed interval</h3><table class="ca2-nums"><thead><tr><th>x</th><th>why</th><th>f(x)</th></tr></thead><tbody>' + A.cand.map(function(k){ return '<tr><td>' + tex(CA.xs(k.x)) + '</td><td>' + esc(k.role) + '</td><td class="r">' + esc(num(k.y, 3)) + '</td></tr>'; }).join('') + '</tbody></table>' +
          '<p>Absolute maximum ' + esc(num(A.absMax.y, 3)) + ' at ' + tex('x = ' + CA.xs(A.absMax.x)) + '; absolute minimum ' + esc(num(A.absMin.y, 3)) + ' at ' + tex('x = ' + CA.xs(A.absMin.x)) + ' (compare f at the endpoints and every critical point).</p>' +
          '<h3 class="ls-h">How to read the picture</h3><p>The road is the graph of f. The blue strip is f′: above its line (uphill) f increases, below it (downhill) f decreases. The green strip is f″: above its line (a bowl) f is concave up, below it (a cap) concave down. The signs fill in only where the hiker has walked. A flag marks a relative maximum or minimum: f′ changes sign there. A stone marks a flat spot where f′ = 0 but does not change sign (no extremum). A diamond marks a point of inflection: f″ changes sign there, not merely equals 0. At a cusp f′ does not exist, yet it is still a critical point.</p>' +
          '<h3 class="ls-h">Keys</h3><p class="bt-small">On the hiker: arrows step, Shift or Page Up and Down take bigger steps, Home and End go to the ends; a step never jumps past a feature without stopping on it.</p>';
      } else {
        var s = scn();
        h += '<h3 class="ls-title-l">' + esc(s.name) + '</h3><p>' + tex(s.tex.obj) + '</p><p>' + tex(s.tex.d) + '</p><p>' + html(CA.sceneSentence(s)) + '</p>' +
          '<p>Now: ' + tex(s.var + ' = ' + num(st.qd, 2)) + ', ' + tex(s.sym + ' = ' + num(s.obj(st.qd), 2).replace('−', '-')) + ' ' + esc(s.ounit) + ', ' + tex(s.sym + "' = " + num(s.dobj(st.qd), 2).replace('−', '-')) + '.</p>' +
          '<h3 class="ls-h">How to read the picture</h3><p>Drag the ' + (s.id === 'box' ? 'corner of a cut square' : s.id === 'fence' ? 'far side of the fence' : 'rim of the can') + '. The graph beside it is ' + esc(s.what) + ' against ' + esc(s.label.toLowerCase()) + '; its short line is the tangent: rising where the derivative is positive, falling where it is negative, level where it is 0. Check the ends too: ' + (s.id === 'can' ? 'S grows without bound as r goes to 0 or gets large, so the one critical point is the absolute minimum.' : 'the objective is 0 at both ends, so the one critical point is the absolute maximum.') + '</p>' +
          '<h3 class="ls-h">Keys</h3><p class="bt-small">On the knob: arrows step, Shift takes bigger steps, Home and End go to the ends; a step stops on the best size before passing it.</p>';
      }
      ref.innerHTML = h;
      var b = ref.querySelector('.tk2-how'); if(b) b.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }

    /* ---------------------------------------------------- modes */
    function boot(){
      loadCurve(0); var s0 = scn(); st.q = st.qd = s0.start; limits(); fillPick();
      Hk.value(st.x); Hb.value(st.q); Hb.hide(true);
      var x0 = c.dom[0] + (c.dom[1] - c.dom[0]) * 0.12; st.xd = x0; visit(x0);
      layout(true);
      setTimeout(function(){ layout(true); if(!K.reduced()){ var target = c.dom[0] + (c.dom[1] - c.dom[0]) * 0.3; st.x = target; Hk.value(target); tween('xd', target, 900, function(){ if(st.mode === 'explore' && !tour.active()) cueShow(); }); } else { st.x = st.xd = c.dom[0] + (c.dom[1] - c.dom[0]) * 0.3; visit(st.xd); Hk.value(st.x); draw(); cueShow(); } }, 60);
    }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } stopTweens(); player.stop(); if(st.tab !== 'read'){ tabs.value('read'); setTab('read'); } pick.value = '0'; loadCurve(0); limits(); Hk.value(st.x); visit(st.x); layout(true); }
    function stopAll(){ player.stop(); stopTweens(); tour.stop(); if(cue.active()) cue.hide(false); settle(); }
    function settle(){ st.xd = st.x; st.qd = st.q; st.fold = 1; if(st.tab === 'read') visit(st.xd); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll, redraw: function(){ layout(true); },
      _t: { st: st, G: function(){ return G; }, c: function(){ return c; }, A: function(){ return A; }, feats: function(){ return feats; }, scene: function(){ return scn(); }, S: function(){ return S; }, cause: cause, Hk: Hk, Hb: Hb, player: player,
        curves: curves, scenes: scenes, setTab: function(v){ tabs.value(v); setTab(v); }, setCurve: function(i){ pick.value = String(i); pick.dispatchEvent(new Event('change')); },
        setScene: function(i){ pick.value = String(i); pick.dispatchEvent(new Event('change')); },
        jump: function(x, fresh){ stopTweens(); if(fresh) st.vis = null; st.x = st.xd = x; visit(x); Hk.value(x); draw(); },
        walkAll: function(){ stopTweens(); st.vis = null; visit(c.dom[0]); visit(c.dom[1]); draw(); },
        size: function(v){ stopTweens(); st.q = st.qd = v; st.fold = 1; Hb.value(v); draw(); }, tweening: function(){ return tw.length > 0; }, settle: settle }
    };
  }

  /* ============================================================ mount */
  T.mount('curve-analyzer', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'curve-analyzer', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore(h, data); if(window.LevlToolTest) window.ApCalcCurveAnalyzer = ex._t; },
      quiz: function(h){ quiz(h, data); },
      onShow: function(mode){ if(ex) ex.shown(mode); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* ============================================================ test yourself */
  /* The drill figure's size in its own units: on a phone about the stage's
     size in CSS px, so its labels are drawn near their true size. */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    if(W <= 640) return [340, Math.round(Math.max(260, Math.min(440, Hh * 0.62 - 90)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(220, Math.min(300, Hh - 110)))];
    return [w, h];
  }
  function figSpec(p){
    var f = p.fig, a = f.dom[0], b = f.dom[1], n = 200, ys = [];
    for(var i = 0; i <= n; i++){ var v = f.f(a + (b - a) * i / n); if(isFinite(v)) ys.push(v); }
    var lo = Math.min(0, Math.min.apply(null, ys)), hi = Math.max(0, Math.max.apply(null, ys)), pad = (hi - lo) * 0.12 || 1;
    var cls = f.kind === 'f' || f.kind === 'obj' ? 's1' : f.kind === 'fp' ? 's2' : 's3';
    var yl = { f: 'f(x)', fp: "f′(x)", fpp: "f″(x)", obj: p.scene === 'box' ? 'V(x)' : p.scene === 'fence' ? 'A(x)' : 'S(r)' }[f.kind];
    var sz = figSize(600, 360);
    var spec = { label: f.label + ', for x from ' + CA.n(a, 2) + ' to ' + CA.n(b, 2), width: sz[0], height: sz[1], x: [a, b], y: [lo - pad, hi + pad], xLabel: p.scene === 'can' ? 'r' : 'x', yLabel: yl,
      curves: [{ fn: f.f, domain: [a, b], cls: cls, ends: f.closed ? ['closed', 'closed'] : null }], points: [] };
    if(f.pts){ spec.points = f.pts.map(function(q){ return { at: q, cls: 's2' }; }); spec.yStep = 1; spec.xStep = 1; }
    return spec;
  }
  /* Which steps are places on the figure (ApCalcTools.autoMarks): the
     student's answer is drawn on the graph, dashed, and the right one solid. */
  var MARKS = {
    incdec: { x: { z: 1 }, pick: { inc: 'band' } },
    extrema: { x: { x: 1 }, pick: { other: 'x' } },
    candidates: { y: { max: 1, min: 1 }, pick: { cand: 'x' } },
    concavity: { pick: { where: 'x' } },
    fgraph: { pick: { max: 'x', up: 'band' } },
    optimize: { x: { x: 1, r: 1 }, curve: { obj: 1 }, y: { V: 1, A: 1, S: 1 } }
  };
  var METHOD = {
    z: 'Set f′(x) = 0: each factor of f′ gives a zero. The smaller one is further left on the graph.',
    inc: 'Cut the number line at the zeros of f′, test one x in each piece, and keep the pieces where f′ > 0 (the graph of f′ is above the axis).',
    why: 'A reader wants the function named and its sign or sign change stated, on the interval or at the point.',
    x: 'Find where f′ = 0, then check how the sign of f′ changes there: + to − is a maximum, − to + a minimum.',
    other: 'At that x, read the sign of f′ just left and just right of it. No sign change means no extremum.',
    fp: 'Differentiate term by term with the power rule: x^n becomes n x^(n−1), and a constant becomes 0.',
    cand: 'The candidates are both endpoints and every critical point inside the interval.',
    max: 'Evaluate f at every candidate, then take the largest value (a value of f, not an x).',
    min: 'Evaluate f at every candidate, then take the smallest value (a value of f, not an x).',
    f2: 'Differentiate f′ once more, term by term.',
    where: 'Solve f″(x) = 0, then keep only the zeros where the graph of f″ crosses the axis (changes sign).',
    up: 'f is concave up where f′ is increasing: find the pieces where the graph of f′ rises.',
    infl: 'Count the places where the graph of f′ changes from rising to falling or back.',
    obj: 'Write the quantity from the picture (for a box: length × width × height) in terms of the one variable.',
    r: 'Set the derivative of the objective equal to 0 and solve. Check that the sign changes there.',
    V: 'Put the critical value back into the objective.',
    A: 'Put the critical value back into the objective.',
    S: 'Put the critical value back into the objective.'
  };
  function quiz(host, data){
    var fig = null, kind = '';
    T.drill(host, data, { slug: 'curve-analyzer', noun: 'drill',
      types: CA.KINDS.map(function(k){ return { value: k, label: CA.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: CA.generate, title: function(p){ return p.title; },
      extra: function(el, p, api){
        kind = p.type;
        var box = document.createElement('div'); el.appendChild(box);
        fig = T.markedFigure(box, function(){ return figSpec(p); }, 'ca-figwrap');
        var s = studioNow();
        if(s) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); }, 0);
      },
      // The f′-graph problem's 'max' step asks for a relative maximum (a choice), not the absolute maximum value.
      method: function(s, p){ return s.key === 'x' && p.type === 'optimize' ? 'Set the derivative of the objective equal to 0 and solve, inside the domain.' : s.key === 'max' && s.kind === 'choice' ? 'Look for the x-values where the graph of f′ crosses the axis from above to below: f′ changes from positive to negative there.' : METHOD[s.key]; },
      onTry: function(s, t, api){
        var o = MARKS[kind] || {}; o = Object.assign({ v: api.problem.scene === 'can' ? 'r' : 'x', f: api.problem.fig.f }, o);
        return T.tryOn(function(){ return fig; }, o)(s, t);
      } });
  }
})();
