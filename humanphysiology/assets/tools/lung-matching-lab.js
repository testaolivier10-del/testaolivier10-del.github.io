/* Lung Matching Lab (humanphysiology/tools/lung-matching-lab.html): docs/tools-v2-lung-matching-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: blood from well aired and poorly aired alveoli mixes by oxygen CONTENT, so a good half cannot make up for a bad one.

   Two alveolar sacs side by side, each with its own bronchus and its own capillary. Air runs down each bronchus as fast as that half is
   ventilated; red cells arrive dark from the pulmonary artery, take up oxygen as they pass their sac, and the two streams meet in one vein,
   where the mixture takes its own colour. Beside it the oxygen curve carries three points: the good half, the poor half and the mixture.
   Every number is from HphMath.lungMatchingLab. Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js). */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.lungMatchingLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'lung-matching-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', AIR = '#9FD2F2', WALL = '#F0B9B4', BLOOD = '#C8332F', PLUM = '#C9457B', GOOD = '#1D6B4F';
  function cellTone(S){ return clamp((S - 0.70) / 0.29, 0, 1); }                     // how bright a red cell is drawn, from its saturation

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, free: null, show: null }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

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
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt; ease(); paint();
      if(seen && !document.hidden && (!K.reduced() || moving())) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 560 : 540) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000, g = { W: W, H: H, ph: ph, wide: wide };
      if(wide){ var px = Math.round(W * 0.37); g.pw = px; g.curve = { x: W - px + 18, y: 46, w: px - 36, h: Math.min(300, H * 0.54) }; g.room = { x: 0, y: 0, w: W - px, h: H - 56 }; }
      else { g.pw = 0; g.curve = { x: 10, y: H - (ph ? 180 : 196), w: W - 20, h: ph ? 146 : 160 }; g.room = { x: 0, y: 0, w: W, h: g.curve.y - 52 }; }
      var R = g.room, at = function(f){ return R.y + R.h * f; };
      g.k = Math.min(R.w / 640, R.h / 430);
      g.sac = [[R.x + R.w * 0.29, at(ph ? 0.44 : 0.40)], [R.x + R.w * 0.71, at(ph ? 0.44 : 0.40)]];            // the two alveolar units
      g.rad = Math.min(R.w * 0.115, R.h * 0.17);
      g.trach = at(ph ? 0.08 : 0.055); g.vqLab = at(ph ? 0.225 : 0.145); g.outLab = at(ph ? 0.68 : 0.70); g.vein = at(ph ? 0.79 : 0.80); g.artLab = at(ph ? 0.90 : 0.93);
      var ry = Math.min(R.y + R.h + (ph ? 22 : 26), H - 20);
      g.rail = [R.x + 26, ry, R.x + R.w * 0.5 - 14, ry];                                // the air knob on the left, the blood knob on the right
      g.rail2 = [R.x + R.w * 0.5 + 14, ry, R.x + R.w - 26, ry];
      G = g; bg = null;
      air.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up'); flow.place([g.rail2[0], g.rail2[1], g.rail2[2], g.rail2[3]], 'up');
      gases.style.left = (R.x + (ph ? 6 : 12)) + 'px'; gases.style.top = (R.y + (ph ? 6 : 10)) + 'px';
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2B3C4C', '#1B2B3A', '#13212D']); c.fillRect(0, 0, W, H);
      var r = g.room;
      c.save(); c.beginPath(); c.ellipse(r.x + r.w / 2, r.y + r.h * 0.46, r.w * 0.46, r.h * 0.44, 0, 0, 2 * PI); c.fillStyle = 'rgba(240,185,180,.09)'; c.fill(); c.clip();
      for(i = -5; i <= 5; i++){ c.beginPath(); c.moveTo(r.x, r.y + r.h * 0.46 + i * r.h / 11); c.quadraticCurveTo(r.x + r.w / 2, r.y + r.h * 0.46 + i * r.h / 11 + 12, r.x + r.w, r.y + r.h * 0.46 + i * r.h / 11); c.lineWidth = 4; c.strokeStyle = 'rgba(255,240,230,.05)'; c.stroke(); }
      c.restore();
      if(g.wide){ c.fillStyle = B.lin(c, g.curve.x - 18, 0, W, 0, ['#EFE4D0', '#F8F0E1']); c.fillRect(g.curve.x - 18, 0, W - g.curve.x + 18, H); c.fillStyle = '#8C6F52'; c.fillRect(g.curve.x - 18, 0, 5, H); }
      return v;
    }
    /* ---- one half: its bronchus, its sac and its capillary */
    function unit(c, o, side){
      var g = G, p = g.sac[side], x = p[0], y = p[1], R = g.rad, k = g.k, hid = false;
      var vShare = o.V / X.B.VA, qShare = o.Qf / X.B.Q, rich = clamp((o.PO2 - 40) / 110, 0, 1), dead = o.dead;
      // the bronchus from the windpipe, as wide as this half is aired
      var bx = g.room.x + g.room.w / 2, by = g.trach, w = (4 + 26 * vShare) * 1;
      var path = B.smooth([[bx, by], [mix(bx, x, 0.55), by + (y - by) * 0.35], [x, y - R * 0.95]]);
      line(c, path, w + 5, '#8E8070'); line(c, path, w, vShare < 0.02 ? '#6E6256' : '#F2E7D6');
      if(vShare < 0.02){ var mp = B.at(B.long(path), B.long(path).all * 0.55); dot(c, mp[0], mp[1], 11 * k, 9 * k, '#9C8F62'); c.lineWidth = 2; c.strokeStyle = '#6B6040'; c.stroke(); txt(c, 'shut', mp[0], mp[1] - 18 * k, g.ph ? 9.5 : 10.5, '#E8D8A8', 'center', 800); }
      else { var P = B.long(path), n = 4; for(var i = 0; i < n; i++){ var u = K.reduced() ? (i + 0.5) / n : ((clock * (0.25 + vShare * 0.9) + i / n) % 1); var q = B.at(P, u * P.all); dot(c, q[0], q[1], (2.6 + 2 * vShare) * k * 1.6, null, S.st.o2 ? '#BFE9FF' : AIR); } }
      // the sac: a cluster of alveoli, tinted by the oxygen in it
      var tint = ['#60707E', '#9FC3D9', '#DFF2FF'], col = rich < 0.5 ? B.mix ? null : null : null;
      var r1 = Math.round(mix(96, 223, rich)), g1 = Math.round(mix(112, 240, rich)), b1 = Math.round(mix(126, 255, rich));
      [[0, 0, 1], [-0.62, -0.42, 0.62], [0.62, -0.42, 0.62], [-0.58, 0.5, 0.56], [0.58, 0.5, 0.56]].forEach(function(q, i){
        var br = (K.reduced() || vShare < 0.02) ? 0 : Math.sin(clock * (0.5 + vShare * 1.6) * 2 * PI + i) * 0.03 * vShare;
        dot(c, x + q[0] * R, y + q[1] * R, R * q[2] * (1 + br), R * q[2] * (1 + br), 'rgb(' + r1 + ',' + g1 + ',' + b1 + ')');
        c.lineWidth = 2.4; c.strokeStyle = WALL; c.stroke();
      });
      dot(c, x - R * 0.3, y - R * 0.34, R * 0.2, R * 0.13, 'rgba(255,255,255,.35)');
      // the capillary around the sac, and the red cells in it
      var inx = x + (side ? 1 : -1) * R * 1.65, outx = x + (side ? -1 : 1) * R * 0.1;
      var cap = B.long(B.smooth([[inx, g.vein - 6], [x + (side ? 1 : -1) * R * 1.5, y + R * 0.5], [x + (side ? 1 : -1) * R * 1.25, y - R * 0.6], [x, y - R * 1.25], [x + (side ? -1 : 1) * R * 1.25, y - R * 0.6], [x + (side ? -1 : 1) * R * 1.45, y + R * 0.6], [x + (side ? -1 : 1) * R * 1.5, g.outLab - 12]]));
      if(!dead){ B.tube(c, cap, 8.5 * k, '#5E1418', '#8E2A28');
        var N = Math.max(3, Math.round(4 + qShare * 9));
        for(var j = 0; j < N; j++){
          var u2 = K.reduced() ? (j + 0.5) / N : ((clock * (0.06 + qShare * 0.22) + j / N) % 1), pt = B.at(cap, u2 * cap.all);
          var t2 = clamp((u2 - 0.22) / 0.45, 0, 1), Sv = mix(X.B.SvO2, o.S, t2 * t2 * (3 - 2 * t2));
          B.cell(c, pt[0], pt[1], 6.2 * k, cellTone(Sv));
        }
      } else { c.setLineDash([6, 5]); line(c, cap, 3, 'rgba(226,236,245,.45)'); c.setLineDash([]); txt(c, 'no blood', x, y + R * 1.5, g.ph ? 10 : 11.5, '#E2ECF5', 'center', 800); }
      // what this half is and what it sends on
      var lab = dead ? 'no blood' : o.r < 0.001 ? 'no air' : 'V/Q ' + X.num(o.r, o.r < 1 ? 2 : 1);
      B.pill(c, (side ? 'Right' : 'Left') + ' half, ' + lab, clamp(x, g.room.x + 78, g.room.x + g.room.w - 78), g.vqLab, g.ph ? 10 : 11.5, '#102030', '#D8E3EE', 'center', font);
      if(!dead) B.pill(c, 'leaves with ' + X.num(o.C, 1) + ' mL/dL', clamp(x + (side ? 1 : -1) * R * 0.2, g.room.x + 74, g.room.x + g.room.w - 74), g.outLab, g.ph ? 10 : 11.5, '#2A1210', '#FFD2C6', 'center', font);
    }
    /* ---- the artery below, the vein that takes both streams, and the mixture */
    function vessels(c, o){
      var g = G, k = g.k, y = g.vein, cxm = g.room.x + g.room.w / 2, i;
      var left = g.sac[0][0] - g.rad * 1.65, right = g.sac[1][0] + g.rad * 1.65;
      // the pulmonary artery coming up and splitting to the two halves
      line(c, B.smooth([[cxm, y + 26 * k], [mix(cxm, left, 0.6), y + 10 * k], [left, y - 4]]), 13 * k, '#3A4F7A');
      line(c, B.smooth([[cxm, y + 26 * k], [mix(cxm, right, 0.6), y + 10 * k], [right, y - 4]]), 13 * k, '#3A4F7A');
      // the vein that both halves drain into
      var vx0 = g.sac[0][0] + g.rad * 0.1, vx1 = g.sac[1][0] - g.rad * 0.1;
      var vein = B.long(B.smooth([[vx0, g.outLab + 10], [mix(vx0, cxm, 0.7), y - 6 * k], [cxm, y], [mix(vx1, cxm, 0.7), y - 6 * k], [vx1, g.outLab + 10]]));
      B.tube(c, vein, 9.5 * k, '#5E1418', '#8E2A28');
      for(i = 0; i < 8; i++){ var u = K.reduced() ? (i + 0.5) / 8 : ((clock * 0.13 + i / 8) % 1), p = B.at(vein, u * vein.all);
        var side = u < 0.45 ? 0 : u > 0.55 ? 1 : -1, Sv = side < 0 ? o.S : (side ? (o.R.dead ? o.L.S : o.R.S) : (o.L.dead ? o.R.S : o.L.S));
        B.cell(c, p[0], p[1], 6.4 * k, cellTone(Sv)); }
      B.pill(c, g.ph ? 'Arterial: PO\u2082 ' + X.num(o.PO2) + ', ' + X.num(o.S * 100) + '%, ' + X.num(o.C, 1) + ' mL/dL' : 'Arterial blood: PO\u2082 ' + X.num(o.PO2) + ' mmHg, ' + X.num(o.S * 100) + '% full, ' + X.num(o.C, 1) + ' mL/dL',
        clamp(cxm, g.room.x + (g.ph ? 110 : 150), g.room.x + g.room.w - (g.ph ? 110 : 150)), g.artLab, g.ph ? 10 : 12, '#2A1736', '#F7D6E6', 'center', font);
      if(!g.ph) txt(c, 'mixed venous blood in', cxm - g.room.w * 0.27, Math.min(y + 40 * k, g.room.y + g.room.h - 4), g.ph ? 9 : 10, 'rgba(190,208,230,.8)', 'center', 800);
    }
    /* ---- the oxygen curve, with the two halves and the mixture on it */
    function curve(c, o){
      var g = G, R = g.curve, pad = { l: g.ph ? 34 : 40, r: 14, t: g.ph ? 26 : 28, b: g.ph ? 22 : 24 }, i;
      c.fillStyle = g.wide ? '#FFFDF6' : 'rgba(255,253,246,.96)'; B.rr(c, R.x, R.y, R.w, R.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b, TOP = 160;
      var PX = function(p){ return mix(x0, x1, clamp(p / TOP, 0, 1)); }, PY = function(S2){ return mix(y1, y0, clamp(S2, 0, 1)); };
      txt(c, 'The oxygen curve: saturation against PO\u2082', (x0 + x1) / 2, R.y + (g.ph ? 13 : 14), g.ph ? 10.5 : 12, '#5B4A28', 'center');
      [0, 25, 50, 75, 100].forEach(function(v){ var y = PY(v / 100); line(c, [[x0, y], [x1, y]], 1, 'rgba(120,100,60,.14)'); txt(c, v + '%', x0 - 5, y, g.ph ? 9.5 : 10.5, '#6B5B3A', 'right', 800); });
      [0, 40, 80, 120, 160].forEach(function(p){ txt(c, p === 160 ? '160+' : String(p), PX(p), y1 + (g.ph ? 10 : 11), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800); });
      var pts = []; for(i = 1; i <= 160; i += 2) pts.push([PX(i), PY(X.sat(i))]); line(c, pts, 2.4, '#8A5B2E');
      var mark = function(p, S2, col, name, up){ var x = PX(Math.min(p, TOP)), y = PY(S2);
        if(p > TOP){ c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x - 5, y - 5); c.lineTo(x - 5, y + 5); c.closePath(); c.fillStyle = col; c.fill(); }
        else dot(c, x, y, 5.6, 5.6, col);
        if(name) txt(c, name, clamp(x, x0 + 34, x1 - 34), clamp(y + (up ? -13 : 17), y0 + 9, y1 - 22), g.ph ? 9 : 10, col, 'center', 800); };
      var L = o.L, R2 = o.R, good = L.C >= R2.C ? L : R2, bad = L.C >= R2.C ? R2 : L, gs = L.C >= R2.C ? 'left' : 'right';
      var onlyOne = (L.dead || R2.dead) || Math.abs(L.PO2 - R2.PO2) < 1.5;        // one half has no blood, or the two are the same: one point, named for what it is
      if(onlyOne){ mark(o.PO2, o.S, PLUM, L.dead || R2.dead ? 'all the blood, from one half' : 'both halves and the mixture', true); }
      else {
        if(!good.dead) mark(good.PO2, good.S, '#1D6B4F', 'the ' + gs + ' half', true);
        if(!bad.dead) mark(bad.PO2, bad.S, '#8A6A1F', 'the ' + (gs === 'left' ? 'right' : 'left') + ' half', false);
        mark(o.PO2, o.S, PLUM, 'the mixture', !(Math.abs(good.PO2 - o.PO2) < 18 && Math.abs(good.S - o.S) < 0.06));
      }
      txt(c, 'PO\u2082, mmHg', x1, y1 + (g.ph ? 21 : 23), g.ph ? 9 : 10, '#6B5B3A', 'right', 800);
      txt(c, 'they mix in content, so the mixture sits low', x1 - 4, y1 - 10, g.ph ? 9 : 10, '#8A7A58', 'right', 700);
    }
    /* ---- what the mixture costs, on a wide screen */
    function split(c, o){
      var g = G, x = g.curve.x + 6, w = g.curve.w - 12, y = g.curve.y + g.curve.h + 34, h = 26;
      var ideal = o.ideal.C, lost = clamp((ideal - o.C) / Math.max(0.01, ideal - X.B.CvO2), 0, 1);
      txt(c, 'What the mixing costs', x, y - 14, 12.5, '#5B4A28', 'left');
      B.rr(c, x, y, w, h, 8); c.fillStyle = '#E9DCC2'; c.fill();
      c.save(); B.rr(c, x, y, w, h, 8); c.clip(); c.fillStyle = GOOD; c.fillRect(x, y, w * (1 - lost), h); c.fillStyle = '#B3124A'; c.fillRect(x + w * (1 - lost), y, w * lost, h); c.restore();
      if(w * (1 - lost) > 120) txt(c, X.num(o.C, 1) + ' mL/dL carried', x + 8, y + h / 2, 12, '#FFFFFF', 'left');
      if(w * lost > 70) txt(c, X.num(ideal - o.C, 1) + ' mL/dL lost', x + w - 8, y + h / 2, 12, '#FFFFFF', 'right');
      txt(c, 'Matched, the same air and blood would carry ' + X.num(ideal, 1) + ' mL/dL at a PO\u2082 of ' + X.num(o.ideal.PO2) + ' mmHg.', x, y + h + 15, 12, '#6B5B3A', 'left', 700);
      txt(c, o.shunt > 0.005 ? 'Blood that leaves as if it had met no air: ' + X.num(o.shunt * 100) + '% of the output.' : 'No blood here leaves as if it had met no air.', x, y + h + 33, 12, '#6B5B3A', 'left', 700);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, t = target(), m = S.show || t;
      var o = { L: Object.assign({}, t.L, m.L), R: Object.assign({}, t.R, m.R), S: m.S, PO2: m.PO2, C: m.C, PCO2: t.PCO2, ideal: t.ideal, shunt: t.shunt };
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y, g.room.w, g.room.h); c.clip();
      // the windpipe at the top, then each half, then the vessels below
      var bx = g.room.x + g.room.w / 2;
      line(c, [[bx, g.room.y + 6], [bx, g.trach + 2]], 17 * g.k, '#C9BEAD'); line(c, [[bx, g.room.y + 6], [bx, g.trach + 2]], 12 * g.k, '#F2E7D6');
      txt(c, S.st.o2 ? 'pure oxygen in' : 'room air in', bx + 16 * g.k, g.room.y + 14, g.ph ? 9.5 : 10.5, 'rgba(199,224,243,.9)', 'left', 800);
      vessels(c, o); unit(c, o.L, 0); unit(c, o.R, 1);
      if(S.q && S.q.done && S.free) B.pill(c, 'The picture: this problem\u2019s lung', bx, g.room.y + 16, g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
      else if(S.q) B.pill(c, 'The picture: your own case', bx, g.room.y + 16, g.ph ? 10 : 11.5, '#102030', '#D8E3EE', 'center', font);
      c.restore();
      curve(c, o); if(g.wide) split(c, o);
    }

    /* ---- words */
    function words(){
      var t = target();
      cv.setAttribute('aria-label', 'Two alveolar sacs of one invented lung, each with its own airway and capillary, and the vein where the two streams meet. ' +
        'The left half: ' + (t.L.dead ? 'no blood' : 'ventilation perfusion ratio ' + X.num(t.L.r, 2) + ', leaving with ' + X.num(t.L.C, 1) + ' milliliters per deciliter') + '. The right half: ' + (t.R.dead ? 'no blood' : 'ratio ' + X.num(t.R.r, 2) + ', leaving with ' + X.num(t.R.C, 1)) + '. Arterial PO2 ' + X.num(t.PO2) + ' millimeters of mercury, saturation ' + X.num(t.S * 100) + ' per cent.');
      if(S.q) return; cause.say(X.says(S.st)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-lm', text: 'Drag to shut this airway', side: 'above', at: function(){ if(!G) return [40, 40]; var w = G.ph ? 118 : 130; return [clamp(mix(G.rail[0], G.rail[2], S.st.v / 0.95), G.room.x + w, G.room.x + G.room.w - w), G.rail[1] - 24]; } });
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
         ['PO\u2082 in the blood, mmHg', L.dead ? '\u2014' : X.num(L.PO2), R.dead ? '\u2014' : X.num(R.PO2), X.num(o.PO2), X.num(o.ideal.PO2)]], 'This lung, half by half')) + data.reference;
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
