/* Pool Lab (ecology/tools/pool-lab.html): docs/tools-v2-pool-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a pool rises as long as more comes in than goes out, even while the inflow is falling. Three places obey the same rule: a lake behind an
   old stone wall with gaps, the leaves on a forest floor, the carbon in the air. The student turns the inflow only. The outflow follows the pool, and a
   strip chart draws both while it happens: the band between the lines is blue while the pool fills and orange while it drains.
   Model: EcoMath.poolLab (exact steps). What is drawn is always the state P: level, streams, numbers and chart read the same P.S and P.I.
   Kit: LevlKit2 on the Tool Studio; plants and animals: EcoArt. */
(function(){
  'use strict';
  var T = window.EcoTools, M = window.EcoMath, K = window.LevlKit2, A = window.EcoArt, X = M && M.poolLab;
  if(!T || !X || !A) return;
  var SLUG = 'pool-lab', esc = T.esc, PI = Math.PI, rnd = A.rnd;
  function up1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function oval(c, x, y, a, b, f, rot){ c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot || 0, 0, 7); c.fillStyle = f; c.fill(); }
  var IN = '#1560BD', OUT = '#C24A00', POOL = '#0A6E64', INK = '#1B2A33';
  var WORD = {
    lake: { tab: 'A lake', gate: 'The brook brings', inn: 'Flows in', mid: 'The lake holds', out: 'Leaks out', up: 'rising', dn: 'falling', eq: 'steady', aria: 'Water the brook brings', fall: ['Wet year, then drier', 'Less rain'], sw: ['Wider gaps in the wall', 'Wide gaps'], ax: 'm³', d: 0 },
    litter: { tab: 'A forest floor', gate: 'Leaf fall', inn: 'Falls', mid: 'On the ground', out: 'Rots away', up: 'thicker', dn: 'thinner', eq: 'steady', aria: 'Leaf fall', fall: ['Rich year, then fewer leaves', 'Fewer leaves'], sw: ['Warm and wet, as in the tropics', 'Warm, wet'], ax: 'g/m²' },
    air: { tab: 'Carbon in the air', gate: 'Emissions', inn: 'Goes in', mid: 'In the air', out: 'Taken up', up: 'climbing', dn: 'dropping', eq: 'steady', aria: 'Emissions', fall: ['Cut a little every year', 'Cut each year'], sw: null, ax: 'GtC' }
  };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { tab: 'lake' }, S = { mode: 'explore', q: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true;
    // the state that is drawn. t: years, S: the pool, I: the inflow, on: the switch, run: a slow fall is on, H: the chart's trace [t, in, out, pool], milk: the share left
    var P = null, KEEP = {};
    function fresh(k){ var p = X.PLACES[k]; return { k: k, t: 0, S: p.S0, I: p.I0, on: false, run: null, H: [[0, p.I0, p.S0 / p.T, p.S0]], milk: null, pour: 0, dir: '', sw: false, start: true, rest: 0, pause: false, end: false, said: '' }; }
    function pl(){ return X.PLACES[P.k]; } function Tn(){ return X.Tof(P.k, P.on); } function outNow(){ return P.S / Tn(); } function st(){ return X.state(P.I, outNow(), pl().I0); }

    /* ---- the stage */
    var stage = el('div', 'pl-stage'), head = K.head({ purpose: 'See what makes a pool rise, stand still or fall', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Which pool', value: 'lake', big: true, items: ['lake', 'litter', 'air'].map(function(k){ return { value: k, label: WORD[k].tab, short: { lake: 'Lake', litter: 'Forest', air: 'Air' }[k] }; }), onChange: function(v){ goTab(v); T.event('ecology-tool-use', { tool: SLUG, what: 'tab-' + v }); } });
    var scene = el('div', 'pl-scene', '<svg class="pl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'pl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'pl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ if(P && P.said === t) return; if(P) P.said = t; cause.say(t); clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/\[\[\w+\||\]\]|<[^>]+>/g, ''); }, 600); }
    function tell(){ if(S.q || !P) return; var r = P.run, o = { st: st(), dir: P.dir, sw: P.sw, on: P.on, start: P.start, I: P.I, T: Tn(), S: P.S }; if(r){ o.run = r.sum ? 'sum' : true; o.peaked = r.tp != null; o.just = r.tp != null; o.tp = r.tp; } say(P.end && !r ? '70 years are up. Drag the emissions to start again and try another way.' : X.say(P.k, o)); }

    /* ---- controls on the picture */
    var bar = el('div', 'pl-bar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Try something'); layer.el.appendChild(bar);
    function chip(html, fn, cls){ var b = el('button', 'pl-chip' + (cls ? ' ' + cls : ''), html); b.type = 'button'; b.addEventListener('click', function(){ cue.hide(true); fn(); }); bar.appendChild(b); return b; }
    function two(a){ return '<span class="pl-l">' + a[0] + '</span><span class="pl-s">' + a[1] + '</span>'; }
    var bFall = chip('', function(){ slowFall(); tour.did('fall'); T.event('ecology-tool-use', { tool: SLUG, what: 'fall-' + P.k }); });
    var bMilk = chip(two(['Spill milk', 'Milk']), function(){ P.milk = 1; P.pour = 1; P.pause = false; if(K.reduced()){ skip(Tn()); P.pour = 0; say('Milk: 37% is left after one residence time, ' + X.num(Tn()) + ' years. The same share leaves every year, so a trace stays for long.'); } else say('Milk spreads through the lake. The same share of it leaves every year. After one residence time, ' + X.num(Tn()) + ' years, 37% is left.'); T.event('ecology-tool-use', { tool: SLUG, what: 'milk' }); run(); paint(); });
    var bSw = chip('', function(){ again(); P.on = !P.on; P.sw = true; P.start = false; P.run = null; P.rest = 0; P.pause = false; P.H.push([P.t, P.I, outNow(), P.S]); sync(); if(K.reduced()) skip(Math.min(4 * Tn(), pl().win * 0.8)); tell(); run(); paint(); T.event('ecology-tool-use', { tool: SLUG, what: 'switch-' + P.k }); });
    bar.appendChild(el('span', 'pl-gap'));
    var PAUSE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h4v14H5zM11 3h4v14h-4z" fill="currentColor"/></svg>', PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5 17 10 5 17.500Z" fill="currentColor"/></svg>';
    var bPause = chip(PAUSE, function(){ P.pause = !P.pause; P.rest = 0; sync(); run(); }, 'pl-round');
    var bBack = chip('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.200 7.500A6.500 6.500 0 1 1 3.500 11.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M2.500 2.500V8.300H8.300Z" fill="currentColor"/></svg>', function(){ KEEP[P.k] = P = fresh(P.k); kN.value(P.I); sync(); tell(); aria(); run(); paint(); }, 'pl-round'); bBack.setAttribute('aria-label', 'Start over'); bBack.title = 'Start over';
    var kN = null, KN = {}, hand = false, still0 = 0;
    ['lake', 'litter', 'air'].forEach(function(k){ var p = X.PLACES[k]; KN[k] = K.drag(layer, { key: 'eco-pl-in', label: WORD[k].aria, min: 0, max: p.Imax, step: p.Istep, value: p.I0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.show(k, v) + ' ' + p.unit + ' a year'; }, onInput: function(v){ gate(v); }, onEnd: function(){ hand = false; if(K.reduced()) settle(); tour.did('in'); T.event('ecology-tool-use', { tool: SLUG, what: 'inflow-' + k }); } }); KN[k].el.addEventListener('pointerdown', function(){ hand = true; }, true); });
    kN = KN.lake;
    function again(){ if(P.end){ var I = P.I; KEEP[P.k] = P = fresh(P.k); P.I = I; } }
    function gate(v){ cue.hide(true); again(); var d = v - P.I; if(Math.abs(d) < 1e-9) return; P.dir = d > 0 ? 'up' : 'dn'; P.I = v; P.run = null; P.sw = false; P.start = false; P.rest = 0; P.pause = false; P.H.push([P.t, v, outNow(), P.S]); tell(); sync(); aria(); paint(); run(); }
    function settle(){ skip(Math.min(4 * Tn(), pl().win * 0.8)); tell(); aria(); paint(); } // motion off: the answer at once, with its whole curve on the chart
    function skip(d){ var n = 160; for(var i = 0; i < n; i++) step(d / n, true); }
    function slowFall(){ KEEP[P.k] = P = fresh(P.k); var f = pl().fall; P.start = false; P.I = f.from; P.run = { t0: 0, from: f.from, g: f.g, tp: null, sum: false }; P.H.push([0, P.I, outNow(), P.S]); kN.value(P.I); sync(); if(K.reduced()) skip(pl().win * 0.8); tell(); aria(); run(); paint(); }
    function sync(){ var ex = !S.q, w = WORD[P.k]; bar.hidden = !ex; bFall.innerHTML = two(w.fall); bMilk.hidden = P.k !== 'lake'; bSw.hidden = !w.sw; if(w.sw) bSw.innerHTML = '<i aria-hidden="true"></i>' + two(w.sw); bSw.setAttribute('aria-pressed', P.on ? 'true' : 'false'); bPause.innerHTML = P.pause ? PLAY : PAUSE; bPause.setAttribute('aria-label', P.pause ? 'Go on' : 'Pause'); bPause.title = P.pause ? 'Go on' : 'Pause'; bPause.hidden = K.reduced(); Object.keys(KN).forEach(function(k){ KN[k].hide(!ex || k !== P.k); }); }

    /* ---- time. d in years */
    function step(d, quiet){
      var p = pl(), T1 = Tn(), r = P.run; if(P.k === 'air' && P.t + d >= p.win){ d = p.win - P.t; P.end = true; }
      if(r){ P.S = X.ramp(P.S, P.I, r.g, T1, d); P.I = Math.max(0, P.I - r.g * d); if(r.tp == null && P.I <= outNow()){ r.tp = P.t + d; if(!quiet) tell(); } if(r.tp != null && !r.sum && P.t + d > r.tp + p.win * 0.14){ r.sum = true; if(!quiet) tell(); } kN.value(P.I); }
      else { P.S = X.step(P.S, P.I, T1, d); if(X.state(P.I, P.S / T1, p.I0) === 'eq') P.S = P.I * T1; }
      if(P.milk != null){ P.milk *= Math.exp(-d / T1); if(P.milk < 0.004) P.milk = null; }
      P.t += d; P.H.push([P.t, P.I, P.S / T1, P.S]); if(P.H.length > 1500){ var a = P.t - p.win * 1.1; P.H = P.H.filter(function(q){ return q[0] > a; }); }
    }
    var was = '';
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt;
      if(!S.q && !still && !P.pause){ var q = st(), idle = q === 'eq' && !P.run && P.milk == null; P.rest = idle ? P.rest + dt : 0; if(P.pour > 0) P.pour = Math.max(0, P.pour - dt / 1.1); if(!P.end && P.rest < 3) step(dt * pl().pace); q = st() + P.end; if(q !== was){ was = q; if(P.milk == null || P.run) tell(); aria(); } }
      if(S.q){ S.q.t += dt; } paint(); if(seen && !document.hidden && !still) raf = requestAnimationFrame(tick);
    }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    A.onload(function(){ bg = null; if(G) paint(); });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (ph ? S.q.p.I ? 470 : 340 : S.q.p.I ? 480 : 420) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? clamp(Math.round(vh - Math.min(top, vh * 0.4) - 88), 566, 720) : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 640, 780)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !P) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = S.q, stack = W < 780 && !(H < 440 && W >= 640), g = { W: W, H: H, nar: stack, small: W < 480 }; stage.classList.toggle('is-nar', W < 900); G = g; bg = null; g.top = q ? 0 : bar.offsetHeight + (stack ? 10 : 14);
      var chart = !q || q.p.I || q.p.bars || q.done && /settle|left/.test(q.p.type);
      if(q && q.p.type === 'first') g.box = stack ? [[0, 0, W, H / 2], [0, H / 2, W, H / 2]] : [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]];
      else if(!chart) g.box = [[0, 0, W, H]];
      else if(stack){ var hh = q ? Math.round(H * 0.42) : Math.round((H - g.top) * 0.53) + g.top; g.box = [[0, 0, W, hh]]; g.card = [6, hh + 5, W - 12, H - hh - 11]; }
      else { var xi = Math.round(W * (q ? 0.44 : 0.56)); g.box = [[0, 0, xi, H]]; g.card = [xi + 12, g.top + (q ? 12 : 0), W - xi - 24, H - g.top - (q ? 24 : 12)]; }
      g.pic = g.box.map(function(b){ return geo(b); }); place(); paint();
    }
    // where things are in one picture: sky, the bank or tree tops, the pool between y0 (full) and y1 (empty), the signs at the foot
    function geo(b){ var x = b[0], y = b[1], w = b[2], h = b[3], sm = w < 520 || h < 330, bh = sm ? h < 260 ? 44 : 50 : 66, foot = y + h - bh - (sm ? 6 : 14), sky = !S.q ? G.top + (sm ? 62 : 84) : h * (sm ? 0.22 : 0.26), o = { x: x, y: y, w: w, h: h, sm: sm, bh: bh, foot: foot, yb: y + sky + (sm ? 8 : 26) }; o.y0 = o.yb + (sm ? 10 : 18); o.y1 = foot - (sm ? 12 : 26); o.xl = x + w * 0.17; o.x2 = x + w * 0.27; o.xd = x + w * 0.79; o.xe = o.xd + clamp(w * 0.055, 16, 44); return o; }
    function place(){ if(!G) return; var o = G.pic[0]; if(!S.q){ var y = G.top + (o.sm ? 42 : 56), x0 = o.sm ? 26 : 36; kN.place([x0, y, Math.min(o.x + o.w * 0.62, x0 + 380), y]); G.lab = [o.sm ? 8 : 16, G.top + (o.sm ? 10 : 14)]; } if(cue.active()){ cue.place(); setTimeout(function(){ if(cue.active()) cue.place(); }, 60); } }

    /* ================================================================ painting: the still parts of a place */
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function sprite(c, k, x, y, w, seed, flip, al, sp){ var ph = K.reduced() ? 1 : Math.floor((now0 * (sp || 0.35) + rnd(seed, 71)) * 8) % 8, q = A.sprite(k, w, dpr, ph, seed); c.globalAlpha = al == null ? 1 : al; if(flip){ c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(q.v, -q.x, y - q.y, q.w, q.h); c.restore(); } else c.drawImage(q.v, x - q.x, y - q.y, q.w, q.h); c.globalAlpha = 1; }
    function cloud(c, x, y, w, al){ c.fillStyle = 'rgba(255,255,255,' + (al || 0.85) + ')'; [[0, 0, 0.2], [0.18, -0.1, 0.24], [0.42, -0.13, 0.27], [0.66, -0.05, 0.22], [0.82, 0.02, 0.15]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.62, 0, 0, 7); c.fill(); }); }
    function hills(c, o, y, a, col, s){ c.fillStyle = col; c.beginPath(); c.moveTo(o.x, y + 60); for(var i = 0; i <= o.w + 8; i += 8) c.lineTo(o.x + i, y - (Math.sin(i / o.w * 5.2 + s) + Math.sin(i / o.w * 11 + s * 3) * 0.35) * a); c.lineTo(o.x + o.w, y + 60); c.closePath(); c.fill(); }
    function tree(c, x, y, h, s, dk){ var g = dk ? ['#2F6B3A', '#3C7D44', '#54985A'] : ['#4F8F3F', '#66A64C', '#8CC465']; c.fillStyle = '#6E4B2C'; c.fillRect(x - h * 0.035, y - h * 0.4, h * 0.07, h * 0.42); [[0, 0.62, 0.3, 0], [-0.17, 0.5, 0.2, 0], [0.18, 0.52, 0.21, 0], [0.02, 0.8, 0.2, 1], [-0.12, 0.68, 0.17, 1], [0.12, 0.7, 0.16, 2], [-0.04, 0.88, 0.11, 2]].forEach(function(q, i){ oval(c, x + (q[0] + (rnd(i, s) - 0.5) * 0.05) * h, y - q[1] * h, q[2] * h, q[2] * h * 0.82, g[q[3]]); }); }
    function soil(c, o, x0, y0, x1, y1, top){ // a cut through the ground: layers and stones
      c.save(); c.clip(); c.fillStyle = lg(c, 0, y0, 0, y1, ['#A47C52', '#8A6643', '#654A33']); c.fillRect(x0, y0 - 4, x1 - x0, y1 - y0 + 8); for(var i = 0; i < 7; i++){ c.strokeStyle = i % 2 ? 'rgba(58,38,20,.28)' : 'rgba(255,230,190,.16)'; c.lineWidth = 3; c.beginPath(); for(var u = x0; u <= x1 + 12; u += 12) c.lineTo(u, y0 + 16 + i * (y1 - y0) / 7 + Math.sin(u / 47 + i * 2) * 3); c.stroke(); }
      for(i = 0; i < (x1 - x0) * (y1 - y0) / 1500; i++) oval(c, x0 + rnd(i, 21 + top) * (x1 - x0), y0 + 10 + rnd(i, 22) * (y1 - y0), 3 + rnd(i, 23) * 5, 2 + rnd(i, 24) * 3.4, i % 3 ? 'rgba(210,178,134,.55)' : 'rgba(60,40,24,.4)', rnd(i, 25)); c.restore(); }
    function turf(c, pts, w){ c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(function(p){ c.lineTo(p[0], p[1]); }); c.strokeStyle = '#4E8E3A'; c.lineWidth = w; c.stroke(); c.translate(0, -w * 0.25); c.beginPath(); pts.forEach(function(p){ c.lineTo(p[0], p[1]); }); c.strokeStyle = '#7DBB4E'; c.lineWidth = w * 0.5; c.stroke(); c.translate(0, w * 0.25); }
    function sky(c, o, hz, col){ c.fillStyle = lg(c, 0, o.y, 0, hz, col || ['#8CC7EC', '#DDF1F6']); c.fillRect(o.x, o.y, o.w, o.h); }
    function still(k){
      var v = canvas(G.W, G.H, function(c){ G.pic.forEach(function(o, n){ c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); ({ lake: lakeBack, litter: litterBack, air: airBack })[k](c, o, n); c.restore(); }); if(G.card && !G.nar){ var o = G.pic[0]; c.fillStyle = lg(c, 0, 0, 0, G.H, k === 'litter' ? ['#CFE3C2', '#8FB37A', '#5C4632'] : k === 'air' ? ['#8CC7EC', '#CFE8F0', '#6E8F62'] : ['#BFE0EF', '#9CC79A', '#6B5138']); c.fillRect(o.x + o.w, 0, G.W - o.w, G.H); } else if(G.card){ c.fillStyle = '#DCE8E4'; c.fillRect(0, G.pic[0].h, G.W, G.H); } }); v.k = k; return v; }

    /* ---- the lake */
    function shore(o, y){ // where the bank stands at height y: steep, with a foot of rubble
      var u = clamp((y - o.yb) / (o.y1 - o.yb), 0, 1); return mix(o.xl, o.x2, 0.1 * u + 0.9 * Math.pow(u, 5)); }
    function basin(c, o, y){ c.beginPath(); c.moveTo(shore(o, y), y); for(var i = 1; i <= 14; i++){ var v = mix(y, o.y1, i / 14); c.lineTo(shore(o, v), v); } c.lineTo(o.xd, o.y1); c.lineTo(o.xd, y); c.closePath(); }
    function level(o, f){ return mix(o.y1, o.y0, clamp(f, 0, 1)); }
    function holes(o){ var n = o.h > 420 ? 9 : 7, L = []; for(var i = 0; i < n; i++) L.push(mix(o.y1 - 4, o.y0 + 6, i / (n - 1))); return L; } // gaps from the foot of the wall to its top
    function lakeBack(c, o, n){
      var hz = o.yb - (o.sm ? 4 : 10), i; sky(c, o, hz); for(i = 0; i < 3; i++) cloud(c, o.x + o.w * (0.1 + i * 0.33), o.y + (hz - o.y) * (0.34 + 0.2 * (i % 2)), Math.min(130, o.w * 0.2)); hills(c, o, hz - 4, o.sm ? 8 : 20, '#A9CFA6', 1); hills(c, o, hz + 5, o.sm ? 5 : 11, '#86BA7C', 2.6);
      for(i = 0; i < (o.sm ? 7 : 11); i++) tree(c, o.x + o.w * (0.24 + rnd(i, 81) * 0.74), hz + 12, (o.sm ? 22 : 46) * (0.8 + rnd(i, 82) * 0.5), i, i % 2); c.fillStyle = '#7DB06A'; c.fillRect(o.x, hz + 8, o.w, o.h);
      // the empty basin: its far side in shade
      basin(c, o, o.yb + 2); c.fillStyle = lg(c, 0, o.yb, 0, o.y1, ['#C2A67A', '#9C7F58', '#6F583C']); c.fill(); c.save(); basin(c, o, o.yb + 2); c.clip(); for(i = 0; i < 8; i++){ c.strokeStyle = 'rgba(70,48,26,.2)'; c.lineWidth = 2; c.beginPath(); for(var u = o.xl; u < o.xd; u += 14) c.lineTo(u, mix(o.yb, o.y1, (i + 0.6) / 8) + Math.sin(u / 31 + i) * 2.4); c.stroke(); } for(i = 0; i < 70; i++){ var sx0 = o.xl + rnd(i, 101) * (o.xd - o.xl), sy0 = mix(o.yb + 6, o.y1, rnd(i, 102)), sw = (o.sm ? 4 : 9) * (0.5 + rnd(i, 103)); oval(c, sx0, sy0 + sw * 0.25, sw, sw * 0.6, 'rgba(66,48,30,.35)'); oval(c, sx0, sy0, sw, sw * 0.6, ['#B9A98C', '#A08E72', '#CDBD9E'][i % 3], (rnd(i, 104) - 0.5) * 0.6); } for(i = 0; i < 46; i++){ var bx = o.xl + (i + rnd(i, 105)) / 46 * (o.xd - o.xl), bh2 = (o.sm ? 7 : 17) * (0.5 + rnd(i, 106)); oval(c, bx, o.yb + 1, (o.sm ? 7 : 15), bh2, ['#6FA850', '#5C9444', '#86BE5E'][i % 3]); } c.restore();
      // the valley beyond the wall, lower than the lake
      c.save(); c.beginPath(); c.rect(o.xe, o.yb - 4, o.x + o.w - o.xe, o.y1 - o.yb + 8); c.clip(); c.fillStyle = lg(c, 0, o.yb, 0, o.y1, ['#9CCB84', '#7DB464', '#639E4E']); c.fillRect(o.xe, o.yb + 6, o.w, o.y1); for(i = 0; i < 5; i++){ var ty0 = mix(o.yb, o.y1, 0.34 + i * 0.13); c.fillStyle = i % 2 ? 'rgba(70,120,54,.35)' : 'rgba(180,216,140,.35)'; c.beginPath(); c.ellipse(o.xe + (i % 2 ? 0.2 : 0.8) * (o.x + o.w - o.xe), ty0, (o.x + o.w - o.xe) * 0.8, (o.y1 - o.yb) * 0.07, 0, 0, 7); c.fill(); } for(i = 0; i < 6; i++) tree(c, o.xe + (0.45 + 0.55 * rnd(i, 107)) * (o.x + o.w - o.xe), mix(o.yb, o.y1, 0.36 + i * 0.11), (o.sm ? 22 : 54) * (0.7 + i * 0.09), i + 4, i % 2); c.restore();
      // the ground: left bank, floor, valley behind the wall
      var yv = o.y1 + 2; c.beginPath(); c.moveTo(o.x, o.yb); c.lineTo(o.xl, o.yb); for(i = 1; i <= 14; i++){ var v = mix(o.yb, o.y1, i / 14); c.lineTo(shore(o, v), v); } c.lineTo(o.xe, o.y1); c.lineTo(o.x + o.w, yv); c.lineTo(o.x + o.w, o.y + o.h); c.lineTo(o.x, o.y + o.h); c.closePath(); soil(c, o, o.x, o.yb, o.x + o.w, o.y + o.h, n);
      var P0 = [[o.x - 4, o.yb], [o.xl - 2, o.yb]]; P0.push([o.xl + 1, o.yb + (o.sm ? 5 : 9)]); turf(c, P0, o.sm ? 7 : 11); turf(c, [[o.xe, yv + 1], [o.x + o.w + 4, yv + 1]], o.sm ? 6 : 9);
      // the old wall: rows of stones, dark gaps at every height
      var ww = o.xe - o.xd, top = o.yb - (o.sm ? 4 : 8), rows = holes(o), rh = (rows[0] - rows[1]); c.fillStyle = '#6F6A60'; c.fillRect(o.xd, top, ww, o.y1 - top + 4); for(i = 0; i < 40; i++){ var y = o.y1 + 4 - (i + 1) * rh / 2; if(y < top - rh / 2) break; for(var j = -1; j < 3; j++){ var sx = o.xd + j * ww * 0.55 + (i % 2) * ww * 0.27, a = Math.max(o.xd, sx + 0.8), z = Math.min(o.xe, sx + ww * 0.55 - 0.8); if(z - a < 2) continue; rr(c, a, Math.max(top, y + 0.8), z - a, rh / 2 - 1.6, Math.min(4, rh / 6)); c.fillStyle = ['#A8A296', '#968F82', '#B7B1A4', '#8A8376'][Math.floor(rnd(i * 3 + j, 91) * 4)]; c.fill(); } }
      rr(c, o.xd - 3, top - (o.sm ? 4 : 6), ww + 6, o.sm ? 6 : 9, 3); c.fillStyle = '#C4BEB1'; c.fill(); c.strokeStyle = 'rgba(60,54,44,.5)'; c.lineWidth = 1; c.stroke(); rows.forEach(function(q){ c.fillStyle = '#2C2A26'; c.fillRect(o.xd, q - (o.sm ? 1.6 : 2.4), ww, o.sm ? 3.2 : 4.8); });
      if(!o.sm){ for(i = 0; i < 9; i++){ var gx = o.x + rnd(i, 61) * (o.xl - o.x) * 0.9; c.strokeStyle = '#5E9A3E'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, o.yb - 2); c.lineTo(gx + 3, o.yb - 12); c.moveTo(gx + 3, o.yb - 2); c.lineTo(gx + 8, o.yb - 10); c.stroke(); } }
    }
    function trout(c, x, y, w, dir, t){ c.save(); c.translate(x, y); c.scale(dir * w / 100, w / 100); var f = Math.sin(t * 5) * 7; c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(-60, -8 + f, -66, -19 + f); c.quadraticCurveTo(-60, f * 0.6, -66, 17 + f); c.quadraticCurveTo(-58, 7 + f, -46, 0); c.fillStyle = '#7E8A5A'; c.fill(); c.beginPath(); c.moveTo(-6, -15); c.lineTo(4, -27); c.lineTo(18, -14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-24, -24, 24, -22, 50, 0); c.bezierCurveTo(30, 17, -18, 19, -50, 0); c.fillStyle = lg(c, 0, -20, 0, 16, ['#66743F', '#A9A268', '#F0E2B8']); c.fill(); c.strokeStyle = 'rgba(40,44,20,.7)'; c.lineWidth = 1.6; c.stroke(); for(var i = 0; i < 9; i++) oval(c, -34 + i * 8, -8 + (i % 3) * 5, 2, 2, i % 3 ? 'rgba(50,46,22,.7)' : '#C4502E'); oval(c, 37, -4, 4, 4, '#FFF7DC'); oval(c, 38, -4, 2.4, 2.4, '#14130C'); c.beginPath(); c.moveTo(26, -11); c.quadraticCurveTo(20, 0, 26, 10); c.strokeStyle = 'rgba(60,60,26,.6)'; c.stroke(); c.restore(); }
    // z: f pool, i and o the streams (0 to 1, by the same scale), milk 0 to 1, wide
    function lakeLive(c, o, z){
      var y = level(o, z.f), x0 = shore(o, y), t = now0, i, deep = o.y1 - y, big = o.h / 560;
      if(deep > 0.5){
        c.save(); basin(c, o, y); c.clip(); c.fillStyle = lg(c, 0, y, 0, o.y1, ['#63B5D6', '#2F86B0', '#174F78']); c.fillRect(o.xl - 30, y, o.xd - o.xl + 40, deep + 4); c.fillStyle = 'rgba(255,255,255,.07)'; for(i = 0; i < 5; i++){ c.beginPath(); var rx = mix(x0, o.xd, (i + 0.3) / 5) + Math.sin(t * 0.3 + i) * 8; c.moveTo(rx, y); c.lineTo(rx + 26 * big + 8, y); c.lineTo(rx - 20, o.y1); c.lineTo(rx - 50, o.y1); c.fill(); }
        for(i = 0; i < 5; i++){ var h = Math.min(deep * 0.8, o.h * 0.13) / 1.32; if(h > 9) sprite(c, 'weed', mix(o.x2 + 6, o.xd - 18, (i + 0.4) / 5), o.y1 + 2, h, i, i % 2, 0.95, 0.16); }
        var fw = clamp(o.w * 0.075, 18, 56); if(deep > fw * 0.75) for(i = 0; i < 4; i++){ var span = o.xd - o.x2 - fw * 1.5, a = t * (0.05 + i * 0.012) + i * 0.27, u = a % 2, dir = u < 1 ? 1 : -1; trout(c, o.x2 + fw * 0.75 + (u < 1 ? u : 2 - u) * span, y + fw * 0.4 + (deep - fw * 0.7) * (0.16 + i * 0.24) + Math.sin(t + i * 2) * 2, fw * (0.75 + 0.1 * i), dir, t + i); }
        if(z.milk > 0){ c.fillStyle = (z.dye ? 'rgba(206,62,140,' : 'rgba(255,253,244,') + ((z.dye ? 0.66 : 0.8) * z.milk).toFixed(3) + ')'; c.fillRect(o.xl - 30, y, o.xd - o.xl + 40, deep + 4); }
        c.restore(); c.beginPath(); for(i = 0; i <= 30; i++){ var X0 = mix(x0, o.xd, i / 30); c.lineTo(X0, y + Math.sin(X0 / 13 + t * 1.7) * 1.3); } c.strokeStyle = 'rgba(235,250,255,.95)'; c.lineWidth = o.sm ? 2 : 3; c.stroke();
      }
      // the brook: a sheet of water on the bank, the lifted gate, the fall
      var th = z.i * (o.sm ? 11 : 24), W = z.i * (o.sm ? 17 : 40), yb = o.yb - 1, land = Math.max(y, o.yb + 4), gx = o.x + (o.xl - o.x) * 0.6;
      if(z.i > 0.002){ c.fillStyle = lg(c, 0, yb - th, 0, yb, ['#A5DCF0', '#4FA3CB']); c.fillRect(o.x, yb - th, o.xl - o.x + 2, th + 1); c.beginPath(); c.moveTo(o.xl, yb - th); c.bezierCurveTo(o.xl + W * 0.9 + 6, yb - th, o.xl + W + 8, yb + 8, o.xl + W + 8, land + 3); c.lineTo(o.xl + 7, land + 3); c.bezierCurveTo(o.xl + 6, yb + 12, o.xl + 4, yb, o.xl, yb); c.closePath(); c.fillStyle = lg(c, o.xl, 0, o.xl + W + 8, 0, ['#8CCFE8', '#E4F6FC', '#5FB0D3']); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; for(i = 0; i < 9; i++){ var p = (t * 1.5 + i / 9) % 1, xx = o.xl + 7 + (W * 0.85) * rnd(i, 14); c.beginPath(); c.moveTo(xx, mix(yb, land, p)); c.lineTo(xx, Math.min(land, mix(yb, land, p) + 10)); c.stroke(); } for(i = 0; i < 6; i++){ p = (t * 0.55 + i / 6) % 1; c.beginPath(); c.moveTo(o.x + p * (o.xl - o.x), yb - th * (0.2 + 0.6 * rnd(i, 15))); c.lineTo(o.x + p * (o.xl - o.x) - 11, yb - th * (0.2 + 0.6 * rnd(i, 15))); c.stroke(); }
        for(i = 0; i < 7; i++){ p = (t * 1.3 + rnd(i, 16)) % 1; oval(c, o.xl + 8 + W * rnd(i, 17) + (rnd(i, 18) - 0.5) * 26 * p, land - Math.sin(p * PI) * (5 + 14 * z.i), 1.3 + z.i * 1.6, 1.3 + z.i * 1.6, 'rgba(255,255,255,.9)'); } }
      var gh = o.sm ? 17 : 38, gw = o.sm ? 4 : 7; c.fillStyle = '#6E4B2C'; c.fillRect(gx - gw * 1.6, yb - gh - 6, gw * 0.8, gh + 8); c.fillRect(gx + gw * 0.8, yb - gh - 6, gw * 0.8, gh + 8); c.fillRect(gx - gw * 2, yb - gh - 9, gw * 4, gw * 0.7); rr(c, gx - gw * 0.8, yb - th - gh * 0.72 - 1, gw * 1.6, gh * 0.72, 1.5); c.fillStyle = '#B07A45'; c.fill(); c.strokeStyle = '#5B3A1C'; c.lineWidth = 1; c.stroke();
      if(z.pour > 0){ c.strokeStyle = '#fff'; c.lineWidth = o.sm ? 4 : 8; c.lineCap = 'round'; var px = mix(o.xl, o.xd, 0.5); c.beginPath(); c.moveTo(px, o.yb - 26); c.lineTo(px, y); c.stroke(); c.save(); c.translate(px + 6, o.yb - 30); c.rotate(-1.9); rr(c, -8, -20, 16, 24, 4); c.fillStyle = '#C9D2D8'; c.fill(); c.strokeStyle = '#5C6A72'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
      // through the gaps: only those under water leak, the deeper the harder. All jets together carry the outflow
      var rows = holes(o), wet = rows.filter(function(q){ return q > y + 1; }), sum = wet.reduce(function(a, q){ return a + (q - y); }, 0), yv = o.y1 + 1, reach = o.x + o.w - o.xe - 8; if(z.wide) rows.forEach(function(q){ c.fillStyle = '#1F1D1A'; c.fillRect(o.xd, q - (o.sm ? 2.6 : 4.4), o.xe - o.xd, o.sm ? 5.2 : 8.8); });
      if(z.o > 0.002 && sum > 0){ wet.forEach(function(q, j){ var sh = (q - y) / sum, wd = clamp(z.o * sh * (o.sm ? 26 : 62), 0.8, 11), d = Math.min(reach * 0.82, 7 + Math.sqrt((q - y) * Math.max(4, yv - q)) * 0.62); c.beginPath(); c.moveTo(o.xd, q); c.lineTo(o.xe, q); c.quadraticCurveTo(o.xe + d * 0.72, q, o.xe + d, yv); c.strokeStyle = '#7CC4E2'; c.lineWidth = wd; c.lineCap = 'butt'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(0.7, wd * 0.3); c.setLineDash([9, 12]); c.lineDashOffset = -t * 90 - j * 7; c.stroke(); c.setLineDash([]); });
        var th2 = z.o * (o.sm ? 9 : 19); c.fillStyle = lg(c, 0, yv - th2, 0, yv + 2, ['#A5DCF0', '#3E93BD']); c.beginPath(); c.moveTo(o.xe, yv + 2); c.lineTo(o.xe, yv - th2 * 0.6); c.quadraticCurveTo(o.xe + 16, yv - th2 * 1.15, o.xe + 34, yv - th2); c.lineTo(o.x + o.w, yv - th2); c.lineTo(o.x + o.w, yv + 2); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for(i = 0; i < 4; i++){ p = (t * 0.6 + i / 4) % 1; c.beginPath(); c.moveTo(o.xe + p * reach, yv - th2 * 0.55); c.lineTo(o.xe + p * reach + 10, yv - th2 * 0.55); c.stroke(); } }
    }

    /* ---- the forest floor */
    var LEAF = {}, LCOL = [['#D98A2B', '#8A4B12'], ['#C4632A', '#7A3414'], ['#E0AE45', '#936116'], ['#A9682F', '#5E3616'], ['#8C5A33', '#4A2C16']];
    function leaf(i, w){ var k = i % 5 + '|' + Math.round(w), s = LEAF[k + dpr]; if(s) return s; var r = Math.round(w) * 0.75 + 3; return (LEAF[k + dpr] = { r: r, v: canvas(r * 2, r * 2, function(c){ var q = LCOL[i % 5], u = Math.round(w) / 100; c.translate(r, r); c.scale(u, u); c.beginPath(); c.moveTo(-58, 0); for(var j = 0; j < 4; j++){ var x = -36 + j * 24, h = [20, 32, 30, 19][j]; c.quadraticCurveTo(x - 4, -h * 1.25, x + 10, -h * 0.55); } c.quadraticCurveTo(54, -10, 56, 0); for(j = 3; j >= 0; j--){ x = -36 + j * 24; h = [20, 32, 30, 19][j]; c.quadraticCurveTo(x + 14, h * 1.25, x - 4, h * 0.5); } c.closePath(); c.fillStyle = q[0]; c.fill(); c.strokeStyle = q[1]; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(-74, 2); c.lineTo(46, 0); c.lineWidth = 4; c.stroke(); }) }); }
    function putLeaf(c, i, x, y, w, rot, sq, al){ var s = leaf(i, w); c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sq); c.globalAlpha = al == null ? 1 : al; c.drawImage(s.v, -s.r, -s.r, s.r * 2, s.r * 2); c.restore(); }
    function lyr(o){ var g = o.y1 - (o.sm ? 14 : 34); return { g: g, max: (g - o.yb) * 0.92 }; } // the ground, and how thick the fullest layer is drawn
    function trunk(c, x, y, w, top){ c.beginPath(); c.moveTo(x - w * 0.95, y + 6); c.quadraticCurveTo(x - w * 0.48, y - 8, x - w * 0.42, y - 60); c.lineTo(x - w * 0.36, top); c.lineTo(x + w * 0.36, top); c.lineTo(x + w * 0.42, y - 60); c.quadraticCurveTo(x + w * 0.5, y - 8, x + w, y + 6); c.closePath(); c.fillStyle = lg(c, x - w * 0.5, 0, x + w * 0.5, 0, ['#4E3A28', '#8A6B4A', '#5E462F']); c.fill(); c.strokeStyle = 'rgba(40,26,14,.45)'; c.lineWidth = 1.6; for(var i = 0; i < 5; i++){ c.beginPath(); for(var v = top; v < y; v += 14) c.lineTo(x + (i - 2) * w * 0.15 + Math.sin(v / 19 + i * 2) * w * 0.035, v); c.stroke(); } }
    function litterBack(c, o, n){
      var L = lyr(o), i, hz = L.g; c.fillStyle = lg(c, 0, o.y, 0, hz, ['#BFE0B0', '#DDEEC6', '#F2EFD0']); c.fillRect(o.x, o.y, o.w, o.h); for(i = 0; i < 13; i++){ var x = o.x + o.w * (i + rnd(i, 41)) / 13; c.fillStyle = 'rgba(110,100,70,.3)'; c.fillRect(x, o.y, 5 + rnd(i, 42) * 9, hz - o.y); } c.fillStyle = 'rgba(150,176,96,.55)'; c.fillRect(o.x, hz - 22, o.w, 24);
      trunk(c, o.x + o.w * 0.1, hz + 4, o.sm ? 30 : 66, o.y); trunk(c, o.x + o.w * 0.9, hz + 4, o.sm ? 26 : 56, o.y);
      for(i = 0; i < 60; i++){ var a = rnd(i, 43); oval(c, o.x + a * o.w, o.y + rnd(i, 44) * (o.sm ? 14 : 34) + Math.abs(a - 0.5) * (o.sm ? 26 : 70), (o.sm ? 20 : 44) * (0.7 + rnd(i, 45) * 0.6), (o.sm ? 11 : 24) * (0.7 + rnd(i, 46) * 0.6), ['#C98A34', '#B8742C', '#8FA040', '#D9A548', '#A9963E'][i % 5]); }
      c.beginPath(); c.moveTo(o.x, hz); for(i = 0; i <= o.w; i += 12) c.lineTo(o.x + i, hz + Math.sin(i / 60) * 1.6); c.lineTo(o.x + o.w, hz); c.lineTo(o.x + o.w, o.y + o.h); c.lineTo(o.x, o.y + o.h); c.closePath(); soil(c, o, o.x, hz, o.x + o.w, o.y + o.h, n + 3); c.fillStyle = lg(c, 0, hz, 0, hz + (o.sm ? 16 : 34), ['rgba(48,32,18,.95)', 'rgba(48,32,18,0)']); c.fillRect(o.x, hz, o.w, o.sm ? 16 : 34);
    }
    var PILE = null; function pile(o){ // every place a leaf can lie, from the ground up
      if(PILE && PILE.o === o) return PILE; var w = o.sm ? 17 : 32, L = lyr(o), rows = Math.ceil(L.max / (w * 0.15)), cols = Math.ceil(o.w / (w * 0.62)), a = []; for(var r = 0; r < rows; r++) for(var k = 0; k <= cols; k++) a.push({ x: o.x + (k + rnd(r * 97 + k, 51) - 0.3) * w * 0.62, h: (r + rnd(r * 97 + k, 52)) / rows, rot: (rnd(r * 97 + k, 53) - 0.5) * 1.1, i: Math.floor(rnd(r * 97 + k, 54) * 97), old: 0 }); a.sort(function(p, q){ return p.h - q.h; }); return (PILE = { o: o, w: w, a: a, L: L }); }
    var HEAP = null; function heap(o, f){ // the layer as a picture, drawn again only when it has changed
      var p = pile(o), key = Math.round(f * 160); if(HEAP && HEAP.o === o && HEAP.key === key) return HEAP; var th = p.L.max * f, hh = Math.ceil(p.L.max + p.w + 16); HEAP = { o: o, key: key, th: th, hh: hh, v: canvas(o.w, hh, function(c){ c.translate(-o.x, hh - 8 - p.L.g); if(th > 0.6){ c.fillStyle = '#5A3A20'; c.fillRect(o.x, p.L.g - th * 0.92, o.w, th * 0.92 + 2); } p.a.forEach(function(q){ if(q.h > f || f < 0.004) return; var y = p.L.g - q.h * p.L.max, d = q.h / Math.max(f, 0.001); putLeaf(c, d < 0.3 ? 3 + q.i % 2 : q.i, q.x, y, p.w, q.rot, 0.34 + 0.2 * rnd(q.i, 55), 1); }); if(th > 4){ c.fillStyle = lg(c, 0, p.L.g - th, 0, p.L.g, ['rgba(40,24,12,0)', 'rgba(40,24,12,.62)']); c.fillRect(o.x, p.L.g - th, o.w, th + 2); } }) }; return HEAP; }
    function litterLive(c, o, z){
      var p = pile(o), h = heap(o, z.f), t = now0, L = p.L, i, topY = L.g - h.th, n = Math.round(z.i * (o.sm ? 26 : 44)); c.drawImage(h.v, o.x, L.g - h.hh + 8, o.w, h.hh);
      for(i = 0; i < n; i++){ var u = (t * (0.17 + rnd(i, 61) * 0.06) + rnd(i, 62)) % 1, y0 = o.y + (o.sm ? 24 : 50), y = mix(y0, topY, u), x = o.x + rnd(i, 63) * o.w + Math.sin(t * 1.6 + i * 2) * 14 * (1 - u * 0.4); putLeaf(c, i, x, y, p.w * 0.95, Math.sin(t * 1.3 + i) * 1.2, 0.55 + 0.4 * Math.sin(t * 2 + i), Math.min(1, u * 9)); }
      // rotting: crumbs sink into the soil, a little gas goes up; as many as the outflow says
      n = Math.round(z.o * (o.sm ? 34 : 60)); for(i = 0; i < n; i++){ u = (t * (0.2 + rnd(i, 71) * 0.1) + rnd(i, 72)) % 1; x = o.x + 6 + rnd(i, 73) * (o.w - 12); if(i % 4){ var yy = L.g - 2 + u * (o.foot - L.g + (o.sm ? 6 : 10)); c.globalAlpha = 1 - u * u; rr(c, x, yy, o.sm ? 3.4 : 5, o.sm ? 2.4 : 3.6, 1); c.fillStyle = '#F0B060'; c.fill(); } else { c.globalAlpha = 0.75 * (1 - u); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(x + Math.sin(u * 9) * 3, topY - 4 - u * (o.sm ? 26 : 60), 2 + u * 3, 0, 7); c.stroke(); } } c.globalAlpha = 1;
      for(i = 0; i < (o.sm ? 2 : 4); i++){ x = o.x + o.w * (0.2 + i * 0.2); yy = L.g + (o.sm ? 9 : 17) + (i % 2) * 5; c.beginPath(); for(var j = 0; j <= 10; j++) c.lineTo(x + j * (o.sm ? 2 : 4) + Math.sin(t * 0.8 + i) * 4, yy + Math.sin(j * 0.9 + t * 2 + i) * (o.sm ? 1.4 : 2.6)); c.strokeStyle = '#7A3B36'; c.lineWidth = o.sm ? 3.4 : 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = '#E09A90'; c.lineWidth = o.sm ? 2 : 3.8; c.stroke(); }
      if(z.f > 0.02) for(i = 0; i < 3; i++){ x = o.x + o.w * [0.27, 0.32, 0.72][i]; var mh = (o.sm ? 9 : 19) * (i === 1 ? 0.7 : 1); c.fillStyle = '#F3E6CC'; c.fillRect(x - mh * 0.12, topY - mh, mh * 0.24, mh + 4); c.beginPath(); c.ellipse(x, topY - mh, mh * 0.55, mh * 0.42, 0, PI, 0); c.closePath(); c.fillStyle = '#B4552E'; c.fill(); c.strokeStyle = '#6E2C12'; c.lineWidth = 1; c.stroke(); }
    }

    /* ---- the air */
    function airBack(c, o, n){
      var g = o.foot - (o.sm ? 16 : 40), i, s = o.sm ? 0.5 : 1; sky(c, o, g, ['#7DBBE6', '#BFE1F2', '#EAF5F4']); for(i = 0; i < 3; i++) cloud(c, o.x + o.w * (0.08 + i * 0.34), o.y + (g - o.y) * (0.5 + 0.12 * (i % 2)), Math.min(150, o.w * 0.2), 0.6); hills(c, o, g + 2, o.sm ? 9 : 24, '#9CC59A', 0.6); hills(c, o, g + 10, o.sm ? 6 : 14, '#7FB477', 2.2);
      c.beginPath(); c.moveTo(o.x, g + 8 * s); c.lineTo(o.x + o.w * 0.72, g + 8 * s); c.quadraticCurveTo(o.x + o.w * 0.77, g + 12 * s, o.x + o.w * 0.8, o.y + o.h); c.lineTo(o.x, o.y + o.h); c.closePath(); soil(c, o, o.x, g + 8 * s, o.x + o.w, o.y + o.h, 5);
      c.beginPath(); c.moveTo(o.x + o.w * 0.735, g + 13 * s); c.lineTo(o.x + o.w, g + 13 * s); c.lineTo(o.x + o.w, o.y + o.h); c.lineTo(o.x + o.w * 0.8, o.y + o.h); c.quadraticCurveTo(o.x + o.w * 0.775, g + 24 * s, o.x + o.w * 0.735, g + 13 * s); c.closePath(); c.fillStyle = lg(c, 0, g, 0, o.y + o.h, ['#4FA9CC', '#20688F']); c.fill(); turf(c, [[o.x - 4, g + 8 * s], [o.x + o.w * 0.72, g + 8 * s]], o.sm ? 6 : 10);
      // a town with two stacks, then a wood
      var u = o.w * 0.4 / 330, X0 = o.x + o.w * 0.02, y = g + 6 * s; function box(x, w, h, col){ c.fillStyle = col; c.fillRect(X0 + x * u, y - h * u, w * u, h * u); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(X0 + (x + w * 0.72) * u, y - h * u, w * 0.28 * u, h * u); c.fillStyle = 'rgba(255,240,180,.85)'; for(var a = 8; a < w * 0.7 - 6; a += 15) for(var b = 12; b < h - 10; b += 18) c.fillRect(X0 + (x + a) * u, y - (h - b) * u, 7 * u, 9 * u); }
      box(150, 46, 74, '#C98B6B'); box(202, 38, 104, '#8FA3B4'); box(246, 50, 58, '#D9B98A'); box(6, 128, 52, '#A7A39A'); [36, 88].forEach(function(x){ c.beginPath(); c.moveTo(X0 + x * u, y - 50 * u); c.lineTo(X0 + (x + 4) * u, y - 134 * u); c.lineTo(X0 + (x + 20) * u, y - 134 * u); c.lineTo(X0 + (x + 24) * u, y - 50 * u); c.closePath(); c.fillStyle = lg(c, X0 + x * u, 0, X0 + (x + 24) * u, 0, ['#D8D2C8', '#F2EEE6', '#A39C90']); c.fill(); c.fillStyle = '#C4502E'; c.fillRect(X0 + (x + 3.4) * u, y - 126 * u, 17 * u, 9 * u); });
      for(i = 0; i < 9; i++) tree(c, o.x + o.w * (0.45 + i * 0.03), y + 2 + (i % 2) * 3 * s, (o.sm ? 34 : 84) * (0.8 + rnd(i, 31) * 0.4), i + 3, i % 2);
    }
    var CO2 = {}; function gas(c, x, y, r, a, dk, al){ // one molecule: carbon between two oxygens
      var k = Math.round(r * 2) + (dk ? 'd' : 'p') + dpr, v = CO2[k], R = r * 2.6 + 2; if(!v) v = CO2[k] = canvas(R * 2, R * 2, function(q){ q.translate(R, R); [[-1.35, 0.8, dk ? '#D8412F' : '#E9B6AE'], [1.35, 0.8, dk ? '#D8412F' : '#E9B6AE'], [0, 1, dk ? '#22282C' : '#9BA7AE']].forEach(function(p){ q.beginPath(); q.arc(p[0] * r, 0, r * p[1], 0, 7); q.fillStyle = p[2]; q.fill(); q.lineWidth = 0.8; q.strokeStyle = dk ? 'rgba(30,10,8,.8)' : 'rgba(90,100,106,.7)'; q.stroke(); oval(q, p[0] * r - r * 0.25, -r * 0.3, r * 0.25, r * 0.2, 'rgba(255,255,255,.7)'); }); });
      c.save(); c.translate(x, y); c.rotate(a); if(al != null) c.globalAlpha = al; c.drawImage(v, -R, -R, R * 2, R * 2); c.restore(); }
    function airLive(c, o, z){ // z.n molecules in the air, z.old of them there before industry. One stands for 10 GtC
      var g = o.foot - (o.sm ? 16 : 40), s = o.sm ? 0.5 : 1, u = o.w * 0.4 / 330, X0 = o.x + o.w * 0.02, y = g + 6 * s, t = now0, i, p, y0 = o.yb - (o.sm ? 14 : 34), y1 = g - (o.sm ? 34 : 104), cols = Math.ceil(Math.sqrt(135 * o.w / Math.max(20, y1 - y0))), rows = Math.ceil(135 / cols), r = clamp(Math.min(o.w / cols, (y1 - y0) / rows) * 0.2, 2.2, 6.5), seat = [];
      // smoke first, behind the molecules
      if(z.i > 0.004) [48, 100].forEach(function(x, j){ for(var k = 0; k < 8; k++){ var p = (t * 0.16 + k / 8 + j * 0.06) % 1; oval(c, X0 + x * u + p * p * 60 * s + Math.sin(t + k) * 3, y - 134 * u - p * (o.sm ? 34 : 96), (3 + p * 17) * s * (0.35 + z.i), (3 + p * 13) * s * (0.35 + z.i), 'rgba(110,116,122,' + (0.5 * (1 - p) * Math.min(1, 0.3 + z.i)).toFixed(3) + ')'); } });
      for(i = 0; i < z.n; i++){ var q = (i * 53) % (rows * cols), cx0 = q % cols, ry = Math.floor(q / cols), x = o.x + (cx0 + 0.5 + (ry % 2 ? 0.22 : -0.22)) * o.w / cols + Math.sin(t * 0.5 + i) * r * 0.9, yy = mix(y0, y1, (ry + 0.5) / rows) + Math.cos(t * 0.43 + i * 1.7) * r * 0.8; gas(c, x, yy, r, Math.sin(t * 0.2 + i) * 0.8 + i, i >= z.old); }
      // on the way in and on the way out, small: arrows of motion, not counted
      var N = Math.round(z.i * 16); for(i = 0; i < N; i++){ p = (t * 0.22 + i / N) % 1; var sx = X0 + (i % 2 ? 48 : 100) * u; gas(c, sx + p * p * 70 * s + Math.sin(i * 3 + p * 5) * 6 * s, mix(y - 138 * u, y1 - 6, p), r * 0.72, i + t, true, Math.min(1, 3 * (1 - p))); } var Nn = Math.round(z.o * 16); for(i = 0; i < Nn; i++){ p = (t * 0.2 + i / Nn) % 1; var sea = i % 7 < 4, tx = sea ? o.x + o.w * (0.82 + 0.15 * rnd(i, 12)) : o.x + o.w * (0.46 + 0.22 * rnd(i, 12)); gas(c, tx + Math.sin(p * 6 + i) * 5 * s, mix(y1 + 4, sea ? g + 18 * s : g - (o.sm ? 16 : 44), p), r * 0.72, i - t, true, Math.min(1, 4 * (1 - p))); }
      for(i = 0; i < 6; i++){ var wx = o.x + o.w * (0.79 + 0.035 * i) + Math.sin(t * 0.7 + i) * 4; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(wx, g + 20 * s + (i % 2) * 8 * s); c.quadraticCurveTo(wx + 6 * s, g + 15 * s + (i % 2) * 8 * s, wx + 12 * s, g + 20 * s + (i % 2) * 8 * s); c.stroke(); }
    }
    var BACKS = { lake: lakeLive, litter: litterLive, air: airLive };

    /* ================================================================ painting: words and signs */
    function text(c, t, x, y, p, col, al, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function pill(c, t, x, y, p, back, col, ln, al){ c.font = '900 ' + p + 'px ' + font; var w = c.measureText(t).width + p * 1.2, h = p * 1.75; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = back; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.6, p, col, 'center'); return w; }
    function fit(c, t, p, w, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; var m = c.measureText(t).width; return m > w ? Math.max(9, p * w / m) : p; }
    function sign(c, x, y, w, h, title, value, col, sub, sc){ rr(c, x, y, w, h, 11); c.fillStyle = 'rgba(255,253,244,.97)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = col; c.stroke(); var big = h > 60, lo = h < 48 ? 1 : 0, m = x + w / 2, k = w - 12; text(c, title, m, y + (big ? 15 : 12 - lo * 1.5), fit(c, title, big ? 13 : 11.5, k), INK, 'center'); text(c, value, m, y + (sub ? big ? 36 : 27 - lo * 3 : big ? 41 : 32 - lo * 2), fit(c, value, big ? 19 : 15, k), col, 'center'); if(sub) text(c, sub, m, y + (big ? 55 : 40 - lo * 4), fit(c, sub, big ? 13 : 11.5 - lo, k), sc || INK, 'center'); }
    function signs(c, o, a){ var g = o.sm ? 5 : 12, W0 = o.w - (S.q && !G.nar && !G.card && o.x + o.w > G.W - 2 ? 44 : 0), w = (W0 - g * 4) / 3, m = o.sm ? 1.16 : 1.08, w2 = w * m, w1 = (W0 - g * 4 - w2) / 2; // a question without a chart leaves the corner to the full screen button
      [[g, w1, IN], [g * 2 + w1, w2, POOL], [g * 3 + w1 + w2, w1, OUT]].forEach(function(q, i){ var v = a[i]; sign(c, o.x + q[0], o.foot + (o.sm ? 1 : 4), q[1], o.bh, v[0], v[1], q[2], v[2], v[3]); }); }
    function status(k, q){ return (q === 'up' ? '▲ ' : q === 'dn' ? '▼ ' : '') + WORD[k][q]; } function scol(q){ return q === 'up' ? IN : q === 'dn' ? OUT : INK; }

    /* ---- the strip chart */
    function tick0(m, n){ var r = m / n, p = Math.pow(10, Math.floor(Math.log10(r))), q = r / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
    function panel(c, r, o){ // r [x, y, w, h] of a card. o: title, lo, hi, x0, x1 (years), fmt, now, marks. Gives px, py and the plot box
      var sm = G.small; rr(c, r[0], r[1], r[2], r[3], 14); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(43,59,68,.5)'; c.stroke(); var X0 = r[0] + (o.fmt ? sm ? 58 : 76 : 20), X1 = r[0] + r[2] - (sm ? 14 : 20), Y0 = r[1] + (sm ? 27 : 36), Y1 = r[1] + r[3] - (o.foot === false ? sm ? 10 : 14 : sm ? 24 : 30), px = function(v){ return mix(X0, X1, (v - o.x0) / (o.x1 - o.x0)); }, py = function(v){ return mix(Y1, Y0, (v - o.lo) / (o.hi - o.lo)); }, v, d;
      text(c, o.title, r[0] + 12, r[1] + (sm ? 13 : 17), sm ? 12 : 14, INK); if(o.fmt){ d = tick0(o.hi - o.lo, Y1 - Y0 > 110 ? 4 : 2.5); for(v = Math.ceil(o.lo / d) * d; v <= o.hi + 1e-9; v += d){ c.strokeStyle = 'rgba(43,59,68,.13)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, py(v)); c.lineTo(X1, py(v)); c.stroke(); text(c, o.fmt(v), X0 - 6, py(v), sm ? String(o.fmt(v)).length > 7 ? 9.6 : 11 : 12.5, '#46545C', 'right', 800); } }
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y0 - 4); c.lineTo(X0, Y1); c.lineTo(X1, Y1); c.stroke(); if(o.foot !== false){ d = o.step || Math.max(1, tick0(o.x1 - o.x0, sm ? 5 : 7)); for(v = Math.ceil(o.x0 / d) * d; v <= o.x1 + 1e-9; v += d) if(v >= 0 && !(v + d <= o.x1 + 1e-9 && v + 2 * d > o.x1 + 1e-9 && px(o.x0 + d) - X0 < (sm ? 40 : 48))) text(c, (v + d > o.x1 + 1e-9 ? (o.per || 'year') + ' ' : '') + Math.round(v), Math.min(px(v), X1 - (v + d > o.x1 + 1e-9 ? 14 : 0)), Y1 + (sm ? 12 : 15), sm ? 11 : 12.5, '#46545C', 'center', 800); }
      return { px: px, py: py, X0: X0, X1: X1, Y0: Y0, Y1: Y1 }; }
    function bands(c, b, D){ // blue where more comes in, orange where more goes out. D: [t, in, out]. One shape per stretch
      var run = [], up = null; function flush(){ if(run.length > 1){ c.fillStyle = up ? 'rgba(21,96,189,.24)' : 'rgba(194,74,0,.24)'; c.beginPath(); run.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[1])); }); run.slice().reverse().forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[2])); }); c.closePath(); c.fill(); } run = []; }
      D.forEach(function(z, i){ var d = z[1] - z[2], n = d === 0 ? up : d > 0; if(up !== null && n !== up){ var a = D[i - 1], d0 = a[1] - a[2], f = d0 === d ? 0 : d0 / (d0 - d), m = [mix(a[0], z[0], f), mix(a[1], z[1], f), mix(a[1], z[1], f)]; run.push(m); flush(); run.push(m); } up = n; run.push(z); }); flush(); }
    function line(c, b, D, j, col, w, dash){ c.beginPath(); D.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[j])); }); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; if(dash) c.setLineDash(dash); c.stroke(); c.setLineDash([]); }
    function clip(c, b){ c.save(); c.beginPath(); c.rect(b.X0, b.Y0 - 8, b.X1 - b.X0 + 8, b.Y1 - b.Y0 + 10); c.clip(); }
    function strip(c){
      var k = G.card, p = pl(), H = P.H, sm = G.small, w = p.win, x1 = Math.max(w, P.t + (P.k === 'air' ? 0 : w * 0.14)), x0 = x1 - w, gap = sm ? 5 : 8, h1 = (k[3] - gap) * 0.54, wd = WORD[P.k], f = function(v){ return X.com(v * p.k); }, D = H.filter(function(q, i){ return q[0] >= x0 - 1e-9 || H[i + 1] && H[i + 1][0] >= x0; }), oMax = D.reduce(function(a, q){ return Math.max(a, q[2]); }, 0), hi = Math.max(p.Imax, Math.ceil(oMax / p.Imax * 4) / 4 * p.Imax) * 1.04;
      var b = panel(c, [k[0], k[1], k[2], h1], { title: 'In and out, ' + wd.ax + ' a year', lo: 0, hi: hi, x0: x0, x1: x1, fmt: f, foot: false }), n = D[D.length - 1]; clip(c, b); bands(c, b, D); line(c, b, D, 2, OUT, sm ? 3.4 : 4.4); line(c, b, D, 1, IN, sm ? 3.4 : 4.4); c.restore();
      var nx = b.px(n[0]), yi = b.py(n[1]), yo = b.py(n[2]), d = sm ? 11 : 13, a = Math.abs(yi - yo) < d * 2 ? (yi <= yo ? 1 : -1) * (d - Math.abs(yi - yo) / 2) : 0, li = yi - a, lo = yo + a, end = b.Y1 - 6, first = b.Y0 - 2; if(Math.max(li, lo) > end){ if(li > lo){ li = end; lo = Math.min(lo, end - d * 2); } else { lo = end; li = Math.min(li, end - d * 2); } } [[yi, IN, 'in', Math.max(first, li)], [yo, OUT, 'out', Math.max(first, lo)]].forEach(function(q){ c.beginPath(); c.arc(nx, q[0], sm ? 4.5 : 6, 0, 7); c.fillStyle = q[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); var right = nx < b.X1 - 52; pill(c, q[2], nx + (right ? 11 : -11), q[3], sm ? 12 : 14, '#fff', q[1], q[1], right ? 'left' : 'right'); });
      var base = p.base || 0, lo = P.k === 'air' ? 500 : 0, b2 = panel(c, [k[0], k[1] + h1 + gap, k[2], k[3] - h1 - gap], { title: wd.mid + ', ' + wd.ax, lo: lo, hi: (base + p.Smax) * 1.03, x0: x0, x1: x1, fmt: f }), E = D.map(function(q){ return [q[0], base + q[3]]; }); clip(c, b2); if(!lo){ c.beginPath(); c.moveTo(b2.px(E[0][0]), b2.Y1); E.forEach(function(q){ c.lineTo(b2.px(q[0]), b2.py(q[1])); }); c.lineTo(b2.px(n[0]), b2.Y1); c.closePath(); c.fillStyle = 'rgba(10,110,100,.2)'; c.fill(); } line(c, b2, E, 1, POOL, sm ? 3.4 : 4.4); c.restore(); c.beginPath(); c.arc(nx, b2.py(base + n[3]), sm ? 4.5 : 6, 0, 7); c.fillStyle = POOL; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
      c.setLineDash([3, 5]); c.strokeStyle = 'rgba(27,42,51,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(nx, b.Y0 - 4); c.lineTo(nx, b.Y1); c.moveTo(nx, b2.Y0 - 4); c.lineTo(nx, b2.Y1); c.stroke(); c.setLineDash([]);
      if(P.run && P.run.tp != null && P.run.tp >= x0){ var tx = b.px(P.run.tp), ty = b2.py(base + E.reduce(function(m, q){ return Math.max(m, q[1] - base); }, 0)); c.strokeStyle = INK; c.lineWidth = 1.6; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(tx, b.Y0); c.lineTo(tx, b.Y1); c.moveTo(tx, ty); c.lineTo(tx, b2.Y1); c.stroke(); c.setLineDash([]); if(nx - tx > (sm ? 60 : 90)) pill(c, 'highest: in = out', tx, b2.py(base + p.Smax) + (sm ? 8 : 12), sm ? 11 : 13, INK, '#fff', null, tx < b.X0 + 70 ? 'left' : null); }
    }
    function drawPlace(c, k, o, z){ c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); BACKS[k](c, o, z); c.restore(); }
    function paint(){
      if(!G || !P) return; var c = cx, q = S.q, k = q ? q.p.w.k : P.k; if(!bg || bg.k !== k) bg = still(k); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(q){ problem(c, q); return; }
      var p = pl(), o = G.pic[0], out = outNow(), q2 = st(), z = { f: P.S / p.Smax, i: P.I / p.Imax, o: Math.min(1.5, out / p.Imax), milk: P.milk || 0, pour: P.pour, wide: P.on }; if(k === 'air'){ z.n = Math.round((p.base + P.S) / 10); z.old = Math.round(p.base / 10); } drawPlace(c, k, o, z);
      var w = WORD[k], u = ' ' + p.unit, oo = q2 === 'eq' ? P.I : out, ppm = k === 'air' ? ' · ' + Math.round((p.base + P.S) / p.ppm) + ' ppm' : ''; signs(c, o, [[w.inn + (o.sm ? ' a year' : ', a year'), X.show(k, P.I) + u], [w.mid, (k === 'air' ? X.com(p.base + P.S) : X.show(k, P.S)) + u, status(k, q2) + ppm, scol(q2)], [w.out + (o.sm ? ' a year' : ', a year'), X.show(k, oo) + u]]);
      pill(c, w.gate + ' ' + X.show(k, P.I) + u + (k === 'lake' ? ' a year' : o.sm ? '' : ' a year'), G.lab[0], G.lab[1], o.sm ? 13 : 15.5, IN, '#fff', null, 'left');
      if(P.milk != null) pill(c, 'Milk left: ' + Math.round(P.milk * 100) + '%', mix(o.x2, o.xd, 0.5), Math.min(o.y1 - 14, level(o, z.f) + (o.sm ? 16 : 26)), o.sm ? 13 : 16, '#fff', INK, INK); if(k === 'air') pill(c, '1 drawn = 10 GtC', o.x + o.w - 8, o.sm ? G.lab[1] + 52 : G.lab[1], o.sm ? 11 : 12.5, 'rgba(255,253,244,.95)', INK, null, 'right');
      strip(c);
    }

    /* ================================================================ painting: a question */
    function inTheir(k, p){ return p.w.the.charAt(0).toUpperCase() + p.w.the.slice(1); }
    function prep(q){ // what the picture needs once per question
      var p = q.p, i, a; if(p.bars){ var I = [], O = []; for(i = 0; i < p.n; i++){ I.push([i, p.Iy[i]], [i + 1, p.Iy[i]]); O.push([i, p.Oy[i]], [i + 1, p.Oy[i]]); } q.I = I; q.O = O; } else if(p.I){ q.I = p.I; q.O = p.O; }
      if(q.I){ q.top = Math.max.apply(null, q.I.concat(q.O).map(function(v){ return v[1]; })); q.V = [[0, p.S0 || 0]]; for(i = 1; i <= p.n * 20; i++){ a = i / 20; var m = a - 0.025; q.V.push([a, q.V[i - 1][1] + (at(q.I, m) - at(q.O, m)) * 0.05]); } var v = q.V.map(function(x){ return x[1]; }); q.lo = Math.min.apply(null, v); q.hi = Math.max.apply(null, v); if(p.bars) q.lo = q.hi - q.lo < q.lo * 0.1 ? Math.floor(q.lo / 10) * 10 - 10 : 0; if(!p.bars){ var pad = (q.hi - q.lo) * 0.45; q.lo -= pad; q.hi += (q.hi - q.lo) * 0.12; } }
    }
    function at(D, t){ for(var i = 1; i < D.length; i++) if(t <= D[i][0] && D[i][0] > D[i - 1][0]) return mix(D[i - 1][1], D[i][1], (t - D[i - 1][0]) / (D[i][0] - D[i - 1][0])); return D[D.length - 1][1]; }
    function vAt(q, t){ var i = clamp(t * 20, 0, q.V.length - 1), a = Math.floor(i), z = Math.min(q.V.length - 1, a + 1); return mix(q.V[a][1], q.V[z][1], i - a); }
    function problem(c, q){
      var p = q.p, w = p.w, k = w.k, d = q.done, still = K.reduced(), o = G.pic[0], u = ' ' + w.unit, N = X.num, wd = WORD[k], per = ' a ' + w.per;
      if(q.I){
        var end = p.type === 'now' ? p.at : p.n, tt = d ? still ? end : Math.min(end, q.t / 3.4 * p.n) : p.type === 'now' ? p.at : 0, eps = p.bars ? 0.001 : 0, i = at(q.I, Math.min(p.n, tt + eps)), ou = at(q.O, Math.min(p.n, tt + eps)), V = d ? vAt(q, tt) : p.bars ? p.S0 : null, f = V == null ? 0.5 : 0.12 + 0.8 * (V - q.lo) / (q.hi - q.lo), s0 = X.state(i, ou, q.top);
        drawPlace(c, k, o, { f: f, i: i / q.top * 0.85, o: ou / q.top * 0.85, milk: 0, n: 45 + Math.round(f * 75), old: 45 }); signs(c, o, [[w.inn, N(X.PLACES ? M.round(i, 1) : i) + u], [inTheir(k, p), p.bars && V != null ? N(M.round(V, 1)) + u : d ? wd[s0] : '?', d && p.bars ? 'year ' + Math.min(p.n, Math.ceil(tt - 1e-6)) : 'year ' + (d ? Math.round(tt) : p.type === 'now' ? p.at : 0)], [w.out, N(M.round(ou, 1)) + u]]);
        var r = G.card, gap = G.small ? 5 : 8, h1 = (r[3] - gap) * 0.56, b = panel(c, [r[0], r[1], r[2], h1], { title: 'In and out, ' + w.unit + ' a year', lo: 0, hi: q.top * 1.14, x0: 0, x1: p.n, fmt: N, step: p.n > 6 ? G.small ? 2 : 1 : 1 }), D = []; for(var j = 0; j <= p.n * 20; j++) D.push([j / 20, at(q.I, j / 20), at(q.O, j / 20)]); if(p.bars) D = q.I.map(function(v, n){ return [v[0], v[1], q.O[n][1]]; });
        if(d) bands(c, b, p.bars ? D.filter(function(v){ return v[0] <= Math.ceil(tt - 1e-6); }) : D.filter(function(v){ return v[0] <= tt; })); line(c, b, D, 2, OUT, G.small ? 3.4 : 4.4); line(c, b, D, 1, IN, G.small ? 3.4 : 4.4); var g0 = p.bars ? 0.5 : [0.07, 0.93, 0.5].map(function(v){ return v * p.n; }).filter(function(v){ return (p.at == null || Math.abs(v - p.at) > p.n * 0.14) && Math.abs(at(q.I, v) - at(q.O, v)) > q.top * 0.08; })[0] || p.n * 0.07, a1 = at(q.I, g0), a2 = at(q.O, g0), sg = a1 >= a2 ? -1 : 1, pd = G.small ? 14 : 17; pill(c, 'in', b.px(g0), Math.max(b.Y0 + 4, b.py(a1) + sg * pd), G.small ? 12 : 14, '#fff', IN, IN); pill(c, 'out', b.px(g0), Math.max(b.Y0 + 4, Math.min(b.Y1 - 10, b.py(a2) - sg * pd)), G.small ? 12 : 14, '#fff', OUT, OUT);
        var b2 = panel(c, [r[0], r[1] + h1 + gap, r[2], r[3] - h1 - gap], { title: 'How much there is' + (p.bars ? ', ' + w.unit : ''), lo: q.lo, hi: q.hi + (p.bars ? (q.hi - q.lo) * 0.12 : 0), x0: 0, x1: p.n, fmt: p.bars ? N : null, step: p.n > 6 ? G.small ? 2 : 1 : 1 });
        if(d){ if(p.type === 'now') line(c, b2, q.V, 1, 'rgba(10,110,100,.35)', 2.4, [5, 6]); line(c, b2, q.V.filter(function(v){ return v[0] <= tt + 1e-9; }), 1, POOL, G.small ? 3.4 : 4.4); c.beginPath(); c.arc(b2.px(tt), b2.py(vAt(q, tt)), 6, 0, 7); c.fillStyle = POOL; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); } else { text(c, '?', (b2.X0 + b2.X1) / 2, (b2.Y0 + b2.Y1) / 2, G.small ? 34 : 48, 'rgba(10,110,100,.55)', 'center'); if(p.bars){ c.beginPath(); c.arc(b2.px(0), b2.py(p.S0), 6, 0, 7); c.fillStyle = POOL; c.fill(); } }
        var mk = p.type === 'now' ? p.at : d && p.type === 'peak' && tt >= +p.answer ? +p.answer : null; if(mk != null){ c.setLineDash([4, 5]); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(b.px(mk), b.Y0); c.lineTo(b.px(mk), b.Y1); c.moveTo(b2.px(mk), b2.Y0); c.lineTo(b2.px(mk), b2.Y1); c.stroke(); c.setLineDash([]); pill(c, 'year ' + mk, b.px(mk), b.Y1 - (G.small ? 10 : 14), G.small ? 12 : 14, INK, '#fff'); }
        return;
      }
      if(p.type === 'first'){
        var sm = Math.max(p.A.S, p.B.S), fm = Math.max(p.A.F, p.B.F), yr = d ? (still ? Math.min(p.A.T, p.B.T) * Math.LN2 : Math.min(q.t / 4, 1) * Math.min(p.A.T, p.B.T) * Math.LN2) : 0; [p.A, p.B].forEach(function(l, n){ var g = G.pic[n], left = Math.exp(-yr / l.T); drawPlace(c, k, g, { f: 0.1 + 0.88 * l.S / sm, i: 0.12 + 0.75 * l.F / fm, o: 0.12 + 0.75 * l.F / fm, milk: left, wide: false }); signs(c, g, [[wd.inn + per, N(l.F) + u], ['Holds', N(l.S) + u, d ? 'stays ' + N(l.T) + ' ' + (l.T === 1 ? w.per : w.pers) : null], [wd.out + per, N(l.F) + u]]); pill(c, up1(w.the.replace('the ', '')) + ' ' + (n ? 'B' : 'A'), g.x + 10, g.y + (g.sm ? 15 : 24), g.sm ? 14 : 18, INK, '#fff', null, 'left'); pill(c, d ? 'Milk left: ' + Math.round(left * 100) + '%' : 'Milk', mix(g.x2, g.xd, 0.5), Math.min(g.y1 - 13, level(g, 0.1 + 0.88 * l.S / sm) + (g.sm ? 15 : 26)), g.sm ? 12.5 : 16, '#fff', INK, INK); });
        c.fillStyle = 'rgba(255,255,255,.9)'; if(G.nar) c.fillRect(0, G.H / 2 - 1.5, G.W, 3); else c.fillRect(G.W / 2 - 1.5, 0, 3, G.H); return;
      }
      var S1 = p.S, F1 = p.F, F2 = p.F2 || p.F, mxS = Math.max(p.S, p.type === 'settle' ? p.key : 0), mxF = Math.max(F1, F2), age = d ? (still ? 1e3 : q.t / 1.1) * p.T : 0, set = p.type === 'settle', lf = p.type === 'left', Sn = set && d ? X.step(S1, F2, p.T, age) : S1, In = set ? F2 : F1, On = set && d ? Sn / p.T : F1, tl = lf ? d ? Math.min(age, p.t) : 0 : 0, share = Math.exp(-tl / p.T), z = { f: 0.86 * Sn / mxS * (p.type === 'time' ? 0.72 : 1), i: 0.8 * In / mxF, o: 0.8 * On / mxF, milk: lf && k === 'lake' ? share : 0, dye: /dye/.test(w.tr) }, ask = p.type === 'time' && !d ? p.ask : ''; if(set && d && Math.abs(Sn / p.key - 1) < 0.006){ Sn = p.key; On = F2; }
      drawPlace(c, k, o, z); var fT = 'stays ' + N(p.T) + ' ' + p.w.pers; signs(c, o, [[wd.inn + per, (ask === 'F' ? '?' : N(In)) + u], [k === 'lake' ? up1(p.w.the) + ' holds' : wd.mid, ask === 'S' ? '?' + u : (set && d ? N(M.round(Sn, Sn > 100 ? 0 : 1)) : N(S1)) + u, set ? d ? wd[X.state(In, On, mxF)] : 'before the change' : p.type === 'time' ? (d || ask === 'S' || ask === 'F' ? fT : 'stays ? ' + p.w.pers) : d ? fT : null, set && d ? scol(X.state(In, On, mxF)) : null], [wd.out + per, set && !d ? '?' + u : (ask === 'F' ? '?' : N(M.round(On, On > 100 ? 0 : 1))) + u]]);
      if(lf) pill(c, d ? 'After ' + N(M.round(tl, 1)) + ' ' + w.pers + ': ' + Math.round(share * 100) + '% left' : k === 'lake' ? '100% of the ' + (/milk/.test(w.tr) ? 'milk' : 'dye') : '100% of the marked leaves', k === 'lake' ? mix(o.x2, o.xd, 0.5) : o.x + o.w / 2, k === 'lake' ? level(o, z.f) + (o.sm ? 18 : 34) : o.y + o.h * 0.42, o.sm ? 14 : 18, '#fff', INK, INK);
      if(set && !d) pill(c, 'Inflow now ' + N(F2) + u + per, o.x + 10, o.y + (o.sm ? 16 : 26), o.sm ? 13 : 17, IN, '#fff', null, 'left');
      if(d && G.card){ // the way there
        var kk = G.card, x9 = set ? 5 * p.T : Math.max(p.t * 1.25, p.T * 2), t9 = set ? Math.min(age, x9) : tl, L = [], n9 = 80; for(j = 0; j <= n9; j++){ var t0 = t9 * j / n9; L.push([t0, set ? X.step(S1, F2, p.T, t0) : 100 * Math.exp(-t0 / p.T)]); } b = panel(c, kk, { title: set ? up1(p.w.pool) + ', ' + w.unit : 'Share left, percent', lo: 0, hi: set ? mxS * 1.12 : 108, x0: 0, x1: x9, fmt: N, per: w.per }); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(27,42,51,.6)'; c.lineWidth = 2; c.beginPath(); if(!p.gone){ c.moveTo(b.X0, b.py(p.key)); c.lineTo(b.X1, b.py(p.key)); } c.moveTo(b.px(p.T), b.Y0); c.lineTo(b.px(p.T), b.Y1); c.stroke(); c.setLineDash([]); line(c, b, L, 1, POOL, 4.4); pill(c, 'one residence time', b.px(p.T), b.Y0 + 6, G.small ? 11.5 : 13, INK, '#fff', null, 'left'); }
    }
    function aria(){
      if(S.q){ var p = S.q.p; cv.setAttribute('aria-label', S.q.I ? p.w.inn + ' year by year: ' + pts(p, S.q.I) + '. ' + p.w.out + ': ' + pts(p, S.q.O) + '.' + (p.at != null ? ' Marked: year ' + p.at + '.' : '') : p.type === 'first' ? 'Two places side by side, with the sizes and flows of the question.' : up1(p.w.the) + ' with the numbers of the question.'); return; }
      var w = WORD[P.k], u = ' ' + pl().unit; cv.setAttribute('aria-label', w.tab + '. ' + w.gate + ' ' + X.show(P.k, P.I) + u + ' a year. ' + w.mid + ' ' + X.show(P.k, (pl().base || 0) + P.S) + u + ', ' + w[st()] + '. ' + w.out + ': ' + X.show(P.k, outNow()) + u + ' a year.'); }
    function pts(p, D){ var a = []; for(var t = 0; t <= p.n; t++) if(!p.bars || t < p.n) a.push(X.num(M.round(at(D, p.bars ? t + 0.5 : t), 1))); return a.join(', '); }

    function goTab(k){ if(P) KEEP[P.k] = P; EX.tab = k; tabs.value(k); P = KEEP[k] || fresh(k); KEEP[k] = P; kN = KN[k]; kN.value(P.I); was = ''; show(); cue.hide(false); if(!K.used('eco-pl-in')) cue.show(); refHtml(); }
    function show(){ G = null; sync(); P.said = ''; PILE = HEAP = null; if(!S.q) tell(); layout(true); aria(); run(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knob(){ return kN.el.querySelector('.tk2-knob'); }
    function atEl(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'eco-pl-in', text: 'Drag the inflow', side: 'right', at: function(){ var a = atEl(knob()); return [a[0], a[1] + 16]; } });
    var tour = K.tour({ key: 'eco-pl', label: 'Show me how', steps: [
      { id: 'in', text: 'Drag what comes in. What goes out answers late: it follows the pool, not your hand.', target: knob },
      { id: 'fall', text: 'Now let the inflow fall year after year. When does the pool stop rising?', target: function(){ return bFall; } },
      { id: 'tab', text: 'Leaves on a forest floor and carbon in the air obey the same rule.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[1]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(EX.tab !== 'lake') tour.did('tab'); });
    function startTour(){ cue.hide(false); if(!S.q){ KEEP = {}; P = null; goTab('lake'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'pl-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">The rule</h3><p>Change of the pool = in − out. As long as more comes in than goes out, the pool rises, even if the inflow is falling. It is largest at the moment when the two are equal.</p>' +
        '<h3 class="ls-title-l">Residence time</h3><p>Residence time = pool / flux, when in and out are equal. In this tool the same share leaves every year, so out = pool / <i>T</i>. That makes a steady pool equal to inflow × <i>T</i>. After one residence time 37% of a tracer is still there: the share left is e<sup>−<i>t</i>/<i>T</i></sup>.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p><b>Lake:</b> the small lake of the notes, 600,000 m³ with 240,000 m³ a year, so 2.5 years. It is an example, not a real lake. <b>Forest floor:</b> litter stays 4.0 years on average in 14 temperate deciduous forests and 0.4 in 4 tropical rain forests (studies from about 1980, in a table of the University of California, Davis). The leaf fall of 500 g/m² is a round example. <b>Air:</b> Global Carbon Budget 2025: 425.6 ppm in 2025, about 278 ppm before industry, 2.124 GtC per ppm. In 2015 to 2024 land and sea took up about 5.6 GtC a year, and emissions were about 11.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The lake is well mixed, has no evaporation, and its outflow grows evenly with the water it holds. Real leaf fall comes in autumn. Here it is spread over the year. The jets, leaves and crumbs show more or less, they are not a count.</p><p><b>Carbon in the air is no forecast.</b> The tool lets land and sea take up the same share of the extra carbon each year, 5.6 of 313 GtC. That fits today. That share fell by about a third from 1959 to 2012 (Raupach and others, 2014), so real uptake would lag behind the tool, more so later on. Carbon that was taken up can also come back. CO₂ is invisible, and it mixes through all the air, not in one layer.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'pl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, t: 0 }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; prep(q); s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      show(); var form = el('form', 'pl-form'), msg = el('div', 'pl-msg'), sol = el('ol', 'pl-sol'), act = el('div', 'pl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }
      if(p.table) form.appendChild(el('div', 'pl-table', T.dataTable(p.table.cols, p.table.rows, 'In ' + p.w.unit)));
      if(p.options){ var fs = el('fieldset', 'pl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pl-op', '<input type="radio" name="pl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'pl-num', '<span class="pl-lab">Your answer</span><span class="pl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); inp.setAttribute('inputmode', 'decimal'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri pl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; }), v = X.check(p, inp ? inp.value : k[0] ? k[0].o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); k.forEach(function(l){ l.classList.add('is-no'); });
      });
      function good(l){ return l.o.key === p.answer; }
      function answer(){ return p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.num(p.key) + (p.unit === '%' ? '' : ' ') + p.unit; }
      function finish(shown){
        q.done = true; q.t = 0; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(good(l) ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + answer() + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'pl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('ecology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); aria(); run(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!P) P = fresh('lake'); if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; goTab(EX.tab); } refHtml(); if(user) T.event('ecology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('lake');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pl = { S: S, EX: EX, P: function(){ return P; }, G: function(){ return G; }, out: outNow, st: st, said: function(){ return P.said; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
