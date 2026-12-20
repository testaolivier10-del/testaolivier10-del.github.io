/* Area and volume, tools v2 (docs/tools-v2-calc-area-volume-brief.md; the standard: docs/tools-v2-standard.md). On the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2. OWNED BY THIS TOOL ONLY.
   The model is ApCalcMath.areaVolume (calculus/assets/tools/math/area-volume.js); the Test yourself region is drawn
   with ApCalcPlot (calc-plot.js), its solid with this file's small canvas renderer (Solid; the Explore solid is
   Solid2, the same renderer drawn as wood). Math text is ApCalcTex.

   EXPLORE (free play, nothing graded, no side panel), three tabs on a woodworker's bench: the region is a board cut
   between the two curves on graph paper; the slice is one thin slat of it, its knob on the axis (the main control).
   1. Area: top minus bottom is the strip; Sweep across adds every strip (the area so far).
   2. Spin it: the region turned about an axis (a steel rod on the board: drag it, or switch horizontal or vertical);
      the slat becomes a disc or a washer in the solid beside the board (drag to turn it); Spin it turns 360 degrees.
   3. Cross sections: the slat is the base of a square, triangle or half disc slab; Build it stands every slab.
   The cause line is computed from the values as printed; "?" holds the setup step by step, the numbers and the keys.

   TEST YOURSELF (unchanged): ApCalcTools.drill, nine kinds (area in x, in y, with three crossings; squares;
   triangles and semicircles; discs about the axes and about other lines; washers about the axes and about other
   lines); records area-volume:<context>:<step>. The region is on the stage; each answered step draws itself on it
   (limits, radius), and the solid appears in 3D at the end. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot;
  if(!T || !M || !M.areaVolume || !P) return;
  var A = M.areaVolume, esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function tex(s, o){ return window.ApCalcTex ? window.ApCalcTex.render(s, o || {}) : esc(s); }
  function html(s){ return window.ApCalcTex ? window.ApCalcTex.html(s) : esc(s); }
  function r2(v){ return Math.round(v * 100) / 100; }
  function clean(v, d){ return String(+(+v).toFixed(d == null ? 2 : d)).replace('-', '−'); }
  function d3(v){ return T.F(v, 3); }
  function reduced(){ return T.reduced ? T.reduced() : false; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* ================================================== the 3D renderer */
  /* Solid(host): a canvas that draws a region's solid. set({ reg, setup, u })
     then draw(). Drag (or arrow keys) turns it; the view survives a redraw.
     The view starts (and Home goes back to it) with the region's plane facing
     you, a little from above, so the axis of rotation lies on screen the way it
     lies on the 2D graph: horizontal for y = k, vertical for x = h. A solid of
     known cross sections is seen more from above, so its base fills the panel.
     sweep(phi) draws a solid of revolution only from 0 to phi (radians): the
     region turned by phi, the surface it has swept, and the slice's washer
     growing with it; phi = 2π (the default) is the whole solid. */
  var TAU = 2 * Math.PI;
  function homeView(setup){ return setup && setup.kind === 'cross' ? [-0.5, 0.62] : [-0.32, 0.3]; }
  function Solid(host, o){
    o = o || {};
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), yaw = o.yaw != null ? o.yaw : -0.32, pitch = o.pitch != null ? o.pitch : 0.3, st = null, meshC = null, key = '', viewKey = '', phi = TAU;
    cv.className = 'av-canvas'; cv.setAttribute('tabindex', '0'); cv.setAttribute('role', 'img');
    host.appendChild(cv);
    var drag = null;
    cv.addEventListener('pointerdown', function(e){ drag = [e.clientX, e.clientY, yaw, pitch]; try{ cv.setPointerCapture(e.pointerId); }catch(err){} cv.classList.add('is-drag'); if(o.onTouch) o.onTouch(); });
    cv.addEventListener('pointermove', function(e){ if(!drag) return; if(!fast && meshS){ fast = true; meshC = meshS; } yaw = drag[2] + (e.clientX - drag[0]) * 0.011; pitch = Math.max(-1.35, Math.min(1.35, drag[3] + (e.clientY - drag[1]) * 0.011)); draw(); });
    function up(){ drag = null; cv.classList.remove('is-drag'); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function(e){
      var k = e.key, s = e.shiftKey ? 0.35 : 0.12;
      if(k === 'ArrowLeft') yaw -= s; else if(k === 'ArrowRight') yaw += s; else if(k === 'ArrowUp') pitch = Math.min(1.35, pitch + s); else if(k === 'ArrowDown') pitch = Math.max(-1.35, pitch - s);
      else if(k === 'Home'){ var hv = homeView(st && st.setup); yaw = hv[0]; pitch = hv[1]; } else return;
      e.preventDefault(); draw(); if(o.onTouch) o.onTouch();
    });
    function set(next, quick){
      st = next;
      var f2 = !!quick; if(f2 !== fast) fast = f2;
      var k2 = JSON.stringify([next.reg.id, next.reg.v, next.reg.f, next.reg.g, next.reg.a, next.reg.b, next.setup]);
      if(k2 !== key){
        key = k2; meshC = A.mesh(next.reg, next.setup, o.n || 56, o.m || 40);
        // each quad's angle about the axis (its middle), for the sweep
        if(next.setup.kind === 'rev'){ var ax = next.setup.axis; meshC.th = meshC.quads.map(function(q){ var a = 0, b = 0; q.p.forEach(function(p){ a += ax.dir === 'h' ? p[1] - ax.at : p[0] - ax.at; b += p[2]; }); var t = Math.atan2(b, a); return t < -1e-9 ? t + TAU : Math.max(0, t); }); }
      }
      // a new kind of solid (or a new axis direction) starts from its home view
      var vk = next.setup.kind + (next.setup.axis ? next.setup.axis.dir : '');
      if(vk !== viewKey){ viewKey = vk; if(o.yaw == null){ var hv = homeView(next.setup); yaw = hv[0]; pitch = hv[1]; } }
      draw();
    }
    // a mesh with each quad's position along the axis (u) and its angle about the axis (th), for the sweep and the build
    function build(next, n, m){
      var mc = A.mesh(next.reg, next.setup, n, m), ax = next.setup.axis, reg = next.reg;
      mc.u = mc.quads.map(function(q){ var s = 0; q.p.forEach(function(p){ s += reg.v === 'x' ? p[0] : p[1]; }); return s / 4; });
      if(next.setup.kind === 'rev') mc.th = mc.quads.map(function(q){ var a = 0, b = 0; q.p.forEach(function(p){ a += ax.dir === 'h' ? p[1] - ax.at : p[0] - ax.at; b += p[2]; }); var t = Math.atan2(b, a); return t < -1e-9 ? t + TAU : Math.max(0, t); });
      return mc;
    }
    function colors(){
      var dk = dark();
      return { solid: dk ? [235, 120, 155] : [176, 18, 58], inner: dk ? [107, 180, 232] : [0, 114, 178], cap: dk ? [245, 160, 185] : [196, 60, 95],
        cross: dk ? [242, 154, 92] : [213, 94, 0], region: dk ? 'rgba(245,144,172,0.42)' : 'rgba(176,18,58,0.24)', regionEdge: dk ? '#F590AC' : '#B0123A', slice: dk ? 'rgba(255,214,102,0.8)' : 'rgba(240,173,0,0.78)', sliceEdge: dk ? '#FFE08A' : '#7A5200',
        ink: dk ? '#ECECEC' : '#1E1E1E', faint: dk ? 'rgba(236,236,236,0.55)' : 'rgba(30,30,30,0.55)', axis: dk ? '#C3A3E0' : '#5B3A86', bg: dk ? '#1c1c1e' : '#ffffff' };
    }
    /* The scale that fits the solid (and the axis past its ends) in the
       canvas however it is turned left or right at the present tilt, so a
       long solid fills a wide canvas instead of a circle as tall as the
       canvas. Cached; it changes only with the tilt, the size or the solid. */
    var fitKey = '', fitSc = 1;
    function fit(c, lay, w, h, rad){
      var k = [key, w, h, Math.round(pitch * 50), lay].join('|');
      if(k === fitKey) return fitSc;
      var pts = [], qs = meshC.quads, cp = Math.cos(pitch), sp = Math.sin(pitch);
      for(var i = 0; i < qs.length; i += 2) pts.push(qs[i].p[0], qs[i].p[2]);
      if(st.setup.kind === 'rev'){
        var reg = st.reg, ax = st.setup.axis, e = (reg.b - reg.a) * 0.18;
        pts.push(ax.dir === 'h' ? [reg.a - e, ax.at, 0] : [ax.at, reg.a - e, 0], ax.dir === 'h' ? [reg.b + e, ax.at, 0] : [ax.at, reg.b + e, 0]);
      }
      var ex = 1e-6, ey = 1e-6;
      for(var j = 0; j < 16; j++){
        var a = Math.PI * j / 16, ca = Math.cos(a), sa = Math.sin(a);
        pts.forEach(function(p0){
          var p = lay ? [p0[0], p0[2], -p0[1]] : p0, x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
          var x1 = ca * x + sa * z, z1 = -sa * x + ca * z, y2 = cp * y - sp * z1;
          if(Math.abs(x1) > ex) ex = Math.abs(x1); if(Math.abs(y2) > ey) ey = Math.abs(y2);
        });
      }
      // a margin for the perspective (near parts look up to 1.25 times bigger) and the labels
      fitSc = Math.min(0.46 * w / ex, 0.42 * h / ey, Math.max(w, h) / rad) / 1.1;
      fitKey = k;
      return fitSc;
    }
    function draw(){
      if(!st) return;
      var w = Math.max(160, host.clientWidth || 320), h = Math.max(160, host.clientHeight || 280), dpr = Math.min(2, window.devicePixelRatio || 1);
      if(cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var C = colors(), reg = st.reg, setup = st.setup, qs = meshC.quads;
      // the box around the solid and the axis, for centering and scale
      var mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
      qs.forEach(function(q){ q.p.forEach(function(p){ for(var i = 0; i < 3; i++){ if(p[i] < mn[i]) mn[i] = p[i]; if(p[i] > mx[i]) mx[i] = p[i]; } }); });
      if(setup.kind === 'rev'){ if(setup.axis.dir === 'h'){ mn[1] = Math.min(mn[1], setup.axis.at); mx[1] = Math.max(mx[1], setup.axis.at); } else { mn[0] = Math.min(mn[0], setup.axis.at); mx[0] = Math.max(mx[0], setup.axis.at); } }
      // known cross sections stand on a base lying flat: the section height is up
      var lay = setup.kind === 'cross';
      if(lay){ var m0 = mn, m1 = mx; mn = [m0[0], m0[2], -m1[1]]; mx = [m1[0], m1[2], -m0[1]]; }
      var c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], rad = Math.max(1e-6, Math.sqrt(Math.pow(mx[0] - mn[0], 2) + Math.pow(mx[1] - mn[1], 2) + Math.pow(mx[2] - mn[2], 2)) / 2);
      var sc = fit(c, lay, w, h, rad), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), foc = 5 * rad;
      function view(p){
        if(lay) p = [p[0], p[2], -p[1]];
        var x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
        var x1 = cy * x + sy * z, z1 = -sy * x + cy * z;          // yaw about Y
        var y2 = cp * y - sp * z1, z2 = sp * y + cp * z1;          // pitch about X
        var k = foc / (foc - z2);                                   // a gentle perspective
        return [w / 2 + x1 * sc * k, h / 2 - y2 * sc * k, z2];
      }
      var L = [0.35, 0.55, 0.76], ln = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]); L = L.map(function(v){ return v / ln; });
      var polys = qs.map(function(q, qi){
        var v = q.p.map(view), z = (v[0][2] + v[1][2] + v[2][2] + v[3][2]) / 4;
        // normal in view space from two edges (a degenerate quad uses the next one)
        var a = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]], b = [v[3][0] - v[1][0], v[3][1] - v[1][1], v[3][2] - v[1][2]];
        var n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nl = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
        var lam = Math.abs((n[0] * L[0] - n[1] * L[1] + n[2] * L[2]) / nl);
        return { v: v, z: z, t: q.t, lam: lam, th: meshC.th ? meshC.th[qi] : 0 };
      }).sort(function(p, q){ return p.z - q.z; });
      var base = setup.kind === 'rev' ? C.solid : C.cross, part = setup.kind === 'rev' && phi < TAU - 1e-6;
      polys.forEach(function(p){
        if(part && !(p.th <= phi)) return;
        var col = p.t === 'in' ? C.inner : p.t === 'cap' ? C.cap : base, f = 0.3 + 0.7 * p.lam;
        var fill = 'rgba(' + Math.round(col[0] * f + 255 * (1 - f) * 0.18) + ',' + Math.round(col[1] * f + 255 * (1 - f) * 0.18) + ',' + Math.round(col[2] * f + 255 * (1 - f) * 0.18) + ',0.86)';
        ctx.beginPath(); ctx.moveTo(p.v[0][0], p.v[0][1]); for(var i = 1; i < 4; i++) ctx.lineTo(p.v[i][0], p.v[i][1]); ctx.closePath();
        ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = fill; ctx.lineWidth = 0.6; ctx.stroke();
      });
      // the region itself, in the plane Z = 0
      var outline = [], N = 80, i;
      for(i = 0; i <= N; i++){ var u = reg.a + (reg.b - reg.a) * i / N; outline.push(reg.v === 'x' ? [u, reg.F(u), 0] : [reg.F(u), u, 0]); }
      for(i = N; i >= 0; i--){ var u2 = reg.a + (reg.b - reg.a) * i / N; outline.push(reg.v === 'x' ? [u2, reg.Gf(u2), 0] : [reg.Gf(u2), u2, 0]); }
      ctx.beginPath(); outline.map(view).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = C.faint; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
      // while it is being revolved: the region itself, turned by phi about the axis, filled
      var turn = function(p){ return p; };
      if(part){
        var ka = setup.axis.at, cph = Math.cos(phi), sph = Math.sin(phi);
        turn = setup.axis.dir === 'h' ? function(p){ return [p[0], ka + (p[1] - ka) * cph, (p[1] - ka) * sph]; } : function(p){ return [ka + (p[0] - ka) * cph, p[1], (p[0] - ka) * sph]; };
        ctx.beginPath(); outline.map(function(p){ return view(turn(p)); }).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
        ctx.fillStyle = C.region; ctx.fill(); ctx.strokeStyle = C.regionEdge; ctx.lineWidth = 1.8; ctx.stroke();
      }
      // the axis of rotation, past both ends
      if(setup.kind === 'rev'){
        var ex = (reg.b - reg.a) * 0.18, A0 = setup.axis.dir === 'h' ? [reg.a - ex, setup.axis.at, 0] : [setup.axis.at, reg.a - ex, 0], A1 = setup.axis.dir === 'h' ? [reg.b + ex, setup.axis.at, 0] : [setup.axis.at, reg.b + ex, 0];
        var p0 = view(A0), p1 = view(A1);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.setLineDash([8, 5]); ctx.strokeStyle = C.axis; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
        label(p1, 'axis', C.axis, 6, -6);
      }
      // the highlighted slice
      if(st.u != null && part){
        // the slice on the turned region, and the part of its washer swept so far
        var q0 = A.radii(reg, setup.axis, st.u), kk = setup.axis.at, putS = reg.v === 'x' ? function(wv, zv){ return [st.u, wv, zv]; } : function(wv, zv){ return [wv, st.u, zv]; };
        if(phi > 0.02){
          var nA = Math.max(2, Math.ceil(phi / TAU * 64)), arcO = [], arcI = [];
          for(var ia = 0; ia <= nA; ia++){ var ta = phi * ia / nA; arcO.push(view(putS(kk + q0.R * Math.cos(ta), q0.R * Math.sin(ta)))); arcI.push(view(putS(kk + q0.r * Math.cos(ta), q0.r * Math.sin(ta)))); }
          ctx.beginPath(); arcO.concat(arcI.reverse()).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
          ctx.fillStyle = C.slice; ctx.fill(); ctx.strokeStyle = C.sliceEdge; ctx.lineWidth = 1.2; ctx.stroke();
        }
        var sb = view(turn(reg.v === 'x' ? [st.u, A.lo(reg, st.u), 0] : [A.lo(reg, st.u), st.u, 0])), stp = view(turn(reg.v === 'x' ? [st.u, A.hi(reg, st.u), 0] : [A.hi(reg, st.u), st.u, 0]));
        seg(sb, stp, C.sliceEdge, 4);
        if(phi > 0.02) label([w - 10, 20], 'Turned ' + Math.round(phi * 180 / Math.PI) + '° of 360°', C.ink, 0, 0, 'right');
      } else if(st.u != null){
        var sl = A.slice(reg, setup, st.u, 64);
        ctx.beginPath();
        sl.loops.forEach(function(lp){ lp.map(view).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); });
        ctx.fillStyle = C.slice; ctx.fill('evenodd'); ctx.strokeStyle = C.sliceEdge; ctx.lineWidth = 1.6; ctx.stroke();
        var put = reg.v === 'x' ? function(wv, zv){ return [st.u, wv, zv]; } : function(wv, zv){ return [wv, st.u, zv]; };
        if(setup.kind === 'rev'){
          var k = setup.axis.at, ctr = view(put(k, 0)), aR = 1.05, ar = 2.55;
          var pR = view(put(k + sl.R * Math.cos(aR), sl.R * Math.sin(aR)));
          seg(ctr, pR, C.ink, 2.2); label(pR, 'R = ' + clean(sl.R), C.ink, 6, -4);
          if(sl.r > 1e-6){ var pr = view(put(k + sl.r * Math.cos(ar), sl.r * Math.sin(ar))); seg(ctr, pr, C.ink, 2.2); label(pr, 'r = ' + clean(sl.r), C.ink, -6, -4, 'right'); }
          dot(ctr, C.ink);
        } else {
          var e0 = view(put(sl.bot, 0)), e1 = view(put(sl.top, 0));
          seg(e0, e1, C.ink, 2.4); label([(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], 's = ' + clean(sl.s), C.ink, 8, 14);
        }
      }
      if(o.onDraw) o.onDraw();
      function seg(p, q, col, wd){ ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.stroke(); }
      function dot(p, col){ ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      function label(p, t, col, dx, dy, align){
        ctx.font = '800 13px ' + (getComputedStyle(document.body).getPropertyValue('--font-ui') || 'system-ui');
        ctx.textAlign = align || 'left'; ctx.lineWidth = 4; ctx.strokeStyle = C.bg; ctx.lineJoin = 'round';
        var x = Math.max(4, Math.min(w - 4, p[0] + dx)), y = Math.max(14, Math.min(h - 4, p[1] + dy));
        ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y);
      }
    }
    return { el: cv, set: set, draw: draw, label: function(t){ cv.setAttribute('aria-label', t); }, sweep: function(v, quick){ phi = Math.max(0, Math.min(TAU, v)); var f2 = !!quick && phi < TAU - 1e-6; if(f2 !== fast){ fast = f2; meshC = fast ? meshS : meshF; } draw(); }, phi: function(){ return phi; } };
  }

  /* A draggable slice handle on the 2D plot (along u only). */
  function sliceHandle(svg, F, o){
    var g = document.createElementNS(NS, 'g'), u = o.u;
    g.setAttribute('class', 'av-handle'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'slider');
    g.innerHTML = '<circle class="av-hitc" r="22"/><circle class="av-halo" r="18"/><circle class="av-dot" r="8"/>';
    svg.appendChild(g);
    function pos(){ var w = o.at(u); return o.v === 'x' ? [F.sx(u), F.sy(w)] : [F.sx(w), F.sy(u)]; }
    function place(){ var p = pos(); g.setAttribute('transform', 'translate(' + r2(p[0]) + ' ' + r2(p[1]) + ')'); g.setAttribute('aria-valuenow', String(+u.toFixed(3))); g.setAttribute('aria-valuemin', String(+o.lo.toFixed(3))); g.setAttribute('aria-valuemax', String(+o.hi.toFixed(3))); g.setAttribute('aria-valuetext', o.label(u)); g.setAttribute('aria-label', 'The slice: ' + o.label(u)); }
    function set(v, fire){ u = Math.max(o.lo, Math.min(o.hi, v)); place(); if(fire) o.onMove(u); }
    var on = false;
    function local(e){ var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = svg.getScreenCTM(), q = m ? pt.matrixTransform(m.inverse()) : pt; return o.v === 'x' ? F.ix(q.x) : F.iy(q.y); }
    g.addEventListener('pointerdown', function(e){ on = true; try{ g.setPointerCapture(e.pointerId); }catch(err){} g.classList.add('is-drag'); e.preventDefault(); e.stopPropagation(); });
    g.addEventListener('pointermove', function(e){ if(on) set(local(e), true); });
    function up(){ on = false; g.classList.remove('is-drag'); if(o.onEnd) o.onEnd(u); }
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', function(e){
      var k = e.key, s = (o.hi - o.lo) / 50 * (e.shiftKey ? 5 : 1);
      if(k === 'ArrowRight' || k === 'ArrowUp') set(u + s, true); else if(k === 'ArrowLeft' || k === 'ArrowDown') set(u - s, true);
      else if(k === 'Home') set(o.lo, true); else if(k === 'End') set(o.hi, true); else return;
      e.preventDefault(); if(o.onEnd) o.onEnd(u);
    });
    place();
    return { el: g, set: set, get: function(){ return u; } };
  }
  /* The region's 2D picture: two curves, the shaded region, the axis, the
     strip at u with R and r (or s), as an SVG string over a spec. */
  function regionSvg(reg, F, o){
    var out = [], v = reg.v, pts = [], N = 160, i;
    for(i = 0; i <= N; i++){ var u = reg.a + (reg.b - reg.a) * i / N; pts.push(v === 'x' ? [F.sx(u), F.sy(reg.F(u))] : [F.sx(reg.F(u)), F.sy(u)]); }
    for(i = N; i >= 0; i--){ var u2 = reg.a + (reg.b - reg.a) * i / N; pts.push(v === 'x' ? [F.sx(u2), F.sy(reg.Gf(u2))] : [F.sx(reg.Gf(u2)), F.sy(u2)]); }
    out.push('<polygon class="av-region" points="' + pts.map(function(p){ return r2(p[0]) + ',' + r2(p[1]); }).join(' ') + '"/>');
    // the two curves across the whole view
    [['F', 'av-f', reg.ftex], ['Gf', 'av-g', reg.gtex]].forEach(function(c){
      var fn = reg[c[0]], lo = v === 'x' ? F.x[0] : F.y[0], hi = v === 'x' ? F.x[1] : F.y[1], d = '', pen = false;
      for(var j = 0; j <= 240; j++){
        var t = lo + (hi - lo) * j / 240, w = fn(t), ok = isFinite(w) && (v === 'x' ? w >= F.y[0] - 1 && w <= F.y[1] + 1 : w >= F.x[0] - 1 && w <= F.x[1] + 1);
        if(!ok){ pen = false; continue; }
        var p = v === 'x' ? [F.sx(t), F.sy(Math.max(F.y[0] - 1, Math.min(F.y[1] + 1, w)))] : [F.sx(w), F.sy(t)];
        d += (pen ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1]); pen = true;
      }
      out.push('<path class="av-curve ' + c[1] + '" d="' + d + '"/>');
    });
    // crossings
    [reg.a].concat(reg.cuts, [reg.b]).forEach(function(u){ var w = reg.F(u); if(Math.abs(w - reg.Gf(u)) < 1e-6){ var p = v === 'x' ? [F.sx(u), F.sy(w)] : [F.sx(w), F.sy(u)]; out.push('<circle class="av-cross" cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="4"/>'); } });
    if(o.axis){
      var ax = o.axis;
      // The axis of rotation: a wide halo under a dashed line, so it reads
      // apart from the x- or y-axis it may sit on, and a turning arrow at its end.
      var axl = ax.dir === 'h' ? 'x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '" y1="' + r2(F.sy(ax.at)) + '" y2="' + r2(F.sy(ax.at)) + '"' : 'y1="' + F.pad.t + '" y2="' + (F.h - F.pad.b) + '" x1="' + r2(F.sx(ax.at)) + '" x2="' + r2(F.sx(ax.at)) + '"';
      out.push('<line class="av-axis-halo" ' + axl + '/><line class="av-axis" ' + axl + '/>');
      var ex = ax.dir === 'h' ? F.w - F.pad.r - 14 : F.sx(ax.at), ey = ax.dir === 'h' ? F.sy(ax.at) : F.pad.t + 14;
      out.push(ax.dir === 'h' ? '<path class="av-turn-arrow" d="M' + r2(ex - 6) + ' ' + r2(ey - 11) + 'a7 11 0 1 0 12 0"/><path class="av-turn-head" d="M' + r2(ex + 6) + ' ' + r2(ey - 11) + 'l-1 -5 m1 5 l-5 1"/>'
        : '<path class="av-turn-arrow" d="M' + r2(ex - 11) + ' ' + r2(ey - 6) + 'a11 7 0 1 0 0 12"/><path class="av-turn-head" d="M' + r2(ex - 11) + ' ' + r2(ey + 6) + 'l5 1 m-5 -1 l1 5"/>');
      out.push('<text class="av-axlab" ' + (ax.dir === 'h' ? 'x="' + (F.pad.l + 6) + '" y="' + r2(F.sy(ax.at) - 8) + '"' : 'x="' + r2(F.sx(ax.at) + 8) + '" y="' + (F.pad.t + 36) + '"') + '>axis of rotation' + (ax.at ? (ax.dir === 'h' ? ': y = ' : ': x = ') + clean(ax.at) : ax.dir === 'h' ? ' (x-axis)' : ' (y-axis)') + '</text>');
    }
    return out.join('');
  }
  function stripSvg(reg, F, u, o){
    var v = reg.v, du = (reg.b - reg.a) / 40, top = A.hi(reg, u), bot = A.lo(reg, u), out = [];
    if(v === 'x') out.push('<rect class="av-strip" x="' + r2(F.sx(u - du / 2)) + '" y="' + r2(F.sy(top)) + '" width="' + r2(Math.max(3, F.sx(u + du / 2) - F.sx(u - du / 2))) + '" height="' + r2(Math.max(1, F.sy(bot) - F.sy(top))) + '"/>');
    else out.push('<rect class="av-strip" y="' + r2(F.sy(u + du / 2)) + '" x="' + r2(F.sx(bot)) + '" height="' + r2(Math.max(3, F.sy(u - du / 2) - F.sy(u + du / 2))) + '" width="' + r2(Math.max(1, F.sx(top) - F.sx(bot))) + '"/>');
    var P2 = function(w){ return v === 'x' ? [F.sx(u), F.sy(w)] : [F.sx(w), F.sy(u)]; };
    if(o.axis){
      var k = o.axis.at, q = A.radii(reg, o.axis, u), far = Math.abs(top - k) >= Math.abs(bot - k) ? top : bot, near = far === top ? bot : top;
      var p0 = P2(k), p1 = P2(far), p2 = P2(near), off = v === 'x' ? [14, 0] : [0, -14];
      out.push('<line class="av-R" x1="' + r2(p0[0] + off[0]) + '" y1="' + r2(p0[1] + off[1]) + '" x2="' + r2(p1[0] + off[0]) + '" y2="' + r2(p1[1] + off[1]) + '"/>');
      out.push('<text class="av-Rl" x="' + r2((p0[0] + p1[0]) / 2 + off[0] + (v === 'x' ? 6 : 0)) + '" y="' + r2((p0[1] + p1[1]) / 2 + off[1] + (v === 'x' ? 4 : -6)) + '">R</text>');
      if(q.r > 1e-6){ out.push('<line class="av-r" x1="' + r2(p0[0] - off[0]) + '" y1="' + r2(p0[1] - off[1]) + '" x2="' + r2(p2[0] - off[0]) + '" y2="' + r2(p2[1] - off[1]) + '"/>');
        out.push('<text class="av-rl" x="' + r2((p0[0] + p2[0]) / 2 - off[0] - (v === 'x' ? 6 : 0)) + '" y="' + r2((p0[1] + p2[1]) / 2 - off[1] + (v === 'x' ? 4 : 16)) + '" text-anchor="' + (v === 'x' ? 'end' : 'middle') + '">r</text>'); }
    } else if(o.cross){
      var a = P2(bot), b = P2(top);
      out.push('<text class="av-Rl" x="' + r2((a[0] + b[0]) / 2 + (v === 'x' ? 12 : 0)) + '" y="' + r2((a[1] + b[1]) / 2 + (v === 'x' ? 4 : -10)) + '">s</text>');
    }
    return out.join('');
  }
  function viewOf(reg, axis, base){
    var lo = reg.a, hi = reg.b, e = A.extent(reg), ylo = e[0], yhi = e[1];
    if(axis){ if(axis.dir === 'h'){ ylo = Math.min(ylo, axis.at); yhi = Math.max(yhi, axis.at); } else { lo = Math.min(lo, axis.at); hi = Math.max(hi, axis.at); } }
    if(base){ lo = Math.min(lo, base.x[0]); hi = Math.max(hi, base.x[1]); ylo = Math.min(ylo, base.y[0]); yhi = Math.max(yhi, base.y[1]); }
    var padU = (hi - lo) * 0.16 + 0.15, padW = (yhi - ylo) * 0.16 + 0.15;
    var U = [lo - padU, hi + padU], W = [ylo - padW, yhi + padW];
    return reg.v === 'x' ? { x: U, y: W } : { x: W, y: U };
  }

  T.mount('area-volume', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'area-volume', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcAreaVolume = ex._t; },
      quiz: function(h){ quiz(h, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* =========================================================== explore (tools v2) */
  /* docs/tools-v2-calc-area-volume-brief.md. A woodworker's bench: the region is a board cut between the two curves on
     a sheet of graph paper; the slice is one thin slat of it, and its knob on the axis is the main control.
     Tab 1 Area: the slat's height is top minus bottom; Sweep across glues the slats from a to b (the area so far).
     Tab 2 Spin it: the board is turned about an axis (a steel rod on the board: drag it, or switch horizontal or
     vertical); the slat sweeps a disc or a washer in the solid beside it; Spin it turns the region 360 degrees.
     Tab 3 Cross sections: the slat is the base of a square, triangle or half disc standing on the board; Build it
     stands every slab from a to b. Every number in the cause line is computed from the values as printed. */
  var uidA = 0;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function elA(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function svA(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function atA(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 2 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 2 : d).replace('-', '−'); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function plainTex(t){ return window.ApCalcTex ? window.ApCalcTex.text(t) : t; }
  var SHAPE_F = { square: function(s){ return s * s; }, tri: function(s){ return Math.sqrt(3) / 4 * s * s; }, semi: function(s){ return Math.PI / 8 * s * s; } };
  var SHAPE_W = { square: ['square', 's²'], tri: ['triangle', '(√3/4)s²'], semi: ['half disc', '(π/8)s²'] };

  /* Solid2(host): the Explore solid, a copy of the renderer above (the Test yourself solid stays as it was) drawn as
     turned or cut wood: lit quads in a wood tone with rings along the axis, the axis a steel rod, the lit slice in gold
     with R and r (or its side) and its name ("disc", "washer"). phi < 2π draws a solid of revolution only so far
     turned; upto < b draws known cross sections only from a to upto. */
  function Solid2(host, o){
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), yaw = -0.42, pitch = 0.32, st = null, meshC = null, meshF = null, meshS = null, key = '', viewKey = '', phi = TAU, upto = Infinity, turned = false, fast = false, fills = {};
    cv.className = 'av2-canvas'; cv.setAttribute('tabindex', '0'); cv.setAttribute('role', 'img');
    host.appendChild(cv);
    /* The resting view. A solid of revolution much wider than it is long (para-line about y = −1) is turned more side on,
       so it shows its length and not only a washer face (review 2026-12-20). */
    function home(setup, reg){
      var h = setup && setup.kind === 'cross' ? [-0.55, 0.62] : [-0.42, 0.32];
      if(setup && setup.kind === 'rev' && reg){
        var Rm = 0; for(var i = 0; i <= 40; i++) Rm = Math.max(Rm, A.radii(reg, setup.axis, reg.a + (reg.b - reg.a) * i / 40).R);
        var ratio = (reg.b - reg.a) / Math.max(1e-6, 2 * Rm); if(ratio < 0.6) h[0] *= Math.max(0.4, Math.pow(ratio / 0.6, 1.5));
      }
      yaw = h[0]; pitch = h[1];
    }
    var drag = null;
    cv.addEventListener('pointerdown', function(e){ drag = [e.clientX, e.clientY, yaw, pitch]; try{ cv.setPointerCapture(e.pointerId); }catch(err){} cv.classList.add('is-drag'); if(o.onTouch) o.onTouch(); });
    cv.addEventListener('pointermove', function(e){ if(!drag) return; if(!fast && meshS){ fast = true; meshC = meshS; } yaw = drag[2] + (e.clientX - drag[0]) * 0.011; pitch = Math.max(-1.35, Math.min(1.35, drag[3] + (e.clientY - drag[1]) * 0.011)); if(!turned){ turned = true; if(o.onTurn) o.onTurn(); } draw(); });
    function up(){ var was = !!drag; drag = null; cv.classList.remove('is-drag'); if(was && fast && phi >= TAU - 1e-6 && upto === Infinity){ fast = false; meshC = meshF; draw(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function(e){
      var k = e.key, s = e.shiftKey ? 0.35 : 0.12;
      if(k === 'ArrowLeft') yaw -= s; else if(k === 'ArrowRight') yaw += s; else if(k === 'ArrowUp') pitch = Math.min(1.35, pitch + s); else if(k === 'ArrowDown') pitch = Math.max(-1.35, pitch - s);
      else if(k === 'Home') home(st && st.setup, st && st.reg); else return;
      e.preventDefault(); if(k !== 'Home' && !turned){ turned = true; if(o.onTurn) o.onTurn(); } draw(); if(o.onTouch) o.onTouch();
    });
    function set(next, quick){
      st = next;
      var f2 = !!quick; if(f2 !== fast) fast = f2;
      var k2 = JSON.stringify([next.reg.v, next.reg.f, next.reg.g, next.reg.a, next.reg.b, next.setup]);
      if(k2 !== key){
        key = k2; meshF = build(next, 44, 34); meshS = build(next, 26, 22);
      }
      meshC = fast ? meshS : meshF;
      var vk = next.setup.kind + (next.setup.axis ? next.setup.axis.dir : '') + next.reg.v + next.reg.f + next.reg.g;
      if(vk !== viewKey){ viewKey = vk; home(next.setup, next.reg); }
      draw();
    }
    // a mesh with each quad's position along the axis (u) and its angle about the axis (th), for the sweep and the build
    function build(next, n, m){
      var mc = A.mesh(next.reg, next.setup, n, m), ax = next.setup.axis, reg = next.reg;
      mc.u = mc.quads.map(function(q){ var s = 0; q.p.forEach(function(p){ s += reg.v === 'x' ? p[0] : p[1]; }); return s / 4; });
      if(next.setup.kind === 'rev') mc.th = mc.quads.map(function(q){ var a = 0, b = 0; q.p.forEach(function(p){ a += ax.dir === 'h' ? p[1] - ax.at : p[0] - ax.at; b += p[2]; }); var t = Math.atan2(b, a); return t < -1e-9 ? t + TAU : Math.max(0, t); });
      return mc;
    }
    function colors(){
      var dk = dark();
      return { wood: dk ? [196, 150, 98] : [205, 152, 92], wood2: dk ? [170, 124, 76] : [181, 128, 72], inner: dk ? [142, 104, 66] : [150, 104, 58], cap: dk ? [222, 186, 136] : [232, 196, 146],
        slab: dk ? [214, 176, 120] : [226, 182, 120], region: dk ? 'rgba(214,170,110,.45)' : 'rgba(205,152,92,.42)', regionEdge: dk ? '#E0B880' : '#8A5A2A', slice: dk ? 'rgba(255,214,102,0.92)' : 'rgba(244,182,30,0.9)', sliceEdge: dk ? '#FFE08A' : '#6E4A00',
        ink: dk ? '#ECECEC' : '#1E1E1E', faint: dk ? 'rgba(236,236,236,0.45)' : 'rgba(30,30,30,0.4)', rod: dk ? '#AEB6BE' : '#6F7780', rodHi: dk ? '#E6EBEF' : '#D9DEE3', bg: dk ? '#1c1c1e' : '#ffffff', R: dk ? '#F7A6B6' : '#B0243A', r: dk ? '#8FC3F0' : '#1F63B0' };
    }
    var fitKey = '', fitSc = 1;
    function fit(c, lay, w, h, rad){
      var k = [key, w, h, Math.round(pitch * 50), lay].join('|');
      if(k === fitKey) return fitSc;
      var pts = [], qs = meshC.quads, cp = Math.cos(pitch), sp = Math.sin(pitch);
      for(var i = 0; i < qs.length; i += 2) pts.push(qs[i].p[0], qs[i].p[2]);
      if(st.setup.kind === 'rev'){ var reg = st.reg, ax = st.setup.axis, e = (reg.b - reg.a) * 0.12; pts.push(ax.dir === 'h' ? [reg.a - e, ax.at, 0] : [ax.at, reg.a - e, 0], ax.dir === 'h' ? [reg.b + e, ax.at, 0] : [ax.at, reg.b + e, 0]); }
      var ex = 1e-6, ey = 1e-6;
      for(var j = 0; j < 16; j++){
        var a = Math.PI * j / 16, ca = Math.cos(a), sa = Math.sin(a);
        pts.forEach(function(p0){ var p = lay ? [p0[0], p0[2], -p0[1]] : p0, x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; var x1 = ca * x + sa * z, z1 = -sa * x + ca * z, y2 = cp * y - sp * z1; if(Math.abs(x1) > ex) ex = Math.abs(x1); if(Math.abs(y2) > ey) ey = Math.abs(y2); });
      }
      fitSc = Math.min(0.5 * w / ex, 0.46 * h / ey, Math.max(w, h) / rad) / 1.04;
      fitKey = k; return fitSc;
    }
    var labs = [];
    function draw(){
      if(!st || !meshC) return;
      var w = Math.max(120, host.clientWidth || 320), h = Math.max(120, host.clientHeight || 260), dpr = Math.min(2, window.devicePixelRatio || 1);
      if(cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      labs = [];
      var C = colors(), reg = st.reg, setup = st.setup, qs = meshC.quads, rev = setup.kind === 'rev';
      var mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
      qs.forEach(function(q){ q.p.forEach(function(p){ for(var i = 0; i < 3; i++){ if(p[i] < mn[i]) mn[i] = p[i]; if(p[i] > mx[i]) mx[i] = p[i]; } }); });
      if(rev){ if(setup.axis.dir === 'h'){ mn[1] = Math.min(mn[1], setup.axis.at); mx[1] = Math.max(mx[1], setup.axis.at); } else { mn[0] = Math.min(mn[0], setup.axis.at); mx[0] = Math.max(mx[0], setup.axis.at); } }
      var lay = !rev;
      if(lay){ var m0 = mn, m1 = mx; mn = [m0[0], m0[2], -m1[1]]; mx = [m1[0], m1[2], -m0[1]]; }
      var c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], rad = Math.max(1e-6, Math.sqrt(Math.pow(mx[0] - mn[0], 2) + Math.pow(mx[1] - mn[1], 2) + Math.pow(mx[2] - mn[2], 2)) / 2);
      var sc = fit(c, lay, w, h, rad), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), foc = 5 * rad;
      function view(p){
        if(lay) p = [p[0], p[2], -p[1]];
        var x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], x1 = cy * x + sy * z, z1 = -sy * x + cy * z, y2 = cp * y - sp * z1, z2 = sp * y + cp * z1, k = foc / (foc - z2);
        return [w / 2 + x1 * sc * k, h / 2 - y2 * sc * k, z2];
      }
      var L0 = [0.35, 0.55, 0.76], ln = Math.sqrt(L0[0] * L0[0] + L0[1] * L0[1] + L0[2] * L0[2]); L0 = L0.map(function(v){ return v / ln; });
      var part = rev && phi < TAU - 1e-6, lim = !rev && upto < reg.b - 1e-9, span = reg.b - reg.a;
      // the axis of rotation: a steel rod, drawn under the solid
      var A0, A1;
      if(rev){ var ex = span * 0.12; A0 = view(setup.axis.dir === 'h' ? [reg.a - ex, setup.axis.at, 0] : [setup.axis.at, reg.a - ex, 0]); A1 = view(setup.axis.dir === 'h' ? [reg.b + ex, setup.axis.at, 0] : [setup.axis.at, reg.b + ex, 0]); rod(A0, A1); }
      var polys = [];
      for(var qi = 0; qi < qs.length; qi++){
        var q = qs[qi];
        if(part && !(meshC.th[qi] <= phi)) continue;
        if(lim && meshC.u[qi] > upto) continue;
        var v = q.p.map(view), z = (v[0][2] + v[1][2] + v[2][2] + v[3][2]) / 4;
        var a = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]], b = [v[3][0] - v[1][0], v[3][1] - v[1][1], v[3][2] - v[1][2]];
        var n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nl = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
        polys.push({ v: v, z: z, t: q.t, lam: Math.abs((n[0] * L0[0] - n[1] * L0[1] + n[2] * L0[2]) / nl), ring: Math.floor((meshC.u[qi] - reg.a) / span * 22) });
      }
      polys.sort(function(p, q){ return p.z - q.z; });
      polys.forEach(function(p){
        var col = p.t === 'in' ? C.inner : p.t === 'cap' ? C.cap : rev ? (p.ring % 2 ? C.wood2 : C.wood) : C.slab, fq = Math.round(p.lam * 48), fk = col.join() + '|' + fq, fill = fills[fk];
        if(!fill){ var f = 0.34 + 0.66 * fq / 48; fill = fills[fk] = 'rgb(' + Math.round(col[0] * f + 255 * (1 - f) * 0.16) + ',' + Math.round(col[1] * f + 255 * (1 - f) * 0.16) + ',' + Math.round(col[2] * f + 255 * (1 - f) * 0.16) + ')'; }
        ctx.beginPath(); ctx.moveTo(p.v[0][0], p.v[0][1]); for(var i = 1; i < 4; i++) ctx.lineTo(p.v[i][0], p.v[i][1]); ctx.closePath();
        ctx.fillStyle = fill; ctx.fill(); if(!fast){ ctx.strokeStyle = fill; ctx.lineWidth = 0.7; ctx.stroke(); }
      });
      // the flat region (the board) while it is not yet turned all the way, turned by phi about the axis
      var outline = [], N = 70, i2;
      for(i2 = 0; i2 <= N; i2++){ var u = reg.a + span * i2 / N; outline.push(reg.v === 'x' ? [u, reg.F(u), 0] : [reg.F(u), u, 0]); }
      for(i2 = N; i2 >= 0; i2--){ var u2 = reg.a + span * i2 / N; outline.push(reg.v === 'x' ? [u2, reg.Gf(u2), 0] : [reg.Gf(u2), u2, 0]); }
      var turn = function(p){ return p; };
      if(rev){
        var ka = setup.axis.at, cph = Math.cos(phi), sph = Math.sin(phi);
        turn = setup.axis.dir === 'h' ? function(p){ return [p[0], ka + (p[1] - ka) * cph, (p[1] - ka) * sph]; } : function(p){ return [ka + (p[0] - ka) * cph, p[1], (p[0] - ka) * sph]; };
      }
      if(part || !rev){
        ctx.beginPath(); outline.map(function(p){ return view(turn(p)); }).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
        ctx.fillStyle = C.region; ctx.fill(); ctx.strokeStyle = C.regionEdge; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // the rod's near end sticks out in front of the solid: draw it over the solid and name the axis there, so the word
      // never sits on the end face with the rod hidden behind it (review 2026-12-20)
      if(rev){
        var nearB = A1[2] >= A0[2], An = nearB ? A1 : A0, Af = view(setup.axis.dir === 'h' ? [nearB ? reg.b : reg.a, setup.axis.at, 0] : [setup.axis.at, nearB ? reg.b : reg.a, 0]);
        if(!part) rod(Af, An);
        // name it at the end that is clear of the solid's outline (the near end first)
        var inside = function(pt){ return polys.some(function(pg){ var v4 = pg.v, c = false; for(var i = 0, j = 3; i < 4; j = i++){ if(((v4[i][1] > pt[1]) !== (v4[j][1] > pt[1])) && pt[0] < (v4[j][0] - v4[i][0]) * (pt[1] - v4[i][1]) / ((v4[j][1] - v4[i][1]) || 1e-9) + v4[i][0]) c = !c; } return c; }); };
        var Ao = nearB ? A0 : A1, Al = inside(An) && !inside(Ao) ? Ao : An, Ot = Al === An ? Ao : An, lft = Al[0] < Ot[0];
        label(Al, 'axis', C.rod, lft ? -8 : 8, -6, lft ? 'right' : 'left', true);
      }
      // the lit slice
      var U = st.u, put = reg.v === 'x' ? function(wv, zv){ return [U, wv, zv]; } : function(wv, zv){ return [wv, U, zv]; };
      if(U != null && rev){
        var q0 = A.radii(reg, setup.axis, U), kk = setup.axis.at, Rp = rnd(q0.R, 2), rp = rnd(q0.r, 2), ph = part ? phi : TAU;
        if(ph > 0.02){
          var nA = Math.max(2, Math.ceil(ph / TAU * 64)), arcO = [], arcI = [];
          for(var ia = 0; ia <= nA; ia++){ var ta = ph * ia / nA; arcO.push(view(put(kk + q0.R * Math.cos(ta), q0.R * Math.sin(ta)))); arcI.push(view(put(kk + q0.r * Math.cos(ta), q0.r * Math.sin(ta)))); }
          ctx.beginPath(); arcO.forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); if(!part) ctx.closePath();
          if(rp > 0){ var ri = arcI.slice().reverse(); if(part){ ri.forEach(function(p){ ctx.lineTo(p[0], p[1]); }); ctx.closePath(); } else { ctx.moveTo(ri[0][0], ri[0][1]); ri.forEach(function(p){ ctx.lineTo(p[0], p[1]); }); ctx.closePath(); } }
          else if(part){ var ctr0 = view(put(kk, 0)); ctx.lineTo(ctr0[0], ctr0[1]); ctx.closePath(); }
          ctx.fillStyle = C.slice; ctx.fill('evenodd'); ctx.strokeStyle = C.sliceEdge; ctx.lineWidth = 1.3; ctx.stroke();
        }
        var tb = view(turn(reg.v === 'x' ? [U, A.lo(reg, U), 0] : [A.lo(reg, U), U, 0])), tt = view(turn(reg.v === 'x' ? [U, A.hi(reg, U), 0] : [A.hi(reg, U), U, 0]));
        seg(tb, tt, C.sliceEdge, 4);
        if(!part){
          var ctr = view(put(kk, 0)), aR = 1.15, ar = 2.6, pR = view(put(kk + q0.R * Math.cos(aR), q0.R * Math.sin(aR)));
          seg(ctr, pR, C.R, 2.4); label(pR, 'R', C.R, 7, -4);
          if(rp > 0){ var pr = view(put(kk + q0.r * Math.cos(ar), q0.r * Math.sin(ar))); seg(ctr, pr, C.r, 2.4); label(pr, 'r', C.r, -7, -4, 'right'); }
          dot(ctr, C.ink);
          var top3 = view(put(kk, -q0.R * 1.06));
          label(top3, rp > 0 ? 'washer' : 'disc', C.sliceEdge, 0, 16, 'center', true);
        }
        if(part) label([w - 10, 22], 'Turned ' + Math.round(phi * 180 / Math.PI) + '° of 360°', C.ink, 0, 0, 'right', true);
      } else if(U != null){
        var sl = A.slice(reg, setup, U, 48);
        ctx.beginPath();
        sl.loops.forEach(function(lp){ lp.map(view).forEach(function(p, j){ if(j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); });
        ctx.fillStyle = C.slice; ctx.fill('evenodd'); ctx.strokeStyle = C.sliceEdge; ctx.lineWidth = 1.6; ctx.stroke();
        var e0 = view(put(sl.bot, 0)), e1 = view(put(sl.top, 0));
        seg(e0, e1, C.ink, 2.6); label([(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], 's', C.ink, 10, 16);
      }
      function rod(p, q){ ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = C.rod; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(p[0], p[1] - 1.2); ctx.lineTo(q[0], q[1] - 1.2); ctx.strokeStyle = C.rodHi; ctx.lineWidth = 1.6; ctx.stroke(); }
      function seg(p, q, col, wd){ ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.stroke(); }
      function dot(p, col){ ctx.beginPath(); ctx.arc(p[0], p[1], 3.4, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      // canvas words: 13 px, a halo, kept inside the panel and 4 px clear of each other (moved down a line when they meet)
      function label(p, t, col, dx, dy, align, bold){
        ctx.font = '800 13px Nunito, system-ui, sans-serif';
        var tw2 = ctx.measureText(t).width, al = align || 'left', x = p[0] + dx, y = p[1] + dy;
        var x0 = function(){ return al === 'right' ? x - tw2 : al === 'center' ? x - tw2 / 2 : x; };
        x += Math.max(0, 4 - x0()); x -= Math.max(0, x0() + tw2 - (w - 4)); y = Math.max(16, Math.min(h - 6, y));
        for(var tries = 0; tries < 6; tries++){ var b = [x0(), y - 13, x0() + tw2, y + 3], hit = labs.some(function(o2){ return b[0] < o2[2] + 4 && o2[0] < b[2] + 4 && b[1] < o2[3] + 4 && o2[1] < b[3] + 4; }); if(!hit) break; y = Math.min(h - 6, y + 17); }
        labs.push([x0(), y - 13, x0() + tw2, y + 3, t]);
        ctx.textAlign = al; ctx.lineWidth = 4; ctx.strokeStyle = C.bg; ctx.lineJoin = 'round';
        ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y);
      }
      if(o.onDraw) o.onDraw();
    }
    return { el: cv, set: set, draw: draw, label: function(t){ cv.setAttribute('aria-label', t); }, sweep: function(v, quick){ phi = Math.max(0, Math.min(TAU, v)); var f2 = !!quick && phi < TAU - 1e-6; if(f2 !== fast){ fast = f2; meshC = fast ? meshS : meshF; } draw(); }, phi: function(){ return phi; },
      upto: function(v, quick){ upto = v == null ? Infinity : v; var f2 = !!quick && v != null; if(f2 !== fast){ fast = f2; meshC = fast ? meshS : meshF; } draw(); }, home: function(){ if(st) home(st.setup, st.reg); draw(); }, turned: function(){ return turned; }, view: function(){ return [yaw, pitch]; }, labs: function(){ return labs; } };
  }

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'av2-' + (++uidA), KEY = 'apcalc-area-volume';
    var st = { tab: 'area', rid: 'sqrt-sq', inY: false, u: 0.5, ud: 0.5, axDir: 'h', k: 0, kd: 0, shape: 'square', phi: 0, spun: false, upto: null, sweep: null, mode: 'explore' };
    var reg = null, G = null, LS = null, lastWH = '', E = {}, tw = null, raf = 0, solid = null;
    function R0(){ return A.REGIONS.filter(function(r){ return r.id === st.rid; })[0]; }
    function hasX(){ return R0().v === 'x'; }
    function hasY(){ return R0().v === 'y' || !!R0().alt; }

    /* ---------------------------------------------------- the stage */
    var stage = elA('div', 'av2');
    var tabs = K.tabs({ label: 'What to build', big: true, value: 'area', items: [{ value: 'area', label: 'Area', short: 'Area' }, { value: 'rev', label: 'Spin it: discs and washers', short: 'Spin it' }, { value: 'cross', label: 'Cross sections', short: 'Sections' }],
      onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = elA('label', 'av2-pick'), pick = elA('select', 'av2-sel');
    pickWrap.innerHTML = '<span class="av2-pick-k">Region</span>';
    pick.setAttribute('aria-label', 'Region');
    A.REGIONS.forEach(function(r){ var op = document.createElement('option'); op.value = r.id; op.textContent = r.name; pick.appendChild(op); });
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = elA('div', 'av2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="av2-ruler" aria-hidden="true" focusable="false"></svg><svg class="av2-board" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<pattern id="' + nid + '-grain" patternUnits="userSpaceOnUse" width="90" height="24" patternTransform="rotate(-4)"><rect width="90" height="24" class="av2p-w0"/><path class="av2p-g" d="M0 5C20 3 40 8 90 4M0 12C30 15 50 9 90 13M0 19C25 17 60 22 90 18"/></pattern>' +
      '<pattern id="' + nid + '-bench" patternUnits="userSpaceOnUse" width="240" height="44"><rect width="240" height="44" class="av2p-b0"/><path class="av2p-bg" d="M0 9C60 6 120 12 240 8M0 26C70 29 150 22 240 27M0 43.5H240"/></pattern>' +
      '<filter id="' + nid + '-sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-opacity=".28"/></filter>' +
      '<clipPath id="' + nid + '-clip"><rect class="av2-cliprect"/></clipPath>' +
      '</defs><g class="av2-back"></g><g class="av2-dyn"></g><g class="av2-labs"></g></svg>' +
      '<div class="av2-3d"><div class="av2-solid"></div><button type="button" class="av2-reset" hidden>Reset view</button><p class="av2-turnhint" aria-hidden="true">Drag to turn</p></div>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var ruler = scene.querySelector('.av2-ruler'), svg = scene.querySelector('.av2-board'), gBack = svg.querySelector('.av2-back'), gD = svg.querySelector('.av2-dyn'), gT = svg.querySelector('.av2-labs'), clipR = svg.querySelector('.av2-cliprect');
    var box3 = scene.querySelector('.av2-3d'), resetB = scene.querySelector('.av2-reset'), hint3 = scene.querySelector('.av2-turnhint');
    var layer = K.layer(scene);
    // small controls on the picture: the strips' direction (tabs 1, 3), the axis direction (tab 2), the slab's shape (tab 3)
    function seg(cls, label, items){ var g = elA('div', 'av2-seg ' + cls); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.innerHTML = '<span class="av2-seg-k" aria-hidden="true">' + esc(label) + '</span>' + items.map(function(x){ return '<button type="button" data-k="' + x[0] + '" aria-pressed="false"' + (x[2] ? ' aria-label="' + esc(x[2]) + '"' : '') + '>' + x[1] + '</button>'; }).join(''); return g; }
    var segStrips = seg('av2-strips', 'Strips', [['x', 'Vertical (dx)', 'Vertical strips (dx)'], ['y', 'Horizontal (dy)', 'Horizontal strips (dy)']]);
    var segAxis = seg('av2-axes', 'Spin about', [['h', 'Horizontal line', 'A horizontal axis, y = k'], ['v', 'Vertical line', 'A vertical axis, x = h']]);
    var segShape = seg('av2-shapes', 'Slab', [['square', '<i class="av2-ic is-sq"></i>Square', 'Square slabs'], ['tri', '<i class="av2-ic is-tri"></i>Triangle', 'Equilateral triangle slabs'], ['semi', '<i class="av2-ic is-semi"></i>Half disc', 'Semicircle slabs']]);
    // keyboard order follows the picture (review 2026-12-20): the slice and rod knobs (the layer), the strips or axis
    // buttons, then in the solid's box the slab shapes and last the solid itself
    scene.insertBefore(layer.el, box3); scene.insertBefore(segStrips, box3); scene.insertBefore(segAxis, box3); box3.insertBefore(segShape, box3.firstChild);
    var lines = elA('div', 'av2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return st.tab === 'rev' ? 1 / 2.8 : 1 / 4.5; }, labels: { play: 'Sweep across', pause: 'Pause', again: 'Sweep again', rest: 'Sweep across' },
      get: function(){ return runGet(); }, set: function(v){ runSet(v); }, before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = elA('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = svA(tag, { 'class': cls }, parent || gD); return E[key]; }
    solid = Solid2(scene.querySelector('.av2-solid'), { onTouch: function(){ userActs(); tourDid('turn'); }, onTurn: function(){ resetB.hidden = false; hint3.hidden = true; } });
    resetB.addEventListener('click', function(){ solid.home(); resetB.hidden = true; });

    /* ---------------------------------------------------- the region and the axis */
    function axis(){ return st.tab === 'rev' ? { dir: st.axDir, at: st.kd } : null; }
    function setupOf(){ return st.tab === 'rev' ? { kind: 'rev', axis: { dir: st.axDir, at: st.kd } } : { kind: 'cross', shape: st.shape }; }
    function useY(){ return st.tab === 'rev' ? st.axDir === 'v' : (hasX() && hasY() ? st.inY : !hasX()); }
    function region(){ reg = A.region(st.rid, useY() && R0().v === 'x'); return reg; }
    /* The axis positions this region allows: a quarter grid within 1 of the region, never through it. */
    function allowedK(dir){
      var r = A.region(st.rid, dir === 'v' && R0().v === 'x'), e = A.extent(r), out = [];
      for(var k = Math.floor((e[0] - 1) * 4) / 4; k <= e[1] + 1 + 1e-9; k += 0.25){ var kk = +k.toFixed(2); if(kk <= e[0] + 1e-9 || kk >= e[1] - 1e-9) out.push(kk); }
      return out;
    }
    function dirOk(dir){ return dir === 'h' ? hasX() : hasY(); }
    function dirWhy(dir){ return dir === 'v' ? 'This region is not one piece in y (its left or right side changes partway), so a vertical axis would need the shell method, which is not in AP® Calculus AB.' : 'This region is given in y, so a horizontal axis would need the shell method, which is not in AP® Calculus AB.'; }
    function defaultK(dir){ var ks = allowedK(dir); if(ks.indexOf(0) > -1) return 0; var best = ks[0]; ks.forEach(function(k){ if(Math.abs(k) < Math.abs(best)) best = k; }); return best; }
    function snapU(u){ var s = clamp(Math.round(u * 100) / 100, reg.a, reg.b); return Math.abs(u - reg.a) < 0.006 ? reg.a : Math.abs(u - reg.b) < 0.006 ? reg.b : s; }

    /* ---------------------------------------------------- layout: the board, and the solid beside it (tabs 2, 3) */
    function geo(W, H){
      var phone = W <= 640, two = st.tab !== 'area', B, S;
      if(!two) B = { x: 0, y: 0, w: W, h: H };
      else if(phone){ var bh = Math.round(H * 0.56); B = { x: 0, y: 0, w: W, h: bh }; S = { x: 0, y: bh + 8, w: W, h: H - bh - 8 }; }
      else { var bw = Math.round(W * 0.5); B = { x: 0, y: 0, w: bw, h: H }; S = { x: bw + 10, y: 0, w: W - bw - 10, h: H }; }
      G = { W: W, H: H, phone: phone, B: B, S: S, fs: phone ? 12 : 13 };
      // the kit's layer reads its scale from the first svg in the scene: a ruler the size of the scene, so knobs sit in scene px
      ruler.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      // the plot inside the board, on equal scales (a circle stays round, so the board and the solid agree)
      var segH = (st.tab === 'rev' || (stripsShown())) ? (phone ? 44 : 46) : 10;
      var pl = { l: 44, r: B.w - 18, t: segH + 10, b: B.h - 32 };
      var vw = viewA();
      // the board fills its plot; the two scales stay within a factor of 1.6 of each other (a curve keeps its shape)
      var sx = (pl.r - pl.l) / (vw.x[1] - vw.x[0]), sy = (pl.b - pl.t) / (vw.y[1] - vw.y[0]);
      if(sx > 1.6 * sy) sx = 1.6 * sy; else if(sy > 1.6 * sx) sy = 1.6 * sx;
      var cxv = (vw.x[0] + vw.x[1]) / 2, cyv = (vw.y[0] + vw.y[1]) / 2, hx = (pl.r - pl.l) / sx / 2, hy = (pl.b - pl.t) / sy / 2;
      G.x = [cxv - hx, cxv + hx]; G.y = [cyv - hy, cyv + hy]; G.s = reg.v === 'x' ? sx : sy; G.ksx = sx; G.ksy = sy; G.pl = pl;
      G.sx = function(x){ return pl.l + (x - G.x[0]) * sx; }; G.sy = function(y){ return pl.b - (y - G.y[0]) * sy; };
      G.ix = function(px){ return G.x[0] + (px - pl.l) / sx; }; G.iy = function(py){ return G.y[0] + (pl.b - py) / sy; };
      atA(clipR, { x: pl.l, y: pl.t, width: pl.r - pl.l, height: pl.b - pl.t });
      svg.style.left = B.x + 'px'; svg.style.top = B.y + 'px'; svg.style.width = B.w + 'px'; svg.style.height = B.h + 'px';
      svg.setAttribute('viewBox', '0 0 ' + B.w + ' ' + B.h);
      box3.hidden = !two;
      if(two){ box3.style.left = S.x + 'px'; box3.style.top = S.y + 'px'; box3.style.width = S.w + 'px'; box3.style.height = S.h + 'px'; }
      segStrips.style.left = (B.x + 10) + 'px'; segStrips.style.top = (B.y + 8) + 'px';
      segAxis.style.left = (B.x + 10) + 'px'; segAxis.style.top = (B.y + 8) + 'px';
    }
    function stripsShown(){ return st.tab !== 'rev' && hasX() && hasY(); }
    /* The view: the region (and, spinning, the axis and the room it can move in), padded. */
    function viewA(){
      var r = reg, e = A.extent(r), lo = r.a, hi = r.b, wlo = e[0], whi = e[1];
      if(st.tab === 'rev'){ var ks = allowedK(st.axDir); wlo = Math.min(wlo, ks[0]); whi = Math.max(whi, ks[ks.length - 1]); }
      var pu = (hi - lo) * 0.12 + 0.2, pw = (whi - wlo) * 0.1 + 0.2, U = [lo - pu, hi + pu], Wr = [wlo - pw, whi + pw];
      // the coordinate axes stay in view when they are near
      if(r.v === 'x'){ if(Wr[0] > 0 && Wr[0] < 1.2) Wr[0] = -0.3; if(U[0] > 0 && U[0] < 1.2) U[0] = -0.3; return { x: U, y: Wr }; }
      if(Wr[0] > 0 && Wr[0] < 1.2) Wr[0] = -0.3; if(U[0] > 0 && U[0] < 1.2) U[0] = -0.3;
      return { x: Wr, y: U };
    }

    /* ---------------------------------------------------- the board's still parts */
    var statics = [];
    function drawBack(){
      E = {}; gD.innerHTML = ''; gT.innerHTML = ''; LB = {}; statics = [];
      var B = G.B, pl = G.pl, o = [], fs = G.fs, r = reg;
      o.push('<rect x="0" y="0" width="' + B.w + '" height="' + B.h + '" fill="url(#' + nid + '-bench)"/>');
      // the sheet of graph paper, pinned at its corners
      var px0 = 6, py0 = Math.max(4, pl.t - 6), pw0 = B.w - 12, ph0 = B.h - py0 - 4;
      o.push('<rect class="av2-paper" x="' + px0 + '" y="' + py0 + '" width="' + pw0 + '" height="' + ph0 + '" rx="3" filter="url(#' + nid + '-sh)"/>');
      var gs = niceStep(Math.max(G.x[1] - G.x[0], G.y[1] - G.y[0]), G.phone ? 6 : 9) / 2, ts = gs * 2;
      for(var gx = Math.ceil(G.x[0] / gs) * gs; gx <= G.x[1] + 1e-9; gx += gs){ var X = G.sx(gx); o.push('<line class="av2-grid' + (Math.abs(gx / ts - Math.round(gx / ts)) < 1e-6 ? ' is-major' : '') + '" x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + pl.t + '" y2="' + pl.b + '"/>'); }
      for(var gy = Math.ceil(G.y[0] / gs) * gs; gy <= G.y[1] + 1e-9; gy += gs){ var Y = G.sy(gy); o.push('<line class="av2-grid' + (Math.abs(gy / ts - Math.round(gy / ts)) < 1e-6 ? ' is-major' : '') + '" x1="' + pl.l + '" x2="' + pl.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'); }
      // the coordinate axes (where they cross the view) and their numbers
      var ax0 = clamp(G.sy(0), pl.t, pl.b), ay0 = clamp(G.sx(0), pl.l, pl.r);
      if(G.y[0] < 0 && G.y[1] > 0) o.push('<line class="av2-axis" x1="' + pl.l + '" x2="' + pl.r + '" y1="' + f1(ax0) + '" y2="' + f1(ax0) + '"/>');
      if(G.x[0] < 0 && G.x[1] > 0) o.push('<line class="av2-axis" x1="' + f1(ay0) + '" x2="' + f1(ay0) + '" y1="' + pl.t + '" y2="' + pl.b + '"/>');
      for(var tx = Math.ceil(G.x[0] / ts) * ts; tx <= G.x[1] + 1e-9; tx += ts) statics.push(['tx' + tx.toFixed(3), nv(tx, ts < 1 ? 1 : 0).replace(/\.0$/, ''), G.sx(tx), pl.b + 7 + fs, 'middle', 'av2-tick']);
      for(var ty = Math.ceil(G.y[0] / ts) * ts; ty <= G.y[1] + 1e-9; ty += ts) statics.push(['ty' + ty.toFixed(3), nv(ty, ts < 1 ? 1 : 0).replace(/\.0$/, ''), pl.l - 6, G.sy(ty) + 4, 'end', 'av2-tick']);
      statics.push(['xn', 'x', pl.r - 2, pl.b + 7 + fs, 'end', 'av2-axn'], ['yn', 'y', pl.l - 6, pl.t + 10, 'end', 'av2-axn']);
      // the board: the region cut out of wood, with a shadow under it
      var pts = regionPts(r.a, r.b);
      o.push('<g clip-path="url(#' + nid + '-clip)"><polygon class="av2-region-sh" points="' + pts.map(function(p){ return f1(p[0] + 3) + ',' + f1(p[1] + 4); }).join(' ') + '"/><polygon class="av2-region" fill="url(#' + nid + '-grain)" points="' + pts.map(function(p){ return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '"/>');
      // the two curves across the whole view
      [['F', 'is-f'], ['Gf', 'is-g']].forEach(function(cc){ o.push('<path class="av2-curve ' + cc[1] + '" d="' + curveD(r[cc[0]]) + '"/>'); });
      o.push('</g>');
      [r.a].concat(r.cuts, [r.b]).forEach(function(u){ var w0 = r.F(u); if(Math.abs(w0 - r.Gf(u)) < 1e-6){ var p = P(u, w0); o.push('<circle class="av2-meet" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="4"/>'); } });
      // the curves' names
      var V = r.v === 'x' ? 'y = ' : 'x = ';
      [['F', r.ftex, 'is-f', 0.2], ['Gf', r.gtex, 'is-g', 0.78]].forEach(function(cc, i){
        if(cc[1] === '0') return;
        var u = r.a + (r.b - r.a) * cc[3], p = P(u, r[cc[0]](u)), up = r[cc[0]](u) >= r[i ? 'F' : 'Gf'](u);
        var cands = [[p[0], p[1] + (r.v === 'x' ? (up ? -10 : 22) : 4), r.v === 'x' ? 'middle' : (up ? 'start' : 'end')]];
        [cc[3], i ? 0.62 : 0.36, i ? 0.92 : 0.08, 0.5, i ? 1.1 : -0.1].forEach(function(fr){
          var uu = r.a + (r.b - r.a) * fr, w = r[cc[0]](uu); if(!isFinite(w)) return;
          var q = P(uu, w), side = r.v === 'x' ? (up ? -1 : 1) : (up ? 1 : -1);
          if(r.v === 'x') cands.push([q[0] + 10, q[1] + (side < 0 ? -10 : 22), 'start'], [q[0] - 10, q[1] + (side < 0 ? -10 : 22), 'end'], [q[0], q[1] + (side < 0 ? -18 : 30), 'middle']);
          else cands.push([q[0] + side * 12, q[1] + 4, side > 0 ? 'start' : 'end'], [q[0] + side * 12, q[1] - 12, side > 0 ? 'start' : 'end'], [q[0] + side * 12, q[1] + 20, side > 0 ? 'start' : 'end']);
        });
        statics.push(['cn' + i, V + plainTex(cc[1]), p[0], p[1], 'middle', 'av2-lab ' + cc[2], null, cands]);
      });
      segsStatic = curveSegs(r.F).concat(curveSegs(r.Gf));
      gBack.innerHTML = o.join('');
      // moving parts
      part('sofar', 'polygon', 'av2-sofar').setAttribute('clip-path', 'url(#' + nid + '-clip)');
      part('slat', 'rect', 'av2-slat');
      part('guide', 'path', 'av2-guide');
      part('rodH', 'path', 'av2-rod'); part('rodHi', 'path', 'av2-rodhi');
      part('barR', 'path', 'av2-bar is-R'); part('barr', 'path', 'av2-bar is-r'); part('bars', 'path', 'av2-bar is-s');
    }
    function P(u, w){ return reg.v === 'x' ? [G.sx(u), G.sy(w)] : [G.sx(w), G.sy(u)]; }
    function regionPts(a, b){
      var pts = [], N = 120, i;
      for(i = 0; i <= N; i++){ var u = a + (b - a) * i / N; pts.push(P(u, reg.F(u))); }
      for(i = N; i >= 0; i--){ var u2 = a + (b - a) * i / N; pts.push(P(u2, reg.Gf(u2))); }
      return pts;
    }
    function curveD(fn){
      var lo = reg.v === 'x' ? G.x[0] : G.y[0], hi = reg.v === 'x' ? G.x[1] : G.y[1], d = '', pen = false, wl = reg.v === 'x' ? G.y : G.x;
      for(var j = 0; j <= 260; j++){ var t = lo + (hi - lo) * j / 260, w = fn(t); if(!isFinite(w) || w < wl[0] - 2 || w > wl[1] + 2){ pen = false; continue; } var p = P(t, w); d += (pen ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); pen = true; }
      return d;
    }

    /* ---------------------------------------------------- labels on the board (4 px apart, inside) */
    /* The free-space check counts the other words and the knobs (boxes) and, since the review of 2026-12-20, the lines
       drawn on the board too (segs: both curves, the rod and the R, r and s bars), so no word sits on a line. A word
       with no clear place left is still written where it overlaps only a line, never hidden for that. */
    var LB = {}, boxes = [], segs = [], segsStatic = [];
    function segHit(b, q){
      var x0 = b[0] - 1, y0 = b[1] - 1, x1 = b[2] + 1, y1 = b[3] + 1, dx = q[2] - q[0], dy = q[3] - q[1], t0 = 0, t1 = 1;
      var pp = [-dx, dx, -dy, dy], qq = [q[0] - x0, x1 - q[0], q[1] - y0, y1 - q[1]];
      for(var i = 0; i < 4; i++){
        if(pp[i] === 0){ if(qq[i] < 0) return false; continue; }
        var r = qq[i] / pp[i];
        if(pp[i] < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; }
      }
      return true;
    }
    function free(b, lines){
      for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; }
      if(lines){ for(var j = 0; j < segs.length; j++) if(segHit(b, segs[j])) return false; }
      return b[0] >= 3 && b[2] <= G.B.w - 3 && b[1] >= 3 && b[3] <= G.B.h - 3;
    }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = svA('text', { 'class': cls }, gT)), w = textW(text, px) * 1.05 + 6, h = px;
      for(var pass = 0; pass < 2; pass++) for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - h - 1.5, x0 + w, c[1] + Math.ceil(h * 0.38)];
        if(!free(b, pass === 0)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; if(t.style.fontSize !== px + 'px') t.style.fontSize = px + 'px'; atA(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    // a curve as line pieces in board pixels, inside the plot (for the free-space check)
    function curveSegs(fn){
      var lo = reg.v === 'x' ? G.x[0] : G.y[0], hi = reg.v === 'x' ? G.x[1] : G.y[1], out = [], prev = null, pl = G.pl;
      for(var j = 0; j <= 90; j++){
        var t = lo + (hi - lo) * j / 90, w = fn(t), p = isFinite(w) ? P(t, w) : null;
        if(p && (p[0] < pl.l - 2 || p[0] > pl.r + 2 || p[1] < pl.t - 2 || p[1] > pl.b + 2)) p = null;
        if(p && prev) out.push([prev[0], prev[1], p[0], p[1]]);
        prev = p;
      }
      return out;
    }

    /* ---------------------------------------------------- one frame */
    function vals(u){
      var top = A.hi(reg, u), bot = A.lo(reg, u), tp = rnd(top, 2), bp = rnd(bot, 2), o = { u: u, top: top, bot: bot, tp: tp, bp: bp, len: rnd(tp - bp, 2) };
      if(st.tab === 'rev'){ var q = A.radii(reg, axis(), u); o.R = q.R; o.r = q.r; o.Rp = rnd(q.R, 2); o.rp = rnd(q.r, 2); o.area = rnd(Math.PI * (o.Rp * o.Rp - o.rp * o.rp), 2); }
      if(st.tab === 'cross'){ o.sp = rnd(top - bot, 2); o.area = rnd(SHAPE_F[st.shape](o.sp), 2); }
      return o;
    }
    function draw(){
      if(!G || !reg) return;
      var ud = st.ud, un = snapU(ud), Vd = vals(ud), Vn = un === ud ? Vd : vals(un), pl = G.pl, B = G.B, fs = G.fs, v = reg.v;
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      // nothing is written under the knobs or the controls on the picture
      var kp = knobAt(); if(kp) boxes.push([kp[0] - B.x - 20, kp[1] - B.y - 20, kp[0] - B.x + 20, kp[1] - B.y + 20]);
      var ap = axKnobAt(); if(ap && st.tab === 'rev') boxes.push([ap[0] - B.x - 16, ap[1] - B.y - 16, ap[0] - B.x + 16, ap[1] - B.y + 16]);
      [segStrips, segAxis].forEach(function(s){ if(!s.hidden && s.offsetWidth) boxes.push([parseFloat(s.style.left) - B.x - 2, parseFloat(s.style.top) - B.y - 2, parseFloat(s.style.left) - B.x + s.offsetWidth + 2, parseFloat(s.style.top) - B.y + s.offsetHeight + 2]); });
      // the slat: one thin strip of the board at u, from the bottom curve to the top one
      var du = Math.max(6 / G.s, (reg.b - reg.a) / 40), p0 = P(ud - du / 2, Vd.top), p1 = P(ud + du / 2, Vd.bot);
      var sw = Math.abs(p1[0] - p0[0]), sh = Math.abs(p1[1] - p0[1]), vx = v === 'x';
      atA(E.slat, { x: Math.min(p0[0], p1[0]) - (vx ? Math.max(0, 3 - sw) / 2 : 0), y: Math.min(p0[1], p1[1]) - (vx ? 0 : Math.max(0, 3 - sh) / 2), width: Math.max(vx ? 3 : 1.5, sw), height: Math.max(vx ? 1.5 : 3, sh) });
      // a thin guide from the knob on the edge to the slat
      var ge = v === 'x' ? [G.sx(ud), pl.b, G.sx(ud), G.sy(Vd.bot)] : [pl.l, G.sy(ud), G.sx(Vd.bot), G.sy(ud)];
      atA(E.guide, { d: 'M' + f1(ge[0]) + ' ' + f1(ge[1]) + 'L' + f1(ge[2]) + ' ' + f1(ge[3]) });
      // tab 1: what Sweep across has glued so far
      if(st.tab === 'area' && st.sofar != null){ atA(E.sofar, { points: regionPts(reg.a, Math.max(reg.a, st.sofar)).map(function(p){ return f1(p[0]) + ',' + f1(p[1]); }).join(' ') }); E.sofar.style.display = ''; }
      else E.sofar.style.display = 'none';
      // tab 2: the axis as a steel rod across the board, R and r beside the slat
      var showRod = st.tab === 'rev';
      if(showRod){
        var ka = st.kd, d = st.axDir === 'h' ? 'M' + pl.l + ' ' + f1(G.sy(ka)) + 'H' + pl.r : 'M' + f1(G.sx(ka)) + ' ' + pl.t + 'V' + pl.b;
        atA(E.rodH, { d: d }); atA(E.rodHi, { d: st.axDir === 'h' ? 'M' + pl.l + ' ' + f1(G.sy(ka) - 1.3) + 'H' + pl.r : 'M' + f1(G.sx(ka) - 1.3) + ' ' + pl.t + 'V' + pl.b });
        var far = Math.abs(Vd.top - ka) >= Math.abs(Vd.bot - ka) ? Vd.top : Vd.bot, near = far === Vd.top ? Vd.bot : Vd.top, off = (du / 2) * G.s + 7;
        var a0 = P(ud, ka), a1 = P(ud, far), a2 = P(ud, near), o1 = v === 'x' ? [off, 0] : [0, -off];
        atA(E.barR, { d: 'M' + f1(a0[0] + o1[0]) + ' ' + f1(a0[1] + o1[1]) + 'L' + f1(a1[0] + o1[0]) + ' ' + f1(a1[1] + o1[1]) });
        atA(E.barr, { d: Vn.rp > 0 ? 'M' + f1(a0[0] - o1[0]) + ' ' + f1(a0[1] - o1[1]) + 'L' + f1(a2[0] - o1[0]) + ' ' + f1(a2[1] - o1[1]) : '' });
        var mR = [(a0[0] + a1[0]) / 2 + o1[0], (a0[1] + a1[1]) / 2 + o1[1]], mr = [(a0[0] + a2[0]) / 2 - o1[0], (a0[1] + a2[1]) / 2 - o1[1]];
        G.barR = mR; G.barr = Vn.rp > 0 ? mr : null;
      } else { atA(E.rodH, { d: '' }); atA(E.rodHi, { d: '' }); atA(E.barR, { d: '' }); atA(E.barr, { d: '' }); }
      // tab 3: the side s beside the slat
      if(st.tab === 'cross'){ var off3 = (du / 2) * G.s + 7, b0 = P(ud, Vd.bot), b1 = P(ud, Vd.top), o3 = v === 'x' ? [off3, 0] : [0, -off3]; atA(E.bars, { d: 'M' + f1(b0[0] + o3[0]) + ' ' + f1(b0[1] + o3[1]) + 'L' + f1(b1[0] + o3[0]) + ' ' + f1(b1[1] + o3[1]) }); G.bars = [(b0[0] + b1[0]) / 2 + o3[0], (b0[1] + b1[1]) / 2 + o3[1]]; }
      else atA(E.bars, { d: '' });
      // words: the still ones first, then the moving ones around them
      var sl = P(ud, (Vd.top + Vd.bot) / 2);
      boxes.push(v === 'x' ? [sl[0] - du * G.s / 2 - 2, G.sy(Vd.top), sl[0] + du * G.s / 2 + 2, G.sy(Vd.bot)] : [G.sx(Vd.bot), sl[1] - du * G.s / 2 - 2, G.sx(Vd.top), sl[1] + du * G.s / 2 + 2]);
      // the lines on the board this frame: both curves, the rod and the bars beside the slat
      segs = segsStatic.slice();
      if(st.tab === 'rev'){
        segs.push(st.axDir === 'h' ? [pl.l, G.sy(st.kd), pl.r, G.sy(st.kd)] : [G.sx(st.kd), pl.t, G.sx(st.kd), pl.b]);
        [E.barR, E.barr].forEach(function(e){ var m = /M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/.exec(e.getAttribute('d') || ''); if(m) segs.push([+m[1], +m[2], +m[3], +m[4]]); });
      }
      if(st.tab === 'cross'){ var mb = /M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/.exec(E.bars.getAttribute('d') || ''); if(mb) segs.push([+mb[1], +mb[2], +mb[3], +mb[4]]); }
      statics.forEach(function(s){ if(s[7]){ put(s[0], s[5], s[1], s[7], fs); return; } var c = [[s[2], s[3], s[4]]]; if(s[6] != null) c.push([s[2], s[3] + 18, s[4]], [s[2], s[3] - 18, s[4]], [s[2] + (s[6] || 0), s[3] + 18, s[4]]); put(s[0], s[5], s[1], c, fs); });
      if(st.tab === 'rev'){
        var ax = st.axDir === 'h' ? 'y = ' + nv(st.kd).replace(/\.00$/, '') : 'x = ' + nv(st.kd).replace(/\.00$/, ''), nm = 'axis ' + ax;
        var ra = st.axDir === 'h' ? [[pl.r - 30, G.sy(st.kd) - 9, 'end'], [pl.r - 30, G.sy(st.kd) + 20, 'end'], [pl.l + 4, G.sy(st.kd) - 9, 'start'], [pl.l + 4, G.sy(st.kd) + 20, 'start']] : [[G.sx(st.kd) + 9, pl.t + 44, 'start'], [G.sx(st.kd) - 9, pl.t + 44, 'end'], [G.sx(st.kd) + 9, pl.b - 8, 'start'], [G.sx(st.kd) - 9, pl.b - 8, 'end']];
        put('axl', 'av2-lab is-rod', nm, ra, fs);
        if(G.barR) put('Rl', 'av2-lab is-R', 'R', v === 'x' ? [[G.barR[0] + 6, G.barR[1] + 4, 'start'], [G.barR[0] + 6, G.barR[1] + 22, 'start'], [G.barR[0] + 6, G.barR[1] - 14, 'start'], [G.barR[0] + 6, G.barR[1] + 40, 'start'], [G.barR[0] + 6, G.barR[1] - 32, 'start'], [G.barR[0] + 22, G.barR[1] + 4, 'start']] : [[G.barR[0], G.barR[1] - 6], [G.barR[0] + 18, G.barR[1] - 6], [G.barR[0] - 18, G.barR[1] - 6], [G.barR[0], G.barR[1] - 22], [G.barR[0] + 36, G.barR[1] - 6], [G.barR[0] - 36, G.barR[1] - 6]], fs);
        if(G.barr) put('rl', 'av2-lab is-r', 'r', v === 'x' ? [[G.barr[0] - 6, G.barr[1] + 4, 'end'], [G.barr[0] - 6, G.barr[1] + 22, 'end'], [G.barr[0] - 6, G.barr[1] - 14, 'end'], [G.barr[0] - 6, G.barr[1] + 40, 'end'], [G.barr[0] - 6, G.barr[1] - 32, 'end'], [G.barr[0] - 22, G.barr[1] + 4, 'end']] : [[G.barr[0], G.barr[1] + 16], [G.barr[0] + 18, G.barr[1] + 16], [G.barr[0] - 18, G.barr[1] + 16], [G.barr[0], G.barr[1] + 32], [G.barr[0] + 36, G.barr[1] + 16], [G.barr[0] - 36, G.barr[1] + 16]], fs);
      }
      if(st.tab === 'cross' && G.bars) put('sl', 'av2-lab is-s', 's', v === 'x' ? [[G.bars[0] + 6, G.bars[1] + 4, 'start'], [G.bars[0] + 6, G.bars[1] + 22, 'start']] : [[G.bars[0], G.bars[1] - 6], [G.bars[0] + 16, G.bars[1] - 6]], fs);
      if(st.tab === 'area' && st.sofar != null){ var acc = rnd(M.integral(function(t){ return A.hi(reg, t) - A.lo(reg, t); }, reg.a, Math.max(reg.a, Math.min(reg.b, st.sofar)), 1e-9), 2); put('acc', 'av2-lab is-acc', 'area so far ' + nv(acc), [[pl.r - 6, pl.t + 18, 'end'], [pl.l + 8, pl.t + 18, 'start'], [pl.r - 6, pl.b - 10, 'end']], fs); }
      // the solid beside the board
      // while the slice or the axis moves the solid is drawn from a lighter mesh; the full one once it rests
      if(st.tab !== 'area' && solid){ solid.set({ reg: reg, setup: setupOf(), u: ud }, Hu.dragging() || Hk.dragging() || !!tw || moving > 0); }
      Hu.place(); Hk.place();
      words(Vn);
    }

    /* ---------------------------------------------------- the cause line (from the values as printed) */
    function words(V){
      var v = reg.v, d = 'd' + v, parts;
      var tn = v === 'x' ? ['top', 'bottom'] : ['right', 'left'];
      if(st.tab === 'area') parts = [{ t: v + ' = ' + nv(V.u), role: 'ink' }, { t: tn[0] + ' ' + nv(V.tp) + ' − ' + tn[1] + ' ' + nv(V.bp), role: 'len' }, { t: 'strip ' + nv(V.len) + '·' + d, role: 'slice' }];
      else if(st.tab === 'rev'){
        var disc = V.rp === 0;
        parts = [{ t: 'R = ' + nv(V.Rp) + ', r = ' + nv(V.rp), role: 'R' }, { t: (disc ? 'disc πR² = ' : 'washer π(R² − r²) = ') + nv(V.area), role: 'slice' }, { t: 'adds ' + nv(V.area) + '·' + d, role: 'ink' }];
      } else parts = [{ t: 's = ' + nv(V.sp), role: 's' }, { t: SHAPE_W[st.shape][0] + ' ' + SHAPE_W[st.shape][1] + ' = ' + nv(V.area), role: 'slice' }, { t: 'adds ' + nv(V.area) + '·' + d, role: 'ink' }];
      cause.set(parts);
      svg.setAttribute('aria-label', 'The region between ' + (v === 'x' ? 'y = ' : 'x = ') + plainTex(reg.ftex) + ' and ' + (v === 'x' ? 'y = ' : 'x = ') + plainTex(reg.gtex) + ', with the slice at ' + v + ' = ' + nv(V.u) + '. ' + cause.text());
      if(solid) solid.label(st.tab === 'rev' ? 'The solid made by spinning the region about the axis ' + (st.axDir === 'h' ? 'y = ' : 'x = ') + nv(st.kd) + '; the slice is a ' + (V.rp === 0 ? 'disc' : 'washer') + '. Drag or use the arrow keys to turn it.' : 'The solid with ' + A.SHAPES[st.shape] + ' cross sections standing on the region. Drag or use the arrow keys to turn it.');
      refLater();
    }

    /* ---------------------------------------------------- the knobs */
    function knobAt(){ if(!G || !reg) return null; var u = st.ud; return reg.v === 'x' ? [G.B.x + G.sx(u), G.B.y + G.pl.b] : [G.B.x + G.pl.l, G.B.y + G.sy(u)]; }
    function axKnobAt(){ if(!G || st.tab !== 'rev') return null; return st.axDir === 'h' ? [G.B.x + G.pl.r - 12, G.B.y + G.sy(st.kd)] : [G.B.x + G.sx(st.kd), G.B.y + G.pl.t + 14]; }
    function uStep(){ return Math.max(0.01, niceStep(reg.b - reg.a, 40)); }
    var huO = { key: KEY, label: 'The slice: drag along the axis', value: 0.5, min: 0, max: 1, step: 0.01, hint: 'Drag', chip: false, // the cue "Drag the slice" says it; one cue, not two (review 2026-12-20)
      at: function(){ return knobAt(); },
      dir: function(){ return reg && reg.v === 'y' ? 90 : 0; },
      pick: function(px, py){ if(!G || !reg) return null; var u = reg.v === 'x' ? G.ix(px - G.B.x) : G.iy(py - G.B.y); return snapU(clamp(u, reg.a, reg.b)); },
      keys: function(v, k, big){ var s = uStep() * (big ? 5 : 1), to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 5 * uStep() : k === 'PageDown' ? v - 5 * uStep() : k === 'Home' ? reg.a : k === 'End' ? reg.b : null; return to == null ? null : snapU(clamp(to, reg.a, reg.b)); },
      valuetext: function(){ return cause.text(); }, chipSide: function(){ return reg && reg.v === 'y' ? 'right' : 'up'; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.u = v; glide('ud', v); tourDid('drag'); restLater(); }, onEnd: function(){ restLater(); } };
    var Hu = K.handle(layer, huO);
    var hkO = { key: KEY + '-axis', quiet: true, label: 'The axis of rotation: drag it to another line', value: 0, min: -10, max: 10, step: 0.25,
      at: function(){ return axKnobAt(); }, dir: function(){ return st.axDir === 'h' ? 90 : 0; },
      pick: function(px, py){ if(!G) return null; var k = st.axDir === 'h' ? G.iy(py - G.B.y) : G.ix(px - G.B.x), ks = allowedK(st.axDir), best = ks[0]; ks.forEach(function(q){ if(Math.abs(q - k) < Math.abs(best - k)) best = q; }); return best; },
      keys: function(v, k){ var ks = allowedK(st.axDir), i = ks.indexOf(v); if(i < 0) i = 0; var up = st.axDir === 'h' ? /Up|Right/.test(k) : /Right|Up/.test(k), dn = /Down|Left/.test(k); if(k === 'Home') return ks[0]; if(k === 'End') return ks[ks.length - 1]; if(up) return ks[Math.min(ks.length - 1, i + 1)]; if(dn) return ks[Math.max(0, i - 1)]; return null; },
      valuetext: function(v){ return (st.axDir === 'h' ? 'Axis y = ' : 'Axis x = ') + nv(v) + '. ' + cause.text(); },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.k = v; glide('kd', v); tourDid('axis'); restLater(); }, onEnd: function(){ restLater(); } };
    var Hk = K.handle(layer, hkO);
    // a full redraw of the solid once the controls have rested for 120 ms
    var moving = 0, restT = 0;
    function restLater(){ moving = 1; clearTimeout(restT); restT = setTimeout(function(){ moving = 0; if(!Hu.dragging() && !Hk.dragging() && !tw) draw(); else restLater(); }, 120); }
    function glide(key, v){
      var drag = (key === 'ud' ? Hu : Hk).dragging();
      if(drag || K.reduced()){ tw = null; st[key] = v; draw(); return; }
      tw = { key: key, from: st[key], to: v, t0: performance.now(), dur: key === 'kd' ? 300 : 240 }; if(!raf) raf = requestAnimationFrame(stepT);
    }
    function stepT(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; st[tw.key] = tw.from + (tw.to - tw.from) * e; if(u >= 1){ st[tw.key] = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(stepT); }
    svg.addEventListener('pointerdown', function(e){ if(e.target.closest('button')) return; userActs(); Hu.grab(e); });

    /* ---------------------------------------------------- the controls on the picture */
    segStrips.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; userActs(); player.stop(); st.inY = b.getAttribute('data-k') === 'y'; st.sofar = null; reload(true); });
    segAxis.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; userActs(); player.stop();
      var dir = b.getAttribute('data-k');
      if(!dirOk(dir)){ cause.take('A ' + (dir === 'v' ? 'vertical' : 'horizontal') + ' axis here needs the shell method, which is not in AB.'); say(dirWhy(dir)); return; }
      if(dir === st.axDir) return;
      st.axDir = dir; st.k = st.kd = defaultK(dir); tourDid('axis'); reload(true);
      // a new axis: the region is clamped on it again and turned all the way round
      if(st.spun) spinOnce(1.3);
    });
    segShape.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; userActs(); player.stop(); st.shape = b.getAttribute('data-k'); tourDid('shape'); syncSegs(); if(!K.reduced() && solid.el.animate) solid.el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 300 }); draw(); });
    function syncSegs(){
      segStrips.hidden = !stripsShown(); segAxis.hidden = st.tab !== 'rev'; segShape.hidden = st.tab !== 'cross';
      [].forEach.call(segStrips.querySelectorAll('button'), function(b){ b.setAttribute('aria-pressed', String((b.getAttribute('data-k') === 'y') === useY())); });
      [].forEach.call(segAxis.querySelectorAll('button'), function(b){ var k = b.getAttribute('data-k'); b.setAttribute('aria-pressed', String(k === st.axDir)); b.setAttribute('aria-disabled', String(!dirOk(k))); b.title = dirOk(k) ? '' : dirWhy(k); });
      [].forEach.call(segShape.querySelectorAll('button'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === st.shape)); });
    }

    /* ---------------------------------------------------- Sweep across, Spin it, Build it */
    var spinRaf = 0;
    function spinOnce(sec){
      if(K.reduced()){ st.phi = TAU; solid.sweep(TAU); draw(); return; }
      cancelAnimationFrame(spinRaf); var t0 = null;
      (function f(ts){ if(t0 == null) t0 = ts; var u = Math.min(1, (ts - t0) / (sec * 1000)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; st.phi = TAU * e; solid.sweep(st.phi, true); if(u < 1) spinRaf = requestAnimationFrame(f); else spinRaf = 0; })(performance.now());
    }
    function runGet(){ return st.tab === 'rev' ? st.phi / TAU : st.tab === 'area' ? (st.sofar == null ? 0 : (st.sofar - reg.a) / (reg.b - reg.a)) : (st.upto == null ? 1 : (st.upto - reg.a) / (reg.b - reg.a)); }
    function runSet(v){
      // spinning changes only the solid: the board and the words stay as they are
      if(st.tab === 'rev'){ st.phi = TAU * v; solid.sweep(st.phi, true); return; }
      var u = reg.a + (reg.b - reg.a) * v;
      if(st.tab === 'area'){ st.sofar = u; st.u = st.ud = u; Hu.value(snapU(u)); }
      else { st.upto = u; solid.upto(u, true); st.u = st.ud = u; Hu.value(snapU(u)); }
      draw();
    }
    function runStart(){
      var auto = st.auto; st.auto = false; if(!auto){ userActs(); tourDid('run'); } tw = null; cancelAnimationFrame(spinRaf); spinRaf = 0;
      if(st.tab === 'cross' && st.upto == null){ st.upto = reg.a; solid.upto(reg.a); }
      if(st.tab === 'area' && st.sofar == null) st.sofar = reg.a;
      if(!auto && window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' });
      return true;
    }
    function runEnd(){
      var v = reg.v, d = 'd' + v, I = 'the integral from ' + limTxt(reg.a) + ' to ' + limTxt(reg.b);
      if(st.tab === 'area'){ var ar = A.area(reg); st.sofar = reg.b; draw(); cause.take('Add every strip: A = ' + I + ' of (' + (v === 'x' ? 'top − bottom' : 'right − left') + ') ' + d + ' ' + valTxt(ar.total, 1) + (ar.pieces.length > 1 ? ' (split where the curves cross).' : '.')); }
      else if(st.tab === 'rev'){ st.spun = true; st.phi = TAU; solid.sweep(TAU); draw(); var hole = M.integral(function(t){ return A.radii(reg, axis(), t).r; }, reg.a, reg.b, 1e-8) > 1e-6; cause.take('Add every ' + (hole ? 'washer: V = π × ' + I + ' of (R² − r²) ' : 'disc: V = π × ' + I + ' of R² ') + d + ' ' + valTxt(A.volume(reg, setupOf()), 'pi') + '.'); }
      else { st.upto = null; solid.upto(null); draw(); cause.take('Add every slab: V = ' + I + ' of ' + SHAPE_W[st.shape][1] + ' ' + d + ' ' + valTxt(A.volume(reg, setupOf()), st.shape === 'square' ? 1 : st.shape === 'tri' ? 'sqrt3' : 'pi') + '.'); }
      say(cause.el.textContent);
    }
    function limTxt(x){ var e = A.exactTex(x); return e && !/\\pi/.test(e) && e.length < 14 ? plainTex(e) : nv(x, 3); }
    // "= 9/70 ≈ 0.129", "= 8", "= 9√3/280 ≈ 0.056", or "≈ 4.995" when there is no exact value (review 2026-12-20, must fix 1).
    // base: what the integral adds up (1, 'pi' or 'sqrt3'); cos-para's meeting points are found numerically, so it is never exact
    function valTxt(x, base){ return A.eqText(x, base, !!R0().approx); }

    /* ---------------------------------------------------- tabs, regions, layout */
    var PURPOSE = { area: 'Add thin strips, top minus bottom: that is the area.', rev: 'Spin each strip about the axis: a disc or a washer.', cross: 'Each strip is the base of a slab standing on the region.' };
    var RUN = { area: { play: 'Sweep across', again: 'Sweep again', rest: 'Sweep across' }, rev: { play: 'Spin it', again: 'Spin again', rest: 'Spin it' }, cross: { play: 'Build it', again: 'Build again', rest: 'Build it' } };
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); tw = null; cancelAnimationFrame(spinRaf); spinRaf = 0; st.tab = v; st.sofar = null; st.upto = null; solid.upto(null);
      if(v === 'rev'){ if(!dirOk(st.axDir)) st.axDir = dirOk('h') ? 'h' : 'v'; if(allowedK(st.axDir).indexOf(st.k) < 0) st.k = st.kd = defaultK(st.axDir); st.phi = st.spun ? TAU : 0; solid.sweep(st.phi); }
      reload(true);
      // the first visit to Spin it turns the region all the way round in front of the student (Spin it replays it)
      if(v === 'rev' && !st.spun) setTimeout(function(){ if(st.tab === 'rev' && !st.spun && !player.playing()){ st.auto = true; player.start(); } }, 120);
    }
    function reload(anim){
      stage.setAttribute('data-tab', st.tab); head.purpose(PURPOSE[st.tab]); if(player.labels) player.labels(RUN[st.tab]); player.paint && player.paint();
      var old = reg; region();
      if(!old || old.v !== reg.v || st.u < reg.a || st.u > reg.b) st.u = st.ud = snapU(reg.a + (reg.b - reg.a) * 0.5);
      st.kd = st.k;
      huO.min = reg.a; huO.max = reg.b; Hu.knob.setAttribute('aria-valuemin', String(+reg.a.toFixed(4))); Hu.knob.setAttribute('aria-valuemax', String(+reg.b.toFixed(4))); Hu.value(st.u);
      var ks = allowedK(st.axDir); hkO.min = ks[0]; hkO.max = ks[ks.length - 1]; Hk.knob.setAttribute('aria-valuemin', String(hkO.min)); Hk.knob.setAttribute('aria-valuemax', String(hkO.max)); Hk.value(st.k);
      Hk.hide(st.tab !== 'rev');
      syncSegs();
      layout(true);
      if(anim && !K.reduced() && scene.animate) scene.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick'); player.stop(); tw = null; st.rid = pick.value; st.sofar = null; st.upto = null; solid.upto(null);
      if(st.tab === 'rev'){ if(!dirOk(st.axDir)) st.axDir = dirOk('h') ? 'h' : 'v'; st.k = st.kd = defaultK(st.axDir); }
      else { st.k = st.kd = defaultK(dirOk('h') ? 'h' : 'v'); if(!dirOk(st.axDir)) st.axDir = dirOk('h') ? 'h' : 'v'; }
      reg = null; reload(true); say(R0().name + '. ' + cause.text());
    });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh + st.tab === lastWH && G) return;
      lastWH = W + 'x' + Hh + st.tab;
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack(); draw();
      if(st.tab !== 'area') solid.draw();
      refLater();
      if(cue.active()) cue.place();
      // the knobs are placed in shown px: place them again once the frame has settled
      requestAnimationFrame(function(){ Hu.place(); Hk.place(); if(cue.active()) cue.place(); });
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag the slice', side: 'above', at: function(){ var p = knobAt(); return p ? [p[0], p[1] - 28] : [0, 0]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    /* "Show me how": one short tour per tab, each pointing at that tab's real controls */
    function tourOf(tab){
      var first = { id: 'drag', text: 'Drag the slice along the axis (or press anywhere on the board). The line under the picture gives its ' + (tab === 'area' ? 'height, top minus bottom.' : tab === 'rev' ? 'radii and the area of its disc or washer.' : 'side and the area of its slab.'), target: function(){ return Hu.knob; } };
      var steps = tab === 'area' ? [first, { id: 'run', text: 'Sweep across adds every strip from one end to the other: that sum is the area.', target: function(){ return player.el; } }, { id: 'tab', text: 'Spin it and Cross sections turn the same strip into a disc, a washer or a slab, with the solid beside the board.', target: function(){ return tabs.el; } }]
        : tab === 'rev' ? [first, { id: 'axis', text: 'Drag the knob on the steel rod to move the axis (it never cuts through the region), or switch to a horizontal or vertical axis.', target: function(){ return Hk.knob; } }, { id: 'turn', text: 'Drag the solid to turn it. Spin it turns the region all the way round again.', target: function(){ return box3; } }]
        : [first, { id: 'shape', text: 'Pick the shape of the slabs: square, equilateral triangle or half disc (the strip is its side or diameter).', target: function(){ return segShape; } }, { id: 'run', text: 'Build it stands every slab from one end to the other; drag the solid to turn it.', target: function(){ return player.el; } }];
      return K.tour({ key: KEY + (tab === 'area' ? '' : '-' + tab), label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { area: tourOf('area'), rev: tourOf('rev'), cross: tourOf('cross') }, tour = { active: function(){ return tours.area.active() || tours.rev.active() || tours.cross.active(); }, stop: function(){ tours.area.stop(); tours.rev.stop(); tours.cross.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" (follows the setting; settles 300 ms after a change) */
    var ref = elA('div', 'ls-sec av2-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function texOf(s){ try{ return M.toTex(M.parse(s, { vars: [reg.v] })); }catch(e){ return s; } }
    function paren(t){ return /[+-]/.test(t.replace(/^-/, '')) ? '\\left(' + t + '\\right)' : t; }
    function lim(x){ var f = A.exactTex(x); return f && !/\\pi/.test(f) && f.length < 14 ? f : d3(x); }
    function dist(t, k){ var below = A.lo(reg, (reg.a + reg.b) / 2) >= k - 1e-9, Kt = String(+(+k).toFixed(2)); if(below) return k === 0 ? t : t + (k < 0 ? ' + ' + String(-Kt) : ' - ' + Kt); return k === 0 ? '-' + paren(t) : Kt + ' - ' + paren(t); }
    function refHtml(){
      if(!reg) return;
      var v = reg.v, D = 'd' + v, u = snapU(st.ud), fT = texOf(reg.f), gT = texOf(reg.g), fTop = reg.F(u) >= reg.Gf(u), topT = fTop ? fT : gT, botT = fTop ? gT : fT, Ii = '\\int_{' + lim(reg.a) + '}^{' + lim(reg.b) + '}';
      var row = function(k, x){ return '<tr><th scope="row">' + k + '</th><td class="r">' + x + '</td></tr>'; }, o = [], head2, nums = [];
      var lims = 'The curves meet at $' + v + ' = ' + [reg.a].concat(reg.cuts, [reg.b]).map(lim).join('$, $' + v + ' = ') + '$' + (R0().ends ? ' (the region also stops at a boundary line)' : '') + (R0().approx ? ' (found numerically).' : '.');
      if(st.tab === 'area'){
        var ar = A.area(reg), many = ar.pieces.length > 1, nf = 'f(' + v + ')', ng = 'g(' + v + ')';
        var pieces = ar.pieces.map(function(pc){ var t = pc.top === 'f' ? (many ? nf : fT) : (many ? ng : gT), b = pc.top === 'f' ? (many ? ng : gT) : (many ? nf : fT); return '\\int_{' + lim(pc.a) + '}^{' + lim(pc.b) + '}\\left(' + t + ' - ' + (many ? b : paren(b)) + '\\right)' + D; });
        head2 = '$A = ' + (many ? pieces.join(' + ') : pieces[0]) + ' \\approx ' + d3(ar.total) + '$';
        if(many) o.push(html('Name the curves: $' + nf + ' = ' + fT + '$ and $' + ng + ' = ' + gT + '$.'));
        o.push(html(lims), html('The strip at $' + v + ' = ' + nv(u) + '$ is a thin rectangle ' + (v === 'x' ? 'from the bottom curve to the top one: its height, top minus bottom,' : 'from the left curve to the right one: its length, right minus left,') + ' is ' + d3(A.hi(reg, u) - A.lo(reg, u)) + ', and its width is $' + D + '$.'),
          html('Adding every strip is the integral. ' + (many ? 'The curves cross inside, so the one on top changes: split there and take top minus bottom on each piece. One integral over the whole interval would give the net value ' + d3(ar.net) + ', not the area.' : 'Top minus bottom stays positive across the whole interval.')));
        nums.push(row('Area', d3(ar.total)));
      } else if(st.tab === 'rev'){
        var ax = axis(), q = A.radii(reg, ax, u), k = ax.at, val = A.volume(reg, setupOf()), farIsF = Math.abs(reg.F(u) - k) >= Math.abs(reg.Gf(u) - k), farT = farIsF ? fT : gT, nearT = farIsF ? gT : fT;
        var hole = M.integral(function(t){ return A.radii(reg, ax, t).r; }, reg.a, reg.b, 1e-8) > 1e-6, Rt = dist(farT, k), rt = dist(nearT, k);
        head2 = '$V = \\pi' + Ii + (hole ? '\\left[\\left(' + Rt + '\\right)^2 - \\left(' + rt + '\\right)^2\\right]' : '\\left(' + Rt + '\\right)^2') + D + ' \\approx ' + d3(val) + '$';
        o.push(html(lims), html('The strips are perpendicular to the axis (' + (ax.dir === 'h' ? 'the line $y = ' + nv(k) + '$' : 'the line $x = ' + nv(k) + '$') + '), so they spin into ' + (hole ? 'washers' : 'discs') + ' and you integrate in $' + v + '$.'),
          html('Measure each radius from the axis: the outer radius $R = ' + Rt + '$ reaches the farther curve' + (hole ? ', the inner radius $r = ' + rt + '$ the nearer one' : '; the other edge is on the axis, so there is no hole') + '. At $' + v + ' = ' + nv(u) + '$: $R = ' + d3(q.R) + '$' + (hole ? ', $r = ' + d3(q.r) + '$' : '') + '. Where the hole closes ($r = 0$) that one slice is a disc.'),
          html('A ' + (hole ? 'washer has area $\\pi R^2 - \\pi r^2 = \\pi\\left(R^2 - r^2\\right)$, not $\\pi(R - r)^2$' : 'disc has area $\\pi R^2$') + '. Its thickness is $' + D + '$; adding the slices gives the volume.'),
          html('The axis cannot cut through the region (its strips would not be discs or washers), so the rod stops at the region\'s edge. A vertical axis needs the region in $y$ and a horizontal one the region in $x$; the other way is the shell method, which is not in AP® Calculus AB.'));
        nums.push(row('Volume', d3(val)));
        if(hole){ var wrong = Math.PI * M.integral(function(t){ var z = A.radii(reg, ax, t); return (z.R - z.r) * (z.R - z.r); }, reg.a, reg.b, 1e-8); nums.push(row('With (R − r)² instead', d3(wrong) + ' (wrong)')); }
      } else {
        var val3 = A.volume(reg, setupOf()), kf = st.shape === 'square' ? 's^2' : st.shape === 'tri' ? '\\frac{\\sqrt{3}}{4}s^2' : '\\frac{\\pi}{8}s^2', sideT = topT + ' - ' + paren(botT);
        head2 = '$V = ' + Ii + (st.shape === 'square' ? '\\left(' + sideT + '\\right)^2' : st.shape === 'tri' ? '\\frac{\\sqrt{3}}{4}\\left(' + sideT + '\\right)^2' : '\\frac{\\pi}{8}\\left(' + sideT + '\\right)^2') + D + ' \\approx ' + d3(val3) + '$';
        o.push(html(lims), html('Each slab stands on the base, perpendicular to the $' + v + '$-axis. Its side is the width of the region there: $s = ' + sideT + '$.'),
          html('A ' + A.SHAPES[st.shape] + ' with ' + (st.shape === 'semi' ? 'diameter' : 'side') + ' $s$ has area $' + kf + '$' + (st.shape === 'semi' ? ' (radius $s/2$, half a circle)' : st.shape === 'tri' ? ' (height $\\frac{\\sqrt{3}}{2}s$, times half the base)' : '') + '. Integrate that area across the base.'));
        nums.push(row('Volume', d3(val3)));
      }
      var Vn = vals(u);
      var h = '<p class="av2-howref"><button type="button" class="tk2-how">Show me how</button></p><h3 class="ls-title-l">' + esc(R0().name) + (reg.v === 'y' ? ', in y' : '') + '</h3><p>' + html(head2) + '</p><ol class="av2-why">' + o.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>' +
        '<h3 class="ls-h">The numbers</h3><table class="av2-nums"><tbody>' + row('Limits and crossings', [reg.a].concat(reg.cuts, [reg.b]).map(d3).join(', ')) + row('The strip at ' + v + ' = ' + nv(u), (v === 'x' ? 'height ' : 'length ') + d3(Vn.top - Vn.bot)) + nums.join('') + '</tbody></table>' +
        '<h3 class="ls-h">How it is drawn</h3><p>The board and the solid come from the same two curves on equal scales. The numbers in the line under the picture are rounded to two places and each one is worked from the ones printed before it; the volume and the area here are adaptive Simpson integrals, to three places.</p>' +
        '<h3 class="ls-h">Keys</h3><p class="bt-small">On the slice: arrows step, Shift takes five steps, Home and End go to the ends. On the axis (Spin it): arrows move it a quarter unit, skipping the region. On the solid: arrows turn it, Home turns it back.</p>';
      ref.innerHTML = h;
      var b = ref.querySelector('.tk2-how'); if(b) b.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ pick.value = st.rid; reload(false); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); st.rid = 'sqrt-sq'; pick.value = st.rid; st.inY = false; st.spun = false; st.phi = 0; st.k = st.kd = 0; st.axDir = 'h'; st.shape = 'square'; reg = null; if(st.tab !== 'area'){ tabs.value('area'); setTab('area'); } else reload(true); }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } cancelAnimationFrame(spinRaf); spinRaf = 0; if(st.tab === 'rev' && st.phi > 0 && st.phi < TAU){ st.phi = TAU; st.spun = true; solid.sweep(TAU); } st.ud = st.u; st.kd = st.k; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, reg: function(){ return reg; }, vals: vals, snapU: snapU, allowedK: allowedK, cause: cause, Hu: Hu, Hk: Hk, player: player, solid: function(){ return solid; },
        setTab: function(v){ tabs.value(v); setTab(v); }, setRegion: function(id){ pick.value = id; pick.dispatchEvent(new Event('change')); },
        at: function(u){ tw = null; st.u = st.ud = u; Hu.value(u); draw(); }, axis: function(k){ tw = null; st.k = st.kd = k; Hk.value(k); draw(); },
        dir: function(d){ segAxis.querySelector('[data-k="' + d + '"]').click(); }, strips: function(d){ segStrips.querySelector('[data-k="' + d + '"]').click(); }, shape: function(s){ segShape.querySelector('[data-k="' + s + '"]').click(); },
        settle: function(){ tw = null; st.ud = st.u; st.kd = st.k; draw(); } }
    };
  }

  /* ===================================================== test yourself */
  function quiz(host, data){
    var o = { slug: 'area-volume', noun: 'drill', typeLabel: 'Kind of problem', textOnStage: true,
      types: [{ value: 'areaX', label: 'Area between curves (in x)' }, { value: 'areaY', label: 'Area between curves (in y)' }, { value: 'areaCross', label: 'Curves that cross three times' },
        { value: 'crossSq', label: 'Square cross sections' }, { value: 'crossTri', label: 'Triangle and semicircle cross sections' }, { value: 'discAxes', label: 'Discs about an axis' },
        { value: 'discOther', label: 'Discs about another line' }, { value: 'washerAxes', label: 'Washers about an axis' }, { value: 'washerOther', label: 'Washers about another line' }],
      generate: function(r, ctx, type){ return A.generate(r, ctx, type); },
      title: function(p){ return /^area/.test(p.type) ? 'Area between curves' : /^cross/.test(p.type) ? 'Volume with known cross sections' : 'Volume of a solid of revolution'; },
      extra: function(el, p, api){ QM.clear(); QM.last = {}; QA.paint = function(){}; api.fig = figure(el, p); QA.gauge = el.querySelector('.av-gauge'); QA.by = {}; },
      onStep: function(s, right, api){ if(api.fig) api.fig.after(s); },
      method: function(s, p){ return AMETHOD[s.key + (/^disc|^washer/.test(p.type) ? 'Rev' : '')] || AMETHOD[s.key] || ''; },
      onTry: function(s, t, api){ return avTry(s, t, api.problem); }
    };
    T.drill(host, data, o);
  }
  /* Test yourself is visual (docs/tool-audit-2026-10.md X1): a limit is a
     line across the region, an integrand, radius or side a curve against
     the right one, and an area or volume a number line; yours dashed, the
     right one solid. */
  var QM = T.tries(), QA = { paint: function(){}, reg: null, ax: null, gauge: null, by: {} };
  var AMETHOD = {
    lo: 'Find where the region starts: where its two boundaries meet (set them equal and solve), or a boundary line the problem gives.',
    hi: 'Find where the region ends: the other meeting point of the boundaries, or the given line.',
    ig: 'Top minus bottom (or right minus left): test a point between the limits to see which curve is farther out.',
    igRev: 'A disc is π R²; a washer is π(R² − r²). Square each radius first, then subtract.',
    R: 'A radius runs from the axis to a curve: the farther curve minus the axis line (or the line minus the curve).',
    side: 'The side of a cross section is the length across the base: top curve minus bottom curve.',
    Ax: 'Put the side into the area of the shape: s² for a square, (√3/4)s² for an equilateral triangle, (π/8)s² for a semicircle on its diameter.',
    A: 'Integrate the integrand between the limits (antiderivative, then top limit minus bottom limit).',
    V: 'Integrate the area of a slice between the limits. A disc or washer volume keeps its π.',
    setup: 'Where the curves cross, top and bottom swap: split the integral there so each piece is top minus bottom.'
  };
  function avTry(s, t, p){
    var reg = QA.reg, who = t.ok || t.shown ? 'right' : 'yours', mk = [], k = s.key, N = T.numText;
    if(!reg) return false;
    var val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value, vx = reg.v === 'x';
    if((k === 'lo' || k === 'hi') && isFinite(val)){
      mk.push(vx ? { vline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 'x = ' + N(val) } : { hline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 'y = ' + N(val) });
    } else if(t.fn && (k === 'R' || k === 'side' || (k === 'ig' && /^area/.test(p.type)))){
      // A length at each u, drawn up from the bottom curve (or out from the axis),
      // so it lands on the top curve exactly when it is right.
      var base = k === 'R' && QA.ax ? function(){ return QA.ax.at; } : reg.Gf, sg = k === 'R' && QA.ax ? (A.hi(reg, (reg.a + reg.b) / 2) >= QA.ax.at ? 1 : -1) : 1;
      var path = [];
      for(var i = 0; i <= 120; i++){ var u = reg.a + (reg.b - reg.a) * i / 120, w = base(u) + sg * t.fn(u); path.push(vx ? [u, w] : [w, u]); }
      mk.push({ path: path, who: who, label: who === 'yours' ? (k === 'R' ? 'your R from the axis' : vx ? 'yours, from the bottom curve' : 'yours, from the left curve') : '' });
    } else if((k === 'A' || k === 'V') && isFinite(val)){
      var list = (QA.by[k] || []).filter(function(m){ return m.who === 'yours'; }).concat([{ v: val, who: who }]);
      QA.by[k] = list;
      if(QA.gauge){ QA.gauge.hidden = false; QA.gauge.innerHTML = '<p class="av-gk">' + (k === 'A' ? 'Area' : 'Volume') + '</p>' + T.gauge(list); }
      return true;
    } else return false;
    if(!mk.length) return false;
    if(who === 'yours') QM.last[k] = mk; else if(QM.last[k]) mk = QM.last[k].concat(mk);
    QM.set(k, mk); QA.paint();
    return true;
  }
  /* sized(box, draw): draw(w, h) at a default size, again once the Tool
     Studio has placed the figure and whenever its box changes, so the SVG
     is drawn at the size it is shown (readable text on a phone). */
  function sized(box, draw, ratio){
    var last = '';
    function dims(){
      var st = box.closest && box.closest('.ls-drill-stage'), w = Math.round(box.clientWidth) || 480, h = st ? Math.round(box.clientHeight) : 0;
      if(!st || h < 140) h = st ? 140 : Math.round(Math.min(w * (ratio || 0.85), 460));
      return [Math.max(160, w), h];
    }
    function go(force){ var d = dims(), k = d.join('x'); if(k === last && !force) return; last = k; draw(d[0], d[1]); }
    draw(480, Math.round(480 * (ratio || 0.85)));
    setTimeout(function(){ go(true); }, 0);
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(box); }
  }
  function figure(el, p){
    var R = p.reg, reg = { id: 'q', v: R.v, f: R.top, g: R.bot, ftex: R.ttex, gtex: R.btex, F: M.fn(R.top, [R.v]), Gf: M.fn(R.bot, [R.v]), a: R.a, b: R.b, cuts: p.fig.cuts || [] };
    var ax = p.axis || null, vw = viewOf(reg, ax), done = [], solid = null, mid = (R.a + R.b) / 2, svg = null, F = null;
    el.innerHTML = '<div class="av-qfig"><figure class="cd-fig av-q2d"></figure><div class="av-q3d" hidden><div class="av-solid"></div><p class="av-turn">Drag to turn the solid</p></div></div><div class="av-gauge" hidden></div>';
    var fig2 = el.querySelector('.av-q2d');
    function curveLab(){
      var out = '';
      [['F', R.ttex], ['Gf', R.btex]].forEach(function(c, i){
        if(R.bot === '0' && i === 1) return;
        var u = R.a + (R.b - R.a) * (i ? 0.8 : 0.22), w = reg[c[0]](u), pt = reg.v === 'x' ? [F.sx(u), F.sy(w)] : [F.sx(w), F.sy(u)];
        out += '<text class="av-clab ' + (i ? 'av-g' : 'av-f') + '" x="' + r2(pt[0] + (reg.v === 'x' ? (i ? 10 : -10) : 10)) + '" y="' + r2(pt[1] + (i ? 18 : -10)) + '" text-anchor="' + (reg.v === 'x' && !i ? 'end' : 'start') + '">' + esc((reg.v === 'x' ? 'y = ' : 'x = ') + (window.ApCalcTex ? window.ApCalcTex.text(c[1]) : c[1])) + '</text>';
      });
      return out;
    }
    function overlay(){
      var shown = [];
      done.forEach(function(key){
        if(key === 'lo' || key === 'hi'){
          var x = key === 'lo' ? R.a : R.b;
          shown.push(reg.v === 'x' ? '<line class="av-lim" x1="' + r2(F.sx(x)) + '" x2="' + r2(F.sx(x)) + '" y1="' + F.pad.t + '" y2="' + (F.h - F.pad.b) + '"/><text class="av-limlab" x="' + r2(F.sx(x) + 4) + '" y="' + (F.h - F.pad.b - 6) + '">' + reg.v + ' = ' + clean(x, 3) + '</text>'
            : '<line class="av-lim" y1="' + r2(F.sy(x)) + '" y2="' + r2(F.sy(x)) + '" x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '"/><text class="av-limlab" x="' + (F.w - F.pad.r - 4) + '" y="' + r2(F.sy(x) - 4) + '" text-anchor="end">' + reg.v + ' = ' + clean(x, 3) + '</text>');
        }
      });
      if(done.some(function(k){ return k === 'ig' || k === 'R' || k === 'side'; })) shown.push(stripSvg(reg, F, mid, { axis: ax, cross: /^cross/.test(p.type) }));
      // X1: the student's tries (dashed) and the right answers (solid)
      shown.push(QM.svg(F));
      svg.querySelector('.av-dyn').innerHTML = shown.join('');
    }
    QA.paint = function(){ if(svg) overlay(); };
    QA.reg = reg; QA.ax = ax;
    sized(fig2, function(w, h){
      var spec = { label: 'The region in the problem' + (ax ? ', with the axis of rotation dashed' : ''), width: w, height: h, x: vw.x, y: vw.y, xLabel: 'x', yLabel: 'y' };
      fig2.innerHTML = P.svg(spec).replace('</svg>', '<g class="av-stat"></g><g class="av-dyn"></g></svg>');
      svg = fig2.querySelector('svg'); F = P.frame(spec);
      svg.querySelector('.av-stat').innerHTML = regionSvg(reg, F, { axis: ax }) + curveLab();
      overlay();
    });
    return { after: function(s){
      done.push(s.key); overlay();
      if(s.key === 'V' && (ax || p.fig.shape)){
        var box = el.querySelector('.av-q3d'); box.hidden = false; el.querySelector('.av-qfig').classList.add('has-3d');
        solid = Solid(box.querySelector('.av-solid'), { n: 44, m: 36 });
        var setup = ax ? { kind: 'rev', axis: ax } : { kind: 'cross', shape: p.fig.shape };
        requestAnimationFrame(function(){ solid.set({ reg: reg, setup: setup, u: mid }); solid.label('The solid of this problem, with one slice highlighted. Drag or use the arrow keys to turn it.'); });
        if(window.ResizeObserver){ new ResizeObserver(function(){ if(solid) solid.draw(); }).observe(box); }
      }
    } };
  }
})();
