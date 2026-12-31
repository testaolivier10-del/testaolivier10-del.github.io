/* Sugar Flow Lab (generalbiology/tools/sugar-flow-lab.html): docs/tools-v2-sugar-flow-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: sap moves because of the pressure difference between the two ends of a sieve tube, not the pressure at one. A tomato
   plant with one leaf stalk, stem and fruit stalk cut open: phloem, xylem beside it, a pressure gauge at each end. The student
   drags the sugar at either end.

   Every number on the picture comes from V, which moves toward GbiMath.sugarFlowLab.state(case, a, b): sugar first, then the
   pressure that follows it, and the speed is always read from the two pressures as drawn, so gauges, slope, sap and speed agree
   also in mid change. Test yourself draws the same tube straight (view 'tubes').
   Drawn leaves: gbi-plant.js. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.sugarFlowLab, A = window.GbiPlant;
  if(!T || !X || !A) return;
  var SLUG = 'sugar-flow-lab', COURSE = 'generalbiology', esc = T.esc, PI = Math.PI, rnd = A.rnd, hex = A.hex, ease = A.ease;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function f1(v){ return M.fixed(Math.abs(v) < 0.05 ? 0 : v, 1); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  // one color per idea, in both themes: gold sugar, blue water, violet pressure, green the stream of sap
  var INK = '#1B2A33', SUG = '#8A5A00', WAT = '#1F62A5', PRE = '#7A2F9E', FLOW = '#0B6B45', GOLD = '#FFC93C', PAPER = '#FFFCF1';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function pick0(id){ var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; return { view: 'plant', id: id, kind: p.kind, a: p.a, b: p.b, did: null }; }
    var EX = pick0('sun'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = {}; cut();

    /* ---- the stage */
    var stage = el('div', 'sf-stage'), head = K.head({ purpose: 'See what makes sugar sap move', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'sf-row'), pre = el('div', 'sf-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'sf-p', '<span class="sf-long">' + p.label + '</span><span class="sf-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    row.appendChild(pre);
    var scene = el('div', 'sf-scene', '<svg class="sf-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sf-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'sf-below'); below.hidden = true;
    var cause = K.cause({ label: 'What makes the sap move' }), why = el('div', 'sf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls on the picture: the sugar in the tube at each end */
    function ends(){ return X.CASES[S.st.kind]; }
    function sugar(v){ return M.fixed(X.conc(v), 2); }
    function knob(w){
      var N = function(){ return ends()[w === 'a' ? 'A' : 'B']; };
      var k = K.drag(layer, { key: 'gbi-sf-' + w, label: w === 'a' ? 'Sugar in the tube at the upper end' : 'Sugar in the tube at the lower end', min: X.LO, max: X.HI, step: X.STEP, value: EX[w], track: [0, 0, 1, 0], quiet: w === 'b', chip: false,
        valuetext: function(v){ var q = X.state(S.st.kind, w === 'a' ? v : S.st.a, w === 'b' ? v : S.st.b); return cap(N()) + ': ' + sugar(v) + ' moles of sugar per liter, pressure ' + f1(w === 'a' ? q.pA : q.pB) + ' megapascals'; }, tag: function(v){ return cap(N()) + (G && G.nar ? ' sugar ' : G && G.W < 1000 && w === 'b' ? ': ' : ' sugar: ') + sugar(v) + ' mol/L'; },
        onInput: function(v){ var st = S.st, up = v > st[w]; if(v === st[w]) return; first(); st[w] = Math.round(v * 10) / 10; st.id = null; st.did = w + (up ? ' up' : ' down'); burst(w, up); if(S.q) S.q.touched(); tour.did(w); words(); syncPre(); run(); } });
      k.el.classList.add('is-sugar'); return k;
    }
    var kA = knob('a'), kB = knob('b');
    function first(){ cue.hide(true); }
    function syncPre(){ [].forEach.call(pre.children, function(b){ var on = EX.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function sync(){ var st = S.st, on = st.view === 'plant' && !(S.q && S.q.done); [kA, kB].forEach(function(k){ k.hide(!on); }); if(on){ kA.value(st.a); kB.value(st.b); } syncPre(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q && S.st.view === 'tubes'){ var n = S.q.p.tubes.length; scene.style.height = (ph ? 64 + n * (n > 2 ? 96 : 116) : land ? 300 : 110 + n * 126) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 110 : 96)), land ? 350 : ph ? 480 : 600, land ? 350 : ph ? 600 : 780) + 'px';
    }
    function curve(p){ // a cubic from p[0] to p[3], measured, with its normals
      var n = 90, x = [], y = [], nx = [], ny = [], L = [0], i, t, u; for(i = 0; i <= n; i++){ t = i / n; u = 1 - t; x.push(u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0]); y.push(u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]); if(i) L.push(L[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1])); }
      for(i = 0; i <= n; i++){ var a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
      return { n: n, x: x, y: y, nx: nx, ny: ny, L: L, len: L[n] };
    }
    function at(P, u, o){ var d = clamp(u, 0, 1) * P.len, lo = 0, hi = P.n; while(hi - lo > 1){ var m = (lo + hi) >> 1; if(P.L[m] <= d) lo = m; else hi = m; } var f = (d - P.L[lo]) / ((P.L[hi] - P.L[lo]) || 1), nx = mix(P.nx[lo], P.nx[hi], f), ny = mix(P.ny[lo], P.ny[hi], f); return [mix(P.x[lo], P.x[hi], f) + nx * o, mix(P.y[lo], P.y[hi], f) + ny * o, Math.atan2(-nx, ny)]; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar }; G = g; bg = null;
      if(S.st.view === 'tubes'){
        var tb = S.q.p.tubes, n = tb.length, top = nar ? 34 : 46, bot = nar ? 12 : 22, rh = (H - top - bot) / n; g.w = clamp(rh * (n > 1 ? 0.38 : 0.30), 32, nar ? 48 : 132); g.gr = clamp(rh * (n > 1 ? 0.27 : 0.17), 21, nar ? 28 : 66); g.rows = tb.map(function(t, i){ var y = top + rh * (i + 0.5) + (nar ? 9 : 10), m = t.mute ? (nar ? 14 : 34) : g.gr * 2 + (nar ? 26 : 56); return { P: curve([[m, y], [mix(m, W - m, 0.33), y], [mix(m, W - m, 0.67), y], [W - m, y]]), y: y, m: m, rh: rh }; });
      } else {
        var kw = nar ? W - 96 : Math.min(340, W * 0.30); g.w = clamp(Math.min(W * 0.16, H * 0.13), 40, 74); // width of the cut open strip's tubes together
        if(nar){ var ph = H - 118; g.gy = ph + 6; g.strip = { x: 6, y: H - 110, w: W - 12, h: 104 }; g.end = { x: W * 0.52, y: ph - 90, r: clamp(ph * 0.11, 38, 48), a: 0 }; var yb = g.end.y - g.end.r * 0.72; g.leaf = { x: W * 0.54, y: 124, L: Math.min(W * 0.46, 170), a: PI * 0.95 };
          g.P = curve([[W * 0.57, 104], [W * 0.61, mix(104, yb, 0.36)], [W * 0.49, mix(104, yb, 0.62)], [W * 0.525, yb]]); g.gA = { x: W * 0.87, y: 134, r: 26 }; g.gB = { x: W * 0.17, y: yb - 32, r: 26 }; g.sp = { x: W * 0.86, y: Math.max(202, yb - 90) }; kA.place([82, 57, W - 82, 57]); kB.place([82, ph - 4, W - 82, ph - 4], 'up'); }
        else { g.gy = H - Math.max(40, H * 0.10); g.leaf = { x: W * 0.265, y: H * 0.40, L: Math.min(W * 0.235, H * 0.52), a: PI * 0.96 }; var r = clamp(H * 0.145, 54, 92); g.end = { x: W * 0.755 + r * 0.7, y: H * 0.655, r: r, a: -PI / 2 };
          g.P = curve([[W * 0.255, H * 0.40], [W * 0.53, H * 0.40], [W * 0.44, H * 0.655], [W * 0.755 - r * 0.12, H * 0.655]]); g.gA = { x: W * 0.355, y: H * 0.40 + g.w * 0.5 + 72, r: clamp(H * 0.085, 34, 46) }; g.gB = { x: W * 0.585, y: H * 0.655 + g.w * 0.5 + 68, r: clamp(H * 0.085, 34, 46) }; g.gA.y = H * 0.40 + g.w * 0.5 + g.gA.r + 30; g.gB.y = H * 0.655 + g.w * 0.5 + g.gB.r + 26; g.sp = { x: W * 0.485, y: H * 0.30, al: 'center' };
          g.strip = { x: W * 0.655, y: 16, w: W * 0.345 - 16, h: H * 0.40 - 10 }; kA.place([104, 57, 104 + kw, 57]); var hb = W < 1000 ? 78 : 104; kB.place([g.gB.y + g.gB.r * 1.2 > H - 72 ? Math.max(g.gB.x + g.gB.r + hb + 4, W - hb - kw * 0.8) : W - hb - kw * 0.8, H - 24, W - hb, H - 24], 'up'); }
      }
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true, off = [0, 0, 0], xoff = 0, BU = [];
    function goal(){ var st = S.st; if(st.view === 'plant') return X.state(st.kind, st.a, st.b); return { a: 1.7, b: 1.7, pA: 0, pB: 0, psiA: 0, psiB: 0 }; }
    function cut(){ var q = X.state(EX.kind, EX.a, EX.b); if(S && S.st && S.st.view === 'plant') q = X.state(S.st.kind, S.st.a, S.st.b); V.a = q.a; V.b = q.b; V.pA = q.pA; V.pB = q.pB; }
    function speed(){ return X.CASES[S.st.kind || 'tomato'].cut || S.q && S.st.view === 'plant' && !S.q.done ? 0 : X.K * (V.pA - V.pB); }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function burst(w, up){ if(K.reduced()) return; for(var i = 0; i < 5; i++) BU.push({ w: w, up: up, t: -i * 0.07, k: i, i: Math.floor(Math.random() * 99) }); if(BU.length > 40) BU.splice(0, BU.length - 40); } // sugar pumped in or taken out, and the water that follows it
    var was = false; function moving(){ var q = goal(); return !K.reduced() && (V.pA !== q.pA || V.pB !== q.pB); }
    function run(){ if(K.reduced()){ cut(); BU = []; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt;
      if(S.st.view === 'plant'){ var q = goal(), k1 = 1 - Math.exp(-dt * 13), k2 = 1 - Math.exp(-dt * 7); V.a += (q.a - V.a) * k1; V.b += (q.b - V.b) * k1; V.pA += (q.pA - V.pA) * k2; V.pB += (q.pB - V.pB) * k2; ['a', 'b', 'pA', 'pB'].forEach(function(n){ if(Math.abs(V[n] - q[n]) < 0.004) V[n] = q[n]; }); var mv = moving(); if(!S.q && (mv || was)) words(); was = mv; off[0] += speed() * dt * PX(); }
      else S.q.p.tubes.forEach(function(tb, i){ off[i] += tubeV(tb) * dt * PX(); });
      xoff += dt * 26; BU = BU.filter(function(b){ b.t += dt / 0.8; return b.t < 1; }); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function PX(){ return G && G.nar ? 105 : 170; } // px a second for 1 m/h
    function preset(id){ first(); var kind = EX.kind; EX = pick0(id); S.st = EX; tour.did('preset-' + id); BU = []; if(kind !== EX.kind){ bg = null; if(!K.reduced()) fade(); } sync(); words(); run(); if(K.reduced()){ fade(); paint(); } T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }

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

    /* the plant behind it all: a garden, the soil, the stem that carries the leaf and the fruit */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, x, y, k = S.st.kind, spring = k === 'spring', dry = k === 'dry'; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      if(S.st.view === 'tubes'){ tissue(c, 0, 0, W, H); return v; }
      var gy = G.gy; c.fillStyle = lg(c, 0, 0, 0, gy, spring ? ['#A9C6DE', '#CFE0E8', '#E9ECDD'] : dry ? ['#EBC98C', '#F3DFB4', '#F1E3BE'] : ['#8CCBEA', '#C6E7EE', '#E6F2D3']); c.fillRect(0, 0, W, H);
      var sx = G.nar ? W * 0.12 : W * 0.06, sy = G.nar ? 108 : H * 0.15, sg = c.createRadialGradient(sx, sy, 4, sx, sy, H * 0.75); sg.addColorStop(0, 'rgba(255,246,196,.95)'); sg.addColorStop(0.12, 'rgba(255,240,170,.5)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H);
      [[0.30, 0.16, spring ? '#B9C9B2' : dry ? '#D3BC83' : '#A9CFA0'], [0.17, 0.10, spring ? '#9DB395' : dry ? '#BFA566' : '#83B878']].forEach(function(q, j){ c.beginPath(); c.moveTo(0, gy); for(x = 0; x <= W + 14; x += 12) c.lineTo(x, gy - H * q[0] * 0.55 - Math.sin(x * 0.006 + j * 2 + 1) * H * q[1] * 0.4 - Math.sin(x * 0.017 + j) * H * 0.012); c.lineTo(W, gy); c.closePath(); c.fillStyle = q[2]; c.fill(); });
      // rows of other plants, far away and soft
      for(i = 0; i < 9; i++){ x = W * (0.03 + i * 0.12); c.save(); c.globalAlpha = 0.55; c.translate(x, gy); c.strokeStyle = '#A98E62'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -H * 0.17); c.stroke(); if(!spring) for(var j = 0; j < 7; j++){ c.save(); c.translate(0, -H * 0.02 - j * H * 0.021); c.rotate((j % 2 ? 0.35 : PI - 0.35)); c.globalAlpha = 0.6; A.leaf(c, Math.min(H * 0.062, W * 0.05), { green: dry ? 0.35 : 0.9, lit: 0.9 }); c.restore(); } c.restore(); }
      // the soil
      c.fillStyle = lg(c, 0, gy, 0, G.nar ? gy + 40 : H, dry ? ['#C49A63', '#A87B48', '#8A5F34'] : ['#7A5231', '#5C3B21', '#432A17']); c.beginPath(); c.moveTo(0, gy + 4); for(x = 0; x <= W + 14; x += 14) c.lineTo(x, gy + Math.sin(x * 0.03) * 2.5 + (spring ? soilLift(x) : 0)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      for(i = 0; i < 90; i++){ x = rnd(i, 1) * W; y = gy + 8 + rnd(i, 2) * (H - gy); c.fillStyle = i % 3 ? 'rgba(30,16,6,.25)' : 'rgba(255,230,190,.20)'; c.beginPath(); c.ellipse(x, y, 1.5 + rnd(i, 3) * 3, 1 + rnd(i, 4) * 1.6, 0, 0, 7); c.fill(); }
      if(dry){ c.strokeStyle = 'rgba(70,40,14,.6)'; c.lineWidth = 1.6; for(i = 0; i < 15; i++){ x = W * (i + rnd(i, 7)) / 15; c.beginPath(); c.moveTo(x, gy + 1); c.lineTo(x + (rnd(i, 8) - 0.5) * 22, gy + 12); c.lineTo(x + (rnd(i, 9) - 0.5) * 34, gy + 24); c.stroke(); } }
      else { c.lineCap = 'round'; for(i = 0; i < W / 9; i++){ x = i * 9 + rnd(i, 5) * 8; c.strokeStyle = spring ? '#8FA36A' : ['#5E9A47', '#79B457', '#4C8440'][i % 3]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, gy + 3); c.quadraticCurveTo(x + 1, gy - 5, x + (rnd(i, 6) - 0.5) * 11, gy - 8 - rnd(i, 7) * 8); c.stroke(); } }
      stemOf(c, spring, dry); return v;
    }
    function soilLift(x){ var e = G.end, d = (x - e.x) / (e.r * 3.4); return -Math.max(0, 1 - d * d) * (G.gy - (e.y - e.r * 1.5)); } // in spring the root end lies in a bank of soil
    function mainX(){ return at(G.P, 0.5, 0)[0]; }
    function stemOf(c, spring, dry){ // the uncut main stem behind the cut open strip
      var x = mainX(), gy = G.gy, y0 = G.nar ? 84 : 10, w = G.w * (G.nar ? 0.4 : 0.62), i, col = spring ? ['#5E4A34', '#A98A62', '#6F5638'] : dry ? ['#6C7A32', '#B7BC62', '#77803A'] : ['#3F7A35', '#8CC66A', '#4B8A3E'];
      c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, col); c.beginPath(); c.moveTo(x - w * 0.55, gy + 8); c.bezierCurveTo(x - w * 0.5, mix(gy, y0, 0.4), x - w * 0.4, mix(gy, y0, 0.7), x - w * 0.26, y0); c.lineTo(x + w * 0.26, y0); c.bezierCurveTo(x + w * 0.4, mix(gy, y0, 0.7), x + w * 0.5, mix(gy, y0, 0.4), x + w * 0.55, gy + 8); c.closePath(); c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(20,40,20,.45)'; c.stroke();
      if(!G.nar && !spring){ [[0.92, 1, 0.8], [0.30, -1, 0.75], [0.17, 1, 0.6]].forEach(function(q){ c.save(); c.translate(x + q[1] * w * 0.3, mix(gy, y0, q[0])); c.scale(q[1], 1); c.rotate(-0.28 + (dry ? 0.5 : 0)); pinnate(c, G.leaf.L * 0.55 * q[2], dry ? 0.55 : 0.95, 0.5); c.restore(); });
        [[0.36, 26], [0.30, 58], [0.23, 32]].forEach(function(q, i){ tomato(c, x - w * 0.5 - q[1], mix(gy, y0, q[0]) + 26, G.end.r * 0.27, i === 2 ? 0.25 : 1, 0, true); }); }
      if(!G.nar && spring) [[0.86, 1], [0.42, -1], [0.62, 1]].forEach(function(q){ var y = mix(gy, y0, q[0]); c.strokeStyle = '#7C6242'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + q[1] * 30, y - 16, x + q[1] * 74, y - 34); c.stroke(); c.save(); c.translate(x + q[1] * 74, y - 34); c.rotate(q[1] > 0 ? 0.7 : -0.7); budArt(c, 13, 0.1); c.restore(); });
    }
    function pinnate(c, L, green, lit, t){ // a tomato leaf: toothed leaflets in pairs on one stalk, along +x
      c.strokeStyle = hex('#A79B4A', '#5F9B48', green); c.lineCap = 'round'; c.lineWidth = Math.max(2, L * 0.032); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.8, 0); c.stroke();
      [[0.24, 0.27], [0.46, 0.36], [0.68, 0.33]].forEach(function(q, i){ [-1, 1].forEach(function(d){ c.save(); c.translate(L * q[0], 0); c.rotate(d * (1.02 - i * 0.12) + Math.sin((t || 0) * 1.1 + i + d) * 0.025); A.leaf(c, L * q[1], { green: green, lit: d < 0 ? lit : lit * 0.6, w: 0.62 }); c.restore(); }); }); c.save(); c.translate(L * 0.74, 0); A.leaf(c, L * 0.38, { green: green, lit: lit, w: 0.66 }); c.restore();
    }
    function tomato(c, x, y, r, ripe, a, small){ // whole, with its green star; the big one is drawn cut open by fruitEnd
      var col = hex('#9CC04A', '#E0402A', ripe); c.save(); c.translate(x, y); c.rotate(a); var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, hex(col, '#FFFFFF', 0.55)); g.addColorStop(0.35, col); g.addColorStop(1, hex(col, '#3A0A08', 0.45)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 1.06, r * 0.95, 0, 0, 7); c.fill();
      if(small){ c.strokeStyle = '#5F9B48'; c.lineWidth = Math.max(1.5, r * 0.14); c.beginPath(); c.moveTo(0, -r * 0.85); c.quadraticCurveTo(r * 0.1, -r * 1.6, r * 1.1, -r * 1.9); c.stroke(); } star(c, r); c.restore();
    }
    function star(c, r){ c.fillStyle = '#4C8A3B'; c.strokeStyle = '#2F5E27'; c.lineWidth = 0.8; for(var i = 0; i < 5; i++){ c.save(); c.translate(0, -r * 0.86); c.rotate(-PI + (i + 0.5) * PI / 5 * 1.0 + PI / 2 * 0 ); c.beginPath(); c.moveTo(0, -r * 0.07); c.quadraticCurveTo(r * 0.3, -r * 0.14, r * 0.56, r * 0.03); c.quadraticCurveTo(r * 0.3, r * 0.12, 0, r * 0.07); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    function budArt(c, r, open){ // a bud on its twig, tip up; open 0 to 1
      var i; for(i = 0; i < 3; i++) [-1, 1].forEach(function(d){ c.save(); c.translate(0, -r * 0.7); c.rotate(-PI / 2 + d * (0.12 + open * (0.75 - i * 0.22))); A.leaf(c, r * (1.6 + open * (1.3 - i * 0.25)), { green: 0.95, lit: 0.9, w: 0.36 + open * 0.2 }); c.restore(); });
      [[-0.36, '#8A5B34'], [0.36, '#7A4E2B'], [0, '#A26F42']].forEach(function(q){ c.save(); c.rotate(q[0]); c.beginPath(); c.moveTo(-r * 0.5, 0); c.quadraticCurveTo(-r * 0.6, -r * 0.9, 0, -r * 1.35); c.quadraticCurveTo(r * 0.6, -r * 0.9, r * 0.5, 0); c.closePath(); c.fillStyle = q[1]; c.fill(); c.strokeStyle = '#4F3018'; c.lineWidth = 1; c.stroke(); c.restore(); });
    }
    function tissue(c, x, y, w, h){ // stem tissue under a microscope: rounded cells, wall to wall
      c.fillStyle = '#CFE3B4'; c.fillRect(x, y, w, h); var s0 = 46, i, j, a, b; for(j = -1; j * s0 * 0.86 < h + s0; j++) for(i = -1; i * s0 < w + s0; i++){ a = x + i * s0 + (j % 2 ? s0 / 2 : 0) + (rnd(i + 40, j) - 0.5) * 7; b = y + j * s0 * 0.86 + (rnd(i, j + 60) - 0.5) * 7; c.beginPath(); for(var k = 0; k < 6; k++){ var q = k * PI / 3 + PI / 6, R = s0 * (0.50 + 0.06 * rnd(i * 7 + k, j)); c[k ? 'lineTo' : 'moveTo'](a + Math.cos(q) * R, b + Math.sin(q) * R); } c.closePath(); c.fillStyle = ['#E3F0CB', '#DAEBBE', '#E9F4D6'][(i * i + j * 2 + 99) % 3]; c.fill(); c.strokeStyle = 'rgba(96,138,66,.55)'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); if(rnd(i, j + 9) > 0.55){ c.fillStyle = 'rgba(104,160,72,.55)'; c.beginPath(); c.ellipse(a + 8, b - 7, 4, 2.6, 0.5, 0, 7); c.ellipse(a - 9, b + 6, 4, 2.6, -0.4, 0, 7); c.fill(); } }
    }

    /* a strip along a path between two offsets, each a number or a function of u */
    function band(c, P, o0, o1, u0, u1){ var f = function(o, u){ return typeof o === 'function' ? o(u) : o; }, i, q, n = 46; u0 = u0 || 0; if(u1 == null) u1 = 1; c.beginPath(); for(i = 0; i <= n; i++){ var u = mix(u0, u1, i / n); q = at(P, u, f(o0, u)); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } for(i = n; i >= 0; i--){ u = mix(u0, u1, i / n); q = at(P, u, f(o1, u)); c.lineTo(q[0], q[1]); } c.closePath(); }
    function edge(c, P, o, u0, u1){ var i, n = 46; c.beginPath(); for(i = 0; i <= n; i++){ var u = mix(u0 || 0, u1 == null ? 1 : u1, i / n), q = at(P, u, typeof o === 'function' ? o(u) : o); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.stroke(); }

    /* the cut open strip. o: { a, b sugar, pA, pB, v, off, cut, w, still, bare, wood }. Phloem on the upper side, xylem under it */
    function tube(c, P, o){
      var w = o.w, open = 0, t = K.reduced() ? 1.3 : clock, i, u, q, n = G.nar, cutAt = 0.5, cw = o.cut ? Math.min(26, P.len * 0.09) / P.len : 0;
      function swell(x){ return 1 + 0.16 * (mix(o.pA, o.pB, x) / 1.3 - 0.7) + (o.cut ? 0.30 * Math.exp(-Math.pow((x - (cutAt - cw - 0.05)) / 0.05, 2)) * (o.pA >= o.pB ? 1 : 0) : 0); }
      var p0 = function(x){ return -w * 0.26 - w * 0.27 * swell(x); }, p1 = function(x){ return -w * 0.26 + w * 0.27 * swell(x); }, x0 = w * 0.19, x1 = w * 0.62, s0 = -w * 0.95, s1 = w * 0.84;
      // skin and soft tissue
      if(!o.bare){ c.save(); c.shadowColor = 'rgba(8,20,10,.4)'; c.shadowBlur = 12 * dpr; c.shadowOffsetY = 4 * dpr; band(c, P, s0, s1); c.fillStyle = o.wood ? '#C9B088' : '#CFE6B0'; c.fill(); c.restore(); c.lineWidth = Math.max(4, w * 0.11); c.strokeStyle = o.wood ? '#7C5E3C' : '#4E8E3E'; edge(c, P, s0); edge(c, P, s1); c.lineWidth = 1.2; c.strokeStyle = 'rgba(20,50,16,.5)'; edge(c, P, s0 - w * 0.05); edge(c, P, s1 + w * 0.05); }
      // xylem: dead, wide, ringed with lignin; water runs through it all the time, toward the end with the lower Ψ
      band(c, P, x0, x1); c.fillStyle = '#BFE0F4'; c.fill(); c.save(); c.clip(); var step = Math.max(9, w * 0.17), N = Math.floor(P.len / step); c.lineWidth = Math.max(1.6, w * 0.045); c.strokeStyle = 'rgba(150,104,62,.62)'; for(i = 0; i <= N; i++){ var A0 = at(P, i / N, x0), A1 = at(P, i / N, x1), Am = at(P, Math.min(1, (i + 0.5) / N), (x0 + x1) / 2); c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(Am[0], Am[1], A1[0], A1[1]); c.stroke(); } c.restore();
      var wr = n ? 2.5 : 3.4, NW = Math.round(P.len / (n ? 15 : 17)); for(i = 0; i < NW; i++){ u = 1 - (((rnd(i, 21) + (o.dry ? 0.5 : 1) * xoff / P.len * (0.85 + rnd(i, 22) * 0.3)) % 1)); q = at(P, u, mix(x0 + 5, x1 - 5, rnd(i, 23)) + Math.sin(t * 2 + i) * 1.2); put(c, water(wr), q[0], q[1], i + t * 0.6, clamp(u * 12, 0, 1) * clamp((1 - u) * 12, 0, 1)); }
      c.lineWidth = Math.max(2, w * 0.05); c.strokeStyle = '#8A5E36'; edge(c, P, x0); edge(c, P, x1);
      // phloem: living tube of sieve cells
      var segs = o.cut ? [[0, cutAt - cw], [cutAt + cw, 1]] : [[0, 1]]; segs.forEach(function(sg){
        band(c, P, p0, p1, sg[0], sg[1]); c.fillStyle = '#FFF6DC'; c.fill(); c.save(); c.clip();
        for(i = 0; i < 26; i++){ u = i / 25; if(u < sg[0] - 0.05 || u > sg[1] + 0.05) continue; q = at(P, u, -w * 0.26); var cc = clamp(mix(o.a, o.b, u) / 2.6, 0, 1); c.fillStyle = 'rgba(255,190,40,' + (0.05 + 0.34 * cc) + ')'; c.beginPath(); c.arc(q[0], q[1], P.len / 25, 0, 7); c.fill(); } c.restore();
      });
      function lane(k){ return mix(-0.80, 0.80, k); } var sr = n ? 2.9 : 4.1, NS = Math.round(P.len * w / (n ? 175 : 235)); // the crowd: each spot shows a sugar if the sap there is sweet enough, else water
      function sap(k, j){ var uu = (((rnd(j, k) * P.len + o.off * (1 - 0.35 * Math.pow(Math.abs(lane(rnd(j, k + 1))), 2))) / P.len) % 1 + 1) % 1; if(o.cut && Math.abs(uu - cutAt) < cw + 0.015) return null; var half = w * 0.27 * swell(uu) - (n ? 4 : 6), q = at(P, uu, -w * 0.26 + lane(rnd(j, k + 1)) * half + Math.sin(t * 1.7 + j * 2) * 1.1); q.push(uu); return q; }
      for(i = 0; i < NS; i++){ q = sap(31, i); if(q) put(c, water(wr * 0.9), q[0], q[1], i + t * 0.4, 0.85 * clamp(q[3] * 14, 0, 1) * clamp((1 - q[3]) * 14, 0, 1)); }
      for(i = 0; i < NS; i++){ q = sap(41, i); if(!q) continue; var have = clamp((mix(o.a, o.b, q[3]) / 2.7 - rnd(i, 43)) * 9, 0, 1); if(have > 0.02) put(c, sucrose(sr), q[0], q[1], i * 1.3 + t * 0.25 * (rnd(i, 44) - 0.5), have * clamp(q[3] * 14, 0, 1) * clamp((1 - q[3]) * 14, 0, 1)); }
      // sieve plates with their pores, and the walls
      var np = Math.max(2, Math.round(P.len / (n ? 74 : 104))); for(i = 1; i < np; i++){ u = i / np; if(o.cut && Math.abs(u - cutAt) < cw + 0.03) continue; var a = p0(u), b = p1(u), m = 5; for(var j = 0; j < m; j++){ var A2 = at(P, u, mix(a, b, (j + 0.2) / m)), B2 = at(P, u, mix(a, b, (j + 0.8) / m)); c.strokeStyle = '#A8843C'; c.lineWidth = n ? 2.6 : 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(A2[0], A2[1]); c.lineTo(B2[0], B2[1]); c.stroke(); } }
      segs.forEach(function(sg){ c.lineWidth = n ? 2.2 : 3; c.strokeStyle = '#A8843C'; edge(c, P, p0, sg[0], sg[1]); edge(c, P, p1, sg[0], sg[1]); });
      // companion cells along the tube, each with a nucleus
      for(i = 0; i < np; i++){ u = (i + 0.5) / np; if(o.cut && Math.abs(u - cutAt) < cw + 0.06) continue; var hu = 0.30 / np, o1 = function(x){ return p0(x) - 1; }, o0 = function(x){ return p0(x) - w * 0.22 * Math.pow(Math.sin(PI * clamp((x - u + hu) / (2 * hu), 0, 1)), 0.4); }; band(c, P, o0, o1, u - hu, u + hu); c.fillStyle = '#F2C9A2'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#A8703C'; c.stroke(); q = at(P, u, p0(u) - w * 0.105); c.fillStyle = '#9A5AA8'; c.beginPath(); c.arc(q[0], q[1], Math.max(2.4, w * 0.055), 0, 7); c.fill(); }
      if(o.cut){ [cutAt - cw, cutAt + cw].forEach(function(z, i){ var f = at(P, z, p0(z) - w * 0.2), g = at(P, z, w * 0.10); c.strokeStyle = '#6E4A22'; c.lineWidth = n ? 3 : 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(g[0], g[1]); c.stroke(); }); c.save(); band(c, P, s0 - w * 0.22, w * 0.10, cutAt - cw * 0.9, cutAt + cw * 0.9); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore(); }
      return { p0: p0, p1: p1, x0: x0, x1: x1 };
    }
    /* what crosses the walls near an end: sugar in or out, and water the other wall. rate: + into the tube */
    function trade(c, P, tb, u, rate, k){
      if(Math.abs(rate) < 0.02) return; var t = K.reduced() ? 0.45 : clock, n = G.nar, m = Math.max(1, Math.round(Math.min(4, 1 + Math.abs(rate) * 4))), i, inn = rate > 0;
      for(i = 0; i < m; i++){ var f = ((t * 0.55 + i / m + k * 0.3) % 1), e = ease(f), uu = u + (rnd(i + k * 9, 3) - 0.5) * 0.12, a = clamp(f * 6, 0, 1) * clamp((1 - f) * 6, 0, 1), s0 = tb.p0(uu), q = at(P, uu, inn ? mix(s0 - G.w * 0.34, s0 + 9, e) : mix(s0 + 9, s0 - G.w * 0.34, e)); put(c, sucrose(n ? 3.4 : 4.8), q[0], q[1], i + t, a);
        var g = ((t * 0.7 + i / m + 0.4) % 1), e2 = ease(g), w2 = at(P, uu + 0.02, inn ? mix(tb.x0 + 9, tb.p1(uu) - 8, e2) : mix(tb.p1(uu) - 8, tb.x0 + 9, e2)); put(c, water(n ? 3.3 : 4.6), w2[0], w2[1], g * 3, clamp(g * 6, 0, 1) * clamp((1 - g) * 6, 0, 1)); }
    }
    function bursts(c, P, tb){ BU.forEach(function(b){ if(b.t < 0) return; var u = (b.w === 'a' ? 0.09 : 0.91) + (rnd(b.i, 5) - 0.5) * 0.12, s0 = tb.p0(u), f = clamp(b.t / 0.55, 0, 1), g = clamp((b.t - 0.35) / 0.65, 0, 1), e = ease(b.up ? f : 1 - f), h = ease(b.up ? g : 1 - g), q; if(f < 1){ q = at(P, u, mix(s0 - G.w * 0.4, s0 + 8, e)); put(c, sucrose(G.nar ? 3.4 : 4.8), q[0], q[1], b.i, clamp(f * 5, 0, 1)); } if(g > 0 && g < 1){ q = at(P, u + 0.02, mix(tb.x0 + 9, tb.p1(u) - 8, h)); put(c, water(G.nar ? 3.3 : 4.6), q[0], q[1], g * 3, clamp(g * 5, 0, 1) * clamp((1 - g) * 5, 0, 1)); } }); }

    /* a pressure gauge on a pipe; p null: covered */
    function gauge(c, x, y, r, p, to, lab){
      var i, a; c.strokeStyle = '#5B6A74'; c.lineWidth = Math.max(7, r * 0.26); c.lineCap = 'butt'; c.beginPath(); c.moveTo(to[0], to[1]); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#C3CED5'; c.lineWidth = Math.max(3, r * 0.11); c.stroke(); ball(c, to[0], to[1], Math.max(4.5, r * 0.18), '#7F909B');
      c.save(); c.shadowColor = 'rgba(8,16,24,.45)'; c.shadowBlur = 9 * dpr; c.shadowOffsetY = 3 * dpr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = lg(c, x - r, y - r, x + r, y + r, ['#F2F6F8', '#8C9BA5', '#D3DCE1']); c.fill(); c.restore(); c.beginPath(); c.arc(x, y, r * 0.86, 0, 7); c.fillStyle = '#fff'; c.fill();
      function ang(v){ return PI * (0.75 + 1.5 * clamp(v, 0, 2.5) / 2.5); } c.strokeStyle = INK; for(i = 0; i <= 10; i++){ a = ang(i / 4); c.lineWidth = i % 4 ? 1 : 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); c.lineTo(x + Math.cos(a) * r * (i % 4 ? 0.67 : 0.6), y + Math.sin(a) * r * (i % 4 ? 0.67 : 0.6)); c.stroke(); }
      if(p == null){ text(c, '?', x, y, r * 0.95, PRE, 'center', 900); } else { c.strokeStyle = PRE; c.lineCap = 'round'; c.lineWidth = Math.max(3, r * 0.12); c.beginPath(); c.arc(x, y, r * 0.72, ang(0), ang(p) + 0.001); c.globalAlpha = 0.35; c.stroke(); c.globalAlpha = 1; a = ang(p); c.lineWidth = Math.max(2.5, r * 0.085); c.beginPath(); c.moveTo(x - Math.cos(a) * r * 0.14, y - Math.sin(a) * r * 0.14); c.lineTo(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66); c.stroke(); ball(c, x, y, r * 0.13, PRE); }
      if(lab !== false) pill(c, p == null ? 'MPa' : f1(p) + ' MPa', x, y + r * (G.nar ? 0.92 : 0.80), PRE, 'center', G.nar ? 12.5 : 14.5);
    }
    function arrow(c, x0, y0, x1, y1, th, col){ var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = th * 1.1 + 7; c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.moveTo(0, -th / 2); c.lineTo(L - hd, -th / 2); c.lineTo(L - hd, -th / 2 - 6); c.lineTo(L, 0); c.lineTo(L - hd, th / 2 + 6); c.lineTo(L - hd, th / 2); c.lineTo(0, th / 2); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }

    /* the two ends of the plant */
    function leafEnd(c){ var g = G.leaf, k = S.st.kind, t = K.reduced() ? 1 : clock; c.save(); c.translate(g.x, g.y); if(k === 'spring'){ c.rotate(G.nar ? -1.1 : -0.95); c.translate(0, 4); budArt(c, g.L * (G.nar ? 0.17 : 0.24), 0.55 + 0.05 * Math.sin(t * 0.8)); } else { c.rotate(g.a + Math.sin(t * 0.8) * 0.012 + (k === 'dry' ? -0.16 : 0)); pinnate(c, g.L, k === 'dry' ? 0.62 : 1, 0.95, K.reduced() ? 0 : clock); } c.restore(); }
    function fruitEnd(c){ // the fruit (or the storage root) cut open, the tube running into it
      var e = G.end, r = e.r, i; if(S.st.kind === 'spring'){ rootEnd(c); return; } c.save(); c.translate(e.x, e.y); c.rotate(e.a); c.save(); c.shadowColor = 'rgba(40,8,4,.45)'; c.shadowBlur = 12 * dpr; c.shadowOffsetY = 4 * dpr; c.beginPath(); c.ellipse(0, 0, r * 1.06, r * 0.96, 0, 0, 7); c.fillStyle = '#C92F1E'; c.fill(); c.restore();
      c.beginPath(); c.ellipse(0, 0, r * 0.97, r * 0.87, 0, 0, 7); var g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r); g.addColorStop(0, '#FFD0A8'); g.addColorStop(0.5, '#FF9270'); g.addColorStop(1, '#EE5A3E'); c.fillStyle = g; c.fill();
      [[0.50, 0.05, 0.30, 0.52, 0], [-0.50, 0.05, 0.30, 0.52, 0], [0, 0.46, 0.34, 0.26, 0]].forEach(function(q, k){ c.save(); c.translate(q[0] * r, q[1] * r); c.beginPath(); c.ellipse(0, 0, q[2] * r, q[3] * r, 0, 0, 7); c.fillStyle = lg(c, 0, -q[3] * r, 0, q[3] * r, ['#E9662F', '#C93A1C']); c.fill(); for(i = 0; i < 6; i++){ var a = i * 1.05 + k, x = Math.cos(a) * q[2] * r * 0.55, y = Math.sin(a) * q[3] * r * 0.62; c.beginPath(); c.ellipse(x, y, r * 0.075, r * 0.05, a, 0, 7); c.fillStyle = '#FFE9B0'; c.fill(); c.strokeStyle = '#B9803A'; c.lineWidth = 0.8; c.stroke(); } c.restore(); }); star(c, r); c.restore();
    }
    function rootEnd(c){ var e = G.end, r = e.r, i; c.save(); c.translate(e.x, e.y); c.rotate(e.a); c.lineCap = 'round'; for(i = 0; i < 9; i++){ var a = 0.25 + i * 0.33, x = Math.cos(a) * r * 0.9, y = Math.sin(a) * r * 1.1; c.strokeStyle = '#C7A878'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x * 0.9, y * 0.9); c.quadraticCurveTo(x * 1.3, y * 1.1, x * 1.55 + rnd(i, 1) * 8, y * 1.35); c.stroke(); }
      c.beginPath(); c.moveTo(-r * 0.62, -r * 0.92); c.bezierCurveTo(-r * 1.2, -r * 0.4, -r * 0.8, r * 0.9, 0, r * 1.5); c.bezierCurveTo(r * 0.8, r * 0.9, r * 1.2, -r * 0.4, r * 0.62, -r * 0.92); c.closePath(); c.fillStyle = '#A67C4C'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6E4C28'; c.stroke(); c.save(); c.scale(0.86, 0.88); c.beginPath(); c.moveTo(-r * 0.62, -r * 0.92); c.bezierCurveTo(-r * 1.2, -r * 0.4, -r * 0.8, r * 0.9, 0, r * 1.5); c.bezierCurveTo(r * 0.8, r * 0.9, r * 1.2, -r * 0.4, r * 0.62, -r * 0.92); c.closePath(); c.fillStyle = '#F2E3C4'; c.fill(); c.restore();
      for(i = 0; i < 30; i++){ var q = rnd(i, 5) * 2 * PI, d = Math.sqrt(rnd(i, 6)); ball(c, Math.cos(q) * d * r * 0.62, Math.sin(q) * d * r * 0.72 + r * 0.05, r * (0.05 + 0.035 * rnd(i, 7)), '#E9E4F6'); } c.restore(); }

    /* the slope: pressure from one end of the tube to the other. No slope, no stream */
    function slope(c){
      var q = G.strip, n = G.nar, C = ends(), px = n ? 11.5 : 13.5, x = q.x + (n ? 34 : 46), w = q.w - (n ? 50 : 70), y = q.y + (n ? 30 : 42), h = q.h - (n ? 48 : 70), top = 2.4, v = speed(), i; card(c, q.x, q.y, q.w, q.h, n ? 9 : 8, PAPER); text(c, !n && q.w < 350 ? 'Pressure' : 'Pressure along the tube', q.x + (n ? 10 : 14), q.y + (n ? 14 : 20), n ? 12.5 : 15, INK, 'left', 900); function Y(p){ return y + h * (1 - p / top); }
      [0, 1, 2].forEach(function(k){ c.strokeStyle = k ? 'rgba(60,90,110,.16)' : 'rgba(40,60,75,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(k)); c.lineTo(x + w, Y(k)); c.stroke(); text(c, String(k), x - 7, Y(k), px, '#4A5B66', 'right', 700); }); text(c, cap(C.A), x, y + h + (n ? 9 : 14), px, INK, 'left', 900); text(c, cap(C.B), x + w, y + h + (n ? 9 : 14), px, INK, 'right', 900);
      var parts = C.cut ? [[0, 0.47, V.pA, V.pA], [0.53, 1, V.pB, V.pB]] : [[0, 1, V.pA, V.pB]]; parts.forEach(function(p){ c.beginPath(); c.moveTo(x + w * p[0], Y(0)); c.lineTo(x + w * p[0], Y(p[2])); c.lineTo(x + w * p[1], Y(p[3])); c.lineTo(x + w * p[1], Y(0)); c.closePath(); c.fillStyle = lg(c, 0, y, 0, y + h, ['rgba(122,47,158,.50)', 'rgba(122,47,158,.14)']); c.fill(); c.strokeStyle = PRE; c.lineWidth = n ? 3 : 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * p[0], Y(p[2])); c.lineTo(x + w * p[1], Y(p[3])); c.stroke(); });
      if(!C.cut) for(i = 0; i < 5; i++){ var u = (((i / 5 + off[0] / (G.P.len)) % 1) + 1) % 1, r = n ? 4 : 5.5; c.globalAlpha = clamp(u * 10, 0, 1) * clamp((1 - u) * 10, 0, 1); ball(c, x + w * u, Y(mix(V.pA, V.pB, u)) - r - 1, r, '#2FA36F'); c.globalAlpha = 1; } else text(c, 'cut', x + w * 0.5, Y(0) - (n ? 9 : 12), px, '#6E4A22', 'center', 900);
      var d = Math.abs(V.pA - V.pB), hi = Math.max(V.pA, V.pB), lo = Math.min(V.pA, V.pB), bx = V.pA > V.pB ? x + w + (n ? 7 : 10) : x + w + (n ? 7 : 10); if(d > 0.05){ c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(bx - 4, Y(hi)); c.lineTo(bx, Y(hi)); c.lineTo(bx, Y(lo)); c.lineTo(bx - 4, Y(lo)); c.stroke(); } pill(c, d < 0.05 ? 'no difference' : 'difference ' + f1(d) + ' MPa', q.x + q.w - (n ? 6 : 10), q.y + (n ? 14 : 20), PRE, 'right', n ? 11.5 : 13);
    }

    function plantOf(c){
      var st = S.st, C = ends(), P = G.P, v = speed(), n = G.nar, q, tb, wait = S.q && !S.q.done; if(st.kind === 'spring') { fruitEnd(c); leafEnd(c); } else { leafEnd(c); fruitEnd(c); }
      tb = tube(c, P, { a: V.a, b: V.b, pA: V.pA, pB: V.pB, off: off[0], cut: C.cut, w: G.w, wood: st.kind === 'spring', dry: st.kind === 'dry' }); trade(c, P, tb, 0.09, C.cut ? 0 : v, 0); trade(c, P, tb, 0.91, C.cut ? 0 : -v, 1); bursts(c, P, tb);
      q = at(P, 0.24, -G.w * 0.26); gauge(c, G.gA.x, G.gA.y, G.gA.r, V.pA, n ? at(P, 0.16, -G.w * 0.26) : q); gauge(c, G.gB.x, G.gB.y, G.gB.r, V.pB, n ? at(P, 0.80, -G.w * 0.26) : at(P, 0.74, -G.w * 0.26));
      // the stream: an arrow along the tube and its speed
      var sp = G.sp, a = Math.abs(v), px = n ? 13 : 16.5; if(wait) pill(c, 'sap: press Check', sp.x, sp.y, FLOW, 'center', px * 0.92); else if(a < 0.02) pill(c, n ? 'no flow' : C.cut ? 'nothing gets across' : 'the sap stands still', sp.x, sp.y, '#4A5B66', 'center', px); else { pill(c, M.fixed(a, 2) + ' m/h', sp.x, sp.y, FLOW, 'center', px); var L = (n ? 44 : 74) + a * (n ? 14 : 34), z = v > 0 ? 1 : -1, ay = sp.y + (n ? 27 : 34); if(n) arrow(c, sp.x, z > 0 ? sp.y + 17 : sp.y + 55, sp.x, z > 0 ? sp.y + 55 : sp.y + 17, 6 + Math.min(8, a * 6), FLOW); else arrow(c, sp.x - z * L / 2, ay - z * L * 0.18, sp.x + z * L / 2, ay + z * L * 0.18, 8 + a * 11, FLOW); }
      // names of the two tubes, on the picture
      if(!n){ [['phloem', 0.80, -G.w * 0.95 - 17, SUG], ['xylem', 0.93, G.w * 0.84 + 17, WAT]].forEach(function(z){ q = at(P, z[1], z[2]); pill(c, z[0], q[0], q[1], z[3], 'center', 14); }); } else { [[W1(0.86), sp.y + 74, 0.74, -G.w * 0.36, SUG], [W1(0.22), G.gB.y - 44, 0.60, G.w * 0.42, WAT]].forEach(function(z){ q = at(P, z[2], z[3]); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(z[0], z[1]); c.lineTo(q[0], q[1]); c.stroke(); c.strokeStyle = z[4]; c.lineWidth = 2; c.stroke(); ball(c, q[0], q[1], 3.5, z[4]); }); pill(c, 'phloem', W1(0.86), sp.y + 74, SUG, 'center', 11.5); pill(c, 'xylem', W1(0.22), G.gB.y - 44, WAT, 'center', 11.5); }
      if(!S.q || S.st.view === 'plant') slope(c);
    }
    function W1(f){ return G.W * f; }

    /* Test yourself: the tube drawn straight, one for each plant or sink in the question */
    function tubeV(t){ var q = S.q, d = q && q.done; if(t.one || t.cut) return 0; if(t.run) return X.K * 0.6; if(!d) return 0; var a = t.pA != null ? t.pA : t.qA, b = t.pB != null ? t.pB : t.qB; return X.K * (a - b); }
    function tubesOf(c){
      var p = S.q.p, d = S.q.done, n = G.nar; p.tubes.forEach(function(t, i){
        var R = G.rows[i], a = t.pA != null ? t.pA : d ? t.qA : null, b = t.pB != null ? t.pB : d ? t.qB : null, v = tubeV(t), w = G.w, y = R.y, m = R.m, tb = tube(c, R.P, { a: 1.5, b: 1.5, pA: 0.9, pB: 0.9, off: off[i], cut: t.cut, w: w }), lx = n ? 8 : 14, ly = y - Math.max(G.gr + (n ? 12 : 18), w * 0.95 + (n ? 4 : 20)), px = n ? 12.5 : 15.5;
        if(!t.mute){ gauge(c, n ? G.gr + 6 : G.gr + 18, y, G.gr, a, [m + 6, y - w * 0.26]); if(!t.one) gauge(c, G.W - (n ? G.gr + 6 : G.gr + 18), y, G.gr, b, [G.W - m - 6, y - w * 0.26]); }
        pill(c, t.A.replace(/^(an?|the) /, ''), lx, ly, INK, 'left', px); if(t.B) pill(c, t.B.replace(/^(an?|the) /, ''), G.W - lx, ly, INK, 'right', px);
        var ny = y + w * 0.95 + (n ? 12 : 17); if(t.nA && ny < G.H - 6){ pill(c, t.nA, t.one ? G.W / 2 : m + 2, ny, WAT, t.one ? 'center' : 'left', n ? 11 : 14); if(t.nB) pill(c, t.nB, G.W - m - 2, ny, WAT, 'right', n ? 11 : 14); }
        if(Math.abs(v) > 0.02){ var z = v > 0 ? 1 : -1, L = clamp(50 + Math.abs(v) * 40, 50, R.P.len * 0.4); arrow(c, G.W / 2 - z * L / 2, ly + 2, G.W / 2 + z * L / 2, ly + 2, 7 + Math.min(9, Math.abs(v) * 7), FLOW); } else if(d && !t.one) pill(c, t.cut ? 'phloem cut' : 'no flow', G.W / 2, ly, '#4A5B66', 'center', px); else if(t.cut) pill(c, 'phloem cut', G.W / 2, ly, '#6E4A22', 'center', px);
      });
    }
    function paint(){
      if(!G) return; var c = cx; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(S.st.view === 'tubes'){ if(G.rows) tubesOf(c); return; } if(G.P) plantOf(c);
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, o; if(st.view === 'tubes'){ cv.setAttribute('aria-label', 'A sieve tube beside xylem, drawn straight. ' + q.p.tubes.map(function(t){ return t.A + (t.pA != null ? ' at ' + f1(t.pA) + ' MPa' : '') + (t.B ? ', ' + t.B + (t.pB != null ? ' at ' + f1(t.pB) + ' MPa' : '') : ''); }).join('. ') + '.'); return; }
      o = X.state(st.kind, st.a, st.b); cv.setAttribute('aria-label', 'A plant cut open along one sieve tube. ' + cap(o.A) + ': ' + f1(o.pA) + ' MPa. ' + cap(o.B) + ': ' + f1(o.pB) + ' MPa. ' + (q && !q.done ? 'The sap waits for Check.' : o.v ? 'Sap runs to the ' + o.to + ' at ' + M.fixed(Math.abs(o.v), 2) + ' meters an hour.' : 'The sap does not move.'));
      if(!q){ if(moving()){ cause.say(X.line({ kind: st.kind, a: st.a, b: st.b, did: st.did, id: st.id, now: [V.pA, V.pB] })); return; } cause.say(X.line(st)); say(cause.text()); }
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-sf-a', text: 'Drag the sugar', side: 'below', at: function(){ if(!G || !G.P) return [0, 0]; var x0 = G.nar ? 82 : 104, x1 = G.nar ? G.W - 82 : 104 + Math.min(340, G.W * 0.30); return [mix(x0, x1, (S.st.a - X.LO) / (X.HI - X.LO)), 74]; } });
    var tour = K.tour({ key: 'gbi-sf', label: 'Show me how', steps: [
      { id: 'a', text: 'Load more sugar at the leaf. Water follows, and the gauge climbs. Watch the sap.', target: function(){ return kA.el.querySelector('.tk2-knob'); } },
      { id: 'preset-high', text: 'Now make the pressure high at both ends. Does the sap run faster?', target: function(){ return pre.querySelector('[data-id="high"]'); } },
      { id: 'b', text: 'Let the fruit take sugar out. Its pressure falls, and the sap starts to run.', target: function(){ return kB.el.querySelector('.tk2-knob'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q) preset('sun'); tour.start(true); }
    var ref = el('div', 'sf-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">The words</h3><p><b>Source:</b> a part that gives sugar to the phloem. <b>Sink:</b> a part that takes it out. The same part can be one in summer and the other in spring.</p><p><b>Pressure flow:</b> sap is pushed from the end with more pressure to the end with less.</p>' +
        '<h3 class="ls-title-l">From sugar to pressure</h3><p>Water moves between the xylem and the tube until both have the same water potential Ψ. The rest is Ψ = Ψs + Ψp, so the pressure is Ψp = Ψ − Ψs. At 20 °C each mol/L of sucrose gives Ψs = −2.44 MPa.</p>' +
        T.dataTable(['Beside the', 'Ψ of the xylem'], [['leaf', '−0.8 MPa'], ['fruit', '−0.5 MPa'], ['leaf, dry soil', '−1.5 MPa'], ['fruit, dry soil', '−1.0 MPa'], ['bud, spring', '−0.4 MPa'], ['root, spring', '−0.2 MPa']], 'Chosen for this plant') +
        '<h3 class="ls-title-l">Speed</h3><p>Speed = 0.9 m/h for each MPa of difference. That comes from one morning glory vine: 0.49 MPa between its ends and sap at 0.44 m/h (Knoblauch and others, 2016). Longer or narrower tubes give less.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One tube stands for thousands, drawn far too wide and too short. The rule for Ψs is rough for sap this thick: the real pressure would be somewhat higher. Pumps at the leaf need ATP. Along the way none is spent on pushing.</p><p>In dry soil many plants load more sugar and win back some pressure. Here the sugar stays as you set it. After a cut, sugar slowly piles up above it and runs out below. That takes days, so the gauges do not show it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'sf-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|mL|MPa|m\/h|m|hours?|days?|weeks?)\b)/g, '$1\u00A0'); }
    function stOf(p){ return p.type === 'set' ? { view: 'plant', kind: p.kind, a: p.a, b: p.b, id: null, did: null } : { view: 'tubes', kind: 'tomato' }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; BU = []; off = [0, 0, 0]; cut(); G = null; bg = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'sf-form'), msg = el('div', 'sf-msg'), sol = el('ol', 'sf-sol'), act = el('div', 'sf-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'sf-num', '<span class="sf-lab">Your answer</span><span class="sf-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'sf-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sf-op', '<input type="radio" name="sf-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(set) return [S.st.a, S.st.b]; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : (Math.abs(p.key - Math.round(p.key)) < 0.0005 ? String(Math.round(p.key)) : M.fixed(p.key, Math.abs(p.key) < 0.5 && p.unit === 'g/mL' ? 3 : 2).replace(/0+$/, '')).replace('-', '−');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown){ S.st.a = p.way[0]; S.st.b = p.way[1]; } Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? p.solution[0].replace(/^One way: /, '').replace(/\.$/, '') : 'your two ends do it') : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'sf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    s.add('about', el('div', 'sf-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__sf = { S: S, G: function(){ return G; }, V: V, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, set: function(a, b){ S.st.a = a; S.st.b = b; S.st.id = null; S.st.did = 'a up'; sync(); words(); run(); } };
  });
})();
