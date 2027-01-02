/* Breeder Lab (evolution/tools/breeder-lab.html): docs/tools-v2-breeder-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the slope of young on parents decides how much of the selection you keep. The student is the breeder: a fence keeps the heaviest
   parents, a field makes soil matter more or less. Patchy soil moves the parents sideways (their genes stay), and that flattens the slope.

   V holds what is drawn (places, who is kept, the fence). S, R and the means are worked out from V, so the arrows, the numbers and the
   pumpkins cannot disagree, also in the middle of a change. Model: EvoMath.breederLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.EvoTools, M = window.EvoMath, K = window.LevlKit2, X = M && M.breederLab;
  if(!T || !X) return;
  var SLUG = 'breeder-lab', esc = T.esc, PI = Math.PI, SEED = 4; // the run closest to the average of 60 runs
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#2A2A1C', SEL = '#8A1C5B', SLP = '#1D4E89', YNG = '#0B5B43', SOIL = '#6B3A0C';

  /* ================================================================ what is bred (64 by 64, middle at 32, 34) */
  function pumpkin(c){
    var g, i; c.beginPath(); c.moveTo(31, 17); c.quadraticCurveTo(29, 8, 37, 4); c.lineTo(41, 7); c.quadraticCurveTo(35, 11, 37, 18); c.closePath(); c.fillStyle = '#4E7A32'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#2C4A1B'; c.stroke();
    c.beginPath(); c.ellipse(32, 38, 29, 22, 0, 0, 7); g = c.createRadialGradient(24, 28, 4, 32, 38, 30); g.addColorStop(0, '#FFB74A'); g.addColorStop(0.55, '#F28A1E'); g.addColorStop(1, '#C85D0B'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(140,62,4,.7)'; c.lineWidth = 1.8; for(i = 0; i < 3; i++){ var w = [5, 14, 22][i]; [1, -1].forEach(function(s){ c.beginPath(); c.moveTo(32 + s * w * 0.35, 17.5); c.quadraticCurveTo(32 + s * w * 1.25, 38, 32 + s * w * 0.5, 59); c.stroke(); }); }
    c.beginPath(); c.ellipse(32, 38, 29, 22, 0, 0, 7); c.lineWidth = 2.4; c.strokeStyle = '#7A3A05'; c.stroke(); c.beginPath(); c.moveTo(38, 15); c.bezierCurveTo(50, 8, 58, 14, 55, 22); c.lineWidth = 2; c.strokeStyle = '#4E7A32'; c.stroke();
  }
  function sunflower(c){
    c.beginPath(); c.moveTo(32, 32); c.quadraticCurveTo(30, 48, 33, 63); c.lineWidth = 4; c.strokeStyle = '#4E7A32'; c.stroke(); c.beginPath(); c.ellipse(42, 52, 9, 4, -0.5, 0, 7); c.fillStyle = '#5E9140'; c.fill();
    for(var i = 0; i < 14; i++){ c.save(); c.translate(32, 25); c.rotate(i * PI / 7); c.beginPath(); c.ellipse(0, -16, 4.6, 9, 0, 0, 7); c.fillStyle = i % 2 ? '#F7B500' : '#FFCB2E'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#9A6400'; c.stroke(); c.restore(); } c.beginPath(); c.arc(32, 25, 10.5, 0, 7); c.fillStyle = '#5B3413'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#2F1907'; c.stroke();
  }
  function mouse(c){
    c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 44); c.bezierCurveTo(-4, 50, 2, 62, 16, 58); c.lineWidth = 3; c.strokeStyle = '#C98F86'; c.stroke(); c.beginPath(); c.moveTo(8, 46); c.bezierCurveTo(8, 24, 30, 18, 44, 26); c.bezierCurveTo(54, 29, 62, 38, 60, 43); c.bezierCurveTo(56, 52, 44, 54, 30, 54); c.bezierCurveTo(16, 55, 8, 53, 8, 46); c.closePath(); var g = c.createLinearGradient(0, 20, 0, 56); g.addColorStop(0, '#9A8470'); g.addColorStop(1, '#D9C7B2'); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#4C3B2D'; c.stroke();
    c.beginPath(); c.arc(41, 24, 8, 0, 7); c.fillStyle = '#E6B4AA'; c.fill(); c.stroke(); c.beginPath(); c.arc(51, 35, 2.4, 0, 7); c.fillStyle = '#1C120A'; c.fill(); [20, 40].forEach(function(x){ c.beginPath(); c.ellipse(x, 56, 6, 2.6, 0, 0, 7); c.fillStyle = '#E6B4AA'; c.fill(); });
  }
  var ART = { pumpkin: pumpkin, sunflower: sunflower, mouse: mouse };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(f, c){ return { kind: 'field', f: f == null ? 3 : f, c: c || 0 }; }
    function freshGen(k, old){ var p = X.begin(SEED); return { kind: 'gens', k: k == null ? 2 : k, hist: [p], old: old || null }; }
    var EX = { field: fresh(), gens: freshGen() }, tab = 'field', S = { mode: 'explore', q: null, st: EX.field }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

    /* ---- the stage */
    var WHY = { field: 'You choose the parents. The slope decides what you keep', gens: 'Selection uses up the variation it works on' };
    var stage = el('div', 'brd-stage'), head = K.head({ purpose: WHY.field, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'field', items: [{ value: 'field', label: 'One harvest', short: 'One harvest' }, { value: 'gens', label: 'Many generations', short: 'Generations' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'brd-scene', '<svg class="brd-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="brd-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'brd-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the young weigh what they weigh' }), why = el('div', 'brd-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'brd-bar'); layer.el.appendChild(bar);
    var bPlant = el('button', 'brd-b is-main', K.icon('play') + '<span>Plant their seeds</span>'), bNext = el('button', 'brd-b is-main', K.icon('play') + '<span class="brd-l">Next generation</span><span class="brd-s" aria-hidden="true">Next</span>'), bAll = el('button', 'brd-b', '<span class="brd-l">Go to 12</span><span class="brd-s" aria-hidden="true">To 12</span>'), bAgain = el('button', 'brd-b', K.icon('again') + '<span class="brd-l">Start again</span>');
    [bPlant, bNext, bAll, bAgain].forEach(function(b){ b.type = 'button'; bar.appendChild(b); }); bNext.setAttribute('aria-label', 'Next generation'); bAll.setAttribute('aria-label', 'Go on to generation 12'); bAgain.setAttribute('aria-label', 'Start again');
    bPlant.addEventListener('click', function(){ first(); tour.did('plant'); plant(); }); bNext.addEventListener('click', function(){ first(); tour.did('gens'); if(!film) breedOn(1); }); bAll.addEventListener('click', function(){ first(); if(film){ film.n = 99; film.sp = 3; } else breedOn(99); T.event('evolution-tool-use', { tool: SLUG, what: 'all' }); });
    bAgain.addEventListener('click', function(){ first(); film = null; if(S.st.kind === 'field') EX.field = S.st = fresh(); else { var o = S.st; EX.gens = S.st = freshGen(o.k, o.hist.length > 3 ? { m: o.hist.map(function(p){ return p.mean; }), t: o.mixed ? 'last run' : 'last run: ' + X.KPCT[o.used] + '%' } : o.old); } target(true); syncKnobs(); words(); kick(); });
    function knob(key, label, max, value, cls, txt, on){ var d = K.drag(layer, { key: 'evo-brd-' + key, label: label, min: 0, max: max, step: 1, value: value, track: [0, 0, 1, 0], chip: false, valuetext: txt, onInput: function(v){ first(); touched(); on(v); } }); d.el.classList.add(cls); return d; }
    var kF = knob('field', 'How patchy the field is', 4, 3, 'is-field', function(v){ return X.FIELD[v] + ', slope ' + X.HS[v]; }, function(v){ S.st.f = v; tour.did('field'); film = null; target(); words(); kick(); });
    var kK = knob('keep', 'How many plants breed', 2, 2, 'is-keep', function(v){ return 'the heaviest ' + X.KPCT[v] + ' percent'; }, function(v){ S.st.k = v; words(); kick(); });
    var hC = K.handle(layer, { key: 'evo-brd-fence', label: 'The fence: how many pairs you keep', value: 0, min: 0, max: 4, step: 1, chip: false, at: function(){ return G && G.plot ? [fx(V.fence), G.plot.y0 - 16] : [-99, -99]; }, dir: function(){ return 0; },
      pick: function(x){ var best = 0, d = 1e9; for(var i = 0; i < 5; i++){ var q = Math.abs(fx(X.harvest(S.st.f, i).fence) - x); if(q < d){ d = q; best = i; } } return best; }, valuetext: function(v){ return v ? 'keep the heaviest ' + X.PCT[v] + ' percent' : 'keep all 40 pairs'; },
      onInput: function(v){ S.st.c = v; first(); touched(); tour.did('fence'); film = null; target(); words(); kick(); } });
    function touched(){ if(S.q) S.q.touched(); }
    function knobsOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function syncKnobs(){ var st = S.st, on = knobsOn(), f = st.kind === 'field', g = st.kind === 'gens'; kF.hide(!f || !on); hC.hide(!f || !on); kK.hide(!g || !on); if(f){ kF.value(st.f); hC.value(st.c); } if(g) kK.value(st.k); bar.hidden = !!S.q; bPlant.hidden = !f; bNext.hidden = bAll.hidden = !g; if(g){ var end = st.hist.length > X.GENS; bNext.disabled = end || !!film; bAll.disabled = end; } place(); }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, k = S.st.kind; if(S.q){ scene.style.height = (k === 'field' ? (ph ? 500 : 560) : k === 'bars' ? (ph ? 210 : 260) : ph ? 290 : 380) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 560 : 580, ph ? 640 : 780) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, stk = W < (S.st.kind === 'gens' ? 1130 : 860), st = S.st, on = knobsOn(), g = { W: W, H: H, nar: nar, stk: stk, on: on }, b0 = S.q ? 0 : stk ? 54 : 0, lane = on || st.kind === 'gens' ? b0 + (nar ? 70 : stk ? 74 : 58) : 12;
      g.yK = b0 + (stk ? 40 : 30); g.xK = stk ? [nar ? 34 : 216, W - 40] : [S.q ? 210 : Math.max(560, W * 0.5), W - 60];
      if(st.kind === 'field'){ var L = nar ? 92 : 206; g.lane = L; g.plot = { x0: L, x1: W - (nar ? 8 : 18), y0: lane + 34, y1: H - (nar ? 44 : 50), a: 11, b: nar ? 27 : 27.6, c: 15.6, d: 24.4 }; }
      else if(st.kind === 'plot'){ var P = st.pic, R = 2.35 * P.sd; g.plot = { x0: nar ? 46 : 70, x1: W - (nar ? 10 : 24), y0: nar ? 26 : 34, y1: H - (nar ? 42 : 52), a: P.m - R, b: P.m + R, c: P.m - R, d: P.m + R }; }
      else if(st.kind === 'gens'){ var sh = nar ? 104 : clamp(H * 0.24, 110, 150); g.plot = { x0: nar ? 32 : 58, x1: W - (nar ? 4 : 16), y0: lane + 6, y1: H - sh - (nar ? 30 : 36), a: -0.6, b: X.GENS + 0.6, c: 12.5, d: 41 }; g.strip = { y0: H - sh - (nar ? 8 : 10), y1: H - (nar ? 20 : 24) }; }
      G = g; bg = null; SPR = {}; pack(); place(); paint();
    }
    function fx(v){ var p = G.plot; return mix(p.x0, p.x1, (v - p.a) / (p.b - p.a)); }
    function fy(v){ var p = G.plot; return mix(p.y1, p.y0, (v - p.c) / (p.d - p.c)); }
    function place(){ if(!G) return; var t = [G.xK[0], G.yK, G.xK[1], G.yK]; kF.place(t); kK.place(t); hC.place(); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ what is drawn: V moves toward the setting */
    var V = { x: [], k: [], kid: [], b: 0.4, fence: 11 }, WANT = null, raf = 0, last = 0, now0 = 0, seen = true, film = null, calm = false, SLOT = [];
    var BASE = X.pairs(0).slice().sort(function(a, b){ return a.i - b.i; });
    function target(fast){
      var st = S.st; if(st.kind !== 'field') return; var H = X.harvest(st.f, st.c), w = { x: [], k: [], b: H.h, fence: H.fence, luck: [] }; H.pairs.forEach(function(p, n){ w.x[p.i] = p.x; w.k[p.i] = n < H.keep ? 1 : 0; w.luck[p.i] = p.luck; }); WANT = w;
      if(fast || !V.x.length || K.reduced()){ V = { x: w.x.slice(), k: w.k.slice(), kid: w.k.slice(), b: w.b, fence: w.fence, luck: w.luck.slice() }; if(G && G.plot) place(); }
    }
    function pack(){ // the young lie on the scale beside the axis, each at its own weight
      SLOT = []; if(S.st.kind !== 'field' || !G) return; var sz = G.nar ? 13 : 19, used = {}; G.kidS = sz; BASE.slice().sort(function(a, b){ return a.y - b.y; }).forEach(function(p){ var r = Math.round(fy(p.y) / (sz * 0.8)); used[r] = (used[r] || 0) + 1; SLOT[p.i] = [G.lane - (G.nar ? 26 : 34) - (used[r] - 0.5) * sz, r * sz * 0.8]; });
    }
    function near(a, b, dt, r){ var d = b - a; return Math.abs(d) < 0.002 ? b : a + d * Math.min(1, dt * (r || 9)); }
    function ease2(dt){ // true while something still moves
      if(!WANT || S.st.kind !== 'field') return false; var w = WANT, mv = false; function go(o, k, t, r){ var n = near(o[k], t, dt, r); if(n !== o[k]) mv = true; o[k] = n; }
      w.x.forEach(function(v, i){ go(V.x, i, v, 6); go(V.luck, i, w.luck[i], 6); go(V.k, i, w.k[i]); if(!film) go(V.kid, i, w.k[i]); }); go(V, 'b', w.b, 6); go(V, 'fence', w.fence, 8); if(mv) hC.place(); return mv;
    }
    function sums(){ var a = 0, n = 0, b = 0, m = 0; V.x.forEach(function(x, i){ a += V.k[i] * x; n += V.k[i]; b += V.kid[i] * BASE[i].y; m += V.kid[i]; }); var S0 = n ? a / n - 20 : 0; return { S: S0, R: V.b * S0, ys: 20 + V.b * S0, kids: m > 0.5 ? b / m : null }; }

    /* ---- films: the seeds of the kept parents, and one generation after another */
    function plant(){ target(true); syncKnobs(); if(K.reduced()){ cause.take(X.takeaway(X.harvest(S.st.f, S.st.c))); paint(); return; } film = { kind: 'plant', t: 0 }; V.kid = V.kid.map(function(){ return 0; }); words(); kick(); T.event('evolution-tool-use', { tool: SLUG, what: 'plant' }); }
    function breedOn(n){
      var st = S.st; if(st.hist.length > X.GENS) return; if(K.reduced()){ while(n-- > 0 && st.hist.length <= X.GENS) add(); syncKnobs(); words(); paint(); return; }
      film = { kind: 'gen', t: 0, n: n, sp: n > 1 ? 1.4 : 1 }; film.next = one(); syncKnobs(); words(); kick();
    }
    function one(){ var st = S.st; return X.next(st.hist[st.hist.length - 1], X.KEEPN[st.k], SEED); }
    function add(n){ var st = S.st; if(st.used != null && st.used !== st.k) st.mixed = true; st.used = st.k; st.hist.push(n || one()); }
    function step(dt){
      if(!film) return; film.t += dt * (film.sp || 1);
      if(film.kind === 'plant'){ V.kid = WANT.k.map(function(k, i){ return k ? clamp((film.t - 1.9 - 0.5 * rnd(i, 2)) / 0.2, 0, 1) : 0; }); if(film.t > 2.9){ film = null; V.kid = WANT.k.slice(); cause.take(X.takeaway(X.harvest(S.st.f, S.st.c))); } }
      else if(film.t >= 2){ add(film.next); film.n--; if(film.n > 0 && S.st.hist.length <= X.GENS){ film.t = 0; film.sp = Math.min(3.5, film.sp + 0.3); film.next = one(); words(); } else { film = null; syncKnobs(); words(); } }
    }
    function kick(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; } var dt = last ? Math.min(film ? 0.12 : 0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; ease2(dt); step(dt); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }

    /* ================================================================ painting */
    function sprite(kind, sz){ var q = clamp(Math.ceil(sz / 8) * 8, 16, 96), k = kind + q; if(SPR[k]) return SPR[k]; var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = Math.ceil(q * dpr); c.scale(v.width / 64, v.height / 64); ART[kind](c); return (SPR[k] = v); }
    function draw(c, kind, x, y, sz, al, i){ if(al <= 0.01 || sz < 1) return; c.save(); c.globalAlpha = al; c.translate(x, y); if(!calm) c.rotate(Math.sin(now0 * 1.1 + (i || 0) * 1.7) * 0.035); c.drawImage(sprite(kind, sz), -sz / 2, -sz * 0.55, sz, sz); c.restore(); }
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(halo !== false){ c.lineWidth = 4.5; c.strokeStyle = 'rgba(255,253,244,.9)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function chip(c, t, x, y, col, al, solid){ var px = G.nar ? 12.5 : 14.5, h = G.nar ? 21 : 25; c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + (G.nar ? 13 : 18), x0 = clamp(al === 'right' ? x - w : al === 'center' ? x - w / 2 : x, 3, G.W - w - 3); y = clamp(y, h / 2 + 2, G.H - h / 2 - 2); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); text(c, t, x0 + w / 2, y + 0.7, px, solid ? '#fff' : col, 'center', 900, false); return w; }
    function line(c, x0, y0, x1, y1, col, w, dash){ c.beginPath(); c.setLineDash(dash || []); c.lineCap = dash ? 'butt' : 'round'; c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    function arrow(c, x0, y0, x1, y1, col, w){ var L = Math.hypot(x1 - x0, y1 - y0); if(L < 4) return; var h = Math.min(10, L), ux = (x1 - x0) / L, uy = (y1 - y0) / L; line(c, x0, y0, x1 - ux * h * 0.8, y1 - uy * h * 0.8, col, w); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * h - uy * h * 0.62, y1 - uy * h + ux * h * 0.62); c.lineTo(x1 - ux * h + uy * h * 0.62, y1 - uy * h - ux * h * 0.62); c.closePath(); c.fillStyle = col; c.fill(); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g, i, p = G.plot, W = G.W, H = G.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = '#FBF6E4'; c.fillRect(0, 0, W, H);
      if(S.st.kind === 'bars' || !p){ g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E3EDC4'); g.addColorStop(1, '#C5DA9A'); c.fillStyle = g; c.fillRect(0, 0, W, H); return v; }
      // the sky strip with the controls, then the field with its rows
      g = c.createLinearGradient(0, 0, 0, p.y0); g.addColorStop(0, '#BFE2F0'); g.addColorStop(1, '#EAF5EC'); c.fillStyle = g; c.fillRect(0, 0, W, p.y0);
      if(p.y0 > 60){ for(i = 0; i < W / 70; i++){ var tx = i * 70 + rnd(i, 1) * 40, th = 10 + rnd(i, 2) * 16; c.fillStyle = i % 2 ? '#A9CDA0' : '#9BC494'; c.beginPath(); c.ellipse(tx, p.y0 + 2, 34 + rnd(i, 3) * 20, th, 0, PI, 0); c.fill(); } }
      g = c.createLinearGradient(0, p.y0, 0, p.y1); g.addColorStop(0, '#D3E3A6'); g.addColorStop(1, '#BFD78B'); c.fillStyle = g; c.fillRect(p.x0, p.y0, W - p.x0, p.y1 - p.y0); c.save(); c.beginPath(); c.rect(p.x0, p.y0, W - p.x0, p.y1 - p.y0); c.clip();
      for(i = 0; i * 26 < p.y1 - p.y0 + 26; i++){ var y = p.y0 + i * 26 + 13; c.strokeStyle = 'rgba(120,98,45,.16)'; c.lineWidth = 9; c.beginPath(); c.moveTo(p.x0, y); for(var x = p.x0; x <= W; x += 40) c.quadraticCurveTo(x + 10, y - 3, x + 20, y), c.quadraticCurveTo(x + 30, y + 3, x + 40, y); c.stroke(); }
      for(i = 0; i < W * (p.y1 - p.y0) / 3600; i++){ var lx = p.x0 + rnd(i, 5) * (W - p.x0), ly = p.y0 + rnd(i, 6) * (p.y1 - p.y0), a = rnd(i, 7) * 6; c.fillStyle = 'rgba(82,128,52,.3)'; c.beginPath(); c.ellipse(lx, ly, 6, 2.6, a, 0, 7); c.fill(); } c.restore();
      return v;
    }
    function ticks(a, b, n){ var raw = (b - a) / n, e = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / e, st = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e, o = []; for(var v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(6)); return o; }
    function axes(c, xl, yl, bare, P){
      var p = G.plot, n = G.nar, px = n ? 12 : 14; line(c, p.x0, p.y0 - 4, p.x0, p.y1, '#5C5033', 2.5); line(c, p.x0, p.y1, p.x1 + 4, p.y1, '#5C5033', 2.5); if(!bare){
        ticks(p.a, p.b, n ? 6 : 8).forEach(function(v){ var x = fx(v); if(x < p.x0 + 8 || x > p.x1 - 6) return; line(c, x, p.y1, x, p.y1 + 6, '#5C5033', 2); text(c, String(v), x, p.y1 + 14, px, INK, 'center', 800, false); }); ticks(p.c, p.d, n ? 5 : 6).forEach(function(v){ var y = fy(v); if(y < p.y0 + 8 || y > p.y1 - 6) return; line(c, p.x0 - 6, y, p.x0, y, '#5C5033', 2); text(c, String(v), p.x0 - 9, y, px, INK, 'right', 800, true); }); }
      text(c, xl, (p.x0 + p.x1) / 2, p.y1 + (n ? 31 : 36), n ? 12 : 14, SEL, 'center', 800, false); if(yl) text(c, yl, P && P.lane ? 8 : 8, p.y0 - (n ? 12 : 16), n ? 12 : 14, YNG, 'left', 800);
    }
    function slopeLine(c, b, mx, my, lab){ // the line of young on parents, over the whole field
      var p = G.plot, x0 = p.a, x1 = p.b, y = function(x){ return my + b * (x - mx); }; if(b > 0){ x0 = Math.max(p.a, mx + (p.c - my) / b); x1 = Math.min(p.b, mx + (p.d - my) / b); } line(c, fx(x0), fy(y(x0)), fx(x1), fy(y(x1)), 'rgba(255,255,255,.85)', 8); line(c, fx(x0), fy(y(x0)), fx(x1), fy(y(x1)), SLP, 4.5);
      if(lab){ var q = mix(x0, x1, 0.9); if(S.st.kind === 'field' && Math.abs(fx(q) - fx(V.fence)) < (G.nar ? 46 : 56)) q = mix(x0, x1, 0.32); /* off the fence */ chip(c, lab, fx(q), fy(y(q)) - (G.nar ? 22 : 26), SLP, 'center', true); }
    }
    function patch(c, x, y, sz, luck, al){ var t = clamp(luck / 4.2, -1, 1), col = t < 0 ? hex('#BD9058', '#F0E0B6', -t) : hex('#BD9058', '#4A2A12', t); c.save(); c.globalAlpha = al; c.beginPath(); c.ellipse(x, y + sz * 0.22, sz * 0.8, sz * 0.46, 0, 0, 7); c.fillStyle = col; c.fill(); c.restore(); }
    function paint(){
      if(!G) return; calm = K.reduced(); var c = cx, k = S.st.kind; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(k === 'field'){ if(V.x.length) field(c); } else if(k === 'plot') plotPic(c, S.st.pic); else if(k === 'gens') gens(c); else if(k === 'rows') rowsPic(c, S.st.pic); else barsPic(c, S.st.pic);
    }
    function field(c){
      var p = G.plot, n = G.nar, st = S.st, Z = sums(), i, big = n ? 21 : 34, ord = BASE.map(function(b){ return b.i; }).sort(function(a, b){ return BASE[a].y < BASE[b].y ? 1 : -1; }), ft = film ? film.t : 9, showR = !film || ft > 2.4, q = S.q, xs = 20 + Z.S;
      c.save(); c.beginPath(); c.rect(p.x0, p.y0, G.W, p.y1 - p.y0); c.clip(); c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(fx(V.fence), p.y0, G.W, p.y1); c.restore();
      ord.forEach(function(i){ patch(c, fx(V.x[i]), fy(BASE[i].y), sz(i), V.luck[i], 0.25 + 0.7 * V.k[i]); }); function sz(i){ return big * (0.62 + 0.62 * clamp((V.x[i] - 12) / 15, 0, 1)); }
      line(c, fx(20), p.y0, fx(20), p.y1, 'rgba(42,42,28,.55)', 2, [5, 5]); line(c, p.x0, fy(20), p.x1, fy(20), 'rgba(42,42,28,.4)', 1.5, [5, 5]);
      ord.forEach(function(i){ draw(c, 'pumpkin', fx(V.x[i]), fy(BASE[i].y), sz(i), 0.22 + 0.78 * V.k[i], i); });
      slopeLine(c, V.b, 20, 20, 'slope ' + X.f1(V.b));
      // S along the ground, up to the line, across to the scale: R
      var hid = q && !q.done && !q.show; if(Math.abs(Z.S) > 0.04 && !hid){ var ys = fy(20 + Z.R), xx = fx(xs), yb = p.y1 - (n ? 13 : 16), g = film ? clamp(ft / 0.8, 0, 1) : 1, g2 = film ? clamp((ft - 0.8) / 0.6, 0, 1) : 1, g3 = film ? clamp((ft - 1.4) / 0.7, 0, 1) : 1;
        line(c, xx, yb, xx, mix(yb, ys, ease(g2)), SEL, 3, [3, 5]); if(g3 > 0) line(c, xx, ys, mix(xx, p.x0, ease(g3)), ys, YNG, 3, [3, 5]); arrow(c, fx(20), yb, mix(fx(20), xx, ease(g)), yb, SEL, 4.5); c.beginPath(); c.arc(xx, ys, n ? 5 : 6.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = SLP; c.stroke();
        if(xx + (n ? 70 : 88) > G.W) chip(c, 'S ' + X.sg(Z.S), fx(20) - 8, yb, SEL, 'right', true); else chip(c, 'S ' + X.sg(Z.S), xx + 8, yb, SEL, 'left', true); if(showR){ var ax = p.x0 + (n ? 9 : 13); arrow(c, ax, fy(20), ax, ys, YNG, 4.5); chip(c, 'R ' + X.sg(Z.R), ax + 9, ys - (n ? 13 : 16), YNG, 'left', true); } }
      // the fence
      var xf = fx(V.fence); for(i = 0; i * 30 < p.y1 - p.y0; i++){ c.fillStyle = '#8A5A2B'; rr(c, xf - 3.5, p.y0 + i * 30 - 2, 7, 26, 3); c.fill(); c.lineWidth = 1; c.strokeStyle = '#4F3112'; c.stroke(); } line(c, xf, p.y0 - 4, xf, p.y1, '#C08A4A', 2.5);
      if(film && film.kind === 'plant') seeds(c);
      // the young on their scale
      BASE.forEach(function(b){ var a = V.kid[b.i], s1 = SLOT[b.i]; if(a > 0) draw(c, 'pumpkin', s1[0], s1[1], G.kidS * (0.5 + 0.5 * a) * 1.15, a, b.i); });
      axes(c, n ? 'the parents’ weight, kg (mean of a pair)' : 'the parents’ weight, kg (mean of a pair)', 'their young, kg', false, { lane: true }); if(Z.kids != null && showR && !hid) { line(c, 4, fy(20 + Z.R), p.x0 - (n ? 28 : 36), fy(20 + Z.R), YNG, 3); chip(c, (n ? '' : 'young ') + X.f1(20 + Z.R), 5, fy(20 + Z.R) + (n ? 14 : 17), YNG, 'left', true); }
      if(G.on){ var kp = st.c ? 'keep the heaviest ' + X.PCT[st.c] + '%' : 'keep all'; if(n && st.c) kp = 'keep top ' + X.PCT[st.c] + '%'; var rt = xf < G.W * 0.56; text(c, kp, xf + (rt ? 30 : -30), p.y0 - 16, n ? 13.5 : 15.5, SEL, rt ? 'left' : 'right', 900); text(c, 'Field: ' + X.FIELD[st.f], n ? 10 : G.xK[0] - 28, G.yK - (n ? 24 : 0), n ? 13.5 : 15.5, SOIL, n ? 'left' : 'right', 900); if(!n && !G.stk || n) { if(!n) { text(c, 'even', G.xK[0], G.yK + 24, 12.5, SOIL, 'center', 800); text(c, 'patchy', G.xK[1], G.yK + 24, 12.5, SOIL, 'center', 800); } } }
      if(V.b < 0.93){ var lx = p.x0 + (n ? 26 : 34), ly = p.y0 + (n ? 14 : 20), lg = n ? 17 : 22; [['good soil', 4.2], ['poor soil', -4.2]].forEach(function(q, i){ patch(c, lx - (n ? 13 : 16), ly + i * lg - 3, n ? 12 : 15, q[1], 1); text(c, q[0], lx, ly + i * lg, n ? 12 : 13.5, SOIL, 'left', 800); }); }
    }
    function seeds(c){ // each kept pair sends its young to the scale
      WANT.k.forEach(function(k, i){ if(!k) return; var t = clamp((film.t - 1.0 - 0.5 * rnd(i, 2)) / 0.95, 0, 1); if(t <= 0 || V.kid[i] >= 1) return; var u = ease(t), x = mix(fx(V.x[i]), SLOT[i][0], u), y = mix(fy(BASE[i].y), SLOT[i][1], u) - Math.sin(u * PI) * 26; draw(c, 'pumpkin', x, y, G.kidS * mix(0.45, 1.1, u), 1 - V.kid[i], i); });
    }
    function plotPic(c, P){ // the picture of a problem: families, the line, and what the text gives
      var p = G.plot, n = G.nar, L = P.lot, done = !S.q || S.q.done, d = P.dir || 1, big = (n ? 20 : 32), keep = L.keep, m = P.m, my = P.m, xs = P.xs;
      if(keep){ var f = (L.pts[keep - 1][0] + L.pts[keep][0]) / 2; c.fillStyle = 'rgba(255,255,255,.4)'; if(d > 0) c.fillRect(fx(f), p.y0, p.x1 + 20 - fx(f), p.y1 - p.y0); else c.fillRect(p.x0, p.y0, fx(f) - p.x0, p.y1 - p.y0); line(c, fx(f), p.y0, fx(f), p.y1, '#8A5A2B', 6, [22, 5]); }
      line(c, fx(m), p.y0, fx(m), p.y1, 'rgba(42,42,28,.5)', 2, [5, 5]); L.pts.forEach(function(q, i){ var z = big * (0.7 + 0.5 * clamp((q[0] - p.a) / (p.b - p.a), 0, 1)); draw(c, P.org, fx(q[0]), fy(clamp(q[1], p.c, p.d)), z, keep && i >= keep ? 0.32 : 1, i); });
      if(!P.noline || done) slopeLine(c, P.b, m, my, null);
      if(P.marks) P.marks.forEach(function(q, i){ var x = fx(q[0]), y = fy(q[1]); c.beginPath(); c.arc(x, y, n ? 6 : 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = SLP; c.stroke(); chip(c, '(' + (+q[0].toFixed(2)) + ', ' + (+q[1].toFixed(2)) + ')', x, y + (i ? -1 : 1) * (n ? 24 : 30), SLP, 'center', false); });
      if(!P.bare && !P.marks && !P.noline) chip(c, 'mean ' + m, fx(m), p.y0 + (n ? 2 : 0), INK, 'center', false);
      if(xs != null){ var yb = p.y1 - (n ? 13 : 16), xx = fx(xs); arrow(c, fx(m), yb, xx, yb, SEL, 4.5); if(done){ var y1 = my + P.b * (xs - m); line(c, xx, yb, xx, fy(y1), SEL, 3, [3, 5]); line(c, xx, fy(y1), p.x0, fy(y1), YNG, 3, [3, 5]); arrow(c, p.x0 + 12, fy(my), p.x0 + 12, fy(y1), YNG, 4.5); } chip(c, (n ? '' : P.one ? P.xl.replace('the ', '') + 's ' : 'kept ') + xs, xx, yb - (n ? 22 : 26), SEL, 'center', true); }
      if(P.goal != null && P.goal > p.c && P.goal < p.d){ line(c, p.x0, fy(P.goal), p.x1, fy(P.goal), YNG, 2.5, [7, 5]); chip(c, 'goal ' + P.goal, p.x1 - 4, fy(P.goal) - (n ? 14 : 17), YNG, 'right', true); }
      axes(c, (P.xl || 'the parents') + ': ' + P.trait + (P.bare ? '' : ', ' + P.unit), P.bare ? 'their young' : 'their young, ' + P.unit, P.bare);
    }
    function rowsPic(c, P){ // generations side by side: the mean, and the parents chosen from it
      var n = G.nar, W = G.W, H = G.H, all = [P.last]; P.rows.forEach(function(q){ all.push(q.m, q.s); }); var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), pad = (hi - lo) * 0.28, N = P.rows.length + 1, cw = (W - (n ? 10 : 40)) / N, X0 = function(i){ return (n ? 5 : 20) + cw * (i + 0.34); }, Yy = function(v){ return mix(H - (n ? 52 : 66), n ? 60 : 64, (v - lo + pad * 0.3) / (hi - lo + pad * 0.6)); };
      for(var i = 0; i < N; i++){ if(i % 2 === 0){ c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect((n ? 5 : 20) + cw * i, 0, cw, H - (n ? 28 : 36)); } text(c, (n ? 'gen. ' : 'generation ') + i, (n ? 5 : 20) + cw * (i + 0.5), H - (n ? 14 : 18), n ? 12.5 : 15, INK, 'center', 900); }
      P.rows.forEach(function(q, i){ var b = i + 1 < N - 1 ? P.rows[i + 1].m : P.last; line(c, X0(i), Yy(q.m), X0(i + 1), Yy(b), 'rgba(42,42,28,.45)', 3, [6, 5]); }); P.rows.forEach(function(q, i){ var x = X0(i), x2 = x + cw * 0.34; draw(c, P.org, x, Yy(q.m), n ? 30 : 50, 1, i); draw(c, P.org, x2, Yy(q.s), n ? 30 : 50, 1, i + 9); arrow(c, x2, Yy(q.m), x2, Yy(q.s) + (q.s > q.m ? 1 : -1) * (n ? 16 : 26), SEL, 4); chip(c, String(q.m), x, Yy(q.m) + (q.s > q.m ? 1 : -1) * (n ? 27 : 38), INK, 'center', false); chip(c, String(q.s), x2, Yy(q.s) - (q.s > q.m ? 1 : -1) * (n ? 25 : 38), SEL, 'center', true); });
      draw(c, P.org, X0(N - 1), Yy(P.last), n ? 30 : 50, 1, 5); chip(c, String(P.last), X0(N - 1), Yy(P.last) - (n ? 27 : 38), YNG, 'center', true); chip(c, n ? 'chosen parents' : 'chosen parents', n ? 6 : 14, n ? 13 : 18, SEL, 'left', true);
    }
    function barsPic(c, P){ // the variance of a field cut into its parts
      var n = G.nar, W = G.W, H = G.H, x0 = n ? 12 : 40, w = W - 2 * x0, two = P.ask === 'even', tot = Math.max(P.va + P.vd + P.ve, P.v2 ? P.va + P.vd + P.v2 : 0), done = !S.q || S.q.done, hh = clamp(H * (two ? 0.2 : 0.28), 40, 92), px = n ? 13.5 : 16;
      function one(y, ve, name, q){ text(c, name, x0, y - (n ? 14 : 18), px, INK, 'left', 900); var x = x0; [[P.va, '#2F9E6B', 'additive'], [P.vd, '#3B73B9', 'dominance'], [ve, '#A8703A', 'environment']].forEach(function(z, i){ if(!z[0]) return; var ww = w * z[0] / tot; rr(c, x + 1.5, y, ww - 3, hh, 10); c.fillStyle = z[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(40,30,15,.5)'; c.stroke(); if(ww > 26){ c.save(); c.beginPath(); c.rect(x, y, ww, hh); c.clip(); var full = c.font = '900 ' + px + 'px ' + font, fits = c.measureText(z[2]).width < ww - 10; text(c, q && !done ? '?' : String(z[0]), x + ww / 2, y + hh / 2 + (fits ? -9 : 0), px + 3, '#fff', 'center', 900, false); if(fits) text(c, z[2], x + ww / 2, y + hh / 2 + 12, px - 1.5, '#fff', 'center', 800, false); c.restore(); } x += ww; }); }
      if(two){ one(H * 0.2, P.ve, 'first field', false); one(H * 0.64, P.v2, 'new field, same seeds', false); } else { var np = n ? 7 : 11; for(var i = 0; i < np; i++) draw(c, 'pumpkin', x0 + w * (i + 0.5) / np, H * 0.4 + hh + (n ? 34 : 64) + rnd(i, 4) * 8, (n ? 24 : 40) * (0.7 + 0.9 * rnd(i, 9)), 1, i); one(H * 0.4, P.ve, P.ask === 've' ? 'total variance ' + (P.va + P.ve) : 'variance of weight in this field', P.ask === 've'); }
    }
    function gens(c){
      var st = S.st, H = st.hist, p = G.plot, n = G.nar, k = H.length - 1, cw = fx(1) - fx(0), px = n ? 11.5 : 13.5, cur = H[k], ft = film && film.kind === 'gen' ? film.t : 0, i, big = clamp(cw * 0.62, 15, 44);
      function sz(w){ return clamp(big * (0.5 + 0.75 * (w - 12) / 24), 8, 60); }
      for(i = 0; i <= X.GENS; i += 2){ c.fillStyle = 'rgba(255,255,255,.17)'; c.fillRect(fx(i) - cw / 2, p.y0, cw, p.y1 - p.y0); } line(c, p.x0, p.y0, p.x0, p.y1, '#5C5033', 2.5); [15, 20, 25, 30, 35].forEach(function(v){ line(c, p.x0, fy(v), G.W, fy(v), 'rgba(80,70,35,.2)', 1); text(c, String(v), p.x0 - 6, fy(v), n ? 12 : 14, INK, 'right', 800, false); }); text(c, n ? 'kg' : 'weight, kg', 4, p.y0 + 8, n ? 11.5 : 13, YNG, 'left', 800);
      if(st.old){ c.beginPath(); st.old.m.forEach(function(m, i){ if(i) c.lineTo(fx(i), fy(m)); else c.moveTo(fx(0), fy(m)); }); c.lineWidth = 4; c.strokeStyle = 'rgba(70,70,70,.55)'; c.stroke(); var oe = Math.min(6, st.old.m.length - 1); text(c, st.old.t, fx(oe), fy(st.old.m[oe]) - (n ? 14 : 18), px, '#454545', 'right', 800); }
      if(k > 1){ var g1 = H[1].mean - 20, e = Math.min(X.GENS, (39.8 - 20) / Math.max(0.3, g1)); line(c, fx(0), fy(20), fx(e), fy(20 + g1 * e), SLP, 2.5, [7, 6]); if(k > 3 && 20 + g1 * k - cur.mean > 2.5) { var lx0 = fx(0), ly0 = p.y0 + (n ? 26 : 22); line(c, lx0, ly0, lx0 + 26, ly0, SLP, 2.5, [7, 6]); text(c, n ? 'at the first pace' : 'if it went on like the first step', lx0 + 32, ly0, px, SLP, 'left', 800); } }
      c.beginPath(); H.forEach(function(q, i){ if(i) c.lineTo(fx(i), fy(q.mean)); else c.moveTo(fx(0), fy(q.mean)); }); c.lineWidth = n ? 4 : 5.5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); c.lineWidth = n ? 2.5 : 3.5; c.strokeStyle = YNG; c.stroke();
      H.forEach(function(q, i){ if(i === k) return; var sd = Math.sqrt(q.vp); line(c, fx(i), fy(q.mean - sd), fx(i), fy(q.mean + sd), 'rgba(11,91,67,.35)', n ? 5 : 9); draw(c, 'pumpkin', fx(i), fy(q.mean), sz(q.mean) * 1.1, 1, i); if(!n && i) text(c, X.sg(q.R), fx(i), fy(q.mean) - sz(q.mean) * 0.62 - 9, px, YNG, 'center', 900); });
      var keep = {}, ch = X.chosen(cur, X.KEEPN[st.k]); ch.forEach(function(j){ keep[j] = 1; }); var out = film ? ease(ft / 0.6) : 1, gone = film ? ease((ft - 1.5) / 0.4) : 0;
      swarm(cur, k, function(j){ return (keep[j] ? 1 : 1 - 0.76 * out) * (1 - gone * (keep[j] ? 0.6 : 1)); }, keep);
      function swarm(q, col, al, kk){ var ord = q.plants.map(function(z, j){ return j; }).sort(function(a, b){ return q.plants[b].w - q.plants[a].w; }), s0 = n ? 9 : clamp(cw * 0.24, 11, 26); ord.forEach(function(j, r){ var w = q.plants[j].w, off = (rnd(j, 3 + col) - 0.5) * cw * 0.72, x = fx(col) + off, y = fy(clamp(w, p.c, p.d)), a = al(j); draw(c, 'pumpkin', x, y, s0 * (0.6 + 0.55 * clamp((w - 10) / 25, 0, 1)), a, j); if(kk && kk[j] && a > 0.4){ c.beginPath(); c.arc(x, y, s0 * 0.62, 0, 7); c.lineWidth = n ? 1.6 : 2.2; c.strokeStyle = SEL; c.globalAlpha = a; c.stroke(); c.globalAlpha = 1; } }); }
      if(film && film.kind === 'gen'){ var nx = film.next, t2 = clamp((ft - 0.6) / 0.8, 0, 1), up = ease((ft - 1.2) / 0.7); if(t2 > 0 && t2 < 1) ch.forEach(function(j, m){ for(var z = 0; z < Math.max(1, Math.round(12 / ch.length)); z++){ var u = clamp(t2 * 1.35 - rnd(j, z) * 0.35, 0, 1), x = mix(fx(k) + (rnd(j, 3 + k) - 0.5) * cw * 0.72, fx(k + 1) + (rnd(j, z + 20) - 0.5) * cw * 0.6, u), y = mix(fy(cur.plants[j].w), fy(nx.mean), u) - Math.sin(u * PI) * 40; c.beginPath(); c.ellipse(x, y, n ? 2.4 : 4, n ? 1.6 : 2.6, u * 7, 0, 7); c.fillStyle = '#FFF3D0'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#6B4A12'; c.stroke(); } }); if(up > 0) swarm(nx, k + 1, function(){ return up; }, null); }
      else { var cx0 = fx(k), my = fy(cur.mean); line(c, cx0 - cw * 0.48, my, cx0 + cw * 0.48, my, YNG, n ? 3 : 4); }
      chip(c, X.f1(cur.mean) + ' kg', fx(k) + (k < 9 ? cw * 0.55 : -cw * 0.55), fy(cur.mean) + (k > 8 ? (n ? 32 : 50) : k ? (n ? 22 : 26) : 0), YNG, k < 9 ? 'left' : 'right', true);
      for(i = 0; i <= X.GENS; i += n ? 2 : 1) text(c, String(i), fx(i), p.y1 + (n ? 9 : 11), n ? 12 : 13.5, INK, 'center', 800, false);
      text(c, 'Keep the heaviest ' + X.KPCT[st.k] + '%', n ? 10 : G.xK[0] - 28, G.yK - (n ? 24 : 0), n ? 13.5 : 15.5, SEL, n ? 'left' : 'right', 900);
      // the twelve genes, one row each: how common the heavy version is
      var b = G.strip, rh = (b.y1 - b.y0) / 12, order = H[0].freq.map(function(f, l){ return l; }).sort(function(x, y){ var fix = function(l){ for(var i = 0; i < H.length; i++) if(H[i].freq[l] >= 1) return i; return 99 - H[k].freq[l]; }; return fix(x) - fix(y) || x - y; }); if(!st.ord || st.ordAt !== k){ st.ord = order; st.ordAt = k; }
      H.forEach(function(q, i){ for(var r = 0; r < 12; r++){ var f = q.freq[r], x = fx(i) - cw / 2 + 1, y = b.y0 + r * rh; c.fillStyle = f <= 0 ? '#FFFFFF' : f >= 1 ? '#0B5B43' : hex('#EAF3D8', '#5DAF7C', f); c.fillRect(x, y + 0.6, cw - 2, rh - 1.2); if(f <= 0){ line(c, x + 2, y + rh - 2, x + cw - 4, y + 2, '#B8B8B8', 1.2); } } });
      text(c, (n ? '12 genes: ' : 'The 12 genes for weight:  ') + '', n ? 4 : p.x0 - cw * 0.02, G.H - (n ? 9 : 11), n ? 11.5 : 13.5, INK, 'left', 900, false); c.font = '900 ' + (n ? 11.5 : 13.5) + 'px ' + font; var lx = (n ? 4 : p.x0) + c.measureText(n ? '12 genes: ' : 'The 12 genes for weight:  ').width + 4; [['mixed', '#A6D2A4'], ['heavy version in all', '#0B5B43'], ['lost', '#FFFFFF']].forEach(function(q){ var y = G.H - (n ? 9 : 11); c.fillStyle = q[1]; c.fillRect(lx, y - 5, 12, 10); c.lineWidth = 1; c.strokeStyle = '#777'; c.strokeRect(lx, y - 5, 12, 10); text(c, q[0], lx + 16, y, n ? 11.5 : 13, INK, 'left', 800, false); lx += 16 + c.measureText(q[0]).width + (n ? 9 : 18); });
    }

    /* ---- words: the cause line and the reader's version */
    function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var st = S.st, q = S.q, t, sh = window.innerWidth < 600;
      if(st.kind === 'field'){ var H = X.harvest(st.f, st.c); if(!q) cause.set(X.chain(H, sh)); t = 'Forty pairs of pumpkins, young against parents. The field is ' + X.FIELD[st.f] + ', slope ' + H.h + '. You keep ' + H.keep + ' pairs.' + (q && !q.done && !q.show ? '' : ' S is ' + X.sg(H.S) + ' kilograms and the young average ' + X.f1(H.ys) + '.'); }
      else if(st.kind === 'gens'){ var h = st.hist, k = h.length - 1, p = h[k]; if(film && film.kind === 'gen') cause.set([{ t: 'the heaviest ' + X.KEEPN[st.k] + ' of 60 breed', role: 'sel' }, { t: 'slope ' + X.f2(p.h), role: 'slp' }, { t: 'their young grow', role: 'yng' }]); else if(k >= X.GENS) cause.take(X.endLine(h)); else if(!k) cause.set([{ t: 'the heaviest ' + X.KEEPN[st.k] + ' of 60 breed', role: 'sel' }, { t: 'all 12 genes still vary: slope ' + X.f2(p.h), role: 'slp' }, { t: 'the young will be heavier', role: 'yng' }]); else cause.set([{ t: (sh ? 'S ' : 'parents ') + X.sg(p.S) + ' kg', role: 'sel' }, { t: 'gain ' + X.sg(p.R) + ' kg', role: 'yng' }, { t: (sh ? '' : p.left + ' of 12 genes still vary: ') + 'slope now ' + X.f2(p.h), role: 'slp' }]);
        t = 'Generation ' + k + ': mean ' + X.f1(p.mean) + ' kilograms, started at 20. ' + p.left + ' of 12 genes still vary. The slope is ' + X.f2(p.h) + '.'; }
      else if(st.kind === 'plot'){ var P = st.pic; t = 'Twenty families: ' + P.trait + ' of the young against ' + (P.xl || 'the parents') + ', with a line through the points.' + (P.marks ? ' The line passes through ' + P.marks.map(function(m){ return m.join(' and '); }).join(', and ') + '.' : ''); }
      else if(st.kind === 'rows') t = st.pic.rows.map(function(r, i){ return 'Generation ' + i + ': mean ' + r.m + ', chosen parents ' + r.s; }).join('. ') + '. Last mean ' + st.pic.last + '.';
      else t = 'A bar of variance in parts.' + (st.pic.ask === 've' ? '' : ' Additive ' + st.pic.va + ', dominance ' + st.pic.vd + ', environment ' + st.pic.ve + '.');
      cv.setAttribute('aria-label', t); if(!q && !film) say(t); refLater();
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function atEl(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'evo-brd-fence', text: 'Drag the fence to choose parents', side: 'below', at: function(){ return atEl(hC.knob); } });
    var cue2 = K.cue(layer, { key: 'evo-brd-next', text: 'Press to breed the heaviest', side: 'below', at: function(){ return atEl(bNext); } });
    var tour = K.tour({ key: 'evo-brd', label: 'Show me how', steps: [
      { id: 'fence', text: 'Keep only the heaviest parents. S is their lead over the mean. Follow it up to the line and across: R is what the young gain.', target: function(){ return hC.knob; } },
      { id: 'field', text: 'Now make the field even, then very patchy. The genes stay the same. Only the luck with the soil moves the parents, and the slope changes.', target: function(){ return kF.el.querySelector('.tk2-knob'); } },
      { id: 'gens', text: 'Many generations: keep the heaviest again and again, and watch the gain shrink as the genes stop varying.', target: function(){ return S.st.kind === 'gens' ? bNext : tabs.el.querySelector('[data-v="gens"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.field = fresh(); if(tab !== 'field') tabs.value('field'); tab = 'field'; head.purpose(WHY.field); show(EX.field); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'gens' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('evolution-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ film = null; S.st = st; G = null; target(true); syncKnobs(); layout(true); if(st.kind === 'field') place(); words(); kick(); }
    var ref = el('div', 'brd-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(st.kind === 'field'){ var H = X.harvest(st.f, st.c); o += '<h3 class="ls-title-l">This harvest in numbers</h3>' + T.dataTable(['What', 'Value'], [['Pairs kept', H.keep + ' of 40'], ['Mean of all parents', '20.0 kg'], ['Mean of the kept parents', X.f2(H.xs) + ' kg'], ['Selection differential, S', X.sg(H.S, 2) + ' kg'], ['Of that, not passed on (soil)', X.sg(H.S - H.R, 2) + ' kg'], ['Slope, h²', String(H.h)], ['Response, R', X.sg(H.R, 2) + ' kg'], ['Mean of the young', X.f2(H.ys) + ' kg']], 'Additive variance 4, soil variance ' + M.fmt(H.VE, 3) + ' (kg²)'); } else o += '<h3 class="ls-title-l">The generations so far</h3>' + T.dataTable(['Generation', 'Mean, kg', 'S', 'Gain R', 'Slope h²', 'Genes that vary'], st.hist.map(function(p){ return [String(p.gen), X.f1(p.mean), p.gen ? X.sg(p.S) : '', p.gen ? X.sg(p.R) : '', X.f2(p.h), String(p.left)]; }), 'S is the lead of the parents that made this generation'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The rule</h3><p><b>R = h<sup>2</sup> × S</b>, the breeder’s equation. S: mean of the chosen parents minus the mean of all. R: how far the next generation moves, from the mean of <b>all</b>. h<sup>2</sup>, the narrow-sense heritability: additive variance divided by all variance.</p><p><b>The slope:</b> plot young against the average of both parents, and the slope is h<sup>2</sup>. Plot them against one parent, and it is half of h<sup>2</sup>.</p>' +
        '<h3 class="ls-title-l">What a low value does not say</h3><p>It does not say that genes hardly matter for the trait. It says that little of the difference between these plants, in this field, comes from genes. In an even field the same seeds give a high value. It says nothing about a single plant, and nothing about why two groups differ.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The pumpkins and all numbers are invented. One harvest: 40 pairs, dealt so that the slope is exact and the kept families lie on the line; with real plants chance would scatter them. All young grow in an ordinary field, and dominance is left out. Many generations: 60 plants, 12 genes of equal effect, no new mutations, the same soil variance each year. The gain of one generation jumps around the rule by chance. Every start uses the same first plants, in the run that lies closest to the average of 60 runs. Real traits have many more genes, so gains last longer: maize at the University of Illinois was still gaining oil after 100 generations.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'brd-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function picOf(p){ return p.type === 'make' ? fresh(p.start.f, p.start.c) : { kind: { plot: 'plot', gens: 'rows', bars: 'bars' }[p.pic.kind], pic: p.pic }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false; if(!q.st) q.st = picOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'brd-form'), msg = el('div', 'brd-msg'), sol = el('ol', 'brd-sol'), act = el('div', 'brd-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done){ q.show = false; } }; show(q.st);
      if(!make && !p.options){ num = el('label', 'brd-num', '<span class="brd-lab">' + p.lab + '</span><span class="brd-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num);
        if(p.ask === 'R' || p.ask === 'h' && p.type === 'plan'){ var sg = el('button', 'brd-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.brd-in').appendChild(sg); } }
      if(p.options){ var fs = el('fieldset', 'brd-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'brd-op', '<input type="radio" name="brd-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri brd-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(make) return { f: S.st.f, c: S.st.c }; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; words(); kick(); seeTop(); }
      });
      function shown(k){ return M.minus(p.ask === 'gens' ? String(Math.round(k)) : String(+k.toFixed(2))); }
      function finish(gave){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(gave) inp.value = shown(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var sb = num.querySelector('.brd-sg'); if(sb) sb.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && gave){ S.st.f = p.way.f; S.st.c = p.way.c; } q.st = S.st; Z.n++; if(q.first && !gave) Z.right++;
        var H = make ? X.harvest(S.st.f, S.st.c) : null;
        var ans = make ? 'S = ' + X.sg(H.S) + ' kg, slope ' + H.h + ', young ' + X.f1(H.ys) + ' kg' : inp ? p.lab + ': ' + shown(p.key) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (gave ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = (make && !gave ? ['Slope ' + H.h + ' (' + X.FIELD[S.st.f] + ' field) and S = ' + X.sg(H.S, 2) + ' kg (' + X.PCT[S.st.c] + '% kept).', 'R = ' + H.h + ' × ' + X.f2(H.S) + ' = ' + X.sg(H.R, 2) + ' kg.'] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'brd-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !gave, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('evolution-drill-check', { tool: SLUG, type: p.type, correct: q.first && !gave ? 1 : 0, total: 1 });
        q.place(); show(S.st); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); film = null; S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'gens' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('evolution-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'brd-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.field); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__brd = { S: S, X: X, V: function(){ return V; }, sums: sums, G: function(){ return G; }, busy: function(){ return !!film; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
