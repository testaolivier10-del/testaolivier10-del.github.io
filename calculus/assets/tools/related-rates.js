/* Related rates, tools v2 (docs/tools-v2-calc-related-rates-brief.md; the standard: docs/tools-v2-standard.md). On the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2. OWNED BY THIS TOOL ONLY.
   Model: ApCalcMath.relatedRates (calculus/assets/tools/math/related-rates.js).

   EXPLORE (free play, nothing graded, no side panel): five scenes drawn as the real thing (a sliding ladder, a filling
   cone, a shadow under a streetlight, a spreading ripple, a rising balloon). Drag the moving part to pick the moment;
   the given rate is the blue arrow on it (drag its tip to change it, quiet); the watched quantity's rate is the crimson
   arrow (tap a gray name to watch another quantity). Arrow lengths are the rates' sizes. Run lets time pass. The cause
   line names this moment, the watched value and its rate from the equation; "?" holds the chain of equations.

   TEST YOURSELF (unchanged): seeded problems from the model (relation, d/dt, the moment's values, the rate with its
   sign, its meaning), each with the scene drawn from the problem's own numbers (the ART drawings below); records
   related-rates:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers & setup');
  })();
  if(!T || !M || !M.relatedRates || !P) return;
  var RR = M.relatedRates, F = T.F, esc = T.esc;
  var NS = 'http://www.w3.org/2000/svg';
  function tex(s){ return X ? X.render(s) : esc(s); }
  function html(s){ return X ? X.html(s) : s; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function fv(x, d){ return F(x, d == null ? 2 : d); }
  function sig(x){ return M.minus(M.fmt(x, 3)); }
  /* A rate's name in plain text: dx/dt, dθ/dt, d(x + s)/dt. */
  function rsym(k){ return 'd' + (k === 't' ? 'θ' : k === 'z' ? '(x+s)' : k) + '/dt'; }

  /* ============================================================ drawing */
  /* Small SVG helpers; every coordinate in the scene's own viewBox units. */
  function arrow(x1, y1, x2, y2, cls, w){
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
    if(L < 4) return '';
    var ux = dx / L, uy = dy / L, hw = w || 6, hl = 10;
    var bx = x2 - ux * hl, by = y2 - uy * hl;
    return '<g class="rr-arrow ' + cls + '"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx) + '" y2="' + r1(by) + '"/>' +
      '<path d="M' + r1(x2) + ' ' + r1(y2) + 'L' + r1(bx - uy * hw) + ' ' + r1(by + ux * hw) + 'L' + r1(bx + uy * hw) + ' ' + r1(by - ux * hw) + 'Z"/></g>';
  }
  function text(x, y, s, cls, anchor){ return '<text class="rr-t ' + (cls || '') + '" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (anchor || 'middle') + '">' + esc(s) + '</text>'; }
  /* A dimension line with end ticks and its label beside it. */
  function dim(x1, y1, x2, y2, label, side, cls){
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L * 5, ny = dx / L * 5;
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, o = side || 14;
    var lx = mx - dy / L * o, ly = my + dx / L * o;
    return '<g class="rr-dim ' + (cls || '') + '"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '"/>' +
      '<line x1="' + r1(x1 - nx) + '" y1="' + r1(y1 - ny) + '" x2="' + r1(x1 + nx) + '" y2="' + r1(y1 + ny) + '"/><line x1="' + r1(x2 - nx) + '" y1="' + r1(y2 - ny) + '" x2="' + r1(x2 + nx) + '" y2="' + r1(y2 + ny) + '"/></g>' +
      text(lx, ly + 4, label, 'rr-dl ' + (cls || ''), Math.abs(dx) > Math.abs(dy) ? 'middle' : (o > 0 === dy > 0 ? 'end' : 'start'));
  }
  /* Scale an arrow to a rate: long enough to see, never off the picture. */
  function alen(rate, unit, max){ var v = Math.abs(rate) * unit; return Math.sign(rate) * Math.min(max || 60, v < 1e-9 ? 0 : Math.max(14, v)); }

  /* Each scene: geo(params) -> layout; art(g, st) -> svg markup; handle
     position and drag mapping. st = { u, rate, q, d, labels, given, watch, fig } */
  var ART = {};
  ART.ladder = {
    vb: [420, 290],
    geo: function(p){ var L = p.L || 13, s = 200 / L; return { L: L, s: s, X0: 156, Y0: 252 }; },
    art: function(g, st){
      var s = g.s, X0 = g.X0, Y0 = g.Y0, x = st.q.x, y = st.q.y, bx = X0 + x * s, ty = Y0 - y * s, o = [];
      // sky, floor, wall
      o.push('<rect class="rr-sky" x="0" y="0" width="420" height="' + Y0 + '"/>');
      o.push('<rect class="rr-floor" x="0" y="' + Y0 + '" width="420" height="' + (290 - Y0) + '"/>');
      o.push('<line class="rr-floor-l" x1="0" y1="' + Y0 + '" x2="420" y2="' + Y0 + '"/>');
      var wall = ['<rect class="rr-wall" x="' + (X0 - 34) + '" y="18" width="34" height="' + (Y0 - 18) + '"/>'];
      for(var row = 0, yy = Y0 - 14; yy > 18; yy -= 14, row++){
        wall.push('<line class="rr-brick" x1="' + (X0 - 34) + '" y1="' + yy + '" x2="' + X0 + '" y2="' + yy + '"/>');
        var off = row % 2 ? 0 : 9; for(var bxk = X0 - 34 + off; bxk < X0; bxk += 18) wall.push('<line class="rr-brick" x1="' + bxk + '" y1="' + yy + '" x2="' + bxk + '" y2="' + (yy + 14) + '"/>');
      }
      o.push('<g>' + wall.join('') + '</g>');
      // the angle at the foot
      var th = Math.atan2(y, x), ar = th < 0.75 ? 40 : 26;
      o.push('<path class="rr-arc" d="M' + r1(bx - ar) + ' ' + Y0 + 'A' + ar + ' ' + ar + ' 0 0 1 ' + r1(bx - ar * Math.cos(th)) + ' ' + r1(Y0 - ar * Math.sin(th)) + '"/>');
      // a flat ladder leaves no room inside the arc: the θ sits on the ground, beyond it
      if(th < 0.75) o.push(text(bx - ar - 13, Y0 - 3, 'θ', 'rr-th'));
      else o.push(text(bx - (ar + 12) * Math.cos(th / 2), Y0 - (ar + 12) * Math.sin(th / 2) + 5, 'θ', 'rr-th'));
      // the ladder: two rails and rungs
      var ux = (X0 - bx), uy = (ty - Y0), Lp = Math.sqrt(ux * ux + uy * uy), nx = -uy / Lp * 6, ny = ux / Lp * 6;
      var lad = ['<line class="rr-rail" x1="' + r1(bx + nx) + '" y1="' + r1(Y0 + ny) + '" x2="' + r1(X0 + nx) + '" y2="' + r1(ty + ny) + '"/>',
        '<line class="rr-rail" x1="' + r1(bx - nx) + '" y1="' + r1(Y0 - ny) + '" x2="' + r1(X0 - nx) + '" y2="' + r1(ty - ny) + '"/>'];
      var rungs = Math.floor(g.L) - 1;
      for(var k = 1; k <= rungs; k++){ var f = k / (rungs + 1), cx = bx + ux * f, cy = Y0 + uy * f; lad.push('<line class="rr-rung" x1="' + r1(cx + nx) + '" y1="' + r1(cy + ny) + '" x2="' + r1(cx - nx) + '" y2="' + r1(cy - ny) + '"/>'); }
      o.push('<g>' + lad.join('') + '</g>');
      o.push(text((bx + X0) / 2 - uy / Lp * 20, (Y0 + ty) / 2 + ux / Lp * 20 + 4, g.L + ' ft', 'rr-len', 'middle'));
      // dimensions
      o.push(dim(X0, Y0 + 20, bx, Y0 + 20, st.labels.x, 14, st.given === 'x' ? 'is-given' : st.watch === 'x' ? 'is-watch' : ''));
      o.push(dim(X0 - 44, Y0, X0 - 44, ty, st.labels.y, -8, st.given === 'y' ? 'is-given' : st.watch === 'y' ? 'is-watch' : ''));
      // rate arrows
      var sp = 12;
      if(st.d){
        var ax = alen(st.d.x, sp), ay = alen(st.d.y, sp), gap = st.fig ? 8 : 24;
        o.push(arrow(bx + Math.sign(ax) * gap, Y0 - 12, bx + Math.sign(ax) * gap + ax, Y0 - 12, st.given === 'x' ? 'is-given' : 'is-watch'));
        o.push(arrow(X0 + 18, ty + (ay > 0 ? -6 : 6), X0 + 18, ty + (ay > 0 ? -6 : 6) - ay, st.given === 'y' ? 'is-given' : 'is-watch'));
      }
      return o.join('');
    },
    handle: function(g, st){ return [g.X0 + st.q.x * g.s, g.Y0]; },
    drag: function(g, px){ return (px - g.X0) / g.s; },
    axis: 'x', hint: 'Drag the foot of the ladder'
  };
  ART.cone = {
    vb: [420, 290],
    geo: function(p){ var R = p.R || 4, H = p.H || 10, s = Math.min(210 / H, 130 / R); return { R: R, H: H, s: s, cx: 196, top: 268 - H * s, tip: 268 }; },
    art: function(g, st){
      var s = g.s, cx = g.cx, tip = g.tip, top = g.top, R = g.R * s, h = st.q.h, r = st.q.r * s, wy = tip - h * s, o = [];
      o.push('<rect class="rr-sky" x="0" y="0" width="420" height="290"/>');
      // the stand
      o.push('<path class="rr-stand" d="M' + (cx - R * 0.55) + ' ' + (top + (tip - top) * 0.45) + 'L' + (cx - R * 0.8) + ' 284M' + (cx + R * 0.55) + ' ' + (top + (tip - top) * 0.45) + 'L' + (cx + R * 0.8) + ' 284"/>');
      o.push('<line class="rr-floor-l" x1="20" y1="284" x2="400" y2="284"/>');
      // back rim, water, front wall
      o.push('<ellipse class="rr-rim-b" cx="' + cx + '" cy="' + r1(top) + '" rx="' + r1(R) + '" ry="' + r1(R * 0.16) + '"/>');
      o.push('<path class="rr-tank" d="M' + r1(cx - R) + ' ' + r1(top) + 'L' + cx + ' ' + tip + 'L' + r1(cx + R) + ' ' + r1(top) + '"/>');
      if(h > 0.02){
        o.push('<path class="rr-water" d="M' + r1(cx - r) + ' ' + r1(wy) + 'L' + cx + ' ' + tip + 'L' + r1(cx + r) + ' ' + r1(wy) + 'A' + r1(r) + ' ' + r1(r * 0.16) + ' 0 0 1 ' + r1(cx - r) + ' ' + r1(wy) + 'Z"/>');
        o.push('<ellipse class="rr-surface" cx="' + cx + '" cy="' + r1(wy) + '" rx="' + r1(r) + '" ry="' + r1(r * 0.16) + '"/>');
      }
      o.push('<path class="rr-rim" d="M' + r1(cx - R) + ' ' + r1(top) + 'A' + r1(R) + ' ' + r1(R * 0.16) + ' 0 0 0 ' + r1(cx + R) + ' ' + r1(top) + '"/>');
      // inflow pipe and stream, or the drain at the tip
      if(!st.fig){
        o.push('<path class="rr-pipe" d="M10 ' + r1(top - 46) + 'H' + (cx - 14) + 'V' + r1(top - 34) + '"/>');
        if(st.rate > 0) o.push('<path class="rr-stream" d="M' + (cx - 14) + ' ' + r1(top - 34) + 'V' + r1(wy) + '"/>');
        if(st.rate < 0) o.push('<path class="rr-stream" d="M' + cx + ' ' + (tip + 2) + 'V' + 283 + '"/>');
        o.push('<rect class="rr-valve" x="' + (cx - 6) + '" y="' + (tip - 2) + '" width="12" height="7" rx="2"/>');
      }
      // radius and depth
      if(h > 0.3){
        o.push('<line class="rr-rad ' + (st.watch === 'r' ? 'is-watch' : '') + '" x1="' + cx + '" y1="' + r1(wy) + '" x2="' + r1(cx - r) + '" y2="' + r1(wy) + '"/>');
        o.push(text(cx - r - 6, wy + 4, st.labels.r, 'rr-dl' + (st.watch === 'r' ? ' is-watch' : ''), 'end'));
      }
      o.push(dim(cx + R + 26, tip, cx + R + 26, wy, st.labels.h, -10, st.watch === 'h' ? 'is-watch' : ''));
      o.push(dim(cx - R, top - 22, cx, top - 22, g.R + ' ft', 12));
      o.push(dim(cx - R - 22, top, cx - R - 22, tip, g.H + ' ft', 12));
      if(st.d && Math.abs(st.d.h) > 1e-9) o.push(arrow(cx + R + 52, wy, cx + R + 52, wy - alen(st.d.h, 40, 50), 'is-watch'));
      return o.join('');
    },
    handle: function(g, st){ return [g.cx + st.q.r * g.s, g.tip - st.q.h * g.s]; },
    drag: function(g, px, py){ return (g.tip - py) / g.s; },
    axis: 'y', hint: 'Drag the water level'
  };
  ART.shadow = {
    vb: [420, 290],
    geo: function(p){ var Hl = p.Hl || 15, hp = p.hp || 6, xmax = p.xmax || 24, k = hp / (Hl - hp), s = Math.min(350 / (xmax * (1 + k)), 200 / Hl); return { Hl: Hl, hp: hp, k: k, s: s, X0: 44, Y0: 232 }; },
    art: function(g, st){
      var s = g.s, X0 = g.X0, Y0 = g.Y0, x = st.q.x, sh = st.q.s, px = X0 + x * s, tipx = X0 + (x + sh) * s, ly = Y0 - g.Hl * s, hy = Y0 - g.hp * s, o = [];
      o.push('<rect class="rr-night" x="0" y="0" width="420" height="' + Y0 + '"/>');
      o.push('<rect class="rr-street" x="0" y="' + Y0 + '" width="420" height="' + (290 - Y0) + '"/>');
      // the pool of light, then the shadow
      o.push('<path class="rr-light" d="M' + (X0 + 8) + ' ' + r1(ly + 6) + 'L' + r1(Math.min(418, tipx + 60)) + ' ' + Y0 + 'L' + (X0 - 30) + ' ' + Y0 + 'Z"/>');
      o.push('<path class="rr-shade" d="M' + r1(px) + ' ' + Y0 + 'L' + r1(tipx) + ' ' + Y0 + 'L' + r1(tipx) + ' ' + (Y0 + 3) + 'L' + r1(px) + ' ' + (Y0 + 5) + 'Z"/>');
      o.push('<line class="rr-shadow" x1="' + r1(px) + '" y1="' + (Y0 + 1) + '" x2="' + r1(tipx) + '" y2="' + (Y0 + 1) + '"/>');
      o.push('<line class="rr-ray" x1="' + (X0 + 10) + '" y1="' + r1(ly + 4) + '" x2="' + r1(tipx) + '" y2="' + Y0 + '"/>');
      // the post and lamp
      o.push('<rect class="rr-post" x="' + (X0 - 3) + '" y="' + r1(ly) + '" width="6" height="' + r1(Y0 - ly) + '"/>');
      o.push('<path class="rr-post" d="M' + X0 + ' ' + r1(ly) + 'q2 -10 14 -8" fill="none" stroke-width="4"/>');
      o.push('<circle class="rr-glow" cx="' + (X0 + 10) + '" cy="' + r1(ly + 2) + '" r="14"/><path class="rr-lamp" d="M' + (X0 + 2) + ' ' + r1(ly - 2) + 'h16l-3 7h-10z"/>');
      // the person, legs swinging with the walk
      var ph = g.hp * s, hr = ph * 0.085, swing = st.fig ? 0.25 : Math.sin(st.phase || 0) * 0.35;
      var hip = Y0 - ph * 0.47, sho = Y0 - ph * 0.8, legL = ph * 0.47;
      o.push('<g class="rr-person">' +
        '<line x1="' + r1(px) + '" y1="' + r1(hip) + '" x2="' + r1(px + Math.sin(swing) * legL) + '" y2="' + Y0 + '"/>' +
        '<line x1="' + r1(px) + '" y1="' + r1(hip) + '" x2="' + r1(px - Math.sin(swing) * legL) + '" y2="' + Y0 + '"/>' +
        '<line x1="' + r1(px) + '" y1="' + r1(hip) + '" x2="' + r1(px) + '" y2="' + r1(sho) + '"/>' +
        '<line x1="' + r1(px) + '" y1="' + r1(sho + 2) + '" x2="' + r1(px - Math.sin(swing) * ph * 0.3) + '" y2="' + r1(sho + ph * 0.3) + '"/>' +
        '<line x1="' + r1(px) + '" y1="' + r1(sho + 2) + '" x2="' + r1(px + Math.sin(swing) * ph * 0.3) + '" y2="' + r1(sho + ph * 0.3) + '"/>' +
        '<circle cx="' + r1(px) + '" cy="' + r1(hy + hr) + '" r="' + r1(hr) + '"/></g>');
      o.push(text(X0 - 8, ly + 26, g.Hl + ' ft', 'rr-len', 'end'));
      o.push(text(px + 8, hy + 12, g.hp + ' ft', 'rr-len', 'start'));
      o.push(dim(X0, Y0 + 18, px, Y0 + 18, st.labels.x, 12, st.given === 'x' ? 'is-given' : ''));
      o.push(dim(px, Y0 + 34, tipx, Y0 + 34, st.labels.s, 12, st.watch === 's' ? 'is-watch' : ''));
      if(st.d){
        o.push(arrow(px + (st.fig ? 0 : 24) * Math.sign(st.d.x || 1), hy - 16, px + (st.fig ? 0 : 24) * Math.sign(st.d.x || 1) + alen(st.d.x, 9, 50), hy - 16, 'is-given'));
        o.push(arrow(tipx, Y0 - 12, tipx + alen(st.d.z, 9, 70), Y0 - 12, 'is-watch'));
      }
      return o.join('');
    },
    handle: function(g, st){ return [g.X0 + st.q.x * g.s, g.Y0 - g.hp * g.s - 16]; },
    drag: function(g, px){ return (px - g.X0) / g.s; },
    axis: 'x', hint: 'Drag the person'
  };
  ART.ripple = {
    vb: [420, 290],
    geo: function(p){ var rmax = p.rmax || 14; return { s: 128 / rmax, cx: 210, cy: 145 }; },
    art: function(g, st){
      var s = g.s, cx = g.cx, cy = g.cy, r = st.q.r * s, o = [];
      o.push('<rect class="rr-pond" x="0" y="0" width="420" height="290"/>');
      o.push('<g class="rr-pads"><path d="M52 52a17 13 0 1 0 12 -10l-12 10z"/><path d="M360 236a20 15 0 1 0 14 -12l-14 12z"/><path d="M380 60a12 9 0 1 0 8 -7l-8 7z"/><circle class="rr-bloom" cx="366" cy="228" r="4"/></g>');
      o.push('<g class="rr-reeds"><path d="M14 290q6 -40 2 -70M24 290q-2 -30 8 -56M396 290q-8 -36 -2 -64M406 290q2 -30 -8 -50"/></g>');
      o.push('<circle class="rr-area ' + (st.watch === 'A' ? 'is-watch' : '') + '" cx="' + cx + '" cy="' + cy + '" r="' + r1(r) + '"/>');
      for(var k = 1; k <= 2; k++) if(r * (1 - 0.18 * k) > 4) o.push('<circle class="rr-wave-in" cx="' + cx + '" cy="' + cy + '" r="' + r1(r * (1 - 0.18 * k)) + '" style="opacity:' + (0.5 - 0.15 * k) + '"/>');
      o.push('<circle class="rr-wave" cx="' + cx + '" cy="' + cy + '" r="' + r1(r) + '"/>');
      o.push('<circle class="rr-stone" cx="' + cx + '" cy="' + cy + '" r="4"/>');
      // the radius runs left, so the drag handle (right edge) never covers its label
      o.push('<line class="rr-rad is-given" x1="' + cx + '" y1="' + cy + '" x2="' + r1(cx - r) + '" y2="' + cy + '"/>');
      o.push(text(cx - r / 2, cy - 10, st.labels.r, 'rr-dl is-given'));
      o.push(r > 70 ? text(cx, cy + r * 0.5, st.labels.A, 'rr-dl is-watch') : text(cx, Math.min(282, cy + r + 22), st.labels.A, 'rr-dl is-watch'));
      if(st.d && Math.abs(st.d.r) > 1e-9){
        var a = alen(st.d.r, 14, 40);
        o.push(arrow(cx - r * 0.7071, cy - r * 0.7071, cx - (r + a) * 0.7071, cy - (r + a) * 0.7071, 'is-given'));
        o.push(arrow(cx + r * 0.7071, cy + r * 0.7071, cx + (r + a) * 0.7071, cy + (r + a) * 0.7071, 'is-given'));
      }
      return o.join('');
    },
    handle: function(g, st){ return [g.cx + st.q.r * g.s, g.cy]; },
    drag: function(g, px){ return (px - g.cx) / g.s; },
    axis: 'x', hint: 'Drag the edge of the ripple'
  };
  ART.balloon = {
    vb: [420, 290],
    geo: function(p){ var d = p.d || 500, hmax = p.hmax || 900, s = Math.min(250 / d, 214 / hmax); return { d: d, s: s, X0: 60, Y0: 262 }; },
    art: function(g, st){
      var s = g.s, X0 = g.X0, Y0 = g.Y0, Lx = X0 + g.d * s, h = st.q.h, by = Y0 - h * s, o = [];
      o.push('<rect class="rr-sky" x="0" y="0" width="420" height="' + Y0 + '"/>');
      o.push('<g class="rr-cloud"><ellipse cx="330" cy="54" rx="34" ry="12"/><ellipse cx="312" cy="46" rx="18" ry="12"/><ellipse cx="96" cy="88" rx="26" ry="9"/></g>');
      o.push('<rect class="rr-grass" x="0" y="' + Y0 + '" width="420" height="' + (290 - Y0) + '"/>');
      // the observer
      o.push('<g class="rr-obs"><line x1="' + (X0 - 4) + '" y1="' + (Y0 - 12) + '" x2="' + (X0 - 8) + '" y2="' + Y0 + '"/><line x1="' + (X0 - 4) + '" y1="' + (Y0 - 12) + '" x2="' + X0 + '" y2="' + Y0 + '"/><line x1="' + (X0 - 4) + '" y1="' + (Y0 - 12) + '" x2="' + (X0 - 4) + '" y2="' + (Y0 - 26) + '"/><circle cx="' + (X0 - 4) + '" cy="' + (Y0 - 30) + '" r="4"/></g>');
      // line of sight and the angle
      var th = Math.atan2(h, g.d), ar = 34;
      o.push('<line class="rr-sight" x1="' + X0 + '" y1="' + Y0 + '" x2="' + r1(Lx) + '" y2="' + r1(by) + '"/>');
      o.push('<path class="rr-arc is-watch" d="M' + (X0 + ar) + ' ' + Y0 + 'A' + ar + ' ' + ar + ' 0 0 0 ' + r1(X0 + ar * Math.cos(th)) + ' ' + r1(Y0 - ar * Math.sin(th)) + '"/>');
      o.push(text(X0 + ar + 6, Y0 - 6 - Math.min(18, ar * Math.sin(th) / 2), 'θ', 'rr-th is-watch', 'start'));
      o.push(dim(X0, Y0 + 16, Lx, Y0 + 16, g.d + ' ft', 10));
      o.push('<line class="rr-plumb" x1="' + r1(Lx) + '" y1="' + Y0 + '" x2="' + r1(Lx) + '" y2="' + r1(by) + '"/>');
      o.push(dim(Lx + 30, Y0, Lx + 30, by, st.labels.h, -10, 'is-given'));
      // the balloon: envelope, gores, basket
      var bw = 22, bh = 28, cy = by - 10 - bh;
      o.push('<g class="rr-balloon"><path class="rr-env" d="M' + r1(Lx) + ' ' + r1(by - 10) + 'C' + r1(Lx - bw * 1.4) + ' ' + r1(cy + bh * 0.4) + ' ' + r1(Lx - bw) + ' ' + r1(cy - bh * 0.9) + ' ' + r1(Lx) + ' ' + r1(cy - bh * 0.9) + 'C' + r1(Lx + bw) + ' ' + r1(cy - bh * 0.9) + ' ' + r1(Lx + bw * 1.4) + ' ' + r1(cy + bh * 0.4) + ' ' + r1(Lx) + ' ' + r1(by - 10) + 'Z"/>' +
        '<path class="rr-gore" d="M' + r1(Lx) + ' ' + r1(by - 10) + 'C' + r1(Lx - bw * 0.5) + ' ' + r1(cy) + ' ' + r1(Lx - bw * 0.45) + ' ' + r1(cy - bh * 0.6) + ' ' + r1(Lx) + ' ' + r1(cy - bh * 0.9) + 'C' + r1(Lx + bw * 0.45) + ' ' + r1(cy - bh * 0.6) + ' ' + r1(Lx + bw * 0.5) + ' ' + r1(cy) + ' ' + r1(Lx) + ' ' + r1(by - 10) + '"/>' +
        '<line class="rr-rope" x1="' + r1(Lx - 4) + '" y1="' + r1(by - 10) + '" x2="' + r1(Lx - 4) + '" y2="' + r1(by - 3) + '"/><line class="rr-rope" x1="' + r1(Lx + 4) + '" y1="' + r1(by - 10) + '" x2="' + r1(Lx + 4) + '" y2="' + r1(by - 3) + '"/>' +
        '<rect class="rr-basket" x="' + r1(Lx - 6) + '" y="' + r1(by - 4) + '" width="12" height="8" rx="2"/></g>');
      if(st.d && Math.abs(st.d.h) > 1e-9) o.push(arrow(Lx - 34, by - 20, Lx - 34, by - 20 - alen(st.d.h, 0.2, 46), 'is-given'));
      return o.join('');
    },
    handle: function(g, st){ return [g.X0 + g.d * g.s, g.Y0 - st.q.h * g.s - 30]; },
    drag: function(g, px, py){ return (g.Y0 - py - 30) / g.s; },
    axis: 'y', hint: 'Drag the balloon up or down'
  };

  /* Labels on the scene: this moment's values, or the problem's knowns. */
  function liveLabels(id, q){
    var f = function(v, u){ return fv(v, Math.abs(v) >= 100 ? 0 : 1) + ' ' + u; };
    return {
      ladder: { x: 'x = ' + f(q.x, 'ft'), y: 'y = ' + f(q.y, 'ft') },
      cone: { h: 'h = ' + f(q.h, 'ft'), r: 'r = ' + f(q.r, 'ft') },
      shadow: { x: 'x = ' + f(q.x, 'ft'), s: 's = ' + f(q.s, 'ft') },
      ripple: { r: 'r = ' + f(q.r, 'ft'), A: 'A = ' + f(q.A, 'ft²') },
      balloon: { h: 'h = ' + f(q.h, 'ft') }
    }[id];
  }

  /* ============================================================ explore */
  T.mount('related-rates', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'related-rates', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcRelatedRates = ex._t; },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* ============================================================ explore (tools v2) */
  /* docs/tools-v2-calc-related-rates-brief.md. One scene at a time, drawn as the real thing (a ladder against a brick
     wall, a cone tank under a pipe, a walker under a streetlight, a ripple on a pond, a balloon over a field). Drag the
     moving part to pick the moment (the main control). The given rate is the blue arrow on it; drag the arrow's tip to
     make it faster or slower (quiet). The watched quantity's rate is the crimson arrow; tap another quantity's name to
     watch it. Arrow lengths are the rates' sizes (one scale per unit in a scene). Run lets time pass. */
  var uid2 = 0, MAXA = 110;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function sig3(x){ return M.minus ? M.minus(M.fmt(x, 3)) : String(M.fmt(x, 3)).replace('-', '−'); }
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var s = String(rnd(v, d == null ? 1 : d)); if(+s === 0) s = '0'; return s.replace('-', '−'); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  var DOMS = { ladder: [0.6, 12], cone: [1.5, 9.6], shadow: [0, 24], ripple: [0.5, 14], balloon: [0, 800] };
  /* Review 2026-12-18 (must fix 5): every number is computed at the moment as shown (RR.PREC, RR.snap in the model). */
  var PREC = RR.PREC;
  function snapU(id, u){ return RR.snap(id, u); }
  var RSYM = { x: 'dx/dt', y: 'dy/dt', t: 'dθ/dt', V: 'dV/dt', h: 'dh/dt', r: 'dr/dt', s: 'ds/dt', z: 'tip', A: 'dA/dt', C: 'dC/dt' };
  var QNAME = { ladder: { x: 'x', y: 'y', t: 'θ' }, cone: { V: 'V', h: 'h', r: 'r' }, shadow: { x: 'x', s: 's', z: 'tip' }, ripple: { r: 'r', A: 'A', C: 'C' }, balloon: { h: 'h', t: 'θ', s: 's' } };

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'rr2-' + (++uid2), KEY = 'apcalc-related-rates';
    var ids = RR.ORDER.filter(function(id){ return !data.scenes || data.scenes.indexOf(id) > -1; });
    var st = { si: 0, u: 0, ud: 0, rate: 0, watch: '', mode: 'explore' }, Sc = null, G = null, LS = null, lastWH = '', E = {}, tw = null, raf = 0;
    function sc(){ return RR.SCENES[ids[st.si]]; }
    function dom(){ return DOMS[ids[st.si]] || [sc().driver.min, sc().driver.max]; }

    var stage = el2('div', 'rr2');
    var head = K.head({ purpose: 'Linked quantities have linked rates.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'rr2-pick'), pick = el2('select', 'rr2-sel');
    pickWrap.innerHTML = '<span class="rr2-pick-k">Scene</span>';
    pick.setAttribute('aria-label', 'Scene');
    ids.forEach(function(id, i){ var op = document.createElement('option'); op.value = String(i); op.textContent = RR.SCENES[id].name; pick.appendChild(op); });
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'rr2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="rr2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<linearGradient id="' + nid + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rr2s-sky0"/><stop offset="1" class="rr2s-sky1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rr2s-w0"/><stop offset="1" class="rr2s-w1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="rr2s-t0"/><stop offset=".45" class="rr2s-t1"/><stop offset="1" class="rr2s-t0"/></linearGradient>' +
      '<radialGradient id="' + nid + '-pond" cx=".5" cy=".5" r=".6"><stop offset="0" class="rr2s-p0"/><stop offset="1" class="rr2s-p1"/></radialGradient>' +
      '<marker id="' + nid + '-ag" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="rr2-head is-given"/></marker>' +
      '<marker id="' + nid + '-aw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="rr2-head is-watch"/></marker>' +
      '</defs><g class="rr2-back"></g><g class="rr2-dyn"></g><g class="rr2-arrows"></g><g class="rr2-labs"></g></svg>';
    stage.appendChild(scene);
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.rr2-back'), gD = svg.querySelector('.rr2-dyn'), gA = svg.querySelector('.rr2-arrows'), gT = svg.querySelector('.rr2-labs');
    var layer = K.layer(scene);
    var lines = el2('div', 'rr2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return runSpeed(); }, labels: { play: 'Run', pause: 'Pause', again: 'Run again', rest: 'Run' },
      get: function(){ return runGet(); }, set: function(v){ runSet(v); }, before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---------------------------------------------------- helpers for persistent parts */
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }
    function arrowD(x1, y1, x2, y2){ return 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1); }
    // the scale of each unit in this scene: the biggest rate it can reach (over the moment and the given rate's range) is MAXA px
    var scale = {};
    function scales(){
      var s = sc(), d = dom(), units = {}, rr = s.rate;
      s.qs.forEach(function(q){ units[q.key] = q.rate; });
      var max = {};
      for(var i = 0; i <= 60; i++){ var u = d[0] + (d[1] - d[0]) * i / 60; [rr.min, rr.max].forEach(function(rt){ var A = s.at(u, rt); for(var k in A.d){ var un = units[k]; max[un] = Math.max(max[un] || 0, Math.abs(A.d[k])); } }); }
      scale = {}; for(var k in units) scale[k] = (G ? G.maxA : MAXA) / (max[units[k]] || 1);
      // Review 2026-12-18: on that scale the usual arrows were a few px (the ladder's top rate blows up near the floor).
      // Still one scale per unit, now set by the usual sizes: the 70th percentile of a unit's rates is 0.7 of the room
      // (maxA), never so large that the given rate at its most leaves the room. A rarer, larger rate is drawn to the
      // room's length with a break mark (two slashes): longer than drawn, its value on its label.
      var room = G ? G.maxA : MAXA, samp = {}, gmax = Math.max(Math.abs(rr.min), Math.abs(rr.max)), gun = units[rr.key];
      for(var j = 0; j <= 60; j++){ var u2 = d[0] + (d[1] - d[0]) * j / 60; [rr.min, rr.max, rr.value].forEach(function(rt){ var A2 = s.at(u2, rt); for(var k2 in A2.d){ var un2 = units[k2]; (samp[un2] = samp[un2] || []).push(Math.abs(A2.d[k2])); } }); }
      for(var k3 in units){
        var un3 = units[k3], list = (samp[un3] || []).filter(function(v){ return v > 1e-9; }).sort(function(a, b){ return a - b; });
        if(!list.length) continue;
        var p70 = list[Math.floor(list.length * 0.7)], sc3 = 0.7 * room / p70;
        if(un3 === gun) sc3 = Math.min(sc3, room / gmax);
        // the opening moment is never drawn broken
        var A0 = s.at(Math.max(d[0], Math.min(d[1], s.driver.start)), rr.value), m0 = 0;
        for(var k4 in A0.d) if(units[k4] === un3) m0 = Math.max(m0, Math.abs(A0.d[k4]));
        if(m0 > 1e-9) sc3 = Math.min(sc3, 0.9 * room / m0);
        scale[k3] = Math.max(scale[k3], sc3);
      }
    }
    function cap(){ return G ? G.maxA : MAXA; }
    function alen(k, v){ return v * scale[k]; }

    /* ---------------------------------------------------- the scenes */
    var SCN = {};
    SCN.ladder = {
      back: function(W, H){
        var Y0 = H - 50, X0 = Math.max(70, W * 0.16), s = Math.min((W - X0 - 70) / 13, (Y0 - 34) / 13);
        G.Y0 = Y0; G.X0 = X0; G.s = s;
        var o = '<rect x="0" y="0" width="' + W + '" height="' + Y0 + '" fill="url(#' + nid + '-sky)"/><rect class="rr2-floor" x="0" y="' + Y0 + '" width="' + W + '" height="' + (H - Y0) + '"/>';
        o += '<rect class="rr2-wall" x="' + (X0 - 40) + '" y="12" width="40" height="' + (Y0 - 12) + '"/>';
        for(var row = 0, yy = Y0 - 15; yy > 12; yy -= 15, row++){ o += '<line class="rr2-brick" x1="' + (X0 - 40) + '" x2="' + X0 + '" y1="' + yy + '" y2="' + yy + '"/>'; for(var bx = X0 - 40 + (row % 2 ? 0 : 10); bx < X0; bx += 20) o += '<line class="rr2-brick" x1="' + bx + '" x2="' + bx + '" y1="' + yy + '" y2="' + (yy + 15) + '"/>'; }
        for(var gx = 6; gx < W; gx += 26) o += '<line class="rr2-board" x1="' + gx + '" x2="' + gx + '" y1="' + Y0 + '" y2="' + H + '"/>';
        return o;
      },
      draw: function(q){
        var X0 = G.X0, Y0 = G.Y0, s = G.s, bx = X0 + q.x * s, ty = Y0 - q.y * s, ux = X0 - bx, uy = ty - Y0, L = Math.hypot(ux, uy), nx = -uy / L * 6, ny = ux / L * 6, rungs = '';
        at(part('rail1', 'path', 'rr2-rail'), { d: arrowD(bx + nx, Y0 + ny, X0 + nx, ty + ny) }); at(part('rail2', 'path', 'rr2-rail'), { d: arrowD(bx - nx, Y0 - ny, X0 - nx, ty - ny) });
        for(var k = 1; k <= 11; k++){ var f = k / 12, cx = bx + ux * f, cy = Y0 + uy * f; rungs += arrowD(cx + nx, cy + ny, cx - nx, cy - ny); }
        at(part('rungs', 'path', 'rr2-rung'), { d: rungs });
        var th = Math.atan2(q.y, q.x), ar = 30;
        at(part('arc', 'path', 'rr2-arc'), { d: 'M' + (bx - ar).toFixed(1) + ' ' + Y0 + 'A' + ar + ' ' + ar + ' 0 0 1 ' + (bx - ar * Math.cos(th)).toFixed(1) + ' ' + (Y0 - ar * Math.sin(th)).toFixed(1) });
        G.knob = [bx, Y0];
        return {
          x: { a: [bx, Y0 + 24], dir: [1, 0], lab: [Math.max(56, (X0 + bx) / 2), Y0 + 28], name: 'x = ' + nv(q.x) + ' ft' },
          y: { a: [X0 + 18, ty], dir: [0, -1], lab: [X0 + 26, Math.min(Y0 - 30, Math.max(30, ty + 34)), 'start'], name: 'y = ' + nv(q.y, PREC.ladder.y) + ' ft' },
          t: { arc: [bx, Y0, ar + 12, Math.PI - th], lab: [bx - ar - 16, Y0 - 12, 'end'], name: 'θ = ' + nv(q.t, 2) + ' rad' }
        };
      },
      pick: function(px){ return (px - G.X0) / G.s; }
    };
    SCN.cone = {
      back: function(W, H){
        var s0 = sc(), s = Math.min((H - 90 - G.maxA * 0.35) / s0.H, (W * 0.62) / (2 * s0.R)), cx = W * 0.5, tipY = H - 30, topY = tipY - s0.H * s;
        G.s = s; G.cx = cx; G.tipY = tipY; G.topY = topY; G.R = s0.R * s;
        var o = '<rect x="0" y="0" width="' + W + '" height="' + H + '" class="rr2-room"/><rect class="rr2-floor" x="0" y="' + (tipY + 8) + '" width="' + W + '" height="' + (H - tipY) + '"/>';
        o += '<path class="rr2-stand" d="M' + (cx - G.R * 0.6) + ' ' + (tipY + 8) + 'L' + (cx - 6) + ' ' + (tipY - 30) + 'M' + (cx + G.R * 0.6) + ' ' + (tipY + 8) + 'L' + (cx + 6) + ' ' + (tipY - 30) + '"/>';
        o += '<path class="rr2-tank" fill="url(#' + nid + '-tank)" d="M' + (cx - G.R) + ' ' + topY + 'L' + cx + ' ' + tipY + 'L' + (cx + G.R) + ' ' + topY + 'Z"/>';
        o += '<path class="rr2-pipe" d="M' + (W - 10) + ' 24H' + (cx + 14) + 'V' + (topY - 18) + '"/>';
        return o;
      },
      over: function(){ return '<path class="rr2-tankrim" d="M' + (G.cx - G.R) + ' ' + G.topY + 'L' + G.cx + ' ' + G.tipY + 'L' + (G.cx + G.R) + ' ' + G.topY + '"/><ellipse class="rr2-tanklip" cx="' + G.cx + '" cy="' + G.topY + '" rx="' + G.R + '" ry="' + (G.R * 0.12).toFixed(1) + '"/>'; },
      draw: function(q, d){
        var y = G.tipY - q.h * G.s, w = q.r * G.s;
        at(part('water', 'path', 'rr2-water'), { d: 'M' + (G.cx - w).toFixed(1) + ' ' + y.toFixed(1) + 'L' + G.cx + ' ' + G.tipY + 'L' + (G.cx + w).toFixed(1) + ' ' + y.toFixed(1) + 'Z', fill: 'url(#' + nid + '-wat)' });
        at(part('surf', 'ellipse', 'rr2-surf'), { cx: G.cx, cy: y, rx: Math.max(0.5, w), ry: Math.max(0.5, w * 0.12) });
        var on = Math.abs(d.V) > 1e-9;
        at(part('stream', 'path', 'rr2-stream' + (on && d.V > 0 ? ' is-on' : '')), { d: arrowD(G.cx + 14, G.topY - 18, G.cx + 14, y) });
        G.knob = [G.cx + w, y];
        // the depth h drawn on the tank (review 2026-12-18): a bracket from the tip's level up to the surface
        var bx = G.cx - G.R - 10;
        at(part('hdim', 'path', 'rr2-hdim'), { d: arrowD(bx, y, bx, G.tipY) + arrowD(bx - 5, y, bx + 5, y) + arrowD(bx - 5, G.tipY, bx + 5, G.tipY) });
        at(part('hlead', 'path', 'rr2-hlead'), { d: arrowD(bx + 5, y, G.cx - w, y) + arrowD(bx + 5, G.tipY, G.cx, G.tipY) });
        return {
          V: { a: [G.cx + 34, G.topY + G.maxA * 0.55], dir: [0, 1], lab: [G.cx + 44, G.topY - 40, 'start'], name: 'V = ' + nv(q.V, PREC.cone.V) + ' ft³' },
          h: { a: [G.cx - G.R - 22, y], dir: [0, -1], lab: [G.cx - G.R - 30, Math.min(G.tipY - 10, Math.max(y + 30, (y + G.tipY) / 2 + 4)), 'end'], name: 'h = ' + nv(q.h) + ' ft' },
          r: { a: [G.cx + w + 22, y - 18], dir: [1, 0], lab: [G.cx + Math.max(w, 30) + 26, y + 24, 'start'], name: 'r = ' + nv(q.r, PREC.cone.r) + ' ft' }
        };
      },
      pick: function(px, py){ return (G.tipY - py) / G.s; }
    };
    SCN.shadow = {
      back: function(W, H){
        // a deeper pavement: the knob sits on it under the walker's feet, so it never hides the walker (review 2026-12-18)
        var s0 = sc(), Y0 = H - 74, X0 = 46, s = Math.min((W - X0 - 30) / (DOMS.shadow[1] * (1 + s0.k())), (Y0 - 40) / s0.Hl);
        G.Y0 = Y0; G.X0 = X0; G.s = s; G.lampY = Y0 - s0.Hl * s;
        var o = '<rect x="0" y="0" width="' + W + '" height="' + Y0 + '" class="rr2-night"/>';
        for(var i = 0; i < 18; i++) o += '<circle class="rr2-star" cx="' + ((i * 97) % W) + '" cy="' + (10 + (i * 53) % Math.max(20, G.lampY - 20)) + '" r="1.2"/>';
        o += '<rect class="rr2-pave" x="0" y="' + Y0 + '" width="' + W + '" height="' + (H - Y0) + '"/>';
        o += '<path class="rr2-post" d="M' + X0 + ' ' + Y0 + 'V' + (G.lampY + 4) + 'h10"/><path class="rr2-lamp" d="M' + (X0 - 4) + ' ' + G.lampY + 'h22l-4 9h-14Z"/><circle class="rr2-glow" cx="' + (X0 + 7) + '" cy="' + (G.lampY + 7) + '" r="22"/>';
        return o;
      },
      draw: function(q){
        var s0 = sc(), px = G.X0 + q.x * G.s, tip = G.X0 + q.z * G.s, hp = s0.hp * G.s, Y0 = G.Y0;
        at(part('ray', 'path', 'rr2-ray'), { d: arrowD(G.X0 + 7, G.lampY + 7, tip, Y0) });
        at(part('shade', 'path', 'rr2-shade'), { d: 'M' + px.toFixed(1) + ' ' + (Y0 - 2) + 'H' + tip.toFixed(1) + 'V' + (Y0 + 3) + 'H' + px.toFixed(1) + 'Z' });
        // the walker, drawn to scale (6 ft tall on the same scale as the 15 ft post)
        var leg = hp * 0.45, bt = hp * 0.82, hr = hp * 0.09, bw = Math.max(3, hp * 0.12);
        at(part('wleg', 'path', 'rr2-w-leg'), { d: 'M' + (px - bw * 0.7).toFixed(1) + ' ' + Y0 + 'L' + px.toFixed(1) + ' ' + (Y0 - leg).toFixed(1) + 'L' + (px + bw * 0.7).toFixed(1) + ' ' + Y0 });
        at(part('wbody', 'path', 'rr2-w-body'), { d: 'M' + (px - bw).toFixed(1) + ' ' + (Y0 - leg).toFixed(1) + 'H' + (px + bw).toFixed(1) + 'L' + (px + bw * 0.8).toFixed(1) + ' ' + (Y0 - bt).toFixed(1) + 'H' + (px - bw * 0.8).toFixed(1) + 'Z' });
        at(part('whead', 'circle', 'rr2-w-head'), { cx: px, cy: Y0 - hp + hr, r: hr });
        G.knob = [px, Y0 + 19];
        return {
          x: { a: [px, Y0 - hp - 14], dir: [1, 0], lab: [Math.max(60, (G.X0 + px) / 2), Y0 + 24], name: 'x = ' + nv(q.x) + ' ft' },
          s: { a: [px, Y0 + 46], dir: [1, 0], lab: [(px + tip) / 2, Y0 + 66], name: 's = ' + nv(q.s, PREC.shadow.s) + ' ft' },
          z: { a: [tip, Y0 - 12], dir: [1, 0], lab: [tip + 8, Y0 - 26, 'start'], name: 'tip = ' + nv(q.z, PREC.shadow.z) + ' ft' }
        };
      },
      pick: function(px){ return (px - G.X0) / G.s; }
    };
    SCN.ripple = {
      back: function(W, H){
        var R = Math.min(W - 40, H - 40) / 2, s = (R - 22) / DOMS.ripple[1];
        G.cx = W / 2; G.cy = H / 2; G.s = s; G.R = R;
        var o = '<rect x="0" y="0" width="' + W + '" height="' + H + '" class="rr2-bank"/><ellipse cx="' + G.cx + '" cy="' + G.cy + '" rx="' + (W / 2 - 8) + '" ry="' + (H / 2 - 8) + '" fill="url(#' + nid + '-pond)" class="rr2-pond"/>';
        for(var i = 0; i < 6; i++){ var a = i * 1.07, rx = W / 2 - 4, ry = H / 2 - 4; o += '<ellipse class="rr2-reed" cx="' + (G.cx + Math.cos(a) * rx).toFixed(1) + '" cy="' + (G.cy + Math.sin(a) * ry).toFixed(1) + '" rx="10" ry="5"/>'; }
        o += '<circle class="rr2-stone" cx="' + G.cx + '" cy="' + G.cy + '" r="3"/>';
        return o;
      },
      draw: function(q){
        var r = q.r * G.s;
        at(part('ring2', 'circle', 'rr2-ring2'), { cx: G.cx, cy: G.cy, r: Math.max(0.5, r * 0.6) });
        at(part('area', 'circle', 'rr2-area'), { cx: G.cx, cy: G.cy, r: Math.max(0.5, r) });
        at(part('ring', 'circle', 'rr2-ring'), { cx: G.cx, cy: G.cy, r: Math.max(0.5, r) });
        G.knob = [G.cx + r, G.cy];
        return {
          r: { a: [G.cx + r + 18, G.cy + 22], dir: [1, 0], lab: [G.cx + r / 2, G.cy + 20], name: 'r = ' + nv(q.r) + ' ft' },
          A: { a: [G.cx, G.cy - r - 10], dir: [0, -1], lab: [G.cx - 14, G.cy - Math.max(r * 0.45, 22), 'end'], name: 'A = ' + nv(q.A, PREC.ripple.A) + ' ft²' },
          C: { a: [G.cx, G.cy + r + 12], dir: [-1, 0], lab: [G.cx + 12, G.cy + r + 34, 'start'], name: 'C = ' + nv(q.C, PREC.ripple.C) + ' ft' }
        };
      },
      pick: function(px){ return (px - G.cx) / G.s; }
    };
    SCN.balloon = {
      back: function(W, H){
        var s0 = sc(), Y0 = H - 40, X0 = Math.max(40, W * 0.12), s = Math.min((W - X0 - 90) / s0.d, (Y0 - 40 - G.maxA) / DOMS.balloon[1]);
        // review 2026-12-18: a wide scene kept the balloon small in a big empty sky. The balloon is drawn larger on a big
        // scene (G.bs) and the observer and the balloon sit centred, not at the left edge.
        X0 = Math.max(X0, Math.round((W - s0.d * s) / 2 - 40));
        G.bs = Math.max(1, Math.min(1.7, Math.min(W, H) / 430));
        G.Y0 = Y0; G.X0 = X0; G.s = s; G.bx = X0 + s0.d * s;
        var o = '<rect x="0" y="0" width="' + W + '" height="' + Y0 + '" fill="url(#' + nid + '-sky)"/><rect class="rr2-field" x="0" y="' + Y0 + '" width="' + W + '" height="' + (H - Y0) + '"/>';
        for(var i = 0; i < 4; i++) o += '<ellipse class="rr2-cloud" cx="' + (W * (0.2 + i * 0.22)).toFixed(1) + '" cy="' + (30 + (i % 2) * 40) + '" rx="34" ry="10"/>';
        o += '<g class="rr2-obs" transform="translate(' + X0 + ' ' + Y0 + ')"><path class="rr2-w-leg" d="M-4 0L0 -14M4 0L0 -14"/><path class="rr2-w-body" d="M-4 -14L4 -14L3 -27L-3 -27Z"/><circle class="rr2-w-head" cx="0" cy="-31" r="4"/></g>';
        o += '<line class="rr2-dline" x1="' + X0 + '" x2="' + G.bx + '" y1="' + (Y0 + 18) + '" y2="' + (Y0 + 18) + '"/><text class="rr2-lab rr2-dl" x="' + ((X0 + G.bx) / 2) + '" y="' + (Y0 + 32) + '" text-anchor="middle">500 ft</text>';
        return o;
      },
      draw: function(q){
        var by = G.Y0 - q.h * G.s, ex = G.X0, ey = G.Y0 - 30;
        at(part('sight', 'path', 'rr2-sight'), { d: arrowD(ex, ey, G.bx, by) });
        at(part('rope', 'path', 'rr2-rope'), { d: arrowD(G.bx, by, G.bx, G.Y0) });
        var b = part('balloon', 'g', 'rr2-balloon');
        if(!b.firstChild) b.innerHTML = '<path class="rr2-b-env" d="M0 -40C-22 -40 -22 -10 -4 -6L-3 0H3L4 -6C22 -10 22 -40 0 -40Z"/><path class="rr2-b-str" d="M-14 -24C-8 -36 8 -36 14 -24M-2 -40V-6M2 -40V-6"/><rect class="rr2-b-bas" x="-5" y="2" width="10" height="7" rx="1.5"/>';
        var bs = G.bs || 1;
        b.setAttribute('transform', 'translate(' + G.bx.toFixed(1) + ' ' + (by - 9 * bs).toFixed(1) + ') scale(' + bs.toFixed(3) + ')');
        var th = Math.atan2(ey - by, G.bx - ex), ar = 38;
        at(part('arcb', 'path', 'rr2-arc'), { d: 'M' + (ex + ar) + ' ' + ey + 'A' + ar + ' ' + ar + ' 0 0 0 ' + (ex + ar * Math.cos(th)).toFixed(1) + ' ' + (ey - ar * Math.sin(th)).toFixed(1) });
        // the knob holds the rope under the basket, so the balloon itself stays in view
        G.knob = [G.bx, Math.min(G.Y0 - 4, by + 30)];
        var bw2 = 22 * bs + 8;
        var mx = (ex + G.bx) / 2, my = (ey + by) / 2;
        return {
          h: { a: [G.bx + bw2, Math.max(60, by - 10)], dir: [0, -1], lab: [G.bx + bw2 + 6, Math.min(G.Y0 - 10, by + 36), 'start'], name: 'h = ' + nv(q.h, 0) + ' ft' },
          t: { arc: [ex, ey, ar + 12, -th], lab: [ex + ar + 16, ey - 6, 'start'], name: 'θ = ' + nv(q.t, 2) + ' rad' },
          s: { a: [G.bx - 18 * Math.cos(th), by + 18 * Math.sin(th) - 14], dir: [Math.cos(th), -Math.sin(th)], lab: [mx - 16, my - 14, 'end'], name: 's = ' + nv(q.s, PREC.balloon.s) + ' ft' }
        };
      },
      pick: function(px, py){ return (G.Y0 - (py - 30)) / G.s; }
    };

    /* ---------------------------------------------------- layout and one frame */
    function geo(W, H){ G = { W: W, H: H, phone: W <= 640, maxA: Math.max(70, Math.min(130, Math.min(W, H) * 0.24)) }; }
    function drawBack(){
      var id = ids[st.si];
      E = {}; gD.innerHTML = ''; gA.innerHTML = ''; gT.innerHTML = '';
      gBack.innerHTML = SCN[id].back(G.W, G.H);
      scales();
      if(SCN[id].over) E.over = sv('g', { 'class': 'rr2-over' }, gD);
      // arrows: given (blue) and watched (crimson), with their numbers
      E.ag = sv('path', { 'class': 'rr2-arrow is-given', 'marker-end': 'url(#' + nid + '-ag)' }, gA);
      E.aw = sv('path', { 'class': 'rr2-arrow is-watch', 'marker-end': 'url(#' + nid + '-aw)' }, gA);
    }
    var taps = [];
    function draw(){
      if(!G) return;
      var s = sc(), id = ids[st.si], un = snapU(id, st.ud), A = s.at(st.ud, st.rate), An = un === st.ud ? A : s.at(un, st.rate);
      // the words in the picture come from the moment as shown; the picture itself moves smoothly (Run, a glide)
      var pn = An === A ? null : SCN[id].draw(An.q, An.d), parts = SCN[id].draw(A.q, A.d);
      if(pn) for(var pk in parts) if(pn[pk] && parts[pk]) parts[pk].name = pn[pk].name;
      if(E.over && !E.over.firstChild) E.over.innerHTML = SCN[id].over();
      if(E.over) gD.appendChild(E.over);
      // the given rate's arrow sits on the driver's own quantity (for the cone, the inflow on the pipe)
      var gk = s.rate.key, wk = st.watch;
      arrow(E.ag, parts[gk], alen(gk, A.d[gk]), gk);
      arrow(E.aw, parts[wk], alen(wk, A.d[wk]), wk);
      labels(parts, An);
      Hd.place(); Hr.place();
      placeTaps(parts);
      words(An, un);
    }
    // an arrow of signed length len along a part's direction (an angle's rate: along its arc)
    function arrow(e, p, len, key){
      var brk = e._brk || (e._brk = sv('path', { 'class': 'rr2-brk ' + (e.classList.contains('is-given') ? 'is-given' : 'is-watch') }, gA));
      brk.setAttribute('d', ''); delete e.dataset.capped;
      // an angle's arc stays under half a turn (an arc near 180° is ambiguous to draw)
      var capL = p && p.arc ? Math.min(cap(), 0.9 * Math.PI * p.arc[2]) : cap(); e.dataset.cap = capL.toFixed(2);
      if(p && Math.abs(len) > capL){ len = Math.sign(len) * capL; e.dataset.capped = '1'; }
      if(!p){ e.setAttribute('d', ''); return; }
      if(Math.abs(len) < 1.5){ e.setAttribute('d', ''); e.dataset.len = '0'; G['tip_' + key] = p.a || [p.arc[0] + p.arc[2], p.arc[1]]; return; }
      if(p.arc){
        var c = p.arc, a0 = c[3], a1 = a0 + len / c[2] * (c[3] > 0 ? -1 : 1) * (key === 't' && ids[st.si] === 'ladder' ? 1 : 1), x0 = c[0] + c[2] * Math.cos(a0), y0 = c[1] - c[2] * Math.sin(a0), x1 = c[0] + c[2] * Math.cos(a0 + len / c[2]), y1 = c[1] - c[2] * Math.sin(a0 + len / c[2]);
        e.setAttribute('d', 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + c[2] + ' ' + c[2] + ' 0 ' + (Math.abs(len) / c[2] > Math.PI ? 1 : 0) + ' ' + (len > 0 ? 0 : 1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1));
        e.dataset.len = Math.abs(len).toFixed(2); G['tip_' + key] = [x1, y1];
        if(e.dataset.capped){ var am = a0 + len / c[2] / 2, mx0 = c[0] + c[2] * Math.cos(am), my0 = c[1] - c[2] * Math.sin(am); brkAt(brk, mx0, my0, -Math.sin(am), -Math.cos(am)); }
        return;
      }
      var x1 = p.a[0] + p.dir[0] * len, y1 = p.a[1] + p.dir[1] * len;
      e.setAttribute('d', arrowD(p.a[0], p.a[1], x1, y1)); e.dataset.base = p.a[0].toFixed(1) + ',' + p.a[1].toFixed(1); e.dataset.len = Math.abs(len).toFixed(2); G['tip_' + key] = [x1, y1];
      if(e.dataset.capped) brkAt(brk, p.a[0] + p.dir[0] * len * 0.5, p.a[1] + p.dir[1] * len * 0.5, p.dir[0] * Math.sign(len), p.dir[1] * Math.sign(len));
    }
    // two slashes across a shaft at (x, y) going along (ux, uy): the arrow is longer than drawn
    function brkAt(e, x, y, ux, uy){
      var nx = -uy, ny = ux, o = '';
      [-3.5, 3.5].forEach(function(t){ var cx = x + ux * t, cy = y + uy * t; o += arrowD(cx - nx * 8 - ux * 3, cy - ny * 8 - uy * 3, cx + nx * 8 + ux * 3, cy + ny * 8 + uy * 3); });
      e.setAttribute('d', o);
    }
    var LB = {}, boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 5 && o[0] < b[2] + 5 && b[1] < o[3] + 5 && o[1] < b[3] + 5) return false; } return b[0] >= 4 && b[2] <= G.W - 4 && b[1] >= 4 && b[3] <= G.H - 4; }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'rr2-lab ' + cls }, gT)), w = textW(text, px) + 6, h = px + 1;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0 - 1, c[1] - h - 1, x0 + w - 1, c[1] + 5];
        if(!free(b)) continue;
        boxes.push(b); t.textContent = text; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    function tagBoxOf(H, p){ var t = H.el.querySelector('.tk2-tag'); if(!t || t.hidden || !t.offsetWidth || !p) return; var tw = t.offsetWidth, ml = parseFloat(t.style.marginLeft) || 0; boxes.push([p[0] - tw / 2 + ml, p[1] + 26, p[0] + tw / 2 + ml, p[1] + 26 + t.offsetHeight]); }
    function labels(parts, A){
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      var fs = G.phone ? 12 : 13, s = sc(), gk = s.rate.key, wk = st.watch;
      if(G.knob) boxes.push([G.knob[0] - 20, G.knob[1] - 20, G.knob[0] + 20, G.knob[1] + 20]);
      var rt = G['tip_' + gk]; if(rt) boxes.push([rt[0] - 12, rt[1] - 12, rt[0] + 12, rt[1] + 12]);
      // the two arrows' paths are kept clear of words (sampled boxes)
      [E.ag, E.aw].forEach(function(e){ var d = e.getAttribute('d'); if(!d) return; try{ var L = e.getTotalLength(); for(var i = 0; i <= 6; i++){ var p = e.getPointAtLength(L * i / 6); boxes.push([p.x - 5, p.y - 5, p.x + 5, p.y + 5]); } }catch(err){} });
      rlab(gk, 'is-given'); rlab(wk, 'is-watch');
      var dk = s.driver.key;
      // the names: the driver and the watched quantity with their values, the others as a tappable name
      s.qs.forEach(function(q){
        var p = parts[q.key]; if(!p) return;
        var on = q.key === dk || q.key === wk || q.key === gk;
        var text = on ? p.name : QNAME[ids[st.si]][q.key], l = p.lab;
        G['lab_' + q.key] = put('n' + q.key, q.key === wk ? 'is-watch' : q.key === gk ? 'is-given' : on ? 'is-ink' : 'is-tap', text, [[l[0], l[1], l[2]], [l[0], l[1] + 22, l[2]], [l[0], l[1] - 22, l[2]], [l[0] + 30, l[1], l[2]], [l[0] - 30, l[1], l[2]]], fs);
      });
      // the rates beside their arrows' tips
      function rlab(key, cls){ var tip = G['tip_' + key]; if(!tip) return; var u = s.qs.filter(function(q){ return q.key === key; })[0].rate, txt = RSYM[key] + ' = ' + sig3(A.d[key]) + ' ' + u;
        var o2 = key === gk ? 22 : 12;
        put('r' + key, cls, txt, [[tip[0] + o2, tip[1] + 5, 'start'], [tip[0] - o2, tip[1] + 5, 'end'], [tip[0], tip[1] - o2 - 4], [tip[0], tip[1] + o2 + 14], [tip[0] + o2, tip[1] - o2, 'start'], [tip[0] - o2, tip[1] + o2 + 12, 'end'], [tip[0] + o2, tip[1] + o2 + 12, 'start'], [tip[0] - o2, tip[1] - o2, 'end'],
          // no room by the tip: the scene's top corners, in the arrow's colour
          [12, 24, 'start'], [G.W - 12, 24, 'end'], [12, 46, 'start'], [G.W - 12, 46, 'end']], fs); }
    }
    function placeTaps(parts){
      taps.forEach(function(t){ t.el.remove(); }); taps = [];
      var s = sc();
      s.qs.forEach(function(q){
        if(q.key === s.rate.key || q.key === st.watch || q.key === s.driver.key) return;
        var b = G['lab_' + q.key]; if(!b) return;
        var t = K.tap(layer, { key: null, chip: false, label: 'Watch ' + q.name.toLowerCase(), box: [b[0] - 6, b[1] - 6, b[2] - b[0] + 12, b[3] - b[1] + 12], onClick: function(){ userActs(); setWatch(q.key); tourDid('tap'); } });
        t.el.classList.add('rr2-tap'); taps.push(t);
      });
    }
    function setWatch(k){ st.watch = k; draw(); say('Watching ' + qOf(k).name.toLowerCase() + '. ' + cause.text()); }
    function qOf(k){ return sc().qs.filter(function(q){ return q.key === k; })[0]; }
    /* the cause line: this moment → the watched value → its rate from the equation */
    var FORM = {
      ladder: { y: function(q, d, r){ return 'dy/dt = −(x/y)·dx/dt'; }, t: function(){ return 'dθ/dt = −(dx/dt)/y'; } },
      cone: { h: function(){ return 'dh/dt = (dV/dt)/(πr²)'; }, r: function(){ return 'dr/dt = 0.4·dh/dt'; } },
      shadow: { s: function(){ return 'ds/dt = (2/3)·dx/dt'; }, z: function(){ return 'tip speed = (5/3)·dx/dt'; } },
      ripple: { A: function(){ return 'dA/dt = 2πr·dr/dt'; }, C: function(){ return 'dC/dt = 2π·dr/dt'; } },
      balloon: { t: function(){ return 'dθ/dt = 500·(dh/dt)/(500² + h²)'; }, s: function(){ return 'ds/dt = (h/s)·dh/dt'; } }
    };
    function words(A, un){
      var s = sc(), id = ids[st.si], dk = s.driver.key, wk = st.watch, dq = qOf(dk), wq = qOf(wk);
      var parts = [{ t: dq.sym.replace('\\theta', 'θ') + ' = ' + nv(A.q[dk], PREC[id][dk]) + ' ' + dq.unit, role: 'given' }];
      if(wk !== dk) parts.push({ t: (QNAME[id][wk] === 'tip' ? 'tip' : wq.sym.replace('\\theta', 'θ')) + ' = ' + nv(A.q[wk], PREC[id][wk]) + ' ' + wq.unit, role: 'ink' });
      parts.push({ t: FORM[id][wk]() + ' = ' + sig3(A.d[wk]) + ' ' + wq.rate, role: 'watch' });
      cause.set(parts);
      svg.setAttribute('aria-label', s.name + '. ' + s.meaning(un, st.rate) + ' ' + cause.text());
      refLater(); // the "Numbers & setup" sheet follows the moment (it settles 300 ms after the last change)
    }

    /* ---------------------------------------------------- the knobs */
    var hdO = { key: KEY, label: 'The moving part: drag to pick the moment', value: 0, min: 0, max: 1, step: 0.01, hint: 'Drag',
      at: function(){ return G && G.knob ? G.knob : null; },
      pick: function(px, py){ if(!G) return null; var d = dom(), v = SCN[ids[st.si]].pick(px, py); return Math.max(d[0], Math.min(d[1], snapU(ids[st.si], v))); },
      keys: function(v, k, big){ var d = dom(), id = ids[st.si], stp = (d[1] - d[0]) / (big ? 10 : 100), to = /Right|Up/.test(k) ? v + stp : /Left|Down/.test(k) ? v - stp : k === 'Home' ? d[0] : k === 'End' ? d[1] : null;
        if(to == null) return null; var t2 = snapU(id, to); if(t2 === snapU(id, v) && k !== 'Home' && k !== 'End') t2 = snapU(id, v + Math.sign(to - v) * Math.pow(10, -PREC[id][RR.SCENES[id].driver.key])); return Math.max(d[0], Math.min(d[1], t2)); },
      valuetext: function(){ return cause.text(); }, tag: function(){ return ''; }, chipSide: function(){ return 'up'; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.u = v; glide(v); tourDid('drag'); } };
    var Hd = K.handle(layer, hdO);
    var hrO = { key: KEY + '-rate', quiet: true, label: 'The given rate: drag the blue arrow longer or shorter', value: 0, min: -1, max: 1, step: 0.01,
      at: function(){ var t = G && G['tip_' + sc().rate.key]; return t || null; },
      pick: function(px, py){ var s = sc(), p = lastParts()[s.rate.key]; if(!p) return null; var len = (px - p.a[0]) * p.dir[0] + (py - p.a[1]) * p.dir[1], v = len / scale[s.rate.key]; v = Math.round(v / s.rate.step) * s.rate.step; return Math.max(s.rate.min, Math.min(s.rate.max, v)); },
      keys: function(v, k){ var s = sc(), to = /Right|Up/.test(k) ? v + s.rate.step : /Left|Down/.test(k) ? v - s.rate.step : null; return to == null ? null : Math.max(s.rate.min, Math.min(s.rate.max, +to.toFixed(4))); },
      // a negative rate: the verb turns and the sign stays in the symbol ("Bottom moves in at 3 ft/s (dx/dt = −3)")
      valuetext: function(v){ var r = sc().rate; return v < 0 && r.neg ? r.neg + ' ' + sig3(-v) + ' ' + r.unit + ' (' + RSYM[r.key] + ' = ' + sig3(v) + ')' : r.label + ' ' + sig3(v) + ' ' + r.unit; },
      onStart: function(){ userActs(); }, onInput: function(v){ st.rate = v; draw(); tourDid('rate'); } };
    var Hr = K.handle(layer, hrO);
    function lastParts(){ var s = sc(), A = s.at(st.ud, st.rate); return SCN[ids[st.si]].draw(A.q, A.d); }
    function glide(v){
      if(Hd.dragging() || K.reduced()){ tw = null; st.ud = v; draw(); return; }
      tw = { from: st.ud, to: v, t0: performance.now(), dur: 260 }; if(!raf) raf = requestAnimationFrame(step);
    }
    function step(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur); st.ud = tw.from + (tw.to - tw.from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if(u >= 1){ st.ud = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(step); }
    scene.addEventListener('pointerdown', function(e){ if(e.target.closest('.tk2-handle, .tk2-knob, .tk2-in, button, .tk2-tap')) return; hideCue(true); Hd.grab(e); });

    /* ---------------------------------------------------- Run */
    function dir(){ var s = sc(), A = s.at(st.ud, st.rate); return Math.sign(A.d[s.driver.key]); }
    function runGet(){ var d = dom(), f = (st.ud - d[0]) / (d[1] - d[0]); return dir() < 0 ? 1 - f : f; }
    function runSet(v){ var d = dom(), f = dir() < 0 ? 1 - v : v; st.u = st.ud = d[0] + f * (d[1] - d[0]); Hd.value(st.u); draw(); }
    function runSpeed(){ var s = sc(), d = dom(), A = s.at(st.ud, st.rate); return Math.abs(A.d[s.driver.key]) * (s.speed || 1) / (d[1] - d[0]); }
    function runStart(){ userActs(); tourDid('run'); tw = null; if(Math.abs(st.rate) < 1e-9){ cause.take('The given rate is 0: nothing moves, so every rate is 0. Drag the blue arrow first.'); return false; } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function runEnd(){
      var s = sc(), d = dom(), hi = st.ud >= d[1] - 1e-9, lo = st.ud <= d[0] + 1e-9;
      // this picture's own ends (the model's scene runs a little further): the ladder stops before the top's speed blows up
      var m = ids[st.si] === 'ladder' && hi && st.rate > 0 ? 'The foot stops at 12 ft: nearer the floor the top would fall faster and faster, without bound.' : s.ends(hi ? s.driver.max : lo ? s.driver.min : st.ud, st.rate);
      if(ids[st.si] === 'balloon' && hi && st.rate > 0) m = 'The balloon has risen to the top of the picture.';
      if(ids[st.si] === 'shadow' && hi && st.rate > 0) m = 'The walker has reached the end of the pavement.'; cause.take((m ? m + ' ' : '') + 'The rates are linked by the equation, not by a fixed ratio.'); say(cause.text()); }

    /* ---------------------------------------------------- scene changes, layout */
    function load(i){
      st.si = i; var s = sc(), d = dom(); stage.setAttribute('data-scene', ids[i]);
      st.u = st.ud = Math.max(d[0], Math.min(d[1], s.driver.start)); st.rate = s.rate.value;
      st.watch = s.watch === s.rate.key ? s.qs.filter(function(q){ return q.key !== s.rate.key; })[0].key : s.watch;
      hdO.min = d[0]; hdO.max = d[1]; hrO.min = s.rate.min; hrO.max = s.rate.max; hrO.step = s.rate.step;
      Hd.value(st.u); Hr.value(st.rate);
    }
    pick.addEventListener('change', function(){ userActs(); tourDid('pick'); player.stop(); tw = null; load(+pick.value); for(var k in LB) LB[k].remove(); LB = {}; layout(true); if(!K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); say(sc().name + '. ' + cause.text()); });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack(); draw(); draw();
      refLater();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cueO = { key: KEY, text: 'Drag the moving part', side: 'above', at: function(){ return G && G.knob ? [G.knob[0], G.knob[1] - 30] : [0, 0]; } };
    var cue = K.cue(layer, cueO);
    function cueShow(){ if(!G || touched) return; cue.show(); }
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    var tour = K.tour({ key: KEY, label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the moving part to pick a moment. The crimson arrow is the rate the equation gives at that moment.', target: function(){ return Hd.knob; } },
      { id: 'rate', text: 'Drag the tip of the blue arrow to change the given rate; tap a gray name to watch that quantity instead.', target: function(){ return Hr.knob; } },
      { id: 'run', text: 'Run lets time pass at the given rate.', target: function(){ return player.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el2('div', 'ls-sec rr2-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var s = sc(), un = snapU(ids[st.si], st.ud), ch = s.chain(un, st.rate), A = s.at(un, st.rate);
      ref.innerHTML = '<p class="rr2-howref"><button type="button" class="tk2-how">Show me how</button></p><h3 class="ls-title-l">' + esc(s.name) + ': why, at this moment</h3><ol class="rr2-chain">' + ch.map(function(c){ return '<li>' + html(c.say) + ' ' + tex(c.tex) + '</li>'; }).join('') + '</ol><p>' + html(s.meaning(un, st.rate)) + '</p>' +
        '<h3 class="ls-h">Every quantity now</h3><table class="rr2-nums"><thead><tr><th>Quantity</th><th>Value</th><th>Rate</th></tr></thead><tbody>' + s.qs.map(function(q){ return '<tr><td>' + esc(q.name) + '</td><td class="r">' + esc(nv(A.q[q.key], PREC[ids[st.si]][q.key]) + ' ' + q.unit) + '</td><td class="r">' + esc(sig3(A.d[q.key]) + ' ' + q.rate) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h3 class="ls-h">How to read the picture</h3><p>The blue arrow is the rate you set; the crimson arrow is the rate of the quantity you watch. An arrow\'s length is its rate\'s size: the same scale for every rate with the same unit in a scene, so two blue and crimson arrows in feet per second compare directly. A negative rate points the other way: that quantity is decreasing at that moment. Differentiate the equation first, then put in this moment\'s numbers; putting them in first makes every rate 0.</p>' +
        (ids[st.si] === 'ladder' ? '<p>The foot stops at x = 12 ft (the top at y = 5 ft): as the top nears the floor, dy/dt = −(x/y)·dx/dt grows without bound, so no picture can show the very end.</p>' : '') +
        '<h3 class="ls-h">Keys</h3><p class="bt-small">On the moving part: arrows step, Shift or Page Up and Down take bigger steps, Home and End go to the ends. On the blue arrow: arrows change the given rate.</p>';
      var b = ref.querySelector('.tk2-how'); if(b) b.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }

    function boot(){ load(0); layout(true); setTimeout(function(){ layout(true); if(!tour.active()) cueShow(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); pick.value = '0'; load(0); layout(true); }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } st.ud = st.u; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll, redraw: function(){ layout(true); },
      _t: { st: st, G: function(){ return G; }, scene: sc, ids: ids, dom: dom, scale: function(){ return scale; }, cap: cap, cause: cause, Hd: Hd, Hr: Hr, player: player,
        setScene: function(i){ pick.value = String(i); pick.dispatchEvent(new Event('change')); }, at: function(u){ tw = null; st.u = st.ud = u; Hd.value(u); draw(); },
        rate: function(v){ st.rate = v; Hr.value(v); draw(); }, watch: function(k){ setWatch(k); }, settle: function(){ tw = null; st.ud = st.u; draw(); } }
    };
  }

  /* ============================================================ test yourself */
  /* The problem's scene, drawn from its own numbers: knowns labelled,
     the unknown rate marked "?". */
  function figure(p){
    var v = p.values, id = p.type, A = ART[id], g, q, labels, d = null, given = '', watch = '';
    if(id === 'ladder'){ g = A.geo({ L: v.L }); q = { x: v.x, y: v.y }; labels = { x: 'x = ' + v.x + ' ft', y: 'y = ' + v.y + ' ft' }; given = v.top ? 'y' : 'x'; watch = v.top ? 'x' : 'y';
      d = v.top ? { x: 1, y: -v.k } : { x: v.k, y: -1 }; }
    else if(id === 'cone'){ g = A.geo({ R: v.R, H: v.H }); q = { h: v.h, r: v.h * v.R / v.H }; labels = { h: 'h = ' + v.h + ' ft', r: 'r' }; watch = 'h'; d = { h: v.dV > 0 ? 1 : -1 }; }
    else if(id === 'shadow'){ g = A.geo({ Hl: v.Hl, hp: v.hp, xmax: v.x }); q = { x: v.x, s: v.x * g.k }; labels = { x: 'x = ' + v.x + ' ft', s: 's' }; given = 'x'; watch = 's'; d = { x: v.w, z: 1 }; }
    else if(id === 'ripple'){ g = A.geo({ rmax: v.r0 * 1.6 }); q = { r: v.r0, A: v.A }; labels = { r: v.byArea ? 'r' : 'r = ' + v.r0 + ' ft', A: v.byArea ? 'A = ' + (v.r0 * v.r0) + 'π ft²' : 'A' }; watch = 'A'; d = { r: v.k }; }
    else { g = A.geo({ d: v.d, hmax: v.h * 1.25 }); q = { h: v.h }; labels = { h: 'h = ' + RR.n(v.h) + ' ft' }; watch = 't'; d = { h: 1 }; }
    var art = A.art(g, { q: q, d: d, rate: 1, labels: labels, given: given, watch: watch, fig: true, phase: 0 });
    var leg = {
      ladder: v.top ? ['dy/dt = −' + RR.n(v.k) + ' ft/s', 'dx/dt'] : ['dx/dt = ' + RR.n(v.k) + ' ft/s', 'dy/dt'],
      cone: ['dV/dt = ' + (v.dV < 0 ? '−' : '') + RR.n(Math.abs(v.dV)) + ' ft³/min', 'dh/dt and dr/dt'],
      shadow: ['dx/dt = ' + v.w + ' ft/s', 'ds/dt and the tip\'s speed'],
      ripple: ['dr/dt = ' + RR.n(v.k) + ' ft/s', 'dA/dt'],
      balloon: ['dh/dt = ' + v.v + ' ft/min', 'dθ/dt']
    }[id];
    // the knowns and the unknown in a band above the scene, never over it
    art += '<g class="rr-legend">' + text(410, -28, '', 'rr-leg', 'end').replace('></text>', '><tspan class="rr-leg-k">Given </tspan><tspan class="is-given">' + esc(leg[0]) + '</tspan></text>').replace('class="rr-t rr-leg"', 'class="rr-t rr-leg"') +
      text(410, -8, '', 'rr-leg', 'end').replace('></text>', '><tspan class="rr-leg-k">Find </tspan><tspan class="is-watch">' + esc(leg[1]) + '</tspan></text>') + '</g>';
    return '<svg class="rr-scene rr-fig" viewBox="0 -48 420 338" role="img" aria-label="' + esc(p.title + ': the situation in the problem, with the known lengths labeled') + '">' + art + '</svg>';
  }
  /* Test yourself is visual (docs/tool-audit-2026-10.md X1): a rate or a
     length typed in a step is drawn on a number line under the scene, the
     student's dashed against the right one, so its sign and size read at a
     glance; the expression steps get their own note and method. */
  var QG = { box: null, by: {}, last: {} };
  var RMETHOD = {
    rel: 'Find the shape in the picture (a right triangle, similar triangles, a cone, a circle) and write the formula that holds at every moment.',
    diff: 'Differentiate both sides with respect to t: every variable that changes gets its own d/dt (chain rule).',
    solve: 'Use the similar triangles: the ratio of matching sides is the same in both.',
    other: 'Use the relation at this moment (here the Pythagorean theorem) to find the missing length.',
    rate: 'Substitute this moment\'s values into the differentiated equation, then solve for the unknown rate. Keep the sign.',
    rdot: 'The radius and the height stay in the same ratio, so dr/dt is that ratio times dh/dt.',
    ds: 'Differentiate s in terms of x, then put in dx/dt.',
    tip: 'The tip is at x + s from the post, so its speed is dx/dt + ds/dt.',
    r: 'Use the area (or the given time) to find the radius at that moment.',
    dA: 'Put r and dr/dt into dA/dt = 2πr dr/dt.',
    sec: 'tan θ = h/d at this moment; then sec²θ = 1 + tan²θ.',
    mean: 'Read the sign: a negative rate means the quantity is getting smaller at that moment.'
  };
  function gaugeDraw(){
    if(!QG.box) return;
    var list = [], keys = Object.keys(QG.by);
    var k = keys[keys.length - 1];
    if(!k){ QG.box.innerHTML = ''; QG.box.hidden = true; return; }
    list = QG.by[k].marks;
    QG.box.hidden = false;
    QG.box.innerHTML = '<p class="rr-gk">' + esc(QG.by[k].name) + '</p>' + T.gauge(list, { unit: QG.by[k].unit });
  }
  function quiz(host, data){
    T.drill(host, data, { slug: 'related-rates', noun: 'drill',
      types: RR.KINDS.map(function(k){ return { value: k, label: RR.TITLE[k] }; }), typeLabel: 'Scene',
      generate: RR.generate, title: function(p){ return p.title; }, studioAsk: true,
      extra: function(el, p){
        el.innerHTML = '<div class="rr-figwrap">' + figure(p) + '</div><div class="rr-gauge" hidden></div>';
        QG.box = el.querySelector('.rr-gauge'); QG.by = {}; QG.last = {};
      },
      method: function(s){ return RMETHOD[s.key] || ''; },
      onTry: function(s, t){
        if(s.kind !== 'num') return false;
        var who = t.ok || t.shown ? 'right' : 'yours', v = who === 'right' ? s.cell.answer : t.value;
        if(!isFinite(v)) return false;
        var name = T.plainText(String(s.label)).replace(/\s+/g, ' ').replace(/\s*\(.*$/, '').replace(/[.?]$/, '');
        var mk = [{ v: v, who: who }];
        if(who === 'yours') QG.last[s.key] = mk; else if(QG.last[s.key]) mk = QG.last[s.key].concat(mk);
        delete QG.by[s.key];
        QG.by[s.key] = { marks: mk, name: name.length > 70 ? name.slice(0, 68) + '…' : name, unit: s.unit || '' };
        gaugeDraw();
        return true;
      } });
  }
})();
