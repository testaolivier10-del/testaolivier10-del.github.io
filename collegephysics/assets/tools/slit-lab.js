/* Slit Lab (collegephysics/tools/slit-lab.html): docs/tools-v2-slit-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the path difference, counted in wavelengths, decides bright or dark. Tab 1: two slits up close, with the light's waves
   to scale. The point on the screen is dragged, the two paths carry their waves, and the extra part of the longer path is laid out
   on a scale of wavelengths. Tab 2: the lab bench with the slits a fraction of a millimeter apart and a wall meters away.

   st is what is set (E1 near, E2 far), A is what the picture shows now. The moving field is the sum of the two circular waves at
   every place; paths, scale, traces and brightness all come from A. Model: CphMath.slitLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.slitLab;
  if(!T || !X) return;
  var SLUG = 'slit-lab', esc = T.esc, PI = Math.PI, NL = X.NL, NY = X.NY, FY = 3.7, FX = 1; // the near field: FX in front of the slits, FY up and down (micrometers)
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = { light: { w0: '#1D3340', w1: '#2B4A59', tag: '#FFFFFF', a: '#7A4300', b: '#0E4F7C', ex: '#A3195B', ink: '#22323F' }, dark: { w0: '#101C24', w1: '#1B2E39', tag: '#13212B', a: '#FFCB7D', b: '#9AD4FF', ex: '#FF9CC8', ink: '#E6EDF1' } }, P;
  var CA = '#FFC24D', CB = '#7CC9FF', CE = '#FF6FB0'; // upper path, lower path, the extra part
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function rgb(nm){ // the color of a wavelength, near enough
    var r = 0, g = 0, b = 0, f = 1; if(nm < 440){ r = (440 - nm) / 60; b = 1; } else if(nm < 490){ g = (nm - 440) / 50; b = 1; } else if(nm < 510){ g = 1; b = (510 - nm) / 20; } else if(nm < 580){ r = (nm - 510) / 70; g = 1; } else if(nm < 645){ r = 1; g = (645 - nm) / 65; } else r = 1; if(nm < 420) f = 0.75 + 0.25 * (nm - 380) / 40;
    return [r, g, b].map(function(v){ return Math.round(255 * Math.pow(clamp(v * f, 0, 1), 0.8) * 0.86 + 34); });
  }
  function css(c, k){ return 'rgb(' + c.map(function(v){ return Math.round(v * (k == null ? 1 : k)); }).join() + ')'; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var E1 = { nm: 530, d: 2.5, y: X.yOf({ nm: 530, d: 2.5 }, 0.5) }, E2 = { nm: 530, d: 0.2, L: 2, y: 5.3, n: 1 };
    var S = { mode: 'explore', q: null, st: E1 }, tab = 'near', past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'sw-stage'), WHY = { near: 'Count the extra path in wavelengths', far: 'Each next bright fringe is one more wavelength of path' };
    var head = K.head({ purpose: WHY.near, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'near', items: [{ value: 'near', label: 'Count the waves', short: 'Count the waves' }, { value: 'far', label: 'Fringes on a wall', short: 'Fringes on a wall' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'sw-scene', '<svg class="sw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sw-cv" role="img"></canvas><div class="sw-hs"></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), hs = scene.querySelector('.sw-hs'), layer = K.layer(scene);
    var below = el('div', 'sw-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why it is bright or dark here' }), why = el('div', 'sw-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'sw-bar'); scene.appendChild(bar);
    function mk(cls, html, lab, fn){ var b = el('button', cls, html); b.type = 'button'; if(lab) b.setAttribute('aria-label', lab); b.addEventListener('click', fn); return b; }
    var colors = el('div', 'sw-seg'), KB = {}; colors.setAttribute('role', 'group'); colors.setAttribute('aria-label', 'Color of the light'); Object.keys(X.COLORS).forEach(function(k){ var nm = X.COLORS[k]; KB[k] = mk('sw-k', '<i style="background:' + css(rgb(nm)) + '"></i><span>' + k.charAt(0).toUpperCase() + k.slice(1) + '</span>', k + ' light, ' + nm + ' nanometers', function(){ if(S.st.nm === nm) return; keep(); S.st.nm = nm; first(); tour.did('color'); change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'light-' + k }); }); colors.appendChild(KB[k]); }); bar.appendChild(colors);
    var db = el('div', 'sw-f'), dm = mk('sw-vb', '−', 'Slits closer together', function(){ gapBy(-1); }), dt = el('span', 'sw-vt'), dp = mk('sw-vb', '+', 'Slits farther apart', function(){ gapBy(1); }); db.setAttribute('role', 'group'); db.setAttribute('aria-label', 'Distance between the slits'); [dm, dt, dp].forEach(function(b){ db.appendChild(b); }); bar.appendChild(db);
    function gapBy(k){ var R = tab === 'near' ? X.NEAR : X.FAR, v = clamp(M.round(S.st.d + k * R[2], 4), R[0], R[1]); if(v === S.st.d) return; keep(); S.st.d = v; first(); change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'slits' }); }
    var ub = mk('sw-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'Undo', function(){ var z = past.pop(); if(!z) return; if(tab === 'near') E1 = z; else E2 = z; S.st = z; change(); }); ub.title = 'Undo'; bar.appendChild(ub);
    function keep(){ past.push(X.clone(S.st)); if(past.length > 60) past.shift(); }

    /* ---- what can be dragged: the point on the near screen, the flag on the wall and the wall itself */
    var HP = grip('point'), HF = grip('flag'), HW = grip('wall');
    function grip(kind){
      var v0 = kind === 'point', b = el('button', 'sw-h is-' + kind, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (v0 ? 'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5' : 'M3 12h18M8 7l-5 5 5 5M16 7l5 5-5 5') + '" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'); b.type = 'button'; b.setAttribute('role', 'slider'); b.setAttribute('aria-orientation', v0 ? 'vertical' : 'horizontal'); hs.appendChild(b); var on = false, off = 0, moved = false, p0;
      b.addEventListener('pointerdown', function(e){ if(e.button || !may(kind)) return; on = true; moved = false; p0 = toPic(e); off = val(kind) - raw(kind, p0); try{ b.setPointerCapture(e.pointerId); }catch(z){} b.classList.add('is-on'); });
      b.addEventListener('pointermove', function(e){ if(!on) return; var p = toPic(e); if(!moved){ if(Math.hypot(p[0] - p0[0], p[1] - p0[1]) < 2) return; moved = true; if(!S.q) keep(); } move(kind, raw(kind, p) + off, true); });
      function end(){ on = false; b.classList.remove('is-on'); } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
      b.addEventListener('keydown', function(e){ if(!may(kind)) return; var g = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.key], r = lim(kind), v = val(kind), st = { point: 0.04, flag: 0.2, wall: 0.1 }[kind] * (e.shiftKey ? 5 : 1); if(/Page/.test(e.key)){ g = e.key === 'PageUp' ? 1 : -1; st *= 10; } if(e.key === 'Home') v = r[0]; else if(e.key === 'End') v = r[1]; else if(g) v += g * st; else return; e.preventDefault(); if(!S.q) keep(); move(kind, v, false); }); return b;
    }
    function may(kind){ var q = S.q; if(q) return !q.done && kind === 'point' && q.p.type === 'place'; return kind === 'point' ? tab === 'near' : tab === 'far'; }
    function val(kind){ return kind === 'wall' ? S.st.L : S.st.y; }
    function raw(kind, p){ return kind === 'point' ? (G.cy - p[1]) / G.s : kind === 'flag' ? (p[0] - G.mx) / G.mm : (p[0] - G.sx) / G.kL; }
    function lim(kind){ return kind === 'point' ? [-NY, NY] : kind === 'flag' ? [-G.R, G.R] : X.WALL; }
    function move(kind, v, drag){
      var r = lim(kind), st = S.st; v = clamp(v, r[0], r[1]); if(kind === 'wall') st.L = M.round(v, 1);
      else { if(drag && !S.q){ var u = kind === 'point' ? X.paths({ nm: st.nm, d: st.d, y: v }).extra : v / X.dy(st), h = Math.round(u * 2) / 2, w = kind === 'point' ? X.yOf(st, h) : h * X.dy(st); if(Math.abs(w - v) * (kind === 'point' ? G.s : G.mm) < 5 && Math.abs(w) <= r[1]) v = w; } st.y = v; }
      A[kind === 'wall' ? 'L' : 'y'] = kind === 'wall' ? st.L : st.y; first(); tour.did(kind); if(S.q){ S.q.moved = true; if(S.q.touched) S.q.touched(); } change();
    }
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function view(){ return S.q ? S.q.p.scene : tab; } // near | far | beams
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 440) + 'px'; return; } if(S.q){ var v = view(); scene.style.height = (ph ? v === 'near' ? 470 : v === 'beams' ? Math.min(360, vw * 0.9) : 330 : v === 'far' ? 400 : 460) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 470 : 540, ph ? 580 : 720) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620, v: view(), x0: 0, x1: w, y0: S.q ? 8 : 58, y1: h - 8 };
      if(g.v === 'far'){ var hh = g.y1 - g.y0, sh = clamp(hh * 0.27, 62, 150); g.wy = h - 34 - sh; g.wh = sh; g.fy = g.wy - (g.nar ? 40 : 46); g.ty0 = g.y0; g.ty1 = g.fy - 24; g.R = g.nar ? 16 : 25; g.mm = (w - 24) / 2 / g.R; g.mx = w / 2; g.sx = g.nar ? 92 : w * 0.17; g.kL = (w - g.sx - (g.nar ? 26 : 50)) / 4; g.cy = (g.ty0 + g.ty1 - 22) / 2; }
      else { var bm = g.v === 'beams', st0 = g.nar ? 30 : 46, avH = g.y1 - g.y0, ph0 = clamp(avH * 0.36, 128, 210), u = bm ? 1 : h >= 400 && Math.min((avH - ph0) / (2 * FY), (w - 34 - st0) / (NL + FX)) > Math.min(avH / (2 * FY), (w * 0.62 - 34 - st0) / (NL + FX)), ph = u ? ph0 : 0; g.under = u && !bm; g.sw = st0; g.s = Math.min((avH - (bm ? 0 : ph)) / (2 * FY), (w * (g.under || bm ? 1 : 0.62) - 20 - (bm ? 0 : st0 + 14)) / (NL + FX)); g.fw = g.s * (NL + FX); g.fh = 2 * FY * g.s; g.fx = g.under || bm ? (w - g.fw - (bm ? 0 : st0 + 10)) / 2 : 12; g.fyy = g.under ? g.y0 + Math.max(0, avH - ph - g.fh) / 2 : g.y0 + (avH - g.fh) / 2; g.cy = g.fyy + g.fh / 2; g.sx = g.fx + FX * g.s; g.scx = g.sx + NL * g.s;
        g.pn = bm ? null : g.under ? { x: 10, y: g.fyy + g.fh + 10, w: w - 20, h: h - g.fyy - g.fh - 18 } : { x: g.scx + st0 + 26, y: g.fyy, w: w - g.scx - st0 - 40, h: g.fh }; }
      G = g; bg = null; F.key = ''; if(fresh){ fresh = false; snap(); } put(); paint(); run();
    }
    function nx(x){ return G.sx + x * G.s; } function ny(y){ return G.cy - y * G.s; }
    function put(){ if(!G) return; [[HP, 'point'], [HF, 'flag'], [HW, 'wall']].forEach(function(z){ var b = z[0]; b.hidden = !may(z[1]); if(b.hidden) return; var p = where(z[1]); b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; }); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }
    function where(kind){ return kind === 'point' ? [G.scx + G.sw + (G.nar ? -8 : 4), ny(A.y)] : kind === 'flag' ? [G.mx + clamp(A.y, -G.R, G.R) * G.mm, G.fy] : [G.sx + A.L * G.kL, G.ty1 - 14]; }
    function names(){ var st = S.st, hid = S.q && !S.q.done; [[HP, 'point'], [HF, 'flag'], [HW, 'wall']].forEach(function(z){ if(z[1] !== 'wall' && (z[1] === 'point') === (view() === 'far')) return; if(!G) return; var r = lim(z[1]); z[0].setAttribute('aria-valuemin', M.round(r[0], 1)); z[0].setAttribute('aria-valuemax', M.round(r[1], 1)); z[0].setAttribute('aria-valuenow', M.round(val(z[1]) || 0, 2)); });
      if(view() === 'far'){ var e = X.extraFar(st); HF.setAttribute('aria-label', 'Flag on the wall'); HF.setAttribute('aria-valuetext', X.mm(st.y) + ' from the center, paths differ by ' + X.lam(e) + ', ' + X.kindOf(e)); HW.setAttribute('aria-label', 'Wall'); HW.setAttribute('aria-valuetext', st.L + ' meters from the slits'); } else { var q = X.paths(st); HP.setAttribute('aria-label', 'Point on the screen'); HP.setAttribute('aria-valuetext', M.fixed(st.y, 2) + ' micrometers from the center' + (hid ? '' : ', paths differ by ' + X.lam(q.extra) + ', ' + X.kindOf(q.extra))); } }

    /* ================================================================ what moves */
    var A = { nm: 530, d: 2.5, y: 0.75, L: 2, n: 1, one: 0, show: 1, w: 0 }, raf = 0, last = 0, seen = true, fresh = true;
    function hidden(){ var q = S.q; return !!q && !q.done && !q.show; }
    function goal(){ var st = S.st; return { nm: st.nm, d: st.d, y: st.y, L: st.L || 2, n: st.n || 1, one: st.one ? 1 : 0, show: hidden() ? 0 : 1 }; }
    function snap(){ var g = goal(); for(var k in g) A[k] = g[k]; }
    function change(){ bars(); names(); words(); if(K.reduced()){ snap(); put(); paint(); } else run(); }
    function run(){ if(!G) return; if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-dt * 6), g = goal(), eps = { nm: 0.5, d: 0.0008, y: 0.004, L: 0.005, n: 0.002, one: 0.01, show: 0.02 }; last = t;
      for(var i in g){ if(Math.abs(A[i] - g[i]) < eps[i]) A[i] = g[i]; else A[i] = mix(A[i], g[i], k); } A.w = (A.w + dt * 0.75) % 1; put(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); // the waves keep running
    }

    /* ================================================================ the picture */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 900) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || '#fff'; c.fillText(t, x, y + 0.5); }
    var TAGS = [], SOLID = [];
    function tag(c, x, y, t, col, o){ o = o || {}; var fs = o.s || (G.nar ? 12.5 : 15); c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width + 14, h = fs + 9, b = { x: x, y: y, w: w, h: h, t: t, col: col, fs: fs }; TAGS.push(b); return b; }
    function layTags(c){ // the nearest free place for each tag, so none covers another or a knob
      TAGS.forEach(function(a){ a.hx = a.x = clamp(a.x, G.x0 + a.w / 2 + 3, G.x1 - a.w / 2 - 3); a.hy = a.y = clamp(a.y, G.y0 + a.h / 2 + 2, G.y1 - a.h / 2 - 2); });
      TAGS.forEach(function(a, i){ var all = SOLID.concat(TAGS.slice(0, i)), over = function(x, y){ return all.reduce(function(z, b){ var ox = (a.w + b.w) / 2 + 4 - Math.abs(x - b.x), oy = (a.h + b.h) / 2 + 3 - Math.abs(y - b.y); return z + (ox > 0 && oy > 0 ? Math.min(ox, oy) : 0); }, 0); }, best = [over(a.x, a.y), a.x, a.y], q, k; if(!best[0]) return;
        for(q = 3; q <= 150 && best[0]; q += 4) for(k = 0; k < 24; k++){ var x = a.hx + Math.cos(k * Math.PI / 12) * q, y = a.hy + Math.sin(k * Math.PI / 12) * q; if(x < G.x0 + a.w / 2 + 2 || x > G.x1 - a.w / 2 - 2 || y < G.y0 + a.h / 2 + 2 || y > G.y1 - a.h / 2 - 2) continue; var v = over(x, y); if(v < best[0] - 0.01){ best = [v, x, y]; if(!v) break; } } a.x = best[1]; a.y = best[2]; });
      TAGS.forEach(function(a){ rr(c, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, a.h / 2); c.fillStyle = P.tag; c.fill(); c.lineWidth = 2; c.strokeStyle = a.col; c.stroke(); txt(c, a.x, a.y, a.t, { s: a.fs, fg: a.col }); }); A.tags = TAGS; A.solid = SOLID; TAGS = []; SOLID = [];
    }
    function drawBg(){ var v = document.createElement('canvas'), c = v.getContext('2d', { alpha: false }), g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); return v; }
    /* the field: at every cell the sum of the two circular waves, kept as a cosine part and a sine part, so a frame is one multiply */
    var F = { key: '', cv: document.createElement('canvas') };
    function field(c){
      var cell = G.nar ? 2.4 : 3.2, w = Math.round(G.fw / cell), h = Math.round(G.fh / cell), key = [w, h, A.nm, A.d].join(), i, j, n; if(F.key !== key){ if(F.w !== w || F.h !== h || !F.re){ F.w = w; F.h = h; F.re = new Float32Array(w * h); F.im = new Float32Array(w * h); F.cv.width = w; F.cv.height = h; F.c = F.cv.getContext('2d'); F.I = F.c.createImageData(w, h); } F.key = key; var k = 2 * PI / (A.nm / 1000), hd = A.d / 2; F.C = rgb(A.nm);
        for(j = 0, n = 0; j < h; j++){ var y = FY - (j + 0.5) / h * 2 * FY; for(i = 0; i < w; i++, n++){ var x = (i + 0.5) / w * (NL + FX) - FX; if(x < 0){ F.re[n] = Math.cos(k * x); F.im[n] = Math.sin(k * x); } else { var a = Math.sqrt(x * x + (y - hd) * (y - hd)), b = Math.sqrt(x * x + (y + hd) * (y + hd)), ga = 0.95 / Math.sqrt(Math.max(a, 0.35) + 0.3), gb = 0.95 / Math.sqrt(Math.max(b, 0.35) + 0.3); F.re[n] = ga * Math.cos(k * a) + gb * Math.cos(k * b); F.im[n] = ga * Math.sin(k * a) + gb * Math.sin(k * b); } } } }
      var cw = Math.cos(2 * PI * A.w), sw = Math.sin(2 * PI * A.w), D = F.I.data, C0 = F.C, N = w * h; for(n = 0, i = 0; n < N; n++, i += 4){ var v = 0.5 + 0.5 * (F.re[n] * cw + F.im[n] * sw); v = v < 0 ? 0 : v > 1 ? 1 : v; v = 0.07 + 0.85 * v * v; D[i] = C0[0] * v; D[i + 1] = C0[1] * v; D[i + 2] = C0[2] * v; D[i + 3] = 255; } F.c.putImageData(F.I, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(F.cv, G.fx, G.fyy, G.fw, G.fh);
    }
    function plate(c){ // the plate with its two slits
      var x = G.sx, w = G.nar ? 6 : 9, o = 0.13 * G.s, a = ny(A.d / 2), b = ny(-A.d / 2); c.fillStyle = '#E6D3A4'; c.strokeStyle = '#5E4410'; c.lineWidth = 1.4; [[G.fyy, a - o], [a + o, b - o], [b + o, G.fyy + G.fh]].forEach(function(z){ c.beginPath(); c.rect(x - w / 2, z[0], w, Math.max(0, z[1] - z[0])); c.fill(); c.stroke(); });
    }
    function strip1(c, f, n, x, y, w, h, up){ // a row or a column of brightness, f(0 to 1) -> light
      var v = ST[up ? 1 : 0], I, i, D, C0 = rgb(A.nm); v.width = up ? 1 : n; v.height = up ? n : 1; I = v.getContext('2d').createImageData(v.width, v.height); D = I.data; for(i = 0; i < n; i++){ var k = f((i + 0.5) / n); D[4 * i] = C0[0] * k; D[4 * i + 1] = C0[1] * k; D[4 * i + 2] = C0[2] * k; D[4 * i + 3] = 255; } v.getContext('2d').putImageData(I, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(v, x, y, w, h);
    }
    var ST = [document.createElement('canvas'), document.createElement('canvas')];
    function shade(e){ return Math.pow(X.light(e), 0.6); }
    function wave(c, y0, r, from, to, col, w, amp){ // one path as a wave, from and to in micrometers along it
      var dx = NL / r, dyy = (A.y - y0) / r, k = 2 * PI / (A.nm / 1000), st = 2.4 / G.s, q; c.beginPath(); for(q = from; ; q += st){ if(q > to) q = to; var u = amp * Math.cos(k * q - 2 * PI * A.w), x = nx(dx * q) + dyy * u, y = ny(y0 + dyy * q) + dx * u; if(q === from) c.moveTo(x, y); else c.lineTo(x, y); if(q >= to) break; } c.lineJoin = 'bevel'; c.lineCap = 'round'; c.strokeStyle = 'rgba(8,16,22,.8)'; c.lineWidth = w + 3.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    }
    function near(c){
      var q = S.q, t = q && q.p.type, st = { nm: A.nm, d: A.d, y: A.y }, z = X.paths(st), e = Math.abs(z.extra), vis = A.show > 0.5, waves = vis || t === 'place' && q.p.way === 'lam', strip = vis || t === 'order' || t === 'place' && q.p.way !== 'lam', amp = G.nar ? 5 : 8, lw = G.nar ? 2.4 : 3.2, px = G.scx, py = ny(A.y), i;
      c.save(); rr(c, G.fx, G.fyy, G.fw, G.fh, 8); c.clip(); field(c); c.fillStyle = 'rgba(8,16,22,.34)'; c.fillRect(G.sx, G.fyy, G.fw, G.fh);
      if(waves){ var lo = z.extra > 0 ? 'b' : 'a', ex = Math.min(e * A.nm / 1000, z[lo]), ya = A.d / 2; ['a', 'b'].forEach(function(p){ var y0 = p === 'a' ? ya : -ya, col = p === 'a' ? CA : CB; if(p === lo && e > 0.03){ wave(c, y0, z[p], ex, z[p], col, lw, amp); wave(c, y0, z[p], 0, ex, CE, lw + 1.6, amp); var ux = NL / z[p], uy = (A.y - y0) / z[p]; for(i = 1; i <= Math.floor(e + 0.03); i++){ var s0 = i * A.nm / 1000, X0 = nx(ux * s0), Y0 = ny(y0 + uy * s0), m = amp + 5; c.beginPath(); c.moveTo(X0 - uy * m, Y0 - ux * m); c.lineTo(X0 + uy * m, Y0 + ux * m); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); } } else wave(c, y0, z[p], 0, z[p], col, lw, amp); }); }
      else [[A.d / 2, CA], [-A.d / 2, CB]].forEach(function(l){ c.beginPath(); c.moveTo(nx(0), ny(l[0])); c.lineTo(px, py); c.lineCap = 'round'; c.lineWidth = lw + 3; c.strokeStyle = 'rgba(8,16,22,.8)'; c.stroke(); c.lineWidth = lw; c.strokeStyle = l[1]; c.stroke(); });
      c.restore(); plate(c);
      // the screen, seen a little from the side
      var w = G.sw; if(strip) strip1(c, function(u){ return 0.05 + 0.95 * shade(X.paths({ nm: A.nm, d: A.d, y: FY * (1 - 2 * u) }).extra); }, Math.round(G.fh), px, G.fyy, w - 8, G.fh, true); else { c.fillStyle = '#26343D'; c.fillRect(px, G.fyy, w - 8, G.fh); } c.lineWidth = 2; c.strokeStyle = '#F4F1E6'; c.strokeRect(px, G.fyy, w - 8, G.fh); if(!strip) txt(c, px + (w - 8) / 2, G.fyy + 18, '?', { s: 18 });
      c.beginPath(); c.moveTo(px - 2, py); c.lineTo(px + w - 6, py); c.lineWidth = 5; c.strokeStyle = '#0B1B33'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(px, py, G.nar ? 5 : 7, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#0B1B33'; c.stroke(); SOLID.push({ x: px, y: py, w: 16, h: 16 }); if(may('point')){ var hp = where('point'); SOLID.push({ x: hp[0], y: hp[1], w: 38, h: 38 }); }
      if(vis && e > 0.03){ var y1 = z.extra > 0 ? -A.d / 2 : A.d / 2; tag(c, nx(0.5) + (G.nar ? 14 : 24), ny(y1) + (z.extra > 0 ? 1 : -1) * (G.nar ? 24 : 32), '+ ' + X.lam(e), P.ex); }
      if(q && t === 'waves'){ tag(c, nx(NL * 0.5), ny((A.d / 2 + A.y) / 2) - 20, q.p.a + ' nm', P.a); tag(c, nx(NL * 0.5), ny((-A.d / 2 + A.y) / 2) + 20, q.p.b + ' nm', P.b); } if(q && t === 'what'){ tag(c, nx(NL * 0.5), ny((A.d / 2 + A.y) / 2) - 20, M.fmt(q.p.a, 4) + ' λ', P.a); tag(c, nx(NL * 0.5), ny((-A.d / 2 + A.y) / 2) + 20, M.fmt(q.p.b, 4) + ' λ', P.b); }
      if(G.pn) panel(c, z.extra, vis);
    }
    function box(c, x, y, w, h){ rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(6,14,20,.55)'; c.fill(); }
    function panel(c, ext, vis){
      var B = G.pn, e = Math.abs(ext), side = G.under && B.h < 230, gap = 8, h1 = side ? B.h : B.h * 0.42, w1 = side ? (B.w - gap) * 0.54 : B.w, x2 = side ? B.x + w1 + gap : B.x, y2 = side ? B.y : B.y + h1 + gap, w2 = side ? B.w - w1 - gap : B.w, h2 = side ? B.h : B.h - h1 - gap, fs = G.nar ? 12 : 14.5, C0 = rgb(A.nm), i, x, y; box(c, B.x, B.y, w1, h1); box(c, x2, y2, w2, h2);
      // the extra path on a scale of wavelengths
      txt(c, B.x + w1 / 2, B.y + 15, 'Extra path', { s: fs, fg: '#FFB7D6' }); var X0 = B.x + 18, kw = (w1 - 36) / 5, my = B.y + 24 + (h1 - 62) / 2, am = clamp((h1 - 74) / 2, 8, 26), ax = B.y + h1 - 30;
      for(i = 0; i <= 10; i++){ x = X0 + i * kw / 2; var br = i % 2 === 0; c.beginPath(); c.moveTo(x, my - am - 4); c.lineTo(x, ax - 7); c.lineWidth = 1; c.strokeStyle = br ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.16)'; c.stroke(); c.beginPath(); c.arc(x, ax, br ? 5.4 : 4.4, 0, 7); c.fillStyle = br ? css(C0) : '#05090C'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = br ? '#fff' : '#93A5AF'; c.stroke(); if(br) txt(c, x, ax + 16, i / 2 + (i ? ' λ' : ''), { s: G.nar ? 11 : 12.5, w: 800 }); }
      if(!vis){ txt(c, B.x + w1 / 2, my, '?', { s: 30 }); txt(c, x2 + w2 / 2, y2 + h2 / 2 + 6, '?', { s: 30 }); txt(c, x2 + w2 / 2, y2 + 15, 'At the point', { s: fs }); return; }
      var ee = Math.min(e, 5); c.beginPath(); c.moveTo(X0, my); for(x = 0; x <= ee * kw; x += 1.5) c.lineTo(X0 + x, my - am * Math.sin(2 * PI * x / kw)); c.lineWidth = G.nar ? 3 : 4; c.lineJoin = 'bevel'; c.lineCap = 'round'; c.strokeStyle = CE; c.stroke(); x = X0 + ee * kw; c.beginPath(); c.moveTo(x, ax - 9); c.lineTo(x - 6, ax - 19); c.lineTo(x + 6, ax - 19); c.closePath(); c.fillStyle = CE; c.fill();
      // the two waves as they arrive, and their sum
      txt(c, x2 + w2 / 2, y2 + 15, 'At the point', { s: fs }); var lamp = clamp(w2 * 0.13, 13, 28), tw = w2 - 2 * lamp - 34, tx = x2 + 12, a1 = (h2 - 34) / 9, tr = function(ym, a, f, col, w){ c.beginPath(); for(var k = 0; k <= tw; k += 2){ y = ym - a * f(k / tw * 2.4 - A.w); if(k) c.lineTo(tx + k, y); else c.moveTo(tx, y); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); }, ca = function(u){ return Math.cos(2 * PI * u); }, cb = function(u){ return Math.cos(2 * PI * (u + ext)); }, t0 = y2 + 30;
      tr(t0 + a1, a1 * 0.92, ca, CA, 2.4); tr(t0 + 3.2 * a1, a1 * 0.92, cb, CB, 2.4); c.beginPath(); c.moveTo(tx, t0 + 4.45 * a1); c.lineTo(tx + tw, t0 + 4.45 * a1); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(); tr(t0 + 6.7 * a1, a1 * 0.98, function(u){ return ca(u) + cb(u); }, css(C0), 3.4);
      var L = X.light(ext), lx = x2 + w2 - lamp - 11, ly = t0 + 6.7 * a1; if(L > 0.05){ var g = c.createRadialGradient(lx, ly, 2, lx, ly, lamp * 1.7); g.addColorStop(0, 'rgba(' + C0.join() + ',' + 0.75 * L + ')'); g.addColorStop(1, 'rgba(' + C0.join() + ',0)'); c.fillStyle = g; c.fillRect(lx - lamp * 1.7, ly - lamp * 1.7, lamp * 3.4, lamp * 3.4); } c.beginPath(); c.arc(lx, ly, lamp * 0.8, 0, 7); c.fillStyle = css(C0, 0.05 + 0.95 * shade(ext)); c.fill(); c.lineWidth = 2; c.strokeStyle = '#F4F1E6'; c.stroke(); txt(c, lx, t0 + 3.3 * a1, X.kindOf(ext) === 'between' ? '' : X.kindOf(ext), { s: G.nar ? 11.5 : 13.5 });
    }
    function beams(c){
      var q = S.q, p = q.p, vis = A.show > 0.5, i, mx = Math.floor(A.d * 1000 / A.nm), ox = nx(0), oy = ny(0), far = G.fw + G.fh; c.save(); rr(c, G.fx, G.fyy, G.fw, G.fh, 8); c.clip(); field(c); c.fillStyle = 'rgba(8,16,22,.28)'; c.fillRect(G.sx, G.fyy, G.fw, G.fh); c.setLineDash([9, 7]); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + far, oy); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.setLineDash([]); var ends = [];
      if(vis) for(i = -mx; i <= mx; i++){ var sn = i * A.nm / A.d / 1000, u = [Math.sqrt(1 - sn * sn), -sn], hot = p.ask === 'n' || i === p.m; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + u[0] * far, oy + u[1] * far); c.lineWidth = hot ? 7 : 4; c.strokeStyle = 'rgba(8,16,22,.75)'; c.stroke(); c.lineWidth = hot ? 4 : 1.8; c.strokeStyle = hot ? '#fff' : 'rgba(255,255,255,.6)'; c.stroke(); var k = Math.min((NL * G.s - 22) / u[0], Math.abs(u[1]) > 1e-6 ? (G.fh / 2 - 18) / Math.abs(u[1]) : 1e9); ends.push([ox + u[0] * k, oy + u[1] * k, i, hot]); }
      c.restore(); plate(c); if(vis && p.ask !== 'n'){ var a = Math.asin(p.m * A.nm / A.d / 1000), r = (G.nar ? 1.7 : 1.9) * G.s; c.beginPath(); c.arc(ox, oy, r, -a, 0); c.lineWidth = 3; c.strokeStyle = CE; c.stroke(); tag(c, ox + Math.cos(a / 2) * (r + 34), oy - Math.sin(a / 2) * (r + 20), M.fixed(a * 180 / PI, 1) + '°', P.ex); }
      ends.forEach(function(e){ tag(c, e[0], e[1], e[2] ? Math.abs(e[2]) + ' λ' : '0', e[3] ? P.ex : P.ink, { s: G.nar ? 12 : 13.5 }); }); var y0 = ny(A.d / 2), y1 = ny(-A.d / 2), x = G.fx + 12; c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.moveTo(x - 5, y0); c.lineTo(x + 5, y0); c.moveTo(x - 5, y1); c.lineTo(x + 5, y1); c.stroke(); tag(c, x + 26, (y0 + y1) / 2 + 26, vis || p.ask !== 'd' ? M.fmt(A.d, 3) + ' μm' : 'd = ?', P.ink);
    }
    function farv(c){
      var q = S.q, t = q && q.p.type, vis = A.show > 0.5 || t === 'change', C0 = rgb(A.nm), col = css(C0), st = { nm: A.nm, d: A.d, L: A.L, n: A.n, y: A.y }, D = X.dy(st), wx = G.sx + A.L * G.kL, cy = G.cy, hh = (G.ty1 - G.ty0) / 2 - 14, i, x, fs = G.nar ? 12.5 : 14.5;
      if(A.n > 1.01){ c.fillStyle = 'rgba(64,164,220,' + 0.3 * (A.n - 1) / 0.33 + ')'; c.fillRect(0, G.ty0 - 8, G.W, G.H); }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, G.ty1 - 16, G.W, 4);
      // laser, beam, plate, the fan of bright beams, the wall
      var lx = G.nar ? 6 : 18, lw = G.sx - lx - (G.nar ? 26 : 60); c.fillStyle = css(C0, 0.95); c.fillRect(lx + lw, cy - 2.5, G.sx - lx - lw, 5); rr(c, lx, cy - 15, lw, 30, 6); var g = c.createLinearGradient(0, cy - 15, 0, cy + 15); g.addColorStop(0, '#B9C6CE'); g.addColorStop(0.5, '#6E7F8A'); g.addColorStop(1, '#3D4C56'); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#0F1A21'; c.stroke(); txt(c, lx + lw / 2, cy, 'laser', { s: 12 });
      c.save(); c.beginPath(); c.rect(G.sx, G.ty0, wx - G.sx, G.ty1 - G.ty0 - 16); c.clip(); var kf = hh / 26, mx = Math.min(30, Math.ceil(28 / D)); c.globalAlpha = 0.16; c.fillStyle = col; c.beginPath(); c.moveTo(G.sx, cy); c.lineTo(wx, cy - hh); c.lineTo(wx, cy + hh); c.closePath(); c.fill(); if(A.one < 0.5){ c.globalAlpha = (1 - 2 * A.one) * clamp(D * kf / 5, 0.2, 0.9); c.lineWidth = clamp(D * kf * 0.35, 1, 5); c.strokeStyle = col; for(i = -mx; i <= mx; i++){ if(Math.abs(i * D * kf) > hh) continue; c.beginPath(); c.moveTo(G.sx, cy); c.lineTo(wx, cy - i * D * kf); c.stroke(); } } c.restore(); c.globalAlpha = 1;
      c.fillStyle = '#E6D3A4'; c.fillRect(G.sx - 3, cy - hh * 0.75, 6, hh * 1.5); rr(c, wx, cy - hh - 6, G.nar ? 7 : 10, 2 * hh + 12, 2); c.fillStyle = '#F4F1E6'; c.fill(); c.fillStyle = '#93A5AF'; c.fillRect(wx + 1, cy + hh + 6, 4, G.ty1 - 14 - cy - hh - 6);
      // the slits through a magnifier
      var mr = clamp(hh * 0.5, 22, 48), mxx = G.sx, myy = cy - hh * 0.45 - 4; myy = Math.max(G.ty0 + mr + 2, myy); c.beginPath(); c.arc(mxx, myy, mr, 0, 7); c.fillStyle = '#E6D3A4'; c.fill(); c.save(); c.clip(); var gp = A.d * mr * 0.76 / Math.max(X.FAR[1], S.st.d, q && q.p.after ? Math.max(q.p.st.d, q.p.after.d) : 0); [-1, 1].forEach(function(k){ c.fillStyle = k > 0 && A.one > 0.02 ? 'rgba(12,19,24,' + A.one + ')' : col; if(k > 0 && A.one > 0.02){ c.globalAlpha = 1 - A.one; c.fillStyle = col; } c.fillRect(mxx + k * gp - 2.5, myy - mr * 0.55, 5, mr * 1.1); c.globalAlpha = 1; }); if(A.one > 0.02){ c.fillStyle = '#0C1318'; c.fillRect(mxx + gp - 7, myy - mr * 0.7 * A.one, 14, mr * 1.4 * A.one); } c.restore(); c.beginPath(); c.arc(mxx, myy, mr, 0, 7); c.lineWidth = 4; c.strokeStyle = '#93A5AF'; c.stroke(); SOLID.push({ x: mxx, y: myy, w: 2 * mr, h: 2 * mr });
      var hq = q && !q.done, ask = hq && t === 'spacing' ? q.p.ask : ''; tag(c, mxx + mr + 44, Math.max(G.ty0 + 14, myy - mr * 0.5), ask === 'd' ? 'd = ?' : 'd = ' + M.fmt(A.d, 3) + ' mm', P.ink); var by = G.ty1 - 14; c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(G.sx, by); c.lineTo(wx, by); c.moveTo(G.sx, by - 6); c.lineTo(G.sx, by + 6); c.moveTo(wx, by - 6); c.lineTo(wx, by + 6); c.stroke(); if(may('wall')){ SOLID.push({ x: wx, y: by, w: 38, h: 38 }); } tag(c, (G.sx + wx) / 2, by, ask === 'L' ? 'L = ?' : 'L = ' + M.fmt(A.L, 2) + ' m', P.ink);
      if(q) tag(c, lx + lw / 2 + 10, cy + 32, ask === 'nm' ? 'λ = ?' : 'λ = ' + Math.round(A.nm) + ' nm', P.ink);
      // the wall from the front
      c.fillStyle = '#05090C'; c.fillRect(0, G.wy, G.W, G.wh); if(vis) strip1(c, function(u){ return 0.04 + 0.96 * Math.pow(mix(X.light((u * G.W - G.mx) / G.mm / D), 0.25, A.one), 0.6); }, Math.round(G.W), 0, G.wy, G.W, G.wh); else txt(c, G.mx, G.wy + G.wh / 2, '?', { s: 34 });
      c.fillStyle = '#F4F1E6'; c.fillRect(0, G.wy + G.wh, G.W, G.H - G.wy - G.wh); c.strokeStyle = '#22323F'; for(i = -Math.floor(G.W / 2 / G.mm); i <= G.W / 2 / G.mm; i++){ x = G.mx + i * G.mm; c.lineWidth = i % 5 ? 1 : 2; c.beginPath(); c.moveTo(x, G.wy + G.wh); c.lineTo(x, G.wy + G.wh + (i % 5 ? 6 : 10)); c.stroke(); if(i % 5 === 0 && x > 14 && x < G.W - 26) txt(c, x, G.wy + G.wh + 21, Math.abs(i) + (i ? '' : ' mm'), { s: 12, w: 800, fg: '#22323F' }); }
      if(vis && A.one < 0.05 && (!q || q.done)){ var gap2 = D * G.mm; if(gap2 > (G.nar ? 32 : 38)) for(i = -Math.floor(G.W / 2 / gap2); i <= G.W / 2 / gap2; i++){ x = G.mx + i * gap2; if(x < 18 || x > G.W - 18) continue; if(!q && Math.abs(x - G.mx - clamp(A.y, -G.R, G.R) * G.mm) < 18) continue; rr(c, x - 15, G.wy + G.wh - 24, 30, 19, 9); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(); txt(c, x, G.wy + G.wh - 14.5, i ? Math.abs(i) + ' λ' : '0', { s: G.nar ? 12 : 13.5, fg: '#0B1B33' }); } }
      if(!q){ var fx = G.mx + clamp(A.y, -G.R, G.R) * G.mm; c.beginPath(); c.moveTo(fx, G.fy); c.lineTo(fx, G.wy + G.wh); c.lineWidth = 5; c.strokeStyle = '#0B1B33'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); SOLID.push({ x: fx, y: G.fy, w: 38, h: 38 }); var ef = X.extraFar(st), kd = X.kindOf(ef); tag(c, fx + (fx > G.W * 0.6 ? -1 : 1) * (G.nar ? 78 : 92), G.fy, X.lam(ef) + (kd === 'between' ? '' : ': ' + kd), P.ex); }
      else if(q.done && t === 'spacing'){ var n = q.p.ask === 'm' ? q.p.m : Math.max(1, q.p.N), x1 = G.mx + n * D * G.mm; if(x1 > G.W - 8){ n = 1; x1 = G.mx + D * G.mm; } c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(G.mx, G.fy + 12); c.lineTo(x1, G.fy + 12); c.moveTo(G.mx, G.fy + 4); c.lineTo(G.mx, G.wy); c.moveTo(x1, G.fy + 4); c.lineTo(x1, G.wy); c.stroke(); tag(c, (G.mx + x1) / 2, G.fy - 8, X.mm(n * D), P.ex); }
      else if(t === 'change') tag(c, G.mx, G.fy + 6, A.one > 0.5 ? 'no fringes' : hq ? X.mm(q.p.D) + ' apart' : X.mm(D) + ' apart', P.ex);
    }
    function paint(){ if(!G) return; var c = cx; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(bg, 0, 0); c.imageSmoothingEnabled = true; c.setTransform(dpr, 0, 0, dpr, 0, 0); TAGS = []; SOLID = []; if(G.v === 'far') farv(c); else if(G.v === 'beams') beams(c); else near(c); layTags(c); }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var q = S.q, st = S.st, ph = window.innerWidth < 600, v = view(), hid = hidden(), e; if(!q){ cause.set(tab === 'near' ? X.chain1(st, ph) : X.chain2(st, ph)); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; say(cause.text()); }
      if(v === 'far') cv.setAttribute('aria-label', 'A laser, two slits and a wall. ' + (hid && q.p.type === 'spacing' ? '' : 'The slits are ' + st.d + ' millimeters apart, the wall is ' + st.L + ' meters away, the light has ' + st.nm + ' nanometers. ' + (st.one ? 'One slit is covered, so there are no fringes.' : 'Bright fringes are ' + X.mm(X.dy(st)) + ' apart.')));
      else { e = X.paths(st); cv.setAttribute('aria-label', 'Light waves of ' + st.nm + ' nanometers spread from two slits ' + (hid && q.p.ask === 'd' ? '' : st.d + ' micrometers apart') + ' to a screen. ' + (hid || v === 'beams' ? '' : 'At the point the paths differ by ' + X.lam(e.extra) + ', and it is ' + X.kindOf(e.extra) + '.')); } refLater();
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function bars(){ var q = !!S.q, st = S.st, R = tab === 'near' ? X.NEAR : X.FAR; bar.hidden = q; if(q) return; Object.keys(KB).forEach(function(k){ KB[k].setAttribute('aria-pressed', String(X.COLORS[k] === st.nm)); }); dt.textContent = 'd = ' + M.fmt(st.d, 3) + (tab === 'near' ? ' μm' : ' mm'); dm.disabled = st.d <= R[0]; dp.disabled = st.d >= R[1]; ub.disabled = !past.length; }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-sw-p', text: 'Drag the point', side: 'below', at: function(){ var p = where('point'); return [p[0], p[1] + 22]; } });
    var cue2 = K.cue(layer, { key: 'cph-sw-f', text: 'Drag the flag', side: 'above', at: function(){ var p = where('flag'); return [p[0], p[1] - 22]; } });
    var tour = K.tour({ key: 'cph-sw', label: 'Show me how', steps: [
      { id: 'point', text: 'Drag the point along the screen. The pink part is how much longer one path is. Count its waves.', target: function(){ return tab === 'near' ? HP : tabs.el.querySelector('[data-v="near"]'); } },
      { id: 'color', text: 'Change the color. Longer waves, so fewer of them fit in the same extra path.', target: function(){ return colors; } },
      { id: 'flag', text: 'Now the real thing: a wall meters away. Move the flag from fringe to fringe.', target: function(){ return tab === 'far' ? HF : tabs.el.querySelector('[data-v="far"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(tab !== 'near'){ tabs.value('near'); setTab('near'); cue.hide(false); } tour.start(true); }
    function setTab(v){ var was = tab; tab = v; if(S.q) return; if(was !== v) past = []; cue.hide(false); cue2.hide(false); head.purpose(WHY[v]); showSt(v === 'near' ? E1 : E2); refHtml(); setTimeout(function(){ if(!S.q && tab === v) (v === 'near' ? cue : cue2).show(); }, K.reduced() ? 0 : 450); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'sw-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(tab === 'near'){ var q = X.paths(st); o += '<h3 class="ls-title-l">The paths now</h3>' + T.dataTable(['Path', 'Length', 'In wavelengths'], [['Upper slit', M.fixed(q.a, 2) + ' μm', M.fixed(q.a * 1000 / st.nm, 2) + ' λ'], ['Lower slit', M.fixed(q.b, 2) + ' μm', M.fixed(q.b * 1000 / st.nm, 2) + ' λ'], ['Difference', M.fixed(Math.abs(q.b - q.a), 2) + ' μm', M.fixed(Math.abs(q.extra), 2) + ' λ']]); } }
      ref.innerHTML = o + '<h3 class="ls-title-l">The rules</h3><p><b>Bright:</b> the paths differ by a whole number of wavelengths, d sin θ = mλ.</p><p><b>Dark:</b> a half is left over, d sin θ = (m + ½)λ.</p><p><b>On a far screen:</b> bright fringes are Δy = λL/d apart.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>On the first tab the slits, the waves and the screen are drawn to one scale. Each path carries its own wave. The pink part is the extra length, with a white mark after each whole wavelength.</p><p>“At the point” shows the two waves as they arrive, and their sum below the line. Crest on crest gives a large sum. Crest on trough gives nothing.</p><p>Equal paths are the center bright fringe. But unequal paths can be bright too: what counts is whether whole waves are left over.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The slits are so thin that each one alone would light the screen evenly, and both waves arrive equally strong. Real slits make the outer fringes dimmer. The waves are slowed down enormously. On the second tab the beams are drawn at far too large an angle. The real ones are under a degree or two apart.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'sw-q'), det = el('div', 'ls-drisw-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, first: null }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function showSt(st){ S.st = st; fresh = true; bars(); names(); G = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p; q.show = false; if(!q.st) q.st = X.clone(p.st);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; showSt(q.st);
      var form = el('form', 'sw-form'), msg = el('div', 'sw-msg'), sl = el('ol', 'sw-sol'), act = el('div', 'sw-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.num){ num = el('label', 'sw-num', '<span class="sw-lab">' + p.num.lab + '</span><span class="sw-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.num.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'sw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sw-op', '<input type="radio" name="sw-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function on(f){ var z = f.querySelector('input:checked'); return z ? z.value : null; }
      function answer(){ if(inp) return inp.value; if(p.options) return on(form); return q.moved ? S.st.y : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.map(esc).join('</li><li>') + '</li></ul>' : esc(v.why[0])) + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(p.type === 'place'){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = M.fmt(p.key, p.type === 'order' ? 4 : 3); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        // now the picture plays the answer
        var fr = X.clone(A); if(p.after) S.st = X.clone(p.after); if(p.type === 'place') S.st.y = p.key; q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var u = p.num && p.num.unit, ans = p.type === 'place' ? 'here the paths differ by ' + X.lam(p.e) : p.num ? M.fmt(p.key, p.type === 'order' ? 4 : 3) + (u === '°' ? '' : ' ') + u : p.options.filter(function(z){ return z.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'sw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drisw-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        bars(); q.place(); layout(true); if(!K.reduced()) for(var k in fr) A[k] = fr[k]; change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'sw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); showSt(E1); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__sw = { S: S, A: A, G: function(){ return G; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, set: function(st, t){ tab = t || tab; if(tab === 'near') E1 = st; else E2 = st; showSt(st); } };
  });
})();
