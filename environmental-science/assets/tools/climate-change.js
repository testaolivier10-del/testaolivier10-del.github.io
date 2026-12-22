/* Climate change trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T4). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.climateChange (environmental-science/assets/tools/math/climate-change.js), the
   content environmental-science/data/tools/climate-change.json (served filtered as
   assets/tool-data/climate-change.json). The frame is ApEnvTools.modes
   (Explore, then Test yourself) on the Tool Studio.

   Explore (tools v2, docs/tools-v2-apenv-climate-change-brief.md; kit assets/course/tool-kit2.js): four tabs, one idea
   each (Greenhouse, Ozone layer, Ocean pH, Sea level), drawn scenes with the control on the picture. See explore().
   Colors by role: infrared vermillion, ultraviolet violet, sunlight yellow, ozone blue, CO2 dark grey with red
   oxygen, chlorine green (Okabe-Ito, lighter in dark mode).
   Test yourself: ApEnvTools.drill over the model's generate(), with a stage
   figure from the problem's own numbers. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.climateChange) return;
  var K = M.climateChange, esc = T.esc;
  function F(x, d){ return T.F(x, d == null ? 1 : d); }
  function big(x){ return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  // Pass 3: the greenhouse effect and the ozone layer are two scenes (one idea
  // each), the same cross-section with the other layer dimmed.
  var VIEWS = [{ v: 'air', label: 'Greenhouse' }, { v: 'ozone', label: 'Ozone layer' }, { v: 'ocean', label: 'Ocean pH' }, { v: 'sea', label: 'Sea level' }];
  /* Label placement. Each label tries its candidate spots in order and takes
     the first that clears the lines drawn (rays, curves), the boxes already
     taken (labels, art), the picture's edges, an optional area it must stay
     in, and the Enlarge button's corner (bottom right, 52 x 48). A label with
     no clear spot is counted; the scene writes the count to the svg's
     data-clash, which the browser sweep checks at every slider extreme. */
  var MEAS = null;
  function textW(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.58; }
  }
  function boxOf(x, y, w, size, a){ var x0 = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; return { x0: x0 - 3, x1: x0 + w + 3, y0: y - size * 0.82 - 2, y1: y + size * 0.24 + 2 }; }
  function layout(W, H, o){
    o = o || {};
    var lines = [], rects = [], clash = 0, misses = [], ENL = o.enl === false ? null : { x0: W - 52, y0: H - 48, x1: W, y1: H };
    function over(a, b){ return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }
    function hit(b, ax, ay, bx, by, pad){
      var x0 = b.x0 - pad, x1 = b.x1 + pad, y0 = b.y0 - pad, y1 = b.y1 + pad, dx = bx - ax, dy = by - ay, t0 = 0, t1 = 1;
      var p = [-dx, dx, -dy, dy], q = [ax - x0, x1 - ax, ay - y0, y1 - ay];
      for(var i = 0; i < 4; i++){
        if(p[i] === 0){ if(q[i] < 0) return false; }
        else { var r = q[i] / p[i]; if(p[i] < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } }
      }
      return true;
    }
    function ok(b, within){
      var A = within || { x0: 1, y0: 1, x1: W - 1, y1: H - 1 };
      if(b.x0 < A.x0 || b.y0 < A.y0 || b.x1 > A.x1 || b.y1 > A.y1) return false;
      if(ENL && over(b, ENL)) return false;
      for(var i = 0; i < rects.length; i++) if(over(b, rects[i])) return false;
      for(var j = 0; j < lines.length; j++){ var L = lines[j]; for(var k = 1; k < L.p.length; k++) if(hit(b, L.p[k - 1][0], L.p[k - 1][1], L.p[k][0], L.p[k][1], L.pad)) return false; }
      return true;
    }
    return {
      line: function(pts, pad){ if(pts && pts.length > 1) lines.push({ p: pts, pad: pad == null ? 2 : pad }); },
      rect: function(x0, y0, x1, y1){ rects.push({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) }); },
      place: function(text, size, weight, cands, opt){
        opt = opt || {};
        var w = textW(text, size, weight), pick = null;
        for(var i = 0; i < cands.length; i++){ var c = cands[i], b = boxOf(c[0], c[1], w, size, c[2]); if(ok(b, opt.within)){ pick = { x: c[0], y: c[1], a: c[2] || 'start', b: b }; break; } }
        if(!pick){ if(opt.optional) return null; clash++; misses.push(text); var c0 = cands[0]; pick = { x: c0[0], y: c0[1], a: c0[2] || 'start', b: boxOf(c0[0], c0[1], w, size, c0[2]) }; }
        rects.push(pick.b); pick.w = w; return pick;
      },
      box: function(w, h, cands, opt){
        opt = opt || {};
        for(var i = 0; i < cands.length; i++){ var b = { x0: cands[i][0], y0: cands[i][1], x1: cands[i][0] + w, y1: cands[i][1] + h }; if(ok(b, opt.within)){ rects.push(b); return b; } }
        clash++; var f = { x0: cands[0][0], y0: cands[0][1], x1: cands[0][0] + w, y1: cands[0][1] + h }; rects.push(f); return f;
      },
      clash: function(){ return clash; }, misses: function(){ return misses; }
    };
  }
  /* Candidate spots on a grid, nearest a point first. */
  function grid(xs, ys, near, a){
    var out = [];
    ys.forEach(function(y){ xs.forEach(function(x){ out.push([x, y, a || 'middle']); }); });
    if(near) out.sort(function(p, q){ return Math.hypot(p[0] - near[0], p[1] - near[1]) - Math.hypot(q[0] - near[0], q[1] - near[1]); });
    return out;
  }
  function steps(a, b, n){ var out = []; for(var i = 0; i <= n; i++) out.push(a + (b - a) * i / n); return out; }
  function at(p){ return 'x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" text-anchor="' + p.a + '"'; }
  function bgr(p, cls){ return '<rect class="' + cls + '" x="' + p.b.x0.toFixed(1) + '" y="' + p.b.y0.toFixed(1) + '" width="' + (p.b.x1 - p.b.x0).toFixed(1) + '" height="' + (p.b.y1 - p.b.y0).toFixed(1) + '" rx="4"/>'; }
  var CFC_LABEL = function(v){ return v === 0 ? 'None' : v < 0.35 ? 'Low' : v < 0.7 ? 'High' : 'Very high'; };

  T.mount('climate-change', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'climate-change',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ------------------------------------------------------- shared art */
  function wave(x0, y0, x1, y1, amp, len){
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, n = Math.max(8, Math.round(L / 3)), pts = [];
    for(var i = 0; i <= n; i++){ var t = i / n * L, a = amp * Math.sin(t / len * 2 * Math.PI); pts.push((x0 + ux * t + nx * a).toFixed(1) + ',' + (y0 + uy * t + ny * a).toFixed(1)); }
    return pts.join(' ');
  }
  function head(x, y, ang, cls){ var a = ang, s = 7; return '<path class="cc-head ' + cls + '" d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' l' + (-s * Math.cos(a - 0.45)).toFixed(1) + ' ' + (-s * Math.sin(a - 0.45)).toFixed(1) + ' l' + (s * Math.cos(a - 0.45) - s * Math.cos(a + 0.45)).toFixed(1) + ' ' + (s * Math.sin(a - 0.45) - s * Math.sin(a + 0.45)).toFixed(1) + ' z"/>'; }
  function ray(cls, x0, y0, x1, y1, amp, len, w){ return '<polyline class="cc-ray ' + cls + '" style="stroke-width:' + (w || 2.4).toFixed(1) + '" points="' + wave(x0, y0, x1, y1, amp, len) + '"/>' + head(x1, y1, Math.atan2(y1 - y0, x1 - x0), cls); }
  function co2(x, y, s){ s = s || 1; return '<g class="cc-co2" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><circle class="o" cx="-6" cy="0" r="3.4"/><circle class="c" cx="0" cy="0" r="3.4"/><circle class="o" cx="6" cy="0" r="3.4"/></g>'; }
  function o3(x, y, s){ s = s || 1; return '<g class="cc-o3" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><circle cx="-5" cy="2" r="3.2"/><circle cx="0" cy="-2.4" r="3.2"/><circle cx="5" cy="2" r="3.2"/></g>'; }
  function carb(x, y, s){ s = s || 1; return '<g class="cc-carbion" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><circle class="c" cx="0" cy="0" r="3.2"/><circle class="o" cx="0" cy="-6" r="2.6"/><circle class="o" cx="5.2" cy="3" r="2.6"/><circle class="o" cx="-5.2" cy="3" r="2.6"/></g>'; }
  function cl(x, y){ return '<circle class="cc-cl" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.6"/>'; }
  function spots(seed, n){ var r = M.rng(seed), a = []; for(var i = 0; i < n; i++) a.push([r(), r()]); return a; }
  var CO2P = spots(5, 60), O3P = spots(9, 70), CLP = spots(13, 20);

  /* The atmosphere cross-section, from a state { ppm, cfc }. focus 'ir'
     draws the greenhouse effect (the stratosphere dimmed, no UV), 'uv' the
     ozone layer (the troposphere dimmed, no CO2 or infrared); no focus draws
     both (Test yourself). */
  function atmos(Wd, H, st, phone, simple, focus){
    var IR = focus !== 'uv', UV = focus !== 'ir';
    var g = [], du = K.ozone(st.cfc), uv = K.uvb(du), fo = K.forcing(st.ppm), dT = K.warming(st.ppm);
    var ground = Math.round(H * 0.86), strTop = Math.round(H * 0.08), strBot = Math.round(H * 0.34), tropTop = Math.round(H * 0.42);
    var L = phone ? 6 : 12, R = Wd - (phone ? 6 : 12), labX = phone ? L + 6 : L + 12;
    var Lo = layout(Wd, H, { enl: false });
    g.push('<rect class="cc-space" x="0" y="0" width="' + Wd + '" height="' + strTop + '"/>');
    g.push('<rect class="cc-strat" x="0" y="' + strTop + '" width="' + Wd + '" height="' + (tropTop - strTop) + '"/>');
    g.push('<rect class="cc-trop" x="0" y="' + tropTop + '" width="' + Wd + '" height="' + (ground - tropTop) + '"/>');
    g.push('<rect class="cc-ozband" x="0" y="' + (strTop + 6) + '" width="' + Wd + '" height="' + (strBot - strTop - 6) + '" style="opacity:' + (0.25 + 0.55 * (du - 100) / 200).toFixed(2) + '"/>');
    g.push('<line class="cc-tropo" x1="0" x2="' + Wd + '" y1="' + tropTop + '" y2="' + tropTop + '"/>');
    // ground: hills, houses, trees
    g.push('<path class="cc-ground" d="M0 ' + ground + ' Q' + (Wd * 0.25) + ' ' + (ground - 10) + ' ' + (Wd * 0.5) + ' ' + (ground - 2) + ' T' + Wd + ' ' + (ground - 6) + ' V' + H + ' H0 Z"/>');
    for(var t = 0; t < (phone ? 4 : 7); t++){ var tx = Wd * (0.56 + t * (phone ? 0.1 : 0.06)), ty = ground - 4; g.push('<g class="cc-tree"><rect x="' + (tx - 1.5).toFixed(1) + '" y="' + (ty - 8) + '" width="3" height="10"/><circle cx="' + tx.toFixed(1) + '" cy="' + (ty - 13) + '" r="7"/></g>'); Lo.rect(tx - 8, ty - 21, tx + 8, ty + 2); }
    var hx = Wd * 0.18; g.push('<g class="cc-house"><rect x="' + hx.toFixed(1) + '" y="' + (ground - 18) + '" width="22" height="16"/><path d="M' + (hx - 3).toFixed(1) + ' ' + (ground - 18) + ' l14 -11 l14 11 z"/></g>'); Lo.rect(hx - 4, ground - 30, hx + 26, ground);
    // the layer not in focus is veiled (under the sun and the rays), so the eye goes to the one that changes
    if(focus === 'ir') g.push('<rect class="cc-veil" x="0" y="0" width="' + Wd + '" height="' + tropTop + '"/>');
    if(focus === 'uv') g.push('<rect class="cc-veil" x="0" y="' + tropTop + '" width="' + Wd + '" height="' + (H - tropTop) + '"/>');
    // the sun
    var sx = phone ? 34 : 54, sy = strTop + (phone ? -2 : 4), sr = phone ? 20 : 26;
    g.push('<circle class="cc-sun" cx="' + sx + '" cy="' + sy + '" r="' + sr + '"/>'); Lo.rect(sx - sr - 3, sy - sr - 3, sx + sr + 3, sy + sr + 3);
    // molecules: ozone in its layer (fewer with CFCs), chlorine, CO2 in the troposphere
    var nO3 = Math.round((phone ? 18 : 46) * (du - 60) / 240), nCl = Math.round((phone ? 6 : 14) * st.cfc), nCO2 = Math.round((phone ? 7 : 18) * Math.min(4.3, st.ppm / 280));
    if(!UV) nCl = 0;
    if(!IR) nCO2 = 0;
    O3P.slice(0, UV ? nO3 : 0).forEach(function(p){ g.push(o3(L + 70 + p[0] * (R - L - 80), strTop + 12 + p[1] * (strBot - strTop - 20), phone ? 0.85 : 1)); });
    CLP.slice(0, nCl).forEach(function(p){ g.push(cl(L + 80 + p[0] * (R - L - 90), strTop + 14 + p[1] * (strBot - strTop - 24))); });
    CO2P.slice(0, nCO2).forEach(function(p){ g.push(co2(L + 50 + p[0] * (R - L - 60), tropTop + 14 + p[1] * (ground - tropTop - 50), phone ? 0.8 : 1)); });
    // visible sunlight: passes straight through to the ground
    (IR ? [0.32, 0.5] : []).forEach(function(f){ var x1 = Wd * f; g.push('<line class="cc-vis" x1="' + (sx + 18) + '" y1="' + (sy + 12) + '" x2="' + x1.toFixed(1) + '" y2="' + (ground - 6) + '"/>' + head(x1, ground - 6, Math.atan2(ground - 6 - sy - 12, x1 - sx - 18), 'cc-h-vis')); Lo.line([[sx + 18, sy + 12], [x1, ground - 6]], 3); });
    // ultraviolet: stopped in the ozone layer; UV-B through, stronger as ozone thins
    var uvs = phone ? [0.3, 0.46] : [0.24, 0.36, 0.48], yStop = strTop + (strBot - strTop) * 0.55;
    (UV ? uvs : []).forEach(function(f){ var x1 = Wd * f; g.push(ray('cc-uv', sx + 22, sy + 4, x1, yStop, 3, 7, 2.2) + '<circle class="cc-stop" cx="' + x1.toFixed(1) + '" cy="' + yStop.toFixed(1) + '" r="5"/>'); Lo.line([[sx + 22, sy + 4], [x1, yStop]], 6); Lo.rect(x1 - 7, yStop - 7, x1 + 7, yStop + 7); });
    var uvw = Math.min(6, 1 + 2.4 * (uv - 1) + 0.6), ux = Wd * (phone ? 0.58 : 0.6);
    if(UV){
      g.push('<g style="opacity:' + Math.min(1, 0.35 + 0.65 * (uv - 1) / 1.5 + 0.25).toFixed(2) + '">' + ray('cc-uv', sx + 22, sy + 8, ux, ground - 8, 3, 7, uvw) + '</g>');
      Lo.line([[sx + 22, sy + 8], [ux, ground - 8]], 4 + uvw / 2);
    }
    // infrared: from the ground; some escapes, some is absorbed by CO2 and sent back down
    var share = Math.min(4, 1 + Math.round(3 * fo / K.forcing(1200))), irX = phone ? [0.68, 0.78, 0.88, 0.95] : [0.7, 0.77, 0.84, 0.91], hits = [];
    (IR ? irX : []).forEach(function(f, i){
      var x0 = Wd * f, y0 = ground - 6;
      if(i < share){ var ya = tropTop + (ground - tropTop) * (0.35 + 0.1 * (i % 2)); hits.push([x0 - 8, ya]); g.push(ray('cc-ir', x0, y0, x0 - 8, ya, 4, 16, 2.6) + '<circle class="cc-hit" cx="' + (x0 - 8).toFixed(1) + '" cy="' + ya.toFixed(1) + '" r="6"/>' + '<path class="cc-back" d="M' + (x0 - 12).toFixed(1) + ' ' + (ya + 6).toFixed(1) + ' q-18 ' + ((y0 - ya) * 0.4).toFixed(1) + ' -10 ' + (y0 - ya - 14).toFixed(1) + '"/>' + head(x0 - 22, y0 - 8, Math.PI / 2 + 0.2, 'cc-h-ir'));
        Lo.line([[x0, y0], [x0 - 8, ya]], 7); Lo.rect(x0 - 15, ya - 8, x0 - 1, ya + 8); Lo.line([[x0 - 12, ya + 6], [x0 - 26, ya + (y0 - ya) * 0.45], [x0 - 22, y0 - 8]], 4); }
      else { g.push(ray('cc-ir', x0, y0, x0 + 10, strTop - 4, 4, 16, 2.6)); Lo.line([[x0, y0], [x0 + 10, strTop - 4]], 7); }
    });
    if(simple) return { svg: g.join(''), du: du, uv: uv, fo: fo, dT: dT };
    // the thermometer, on the ground clear of the rays
    var thx = !IR ? 0 : Lo.box(16, 54, steps(Wd * 0.36, Wd * 0.54, 12).concat(steps(Wd * 0.08, Wd * 0.3, 8)).map(function(x){ return [x, ground - 60]; }), { within: { x0: 0, y0: tropTop, x1: Wd, y1: ground + 2 } }).x0 + 8;
    var fill = 36 * Math.min(1, 0.25 + dT / 7);
    if(IR) g.push('<g class="cc-thermo"><rect x="' + (thx - 4).toFixed(1) + '" y="' + (ground - 58) + '" width="8" height="46" rx="4"/><rect class="cc-merc" x="' + (thx - 2).toFixed(1) + '" y="' + (ground - 14 - fill).toFixed(1) + '" width="4" height="' + fill.toFixed(1) + '"/><circle cx="' + thx.toFixed(1) + '" cy="' + (ground - 12) + '" r="6"/></g>');
    // the key (desktop): a box in the clearest part of the sky
    if(false){   // pass 2: the rays are named where they act (Ozone absorbs UV, CO2 absorbs infrared), so no key
      var kb = Lo.box(222, 60, grid(steps(R - 222, Wd * 0.5, 10), [strTop + 4, tropTop + 6, tropTop + 70], [R, strTop]).map(function(p){ return [p[0], p[1]]; }), { within: { x0: 0, y0: 0, x1: Wd, y1: ground - 30 } }), kx = kb.x0 + 8, ky = kb.y0 + 2;
      g.push('<g class="cc-key"><rect x="' + kb.x0.toFixed(1) + '" y="' + kb.y0.toFixed(1) + '" width="222" height="60" rx="8"/>' +
        '<polyline class="cc-ray cc-uv" points="' + wave(kx, ky + 10, kx + 34, ky + 10, 3, 7) + '"/><text class="cc-keyt" x="' + (kx + 42) + '" y="' + (ky + 14) + '">Ultraviolet (from the Sun)</text>' +
        '<polyline class="cc-ray cc-ir" points="' + wave(kx, ky + 28, kx + 34, ky + 28, 4, 16) + '"/><text class="cc-keyt" x="' + (kx + 42) + '" y="' + (ky + 32) + '">Infrared (from the ground)</text>' +
        '<line class="cc-vis" x1="' + kx + '" x2="' + (kx + 34) + '" y1="' + (ky + 46) + '" y2="' + (ky + 46) + '"/><text class="cc-keyt" x="' + (kx + 42) + '" y="' + (ky + 50) + '">Visible sunlight</text></g>');
    }
    // labels, each on a soft background, in the first clear spot near what it names
    var STRAT = { x0: 0, y0: strTop, x1: Wd, y1: tropTop }, TROP = { x0: 0, y0: tropTop, x1: Wd, y1: ground + 4 };
    var xs = steps(L + 4, R - 4, phone ? 14 : 24);
    function lab(text, cls, size, cands, within, optional){
      var p = Lo.place(text, size, 900, cands, { within: within, optional: optional });
      if(p) g.push(bgr(p, 'cc-lbg') + '<text class="' + cls + '" ' + at(p) + '>' + text + '</text>');
      return p;
    }
    // every spot with each anchor, nearest the thing named first
    var near = function(x, y, ys){ var c = []; ['middle', 'start', 'end'].forEach(function(a){ c = c.concat(grid(xs, ys, null, a)); }); c.sort(function(p, q){ return Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y); }); return c; };
    if(UV) lab(phone ? 'O₃ absorbs UV' : 'Ozone absorbs UV', 'cc-call cc-c-uv', 12.5, near(Wd * 0.36, yStop - 16, steps(strTop + 16, strBot - 4, 6)), STRAT);
    if(nCl) lab(phone ? 'Cl breaks O₃' : 'Chlorine from CFCs breaks O₃', 'cc-call cc-c-cl', 12.5, near(Wd * 0.66, strBot + 12, steps(strTop + 16, tropTop - 4, 8)), STRAT);
    lab(phone || !UV ? 'Stratosphere' : 'Stratosphere: the ozone layer', 'cc-layer', 13, [[labX, strBot - 8, 'start'], [labX, tropTop - 6, 'start']].concat(grid(xs, steps(strTop + 16, tropTop - 4, 6), [0, tropTop], 'start')), STRAT);
    var hx0 = hits.length ? hits[0][0] : Wd * 0.78, hy0 = hits.length ? hits[0][1] : tropTop + 20;
    if(IR) lab(phone ? 'CO₂ traps IR' : 'CO₂ absorbs infrared', 'cc-call cc-c-ir', 12.5, near(hx0, hy0 - 22, steps(tropTop + 16, ground - 40, 10)), TROP);
    // phones: the UV-B and warming numbers are in the pills and the two mini
    // charts already, so the scene keeps only the processes (tool-audit: busy on phones)
    // pass 2: UV-B and warming are the two readouts above the picture, on every screen size
    if(false) lab('UV-B ×' + F(uv, 2), 'cc-call cc-c-uv', 12.5, near(ux + 30, ground - 24, steps(tropTop + 16, ground - 6, 14)), TROP);
    if(false) lab('+' + F(dT, 1) + ' °C', 'cc-call cc-c-ir', 13, [[thx + 9, ground - 46, 'start'], [thx - 9, ground - 46, 'end'], [thx + 9, ground - 30, 'start'], [thx - 9, ground - 30, 'end'], [thx, ground - 64, 'middle']].concat(near(thx, ground - 40, steps(tropTop + 20, ground - 6, 10))), TROP);
    lab(phone || !IR ? 'Troposphere' : 'Troposphere: greenhouse gases', 'cc-layer', 13, [[labX, ground - 30, 'start'], [labX, ground - 48, 'start']].concat(grid(xs, steps(tropTop + 16, ground - 6, 10), [0, ground], 'start')), TROP, phone);
    return { svg: g.join(''), du: du, uv: uv, fo: fo, dT: dT, clash: Lo.clash(), misses: Lo.misses() };
  }

  /* ------------------------------------------------------------ explore (tools v2)
     docs/tools-v2-apenv-climate-change-brief.md; kit assets/course/tool-kit2.js (here Kt: K is the model). Four tabs,
     one idea each, because students mix them up:
       Greenhouse: a town under the sky, the sun's yellow light passes through to the ground, red infrared rises from
         the warm ground; CO₂ molecules in the air catch some of it and send it back down. Drag the smokestack's plume:
         molecules come or go, more infrared comes back, the thermometer on its post climbs to the long run warming.
       Ozone layer: the ozone layer high up stops most of the Sun's violet ultraviolet; drag the chlorine from CFCs:
         chlorine atoms break ozone molecules (drawn breaking) and more UV reaches the beach.
       Ocean pH: drag the CO₂ in the air above a reef: the sea takes it in, the buoy's pH falls, H⁺ ions rise,
         carbonate ions grow scarce, oyster shells thin and the corals pale (gradually, nothing dies on screen).
       Sea level: a coast with Greenland's ice sheet on land, floating sea ice and a harbor with a ruler; tap an ice to
         melt it: the sea ice leaves the ruler where it was (the trap), Greenland raises the sea 7.4 m; a quiet
         thermometer knob warms the water (thermal expansion).
     Every number, count and word is read from what is drawn (the drawn value eases toward the setting each frame). */
  var TICKS_CO2 = [[280, '1850'], [420, 'Today'], [560, 'Doubled']];
  var CL_TICKS = [[0, 'Before 1930'], [1, 'Peak, 2000'], [0.85, 'Today']];
  var HOLE = 'an Antarctic spring hole';   // the depth of loss drawn is the Antarctic spring hole, said on screen (should fix 3)
  var TH_MAX = 7;   // the thermometer reads to +7 °C: the model gives +6.3 at 1,200 ppm (review M3, 2026-12-22)
  var N_IR = 10, N_SUN = 5, N_UV = 8, MOLS = 44, O3MAX = 25;   // 25 ozone molecules: 12 DU each, so the 120 DU floor is whole molecules (review 2026-12-22)
  function caughtFor(ppm){ return Math.round(4 + 0.55 * K.forcing(ppm)); }
  function co3Rel(ph){ return Math.pow(10, ph - 8.2); }

  function explore(host, data){
    var Kt = window.LevlKit2;
    var st = { tab: 'greenhouse', ppm: 420, cl: 0.25, oppm: 420, dT: 0, ice: 0, gl: 0, mode: 'explore', take: false, last: null };
    var dr = { ppm: 420, cl: 0.25, oppm: 420, dT: 0, ice: 0, gl: 0 };   // what is drawn now (eases toward st)
    var LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0, tLast = 0;
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'air') q0 = 'greenhouse'; if(['greenhouse', 'ozone', 'ocean', 'sea'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var stage = document.createElement('div'); stage.className = 'ccv';
    var tabs = Kt.tabs({ label: 'Climate change', value: st.tab, big: true, items: [{ value: 'greenhouse', label: 'Greenhouse' }, { value: 'ozone', label: 'Ozone layer', short: 'Ozone' }, { value: 'ocean', label: 'Ocean pH', short: 'Ocean' }, { value: 'sea', label: 'Sea level', short: 'Sea' }], onChange: function(v){ hideCue(false); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { greenhouse: 'How more CO₂ traps more of the heat the ground gives off', ozone: 'How CFCs thin the ozone layer and let more UV through', ocean: 'How the ocean takes in CO₂ and turns more acidic', sea: 'Which melting ice raises the sea, and which does not' };
    var head = Kt.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'ccv-scene';
    sceneBox.innerHTML = '<svg class="ccv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="ccv-bg"></g><g class="ccv-mid"></g><g class="ccv-top"></g></svg><div class="ccv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.ccv-bg'), gMid = svg.querySelector('.ccv-mid'), gTop = svg.querySelector('.ccv-top'), fade = sceneBox.querySelector('.ccv-fade');
    var layer = Kt.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'ccv-lines';
    var cause = Kt.cause({ label: 'Why' });
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm ccv-again'; again.textContent = 'Bring the ice back'; again.hidden = true;
    again.addEventListener('click', function(){ hideCue(true); iceReset(); });
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'ccv-ref';

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 96 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 500, 620);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 400, 760);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // the ground line (greenhouse, ozone), the sea surface (ocean, sea level)
      g.gy = Math.round(H * (g.phone ? 0.84 : 0.86));
      g.sun = { x: W * (g.phone ? 0.12 : 0.08), y: H * 0.1, r: g.phone ? 22 : 30 };
      // greenhouse: the smokestack and its plume track, the thermometer
      g.stack = { x: W * (g.phone ? 0.16 : 0.2), w: g.phone ? 16 : 22, top: g.gy - H * (g.phone ? 0.2 : 0.22) };
      g.plume = [g.stack.x + g.stack.w / 2 + 6, g.stack.top - 18, g.stack.x + W * (g.phone ? 0.42 : 0.3), H * (g.phone ? 0.34 : 0.3)];
      g.thermo = { x: W * (g.phone ? 0.9 : 0.9), y0: g.gy - H * 0.42, y1: g.gy - 24 };
      // the air band where CO₂ molecules float
      g.air = { y0: H * 0.2, y1: g.gy - H * 0.08 };
      // ozone: the layer, the cans, the beach
      g.o3 = { y0: H * (g.phone ? 0.2 : 0.16), y1: H * (g.phone ? 0.36 : 0.32) };
      g.cans = { x: W * (g.phone ? 0.1 : 0.12), y: g.gy };
      g.cltrack = [W * (g.phone ? 0.08 : 0.08), g.gy + (H - g.gy) * 0.36, W * (g.phone ? 0.5 : 0.4), g.gy + (H - g.gy) * 0.36];
      g.beach = { x: W * (g.phone ? 0.8 : 0.78), y: g.gy };
      // ocean: the sea, its surface, the reef, the buoy
      g.sea = Math.round(H * (g.phone ? 0.36 : 0.34));
      g.otrack = [W * (g.phone ? 0.08 : 0.1), H * (g.phone ? 0.12 : 0.13), W * (g.phone ? 0.92 : 0.55), H * (g.phone ? 0.12 : 0.13)];
      g.buoy = { x: W * (g.phone ? 0.82 : 0.82), y: g.sea };
      // sea level: land with Greenland's ice at the left, sea ice in the middle, the harbor and ruler at the right
      g.sl0 = Math.round(H * 0.7);                 // today's sea level
      g.mPx = (g.sl0 - H * 0.24) / 8;              // pixels per meter on the ruler (0 to 8 m)
      g.land = { x0: 0, x1: W * (g.phone ? 0.28 : 0.3) };
      g.seaIce = { x: W * (g.phone ? 0.5 : 0.5), w: W * (g.phone ? 0.16 : 0.14) };
      g.ruler = { x: W * (g.phone ? 0.86 : 0.8) };
      g.ttrack = [W * (g.phone ? 0.42 : 0.4), H - (g.phone ? 26 : 30), W * (g.phone ? 0.72 : 0.62), H - (g.phone ? 26 : 30)];
      g.glTop = H * (g.phone ? 0.3 : 0.28);        // Greenland's bedrock stands high above any sea level drawn
      return g;
    }

    /* ---------------------------------------------------- helpers */
    var NS = 'http://www.w3.org/2000/svg';
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4); return '<g class="ccv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    function fx(v, d){ return F(v, d); }
    /* a wavy ray from a to b with an arrowhead at b */
    function ray(cls, x0, y0, x1, y1, amp, len){
      var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, n = Math.max(6, Math.round(L / 3)), pts = [];
      for(var i = 0; i <= n; i++){ var t = i / n, s = Math.sin(t * L / len * Math.PI * 2) * amp * Math.min(1, (1 - t) * 6); pts.push(r1(x0 + dx * t - uy * s) + ',' + r1(y0 + dy * t + ux * s)); }
      var a = Math.atan2(dy, dx), hs = 8, h = 'M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x1 - hs * Math.cos(a - 0.45)) + ' ' + r1(y1 - hs * Math.sin(a - 0.45)) + ' L' + r1(x1 - hs * Math.cos(a + 0.45)) + ' ' + r1(y1 - hs * Math.sin(a + 0.45)) + 'Z';
      return '<g class="ccv-ray ' + cls + '"><polyline points="' + pts.join(' ') + '"/><path class="ccv-head" d="' + h + '"/></g>';
    }
    function co2Svg(x, y, s){ return '<g class="ccv-co2" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s + ')"><circle class="o" cx="-6.4" cy="0" r="3.6"/><circle class="o" cx="6.4" cy="0" r="3.6"/><circle class="c" cx="0" cy="0" r="4"/></g>'; }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML =
        '<linearGradient id="ccv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ccv-sky0"/><stop offset="1" class="ccv-sky1"/></linearGradient>' +
        '<linearGradient id="ccv-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ccv-sea0"/><stop offset="1" class="ccv-sea1"/></linearGradient>' +
        '<radialGradient id="ccv-sunG"><stop offset="0" class="ccv-sun0"/><stop offset="1" class="ccv-sun1"/></radialGradient>' +
        '<g id="ccv-house"><path class="ccv-wall" d="M-14 0 V-18 H14 V0 Z"/><path class="ccv-roof" d="M-17 -18 L0 -31 L17 -18 Z"/><rect class="ccv-win" x="-9" y="-13" width="6" height="6"/><rect class="ccv-door" x="3" y="-11" width="6" height="11"/></g>' +
        '<g id="ccv-tree"><rect class="ccv-trunk" x="-2" y="-12" width="4" height="12"/><circle class="ccv-crown" cx="0" cy="-19" r="10"/></g>';
    }

    /* ---------------------------------------------------- controls on the picture */
    var cPlume = Kt.drag(layer, { key: 'apenv-cc-plume', label: 'CO₂ in the air: drag the smokestack\'s plume (parts per million)', min: 280, max: 1200, step: 10, value: st.ppm, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return v + ' ppm of CO₂'; }, tag: tagCO2, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('plume'); st.ppm = v; st.take = false; go(); }, onEnd: function(){ if(st.ppm >= 560){ st.take = true; go(); } } });
    var cCl = Kt.drag(layer, { key: 'apenv-cc-cl', label: 'Chlorine from CFCs in the stratosphere: drag to add more', min: 0, max: 1, step: 0.05, value: st.cl, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return clWord(v) + ' chlorine from CFCs'; }, tag: function(v){ return clWord(v); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('cl'); st.cl = v; st.take = false; go(); }, onEnd: function(){ if(st.cl >= 0.6){ st.take = true; go(); } } });
    var cOc = Kt.drag(layer, { key: 'apenv-cc-ocean', label: 'CO₂ in the air above the sea: drag to add more (parts per million)', min: 280, max: 1200, step: 10, value: st.oppm, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return v + ' ppm of CO₂ in the air'; }, tag: tagCO2, tagSide: 'down',
      onInput: function(v){ hideCue(true); tourDid('oc'); st.oppm = v; st.take = false; go(); }, onEnd: function(){ if(st.oppm >= 560){ st.take = true; go(); } } });
    var cIce = Kt.tap(layer, { key: 'apenv-cc-seaice', label: 'The floating sea ice: tap to melt it', box: [0, 0, 10, 10], chip: true, onClick: function(){ hideCue(true); tourDid('ice'); melt('ice'); } });
    var cGl = Kt.tap(layer, { label: 'Greenland\'s ice sheet, on land: tap to melt it', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('gl'); melt('gl'); } });
    var cWarm = Kt.drag(layer, { label: 'Ocean warming in the top 700 m: drag to warm the water', min: 0, max: 3, step: 0.5, value: st.dT, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'water ' + fx(v, 1) + ' °C warmer'; }, tag: function(v){ return '+' + fx(v, 1) + ' °C water'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); st.dT = v; st.last = 'warm'; st.take = false; go(); } });
    var CUEK = { greenhouse: 'Drag the plume', ozone: 'Drag the chlorine', ocean: 'Drag the CO₂', sea: 'Tap the sea ice' };
    var cue = Kt.cue(layer, { key: 'apenv-cc-plume', text: CUEK.greenhouse, side: 'below', at: function(){ return G ? cueAt() : [0, 0]; } });
    function cueAt(){ var p = G.plume; if(st.tab === 'greenhouse'){ var f = (st.ppm - 280) / 920; return [p[0] + (p[2] - p[0]) * f, p[1] + (p[3] - p[1]) * f + 30]; } return [G.W / 2, G.H / 2]; }
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function clWord(v){ return v < 0.05 ? 'None' : v < 0.35 ? 'Low' : v < 0.7 ? 'High' : 'Very high'; }

    /* ---------------------------------------------------- tabs and the frame loop */
    function setTab(v){
      st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      snapAll(); xfade(); layoutNow(true); refHtml();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snapAll(){ for(var k in dr) dr[k] = st[k]; cancelAnimationFrame(raf); raf = 0; }
    var RATE = { ppm: 10, cl: 10, oppm: 10, dT: 6, ice: 1 / 1.4, gl: 1 / 2.4 };
    function go(){ if(Kt.reduced()){ snapAll(); paint(); return; } if(!raf){ tLast = 0; raf = requestAnimationFrame(frame); } }
    function frame(ts){
      var dt = tLast ? Math.min(0.05, (ts - tLast) / 1000) : 0.016; tLast = ts;
      var busy = false;
      for(var k in dr){ var d = st[k] - dr[k]; if(Math.abs(d) < 1e-6){ dr[k] = st[k]; continue; }
        if(k === 'ice' || k === 'gl'){ dr[k] = d > 0 ? Math.min(st[k], dr[k] + RATE[k] * dt) : st[k]; }
        else { var nv = dr[k] + d * (1 - Math.exp(-RATE[k] * dt)); dr[k] = Math.abs(st[k] - nv) < (k === 'cl' || k === 'dT' ? 0.004 : 0.6) ? st[k] : nv; }
        if(dr[k] !== st[k]) busy = true; }
      paint();
      if(busy) raf = requestAnimationFrame(frame); else { raf = 0; tLast = 0; if(st.tab === 'sea' && (st.ice || st.gl) && !st.take && st.last !== 'warm'){ st.take = true; paint(); } }
    }

    /* ---------------------------------------------------- Greenhouse */
    var E = {};
    function skyAndGround(out, groundCls){
      out.push('<rect x="0" y="0" width="' + G.W + '" height="' + G.gy + '" fill="url(#ccv-sky)"/>');
      out.push('<circle cx="' + r1(G.sun.x) + '" cy="' + r1(G.sun.y) + '" r="' + r1(G.sun.r * 2) + '" fill="url(#ccv-sunG)"/><circle class="ccv-sun" cx="' + r1(G.sun.x) + '" cy="' + r1(G.sun.y) + '" r="' + G.sun.r + '"/>');
      out.push('<rect class="' + groundCls + '" x="0" y="' + G.gy + '" width="' + G.W + '" height="' + (G.H - G.gy) + '"/>');
    }
    function town(out, x0, x1){
      var y = G.gy, n = Math.max(3, Math.round((x1 - x0) / (G.phone ? 46 : 60)));
      for(var i = 0; i < n; i++){ var x = x0 + (x1 - x0) * (i + 0.5) / n, s = (G.phone ? 0.8 : 1.05) * (0.9 + hash(i, 3) * 0.25); out.push('<use href="#' + (i % 3 === 2 ? 'ccv-tree' : 'ccv-house') + '" transform="translate(' + r1(x) + ' ' + r1(y + 1) + ') scale(' + s.toFixed(2) + ')"/>'); }
    }
    function drawGreenStatic(){
      var out = [], W = G.W, gy = G.gy, S0 = G.stack;
      skyAndGround(out, 'ccv-field');
      for(var r = 0; r < 6; r++) out.push('<path class="ccv-furrow" d="M' + r1(W * 0.3) + ' ' + r1(gy + 6 + r * (G.H - gy) / 6) + ' H' + r1(W * 0.72) + '"/>');
      // the factory and its stack
      out.push('<rect class="ccv-factory" x="' + r1(S0.x - (G.phone ? 34 : 50)) + '" y="' + r1(gy - (G.phone ? 26 : 36)) + '" width="' + (G.phone ? 46 : 66) + '" height="' + (G.phone ? 26 : 36) + '"/><rect class="ccv-stack" x="' + r1(S0.x) + '" y="' + r1(S0.top) + '" width="' + S0.w + '" height="' + r1(gy - S0.top) + '"/><rect class="ccv-stackband" x="' + r1(S0.x) + '" y="' + r1(S0.top + 6) + '" width="' + S0.w + '" height="5"/>');
      town(out, W * 0.34, W * 0.82);
      // the thermometer on its post
      var Th = G.thermo; out.push('<rect class="ccv-post" x="' + r1(Th.x - 3) + '" y="' + r1(Th.y1) + '" width="6" height="' + r1(gy - Th.y1) + '"/><rect class="ccv-tube" x="' + r1(Th.x - 9) + '" y="' + r1(Th.y0 - 8) + '" width="18" height="' + r1(Th.y1 - Th.y0 + 16) + '" rx="9"/><circle class="ccv-bulb" cx="' + r1(Th.x) + '" cy="' + r1(Th.y1 + 8) + '" r="12"/>');
      for(var t = 0; t <= TH_MAX; t += 1){ var yy = Th.y1 - (Th.y1 - Th.y0) * t / TH_MAX; out.push('<line class="ccv-tt" x1="' + r1(Th.x - 9) + '" x2="' + r1(Th.x - 15) + '" y1="' + r1(yy) + '" y2="' + r1(yy) + '"/>' + (t % 2 === 0 ? T_(Th.x - 18, yy + 4, (t ? '+' : '') + t, 'ccv-tk', 'end', G.f.small) : '')); }
      out.push(T_(Th.x, Th.y0 - 18, '°C', 'ccv-tk', 'middle', G.f.small));
      // the plume's track ticks (named years)
      var P = G.plume; TICKS_CO2.forEach(function(tk){ var f = (tk[0] - 280) / 920, x = P[0] + (P[2] - P[0]) * f, y = P[1] + (P[3] - P[1]) * f; out.push('<circle class="ccv-tick" cx="' + r1(x) + '" cy="' + r1(y) + '" r="3"/>' + (TICKS_CO2.indexOf(tk) % 2 ? T_(x + 10, y + G.f.small + 8, tk[1], 'ccv-tickl', 'start', G.f.small) : T_(x - 12, y + 4, tk[1], 'ccv-tickl', 'end', G.f.small))); });   // alternate sides, so close ticks never touch
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.smoke = mk('g', 'ccv-smoke'); gMid.appendChild(E.smoke);
      E.sun = mk('g'); gMid.appendChild(E.sun);
      E.ir = mk('g'); gMid.appendChild(E.ir);
      E.mols = []; var mg = mk('g'); gMid.appendChild(mg);
      // molecules: the first ten sit on the infrared paths (they are the ones that catch it), the rest float in the air
      for(var i = 0; i < MOLS; i++){ var p = molAt(i), m = mk('g', 'ccv-mol is-off'); m.innerHTML = co2Svg(p[0], p[1], G.phone ? 0.85 : 1.05); mg.appendChild(m); E.mols.push(m); }
      E.mer = mk('rect', 'ccv-mer', { x: G.thermo.x - 5, width: 10, rx: 5 }); gMid.appendChild(E.mer);
      E.pills = mk('g'); gTop.appendChild(E.pills);
      E.lastCaught = -1;
    }
    function irX(i){ return G.W * (0.3 + 0.56 * (i + 0.5) / N_IR); }
    function molAt(i){ if(i < N_IR){ return [irX(i) + (G.phone ? 4 : 6), G.air.y0 + (G.air.y1 - G.air.y0) * (0.25 + hash(i, 2) * 0.55)]; } var x = G.W * (0.04 + hash(i, 7) * 0.92), y = G.air.y0 + hash(i, 9) * (G.air.y1 - G.air.y0); return [x, y]; }
    function paintGreen(){
      var p = dr.ppm, n = Math.round(p / 28), caught = caughtFor(p), f = G.f, gy = G.gy;
      E.mols.forEach(function(m, i){ m.classList.toggle('is-off', i >= n); });
      // sunlight passes through (always the same)
      if(!E.sun.childNodes.length){ var s = []; for(var i = 0; i < N_SUN; i++){ var xs = G.W * (0.2 + 0.56 * (i + 0.1) / N_SUN), sl = gy * 0.22; s.push(ray('is-sun', xs, 4, xs + sl, gy - 6, 3.5, 22)); } E.sun.innerHTML = s.join(''); }
      if(caught !== E.lastCaught){
        var ir = [];
        for(var j = 0; j < N_IR; j++){ var x0 = irX(j), mp = molAt(j);
          if(j < caught) ir.push('<g class="ccv-caught' + (j >= E.lastCaught && E.lastCaught >= 0 ? ' is-new' : '') + '">' + ray('is-ir', x0, gy - 4, mp[0] - 3, mp[1] + 7, 3, 16) + ray('is-ir is-back', mp[0] + 9, mp[1] + 8, x0 + 18, gy - 4, 3, 16) + '</g>');
          else ir.push(ray('is-ir', x0, gy - 4, x0 + 10, 6, 3, 16)); }
        E.ir.innerHTML = ir.join(''); E.lastCaught = caught;
      }
      G.caughtDrawn = caught; G.molsDrawn = n;
      // smoke from the stack: more puffs as CO₂ rises
      var P = G.plume, np = Math.round(2 + (p - 280) / 920 * 9), sm = [];
      for(var k = 0; k < np; k++){ var t = (k + 0.5) / 11, x = P[0] + (P[2] - P[0]) * t * 0.9 + (hash(k, 4) - 0.5) * 10, y = P[1] + (P[3] - P[1]) * t * 0.9; sm.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1((G.phone ? 8 : 11) + t * (G.phone ? 14 : 22)) + '"/>'); }
      E.smoke.innerHTML = sm.join('');
      // the thermometer: the long run warming, read from the drawn mercury
      var Th = G.thermo, w = K.warming(p), hpx = (Th.y1 - Th.y0) * clamp(w, 0, TH_MAX) / TH_MAX + 8;
      E.mer.setAttribute('y', r1(Th.y1 + 8 - hpx)); E.mer.setAttribute('height', r1(hpx));
      var wd = (hpx - 8) / (Th.y1 - Th.y0) * TH_MAX;
      E.pills.innerHTML = pill(Th.x - 16, Th.y0 - 40, '+' + fx(wd, 1) + ' °C over time', 'is-warm', f.small, 'end') + pill(G.W * 0.58, G.air.y0 - 22, 'CO₂ ' + Math.round(p) + ' ppm', 'is-co2', f.small);
      G.warmDrawn = wd;
      var pr = Math.round(p), tag = pr === 560 ? ' (×2)' : pr === 280 ? ' (1850)' : '';   // the same ppm as the pill (review 2026-12-22)
      if(st.take) cause.take('CO₂ traps more of the heat going out; it does not let more sunlight in.');
      else cause.set([{ t: pr + ' ppm' + tag, role: 'co2' }, { t: '+' + fx(K.forcing(p), 1) + ' W/m² trapped', role: 'ir' }, { t: 'about +' + fx(wd, 1) + ' °C over time', role: 'warm' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- Ozone layer */
    function drawOzoneStatic(){
      var out = [], W = G.W, gy = G.gy, O = G.o3;
      skyAndGround(out, 'ccv-sand');
      out.push('<rect class="ccv-strat" x="0" y="' + r1(O.y0) + '" width="' + W + '" height="' + r1(O.y1 - O.y0) + '" rx="0"/>');
      out.push(T_(W - 10, O.y0 - 8, 'Ozone layer (stratosphere, 15 to 35 km up)', 'ccv-band', 'end', G.f.small));
      out.push(T_(W - 10, O.y1 + 18, 'Lower air (troposphere)', 'ccv-band is-low', 'end', G.f.small));
      // the beach: sea at the right, an umbrella and a person
      out.push('<rect class="ccv-beachsea" x="' + r1(W * 0.86) + '" y="' + r1(gy - 4) + '" width="' + r1(W * 0.14) + '" height="' + r1(G.H - gy + 4) + '"/>');
      var B = G.beach, s = G.phone ? 0.85 : 1.1;
      out.push('<g transform="translate(' + r1(B.x) + ' ' + r1(gy) + ') scale(' + s + ')"><path class="ccv-pole" d="M-18 0 V-50"/><path class="ccv-umb" d="M-48 -46 Q-18 -76 12 -46 Z"/><ellipse class="ccv-towel" cx="10" cy="-2" rx="26" ry="5"/><circle class="ccv-skin" cx="26" cy="-10" r="6"/><path class="ccv-body" d="M20 -8 L-6 -6 L-6 -1 L20 -2 Z"/></g>');
      // the cans and fridge
      var C = G.cans; out.push('<g transform="translate(' + r1(C.x) + ' ' + r1(gy) + ') scale(' + s + ')"><rect class="ccv-fridge" x="-26" y="-56" width="30" height="56" rx="4"/><line class="ccv-fline" x1="-26" x2="4" y1="-36" y2="-36"/><rect class="ccv-can" x="12" y="-28" width="12" height="28" rx="3"/><rect class="ccv-cap" x="14" y="-34" width="8" height="6" rx="1"/><path class="ccv-spray" d="M24 -32 l12 -6 M24 -30 l13 -1 M24 -28 l12 4"/></g>');
      var T0 = G.cltrack; CL_TICKS.forEach(function(tk, i){ var x = T0[0] + (T0[2] - T0[0]) * tk[0]; out.push('<circle class="ccv-tick" cx="' + r1(x) + '" cy="' + r1(T0[1]) + '" r="3"/>' + T_(i === 0 ? x - 2 : i === 1 ? x + 6 : x - 6, T0[1] + G.f.small + 14, tk[1], 'ccv-tickl', i === 0 ? 'start' : i === 1 ? 'start' : 'end', G.f.small)); });
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.uv = mk('g'); gMid.appendChild(E.uv);
      E.o3 = []; var og = mk('g'); gMid.appendChild(og);
      for(var i = 0; i < O3MAX; i++){ var x = W * (0.03 + 0.94 * (i + hash(i, 4) * 0.6) / O3MAX), y = O.y0 + 10 + hash(i, 6) * (O.y1 - O.y0 - 20), m = mk('g', 'ccv-o3w', { transform: 'translate(' + r1(x) + ' ' + r1(y) + ')' });
        m.innerHTML = '<circle class="ccv-oa a1" cx="-5" cy="2" r="3.4"/><circle class="ccv-oa a2" cx="0" cy="-2.6" r="3.4"/><circle class="ccv-oa a3" cx="5" cy="2" r="3.4"/>'; og.appendChild(m); E.o3.push(m); }
      E.cl = []; var cg = mk('g'); gMid.appendChild(cg);
      for(i = 0; i < 12; i++){ var c = mk('circle', 'ccv-cl is-off', { cx: r1(W * (0.06 + 0.88 * hash(i, 12))), cy: r1(O.y0 + 8 + hash(i, 13) * (O.y1 - O.y0 - 16)), r: G.phone ? 3.4 : 4 }); cg.appendChild(c); E.cl.push(c); }
      E.pills = mk('g'); gTop.appendChild(E.pills);
      E.lastUv = -1;
    }
    /* ozone in Dobson units and UV at the beach, from the drawn molecules */
    function paintOzone(){
      var c = dr.cl, du = K.ozone(c), n = Math.round(du / 300 * O3MAX), f = G.f, O = G.o3, gy = G.gy;
      E.o3.forEach(function(m, i){ m.classList.toggle('is-broken', i >= n); });
      var ncl = Math.round(c * 12); E.cl.forEach(function(e, i){ e.classList.toggle('is-off', i >= ncl); });
      var duDrawn = n / O3MAX * 300, uv = K.uvb(Math.max(120, duDrawn)), reach = clamp(Math.round(2 * uv), 2, N_UV);
      if(reach !== E.lastUv){
        var u = [];
        for(var i = 0; i < N_UV; i++){ var x0 = G.W * (0.14 + 0.7 * (i + 0.5) / N_UV), y0 = 4, xe = x0 + gy * 0.18, through = i >= N_UV - reach;
          var yStop = O.y0 + (O.y1 - O.y0) * (0.35 + hash(i, 3) * 0.3), xStop = x0 + (xe - x0) * (yStop - y0) / (gy - y0);
          u.push(through ? ray('is-uv' + (i < N_UV - E.lastUv ? ' is-new' : ''), x0, y0, xe, gy - 6, 2.6, 10) : ray('is-uv is-stop', x0, y0, xStop, yStop, 2.6, 10) + '<circle class="ccv-absorb" cx="' + r1(xStop) + '" cy="' + r1(yStop) + '" r="6"/>'); }
        E.uv.innerHTML = u.join(''); E.lastUv = reach;
      }
      G.uvDrawn = reach; G.o3Drawn = n;
      var B = G.beach;
      E.pills.innerHTML = pill(G.W * 0.5, O.y1 + (G.phone ? 42 : 46), 'Ozone ' + Math.round(duDrawn) + ' DU' + (duDrawn < 220 ? ', ' + HOLE : ''), 'is-o3', f.small) + pill(B.x, gy - (G.phone ? 82 : 102), 'UV-B here ×' + fx(K.uvb(duDrawn), 1), 'is-uv', f.small);
      if(st.take) cause.take('CFCs thin the ozone layer and let more UV through; CO₂ does not change this layer.');
      else cause.set([{ t: 'Chlorine ' + clWord(c).toLowerCase(), role: 'cl' }, { t: c < 0.05 ? 'ozone stays whole' : 'breaks ozone: ' + Math.round(duDrawn) + ' DU', role: 'o3' }, { t: 'UV-B at the beach ×' + fx(K.uvb(duDrawn), 1), role: 'uv' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- Ocean pH */
    function drawOceanStatic(){
      var out = [], W = G.W, H = G.H, sy = G.sea;
      out.push('<rect x="0" y="0" width="' + W + '" height="' + sy + '" fill="url(#ccv-sky)"/>');
      out.push('<rect x="0" y="' + sy + '" width="' + W + '" height="' + (H - sy) + '" fill="url(#ccv-sea)"/>');
      for(var w = 0; w < 12; w++){ var wx = hash(w, 3) * W, wy = sy + 6 + hash(w, 5) * 16; out.push('<path class="ccv-wave" d="M' + r1(wx) + ' ' + r1(wy) + ' q6 -3 12 0 t12 0"/>'); }
      out.push('<path class="ccv-floor" d="M0 ' + r1(H - 30) + ' C' + r1(W * 0.25) + ' ' + r1(H - 44) + ' ' + r1(W * 0.6) + ' ' + r1(H - 24) + ' ' + W + ' ' + r1(H - 36) + ' V' + H + ' H0Z"/>');
      // the buoy and its dial
      var Bq = G.buoy, rr = G.phone ? 24 : 30; out.push('<path class="ccv-buoy" d="M' + r1(Bq.x - rr * 0.9) + ' ' + r1(Bq.y + 4) + ' Q' + r1(Bq.x) + ' ' + r1(Bq.y + rr * 0.9) + ' ' + r1(Bq.x + rr * 0.9) + ' ' + r1(Bq.y + 4) + ' Z"/><rect class="ccv-mast" x="' + r1(Bq.x - 2.5) + '" y="' + r1(Bq.y - rr * 1.6) + '" width="5" height="' + r1(rr * 1.6) + '"/><circle class="ccv-dial" cx="' + r1(Bq.x) + '" cy="' + r1(Bq.y - rr * 1.6 - rr) + '" r="' + rr + '"/>');
      [7.6, 7.8, 8.0, 8.2].forEach(function(v){ var a = phAng(v), x = Bq.x + Math.cos(a) * (rr - 5), y = Bq.y - rr * 2.6 + Math.sin(a) * (rr - 5); out.push('<circle class="ccv-dtick" cx="' + r1(x) + '" cy="' + r1(y) + '" r="1.6"/>'); });
      // the named ticks: above and below the track in turn, so they never touch
      var T0 = G.otrack; TICKS_CO2.forEach(function(tk, i){ var x = T0[0] + (T0[2] - T0[0]) * (tk[0] - 280) / 920; out.push('<circle class="ccv-tick" cx="' + r1(x) + '" cy="' + r1(T0[1]) + '" r="3"/>' + T_(x, i % 2 ? T0[1] + G.f.small + 12 : T0[1] - 12, tk[1], 'ccv-tickl', i === 0 ? 'start' : 'middle', G.f.small)); });
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.air = []; var ag = mk('g'); gMid.appendChild(ag);
      for(var i = 0; i < MOLS; i++){ var m = mk('g', 'ccv-mol is-off'); m.innerHTML = co2Svg(W * (0.03 + 0.94 * hash(i, 21)), H * 0.2 + hash(i, 22) * (sy - H * 0.2 - 16), G.phone ? 0.8 : 1); ag.appendChild(m); E.air.push(m); }
      E.into = mk('g', 'ccv-into'); gMid.appendChild(E.into);
      E.reef = mk('g'); gMid.appendChild(E.reef);
      E.co3 = []; E.hp = []; var ig = mk('g'); gMid.appendChild(ig);
      for(i = 0; i < 14; i++){ var x = W * (0.04 + 0.6 * hash(i, 31)), y = sy + 30 + hash(i, 32) * (H - sy - 120), c = mk('g', 'ccv-co3', { transform: 'translate(' + r1(x) + ' ' + r1(y) + ')' }); c.innerHTML = '<circle class="c" r="3.6"/><circle class="o" cx="0" cy="-6" r="2.8"/><circle class="o" cx="5.2" cy="3" r="2.8"/><circle class="o" cx="-5.2" cy="3" r="2.8"/>'; ig.appendChild(c); E.co3.push(c); }
      // H⁺ ions at spots kept apart from each other (and from the carbonate ions), so no two labels touch
      var used = E.co3.map(function(c){ var m = /translate\(([\d.]+) ([\d.]+)\)/.exec(c.getAttribute('transform')); return [+m[1], +m[2]]; }), hs = [];
      for(i = 0; i < 400 && hs.length < 16; i++){ var hx = W * (0.05 + 0.62 * hash(i, 41)), hy = sy + 30 + hash(i, 42) * (H - sy - 120);
        if(used.concat(hs).some(function(q){ return Math.abs(q[0] - hx) < 30 && Math.abs(q[1] - hy) < 24; })) continue; hs.push([hx, hy]); }
      hs.forEach(function(q){ var h = mk('text', 'ccv-hp', { x: r1(q[0]), y: r1(q[1]), 'text-anchor': 'middle' }); h.textContent = 'H⁺'; ig.appendChild(h); E.hp.push(h); });
      E.needle = mk('path', 'ccv-needle'); gMid.appendChild(E.needle);
      E.pills = mk('g'); gTop.appendChild(E.pills);
    }
    function phAng(v){ return Math.PI * (1.15 + 0.7 * (v - 7.6) / 0.7); }
    function paintOcean(){
      var p = dr.oppm, ph = K.ph(p), rel = co3Rel(ph), W = G.W, H = G.H, f = G.f, sy = G.sea;
      var n = Math.round(p / 28); E.air.forEach(function(m, i){ m.classList.toggle('is-off', i >= n); });
      var nc = Math.round(14 * rel), nh = Math.round(6 * Math.pow(10, 8.2 - ph));
      E.co3.forEach(function(e, i){ e.classList.toggle('is-off', i >= nc); }); E.hp.forEach(function(e, i){ e.classList.toggle('is-off', i >= nh); });
      G.co3Drawn = nc; G.hDrawn = nh;
      // CO₂ going into the sea: three arrows, thicker with more CO₂
      var into = []; for(var i = 0; i < 3; i++){ var x = W * (0.15 + i * 0.18); into.push('<path class="ccv-inarr" style="stroke-width:' + r1(1.5 + (p - 280) / 920 * 3) + 'px" d="M' + r1(x) + ' ' + r1(sy - 34) + ' V' + r1(sy + 26) + ' M' + r1(x - 6) + ' ' + r1(sy + 18) + ' L' + r1(x) + ' ' + r1(sy + 27) + ' L' + r1(x + 6) + ' ' + r1(sy + 18) + '"/>'); }
      E.into.innerHTML = into.join('');
      // the reef: corals pale and oyster shells thin with less carbonate
      var cs = clamp((rel - 0.4) / 0.6, 0, 1), col = 'hsl(' + Math.round(8 + cs * 4) + ',' + Math.round(20 + cs * 55) + '%,' + Math.round(78 - cs * 20) + '%)', shell = r1(1.1 + 2.6 * clamp((rel - 0.4) / 0.6, 0, 1)), rf = [], fy = H - 34;
      for(i = 0; i < (G.phone ? 4 : 6); i++){ var cx = W * (0.1 + i * (G.phone ? 0.2 : 0.13)), s2 = G.phone ? 0.8 : 1;
        rf.push('<g transform="translate(' + r1(cx) + ' ' + r1(fy) + ') scale(' + s2 + ')"><path class="ccv-coral" style="stroke:' + col + '" d="M0 0 V-34 M0 -20 L-12 -32 M0 -26 L10 -40 M-12 -32 L-16 -44 M10 -40 L16 -48"/></g>'); }
      for(i = 0; i < (G.phone ? 3 : 5); i++){ var ox = W * (0.17 + i * (G.phone ? 0.2 : 0.13)), oy = fy + 6; rf.push('<g transform="translate(' + r1(ox) + ' ' + r1(oy) + ')"><path class="ccv-oyster" style="stroke-width:' + shell + 'px" d="M-12 0 C-14 -9 -6 -15 2 -14 C10 -13 14 -6 12 0 C8 3 -8 3 -12 0 Z"/></g>'); }
      E.reef.innerHTML = rf.join('');
      G.shellDrawn = +shell;
      // the dial
      var Bq = G.buoy, rr = G.phone ? 24 : 30, a = phAng(clamp(ph, 7.6, 8.3)), cx2 = Bq.x, cy2 = Bq.y - rr * 2.6;
      E.needle.setAttribute('d', 'M' + r1(cx2) + ' ' + r1(cy2) + ' L' + r1(cx2 + Math.cos(a) * (rr - 7)) + ' ' + r1(cy2 + Math.sin(a) * (rr - 7)));
      var times = K.hFactor(8.2, ph);
      E.pills.innerHTML = pill(Bq.x, cy2 - rr - 16, 'pH ' + fx(ph, 2), 'is-ph', f.pill) + pill(W * (G.phone ? 0.36 : 0.32), H - (G.phone ? 70 : 76), 'Carbonate ions: ' + (nc >= 13 ? 'plenty' : nc >= 9 ? 'fewer' : 'scarce'), 'is-co3', f.small);
      G.phDrawn = ph;
      if(st.take) cause.take('The ocean takes in CO₂ and turns more acidic (lower pH): less carbonate is left for shells and corals.');
      else cause.set([{ t: Math.round(p) + ' ppm in the air', role: 'co2' }, { t: 'pH ' + fx(ph, 2), role: 'ph' }, { t: fx(times, 2) + ' times the H⁺ of 1850', role: 'h' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- Sea level */
    function seaM(m){ return (m < 0.005 ? '+0' : '+' + fx(m, m < 1 ? 2 : 1)) + ' m'; }
    function riseNow(){ return K.expansion(K.BETA, 700, dr.dT) + dr.gl * K.GREENLAND; }
    function drawSeaStatic(){
      var out = [], W = G.W, H = G.H, s0 = G.sl0, L = G.land, mp = G.mPx;
      out.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#ccv-sky)"/>');
      // land at the left (Greenland's bedrock), its ice drawn in the moving layer; the harbor's land at the right
      var top = G.glTop;
      out.push('<path class="ccv-rock" d="M0 ' + r1(H) + ' V' + r1(top) + ' C' + r1(L.x1 * 0.3) + ' ' + r1(top - 8) + ' ' + r1(L.x1 * 0.75) + ' ' + r1(top - 4) + ' ' + r1(L.x1 * 0.92) + ' ' + r1(top + 6) + ' L' + r1(L.x1) + ' ' + r1(top + 34) + ' L' + r1(L.x1 + 28) + ' ' + r1(H) + ' Z"/>');
      var hx = G.ruler.x - (G.phone ? 40 : 70);
      out.push('<path class="ccv-shore" d="M' + r1(hx) + ' ' + r1(H) + ' L' + r1(hx + 20) + ' ' + r1(s0 - 2 * mp) + ' H' + W + ' V' + H + ' Z"/>');
      // houses on the harbor's land, 2 m above today's sea
      for(var i = 0; i < 3; i++){ var x = hx + 40 + i * (G.phone ? 26 : 40); if(x < W - 16) out.push('<use href="#ccv-house" transform="translate(' + r1(x) + ' ' + r1(s0 - 2 * mp) + ') scale(' + (G.phone ? 0.7 : 0.9) + ')"/>'); }
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.sea = mk('rect', 'ccv-searect', { x: 0, width: W }); gMid.insertBefore(E.sea, gMid.firstChild);
      // the sea goes behind the land: redraw the land over it
      var front = mk('g'); front.innerHTML = out[1] + out[2]; gMid.appendChild(front);
      E.gl = mk('g'); gMid.appendChild(E.gl);
      E.melt = mk('path', 'ccv-meltw'); gMid.appendChild(E.melt);
      E.ice = mk('g'); gMid.appendChild(E.ice);
      // the ruler post at the harbor
      var R0 = G.ruler.x, rg = mk('g'); var rs = ['<rect class="ccv-rpost" x="' + r1(R0 - 6) + '" y="' + r1(s0 - 8.4 * mp) + '" width="12" height="' + r1(H - (s0 - 8.4 * mp)) + '"/>'];
      for(var m = 0; m <= 8; m++){ var y = s0 - m * mp; rs.push('<line class="ccv-rt" x1="' + r1(R0 - 6) + '" x2="' + r1(R0 + 6) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>' + (m % 2 === 0 ? T_(R0 + 10, y + 4, (m ? '+' : '') + m + ' m', 'ccv-rtt', 'start', G.f.small) : '')); }
      rg.innerHTML = rs.join(''); gMid.appendChild(rg);
      // the thermometer in the water
      E.th = mk('g'); gMid.appendChild(E.th);
      E.pills = mk('g'); gTop.appendChild(E.pills);
    }
    function paintSea(){
      var W = G.W, H = G.H, s0 = G.sl0, mp = G.mPx, L = G.land, f = G.f, rise = riseNow(), sl = s0 - rise * mp;
      E.sea.setAttribute('y', r1(sl)); E.sea.setAttribute('height', r1(H - sl));
      // Greenland's ice: a dome on the land that shrinks as it melts; meltwater runs to the sea while it melts
      var g = 1 - dr.gl, ih = (G.phone ? 60 : 90) * g, base = G.glTop + 2;
      E.gl.innerHTML = g > 0.01 ? '<path class="ccv-icesheet" d="M' + r1(L.x1 * 0.05) + ' ' + r1(base) + ' C' + r1(L.x1 * 0.2) + ' ' + r1(base - ih) + ' ' + r1(L.x1 * 0.75) + ' ' + r1(base - ih) + ' ' + r1(L.x1 * 0.92) + ' ' + r1(base + 8) + ' Z"/>' : '';
      E.melt.setAttribute('d', dr.gl > 0 && dr.gl < 1 ? 'M' + r1(L.x1 * 0.86) + ' ' + r1(base + 4) + ' C' + r1(L.x1 * 0.98) + ' ' + r1(base + 30) + ' ' + r1(L.x1 * 1.02) + ' ' + r1(sl - 30) + ' ' + r1(L.x1 * 1.08) + ' ' + r1(sl) : '');
      // the sea ice floats on the water line and shrinks as it melts
      var si = G.seaIce, k = 1 - dr.ice, iw = si.w * k, ih2 = (G.phone ? 14 : 18) * Math.sqrt(k);
      E.ice.innerHTML = k > 0.01 ? '<path class="ccv-seaice" d="M' + r1(si.x - iw / 2) + ' ' + r1(sl - ih2 * 0.12) + ' L' + r1(si.x - iw * 0.4) + ' ' + r1(sl - ih2 * 0.35) + ' L' + r1(si.x + iw * 0.38) + ' ' + r1(sl - ih2 * 0.3) + ' L' + r1(si.x + iw / 2) + ' ' + r1(sl - ih2 * 0.1) + ' L' + r1(si.x + iw * 0.42) + ' ' + r1(sl + ih2 * 0.85) + ' L' + r1(si.x - iw * 0.44) + ' ' + r1(sl + ih2 * 0.88) + ' Z"/><line class="ccv-wl" x1="' + r1(si.x - iw / 2) + '" x2="' + r1(si.x + iw / 2) + '" y1="' + r1(sl) + '" y2="' + r1(sl) + '"/>' : '';
      // the thermometer in the water (the quiet knob's track sits under it)
      var T0 = G.ttrack, tx = T0[0] - 18; E.th.innerHTML = '<rect class="ccv-tube" x="' + r1(tx - 5) + '" y="' + r1(T0[1] - 26) + '" width="10" height="28" rx="5"/><circle class="ccv-bulb" cx="' + r1(tx) + '" cy="' + r1(T0[1] + 5) + '" r="7"/><rect class="ccv-mer" x="' + r1(tx - 2.5) + '" y="' + r1(T0[1] - 6 - dr.dT * 6) + '" width="5" height="' + r1(10 + dr.dT * 6) + '"/>';
      var risen = (s0 - sl) / mp;
      G.riseDrawn = risen;
      var seaTxt = 'sea level ' + seaM(risen);   // one rounding for the pill and every cause line (review M4 and should fix 1)
      var pl = [pill(G.ruler.x - 12, sl - 16, 'Sea level ' + seaM(risen), 'is-sea', f.pill, 'end')];
      if(dr.ice >= 0.999) pl.push(pill(si.x, sl + 30, 'Sea ice gone: adds 0 m', 'is-ice', f.small));
      E.pills.innerHTML = pl.join('');
      cIce.el.hidden = st.ice > 0 || st.tab !== 'sea'; cGl.el.hidden = st.gl > 0 || st.tab !== 'sea';
      if(!cIce.el.hidden){ var ihh = G.phone ? 14 : 18; cIce.place([si.x - si.w / 2 - 6, sl - ihh - 6, si.w + 12, ihh * 2 + 12]); }   // the tap stays on the floating ice
      again.hidden = st.tab !== 'sea' || (!st.ice && !st.gl);
      if(st.take) cause.take(st.gl ? 'Ice on land adds new water to the sea; floating ice already pushes aside its own weight of water, so melting it barely changes sea level.' : 'Floating ice already pushes aside its own weight of water: melting it barely changes sea level. Ice on land is different.');
      else if(st.last === 'ice') cause.set([{ t: 'Floating sea ice melts', role: 'ice' }, { t: 'adds 0 m', role: 'n' }, { t: seaTxt, role: 'sea' }]);
      else if(st.last === 'gl') cause.set([{ t: 'Greenland\'s ice melts', role: 'land' }, { t: 'adds new water', role: 'n' }, { t: seaTxt, role: 'sea' }]);
      else if(st.last === 'warm') cause.set([{ t: 'Water ' + fx(dr.dT, 1) + ' °C warmer', role: 'warm' }, { t: 'it expands', role: 'n' }, { t: seaTxt, role: 'sea' }]);
      else cause.set([{ t: 'Tap an ice to melt it', role: 'n' }, { t: 'watch the ruler', role: 'sea' }]);
      live.textContent = cause.text();
    }
    function melt(which){ st[which] = 1; st.last = which; st.take = false; go(); }
    function iceReset(){ cancelAnimationFrame(raf); raf = 0; st.ice = 0; st.gl = 0; dr.ice = 0; dr.gl = 0; st.last = null; st.take = false; xfade(); paint(); }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; E = {}; defsOnce(); ({ greenhouse: drawGreenStatic, ozone: drawOzoneStatic, ocean: drawOceanStatic, sea: drawSeaStatic })[st.tab](); }
      cPlume.hide(st.tab !== 'greenhouse'); cCl.hide(st.tab !== 'ozone'); cOc.hide(st.tab !== 'ocean'); cWarm.hide(st.tab !== 'sea');
      cIce.el.hidden = st.tab !== 'sea' || st.ice > 0; cGl.el.hidden = st.tab !== 'sea' || st.gl > 0; again.hidden = st.tab !== 'sea' || (!st.ice && !st.gl);
      ({ greenhouse: paintGreen, ozone: paintOzone, ocean: paintOcean, sea: paintSea })[st.tab]();
      if(st.tab === 'greenhouse' || st.tab === 'ocean') tickLabels();
      if(cue.active()) cue.place();
    }
    /* A named tick (1850, Today, Doubled) under the CO₂ knob's ring or its tag steps aside; the tag then carries its
       name (tagCO2), so nothing is lost (review should fix 2, 2026-12-22). Boxes in picture units, worked out once per
       drawing (the tag's from its text). */
    function tickLabels(){
      var gh = st.tab === 'greenhouse', T = gh ? G.plume : G.otrack, v = gh ? st.ppm : st.oppm, f = (v - 280) / 920;
      var kx = T[0] + (T[2] - T[0]) * f, ky = T[1] + (T[3] - T[1]) * f, tw2 = tagW(tagCO2(v)) / 2 + 4;
      var tag = gh ? [kx - tw2, ky - 26 - 30, kx + tw2, ky - 26] : [kx - tw2, ky + 26, kx + tw2, ky + 26 + 30], ring = [kx - 24, ky - 24, kx + 24, ky + 24];
      if(!E.tickL){ E.tickL = [].slice.call(gBg.querySelectorAll('.ccv-tickl')).map(function(t){ var b = t.getBBox(); return { el: t, b: [b.x - 3, b.y - 3, b.x + b.width + 3, b.y + b.height + 3] }; }); }
      function hit(a, b){ return !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]); }
      E.tickL.forEach(function(t){ var off = hit(t.b, tag) || hit(t.b, ring); if(t.off !== off){ t.off = off; t.el.style.display = off ? 'none' : ''; } });
    }
    function tagCO2(v){ for(var i = 0; i < TICKS_CO2.length; i++) if(TICKS_CO2[i][0] === v) return v + ' ppm, ' + TICKS_CO2[i][1].toLowerCase(); return v + ' ppm'; }
    var tagWc = {};
    function tagW(t){ if(tagWc[t] == null){ var c = document.createElement('canvas').getContext('2d'); c.font = '800 14px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif'); tagWc[t] = c.measureText(t).width + 22; } return tagWc[t]; }
    function placeControls(){
      cPlume.place(G.plume); cCl.place(G.cltrack); cOc.place(G.otrack); cWarm.place(G.ttrack);
      var si = G.seaIce, ih = G.phone ? 14 : 18; cIce.place([si.x - si.w / 2 - 6, G.sl0 - ih - 6, si.w + 12, ih * 2 + 12]);
      var L = G.land, ih = G.phone ? 60 : 90; cGl.place([L.x1 * 0.05, G.glTop - ih * 0.8, L.x1 * 0.87, ih * 0.8 + 10]);
    }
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
      placeControls();
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = {
        greenhouse: [{ id: 'plume', text: 'Drag the plume to add CO₂. Watch the red infrared: more of it is caught and sent back down, and the thermometer climbs.', target: function(){ return knobEl(cPlume); } },
          { id: 'sun', text: 'The yellow sunlight passes straight through, whatever the CO₂: the change is in the heat going out.', target: function(){ return sceneBox; } }],
        ozone: [{ id: 'cl', text: 'Drag the chlorine from CFCs: each chlorine atom breaks many ozone molecules, and more violet UV reaches the beach.', target: function(){ return knobEl(cCl); } }],
        ocean: [{ id: 'oc', text: 'Drag the CO₂ in the air: the sea takes it in, the buoy\'s pH falls, and carbonate for shells grows scarce.', target: function(){ return knobEl(cOc); } }],
        sea: [{ id: 'ice', text: 'Tap the floating sea ice to melt it, and watch the ruler.', target: function(){ return cIce.el.hidden ? again : cIce.el; } },
          { id: 'gl', text: 'Now tap Greenland\'s ice sheet, which sits on land.', target: function(){ return cGl.el.hidden ? again : cGl.el; } }]
      }[st.tab];
      tour = Kt.tour({ key: 'apenv-cc-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="ccv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Greenhouse effect (lower air, infrared)</h3>' +
        '<p>Sunlight, mostly visible light, passes through the air and warms the ground. The warm ground gives off infrared; greenhouse gases (water vapor, CO₂, methane, nitrous oxide, CFCs) absorb some of it and send part of it back down. More CO₂ traps more: the extra energy is 5.35 × ln(CO₂ ÷ 280) watts per square meter (Myhre and others, 1998, the expression the IPCC uses). The thermometer shows the long run warming if CO₂ stays at that level, with 3 °C for a doubling (IPCC AR6 best estimate, likely 2.5 to 4 °C); the warming measured so far (about 1.2 °C) is less, because the ocean takes decades to warm. The ten red rays and the molecules drawn are a picture of the idea, not a count. CO₂ now: about 425 ppm (NOAA, Mauna Loa, 2024).</p>' +
        '<h3 class="ls-title-l">Ozone layer (stratosphere, ultraviolet)</h3>' +
        '<p>Ozone (O₃) 15 to 35 km up absorbs most UV-B and UV-C. UV frees chlorine from CFCs; one chlorine atom destroys many ozone molecules (Cl + O₃ → ClO + O₂, then ClO + O → Cl + O₂). Less ozone, more UV-B at the ground: skin cancer, cataracts, crop damage. The Montreal Protocol (1987) phased out CFCs; chlorine in the stratosphere peaked around 2000 and is slowly falling, and the Antarctic ozone hole is expected to recover around 2066 (WMO and UNEP Ozone Assessment, 2022). The screen\'s column runs from 300 Dobson units with no CFCs to 120 at the most chlorine (below 220 is called an ozone hole); that depth of loss is what happens over Antarctica each spring, shown over one beach as a teaching model. UV-B at the ground rises about 1.2% for each 1% of ozone lost. CO₂ does not destroy ozone.</p>' +
        '<h3 class="ls-title-l">Ocean pH</h3>' +
        '<p>CO₂ + H₂O → H₂CO₃ → H⁺ + HCO₃⁻; the extra H⁺ joins carbonate (CO₃²⁻), so less is left for calcium carbonate shells and coral skeletons. The ocean stays basic (above pH 7); "acidification" means its pH is falling. Surface pH has fallen about 0.1 since 1850 (NOAA). The screen uses a simple fit, pH = 8.2 − 0.6 × log₁₀(CO₂ ÷ 280), and carbonate ions in proportion to 10^(pH − 8.2), a teaching model; each 1.0 drop in pH is 10 times as many H⁺ ions.</p>' +
        '<h3 class="ls-title-l">Sea level</h3>' +
        '<p>Ice on land (glaciers, Greenland, Antarctica) adds new water to the sea when it melts; Greenland\'s whole ice sheet would raise sea level about 7.4 m and Antarctica\'s about 58 m (IPCC AR6), over centuries to millennia. Floating ice (sea ice, icebergs) already pushes aside its own weight of water, so melting it barely changes sea level (a tiny effect from fresh water, "almost none"); losing it does darken the sea, which speeds warming. Warmer water expands: 0.00021 of its depth per °C in the top 700 m, a simplified model (about 15 cm for each °C).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });

    function studio(pane, s){
      LS = s;
      Kt.on(s);
      s.add('stage', stage, { mode: 'explore' });
      s.add('details', ref, { mode: 'explore' });
      stage.setAttribute('data-ls-only', 'explore'); ref.setAttribute('data-ls-only', 'explore');
      var ab = pane.querySelector('details.tool-about, .tool-about'); if(ab) s.add('about', ab, { mode: 'explore' });
      s.mode(s.mode());
      layoutNow(true); refHtml();
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      window.addEventListener('resize', function(){ setTimeout(function(){ layoutNow(); }, 60); });
      if(s.mode() === 'explore' && st.tab === 'greenhouse') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__ccv = { G: function(){ return G; }, S: function(){ return st; }, D: function(){ return dr; }, busy: function(){ return !!raf; }, caughtFor: caughtFor,
      set: function(o){ if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.ppm != null){ st.ppm = o.ppm; cPlume.value(o.ppm); } if(o.cl != null){ st.cl = o.cl; cCl.value(o.cl); } if(o.oppm != null){ st.oppm = o.oppm; cOc.value(o.oppm); }
        if(o.dT != null){ st.dT = o.dT; cWarm.value(o.dT); st.last = 'warm'; } if(o.ice != null){ st.ice = o.ice; if(o.ice) st.last = 'ice'; } if(o.gl != null){ st.gl = o.gl; if(o.gl) st.last = 'gl'; }
        if(o.reset){ iceReset(); }
        st.take = !!o.take; if(o.anim) go(); else { snapAll(); paint(); } },
      melt: melt };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { snapAll(); stopTour(); hideCue(false); }
      }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'climate-change', noun: 'drill',
      generate: function(r, ctx, type){ return K.generate(r, ctx, type); },
      types: [{ value: 'gases', label: 'Greenhouse effect vs ozone' }, { value: 'co2', label: 'Percent change in CO₂' }, { value: 'ph', label: 'Ocean acidification' }, { value: 'sealevel', label: 'Sea level' }, { value: 'gwp', label: 'CO₂ equivalent' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { gases: 'Two systems, never mixed', co2: 'The Keeling Curve', ph: 'Ocean acidification', sealevel: 'Sea level rise', gwp: 'Global warming potential' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st, data); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st, data); },
      refit: function(api){ figure(api.fig, api.problem, api.st, data); }
    });
  }
  function figure(el, p, st, data){
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    var phone = (window.innerWidth || 1280) <= 640, Wd = phone ? 340 : g.kind === 'ph' ? 500 : 600, H = T.figSize(Wd, phone ? 320 : 330, { max: g.kind === 'ph' ? 0.6 : 0.72 })[1], out = [], label = '', L = 52, R = Wd - 18, top = 34, bot = H - 46;
    if(g.kind === 'atmos'){
      var a = atmos(Wd, H, { ppm: 425, cfc: 0.3 }, phone, false);
      out.push(a.svg); label = 'Atmosphere: ozone in the stratosphere absorbs ultraviolet from the Sun; greenhouse gases in the troposphere absorb infrared from the ground.';
    } else if(g.kind === 'keeling'){
      var yrs = ((data && data.explore && data.explore.years) || []).slice();
      [[g.y0, g.C0], [g.y1, g.C1]].forEach(function(q){ if(!yrs.some(function(y){ return y[0] === q[0]; })) yrs.push(q); });
      yrs.sort(function(a, b){ return a[0] - b[0]; });
      var X = function(y){ return L + (y - 1850) / (2030 - 1850) * (R - L); }, Y = function(v){ return bot - (v - 260) / (440 - 260) * (bot - top); };
      [280, 320, 360, 400, 440].forEach(function(v){ out.push('<line class="cc-grid" x1="' + L + '" x2="' + R + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="cc-tk" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + v + '</text>'); });
      [1850, 1900, 1950, 2000].forEach(function(y){ out.push('<text class="cc-tk" x="' + X(y).toFixed(1) + '" y="' + (bot + 16) + '" text-anchor="middle">' + y + '</text>'); });
      out.push('<polyline class="cc-mcurve cc-c-co2" points="' + yrs.map(function(q){ return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ') + '"/>');
      yrs.forEach(function(q){ var sel = q[0] === g.y0 || q[0] === g.y1; out.push('<circle class="cc-kpt' + (sel ? ' is-sel' : '') + '" cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="' + (sel ? 6 : 3.5) + '"/>' + (sel ? '<text class="cc-mread" x="' + (X(q[0]) - 8).toFixed(1) + '" y="' + (Y(q[1]) - 10).toFixed(1) + '" text-anchor="end">' + q[0] + ': ' + q[1] + ' ppm</text>' : '')); });
      if(st.answer) out.push('<text class="cc-tag" x="' + R + '" y="' + (bot - 10) + '" text-anchor="end">+' + F((g.C1 - g.C0) / g.C0 * 100, 1) + '%</text>');
      out.push('<line class="cc-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><text class="cc-axl" x="' + L + '" y="' + (top - 12) + '">Atmospheric CO₂ (ppm), NOAA</text>');
      label = 'Atmospheric CO₂: ' + yrs.map(function(q){ return q[0] + ' ' + q[1] + ' ppm'; }).join(', ') + '.';
    } else if(g.kind === 'ph'){
      var lo = 7.0, hi = 8.6, Xp = function(v){ return L + (v - lo) / (hi - lo) * (R - L); }, y = H * 0.42;
      out.push('<defs><linearGradient id="ccPhQ" x1="0" x2="1"><stop offset="0" class="cc-ph0"/><stop offset="1" class="cc-ph1"/></linearGradient></defs><rect x="' + L + '" y="' + y + '" width="' + (R - L) + '" height="18" rx="9" fill="url(#ccPhQ)"/>');
      for(var v = 7.0; v <= 8.61; v += 0.2) out.push('<text class="cc-tk" x="' + Xp(v).toFixed(1) + '" y="' + (y + 36) + '" text-anchor="middle">' + v.toFixed(1) + '</text>');
      out.push('<text class="cc-tk" x="' + L + '" y="' + (y - 34) + '">7 is neutral</text>');
      [[g.ph0, 'before', 'cc-c-b'], [g.ph1, 'after', 'cc-c-ir']].forEach(function(q, i){ var x = Xp(q[0]); out.push('<path class="cc-phnow ' + q[2] + '" d="M' + x.toFixed(1) + ' ' + (y - 4) + ' l-8 -12 h16 z"/><text class="cc-mread" x="' + x.toFixed(1) + '" y="' + (y - 22 - i * 16) + '" text-anchor="middle">' + q[1] + ': ' + String(+q[0].toFixed(2)) + '</text>'); });
      if(st.times) out.push('<text class="cc-tag" x="' + ((L + R) / 2) + '" y="' + (H - 30) + '" text-anchor="middle">×' + F(Math.pow(10, g.ph0 - g.ph1), 2) + ' as many H⁺ ions</text>');
      label = 'pH scale from 7.0 to 8.6: before ' + g.ph0 + ', after ' + g.ph1 + '.';
    } else if(g.kind === 'sea'){
      var cx = Wd / 2, wt = H * 0.32, deep = H - 40, warm = wt + (deep - wt) * 0.5;
      out.push('<rect class="cc-sea" x="' + (L - 30) + '" y="' + wt + '" width="' + (R - L + 30) + '" height="' + (deep - wt) + '" rx="6"/><rect class="cc-warm" x="' + (L - 30) + '" y="' + wt + '" width="' + (R - L + 30) + '" height="' + (warm - wt) + '" style="opacity:.5"/>');
      out.push('<text class="cc-lab cc-on" x="' + (L - 20) + '" y="' + (wt + 22) + '">top ' + g.depth + ' m warms ' + g.dT + ' °C</text><path class="cc-dim" d="M' + (R - 14) + ' ' + wt + ' V' + warm + '"/><text class="cc-tk cc-on" x="' + (R - 20) + '" y="' + ((wt + warm) / 2 + 4) + '" text-anchor="end">' + g.depth + ' m</text>');
      out.push('<line class="cc-oldlvl" x1="' + (L - 30) + '" x2="' + R + '" y1="' + wt + '" y2="' + wt + '"/><text class="cc-tk" x="' + (L - 30) + '" y="' + (wt - 8) + '">sea level now</text>');
      if(st.cm) out.push('<path class="cc-rise" d="M' + cx + ' ' + wt + ' v-26 m-6 8 l6 -8 l6 8"/><text class="cc-tag" x="' + (cx + 10) + '" y="' + (wt - 14) + '">+' + F(g.cm, 1) + ' cm</text>');
      label = 'Ocean column: the top ' + g.depth + ' m warms ' + g.dT + ' °C.' + (st.cm ? ' Sea level rises ' + F(g.cm, 1) + ' cm.' : '');
    } else if(g.kind === 'gwp'){
      var gases = ['CO2', 'CH4', 'N2O'], bw = (R - L) / 3, lg = function(v){ return Math.log10(v); }, Yg = function(v){ return bot - lg(v) / 3 * (bot - top); };
      [1, 10, 100, 1000].forEach(function(v){ out.push('<line class="cc-grid" x1="' + L + '" x2="' + R + '" y1="' + Yg(v).toFixed(1) + '" y2="' + Yg(v).toFixed(1) + '"/><text class="cc-tk" x="' + (L - 6) + '" y="' + (Yg(v) + 4).toFixed(1) + '" text-anchor="end">' + big(v) + '</text>'); });
      gases.forEach(function(k, i){ var v = K.GWP[k], bx = L + i * bw + bw * 0.25, w = bw * 0.5, yy = Yg(Math.max(v, 1.2)); out.push('<rect class="cc-gbar' + (k === g.gas ? ' is-sel' : '') + '" x="' + bx.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (bot - yy).toFixed(1) + '" rx="4"/><text class="cc-mread" x="' + (bx + w / 2).toFixed(1) + '" y="' + (yy - 6).toFixed(1) + '" text-anchor="middle">' + big(v) + '</text><text class="cc-name" x="' + (bx + w / 2).toFixed(1) + '" y="' + (bot + 16) + '" text-anchor="middle">' + k.replace('4', '₄').replace('2O', '₂O').replace('O2', 'O₂') + '</text>'); });
      out.push('<line class="cc-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><text class="cc-axl" x="' + L + '" y="' + (top - 12) + '">Global warming potential, 100 years (log scale)</text>');
      if(st.co2e) out.push('<text class="cc-tag" x="' + R + '" y="' + (top + 8) + '" text-anchor="end">' + big(g.co2e) + ' t CO₂e</text>');
      label = 'Global warming potential over 100 years: CO₂ 1, CH₄ 28, N₂O 265.';
    }
    el.innerHTML = '<figure class="cd-fig cc-qfig"><svg class="cc-svg" viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out.join('') + '</svg></figure>';
  }
})();
