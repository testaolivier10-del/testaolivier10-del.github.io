/* Food Label Lab (nutrition/tools/food-label-lab.html): docs/tools-v2-food-label-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: every number on a label is for one serving. Tab 1: food moves from an invented package into a dish. The printed
   label never changes; the slip beside it says what is in the dish. Tab 2: two foods on a balance, so that they are compared at
   the same weight. No reader's intake, no goal, no day total, no food called good or bad.

   A is what the picture shows now (A.a servings in the dish, A.g grams on the left pan). The food, the slip, the jars and the
   words all read A, so they cannot disagree while the food is moving. Model: NtrMath.foodLabelLab. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.foodLabelLab, FX = window.LevlFx;
  if(!T || !X) return;
  var SLUG = 'food-label-lab', esc = T.esc, PI = Math.PI, NUT = X.NUT;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function toward(v, t, d){ return v < t ? Math.min(t, v + d) : Math.max(t, v - d); }
  // one color per nutrient, everywhere: ink for words, two tones for what is in the jar
  var COL = { sodium: ['#1D4E89', '#F4F8FC', '#B9CFE4'], fiber: ['#6B4410', '#D9AE6B', '#A97634'], sugar: ['#9C1B54', '#FFE3EE', '#F0A9C6'], calcium: ['#0A5F55', '#E9F6F2', '#A5D3C8'], fat: ['#7A5200', '#FFE79A', '#E9BE45'], iron: ['#7E2F16', '#C46A45', '#8E3F20'], potassium: ['#5B3A91', '#EADFF8', '#BDA3E2'], vitd: ['#A03D00', '#FFD9A8', '#F29A3F'] };
  var INK = '#2B2118';

  /* ================================================================ drawing: pieces of food, 0,0 in the middle, about 20 across */
  var PIECE = {
    ring: function(c){ c.lineWidth = 6.6; c.strokeStyle = '#B9751F'; c.beginPath(); c.ellipse(0, 0.8, 6.4, 5.6, 0, 0, 7); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#E9AE52'; c.beginPath(); c.ellipse(0, 0, 6.4, 5.6, 0, 0, 7); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,238,196,.9)'; c.beginPath(); c.arc(0, -0.4, 7.2, 3.5, 5.3); c.stroke(); },
    cluster: function(c){ [[-4, 2, 6], [4, 3, 6.4], [0, -4, 6.4], [6, -3, 4], [-6, -4, 3.6]].forEach(function(q, i){ c.beginPath(); c.arc(q[0], q[1] + 1, q[2] + 0.7, 0, 7); c.fillStyle = '#6E3F16'; c.fill(); c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fillStyle = ['#B97634', '#A9672A', '#C98A45', '#D9A562', '#B97634'][i]; c.fill(); }); c.fillStyle = '#F3DDB0'; [[-3, -3], [3, 1], [1, -7], [-6, 3], [7, 3]].forEach(function(q){ c.beginPath(); c.ellipse(q[0], q[1], 2.3, 1.1, q[0], 0, 7); c.fill(); }); },
    cracker: function(c){ c.beginPath(); c.rect(-8.6, -7.8, 17.2, 17.2); c.fillStyle = '#A9681F'; c.fill(); c.beginPath(); c.rect(-8.6, -8.8, 17.2, 17); c.fillStyle = '#EDBE6E'; c.fill(); c.strokeStyle = '#C98A35'; c.lineWidth = 1.2; c.setLineDash([2, 1.6]); c.stroke(); c.setLineDash([]); c.fillStyle = '#B87A2A'; for(var i = -1; i < 2; i++) for(var j = -1; j < 2; j++){ c.beginPath(); c.arc(i * 4.6, j * 4.6 - 0.4, 0.9, 0, 7); c.fill(); } },
    popcorn: function(c){ [[-4.4, 1.6, 5], [4.2, 2, 5.2], [0, -4, 5.6], [0.6, 4, 4.4]].forEach(function(q, i){ c.beginPath(); c.arc(q[0], q[1] + 0.9, q[2] + 0.6, 0, 7); c.fillStyle = '#D8B66A'; c.fill(); c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fillStyle = ['#FFF6DC', '#FFF1CB', '#FFFBEF', '#FBE6AE'][i]; c.fill(); }); c.beginPath(); c.arc(0.4, 0.8, 1.7, 0, 7); c.fillStyle = '#C98A2B'; c.fill(); },
    bread: function(c){ function p(d){ c.beginPath(); c.moveTo(-13 + d, 11 - d); c.lineTo(-13 + d, -3); c.bezierCurveTo(-19 + d, -13 + d, -6, -16 + d, 0, -13 + d); c.bezierCurveTo(6, -16 + d, 19 - d, -13 + d, 13 - d, -3); c.lineTo(13 - d, 11 - d); c.closePath(); } p(0); c.fillStyle = '#96571E'; c.fill(); p(2); c.fillStyle = '#F2D6A0'; c.fill(); c.fillStyle = 'rgba(170,115,50,.4)'; for(var i = 0; i < 14; i++){ c.beginPath(); c.ellipse(-8 + rnd(i, 1) * 16, -8 + rnd(i, 2) * 15, 1.2, 0.8, 0, 0, 7); c.fill(); } }
  };
  function slice(c, i, name){ // one of eight pizza slices, its tip at 0,0, pointing out along the middle of its angle
    var a0 = i * PI / 4, a1 = a0 + PI / 4, R = 100, k;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fillStyle = '#C98336'; c.fill();
    c.save(); c.clip(); c.beginPath(); c.arc(0, 0, R - 5, 0, 7); c.lineWidth = 9; c.strokeStyle = '#E2A654'; c.stroke(); c.beginPath(); c.arc(0, 0, R - 11, 0, 7); c.fillStyle = '#C23A1E'; c.fill(); c.beginPath(); c.arc(0, 0, R - 15, 0, 7); c.fillStyle = '#F6CF6B'; c.fill();
    c.fillStyle = 'rgba(255,240,180,.75)'; for(k = 0; k < 7; k++){ var r = 18 + rnd(i * 9 + k, 1) * 62, a = a0 + rnd(i * 9 + k, 2) * PI / 4; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 8, 4.5, a, 0, 7); c.fill(); }
    [[0.5, 66], [0.28, 40], [0.76, 44]].forEach(function(q, j){ var a = a0 + q[0] * PI / 4, x = Math.cos(a) * q[1], y = Math.sin(a) * q[1]; if(/Vegetable|Mushroom/.test(name) && j){ c.beginPath(); c.arc(x, y, 7, 0, 7); c.fillStyle = j > 1 && !/Mush/.test(name) ? '#4F8A3A' : '#E9D9BE'; c.fill(); c.lineWidth = 2; c.strokeStyle = j > 1 && !/Mush/.test(name) ? '#2F6325' : '#9A7B52'; c.stroke(); } else if(j === 0 || /Tomato/.test(name)){ c.beginPath(); c.arc(x, y, 9.5, 0, 7); c.fillStyle = '#D8442B'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#A92C18'; c.stroke(); c.fillStyle = '#F3A184'; c.beginPath(); c.arc(x - 2, y - 2, 2.6, 0, 7); c.fill(); } else { c.save(); c.translate(x, y); c.rotate(a + j); c.beginPath(); c.ellipse(0, 0, 9, 4.6, 0, 0, 7); c.fillStyle = '#4C8A35'; c.fill(); c.restore(); } });
    c.restore(); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); c.moveTo(0, 0); c.lineTo(Math.cos(a1) * R, Math.sin(a1) * R); c.lineWidth = 2; c.strokeStyle = 'rgba(120,55,15,.55)'; c.stroke();
  }
  var ICE = { 'Vanilla ice cream': ['#FFF3CF', '#F2DDA2'], 'Chocolate ice cream': ['#8A5638', '#643A22'], 'Strawberry ice cream': ['#F9B9C4', '#E58D9F'], 'Coffee ice cream': ['#D2A97E', '#B08256'], 'Oat frozen dessert': ['#F1DFC2', '#D8BD93'] };
  function scoop(c, r, col, i){ var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col[0]); g.addColorStop(1, col[1]); c.beginPath(); for(var k = 0; k <= 14; k++){ var a = k / 14 * 2 * PI, q = r * (1 + (rnd(k % 14, i + 3) - 0.5) * 0.09); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.95); } c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(90,60,25,.28)'; c.stroke(); c.fillStyle = 'rgba(110,75,30,.35)'; for(k = 0; k < 6; k++){ c.beginPath(); c.arc((rnd(k, i) - 0.5) * r * 1.4, (rnd(k, i + 1) - 0.5) * r * 1.3, r * 0.045, 0, 7); c.fill(); } }

  /* ---- packages and dishes: the hollow as a polygon (0,0 the middle of the foot, up is minus), and the two lips it pours over */
  function sym(half){ var o = half.slice(); for(var i = half.length - 1; i >= 0; i--) o.push([-half[i][0], half[i][1]]); return o; }
  var VES = {
    bottle: { w: 88, h: 236, in: sym([[34, -4], [39, -8], [41, -16], [41, -128]].concat([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(function(t){ return [13 + 14 * (1 + Math.cos(PI * t)), -128 - 62 * t]; }), [[13, -232]])), lipR: [13, -232], lipL: [-13, -232] },
    carton: { w: 100, h: 214, in: sym([[45, -4], [45, -176]]).slice(0, 4), lipR: [45, -170], lipL: [-45, -176] },
    box: { w: 122, h: 190, in: sym([[57, -4], [57, -184]]).slice(0, 4), lipR: [57, -184], lipL: [-57, -184] },
    jug: { w: 142, h: 170, in: sym([[40, -5], [47, -8], [51, -17], [54, -60], [58, -160]]), lipR: [58, -160], lipL: [-58, -160] },
    bowl: { w: 196, h: 96, in: sym([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(function(t){ return [32 + 62 * Math.sin(t * PI / 2), -6 - 84 * (1 - Math.cos(t * PI / 2))]; })), lipR: [94, -90], lipL: [-94, -90] }
  };
  function rot(p, th){ var s = Math.sin(th), c = Math.cos(th); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
  function areaBelow(P, y){ // the area of a polygon under a level line
    var a = 0, first = null, last = null, n = P.length; function add(x, yy){ if(last){ a += last[0] * yy - x * last[1]; } else first = [x, yy]; last = [x, yy]; }
    for(var i = 0; i < n; i++){ var p = P[i], q = P[(i + 1) % n], ip = p[1] >= y, iq = q[1] >= y; if(ip) add(p[0], p[1]); if(ip !== iq){ var t = (y - p[1]) / (q[1] - p[1]); add(p[0] + (q[0] - p[0]) * t, y); } }
    if(first) a += last[0] * first[1] - first[0] * last[1]; return Math.abs(a) / 2;
  }
  function level(v, th, f){ var P = v.in.map(function(p){ return rot(p, th); }), lo = 1e9, hi = -1e9; P.forEach(function(p){ lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }); if(f <= 0.0005) return hi + 2; var A0 = areaBelow(P, lo - 1) * Math.min(1, f), a = lo, b = hi; for(var i = 0; i < 18; i++){ var m = (a + b) / 2; if(areaBelow(P, m) > A0) a = m; else b = m; } return (a + b) / 2; }
  var TILT = {};
  function tiltFor(kind, f, dir){ // the least tilt at which what is left runs over the lip
    var q = Math.round(clamp(f, 0.02, 1) * 30), key = kind + dir + q; if(TILT[key] != null) return TILT[key]; var v = VES[kind], lip = dir > 0 ? v.lipR : v.lipL, th = 0;
    for(; th < 2.5; th += 0.03) if(level(v, th * dir, q / 30) <= rot(lip, th * dir)[1] + 1) break; return (TILT[key] = th * dir);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function inn(f, up){ return (f.dish === 'plate' ? (up ? 'On' : 'on') : up ? 'In' : 'in') + ' the ' + f.dish; }
    function solid(f){ return f.art === 'pizza' || f.art === 'pint'; }
    var EX = { serve: { kind: 'serve', f: X.FOODS[0], n: 1, cap: 3.5 }, weigh: { kind: 'weigh', p: X.PAIRS[0], g: 40 } }, tab = 'serve', S = { mode: 'explore', q: null, st: EX.serve }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, PAT = {};

    /* ---- the stage */
    var WHY = { serve: 'Every number on a label is for one serving', weigh: 'Compare foods at the same weight, not per serving' };
    var stage = el('div', 'fl-stage'), head = K.head({ purpose: WHY.serve, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'serve', items: [{ value: 'serve', label: 'Serve the food', short: 'Serve' }, { value: 'weigh', label: 'Compare two foods', short: 'Compare' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'fl-scene', '<svg class="fl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), papers = el('div', 'fl-papers'); scene.appendChild(papers); var layer = K.layer(scene);
    var below = el('div', 'fl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the numbers say' }), why = el('div', 'fl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'fl-bar'); bar.setAttribute('role', 'group'); layer.el.appendChild(bar);
    function paintBar(){
      var w = S.st.kind === 'weigh', list = w ? X.PAIRS : X.FOODS, cur = w ? S.st.p : S.st.f; bar.setAttribute('aria-label', w ? 'Foods to compare' : 'Food'); bar.innerHTML = '';
      list.forEach(function(o){ var b = el('button', 'fl-chip', esc(w && G && G.ph && o.short ? o.short : o.tab)); b.type = 'button'; b.setAttribute('aria-label', o.tab); b.setAttribute('aria-pressed', String(o.id === cur.id)); b.addEventListener('click', function(){ if(w) EX.weigh = { kind: 'weigh', p: o, g: o.a.per }; else EX.serve = { kind: 'serve', f: o, n: 1, cap: o.sv }; first(); tour.did('food'); show(EX[tab]); T.event('nutrition-tool-use', { tool: SLUG, what: o.id }); var q = bar.querySelector('[aria-pressed="true"]'); if(q) q.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    var kN = null, kG = null;
    function makeKnobs(){ // the range changes with the food, so the knob is made again for each one
      [kN, kG].forEach(function(k){ if(k) k.el.remove(); }); kN = kG = null; var st = S.st, on = !S.q || S.q.p.type === 'make' && !S.q.done; if(!on || !G || !G.strip) return;
      if(st.kind === 'serve'){ var f = st.f, top = S.q ? Math.min(f.sv, 5) : f.sv; kN = K.drag(layer, { key: 'ntr-fl-n', label: 'Servings ' + inn(f), min: 0, max: Math.round(top / f.step), step: 1, value: Math.round(st.n / f.step), track: trackOf(), chip: false, valuetext: function(v){ return X.servings(v * f.step); }, onInput: function(v){ st.n = v * f.step; first(); tour.did('serve'); if(S.q) S.q.touched(); change(); } }); }
      else kG = K.drag(layer, { key: 'ntr-fl-g', label: st.p.a.name + ' in the left bowl, in grams', min: 0, max: st.p.max / 5, step: 1, value: Math.round(st.g / 5), track: trackOf(), chip: false, valuetext: function(v){ return v * 5 + ' grams'; }, onInput: function(v){ st.g = v * 5; first(); tour.did('weigh'); change(); } });
    }
    function trackOf(){ var t = G.track; return [t[0], t[1], t[2], t[1]]; }
    function knob(){ return kN || kG; }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600, q = S.q; if(vw >= 1000){ scene.style.height = ''; return; }
      if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(q ? 330 : 316, vh - 64) + 'px'; return; } // a phone on its side: the whole picture fits one screen
      if(q){ var w = S.st.kind === 'weigh', rows = w ? 0 : S.st.f.rows.length + 1; scene.style.height = (w ? (ph ? 400 : 470) : (ph ? 168 + 104 + rows * 25 : 300 + 110 + rows * 27) + (q.p.type === 'make' ? (ph ? 76 : 80) : 8)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), vw < 350 ? 662 : ph ? 626 : 620, vw < 350 ? 662 : ph ? 650 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var st = S.st, q = S.q, ph = W < 560, side = !!q && st.kind !== 'weigh' && W >= 600, wide = !side && (W >= 860 && W / H > 1.55 || W >= 600 && W / H > 1.9), bar0 = q ? 0 : 54, on = !q || q.p.type === 'make' && !q.done, g = { W: W, H: H, ph: ph, wide: wide, side: side, strip: on ? (ph ? 76 : H < 400 ? 78 : 88) : 0, low: H < (side ? 460 : 400) && W > 560, weigh: st.kind === 'weigh' };
      var pad = ph ? 8 : 18;
      if(side){ // Test yourself on a wide stage: the food on the left, the label and one jar on the right
        g.stripY = H - g.strip; g.floor = H - g.strip - (g.strip ? 22 : 44); g.back = g.floor - Math.min(120, H * 0.18); g.obj = { x: pad, y: 40, w: W * 0.57 - pad, floor: g.floor }; g.lab = { x: W * 0.6, y: 16, w: W * 0.4 - pad, h: g.floor - 40 }; g.jar = { x: W * 0.7, w: W * 0.2, floor: g.floor - 14, h: 200 }; if(g.low){ g.obj.w = W * 0.46; g.jar = { x: W * 0.475, w: W * 0.12, floor: g.floor, h: Math.min(170, g.floor - 96) }; }
      } else if(wide){
        g.floor = H - g.strip - 34; g.back = g.floor - Math.min(96, H * 0.17); g.stripY = H - g.strip;
        if(g.weigh){ g.bal = { x: W * 0.5, y: bar0 ? 62 : 20, w: W * 0.44, floor: g.floor }; g.pa = { x: pad, y: bar0 + 12, w: W * 0.165 }; g.pb = { x: W - pad - W * 0.165, y: bar0 + 12, w: W * 0.165 }; g.ja = { x: W * 0.228, w: Math.min(84, W * 0.066) }; g.jb = { x: W * 0.772, w: g.ja.w }; g.jh = Math.min(200, H * 0.36); g.jf = g.floor; if(g.low){ var cw = W < 760 ? 0.19 : 0.155; g.jh = H * 0.3; g.pa.w = g.pb.w = W * cw; g.pb.x = W - pad - g.pb.w; g.bal.w = W * (W < 760 ? 0.36 : 0.42); if(W < 760){ g.ja.x = W * 0.262; g.jb.x = W * 0.738; } } }
        else { g.obj = { x: pad, y: bar0 + 8, w: W * 0.375, floor: g.floor }; g.lab = { x: W * 0.4, y: 14, w: W * 0.335, h: g.floor }; if(st.f.dual){ g.obj.w = W * 0.33; g.lab.x = W * 0.35; g.lab.w = W * 0.39; } g.jar = { x: W * 0.745, w: W * 0.245, floor: g.floor, h: Math.min(230, (g.floor - 60) * 0.56) }; if(g.low){ g.obj.w = W * 0.38; g.lab.x = W * 0.405; g.lab.w = W * 0.37; g.jar.x = W * 0.79; g.jar.w = W * 0.2; if(W < 760){ g.lab.w = W * 0.575; g.jar.h = 0; /* the slip still gives every percent */ } } }
      } else {
        var lab0;
        if(g.weigh){ var bh = q ? H * 0.5 : H - bar0 - g.strip - (ph ? 216 : 250); g.bal = { x: W / 2, y: bar0 + (ph ? 10 : 16), w: W * (ph ? 0.9 : 0.74), floor: bar0 + bh }; g.floor = g.bal.floor; g.stripY = g.floor + 14; lab0 = g.strip ? g.stripY + g.strip + 10 : g.floor + 26; g.pa = { x: pad, y: lab0, w: W * (ph ? 0.33 : 0.3) }; g.pb = { x: W - pad - W * (ph ? 0.33 : 0.3), y: lab0, w: W * (ph ? 0.33 : 0.3) }; g.jh = H - lab0 - (ph ? 54 : 62); g.jf = H - (ph ? 32 : 38); g.ja = { x: W * 0.425, w: Math.min(74, W * 0.13) }; g.jb = { x: W * 0.575, w: g.ja.w }; g.back = g.floor - 42; }
        else { var nr = q ? st.f.rows.length + 1 : 5, need = ph ? 104 + nr * 25 : 118 + nr * 27, oh = ph ? (q ? clamp(H - need - g.strip - 34, 168, 300) : 178) : Math.max(190, H - need - g.strip - bar0 - 40); if(!ph) oh = Math.min(oh, 360);
          var jarBelow = ph && !q; g.obj = { x: pad, y: bar0 + 6, w: W - 2 * pad, floor: bar0 + oh }; g.floor = g.obj.floor; g.back = g.floor - (ph ? 34 : 58); g.stripY = g.floor + 14; lab0 = g.strip ? g.stripY + g.strip + 8 : g.floor + 26;
          if(jarBelow){ g.lab = { x: pad, y: lab0, w: W - 2 * pad, h: need }; g.jar = { x: pad, w: W - 2 * pad, floor: H - 30, h: Math.max(66, H - 30 - lab0 - 206) }; if(H - lab0 < 290){ /* a short phone: the jars stay small, never on the label */ g.jar.h = Math.max(56, g.jar.h); } }
          else { var jw = ph ? 78 : W * (q ? 0.2 : 0.36); g.lab = { x: pad, y: lab0, w: W - 2 * pad - jw - 12, h: H - lab0 - 10 }; g.jar = { x: W - pad - jw, w: jw, floor: H - (ph ? 34 : 44), h: Math.min(ph ? 150 : 210, H - lab0 - (ph ? 70 : 84)) }; } }
      }
      g.track = [g.weigh ? (ph ? 34 : W * 0.2) : wide ? 46 : 34, g.stripY + (ph ? 42 : g.low ? 40 : 46), g.weigh ? (ph ? W - 34 : W * 0.8) : W - (ph ? 34 : 46)]; 
      G = g; bg = null; SPR = {}; PAT = {}; if(!g.weigh) placeVessels(); else placeBalance(); paintBar(); bar.hidden = !!q; makeKnobs(); paperHtml(); fitJar(); if(document.fonts && G.lab) bg = null; paint(); [cue].forEach(function(c){ if(c.active()) c.place(); });
    }
    function fitJar(){ // on a phone the jars take what the label leaves
      if(!G || G.weigh || !G.jar) return; var p = papers.querySelector('.fl-lab'); if(!p) return; var h = p.offsetHeight, fs = parseFloat(getComputedStyle(p).fontSize); var tp = p.querySelector('.fl-top'), cells = p.querySelectorAll('.fl-c:not(.is-sl),.fl-top .fl-row,.fl-nf-s'); while((G.lab.h && h > G.lab.h || tp.scrollWidth > tp.clientWidth + 1 || [].some.call(cells, function(x){ return x.scrollWidth > x.clientWidth + 1; })) && fs > (G.W < 350 ? 9 : 10.5)){ fs -= 0.5; p.style.setProperty('--fs', fs + 'px'); p.style.fontSize = fs + 'px'; h = p.offsetHeight; }
      if(G.side && G.low) return;
      if(G.side){ G.jar.h = clamp(G.jar.floor - 16 - h - 62, 60, 210); return; } if(G.wide){ p.style.top = Math.max(G.low ? 54 : 12, Math.min(G.floor + 12 - h, (G.floor - h) / 2 + 6)) + 'px'; return; }
      if(G.ph && !S.q){ var free = G.H - (G.lab.y + h); G.jar.floor = G.H - 24; G.jar.h = Math.max(44, free - 66); }
    }
    function placeVessels(){
      var o = G.obj, f = S.st.f, hgt = o.floor - o.y, kinds = { tea: ['bottle', 'jug'], soup: ['carton', 'bowl'] }[f.art] || ['box', 'bowl'], a = VES[kinds[0]], b = VES[kinds[1]];
      if(solid(f)){ if(f.art === 'pizza'){ var R = Math.min(o.w * 0.207, hgt * 0.62), sq = Math.min(0.56, hgt * 0.78 / (2 * R)); G.piz = { R: R, sq: sq, x0: o.x + o.w * 0.25, x1: o.x + o.w * 0.755, y: o.floor - R * sq - 4 }; } else { var n = Math.round(f.sv / f.step), hb = n > 6 ? 78 : 64, hd = n > 6 ? 116 : 98, k = Math.min(hgt / 176, o.w / (2 * (hb + hd) + 14), 1.8), L = o.x + o.w / 2 - (hb + hd + 5) * k; G.ice = { k: k, x0: L + hb * k, x1: L + (2 * hb + 10 + hd) * k, y: o.floor, n: n }; } return; }
      var gap = 26, tot = a.w + b.w + gap, k2 = Math.min((hgt - 6) / Math.max(a.h * 1.06, b.h + 90), (o.w - 10) / tot, 1.75), L = o.x + o.w / 2 - tot / 2 * k2; G.v = { p: kinds[0], d: kinds[1], k: k2, x0: L + a.w / 2 * k2, x1: L + (a.w + gap + b.w / 2) * k2 - (kinds[1] === 'jug' ? 8 * k2 : 0), y: o.floor };
    }
    function placeBalance(){ var b = G.bal, h = b.floor - b.y; G.b = { x: b.x, top: b.y + h * 0.16, arm: b.w * 0.33, floor: b.floor, rope: h * 0.46, k: Math.min(h * 0.62 / 196, b.w * 0.27 / 100) }; }

    /* ================================================================ what the picture shows now */
    var A = { a: 1, pz: 0, dz: 0, th: 0, dth: 0, hold: 0, it: [], g: 0, tilt: 0, bits: [], mark: null }, raf = 0, last = 0, now0 = 0, seen = true;
    function goal(){ return S.st.n; }
    function reset(){ // everything where it belongs, at once
      var st = S.st, i; A.pz = A.dz = A.hold = 0; A.th = A.dth = 0; A.mark = null;
      if(st.kind === 'serve'){ A.it = []; if(solid(st.f)){ var N = Math.round(st.f.sv / st.f.step), k = Math.round(st.n / st.f.step); for(i = 0; i < N; i++) A.it.push({ p: i < k ? 1 : 0, w: 0 }); } A.a = st.n; }
      else { A.g = st.g; A.tilt = tip(); A.bits = []; }
    }
    function tip(){ var d = A.g - S.st.p.b.per; return clamp(d / S.st.p.b.per, -1, 0.7) * 0.2; }
    function settled(){ var st = S.st; return st.kind === 'serve' ? Math.abs(A.a - st.n) < 1e-6 && (!solid(st.f) || A.it.every(function(o){ return o.p === 0 || o.p === 1; })) : A.g === st.g && Math.abs(A.tilt - tip()) < 0.002; }
    function change(){
      var st = S.st; if(K.reduced()){ var was = st.kind === 'serve' ? A.a : A.g, now = st.kind === 'serve' ? st.n : st.g, m = now - was; reset(); if(Math.abs(m) > 1e-6) A.mark = (m > 0 ? '+' : '−') + (st.kind === 'serve' ? X.servings(Math.abs(m)) : X.num(Math.abs(m)) + ' g'); slip(); words(); paint(); return; }
      if(solid(st.f || {})){ var k = Math.round(st.n / st.f.step), d = 0, gap = st.f.art === 'pint' ? 0.26 : 0.14; A.it.forEach(function(o, i){ var t = i < k ? 1 : 0; if(o.t !== t){ o.t = t; o.w = now0 + (d++) * gap; } }); if(d > 1){ var L = A.it.filter(function(o){ return o.t === 0 && o.p > 0; }).reverse(); L.forEach(function(o, i){ o.w = now0 + i * gap; }); } }
      run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    var wasSet = true;
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ reset(); slip(); words(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; var st = S.st, a0 = A.a, g0 = A.g;
      if(st.kind === 'serve'){
        if(solid(st.f)){ A.it.forEach(function(o){ if(o.t != null && o.p !== o.t && now0 >= o.w) o.p = toward(o.p, o.t, dt / 0.62); }); A.a = A.it.reduce(function(q, o){ return q + (o.p >= 0.72 ? 1 : 0); }, 0) * st.f.step; }
        else {
          var d = st.n - A.a, out = d > 1e-6, back = d < -1e-6; if(out || back) A.hold = 0.22; else A.hold = Math.max(0, A.hold - dt);
          var wantP = out || A.hold > 0 && A.dir > 0 ? 1 : 0, wantD = back || A.hold > 0 && A.dir < 0 ? 1 : 0; if(out) A.dir = 1; if(back) A.dir = -1;
          A.pz = toward(A.pz, A.dz > 0.02 ? 0 : wantP, dt / 0.3); A.dz = toward(A.dz, A.pz > 0.02 ? 0 : wantD, dt / 0.3);
          var tp = tiltFor(G.v ? G.v.p : 'box', frac(0), 1), td = tiltFor(G.v ? G.v.d : 'bowl', frac(1), -1); A.th += (tp - A.th) * Math.min(1, dt * 14); A.dth += (td - A.dth) * Math.min(1, dt * 14);
          if(out && A.pz >= 1 || back && A.dz >= 1) A.a = toward(A.a, st.n, dt * Math.max(st.cap * 0.5, Math.abs(d) * 2.2));
        }
      } else { A.g = toward(A.g, st.g, dt * Math.max(60, Math.abs(st.g - A.g) * 4)); if(Math.abs(A.g - st.g) < 0.01) A.g = st.g; var tt = tip(); A.v = (A.v || 0) + ((tt - A.tilt) * 60 - (A.v || 0) * 9) * dt; A.tilt += A.v * dt; if(Math.abs(tt - A.tilt) < 0.0006 && Math.abs(A.v) < 0.003){ A.tilt = tt; A.v = 0; } }
      if(A.a !== a0 || A.g !== g0){ slip(); words(); } var ok = settled(); if(ok && !wasSet){ slip(); words(true); } wasSet = ok;
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function frac(dish){ var st = S.st; return dish ? clamp(A.a / st.cap, 0, 1) * 0.94 : clamp((st.f.sv - A.a) / st.f.sv, 0, 1) * 0.93; }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function poly(c, P){ c.beginPath(); P.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
    function lin(c, x0, y0, x1, y1, st){ var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function chip(c, t, x, y, col, px, fill){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.2, h = px * 1.75, x0 = clamp(x - w / 2, 3, G.W - w - 3); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = fill || '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.fillStyle = fill ? '#fff' : col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.6, y + 0.8); return w; }
    function shadow(c, x, y, rx, ry, a){ var g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(60,32,8,' + (a || 0.34) + ')'); g.addColorStop(0.7, 'rgba(60,32,8,' + (a || 0.34) * 0.5 + ')'); g.addColorStop(1, 'rgba(60,32,8,0)'); c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }

    function drawBg(){ // a kitchen: tiles, a window, a rail with tools, a wooden counter
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, j; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); var b = G.back;
      c.fillStyle = lin(c, 0, 0, 0, b, [[0, '#DCEBE6'], [1, '#CBE0DA']]); c.fillRect(0, 0, W, b); var ts = G.ph ? 34 : 46; c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.75)'; for(j = 0; j * ts < b + ts; j++){ var y = b - j * ts; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for(i = -1; i * ts * 1.6 < W + ts; i++){ var x = (i + (j % 2) / 2) * ts * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - ts); c.stroke(); if(rnd(i, j) > 0.84){ c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x + 1, y - ts + 1, ts * 1.6 - 2, ts - 2); } } }
      c.fillStyle = 'rgba(40,70,64,.14)'; c.fillRect(0, b - 6, W, 6);
      c.fillStyle = lin(c, 0, b, 0, H, [[0, '#D9A868'], [0.12, '#E6BC80'], [1, '#D3A05C']]); c.fillRect(0, b, W, H - b); c.fillStyle = 'rgba(255,240,210,.55)'; c.fillRect(0, b, W, 2.5);
      c.strokeStyle = 'rgba(135,82,28,.2)'; c.lineWidth = 1.3; for(i = 0; i < (H - b) / 9; i++){ var yy = b + 8 + i * 9 + rnd(i, 1) * 5; for(var xx = -rnd(i, 2) * 200; xx < W; xx += 150 + rnd(i, xx) * 220){ c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 50, yy + (rnd(i, xx + 1) - 0.5) * 6, xx + 80 + rnd(i, xx + 3) * 90, yy); c.stroke(); } }
      if(G.strip){ var p = G.stripY, hh = G.strip; c.fillStyle = 'rgba(70,38,10,.25)'; rr(c, 8, p + 3, W - 16, hh - 8, 14); c.fill(); c.fillStyle = lin(c, 0, p, 0, p + hh, [[0, '#FFF9EC'], [1, '#F7EAD0']]); rr(c, 8, p, W - 16, hh - 8, 14); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#C79A5C'; c.stroke(); }
      var w = win(); if(w && w[3] >= 60){ c.fillStyle = 'rgba(40,60,60,.18)'; c.fillRect(w[0] - 9, w[1] - 5, w[2] + 20, w[3] + 18); }
      return v;
    }
    function win(){ if(G.low) return null; if(G.side) return G.piz ? null : [G.lab.x - 204, 24, 170, Math.min(120, G.floor - VES.bowl.h * 1.6 - 180)]; if(G.wide){ if(G.weigh) return null; var j = G.jar, top = G.floor - j.h - 58, h = Math.min(130, top - 40); return h > 56 ? [j.x + j.w * 0.2, 22, j.w * 0.6, h] : null; } if(G.ph || G.weigh) return null; return S.st.kind !== 'weigh' && G.obj && G.back > 130 && !solid(S.st.f) ? [G.W - 190, 22 + (S.q ? 0 : 44), 150, Math.min(110, G.back - (S.q ? 60 : 100))] : null; }
    function drawWindow(c){
      var w = win(); if(!w || w[3] < 60) return; var t = K.reduced() ? 12 : now0; c.save(); c.beginPath(); c.rect(w[0], w[1], w[2], w[3]); c.clip(); c.fillStyle = lin(c, 0, w[1], 0, w[1] + w[3], [[0, '#7FC0EA'], [1, '#D9F0F8']]); c.fillRect(w[0], w[1], w[2], w[3]);
      for(var i = 0; i < 3; i++){ var x = w[0] - 60 + ((i * 97 + t * (4 + i * 1.5)) % (w[2] + 120)), y = w[1] + 18 + i * w[3] * 0.18; c.fillStyle = 'rgba(255,255,255,.92)'; [[0, 0, 11], [13, -5, 14], [28, 0, 11], [14, 4, 12]].forEach(function(q){ c.beginPath(); c.arc(x + q[0], y + q[1], q[2] * (0.6 + i * 0.12), 0, 7); c.fill(); }); }
      c.fillStyle = '#8CBF6E'; c.beginPath(); c.moveTo(w[0], w[1] + w[3]); c.lineTo(w[0], w[1] + w[3] * 0.78); c.quadraticCurveTo(w[0] + w[2] * 0.35, w[1] + w[3] * 0.58, w[0] + w[2], w[1] + w[3] * 0.8); c.lineTo(w[0] + w[2], w[1] + w[3]); c.fill(); c.restore();
      c.lineWidth = 7; c.strokeStyle = '#FFFDF7'; c.strokeRect(w[0], w[1], w[2], w[3]); c.lineWidth = 4; c.beginPath(); c.moveTo(w[0] + w[2] / 2, w[1]); c.lineTo(w[0] + w[2] / 2, w[1] + w[3]); c.moveTo(w[0], w[1] + w[3] / 2); c.lineTo(w[0] + w[2], w[1] + w[3] / 2); c.stroke(); c.fillStyle = '#F1E8D6'; c.fillRect(w[0] - 10, w[1] + w[3] + 2, w[2] + 20, 8);
    }

    /* ---- what fills a package or a dish */
    var FILL = { tea: ['#E9A447', '#B5611C'], 'Berry drink': ['#C9537A', '#7E1F45'], 'Ginger drink': ['#EBCB76', '#C1923B'], 'Orange drink': ['#FFB347', '#E27A14'], soup: ['#C9803A', '#8F4C1A'], 'Tomato soup': ['#DB5836', '#A02F16'], 'Bean soup': ['#A9693D', '#6B3A1C'], 'Vegetable soup': ['#DDA33F', '#A86B1B'], 'Split pea soup': ['#A2AD4C', '#66752A'] };
    function fillCol(f){ return FILL[f.name] || FILL[f.art] || FILL.tea; }
    function sprite(art, r){ var key = art + r; if(SPR[key]) return SPR[key]; var k = (art === 'bread' ? 1.5 : 1) * G.pk, n = Math.ceil(34 * k * dpr), v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = n; c.scale(dpr * k, dpr * k); c.translate(17, 17); c.rotate(r * 0.8); PIECE[art](c); v.k = 34 * k; return (SPR[key] = v); }
    function pattern(art){ // a packed wall of pieces, drawn once
      if(PAT[art]) return PAT[art]; var v = document.createElement('canvas'), n = 180; v.width = v.height = n * dpr; var c = v.getContext('2d'); c.scale(dpr, dpr); c.fillStyle = { ring: '#C98A35', cracker: '#C98A35', popcorn: '#E8C983', cluster: '#7A4A1C' }[art]; c.fillRect(0, 0, n, n); var stp = 14 * G.pk; for(var y = 0, j = 0; y < n + stp; y += stp * 0.78, j++) for(var x = (j % 2) * stp / 2; x < n + stp; x += stp){ var sp = sprite(art, Math.floor(rnd(x, y) * 7)); c.drawImage(sp, x - sp.k / 2 + rnd(x, j) * 4, y - sp.k / 2, sp.k, sp.k); } return (PAT[art] = v);
    }
    function content(c, kind, th, f, food, dish){ // the filling of one vessel, level with the world however it is tilted. c is in the vessel's own frame
      if(f <= 0.001) return; var v = VES[kind], y = level(v, th, f), liq = food.art === 'tea' || food.art === 'soup', t = K.reduced() ? 0 : now0; c.save(); poly(c, v.in); c.clip(); c.rotate(-th);
      if(liq){
        var col = fillCol(food); c.fillStyle = lin(c, 0, y, 0, y + 170, [[0, col[0]], [1, col[1]]]); c.globalAlpha = food.art === 'tea' ? 0.9 : 1; c.fillRect(-260, y, 520, 520); c.globalAlpha = 1;
        if(food.art === 'soup') for(var i = 0; i < 46; i++){ var bx = -96 + rnd(i, 3) * 192, by = y + 6 + rnd(i, 4) * 170 + Math.sin(t * 0.8 + i) * 0.8; c.fillStyle = ['#7A3E12', '#E58A2B', '#7FA13C', '#F2C27A'][i % 4]; c.beginPath(); c.ellipse(bx, by, i % 4 === 1 ? 5 : 3.6, i % 4 === 1 ? 4 : 2.6, rnd(i, 5) * 3, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-260, y, 520, 2.6);
        if(dish && food.art === 'tea' && f > 0.06) for(i = 0; i < 3; i++){ var ix = -30 + i * 29, iy = y + 5 + Math.sin(t * 1.3 + i * 2) * 1.6; c.save(); c.translate(ix, iy); c.rotate(Math.sin(t * 0.7 + i) * 0.12 + i * 0.4); c.fillStyle = 'rgba(255,255,255,.42)'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; rr(c, -10, -10, 20, 20, 4); c.fill(); c.stroke(); c.restore(); }
      } else { var k = G.v.k, p = pattern(food.art); c.save(); c.beginPath(); c.moveTo(-260, y + 3); for(var q = -260; q <= 260; q += 12) c.lineTo(q, y + Math.sin(q * 0.9 + 1) * 3 - 2); c.lineTo(260, 520); c.lineTo(-260, 520); c.closePath(); c.clip(); c.scale(1 / k, 1 / k); for(var a = -2; a < 3; a++) for(var b2 = -3; b2 < 4; b2++) c.drawImage(p, a * 180, b2 * 180 + 30, 180, 180); c.restore(); }
      c.restore(); return y;
    }
    function packFront(c, kind, food){ // the package itself, cut open so that the food shows
      var n = food.name.toUpperCase().split(' '), l2 = n.pop(), l1 = n.join(' ');
      if(kind === 'bottle'){
        poly(c, VES.bottle.in); c.lineWidth = 3; c.strokeStyle = 'rgba(70,110,120,.8)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; rr(c, -32, -136, 6, 116, 3); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(70,110,120,.8)'; c.beginPath(); c.moveTo(-15, -222); c.lineTo(15, -222); c.moveTo(-14, -232); c.lineTo(14, -232); c.stroke();
        c.fillStyle = lin(c, -42, 0, 42, 0, [[0, '#E9774D'], [0.5, '#FFB07A'], [1, '#D9653C']]); c.fillRect(-41.5, -112, 83, 54); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-41.5, -112, 83, 3); c.fillRect(-41.5, -61, 83, 3); text(c, l1, 0, -94, 12.5, '#fff', 'center', 900, 'rgba(120,45,15,.75)'); text(c, l2, 0, -76, 14, '#fff', 'center', 900, 'rgba(120,45,15,.75)'); return;
      }
      var cart = kind === 'carton', w = cart ? 100 : 122, h = cart ? 176 : 186, x = -w / 2, col = cart ? ['#3F7D4E', '#5BA56C', '#2F6340'] : { ring: ['#C6541B', '#EE7F33', '#A34312'], cracker: ['#255F8F', '#3F86BC', '#1B486E'], popcorn: ['#A92540', '#D8475F', '#841A30'] }[food.art] || ['#C6541B', '#EE7F33', '#A34312'];
      c.save(); c.beginPath(); c.rect(x, -h, w, h); var wx = x + 14, wy = -h + 66, ww = w - 28, wh = h - 82; /* the cut out window */ c.moveTo(wx + 10, wy); c.lineTo(wx, wy + 12); c.lineTo(wx + 3, wy + wh - 8); c.lineTo(wx + 12, wy + wh); c.lineTo(wx + ww - 9, wy + wh - 2); c.lineTo(wx + ww, wy + wh - 12); c.lineTo(wx + ww - 3, wy + 9); c.lineTo(wx + ww - 13, wy - 1); c.closePath(); c.fillStyle = lin(c, x, 0, -x, 0, [[0, col[0]], [0.35, col[1]], [1, col[2]]]); c.fill('evenodd'); c.lineWidth = 4; c.strokeStyle = '#F4E8D2'; c.beginPath(); c.moveTo(wx + 10, wy); c.lineTo(wx, wy + 12); c.lineTo(wx + 3, wy + wh - 8); c.lineTo(wx + 12, wy + wh); c.lineTo(wx + ww - 9, wy + wh - 2); c.lineTo(wx + ww, wy + wh - 12); c.lineTo(wx + ww - 3, wy + 9); c.lineTo(wx + ww - 13, wy - 1); c.closePath(); c.stroke(); c.restore();
      text(c, l1, 0, -h + 24, l1.length > 9 ? 13 : 16, '#fff', 'center', 900, 'rgba(0,0,0,.28)'); text(c, l2, 0, -h + 44, l2.length > 7 ? 15.5 : 18, '#fff', 'center', 900, 'rgba(0,0,0,.28)');
      if(cart){ c.fillStyle = lin(c, x, 0, -x, 0, [[0, '#EFE7D6'], [1, '#CFC3AA']]); c.beginPath(); c.moveTo(x, -h); c.lineTo(x + 16, -h - 30); c.lineTo(-x - 30, -h - 30); c.lineTo(-x, -h + 2); c.closePath(); c.fill(); c.fillStyle = '#FBF6EA'; c.fillRect(x + 16, -h - 38, w - 46, 9); c.strokeStyle = 'rgba(80,60,30,.35)'; c.lineWidth = 1.4; c.strokeRect(x + 16, -h - 38, w - 46, 9); }
      else { c.fillStyle = col[2]; c.beginPath(); c.moveTo(x, -h); c.lineTo(x - 13, -h - 22); c.lineTo(x + 24, -h - 18); c.lineTo(x + 32, -h); c.closePath(); c.fill(); }
    }
    function packBack(c, kind){ if(kind === 'bottle'){ poly(c, VES.bottle.in); c.fillStyle = 'rgba(235,248,250,.55)'; c.fill(); return; } var w = kind === 'carton' ? 96 : 118, h = kind === 'carton' ? 176 : 186; c.fillStyle = '#E8DCC4'; c.fillRect(-w / 2, -h, w, h); c.fillStyle = 'rgba(90,60,25,.2)'; c.fillRect(-w / 2, -h, w, 26); }
    function dishBack(c, kind){ poly(c, VES[kind].in); c.fillStyle = 'rgba(240,250,252,.5)'; c.fill(); }
    function dishFront(c, kind){
      poly(c, VES[kind].in); c.lineWidth = 4; c.strokeStyle = 'rgba(88,128,142,.75)'; c.stroke();
      if(kind === 'jug'){ c.lineWidth = 9; c.strokeStyle = 'rgba(150,185,196,.85)'; c.beginPath(); c.moveTo(56, -138); c.bezierCurveTo(98, -140, 94, -52, 53, -50); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(88,128,142,.6)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, -46, -146, 7, 118, 3); c.fill(); }
      else { c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-82, -74); c.quadraticCurveTo(-74, -38, -50, -22); c.stroke(); c.fillStyle = 'rgba(120,155,166,.7)'; c.beginPath(); c.ellipse(0, -3, 36, 5, 0, 0, 7); c.fill(); }
      c.lineWidth = 5; c.strokeStyle = 'rgba(214,236,242,.95)'; c.beginPath(); c.moveTo(VES[kind].lipL[0], VES[kind].lipL[1]); c.lineTo(VES[kind].lipR[0], VES[kind].lipR[1]); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
    }
    function frameOf(kind, x, y, k, z, th, dir, to){ // where a vessel stands: at rest, or tilted with its lip over the other one
      var v = VES[kind], lip = dir > 0 ? v.lipR : v.lipL, e = ease(z), ang = th * e, L0 = [x + lip[0] * k, y + lip[1] * k], L = [mix(L0[0], to[0], e), mix(L0[1], to[1], e) - Math.sin(e * PI) * 14 * k], r = rot(lip, ang); return { th: ang, lip: L, ox: L[0] - r[0] * k, oy: L[1] - r[1] * k };
    }
    function drawVessels(c){
      var st = S.st, f = st.f, v = G.v, k = v.k, D = VES[v.d], P = VES[v.p]; G.pk = clamp(k * 0.85, 0.42, 1.1);
      var pf = frameOf(v.p, v.x0, v.y, k, A.pz, A.th || tiltFor(v.p, frac(0), 1), 1, [v.x1 - D.w * 0.2 * k, v.y - (D.h + 34) * k]), df = frameOf(v.d, v.x1, v.y, k, A.dz, A.dth || tiltFor(v.d, frac(1), -1), -1, [v.x0 + (v.p === 'bottle' ? 2 : 0) * k, v.y - (P.h + 16) * k]);
      function vessel(fr, kind, dish){ if(fr.th === 0) shadow(c, fr.ox + 6 * k, v.y + 1, VES[kind].w * 0.62 * k, 9 * k); else shadow(c, dish ? v.x1 : v.x0, v.y + 1, VES[kind].w * 0.4 * k, 6 * k, 0.16); c.save(); c.translate(fr.ox, fr.oy); c.scale(k, k); c.rotate(fr.th); (dish ? dishBack : packBack)(c, kind); var y = content(c, kind, fr.th, frac(dish ? 1 : 0), f, dish); (dish ? dishFront : packFront)(c, kind, f); c.restore(); if(kind === 'bottle'){ var cx0 = v.x0 + 58 * k; c.fillStyle = '#1F6353'; rr(c, cx0, v.y - 9 * k, 24 * k, 11 * k, 3 * k); c.fill(); c.fillStyle = '#3E9C86'; c.beginPath(); c.ellipse(cx0 + 12 * k, v.y - 9 * k, 12 * k, 4 * k, 0, 0, 7); c.fill(); } return y == null ? fr.oy - 8 * k : fr.oy + y * k; }
      var ys = vessel(df, v.d, true), yp;
      var out = A.pz >= 1 && st.n > A.a + 1e-6, back = A.dz >= 1 && st.n < A.a - 1e-6; if(out) stream(c, pf.lip, [v.x1 + D.w * 0.02 * k, ys], f, 1); yp = vessel(pf, v.p, false); if(back) stream(c, df.lip, [v.x0, Math.max(yp, v.y - (P.h - 30) * k)], f, -1);
      if(f.art === 'soup' && A.a > 0.05 && !K.reduced() && A.dz === 0) steam(c, v.x1, ys, k);
      return { dish: [v.x1, v.y - D.h * k], pack: [v.x0, v.y - (P.h + (v.p === 'carton' ? 26 : 8)) * k] };
    }
    function stream(c, p, q, f, dir){
      var liq = f.art === 'tea' || f.art === 'soup', k = G.v.k, mx = mix(p[0], q[0], 0.72), my = p[1] - 5 * k, i; q = [q[0], Math.max(q[1], p[1] + 12)];
      function at(t){ var u = 1 - t; return [u * u * p[0] + 2 * u * t * mx + t * t * q[0], u * u * p[1] + 2 * u * t * my + t * t * q[1]]; }
      if(liq){ var col = fillCol(f); c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(mx, my, q[0], q[1]); c.lineWidth = 11 * k; c.strokeStyle = col[1]; c.stroke(); c.lineWidth = 7 * k; c.strokeStyle = col[0]; c.stroke(); c.lineWidth = 2 * k; c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([16 * k, 12 * k]); c.lineDashOffset = -now0 * 260 * k; c.stroke(); c.setLineDash([]);
        for(i = 0; i < 5; i++){ var a = (now0 * 2.3 + i / 5) % 1, d = (i - 2) * 9 * k; c.beginPath(); c.arc(q[0] + d * (0.5 + a), q[1] - Math.sin(a * PI) * 12 * k, 2.4 * k, 0, 7); c.fillStyle = col[0]; c.fill(); } }
      else for(i = 0; i < 16; i++){ var t = (now0 * 1.9 + i / 16 + rnd(i, 4) * 0.05) % 1, z = at(t), sp = sprite(f.art, i % 7); c.drawImage(sp, z[0] - sp.k / 2 + (rnd(i, 2) - 0.5) * 22 * k * t, z[1] - sp.k / 2, sp.k, sp.k); }
    }
    function steam(c, x, y, k){ var pf = FX && FX.puff ? FX.puff('#ffffff') : null; if(!pf) return; for(var i = 0; i < 7; i++){ var a = (now0 * 0.22 + i / 7) % 1, r = (12 + a * 26) * k; c.globalAlpha = 0.5 * Math.sin(a * PI) * clamp(A.a, 0, 1); c.drawImage(pf, x + (i - 3) * 17 * k + Math.sin(now0 + i * 2) * 7 * k - r, y - a * 74 * k - r, r * 2, r * 2); } c.globalAlpha = 1; }
    function drawPizza(c){
      var z = G.piz, R = z.R, f = S.st.f, i; // the open box, the plate, then eight slices: each keeps its place in the round
      shadow(c, z.x0, z.y + R * z.sq * 0.4, R * 1.3, R * z.sq * 1.05, 0.3); c.save(); c.translate(z.x0, z.y); var bw = R * 1.14, bh = R * z.sq * 1.12, lh = Math.min(R * 0.62, z.y - bh - (G.obj.y + 2)); if(lh > 22){ c.fillStyle = lin(c, 0, -bh - lh, 0, -bh, [[0, '#C9542E'], [1, '#E27647']]); c.beginPath(); c.moveTo(-bw * 0.94, -bh); c.lineTo(-bw * 1.0, -bh - lh); c.lineTo(bw * 1.0, -bh - lh); c.lineTo(bw * 0.94, -bh); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#8E3517'; c.stroke(); var px = clamp(lh * 0.32, 11, 21); text(c, f.name.toUpperCase(), 0, -bh - lh * 0.5, Math.min(px, bw * 1.7 / f.name.length * 1.45), '#FFF6E6', 'center', 900); }
      c.fillStyle = lin(c, 0, -bh, 0, bh, [[0, '#D9B27A'], [1, '#C89B5E']]); c.beginPath(); c.moveTo(-bw * 0.94, -bh); c.lineTo(bw * 0.94, -bh); c.lineTo(bw * 1.04, bh); c.lineTo(-bw * 1.04, bh); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#94683A'; c.stroke(); c.fillStyle = '#A97B45'; c.fillRect(-bw * 1.04, bh, bw * 2.08, 7); c.globalAlpha = 0.25; c.fillStyle = '#8A4B16'; c.beginPath(); c.ellipse(0, 0, R * 0.97, R * z.sq * 0.97, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.restore();
      shadow(c, z.x1, z.y + R * z.sq * 0.2, R * 1.3, R * z.sq * 1.16, 0.3); [[1.17, '#C9D6DA'], [1.14, '#F4F8F9'], [0.98, '#DCE6E9'], [0.96, '#EEF4F5']].forEach(function(q, j){ c.beginPath(); c.ellipse(z.x1, z.y + (j ? 0 : 5), R * q[0], R * z.sq * q[0], 0, 0, 7); c.fillStyle = q[1]; c.fill(); });
      A.it.map(function(o, j){ return [o, j]; }).sort(function(a, b){ return (a[0].p % 1 ? 1 : 0) - (b[0].p % 1 ? 1 : 0); }).forEach(function(q){ var o = q[0], j = q[1], e = ease(o.p), up = Math.sin(e * PI) * R * 0.62, a = (j + 0.5) * PI / 4, gap = R * 0.03; if(up > 1) shadow(c, mix(z.x0, z.x1, e) + Math.cos(a) * R * 0.55, z.y + Math.sin(a) * R * z.sq * 0.55 + 4, R * 0.3, R * 0.13, 0.2); c.save(); c.translate(mix(z.x0, z.x1, e) + Math.cos(a) * gap, z.y - up + Math.sin(a) * gap * z.sq - 3); c.scale(R / 100 * 0.94, R / 100 * 0.94 * z.sq); slice(c, j, f.name); c.restore(); });
      return { dish: [z.x1, z.y - R * z.sq * 1.17], pack: [z.x0, z.y - bh - Math.max(0, lh)] };
    }
    function drawPint(c){
      var z = G.ice, k = z.k, f = S.st.f, col = ICE[f.name] || ICE['Vanilla ice cream'], N = z.n, big = N > 6, r = (big ? 21 : 27) * k, i, left = A.it.filter(function(o){ return o.p < 0.12; }).length / N, tw = big ? 74 : 60, th = big ? 128 : 124;
      function tub(dx){ c.beginPath(); c.moveTo(-(tw - 9 + dx) * k, 0); c.lineTo((tw - 9 + dx) * k, 0); c.lineTo((tw + dx) * k, -th * k); c.lineTo(-(tw + dx) * k, -th * k); c.closePath(); }
      shadow(c, z.x0 + 5, z.y, tw * 1.25 * k, 10 * k); c.save(); c.translate(z.x0, z.y); tub(0); c.fillStyle = '#EFE7D8'; c.fill(); c.save(); tub(-3); c.clip(); var lv = -(8 + (th - 18) * left) * k; if(left > 0){ c.beginPath(); c.moveTo(-90 * k, lv); for(i = -90; i <= 90; i += 10) c.lineTo(i * k, lv + (left < 1 ? Math.sin(i * 0.12 + left * 9) * 5 * k : Math.sin(i * 0.05) * 2 * k)); c.lineTo(90 * k, 10); c.lineTo(-90 * k, 10); c.closePath(); c.fillStyle = lin(c, 0, lv, 0, 0, [[0, col[0]], [1, col[1]]]); c.fill(); c.lineWidth = 3 * k; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); } c.restore();
      c.save(); tub(0); var wx = -(tw - 17) * k, ww = (tw - 17) * 2 * k, wy = -th * 0.56 * k, wh = th * 0.48 * k; rr(c, wx, wy, ww, wh, 10 * k); c.restore(); c.beginPath(); c.moveTo(-(tw - 9) * k, 0); c.lineTo((tw - 9) * k, 0); c.lineTo(tw * k, -th * k); c.lineTo(-tw * k, -th * k); c.closePath(); c.moveTo(wx + 10 * k, wy); c.lineTo(wx, wy + 12 * k); c.lineTo(wx + 5 * k, wy + wh - 5 * k); c.lineTo(wx + ww - 6 * k, wy + wh); c.lineTo(wx + ww, wy + 9 * k); c.lineTo(wx + ww - 12 * k, wy - 2 * k); c.closePath(); c.fillStyle = lin(c, -tw * k, 0, tw * k, 0, [[0, '#4A78A8'], [0.4, '#7FB0DA'], [1, '#3A618C']]); c.fill('evenodd');
      c.fillStyle = '#F7F2E6'; c.fillRect(-(tw + 4) * k, -(th + 7) * k, (tw * 2 + 8) * k, 11 * k); c.strokeStyle = 'rgba(80,70,50,.35)'; c.lineWidth = 1.2; c.strokeRect(-(tw + 4) * k, -(th + 7) * k, (tw * 2 + 8) * k, 11 * k); var w = f.name.toUpperCase().split(' '); text(c, w[0], 0, -(th - 22) * k, (w[0].length > 8 ? 14 : 16) * k, '#fff', 'center', 900, 'rgba(20,45,75,.5)'); text(c, w.slice(1).join(' '), 0, -(th - 42) * k, (big ? 14 : 13.5) * k, '#fff', 'center', 900, 'rgba(20,45,75,.5)'); c.restore();
      // the bowl: scoops in rows, 3 2 1 (or 5 4 3)
      var B = VES.bowl, bk = k * (big ? 1.2 : 1.02); shadow(c, z.x1, z.y, 110 * bk, 10 * bk); c.save(); c.translate(z.x1, z.y); c.scale(bk, bk); dishBack(c, 'bowl'); c.restore(); function slotOf(n){ var rows = big ? [5, 4, 3] : [3, 2, 1], row = 0, m = n; while(m >= rows[row]){ m -= rows[row]; row++; } return [z.x1 + (m - (rows[row] - 1) / 2) * r * 1.72, z.y - 16 * bk - r - row * r * 1.42 - (row ? 0 : Math.pow(Math.abs(m - (rows[0] - 1) / 2), 1.6) * r * 0.22)]; }
      A.it.map(function(o, j){ return [o, j]; }).filter(function(q){ return q[0].p > 0.12; }).sort(function(a, b){ return (a[0].p < 1 ? 1 : 0) - (b[0].p < 1 ? 1 : 0) || a[1] - b[1]; }).forEach(function(q){ var o = q[0], j = q[1], e = ease((o.p - 0.12) / 0.88), T1 = slotOf(j), x = mix(z.x0 + 20 * k, T1[0], e), y = mix(z.y - (th + 22) * k, T1[1], e) - Math.sin(e * PI) * 34 * k; c.save(); c.translate(x, y); if(o.p < 1){ c.rotate(e * 0.7 - 0.4); c.strokeStyle = '#8C98A1'; c.lineWidth = 6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.7); c.lineTo(-r * 2.1, -r * 1.7); c.stroke(); } scoop(c, r, col, j); if(o.p < 1){ c.beginPath(); c.arc(0, 0, r * 1.06, PI, 2 * PI); c.closePath(); c.fillStyle = 'rgba(190,202,210,.92)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#77848D'; c.stroke(); } c.restore(); });
      c.save(); c.translate(z.x1, z.y); c.scale(bk, bk); dishFront(c, 'bowl'); c.restore(); return { dish: [z.x1, z.y - 110 * k], pack: [z.x0, z.y - (th + 12) * k] };
    }

    /* ---- jars: how much of one Daily Value */
    function grain(id){ var key = 'g' + id; if(PAT[key]) return PAT[key]; var v = document.createElement('canvas'), n = 90, col = COL[id]; v.width = v.height = n * dpr; var c = v.getContext('2d'); c.scale(dpr, dpr); c.fillStyle = col[2]; c.fillRect(0, 0, n, n); for(var i = 0; i < 520; i++){ var x = rnd(i, 1) * n, y = rnd(i, 2) * n, q = 1.1 + rnd(i, 3) * 1.5; c.fillStyle = i % 3 ? col[1] : 'rgba(255,255,255,.85)'; if(id === 'fiber' || id === 'iron'){ c.save(); c.translate(x, y); c.rotate(rnd(i, 4) * 3); c.fillStyle = i % 4 ? col[1] : '#8E5E24'; c.fillRect(-3, -0.8, 6, 1.6); c.restore(); } else c.fillRect(x, y, q, q); } return (PAT[key] = v); }
    function jar(c, x, floor, w, h, id, share, falling){ // share: the filled part of the glass
      var x0 = x - w / 2, y0 = floor - h, r = Math.min(12, w * 0.18), lv = floor - 4 - (h - 8) * clamp(share, 0, 1), i; shadow(c, x + 4, floor, w * 0.68, 7); rr(c, x0, y0, w, h, r); c.fillStyle = 'rgba(240,250,252,.62)'; c.fill();
      if(share > 0.002){ c.save(); rr(c, x0 + 3, y0 + 3, w - 6, h - 6, r - 2); c.clip(); c.beginPath(); c.moveTo(x0, floor); c.lineTo(x0, lv + 2); c.quadraticCurveTo(x, lv - Math.min(9, w * 0.13), x0 + w, lv + 2); c.lineTo(x0 + w, floor); c.closePath(); c.clip(); var g = grain(id); for(var a = x0; a < x0 + w; a += 90) for(var b = floor - 90; b > lv - 100; b -= 90) c.drawImage(g, a, b, 90, 90); c.fillStyle = lin(c, x0, 0, x0 + w, 0, [[0, 'rgba(0,0,0,.1)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.14)']]); c.fillRect(x0, y0, w, h); c.restore(); }
      if(falling && !K.reduced()){ c.fillStyle = COL[id][id === 'fiber' || id === 'iron' ? 2 : 1]; c.strokeStyle = COL[id][2]; for(i = 0; i < 16; i++){ var t = (now0 * 2.1 + i / 16) % 1, yy = mix(y0 - 24, lv - 2, t * t); c.beginPath(); c.rect(x + (rnd(i, 6) - 0.5) * w * 0.3, yy, 3, 3); c.fill(); c.lineWidth = 0.7; c.stroke(); } }
      rr(c, x0, y0, w, h, r); c.lineWidth = 2.6; c.strokeStyle = 'rgba(88,128,142,.85)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; rr(c, x0 + w * 0.13, y0 + 10, Math.max(3, w * 0.07), h - 24, 3); c.fill(); c.fillStyle = 'rgba(150,186,198,.95)'; rr(c, x0 - 3, y0 - 5, w + 6, 8, 4); c.fill();
    }
    var TOP = 1.8; // a jar holds 180% of the Daily Value
    function drawJars(c){
      var j = G.jar, st = S.st, q = S.q, ids = q ? (q.p.nut && q.p.nut !== 'kcal' && q.p.type !== 'claim' ? [q.p.nut] : []) : X.MAIN; if(!j || !ids.length || j.h < 40) return;
      var n = ids.length, cw = j.w / n, w = Math.min(cw * 0.74, 96, j.h * 0.62 + 14), hid = q && !q.done && !(q.p.type === 'make' && q.show), px = G.ph ? 12.5 : clamp(cw * 0.17, 12.5, 16), ly = j.floor - 4 - (j.h - 8) / TOP;
      ids.forEach(function(id, i){ var x = j.x + cw * (i + 0.5), show = st.f.n[id] * A.a / X.DV[id] * 100, p = hid ? 0 : show, said = hid ? 0 : st.f.n[id] * Math.round(A.a / st.f.step) * st.f.step / X.DV[id] * 100; jar(c, x, j.floor, w, j.h, id, p / 100 / TOP, !hid && !settled() && goal() > A.a && st.f.n[id] > 0); chip(c, hid ? '?' : Math.round(said + 1e-9) + '%', x, j.floor - j.h - (G.ph ? 17 : 22), COL[id][0], px, null); var nm = NUT[id].name.charAt(0).toUpperCase() + NUT[id].name.slice(1), np = G.ph ? (cw < 80 ? 11 : 12) : clamp(cw * 0.155, 12, 15); (cw < 80 && n > 1 && !G.ph ? nm.split(' ') : [nm]).forEach(function(t, m){ text(c, t, x, j.floor + (G.ph ? 13 : 15) + m * 13, np, COL[id][0], 'center', 900, 'rgba(250,232,200,.9)'); }); });
      c.lineWidth = 2.5; c.setLineDash([7, 5]); c.strokeStyle = INK; c.beginPath(); c.moveTo(j.x + (cw - w) / 2 - 6, ly); c.lineTo(j.x + j.w - (cw - w) / 2 + 6, ly); c.stroke(); c.setLineDash([]); var one = n === 1, t = '100% DV'; c.font = '900 ' + (G.ph ? 11 : 12.5) + 'px ' + font; var tw = c.measureText(t).width + 10, tx = one ? j.x + j.w / 2 : j.x + cw; rr(c, tx - tw / 2, ly - 9, tw, 18, 5); c.fillStyle = INK; c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, tx, ly + 0.8);
    }

    /* ---- the balance */
    var SLOTS = {}, WT = { ring: 1.5, cracker: 3, popcorn: 1, cluster: 3, bread: 25 }; // grams of one drawn piece
    function slots(art, bowlW){ // where each piece of a pile lies: from the bottom of the bowl up
      if(SLOTS[art]) return SLOTS[art]; if(art === 'bread') return (SLOTS[art] = [[-22, -37, 0.2], [24, -36, 0.8], [0, -52, 0.5], [-24, -76, 0.3]]); var big = art === 'bread', d = big ? 40 : art === 'cracker' ? 15 : art === 'ring' ? 13.5 : art === 'popcorn' ? 13 : 19, o = [], y = -16, row = 0; while(o.length < 100 && row < 14){ var half = big ? 30 : y > -84 ? [38, 60, 74, 83, 88, 91][Math.min(5, Math.floor((-y - 8) / 13))] - d * 0.4 : Math.max(0, 88 - (-y - 84) * 1.5), n = Math.max(1, Math.floor(half * 2 / d)); for(var i = 0; i < n; i++) o.push([(i - (n - 1) / 2) * d + (rnd(i, row) - 0.5) * 3, y - (rnd(i, row + 3)) * 3 - (big ? 24 : 0), rnd(i * 7 + row, 5)]); y -= d * (big ? 0.5 : 0.62); row++; } return (SLOTS[art] = o);
    }
    function pile(c, art, g, k){ var n = g / WT[art], L = slots(art); if(g === S.st.g || art === S.st.p.b.art && g === S.st.p.b.per) n = Math.round(n); var i, full = Math.floor(n + 1e-6), kk = art === 'bread' ? 1.9 : 1; G.pk = clamp(k * 0.92, 0.3, 2.4) * kk; for(i = 0; i < Math.min(L.length, Math.ceil(n - 1e-6)); i++){ var p = L[i], a = i < full ? 1 : n - full, dy = K.reduced() ? 0 : (1 - a) * 60, sp = sprite2(art, Math.floor(p[2] * 7), G.pk); c.globalAlpha = Math.min(1, a * 2); c.drawImage(sp, p[0] * k - sp.k / 2, (p[1] - dy) * k - sp.k / 2, sp.k, sp.k); } c.globalAlpha = 1; }
    function sprite2(art, r, k){ var key = art + r + '@' + k.toFixed(3); if(SPR[key]) return SPR[key]; var n = Math.ceil(38 * k * dpr), v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = n; c.scale(dpr * k, dpr * k); c.translate(19, 19); c.rotate(art === 'bread' ? (r - 3) * 0.05 : r * 0.8); PIECE[art](c); v.k = 38 * k; return (SPR[key] = v); }
    function drawBalance(c){
      var b = G.b, p = S.st.p, th = A.tilt, k = b.k, ex = Math.cos(th) * b.arm, ey = Math.sin(th) * b.arm, i, met = lin(c, b.x - 40, 0, b.x + 40, 0, [[0, '#A9772A'], [0.4, '#F2D184'], [1, '#8C5E1C']]); // left down when it is heavier: th > 0
      shadow(c, b.x, b.floor, b.arm * 0.55, 9); c.fillStyle = met; rr(c, b.x - b.arm * 0.36, b.floor - 13, b.arm * 0.72, 13, 6); c.fill(); rr(c, b.x - b.arm * 0.2, b.floor - 22, b.arm * 0.4, 11, 5); c.fill(); c.beginPath(); c.moveTo(b.x - 9, b.floor - 18); c.lineTo(b.x - 5, b.top); c.lineTo(b.x + 5, b.top); c.lineTo(b.x + 9, b.floor - 18); c.closePath(); c.fill();
      c.save(); c.translate(b.x, b.top); c.lineWidth = 2; c.strokeStyle = 'rgba(80,50,15,.6)'; c.fillStyle = '#FFF9EC'; var dr = Math.min(38, b.arm * 0.22); c.beginPath(); c.arc(0, 14, dr, 0.18 * PI, 0.82 * PI); c.lineTo(0, 14); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 14 + dr - 8); c.lineTo(0, 14 + dr); c.lineWidth = 3; c.strokeStyle = '#0A6B4A'; c.stroke(); c.rotate(-th * 2.2); c.beginPath(); c.moveTo(-2.5, 0); c.lineTo(0, 14 + dr - 3); c.lineTo(2.5, 0); c.closePath(); c.fillStyle = '#A3260F'; c.fill(); c.restore();
      c.save(); c.translate(b.x, b.top); c.rotate(-th); c.fillStyle = lin(c, 0, -8, 0, 8, [[0, '#F7DD9C'], [0.5, '#C9953F'], [1, '#8C5E1C']]); c.beginPath(); c.moveTo(-b.arm, -3); c.quadraticCurveTo(-b.arm * 0.4, -12, 0, -11); c.quadraticCurveTo(b.arm * 0.4, -12, b.arm, -3); c.lineTo(b.arm, 3); c.quadraticCurveTo(0, 14, -b.arm, 3); c.closePath(); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#6F480F'; c.stroke(); c.restore(); c.beginPath(); c.arc(b.x, b.top, 8, 0, 7); c.fillStyle = '#7A5014'; c.fill(); c.beginPath(); c.arc(b.x - 2, b.top - 2, 3, 0, 7); c.fillStyle = '#F8E3AE'; c.fill();
      [[-1, p.a, A.g], [1, p.b, p.b.per]].forEach(function(q){ var x = b.x + q[0] * ex, y = b.top - q[0] * ey * -1 * -1 * 1; y = b.top + (q[0] < 0 ? ey : -ey); var pan = y + b.rope, pw = 78 * k; c.strokeStyle = '#8C6A34'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - pw, pan); c.moveTo(x, y); c.lineTo(x + pw, pan); c.stroke(); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = '#7A5014'; c.fill();
        c.fillStyle = lin(c, x - pw, 0, x + pw, 0, [[0, '#B98431'], [0.35, '#F6DC9E'], [1, '#96671F']]); c.beginPath(); c.moveTo(x - pw - 8, pan - 2); c.lineTo(x + pw + 8, pan - 2); c.quadraticCurveTo(x + pw * 0.7, pan + 15 * k + 5, x, pan + 15 * k + 5); c.quadraticCurveTo(x - pw * 0.7, pan + 15 * k + 5, x - pw - 8, pan - 2); c.closePath(); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#6F480F'; c.stroke();
        c.save(); c.translate(x, pan); c.scale(k, k); dishBack(c, 'bowl'); c.restore(); c.save(); c.translate(x, pan); pile(c, q[1].art, q[2], k); c.scale(k, k); dishFront(c, 'bowl'); c.restore(); chip(c, X.num(q[2], 0) + ' g', x, Math.min(pan + 15 * k + (G.ph ? 20 : 26), b.floor - 3), '#5A3A0C', G.ph ? 14 : 17); });
      if(A.g === p.b.per && Math.abs(th) < 0.01) chip(c, 'same weight', b.x, b.top - (G.ph ? 20 : 26), '#0A6B4A', G.ph ? 13 : 15, '#0A6B4A');
      // the two jars, on one scale
      var N = p.nut, top = Math.max(p.max / p.a.per * p.a.amt, p.b.amt) * 1.06, hid = S.q && !S.q.done, av = A.g / p.a.per * p.a.amt, px = G.ph ? 12.5 : 15; if(S.q) top = Math.max(p.b.per / p.a.per * p.a.amt, p.b.amt) * 1.15;
      [[G.ja, av, p.a], [G.jb, p.b.amt, p.b]].forEach(function(q, m){ jar(c, q[0].x, G.jf, q[0].w, G.jh, N, hid ? 0 : q[1] / top, !hid && !m && S.st.g > A.g + 0.01); chip(c, hid ? '?' : X.amt(N, +q[1].toFixed(NUT[N].unit === 'mg' ? 0 : 1)).replace(G.W < 350 ? ' mg' : '\n', ''), q[0].x, G.jf - G.jh - (G.ph ? 16 : 22), COL[N][0], G.ph ? 11.5 : px); }); if(!G.ph && !G.low) text(c, NUT[N].name, (G.wide ? G.ja.x : (G.ja.x + G.jb.x) / 2), G.jf + 17, 14.5, COL[N][0], 'center', 900, 'rgba(250,232,200,.9)'); if(G.wide && !G.low) text(c, NUT[N].name, G.jb.x, G.jf + 17, 14.5, COL[N][0], 'center', 900, 'rgba(250,232,200,.9)'); if(G.ph) text(c, NUT[N].name, (G.ja.x + G.jb.x) / 2, G.jf + 14, 12.5, COL[N][0], 'center', 900, 'rgba(250,232,200,.9)');
    }

    function drawStrip(c){
      if(!G.strip) return; var st = S.st, t = G.track, y = G.stripY, px = G.ph ? 14 : 16.5, i, f = st.f, span = t[2] - t[0];
      if(st.kind === 'serve'){ var top = S.q ? Math.min(f.sv, 5) : f.sv; text(c, (S.q ? 'Served: ' : f.act + ': ') + X.servings(st.n) + (st.n && !S.q ? ' (' + X.num(st.n * f.per, 0) + ' ' + f.u + ')' : ''), t[0] - (G.ph ? 14 : 18), y + (G.ph ? 15 : 17), px, INK, 'left', 900);
        for(i = 0; i <= top + 1e-9; i++){ var x = t[0] + span * i / top; c.fillStyle = '#8A6A3E'; c.fillRect(x - 1, t[1] + 9, 2, 7); if(!(top % 1 && i === Math.floor(top) && span * (top % 1) / top < 40)) text(c, String(i), x, t[1] + (G.ph || G.low ? 23 : 27), G.ph ? 11.5 : 13, '#5C4622', 'center', 800); } if(!S.q){ var wx = t[2], wt = 'whole ' + (f.pack === 'pizza' ? 'pizza' : f.pack); if(top % 1){ c.fillStyle = '#8A6A3E'; c.fillRect(wx - 1, t[1] + 9, 2, 7); } if(G.W >= 350) text(c, wt, wx - 27, y + (G.ph ? 15 : 17), G.ph ? 12 : 13.5, '#5C4622', 'right', 800); } }
      else { text(c, st.p.a.name + ' in the left bowl: ' + st.g + ' g', t[0] - (G.ph ? 14 : 0), y + (G.ph ? 15 : 17), px, INK, 'left', 900); for(i = 0; i <= st.p.max; i += 5){ var xx = t[0] + span * i / st.p.max, mj = i === st.p.a.per || i === st.p.b.per; c.fillStyle = mj ? INK : 'rgba(138,106,62,.6)'; c.fillRect(xx - 1, t[1] + 9, 2, mj ? 8 : 5); if(mj) text(c, G.ph || G.low ? i + ' g' : i === st.p.a.per ? 'its serving' : 'same as the right', xx, t[1] + (G.ph || G.low ? 23 : 28), G.ph ? 11.5 : 13, '#5C4622', 'center', 800); } }
    }
    function paint(){
      if(!G) return; var c = cx, st = S.st, q = S.q; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawWindow(c);
      if(st.kind === 'weigh') drawBalance(c);
      else { var at = st.f.art === 'pizza' ? drawPizza(c) : st.f.art === 'pint' ? drawPint(c) : drawVessels(c), px = G.ph ? 13 : 16; drawJars(c);
        if(q && q.p.type === 'claim') banner(c, q.p.claim, at.pack[0], at.pack[1]); if(q && q.p.h && q.p.n && A.pz === 0 && A.dz === 0) chip(c, q.p.h.t, at.dish[0], Math.max(16, at.dish[1] - 14), '#5A3A0C', px); if(A.mark && K.reduced()) chip(c, A.mark, at.dish[0], Math.max(66, at.dish[1] - 14), '#5A3A0C', px); }
      drawStrip(c);
    }
    function banner(c, t, x, y){ var px = G.ph ? 12.5 : 16; c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.8, h = px * 2, x0 = clamp(x - w / 2, 4, G.W - w - 4), y0 = Math.max(4, y - h - 4); c.fillStyle = '#FFD84D'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w, y0); c.lineTo(x0 + w - 8, y0 + h / 2); c.lineTo(x0 + w, y0 + h); c.lineTo(x0, y0 + h); c.lineTo(x0 + 8, y0 + h / 2); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#8A6200'; c.stroke(); c.fillStyle = '#3B2A00'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x0 + w / 2, y0 + h / 2 + 1); }

    /* ================================================================ paper: the printed label, and the slip for what is in the dish */
    function paperHtml(){
      var st = S.st, q = S.q, p = q && q.p; papers.innerHTML = ''; if(!G) return;
      if(st.kind === 'weigh'){ [[st.p.a, G.pa], [st.p.b, G.pb]].forEach(function(o){ var d = el('div', 'fl-paper fl-card' + (G.ph || G.low ? ' is-ph' : ''), '<b class="fl-card-n">' + esc(o[0].name) + '</b><span class="fl-nf-t">Nutrition Facts</span><span class="fl-row"><span>Serving size</span><b>' + o[0].per + ' g</b></span><span class="fl-row is-thick"><span>' + NUT[st.p.nut].label + '</span><b>' + X.amt(st.p.nut, o[0].amt).replace(' ', '&nbsp;') + '</b></span>'); d.style.left = o[1].x + 'px'; d.style.top = o[1].y + 'px'; d.style.width = o[1].w + 'px'; papers.appendChild(d); }); return; }
      var f = st.f, ids = q ? f.rows : X.MAIN, dual = !!f.dual, tight = dual && G.lab.w < 375, slipOn = !q, h = ''; var d2 = el('div', 'fl-lab' + (dual ? ' is-dual' : '') + (tight ? ' is-tight' : '') + (G.W < 350 ? ' is-xs' : '') + (slipOn ? ' has-slip' : '') + (G.ph ? ' is-ph' : '')); d2.setAttribute('role', 'group'); d2.setAttribute('aria-label', 'Nutrition Facts label' + (slipOn ? ' and what is ' + inn(f) : '')); var rows = ids.length + 3, A2 = dual ? 6 : 3;
      h += '<i class="fl-back" style="grid-area:1/1/' + (rows + 1) + '/' + A2 + '"></i>' + (slipOn ? '<i class="fl-slip" style="grid-area:1/' + (A2 + 1) + '/' + (rows + 1) + '/' + (A2 + 3) + '"></i>' : '');
      h += '<div class="fl-top" style="grid-area:1/1/2/' + A2 + '"><span class="fl-nf-t">Nutrition Facts</span><span class="fl-nf-s">' + (f.about && G.W >= 350 ? 'about ' : '') + X.num(f.sv) + ' servings per container</span><span class="fl-row"><b>Serving size</b><b>' + esc(f.size) + '</b></span></div>';
      if(slipOn) h += '<div class="fl-stop" style="grid-area:1/' + (A2 + 1) + '/2/' + (A2 + 3) + '"><span>' + inn(f, 1) + '</span><b data-n></b></div>';
      var r = 2; if(dual){ h += '<span class="fl-hd" style="grid-area:2/2/3/4">' + (tight ? '' : 'per ') + 'serving</span><span class="fl-hd" style="grid-area:2/4/3/6">' + (tight ? '' : 'per ') + 'container</span>'; } else h += '<span class="fl-hd" style="grid-area:2/1/3/3">% Daily Value</span>'; if(slipOn) h += '<span class="fl-hd is-s" style="grid-area:2/' + (A2 + 1) + '/3/' + (A2 + 3) + '">% Daily Value</span>'; r = 3;
      function cell(cls, a, b, t, x){ return '<span class="' + cls + '" style="grid-area:' + r + '/' + a + '/' + (r + 1) + '/' + b + '"' + (x || '') + '>' + t + '</span>'; }
      h += cell('fl-c is-cal', 1, 2, 'Calories' + (dual ? '' : ' <b>' + X.num(f.kcal) + '</b>')) + (dual ? cell('fl-c is-cal is-r', 2, 4, '<b>' + f.kcal + '</b>') + cell('fl-c is-cal is-r', 4, 6, '<b>' + f.kcal * f.sv + '</b>') : cell('fl-c is-cal', 2, 3, '')); if(slipOn) h += cell('fl-c is-cal is-sl', A2 + 1, A2 + 3, '', ' data-kcal'); r++;
      var SM = '<span class="fl-smudge"><span class="tk2-sr">smudged</span></span>';
      ids.forEach(function(id, ix){ var N = NUT[id], one = X.amt(id, f.n[id]).replace(' ', '&nbsp;'), pc = X.percent(id, f.n[id]) + '%', ask = p && p.nut === id && !q.done; if(ask && p.hide === 'amt') one = SM; if(ask && p.hide === 'pct') pc = SM; if(ask && p.hide === 'amt' && false) pc = '';
        var on = (p && p.nut === id ? ' is-ask' : '') + (id === ids[ids.length - 1] ? ' is-last' : '');
        if(dual) h += cell('fl-c', 1, 2, tight && { fiber: 'Fiber', sugar: G.W < 350 ? 'Added' : 'Add. Sugars' }[id] || N.label) + cell('fl-c is-r', 2, 3, one) + cell('fl-c is-r is-p', 3, 4, pc) + cell('fl-c is-r is-d', 4, tight ? 6 : 5, X.amt(id, f.n[id] * f.sv).replace(' ', '&nbsp;')) + (tight ? '' : cell('fl-c is-r is-p', 5, 6, X.percent(id, f.n[id] * f.sv) + '%')); else h += cell('fl-c' + on, 1, 2, N.label + ' <b>' + one + '</b>') + cell('fl-c is-r is-p' + on, 2, 3, pc);
        if(slipOn) h += cell('fl-c is-sl is-r', A2 + 1, A2 + 2, '', ' data-a="' + id + '" style2') + cell('fl-c is-sl is-r is-p', A2 + 2, A2 + 3, '', ' data-p="' + id + '"'); r++; });
      d2.innerHTML = h.replace(/ style2/g, ''); d2.style.left = G.lab.x + 'px'; d2.style.top = G.lab.y + 'px'; d2.style.width = (q ? Math.min(G.lab.w, 420) : G.lab.w) + 'px'; if(q && G.lab.w > 440) d2.style.left = G.lab.x + (G.lab.w - 420) / 2 + 'px'; if(!G.ph) d2.style.setProperty('--fs', clamp(G.lab.w / (dual ? 28.5 : slipOn ? 24 : 21), 12.5, 19) + 'px'); papers.appendChild(d2); if(window.ResizeObserver) new ResizeObserver(function(){ if(d2.isConnected){ fitJar(); paint(); } }).observe(d2);
      ids.forEach(function(id){ d2.querySelectorAll('[data-a="' + id + '"],[data-p="' + id + '"]').forEach(function(x){ x.style.color = COL[id][0]; }); }); slip();
    }
    function slip(){ // numbers of the food that is in the dish at this moment
      var st = S.st; if(st.kind !== 'serve' || S.q) return; var f = st.f, a = A.a, near = Math.round(a / f.step) * f.step, o = X.serve(f, near), n = papers.querySelector('[data-n]'); if(!n) return; n.textContent = X.servings(near);
      papers.querySelector('[data-kcal]').innerHTML = '<b>' + X.num(o.kcal, 0) + '</b>'; X.MAIN.forEach(function(id){ var A1 = papers.querySelector('[data-a="' + id + '"]'), P1 = papers.querySelector('[data-p="' + id + '"]'); if(A1){ A1.innerHTML = X.amt(id, o.amt[id]).replace(' ', '&nbsp;'); P1.textContent = Math.round(o.pct[id] + 1e-9) + '%'; } });
    }

    /* ---- words */
    function words(done){
      var st = S.st, q = S.q, t; if(q){ cv.setAttribute('aria-label', st.kind === 'weigh' ? 'A balance with one serving of ' + st.p.a.name + ', ' + st.p.a.per + ' grams, on the left, and one serving of ' + st.p.b.name + ', ' + st.p.b.per + ' grams, on the right.' : st.f.name + '. ' + (q.p.h ? 'Served: ' + q.p.h.t + '.' : q.p.type === 'make' ? 'Served: ' + X.servings(st.n) + '.' : 'Nothing served.')); return; }
      if(st.kind === 'serve'){ var n = Math.round(A.a / st.f.step) * st.f.step; if(settled() && n === st.f.sv) cause.take(X.whole(st.f)); else cause.say(X.says(st.f, n)); var o = X.serve(st.f, n); t = X.servings(n) + ' of ' + st.f.name.toLowerCase() + ' ' + inn(st.f) + '. ' + X.MAIN.map(function(id){ return NUT[id].label + ' ' + X.amt(id, o.amt[id]) + ', ' + Math.round(o.pct[id]) + '% of the Daily Value'; }).join('. ') + '. The label still shows one serving.'; }
      else { var g = Math.round(A.g); cause.say(X.weighSays(st.p, g)); t = g + ' grams of ' + st.p.a.name.toLowerCase() + ' with ' + X.amt(st.p.nut, g / st.p.a.per * st.p.a.amt) + ' of ' + NUT[st.p.nut].name + ', against ' + st.p.b.per + ' grams of ' + st.p.b.name.toLowerCase() + ' with ' + X.amt(st.p.nut, st.p.b.amt) + '.'; }
      cv.setAttribute('aria-label', t); if(settled()) say(t); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(){ var k = knob(); return k && k.el.querySelector('.tk2-knob'); }
    function at(n){ if(!n) return [40, 40]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'ntr-fl', text: 'Drag to serve more', side: 'above', at: function(){ return at(knobEl()); } });
    var tour = K.tour({ key: 'ntr-fl', label: 'Show me how', steps: [
      { id: 'serve', text: 'Serve more than one serving. The label does not change. The slip beside it does.', target: function(){ return knobEl(); } },
      { id: 'food', text: 'Try another food. Look at its serving size before you look at anything else.', target: function(){ return bar; } },
      { id: 'weigh', text: 'Compare two foods: fill the left bowl until the balance is level, then compare.', target: function(){ return S.st.kind === 'weigh' ? knobEl() : tabs.el.querySelector('[data-v="weigh"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q && tab !== 'serve'){ tabs.value('serve'); tab = 'serve'; head.purpose(WHY.serve); show(EX.serve); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); show(EX[v]); head.purpose(WHY[v]); if(tour.active()) tour.place(); T.event('nutrition-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ S.st = st; G = null; reset(); wasSet = true; layout(true); words(); run(); }
    var ref = el('div', 'fl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q && st.kind === 'serve'){ var f = st.f, a = X.serve(f, st.n); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The numbers now</h3>' + T.dataTable(['', 'One serving', inn(f, 1), 'Daily Value'], [['Calories', X.num(f.kcal), X.num(a.kcal, 0), '']].concat(X.MAIN.map(function(id){ return [NUT[id].label, X.amt(id, f.n[id]), X.amt(id, a.amt[id]) + ' (' + Math.round(a.pct[id]) + '%)', X.amt(id, X.DV[id])]; })), f.name + ', ' + X.servings(st.n)); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Serving size:</b> the amount that all the numbers belong to. US law bases it on what people usually eat at one time. It is not advice on how much to eat.</p><p><b>Daily Value (DV):</b> one reference amount for labels, set by the FDA for people aged 4 and older. It is not a goal for you: your own needs depend on age and sex.</p><p><b>% Daily Value:</b> amount ÷ Daily Value × 100. It can pass 100%.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All foods here are invented, with believable numbers. A real label has more lines. The jars show shares of a Daily Value, not real heaps: 100% is 2,300 mg for sodium and 50 g for added sugars. The numbers in the dish are the printed numbers times the servings. Printed numbers are rounded by law (sodium above 140 mg to the nearest 10 mg, for example), so a real package can differ a little. For “low sodium” and “low fat” a food with a serving of 30 g or less must also meet the limit in 50 g; no question turns on that.</p><p>The ice cream has two columns because US law asks for them on a package of 2 to 3 servings that a person might finish at one go.</p>' +
        '<h3 class="ls-title-l">Sources</h3><p>Label rules and rounding: 21 CFR 101.9 and 101.12 (serving sizes), claims: 21 CFR 101.54 to 101.62. Rounding of calcium, iron and potassium: FDA questions and answers on Nutrition Facts labels. In a study of 3,185 US adults with an ice cream label, 24% got the Calories of the whole container wrong and 41% a percent Daily Value (Persoskie and others, 2017).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false;
      if(!q.st) q.st = p.pair ? { kind: 'weigh', p: p.pair, g: p.pair.a.per } : { kind: 'serve', f: p.food, n: make ? 0 : p.n || 0, cap: make ? Math.min(p.food.sv, 5) : Math.max(Math.min(p.food.sv, 4), p.n || 0, p.type === 'reach' ? Math.min(p.key, p.food.sv) : 0) };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'fl-form'), msg = el('div', 'fl-msg'), sol = el('ol', 'fl-sol'), act = el('div', 'fl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ num = el('label', 'fl-num', '<span class="fl-l">' + p.lab + '</span><span class="fl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'fl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fl-op', '<input type="radio" name="fl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri fl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(make) return S.st.n; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; paint(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === '%' ? 0 : p.unit === 'mg' && p.key > 20 ? 0 : 1); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; var u = p.unit === '%' ? '% of the Daily Value' : p.unit === 'kcal' ? ' Calories' : ' ' + p.unit;
        var ans = make ? X.servings(p.n) + ' hold' + (p.n > 1 ? '' : 's') + ' ' + p.goal : inp ? X.num(p.key, p.unit === '%' ? 0 : p.unit === 'mg' && p.key > 20 ? 0 : 1) + u : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'fl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        var from = { a: A.a, g: A.g, it: A.it.map(function(o){ return o.p; }) }; if(make) S.st.n = p.n; if(p.type === 'reach') S.st.n = Math.round(Math.min(p.key, p.food.sv) / p.food.step) * p.food.step; if(p.pair) S.st.g = p.pair.b.per; q.place(); layout(true); // the picture now shows the answer: the jar fills, or the two foods come to one weight
        if(!K.reduced()){ A.a = from.a; A.g = from.g; A.it.forEach(function(o, i){ o.p = from.it[i]; }); wasSet = false; } change(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.serve); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__fl = { S: S, A: A, G: function(){ return G; }, busy: function(){ return !settled() || A.pz > 0 || A.dz > 0; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
