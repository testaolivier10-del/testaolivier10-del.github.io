/* Free-body diagrams (simulator, the course's flagship trainer; docs/apphys-spec.md
   section 6). OWNED BY THIS TOOL ONLY. The model is ApPhysMath.freeBodyDiagrams
   (physics/assets/tools/math/free-body-diagrams.js); arrows come from ApPhysScene;
   the frame is ApPhysTools.modes on the Tool Studio.

   Explore (tools v2, docs/tools-v2-phys-free-body-diagrams-brief.md): two tabs
   on the shared kit, "Push the crate" (drag the push; friction answers, the
   crate's motion follows) and "Draw it" (draw the forces yourself, ungraded,
   then Show the forces). The eleven scenes are all in Test yourself.

   Test yourself: the student BUILDS the diagram: picks forces from a palette,
   drags each tip to aim and size it (or uses the keys / the dock's buttons),
   labels who exerts it, and checks. The model grades force by force and names
   the miss (extra force with no agent, net or centripetal force drawn, missing
   force, wrong direction, lengths that do not fit the motion, a force not
   starting on the object, a third-law partner on the wrong object). Then
   Newton's second law along an axis (choice) and a number with units. First
   tries are recorded as free-body-diagrams:<context>:<step>.

   Contexts unlock with their units (data file): basic 2.2, acceleration 2.5,
   friction 2.7, spring 2.8, circular 2.9, buoyancy 8.3. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, A = window.ApPhysScene;
  if(!T || !M || !M.freeBodyDiagrams || !A) return;
  var FB = M.freeBodyDiagrams, TY = FB.TYPES, esc = T.esc, SLUG = 'free-body-diagrams', G = M.C.g;
  var W = 400, H = 300, NS = 'http://www.w3.org/2000/svg';

  // Own stylesheet, next to this script (the generator loads only the shared one).
  (function(){
    try{
      var me = document.currentScript, href = me && me.src ? me.src.replace(/\.js(\?.*)?$/, '.css') : '';
      if(href && !document.querySelector('link[href$="tools/free-body-diagrams.css"]')){
        var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
      }
    }catch(e){}
  })();

  function rad(d){ return d * Math.PI / 180; }
  function n1(x){ return Math.round(x * 10) / 10; }
  function f2(x){ return M.fmt(x, 2); }
  function f3(x){ return M.fmt(x, 3); }
  function N(x){ return M.fmt(x, 3) + ' N'; }
  function sub(t){ return FB.sub(t); }
  function plain(h){ return String(h).replace(/<sub>(.*?)<\/sub>/g, '$1').replace(/<[^>]+>/g, ''); }
  function dirText(ang){
    ang = FB.norm(Math.round(ang));
    var words = { 0: 'right', 90: 'up', 180: 'left', 270: 'down' };
    if(words[ang] != null) return words[ang];
    var up = ang < 180, right = ang < 90 || ang > 270, h = Math.min(FB.adiff(ang, 0), FB.adiff(ang, 180));
    return (up ? 'up' : 'down') + ' and to the ' + (right ? 'right' : 'left') + ', ' + Math.round(h) + '° from the horizontal';
  }
  /* A to-scale arrow length: a "nice" number of newtons per 50 px so that the
     largest force is at most ~110 px. */
  function scaleOf(maxF){
    if(!(maxF > 0)) return { per50: 10, ppN: 5 };
    var raw = maxF * 50 / 110, p = Math.pow(10, Math.floor(Math.log10(raw))), per = 10 * p;
    [1, 2, 2.5, 5, 10].some(function(k){ if(raw <= k * p + 1e-9){ per = k * p; return true; } return false; });
    return { per50: per, ppN: 50 / per };
  }
  function pv(ang, L){ return { x: L * Math.cos(rad(ang)), y: -L * Math.sin(rad(ang)) }; }

  /* ---------------------------------------------------------------- scenes
     Each scene draws itself in a 400 × 300 box from its parameters and the
     motion offset, and returns { g: svg, dot, on(x, y), ins: { x, y }, acc } */
  function R(x, y, w, h, cls, rx, extra){ return '<rect class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + (extra || '') + '/>'; }
  function Ln(x1, y1, x2, y2, cls, extra){ return '<line class="' + cls + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"' + (extra || '') + '/>'; }
  function Pg(pts, cls){ return '<polygon class="' + cls + '" points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"/>'; }
  function Tx(x, y, t, cls, anchor){ return '<text class="' + (cls || 'fb-t') + '" x="' + n1(x) + '" y="' + n1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + t + '</text>'; }
  function defs(id){
    return '<defs><pattern id="' + id + '-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="fb-hl" x1="0" y1="0" x2="0" y2="7"/></pattern>' +
      '<pattern id="' + id + '-r" width="6" height="6" patternUnits="userSpaceOnUse"><circle class="fb-grit" cx="1.5" cy="1.5" r="1"/><circle class="fb-grit" cx="4.5" cy="4" r=".8"/></pattern></defs>';
  }
  function ground(id, y, x0, x1){ x0 = x0 == null ? 0 : x0; x1 = x1 == null ? W : x1; return R(x0, y, x1 - x0, H - y, 'fb-gnd') + R(x0, y, x1 - x0, H - y, 'fb-hatch', 0, ' fill="url(#' + id + '-h)"') + Ln(x0, y, x1, y, 'fb-edge'); }
  function inBox(x, y, b){ return x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]; }
  function wood(x, y, w, h, extra){ return R(x, y, w, h, 'fb-wood', 4, extra) + Ln(x + 6, y + h * 0.35, x + w - 6, y + h * 0.35, 'fb-grain') + Ln(x + 6, y + h * 0.7, x + w - 6, y + h * 0.7, 'fb-grain'); }

  var SC = {};
  SC.table = function(P, o, id){
    var b = [145, 156, 110, 34], g = ground(id, 272) + R(92, 204, 12, 68, 'fb-wood') + R(296, 204, 12, 68, 'fb-wood') + R(70, 190, 260, 14, 'fb-wood', 3) +
      Tx(200, 290, 'Table', 'fb-t fb-t-on', 'middle');
    var book = R(b[0] - 2, b[1] - 2, b[2] + 4, b[3] + 4, 'fb-glow', 6) + R(b[0], b[1], b[2], b[3], 'fb-book fb-obj', 4) + R(b[0] + 12, b[1] + 5, b[2] - 17, b[3] - 10, 'fb-pages', 2) +
      Ln(b[0] + 16, b[1] + 12, b[0] + b[2] - 9, b[1] + 12, 'fb-pl') + Ln(b[0] + 16, b[1] + 18, b[0] + b[2] - 9, b[1] + 18, 'fb-pl') + Ln(b[0] + 16, b[1] + 24, b[0] + b[2] - 9, b[1] + 24, 'fb-pl');
    var hand = (P.push || 0) > 0 ? R(156, -10, 34, 96, 'fb-cloth', 12) + R(160, 70, 26, 70, 'fb-skin', 11) + R(150, 128, 44, 28, 'fb-skin', 12) + Ln(160, 150, 186, 150, 'fb-crease') : '';
    return { g: g + book + hand, dot: { x: 200, y: 173 }, on: function(x, y){ return inBox(x, y, b); }, ins: { x: 296, y: 10 }, acc: { x: 262, y: 150 } };
  };
  SC.hang1 = function(P, o, id){
    var dy = o.dy || 0;
    var g = R(120, 0, 160, 14, 'fb-metal') + R(120, 0, 160, 14, 'fb-hatch', 0, ' fill="url(#' + id + '-h)"') + Ln(200, 14, 200, 112 + dy, 'fb-rope');
    var y = 134 + dy, bk = '<path class="fb-wire" d="M174 ' + n1(y + 2) + ' Q200 ' + n1(y - 40) + ' 226 ' + n1(y + 2) + '"/>' +
      Pg([[166, y - 4], [234, y - 4], [226, y + 58], [174, y + 58]], 'fb-glow') + Pg([[168, y], [232, y], [224, y + 56], [176, y + 56]], 'fb-metal fb-obj') + R(164, y - 4, 72, 8, 'fb-rim', 4) + Ln(171, y + 20, 229, y + 20, 'fb-band');
    return { g: g + bk, dot: { x: 200, y: y + 28 }, on: function(x, yy){ return x >= 166 && x <= 234 && yy >= y - 4 && yy <= y + 58; }, ins: { x: 8, y: 10 }, acc: { x: 250, y: y + 10 } };
  };
  SC.hang2 = function(P, o, id){
    var K = { x: 200, y: 112 }, dl = (K.y - 14) / Math.tan(rad(P.al)), dr = (K.y - 14) / Math.tan(rad(P.be));
    var g = R(0, 0, W, 14, 'fb-metal') + R(0, 0, W, 14, 'fb-hatch', 0, ' fill="url(#' + id + '-h)"') +
      Ln(K.x, K.y, K.x - dl, 14, 'fb-rope') + Ln(K.x, K.y, K.x + dr, 14, 'fb-rope') +
      '<path class="fb-arc" d="M' + n1(K.x - 34) + ' ' + K.y + ' A34 34 0 0 1 ' + n1(K.x - 34 * Math.cos(rad(P.al))) + ' ' + n1(K.y - 34 * Math.sin(rad(P.al))) + '"/>' +
      '<path class="fb-arc" d="M' + n1(K.x + 34) + ' ' + K.y + ' A34 34 0 0 0 ' + n1(K.x + 34 * Math.cos(rad(P.be))) + ' ' + n1(K.y - 34 * Math.sin(rad(P.be))) + '"/>' +
      Ln(K.x - 60, K.y, K.x + 60, K.y, 'fb-guide') +
      Tx(K.x - 48, K.y - 8, 'α', 'fb-t fb-ang', 'end') + Tx(K.x + 48, K.y - 8, 'β', 'fb-t fb-ang');
    var b = [145, 124, 110, 62];
    var s = R(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6, 'fb-glow', 8) + wood(b[0], b[1], b[2], b[3], '') + R(b[0], b[1], b[2], b[3], 'fb-obj fb-none', 4) + Ln(K.x, K.y, K.x, b[1], 'fb-wire') + '<circle class="fb-ring" cx="200" cy="112" r="5"/>';
    return { g: g + s, dot: { x: 200, y: 155 }, on: function(x, y){ return inBox(x, y, b); }, ins: { x: 8, y: 188 }, acc: { x: 262, y: 130 } };
  };
  function ramp(P, o, id, rough){
    var th = P.th, s = Math.sin(rad(th)), c = Math.cos(rad(th)), Hh = th > 0.5 ? Math.min(320, 225 / s) : 320;
    var B = { x: 385, y: 262 }, C = { x: B.x - Hh * c, y: B.y - Hh * s };
    var u = Math.min(Hh - 44, Math.max(36, 0.34 * Hh + (o.u || 0)));
    var d = { x: c, y: s }, nn = { x: s, y: -c }, cx = C.x + d.x * u + nn.x * 21, cy = C.y + d.y * u + nn.y * 21;
    var g = ground(id, 262) + Pg([[C.x, 262], [B.x, B.y], [C.x, C.y]], 'fb-ramp' + (rough ? ' is-rough' : '')) +
      (rough ? '<line class="fb-sand" x1="' + n1(C.x) + '" y1="' + n1(C.y) + '" x2="' + B.x + '" y2="' + B.y + '" stroke="url(#' + id + '-r)"/>' : Ln(C.x, C.y, B.x, B.y, 'fb-slick')) +
      (th > 3 ? '<path class="fb-arc" d="M' + (B.x - 42) + ' ' + B.y + ' A42 42 0 0 1 ' + n1(B.x - 42 * c) + ' ' + n1(B.y - 42 * s) + '"/>' + Tx(B.x - 56 * Math.cos(rad(th / 2)) - 4, B.y - 56 * Math.sin(rad(th / 2)) + 5, 'θ', 'fb-t fb-ang', 'middle') : '') +
      Tx((C.x + B.x) / 2 - 20, 284, rough ? 'Rough ramp' : 'Frictionless ramp', 'fb-t fb-t-on', 'middle');
    var blk = '<g transform="translate(' + n1(cx) + ' ' + n1(cy) + ') rotate(' + n1(th) + ')">' + R(-32, -23, 64, 46, 'fb-glow', 6) + R(-30, -21, 60, 42, 'fb-block fb-obj', 4) + Ln(-24, -10, 24, -10, 'fb-shine') + '</g>';
    return { g: g + blk, dot: { x: cx, y: cy }, ins: { x: 8, y: 10 }, acc: { x: cx + nn.x * 46, y: cy + nn.y * 46 }, end: u >= Hh - 44 - 1e-6, start: u <= 36 + 1e-6,
      on: function(x, y){ var dx = x - cx, dy = y - cy, lx = dx * c + dy * s, ly = -dx * s + dy * c; return Math.abs(lx) <= 31 && Math.abs(ly) <= 22; }, axisTilt: th };
  }
  SC.incline = function(P, o, id){ return ramp(P, o, id, false); };
  SC.rough = function(P, o, id){ return ramp(P, o, id, true); };
  SC.crate = function(P, o, id){
    var x0 = Math.min(250, 92 + (o.dx || 0)), b = [x0, 152, 90, 80], pull = P.mode !== 'push', phi = P.phi || 0, extra = '';
    var g = ground(id, 232) + Tx(36, 254, 'Floor', 'fb-t fb-t-on');
    if(pull){
      var R0 = { x: x0 + 90, y: 180 }, E = { x: R0.x + 160 * Math.cos(rad(phi)), y: R0.y - 160 * Math.sin(rad(phi)) };
      extra = Ln(R0.x, R0.y, E.x, E.y, 'fb-rope') + '<circle class="fb-skin" cx="' + n1(E.x) + '" cy="' + n1(E.y) + '" r="10"/>' + Ln(E.x, E.y, E.x + 40 * Math.cos(rad(phi)), E.y - 40 * Math.sin(rad(phi)), 'fb-sleeve');
    } else {
      var L0 = { x: x0, y: 168 }, dx = Math.cos(rad(phi)), dy = Math.sin(rad(phi));
      extra = Ln(L0.x - 150 * dx, L0.y - 150 * dy, L0.x - 22 * dx, L0.y - 22 * dy, 'fb-sleeve') + '<circle class="fb-skin" cx="' + n1(L0.x - 10 * dx) + '" cy="' + n1(L0.y - 10 * dy) + '" r="11"/>';
    }
    var cr = R(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6, 'fb-glow', 6) + R(b[0], b[1], b[2], b[3], 'fb-wood fb-obj', 3) + R(b[0] + 7, b[1] + 7, b[2] - 14, b[3] - 14, 'fb-plank', 2) +
      Ln(b[0] + 9, b[1] + b[3] - 9, b[0] + b[2] - 9, b[1] + 9, 'fb-brace');
    return { g: g + extra + cr, dot: { x: x0 + 45, y: 192 }, on: function(x, y){ return inBox(x, y, b); }, ins: pull ? { x: 8, y: 10 } : { x: 296, y: 10 }, acc: { x: x0 + 45, y: 140 }, end: x0 >= 250 };
  };
  SC.elevator = function(P, o, id){
    var off = ((o.dy || 0) % 60 + 60) % 60, ticks = '';
    for(var y = -60 + off; y < H + 60; y += 60) ticks += Ln(100, y, 112, y, 'fb-tick') + Ln(288, y, 300, y, 'fb-tick');
    var g = R(88, 0, 24, H, 'fb-shaft') + R(288, 0, 24, H, 'fb-shaft') + ticks + Ln(200, 0, 200, 52, 'fb-cable') +
      R(128, 52, 144, 206, 'fb-cab', 6) + R(128, 246, 144, 12, 'fb-cabfloor', 2) + Ln(200, 60, 200, 244, 'fb-door');
    var per = '<g class="fb-person">' + '<circle class="fb-glow" cx="200" cy="126" r="17"/>' + R(181, 141, 38, 58, 'fb-glow', 15) + R(184, 194, 32, 54, 'fb-glow', 8) +
      R(187, 194, 12, 52, 'fb-pants', 5) + R(201, 194, 12, 52, 'fb-pants', 5) + R(184, 144, 32, 54, 'fb-cloth fb-obj', 12) + '<circle class="fb-skin fb-obj" cx="200" cy="126" r="14"/></g>';
    return { g: g + per, dot: { x: 200, y: 182 }, on: function(x, y){ return x >= 182 && x <= 218 && y >= 110 && y <= 248; }, ins: { x: -6, y: 10 }, acc: null, side: { x: 344 } };
  };
  function blockSide(m){ return 30 + 12 * Math.sqrt(m); }
  SC.atwood = function(P, o, id){
    var off = Math.max(-55, Math.min(55, o.dy || 0)), s1 = blockSide(P.m1), s2 = blockSide(P.m2), y1 = 190 + off, y2 = 190 - off, which = P.which || 1;
    var g = R(140, 0, 120, 12, 'fb-metal') + R(140, 0, 120, 12, 'fb-hatch', 0, ' fill="url(#' + id + '-h)"') + Ln(200, 12, 200, 56, 'fb-wire') +
      '<path class="fb-rope" d="M154 ' + n1(y1 - s1 / 2) + ' V56 A46 46 0 0 1 246 56 V' + n1(y2 - s2 / 2) + '"/>' +
      '<circle class="fb-wheel" cx="200" cy="56" r="46"/><circle class="fb-hub" cx="200" cy="56" r="40"/>' +
      [0, 60, 120].map(function(a){ return Ln(200 + 36 * Math.cos(rad(a)), 56 + 36 * Math.sin(rad(a)), 200 - 36 * Math.cos(rad(a)), 56 - 36 * Math.sin(rad(a)), 'fb-spoke'); }).join('') +
      '<circle class="fb-axle" cx="200" cy="56" r="6"/>';
    function blk(k, x, y, s){
      var me = k === which;
      return '<g class="fb-blk' + (me ? ' is-me' : '') + '" data-blk="' + k + '">' + (me ? R(x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6, 'fb-glow', 6) : '') + R(x - s / 2, y - s / 2, s, s, 'fb-block' + (me ? ' fb-obj' : ' fb-dim'), 4) +
        Tx(x - s / 2 + 5, y - s / 2 + 15, 'm<tspan dy="3" font-size="0.75em">' + k + '</tspan>', 'fb-t fb-on-blk' + (me ? '' : ' fb-on-dim')) + '</g>';
    }
    var me = which === 2 ? { x: 246, y: y2, s: s2 } : { x: 154, y: y1, s: s1 };
    return { g: g + blk(1, 154, y1, s1) + blk(2, 246, y2, s2), dot: { x: me.x, y: me.y }, on: function(x, y){ return Math.abs(x - me.x) <= me.s / 2 + 1 && Math.abs(y - me.y) <= me.s / 2 + 1; },
      ins: { x: 296, y: 120 }, acc: { x: me.x + (which === 2 ? 1 : -1) * (me.s / 2 + 18), y: me.y }, end: Math.abs(off) >= 55 };
  };
  SC.car = function(P, o, id){
    var g = R(0, 238, W, 40, 'fb-road') + ground(id, 278) + [20, 120, 220, 320].map(function(x){ return R(x, 256, 44, 5, 'fb-lane', 2); }).join('') +
      A.arrow(104, 150, -88, 0, { cls: 'fb-center', width: 2, head: 8 }) + Tx(14, 172, 'Center of', 'fb-t fb-t-s') + Tx(14, 188, 'the curve', 'fb-t fb-t-s');
    var car = '<g class="fb-car">' + R(126, 206, 30, 36, 'fb-tire', 7) + R(244, 206, 30, 36, 'fb-tire', 7) +
      '<path class="fb-glow" d="M137 152 L154 104 L246 104 L263 152 Z"/>' + R(112, 146, 176, 74, 'fb-glow', 18) +
      '<path class="fb-body" d="M140 152 L156 108 L244 108 L260 152 Z"/>' + R(116, 150, 168, 66, 'fb-body fb-obj', 14) +
      '<path class="fb-win" d="M150 148 L163 114 L237 114 L250 148 Z"/>' + R(122, 162, 28, 12, 'fb-tail', 3) + R(250, 162, 28, 12, 'fb-tail', 3) +
      R(120, 198, 160, 12, 'fb-bumper', 5) + R(182, 178, 36, 14, 'fb-plate', 2) + '</g>';
    // From above: the curve, and where the car is on it (o.top: { x, y, ang, path }).
    var tp = o.top || { x: 0, y: -1, h: 180 }, cx = 345, cy = 68, rr = 34, k = rr;
    var top = R(296, 8, 98, 112, 'fb-inset', 10) + Tx(345, 24, 'From above', 'fb-t fb-t-s', 'middle') +
      '<circle class="fb-path" cx="' + cx + '" cy="' + cy + '" r="' + rr + '"/>' + '<circle class="fb-cdot" cx="' + cx + '" cy="' + cy + '" r="2.5"/>' +
      (tp.trail && tp.trail.length > 1 ? '<polyline class="fb-trail" points="' + tp.trail.map(function(q){ return n1(cx + q.x * k) + ',' + n1(cy - q.y * k); }).join(' ') + '"/>' : '') +
      '<g transform="translate(' + n1(cx + tp.x * k) + ' ' + n1(cy - tp.y * k) + ') rotate(' + n1(-tp.h) + ')">' + R(-7, -4.5, 14, 9, 'fb-body', 2.5) + '</g>';
    return { g: g + car + top, dot: { x: 200, y: 180 }, on: function(x, y){ return x >= 116 && x <= 284 && y >= 104 && y <= 216; }, ins: { x: 8, y: 10 }, acc: { x: 200, y: 92 } };
  };
  SC.spring = function(P, o, id){
    var x = o.x != null ? o.x : P.x, xL = 210 + x * 400, b = [xL, 172, 70, 60];
    var coils = 12, pts = [], x0 = 38, L = xL - x0;
    for(var i = 0; i <= coils * 2; i++){ var t = i / (coils * 2); pts.push([x0 + 8 + (L - 16) * t, 202 + (i === 0 || i === coils * 2 ? 0 : (i % 2 ? -13 : 13))]); }
    var g = ground(id, 240, 38) + R(18, 104, 20, 136, 'fb-metal') + R(18, 104, 20, 136, 'fb-hatch', 0, ' fill="url(#' + id + '-h)"') + R(38, 232, 362, 8, 'fb-rail', 2) +
      Ln(210, 132, 210, 238, 'fb-guide') + Tx(206, 128, 'relaxed length', 'fb-t fb-t-s', 'end') +
      '<polyline class="fb-coil" points="' + [[x0, 202]].concat(pts, [[xL, 202]]).map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"/>' +
      (Math.abs(x) > 0.004 ? A.arrow(210, 164, xL - 210, 0, { cls: 'fb-dim-arrow', width: 1.6, head: 6 }) + Tx((210 + xL) / 2, 160, 'x', 'fb-t fb-ang', 'middle') : '');
    var blk = R(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6, 'fb-glow', 6) + R(b[0], b[1], b[2], b[3], 'fb-block fb-obj', 4) + Ln(b[0] + 8, b[1] + 12, b[0] + b[2] - 8, b[1] + 12, 'fb-shine');
    return { g: g + blk, dot: { x: xL + 35, y: 202 }, on: function(xx, y){ return inBox(xx, y, b); }, ins: { x: 8, y: 10 }, acc: { x: xL + 35, y: 120 } };
  };
  SC.water = function(P, o, id){
    var floats = P.rho < FB.RHO_W, sz = 52 * Math.cbrt(P.V / 0.001), surf = 112, g = '', obj, dot, box;
    g += (P.held && !floats ? R(140, 20, 120, 10, 'fb-metal', 3) : '') +
      R(62, surf, 236, 158, 'fb-water') + '<path class="fb-surf" d="M62 ' + surf + ' q 14.75 -4 29.5 0 t 29.5 0 t 29.5 0 t 29.5 0 t 29.5 0 t 29.5 0 t 29.5 0 t 29.5 0"/>' +
      '<path class="fb-glass" d="M60 58 V272 H300 V58"/>' + Tx(290, 262, 'Water', 'fb-t fb-t-on', 'end');
    if(floats){
      var f = P.rho / FB.RHO_W, w = sz * 1.4, h = sz * 0.9, top = surf - (1 - f) * h, x0 = 180 - w / 2;
      box = [x0, top, w, h]; dot = { x: 180, y: top + h / 2 };
      obj = R(x0 - 3, top - 3, w + 6, h + 6, 'fb-glow', 6) + wood(x0, top, w, h, '') + R(x0, top, w, h, 'fb-obj fb-none', 4);
    } else {
      var cy = P.held ? 186 : Math.min(268 - sz / 2, 164 + (o.dy || 0)), r = sz / 2;
      box = [180 - r, cy - r, 2 * r, 2 * r]; dot = { x: 180, y: cy };
      var rock = [[-1, -0.55], [-0.55, -0.98], [0.3, -0.92], [0.95, -0.45], [1, 0.3], [0.6, 0.92], [-0.3, 0.98], [-0.92, 0.55]].map(function(q){ return [180 + q[0] * r, cy + q[1] * r]; });
      obj = (P.held ? Ln(200, 30, 180, cy - r * 0.95, 'fb-string') : '') + '<polygon class="fb-glow" points="' + rock.map(function(q){ return n1(180 + (q[0] - 180) * 1.08) + ',' + n1(cy + (q[1] - cy) * 1.08); }).join(' ') + '"/>' + Pg(rock, 'fb-stone fb-obj');
      o.end = cy >= 268 - sz / 2 - 1e-6;
    }
    return { g: g + obj, dot: dot, on: function(x, y){ return inBox(x, y, box); }, ins: { x: 304, y: 10 }, acc: { x: dot.x + 62, y: dot.y - 10 }, end: o.end };
  };
  /* The params a scene's picture needs from a problem or the sliders. */
  function scene(sc, P, o, id){ return SC[sc](P, o || {}, id); }

  /* ================================================================ EXPLORE (tools v2)
     docs/tools-v2-phys-free-body-diagrams-brief.md. On the shared kit (assets/course/tool-kit2.js) through the
     course adapter ApPhysTools.studioKit2. Two tabs, one idea: each force has an agent that touches the object (or
     Earth), and the forces' balance decides the motion.
       1 Push the crate. A worker pushes a wooden crate across a warehouse floor. The main control is the push
         arrow's tip (0 to 300 N). Static friction from the floor grows to match the push up to its limit (μs F_N),
         then the crate slides, kinetic friction drops to μk F_N, and the crate speeds up, keeps a steady speed or
         slows down as push and friction compare. The forces are drawn from the crate's dot to one scale with
         their type, agent and size. Quiet control: the crate's load (20, 40 or 60 kg).
       2 Draw it. The same crate in one of four situations (at rest, pushed but stuck, pushed and sliding, pulled by
         a rope). Drag from the dot to draw a force, pick what it is; nothing is graded. "Show the forces" lays the
         real forces under the student's own, to the same scale.
     Every number, word and arrow is read from the state drawn on that frame. */
  var MU_S = 0.50, MU_K = 0.40, VMAX = 6, PMAX = 300, LOADS = [20, 40, 60], GX = 9.8;
  var ROLE = { grav: 'grav', normal: 'norm', fs: 'fric', fk: 'fric', applied: 'push', tension: 'tens', net: 'net' };
  var SITU = [{ value: 'rest', label: 'At rest' }, { value: 'stuck', label: 'Pushed, stuck' }, { value: 'slide', label: 'Pushed, sliding' }, { value: 'rope', label: 'Pulled by a rope' }];
  var SITP = { rest: { m: 40, F: 0, phi: 0, mode: 'push' }, stuck: { m: 40, F: 120, phi: 0, mode: 'push' }, slide: { m: 40, F: 220, phi: 0, mode: 'push' }, rope: { m: 40, F: 200, phi: 30, mode: 'pull' } };
  var KINDS = [{ k: 'grav', t: 'Gravity' }, { k: 'normal', t: 'Normal' }, { k: 'fric', t: 'Friction' }, { k: 'tension', t: 'Tension' }, { k: 'applied', t: 'Push' }, { k: 'net', t: 'Net force' }];
  var FNAME = { grav: 'gravity', normal: 'normal', fs: 'static friction', fk: 'kinetic friction', applied: 'push', tension: 'tension' };
  var KNAME = { grav: 'gravity', normal: 'normal', fric: 'friction', applied: 'push', tension: 'tension', net: 'net force' };
  var PURPOSE = { push: 'Push harder and see when the forces stop balancing.', draw: 'Draw every force on the crate, then compare.' };
  var CUE = { push: 'Drag to push', draw: 'Drag from the dot' };
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function r0(x){ return Math.round(x); }
  function nN(x){ var y = Math.round(x); return (y === 0 ? 0 : y) + ' N'; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function svgEl(tag, cls, parent){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); if(parent) parent.appendChild(e); return e; }
  function attrs(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? n1(o[k]) : o[k]); return e; }

  /* The forces on the pushed crate (tab 1), from its state: { m, push, slide, v }. */
  function pushForces(s){
    var W2 = s.m * GX, N2 = W2, lim = MU_S * N2, fk = MU_K * N2, f = [];
    f.push({ type: 'grav', sym: 'F_g', agent: 'Earth', mag: W2, ang: 270 });
    f.push({ type: 'normal', sym: 'F_N', agent: 'floor', mag: N2, ang: 90 });
    // (a push under half a newton, the arrow easing back to zero, is drawn as no push)
    if(s.push >= 0.5) f.push({ type: 'applied', sym: 'F_A', agent: 'worker', mag: s.push, ang: 0 });
    if(s.slide) f.push({ type: 'fk', sym: 'f_k', agent: 'floor', mag: fk, ang: s.v >= 0 ? 180 : 0 });
    else if(s.push >= 0.5) f.push({ type: 'fs', sym: 'f_s', agent: 'floor', mag: Math.min(s.push, lim), ang: 180 });
    return { forces: f, lim: lim, fk: fk, N: N2, W: W2 };
  }
  /* The real forces of a Draw it situation, from the model (its agent "person" is the worker drawn). */
  function drawForces(v){
    var p = SITP[v], res = FB.solve('crate', { m: p.m, F: p.F, phi: p.phi, mode: p.mode, mus: MU_S, muk: MU_K }, GX);
    return { res: res, forces: res.forces.map(function(f){ return { type: f.type, sym: f.sym, agent: f.agent === 'person' ? 'worker' : f.agent, mag: f.mag, ang: f.ang }; }) };
  }
  function symHtml(sym){ var m = /^([A-Za-z]+)_(\w+)$/.exec(sym); return m ? m[1] + '<tspan class="fb2-sub" dy="3">' + m[2] + '</tspan><tspan dy="-3"></tspan>' : esc(sym); }
  function symSay(sym){ return { F_g: 'F g', F_N: 'F N', F_A: 'F A', f_s: 'f s', f_k: 'f k', F_T: 'F T' }[sym] || sym; }

  function explore(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'fb2';
    var tabs = kit ? K.tabs({ label: 'Which way to explore', big: true, value: 'push', items: [{ value: 'push', label: 'Push the crate', short: 'Push' }, { value: 'draw', label: 'Draw it', short: 'Draw it' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.push, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'fb2-scene'; box.id = 'fb2-scene';
    box.innerHTML = '<svg class="fb2-svg" xmlns="' + NS + '" role="img" aria-labelledby="fbx-d"><title id="fbx-d">A worker pushes a wooden crate across a warehouse floor; the forces on the crate are drawn from its dot.</title><defs></defs><g class="fb2-bg"></g><g class="fb2-mov"></g><g class="fb2-fg"></g><g class="fb2-arr"></g><g class="fb2-mine"></g><g class="fb2-pills"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.fb2-bg'), gMov = svg.querySelector('.fb2-mov'), gFg = svg.querySelector('.fb2-fg'), gArr = svg.querySelector('.fb2-arr'), gMine = svg.querySelector('.fb2-mine'), gPills = svg.querySelector('.fb2-pills'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    var lines = document.createElement('div'); lines.className = 'fb2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var btns = document.createElement('div'); btns.className = 'fb2-btns';
    var showB = document.createElement('button'); showB.type = 'button'; showB.className = 'tk2-btn fb2-show'; showB.setAttribute('aria-pressed', 'false');
    var addB = document.createElement('button'); addB.type = 'button'; addB.className = 'tk2-btn is-sm fb2-add'; addB.textContent = 'New arrow';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm fb2-again';
    btns.appendChild(showB); btns.appendChild(addB); btns.appendChild(again);
    lines.appendChild(cause.el); lines.appendChild(btns);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 80); }

    var st = { tab: 'push', mode: 'explore',
      push: { m: 40, push: 0, shown: 0, v: 0, x: 0, slide: false, letgo: 0, stopped: false, walk: 0, hands: 0 },
      draw: { sit: 'slide', arrows: [], show: false, uid: 0, menu: null, glow: {} } };
    var G = null, W = 0, H = 0, built = '', raf = 0, lastT = 0, H_ = {}, cue = null, tour = null;
    function red(){ return kit ? K.reduced() : T.reduced(); }

    /* ---------------------------------------------------------------- geometry */
    function geo(w, h, phone){
      var g = { W: w, H: h, ph: phone };
      g.floorY = Math.round(h * 0.6);
      g.gy = Math.round(g.floorY + (h - g.floorY) * 0.3);
      g.cw = Math.round(clamp(w * 0.24, 108, Math.min(250, h * 0.36)));
      g.ch = Math.round(g.cw * 0.8);
      g.cx = Math.round(w * (phone ? 0.54 : 0.55));
      g.D = { x: g.cx, y: g.gy - g.ch / 2 };
      g.k = g.ch / 90;
      var up = g.D.y - 52, down = h - g.D.y - 12, right = w - g.D.x - 48;
      // one scale in each tab: tab 1 fits the heaviest load (588 N) and the biggest push; Draw it fits 400 N
      g.ppN = Math.min(Math.min(up, down) / 600, right / PMAX);
      g.ppD = Math.min(Math.min(up - 44, down) / 420, (w - g.D.x - 30) / 420);
      g.maxL = Math.max(60, Math.min(up - 30, down, Math.max(right, 120)) - 4);
      g.ppm = g.cw / 1.2;   // the crate is 1.2 m wide
      return g;
    }

    /* ---------------------------------------------------------------- the drawn scene */
    function defs(){
      return '<linearGradient id="fb2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="fb2-w1"/><stop offset="1" class="fb2-w2"/></linearGradient>' +
        '<linearGradient id="fb2-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="fb2-f1"/><stop offset="1" class="fb2-f2"/></linearGradient>' +
        '<linearGradient id="fb2-plank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="fb2-p1"/><stop offset="1" class="fb2-p2"/></linearGradient>' +
        '<linearGradient id="fb2-vest" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="fb2-v1"/><stop offset="1" class="fb2-v2"/></linearGradient>' +
        '<radialGradient id="fb2-shadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" class="fb2-sh1"/><stop offset="1" class="fb2-sh2"/></radialGradient>';
    }
    /* The back wall: concrete blocks and a pallet rack that repeats along the wall (it slides past as the crate moves). */
    function rackArt(x, g){
      var k = g.k, top = g.floorY - 210 * k, h2 = 210 * k, w2 = 230 * k, out = '';
      out += R(x, top, 7 * k, h2, 'fb2-rack') + R(x + w2, top, 7 * k, h2, 'fb2-rack');
      [0.18, 0.55].forEach(function(f){ out += R(x, top + h2 * f, w2 + 7 * k, 6 * k, 'fb2-beam'); });
      // boxes on the shelves
      var bx = [[0.06, 0.18, 0.26, 0.2], [0.36, 0.18, 0.2, 0.15], [0.6, 0.18, 0.3, 0.23], [0.08, 0.55, 0.34, 0.26], [0.48, 0.55, 0.22, 0.18], [0.74, 0.55, 0.2, 0.3]];
      bx.forEach(function(b, i){ var bw = b[2] * w2, bh = b[3] * h2, bxx = x + 7 * k + b[0] * w2, by = top + b[1] * h2 - bh; out += R(bxx, by, bw, bh, 'fb2-box' + (i % 2 ? ' is-b' : ''), 2) + Ln(bxx + bw * 0.5, by, bxx + bw * 0.5, by + bh * 0.45, 'fb2-tape'); });
      return out;
    }
    function build(){
      var g = G, w = g.W, h = g.H, k = g.k;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.querySelector('defs').innerHTML = defs();
      var bg = R(0, 0, w, g.floorY, '', 0, ' fill="url(#fb2-wall)"');
      for(var y = g.floorY - 26 * k; y > 0; y -= 26 * k) bg += Ln(0, y, w, y, 'fb2-joint');
      bg += R(0, g.floorY - 16 * k, w, 16 * k, 'fb2-kick');
      bg += R(0, g.floorY, w, h - g.floorY, '', 0, ' fill="url(#fb2-floor)"') + Ln(0, g.floorY, w, g.floorY, 'fb2-fedge');
      gBg.innerHTML = bg;
      // what slides past: the racks (slower, far) and the floor's joints and the safety stripe (with the floor)
      gMov.innerHTML = '<g class="fb2-racks"></g><g class="fb2-joints"></g><g class="fb2-stripe"></g>';
      var racks = '', step = 300 * k;
      for(var x = -step; x < w + 2 * step; x += step) racks += rackArt(x, g);
      gMov.querySelector('.fb2-racks').innerHTML = racks;
      var jn = '', js = 1.5 * g.ppm;
      for(x = -js; x < w + 2 * js; x += js) jn += '<path class="fb2-fj" d="M' + n1(x) + ' ' + g.floorY + ' L' + n1(x - (h - g.floorY) * 0.35) + ' ' + h + '"/>';
      gMov.querySelector('.fb2-joints').innerHTML = jn;
      var sy = g.gy + (h - g.gy) * 0.45, str = '';
      for(x = -js; x < w + 2 * js; x += js / 2) str += R(x, sy, js / 4, Math.max(5, 7 * k), 'fb2-stripe-d', 1);
      gMov.querySelector('.fb2-stripe').innerHTML = str;
      gMov.__step = { rack: step, joint: js };
      // the crate, the worker and the rope (moved by paint)
      gFg.innerHTML = '<ellipse class="fb2-shadow" fill="url(#fb2-shadow)"/><g class="fb2-worker"></g><g class="fb2-rope"></g><g class="fb2-crate"></g><g class="fb2-vel"></g><rect class="fb2-floor-p" rx="4"></rect><text class="fb2-floor-t"></text>';
      gFg.querySelector('.fb2-crate').innerHTML = crateArt(g);
      var ft = gFg.querySelector('.fb2-floor-t'); ft.textContent = 'Concrete floor'; attrs(ft, { x: 10, y: h - 10 });
      // a plate under the label, so the moving floor joints never run through the words
      try{ var fb = ft.getBBox(); attrs(gFg.querySelector('.fb2-floor-p'), { x: fb.x - 4, y: fb.y - 2, width: fb.width + 8, height: fb.height + 4 }); }catch(e){}
      gFg.querySelector('.fb2-worker').innerHTML = workerArt(g);
      gArr.innerHTML = ''; gPills.innerHTML = ''; gMine.innerHTML = '';
      arrows = {}; pills = {};
    }
    function crateArt(g){
      var w2 = g.cw, h2 = g.ch, x = -w2 / 2, y = -h2, k = g.k, out = '';
      out += R(x, y, w2, h2, 'fb2-cr', 3, ' fill="url(#fb2-plank)"');
      for(var i = 1; i < 4; i++) out += Ln(x + 4, y + h2 * i / 4, x + w2 - 4, y + h2 * i / 4, 'fb2-seam');
      out += R(x, y, 11 * k, h2, 'fb2-post') + R(x + w2 - 11 * k, y, 11 * k, h2, 'fb2-post') + R(x, y, w2, 10 * k, 'fb2-post') + R(x, y + h2 - 10 * k, w2, 10 * k, 'fb2-post');
      out += '<path class="fb2-brace" d="M' + n1(x + 13 * k) + ' ' + n1(y + h2 - 13 * k) + ' L' + n1(x + w2 - 13 * k) + ' ' + n1(y + 13 * k) + '"/>';
      [[x + 5 * k, y + 5 * k], [x + w2 - 5 * k, y + 5 * k], [x + 5 * k, y + h2 - 5 * k], [x + w2 - 5 * k, y + h2 - 5 * k]].forEach(function(p){ out += '<circle class="fb2-nail" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(1.8 * k) + '"/>'; });
      out += '<text class="fb2-stencil" x="' + n1(x + w2 * 0.27) + '" y="' + n1(y + h2 * 0.36) + '" text-anchor="middle"></text>';
      return out;
    }
    /* A warehouse worker (hard hat, high-visibility vest, gloves), drawn in meters from his hands at (hx, hy):
       'push' faces right and leans into the crate; 'pull' faces left and leans back on the rope. walk: stride phase. */
    function workerArt(){
      return '<path class="fb2-leg fb2-leg-b"/><path class="fb2-leg fb2-leg-f"/><path class="fb2-boot fb2-boot-b"/><path class="fb2-boot fb2-boot-f"/>' +
        '<path class="fb2-arm fb2-arm-b"/><path class="fb2-torso"/><path class="fb2-vestp" fill="url(#fb2-vest)"/><path class="fb2-vstrip"/><path class="fb2-arm"/>' +
        '<circle class="fb2-head"/><path class="fb2-hat"/><rect class="fb2-glove"/>';
    }
    function paintWorker(el, hx, hy, u, walk, mode){
      var s = mode === 'pull' ? -1 : 1, P = function(q){ return n1(hx + s * q[0] * u) + ' ' + n1(hy - q[1] * u); };
      var gY = -(G.gy - hy) / u, sw = Math.sin(walk) * 0.16, lf = Math.max(0, Math.cos(walk)) * 0.05, lb = Math.max(0, -Math.cos(walk)) * 0.05;
      var J = mode === 'pull' ? { sh: [-0.30, 0.28], hd: [-0.40, 0.48], hip: [-0.50, -0.22], fF: [-0.12, gY], fB: [-0.66, gY], kF: [-0.26, (gY - 0.22) / 2], kB: [-0.62, (gY - 0.22) / 2] }
        : { sh: [-0.42, 0.58], hd: [-0.30, 0.78], hip: [-0.82, 0.30], fF: [-0.62 + sw, gY + lf], fB: [-1.18 - sw, gY + lb], kF: [-0.62 + sw * 0.5, 0.30 + (gY - 0.30) * 0.5 + 0.06], kB: [-1.02 - sw * 0.5, 0.30 + (gY - 0.30) * 0.5] };
      var q = function(sel){ return el.querySelector(sel); }, lw = n1(0.12 * u), aw = n1(0.095 * u);
      q('.fb2-leg-f').setAttribute('d', 'M' + P(J.hip) + ' L' + P(J.kF) + ' L' + P([J.fF[0], J.fF[1] + 0.06])); q('.fb2-leg-f').setAttribute('stroke-width', lw);
      q('.fb2-leg-b').setAttribute('d', 'M' + P(J.hip) + ' L' + P(J.kB) + ' L' + P([J.fB[0], J.fB[1] + 0.06])); q('.fb2-leg-b').setAttribute('stroke-width', lw);
      [['.fb2-boot-f', J.fF], ['.fb2-boot-b', J.fB]].forEach(function(b){ var f = b[1]; q(b[0]).setAttribute('d', 'M' + P([f[0] - 0.07, f[1] + 0.07]) + ' L' + P([f[0] + 0.12, f[1] + 0.06]) + ' L' + P([f[0] + 0.15, f[1]]) + ' L' + P([f[0] - 0.08, f[1]]) + ' Z'); });
      var ax = J.sh[0] - J.hip[0], ay = J.sh[1] - J.hip[1], L = Math.hypot(ax, ay), nx = -ay / L * 0.15, ny = ax / L * 0.15;
      q('.fb2-torso').setAttribute('d', 'M' + P([J.sh[0] + nx, J.sh[1] + ny]) + ' L' + P([J.sh[0] - nx, J.sh[1] - ny]) + ' L' + P([J.hip[0] - nx * 0.9, J.hip[1] - ny * 0.9]) + ' L' + P([J.hip[0] + nx * 0.9, J.hip[1] + ny * 0.9]) + ' Z');
      q('.fb2-vestp').setAttribute('d', 'M' + P([J.sh[0] + nx * 0.62 - ax * 0.16, J.sh[1] + ny * 0.62 - ay * 0.16]) + ' L' + P([J.sh[0] - nx * 0.62 - ax * 0.16, J.sh[1] - ny * 0.62 - ay * 0.16]) + ' L' + P([J.hip[0] - nx * 0.7 + ax * 0.12, J.hip[1] - ny * 0.7 + ay * 0.12]) + ' L' + P([J.hip[0] + nx * 0.7 + ax * 0.12, J.hip[1] + ny * 0.7 + ay * 0.12]) + ' Z');
      var mid = [J.hip[0] + ax * 0.45, J.hip[1] + ay * 0.45];
      q('.fb2-vstrip').setAttribute('d', 'M' + P([mid[0] + nx * 0.8, mid[1] + ny * 0.8]) + ' L' + P([mid[0] - nx * 0.8, mid[1] - ny * 0.8])); q('.fb2-vstrip').setAttribute('stroke-width', n1(0.04 * u));
      var el2 = [(J.sh[0]) / 2 - 0.02, J.sh[1] / 2 - 0.08];
      q('.fb2-arm').setAttribute('d', 'M' + P(J.sh) + ' Q' + P(el2) + ' ' + P([-0.05, 0])); q('.fb2-arm').setAttribute('stroke-width', aw);
      q('.fb2-arm-b').setAttribute('d', 'M' + P([J.sh[0] - 0.04, J.sh[1] - 0.02]) + ' Q' + P([el2[0] - 0.06, el2[1] - 0.04]) + ' ' + P([-0.08, -0.06])); q('.fb2-arm-b').setAttribute('stroke-width', aw);
      var gx = hx + s * -0.09 * u, gw = 0.1 * u;
      attrs(q('.fb2-glove'), { x: s > 0 ? gx : gx - gw, y: hy - 0.06 * u, width: gw, height: 0.14 * u, rx: 0.03 * u });
      attrs(q('.fb2-head'), { cx: hx + s * J.hd[0] * u, cy: hy - J.hd[1] * u, r: 0.105 * u });
      var hd = J.hd;
      q('.fb2-hat').setAttribute('d', 'M' + P([hd[0] - 0.12, hd[1] + 0.03]) + ' Q' + P([hd[0], hd[1] + 0.2]) + ' ' + P([hd[0] + 0.12, hd[1] + 0.03]) + ' L' + P([hd[0] + 0.16, hd[1] + 0.02]) + ' L' + P([hd[0] - 0.13, hd[1] + 0.02]) + ' Z');
    }

    /* ---------------------------------------------------------------- arrows and pills */
    var arrows = {}, pills = {};
    function arrowNode(key, cls, parent){
      if(arrows[key]) return arrows[key];
      var g2 = svgEl('g', 'fb2-a ' + cls, parent || gArr);
      svgEl('line', 'fb2-a-sh', g2); svgEl('polygon', 'fb2-a-hd', g2);
      arrows[key] = g2; return g2;
    }
    function setArrow(g2, x, y, ang, L, w, hw){
      var r = ang * Math.PI / 180, ux = Math.cos(r), uy = -Math.sin(r), hd = Math.min(hw || w * 3.6, L * 0.55), bx = x + ux * (L - hd), by = y + uy * (L - hd), px = -uy * hd * 0.58, py = ux * hd * 0.58;
      var ln = g2.firstChild, pg = g2.lastChild;
      if(hw){ px = -uy * hd * 0.8; py = ux * hd * 0.8; }
      g2.style.display = L < 0.05 ? 'none' : '';
      attrs(ln, { x1: x, y1: y, x2: bx, y2: by, 'stroke-width': w });
      pg.setAttribute('points', n1(x + ux * L) + ',' + n1(y + uy * L) + ' ' + n1(bx + px) + ',' + n1(by + py) + ' ' + n1(bx - px) + ',' + n1(by - py));
      g2.setAttribute('data-len', n1(L)); g2.setAttribute('data-ang', n1(ang));
    }
    /* A pill: two lines, "F_A = 120 N" and "worker on crate" (or a hint in its place). Returns its box. */
    function pillNode(key, role){
      if(pills[key]) return pills[key];
      var g2 = svgEl('g', 'fb2-pill is-' + role, gPills);
      svgEl('rect', 'fb2-pill-bg', g2); svgEl('text', 'fb2-pill-a', g2); svgEl('text', 'fb2-pill-b', g2);
      pills[key] = g2; return g2;
    }
    function setPill(g2, a, b, place){
      var ta = g2.childNodes[1], tb = g2.childNodes[2];
      if(g2.__a !== a){ ta.innerHTML = a; g2.__a = a; g2.__w = 0; }
      if(g2.__b !== b){ tb.textContent = b; g2.__b = b; g2.__w = 0; }
      if(!g2.__w){ var wa = 0, wb = 0; try{ wa = ta.getComputedTextLength(); wb = tb.getComputedTextLength(); }catch(e){} g2.__w = Math.max(wa, wb) + 16; }
      var w2 = g2.__w, h2 = b ? 36 : 22, p = place(w2, h2);
      var x = clamp(p[0], 4, G.W - w2 - 4), y = clamp(p[1], 4, G.H - h2 - 4);
      attrs(g2.firstChild, { x: x, y: y, width: w2, height: h2, rx: 7 });
      attrs(ta, { x: x + 8, y: y + 15 }); attrs(tb, { x: x + 8, y: y + 30 });
      g2.style.display = '';
      return { x: x, y: y, w: w2, h: h2 };
    }
    function hideUnused(map, keep){ Object.keys(map).forEach(function(k){ if(!keep[k]) map[k].style.display = 'none'; }); }

    /* ---------------------------------------------------------------- tab 1: the push */
    function stepPush(dt){
      var s = st.push, f = pushForces(s);
      // the push arrow eases to the chosen push (the drawn push is what acts)
      var tgt = s.push;
      if(Math.abs(s.shown - tgt) > 0.05) s.shown += (tgt - s.shown) * Math.min(1, dt * 14); else s.shown = tgt;
      var P = s.shown;
      if(!s.slide){
        if(P > f.lim + 1e-9){ s.slide = true; s.stopped = false; }
        else s.v = 0;
      }
      if(s.slide){
        var a = (P - f.fk) / s.m;
        s.v += a * dt;
        if(s.v <= 0){ s.v = 0; s.slide = false; s.stopped = true; take(); }
        if(s.v > VMAX){ s.v = VMAX; s.letgo = now(); s.push = 0; if(H_.push) H_.push.value(0, false); }
      }
      s.x += s.v * dt;
      if(s.v > 0) s.walk += s.v * dt * 3.2;
      var hTgt = P > 0.5 ? 0 : 1;
      s.hands += (hTgt - s.hands) * Math.min(1, dt * 8);
      if(Math.abs(s.hands - hTgt) < 0.01) s.hands = hTgt;
    }
    function pushBusy(){ var s = st.push; return s.slide || Math.abs(s.shown - s.push) > 0.05 || (s.hands !== 0 && s.hands !== 1); }
    function paintPush(){
      var g = G, s = st.push, f = pushForces({ m: s.m, push: s.shown, slide: s.slide, v: s.v }), k = g.k;
      // the floor and the racks slide past (the camera follows the crate)
      var off = red() ? 0 : s.x * g.ppm, st2 = gMov.__step;
      gMov.querySelector('.fb2-joints').setAttribute('transform', 'translate(' + n1(-(off % st2.joint)) + ' 0)');
      gMov.querySelector('.fb2-stripe').setAttribute('transform', 'translate(' + n1(-(off % st2.joint)) + ' 0)');
      gMov.querySelector('.fb2-racks').setAttribute('transform', 'translate(' + n1(-((off * 0.35) % st2.rack)) + ' 0)');
      var cr = gFg.querySelector('.fb2-crate'); cr.setAttribute('transform', 'translate(' + n1(g.cx) + ' ' + n1(g.gy) + ')');
      cr.querySelector('.fb2-stencil').textContent = s.m + ' kg';
      attrs(gFg.querySelector('.fb2-shadow'), { cx: g.cx, cy: g.gy + 2, rx: g.cw * 0.6, ry: 6 * k });
      var wk = gFg.querySelector('.fb2-worker'); wk.style.display = '';
      paintWorker(wk, g.cx - g.cw / 2 - s.hands * 0.08 * g.ppm, g.gy - 0.55 * g.ppm, g.ppm, red() ? 0 : s.walk, 'push');
      gFg.querySelector('.fb2-rope').innerHTML = '';
      // the forces, from the dot, to one scale
      var keep = {}, kp = {}, D = g.D, pp = g.ppN, w = Math.max(3, 4 * Math.min(k, 1.3));
      var boxes = [];
      f.forces.forEach(function(q){
        var key = q.type === 'fs' || q.type === 'fk' ? 'fric' : q.type, L = q.mag * pp;
        var a2 = arrowNode(key, 'f-' + ROLE[q.type]); setArrow(a2, D.x, D.y, q.ang, L, w); keep[key] = 1;
        a2.setAttribute('data-mag', q.mag.toFixed(3)); a2.setAttribute('data-sym', q.sym);
        var pl = pillNode(key, ROLE[q.type]); kp[key] = 1;
        var tip = [D.x + Math.cos(q.ang * Math.PI / 180) * L, D.y - Math.sin(q.ang * Math.PI / 180) * L];
        boxes.push(setPill(pl, symHtml(q.sym) + ' = ' + nN(q.mag), q.agent + ' on crate', function(pw, ph){
          if(key === 'normal') return [D.x - pw - 10, Math.min(tip[1] - ph / 2, D.y - ph - 12)];
          if(key === 'grav') return [D.x + 10, Math.max(D.y + 26, tip[1] - ph)];
          if(key === 'applied') return [Math.max(D.x + 10, tip[0] - pw), D.y - ph - 18];
          return [Math.min(D.x - pw - 10, tip[0]), D.y + 14];
        }));
        pl.setAttribute('data-k', key);
      });
      hideUnused(arrows, keep); hideUnused(pills, kp); dot();
      // the velocity: beside the crate, not on the diagram
      gFg.querySelector('.fb2-vel').style.display = 'none';
      var spd = layer.el.querySelector('.fb2-spd');
      if(spd){ var tx = T.F(s.v, 1); if(spd.__t !== tx){ spd.querySelector('.fb2-spd-n').textContent = 'v = ' + tx + ' m/s'; spd.__t = tx; }
        var va = spd.querySelector('.fb2-spd-a'); va.style.width = n1(s.v > 0.005 ? 10 + 46 * clamp(s.v / VMAX, 0, 1) : 0) + 'px'; va.hidden = !(s.v > 0.005); }
      title.textContent = 'A worker pushes a ' + s.m + ' kilogram crate. Forces on the crate: ' + f.forces.map(function(q){ return symSay(q.sym) + ' ' + nN(q.mag) + ' from the ' + q.agent; }).join(', ') + '. Speed ' + T.F(s.v, 1) + ' meters per second.';
    }
    function dot(){
      var d = gArr.querySelector('.fb2-dot');
      if(!d) d = svgEl('circle', 'fb2-dot');
      gArr.appendChild(d);
      attrs(d, { cx: G.D.x, cy: G.D.y, r: 5.5 });
    }

    /* ---------------------------------------------------------------- tab 2: draw it */
    function sitHas(kind){
      var fs = drawForces(st.draw.sit).forces;
      if(kind === 'fric') return fs.filter(function(f){ return f.type === 'fs' || f.type === 'fk'; })[0] || null;
      return fs.filter(function(f){ return f.type === kind; })[0] || null;
    }
    function hintOf(a){
      if(!a.kind) return { a: 'Tap to say', b: 'which force', role: 'none' };
      if(a.kind === 'net') return { a: 'Net force', b: 'not a force: no agent', role: 'warn' };
      var twin = st.draw.arrows.filter(function(o){ return o.kind === a.kind; });
      var real = sitHas(a.kind);
      if(!real){
        var why = { fric: st.draw.sit === 'rest' ? 'nothing tries to slide it' : 'no friction here', tension: 'no rope here', applied: st.draw.sit === 'rope' ? 'the rope pulls, not a push' : 'nobody pushes', normal: 'no surface pushes', grav: 'Earth always pulls' }[a.kind];
        return { a: KINDS.filter(function(x){ return x.k === a.kind; })[0].t, b: why, role: 'warn' };
      }
      if(twin.length > 1 && twin[0] !== a) return { a: symHtml(real.sym) + ' twice?', b: twiceWhy(real), role: 'warn' };
      return { a: symHtml(real.sym), b: real.agent + ' on crate', role: ROLE[real.type] };
    }
    function twiceWhy(f){
      if(f.type === 'fs' || f.type === 'fk') return 'friction acts only once';
      var who = f.agent === 'Earth' ? 'Earth' : 'the ' + f.agent;
      return who + ' ' + (f.type === 'grav' || f.type === 'tension' ? 'pulls' : 'pushes') + ' only once';
    }
    function drawGeo(a){ var r = a.ang * Math.PI / 180; return [G.D.x + Math.cos(r) * a.len, G.D.y - Math.sin(r) * a.len]; }
    function paintDraw(){
      var g = G, s = st.draw, k = g.k, p = SITP[s.sit], D = g.D;
      ['.fb2-joints', '.fb2-stripe', '.fb2-racks'].forEach(function(c){ gMov.querySelector(c).removeAttribute('transform'); });
      var cr = gFg.querySelector('.fb2-crate'); cr.setAttribute('transform', 'translate(' + n1(g.cx) + ' ' + n1(g.gy) + ')');
      cr.querySelector('.fb2-stencil').textContent = p.m + ' kg';
      attrs(gFg.querySelector('.fb2-shadow'), { cx: g.cx, cy: g.gy + 2, rx: g.cw * 0.6, ry: 6 * k });
      var wk = gFg.querySelector('.fb2-worker'), rope = gFg.querySelector('.fb2-rope');
      if(s.sit === 'stuck' || s.sit === 'slide'){ wk.style.display = ''; paintWorker(wk, g.cx - g.cw / 2, g.gy - 0.55 * g.ppm, g.ppm, s.sit === 'slide' ? 0.9 : 0, 'push'); rope.innerHTML = ''; }
      else if(s.sit === 'rope'){
        var ax = g.cx + g.cw / 2, ay = D.y, Lr = Math.min((g.W - ax - 16) / Math.cos(Math.PI / 6), 1.0 * g.ppm), ex = ax + Lr * Math.cos(Math.PI / 6), ey = ay - Lr * 0.5;
        rope.innerHTML = '<path class="fb2-ropel" d="M' + n1(ax - 6 * k) + ' ' + n1(ay) + ' L' + n1(ex) + ' ' + n1(ey) + '"/><circle class="fb2-knot" cx="' + n1(ax - 4 * k) + '" cy="' + n1(ay) + '" r="' + n1(4 * k) + '"/>';
        // the worker stands past the rope's end, mostly off the picture on a narrow stage
        wk.style.display = ''; paintWorker(wk, ex, ey, g.ppm, 0, 'pull');
      } else { wk.style.display = 'none'; rope.innerHTML = ''; }
      // motion marks for the sliding situations (the crate moves to the right)
      var vg = gFg.querySelector('.fb2-vel');
      if(s.sit === 'slide' || s.sit === 'rope'){
        var vy = g.gy - g.ch - 14 * k, vx = g.cx - g.cw / 2, vL = g.cw * 0.55;
        vg.innerHTML = '<path class="fb2-v" d="M' + n1(vx) + ' ' + n1(vy) + ' H' + n1(vx + vL - 9) + '"/><polygon class="fb2-vh" points="' + n1(vx + vL) + ',' + n1(vy) + ' ' + n1(vx + vL - 10) + ',' + n1(vy - 5.5) + ' ' + n1(vx + vL - 10) + ',' + n1(vy + 5.5) + '"/>';
        vg.style.display = '';
      } else vg.style.display = 'none';
      var keep = {}, kp = {}, w = Math.max(3, 4 * Math.min(k, 1.3));
      // the real forces, under the student's own (wide, light bands in each force's colour, to the same scale)
      var real = drawForces(s.sit).forces;
      if(s.show) real.forEach(function(q){
        var key = 'r-' + q.type, L = q.mag * g.ppD;
        var a2 = arrowNode(key, 'is-real f-' + ROLE[q.type]); setArrow(a2, D.x, D.y, q.ang, L, w * 3.2, w * 4.2); keep[key] = 1;
        a2.setAttribute('data-mag', q.mag.toFixed(3));
        var pl = pillNode(key, ROLE[q.type]); kp[key] = 1;
        var tip = [D.x + Math.cos(q.ang * Math.PI / 180) * L, D.y - Math.sin(q.ang * Math.PI / 180) * L], hz = Math.abs(Math.cos(q.ang * Math.PI / 180)) > 0.5;
        setPill(pl, symHtml(q.sym) + ' = ' + nN(q.mag), q.agent + ' on crate', function(pw, ph){
          if(q.type === 'normal') return [D.x - pw / 2, tip[1] - ph - 6];
          if(q.type === 'grav') return [D.x + 12, Math.max(D.y + 26, tip[1] - ph)];
          if(q.type === 'applied' || q.type === 'tension') return [Math.max(D.x + 12, tip[0] - pw * (hz ? 1 : 0.5)), Math.min(tip[1], D.y) - ph - 18];
          return [Math.min(D.x - pw - 12, tip[0]), D.y + 16];
        });
      });
      // the student's arrows; their pills go where no knob, dot or other pill is (tried in order)
      var taken = s.show ? [] : s.arrows.map(function(a){ var r = a.ang * Math.PI / 180, kx = D.x + Math.cos(r) * (a.len + 14), ky = D.y - Math.sin(r) * (a.len + 14); return { x: kx - 17, y: ky - 17, w: 34, h: 34 }; });
      taken.push({ x: D.x - 9, y: D.y - 9, w: 18, h: 18 });
      function hit(b){ var o = 0; taken.forEach(function(t){ var ox = Math.min(b.x + b.w, t.x + t.w) - Math.max(b.x, t.x) + 4, oy = Math.min(b.y + b.h, t.y + t.h) - Math.max(b.y, t.y) + 4; if(ox > 0 && oy > 0) o += ox * oy; }); return o; }
      s.arrows.forEach(function(a, i){
        var key = 'm-' + a.id, role = a.kind ? (a.kind === 'fric' ? 'fric' : ROLE[a.kind] || 'none') : 'none';
        var a2 = arrowNode(key, 'is-mine', gMine); a2.setAttribute('class', 'fb2-a is-mine f-' + role); setArrow(a2, D.x, D.y, a.ang, a.len, w); keep[key] = 1;
        a2.setAttribute('data-id', a.id);
        if(!s.show){
          var hn = hintOf(a), pl = pillNode(key, hn.role); kp[key] = 1;
          var tip = drawGeo(a), ux = Math.cos(a.ang * Math.PI / 180), uy = -Math.sin(a.ang * Math.PI / 180);
          // beside the arrow near its tip (above a level arrow, right of an upright one), else the other side, else
          // past the knob, else further down the arrow: the first spot clear of knobs, the dot and placed pills
          var nx = -uy, ny = ux; if(ny > 0.3) { nx = -nx; ny = -ny; } if(Math.abs(ux) < 0.3 && nx < 0){ nx = -nx; ny = -ny; }
          var bx = setPill(pl, hn.a, hn.b, function(pw, ph){
            var off = Math.abs(nx) * pw / 2 + Math.abs(ny) * ph / 2 + 10, far = Math.abs(ux) * pw / 2 + Math.abs(uy) * ph / 2 + 36, best = null, bo = 1e12;
            var cands = [[0.72, 1], [0.72, -1], [-1, 0], [0.4, 1], [0.4, -1], [1, 1], [1, -1]];
            [20, -20, 40, -40, 65, -65, 90, -90].forEach(function(dg){ cands.push([-2, dg, 0]); cands.push([-2, dg, 34]); });
            cands.some(function(c){
              var cx, cy;
              if(c[0] === -2){ var r2 = (a.ang + c[1]) * Math.PI / 180, R2 = a.len + far + c[2]; cx = D.x + Math.cos(r2) * R2; cy = D.y - Math.sin(r2) * R2; }
              else { cx = c[0] < 0 ? D.x + ux * (a.len + far) : D.x + ux * a.len * c[0] + nx * off * c[1]; cy = c[0] < 0 ? D.y + uy * (a.len + far) : D.y + uy * a.len * c[0] + ny * off * c[1]; }
              var b = { x: clamp(cx - pw / 2, 4, G.W - pw - 4), y: clamp(cy - ph / 2, 4, G.H - ph - 4), w: pw, h: ph }, o = hit(b);
              if(o < bo){ bo = o; best = b; } return o === 0;
            });
            taken.push(best); return [best.x, best.y];
          });
          pl.setAttribute('data-id', a.id);
          a.pill = bx;
        }
      });
      hideUnused(arrows, keep); hideUnused(pills, kp); dot();
      s.arrows.forEach(function(a){ var h = H_['tip' + a.id]; if(h) h.hide(!!s.show); });
      var gl = s.glow, tnow = now();
      box.classList.toggle('is-glow-floor', !!(gl.floor && tnow - gl.floor < 1400));
      box.classList.toggle('is-glow-rope', !!(gl.rope && tnow - gl.rope < 1400));
      box.classList.toggle('is-glow-worker', !!(gl.worker && tnow - gl.worker < 1400));
      title.textContent = 'Draw it: ' + SITU.filter(function(x){ return x.value === s.sit; })[0].label.toLowerCase() + '. ' + s.arrows.length + ' arrows drawn' + (s.arrows.length ? ': ' + s.arrows.map(function(a){ var h = hintOf(a); return h.a.replace(/<[^>]+>/g, '') + ' ' + dirText(a.ang); }).join(', ') : '') + '.' + (s.show ? ' The forces on the crate: ' + real.map(function(q){ return symSay(q.sym) + ' ' + nN(q.mag) + ' from the ' + q.agent; }).join(', ') + '.' : '');
    }
    function spreadPills(){
      var list = st.draw.arrows.filter(function(a){ return a.pill; });
      for(var pass = 0; pass < 4; pass++) for(var i = 0; i < list.length; i++) for(var j = i + 1; j < list.length; j++){
        var a = list[i].pill, b = list[j].pill;
        var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 5, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 5;
        if(ox > 0 && oy > 0){ var dy = (b.y >= a.y ? 1 : -1) * oy; b.y = clamp(b.y + dy, 4, G.H - b.h - 4); if(Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 5 > 0) b.y = clamp(a.y - b.h - 5, 4, G.H - b.h - 4); movePill(list[j]); }
      }
    }
    function movePill(a){ var g2 = pills['m-' + a.id]; if(!g2) return; var p = a.pill; attrs(g2.firstChild, { x: p.x, y: p.y }); attrs(g2.childNodes[1], { x: p.x + 8, y: p.y + 15 }); attrs(g2.childNodes[2], { x: p.x + 8, y: p.y + 30 }); }

    /* ---------------------------------------------------------------- the controls on the picture */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle, .tk2-drag, .fb2-seg, .fb2-spd, .fb2-menu, .fb2-ptap, .fb2-sits').forEach(function(e){ e.remove(); }); H_ = {}; }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var g = G;
      if(st.tab === 'push'){
        H_.push = K.handle(layer, { key: 'apphys-fbd-push', chip: false, label: 'Push: drag the tip of the push arrow, or use the arrow keys', value: st.push.push, min: 0, max: PMAX, step: 1,
          at: function(v){ return [g.D.x + v * g.ppN + 20, g.D.y]; },
          pick: function(x){ return clamp(Math.round((x - 20 - g.D.x) / g.ppN), 0, PMAX); },
          dir: function(){ return 0; },
          keys: function(v, key, shift){ var d = shift ? 25 : 5; if(key === 'ArrowRight' || key === 'ArrowUp') return Math.min(PMAX, v + d); if(key === 'ArrowLeft' || key === 'ArrowDown') return Math.max(0, v - d); if(key === 'PageUp') return Math.min(PMAX, v + 50); if(key === 'PageDown') return Math.max(0, v - 50); if(key === 'Home') return 0; if(key === 'End') return PMAX; return undefined; },
          valuetext: function(v){ return 'push ' + v + ' newtons'; },
          onStart: function(){ hideCue(true); tourDid('drag'); cause.take(null); causeQ = ''; paintCause(); },
          onInput: function(v){ setPush(v); } });
        var seg = document.createElement('div'); seg.className = 'fb2-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Crate load');
        seg.innerHTML = '<span class="fb2-seg-l" aria-hidden="true">Load</span>' + LOADS.map(function(m){ return '<button type="button" class="fb2-segb" data-m="' + m + '" aria-pressed="' + (m === st.push.m) + '" aria-label="Load the crate to ' + m + ' kilograms">' + m + ' kg</button>'; }).join('');
        seg.addEventListener('click', function(e){ var b = e.target.closest('.fb2-segb'); if(!b) return; hideCue(true); tourDid('load'); cause.take(null); st.push.m = +b.getAttribute('data-m'); seg.querySelectorAll('.fb2-segb').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); paintPush(); paintCause(); kick(); });
        layer.el.appendChild(seg);
        var spd = document.createElement('p'); spd.className = 'fb2-spd'; spd.setAttribute('aria-hidden', 'true'); spd.innerHTML = '<span class="fb2-spd-n">v = 0.0 m/s</span><span class="fb2-spd-a" hidden></span>'; layer.el.appendChild(spd);
      } else {
        var sits = document.createElement('label'); sits.className = 'fb2-sits';
        sits.innerHTML = '<span class="fb2-sits-l">Situation</span><select class="fb2-sitsel">' + SITU.map(function(x){ return '<option value="' + x.value + '"' + (x.value === st.draw.sit ? ' selected' : '') + '>' + x.label + '</option>'; }).join('') + '</select>';
        sits.querySelector('select').addEventListener('change', function(e){ hideCue(true); setSit(e.target.value); });
        layer.el.appendChild(sits);
        st.draw.arrows.forEach(function(a){ tipHandle(a); });
      }
      placeControls();
    }
    function placeControls(){
      if(!kit || !G) return;
      var sc = layer.scale(), g = G;
      Object.keys(H_).forEach(function(k){ if(H_[k] && H_[k].place) H_[k].place(); });
      var seg = layer.el.querySelector('.fb2-seg');
      if(seg){ seg.style.left = ''; seg.style.right = '8px'; seg.style.top = '8px'; }
      var spd = layer.el.querySelector('.fb2-spd'); if(spd){ spd.style.right = '8px'; spd.style.top = (seg ? seg.offsetHeight + 14 : 8) + 'px'; }
      var sits = layer.el.querySelector('.fb2-sits'); if(sits){ sits.style.left = '8px'; sits.style.top = '8px'; }
      placeMenu();
    }
    function setPush(v){
      var s = st.push;
      // a detent: while it slides, a push within 2.5 N of kinetic friction is set equal to it (steady speed is reachable)
      var fk = MU_K * s.m * GX;
      if(s.slide && Math.abs(v - fk) < 2.5) v = fk;
      s.push = v; s.letgo = 0;
      if(cause.el.classList.contains('is-take')) cause.take(null);
      if(red()) s.shown = v;
      kick(); paintCause();
    }

    /* Draw it: a tip knob per arrow (direction in 5° steps and length together, encoded in one value). */
    function enc(a){ return Math.round(a.ang / 5) * 1000 + Math.round(a.len); }
    function dec(v){ return { ang: ((Math.floor(v / 1000) * 5) % 360 + 360) % 360, len: v % 1000 }; }
    function tipHandle(a){
      if(!kit) return;
      var g = G, h = K.handle(layer, { key: a === st.draw.arrows[0] ? 'apphys-fbd-tip' : null, chip: false, quiet: false, label: 'Arrow tip: drag to aim and size it. Left and right turn it, up and down change its length, Delete removes it.',
        value: enc(a), min: 0, max: 71999, step: 1,
        at: function(v){ var d = dec(v), r = d.ang * Math.PI / 180; return [g.D.x + Math.cos(r) * (d.len + 14), g.D.y - Math.sin(r) * (d.len + 14)]; },
        pick: function(x, y){ var dx = x - g.D.x, dy = g.D.y - y, L = Math.hypot(dx, dy) - 14; var an = (Math.round(Math.atan2(dy, dx) * 180 / Math.PI / 5) * 5 + 360) % 360; return Math.round(an / 5) * 1000 + Math.round(clamp(L, 16, g.maxL)); },
        dir: function(v){ return -dec(v).ang; },
        keys: function(v, key, shift){ var d = dec(v); if(key === 'ArrowLeft') d.ang = (d.ang + (shift ? 45 : 5)) % 360; else if(key === 'ArrowRight') d.ang = (d.ang - (shift ? 45 : 5) + 360) % 360; else if(key === 'ArrowUp') d.len = Math.min(g.maxL, d.len + 6); else if(key === 'ArrowDown') d.len = Math.max(16, d.len - 6); else return undefined; return Math.round(d.ang / 5) * 1000 + Math.round(d.len); },
        valuetext: function(v){ var d = dec(v); return (hintOf(a).a.replace(/<[^>]+>/g, '')) + ', pointing ' + dirText(d.ang) + ', length ' + d.len; },
        onStart: function(){ hideCue(true); closeMenu(); },
        onInput: function(v){ var d = dec(v); a.ang = d.ang; a.len = d.len; paintDraw(); paintCause(); },
        onEnd: function(){ if(!a.kind) openMenu(a); } });
      h.el.classList.add('fb2-tip');
      h.knob.addEventListener('keydown', function(e){ if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); removeArrow(a); } else if(e.key === 'Enter'){ e.preventDefault(); openMenu(a); } });
      h.el.setAttribute('data-id', a.id);
      H_['tip' + a.id] = h;
      return h;
    }
    function newArrow(ang, len, menu){
      var s = st.draw, a = { id: ++s.uid, ang: ang, len: len, kind: null };
      s.arrows.push(a); paintDraw(); var h = tipHandle(a); placeControls(); paintCause();
      if(menu) openMenu(a);
      return { a: a, h: h };
    }
    function removeArrow(a){
      var s = st.draw; s.arrows = s.arrows.filter(function(x){ return x !== a; });
      var h = H_['tip' + a.id]; if(h) h.el.remove(); delete H_['tip' + a.id];
      closeMenu(); paintDraw(); paintCause(); say('Arrow removed. ' + s.arrows.length + ' drawn.');
      var nx = layer.el.querySelector('.fb2-tip .tk2-knob'); (nx || addB).focus({ preventScroll: true });
    }
    /* the menu of what a drawn arrow is, beside its tip */
    function openMenu(a){
      closeMenu();
      var m = document.createElement('div'); m.className = 'fb2-menu'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'What is this arrow?');
      m.innerHTML = '<p class="fb2-menu-h">What is this arrow?</p><div class="fb2-menu-g" data-ls-allchips>' + KINDS.map(function(x){ return '<button type="button" class="fb2-mb" data-k="' + x.k + '" aria-pressed="' + (a.kind === x.k) + '">' + x.t + '</button>'; }).join('') + '</div><button type="button" class="fb2-mb is-del">Remove</button>';
      m.addEventListener('click', function(e){
        var b = e.target.closest('.fb2-mb'); if(!b) return;
        if(b.classList.contains('is-del')){ removeArrow(a); return; }
        a.kind = b.getAttribute('data-k'); tourDid('kind');
        var real = sitHas(a.kind); if(real) st.draw.glow[real.agent === 'worker' ? 'worker' : real.agent] = now();
        closeMenu(); paintDraw(); paintCause(); kick();
        var h = hintOf(a); say(h.a.replace(/<[^>]+>/g, '') + ': ' + h.b + '.');
        var kn = H_['tip' + a.id]; if(kn) kn.knob.focus({ preventScroll: true });
      });
      m.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ closeMenu(); var kn = H_['tip' + a.id]; if(kn) kn.knob.focus({ preventScroll: true }); } });
      layer.el.appendChild(m); st.draw.menu = { a: a, el: m };
      placeMenu();
      var f = m.querySelector('.fb2-mb'); if(f) f.focus({ preventScroll: true });
    }
    function closeMenu(){ if(st.draw.menu){ st.draw.menu.el.remove(); st.draw.menu = null; } }
    function placeMenu(){
      var mm = st.draw.menu; if(!mm || !G) return;
      var sc = layer.scale(), tip = drawGeo(mm.a), r = mm.el.getBoundingClientRect(), bw = G.W * sc, bh = G.H * sc;
      var ux = Math.cos(mm.a.ang * Math.PI / 180);
      var x = tip[0] * sc + (ux >= 0 ? 26 : -26 - r.width), y = tip[1] * sc - r.height / 2;
      if(x + r.width > bw - 6) x = tip[0] * sc - 26 - r.width;
      if(x < 6) x = clamp(tip[0] * sc + 26, 6, bw - r.width - 6);
      mm.el.style.left = n1(clamp(x, 6, Math.max(6, bw - r.width - 6))) + 'px'; mm.el.style.top = n1(clamp(y, 6, Math.max(6, bh - r.height - 6))) + 'px';
    }
    function setSit(v){
      var s = st.draw; s.sit = v; s.arrows.forEach(function(a){ var h = H_['tip' + a.id]; if(h) h.el.remove(); delete H_['tip' + a.id]; }); s.arrows = []; s.show = false;
      closeMenu(); cause.take(null);
      var sel = layer.el.querySelector('.fb2-sitsel'); if(sel && sel.value !== v) sel.value = v;
      fadeBox(); paintDraw(); paintButtons(); paintCause();
      say(SITU.filter(function(x){ return x.value === v; })[0].label + '. Draw the forces on the crate.');
    }
    // drawing: a press on or near the dot starts a new arrow and the drag sizes it
    var drawing = null;
    box.addEventListener('pointerdown', function(e){
      if(st.tab !== 'draw' || !G || e.button > 0 || e.target.closest('.tk2-knob, .tk2-hit, .fb2-menu, .fb2-sits, .tk2-cue, button, select')) return;
      var r = svg.getBoundingClientRect(), k2 = r.width / G.W, px = (e.clientX - r.left) / k2, py = (e.clientY - r.top) / k2;
      // a tap on a pill reopens its menu
      var pe = document.elementFromPoint(e.clientX, e.clientY), pl = pe && pe.closest && pe.closest('.fb2-pill');
      if(pl && pl.getAttribute('data-id')){ var a0 = st.draw.arrows.filter(function(x){ return String(x.id) === pl.getAttribute('data-id'); })[0]; if(a0){ e.preventDefault(); openMenu(a0); return; } }
      if(Math.hypot(px - G.D.x, py - G.D.y) > Math.max(34, 26 / k2 * 1.2)) { closeMenu(); return; }
      e.preventDefault(); hideCue(true); closeMenu(); tourDid('draw');
      var made = newArrow(90, 0, false); drawing = { a: made.a, id: e.pointerId };
      try{ box.setPointerCapture(e.pointerId); }catch(x){}
    });
    box.addEventListener('pointermove', function(e){
      if(!drawing || e.pointerId !== drawing.id) return;
      var r = svg.getBoundingClientRect(), k2 = r.width / G.W, px = (e.clientX - r.left) / k2, py = (e.clientY - r.top) / k2, a = drawing.a;
      var dx = px - G.D.x, dy = G.D.y - py, L = Math.hypot(dx, dy);
      a.ang = (Math.round(Math.atan2(dy, dx) * 180 / Math.PI / 5) * 5 + 360) % 360; a.len = Math.round(clamp(L, 0, G.maxL));
      paintDraw(); placeControls();
    });
    function endDraw(e){
      if(!drawing || (e && e.pointerId !== drawing.id)) return;
      var a = drawing.a; drawing = null;
      if(a.len < 16){ removeArrow(a); return; }
      paintDraw(); placeControls(); paintCause(); openMenu(a);
    }
    box.addEventListener('pointerup', endDraw); box.addEventListener('pointercancel', endDraw);
    addB.addEventListener('click', function(){ hideCue(true); var used = st.draw.arrows.map(function(a){ return a.ang; }), ang = [90, 270, 0, 180, 45, 135].filter(function(x){ return used.indexOf(x) < 0; })[0]; var m = newArrow(ang == null ? 60 : ang, Math.round(Math.min(G.maxL, 70 * G.k)), true); });
    showB.addEventListener('click', function(){ var s = st.draw; s.show = !s.show; closeMenu(); tourDid('show'); fadeArr(); paintDraw(); paintButtons(); paintCause(); if(s.show){ say(cause.text()); } });
    again.addEventListener('click', function(){
      hideCue(true); cause.take(null);
      if(st.tab === 'push'){ var s = st.push; s.push = 0; s.letgo = 0; s.v = 0; s.slide = false; s.stopped = false; s.m = 40; if(red()) s.shown = 0; if(H_.push) H_.push.value(0, false); layer.el.querySelectorAll('.fb2-seg .fb2-segb').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === '40')); }); kick(); }
      else setSit(st.draw.sit);
      paintCause();
    });

    /* ---------------------------------------------------------------- the loop */
    function kick(){ if(!raf){ lastT = 0; raf = requestAnimationFrame(loop); } }
    function loop(ts){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]')) return;
      var dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if(st.tab === 'push'){
        stepPush(dt);
        paintPush(); paintCause(); placeControls();
        if(pushBusy()) raf = requestAnimationFrame(loop);
      } else {
        paintDraw();
        var gl = st.draw.glow, tn = now();
        if(Object.keys(gl).some(function(k){ return tn - gl[k] < 1500; })) raf = requestAnimationFrame(loop);
      }
    }
    function stopAll(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } closeMenu(); drawing = null; }
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    function fadeArr(){ box.classList.remove('is-fadea'); void box.offsetWidth; box.classList.add('is-fadea'); }

    /* ---------------------------------------------------------------- the cause line, from the drawn state */
    var causeQ = '';
    function narrow(){ return (window.innerWidth || 1000) < 640; }
    function paintCause(){
      if(!kit || !G || cause.el.classList.contains('is-take')) return;
      var parts, pre = '', res = '';
      if(st.tab === 'push'){
        var s = st.push, f = pushForces({ m: s.m, push: s.shown, slide: s.slide, v: s.v }), P = s.shown, nm = narrow();
        if(!s.slide){
          var fs = Math.min(P, f.lim);
          pre = (nm ? 'Grip up to ' : 'Friction can grip up to ') + nN(f.lim) + ':';
          parts = [{ t: 'push ' + nN(P), role: 'push' }, { t: (nm ? 'friction ' : 'static friction ') + nN(fs), role: 'fric', join: '-' }, { t: 'net 0', role: 'net' }, { t: P > 0.5 ? 'stays put' : 'at rest', role: 'res' }];
          res = 'rest';
        } else {
          var net = P - f.fk, eq = Math.abs(net) < 1e-6;
          pre = s.letgo && now() - s.letgo < 6000 && P < 0.5 ? (nm ? 'Too fast, let go:' : 'Too fast to keep up, the worker let go:') : 'Sliding:';
          parts = [{ t: 'push ' + nN(P), role: 'push' }, { t: (nm ? 'friction ' : 'kinetic friction ') + nN(f.fk), role: 'fric', join: '-' }, { t: eq ? 'net 0' : 'net ' + nN(Math.abs(net)) + (net > 0 ? ' right' : ' left'), role: 'net' },
            { t: eq ? (nm ? 'steady speed' : 'keeps a steady speed') : net > 0 ? 'speeds up' : 'slows down', role: 'res' }];
          res = eq ? 'steady' : net > 0 ? 'up' : 'down';
        }
      } else {
        var d = st.draw, real = drawForces(d.sit).forces, named = d.arrows.filter(function(a){ return a.kind; });
        if(!d.show){
          var un = d.arrows.length - named.length;
          pre = d.arrows.length ? 'You drew:' : '';
          parts = d.arrows.length ? named.map(function(a, i){ return { t: KNAME[a.kind], role: a.kind === 'fric' ? 'fric' : ROLE[a.kind], join: i ? '+' : '' }; }).concat(un ? [{ t: un + ' not named yet', role: 'ink', join: named.length ? '+' : '' }] : []).concat(narrow() && d.arrows.length > 3 ? [] : [{ t: 'compare: Show the forces', role: 'res' }])
            : [{ t: 'Drag from the dot', role: 'ink' }, { t: 'one arrow for each force', role: 'res' }];
          res = 'draw';
        } else {
          var net2 = real.reduce(function(acc, q){ return { x: acc.x + q.mag * Math.cos(q.ang * Math.PI / 180), y: acc.y + q.mag * Math.sin(q.ang * Math.PI / 180) }; }, { x: 0, y: 0 }), nx = Math.abs(net2.x) < 1e-6 ? 0 : net2.x;
          pre = narrow() ? '' : 'On the crate:';
          parts = real.map(function(q, i){ return { t: narrow() ? KNAME[q.type === 'fs' || q.type === 'fk' ? 'fric' : q.type] : FNAME[q.type], role: ROLE[q.type], join: i ? '+' : '' }; }).concat([{ t: nx ? 'net ' + nN(Math.abs(nx)) + (nx > 0 ? ' right' : ' left') : 'net 0', role: 'net' }, { t: nx ? 'speeds up' : narrow() ? 'no change' : 'no change in motion', role: 'res' }]);
          res = 'shown';
        }
      }
      var q = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts, pre); cause.el.setAttribute('data-res', res);
    }
    function take(){
      if(!kit || st.tab !== 'push') return;
      causeQ = '';
      cause.take('Balanced forces: no change in motion. Unbalanced: it speeds up or slows down.');
      say('The crate stopped. Balanced forces mean no change in motion; unbalanced forces speed it up or slow it down.');
    }
    function paintButtons(){
      var d = st.tab === 'draw';
      showB.hidden = !d; addB.hidden = !d;
      showB.textContent = st.draw.show ? 'Hide the forces' : 'Show the forces';
      showB.setAttribute('aria-pressed', String(!!st.draw.show));
      again.textContent = d ? 'Clear my arrows' : 'Start over';
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec fb2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="fb2-howit">' + (data.howItWorks || '') + '</div>' +
      '<h3 class="ls-title-l">The numbers in this picture</h3><ul class="fb2-list">' +
      '<li>g = 9.8 m/s² (the equations sheet). The crate holds 20, 40 or 60 kg, so F<sub>g</sub> = mg is 196, 392 or 588 N, and on a level floor with a level push F<sub>N</sub> = mg.</li>' +
      '<li>Wood on concrete: μ<sub>s</sub> = 0.50 and μ<sub>k</sub> = 0.40 here (measured values vary with the wood and the floor). Static friction matches the push up to μ<sub>s</sub>F<sub>N</sub> (196 N for 40 kg); once the crate slides, kinetic friction is μ<sub>k</sub>F<sub>N</sub> (157 N for 40 kg) whatever the push.</li>' +
      '<li>All arrows start at the crate’s dot and are drawn to one scale, so equal forces are equal lengths. Only whole forces are drawn, never their components, and never a net force: the net force is in the line under the picture.</li>' +
      '<li>While the crate slides, a push within 2.5 N of kinetic friction is set equal to it, so a steady speed can be reached by hand. The worker can keep up to 6 m/s; faster than that he lets go.</li>' +
      '<li>Draw it uses the same rules: F<sub>g</sub> from Earth, F<sub>N</sub> and friction from the floor, F<sub>A</sub> from the worker, F<sub>T</sub> from the rope. Nothing you draw is graded; Show the forces lays the real ones under yours at the same scale. Test yourself grades every force.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">Push the crate: Tab to the push arrow’s knob; the arrow keys change the push by 5 N (Shift by 25 N), Home and End go to 0 and 300 N. Draw it: New arrow adds one; on its tip knob, left and right turn it 5° (Shift 45°), up and down change its length, Delete removes it; Enter on a label opens the menu of what it is.</p>';
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      ['push', 'draw'].forEach(function(k){
        cues[k] = K.cue(layer, { key: 'apphys-fbd-' + k, text: CUE[k], side: k === 'push' ? 'left' : 'above', at: function(){
          if(!G) return [0, 0];
          if(k === 'push') return [G.D.x + st.push.push * G.ppN + 4, G.D.y];
          return [G.D.x, G.D.y - 16];
        } });
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.push = K.tour({ key: 'apphys-fbd-push', label: 'Show me how', steps: [
        { id: 'drag', text: 'Drag the tip of the push arrow. Static friction grows to match it, so nothing moves.', target: function(){ return kr('.tk2-handle .tk2-knob'); } },
        { id: 'slide', text: 'Push past the friction limit: the crate slides, friction drops, and the crate speeds up.', target: function(){ return kr('.fb2-a.f-fric'); } },
        { id: 'load', text: 'A heavier load: bigger F_g, bigger F_N, and more friction before it slides.', target: function(){ return kr('.fb2-seg'); } }] });
      tours.draw = K.tour({ key: 'apphys-fbd-draw', label: 'Show me how', steps: [
        { id: 'draw', text: 'Drag out from the crate’s dot to draw a force.', target: function(){ return kr('.fb2-dot'); } },
        { id: 'kind', text: 'Say what it is. The label names who exerts it, or why there is no such force here.', target: function(){ return kr('.fb2-menu') ; } },
        { id: 'show', text: 'Show the forces lays the real ones under yours, to the same scale.', target: function(){ return showB.getBoundingClientRect(); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 26;
    }
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, phone = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(clamp(availH(), phone ? 340 : 400, phone ? 560 : 640)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(420, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H;
      if(sig === built){ placeControls(); paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G = geo(W, H, phone);
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
    }
    function paint(){ if(!G) return; if(st.tab === 'push') paintPush(); else paintDraw(); paintCause(); placeControls(); }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopAll(); cause.take(null);
      st.tab = v; built = '';
      stage.setAttribute('data-tab', v);
      box.classList.toggle('is-draw', v === 'draw');
      if(head) head.purpose(PURPOSE[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      fadeBox(); layout(); paintButtons(); paintCause();
      if(user) T.event('apphys-tool-drive', { tool: SLUG, drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active())) cue.show(); }, 60);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopAll(); if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); paintButtons(); kick(); if(cue && !(tour && tour.active())) cue.show(); }, 30);
    }

    stage.__fb = { st: st, geo: function(){ return G; }, pushForces: pushForces, drawForces: drawForces, newArrow: newArrow, openMenu: openMenu, setSit: setSit, layout: layout };
    stage.setAttribute('data-tab', 'push');
    paintButtons();
    return {
      shown: shown, stop: stopAll,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); paintButtons(); paintCause(); if(cue) cue.show(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* ------------------------------------------------------- test yourself */
  function seedFromUrl(){ try{ var m = /[?&#]seed=(\d+)/.exec(location.search + location.hash); if(m) return +m[1]; }catch(e){} return 0; }
  function freshSeed(){ return 10000 + Math.floor(Math.random() * 89999); }

  function quiz(host, data){
    var contexts = data.contexts || [], seed = seedFromUrl() || freshSeed(), only = '', LS = T.studioOf(host);
    var allScenes = FB.ORDER.filter(function(s){ return contexts.some(function(c){ return (c.scenes || []).indexOf(s) > -1; }); });
    host.innerHTML = '<section class="bt-problem fb-q" aria-labelledby="fbq-h"><h2 id="fbq-h" class="sr-only">Test yourself: draw the free-body diagram</h2>' +
      '<div class="fb-qstage"><div class="fb-stage"><svg class="phys-scene fb-svg fb-build" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-labelledby="fbq-d"><title id="fbq-d">Your free-body diagram</title><g class="fb-bg"></g><g class="fb-layer"></g></svg></div><p class="sr-only fb-qlive" aria-live="polite"></p></div>' +
      '<div class="fb-qdock"><div class="fb-done" hidden></div><div class="fb-step"></div><div class="bt-next fb-next"></div></div>' +
      '<div class="fb-qwhy"><h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here once every step is answered.</p></div>' +
      '<div class="fb-qdet"><h3 class="ls-title-l">This problem</h3><div class="bt-context fb-qtext"></div><p class="bt-code fb-code"></p><div class="fb-qpick"></div>' +
      '<div class="bt-small fb-keys"><p><b>Drawing without a mouse.</b> Tab to a force arrow, then: ← → turn it (Page Up / Page Down turn 45°), ↑ ↓ make it longer or shorter, Shift + arrow keys move it, Delete removes it. The buttons under the palette do the same.</p></div></div></section>';
    var $ = function(s){ return host.querySelector(s) || (LS ? LS.root.querySelector(s) : null); };
    var svg = $('.fb-build'), bg = $('.fb-bg'), layer = $('.fb-layer'), qlive = T.announcer($('.fb-qlive')), stepEl = $('.fb-step'), nextEl = $('.fb-next'), doneEl = $('.fb-done');
    if(allScenes.length > 1){
      var pk = T.choiceSelect({ label: 'Scenes to practice', options: [{ value: '', label: 'Any scene' }].concat(allScenes.map(function(s){ return { value: s, label: FB.SCENES[s].name }; })), value: '',
        onChange: function(v){ only = v; seed = freshSeed(); load(true); } });
      $('.fb-qpick').appendChild(pk.el);
      T.stdPicker(pk, { label: 'Scene', mode: 'quiz', count: false });
    }
    var std = !!(LS && LS.root.classList.contains('ls-std'));
    if(LS){
      var o = { mode: 'quiz' };
      var stg = document.createElement('div'); stg.className = 'fb-ls-qstage'; stg.appendChild($('.fb-qstage'));
      LS.add('stage', stg, o);
      var dk = $('.fb-qdock'); dk.classList.add('fb-ls-qdock'); LS.add('dock', dk, o);
      var wy = document.createElement('div'); wy.className = 'ls-sec'; wy.appendChild($('.fb-qwhy')); LS.add('why', wy, o);
      var dt = document.createElement('div'); dt.className = 'ls-sec'; dt.appendChild($('.fb-qdet'));
      LS.add('details', dt, o);
    }

    var p, view, sc2, arrows, selId, uid = 0, results, tries, locked, results0;
    function pickCtx(r){
      var ok = contexts.filter(function(c){ return !only || (c.scenes || []).indexOf(only) > -1; });
      return r.pick(ok.length ? ok : contexts);
    }
    function load(focus){
      var r = M.rng(seed), ctx = pickCtx(r);
      p = FB.generate(r, ctx, only || undefined);
      arrows = []; selId = null; results = []; locked = false; tries = 0;
      view = scene(p.scene, p.params, {}, 'fbq');
      var mx = Math.max.apply(null, p.res.forces.map(function(f){ return f.mag; }));
      sc2 = scaleOf(mx);
      $('.fb-qtext').innerHTML = '<p>' + p.text + '</p>';
      $('.fb-code').innerHTML = 'Problem code <b>' + seed + '</b> <a href="?seed=' + seed + '">Link to this problem</a>';
      $('.fb-qwhy').innerHTML = std ? '' : '<h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here once every step is answered.</p>';
      if(std) LS.done(false, 'quiz');
      bg.innerHTML = defs('fbq') + '<g class="fb-muted">' + view.g + '</g><circle class="fb-dot" cx="' + n1(view.dot.x) + '" cy="' + n1(view.dot.y) + '" r="5"/>';
      nextEl.innerHTML = ''; doneEl.hidden = true; doneEl.innerHTML = '';
      if(LS){ LS.pills([], 'left', 'quiz'); LS.pills([], 'right', 'quiz'); }
      stepFbd();
      render();
      if(focus){ var b = stepEl.querySelector('button, select, input'); if(b) b.focus(); }
    }

    /* ---- the drawing ---- */
    function cur(){ return arrows.filter(function(a){ return a.id === selId; })[0] || null; }
    function tip(a){ var v = pv(a.ang, a.len); return { x: a.tx + v.x, y: a.ty + v.y }; }
    function onObj(a){ return Math.hypot(a.tx - view.dot.x, a.ty - view.dot.y) < 2 || view.on(a.tx, a.ty); }
    function label(a){
      var L = FB.labelsOf(p.scene, p.res.obj).filter(function(l){ return l.agent === a.agent && l.rev === !!a.rev; })[0];
      return L ? L.text : 'not labeled yet';
    }
    function describe(a){ return TY[a.type].name + ', ' + label(a) + ', pointing ' + dirText(a.ang) + ', length ' + Math.round(a.len) + (onObj(a) ? '' : ', starting off the object'); }
    function render(keepFocus){
      var fid = keepFocus ? selId : null;
      layer.innerHTML = arrows.map(function(a, i){
        var t = tip(a), v = pv(a.ang, a.len), T0 = TY[a.type], st = a.mark ? ' is-' + a.mark.st : '';
        var lab = a.agent || T0.fam === 'fake' ? sub(T0.sym) : sub(T0.sym) + '?';
        return '<g class="fb-ua' + (a.id === selId ? ' is-sel' : '') + st + '" data-a="' + a.id + '" tabindex="0" role="button" aria-label="' + esc(describe(a)) + (a.mark ? '. ' + (a.mark.st === 'ok' ? 'Correct' : 'Needs a fix, note ' + a.mark.n) : '') + '">' +
          Ln(a.tx, a.ty, t.x, t.y, 'fb-hit', ' data-h="move"') +
          A.arrow(a.tx, a.ty, v.x, v.y, { cls: T0.cls + ' fb-a', width: 4, head: 11 }) +
          '<text class="fb-ulab" x="' + n1(t.x + Math.cos(rad(a.ang)) * 14 + (Math.abs(Math.sin(rad(a.ang))) > 0.7 ? 10 : 0)) + '" y="' + n1(t.y - Math.sin(rad(a.ang)) * 14 + 5) + '" text-anchor="' + (Math.cos(rad(a.ang)) < -0.3 ? 'end' : 'start') + '">' + svgSub(lab) + '</text>' +
          (a.mark ? '<g class="fb-badge"><circle cx="' + n1(t.x - v.x * 0.45) + '" cy="' + n1(t.y - v.y * 0.45) + '" r="10"/><text x="' + n1(t.x - v.x * 0.45) + '" y="' + n1(t.y - v.y * 0.45 + 4) + '" text-anchor="middle">' + (a.mark.st === 'ok' ? '✓' : a.mark.n) + '</text></g>' : '') +
          // An invisible 26-unit hit circle under the tip: about 46 px across on a 360 px phone.
          (locked ? '' : '<circle class="fb-tiphit" cx="' + n1(t.x) + '" cy="' + n1(t.y) + '" r="26" data-h="tip"/><circle class="fb-handle" cx="' + n1(t.x) + '" cy="' + n1(t.y) + '" r="15" data-h="tip"/>') + '</g>';
      }).join('') + (p && p.shown ? '' : '');
      if(fid != null){ var n = layer.querySelector('[data-a="' + fid + '"]'); if(n) n.focus(); }
      edit();
    }
    function svgSub(t){ return String(t).replace(/<sub>(.*?)<\/sub>/g, '<tspan dy="4" font-size="0.75em">$1</tspan><tspan dy="-4"></tspan>'); }
    function add(type){
      var hw = stepEl.querySelector('.fb-how'); if(hw) hw.hidden = true;
      var n = arrows.length, ang = FB.norm(30 + n * 50), a = { id: ++uid, type: type, agent: '', rev: false, ang: ang, len: 70, tx: view.dot.x, ty: view.dot.y };
      arrows.push(a); selId = a.id; clearMarks(); render();
      qlive(TY[type].name + ' added, pointing ' + dirText(ang) + '. Drag its tip, or use the turn and length buttons, then choose who exerts it.', true);
      var s = stepEl.querySelector('.fb-agent select'); if(s) s.focus();
    }
    function clearMarks(){ arrows.forEach(function(a){ a.mark = null; }); var fb = stepEl.querySelector('.fb-fb'); if(fb && !locked) fb.innerHTML = ''; }
    function change(a, fn, say){ if(locked || !a) return; fn(a); a.ang = FB.norm(Math.round(a.ang)); a.len = Math.max(22, Math.min(150, a.len)); clearMarks(); render(true); if(say) qlive(describe(a)); }

    // Pointer: drag a tip to aim and size, drag the shaft to move the arrow.
    var drag = null;
    function pt(e){ var m = svg.getScreenCTM(); if(!m) return { x: 0, y: 0 }; var q0 = svg.createSVGPoint(); q0.x = e.clientX; q0.y = e.clientY; var r = q0.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; }
    svg.addEventListener('pointerdown', function(e){
      if(locked) return;
      var g = e.target.closest('[data-a]');
      if(!g){ if(selId != null){ selId = null; render(); } return; }
      var a = arrows.filter(function(x){ return x.id === +g.getAttribute('data-a'); })[0], h = e.target.getAttribute('data-h') || 'move';
      selId = a.id; drag = { a: a, h: h, p0: pt(e), t0: { x: a.tx, y: a.ty }, moved: false };
      try{ svg.setPointerCapture(e.pointerId); }catch(x){}
      e.preventDefault(); render();
    });
    svg.addEventListener('pointermove', function(e){
      if(!drag) return;
      var q1 = pt(e), a = drag.a;
      if(Math.hypot(q1.x - drag.p0.x, q1.y - drag.p0.y) > 3) drag.moved = true;
      if(!drag.moved) return;
      if(drag.h === 'tip'){
        var dx = q1.x - a.tx, dy = q1.y - a.ty;
        a.ang = FB.norm(Math.round(M.deg(Math.atan2(-dy, dx)) / 5) * 5); a.len = Math.max(22, Math.min(150, Math.hypot(dx, dy)));
      } else {
        a.tx = drag.t0.x + q1.x - drag.p0.x; a.ty = drag.t0.y + q1.y - drag.p0.y;
        if(Math.hypot(a.tx - view.dot.x, a.ty - view.dot.y) < 16){ a.tx = view.dot.x; a.ty = view.dot.y; }
        a.tx = Math.max(4, Math.min(W - 4, a.tx)); a.ty = Math.max(4, Math.min(H - 4, a.ty));
      }
      clearMarks(); render();
    });
    function endDrag(){ if(!drag) return; var a = drag.a; drag = null; qlive(describe(a)); }
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
    layer.addEventListener('keydown', function(e){
      var g = e.target.closest('[data-a]'); if(!g || locked) return;
      var a = arrows.filter(function(x){ return x.id === +g.getAttribute('data-a'); })[0]; selId = a.id;
      var k = e.key, sh = e.shiftKey, hit = true;
      if(sh && /^Arrow/.test(k)) change(a, function(x){ var d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[k]; x.tx += d[0]; x.ty += d[1]; if(Math.hypot(x.tx - view.dot.x, x.ty - view.dot.y) < 7){ x.tx = view.dot.x; x.ty = view.dot.y; } }, true);
      else if(k === 'ArrowLeft') change(a, function(x){ x.ang += 5; }, true);
      else if(k === 'ArrowRight') change(a, function(x){ x.ang -= 5; }, true);
      else if(k === 'PageUp') change(a, function(x){ x.ang += 45; }, true);
      else if(k === 'PageDown') change(a, function(x){ x.ang -= 45; }, true);
      else if(k === 'ArrowUp') change(a, function(x){ x.len += 8; }, true);
      else if(k === 'ArrowDown') change(a, function(x){ x.len -= 8; }, true);
      else if(k === 'Delete' || k === 'Backspace') remove(a);
      else if(k === 'Enter' || k === ' '){ render(true); var s = stepEl.querySelector('.fb-agent select'); if(s) s.focus(); }
      else hit = false;
      if(hit) e.preventDefault();
    });
    layer.addEventListener('focusin', function(e){ var g = e.target.closest('[data-a]'); if(g && +g.getAttribute('data-a') !== selId){ selId = +g.getAttribute('data-a'); edit(); layer.querySelectorAll('.fb-ua').forEach(function(n){ n.classList.toggle('is-sel', +n.getAttribute('data-a') === selId); }); } });
    function remove(a){ arrows = arrows.filter(function(x){ return x !== a; }); selId = null; clearMarks(); render(); qlive(TY[a.type].name + ' removed. ' + arrows.length + ' force' + (arrows.length === 1 ? '' : 's') + ' drawn.', true); var b = stepEl.querySelector('.fb-pal button'); if(b) b.focus(); }

    /* ---- step 1: the diagram ---- */
    function palHtml(){
      return '<div class="fb-pal" role="group" aria-label="Add a force">' + FB.PALETTE.map(function(t){
        return '<button type="button" class="fb-chip" data-t="' + t + '" aria-label="Add ' + esc(TY[t].name.toLowerCase().replace(' (a push)', '')) + '"><svg viewBox="0 0 22 22" aria-hidden="true" class="fb-sw ' + TY[t].cls + '"><line x1="3" y1="11" x2="14" y2="11"/><polygon points="20,11 13,6.5 13,15.5"/></svg><span>' + esc(TY[t].short) + '</span></button>';
      }).join('') + '</div>';
    }
    function stepFbd(){
      var s = p.steps[0];
      stepEl.innerHTML = '<p class="fb-label"><span class="fb-n">Step 1 of 3</span> Draw the free-body diagram of the ' + (p.scene === 'atwood' ? 'block ' + p.params.which : esc(p.res.obj)) + '.</p><p class="bt-small fb-how">Tap a force to add it. Drag its tip to aim and size it, then choose who exerts it.</p>' +
        '<div class="cd-fb fb-fb" role="status" aria-live="polite"></div>' +
        '<div class="fb-edit"></div><div class="fb-palw">' + palHtml() + '</div>' +
        '<div class="bt-actions fb-acts"><button type="button" class="btn-press sm fb-check">Check my diagram</button></div>';
      stepEl.querySelector('.fb-pal').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if(b && !locked){ add(b.getAttribute('data-t')); if(firstTouch) firstTouch(); } });
      stepEl.querySelector('.fb-check').addEventListener('click', checkFbd);
      caption(p.text);
      if(LS && LS.mode() === 'quiz') LS.hint({ target: stepEl.querySelector('.fb-chip'), text: 'Tap a force to add it' });
    }
    var firstTouch = null;
    function edit(){
      var box = stepEl.querySelector('.fb-edit'); if(!box) return;
      var a = cur();
      if(!a || locked){ box.innerHTML = ''; box.hidden = true; return; }
      box.hidden = false;
      var opts = FB.labelsOf(p.scene, p.res.obj), v = a.agent ? (a.rev ? 'r:' : 'a:') + a.agent : '';
      box.innerHTML = '<div class="fb-ed-h"><svg viewBox="0 0 22 22" aria-hidden="true" class="fb-sw ' + TY[a.type].cls + '"><line x1="3" y1="11" x2="14" y2="11"/><polygon points="20,11 13,6.5 13,15.5"/></svg><b>' + sub(TY[a.type].sym) + '</b> ' + esc(TY[a.type].name) + '</div>' +
        '<div class="bt-ctl bt-select fb-agent"><label for="fbq-ag" class="sr-only">Who exerts it?</label><select id="fbq-ag"><option value="">Who exerts it? Choose…</option>' +
        opts.map(function(l){ var k = (l.rev ? 'r:' : 'a:') + l.agent; return '<option value="' + esc(k) + '"' + (k === v ? ' selected' : '') + '>' + esc(plain(sub(TY[a.type].sym)) + ', ' + l.text) + '</option>'; }).join('') + '</select></div>' +
        '<div class="fb-ed-row" role="group" aria-label="Adjust ' + esc(TY[a.type].name) + '">' +
        '<button type="button" class="bt-btn fb-ib" data-e="ccw" aria-label="Turn counterclockwise 5 degrees">⟲</button><button type="button" class="bt-btn fb-ib" data-e="cw" aria-label="Turn clockwise 5 degrees">⟳</button>' +
        '<button type="button" class="bt-btn fb-ib" data-e="short" aria-label="Shorter">−</button><button type="button" class="bt-btn fb-ib" data-e="long" aria-label="Longer">+</button>' +
        '<button type="button" class="bt-btn fb-ib fb-rm" data-e="rm" aria-label="Remove this force">🗑</button><button type="button" class="bt-btn fb-ib fb-ok" data-e="ok" aria-label="Done with this force">✓</button></div>';
      box.querySelector('select').addEventListener('change', function(){ var x = this.value; a.agent = x ? x.slice(2) : ''; a.rev = x.charAt(0) === 'r'; clearMarks(); render(); qlive(describe(a)); });
      box.querySelectorAll('[data-e]').forEach(function(b){
        var k = b.getAttribute('data-e'), fn = { ccw: function(x){ x.ang += 5; }, cw: function(x){ x.ang -= 5; }, short: function(x){ x.len -= 8; }, long: function(x){ x.len += 8; } }[k], rep = null;
        if(fn){
          var stopRep = function(){ clearTimeout(rep); clearInterval(rep); rep = null; };
          b.addEventListener('pointerdown', function(e){ e.preventDefault(); change(a, fn); stopRep(); rep = setTimeout(function(){ rep = setInterval(function(){ change(a, fn); }, 70); }, 380); });
          ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(ev){ b.addEventListener(ev, function(){ if(rep){ stopRep(); qlive(describe(a)); } }); });
          b.addEventListener('click', function(e){ if(e.detail === 0) change(a, fn, true); });
        } else if(k === 'rm') b.addEventListener('click', function(){ remove(a); });
        else b.addEventListener('click', function(){ selId = null; render(); var c = stepEl.querySelector('.fb-pal button'); if(c) c.focus(); });
      });
      stepEl.querySelector('.fb-palw').hidden = false;
    }
    function checkFbd(){
      if(locked) return;
      var fb = stepEl.querySelector('.fb-fb');
      if(!arrows.length){ fb.innerHTML = '<span class="bt-small">Add at least one force from the palette first.</span>'; return; }
      var unl = arrows.filter(function(a){ return !a.agent && TY[a.type].fam !== 'fake'; });
      if(unl.length){ fb.innerHTML = '<span class="bt-small">Label every force first: select ' + (unl.length === 1 ? 'the arrow marked with "?"' : 'each arrow marked with "?"') + ' and choose who exerts it.</span>'; selId = unl[0].id; render(); return; }
      tries++;
      var st = p.steps[0], g = FB.grade(arrows.map(function(a){ return { type: a.type, agent: a.agent, rev: a.rev, ang: a.ang, len: a.len, onObj: onObj(a) }; }), st);
      var notes = [], k = 0;
      arrows.forEach(function(a, i){ var r = g.arrows[i]; a.mark = { st: r.st === 'ok' ? 'ok' : 'bad' }; if(r.st !== 'ok' && r.code !== 'length'){ a.mark.n = ++k; notes.push('<li><span class="fb-nb">' + k + '</span> <b>' + sub(TY[a.type].sym) + ':</b> ' + r.why + '</li>'); } });
      g.notes.forEach(function(n){ var nn = ++k; n.arrows.forEach(function(i){ if(!arrows[i].mark.n) arrows[i].mark.n = nn; }); notes.push('<li><span class="fb-nb">' + nn + '</span> ' + n.why + '</li>'); });
      g.missing.forEach(function(m){ notes.push('<li><span class="fb-nb fb-nb-m">+</span> ' + m.why + '</li>'); });
      selId = null; render();
      if(g.ok){
        locked = true; render();
        fb.innerHTML = '<span class="phys-mark ok">Correct</span> Every force is there, each from a real agent, aimed and sized to fit the motion.';
        pass(0, tries === 1);
        return;
      }
      if(LS) LS.pills([{ html: 'Not yet: ' + (notes.length) + ' to fix', tone: 'warn' }], 'left', 'quiz');
      fb.innerHTML = '<span class="phys-mark no">Not yet</span><ul class="cd-notes fb-notes">' + notes.join('') + '</ul><div class="bt-actions"><button type="button" class="bt-btn fb-show">Show the answer</button></div>';
      fb.querySelector('.fb-show').addEventListener('click', showFbd);
      try{ fb.scrollIntoView({ block: 'nearest' }); }catch(e){}
      caption('<b>Fix the numbered forces, then check again.</b> ' + p.text);
      qlive('Not yet. ' + plain(notes.join(' ').replace(/<li>/g, ' ')), true);
    }
    function showFbd(){
      locked = true; uid = 0;
      arrows = p.res.forces.map(function(f){ return { id: ++uid, type: f.type, agent: f.agent, rev: false, ang: f.ang, len: Math.max(22, f.mag * sc2.ppN), tx: view.dot.x, ty: view.dot.y, mark: null }; });
      selId = null; render();
      stepEl.querySelector('.fb-fb').innerHTML = '<span class="phys-mark no">Shown</span> The correct diagram is drawn, to scale: <ul class="fb-list">' + p.res.forces.map(function(f){ return '<li><b>' + sub(f.sym) + ', ' + esc(f.agent) + ' on ' + esc(p.res.obj) + '</b> (' + N(f.mag) + '): ' + f.dirWhy + '</li>'; }).join('') + '</ul>';
      pass(0, false);
    }

    /* ---- steps 2 and 3, then the result ---- */
    function pass(i, right){
      var s = p.steps[i];
      results.push({ id: SLUG + ':' + p.ctx + ':' + s.key, correct: right, topic: (data.partTopics && data.partTopics[s.key]) || p.topic, practice: s.practice, level: 'apply', diff: 2, group: s.key });
      var chips = ['Diagram', 'Equation', 'Answer'];
      doneEl.hidden = false;
      doneEl.innerHTML = results.map(function(r, k){ return '<span class="fb-dchip ' + (r.correct ? 'ok' : 'no') + '">' + (r.correct ? '✓ ' : '✗ ') + chips[k] + '</span>'; }).join('');
      var fbStep = stepEl.querySelector('.fb-fb'), acts = stepEl.querySelector('.bt-actions.fb-acts, .bt-actions');
      if(acts && i === 0){ acts.innerHTML = '<button type="button" class="btn-press sm fb-go">Next: Newton\'s second law</button>'; acts.querySelector('.fb-go').addEventListener('click', function(){ stepChoice(); }); acts.querySelector('.fb-go').focus(); stepEl.querySelector('.fb-palw').hidden = true; stepEl.querySelector('.fb-edit').hidden = true; caption((right ? '<b>Right the first time.</b> ' : '<b>Compare with the diagram on the picture.</b> ') + p.text); if(LS) LS.pills([{ html: right ? 'Diagram right' : arrows.some(function(a){ return a.mark && a.mark.st === 'ok'; }) && !stepEl.querySelector('.fb-list') ? 'Diagram fixed' : 'Diagram shown', tone: right ? 'good' : 'warn' }], 'left', 'quiz'); return; }
      if(i === 1) return stepNum();
      finish();
    }
    function axisMark(ang){
      var v = pv(ang, 120), d = view.dot;
      layer.insertAdjacentHTML('afterbegin', '<g class="fb-axisq">' + Ln(d.x - v.x, d.y - v.y, d.x + v.x, d.y + v.y, 'fb-axis') + Tx(d.x + v.x * 1.05, d.y + v.y * 1.05 + 4, '+', 'fb-t fb-plus', 'middle') + '</g>');
    }
    function stepChoice(){
      var s = p.steps[1], order = window.ApPhysQuestions ? window.ApPhysQuestions.shuffle(s.options.map(function(x, k){ return k; })) : [0, 1, 2, 3], st = 0;
      axisMark(lawAxis());
      stepEl.innerHTML = '<form class="cd-step fb-cstep" novalidate><p class="fb-label" id="fbq-l2"><span class="fb-n">Step 2 of 3</span> ' + s.label + '</p><fieldset class="cd-opts"><legend class="sr-only">' + esc(plain(s.label)) + '</legend>' +
        order.map(function(k){ return '<div class="bt-radio cd-opt"><input type="radio" name="fbq-c" id="fbq-c' + k + '" value="' + k + '"><label for="fbq-c' + k + '"><span class="fb-eqo">' + s.options[k] + '</span></label></div>'; }).join('') +
        '</fieldset><div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div></form>';
      caption(p.text + ' <span class="fb-capk">The + on the picture marks the positive direction.</span>');
      var form = stepEl.querySelector('form'), fb = form.querySelector('.cd-fb'), done = false;
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(done) return;
        var c = form.querySelector('input:checked');
        if(!c){ fb.innerHTML = '<span class="bt-small">Choose an equation first.</span>'; return; }
        st++; var k = +c.value;
        if(k === s.correct){ done = true; lockForm(form); fb.innerHTML = '<span class="phys-mark ok">Correct</span> ' + s.why[k]; nextBtn(form, 'Next: solve it', function(){ pass(1, st === 1); }); return; }
        fb.innerHTML = '<span class="phys-mark no">Not yet</span> ' + s.why[k] + '<div class="bt-actions"><button type="button" class="bt-btn fb-show">Show the answer</button></div>';
        fb.querySelector('.fb-show').addEventListener('click', function(){ done = true; var r = form.querySelector('input[value="' + s.correct + '"]'); r.checked = true; lockForm(form); fb.innerHTML = '<span class="phys-mark no">Shown</span> ' + s.why[s.correct]; nextBtn(form, 'Next: solve it', function(){ pass(1, false); }); });
      });
      var first = form.querySelector('input'); if(first) first.focus();
    }
    function lawAxis(){
      var sc = p.scene, pr = p.params, ask = p.ask, th = pr.th;
      if(sc === 'incline') return ask === 'N' ? 90 - th : -th;
      if(sc === 'rough') return -th;
      if(sc === 'crate') return ask === 'N' ? 90 : 0;
      if(sc === 'atwood'){ var mine = pr.which === 2 ? pr.m2 : pr.m1, oth = pr.which === 2 ? pr.m1 : pr.m2; return mine > oth ? 270 : 90; }
      if(sc === 'car') return 180;
      if(sc === 'spring') return 0;
      if(sc === 'water') return ask === 'a' ? 270 : 90;
      return 90;
    }
    function lockForm(form){ form.querySelectorAll('input').forEach(function(x){ if(x.type === 'radio') x.disabled = true; else x.readOnly = true; }); var a = form.querySelector('.bt-actions'); if(a) a.innerHTML = ''; }
    function nextBtn(form, text, fn){
      var a = form.querySelector(':scope > .bt-actions'); if(!a){ a = document.createElement('div'); a.className = 'bt-actions'; form.appendChild(a); }
      a.innerHTML = '<button type="button" class="btn-press sm">' + esc(text) + '</button>';
      var b = a.querySelector('button'); b.addEventListener('click', fn); b.focus();
    }
    function stepNum(){
      var s = p.steps[2], st = 0;
      stepEl.innerHTML = '<form class="cd-step bt-part" novalidate><p class="fb-label"><span class="fb-n">Step 3 of 3</span> ' + s.label + '</p>' +
        '<div class="bt-num-row cd-num"><label class="sr-only" for="fbq-n">' + esc(plain(s.label)) + '</label><input type="text" id="fbq-n" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="fbq-nh"><span class="bt-unit">' + esc(s.unit) + '</span></div>' +
        '<p class="bt-small" id="fbq-nh">Give 2 or 3 significant figures. g = ' + (p.g === 10 ? '10' : '9.8') + ' m/s².</p>' +
        '<div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div></form>';
      caption(p.text);
      var form = stepEl.querySelector('form'), inp = form.querySelector('input'), fb = form.querySelector('.cd-fb'), done = false;
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(done) return;
        var raw = inp.value.trim(); if(!raw){ fb.innerHTML = '<span class="bt-small">Type a number first, for example 12.5.</span>'; return; }
        var x = window.ApPhysQuestions ? window.ApPhysQuestions.parseNumber(raw) : parseFloat(raw), d = M.diagnose(s.cell, x);
        if(d.blank){ fb.innerHTML = '<span class="bt-small">Type a number, for example 12.5 or 1.2e3.</span>'; return; }
        st++;
        if(d.ok){ done = true; inp.classList.add('is-right'); lockForm(form); fb.innerHTML = '<span class="phys-mark ok">Correct</span> ' + f3(s.cell.answer) + ' ' + esc(s.unit) + '.'; nextBtn(form, 'See the result', function(){ pass(2, st === 1); }); return; }
        inp.classList.add('is-wrong');
        fb.innerHTML = '<span class="phys-mark no">Not yet</span> ' + (d.why || 'Recheck the arithmetic.') + '<div class="bt-actions"><button type="button" class="bt-btn fb-show">Show the answer</button></div>';
        fb.querySelector('.fb-show').addEventListener('click', function(){ done = true; inp.value = f3(s.cell.answer); lockForm(form); fb.innerHTML = '<span class="phys-mark no">Shown</span> ' + f3(s.cell.answer) + ' ' + esc(s.unit) + '. The worked solution is under Explanation.'; nextBtn(form, 'See the result', function(){ pass(2, false); }); });
      });
      inp.addEventListener('input', function(){ inp.classList.remove('is-wrong'); });
      inp.focus();
    }
    function finish(){
      var right = results.filter(function(r){ return r.correct; }).length;
      T.record(SLUG, results);
      T.event('apphys-drill-check', { tool: SLUG, correct: right, total: results.length });
      $('.fb-qwhy').innerHTML = '<h3 class="ls-title-l">Worked solution</h3><ol class="bt-steps">' + p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>';
      stepEl.innerHTML = '';
      nextEl.innerHTML = '<p class="bt-result" role="status">' + right + ' of ' + results.length + ' steps right the first time.</p><div class="bt-actions"><button type="button" class="btn-press sm ls-btn ls-pri fb-again">New problem</button>' + T.report(SLUG + ':' + p.ctx) + '</div>';
      nextEl.querySelector('.fb-again').addEventListener('click', function(){ seed = freshSeed(); load(true); });
      T.keepGoing(nextEl, { topic: p.topic, also: results.filter(function(x){ return !x.correct; }).map(function(x){ return x.topic; }) });
      if(LS){ LS.pills([{ html: right + ' of ' + results.length + ' right', tone: right === results.length ? 'good' : 'warn' }], 'left', 'quiz'); }
      if(std){
        // The finished card: the score, New problem, the worked solution (Keep going under it), your steps, the lesson.
        var keep = nextEl.querySelector('.bt-keep'), les = keep && keep.querySelector('a[href*="lessons/"]'), again = nextEl.querySelector('.fb-again');
        if(keep) $('.fb-qwhy').appendChild(keep);
        LS.done({ kicker: right === results.length ? 'Solved' : 'Finished', title: esc(right + ' of ' + results.length + ' steps right the first time.'),
          text: right === results.length ? 'Diagram, equation and answer all right on the first try.' : 'The worked solution shows each step.',
          next: { label: 'New problem', onClick: function(){ again.click(); } },
          links: [{ label: 'Full explanation', open: 'why' }, { label: 'Review your steps', onClick: function(){ LS.done(false, 'quiz'); } }]
            .concat(les ? [{ label: 'Read the lesson: ' + les.textContent.replace(/^\s*Lesson\s*/, '').trim(), href: les.getAttribute('href') }] : []) }, 'quiz');
        return;
      }
      caption('<b>' + right + ' of ' + results.length + ' steps right the first time.</b> The worked solution is under Explanation.');
      nextEl.querySelector('.fb-again').focus();
    }
    function caption(h){
      // The standard frame: the problem heads the side panel (the step's own label says what to do).
      if(std && p){ LS.task({ kicker: FB.SCENES[p.scene] ? FB.SCENES[p.scene].name : 'Test yourself', title: '<span class="bt-tt-long">' + h + '</span>' }, 'quiz'); LS.caption('', 'quiz'); return; }
      if(LS) LS.caption(h, 'quiz'); else { var c = $('.fb-qcap'); if(c) c.innerHTML = h; }
    }
    if(!LS) $('.fb-qstage').insertAdjacentHTML('afterend', '<p class="tx-where fb-qcap"></p>');
    load(false);
  }

  T.mount(SLUG, function(app, data){
    document.body.classList.add('fb2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: SLUG, labels: ['Explore', 'Test yourself'],
      explore: function(host){ ex = explore(host, data, kit); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });
})();
