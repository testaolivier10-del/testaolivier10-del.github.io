/* Beak Selection Lab (evolution/tools/beak-selection-lab.html): docs/tools-v2-beak-selection-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: selection changes who survives; the next generation shifts only if the trait is inherited. Fifty finches stand in
   line by beak depth. The student chooses the seeds a dry season leaves and how strongly beaks are inherited.

   A bird never moves along the ruler and never changes: it only stands there, or is a pale shape once it has died. Another
   average always comes from other birds. A.ad and A.yn hold what is drawn (a: 0 gone to 1 there); the flags read the same
   birds, so picture and numbers cannot disagree, also in the middle of a change.
   Model: EvoMath.beakSelectionLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.EvoTools, M = window.EvoMath, K = window.LevlKit2, X = M && M.beakSelectionLab;
  if(!T || !X) return;
  var SLUG = 'beak-selection-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A22', SEL = '#A83E00', YNG = '#0A5F73', OLD = '#46524B'; // before, survivors, young: one color each. A picture keeps its colors in dark mode.

  /* ================================================================ the animals (100 wide, 80 tall, feet at 46, 77). t 0..1 is the trait */
  function line(c, w, col, p){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  function bodyPath(c){ c.beginPath(); c.moveTo(11, 53); c.bezierCurveTo(22, 37, 38, 30, 50, 24); c.bezierCurveTo(54, 9, 72, 4, 81, 13); c.bezierCurveTo(87, 19, 87, 30, 82, 36); c.bezierCurveTo(80, 52, 70, 65, 50, 67); c.bezierCurveTo(34, 68, 20, 62, 11, 53); c.closePath(); }
  function finch(c, t){
    var g, d = mix(2.6, 17, t), L = mix(12, 22, t), y = 25;
    c.lineCap = 'round'; c.lineJoin = 'round';
    line(c, 2.6, '#4A3B2F', [44, 64, 42, 76, 49, 77]); line(c, 2.6, '#4A3B2F', [53, 64, 53, 76, 60, 77]); line(c, 2, '#4A3B2F', [42, 76, 37, 77]); line(c, 2, '#4A3B2F', [53, 76, 48, 77]);
    c.beginPath(); c.moveTo(18, 48); c.lineTo(-3, 57); c.lineTo(-1, 64); c.lineTo(22, 60); c.closePath(); c.fillStyle = '#5B4936'; c.fill(); line(c, 1.2, '#3F3124', [16, 52, -1, 60]);
    bodyPath(c); g = c.createLinearGradient(40, 14, 58, 68); g.addColorStop(0, '#7A6248'); g.addColorStop(0.42, '#9A8061'); g.addColorStop(0.62, '#DCC7A2'); g.addColorStop(1, '#F0E2C4'); c.fillStyle = g; c.fill();
    c.save(); bodyPath(c); c.clip(); c.strokeStyle = '#8A6E4E'; c.lineWidth = 2; for(var i = 0; i < 11; i++){ var a = 58 + (i % 4) * 6.5, b = 40 + Math.floor(i / 4) * 8 + (i % 2) * 3; c.beginPath(); c.moveTo(a, b); c.lineTo(a - 1.5, b + 4.5); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(50, 32); c.bezierCurveTo(62, 40, 58, 54, 40, 57); c.bezierCurveTo(26, 59, 14, 56, 6, 55); c.bezierCurveTo(18, 44, 34, 32, 50, 32); c.closePath(); g = c.createLinearGradient(40, 32, 34, 58); g.addColorStop(0, '#7B6147'); g.addColorStop(1, '#4E3D2D'); c.fillStyle = g; c.fill();
    line(c, 1.5, '#C9AE86', [51, 42, 36, 49, 20, 53]); line(c, 1.5, '#C9AE86', [51, 48, 38, 53, 24, 56]);
    bodyPath(c); c.lineWidth = 1.6; c.strokeStyle = 'rgba(50,36,22,.75)'; c.stroke();
    // the beak: only its depth (and a little length) differs between birds
    c.beginPath(); c.moveTo(80, y - d); c.quadraticCurveTo(84 + L * 0.75, y - d * 0.85, 83 + L, y + 2); c.lineTo(80, y + 1.5); c.closePath(); g = c.createLinearGradient(80, y - d, 84, y + d); g.addColorStop(0, '#FFC25E'); g.addColorStop(1, '#D9791B'); c.fillStyle = g; c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#6E3A08'; c.stroke();
    c.beginPath(); c.moveTo(80, y + 1.5); c.lineTo(81 + L, y + 2.5); c.quadraticCurveTo(82 + L * 0.5, y + d * 0.95, 79, y + d * 0.95); c.closePath(); c.fillStyle = '#C96A14'; c.fill(); c.stroke();
    c.beginPath(); c.arc(72.5, 18.5, 3.5, 0, 7); c.fillStyle = '#17110B'; c.fill(); c.beginPath(); c.arc(73.8, 17.2, 1.15, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  function mussel(c, t){
    var s = mix(0.3, 1.08, t), g; c.save(); c.translate(48, 78); c.scale(s, s); c.translate(-50, -60); function p(){ c.beginPath(); c.moveTo(4, 56); c.bezierCurveTo(14, 26, 48, 2, 78, 8); c.bezierCurveTo(104, 14, 102, 44, 80, 54); c.bezierCurveTo(54, 64, 22, 62, 4, 56); c.closePath(); }
    p(); g = c.createLinearGradient(30, 4, 60, 62); g.addColorStop(0, '#6C86B8'); g.addColorStop(0.5, '#33487A'); g.addColorStop(1, '#17223F'); c.fillStyle = g; c.fill(); c.save(); p(); c.clip(); c.strokeStyle = 'rgba(200,215,245,.42)'; c.lineWidth = 2; for(var i = 1; i < 6; i++){ c.beginPath(); c.moveTo(4, 56); c.bezierCurveTo(14 + i * 2, 26 + i * 6, 40, 4 + i * 9, 40 + i * 11, 6 + i * 3); c.bezierCurveTo(50 + i * 10, 20 + i * 3, 40 + i * 9, 50, 20 + i * 8, 60); c.stroke(); } c.restore(); p(); c.lineWidth = 2.4 / s; c.strokeStyle = '#0E1730'; c.stroke(); c.restore();
  }
  function beetle(c, t){
    var h = mix(6, 40, t), g, i; c.lineCap = 'round'; c.lineJoin = 'round'; for(i = 0; i < 3; i++) line(c, 3, '#241309', [24 + i * 14, 62, 18 + i * 15, 70, 14 + i * 17, 77]);
    c.beginPath(); c.ellipse(32, 52, 28, 18, 0, 0, 7); g = c.createLinearGradient(20, 34, 40, 70); g.addColorStop(0, '#A85A2A'); g.addColorStop(0.5, '#6B2F12'); g.addColorStop(1, '#351507'); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#1F0C04'; c.stroke(); line(c, 1.8, '#2B1207', [8, 46, 30, 42, 56, 46]);
    c.beginPath(); c.ellipse(62, 54, 12, 13, 0, 0, 7); c.fillStyle = '#5A260F'; c.fill(); c.stroke(); c.beginPath(); c.arc(67, 51, 2.4, 0, 7); c.fillStyle = '#FFE3B0'; c.fill();
    c.beginPath(); c.moveTo(66, 45); c.quadraticCurveTo(76 + h * 0.3, 44, 76 + h * 0.5, 44 - h); c.quadraticCurveTo(82 + h * 0.62, 52 - h * 0.2, 72, 56); c.closePath(); c.fillStyle = '#E08A2C'; c.fill(); c.strokeStyle = '#6E3A08'; c.stroke();
  }
  var DRAW = { finch: finch, mussel: mussel, beetle: beetle };
  function traitT(kind, v){ return kind === 'finch' ? clamp((v - 7) / 5, 0, 1) : kind === 'mussel' ? clamp((v - 2.2) / 6.8, 0, 1) : clamp((v - 1.4) / 7.2, 0, 1); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(){ return { kind: 'year', shift: 0, s: 0, h: 0.75 }; }
    function freshGen(){ return { kind: 'gens', f: X.flock(), s: 3, h: 0.75, hist: [{ m: 9.4, s: null }] }; }
    var EX = { year: fresh(), gens: freshGen() }, tab = 'year', S = { mode: 'explore', q: null, st: EX.year }, G = null, dpr = 1, font = 'sans-serif', bg = null, bgKey = '', SPR = {};

    /* ---- the stage */
    var WHY = { year: 'Seeds decide who lives. Inheritance decides what lasts', gens: 'Each bird stays the same. The population moves' };
    var stage = el('div', 'bk-stage'), head = K.head({ purpose: WHY.year, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'year', items: [{ value: 'year', label: 'One dry season', short: 'One season' }, { value: 'gens', label: 'Many generations', short: 'Generations' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'bk-scene', '<svg class="bk-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="bk-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'bk-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the averages are where they are' }), why = el('div', 'bk-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'bk-bar'); layer.el.appendChild(bar);
    var bPlay = el('button', 'bk-b is-main', K.icon('play') + '<span>Play the season</span>'), bNext = el('button', 'bk-b is-main', '<span>Next generation</span>' + K.icon('play')), bAgain = el('button', 'bk-b', K.icon('again') + '<span>Start again</span>');
    [bPlay, bNext, bAgain].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    bPlay.addEventListener('click', function(){ first(); play(); }); bNext.addEventListener('click', function(){ first(); tour.did('next'); nextGen(); });
    bAgain.addEventListener('click', function(){ if(S.st.kind === 'year') EX.year = S.st = fresh(); else EX.gens = S.st = freshGen(); syncKnobs(); script = null; change(true); });
    var kS = K.drag(layer, { key: 'evo-bk-seeds', label: 'Seeds left, from only small to only large', min: -X.SMAX, max: X.SMAX, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: seedWord, onInput: function(v){ S.st.s = v; first(); if(S.q) S.q.touched(); tour.did('seeds'); change(); } });
    var kH = K.drag(layer, { key: 'evo-bk-inh', label: 'How strongly beak depth is inherited', min: 0, max: 4, step: 1, value: 3, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return hText(X.HS[v]); }, onInput: function(v){ S.st.h = X.HS[v]; first(); if(S.q) S.q.touched(); tour.did('inh'); change(); } });
    kS.el.classList.add('is-seed'); kH.el.classList.add('is-inh');
    function seedWord(v){ var a = Math.abs(v); return !a ? 'every size' : (a >= 4 ? 'almost only ' : a === 3 ? 'mostly ' : 'more ') + (v > 0 ? 'large' : 'small') + (a >= 3 ? ' ones' : ' ones than usual'); }
    function hText(h){ return X.hword(h) + ' (' + h + ')'; }
    function knobsOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function syncKnobs(){
      var st = S.st, on = knobsOn(), line = st.kind === 'line'; kS.hide(line || !on); kH.hide(line || !on); if(!line){ kS.value(st.s); kH.value(X.HS.indexOf(st.h)); }
      bar.hidden = !!S.q; bPlay.hidden = st.kind !== 'year'; bNext.hidden = st.kind !== 'gens'; if(st.kind === 'gens') bNext.disabled = st.hist.length > X.GENS || !!script; place();
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (S.st.kind === 'line' ? (needYoung() ? (ph ? 430 : 500) : (ph ? 300 : 380)) : (ph ? 560 : 580)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 540 : 560, ph ? 620 : 760) + 'px';
    }
    function needYoung(){ var q = S.q; return !!q && S.st.kind === 'line' && (q.p.seen === true || q.p.type === 'next'); }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, st = S.st, g = { W: W, H: H, nar: nar, line: st.kind === 'line', gens: st.kind === 'gens' }, k = knobsOn(), short = H < 500;
      var c0, c1; if(g.line){ c0 = 0; c1 = st.L.v.length - 1; } else if(g.gens){ c0 = X.LO; c1 = X.HI; } else { c0 = -6 + st.shift; c1 = 6 + st.shift; }
      g.c0 = c0; g.c1 = c1; g.n = c1 - c0 + 1; g.pad = nar ? 6 : 18; g.cw = (W - 2 * g.pad) / g.n;
      // lanes from the top: bar, seeds knob, adults, flags, ruler, inheritance knob, young (or the track of averages), flags
      var stk = g.stk = W < 780, bar0 = S.q ? 0 : stk ? 52 : 0, foot = S.q && window.innerWidth >= 1000 ? 12 : 0;
      g.kSy = g.line ? 0 : (stk ? bar0 + 44 : 40); g.kSx = stk ? [54, W - 56] : [S.q ? 200 : Math.max(470, W * 0.46), W - 70]; g.sky = g.line ? 34 : g.kSy + 26;
      g.flag = nar ? 27 : 30; g.rul = g.line ? 40 : nar ? 32 : 36; g.kh = g.line ? (needYoung() ? 14 : 0) : stk ? 58 : 50; g.foot = (needYoung() || !g.line ? g.flag + 6 : 0) + foot;
      var free = H - g.sky - g.flag - g.rul - g.kh - g.foot; g.two = !g.line || needYoung();
      g.b1 = g.two ? free * (g.gens ? 0.56 : 0.52) : free; g.b2 = g.two ? free - g.b1 : 0;
      g.yA = g.sky + g.b1; g.yR = g.yA + g.flag; g.yK = g.yR + g.rul; g.yY = g.yK + g.kh + g.b2; g.kHy = g.yK + (stk ? 40 : 27); g.kHx = stk ? [nar ? 58 : 104, W - 62] : [Math.max(330, W * 0.42), W - 90];
      if(g.line && !g.two) g.yY = H;
      // birds: as wide as their column allows, stacked in rows that go back over the ground
      var most = 10; if(g.line) most = Math.max.apply(null, st.L.n.concat(st.L.y || [0])); var small = Math.min(g.b1, g.two && !g.gens ? g.b2 : 1e9) - (g.line ? 30 : 4), per = 1, bestW = 0, rows, k2; for(k2 = 1; k2 < (g.line ? 7 : 4); k2++){ var wk = Math.min(g.cw * (g.line ? 0.9 : k2 > 1 ? 1.12 : 1.18) / k2, g.line ? 120 : 92, small / (0.8 + (Math.ceil(most / k2) - 1) * (g.line ? 0.44 : 0.3))); if(wk > bestW){ bestW = wk; per = k2; } } g.per = per; rows = Math.ceil(most / per);
      g.bw = bestW; g.bh = g.bw * 0.8; g.zig = g.line || per > 1 ? 0 : Math.max(0, Math.min(0.17 * g.cw, (g.cw * 1.25 - g.bw) / 2)); g.dy = rows > 1 ? Math.min(g.bh * 0.8, (small - g.bh) / (rows - 1)) : 0;
      G = g; bg = null; SPR = {}; place(); if(!A.ad.length) targets(true); paint();
    }
    function cX(c){ return G.pad + G.cw * (c - G.c0 + 0.5); }
    function vX(v){ return G.line ? cX((v - S.st.L.v[0]) / S.st.L.K.step) : cX((v - X.MID) / X.STEP); }
    function place(){
      if(!G) return; if(!G.line){ kS.place([G.kSx[0], G.kSy, G.kSx[1], G.kSy]); kH.place([G.kHx[0], G.kHy, G.kHx[1], G.kHy]); }
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ what stands on the picture */
    var A = { ad: [], yn: [], on: 0 }, raf = 0, last = 0, now0 = 0, seen = true, script = null;
    function yearNow(){ var st = S.st; return X.year(st.kind === 'gens' ? st.f : X.flock(st.shift), st.s, st.h); }
    function q0(){ return S.q && !S.q.done ? S.q : null; }
    function hideDead(){ var q = q0(); return !!q && q.p.type === 'next' && q.p.ask === 'surv'; }
    function hideMeans(){ var q = q0(); return !!q && (/diff|fitness/.test(q.p.type) || q.p.type === 'make' && !q.show); }
    function showYoung(){ var q = S.q; if(!q) return true; if(q.p.type === 'make') return true; if(q.p.type === 'next') return q.done || q.p.ask !== 'young'; return q.p.seen === true; }
    function set(list, want, fast, d0, spread){ // want: { 'c|j': 0 or 1 }. Birds come and go; none is moved
      var have = {}; list.forEach(function(o){ have[o.k] = o; });
      Object.keys(want).forEach(function(k){ if(have[k]) return; var q = k.split('|'); list.push(have[k] = { k: k, c: +q[0], j: +q[1], a: fast ? want[k] : list.fresh ? want[k] : 0, t: 0, w: 0, r: rnd(+q[0] * 31 + +q[1], 7) }); });
      list.forEach(function(o){ var t = want[o.k] == null ? 0 : want[o.k]; if(fast){ o.a = t; o.t = t; o.w = 0; } else if(o.t !== t){ o.t = t; o.w = now0 + (d0 || 0) + o.r * (spread == null ? 0.22 : spread); } });
      for(var i = list.length - 1; i >= 0; i--) if(want[list[i].k] == null && list[i].a === 0 && list[i].t === 0) list.splice(i, 1);
      list.sort(function(p, q){ return q.j - p.j || p.c - q.c; });
    }
    function wants(){
      var st = S.st, ad = {}, yn = {}, y;
      if(st.kind === 'line'){ var L = st.L, dead = hideDead(); L.n.forEach(function(n, c){ for(var j = 0; j < n; j++) ad[c + '|' + j] = dead || order(n, c).indexOf(j) < L.a[c] ? 1 : 0; }); if(L.y && showYoung()) L.y.forEach(function(n, c){ for(var j = 0; j < n; j++) yn[c + '|' + j] = 1; }); return { ad: ad, yn: yn }; }
      y = yearNow(); X.cols(st.kind === 'gens' ? st.f : X.flock(st.shift)).forEach(function(c){ y.live[c].forEach(function(on, j){ ad[c + '|' + j] = st.kind === 'gens' && !(script && script.dying) ? 1 : on ? 1 : 0; }); });
      if(st.kind === 'year') X.cols(y.young).forEach(function(c){ for(var j = 0; j < y.young[c]; j++) yn[c + '|' + j] = 1; });
      return { ad: ad, yn: yn, y: y };
    }
    var ORD = {}; function order(n, c){ var k = n + '-' + c; if(!ORD[k]){ var a = []; for(var i = 0; i < n; i++) a.push(i); ORD[k] = M.shuffle(M.rng(n * 17 + c + 3), a); } return ORD[k]; }
    function targets(fast){ var w = wants(); set(A.ad, w.ad, fast); set(A.yn, w.yn, fast); }
    function val(c){ return S.st.kind === 'line' ? S.st.L.v[c] : X.mm(c); }
    function avg(list){ var a = 0, b = 0; list.forEach(function(o){ a += o.a * val(o.c); b += o.a; }); return b > 0.5 ? a / b : null; }
    function settled(){ return A.ad.concat(A.yn).every(function(o){ return o.a === o.t; }); }
    function before(){ var st = S.st; return st.kind === 'line' ? st.L.m0 : X.mean(st.kind === 'gens' ? st.f : X.flock(st.shift)); }

    function change(all){
      if(script && !all){ script = null; syncKnobs(); } if(all){ A.ad = []; A.yn = []; }
      targets(K.reduced() || all); words(); if(K.reduced()){ paint(); return; } run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt;
      [A.ad, A.yn].forEach(function(L){ L.fresh = false; for(var i = L.length - 1; i >= 0; i--){ var o = L[i]; if(o.a !== o.t && now0 >= o.w){ var d = dt / 0.38; o.a = o.t > o.a ? Math.min(o.t, o.a + d) : Math.max(o.t, o.a - d); } } });
      if(script) stepScript(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ---- the year as a film: all alive, the season, the survivors, their young */
    function play(){
      if(K.reduced()){ change(); cause.take(X.takeaway(yearNow())); return; } var w = wants(), all = {}; Object.keys(w.ad).forEach(function(k){ all[k] = 1; }); set(A.ad, all); set(A.yn, {}, false, 0, 0.1);
      script = { t0: now0, i: 0, y: w.y, steps: [[0.9, function(){ cause.set(X.chain(w.y, window.innerWidth < 600).slice(0, 1)); script.peck = true; }], [2.0, function(){ set(A.ad, w.ad, false, 0, 2.0); }], [4.5, function(){ script.peck = false; cause.set(X.chain(w.y, window.innerWidth < 600).slice(0, -1)); }], [5.1, function(){ set(A.yn, w.yn, false, 0, 1.8); }], [7.4, function(){ script = null; words(); cause.take(X.takeaway(w.y)); }]] };
      cause.set([{ t: X.count(X.flock()) + ' birds, each with the beak it grew up with', role: 'old' }]); run(); T.event('evolution-tool-use', { tool: SLUG, what: 'play' });
    }
    function stepScript(){ while(script && script.i < script.steps.length && now0 - script.t0 >= script.steps[script.i][0]) script.steps[script.i++][1](); }
    function nextGen(){
      var st = S.st; if(script || st.hist.length > X.GENS) return; var y = yearNow(), nf = y.young;
      function done(){ st.f = nf; st.hist.push({ m: y.m2, s: st.s, h: st.h, m1: y.m1, n1: y.n1 }); script = null; targets(K.reduced()); syncKnobs(); words(true); }
      if(K.reduced()){ A.ad = []; done(); targets(true); paint(); return; }
      script = { t0: now0, i: 0, dying: true, peck: true, steps: [[0.5, function(){ var w = wants(); set(A.ad, w.ad, false, 0, 1.1); }], [2.4, function(){ script.dying = false; script.peck = false; script.birth = true; A.gone = A.ad; A.ad = []; A.ad.fresh = false; A.gone.forEach(function(o){ o.t = 0; }); st.f = nf; var w = {}; X.cols(nf).forEach(function(c){ for(var j = 0; j < nf[c]; j++) w[c + '|' + j] = 1; }); set(A.ad, w, false, 0.35, 0.8); }], [4.0, function(){ A.gone = null; done(); }]] };
      syncKnobs(); words(); run(); T.event('evolution-tool-use', { tool: SLUG, what: 'generation' });
    }

    /* ================================================================ painting */
    function sprite(kind, v, ghost){
      var key = kind + v + ghost; if(SPR[key]) return SPR[key]; var w = G.bw, u = w / 104, c0 = document.createElement('canvas'), c = c0.getContext('2d'); c0.width = Math.ceil((w + 12) * dpr); c0.height = Math.ceil((G.bh + 12) * dpr); c.scale(dpr, dpr); c.translate(6 + 4 * u, 6); c.scale(u, u); DRAW[kind](c, traitT(kind, v));
      if(ghost){ var im = c0, g = document.createElement('canvas'), d = g.getContext('2d'); g.width = im.width; g.height = im.height; d.drawImage(im, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#8B8577'; d.fillRect(0, 0, g.width, g.height); c0 = g; }
      return (SPR[key] = c0);
    }
    function env(){ var st = S.st; return st.kind === 'line' ? st.L.K === X.KINDS.mussel ? 'mussel' : st.L.K === X.KINDS.beetle ? 'beetle' : 0.6 : st.s / X.SMAX; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, e = env(), i, g, x, y; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      var dry = typeof e === 'number' ? (e + 1) / 2 : 0, sky = e === 'mussel' ? ['#9CC3D6', '#DCECF0'] : e === 'beetle' ? ['#A9D3A2', '#E4F1D2'] : [hex('#8CC6E8', '#8FC3E2', dry), hex('#DDF0F3', '#FBE9C4', dry)];
      var gnd = e === 'mussel' ? ['#A7AFAE', '#7F8A8A'] : e === 'beetle' ? ['#C9B98B', '#A79461'] : [hex('#B9CC82', '#E9CE94', dry), hex('#8FAE5E', '#CFA768', dry)], hz = G.sky - (G.line ? 6 : 12);
      g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
      if(e !== 'beetle'){ c.fillStyle = '#4F9BB8'; c.fillRect(0, hz - 9, W, 12); c.fillStyle = 'rgba(255,255,255,.5)'; for(i = 0; i < W / 40; i++) c.fillRect(rnd(i, 1) * W, hz - 7 + rnd(i, 2) * 6, 10 + rnd(i, 3) * 16, 1); }
      if(typeof e === 'number'){ c.fillStyle = hex('#7C9A72', '#A08263', dry); c.beginPath(); c.moveTo(W * 0.02, hz + 2); c.lineTo(W * 0.1, hz - 26); c.quadraticCurveTo(W * 0.13, hz - 22, W * 0.16, hz - 27); c.lineTo(W * 0.3, hz + 2); c.closePath(); c.fill(); }
      g = c.createLinearGradient(0, hz, 0, G.yA + 8); g.addColorStop(0, gnd[1]); g.addColorStop(0.25, gnd[0]); g.addColorStop(1, gnd[0]); c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
      if(G.two && !G.gens){ g = c.createLinearGradient(0, G.yK, 0, H); g.addColorStop(0, '#CFE3D2'); g.addColorStop(1, '#A9CBB4'); c.fillStyle = g; c.fillRect(0, G.yK, W, H - G.yK); }
      if(G.gens){ c.fillStyle = '#F6F1E2'; c.fillRect(0, G.yK, W, H - G.yK); }
      for(i = 0; i < W * G.b1 / 900; i++){ x = rnd(i, 4) * W; y = hz + 8 + rnd(i, 5) * (G.yA - hz - 10); c.fillStyle = 'rgba(80,55,25,.1)'; c.beginPath(); c.ellipse(x, y, 3 + rnd(i, 6) * 7, 1.4, 0, 0, 7); c.fill(); }
      if(e === 'mussel'){ c.fillStyle = 'rgba(70,80,80,.2)'; for(i = 0; i < 18; i++){ c.beginPath(); c.ellipse(rnd(i, 8) * W, hz + rnd(i, 9) * G.b1, 30 + rnd(i, 3) * 40, 8 + rnd(i, 2) * 8, 0, 0, 7); c.fill(); } }
      // the seeds that are left, on the ground: few when the season is hard
      if(typeof e === 'number'){ var se = G.line ? (S.st.L.dir > 0 ? 4 : S.st.L.dir < 0 ? -4 : 0) : S.st.s, num = Math.round((G.nar ? 60 : 130) * (1 - 0.09 * Math.abs(se))); for(i = 0; i < num; i++) seed(c, rnd(i, 21) * W, hz + 6 + rnd(i, 22) * (G.yA - hz - 6), rnd(i, 23) < 0.5 + se * 0.1, G.nar ? 0.75 : 1); }
      return v;
    }
    function seed(c, x, y, big, k){
      if(!big){ c.beginPath(); c.ellipse(x, y, 2.6 * k, 1.9 * k, 0.4, 0, 7); c.fillStyle = '#7C4A17'; c.fill(); return; }
      var r = 5.4 * k; c.fillStyle = '#5E3A1C'; c.beginPath(); for(var i = 0; i < 10; i++){ var a = i * PI / 5 + 0.3, q = i % 2 ? r * 0.78 : r * 1.4; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9); } c.closePath(); c.fill(); c.beginPath(); c.arc(x - r * 0.15, y - r * 0.2, r * 0.6, 0, 7); c.fillStyle = '#A8743C'; c.fill();
    }
    function chipAt(c, t, x, y, col, side, solid){ // a label that starts at x and grows to one side, kept on the picture
      c.font = '900 ' + (G.nar ? 12.5 : 14.5) + 'px ' + font; var w = c.measureText(t).width + (G.nar ? 12 : 18), h = G.nar ? 21 : 24, x0 = clamp(side > 0 ? x + 4 : side < 0 ? x - w - 4 : x - w / 2, 3, G.W - w - 3);
      c.beginPath(); if(c.roundRect) c.roundRect(x0, y - h / 2, w, h, h / 2); else c.rect(x0, y - h / 2, w, h); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + (G.nar ? 6 : 9), y + 0.8); return [x0, x0 + w];
    }
    function vline(c, x, y0, y1, col, dash, w){ c.beginPath(); c.setLineDash(dash || []); c.moveTo(x, y0); c.lineTo(x, y1); c.lineWidth = w || 3; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    function arrow(c, x0, x1, y, col){ if(Math.abs(x1 - x0) < 5) return; var d = x1 > x0 ? 1 : -1, h = Math.min(8, Math.abs(x1 - x0)); c.lineWidth = 3.5; c.strokeStyle = c.fillStyle = col; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1 - d * h, y); c.stroke(); c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 - d * h, y - 5); c.lineTo(x1 - d * h, y + 5); c.closePath(); c.fill(); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,253,244,.85)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }
    function slot(o, foot){ var per = G.per, r = Math.floor(o.j / per), k = o.j % per, x = cX(o.c) + (k - (per - 1) / 2) * (G.cw * 0.88 / per) + (o.j % 2 ? 1 : -1) * G.zig + (rnd(o.c * 13 + o.j, 2) - 0.5) * G.cw * 0.05; return [x, foot - 3 - r * G.dy]; }
    function flock(c, list, foot, kind, adult){
      var still = K.reduced(), w = G.bw + 12, h = G.bh + 12, i, peck = script && script.peck;
      for(i = 0; i < list.length; i++){ var o = list[i], p = slot(o, foot), v = val(o.c), a = o.a; if(!adult && a <= 0) continue;
        if(adult && a < 1 && !(A.gone === list)){ c.globalAlpha = (1 - a) * 0.3; c.drawImage(sprite(kind, v, true), p[0] - w / 2, p[1] - h + 7, w, h); }
        if(a <= 0) continue; c.globalAlpha = adult ? a : 1; var ang = 0, up = 0, z = adult ? 1 : ease(a);
        if(!still && kind === 'finch'){ var cyc = peck ? 1.1 + o.r * 0.5 : 5 + o.r * 6, ph = ((now0 + o.r * 40) % cyc) / (peck ? cyc : 0.7); if(ph < 1) ang = Math.sin(ph * PI) * 0.5; else if(!peck){ var hp = ((now0 + o.r * 77) % (7 + o.r * 5)) / 0.3; if(hp < 1) up = Math.sin(hp * PI) * G.bh * 0.12; } }
        c.save(); c.translate(p[0], p[1] - up); if(z < 1) c.scale(z, z); if(ang){ c.rotate(ang); } c.drawImage(sprite(kind, v, false), -w / 2, -h + 7, w, h); c.restore();
      } c.globalAlpha = 1;
    }
    function paint(){
      if(!G) return; var c = cx, st = S.st, q = S.q, W = G.W, H = G.H, kind = st.kind === 'line' ? st.L.kind : 'finch', m0 = before(), nar = G.nar, i;
      var key = st.kind + '|' + (st.kind === 'line' ? st.L.kind + st.L.dir : st.s); if(!bg || key !== bgKey){ bg = drawBg(); bgKey = key; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var x0 = vX(m0), hid = hideMeans(), mS = avg(A.ad), xs = mS == null ? x0 : vX(mS), dead = A.ad.some(function(o){ return o.a < 1; }) || (st.kind !== 'line' && st.kind !== 'gens'), mark = q && q.p.type === 'fitness' ? q.p.mark : -1;
      if(mark >= 0){ c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); if(c.roundRect) c.roundRect(cX(mark) - G.cw / 2 + 2, G.sky - 28, G.cw - 4, G.yR - G.sky + 26, 14); else c.rect(cX(mark) - G.cw / 2, G.sky, G.cw, G.b1); c.fill(); }
      if(A.gone){ A.gone.forEach(function(o){ if(o.a > 0) o.a = Math.max(0, o.a - 0.05); }); flock(c, A.gone, G.yA, kind, true); }
      if(G.line) for(i = G.c0; i <= G.c1; i += 2){ c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(cX(i) - G.cw / 2, G.sky - 4, G.cw, G.yR - G.sky + 4); if(G.two) c.fillRect(cX(i) - G.cw / 2, G.yK, G.cw, G.yY - G.yK + 2); }
      flock(c, A.ad, G.yA, kind, true);
      if(G.line){ var L = st.L, hd = hideDead(); L.n.forEach(function(n, k){ var top = G.yA - 3 - (Math.ceil(n / G.per) - 1) * G.dy - G.bh - 12; text(c, hd ? String(n) : n + ' → ' + L.a[k], cX(k), Math.max(12, top), nar ? 13.5 : 16, INK, 'center', 900); }); }
      // ruler
      var y = G.yR, rh = G.rul; c.fillStyle = '#FFF8E3'; c.fillRect(0, y, W, rh); c.fillStyle = '#D8C48F'; c.fillRect(0, y, W, 2); c.fillRect(0, y + rh - 2, W, 2);
      var every = G.cw < 25 ? 3 : G.cw < 38 ? 2 : 1; for(i = G.c0; i <= G.c1; i++){ var big = (i - G.c0) % every === (every === 3 ? 1 : 0); vline(c, cX(i), y + 2, y + (big ? 8 : 5), '#7A6A45', null, 1.5); if(big && (G.line || cX(i) > (nar ? 46 : 64) && cX(i) < W - (nar ? 46 : 64))) { c.font = '800 ' + (nar ? 12 : 13.5) + 'px ' + font; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(G.line ? String(+val(i).toFixed(2)) : val(i).toFixed(1), cX(i), y + 14.5); } }
      c.font = '700 ' + (nar ? 11 : 12) + 'px ' + font; c.fillStyle = '#5C5033'; c.textAlign = 'center'; c.fillText((st.kind === 'line' ? st.L.K.trait : 'beak depth') + ', ' + (st.kind === 'line' ? st.L.K.unit : 'mm'), W / 2, y + rh - (nar ? 7 : 8));
      if(!G.line){ var hw = nar ? 30 : 46; [[7.2, 2], [12, W - hw - 2]].forEach(function(e){ var u = hw / 58; c.save(); c.beginPath(); c.rect(e[1], y + 2, hw, rh - 4); c.fillStyle = '#FFF8E3'; c.fill(); c.clip(); c.translate(e[1] - 47 * u, y + rh / 2 - 26 * u); c.scale(u, u); finch(c, traitT('finch', e[0])); c.restore(); }); }
      // flags: everyone before, the survivors, the young
      if(!hid){
        var dir = xs >= x0 - 0.5 ? 1 : -1, yf = G.yA + G.flag / 2 + 1, bottom = G.gens ? G.yR : G.two ? G.yY + 2 : G.yR, unk = hideDead();
        if(!G.gens || script){ vline(c, x0, G.yA - G.b1 * 0.55, G.yR, OLD, [6, 5], 2.5); if(bottom > G.yK) vline(c, x0, G.yK + 2, bottom, OLD, [6, 5], 2.5); }
        var showS = dead && !unk && !(script && script.birth) && !(G.gens && !script);
        if(showS){ vline(c, xs, G.yA - G.b1 * 0.62, G.yR, SEL, null, 3.5); chipAt(c, 'survivors ' + M.fixed(mS, 2), xs, yf, SEL, dir, true); }
        if(!G.gens || script && !script.birth) chipAt(c, 'before ' + M.fixed(m0, 2), x0, yf, OLD, showS ? -dir : 0); else { vline(c, xs, G.yA - G.b1 * 0.62, G.yR, YNG, null, 3.5); chipAt(c, 'average ' + M.fixed(mS, 2), xs, yf, YNG, 0, true); }
        if(showS && Math.abs(xs - x0) > 6) arrow(c, x0, xs, G.yA - G.b1 * 0.6, SEL);
      }
      if(G.two && !G.gens){
        flock(c, A.yn, G.yY, kind, false); var mY = avg(A.yn), exact = st.kind === 'line' && mY != null && settled() ? st.L.m2 : mY;
        if(mY != null && !hid){ var xy = vX(exact), d2 = xy >= x0 - 0.5 ? 1 : -1, yb = G.yY + G.flag / 2 + 3; vline(c, xy, G.yY - G.b2 * 0.6, G.yY + 4, YNG, null, 3.5); chipAt(c, (nar ? 'young ' : 'their young ') + M.fixed(exact, 2), xy, yb, YNG, Math.abs(xy - x0) < 2 ? 0 : d2, true); if(Math.abs(xy - x0) > 6) arrow(c, x0, xy, G.yY - G.b2 * 0.58, YNG); }
        else if(q && q.p.type === 'next' && !q.done) text(c, 'Their young: ?', W / 2, G.yK + (G.yY - G.yK) / 2 + 8, nar ? 20 : 26, YNG, 'center', 900);
      }
      if(q && q.p.type === 'make' && !q.done){ if(q.p.both) goal(c, q.p.a, G.yA + G.flag / 2 + 1, SEL, 'survivors ' + M.fixed(q.p.a, 2)); goal(c, q.p.b, G.yY + G.flag / 2 + 3, YNG, 'young ' + M.fixed(q.p.b, 2)); }
      if(G.gens) track(c);
      if(!G.line && knobsOn()) lanes(c); else if(!G.line && q) lanesText(c);
    }
    function goal(c, v, y, col, t){ if(S.q.show){ return; } var x = vX(v); vline(c, x, y - 34, y - 8, col, [3, 4], 3); chipAt(c, 'goal: ' + t, x, y, col, 0); }
    function lanesText(c){ text(c, 'Seeds left: ' + seedWord(S.st.s), G.nar ? 12 : 18, G.nar ? 18 : 24, G.nar ? 14 : 16, INK); }
    function lanes(c){ // the words of the two knobs, and what each end means
      var n = G.nar, st = S.st, yS = G.kSy, px = n ? 13.5 : 15.5;
      text(c, 'Seeds left: ' + seedWord(st.s), G.stk ? 10 : G.kSx[0] - 26, yS - (n ? 25 : 25), px, INK, 'left', 900);
      for(var i = 0; i < 3; i++) seed(c, G.kSx[0] - 38 + i * 6, yS + (i % 2 ? 3 : -2), false, 1.15); seed(c, G.kSx[1] + 32, yS, true, 1.25);
      var yH = G.kHy, col = '#0A4E5F'; if(G.stk) text(c, 'Beaks are inherited: ' + hText(st.h), 10, yH - 24, px, col, 'left', 900); else text(c, 'Beaks are inherited: ' + hText(st.h), 18, yH, px, col, 'left', 900);
      text(c, n ? 'no' : 'not at all', G.kHx[0] - (n ? 34 : 26), yH, n ? 12 : 13, col, n ? 'center' : 'right'); text(c, 'fully', G.kHx[1] + (n ? 21 : 26), yH, n ? 12 : 13, col, 'left');
    }
    function track(c){ // every generation's average on the same ruler, going down
      var st = S.st, y0 = G.yK + G.kh + 14, y1 = G.H - 12, n = X.GENS, dy = (y1 - y0) / n, i, px = G.nar ? 12 : 13.5; c.strokeStyle = 'rgba(70,82,75,.22)'; c.lineWidth = 1; for(i = 0; i <= n; i++){ c.beginPath(); c.moveTo(G.pad, y0 + i * dy); c.lineTo(G.W - G.pad, y0 + i * dy); c.stroke(); }
      vline(c, vX(9.4), y0 - 6, y1, OLD, [5, 5], 2); c.beginPath(); st.hist.forEach(function(g, k){ var x = vX(g.m), y = y0 + k * dy; if(k) c.lineTo(x, y); else c.moveTo(x, y); }); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = YNG; c.stroke();
      st.hist.forEach(function(g, k){ var x = vX(g.m), y = y0 + k * dy, w = X.SD / X.STEP * G.cw, side = g.m >= 9.4 ? 1 : -1; c.fillStyle = 'rgba(10,95,115,.16)'; c.fillRect(x - w, y - Math.min(6, dy * 0.3), 2 * w, Math.min(12, dy * 0.6)); c.beginPath(); c.arc(x, y, G.nar ? 5 : 6.5, 0, 7); c.fillStyle = YNG; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); text(c, M.fixed(g.m, 2), x + side * (w + 6), y, px, YNG, side > 0 ? 'left' : 'right', 900); });
      for(i = 0; i <= n; i++) text(c, i ? String(i) : 'start', side0(i), y0 + i * dy, px, i < st.hist.length ? OLD : '#98A09A', side0(i) < G.W / 2 ? 'left' : 'right');
      function side0(){ return st.hist[st.hist.length - 1].m >= 9.4 ? G.pad + 2 : G.W - G.pad - 2; }
    }

    /* ---- words: the cause line and the reader's version */
    function words(grew){
      var st = S.st, q = S.q, t; if(q){ t = st.kind === 'line' ? 'A line-up of ' + st.L.K.many + ' by ' + st.L.K.trait + '. ' + st.L.v.map(function(v, i){ return st.L.n[i] + ' at ' + v + ' ' + st.L.K.unit + (hideDead() ? '' : ', ' + st.L.a[i] + ' lived'); }).join('; ') + '.' : 'Fifty finches in line by beak depth. Seeds left: ' + seedWord(st.s) + '. Beaks inherited ' + hText(st.h) + '.'; cv.setAttribute('aria-label', t); return; }
      var y = yearNow();
      if(st.kind === 'year'){ cause.set(X.chain(y, window.innerWidth < 600)); t = '50 finches average 9.40 mm. ' + y.n1 + ' survive and average ' + X.f2(y.m1) + '. Their young average ' + X.f2(y.m2) + '.'; }
      else { var n = st.hist.length - 1, d = st.hist[n].m - st.hist[0].m, g = st.hist[n];
        if(!n || script) cause.set([{ t: seedWord(st.s) === 'every size' ? 'seeds of every size are left' : seedWord(st.s).replace(' ones', ' seeds') + ' are left', role: 'env' }, { t: st.s ? (st.s > 0 ? 'deeper' : 'smaller') + ' beaks get more food' : 'no beak does better', role: 'sel' }, { t: 'survivors raise the next generation', role: 'yng' }]);
        else if(n >= X.GENS) cause.take(Math.abs(d) < 0.05 ? 'Six generations on, the average is where it began. ' + (st.h === 0 ? 'Without inheritance, selection leaves no mark.' : 'Pushes that cancel, or no push, leave no shift.') : 'Six generations moved the average by ' + X.shift(d) + ', and not one bird changed its beak.');
        else cause.set([{ t: g.n1 + ' of 50 lived, averaging ' + X.f2(g.m1), role: 'sel' }, { t: g.h === 0 ? 'beaks not inherited' : 'young keep ' + Math.round(g.h * 100) + '% of the shift', role: 'yng' }, { t: 'generation ' + n + ' averages ' + X.f2(g.m) + ' mm', role: 'yng' }]);
        t = 'Generation ' + n + ' averages ' + X.f2(g.m) + ' millimeters. It started at 9.40.'; }
      cv.setAttribute('aria-label', 'Finches in line by beak depth. ' + t); say(t); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'evo-bk-seeds', text: 'Drag to change the seeds', side: 'below', at: function(){ return at(knobEl(kS)); } });
    var cue2 = K.cue(layer, { key: 'evo-bk-next', text: 'Press to breed the survivors', side: 'below', at: function(){ return at(bNext); } });
    var tour = K.tour({ key: 'evo-bk', label: 'Show me how', steps: [
      { id: 'seeds', text: 'Leave only large seeds. Birds with small beaks starve, and the survivors’ average moves.', target: function(){ return knobEl(kS); } },
      { id: 'inh', text: 'Now set inheritance to “not at all”. The same birds survive, but the young are back at the old average.', target: function(){ return knobEl(kH); } },
      { id: 'next', text: 'Many generations: keep the seeds or change them, and follow the average down the page.', target: function(){ return S.st.kind === 'gens' ? bNext : tabs.el.querySelector('[data-v="gens"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.year = fresh(); if(tab !== 'year') tabs.value('year'); tab = 'year'; head.purpose(WHY.year); show(EX.year); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'gens' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('evolution-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ S.st = st; script = null; A.gone = null; A.ad = []; A.yn = []; G = null; syncKnobs(); targets(true); layout(true); words(); run(); }
    var ref = el('div', 'bk-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q && st.kind === 'year'){ var y = yearNow(); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This season in numbers</h3>' + T.dataTable(['Group', 'Birds', 'Average beak depth', 'Shift from before'], [['Before', '50', X.f2(y.m0) + ' mm', ''], ['Survivors', String(y.n1), X.f2(y.m1) + ' mm', 'S = ' + X.shift(y.S)], ['Their young', '50', X.f2(y.m2) + ' mm', 'R = ' + X.shift(y.R)]], 'Heritability ' + st.h); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Selection differential, S:</b> the survivors’ mean minus the mean of everyone before.</p><p><b>Heritability:</b> the share of the differences between birds that comes from genes they can pass on. The young keep that share of S. Chapter 8 teaches this rule, the breeder’s equation: R = heritability × S.</p><p><b>Relative fitness:</b> survival of one type divided by survival of the best type, or by the mean of the population.</p>' +
        '<h3 class="ls-title-l">The real birds</h3><p>Medium ground finches on Daphne Major, Galápagos. In the drought of 1977 small seeds ran out. Of 642 measured birds, 85 were still there in 1978, and the average beak depth went from 9.42 to 9.96 mm (Boag and Grant, <i>Science</i>, 1981). About three quarters of the differences in body and beak measurements were found to be heritable, which is why this tool starts at 0.75.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Each bird stands on the nearest 0.4 mm. Beaks are drawn with their differences enlarged, and all birds in the brown plumage of females. Which birds are lucky is fixed, so the same season always gives the same survivors. All survivors breed equally, there are always 50 young, and they grow up in the usual conditions. The spread stays the same from one generation to the next. In nature luck, mates, food for chicks and other traits matter too, and the direction of selection changes from year to year.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'bk-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function lineOf(p){ // the group of the problem, and young spread around their mean
      var q = p.line, L = { kind: q.kind, K: X.KINDS[q.kind], v: q.v, n: q.n, a: q.a, m0: q.m0, m1: q.m1, dir: q.dir }; if(p.m2 == null) return L;
      var k = q.v.length, tot = 0, goalN = 40, y = q.n.map(function(x){ return x; }), sum = y.reduce(function(a, b){ return a + b; }, 0); y = y.map(function(x){ return Math.max(1, Math.round(x * goalN / sum)); });
      function mean(){ var a = 0, b = 0; y.forEach(function(x, i){ a += x * q.v[i]; b += x; }); tot = b; return a / b; }
      for(var g = 0; g < 200; g++){ var m = mean(), d = p.m2 - m, st = L.K.step / tot; if(Math.abs(d) <= st * 0.51) break; var up = d > 0, best = -1, i; for(i = 0; i < k - 1; i++){ var from = up ? i : i + 1; if(y[from] > 1 && (best < 0 || y[from] > y[up ? best : best + 1])) best = i; } if(best < 0) break; y[up ? best : best + 1]--; y[up ? best + 1 : best]++; }
      L.y = y; L.m2 = p.m2; return L;
    }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false;
      if(!q.st) q.st = make ? { kind: 'year', shift: p.shift, s: 0, h: 0.5 } : { kind: 'line', L: lineOf(p) };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'bk-form'), msg = el('div', 'bk-msg'), sol = el('ol', 'bk-sol'), act = el('div', 'bk-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ var lab = p.type === 'diff' ? 'S' : p.type === 'fitness' ? 'Relative fitness' : p.ask === 'h' ? 'Heritability' : p.ask === 'surv' ? 'Survivors’ mean' : 'Young’s mean'; num = el('label', 'bk-num', '<span class="bk-lab">' + lab + '</span><span class="bk-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num);
        if(p.type === 'diff'){ var sg = el('button', 'bk-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.bk-in').appendChild(sg); } }
      if(p.options){ var fs = el('fieldset', 'bk-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'bk-op', '<input type="radio" name="bk-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri bk-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(make) return { s: S.st.s, h: S.st.h }; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; paint(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.type === 'diff' ? M.minus(X.f2(p.key)) : X.f2(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var sb = num.querySelector('.bk-sg'); if(sb) sb.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && shown){ S.st.s = p.way.s; S.st.h = p.way.h; } q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var y = make ? yearNow() : null, ans = make ? 'Survivors average ' + X.f2(y.m1) + ' mm and their young ' + X.f2(y.m2) + ' mm' : inp ? (p.type === 'diff' ? 'S = ' + X.shift(p.key, p.unit) : X.f2(p.key) + (p.unit ? ' ' + p.unit : '')) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (make && !shown ? ['Survivors: ' + X.f2(y.m1) + ' mm, a shift of ' + X.shift(y.S) + '.', 'Beaks inherited ' + hText(y.h) + ': the young average ' + X.f2(y.m2) + ' mm.', 'No bird changed. Who lived, and what they passed on, moved the average.'] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'bk-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('evolution-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        syncKnobs(); q.place(); layout(true); change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'gens' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('evolution-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'bk-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.year); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__bk = { S: S, A: A, G: function(){ return G; }, busy: function(){ return !!script || !settled(); }, avg: function(){ return [avg(A.ad), avg(A.yn)]; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
