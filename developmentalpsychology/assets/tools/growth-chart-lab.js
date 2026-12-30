/* Growth Chart Lab (developmentalpsychology/tools/growth-chart-lab.html): docs/tools-v2-growth-chart-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a percentile is a place in line, and the path says more than one dot. A clinic room: on the wall the WHO chart
   with the six visits of one invented baby, on the floor 100 other babies of the same age and sex, lightest to heaviest, and
   the baby in its place among them. The student drags the dots.

   Every number on the picture comes from st.w / st.l (whole percentiles at the six visits) and st.month. While something
   moves, V holds what is drawn (V.w, V.l, V.month), and labels, mat, chart and scale all read V, so they cannot disagree.
   Model: DvpMath.growthChartLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.growthChartLab;
  if(!T || !X) return;
  var SLUG = 'growth-chart-lab', esc = T.esc, PI = Math.PI, VIS = X.VISITS;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in both themes: orange this baby and its path, blue those before it in line, violet those after it
  var INK = '#23313A', ME = '#A84300', MES = '#F28C28', LESS = '#1F5F8B', MORE = '#6A4C93', TILE = ['#CFE4F1', '#E2D8EF'], SECOND = '#0B6E63';

  /* ================================================================ a baby lying on its back, seen from above (60 wide, 110 long) */
  var SKIN = ['#F7D5BC', '#EBBB97', '#D09A6E', '#A56F49', '#77492F'], HAIR = ['#C79A5B', '#6B4426', '#2E1D14', '#1F1410', '#17100D'], SUIT = ['#8FBFE3', '#F1BCC8', '#B4D8A4', '#EADB9E', '#C6B8E6', '#9FD6CF'];
  function limb(c, w, col, edge, p){ [[w + 2, edge], [w, col]].forEach(function(q){ c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); }); }
  function baby(c, i, f, fat, me){ // i: which child, f: 0 to 1 how far the kick is, fat: 0.8 (slight) to 1.25 (sturdy)
    var sk = SKIN[Math.floor(rnd(i, 3) * 5)], hr = HAIR[clamp(SKIN.indexOf(sk) + (rnd(i, 4) < 0.35 ? 1 : 0), 0, 4)], su = me ? MES : SUIT[Math.floor(rnd(i, 5) * 6)], ed = hex(su, '#1E2A33', 0.36), se = hex(sk, '#5A2A12', 0.38), g, k = f * 5, side = rnd(i, 6) < 0.5 ? 1 : -1, b = 13.5 * fat;
    c.lineCap = 'round'; c.lineJoin = 'round';
    // legs, bent outward in a sleepsuit with feet
    limb(c, 11 * fat, su, ed, [24, 72, 9 - (side > 0 ? k : 0), 82 - (side > 0 ? k : 0), 19, 98 - (side > 0 ? k * 2.4 : 0)]); limb(c, 11 * fat, su, ed, [36, 72, 51 + (side < 0 ? k : 0), 82 - (side < 0 ? k : 0), 41, 98 - (side < 0 ? k * 2.4 : 0)]);
    // arms up beside the head
    var ax = side > 0 ? k * 0.7 : 0, bx = side < 0 ? k * 0.7 : 0;
    c.fillStyle = sk; c.strokeStyle = se; c.lineWidth = 1; [[8 - ax, 23 + ax], [52 + bx, 23 + bx]].forEach(function(h){ c.beginPath(); c.arc(h[0], h[1], 4.3, 0, 7); c.fill(); c.stroke(); });
    limb(c, 8.4 * fat, su, ed, [21, 42, 7, 42, 7.5 - ax, 29 + ax]); limb(c, 8.4 * fat, su, ed, [39, 42, 53, 42, 52.5 + bx, 29 + bx]);
    // body
    function body(){ c.beginPath(); c.moveTo(30, 33); c.bezierCurveTo(30 + b * 0.95, 33, 30 + b * 1.06, 44, 30 + b * 1.12, 56); c.bezierCurveTo(30 + b * 1.16, 70, 30 + b * 0.92, 80, 30, 80); c.bezierCurveTo(30 - b * 0.92, 80, 30 - b * 1.16, 70, 30 - b * 1.12, 56); c.bezierCurveTo(30 - b * 1.06, 44, 30 - b * 0.95, 33, 30, 33); c.closePath(); }
    body(); g = c.createRadialGradient(26, 50, 2, 30, 56, 27 * fat); g.addColorStop(0, hex(su, '#FFFFFF', 0.42)); g.addColorStop(0.55, su); g.addColorStop(1, hex(su, '#1E2A33', 0.2)); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = ed; c.stroke();
    c.beginPath(); c.moveTo(30, 36); c.lineTo(30, 72); c.lineWidth = 0.9; c.strokeStyle = hex(su, '#1E2A33', 0.28); c.stroke(); c.fillStyle = '#fff'; [44, 54, 64].forEach(function(y){ c.beginPath(); c.arc(30, y, 1.5, 0, 7); c.fill(); });
    // head: about a quarter of the length
    c.fillStyle = sk; c.strokeStyle = se; c.lineWidth = 1; [[16.2, 20], [43.8, 20]].forEach(function(h){ c.beginPath(); c.ellipse(h[0], h[1], 2.6, 3.6, 0, 0, 7); c.fill(); c.stroke(); });
    c.beginPath(); c.ellipse(30, 18.5, 13.8, 14.8, 0, 0, 7); g = c.createRadialGradient(26, 13, 2, 30, 19, 17); g.addColorStop(0, hex(sk, '#FFFFFF', 0.35)); g.addColorStop(0.6, sk); g.addColorStop(1, hex(sk, '#5A2A12', 0.16)); c.fillStyle = g; c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(30, 18.5, 13.8, 14.8, 0, 0, 7); c.clip(); c.fillStyle = hr; c.globalAlpha = 0.9; c.beginPath(); if(rnd(i, 7) < 0.7){ c.moveTo(14, 13); c.quadraticCurveTo(22, 7, 30, 10); c.quadraticCurveTo(39, 6, 46, 13); } else { c.moveTo(18, 7); c.quadraticCurveTo(30, 11, 42, 7); } c.lineTo(46, 0); c.lineTo(14, 0); c.closePath(); c.fill(); c.restore();
    c.fillStyle = 'rgba(226,92,80,.26)'; [[21.5, 24], [38.5, 24]].forEach(function(h){ c.beginPath(); c.arc(h[0], h[1], 2.9, 0, 7); c.fill(); });
    c.strokeStyle = '#3A221A'; c.lineWidth = 1.5; if(me || rnd(i, 8) < 0.4){ c.fillStyle = '#2A1B16'; [[24.4, 19], [35.6, 19]].forEach(function(h){ c.beginPath(); c.arc(h[0], h[1], 1.9, 0, 7); c.fill(); }); } else [[24.4, 18.6], [35.6, 18.6]].forEach(function(h){ c.beginPath(); c.arc(h[0], h[1], 2.6, 0.25, PI - 0.25); c.stroke(); });
    c.lineWidth = 1.3; c.strokeStyle = hex(sk, '#7A1F1A', 0.6); c.beginPath(); c.arc(30, 24.5, 2.8, 0.2, PI - 0.2); c.stroke();
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(id){ var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; return { view: 'all', id: id, name: p.name, sex: p.sex, meas: 'w', w: p.w.slice(), l: p.l.slice(), v: 3, month: 6, base: p }; }
    var EX = fresh('small'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {};
    var V = { w: EX.w.slice(), l: EX.l.slice(), month: 6 };

    /* ---- the stage */
    var stage = el('div', 'gc-stage'), head = K.head({ purpose: 'A percentile is a place in line. The path says more than one dot', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pre = el('div', 'gc-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Babies to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'gc-p', '<span class="gc-long">' + p.label + '</span><span class="gc-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ pickPreset(p.id); }); pre.appendChild(b); });
    var scene = el('div', 'gc-scene', '<svg class="gc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="gc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'gc-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the place and the path say' }), why = el('div', 'gc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    var row = el('div', 'gc-row'); row.appendChild(pre);
    [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls on the picture */
    var bar = el('div', 'gc-bar'), tog = el('div', 'gc-tog'); layer.el.appendChild(bar); layer.el.appendChild(tog); tog.setAttribute('role', 'group'); tog.setAttribute('aria-label', 'What the line is sorted by');
    var bPlay = el('button', 'gc-b is-main'), bAgain = el('button', 'gc-b', K.icon('again') + '<span>Start again</span>'), bW = el('button', 'gc-t', 'Weight'), bL = el('button', 'gc-t', 'Length');
    [bPlay, bAgain, bW, bL].forEach(function(b){ b.type = 'button'; }); bar.appendChild(bPlay); bar.appendChild(bAgain); tog.appendChild(bW); tog.appendChild(bL);
    bPlay.addEventListener('click', function(){ first(); tour.did('play'); play(); });
    bAgain.addEventListener('click', function(){ if(S.q){ stopFilm(); var st = S.st; st.w = S.q.p.start.slice(); S.q.touched && S.q.touched(); st.v = 3; st.month = VIS[3]; go2(); } else pickPreset(EX.base.id); });
    bW.addEventListener('click', function(){ setMeas('w'); }); bL.addEventListener('click', function(){ setMeas('l'); });
    function setMeas(m){ if(S.st.meas === m) return; first(); stopFilm(); S.st.meas = m; S.st.did = null; fade(); bg = null; SPR = {}; sync(); words(); paint(); run(); }
    function path(){ return S.st[S.st.meas]; }
    function drawn(){ return V[S.st.meas]; }
    var KN = VIS.map(function(m, i){ return K.handle(layer, { key: 'dvp-gc-dot', label: (m ? 'Visit at ' + m + ' months' : 'Birth') + ', percentile', min: 1, max: 99, step: 1, value: 50, chip: false, quiet: true,
      at: function(v){ return G && G.ch ? [chX(G.ch, m), chY(G.ch, X.value(S.st.meas, S.st.sex, m, clamp(v, 1, 99)))] : [NaN, NaN]; },
      pick: function(x, y){ if(!G || !G.ch) return null; return clamp(Math.round(X.pct(S.st.meas, S.st.sex, m, Math.max(0.5, unY(G.ch, y)))), 1, 99); }, dir: function(){ return 90; },
      valuetext: function(v){ return X.ord(v) + ' percentile, ' + X.show(S.st.meas, X.value(S.st.meas, S.st.sex, m, v)); },
      tag: function(v){ return S.st.v === i && !film ? X.ord(Math.round(v)) + (G && G.nar ? '' : ' percentile') + ', ' + X.show(S.st.meas, X.value(S.st.meas, S.st.sex, m, v)) : ''; }, tagSide: function(v){ return G && G.ch && chY(G.ch, X.value(S.st.meas, S.st.sex, m, v)) - G.ch.y < 58 ? 'down' : 'up'; },
      bounds: function(){ return G && G.ch ? [G.ch.x - 40, 0, G.ch.x + G.ch.w + 40, G.H] : [0, 0, 1e4, 1e4]; },
      onStart: function(v){ first(); stopFilm(); choose(i); S.st.did = { i: i, from: v }; }, onInput: function(v){ first(); stopFilm(); choose(i, true); var st = S.st; if(!st.did || st.did.i !== i) st.did = { i: i, from: st[st.meas][i] }; st[st.meas][i] = v; V[st.meas][i] = v; st.id = null; if(S.q && S.q.touched) S.q.touched(); tour.did('drag'); words(); syncPre(); run(); } }); });
    KN.forEach(function(k, i){ k.knob.addEventListener('focus', function(){ if(!film && S.st.v !== i) choose(i); }); });
    function choose(i, quiet){ var st = S.st; if(st.v === i && st.month === VIS[i]) return; st.did = null; st.v = i; st.month = VIS[i]; sync(); if(!quiet) words(); run(); }
    function dotsOn(){ return S.st.view === 'all' && !(S.q && S.q.done); }
    function syncPre(){ [].forEach.call(pre.children, function(b){ var on = EX.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function sync(){
      var st = S.st, all = st.view === 'all'; KN.forEach(function(k, i){ var on = dotsOn() && !(film && VIS[i] > V.month + 0.01); k.hide(!on); k.el.classList.toggle('is-sel', i === st.v && !film); k.el.classList.toggle('is-quiet', i !== st.v || !!film); if(all) k.value(V[st.meas][i]); k.place(); });
      bar.hidden = !all || !!S.q && S.q.done; bPlay.hidden = !!S.q; tog.hidden = !all || !!S.q; bW.classList.toggle('is-on', st.meas === 'w'); bL.classList.toggle('is-on', st.meas === 'l'); bW.setAttribute('aria-pressed', st.meas === 'w'); bL.setAttribute('aria-pressed', st.meas === 'l');
      bPlay.innerHTML = K.icon('play') + '<span>' + (K.reduced() ? 'Next visit' : 'Play the year') + '</span>'; syncPre();
    }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, v = S.st.view, ph = vw < 600, up = (vw >= 1000 || vh <= 540 && vw >= 700) && !S.q, home = up ? row : layer.el; if(bar.parentNode !== home){ home.appendChild(bar); home.appendChild(tog); } if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q && v !== 'all'){ scene.style.height = (v === 'two' ? (ph ? 460 : 400) : v === 'chart' ? (ph ? 330 : 420) : v === 'line' ? (ph ? 290 : 380) : (ph ? 230 : 300)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 86 : 104)), ph ? 540 : 580, ph ? 620 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var st = S.st, nar = W < 620, g = { W: W, H: H, nar: nar, top: st.view === 'all' && bar.parentNode !== row ? 54 : 14, ch: null, mat: null, sc: null, floor: H };
      function chart(x, y, w, h){ var L = nar ? 38 : 56, R = nar ? 52 : 74, t = nar ? 30 : 36; return { cx: x, cy: y, cw: w, ch: h, x: x + L, y: y + t, w: w - L - R, h: h - t - (nar ? 27 : 32) }; }
      if(st.view === 'all'){
        var N = 100, cols = W >= 900 ? 25 : 20, rows = N / cols, cell = (W - 24) / (cols + 1), rh = Math.min(cell * 2.0, H * (nar || H < 560 ? 0.42 : 0.47) / rows), strip = 34;
        rh = Math.max(rh, 34); var mh = rows * rh; g.floor = H - mh - strip - 12; g.mat = { n: N, cols: cols, rows: rows, x: 12, w: W - 24, y: g.floor + strip, rh: rh, cell: cell };
        var side = W >= 760 ? Math.max(226, W * 0.27) : 0, m = nar ? 6 : 16; g.ch = chart(m, g.top, W - 2 * m - (side ? side + 14 : 0), g.floor - g.top - (nar ? 8 : 12)); if(side) g.sc = { x: W - m - side, y: g.top, w: side, h: g.floor - g.top };
      } else if(st.view === 'line'){
        var n = st.n, best = null; [10, 20, 25].forEach(function(c){ var r = Math.ceil(n / c), ce = (W - 24) / (c + 1), h = Math.min(ce * 1.95, (H - 74) / r); if(n % c === 0 && (!best || h > best.rh)) best = { n: n, cols: c, rows: r, cell: ce, rh: h, x: 12, w: W - 24 }; });
        var sp = H - best.rows * best.rh; g.floor = Math.max(18, sp * 0.4 - 10); best.y = g.floor + Math.max(38, (sp - g.floor) / 2); g.mat = best;
      } else if(st.view === 'chart'){ g.ch = chart(nar ? 6 : 20, 12, W - (nar ? 12 : 40), H - 24); }
      else if(st.view === 'two'){ var st2 = W < 700, w2 = st2 ? W - 12 : (W - 48) / 2, h2 = st2 ? (H - 18) / 2 : Math.min(H - 24, w2 * 1.36); g.c2 = [chart(st2 ? 6 : 16, st2 ? 6 : (H - h2) / 2, w2, h2), st2 ? chart(6, 12 + h2, w2, h2) : chart(32 + w2, (H - h2) / 2, w2, h2)]; }
      else g.floor = H * 0.3;
      G = g; bg = null; SPR = {}; sync(); paint(); if(cue.active()) cue.place();
    }
    var RNG = { w: [2, 13, 1], l: [44, 84, 5] };
    function chX(c, m){ return c.x + c.w * m / 12; }
    function chY(c, v, meas){ var r = RNG[meas || c.meas || S.st.meas]; return c.y + c.h * (1 - (v - r[0]) / (r[1] - r[0])); }
    function unY(c, y){ var r = RNG[S.st.meas]; return r[0] + (1 - (y - c.y) / c.h) * (r[1] - r[0]); }

    /* ================================================================ motion: V moves toward the state */
    var raf = 0, last = 0, now0 = 0, seen = true, film = null, tw = null, me = { x: null, y: null, gap: [], row: 0 }, idle = 0;
    function go2(){ // a jump from one state to another (a preset, an answer): every dot travels
      var st = S.st; if(K.reduced()){ mark(); V = { w: st.w.slice(), l: st.l.slice(), month: st.month }; fade(); me.x = null; sync(); words(); paint(); return; }
      tw = { t: 0, a: { w: V.w.map(X.z), l: V.l.map(X.z), month: V.month }, b: { w: st.w.map(X.z), l: st.l.map(X.z), month: st.month } }; sync(); words(); run();
    }
    function cut(){ var st = S.st; tw = null; if(st.w) V = { w: st.w.slice(), l: (st.l || st.w).slice(), month: st.month }; me.x = null; me.gap = []; }
    var ghost = null; function mark(){ ghost = me.x == null ? null : { x: me.x, y: me.y }; }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ idle = 0; if(K.reduced()){ if(!film) V.month = S.st.month; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; idle += dt; var st = S.st;
      if(tw){ idle = 0; tw.t += dt / 0.8; var e = ease(tw.t); ['w', 'l'].forEach(function(m){ V[m] = tw.b[m].map(function(z, i){ return 100 * X.phi(mix(tw.a[m][i], z, e)); }); }); V.month = mix(tw.a.month, tw.b.month, e); if(tw.t >= 1){ tw = null; V.w = st.w.slice(); V.l = st.l.slice(); V.month = st.month; } sync(); }
      else if(film){ idle = 0; film.m += dt * 12 / 10; var was = film.n; V.month = Math.min(12, film.m); film.n = VIS.filter(function(m){ return m <= V.month + 1e-6; }).length; if(was !== film.n) sync(); words(); if(film.m >= 12.6) endFilm(); }
      else if(st.w && Math.abs(V.month - st.month) > 0.01){ idle = 0; V.month += clamp(st.month - V.month, -dt * 16, dt * 16); }
      else if(st.w) V.month = st.month;
      // at rest only the kicks and the clouds move: half the frames are enough
      if(idle < 1.2 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function play(){
      if(K.reduced()){ var i = S.st.v >= 5 ? 0 : S.st.v + 1; mark(); choose(i); V.month = VIS[i]; me.x = null; fade(); words(); paint(); if(i === 5) cause.take(X.takeaway(X.read(path()).kind, S.st.meas)); return; }
      tw = null; V.w = S.st.w.slice(); V.l = S.st.l.slice(); film = { m: 0, n: 1 }; V.month = 0; S.st.v = 5; S.st.month = 12; sync(); words(); run(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'play' });
    }
    function endFilm(){ film = null; V.month = 12; sync(); words(); cause.take(X.takeaway(X.read(path()).kind, S.st.meas)); }
    function stopFilm(){ if(!film) return; film = null; V.month = S.st.month; sync(); }
    function pickPreset(id){ first(); stopFilm(); var m = EX.meas; EX = fresh(id); EX.meas = m; S.st = EX; bg = null; tour.did('preset'); go2(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'preset-' + id }); }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 3, G.W - w - 3); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return [x0, x0 + w]; }
    function shade(c, x, y, w, h, r, col, dx){ c.save(); c.shadowColor = 'rgba(30,40,50,.28)'; c.shadowBlur = 12 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }

    function drawBg(){ // the room: wall, rail, wooden floor, quilted mats, the chart's paper with its curves, the table
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i, x, y, st = S.st; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.floor); g.addColorStop(0, '#DDEBE4'); g.addColorStop(1, '#CBE0D7'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.32)'; for(x = 0; x < W; x += 46) c.fillRect(x, 0, 22, G.floor);
      if(G.floor < H){
        c.fillStyle = '#F7F4EA'; c.fillRect(0, G.floor - 9, W, 9); c.fillStyle = 'rgba(60,50,30,.18)'; c.fillRect(0, G.floor - 1, W, 2);
        g = c.createLinearGradient(0, G.floor, 0, H); g.addColorStop(0, '#C99F6C'); g.addColorStop(1, '#DDB885'); c.fillStyle = g; c.fillRect(0, G.floor, W, H - G.floor);
        c.strokeStyle = 'rgba(110,72,30,.25)'; c.lineWidth = 1; for(y = G.floor + 16, i = 0; y < H; y += 20, i++){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); for(x = (i % 3) * 70 - 40; x < W; x += 210){ c.moveTo(x, y); c.lineTo(x, y + 20); } c.stroke(); }
      }
      if(G.mat && st.view !== 'pair') for(i = 0; i < G.mat.rows; i++){ y = G.mat.y + i * G.mat.rh; shade(c, G.mat.x, y + 1, G.mat.w, G.mat.rh - 4, 9, '#F3EFE4'); }
      if(G.ch) paper(c, G.ch, st.meas, st.sex, st.view === 'all' ? st.name : ''); if(G.c2) G.c2.forEach(function(q, j){ q.meas = j ? 'l' : 'w'; paper(c, q, q.meas, st.sex, ''); });
      if(G.sc) desk(c);
      return v;
    }
    function paper(c, q, meas, sex, name){
      var r = RNG[meas], n = G.nar, i, m, px = n ? 11 : 13; shade(c, q.cx, q.cy, q.cw, q.ch, 8, '#FFFDF6'); c.fillStyle = '#8A9BA5'; [0.2, 0.8].forEach(function(t){ round(c, q.cx + q.cw * t - 11, q.cy - 5, 22, 9, 3); c.fill(); });
      text(c, (name ? name + ': ' + X.NAME[meas] : meas === 'w' ? 'Weight' : 'Length') + ' for age, ' + (sex === 'g' ? 'girls' : 'boys'), q.x, q.cy + (n ? 15 : 18), n ? 12.5 : 15, INK, 'left', 900);
      c.strokeStyle = 'rgba(60,90,110,.13)'; c.lineWidth = 1; for(i = r[0]; i <= r[1]; i += r[2]){ var y = chY(q, i, meas); c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + q.w, y); c.stroke(); var lab = meas === 'w' ? (q.h < 250 ? i % 2 === 0 : true) : (i - r[0] + 44) % 10 === 0 || i % 10 === 0; if(meas === 'l') lab = false; if(lab) text(c, String(i), q.x - (n ? 13 : 17), y, px, '#4A5B66', 'right', 700); }
      if(meas === 'l') for(i = 50; i <= 80; i += q.h < 170 ? 10 : 5){ y = chY(q, i, meas); c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + q.w, y); c.strokeStyle = 'rgba(60,90,110,.2)'; c.stroke(); text(c, String(i), q.x - (n ? 13 : 17), y, px, '#4A5B66', 'right', 700); }
      text(c, X.UNIT[meas], q.x - (n ? 13 : 17), q.cy + (n ? 15 : 18), px, '#4A5B66', 'right', 900);
      for(m = 0; m <= 12; m++){ var vis = VIS.indexOf(m) >= 0, x = chX(q, m); c.beginPath(); c.moveTo(x, q.y); c.lineTo(x, q.y + q.h); c.strokeStyle = vis ? 'rgba(60,90,110,.24)' : 'rgba(60,90,110,.1)'; c.stroke(); if(vis) text(c, m === 0 ? 'birth' : m === 12 ? (n ? '12 mo' : '12 months') : String(m), m === 12 ? Math.min(x, q.cx + q.cw - (n ? 22 : 38)) : x, q.y + q.h + (n ? 11 : 14), px, '#4A5B66', 'center', 700); }
      function curve(p, back){ for(var k = 0; k <= 48; k++){ var mm = back ? 12 - k / 4 : k / 4; c[k || back ? 'lineTo' : 'moveTo'](chX(q, mm), chY(q, X.value(meas, sex, mm, p), meas)); } }
      c.beginPath(); curve(3); curve(97, true); c.closePath(); c.fillStyle = 'rgba(94,140,150,.13)'; c.fill();
      var ys = X.CURVES.map(function(p){ return chY(q, X.value(meas, sex, 12, p), meas); }), gp = px + (n ? 3 : 5); for(i = 1; i >= 0; i--) if(ys[i] < ys[i + 1] + gp) ys[i] = ys[i + 1] + gp; for(i = 3; i < 5; i++) if(ys[i] > ys[i - 1] - gp) ys[i] = ys[i - 1] - gp; // the end labels never touch
      X.CURVES.forEach(function(p, e){ c.beginPath(); curve(p); c.lineWidth = n ? 1.6 : 2; c.strokeStyle = '#6E93A0'; c.stroke(); text(c, X.ord(p), q.x + q.w + (n ? 17 : 27), ys[e], px, '#3F6673', 'left', 900); });
    }
    function trace(c, q, meas, sex, p, col, to, only, dash){ // a path with its dots, to month `to`
      var i, m, n = G.nar; if(!only){ c.beginPath(); for(m = 0; m <= to + 1e-6; m += 0.25) c[m ? 'lineTo' : 'moveTo'](chX(q, m), chY(q, X.value(meas, sex, m, X.along(p, m)), meas)); c.lineTo(chX(q, to), chY(q, X.value(meas, sex, to, X.along(p, to)), meas)); c.lineJoin = 'round'; c.lineWidth = n ? 6 : 8; c.strokeStyle = 'rgba(255,253,246,.9)'; c.stroke(); c.setLineDash(dash || []); c.lineWidth = n ? 3 : 4; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
      VIS.forEach(function(mm, k){ if(mm > to + 1e-6 || only && only.indexOf(k) < 0) return; c.beginPath(); c.arc(chX(q, mm), chY(q, X.value(meas, sex, mm, p[k]), meas), only ? (n ? 7 : 9) : n ? 4.5 : 6, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); });
    }
    function sprite(i, f, fat, isMe, h){ // cached; h: shown length of 110 units
      var b = Math.round(clamp((fat - 0.8) / 0.45, 0, 1) * 5), key = (isMe ? 'me' : i % 36) + '|' + f + '|' + b + '|' + Math.round(h); if(SPR[key]) return SPR[key];
      var u = Math.round(h) / 110, o = document.createElement('canvas'), c = o.getContext('2d'); o.width = Math.ceil((60 * u + 8) * dpr); o.height = Math.ceil((110 * u + 8) * dpr); c.scale(dpr, dpr); c.translate(4, 4); c.scale(u, u); c.save(); c.translate(1.5, 3); c.globalAlpha = 0.16; c.fillStyle = '#2A2418'; c.beginPath(); c.ellipse(31, 60, 22, 46, 0, 0, 7); c.fill(); c.restore(); baby(c, isMe ? 7 : i % 36, f / 3, mix(0.8, 1.25, b / 5), isMe); o.u = u; SPR[key] = o; SPR.n = (SPR.n || 0) + 1; return o;
    }
    function put(c, i, x, y, h, fat, isMe, rot){ var f = 0; if(!K.reduced()){ var cy = isMe ? 3.2 : 4 + rnd(i, 21) * 9, ph = ((now0 + rnd(i, 22) * 50) % cy) / 1.1; if(ph < 1) f = Math.round(Math.sin(ph * PI * (isMe ? 1 : 1)) * 3); } var o = sprite(i, f, fat, isMe, h), w = o.width / dpr, hh = o.height / dpr; if(rot){ c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(o, -w / 2, -hh / 2, w, hh); c.restore(); } else c.drawImage(o, x - w / 2, y - hh / 2, w, hh); }
    /* how long and how sturdy a baby is drawn, true to the line it stands in */
    function shape(p, month){
      var st = S.st, z = X.z(clamp(p, 0.5, 99.5)), len, kg; if(st.meas === 'w'){ kg = X.value('w', st.sex, month, clamp(p, 0.5, 99.5)); len = X.atZ('l', st.sex, month, z * 0.4); } else { len = X.value('l', st.sex, month, clamp(p, 0.5, 99.5)); kg = X.atZ('w', st.sex, month, z * 0.4); }
      return shape2(len, kg, st.sex, month);
    }
    function shape2(len, kg, sex, month){ var l0 = X.value('l', sex, month, 50), k0 = X.value('w', sex, month, 50); return { len: len / 80, fat: clamp(Math.sqrt((kg / k0) / (len / l0)) * 1.0, 0.8, 1.25) }; }
    function slot(k){ var m = G.mat, r = Math.floor(k / m.cols), q = k % m.cols; return [m.x + m.cell * (q + 1), m.y + (r + 0.5) * m.rh - 1.5, r]; }

    function mats(c, less, month, show){ // the others in line; ours stands in a gap after the `less` first ones
      var m = G.mat, i, n = m.n, k = Math.min(n - 1, less), a = slot(k), row = less >= n ? m.rows - 1 : a[2], x = less >= n ? a[0] + m.cell * 0.5 : a[0] - m.cell * 0.5, y = a[1], h0 = m.rh - 3, still = K.reduced();
      if(me.x == null || still){ me.x = x; me.y = y; } else { var q = 0.3; me.x += (x - me.x) * q; me.y += (y - me.y) * q; }
      if(show){ for(i = 0; i < m.rows; i++){ var c0 = i * m.cols, cut0 = clamp(less - c0, 0, m.cols), xx = m.x + (cut0 === 0 ? 0 : cut0 === m.cols ? m.w : m.cell * (cut0 + 0.5)), yy = m.y + i * m.rh + 1; c.save(); round(c, m.x, yy, m.w, m.rh - 4, 9); c.clip(); c.fillStyle = TILE[0]; c.fillRect(m.x, yy, xx - m.x, m.rh); c.fillStyle = TILE[1]; c.fillRect(xx, yy, m.w, m.rh); c.restore(); } }
      for(i = 0; i < n; i++){ var p = slot(i), t = show !== false && p[2] === row ? (i < less ? -0.5 : 0.5) * m.cell : 0; if(me.gap[i] == null || still) me.gap[i] = t; else me.gap[i] += (t - me.gap[i]) * 0.3; var sh = shape((i + 0.5) * 100 / n, month); put(c, i, p[0] + me.gap[i], p[1], Math.min(h0, m.cell * 2) * sh.len, sh.fat, false); }
      if(show === false) return; var P = less * 100 / n, sm = shape(P, month), hh = Math.min(h0, m.cell * 2) * sm.len;
      if(still && ghost && Math.hypot(ghost.x - me.x, ghost.y - me.y) > 6){ c.setLineDash([4, 4]); round(c, ghost.x - m.cell * 0.45, ghost.y - m.rh * 0.46, m.cell * 0.9, m.rh * 0.92, 8); c.strokeStyle = ME; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      round(c, me.x - m.cell * 0.56, me.y - m.rh * 0.5 + 2, m.cell * 1.12, m.rh - 4, 9); c.fillStyle = '#FFF1DC'; c.fill(); c.lineWidth = G.nar ? 2.2 : 3; c.strokeStyle = ME; c.stroke(); put(c, 7, me.x, me.y, hh * 1.04, sm.fat, true);
    }

    function desk(c){ // the weighing table, still parts
      var q = G.sc, y = q.y + q.h * 0.31, g; g = c.createLinearGradient(0, y, 0, q.y + q.h); g.addColorStop(0, '#EED9B4'); g.addColorStop(1, '#D9BC8B'); shade(c, q.x, y, q.w, q.y + q.h - y - 14, 14, g); c.fillStyle = 'rgba(120,85,40,.25)'; c.fillRect(q.x + 10, q.y + q.h - 24, q.w - 20, 2);
      // window frame; the sky behind it moves
      var wx = q.x + q.w * 0.12, wy = q.y + 4, ww = q.w * 0.76, wh = q.h * 0.21; shade(c, wx - 6, wy - 4, ww + 12, wh + 10, 6, '#FFFFFF');
    }
    function windowSky(c){
      var q = G.sc, wx = q.x + q.w * 0.12, wy = q.y + 4, ww = q.w * 0.76, wh = q.h * 0.21, g = c.createLinearGradient(0, wy, 0, wy + wh), i; c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); g.addColorStop(0, '#8CC4EA'); g.addColorStop(1, '#DDF0F8'); c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
      for(i = 0; i < 3; i++){ var x = wx + ((rnd(i, 1) * (ww + 90) + now0 * (3 + i * 1.6)) % (ww + 90)) - 60, y = wy + wh * (0.25 + 0.2 * i), k = wh / 95 * (0.8 + 0.3 * i); c.fillStyle = 'rgba(255,255,255,.92)'; [[0, 0, 12], [15, -7, 15], [33, -3, 13], [46, 1, 9]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); c.fillRect(x, y, 46 * k, 9 * k); }
      c.fillStyle = '#8DBB7C'; c.beginPath(); c.moveTo(wx, wy + wh); c.quadraticCurveTo(wx + ww * 0.3, wy + wh * 0.62, wx + ww * 0.6, wy + wh * 0.86); c.quadraticCurveTo(wx + ww * 0.85, wy + wh * 0.7, wx + ww, wy + wh * 0.9); c.lineTo(wx + ww, wy + wh); c.fill(); c.restore();
      c.fillStyle = '#fff'; c.fillRect(wx + ww / 2 - 2.5, wy, 5, wh);
    }
    function scale(c){ // our baby on the scale, or on the measuring board
      var q = G.sc, st = S.st, mo = V.month, pw = X.along(V.w, mo), pl = X.along(V.l, mo), kg = X.value('w', st.sex, mo, pw), cm = X.value('l', st.sex, mo, pl), y0 = q.y + q.h * 0.31, h = q.h * 0.69 - 14, bx = q.x + q.w * 0.07, bw = q.w * 0.86, by = y0 + h * 0.13, bh = h * 0.42, g, sh = shape2(cm, kg, st.sex, mo), k = (bw - 26) / 86, L = Math.min(cm * k, bh * 2.7 * cm / 80), i;
      if(st.meas === 'w'){
        shade(c, bx + bw * 0.1, by + bh * 0.5, bw * 0.8, h * 0.62, 12, '#E8EDF1'); g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#D3DCE3'); shade(c, bx, by, bw, bh, bh * 0.42, g); round(c, bx + 6, by + 5, bw - 12, bh - 12, bh * 0.38); c.fillStyle = '#F4F8FA'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#B7C4CD'; c.stroke();
      } else {
        g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#F5E3BE'); g.addColorStop(1, '#DDBE88'); shade(c, bx, by, bw, bh, 6, g); var x0 = bx + 12, kk = L / cm; c.strokeStyle = '#6A4A1E'; for(i = 0; i <= 85; i += 5){ var xx = x0 + i * kk; if(xx > bx + bw - 4) break; c.beginPath(); c.moveTo(xx, by + bh); c.lineTo(xx, by + bh - (i % 10 ? 6 : 11)); c.lineWidth = i % 10 ? 1 : 1.8; c.stroke(); if(i % 20 === 0 && i) text(c, String(i), xx, by + bh - 18, 11, '#5A3D14', 'center', 800); }
        c.fillStyle = '#7A5526'; c.fillRect(bx + 5, by - 3, 7, bh + 6); c.fillStyle = '#7A5526'; c.fillRect(x0 + L, by - 3, 7, bh + 6);
      }
      put(c, 7, st.meas === 'w' ? bx + bw / 2 : bx + 12 + L / 2, by + bh * 0.44, L * 110 / 101, sh.fat, true, -PI / 2);
      var dy = by + bh + h * 0.13, dh = Math.max(26, h * 0.17), dw = Math.min(150, bw * 0.62); round(c, bx + bw / 2 - dw / 2, dy - dh / 2, dw, dh, 7); c.fillStyle = '#21343D'; c.fill(); text(c, st.meas === 'w' ? X.show('w', kg) : X.show('l', cm), bx + bw / 2, dy + 1, dh * 0.62, '#BFF3D5', 'center', 900);
      var ty = dy + dh / 2 + h * 0.1, px = q.w < 260 ? 12.5 : 14; text(c, S.q ? X.ord(Math.round(pw)) + ' percentile' : 'Weight ' + X.ord(Math.round(pw)) + ', length ' + X.ord(Math.round(pl)), q.x + q.w / 2, ty, px, '#5A3D14', 'center', 900);
      pill(c, st.name + ', ' + age(mo), q.x + q.w / 2, y0 + 2, ME, 'center', q.w < 260 ? 13 : 14.5);
    }
    function age(m){ var r = Math.round(m); return r < 1 ? 'newborn' : r === 1 ? '1 month' : r + ' months'; }

    function paint(){
      if(!G) return; if(SPR.n > 900) SPR = {}; var c = cx, st = S.st, q = S.q, nar = G.nar, p = q && q.p; if(!bg) bg = drawBg();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(st.view === 'all'){
        var mo = V.month, d = drawn(), P = Math.round(X.along(d, mo)), pm = nar ? 13 : 15, hide = q && !q.done;
        c.fillStyle = 'rgba(242,140,40,.16)'; c.fillRect(chX(G.ch, mo) - 9, G.ch.y, 18, G.ch.h); trace(c, G.ch, st.meas, st.sex, d, ME, film ? mo : 12); if(film){ c.beginPath(); c.arc(chX(G.ch, mo), chY(G.ch, X.value(st.meas, st.sex, mo, X.along(d, mo))), nar ? 7 : 9, 0, 7); c.fillStyle = MES; c.fill(); c.lineWidth = 3; c.strokeStyle = ME; c.stroke(); }
        if(G.sc){ windowSky(c); scale(c); }
        mats(c, P, mo, true); var sy = G.floor + 18, w1 = pill(c, P + ' ' + X.less(st.meas, P), 12, sy, LESS, 'left', pm), w2 = pill(c, (100 - P) + ' ' + X.more(st.meas, 100 - P), G.W - 12, sy, MORE, 'right', pm), mid = (w1[1] + w2[0]) / 2, tx = nar ? age(mo) : '100 other ' + (st.sex === 'g' ? 'girls' : 'boys') + ', ' + age(mo) + ', ' + (st.meas === 'w' ? 'lightest to heaviest' : 'shortest to longest'); c.font = '800 ' + (pm - 1) + 'px ' + font; if(c.measureText(tx).width < w2[0] - w1[1] - 16) text(c, tx, mid, sy, pm - 1, '#3E2A10', 'center', 800);
      } else if(st.view === 'line'){
        var done = q && q.done, sho = done && st.k != null; mats(c, sho ? st.k : 0, st.month, sho ? true : false); var y = (G.floor + G.mat.y) / 2 + 2; pm = nar ? 13 : 15.5;
        if(sho){ pill(c, st.k + ' ' + X.less(st.meas, st.k), 12, y, LESS, 'left', pm); pill(c, (st.n - st.k) + ' ' + X.more(st.meas, st.n - st.k), G.W - 12, y, MORE, 'right', pm); if(st.k2 != null) two(c); }
        else { text(c, st.meas === 'w' ? 'lightest' : 'shortest', 16, y, pm, '#3E2A10', 'left', 900); text(c, st.meas === 'w' ? 'heaviest' : 'longest', G.W - 16, y, pm, '#3E2A10', 'right', 900); if(!nar) text(c, st.n + ' other ' + (st.sex === 'g' ? 'girls' : 'boys') + ', ' + age(st.month), G.W / 2, y, pm, '#3E2A10', 'center', 800); }
      } else if(st.view === 'chart') p.paths.forEach(function(o, i){ var col = i ? SECOND : ME, k = o.only ? o.only[o.only.length - 1] : 5, m = VIS[k]; trace(c, G.ch, p.meas, p.sex, o.p, col, 12, o.only, i ? [2, 0] : null); nameAt(c, o.name, chX(G.ch, o.only ? m : 9), o, col, p, i); });
      else if(st.view === 'two') G.c2.forEach(function(g, i){ trace(c, g, i ? 'l' : 'w', p.sex, i ? p.l : p.w, ME, 12); });
      else pair(c, p);
    }
    function two(c){ var a = slot(Math.min(S.st.n - 1, S.st.k2)), m = G.mat, x = a[0] - m.cell * 0.5; c.beginPath(); c.moveTo(x, a[1] - m.rh * 0.48); c.lineTo(x, a[1] + m.rh * 0.48); c.lineWidth = 4; c.strokeStyle = SECOND; c.stroke(); pill(c, S.q.p.name2, x, a[1] - m.rh * 0.42, SECOND, 'center', G.nar ? 11.5 : 13); }
    function nameAt(c, t, x, o, col, p, i){ // on the side of the path away from the other one
      var other = p.paths[1 - i], m = o.only ? VIS[o.only[o.only.length - 1]] : 9, mine = X.along(o.p, m), up = other ? mine > X.along(other.p, m) : mine < 88, y = chY(G.ch, X.value(p.meas, p.sex, m, mine)); pill(c, t, x, clamp(y + (up ? -1 : 1) * (G.nar ? 22 : 27), G.ch.y + 8, G.ch.y + G.ch.h - 10), col, 'center', G.nar ? 12 : 14);
    }
    function pair(c, p){ // two babies side by side on one mat
      var W = G.W, H = G.H, h = Math.min(H * 0.56, W * 0.42), yy = H * 0.52, ages = p.id === 'ages', nm = /^(\w+), a girl, and (\w+)/.exec(p.text) || /\. (\w+) is \d+ months old, (\w+) is/.exec(p.text) || [0, 'A', 'B']; shade(c, W * 0.08, H * 0.16, W * 0.84, H * 0.7, 16, '#CFE4F1');
      [0, 1].forEach(function(i){ var x = W * (i ? 0.7 : 0.3), mo = ages && i ? p.m2 : p.month, sex = ages ? p.sex : i ? 'b' : 'g', pc = ages ? (i ? p.q2 : p.q1) : i ? p.pb : p.pg, L = ages ? X.value('l', sex, mo, 50) : p.meas === 'l' ? p.x : X.value('l', sex, mo, 50), kg = p.meas === 'w' ? p.x : X.value('w', sex, mo, 50), sh = shape2(L, kg, sex, mo); put(c, i ? 11 : 4, x, yy, h * sh.len * 1.2, sh.fat, false); pill(c, nm[i + 1] + ', ' + (ages ? mo + ' months' : sex === 'g' ? 'girl' : 'boy'), x, H * 0.16, i ? SECOND : ME, 'center', G.nar ? 13 : 15); text(c, X.show(p.meas, p.x) + (S.q.done ? ', ' + X.ord(pc) : ''), x, H * 0.86 - 13, G.nar ? 14 : 17, INK, 'center', 900, '#CFE4F1'); });
    }

    /* ---- words: the cause line and the reader's version */
    function words(){
      var st = S.st, q = S.q, t; if(q){ var p = q.p; t = st.view === 'line' ? st.n + ' babies in line by ' + X.NAME[st.meas] + '.' : st.view === 'chart' ? 'Growth chart, ' + X.NAME[p.meas] + ' for age, with the curves 3rd, 15th, 50th, 85th and 97th. ' + p.paths.map(function(o){ return o.name + ': ' + (o.only || [0, 1, 2, 3, 4, 5]).map(function(k){ return VIS[k] + ' months ' + X.show(p.meas, X.value(p.meas, p.sex, VIS[k], o.p[k])); }).join(', '); }).join('. ') + '.' : st.view === 'two' ? 'Two growth charts. Weight: ' + p.w.map(X.ord).join(', ') + '. Length: ' + p.l.map(X.ord).join(', ') + '.' : st.view === 'all' ? 'Growth chart with six dots to drag.' : 'Two babies side by side.'; cv.setAttribute('aria-label', t); return; }
var path0 = path(), n = film ? film.n - 1 : st.v, mo = film ? VIS[n] : st.month, pp = film ? path0.slice(0, film.n) : path0, t2 = X.line({ name: st.name, sex: st.sex, meas: st.meas, month: mo, p: path0[n], path: pp, did: film ? null : st.did }); if(film && t2 === words.k) return; words.k = t2; cause.say(t2); // in the film the line changes at each visit
      cv.setAttribute('aria-label', 'A clinic room. The chart shows ' + st.name + ', ' + X.NAME[st.meas] + ' at six visits: ' + path0.map(X.ord).join(', ') + ' percentile. On the floor 100 other babies lie in line by ' + X.NAME[st.meas] + '.'); if(!film) say(cause.text()); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'dvp-gc-dot', text: 'Drag a dot up or down', side: 'below', at: function(){ var i = S.st.v; return G && G.ch ? [chX(G.ch, VIS[i]), chY(G.ch, X.value(S.st.meas, S.st.sex, VIS[i], S.st[S.st.meas][i])) + 18] : [0, 0]; } });
    var tour = K.tour({ key: 'dvp-gc', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag this dot. The baby changes places among the 100 on the floor.', target: function(){ return KN[S.st.v].knob; } },
      { id: 'preset', text: 'Now open “Crossing down”. One dot looks fine. Look at all six.', target: function(){ return pre.querySelector('[data-id="down"]'); } },
      { id: 'play', text: 'Play the year: everyone grows, and the baby moves toward the front of the line.', target: function(){ return bPlay; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q) pickPreset('small'); tour.start(true); }
    var ref = el('div', 'gc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">' + st.name + ' in numbers</h3>' + T.dataTable(['Visit', 'Weight', 'Percentile', 'Length', 'Percentile'], VIS.map(function(m, i){ return [m ? m + ' months' : 'Birth', X.show('w', X.value('w', st.sex, m, st.w[i])), X.ord(st.w[i]), X.show('l', X.value('l', st.sex, m, st.l[i])), X.ord(st.l[i])]; }), 'Invented child'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Percentile:</b> the share of babies of the same age and sex who weigh less (or are shorter). It is a place in line, not a grade and not a percent of an ideal.</p><p><b>Faltering growth:</b> weight that falls behind along the way, from visit to visit.</p><p><b>Catch-up growth:</b> faster growth after an illness or a hard time that wins places back.</p>' +
        '<h3 class="ls-title-l">When is it “a closer look”?</h3><p>There is no single agreed limit. This tool uses the one in the British guideline NICE NG75 (2017). It counts <b>centile spaces</b>, the gaps between the lines on the UK charts. Each is two thirds of a standard deviation, so from the 50th to the 25th is one space. Think about faltering growth when weight falls:</p><ul><li>1 space or more, if birth weight was below the 9th percentile</li><li>2 spaces or more, if it was from the 9th to the 91st</li><li>3 spaces or more, if it was above the 91st</li><li>or when weight is now below the 2nd, whatever it was at birth</li></ul><p>The tool measures the fall from the highest visit. It says the same for length, although the guideline’s limits are for weight. A closer look means questions about food, illness and feeding. It is not a diagnosis.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p>WHO Child Growth Standards (2006), from children in six countries who grew up in good conditions. In repeated weighings of infants, changes of place were largest in the first months (Cole and others, <i>American Journal of Clinical Nutrition</i>, 2016).</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All children here are invented, born at term, and measured without error. Real scales, a full diaper or a wriggling baby move a dot a little. The usual weight loss in the first days is left out. Between two visits the path is a smooth line. In the line on the floor, build follows weight or length only roughly.</p><p>This is a study tool. It cannot say anything about a real child. A nurse or doctor can.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'gc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function stOf(p){ if(p.view === 'all') return { view: 'all', name: p.name, sex: p.sex, meas: 'w', w: p.start.slice(), l: p.start.slice(), v: 3, month: 6 }; return { view: p.view === 'none' ? 'pair' : p.view, meas: p.meas, sex: p.sex, month: p.month, n: p.N, k: p.k, k2: p.k2, name: p.name, v: 0 }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; film = null; tw = null; ghost = null; cut(); if(st.w){ V.month = st.month; } G = null; bg = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'gc-form'), msg = el('div', 'gc-msg'), sol = el('ol', 'gc-sol'), act = el('div', 'gc-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ var lab = p.type === 'rank' ? (p.ask === 'pct' ? 'Percentile' : 'Number of babies') : p.ask === 'more' ? 'Number of babies' : p.ask === 'gain' ? 'Difference' : p.meas === 'w' ? 'Weight' : 'Length'; num = el('label', 'gc-num', '<span class="gc-lab">' + lab + '</span><span class="gc-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.ask === 'pct' || p.unit === 'babies' ? '' : p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'gc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'gc-op', '<input type="radio" name="gc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri gc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || p.view === 'chart' || p.view === 'two'); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(make) return S.st.w; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ choose(v.at); seeTop(); }
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.type === 'read' && p.ask !== 'more' ? M.fixed(p.key, 1) : String(p.key);
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && shown){ S.st.w = p.way.slice(); S.st.l = p.way.slice(); } q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? (shown ? 'this path fits the story' : 'your path fits the story') : inp ? (p.ask === 'pct' ? 'the ' + X.ord(p.key) + ' percentile' : (p.type === 'read' && p.ask !== 'more' ? 'about ' : '') + kv + (p.unit === 'babies' ? (p.key === 1 ? ' baby' : ' babies') : ' ' + p.unit)) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = (make && !shown ? p.solution.slice(1) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'gc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(make){ S.st.month = 12; S.st.v = 5; go2(); } else { me.x = null; fade(); sync(); paint(); run(); } layout(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done){ Z.cur = null; }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stopFilm(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__gc = { S: S, V: function(){ return V; }, G: function(){ return G; }, busy: function(){ return !!film || !!tw || !!(S.st.w && V.month !== S.st.month); }, knobs: KN, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: pickPreset };
  });
})();
