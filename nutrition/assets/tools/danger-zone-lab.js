/* Danger Zone Lab (nutrition/tools/danger-zone-lab.html): docs/tools-v2-danger-zone-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: germs multiply by doubling while food is warm, so how fast the middle cools decides the count. A kitchen at night,
   a pot (or four shallow pans) cut open so the warm middle shows, a fridge, a thermometer in the middle and a close up of the
   cells. Drag the evening forward: the middle cools at its own pace, the colours follow the solved temperature field, and the
   cells in the close up divide while the middle is in the zone.

   Everything drawn reads one state: A.t, the hour the picture shows. Model: NtrMath.dangerZoneLab (a solved heat field and the
   growth model of the USDA ComBase Perfringens Predictor). Kit: LevlKit2. The tool never says that a food is safe to eat. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.dangerZoneLab, FX = window.LevlFx;
  if(!T || !X) return;
  var SLUG = 'danger-zone-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#22303A', HOT = '#C33A10', COLD = '#1D5A8A', GERM = '#2C7A3F';   // one colour per idea: warm food, cold food, the germs

  // the colour of food at a temperature: from a cool blue grey through butter to a glowing orange
  function heat(c){
    var S = [[2, '#9DB6C8'], [15, '#C9CBB8'], [35, '#E8C47A'], [55, '#F0A33E'], [70, '#E8732A'], [85, '#DD4E16']], i;
    if(c <= S[0][0]) return S[0][1]; if(c >= S[S.length - 1][0]) return S[S.length - 1][1];
    for(i = 1; i < S.length; i++) if(c <= S[i][0]){ var u = (c - S[i - 1][0]) / (S[i][0] - S[i - 1][0]), a = S[i - 1][1], b = S[i][1];
      var p = function(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }, q = p(a), w = p(b);
      return 'rgb(' + q.map(function(v, k){ return Math.round(mix(v, w[k], u)); }).join(',') + ')'; }
    return S[S.length - 1][1];
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, c: X.CASES[0], t: 0, hide: false }, EX = { c: X.CASES[0], t: 0 }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'dz-stage'), head = K.head({ purpose: 'How fast the middle cools decides the count', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'dz-scene', '<svg class="dz-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="dz-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'dz-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'dz-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture: the presets on top, the hour of the evening below */
    var bar = el('div', 'dz-bar'); layer.el.appendChild(bar);
    function pickCase(c){ S.c = c; S.t = 0; A.t = 0; keep(); first(); tour.did('case'); if(play) play.reset(); G = null; layout(true); update(); T.event('nutrition-tool-use', { tool: SLUG, what: c.id }); }
    function keep(){ if(!S.q) EX = { c: S.c, t: S.t }; }
    function paintBar(){
      var L = X.CASES; bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return;
      if(G && G.W < 940){ var e = el('select', 'dz-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === S.c ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Where the food stands'); e.addEventListener('change', function(){ pickCase(X.byId(e.value)); var n = bar.querySelector('select'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Where the food stands'); L.forEach(function(k){ var b = el('button', 'dz-chip', esc(G && G.W < 1150 ? k.short : k.tab)); b.type = 'button'; b.setAttribute('aria-label', k.tab); b.setAttribute('aria-pressed', String(k === S.c)); b.addEventListener('click', function(){ pickCase(k); var n = bar.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    var clockBar = null, play = null;
    function timeOn(){ return !S.q; }
    var dragOn = false;   // a pointer holds the knob: a new layout must not rebuild the control under it, or the drag dies
    function makeTime(){
      if(dragOn && clockBar && timeOn()){ place();  return; }
      if(clockBar){ clockBar.el.remove(); clockBar = null; } if(play){ play.el.remove(); play = null; } if(!timeOn()) return;
      clockBar = K.progress({ label: 'Hours since the pot came off the stove', big: true, min: 0, max: 12, step: 0.05, value: S.t, valuetext: function(v){ return X.clock(v) + ' since the stove'; },
        onInput: function(v){ S.t = v; A.t = v; keep(); first(); tour.did('time'); words(); paint(); } });
      clockBar.el.addEventListener('pointerdown', function(){ dragOn = true; });
      clockBar.name('Hour ' + X.clock(S.t)); stage.insertBefore(clockBar.el, why);
      play = K.player({ min: 0, max: 12, speed: 2.2, get: function(){ return S.t; }, set: function(v){ S.t = v; A.t = v; keep(); clockBar.value(v); clockBar.name('Hour ' + X.clock(v)); words(); paint(); }, stops: function(){ return [3, 6, 9, 12]; }, hold: 0.6, onHold: function(){ words(); }, labels: { play: 'Run the evening', pause: 'Pause', again: 'Run it again', next: 'Next hours' } });
      play.el.classList.add('is-sm'); layer.el.appendChild(play.el); place();
    }
    function place(){ if(play && G){ play.el.style.left = (G.kit.x + (G.ph ? 8 : 14)) + 'px'; play.el.style.top = (G.floor - (G.ph ? 50 : 54)) + 'px'; } }
    ['pointerup', 'pointercancel'].forEach(function(e){ window.addEventListener(e, function(){ if(dragOn){ dragOn = false; layout(true); } }); });
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; }
      if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(330, vh - 150) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 250 : 320) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.3) - (ph ? 190 : 200)), ph ? 330 : 380, ph ? 470 : 600) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var ph = W < 560, tall = W < H * 1.45, g = { W: W, H: H, ph: ph, tall: tall, q: !!S.q };
      /* The kitchen takes the left (or the top, on a narrow screen) and the evening's chart the rest: the same hours, the
         same temperatures, so the pot and the line can never disagree. */
      g.bar = S.q ? 10 : 56;                               // the row of presets
      g.strip = ph ? 28 : 34;                              // the strip of hours in the zone, at the foot
      if(S.q){ g.strip = 0; g.kit = { x: 0, y: g.bar, w: W, h: H - g.bar }; g.gr = null; }   // a problem gets the kitchen alone: the chart would give the evening away
      else { g.kit = tall ? { x: 0, y: g.bar, w: W, h: (H - g.bar - g.strip) * 0.54 } : { x: 0, y: g.bar, w: W * 0.54, h: H - g.bar - g.strip };
        g.gr = tall ? { x: 0, y: g.kit.y + g.kit.h, w: W, h: H - g.strip - g.kit.y - g.kit.h } : { x: g.kit.w, y: g.bar, w: W - g.kit.w, h: H - g.bar - g.strip }; }
      g.floor = g.kit.y + g.kit.h - (ph ? 14 : 22);        // the top of the counter
      g.back = g.floor - Math.min(130, g.kit.h * 0.4);     // where the wall meets it
      g.lensR = clamp(Math.min(ph ? 40 : 70, g.kit.h * 0.26, g.kit.w * 0.15), 24, 78);
      g.lens = { x: g.kit.x + g.lensR + (ph ? 8 : 14), y: g.kit.y + g.lensR + (ph ? 10 : 16), r: g.lensR };
      g.fw = Math.min(ph ? 54 : 96, g.kit.w * 0.17); g.fx = g.kit.x + g.kit.w - g.fw - (ph ? 6 : 12);
      var x0 = g.lens.x + g.lensR + (ph ? 6 : 14), room = g.fx - x0 - (ph ? 4 : 10);
      // a real pot is about as wide as it is deep, so the height leads and the width follows, both inside what is free
      var hFree = g.floor - g.kit.y - (ph ? 24 : 34), hh = Math.min(hFree, tall ? g.kit.h * 0.74 : g.kit.h * 0.6, 240), ww2 = hh * 1.2;
      if(ww2 > room * 0.92){ ww2 = Math.max(54, room * 0.92); hh = ww2 / 1.2; }
      g.pot = { x: x0 + room / 2, y: g.floor, w: ww2, h: hh };
      G = g; bg = null; paintBar(); makeTime(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ what the picture shows now */
    var A = { t: 0, drawn: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function now(){ return X.at(S.c, A.t); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt;
      if(!K.reduced()) paint();
      if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
    }
    function update(){ if(!G){ layout(true); if(!G) return; } words(); paint(); run(); }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function width(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.2; }
    function chip(c, t, x, y, col, px, solid, al){ var w = width(c, t, px), h = px * 1.72, x0 = clamp(al === 'left' ? x : al === 'right' ? x - w : x - w / 2, 3, G.W - w - 3); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.font = '900 ' + px + 'px ' + font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.6, y + 0.8); return w; }

    function drawBg(){ // a kitchen at night: tiled wall, a window with a moon, a wooden counter and a fridge at the side
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.kit.w, H = G.kit.y + G.kit.h, b = G.back, i, j; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = '#F7F3EA'; c.fillRect(0, 0, G.W, G.H);
      c.fillStyle = lin(c, G.kit.y, b, [[0, '#2E4A63'], [1, '#43637C']]); c.fillRect(0, G.kit.y, W, b + 2 - G.kit.y);
      var ts = G.ph ? 30 : 42; c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.14)';
      for(j = 0; b - j * ts > G.kit.y - ts; j++){ var y = b - j * ts; if(y < G.kit.y) continue; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for(i = -1; i * ts * 1.5 < W + ts; i++){ var x = (i + (j % 2) / 2) * ts * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.max(G.kit.y, y - ts)); c.stroke(); } }
      // a window over the counter, with a moon and a few stars, in the space between the close up and the fridge
      var ww = Math.min(G.ph ? 80 : 150, Math.max(0, G.fx - G.pot.x - G.pot.w / 2 - 18)), wh = Math.min(b - G.kit.y - 22, G.ph ? 62 : 104), wx = G.pot.x + G.pot.w / 2 + 12, wy = G.kit.y + 10;
      if(wh > 46 && ww > 60){ c.fillStyle = '#5C4328'; rr(c, wx - 6, wy - 6, ww + 12, wh + 12, 6); c.fill(); c.fillStyle = lin(c, wy, wy + wh, [[0, '#0E2340'], [1, '#27415F']]); rr(c, wx, wy, ww, wh, 3); c.fill();
        c.fillStyle = '#FFF4CE'; c.beginPath(); c.arc(wx + ww * 0.7, wy + wh * 0.32, Math.min(14, ww * 0.12), 0, 7); c.fill(); c.fillStyle = '#27415F'; c.beginPath(); c.arc(wx + ww * 0.76, wy + wh * 0.28, Math.min(12, ww * 0.1), 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)'; for(i = 0; i < 8; i++){ c.beginPath(); c.arc(wx + 8 + rnd(i, 2) * (ww - 16), wy + 8 + rnd(i, 3) * (wh - 16), 1.3, 0, 7); c.fill(); }
        c.strokeStyle = '#5C4328'; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke(); }
      // the counter
      c.fillStyle = lin(c, b, H, [[0, '#D9A868'], [0.1, '#E6BC80'], [1, '#C98F55']]); c.fillRect(0, b, W, H - b); c.fillStyle = 'rgba(255,245,220,.6)'; c.fillRect(0, b, W, 3);
      c.strokeStyle = 'rgba(135,82,28,.22)'; c.lineWidth = 1.3; for(i = 0; i < (H - b) / 10; i++){ var yy = b + 9 + i * 10 + rnd(i, 1) * 4; for(var xx = -rnd(i, 2) * 180; xx < W; xx += 140 + rnd(i, xx) * 200){ c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 45, yy + (rnd(i, xx + 1) - 0.5) * 5, xx + 70 + rnd(i, xx + 3) * 80, yy); c.stroke(); } }
      c.fillStyle = 'rgba(70,40,10,.18)'; c.fillRect(0, G.floor, W, H - G.floor); c.fillStyle = 'rgba(255,245,220,.5)'; c.fillRect(0, G.floor - 2, W, 2);
      return v;
    }
    /* ---- the fridge: a tall white door that opens when the food is inside it */
    function fridge(c, open){
      var g = G, w = g.fw, h = Math.min(g.floor - g.kit.y - (g.ph ? 20 : 26), g.ph ? 150 : 250), x = g.fx, y = g.floor - h;
      c.fillStyle = 'rgba(20,30,40,.25)'; rr(c, x + 4, y + 6, w, h, 8); c.fill();
      c.fillStyle = lin(c, y, y + h, [[0, '#DDE6EC'], [1, '#B9C8D2']]); rr(c, x, y, w, h, 8); c.fill(); c.lineWidth = 2; c.strokeStyle = '#8FA3B2'; c.stroke();
      var ix = x + w * 0.1, iy = y + h * 0.12, iw = w * 0.8, ih = h * 0.74;
      c.fillStyle = lin(c, iy, iy + ih, [[0, '#9FB7C6'], [1, '#7E99AB']]); rr(c, ix, iy, iw, ih, 5); c.fill();
      [0.3, 0.62].forEach(function(f){ c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(ix + 3, iy + ih * f, iw - 6, 3); });
      if(y - 14 > g.kit.y + 6) text(c, 'Fridge', x + w / 2, y - 12, g.ph ? 11.5 : 13, '#EAF2F7', 'center', 900, 'rgba(20,35,50,.85)');
    }
    /* ---- the food is inside: the shelf it stands on becomes the whole picture, in the fridge's cold light */
    function fridgeRoom(c, ice){
      var g = G, vh = g.pot.h * (S.c.v === 'pans' ? X.VESSELS.pans.d / X.VESSELS.pot.d : 1), i;
      var x0 = g.kit.x + (g.ph ? 4 : 8), x1 = g.kit.x + g.kit.w - (g.ph ? 4 : 8), y1 = g.floor + (g.ph ? 8 : 12), y0 = clamp(g.floor - vh - (g.ph ? 46 : 70), g.kit.y + 4, g.floor - 60);
      c.fillStyle = lin(c, y0, y1, [[0, ice ? '#D7EEF8' : '#E8F1F6'], [1, ice ? '#AFD8EC' : '#C3D6E2']]); rr(c, x0, y0, x1 - x0, y1 - y0, 12); c.fill();
      c.lineWidth = 3; c.strokeStyle = '#9BB3C2'; c.stroke();
      for(i = 1; i <= 1; i++){ var y = y0 + (y1 - y0) * 0.33; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x0 + 10, y, x1 - x0 - 20, 4); c.fillStyle = 'rgba(120,150,170,.35)'; c.fillRect(x0 + 10, y + 4, x1 - x0 - 20, 2); }
      c.fillStyle = 'rgba(120,150,170,.25)'; c.fillRect(x0 + 8, g.floor + 2, x1 - x0 - 16, 5);                 // the shelf the pot stands on
      if(!ice){ var sy = y0 + (y1 - y0) * 0.33, sh = Math.min((y1 - y0) * 0.24, (x1 - x0) * 0.08), mx = x0 + (x1 - x0) * 0.52; // a carton, a jar and a bowl standing on the shelf above the food
        c.fillStyle = '#F3F6F8'; rr(c, mx, sy - sh, sh * 0.5, sh, 3); c.fill(); c.fillStyle = '#C9DCE6'; c.fillRect(mx, sy - sh, sh * 0.5, sh * 0.18); c.fillStyle = '#7FA3B8'; c.fillRect(mx + sh * 0.1, sy - sh * 0.62, sh * 0.3, sh * 0.2);
        c.fillStyle = '#CFE3D6'; rr(c, mx + sh * 0.8, sy - sh * 0.72, sh * 0.46, sh * 0.72, 5); c.fill(); c.fillStyle = '#8FB49E'; rr(c, mx + sh * 0.78, sy - sh * 0.8, sh * 0.5, sh * 0.14, 3); c.fill();
        var bx2 = mx + sh * 1.7; c.fillStyle = '#E3EAEE'; c.beginPath(); c.ellipse(bx2 + sh * 0.4, sy - sh * 0.3, sh * 0.44, sh * 0.3, 0, PI, 2 * PI); c.fill(); c.fillStyle = '#B9CBD6'; c.beginPath(); c.ellipse(bx2 + sh * 0.4, sy - sh * 0.3, sh * 0.44, sh * 0.12, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(40,70,90,.18)'; [mx, mx + sh * 0.8, bx2].forEach(function(q, k){ c.beginPath(); c.ellipse(q + sh * 0.25, sy + 1, sh * 0.3, sh * 0.05, 0, 0, 7); c.fill(); }); }
      for(i = 0; i < 12; i++){ c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x0 + 18 + rnd(i, 31) * (x1 - x0 - 36), y0 + 10 + rnd(i, 32) * (y1 - y0 - 20), 1.5 + rnd(i, 33) * 1.3, 0, 7); c.fill(); }
      if(!ice){ [x0 + 5, x1 - 11].forEach(function(q){ c.fillStyle = lin(c, y0, y1, [[0, '#F0F5F8'], [1, '#CBD9E2']]); rr(c, q, y0 + 4, 6, y1 - y0 - 8, 3); c.fill(); }); }
      // to the left, not over the middle: with shallow pans the shelf sits low and a centred chip ran into the thermometer's reading
      chip(c, ice ? 'In the sink, 34 °F' : 'Inside the fridge, 40 °F', x0 + 10, y0 + (g.ph ? 13 : 16), COLD, g.ph ? 11 : 12.5, true, 'left');
    }
    /* ---- the food, cut open: every band of the cut takes the colour of the solved temperature there */
    function vessel(c){
      var g = G, o = now(), V = X.VESSELS[S.c.v], pans = V.id === 'pans', F = X.field(S.c, A.t), inFridge = o.place.id === 'fridge' || o.place.id === 'ice';
      var bx = g.pot.x, by = g.pot.y, w = g.pot.w, h = g.pot.h * (pans ? X.VESSELS.pans.d / X.VESSELS.pot.d : 1), x0 = bx - w / 2, y0 = by - h;
      if(o.place.id === 'ice'){ // a sink of ice water around the pot
        c.fillStyle = '#BFE3F2'; rr(c, x0 - w * 0.22, y0 + h * 0.3, w * 1.44, h * 0.78, 10); c.fill(); c.lineWidth = 2; c.strokeStyle = '#7FB9D4'; c.stroke();
        for(var q = 0; q < 10; q++){ var ix2 = x0 - w * 0.18 + rnd(q, 5) * w * 1.36, iy2 = y0 + h * (0.36 + rnd(q, 6) * 0.5); c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, ix2, iy2 + (K.reduced() ? 0 : Math.sin(now0 * 1.4 + q) * 1.5), 11, 8, 2); c.fill(); }
      }
      // one of the four pans is drawn, at the pot's own scale, so that four inches of depth against one are the truth
      var rows = 1, pw = pans ? Math.min(w, g.pot.w) : w, gap = 0;
      for(var p = 0; p < rows; p++){
        var px = x0 + p * (pw + gap), pH = h, ry = Math.max(5, pw * (pans ? 0.1 : 0.145)); // ry: how round the rim looks, seen from a little above
        c.fillStyle = 'rgba(30,20,10,.32)'; c.beginPath(); c.ellipse(px + pw / 2 + 5, by + 3, pw * 0.56, Math.max(4, ry * 0.5), 0, 0, 7); c.fill();
        // the vessel, cut open: the back half of the wall, the food, then the front rim and the metal in front of it
        c.save(); c.beginPath(); c.moveTo(px - 5, y0 - ry); c.lineTo(px + pw + 5, y0 - ry); c.lineTo(px + pw + 5, by + 2); c.lineTo(px - 5, by + 2); c.closePath(); c.clip();
        c.fillStyle = lin(c, y0 - ry, by, [[0, '#6E7C86'], [1, '#49555E']]); c.beginPath(); c.ellipse(px + pw / 2, y0, pw / 2 + 5, ry + 3, 0, 0, 7); c.fill(); c.fillRect(px - 5, y0, pw + 10, pH);
        var fx = px, fy = y0, fw = pw, fh = pH - (pans ? 3 : 6), bands = 13, i, j;
        for(j = 0; j < bands; j++) for(i = 0; i < bands; i++){
          var fr = Math.abs((i + 0.5) / bands - 0.5) * 2, fz = 1 - (j + 0.5) / bands, Tc = F(fr, fz);
          c.fillStyle = heat(Tc); c.fillRect(fx + i * fw / bands - 0.7, fy + j * fh / bands - 0.7, fw / bands + 1.4, fh / bands + 1.4);
        }
        // the surface of the food, an ellipse of the warmest ring, and the shine along it
        c.fillStyle = heat(F(0.5, 1)); c.beginPath(); c.ellipse(px + pw / 2, y0, pw / 2, ry, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(px + pw * 0.35, y0 - ry * 0.25, pw * 0.2, ry * 0.42, -0.3, 0, 7); c.fill();
        c.fillStyle = 'rgba(40,20,0,.16)'; c.fillRect(fx, fy + fh, fw, pH - fh); c.restore();
        // the pot itself: a dark metal band at the rim, a wall with a highlight, and handles
        c.lineWidth = Math.max(3, pw * 0.035); c.strokeStyle = '#8795A0'; c.beginPath(); c.ellipse(px + pw / 2, y0, pw / 2 + 4, ry + 2.5, 0, PI, 2 * PI); c.stroke();
        c.strokeStyle = '#C3CED6'; c.beginPath(); c.ellipse(px + pw / 2, y0, pw / 2 + 4, ry + 2.5, 0, 0, PI); c.stroke();
        c.fillStyle = lin(c, y0, by, [[0, 'rgba(210,222,230,.95)'], [0.25, 'rgba(150,164,174,.9)'], [1, 'rgba(96,110,120,.95)']]);
        c.beginPath(); c.moveTo(px - 5, y0); c.lineTo(px - 5, by); c.quadraticCurveTo(px + pw / 2, by + ry * 0.75, px + pw + 5, by); c.lineTo(px + pw + 5, y0); c.lineTo(px + pw, y0); c.lineTo(px + pw, by - 1); c.quadraticCurveTo(px + pw / 2, by + ry * 0.55, px, by - 1); c.lineTo(px, y0); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(px - 3, y0 + pH * 0.1, 2.5, pH * 0.6);
        if(!pans){ c.fillStyle = '#5E6B75'; rr(c, px - 5 - Math.min(20, pw * 0.14), y0 + pH * 0.2, Math.min(20, pw * 0.14), Math.max(8, pH * 0.07), 4); c.fill(); rr(c, px + pw + 5, y0 + pH * 0.2, Math.min(20, pw * 0.14), Math.max(8, pH * 0.07), 4); c.fill(); }
        if(o.mid > 62) steam(c, px + pw / 2, y0 - ry - 4, pw, clamp((o.mid - 62) / 23, 0, 1), K.reduced());
        if(p === 0) G.probe = { x: px + pw * 0.5, y: y0, h: pH, w: pw, ry: ry };
        // kept inside the kitchen: on a phone it used to sit on the chart's title underneath
        if(pans) chip(c, 'One of four pans, 2 inches deep', px + pw / 2, Math.min(by + (g.ph ? 14 : 18), g.kit.y + g.kit.h - (g.ph ? 10 : 12)), INK, g.ph ? 10.5 : 12);
      }
      // the thermometer probe, pushed into the middle of the first vessel
      var pr = G.probe, deep = pr.y + pr.h * 0.5, up = Math.max(g.kit.y + 14, pr.y - pr.ry - (g.ph ? 30 : 40));
      c.lineWidth = Math.max(3, pr.w * 0.03); c.strokeStyle = '#E8EDF0'; c.beginPath(); c.moveTo(pr.x, up + 8); c.lineTo(pr.x, deep); c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#8FA0AC'; c.stroke();
      c.fillStyle = '#C8323A'; c.beginPath(); c.arc(pr.x, deep, Math.max(4, pr.w * 0.035), 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(pr.x - 1.5, deep - 1.5, Math.max(1.4, pr.w * 0.012), 0, 7); c.fill();
      if(!S.hide) chip(c, Math.round(X.f(o.mid)) + ' °F in the middle', pr.x, up, o.inZone ? HOT : COLD, g.ph ? 11.5 : 13.5, true);
    }
    function steam(c, x, y, w, a, still){
      var pf = FX && FX.puff ? FX.puff('#ffffff') : null, i; for(i = 0; i < 6; i++){ var t = still ? (i / 6) : ((now0 * 0.3 + i / 6) % 1), r = (10 + t * 26);
        c.globalAlpha = 0.42 * Math.sin(t * PI) * a; if(pf) c.drawImage(pf, x + (i - 2.5) * w * 0.14 + Math.sin(now0 * 0.8 + i * 2) * 5 - r, y - t * 62 - r, r * 2, r * 2);
        else { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + (i - 2.5) * w * 0.14, y - t * 62, r * 0.5, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
    }
    /* ---- the close up: rods that divide while the middle is in the zone */
    function lens(c){
      var g = G, L = g.lens, o = now(), n = S.hide ? 6 : clamp(Math.round(6 * Math.pow(10, Math.min(1.35, o.log))), 6, 130), i;
      c.save(); c.beginPath(); c.arc(L.x, L.y, L.r, 0, 7); c.clip();
      c.fillStyle = lin(c, L.y - L.r, L.y + L.r, [[0, '#F6E7C8'], [1, '#E7CFA2']]); c.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
      for(i = 0; i < 16; i++){ c.fillStyle = 'rgba(190,150,95,.5)'; c.beginPath(); c.ellipse(L.x + (rnd(i, 11) - 0.5) * L.r * 1.8, L.y + (rnd(i, 12) - 0.5) * L.r * 1.8, L.r * 0.16, L.r * 0.1, rnd(i, 13) * 3, 0, 7); c.fill(); }
      var grow = o.inZone && !S.hide && o.log > 0.002, ph = K.reduced() ? 1 : (now0 * (grow ? 0.9 : 0)) % 1;
      for(i = 0; i < n; i++){
        var a = rnd(i, 21) * 2 * PI, rad = Math.sqrt(rnd(i, 22)) * L.r * 0.88, x = L.x + Math.cos(a) * rad, y = L.y + Math.sin(a) * rad, th = rnd(i, 23) * PI, len = L.r * 0.2, wd = L.r * 0.085;
        var split = grow && rnd(i, 24) > 0.55 ? ph : 0;
        c.save(); c.translate(x, y); c.rotate(th); c.fillStyle = GERM;
        [-1, 1].forEach(function(sg){ c.beginPath(); c.ellipse(sg * split * len * 0.55, 0, len * (1 - split * 0.42) / 2, wd, 0, 0, 7); c.fill(); });
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-len * 0.12, -wd * 0.35, len * 0.16, wd * 0.3, 0, 0, 7); c.fill(); c.restore();
      }
      c.restore();
      c.lineWidth = 7; c.strokeStyle = '#8A6A3E'; c.beginPath(); c.arc(L.x, L.y, L.r, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#C9A463'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(L.x, L.y, L.r - 6, PI * 1.05, PI * 1.5); c.stroke();
      c.save(); c.translate(L.x + L.r * 0.72, L.y + L.r * 0.72); c.rotate(0.78); c.fillStyle = '#8A6A3E'; rr(c, -L.r * 0.09, 0, L.r * 0.18, L.r * 0.5, L.r * 0.09); c.fill(); c.restore(); // the handle of the glass
      var lab = S.hide ? 'A gram of the food' : o.mult < 1.05 ? 'The count has not moved' : '× ' + (o.mult < 10 ? o.mult.toFixed(1) : X.big(Math.round(o.mult))) + ' since the stove';
      chip(c, lab, L.x, L.y + L.r + (g.ph ? 13 : 16), GERM, g.ph ? 11 : 12.5, true);
    }
    /* ---- the evening on a chart: the middle's temperature hour by hour, with the zone shaded and this moment marked */
    function chart(c){
      var g = G, R = g.gr, o = now(), oo = X.curve(S.c), pad = { l: g.ph ? 32 : 44, r: g.ph ? 12 : 20, t: g.ph ? 22 : 30, b: g.ph ? 24 : 30 };
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b, i;
      var xOf = function(h){ return mix(x0, x1, clamp(h / 12, 0, 1)); }, yOf = function(F){ return mix(y1, y0, clamp((F - 30) / 170, 0, 1)); };
      c.fillStyle = '#FFFDF6'; rr(c, R.x + (g.ph ? 6 : 10), R.y + (g.ph ? 4 : 6), R.w - (g.ph ? 12 : 20), R.h - (g.ph ? 8 : 12), 14); c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#E2D7BE'; c.stroke();
      c.fillStyle = 'rgba(195,58,16,.13)'; c.fillRect(x0, yOf(140), x1 - x0, yOf(40) - yOf(140));
      [40, 140].forEach(function(F){ c.strokeStyle = 'rgba(195,58,16,.55)'; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x0, yOf(F)); c.lineTo(x1, yOf(F)); c.stroke(); c.setLineDash([]); });
      text(c, 'Danger zone', x0 + 6, yOf(90), g.ph ? 10.5 : 12, HOT, 'left', 900, 'rgba(255,253,246,.9)');
      c.strokeStyle = '#C6B894'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0 - 4); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
      [40, 100, 140, 190].forEach(function(F){ text(c, F + '°F', x0 - 5, yOf(F), g.ph ? 9.5 : 11, '#6B5B3A', 'right', 800); });
      for(i = 0; i <= 12; i += 3){ var x = xOf(i); c.fillStyle = '#C6B894'; c.fillRect(x - 0.7, y1, 1.4, 4); text(c, i + ' h', x, y1 + (g.ph ? 12 : 14), g.ph ? 9.5 : 11, '#6B5B3A', 'center', 800); }
      // the line of the middle, drawn only as far as the evening has run, and the surface behind it
      function line(key, col, w, dash){
        c.strokeStyle = col; c.lineWidth = w; if(dash) c.setLineDash(dash); c.beginPath();
        for(i = 0; i < oo.t.length && oo.t[i] <= A.t + 1e-9; i++){ var x = xOf(oo.t[i]), y = yOf(X.f(oo[key][i])); if(i) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke(); c.setLineDash([]);
      }
      if(!S.hide){ line('top', '#9BB7C6', g.ph ? 1.8 : 2.2, [4, 4]); line('mid', HOT, g.ph ? 3 : 3.8); }
      if(!S.hide){ var px = xOf(A.t), py = yOf(X.f(o.mid)); c.fillStyle = o.inZone ? HOT : COLD; c.beginPath(); c.arc(px, py, g.ph ? 5 : 6.5, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#FFFDF6'; c.stroke();
        c.strokeStyle = 'rgba(90,74,40,.35)'; c.lineWidth = 1.4; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(px, py); c.lineTo(px, y1); c.stroke(); c.setLineDash([]); }
      text(c, S.hide ? 'The middle, hour by hour' : 'The middle (red) and the surface (gray)', (x0 + x1) / 2, R.y + (g.ph ? 14 : 18), g.ph ? 10.5 : 12.5, '#5B4A28', 'center', 900);
      G.chartX = [x0, x1];
    }
    /* ---- the strip under the scene: how much of the evening has been spent in the zone */
    function zoneStrip(c){
      var g = G, o = now(), x0 = (g.chartX || [20])[0], x1 = (g.chartX || [0, g.W - 20])[1], y = g.H - g.strip + (g.ph ? 5 : 8), h = g.ph ? 14 : 17, oo = X.curve(S.c), i;
      c.fillStyle = 'rgba(255,255,255,.75)'; rr(c, x0, y, x1 - x0, h, h / 2); c.fill();
      for(i = 1; i < oo.t.length && oo.t[i] <= A.t + 1e-9; i++){ if(oo.mid[i] > X.ZLO && oo.mid[i] < X.ZHI){ var a = x0 + (x1 - x0) * oo.t[i - 1] / 12, b = x0 + (x1 - x0) * oo.t[i] / 12; c.fillStyle = 'rgba(195,58,16,.85)'; c.fillRect(a, y, b - a + 0.6, h); } }
      c.lineWidth = 1.6; c.strokeStyle = '#B99A62'; rr(c, x0, y, x1 - x0, h, h / 2); c.stroke();
      var mx = x0 + (x1 - x0) * clamp(A.t / 12, 0, 1); c.fillStyle = INK; c.fillRect(mx - 1.5, y - 5, 3, h + 10);
      if(!S.hide) text(c, o.zone < 0.02 ? 'No time in the zone yet' : X.clock(o.zone) + ' in the zone', x0 + 6, y + h / 2, g.ph ? 11 : 12.5, '#5B4A28', 'left', 900, 'rgba(255,253,246,.9)');
    }
    function paint(){
      if(!G) return; var c = cx, g = G, o = now();
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var inF = o.place.id === 'fridge', onIce = o.place.id === 'ice';
      if(inF || onIce) fridgeRoom(c, onIce); else fridge(c, false);
      vessel(c); lens(c); if(g.gr) chart(c); if(g.strip) zoneStrip(c);
    }

    /* ---- words */
    function words(){
      var o = now();
      if(S.q){ cv.setAttribute('aria-label', 'A kitchen at night with ' + X.VESSELS[S.c.v].name + ' of food on the counter.'); return; }
      cause.say(X.says(S.c, A.t));
      var t = 'After ' + X.clock(A.t) + ', the middle is at ' + Math.round(X.f(o.mid)) + ' degrees Fahrenheit, the count is ' + (o.mult < 10 ? o.mult.toFixed(1) : X.big(Math.round(o.mult))) + ' times what it was, and ' + X.clock(o.zone) + ' has been spent in the danger zone.';
      cv.setAttribute('aria-label', t); say(t); if(clockBar) clockBar.name('Hour ' + X.clock(A.t)); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ if(!n) return [40, 40]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top - z.top) / f + 20]; }
    var cue = K.cue(layer, { key: 'ntr-dz', text: 'Drag the hours forward', side: 'above', at: function(){ return [G ? G.kit.x + G.kit.w / 2 : 40, G ? G.H - (G.ph ? 6 : 10) : 40]; } });
    var tour = K.tour({ key: 'ntr-dz', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the hours forward. Watch the middle of the pot, not the surface.', target: function(){ return clockBar ? clockBar.el : scene; } },
      { id: 'case', text: 'Try shallow pans in the fridge. The same food, a much shorter time in the zone.', target: function(){ return bar; } },
      { id: 'lens', text: 'The close up counts: every doubling while the middle sits in the zone.', target: function(){ return scene; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'dz-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = S.q ? null : now(), rows = o ? [[X.clock(A.t), Math.round(X.f(o.mid)) + ' °F', Math.round(X.f(o.top)) + ' °F', (o.mult < 10 ? o.mult.toFixed(1) : X.big(Math.round(o.mult))) + ' ×', X.clock(o.zone)]] : [];
      var tbl = o ? T.dataTable(['Hour', 'Middle', 'Top', 'Count', 'In the zone'], rows, X.VESSELS[S.c.v].name + ', ' + S.c.tab) : '';
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + tbl +
        '<h3 class="ls-title-l">The rules this follows</h3><p>The <b>danger zone</b> is 40 to 140 °F (4 to 60 °C). The USDA\'s <b>two hour rule</b>: food that can spoil should spend no more than two hours there in all, or one hour when it is hotter than 90 °F. The hours add up over the life of the food. Restaurants work to the FDA Food Code instead: 135 °F down to 70 °F within 2 hours, then to 41 °F within 4 more.</p>' +
        '<p><b>This tool is not advice on whether a food can be eaten.</b> It shows what the rules count and how fast a count grows. When in doubt, the USDA says to throw it out: <a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/danger-zone-40f-140f" rel="nofollow">Danger Zone (USDA FSIS)</a>.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The food is invented, and so is the starting count of 100 cells in a gram. The food stands still: it is cooled only by conduction, with no stirring and no evaporation, which is the slow end of what really happens. A thin broth, stirred, cools faster than this. The vessel is a cylinder of food of the depth shown, and heat leaves every outer face; its floor gives up a third as much, since it stands on a shelf or a counter. The count follows the middle, the warmest part, so it is the worst case in the pot. The red strip counts the rule\'s zone, 40 to 140 °F; this one germ only grows between 54 and 130 °F, so early in the evening the strip fills while the count stands still.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p><b>Cooling:</b> heat conduction with a thermal diffusivity of 1.4 × 10⁻⁷ m²/s and a conductivity of 0.60 W/m·K (a water rich food: beef is 1.23 to 1.33 × 10⁻⁷, Engineering ToolBox, <i>Foodstuff - Thermal Diffusivity</i>), and surface coefficients of 8 W/m²·K in still air, 12 in a fridge and 150 in stirred ice water (free convection in air 2 to 25, in water 50 to 1,000: Incropera, <i>Fundamentals of Heat and Mass Transfer</i>).</p>' +
        '<p><b>Growth:</b> the model of the USDA ComBase <i>Perfringens Predictor</i> (Baranyi and Roberts, with the fitted parameters of its appendix, table 1), for a meat with pH 6.5 and about 1% salt, capped at a 9 log increase. The build checks this tool against the predictor itself on a five point cooling curve. <i>Clostridium perfringens</i> is the germ of large pots of meat and gravy kept warm; other germs grow on their own curves.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'dz-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function look(q){ var p = q.p; S.c = X.byId(p.type === 'slow' && p.kind === 'deep' ? 'pans-fridge' : p.type === 'rule' && p.hot ? 'picnic' : 'pot-counter'); S.t = p.type === 'slow' ? 2 : 1.5; A.t = S.t; S.hide = !q.done; }
    function openQ(){
      var q = S.q, p = q.p; look(q);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; G = null; bg = null; layout(true); update();
      var form = el('form', 'dz-form'), msg = el('div', 'dz-msg'), sol = el('ol', 'dz-sol'), act = el('div', 'dz-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'dz-num', '<span class="dz-l">' + p.lab + '</span><span class="dz-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'dz-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'dz-op', '<input type="radio" name="dz-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri dz-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done; var h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === 'hours' ? 2 : 0); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? X.num(p.key, p.unit === 'hours' ? 2 : 0) + ' ' + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'dz-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        look(q); q.place(); layout(true); update(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(play) play.stop(); if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.hide = false; S.c = EX.c; S.t = EX.t; A.t = S.t; G = null; bg = null; layout(true); update(); cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'dz-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); update(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__dz = { S: S, A: A, G: function(){ return G; }, set: function(id, t){ pickCase(X.byId(id)); S.t = t; A.t = t; if(clockBar) clockBar.value(t); words(); paint(); }, problem: function(n, t){ Z.type = t || ''; Z.cur = fresh(n || 4242); go('quiz', false); }, mode: function(m){ go(m, false); } };
  });
})();
