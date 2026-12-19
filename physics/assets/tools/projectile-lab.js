/* Projectile lab (Unit 1, motion-2d; Premium). Job: launch a ball and see
   its motion split into a steady sideways part and a falling up-and-down part.
   OWNED BY THIS TOOL ONLY. Model: ApPhysMath.projectileLab
   (physics/assets/tools/math/projectile-lab.js); arrows: ApPhysScene; frame:
   ApPhysTools.modes / studio / drill.

   Explore (tools v2, docs/tools-v2-phys-projectile-lab-brief.md): tabs Launch,
   Drop and throw, Moving cart on the shared kit (below). The first version's
   three views, kept here for the record:
     Launch   a cannon on the ground or on a cliff. Aim it by dragging the
              barrel (or the angle slider), set the speed, drag the cliff top
              (or the height slider) and press Launch. The ball flies in real
              time (slow motion for short flights) and leaves a strobe trail:
              at each dot the velocity's components are drawn to scale, so the
              horizontal arrows stay the same length while the vertical ones
              shrink, flip and grow. Time of flight, range and the highest
              point are marked on the picture.
     Compare  keep a launch as A, change the settings, launch B: both fly on
              one clock, so you see which lands first and why.
     Moving cart  a cart rolling at constant speed launches a ball straight
              up. Seen from the ground the path is a parabola; switch to
              "Seen from the cart" and it goes straight up and down while the
              ground slides by. The ball lands back in the cart either way.
   Test yourself: seeded drills from ApPhysMath.projectileLab.generate with a
   labeled figure of the setup (never the answers). */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, PS = window.ApPhysScene;
  (function(){
    var me = document.currentScript, href = me && me.src ? me.src.replace(/projectile-lab\.js(\?.*)?$/, 'projectile-lab.css') : null;
    if(href && !document.querySelector('link[href$="tools/projectile-lab.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers & settings');
  })();
  if(!T || !M || !M.projectileLab || !PS) return;
  var P = M.projectileLab, F = T.F, esc = T.esc;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function W3(x){ return M.fmt(x, 3); }
  var NICE = [5, 10, 20, 25, 50, 100, 200];
  function niceUp(x){ for(var i = 0; i < NICE.length; i++) if(x <= NICE[i]) return NICE[i]; return Math.ceil(x / 100) * 100; }
  function gridStep(span){ return span <= 10 ? 2 : span <= 25 ? 5 : span <= 50 ? 10 : span <= 100 ? 20 : 50; }
  /* A tick step at least minPx apart on screen. When the flight is tall and
     narrow (a launch near 90 degrees) the height sets the scale, the x axis
     covers far more meters than the flight, and gridStep alone crowds the
     labels together. */
  var TICKS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  function pxStep(span, ppm, minPx){
    var s = gridStep(span);
    for(var i = 0; i < TICKS.length && s * ppm < minPx; i++){ if(TICKS[i] > s) s = TICKS[i]; }
    return s;
  }

  T.mount('projectile-lab', function(app, data){
    document.body.classList.add('pl2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'projectile-lab', labels: ['Explore', 'Test yourself'],
      explore: function(host){ ex = explore(host, data, kit); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ drawing */
  /* Shared pieces: ground, cliff, cannon, cart, ball. All in SVG pixels. */
  function grass(x0, x1, y){ return '<rect class="pl-ground" x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (x1 - x0).toFixed(1) + '" height="400"/><line class="pl-grass" x1="' + x0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; }
  function cliff(xEdge, yTop, yBase, left){
    if(yBase - yTop < 1) return '';
    var w = xEdge - left, jag = [];
    // A rock face with a few ledges, the same every time for a given size.
    var n = Math.max(3, Math.round((yBase - yTop) / 22));
    for(var i = 0; i <= n; i++){ var y = yTop + (yBase - yTop) * i / n, dx = (i % 2 ? -3.5 : 2) * (i === 0 || i === n ? 0 : 1); jag.push((xEdge + dx).toFixed(1) + ',' + y.toFixed(1)); }
    var face = '<polygon class="pl-cliff" points="' + left.toFixed(1) + ',' + yTop.toFixed(1) + ' ' + jag.join(' ') + ' ' + left.toFixed(1) + ',' + yBase.toFixed(1) + '"/>';
    var strata = '';
    for(var k = 1; k < n; k++){ var yy = yTop + (yBase - yTop) * k / n; strata += '<line class="pl-strata" x1="' + (left + 4).toFixed(1) + '" x2="' + (xEdge - 6).toFixed(1) + '" y1="' + yy.toFixed(1) + '" y2="' + (yy + (k % 2 ? 3 : -2)).toFixed(1) + '"/>'; }
    return face + strata + '<line class="pl-grass" x1="' + left.toFixed(1) + '" x2="' + xEdge.toFixed(1) + '" y1="' + yTop.toFixed(1) + '" y2="' + yTop.toFixed(1) + '"/>';
  }
  /* A cannon on a wheeled carriage, its barrel pivoting at (x, y), aimed at
     deg above the horizontal; s is its size (barrel length) in px. */
  function cannon(x, y, deg, s, cls){
    var bl = s, bw = s * 0.26, wr = s * 0.3;
    var barrel = '<g class="pl-barrel" transform="rotate(' + (-deg).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
      '<rect x="' + (x - bl * 0.22).toFixed(1) + '" y="' + (y - bw / 2).toFixed(1) + '" width="' + (bl * 1.12).toFixed(1) + '" height="' + bw.toFixed(1) + '" rx="' + (bw * 0.45).toFixed(1) + '"/>' +
      '<rect class="pl-muzzle" x="' + (x + bl * 0.8).toFixed(1) + '" y="' + (y - bw * 0.62).toFixed(1) + '" width="' + (bl * 0.12).toFixed(1) + '" height="' + (bw * 1.24).toFixed(1) + '" rx="2"/>' +
      '<rect class="pl-band" x="' + (x + bl * 0.25).toFixed(1) + '" y="' + (y - bw / 2).toFixed(1) + '" width="' + (bl * 0.06).toFixed(1) + '" height="' + bw.toFixed(1) + '"/></g>';
    var carriage = '<path class="pl-carriage" d="M' + (x - s * 0.42).toFixed(1) + ' ' + (y + wr * 1.15).toFixed(1) + ' L' + (x - s * 0.1).toFixed(1) + ' ' + (y - bw * 0.2).toFixed(1) + ' L' + (x + s * 0.16).toFixed(1) + ' ' + (y - bw * 0.2).toFixed(1) + ' L' + (x + s * 0.24).toFixed(1) + ' ' + (y + wr * 0.6).toFixed(1) + ' Z"/>';
    var wy = y + wr * 0.95 - wr, wx = x - s * 0.02, spokes = '';
    for(var k = 0; k < 6; k++){ var a = k * Math.PI / 3; spokes += '<line x1="' + wx.toFixed(1) + '" y1="' + (wy + wr).toFixed(1) + '" x2="' + (wx + Math.cos(a) * wr * 0.86).toFixed(1) + '" y2="' + (wy + wr + Math.sin(a) * wr * 0.86).toFixed(1) + '"/>'; }
    var wheel = '<g class="pl-wheel"><circle cx="' + wx.toFixed(1) + '" cy="' + (wy + wr).toFixed(1) + '" r="' + wr.toFixed(1) + '"/>' + '<g class="pl-spokes">' + spokes + '</g><circle class="pl-hubc" cx="' + wx.toFixed(1) + '" cy="' + (wy + wr).toFixed(1) + '" r="' + (wr * 0.22).toFixed(1) + '"/></g>';
    return '<g class="pl-cannon' + (cls ? ' ' + cls : '') + '">' + barrel + carriage + wheel + '</g>';
  }
  /* A flat cart with a spring launcher tube, centered at x, wheels on y. */
  function cartArt(x, y, s){
    var w = s, h = s * 0.32, wr = s * 0.13;
    return '<g class="pl-cart">' +
      '<rect class="pl-cart-body" x="' + (x - w / 2).toFixed(1) + '" y="' + (y - wr * 2 - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (h * 0.3).toFixed(1) + '"/>' +
      '<rect class="pl-tube" x="' + (x - w * 0.09).toFixed(1) + '" y="' + (y - wr * 2 - h - s * 0.3).toFixed(1) + '" width="' + (w * 0.18).toFixed(1) + '" height="' + (s * 0.34).toFixed(1) + '" rx="3"/>' +
      [-0.3, 0.3].map(function(f){ return '<circle class="pl-cwheel" cx="' + (x + w * f).toFixed(1) + '" cy="' + (y - wr).toFixed(1) + '" r="' + wr.toFixed(1) + '"/><circle class="pl-hubc" cx="' + (x + w * f).toFixed(1) + '" cy="' + (y - wr).toFixed(1) + '" r="' + (wr * 0.35).toFixed(1) + '"/>'; }).join('') +
      '</g>';
  }
  function ball(x, y, r, cls){ return '<circle class="pl-ball' + (cls ? ' ' + cls : '') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '"/><circle class="pl-shine" cx="' + (x - r * 0.35).toFixed(1) + '" cy="' + (y - r * 0.35).toFixed(1) + '" r="' + (r * 0.3).toFixed(1) + '"/>'; }
  function label(x, y, text, anchor, cls){ return '<text class="pl-lbl' + (cls ? ' ' + cls : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'start') + '">' + text + '</text>'; }
  function arc(x, y, r, deg){
    if(Math.abs(deg) < 1) return '';
    var a = M.rad(deg), ex = x + r * Math.cos(a), ey = y - r * Math.sin(a);
    return '<path class="pl-arc" d="M' + (x + r).toFixed(1) + ' ' + y.toFixed(1) + ' A' + r + ' ' + r + ' 0 0 ' + (deg > 0 ? 0 : 1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '"/>';
  }

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-projectile-lab-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea:
     horizontal and vertical motion are independent; the horizontal speed stays, the vertical speed changes by g each
     second. Three tabs, one picture each:
       1 Launch. A cannon on a cliff over a meadow, a brick wall at the left. Main control: the tip of the launch
         velocity arrow at the muzzle (angle by direction, speed by length). The whole flight is drawn at once as
         strobe images at equal times; under each the ball's shadow on the ground (even steps) and beside each its
         shadow on the wall (growing steps). Quiet control: the cliff's top (its height, 0 to 40 m).
       2 Drop and throw. Two balls leave the cliff top at the same moment, one dropped, one thrown sideways (main
         control: the thrown ball's arrow); their strobe images stay level at every step.
       3 Moving cart. A cart rolling at u fires a ball straight up at w (relative to the cart). Seen from the ground
         the path is a parabola and the ball lands back in the cart; Seen from the cart, straight up and down.
     A time bar under the picture reads any moment (velocity arrows on the ball, vx and vy); Watch it plays the flight.
     Every number, word and arrow is computed from the drawn launch (ApPhysMath.projectileLab). No air resistance. */
  var PURPOSE = { launch: 'Launch a ball and watch its motion split in two.', drop: 'Drop one ball, throw another: which lands first?', cart: 'A cart fires a ball straight up: where does it land?' };
  var CUE = { launch: 'Drag to aim', drop: 'Drag to throw', cart: 'Drag the cart’s arrow' };
  var G0 = 9.8;
  function f1(x){ return F(x, 1); }
  function sg1(x){ var s = f1(x); return Number(M.fixed(x, 1)) > 0 ? '+' + s : s; }
  function n1(x){ return Math.round(x * 10) / 10; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  var NS2 = 'http://www.w3.org/2000/svg';
  function mk(tag, cls, parent){ var e = document.createElementNS(NS2, tag); if(cls) e.setAttribute('class', cls); if(parent) parent.appendChild(e); return e; }
  function at2(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? n1(o[k]) : o[k]); return e; }

  function explore(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'pl2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'launch', items: [{ value: 'launch', label: 'Launch' }, { value: 'drop', label: 'Drop and throw', short: 'Drop' }, { value: 'cart', label: 'Moving cart', short: 'Cart' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.launch, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'pl2-scene'; box.id = 'pl2-scene';
    box.innerHTML = '<svg class="pl2-svg" xmlns="' + NS2 + '" role="img" aria-labelledby="pl2-t"><title id="pl2-t">A cannon on a cliff launches a ball; its flight is drawn as images at equal times.</title><defs></defs><g class="pl2-bg"></g><g class="pl2-world"></g><g class="pl2-vel"></g><g class="pl2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.pl2-bg'), gW = svg.querySelector('.pl2-world'), gV = svg.querySelector('.pl2-vel'), gL = svg.querySelector('.pl2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    var timeRow = document.createElement('div'); timeRow.className = 'pl2-time';
    var prog = kit ? K.progress({ label: 'Time in the flight', min: 0, max: 1, step: 0.001, value: 1, big: true, valuetext: function(v){ if(!st) return 'the whole flight'; return 'at ' + f1(v * flight().T) + ' seconds of ' + f1(flight().T); },
      onStart: function(){ hideCue(true); stopWatch(); cause.take(null); }, onInput: function(v){ st.f = v; tourDid('time'); paint(); } }) : null;
    var watchB = document.createElement('button'); watchB.type = 'button'; watchB.className = 'tk2-btn pl2-watch'; watchB.textContent = 'Watch it';
    if(prog) timeRow.appendChild(prog.el);
    timeRow.appendChild(watchB);
    stage.appendChild(timeRow);
    var lines = document.createElement('div'); lines.className = 'pl2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm pl2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 80); }

    var DEF = { launch: { ang: 35, v: 18, h: 15 }, drop: { u: 12, h: 20 }, cart: { u: 4, w: 8, view: 'ground' } };
    var st = { tab: 'launch', mode: 'explore', f: 1, watch: null, launch: Object.assign({}, DEF.launch), drop: Object.assign({}, DEF.drop), cart: Object.assign({}, DEF.cart) };
    var G = null, W = 0, H = 0, built = '', raf = 0, H_ = {}, cue = null, tour = null, cam = null;
    function red(){ return kit ? K.reduced() : T.reduced(); }

    /* ---------------------------------------------------------------- the physics of what is drawn */
    function flight(){
      if(st.tab === 'launch'){ var s = st.launch; return P.launch({ v: s.v, angle: s.ang, h: s.h, g: G0 }); }
      if(st.tab === 'drop'){ var d = st.drop, A = P.launch({ v: 0, angle: 0, h: d.h, g: G0 }), B = P.launch({ v: d.u, angle: 0, h: d.h, g: G0 }); return { T: B.T, A: A, B: B }; }
      var c = st.cart; return P.cartLaunch({ u: c.u, w: c.w, g: G0 });
    }
    function strobeOf(Tt){ return P.strobe({ T: Tt }, 12); }

    /* ---------------------------------------------------------------- geometry: world (meters, y up) to the picture */
    function geo(w, h, phone){
      var g = { W: w, H: h, ph: phone };
      g.gy = h - (phone ? 46 : 58);
      g.wall = phone ? 24 : 38;
      g.x0 = g.wall + (phone ? 64 : Math.max(96, w * 0.1));
      g.vs = phone ? 2.4 : Math.min(4, h / 140);
      g.br = phone ? 6 : 8;
      return g;
    }
    function fitOf(){
      var g = G, L = flight();
      // room on the right for the ball's sideways velocity arrow and its label at landing
      if(st.tab === 'launch'){ var span = Math.max(L.R, 8), top = Math.max(L.H, st.launch.h, 6); return Math.min((g.W - g.x0 - 40 - Math.abs(L.vx) * vsOf()) / span, (g.gy - 46) / top); }
      if(st.tab === 'drop'){ return Math.min((g.W - g.x0 - 40 - st.drop.u * vsOf()) / Math.max(L.B.R, 8), (g.gy - 46) / Math.max(st.drop.h, 6)); }
      var c = st.cart, cw0 = 1.6;   // the cart is 1.6 m long
      var span2 = st.cart.view === 'cart' ? cw0 * 3 : Math.max(L.D, 0) + 0.8;
      return Math.min((g.W - g.x0 - 70 - 46 - c.u * g.vs) / span2, (g.gy - 70 - Math.max(0, c.w * g.vs - L.H * 20)) / (L.H + 1.3), 70);
    }
    function X(x){ return G.x0 + x * cam.ppm; }
    /* The velocity arrows' scale (px per m/s): one scale for every arrow in the picture, small enough that the ball's
       velocity at landing fits above the picture's bottom edge. */
    function vsOf(o){
      if(st.tab === 'cart') return G.vs;
      var ve = st.tab === 'launch' ? Math.abs(P.launch(Object.assign({ v: st.launch.v, angle: st.launch.ang, h: st.launch.h, g: G0 }, o || {})).vyEnd) : Math.sqrt(2 * G0 * (o && o.h != null ? o.h : st.drop.h));
      return Math.min(G.vs, (G.H - G.gy - 10) / Math.max(ve, 1));
    }
    function Y(y){ return G.gy - y * cam.ppm; }

    /* ---------------------------------------------------------------- the drawn scene */
    function defs(){
      return '<linearGradient id="pl2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pl2-s1"/><stop offset="1" class="pl2-s2"/></linearGradient>' +
        '<linearGradient id="pl2-mead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pl2-m1"/><stop offset="1" class="pl2-m2"/></linearGradient>' +
        '<linearGradient id="pl2-rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="pl2-r1"/><stop offset="1" class="pl2-r2"/></linearGradient>' +
        '<pattern id="pl2-brick" width="28" height="14" patternUnits="userSpaceOnUse"><rect width="28" height="14" class="pl2-bk0"/><path d="M0 0.5H28 M0 7.5H28 M14 0V7 M7 7V14 M21 7V14" class="pl2-bk1"/></pattern>' +
        '<radialGradient id="pl2-ballg" cx="0.35" cy="0.35" r="0.7"><stop offset="0" class="pl2-b1"/><stop offset="1" class="pl2-b2"/></radialGradient>';
    }
    function build(){
      var g = G, w = g.W, h = g.H;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.querySelector('defs').innerHTML = defs();
      var bg = '<rect width="' + w + '" height="' + g.gy + '" fill="url(#pl2-sky)"/>';
      // far hills and a few clouds
      var hp = 'M0 ' + n1(g.gy - h * 0.16);
      for(var i = 1; i <= 8; i++) hp += ' Q' + n1(w * (i - 0.5) / 8) + ' ' + n1(g.gy - h * (0.16 + 0.07 * ((i * 37) % 5) / 4)) + ' ' + n1(w * i / 8) + ' ' + n1(g.gy - h * (0.13 + 0.05 * ((i * 53) % 3) / 2));
      bg += '<path class="pl2-hill" d="' + hp + ' V' + g.gy + ' H0 Z"/>';
      [[0.62, 0.12, 1], [0.82, 0.2, 0.8], [0.4, 0.07, 0.7]].forEach(function(c){ var cx = w * c[0], cy = h * c[1], s = c[2] * (g.ph ? 0.7 : 1); bg += '<g class="pl2-cloud"><ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(34 * s) + '" ry="' + n1(12 * s) + '"/><ellipse cx="' + n1(cx - 18 * s) + '" cy="' + n1(cy + 3 * s) + '" rx="' + n1(20 * s) + '" ry="' + n1(9 * s) + '"/><ellipse cx="' + n1(cx + 20 * s) + '" cy="' + n1(cy + 2 * s) + '" rx="' + n1(22 * s) + '" ry="' + n1(10 * s) + '"/></g>'; });
      bg += '<rect y="' + g.gy + '" width="' + w + '" height="' + (h - g.gy) + '" fill="url(#pl2-mead)"/><line class="pl2-grassl" x1="0" x2="' + w + '" y1="' + g.gy + '" y2="' + g.gy + '"/>';
      for(i = 0; i < w; i += 9) bg += '<path class="pl2-blade" d="M' + i + ' ' + g.gy + ' l' + ((i * 7) % 5 - 2) + ' -' + (3 + (i * 13) % 5) + '"/>';
      gBg.innerHTML = bg;
      gW.innerHTML = ''; gV.innerHTML = ''; gL.innerHTML = '';
    }
    function cliffPath(xe, yt){
      var g = G, n = Math.max(3, Math.round((g.gy - yt) / 24)), pts = [];
      for(var i = 0; i <= n; i++){ var y = yt + (g.gy - yt) * i / n, dx = (i % 2 ? -4 : 2) * (i === 0 || i === n ? 0 : 1); pts.push(n1(xe + dx) + ',' + n1(y)); }
      return '<polygon class="pl2-cliff" fill="url(#pl2-rock)" points="' + g.wall + ',' + n1(yt) + ' ' + pts.join(' ') + ' ' + g.wall + ',' + g.gy + '"/>' +
        '<path class="pl2-cliftop" d="M' + g.wall + ' ' + n1(yt) + ' H' + n1(xe + 2) + '"/>';
    }
    function ballSvg(x, y, r, cls){ return '<circle class="pl2-ball' + (cls ? ' ' + cls : '') + '" cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '"/>'; }
    function vArrow(x, y, dx, dy, cls, w){
      var L = Math.hypot(dx, dy); if(L < 1.5) return '';
      var ux = dx / L, uy = dy / L, hd = Math.min(9, L * 0.5), bx = x + dx - ux * hd, by = y + dy - uy * hd;
      return '<g class="pl2-va ' + cls + '" data-len="' + n1(L) + '"><line x1="' + n1(x) + '" y1="' + n1(y) + '" x2="' + n1(bx) + '" y2="' + n1(by) + '" stroke-width="' + (w || 3) + '"/><polygon points="' + n1(x + dx) + ',' + n1(y + dy) + ' ' + n1(bx - uy * hd * 0.55) + ',' + n1(by + ux * hd * 0.55) + ' ' + n1(bx + uy * hd * 0.55) + ',' + n1(by - ux * hd * 0.55) + '"/></g>';
    }
    function txt(x, y, s, cls, anchor){ return '<text class="pl2-l' + (cls ? ' ' + cls : '') + '" x="' + n1(x) + '" y="' + n1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
    function sub(a, b){ return a + '<tspan class="pl2-sub" dy="3">' + b + '</tspan><tspan dy="-3"></tspan>'; }

    /* ---------------------------------------------------------------- paint: every frame reads the drawn launch */
    var drawn = {};
    function paint(){
      if(!G || !cam) return;
      placeControls();
      if(st.tab === 'launch') paintLaunch(); else if(st.tab === 'drop') paintDrop(); else paintCart();
      paintCause();
      if(prog){ var L = flight(); prog.name('t = ' + f1(st.f * L.T) + ' s of ' + f1(L.T) + ' s'); }
    }
    function labelsFit(list){
      // labels in priority order; a later one that would touch an earlier one moves down, then up, then is dropped
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q) return;
        var wd = q.w || measure(q.s, q.cls) + 4, ht = 17;
        var x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        x = Math.max(4, Math.min(G.W - wd - 4, x));
        var tries = [0, 17, -17, 34, -34], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){ var b = { x: x, y: q.y - 13 + tries[i], w: wd, h: ht }; if(b.y < 2 || b.y + ht > G.H - 2) continue; if(!placed.some(function(p){ return b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 4 && p.y < b.y + b.h + 4; }) && !(q.avoid || []).some(function(p){ return b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 4 && p.y < b.y + b.h + 4; })) ok = b; }
        if(!ok) return;
        placed.push(ok);
        out += txt(ok.x, ok.y + 13, q.s, q.cls, 'start');
      });
      return out;
    }
    var meas = null, mcache = {};
    function measure(s2, cls){
      var key = (cls || '') + '|' + s2; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = mk('text', 'pl2-l', svg); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'pl2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s2;
      var w2 = 0; try{ w2 = meas.getBBox().width; }catch(e){} if(!w2) w2 = s2.replace(/<[^>]+>/g, '').length * 7.4;
      mcache[key] = w2; return w2;
    }
    /* a knob and its tag, as boxes in picture units (labels keep off both) */
    function knobBox(h2){
      if(!h2 || !h2.el || h2.el.hidden) return null;
      var b = svg.getBoundingClientRect(), k = b.width / G.W, out = [];
      [h2.knob, h2.el.querySelector && h2.el.querySelector('.tk2-tag')].forEach(function(e){ if(!e) return; var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 4, y: (r.top - b.top) / k - 4, w: r.width / k + 8, h: r.height / k + 8 }); });
      return out;
    }
    function paintLaunch(){
      var g = G, s = st.launch, L = flight(), sb = strobeOf(L.T), t = st.f * L.T, vs = vsOf();
      var x0 = g.x0, y0 = Y(s.h), out = '';
      // wall, cliff, path up to t, strobe images up to t, shadows
      out += '<rect class="pl2-wall" x="0" y="0" width="' + g.wall + '" height="' + g.gy + '" fill="url(#pl2-brick)"/><rect class="pl2-wallcap" x="0" y="0" width="' + g.wall + '" height="' + g.gy + '"/>';
      if(s.h > 0.01) out += cliffPath(x0 - 6, y0);
      var pts = []; for(var k = 0; k <= 80; k++){ var tk = Math.min(t, L.T * k / 80), q = L.at(tk); pts.push(n1(X(q.x)) + ',' + n1(Y(Math.max(0, q.y)))); }
      out += '<polyline class="pl2-path" points="' + pts.join(' ') + '"/>';
      var imgs = sb.ts.filter(function(tt){ return tt <= t + 1e-9; });
      var gsh = '', wsh = '', bl = '';
      imgs.forEach(function(tt, i){ var q = L.at(tt), px = X(q.x), py = Y(Math.max(0, q.y));
        gsh += '<ellipse class="pl2-gsh" cx="' + n1(px) + '" cy="' + n1(g.gy + 7) + '" rx="' + n1(g.br * 0.9) + '" ry="3" data-x="' + q.x.toFixed(4) + '"/>';
        wsh += '<circle class="pl2-wsh" cx="' + n1(g.wall / 2) + '" cy="' + n1(py) + '" r="' + n1(Math.min(g.br * 0.8, g.wall / 2 - 3)) + '" data-y="' + Math.max(0, q.y).toFixed(4) + '"/>';
        bl += ballSvg(px, py, g.br, 'is-img');
      });
      out += gsh + wsh + bl;
      // the landing flag
      var land = L.at(L.T), fx = X(land.x);
      if(st.f >= 1 - 1e-9) out += '<g class="pl2-flag"><line x1="' + n1(fx) + '" x2="' + n1(fx) + '" y1="' + g.gy + '" y2="' + n1(g.gy - 30) + '"/><path d="M' + n1(fx) + ' ' + n1(g.gy - 30) + ' l16 5 l-16 5 Z"/></g>';
      // the cannon at the launch point (its barrel's pivot is the launch point)
      var cs = g.ph ? 30 : 40;
      out += cannon(x0, y0, s.ang, cs, 'is-live pl2-cannon');
      // the launch velocity: an arrow from the muzzle along the barrel, its length the launch speed
      var r = s.ang * Math.PI / 180, mx = x0 + Math.cos(r) * cs * 0.9, my = y0 - Math.sin(r) * cs * 0.9;
      out += vArrow(mx, my, Math.cos(r) * s.v * vs, -Math.sin(r) * s.v * vs, 'is-v0', 3.2);
      // the ball now (at t), with its velocity and its two parts
      var now2 = L.at(t), bx = X(now2.x), by = Y(Math.max(0, now2.y));
      out += ballSvg(bx, by, g.br + 1.5, 'is-now');
      gW.innerHTML = out;
      var va = '';
      if(st.f > 0.001 || true){
        va += vArrow(bx, by, now2.vx * vs, 0, 'is-vx', 3) + vArrow(bx, by, 0, -now2.vy * vs, 'is-vy', 3) + vArrow(bx, by, now2.vx * vs, -now2.vy * vs, 'is-v', 2.2);
      }
      gV.innerHTML = va;
      drawn = { L: L, t: t, imgs: imgs, x: now2.x, y: now2.y, vx: now2.vx, vy: now2.vy, sb: sb };
      // labels: the ball's velocity parts, the speed tag, the flag, the height, the shadows' rows, the angle
      var av = [].concat(knobBox(H_.aim) || [], knobBox(H_.h) || []);
      av.push({ x: bx - g.br - 2, y: by - g.br - 2, w: 2 * g.br + 4, h: 2 * g.br + 4 });
      var vxT = now2.vx * vs, vyT = -now2.vy * vs;
      gL.innerHTML = labelsFit([
        { s: sub('v', 'x') + ' ' + f1(now2.vx) + ' m/s', x: bx + vxT + 6, y: by + (vyT > 0 ? -8 : 18), cls: 'is-vx', avoid: av },
        { s: sub('v', 'y') + ' ' + sg1(now2.vy) + ' m/s', x: bx + 8, y: by + vyT + (vyT < 0 ? -6 : 16), cls: 'is-vy', avoid: av },
        st.f >= 1 - 1e-9 ? { s: f1(L.R) + ' m', x: fx, y: g.gy - 36, anchor: 'middle', cls: 'is-flag', avoid: av } : null,
        s.h > 0.01 ? { s: 'cliff ' + f1(s.h) + ' m', x: g.wall + 4, y: Math.max(y0 + 22, g.gy - 10), cls: 'is-cliff', avoid: av } : null,
        { s: 'ground shadow: even steps', x: g.wall + 6, y: g.gy + 24, cls: 'is-gsh', avoid: av },
        { s: 'wall shadow', x: g.wall + 4, y: 18, cls: 'is-wsh', avoid: av }
      ]);
      title.textContent = 'Launch at ' + f1(s.v) + ' meters per second, ' + s.ang + ' degrees, from ' + (/^(8|1[18](\.|$))/.test(f1(s.h)) ? 'an ' : 'a ') + f1(s.h) + ' meter cliff. In the air ' + f1(L.T) + ' seconds, lands ' + f1(L.R) + ' meters out. ' + imgs.length + ' images every ' + sb.dt + ' seconds.';
    }
    function paintDrop(){
      var g = G, d = st.drop, L = flight(), sb = strobeOf(L.T), t = st.f * L.T, vs = vsOf(), x0 = g.x0, y0 = Y(d.h), out = '';
      out += '<rect class="pl2-wall" x="0" y="0" width="' + g.wall + '" height="' + g.gy + '" fill="url(#pl2-brick)"/><rect class="pl2-wallcap" x="0" y="0" width="' + g.wall + '" height="' + g.gy + '"/>';
      out += cliffPath(x0 - 12, y0);
      var imgs = sb.ts.filter(function(tt){ return tt <= t + 1e-9; }), lv = '', ia = '', ib = '';
      imgs.forEach(function(tt){ var a = L.A.at(tt), b = L.B.at(tt), ya = Y(Math.max(0, a.y)), yb = Y(Math.max(0, b.y));
        lv += '<line class="pl2-level" x1="' + n1(X(a.x)) + '" x2="' + n1(X(b.x)) + '" y1="' + n1(ya) + '" y2="' + n1(yb) + '"/>';
        ia += ballSvg(X(a.x), ya, g.br, 'is-img is-a'); ib += ballSvg(X(b.x), yb, g.br, 'is-img');
      });
      var pts = []; for(var k = 0; k <= 60; k++){ var q = L.B.at(Math.min(t, L.T * k / 60)); pts.push(n1(X(q.x)) + ',' + n1(Y(Math.max(0, q.y)))); }
      out += '<polyline class="pl2-path" points="' + pts.join(' ') + '"/>' + lv + ia + ib;
      // a hand at the cliff's top holds both before they go: drawn as a launch ledge
      out += '<rect class="pl2-ledge" x="' + n1(x0 - 16) + '" y="' + n1(y0 + g.br) + '" width="22" height="5" rx="2"/>';
      var a1 = L.A.at(t), b1 = L.B.at(t), ax = X(a1.x), ay = Y(Math.max(0, a1.y)), bx = X(b1.x), by = Y(Math.max(0, b1.y));
      out += ballSvg(ax, ay, g.br + 1.5, 'is-now is-a') + ballSvg(bx, by, g.br + 1.5, 'is-now');
      // the throw: an arrow from the thrown ball's start, its length the throw speed
      out += vArrow(x0 + g.br, y0, d.u * vs, 0, 'is-v0', 3.2);
      gW.innerHTML = out;
      gV.innerHTML = vArrow(ax, ay, 0, -a1.vy * vs, 'is-vy', 3) + vArrow(bx, by, b1.vx * vs, 0, 'is-vx', 3) + vArrow(bx, by, 0, -b1.vy * vs, 'is-vy', 3);
      drawn = { L: L, t: t, imgs: imgs, ya: a1.y, yb: b1.y, xb: b1.x };
      var av = [].concat(knobBox(H_.u) || [], knobBox(H_.h) || []);
      av.push({ x: ax - 10, y: ay - 10, w: 20, h: 20 }, { x: bx - 10, y: by - 10, w: 20, h: 20 });
      gL.innerHTML = labelsFit([
        { s: 'dropped', x: ax - 12, y: ay + 4, anchor: 'end', cls: 'is-a', avoid: av },
        { s: 'thrown', x: bx + 12, y: by - 10, cls: 'is-b', avoid: av },
        st.f >= 1 - 1e-9 ? { s: 'both land at ' + F(L.T, 2) + ' s', x: Math.max(X(0) + 20, (X(0) + X(L.B.R)) / 2), y: g.gy - 14, anchor: 'middle', cls: 'is-flag', avoid: av } : null,
        { s: 'cliff ' + f1(d.h) + ' m', x: g.wall + 4, y: Math.max(y0 + 22, g.gy - 10), cls: 'is-cliff', avoid: av },
        { s: sub('v', 'x') + ' ' + f1(b1.vx) + ' m/s', x: bx + b1.vx * vs + 6, y: by + 4, cls: 'is-vx', avoid: av }
      ]);
      title.textContent = 'Two balls leave ' + (/^(8|1[18](\.|$))/.test(f1(d.h)) ? 'an ' : 'a ') + f1(d.h) + ' meter cliff together: one dropped, one thrown sideways at ' + f1(d.u) + ' meters per second. Both land after ' + F(L.T, 2) + ' seconds; the thrown one ' + f1(L.B.R) + ' meters out.';
    }
    function paintCart(){
      var g = G, c = st.cart, L = flight(), sb = strobeOf(L.T), t = st.f * L.T, vs = g.vs, out = '', cv = c.view === 'cart';
      var cl = Math.max(46, 1.6 * cam.ppm), ch = Math.max(22, cl * 0.3), tube = ch * 1.1;
      // world: the cart starts at x = 0 (ground view) and moves u t; seen from the cart it stays put and the ground slides back
      var off = cv ? -c.u * t : 0;
      var cx0 = G.x0 + (cv ? (g.W - G.x0 * 2) / 2 : 0), cartX = function(tt){ return cx0 + (cv ? 0 : c.u * tt) * cam.ppm; };
      // rails and their sleepers (they slide back seen from the cart)
      out += '<line class="pl2-rail" x1="0" x2="' + g.W + '" y1="' + n1(g.gy - 3) + '" y2="' + n1(g.gy - 3) + '"/>';
      var sp = 0.5 * cam.ppm, o0 = ((off * cam.ppm) % sp + sp) % sp;
      for(var x = o0 - sp; x < g.W + sp; x += sp) out += '<rect class="pl2-sleeper" x="' + n1(x - 3) + '" y="' + n1(g.gy - 3) + '" width="6" height="6"/>';
      // a post on the ground every 2 m (so the ground's motion shows from the cart)
      for(var pm = -4; pm < 60; pm += 2){ var pxp = cx0 + (pm + off) * cam.ppm; if(pxp < -10 || pxp > g.W + 10) continue; out += '<rect class="pl2-post" x="' + n1(pxp - 2) + '" y="' + n1(g.gy - 22) + '" width="4" height="19" rx="1"/>'; }
      var imgs = sb.ts.filter(function(tt){ return tt <= t + 1e-9; });
      var pts = []; for(var k = 0; k <= 60; k++){ var tk = Math.min(t, L.T * k / 60), q = cv ? L.cart(tk) : L.ground(tk); pts.push(n1(cx0 + q.x * cam.ppm) + ',' + n1(g.gy - tube - ch - q.y * cam.ppm)); }
      out += '<polyline class="pl2-path" points="' + pts.join(' ') + '"/>';
      imgs.forEach(function(tt){ var q = cv ? L.cart(tt) : L.ground(tt); out += '<line class="pl2-tick" x1="' + n1(cartX(tt)) + '" x2="' + n1(cartX(tt)) + '" y1="' + n1(g.gy + 6) + '" y2="' + n1(g.gy + 14) + '"/>' + ballSvg(cx0 + q.x * cam.ppm, g.gy - tube - ch - q.y * cam.ppm, g.br, 'is-img'); });
      // the cart at t
      var X0 = cartX(t), body = g.gy - ch - 8;
      out += '<g class="pl2-cart"><rect class="pl2-cbody" x="' + n1(X0 - cl / 2) + '" y="' + n1(body) + '" width="' + n1(cl) + '" height="' + n1(ch) + '" rx="5"/><rect class="pl2-ctube" x="' + n1(X0 - 7) + '" y="' + n1(body - tube) + '" width="14" height="' + n1(tube + 2) + '" rx="3"/>' +
        [-0.3, 0.3].map(function(f){ return '<circle class="pl2-cwheel" cx="' + n1(X0 + cl * f) + '" cy="' + n1(g.gy - 8) + '" r="7.5"/>'; }).join('') + '</g>';
      var q1 = cv ? L.cart(t) : L.ground(t), bx = cx0 + q1.x * cam.ppm, by = g.gy - tube - ch - q1.y * cam.ppm;
      out += ballSvg(bx, by, g.br + 1.5, 'is-now');
      // the launch arrows: the cart's velocity (from its front) and the ball's launch speed relative to the cart (up)
      var cvx = cv ? 0 : c.u;
      out += vArrow(X0 + cl / 2 + 4, body + ch / 2, c.u * vs * (cv ? 0 : 1), 0, 'is-vcart', 3.2);
      out += vArrow(X0, body - tube - 6, 0, -c.w * vs, 'is-v0', 3.2);
      gW.innerHTML = out;
      gV.innerHTML = vArrow(bx, by, q1.vx * vs, 0, 'is-vx', 3) + vArrow(bx, by, 0, -q1.vy * vs, 'is-vy', 3);
      drawn = { L: L, t: t, imgs: imgs, bx: q1.x, cart: cv ? 0 : c.u * t, vx: q1.vx, vy: q1.vy };
      var av = [].concat(knobBox(H_.u) || [], knobBox(H_.w) || [], knobBox(H_.view) || []);
      av.push({ x: bx - 10, y: by - 10, w: 20, h: 20 });
      gL.innerHTML = labelsFit([
        { s: cv ? 'seen from the cart' : 'seen from the ground', x: 10, y: 22, cls: 'is-view', avoid: av },
        !cv ? { s: 'cart ' + f1(c.u) + ' m/s', x: X0 + cl / 2 + c.u * vs + 10, y: body + ch / 2 + 4, cls: 'is-cart', avoid: av } : null,
        { s: 'up ' + f1(c.w) + ' m/s', x: X0 + 12, y: body - tube - c.w * vs * 0.7, cls: 'is-up', avoid: av },
        { s: sub('v', 'x') + ' ' + f1(q1.vx) + ' m/s', x: bx + Math.max(q1.vx * vs, 0) + 8, y: by + 4, cls: 'is-vx', avoid: av },
        st.f >= 1 - 1e-9 ? { s: 'lands back in the cart', x: X0, y: body - tube - 30, anchor: 'middle', cls: 'is-flag', avoid: av } : null
      ]);
      title.textContent = 'A cart rolls at ' + f1(c.u) + ' meters per second and fires a ball straight up at ' + f1(c.w) + ' meters per second (seen from the cart). ' + (cv ? 'Seen from the cart the ball goes straight up and down.' : 'Seen from the ground its path is a parabola.') + ' It lands back in the cart after ' + F(L.T, 2) + ' seconds.';
    }

    /* ---------------------------------------------------------------- the controls on the picture */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle, .tk2-drag, .pl2-seg').forEach(function(e){ e.remove(); }); H_ = {}; }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var g = G, vs = g.vs;
      if(st.tab === 'launch'){
        var cs = g.ph ? 30 : 40;
        H_.aim = K.handle(layer, { key: 'apphys-pl-aim', chip: false, label: 'Launch velocity: drag the arrow’s tip to aim and to change the speed. Left and right aim, up and down change the speed.',
          value: st.launch.ang * 100 + st.launch.v, min: -3000, max: 8530, step: 1,
          at: function(v){ var a = Math.round(v / 100), s = v - a * 100, r = a * Math.PI / 180, d = cs * 0.9 + s * vsOf({ v: s, angle: a }) + 14; return [g.x0 + Math.cos(r) * d, Y(st.launch.h) - Math.sin(r) * d]; },
          pick: function(x, y){ var dx = x - g.x0, dy = Y(st.launch.h) - y, a = Math.round(Math.atan2(dy, dx) * 180 / Math.PI / 5) * 5, lo = st.launch.h > 0.5 ? -30 : 0; a = clamp(a, lo, 85);
            // the speed whose arrow ends nearest the finger (the scale depends on the launch)
            var d0 = Math.hypot(dx, dy) - cs * 0.9 - 14, best = 5, bd = 1e9; for(var sp = 5; sp <= 30; sp++){ var e = Math.abs(sp * vsOf({ v: sp, angle: a }) - d0); if(e < bd){ bd = e; best = sp; } } return a * 100 + best; },
          dir: function(v){ return -Math.round(v / 100); },
          keys: function(v, key, shift){ var a = Math.round(v / 100), s = v - a * 100, lo = st.launch.h > 0.5 ? -30 : 0; if(key === 'ArrowLeft') a = Math.min(85, a + 5); else if(key === 'ArrowRight') a = Math.max(lo, a - 5); else if(key === 'ArrowUp') s = Math.min(30, s + (shift ? 5 : 1)); else if(key === 'ArrowDown') s = Math.max(5, s - (shift ? 5 : 1)); else return undefined; return a * 100 + s; },
          valuetext: function(v){ var a = Math.round(v / 100); return 'launch at ' + (v - a * 100) + ' meters per second, ' + a + ' degrees'; },
          tag: function(v){ var a = Math.round(v / 100); return (v - a * 100) + ' m/s, ' + M.minus(String(a)) + '°'; }, tagSide: function(v){ var p = this.at ? null : null; var a = Math.round(v / 100), s2 = v - a * 100, r = a * Math.PI / 180, yk = Y(st.launch.h) - Math.sin(r) * ((g.ph ? 30 : 40) * 0.9 + s2 * vsOf({ v: s2, angle: a }) + 14); return yk < 56 ? 'down' : 'up'; },
          onStart: function(){ hideCue(true); tourDid('aim'); stopWatch(); cause.take(null); },
          onInput: function(v){ var a = Math.round(v / 100); st.launch.ang = a; st.launch.v = v - a * 100; st.f = 1; if(prog) prog.value(1); refit(); } });
        H_.h = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Cliff height: drag the cliff’s top edge up or down', value: st.launch.h, min: 0, max: 40, step: 1,
          at: function(v){ return [g.wall + 16, Y(v)]; }, pick: function(x, y){ return clamp(Math.round((g.gy - y) / cam.ppm), 0, 40); }, dir: function(){ return -90; },
          valuetext: function(v){ return 'cliff ' + v + ' meters high'; },
          onStart: function(){ hideCue(true); tourDid('cliff'); stopWatch(); cause.take(null); }, onInput: function(v){ st.launch.h = v; if(v < 0.5 && st.launch.ang < 0) st.launch.ang = 0; st.f = 1; if(prog) prog.value(1); refit(); } });
      } else if(st.tab === 'drop'){
        H_.u = K.handle(layer, { key: 'apphys-pl-throw', chip: false, label: 'Throw speed: drag the arrow’s tip right or left', value: st.drop.u, min: 1, max: 25, step: 1,
          at: function(v){ return [g.x0 + g.br + v * vsOf() + 14, Y(st.drop.h)]; }, pick: function(x){ return clamp(Math.round((x - g.x0 - g.br - 14) / vsOf()), 1, 25); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'thrown sideways at ' + v + ' meters per second'; }, tag: function(v){ return v + ' m/s'; }, tagSide: function(){ return Y(st.drop.h) < 56 ? 'down' : 'up'; },
          onStart: function(){ hideCue(true); tourDid('aim'); stopWatch(); cause.take(null); }, onInput: function(v){ st.drop.u = v; st.f = 1; if(prog) prog.value(1); refit(); } });
        H_.h = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Cliff height: drag the cliff’s top edge up or down', value: st.drop.h, min: 5, max: 40, step: 1,
          at: function(v){ return [g.wall + 16, Y(v)]; }, pick: function(x, y){ return clamp(Math.round((g.gy - y) / cam.ppm), 5, 40); }, dir: function(){ return -90; },
          valuetext: function(v){ return 'cliff ' + v + ' meters high'; },
          onStart: function(){ hideCue(true); tourDid('cliff'); stopWatch(); cause.take(null); }, onInput: function(v){ st.drop.h = v; st.f = 1; if(prog) prog.value(1); refit(); } });
      } else {
        var cvw = function(){ return st.cart.view === 'cart'; };
        var cx0 = function(){ return G.x0 + (cvw() ? (G.W - G.x0 * 2) / 2 : 0); };
        var cl = function(){ return Math.max(46, 1.6 * cam.ppm); }, chh = function(){ return Math.max(22, cl() * 0.3); };
        H_.u = K.handle(layer, { key: 'apphys-pl-cart', chip: false, label: 'Cart speed: drag the tip of the cart’s arrow', value: st.cart.u, min: 0, max: 8, step: 0.5,
          at: function(v){ var tt = st.f * flight().T, X0 = cx0() + (cvw() ? 0 : st.cart.u * tt) * cam.ppm; return [X0 + cl() / 2 + 4 + v * vs + 14, G.gy - chh() - 8 + chh() / 2]; },
          pick: function(x){ var tt = st.f * flight().T, X0 = cx0() + (cvw() ? 0 : st.cart.u * tt) * cam.ppm; return clamp(Math.round((x - X0 - cl() / 2 - 18) / vs * 2) / 2, 0, 8); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'cart rolls at ' + v + ' meters per second'; },
          onStart: function(){ hideCue(true); tourDid('cart'); stopWatch(); cause.take(null); st.f = 1; if(prog) prog.value(1); }, onInput: function(v){ st.cart.u = v; refit(); } });
        H_.w = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Launch speed up, seen from the cart: drag the ball’s arrow up or down', value: st.cart.w, min: 2, max: 12, step: 0.5,
          at: function(v){ var tt = st.f * flight().T, X0 = cx0() + (cvw() ? 0 : st.cart.u * tt) * cam.ppm; return [X0, G.gy - chh() - 8 - chh() * 1.1 - 6 - v * vs - 14]; },
          pick: function(x, y){ var tt = st.f * flight().T; return clamp(Math.round((G.gy - chh() - 8 - chh() * 1.1 - 20 - y) / vs * 2) / 2, 2, 12); }, dir: function(){ return -90; },
          valuetext: function(v){ return 'ball launched straight up at ' + v + ' meters per second relative to the cart'; },
          onStart: function(){ hideCue(true); stopWatch(); cause.take(null); st.f = 1; if(prog) prog.value(1); }, onInput: function(v){ st.cart.w = v; refit(); } });
        var seg = document.createElement('div'); seg.className = 'pl2-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Seen from');
        seg.innerHTML = '<span class="pl2-seg-l" aria-hidden="true">Seen from</span>' + [['ground', 'Ground'], ['cart', 'Cart']].map(function(x){ return '<button type="button" class="pl2-segb" data-v="' + x[0] + '" aria-pressed="' + (st.cart.view === x[0]) + '">' + x[1] + '</button>'; }).join('');
        seg.addEventListener('click', function(e){ var b = e.target.closest('.pl2-segb'); if(!b) return; hideCue(true); tourDid('view'); stopWatch(); cause.take(null); st.cart.view = b.getAttribute('data-v'); seg.querySelectorAll('.pl2-segb').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); fadeBox(); refit(true); });
        layer.el.appendChild(seg);
        H_.view = { el: seg, knob: seg };
      }
      placeControls();
    }
    function placeControls(){
      if(!kit || !G) return;
      Object.keys(H_).forEach(function(k){ if(H_[k] && H_[k].place) H_[k].place(); });
      var seg = layer.el.querySelector('.pl2-seg'); if(seg){ seg.style.right = '8px'; seg.style.top = '8px'; }
      if(H_.u && st.tab === 'cart') H_.u.el.hidden = st.cart.view === 'cart';
    }

    /* ---------------------------------------------------------------- the camera: it zooms smoothly to fit the flight */
    function refit(instant){
      var tgt = fitOf();
      // zooming out is at once (nothing may leave the picture); zooming in eases
      if(!cam || instant || red() || tgt < cam.ppm) cam = { ppm: tgt, from: tgt, to: tgt, t0: 0 };
      else cam = { ppm: cam.ppm, from: cam.ppm, to: tgt, t0: now() };
      paint(); kick();
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    function loop(){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]')) return;
      var busy = false;
      if(cam && cam.to !== cam.ppm){ var k = Math.min(1, (now() - cam.t0) / 280), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cam.ppm = cam.from + (cam.to - cam.from) * e; if(k >= 1) cam.ppm = cam.to; else busy = true; }
      if(st.watch){
        var L = flight(), rate = L.T < 1.5 ? 0.5 : 1, f = (now() - st.watch.t0) / 1000 * rate / L.T;
        if(f >= 1){ st.f = 1; st.watch = null; watchEnded(); } else { st.f = f; busy = true; }
        if(prog) prog.value(st.f);
      }
      paint();
      if(busy) raf = requestAnimationFrame(loop);
    }
    function startWatch(){
      hideCue(true); cause.take(null); tourDid('watch');
      if(red()){ st.f = 1; if(prog) prog.value(1); fadeBox(); paint(); watchEnded(); return; }
      st.watch = { t0: now() }; st.f = 0; if(prog) prog.value(0); watchB.textContent = 'Watching…'; watchB.disabled = true;
      var r = box.getBoundingClientRect(); if(r.top < 0 || r.bottom > (window.innerHeight || 800)) try{ box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){}
      kick();
    }
    function stopWatch(){ if(st.watch){ st.watch = null; } watchB.textContent = 'Watch it'; watchB.disabled = false; }
    function watchEnded(){
      watchB.textContent = 'Watch it'; watchB.disabled = false;
      var tk = { launch: 'The ground shadow never changes speed; the wall shadow slows going up and speeds up coming down.', drop: 'Sideways speed does not change the fall: both land together.', cart: 'The ball keeps the cart’s sideways speed, so it lands back in the cart.' }[st.tab];
      if(kit) cause.take(tk);
      say(tk);
    }
    watchB.addEventListener('click', startWatch);
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); stopWatch(); cause.take(null); st[st.tab] = Object.assign({}, DEF[st.tab]); st.f = 1; if(prog) prog.value(1); fadeBox(); built = ''; layout(); });

    /* ---------------------------------------------------------------- the cause line, from the drawn launch */
    var causeQ = '';
    function narrow(){ return (window.innerWidth || 1000) < 640; }
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var parts, pre = '', nm = narrow(), d = drawn, L = d.L, full = st.f >= 1 - 1e-9;
      if(st.tab === 'launch'){
        if(full) parts = [{ t: 'vx stays ' + f1(L.vx) + ' m/s', role: 'vx' }, { t: 'vy changes 9.8 m/s each second', role: 'vy', join: '+' }, { t: F(L.T, 2) + ' s in the air', role: 'ink' }, { t: 'lands ' + f1(L.R) + ' m out', role: 'res' }];
        else { pre = 'At ' + F(d.t, 2) + ' s:'; parts = [{ t: 'vx ' + f1(d.vx) + ' m/s', role: 'vx' }, { t: 'vy ' + sg1(d.vy) + ' m/s', role: 'vy', join: '+' }, { t: f1(d.x) + ' m out, ' + f1(Math.max(0, d.y)) + ' m up', role: 'res' }]; }
        if(nm && full) parts[1].t = 'vy −9.8 m/s each s';
      } else if(st.tab === 'drop'){
        if(full) parts = [{ t: 'both start with vy 0', role: 'vy' }, { t: 'same ' + f1(st.drop.h) + ' m fall', role: 'ink' }, { t: 'both land at ' + F(L.T, 2) + ' s', role: 'res' }, { t: 'thrown one ' + f1(L.B.R) + ' m out', role: 'vx' }];
        else { pre = 'At ' + F(d.t, 2) + ' s:'; parts = [{ t: 'both ' + f1(Math.max(0, d.ya)) + ' m up', role: 'vy' }, { t: 'thrown one ' + f1(d.xb) + ' m out', role: 'vx' }]; }
        if(nm && full) parts[1].t = f1(st.drop.h) + ' m fall';
      } else {
        var c = st.cart, cv = c.view === 'cart';
        if(full) parts = cv ? [{ t: 'vx 0 relative to the cart', role: 'vx' }, { t: 'straight up and down in ' + F(L.T, 2) + ' s', role: 'vy' }, { t: 'lands back in the cart', role: 'res' }]
          : [{ t: 'ball keeps the cart’s ' + f1(c.u) + ' m/s', role: 'vx' }, { t: 'up and down in ' + F(L.T, 2) + ' s', role: 'vy' }, { t: 'both move ' + f1(L.D) + ' m', role: 'ink' }, { t: 'lands back in the cart', role: 'res' }];
        else { pre = 'At ' + F(d.t, 2) + ' s:'; parts = [{ t: 'ball ' + f1(d.bx) + ' m along', role: 'vx' }, { t: 'cart ' + f1(d.cart) + ' m along', role: 'ink', join: '+' }, { t: 'ball right above the cart', role: 'res' }]; }
        if(nm && full && !cv){ parts[0].t = 'keeps ' + f1(c.u) + ' m/s'; parts[2].t = 'both ' + f1(L.D) + ' m'; parts[3].t = 'back in the cart'; }
        if(nm && full && cv){ parts[0].t = 'vx 0 to the cart'; parts[1].t = 'up and down in ' + F(L.T, 2) + ' s'; parts[2].t = 'back in the cart'; }
      }
      var q = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts, pre); cause.el.setAttribute('data-res', full ? 'flight' : 'moment');
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec pl2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="pl2-howit">' + (data.howItWorks || '') + '</div>' +
      '<h3 class="ls-title-l">How this picture is drawn</h3><ul class="pl2-list">' +
      '<li>No air resistance; g = 9.8 m/s² downward (the equations sheet). x = v<sub>x</sub>t and y = h + v<sub>y0</sub>t − ½gt² from the launch point; the time in the air solves y = 0.</li>' +
      '<li>The images of the ball are at equal times (the step is said under the picture’s title for screen readers and set so there are about twelve). Their shadows on the ground are evenly spaced, because v<sub>x</sub> never changes; their shadows on the wall close up on the way up and spread out on the way down, because v<sub>y</sub> changes by 9.8 m/s every second.</li>' +
      '<li>The arrows on the ball are its velocity v and its two parts v<sub>x</sub> and v<sub>y</sub>, all to one scale; the launch arrow at the muzzle is the launch velocity to the same scale.</li>' +
      '<li>Moving cart: velocities add in one dimension only (the AP® Physics 1 scope): seen from the ground, the ball’s sideways velocity is the cart’s. Seen from the cart, it is zero.</li>' +
      '<li>The picture zooms out to keep the whole flight in view; the numbers are the same at any zoom.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">Launch: on the arrow’s tip, left and right aim by 5°, up and down change the speed by 1 m/s (Shift 5). The cliff’s knob: up and down by 1 m. The time bar: the arrow keys move through the flight.</p>';
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      ['launch', 'drop', 'cart'].forEach(function(k){
        cues[k] = K.cue(layer, { key: 'apphys-pl-' + k, text: CUE[k], side: k === 'cart' ? 'left' : 'right', at: function(){
          var h2 = H_[k === 'launch' ? 'aim' : 'u']; if(!h2 || !G) return [0, 0];
          var r = h2.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / G.W;
          if(k === 'cart') return [(r.left - b.left) / s - 4, (r.top + r.height / 2 - b.top) / s];
          return [(r.right - b.left) / s + 4, (r.top + r.height / 2 - b.top) / s];
        } });
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel) || stage.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.launch = K.tour({ key: 'apphys-pl-launch', label: 'Show me how', steps: [
        { id: 'aim', text: 'Drag the tip of the launch arrow: its direction aims, its length is the speed.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'time', text: 'Slide the time bar: the ground shadow moves in even steps; the wall shadow’s steps shrink going up and grow coming down.', target: function(){ return kr('.tk2-prog'); } },
        { id: 'cliff', text: 'Drag the cliff’s top to launch from higher up.', target: function(){ return kr('.tk2-handle.is-quiet .tk2-knob'); } }] });
      tours.drop = K.tour({ key: 'apphys-pl-drop', label: 'Show me how', steps: [
        { id: 'aim', text: 'Drag the arrow to throw one ball faster sideways. The other is dropped.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'watch', text: 'Watch it: the two balls stay level all the way down.', target: function(){ return watchB.getBoundingClientRect(); } }] });
      tours.cart = K.tour({ key: 'apphys-pl-cart', label: 'Show me how', steps: [
        { id: 'cart', text: 'Drag the cart’s arrow to set its speed. The ball goes straight up from it.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'view', text: 'Seen from the cart, the ball goes straight up and down; from the ground, it curves.', target: function(){ return kr('.pl2-seg'); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - timeRow.getBoundingClientRect().height - 34;
    }
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, phone = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(clamp(availH(), phone ? 320 : 380, phone ? 540 : 620)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(400, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G = geo(W, H, phone); cam = null;
      build(); refit(true); makeControls(); paint();
      if(cue && cue.active()) cue.place();
    }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopWatch(); cause.take(null);
      st.tab = v; st.f = 1; if(prog) prog.value(1); built = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(PURPOSE[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      fadeBox(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'projectile-lab', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active())) cue.show(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopWatch(); if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active())) cue.show(); }, 30);
    }
    stage.__pl = { st: st, geo: function(){ return G; }, cam: function(){ return cam; }, vs: function(){ return vsOf(); }, drawn: function(){ return drawn; }, flight: flight, layout: layout, set: function(o){ Object.assign(st[st.tab], o); st.f = 1; if(prog) prog.value(1); refit(true); makeControls(); paint(); }, time: function(f){ st.f = f; if(prog) prog.value(f); paint(); } };
    stage.setAttribute('data-tab', 'launch');
    return {
      shown: shown, stop: function(){ stopWatch(); },
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue) cue.show(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* ============================================================ quiz figures */
  /* The setup only (the problem's givens), never an answer. */
  // w, h: a phone draws the figure at its box's own size (1 unit = 1 px).
  function figure(f, w, h){
    var fit = !!w; w = w || 520; h = h || 250;
    var p = [], ground = h - 30;
    // Sky and ground run past the viewBox, so a stage that letterboxes the
    // figure shows more of the same scene, not a blank band.
    p.push('<rect class="pl-sky" x="-600" y="-600" width="' + (w + 1200) + '" height="' + (ground + 600) + '"/>');
    p.push(grass(-600, w + 600, ground));
    if(f.cart){
      var cx = Math.min(150, Math.round(w * 0.3));
      p.push(cartArt(cx, ground, 90));
      p.push(PS.arrow(cx, ground - 64, 70, 0, { cls: 'pl-cartv', width: 3, label: 'v_cart' }));
      p.push(label(cx + 80, ground - 80, F(f.u, 1) + ' m/s', 'start', 'pl-mk'));
      p.push(ball(cx, ground - 66, 7));
      p.push(PS.arrow(cx, ground - 76, 0, -80, { cls: 'vel', width: 3 }));
      p.push(label(cx + 10, ground - 140, F(f.w, 1) + ' m/s up (seen from the cart)', 'start', 'pl-mk'));
      p.push('<path class="pl-guide" d="M' + (cx + 90) + ' ' + (ground - 20) + 'h160" stroke-dasharray="4 6"/>');
      return PS.svg(w, h, 'A cart rolling to the right at ' + F(f.u, 1) + ' m/s launches a ball straight up at ' + F(f.w, 1) + ' m/s relative to the cart.', p.join(''));
    }
    var L = P.launch({ v: f.v, angle: f.angle, h: f.h, g: f.g }), Lo = f.other ? P.launch({ v: f.other.v, angle: f.other.angle, h: f.h, g: f.g }) : null;
    var spanX = Math.max(L.R, Lo ? Lo.R : 0, 4) * 1.15, spanY = Math.max(L.H, Lo ? Lo.H : 0, f.h, 2) * 1.2;
    var x0 = f.h ? 90 : 60, ppm = Math.min((w - x0 - 20) / spanX, (ground - 20) / spanY);
    var Xf = function(x){ return x0 + x * ppm; }, Yf = function(y){ return ground - y * ppm; };
    if(f.h) p.push(cliff(x0, Yf(f.h), ground, -600));
    var path = function(LL, cls){ var q = []; for(var k = 0; k <= 60; k++){ var s = LL.at(LL.T * k / 60); q.push(Xf(s.x).toFixed(1) + ',' + Yf(Math.max(0, s.y)).toFixed(1)); } return '<polyline class="' + cls + '" points="' + q.join(' ') + '"/>'; };
    if(f.show !== 'components') p.push(path(L, 'pl-guide'));
    if(Lo) p.push(path(Lo, 'pl-guide pl-a'));
    if(f.show === 'top' && L.tTop > 0){ var tp = L.at(L.tTop); p.push('<line class="pl-mark" x1="' + Xf(tp.x).toFixed(1) + '" x2="' + Xf(tp.x).toFixed(1) + '" y1="' + Yf(tp.y).toFixed(1) + '" y2="' + ground + '"/>' + label(Xf(tp.x) + 6, Yf(tp.y) - 6, 'highest point?', 'start', 'pl-mk')); }
    p.push(cannon(Xf(0) - 6, Yf(f.h) - 12, f.angle, 34, 'is-live'));
    // On a phone the components triangle is drawn larger, so v, vx and vy stay apart.
    var ox = Xf(0), oy = Yf(f.h), al = fit && f.show === 'components' ? Math.round(Math.min(130, w * 0.32)) : 70;
    p.push(arc(ox, oy, 34, f.angle));
    if(f.v > 0) p.push(PS.arrow(ox, oy, Math.cos(M.rad(f.angle)) * al, -Math.sin(M.rad(f.angle)) * al, { cls: 'vel', width: 3 }));
    if(f.angle) p.push(label(ox + 40, oy + (f.angle > 0 ? -6 : 18), M.minus(String(f.angle)) + '°', 'start', 'pl-mk'));
    if(f.v > 0) p.push(label(ox + Math.cos(M.rad(f.angle)) * al + 10, oy - Math.sin(M.rad(f.angle)) * al - (f.angle > 30 || f.show === 'components' ? 8 : -4), 'v = ' + F(f.v, 1) + ' m/s', 'start', 'pl-mk'));
    if(f.show === 'components'){
      p.push('<line class="pl-help" x1="' + ox + '" y1="' + oy + '" x2="' + (ox + Math.cos(M.rad(f.angle)) * al).toFixed(1) + '" y2="' + oy + '"/><line class="pl-help" x1="' + (ox + Math.cos(M.rad(f.angle)) * al).toFixed(1) + '" y1="' + oy + '" x2="' + (ox + Math.cos(M.rad(f.angle)) * al).toFixed(1) + '" y2="' + (oy - Math.sin(M.rad(f.angle)) * al).toFixed(1) + '"/>');
      p.push(label(ox + Math.cos(M.rad(f.angle)) * al / 2, oy + 16, 'v<tspan dy="4" font-size="0.75em">x</tspan>', 'middle', 'pl-mk') + label(ox + Math.cos(M.rad(f.angle)) * al + 8, oy - Math.sin(M.rad(f.angle)) * al / 2, 'v<tspan dy="4" font-size="0.75em">y</tspan>', 'start', 'pl-mk'));
    }
    if(Lo){ p.push(ball(ox + 4, oy - 4, 6, 'pl-a') + label(ox - 4, oy - 14, 'A', 'end', 'pl-id')); p.push(label(ox + 16, oy + 22, 'B', 'start', 'pl-id'));
      if(f.other.v === 0) p.push('<line class="pl-guide pl-a" x1="' + (ox + 4) + '" x2="' + (ox + 4) + '" y1="' + (oy + 4) + '" y2="' + ground + '"/>'); }
    if(f.h){ p.push('<line class="pl-help" x1="' + (x0 - 18) + '" x2="' + (x0 - 18) + '" y1="' + Yf(f.h).toFixed(1) + '" y2="' + ground + '"/>' + label(x0 - 24, (Yf(f.h) + ground) / 2 + 4, F(f.h, 1) + ' m', 'end', 'pl-mk pl-on-rock')); }
    return PS.svg(w, h, 'A ball launched at ' + F(f.v, 1) + ' m/s, ' + f.angle + '° from the horizontal, from ' + (f.h ? 'a height of ' + F(f.h, 1) + ' m' : 'level ground') + (Lo ? '; a second ball A leaves from the same point' : '') + '.', p.join(''));
  }

  /* ============================================================ quiz */
  function quiz(host, data){
    var TYPES = [
      { value: 'components', label: 'Components of a launch velocity' },
      { value: 'flight', label: 'Horizontal launch: time and distance' },
      { value: 'range', label: 'Time of flight and range' },
      { value: 'maxh', label: 'Maximum height' },
      { value: 'first', label: 'Which lands first?' },
      { value: 'vxconst', label: 'The horizontal velocity stays the same' },
      { value: 'relative', label: 'Seen from a moving cart' }
    ];
    T.drill(host, data, {
      slug: 'projectile-lab', types: TYPES, typeLabel: 'Kind of problem',
      title: function(p){ var t = TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice problem'; },
      generate: function(r, ctx, type){ return P.generate(r, ctx, type); },
      extra: function(el, p){ if(p.fig){ el.innerHTML = '<figure class="cd-fig pl-qfig">' + figure(p.fig) + '</figure>'; qf = { el: el, fig: p.fig }; requestAnimationFrame(fitQ); } else qf = null; }
    });
    /* On a phone (either way up) the figure is redrawn at its box's size, so
       its labels keep their CSS size instead of shrinking with a 520-unit
       drawing (docs/tools-phone-pass.md). */
    var qf = null, rq = 0;
    function fitQ(){
      if(!qf || !qf.el.isConnected || !qf.el.closest('.ls-phone')) return;
      var svg = qf.el.querySelector('.pl-qfig svg'); if(!svg) return;
      var r = svg.getBoundingClientRect(); if(r.width < 200 || r.height < 120) return;
      var w = Math.round(r.width), h = Math.round(Math.max(200, Math.min(r.height, w * 0.95)));
      if(svg.getAttribute('data-fit') === w + 'x' + h) return;
      svg.outerHTML = figure(qf.fig, w, h).replace('<svg ', '<svg data-fit="' + w + 'x' + h + '" ');
    }
    window.addEventListener('resize', function(){ if(rq) return; rq = requestAnimationFrame(function(){ rq = 0; fitQ(); }); });
  }
})();
