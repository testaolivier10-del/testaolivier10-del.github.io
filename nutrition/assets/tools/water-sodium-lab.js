/* Water Sodium Lab (nutrition/tools/water-sodium-lab.html): docs/tools-v2-water-sodium-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: low blood sodium is mostly too much water, and water then moves into the cells. One invented runner on a road, his
   body beside him in cut away as two tanks (outside the cells and inside them) with the sodium drawn as grains, and one brain
   cell in its skull. Drag the hours: what is drunk and what is sweated change the water, and the concentration follows.

   Everything drawn reads one state: A.t, the hour the picture shows. Model: NtrMath.waterSodiumLab (the simplified Edelman
   relation). Kit: LevlKit2. The tool gives no drinking target, and it says that confusion or a seizure is an emergency. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.waterSodiumLab, FX = window.LevlFx;
  if(!T || !X) return;
  var SLUG = 'water-sodium-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#22303A', LOWC = '#B3124A', HIGHC = '#A85B00', WATER = '#2E86AB', SALT = '#1D5A8A';   // one colour per idea: too low, too high, water, sodium

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, c: X.CASES[0], t: 0, hide: false }, EX = { c: X.CASES[0], t: 0 }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'ws-stage'), head = K.head({ purpose: 'Low blood sodium is mostly too much water', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ws-scene', '<svg class="ws-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ws-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'ws-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'ws-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture: the five runs on top, the hour of the run below */
    var bar = el('div', 'ws-bar'); layer.el.appendChild(bar);
    function pickCase(c){ S.c = c; S.t = 0; A.t = 0; keep(); first(); tour.did('case'); if(play) play.reset(); G = null; layout(true); update(); T.event('nutrition-tool-use', { tool: SLUG, what: c.id }); }
    function keep(){ if(!S.q) EX = { c: S.c, t: S.t }; }
    function paintBar(){
      var L = X.CASES; bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return;
      if(G && G.W < 940){ var e = el('select', 'ws-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === S.c ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'What the runner does'); e.addEventListener('change', function(){ pickCase(X.byId(e.value)); var n = bar.querySelector('select'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'What the runner does'); L.forEach(function(k){ var b = el('button', 'ws-chip', esc(G && G.W < 1150 ? k.short : k.tab)); b.type = 'button'; b.setAttribute('aria-label', k.tab); b.setAttribute('aria-pressed', String(k === S.c)); b.addEventListener('click', function(){ pickCase(k); var n = bar.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    var clockBar = null, play = null;
    function timeOn(){ return !S.q; }
    var dragOn = false;   // a pointer holds the knob: a new layout must not rebuild the control under it, or the drag dies
    function makeTime(){
      if(dragOn && clockBar && timeOn()){ place();  return; }
      if(clockBar){ clockBar.el.remove(); clockBar = null; } if(play){ play.el.remove(); play = null; } if(!timeOn()) return;
      clockBar = K.progress({ label: 'Hours into the run', big: true, min: 0, max: X.RUNNER.hours, step: 0.05, value: S.t, valuetext: function(v){ return clock(v) + ' into the run'; },
        onInput: function(v){ S.t = v; A.t = v; keep(); first(); tour.did('time'); words(); paint(); } });
      clockBar.el.addEventListener('pointerdown', function(){ dragOn = true; });
      clockBar.name(clock(S.t) + ' into the run'); stage.insertBefore(clockBar.el, why);
      play = K.player({ min: 0, max: X.RUNNER.hours, speed: 0.75, get: function(){ return S.t; }, set: function(v){ S.t = v; A.t = v; keep(); clockBar.value(v); clockBar.name(clock(v) + ' into the run'); words(); paint(); }, stops: function(){ return [1, 2, 3, 4]; }, hold: 0.6, onHold: function(){ words(); }, labels: { play: 'Run the four hours', pause: 'Pause', again: 'Run it again', next: 'Next hour' } });
      play.el.classList.add('is-sm'); layer.el.appendChild(play.el); place();
    }
    function clock(t){ var h = Math.floor(t), m = Math.round((t - h) * 60); if(m === 60){ h++; m = 0; } return h + ' h ' + (m < 10 ? '0' : '') + m; }
    // on a phone the button sits on the road just above the chart: inside the chart it covered the top of the sodium axis
    function place(){ if(play && G){ play.el.style.left = (G.kit.x + (G.ph ? 8 : 14)) + 'px'; play.el.style.top = (G.ph ? (G.gr ? Math.max(G.kit.y + 6, G.gr.y - 48) : G.kit.y + 6) : G.floor - 54) + 'px'; } }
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
      /* The road and the body take the left (or the top, on a narrow screen) and the chart of the blood sodium the rest: the
         same hours, the same numbers, so the picture and the line can never disagree. */
      g.bar = S.q ? 10 : 56;                               // the row of presets
      g.strip = ph ? 28 : 34;                              // the strip of water kept or lost, at the foot
      if(S.q){ g.strip = 0; g.kit = { x: 0, y: g.bar, w: W, h: H - g.bar }; g.gr = null; }   // a problem gets the kitchen alone: the chart would give the evening away
      else { g.kit = tall ? { x: 0, y: g.bar, w: W, h: (H - g.bar - g.strip) * 0.6 } : { x: 0, y: g.bar, w: W * 0.54, h: H - g.bar - g.strip };
        g.gr = tall ? { x: 0, y: g.kit.y + g.kit.h, w: W, h: H - g.strip - g.kit.y - g.kit.h } : { x: g.kit.w, y: g.bar, w: W - g.kit.w, h: H - g.bar - g.strip }; }
      g.floor = g.kit.y + g.kit.h - (ph ? 12 : 18);        // the road
      g.back = g.floor - Math.min(120, g.kit.h * 0.38);    // the horizon
      g.tanks = { w: Math.min(ph ? 104 : 180, g.kit.w * 0.33), h: Math.min(g.kit.h * 0.6, ph ? 130 : 210) };
      g.tanks.x = g.kit.x + g.kit.w - g.tanks.w - (ph ? 6 : 14); g.tanks.y = g.floor - g.tanks.h - (ph ? 14 : 22);
      g.lensR = clamp(Math.min(ph ? 34 : 60, g.kit.h * 0.22, g.kit.w * 0.13), 20, 66);
      g.lens = { x: Math.min(g.tanks.x - g.lensR - (ph ? 6 : 12), g.kit.x + g.kit.w - g.lensR - 8), y: g.kit.y + g.lensR + (ph ? 8 : 14), r: g.lensR };   // the brain cell, over the sky
      g.run = { x: g.kit.x + (g.lens.x - g.lensR - g.kit.x) * 0.58 + (ph ? 4 : 10), y: g.floor, h: Math.min(g.kit.h * 0.46, ph ? 92 : 150) };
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

    function drawBg(){ // a road through open country at midday, and the sky over it
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.kit.w, b = G.back, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = '#F7F3EA'; c.fillRect(0, 0, G.W, G.H);
      c.fillStyle = lin(c, G.kit.y, b, [[0, '#7FC0E8'], [1, '#CDE9F4']]); c.fillRect(0, G.kit.y, W, b - G.kit.y + 2);
      c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(W * 0.16, G.kit.y + (b - G.kit.y) * 0.26, Math.min(20, W * 0.045), 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; [[0.42, 0.3, 1], [0.68, 0.22, 0.8]].forEach(function(q){ var cx2 = W * q[0], cy2 = G.kit.y + (b - G.kit.y) * q[1], k = Math.min(1, W / 420) * q[2];
        [[0, 0, 13], [15, -6, 16], [31, -1, 13], [16, 4, 14]].forEach(function(p){ c.beginPath(); c.arc(cx2 + p[0] * k, cy2 + p[1] * k, p[2] * k, 0, 7); c.fill(); }); });
      [['#9EC08A', 26], ['#86AE70', 14]].forEach(function(q, n){ c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, b + 3); for(x = 0; x <= W; x += 10) c.lineTo(x, b - (q[1] + Math.sin(x * 0.012 + n * 2) * 9 + Math.sin(x * 0.03 + n) * 4)); c.lineTo(W, b + 3); c.closePath(); c.fill(); });
      c.fillStyle = lin(c, b, G.floor + 10, [[0, '#A8C089'], [1, '#8FAC74']]); c.fillRect(0, b, W, G.floor - b + 12);
      for(i = 0; i < (G.ph ? 40 : 90); i++){ var gx = rnd(i, 21) * W, gy = mix(b + 6, G.floor - 4, rnd(i, 22)); c.strokeStyle = 'rgba(74,110,52,.45)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(gx - 2.5, gy - 4); c.lineTo(gx, gy); c.lineTo(gx + 2.5, gy - 5); c.stroke(); }
      // the road, with its dashes
      var rh = Math.max(16, (G.kit.y + G.kit.h - G.floor) + 24); c.fillStyle = lin(c, G.floor - 4, G.floor + rh, [[0, '#8C8F93'], [1, '#6E7276']]); c.fillRect(0, G.floor - 4, W, rh);
      return v;
    }
    /* ---- the runner: a drawn figure that runs on the spot while the hours move */
    function runner(c){
      var g = G, R = g.run, h = R.h, x = R.x, y = R.y, o = now(), ph = K.reduced() ? 0.25 : (now0 * 2.2) % 1, sw = Math.sin(ph * 2 * PI), k = h / 150;
      c.fillStyle = 'rgba(40,45,30,.28)'; c.beginPath(); c.ellipse(x + 4, y + 2, h * 0.3, Math.max(3, h * 0.045), 0, 0, 7); c.fill();
      var bob = Math.abs(Math.sin(ph * 2 * PI)) * h * 0.035, hip = y - h * 0.52 - bob, sh = y - h * 0.8 - bob;
      c.lineCap = 'round'; c.lineJoin = 'round';
      // legs
      [[1, 1], [-1, -1]].forEach(function(q){ var a = sw * q[0]; c.strokeStyle = '#2F4C66'; c.lineWidth = h * 0.085;
        c.beginPath(); c.moveTo(x, hip); c.lineTo(x + a * h * 0.17, hip + h * 0.24); c.lineTo(x + a * h * 0.1 + (a > 0 ? h * 0.1 : -h * 0.04), y); c.stroke(); });
      // body and head
      c.strokeStyle = '#D9534F'; c.lineWidth = h * 0.16; c.beginPath(); c.moveTo(x, hip); c.lineTo(x + h * 0.02, sh); c.stroke();
      c.strokeStyle = '#E3A587'; c.lineWidth = h * 0.07;
      [[1, -1], [-1, 1]].forEach(function(q){ var a = sw * q[0]; c.beginPath(); c.moveTo(x + h * 0.02, sh); c.lineTo(x + a * h * 0.12, sh + h * 0.12); c.lineTo(x + a * h * 0.02 + h * 0.1 * q[1], sh + h * 0.02); c.stroke(); });
      c.fillStyle = '#E3A587'; c.beginPath(); c.arc(x + h * 0.03, sh - h * 0.09, h * 0.085, 0, 7); c.fill();
      c.fillStyle = '#3A2A20'; c.beginPath(); c.arc(x + h * 0.03, sh - h * 0.11, h * 0.088, PI, 2 * PI); c.fill();
      // the bottle in one hand, and the sweat
      c.fillStyle = '#4E9FD1'; rr(c, x - h * 0.16, sh + h * 0.06, h * 0.07, h * 0.12, h * 0.02); c.fill();
      if(!K.reduced() && S.c.sweat > 0) for(var i = 0; i < 4; i++){ var t = (now0 * 1.1 + i / 4) % 1; c.fillStyle = 'rgba(120,190,225,' + (0.8 * (1 - t)).toFixed(2) + ')';
        c.beginPath(); c.ellipse(x + (rnd(i, 9) - 0.5) * h * 0.3, sh - h * 0.05 + t * h * 0.5, 2.4, 3.6, 0, 0, 7); c.fill(); }
      if(!S.hide) chip(c, X.RUNNER.name + ', ' + X.RUNNER.mass + ' kg', x, Math.max(g.kit.y + 12, y - h - (g.ph ? 10 : 14)), INK, g.ph ? 10.5 : 12.5, true);
      // what goes in and what goes out, as two small counters over the road
      if(S.hide) return; var top = Math.max(g.kit.y + (g.ph ? 46 : 16), y - h - (g.ph ? 44 : 42));
      chip(c, 'Drunk ' + X.num(o.drunk, 1) + ' L', g.ph ? g.kit.x + 6 : x - 46, top, WATER, g.ph ? 10.5 : 12, true, g.ph ? 'left' : 'center');
      chip(c, 'Sweated ' + X.num(o.sweat, 1) + ' L', g.ph ? g.kit.x + 6 : x + 50, top + (g.ph ? 22 : 0), SALT, g.ph ? 10.5 : 12, true, g.ph ? 'left' : 'center');
    }
    /* ---- the body in cut away: two tanks, the water in them and the sodium as grains outside the cells */
    function tanks(c){
      var g = G, T2 = g.tanks, o = now(), x = T2.x, y = T2.y, w = T2.w, h = T2.h, gap = Math.max(6, w * 0.06), tw = (w - gap) / 2;
      var full = X.RUNNER.tbw * 1.14, lvl = function(L){ return y + h - h * clamp(L / full, 0, 1); };
      // about a third of the body water is outside the cells and two thirds inside (the course's split)
      var outL = o.water / 3, inL = o.water * 2 / 3 * o.swell, swell = o.swell;   // water that comes in spreads through both, and the cells take their share by osmosis
      c.fillStyle = 'rgba(30,40,50,.18)'; rr(c, x + 3, y + 4, w, h, 10); c.fill();
      [[0, 'Outside cells', outL, X.RUNNER.tbw / 3 * 1.35], [1, 'Inside cells', inL, X.RUNNER.tbw * 2 / 3 * 1.35]].forEach(function(q){
        var i2 = q[0], tx = x + i2 * (tw + gap), L = q[2], capL = q[3];
        c.fillStyle = '#EAF2F6'; rr(c, tx, y, tw, h, 8); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#9FB7C6'; c.stroke();
        var fill = y + h - (h - 6) * clamp(L / capL, 0, 1);
        c.save(); rr(c, tx + 2, y + 2, tw - 4, h - 4, 6); c.clip();
        c.fillStyle = lin(c, fill, y + h, [[0, i2 ? '#79C9BA' : '#7FC6E4'], [1, i2 ? '#3E8E7E' : '#2E86AB']]); c.fillRect(tx, fill, tw, y + h - fill);
        if(!i2) for(var k = 0; k < 22; k++){ var gx = tx + 7 + rnd(k, 31) * (tw - 14), gy = fill + 9 + rnd(k, 32) * (y + h - fill - 14); if(gy > y + h - 5) continue;
          c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(29,90,138,.5)'; c.lineWidth = 1; var dy = K.reduced() ? 0 : Math.sin(now0 * 1.1 + k) * 1.2;
          rr(c, gx - 2.2, gy - 2.2 + dy, 4.4, 4.4, 1.4); c.fill(); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(tx, fill - 1.5, tw, 3); c.restore();
        text(c, g.ph ? (i2 ? 'In cells' : 'Outside') : q[1], tx + tw / 2, y + h + (g.ph ? 11 : 14), g.ph ? 10 : 11.5, '#3F5664', 'center', 900, 'rgba(255,255,255,.85)');
      });
      // the reading, over the tanks
      var na = Math.round(o.na), col = o.low ? LOWC : o.high ? HIGHC : '#0A6B4A';
      if(!S.hide) chip(c, na + ' mmol/L', x + w / 2, Math.max(g.kit.y + 12, y - (g.ph ? 11 : 14)), col, g.ph ? 11.5 : 13.5, true);
      text(c, 'Blood sodium', x + w / 2, Math.max(g.kit.y + 28, y - (g.ph ? 26 : 32)), g.ph ? 9.5 : 11, '#3F5664', 'center', 900, 'rgba(255,255,255,.85)');
    }
    /* ---- one brain cell in its skull: it swells as the blood thins */
    function lens(c){
      var g = G, L = g.lens, o = now(), swell = S.hide ? 1 : o.swell, r = L.r;
      c.save(); c.beginPath(); c.arc(L.x, L.y, r, 0, 7); c.clip();
      c.fillStyle = '#F6E7E9'; c.fillRect(L.x - r, L.y - r, r * 2, r * 2);
      c.fillStyle = '#E9CFD4'; for(var i = 0; i < 9; i++){ c.beginPath(); c.arc(L.x + (rnd(i, 41) - 0.5) * r * 1.7, L.y + (rnd(i, 42) - 0.5) * r * 1.7, r * 0.2, 0, 7); c.fill(); }
      var cr = r * 0.46 * Math.cbrt(swell);
      c.fillStyle = 'rgba(60,140,126,.25)'; c.beginPath(); c.arc(L.x, L.y, cr + 3, 0, 7); c.fill();
      c.fillStyle = '#5FB3A3'; c.beginPath(); c.arc(L.x, L.y, cr, 0, 7); c.fill();
      c.lineWidth = 2.4; c.strokeStyle = '#2F7A6B'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(L.x - cr * 0.3, L.y - cr * 0.35, cr * 0.3, cr * 0.2, -0.5, 0, 7); c.fill();
      c.fillStyle = '#3F6E8E'; c.beginPath(); c.arc(L.x + cr * 0.15, L.y + cr * 0.1, cr * 0.26, 0, 7); c.fill();
      if(!S.hide && !K.reduced() && Math.abs(swell - 1) > 0.01){ var dir = swell > 1 ? 1 : -1;
        for(i = 0; i < 5; i++){ var t = (now0 * 0.9 + i / 5) % 1, a = i / 5 * 2 * PI, rr2 = cr + 6 + (dir > 0 ? (1 - t) : t) * r * 0.4;
          c.fillStyle = 'rgba(126,198,228,' + (0.85 * Math.sin(t * PI)).toFixed(2) + ')'; c.beginPath(); c.arc(L.x + Math.cos(a) * rr2, L.y + Math.sin(a) * rr2, 2.6, 0, 7); c.fill(); } }
      c.restore();
      c.lineWidth = 6; c.strokeStyle = '#E4DACB'; c.beginPath(); c.arc(L.x, L.y, r, 0, 7); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#B9A98E'; c.stroke();
      var lab = S.hide ? 'A brain cell' : Math.abs(swell - 1) < 0.01 ? 'Brain cell, as it was' : swell > 1 ? 'Brain cell, swelling' : 'Brain cell, shrinking';
      chip(c, lab, L.x, L.y + r + (g.ph ? 12 : 15), swell > 1.02 ? LOWC : swell < 0.98 ? HIGHC : '#2F7A6B', g.ph ? 10 : 11.5, true);
    }
    /* ---- the chart: blood sodium hour by hour, with the usual range shaded */
    function chart(c){
      var g = G, R = g.gr, o = now(), oo = X.run(S.c), pad = { l: g.ph ? 40 : 52, r: g.ph ? 12 : 20, t: g.ph ? 22 : 30, b: g.ph ? 24 : 30 }, i;
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b;
      var xOf = function(h){ return mix(x0, x1, clamp(h / X.RUNNER.hours, 0, 1)); }, yOf = function(na){ return mix(y1, y0, clamp((na - 118) / 46, 0, 1)); };
      c.fillStyle = '#FFFDF6'; rr(c, R.x + (g.ph ? 6 : 10), R.y + (g.ph ? 4 : 6), R.w - (g.ph ? 12 : 20), R.h - (g.ph ? 8 : 12), 14); c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#E2D7BE'; c.stroke();
      c.fillStyle = 'rgba(10,107,74,.12)'; c.fillRect(x0, yOf(X.HIGH), x1 - x0, yOf(X.LOW) - yOf(X.HIGH));
      [X.LOW, X.HIGH].forEach(function(na){ c.strokeStyle = 'rgba(10,107,74,.5)'; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x0, yOf(na)); c.lineTo(x1, yOf(na)); c.stroke(); c.setLineDash([]); });
      // just under the top of the band, not across the middle of it: at 140 the words ran into the 140 tick and into the dot at hour 0
      text(c, 'usual 135 to 145', x0 + 10, yOf(144), g.ph ? 10 : 11.5, '#0A6B4A', 'left', 900, 'rgba(255,253,246,.9)');
      c.strokeStyle = '#C6B894'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0 - 4); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
      [120, 130, 140, 150, 160].forEach(function(na){ text(c, String(na), x0 - 5, yOf(na), g.ph ? 9.5 : 11, '#6B5B3A', 'right', 800); });
      text(c, 'mmol/L', x0 - 5, y0 - (g.ph ? 10 : 14), g.ph ? 9.5 : 11, '#6B5B3A', 'right', 800);
      for(i = 0; i <= X.RUNNER.hours; i++){ var x = xOf(i); c.fillStyle = '#C6B894'; c.fillRect(x - 0.7, y1, 1.4, 4); text(c, i + ' h', x, y1 + (g.ph ? 12 : 14), g.ph ? 9.5 : 11, '#6B5B3A', 'center', 800); }
      if(!S.hide){
        c.strokeStyle = LOWC; c.lineWidth = g.ph ? 3 : 3.6; c.beginPath();
        for(i = 0; i < oo.t.length && oo.t[i] <= A.t + 1e-9; i++){ var px = xOf(oo.t[i]), py = yOf(oo.na[i]); if(i) c.lineTo(px, py); else c.moveTo(px, py); }
        c.stroke();
        var cx2 = xOf(A.t), cy2 = yOf(o.na); c.fillStyle = o.low ? LOWC : o.high ? HIGHC : '#0A6B4A'; c.beginPath(); c.arc(cx2, cy2, g.ph ? 5 : 6.5, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#FFFDF6'; c.stroke();
      }
      text(c, S.hide ? 'Blood sodium, hour by hour' : 'Blood sodium, hour by hour', (x0 + x1) / 2, R.y + (g.ph ? 14 : 18), g.ph ? 10.5 : 12.5, '#5B4A28', 'center', 900);
      G.chartX = [x0, x1];
    }
    /* ---- the strip at the foot: the water the body has kept or lost, in kilograms */
    function zoneStrip(c){
      var g = G, o = now(), x0 = (g.chartX || [20])[0], x1 = (g.chartX || [0, g.W - 20])[1], y = g.H - g.strip + (g.ph ? 5 : 8), h = g.ph ? 14 : 17, mid = (x0 + x1) / 2, i;
      c.fillStyle = 'rgba(255,255,255,.75)'; rr(c, x0, y, x1 - x0, h, h / 2); c.fill();
      var span = (x1 - x0) / 2, k = clamp(o.gain / 3.5, -1, 1), w = Math.abs(k) * span;
      c.fillStyle = o.gain > 0 ? 'rgba(46,134,171,.85)' : 'rgba(168,91,0,.8)'; if(w > 0.5) c.fillRect(o.gain > 0 ? mid : mid - w, y, w, h);
      c.lineWidth = 1.6; c.strokeStyle = '#B99A62'; rr(c, x0, y, x1 - x0, h, h / 2); c.stroke();
      c.fillStyle = INK; c.fillRect(mid - 1.5, y - 5, 3, h + 10);
      if(!S.hide) text(c, Math.abs(o.gain) < 0.05 ? 'The same water as at the start' : o.gain > 0 ? X.num(o.gain, 1) + ' kg of water kept' : X.num(-o.gain, 1) + ' kg of water lost', mid + (o.gain > 0 ? 8 : -8), y + h / 2, g.ph ? 10.5 : 12, '#4A3A1C', o.gain > 0 ? 'left' : 'right', 900, 'rgba(255,253,246,.92)');
    }
    function paint(){
      if(!G) return; var c = cx, g = G;
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var rh = Math.max(16, (g.kit.y + g.kit.h - g.floor) + 24), off = K.reduced() ? 0 : (now0 * 120) % 56;
      c.fillStyle = 'rgba(255,255,255,.75)'; for(var rx = -56 - off; rx < g.kit.w; rx += 56) c.fillRect(rx, g.floor + rh * 0.42, 26, 3.5);
      runner(c); tanks(c); lens(c); if(g.gr) chart(c); if(g.strip) zoneStrip(c);
    }

    /* ---- words */
    function words(){
      var o = now();
      if(S.q){ cv.setAttribute('aria-label', 'A runner on a road, the body beside him as two tanks of water, and one brain cell.'); return; }
      cause.say(X.says(S.c, A.t));
      var t = 'After ' + clock(A.t) + ', blood sodium is ' + Math.round(o.na) + ' millimoles a liter, and the body holds ' + X.num(Math.abs(o.gain), 1) + ' kilograms ' + (o.gain >= 0 ? 'more' : 'less') + ' water than at the start.';
      cv.setAttribute('aria-label', t); say(t); if(clockBar) clockBar.name(clock(A.t) + ' into the run'); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ntr-ws', text: 'Drag the hours forward', side: 'above', at: function(){ return [G ? G.kit.x + G.kit.w / 2 : 40, G ? G.H - (G.ph ? 6 : 10) : 40]; } });
    var tour = K.tour({ key: 'ntr-ws', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the hours. Watch the water in the body and the reading over the tanks.', target: function(){ return clockBar ? clockBar.el : scene; } },
      { id: 'case', text: 'Try "Drinks far too much". The weight goes up, and the sodium goes down.', target: function(){ return bar; } },
      { id: 'cell', text: 'The brain cell swells as the blood thins. The skull leaves it nowhere to go.', target: function(){ return scene; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ws-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = S.q ? null : now(), rows = o ? [[clock(A.t), X.num(o.drunk, 1) + ' L', X.num(o.sweat, 1) + ' L', X.num(o.urine, 2) + ' L', X.num(o.water, 1) + ' L', Math.round(o.na) + ' mmol/L']] : [];
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        (o ? T.dataTable(['Hour', 'Drunk', 'Sweated', 'Urine', 'Body water', 'Blood sodium'], rows, S.c.tab) : '') +
        '<h3 class="ls-title-l">The words</h3><p><b>Hyponatremia:</b> less than 135 mmol of sodium in a liter of blood. It sounds like a lack of salt, and it is mostly an excess of water.</p>' +
        '<p><b>Osmosis:</b> water crosses membranes easily and sodium does not, so water moves to the side where more is dissolved. When the blood is thinned, water moves into the cells and they swell. The brain sits in a hard skull, so it has nowhere to swell.</p>' +
        '<p><b>This tool gives no drinking target and no plan.</b> Thirst, weight and the setting all matter, and they differ from person to person. ' + X.CARE + ' A person who finishes a long effort heavier than they started, with a headache or confusion, should not be given more to drink.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One invented runner of a fixed size (' + X.RUNNER.mass + ' kg, ' + X.RUNNER.tbw + ' L of body water), and his size is never a control. The concentration is the exchangeable sodium plus potassium over the body water, with no account of what the kidneys do with sodium itself, of blood pressure, or of the hormones beyond one rule: while the work is hard, little urine is made (at most 0.2 L an hour here). Sweat is taken at 43 mmol of sodium a liter (about 1,000 mg), and the salty sweat case at 60. A sports drink is taken at 20 mmol a liter (about 460 mg). Real people vary several fold in all of these.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p>The relation between sodium, potassium and body water is Edelman\'s, in the simplified form of this open review: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8084789/" rel="nofollow">Hyponatremia and the Edelman equation</a>. The sweat and sports drink figures, the 135 to 145 range and the marathon story are the course\'s own (Dehydration and overhydration, Fluids and electrolytes in exercise).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ws-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function look(q){ var p = q.p; S.c = X.byId(p.type === 'case' && p.kind === 'over' ? 'toomuch' : p.type === 'cause' && p.kind === 'sodium' ? 'none' : p.type === 'sweat' ? 'none' : 'thirst'); S.t = 2; A.t = S.t; S.hide = !q.done; }
    function openQ(){
      var q = S.q, p = q.p; look(q);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; G = null; bg = null; layout(true); update();
      var form = el('form', 'ws-form'), msg = el('div', 'ws-msg'), sol = el('ol', 'ws-sol'), act = el('div', 'ws-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'ws-num', '<span class="ws-l">' + p.lab + '</span><span class="ws-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'ws-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ws-op', '<input type="radio" name="ws-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ws-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        if(inp){ if(shown) inp.value = X.num(p.key, 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? X.num(p.key, 2) + ' ' + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ws-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    s.add('about', el('div', 'ws-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__ws = { S: S, A: A, G: function(){ return G; }, set: function(id, t){ pickCase(X.byId(id)); S.t = t; A.t = t; if(clockBar) clockBar.value(t); words(); paint(); }, problem: function(n, t){ Z.type = t || ''; Z.cur = fresh(n || 4242); go('quiz', false); }, mode: function(m){ go(m, false); } };
  });
})();
