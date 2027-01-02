/* Risk Lab (nutrition/tools/risk-lab.html): docs/tools-v2-risk-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a percent in a headline means little until you know the risk it starts from. Two crowds of 1,000 drawn people stand in
   a park, without and with a food. Whoever gets the disease steps to the front. Move the starting risk: the newspaper above stays the
   same, and the number of people behind it changes.

   Every person is really there: 1,000 on each side, and the shirts are counted, never estimated. All bodies have one height.
   cur() is the setting that the picture shows at this moment (it runs after the knob); people, labels and the sentence all read it.
   Model: NtrMath.riskLab. People: assets/course/people/ (drawn: scripts/people/drawn), white shirts dyed through their own mask. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.riskLab;
  if(!T || !X) return;
  var SLUG = 'risk-lab', esc = T.esc, PI = Math.PI, N = X.N, BASE = ((document.querySelector('script[src*="course/tool-kit2.js"]') || {}).src || '').replace(/tool-kit2\.js.*$/, '') + 'people/';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#22303A', ANY = '#A63C00', EXT = '#B3124A', SPA = '#0A6E7D'; // one color per idea: gets it anyway, extra, spared. The picture keeps them in dark mode

  /* ---- the people: four drawn adults of one height; shirts in pale colors, or dyed */
  var WHO = ['female', 'adult2', 'female2', 'adult'], FILE = { adult: 'adult-cW', adult2: 'adult2-cW', female: 'female-cX', female2: 'female2-cX' }, IMG = {}, SP = {}, SH = {}, waiting = [];
  var DYE = { any: '#F58A3C', ext: '#E3215F', spa: '#1FB2C4', p0: '#FFFFFF', p1: '#D5E2EE', p2: '#F1E6CC', p3: '#D8E6D2', p4: '#E8DCE8' }, MIP = [10, 14, 19, 26, 36, 50, 70, 98, 137, 192, 268];
  Object.keys(FILE).forEach(function(w){ [FILE[w], w + '-shirt'].forEach(function(f){ var i = new Image(); IMG[f] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(g){ g(); }); }; i.src = BASE + f + '.webp'; }); });
  function sprite(w, dye, px){ // one person with a shadow, at the next larger of a few sizes
    var m = 0; while(m < MIP.length - 1 && MIP[m] < px * 0.94) m++; var H = MIP[m], key = w + dye + m; if(SP[key]) return SP[key]; var a = IMG[FILE[w]], k = IMG[w + '-shirt']; if(!a.ok || !k.ok) return null;
    var W = Math.round(H * 0.44), h = H * 0.975, iw = h * 0.4, x = (W - iw) / 2, v = document.createElement('canvas'), c = v.getContext('2d'); v.width = W; v.height = H; c.imageSmoothingQuality = 'high'; c.fillStyle = 'rgba(20,45,15,.32)'; c.beginPath(); c.ellipse(W / 2, H * 0.962, W * 0.36, H * 0.028, 0, 0, 7); c.fill();
    var q = document.createElement('canvas'), e = q.getContext('2d'); q.width = W; q.height = H; e.imageSmoothingQuality = 'high'; e.drawImage(a, x, 0, iw, h); if(DYE[dye] !== '#FFFFFF'){ var t = document.createElement('canvas'), d = t.getContext('2d'); t.width = W; t.height = H; d.imageSmoothingQuality = 'high'; d.drawImage(k, x, 0, iw, h); d.globalCompositeOperation = 'source-in'; d.fillStyle = DYE[dye]; d.fillRect(0, 0, W, H); e.globalCompositeOperation = 'multiply'; e.drawImage(t, 0, 0); }
    c.drawImage(q, 0, 0); return (SP[key] = v);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function set(id){ return X.SETS.filter(function(k){ return k.id === id; })[0]; }
    var S = { mode: 'explore', q: null, c: set('rare'), b: 1, r: 2 }, EX = { c: S.c, b: 1, r: 2 }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'rk-stage'), head = K.head({ purpose: 'A percent means little until you know the starting risk', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'rk-scene', '<svg class="rk-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="rk-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'rk-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this means in people' }), why = el('div', 'rk-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'rk-bar'); layer.el.appendChild(bar);
    function pickSet(c){ S.c = c; S.b = c.b; S.r = c.r; A.lb = Math.log(c.b); keep(); first(); tour.did('set'); setup(); T.event('nutrition-tool-use', { tool: SLUG, what: c.id }); }
    function keep(){ if(!S.q) EX = { c: S.c, b: S.b, r: S.r }; }
    function paintBar(){
      var L = X.SETS; bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return;
      if(G && G.W < 900){ var e = el('select', 'rk-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === S.c ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ pickSet(set(e.value)); var n = bar.querySelector('select'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Example'); L.forEach(function(k){ var b = el('button', 'rk-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k === S.c)); b.addEventListener('click', function(){ pickSet(k); var n = bar.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    var kV = null, kR = null, drag = false; // drag: a finger holds the knob; it goes on when the picture is laid out again in the middle of it
    function knobOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function axisOn(){ return !S.q || S.q.p.type === 'make'; }
    function idx(L, v){ var i0 = 0, d = 1e18; L.forEach(function(x, i){ if(Math.abs(x - v) < d){ d = Math.abs(x - v); i0 = i; } }); return i0; }
    function makeKnobs(){
      if(kV) kV.el.remove(); if(kR) kR.el.remove(); kV = kR = null; scene.onpointerdown = scene.onpointermove = scene.onpointerup = scene.onpointercancel = null; if(!G || !G.axis || !knobOn()) return; var L = G.stops, i0 = idx(L, S.b);
      kV = K.drag(layer, { key: 'ntr-rk-base', label: 'Starting risk: cases in 1,000 people without it', min: 0, max: L.length - 1, step: 1, value: i0, track: [G.x0, G.ty, G.x1, G.ty], chip: false, valuetext: function(v){ return L[v] + ' in 1,000'; }, onInput: function(v){ S.b = L[v]; keep(); first(); tour.did('base'); if(S.q) S.q.touched(); spot(v); change(); } });
      // the kit spaces a knob evenly by its steps; this ruler has a log scale, so the knob is put where its value is
      spot(i0); if(drag) kV.input.focus({ preventScroll: true }); scene.onpointerdown = function(e){ if(!kV || e.button > 0) return; var p = pt(e); if(Math.abs(p[1] - G.ty) > 26) return; e.preventDefault(); e.stopPropagation(); drag = true; try{ scene.setPointerCapture(e.pointerId); }catch(x){} go1(p[0]); kV.input.focus({ preventScroll: true }); };
      scene.onpointermove = function(e){ if(drag) go1(pt(e)[0]); }; scene.onpointerup = scene.onpointercancel = function(){ drag = false; };
      function go1(x){ var b = 0, dd = 1e18; L.forEach(function(v, i){ var q = Math.abs(xOf(v) - x); if(q < dd){ dd = q; b = i; } }); var inp = kV.input; if(+inp.value !== b){ inp.value = b; inp.dispatchEvent(new Event('input', { bubbles: true })); } }
      if(!S.q){ var R = X.ratios(S.c), q = G.rr; kR = K.drag(layer, { key: 'ntr-rk-ratio', quiet: true, label: 'Change the headline: the risk ratio', min: 0, max: R.length - 1, step: 1, value: idx(R, S.r), track: [q[0], q[1], q[2], q[1]], valuetext: function(v){ return 'risk ratio ' + R[v] + ', ' + X.quote(R[v]); }, onInput: function(v){ S.r = R[v]; keep(); first(); tour.did('ratio'); A.flip = K.reduced() ? 1 : 0; change(); } }); }
    }
    function pt(e){ var r = cv.getBoundingClientRect(), z = r.width / G.W || 1; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; }
    function spot(i){ if(!kV || !G) return; var x = xOf(G.stops[i]), f = i / (G.stops.length - 1), w = G.x1 - G.x0; kV.place([x - f * w, G.ty, x - f * w + w, G.ty]); }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(440, vh - 40) + 'px'; return; }
      if(S.q){ scene.style.height = (axisOn() ? (ph ? 470 : 560) : ph ? 330 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.32) - (ph ? 88 : 104)), ph ? 500 : 560, ph ? 640 : 780) + 'px';
    }
    function heads(){ return S.q ? S.q.p.head : [1]; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = S.q, ph = W < 560, low = H < 440 && W > 560, ax = axisOn(), hd = heads(), g = { W: W, H: H, ph: ph, low: low, axis: ax, q: !!q }, y = q ? 14 : low ? 54 : 62;
      g.strip = !ax ? 0 : low ? 76 : ph ? 88 : 92; g.ay = H - g.strip; g.ty = g.ay + (low ? 34 : 40); g.fy = g.ay + (low ? 61 : ph ? 71 : 74); g.x0 = ph ? 24 : 44; g.x1 = W - (ph ? 24 : 44);
      g.papers = []; if(hd){ var two = hd.length > 1, ph1 = two ? (ph ? 74 : low ? 52 : 78) : ph ? 58 : low ? 46 : 74, side = !q && W >= 860, pw = two ? Math.min(W / 2 - 14, 440) : Math.min(W - 20, side ? 580 : 560); for(var i = 0; i < hd.length; i++) g.papers.push({ x: two ? W * (0.25 + i * 0.5) : W / 2, y: y, w: pw, h: ph1 }); y += ph1; if(!q){ if(side){ g.rr = [W / 2 + pw / 2 + 34, y - ph1 / 2 + 11, Math.min(W - 30, W / 2 + pw / 2 + 250)]; g.rl = [(g.rr[0] + g.rr[2]) / 2, y - ph1 / 2 - 13]; } else { g.rr = [W * 0.46, y + 22, W - 34]; g.rl = [W * 0.42, y + 22]; y += 38; } } }
      g.cy = y + (ph ? 17 : 20); g.gap = ph ? 14 : 44; g.m = ph ? 4 : 20; g.yT = g.cy + (ph ? 42 : 20); g.yB = g.ay - (ax ? 10 : 12);
      // a cell for each person: the tallest people for which 1,000 fit with room in front
      var w = (W - 2 * g.m - g.gap) / 2, best = 0; for(var c = 12; c < 100; c++){ var rows = Math.ceil(N / c), h = Math.min(w / (c + 0.5) / 0.3, (g.yB - g.yT) / ((rows - 1) * 0.4 + 3.75)); if(h > best){ best = h; g.cols = c; g.rows = rows; } }
      g.h = best; g.dx = w / (g.cols + 0.5); g.dy = best * 0.4; g.yT += best * 0.95; g.w = w; g.box = [g.m, g.m + w + g.gap]; g.sky = g.yT - best * 0.55; G = g; if(ax) g.stops = q ? X.BASES : X.bases(S.c);
      bg = null; still = null; paintBar(); makeKnobs(); if(A.P){ aim(); place(); } paint(); if(cue.active()) cue.place();
    }
    function xOf(v){ return G && G.axis ? mix(G.x0, G.x1, Math.log(v) / Math.log(300)) : 0; }

    /* ================================================================ what the picture shows now */
    var A = { P: null, M: [], drawn: 0, step: 0, lb: 0, flip: 1, s: 1 }, raf = 0, last = 0, now0 = 0, seen = true, still = null;
    function cur(){ if(!axisOn()) return { b: S.b, r: S.r }; var b = S.b, d = 1e18; if(Math.abs(A.lb - Math.log(b)) > 0.004) (G ? G.stops : X.BASES).forEach(function(v){ var q = Math.abs(Math.log(v) - A.lb); if(q < d){ d = q; b = v; } }); return { b: b, r: S.r }; }
    function hidden(){ var q = S.q; return !!q && q.p.type === 'make' && !(q.done || q.show); }
    function crowds(){ // the two crowds as they are now: { name, n (exact cases), any, ext, spared, d, hide }
      var q = S.q, c = cur(), L; if(q && q.p.type !== 'make') return (q.done ? q.p.after : q.p.before).map(function(o){ return { name: o.name, hide: o.hide, any: o.any || 0, ext: o.ext || 0, spared: o.spared || 0, n: (o.any || 0) + (o.ext || 0), d: o.ext || o.spared || 0 }; });
      L = X.look(c.b, c.r); var f = q ? q.p.w.food : S.c.food; return [{ name: 'Without ' + f, any: c.b, ext: 0, spared: 0, n: c.b, d: 0 }, { name: 'With ' + f, hide: hidden(), any: L.any, ext: L.ext, spared: L.spared, n: L.y, d: Math.abs(L.d) }];
    }
    var key0 = '';
    function aim(){ // everybody's place. The first in line get it; they stand in front, larger while they are few (the same size on both sides)
      var C = crowds(), n = C.map(function(o){ return o.hide ? 0 : o.any + o.ext; }), g = G, s1 = 2.7, i, j; key0 = JSON.stringify(C);
      function fits(m, z, sp){ if(!m) return true; var cc = Math.max(1, Math.floor(g.cols / z)), rc = Math.ceil(m / cc), rr = Math.ceil((N - m - sp) / g.cols) + Math.ceil(sp / g.cols); return g.yB - (rc - 1) * g.dy * z - g.h * z * 1.02 >= g.yT + (rr - 1) * g.dy; }
      while(s1 > 1 && !(fits(n[0], s1, 0) && fits(n[1], s1, C[1].hide ? 0 : C[1].spared) && fits(n[0], s1, C[0].spared))) s1 -= 0.05; s1 = Math.max(1, s1);
      for(j = 0; j < 2; j++){ var m = n[j], cc = Math.max(1, Math.floor(g.cols / s1)), x0 = g.box[j], mid = x0 + g.w / 2, sp = C[j].hide ? 0 : C[j].spared; for(i = 0; i < N; i++){ var p = A.P[j][i], role; if(i < m){ var r = Math.floor(i / cc), k = Math.min(cc, m - r * cc), t = i - r * cc; p.tx = mid + (t - (k - 1) / 2) * g.dx * s1 + (r % 2 ? 0.22 : 0) * g.dx * s1; p.ty = g.yB - r * g.dy * s1; p.th = g.h * s1; role = i < C[j].any ? 'any' : 'ext'; }
        else { var b = N - 1 - i, q = Math.floor(b / g.cols), u = b % g.cols, col = u % 2 ? g.cols - 1 - (u - 1) / 2 : u / 2; p.tx = x0 + (col + 0.5 + (q % 2 ? 0.5 : 0) + (rnd(i, 3) - 0.5) * 0.62) * g.dx; p.ty = g.yT + (q + (rnd(i, 4) - 0.5) * 0.3) * g.dy; p.th = g.h * (0.9 + 0.12 * q / g.rows); role = i < m + sp ? 'spa' : 'p' + p.t; if(i < m + sp){ var sr = Math.floor((i - m) / g.cols), sk = Math.min(g.cols, sp - sr * g.cols), z1 = Math.min(1.25, g.cols / sk); p.th = g.h * (sk < g.cols * 0.8 ? 1.12 : 1); p.tx = mid + (i - m - sr * g.cols - (sk - 1) / 2) * g.dx * z1; p.ty = g.yT + (Math.ceil((N - m - sp) / g.cols) + Math.ceil(sp / g.cols) - 1 - sr + 0.15) * g.dy; } }
        if(role !== p.c){ p.was = p.c; p.c = role; p.a = p.was ? 0 : 1; p.wait = rnd(i, 7) * 0.22; } } }
      if(A.P[0][0].h) bake(); else still = null;
    }
    function moves(p){ return p.wait > 0 || p.a < 1 || p.x !== p.tx || p.y !== p.ty || p.h !== p.th; }
    function bake(){ // the park with everybody who stands still; whoever walks is drawn over it, frame by frame
      if(!IMG['adult-shirt'].ok) return; if(!bg) bg = drawBg(); if(!still || still.width !== cv.width || still.height !== cv.height){ still = document.createElement('canvas'); still.width = cv.width; still.height = cv.height; } var d = still.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(bg, 0, 0); d.setTransform(dpr, 0, 0, dpr, 0, 0); d.imageSmoothingQuality = 'high'; A.M = [];
      for(var j = 0; j < 2; j++) for(var i = N - 1; i >= 0; i--){ var p = A.P[j][i]; if(moves(p)) A.M.push(p); else if(!one(d, p, i)){ still = null; return; } }
    }
    function place(){ for(var j = 0; j < 2; j++) for(var i = 0; i < N; i++){ var p = A.P[j][i]; p.x = p.tx; p.y = p.ty; p.h = p.th; p.a = 1; p.wait = 0; p.go = 0; } still = null; }
    function people0(){ A.P = [0, 1].map(function(){ var L = []; for(var i = 0; i < N; i++) L.push({ w: WHO[Math.floor(rnd(i, 1) * 4)], t: Math.floor(rnd(i, 2) * 5), c: null, a: 1, wait: 0, k: 6 + rnd(i, 5) * 5 }); return L; }); }
    var busy = false;
    function settled(){ return !busy && Math.abs(A.lb - Math.log(S.b)) < 0.004; }
    function setup(){ A.flip = K.reduced() ? 1 : 0; if(!A.P) people0(); var f = !G; layout(true); if(!G) return; if(f){ A.lb = Math.log(S.b); aim(); place(); } change(); }
    var old = null; function fade(){ // motion off: the crowds change in a short cross fade, nobody walks
      if(!G || !A.P || !A.P[0][0].h || old) return; old = { c: document.createElement('canvas'), a: 1, t: 0 }; old.c.width = cv.width; old.c.height = cv.height; old.c.getContext('2d').drawImage(cv, 0, 0); function step(t){ if(!old) return; if(old.t) old.a -= Math.min(60, t - old.t) / 240; old.t = t; if(old.a <= 0) old = null; paint(); if(old) requestAnimationFrame(step); } requestAnimationFrame(step); }
    function change(){ if(K.reduced()){ if(JSON.stringify(crowds()) !== key0 || Math.abs(A.lb - Math.log(S.b)) > 0.004) fade(); A.lb = Math.log(S.b); aim(); place(); busy = false; words(); paint(); return; } if(JSON.stringify(crowds()) !== key0){ aim(); busy = true; } words(); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !A.P) return; if(K.reduced()){ A.lb = Math.log(S.b); aim(); place(); busy = false; words(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; if(A.flip < 1) A.flip = Math.min(1, A.flip + dt / 0.45);
      var d = Math.log(S.b) - A.lb; if(!busy && !d && A.flip >= 1 && now0 - A.drawn < 0.045){ raf = requestAnimationFrame(tick); return; } A.drawn = now0; if(d && now0 - A.step > 0.1){ A.step = now0; A.lb = Math.abs(d) < 0.004 ? Math.log(S.b) : A.lb + d * 0.6; if(JSON.stringify(crowds()) !== key0){ aim(); busy = true; words(); } }
      if(busy){ var on = false; for(var i = 0; i < A.M.length; i++){ var p = A.M[i]; if(p.wait > 0){ p.wait -= dt; on = true; continue; } if(p.a < 1){ p.a = Math.min(1, p.a + dt / 0.2); on = true; } var dx = p.tx - p.x, dy = p.ty - p.y, dh = p.th - p.h; if(dx || dy || dh){ var e = Math.abs(dx) + Math.abs(dy) + Math.abs(dh); if(e < 0.5){ p.x = p.tx; p.y = p.ty; p.h = p.th; p.go = 0; } else { var f = Math.min(1, dt * p.k); p.x += dx * f; p.y += dy * f; p.h += dh * f; p.go = Math.abs(dy) > 3 ? 1 : 0; on = true; } } } if(!on || !still){ busy = !!on; bake(); words(); } }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, fam){ c.font = (w || 800) + ' ' + px + 'px ' + (fam || font); c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function width(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.2; }
    function chip(c, t, x, y, col, px, solid){ var w = width(c, t, px), h = px * 1.72; rr(c, x, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.font = '900 ' + px + 'px ' + font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x + px * 0.6, y + 0.8); return x + w; }
    function drawBg(){ // a park on a clear day: hills, trees, a mown lawn, a path between the crowds, two posts with a line for the newspaper
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, b = G.sky, bot = G.axis ? G.ay : H, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = lin(c, 0, b, [[0, '#86C5EC'], [1, '#E4F3F6']]); c.fillRect(0, 0, W, b + 2);
      var u = G.ph ? 0.6 : G.low ? 0.55 : 1; [['#B9D8CF', 0.5, 40, 0.9], ['#9CC9A8', 0.7, 26, 2.1]].forEach(function(q, n){ c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, b + 4); for(x = 0; x <= W; x += 12) c.lineTo(x, b - (q[2] + Math.sin(x * 0.006 * q[1] + q[3]) * 16 + Math.sin(x * 0.017 + n) * 7) * u); c.lineTo(W, b + 4); c.closePath(); c.fill(); });
      for(i = 0, x = -10; x < W + 40; i++){ var h = (46 + rnd(i, 1) * 34) * u; if(Math.abs(x - W / 2) > 26 * u) tree(c, x, b + 3, h, i); x += (30 + rnd(i, 2) * 44) * u; }
      c.fillStyle = lin(c, b, bot, [[0, '#8CC26B'], [0.35, '#7DBA5E'], [1, '#5E9F49']]); c.fillRect(0, b, W, bot - b); for(i = 0; i < 16; i++){ if(i % 2) continue; c.fillStyle = 'rgba(255,255,220,.10)'; c.beginPath(); var a0 = (i - 8) / 8, a1 = (i - 7) / 8; c.moveTo(W / 2 + a0 * W * 0.55, b); c.lineTo(W / 2 + a1 * W * 0.55, b); c.lineTo(W / 2 + a1 * W * 1.1, bot); c.lineTo(W / 2 + a0 * W * 1.1, bot); c.closePath(); c.fill(); }
      var pw = G.gap * 0.34, pb = G.gap * 0.5; c.fillStyle = lin(c, b, bot, [[0, '#E9DDBE'], [1, '#D9C79C']]); c.beginPath(); c.moveTo(W / 2 - pw, b); c.lineTo(W / 2 + pw, b); c.lineTo(W / 2 + pb, bot); c.lineTo(W / 2 - pb, bot); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,90,40,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2 - pw, b); c.lineTo(W / 2 - pb, bot); c.moveTo(W / 2 + pw, b); c.lineTo(W / 2 + pb, bot); c.stroke();
      for(i = 0; i < (G.ph ? 40 : 90); i++){ var gx = rnd(i, 21) * W, gy = mix(bot, G.yB - G.h * 2.6, rnd(i, 22) * 0.9); if(Math.abs(gx - W / 2) < pb + 4) continue; c.strokeStyle = 'rgba(48,96,36,.5)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(gx - 2.5, gy - 4); c.lineTo(gx, gy); c.lineTo(gx + 2.5, gy - 5); c.stroke(); if(i % 5 === 0){ c.fillStyle = i % 2 ? '#fff' : '#FFE27A'; c.beginPath(); c.arc(gx + 5, gy - 3, 1.9, 0, 7); c.fill(); } }
      if(G.axis){ c.fillStyle = lin(c, G.ay, H, [[0, '#FFF9EA'], [1, '#F3E7CB']]); c.fillRect(0, G.ay, W, H - G.ay); c.fillStyle = '#C7A767'; c.fillRect(0, G.ay, W, 3); ruler(c); }
      return v;
    }
    function tree(c, x, y, h, i){ c.fillStyle = '#7A5636'; c.fillRect(x - h * 0.04, y - h * 0.4, h * 0.08, h * 0.4); [[0, -0.7, 0.26, '#4E9150'], [-0.17, -0.55, 0.2, '#438246'], [0.17, -0.56, 0.2, '#5CA25C'], [0.03, -0.86, 0.17, '#6DB36A']].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * h, y + q[1] * h, q[2] * h * (1 + (i % 3) * 0.08), 0, 7); c.fillStyle = q[3]; c.fill(); }); }
    function ruler(c){ var y = G.ay, px = G.ph ? 12 : 13.5; c.fillStyle = '#D8C493'; rr(c, G.x0 - 4, G.ty - 2.5, G.x1 - G.x0 + 8, 5, 2.5); c.fill(); [1, 2, 5, 10, 20, 50, 100, 200, 300].forEach(function(v){ if(G.ph && v === 200) return; var x = xOf(v); c.fillStyle = '#8A744A'; c.fillRect(x - 1, y + 3, 2, 6); text(c, String(v), x, y + 17, px, '#5B4A28', 'center'); }); }
    function clouds(c){ var t = K.reduced() ? 20 : now0, b = G.sky; c.save(); c.beginPath(); c.rect(0, 0, G.W, b * 0.7); c.clip(); for(var i = 0; i < 5; i++){ var x = ((i * 0.23 * G.W + t * (4 + i)) % (G.W + 160)) - 80, y = b * (0.12 + (i % 3) * 0.17), s = (G.ph ? 0.6 : 1) * (0.8 + (i % 3) * 0.2); c.fillStyle = 'rgba(255,255,255,.88)'; [[0, 0, 13], [16, -7, 17], [34, -1, 14], [18, 4, 15]].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, 7); c.fill(); }); } c.restore(); }
    function wrap(c, t, w, px){ var L = wrap1(c, t, w, px), n = L.length, k = w; while(n > 1 && k > w * 0.5){ k -= 8; var Q = wrap1(c, t, k, px); if(Q.length > n) break; L = Q; } return L; } // lines of about one length
    function wrap1(c, t, w, px){ c.font = '900 ' + px + 'px Georgia, "Times New Roman", serif'; var L = [''], W = t.split(' '); W.forEach(function(x){ var k = L.length - 1, n = L[k] ? L[k] + ' ' + x : x; if(L[k] && c.measureText(n).width > w) L.push(x); else L[k] = n; }); return L; }
    function papers(c){ // the newspaper on a line. It never changes while only the starting risk moves
      var hd = heads(); if(!hd || !G.papers.length) return; var t = K.reduced() ? 0 : now0; c.strokeStyle = '#6B5A3C'; c.lineWidth = 2; var y0 = G.papers[0].y + 3; c.beginPath(); c.moveTo(-4, y0 - 3); c.quadraticCurveTo(G.W / 2, y0 + 3, G.W + 4, y0 - 3); c.stroke();
      G.papers.forEach(function(p, i){ var txt = S.q ? hd[i] : X.headline(S.c, S.r), f = A.flip < 1 ? Math.abs(Math.cos(A.flip * PI)) : 1; c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(t * 0.9 + i * 2) * 0.006); c.scale(1, Math.max(0.06, f)); var im = sheet(p, txt); c.drawImage(im, -p.w / 2 - 14, -14, p.w + 28, p.h + 32); c.restore(); });
      function sheet(p, txt){ var key = txt + p.w + '|' + p.h + '|' + dpr; if(SH[key]) return SH[key]; var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil((p.w + 28) * dpr); v.height = Math.ceil((p.h + 32) * dpr); c.scale(dpr, dpr); c.translate(p.w / 2 + 14, 14); c.shadowColor = 'rgba(30,30,20,.35)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = lin(c, 0, p.h, [[0, '#FFFEF8'], [1, '#F1EAD8']]); c.fillRect(-p.w / 2, 0, p.w, p.h); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
        var mast = p.h >= 56 ? 15 : 0; if(mast){ text(c, 'THE DAILY PLATE', 0, 10, G.ph ? 8.5 : 10, '#6A6252', 'center', 700, 'Georgia, serif'); c.fillStyle = '#9A917C'; c.fillRect(-p.w / 2 + 8, mast + 2, p.w - 16, 1); } var px = G.papers.length > 1 ? (G.ph ? 15 : 21) : G.ph ? 19 : 28, L, room = p.h - mast - 6; for(;; px -= 0.5){ L = wrap(c, txt, p.w - 22, px); if(L.length * px * 1.12 <= room || px <= 11) break; } var h = L.length * px * 1.12, y = mast + 2 + (room - h) / 2 + px * 0.6; L.forEach(function(q, k){ text(c, q, 0, y + k * px * 1.12, px, '#1D1A14', 'center', 900, 'Georgia, "Times New Roman", serif'); });
        [-0.36, 0.36].forEach(function(q){ c.fillStyle = '#D9A441'; c.fillRect(p.w * q - 3, -8, 6, 15); c.fillStyle = '#A8762A'; c.fillRect(p.w * q - 3, -1, 6, 2); }); return (SH[key] = v); }
      if(!S.q && G.rl){ var side = G.rl[0] > G.rr[0]; var lab = G.W < 350 ? 'Headline' : 'Change the headline', w = width(c, lab, 12.5), x = side ? G.rl[0] - w / 2 : G.rl[0] - w; rr(c, G.rr[0] - 12, G.rr[1] - 9, G.rr[2] - G.rr[0] + 24, 18, 9); c.fillStyle = 'rgba(255,253,246,.92)'; c.fill(); c.fillStyle = '#C9C1AE'; rr(c, G.rr[0], G.rr[1] - 1.5, G.rr[2] - G.rr[0], 3, 1.5); c.fill(); rr(c, x, G.rl[1] - 10, w, 20, 10); c.fillStyle = 'rgba(255,253,246,.92)'; c.fill(); text(c, lab, x + w / 2, G.rl[1] + 0.5, 12.5, INK, 'center'); }
    }
    function one(c, p, i){ var h = p.h, w = h * 0.44, bob = p.go ? Math.abs(Math.sin(now0 * 13 + i)) * h * 0.04 : 0, y = p.y - h * 0.962 - bob, a = sprite(p.w, p.c, h * dpr); if(!a) return false; if(p.a < 1){ var o = sprite(p.w, p.was, h * dpr); c.drawImage(o, p.x - w / 2, y, w, h); c.globalAlpha = p.a; } c.drawImage(a, p.x - w / 2, y, w, h); c.globalAlpha = 1; return true; }
    function paint(){
      if(!G || !A.P) return; var c = cx; if(!bg) bg = drawBg(); if(!still && A.P[0][0].h) bake(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(still || bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); clouds(c); if(still) A.M.forEach(function(p, i){ one(c, p, i); });
      if(old && old.c.width === cv.width && old.c.height === cv.height){ var fy = Math.round((G.yT - G.h * 1.1) * dpr), fh = Math.round((G.yB + 4) * dpr) - fy; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(old.a, 0, 1); c.drawImage(old.c, 0, fy, cv.width, fh, 0, fy, cv.width, fh); c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
      papers(c); labels(c);
      if(G.axis){ var x = xOf(cur().b), px = G.ph ? 12.5 : 14, t = 'Starting risk: ' + X.num(cur().b) + ' in 1,000', w = width(c, t, px); chip(c, t, clamp(x - w / 2, 4, G.W - w - (S.q && window.innerWidth >= 1000 ? 48 : 4)), G.fy, ANY, px, true); }
    }
    function labels(c){
      var C = crowds(), px = G.ph ? 12.5 : G.W < 900 ? 13 : 15.5; C.forEach(function(o, j){ var x = G.box[j] + (G.ph ? 2 : 0), y = G.cy, e = chip(c, fitT(c, o.name, G.w - 8, px), x, y, INK, px) + 6; if(G.ph || G.W < 820){ e = x; y += px * 1.72 + 4; if(!G.ph && G.W >= 560) { e = x; } }
        if(o.hide){ chip(c, '? in 1,000', e, y, INK, px); return; } var t = X.n1(o.n) + ' in 1,000'; if(+X.n1(o.n).replace(/,/g, '') !== +o.n.toFixed(4)) t = 'about ' + X.n1(o.n) + (G.ph ? '' : ' in 1,000'); var less = o.spared || !o.ext && S.r < 1, u = o.d ? X.n1(o.d) + (less ? ' fewer' : ' extra') : '', q = px; while(u && q > 10 && e + width(c, t, q) + 5 + width(c, u, q) > G.box[j] + G.w + (G.ph ? 3 : 0)) q -= 0.5; e = chip(c, t, e, y, ANY, q) + 5; if(u) chip(c, u, e, y, less ? SPA : EXT, q, true); });
    }
    function fitT(c, t, w, px){ return width(c, t, px) <= w ? t : t.replace(/^Without /, 'No '); }

    /* ---- words */
    function plain(t){ return t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); }
    function words(){
      var q = S.q, C = crowds(), al = 'Two crowds of 1,000 people in a park. ' + C.map(function(o){ return o.name + ': ' + (o.hide ? 'not shown yet' : X.about(o.n) + ' in 1,000 get it') + '.'; }).join(' '); cv.setAttribute('aria-label', al + (heads() ? ' Newspaper: ' + (q ? q.p.head.join('. ') : X.headline(S.c, S.r)) + '.' : '')); if(q) return;
      var u = cur(), t = X.says(S.c, u.b, u.r); cause.say(t); if(settled()) say(plain(t)); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(){ return kV && kV.el.querySelector('.tk2-knob'); }
    function at(n){ if(!n) return [40, 40]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top - z.top) / f + 2]; }
    var cue = K.cue(layer, { key: 'ntr-rk', text: 'Drag the starting risk', side: 'right', at: function(){ var p = at(knobEl()); return [p[0], G ? G.ty : p[1]]; } });
    var tour = K.tour({ key: 'ntr-rk', label: 'Show me how', steps: [
      { id: 'base', text: 'Move the starting risk. The newspaper stays the same. Watch how many people step forward.', target: function(){ return knobEl(); } },
      { id: 'ratio', text: 'Now change what the newspaper says.', target: function(){ return kR && kR.el.querySelector('.tk2-knob'); } },
      { id: 'set', text: 'Compare “Rare, doubled” with “Common, up 10%”. Which one means more people?', target: function(){ return bar; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'rk-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var L = X.look(S.b, S.r), c = S.c; o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This setting, exactly</h3>' + T.dataTable(['What', 'Value'], [['Risk without ' + esc(c.food), X.num(S.b) + ' in 1,000 (' + X.num(S.b / 10, 2) + '%)'], ['Risk ratio (relative risk)', X.num(S.r)], ['Risk with ' + esc(c.food), X.num(L.y, 2) + ' in 1,000 (' + X.num(L.y / 10, 3) + '%)'], ['Absolute difference', X.num(Math.abs(L.d), 2) + ' in 1,000 (' + X.num(Math.abs(L.d) / 10, 3) + ' percentage points)']].concat(L.d ? [[L.d > 0 ? 'Number needed to harm' : 'Number needed to treat', 'one case in about ' + X.num(X.nn(S.b, L.y), 0) + ' people']] : []), c.real && S.b === c.b && S.r === c.r ? 'Real figures' : 'Invented numbers'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Starting risk (baseline):</b> how many get the disease without the food.</p><p><b>Risk ratio:</b> the risk with the food divided by the risk without it. “50% higher” is a ratio of 1.5.</p><p><b>Absolute difference:</b> one risk minus the other. It says how many people it is about.</p><p><b>Number needed to treat or to harm:</b> 1,000 divided by the difference in 1,000. So many people have to eat the food for one case fewer, or one more.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Both crowds are the same 1,000 people, so the picture takes it that the food is the cause. A headline seldom shows that. In life nobody can tell which of the cases were the extra ones. The picture has whole people only: 7.5 cases are drawn as 8. The ratio stays the same at every starting risk here; in real groups it may not. Foods and diseases are invented, except for processed meat. The names of the invented ones mean nothing.</p>' +
        '<h3 class="ls-title-l">Sources</h3><p><b>Processed meat:</b> each 50 g eaten daily raises the risk of colorectal cancer by about 18% (International Agency for Research on Cancer, press release 240, October 2015). About 3.9% of people in the US are found to have it at some time in their life (National Cancer Institute, SEER Stat Facts, data of 2021 to 2023). That 3.9% is of everybody, people who eat processed meat included, so the risk of those who eat none is a little lower than 39 in 1,000.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'rk-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false; q.moved = false; if(make){ S.b = q.b || p.base; S.r = p.r; } else { S.b = p.b || 1; S.r = p.r || 1; } A.lb = Math.log(S.b);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; setup();
      var form = el('form', 'rk-form'), msg = el('div', 'rk-msg'), sol = el('ol', 'rk-sol'), act = el('div', 'rk-act'), ops = [], inp = null, num = null, W = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); if(W) W.gaps.forEach(function(g){ g.classList.remove('is-no'); }); };
      if(p.key != null && !p.options && !make && p.type !== 'write'){ num = el('label', 'rk-num', '<span class="rk-l">' + p.lab + '</span><span class="rk-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'rk-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'rk-op', '<input type="radio" name="rk-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.type === 'write'){ // a sentence with three gaps and a tray of numbers
        W = { v: [null, null, null], gaps: [], tray: [] }; var line = el('p', 'rk-line'), tray = el('div', 'rk-tray'); tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', 'Numbers');
        p.parts.forEach(function(t, i){ line.appendChild(document.createTextNode(t)); if(i < 3){ var g = el('button', 'rk-gap'); g.type = 'button'; g.addEventListener('click', function(){ if(q.done || W.v[i] == null) return; W.v[i] = null; clear(); show(); }); W.gaps.push(g); line.appendChild(g); } });
        p.tray.forEach(function(v){ var b = el('button', 'rk-n', X.num(v)); b.type = 'button'; b.v = v; b.addEventListener('click', function(){ if(q.done) return; var i = W.v.indexOf(null); if(i < 0 || W.v.indexOf(v) >= 0) return; W.v[i] = v; clear(); show(); }); W.tray.push(b); tray.appendChild(b); });
        var show = function(){ var nx = W.v.indexOf(null); W.gaps.forEach(function(g, i){ g.textContent = W.v[i] == null ? '?' : X.num(W.v[i]); g.classList.toggle('is-next', i === nx && !q.done); g.setAttribute('aria-label', 'Gap ' + (i + 1) + (W.v[i] == null ? ', empty' : ': ' + W.v[i] + '. Tap to empty it')); }); W.tray.forEach(function(b){ b.disabled = q.done || W.v.indexOf(b.v) >= 0; }); }; W.show = show; form.appendChild(line); form.appendChild(tray); show();
      }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri rk-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done; var h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ q.moved = true; q.b = S.b; msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(make) return q.moved ? S.b : null; if(inp) return inp.value; if(W) return W.v; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(W && v.bad != null) W.gaps[v.bad].classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        if(W){ W.v = p.key.slice(); W.show(); W.gaps.forEach(function(g){ g.classList.remove('is-no'); g.classList.add('is-ok'); }); W.tray[0].parentNode.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? X.num(p.key) + ' in 1,000 to begin with' : W ? 'now the headline has a size' : inp ? X.num(p.key) + (p.unit === '%' ? '%' : p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t; if(W) ans = shown ? 'the finished sentence is above' : 'Now the headline has a size';
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'rk-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(make){ S.b = p.key; makeKnobs(); } q.place(); change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.c = EX.c; S.b = EX.b; S.r = EX.r; A.lb = Math.log(S.b); setup(); cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    waiting.push(function(){ if(G){ SP = {}; still = null; paint(); } });
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'rk-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); setup(); A.flip = 1; refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ if(!G) setup(); else layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__rk = { S: S, A: A, G: function(){ return G; }, x: xOf, crowds: crowds, busy: function(){ return !settled(); }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
