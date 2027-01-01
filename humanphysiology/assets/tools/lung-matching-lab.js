/* Lung Matching Lab (humanphysiology/tools/lung-matching-lab.html): docs/tools-v2-lung-matching-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: blood from well aired and poorly aired alveoli mixes by oxygen CONTENT, so a good half cannot make up for a bad one.

   A chest with two drawn lungs, each cut open over one cluster of air sacs. Air comes down each bronchus when the lungs fill, as much as that
   half gets; an oxygen molecule in the sacs stands for 10 mmHg. Red cells come dark from one artery, pass along the thin walls and brighten
   if there is oxygen to take, and the two streams meet in one vein whose color is the mixture's. Beside it the oxygen curve carries three
   points: the good half, the poor half and the mixture.
   Every number is from HphMath.lungMatchingLab. Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js). */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.lungMatchingLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'lung-matching-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', PLUM = '#C9457B', PLUMT = '#A8285D', GOOD = '#1D6B4F';
  var PACE = 1.5;                                                                     // the drawn breath, in radians a second: never a rate
  function cellTone(S){ return clamp((S - 0.70) / 0.29, 0, 1); }                     // how bright a red cell is drawn, from its saturation

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, free: null, show: null }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0, airIn = 0;

    /* ---- the stage */
    var stage = el('div', 'lm-stage'), head = K.head({ purpose: 'Shut one half\u2019s airway. What does the mixture leave with?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'lm-row'), pre = el('div', 'lm-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'lm-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st = X.state(p.s); EX = S.st; S.free = null; restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'lm-scene', '<svg class="lm-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lm-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'lm-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'lm-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- the controls on the picture: the left airway (the main one), the left half's blood (quiet), and what is breathed */
    var air = K.drag(layer, { key: 'hph-lm-air', label: 'How much of the air goes to the left half', min: 0, max: 95, step: 1, value: 50, track: [0, 0, 10, 0], chip: false,
      valuetext: function(v){ return v + ' per cent of the air to the left half'; }, tag: function(v){ return v + (G && G.ph ? '% air' : '% of the air'); },
      onInput: function(v){ first(); set({ v: v / 100 }); if(!air.said){ air.said = 1; use('air'); } tour.did('air'); } });
    air.el.classList.add('lm-knob', 'lm-air');
    var flow = K.drag(layer, { key: 'hph-lm-blood', label: 'How much of the blood goes to the left half', min: 0, max: 100, step: 1, value: 50, track: [0, 0, 10, 0], chip: false, quiet: true,
      valuetext: function(v){ return v + ' per cent of the blood to the left half'; }, tag: function(v){ return v + (G && G.ph ? '% blood' : '% of the blood'); },
      onInput: function(v){ first(); set({ q: v / 100 }); if(!flow.said){ flow.said = 1; use('blood'); } tour.did('blood'); } });
    flow.el.classList.add('lm-knob', 'lm-blood');
    var gases = el('div', 'lm-gases'); gases.setAttribute('role', 'group'); gases.setAttribute('aria-label', 'What is breathed'); layer.el.appendChild(gases);
    [[0, 'Room air'], [1, 'Pure oxygen']].forEach(function(q){ var b = el('button', 'lm-gas', q[1]); b.type = 'button'; b.addEventListener('click', function(){ first(); set({ o2: q[0] }); use('o2-' + q[0]); tour.did('gas'); }); gases.appendChild(b); q[2] = b; });
    var GASB = [gases.children[0], gases.children[1]];
    function set(o){ S.st = X.state({ v: o.v == null ? S.st.v : o.v, q: o.q == null ? S.st.q : o.q, o2: o.o2 == null ? S.st.o2 : o.o2 }); EX = S.st; S.free = null; sync(); words(); run(); }
    var dragging = false; window.addEventListener('pointerdown', function(e){ if(e.target.closest && e.target.closest('.lm-knob')) dragging = true; }, true); ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(dragging){ dragging = false; layout(); } }); });
    function sync(){
      var on = !S.q, w = X.which(S.st);
      air.hide(!on); flow.hide(!on); gases.hidden = !on;
      air.value(Math.round(S.st.v * 100), false); flow.value(Math.round(S.st.q * 100), false);
      GASB[0].setAttribute('aria-pressed', S.st.o2 ? 'false' : 'true'); GASB[1].setAttribute('aria-pressed', S.st.o2 ? 'true' : 'false');
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
    }
    function restart(){ S.show = null; sync(); layout(true); words(); run(); }

    /* ================================================================ what the picture shows, and how it eases there */
    function target(){ return X.blood(S.free ? X.state(S.free) : S.st); }
    function ease(){
      var t = target(), k = ['PO2', 'S', 'C', 'PCO2'], i;
      var now = { L: { S: t.L.S, C: t.L.C, PO2: t.L.PO2, V: t.L.V, Qf: t.L.Qf, r: t.L.r, dead: t.L.dead }, R: { S: t.R.S, C: t.R.C, PO2: t.R.PO2, V: t.R.V, Qf: t.R.Qf, r: t.R.r, dead: t.R.dead }, S: t.S, PO2: t.PO2, C: t.C };
      if(!S.show || K.reduced()){ S.show = now; return t; }
      var f = 0.14, m = S.show;
      ['L', 'R'].forEach(function(side){ ['S', 'C', 'PO2', 'V', 'Qf'].forEach(function(key){ m[side][key] += (now[side][key] - m[side][key]) * f; }); m[side].dead = now[side].dead; m[side].r = now[side].r; });
      ['S', 'PO2', 'C'].forEach(function(key){ m[key] += (now[key] - m[key]) * f; });
      if(Math.abs(m.PO2 - now.PO2) < 0.06) { S.show = now; }
      return t;
    }
    function moving(){ var t = target(); return !K.reduced() && S.show && Math.abs(S.show.PO2 - t.PO2) > 0.1; }
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt; airIn += dt * Math.max(0, Math.cos(clock * PACE));
      var was = S.show ? S.show.PO2 : null; ease(); paint();
      /* while the blood is still changing the sentence is rewritten from what is drawn, so it never runs ahead of it */
      if(was != null && S.show && Math.abs(was - S.show.PO2) > 0.0005) words();
      if(seen && !document.hidden && (!K.reduced() || moving())) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 566 : 620) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000 || !ph && H < 540, g = { W: W, H: H, ph: ph, wide: wide };
      if(wide){ var px = Math.round(W * 0.37); g.pw = px; g.curve = { x: W - px + 18, y: 18, w: px - 36, h: H < 540 ? H - 36 : Math.min(380, H * 0.62) }; g.room = { x: 0, y: 0, w: W - px, h: H }; }
      else { g.pw = 0; g.curve = { x: ph ? 8 : 10, y: H - (ph ? 158 : 190), w: W - (ph ? 16 : 20), h: ph ? 150 : 180 }; g.room = { x: 0, y: 0, w: W, h: g.curve.y - 6 }; }
      var R = g.room, ry = R.y + R.h - (ph ? 24 : 28), e0 = ph ? 46 : 68, e1 = ph ? 40 : 68;    // room for the knobs' names at both ends
      g.cx = R.x + R.w / 2; g.slim = ph || R.w < 470; g.pill = ph ? 10.5 : 12; g.art = S.q ? R.y + R.h - (ph ? 16 : 20) : ry - (ph ? 60 : 63); g.outLab = g.art - (ph ? 24 : 27); g.vqLab = g.outLab - (ph ? 21 : 24);
      // with no knobs in Test yourself, the lungs take their room
      var top = R.y + (ph ? 104 : 84);                                                  // above the windows: the windpipe and its two branches
      g.r = Math.max(34, Math.min(R.w * (ph ? 0.212 : 0.172), (g.vqLab - top) / 2)); g.cy = g.vqLab - g.r; g.lens = [[g.cx - R.w * (ph ? 0.246 : 0.24), g.cy], [g.cx + R.w * (ph ? 0.246 : 0.24), g.cy]];
      g.cell = Math.max(3.7, g.r * 0.043); g.net = [net(g, 0), net(g, 1)];
      g.rail = [R.x + e0, ry, g.cx - e1, ry];                                // the air knob on the left, the blood knob on the right
      g.rail2 = [g.cx + e1 + 4, ry, R.x + R.w - e0 - 2, ry];
      G = g; bg = null; ART.length = 0;
      air.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up'); flow.place([g.rail2[0], g.rail2[1], g.rail2[2], g.rail2[3]], 'up');
      gases.style.left = (R.x + (ph ? 6 : 12)) + 'px'; gases.style.top = (R.y + (ph ? 6 : 10)) + 'px';
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    /* ---- colors that carry the oxygen: a vessel and an air space are tinted by what is in them */
    var ART = [], SACS = [-45, 0, 45, 90, 135, 180, 225], SR = 0.19, SC = 0.42;       // the seven sacs around the duct, in window radii
    function rgb(a, b, t, al){ var k = a.map(function(v, i){ return Math.round(mix(v, b[i], t)); }); return 'rgba(' + k + ',' + (al == null ? 1 : al) + ')'; }
    function vessel(S1){ return rgb([92, 116, 184], [214, 62, 54], cellTone(S1)); }                // a large vessel: blue when poor, red when full
    function capil(S1){ return rgb([176, 186, 226], [250, 168, 154], cellTone(S1)); }              // a capillary: paler, so the cells stand out
    function rho(deg){ // how far from the middle a capillary runs so that it hugs the sacs
      var best = 0; SACS.forEach(function(a){ var d = (deg - a) * PI / 180, q = SR * SR - SC * SC * Math.sin(d) * Math.sin(d); if(q > 0 && Math.cos(d) > 0) best = Math.max(best, SC * Math.cos(d) + Math.sqrt(q)); });
      return Math.max(0.55, best) + 0.085;
    }
    /* ---- one half's vessels: from the artery, round the sacs two ways, to the vein where both halves meet */
    function net(g, side){
      var x = g.lens[side][0], y = g.lens[side][1], r = g.r, d = side ? -1 : 1, cx0 = g.cx, i;
      function P(deg, q){ var a = deg * PI / 180; return [x + d * Math.cos(a) * q * r, y + Math.sin(a) * q * r]; }
      var n = { P: P, x: x, y: y, d: d, lanes: [] }, off = r * 0.05, jy = y + r * 0.84, end = g.art - (g.ph ? 7 : 9);
      n.stubY = y + r * 0.2; n.jy = jy; n.end = end; n.tw = r * (g.ph ? 0.17 : 0.15);
      [1, -1].forEach(function(o, k){
        var arty = B.smooth([[cx0 - d * off * (2 + o * 0.8), n.stubY], [cx0 - d * off * (2 + o * 0.8), y - r * 0.12], [mix(cx0, P(-27, 1)[0], 0.55), y - r * 0.4 + o * off * 0.6], [P(-27, 1)[0], P(-27, 1)[1] + o * -off * 0.6], P(-25, rho(-25))]);
        var ring = [], a; if(k === 0) for(a = -25; a >= -322; a -= 5) ring.push(P(a, rho(a))); else for(a = -25; a <= 38; a += 4) ring.push(P(a, rho(a)));
        var vein = B.smooth([ring[ring.length - 1], [P(46, 1)[0], P(46, 1)[1] + o * off * 0.6], [mix(P(46, 1)[0], cx0, 0.66), mix(P(46, 1)[1], jy, 0.62) + o * off * 0.5], [cx0 - d * n.tw * (0.52 + o * 0.22), jy + r * 0.12], [cx0 - d * n.tw * (0.5 + o * 0.2), end]]);
        var L = B.long(arty.concat(ring.slice(1), vein.slice(1))); L.a = L.len[arty.length - 1]; L.b = L.len[arty.length + ring.length - 2]; L.n = Math.max(6, Math.round(L.all / (g.cell * 2.9)));
        L.j = L.a; for(i = arty.length + ring.length - 2; i < L.length; i++) if(L[i][1] <= jy) L.j = L.len[i];
        L.ring = ring; n.lanes.push(L);
      });
      n.art = B.smooth([[cx0 - d * off, n.stubY], [cx0 - d * off, y - r * 0.12], [mix(cx0, P(-27, 1)[0], 0.55), y - r * 0.4], P(-27, 1), P(-25, rho(-25))]);
      n.vein = B.smooth([P(38, rho(38)), P(46, 1), [mix(P(46, 1)[0], cx0, 0.66), mix(P(46, 1)[1], jy, 0.62)], [cx0 - d * n.tw * 0.5, jy + r * 0.12]]);
      // the airway: windpipe, bronchus over the lung, and the duct down into the sacs
      var ty = g.room.y + (g.ph ? 58 : 44), wy = y - r;
      n.carina = [cx0, ty];
      n.air = B.long(B.smooth([[cx0, ty], [mix(cx0, x, 0.45), mix(ty, wy, 0.28)], [mix(cx0, x, 0.88), mix(ty, wy, 0.62)], [x, wy + r * 0.04], [x, y - r * 0.44]]));
      n.aw = r * 0.23;
      return n;
    }
    /* ---- a lung, painted once for each layout: lobes, lobules and the small airways, with the light from the upper left */
    function lungArt(side){
      if(ART[side]) return ART[side]; var g = G, n = g.net[side], r = g.r, d = n.d, v = document.createElement('canvas'), c = v.getContext('2d'), i;
      var hw = Math.min(r * 1.34, Math.abs(n.x - g.room.x - (side ? g.room.w : 0)) - 4), y0 = g.room.y + (g.ph ? 52 : 26), y1 = Math.min(g.art + 6, n.y + r * 1.36), hh = (y1 - y0) / 2, w = hw * 2.3, h = hh * 2.15;
      v.width = Math.round(w * dpr); v.height = Math.round(h * dpr); c.scale(dpr, dpr); c.translate(w / 2, h / 2); c.save(); c.scale(hw * d, hh);
      function shape(){ c.beginPath(); c.moveTo(0.3, -1); c.bezierCurveTo(0.62, -0.99, 0.8, -0.66, 0.86, -0.34); c.bezierCurveTo(0.9, -0.16, 0.8, -0.06, 0.83, 0.12); c.bezierCurveTo(0.88, 0.34, 0.96, 0.56, 0.95, 0.76); c.bezierCurveTo(0.94, 0.9, 0.8, 0.84, 0.62, 0.79); c.bezierCurveTo(0.2, 0.68, -0.4, 0.74, -0.84, 0.98); c.bezierCurveTo(-1.02, 1.04, -1, 0.62, -0.98, 0.24); c.bezierCurveTo(-0.95, -0.4, -0.42, -1, 0.3, -1); c.closePath(); }
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18 * dpr; c.shadowOffsetY = 5 * dpr; shape(); c.fillStyle = B.rad(c, 0, -0.25, 0.05, 1.35, ['#F8C2BB', '#E8979A', '#C06A76', '#9A4A5C']); c.fill(); c.restore();
      shape(); c.restore(); c.save(); c.scale(hw * d, hh); shape(); c.restore(); c.save(); c.clip();
      for(i = 0; i < 420; i++){ var px = (rnd(i, 1) * 2 - 1) * hw, py = (rnd(i, 2) * 2 - 1) * hh, s = r * (0.028 + rnd(i, 3) * 0.035); dot(c, px, py, s, s * 0.9, i % 2 ? 'rgba(255,232,226,.26)' : 'rgba(140,48,70,.13)'); }
      var F = function(L){ return B.smooth(L.map(function(q){ return [q[0] * hw * d, q[1] * hh]; })); };
      line(c, F([[-1, -0.1], [-0.4, 0], [0.2, 0.24], [0.7, 0.78]]), 3, 'rgba(122,44,66,.6)'); line(c, F([[-1, -0.112], [-0.4, -0.012], [0.2, 0.228], [0.7, 0.768]]), 1.2, 'rgba(255,226,220,.5)');
      // the small airways fan out from the bronchus
      (function(){ function br(x0, y0, an, l, wd, k){ var x1 = x0 + Math.cos(an) * l, y2 = y0 + Math.sin(an) * l; line(c, [[x0, y0], [x1, y2]], wd + 1.6, 'rgba(150,80,84,.4)'); line(c, [[x0, y0], [x1, y2]], wd, 'rgba(255,243,232,.86)'); if(k) [-0.5, 0.46].forEach(function(t, q){ br(x1, y2, an + t, l * (0.76 + 0.07 * q), wd * 0.68, k - 1); }); }
        var ox = n.x, oy = (y0 + y1) / 2, st = function(x, y, an, l, wd, k){ br((x - ox), (y - oy), d > 0 ? an : PI - an, l, wd, k); };
        var a = B.at(n.air, n.air.all * 0.3), b = B.at(n.air, n.air.all * 0.55); st(a[0], a[1], -1.75, r * 0.2, r * 0.045, 3); st(b[0], b[1], -2.5, r * 0.26, r * 0.05, 4);
        st(n.x - d * r * 0.7, n.y - r * 0.66, -2.75, r * 0.2, r * 0.04, 3); st(n.x - d * r * 0.93, n.y + r * 0.3, 2.6, r * 0.14, r * 0.035, 2); st(n.x - d * r * 0.72, n.y + r * 0.72, 2.2, r * 0.18, r * 0.04, 3); st(n.x + d * r * 0.6, n.y + r * 0.8, 1.1, r * 0.14, r * 0.035, 2); })();
      c.restore(); c.save(); c.scale(hw * d, hh); shape(); c.restore(); c.lineWidth = 2; c.strokeStyle = '#8A3F50'; c.stroke();
      return (ART[side] = { v: v, w: w, h: h, x: n.x, y: (y0 + y1) / 2, hx: n.x + d * hw * 0.8, hy: (y0 + y1) / 2 - hh * 0.1 });
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H, r = g.room, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2C4256', '#1D3042', '#132330']); c.fillRect(0, 0, W, H);
      // the chest of an invented person: neck, shoulders and the edge of the ribs
      c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); var m = g.cx, nw = Math.min(g.r * 0.62, r.w * 0.11), sh = r.y + (g.ph ? 54 : 26), hw = r.w * 0.5;
      c.beginPath(); c.moveTo(m - nw, r.y - 4); c.quadraticCurveTo(m - nw, sh - 6, m - nw - 34, sh); c.bezierCurveTo(m - hw * 0.8, sh + 8, m - hw, sh + 26, m - hw - 4, sh + 90); c.lineTo(m - hw - 4, r.y + r.h + 8); c.lineTo(m + hw + 4, r.y + r.h + 8); c.lineTo(m + hw + 4, sh + 90); c.bezierCurveTo(m + hw, sh + 26, m + hw * 0.8, sh + 8, m + nw + 34, sh); c.quadraticCurveTo(m + nw, sh - 6, m + nw, r.y - 4); c.closePath();
      c.fillStyle = B.lin(c, 0, r.y, 0, r.y + r.h, ['#6B4F54', '#573F4A', '#3E3140']); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,220,205,.28)'; c.stroke();
      for(i = 0; i < 7; i++){ var y = sh + 26 + i * (r.y + r.h - sh) / 6.6; [-1, 1].forEach(function(d){ c.beginPath(); c.moveTo(m, y - 12); c.quadraticCurveTo(m + d * hw * 0.62, y - 26, m + d * hw * 1.02, y + 34); c.lineWidth = 9; c.strokeStyle = 'rgba(255,236,222,.075)'; c.stroke(); }); }
      c.restore();
      if(g.wide){ c.fillStyle = B.lin(c, g.curve.x - 18, 0, W, 0, ['#EFE4D0', '#F8F0E1']); c.fillRect(g.curve.x - 18, 0, W - g.curve.x + 18, H); c.fillStyle = '#8C6F52'; c.fillRect(g.curve.x - 18, 0, 5, H); }
      return v;
    }
    function o2(c, x, y, q){ var a = 0.6; dot(c, x - Math.cos(a) * q * 0.7, y - Math.sin(a) * q * 0.7, q, null, '#1F6FB2'); dot(c, x + Math.cos(a) * q * 0.7, y + Math.sin(a) * q * 0.7, q, null, '#2B86CF'); dot(c, x - q * 0.9, y - q * 0.8, q * 0.32, null, 'rgba(255,255,255,.8)'); }
    /* ---- the window into one half: its cluster of sacs, cut open, and the capillary along their walls */
    function windowOn(c, o, n, side, breath){
      var g = G, r = g.r, x = n.x, y = n.y, rich = clamp((o.PO2 - 38) / 75, 0, 1), share = o.Qf / X.B.Q, i, still = K.reduced();
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; dot(c, x, y, r, r, '#FFF4EA'); c.restore();
      c.save(); c.beginPath(); c.arc(x, y, r - 2, 0, 2 * PI); c.clip(); c.fillStyle = B.rad(c, x, y, r * 0.2, r, ['#F9D9CF', '#EDB5AC', '#CF8587']); c.fillRect(x - r, y - r, r * 2, r * 2);
      // whole sacs behind and around, so the cut one reads as part of a bunch
      for(i = 0; i < 22; i++){ var a0 = i / 22 * 2 * PI + 0.1, q0 = r * (0.9 + 0.1 * (i % 2)), bx = x + Math.cos(a0) * q0, by = y + Math.sin(a0) * q0, br = r * (0.13 + 0.03 * rnd(i, 4)); dot(c, bx, by, br, br, B.rad(c, bx - br * 0.35, by - br * 0.4, br * 0.1, br * 1.1, ['#FFE9E0', '#F0B4AC', '#C67780'])); c.lineWidth = 1; c.strokeStyle = 'rgba(140,56,72,.45)'; c.stroke(); }
      // the capillary, tinted by the oxygen the blood has at each place
      n.lanes.forEach(function(L, k){ var R = L.ring, N = R.length - 1, w = g.cell * 2 + 3; if(o.dead) w *= 0.62;
        line(c, R, w + 3.4, o.dead ? 'rgba(150,90,92,.55)' : '#7E2A3C');
        if(o.dead) line(c, R, w, '#F3DAD0'); else for(i = 0; i < N; i++) line(c, [R[i], R[i + 1]], w, capil(along(o, i / N, k))); });
      // the cut sacs: pale walls, then the air inside them
      var sw = 1 + 0.045 * breath, dw = n.aw * 0.5, P = SACS.map(function(a, j){ var p = n.P(a, SC * sw); p.r = SR * r * sw; return p; });
      P.forEach(function(p){ dot(c, p[0], p[1], p.r + 2.6, null, '#B45A66'); }); dot(c, x, y, r * 0.33, null, '#B45A66');
      var A = rgb([150, 141, 158], [206, 233, 250], rich), A2 = rgb([176, 166, 180], [240, 250, 255], rich);
      P.forEach(function(p){ dot(c, p[0], p[1], p.r - 0.6, null, B.rad(c, p[0] - p.r * 0.2, p[1] - p.r * 0.3, p.r * 0.1, p.r, [A2, A])); }); dot(c, x, y, r * 0.325 * sw, null, A);
      P.forEach(function(p, j){ if(j) { var q = P[j - 1], mx = (p[0] + q[0]) / 2 - x, my = (p[1] + q[1]) / 2 - y, l = Math.hypot(mx, my); line(c, [[x + mx / l * r * 0.33, y + my / l * r * 0.33], [x + mx / l * r * 0.5, y + my / l * r * 0.5]], 2.6, '#C9717A'); } });
      c.restore();
      // the oxygen in the sacs: one molecule for each 10 mmHg
      var N2 = Math.round(o.PO2 / 10), q2 = Math.max(1.7, r * 0.0185); n.o2 = N2;
      for(i = 0; i < N2; i++){ var p = P[(i * 3 + 1) % 7], t = still ? 0 : clock, an = i * 2.4 + t * (0.3 + 0.3 * rnd(i, 5)) * (i % 2 ? 1 : -1), rr2 = p.r * (0.2 + 0.5 * Math.sqrt(rnd(i, 6))); o2(c, p[0] + Math.cos(an) * rr2, p[1] + Math.sin(an) * rr2, q2); }
      // oxygen crossing the thin wall, as much as this half's blood takes up
      var take = o.dead ? 0 : Math.round(clamp(share * (o.C - X.B.CvO2) / 4.8, 0, 1) * 10);
      for(i = 0; i < take; i++){ var deg = i % 3 === 2 ? -10 + i * 3 : -34 - i * 17, u = still ? 0.55 : (clock * 0.55 + i * 0.37) % 1, e = n.P(deg, mix(rho(deg) - 0.2, rho(deg), u)); c.globalAlpha = Math.min(1, 3 * (1 - u)); o2(c, e[0], e[1], q2 * 0.9); c.globalAlpha = 1; }
      c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.lineWidth = g.ph ? 3 : 4.5; c.strokeStyle = '#FFF8EE'; c.stroke(); c.beginPath(); c.arc(x, y, r + (g.ph ? 2 : 3), 0, 2 * PI); c.lineWidth = 1.2; c.strokeStyle = 'rgba(60,20,34,.55)'; c.stroke();
      txt(c, 'air sacs', x, y + r * 0.03, g.ph ? 10.5 : 13, rich > 0.4 ? '#1B4668' : '#2B2233', 'center', 900);
    }
    // the saturation at a place along the capillary (u 0 to 1): the blood is full well before the end
    function along(o, u, k){ var t = clamp((u - 0.04) / (k ? 0.75 : 0.42), 0, 1); return mix(X.B.SvO2, o.S, t * t * (3 - 2 * t)); }
    /* ---- the whole picture: lungs, airways, both windows, the artery and the vein */
    function lungs(c, o){
      var g = G, R = g.room, H2 = [o.L, o.R], still = K.reduced(), bre = still ? 0.5 : (1 + Math.sin(clock * PACE)) / 2, r = g.r, cx0 = g.cx, k, T0 = clock;
      var full = function(h){ return clamp(h.V / X.B.VA / 0.5, 0, 1.3); };
      c.save(); c.beginPath(); c.rect(R.x, R.y, R.w, R.h); c.clip();
      H2.forEach(function(h, i){ var a = lungArt(i), s1 = 1 + 0.022 * bre * full(h); c.save(); c.translate(a.hx, a.hy); c.scale(s1, s1); c.drawImage(a.v, a.x - a.hx - a.w / 2, a.y - a.hy - a.h / 2, a.w, a.h); c.restore(); });
      // the artery: one stub from the body, a branch to each half
      var n0 = g.net[0], sw = r * 0.15;
      H2.forEach(function(h, i){ var n = g.net[i], w = sw * (0.55 + 0.75 * Math.sqrt(h.Qf / X.B.Q)); n.w = w; line(c, n.art, w + 4, '#2A3A66'); });
      line(c, [[cx0, n0.stubY], [cx0, n0.y - r * 0.14]], sw * 1.35 + 4, '#2A3A66', 'butt');
      H2.forEach(function(h, i){ line(c, g.net[i].art, g.net[i].w, h.dead ? '#55669C' : vessel(X.B.SvO2)); });
      line(c, [[cx0, n0.stubY], [cx0, n0.y - r * 0.14]], sw * 1.35, vessel(X.B.SvO2), 'butt');
      // the vein from each half, colored by what it carries, and the trunk where they mix
      H2.forEach(function(h, i){ var n = g.net[i], w = sw * (0.5 + 0.85 * Math.sqrt(h.Qf / X.B.Q)); line(c, n.vein, w + 4, h.dead ? 'rgba(90,40,52,.7)' : '#5E1826'); line(c, n.vein, h.dead ? w * 0.6 : w, h.dead ? '#8E6A6E' : vessel(h.S)); });
      var tw = n0.tw * 2.1, ty = n0.jy, te = n0.end + 8, grad = function(S1){ var q = c.createLinearGradient(0, ty, 0, te); q.addColorStop(0, vessel(S1)); q.addColorStop(0.25, vessel(S1)); q.addColorStop(0.7, vessel(o.S)); q.addColorStop(1, vessel(o.S)); return q; };
      B.rr(c, cx0 - tw / 2 - 2, ty - 2, tw + 4, te - ty + 12, tw * 0.4); c.fillStyle = '#5E1826'; c.fill(); c.save(); B.rr(c, cx0 - tw / 2, ty, tw, te - ty + 10, tw * 0.36); c.clip();
      var split2 = cx0 - tw / 2 + tw * clamp(o.L.Qf / X.B.Q, 0, 1); c.fillStyle = grad(o.L.dead ? o.R.S : o.L.S); c.fillRect(cx0 - tw / 2, ty, split2 - cx0 + tw / 2, te - ty + 10); c.fillStyle = grad(o.R.dead ? o.L.S : o.R.S); c.fillRect(split2, ty, cx0 + tw / 2 - split2, te - ty + 10); c.restore();
      H2.forEach(function(h, i){ windowOn(c, h, g.net[i], i, bre * full(h)); });
      // the cut end of the artery
      dot(c, cx0, n0.stubY, sw * 0.68 + 2, sw * 0.3 + 1, '#2A3A66'); dot(c, cx0, n0.stubY, sw * 0.68, sw * 0.28, '#3D5290');
      // the red cells: where a half gets twice the blood, twice the cells go by
      H2.forEach(function(h, i){ if(h.dead) return; var n = g.net[i], sh = h.Qf / X.B.Q;
        n.lanes.forEach(function(L, m){ for(var j = 0; j < L.n; j++){ if((j * 0.618034 + 0.31 * m + 0.17 * i) % 1 >= sh) continue; var d = ((still ? 0.4 * L.all / L.n : T0 * r * 0.2) + j * L.all / L.n) % L.all, p = B.at(L, d), Sv;
          if(d < L.a) Sv = X.B.SvO2; else if(d < L.b) Sv = along(h, (d - L.a) / (L.b - L.a), m); else if(d < L.j) Sv = h.S; else Sv = mix(h.S, o.S, clamp((d - L.j) / Math.max(1, (L.all - L.j) * 0.6), 0, 1));
          B.cell(c, p[0], p[1], g.cell, cellTone(Sv)); } }); });
      airways(c, H2, bre);
      if(!S.q) line(c, [[g.rail2[0], g.rail2[1]], [g.rail2[2], g.rail2[3]]], 4, 'rgba(255,246,230,.28)');       // the quiet knob's rail
      // a clot where the blood is stopped
      H2.forEach(function(h, i){ if(!h.dead) return; var n = g.net[i], p = B.at(B.long(n.art.slice()), n.art.all ? 0 : B.long(n.art.slice()).all * 0.62), q = r * 0.1, j; for(j = 0; j < 9; j++) dot(c, p[0] + (rnd(j, 7) - 0.5) * q * 1.7, p[1] + (rnd(j, 8) - 0.5) * q * 1.3, q * (0.5 + 0.35 * rnd(j, 9)), null, j % 2 ? '#7A1420' : '#5A0D18'); for(j = 0; j < 5; j++) line(c, [[p[0] - q, p[1] + (rnd(j, 3) - 0.5) * q * 1.6], [p[0] + q, p[1] + (rnd(j, 4) - 0.5) * q * 1.6]], 1.1, 'rgba(255,206,190,.6)'); });
      c.restore();
      // words
      var px = g.pill; txt(c, S.st.o2 && !S.free ? 'pure oxygen in' : 'room air in', cx0 + n0.aw * 0.5 + 12, R.y + (g.ph ? 44 : 20), g.ph ? 11 : 13, '#E6F3FC', 'left', 800);
      if(!g.ph) { txt(c, 'blood from', cx0, n0.stubY + sw * 0.3 + 14, 12, '#CFDCFF', 'center', 800); txt(c, 'the body', cx0, n0.stubY + sw * 0.3 + 28, 12, '#CFDCFF', 'center', 800); }
      H2.forEach(function(h, i){ var x = g.lens[i][0], side = i ? 'Right' : 'Left', lab = h.dead ? 'no blood' : h.r < 0.001 ? 'no air' : 'V/Q ' + X.num(h.r, h.r < 1 ? 2 : 1);
        B.pill(c, side + ' half: ' + lab, x, g.vqLab, px, '#102030', '#E2ECF5', 'center', font);
        B.pill(c, h.dead ? 'sends nothing on' : 'leaves with ' + X.num(h.C, 1) + ' mL/dL', x, g.outLab, px, '#2A1210', h.dead ? '#E9D9D4' : '#FFD9CE', 'center', font); });
      B.pill(c, g.slim ? 'Arterial: PO\u2082 ' + X.num(o.PO2) + ', ' + X.num(o.S * 100) + '%, ' + X.num(o.C, 1) + ' mL/dL' : 'Arterial blood, mixed: PO\u2082 ' + X.num(o.PO2) + ' mmHg, ' + X.num(o.S * 100) + '% full, ' + X.num(o.C, 1) + ' mL/dL', cx0, g.art, g.ph ? 11 : 13, '#2A1736', '#F9D3E4', 'center', font);
    }
    /* ---- the airways: a windpipe with its rings, a bronchus to each half, open as wide as that half is aired */
    function airways(c, H2, bre){
      var g = G, n0 = g.net[0], w = n0.aw, tr = [[g.cx, g.room.y - 6], n0.carina], i, still = K.reduced(), cut = function(P){ return P; };
      var open = H2.map(function(h){ var v = h.V / X.B.VA; return v < 0.02 ? 0 : (w - 6) * Math.sqrt(v / 0.95); });
      line(c, tr, w * 1.2 + 4, '#7C5A55'); g.net.forEach(function(n){ line(c, cut(n.air), w + 3, '#7C5A55'); });
      line(c, tr, w * 1.2, '#F6E9D8'); g.net.forEach(function(n){ line(c, n.air, w, '#F6E9D8'); });
      // the rings of cartilage show at the edges
      g.net.forEach(function(n){ var P = n.air, step = w * 0.36, d; for(d = step; d < P.all * 0.74; d += step){ var a = B.at(P, d - 1), b = B.at(P, d + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / l * w * 0.5, uy = (b[0] - a[0]) / l * w * 0.5; line(c, [[a[0] - ux, a[1] - uy], [a[0] + ux, a[1] + uy]], w * 0.13, '#D2BFA8', 'butt'); } });
      for(i = g.room.y + 4; i < n0.carina[1] - 4; i += w * 0.36) line(c, [[g.cx - w * 0.6, i], [g.cx + w * 0.6, i]], w * 0.13, '#D2BFA8', 'butt');
      // the lining swells into the airway where it is narrowed
      g.net.forEach(function(n){ line(c, n.air, w - 6, '#E08F8A'); }); line(c, tr, w * 1.2 - 5, '#E08F8A');
      line(c, tr, w * 1.2 - 8, '#D9EFFC'); g.net.forEach(function(n, j){ if(open[j] > 0) line(c, n.air, open[j], '#D9EFFC'); });
      // oxygen on its way down, moving only while the lungs fill
      var q = Math.max(1.9, g.r * 0.021), run2 = still ? 0.2 : airIn * 0.42;
      g.net.forEach(function(n, j){ var v = H2[j].V / X.B.VA, P = n.air, N = 14, m = 0; for(m = 0; m < N; m++){ if((m * 0.618034 + 0.1) % 1 >= v * (S.st.o2 && !S.free ? 1.6 : 0.95)) continue; var u = (run2 + m / N) % 1, p = B.at(P, u * P.all), jt = (rnd(m, 5) - 0.5) * Math.max(0, open[j] - q * 4); o2(c, p[0] + jt * 0.5, p[1] + jt * 0.6, q); }
        if(open[j] > 0) return;
        // a plug of mucus
        var z = B.at(P, P.all * 0.52), s1 = w * 0.62; c.save(); c.translate(z[0], z[1]); for(m = 0; m < 8; m++) dot(c, (rnd(m, 1) - 0.5) * s1 * 1.9, (rnd(m, 2) - 0.5) * s1 * 0.9, s1 * (0.42 + 0.2 * rnd(m, 3)), null, '#8F8A3C'); for(m = 0; m < 8; m++) dot(c, (rnd(m, 1) - 0.5) * s1 * 1.9, (rnd(m, 2) - 0.5) * s1 * 0.9 - 1, s1 * (0.34 + 0.18 * rnd(m, 3)), null, m % 2 ? '#C9C46A' : '#DAD58A'); for(m = 0; m < 5; m++) dot(c, (rnd(m, 4) - 0.5) * s1 * 1.6, (rnd(m, 6) - 0.6) * s1 * 0.7, s1 * 0.09, null, 'rgba(255,255,240,.85)'); c.restore();
        var low = !S.q && !g.ph && z[1] < g.room.y + 92 && z[0] < g.room.x + 236;           // under the two gas buttons there is no room above it
        B.pill(c, 'shut', low ? z[0] + w * 1.5 : z[0], low ? z[1] + w * 0.75 : z[1] - w * 0.62 - (g.ph ? 9 : 13), g.ph ? 10.5 : 12, '#2B2A10', '#EFE9A8', 'center', font); });
    }
    /* ---- the oxygen curve, with the two halves and the mixture on it */
    function curve(c, o){
      var g = G, R = g.curve, px = g.ph ? 10.5 : 12, pad = { l: g.ph ? 38 : 46, r: g.ph ? 20 : 24, t: g.ph ? 28 : 36, b: g.ph ? 22 : 28 }, i;
      c.fillStyle = '#FFFDF6'; B.rr(c, R.x, R.y, R.w, R.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b, TOP = 160;
      var PX = function(p){ return mix(x0, x1, clamp(p / TOP, 0, 1)); }, PY = function(S2){ return mix(y1, y0, clamp(S2, 0, 1)); };
      txt(c, g.curve.w < 400 ? 'Oxygen curve: % full against PO\u2082, mmHg' : 'The oxygen curve: % full against PO\u2082, mmHg', R.x + 12, R.y + (g.ph ? 13 : 17), g.ph ? 11.5 : 13.5, '#4A3A1C', 'left');
      [0, 25, 50, 75, 100].forEach(function(v){ var y = PY(v / 100); line(c, [[x0, y], [x1, y]], 1, 'rgba(120,100,60,.16)'); txt(c, v + '%', x0 - 6, y, px, '#5B4A28', 'right', 800); });
      [0, 40, 80, 120, 160].forEach(function(p){ txt(c, p === 160 ? '160+' : String(p), PX(p), y1 + (g.ph ? 11 : 14), px, '#5B4A28', 'center', 800); });
      var pts = []; for(i = 1; i <= 160; i += 2) pts.push([PX(i), PY(X.sat(i))]); line(c, pts, 3, '#8A5B2E');
      var L = o.L, R2 = o.R, good = L.C >= R2.C ? L : R2, bad = L.C >= R2.C ? R2 : L, gs = L.C >= R2.C ? 'left' : 'right', M2 = [], used = [];
      var onlyOne = (L.dead || R2.dead) || Math.abs(L.PO2 - R2.PO2) < 1.5;        // one half has no blood, or the two are the same: one point, named for what it is
      if(onlyOne) M2.push([o.PO2, o.S, PLUM, PLUMT, L.dead || R2.dead ? 'all the blood, from one half' : R.w < 400 && g.wide ? 'both halves, mixed' : 'both halves and the mixture']);
      else { M2.push([bad.PO2, bad.S, '#B98A1E', '#6E5210', 'the ' + (gs === 'left' ? 'right' : 'left') + ' half'], [o.PO2, o.S, PLUM, PLUMT, 'the mixture'], [good.PO2, good.S, GOOD, GOOD, 'the ' + gs + ' half']); }
      // below and to the right of a rising curve is always free: each name hangs there from its point, clear of the names before it
      M2.forEach(function(m){ var x = PX(Math.min(m[0], TOP)), y = PY(m[1]), w = B.wid(c, m[4], px, font), tx = clamp(x + 10, x0 + 4, x1 - w - (m[0] > TOP ? 14 : 0)), ty = y + (g.ph ? 17 : 24), h = px + 4;
        for(i = 0; i < 9; i++){ if(!used.some(function(u){ return tx < u[0] + u[2] + 5 && tx + w + 5 > u[0] && Math.abs(ty - u[1]) < h; })) break; ty += 5; } used.push([tx, ty, w]); m.t = [x, y, tx, ty, w]; });
      M2.forEach(function(m){ var q = m.t, ex = clamp(q[0], q[2] + 3, q[2] + q[4] - 3); line(c, [[q[0], q[1]], [ex, q[3] - px * 0.62]], 1.4, m[2]); });
      M2.forEach(function(m){ var q = m.t; B.rr(c, q[2] - 3, q[3] - px * 0.62, q[4] + 6, px * 1.24, 4); c.fillStyle = 'rgba(255,253,246,.92)'; c.fill(); txt(c, m[4], q[2], q[3] + 0.5, px, m[3], 'left');
        if(m[0] > TOP){ c.beginPath(); c.moveTo(q[0] + 9, q[1]); c.lineTo(q[0] - 4, q[1] - 7); c.lineTo(q[0] - 4, q[1] + 7); c.closePath(); c.fillStyle = m[2]; c.fill(); } else { dot(c, q[0], q[1], g.ph ? 6 : 7.5, null, '#FFFDF6'); dot(c, q[0], q[1], g.ph ? 4.8 : 6, null, m[2]); } });
      if(!onlyOne) txt(c, g.curve.w < 440 ? 'they mix by content, so it sits low' : 'they mix by content, so the mixture sits low', x1, y1 - (g.ph ? 8 : 12), px, '#6B5B3A', 'right', 700);
    }
    /* ---- what the mixture costs, on a wide screen */
    function split(c, o){
      var g = G, x = g.curve.x + 6, w = g.curve.w - 12, y = g.curve.y + g.curve.h + 40, h = 28;
      var ideal = o.ideal.C, lost = clamp((ideal - o.C) / Math.max(0.01, ideal - X.B.CvO2), 0, 1);
      txt(c, 'What the mixing costs', x, y - 14, 12.5, '#5B4A28', 'left');
      B.rr(c, x, y, w, h, 8); c.fillStyle = '#E9DCC2'; c.fill();
      c.save(); B.rr(c, x, y, w, h, 8); c.clip(); c.fillStyle = GOOD; c.fillRect(x, y, w * (1 - lost), h); c.fillStyle = '#B3124A'; c.fillRect(x + w * (1 - lost), y, w * lost, h); c.restore();
      if(w * (1 - lost) > 120) txt(c, X.num(o.C, 1) + ' mL/dL carried', x + 8, y + h / 2, 12, '#FFFFFF', 'left');
      if(w * lost > 104) txt(c, X.num(ideal - o.C, 1) + ' mL/dL lost', x + w - 8, y + h / 2, 12, '#FFFFFF', 'right'); else if(ideal - o.C > 0.05) txt(c, X.num(ideal - o.C, 1) + ' mL/dL lost', x + w, y - 14, 12, '#A3103F', 'right');
      txt(c, 'Matched, the same air and blood would carry ' + X.num(ideal, 1) + ' mL/dL at a PO\u2082 of ' + X.num(o.ideal.PO2) + ' mmHg.', x, y + h + 15, 12, '#6B5B3A', 'left', 700);
      txt(c, o.shunt > 0.005 ? 'Blood that leaves as if it had met no air: ' + X.num(o.shunt * 100) + '% of the output.' : 'No blood here leaves as if it had met no air.', x, y + h + 33, 12, '#6B5B3A', 'left', 700);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, t = target(), m = S.show || t;
      var o = { L: Object.assign({}, t.L, m.L), R: Object.assign({}, t.R, m.R), S: m.S, PO2: m.PO2, C: m.C, PCO2: t.PCO2, ideal: t.ideal, shunt: t.shunt };
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      lungs(c, o);
      var qx = g.room.x + (g.ph ? 8 : 14), qy = g.room.y + (g.ph ? 18 : 22);
      if(S.q && S.q.done && S.free) B.pill(c, 'The picture: this problem\u2019s lung', qx, qy, g.pill, '#2A1736', '#F0CBE0', 'left', font);
      else if(S.q) B.pill(c, 'The picture: your own case', qx, qy, g.pill, '#102030', '#D8E3EE', 'left', font);
      curve(c, o); if(g.wide && g.curve.w > 440 && g.curve.y + g.curve.h + 106 < g.H) split(c, o);
    }

    /* ---- words */
    function words(){
      var t = target();
      cv.setAttribute('aria-label', 'Two alveolar sacs of one invented lung, each with its own airway and capillary, and the vein where the two streams meet. ' +
        'The left half: ' + (t.L.dead ? 'no blood' : 'ventilation perfusion ratio ' + X.num(t.L.r, 2) + ', leaving with ' + X.num(t.L.C, 1) + ' milliliters per deciliter') + '. The right half: ' + (t.R.dead ? 'no blood' : 'ratio ' + X.num(t.R.r, 2) + ', leaving with ' + X.num(t.R.C, 1)) + '. Arterial PO2 ' + X.num(t.PO2) + ' millimeters of mercury, saturation ' + X.num(t.S * 100) + ' per cent.');
      if(S.q) return; cause.say(X.says(S.st, S.free ? null : { o: S.show || t, moving: moving() })); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-lm', text: vis() < 660 ? 'Drag to shut' : 'Drag to shut this airway', side: 'right', at: function(){ if(!G) return [40, 40]; return [mix(G.rail[0], G.rail[2], S.st.v / 0.95), G.rail[1]]; } });
    var tour = K.tour({ key: 'hph-lm', label: 'Show me how', steps: [
      { id: 'air', text: 'Drag the air knob down: the left airway narrows and its blood leaves darker.', target: function(){ return air.el.querySelector('.tk2-knob'); } },
      { id: 'gas', text: 'Try pure oxygen. It fills the half that still gets air, and nothing else.', target: function(){ return gases; } },
      { id: 'blood', text: 'The quiet knob moves the blood instead: all of it to one half is a clot in the other.', target: function(){ return flow.el.querySelector('.tk2-knob'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'lm-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = X.blood(S.st), L = o.L, R = o.R;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'Left half', 'Right half', 'Mixed', 'If matched'],
        [['V/Q', L.dead ? 'no blood' : X.num(L.r, 2), R.dead ? 'no blood' : X.num(R.r, 2), '', X.num(X.B.VA / X.B.Q, 2)],
         ['Alveolar PO\u2082, mmHg', X.num(L.PO2), X.num(R.PO2), '', X.num(o.ideal.PO2)],
         ['Oxygen content, mL/dL', L.dead ? '\u2014' : X.num(L.C, 1), R.dead ? '\u2014' : X.num(R.C, 1), X.num(o.C, 1), X.num(o.ideal.C, 1)],
         ['Saturation, %', L.dead ? '\u2014' : X.num(L.S * 100), R.dead ? '\u2014' : X.num(R.S * 100), X.num(o.S * 100), X.num(o.ideal.S * 100)],
         ['PO\u2082 in the blood, mmHg', L.dead ? '\u2014' : X.num(L.PO2), R.dead ? '\u2014' : X.num(R.PO2), X.num(o.PO2), X.num(o.ideal.PO2)]], 'This lung, half by half')) + '<h3 class="ls-title-l">The picture</h3><p>Each blue pair of balls in an air sac stands for 10 mmHg of oxygen there. Twice the red cells pass a half that gets twice the blood. The sacs are drawn far larger than life beside the lungs.</p>' + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.free = null; S.show = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'lm-form'), msg = el('div', 'lm-msg'), sol = el('ol', 'lm-sol'), act = el('div', 'lm-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'lm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lm-op', '<input type="radio" name="lm-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'lm-num', '<span class="lm-l">' + p.lab + '</span><span class="lm-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri lm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.unit === '%' ? 0 : 1) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === '%' ? 0 : 1); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'lm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.st) S.free = p.st;
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.free = null; S.show = null; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'lm-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__lm = { S: S, G: function(){ return G; }, now: function(){ return target(); }, set: function(o){ S.st = X.state(o); EX = S.st; S.free = null; S.show = null; restart(); }, settle: function(){ S.show = null; ease(); words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
