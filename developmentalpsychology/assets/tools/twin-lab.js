/* Twin Lab (developmentalpsychology/tools/twin-lab.html): docs/tools-v2-twin-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: heritability is a share of the differences in one group as it lives now, so changing the homes changes it
   while no gene moves. A street of houses: the top row is identical pairs (the same person twice, since they have the
   same DNA), the row below is fraternal pairs (two different people). The main control is how different the homes are;
   the people, the gardens, the two likeness numbers and the split bar all move with it.

   The model is in DvpMath.twinLab and names nothing of this scene, so Introductory Psychology can put its own picture on
   it. Everything drawn here is read from V (the shown settings), which runs to S.st. Kit: LevlKit2. People: scripts/people/drawn. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.twinLab;
  if(!T || !X) return;
  var SLUG = 'twin-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function sm(a, b, x){ var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#2A2233', GENES = '#2E6F4E', HOME = '#B8651F', REST = '#4A6FA5', SKY = '#BFE0F0';
  var WHO = ['adult-cA', 'female-cF', 'adult2-cC', 'adult3-cD', 'female2-cG', 'adult-cA', 'female2-cG', 'adult2-cC'], SHIRT = ['#2F6690', '#C8553D', '#588157', '#7A4E9B', '#1F7A8C', '#B08900', '#A2456B', '#3E6B4F'];
  var IMG = {}, SPR = {}, onArt = function(){};
  function img(n){ if(!IMG[n]){ var i = new Image(), sc = document.querySelector('script[src*="scene-fx"]'); i.onload = function(){ onArt(); }; i.src = (sc ? sc.src.replace(/scene-fx\.js.*$/, '') : '../../assets/course/') + 'people/' + n + '.webp'; IMG[n] = i; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }
  /* one standing person, the shirt recolored to the pair's color, px tall. The same files as the other tools' crowds. */
  var SH = { 'adult-cA': function(r, g, b, y){ return b - r > 22 && (y < 0.43 || r + g + b > 330); }, 'adult2-cC': function(r, g, b){ return g - r > 14 && g - b > 4; }, 'adult3-cD': function(r, g, b){ return b - g > 28 && r - g > 4; }, 'female-cF': function(r, g, b){ return r - g > 45 && b - g > 8; }, 'female2-cG': function(r, g, b){ return r - b > 70 && g - b > 45; } },
    SL = { 'adult-cA': 150, 'adult2-cC': 82, 'adult3-cD': 100, 'female-cF': 128, 'female2-cG': 150 };
  function figure(who, col, px){
    var key = who + col + px; if(SPR[key]) return SPR[key]; var im = img(who); if(!im) return null;
    var h = Math.max(10, px), w = Math.round(h * im.naturalWidth / im.naturalHeight), o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true });
    var W0 = Math.min(im.naturalWidth, w * 2), H0 = Math.round(W0 * im.naturalHeight / im.naturalWidth), t = document.createElement('canvas'), q = t.getContext('2d', { willReadFrequently: true });
    t.width = W0; t.height = H0; q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, W0, H0);
    var d = q.getImageData(0, 0, W0, H0), a = d.data, cr = parseInt(col.substr(1, 2), 16), cg = parseInt(col.substr(3, 2), 16), cb = parseInt(col.substr(5, 2), 16), f = SH[who], L = SL[who], i;
    for(i = 0; i < a.length; i += 4){ if(a[i + 3] < 8) continue; var y = i / 4 / W0 / H0, r = a[i], g = a[i + 1], b = a[i + 2], l = (r + g + b) / 3; if(y > 0.12 && y < 0.56 && f(r, g, b, y)){ var v = clamp(l / L, 0.35, 1.55); a[i] = clamp(cr * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); a[i + 1] = clamp(cg * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); a[i + 2] = clamp(cb * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); } }
    q.putImageData(d, 0, 0); o.width = w; o.height = h; c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, w, h); return (SPR[key] = o);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var SHORT = { alike: 'Alike', unequal: 'Unequal', food: 'Food', towns: 'Two towns', apart: 'Apart' };
    var EX = { c: 30, apart: false, food: 0, towns: false }, PRESET = '', S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null;
    var V = { c: 30, food: 0, apart: 0, towns: 0, h: null }, play = 0, P0 = 0;

    /* ---- the stage */
    var stage = el('div', 'tw-stage'), head = K.head({ purpose: 'Change the homes and watch heritability move', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pre = el('div', 'tw-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Five streets');
    X.PRESETS.forEach(function(p){ var b = el('button', 'tw-p', '<span class="tw-long">' + esc(p.label) + '</span><span class="tw-short">' + esc(SHORT[p.id]) + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    var bar = el('div', 'tw-bar'), bApart = el('button', 'tw-b', ''), bFood = el('button', 'tw-b', ''), bPlay = el('button', 'tw-b is-main', '');
    [bApart, bFood, bPlay].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    bApart.addEventListener('click', function(){ stop(); first(); S.st.apart = !S.st.apart; PRESET = S.st.apart && !S.st.towns && S.st.c === 30 ? 'apart' : ''; tour.did('apart'); sync(); words(); wake(); use('apart'); });
    bFood.addEventListener('click', function(){ stop(); first(); S.st.food = S.st.food ? 0 : 1; PRESET = ''; tour.did('food'); sync(); words(); wake(); use('food'); });
    bPlay.addEventListener('click', function(){ togglePlay(); });
    var row = el('div', 'tw-row'); row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'tw-scene', '<svg class="tw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What the street shows' }), why = el('div', 'tw-why'); why.appendChild(cause.el); var care = el('p', 'tw-care', esc(X.CARE));
    var below = el('div', 'tw-below'); below.hidden = true; var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, care, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }
    function use(w){ T.event('developmentalpsychology-tool-use', { tool: SLUG, what: w }); }

    /* ---- the one control: how different the homes are */
    var kC = K.drag(layer, { key: 'dvp-tw-c', label: 'How different the homes are', min: 0, max: X.CMAX, step: 1, value: 30, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v === 0 ? 'all homes alike' : v >= X.CMAX ? 'homes as unequal as they get' : Math.round(v / X.CMAX * 100) + ' of 100'; }, onInput: function(v){ stop(); first(); S.st.c = v; PRESET = ''; if(Math.abs(v - 30) > 12) tour.did('homes'); sync(); words(); wake(); } });
    function first(){ cue.hide(true); }
    function preset(id){
      stop(); first(); var p = X.PRESETS.filter(function(x){ return x.id === id; })[0]; PRESET = id;
      S.st = EX = { c: p.c, apart: !!p.apart, food: p.food || 0, towns: !!p.towns }; kC.value(p.c); tour.did('case'); if(K.reduced()) fade(); sync(); words(); wake(); use('preset-' + id);
    }
    function togglePlay(){
      first(); var st = S.st; if(K.reduced()){ st.c = st.c >= X.CMAX ? 0 : Math.min(X.CMAX, st.c + 15); kC.value(st.c); PRESET = ''; fade(); sync(); words(); wake(); return; }
      if(play){ stop(); return; } if(st.c >= X.CMAX) { st.c = 0; V.c = 0; kC.value(0); } play = 1; P0 = st.c; PRESET = ''; sync(); wake(); use('play');
    }
    function stop(){ if(play){ play = 0; sync(); } }
    function label(b, k, h, a, on){ b.classList.toggle('is-on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); if(b.dataset.k === k) return; b.dataset.k = k; b.innerHTML = h; b.setAttribute('aria-label', a); }
    function sync(){
      var st = S.st, q = S.q; pre.hidden = !!q; if(kC.value() !== st.c) kC.value(st.c); kC.el.hidden = !!st.mix; // a study with its own split has no homes to drag
      care.textContent = (q && /^(conc|broken|gap)$/.test(q.p.type) ? 'The street is an example with its own numbers, not the study in the question. ' : q && st.mix ? 'The street is dealt with the numbers of this study. ' : '') + X.CARE;
      label(bApart, 'a', '<span class="tw-long">Raised apart</span><span class="tw-short">Apart</span>', st.apart ? 'Put each pair back in one home' : 'Raise each twin in a different home', st.apart);
      label(bFood, 'f', '<span class="tw-long">Better food for all</span><span class="tw-short">Food</span>', st.food ? 'Take the better food away again' : 'Give every home better food', st.food);
      [].forEach.call(pre.children, function(b){ var on = b.dataset.id === PRESET; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var t = K.reduced() ? (st.c >= X.CMAX ? 'Again' : 'More unequal') : play ? 'Pause' : 'Play'; label(bPlay, t, K.icon(play ? 'pause' : 'play') + '<span>' + t + '</span>', t === 'Play' ? 'Play: homes from alike to unequal' : t, false); bPlay.classList.add('is-main');
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, home = vw >= 1000 || vh <= 540 && vw >= 640 || S.q ? row : layer.el; if(bar.parentNode !== home) home.appendChild(bar); row.hidden = !!S.q;
      if(vw >= 1000){ scene.style.height = ''; return; } if(vh <= 540 && vw >= 640){ scene.style.height = clamp(vh - 162, 224, 420) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 430 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 104 : 120)), ph ? 440 : 520, ph ? 560 : 720) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, low = H < 420, g = { W: W, H: H, nar: nar, low: low, inBar: bar.parentNode === layer.el };
      g.split = low ? 87 : nar ? 112 : 126; g.floor = H - g.split; g.ay = H - (low ? 22 : 27); g.lab = nar ? 54 : W < 900 ? 128 : 160;
      g.x0 = (nar ? 12 : 22) + g.lab; g.x1 = W - (nar ? 12 : 22); g.trk = [g.x0, g.ay, g.x1, g.ay]; kC.place(g.trk);
      g.rowH = (g.floor - (g.inBar ? 54 : 8)) / 2; g.top = g.inBar ? 54 : 8;
      G = g; bg = null; SPR = {}; sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, now0 = 0, seen = true, idle = 0;
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function target(){ return { c: S.st.c, food: S.st.food ? 1 : 0, apart: S.st.apart ? 1 : 0, towns: S.st.towns ? 1 : 0 }; }
    function settle(){ var t = target(); V.c = t.c; V.food = t.food; V.apart = t.apart; V.towns = t.towns; }
    function wake(){ idle = 0; if(K.reduced()){ settle(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ settle(); paint(); return; }
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016, q = target(); last = t; now0 += dt; idle += dt;
      if(play){ idle = 0; P0 = Math.min(X.CMAX, P0 + dt * 14); var n = Math.round(P0); V.c = P0; if(n !== S.st.c){ S.st.c = n; kC.value(n); words(); } if(P0 >= X.CMAX){ play = 0; sync(); } }
      else if(V.c !== q.c){ idle = 0; var d = q.c - V.c; V.c = Math.abs(d) < 0.05 ? q.c : V.c + d * (1 - Math.exp(-dt / 0.09)); }
      ['food', 'apart', 'towns'].forEach(function(k){ if(V[k] !== q[k]){ idle = 0; V[k] = clamp(V[k] + (q[k] > V[k] ? dt / 0.5 : -dt / 0.5), 0, 1); } });
      if(idle < 1.4 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function tw(c, t, px, w){ c.font = (w || 900) + ' ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, col, al, px, lo, hi){ var w = tw(c, t, px) + px * 1.3, h = px * 1.74, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, lo == null ? 3 : lo, (hi == null ? G.W - 3 : hi) - w); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); text(c, t, x0 + px * 0.65, y + 0.6, px, '#fff', 'left', 900); return [x0, x0 + w]; }
    function lin(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(q, i){ g.addColorStop(a.length > 1 ? i / (a.length - 1) : 0, q); }); return g; }

    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lin(c, 0, 0, 0, G.floor, ['#CFE9F5', SKY, '#E9F3EC']); c.fillRect(0, 0, W, G.floor);
      for(i = 0; i < 2; i++){ var y = G.top + G.rowH * (i + 1) - 4; c.fillStyle = '#9FB6A0'; c.fillRect(0, y - 10, W, 10); c.fillStyle = '#8AA38C'; c.fillRect(0, y, W, 4); }
      c.fillStyle = '#FBF6EA'; c.fillRect(0, G.floor, W, G.split); c.fillStyle = 'rgba(60,50,30,.25)'; c.fillRect(0, G.floor, W, 1.5); return v;
    }
    /* one house with its garden; q is how good this home is (standardized), k its index */
    function house(c, x, y, w, h, q, k, grow){
      var good = clamp(0.5 + q * 0.32, 0, 1), wall = hex('#D9CBB4', '#F2EADA', good * 0.5 + 0.2), roof = ['#9B5A4A', '#7D6A5E', '#8C4B3C', '#6E7F8C'][k % 4], i;
      c.fillStyle = hex('#7FA06A', '#4E8440', good); c.fillRect(x - w * 0.12, y - h * 0.1, w * 1.24, h * 0.1 + 4); // garden
      for(i = 0; i < 4; i++){ var gx = x - w * 0.08 + i * w * 0.1, gh = (2 + good * 7) * grow; c.strokeStyle = hex('#A7A05A', '#4E8440', good); c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, y); c.lineTo(gx + (K.reduced() ? 0 : Math.sin(now0 * 1.2 + i + k) * 1.2), y - gh); c.stroke(); }
      c.fillStyle = wall; round(c, x, y - h, w, h, 2); c.fill(); c.strokeStyle = 'rgba(90,70,50,.35)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * 0.1, y - h); c.lineTo(x + w / 2, y - h * 1.42); c.lineTo(x + w * 1.1, y - h); c.closePath(); c.fill();
      c.fillStyle = hex('#6E5A46', '#8A6A4E', good); round(c, x + w * 0.12, y - h * 0.58, w * 0.26, h * 0.58, 1); c.fill();
      c.fillStyle = hex('#9FB3BE', '#FFE9A8', good); round(c, x + w * 0.5, y - h * 0.62, w * 0.34, h * 0.3, 1); c.fill(); c.strokeStyle = 'rgba(90,70,50,.4)'; c.lineWidth = 1; c.stroke();
      if(good > 0.62){ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + w * 0.5, y - h * 0.47); c.lineTo(x + w * 0.84, y - h * 0.47); c.stroke(); }
    }
    function person(c, who, col, x, base, cm, scale){
      var h = cm * scale, im = figure(who, col, Math.round(h * dpr)); if(!im) return;
      var w = h * im.width / im.height; c.fillStyle = 'rgba(40,60,40,.18)'; c.beginPath(); c.ellipse(x, base, w * 0.34, Math.max(1.5, h * 0.016), 0, 0, 7); c.fill(); c.drawImage(im, x - w / 2, base - h, w, h);
    }
    function pole(c, x, base, scale, big){ // a measuring post: marks every 10 cm, numbers at 150, 170, 190
      var i; c.strokeStyle = 'rgba(60,70,60,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 200 * scale); c.stroke();
      for(i = 140; i <= 190; i += 10){ var y = base - i * scale, long = i % 20 === 0 ? 7 : 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + long, y); c.stroke(); if(big && i % 20 === 0) text(c, String(i), x + long + 2, y, 8.5, '#5A6A5A', 'left', 700); }
    }
    /* the sky of a row: clouds that drift and a line of distant trees, so no row is an empty band */
    function sky(c, top, base, ri){
      var rd = K.reduced(), i, W = G.W, hz = base - (base - top) * 0.10;
      for(i = 0; i < 4; i++){ var x = ((rnd(i, 11 + ri) * (W + 300) + (rd ? 0 : now0 * (4 + i * 1.6))) % (W + 300)) - 150, y = top + (G.low ? 14 : 22) + rnd(i, 21 + ri) * (base - top) * 0.16, w = (46 + rnd(i, 31) * 40) * (G.nar ? 0.7 : 1);
        c.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 0.3], [0.32, -0.12, 0.36], [0.7, 0, 0.26]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.5, 0, 0, 7); c.fill(); }); }
      for(i = 0; i < Math.ceil(W / 90); i++){ var tx = (i + 0.5) * 90 + rnd(i, 41 + ri) * 30, th = (16 + rnd(i, 51 + ri) * 14) * (G.low ? 0.7 : 1), sw = rd ? 0 : Math.sin(now0 * 0.8 + i) * 1.3;
        c.fillStyle = '#7E6246'; c.fillRect(tx - 1.2, hz - th * 0.45, 2.4, th * 0.45); c.fillStyle = ['#5E8A52', '#6FA05E', '#4F7A47'][i % 3]; c.beginPath(); c.arc(tx + sw, hz - th * 0.62, th * 0.42, 0, 7); c.fill(); c.beginPath(); c.arc(tx - th * 0.26 + sw, hz - th * 0.45, th * 0.3, 0, 7); c.fill(); c.beginPath(); c.arc(tx + th * 0.26 + sw, hz - th * 0.46, th * 0.28, 0, 7); c.fill(); }
    }
    function street(c){
      var set = function(ap){ return { c: V.c, apart: ap, food: V.food, towns: V.towns > 0.5, mix: S.st.mix }; }, w = X.world(set(V.apart >= 1)), P = X.people(set(V.apart >= 1), w), two = V.towns > 0.5, W = G.W - 16, hd = G.low ? 18 : 24, ft = G.low ? 10 : 14;
      if(V.apart > 0 && V.apart < 1){ // on the way between one home and two, people and numbers move together
        var Q = X.people(set(true)); ['mz', 'dz'].forEach(function(k){ P[k].forEach(function(p, n){ p.h = p.h.map(function(h, q){ return mix(h, Q[k][n].h[q], V.apart); }); }); });
        w.shown.rMZ = X.corr(P.mz, two); w.shown.rDZ = X.corr(P.dz, two); w.shown.h2 = 2 * (w.shown.rMZ - w.shown.rDZ); w.shown.c2 = 2 * w.shown.rDZ - w.shown.rMZ; w.shown.e2 = 1 - w.shown.rMZ;
      }
      var fit = function(h, n){ return Math.min((h - hd - ft) / 200, W / n / 130); }, n1 = P.mz.length, stack = two && (G.W < 340 || fit(G.rowH / 2, n1 / 2) > fit(G.rowH, n1)); // two towns: one above the other or side by side, whichever keeps the people larger
      c.save(); c.globalAlpha = clamp(Math.abs(V.towns - 0.5) * 2, 0, 1); // the second town fades in and out
      [['mz', 'Identical pairs: the same DNA', P.mz], ['dz', 'Fraternal pairs: like any brother or sister', P.dz]].forEach(function(R, ri){
        var all = R[2], top0 = G.top + ri * G.rowH, bands = stack ? [0, 1].map(function(k){ return all.filter(function(p){ return !p.town === !k; }); }) : [all], bh0 = G.rowH / bands.length, fs = G.nar ? 11 : 13.5, ps = G.nar ? 10 : 12;
        bands.forEach(function(list, bi){
          var n = list.length, top = top0 + bi * bh0, base = top + bh0 - ft, cell = W / n, scale = fit(bh0, n), hy = top + hd / 2, i, tight = two && !stack && G.nar, tl = tight ? (ri ? 'Fraternal' : 'Identical') : G.nar || two && G.W < 1200 ? (ri ? 'Fraternal pairs' : 'Identical pairs') : R[1];
          sky(c, top + hd - 8, base, ri + bi);
          var towns = !two ? [[6, G.W - 6, w.mean, null]] : stack ? [[6, G.W - 6, w.mean - (bi ? w.gap : 0), bi]] : [[6, G.W / 2 - 4, w.mean, 0], [G.W / 2 + 4, G.W - 6, w.mean - w.gap, 1]];
          if(!bi) text(c, tl, 10, hy, fs, '#3B4A3B', 'left', 900);
          towns.forEach(function(m){ // each town's own average: the dashed line at its height, and its number in the head line, clear of the people
            var mid = Math.round(m[2]), gy = base - m[2] * scale, x = m[1] - 4, t = (tight ? '' : 'average ') + mid + ' cm'; c.strokeStyle = 'rgba(50,70,50,.5)'; c.setLineDash([2, 6]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(m[0], gy); c.lineTo(m[1], gy); c.stroke(); c.setLineDash([]);
            if(m[3] != null) x = pill(c, m[3] ? (ri ? 'Town B' : tight ? 'Town B: lead' : 'Town B: lead in the water') : 'Town A', x, hy, m[3] ? '#8A5A1F' : '#3E6B4F', 'right', ps)[0] - 8;
            text(c, t, x, hy, G.nar ? 10 : 12, '#3B4A3B', 'right', 800); if(tight) return; var tx = x - tw(c, t, G.nar ? 10 : 12, 800) - 6; c.strokeStyle = 'rgba(50,70,50,.7)'; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(tx - 16, hy); c.lineTo(tx, hy); c.stroke(); c.setLineDash([]);
          });
          if(two && !stack){ var midx = 8 + cell * (n / 2); c.strokeStyle = 'rgba(90,110,90,.55)'; c.setLineDash([4, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(midx, top + 2); c.lineTo(midx, base + 6); c.stroke(); c.setLineDash([]); }
          for(i = 0; i < n; i++){
            var p = list[i], x = 8 + cell * i, hw = Math.min(cell * 0.42, 170 * scale), hhh = Math.min((bh0 - hd - ft) * 0.42, 155 * scale, hw * 1.1);
            house(c, x + cell * 0.02, base - bh0 * 0.03, hw, hhh, p.home[0], p.i, 1);
            var px = x + cell * 0.62, gap = Math.max(cell * (stack || !two && W / n > 160 ? 0.15 : 0), 38 * scale), who = WHO[p.i % WHO.length], who2 = R[0] === 'mz' ? who : WHO[(p.i + 3) % WHO.length], col = SHIRT[p.i % SHIRT.length], col2 = R[0] === 'mz' ? col : SHIRT[(p.i + 4) % SHIRT.length];
            if(i === 0 || two && !stack && i === n / 2) pole(c, x + cell * 0.02, base, scale, !G.nar && scale > 0.5);
            person(c, who, col, px - gap / 2, base, p.h[0], scale); person(c, who2, col2, px + gap / 2, base, p.h[1], scale);
          }
        });
      });
      c.restore(); return w;
    }
    /* the split bar and the two likeness numbers */
    function split(c, w){
      var y0 = G.floor + (G.low ? 6 : 12), bh = G.low ? 18 : 26, x0 = G.x0, x1 = G.x1, W = x1 - x0, px = G.nar ? 11 : 13;
      var lab = function(t, short, y){ var w = tw(c, t, px, 800); text(c, w > G.lab - 12 ? short : t, G.lab - 8, y, px, '#4A4458', 'right', 800); };
      lab('How alike the pairs are', 'Alike', y0 + 9);
      var a = X.f2(w.shown.rMZ), b = X.f2(w.shown.rDZ), q = x0;
      q = pill(c, (G.nar ? '' : 'identical ') + a, q, y0 + 9, '#1F5C8C', 'left', px)[1] + 8; pill(c, (G.nar ? '' : 'fraternal ') + b, q, y0 + 9, '#7A5A1F', 'left', px);
      var ask = S.q && !S.q.done && S.q.p.type === 'shares'; // the split is the question: it stays shut until the answer
      if(!G.nar && !ask) text(c, 'heritability = 2 × (' + a + ' − ' + b + ') = ' + X.f2(w.shown.h2), x1, y0 + 9, px, '#4A4458', 'right', 800);
      var by = y0 + (G.low ? 20 : 30), parts = [[w.shown.h2, GENES, 'genes'], [Math.max(0, w.shown.c2), HOME, G.nar ? 'home' : 'shared home'], [Math.max(0, w.shown.e2), REST, G.nar ? 'rest' : 'everything else']], tot = parts.reduce(function(s, p){ return s + p[0]; }, 0) || 1, x = x0;
      lab('The differences', 'Split', by + bh / 2);
      if(ask){ c.fillStyle = '#E4DAC2'; round(c, x0, by, W, bh, 5); c.fill(); text(c, G.nar ? 'genes, home, rest: ?' : 'genes, shared home, everything else: ?', x0 + W / 2, by + bh / 2 + 0.5, px, '#4A4458', 'center', 900); }
      else parts.forEach(function(p, i){
        var wd = W * p[0] / tot; c.fillStyle = p[1]; round(c, x, by, Math.max(2, wd), bh, 5); c.fill();
        var full = p[2] + ' ' + Math.round(p[0] / tot * 100) + '%', shortt = Math.round(p[0] / tot * 100) + '%';
        if(tw(c, full, px, 900) + 10 < wd) text(c, full, x + wd / 2, by + bh / 2 + 0.5, px, '#fff', 'center', 900);
        else if(tw(c, shortt, G.nar ? 10 : 11.5, 900) + 6 < wd) text(c, shortt, x + wd / 2, by + bh / 2 + 0.5, G.nar ? 10 : 11.5, '#fff', 'center', 900);
        x += wd;
      });
      if(S.st.mix) return;
      var ty = G.ay; c.fillStyle = '#D8CDB4'; round(c, x0 - 5, ty - 5, W + 10, 10, 5); c.fill();
      lab('How different the homes are', 'Homes', ty);
      text(c, 'all alike', x0, ty + (G.low ? 13 : 15), G.nar ? 10 : 11.5, '#6B6256', 'left', 700); text(c, 'very unequal', x1, ty + (G.low ? 13 : 15), G.nar ? 10 : 11.5, '#6B6256', 'right', 700);
    }
    function paint(){
      if(!G) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); if(!bg) bg = drawBg(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore();
      var w = street(c); split(c, w);
    }
    onArt = function(){ SPR = {}; paint(); };
    /* ---- words */
    function words(){
      var st = S.st, w = X.world(st), t = 'Identical pairs are alike by ' + X.f2(w.shown.rMZ) + ', fraternal pairs by ' + X.f2(w.shown.rDZ) + '. Of the differences: genes ' + X.pc(w.shown.h2) + ', shared home ' + X.pc(Math.max(0, w.shown.c2)) + ', everything else ' + X.pc(Math.max(0, w.shown.e2)) + '.';
      if(S.q && !S.q.done && S.q.p.type === 'shares') t = t.split(' Of the differences')[0]; // never the answer, not even to a screen reader
      if(!S.q){ cause.say(X.line(st)); t = cause.text(); }
      cv.setAttribute('aria-label', 'A street of houses with a pair of twins at each door, and below it the split of the differences. ' + t); say(t);
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var dd = scene.getBoundingClientRect().top - 64; if(dd < 0) window.scrollBy({ top: dd, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [Math.max((r.left + r.width / 2 - z.left) / k, 112), (r.top - z.top) / k + 4]; }
    var cue = K.cue(layer, { key: 'dvp-tw-c', text: 'Drag the homes', side: 'above', at: function(){ return at(knobEl(kC)); } });
    var tour = K.tour({ key: 'dvp-tw', label: 'Show me how', steps: [
      { id: 'homes', text: 'Drag: the homes go from all alike to very unequal. Watch the gardens, the people and the split below.', target: function(){ return knobEl(kC); } },
      { id: 'food', text: 'Now give every home better food. Everyone grows, and the split does not move.', target: function(){ return bFood; } },
      { id: 'case', text: 'Two towns, each with its own heritability, and a gap between them that is in the water.', target: function(){ return pre.querySelector('[data-id="towns"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ stop(); S.st = EX = { c: 30, apart: false, food: 0, towns: false }; PRESET = ''; show(EX); } tour.start(true); }
    var ref = el('div', 'tw-ref');
    function refHtml(){
      var w0 = X.world({ c: 30 });
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        '<h3 class="ls-title-l">The three shares</h3><p>A twin study splits the <b>differences</b> in a group into three parts: genes that add up, what a pair shares at home, and everything else, which includes chance, illness, friends and measuring error.</p>' +
        '<p>Identical pairs share all of the first kind; fraternal pairs share half of the varying genes, and both kinds share a home. So</p>' +
        '<p class="tw-f">heritability = 2 × (identical − fraternal)<br>shared home = 2 × fraternal − identical<br>everything else = 1 − identical</p>' +
        '<h3 class="ls-title-l">What the number does not say</h3><ul><li>It is not a share of one person. Nobody’s height is ' + X.pc(w0.h2) + ' genes.</li><li>It is not a verdict on what can change: height is highly heritable, and the average has risen for a century.</li><li>It does not explain a gap between groups. Try the two towns.</li><li>It belongs to one group in its surroundings. Change the homes and it moves.</li></ul>' +
        '<h3 class="ls-title-l">Is it like this in life?</h3><ul><li>Over 2,748 publications the average heritability of all traits was 49% (Polderman and others, 2015, the figure in the notes).</li><li>For thinking skills it rises with age: 41% at 9, 55% at 12, 66% at 17 (Haworth and others, 2010).</li><li>For height, 143,390 twin pairs born between 1886 and 1994 gave 0.69 to 0.84 in men and 0.53 to 0.78 in women, with no clear trend while people grew taller (Jelenkovic and others, 2016).</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3><ul><li>The street is invented: six pairs of each kind, one trait, heights only.</li><li>Genes are taken to add up, the two kinds of pairs to share their surroundings to the same degree, and genes and homes not to be tied together. Each is an assumption, and Test yourself has the cases where one breaks.</li><li>The people are dealt so that the numbers on the screen are the model’s exactly. A real study of six pairs would wobble.</li><li>No real group is drawn, and no trait on which such a claim has been used against a group.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tw-q'), det = el('div', 'ls-drill-det'), pick = null;
    /* a problem opens on the street it describes before the change (p.from), and moves to p.st only once it is answered: otherwise
       a predict problem would show its own answer. */
    function stOf(p, after){ var q = (after ? p.st : p.from || p.st) || {}; return { c: q.c == null ? 30 : q.c, apart: !!q.apart, food: q.food || 0, towns: !!q.towns, mix: q.mix || null }; }
    function show(st){ stop(); S.st = st; settle(); kC.value(st.c); G = null; layout(true); words(); wake(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stOf(p, false);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'tw-form'), msg = el('div', 'tw-msg'), sol = el('ol', 'tw-sol'), act = el('div', 'tw-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'tw-num', '<span class="tw-lab">' + esc(p.lab) + '</span><span class="tw-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + esc(p.unit) + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'tw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'tw-op', '<input type="radio" name="tw-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri tw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (p.type === 'shares' || p.type === 'conc' || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = q.done ? msg.innerHTML : ''; };
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = String(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(p.type === 'predict') show(q.st = stOf(p, true)); Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? (p.unit === '%' ? p.key + '%' : X.f2(p.key)) : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'tw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(K.reduced()) fade(); sync(); wake(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; PRESET = ''; show(EX); cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) wake(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) wake(); });

    // read by the checks, never by the page
    window.__tw = { S: S, V: V, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, set: function(o, now){ stop(); Object.keys(o).forEach(function(k){ S.st[k] = o[k]; }); PRESET = ''; if(now) settle(); kC.value(S.st.c); sync(); words(); wake(); } };
  });
})();
