/* Sinusoid builder (simulator, Premium; docs/apprecalc-spec.md section 6, the Q3 trainer). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.sinusoidBuilder (precalculus/assets/tools/math/sinusoid-builder.js); math text ApPrecalcTex.

   EXPLORE (tools v2, docs/tools-v2-pcalc-sinusoid-builder-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   A periodic situation (a Ferris wheel, the tide at a harbour wall, a weight on a spring, a day of temperatures) is
   drawn beside its graph; on a wide screen both use one vertical scale, so a level line runs from the rider, the water
   or the weight to its point on the graph. The measured values are points on the graph paper. The student's model,
   a·sin(b(t + c)) + d (or cos), is a green curve set by three knobs on the graph: the PEAK (the main control: up and
   down is the height of a peak, so a; sideways is when it comes, so the shift), the MIDLINE (d) and the NEXT PEAK
   (the period, so b = 2π / period). Points the curve passes through turn green; brackets show a and the period; the
   formula above the graph is coloured part by part. The cause line names the last change ("next peak 10 min later →
   period 10 → b = π/5"); when every point is on the curve it becomes the takeaway. "Run the clock" moves the scene
   in time and walks a cursor along the graph. "?" holds how it works, the five key points of one cycle and the keys.

   TEST YOURSELF (the shared drill, unchanged): a formula, a context, the five key points, rate and concavity on an
   interval, a table; exact values. Record ids sinusoid-builder:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Key points & form');
  })();
  if(!T || !M || !M.sinusoidBuilder || M.sinusoidBuilder.stub || !P) return;
  var SB = M.sinusoidBuilder, esc = T.esc, PI = Math.PI, TAU = 2 * PI, NS = 'http://www.w3.org/2000/svg', uid = 0;
  function html(s){ return X ? X.html(s) : s; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function div(cls, kids){ var d = document.createElement('div'); d.className = cls; (kids || []).forEach(function(k){ if(k) d.appendChild(k); }); return d; }
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function txt(x, y, s, cls, anchor, extra){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + cls + '" text-anchor="' + (anchor || 'middle') + '"' + (extra || '') + '>' + s + '</text>'; }
  function niceStep(span, n){ var raw = span / (n || 6), p = Math.pow(10, Math.floor(Math.log10(raw))); var ms = [1, 2, 2.5, 5, 10]; for(var i = 0; i < ms.length; i++) if(raw <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function snapTo(v, st){ return Math.round(v / st) * st; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  var nt = SB.nt;

  /* ======================================================= EXPLORE (tools v2) */
  var NOUN = { ferris: 'the seat', tide: 'the water', spring: 'the weight', temp: 'the temperature' };
  var PURPOSE = 'Fit the curve: midline, amplitude, period and shift come from the data.';

  function explore(host, data){
    var K = window.LevlKit2, id = 'sb' + (++uid);
    var S = { sid: SB.SORDER[0], form: 'sin', a: 10, d: 20, T: 6, tp: 1.5, tc: 0, last: null, took: false, mode: 'explore', ready: false, ver: 0 };
    var G = null, LS = null, raf = 0, BOX = [], STATIC = [], STATICEL = [], measC = {}, meas = null;
    function measTag(host, t){ if(measC[t]) return measC[t]; if(!meas){ meas = el('span', 'tk2-tag'); meas.setAttribute('aria-hidden', 'true'); meas.style.cssText = 'visibility:hidden;left:0;top:0;transform:none;'; host.appendChild(meas); } meas.textContent = t; var r = [meas.offsetWidth || t.length * 7 + 24, meas.offsetHeight || 24]; if(meas.offsetWidth) measC[t] = r; return r; }
    function tagDown(){ return G && G.vy(S.d + S.a) - G.top < 48; }
    function sc(){ return SB.SCENES[S.sid]; }
    function tr(){ return SB.truth(sc().s); }
    function pts(){ return SB.sceneData(sc()); }
    function tMax(){ var s = sc(); return s.table ? s.table[s.table.length - 1] : 2 * s.s.T; }
    function cOf(){ return SB.norm(S.form === 'cos' ? -S.tp : S.T / 4 - S.tp, S.T); }
    function pOf(){ return { a: S.a, d: S.d, T: S.T, c: cOf(), form: S.form }; }
    function tol(){ return 0.03 * (sc().s.max - sc().s.min) + (sc().table ? 0.06 : 0); }
    function fitList(){ return SB.fit(pOf(), pts(), tol()); }
    function reset(sid){
      var s = SB.SCENES[sid], sl = s.sl;
      S.sid = sid; S.a = sl.a[3]; S.d = sl.d[3]; S.T = sl.T[3]; S.tp = S.T / 4 - sl.c[3]; S.form = 'sin'; S.tc = 0; S.last = null; S.took = false;
      while(S.tp < 0) S.tp += S.T;
    }
    reset(S.sid);

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'sb2');
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'sb2-pick'), pick = el('select', 'sb2-sel');
    pickWrap.innerHTML = '<span class="sb2-pick-k">Situation</span>';
    pick.setAttribute('aria-label', 'Situation');
    SB.SORDER.forEach(function(k){ var o = document.createElement('option'); o.value = k; o.textContent = SB.SCENES[k].name; pick.appendChild(o); });
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el('div', 'sb2-scene');
    scene.innerHTML = '<svg class="sb2-bg" aria-hidden="true" xmlns="' + NS + '"><defs></defs><g class="sb2-static"></g></svg>' +
      '<svg class="sb2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><g class="sb2-art"></g><g class="sb2-dyn"></g><g class="sb2-labs"></g></svg>';
    stage.appendChild(scene);
    var svgB = scene.querySelector('.sb2-bg'), svg = scene.querySelector('.sb2-svg'), defs = svgB.querySelector('defs'), gS = svgB.querySelector('.sb2-static');
    var gA = svg.querySelector('.sb2-art'), gD = svg.querySelector('.sb2-dyn'), gL = svg.querySelector('.sb2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'sb2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'sb2-acts');
    var form = el('div', 'sb2-form');
    form.setAttribute('role', 'group'); form.setAttribute('aria-label', 'Write the model with');
    form.innerHTML = '<button type="button" data-f="sin" aria-pressed="true">sin</button><button type="button" data-f="cos" aria-pressed="false">cos</button>';
    var play = K.player({ min: 0, max: 1, speed: 1 / 8, hold: 0,
      labels: { play: 'Run the clock', again: 'Run again', pause: 'Pause', next: 'Next quarter cycle', rest: 'To the end' },
      get: function(){ return S.tc / tMax(); }, set: function(v){ S.tc = v * tMax(); draw(); },
      stops: function(){ var q = sc().s.T / 4, out = []; for(var t = q; t < tMax() - 1e-9; t += q) out.push(t / tMax()); return out; },
      onStart: function(){ hideCue(true); tourDid('run'); },
      onEnd: function(){ say('The clock ran to t = ' + nt(tMax()) + ' ' + sc().tUnit + '.'); } });
    play.el.classList.add('is-sm');
    acts.appendChild(form); acts.appendChild(play.el);
    lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var g = { W: W, H: H }, s = sc(), y0 = s.y[0], y1 = s.y[1];
      g.wide = W / H >= 1.25 && W >= 640;
      g.t1 = tMax();
      if(g.wide){
        g.top = 30; g.bot = H - 46;
        g.k = (g.bot - g.top) / (y1 - y0);
        var need = S.sid === 'ferris' ? 2 * s.s.max * 0 + 2 * (s.s.max - s.s.min) / 2 * g.k + 80 : 0;
        g.sx0 = 12; g.sx1 = g.sx0 + clamp(Math.max(W * 0.27, need), 170, W * 0.42);
        g.gx0 = g.sx1 + 64; g.gx1 = W - 24;
        g.sy = function(v){ return g.bot - (v - y0) * g.k; }; g.vy = g.sy;
        g.stop = g.top - 18; g.sbot = H - 8;
      } else {
        var sh = Math.round(H * 0.38);
        g.stop = 8; g.sbot = sh; g.sx0 = 8; g.sx1 = W - 8;
        g.top = sh + 54; g.bot = H - 40; g.gx0 = 52; g.gx1 = W - 18; g.fy = sh + 17;
        g.k = (g.bot - g.top) / (y1 - y0);
        g.k2 = (sh - 26) / (y1 - y0);
        g.sy = function(v){ return sh - 8 - (v - y0) * g.k2; };
        g.vy = function(v){ return g.bot - (v - y0) * g.k; };
      }
      g.gx = function(t){ return g.gx0 + t / g.t1 * (g.gx1 - g.gx0); };
      g.kx = (g.gx1 - g.gx0) / g.t1;
      g.minT = Math.max(s.sl.T[0], Math.ceil(48 / g.kx / s.sl.T[2]) * s.sl.T[2]);
      return g;
    }

    /* ---------------------------------------------------- the static picture: the panel and the graph paper */
    function drawStatic(){
      var g = G, s = sc(), o = [], y0 = s.y[0], y1 = s.y[1];
      defs.innerHTML = '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sb2s-k0"/><stop offset="1" class="sb2s-k1"/></linearGradient>' +
        '<filter id="' + id + '-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".2"/></filter>' +
        '<linearGradient id="' + id + '-wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sb2s-w0"/><stop offset="1" class="sb2s-w1"/></linearGradient>' +
        '<linearGradient id="' + id + '-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="sb2s-b0"/><stop offset=".45" class="sb2s-b1"/><stop offset="1" class="sb2s-b2"/></linearGradient>';
      o.push('<rect class="sb2-wall" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
      o.push('<rect class="sb2-panel" x="' + r1(g.sx0) + '" y="' + r1(g.stop) + '" width="' + r1(g.sx1 - g.sx0) + '" height="' + r1(g.sbot - g.stop) + '" rx="10" fill="url(#' + id + '-sky)"/>');
      var pT = g.top - 22, pB = g.bot + 40;
      o.push('<g filter="url(#' + id + '-sh)"><rect class="sb2-paper" x="' + r1(g.gx0 - 52) + '" y="' + r1(pT) + '" width="' + r1(g.gx1 - g.gx0 + 66) + '" height="' + r1(pB - pT) + '" rx="6"/></g>');
      var ys = niceStep(y1 - y0, g.wide ? 7 : 5), xs = niceStep(g.t1, g.wide ? 8 : 5);
      for(var v = Math.ceil(y0 / ys) * ys; v <= y1 + 1e-9; v += ys){ o.push('<line class="sb2-grid" x1="' + r1(g.gx0) + '" y1="' + r1(g.vy(v)) + '" x2="' + r1(g.gx1) + '" y2="' + r1(g.vy(v)) + '"/>', txt(g.gx0 - 8, g.vy(v) + 4.5, nt(v), 'sb2-tk', 'end')); }
      for(var t = 0; t <= g.t1 + 1e-9; t += xs){ o.push('<line class="sb2-grid" x1="' + r1(g.gx(t)) + '" y1="' + r1(g.top) + '" x2="' + r1(g.gx(t)) + '" y2="' + r1(g.bot) + '"/>', txt(g.gx(t), g.bot + 18, nt(t), 'sb2-tk')); }
      o.push('<line class="sb2-axis" x1="' + r1(g.gx0) + '" y1="' + r1(g.bot) + '" x2="' + r1(g.gx1 + 6) + '" y2="' + r1(g.bot) + '"/><line class="sb2-axis" x1="' + r1(g.gx0) + '" y1="' + r1(g.top - 6) + '" x2="' + r1(g.gx0) + '" y2="' + r1(g.bot) + '"/>');
      o.push(txt(g.gx1 + 4, g.bot + 34, 't (' + s.tUnit + ')', 'sb2-axl', 'end'), txt(g.gx0 - 46, g.top - 10, s.yName + ' (' + s.yUnit + ')', 'sb2-axl', 'start'));
      gS.innerHTML = o.join('');
      STATIC = [];
      o.forEach(function(sv){ var m = /^<text x="([\d.-]+)" y="([\d.-]+)" class="[^"]*" text-anchor="(\w+)"[^>]*>([^<]*)</.exec(sv); if(!m) return;
        var x = +m[1], y = +m[2], w = wOf(m[4], 13), x0 = m[3] === 'start' ? x : m[3] === 'end' ? x - w : x - w / 2; STATIC.push([x0, y - 13, x0 + w, y + 3]); });
      var tels = gS.querySelectorAll('text'); STATICEL = STATIC.map(function(b, i){ return { b: b, e: tels[i] }; }).filter(function(q){ return q.e; });
      svgB.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H);
      svg.setAttribute('aria-label', s.name + ' beside the graph of ' + s.yWord + ' against time, with the measured values as points and your model as a green curve');
    }

    /* ---------------------------------------------------- labels that keep apart (as in the unit circle) */
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 6 <= c[0] || c[2] + 6 <= b[0] || b[3] + 6 <= c[1] || c[3] + 6 <= b[1]); }); }
    function inside(b){ return b[0] >= 3 && b[1] >= 3 && b[2] <= G.W - 3 && b[3] <= G.H - 3; }
    function wOf(s, fs){ return String(s).length * fs * 0.62 + 4; }
    function lab(o, s, cls, cands, fs, pill, must, inner){
      var w = wOf(s, fs) + (pill ? 14 : 0), h = fs + (pill ? 9 : 4), pick = null;
      for(var i = 0; i < cands.length && !pick; i++){
        var c = cands[i], x0 = c[2] === 'start' ? c[0] : c[2] === 'end' ? c[0] - w : c[0] - w / 2, b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(inside(b) && !hits(b)) pick = b;
      }
      if(!pick && must){ var c0 = cands[0];
        for(var rr = 14; rr <= 230 && !pick; rr += 12) for(var k = 0; k < 16 && !pick; k++){ var xa = c0[0] + rr * Math.cos(k * PI / 8), ya = c0[1] + rr * Math.sin(k * PI / 8), xb = c0[2] === 'start' ? xa : c0[2] === 'end' ? xa - w : xa - w / 2, bb = [xb, ya - h / 2, xb + w, ya + h / 2]; if(inside(bb) && !hits(bb)) pick = bb; } }
      if(!pick){ if(!must) return null; var x1 = clamp(cands[0][0] - w / 2, 3, G.W - 3 - w), y1 = clamp(cands[0][1] - h / 2, 3, G.H - 3 - h); pick = [x1, y1, x1 + w, y1 + h]; }
      BOX.push(pick);
      o.push('<g class="sb2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(pick[0]) + '" y="' + r1(pick[1]) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' : '') +
        '<text x="' + r1((pick[0] + pick[2]) / 2) + '" y="' + r1((pick[1] + pick[3]) / 2 + fs * 0.36) + '" class="sb2-lt" text-anchor="middle">' + (inner || esc(s)) + '</text></g>');
      return pick;
    }

    /* ---------------------------------------------------- the scene at the clock's time */
    function art(t){
      var g = G, s = sc(), st = s.s, Tr = tr(), v = Tr.f(t), o = [], x0 = g.sx0, x1 = g.sx1, xm = (x0 + x1) / 2, sy = g.sy, mk = [], kk = g.wide ? g.k : g.k2, at = null;
      var tick = function(x, y, label, anchor){ mk.push(txt(x, y, label, 'sb2-mk', anchor || 'start')); };
      if(S.sid === 'ferris'){
        var base = sy(0), cy = sy(Tr.D), R = Tr.A * kk, phi = Tr.b * (t - Tr.tUp);
        o.push('<rect class="sb2-grass" x="' + r1(x0) + '" y="' + r1(base) + '" width="' + r1(x1 - x0) + '" height="' + r1(Math.max(0, g.sbot - base)) + '"/>');
        o.push('<path class="sb2-leg" d="M' + r1(xm - R * 0.7) + ' ' + r1(base) + ' L' + r1(xm) + ' ' + r1(cy) + ' L' + r1(xm + R * 0.7) + ' ' + r1(base) + '"/>');
        o.push('<rect class="sb2-plat" x="' + r1(xm - 30) + '" y="' + r1(sy(st.min) + 10) + '" width="60" height="' + r1(Math.max(2, base - sy(st.min) - 10)) + '"/>');
        var sp = '';
        for(var i = 0; i < 16; i++){ var a = phi + i * PI / 8; sp += 'M' + r1(xm) + ' ' + r1(cy) + ' L' + r1(xm + R * Math.cos(a)) + ' ' + r1(cy - R * Math.sin(a)) + ' '; }
        o.push('<path class="sb2-spoke" d="' + sp + '"/><circle class="sb2-rim" cx="' + r1(xm) + '" cy="' + r1(cy) + '" r="' + r1(R) + '"/><circle class="sb2-rim2" cx="' + r1(xm) + '" cy="' + r1(cy) + '" r="' + r1(R * 0.94) + '"/>');
        for(var j = 7; j >= 0; j--){ var aj = phi + j * PI / 4, ex = xm + R * Math.cos(aj), ey = cy - R * Math.sin(aj);
          o.push('<line class="sb2-hang" x1="' + r1(ex) + '" y1="' + r1(ey) + '" x2="' + r1(ex) + '" y2="' + r1(ey + 6) + '"/><rect class="sb2-cab' + (j ? '' : ' is-me') + '" x="' + r1(ex - 9) + '" y="' + r1(ey + 5) + '" width="18" height="14" rx="4"/>');
          if(!j){ o.push('<circle class="sb2-head" cx="' + r1(ex) + '" cy="' + r1(ey + 9) + '" r="3.2"/>'); at = [ex, ey]; } }
        o.push('<circle class="sb2-hub" cx="' + r1(xm) + '" cy="' + r1(cy) + '" r="6"/>');
        o.push('<circle class="sb2-seat" cx="' + r1(at[0]) + '" cy="' + r1(at[1]) + '" r="4.5"/>');
        // a height pole at the left of the panel
        var px = x0 + 14; o.push('<line class="sb2-pole" x1="' + px + '" y1="' + r1(base) + '" x2="' + px + '" y2="' + r1(sy(s.y[1])) + '"/>');
        for(var hv = 0; hv <= s.y[1]; hv += 10){ o.push('<line class="sb2-pk" x1="' + px + '" y1="' + r1(sy(hv)) + '" x2="' + (px + 6) + '" y2="' + r1(sy(hv)) + '"/>'); tick(px + 9, sy(hv) + 4, hv + ' m'); }
      } else if(S.sid === 'tide'){
        var bed = sy(0), wy = sy(v), wx0 = x0 + 46;
        o.push('<rect class="sb2-sand" x="' + r1(x0) + '" y="' + r1(bed) + '" width="' + r1(x1 - x0) + '" height="' + r1(Math.max(0, g.sbot - bed)) + '"/>');
        var d = 'M' + r1(wx0) + ' ' + r1(bed) + ' L' + r1(wx0) + ' ' + r1(wy);
        for(var q = 0; q <= 30; q++){ var xx = wx0 + (x1 - wx0) * q / 30; d += ' L' + r1(xx) + ' ' + r1(wy + 2.2 * Math.sin(q * 1.1 + t * 3)); }
        o.push('<path d="' + d + ' L' + r1(x1) + ' ' + r1(bed) + ' Z" fill="url(#' + id + '-wat)" class="sb2-water"/>');
        // the harbour wall of stone blocks, with a depth gauge painted on it
        o.push('<rect class="sb2-wallst" x="' + r1(x0) + '" y="' + r1(sy(s.y[1])) + '" width="46" height="' + r1(bed - sy(s.y[1]) + 4) + '"/>');
        var bh = Math.max(12, kk * 1.2), row = 0;
        for(var yb = bed; yb > sy(s.y[1]); yb -= bh, row++) o.push('<line class="sb2-joint" x1="' + r1(x0) + '" y1="' + r1(yb) + '" x2="' + r1(x0 + 46) + '" y2="' + r1(yb) + '"/><line class="sb2-joint" x1="' + r1(x0 + (row % 2 ? 15 : 31)) + '" y1="' + r1(yb) + '" x2="' + r1(x0 + (row % 2 ? 15 : 31)) + '" y2="' + r1(yb - bh) + '"/>');
        for(var dv = 0; dv <= s.y[1]; dv += 2){ o.push('<line class="sb2-pk is-paint" x1="' + r1(x0 + 34) + '" y1="' + r1(sy(dv)) + '" x2="' + r1(x0 + 46) + '" y2="' + r1(sy(dv)) + '"/>'); tick(x0 + 31, sy(dv) + 4, dv + ' ft', 'end'); }
        var bx = clamp(xm + 24, wx0 + 40, x1 - 40), ry = Math.max(sy(s.y[1]) + 10, wy - 34);
        o.push('<path class="sb2-boat" d="M' + r1(bx - 30) + ' ' + r1(wy - 7) + ' L' + r1(bx + 30) + ' ' + r1(wy - 7) + ' L' + r1(bx + 21) + ' ' + r1(wy + 5) + ' L' + r1(bx - 21) + ' ' + r1(wy + 5) + ' Z"/><line class="sb2-mast" x1="' + r1(bx) + '" y1="' + r1(wy - 7) + '" x2="' + r1(bx) + '" y2="' + r1(wy - 40) + '"/><path class="sb2-sail" d="M' + r1(bx + 2) + ' ' + r1(wy - 38) + ' L' + r1(bx + 22) + ' ' + r1(wy - 11) + ' L' + r1(bx + 2) + ' ' + r1(wy - 11) + ' Z"/>');
        o.push('<path class="sb2-rope" d="M' + r1(x0 + 46) + ' ' + r1(ry) + ' Q' + r1((x0 + 46 + bx - 30) / 2) + ' ' + r1(wy + 4) + ' ' + r1(bx - 28) + ' ' + r1(wy - 6) + '"/>');
        o.push('<circle class="sb2-seat" cx="' + r1(wx0 + 6) + '" cy="' + r1(wy) + '" r="4.5"/>'); at = [wx0 + 6, wy];
      } else if(S.sid === 'spring'){
        var top = g.stop + 14, my = sy(v), hh = Math.max(16, Math.min(28, 4 * kk)), fl = sy(0);
        o.push('<rect class="sb2-beam" x="' + r1(xm - 70) + '" y="' + r1(top - 10) + '" width="140" height="12" rx="2"/>');
        o.push('<rect class="sb2-floor" x="' + r1(x0) + '" y="' + r1(fl) + '" width="' + r1(x1 - x0) + '" height="' + r1(Math.max(0, g.sbot - fl)) + '"/>');
        var s0 = top + 2, s1 = Math.max(top + 8, my - hh / 2 - 4), n = 18, zz = 'M' + r1(xm) + ' ' + r1(s0);
        for(var z = 1; z < n; z++) zz += ' L' + r1(xm + (z % 2 ? 13 : -13)) + ' ' + r1(s0 + (s1 - s0) * z / n);
        zz += ' L' + r1(xm) + ' ' + r1(s1);
        o.push('<path class="sb2-coil-s" d="' + zz + '"/><path class="sb2-coil" d="' + zz + '"/><line class="sb2-hang" x1="' + r1(xm) + '" y1="' + r1(s1) + '" x2="' + r1(xm) + '" y2="' + r1(my - hh / 2) + '"/>');
        o.push('<rect x="' + r1(xm - 22) + '" y="' + r1(my - hh / 2) + '" width="44" height="' + r1(hh) + '" rx="5" fill="url(#' + id + '-brass)" class="sb2-mass"/>');
        o.push('<circle class="sb2-seat" cx="' + r1(xm + 26) + '" cy="' + r1(my) + '" r="4.5"/>'); at = [xm + 26, my];
        var rx = x0 + 14; o.push('<rect class="sb2-ruler" x="' + rx + '" y="' + r1(sy(s.y[1])) + '" width="14" height="' + r1(fl - sy(s.y[1])) + '"/>');
        for(var cv = 0; cv <= s.y[1]; cv += 5){ o.push('<line class="sb2-pk" x1="' + (rx + 14) + '" y1="' + r1(sy(cv)) + '" x2="' + (rx + (cv % 10 ? 8 : 4)) + '" y2="' + r1(sy(cv)) + '"/>'); if(cv % 10 === 0) tick(rx + 18, sy(cv) + 4, cv + ' cm'); }
      } else {
        var hr = ((t % 24) + 24) % 24, day = hr >= 6 && hr < 18, ang = PI * ((hr - 6) / 12), cx0 = xm + 26;
        o.push('<rect class="sb2-night" x="' + r1(x0) + '" y="' + r1(g.stop) + '" width="' + r1(x1 - x0) + '" height="' + r1(g.sbot - g.stop) + '" rx="10" opacity="' + (day ? 0 : 0.55) + '"/>');
        // the sun's path is an arc as tall as the panel allows (at 2 pm it is still high), not a circle squashed to the width
        var arcR = (x1 - x0) * 0.36, arcH = Math.max(arcR, (g.sbot - g.stop) * 0.72), sx = cx0 - arcR * Math.cos(day ? ang : ang - PI), syy = g.sbot - 14 - arcH * Math.abs(Math.sin(day ? ang : ang - PI));
        o.push(day ? '<circle class="sb2-sun" cx="' + r1(sx) + '" cy="' + r1(syy) + '" r="11"/>' : '<circle class="sb2-moon" cx="' + r1(sx) + '" cy="' + r1(syy) + '" r="9"/>');
        var tx = x0 + 34, ty0 = sy(s.y[0]), ty1 = sy(s.y[1]), ly = sy(v);
        o.push('<rect class="sb2-tube" x="' + r1(tx - 9) + '" y="' + r1(ty1 - 6) + '" width="18" height="' + r1(ty0 - ty1 + 10) + '" rx="9"/>');
        o.push('<rect class="sb2-fluid" x="' + r1(tx - 4.5) + '" y="' + r1(ly) + '" width="9" height="' + r1(ty0 - ly + 10) + '" rx="4"/><circle class="sb2-bulb" cx="' + r1(tx) + '" cy="' + r1(ty0 + 12) + '" r="13"/>');
        for(var tv = Math.ceil(s.y[0] / 4) * 4; tv <= s.y[1]; tv += 4){ o.push('<line class="sb2-pk" x1="' + r1(tx + 10) + '" y1="' + r1(sy(tv)) + '" x2="' + r1(tx + 17) + '" y2="' + r1(sy(tv)) + '"/>'); tick(tx + 20, sy(tv) + 4, tv + '°'); }
        o.push('<circle class="sb2-seat" cx="' + r1(tx) + '" cy="' + r1(ly) + '" r="4.5"/>'); at = [tx, ly];
        // the clock shows minutes, so it reads the cursor's time (t = 14.4 is 14:24)
        var mins = Math.round(hr * 60) % 1440, hh2 = Math.floor(mins / 60), mm2 = mins % 60;
        mk.push(txt(x1 - 10, g.stop + 18, (hh2 < 10 ? '0' : '') + hh2 + ':' + (mm2 < 10 ? '0' : '') + mm2, 'sb2-clock', 'end'));
      }
      return { svg: o.join('') + mk.join(''), at: at, marks: mk };
    }

    /* ---------------------------------------------------- the knobs on the graph */
    var sl = function(k){ return sc().sl[k]; };
    function inWin(){ var t1 = G.t1; S.T = clamp(S.T, G.minT, Math.max(G.minT, t1)); S.tp = clamp(S.tp, 0, Math.max(0, t1 - S.T)); }
    function cap(){ var s = sc(); S.a = clamp(S.a, sl('a')[2], s.y[1] - s.y[0]); S.d = clamp(S.d, s.y[0], s.y[1] - S.a); }
    var pk = K.handle(layer, { key: 'apprecalc-sinusoid-builder-fit', chip: true,
      label: 'Peak of your curve: drag it. Up and down sets how far a peak rises above the midline (the amplitude a); sideways sets when the peak comes (the shift). Arrow keys move it.',
      value: 0, step: 1,
      at: function(){ return G ? [G.gx(S.tp), G.vy(S.d + S.a)] : null; },
      pick: function(x, y){
        var s = sc(), h = s.y[0] + (G.bot - y) / G.k;
        S.a = snapTo(clamp(h, S.d + sl('a')[2], s.y[1]) - S.d, sl('a')[2]); S.tp = snapTo((x - G.gx0) / G.kx, sl('c')[2]); inWin(); cap(); S.last = 'pk';
        return ++S.ver;
      },
      keys: function(v, k, shift){
        var st = shift ? 4 : 1;
        if(k === 'ArrowUp') S.a += sl('a')[2] * st; else if(k === 'ArrowDown') S.a -= sl('a')[2] * st;
        else if(k === 'ArrowRight') S.tp += sl('c')[2] * st; else if(k === 'ArrowLeft') S.tp -= sl('c')[2] * st; else return null;
        inWin(); cap(); S.last = 'pk'; return ++S.ver;
      },
      valuetext: function(){ return 'Peak at t = ' + nt(S.tp) + ', ' + sc().yName + ' = ' + nt(S.d + S.a) + ': amplitude ' + nt(S.a) + '. ' + fitWords(); },
      tag: function(){ return 'peak (' + nt(S.tp) + ', ' + nt(S.d + S.a) + ')'; },
      tagSide: function(){ return tagDown() ? 'down' : 'up'; },
      bounds: function(){ return G ? [G.gx0 - 40, 0, G.gx1 + 14, G.H] : null; },
      onStart: function(){ touched('pk'); }, onInput: changed, onEnd: function(){ say(fitWords()); }
    });
    var nx = K.handle(layer, { key: 'apprecalc-sinusoid-builder-next', quiet: true, chip: false,
      label: 'Next peak: drag it sideways to set the period, the time for one full cycle. Arrow keys move it.',
      value: 0, step: 1,
      at: function(){ return G ? [G.gx(S.tp + S.T), G.vy(S.d + S.a)] : null; },
      pick: function(x){ S.T = snapTo((x - G.gx0) / G.kx - S.tp, sl('T')[2]); inWin(); S.last = 'nx'; return ++S.ver; },
      keys: function(v, k, shift){ var st = shift ? 4 : 1; if(k === 'ArrowRight' || k === 'ArrowUp') S.T += sl('T')[2] * st; else if(k === 'ArrowLeft' || k === 'ArrowDown') S.T -= sl('T')[2] * st; else return null; inWin(); S.last = 'nx'; return ++S.ver; },
      valuetext: function(){ return 'Next peak at t = ' + nt(S.tp + S.T) + ': period ' + nt(S.T) + ' ' + sc().tUnit + '. ' + fitWords(); },
      onStart: function(){ touched('nx'); }, onInput: changed, onEnd: function(){ say(fitWords()); }
    });
    var md = K.handle(layer, { key: 'apprecalc-sinusoid-builder-mid', quiet: true, chip: false,
      label: 'Midline: drag it up or down to set d, halfway between the highest and lowest values. Arrow keys move it.',
      value: 0, step: 1,
      at: function(){ return G ? [G.gx(midT()), G.vy(S.d)] : null; },
      pick: function(x, y){ var s = sc(); S.d = snapTo(s.y[0] + (G.bot - y) / G.k, sl('d')[2]); cap(); S.last = 'md'; return ++S.ver; },
      keys: function(v, k, shift){ var st = shift ? 4 : 1; if(k === 'ArrowUp' || k === 'ArrowRight') S.d += sl('d')[2] * st; else if(k === 'ArrowDown' || k === 'ArrowLeft') S.d -= sl('d')[2] * st; else return null; cap(); S.last = 'md'; return ++S.ver; },
      valuetext: function(){ return 'Midline ' + sc().yName + ' = ' + nt(S.d) + '. ' + fitWords(); },
      onStart: function(){ touched('md'); }, onInput: changed, onEnd: function(){ say(fitWords()); }
    });
    pk.el.classList.add('sb2-pk-h'); nx.el.classList.add('sb2-nx-h'); md.el.classList.add('sb2-md-h');
    /* the midline knob sits on the midline halfway between the two peaks (under the trough) */
    function midT(){
      // under the trough when there is room; else the nearest spot on the midline at least 52 px from both peaks
      if(!G) return S.tp + S.T / 2;
      var yP = G.vy(S.d + S.a), yM = G.vy(S.d), far = function(t){ var x = G.gx(t); return t >= 0 && t <= G.t1 && Math.hypot(x - G.gx(S.tp), yM - yP) >= 52 && Math.hypot(x - G.gx(S.tp + S.T), yM - yP) >= 52; };
      var c = [S.tp + S.T / 2, S.tp + 1.5 * S.T, S.tp - S.T / 2, S.tp + 2.5 * S.T];
      for(var i = 0; i < c.length; i++) if(far(c[i])) return c[i];
      for(var k = 0; k <= 40; k++){ var t = S.tp + S.T + (k + 1) * 52 / G.kx; if(far(t)) return t; t = S.tp - (k + 1) * 52 / G.kx; if(far(t)) return t; }
      return S.tp + S.T / 2;
    }
    function fitWords(){ var f = fitList(), n = f.filter(Boolean).length; return n + ' of ' + f.length + ' points on your curve.'; }
    function touched(w){ hideCue(true); tourDid(w); if(play.playing()) play.stop(); }
    function placeAll(){ pk.place(); nx.place(); md.place(); }
    function changed(){ S.took = false; placeAll(); draw(); }

    /* ---------------------------------------------------- draw */
    function formulaParts(){
      var p = pOf(), b = SB.piText(TAU / p.T), c = p.c, cs = Math.abs(c) < 1e-9 ? '' : c > 0 ? ' + ' + nt(c) : ' − ' + nt(-c);
      return [{ t: sc().yName + '(t) = ', r: 'ink' }, { t: nt(p.a), r: 'a' }, { t: ' ' + p.form + '(', r: 'ink' }, { t: b, r: 'T' }, { t: cs ? '(t' : ' t', r: 'ink' }, { t: cs, r: 'c' }, { t: cs ? '))' : ')', r: 'ink' }, { t: ' + ', r: 'ink' }, { t: nt(p.d), r: 'd' }];
    }
    function formulaText(){ return formulaParts().map(function(x){ return x.t; }).join(''); }
    function draw(){
      if(!G) return;
      var g = G, s = sc(), p = pOf(), f = SB.model(p), o = [], lo = [], P0 = pts(), ok = SB.fit(p, P0, tol()), Tr = tr();
      BOX = STATIC.slice();
      // the scene
      var A = art(S.tc);
      gA.innerHTML = A.svg;
      A.marks.forEach(function(m){ var mm = /x="([\d.-]+)" y="([\d.-]+)" class="[^"]*" text-anchor="(\w+)">([^<]*)</.exec(m); if(!mm) return; var w = wOf(mm[4], 12), x0 = mm[3] === 'start' ? +mm[1] : mm[3] === 'end' ? +mm[1] - w : +mm[1] - w / 2; BOX.push([x0, +mm[2] - 12, x0 + w, +mm[2] + 3]); });
      // the brackets and the midline
      var yP = g.vy(S.d + S.a), yM = g.vy(S.d), xP = g.gx(S.tp), xN = g.gx(S.tp + S.T);
      o.push('<line class="sb2-mid" x1="' + r1(g.gx0) + '" y1="' + r1(yM) + '" x2="' + r1(g.gx1) + '" y2="' + r1(yM) + '"/>');
      var bx = xP - 18;
      o.push('<path class="sb2-brk is-a" d="M' + r1(bx + 6) + ' ' + r1(yM) + ' H' + r1(bx) + ' V' + r1(yP) + ' H' + r1(bx + 6) + '"/>');
      var by = yP - 16;
      o.push('<path class="sb2-brk is-T" d="M' + r1(xP) + ' ' + r1(by + 6) + ' V' + r1(by) + ' H' + r1(xN) + ' V' + r1(by + 6) + '"/>');
      // the student's curve over the data
      var d = '';
      for(var i = 0; i <= 320; i++){ var t = g.t1 * i / 320, v = f(t), yy = clamp(g.vy(v), g.top - 14, g.bot + 14); d += (i ? 'L' : 'M') + r1(g.gx(t)) + ' ' + r1(yy); }
      o.push('<path class="sb2-curve-s" d="' + d + '"/><path class="sb2-curve" d="' + d + '"/>');
      P0.forEach(function(q, j){ o.push('<circle class="sb2-pt' + (ok[j] ? ' is-ok' : '') + '" cx="' + r1(g.gx(q.t)) + '" cy="' + r1(g.vy(q.y)) + '" r="' + (ok[j] ? 6.5 : 5.5) + '"/>'); BOX.push([g.gx(q.t) - 3, g.vy(q.y) - 3, g.gx(q.t) + 3, g.vy(q.y) + 3]); });
      // the clock's cursor: the real value and your model's value at that time
      var xc = g.gx(S.tc), vt = Tr.f(S.tc), vm = f(S.tc);
      o.push('<line class="sb2-cur" x1="' + r1(xc) + '" y1="' + r1(g.top - 6) + '" x2="' + r1(xc) + '" y2="' + r1(g.bot) + '"/>');
      if(Math.abs(g.vy(vt) - g.vy(vm)) > 3) o.push('<line class="sb2-gap" x1="' + r1(xc) + '" y1="' + r1(g.vy(vt)) + '" x2="' + r1(xc) + '" y2="' + r1(clamp(g.vy(vm), g.top - 14, g.bot + 14)) + '"/>');
      o.push('<circle class="sb2-now" cx="' + r1(xc) + '" cy="' + r1(g.vy(vt)) + '" r="5"/>');
      if(g.wide && A.at) o.push('<line class="sb2-level" x1="' + r1(A.at[0] + 6) + '" y1="' + r1(A.at[1]) + '" x2="' + r1(xc - 6) + '" y2="' + r1(g.vy(vt)) + '"/>');
      gD.innerHTML = o.join('');
      // knob and tag obstacles
      var cover = [[xP, yP], [xN, yP], [g.gx(midT()), yM]].map(function(q){ return [q[0] - 26, q[1] - 26, q[0] + 26, q[1] + 26]; });
      var ms = measTag(pk.el, 'peak (' + nt(S.tp) + ', ' + nt(S.d + S.a) + ')'), down = tagDown(), tx0 = clamp(xP - ms[0] / 2, g.gx0 - 40, g.gx1 + 14 - ms[0]);
      cover.push([tx0 - 3, down ? yP + 23 : yP - 29 - ms[1], tx0 + ms[0] + 3, down ? yP + 29 + ms[1] : yP - 23]);
      // a painted number under a knob or the tag steps aside (hidden while covered; the others stay)
      STATICEL.forEach(function(q){ var hid = cover.some(function(c){ return !(q.b[2] + 6 <= c[0] || c[2] + 6 <= q.b[0] || q.b[3] + 6 <= c[1] || c[3] + 6 <= q.b[1]); }); q.e.style.visibility = hid ? 'hidden' : ''; if(hid) BOX.splice(BOX.indexOf(q.b), 1); });
      BOX = BOX.concat(cover);
      if(cue.active()){ var cr = layer.el.querySelector('.tk2-cue'); if(cr){ var R0 = cr.getBoundingClientRect(), SR = scene.getBoundingClientRect(), kq = (SR.width / g.W) || 1; BOX.push([(R0.left - SR.left) / kq - 3, (R0.top - SR.top) / kq - 3, (R0.right - SR.left) / kq + 3, (R0.bottom - SR.top) / kq + 3]); } }
      // labels, most important first
      var fp = formulaParts(), inner = fp.map(function(x){ return '<tspan class="sb2-f-' + x.r + '">' + esc(x.t) + '</tspan>'; }).join('');
      lab(lo, formulaText(), 'is-f', (g.wide ? [] : [[g.W / 2, g.fy, 'middle']]).concat([[g.gx0 + 10, g.top + 4, 'start'], [g.gx1 - 6, g.top + 4, 'end'], [g.gx0 + 10, g.bot - 14, 'start'], [g.gx1 - 6, g.bot - 14, 'end']]), g.W < 420 ? 12 : 13.5, true, true, inner);
      lab(lo, 'a = ' + nt(S.a), 'is-a', [[bx - 6, (yP + yM) / 2, 'end'], [bx + 8, (yP + yM) / 2, 'start'], [bx - 6, (yP + yM) / 2 + 18, 'end'], [bx - 6, (yP + yM) / 2 - 18, 'end']], 13, true, true);
      lab(lo, 'period ' + nt(S.T), 'is-T', [[(xP + xN) / 2, by - 12, 'middle'], [(xP + xN) / 2, by - 30, 'middle'], [(xP + xN) / 2, by + 26, 'middle']], 13, true, true);
      lab(lo, 'midline ' + s.yName + ' = ' + nt(S.d), 'is-d', [[g.gx1 - 6, yM - 12, 'end'], [g.gx1 - 6, yM + 14, 'end'], [g.gx0 + 10, yM - 12, 'start'], [g.gx0 + 10, yM + 14, 'start']], 12.5, false, true);
      var nOk = ok.filter(Boolean).length;
      lab(lo, nOk + ' of ' + ok.length + ' points on your curve', nOk === ok.length ? 'is-ok' : 'is-n', [[g.gx1 - 6, g.bot - 12, 'end'], [g.gx1 - 6, g.top + 26, 'end'], [g.gx0 + 10, g.bot - 12, 'start']], 12.5, false, false);
      gL.innerHTML = lo.join('');
      paintCause(ok);
    }
    function paintCause(ok){
      var n = ok.filter(Boolean).length, s = sc(), u = s.tUnit, y = s.yUnit, pre = n + ' of ' + ok.length + ' points fit:';
      if(n === ok.length){ if(!S.took){ S.took = true; cause.take(formulaText() + ' fits every point: midline ' + nt(S.d) + ', amplitude ' + nt(S.a) + ', period ' + nt(S.T) + '.'); say('Every point is on your curve.'); } return; }
      S.took = false;
      if(S.last === 'nx') cause.set([{ t: 'next peak ' + nt(S.T) + ' ' + u + ' later', role: 'T' }, { t: 'period ' + nt(S.T), role: 'T' }, { t: 'b = 2π/' + nt(S.T) + (SB.piForm(TAU / S.T) && SB.piText(TAU / S.T) !== '2π/' + nt(S.T) ? ' = ' + SB.piText(TAU / S.T) : ''), role: 'T' }], pre);
      else if(S.last === 'md') cause.set([{ t: 'midline at ' + nt(S.d) + ' ' + y, role: 'd' }, { t: 'd = ' + nt(S.d), role: 'd' }], pre);
      else if(S.last === 'pk'){ var c = cOf(); cause.set([{ t: 'peak ' + nt(S.a) + ' ' + y + ' above the midline', role: 'a' }, { t: 'a = ' + nt(S.a), role: 'a' }, { t: 'peak at t = ' + nt(S.tp), role: 'c', join: '+' }, { t: 'c = ' + nt(c), role: 'c' }], pre); }
      else cause.set([{ t: 'drag the peak onto the highest points', role: 'ink' }], pre);
    }

    /* ---------------------------------------------------- the situation picker and the form */
    pick.addEventListener('change', function(){
      if(play.playing()) play.stop();
      hideCue(true);
      reset(pick.value); S.last = 'sit';
      G = geo(G.W, G.H); inWin(); cap(); drawStatic(); placeAll(); draw(); flash();
      say(sc().name + '. ' + sc().story + ' ' + fitWords());
      refHtml();
    });
    form.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b || b.getAttribute('data-f') === S.form) return;
      S.form = b.getAttribute('data-f');
      form.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      S.took = false; S.last = 'form'; draw(); flash();
      cause.set([{ t: 'same curve', role: 'ink' }, { t: 'written with ' + S.form, role: 'c' }, { t: 'c = ' + nt(cOf()), role: 'c' }]);
      say('Written with ' + S.form + ': ' + formulaText());
    });
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var cue = K.cue(layer, { key: 'apprecalc-sinusoid-builder', text: 'Drag the peak onto the highest points',
      at: function(){ return G ? [G.gx(S.tp), G.vy(S.d + S.a) + 30] : [0, 0]; }, side: 'below' });
    function hideCue(u){ if(cue.active()){ cue.hide(u); nx.hide(false); md.hide(false); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ nx.hide(true); md.hide(true); cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-sinusoid-builder', label: 'Show me how', steps: [
      { id: 'pk', text: 'Drag the peak onto the highest points: up and down is the amplitude, sideways the shift.', target: function(){ return pk.knob; } },
      { id: 'nx', text: 'Drag the next peak to the next highest point: that time is the period.', target: function(){ return nx.knob; } },
      { id: 'md', text: 'Drag the midline halfway between the highest and lowest values.', target: function(){ return md.knob; } },
      { id: 'run', text: 'Run the clock: the scene moves in time and the cursor walks the graph.', target: function(){ return play.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'sb2-ref');
    function refHtml(){
      var s = sc(), Tr = tr(), kp = SB.keyPoints({ a: Tr.A, d: Tr.D, T: s.s.T, c: Tr.sinC, form: 'sin' }, 0);
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>The situation</h3><p>' + esc(s.story) + '</p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How a sinusoid is built') + '</h3>' + (data.howItWorks || '') +
        '<h3>The five key points of one cycle (the real situation)</h3><table class="sb2-tbl"><thead><tr><th scope="col">t (' + esc(s.tUnit) + ')</th><th scope="col">' + esc(s.yName) + ' (' + esc(s.yUnit) + ')</th><th scope="col">where</th></tr></thead><tbody>' +
        kp.map(function(q){ var lv = Math.abs(q.y - Tr.D - Tr.A) < 1e-6 ? 'maximum' : Math.abs(q.y - Tr.D + Tr.A) < 1e-6 ? 'minimum' : 'midline'; return '<tr><td>' + nt(q.t) + '</td><td>' + nt(q.y) + '</td><td>' + lv + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p>They are a quarter period apart. Sine starts on the midline going up; cosine starts at a maximum. The same curve can be written either way: only the shift c changes (the sin and cos buttons).</p>' +
        '<h3>Keys</h3><ul><li>Peak: arrows up and down change a, left and right move the peak in time (Shift: four steps).</li><li>Next peak: arrows change the period.</li><li>Midline: arrows change d.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      G = geo(W, H); lastWH = W + 'x' + H;
      inWin(); cap(); drawStatic(); placeAll(); draw(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(scene); }
    else window.addEventListener('resize', layout);
    function boot(){
      S.ready = true; head.purpose(PURPOSE); refHtml(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ measC = {}; lastWH = ''; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(play.playing()) play.stop(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); },
      // for the sweep only: window.ApPrecalcSinusoidBuilder is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, midT: midT, SB: SB, pOf: pOf, fitList: fitList, formulaText: formulaText, tr: tr, cause: cause,
        set: function(o){ if(o.sid && o.sid !== S.sid){ pick.value = o.sid; pick.dispatchEvent(new Event('change')); } ['a', 'd', 'T', 'tp', 'tc', 'form', 'last'].forEach(function(k){ if(o[k] != null) S[k] = o[k]; }); inWin(); cap();
          form.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-f') === S.form)); }); S.took = false; placeAll(); draw(); },
        box: function(){ return BOX; }, free: function(b){ return [inside(b), hits(b)]; }, truthFit: function(){ var Tr = tr(); return { a: Tr.A, d: Tr.D, T: sc().s.T, tp: ((Tr.tPk % sc().s.T) + sc().s.T) % sc().s.T }; } }
    };
  }

  /* ============================================================ test yourself */
  var METHOD = {
    amp: 'The amplitude is |a|, the number in front of sin or cos, without its sign.',
    per: 'The period is 2π / |b|. Factor b out of the parentheses first.',
    mid: 'The midline is the constant added outside: y = d.',
    shift: 'Factor out b: a sin(b(θ + c)) + d. Then θ + c moves the graph left by c, θ − c moves it right.',
    max: 'The highest value is the midline plus the amplitude: d + |a|.',
    a: 'Amplitude = (highest − lowest) / 2.',
    d: 'Midline = (highest + lowest) / 2.',
    T: 'One full cycle: from a maximum to the next maximum.',
    b: 'b = 2π / period.',
    model: 'Start from where the story starts: at a maximum use +a cos, at a minimum −a cos, on the midline going up +a sin. Then put in b and the shift.',
    pt: 'The labeled points are a quarter period apart, starting at P₀. Their values cycle through maximum, midline and minimum.',
    dir: 'Compare the values at the two ends of the interval.',
    rate: 'Look at the bend: concave up means the rate of change is increasing.',
    why: 'The rate of change is decided by the concavity, not by the direction or the sign of the values.'
  };
  function figDims(){ var W = window.innerWidth || 1280; return W > 999 ? [620, 380] : [360, 300]; }
  /* One cycle, unscaled, with P0..P4 (Q3 A and C). */
  function cycleSvg(f, done){
    var s = f.s, kinds = SB.PATTERN[s.start], dims = figDims(), W = dims[0], H = dims[1], x0 = 56, x1 = W - 26, top = 48, bot = H - 48;
    var yv = { max: top + 14, mid: (top + bot) / 2, min: bot - 14 }, tr = SB.truth(s), o = [];
    var X = function(i){ return x0 + 18 + (x1 - x0 - 36) * i / 4; };
    var Y = function(u){ return yv.mid - (yv.mid - yv.max) * Math.sin(u); };
    var phase = { max: PI / 2, min: -PI / 2, up: 0, down: PI }[s.start];
    o.push('<line class="sb-axis" x1="' + x0 + '" y1="' + (bot + 10) + '" x2="' + x1 + '" y2="' + (bot + 10) + '"/><line class="sb-axis" x1="' + x0 + '" y1="' + (top - 10) + '" x2="' + x0 + '" y2="' + (bot + 10) + '"/>');
    o.push(txt(x1, bot + 30, 't', 'sb-axl', 'end'), txt(x0 + 6, top - 18, f.y, 'sb-axl', 'start'), txt(x0 - 8, bot + 15, 'O', 'sb-tk', 'end'));
    o.push('<line class="sb-midline is-soft" x1="' + x0 + '" y1="' + yv.mid + '" x2="' + x1 + '" y2="' + yv.mid + '"/>');
    if(f.iv != null){ o.push('<rect class="sb-iv" x="' + r1(X(f.iv)) + '" y="' + (top - 6) + '" width="' + r1(X(1) - X(0)) + '" height="' + (bot - top + 12) + '"/>'); }
    var d = '';
    for(var i = 0; i <= 160; i++){ var u = i / 160; d += (i ? 'L' : 'M') + r1(X(4 * u)) + ' ' + r1(Y(phase + TAU * u)); }
    o.push('<path class="sb-curve" d="' + d + '"/>');
    if(f.iv != null && done.rate){
      var a = f.iv, m = a + 0.5;
      [[a, m], [m, a + 1]].forEach(function(h){ o.push('<line class="sb-sec" x1="' + r1(X(h[0])) + '" y1="' + r1(Y(phase + PI / 2 * h[0])) + '" x2="' + r1(X(h[1])) + '" y2="' + r1(Y(phase + PI / 2 * h[1])) + '"/>'); });
      o.push(txt((X(a) + X(a + 1)) / 2, top - 14, 'secants on two equal halves', 'sb-lab', 'middle'));
    }
    kinds.forEach(function(k, i){
      var px = X(i), py = yv[k], kp = tr.keys[i], shown = done['p' + i + 't'] && done['p' + i + 'y'];
      o.push('<circle class="sb-kp" cx="' + r1(px) + '" cy="' + r1(py) + '" r="6"/>');
      var lb = 'P' + i + (shown ? ' (' + SB.n(kp.t) + ', ' + SB.n(kp.y) + ')' : '');
      o.push(txt(px + (i === 4 ? -6 : i === 0 ? 6 : 0), py + (k === 'min' ? 24 : -12), lb, 'sb-lab sb-kpl', i === 4 ? 'end' : i === 0 ? 'start' : 'middle'));
    });
    return '<svg class="sb-dsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="One cycle of the graph of ' + esc(f.y) + ', not to scale, with five labeled points P0 to P4 a quarter cycle apart' + (f.iv != null ? ', and the interval from P' + f.iv + ' to P' + (f.iv + 1) + ' shaded' : '') + '.">' + o.join('') + '</svg>';
  }
  /* The plot spec of a context, table or transform figure (ApPrecalcPlot). */
  function plotSpec(p, stage){
    var f = p.fig, dims = figDims(), spec;
    if(f.kind === 'transform'){
      var tr = f.trig === 'sin' ? Math.sin : Math.cos, A = Math.abs(f.a), per = TAU / f.b, lo = Math.min(f.d - A, -A) - 0.8, hi = Math.max(f.d + A, A) + 0.8;
      var piX = Math.abs(per / PI - Math.round(per / PI * 2) / 2) < 1e-9;
      var x0 = -Math.max(Math.abs(f.c), per / 4) - 0.2, x1 = per <= TAU + 1e-9 ? 2 * per : 1.25 * per;
      if(x1 - x0 > 4.5 * PI) piX = false;
      var curves = [{ fn: function(x){ return tr(x); }, cls: 's5', dashed: true }];
      var cur = stage >= 4 ? function(x){ return f.a * tr(f.b * (x + f.c)) + f.d; } : stage >= 3 ? function(x){ return A * tr(f.b * x) + f.d; } : stage >= 2 ? function(x){ return A * tr(f.b * x); } : stage >= 1 ? function(x){ return A * tr(x); } : null;
      if(cur) curves.push({ fn: cur, cls: 's3', label: stage >= 4 ? 'f' : '' });
      spec = { label: 'The parent graph y = ' + f.trig + ' θ, dashed' + (cur ? ', and f built up step by step' : ''), width: dims[0], height: dims[1], x: [x0, x1], y: [lo, hi], piX: piX, xLabel: 'θ', yLabel: 'y', curves: curves };
      return spec;
    }
    var s = f.s, pts = f.kind === 'table' ? f.rows.map(function(r){ return { at: r, cls: 's2' }; }) : SB.dataPoints(s, 2 * s.T).map(function(q){ return { at: [q.t, q.y], cls: 's2' }; });
    var span = s.max - s.min, ylo = Math.min(0, s.min - span * 0.25), yhi = s.max + span * 0.25;
    return { label: (f.kind === 'table' ? 'The table values of g' : 'The data of the story: the highest, lowest and midline values a quarter period apart') + ', t from 0 to ' + 2 * s.T, width: dims[0], height: dims[1], x: [0, 2 * s.T], y: [ylo, yhi], xLabel: 't', yLabel: f.y || 'g', points: pts };
  }
  function drillFig(el, p, api){
    var f = p.fig, done = {}, stage = 0, box = document.createElement('figure');
    box.className = 'cd-fig sb-fig'; el.appendChild(box);
    if(f.kind === 'cycle'){
      var redrawC = function(){ box.innerHTML = cycleSvg(f, done); };
      redrawC();
      return { done: function(k){ done[k] = true; redrawC(); }, tryOn: function(){ return false; } };
    }
    if(f.kind === 'table' && api){
      // the table joins the figure, so the caption reads as words
      var tb = api.area.querySelector('.bt-context table');
      if(tb){ var w = document.createElement('div'); w.className = 'table-wrap sb-dtable'; w.setAttribute('tabindex', '0'); w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Values of g'); w.appendChild(tb); el.insertBefore(w, box); }
    }
    var fig = T.markedFigure(box, function(){ return plotSpec(p, stage); });
    var MARKS = f.kind === 'transform' ? { y: { mid: 1, max: 1 } } : { y: { d: 1 }, curve: { model: 1 } };
    var order = ['amp', 'per', 'mid', 'shift'];
    return {
      done: function(k){ if(f.kind === 'transform' && order.indexOf(k) > -1){ stage = Math.max(stage, order.indexOf(k) + 1); fig.redraw(); } },
      tryOn: T.tryOn(function(){ return fig; }, Object.assign({ v: f.kind === 'transform' ? 'θ' : 't' }, MARKS))
    };
  }
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'sinusoid-builder', noun: 'drill',
      types: SB.KINDS.map(function(k){ return { value: k, label: SB.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: SB.generate, title: function(p){ return p.title; },
      extra: function(el, p, api){ fig = drillFig(el, p, api); },
      onStep: function(s){ if(fig) fig.done(s.key); },
      onTry: function(s, t){ return fig ? fig.tryOn(s, t) : false; },
      method: function(s){ return METHOD[s.key] || (/^p\d/.test(s.key) ? METHOD.pt : ''); } });
  }
  function boot(){
    T.mount('sinusoid-builder', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'sinusoid-builder',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcSinusoidBuilder = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
