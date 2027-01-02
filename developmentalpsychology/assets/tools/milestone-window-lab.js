/* Milestone Window Lab (developmentalpsychology/tools/milestone-window-lab.html): docs/tools-v2-milestone-window-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a milestone is a wide window, not a date. A playroom holds fifty healthy babies of exactly the same age;
   drag the age and they sit, crawl, pull up and walk at their own times, while the published windows fill below.
   Every count on the screen is the WHO percentile table (DvpMath.milestoneWindowLab), not an invention.

   The babies are drawn here: one posable figure (tot) in six poses. What a baby shows is the last milestone it has
   reached, from the model's deal. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.milestoneWindowLab;
  if(!T || !X) return;
  var SLUG = 'milestone-window-lab', esc = T.esc, PI = Math.PI, A0 = 3, A1 = 19;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function sm(a, b, x){ var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#2A2233', SKIN = ['#F6D7BE', '#EFC19B', '#D59A6A', '#A96B40', '#6E4525'], HAIR = ['#8C6239', '#5A3A22', '#2E1C12', '#1B120C', '#C79A5B'],
      SUIT = ['#E4736B', '#59A9C6', '#7FB069', '#E7A94B', '#A98BC9', '#5DBDA6'], COL = { sit: '#B8651F', stand: '#A23C7F', crawl: '#2E6F4E', walkhelp: '#1F7A8C', standalone: '#6B4FB0', walk: '#C22F3B' };

  /* ---- one baby, drawn in the pose of the last milestone it has reached. 100 units tall when standing upright. */
  function cap(c, x0, y0, x1, y1, w, fill, line){ c.lineCap = 'round'; c.strokeStyle = line; c.lineWidth = w + 1.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke(); }
  /* a pose: head, hip and the ends of the limbs, in units where the floor is y = 0 and a standing baby is 100 tall */
  var POSE = {
    lie: { head: [-32, 15], hip: [8, 12], hand: [[-22, 28], [-18, 3]], foot: [[33, 21], [35, 5]], size: 0.95 },
    sit: { head: [0, 50], hip: [0, 13], hand: [[17, 24], [-15, 23]], foot: [[32, 9], [24, 12]], size: 0.95 },
    crawl: { head: [-30, 36], hip: [18, 32], hand: [[-28, 4], [-19, 6]], foot: [[26, 4], [16, 6]], size: 0.95 },
    pull: { head: [0, 82], hip: [0, 40], hand: [[16, 62], [-10, 60]], foot: [[8, 2], [-7, 2]], size: 0.95 },
    cruise: { head: [2, 82], hip: [0, 40], hand: [[20, 62], [2, 60]], foot: [[16, 3], [-10, 2]], size: 0.95 },
    stand: { head: [0, 84], hip: [0, 42], hand: [[15, 50], [-15, 50]], foot: [[6, 2], [-6, 2]], size: 0.98 },
    walk: { head: [0, 84], hip: [0, 42], hand: [[18, 56], [-18, 54]], foot: [[18, 6], [-14, 2]], size: 1 }
  };
  function tot(c, x, y, h, pose, i, t, rd){
    var P = POSE[pose] || POSE.lie, k = h / 100 * P.size, sk = SKIN[Math.floor(rnd(i, 3) * 5)], hr = HAIR[Math.floor(rnd(i, 4) * 5)], su = SUIT[Math.floor(rnd(i, 5) * 6)],
        se = hex(sk, '#5A2A12', 0.4), ed = hex(su, '#1E2A33', 0.4), swing = rd ? 0 : Math.sin(t * 2.2 + i * 1.7), bob = rd ? 0 : Math.abs(Math.sin(t * 2.2 + i * 1.7)) * (pose === 'crawl' || pose === 'walk' || pose === 'cruise' ? 1.6 : 0.6);
    var px = function(p, j){ var sx = pose === 'crawl' || pose === 'walk' || pose === 'cruise' ? swing * (j ? -5 : 5) : pose === 'sit' || pose === 'lie' ? swing * (j ? 2 : -2) : 0; return [x + (p[0] + sx) * k, y - (p[1] + (p[1] > 20 ? bob : 0)) * k]; };
    var hip = px(P.hip, 0), head = px(P.head, 0), sh = [mix(hip[0], head[0], 0.62), mix(hip[1], head[1], 0.62)];
    c.fillStyle = 'rgba(70,50,40,.16)'; c.beginPath(); c.ellipse(x, y, h * 0.16, h * 0.035, 0, 0, 7); c.fill();
    // far arm and leg, then body, then near limbs: a little depth
    cap(c, sh[0], sh[1], px(P.hand[1], 1)[0], px(P.hand[1], 1)[1], 7 * k, hex(su, '#1E2A33', 0.18), ed);
    cap(c, hip[0], hip[1], px(P.foot[1], 1)[0], px(P.foot[1], 1)[1], 9 * k, hex(su, '#1E2A33', 0.18), ed);
    cap(c, hip[0], hip[1], sh[0], sh[1], 24 * k, su, ed);
    cap(c, sh[0], sh[1], px(P.hand[0], 0)[0], px(P.hand[0], 0)[1], 7.5 * k, su, ed);
    cap(c, hip[0], hip[1], px(P.foot[0], 0)[0], px(P.foot[0], 0)[1], 9.5 * k, su, ed);
    [px(P.hand[0], 0), px(P.hand[1], 1)].forEach(function(p, j){ c.fillStyle = j ? hex(sk, '#5A2A12', 0.12) : sk; c.strokeStyle = se; c.lineWidth = 0.8; c.beginPath(); c.arc(p[0], p[1], 4.2 * k, 0, 7); c.fill(); c.stroke(); });
    // head: a quarter of the length, with hair, eyes and a cheek
    var hr0 = 15 * k; c.fillStyle = sk; c.strokeStyle = se; c.lineWidth = 1 * Math.max(0.6, k * 2);
    [[-1, 0], [1, 0]].forEach(function(e){ c.beginPath(); c.ellipse(head[0] + e[0] * hr0 * 0.96, head[1] + hr0 * 0.1, hr0 * 0.22, hr0 * 0.3, 0, 0, 7); c.fill(); c.stroke(); });
    var g = c.createRadialGradient(head[0] - hr0 * 0.3, head[1] - hr0 * 0.35, hr0 * 0.1, head[0], head[1], hr0 * 1.2); g.addColorStop(0, hex(sk, '#FFFFFF', 0.4)); g.addColorStop(0.6, sk); g.addColorStop(1, hex(sk, '#5A2A12', 0.18));
    c.beginPath(); c.ellipse(head[0], head[1], hr0, hr0 * 1.06, 0, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = se; c.stroke();
    c.save(); c.beginPath(); c.ellipse(head[0], head[1], hr0, hr0 * 1.06, 0, 0, 7); c.clip(); c.fillStyle = hr; c.globalAlpha = 0.92; c.beginPath(); c.ellipse(head[0] + (rnd(i, 6) - 0.5) * hr0 * 0.3, head[1] - hr0 * (0.72 - rnd(i, 7) * 0.3), hr0 * 1.05, hr0 * 0.72, 0, 0, 7); c.fill(); c.restore();
    if(k > 0.22){ c.fillStyle = 'rgba(226,92,80,.22)'; [[-0.52, 0.3], [0.52, 0.3]].forEach(function(e){ c.beginPath(); c.arc(head[0] + e[0] * hr0, head[1] + e[1] * hr0, hr0 * 0.22, 0, 7); c.fill(); });
      c.fillStyle = '#2A1B16'; [[-0.34, 0.02], [0.34, 0.02]].forEach(function(e){ c.beginPath(); c.arc(head[0] + e[0] * hr0, head[1] + e[1] * hr0, Math.max(0.7, hr0 * 0.12), 0, 7); c.fill(); });
      c.strokeStyle = '#8C4A3A'; c.lineWidth = Math.max(0.7, hr0 * 0.09); c.beginPath(); c.arc(head[0], head[1] + hr0 * 0.26, hr0 * 0.3, 0.35, PI - 0.35); c.stroke(); }
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var PRE = [['sit', 'Half of them sitting', 'Sitting', 5.9], ['spread', 'The widest spread', 'Spread', 9.5], ['first', 'The first walkers', 'First', 9], ['most', 'Half of them walking', 'Half', 12], ['last', 'The last walkers', 'Last', 17.6]];
    var EX = { age: 9.5 }, PRESET = '', S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { age: 9.5 }, play = 0, P0 = 0;

    var stage = el('div', 'mw-stage'), head = K.head({ purpose: 'Same age, same room, and all of them healthy', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pre = el('div', 'mw-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Five ages');
    PRE.forEach(function(p){ var b = el('button', 'mw-p', '<span class="mw-long">' + esc(p[1]) + '</span><span class="mw-short">' + esc(p[2]) + '</span>'); b.type = 'button'; b.dataset.id = p[0]; b.setAttribute('aria-label', p[1]); b.addEventListener('click', function(){ preset(p[0]); }); pre.appendChild(b); });
    var bar = el('div', 'mw-bar'), bPlay = el('button', 'mw-b is-main', ''); bPlay.type = 'button'; bar.appendChild(bPlay); bPlay.addEventListener('click', function(){ togglePlay(); });
    var row = el('div', 'mw-row'); row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'mw-scene', '<svg class="mw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="mw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What the room shows' }), why = el('div', 'mw-why'); why.appendChild(cause.el); var care = el('p', 'mw-care', 'Each bar runs from the age of the earliest 1 in 100 children to the age of the latest 1 in 100, and the white mark is the middle. ' + esc(X.CARE));
    var below = el('div', 'mw-below'); below.hidden = true; var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, care, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }
    function use(w){ T.event('developmentalpsychology-tool-use', { tool: SLUG, what: w }); }

    var kA = K.drag(layer, { key: 'dvp-mw-age', label: 'How old they all are', min: A0, max: A1, step: 0.1, value: 9.5, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.f1(v) + ' months'; }, onInput: function(v){ stop(); first(); S.st.age = v; PRESET = ''; if(Math.abs(v - 9.5) > 2) tour.did('age'); sync(); words(); wake(); } });
    function first(){ cue.hide(true); }
    function preset(id){ stop(); first(); var p = PRE.filter(function(x){ return x[0] === id; })[0]; PRESET = id; S.st.age = p[3]; kA.value(p[3]); if(K.reduced()){ V.age = p[3]; fade(); } tour.did('case'); sync(); words(); wake(); use('preset-' + id); }
    function togglePlay(){ first(); var st = S.st; if(K.reduced()){ st.age = st.age >= A1 ? A0 : Math.min(A1, st.age + 2); kA.value(st.age); V.age = st.age; PRESET = ''; fade(); sync(); words(); wake(); return; } if(play){ stop(); return; } if(st.age >= A1){ st.age = A0; V.age = A0; kA.value(A0); } play = 1; P0 = st.age; PRESET = ''; sync(); wake(); use('play'); }
    function stop(){ if(play){ play = 0; sync(); } }
    function sync(){
      var st = S.st, q = S.q; pre.hidden = !!q; if(Math.abs(kA.value() - st.age) > 0.001) kA.value(st.age);
      [].forEach.call(pre.children, function(b){ var on = b.dataset.id === PRESET; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var t = K.reduced() ? (st.age >= A1 ? 'Again' : 'Two months on') : play ? 'Pause' : 'Play'; if(bPlay.dataset.t !== t){ bPlay.dataset.t = t; bPlay.innerHTML = K.icon(play ? 'pause' : 'play') + '<span>' + t + '</span>'; bPlay.setAttribute('aria-label', t === 'Play' ? 'Play the months' : t); }
    }

    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, home = vw >= 1000 || vh <= 540 && vw >= 640 || S.q ? row : layer.el; if(bar.parentNode !== home) home.appendChild(bar); row.hidden = !!S.q;
      if(vw >= 1000){ scene.style.height = ''; return; } if(vh <= 540 && vw >= 640){ scene.style.height = clamp(vh - 150, 230, 420) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 440 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 104 : 120)), ph ? 460 : 540, ph ? 580 : 740) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, low = H < 430, g = { W: W, H: H, nar: nar, low: low, inBar: bar.parentNode === layer.el };
      g.bh = low ? 11 : nar ? 13 : 16; g.gap = low ? 4 : 6; g.lab = nar ? 96 : W < 900 ? 150 : 192;
      g.strip = X.P.length * (g.bh + g.gap) + (low ? 46 : 64); g.floor = H - g.strip; g.ay = H - (low ? 21 : 27);
      g.x0 = g.lab + (nar ? 8 : 14); g.x1 = W - (nar ? 40 : 56); g.trk = [g.x0, g.ay, g.x1, g.ay]; kA.place(g.trk);
      g.top = g.inBar ? 46 : 6;
      // the babies: a grid that fills the room
      var n = X.N, cols = clamp(Math.round(Math.sqrt(n * (W / Math.max(140, g.floor - g.top)) * 1.5)), 5, 13), rows = Math.ceil(n / cols);
      g.cols = cols; g.rows = rows; g.cw = (W - 16) / cols; g.rh = (g.floor - g.top - (low ? 16 : 26) - (g.inBar && nar ? 44 : 0)) / rows; g.babyH = Math.min(g.rh * 0.86, g.cw * 0.95);
      G = g; bg = null; sync(); paint(); if(cue.active()) cue.place();
    }
    function xa(m){ return G.x0 + (G.x1 - G.x0) * (m - A0) / (A1 - A0); }

    var raf = 0, last = 0, now0 = 0, seen = true, idle = 0;
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function wake(){ idle = 0; if(K.reduced()){ V.age = S.st.age; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ V.age = S.st.age; paint(); return; }
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016; last = t; now0 += dt; idle += dt;
      if(play){ idle = 0; P0 = Math.min(A1, P0 + dt * 1.6); V.age = P0; if(P0 >= A1) play = 0; var n = Math.round(P0 * 10) / 10; if(n !== S.st.age){ S.st.age = n; kA.value(n); words(); } if(!play) sync(); }
      else if(V.age !== S.st.age){ idle = 0; var d = S.st.age - V.age; V.age = Math.abs(d) < 0.02 ? S.st.age : V.age + d * (1 - Math.exp(-dt / 0.1)); }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function tww(c, t, px, w){ c.font = (w || 900) + ' ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, col, al, px, lo, hi){ var w = tww(c, t, px) + px * 1.3, h = px * 1.74, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, lo == null ? 3 : lo, (hi == null ? G.W - 3 : hi) - w); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); text(c, t, x0 + px * 0.65, y + 0.6, px, '#fff', 'left', 900); return [x0, x0 + w]; }
    function lin(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(q, i){ g.addColorStop(a.length > 1 ? i / (a.length - 1) : 0, q); }); return g; }

    /* the room: wall, window, a rail of low furniture to pull up on, a rug and a toy box */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, F = G.floor, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lin(c, 0, 0, 0, F, ['#FDF3E3', '#F3E4CE']); c.fillRect(0, 0, W, F);
      var wall = Math.min(G.top + (G.floor - G.top) * 0.30, G.top + (G.inBar && G.nar ? 44 : 0) + (G.low ? 14 : 22) + G.rh * 0.9 - G.babyH * 0.22); // the first row stands on the floor, never on the wall
      c.fillStyle = '#E9D3B4'; c.fillRect(0, wall - 6, W, 6);
      c.fillStyle = lin(c, 0, wall, 0, F, ['#E7C79B', '#D7B184']); c.fillRect(0, wall, W, F - wall); // floor
      c.strokeStyle = 'rgba(140,100,60,.25)'; c.lineWidth = 1; for(i = 0; i < 14; i++){ c.beginPath(); c.moveTo(W * i / 13 - 60, wall); c.lineTo(W * i / 13 + 40, F); c.stroke(); }
      c.fillStyle = 'rgba(214,170,180,.5)'; c.beginPath(); c.ellipse(W * 0.5, F - (F - wall) * 0.12, W * 0.42, (F - wall) * 0.34, 0, 0, 7); c.fill();
      // window with a sky, and a low shelf babies pull up on
      var wx = W * 0.07, ww = Math.min(W * 0.2, 150), wy = G.top + 10, wh = Math.min((wall - G.top) * 0.66, 92);
      c.fillStyle = '#BFE0F0'; c.fillRect(wx, wy, ww, wh); c.fillStyle = '#FFFFFF'; [[0.2, 0.3, 0.16], [0.6, 0.45, 0.2]].forEach(function(b){ c.beginPath(); c.ellipse(wx + b[0] * ww, wy + b[1] * wh, b[2] * ww, b[2] * ww * 0.5, 0, 0, 7); c.fill(); });
      c.fillStyle = '#9CC58A'; c.fillRect(wx, wy + wh * 0.72, ww, wh * 0.28); c.strokeStyle = '#FFFDF8'; c.lineWidth = 6; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke();
      c.fillStyle = '#C08A5E'; c.fillRect(W * 0.38, wall - 34, W * 0.5, 10); c.fillStyle = '#A9754B'; c.fillRect(W * 0.38, wall - 24, W * 0.5, 24);
      [0.42, 0.62, 0.82].forEach(function(f, j){ c.fillStyle = ['#E4736B', '#59A9C6', '#7FB069'][j]; round(c, W * f, wall - 48, 22, 14, 3); c.fill(); });
      c.fillStyle = '#FBF6EA'; c.fillRect(0, G.floor, W, G.strip); c.fillStyle = 'rgba(60,50,30,.22)'; c.fillRect(0, G.floor, W, 1.5); return v;
    }
    function playroom(c){
      var R = X.room(V.age), rd = K.reduced(), i;
      for(i = 0; i < R.who.length; i++){
        var b = R.who[i], col = i % G.cols, rw = Math.floor(i / G.cols), x = 8 + G.cw * (col + 0.5) + (rnd(i, 9) - 0.5) * G.cw * 0.12, y = G.top + (G.inBar && G.nar ? 44 : 0) + (G.low ? 14 : 22) + G.rh * (rw + 1) - G.rh * 0.1;
        tot(c, x, y, G.babyH * (0.84 + 0.16 * (rw + 1) / G.rows), b.pose, b.i, now0 + i * 0.3, rd);
      }
      var py = G.top + (G.inBar && G.nar ? 44 : 0) + (G.low ? 12 : 16); pill(c, X.f1(V.age) + ' months old', 10, py, INK, 'left', G.nar ? 12.5 : 15);
      var walk = R.counts.walk, sit = R.counts.sit;
      pill(c, walk + ' of 50 walk alone', G.W - 10, py, COL.walk, 'right', G.nar ? 12.5 : 15);
    }
    /* the windows: one bar per milestone from the 1st to the 99th percentile, with the middle marked and the count today */
    function windows(c){
      var y0 = G.floor + (G.low ? 6 : 18), st = G.bh + G.gap, R = X.room(V.age), i, px = G.nar ? 11 : 13;
      X.P.forEach(function(p, j){
        var y = y0 + j * st, a = xa(X.mo(p.days[0])), b = xa(X.mo(p.days[10])), mid = xa(X.mo(p.days[5])), col = COL[p.id], got = R.counts[p.id], part = clamp((xa(V.age) - a) / (b - a), 0, 1); // dark up to today, so the bar, the line and the white mark tell one story
        c.fillStyle = 'rgba(90,80,60,.10)'; round(c, G.x0, y, G.x1 - G.x0, G.bh, G.bh / 2); c.fill();
        c.fillStyle = hex(col, '#FFFFFF', 0.74); round(c, a, y, b - a, G.bh, G.bh / 2); c.fill();
        c.save(); c.beginPath(); if(c.roundRect) c.roundRect(a, y, b - a, G.bh, G.bh / 2); else c.rect(a, y, b - a, G.bh); c.clip(); c.fillStyle = col; c.fillRect(a, y, (b - a) * part, G.bh); c.restore();
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.beginPath(); c.moveTo(mid, y + 1); c.lineTo(mid, y + G.bh - 1); c.stroke();
        var lpx = G.low ? 10.5 : G.nar ? 11 : 13, lnm = G.nar ? p.short : p.name;
        c.font = (got ? 900 : 700) + ' ' + lpx + 'px ' + font; if(c.measureText(lnm).width > G.lab - 14) lnm = p.short;   // never clipped: the short name when the long one will not fit
        text(c, lnm, G.lab - 8, y + G.bh / 2 + 0.5, lpx, got ? hex(col, '#000000', 0.2) : '#5A5364', 'right', got ? 900 : 700);
        text(c, got + '/50', G.x1 + 6, y + G.bh / 2 + 0.5, G.low ? 10.5 : G.nar ? 11 : 12.5, got ? hex(col, '#000000', 0.2) : '#7A7488', 'left', 900);
        if(!j && !G.low && b - a > 270){ text(c, 'earliest 1 in 100', a + 2, y - 7, G.nar ? 9 : 10.5, '#6B6256', 'left', 700); text(c, 'middle', mid, y - 7, G.nar ? 9 : 10.5, '#6B6256', 'center', 700); text(c, G.nar ? 'latest 1' : 'latest 1 in 100', b - 2, y - 7, G.nar ? 9 : 10.5, '#6B6256', 'right', 700); }
      });
      var ay = G.ay, end = y0 + X.P.length * st; c.fillStyle = '#D8CDB4'; round(c, G.x0 - 5, ay - 5, G.x1 - G.x0 + 10, 10, 5); c.fill();
      var tx = xa(V.age); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx, y0 - 4); c.lineTo(tx, ay); c.stroke();
      for(i = A0 + 1; i <= A1; i += 2) text(c, String(i), xa(i), ay + (G.low ? 12 : 15), G.nar ? 10 : 11.5, '#4A4458', 'center', 800);
      text(c, G.nar ? 'months' : 'age in months', G.lab - 8, ay, G.nar ? 10.5 : 12, '#4A4458', 'right', 800);

    }
    function paint(){ if(!G) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); if(!bg) bg = drawBg(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore(); playroom(c); windows(c); }
    var onArt = function(){ paint(); };
    /* ---- words */
    function words(){
      var st = S.st, R = X.room(st.age), t = 'At ' + X.f1(st.age) + ' months, of fifty healthy babies: ' + X.P.map(function(p){ return R.counts[p.id] + ' ' + p.name.toLowerCase(); }).join(', ') + '.';
      if(!S.q){ cause.say(X.line(st.age)); t = cause.text(); }
      cv.setAttribute('aria-label', 'A playroom of fifty babies of the same age, each doing what it can, and under it a window for each milestone. ' + t); say(t);
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var dd = scene.getBoundingClientRect().top - 64; if(dd < 0) window.scrollBy({ top: dd, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [Math.max((r.left + r.width / 2 - z.left) / k, 112), (r.top - z.top) / k + 4]; }
    var cue = K.cue(layer, { key: 'dvp-mw-age', text: 'Drag the age', side: 'above', at: function(){ return at(knobEl(kA)); } });
    var tour = K.tour({ key: 'dvp-mw', label: 'Show me how', steps: [
      { id: 'age', text: 'Drag the age. Every baby in the room is that old, and they are all healthy.', target: function(){ return knobEl(kA); } },
      { id: 'case', text: 'Here is the age at which half of them walk alone. Look at the other half.', target: function(){ return pre.querySelector('[data-id="most"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ stop(); S.st = EX = { age: 9.5 }; PRESET = ''; show(EX); } tour.start(true); }
    var ref = el('div', 'mw-ref');
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        '<p class="mw-careref"><b>' + esc(X.CARE) + '</b> A check begins with a short screening test, and early help works: it does not have to wait for a name.</p>' +
        '<h3 class="ls-title-l">What a window is</h3><p>Each bar runs from the age of the earliest 1 in 100 children to the age of the latest 1 in 100, with the middle marked. The dark part is the ages already behind these babies, and the number on the right says how many of the fifty have reached it.</p>' +
        T.dataTable(['Milestone', 'Earliest 1 in 100', 'Middle', 'Latest 1 in 100'], X.P.map(function(p){ return [p.name, X.f1(X.mo(p.days[0])) + ' months', X.f1(X.mo(p.days[5])), X.f1(X.mo(p.days[10]))]; }), 'WHO windows of achievement, in months') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul><li>WHO growth reference study, “Percentiles and mean in days and months for six gross motor milestones” (who.int): eleven percentiles for each milestone, from 816 children in Ghana, India, Norway, Oman and the United States, visited every month in the first year and every two months in the second (Acta Paediatrica 2006, PubMed 16817682).</li><li>4.3 in 100 of those children never crawled on hands and knees, so two of the fifty babies here never do.</li><li>A checklist age, such as the CDC’s (revised 2022), is a different number: the age by which about three in four children can do it.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3><ul><li>Fifty invented babies stand for the published spread. Between the eleven percentiles the share is interpolated, and outside the window the study says nothing, so nothing is drawn there.</li><li>Which baby is early at one milestone and late at another is dealt, not measured; only the counts are the study’s.</li><li>A baby who skips crawling goes from sitting to pulling up, as those children did.</li><li>After an early birth, corrected age is used until about 2. This room has no early births in it.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'mw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function stOf(p){ return { age: clamp(p.at == null ? 9.5 : p.at, A0, A1) }; }
    function show(st){ stop(); S.st = st; V.age = st.age; kA.value(st.age); G = null; layout(true); words(); wake(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'mw-form'), msg = el('div', 'mw-msg'), sol = el('ol', 'mw-sol'), act = el('div', 'mw-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'mw-num', '<span class="mw-lab">' + esc(p.lab) + '</span><span class="mw-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + esc(p.unit) + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'mw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'mw-op', '<input type="radio" name="mw-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri mw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (p.type === 'share' || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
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
        if(p.goal != null){ q.st.age = p.goal; kA.value(p.goal); } // a problem that asks for an age opens away from it and goes there once it is answered
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? p.key + ' ' + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'mw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    s.add('about', el('div', 'mw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__mw = { S: S, V: V, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, age: function(v, now){ stop(); S.st.age = v; if(now) V.age = v; kA.value(v); PRESET = ''; sync(); words(); wake(); } };
  });
})();
