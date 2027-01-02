/* Water Pull Lab (generalbiology/tools/water-pull-lab.html): docs/tools-v2-water-pull-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: drying leaves pull the whole column of water up; the roots do not push it. A tree with its trunk cut open: seven threads
   of water from the soil to a leaf, one leaf pore and one root hair enlarged. The student drags the humidity of the air (main), the
   width of the pores and the height of the tree.

   V is what the picture shows. It moves toward GbiMath.waterPullLab.state(): the leaf first, then the trunk, then the root, so the
   pull is seen to travel down. Tags, threads, bubbles and the line under the picture are all read from V, never from the goal, so
   the line cannot run ahead of the picture. Drawn leaves: gbi-plant.js. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.waterPullLab, A = window.GbiPlant;
  if(!T || !X || !A) return;
  var SLUG = 'water-pull-lab', COURSE = 'generalbiology', SETOK = 'your tree does it', esc = T.esc, PI = Math.PI, rnd = A.rnd, hex = A.hex, ease = A.ease;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in both themes: violet water potential, blue water, amber the air, magenta a snapped thread
  var INK = '#1B2A33', PULL = '#6A2FA0', WAT = '#1F62A5', AIR = '#8A5200', SNAP = '#A3195B', GO = '#0B6B45';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function pick0(id){ var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; return { rh: p.rh, pore: p.pore, h: p.h, soil: p.soil, snap: p.snap, redwood: p.redwood, id: id, did: null, up: false }; }
    var EX = pick0('noon'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { br: [0, 0, 0, 0, 0, 0, 0] };

    /* ---- the stage */
    var stage = el('div', 'wu-stage'), head = K.head({ purpose: 'See what lifts water to the top of a tree', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'wu-row'), pre = el('div', 'wu-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'wu-p', '<span class="wu-long">' + p.label + '</span><span class="wu-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    row.appendChild(pre);
    var scene = el('div', 'wu-scene', '<svg class="wu-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="wu-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'wu-below'); below.hidden = true;
    var cause = K.cause({ label: 'What lifts the water' }), why = el('div', 'wu-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 700); }

    /* ---- controls on the picture */
    function knob(k, o){ var c = K.drag(layer, { key: 'gbi-wu-' + k, label: o.label, min: o.min, max: o.max, step: o.step, value: EX[k], track: [0, 0, 1, 0], quiet: k !== 'rh', chip: false, valuetext: o.vt, tag: o.tag,
      onInput: function(v){ var st = S.st; if(v === st[k]) return; first(); st.up = v > st[k]; st[k] = v; st.id = null; st.did = k; if(S.q) S.q.touched(); tour.did(k); syncPre(); said = ''; words(); run(); } }); c.el.classList.add('is-' + k); return c; }
    var kR = knob('rh', { label: 'Humidity of the air', min: 10, max: 98, step: 2, vt: function(v){ return v + ' percent humidity'; }, tag: function(v){ return (G && G.nar ? 'Air: ' + v + '% humid' : 'Air humidity: ' + v + '%'); } });
    var kP = knob('pore', { label: 'Width of the leaf pores', min: 0, max: 100, step: 10, vt: function(v){ return v ? v + ' percent open' : 'shut'; }, tag: function(v){ return v ? 'Pores ' + v + '% open' : 'Pores shut'; } });
    var kH = knob('h', { label: 'Height of the tree', min: X.H0, max: X.H1, step: 2, vt: function(v){ return v + ' meters'; }, tag: function(v){ return 'Tree: ' + v + ' m'; } });
    function first(){ cue.hide(true); }
    function syncPre(){ [].forEach.call(pre.children, function(b){ var on = EX.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function hasKnobs(){ return !S.st.pic && !(S.q && S.q.done); }
    function sync(){ var on = hasKnobs(); [kR, kP, kH].forEach(function(k){ k.hide(!on); }); if(on){ kR.value(S.st.rh); kP.value(S.st.pore); kH.value(S.st.h); } syncPre(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.st.pic){ scene.style.height = (ph ? 420 : land ? 330 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 122 : 96)), land ? 340 : ph ? 480 : 600, land ? 340 : ph ? 590 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 640, k = hasKnobs(), g = { W: W, H: H, nar: nar, k: k }; G = g; bg = null;
      if(nar){ g.gy = H - (k ? 112 : 84); g.tx = W * 0.315; g.tw = clamp(W * 0.25, 78, 112); g.top = k ? 96 : 26; g.lens = { x: W * 0.785, y: k ? 192 : 122, r: Math.min(W * 0.17, 70) }; g.rl = { x: W * 0.76, y: g.gy + (k ? 2 : 8), r: k ? 48 : 52 }; g.leaf = { x: g.tx + g.tw * 0.44, y: g.top + 52, L: W * 0.24 }; g.air = { x: W * 0.80, y: k ? 100 : 26 };
        kR.place([78, 52, W - 78, 52]); kP.place([W * 0.64, g.lens.y + g.lens.r + 50, W - 72, g.lens.y + g.lens.r + 50]); kH.place([64, H - 18, W * 0.45, H - 18], 'up'); g.cue = [78, W - 78, 70]; }
      else { g.gy = H * (k ? 0.79 : 0.83); g.tx = W * 0.335; g.tw = clamp(W * 0.125, 100, 172); g.top = H * 0.09; var r = clamp(Math.min(H * 0.225, W * 0.125), 74, 140); g.lens = { x: W * 0.665, y: H * (k ? 0.335 : 0.32), r: r }; g.rl = { x: W * 0.505, y: g.gy + (H - g.gy) * 0.14, r: clamp(H * 0.135, 54, 84) }; g.leaf = { x: g.tx + g.tw * 0.42, y: H * 0.24, L: Math.min(W * 0.165, H * 0.34) }; g.air = { x: W * 0.87, y: H * 0.43 };
        var rw = Math.min(260, W * 0.2), rx = W - rw - 92; kR.place([rx, 57, rx + rw, 57]); kP.place([g.lens.x - r * 0.75, g.lens.y + r + 52, g.lens.x + r * 0.75, g.lens.y + r + 52]); kH.place([86, H - 24, 86 + Math.min(200, W * 0.16), H - 24], 'up'); g.cue = [rx, rx + rw, 74]; }
      g.sw = g.tw * 0.76; g.s0 = g.leaf.y - g.tw * 0.24; g.s1 = g.gy + (H - g.gy) * (k ? 0.42 : 0.55); g.tube = g.sw / X.N;
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true, up = 0, BR = [], said = '', tSay = 0;
    function goal(){ var st = S.st, p = st.pic; if(!p) return st; var d = S.q && S.q.done, a = d && p.after ? p.after : p; return { rh: a.rh, pore: a.pore, h: p.h, soil: a.soil, snap: p.snap }; }
    /* V.a (at the leaf), V.b (in the trunk), V.c (in the root): the same three costs, each later than the one above it */
    function cost(g){ return { w: 0.01 * g.h, f: X.flow(g.rh, g.pore) }; }
    function cut(){ var g = goal(), c = cost(g); V.h = g.h; V.soil = g.soil; V.rh = g.rh; V.pore = g.pore; V.fa = V.fb = V.fc = c.f; V.sa = V.sb = V.sc = g.soil; read(); V.br = V.br.map(function(x, i){ return i < V.want ? 1 : 0; }); }
    function wait(){ return !!(S.st.pic && S.q && !S.q.done); }
    function read(){ var w = 0.01 * V.h, q = 0.01 * V.h; V.leaf = V.sa - w - q * V.fa; V.trunk = V.sb - 0.5 * w - 0.55 * q * V.fb; V.root = V.sc - 0.1 * q * V.fc; V.flow = V.fa; V.want = S.st.pic && S.st.pic.bub ? S.st.pic.bub : wait() ? 0 : X.broken(Math.round(V.leaf * 1000) / 1000, goal().snap); }
    function step(dt){
      var g = goal(), c = cost(g), k = function(r){ return 1 - Math.exp(-dt * r); }, to = function(n, v, r, e){ V[n] += (v - V[n]) * k(r); if(Math.abs(V[n] - v) < e) V[n] = v; };
      to('h', g.h, 6, 0.05); to('rh', g.rh, 9, 0.05); to('pore', g.pore, 9, 0.05); to('soil', g.soil, 6, 0.002); to('fa', c.f, 5, 0.001); to('fb', V.fa, 3.4, 0.001); to('fc', V.fb, 3.4, 0.001); to('sc', V.soil, 6, 0.002); to('sb', V.sc, 4, 0.002); to('sa', V.sb, 4, 0.002); read();
      V.br = V.br.map(function(x, i){ var on = i < V.want; if(on && x === 0) BR.push({ i: i, t: 0 }); return clamp(x + (on ? dt / 0.35 : -dt / 0.8), 0, 1); }); BR = BR.filter(function(b){ b.t += dt / 0.7; return b.t < 1; });
      if(S.st.pic && !(S.q && S.q.done)) return; up += dt * V.fa * (G && G.nar ? 34 : 52);
    }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ if(K.reduced()){ cut(); BR = []; paint(); words(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt; step(dt); if(t - tSay > 110){ tSay = t; words(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function preset(id){ first(); var was = EX.redwood; EX = pick0(id); S.st = EX; tour.did('preset-' + id); if(was !== EX.redwood || EX.soil < -1 || V.soil < -1){ bg = null; if(!K.reduced()) fade(); } sync(); said = ''; run(); if(K.reduced()) fade(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function show(st){ S.st = st; BR = []; up = 0; V.br = V.br.map(function(){ return 0; }); cut(); G = null; bg = null; said = ''; layout(true); words(); run(); }
    function stOf(p){ return p.type === 'set' ? { rh: p.start.rh, pore: p.start.pore, h: p.start.h, soil: p.soil, snap: p.snap, id: null, did: null } : { pic: p.pic, redwood: /redwood/.test(p.text), con: /-fir|spruce/i.test(p.text) && p.id !== 'which' }; }
    function setVal(){ return { rh: S.st.rh, pore: S.st.pore, h: S.st.h }; }
    function setWay(p){ S.st.rh = p.way[0]; S.st.pore = p.way[1]; S.st.h = p.way[2]; }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px, ink){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return w; }
    function card(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(8,16,24,.4)'; c.shadowBlur = 13 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lg(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(v, i){ g.addColorStop(i / (a.length - 1), v); }); return g; }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.08, x, y, r); g.addColorStop(0, hex(col, '#FFFFFF', 0.78)); g.addColorStop(0.45, col); g.addColorStop(1, hex(col, '#0A1420', 0.42)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var MO = {}; function bmp(k, S0, fn){ k += dpr; if(MO[k]) return MO[k]; var o = document.createElement('canvas'), c = o.getContext('2d'); o.width = o.height = Math.ceil(S0 * dpr); c.scale(dpr, dpr); c.translate(S0 / 2, S0 / 2); fn(c); o.s = S0; return (MO[k] = o); }
    function put(c, o, x, y, rot, al, z){ c.save(); if(al != null) c.globalAlpha *= al; c.translate(x, y); c.rotate(rot || 0); if(z) c.scale(z, z); c.drawImage(o, -o.s / 2, -o.s / 2, o.s, o.s); c.restore(); }
    function sucrose(r){ return bmp('s' + r, r * 5, function(c){ [[-r * 0.86, 6], [r * 0.95, 5]].forEach(function(q){ c.beginPath(); for(var i = 0; i < q[1]; i++){ var a = i * 2 * PI / q[1] + (q[1] === 6 ? PI / 6 : -PI / 2); c[i ? 'lineTo' : 'moveTo'](q[0] + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); } c.closePath(); c.fillStyle = lg(c, 0, -r, 0, r, ['#FFF0A8', '#FFC22E', '#E39A00']); c.fill(); c.lineWidth = Math.max(1, r * 0.22); c.strokeStyle = '#8A5A00'; c.lineJoin = 'round'; c.stroke(); }); }); }
    function water(r){ return bmp('w' + r, r * 5, function(c){ c.fillStyle = '#F4FAFF'; c.strokeStyle = 'rgba(31,98,165,.55)'; c.lineWidth = 0.7; [-1, 1].forEach(function(d){ c.beginPath(); c.arc(d * r * 0.78, r * 0.62, r * 0.55, 0, 7); c.fill(); c.stroke(); }); ball(c, 0, 0, r, '#4F9FE0'); }); }
    function arrow(c, x0, y0, x1, y1, th, col){ var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = th * 1.1 + 7; c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.moveTo(0, -th / 2); c.lineTo(L - hd, -th / 2); c.lineTo(L - hd, -th / 2 - 6); c.lineTo(L, 0); c.lineTo(L - hd, th / 2 + 6); c.lineTo(L - hd, th / 2); c.lineTo(0, th / 2); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
    function isDry(){ return (S.st.pic ? S.st.pic.soil : S.st.soil) < -1; }
    function isNight(){ return !!(S.st.pic && S.st.pic.night); }

    /* behind it all: sky, far woods, soil, the tree and its crown. Drawn once per case */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, gy = G.gy, i, x, y, dry = isDry(), ni = isNight(), red = S.st.redwood; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lg(c, 0, 0, 0, gy, ni ? ['#16264A', '#2B4470', '#4A6A8C'] : dry ? ['#E9C284', '#F2DDB0', '#EFE2BE'] : red ? ['#9CC6DA', '#C9DFE2', '#DDE9DC'] : ['#86C6EA', '#C3E4EE', '#E4F1D6']); c.fillRect(0, 0, W, H);
      if(ni){ for(i = 0; i < 60; i++){ c.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * rnd(i, 3)) + ')'; c.beginPath(); c.arc(rnd(i, 1) * W, rnd(i, 2) * gy * 0.7, 0.6 + rnd(i, 4), 0, 7); c.fill(); } c.fillStyle = '#F6F1D8'; c.beginPath(); c.arc(W * 0.93, H * 0.12, 17, 0, 7); c.fill(); c.fillStyle = '#20365F'; c.beginPath(); c.arc(W * 0.93 - 8, H * 0.12 - 4, 15, 0, 7); c.fill(); }
      else { var sx = W * 0.95, sy = H * 0.2, sg = c.createRadialGradient(sx, sy, 4, sx, sy, H * 0.7); sg.addColorStop(0, 'rgba(255,246,196,.95)'); sg.addColorStop(0.10, 'rgba(255,240,170,.55)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H); }
      [[0.34, 0.16, ni ? '#2A4562' : dry ? '#D8C48E' : '#B3D3B4'], [0.20, 0.10, ni ? '#213A50' : dry ? '#C2AB6C' : '#8FBE86']].forEach(function(q, j){ c.beginPath(); c.moveTo(0, gy); for(x = 0; x <= W + 14; x += 12) c.lineTo(x, gy - H * q[0] * 0.55 - Math.sin(x * 0.006 + j * 2 + 1) * H * q[1] * 0.4 - Math.sin(x * 0.017 + j) * H * 0.012); c.lineTo(W, gy); c.closePath(); c.fillStyle = q[2]; c.fill(); });
      for(i = 0; i < W / 26; i++){ x = i * 26 + rnd(i, 8) * 18; y = gy - 3; var th = H * (0.09 + 0.09 * rnd(i, 9)), col = ni ? '#1B3342' : dry ? ['#A79A54', '#8F8A4B', '#B9A65E'][i % 3] : ['#4E8F56', '#5FA05E', '#3F7F4E'][i % 3]; c.fillStyle = ni ? '#152736' : '#6B5138'; c.fillRect(x - 1.2, y - th * 0.3, 2.4, th * 0.3); c.fillStyle = col; if(i % 2){ c.beginPath(); c.moveTo(x, y - th); c.lineTo(x + th * 0.24, y - th * 0.16); c.lineTo(x - th * 0.24, y - th * 0.16); c.closePath(); c.fill(); } else { [[0, 0.72, 0.24], [-0.16, 0.5, 0.2], [0.17, 0.48, 0.2]].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * th, y - q[1] * th, q[2] * th, 0, 7); c.fill(); }); } }
      // the soil, lighter and cracked when it is dry
      c.fillStyle = lg(c, 0, gy, 0, H, ni ? ['#4A3422', '#33231A'] : dry ? ['#C49A63', '#A87B48', '#8A5F34'] : ['#7A5231', '#5C3B21', '#432A17']); c.beginPath(); c.moveTo(0, gy + 4); for(x = 0; x <= W + 14; x += 14) c.lineTo(x, gy + Math.sin(x * 0.03) * 2.5); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      for(i = 0; i < 130; i++){ x = rnd(i, 1) * W; y = gy + 9 + rnd(i, 2) * (H - gy); c.fillStyle = i % 3 ? 'rgba(30,16,6,.25)' : 'rgba(255,230,190,.20)'; c.beginPath(); c.ellipse(x, y, 1.5 + rnd(i, 3) * 4, 1 + rnd(i, 4) * 2, 0, 0, 7); c.fill(); }
      if(dry){ c.strokeStyle = 'rgba(70,40,14,.6)'; c.lineWidth = 1.6; for(i = 0; i < 17; i++){ x = W * (i + rnd(i, 7)) / 17; c.beginPath(); c.moveTo(x, gy + 1); c.lineTo(x + (rnd(i, 8) - 0.5) * 22, gy + 14); c.lineTo(x + (rnd(i, 9) - 0.5) * 34, gy + 28); c.stroke(); } }
      else { c.lineCap = 'round'; for(i = 0; i < W / 8; i++){ x = i * 8 + rnd(i, 5) * 8; c.strokeStyle = ni ? '#2F5240' : ['#5E9A47', '#79B457', '#4C8440'][i % 3]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, gy + 3); c.quadraticCurveTo(x + 1, gy - 5, x + (rnd(i, 6) - 0.5) * 11, gy - 8 - rnd(i, 7) * 8); c.stroke(); } }
      treeOf(c, red, dry, ni); return v;
    }
    function treeOf(c, red, dry, ni){
      var W = G.W, H = G.H, gy = G.gy, x = G.tx, w = G.tw, i, y0 = G.top - 6, bark = red ? ['#5E2F1E', '#A65F42', '#7A3D28'] : ['#4C3726', '#93704E', '#5E4630'], con = red || S.st.con, lf = dry ? 0.62 : 1, wing = G.nar ? w * 1.15 : Math.min(W * 0.2, w * 1.9);
      function clump(cx0, cy0, R, sd, n){ for(var j = 0; j < n; j++){ var a = rnd(j, sd) * 2 * PI, d = Math.sqrt(rnd(j, sd + 1)) * R, px = cx0 + Math.cos(a) * d * 1.35, py = cy0 + Math.sin(a) * d * 0.7, L = R * (0.34 + 0.2 * rnd(j, sd + 2)); c.save(); c.translate(px, py); c.rotate(con ? PI * 0.5 + (rnd(j, sd + 3) - 0.5) * 1.1 : rnd(j, sd + 3) * 2 * PI); if(con) spray(c, L * 1.25, 0.55 + 0.4 * rnd(j, sd + 4)); else A.leaf(c, L, { green: lf * (0.86 + 0.14 * rnd(j, sd + 5)), lit: 0.25 + 0.75 * rnd(j, sd + 4) * (py < cy0 ? 1 : 0.6), w: 0.62 }); c.restore(); } }
      // roots in the soil
      c.lineCap = 'round'; [[-1, 1.5], [1, 1.5], [-1, 0.8], [1, 0.8], [-1, 0.3], [1, 0.35]].forEach(function(q, k){ var L = w * (0.9 + q[1] * 0.75), dy = (H - gy) * (0.95 - q[1] * 0.38); for(var j = 0; j < 14; j++){ var u = j / 14, u2 = (j + 1) / 14, f = function(u){ return [x + q[0] * (w * 0.28 + L * u), gy + 10 + dy * Math.pow(u, 0.72) + Math.sin(u * 7 + k) * 4]; }, a = f(u), b = f(u2); c.strokeStyle = bark[1]; c.lineWidth = Math.max(1.4, w * 0.17 * (1 - u) * (0.7 + 0.3 * q[1])); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } });
      // branches and the crown behind the trunk
      [[-1, 0.30, 1], [-1, 0.14, 0.9], [-1, 0.46, 0.62], [1, 0.47, 0.4]].forEach(function(q){ var y = H * q[1] + 26; c.strokeStyle = bark[2]; c.lineWidth = w * 0.13; c.beginPath(); c.moveTo(x, y + 20); c.quadraticCurveTo(x + q[0] * wing * 0.5, y + 6, x + q[0] * wing * q[2], y - 16); c.stroke(); });
      var R = G.nar ? w * 0.42 : w * 0.52; [[-1.05, 0.06, 1.1], [-0.72, 0.22, 1.15], [-1.12, 0.30, 0.85], [-0.62, 0.42, 0.66], [0.62, 0.04, 1.0], [0.42, 0.50, 0.5], [0, 0.02, 1.2]].forEach(function(q, k){ clump(x + q[0] * wing, H * q[1], R * q[2], k * 11 + 2, con ? 26 : 34); });
      // the trunk, flared at the ground, with bark
      function shape(){ c.beginPath(); c.moveTo(x - w * 0.86, gy + 16); c.bezierCurveTo(x - w * 0.52, gy - 10, x - w * 0.54, gy - H * 0.18, x - w * 0.5, H * 0.3); c.lineTo(x - w * 0.42, y0); c.lineTo(x + w * 0.42, y0); c.lineTo(x + w * 0.5, H * 0.3); c.bezierCurveTo(x + w * 0.54, gy - H * 0.18, x + w * 0.52, gy - 10, x + w * 0.86, gy + 16); c.lineTo(x + w * 0.46, G.s1 + 16); c.quadraticCurveTo(x, G.s1 + 34, x - w * 0.46, G.s1 + 16); c.closePath(); }
      c.save(); c.shadowColor = 'rgba(8,16,10,.45)'; c.shadowBlur = 14 * dpr; c.shadowOffsetX = 3 * dpr; shape(); c.fillStyle = lg(c, x - w * 0.6, 0, x + w * 0.6, 0, bark); c.fill(); c.restore(); c.save(); shape(); c.clip(); for(i = 0; i < 90; i++){ var bx = x + (rnd(i, 11) - 0.5) * w * 1.5, by = rnd(i, 12) * (gy + 20), bl = 14 + rnd(i, 13) * 34; c.strokeStyle = i % 2 ? 'rgba(20,10,4,.38)' : 'rgba(255,220,180,.18)'; c.lineWidth = 1 + rnd(i, 14) * 2; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + (rnd(i, 15) - 0.5) * 7, by + bl / 2, bx + (rnd(i, 16) - 0.5) * 5, by + bl); c.stroke(); } c.restore();
      // clumps in front of the upper trunk hide where the cut begins
      clump(x - w * 0.40, G.s0 - R * 0.55, R * 0.6, 97, con ? 16 : 22); clump(x + w * 0.34, G.s0 - R * 0.72, R * 0.6, 131, con ? 16 : 22); clump(x, G.s0 - R * 0.95, R * 0.8, 151, con ? 22 : 34);
      if(ni){ c.fillStyle = 'rgba(10,22,52,.34)'; c.fillRect(0, 0, W, gy); }
      // the cut: pale wood with a bark edge
      var sw = G.sw, s0 = G.s0, s1 = G.s1; c.save(); round(c, x - sw / 2 - 6, s0 - 6, sw + 12, s1 - s0 + 12, 12); c.fillStyle = bark[0]; c.fill(); round(c, x - sw / 2 - 2, s0 - 2, sw + 4, s1 - s0 + 4, 9); c.fillStyle = lg(c, x - sw / 2, 0, x + sw / 2, 0, ['#E7CFA6', '#F6E6C6', '#E3C79B']); c.fill(); c.clip(); for(i = 0; i < 40; i++){ c.strokeStyle = 'rgba(160,112,60,.22)'; c.lineWidth = 1; bx = x - sw / 2 + rnd(i, 21) * sw; c.beginPath(); c.moveTo(bx, s0); c.lineTo(bx + (rnd(i, 22) - 0.5) * 4, s1); c.stroke(); } c.restore();
    }
    function spray(c, L, lit){ var i, n = 9; c.lineCap = 'round'; c.strokeStyle = '#6B5A35'; c.lineWidth = Math.max(1, L * 0.035); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.9, 0); c.stroke(); for(i = 0; i < n; i++) [-1, 1].forEach(function(d){ c.save(); c.translate(L * (0.08 + 0.85 * i / n), 0); c.rotate(d * 0.85); A.leaf(c, L * 0.30 * (1 - 0.45 * i / n), { green: 0.96, lit: lit, w: 0.24 }); c.restore(); }); }

    /* a small cabin and a person, for scale: they shrink as the tree grows taller */
    function scaleOf(c){
      if(S.st.pic && S.st.pic.noh) return; var m = (G.gy - G.top) / V.h, gy = G.gy + 2, x = G.nar ? 12 : G.W * 0.055, i, st = V.h > 70 ? 20 : V.h > 30 ? 10 : 5, px = G.nar ? 10.5 : 13, hx = G.nar ? 0 : G.W * 0.145; c.save();
      if(!G.nar){ var hw = 7 * m, hh = 3.2 * m, rf = 2.6 * m; if(hw < 210){ c.fillStyle = lg(c, hx, 0, hx + hw, 0, ['#B07A4A', '#8C5A32']); c.fillRect(hx - hw / 2, gy - hh, hw, hh); c.strokeStyle = 'rgba(60,30,10,.45)'; c.lineWidth = Math.max(0.5, m * 0.04); for(i = 1; i < 6; i++){ c.beginPath(); c.moveTo(hx - hw / 2, gy - hh * i / 6); c.lineTo(hx + hw / 2, gy - hh * i / 6); c.stroke(); } c.beginPath(); c.moveTo(hx - hw * 0.6, gy - hh); c.lineTo(hx, gy - hh - rf); c.lineTo(hx + hw * 0.6, gy - hh); c.closePath(); c.fillStyle = '#7B3B2C'; c.fill(); c.fillStyle = '#5A351C'; c.fillRect(hx - 0.5 * m, gy - 2.1 * m, 1 * m, 2.1 * m); c.fillStyle = '#FFE9A8'; c.fillRect(hx + 1.6 * m, gy - 2.1 * m, 1.1 * m, 0.9 * m); } }
      var p = 1.7 * m, q = G.nar ? 34 : hx + Math.min(5.2 * m, G.W * 0.085); c.fillStyle = '#C6452F'; round(c, q - p * 0.13, gy - p * 0.80, p * 0.26, p * 0.42, p * 0.08); c.fill(); c.fillStyle = '#2C405E'; c.fillRect(q - p * 0.11, gy - p * 0.42, p * 0.09, p * 0.42); c.fillRect(q + p * 0.02, gy - p * 0.42, p * 0.09, p * 0.42); c.fillStyle = '#B9805A'; c.beginPath(); c.arc(q, gy - p * 0.89, p * 0.1, 0, 7); c.fill();
      // the ruler
      c.fillStyle = 'rgba(255,252,241,.92)'; round(c, x - 3, G.top - 8, G.nar ? 7 : 9, G.gy - G.top + 10, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); for(i = 0; i <= V.h + 0.01; i += st){ var y = G.gy - i * m; c.lineWidth = 1.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + (G.nar ? 4 : 6), y); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.font = '800 ' + px + 'px ' + font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.strokeText(i + (i === 0 ? ' m' : ''), x + (G.nar ? 8 : 12), y); c.fillStyle = INK; c.fillText(i + (i === 0 ? ' m' : ''), x + (G.nar ? 8 : 12), y); } c.restore();
    }

    /* the pull at a height, between the tags: 0 at the soil, 1 at the leaf */
    function psi(u){ return u < 0.12 ? mix(V.soil, V.root, u / 0.12) : u < 0.55 ? mix(V.root, V.trunk, (u - 0.12) / 0.43) : mix(V.trunk, V.leaf, (u - 0.55) / 0.45); }
    function gapAt(i){ return 0.70 + 0.22 * rnd(i, 71); } // where a thread snaps: high up, where the pull is strongest
    var ORDER = [3, 5, 1, 6, 0, 4, 2];
    function threads(c){
      var n = X.N, tw = G.tube, x0 = G.tx - G.sw / 2, s0 = G.s0, s1 = G.s1, L = s1 - s0, i, j, t = K.reduced() ? 0 : clock, r = G.nar ? 2.6 : clamp(tw * 0.2, 3, 4.2);
      for(i = 0; i < n; i++){
        var x = x0 + tw * (i + 0.5), bk = V.br[ORDER.indexOf(i)], gp = gapAt(i), gh = 0.085 * ease(bk), Y = function(u){ return s1 - u * L; }, tr = (!K.reduced() && bk < 0.02) ? 0.5 * Math.max(0, -V.leaf - 0.75 * -goal().snap) * Math.sin(t * 40 + i) : 0;
        // the tube: walls thick with lignin, pits between neighbors
        c.fillStyle = 'rgba(255,253,246,.95)'; c.fillRect(x - tw * 0.41, s0, tw * 0.82, L); c.strokeStyle = 'rgba(150,104,62,.38)'; c.lineWidth = 1.4; for(j = 0; j < L / 11; j++){ var y = s0 + j * 11 + (i % 2 ? 5 : 0); c.beginPath(); c.moveTo(x - tw * 0.41, y); c.quadraticCurveTo(x, y + 4.5, x + tw * 0.41, y); c.stroke(); }
        // the thread, thinner where the pull is stronger
        var wd = function(u){ return tw * clamp(0.36 - 0.075 * -psi(u), 0.10, 0.38); }, part = function(a, b, dead){ var m = 22, q; if(b - a < 0.01) return; c.beginPath(); for(q = 0; q <= m; q++){ var u = mix(a, b, q / m); c.lineTo(x - wd(u) * (dead && (q === 0 || q === m) ? 0.7 : 1) + tr, Y(u)); } for(q = m; q >= 0; q--){ u = mix(a, b, q / m); c.lineTo(x + wd(u) * (dead && (q === 0 || q === m) ? 0.7 : 1) + tr, Y(u)); } c.closePath(); c.fillStyle = dead ? lg(c, x - tw * 0.4, 0, x + tw * 0.4, 0, ['#B9C6CF', '#E3EBEF', '#A9B8C2']) : lg(c, x - tw * 0.4, 0, x + tw * 0.4, 0, ['#4E9CDA', '#A9D8F7', '#3E86C6']); c.fill(); c.lineWidth = 1; c.strokeStyle = dead ? '#8496A2' : '#2B6CA8'; c.stroke(); };
        if(bk < 0.02) part(0, 1, false); else { part(0, gp - gh, bk > 0.5); part(gp + gh, 1, bk > 0.5); }
        // molecules, holding on to each other
        if(bk < 0.5){ var gap = clamp((G.nar ? 15 : 19) + 3 * -V.leaf, 15, 30), nm = Math.ceil(L / gap) + 1, o = (up % gap); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(x + tr, s0 + 3); c.lineTo(x + tr, s1 - 3); c.stroke(); c.setLineDash([]); for(j = 0; j < nm; j++){ y = s1 + gap - o - j * gap + rnd(i, 5) * gap; if(y < s0 + 3 || y > s1 - 2) continue; put(c, water(r), x + tr + Math.sin(j * 2.1 + i) * tw * 0.05, y, (j * 1.7 + i) % 6.28 + Math.sin(t * 1.3 + j) * 0.25, clamp((y - s0) / 12, 0, 1) * clamp((s1 - y) / 10, 0, 1)); } }
        else { c.save(); y = Y(gp); var bh = gh * L * 0.9, bw = tw * 0.36; c.beginPath(); c.ellipse(x, y, bw, Math.max(4, bh), 0, 0, 7); var g = c.createRadialGradient(x - bw * 0.3, y - bh * 0.4, 1, x, y, bh); g.addColorStop(0, '#fff'); g.addColorStop(1, '#F6DCE8'); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = SNAP; c.stroke(); c.restore(); }
        c.strokeStyle = '#8A5E36'; c.lineWidth = Math.max(1.6, tw * 0.12); [-1, 1].forEach(function(d){ c.beginPath(); c.moveTo(x + d * tw * 0.45, s0); c.lineTo(x + d * tw * 0.45, s1); c.stroke(); });
      }
      BR.forEach(function(b){ var i = ORDER[b.i], x = x0 + tw * (i + 0.5), y = s1 - gapAt(i) * L; c.strokeStyle = 'rgba(163,25,91,' + (1 - b.t) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 6 + 30 * ease(b.t), 0, 7); c.stroke(); });
    }
    /* from the trunk through the twig to one leaf */
    function twig(c){
      var f = G.leaf, t = K.reduced() ? 0.6 : clock, a = -0.20 + Math.sin(t * 0.9) * 0.014, x1 = f.x + f.L * 0.35, y1 = f.y - 4, i, red = S.st.redwood, wl = !wait() && V.want > 3; c.save(); c.lineCap = 'round'; c.strokeStyle = red ? '#7A3D28' : '#5E4630'; c.lineWidth = G.tw * 0.15; c.beginPath(); c.moveTo(f.x - G.tw * 0.1, f.y + 10); c.quadraticCurveTo(f.x + f.L * 0.14, f.y + 8, x1, y1); c.stroke(); c.strokeStyle = '#8FC6EE'; c.lineWidth = G.tw * 0.055; c.stroke();
      c.translate(x1, y1); c.rotate(a + (wl ? 0.35 : 0)); if(red || S.st.con) spray(c, f.L * 1.05, 0.9); else A.leaf(c, f.L * 0.98, { green: wl ? 0.55 : 1, lit: 0.95, w: 0.6 }); c.restore();
      var n = 5; for(i = 0; i < n; i++){ var u = ((up / 90 + i / n) % 1), px = u < 0.4 ? mix(f.x, x1, u / 0.4) : x1 + Math.cos(a) * f.L * 0.85 * (u - 0.4) / 0.6, py = u < 0.4 ? f.y + 9 - 13 * Math.pow(u / 0.4, 2) : y1 + Math.sin(a) * f.L * 0.85 * (u - 0.4) / 0.6; put(c, water(G.nar ? 2.4 : 3.2), px, py, i, clamp(u * 8, 0, 1) * clamp((1 - u) * 8, 0, 1)); }
    }
    function lens(c, L, fx, fy, fn){ // a magnifier, with its cone from the place it enlarges
      var a = Math.atan2(L.y - fy, L.x - fx), d = Math.hypot(L.x - fx, L.y - fy), b = Math.asin(clamp(L.r / d, 0, 0.99)), k = Math.sqrt(Math.max(0, d * d - L.r * L.r)); c.save(); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a - b) * k, fy + Math.sin(a - b) * k); c.lineTo(fx + Math.cos(a + b) * k, fy + Math.sin(a + b) * k); c.closePath(); c.fillStyle = 'rgba(255,252,241,.42)'; c.fill(); c.beginPath(); c.arc(fx, fy, 6, 0, 7); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.shadowColor = 'rgba(8,16,24,.5)'; c.shadowBlur = 16 * dpr; c.shadowOffsetY = 4 * dpr; c.beginPath(); c.arc(L.x, L.y, L.r + 5, 0, 7); c.fillStyle = '#FFFCF1'; c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.arc(L.x, L.y, L.r, 0, 7); c.clip(); c.translate(L.x, L.y); fn(L.r); c.restore(); c.beginPath(); c.arc(L.x, L.y, L.r + 1, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(40,52,60,.55)'; c.stroke();
    }
    function poreArt(c, r){ // the underside of a leaf: jigsaw cells, two guard cells, the pore
      var i, j, o = V.pore / 100, dry = V.want > 3 && !wait(); c.fillStyle = '#A9CF86'; c.fillRect(-r, -r, 2 * r, 2 * r); var q = r * 0.42; for(j = -3; j <= 3; j++) for(i = -3; i <= 3; i++){ var x = i * q + (j % 2 ? q / 2 : 0) + (rnd(i + 9, j) - 0.5) * q * 0.3, y = j * q * 0.86 + (rnd(i, j + 9) - 0.5) * q * 0.3; c.beginPath(); for(var k = 0; k <= 22; k++){ var a = k / 22 * 2 * PI, R = q * (0.53 + 0.075 * Math.sin(a * 6 + i * 2 + j)); c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R * 0.95); } c.closePath(); c.fillStyle = ['#C3E2A0', '#B7DA93', '#CDE8AD'][(i * i + j * 2 + 99) % 3]; c.fill(); c.lineWidth = Math.max(1.2, r * 0.02); c.strokeStyle = '#6F9E50'; c.stroke(); }
      var h = r * 0.60, g = r * 0.05 + o * r * 0.20, th = r * (0.25 + 0.03 * o); // half height, half pore, thickness of a guard cell
      c.beginPath(); c.moveTo(0, -h * 0.72); c.quadraticCurveTo(g * 2, 0, 0, h * 0.72); c.quadraticCurveTo(-g * 2, 0, 0, -h * 0.72); c.closePath(); c.fillStyle = lg(c, 0, -h, 0, h, ['#0E2B1A', '#1E4A2C', '#0E2B1A']); c.fill();
      [-1, 1].forEach(function(d){ var e = o < 0.02 ? r * 0.008 : g; c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(d * (e + th) * 1.5, -h * 0.92, d * (e + th) * 1.5, h * 0.92, 0, h); c.lineTo(0, h * 0.72); c.quadraticCurveTo(d * e * 2, 0, 0, -h * 0.72); c.closePath(); c.fillStyle = lg(c, 0, 0, d * (g + th) * 1.3, 0, ['#5FA548', '#8FCB6A', '#4D8E3A']); c.fill(); c.lineWidth = Math.max(1.4, r * 0.022); c.strokeStyle = '#2F6528'; c.stroke(); for(i = 0; i < 7; i++){ var v = (i + 0.5) / 7 * 2 - 1, ex = d * (e * (1 - v * v) + th * (0.42 + 0.2 * (i % 2)) * (1 - 0.55 * v * v)); c.beginPath(); c.ellipse(ex, v * h * 0.8, r * 0.036, r * 0.026, v, 0, 7); c.fillStyle = '#1F6B2A'; c.fill(); } });
    }
    function vapor(c){ // water leaves through the pore and spreads into the air
      var L = G.lens, f = wait() ? 0 : V.fa, n = Math.round(clamp(f * 16, f > 0.004 ? 1 : 0, 26)), i, t = K.reduced() ? 2.2 : clock; for(i = 0; i < n; i++){ var u = (t * (0.16 + 0.05 * rnd(i, 61)) + rnd(i, 62)) % 1, e = u, a = -0.55 + rnd(i, 63) * 1.0, R = L.r * (0.05 + 2.1 * e); put(c, water(G.nar ? 3 : 4.2), L.x + Math.cos(a) * R * (G.nar ? 0.8 : 1.05), L.y + Math.sin(a) * R - e * e * L.r * 0.45 + Math.sin(t * 2 + i) * 3, i + t, clamp(u * 7, 0, 1) * clamp((1 - u) * 3, 0, 1)); }
    }
    function rootArt(c, r){ // one root hair between grains of soil, each grain with its film of water
      var i, wet = clamp(1 + V.soil / 1.8, 0.12, 1), t = K.reduced() ? 1 : clock, f = wait() ? 0 : V.fc; c.fillStyle = isDry() ? '#C9A778' : '#8A6440'; c.fillRect(-r, -r, 2 * r, 2 * r);
      [[0.55, -0.55, 0.36], [0.78, 0.12, 0.30], [0.30, 0.66, 0.34], [-0.10, -0.74, 0.28], [0.95, 0.72, 0.3], [0.98, -0.25, 0.2], [-0.35, 0.86, 0.22]].forEach(function(q, k){ c.beginPath(); c.arc(q[0] * r, q[1] * r, q[2] * r + r * 0.085 * wet, 0, 7); c.fillStyle = 'rgba(120,190,236,' + (0.35 + 0.6 * wet) + ')'; c.fill(); ball(c, q[0] * r, q[1] * r, q[2] * r, ['#A9835A', '#8E6B48', '#B99468'][k % 3]); });
      c.fillStyle = '#F3E6C4'; c.fillRect(-r, -r, r * 0.42, 2 * r); for(i = -2; i < 3; i++){ c.strokeStyle = '#B79A5E'; c.lineWidth = Math.max(1, r * 0.03); c.beginPath(); c.moveTo(-r, i * r * 0.46 + r * 0.24); c.lineTo(-r * 0.58, i * r * 0.46 + r * 0.24); c.stroke(); } c.beginPath(); c.moveTo(-r * 0.58, -r); c.lineTo(-r * 0.58, -r * 0.2); c.bezierCurveTo(-r * 0.2, -r * 0.13, r * 0.1, -r * 0.2, r * 0.42, -r * 0.05); c.quadraticCurveTo(r * 0.56, r * 0.07, r * 0.40, r * 0.13); c.bezierCurveTo(0, r * 0.05, -r * 0.2, r * 0.2, -r * 0.58, r * 0.22); c.lineTo(-r * 0.58, r); c.lineTo(-r, r); c.lineTo(-r, -r); c.closePath(); c.fillStyle = 'rgba(246,234,204,.96)'; c.fill(); c.strokeStyle = '#B79A5E'; c.stroke();
      var n = 6; for(i = 0; i < n; i++){ var u = ((f > 0.004 ? up / 140 : 0) + i / n) % 1, a = i % 2 ? 1 : -1, x, y; if(u < 0.4){ x = mix(r * 0.62, r * 0.25, u / 0.4); y = mix(a * r * 0.34, r * 0.03, ease(u / 0.4)); } else { x = mix(r * 0.25, -r * 0.95, (u - 0.4) / 0.6); y = r * 0.02; } put(c, water(G.nar ? 3 : 4), x, y, i + t * 0.4, clamp(u * 7, 0, 1) * clamp((1 - u) * 7, 0, 1) * (i / n < wet + 0.2 ? 1 : 0)); }
    }
    /* mist when the air is humid, a warm shimmer when it is dry */
    function mist(c){ var h = clamp((V.rh - 55) / 43, 0, 1), i, t = K.reduced() ? 0 : clock; if(isNight() || h < 0.02) return; for(i = 0; i < 9; i++){ var x = ((rnd(i, 81) * 1.3 + t * 0.006 * (1 + rnd(i, 82))) % 1.3 - 0.15) * G.W, y = G.gy * (0.42 + 0.55 * rnd(i, 83)), R = G.H * (0.16 + 0.12 * rnd(i, 84)), g = c.createRadialGradient(x, y, 0, x, y, R * 2.1); g.addColorStop(0, 'rgba(245,250,252,' + 0.46 * h + ')'); g.addColorStop(1, 'rgba(245,250,252,0)'); c.save(); c.translate(0, y * 0.62); c.scale(1, 0.38); c.fillStyle = g; c.fillRect(x - R * 2.1, y - R * 2.1, R * 4.2, R * 4.2); c.restore(); } }

    /* the Ψ tags: name and number, where the water is */
    function spot(k){ var L = G.s1 - G.s0, y = { trunk: G.s1 - (G.nar ? 0.33 : 0.55) * L, root: G.gy + (G.nar ? 12 : 10) }; if(G.nar) return { soil: [G.rl.x, G.rl.y + G.rl.r + 4, 'center'], root: [G.tx, G.gy + 8, 'center'], trunk: [G.tx + G.sw * 0.5 + 9, y.trunk, 'left'], leaf: [G.leaf.x + G.leaf.L * 0.2, G.leaf.y + 38, 'left'], air: [G.air.x, G.air.y, 'center'] }[k]; return { soil: [G.rl.x + G.rl.r + 12, G.rl.y + (G.k ? 18 : 10), 'left'], root: [G.tx - G.sw * 0.5 - 14, G.gy - 6, 'right'], trunk: [G.tx - G.sw * 0.5 - 14, y.trunk, 'right'], leaf: [G.leaf.x + G.leaf.L * 0.62, G.leaf.y + G.leaf.L * 0.30 + 12, 'center'], air: [G.air.x, G.air.y, 'center'] }[k]; }
    function val(k){ var p = S.st.pic, d = S.q && S.q.done; if(!p) return k === 'air' ? X.air(V.rh) : V[k]; if(d && p.full[k] != null) return p.full[k]; return p.tags[k]; }
    var NAME = { soil: 'soil', root: 'root', trunk: 'trunk', leaf: 'leaf', air: 'air' };
    function tags(c){ var px = G.nar ? 12.5 : 16; ['soil', 'root', 'trunk', 'leaf', 'air'].forEach(function(k){ var v = val(k), q = spot(k); if(v == null) return; var far = v !== '?' && Math.abs(v) > 9; pill(c, NAME[k] + ' ' + (v === '?' ? '?' : X.neg(v, far ? 0 : 2)) + (G.nar ? '' : ' MPa'), q[0], q[1], k === 'air' ? AIR : PULL, q[2], px); }); }

    function paint(){
      if(!G) return; var c = cx, p = S.st.pic; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      mist(c); scaleOf(c); threads(c); twig(c); var f = G.leaf, px = G.nar ? 12 : 14.5;
      lens(c, G.lens, f.x + f.L * 0.95, f.y - f.L * 0.14, function(r){ poreArt(c, r); }); vapor(c); lens(c, G.rl, G.tx + G.tw * (G.nar ? 0.85 : 0.8), G.gy + (G.nar ? 26 : 22), function(r){ rootArt(c, r); });
      if(!G.nar) { pill(c, 'leaf pore', G.lens.x - (G.W < 1100 ? G.lens.r * 0.6 : 0), G.lens.y - G.lens.r * (G.W < 1100 ? 0.86 : 1) - 2, '#2F6528', 'center', px); pill(c, 'root hair', G.rl.x, G.rl.y - G.rl.r - 1, '#7A5A22', 'center', px); }
      tags(c);
      if(p){ if(p.push && S.q.done){ var yp = G.gy - p.push * (G.gy - G.top) / V.h; c.strokeStyle = GO; c.lineWidth = 4; c.beginPath(); c.moveTo(G.tx - G.sw / 2 - 8, yp); c.lineTo(G.tx + G.sw / 2 + 8, yp); c.stroke(); pill(c, 'root pressure lifts to here', G.tx + G.sw / 2 + 12, yp, GO, 'left', px); }
        if(S.q.done && S.q.p.type === 'way'){ var ks = Object.keys(p.tags).filter(function(k){ return val(k) !== '?' && val(k) != null; }); if(ks.length === 2 && val(ks[0]) !== val(ks[1])){ var a = spot(ks[0]), b = spot(ks[1]), t = val(ks[0]) > val(ks[1]), y0 = t ? a[1] : b[1], y1 = t ? b[1] : a[1]; if(Math.abs(y0 - y1) < 46){ y0 += y0 > y1 ? 20 : -20; y1 += y0 > y1 ? -20 : 20; } arrow(c, G.tx, y0, G.tx, y1, 11, GO); } } }
      else if(!G.nar){ var w = V.fa < 0.004; pill(c, w ? 'water stands still' : 'flow ' + Math.round(V.fa * 100) + '%', G.tx + G.sw / 2 + 14, spot('trunk')[1], w ? '#4A5B66' : WAT, 'left', 16); if(!w) arrow(c, G.tx + G.sw / 2 + 34, spot('trunk')[1] + 84, G.tx + G.sw / 2 + 34, spot('trunk')[1] + 24 , 6 + V.fa * 7, WAT); }
      else { w = V.fa < 0.004; pill(c, w ? 'still' : 'flow ' + Math.round(V.fa * 100) + '%', G.tx - G.sw * 0.5 - 6, spot('trunk')[1], w ? '#4A5B66' : WAT, 'right', 12); }
    }

    /* ---- words, from what is drawn */
    function words(){
      var st = S.st, p = st.pic, z = { leaf: V.leaf, flow: V.fa, broken: V.want }, key = JSON.stringify([X.neg(z.leaf), Math.round(z.flow * 100), z.broken, st.did, st.id, st.up, S.q && S.q.done]); if(key === said) return; said = key;
      if(p){ var g = ['soil', 'root', 'trunk', 'leaf', 'air'].filter(function(k){ return val(k) != null; }).map(function(k){ return k + (val(k) === '?' ? ' asked for' : ' at ' + X.neg(val(k), Math.abs(val(k)) > 9 ? 0 : 2) + ' MPa'); }); cv.setAttribute('aria-label', 'A tree' + (p.noh ? '' : ' ' + p.h + ' m tall') + ' with its trunk cut open. ' + (g.length ? 'Water potential: ' + g.join(', ') + '.' : '')); return; }
      cv.setAttribute('aria-label', 'A tree ' + st.h + ' m tall, its trunk cut open to show seven threads of water. Water potential: soil ' + X.neg(V.soil) + ', root ' + X.neg(V.root) + ', trunk ' + X.neg(V.trunk) + ', leaf ' + X.neg(V.leaf) + ', air ' + X.neg(X.air(V.rh), 0) + ' MPa. ' + (z.broken ? z.broken + ' threads have snapped.' : 'All threads are whole.'));
      if(!S.q){ cause.say(X.line(st, z)); say(cause.text()); }
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-wu-rh', text: 'Drag the air', side: 'below', at: function(){ if(!G) return [0, 0]; return [mix(G.cue[0], G.cue[1], (S.st.rh - 10) / 88), G.cue[2]]; } });
    var tour = K.tour({ key: 'gbi-wu', label: 'Show me how', steps: [
      { id: 'rh', text: 'Make the air drier. More water leaves the pore, and the pull runs down the threads.', target: function(){ return kR.el.querySelector('.tk2-knob'); } },
      { id: 'pore', text: 'Now shut the pores. The threads stop, but the leaf still holds their weight.', target: function(){ return kP.el.querySelector('.tk2-knob'); } },
      { id: 'preset-drought', text: 'Try dry soil. How far can the leaf pull before a thread snaps?', target: function(){ return pre.querySelector('[data-id="drought"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q) preset('noon'); tour.start(true); }
    var ref = el('div', 'wu-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">The words</h3><p><b>Water potential, Ψ:</b> water moves to where it is lower. Below zero, further from zero is lower: −1.4 is lower than −0.2.</p><p><b>Cohesion-tension:</b> water leaves the leaf, the rest is pulled, and hydrogen bonds pass the pull down the thread.</p><p><b>Cavitation:</b> a bubble forms under too strong a pull, and that thread is broken.</p>' +
        '<h3 class="ls-title-l">What each meter costs</h3>' + T.dataTable(['Cost', 'MPa for each meter', 'When'], [['Weight', '0.01', 'always'], ['Friction', '0.01', 'at full flow, less with less flow']], 'Subtract both from the soil') +
        '<p>Flow of 100%: pores wide open, air at 50% humidity. The flow rises in step with the pores and with the dryness of the air.</p><p>The air at 20 °C: 98% humidity is −3 MPa, 90% is −14 and 50% is −94. So the largest step is from the leaf to the air.</p>' +
        '<h3 class="ls-title-l">Where threads snap</h3><p>Here at −3 MPa, and at −2 in the redwood. In measured Douglas-fir branches bubbles spread from about −3.1 MPa on, and in coast redwood from about −1.9 to −2.0 (Domec and others, 2008). Species differ widely.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Seven threads stand for a great many, drawn far too wide. Real plants shut their pores by themselves when leaves run dry. Here you do it. Roots in very dry soil pass water less easily than shown.</p><p>A snapped thread mends here as soon as you ease the pull, so that you can try again. In a real tree many stay broken. The others then carry more, which raises their friction. The numbers leave that out.</p><p>Roots do push a little: at night they can build up a small pressure. It cannot lift water to the top of a tall tree.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });
    var TESTS = { S: S, G: function(){ return G; }, V: V, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, set: function(rh, pore, h){ S.st.rh = rh; S.st.pore = pore; S.st.h = h; S.st.id = null; S.st.did = 'rh'; sync(); run(); }, solve: function(w){ setWay({ way: w }); sync(); run(); } }; // read by the checks, never by the page
    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'wu-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|mL|MPa|mm|m\/h|m|hours?|days?|weeks?|chromosomes|sets?)\b)/g, '$1\u00A0'); }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'wu-form'), msg = el('div', 'wu-msg'), sol = el('ol', 'wu-sol'), act = el('div', 'wu-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'wu-num', '<span class="wu-lab">Your answer</span><span class="wu-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'wu-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'wu-op', '<input type="radio" name="wu-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri wu-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(set) return setVal(); if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : (Math.abs(p.key - Math.round(p.key)) < 0.0005 ? String(Math.round(p.key)) : M.fixed(p.key, Math.abs(p.key) < 0.5 && p.dec ? p.dec : 2).replace(/0+$/, '')).replace('-', '−');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown) setWay(p); Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? p.solution[0].replace(/^One way: /, '').replace(/\.$/, '') : SETOK) : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'wu-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event(COURSE + '-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); fade(); run(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){} Z.cur = null;
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event(COURSE + '-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'wu-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__wu = TESTS;
  });
})();
