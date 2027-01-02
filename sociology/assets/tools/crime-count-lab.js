/* Crime Count Lab (sociology/tools/crime-count-lab.html): docs/tools-v2-crime-count-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the police log is thefts x the share who call x the share written down, so it can rise while thefts stay the same.
   A street with a card for each theft, twenty residents (each stands for one victim in twenty), a police desk and a survey desk
   with their stacks of slips, and the newspaper that reads only the log.

   Numbers on the desks are the slips drawn there (D), also while they grow, so picture and numbers cannot disagree.
   Thefts only: no violence, no offender, no bad neighborhood. Model: SgyMath.crimeCountLab.
   People: the drawn cast (assets/course/people/, scripts/people/drawn), shirts recolored here. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.crimeCountLab, CAST = window.LevlCast;
  if(!T || !X || !CAST) return;
  var SLUG = 'crime-count-lab', esc = T.esc, PI = Math.PI, BASE = ((document.querySelector('script[src*="people/cast.js"]') || {}).src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', LOG = '#1F4E8C', ALL = '#1E6B45', LOST = '#A83E00', QUIET = '#66727B'; // the log, all thefts (the survey), not written down, not reported
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }

  /* ================================================================ the people: six drawn adults, each with other shirts */
  var WHO = ['adult', 'female2', 'adult3', 'female', 'adult2', 'adultold'], ORDER = [[0, 1, 2, 3, 4, 5], [3, 4, 5, 1, 0, 2], [1, 5, 3, 0, 2, 4], [5, 1, 0, 3, 4, 2]]; // every six in line hold all six looks
  var SHIRT = { adult: [217, 0.5, 26, 0.7], female2: [44, 0.5, 13, 0.62], female: [338, 0.3, 24, 0.5], adult2: [157, 0.25, 32, 0.3], adultold: [212, 0.2, 26, 0.36], adult3: [46, 0, 40, 0.16] }; // hue of the shirt, least saturation, width, its usual saturation
  var DYE = [null, ['#C8553D', '#4C7A3D', '#7A5AA8'], ['#2E7D8C', '#B5487A', '#C7962B'], ['#6B7A89', '#3E6FB0', '#A0522D']];
  var SET = [{ w: 'female2', dye: '#2B4570' }, { w: 'adult3', dye: '#2F7D55' }]; // the officer (100) and the survey worker (101)
  var IMG = {}, SP = {}, waiting = [];
  function load(){ WHO.forEach(function(w){ if(IMG[w]) return; var i = new Image(); IMG[w] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(f){ f(); }); }; i.src = BASE + 'cast-' + w + '.webp'; }); }
  function lookOf(id){ if(id >= 100) return SET[id - 100]; var b = Math.floor(id / 6), w = WHO[ORDER[b][id % 6]]; return { w: w, dye: b ? DYE[b][(id + b) % 3] : null }; }
  function frame(id, pose){ // one person in one pose, their shirt dyed: a canvas at the strip's own size
    var L = lookOf(id), C = CAST[L.w], P = C.p; if(!P[pose]) pose = pose === 'write' ? 'book' : pose === 'cross' || pose === 'phone' ? 'stand' : 'sit'; if(!P[pose]) pose = 'sit';
    var key = L.w + pose + L.dye; if(SP[key]) return SP[key]; if(!IMG[L.w] || !IMG[L.w].ok) return null;
    var v = document.createElement('canvas'), c = v.getContext('2d', { willReadFrequently: true }); v.width = C.w; v.height = C.h; c.drawImage(IMG[L.w], P[pose][0] * C.w, 0, C.w, C.h, 0, 0, C.w, C.h);
    if(L.dye){ try{ dye(c, C, P[pose], SHIRT[L.w], L.dye); }catch(e){} }
    return (SP[key] = { cv: v, C: C, P: P[pose], pose: pose });
  }
  function dye(c, C, P, S, col){
    var im = c.getImageData(0, 0, C.w, C.h), d = im.data, t = [1, 3, 5].map(function(k){ return parseInt(col.substr(k, 2), 16); }), foot = C.h * (1 - 0.12 / C.H), y1 = foot - (P[5] - (P[5] > 0.45 ? 0.112 : 0.058)) / C.s * C.h, y0 = foot - (P[4] + 0.035) / C.s * C.h, x, y, i, r, g, b, mx, mn, s, h;
    var sit = P[5] < 0.45; for(y = Math.max(0, Math.floor(y0)); y < Math.min(C.h, y1); y++) for(x = 0; x < C.w; x++){
      i = (y * C.w + x) * 4; if(d[i + 3] < 8) continue; r = d[i]; g = d[i + 1]; b = d[i + 2]; mx = Math.max(r, g, b); mn = Math.min(r, g, b); if(mx < 26) continue; s = (mx - mn) / mx;
      h = mx === mn ? S[0] : mx === r ? 60 * (((g - b) / (mx - mn)) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); if(h < 0) h += 360; var dh = Math.abs(h - S[0]); if(dh > 180) dh = 360 - dh;
      if(S[1] === 0 ? s > 0.3 || mx < 60 || dh > S[2] && s > 0.12 : s < S[1] || dh > S[2]) continue; if(S[3] === 0.36 && mx < 118) continue; if(sit && y > y1 - 40 && S[0] > 200 && S[0] < 225 && s < 0.55 && S[1] > 0.4) continue;
      var k = S[1] === 0 ? mx / 215 : mx / (S[3] > 0.6 ? 200 : 190); d[i] = clamp(t[0] * k, 0, 255); d[i + 1] = clamp(t[1] * k, 0, 255); d[i + 2] = clamp(t[2] * k, 0, 255);
    }
    c.putImageData(im, 0, 0);
  }
  /* feet at (x, y), h: standing height. o: flip, walk (phase in turns, legs lift in turn), alpha */
  function person(c, id, pose, x, y, h, o){
    var F = frame(id, pose); if(!F) return; o = o || {}; var C = F.C, H = h * C.s, w = H * C.w / C.h, ax = w * C.x, top = H * (1 - 0.12 / C.H), hip = F.P[5] * h, sit = F.P[5] < 0.45;
    c.save(); c.translate(x, y); if(o.alpha != null) c.globalAlpha *= o.alpha; if(!o.noShade){ c.fillStyle = 'rgba(14,30,24,.2)'; c.beginPath(); c.ellipse(sit ? h * 0.1 : 0, -h * 0.004, h * (sit ? 0.2 : 0.14), h * 0.02, 0, 0, 7); c.fill(); } if(o.flip) c.scale(-1, 1);
    if(o.walk != null){
      var ph = o.walk * 2 * PI, bob = Math.abs(Math.sin(ph)) * h * 0.022, cut = (top - hip) / H * C.h, legH = C.h - cut, mid = C.w * C.x, sl = [Math.max(0, Math.sin(ph)), Math.max(0, -Math.sin(ph))];
      [0, 1].forEach(function(k){ var sx = k ? mid : 0, sw = k ? C.w - mid : mid, z = 1 - sl[k] * 0.17; c.save(); c.translate(0, -hip - bob); c.rotate((k ? 1 : -1) * 0.02 + (sl[k] - sl[1 - k]) * 0.05); c.drawImage(F.cv, sx, cut, sw, legH, (k ? 0 : -ax), -1, sw / C.w * w, legH / C.h * H * z); c.restore(); });
      c.save(); c.translate(0, -hip - bob); c.rotate(Math.sin(ph) * 0.018); c.drawImage(F.cv, 0, 0, C.w, cut + 2, -ax, -(top - hip), w, (cut + 2) / C.h * H); c.restore();
    } else { c.drawImage(F.cv, -ax, -top, w, H); }
    c.restore();
  }

  /* what was stolen, on its card. k 0 a bike, 1 a parcel, 2 a car; s: half the card's height */
  function thing(c, k, x, y, s, col, bgc){
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round';
    if(k === 0){ c.lineWidth = Math.max(1, s * 0.16); [-0.72, 0.72].forEach(function(d){ c.beginPath(); c.arc(d * s, s * 0.22, s * 0.44, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(-0.72 * s, s * 0.22); c.lineTo(-0.34 * s, -0.42 * s); c.lineTo(0.42 * s, -0.42 * s); c.lineTo(0, s * 0.22); c.lineTo(-0.72 * s, s * 0.22); c.moveTo(-0.34 * s, -0.42 * s); c.lineTo(0, s * 0.22); c.moveTo(0.72 * s, s * 0.22); c.lineTo(0.36 * s, -0.66 * s); c.lineTo(0.62 * s, -0.72 * s); c.stroke(); }
    else if(k === 1){ rr(c, -0.7 * s, -0.6 * s, 1.4 * s, 1.2 * s, s * 0.1); c.fill(); c.fillStyle = bgc; c.fillRect(-0.1 * s, -0.6 * s, 0.2 * s, 1.2 * s); c.fillRect(-0.7 * s, -0.2 * s, 1.4 * s, 0.13 * s); }
    else { c.beginPath(); c.moveTo(-s, s * 0.3); c.lineTo(-s, 0); c.quadraticCurveTo(-0.9 * s, -0.16 * s, -0.6 * s, -0.18 * s); c.lineTo(-0.34 * s, -0.6 * s); c.lineTo(0.36 * s, -0.6 * s); c.lineTo(0.64 * s, -0.18 * s); c.quadraticCurveTo(s, -0.14 * s, s, 0.05 * s); c.lineTo(s, s * 0.3); c.closePath(); c.fill(); c.fillStyle = bgc; c.beginPath(); c.moveTo(-0.42 * s, -0.18 * s); c.lineTo(-0.25 * s, -0.46 * s); c.lineTo(0.27 * s, -0.46 * s); c.lineTo(0.44 * s, -0.18 * s); c.closePath(); c.fill(); [-0.55, 0.55].forEach(function(d){ c.fillStyle = col; c.beginPath(); c.arc(d * s, s * 0.34, s * 0.25, 0, 7); c.fill(); c.fillStyle = bgc; c.beginPath(); c.arc(d * s, s * 0.34, s * 0.1, 0, 7); c.fill(); }); }
    c.restore();
  }
  function house(c, x, y, w, h, i){ // one front of the row, its foot at y
    var wall = ['#E8C9A0', '#D9A78C', '#C7D3C0', '#E3D6B5', '#BFCBD6', '#DDB7A8'][i % 6], roof = ['#8C4B3A', '#5F6F7A', '#7A4B3F', '#4F6470'][i % 4], hh = h * (0.7 + 0.08 * (i % 3)), k; c.fillStyle = wall; c.fillRect(x, y - hh, w, hh); c.fillStyle = 'rgba(70,50,30,.12)'; c.fillRect(x + w * 0.9, y - hh, w * 0.1, hh);
    c.fillStyle = '#6E5B4C'; c.fillRect(x + w * 0.7, y - h * 0.92, w * 0.1, h * 0.2); c.beginPath(); c.moveTo(x - w * 0.04, y - hh); c.lineTo(x + w * 0.5, y - h); c.lineTo(x + w * 1.04, y - hh); c.closePath(); c.fillStyle = roof; c.fill();
    for(k = 0; k < 2; k++){ var wx = x + w * (0.13 + k * 0.47), wy = y - hh * 0.9; c.fillStyle = '#FFF7DC'; c.fillRect(wx, wy, w * 0.27, hh * 0.27); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, w * 0.02); c.strokeRect(wx, wy, w * 0.27, hh * 0.27); c.beginPath(); c.moveTo(wx + w * 0.135, wy); c.lineTo(wx + w * 0.135, wy + hh * 0.27); c.stroke(); }
    var dx = x + w * (i % 2 ? 0.16 : 0.56), dw = w * 0.26; c.fillStyle = ['#2F6B5B', '#8A3B32', '#2D5480', '#7A5A2C', '#5B3F73'][i % 5]; rr(c, dx, y - hh * 0.5, dw, hh * 0.5, [dw * 0.3, dw * 0.3, 0, 0]); c.fill(); c.fillStyle = '#F3D27A'; c.beginPath(); c.arc(dx + dw * 0.8, y - hh * 0.24, Math.max(1, w * 0.018), 0, 7); c.fill(); c.fillStyle = '#B9B2A4'; c.fillRect(dx - w * 0.04, y - h * 0.025, dw + w * 0.08, h * 0.03);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    load();
    var Y = X.year, PRE = [{ v: 'same', t: 'Two years alike', y: Y(120, 25) }, { v: 'phone', t: 'New phone line', y: Y(120, 40) }, { v: 'more', t: 'More thefts', y: Y(160, 25) }, { v: 'less', t: 'Less theft, higher count', y: Y(100, 45) }, { v: 'write', t: 'Officers write down less', y: Y(120, 25, 60) }, { v: 'cars', t: 'Cars against small thefts', y: Y(120, 75), cars: true }];
    function pre(v){ var p = PRE.filter(function(q){ return q.v === v; })[0]; return { a: Y(120, 25), b: Y(p.y.T, p.y.r, p.y.k), cars: !!p.cars }; }
    var EX = pre('same'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true, FLY = [], CARD = {}, did = '';
    var D = { T: 120, call: 30, log: 30, lost: 0, la: 30, Ta: 120, head: '', print: 1, open: 1 }; // what is drawn now

    /* ---- the stage */
    var WHY = 'See why the police count can change when crime does not';
    var stage = el('div', 'cc-stage'), head = K.head({ purpose: WHY, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cc-scene', '<svg class="cc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'cc-below'); below.hidden = true;
    var cause = K.cause({ label: 'What changed, and why' }), why = el('div', 'cc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'cc-bar'), sel = el('select', 'cc-sel'); sel.setAttribute('aria-label', 'A year to start from'); sel.innerHTML = PRE.map(function(p){ return '<option value="' + p.v + '">' + p.t + '</option>'; }).join('') + '<option value="own" hidden>Your own year</option>'; bar.appendChild(sel); layer.el.appendChild(bar);
    sel.addEventListener('change', function(){ if(sel.value === 'own') return; first(); EX = S.st = pre(sel.value); did = sel.options[sel.selectedIndex].text + '.'; change(); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + sel.value }); });
    function stepper(cls, label, short, lim, key, unit){
      var e = el('div', 'cc-st ' + cls, '<span class="cc-l"><i></i><span class="cc-lt">' + label + '</span><span class="cc-ls">' + short + '</span></span><button type="button" aria-label="Less: ' + label + '">−</button><output aria-label="' + label + '"></output><button type="button" aria-label="More: ' + label + '">+</button>'), b = e.querySelectorAll('button'), o = e.querySelector('output');
      function go(d){ var v = clamp(S.st.b[key] + d * lim[2], lim[0], lim[1]); if(v === S.st.b[key]) return; S.st.b[key] = v; did = key === 'T' ? 'Now there are [[all|' + v + ' thefts]].' : 'Officers now write down ' + v + '% of the reports.'; own(); tour.did(key); change(); } b[0].addEventListener('click', function(){ go(-1); }); b[1].addEventListener('click', function(){ go(1); }); bar.appendChild(e);
      return { el: e, paint: function(){ var v = S.st.b[key]; o.textContent = v + unit; b[0].disabled = v <= lim[0]; b[1].disabled = v >= lim[1]; } };
    }
    var sT = stepper('is-all', 'Thefts this year', 'Thefts', X.LIM.T, 'T', ''), sK = stepper('is-write', 'Written down', 'Written', X.LIM.k, 'k', '%');
    var kR = K.drag(layer, { key: 'sgy-cc-call', label: 'Victims who call the police, percent', min: X.LIM.r[0], max: X.LIM.r[1], step: 5, value: 25, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' percent'; }, onInput: function(v){ S.st.b.r = v; did = 'Now ' + v + '% of the victims call the police.'; own(); tour.did('r'); change(); } }); kR.el.classList.add('is-call');
    function own(){ first(); if(!S.q) sel.value = 'own'; else S.q.touched(); }
    function first(){ cue.hide(true); }
    function free(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function sync(){ var f = free(); bar.hidden = !f; sel.hidden = !!S.q; kR.hide(!f); kR.value(S.st.b.r); sT.paint(); sK.paint(); bar.classList.toggle('is-q', !!S.q); }
    function hides(w){ return !!S.q && !S.q.done && S.q.p.hide.split(' ').indexOf(w) >= 0; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600;
      if(land){ scene.style.height = '370px'; return; } if(S.q){ scene.style.height = (free() ? (ph ? 640 : 740) : ph ? 520 : 640) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 610 : 640, ph ? 680 : 820) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var g = { W: W, H: H, nar: W < 620 }, f = free(), land = W >= 700 && (window.innerHeight || 800) < 540, wide = W >= 940 || land; bar.classList.toggle('is-land', land);
      var bh = bar.hidden ? 0 : bar.offsetHeight + 10, side = W >= 700 && W > H * 1.5; g.ky = wide ? 50 : bh + 46; g.kx = wide ? [bar.offsetLeft + bar.offsetWidth + 60, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.knob = f; g.top = f ? (wide ? 84 : g.ky + 28) : 10; g.foot = S.q && window.innerWidth >= 1000 ? 8 : 0; var B = H - g.foot;
      if(side){ g.x0 = 14; g.x1 = W * 0.585; g.rx = W * 0.61; g.rw = W - g.rx - 12; g.ph = clamp((B - g.top) * 0.27, 60, 176); g.ry1 = B - g.ph - 14; g.ry0 = g.top + 10; g.py = B - g.ph - 6; }
      else { g.x0 = 8; g.x1 = W - 8; g.rx = 6; g.rw = W - 12; g.ph = g.nar ? 54 : 84; g.py = B - g.ph - 6; }
      if(!side && S.q && S.q.p.type === 'truth'){ g.ph = 0; g.py = B - 2; } g.px = g.rx; g.pw = g.rw; g.cw = (g.x1 - g.x0) / 20; var sb = side ? B : g.py - 8, free0 = sb - g.top; // the street, and beside it (or under it) the desks
      if(side){ g.rh = Math.min(g.cw * 0.74, free0 * 0.47 / 10); g.gy = B - g.rh * 10 - 12; }
      else { g.rh = Math.min(g.cw * 0.86, free0 * 0.32 / 10); g.dh = Math.min(free0 * 0.42, g.nar ? 190 : 290); g.ry1 = g.py - 10; g.ry0 = g.ry1 - g.dh; g.gy = g.ry0 - 12 - g.rh * 10; }
      g.yp = g.gy - (g.nar ? 7 : 12); g.hh = g.yp - g.top - (side ? 6 : 0); g.h = Math.min(g.cw * 2.7, g.hh * 0.78); // residents stand on the pavement at yp
      G = g; bg = null; CARD = {}; place(); paint();
    }
    function place(){ if(!G) return; kR.place([G.kx[0], G.ky, G.kx[1], G.ky]); if(cue.active()) cue.place(); }
    function cardAt(i){ return [G.x0 + (19 - i % 20 + 0.5) * G.cw, G.gy + (Math.floor(i / 20) + 0.5) * G.rh]; } // card i: rows of twenty, the callers' columns next to the desks
    function desk(k){ var gap = G.nar ? 6 : 12, w = (G.rw - gap) / 2; return { x: G.rx + k * (w + gap), w: w, y0: G.ry0, y1: G.ry1, top: G.ry1 - (G.ry1 - G.ry0) * (G.nar ? 0.27 : 0.24) }; }
    function stackAt(k, n){ var d = desk(k); return [d.x + d.w * (n ? (k ? 0.68 : 0.6) : k ? 0.22 : 0.18), d.top]; } // the police desk keeps room for the bin
    function per(){ var d = desk(0); return Math.min(1.5, (d.top - d.y0 - (G.nar ? 42 : 66)) / 205); }

    /* ================================================================ change */
    function goal(){ var a = X.town(S.st.a), b = X.town(S.st.b); return { T: b.T, call: b.called, log: b.log, lost: b.lost, la: a.log, Ta: a.T }; }
    function line(){ return X.headline(S.st.a, S.st.b, S.st.cars); }
    function change(all){
      sync(); if(!G) layout(true); if(D.head !== line()) D.print = Math.min(D.print, 0.999); var g = goal(), still = K.reduced(), k, i, n; if(all || still){ for(k in g) D[k] = g[k]; FLY = []; if(D.head !== line()){ D.head = line(); D.print = still && !all ? 0 : 1; } D.open = 1; }
      else { n = g.call > D.call + 0.5 ? Math.min(26, Math.round(g.call - D.call)) : 0; FLY = []; for(i = 0; i < n; i++) FLY.push({ i: Math.floor(rnd(i, S.st.b.r + S.st.b.T) * g.call), t: -i * 0.05, bin: rnd(i, 9) < g.lost / Math.max(1, g.call) }); }
      words(); paint(); run();
    }
    function cardOf(n){ var cols = Math.max(1, Math.round(S.st.b.r / 5)); return Math.floor(n / cols) * 20 + n % cols; } // the n-th caller's card
    function settled(){ var g = goal(); return Object.keys(g).every(function(k){ return D[k] === g[k]; }) && D.head === line() && D.print >= 1 && !FLY.length; }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(), busy = false, i; last = t; if(!still) now0 += dt;
      var g = goal(), landing = !FLY.length || FLY.some(function(f){ return f.t > 0.8; }); ['T', 'Ta', 'la', 'call', 'lost', 'log'].forEach(function(k){ if(D[k] === g[k]) return; busy = true; if((k === 'log' || k === 'lost') && g[k] > D[k] && !landing) return; var v = Math.max(24, Math.abs(g[k] - D[k]) * 2.6) * dt; D[k] = D[k] < g[k] ? Math.min(g[k], D[k] + v) : Math.max(g[k], D[k] - v); });
      for(i = FLY.length - 1; i >= 0; i--){ FLY[i].t += dt / 0.75; if(FLY[i].t >= 1) FLY.splice(i, 1); }
      if(!busy && !FLY.length && D.head !== line()){ D.head = line(); D.print = 0; } if(did && !S.q && settled()) told(); if(D.print < 1) D.print = Math.min(1, D.print + dt / 0.6); if(D.open < 1) D.open = Math.min(1, D.open + dt / 0.8);
      paint(); if(seen && !document.hidden && (!still || D.print < 1 || D.open < 1)) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.88)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function fitText(c, t, x, y, px, col, w, fam){ for(; px > 9; px -= 0.5){ c.font = '900 ' + px + 'px ' + (fam || font); if(c.measureText(t).width <= w) break; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function cloud(c, x, y, w){ var k = w / 100; c.fillStyle = 'rgba(255,255,255,.92)'; [[20, -13, 14], [44, -22, 18], [66, -24, 18], [86, -10, 11]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); rr(c, x + 6 * k, y - 18 * k, 90 * k, 18 * k, 9 * k); c.fill(); }
    function backdrop(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = lg(c, 0, 0, 0, G.yp, ['#8CC4E6', '#D3EAF3', '#F5F1DF']); c.fillRect(0, 0, W, H);
      c.fillStyle = '#A9C3A3'; c.beginPath(); c.moveTo(0, G.yp); for(i = 0; i <= 10; i++) c.lineTo(i * W / 10, G.top + G.hh * 0.22 - rnd(i, 4) * 18); c.lineTo(W, G.yp); c.fill();
      c.fillStyle = lg(c, 0, G.yp - 6, 0, H, ['#C2C6C5', '#DADBD6']); c.fillRect(0, G.yp - 6, W, H); c.fillStyle = 'rgba(40,50,55,.25)'; c.fillRect(0, G.yp - 6, W, 3);
      var n = G.nar ? 7 : 8, hw = (G.x1 - G.x0) / n; for(i = 0; i < n; i++) house(c, G.x0 + i * hw + 1, G.yp - 4, hw - 2, Math.min(G.hh, hw * 2.4) * (0.96 - 0.05 * (i % 2)), i);
      rr(c, G.x0 - 4, G.gy - 5, G.x1 - G.x0 + 8, G.rh * 10 + 10, 10); c.fillStyle = 'rgba(255,255,255,.42)'; c.fill(); for(i = 0; i < 2; i++) room(c, i); return v;
    }
    function room(c, k){ // 0 the police desk, 1 the survey desk
      var d = desk(k), h = d.y1 - d.y0, w = d.w, hd = G.nar ? 21 : 30, i; c.save(); rr(c, d.x, d.y0, w, h, 12); c.clip(); c.fillStyle = lg(c, 0, d.y0, 0, d.y1, k ? ['#E3F1E6', '#C4DFCB'] : ['#DDE9F6', '#B9CDE4']); c.fillRect(d.x, d.y0, w, h);
      if(!G.nar){ var by = d.y0 + hd + h * 0.05, bx = d.x + w * (k ? 0.37 : 0.31), bw = w * 0.16, bh = Math.min(h * 0.2, bw * 1.3); c.fillStyle = '#fff'; rr(c, bx, by, bw, bh, 4); c.fill(); // on the wall between the two stacks, clear of their numbers
        if(k){ c.strokeStyle = ALL; c.lineWidth = 2.2; for(i = 0; i < 3; i++){ var yy = by + bh * (0.24 + i * 0.27); c.beginPath(); c.moveTo(bx + bw * 0.12, yy); c.lineTo(bx + bw * 0.2, yy + 3.5); c.lineTo(bx + bw * 0.33, yy - 3.5); c.moveTo(bx + bw * 0.45, yy); c.lineTo(bx + bw * 0.88, yy); c.stroke(); } }
        else { c.fillStyle = '#8FB6DC'; c.fillRect(bx + 5, by + 5, bw - 10, bh - 10); c.fillStyle = '#fff'; c.fillRect(bx + bw / 2 - 1.5, by, 3, bh); } }
      c.fillStyle = k ? ALL : LOG; c.fillRect(d.x, d.y0, w, hd); fitText(c, k ? 'Victim survey' : 'Police log', d.x + w / 2, d.y0 + hd / 2 + 1, G.nar ? 13 : 17, '#fff', w - 10); c.restore();
    }
    function counter(c, k){ var d = desk(k), h = d.y1 - d.top; c.fillStyle = lg(c, 0, d.top, 0, d.y1, ['#9A7147', '#72502F']); rr(c, d.x, d.top, d.w, h, [0, 0, 12, 12]); c.fill(); c.fillStyle = '#C79C68'; c.fillRect(d.x - 2, d.top, d.w + 4, G.nar ? 4 : 7); }
    function pile(c, x, y, n, w, col, pale){ // n slips lying on each other
      var p = per(), h = n * p, i; if(n < 0.5) return y; c.fillStyle = 'rgba(20,30,40,.18)'; c.beginPath(); c.ellipse(x, y, w * 0.62, 3, 0, 0, 7); c.fill(); c.fillStyle = pale ? '#E9EDF0' : '#FFFFFF'; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = col; c.globalAlpha = pale ? 0.35 : 0.85; for(i = 0; i < n; i += 5) c.fillRect(x - w / 2, Math.max(y - h, y - (i + 2.4) * p), w, Math.max(0.8, p * 1.9)); c.globalAlpha = 1; c.lineWidth = 1.2; c.strokeStyle = col; c.strokeRect(x - w / 2, y - h, w, h); return y - h;
    }
    function chip(c, t, x, y, px, bgc, col, ln){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 0.95, h = px * 1.5; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.5); }
    function calm(k){ var g = goal(); return k ? D.T === g.T && D.Ta === g.Ta : D.log === g.log && D.la === g.la && !FLY.length; } // a percent is written only when the stack has stopped
    function times(v){ return M.fixed(v, 1).replace(/\.0$/, ''); }
    function desks(c){
      var nar = G.nar, st = S.st, px = small() ? 13 : 18, k; for(k = 0; k < 2; k++){
        var d = desk(k), dh = d.top - d.y0, a = stackAt(k, 0), b = stackAt(k, 1), w = Math.min(d.w * 0.24, nar ? 40 : 74), hid = k ? hides('survey') : hides('log'), noLast = hides('last') || !!S.q && S.q.p.type === 'truth', va = Math.round(k ? D.Ta : D.la), vb = Math.round(k ? D.T : D.log), col = k ? ALL : LOG;
        var hp = Math.min(dh * 1.02, nar ? 118 : 235), t = now0 + k * 3, sway = K.reduced() ? 0 : Math.sin(t * 1.4) * 1.2, x0 = d.x + d.w * (k ? 0.45 : 0.39) + sway, y0 = d.top + hp * 0.47; c.save(); c.beginPath(); c.rect(d.x, d.y0, d.w, dh); c.clip(); // the person behind the counter
        person(c, 100 + k, 'hold', x0, y0, hp, { noShade: true }); var F = frame(100 + k, 'hold'); if(F){ if(!k) cap(c, x0 + F.P[3][0] * hp, y0 - (F.P[3][1] + 0.005) * hp, hp * 0.064); else board(c, x0 + hp * 0.13, y0 - hp * 0.68, hp * 0.17); } c.restore(); counter(c, k);
        if(!noLast){ var ya = pile(c, a[0], a[1], k ? D.Ta : D.la, w, col, true); chip(c, String(va), a[0], ya - px * 0.95, px, '#fff', col, col); }
        if(!hid){ var yb = pile(c, b[0], b[1], k ? D.T : D.log, w, col); chip(c, String(vb), b[0], yb - px * 0.95, px * 1.12, col, '#fff', '#fff'); } else chip(c, '?', b[0], b[1] - px * 1.3, px * 1.5, col, '#fff', '#fff');
        var ly = d.top + (d.y1 - d.top) * 0.31, lp = nar ? 11.5 : 14; if(!noLast) fitText(c, st.cars ? 'small thefts' : 'last year', a[0] + (nar ? 4 : 0), ly, lp, '#FFF3DF', d.w * (k ? 0.38 : 0.33)); fitText(c, st.cars ? 'cars' : 'this year', b[0], ly, lp, '#FFF3DF', d.w * 0.34);
        if(!noLast && !hid && calm(k)) fitText(c, st.cars ? (va === vb ? 'the same' : times(vb / va) + ' times as many') : X.say(X.change(va, vb)), d.x + d.w / 2, d.top + (d.y1 - d.top) * 0.71, nar ? 14 : 21, '#fff', d.w - 14);
      }
      if(D.lost > 0.5 && !hides('calls') && !hides('log')) bin(c);
    }
    function cap(c, x, y, r){ c.fillStyle = '#22365A'; c.beginPath(); c.moveTo(x - r * 1.05, y + r * 0.12); c.quadraticCurveTo(x - r * 1.25, y - r * 0.75, x, y - r * 0.85); c.quadraticCurveTo(x + r * 1.25, y - r * 0.75, x + r * 1.05, y + r * 0.12); c.closePath(); c.fill(); c.fillStyle = '#15233D'; c.beginPath(); c.ellipse(x + r * 0.16, y + r * 0.14, r * 1.02, r * 0.23, 0.04, 0, 7); c.fill(); c.fillStyle = '#F2C14E'; c.beginPath(); c.arc(x + r * 0.1, y - r * 0.38, r * 0.17, 0, 7); c.fill(); }
    function board(c, x, y, h){ c.save(); c.translate(x, y); c.rotate(-0.12); c.fillStyle = '#7B5432'; rr(c, -h * 0.38, -h * 0.5, h * 0.76, h, h * 0.06); c.fill(); c.fillStyle = '#fff'; c.fillRect(-h * 0.31, -h * 0.4, h * 0.62, h * 0.83); c.fillStyle = '#8A949B'; c.fillRect(-h * 0.14, -h * 0.55, h * 0.28, h * 0.12); c.fillStyle = ALL; for(var i = 0; i < 4; i++) c.fillRect(-h * 0.23, -h * 0.27 + i * h * 0.17, h * 0.46, h * 0.05); c.restore(); }
    function small(){ return desk(0).w < 215; }
    function binAt(){ var d = desk(0), w = small() ? 25 : 44; return [d.x + d.w - w * 0.6, d.top, w]; }
    function bin(c){
      var b = binAt(), w = b[2], x = b[0], y = b[1], h = w * 0.9, n = Math.min(9, Math.ceil(D.lost / 3)), i; for(i = 0; i < n; i++){ c.fillStyle = i % 2 ? '#fff' : '#EEF2F5'; c.beginPath(); c.arc(x + (rnd(i, 3) - 0.5) * w * 0.62, y - h * 0.86 - rnd(i, 5) * w * 0.22 - Math.floor(i / 5) * w * 0.14, w * 0.16, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,40,20,.35)'; c.lineWidth = 1; c.stroke(); }
      c.fillStyle = LOST; c.beginPath(); c.moveTo(x - w * 0.5, y - h * 0.86); c.lineTo(x + w * 0.5, y - h * 0.86); c.lineTo(x + w * 0.38, y); c.lineTo(x - w * 0.38, y); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - w * 0.5, y - h * 0.9, w, h * 0.09); text(c, String(Math.round(D.lost)), x, y - h * 0.42, small() ? 12 : 17, '#fff', 'center');
      var tp = small() ? 11 : 13; ['not', 'written'].forEach(function(q, k){ text(c, q, x + w * 0.5, y - h - w * 0.34 - (1 - k) * tp * 1.1, tp, LOST, 'right', true); });
    }
    function cardPic(k, lit, w, h, s){ // one drawing for each kind of card, used for all of them
      var key = k + '|' + lit; if(CARD[key]) return CARD[key]; var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil((w + 2) * dpr); v.height = Math.ceil((h + 2) * dpr); c.scale(v.width / (w + 2), v.height / (h + 2)); rr(c, 1, 1, w, h, 3); c.fillStyle = lit ? LOG : '#fff'; c.fill(); c.lineWidth = 1; c.strokeStyle = lit ? '#163A69' : '#9AA5AC'; c.stroke(); thing(c, k, 1 + w / 2, 1 + h / 2, s, lit ? '#fff' : QUIET, lit ? LOG : '#fff'); return (CARD[key] = v);
    }
    function street(c){
      var st = S.st, cols = Math.round(st.b.r / 5), hid = hides('street'), quiet = hides('calls'), n = Math.round(D.T), i, s2 = Math.min(G.cw * 0.42, G.rh * 0.42);
      for(i = 0; i < 20; i++){ // residents; the ones who call stand next to the desks, over the cards of their column
        var x = G.x0 + (19 - i + 0.5) * G.cw, on = i < cols && !quiet && !hid, sw = K.reduced() ? 0 : Math.sin(now0 * 1.2 + i * 2.1) * 0.7, y = G.yp + (i % 2 ? 0 : G.h * 0.05); person(c, (i * 7 + 3) % 20, on ? 'phone' : i % 5 === 2 ? 'cross' : 'stand', x + sw, y, G.h * (0.96 + 0.05 * rnd(i, 6)), {});
        if(on){ var a = K.reduced() ? 0.6 : (now0 * 1.1 + i * 0.37) % 1; c.strokeStyle = LOG; c.lineWidth = Math.max(1.4, G.h * 0.02); for(var q = 0; q < 2; q++){ c.globalAlpha = clamp(1 - Math.abs(a - 0.3 - q * 0.3) * 2, 0.15, 1); c.beginPath(); c.arc(x + G.h * 0.09, y - G.h * 0.93, G.h * (0.05 + q * 0.045), -1.1, 0.35); c.stroke(); } c.globalAlpha = 1; } }
      if(hid){ rr(c, G.x0, G.gy, G.x1 - G.x0, G.rh * 10, 8); c.fillStyle = 'rgba(70,85,95,.72)'; c.fill(); fitText(c, 'How many thefts?', (G.x0 + G.x1) / 2, G.gy + G.rh * 5, G.nar ? 20 : 30, '#fff', (G.x1 - G.x0) * 0.9); return; }
      var rows = Math.ceil(n / 20); for(i = 0; i < n; i++){ var p = cardAt(i), lit = !quiet && i % 20 < cols, w = G.cw * 0.86, hh = G.rh * 0.84; c.globalAlpha = D.open < 1 ? clamp(D.open * 3 - (i % 20) / 10, 0, 1) : 1; c.drawImage(cardPic(st.cars ? 2 : (i * 3 + Math.floor(i / 20)) % 2, lit, w, hh, s2 * 0.86), p[0] - w / 2 - 1, p[1] - hh / 2 - 1, w + 2, hh + 2); } c.globalAlpha = 1;
      if(quiet || hides('log')) return; // two labels under the cards: who called and who did not
      var ly = G.gy + rows * G.rh, room0 = G.rh * 10 - rows * G.rh, tp = G.nar ? 12.5 : 16, lx = G.x1 - cols * G.cw, t1 = Math.round(D.call) + ' reported', t2 = Math.round(D.T - D.call) + ' never reported'; if(room0 < tp * 1.7) return;
      var yl = ly + Math.min(room0 / 2, tp * 1.4); c.font = '900 ' + tp + 'px ' + font; var w1 = c.measureText(t1).width / 2 + tp, w2 = c.measureText(t2).width / 2 + tp, x1 = clamp((lx + G.x1) / 2, G.x0 + 2 * w2 + w1 + 6, G.x1 - w1), x2 = clamp((G.x0 + lx) / 2, G.x0 + w2, x1 - w1 - w2 - 6); chip(c, t1, x1, yl, tp, LOG, '#fff', '#fff'); chip(c, t2, x2, yl, tp, '#fff', '#46525A', QUIET);
    }
    function walker(c){ // a survey worker goes from door to door
      if(hides('street')) return; var L = G.x1 - G.x0, sp = G.cw * 0.9, t = K.reduced() ? L * 0.3 / sp : now0, u = (t * sp) % (2 * L), dir = u < L ? 1 : -1, x = G.x0 + (u < L ? u : 2 * L - u), stop = K.reduced() || ((t * sp / (L / 8)) % 1) > 0.72, h = G.h * 1.12, y = G.yp + G.h * 0.13; person(c, 101, 'hold', x, y, h, { walk: stop ? null : (t * sp / (h * 0.55)) % 1, flip: dir < 0 }); board(c, x + dir * h * 0.14, y - h * 0.68, h * 0.18);
    }
    function flies(c){
      var b = stackAt(0, 1), bn = binAt(); FLY.forEach(function(f){ if(f.t <= 0) return; var p = cardAt(cardOf(f.i)), t = ease(f.t), to = f.bin ? [bn[0], bn[1] - bn[2]] : [b[0], b[1] - D.log * per()], x = mix(p[0], to[0], t), y = mix(p[1], to[1], t) - Math.sin(t * PI) * G.H * 0.12, w = G.cw * mix(0.86, 0.95, t); c.save(); c.translate(x, y); c.rotate(Math.sin(t * PI * 2 + f.i) * 0.25); rr(c, -w / 2, -G.rh * 0.4, w, G.rh * 0.8, 3); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = LOG; c.stroke(); thing(c, S.st.cars ? 2 : f.i % 2, 0, 0, G.rh * 0.32, LOG, '#fff'); c.restore(); });
    }
    function paper(c){
      if(hides('last') || S.q && S.q.p.type === 'truth') return; var x = G.px, y = G.py, w = G.pw, h = G.ph, nar = G.nar || h < 100, blank = hides('paper') || hides('log') || D.head !== line(), t = S.q && S.q.done && S.q.p.right ? S.q.p.right : D.head, serif = 'Georgia, "Times New Roman", serif', p = ease(D.print), dy = (1 - p) * h * 0.3;
      c.save(); c.beginPath(); c.rect(x - 8, y - 4, w + 16, h + 12); c.clip(); c.translate(0, dy); c.globalAlpha = 0.25 + 0.75 * p; c.fillStyle = 'rgba(20,30,30,.2)'; c.fillRect(x + 4, y + 5, w, h); c.fillStyle = '#FBF6E8'; c.fillRect(x, y, w, h); c.strokeStyle = '#BFB59C'; c.lineWidth = 1.5; c.strokeRect(x, y, w, h);
      if(nar){ fitText(c, 'THE TOWN PAPER', x + w / 2, y + 10, G.nar ? 10.5 : 13, '#5C5648', w - 20, serif); c.fillStyle = '#5C5648'; c.fillRect(x + 8, y + 17, w - 16, 1); fitText(c, blank ? '. . . ?' : t, x + w / 2, y + 18 + (h - 18) / 2, G.nar ? 23 : 36, '#15181A', w - 18, serif); }
      else { fitText(c, 'THE TOWN PAPER', x + w / 2, y + h * 0.12 + 3, 16, '#4A4538', w - 20, serif); c.fillStyle = '#4A4538'; c.fillRect(x + 12, y + h * 0.23, w - 24, 1.5); c.fillRect(x + 12, y + h * 0.23 + 3.5, w - 24, 0.8); fitText(c, blank ? '. . . ?' : t, x + w / 2, y + h * 0.46, clamp(h * 0.27, 20, 40), '#15181A', w - 28, serif);
        var lh = Math.max(5, h * 0.065), n = Math.floor((h * 0.32) / lh); for(var k = 0; k < 3; k++) for(var i = 0; i < n; i++){ c.fillStyle = 'rgba(60,56,46,.32)'; c.fillRect(x + 14 + k * (w - 28) / 3, y + h * 0.65 + i * lh, (w - 28) / 3 - 12 - (i === n - 1 ? 30 : 0), 2.2); } }
      c.restore();
    }
    function boxAt(){ var h = G.ph - (G.nar ? 4 : 8), w = Math.min(G.pw - 16, Math.max(h * 2.4, 230)); return [G.px + (G.pw - w) / 2, G.py + (G.nar ? 6 : 10), w, h - 4]; } // the third source, where the paper lies otherwise
    function selfBox(c){ var b = boxAt(), x = b[0] + b[2] / 2, y = b[1] + b[3], w = b[2], h = b[3]; c.fillStyle = 'rgba(20,30,30,.2)'; c.fillRect(b[0] + 4, b[1] + 5, w, h); c.fillStyle = '#fff'; c.save(); c.translate(x, b[1] + 4); c.rotate(-0.08); c.fillRect(-w * 0.1, -h * 0.2, w * 0.2, h * 0.3); c.restore(); rr(c, b[0], b[1], w, h, 6); c.fillStyle = '#6B4A8E'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#2E1B42'; c.fillRect(x - w * 0.15, b[1] + 4, w * 0.3, 4); fitText(c, 'Self-report study', x, y - h * 0.54, G.nar ? 14 : 20, '#fff', w - 12); fitText(c, 'what people say they did, no names', x, y - h * 0.22, G.nar ? 11.5 : 15, '#EADCF7', w - 12); }
    function ring(c, k){ var a = K.reduced() ? 1 : 0.6 + 0.4 * Math.sin(now0 * 4), d = desk(k === 'survey' ? 1 : 0), b = boxAt(); c.lineWidth = 6; c.strokeStyle = 'rgba(242,178,27,' + a + ')'; if(k === 'self') rr(c, b[0] - 5, b[1] - 5, b[2] + 10, b[3] + 10, 9); else rr(c, d.x, d.y0, d.w, d.y1 - d.y0, 12); c.stroke(); }
    function paint(){
      if(!G) return; var c = cx, i, q = S.q; if(!bg) bg = backdrop(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(G.top > 40){ c.save(); c.beginPath(); c.rect(0, 0, G.W, G.top + G.hh * 0.06); c.clip(); for(i = 0; i < 3; i++) cloud(c, ((rnd(i, 2) + i * 0.36) * G.W + now0 * (4 + i * 2)) % (G.W + 160) - 130, G.top - 4 - i * 13, 86 + i * 26); c.restore(); }
      street(c); walker(c); desks(c); if(q && q.p.type === 'source'){ if(q.done && q.p.answer !== 'self') ring(c, q.p.answer); selfBox(c); if(q.done && q.p.answer === 'self') ring(c, 'self'); } else paper(c); flies(c);
      if(G.knob) text(c, 'Victims who call: ' + S.st.b.r + '%', G.kx[0] - (G.nar ? 26 : 30), G.ky - 33, G.nar ? 14 : 16, INK, 'left', true);
    }

    /* ---- words */
    function words(){
      var st = S.st, t = X.town(st.b), a = X.town(st.a), q = S.q, m = 'A street, a police desk, a survey desk and a newspaper. '; if(q && !q.done){ cv.setAttribute('aria-label', m + (hides('survey') ? '' : 'The survey finds ' + t.T + ' thefts' + (hides('last') ? '. ' : ', and ' + a.T + ' last year. ')) + (hides('log') ? '' : 'The police log holds ' + t.log + (hides('last') ? '.' : ', and ' + a.log + ' last year.'))); return; }
      m += t.T + ' thefts, ' + st.b.r + '% of the victims call, ' + st.b.k + '% of the reports are written down: ' + t.log + ' in the log.'; cv.setAttribute('aria-label', m); if(q) return; refLater(); if(K.reduced() || settled()) told(); else if(did) cause.say(did);
    }
    function told(){ var l = X.line(S.st.a, S.st.b, S.st.cars); did = ''; cause.say(l); say(X.plain(l)); } // the result is said when the picture shows it
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'sgy-cc-call', text: 'Drag: more victims call', side: 'below', at: function(){ return at(kR.el.querySelector('.tk2-knob')); } });
    var tour = K.tour({ key: 'sgy-cc', label: 'Show me how', steps: [
      { id: 'r', text: 'Let more victims call. Nothing else changes on the street. Watch the log and the newspaper.', target: function(){ return kR.el.querySelector('.tk2-knob'); } },
      { id: 'T', text: 'Now take some thefts away. Can the log still be higher than last year?', target: function(){ return sT.el; } },
      { id: 'k', text: 'The last step on the way: officers can write down less than they hear.', target: function(){ return sK.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ sel.value = 'same'; EX = S.st = pre('same'); change(); } tour.start(true); }
    var ref = el('div', 'cc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, a = X.town(st.a), b = X.town(st.b), o = ''; if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The numbers on the picture</h3>' + T.dataTable(['', st.cars ? 'Small thefts' : 'Last year', st.cars ? 'Cars' : 'This year'], [['Thefts (the survey)', a.T, b.T], ['Victims who called', st.a.r + '%: ' + a.called, st.b.r + '%: ' + b.called], ['Reports written down', st.a.k + '%', st.b.k + '%'], ['In the police log', a.log, b.log], ['Missing from the log', a.dark, b.dark]]);
      ref.innerHTML = o + '<h3 class="ls-title-l">How to read a crime count</h3><p>Police log = thefts × share reported × share written down. When the log changes, ask which of the three changed. A second source helps you to tell.</p><p>The thefts that are missing from the log are part of the <b>dark figure of crime</b>.</p>' +
        '<h3 class="ls-title-l">Real numbers</h3><p>In the United States in 2024, 25.4% of small thefts from households were reported to the police, and 75.0% of car thefts (Bureau of Justice Statistics, <i>Criminal Victimization, 2024</i>). The tool starts at 25%.</p><p>In England and Wales, inspectors found that 19% of the crimes people reported in 2012 and 2013 had not been written down. For burglary it was 11%. After that, recording got better. In 2014 the police count rose by 2%, while the survey of victims fell by 7% (Office for National Statistics).</p>' +
        '<h3 class="ls-title-l">What a survey misses</h3><p>A victim survey cannot ask about murder. The national one leaves out thefts from shops, children under 12, and people without a home or in prison. People also forget. And a real survey asks a sample, so its number is an estimate with a margin of error. Here it asks every home, to keep the picture simple.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Thefts only. Each resident on the street stands for 1 in 20 victims. All victims are equally likely to call, whatever was stolen, except in “Cars against small thefts”. The town is invented. The tool shows how counts are made. It does not say how much crime there is where you live, or what should be done about it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function yr(y){ return X.year(y.T, y.r, y.k); }
    function stateOf(p){ return { a: yr(p.a || X.BASE), b: yr(p.b), cars: false }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; sync(); G = null; layout(true); change(true); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; if(!q.st) q.st = stateOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'cc-form'), msg = el('div', 'cc-msg'), sol = el('ol', 'cc-sol'), act = el('div', 'cc-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ num = el('label', 'cc-num', '<span class="cc-lab">Your answer</span><span class="cc-in"><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'cc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'cc-op', '<input type="radio" name="cc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri cc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(make) return S.st.b; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = String(p.key).replace('-', '−'); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        if(make && shown) S.st.b = yr(p.way); q.place(); sync(); G = null; layout(true); // what was hidden comes in: slips fly, stacks grow, the paper prints
        if(!K.reduced()){ if(/calls/.test(p.hide)) D.call = 0; if(/log/.test(p.hide)) D.call = D.log = D.lost = 0; if(/street/.test(p.hide)) D.open = 0; if(/paper|log/.test(p.hide)) D.print = 0; } change();
        var t = X.town(S.st.b), ans = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : inp ? (p.unit === 'percent' ? (p.type === 'log' ? 'The log is ' + X.say(p.key) : p.key + '%') : p.key + ' ' + p.unit) : t.log + ' in the log';
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        var so = make && !shown ? [S.st.b.T + ' thefts, ' + S.st.b.r + '% of the victims call, ' + S.st.b.k + '% written down: ' + t.log + ' in the log.', p.solution[1]] : p.solution; sol.innerHTML = so.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'cc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('sociology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX); cue.show(); } refHtml(); if(user) T.event('sociology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml(); waiting.push(function(){ paint(); });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__cc = { S: S, D: D, G: function(){ return G; }, goal: goal, line: line, busy: function(){ return !settled(); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
