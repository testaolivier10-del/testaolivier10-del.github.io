/* Earth and climate trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T3). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.earthClimate (environmental-science/assets/tools/math/earth-climate.js), the
   content environmental-science/data/tools/earth-climate.json (served filtered as
   assets/tool-data/earth-climate.json).

   Explore (tools v2, docs/tools-v2-apenv-earth-climate-brief.md; kit assets/course/tool-kit2.js): four tabs, the
   main control on each picture: drag Earth round its orbit (Seasons), the weather balloon along the globe (Winds),
   the mountain's peak (Rain shadow), the trade wind arrow (El Niño). See explore() below.
   Test yourself: ApEnvTools.drill over the model's generate(), each problem
   with a figure from its own numbers that never shows the answer before it
   is given. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.earthClimate) return;
  var E = M.earthClimate, esc = T.esc, RAD = Math.PI / 180;
  // The geometry of the last explore picture, for dragging on it.
  var LAST = {};
  function f1(x){ return T.F(x, 1); }
  function f0(x){ return T.F(x, 0); }
  function n2(x){ return (+x).toFixed(1); }
  function txt(x, y, s, cls, anchor, extra){ return '<text class="' + (cls || 'ec-t') + '" x="' + n2(x) + '" y="' + n2(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + s + '</text>'; }
  function line(x1, y1, x2, y2, cls){ return '<line class="' + cls + '" x1="' + n2(x1) + '" y1="' + n2(y1) + '" x2="' + n2(x2) + '" y2="' + n2(y2) + '"/>'; }
  /* an arrow from (x1,y1) to (x2,y2) with a solid head of size h */
  function arrow(x1, y1, x2, y2, cls, h, w){
    h = h || 9; var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, bx = x2 - ux * h, by = y2 - uy * h, k = (w || h * 0.55);
    return '<g class="' + cls + '"><line x1="' + n2(x1) + '" y1="' + n2(y1) + '" x2="' + n2(bx) + '" y2="' + n2(by) + '"/><polygon points="' + n2(x2) + ',' + n2(y2) + ' ' + n2(bx - uy * k) + ',' + n2(by + ux * k) + ' ' + n2(bx + uy * k) + ',' + n2(by - ux * k) + '"/></g>';
  }
  function cloud(x, y, s, cls){
    return '<path class="' + (cls || 'ec-cloud') + '" d="M' + n2(x - 1.6 * s) + ' ' + n2(y + 0.5 * s) + 'a' + n2(0.6 * s) + ' ' + n2(0.6 * s) + ' 0 0 1 ' + n2(0.5 * s) + ' ' + n2(-1.0 * s) + 'a' + n2(0.8 * s) + ' ' + n2(0.8 * s) + ' 0 0 1 ' + n2(1.5 * s) + ' ' + n2(-0.3 * s) + 'a' + n2(0.65 * s) + ' ' + n2(0.65 * s) + ' 0 0 1 ' + n2(1.1 * s) + ' ' + n2(0.8 * s) + 'a' + n2(0.5 * s) + ' ' + n2(0.5 * s) + ' 0 0 1 ' + n2(0.0) + ' ' + n2(1.0 * s) + 'z"/>';
  }
  function rain(x, y, s, n, len){ var o = ''; for(var i = 0; i < n; i++){ var xx = x - s * 1.1 + i * (2.2 * s / Math.max(1, n - 1)); for(var d = 0; d + 10 < len; d += 18) o += line(xx - d * 0.08, y + d + (i % 2) * 7, xx - d * 0.08 - 2, y + d + (i % 2) * 7 + 9, 'ec-rain'); } return o; }
  function sunIcon(x, y, r){ var o = '<g class="ec-sunic"><circle cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(r) + '"/>'; for(var i = 0; i < 8; i++){ var a = i * Math.PI / 4; o += line(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8, ''); } return o + '</g>'; }
  function tag(x, y, s, cls, anchor){
    // a value label with a background pill, so it reads over any picture
    var w = s.replace(/<[^>]+>/g, '').length * 6.9 + 12, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    x0 = Math.max(4, x0);   // never clipped at the left edge
    return '<g class="ec-tag ' + (cls || '') + '"><rect x="' + n2(x0) + '" y="' + n2(y - 13) + '" width="' + n2(w) + '" height="19" rx="9.5"/>' + txt(x0 + w / 2, y + 1, s, 'ec-tag-t', 'middle') + '</g>';
  }
  function svgWrap(W, H, label, inner){ return '<svg class="ec-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }
  function trop(){ return E.TILT; }

  T.mount('earth-climate', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'earth-climate',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ================================================== the four pictures */

  /* Seasons: the Earth side-on. Sunlight comes from the left; the axis is
     drawn tilted by the declination toward the sun, so the left-most point
     of the globe (where the light hits square on) is at latitude decl. */
  function earthSide(x0, y0, w, h, decl, lat, o){
    o = o || {};
    var R = Math.min(w * 0.33, h * 0.38), cx = x0 + w * 0.6, cy = y0 + h * 0.53, th = decl * RAD, out = [];
    function rot(dx, dy){ return [cx + dx * Math.cos(th) + dy * Math.sin(th), cy - dx * Math.sin(th) + dy * Math.cos(th)]; }
    // sunlight
    for(var k = -4; k <= 4; k++){
      var yy = cy + k * R * 0.22, xe = cx - Math.sqrt(Math.max(0, R * R - (yy - cy) * (yy - cy)));
      out.push(arrow(x0 + 8, yy, xe - 2, yy, 'ec-ray', 7));
    }
    out.push(txt(x0 + 8, cy + R * 0.88 + 22, 'Sunlight', 'ec-t ec-b ec-c-sun'));
    out.push('<circle class="ec-globe" cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(R) + '"/>');
    // latitude lines: the tropics, polar circles, equator
    [[90 - trop(), 'polar'], [trop(), 'trop'], [0, 'eq'], [-trop(), 'trop'], [-(90 - trop()), 'polar']].forEach(function(L){
      var p = L[0] * RAD, a = rot(-R * Math.cos(p), -R * Math.sin(p)), b = rot(R * Math.cos(p), -R * Math.sin(p));
      out.push(line(a[0], a[1], b[0], b[1], 'ec-lat ec-lat-' + L[1]));
    });
    // the chosen latitude
    var pl = lat * RAD, A = rot(-R * Math.cos(pl), -R * Math.sin(pl)), B = rot(R * Math.cos(pl), -R * Math.sin(pl));
    out.push(line(A[0], A[1], B[0], B[1], 'ec-lat ec-lat-you'));
    // night half
    out.push('<path class="ec-night" d="M' + n2(cx) + ' ' + n2(cy - R) + 'A' + n2(R) + ' ' + n2(R) + ' 0 0 1 ' + n2(cx) + ' ' + n2(cy + R) + 'Z"/>');
    out.push('<circle class="ec-globe-edge" cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(R) + '"/>');
    // axis
    var np = rot(0, -R - 16), sp = rot(0, R + 16);
    out.push(line(sp[0], sp[1], np[0], np[1], 'ec-axis'));
    out.push(txt(np[0] + (decl > 0 ? -4 : 4), np[1] - 5, 'N', 'ec-t ec-b', 'middle'));
    // labels for the equator and tropics on the night side, kept upright
    if(!o.small){
      var lab = function(phi, s){ var q = rot(R * Math.cos(phi * RAD) + 6, -R * Math.sin(phi * RAD)); out.push(txt(q[0], q[1] + 4, s, 'ec-t ec-s ec-halo')); };
      lab(0, 'Equator'); lab(trop(), '23.5°N'); lab(-trop(), '23.5°S');
    }
    // the overhead sun: always the left-most point
    out.push('<circle class="ec-sub" cx="' + n2(cx - R) + '" cy="' + n2(cy) + '" r="5"/>');
    if(!o.hideOverhead) out.push(tag(cx - R - 8, cy + 24, o.calm ? 'Sun overhead' : 'Sun overhead ' + E.latText(M.round(decl, 1)), 'ec-tag-sun', 'end'));
    // you
    var ang = E.noonAngle(lat, decl), up = ang > 0;
    if(up){
      out.push(line(x0 + 8, A[1], A[0], A[1], 'ec-ray ec-ray-you'));
      // the local horizon: tangent at A
      var tx = -(A[1] - cy) / R, ty = (A[0] - cx) / R, L2 = Math.min(34, R * 0.5);
      out.push(line(A[0] - tx * L2, A[1] - ty * L2, A[0] + tx * L2, A[1] + ty * L2, 'ec-horizon'));
    }
    out.push('<circle class="ec-you" cx="' + n2(A[0]) + '" cy="' + n2(A[1]) + '" r="6"/>');
    // The tag sits up and to the left of the point, unless that would cover
    // the orbit inset (o.avoid, on a phone near the poles): then below and to
    // the right, on the globe, clear of the inset and the N label.
    var youText = !o.hideAngle ? (up ? 'Noon sun ' + f1(ang) + '°' : 'Sun below horizon') : E.latText(lat);
    var yw = youText.length * 6.9 + 12, av = o.avoid;
    var clash = av && A[1] - 25 < av[3] && A[1] - 6 > av[1] && A[0] - 10 - yw < av[2] && A[0] - 10 > av[0];
    out.push(clash ? tag(A[0] + 8, A[1] + 26, youText, 'ec-tag-you', 'start') : tag(A[0] - 10, A[1] - 12, youText, 'ec-tag-you', 'end'));
    if(!o.quiz) LAST.globe = { cx: cx, cy: cy, R: R, th: th };
    return { svg: out.join(''), R: R, cx: cx, cy: cy };
  }
  /* The orbit seen from above the North Pole: the axis keeps pointing the same
     way (toward the right of the picture's sun at the June solstice). */
  function orbit(x, y, r, day, small, handle){
    LAST.orbit = { x: x, y: y, r: r };
    var a = 2 * Math.PI * (day - 172) / 365, ex = x + Math.cos(a) * r, ey = y - Math.sin(a) * r * 0.62, out = [];
    out.push('<ellipse class="ec-orbit" cx="' + n2(x) + '" cy="' + n2(y) + '" rx="' + n2(r) + '" ry="' + n2(r * 0.62) + '"/>');
    out.push('<circle class="ec-sunball" cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(r * 0.16) + '"/>');
    [['Jun', 0], ['Sep', 90], ['Dec', 180], ['Mar', 270]].forEach(function(m){
      var b = m[1] * RAD; out.push(txt(x + Math.cos(b) * (r + (small ? 14 : 18)), y - Math.sin(b) * (r * 0.62 + 10) + 4, m[0], 'ec-t ec-s ec-muted', 'middle'));
    });
    // explore: Earth is the date handle (drag it around the orbit)
    if(handle) out.push('<circle class="ec-orbit-halo" cx="' + n2(ex) + '" cy="' + n2(ey) + '" r="' + n2(Math.max(11, r * 0.3)) + '"/>');
    out.push('<circle class="ec-earthball" cx="' + n2(ex) + '" cy="' + n2(ey) + '" r="' + n2(Math.max(5, r * 0.12)) + '"/>');
    out.push(arrow(ex, ey, ex - r * 0.3, ey - r * 0.18, 'ec-axisarrow', 5));
    return out.join('');
  }
  /* The noon sky at one latitude: the sun's height, a beam of fixed width and
     its footprint on the ground (1/sin(angle) times wider), the day length. */
  function sky(x0, y0, w, h, ang, dl, ins){
    var out = [], gy = y0 + h - 64, px = x0 + w * 0.6, Rr = Math.min(w * 0.5, (gy - y0) * 0.92);
    out.push('<rect class="ec-skybg" x="' + n2(x0) + '" y="' + n2(y0) + '" width="' + n2(w) + '" height="' + n2(gy - y0) + '" rx="10"/>');
    out.push('<rect class="ec-ground" x="' + n2(x0) + '" y="' + n2(gy) + '" width="' + n2(w) + '" height="14" rx="3"/>');
    out.push(txt(x0 + 10, y0 + 18, 'Noon sky here', 'ec-t ec-b'));
    if(ang > 0){
      var a = ang * RAD, sx = px - Math.cos(a) * Rr, sy = gy - Math.sin(a) * Rr, bw = Math.min(26, w * 0.09), foot = bw / Math.sin(a);
      var nx = -Math.sin(a) * bw / 2, ny = Math.cos(a) * bw / 2;   // half-width across the beam
      var g1 = px - foot / 2, g2 = px + foot / 2;
      out.push('<polygon class="ec-beam" points="' + [sx + nx, sy - ny, sx - nx, sy + ny, g2, gy, g1, gy].map(n2).join(' ').replace(/(\S+) (\S+)( |$)/g, '$1,$2$3') + '"/>');
      out.push('<path class="ec-arc" d="M' + n2(px - 30) + ' ' + n2(gy) + 'A30 30 0 0 1 ' + n2(px - 30 * Math.cos(a)) + ' ' + n2(gy - 30 * Math.sin(a)) + '"/>');
      // the angle's value is the Noon sun readout above the picture; the arc alone shows it
      out.push(sunIcon(sx, sy, 9));
      out.push(line(g1, gy + 6, g2, gy + 6, 'ec-foot'));
    } else {
      out.push(txt(x0 + w / 2, gy - 20, 'The sun does not rise today', 'ec-t ec-b', 'middle'));
    }
    // day length bar
    var by = gy + 50, bx = x0 + 6, bwid = w - 12, d0 = 12 - dl / 2;
    out.push('<rect class="ec-dbar-n" x="' + n2(bx) + '" y="' + n2(by - 8) + '" width="' + n2(bwid) + '" height="10" rx="5"/>');
    if(dl > 0) out.push('<rect class="ec-dbar-d" x="' + n2(bx + bwid * d0 / 24) + '" y="' + n2(by - 8) + '" width="' + n2(bwid * dl / 24) + '" height="10" rx="5"/>');
    out.push(txt(bx, by - 14, 'Daylight (of 24 h)', 'ec-t ec-s ec-b'));
    return out.join('');
  }
  /* Daily sunlight at the top of the atmosphere by latitude, for the date
     (solid) with the two solstices (dashed). */
  function insChart(x0, y0, w, h, decl, lat){
    var L = x0 + 40, Rt = x0 + w - 48, Tp = y0 + 22, B = y0 + h - 26, out = [];
    LAST.chart = { L: L, R: Rt, T: Tp, B: B };
    function X(l){ return L + (l + 90) / 180 * (Rt - L); }
    function Y(v){ return B - v / 560 * (B - Tp); }
    out.push(txt(x0 + 4, y0 + 12, 'Daily sunlight by latitude (W/m², top of the atmosphere)', 'ec-t ec-s ec-b'));
    [0, 100, 200, 300, 400, 500].forEach(function(v){ out.push(line(L, Y(v), Rt, Y(v), 'ec-grid')); out.push(txt(L - 5, Y(v) + 4, String(v), 'ec-t ec-tk', 'end')); });
    // The end labels hang inward, so 90°S never sits on the y axis's 0 (consistency audit 2026-11, C3).
    [-90, -60, -30, 0, 30, 60, 90].forEach(function(l){ out.push(txt(X(l) + (l === -90 ? -2 : l === 90 ? 2 : 0), B + 17, l === 0 ? '0°' : Math.abs(l) + '°' + (l > 0 ? 'N' : 'S'), 'ec-t ec-tk', l === -90 ? 'start' : l === 90 ? 'end' : 'middle')); });
    function curve(d, cls){ var p = []; for(var l = -90; l <= 90; l += 2) p.push(n2(X(l)) + ',' + n2(Y(E.insolation(l, d)))); return '<polyline class="' + cls + '" points="' + p.join(' ') + '"/>'; }
    out.push(curve(trop(), 'ec-ins-ref')); out.push(curve(-trop(), 'ec-ins-ref'));
    out.push(curve(decl, 'ec-ins'));
    out.push(line(L, B, Rt, B, 'ec-axisl'));
    var v = E.insolation(lat, decl);
    out.push(line(X(lat), B, X(lat), Y(v), 'ec-guide'));
    out.push('<circle class="ec-you" cx="' + n2(X(lat)) + '" cy="' + n2(Y(v)) + '" r="5"/>');
    return out.join('');
  }

  /* Winds: the globe seen side-on (latitude by sphere projection), with its
     atmosphere drawn thick along the right edge so the six cells show as loops
     of air: rising with cloud and rain at 0° and 60°, sinking dry at 30° and
     the poles, the loop bottoms running on as the surface winds on the globe.
     A weather balloon rides the surface leg of the cell at its latitude. */
  function windScene(W, H, lat, o){
    o = o || {};
    var phone = W < 560, out = [], G0 = 0.035, TH = 0.36, labW = phone ? 26 : 118, padV = phone ? 24 : 26;
    var R = Math.min((H / 2 - padV) / (1 + G0 + TH + 0.06), (W - labW - 20) / (2 + G0 + TH + 0.06));
    var r1 = R * (1 + G0), r2 = R * (1 + G0 + TH), total = R + r2 + labW;
    var cx = Math.max(10, (W - total) / 2) + R, cy = H / 2;
    /* Drill mode (o.quiz = the steps answered so far): an unlabelled globe with
       only the asked latitude marked; each answer appears once its step is done. */
    var q = o.quiz, end = q && q.cell, show = q ? { rise: q.air || end, belts: q.climate || end, winds: q.wind || end, names: q.cell } : { rise: 1, belts: 1, winds: 1, names: 1 };
    function GY(l){ return cy - R * Math.sin(l * RAD); }
    function P(l, r){ return [cx + r * Math.cos(l * RAD), cy - r * Math.sin(l * RAD)]; }
    if(!o.quiz) LAST.wind = { cx: cx, cy: cy, R: R, r2: r2 };
    // the atmosphere along the lit edge
    out.push('<path class="ec-air" d="M' + n2(cx) + ' ' + n2(cy - r2) + ' A' + n2(r2) + ' ' + n2(r2) + ' 0 0 1 ' + n2(cx) + ' ' + n2(cy + r2) + ' L' + n2(cx) + ' ' + n2(cy + R) + ' A' + n2(R) + ' ' + n2(R) + ' 0 0 0 ' + n2(cx) + ' ' + n2(cy - R) + 'Z"/>');
    // belts on the globe
    out.push('<circle class="ec-globe" cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(R) + '"/>');
    var cid = 'ec-gclip' + (o.quiz ? 'q' : '');
    out.push('<clipPath id="' + cid + '"><circle cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(R) + '"/></clipPath><g clip-path="url(#' + cid + ')">');
    if(show.belts) [[-8, 8, 'wet'], [22, 38, 'dry'], [-38, -22, 'dry'], [52, 68, 'wet'], [-68, -52, 'wet']].forEach(function(b){
      out.push('<rect class="ec-belt-' + b[2] + '" x="' + n2(cx - R) + '" y="' + n2(GY(b[1])) + '" width="' + n2(2 * R) + '" height="' + n2(GY(b[0]) - GY(b[1])) + '"/>');
    });
    out.push('</g>');
    [0, 30, -30, 60, -60].forEach(function(l){ var hw = R * Math.cos(l * RAD); out.push(line(cx - hw, GY(l), cx + hw, GY(l), 'ec-lat' + (l ? '' : ' ec-lat-eq'))); });
    out.push('<circle class="ec-globe-edge" cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(R) + '"/>');
    /* Pass 2 (calm): only the cell in focus is named, and only its two edges carry
       words (the belt on the globe, "Air rises" / "Air sinks" outside). The other
       loops, clouds and suns stay drawn but dimmed. */
    var focus = null;
    [[0, 30], [30, 60], [60, 90], [-30, 0], [-60, -30], [-90, -60]].forEach(function(c){ if((lat >= c[0] && lat < c[1]) || (c[1] === 90 && lat >= 90)) focus = c; });
    function edge(l){ return !focus || l === focus[0] || l === focus[1]; }
    if(show.belts && !phone) [[0, 'Rainy'], [30, 'Deserts'], [-30, 'Deserts'], [60, 'Wet, stormy'], [-60, 'Wet, stormy']].forEach(function(b){
      if(!edge(b[0])) return;
      out.push(txt(cx - R * Math.cos(b[0] * RAD) * 0.62, GY(b[0]) + (b[0] ? 4 : -5), b[1], 'ec-t ec-s ec-b ec-halo ' + (b[1] === 'Deserts' ? 'ec-c-dry' : 'ec-c-wet'), 'middle'));
    });
    // surface winds: trades toward the equator from the east, westerlies, polar easterlies
    if(show.winds) [[15, -1, 1], [45, 1, -1], [75, -1, 1], [-15, -1, -1], [-45, 1, 1], [-75, -1, -1]].forEach(function(b){
      var l = b[0], y = GY(l), hw = R * Math.cos(l * RAD), n = Math.abs(l) > 70 ? 1 : 2, dx = b[1] * Math.min(36, hw * 0.4), dy = b[2] * Math.min(12, (GY(Math.abs(l) - 10) - GY(Math.abs(l) + 10)) * 0.22);
      for(var i = 0; i < n; i++){ var xx = cx + (n === 1 ? 0 : (i ? 0.25 : -0.45) * hw); out.push(arrow(xx - dx / 2, y - dy / 2, xx + dx / 2, y + dy / 2, 'ec-wind', 10, 5.5)); }
    });
    /* The cells: [from, to, name, latitude where its air rises]. Each loop is a
       rounded box in (latitude, height) bent around the globe; its air goes up
       at the rising edge, along the top toward the sinking edge, down, and
       back along the surface. */
    var mDeg = phone ? 3.2 : 2.6, pad = (r2 - r1) * 0.09, motion = !o.quiz && !T.reduced();
    var cells = [[0, 30, 'Hadley', 0], [30, 60, 'Ferrel', 60], [60, 90, 'Polar', 60], [-30, 0, 'Hadley', 0], [-60, -30, 'Ferrel', -60], [-90, -60, 'Polar', -60]];
    var selCell = null;
    cells.forEach(function(c){
      var a0 = c[0] + mDeg, a1 = c[1] - mDeg, am = (a0 + a1) / 2, ha = (a1 - a0) / 2, rm = (r1 + r2) / 2, hr = (r2 - r1) / 2 - pad;
      var sel = (lat >= c[0] && lat < c[1]) || (c[1] === 90 && lat >= 90), dir = c[3] === c[0] ? -1 : 1, e = 0.28;
      function at(t){ var ct = Math.cos(t), stt = Math.sin(t); return P(am + ha * (ct < 0 ? -1 : 1) * Math.pow(Math.abs(ct), e), rm + hr * (stt < 0 ? -1 : 1) * Math.pow(Math.abs(stt), e)); }
      var pts = [];
      for(var i = 0; i <= 96; i++){ pts.push(at(dir * i / 96 * 2 * Math.PI)); }
      var d = 'M' + pts.map(function(p){ return n2(p[0]) + ' ' + n2(p[1]); }).join(' L') + 'Z';
      var g = '<g class="ec-cell' + (sel ? ' is-on' : '') + '"><path class="ec-loop" d="' + d + '"/>';
      if(show.rise){
        [0, 0.5, 1, 1.5].forEach(function(k){
          var t = k * Math.PI, p0 = at(t), p1 = at(t + dir * 0.06), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, hh = phone ? 6 : 8;
          g += arrow(p0[0] - dx / L * hh, p0[1] - dy / L * hh, p0[0] + dx / L * hh * 0.4, p0[1] + dy / L * hh * 0.4, 'ec-cellarrow', hh);
        });
        if(motion) for(var j = 0; j < 3; j++) g += '<circle class="ec-parcel" r="' + (phone ? 2.2 : 2.8) + '"><animateMotion dur="9s" repeatCount="indefinite" begin="' + (-j * 3) + 's" path="' + d + '"/></circle>';
      }
      var nb = sel ? Math.max(a0 + 1, Math.min(a1 - 1, lat)) : am, pm = P(sel ? (nb > am ? am - ha * 0.45 : am + ha * 0.45) : am, rm + hr * 0.1), fs = phone ? 10 : 12;
      if(show.names && sel) g += txt(pm[0], pm[1] + fs * 0.36, c[2], 'ec-t ec-b ec-celln ec-halo', 'middle', ' style="font-size:' + fs + 'px"');
      else if(sel) g += txt(pm[0], pm[1] + 4, '?', 'ec-t ec-b ec-celln', 'middle');
      g += '</g>';
      if(sel) selCell = { a0: a0, a1: a1, r: r1 + pad };
      out.push(g);
    });
    // rising and sinking columns: cloud and rain where air rises, sun and dry air where it sinks
    [[90, 'sink'], [60, 'rise'], [30, 'sink'], [0, 'rise'], [-30, 'sink'], [-60, 'rise'], [-90, 'sink']].forEach(function(r){
      var l = r[0], tk = P(l, R + 1), tk2 = P(l, R - 6);
      if(Math.abs(l) < 90){ out.push(line(tk2[0], tk2[1], tk[0], tk[1], 'ec-lat')); var tl = P(l, R - 16); out.push(txt(tl[0], tl[1] + 4, Math.abs(l) + '°', 'ec-t ec-tk ec-halo', 'middle')); }
      if(!show.rise) return;
      var wet = show.belts, rise = r[1] === 'rise', cs = phone ? 6 : 9, on = edge(l);
      if(!on) out.push('<g class="ec-dimmed">');
      if(wet && rise){
        var cp = P(l, r2 + cs * 0.4), rb = P(l, r1 + 2);
        out.push(cloud(cp[0] + cs * 0.2, cp[1] + cs * 0.2, cs, 'ec-cloud'));
        for(var k = -1; k <= 1; k++){ var q0 = P(l + k * mDeg * 0.45, r2 - 2), q1 = P(l + k * mDeg * 0.45, r1 + (r2 - r1) * 0.55); out.push(line(q0[0], q0[1], q1[0], q1[1], 'ec-rain ec-rain-d')); }
        void rb;
      } else if(wet && Math.abs(l) < 90){ var sp = P(l, r2 + cs * 1.1); out.push(sunIcon(sp[0], sp[1], phone ? 3.5 : 5)); }
      if(!on){ out.push('</g>'); return; }
      if(!phone){
        // the belt on the globe already says rainy or desert, so the edge word names only the air's motion
        var lp = P(l, r2 + (wet && (rise || Math.abs(l) < 90) ? 34 : 12)), word = (rise ? 'Air rises' : 'Air sinks') + (wet && Math.abs(l) === 90 ? ': cold, dry' : '');
        if(Math.abs(l) === 90) lp = [cx + 10, cy - (l > 0 ? 1 : -1) * (r2 + 8) + (l > 0 ? 0 : 8)];
        out.push(txt(lp[0] + (Math.abs(l) < 90 ? 4 : 0), lp[1] + 4, word, 'ec-t ec-s ec-b ec-halo ' + (rise ? 'ec-c-wet' : 'ec-c-dry')));
      }
    });
    // the balloon: on the surface leg of its cell, its string to the ground
    var ba = selCell ? Math.max(selCell.a0 + 1, Math.min(selCell.a1 - 1, lat)) : lat, bs = phone ? 0.75 : 1;
    var gnd = P(lat, R), bp = P(ba, (selCell ? selCell.r : r1) + 10 * bs), u = [Math.cos(ba * RAD), -Math.sin(ba * RAD)];
    out.push('<g class="ec-balloon">' + line(gnd[0], gnd[1], bp[0] - u[0] * 9 * bs, bp[1] - u[1] * 9 * bs, 'ec-bstring') +
      '<rect class="ec-bbox" x="' + n2(bp[0] - u[0] * 11 * bs - 3) + '" y="' + n2(bp[1] - u[1] * 11 * bs - 3) + '" width="6" height="6" rx="1"/>' +
      '<ellipse class="ec-benv" cx="' + n2(bp[0]) + '" cy="' + n2(bp[1]) + '" rx="' + n2(8 * bs) + '" ry="' + n2(9 * bs) + '" transform="rotate(' + n2(90 - ba) + ' ' + n2(bp[0]) + ' ' + n2(bp[1]) + ')"/>' +
      '<circle class="ec-bhi" cx="' + n2(bp[0] - 2.5 * bs) + '" cy="' + n2(bp[1] - 3 * bs) + '" r="' + n2(2.2 * bs) + '"/></g>');
    out.push('<circle class="ec-bdot" cx="' + n2(gnd[0]) + '" cy="' + n2(gnd[1]) + '" r="3"/>');
    return out.join('');
  }
  function shadowScene(W, H, S, at, o){
    o = o || {};
    var out = [], L = 40, Rt = W - 10, Tp = 12, B = H - 16, zmax = Math.max(4.5, S.H + 1.8), phone = W < 560;
    function X(u){ return L + u * (Rt - L); }
    function Y(z){ return B - z / zmax * (B - Tp); }
    function ground(u){ var d = (u - 0.52) / 0.17; return S.H * Math.exp(-d * d * 0.9); }
    if(!o.quiz) LAST.shadow = { B: B, Tp: Tp, zmax: zmax };
    function pz(u){ return ground(u) + 0.2 * zmax / 4.5; }
    out.push('<rect class="ec-skybg" x="' + L + '" y="' + Tp + '" width="' + n2(Rt - L) + '" height="' + n2(B - Tp) + '"/>');
    for(var z = 0; z <= zmax + 0.01; z += 1){ out.push(line(L, Y(z), Rt, Y(z), 'ec-grid')); out.push(txt(L - 5, Y(z) + 4, z + ' km', 'ec-t ec-tk', 'end')); }
    // the cloud base
    var up = function(u){ return u < 0.52; };
    if(S.cloud) out.push(line(L, Y(S.lcl), X(0.6), Y(S.lcl), 'ec-cbase'));
    // terrain
    var g = [n2(X(0)) + ',' + n2(B)];
    for(var u = 0; u <= 1.0001; u += 0.01) g.push(n2(X(u)) + ',' + n2(Y(ground(u))));
    g.push(n2(X(1)) + ',' + n2(B));
    out.push('<rect class="ec-sea" x="' + L + '" y="' + n2(B - 2) + '" width="' + n2(X(0.16) - L) + '" height="8"/>');
    out.push('<polygon class="ec-mtn" points="' + g.join(' ') + '"/>');
    // windward: clouds, rain and forest; lee: desert
    if(S.cloud){
      for(var c = 0; c < 4; c++){
        var uc = 0.2 + c * 0.075, zc = Math.max(S.lcl + 0.3, pz(uc) + 0.4);
        if(pz(uc + 0.04) < S.lcl - 0.05 && c < 3) continue;
        out.push(cloud(X(uc), Y(zc), phone ? 8 : 10));
        out.push(rain(X(uc), Y(zc) + 8, phone ? 8 : 10, 4, Math.max(8, Y(ground(uc)) - Y(zc) - 12)));
      }
    }
    for(var t = 0; t < 6; t++){ var ut = 0.2 + t * 0.045, gz = Y(ground(ut)); out.push(S.cloud ? '<path class="ec-tree" d="M' + n2(X(ut)) + ' ' + n2(gz - 14) + 'l6 12h-12z"/>' : '<path class="ec-shrub" d="M' + n2(X(ut) - 4) + ' ' + n2(gz) + 'q4 -8 8 0z"/>'); }
    for(var d = 0; d < 4; d++){ var ud = 0.74 + d * 0.06, gd = Y(ground(ud)); out.push(S.cloud ? '<path class="ec-cactus" d="M' + n2(X(ud)) + ' ' + n2(gd) + 'v-12m0 5h-4v-4m4 2h4v-5"/>' : '<path class="ec-shrub" d="M' + n2(X(ud) - 4) + ' ' + n2(gd) + 'q4 -8 8 0z"/>'); }
    // the air's path
    var path = []; for(var v = 0.05; v <= 0.95; v += 0.01) path.push(n2(X(v)) + ',' + n2(Y(pz(v))));
    out.push('<polyline class="ec-path" points="' + path.join(' ') + '"/>');
    out.push(arrow(X(0.03), Y(pz(0.05)), X(0.1), Y(pz(0.1)), 'ec-wind', 8));
    // temperatures where they change
    var pts = [{ u: 0.06, T: S.T0, s: 'Start ' + f0(S.T0) + ' °C', a: 'start' }];
    if(S.cloud){ var ul = 0.52 - 0.17 * Math.sqrt(Math.log(S.H / Math.max(0.01, S.lcl)) / 0.9); if(isFinite(ul)) pts.push({ u: ul, s: 'Cloud base ' + f1(S.lcl) + ' km, ' + f1(S.Tc) + ' °C', a: 'end', cb: true }); }
    pts.push({ u: 0.52, s: 'Summit ' + f1(S.Ttop) + ' °C', a: 'middle', top: true });
    pts.push({ u: 0.95, s: 'Far side ' + f1(S.Tlee) + ' °C', a: 'end' });
    /* Pass 2 (Explore): each temperature sits where it happens on the air's path,
       and only the two that make the point (start, far side) carry a number; the
       summit and cloud base are in Numbers & setup. The drill keeps its column. */
    if(!o.hide){
      if(S.cloud) out.push(txt(L + 6, Y(S.lcl) - 6, 'Cloud base', 'ec-t ec-s ec-b ec-c-wet ec-halo'));
      out.push(tag(X(0.03), Y(pz(0.05)) - 24, pts[0].s, '', 'start'));
      out.push(tag(X(0.97), Y(pz(0.95)) - 22, pts[pts.length - 1].s, 'ec-tag-you', 'end'));
      pts = [];
    }
    pts.forEach(function(p){
      var hide = o.hide && ((p.top && o.hide.top) || (p.u > 0.9 && o.hide.lee));
      var y = Y(pz(p.u)) - (p.top ? 14 : 10);
      // the summit on the summit; start, cloud base and far side in a column
      // under the leeward heading, clear of the air's path, the rain and Enlarge
      var txtS = hide ? (p.top ? 'Summit ? °C' : 'Far side ? °C') : p.s;
      if(p.top){ out.push(tag(X(p.u), y, txtS, 'ec-tag-you', 'middle')); return; }
      var row = p.cb ? 1 : p.u > 0.9 ? 2 : 0;
      var colY = Tp + 42 + row * 24, peakY = Y(pz(0.52)) - 14;
      if(phone && Math.abs(colY - peakY) < 22 + 48) colY = peakY + 30 + row * 24;
      out.push(tag(X(0.99), colY, txtS, p.cb ? 'ec-tag-wet' : p.u > 0.9 ? 'ec-tag-you' : '', 'end'));
    });
    if(at != null){
      var pu = 0.05 + at * 0.9;
      out.push('<circle class="ec-parcel" cx="' + n2(X(pu)) + '" cy="' + n2(Y(pz(pu))) + '" r="8"/>');
    }
    // A phone has room for both headings only in their short form (they ran into each other; audit 2026-11, C3).
    out.push(txt(X(0.01), Tp + 16, phone ? 'Windward' : 'Ocean side (windward)', 'ec-t ec-s ec-b ec-c-wet ec-halo'));
    out.push(txt(X(0.99), Tp + 16, phone ? 'Leeward: rain shadow' : 'Rain shadow (leeward)', 'ec-t ec-s ec-b ec-c-dry ec-halo', 'end'));
    return out.join('');
  }
  /* temperature of the parcel at fraction at (0 to 1) along its path */
  function parcelT(S, at){
    var u = 0.05 + at * 0.9, d = (u - 0.52) / 0.17, z = S.H * Math.exp(-d * d * 0.9);
    if(u <= 0.52){ return z <= S.lcl ? S.T0 - 10 * z : S.Tc - 6 * (z - S.lcl); }
    return S.Ttop + 10 * (S.H - z);
  }

  /* El Niño: the equatorial Pacific, west (Indonesia) to east (Peru). */
  function ensoPanel(x0, y0, w, h, a, uid, o){
    o = o || {};
    var P = E.enso(a), out = [], sea = y0 + h * 0.52, bot = y0 + h - 4, xl = x0 + w * 0.12, xr = x0 + w * 0.9, phone = w < 520;
    function X(u){ return xl + u * (xr - xl); }
    var dS = (bot - sea - 6) / 260;
    function thermo(u){ return sea + dS * (P.dW + (P.dE - P.dW) * Math.pow(u, 1.4)); }
    var warmTo = Math.max(0.08, Math.min(0.92, 0.42 + 0.26 * a));
    out.push('<defs><linearGradient id="' + uid + '-w" x1="0" x2="1" y1="0" y2="0"><stop offset="0" class="ec-sst-hot"/><stop offset="' + n2(Math.max(0.02, warmTo - 0.18)) + '" class="ec-sst-hot"/><stop offset="' + n2(warmTo) + '" class="ec-sst-mid"/><stop offset="' + n2(Math.min(0.99, warmTo + 0.25)) + '" class="ec-sst-cool"/><stop offset="1" class="ec-sst-cool"/></linearGradient></defs>');
    out.push('<rect class="ec-skybg" x="' + n2(x0) + '" y="' + n2(y0) + '" width="' + n2(w) + '" height="' + n2(sea - y0) + '"/>');
    out.push('<rect class="ec-deep" x="' + n2(xl) + '" y="' + n2(sea) + '" width="' + n2(xr - xl) + '" height="' + n2(bot - sea) + '"/>');
    var tp = []; for(var u = 0; u <= 1.0001; u += 0.02) tp.push(n2(X(u)) + ',' + n2(thermo(u)));
    out.push('<polygon fill="url(#' + uid + '-w)" class="ec-warm" points="' + n2(X(0)) + ',' + n2(sea) + ' ' + tp.join(' ') + ' ' + n2(X(1)) + ',' + n2(sea) + '"/>');
    out.push('<polyline class="ec-thermo" points="' + tp.join(' ') + '"/>');
    if(!o.compact || !phone) out.push(txt(X(0.03), thermo(0.03) + 15, 'Thermocline', 'ec-t ec-s ec-on-deep'));
    // land: west (Indonesia, Australia) and east (South America)
    out.push('<path class="ec-land" d="M' + n2(x0) + ' ' + n2(bot) + 'V' + n2(sea - h * 0.05) + 'Q' + n2(x0 + w * 0.06) + ' ' + n2(sea - h * 0.1) + ' ' + n2(xl + 2) + ' ' + n2(sea) + 'V' + n2(bot) + 'Z"/>');
    out.push('<path class="ec-land" d="M' + n2(xr - 2) + ' ' + n2(bot) + 'V' + n2(sea) + 'L' + n2(xr + w * 0.03) + ' ' + n2(sea - h * 0.06) + 'L' + n2(xr + w * 0.06) + ' ' + n2(sea - h * 0.2) + 'L' + n2(x0 + w) + ' ' + n2(sea - h * 0.26) + 'V' + n2(bot) + 'Z"/>');
    out.push(txt(x0 + 4, sea + 16, phone ? 'Indonesia' : 'Indonesia, Australia', 'ec-t ec-s ec-b ec-halo'));
    out.push(txt(x0 + w - 4, sea - h * 0.06 + 16, 'Peru', 'ec-t ec-s ec-b ec-halo', 'end'));
    // upwelling off Peru
    var up = P.upwell, nU = Math.round(up * 2.2);
    for(var k = 0; k < nU; k++){ var ux = X(0.97 - k * 0.07); out.push(arrow(ux, Math.min(bot - 6, thermo(0.97 - k * 0.07) + 26), ux, sea + 6, 'ec-upwell', 7)); }
    var fish = Math.max(0, Math.round((up - 0.35) * 3.2));
    for(var fz = 0; fz < fish; fz++){ var fx = X(0.84 - fz * 0.07), fy = sea + 14 + (fz % 2) * 9; out.push('<path class="ec-fish" d="M' + n2(fx) + ' ' + n2(fy) + 'q6 -5 12 0q-6 5 -12 0zm12 0l5 -4v8z"/>'); }
    // Walker circulation: rising (rain) over rainX, east aloft, sinking in the east, trade winds west at the surface
    var rx = X(P.rainX), top = y0 + Math.max(36, h * 0.14), sinkX = X(Math.min(0.92, Math.max(P.rainX + 0.3, 0.8)));
    var thick = Math.max(0.8, 3.2 * P.trade);
    out.push(cloud(rx, top + 12, phone ? 9 : 12));
    out.push(rain(rx, top + 22, phone ? 9 : 12, 5, sea - top - 30));
    out.push(arrow(rx + 22, top + 2, sinkX - 6, top + 2, 'ec-walker', 7));
    out.push(arrow(sinkX, top + 8, sinkX, sea - 26, 'ec-walker', 7));
    out.push('<g style="stroke-width:' + n2(thick) + 'px">' + arrow(sinkX - 6, sea - 14, rx + 18, sea - 14, 'ec-trade', 6 + thick * 1.5, 3 + thick) + '</g>');
    // the label starts right of the rain, so it never sits on the streaks
    var tl = (P.trade < 0.55 ? 16 : P.trade > 1.4 ? 18 : 11) * 6.6, fits = sinkX - 12 - (rx + 18) >= tl;
    out.push(txt(rx + (phone ? 16 : 20), fits ? sea - 24 : sea + 16, P.trade < 0.55 ? 'Trade winds weak' : P.trade > 1.4 ? 'Trade winds strong' : 'Trade winds', 'ec-t ec-s ec-b ec-halo', 'start'));
    if(sinkX < x0 + w - 30) out.push(sunIcon(sinkX + 18, top + 22, 5));
    // what it means on land
    if(P.state === 'nino'){ out.push(tag(x0 + 4, sea - h * 0.13, 'Drought', 'ec-tag-dry')); out.push(tag(x0 + w - 4, sea - h * 0.3, 'Floods', 'ec-tag-wet', 'end')); }
    if(P.state === 'nina'){ out.push(tag(x0 + 4, sea - h * 0.13, 'Heavy rain', 'ec-tag-wet')); out.push(tag(x0 + w - 4, sea - h * 0.3, 'Dry', 'ec-tag-dry', 'end')); }
    // single panel: the name and anomaly are the readouts above the picture (pass 2)
    if(o.title || o.quiz) out.push(tag(x0 + 6, y0 + 20, o.title || (P.name + ' (Niño 3.4 ' + (a > 0 ? '+' : a < 0 ? '−' : '') + f1(Math.abs(a)) + ' °C)'), P.state === 'nino' ? 'ec-tag-nino' : P.state === 'nina' ? 'ec-tag-nina' : ''));
    if(!o.compact) out.push(txt(X(0.5), bot - 8, 'Cold deep water', 'ec-t ec-s ec-on-deep', 'middle'));
    return out.join('');
  }

  /* ======================================================= explore */
  /* ------------------------------------------------------- explore (tools v2) */
  /* docs/tools-v2-apenv-earth-climate-brief.md. Four tabs, one idea each, the main control on the picture:
       Seasons      drag Earth round its orbit (the axis keeps pointing the same way); your town at noon beside it: the
                    sun's height over a house, the house's shadow, the beam spread on the ground, the day's length.
                    Latitude is a quiet knob in the town. Play runs a year.
       Winds        drag the weather balloon along the globe: its cell lights up, with its surface wind and whether
                    the air rises (clouds, rain) or sinks (deserts).
       Rain shadow  drag the mountain's peak: the air parcel (a bubble with its thermometer) climbs, cools, makes a
                    cloud at the cloud base, rains on the windward side, then sinks and warms on the far side.
                    Humidity is a quiet knob on the sea.
       El Niño      drag the trade wind arrow from strong (La Niña) to weak (El Niño): the warm water, the rain clouds
                    and the thermocline move together; the upwelling and the fish off Peru follow. */
  var SC = [{ value: 'sun', label: 'Seasons' }, { value: 'winds', label: 'Winds' }, { value: 'shadow', label: 'Rain shadow', short: 'Rain' }, { value: 'enso', label: 'El Niño' }];
  var ECC = 0.0167, AU = 149.6;   // orbit eccentricity; mean distance, million km (perihelion about January 3)
  function sunDist(day){ var nu = (day - 3) / 365.25 * 2 * Math.PI; return AU * (1 - ECC * ECC) / (1 + ECC * Math.cos(nu)); }

  function explore(host, data){
    var K = window.LevlKit2, X0 = data.explore || {};
    var st = { tab: 'sun', day: 172, lat: 40, wlat: 15, H: X0.H || 3, rh: X0.rh || 75, T0: X0.T0 || 25, px: 1, a: 0, mode: 'explore', take: false };
    try{ var q = new URLSearchParams(location.search).get('ch'), m = /scene=(\w+)/.exec(location.hash); var v = q || (m && m[1]); if(SC.some(function(s){ return s.value === v; })) st.tab = v; }catch(e){}
    var LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0;
    var stage = document.createElement('div'); stage.className = 'ecv';
    var tabs = K.tabs({ label: 'Earth and climate', value: st.tab, big: true, items: SC, onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { sun: 'Why the tilt, not the distance, makes the seasons', winds: 'Where air rises and sinks, and the winds it drives', shadow: 'Why one side of a mountain is wet and the other dry', enso: 'What weaker trade winds do to the Pacific' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'ecv-scene'; window.LevlFx.live(sceneBox);
    sceneBox.innerHTML = '<svg class="ecv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="ecv-bg"></g><g class="ecv-dyn"></g></svg><div class="ecv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.ecv-bg'), gDyn = svg.querySelector('.ecv-dyn'), fade = sceneBox.querySelector('.ecv-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'ecv-lines';
    var cause = K.cause({ label: 'Why' });
    var player = K.player({ min: 1, max: 365, speed: 55, labels: { play: 'Play a year', again: 'Play a year' },
      get: function(){ return st.day; }, set: function(v){ st.day = v; cEarth.value(Math.round(v)); paint(); },
      before: function(){ hideCue(true); st.take = false; if(st.day >= 365) st.day = 1; }, onEnd: function(){ st.take = true; paint(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(cause.el); lines.appendChild(player.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'ecv-ref';

    /* ---------------------------------------------------- helpers */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 10, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 3, G.W - w - 3); return { svg: '<g class="ecv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>', box: [x0, y - h / 2, w, h] }; }
    function arr(x1, y1, x2, y2, cls, hs){ var h = hs || 9, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bx = x2 - ux * h, by = y2 - uy * h, k = h * 0.6;
      return '<g class="' + cls + '"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx) + '" y2="' + r1(by) + '"/><polygon points="' + r1(x2) + ',' + r1(y2) + ' ' + r1(bx - uy * k) + ',' + r1(by + ux * k) + ' ' + r1(bx + uy * k) + ',' + r1(by - ux * k) + '"/></g>'; }
    function cloudP(x, y, s, cls){ var w = 66 * s, dark = /rain/.test(cls || ''); return A.cloud(x - w * 0.45, y + 10 * s, w, { i: Math.round(x + y) % 3, amp: 5, foot: dark ? '#A9BACB' : '#DDE8F1', top: dark ? '#E3EAF0' : '#fff' }); }
    function rainP(x0, x1, y0, y1, n){ var o = ''; if(y1 - y0 < 8) return o; for(var i = 0; i < n; i++){ var x = x0 + (x1 - x0) * (i + 0.5) / n; o += stream('M' + r1(x) + ' ' + r1(y0) + 'L' + r1(x - (y1 - y0) * 0.12) + ' ' + r1(y1), 'ecv-rain', 1.8, [8, 0, 20], (0.55 + (i * 7 % 4) * 0.07).toFixed(2), '#3E8FCB'); } return o; }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 110 : 76;
      if(phone) return clamp(window.innerHeight - lh - 30, 480, 660);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 430, 780);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 760 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // Seasons: space and the town side by side, or stacked
      if(g.wide){ g.sp = { x: 0, y: 0, w: Math.round(W * 0.56), h: H }; g.tp = { x: g.sp.w + 8, y: 0, w: W - g.sp.w - 8, h: H }; }
      else { var sh = Math.round(H * 0.47); g.sp = { x: 0, y: 0, w: W, h: sh }; g.tp = { x: 0, y: sh + 6, w: W, h: H - sh - 6 }; }
      var S = g.sp; g.re = clamp(Math.min(S.w, S.h) * 0.1, 24, 44); g.rs = clamp(Math.min(S.w, S.h) * 0.09, 18, 40);
      // the orbit leaves room outside it for the knob beside Earth (re + 22) and the knob itself
      g.o = { cx: S.x + S.w / 2, cy: S.y + S.h * 0.54, rx: Math.min(S.w * 0.36, S.w / 2 - g.re - 22 - 24), ry: Math.min(S.h * 0.27, S.h * 0.46 - g.re - 22 - 20) };
      // the town: ground, the house, the sun's arc
      var Tp = g.tp; g.town = { gy: Tp.y + Tp.h - (g.phone ? 64 : 76), hx: Tp.x + Tp.w * 0.36, R: Math.min(Tp.w * 0.5, Tp.h * 0.62) };
      // Winds: the globe and its air on the right limb
      g.gx = g.phone ? W * 0.4 : W * 0.4; g.gcy = H * 0.5; g.R = Math.min(H * 0.36, W * (g.phone ? 0.3 : 0.26)); g.shell = g.R * 0.34;
      // the wet and dry belts card fills the space the globe leaves: on the right when wide, below it on a phone
      // (review S8, 2026-12-20: rule 12, no empty bands)
      g.belt = null;
      var bx0 = g.gx + g.R + g.shell + 120;
      if(!g.phone && W - bx0 >= 250) g.belt = { x: bx0, y: g.gcy - 120, w: W - bx0 - 24 };
      else if(g.phone){ g.gcy = Math.max(g.R + g.shell + 34, H * 0.4); if(H - (g.gcy + g.R + g.shell + 18) >= 160) g.belt = { x: 14, y: g.gcy + g.R + g.shell + 22, w: W - 28 }; else g.gcy = H * 0.5; }
      // Rain shadow: the profile
      g.y0 = H - (g.phone ? 74 : 70); g.top = g.phone ? 64 : 54; g.kpx = (g.y0 - g.top) / 5.6; g.peakX = W * 0.5; g.seaX = W * 0.17; g.leeX = W * 0.83;
      // El Niño: the section
      g.sea = H * 0.42; g.bot = H - 14; g.wl = W * 0.075; g.el = W * 0.925; g.dk = (g.bot - g.sea - 10) / 230;
      return g;
    }

    /* ---------------------------------------------------- controls on the picture */
    function orbitAt(d, out){ var th = (180 + (d - 172) / 365.25 * 360) * Math.PI / 180, k = out || 0; return [G.o.cx + (G.o.rx + k) * Math.cos(th), G.o.cy - (G.o.ry + k * 0.8) * Math.sin(th)]; }
    /* the knob rides just outside the orbit, beside Earth (so it never covers Earth); a press on Earth drags it too */
    function knobAt(d){ return orbitAt(d, G.re + 22); }
    var cEarth = K.handle(layer, { key: 'apenv-ec-earth', label: 'Date: drag Earth round its orbit', value: st.day, min: 1, max: 365, step: 1, chip: false,
      at: function(v){ return G ? knobAt(v) : [0, 0]; },
      pick: function(x, y){ var th = Math.atan2(-(y - G.o.cy) / G.o.ry, (x - G.o.cx) / G.o.rx) * 180 / Math.PI, d = 172 + (th - 180) / 360 * 365.25; d = ((Math.round(d) - 1) % 365 + 365) % 365 + 1; return d; },
      dir: function(v){ if(!G) return 0; var a = orbitAt(v), b = orbitAt(v + 3); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      valuetext: function(v){ return E.dateOf(v).text + ': noon sun ' + f1(E.noonAngle(st.lat, E.declination(v))) + '° at ' + E.latText(st.lat); },
      onStart: function(){ player.stop(); st.take = false; hideCue(true); }, onInput: function(v){ st.day = v; tourDid('earth'); paint(); } });
    var cLat = K.drag(layer, { label: 'Latitude of the town', min: -80, max: 80, step: 1, value: st.lat, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return E.latText(v); }, tag: function(v){ return 'Town at ' + E.latText(v); }, tagSide: 'up',
      onInput: function(v){ st.lat = v; st.take = false; tourDid('lat'); paint(); } });
    var cBal = K.handle(layer, { key: 'apenv-ec-balloon', label: 'Weather balloon: drag it to a latitude', value: st.wlat, min: -88, max: 88, step: 1, chip: false,
      at: function(v){ if(!G) return [0, 0]; var rr = G.R + G.shell * 0.5, a = v * Math.PI / 180; return [G.gx + rr * Math.cos(a), G.gcy - rr * Math.sin(a)]; },
      pick: function(x, y){ var a = Math.atan2(-(y - G.gcy), Math.max(1, x - G.gx)) * 180 / Math.PI; return Math.round(clamp(a, -88, 88)); },
      dir: function(v){ return -90 - v; }, valuetext: function(v){ var b = E.band(v); return E.latText(v) + ': ' + b.cell + ' cell, ' + b.wind.toLowerCase(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ st.wlat = v; tourDid('balloon'); paint(); } });
    var cPeak = K.drag(layer, { key: 'apenv-ec-peak', label: 'Mountain height: drag the peak', min: 0.5, max: 5, step: 0.1, value: st.H, chip: false, track: [0, 0, 0, 1],
      valuetext: function(v){ return f1(v) + ' km high'; }, tag: function(v){ return f1(v) + ' km'; }, tagSide: 'right',
      onInput: function(v){ st.H = v; st.px = 1; stopParcel(); hideCue(true); tourDid('peak'); paint(); }, onEnd: function(){ runParcel(); } });
    var cRh = K.drag(layer, { label: 'Humidity of the ocean air', min: 30, max: 95, step: 5, value: st.rh, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return v + '% humidity'; }, tag: function(v){ return 'Humid ' + v + '%'; }, tagSide: 'up',
      onInput: function(v){ st.rh = v; st.px = 1; stopParcel(); tourDid('rh'); paint(); }, onEnd: function(){ runParcel(); } });
    var cTrade = K.drag(layer, { key: 'apenv-ec-trade', label: 'Trade winds: drag from strong (La Niña) to weak (El Niño)', min: -2.5, max: 2.5, step: 0.1, value: st.a, chip: false, track: [0, 0, 1, 0],
      valuetext: function(v){ var e = E.enso(v); return 'Trade winds ' + tradeWord(e) + ': Niño 3.4 ' + (v > 0 ? '+' : v < 0 ? '−' : '') + f1(Math.abs(v)) + ' °C, ' + e.name; }, tag: function(v){ return 'Trade winds: ' + tradeWord(E.enso(v)); }, tagSide: 'up',
      onInput: function(v){ st.a = Math.round(v * 10) / 10; hideCue(true); tourDid('trade'); paint(); } });
    function tradeWord(e){ return e.trade > 1.4 ? 'very strong' : e.trade > 1.12 ? 'strong' : e.trade > 0.88 ? 'normal' : e.trade > 0.45 ? 'weak' : 'very weak'; }
    var CUE = { sun: ['Drag Earth', 'apenv-ec-earth'], winds: ['Drag the balloon', 'apenv-ec-balloon'], shadow: ['Drag the peak', 'apenv-ec-peak'], enso: ['Drag the trade winds', 'apenv-ec-trade'] };
    var cues = {};
    SC.forEach(function(s){ cues[s.value] = K.cue(layer, { key: CUE[s.value][1], text: CUE[s.value][0], side: s.value === 'enso' || s.value === 'winds' ? 'below' : s.value === 'shadow' ? 'left' : 'above', at: function(){ return G ? cueAt(s.value) : [0, 0]; } }); });
    function cueAt(t){
      if(t === 'sun'){ var p = knobAt(st.day); return [p[0], p[1] - 24]; }
      if(t === 'winds'){ var b = cBal; var rr = G.R + G.shell * 0.5, a = st.wlat * Math.PI / 180; return [G.gx + rr * Math.cos(a), G.gcy - rr * Math.sin(a) + 26]; }
      if(t === 'shadow') return [G.peakX - 26, G.y0 - st.H * G.kpx];
      return [G.ttx(st.a), G.ty + 26];
    }
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function hideAllCues(){ SC.forEach(function(s){ if(cues[s.value].active()) cues[s.value].hide(false); }); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      stopAll(); hideAllCues(); st.tab = v; st.take = false;
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search); }catch(e){}
      xfade(); layoutNow(true); refHtml();
      if(st.mode === 'explore') cues[v].show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function stopAll(){ player.stop(); stopParcel(); }

    /* ---------------------------------------------------- the rain shadow's parcel */
    var parcelOn = false;
    function stopParcel(){ parcelOn = false; cancelAnimationFrame(raf); raf = 0; }
    function runParcel(){
      stopParcel();
      if(K.reduced()){ st.px = 1; xfade(); paint(); return; }
      st.px = 0; parcelOn = true; var t0 = 0;
      function fr(t){ if(!parcelOn) return; if(!t0) t0 = t; st.px = Math.min(1, (t - t0) / 3600); paint(); if(st.px < 1) raf = requestAnimationFrame(fr); else { parcelOn = false; raf = 0; } }
      raf = requestAnimationFrame(fr);
    }
    /* the parcel's path: a fraction f (0..1) of the trip -> [x, height in km, side] */
    function trip(f, S){ return E.parcelTrip(f, G, S.H); }
    function parcelTemp(S, h, side){ return E.parcelTemp(S, h, side); }
    function profX(h, side){ return side <= 1 ? G.seaX + (G.peakX - G.seaX) * h / st.H : G.peakX + (G.leeX - G.peakX) * (1 - h / st.H); }

    /* ---------------------------------------------------- paint */
    var drawnKey = '';
    function paint(){
      if(!G) return;
      var key = st.tab + '/' + G.W + 'x' + G.H;
      if(drawnKey !== key){ drawnKey = key; defsOnce(); gBg.innerHTML = ({ sun: bgSun, winds: bgWinds, shadow: bgShadow, enso: bgEnso })[st.tab](); }
      var showC = { sun: [cEarth, cLat], winds: [cBal], shadow: [cPeak, cRh], enso: [cTrade] };
      [cEarth, cLat, cBal, cPeak, cRh, cTrade].forEach(function(c){ c.hide(showC[st.tab].indexOf(c) < 0); });
      player.el.hidden = st.tab !== 'sun';
      ({ sun: paintSun, winds: paintWinds, shadow: paintShadow, enso: paintEnso })[st.tab]();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    var A = window.LevlFx.art, ART = '../../assets/course/scene/';
    /* moving air or water: a dashed streak that runs along the path */
    function stream(d, cls, wd, dash, dur, col){ return '<path class="fx-flow ' + cls + '" style="--fx-d:' + dur + 's;--fx-x:-' + dash[2] + 'px" d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + wd + '" stroke-linecap="round" stroke-dasharray="' + dash[0] + ' ' + (dash[2] - dash[0]) + '"/>'; }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML = '<radialGradient id="ecv-sunG"><stop offset="0" class="ecv-sun0"/><stop offset="0.6" class="ecv-sun1"/><stop offset="1" class="ecv-sun2"/></radialGradient>' +
        '<linearGradient id="ecv-space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-sp0"/><stop offset="1" class="ecv-sp1"/></linearGradient>' +
        '<linearGradient id="ecv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-sky0"/><stop offset="1" class="ecv-sky1"/></linearGradient>' +
        '<linearGradient id="ecv-seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-sea0"/><stop offset="1" class="ecv-sea1"/></linearGradient>' +
        '<radialGradient id="ecv-globe" cx="0.38" cy="0.35" r="0.75"><stop offset="0" class="ecv-gl0"/><stop offset="1" class="ecv-gl1"/></radialGradient>' +
        '<linearGradient id="ecv-cold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-cold0"/><stop offset="1" class="ecv-cold1"/></linearGradient>';
    }

    /* ---- Seasons */
    function bgSun(){
      var S = G.sp, Tp = G.tp, o = [], O = G.o;
      o.push('<rect x="' + S.x + '" y="' + S.y + '" width="' + S.w + '" height="' + S.h + '" rx="' + (G.wide ? 0 : 0) + '" fill="url(#ecv-space)"/>');
      o.push('<g transform="translate(' + S.x + ' ' + S.y + ')">' + A.stars(S.w, S.h, 90, 5) + '</g>');
      o.push('<ellipse class="ecv-orbit" cx="' + r1(O.cx) + '" cy="' + r1(O.cy) + '" rx="' + r1(O.rx) + '" ry="' + r1(O.ry) + '"/>');
      var ray = ''; for(var q = 0; q < 16; q++){ var ra = q * Math.PI / 8, rl = G.rs * (q % 2 ? 1.5 : 1.75), rb = 0.09; ray += 'M' + r1(Math.cos(ra - rb) * G.rs * 1.04) + ' ' + r1(Math.sin(ra - rb) * G.rs * 1.04) + 'L' + r1(Math.cos(ra) * rl) + ' ' + r1(Math.sin(ra) * rl) + 'L' + r1(Math.cos(ra + rb) * G.rs * 1.04) + ' ' + r1(Math.sin(ra + rb) * G.rs * 1.04) + 'Z'; }
      o.push('<g transform="translate(' + r1(O.cx) + ' ' + r1(O.cy) + ')"><path class="fx-spin" style="--fx-d:60s" d="' + ray + '" fill="#FFC94A" opacity=".75"/></g>' + A.sun(O.cx, O.cy, G.rs, { glow: 2.6 }));
      o.push(T_(O.cx, O.cy + 5, 'Sun', 'ecv-sunl', 'middle', G.f.small));
      // the four dates as ticks on the orbit
      [[79, 'Mar 20'], [172, 'Jun 21'], [265, 'Sep 22'], [355, 'Dec 21']].forEach(function(dd){ var p = orbitAt(dd[0]), dx = p[0] - O.cx, dy = p[1] - O.cy, L = Math.hypot(dx / O.rx, dy / O.ry) || 1, ox = dx / L / O.rx, oy = dy / L / O.ry, n = Math.hypot(ox, oy) || 1;
        o.push('<line class="ecv-otick" x1="' + r1(p[0] - ox / n * 6) + '" y1="' + r1(p[1] - oy / n * 6) + '" x2="' + r1(p[0] + ox / n * 6) + '" y2="' + r1(p[1] + oy / n * 6) + '"/>');
        var side = Math.abs(ox / n) > 0.5, lx = side ? clamp(p[0] - ox / n * 8, S.x + 26, S.x + S.w - 26) : p[0], ly = side ? p[1] + G.re + 22 : p[1] - oy / n * (G.re + 12) + (oy < 0 ? 8 : 0);
        o.push(T_(lx, ly, dd[1], 'ecv-spl', 'middle', G.f.small)); });
      // the town: sky, ground, a house
      var tw0 = G.town;
      o.push('<rect class="ecv-tsky" x="' + r1(Tp.x) + '" y="' + r1(Tp.y) + '" width="' + r1(Tp.w) + '" height="' + r1(tw0.gy - Tp.y) + '" fill="url(#ecv-sky)"/>');
      return o.join('');
    }
    function paintSun(){
      var O = G.o, d = st.day, decl = E.declination(d), p = orbitAt(d), re = G.re, o = [], f = G.f, lat = st.lat;
      // Earth: lit on the side facing the sun, its axis tilted the same way all year (toward the right of the picture)
      var sa = Math.atan2(O.cy - p[1], O.cx - p[0]), tilt = 23.44 * Math.PI / 180;
      o.push('<g class="ecv-earth"><circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(re * 1.16) + '" fill="#6FB8FF" opacity=".22"/><image href="' + ART + 'earth-small.webp" x="' + r1(-re) + '" y="' + r1(-re) + '" width="' + r1(re * 2) + '" height="' + r1(re * 2) + '" transform="translate(' + r1(p[0]) + ' ' + r1(p[1]) + ') rotate(23.44)"/>');
      var a0 = sa - Math.PI / 2, a1 = sa + Math.PI / 2;
      // the half that faces away from the sun, in shadow
      o.push('<path class="ecv-eshade" d="M' + r1(p[0] + re * Math.cos(a0)) + ' ' + r1(p[1] + re * Math.sin(a0)) + ' A' + r1(re) + ' ' + r1(re) + ' 0 0 0 ' + r1(p[0] + re * Math.cos(a1)) + ' ' + r1(p[1] + re * Math.sin(a1)) + 'Z"/>');
      var axx = Math.sin(tilt), axy = -Math.cos(tilt);
      o.push('<line class="ecv-eq" x1="' + r1(p[0] - re * axy * -1 * 0 - re * Math.cos(tilt)) + '" y1="' + r1(p[1] - re * Math.sin(tilt)) + '" x2="' + r1(p[0] + re * Math.cos(tilt)) + '" y2="' + r1(p[1] + re * Math.sin(tilt)) + '"/>');
      o.push('<line class="ecv-axis" x1="' + r1(p[0] - axx * re * 1.55) + '" y1="' + r1(p[1] - axy * re * 1.55) + '" x2="' + r1(p[0] + axx * re * 1.55) + '" y2="' + r1(p[1] + axy * re * 1.55) + '"/>');
      // the north end of the axis as an arrowhead (north is the end that points up and to the right all year)
      var nx = p[0] + axx * re * 1.55, ny = p[1] + axy * re * 1.55, pxv = -axy, pyv = axx;
      o.push('<polygon class="ecv-axn" points="' + r1(nx + axx * 7) + ',' + r1(ny + axy * 7) + ' ' + r1(nx + pxv * 4.5) + ',' + r1(ny + pyv * 4.5) + ' ' + r1(nx - pxv * 4.5) + ',' + r1(ny - pyv * 4.5) + '"/></g>');
      // its distance from the sun
      var dist = sunDist(d);
      // the date and Earth's distance from the sun, top left of space
      o.push(pill(G.sp.x + 12, G.sp.y + 22, E.dateOf(Math.round(d)).text, 'ecv-date', f.pill, 'start').svg);
      o.push(T_(G.sp.x + 14, G.sp.y + 52, 'Earth ' + (Math.round(dist * 10) / 10).toFixed(1) + ' million km from the sun', 'ecv-spl', 'start', f.small));
      // the town at noon
      var Tp = G.tp, T0 = G.town, gy = T0.gy, hx = T0.hx, ang = E.noonAngle(lat, decl), dlen = E.dayLength(lat, decl), R = T0.R, up = ang > 0;
      // the sun sits on a circle around the angle's corner, so the ray, the arc and the pill all show the same angle (review S1)
      var ox = hx + 30, oy = gy - 2, Rr = R * 0.9, sx = ox + Rr * Math.cos(Math.max(ang, -4) * Math.PI / 180), sy = oy - Rr * Math.sin(Math.max(ang, -4) * Math.PI / 180);
      var warm = !lat ? 1 : clamp(0.5 + decl / 23.44 * (lat > 0 ? 1 : -1) * 0.5, 0, 1), cold = Math.abs(lat) >= 62 ? 1 - warm * 0.55 : Math.abs(lat) >= 34 ? 1 - warm : 0, snow = cold > 0.72, hot = Math.abs(lat) < 26, kind = Math.abs(lat) >= 55 ? 'pine' : hot ? 'palm' : 'oak';
      if(!up) o.push('<rect class="ecv-night" x="' + r1(Tp.x) + '" y="' + r1(Tp.y) + '" width="' + r1(Tp.w) + '" height="' + r1(gy - Tp.y) + '"/>');
      if(!up) o.push('<g transform="translate(' + r1(Tp.x) + ' ' + r1(Tp.y) + ')">' + A.stars(Tp.w, (gy - Tp.y) * 0.8, 40, 9) + '</g>');
      else o.push(A.cloud(Tp.x + Tp.w * 0.62, Tp.y + (gy - Tp.y) * 0.3, Math.min(110, Tp.w * 0.24), { i: 1, op: 0.75, amp: 26 }), A.cloud(Tp.x + Tp.w * 0.05, Tp.y + (gy - Tp.y) * 0.5, Math.min(80, Tp.w * 0.18), { i: 3, op: 0.6, amp: 18 }));
      // the land: hills, the ground (snow in a cold winter) and trees that follow the season
      var gb = Tp.y + Tp.h, far = snow ? '#DCE7F0' : hot ? '#7FB08A' : warm > 0.6 ? '#7DB07A' : '#A9A574', near = snow ? '#F2F7FB' : hot ? '#6FA653' : warm > 0.6 ? '#79B255' : warm > 0.35 ? '#93A957' : '#A39A62';
      o.push('<clipPath id="ecv-tc"><rect x="' + r1(Tp.x) + '" y="' + r1(Tp.y) + '" width="' + r1(Tp.w) + '" height="' + r1(Tp.h) + '"/></clipPath><g clip-path="url(#ecv-tc)"' + (up ? '' : ' class="ecv-dusk"') + '><path fill="' + far + '" opacity=".85" d="' + A.ridge(Tp.x, Tp.x + Tp.w, gy, Math.min(70, Tp.h * 0.15), 5, 3, gy + 3, 1) + '"/><rect x="' + r1(Tp.x) + '" y="' + r1(gy) + '" width="' + r1(Tp.w) + '" height="' + r1(gb - gy) + '" fill="' + near + '"/>');
      [[0.07, 0.17], [0.17, 0.12], [0.93, 0.18], [0.84, 0.12]].forEach(function(t, k){ o.push(A.tree(Tp.x + Tp.w * t[0], gy + 3, Math.min(Tp.h * t[1] * 1.5, 96), kind, kind === 'oak' ? clamp(warm * 1.25, 0.02, 1) : 1, k + 2)); });
      if(snow) o.push('<g fill="#fff">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function(k){ return '<circle class="fx-rise" style="--fx-d:' + (5 + k % 4) + 's;--fx-l:-' + (k * 1.3).toFixed(1) + 's;--fx-x:' + r1((gy - Tp.y) * 0.55) + 'px" cx="' + r1(Tp.x + Tp.w * ((k * 0.37) % 1)) + '" cy="' + r1(Tp.y + (gy - Tp.y) * 0.42) + '" r="' + (1.6 + k % 3 * 0.6) + '"/>'; }).join('') + '</g>');
      o.push('</g>');
      // the sun's arc and the sun at its noon height
      o.push('<path class="ecv-arc" d="M' + r1(ox + Rr) + ' ' + r1(oy) + ' A' + r1(Rr) + ' ' + r1(Rr) + ' 0 0 0 ' + r1(ox) + ' ' + r1(oy - Rr) + '"/>');
      if(up){
        // the beam: a band of light of one width, spread over more ground the lower the sun
        var bw = Math.min(46, Tp.w * 0.11), s = Math.sin(ang * Math.PI / 180), cth = Math.cos(ang * Math.PI / 180), foot = bw / Math.max(0.12, s), fx = hx + Tp.w * 0.24;
        var ux = cth, uy = -s, n = Math.hypot(ux, uy), u0 = ux / n, u1 = uy / n, Lb = R * 0.8;
        var Bm = [fx - foot / 2, gy], A0 = function(j){ return fx - foot / 2 + foot * (j + 0.5) / 3; }, B = [fx + foot / 2, gy];
        o.push('<path class="ecv-beam" d="M' + r1(Bm[0]) + ' ' + r1(Bm[1]) + ' L' + r1(B[0]) + ' ' + r1(B[1]) + ' L' + r1(B[0] + u0 * Lb) + ' ' + r1(B[1] + u1 * Lb) + ' L' + r1(Bm[0] + u0 * Lb) + ' ' + r1(Bm[1] + u1 * Lb) + 'Z"/>');
        o.push('<line class="ecv-foot" x1="' + r1(Bm[0]) + '" y1="' + r1(gy + 3) + '" x2="' + r1(B[0]) + '" y2="' + r1(gy + 3) + '"/>');
        G.foot = foot / bw;
        // light running down the beam
        for(var bl = 0; bl < 3; bl++){ var fx1 = A0(bl); o.push(stream('M' + r1(fx1 + u0 * Lb) + ' ' + r1(gy + u1 * Lb) + 'L' + r1(fx1) + ' ' + r1(gy), 'ecv-bl', 2.2, [12, 0, 30], 1.6, '#FFB61F')); }
        o.push(A.sun(sx, sy, clamp(G.rs * 0.6, 12, 20), { glow: 3 }));
        // the angle at the house
        var ar = 38, aa = ang * Math.PI / 180;
        o.push('<path class="ecv-ang" d="M' + r1(ox + ar) + ' ' + r1(oy) + ' A' + ar + ' ' + ar + ' 0 0 0 ' + r1(ox + ar * Math.cos(aa)) + ' ' + r1(oy - ar * Math.sin(aa)) + '"/>');
        o.push('<line class="ecv-ray" x1="' + r1(ox) + '" y1="' + r1(oy) + '" x2="' + r1(sx) + '" y2="' + r1(sy) + '"/>');
      } else G.foot = null;
      // the house and its shadow
      var hw = Math.min(46, Tp.w * 0.12), hh = hw * 0.8, shl = up ? Math.min(Tp.w * 0.34, hh / Math.tan(Math.max(ang, 2) * Math.PI / 180)) : 0;
      if(up) o.push('<path class="ecv-shadow" d="M' + r1(hx - hw / 2) + ' ' + r1(gy) + ' L' + r1(hx - hw / 2 - shl) + ' ' + r1(gy + 2) + ' L' + r1(hx - hw / 2 - shl) + ' ' + r1(gy + 9) + ' L' + r1(hx + hw / 2) + ' ' + r1(gy + 9) + ' L' + r1(hx + hw / 2) + ' ' + r1(gy) + 'Z"/>');
      o.push('<g transform="translate(' + r1(hx) + ' ' + r1(gy) + ') scale(' + (hw / 46).toFixed(3) + ')"><rect x="9" y="-66" width="8" height="18" fill="#8E4B33"/>' + (cold > 0.3 ? [0, 1, 2].map(function(k){ return '<circle class="fx-rise" style="--fx-d:4s;--fx-l:-' + (k * 1.33).toFixed(2) + 's;--fx-x:-34px;--fx-o:.55" cx="13" cy="-70" r="' + (4 + k) + '" fill="#E9EEF2"/>'; }).join('') : '') +
        '<rect x="-23" y="-37" width="46" height="37" fill="#F6E7CB"/><rect x="-23" y="-37" width="14" height="37" fill="#E4CFA6"/><rect x="-23" y="-4" width="46" height="4" fill="#B99A6B"/><path fill="#B5532E" d="M-29 -36L0 -61L29 -36Z"/><path fill="#8F3F22" d="M-29 -36L0 -61L-3 -52L-20 -36Z"/>' + (snow ? '<path fill="#fff" d="M-29 -36L0 -62L29 -36L24 -36Q12 -43 2 -52Q-10 -44 -22 -35Z"/>' : '') +
        '<rect x="-5" y="-19" width="10" height="19" rx="1.5" fill="#7A4A2B"/><circle cx="2.6" cy="-9" r="1" fill="#F6C343"/>' + [-19, 10].map(function(wx){ return '<rect x="' + wx + '" y="-27" width="9" height="10" rx="1" fill="' + (up && cold < 0.6 ? '#9BD0EE' : '#FFD971') + '" stroke="#fff" stroke-width="1.6"/>'; }).join('') + '</g>');
      // the noon sun's height and the day's length (a 24 hour bar)
      var lab = up ? 'Noon sun ' + Math.round(ang) + '° up' : 'The sun stays below the horizon';
      o.push(pill(Tp.x + 12, Tp.y + 22, lab, 'ecv-noon', f.pill, 'start').svg);
      var bx0 = Tp.x + 12, bw2 = Math.min(Tp.w - 24, 220), by = Tp.y + 50, dayF = clamp(dlen / 24, 0, 1);
      o.push('<rect class="ecv-dbar" x="' + r1(bx0) + '" y="' + r1(by) + '" width="' + r1(bw2) + '" height="12" rx="6"/><rect class="ecv-dfill" x="' + r1(bx0 + bw2 * (1 - dayF) / 2) + '" y="' + r1(by) + '" width="' + r1(bw2 * dayF) + '" height="12" rx="6"/>');
      o.push(T_(bx0, by + 30, (Math.round(dlen * 10) / 10).toFixed(1) + ' hours of daylight', 'ecv-dlab', 'start', f.small));
      gDyn.innerHTML = o.join('');
      // the controls
      cEarth.place();
      var li = G.phone ? 58 : 24; // room for the "Town at 75°N" tag at either end (review S10)
      cLat.place([Tp.x + li, Tp.y + Tp.h - 22, Tp.x + Tp.w - li, Tp.y + Tp.h - 22]);
      // the cause line, from what is drawn
      var nTilt = decl > 1 ? 'north tilts toward the sun' : decl < -1 ? 'south tilts toward the sun' : 'neither pole tilts in';
      var hemi = lat > 0 ? 'north' : lat < 0 ? 'south' : '', season = Math.abs(decl) <= 1 || !hemi ? '' : (decl > 0) === (lat > 0) ? 'summer' : 'winter';
      if(st.take && d >= 365) cause.take('Earth is closest to the sun in early January, in the north’s winter: the tilt, not the distance, makes the seasons.');
      else cause.set([{ t: E.dateOf(Math.round(d)).text, role: 'date' }, { t: nTilt, role: 'tilt' }, { t: (season ? season + ': ' : '') + (up ? 'noon sun ' + Math.round(ang) + '°' : 'no sun at noon') + ', ' + (Math.round(dlen * 10) / 10).toFixed(1) + ' h', role: 'sun' }]);
      live.textContent = cause.text();
      G.sunAng = ang; G.dlen = dlen; G.dist = dist;
    }

    /* ---- Winds */
    function latXY(lat, r){ var a = lat * Math.PI / 180; return [G.gx + r * Math.cos(a), G.gcy - r * Math.sin(a)]; }
    function bgWinds(){
      var o = [], R = G.R, gx = G.gx, gy = G.gcy;
      o.push('<rect x="0" y="0" width="' + G.W + '" height="' + G.H + '" fill="url(#ecv-space)"/>');
      o.push(A.stars(G.W, G.H, 110, 3));
      // the air: a shell on the right limb (drawn far thicker than it is)
      var Ro = R + G.shell;
      o.push('<path class="ecv-air" d="M' + r1(gx) + ' ' + r1(gy - Ro) + ' A' + r1(Ro) + ' ' + r1(Ro) + ' 0 0 1 ' + r1(gx) + ' ' + r1(gy + Ro) + ' L' + r1(gx) + ' ' + r1(gy + R) + ' A' + r1(R) + ' ' + r1(R) + ' 0 0 0 ' + r1(gx) + ' ' + r1(gy - R) + 'Z"/>');
      o.push('<circle cx="' + r1(gx) + '" cy="' + r1(gy) + '" r="' + r1(R * 1.05) + '" fill="#6FB8FF" opacity=".18"/><image href="' + ART + 'earth-atlantic.webp" x="' + r1(gx - R) + '" y="' + r1(gy - R) + '" width="' + r1(R * 2) + '" height="' + r1(R * 2) + '"/>');
      // the parallels at 0°, 30° and 60°
      [-60, -30, 0, 30, 60].forEach(function(l){ var y = gy - R * Math.sin(l * Math.PI / 180), hw = R * Math.cos(l * Math.PI / 180); o.push('<path class="ecv-par' + (l === 0 ? ' is-eq' : '') + '" d="M' + r1(gx - hw) + ' ' + r1(y) + ' Q' + r1(gx) + ' ' + r1(y + hw * 0.16) + ' ' + r1(gx + hw) + ' ' + r1(y) + '"/>');
        o.push(T_(gx - hw - 6, y + 4, E.latText(l) || '0°', 'ecv-latl', 'end', G.f.small)); });
      return o.join('');
    }
    function cellPath(a0, a1, sg){
      // a loop in the air between latitudes a0 and a1 (degrees from the equator) in one hemisphere
      var R = G.R + 6, Ro = G.R + G.shell - 6, pt = function(r, a){ return latXY(sg * a, r); }, p1 = pt(R, a0 + 2), p2 = pt(Ro, a0 + 2), p3 = pt(Ro, a1 - 2), p4 = pt(R, a1 - 2);
      return 'M' + r1(p1[0]) + ' ' + r1(p1[1]) + ' L' + r1(p2[0]) + ' ' + r1(p2[1]) + ' A' + r1(Ro) + ' ' + r1(Ro) + ' 0 0 ' + (sg > 0 ? 0 : 1) + ' ' + r1(p3[0]) + ' ' + r1(p3[1]) + ' L' + r1(p4[0]) + ' ' + r1(p4[1]) + ' A' + r1(R) + ' ' + r1(R) + ' 0 0 ' + (sg > 0 ? 1 : 0) + ' ' + r1(p1[0]) + ' ' + r1(p1[1]) + 'Z';
    }
    var CELLS = [['Hadley', 0, 30, 1], ['Ferrel', 30, 60, -1], ['Polar', 60, 90, 1]];   // 1: up at the low edge, poleward aloft
    function paintWinds(){
      var o = [], v = st.wlat, b = E.band(v), vert = E.verticalAt(v), R = G.R, f = G.f, sgH = v >= 0 ? 1 : -1;
      // the cells in both hemispheres, the balloon's lit
      [1, -1].forEach(function(sg){ CELLS.forEach(function(c){
        var on = c[0] === b.cell && sg === sgH, Rm = G.R + G.shell / 2, mid = (c[1] + c[2]) / 2;
        var cd = cellPath(c[1], c[2], sg);
        o.push('<path class="ecv-cell' + (on ? ' is-on' : '') + '" d="' + cd + '"/>');
        // the air itself, running round the loop (cellPath goes up at the low edge, poleward aloft; Ferrel turns the other way)
        o.push('<path class="fx-flow ecv-air2' + (on ? ' is-on' : '') + '" style="--fx-d:1.6s;--fx-x:' + (c[3] > 0 ? -26 : 26) + 'px" d="' + cd + '"/>');
        // the way the air turns: an arrow aloft (poleward for Hadley and polar, toward the equator for Ferrel) and one at the surface
        var aloftTo = c[3] > 0 ? c[2] : c[1], aloftFrom = c[3] > 0 ? c[1] : c[2], Ra = G.R + G.shell - 6, Rs = G.R + 6;
        var A1 = latXY(sg * (aloftFrom + (aloftTo - aloftFrom) * 0.3), Ra), A2 = latXY(sg * (aloftFrom + (aloftTo - aloftFrom) * 0.7), Ra);
        var B1 = latXY(sg * (aloftTo + (aloftFrom - aloftTo) * 0.3), Rs), B2 = latXY(sg * (aloftTo + (aloftFrom - aloftTo) * 0.7), Rs);
        o.push(arr(A1[0], A1[1], A2[0], A2[1], 'ecv-flow' + (on ? ' is-on' : ''), on ? 10 : 7) + arr(B1[0], B1[1], B2[0], B2[1], 'ecv-flow' + (on ? ' is-on' : ''), on ? 10 : 7));
        if(on){ var L = latXY(sg * mid, Rm), lx = L[0] + G.shell * 0.6 + 6, lw = tw(c[0] + ' cell', f.lab, 900); if(lx + lw > G.W - 4){ o.push(T_(G.W - 4, L[1] + (sg > 0 ? -G.shell * 0.6 : G.shell * 0.6 + 8), c[0] + ' cell', 'ecv-celll', 'end', f.lab)); } else o.push(T_(lx, L[1] + 4, c[0] + ' cell', 'ecv-celll', 'start', f.lab)); }
      }); });
      // weather at the edges: rain clouds where the air rises (0°, 60°), deserts where it sinks (30°)
      [0, 60, -60].forEach(function(l){ var p = latXY(l, G.R + G.shell + 14); o.push(rainP(p[0] - 6, p[0] + 24, p[1] + 5, p[1] + 25, 4) + cloudP(p[0] + 8, p[1], G.phone ? 0.5 : 0.68, 'ecv-cloud is-rain')); });
      [30, -30].forEach(function(l){ var p = latXY(l, G.R + G.shell + 14); o.push(sunIcon(p[0] + 8, p[1], G.phone ? 5 : 6.5)); });
      // the surface winds on the globe's face, the balloon's band bold
      [[15, -1], [45, 1], [75, -1], [-15, -1], [-45, 1], [-75, -1]].forEach(function(w){
        var l = w[0], y = G.gcy - R * Math.sin(l * Math.PI / 180), hw = R * Math.cos(l * Math.PI / 180) * 0.55, bandOn = E.band(l).cell === b.cell && (l > 0) === (v >= 0);
        var x0 = G.gx - hw * w[1], x1 = G.gx + hw * w[1], tilt = (Math.abs(l) < 30 ? 1 : Math.abs(l) > 60 ? 1 : -1) * (l > 0 ? 1 : -1) * 8;
        o.push('<path class="fx-flow ecv-gust' + (bandOn ? ' is-on' : '') + '" style="--fx-d:' + (bandOn ? 1.1 : 1.9) + 's;--fx-x:-44px" d="' + [-11, 11].map(function(k){ var sx = (x1 - x0) * 0.1; return 'M' + r1(x0 + sx) + ' ' + r1(y - tilt * 0.8 + k) + 'L' + r1(x1 - sx) + ' ' + r1(y + tilt * 0.8 + k); }).join('') + '"/>');
        o.push(arr(x0, y - tilt, x1, y + tilt, 'ecv-wind' + (bandOn ? ' is-on' : '') + (Math.abs(l) > 60 ? ' is-polar' : ''), bandOn ? 11 : 8));
      });
      var wl = pill(G.gx - R * 0.05, G.gcy - R * Math.sin(v * Math.PI / 180) + (Math.abs(v) < 6 ? -20 : v > 0 ? 22 : -22), b.wind, 'ecv-windl', f.small, 'middle');
      if(Math.abs(v) < 86) o.push(wl.svg);
      // the balloon itself, beside its knob
      var bp = latXY(v, G.R + G.shell * 0.5);
      o.push('<g transform="translate(' + r1(bp[0] + 24) + ' ' + r1(bp[1] - 16) + ')"><g class="fx-bob" style="--fx-x:5px;--fx-d:3s"><path fill="none" stroke="#fff" stroke-width="1.1" d="M-5 10L-3 19M5 10L3 19"/><rect x="-4" y="18" width="8" height="6" rx="1.5" fill="#A9713B" stroke="#fff" stroke-width=".8"/><circle r="13" cy="-2" fill="#E4572E" stroke="#fff" stroke-width="1.4"/><path fill="#FFD166" d="M-5 -14Q-9 -2 -4 10L4 10Q9 -2 5 -14Q0 -16 -5 -14Z"/><path fill="#fff" opacity=".35" d="M-9 -9Q-5 -14 -2 -14Q-8 -8 -9 0Z"/></g></g>');
      // the wet and dry belts, with real places checked against their climate, the balloon's belt lit
      if(G.belt){
        var BL = [[0, 'About 0°: air rises, wet', 'Amazon, Congo, Borneo rainforests', '0°: air rises, wet (Amazon, Congo)'], [30, 'About 30°: air sinks, dry', 'Sahara, Arabia, Atacama, central Australia', '30°: air sinks, dry (Sahara, Atacama)'],
          [60, 'About 60°: air rises, wet', 'Coast of Norway, southeast Alaska', '60°: air rises, wet (Norway, Alaska)'], [90, 'The poles: air sinks, dry', 'Cold deserts of Greenland and Antarctica', 'Poles: air sinks, dry (Antarctica)']];
        var gb = G.belt, lh = f.small + 11, yb = gb.y + f.lab, near = Math.abs(v), one = G.phone;
        o.push(T_(gb.x, yb, 'Wet and dry belts', 'ecv-beltT', 'start', f.lab)); yb += lh + 6;
        BL.forEach(function(row){ var on = Math.abs(near - row[0]) <= 8, rh = one ? lh : lh * 2;
          o.push('<g class="ecv-belt' + (on ? ' is-on' : '') + '">' + (on ? '<rect x="' + r1(gb.x - 6) + '" y="' + r1(yb - f.small - 4) + '" width="' + r1(gb.w + 6) + '" height="' + r1(rh + 2) + '" rx="8"/>' : '') +
            (one ? T_(gb.x, yb, row[3], 'ecv-beltA', 'start', f.small) : T_(gb.x, yb, row[1], 'ecv-beltA', 'start', f.small) + T_(gb.x, yb + lh, row[2], 'ecv-beltB', 'start', f.small)) + '</g>');
          yb += rh + 8; });
      }
      // the reading: latitude, cell and what the air does
      o.push(pill(12, 22, E.latText(v) + ': ' + b.cell + ' cell', 'ecv-date', f.pill, 'start').svg);
      gDyn.innerHTML = o.join('');
      cBal.place();
      var air = vert === 'rise' ? 'air rises: clouds and rain' : vert === 'sink' ? 'air sinks: dry, deserts' : 'air moves along the surface';
      cause.set([{ t: E.latText(v) + ': ' + b.cell + ' cell', role: 'cell' }, { t: b.wind.toLowerCase().replace(/^./, function(c){ return c.toUpperCase(); }), role: 'wind' }, { t: air, role: vert === 'rise' ? 'wet' : vert === 'sink' ? 'dry' : 'n' }]);
      live.textContent = cause.text();
    }

    /* ---- Rain shadow */
    function bgShadow(){
      var o = [], W = G.W, H = G.H, y0 = G.y0;
      o.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#ecv-sky)"/>');
      o.push(A.sun(W * 0.87, y0 * 0.2, G.phone ? 15 : 24, { glow: 3.4 }), A.cloud(W * 0.05, y0 * 0.24, Math.min(130, W * 0.17), { i: 2, op: 0.8, amp: 26 }));
      o.push('<path class="ecv-haze" d="' + A.ridge(-20, W + 20, y0, (y0 - G.top) * 0.4, 11, 5, y0) + '"/>');
      o.push('<g class="ecv-seaw">' + A.wave(0, G.seaX + 10, y0 + 1, 3.5, 34, H, 'fill="#7DBBE0"', { d: 7, back: 1 }) + A.wave(0, G.seaX + 10, y0 + 6, 3.5, 42, H, 'fill="url(#ecv-seaG)"', { d: 5 }) + '</g>');
      o.push('<rect class="ecv-ground" x="' + r1(G.seaX) + '" y="' + r1(y0) + '" width="' + r1(W - G.seaX) + '" height="' + r1(H - y0) + '"/>');
      // the height scale at the right
      for(var k = 0; k <= 5; k++){ var y = y0 - k * G.kpx; o.push('<line class="ecv-hgrid" x1="' + r1(W - 46) + '" x2="' + r1(W - 36) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>' + T_(W - 8, y + 4, k + ' km', 'ecv-hl', 'end', G.f.small)); }
      o.push(T_(G.seaX * 0.5, y0 + 24, 'Ocean', 'ecv-hl2', 'middle', G.f.small));
      return o.join('');
    }
    function paintShadow(){
      var o = [], S = E.rainShadow({ T0: st.T0, H: st.H, rh: st.rh }), y0 = G.y0, k = G.kpx, py = y0 - st.H * k, f = G.f, W = G.W;
      var lcl = S.lcl, cloud = S.cloud, cb = y0 - Math.min(lcl, st.H) * k;
      // the mountain: green where it rains, brown on the dry side
      var wx = G.seaX, px = G.peakX, lx = G.leeX;
      var mh = st.H * k, slope = function(sd, t){ return [profX(st.H * t, sd > 0 ? 1 : 2), y0 - st.H * t * k]; };
      if(cloud && S.rhLee < 45) o.push('<path fill="url(#ecv-sand)" d="M' + r1(px) + ' ' + r1(y0) + 'H' + r1(W) + 'V' + r1(G.H) + 'H' + r1(px) + 'Z"/><defs>' + '<linearGradient id="ecv-sand" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#DDBE86" stop-opacity="0"/><stop offset=".35" stop-color="#DDBE86"/><stop offset="1" stop-color="#E6CB97"/></linearGradient></defs>');
      // a ridge line a little under the air's straight path, with shoulders and notches
      var edge = function(sd){ var d = ''; for(var q = 1; q <= 9; q++){ var t = q / 10, a1 = slope(sd, t), dip = (q % 2 ? 0.055 : 0.012) + (q % 3 === 0 ? 0.02 : 0); d += ' L' + r1(a1[0]) + ' ' + r1(a1[1] + mh * dip * (1 - t * 0.4)); } return d; };
      o.push('<path class="ecv-mtnw' + (cloud ? '' : ' is-dry') + '" d="M' + r1(wx) + ' ' + r1(y0 + 1) + edge(1) + ' L' + r1(px) + ' ' + r1(py) + ' L' + r1(px) + ' ' + r1(y0 + 1) + 'Z"/>');
      o.push('<path class="ecv-mtnl' + (cloud ? '' : ' is-wet') + '" d="M' + r1(lx) + ' ' + r1(y0 + 1) + edge(-1) + ' L' + r1(px) + ' ' + r1(py) + ' L' + r1(px) + ' ' + r1(y0 + 1) + 'Z"/>');
      // the slopes: a sunlit edge, bands of forest or scrub, rock near the top
      var tr = [], wetSide = cloud;
      o.push('<path fill="#000" opacity=".1" d="M' + r1(px) + ' ' + r1(py) + 'L' + r1(px + (lx - px) * 0.1) + ' ' + r1(y0) + 'L' + r1(px - (px - wx) * 0.12) + ' ' + r1(y0) + 'L' + r1(px - (px - wx) * 0.02) + ' ' + r1(py + mh * 0.45) + 'Z"/>');
      o.push('<path class="ecv-gully" d="' + [0.22, 0.4, 0.58, 0.76].map(function(t, j){ var a1 = slope(1, t), a2 = slope(-1, t); return 'M' + r1(a1[0] + 8) + ' ' + r1(a1[1] + 5) + 'q' + r1(14) + ' ' + r1(mh * 0.1) + ' ' + r1(6) + ' ' + r1(mh * (0.2 + 0.05 * j)) + 'M' + r1(a2[0] - 8) + ' ' + r1(a2[1] + 5) + 'q' + r1(-14) + ' ' + r1(mh * 0.1) + ' ' + r1(-6) + ' ' + r1(mh * (0.2 + 0.05 * j)); }).join('') + '"/>');
      var nt = G.phone ? 9 : 17; for(var i = 0; i < nt; i++){ var t = 0.03 + 0.68 * i / nt, pt = slope(1, t), jx = (i % 3) * 9; tr.push([pt[0] + 6 + jx, pt[1] + 7 + (i % 3) * 7, (G.phone ? 17 : 27) * (1 - t * 0.35), i]); }
      tr.sort(function(a, b){ return a[1] - b[1]; }).forEach(function(q){ o.push(A.tree(Math.min(q[0], px - 6), Math.min(q[1], y0 + 6), q[2], 'pine', wetSide ? 1 : 0.35, q[3])); });
      if(st.H > 2.6) (function(){ var z = Math.min(0.32, (st.H - 2.2) / st.H * 0.45), l = slope(1, 1 - z), r = slope(-1, 1 - z), w = r[0] - l[0]; o.push('<path class="ecv-snowcap" d="M' + r1(l[0]) + ' ' + r1(l[1]) + 'Q' + r1(px - w * 0.12) + ' ' + r1(py + 5) + ' ' + r1(px) + ' ' + r1(py) + 'Q' + r1(px + w * 0.12) + ' ' + r1(py + 5) + ' ' + r1(r[0]) + ' ' + r1(r[1]) + 'l' + r1(-w * 0.14) + ' ' + r1(-mh * 0.05) + 'l' + r1(-w * 0.13) + ' ' + r1(mh * 0.09) + 'l' + r1(-w * 0.2) + ' ' + r1(-mh * 0.08) + 'l' + r1(-w * 0.18) + ' ' + r1(mh * 0.08) + 'l' + r1(-w * 0.17) + ' ' + r1(-mh * 0.07) + 'Z"/>'); })();
      // the two sides at the foot: green and wet by the sea, sand and cactus in the rain shadow
      var tx2 = lx + (W - 46 - lx) * 0.45, dry = cloud && S.rhLee < 45, cg = G.phone ? 0.75 : 1.15;
      o.push(A.grass(wx, wx + (px - wx) * 0.9, y0 + 3, 9, G.phone ? 26 : 60, 3, cloud ? null : ['#8E9A62', '#A8AE74']));
      [[-34, 1.2, 1], [6, 0.8, 2], [40, 1.35, 4]].forEach(function(q){ var x = Math.min(tx2 + q[0] * cg, W - 60);
        if(dry) o.push('<g transform="translate(' + r1(x) + ' ' + r1(y0 + 4 + q[2]) + ') scale(' + (cg * q[1]).toFixed(2) + ')"><ellipse rx="13" ry="2.4" fill="#000" opacity=".15"/><path fill="none" stroke="#3F7A45" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M0 -1V-32M0 -12H-10V-22M0 -17H10V-27"/><path fill="none" stroke="#6FAE62" stroke-width="1.6" stroke-linecap="round" d="M-1.5 -3V-32M-11 -14V-22M9 -19V-27"/></g>');
        else o.push(A.tree(x, y0 + 4, 34 * cg * q[1], 'oak', cloud ? 0.8 : 0.45, q[2])); });
      // the cloud base, the cloud and its rain on the windward side
      if(cloud){
        var cx0 = profX(Math.min(lcl, st.H), 1), cw = Math.max(40, px - cx0);
        o.push('<line class="ecv-cbase" x1="' + r1(wx - 4) + '" x2="' + r1(px + 10) + '" y1="' + r1(cb) + '" y2="' + r1(cb) + '"/>');
        var th = Math.max(16, (st.H - lcl) * k);
        // each cloud's flat bottom sits on the cloud base line (review S9)
        var csc = clamp(th / 26, 0.6, 1.5);
        o.push(rainP(cx0 - 10, px - 8, cb + 4, y0 - 4, Math.max(4, Math.round(cw / 13))));
        for(var c = 0; c < 3; c++) o.push(cloudP(cx0 + cw * (0.2 + c * 0.3), cb - 10 * csc, csc * (c === 1 ? 1.12 : 1), 'ecv-cloud is-rain'));
      }
      // the labels along the way (they wait for the parcel to get there)
      var lt = [];
      var Tstart = S.T0, Ttop = S.Ttop, Tlee = S.Tlee;
      var P = trip(st.px, { H: st.H }), here = P[2], h = P[1], Tnow = parcelTemp({ T0: S.T0, lcl: lcl, Tc: S.Tc, Ttop: Ttop, H: st.H }, h, here);
      if(cloud && (here >= 2 || (here === 1 && h >= lcl))) lt.push(pill(wx + 4, cb + 14, 'cloud base ' + f1(lcl) + ' km', 'ecv-cbl', f.small, 'start'));
      lt.push(pill(G.seaX * 0.5, y0 - 18, f0(Tstart) + ' °C', 'ecv-t', f.small, 'middle'));
      if(st.px >= 0.5 || here >= 2) lt.push(pill(px - 30, py - 2, f0(Ttop) + ' °C at the top', 'ecv-t is-top', f.small, 'end'));
      if(here === 3 && P[0] >= lx - 4) lt.push(pill(Math.min(W - 70, lx + 20), y0 - 58, f0(Tlee) + ' °C, ' + (S.rhLee < 45 ? 'dry' : 'damp'), 'ecv-t is-lee', f.small, 'middle'));
      lt.forEach(function(x){ o.push(x.svg); });
      // the wind over the range: up the wet side, down the dry side
      var wl = function(up2){ var d = 'M' + r1(G.seaX * 0.1) + ' ' + r1(y0 - 30 - up2) + 'L' + r1(wx) + ' ' + r1(y0 - 30 - up2); [0.2, 0.4, 0.6, 0.8, 0.95].forEach(function(t){ var a1 = slope(1, t); d += 'L' + r1(a1[0] - 10) + ' ' + r1(a1[1] - 26 - up2); }); d += 'L' + r1(px) + ' ' + r1(py - 30 - up2); [0.95, 0.8, 0.6, 0.4, 0.2].forEach(function(t){ var a1 = slope(-1, t); d += 'L' + r1(a1[0] + 10) + ' ' + r1(a1[1] - 26 - up2); }); return d + 'L' + r1(W - 56) + ' ' + r1(y0 - 30 - up2); };
      [0, 18].forEach(function(u, j){ o.push(stream(wl(u), 'ecv-gale', j ? 2 : 2.6, [26, 0, 74], j ? 2.6 : 2, 'rgba(255,255,255,.85)')); });
      // the air parcel: a bubble with its thermometer reading
      var bx = P[0], by = y0 - h * k - 16;
      o.push('<g class="ecv-parcel' + (here === 1 && h > lcl && cloud ? ' is-wet' : '') + '"><circle cx="' + r1(bx) + '" cy="' + r1(by) + '" r="18" class="ecv-halo"/><circle cx="' + r1(bx) + '" cy="' + r1(by) + '" r="14"/><path d="M' + r1(bx - 9) + ' ' + r1(by - 5) + 'Q' + r1(bx - 6) + ' ' + r1(by - 11) + ' ' + r1(bx) + ' ' + r1(by - 11) + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' + T_(bx, by + 4, f0(Tnow) + '°', 'ecv-pt', 'middle', 11.5) + '</g>');
      gDyn.innerHTML = o.join('');
      cPeak.place([px, y0 - 0.5 * k, px, y0 - 5 * k]);
      cRh.place([G.seaX * 0.18, y0 + 42, G.seaX * 0.9, y0 + 42]);
      // the cause line, as far as the parcel has got
      var parts = [{ t: f1(st.H) + ' km range', role: 'mtn' }];
      if(cloud) parts.push({ t: 'rains, cools to ' + f0(Ttop) + ' °C', role: 'wet' }); else parts.push({ t: 'cools to ' + f0(Ttop) + ' °C, no cloud', role: 'n' });
      if(st.px >= 1 || here === 3) parts.push(cloud ? { t: 'sinks, warms to ' + f0(Tlee) + ' °C: dry', role: 'dry' } : { t: 'back to ' + f0(Tlee) + ' °C: no rain shadow', role: 'n' });
      cause.set(parts);
      live.textContent = cause.text();
      G.rs0 = S;
    }

    /* ---- El Niño */
    function bgEnso(){
      var o = [], W = G.W, H = G.H, sea = G.sea;
      o.push('<rect x="0" y="0" width="' + W + '" height="' + r1(sea) + '" fill="url(#ecv-sky)"/>');
      o.push('<rect x="0" y="' + r1(sea) + '" width="' + W + '" height="' + r1(H - sea) + '" fill="url(#ecv-cold)"/>');
      o.push('<rect class="ecv-floor" x="0" y="' + r1(G.bot) + '" width="' + W + '" height="' + r1(H - G.bot) + '"/>');
      // Australia and Indonesia at the left, South America (Peru, the Andes) at the right
      var lnd = function(d, id){ return '<path fill="url(#' + id + ')" d="' + d + '"/>'; };
      o.push('<defs>' + A.grad('ecv-ld', [[0, '#6FA052'], [0.13, '#8E8455'], [0.4, '#7B6A48'], [1, '#4B4334']]) + A.grad('ecv-an', [[0, '#A89A84'], [0.18, '#8C7758'], [0.5, '#6F5D43'], [1, '#463D31']]) + '</defs>');
      o.push(lnd('M0 ' + r1(sea - 20) + 'Q' + r1(G.wl * 0.6) + ' ' + r1(sea - 20) + ' ' + r1(G.wl) + ' ' + r1(sea - 4) + 'Q' + r1(G.wl + 12) + ' ' + r1(sea + 40) + ' ' + r1(G.wl + 10) + ' ' + r1(H) + 'L0 ' + r1(H) + 'Z', 'ecv-ld'));
      o.push(lnd('M' + W + ' ' + r1(sea - 58) + 'L' + r1(G.el + (W - G.el) * 0.78) + ' ' + r1(sea - 52) + 'L' + r1(G.el + (W - G.el) * 0.5) + ' ' + r1(sea - 74) + 'L' + r1(G.el + (W - G.el) * 0.34) + ' ' + r1(sea - 44) + 'L' + r1(G.el + 6) + ' ' + r1(sea - 12) + 'L' + r1(G.el - 4) + ' ' + r1(sea) + 'L' + r1(G.el - 14) + ' ' + r1(H) + 'L' + W + ' ' + r1(H) + 'Z', 'ecv-an'));
      (function(){ var m = G.el + (W - G.el) * 0.5; o.push('<path fill="#fff" d="M' + r1(m) + ' ' + r1(sea - 74) + 'l' + r1((W - G.el) * 0.12) + ' 9.5l-4 -1.5l-4 5l-4.5 -4l-4 4.5Z"/>'); })();
      o.push(T_(6, sea - 26, G.phone ? 'Australia' : 'Australia, Indonesia', 'ecv-landl', 'start', G.f.small), T_(W - 6, sea - 78, 'Peru', 'ecv-landl', 'end', G.f.small));
      return o.join('');
    }
    function paintEnso(){
      var e = E.enso(st.a), o = [], W = G.W, sea = G.sea, f = G.f, k = G.dk, wl = G.wl, el = G.el;
      // the warm surface water over the thermocline, deep in the west and shallow in the east
      var dW = sea + e.dW * k, dE = sea + e.dE * k, mid = sea + (e.dW + e.dE) / 2 * k + (e.dW - e.dE) * 0.08 * k;
      var warmEnd = wl + (el - wl) * clamp(0.55 + 0.18 * e.a, 0.2, 1);
      o.push('<defs><linearGradient id="ecv-warm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ecv-w0"/><stop offset="' + clamp((warmEnd - wl) / (el - wl), 0.15, 1).toFixed(3) + '" class="ecv-w1"/><stop offset="1" class="ecv-w2"/></linearGradient></defs>');
      o.push('<path class="ecv-warm" d="M' + r1(wl) + ' ' + r1(sea) + ' L' + r1(el) + ' ' + r1(sea) + ' L' + r1(el) + ' ' + r1(dE) + ' Q' + r1((wl + el) / 2) + ' ' + r1(mid) + ' ' + r1(wl) + ' ' + r1(dW) + 'Z" fill="url(#ecv-warm)"/>');
      // the sea's surface, swelling
      o.push('<g clip-path="url(#ecv-sc)">' + A.wave(wl, el, sea + 1, 3, 46, sea + 9, 'fill="#fff" opacity=".35"', { d: 5, back: 1 }) + '</g><defs><clipPath id="ecv-sc"><rect x="' + r1(wl - 4) + '" y="' + r1(sea - 8) + '" width="' + r1(el - wl + 6) + '" height="24"/></clipPath></defs>');
      // the warm water creeps the way the trade winds push it (or back east when they fail)
      var push = e.a > 1 ? 1 : -1, wd0 = clamp((dW - sea) / 4, 10, 26);
      for(var ws = 1; ws <= 2; ws++){ var yy = sea + 24 + ws * wd0 * 0.8; o.push(stream('M' + r1(push < 0 ? wl + (el - wl) * (0.62 + 0.12 / ws) : wl + (el - wl) * 0.2) + ' ' + r1(yy) + 'H' + r1(push < 0 ? wl + (el - wl) * 0.1 : wl + (el - wl) * (0.6 + 0.12 / ws)), 'ecv-cur', 3, [22, 0, 62], 2.6, 'rgba(255,255,255,.55)')); }
      o.push('<path class="ecv-thermo" d="M' + r1(wl) + ' ' + r1(dW) + ' Q' + r1((wl + el) / 2) + ' ' + r1(mid) + ' ' + r1(el) + ' ' + r1(dE) + '"/>');
      o.push(T_((wl + el) * 0.45, mid + 18, 'thermocline', 'ecv-thl', 'middle', f.small), T_((wl + el) * 0.5, G.bot - 12, 'cold, deep water', 'ecv-coldl', 'middle', f.small));
      o.push(T_(wl + 10, sea + 20, 'warm water', 'ecv-warml', 'start', f.small));
      // upwelling of cold water off Peru, and the fish that feed on it
      var up = clamp(e.upwell, 0, 1.9), nUp = Math.round(up * 2.2);
      for(var u = 0; u < nUp; u++){ var ux = el - 18 - u * 16; o.push(stream('M' + r1(ux) + ' ' + r1(G.bot - 20) + 'V' + r1(sea + 14), 'ecv-upf', 4, [12, 0, 28], 1.5, '#8FE0F5') + arr(ux, sea + 26, ux, sea + 8, 'ecv-up', 11)); }
      var nFish = Math.round(clamp(up, 0, 1.6) * 4);
      for(var fi = 0; fi < nFish; fi++){ var fx = el - 30 - (fi % 3) * 24, fy = sea + 18 + Math.floor(fi / 3) * 14 + (fi % 2) * 5; o.push('<g transform="translate(' + r1(fx) + ' ' + r1(fy) + ')"><g class="fx-swim" style="--fx-l:-' + (fi * 0.7).toFixed(1) + 's">' + A.fish('silver', G.phone ? 17 : 24) + '</g></g>'); }
      o.push('<g transform="translate(' + r1(el - (G.phone ? 58 : 84)) + ' ' + r1(sea + 2) + ') scale(' + (G.phone ? 0.8 : 1.15) + ')"><g class="fx-bob" style="--fx-x:3px;--fx-d:3.4s"><path stroke="#5B4632" stroke-width="1.6" fill="none" d="M4 -8V-30M4 -28L-16 -10"/><rect x="7" y="-19" width="13" height="11" rx="1.5" fill="#fff"/><rect x="10" y="-16.5" width="7" height="4.5" fill="#6FB2D8"/><path fill="#D9482B" d="M-20 -9H28L22 3H-13Z"/><path fill="#fff" d="M-20 -9H28L27 -6.5H-18Z"/></g></g>');
      // the rising air and its rain clouds over the warmest water; the trade winds at the surface blowing west
      var rx = wl + (el - wl) * e.rainX, ch = (sea - 30) * 0.5;
      [-1, 0, 1].forEach(function(j){ o.push(stream('M' + r1(rx + j * 14) + ' ' + r1(sea - 6) + 'V' + r1(ch + 12), 'ecv-rise', 5, [14, 0, 34], 1.9, 'rgba(255,255,255,.6)')); });
      o.push(rainP(rx - 44, rx + 50, ch + 6, sea - 2, 9) + cloudP(rx - 26, ch, G.phone ? 0.85 : 1.35, 'ecv-cloud is-rain') + cloudP(rx + 24, ch + 2, G.phone ? 0.7 : 1.15, 'ecv-cloud is-rain') + cloudP(rx, ch - (G.phone ? 12 : 22), G.phone ? 0.75 : 1.2, 'ecv-cloud is-rain'));
      o.push(arr(rx + 50, ch - 6, Math.min(el - 20, rx + 50 + (el - rx) * 0.5), ch - 6, 'ecv-walker', 8));
      // the trade wind arrow: its tail is the knob, its head fixed in the west
      var ty = sea - 26, hx0 = wl + (el - wl) * 0.18, tx = G.ttx(st.a);
      if(tx - hx0 > 14){ [-13, 12].forEach(function(dy, j){ if(tx - hx0 > 60) o.push(stream('M' + r1(tx - 20) + ' ' + r1(ty + dy) + 'H' + r1(hx0 + 14), 'ecv-tw', 2.2, [20, 0, 58], (1 + clamp((e.a + 2.5) / 5, 0, 1) * 1.6).toFixed(2), 'rgba(255,255,255,.95)')); }); o.push(arr(tx, ty, hx0, ty, 'ecv-trade', 16)); }
      // the three states as named ticks on the track
      [[-1.5, 'La Niña'], [0, 'Neutral'], [1.5, 'El Niño']].forEach(function(s){ var x = G.ttx(s[0]); o.push('<line class="ecv-ttick" x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(ty + 9) + '" y2="' + r1(ty + 15) + '"/>'); });
      // the Niño 3.4 reading
      o.push(pill(12, 22, 'Niño 3.4: ' + (st.a > 0 ? '+' : st.a < 0 ? '−' : '') + f1(Math.abs(st.a)) + ' °C, ' + e.name, 'ecv-date is-' + e.state, f.pill, 'start').svg);
      gDyn.innerHTML = o.join('');
      cTrade.place([G.ttx(-2.5), ty, G.ttx(2.5), ty]);
      var where = e.state === 'nino' ? 'warm water moves east' : e.state === 'nina' ? 'warm water piles up west' : 'warm water stays west';
      cause.set([{ t: 'Trade winds ' + tradeWord(e), role: 'wind' }, { t: where, role: 'n' }, { t: (st.a > 0 ? '+' : st.a < 0 ? '−' : '') + f1(Math.abs(st.a)) + ' °C: ' + e.name, role: e.state }]);
      live.textContent = cause.text();
      G.enso = e;
    }

    /* ---------------------------------------------------- layout */
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ var c = cues[st.tab]; if(c.active()) c.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      // the trade wind track: strong at the right (a long arrow), weak at the left
      var hx0 = G.wl + (G.el - G.wl) * 0.18, xs = G.wl + (G.el - G.wl) * 0.86, xw = hx0 + 20;
      G.ty = G.sea - 26; G.ttx = function(a){ return xs + (xw - xs) * (a + 2.5) / 5; };
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnKey = '';
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobOf(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = {
        sun: [{ id: 'earth', text: 'Drag Earth round its orbit: the axis keeps pointing the same way all year.', target: function(){ return knobOf(cEarth); } },
              { id: 'town', text: 'Your town at noon: the sun’s height, the house’s shadow, the beam spread on the ground, the hours of daylight.', target: function(){ return sceneBox; } },
              { id: 'lat', text: 'Move the town north or south; Play a year runs the whole orbit.', target: function(){ return knobOf(cLat); } }],
        winds: [{ id: 'balloon', text: 'Drag the balloon to a latitude: its cell, its surface wind and its weather light up.', target: function(){ return knobOf(cBal); } }],
        shadow: [{ id: 'peak', text: 'Drag the peak up or down; when you let go, the air climbs over the mountain.', target: function(){ return knobOf(cPeak); } },
                 { id: 'rh', text: 'Drier or more humid ocean air moves the cloud base.', target: function(){ return knobOf(cRh); } }],
        enso: [{ id: 'trade', text: 'Drag the trade winds from strong (La Niña) to weak (El Niño) and watch the warm water and the rain move.', target: function(){ return knobOf(cTrade); } }]
      }[st.tab];
      tour = K.tour({ key: 'apenv-ec-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var d = st.day, decl = E.declination(d), h = '<p class="ecv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>';
      if(st.tab === 'sun'){
        h += '<p><b>Now.</b> ' + esc(E.dateOf(d).text) + ': the sun is overhead at ' + E.latText(Math.round(decl * 10) / 10) + '. At ' + E.latText(st.lat) + ' the noon sun is ' + f1(E.noonAngle(st.lat, decl)) + '° above the horizon and the day lasts ' + f1(E.dayLength(st.lat, decl)) + ' hours. Earth is ' + f1(sunDist(d)) + ' million km from the sun.</p>' +
          '<p><b>The numbers.</b> Where the sun is overhead (the declination) follows a sine curve: 0° at the equinoxes (March 20, September 22), 23.44°N at the June solstice and 23.44°S at the December solstice. Noon sun angle = 90° − the gap between your latitude and the declination. Day length = 24/π × arccos(−tan latitude × tan declination). A lower sun spreads the same beam over 1/sin(angle) times the ground.</p>' +
          '<p><b>Distance.</b> Earth’s orbit is nearly a circle (it is drawn tilted, as seen from above at an angle). Earth is closest, about 147 million km, in early January and farthest, about 152 million km, in early July: about 3% apart, too little to make seasons, and the closest point comes in the north’s winter. The Southern Hemisphere has its seasons the other way round.</p>' +
          T.dataTable(['Date', 'Sun overhead at', 'Noon sun at ' + E.latText(st.lat), 'Daylight'], [[79, 'March equinox'], [172, 'June solstice'], [265, 'September equinox'], [355, 'December solstice']].map(function(x){ var de = E.declination(x[0]); return [x[1], E.latText(Math.round(de * 10) / 10), f1(Math.max(0, E.noonAngle(st.lat, de))) + '°', f1(E.dayLength(st.lat, de)) + ' h']; }), 'The four dates');
      } else if(st.tab === 'winds'){
        h += '<p><b>Three cells in each hemisphere.</b> Hadley (0° to about 30°): air heated at the equator rises, cools and rains, flows poleward high up, sinks near 30° (the desert belts) and returns along the surface as the trade winds. Ferrel (30° to 60°): surface air flows poleward as the westerlies and rises near 60°, where it meets polar air. Polar (60° to the pole): cold air sinks over the pole and flows out along the surface as the polar easterlies.</p>' +
          '<p><b>Why the winds blow at an angle.</b> Earth’s rotation turns moving air to the right in the Northern Hemisphere and to the left in the Southern (the Coriolis effect), so air flowing toward the equator comes from the northeast (north) or southeast (south), and air flowing toward the poles comes from the west. Winds are named for where they come from.</p>' +
          '<p class="bt-small">The air on the picture is drawn far thicker than it is (it is a thin layer, about 10 to 15 km deep where the weather happens), so the loops can be seen. Real cell edges move with the seasons.</p>';
      } else if(st.tab === 'shadow'){
        var S = E.rainShadow({ T0: st.T0, H: st.H, rh: st.rh });
        h += '<p><b>Now.</b> Ocean air at ' + f0(st.T0) + ' °C and ' + st.rh + '% humidity (dew point ' + f1(S.Td) + ' °C) meets a ' + f1(st.H) + ' km range. ' + (S.cloud ? 'Clouds form at ' + f1(S.lcl) + ' km; the top is ' + f1(S.Ttop) + ' °C; the air reaches the far side at ' + f1(S.Tlee) + ' °C, ' + f1(S.warmer) + ' °C warmer than it started, and drier.' : 'The range is below the cloud base (' + f1(S.lcl) + ' km), so no cloud forms and the air comes down as it went up.') + '</p>' +
          '<p><b>The rules.</b> Rising air expands and cools about 10 °C per km while it is clear (dry adiabatic rate) and about 6 °C per km inside a cloud, where condensing water releases heat (a typical moist rate; it varies from about 4 to 9 °C per km with temperature). The cloud base is about 125 m higher for each °C between the temperature and the dew point. Sinking air is compressed and warms 10 °C per km.</p>' +
          '<p><b>The starting temperature</b> is ' + f0(st.T0) + ' °C on the picture. The rain shadow questions with other starting temperatures are in Test yourself.</p>';
      } else {
        h += T.dataTable(['', 'La Niña', 'Neutral', 'El Niño'], [
          ['Trade winds', 'stronger than normal', 'normal (east to west)', 'weaker, can reverse'],
          ['Warm water', 'piled up in the west', 'in the west', 'spreads east'],
          ['Thermocline off Peru', 'shallow', 'shallow', 'deeper'],
          ['Upwelling off Peru', 'strong: good fishing', 'normal', 'weak: anchovy catch falls'],
          ['Rain', 'heavy over Indonesia and Australia', 'over the western Pacific', 'moves to the central Pacific and Peru; drought in Australia and Indonesia']
        ], 'The three states side by side') +
          '<p><b>How it is called.</b> NOAA uses the sea surface temperature in the Niño 3.4 region of the central-east Pacific: a 3-month average at least 0.5 °C above normal is El Niño, at least 0.5 °C below is La Niña. Events come every 2 to 7 years and last about 9 to 12 months. Together they are ENSO, the El Niño Southern Oscillation.</p>' +
          '<p class="bt-small">On the picture the trade winds set the reading: a teaching link, since in the real ocean the winds and the water drive each other.</p>';
      }
      ref.innerHTML = h;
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
      if(s.mode() === 'explore'){ st.mode = 'explore'; cues[st.tab].show(); paint(); } else st.mode = 'quiz';
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
      // a press on Earth drags it (the knob beside it is the same control)
      svg.addEventListener('pointerdown', function(e){
        if(st.tab !== 'sun' || !G) return;
        var r = svg.getBoundingClientRect(), k = r.width / G.W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, p = orbitAt(st.day);
        if(Math.hypot(x - p[0], y - p[1]) <= G.re + 8){ e.preventDefault(); cEarth.grab(e); }
      });
    }
    var refT = null, paint0 = paint;
    paint = function(){ paint0(); if(!parcelOn && !player.playing()){ clearTimeout(refT); refT = setTimeout(refHtml, 150); } };

    window.__ecv = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return parcelOn || player.playing(); },
      set: function(o){ stopAll(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.day != null){ st.day = o.day; cEarth.value(o.day); } if(o.lat != null){ st.lat = o.lat; cLat.value(o.lat); }
        if(o.wlat != null){ st.wlat = o.wlat; cBal.value(o.wlat); } if(o.H != null){ st.H = o.H; cPeak.value(o.H); } if(o.rh != null){ st.rh = o.rh; cRh.value(o.rh); }
        if(o.px != null) st.px = o.px; if(o.a != null){ st.a = o.a; cTrade.value(o.a); } st.take = !!o.take; paint(); },
      parcel: runParcel, play: function(){ player.start(); } };
    return {
      studio: studio,
      shown: function(m){ st.mode = m; if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); } else { stopAll(); st.px = 1; stopTour(); hideAllCues(); } }
    };
  }

  /* ================================================== test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'earth-climate', noun: 'drill',
      generate: function(r, ctx, type){ return E.generate(r, ctx, type); },
      types: [{ value: 'sun', label: 'Noon sun angle' }, { value: 'seasons', label: 'What causes the seasons' }, { value: 'cells', label: 'Winds and cells' }, { value: 'shadow', label: 'Rain shadow temperatures' }, { value: 'enso', label: 'El Niño or La Niña' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { sun: 'How high is the noon sun?', seasons: 'What makes the season?', cells: 'Which cell, which wind?', shadow: 'Over the mountain', enso: 'El Niño, La Niña or neutral?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); },
      refit: function(api){ figure(api.fig, api.problem, api.st); }
    });
  }
  /* The drill's figure, from the problem's own numbers; an answer appears
     only after its step is done. */
  function figure(el, p, st){
    var g = p.figure, phone = (window.innerWidth || 1280) <= 640, W = phone ? 360 : 620, H = T.figSize(W, 330, { max: g && g.kind === 'enso' ? 0.75 : 1.15 })[1], inner = '', label = '';
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'sun'){
      var es = earthSide(0, 0, W, H, g.decl, g.lat, { hideAngle: !st.angle, small: phone, calm: true });
      inner = es.svg; label = 'Earth side-on with sunlight from the left: the sun is overhead at ' + E.latText(g.decl) + ', and the place is marked at ' + E.latText(g.lat) + (st.angle ? '; its noon sun is ' + f1(g.angle) + '° up.' : '.');
    } else if(g.kind === 'seasons'){
      var day = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][g.month] || 15;
      inner = orbit(W / 2, H / 2 + 4, Math.min(W * 0.36, H * 0.58), day, phone) + txt(W / 2, 18, 'Seen from above the North Pole; the arrow is the axis tilt', 'ec-t ec-s ec-muted', 'middle');
      label = 'Earth’s orbit seen from above, with Earth in ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][g.month] + ' and its axis tilt drawn as an arrow that keeps its direction.';
    } else if(g.kind === 'cells'){
      inner = windScene(W, H, g.lat, { noLabels: true, quiz: st });
      label = 'A globe and its three circulation cells on each side, with a balloon at ' + E.latText(g.lat) + (st.cell ? '; every cell, wind and belt now labeled.' : '; the labels appear as you answer.');
    } else if(g.kind === 'shadow'){
      var S0 = { T0: g.T0, H: g.H, lcl: g.hc, cloud: true, Tc: g.T0 - 10 * g.hc, Ttop: g.T0 - 10 * g.hc - 6 * (g.H - g.hc) };
      S0.Tlee = S0.Ttop + 10 * g.H;
      inner = shadowScene(W, H, S0, null, { hide: { top: !st.top, lee: !st.lee } });
      label = 'Air at ' + g.T0 + ' °C crosses a ' + g.H + ' km mountain with clouds forming at ' + g.hc + ' km' + (st.top ? '; the summit is ' + f1(S0.Ttop) + ' °C' : '') + (st.lee ? '; the far side ' + f1(S0.Tlee) + ' °C' : '') + '.';
    } else if(g.kind === 'enso'){
      var vals = p.given.vals, L = 46, Rt = W - 14, Tp = 30, B = H - 34;
      var Y = function(v){ return Tp + (2.5 - v) / 5 * (B - Tp); }, bw = (Rt - L) / 3;
      var o = [txt(L, 16, 'Niño 3.4 anomaly (°C), invented data', 'ec-t ec-s ec-muted')];
      [-2, -1, 0, 1, 2].forEach(function(v){ o.push(line(L, Y(v), Rt, Y(v), v ? 'ec-grid' : 'ec-axisl')); o.push(txt(L - 6, Y(v) + 4, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), 'ec-t ec-tk', 'end')); });
      if(st.mean){ o.push('<rect class="ec-band-nino" x="' + L + '" y="' + n2(Y(2.5)) + '" width="' + n2(Rt - L) + '" height="' + n2(Y(0.5) - Y(2.5)) + '"/><rect class="ec-band-nina" x="' + L + '" y="' + n2(Y(-0.5)) + '" width="' + n2(Rt - L) + '" height="' + n2(Y(-2.5) - Y(-0.5)) + '"/>'); o.push(txt(Rt - 4, Y(2.3), 'El Niño (+0.5 or more)', 'ec-t ec-s ec-c-nino', 'end')); o.push(txt(Rt - 4, Y(-2.2), 'La Niña (−0.5 or less)', 'ec-t ec-s ec-c-nina', 'end')); }
      vals.forEach(function(v, i){ var x = L + bw * i + bw * 0.25; o.push('<rect class="' + (v >= 0 ? 'ec-bar-w' : 'ec-bar-c') + '" x="' + n2(x) + '" y="' + n2(Math.min(Y(v), Y(0))) + '" width="' + n2(bw * 0.5) + '" height="' + n2(Math.abs(Y(v) - Y(0))) + '"/>'); o.push(txt(x + bw * 0.25, B + 16, 'Month ' + (i + 1), 'ec-t ec-tk', 'middle')); });
      if(st.mean){ o.push(line(L, Y(p.given.mean), Rt, Y(p.given.mean), 'ec-meanline')); o.push(tag(L + 6, Y(p.given.mean) - 8, 'Average ' + T.F(p.given.mean, 2) + ' °C', 'ec-tag-you')); }
      inner = o.join(''); label = 'Bar chart of three monthly Niño 3.4 anomalies: ' + vals.map(function(v){ return T.F(v, 1); }).join(', ') + ' °C' + (st.mean ? '; average ' + T.F(p.given.mean, 2) + ' °C with the ±0.5 °C thresholds shaded.' : '.');
    }
    el.innerHTML = '<figure class="cd-fig ec-qfig">' + svgWrap(W, H, label, inner) + '</figure>';
  }
})();
