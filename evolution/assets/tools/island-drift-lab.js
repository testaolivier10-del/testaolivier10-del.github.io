/* Island Drift Lab (evolution/tools/island-drift-lab.html): docs/tools-v2-island-drift-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: drift pulls populations apart and gene flow holds them together. Six islands of butterflies; color never matters. The student
   sets how many visitors cross and how many butterflies live on an island, and lets generations pass.

   Every butterfly drawn is one the model holds: a cell keeps its place, and what sits there fades from one butterfly to the next. Shares,
   counts and FST on the picture are read from the cells as they are drawn, so numbers and picture cannot disagree in the middle of a change.
   Model: EvoMath.islandDriftLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.EvoTools, M = window.EvoMath, K = window.LevlKit2, X = M && M.islandDriftLab;
  if(!T || !X) return;
  var SLUG = 'island-drift-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#16302B', ORA = '#F28A1E', BLU = '#2F6FD0', VIS = '#6A2C91', FC = '#0B5B43', DRI = '#7A3B08';

  /* ================================================================ one butterfly, seen from above (64 by 64, middle at 32, 32). g: orange copies */
  function wing(c, s, up, col, edge){
    c.save(); c.translate(32, 32); c.scale(s, 1); c.beginPath();
    if(up){ c.moveTo(1.5, -4); c.bezierCurveTo(6, -20, 20, -27, 28, -22); c.bezierCurveTo(32, -14, 24, -1, 2, 2); }
    else { c.moveTo(1.5, 0); c.bezierCurveTo(16, -1, 25, 6, 22, 15); c.bezierCurveTo(18, 25, 7, 21, 1.5, 8); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = edge; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); if(up) c.arc(21, -17, 2.4, 0, 7); else c.arc(15, 13, 2.2, 0, 7); c.fill(); c.restore();
  }
  function butterfly(c, g){
    var a = g > 0 ? ORA : BLU, b = g === 2 ? ORA : BLU, ea = g > 0 ? '#7A3A05' : '#12305F', eb = g === 2 ? '#7A3A05' : '#12305F';
    [1, -1].forEach(function(s){ wing(c, s, false, b, eb); wing(c, s, true, a, ea); });
    c.beginPath(); c.ellipse(32, 32, 2.8, 11, 0, 0, 7); c.fillStyle = '#231711'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#231711'; c.lineCap = 'round'; [1, -1].forEach(function(s){ c.beginPath(); c.moveTo(32, 23); c.quadraticCurveTo(32 + s * 3, 16, 32 + s * 7, 13); c.stroke(); });
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(N, V){ return { kind: 'map', N: N || 10, V: V == null ? 1 : V, gen: 0, seed: 1 + Math.floor(Math.random() * 1e6), pops: X.start(N || 10), hist: null }; }
    function freshNet(a, b){ return { kind: 'net', a: a == null ? 2 : a, b: b == null ? 3 : b }; }
    var EX = { map: fresh(10, 0), net: freshNet() }, tab = 'map', S = { mode: 'explore', q: null, st: EX.map }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

    /* ---- the stage */
    var WHY = { map: 'Chance pulls islands apart. Visitors hold them together', net: 'Lump two islands that differ, and two-colored ones go missing' };
    var stage = el('div', 'isl-stage'), head = K.head({ purpose: WHY.map, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'map', items: [{ value: 'map', label: 'Six islands', short: 'Six islands' }, { value: 'net', label: 'One net, two islands', short: 'One net' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'isl-scene', '<svg class="isl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="isl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'isl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the islands differ as they do' }), why = el('div', 'isl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'isl-bar'); layer.el.appendChild(bar);
    var bPlay = el('button', 'isl-b is-main', ''), bNext = el('button', 'isl-b', '<span class="isl-l">One generation</span><span class="isl-s" aria-hidden="true">Next</span>'), bAgain = el('button', 'isl-b', K.icon('again') + '<span class="isl-l">Start again</span>');
    [bPlay, bNext, bAgain].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    bNext.setAttribute('aria-label', 'One generation'); bAgain.setAttribute('aria-label', 'Start again');
    bPlay.addEventListener('click', function(){ first(); tour.did('play'); if(run.on) stop(); else { if(S.st.gen >= X.GENS) again(); play(); } }); bNext.addEventListener('click', function(){ first(); stop(); if(S.st.gen < X.GENS && !run.ph) begin(1); }); bAgain.addEventListener('click', function(){ first(); again(); });
    function again(){ stop(true); EX.map = S.st = fresh(S.st.N, S.st.V); rebuild(); words(); }
    var kV = K.drag(layer, { key: 'evo-isl-vis', label: 'Visitors on each island', min: 0, max: X.VS.length - 1, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.visWord(X.VS[v]); }, onInput: function(v){ S.st.V = X.VS[v]; first(); touched(); tour.did('vis'); plan(); words(); kick(); } });
    var kN = K.drag(layer, { key: 'evo-isl-num', label: 'Butterflies on each island', min: 0, max: X.NS.length - 1, step: 1, value: 1, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.NS[v] + ' butterflies'; }, onInput: function(v){ var st = S.st; first(); touched(); stop(true); st.N = X.NS[v]; st.gen = 0; st.hist = null; st.pops = X.start(st.N); rebuild(); words(); } });
    function kP(k, name){ var d = K.drag(layer, { key: 'evo-isl-' + k, label: 'Share of the orange allele on ' + name, min: 0, max: 5, step: 1, value: 2, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return (v / 5).toFixed(1); }, onInput: function(v){ S.st[k] = v; first(); touched(); tour.did('net'); netCells(false); words(); kick(); } }); return d; }
    var kA = kP('a', 'the left island'), kB = kP('b', 'the right island'); kV.el.classList.add('is-vis'); kN.el.classList.add('is-num'); kA.el.classList.add('is-pa'); kB.el.classList.add('is-pb');
    function touched(){ if(S.q) S.q.touched(); }
    function knobsOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function syncKnobs(){
      var st = S.st, on = knobsOn(), m = st.kind === 'map' && !st.pic, n = st.kind === 'net'; kV.hide(!m || !on); kN.hide(!m || !on); kA.hide(!n || !on); kB.hide(!n || !on);
      if(m){ kV.value(X.VS.indexOf(st.V)); kN.value(X.NS.indexOf(st.N)); } if(n){ kA.value(st.a); kB.value(st.b); }
      bar.hidden = !!S.q || !m; playLabel(); place();
    }
    function playLabel(){ var end = S.st.gen >= X.GENS; bPlay.innerHTML = run.on ? '<span>Pause</span>' : K.icon('play') + '<span>' + (end ? 'Play again' : S.st.gen ? 'Go on' : 'Play') + '</span>'; bNext.disabled = end || run.on; }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ var c = S.st.kind === 'cards', n = c ? S.st.isl.length : 0; scene.style.height = (c ? (ph ? (n > 2 ? 330 : 190) : 300) : S.st.pic ? (ph ? 270 : 330) : ph ? 560 : 600) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 580 : 600, ph ? 660 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, st = S.st, on = knobsOn(), g = { W: W, H: H, nar: nar, on: on, isl: [] };
      if(st.kind === 'map' && !st.pic){
        var side = W >= 780, b0 = S.q ? 0 : nar ? 52 : 56, pw = side ? clamp(W * 0.33, 290, 460) : W, ph = side ? H : clamp(H * (nar ? 0.31 : 0.36), 168, nar ? 230 : 290); g.side = side;
        g.map = side ? [0, 0, W - pw, H] : [0, 0, W, H - ph]; g.pan = side ? [W - pw, 0, pw, H] : [0, H - ph, W, ph]; var mw = g.map[2], mh = g.map[3];
        g.yV = b0 + (nar ? 38 : 34); g.yN = mh - 20; if(on){ g.xV = nar ? [30, mw - 34] : [Math.max(mw * 0.44, Math.min(410, mw * 0.55)), mw - 40]; g.xN = g.xV; }
        grid(g, 6, [0, on ? g.yV + 20 : 10, mw, on ? g.yN - (nar ? 44 : 26) : mh - 6], 3, 2);
      } else if(st.kind === 'net'){
        g.map = [0, 0, W, H]; var top = Math.round(H * (nar ? 0.42 : 0.46)); grid(g, 2, [0, 6, W, top - (on ? 26 : 4)], 2, 1); g.yP = top; g.net = [nar ? 6 : 24, top + (on ? 32 : 14), W - (nar ? 12 : 48), H - top - (on ? 32 : 14) - (nar ? 8 : 16)];
      } else {
        g.map = [0, 0, W, H]; var n = st.pic ? 6 : st.isl.length, c = st.pic ? 3 : n === 4 && W < 760 ? 2 : n === 3 && W < 520 ? 3 : n; grid(g, n, [0, 6, W, H - 6], c, Math.ceil(n / c));
      }
      G = g; bg = null; SPR = {}; place(); place2(); paint();
    }
    function grid(g, n, box, cols, rows){ var cw = (box[2] - box[0]) / cols, ch = (box[3] - box[1]) / rows; g.pill = Math.min(24, ch * 0.2); for(var i = 0; i < n; i++){ var rx = Math.min(cw * 0.46, (ch - g.pill) * 1.15), ry = Math.min((ch - g.pill) * 0.46, rx * 0.8); g.isl.push({ x: box[0] + cw * (i % cols + 0.5), y: box[1] + ch * Math.floor(i / cols) + (ch - g.pill) / 2, rx: rx, ry: ry, yl: box[1] + ch * Math.floor(i / cols) + (ch - g.pill) / 2 + ry + g.pill * 0.28 }); } }
    function halfTrack(){ return G.nar ? Math.min(G.W * 0.19, 150) * 0.85 : Math.min((Math.min(G.W * 0.19, 150) + 20) * 0.9, G.W / 4 - 104); } // room for the words at both ends
    function place(){
      if(!G) return; if(G.xV){ kV.place([G.xV[0], G.yV, G.xV[1], G.yV]); kN.place([G.xN[0], G.yN, G.xN[1], G.yN]); }
      if(G.net){ [kA, kB].forEach(function(k, i){ var I = G.isl[i], w = halfTrack(); k.place([I.x - w, G.yP, I.x + w, G.yP]); }); }
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ the cells: one place each, and what sits there */
    var C = [], calm = false, raf = 0, last = 0, now0 = 0, seen = true, run = { on: false, ph: '', t: 0, sp: 1, n: 0, fl: [], next: null }, nextFl = [];
    function cell(d, j, g){ return { d: d, j: j, g: g, pg: g, a: 1, w: 0, r: rnd(d * 97 + j * 13 + 5, 3), fly: null, x: 0, y: 0, s: 20 }; }
    function eff(o){ return o.a >= 0.5 ? o.g : o.pg; }
    function to(o, g, wait){ if(eff(o) === g && o.g === g) return; o.pg = eff(o); o.g = g; o.a = 0; o.w = now0 + (wait || 0); if(K.reduced()){ o.a = 1; o.pg = g; } }
    function rebuild(){
      var st = S.st; C = []; run.ph = ''; if(st.kind === 'map' && !st.hist) st.hist = [st.pops.map(X.freq)];
      if(st.kind === 'map') st.pops.forEach(function(a, d){ a.forEach(function(g, j){ C.push(cell(d, j, g)); }); });
      else if(st.kind === 'net') netCells(true);
      else st.isl.forEach(function(o, d){ X10(o.p).forEach(function(g, j){ C.push(cell(d, j, g)); }); });
      plan(); place2(); syncKnobs(); kick(); paint();
    }
    function X10(p){ var k = Math.round(20 * p), h = Math.round(20 * p * (1 - p)); if((k - h) % 2) h += h && h > 20 * p * (1 - p) ? -1 : 1; h = clamp(h, 0, Math.min(k, 20 - k)); var a = [], o = (k - h) / 2; for(var i = 0; i < 10; i++) a.push(i < o ? 2 : i < o + h ? 1 : 0); return M.shuffle(M.rng(17 + k), a); }
    function netCells(now){ // two islands of 25, and the net: orange, two-colored (with the missing ones as empty places), blue
      var st = S.st, n = X.net(st.a, st.b), w = {}, hide = S.q && !S.q.done && !S.q.show;
      [n.a, n.b].forEach(function(q, d){ var a = []; for(var i = 0; i < 25; i++) a.push(i < q[0] ? 2 : i < q[0] + q[1] ? 1 : 0); a.forEach(function(g, j){ w[d + '|' + j] = g; }); });
      for(var i = 0; i < 50; i++){ w['2|' + i] = i < n.all[0] ? 2 : -1; w['4|' + i] = i < n.all[2] ? 0 : -1; if(i < 25) w['3|' + i] = i < n.seen ? 1 : i < n.want && !hide ? -2 : -1; }
      if(now || !C.length || !C[0] || C.length !== 175){ C = []; Object.keys(w).forEach(function(k){ var q = k.split('|'); C.push(cell(+q[0], +q[1], w[k])); }); place2(); return; }
      C.forEach(function(o){ to(o, w[o.d + '|' + o.j], o.r * 0.22); });
    }
    function place2(){ // where each cell is
      if(!G || !C.length) return; var st = S.st, n = {};
      C.forEach(function(o){ n[o.d] = Math.max(n[o.d] || 0, o.j + 1); });
      C.forEach(function(o){
        if(o.d < G.isl.length && !(st.kind === 'net' && o.d > 1)){ var I = G.isl[o.d], N = n[o.d], big = st.kind === 'map' && !st.pic ? 0.74 + 0.24 * Math.sqrt(N / 30) : 0.95, R = Math.sqrt((o.j + 0.55) / N), th = o.j * 2.399963 + o.d; I.k = big; o.s = clamp(Math.sqrt(PI * I.rx * I.ry * big * big / N) * (N > 15 ? 0.94 : 0.76), 11, 46); var pad = o.s * 0.42; o.x = I.x + Math.cos(th) * R * Math.max(4, I.rx * big * 0.9 - pad); o.y = I.y + Math.sin(th) * R * Math.max(4, I.ry * big * 0.88 - pad); o.rot = (o.r - 0.5) * 1.5; }
        else if(G.net){ var b = G.net, k = o.d - 2, cols = [0.355, 0.29, 0.355], x0 = b[0] + b[2] * (k === 0 ? 0 : k === 1 ? cols[0] : cols[0] + cols[1]), wd = b[2] * cols[k] - (G.nar ? 16 : 22), hd = b[3] - (G.nar ? 78 : 84), cap = k === 1 ? 25 : 50, sz = G.netS || (G.netS = netSize(b, hd, cols)), nc = Math.max(1, Math.floor(wd / sz)), used = Math.min(nc, cap), sx = (wd - used * sz) / 2; o.s = sz * 1.02; o.x = x0 + (G.nar ? 8 : 11) + sx + sz * (o.j % nc + 0.5); o.y = b[1] + (G.nar ? 40 : 42) + sz * (Math.floor(o.j / nc) + 0.5); o.rot = 0; }
      });
      C.sort(function(p, q){ return p.y - q.y; });
    }
    function netSize(b, hd, cols){ for(var z = 40; z > 9; z -= 0.5){ var ok = true; [50, 25, 50].forEach(function(cap, k){ var nc = Math.floor((b[2] * cols[k] - (G.nar ? 16 : 22)) / z); if(nc < 1 || Math.ceil(cap / nc) * z > hd) ok = false; }); if(ok) return z; } return 9; }
    function shares(){ var a = [], n = []; C.forEach(function(o){ if(o.d < G.isl.length && !o.fly && !(S.st.kind === 'net' && o.d > 1)){ var g = eff(o); if(g < 0) return; a[o.d] = (a[o.d] || 0) + g; n[o.d] = (n[o.d] || 0) + 1; } }); return G.isl.map(function(q, d){ return n[d] ? a[d] / (2 * n[d]) : 0; }); }

    /* ---- generations: the visitors fly, then the young replace the adults */
    function rg(k){ var st = S.st; return M.rng(st.seed * 131 + st.gen * 7 + k); }
    function plan(){ var st = S.st; nextFl = st.kind === 'map' && (st.gen < X.GENS || st.pic) ? X.flights(st.N, st.V, st.gen + 1, rg(1)) : []; }
    function at(d, j){ for(var i = 0; i < C.length; i++) if(C[i].d === d && C[i].j === j) return C[i]; }
    function begin(n){
      var st = S.st; run.n = n; if(run.ph) return; if(!n){ stop(); return; }
      plan(); run.fl = nextFl; var landed = X.land(st.pops, run.fl); run.kids = X.breed(landed, rg(2)); run.landed = landed;
      if(K.reduced()){ while(true){ finish(true); if(!--run.n || st.gen >= X.GENS) break; plan(); run.kids = X.breed(X.land(st.pops, nextFl), rg(2)); } run.on = false; rebuild(); words(); return; }
      if(run.fl.length){ run.ph = 'fly'; run.t = now0; run.dur = 1.15 / run.sp; run.fl.forEach(function(f){ var a = at(f.from, f.i), b = at(f.to, f.j); a.fly = { x: b.x, y: b.y, s: b.s, bend: (rnd(f.i + f.from * 9, st.gen) - 0.5) * 0.5 }; }); } else birth();
      playLabel(); words(); kick();
    }
    function birth(){ // the visitors are at home where they landed; then every place gets a young one
      C.forEach(function(o){ if(o.fly) o.fly = null; var g = run.landed[o.d][o.j]; o.g = o.pg = g; o.a = 1; }); run.ph = 'birth'; run.t = now0; run.dur = 0.75 / run.sp; C.forEach(function(o){ o.pg = o.g; o.g = run.kids[o.d][o.j]; o.a = 0; o.w = now0 + o.r * run.dur * 0.45; });
    }
    function finish(quiet){ var st = S.st; st.pops = run.kids; st.gen++; st.hist.push(st.pops.map(X.freq)); run.ph = ''; if(quiet) return; plan(); run.n--; run.sp = run.on ? Math.min(6, 1 + Math.max(0, run.count++) * 0.6) : 1; words(); if(run.n > 0 && st.gen < X.GENS) begin(run.n); else stop(); }
    function play(){ run.on = true; run.count = 0; run.sp = 1; playLabel(); if(!run.ph) begin(X.GENS - S.st.gen); else run.n = X.GENS - S.st.gen; T.event('evolution-tool-use', { tool: SLUG, what: 'play' }); }
    function stop(hard){ run.on = false; run.n = 0; run.sp = 1; if(hard){ run.ph = ''; C.forEach(function(o){ o.fly = null; }); } playLabel(); words(); }

    function kick(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; } var dt = last ? Math.min(run.ph ? 0.15 : 0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; var fast = run.ph === 'birth' ? run.dur * 0.5 : 0.34;
      C.forEach(function(o){ if(o.a < 1 && now0 >= o.w) o.a = Math.min(1, o.a + dt / fast); });
      if(run.ph && now0 - run.t >= run.dur){ if(run.ph === 'fly') birth(); else if(C.every(function(o){ return o.a >= 1; })) finish(); }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function sprite(g, sz){ var q = Math.round(sz), k = g + '|' + q; if(SPR[k]) return SPR[k]; var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = Math.max(8, Math.ceil(q * 1.25 * dpr)); c.scale(v.width / 64, v.height / 64); butterfly(c, g); return (SPR[k] = v); }
    function blob(c, x, y, rx, ry, sd, k){ c.beginPath(); for(var i = 0; i <= 40; i++){ var a = i / 40 * 2 * PI, w = 1 + 0.045 * Math.sin(3 * a + sd) + 0.035 * Math.sin(5 * a + sd * 2.3); c.lineTo(x + Math.cos(a) * rx * w * k, y + Math.sin(a) * ry * w * k); } c.closePath(); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, G.W * 0.3, G.H); g.addColorStop(0, '#6CC3D8'); g.addColorStop(1, '#3E9DBE'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      for(i = 0; i < G.W * G.H / 5200; i++){ c.fillStyle = i % 3 ? 'rgba(255,255,255,.07)' : 'rgba(10,70,100,.06)'; c.beginPath(); c.ellipse(rnd(i, 1) * G.W, rnd(i, 2) * G.H, 14 + rnd(i, 3) * 40, 3 + rnd(i, 4) * 7, 0, 0, 7); c.fill(); }
      G.isl.forEach(function(I, d){
        var k = I.k || 0.95; c.fillStyle = 'rgba(190,240,235,.45)'; blob(c, I.x, I.y + 2, I.rx, I.ry, d * 1.7, k * 1.13); c.fill(); c.fillStyle = 'rgba(214,247,238,.55)'; blob(c, I.x, I.y + 1, I.rx, I.ry, d * 1.7, k * 1.07); c.fill();
        c.fillStyle = '#F3DFAE'; blob(c, I.x, I.y, I.rx, I.ry, d * 1.7, k); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(150,115,55,.55)'; c.stroke();
        g = c.createRadialGradient(I.x - I.rx * 0.3, I.y - I.ry * 0.4, 4, I.x, I.y, I.rx); g.addColorStop(0, '#CDE8A6'); g.addColorStop(1, '#9CCB78'); c.fillStyle = g; blob(c, I.x, I.y, I.rx, I.ry, d * 1.7, k * 0.91); c.fill();
        c.save(); blob(c, I.x, I.y, I.rx, I.ry, d * 1.7, k * 0.88); c.clip(); for(i = 0; i < 34; i++){ var x = I.x + (rnd(i, d + 5) - 0.5) * 2 * I.rx * k, y = I.y + (rnd(i, d + 15) - 0.5) * 2 * I.ry * k; if(i % 4){ c.strokeStyle = 'rgba(70,125,50,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 1.5, y - 5); c.moveTo(x, y); c.lineTo(x + 0.5, y - 6); c.moveTo(x + 3, y); c.lineTo(x + 3, y - 4.5); c.stroke(); } else { c.fillStyle = 'rgba(255,255,255,.7)'; for(var p = 0; p < 5; p++){ c.beginPath(); c.arc(x + Math.cos(p * 1.257) * 2, y + Math.sin(p * 1.257) * 2, 1.5, 0, 7); c.fill(); } c.fillStyle = '#E7C22F'; c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); } } c.restore();
      });
      if(G.net) netBg(c);
      if(G.pan){ var b = G.pan; c.fillStyle = '#FBF8EC'; c.fillRect(b[0], b[1], b[2], b[3]); c.fillStyle = '#D8CFAE'; if(G.side) c.fillRect(b[0], b[1], 2, b[3]); else c.fillRect(b[0], b[1], b[2], 2); }
      return v;
    }
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function netBg(c){ var b = G.net, i; c.save(); rr(c, b[0], b[1], b[2], b[3], 20); c.fillStyle = '#F4F0DF'; c.fill(); c.clip(); c.strokeStyle = 'rgba(120,100,60,.16)'; c.lineWidth = 1; for(i = -b[3]; i < b[2]; i += 13){ c.beginPath(); c.moveTo(b[0] + i, b[1]); c.lineTo(b[0] + i + b[3], b[1] + b[3]); c.moveTo(b[0] + i + b[3], b[1]); c.lineTo(b[0] + i, b[1] + b[3]); c.stroke(); } c.restore(); rr(c, b[0], b[1], b[2], b[3], 20); c.lineWidth = 6; c.strokeStyle = '#9A7440'; c.stroke(); c.lineWidth = 2; c.setLineDash([7, 7]); c.strokeStyle = '#E3C58E'; c.stroke(); c.setLineDash([]); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(halo !== false){ c.lineWidth = 4.5; c.strokeStyle = 'rgba(255,253,244,.88)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function fst(c, pre, post, x, y, px, col, al, halo){ // "FST" with its small letters, inside a line of words
      c.font = '900 ' + px + 'px ' + font; var a = c.measureText(pre + 'F').width; c.font = '900 ' + px * 0.66 + 'px ' + font; var b = c.measureText('ST').width; c.font = '900 ' + px + 'px ' + font; var d = c.measureText(post).width, x0 = al === 'center' ? x - (a + b + d) / 2 : al === 'right' ? x - a - b - d : x;
      text(c, pre + 'F', x0, y, px, col, 'left', 900, halo); text(c, 'ST', x0 + a, y + px * 0.24, px * 0.66, col, 'left', 900, halo); text(c, post, x0 + a + b, y, px, col, 'left', 900, halo); return a + b + d;
    }
    function drawB(c, o, g, x, y, sz, al, i, air){
      if(g < 0 || al <= 0) return; var still = calm, im = sprite(g, Math.max(o.s || 0, 24)), cyc = 3.2 + o.r * 4, ph = ((now0 + o.r * 60) % cyc) / 1.1, fl = still ? 1 : air ? 0.35 + 0.65 * Math.abs(Math.sin(now0 * 17 + o.r * 9)) : ph < 1 ? 0.45 + 0.55 * Math.abs(Math.cos(ph * PI * 3)) : 1, w = sz * 1.25;
      c.save(); c.globalAlpha = al; c.translate(x, y + (still || air ? 0 : Math.sin(now0 * 1.3 + o.r * 40) * sz * 0.03)); c.rotate(air || o.rot || 0); c.scale(fl, 1); c.drawImage(im, -w / 2, -w / 2, w, w); c.restore();
    }
    function flightAt(o, t){ var f = o.fly, dx = f.x - o.x, dy = f.y - o.y, L = Math.hypot(dx, dy) || 1, u = ease(t), h = Math.sin(u * PI) * L * f.bend; return [o.x + dx * u - dy / L * h, o.y + dy * u + dx / L * h]; }
    function paint(){
      if(!G || !C.length) return; calm = K.reduced(); var c = cx, st = S.st, q = S.q, i; if(!bg) bg = drawBg();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      waves(c); var fl = {}, nx = {}, airT = run.ph === 'fly' ? clamp((now0 - run.t) / run.dur, 0, 1) : 0;
      if(!run.ph && st.kind === 'map') nextFl.forEach(function(f){ nx[f.from + '|' + f.i] = 1; });
      C.forEach(function(o){
        if(o.fly) return; var z = o.a < 1 ? ease(o.a) : 1; if(nx[o.d + '|' + o.j] && !st.pic){ c.beginPath(); c.arc(o.x, o.y, o.s * 0.62, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = VIS; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]); }
        if(eff(o) === -2 || (o.g === -2 && o.a > 0)) ghost(c, o, o.g === -2 ? z : 1 - z);
        if(o.a < 1) drawB(c, o, o.pg, o.x, o.y, o.s * (1 - 0.25 * z), 1 - z); drawB(c, o, o.g, o.x, o.y, o.s * (0.55 + 0.45 * z), z);
      });
      C.forEach(function(o){ if(!o.fly) return; c.setLineDash([2, 7]); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); for(var k = 0; k <= 14; k++){ var p = flightAt(o, airT * k / 14); if(k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.stroke(); c.setLineDash([]); });
      C.forEach(function(o){ if(!o.fly) return; var p = flightAt(o, airT), p2 = flightAt(o, Math.min(1, airT + 0.02)), sz = Math.max(24, o.s) * (1 + 0.35 * Math.sin(airT * PI)), an = Math.atan2(p2[1] - p[1], p2[0] - p[0]) + PI / 2; c.beginPath(); c.arc(p[0], p[1], sz * 0.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = VIS; c.stroke(); drawB(c, o, eff(o), p[0], p[1], sz, 1, 0, airT < 1 ? an : 0.001); });
      if(st.pic && st.V && !calm) loopFlights(c);
      var ps = shares(); labels(c, ps); if(G.pan) panel(c, ps); if(G.net) netText(c, ps); if(G.on) lanes(c);
    }
    function loopFlights(c){ // a map that only illustrates a problem: a few butterflies cross, over and over
      for(var k = 0; k < Math.ceil(S.st.V) * 2; k++){ var T0 = 3.4, t = (now0 + k * T0 / (Math.ceil(S.st.V) * 2)) / T0, n = Math.floor(t), u = t - n, a = Math.floor(rnd(n * 7 + k, 1) * 6), b = (a + 1 + Math.floor(rnd(n * 7 + k, 2) * 5)) % 6, A = G.isl[a], B = G.isl[b], o = { x: A.x, y: A.y, r: rnd(n, k), fly: { x: B.x, y: B.y, bend: 0.2 } }, p = flightAt(o, u), p2 = flightAt(o, Math.min(1, u + 0.02)); c.beginPath(); c.arc(p[0], p[1], 17, 0, 7); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = VIS; c.stroke(); drawB(c, o, Math.floor(rnd(n, k + 4) * 3), p[0], p[1], 26, 1, 0, Math.atan2(p2[1] - p[1], p2[0] - p[0]) + PI / 2); }
    }
    function ghost(c, o, al){ c.save(); c.globalAlpha = al; c.translate(o.x, o.y); c.scale(o.s * 1.2 / 64, o.s * 1.2 / 64); c.translate(-32, -32); c.setLineDash([5, 4]); c.lineWidth = 3; c.strokeStyle = '#B3261E'; [1, -1].forEach(function(s){ c.save(); c.translate(32, 32); c.scale(s, 1); c.beginPath(); c.moveTo(1.5, -4); c.bezierCurveTo(6, -20, 20, -27, 28, -22); c.bezierCurveTo(32, -14, 26, -4, 16, 0); c.bezierCurveTo(25, 6, 22, 15, 21, 16); c.bezierCurveTo(16, 24, 7, 21, 1.5, 8); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); c.stroke(); c.restore(); }); c.restore(); }
    function waves(c){ var t = calm ? 0 : now0, i, m = G.map; c.save(); c.beginPath(); c.rect(m[0], m[1], m[2], G.net ? G.yP + 30 : m[3]); c.clip(); c.lineWidth = 2; c.lineCap = 'round'; for(i = 0; i < m[2] * m[3] / 11000; i++){ var x = (rnd(i, 31) * (m[2] + 60) + t * (5 + rnd(i, 33) * 6)) % (m[2] + 60) - 30, y = rnd(i, 32) * m[3], w = 9 + rnd(i, 34) * 9, al = 0.25 + 0.2 * Math.sin(t * 0.9 + i); if(G.isl.some(function(I){ var a = (x - I.x) / (I.rx * 1.12), b = (y - I.y) / (I.ry * 1.18); return a * a + b * b < 1.05; })) continue; c.strokeStyle = 'rgba(255,255,255,' + al.toFixed(2) + ')'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 5, x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke(); } c.restore(); }
    function labels(c, ps){
      var st = S.st; G.isl.forEach(function(I, d){
        var px = G.nar ? 13 : 15, y = Math.min(I.yl + 4, G.H - 13), h = G.nar ? 21 : 24;
        if(st.kind === 'cards' || st.pic){ var t = st.pic ? st.label : st.isl[d].label; if(!t) return; c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + 20; rr(c, I.x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#8A4A0C'; c.stroke(); text(c, t, I.x, y + 0.5, px, INK, 'center', 900, false); return; }
        var bw = G.nar ? 74 : 96, x0 = I.x - bw / 2 + (st.kind === 'map' ? h * 0.45 : 0); rr(c, x0, y - h / 2, bw, h, h / 2); c.save(); c.clip(); c.fillStyle = '#CFE0F8'; c.fillRect(x0, y - h / 2, bw, h); c.fillStyle = '#FFC27A'; c.fillRect(x0, y - h / 2, bw * ps[d], h); c.restore(); rr(c, x0, y - h / 2, bw, h, h / 2); c.lineWidth = 2; c.strokeStyle = '#5A4630'; c.stroke(); text(c, M.fixed(ps[d], st.kind === 'net' ? 1 : 2), x0 + bw / 2 + (st.kind === 'map' ? 4 : 0), y + 0.5, px, INK, 'center', 900, false);
        if(st.kind === 'map'){ c.beginPath(); c.arc(x0, y, h * 0.56, 0, 7); c.fillStyle = INK; c.fill(); text(c, String(d + 1), x0, y + 0.5, px, '#fff', 'center', 900, false); }
      });
    }
    function lanes(c){
      var n = G.nar, st = S.st, px = n ? 13.5 : 15.5;
      if(st.kind === 'map'){ var side = n ? 'left' : 'right', x = n ? 10 : G.xV[0] - 26; text(c, 'Visitors: ' + X.visWord(st.V), n ? 10 : x, G.yV - (n ? 25 : 0), px, '#4E1C70', side, 900); text(c, 'On each island: ' + st.N + ' butterflies', n ? 10 : x, G.yN - (n ? 25 : 0), px, DRI, side, 900); }
      else if(st.kind === 'net') [st.a, st.b].forEach(function(v, i){ var I = G.isl[i]; if(n) return; text(c, 'all blue', I.x - halfTrack() - 30, G.yP, 13, '#143A78', 'right', 800); text(c, 'all orange', I.x + halfTrack() + 30, G.yP, 13, '#8A3F00', 'left', 800); });
    }
    function panel(c, ps){
      var b = G.pan, st = S.st, n = G.nar, F = X.stats(ps).F, x0 = b[0] + (n ? 12 : 24), x1 = b[0] + b[2] - (n ? 14 : 26), y = b[1] + (G.side ? 30 : 16), px = n ? 14 : 17, L = X.longRun(st.N, st.V), i, a;
      var w = fst(c, 'How different: ', F == null ? '' : ' ' + M.fixed(F, 2), x0, y, px, FC, 'left', false); if(F == null) text(c, '  one color left', x0 + w, y, px - 2, FC, 'left', 800, false);
      var gy = y + (n ? 21 : 30), gh = n ? 12 : 16, X1 = function(v){ return x0 + (x1 - x0) * v; }; rr(c, x0, gy - gh / 2, x1 - x0, gh, gh / 2); c.fillStyle = '#DCE6DB'; c.fill(); if(F){ rr(c, x0, gy - gh / 2, Math.max(gh, (x1 - x0) * F), gh, gh / 2); c.fillStyle = FC; c.fill(); }
      var lx = X1(L); c.beginPath(); c.moveTo(lx, gy + gh / 2 + 2); c.lineTo(lx - 6, gy + gh / 2 + 12); c.lineTo(lx + 6, gy + gh / 2 + 12); c.closePath(); c.fillStyle = VIS; c.fill(); c.fillRect(lx - 1.5, gy - gh / 2 - 4, 3, gh + 8); var lt = 'long run: ' + X.goal(st.N, st.V); c.font = '800 ' + (n ? 12.5 : 14) + 'px ' + font; var lw = c.measureText(lt).width; text(c, lt, clamp(lx + 11, x0, x1 - lw) - (lx + 11 + lw > x1 ? 12 : 0), gy + gh / 2 + (n ? 9 : 11), n ? 12.5 : 14, VIS, 'left', 800, false);
      if(!G.side || b[3] > 260){ // one line for each island
        var top = gy + (n ? 40 : 58), bot = b[1] + b[3] - (n ? 20 : 34), gx0 = x0 + (n ? 24 : 34), gx1 = x1 - (n ? 58 : 72), Y = function(v){ return mix(bot, top, v); }, XX = function(g){ return mix(gx0, gx1, g / X.GENS); }; if(bot - top < 40) return;
        var g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(255,194,122,.6)'); g.addColorStop(1, 'rgba(176,205,245,.6)'); c.fillStyle = g; c.fillRect(gx0, top - 4, gx1 - gx0, bot - top + 8);
        [0, 0.5, 1].forEach(function(v){ c.strokeStyle = 'rgba(40,60,60,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(gx0, Y(v)); c.lineTo(gx1, Y(v)); c.stroke(); text(c, String(v), gx0 - 6, Y(v), n ? 11.5 : 13, INK, 'right', 800, false); });
        text(c, 'orange share', gx0, top - (n ? 11 : 15), n ? 11.5 : 13, '#7A3A05', 'left', 800, false); (gx1 - gx0 < 190 ? [0, 40] : [0, 20, 40]).forEach(function(v){ text(c, String(v), XX(v), bot + (n ? 12 : 16), n ? 11.5 : 13, INK, 'center', 800, false); }); text(c, 'generations', gx1 - gx0 < 190 ? XX(20) : XX(10), bot + (n ? 12 : 16), n ? 11.5 : 13, INK, 'center', 700, false);
        var H = st.hist || [], k = H.length - 1, frac = run.ph === 'birth' ? clamp((now0 - run.t) / run.dur, 0, 1) : 0, ends = []; c.lineJoin = 'round';
        for(i = 0; i < 6; i++){ c.beginPath(); H.forEach(function(h, j){ if(j) c.lineTo(XX(j), Y(h[i])); else c.moveTo(XX(0), Y(h[i])); }); if(run.ph === 'birth') c.lineTo(XX(k + frac), Y(ps[i])); c.lineWidth = n ? 2 : 2.6; c.strokeStyle = 'rgba(22,48,43,.72)'; c.stroke(); ends.push({ i: i, y: Y(run.ph === 'birth' ? ps[i] : H[k][i]) }); }
        ends.sort(function(p, q){ return p.y - q.y || p.i - q.i; }); var lastY = -99, col = 0, ex = XX(k + frac); var sz2 = n ? 13 : 15; ends.forEach(function(e){ if(e.y - lastY < sz2 - 1) col++; else { col = 0; lastY = e.y; } e.x = ex + 8 + col % 3 * sz2; e.yy = e.y; e.k = col; }); ends.forEach(function(e, j){ if(e.k > 2) e.yy += sz2 * (e.y > (top + bot) / 2 ? -1 : 1); }); ends.forEach(function(e){ c.beginPath(); c.arc(e.x, e.yy, n ? 6.5 : 7.5, 0, 7); c.fillStyle = INK; c.fill(); text(c, String(e.i + 1), e.x, e.yy + 0.5, n ? 10.5 : 12, '#fff', 'center', 900, false); });
      }
    }
    function netText(c){
      var b = G.net, n = G.nar, cnt = [0, 0, 0, 0], q = S.q && !S.q.done && !S.q.show; C.forEach(function(o){ if(o.d < 2) return; var g = eff(o); if(g === 2) cnt[0]++; else if(g === 1) cnt[1]++; else if(g === 0) cnt[2]++; else if(g === -2) cnt[3]++; });
      var y = b[1] + (n ? 21 : 23), px = n ? 13 : 16; text(c, 'orange: ' + cnt[0], b[0] + b[2] * 0.1775, y, px, '#8A3F00', 'center', 900); text(c, (n ? 'two-colored: ' : 'two-colored: ') + cnt[1], b[0] + b[2] * 0.5, y, px, INK, 'center', 900); text(c, 'blue: ' + cnt[2], b[0] + b[2] * 0.8225, y, px, '#143A78', 'center', 900);
      if(q) return; var y2 = b[1] + b[3] - (n ? 20 : 24), want = cnt[1] + cnt[3], t = want ? cnt[3] + ' of ' + want + ' missing:  ' : '', P = n ? 15 : 18; c.font = '900 ' + P + 'px ' + font;
      var f = want ? ' = ' + M.fixed(cnt[3] / want, 2) : '', wd = want ? c.measureText(t + 'FST' + f).width : c.measureText('one color: nothing to compare').width; rr(c, b[0] + b[2] / 2 - wd / 2 - 16, y2 - 15, wd + 28, 31, 16); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = FC; c.stroke(); if(want) fst(c, t, f, b[0] + b[2] / 2, y2 + 1, P, FC, 'center', false); else text(c, 'one color: nothing to compare', b[0] + b[2] / 2, y2 + 1, P, FC, 'center', 900, false);
    }

    /* ---- words: the cause line and the reader's version */
    function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var st = S.st, q = S.q, t; if(!st) return;
      if(q && (st.kind === 'cards' || st.pic)){ cv.setAttribute('aria-label', st.pic ? 'Six islands of butterflies' + (st.V ? ', with a few butterflies crossing the water.' : '. Nobody crosses the water.') : st.isl.map(function(o, i){ return 'Island ' + (i + 1) + (o.label ? ': ' + o.label : ''); }).join('. ') + '.'); return; }
      if(st.kind === 'map'){ var x = X.stats(st.pops.map(X.freq)), sh = window.innerWidth < 600; if(!q){ if(st.gen >= X.GENS && !run.ph) cause.take(X.takeaway(st.N, st.V, x)); else cause.set(X.chain(st.N, st.V, sh)); }
        t = 'Generation ' + st.gen + '. Share of orange on the six islands: ' + x.p.map(X.f2).join(', ') + '. ' + (x.F == null ? 'One allele left.' : 'FST ' + X.f2(x.F) + '.') + ' ' + st.N + ' butterflies on each. Visitors: ' + X.visWord(st.V) + '.'; }
      else { var n = X.net(st.a, st.b), sh2 = window.innerWidth < 600; if(!q){ if(n.s.F == null) cause.set([{ t: 'only one allele is left', role: 'dri' }, { t: 'nothing to compare', role: 'fst' }]); else cause.set([{ t: (sh2 ? 'expected ' : 'one mixed population would have ') + n.want + (sh2 ? '' : ' two-colored'), role: 'two' }, { t: (sh2 ? 'there are ' : 'the two islands have ') + n.seen, role: 'two' }, { t: n.miss ? (sh2 ? '' : 'the islands differ: ') + 'FST = ' + n.miss + '/' + n.want + ' = ' + X.f2(n.s.F) : 'islands alike: FST = 0', role: 'fst' }]); }
        t = 'Two islands with orange at ' + st.a / 5 + ' and ' + st.b / 5 + '. In the net: ' + n.all[0] + ' orange, ' + n.seen + ' two-colored, ' + n.all[2] + ' blue.' + (q && !q.done && !q.show ? '' : ' Expected two-colored: ' + n.want + '.'); }
      cv.setAttribute('aria-label', t); if(!run.on) say(t); refLater();
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function atEl(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var PH = window.innerWidth < 600; // a phone: a short cue beside the Visitors knob, not on it
    var cue = K.cue(layer, { key: 'evo-isl-play', text: PH ? 'Press Play' : 'Press Play: chance at work', side: 'below', at: function(){ var p = atEl(bPlay); return PH ? [p[0] + 50, p[1]] : p; } });
    var cue2 = K.cue(layer, { key: 'evo-isl-net', text: PH ? 'Drag this' : 'Drag to make the islands differ', side: 'below', at: function(){ return atEl(knobEl(kB)); } });
    var tour = K.tour({ key: 'evo-isl', label: 'Show me how', steps: [
      { id: 'play', text: 'Nobody visits. Press Play and watch the islands go their own ways by chance.', target: function(){ return bPlay; } },
      { id: 'vis', text: 'Now let one visitor land on each island per generation. Press Play again: the islands stay much more alike.', target: function(){ return knobEl(kV); } },
      { id: 'net', text: 'One net: make two islands differ, and see how many two-colored butterflies go missing. That share is FST.', target: function(){ return S.st.kind === 'net' ? knobEl(kB) : tabs.el.querySelector('[data-v="net"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.map = fresh(10, 0); if(tab !== 'map') tabs.value('map'); tab = 'map'; head.purpose(WHY.map); show(EX.map); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); stop(true); show(EX[v]); head.purpose(WHY[v]); (v === 'net' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('evolution-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ run.on = false; run.ph = ''; run.n = 0; S.st = st; C = []; G = null; layout(true); rebuild(); bg = null; layout(true); words(); kick(); }
    var ref = el('div', 'isl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = '', x; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(st.kind === 'map'){ x = X.stats(st.pops.map(X.freq)); o += '<h3 class="ls-title-l">The islands now, generation ' + st.gen + '</h3>' + T.dataTable(['Island', 'Orange allele', 'Heterozygosity expected'], x.p.map(function(p, i){ return [String(i + 1), X.f2(p), X.f2(X.het(p))]; }), 'HS ' + M.fixed(x.HS, 3) + ', HT ' + M.fixed(x.HT, 3) + (x.F == null ? '' : ', FST ' + X.f2(x.F))); } }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Genetic drift:</b> chance decides which copies of a gene reach the next generation.</p><p><b>Gene flow:</b> alleles move between populations when visitors breed there.</p><p><b>F<sub>ST</sub></b> = (H<sub>T</sub> − H<sub>S</sub>) / H<sub>T</sub>. H<sub>S</sub> is the heterozygosity expected within the islands, averaged. H<sub>T</sub> is the one expected from the average allele frequency. 0: all alike. 1: each island has one allele left.</p>' +
        '<h3 class="ls-title-l">The two rules</h3><p>Nobody crosses: F<sub>ST</sub> = 1 − (1 − 1/(2N)) to the power t. Visitors cross: it settles near 1 / (4Nm + 1), where Nm is the number of visitors per generation. Both are for many islands.</p><p>Here there are only six small islands, so the long-run value on the picture is worked out for exactly this case. For one visitor it is 0.17 to 0.26, and the rule gives 0.20. With many visitors among few butterflies the rule is too low.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Color is one gene with two alleles, and two-colored butterflies carry one of each. That is invented to make genotypes visible. All butterflies breed once, generations do not overlap, every island has the same size, and visitors come from any other island. There is no mutation and no selection. The long-run value is an average over many runs: one run swings around it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'isl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function picOf(p){ if(p.type === 'make'){ if(p.on === 'map') return fresh(p.start.N, p.start.V); return freshNet(p.start.a, p.start.b); } if(p.pic.kind === 'cards') return { kind: 'cards', isl: p.pic.isl }; var f = fresh(p.pic.N, p.pic.V); f.pops = X.start(p.pic.N); f.pic = true; f.label = p.pic.label; return f; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false; if(!q.st) q.st = picOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'isl-form'), msg = el('div', 'isl-msg'), sol = el('ol', 'isl-sol'), act = el('div', 'isl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done){ q.show = false; } }; show(q.st);
      if(!make && !p.options){ num = el('label', 'isl-num', '<span class="isl-lab">' + p.lab + '</span><span class="isl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'isl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'isl-op', '<input type="radio" name="isl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri isl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(make) return p.on === 'map' ? { N: S.st.N, V: S.st.V } : { a: S.st.a, b: S.st.b }; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; if(p.on === 'net') netCells(false); kick(); seeTop(); }
      });
      function shown(k){ return p.tol > 0.5 ? String(Math.round(k)) : p.ask === 'm' ? M.fmt(k, 3) : X.f2(k); }
      function finish(gave){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(gave) inp.value = shown(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && gave){ if(p.on === 'map'){ S.st = fresh(p.way.N, p.way.V); } else { S.st.a = p.way.a; S.st.b = p.way.b; } } q.st = S.st; Z.n++; if(q.first && !gave) Z.right++;
        if(p.type === 'net' && p.ask === 'F') q.st.isl = [{ p: p.a, label: 'orange ' + p.a }, { p: p.b, label: 'orange ' + p.b }];
        var ans = make ? (p.on === 'map' ? S.st.N + ' butterflies, visitors: ' + X.visWord(S.st.V) : 'Orange at ' + S.st.a / 5 + ' and ' + S.st.b / 5) : inp ? p.lab + ' = ' + shown(p.key) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (gave ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'isl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !gave, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('evolution-drill-check', { tool: SLUG, type: p.type, correct: q.first && !gave ? 1 : 0, total: 1 });
        q.place(); show(S.st); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); stop(true); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'net' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('evolution-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'isl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.map); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__isl = { S: S, X: X, cells: function(){ return C; }, G: function(){ return G; }, run: run, shares: shares, busy: function(){ return !!run.ph || C.some(function(o){ return o.a < 1; }); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
