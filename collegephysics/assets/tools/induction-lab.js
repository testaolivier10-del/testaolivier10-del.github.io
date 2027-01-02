/* Induction Lab (collegephysics/tools/induction-lab.html): docs/tools-v2-induction-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: only a changing flux makes a current, and the current works against the change. Tab 1: a bar magnet on a stick is
   slid through a copper ring. Tab 2: a copper loop on a stick is pulled across the field of a magnet. Under both, a strip of
   paper records the flux and the current while something happens.

   S.r and S.l are what is set (ring tab, loop tab); A is what the picture shows now. The current is worked out from how A moves
   in this very frame, so dots, arrows, numbers, strip and words never disagree. + is counterclockwise as you see it.
   Model: CphMath.inductionLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.inductionLab;
  if(!T || !X) return;
  var SLUG = 'induction-lab', esc = T.esc, PI = Math.PI, SLOW = 5, EPS = 0.012; // cm/s of the slide; amps too small to show
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = {
    light: { w0: '#E9F0F2', w1: '#CFDCE1', t0: '#E3C08A', t1: '#C99C5E', te: '#A87438', grain: '#9A6A30', slab: '#C9D0DC', slab2: '#AEB8C8', se: '#6F7C91', paper: '#FFFDF4', grid: '#E4DCC0', pe: '#B9AD86', tag: '#FFFFFF', ink: '#0B1B33', halo: 'rgba(255,255,255,.92)', flux: '#6A35A8', cur: '#A34E00', own: '#14733A', push: '#B3261E', dim: '#22323F' },
    dark: { w0: '#22323C', w1: '#141F27', t0: '#6E5029', t1: '#4B3516', te: '#2E2008', grain: '#2E1F08', slab: '#3B4657', slab2: '#2B3544', se: '#8C9BB3', paper: '#1A2730', grid: '#2C3D48', pe: '#5E7280', tag: '#13212B', ink: '#F6F3EA', halo: 'rgba(10,18,24,.88)', flux: '#CDA8FF', cur: '#FFC35A', own: '#7FE0A0', push: '#FF9C8C', dim: '#E6EDF1' } }, P;
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var AL = 32 * PI / 180, BE = 14 * PI / 180, ca = Math.cos(AL), sa = Math.sin(AL), cb = Math.cos(BE), sb = Math.sin(BE), HALF = 5.5, FL = X.lines(10), PH0 = -Math.atan2(sb, ca * cb);

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, r: { pole: 1 }, l: { B: -0.4 } }, tab = 'ring', G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'il-stage'), WHY = { ring: 'A magnet at rest drives no current. A change of flux does', loop: 'A current flows only while the flux through the loop changes' };
    var head = K.head({ purpose: WHY.ring, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'ring', items: [{ value: 'ring', label: 'Move a magnet', short: 'Magnet' }, { value: 'loop', label: 'Pull a loop', short: 'Loop' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'il-scene', '<svg class="il-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="il-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), layer = K.layer(scene);
    var grip = el('button', 'il-grip'); grip.type = 'button'; grip.setAttribute('aria-roledescription', 'draggable'); scene.appendChild(grip);
    var below = el('div', 'il-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the current flows this way' }), why = el('div', 'il-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 500); }

    /* ---- controls on the picture */
    var bar = el('div', 'il-bar'); scene.appendChild(bar);
    function key(cls, html, fn){ var b = el('button', 'il-b ' + cls, html); b.type = 'button'; b.addEventListener('click', fn); bar.appendChild(b); return b; }
    var go = key('il-go', 'Slide it', function(){ slide(); }), fb = key('il-flip', 'Flip magnet', function(){ flip(); });
    var vb = el('div', 'il-str'); vb.setAttribute('role', 'group'); vb.setAttribute('aria-label', 'Field strength'); var vm = el('button', 'il-vb', '−'), vt = el('span', 'il-vt'), vp = el('button', 'il-vb', '+'); vm.type = vp.type = 'button'; vm.setAttribute('aria-label', 'Weaker field'); vp.setAttribute('aria-label', 'Stronger field'); [vm, vt, vp].forEach(function(b){ vb.appendChild(b); }); bar.appendChild(vb);
    function strength(d){ var a = Math.abs(S.l.B), n = clamp(+(a + d * 0.2).toFixed(1), 0, 0.8); if(n === a) return; first(); if(A.gl) stopSlide(); S.l.B = (S.l.sg || (S.l.B > 0 ? 1 : -1)) * n; changed('strength'); } vm.addEventListener('click', function(){ strength(-1); }); vp.addEventListener('click', function(){ strength(1); });
    S.l.sg = -1;
    function flip(){ first(); tour.did('flip'); if(tab === 'loop'){ if(A.gl) stopSlide(); S.l.sg = -S.l.sg; S.l.B = -S.l.B; } else { stopSlide(); if(K.reduced()){ S.r.pole = -S.r.pole; park(); } else A.out = 1; } changed('flip'); }
    function changed(what){ bars(); T.event('collegephysics-tool-set', { tool: SLUG, what: what }); if(K.reduced() && tab === 'loop'){ var d = S.l.B - A.B; if(d){ A.dB = d > 0 ? 0.25 : -0.25; A.B = S.l.B; A.froz = true; A.I = now(); } } words(); run(); }
    /* the slide: slow enough to read; a second press stops it in the middle of the motion, with the current still drawn */
    function slide(){
      first(); tour.did('slide'); var R = range(); if(K.reduced()){ var at = [-0.45, 0, 0.45, 1], x = A.x / R, n = at.filter(function(z){ return z > x + 0.04; })[0]; if(n == null){ park(); words(); run(); return; } A.x = A.tx = n * R; A.froz = n < 1; A.v = n < 1 ? SLOW : 0; A.dB = 0; A.I = now(); if(n === 1) A.I = 0; bars(); words(); paint(); return; }
      if(!A.gl){ A.gl = A.x > R - 1.5 ? -1 : 1; A.froz = false; } else A.froz = !A.froz; bars(); words(); run(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'slide' });
    }
    function stopSlide(){ A.gl = 0; A.froz = false; A.tx = A.x; bars(); }
    function park(){ A.x = A.tx = -range(); A.v = A.I = A.dB = 0; A.gl = 0; A.froz = false; A.hist = []; bars(); }

    /* the magnet, or the loop, is a real button over the picture */
    (function(){ var on = false, off = 0; grip.addEventListener('pointerdown', function(e){ if(e.button || S.q) return; on = true; stopSlide(); off = A.x - unX(toPic(e)); try{ grip.setPointerCapture(e.pointerId); }catch(z){} grip.classList.add('is-on'); first(); });
      grip.addEventListener('pointermove', function(e){ if(!on) return; var R = range(); A.tx = clamp(unX(toPic(e)) + off, -R, R); if(Math.abs(A.tx - A.x) > 0.6) tour.did('drag'); run(); }); function end(){ on = false; grip.classList.remove('is-on'); } grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
      grip.addEventListener('keydown', function(e){ var R = range(), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key], v = e.key === 'Home' ? -R : e.key === 'End' ? R : d ? A.tx + d * (e.shiftKey ? 4 : 1.5) : null; if(v == null) return; e.preventDefault(); stopSlide(); first(); tour.did('drag'); A.tx = clamp(v, -R, R); run(); }); })();
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function unX(p){ return (p[0] - G.cx) / (G.s * (tab === 'ring' ? ca : 1)); }
    function range(){ return G ? G.rng : 12; }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(vh < 540 && vw > vh){ scene.style.height = clamp(vh - 66, 270, 440) + 'px'; return; } // a phone on its side
      if(S.q){ scene.style.height = (ph ? 320 : 430) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 440 : 540, ph ? 560 : 760) + 'px';
    }
    function view(){ return S.q ? S.q.p.st.view : tab === 'ring' ? 'ring' : 'face'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var old = G && !S.q ? A.x / G.rng : null, g = { W: w, H: h, nar: w < 620 }, q = S.q; g.sh = q ? 0 : h < 400 ? 78 : g.nar ? 104 : clamp(Math.round(h * 0.23), 104, 136); g.top = q ? 0 : 54; g.vb = h - g.sh - (g.sh ? 8 : 0); g.cx = w / 2; g.cy = (g.top + g.vb) / 2;
      if(view() === 'ring'){ g.s = Math.min((g.vb - g.top) / 13.6, w / (g.nar ? 25 : 34)); g.rng = Math.min(14, w / (2 * g.s * ca) - HALF - 0.4); g.cy -= g.s * (q ? 0.9 : 1); if(q){ var a = q.p.st, e = X.at(a, X.T0), xs = []; [a, e].concat(q.p.after ? X.at(q.p.after, X.T0) : []).forEach(function(z){ xs.push(z.mx - HALF - 1.4, z.mx + HALF + 1.4, z.rx - 4, z.rx + 4); }); var lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs); g.s = Math.min((g.vb - g.top) / 14.6, (w - 16) / ((hi - lo) * ca)); g.cx = w / 2 - (lo + hi) / 2 * ca * g.s; } }
      else if(view() === 'face'){ if(!q){ g.sm = w < 800; g.fx = g.sm ? 4.6 : 6; g.lw = g.sm ? 5.6 : 8; g.s = Math.min((g.vb - g.top - 14) / 11.8, w / (g.sm ? 21.6 : 34)); g.rng = Math.min(13, w / (2 * g.s) - g.lw / 2 - 0.4); } else { var B = bounds(q); g.s = Math.min((w - (g.nar ? 26 : 60)) / (B[2] - B[0]), (h - (g.nar ? 22 : 40)) / (B[3] - B[1]), 46); g.cx = w / 2 - (B[0] + B[2]) / 2 * g.s; g.cy = h / 2 + (B[1] + B[3]) / 2 * g.s; } }
      G = g; bg = null; if(old == null || A.hist.length === 0 && !S.q && !A.gl && A.v === 0 && old < -0.9){ if(!S.q) park(); } else A.x = A.tx = old * g.rng; put(); paint();
    }
    function bounds(q){ // what a problem shows, now and while it plays, in cm
      var o = [1e9, 1e9, -1e9, -1e9], add = function(a, b, c, d){ o = [Math.min(o[0], a), Math.min(o[1], b), Math.max(o[2], c), Math.max(o[3], d)]; }; [q.p.st, q.p.after].filter(Boolean).forEach(function(st){ [st, X.at(st, X.T0)].forEach(function(z){ var L = z.loop, m = 1.1; add(L.cx - L.w / 2 - m, L.cy - L.h / 2 - m, L.cx + L.w / 2 + m, L.cy + L.h / 2 + m); var f = z.field; if(f.kind === 'box') add(f.x0 - 0.4, f.y0 - 0.4, f.x1 + 0.4, f.y1 + 0.4); if(f.kind === 'wire') add(-1.6, -1.6, 1.6, 1.6); if(f.kind === 'coil') add(-f.R - 1.2, -f.R - 1.2, f.R + 1.2, f.R + 1.2); }); }); if(q.p.type === 'emf'){ o[1] -= 2.2; o[3] += 1.6; o[0] -= 2.6; } if(q.p.type === 'force'){ o[0] -= 1.5; o[2] += 1.5; o[1] -= 1; o[3] += 1; } return o;
    }
    function p3(x, y, z){ return [G.cx + G.s * (x * ca - z * sa), G.cy - G.s * (-x * sa * sb + y * cb - z * ca * sb)]; }
    function p2(x, y){ return [G.cx + x * G.s, G.cy - y * G.s]; }
    function put(){ if(!G) return; grip.hidden = !!S.q; if(S.q) return; var c, w, h; if(tab === 'ring'){ c = p3(A.x, 0, 0); w = 2 * HALF * ca * G.s + 24; h = Math.max(56, 3.6 * G.s); } else { c = p2(A.x, 0); w = G.lw * G.s + 26; h = 7 * G.s + 26; } grip.style.left = c[0] - w / 2 + 'px'; grip.style.top = c[1] - h / 2 + 'px'; grip.style.width = w + 'px'; grip.style.height = h + 'px'; if(cue.active()) cue.place(); }

    /* ================================================================ what moves */
    var A = { x: -12, tx: -12, v: 0, B: S.l.B, dB: 0, I: 0, ph: 0, gl: 0, froz: false, out: 0, a: 1, hist: [], t: 0, idle: 9, qt: 0, imax: 0.5, fmax: X.RING.phi0 }, raf = 0, last = 0, seen = true, wt = 0;
    function st(){ // the set-up as it is drawn in this frame
      var q = S.q; if(q) return X.at(playing(q), q.done ? A.qt : 0); if(tab === 'ring') return { view: 'ring', pole: S.r.pole, mx: A.x, rx: 0, vm: A.v, vr: 0 };
      var B = Math.abs(A.B) < 1e-3 ? (A.dB || S.l.sg) > 0 ? 1e-3 : -1e-3 : A.B; return { view: 'face', field: { kind: 'box', x0: G ? -G.fx : -6, x1: G ? G.fx : 6, y0: -5.4, y1: 5.4, B: B }, k: A.dB / B, loop: { shape: 'rect', cx: A.x, cy: 0, w: G ? G.lw : 8, h: 7 }, v: [A.v, 0] };
    }
    function playing(q){ return q.done && q.p.after || q.p.st; }
    function now(){ var z = st(); if(z.view === 'face' && !z.v[0] && !z.k) return 0; var i = -X.rate(z) / (z.view === 'ring' ? X.RING.R : X.LOOP.R); return Math.abs(i) < EPS ? 0 : i; }
    function run(){ if(!G) return; if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, on = false; last = t; var q = S.q;
      if(q) on = quizTick(q, dt);
      else {
        if(A.out){ A.a -= dt * 5; on = true; if(A.a <= 0){ A.a = 0; A.out = 0; S.r.pole = -S.r.pole; park(); words(); } } else if(A.a < 1){ A.a = Math.min(1, A.a + dt * 5); on = true; }
        if(!A.froz){
          var x0 = A.x, R = range(); if(A.gl){ A.x += A.gl * SLOW * dt; if(Math.abs(A.x) >= R && A.gl * A.x > 0){ A.x = A.gl * R; A.gl = 0; bars(); } A.tx = A.x; } else { var d = A.tx - A.x; A.x = Math.abs(d) < 0.02 ? A.tx : A.x + clamp(d * (1 - Math.exp(-dt * 11)), -90 * dt, 90 * dt); }
          var vn = (A.x - x0) / dt; A.v += (vn - A.v) * (1 - Math.exp(-dt / 0.06)); if(!vn && Math.abs(A.v) < 0.25) A.v = 0; if(tab === 'loop'){ var b0 = A.B, e = S.l.B - A.B; A.B = Math.abs(e) <= 0.25 * dt ? S.l.B : A.B + (e > 0 ? 1 : -1) * 0.25 * dt; A.dB = (A.B - b0) / dt; } else A.dB = 0;
          A.I = now(); A.idle = A.I || A.v || A.dB ? 0 : A.idle + dt; if(A.idle < 0.7){ A.t += dt; var z = st(); A.hist.push([A.t, Math.abs(z.field ? z.field.B : 1) < 2e-3 ? 0 : X.flux(z), A.I]); while(A.hist.length && A.hist[0][0] < A.t - 6.5) A.hist.shift(); on = true; }
          if(!K.reduced()) A.ph += dots(A.I) * dt; if(A.I || A.v || A.gl || A.tx !== A.x) on = true;
        }
        var m = tab === 'ring' ? 0.5 : 2.4; A.hist.forEach(function(h){ m = Math.max(m, Math.abs(h[2]) * 1.08); }); A.imax += (m - A.imax) * (1 - Math.exp(-dt * 6)); var fm = tab === 'ring' ? X.RING.phi0 : Math.max(0.4, Math.abs(S.l.B), Math.abs(A.B)) * 7e-4 * (G ? G.lw : 8); A.fmax += (fm - A.fmax) * (1 - Math.exp(-dt * 6)); wt += dt; if(wt > 0.12 || !on){ wt = 0; words(!0); }
      }
      put(); paint(); if(on && seen && !document.hidden) raf = requestAnimationFrame(tick); else if(!q) words();
    }
    function dots(i){ var z = view() === 'ring' ? 0.5 : 2; return (i > 0 ? 1 : -1) * 12 * Math.tanh(Math.abs(i) / z * 0.75); } // cm/s along the wire
    function quizTick(q, dt){ var on = false, s0 = q.p.st.view === 'graph' ? 0 : X.sense(playing(q)); if(q.done && q.go){ A.qt = Math.min(X.T0, A.qt + dt); on = A.qt < X.T0; if(!on) q.go = false; if(s0){ A.ph += s0 * 7 * dt; } } else if(q.p.type === 'back' && !q.done && !K.reduced()){ A.ph += q.p.shown * 7 * dt; on = true; } return on; }

    /* ================================================================ the picture */
    var TAGS = [];
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 900) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = o.halo; c.strokeText(t, x, y + 0.5); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y + 0.5); }
    function tag(c, x, y, t, col, o){ o = o || {}; var fs = o.s || (G.nar ? 13 : 15.5); c.font = '900 ' + fs + 'px ' + font; TAGS.push({ x: x, y: y, w: c.measureText(t).width + 15, h: fs + 10, t: t, col: col, fs: fs, a: o.a == null ? 1 : o.a }); }
    function layTags(c){
      var lo = G.top + (S.q ? 4 : 0), hi = G.vb - 4; for(var n = 0; n < 16; n++) TAGS.forEach(function(a, i){ TAGS.forEach(function(b, j){ if(i === j) return; var ox = (a.w + b.w) / 2 + 5 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 5 - Math.abs(a.y - b.y); if(ox <= 0 || oy <= 0) return; if(oy <= ox) a.y += (a.y < b.y || a.y === b.y && i < j ? -oy : oy) / 2; else a.x += (a.x < b.x ? -ox : ox) / 2; }); a.x = clamp(a.x, a.w / 2 + 6, G.W - a.w / 2 - 6); a.y = clamp(a.y, lo + a.h / 2, hi - a.h / 2); });
      TAGS.forEach(function(a){ c.globalAlpha = a.a; rr(c, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, a.h / 2); c.fillStyle = P.tag; c.fill(); c.lineWidth = 2; c.strokeStyle = a.col; c.stroke(); txt(c, a.x, a.y, a.t, { s: a.fs, fg: a.col }); }); c.globalAlpha = 1; A.tags = TAGS; TAGS = [];
    }
    function arrow(c, x, y, dx, dy, w, col, a){ var L = Math.hypot(dx, dy); if(L < 4 || a <= 0) return; var u = [dx / L, dy / L], hd = Math.min(w * 2.6, L * 0.62), hw = hd * 0.62, bx = x + dx - u[0] * hd * 0.86, by = y + dy - u[1] * hd * 0.86; c.globalAlpha = a; [[w + 4, hw + 3, P.halo, 3], [w, hw, col, 0]].forEach(function(z){ c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.lineWidth = z[0]; c.lineCap = 'round'; c.strokeStyle = z[2]; c.stroke(); c.beginPath(); c.moveTo(x + dx + u[0] * z[3], y + dy + u[1] * z[3]); c.lineTo(x + dx - u[0] * hd - u[1] * z[1], y + dy - u[1] * hd + u[0] * z[1]); c.lineTo(x + dx - u[0] * hd + u[1] * z[1], y + dy - u[1] * hd - u[0] * z[1]); c.closePath(); c.fillStyle = z[2]; c.fill(); }); c.globalAlpha = 1; }
    function back(){ // wall and table, or the table from above, or squared paper; drawn once
      if(bg) return bg; var v = bg = document.createElement('canvas'), c = v.getContext('2d', { alpha: false }), g, i, r = M.rng(5), k = view(); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      if(k === 'ring'){ var ty = G.cy + G.s * 6.1; g = c.createLinearGradient(0, 0, 0, ty); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); g = c.createLinearGradient(0, ty, 0, G.H); g.addColorStop(0, P.t0); g.addColorStop(0.5, P.t1); c.fillStyle = g; c.fillRect(0, ty, G.W, G.H - ty); c.fillStyle = P.te; c.globalAlpha = 0.55; c.fillRect(0, ty, G.W, 2.5); c.globalAlpha = 1; wood(c, r, ty + 8, G.H, 9); }
      else if(k === 'face'){ g = c.createLinearGradient(0, 0, G.W, G.H); g.addColorStop(0, P.t0); g.addColorStop(1, P.t1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); wood(c, r, 0, G.H, 26); }
      else { c.fillStyle = P.paper; c.fillRect(0, 0, G.W, G.H); }
      return v;
    }
    function wood(c, r, y0, y1, n){ c.strokeStyle = P.grain; c.lineCap = 'round'; for(var i = 0; i < n; i++){ var y = mix(y0, y1, (i + 0.5) / n + (r() - 0.5) * 0.03); c.globalAlpha = 0.08 + 0.1 * r(); c.lineWidth = 0.8 + r() * 1.6; c.beginPath(); c.moveTo(-10, y); c.bezierCurveTo(G.W * 0.3, y + 9 * (r() - 0.5), G.W * 0.6, y - 12 * (r() - 0.5), G.W + 20, y + 6 * (r() - 0.5)); c.stroke(); } c.globalAlpha = 1; }
    function quad(c, a, fill, edge){ c.beginPath(); a.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); if(edge){ c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = edge; c.stroke(); } }
    function box(c, x0, x1, r, f, t, e, edge){ quad(c, [p3(x0, r, r), p3(x1, r, r), p3(x1, r, -r), p3(x0, r, -r)], t, edge); quad(c, [p3(x0, -r, r), p3(x1, -r, r), p3(x1, r, r), p3(x0, r, r)], f, edge); if(e) quad(c, [p3(x1, -r, r), p3(x1, -r, -r), p3(x1, r, -r), p3(x1, r, r)], e, edge); }
    function magnet(c, x, pole, hs, a){
      var N = ['#D8362C', '#F0655B', '#A3211A', '#5E0E0A'], Z = ['#2F6FC0', '#5B97DE', '#1D4C8C', '#0D2A52'], L = pole > 0 ? Z : N, R = pole > 0 ? N : Z, stick = function(){ if(hs < 0) box(c, -60, x - HALF, 0.36, '#B98546', '#DDB071', null, '#6B4517'); else box(c, x + HALF, 60, 0.36, '#B98546', '#DDB071', '#8C5F2A', '#6B4517'); }, r = 1.2, fs = Math.max(15, G.s * 1.35);
      c.globalAlpha = a; if(hs < 0) stick(); box(c, x - HALF, x, r, L[0], L[1], null, L[3]); box(c, x, x + HALF, r, R[0], R[1], R[2], R[3]); if(hs > 0) stick(); [[-HALF / 2, pole > 0 ? 'S' : 'N'], [HALF / 2, pole > 0 ? 'N' : 'S']].forEach(function(z){ var q = p3(x + z[0], 0, r); txt(c, q[0], q[1], z[1], { s: fs, fg: '#fff' }); }); c.globalAlpha = 1;
    }
    var CARDS = {}; // a sheet of paper with its soft shadow, painted once: a blurred shadow in every frame is slow
    function sheet(c, id, x, y, w, h, r, blur, col, fill){
      var k = [w, h, dpr, fill].join(), o = CARDS[id], m = 20; if(!o || o.k !== k){ o = CARDS[id] = { k: k, v: document.createElement('canvas') }; o.v.width = Math.ceil((w + 2 * m) * dpr); o.v.height = Math.ceil((h + 2 * m) * dpr); var d = o.v.getContext('2d'); d.scale(dpr, dpr); d.shadowColor = col; d.shadowBlur = blur * dpr; d.shadowOffsetY = 3 * dpr; rr(d, m, m, w, h, r); d.fillStyle = fill; d.fill(); }
      c.drawImage(o.v, x - m, y - m, o.v.width / dpr, o.v.height / dpr);
    }
    var LN = null; // the lines around a magnet at 0, one path for each: they are moved, not drawn anew
    function linePaths(){
      if(LN && LN.G === G) return LN; LN = { G: G, L: FL.map(function(L){ return [1, -1].map(function(u){ var o = new Path2D(), pen = false, tip = null; L.forEach(function(p, i){ if(i && Math.abs(p[0] - L[i - 1][0]) > 3) pen = false; var q = p3(p[0], u * p[1], 0); if(q[1] < -4 * G.s || q[1] > G.H + 4 * G.s || q[0] < -G.W || q[0] > 2 * G.W){ pen = false; return; } if(pen) o.lineTo(q[0], q[1]); else o.moveTo(q[0], q[1]); pen = true; });
        for(var i = 1; i < L.length; i++) if(L[i - 1][0] >= 0 && L[i][0] < 0 && Math.abs(L[i][0] - L[i - 1][0]) < 3){ tip = p3(0, u * L[i][1], 0); break; } return { p: o, tip: tip }; }); }) }; return LN;
    }
    function lines(c, x, pole, rx, a){ // each line carries a tenth of the magnet's flux; the ones that thread the ring are bold
      var N = linePaths().L, mx = x * ca * G.s, my = x * sa * sb * G.s, an = Math.atan2(sa * sb, ca) + (pole > 0 ? PI : 0); c.strokeStyle = c.fillStyle = P.flux; c.lineJoin = 'bevel';
      FL.forEach(function(L, n){ var on = X.linked(L, rx - x) !== 0, z = on ? (G.nar ? 7 : 9) : (G.nar ? 4.5 : 6); c.lineWidth = on ? (G.nar ? 2.6 : 3.4) : (G.nar ? 1.1 : 1.4); c.globalAlpha = a * (on ? 0.92 : 0.38); N[n].forEach(function(o){ c.save(); c.translate(mx, my); c.stroke(o.p); if(o.tip && o.tip[1] + my > -9 && o.tip[1] + my < G.vb + 9){ c.translate(o.tip[0], o.tip[1]); c.rotate(an); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * 0.7, -z * 0.72); c.lineTo(-z * 0.7, z * 0.72); c.closePath(); c.fill(); } c.restore(); }); }); c.globalAlpha = 1;
    }
    function wire(c, pts, w, closed){ [[w + 3.4, '#5A2A0C'], [w, '#C9743A'], [w * 0.34, '#F6B98A']].forEach(function(z, k){ c.beginPath(); pts.forEach(function(p, i){ var o = k === 2 ? w * 0.16 : 0; if(i) c.lineTo(p[0] - o, p[1] - o); else c.moveTo(p[0] - o, p[1] - o); }); if(closed) c.closePath(); c.lineWidth = z[0]; c.strokeStyle = z[1]; c.lineJoin = 'round'; c.lineCap = closed ? 'round' : 'butt'; c.stroke(); }); }
    function charge(c, p){ c.beginPath(); c.arc(p[0], p[1], G.nar ? 3.4 : 4.3, 0, 7); c.fillStyle = '#FFE27A'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#4A2A06'; c.stroke(); }
    function chev(c, p, ang, a){ var z = G.nar ? 11 : 14; c.save(); c.globalAlpha = a; c.translate(p[0], p[1]); c.rotate(ang); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * 0.72, -z * 0.82); c.lineTo(-z * 0.72, z * 0.82); c.closePath(); c.fillStyle = '#FFC52E'; c.lineWidth = 2.4; c.strokeStyle = '#4A2A06'; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); }
    function ring(c, rx, near, I, a){ // one half of the ring: the far one goes behind the magnet
      var pts = [], i, f0 = PH0 + (near ? 0 : PI), a0 = X.RING.a, w = Math.max(9, G.s * 0.5), at = function(f){ return p3(rx, a0 * Math.cos(f), a0 * Math.sin(f)); }, n = 24; for(i = 0; i <= 40; i++) pts.push(at(f0 + PI * i / 40)); wire(c, pts, w);
      var half = function(f){ var g = ((f - PH0) % (2 * PI) + 2 * PI) % (2 * PI); return g < PI === near; }; for(i = 0; i < n; i++){ var f = 2 * PI * i / n + A.ph / a0; if(half(f)) charge(c, at(f)); }
      if(I) [0.18, 0.5, 0.82].forEach(function(u){ if(!near && u === 0.5) u = 0.5; var f = f0 + PI * u, p = at(f), q = at(f + 0.03 * X.sgn(I)); chev(c, p, Math.atan2(q[1] - p[1], q[0] - p[0]), a); });
    }
    function stand(c, rx){ var b = p3(rx, -5.2, 0), f = p3(rx, -7.1, 0), w = G.s * 0.42; c.fillStyle = 'rgba(40,20,0,.2)'; c.beginPath(); c.ellipse(f[0] + 5, f[1] + 5, G.s * 2.3, G.s * 0.62, 0, 0, 7); c.fill(); c.fillStyle = '#7C5423'; c.beginPath(); c.ellipse(f[0], f[1] + 3, G.s * 2.1, G.s * 0.55, 0, 0, 7); c.fill(); c.fillStyle = '#B98546'; c.beginPath(); c.ellipse(f[0], f[1] - 1, G.s * 2.1, G.s * 0.55, 0, 0, 7); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5B3A10'; c.stroke(); c.fillStyle = '#9A6B33'; c.fillRect(b[0] - w / 2, b[1], w, f[1] - b[1]); c.strokeRect(b[0] - w / 2, b[1], w, f[1] - b[1]); }
    function strong(I){ return clamp(Math.abs(I) / (view() === 'ring' ? 0.08 : 0.3), 0, 1); }
    function ringScene(c, z, I, o){ // o: a (alpha), own (show the ring's own field), vals, move
      var hs = S.q ? (z.mx > z.rx ? 1 : -1) : -1, a = strong(I), top = p3(z.rx, X.RING.a, 0); lines(c, z.mx, z.pole, z.rx, o.a); stand(c, z.rx); ring(c, z.rx, false, I, a);
      magnet(c, z.mx, z.pole, hs, o.a); if(I && o.own){ var d = X.sgn(I), l = 3.1; [0.56, -0.56].forEach(function(u){ var p = p3(z.rx - d * l, u * X.RING.a, 0), q = p3(z.rx + d * l, u * X.RING.a, 0); arrow(c, p[0], p[1], q[0] - p[0], q[1] - p[1], G.nar ? 5 : 7, P.own, a); }); }
      ring(c, z.rx, true, I, a); if(I && o.own && a > 0.5){ var e = p3(z.rx, -0.56 * X.RING.a, 0); tag(c, e[0] + X.sgn(I) * G.s * 5.4, e[1] + G.s * 1.5, 'ring’s own field', P.own, { s: G.nar ? 12.5 : 14.5 }); }
      if(o.vals && a > 0.5) tag(c, top[0], top[1] - (G.nar ? 20 : 25), (o.vals === 2 ? '' : X.amps(I) + ', ') + X.WORD[X.sgn(I)], P.cur);
      var my = 2.6; [[z.vm, z.mx], [z.vr, z.rx]].forEach(function(m, k){ if(!o.move || Math.abs(m[0]) < 0.4) return; var L = S.q ? 1.6 * m[0] / 2 : 4 * Math.tanh(m[0] / 9), p = k ? p3(m[1], -6.0, 0) : p3(m[1] - L / 2, my, 0); if(k) p[0] += X.sgn(m[0]) * G.s * 0.6; arrow(c, p[0], p[1], L * G.s * ca, k ? 0 : L * G.s * sa * sb, G.nar ? 5 : 6.5, P.dim, 1); });
    }
    function mark(c, x, y, r, out, col, w){ c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; if(out){ c.beginPath(); c.arc(x, y, r * 0.42, 0, 7); c.fillStyle = col; c.fill(); } else { var k = r * 0.72; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); } }
    function faceField(c, z){
      var f = z.field, d = Math.max(G.nar ? 26 : 34, G.s * 1.8), a, b, x, y; if(f.kind === 'box' || f.kind === 'wide'){
        if(f.kind === 'box'){ a = p2(f.x0, f.y1); b = p2(f.x1, f.y0); sheet(c, 'slab', a[0] - 5, a[1] - 5, b[0] - a[0] + 10, b[1] - a[1] + 10, 10, 12, 'rgba(30,20,5,.4)', P.slab2); rr(c, a[0], a[1], b[0] - a[0], b[1] - a[1], 4); c.fillStyle = P.slab; c.fill(); c.lineWidth = 2; c.strokeStyle = P.se; c.stroke(); } else { a = [0, 0]; b = [G.W, G.H]; c.fillStyle = P.slab; c.fillRect(0, 0, G.W, G.H); }
        var nx = Math.max(2, Math.round((b[0] - a[0]) / d)), ny = Math.max(2, Math.round((b[1] - a[1]) / d)), B = Math.abs(f.B), r = clamp(3 + 13 * Math.sqrt(B), 0, d * 0.4); if(B > 0.005) for(x = 0; x < nx; x++) for(y = 0; y < ny; y++) mark(c, a[0] + (x + 0.5) * (b[0] - a[0]) / nx, a[1] + (y + 0.5) * (b[1] - a[1]) / ny, r, f.B > 0, P.flux, Math.max(1.6, r * 0.24)); return; }
      if(f.kind === 'coil'){ var R = f.R * G.s, o = p2(0, 0); for(x = -6; x <= 6; x++) for(y = -6; y <= 6; y++){ var X0 = x * d, Y0 = y * d; if(Math.hypot(X0, Y0) < R - 16) mark(c, o[0] + X0, o[1] + Y0, 8 * Math.min(1.5, Math.sqrt(Math.abs(f.I / S.q.p.st.field.I))), f.I > 0, P.flux, 2.2); } var pts = []; for(x = 0; x < 72; x++) pts.push([o[0] + R * Math.cos(x * PI / 36), o[1] - R * Math.sin(x * PI / 36)]); wire(c, pts, G.nar ? 12 : 15, true); [0.12, 0.62, 1.12, 1.62].forEach(function(u){ var h = u * PI, g = X.sgn(f.I); head2(c, [o[0] + R * Math.cos(h), o[1] - R * Math.sin(h)], Math.atan2(-Math.cos(h) * g, -Math.sin(h) * g)); }); return; }
      var hz = f.dir === 'h', w = p2(f.dir === 'h' ? 0 : f.pos, hz ? f.pos : 0); for(x = d / 2; x < G.W; x += d) for(y = d / 2; y < G.H; y += d){ var u = (hz ? w[1] - y : x - w[0]) / G.s; if(Math.abs(u) * G.s < 24) continue; mark(c, x, y, clamp(15 * Math.sqrt(1 / Math.abs(u)) * Math.sqrt(Math.abs(f.I / S.q.p.st.field.I)), 2.5, 13), (hz ? u * f.I > 0 : u * f.I < 0), P.flux, 2); }
      var A0 = hz ? [-10, w[1]] : [w[0], G.H + 10], B0 = hz ? [G.W + 10, w[1]] : [w[0], -10]; [[17, '#26323B'], [12, '#6C7C88'], [4, '#B8C6D0']].forEach(function(q){ c.beginPath(); c.moveTo(A0[0], A0[1]); c.lineTo(B0[0], B0[1]); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.lineCap = 'butt'; c.stroke(); }); for(x = 0.14; x < 1; x += 0.24) head2(c, [mix(A0[0], B0[0], x), mix(A0[1], B0[1], x)], (hz ? 0 : -PI / 2) + (f.I > 0 ? 0 : PI));
    }
    function head2(c, p, a){ var z = G.nar ? 9 : 11; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * 0.7, -z * 0.8); c.lineTo(-z * 0.7, z * 0.8); c.closePath(); c.fillStyle = '#fff'; c.lineWidth = 2.4; c.strokeStyle = '#26323B'; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); }
    function walk(pts){ // a point u cm along the loop, counterclockwise from its first corner
      var L = [], n = pts.length, sum = 0; pts.forEach(function(a, i){ var b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); sum += l; }); return { len: sum, at: function(u){ u = (u % sum + sum) % sum; var i = 0; while(u > L[i] && i < n - 1){ u -= L[i]; i++; } var a = pts[i], b = pts[(i + 1) % n], f = u / L[i]; return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; } };
    }
    function faceScene(c, z, I, o){
      faceField(c, z); var L = z.loop, pts = X.poly(L), px = pts.map(function(p){ return p2(p[0], p[1]); }), W = walk(pts), a = strong(I), i, f = z.field; var ov = f.kind === 'box' ? X.clip(pts, f) : f.kind === 'wire' || Math.abs(f.B || 1) > 0.003 ? pts : []; if(ov.length > 2 && Math.abs(f.B || 1) > 0.003){ c.globalAlpha = 0.3; quad(c, ov.map(function(p){ return p2(p[0], p[1]); }), P.flux); c.globalAlpha = 1; }
      var hd = !S.q ? -1 : 0; if(hd){ var h0 = p2(L.cx - L.w / 2, 0); c.fillStyle = '#B98546'; c.fillRect(-10, h0[1] - 6, h0[0] + 6, 12); c.lineWidth = 1.5; c.strokeStyle = '#6B4517'; c.strokeRect(-10, h0[1] - 6, h0[0] + 6, 12); }
      var w = Math.max(9, G.s * 0.46); wire(c, px, w, true); if(z.gw){ [L.cy + L.h / 2, L.cy - L.h / 2].forEach(function(y){ var p = p2(L.cx + L.w / 2, y), q = p2(L.cx + L.w / 2 + 3, y); wire(c, [p, q], w * 0.8); }); wire(c, [p2(L.cx + L.w / 2, L.cy + L.h / 2 + 0.5), p2(L.cx + L.w / 2, L.cy - L.h / 2 - 0.5)], w * 1.2); }
      var n = Math.round(W.len / 1.4); for(i = 0; i < n; i++){ var p = W.at(W.len * i / n + A.ph); charge(c, p2(p[0], p[1])); }
      if(I){ var g = X.sgn(I), m = L.shape === 'tri' ? [1 / 6, 0.5, 5 / 6] : [0.125, 0.375, 0.625, 0.875]; if(L.shape === 'rect'){ var u = [L.w / 2, L.w + L.h / 2, 1.5 * L.w + L.h, 2 * L.w + 1.5 * L.h]; m = u.map(function(v){ return v / W.len; }); } m.forEach(function(t){ var p = W.at(W.len * t), q = W.at(W.len * t + 0.05 * g), A0 = p2(p[0], p[1]), B0 = p2(q[0], q[1]); chev(c, A0, Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), a); }); }
      var ce = p2(L.shape === 'tri' ? L.cx - L.w / 6 : L.cx, L.cy); if(I && o.own && a > 0.3){ c.globalAlpha = a; c.beginPath(); c.arc(ce[0], ce[1], G.nar ? 15 : 20, 0, 7); c.fillStyle = P.tag; c.fill(); c.lineWidth = 3.2; c.strokeStyle = P.own; c.stroke(); mark(c, ce[0], ce[1], G.nar ? 11 : 15, I > 0, P.own, 3.4); c.globalAlpha = 1; if(a > 0.5) tag(c, ce[0], ce[1] + (G.nar ? 29 : 37), G.nar ? 'own field' : 'loop’s own field', P.own, { s: G.nar ? 12 : 14 }); }
      if(o.vals && a > 0.5){ var tp = p2(L.cx, L.cy + L.h / 2); tag(c, tp[0], tp[1] - 27, (o.vals === 2 ? '' : X.amps(I) + ', ') + X.WORD[X.sgn(I)], P.cur); }
      if(o.move){ var v = z.v, sp = Math.hypot(v[0], v[1]); if(sp > 0.4 || S.q && sp > 0){ var k = (S.q ? 1.9 : 4 * Math.tanh(sp / 9)) / sp, y0 = v[1] ? ce[1] : ce[1] - (S.q ? 0 : L.h * 0.27 * G.s), dx = v[0] * k * G.s, dy = -v[1] * k * G.s; if(!(S.q && I && o.own)) arrow(c, ce[0] - dx / 2, y0 - dy / 2, dx, dy, G.nar ? 6 : 7.5, P.dim, 1); } if(z.gw && !(I && o.own)){ var e = p2(L.cx + L.w / 2, L.cy); arrow(c, e[0] + (z.gw > 0 ? 14 : -14), e[1], X.sgn(z.gw) * G.s * 1.7, 0, G.nar ? 6 : 7.5, P.dim, 1); } }
      if(o.push && I){ var F = X.force(z, I), fm = Math.hypot(F[0], F[1]); if(fm > 2e-4 || S.q && fm > 0){ var l = S.q ? 2.4 : clamp(0.7 + 9 * Math.sqrt(fm) * 1.0, 1, 3.4), ux = F[0] / fm, uy = F[1] / fm; if(S.q && Math.abs(ux * L.w) < 1e-9 && Math.abs(uy * L.h) < 1e-9) return; var bx = p2(L.cx + ux * (L.w / 2 + 0.35), L.cy + uy * (L.h / 2 + 0.35)); arrow(c, bx[0], bx[1], ux * l * G.s, -uy * l * G.s, G.nar ? 7 : 9, P.push, a); if(a > 0.5) tag(c, bx[0] + ux * l * G.s * 0.55, bx[1] - uy * l * G.s * 0.55 + (Math.abs(ux) > 0.5 ? 27 : 0), S.q ? 'push' : 'push back ' + M.fixed(fm, 2) + ' N', P.push, { s: G.nar ? 12.5 : 14.5 }); } }
    }
    function strip(c){ // the recorder: paper rolls only while something happens
      var x0 = G.nar ? 6 : 14, y0 = G.vb + 2, w = G.W - 2 * x0, h = G.sh, lw = G.nar ? 74 : 104, i, H = A.hist, T1 = A.t, SP = 6, X1 = x0 + w - 10, X0 = x0 + lw, k = (X1 - X0) / SP, L = [[y0 + h * 0.43, P.flux, 1, A.fmax, 'flux', h * 0.34], [y0 + h * 0.74, P.cur, 2, A.imax, 'current', h * 0.19]];
      sheet(c, 'strip', x0, y0, w, h - 4, 10, 8, 'rgba(20,20,10,.3)', P.paper); c.save(); rr(c, x0, y0, w, h - 4, 10); c.clip(); c.strokeStyle = P.grid; c.lineWidth = 1; for(i = 0; i < SP * 2 + 1; i++){ var gx = X1 - ((T1 % 0.5) + i * 0.5) * k; if(gx < X0) break; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, y0 + h); c.stroke(); } c.restore();
      L.forEach(function(l){ c.strokeStyle = P.pe; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X0, l[0]); c.lineTo(X1, l[0]); c.stroke(); if(H.length > 1){ var px = function(p){ return Math.max(X0, X1 - (T1 - p[0]) * k); }, py = function(p){ return l[0] - clamp((l[2] === 1 ? Math.abs(p[1]) : p[2]) / l[3], -1, 1) * l[5]; }; c.beginPath(); c.moveTo(px(H[0]), l[0]); H.forEach(function(p){ c.lineTo(px(p), py(p)); }); c.lineTo(px(H[H.length - 1]), l[0]); c.closePath(); c.globalAlpha = 0.2; c.fillStyle = l[1]; c.fill(); c.globalAlpha = 1; c.beginPath(); H.forEach(function(p, j){ if(j) c.lineTo(px(p), py(p)); else c.moveTo(px(p), py(p)); }); c.lineWidth = G.nar ? 2.4 : 3; c.lineJoin = 'round'; c.strokeStyle = l[1]; c.stroke(); } });
      var z = st(), F = Math.abs(tab === 'loop' ? A.B : 1) < 2e-3 ? 0 : X.flux(z); L.forEach(function(l, j){ var fs = G.nar ? 13 : 15, yy = y0 + h * (j ? 0.73 : 0.25); txt(c, x0 + 10, yy - fs * 0.6, l[4], { s: fs, al: 'left', fg: l[1] }); txt(c, x0 + 10, yy + fs * 0.68, j ? X.amps(A.I) : M.fixed(Math.abs(F) * 1000, 2) + ' mWb', { s: G.nar ? 12 : 13.5, w: 800, al: 'left', fg: P.dim }); });
    }
    function graph(c, z){
      var q = S.q, d = q.done, L = G.nar ? 46 : 72, R = G.W - (G.nar ? 14 : 34), T0 = G.nar ? 26 : 40, B0 = d ? G.H * 0.6 : G.H - (G.nar ? 40 : 56), tm = z.t[4], sx = function(t){ return L + (R - L) * t / tm; }, sy = function(y){ return B0 - (B0 - T0) * y / 8; }, i, fs = G.nar ? 12.5 : 15; c.strokeStyle = P.grid; c.lineWidth = 1.2; for(i = 0; i <= 8; i++){ c.beginPath(); c.moveTo(L, sy(i)); c.lineTo(R, sy(i)); c.stroke(); if(i % 2 === 0) txt(c, L - 9, sy(i), String(i), { s: fs, al: 'right', w: 800, fg: P.dim }); } for(i = 0; i <= tm; i++){ c.beginPath(); c.moveTo(sx(i), T0); c.lineTo(sx(i), B0); c.stroke(); if(!G.nar || i % 2 === 0) txt(c, sx(i), B0 + 13, String(i), { s: fs, w: 800, fg: P.dim }); } c.strokeStyle = P.dim; c.lineWidth = 2; c.beginPath(); c.moveTo(L, T0 - 8); c.lineTo(L, B0); c.lineTo(R, B0); c.stroke(); txt(c, L + 6, T0 - 14, 'flux (mWb)', { s: fs, al: 'left', fg: P.flux }); txt(c, R, B0 + 28, 'time (s)', { s: fs, al: 'right', fg: P.dim });
      for(i = 0; i < 4; i++){ if(i % 2 === 0){ c.globalAlpha = 0.07; c.fillStyle = P.flux; c.fillRect(sx(z.t[i]), T0, sx(z.t[i + 1]) - sx(z.t[i]), B0 - T0); c.globalAlpha = 1; } } c.beginPath(); z.t.forEach(function(t, j){ if(j) c.lineTo(sx(t), sy(z.y[j])); else c.moveTo(sx(t), sy(z.y[j])); }); c.lineWidth = G.nar ? 4 : 5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = P.flux; c.stroke();
      for(i = 0; i < 4; i++){ var on = d && q.p.answer === 's' + (i + 1), mx = (sx(z.t[i]) + sx(z.t[i + 1])) / 2, my = (sy(z.y[i]) + sy(z.y[i + 1])) / 2, up = my - T0 > 34 ? -1 : 1; c.beginPath(); c.arc(mx, my + up * 23, 13, 0, 7); c.fillStyle = on ? P.cur : P.tag; c.fill(); c.lineWidth = 2.2; c.strokeStyle = on ? P.cur : P.flux; c.stroke(); txt(c, mx, my + up * 23, String(i + 1), { s: 14.5, fg: on ? P.paper : P.flux }); }
      if(d){ var m = [0, 1, 2, 3].map(function(j){ return -(z.y[j + 1] - z.y[j]) / (z.t[j + 1] - z.t[j]); }), t = Math.max.apply(null, m.map(Math.abs)), y1 = (B0 + 44 + G.H - 12) / 2, h = (G.H - 12 - B0 - 44) / 2, p = clamp(A.qt / X.T0, 0, 1) * tm; txt(c, L + 6, B0 + 32, 'current', { s: fs, al: 'left', fg: P.cur }); c.strokeStyle = P.dim; c.lineWidth = 1.6; c.beginPath(); c.moveTo(L, y1); c.lineTo(R, y1); c.stroke(); m.forEach(function(v, j){ var a = z.t[j], b = Math.min(p, z.t[j + 1]); if(b <= a) return; c.globalAlpha = 0.28; c.fillStyle = P.cur; c.fillRect(sx(a), Math.min(y1, y1 - v / t * h), sx(b) - sx(a), Math.abs(v / t * h)); c.globalAlpha = 1; c.beginPath(); c.moveTo(sx(a), y1 - v / t * h); c.lineTo(sx(b), y1 - v / t * h); c.lineWidth = G.nar ? 3.4 : 4.4; c.strokeStyle = P.cur; c.stroke(); }); }
    }
    function dims(c, q){ var d = q.p.d, L = X.at(q.p.st, 0).loop, a = p2(L.cx - L.w / 2, L.cy - L.h / 2), b = p2(L.cx + L.w / 2, L.cy + L.h / 2), o = G.nar ? 20 : 26, ln = function(x0, y0, x1, y1, t){ c.lineWidth = 2; c.strokeStyle = P.dim; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); tag(c, (x0 + x1) / 2, (y0 + y1) / 2, t, P.dim, { s: G.nar ? 12.5 : 14.5 }); }; ln(a[0], a[1] + o, b[0], a[1] + o, d.w + ' cm'); ln(a[0] - o - 8, a[1], a[0] - o - 8, b[1], d.h + ' cm'); }
    function paint(){
      if(!G) return; var c = cx, q = S.q, z = st(); TAGS = []; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(back(), 0, 0); c.imageSmoothingEnabled = true; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!q){ c.save(); c.beginPath(); c.rect(0, 0, G.W, G.vb); c.clip(); (tab === 'ring' ? ringScene : faceScene)(c, z, A.I, { a: A.a, own: true, vals: 1, move: true, push: true }); if(A.froz) tag(c, G.W / 2, G.vb - 14, 'stopped in mid motion', P.dim, { s: G.nar ? 12 : 13.5 }); layTags(c); c.restore(); strip(c); return; }
      if(z.view === 'graph'){ graph(c, z); return; } var t = q.p.type, I = q.done ? X.sense(playing(q)) : t === 'back' ? q.p.shown : 0, o = { a: 1, own: q.done, vals: I ? 2 : 0, move: !q.done || q.go || !I, push: q.done && t === 'force' }; if(t === 'back' && !q.done) o.move = false; if(q.done && t === 'force') o.own = false; z.v && q.done && !q.go && (o.move = true);
      (z.view === 'ring' ? ringScene : faceScene)(c, z, I, o); if(!q.done && t === 'emf') dims(c, q); if(z.view === 'face'){ var k = playing(q).k, f = z.field; if(t === 'emf' && !q.done) tag(c, G.W - 60, 18, 'B = ' + M.fixed(q.p.d.B, 1) + ' T', P.flux); if(k && t !== 'back' || k && q.done) tag(c, G.W / 2, 18, (f.I != null ? 'current ' : 'field ') + (k > 0 ? 'getting stronger' : 'getting weaker'), f.I != null ? P.dim : P.flux, { s: G.nar ? 12.5 : 14.5 }); } if(q.done && !I) tag(c, G.W / 2, G.H - 22, 'no current', P.dim); layTags(c);
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(quiet){
      var q = S.q, z = st(), ph = window.innerWidth < 900; if(!q){ if(z.view === 'face' && Math.abs(A.B) < 2e-3 && !A.dB) z.field.B = 1e-9; var mv = Math.abs(A.v) > 0.3; if(!A.I){ z.vm = z.vr = 0; z.v = [0, 0]; z.k = 0; } cause.set(X.chain(z, mv, ph)); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; } if(quiet) return;
      if(z.view === 'graph') cv.setAttribute('aria-label', 'A graph of flux in milliwebers against time in seconds. It goes through ' + z.t.map(function(t, i){ return t + ' s: ' + z.y[i]; }).join(', ') + '.');
      else if(z.view === 'ring') cv.setAttribute('aria-label', 'A copper ring seen from its right side, and a bar magnet to its ' + (z.mx > z.rx ? 'right' : 'left') + ' with its ' + (z.pole > 0 ? 'N' : 'S') + ' end pointing right.' + (q && q.p.type === 'back' ? ' The current runs ' + X.WORD[q.p.shown] + '.' : ''));
      else { var f = z.field; cv.setAttribute('aria-label', 'A copper loop from above. ' + (f.kind === 'wire' ? 'A straight wire carries a current ' + (f.dir === 'h' ? (f.I > 0 ? 'to the right' : 'to the left') : f.I > 0 ? 'upward' : 'downward') + ', and the loop is ' + (f.dir === 'h' ? (z.loop.cy > 0 ? 'above' : 'below') : z.loop.cx > 0 ? 'to the right of' : 'to the left of') + ' it.' : f.kind === 'coil' ? 'It lies inside a larger coil with a ' + (f.I > 0 ? 'counterclockwise' : 'clockwise') + ' current.' : 'The field points ' + X.toward(z, X.sgn(f.B)) + '.') + (q && q.p.type === 'back' ? ' The current runs ' + X.WORD[q.p.shown] + '.' : '')); }
      if(!q){ grip.setAttribute('aria-label', (tab === 'ring' ? 'The magnet' : 'The loop') + ', ' + M.fixed(Math.abs(A.x), 1) + ' cm to the ' + (A.x > 0 ? 'right' : 'left') + '. Arrow keys slide it'); say(cause.text()); refLater(); }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function bars(){ var q = !!S.q; bar.hidden = q; if(q) return; go.textContent = A.gl ? (A.froz ? 'Go on' : 'Pause') : 'Slide it'; go.classList.toggle('is-on', !!A.gl); vb.hidden = tab !== 'loop'; fb.textContent = tab === 'loop' ? (G && G.nar ? 'Flip' : 'Flip field') : 'Flip magnet'; vt.textContent = M.fixed(Math.abs(S.l.B), 1) + ' T'; vm.disabled = !S.l.B; vp.disabled = Math.abs(S.l.B) >= 0.8; }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-il-m', text: 'Drag the magnet', side: 'below', at: function(){ var p = p3(A.x, -1.2, 0); return [clamp(p[0], 80, G.W - 80), p[1] + 14]; } });
    var tour = K.tour({ key: 'cph-il', label: 'Show me how', steps: [
      { id: 'drag', text: 'Slide the magnet toward the ring, then hold it still. Watch the current on the paper strip.', target: function(){ return tab === 'ring' ? grip : tabs.el.querySelector('[data-v="ring"]'); } },
      { id: 'slide', text: 'Slide it all the way through, slowly. Pause it at any moment to look at the arrows.', target: function(){ return go; } },
      { id: 'flip', text: 'Turn the magnet around and do it again. What changes?', target: function(){ return fb; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(tab !== 'ring'){ tabs.value('ring'); setTab('ring'); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); head.purpose(WHY[v]); A.B = S.l.B; A.out = 0; A.a = 1; G = null; layout(true); A.imax = v === 'ring' ? 0.5 : 2.4; A.fmax = v === 'ring' ? X.RING.phi0 : Math.max(0.4, Math.abs(S.l.B)) * 7e-4 * G.lw; park(); put(); bars(); words(); refHtml(); paint(); run(); if(v === 'ring') setTimeout(function(){ if(!S.q && tab === v) cue.show(); }, K.reduced() ? 0 : 350); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'il-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Four steps to the direction</h3><ol><li>Which way does the outside field point through the loop?</li><li>Does the flux grow or shrink?</li><li>The loop’s own field points against it if it grows, and the same way if it shrinks.</li><li>Point your right thumb along the loop’s own field. Your fingers curl the way the current runs.</li></ol>' +
        T.dataTable(['Field', 'Flux', 'Own field', 'Current you see'], [['away from you', 'grows', 'toward you', 'counterclockwise'], ['away from you', 'shrinks', 'away from you', 'clockwise'], ['toward you', 'grows', 'away from you', 'clockwise'], ['toward you', 'shrinks', 'toward you', 'counterclockwise']], 'All four cases') +
        '<h3 class="ls-title-l">The rules</h3><p><b>Flux:</b> Φ = BA cos θ, in webers. <b>Faraday’s law:</b> emf = N × change of flux / time. <b>Lenz’s law:</b> the current works against the change, not against the field.</p><p><b>Sliding side:</b> emf = BLv, with L the side that cuts across the field.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>You look at the ring from its right side, so “toward you” is to the right there. Seen from the other side, clockwise and counterclockwise trade places.</p><p>Each purple line around the magnet stands for a tenth of its flux. The bold ones go through the ring and close outside it. Dots are a field toward you, crosses away from you. Green is the loop’s own field, red the push on the loop.</p><p>The strip shows both on one clock. The current is large where the flux line is steep, not where it is high. The flux line shows its size. The current is up for counterclockwise, down for clockwise.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The yellow dots move the way positive charge would. In copper it is electrons that move, the other way round. In fast motion the dots stop getting faster; the number is right.</p><p>The magnet is worked out as two poles 10 cm apart with 0.64 mWb between them. The ring is copper wire 3 mm thick, 10 cm across, with 0.75 mΩ. The loop is 7 cm high, with 0.72 mΩ. Its field has a sharp edge; a real one fades out. The loop’s own field is thousands of times weaker than the magnet’s, so the green arrows show its direction, not its size. That is why the flux still changes: the current slows the change a little, it cannot stop it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'il-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, go: false }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; A.qt = 0; A.ph = 0; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; bars(); G = null; layout(true); words();
      var form = el('form', 'il-form'), msg = el('div', 'il-msg'), sl = el('ol', 'il-sol'), act = el('div', 'il-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.num){ var u = p.num.unit; num = el('label', 'il-num', '<span class="il-lab">' + { V: 'emf', A: 'Current', s: 'Time', 'm/s': 'Speed', turns: 'Turns' }[u] + '</span><span class="il-in"><input type="text" inputmode="' + (u === 'V' || u === 'A' ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + u + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'il-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'il-op', '<input type="radio" name="il-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri il-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); run();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + esc(v.why[0]) + '</div>'; if(num) num.classList.add('is-no'); if(k) k.classList.add('is-no');
      });
      function play(){ A.qt = 0; q.go = true; if(K.reduced()){ A.qt = X.T0 / 2; q.go = false; if(p.st.view === 'graph') A.qt = X.T0; paint(); } else run(); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = M.fmt(p.key, 3); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.num ? M.fmt(p.key, 3) + ' ' + p.num.unit : p.options.filter(function(z){ return z.key === p.answer; })[0].t; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Correct. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); act.appendChild(btn('Play it again', 'il-quiet', function(){ play(); seeTop(); })); if(Z.n > 1) act.appendChild(el('p', 'il-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); play(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function mode(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!A.froz) A.v = A.I = 0; A.gl = 0; A.froz = false; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; A.ph = 0; setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'il-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) mode(v, true); } });
    s.mode('explore'); bars(); layout(true); park(); put(); words(); refHtml(); paint();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); mode('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) mode('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); bars(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__il = { paint: paint, words: words, S: S, A: A, G: function(){ return G; }, st: st, ring: function(f){ return p3(0, X.RING.a * Math.cos(f), X.RING.a * Math.sin(f)); }, loop: function(){ return X.poly(st().loop).map(function(p){ return p2(p[0], p[1]); }); }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, setTab: function(v){ tabs.value(v); setTab(v); }, set: function(o){ for(var k in o) A[k] = o[k]; if(o.x != null) A.tx = A.x; A.I = now(); words(); put(); paint(); } };
  });
})();
