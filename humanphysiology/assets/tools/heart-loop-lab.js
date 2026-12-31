/* Heart Loop Lab (humanphysiology/tools/heart-loop-lab.html): docs/tools-v2-heart-loop-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: filling, the load and the strength of the muscle each move a different side of the pressure-volume loop.

   A left ventricle cut open beside its loop, on one volume scale: the inner edge of the wall and the point on the loop move
   together through the beat, the valves open and shut at the corners, and the blood that leaves fills a glass beside it.
   The student grabs the side of the loop that the chosen influence moves. Every number is from HphMath.heartLoopLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the lettering and the red cells. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.heartLoopLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'heart-loop-lab', clamp = B.clamp, mix = B.mix, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', BLOOD = '#C8332F', DARKB = '#6E1B22', LOOP = '#C2242B', OLD = '#9A8769', ESL = '#1D6B4F', EDL = '#5D7F9E', INK = '#1B2230';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, old: null, t: 0 }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'hl-stage'), head = K.head({ purpose: 'Each influence moves one side of the loop. Which one?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'hl-row'), pre = el('div', 'hl-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'hl-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); keepOld(); S.st = X.state(p.s); EX = S.st; restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'hl-scene', '<svg class="hl-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="hl-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'hl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'hl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- which side of the loop the student is holding: three quiet chips on the picture */
    var chips = el('div', 'hl-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Which side of the loop to move'); layer.el.appendChild(chips);
    X.HANDS.forEach(function(h){ var b = el('button', 'hl-chip', h.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st.hand = h.id; sync(); layout(true); use('hand-' + h.id); tour.did('hand'); }); chips.appendChild(b); h.b = b; });
    /* ---- the one main control: a knob ON the loop, at the side the chosen influence moves */
    var o0 = function(){ return X.beat(S.st); };
    var hand = function(){ return X.hand(S.st.hand); };
    // one knob for three influences: its range follows the one being held (the kit reads these every time it clamps)
    var hOpt = { key: 'hph-hl', label: 'The side of the loop you are holding', min: X.B.fillLo, max: X.B.fillHi, step: 0.5, value: X.B.fill0, chip: false,
      at: function(){ return G ? spot() : [0, 0]; }, dir: function(){ return S.st.hand === 'fill' ? 0 : S.st.hand === 'load' ? 90 : -62; },
      pick: function(x, y){ return G ? fromXY(x, y) : null; },
      keys: function(v, key, big){ var h = hand(), d = h.step * (big ? 10 : 1), q = /Right|Up|PageUp/.test(key) ? d : /Left|Down|PageDown/.test(key) ? -d : 0;
        if(key === 'Home') return h.lo; if(key === 'End') return h.hi; return q ? clamp(h.get(S.st) + q, h.lo, h.hi) : null; },
      valuetext: function(){ var h = hand(), o = o0(); return h.what + ' ' + X.num(h.get(S.st), 1) + ' ' + h.unit + '. The ventricle ejects ' + X.num(o.SV) + ' milliliters, ending at ' + X.num(o.Pes) + ' millimeters of mercury.'; },
      tag: function(){ var h = hand(), o = o0(); return S.st.hand === 'fill' ? X.num(o.EDV) + ' mL' : S.st.hand === 'load' ? X.num(o.Pes) + ' mmHg' : 'E ' + X.num(h.get(S.st), 1); },
      tagSide: function(){ return S.st.hand === 'fill' ? 'right' : 'up'; }, bounds: function(){ return G ? [G.pl.x + 4, G.pl.y + 4, G.pl.x + G.pl.w - 4, G.pl.y + G.pl.h - 4] : [0, 0, 300, 300]; },
      onStart: function(){ if(!S.q) keepOld(); },
      onInput: function(v){ first(); hand().set(S.st, v); if(!S.q) EX = S.st; if(!knob.said){ knob.said = 1; use('knob'); } tour.did('knob'); sync(); words(); run(); } };
    var knob = K.handle(layer, hOpt);
    knob.el.classList.add('hl-knob');
    function limits(){ var h = hand(); hOpt.min = h.lo; hOpt.max = h.hi; hOpt.step = h.step; }
    /* where the knob sits, and what a finger on the plot means, for each of the three influences */
    function spot(){
      var o = o0(), g = G; if(!g) return [0, 0];
      if(S.st.hand === 'fill') return [g.vx(o.EDV), g.py(o.EDP)];
      if(S.st.hand === 'load') return [g.vx(o.ESV), g.py(o.Pes)];
      return [g.vx(X.B.V0 + g.Eref / S.st.E), g.py(g.Eref)];                                   // a point far up the end-systolic line, where it is easy to grab
    }
    function fromXY(x, y){
      var g = G, h = hand(); if(!g) return null;
      if(S.st.hand === 'fill') return clamp(X.edpOf(clamp(g.iv(x), 60, 260), S.st.stiff), h.lo, h.hi);
      if(S.st.hand === 'load'){ var P = clamp(g.ip(y), 20, 190), o = X.beat(S.st), SV = o.EDV - X.B.V0 - P / S.st.E; return SV > 4 ? clamp(P / SV, h.lo, h.hi) : h.hi; }
      var V = clamp(g.iv(x), X.B.V0 + 8, 240); return clamp(g.Eref / (V - X.B.V0), h.lo, h.hi);
    }
    function keepOld(){ S.oldSt = X.state(S.st); S.old = X.beat(S.oldSt); }
    function sync(){
      var on = !S.q, w = X.which(S.st); limits();
      knob.hide(!on); chips.hidden = !on;
      X.HANDS.forEach(function(h){ h.b.setAttribute('aria-pressed', h.id === S.st.hand ? 'true' : 'false'); });
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
      if(G && on) knob.value(hand().get(S.st), false), knob.place();
    }
    function restart(){ S.t = 0; sync(); layout(true); words(); run(); }

    /* ================================================================ the beat, running */
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      if(!K.reduced()) S.t = (S.t + dt * (S.st.HR / 60) * 0.55) % 1;                       // a little slower than the real rate, so the corners can be seen
      paint(); if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
    }
    // where the beat is now: [volume, pressure, which phase]
    function now(o){
      var P = X.path(S.st, o), n = P.length, i = Math.min(n - 1, Math.floor(S.t * n)), q = K.reduced() ? P[Math.round(n * 0.62)] : P[i];
      var ph = K.reduced() ? 2 : Math.min(3, Math.floor(S.t * 4));
      return { V: q[0], P: q[1], ph: ph, i: K.reduced() ? Math.round(n * 0.62) : i, path: P };
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 624 : 560) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(knob.dragging && knob.dragging() && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 900, g = { W: W, H: H, ph: ph, wide: wide, Eref: 150 };
      g.bar = ph ? 46 : 50;
      if(wide){ var hw = Math.round(W * 0.40); g.room = { x: 0, y: g.bar, w: hw, h: H - g.bar - 10 }; g.plot = { x: hw + 10, y: 18, w: W - hw - 24, h: H - 46 }; }
      else { var hh = Math.round(Math.min(H * 0.50, 320)); g.room = { x: 0, y: g.bar, w: W, h: hh }; g.plot = { x: 4, y: g.bar + hh + 2, w: W - 12, h: H - g.bar - hh - 12 }; }
      var pad = { l: ph ? 36 : 44, r: ph ? 12 : 16, t: ph ? 22 : 26, b: ph ? 24 : 28 };
      g.pl = { x: g.plot.x + pad.l, y: g.plot.y + pad.t, w: g.plot.w - pad.l - pad.r, h: g.plot.h - pad.t - pad.b };
      g.VMAX = 260; g.PMAX = 200;
      g.vx = function(v){ return g.pl.x + clamp(v / g.VMAX, 0, 1) * g.pl.w; }; g.py = function(p){ return g.pl.y + g.pl.h - clamp(p / g.PMAX, 0, 1) * g.pl.h; };
      g.iv = function(x){ return (x - g.pl.x) / g.pl.w * g.VMAX; }; g.ip = function(y){ return (g.pl.y + g.pl.h - y) / g.pl.h * g.PMAX; };
      // the drawing is sized so that the whole stack fits: the aorta's arch, the atrium, the ventricle and the pill under its apex
      g.k = Math.min(g.room.w / (wide ? 300 : 430), (g.room.h - 56) / 266);
      var hM = 70 * g.k * 1.12, wM = 28 * g.k;
      g.heart = [g.room.x + g.room.w * (wide ? 0.42 : ph ? 0.36 : 0.38), Math.round(g.room.y + 34 + 76 * g.k + hM * 0.94 + wM * 0.5)];
      g.glass = [g.room.x + g.room.w * (wide ? 0.84 : ph ? 0.78 : 0.76), g.heart[1] - hM * 0.1];
      G = g; bg = null;
      chips.style.left = (g.room.x + (ph ? 6 : 10)) + 'px'; chips.style.top = (ph ? 5 : 7) + 'px';
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2A3B4A', '#192936', '#12202C']); c.fillRect(0, 0, W, H);
      // the chest around the heart: a soft warm glow with the ribs crossing it, never a hard edge
      var r = g.room, cxp = g.heart[0], cyp = g.heart[1] - 30 * g.k, rw = 150 * g.k, rh = 170 * g.k;
      c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
      c.fillStyle = B.rad(c, cxp, cyp, rw * 0.2, rw * 1.5, ['rgba(227,173,136,.17)', 'rgba(227,173,136,.07)', 'rgba(227,173,136,0)']); c.fillRect(r.x, r.y, r.w, r.h);
      for(var i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(cxp - rw * 1.3, cyp + i * rh / 4); c.quadraticCurveTo(cxp, cyp + i * rh / 4 + 14, cxp + rw * 1.3, cyp + i * rh / 4); c.lineWidth = 6; c.strokeStyle = 'rgba(255,240,224,.05)'; c.stroke(); }
      c.restore();
      var p = g.plot; c.fillStyle = B.lin(c, p.x, p.y, p.x + p.w, p.y + p.h, ['#FFFDF6', '#F6EEDD']); B.rr(c, p.x, p.y, p.w, p.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      return v;
    }
    /* ---- the left ventricle, cut open from the front: a thick muscular wall, a chamber the size of the volume it holds
       now, the mitral valve with its cords and papillary muscles on the left, the aortic valve and the aorta on the right */
    function vshape(c, x, y, w, h){                                                  // a ventricle: wide at the valves, rounded at the apex
      c.beginPath(); c.moveTo(x - w, y - h * 0.70);
      c.bezierCurveTo(x - w * 1.04, y + h * 0.30, x - w * 0.64, y + h, x, y + h);
      c.bezierCurveTo(x + w * 0.64, y + h, x + w * 1.04, y + h * 0.30, x + w, y - h * 0.70);
      c.quadraticCurveTo(x + w * 0.56, y - h * 0.98, x, y - h * 0.94);
      c.quadraticCurveTo(x - w * 0.56, y - h * 0.98, x - w, y - h * 0.70); c.closePath();
    }
    function heart(c, o, N){
      var g = G, k = g.k, x = g.heart[0], y = g.heart[1], V = N.V, hid = hideNums(), i;
      var open = { mitral: N.ph === 0, aortic: N.ph === 2 };
      var rr = Math.pow(clamp(V, 10, 280) / 120, 1 / 2.5);                            // the chamber grows with its volume, flattened so a change is easy to see
      var w = 52 * k * rr, h = 70 * k * rr, wall = clamp(21 * k * (1.3 - 0.4 * rr) * (0.92 + 0.42 * Math.min(1, N.P / 150)), 8 * k, 28 * k);
      var top = y - h * 0.94 - wall * 0.5, mx = x - w * 0.52, axp = x + w * 0.52;      // the two valve rings
      // the left atrium above the mitral ring, with its two lung veins
      var ay = top - 40 * k;
      [[-1, 1], [1, 1]].forEach(function(q){ line(c, [[mx + q[0] * 26 * k, ay - 20 * k], [mx + q[0] * 50 * k, ay - 34 * k]], 11 * k, '#27406F'); line(c, [[mx + q[0] * 26 * k, ay - 20 * k], [mx + q[0] * 50 * k, ay - 34 * k]], 7 * k, '#6E90C8'); });
      c.save(); c.beginPath(); c.ellipse(mx, ay, 36 * k, 26 * k, 0, 0, 2 * PI); c.fillStyle = B.rad(c, mx - 10 * k, ay - 10 * k, 2, 44 * k, ['#8FAEE0', '#4D70B4']); c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#27406F'; c.stroke(); c.restore();
      txt(c, 'Atrium', mx, ay, g.ph ? 9.5 : 10.5, 'rgba(255,255,255,.85)', 'center', 800);
      // the aorta, rising from the aortic ring and arching away
      var AO = B.smooth([[axp, top - 6 * k], [axp + 20 * k, top - 36 * k], [axp + 38 * k, top - 62 * k], [axp + 64 * k, top - 72 * k]]);   // up and away to the right, clear of the atrium
      B.tube(c, AO, 11 * k, DARKB, '#E0635A'); txt(c, 'Aorta', axp + 66 * k, top - 72 * k, g.ph ? 9.5 : 10.5, 'rgba(255,214,206,.9)', 'left', 800);
      // the muscle, cut open
      c.save(); vshape(c, x, y, w + wall, h + wall * 0.85);
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16 * k; c.shadowOffsetY = 5 * k; c.fillStyle = B.lin(c, x - w - wall, y - h, x + w + wall, y + h, ['#E58277', '#C24A45', '#8A2730']); c.fill(); c.restore();
      c.lineWidth = 2.6; c.strokeStyle = DARKB; c.stroke();
      c.save(); vshape(c, x, y, w + wall, h + wall * 0.85); c.clip();                  // the grain of the muscle, following the wall
      for(i = -7; i <= 7; i++) line(c, [[x - w - wall, y + i * 13 * k], [x, y + i * 13 * k + 8 * k], [x + w + wall, y + i * 13 * k]], 1.5, 'rgba(120,24,28,.33)');
      c.fillStyle = B.rad(c, x - w * 0.5, y - h * 0.5, 4, (w + wall) * 2.2, ['rgba(255,235,225,.22)', 'rgba(140,40,45,0)', 'rgba(70,10,20,.5)']); c.fillRect(x - w - wall, y - h - wall, (w + wall) * 2, (h + wall) * 2.2); c.restore();
      c.restore();
      // the chamber, with the blood in it
      c.save(); vshape(c, x, y, w, h); c.fillStyle = B.rad(c, x - w * 0.35, y - h * 0.35, 2, w * 2.4, ['#8E2026', '#58101A']); c.fill(); c.lineWidth = 2; c.strokeStyle = '#FFCFC2'; c.stroke();
      vshape(c, x, y, w, h); c.clip();
      for(i = 0; i < 7; i++){ var tt = (i + 0.5) / 7; line(c, [[x - w * (1 - tt * 0.45), y - h * 0.38 + i * 5 * k], [x - w * 0.5, y - h * 0.28 + i * 11 * k]], 1.8 * k, 'rgba(255,170,150,.12)'); }   // trabeculae, faint
      var n = Math.max(3, Math.round(V / 24));
      for(i = 0; i < n; i++){ var a = (i * 2.399 + (K.reduced() ? 0 : clock * (N.ph === 2 ? 1.3 : 0.35))) % (2 * PI), rad2 = Math.sqrt(((i * 7919) % 97) / 97) * 0.72;
        B.cell(c, x + Math.cos(a) * w * rad2, y + Math.sin(a) * h * rad2 + h * 0.08, 5.2 * k, 1); }
      // the two papillary muscles and the cords that hold the mitral leaflets
      [[-0.5, 1], [0.08, -1]].forEach(function(q){ var px2 = x + w * q[0], py2 = y + h * 0.42;
        c.beginPath(); c.moveTo(px2 - 8 * k, py2 + 20 * k); c.quadraticCurveTo(px2, py2 - 16 * k, px2 + 8 * k, py2 + 20 * k); c.closePath(); c.fillStyle = '#B8423E'; c.fill();
        for(var j = -1; j <= 1; j++) line(c, [[px2, py2 - 14 * k], [mx + j * 13 * k, top + (open.mitral ? 26 : 16) * k]], 1.2 * k, 'rgba(255,230,215,.6)'); });
      c.restore();
      // the valves themselves, on the ring: two mitral leaflets, three aortic cusps
      function leaflet(vx, dir2, on){
        var sp = on ? 16 * k : 2.5 * k, dn = on ? 30 * k : 20 * k;
        c.beginPath(); c.moveTo(vx + dir2 * 16 * k, top); c.quadraticCurveTo(vx + dir2 * (sp + 7 * k), top + dn * 0.6, vx + dir2 * sp, top + dn);
        c.lineTo(vx + dir2 * (sp - 5 * k), top + dn); c.quadraticCurveTo(vx + dir2 * (sp + 1 * k), top + dn * 0.5, vx + dir2 * 10 * k, top); c.closePath();
        c.fillStyle = '#F6ECD8'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#C9B99A'; c.stroke();
      }
      leaflet(mx, -1, open.mitral); leaflet(mx, 1, open.mitral);
      line(c, [[mx - 18 * k, top], [mx + 18 * k, top]], 3 * k, '#CDBB9A');
      [-1, 0, 1].forEach(function(q){ var cu = open.aortic ? 13 * k : 5 * k;
        c.beginPath(); c.moveTo(axp + q * 9 * k - 5 * k, top - 2 * k); c.quadraticCurveTo(axp + q * 9 * k, top - 2 * k + (open.aortic ? -10 * k : 14 * k), axp + q * 9 * k + 5 * k, top - 2 * k);
        c.lineWidth = 2.6 * k; c.strokeStyle = '#FFF1DC'; c.stroke(); });
      line(c, [[axp - 15 * k, top - 2 * k], [axp + 15 * k, top - 2 * k]], 3 * k, '#CDBB9A');
      // blood on the move: in from the atrium while it fills, out into the aorta while it ejects
      if(open.mitral || open.aortic){
        var P2 = open.mitral ? B.long(B.smooth([[mx, ay + 18 * k], [mx, top + 10 * k], [x - w * 0.2, y - h * 0.2]])) : B.long(AO);
        for(i = 0; i < 5; i++){ var u = K.reduced() ? (i + 0.5) / 5 : ((clock * (open.aortic ? 1.1 : 0.7) + i / 5) % 1), q3 = B.at(P2, u * P2.all);
          B.cell(c, q3[0], q3[1], 5 * k, 1); }
      }
      if(o.leak && !open.mitral){                                                       // the share that goes back past the leaking mitral valve
        var BK = B.long(B.smooth([[x - w * 0.3, y - h * 0.3], [mx, top + 8 * k], [mx, ay + 16 * k]]));
        for(i = 0; i < 4; i++){ var ub = K.reduced() ? (i + 0.5) / 4 : ((clock * 0.9 + i / 4) % 1), qb = B.at(BK, ub * BK.all); B.cell(c, qb[0], qb[1], 4.6 * k, 1); }
        if(!hid) B.pill(c, X.num(o.SV - o.fwd) + ' mL back', clamp(mx - 42 * k, g.room.x + 48, g.room.x + g.room.w - 48), ay + 30 * k, g.ph ? 9.5 : 10.5, '#2A1736', '#F0CBE0', 'center', font);
      }
      if(!hid || S.q){
        B.pill(c, open.mitral ? 'Mitral open' : 'Mitral shut', clamp(mx - 34 * k, g.room.x + 54, g.room.x + g.room.w - 54), top + (g.ph ? 46 : 52) * k, g.ph ? 9.5 : 10.5, open.mitral ? '#07261F' : '#102030', open.mitral ? '#B9EAD9' : '#D8E3EE', 'center', font);
        B.pill(c, open.aortic ? 'Aortic open' : 'Aortic shut', clamp(axp + 46 * k, g.room.x + 54, g.room.x + g.room.w - 54), top - (g.ph ? 16 : 18) * k, g.ph ? 9.5 : 10.5, open.aortic ? '#2A0F12' : '#102030', open.aortic ? '#F7C8BF' : '#D8E3EE', 'center', font);
      }
      // what the ventricle holds at this moment, and the phase it is in
      var PH = ['Filling', 'Pressure climbing, both valves shut', 'Ejecting', 'Pressure falling, both valves shut'][N.ph];
      B.pill(c, PH, clamp(x, g.room.x + B.wid(c, PH, g.ph ? 10 : 11.5, font) / 2 + 14, g.room.x + g.room.w - B.wid(c, PH, g.ph ? 10 : 11.5, font) / 2 - 14), g.room.y + (g.ph ? 12 : 14), g.ph ? 10 : 11.5, '#1B2230', '#FFE9A8', 'center', font);
      if(!hid) B.pill(c, X.num(N.V) + ' mL inside', clamp(x, g.room.x + 60, g.room.x + g.room.w - 60), y + h + wall + (g.ph ? 15 : 18), g.ph ? 10 : 11.5, '#2A0F12', '#F3C9C2', 'center', font);
      // the measuring glass the ejected blood goes into: it fills through ejection and is emptied for the next beat
      var gx = g.glass[0], gy = g.glass[1], gw = 36 * k, gh = 104 * k, f = N.ph < 2 ? 0 : N.ph === 2 ? clamp((S.t - 0.5) * 4, 0, 1) : 1;
      c.beginPath(); c.moveTo(gx - gw / 2, gy - gh / 2); c.lineTo(gx - gw / 2, gy + gh / 2 - 9 * k); c.quadraticCurveTo(gx - gw / 2, gy + gh / 2, gx - gw / 2 + 9 * k, gy + gh / 2);
      c.lineTo(gx + gw / 2 - 9 * k, gy + gh / 2); c.quadraticCurveTo(gx + gw / 2, gy + gh / 2, gx + gw / 2, gy + gh / 2 - 9 * k); c.lineTo(gx + gw / 2, gy - gh / 2);
      c.fillStyle = 'rgba(206,232,255,.13)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(214,238,255,.6)'; c.stroke();
      var lev = gy + gh / 2 - clamp(o.fwd / 130, 0, 1) * f * (gh - 7 * k);                  // what reaches the aorta, which is the whole beat unless the mitral valve leaks
      c.save(); c.beginPath(); c.rect(gx - gw / 2 + 2, gy - gh / 2 + 2, gw - 4, gh - 4); c.clip();
      c.fillStyle = BLOOD; c.fillRect(gx - gw / 2, lev, gw, gy + gh / 2 - lev + 2); c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(gx - gw / 2, lev, gw, 2.4); c.restore();
      [0, 65, 130].forEach(function(q){ var ty2 = gy + gh / 2 - q / 130 * (gh - 7 * k); line(c, [[gx - gw / 2, ty2], [gx - gw / 2 + (q ? 8 : 12) * k, ty2]], 1.6, 'rgba(255,246,230,.55)'); if(!g.ph) txt(c, q === 130 ? '130 mL' : String(q), gx + gw / 2 + 4, ty2, 9.5, 'rgba(255,246,230,.65)', 'left', 800); });
      line(c, [[gx, gy - gh / 2 - 14 * k], [gx, gy - gh / 2 - 2 * k]], 2.2 * k, 'rgba(255,214,206,.6)');
      if(!hid) B.pill(c, o.leak ? X.num(o.fwd) + ' mL to the aorta' : X.num(o.SV) + ' mL a beat', clamp(gx, g.room.x + 74, g.room.x + g.room.w - 74), gy + gh / 2 + (g.ph ? 15 : 18), g.ph ? 10 : 11.5, '#2A0F12', '#F3C9C2', 'center', font);
      else txt(c, 'out', gx, gy + gh / 2 + 15, g.ph ? 10 : 11.5, 'rgba(255,214,206,.85)', 'center', 800);
    }
    /* ---- the loop, on the same volume scale as the ventricle */
    function plot(c, o, N){
      var g = G, p = g.pl, hid = hideNums(), i;
      txt(c, 'Pressure against volume, one beat', p.x + p.w / 2, g.plot.y + (g.ph ? 12 : 14), g.ph ? 10.5 : 12, '#5B4A28', 'center');
      [0, 50, 100, 150, 200].forEach(function(q){ var y = g.py(q); line(c, [[p.x, y], [p.x + p.w, y]], 1, 'rgba(120,100,60,.14)'); txt(c, String(q), p.x - 5, y, g.ph ? 9.5 : 10.5, '#6B5B3A', 'right', 800); });
      [0, 60, 120, 180, 240].forEach(function(q){ var x = g.vx(q); line(c, [[x, p.y], [x, p.y + p.h]], 1, 'rgba(120,100,60,.1)'); txt(c, String(q), x, p.y + p.h + (g.ph ? 10 : 12), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800); });
      txt(c, 'Volume, mL', p.x + p.w / 2, p.y + p.h + (g.ph ? 21 : 24), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800);
      txt(c, 'mmHg', p.x - 5, p.y - 9, g.ph ? 9.5 : 10.5, '#6B5B3A', 'right', 800);
      if(hid){ txt(c, 'The loop is drawn once you check', p.x + p.w / 2, p.y + p.h / 2, g.ph ? 11 : 12.5, '#8A7A58', 'center', 800); return; }
      // the two lines that fence the loop in
      var eL = [[g.vx(X.B.V0), g.py(0)], [g.vx(X.B.V0 + 190 / S.st.E), g.py(190)]];
      c.setLineDash([6, 4]); line(c, eL, 1.8, ESL); c.setLineDash([]);
      txt(c, 'End-systolic line', eL[1][0] + 6, eL[1][1] + 12, g.ph ? 9 : 10, ESL, 'left', 800);
      var ed = []; for(i = 20; i <= 260; i += 4) ed.push([g.vx(i), g.py(Math.min(g.PMAX, X.edpOf(i, S.st.stiff)))]);
      c.setLineDash([5, 4]); line(c, ed, 1.6, EDL); c.setLineDash([]);
      txt(c, 'Filling curve', g.vx(238), g.py(Math.min(70, X.edpOf(238, S.st.stiff))) - 10, g.ph ? 9 : 10, EDL, 'right', 800);
      // the loop the beat was on before this change, kept faint
      if(S.old){ var P0 = X.path(S.oldSt || S.st, S.old).map(function(q){ return [g.vx(q[0]), g.py(q[1])]; }); c.setLineDash([4, 5]); line(c, P0.concat([P0[0]]), 1.8, OLD); c.setLineDash([]);
        txt(c, 'before', g.vx(S.old.EDV) + 4, g.py(S.old.EDP) + 13, g.ph ? 9 : 10, '#8A7558', 'left', 800); }
      var P = N.path.map(function(q){ return [g.vx(q[0]), g.py(q[1])]; });
      line(c, P.concat([P[0]]), g.ph ? 2.6 : 3.2, LOOP);
      // the point that is also the edge of the ventricle's chamber
      var q2 = [g.vx(N.V), g.py(N.P)]; dot(c, q2[0], q2[1], 6.4, 6.4, '#2A0F12'); dot(c, q2[0], q2[1], 4.6, 4.6, '#FFE9A8');
      // the width of the loop is the stroke volume
      var yb = Math.min(g.py(Math.max(2, o.EDP)) + (g.ph ? 12 : 14), p.y + p.h - (g.ph ? 11 : 13));
      line(c, [[g.vx(o.ESV), yb], [g.vx(o.EDV), yb]], 2, '#8A7558'); [o.ESV, o.EDV].forEach(function(v){ line(c, [[g.vx(v), yb - 4], [g.vx(v), yb + 4]], 2, '#8A7558'); });
      txt(c, X.num(o.SV) + ' mL out', (g.vx(o.ESV) + g.vx(o.EDV)) / 2, yb - (g.ph ? 9 : 10), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, o = X.beat(S.st), N = now(o);
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y - 4, g.room.w, g.room.h + 8); c.clip(); heart(c, o, N); c.restore();
      c.save(); c.beginPath(); c.rect(g.plot.x, g.plot.y, g.plot.w, g.plot.h); c.clip(); plot(c, o, N); c.restore();
      if(S.q) B.pill(c, S.q.done ? 'The picture: this problem’s beat' : 'The picture: your own beat, numbers hidden', g.room.x + g.room.w / 2, g.room.y + g.room.h - (g.ph ? 10 : 12), g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
    }

    /* ---- words */
    function words(){
      var o = X.beat(S.st);
      cv.setAttribute('aria-label', 'An invented person’s left ventricle beside its pressure-volume loop. ' + (hideNums() ? 'The numbers are hidden while the question is open.' : 'It fills to ' + X.num(o.EDV) + ' milliliters, ejects ' + X.num(o.SV) + ' milliliters and ends the beat at ' + X.num(o.Pes) + ' millimeters of mercury.'));
      if(S.q) return; cause.say(X.says(S.st, o)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-hl', text: 'Drag this side of the loop', side: 'above', at: function(){ if(!G) return [40, 40]; var p = spot(); return [clamp(p[0], G.pl.x + 104, G.pl.x + G.pl.w - 104), clamp(p[1] - 10, G.pl.y + 44, G.pl.y + G.pl.h - 10)]; } });
    var tour = K.tour({ key: 'hph-hl', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag the knob on the loop. The ventricle beside it obeys at once.', target: function(){ return knob.knob || knob.el; } },
      { id: 'hand', text: 'Pick another influence: each one takes hold of a different side.', target: function(){ return chips; } },
      { id: 'case', text: 'Or try a case: adrenaline, a weak heart, a leaking valve.', target: function(){ return pre; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'hl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = X.beat(S.st), R = X.REST;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'At rest', 'This beat'],
        [['Volume before the beat, mL', X.num(R.EDV), X.num(o.EDV)], ['Volume left behind, mL', X.num(R.ESV), X.num(o.ESV)], ['Stroke volume, mL', X.num(R.SV), X.num(o.SV) + (o.leak ? ' (' + X.num(o.fwd) + ' forward)' : '')],
         ['Ejection fraction, %', X.num(R.EF * 100), X.num(o.EF * 100)], ['End-systolic pressure, mmHg', X.num(R.Pes), X.num(o.Pes)], ['Filling pressure, mmHg', X.num(R.EDP, 1), X.num(o.EDP, 1)],
         ['Stroke work, mmHg·mL', X.num(R.work), X.num(o.work)]], 'This beat beside the rest beat')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'hl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = p.type === 'which' || p.type === 'valve' || p.type === 'read'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'hl-form'), msg = el('div', 'hl-msg'), sol = el('ol', 'hl-sol'), act = el('div', 'hl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'hl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'hl-op', '<input type="radio" name="hl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'hl-num', '<span class="hl-l">' + p.lab + '</span><span class="hl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri hl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.unit === 'mL' || p.unit === 'mmHg·mL' ? 0 : 2) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === 'mL' || p.unit === 'mmHg·mL' ? 0 : 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'hl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        showProblem(p);
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    // once a problem is answered, the picture shows the beat that problem was about
    function showProblem(p){
      S.old = null; S.oldSt = null;
      if(p.type === 'read'){ var st = fitLoop(p.EDV, p.ESV); S.st = st; }
      else if(p.type === 'which'){ S.old = { EDV: p.EDV0, ESV: p.ESV0, SV: p.EDV0 - p.ESV0, Pes: p.P0, EDP: X.edpOf(p.EDV0, 1), open: p.P0 * X.B.open, peak: p.P0 * X.B.peak, EF: (p.EDV0 - p.ESV0) / p.EDV0, leak: 0 };
        S.oldSt = X.state(); S.st = fitLoop(p.EDV1, p.ESV1, p.P1); }
      else if(p.type === 'valve') S.st = X.state(p.kind === 'mr' ? { leak: 0.45, fill: 13 } : p.kind === 'as' ? { ea: 3.0 } : p.kind === 'ar' ? { fill: 17, ea: 0.9 } : { fill: 3 });
      else S.st = X.state();
    }
    // the state whose beat is nearest the numbers a problem printed
    function fitLoop(EDV, ESV, Pes){
      var fill = clamp(X.edpOf(EDV, 1), X.B.fillLo, X.B.fillHi), P = Pes || (ESV - X.B.V0) * X.B.E0, E = ESV > X.B.V0 + 2 ? P / (ESV - X.B.V0) : X.B.E0, SV = Math.max(5, EDV - ESV);
      return X.state({ fill: fill, E: clamp(E, X.B.ELo, X.B.EHi), ea: clamp(P / SV, X.B.EaLo, X.B.EaHi) });
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.old = null; S.oldSt = null; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'hl-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__hl = { S: S, G: function(){ return G; }, now: function(){ return X.beat(S.st); }, set: function(o){ S.st = X.state(o); EX = S.st; S.old = null; S.oldSt = null; restart(); }, spot: spot, mode: function(m){ go(m, false); }, wait: function(){ paint(); } };
  });
})();
