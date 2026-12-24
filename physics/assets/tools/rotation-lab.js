/* Rotation lab (Unit 6 trainer; docs/apphys-spec.md section 6). OWNED BY THIS
   TOOL ONLY. Model: ApPhysMath.rotationLab (tools/math/rotation-lab.js).

   Explore (tools v2, docs/tools-v2-phys-rotation-lab-brief.md): tabs Spin it
   up (a push on a wheel's rim: τ, I, α, ω and L drawn to their numbers), Skater
   (L kept while the arms come in) and Rolling race (the same wheel against a
   solid disk), on the shared kit (explore2 below). The first version's orbit
   scene, hoop, sphere and sliding block racers and the stool are in Test
   yourself; defs(), racerArt() and figure() still draw its figures.
   Test yourself: ApPhysTools.drill over the model's five problem kinds. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.rotationLab || !S) return;
  var RL = M.rotationLab, esc = T.esc, F = T.F, G = M.C.g, SH = RL.roll.SHAPES;
  var uid = 0;
  function nid(p){ return (p || 'rl') + (++uid); }
  function n1(x){ return Math.round(x * 10) / 10; }
  function gv(x){ return M.fmt(x, Number(Number(x).toPrecision(2)) === x ? 2 : 3); }

  (function(){ var me = document.currentScript, href = me && me.src ? me.src.replace(/\.js(\?.*)?$/, '.css') : '';
    if(href && !document.querySelector('link[href$="tools/rotation-lab.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); } })();
  var appEl = document.getElementById('app');
  if(appEl) appEl.setAttribute('data-details-title', 'Settings & numbers');

  /* ------------------------------------------------------------ art */
  function defs(id){
    return '<defs>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl-w1"/><stop offset="1" class="rl-w2"/></linearGradient>' +
      '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="rl-m1"/><stop offset="1" class="rl-m2"/></linearGradient>' +
      '<radialGradient id="' + id + 'b" cx=".35" cy=".32" r=".75"><stop offset="0" class="rl-b1"/><stop offset="1" class="rl-b2"/></radialGradient>' +
      '<radialGradient id="' + id + 'd" cx=".4" cy=".35" r=".8"><stop offset="0" class="rl-d1"/><stop offset="1" class="rl-d2"/></radialGradient>' +
      '<radialGradient id="' + id + 'e" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#7EC3F2"/><stop offset=".6" stop-color="#2E78BF"/><stop offset="1" stop-color="#173F73"/></radialGradient>' +
      '</defs>';
  }
  /* One racer at (x, y) (its center), radius R px, turned by ang (rad, clockwise
     positive on screen), on a slope of th (deg). */
  function racerArt(id, sh, x, y, R, ang, th){
    var c = Math.cos(ang), s = Math.sin(ang), d = M.deg(ang);
    if(sh === 'block'){
      var w = R * 2.2, h = R * 1.5;
      return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1(th) + ')"><rect class="rl-metal" x="' + n1(-w / 2) + '" y="' + n1(R - h) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="3" fill="url(#' + id + 'm)"/><path d="M' + n1(-w / 2 + 4) + ' ' + n1(R - h + 4) + 'h' + n1(w - 8) + '" stroke="#fff" stroke-width="2" opacity=".5"/></g>';
    }
    if(sh === 'hoop') return '<circle class="rl-hoop" cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(R - 2.5) + '" stroke-width="5"/>' +
      '<circle class="rl-mark" cx="' + n1(x + (R - 2.5) * s) + '" cy="' + n1(y - (R - 2.5) * c) + '" r="3.6"/>' +
      '<line class="rl-markl" x1="' + n1(x) + '" y1="' + n1(y) + '" x2="' + n1(x + (R - 5) * s) + '" y2="' + n1(y - (R - 5) * c) + '" stroke-width="1.2" opacity=".5"/>';
    if(sh === 'disk') return '<g transform="rotate(' + n1(d) + ' ' + n1(x) + ' ' + n1(y) + ')"><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(R) + '" fill="url(#' + id + 'd)" stroke="#7A3A0E" stroke-width="1.2"/>' +
      '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(R * 0.18) + '" fill="#7A3A0E"/><line class="rl-markl" x1="' + n1(x) + '" y1="' + n1(y) + '" x2="' + n1(x) + '" y2="' + n1(y - R + 2) + '" stroke="#fff"/></g>';
    return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(R) + '" fill="url(#' + id + 'b)" stroke="#123A5E" stroke-width="1.2"/>' +
      '<g transform="rotate(' + n1(d) + ' ' + n1(x) + ' ' + n1(y) + ')"><path d="M' + n1(x - R * 0.96) + ' ' + n1(y) + 'Q' + n1(x) + ' ' + n1(y + R * 0.5) + ' ' + n1(x + R * 0.96) + ' ' + n1(y) + '" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><circle class="rl-mark" cx="' + n1(x) + '" cy="' + n1(y - R * 0.62) + '" r="3.4"/></g>';
  }
  var SHORT = { hoop: 'Hoop', disk: 'Disk', sphere: 'Sphere', block: 'Block' };

  T.mount('rotation-lab', function(app, data){
    document.body.classList.add('rl-root', 'rl2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'rotation-lab', labels: ['Explore', 'Test yourself'], explore: function(pane){ ex = explore2(pane, data, kit); },
      quiz: function(pane){ quiz(pane, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-rotation-lab-brief.md. On the shared kit through ApPhysTools.studioKit2. One idea per tab:
       1 Spin it up. A wheel on a stand, face on: a light rim and four brass weights on the spokes. Main control: the
         push on the rim (the force arrow's tip, 0.5 to 2.5 N). Quiet: the weights (in toward the axle or out to the
         rim). Watch it: the push lasts 1.0 s, then the wheel coasts on a free bearing. On the picture, each to the
         same numbers: the torque τ = RF (the arrow and its lever arm), I (where the weights are), α (the slope of the
         ω against t strip), ω (how fast the wheel turns, and its curved arrow) and L = Iω (a curved arrow whose sweep
         is L, which grows only while the push lasts: L = τt).
       2 Skater. A skater spinning on ice, seen from a little above. Main control: the hands' path on the ice (pull the
         arms in or push them out). L stays the same (its arrow never changes), I falls, ω rises: the skater spins
         faster, and K = L²/2I rises (the arms do work).
       3 Rolling race. The same wheel against a solid disk of the same mass and radius down one ramp. Main control: the
         weights. Race: both let go together; the shares of kinetic energy that are moving and spinning in two tubes.
     The models are ApPhysMath.rotationLab.explore (spin, skater, race). Numbers to 3 significant figures. */
  var EXM = RL.explore, WH = EXM.WH, SKM = EXM.SK, NSR = 'http://www.w3.org/2000/svg';
  var RPURP = { spin: 'A push makes torque: watch ω and L grow.', skater: 'Pull the arms in: what stays the same?', race: 'Where the mass sits decides who rolls faster.' };
  var RCUE = { spin: 'Drag to push harder', skater: 'Drag to pull the arms in', race: 'Drag the weights' };
  function rcl(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function g3(x){ return M.fmt(x, 3); }
  function rnow(){ return window.performance ? performance.now() : Date.now(); }

  function explore2(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'rl2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'spin', items: [{ value: 'spin', label: 'Spin it up', short: 'Spin' }, { value: 'skater', label: 'Skater', short: 'Skater' }, { value: 'race', label: 'Rolling race', short: 'Race' }], onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: RPURP.spin, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'rl2-scene'; box.id = 'rl2-scene';
    box.innerHTML = '<svg class="rl2-svg" xmlns="' + NSR + '" role="img" aria-labelledby="rl2-t"><title id="rl2-t">A wheel on a stand.</title><defs></defs><g class="rl2-bg"></g><g class="rl2-w"></g><g class="rl2-ar"></g><g class="rl2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.rl2-bg'), gW = svg.querySelector('.rl2-w'), gA = svg.querySelector('.rl2-ar'), gL = svg.querySelector('.rl2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    var backB = document.createElement('button'); backB.type = 'button'; backB.className = 'rl2-back'; backB.textContent = 'Back to the start'; layer.el.appendChild(backB);
    var timeRow = document.createElement('div'); timeRow.className = 'rl2-time';
    var prog = kit ? K.progress({ label: 'Time', min: 0, max: 1, step: 0.001, value: 0, big: true, valuetext: function(v){ return 'at ' + M.fixed(v * tEnd(), 2) + ' seconds of ' + M.fixed(tEnd(), 2); },
      onStart: function(){ hideCue(true); stopWatch(); cause.take(null); }, onInput: function(v){ st.f = v; tourDid('time'); paint(); } }) : null;
    var watchB = document.createElement('button'); watchB.type = 'button'; watchB.className = 'tk2-btn rl2-watch'; watchB.textContent = 'Watch it';
    if(prog) timeRow.appendChild(prog.el);
    timeRow.appendChild(watchB); stage.appendChild(timeRow);
    var lines = document.createElement('div'); lines.className = 'rl2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm rl2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 120); }

    var DEF = { spin: { F: 1.5, r: 0.10 }, skater: { r: 0.80 }, race: { r: 0.18 } };
    var st = { tab: 'spin', mode: 'explore', f: 0, watch: null, spin: Object.assign({}, DEF.spin), skater: Object.assign({}, DEF.skater), race: Object.assign({}, DEF.race), phi: 0 };
    var G3 = null, W = 0, H = 0, built = '', raf = 0, HD = {}, cue = null, tour = null, drawn = {};
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function tEnd(){ return !st ? WH.TEND : st.tab === 'race' ? Math.max(EXM.race(st.race.r, 0).wheel.T, EXM.race(st.race.r, 0).disk.T) + 0.6 : WH.TEND; }
    function tNow(){ return st ? st.f * tEnd() : 0; }

    /* ------------------------------------------------------------ geometry */
    function geo(){
      var g = { W: W, H: H, ph: W < 600 };
      g.floor = H - (g.ph ? 22 : 30);
      if(st.tab === 'spin'){
        // the wheel left of center, the strip graph to its right (below it on a phone)
        g.Rpx = g.ph ? rcl((H - 330) / 2, 64, W * 0.3) : Math.min(H * 0.29, 170);
        g.cx = g.ph ? W * 0.54 : Math.min(W * 0.34, W * 0.5 - 60); g.cy = g.ph ? 50 + g.Rpx + 50 : Math.max(H * 0.5, g.Rpx + 112);
        g.ppm = g.Rpx / WH.R;
        if(g.ph){ g.gl = 50; g.gr = W - 18; g.gt = g.cy + g.Rpx + 80; g.gb = g.floor - 42; }
        else { g.gl = g.cx + g.Rpx + 110; g.gr = W - 30; g.gt = Math.max(70, H * 0.22); g.gb = H * 0.66; }
      } else if(st.tab === 'skater'){
        g.cx = W / 2; g.ice = g.floor - (g.ph ? 40 : 60); g.tilt = 0.34;
        g.ppm = Math.min((W / 2 - 30) / (SKM.rMax + 0.12), (g.ice - 120) / 1.9);
      } else {
        // the ramp from the top left down to the right: two lanes, the wheel in the back lane
        g.th = M.rad(WH.TH); g.x0 = g.ph ? 16 : 40; g.x1 = W - (g.ph ? 84 : 150);
        g.Rpx = g.ph ? 28 : 42; g.lane = g.Rpx * 2 + 26;
        var run = WH.LEN * Math.cos(g.th) + 0.25, room = g.floor - 8 - 64 - g.lane - g.Rpx - 2;
        g.ppm = Math.min((g.x1 - g.x0 - 20) / run, room / (Math.tan(g.th) * run));
        g.Rpx = Math.min(g.Rpx, WH.R * g.ppm); g.lane = g.Rpx * 2 + 26;
        g.drop = Math.tan(g.th) * run * g.ppm;
        g.yTop = g.floor - 8 - g.drop - g.lane - g.Rpx - 2;
      }
      return g;
    }
    function defs(){
      return '<linearGradient id="rl2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-w1"/><stop offset="1" class="rl2-w2"/></linearGradient>' +
        '<linearGradient id="rl2-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-k1"/><stop offset="1" class="rl2-k2"/></linearGradient>' +
        '<radialGradient id="rl2-brass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FCE9B6"/><stop offset=".55" stop-color="#D9A441"/><stop offset="1" stop-color="#8C6114"/></radialGradient>' +
        '<radialGradient id="rl2-disk" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#9CC3EE"/><stop offset="1" stop-color="#2F5F98"/></radialGradient>' +
        '<linearGradient id="rl2-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-i1"/><stop offset="1" class="rl2-i2"/></linearGradient>' +
        '<linearGradient id="rl2-ramp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-r1"/><stop offset="1" class="rl2-r2"/></linearGradient>';
    }
    function build(){
      var g = G3;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.querySelector('defs').innerHTML = defs();
      var bg = '';
      if(st.tab === 'skater'){
        bg += '<rect width="' + W + '" height="' + H + '" class="rl2-rink"/>';
        // the rink's far edge (the boards) sits behind the skater above the head, not across the shoulders
        var hz = Math.max(44, Math.min(g.ice - W * 0.62 * g.tilt, g.ice - 1.68 * g.ppm - 0.5 * g.ppm));
        bg += '<rect x="0" y="0" width="' + W + '" height="' + (hz - 30) + '" class="rl2-stands"/><rect x="0" y="' + (hz - 34) + '" width="' + W + '" height="38" class="rl2-boards"/><rect x="0" y="' + (hz - 30) + '" width="' + W + '" height="4" class="rl2-bline"/>';
        bg += '<ellipse cx="' + g.cx + '" cy="' + g.ice + '" rx="' + (W * 0.62) + '" ry="' + (W * 0.62 * g.tilt) + '" fill="url(#rl2-ice)"/>';
      } else {
        bg += '<rect width="' + W + '" height="' + H + '" fill="url(#rl2-wall)"/><rect y="' + g.floor + '" width="' + W + '" height="' + (H - g.floor) + '" fill="url(#rl2-wood)"/><line class="rl2-edge" x1="0" x2="' + W + '" y1="' + (g.floor + 0.5) + '" y2="' + (g.floor + 0.5) + '"/>';
      }
      if(st.tab === 'spin'){
        // the stand: two legs to the axle, a base on the bench. On a phone the graph's card sits under the wheel, so
        // the stand stands on a shelf above the card (review 2026-12-23: no legs behind the card)
        var yS = g.ph ? g.gt - 48 : g.floor;
        if(g.ph) bg += '<rect x="0" y="' + yS + '" width="' + W + '" height="6" fill="url(#rl2-wood)" class="rl2-shelf"/>';
        bg += '<path d="M' + (g.cx - g.Rpx * 0.55) + ' ' + yS + 'L' + (g.cx - 6) + ' ' + g.cy + 'h12L' + (g.cx + g.Rpx * 0.55) + ' ' + yS + 'h-12L' + g.cx + ' ' + (g.cy + 22) + 'L' + (g.cx - g.Rpx * 0.55 + 12) + ' ' + yS + 'z" class="rl2-stand"/>';
        // the strip graph's card: ω against t (the slope is α)
        bg += '<rect x="' + (g.gl - 40) + '" y="' + (g.gt - 40) + '" width="' + (g.gr - g.gl + 52) + '" height="' + (g.gb - g.gt + 86) + '" rx="10" class="rl2-card"/>';
      }
      if(st.tab === 'race'){
        // two lanes, one above the other (review 2026-12-23): the back lane is a plank on posts, so the disk rolls in
        // clear space under it on the front lane, a solid wedge; both end at the finish line
        var xF = laneAt(0, WH.LEN)[0], x1e = xF + 6, tk = 12;
        drawn.xF = xF;
        [0, 1].forEach(function(k){ var y0 = g.yTop + k * g.lane + g.Rpx + 2, y1e = y0 + Math.tan(g.th) * (x1e - g.x0);
          if(k === 0){
            [0.22, 0.78].forEach(function(f){ var px = g.x0 + f * (x1e - g.x0), py = y0 + Math.tan(g.th) * (px - g.x0) + tk; bg += '<rect x="' + (px - 4).toFixed(1) + '" y="' + py.toFixed(1) + '" width="8" height="' + (g.floor - py).toFixed(1) + '" class="rl2-post"/>'; });
            bg += '<path d="M' + g.x0 + ' ' + y0 + 'L' + x1e + ' ' + y1e.toFixed(1) + 'v' + tk + 'L' + g.x0 + ' ' + (y0 + tk) + 'Z" fill="url(#rl2-ramp)" class="rl2-rampb is-back"/>';
          } else bg += '<path d="M' + g.x0 + ' ' + y0 + 'L' + x1e + ' ' + y1e.toFixed(1) + 'L' + x1e + ' ' + g.floor + 'L' + g.x0 + ' ' + g.floor + 'Z" fill="url(#rl2-ramp)" class="rl2-rampb"/>';
          bg += '<line x1="' + g.x0 + '" y1="' + y0 + '" x2="' + x1e + '" y2="' + y1e.toFixed(1) + '" class="rl2-rampe"/>'; });
        bg += '<line x1="' + xF + '" x2="' + xF + '" y1="' + (g.yTop - 6) + '" y2="' + g.floor + '" class="rl2-finish"/>';
      }
      gBg.innerHTML = bg; gW.innerHTML = ''; gA.innerHTML = ''; gL.innerHTML = '';
    }

    /* ------------------------------------------------------------ pieces */
    function wheel(cx, cy, Rpx, ang, r){
      // rim and tire, four spokes, four more spokes at 45° carrying the four weights at r, the hub: all turned by ang
      var out = '<g class="rl2-wheel"><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (Rpx - 4).toFixed(1) + '" class="rl2-tire"/><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (Rpx - 4).toFixed(1) + '" class="rl2-rim"/>';
      for(var k = 0; k < 8; k++){ var a = ang + k * Math.PI / 4; out += '<line x1="' + cx.toFixed(1) + '" y1="' + cy.toFixed(1) + '" x2="' + (cx + Math.sin(a) * (Rpx - 7)).toFixed(1) + '" y2="' + (cy - Math.cos(a) * (Rpx - 7)).toFixed(1) + '" class="rl2-spoke' + (k % 2 ? ' is-w' : '') + '"/>'; }
      var wr = Math.max(5, Rpx * 0.1), rp = r / WH.R * Rpx;
      for(var j = 0; j < 4; j++){ var b = ang + j * Math.PI / 2 + Math.PI / 4; out += '<circle cx="' + (cx + Math.sin(b) * rp).toFixed(1) + '" cy="' + (cy - Math.cos(b) * rp).toFixed(1) + '" r="' + wr.toFixed(1) + '" fill="url(#rl2-brass)" class="rl2-wt"/>'; }
      out += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + Math.max(5, Rpx * 0.09).toFixed(1) + '" class="rl2-hub"/>';
      // a paint mark on the rim, so the turning is seen
      out += '<circle cx="' + (cx + Math.sin(ang) * (Rpx - 4)).toFixed(1) + '" cy="' + (cy - Math.cos(ang) * (Rpx - 4)).toFixed(1) + '" r="' + Math.max(3.5, Rpx * 0.04).toFixed(1) + '" class="rl2-mark"/>';
      return out + '</g>';
    }
    function arrowP(x, y, dx, dy, cls, wd){
      var L = Math.hypot(dx, dy); if(L < 2) return '';
      var ux = dx / L, uy = dy / L, hd = Math.min(12, L * 0.5), bx = x + dx - ux * hd, by = y + dy - uy * hd;
      return '<g class="rl2-arw ' + cls + '" data-len="' + L.toFixed(1) + '"><line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke-width="' + (wd || 4) + '"/><polygon points="' + (x + dx).toFixed(1) + ',' + (y + dy).toFixed(1) + ' ' + (bx - uy * hd * 0.6).toFixed(1) + ',' + (by + ux * hd * 0.6).toFixed(1) + ' ' + (bx + uy * hd * 0.6).toFixed(1) + ',' + (by - ux * hd * 0.6).toFixed(1) + '"/></g>';
    }
    /* a curved arrow round (cx, cy) of radii rx, ry from angle a0 sweeping sw radians clockwise on screen, head at the end */
    function arcArrow(cx, cy, rx, ry, a0, sw, cls, wd){
      if(sw < 0.05) return '';
      var n = Math.max(6, Math.ceil(sw * 12)), pts = [];
      for(var i = 0; i <= n; i++){ var a = a0 + sw * i / n; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
      var e = pts[n], p = pts[n - 1], dx = e[0] - p[0], dy = e[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hd = 12, bx = e[0] - ux * hd, by = e[1] - uy * hd;
      return '<g class="rl2-arc ' + cls + '" data-sweep="' + sw.toFixed(4) + '"><polyline points="' + pts.slice(0, n).map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + ' ' + bx.toFixed(1) + ',' + by.toFixed(1) + '" stroke-width="' + (wd || 4) + '"/><polygon points="' + e[0].toFixed(1) + ',' + e[1].toFixed(1) + ' ' + (bx - uy * 7).toFixed(1) + ',' + (by + ux * 7).toFixed(1) + ' ' + (bx + uy * 7).toFixed(1) + ',' + (by - ux * 7).toFixed(1) + '"/></g>';
    }

    /* ------------------------------------------------------------ labels */
    var meas = null, mcache = {};
    function measure(s, cls){
      var key = (cls || '') + '|' + s; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NSR, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'rl2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s;
      var w = 0; try{ w = meas.getBBox().width; }catch(e){} if(!w) w = s.replace(/<[^>]+>/g, '').length * 7.4;
      meas.textContent = '';   // the measurer sits off the picture: leave it empty
      mcache[key] = w; return w;
    }
    function boxesOf(sel){
      var b = svg.getBoundingClientRect(), k = b.width / W, out = [];
      layer.el.querySelectorAll(sel).forEach(function(e){ if(e.hidden || e.closest('[hidden]')) return; var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 3, y: (r.top - b.top) / k - 3, w: r.width / k + 6, h: r.height / k + 6 }); });
      return out;
    }
    function place(list, avoid){
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q) return;
        var wd = measure(q.s, q.cls) + 4, ht = 18, x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        var tries = q.fixed ? [[0, 0]] : [[0, 0], [0, -15], [0, 15], [0, -30], [0, 30], [-24, 0], [24, 0], [0, -45], [0, 45]], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){
          var bx = { x: Math.max(3, Math.min(W - wd - 3, x + tries[i][0])), y: q.y - 13 + tries[i][1], w: wd, h: ht };
          if(bx.y < 2 || bx.y + ht > H - 2) continue;
          var hit = function(p){ return bx.x < p.x + p.w + 4 && p.x < bx.x + bx.w + 4 && bx.y < p.y + p.h + 4 && p.y < bx.y + bx.h + 4; };
          if(!placed.some(hit) && !(q.fixed ? [] : avoid).some(hit) && !(q.box || []).some(hit)) ok = bx;
        }
        if(!ok) return;
        placed.push(ok);
        out += '<text class="rl2-l' + (q.cls ? ' ' + q.cls : '') + '" data-lab="1" x="' + (ok.x + 2).toFixed(1) + '" y="' + (ok.y + 13).toFixed(1) + '">' + q.s + '</text>';
      });
      return out;
    }

    /* ------------------------------------------------------------ paint: spin it up */
    var LMAX = WH.R * 2.5 * WH.PUSH, OMAX = LMAX / EXM.wheelI(0.06);
    function Lscale(){ return 1.5 * Math.PI / LMAX; }      // the largest L (2.5 N for 1.0 s at the rim) sweeps 270°
    function Wscale(){ return 1.5 * Math.PI / OMAX; }      // the largest ω (that push, weights in at 6 cm) sweeps 270°
    function fLen(F){ return F * (G3.ph ? 30 : 44); }
    function niceStepR(max){ var raw = max / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
    function paintSpin(){
      var g = G3, c = st.spin, t = tNow(), s = EXM.spin(c.F, c.r, t), out = '', ar = '', labs = [];
      out += wheel(g.cx, g.cy, g.Rpx, s.th, c.r);
      // the push: a hand's force on the top of the rim, along it (to the right), while it lasts
      var Fpx = fLen(c.F), on = st.f < 1e-6 || t < WH.PUSH;
      if(on){ ar += arrowP(g.cx, g.cy - g.Rpx + 2, Fpx, 0, 'is-f', 4.5); ar += '<path d="M' + (g.cx - 34).toFixed(1) + ' ' + (g.cy - g.Rpx - 12).toFixed(1) + 'c-8 4 -8 12 0 16h30c5 -5 5 -11 0 -16z" class="rl2-hand"/>'; }
      // the lever arm R: from the axle up to the push's line
      var lx = g.cx - g.Rpx - 20;
      ar += '<line x1="' + lx + '" x2="' + lx + '" y1="' + g.cy + '" y2="' + (g.cy - g.Rpx) + '" class="rl2-dim"/><path d="M' + (lx - 6) + ' ' + g.cy + 'h12M' + (lx - 6) + ' ' + (g.cy - g.Rpx) + 'h12" class="rl2-dim"/>';
      // ω (curved arrow just outside the rim, sweep ∝ ω) and L (outer curved arrow, sweep ∝ L), both clockwise
      var sw = s.om * Wscale(), sl = s.L * Lscale(), a0 = Math.PI * 0.62;
      ar += arcArrow(g.cx, g.cy, g.Rpx + 12, g.Rpx + 12, a0, sw, 'is-w', 3.5);
      ar += arcArrow(g.cx, g.cy, g.Rpx + 28, g.Rpx + 28, a0, sl, 'is-L', 5);
      // the strip graph: ω against t; the push part's slope is α
      var ys = niceStepR(OMAX), om1 = Math.ceil(OMAX * 1.02 / ys) * ys;
      var Xt = function(tt){ return g.gl + tt / WH.TEND * (g.gr - g.gl); }, Yw = function(w){ return g.gb - w / om1 * (g.gb - g.gt); };
      var gr = '<rect x="' + Xt(0).toFixed(1) + '" y="' + g.gt.toFixed(1) + '" width="' + (Xt(WH.PUSH) - Xt(0)).toFixed(1) + '" height="' + (g.gb - g.gt).toFixed(1) + '" class="rl2-pushband"/>';
      for(var tt = 0; tt <= WH.TEND + 1e-9; tt += 0.5){ gr += '<line x1="' + Xt(tt).toFixed(1) + '" x2="' + Xt(tt).toFixed(1) + '" y1="' + g.gt.toFixed(1) + '" y2="' + g.gb.toFixed(1) + '" class="rl2-gl"/>'; if(Math.abs(tt - Math.round(tt)) < 1e-9) labs.push({ s: String(tt), x: Xt(tt), y: g.gb + 16, anchor: 'middle', cls: 'is-tk', fixed: true }); }
      for(var w = 0; w <= om1 + 1e-9; w += ys){ gr += '<line x1="' + g.gl + '" x2="' + g.gr + '" y1="' + Yw(w).toFixed(1) + '" y2="' + Yw(w).toFixed(1) + '" class="rl2-gl"/>'; if(w > 0) labs.push({ s: M.fixed(w, ys < 1 ? 1 : 0), x: g.gl - 6, y: Yw(w) + 4, anchor: 'end', cls: 'is-tk', fixed: true }); }
      gr += '<line x1="' + g.gl + '" x2="' + g.gr + '" y1="' + g.gb.toFixed(1) + '" y2="' + g.gb.toFixed(1) + '" class="rl2-axl"/><line x1="' + g.gl + '" x2="' + g.gl + '" y1="' + g.gt.toFixed(1) + '" y2="' + g.gb.toFixed(1) + '" class="rl2-axl"/>';
      var shownT = st.f < 1e-6 ? WH.TEND : t, pts = [];   // at the start the whole run is drawn (what this push will do), faint
      for(var k = 0; k <= 60; k++){ var tk = shownT * k / 60; pts.push(Xt(tk).toFixed(1) + ',' + Yw(EXM.spin(c.F, c.r, tk).om).toFixed(1)); }
      gr += '<polyline points="' + pts.join(' ') + '" class="rl2-curve' + (st.f < 1e-6 ? ' is-plan' : '') + '"/>';
      if(st.f > 1e-6) gr += '<circle cx="' + Xt(t).toFixed(1) + '" cy="' + Yw(s.om).toFixed(1) + '" r="5" class="rl2-dot"/>';
      drawn.graph = { Xt: Xt, Yw: Yw, om1: om1 };
      gW.innerHTML = out; gA.innerHTML = gr + ar;
      drawn.spin = s; drawn.sw = sw; drawn.sl = sl; drawn.Fpx = Fpx;
      var sAt = EXM.spin(c.F, c.r, WH.PUSH), tip = a0 + sw;
      labs.push({ s: 'F ' + M.fixed(c.F, 1) + ' N', x: g.cx + Fpx + 34, y: g.cy - g.Rpx + 6, cls: 'is-f' });
      labs.push({ s: 'R 0.20 m', x: lx - 8, y: g.cy - g.Rpx / 2 + 4, anchor: 'end', cls: 'is-dim' });
      labs.push({ s: 'τ = RF = ' + g3(s.tau) + ' N·m', x: g.cx, y: g.cy - g.Rpx - 44, anchor: 'middle', cls: 'is-f' });
      labs.push({ s: 'I ' + g3(s.I) + ' kg·m²', x: g.ph ? g.cx + g.Rpx * 0.45 : g.cx, y: g.cy + g.Rpx + (g.ph ? 24 : 60), anchor: g.ph ? 'start' : 'middle', cls: 'is-i' });
      var ax0 = g.cx + (g.Rpx + 30) * Math.cos(a0), ay0 = g.cy + (g.Rpx + 30) * Math.sin(a0);
      // on a phone the two read-outs sit higher, clear of the shelf and the graph's card
      var ly = g.ph ? -22 : 14;
      labs.push({ s: 'ω ' + g3(s.om) + ' rad/s', x: ax0 - 6, y: ay0 + ly, anchor: 'end', cls: 'is-w', fixed: true });
      labs.push({ s: 'L = Iω = ' + g3(s.L) + ' kg·m²/s', x: ax0 - 6, y: ay0 + ly + 22, anchor: 'end', cls: 'is-L', fixed: true });
      labs.push({ s: 'ω (rad/s)', x: g.gl - 30, y: g.gt - 20, cls: 'is-ax', fixed: true });
      labs.push({ s: 't (s)', x: g.gr, y: g.gb + 36, anchor: 'end', cls: 'is-ax', fixed: true });
      labs.push({ s: 'push', x: (Xt(0) + Xt(WH.PUSH)) / 2, y: g.gb - 8, anchor: 'middle', cls: 'is-band', fixed: true });
      labs.push({ s: 'slope α = ' + g3(sAt.al) + ' rad/s²', x: Xt(0) + 6, y: g.gt + 16, cls: 'is-al', fixed: true });
      title.textContent = 'A wheel, rotational inertia ' + g3(s.I) + ' kilogram square meters, pushed at its rim with ' + M.fixed(c.F, 1) + ' newtons for one second: torque ' + g3(s.tau) + ' newton meters, angular acceleration ' + g3(sAt.al) + ' radians per second squared. At ' + M.fixed(t, 2) + ' seconds: angular velocity ' + g3(s.om) + ' radians per second, angular momentum ' + g3(s.L) + '.';
      return labs;
    }

    /* ------------------------------------------------------------ paint: skater */
    function paintSkater(){
      var g = G3, c = st.skater, s = EXM.skater(c.r), out = '', ar = '', labs = [], phi = st.phi, ppm = g.ppm, tilt = g.tilt;
      var feetY = g.ice, hipY = feetY - 0.95 * ppm, shY = feetY - 1.45 * ppm, headY = feetY - 1.68 * ppm, rp = c.r * ppm;
      // the hands' path, drawn on the ice under them (an ellipse: the ice is seen from a little above)
      out += '<ellipse cx="' + g.cx + '" cy="' + feetY + '" rx="' + rp.toFixed(1) + '" ry="' + (rp * tilt).toFixed(1) + '" class="rl2-path"/>';
      out += '<ellipse cx="' + g.cx + '" cy="' + (feetY + 2) + '" rx="' + (0.16 * ppm).toFixed(1) + '" ry="' + (0.16 * ppm * tilt).toFixed(1) + '" class="rl2-shadow"/>';
      // arms: shoulders to the hands at r, turned by phi; the far arm first
      var arms = [0, Math.PI].map(function(o){ var a = phi + o; return { hx: g.cx + rp * Math.cos(a), hy: shY + 0.05 * ppm + rp * tilt * Math.sin(a), sx: g.cx + 0.17 * ppm * Math.cos(a), sy: shY + 0.17 * ppm * tilt * Math.sin(a), front: Math.sin(a) > 0 }; });
      function arm(q){ return '<line x1="' + q.sx.toFixed(1) + '" y1="' + q.sy.toFixed(1) + '" x2="' + q.hx.toFixed(1) + '" y2="' + q.hy.toFixed(1) + '" class="rl2-armln" stroke-width="' + Math.max(6, 0.07 * ppm).toFixed(1) + '"/><circle cx="' + q.hx.toFixed(1) + '" cy="' + q.hy.toFixed(1) + '" r="' + Math.max(5, 0.05 * ppm).toFixed(1) + '" class="rl2-handc"/>'; }
      arms.filter(function(q){ return !q.front; }).forEach(function(q){ out += arm(q); });
      var sh = Math.cos(phi);
      out += '<path d="M' + (g.cx - 0.08 * ppm).toFixed(1) + ' ' + feetY + 'h' + (0.22 * ppm).toFixed(1) + '" class="rl2-blade"/>';
      // two legs from the hips to the one skate (a spin on one foot: the free leg tucked beside it)
      out += '<path d="M' + (g.cx - 0.10 * ppm).toFixed(1) + ' ' + hipY.toFixed(1) + 'L' + (g.cx - 0.035 * ppm).toFixed(1) + ' ' + (feetY - 0.03 * ppm).toFixed(1) + 'h' + (0.05 * ppm).toFixed(1) + 'L' + (g.cx - 0.01 * ppm).toFixed(1) + ' ' + hipY.toFixed(1) + 'z" class="rl2-leg"/>';
      out += '<path d="M' + (g.cx + 0.01 * ppm).toFixed(1) + ' ' + hipY.toFixed(1) + 'L' + (g.cx + 0.075 * ppm).toFixed(1) + ' ' + (feetY - 0.34 * ppm).toFixed(1) + 'L' + (g.cx + 0.025 * ppm).toFixed(1) + ' ' + (feetY - 0.12 * ppm).toFixed(1) + 'h' + (0.045 * ppm).toFixed(1) + 'L' + (g.cx + 0.125 * ppm).toFixed(1) + ' ' + (feetY - 0.34 * ppm).toFixed(1) + 'L' + (g.cx + 0.10 * ppm).toFixed(1) + ' ' + hipY.toFixed(1) + 'z" class="rl2-leg"/>';
      out += '<path d="M' + (g.cx - 0.17 * ppm).toFixed(1) + ' ' + shY.toFixed(1) + 'Q' + g.cx + ' ' + (shY - 0.05 * ppm).toFixed(1) + ' ' + (g.cx + 0.17 * ppm).toFixed(1) + ' ' + shY.toFixed(1) + 'L' + (g.cx + 0.12 * ppm).toFixed(1) + ' ' + (hipY + 0.03 * ppm).toFixed(1) + 'h' + (-0.24 * ppm).toFixed(1) + 'z" class="rl2-torso"/>';
      out += '<path d="M' + (g.cx + 0.17 * ppm * sh).toFixed(1) + ' ' + (shY + 0.02 * ppm).toFixed(1) + 'L' + (g.cx + 0.12 * ppm * sh).toFixed(1) + ' ' + (hipY + 0.03 * ppm).toFixed(1) + '" class="rl2-seam"/>';
      out += '<circle cx="' + g.cx + '" cy="' + headY.toFixed(1) + '" r="' + (0.1 * ppm).toFixed(1) + '" class="rl2-head"/><path d="M' + (g.cx - 0.1 * ppm).toFixed(1) + ' ' + (headY - 0.01 * ppm).toFixed(1) + 'a' + (0.1 * ppm).toFixed(1) + ' ' + (0.1 * ppm).toFixed(1) + ' 0 0 1 ' + (0.2 * ppm).toFixed(1) + ' 0z" class="rl2-hair"/>';
      arms.filter(function(q){ return q.front; }).forEach(function(q){ out += arm(q); });
      // the axis; L over the head (its sweep never changes) and ω round the skate (sweep ∝ ω)
      ar += '<line x1="' + g.cx + '" x2="' + g.cx + '" y1="' + (headY - 0.4 * ppm).toFixed(1) + '" y2="' + (feetY + 12).toFixed(1) + '" class="rl2-axis"/>';
      var Ls = 1.5 * Math.PI * s.L / 20, Ws = 1.6 * Math.PI * s.om / EXM.skater(SKM.rMin).om;
      ar += arcArrow(g.cx, headY - 0.28 * ppm, 0.3 * ppm, 0.3 * ppm * tilt, Math.PI * 0.6, Ls, 'is-L', 5);
      ar += arcArrow(g.cx, feetY, 0.42 * ppm, 0.42 * ppm * tilt, Math.PI * 0.6, Ws, 'is-w', 3.5);
      gW.innerHTML = out; gA.innerHTML = ar;
      drawn.sk = s; drawn.Ls = Ls; drawn.Ws = Ws; drawn.rp = rp;
      var Kout = EXM.skater(SKM.rMax).K;
      labs.push({ s: 'L ' + g3(s.L) + ' kg·m²/s', x: g.cx + 0.34 * ppm + 8, y: headY - 0.28 * ppm + 5, cls: 'is-L' });
      labs.push({ s: 'ω ' + g3(s.om) + ' rad/s', x: g.cx - 0.46 * ppm, y: feetY + 0.42 * ppm * tilt + 20, anchor: 'end', cls: 'is-w' });
      labs.push({ s: 'I ' + g3(s.I) + ' kg·m²', x: g.cx - 0.24 * ppm, y: headY - 0.05 * ppm, anchor: 'end', cls: 'is-i' });
      labs.push({ s: 'hands ' + M.fixed(c.r, 2) + ' m out', x: g.cx + rp + 22, y: feetY + 4, cls: 'is-dim' });
      labs.push({ s: 'K ' + g3(s.K) + ' J' + (c.r < SKM.rMax - 0.001 ? ' (arms out ' + g3(Kout) + ' J)' : ''), x: g.cx, y: g.floor + 12, anchor: 'middle', cls: 'is-k' });
      title.textContent = 'A skater spinning with hands ' + M.fixed(c.r, 2) + ' meters from the axis: rotational inertia ' + g3(s.I) + ' kilogram square meters, angular velocity ' + g3(s.om) + ' radians per second, angular momentum ' + g3(s.L) + ' (the same at every arm position), kinetic energy ' + g3(s.K) + ' joules.';
      return labs;
    }

    /* ------------------------------------------------------------ paint: rolling race */
    function laneAt(k, sm){ var g = G3, y0 = g.yTop + k * g.lane + g.Rpx + 2, x = g.x0 + (0.1 + sm * Math.cos(g.th)) * g.ppm, y = y0 + Math.tan(g.th) * (x - g.x0); return [x + g.Rpx * Math.sin(g.th), y - g.Rpx * Math.cos(g.th)]; }
    function paintRace(){
      var g = G3, c = st.race, t = tNow(), R = EXM.race(c.r, t), out = '', ar = '', labs = [];
      var pw = laneAt(0, R.wheel.s), pd = laneAt(1, R.disk.s);
      out += wheel(pw[0], pw[1], g.Rpx, R.wheel.s * g.ppm / g.Rpx, c.r);
      out += '<g class="rl2-diskg"><circle cx="' + pd[0].toFixed(1) + '" cy="' + pd[1].toFixed(1) + '" r="' + g.Rpx.toFixed(1) + '" fill="url(#rl2-disk)" class="rl2-disk"/><line x1="' + pd[0].toFixed(1) + '" y1="' + pd[1].toFixed(1) + '" x2="' + (pd[0] + Math.sin(R.disk.s * g.ppm / g.Rpx) * (g.Rpx - 3)).toFixed(1) + '" y2="' + (pd[1] - Math.cos(R.disk.s * g.ppm / g.Rpx) * (g.Rpx - 3)).toFixed(1) + '" class="rl2-dmark"/><circle cx="' + pd[0].toFixed(1) + '" cy="' + pd[1].toFixed(1) + '" r="' + (g.Rpx * 0.14).toFixed(1) + '" class="rl2-hub"/></g>';
      // the energy tubes: moving along and spinning, each filled to what that racer has now, out of the drop's Mgh
      var U0 = R.wheel.U0, th = Math.max(56, Math.min(110, (g.floor - g.yTop) * 0.32)), tw = 14, tx0 = W - (g.ph ? 62 : 96);
      if(g.ph) th = Math.max(40, Math.min(th, (g.floor - 4 - (g.yTop - 4) - 44 - 44) / 2));
      [[R.wheel, 0], [R.disk, 1]].forEach(function(q){ var o = q[0], k = q[1], y = g.yTop - 4 + k * (th + 44), x = tx0;
        [[o.Kt, 'is-mv'], [o.Kr, 'is-sp']].forEach(function(e, j){ var hh = e[0] / U0 * th, xx = x + j * (tw + 8);
          ar += '<rect x="' + xx + '" y="' + y.toFixed(1) + '" width="' + tw + '" height="' + th.toFixed(1) + '" rx="6" class="rl2-tube"/><rect x="' + xx + '" y="' + (y + th - hh).toFixed(1) + '" width="' + tw + '" height="' + hh.toFixed(2) + '" rx="6" class="rl2-fill ' + e[1] + '" data-h="' + hh.toFixed(2) + '"/>'; });
        drawn['tube' + k] = { x: x, y: y, th: th };
      });
      gW.innerHTML = out; gA.innerHTML = ar;
      drawn.race = R; drawn.pw = pw; drawn.pd = pd; drawn.U0 = U0;
      var wd = R.wheel, dk = R.disk;
      labs.push({ s: 'your wheel', x: g.x0 + 4, y: g.yTop - 14, cls: 'is-i' });
      labs.push({ s: 'solid disk', x: g.x0 + 4, y: g.yTop + g.lane - 14, cls: 'is-disk' });
      labs.push({ s: M.fixed(Math.min(t, wd.T), 2) + ' s', x: drawn.xF - 10, y: laneAt(0, WH.LEN)[1] - g.Rpx - 14, anchor: 'end', cls: 'is-time' });
      labs.push({ s: M.fixed(Math.min(t, dk.T), 2) + ' s', x: drawn.xF - 10, y: laneAt(1, WH.LEN)[1] - g.Rpx - 14, anchor: 'end', cls: 'is-time' });
      if(g.ph){ labs.push({ s: 'moving', x: tx0 + tw, y: drawn.tube1.y + drawn.tube1.th + 16, anchor: 'end', cls: 'is-mv', fixed: true }); labs.push({ s: 'spinning', x: tx0 + 2 * tw + 8, y: drawn.tube1.y + drawn.tube1.th + 38, anchor: 'end', cls: 'is-sp', fixed: true }); }
      else { labs.push({ s: 'moving', x: tx0 - 4, y: drawn.tube0.y + drawn.tube0.th + 16, anchor: 'end', cls: 'is-mv', fixed: true }); labs.push({ s: 'spinning', x: tx0 + tw + 8 + tw + 4, y: drawn.tube0.y + drawn.tube0.th + 16, cls: 'is-sp', fixed: true }); }
      labs.push({ s: 'β ' + g3(wd.beta), x: tx0 - 6, y: drawn.tube0.y + 12, anchor: 'end', cls: 'is-i' });
      labs.push({ s: 'β 0.5', x: tx0 - 6, y: drawn.tube1.y + 12, anchor: 'end', cls: 'is-disk' });
      title.textContent = 'A rolling race down a 15 degree ramp, 1.50 meters long: your wheel (rotational inertia ' + g3(R.I) + ', β ' + g3(wd.beta) + ') takes ' + M.fixed(wd.T, 2) + ' seconds; a solid disk of the same mass and radius takes ' + M.fixed(dk.T, 2) + ' seconds. Spinning share of the kinetic energy: wheel ' + Math.round(wd.share * 100) + ' percent, disk 33 percent.';
      return labs;
    }

    /* ------------------------------------------------------------ paint */
    function paint(){
      if(!G3) return;
      placeControls();
      var labs = st.tab === 'spin' ? paintSpin() : st.tab === 'skater' ? paintSkater() : paintRace();
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .rl2-back, .tk2-cue');
      gL.innerHTML = place(labs, av);
      paintCause();
      if(prog && st.tab !== 'skater') prog.name('t = ' + M.fixed(tNow(), 2) + ' s of ' + M.fixed(tEnd(), 2) + ' s');
    }
    var causeQ = '';
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var nm = (window.innerWidth || 1000) < 640, parts;
      if(st.tab === 'spin'){
        var c = st.spin, s = EXM.spin(c.F, c.r, WH.PUSH);
        parts = [{ t: 'τ ' + g3(s.tau) + ' N·m', role: 'f' }, { t: (nm ? 'α ' : 'I ' + g3(s.I) + ' → α ') + g3(s.al) + ' rad/s²', role: 'al' }, { t: (nm ? '' : 'after 1.0 s ') + 'ω ' + g3(s.om) + ' rad/s', role: 'w' }, { t: 'L ' + g3(s.L) + (nm ? '' : ' kg·m²/s'), role: 'L' }];
      } else if(st.tab === 'skater'){
        var k = EXM.skater(st.skater.r);
        parts = [{ t: 'I ' + g3(k.I), role: 'i' }, { t: 'L ' + g3(k.L) + ' kept', role: 'L' }, { t: 'ω ' + g3(k.om) + ' rad/s', role: 'w' }, { t: 'K ' + g3(k.K) + ' J', role: 'k' }];
      } else {
        var R = EXM.race(st.race.r, 0), w = R.wheel;
        var wins = Math.abs(w.T - R.disk.T) < 0.005 ? 'a tie' : w.T < R.disk.T ? 'wheel first' : 'disk first';
        parts = [{ t: (nm ? '' : 'weights ' + M.fixed(st.race.r, 2) + ' m out → ') + 'β ' + g3(w.beta), role: 'i' }, { t: Math.round(w.share * 100) + '% of K spinning', role: 'sp' }, { t: M.fixed(w.T, 2) + ' s vs ' + M.fixed(R.disk.T, 2) + ' s', role: 'time' }, { t: wins, role: 'ink' }];
      }
      var q = st.tab + parts.map(function(x){ return x.t; }).join('|'); if(q === causeQ) return; causeQ = q;
      cause.set(parts);
    }

    /* ------------------------------------------------------------ controls */
    function clearControls(){ Object.keys(HD).forEach(function(k){ HD[k].el.remove(); }); HD = {}; }
    function rewind(){ if(st.f > 0){ stopWatch(); st.f = 0; if(prog) prog.value(0); } }
    function makeControls(){
      if(!kit) return;
      clearControls();
      if(st.tab === 'spin'){
        HD.F = K.handle(layer, { key: 'apphys-rl-f', chip: false, label: 'The push on the rim: drag the arrow’s tip to push harder or softer', value: Math.round(st.spin.F * 2), min: 1, max: 5, step: 1,
          at: function(v){ return [G3.cx + fLen(v / 2) + 16, G3.cy - G3.Rpx + 2]; }, pick: function(x){ return rcl(Math.round((x - 16 - G3.cx) / fLen(1) * 2), 1, 5); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'push ' + M.fixed(v / 2, 1) + ' newtons, torque ' + g3(WH.R * v / 2) + ' newton meters'; },
          onStart: function(){ hideCue(true); tourDid('push'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.spin.F = v / 2; paint(); }, onEnd: function(){ say(cause.text()); } });
        HD.r = K.handle(layer, { key: null, quiet: true, chip: false, label: 'The four weights: drag along the spoke, in toward the axle or out to the rim', value: Math.round(st.spin.r * 100), min: 6, max: 18, step: 2,
          at: function(v){ var b = Math.PI / 4, rp = v / 100 / WH.R * G3.Rpx; return [G3.cx + Math.sin(b) * rp, G3.cy - Math.cos(b) * rp]; },
          pick: function(x, y){ var d = Math.hypot(x - G3.cx, y - G3.cy) / G3.Rpx * WH.R * 100; return rcl(Math.round(d / 2) * 2, 6, 18); }, dir: function(){ return -45; },
          valuetext: function(v){ return 'weights ' + M.fixed(v / 100, 2) + ' meters from the axle, rotational inertia ' + g3(EXM.wheelI(v / 100)) + ' kilogram square meters'; },
          onStart: function(){ hideCue(true); tourDid('weights'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.spin.r = v / 100; paint(); }, onEnd: function(){ say(cause.text()); } });
      } else if(st.tab === 'skater'){
        HD.r = K.handle(layer, { key: 'apphys-rl-arms', chip: false, label: 'The skater’s hands: drag in to pull the arms in, out to stretch them out', value: Math.round(st.skater.r * 20), min: 4, max: 16, step: 1,
          at: function(v){ return [G3.cx + v / 20 * G3.ppm, G3.ice]; }, pick: function(x){ return rcl(Math.round((x - G3.cx) / G3.ppm * 20), 4, 16); }, dir: function(){ return 0; },
          valuetext: function(v){ var k = EXM.skater(v / 20); return 'hands ' + M.fixed(v / 20, 2) + ' meters out, spinning at ' + g3(k.om) + ' radians per second'; },
          onStart: function(){ hideCue(true); tourDid('arms'); cause.take(null); }, onInput: function(v){ st.skater.r = v / 20; paint(); },
          onEnd: function(){ var k = EXM.skater(st.skater.r); if(kit && st.skater.r < 0.31) cause.take('The arms came in: I is smaller and L is the same, so ω is larger. K went up to ' + g3(k.K) + ' J: the arms did work.'); say(cause.text()); } });
      } else {
        HD.r = K.handle(layer, { key: 'apphys-rl-race', chip: false, label: 'Your wheel’s weights: drag in toward the axle or out to the rim', value: Math.round(st.race.r * 100), min: 0, max: 18, step: 2,
          at: function(v){ var p = laneAt(0, 0), b = Math.PI / 4, rp = v / 100 / WH.R * G3.Rpx; return [p[0] + Math.sin(b) * rp, p[1] - Math.cos(b) * rp]; },
          pick: function(x, y){ var p = laneAt(0, 0), d = Math.hypot(x - p[0], y - p[1]) / G3.Rpx * WH.R * 100; return rcl(Math.round(d / 2) * 2, 0, 18); }, dir: function(){ return -45; },
          valuetext: function(v){ var R = EXM.race(v / 100, 0); return 'weights ' + M.fixed(v / 100, 2) + ' meters from the axle: the wheel takes ' + M.fixed(R.wheel.T, 2) + ' seconds, the disk ' + M.fixed(R.disk.T, 2); },
          onStart: function(){ hideCue(true); tourDid('weights'); stopWatch(); cause.take(null); rewind(); }, onInput: function(v){ st.race.r = v / 100; paint(); }, onEnd: function(){ say(cause.text()); } });
      }
      placeControls();
    }
    function placeControls(){
      if(!kit || !G3) return;
      var at0 = st.f < 1e-6, k = layer.scale();
      Object.keys(HD).forEach(function(n){ var h = HD[n]; h.el.hidden = st.tab !== 'skater' && !at0; if(!h.el.hidden) h.place(); });
      backB.hidden = st.tab === 'skater' || at0;
      backB.style.left = 10 * k + 'px'; backB.style.top = 10 * k + 'px';
      timeRow.hidden = st.tab === 'skater';
    }
    backB.addEventListener('click', function(){ stopWatch(); cause.take(null); st.f = 0; if(prog) prog.value(0); paint(); });

    /* ------------------------------------------------------------ motion */
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    var tPrev = 0;
    function loop(){
      raf = 0;
      if(!G3 || st.mode !== 'explore' || box.closest('[hidden]')) return;
      var tn = rnow(), dt = Math.min(0.05, (tn - tPrev) / 1000); tPrev = tn;
      if(st.tab === 'skater'){ if(!red()){ st.phi += EXM.skater(st.skater.r).om * dt; paint(); raf = requestAnimationFrame(loop); } return; }
      if(!st.watch) return;
      var t = tNow() + dt;
      if(t >= tEnd()){ st.f = 1; st.watch = null; if(prog) prog.value(1); paint(); watchEnded(); return; }
      st.f = t / tEnd(); if(prog) prog.value(st.f); paint();
      raf = requestAnimationFrame(loop);
    }
    function startWatch(){
      hideCue(true); cause.take(null); tourDid('watch');
      if(red()){ st.f = 1; if(prog) prog.value(1); fade(); paint(); watchEnded(); return; }
      st.watch = true; st.f = 0; tPrev = rnow(); if(prog) prog.value(0); watchB.textContent = st.tab === 'race' ? 'Racing…' : 'Watching…'; watchB.disabled = true;
      var rb = box.getBoundingClientRect(); if(rb.top < 0 || rb.bottom > (window.innerHeight || 800)) try{ box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){}
      paint(); kick();
    }
    function stopWatch(){ st.watch = null; watchB.textContent = st.tab === 'race' ? 'Race' : 'Watch it'; watchB.disabled = false; }
    function watchEnded(){
      stopWatch();
      var tk;
      if(st.tab === 'spin'){ var s = EXM.spin(st.spin.F, st.spin.r, WH.PUSH); tk = 'The torque acted for 1.0 s: L = τt = ' + g3(s.L) + ' kg·m²/s. Once the push stopped nothing changed L, so ω stayed ' + g3(s.om) + ' rad/s.'; }
      else { var R = EXM.race(st.race.r, 0); tk = Math.abs(R.wheel.T - R.disk.T) < 0.005 ? 'A tie: your wheel puts the same share of its energy into spinning as the disk.' : R.wheel.T > R.disk.T ? 'Mass far from the axle is harder to spin: more of the energy goes into spinning, so your wheel rolls down slower.' : 'With the mass near the axle, less of the energy goes into spinning, so your wheel rolls down faster than the disk.'; }
      if(kit) cause.take(tk); say(tk);
    }
    watchB.addEventListener('click', startWatch);
    function fade(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); stopWatch(); cause.take(null); st[st.tab] = Object.assign({}, DEF[st.tab]); st.f = 0; if(prog) prog.value(0); fade(); built = ''; causeQ = ''; layout(); });

    /* ------------------------------------------------------------ "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec rl2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How these pictures are drawn</h3><ul class="rl2-list">' +
      '<li><b>The wheel</b> is a light rim (0.50 kg, radius R = 0.20 m; the spokes count as massless) with four brass weights of 0.375 kg on the spokes, r from the axle: I = m<sub>rim</sub>R² + 4m<sub>w</sub>r². Weights out near the rim give a larger I.</li>' +
      '<li><b>Spin it up.</b> A steady push F on the rim, along it, makes a torque τ = RF (the lever arm is R). α = τ/I, so the same torque spins up a wheel with a larger I more slowly: α is the slope of the ω against t graph. The push lasts 1.0 s: ω = αt, and L = Iω = τt grows only while it acts. After it, the bearing is free: no torque, so ω and L stay the same. The curved arrows: the inner one sweeps further for a larger ω, the outer one for a larger L.</li>' +
      '<li><b>Skater.</b> The body is I = 1.20 kg·m², and each arm counts as 3.0 kg at the hand, r from the axis: I = 1.20 + 2(3.0)r². The ice gives no torque about the vertical axis, so L = Iω stays 15.0 kg·m²/s: the arrow over the head never changes. Pulling the hands in from 0.80 m to 0.20 m makes I 3.5 times smaller and ω 3.5 times larger. K = L²/2I rises from about 22 J to 78 J: the arms do work pulling the hands in.</li>' +
      '<li><b>Rolling race.</b> Both have mass 2.00 kg and radius 0.20 m and roll without slipping from rest down 1.50 m of a 15° ramp. With I = βMR², energy gives ½(1 + β)Mv² = Mgh, so a = g sin θ/(1 + β): the larger β, the slower. The solid disk has β = 0.5; your wheel has β from 0.25 (weights at the axle) to 0.86 (weights 18 cm out). The tubes show the kinetic energy moving along and spinning, out of the drop’s Mgh: the spinning share is β/(1 + β). Static friction makes them roll and does no work.</li>' +
      '<li>Orbits (a satellite’s angular momentum about its planet), the hoop, the sphere, a block that slides, and the spinning stool with dumbbells are in Test yourself.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">The arrow’s tip, the weights and the hands: arrow keys. The time bar: arrow keys move through the run.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="rl2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ------------------------------------------------------------ cue and tour */
    function hideCue(u){ if(cue && cue.active()) cue.hide(u); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      var cues = {};
      Object.keys(RCUE).forEach(function(k){ cues[k] = K.cue(layer, { key: 'apphys-rl-' + k, text: RCUE[k], side: k === 'race' ? 'below' : 'above', at: function(){
        var h = HD[k === 'spin' ? 'F' : 'r']; if(!h || h.el.hidden || !G3) return [0, 0];
        var r = h.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / W;
        return k === 'race' ? [(r.left + r.width / 2 - b.left) / s, (r.bottom - b.top) / s + 6] : [(r.left + r.width / 2 - b.left) / s, (r.top - b.top) / s - 6];
      } }); });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ if(cues[st.tab].active()) cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      var tours = {
        spin: K.tour({ key: 'apphys-rl-spin', label: 'Show me how', steps: [
          { id: 'push', text: 'Drag the arrow’s tip: a harder push is a larger torque τ = RF.', target: function(){ return kr('.tk2-handle:not(.is-quiet):not([hidden]) .tk2-knob'); } },
          { id: 'weights', text: 'Slide the weights out: I grows, so the same torque gives a smaller α (a flatter graph).', target: function(){ return kr('.tk2-handle.is-quiet:not([hidden]) .tk2-knob'); } },
          { id: 'watch', text: 'Watch it: ω and L grow while the push lasts, then stay.', target: function(){ return watchB.getBoundingClientRect(); } }] }),
        skater: K.tour({ key: 'apphys-rl-skater', label: 'Show me how', steps: [
          { id: 'arms', text: 'Drag the hands in: the skater spins faster, and the L arrow over the head stays the same.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } }] }),
        race: K.tour({ key: 'apphys-rl-race', label: 'Show me how', steps: [
          { id: 'weights', text: 'Drag the weights in or out on your wheel.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } },
          { id: 'watch', text: 'Race: which reaches the finish first? The tubes show where the energy goes.', target: function(){ return watchB.getBoundingClientRect(); } }] })
      };
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(f){ if(!tour) return; if(cue) cue.hide(false); tour.start(f); }

    /* ------------------------------------------------------------ layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - (timeRow.hidden ? 0 : timeRow.getBoundingClientRect().height) - 34;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      if(Object.keys(HD).some(function(k){ return HD[k].dragging && HD[k].dragging(); })){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      timeRow.hidden = st.tab === 'skater';
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = W < 600, fitH = vw < 1000;
      if(fitH){ H = Math.round(rcl(availH(), ph ? (st.tab === 'spin' ? 470 : 400) : 420, ph ? 720 : 620)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(420, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G3 = geo(); mcache = {};
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
    }
    // text widths are measured once the web fonts are in (a fallback font measures narrower)
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ mcache = {}; if(G3) paint(); }); }catch(e){}
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);
    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopWatch(); cause.take(null);
      st.tab = v; st.f = 0; if(prog) prog.value(0); built = ''; causeQ = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(RPURP[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      watchB.textContent = v === 'race' ? 'Race' : 'Watch it';
      fade(); layout();
      if(v === 'skater'){ tPrev = rnow(); kick(); }
      if(user) T.event('apphys-tool-drive', { tool: 'rotation-lab', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopWatch(); if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(st.tab === 'skater'){ tPrev = rnow(); kick(); } if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__rl = { st: st, geo: function(){ return G3; }, drawn: function(){ return drawn; }, layout: layout, EX: EXM, tEnd: tEnd,
      set: function(o){ Object.assign(st[st.tab], o); st.f = 0; if(prog) prog.value(0); causeQ = ''; cause.take(null); makeControls(); paint(); }, time: function(f){ st.f = f; if(prog) prog.value(f); paint(); }, phi: function(p){ st.phi = p; paint(); } };
    stage.setAttribute('data-tab', 'spin');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* ------------------------------------------------------------ quiz */
  function phoneNow(){ try{ return matchMedia('(max-width:640px), (max-width:999.98px) and (max-height:540px)').matches; }catch(e){ return false; } }
  function figure(p){
    var f = p.fig, id = nid('rlq'), W = 520, H = 240, out = '', label = '', ph = phoneNow();
    if(f.kind === 'race' || f.kind === 'ramp'){
      // Phone: the labels are drawn bigger (rotation-lab.css), so the ramp starts further in.
      var th = f.kind === 'ramp' ? f.th : 28 /* drawn slope only, not labelled */, list = f.kind === 'race' ? f.pick : [f.sh], x0 = ph ? 82 : 60, y0 = 50, run = ph ? 296 : 330, drop = run * Math.tan(M.rad(th)), gap = 40, n = list.length;
      H = Math.ceil(y0 + drop + (n - 1) * gap + 25);
      out += '<rect class="rl-floor" x="0" y="' + (H - 18) + '" width="' + W + '" height="18"/>';
      list.forEach(function(k, i){
        var ly = y0 + i * gap, R = 15;
        out += '<path class="rl-wood" fill="url(#' + id + 'w)" d="M' + (x0 - 8) + ' ' + ly + 'L' + n1(x0 + run) + ' ' + n1(ly + drop) + 'l0 7L' + (x0 - 8) + ' ' + (ly + 7) + 'Z"/>' +
          racerArt(id, k, x0 + 14 * Math.cos(M.rad(th)) + R * Math.sin(M.rad(th)), ly + 14 * Math.sin(M.rad(th)) - R * Math.cos(M.rad(th)), R, 0.4, th) +
          (n > 1 ? '<text class="rl-t" x="' + (x0 - 14) + '" y="' + (ly + 4) + '" text-anchor="end">' + SHORT[k] + '</text>' : '');
      });
      var bx = x0 + run, by = y0 + (n - 1) * gap + drop + 3.5;
      // The race stem gives only h (the angle does not matter for the order or
      // the speeds), so its figure marks h and no angle; the speed drill gives θ.
      if(f.kind === 'ramp') out += '<path class="rl-ang" d="M' + n1(bx - 46) + ' ' + n1(by) + 'A46 46 0 0 1 ' + n1(bx - 46 * Math.cos(M.rad(th))) + ' ' + n1(by - 46 * Math.sin(M.rad(th))) + '"/><text class="rl-t" x="' + n1(bx - 54) + '" y="' + n1(by - 8) + '" text-anchor="end">' + th + '°</text>';
      if(f.kind === 'race') out += '<line class="rl-dim" x1="' + n1(bx + 22) + '" x2="' + n1(bx + 22) + '" y1="' + y0 + '" y2="' + n1(y0 + drop) + '"/><path class="rl-dim" d="M' + n1(bx + 14) + ' ' + y0 + 'h16M' + n1(bx + 14) + ' ' + n1(y0 + drop) + 'h16"/><line class="rl-dim" stroke-dasharray="3 4" x1="' + (x0 - 8) + '" x2="' + n1(bx + 14) + '" y1="' + y0 + '" y2="' + y0 + '"/><text class="rl-tm" x="' + n1(bx + 30) + '" y="' + n1(y0 + drop / 2) + '">h = ' + gv(f.h) + ' m</text>';
      label = f.kind === 'race' ? 'Three lanes of one ramp with a ' + list.map(function(k){ return SHORT[k].toLowerCase(); }).join(', a ') + ' at the top, released together from a height of ' + gv(f.h) + ' m.' : 'A ' + SH[f.sh].name.toLowerCase() + ' at the top of a ramp tilted ' + th + ' degrees.';
    } else if(f.kind === 'stool'){
      H = 230;
      [[f.d0, 'Arms out', W * 0.26], [f.d1, 'Arms in', W * 0.74]].forEach(function(c){
        var cx = c[2], cy = 120, ppm = 115, d = c[0];
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + n1(0.24 * ppm) + '" fill="url(#' + id + 'w)" class="rl-wood"/><ellipse class="rl-shirt" cx="' + cx + '" cy="' + cy + '" rx="' + n1(0.23 * ppm) + '" ry="' + n1(0.12 * ppm) + '"/><circle class="rl-hair" cx="' + cx + '" cy="' + n1(cy - 0.01 * ppm) + '" r="' + n1(0.095 * ppm) + '"/>' +
          [-1, 1].map(function(sg){ return '<path class="rl-arm" d="M' + n1(cx + sg * 0.19 * ppm) + ' ' + cy + 'L' + n1(cx + sg * d * ppm) + ' ' + n1(cy - 0.1 * ppm) + '" stroke-width="7"/><rect class="rl-bell" x="' + n1(cx + sg * d * ppm - 5) + '" y="' + n1(cy - 0.1 * ppm - 12) + '" width="10" height="24" rx="3"/>'; }).join('') +
          '<text class="rl-t" x="' + cx + '" y="' + (cy + 70) + '" text-anchor="middle">' + c[1] + ': d = ' + gv(d) + ' m</text>' +
          '<path class="rl-spin" d="M' + n1(cx + 92) + ' ' + cy + 'A92 92 0 0 0 ' + cx + ' ' + (cy - 92) + '"/><path class="rl-spin-h" d="M' + (cx - 2) + ' ' + (cy - 92) + 'l11 -6l0 12z"/>';
      });
      // The givens on the picture too: on a phone the problem text is cut to
      // three lines, which hid the numbers the steps need (audit 2026-10).
      if(f.I0 != null){ H = 284; out = '<text class="rl-t rl-given" x="' + (W / 2) + '" y="20" text-anchor="middle">Student + stool: I = ' + gv(f.I0) + ' kg·m²</text><text class="rl-t rl-given" x="' + (W / 2) + '" y="44" text-anchor="middle">Two ' + gv(f.m) + ' kg dumbbells · ω = ' + gv(f.w0) + ' rad/s arms out</text><g transform="translate(0 52)">' + out + '</g>'; }
      label = 'Top view of a student on a spinning stool, first with the dumbbells ' + gv(f.d0) + ' m from the axis, then pulled in to ' + gv(f.d1) + ' m.' + (f.I0 != null ? ' Student and stool I = ' + gv(f.I0) + ' kg·m², two ' + gv(f.m) + ' kg dumbbells, ' + gv(f.w0) + ' rad/s with arms out.' : '');
    } else {
      H = 260; var cx = W / 2, cy = 130, e = f.e || 0, a = Math.min(220, 105 / Math.sqrt(1 - e * e)), b = a * Math.sqrt(1 - e * e), fx = cx + a * e;
      out += '<rect class="rl-space" x="0" y="0" width="' + W + '" height="' + H + '" rx="12"/><ellipse class="rl-orbit" cx="' + cx + '" cy="' + cy + '" rx="' + a + '" ry="' + n1(b) + '"/>' +
        '<circle cx="' + n1(e ? fx : cx) + '" cy="' + cy + '" r="34" fill="url(#' + id + 'e)"/>' +
        (e ? '<circle cx="' + (cx + a) + '" cy="' + cy + '" r="5" fill="#F5CF8A"/><text class="rl-st" x="' + (cx + a - 8) + '" y="' + (cy - 12) + '" text-anchor="end">closest</text><circle cx="' + (cx - a) + '" cy="' + cy + '" r="5" fill="#8FB3D9"/><text class="rl-st" x="' + (cx - a + 8) + '" y="' + (cy - 12) + '">farthest</text>'
          : '<line x1="' + cx + '" y1="' + cy + '" x2="' + n1(cx + a * 0.707) + '" y2="' + n1(cy - b * 0.707) + '" stroke="#E6EDF5" stroke-width="1.3" stroke-dasharray="4 4"/><text class="rl-st" x="' + n1(cx + a * 0.32) + '" y="' + n1(cy - b * 0.42) + '">r</text>') +
        '<g transform="translate(' + n1(e ? cx + a : cx + a * 0.707) + ' ' + n1(e ? cy : cy - b * 0.707) + ')"><rect class="rl-solar" x="-4" y="-16" width="8" height="11"/><rect class="rl-solar" x="-4" y="5" width="8" height="11"/><rect class="rl-sat" x="-6" y="-5" width="12" height="10" rx="2"/></g>';
      label = e ? 'A satellite on an elliptical orbit, with the closest and farthest points marked.' : 'A satellite on a circular orbit of radius r around a planet.';
    }
    return '<figure class="cd-fig rl-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" class="phys-scene' + (f.kind === 'orbit' ? '' : ' rl-light') + '" role="img" aria-label="' + esc(label) + '">' + defs(id) + out + '</svg></figure>';
  }
  function quiz(pane, data){
    T.drill(pane, data, {
      slug: 'rotation-lab', generate: RL.generate,
      types: [{ value: 'race', label: 'Rolling race' }, { value: 'speed', label: 'Rolling down a ramp' }, { value: 'stool', label: 'Spinning stool' }, { value: 'orbit', label: 'Circular orbit' }, { value: 'ellipse', label: 'Elliptical orbit' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { race: 'Rolling race', speed: 'Rolling down a ramp', stool: 'Spinning stool', orbit: 'Circular orbit', ellipse: 'Elliptical orbit' }[p.type]; },
      extra: function(host, p){ host.innerHTML = figure(p); }
    });
  }
})();
