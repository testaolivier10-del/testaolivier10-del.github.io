/* Harvest Lab (ecology/tools/harvest-lab.html): docs/tools-v2-harvest-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a fixed catch has a tipping point, a fixed share has none. A bay in section: a turning shoal, young fish in the eelgrass (what the stock adds in a
   year), boats, and crates on the quay (what is landed in a year). Beside it the hump of growth over the size of the stock with the catch as a line across
   it, and the stock over time. The student sets the catch, or the number of boats, and sends bad years.
   Model: EcoMath.harvestLab. What is drawn is always the state P: fish, crates, signs, dots and sentence read the same P.N. Kit: LevlKit2; fish: EcoArt. */
(function(){
  'use strict';
  var T = window.EcoTools, M = window.EcoMath, K = window.LevlKit2, A = window.EcoArt, X = M && M.harvestLab;
  if(!T || !X || !A) return;
  var SLUG = 'harvest-lab', esc = T.esc, PI = Math.PI, rnd = A.rnd, B = X.BAY, WIN = 30, PACE = 1.9; // years on the strip, years a second
  function up1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function oval(c, x, y, a, b, f, rot){ c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot || 0, 0, 7); c.fillStyle = f; c.fill(); }
  var IN = '#1560BD', OUT = '#C24A00', POOL = '#0A6E64', INK = '#1B2A33', CREAM = 'rgba(255,253,244,.97)';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true;
    // t: years, N: the stock, rule: 'H' or 'B', H: the quota, b: boats, nets, loss: what a cold year still has to kill (as a logarithm), cold: how far the frost is, L: the trace [t, N]
    var P = null; function fresh(){ return { t: 0, N: B.K, rule: 'H', H: 0, b: 0, nets: false, loss: 0, cold: 0, L: [[0, B.K]], why: 'start', rest: 0, pause: false, st: 'eq', said: '' }; }
    function rule(){ return P.rule === 'H' ? { H: P.H } : { E: X.share(P.b, P.nets) }; }
    function added(){ return Math.max(0, X.grow(B, P.N)); }
    function landed(){ var t = X.take(rule(), P.N); return P.N <= B.low + 1e-6 ? Math.min(t, added()) : t; }
    function st(){ var g = X.grow(B, P.N), t = X.take(rule(), P.N); if(P.N <= B.low + 1e-6 && t > g || t < 0.01 && P.N < B.K * 0.04) return 'low'; return Math.abs(g - t) < 0.3 ? 'eq' : g > t ? 'up' : 'dn'; }

    /* ---- the stage */
    var stage = el('div', 'hl-stage'), head = K.head({ purpose: 'See which way of fishing survives a bad year', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'hl-scene', '<svg class="hl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="hl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'hl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'hl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ if(P && P.said === t) return; if(P) P.said = t; cause.say(t); clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/\[\[\w+\||\]\]|<[^>]+>/g, ''); }, 600); }
    function tell(){ if(S.q || !P) return; P.sh = [P.N, added(), landed(), st()]; say(X.say({ N: P.N, s: rule(), boats: P.b, nets: P.rule === 'B' && P.nets, why: P.why, st: st() }) + (P.wait ? ' Press Go on (▶), or send another bad year.' : '')); }

    /* ---- controls on the picture */
    var bar = el('div', 'hl-bar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Rules and events'); layer.el.appendChild(bar);
    function chip(host, html, fn, cls){ var b = el('button', 'hl-chip' + (cls ? ' ' + cls : ''), html); b.type = 'button'; b.addEventListener('click', function(){ cue.hide(true); fn(); }); host.appendChild(b); return b; }
    function two(a, b){ return '<span class="hl-l">' + a + '</span><span class="hl-s">' + b + '</span>'; }
    var seg = el('div', 'hl-seg'); seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'The rule'); bar.appendChild(seg);
    var RU = [['H', 'Same tonnes each year', 'Same tonnes'], ['B', 'Same boats each year', 'Same boats']].map(function(q){ var b = chip(seg, two(q[1], q[2]), function(){ setRule(q[0]); }); b.setAttribute('role', 'radio'); b.k = q[0]; return b; });
    seg.addEventListener('keydown', function(e){ if(!/^Arrow/.test(e.key)) return; e.preventDefault(); setRule(P.rule === 'H' ? 'B' : 'H'); RU[P.rule === 'H' ? 0 : 1].focus(); });
    var bBad = chip(bar, two('Bad year: 35% die', 'Bad year'), function(){ act('bad'); if(P.N <= B.low + 1e-6) return; P.loss += Math.log(1 - B.bad); P.cold = 1; if(K.reduced()){ kill(9); P.cold = 0; P.wait = true; sync(); tell(); aria(); paint(); } // motion off: the drop first, so a second bad year can follow; the round button goes on
       else { tell(); run(); } tour.did('bad'); T.event('ecology-tool-use', { tool: SLUG, what: 'bad-year' }); });
    var bNet = chip(bar, '<i aria-hidden="true"></i>' + two('Nets twice as good', 'Better nets'), function(){ act('nets'); P.nets = !P.nets; if(!P.nets) P.why = ''; go2(); T.event('ecology-tool-use', { tool: SLUG, what: 'nets' }); });
    bar.appendChild(el('span', 'hl-gap'));
    var PAUSE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h4v14H5zM11 3h4v14h-4z" fill="currentColor"/></svg>', PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5 17 10 5 17.500Z" fill="currentColor"/></svg>';
    var bPause = chip(bar, PAUSE, function(){ if(K.reduced()){ go2(); return; } P.pause = !P.pause; P.rest = 0; sync(); run(); }, 'hl-round');
    var bBack = chip(bar, '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.200 7.500A6.500 6.500 0 1 1 3.500 11.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M2.500 2.500V8.300H8.300Z" fill="currentColor"/></svg>', function(){ P = fresh(); sync(); tell(); aria(); run(); paint(); }, 'hl-round'); bBack.setAttribute('aria-label', 'Start over'); bBack.title = 'Start over';
    function knob(o){ o.key = 'eco-hl-c'; o.track = [0, 0, 1, 0]; o.chip = false; o.onEnd = function(){ if(K.reduced()) go2(); tour.did('c'); T.event('ecology-tool-use', { tool: SLUG, what: o.what }); }; return K.drag(layer, o); }
    var kH = knob({ what: 'catch', label: 'Catch', min: 0, max: B.Hmax, step: 5, value: 0, valuetext: function(v){ return v + ' tonnes every year'; }, onInput: function(v){ act(''); P.H = v; moved(); } });
    var kB = knob({ what: 'boats', label: 'Boats', min: 0, max: B.Bmax, step: 1, value: 0, valuetext: function(v){ return v + ' boats'; }, onInput: function(v){ act(''); P.b = v; moved(); } });
    function kN(){ return P.rule === 'H' ? kH : kB; }
    function act(w){ cue.hide(true); P.why = w; P.pause = false; P.rest = 0; }
    function moved(){ if(!K.reduced()) tell(); sync(true); aria(); paint(); run(); }
    function setRule(k){ if(k === P.rule){ return; } act(''); var t = landed(); if(k === 'B') P.b = clamp(Math.round(P.H / (B.q * (P.nets ? 2 : 1) * Math.max(P.N, 60))), 0, B.Bmax); else P.H = clamp(Math.round(t / 5) * 5, 0, B.Hmax); P.rule = k; go2(); tour.did('rule'); T.event('ecology-tool-use', { tool: SLUG, what: 'rule-' + k }); }
    function go2(){ P.wait = false; sync(); if(K.reduced()) skip(60); tell(); aria(); paint(); run(); } // motion off: the end at once, with the whole way on the strip
    function skip(d){ var n = 400; P.L.push([P.t, P.N]); for(var i = 0; i < n && !(st() === 'eq' && i > 40); i++) step(d / n); }
    function sync(keep){ var ex = !S.q; bar.hidden = !ex; RU.forEach(function(b){ var on = b.k === P.rule; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; }); bNet.hidden = P.rule === 'H'; bNet.setAttribute('aria-pressed', P.nets ? 'true' : 'false'); var gone = P.pause || P.wait; bPause.innerHTML = gone ? PLAY : PAUSE; bPause.setAttribute('aria-label', gone ? 'Go on' : 'Pause'); bPause.title = gone ? 'Go on' : 'Pause'; bPause.hidden = K.reduced() && !P.wait; kH.hide(!ex || P.rule !== 'H'); kB.hide(!ex || P.rule !== 'B'); if(!keep){ kH.value(P.H); kB.value(P.b); if(G && ex){ var tp = topOf(); if(tp !== G.top) layout(true); } } }

    /* ---- time. d in years */
    function kill(dt){ if(!P.loss) return; var d = Math.max(P.loss, Math.log(1 - B.bad) * dt / 0.8); P.N = Math.max(B.low, P.N * Math.exp(d)); P.loss -= d; if(P.loss > -1e-9) P.loss = 0; P.L.push([P.t, P.N]); }
    function step(d){
      P.N = Math.max(B.low, X.step(B, rule(), P.N, d)); var q = X.points(B, rule()); if(q.up != null && Math.abs(P.N - q.up) < 1.6) P.N = q.up; // the last tonne or so would take for ever
      P.t += d; P.L.push([P.t, P.N]); if(P.L.length > 1500){ var a = P.t - WIN * 1.1; P.L = P.L.filter(function(v){ return v[0] > a; }); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt;
      if(!S.q && !still && !P.pause){ if(P.loss) kill(dt); else { if(P.cold > 0) P.cold = Math.max(0, P.cold - dt / 1.3); P.rest = st() === 'eq' ? P.rest + dt : 0; if(P.rest < 3 && !P.cold) step(dt * PACE); } var q = st(); P.tell = (P.tell || 0) + dt; if(q !== P.st || P.rest < 3){ P.st = q; P.tell = 0; tell(); aria(); }  /* every frame while the bay moves, so the sentence never names a number the picture has left behind */ }
      if(S.q) S.q.t += dt; paint(); if(seen && !document.hidden && !still) raf = requestAnimationFrame(tick); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    A.onload(function(){ if(G) paint(); });

    /* ================================================================ layout */
    function topOf(){ return bar.offsetHeight + (G && G.nar ? 12 : 20); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (S.q.card ? ph ? 540 : 470 : ph ? 340 : 420) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? clamp(Math.round(vh - Math.min(top, vh * 0.4) - 88), 660, 740) : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 660, 800)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !P) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = S.q, stack = W < 780 && !(H < 440 && W >= 640), g = { W: W, H: H, nar: stack, small: W < 480 }; stage.classList.toggle('is-nar', W < 900); G = g; bg = null; g.top = q ? 0 : topOf();
      if(q && q.p.type === 'rule') g.box = stack ? [[0, 0, W, H / 2], [0, H / 2, W, H / 2]] : [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]];
      else if(q && !q.card) g.box = [[0, 0, W, H]];
      else if(stack){ var hh = q ? Math.round(H * 0.46) : Math.round((H - g.top) * 0.53) + g.top; g.box = [[0, 0, W, hh]]; g.card = [6, hh + 5, W - 12, H - hh - 11]; }
      else { var xi = Math.round(W * (q ? 0.47 : 0.56)); g.box = [[0, 0, xi, H]]; g.card = [xi + 12, g.top + (q ? 12 : 0), W - xi - 24, H - g.top - (q ? 24 : 12)]; }
      g.pic = g.box.map(geo); place(); paint();
    }
    // one bay: yw the waterline, yb the sea floor, xn the end of the eelgrass, xq the quay
    function geo(b, i){ var x = b[0], y = b[1], w = b[2], h = b[3], sm = w < 520 || h < 330, bh = sm ? h < 260 ? 44 : 50 : 66, o = { i: i, x: x, y: y, w: w, h: h, sm: sm, bh: bh, foot: y + h - bh - (sm ? 6 : 14) }; o.yw = y + (S.q ? h * (sm ? 0.3 : 0.27) : G.top + (sm ? h - G.top < 300 ? 78 : 88 : clamp((h - G.top) * 0.3, 128, 190))); o.yb = o.foot - (sm ? 5 : 12); o.xn = x + w * 0.2; o.xq = x + w * 0.79; o.f = sm ? 20 : 10; return o; }
    function place(){ if(!G) return; var o = G.pic[0]; if(!S.q){ var y = G.top + (o.sm ? 40 : 54), x0 = o.sm ? 26 : 36, x1 = Math.min(o.x + o.w * 0.62, x0 + 380); kH.place([x0, y, x1, y]); kB.place([x0, y, x1, y]); G.lab = [o.sm ? 8 : 16, G.top + (o.sm ? 9 : 13)]; } if(cue.active()) cue.place(); }

    /* ================================================================ painting: the bay */
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function cloud(c, x, y, w, al){ c.fillStyle = 'rgba(255,255,255,' + al + ')'; [[0, 0, 0.2], [0.18, -0.1, 0.24], [0.42, -0.13, 0.27], [0.66, -0.05, 0.22], [0.82, 0.02, 0.15]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.62, 0, 0, 7); c.fill(); }); }
    function ridge(c, o, y, a, col, sd, x1){ c.fillStyle = col; c.beginPath(); c.moveTo(o.x, y + 40); for(var i = 0; i <= o.w * x1; i += 6){ var u = i / (o.w * x1); c.lineTo(o.x + i, y - a * (0.35 + 0.65 * Math.abs(Math.sin(u * 5 + sd))) * (0.7 + 0.3 * Math.sin(u * 17 + sd * 3)) * Math.min(1, (1 - u) * 4)); } c.lineTo(o.x + o.w * x1, y + 40); c.closePath(); c.fill(); }
    function back(){ return canvas(G.W, G.H, function(c){
      G.pic.forEach(function(o){ c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); var i, k = o.sm ? 0.55 : 1, x, y;
        c.fillStyle = lg(c, 0, o.y, 0, o.yw, ['#7FC0E8', '#BFE1F0', '#FBEFD9']); c.fillRect(o.x, o.y, o.w, o.yw - o.y + 2); oval(c, o.x + o.w * 0.68, o.yw - 42 * k, 40 * k, 40 * k, 'rgba(255,244,206,.55)'); oval(c, o.x + o.w * 0.68, o.yw - 42 * k, 20 * k, 20 * k, '#FFF6D2');
        ridge(c, o, o.yw + 2, 62 * k, '#A9C6CF', 0.4, 0.62); ridge(c, o, o.yw + 2, 38 * k, '#7FAE92', 1.7, 0.46); ridge(c, o, o.yw + 2, 20 * k, '#5E9468', 2.9, 0.3);
        x = o.x + o.w * 0.255; y = o.yw - 9 * k; c.beginPath(); c.moveTo(x - 7 * k, y + 8 * k); c.lineTo(x - 4.500 * k, y - 38 * k); c.lineTo(x + 4.500 * k, y - 38 * k); c.lineTo(x + 7 * k, y + 8 * k); c.closePath(); c.fillStyle = '#FBFAF4'; c.fill(); c.fillStyle = '#CF4B3A'; c.fillRect(x - 5.200 * k, y - 27 * k, 10.400 * k, 8 * k); c.fillRect(x - 6.200 * k, y - 9 * k, 12.400 * k, 8 * k); c.fillRect(x - 5 * k, y - 46 * k, 10 * k, 8 * k); c.fillStyle = '#FFE58A'; c.fillRect(x - 3 * k, y - 44 * k, 6 * k, 5 * k);
        c.fillStyle = lg(c, 0, o.yw, 0, o.yb, ['#69BBD4', '#2F87AE', '#17557E', '#113F63']); c.fillRect(o.x, o.yw, o.w, o.y + o.h - o.yw);
        // far reef, then the sandy floor with stones
        c.fillStyle = 'rgba(12,54,84,.45)'; c.beginPath(); c.moveTo(o.x, o.yb + 6); for(i = 0; i <= 24; i++) c.lineTo(o.x + o.w * i / 24, o.yb - (o.yb - o.yw) * (0.1 + 0.12 * Math.abs(Math.sin(i * 0.7 + 1)) + 0.04 * rnd(i, 3))); c.lineTo(o.x + o.w, o.yb + 6); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(o.x, o.yb - 12 * k); for(i = 0; i <= 30; i++) c.lineTo(o.x + o.w * i / 30, o.yb - 5 * k + Math.sin(i * 0.8) * 4 * k - (i < 7 ? (7 - i) * 2.4 * k : 0)); c.lineTo(o.x + o.w, o.y + o.h); c.lineTo(o.x, o.y + o.h); c.closePath(); c.fillStyle = lg(c, 0, o.yb - 20, 0, o.y + o.h, ['#DCC898', '#B99E6A', '#8C744A']); c.fill();
        for(i = 0; i < o.w / 5; i++) oval(c, o.x + rnd(i, 11) * o.w, o.yb + rnd(i, 12) * (o.y + o.h - o.yb), 1 + rnd(i, 13) * 2 * k, 0.8 + rnd(i, 14) * k, i % 2 ? 'rgba(255,246,214,.6)' : 'rgba(96,72,36,.4)');
        for(i = 0; i < 12; i++){ x = o.x + o.w * (0.24 + rnd(i, 15) * 0.52); y = o.yb - 1 * k; var q = (6 + rnd(i, 16) * 13) * k; oval(c, x, y + q * 0.2, q * 1.1, q * 0.4, 'rgba(60,48,28,.4)'); oval(c, x, y - q * 0.18, q, q * 0.62, ['#7E8A8C', '#6B7779', '#949E9B'][i % 3]); oval(c, x - q * 0.25, y - q * 0.42, q * 0.45, q * 0.18, 'rgba(255,255,255,.3)'); }
        quay(c, o, k); c.restore(); });
      if(G.card){ var o = G.pic[0]; if(G.nar){ c.fillStyle = '#D5E4E6'; c.fillRect(0, o.h, G.W, G.H); } else { c.fillStyle = lg(c, 0, 0, 0, G.H, ['#9CCFEA', '#BFE1F0', '#2F87AE', '#17557E']); c.fillRect(o.w, 0, G.W, G.H); } } }); }
    function quay(c, o, k){ // a stone pier in section, with a shed behind the crates
      var x = o.xq, top = o.yw - 13 * k, r = o.x + o.w, i, j; o.qt = top; c.fillStyle = '#6E6A60'; c.fillRect(x, top, r - x, o.y + o.h - top); var bh = 17 * k; for(j = 0; top + j * bh < o.y + o.h; j++) for(i = -1; i * 34 * k < r - x; i++){ var a = Math.max(x, x + i * 34 * k + (j % 2) * 17 * k), z = Math.min(r, x + (i + 1) * 34 * k + (j % 2) * 17 * k); if(z - a < 3) continue; rr(c, a + 1, top + j * bh + 1, z - a - 2, bh - 2, 3 * k); var d = clamp((top + j * bh - o.yw) / (o.yb - o.yw), 0, 1); c.fillStyle = ['#B4AEA0', '#A29B8C', '#C0BAAD', '#979081'][Math.floor(rnd(i * 7 + j, 21) * 4)]; c.fill(); if(d > 0){ c.fillStyle = 'rgba(18,72,106,' + (0.3 + d * 0.35).toFixed(2) + ')'; c.fill(); } }
      for(i = 0; i < 9; i++) oval(c, x + 2 + rnd(i, 23) * 6 * k, o.yw + (6 + i * 9) * k, 4 * k, 5 * k, i % 2 ? 'rgba(74,120,60,.8)' : 'rgba(110,150,74,.7)'); rr(c, x - 4 * k, top - 5 * k, r - x + 8, 7 * k, 2); c.fillStyle = '#8A6A44'; c.fill(); c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#4A3B2A'; rr(c, x + 1 * k, top - 14 * k, 5 * k, 10 * k, 1.500); c.fill(); rr(c, x - 0.500 * k, top - 16 * k, 8 * k, 4 * k, 1.500); c.fill(); }
    function crates(c, o, t){ // one crate is 10 tonnes a year (20 in a small picture); the last one is as full as it should be
      var n = t / o.f, w0 = o.x + o.w - o.xq - (o.sm ? 9 : 22), cols = o.sm ? 5 : 6, cw = w0 / cols, ch = cw * 0.62, k = o.sm ? 0.55 : 1, base = o.qt - 5 * k, x0 = o.xq + (o.sm ? 6 : 13), max = cols * Math.max(2, Math.floor((base - (S.q ? o.y + 30 : G.top + (o.sm ? 26 : 40))) / ch)), m = Math.min(Math.ceil(n - 0.02), max);
      for(var i = 0; i < m; i++){ var a = i === m - 1 && n < max ? clamp(n - i, 0.15, 1) : 1, col = i % cols, row = Math.floor(i / cols), x = x0 + col * cw + 0.5, y = base - (row + 1) * ch, w = cw - 1.4, h = ch - 1.2; c.globalAlpha = a < 1 ? 0.35 + 0.65 * a : 1; for(var j = 0; j < 3; j++) oval(c, x + w * (0.22 + j * 0.28), y + h * 0.1, w * 0.17, h * 0.2, ['#B7C9D2', '#DDE7EB', '#9DB4C0'][j], -0.3); rr(c, x, y + h * 0.14, w, h * 0.86, 1.6); c.fillStyle = '#E07A2E'; c.fill(); c.strokeStyle = '#8A3B08'; c.lineWidth = o.sm ? 0.8 : 1.2; c.stroke(); c.fillStyle = 'rgba(110,44,4,.45)'; c.fillRect(x + w * 0.12, y + h * 0.42, w * 0.76, Math.max(1, h * 0.12)); c.fillRect(x + w * 0.12, y + h * 0.68, w * 0.76, Math.max(1, h * 0.12)); c.globalAlpha = 1; }
      return m; }
    function fishAt(c, kind, x, y, w, dir, t, i, al, sq){ var ph = K.reduced() ? 1 : Math.floor((t * 0.6 + rnd(i, 71)) * 8) % 8, q = A.sprite(kind, w, dpr, ph, i); c.save(); c.globalAlpha = al == null ? 1 : al; c.translate(x, y); c.scale((dir > 0 ? -1 : 1) * (sq || 1), 1); c.drawImage(q.v, -q.x, -q.y + w * 0.16, q.w, q.h); c.restore(); }
    function shoal(c, o, n, z, kind){ // n / z fish on turning rings, the far side smaller and paler. The number drawn is the number the signs give
      var m = n / z, L = [], k = Math.ceil(m - 1e-6), t = K.reduced() ? 0 : now0, d = o.yb - o.yw, cxx = (o.xn + o.xq) / 2 + o.w * 0.015, R = (o.xq - o.xn) * 0.45, top = o.yw + d * 0.2, bot = o.yb - d * 0.12, fw = clamp(Math.sqrt((o.xq - o.xn) * d / 90) * (o.sm ? 1.02 : 1.3), 13, 58) * (z > 11 && o.sm ? 1.25 : 1);
      for(var i = 0; i < k; i++){ var u = rnd(i, 61), v = rnd(i, 62), a = rnd(i, 63) * 2 * PI + t * (0.2 + 0.05 * v), r = R * (0.45 + 0.58 * Math.sqrt(u)), sn = Math.sin(a), wob = Math.sin(t * 0.6 + i) * d * 0.012, y = mix(top, bot, (v + i * 0.618) % 1) + sn * d * 0.055 + wob; L.push({ x: cxx + Math.cos(a) * r, y: y, s: sn, sq: Math.max(0.3, Math.abs(sn)), dir: sn > 0 ? -1 : 1, i: i, a: clamp(m - i, 0, 1) }); }
      L.sort(function(p, q){ return p.s - q.s; }); L.forEach(function(q){ fishAt(c, kind, q.x, q.y, fw * (0.82 + 0.18 * q.s) * (0.4 + 0.6 * q.a), q.dir, t, q.i, (0.8 + 0.2 * q.s) * (0.3 + 0.7 * q.a), q.sq); }); return fw; }
    function nursery(c, o, g, kind){ // eelgrass, and one young fish for each 10 tonnes that the stock adds in a year
      var t = K.reduced() ? 0 : now0, k = o.sm ? 0.55 : 1, d = o.yb - o.yw, i, n = g / o.f, w = o.xn - o.x; for(i = 0; i < 26; i++){ var x = o.x + (i + rnd(i, 81)) / 26 * w * 0.98, H = d * (0.3 + 0.3 * rnd(i, 82)) * (i > 21 ? 0.6 : 1), b = Math.sin(t * 0.9 + i * 0.6) * 9 * k; c.beginPath(); c.moveTo(x - 2.600 * k, o.yb + 2); c.quadraticCurveTo(x + b * 0.2, o.yb - H * 0.6, x + b, o.yb - H); c.quadraticCurveTo(x + b * 0.3 + 4 * k, o.yb - H * 0.5, x + 3 * k, o.yb + 2); c.closePath(); c.fillStyle = ['#3E8A4C', '#5AA458', '#2F7544', '#7CB95E'][i % 4]; c.fill(); }
      for(i = 0; i < Math.ceil(n - 0.02); i++){ var a = clamp(n - i, 0.2, 1), u = Math.sin(t * (0.5 + 0.3 * rnd(i, 84)) + i * 2), x2 = o.x + w * (0.5 + 0.36 * u), y = o.yb - d * (0.08 + 0.5 * ((i * 0.618 + 0.1) % 1)); var fw = (o.sm ? 13 : 23) * a; c.globalAlpha = 1; oval(c, x2, y - fw * 0.02, fw * 0.62, fw * 0.36, 'rgba(255,255,255,.28)'); fishAt(c, kind, x2, y, fw, Math.cos(t * (0.5 + 0.3 * rnd(i, 84)) + i * 2) > 0 ? 1 : -1, t * 2, i, 1, 1); } }
    function trawler(c, x, y, w, seed, nets, haul, kind, rich){ // the net goes down, fills and comes up
      var t = K.reduced() ? 0.7 : now0, bob = Math.sin(t * 1.3 + seed) * w * 0.018, tilt = Math.sin(t * 0.9 + seed) * 0.02, u = w / 100, cy = (t * 0.16 + seed * 0.37) % 1, dep = haul * (cy < 0.35 ? ease(cy / 0.35) : cy < 0.75 ? 1 : 1 - ease((cy - 0.75) / 0.25)), full = cy < 0.2 ? 0 : cy < 0.75 ? (cy - 0.2) / 0.55 : 1, nx = x + 58 * u + dep * 0.16, ny = y + 12 * u + dep; if(dep > 8){ c.strokeStyle = 'rgba(240,240,230,.7)'; c.lineWidth = Math.max(0.8, 1.400 * u); c.beginPath(); c.moveTo(x + 41 * u, y - 30 * u + bob); c.lineTo(nx - 16 * u, ny); c.stroke(); }
      var nw = (nets ? 1.45 : 1) * 26 * u, nh = nw * 0.62; if(dep > 8){ c.save(); c.beginPath(); c.moveTo(nx - 16 * u, ny - nh * 0.7); c.quadraticCurveTo(nx + nw * 0.5, ny - nh * 0.8, nx + nw, ny); c.quadraticCurveTo(nx + nw * 0.5, ny + nh * 0.8, nx - 16 * u, ny + nh * 0.7); c.closePath(); c.fillStyle = 'rgba(255,236,196,.2)'; c.fill(); c.clip(); for(var j = 0; j < 4 * full * rich - 0.3; j++) fishAt(c, kind, nx - 4 * u + j * nw * 0.2, ny + (j % 2 ? 1 : -1) * nh * 0.22, 20 * u, -1, t, j, 1, 1); c.strokeStyle = 'rgba(255,244,214,.75)'; c.lineWidth = Math.max(0.6, u); for(j = -8; j < 12; j++){ c.beginPath(); c.moveTo(nx - 20 * u + j * 6 * u, ny - nh); c.lineTo(nx - 20 * u + (j + 5) * 6 * u, ny + nh); c.moveTo(nx - 20 * u + (j + 5) * 6 * u, ny - nh); c.lineTo(nx - 20 * u + j * 6 * u, ny + nh); c.stroke(); } c.restore(); }
      c.save(); c.translate(x, y + bob); c.rotate(tilt); c.scale(u, u); c.strokeStyle = '#3C4A52'; c.lineWidth = 2.600; c.beginPath(); c.moveTo(4, -18); c.lineTo(4, -62); c.moveTo(4, -58); c.lineTo(-34, -18); c.moveTo(34, -14); c.lineTo(41, -40); c.lineTo(41, -30); c.stroke(); rr(c, -22, -41, 27, 27, 3); c.fillStyle = '#FBFAF4'; c.fill(); c.strokeStyle = '#5A666C'; c.lineWidth = 1.500; c.stroke(); c.fillStyle = '#4D87A8'; rr(c, -18, -36, 8, 9, 1.500); c.fill(); rr(c, -7, -36, 8, 9, 1.500); c.fill(); c.fillStyle = '#CF4B3A'; c.fillRect(-24, -44, 31, 4);
      c.beginPath(); c.moveTo(-50, -22); c.quadraticCurveTo(-30, -14, 40, -16); c.lineTo(46, -18); c.lineTo(41, 6); c.quadraticCurveTo(0, 13, -34, 7); c.quadraticCurveTo(-46, -4, -50, -22); c.closePath(); c.fillStyle = lg(c, 0, -20, 0, 9, ['#2C6E8F', '#1D4E68', '#7A2C1A']); c.fill(); c.strokeStyle = '#12303F'; c.lineWidth = 1.600; c.stroke(); c.beginPath(); c.moveTo(-49, -17); c.quadraticCurveTo(-28, -9, 44, -12); c.strokeStyle = '#F2EBD8'; c.lineWidth = 2.400; c.stroke(); c.restore(); }
    function fleet(c, o, e, nets, kind, h){ // e: the effort as a number of boats; 4 boats for each one drawn, at most 6
      var n = Math.min(6, Math.ceil(e / 4 - 0.01)), w = o.sm ? 38 : clamp(o.w * 0.125, 60, 96), a = o.x + o.w * 0.15, z = o.xq - w * 1.35; for(var i = 0; i < n; i++){ var at0 = n === 1 ? 0.5 : i / (n - 1), t = K.reduced() ? 0 : now0; trawler(c, mix(a, z, at0) + Math.sin(t * 0.17 + i * 1.7) * (o.sm ? 5 : 12), o.yw + (o.sm ? 1 : 2), w, i, nets, (o.yb - o.yw) * (0.36 + 0.12 * (i % 3)), kind, clamp(h / e / 12, 0, 1)); } }
    function water(c, o){ // light from above and the moving surface, over whatever swims
      var t = K.reduced() ? 0 : now0, d = o.yb - o.yw, i, x; c.save(); c.beginPath(); c.rect(o.x, o.yw, o.xq - o.x, d); c.clip(); for(i = 0; i < 6; i++){ x = o.x + o.w * (0.06 + i * 0.15) + Math.sin(t * 0.25 + i * 2) * 14; c.fillStyle = lg(c, 0, o.yw, 0, o.yb, ['rgba(255,255,255,.16)', 'rgba(255,255,255,0)']); c.beginPath(); c.moveTo(x, o.yw); c.lineTo(x + o.w * 0.045, o.yw); c.lineTo(x - o.w * 0.02, o.yb); c.lineTo(x - o.w * 0.1, o.yb); c.fill(); } c.restore();
      c.save(); c.beginPath(); c.rect(o.x, o.yw - 20, o.xq - o.x - 1, 60); c.clip(); c.beginPath(); c.moveTo(o.x, o.yw + (o.sm ? 7 : 12)); for(x = o.x; x <= o.xq + 8; x += 8) c.lineTo(x, o.yw + Math.sin(x / 19 + t * 1.5) * (o.sm ? 1.3 : 2.2) + Math.sin(x / 47 - t) * (o.sm ? 1 : 1.8)); c.lineTo(o.xq + 8, o.yw + (o.sm ? 7 : 12)); c.closePath(); c.fillStyle = 'rgba(130,206,226,.55)'; c.fill(); c.beginPath(); for(x = o.x; x <= o.xq + 8; x += 8) c.lineTo(x, o.yw + Math.sin(x / 19 + t * 1.5) * (o.sm ? 1.3 : 2.2) + Math.sin(x / 47 - t) * (o.sm ? 1 : 1.8)); c.strokeStyle = 'rgba(240,252,255,.95)'; c.lineWidth = o.sm ? 1.6 : 2.6; c.stroke(); c.restore(); }
    function gulls(c, o){ var t = K.reduced() ? 0 : now0; for(var i = 0; i < 3; i++){ var x = o.x + o.w * (0.42 + 0.2 * Math.sin(t * 0.11 + i * 2.1)) + i * 20, y = o.yw - (o.sm ? 34 : 88) - i * (o.sm ? 5 : 13) + Math.sin(t * 0.5 + i) * 4, w = (o.sm ? 6 : 12), f = Math.sin(t * 3 + i * 2) * w * 0.3; c.strokeStyle = '#4A5B68'; c.lineWidth = o.sm ? 1.3 : 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w, y - w * 0.3 + f); c.quadraticCurveTo(x - w * 0.4, y - w * 0.6, x, y); c.quadraticCurveTo(x + w * 0.4, y - w * 0.6, x + w, y - w * 0.3 + f); c.stroke(); } }
    function frost(c, o, k, kind){ // a cold year: snow above, a cold tongue of water, dead fish that sink
      if(k <= 0) return; var t = now0, i, a = Math.min(1, k * 1.6), d = o.yb - o.yw; c.fillStyle = 'rgba(196,216,232,' + (0.5 * a).toFixed(3) + ')'; c.fillRect(o.x, o.y, o.w, o.yw - o.y); c.fillStyle = 'rgba(206,232,250,' + (0.34 * a).toFixed(3) + ')'; c.fillRect(o.x, o.yw, o.xq - o.x, d); c.fillStyle = 'rgba(255,255,255,' + (0.95 * a).toFixed(3) + ')'; for(i = 0; i < (o.sm ? 40 : 90); i++){ var u = (t * (0.35 + 0.2 * rnd(i, 91)) + rnd(i, 92)) % 1; oval(c, o.x + rnd(i, 93) * o.w + Math.sin(t + i) * 6, mix(o.y, o.yw, u), o.sm ? 1.4 : 2.4, o.sm ? 1.4 : 2.4, c.fillStyle); }
      for(i = 0; i < (o.sm ? 9 : 16); i++){ u = clamp((1 - k) * 1.1 + rnd(i, 94) * 0.25, 0, 1); var w = o.sm ? 17 : 34; c.save(); c.translate(o.xn + (o.xq - o.xn) * (0.1 + 0.8 * rnd(i, 95)), o.yw + d * mix(0.3 + 0.3 * rnd(i, 96), 0.95, u)); c.scale(1, -1); c.filter = 'grayscale(.8) brightness(1.25)'; fishAt(c, kind, 0, 0, w, i % 2 ? 1 : -1, 0, i, a * 0.95, 1); c.restore(); } }
    function bay(c, o, z){ // z: N in tonnes, u tonnes a fish, g added, h landed, e effort, nets, cold, kind
      c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); var t = K.reduced() ? 0 : now0; for(var i = 0; i < 3; i++) cloud(c, o.x + ((i * 0.37 + t * 0.004) % 1.2 - 0.12) * o.w, (S.q ? o.y : o.y + G.top) + (o.yw - o.y - (S.q ? 0 : G.top)) * (0.34 + 0.16 * (i % 2)), Math.min(110, o.w * 0.2), 0.75); if(z.cold < 0.05) gulls(c, o); fleet(c, o, z.e, z.nets, z.kind, z.h); nursery(c, o, z.g, z.kind); shoal(c, o, z.N, z.u, z.kind); water(c, o); crates(c, o, z.h); frost(c, o, z.cold, z.kind); c.restore(); }

    /* ================================================================ painting: words and signs */
    function text(c, t, x, y, p, col, al, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function wide(c, t, p, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; return c.measureText(t).width; } function fit(c, t, p, w){ var m = wide(c, t, p); return m > w ? Math.max(9, p * w / m) : p; }
    function pill(c, t, x, y, p, back0, col, ln, al){ var w = wide(c, t, p) + p * 1.2, h = p * 1.75; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = back0; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.6, p, col, 'center'); return [x - w / 2, y - h / 2, w, h]; }
    function sign(c, x, y, w, h, title, value, col, sub, sc){ rr(c, x, y, w, h, 11); c.fillStyle = CREAM; c.fill(); c.lineWidth = 2.5; c.strokeStyle = col; c.stroke(); var big = h > 60, lo = h < 48 ? 1 : 0, m = x + w / 2, k = w - 12; text(c, title, m, y + (big ? 15 : 12 - lo * 1.5), fit(c, title, big ? 13.500 : 11.5, k), INK, 'center'); text(c, value, m, y + (sub ? big ? 36 : 27 - lo * 3 : big ? 41 : 32 - lo * 2), fit(c, value, big ? 19 : 15, k), col, 'center'); if(sub) text(c, sub, m, y + (big ? 55 : 40 - lo * 4), fit(c, sub, big ? 13 : 11.5 - lo, k), sc || INK, 'center'); }
    function signs(c, o, a){ var g = o.sm ? 5 : 12, W0 = o.w - (S.q && !G.nar && !G.card && o.x + o.w > G.W - 2 ? 44 : 0), w = (W0 - g * 4) / 3, w2 = w * 1.12, w1 = (W0 - g * 4 - w2) / 2; [[g, w1, IN], [g * 2 + w1, w2, POOL], [g * 3 + w1 + w2, w1, OUT]].forEach(function(q, i){ var v = a[i]; sign(c, o.x + q[0], o.foot + (o.sm ? 1 : 4), q[1], o.bh, v[0], v[1], q[2], v[2], v[3]); }); }
    var WD = { up: ['▲ growing', IN], dn: ['▼ shrinking', OUT], eq: ['steady', INK], low: ['almost gone', OUT] };

    /* ---- the two graphs */
    function tick0(m, n){ var r = m / n, p = Math.pow(10, Math.floor(Math.log10(r))), q = r / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
    function panel(c, r, o){ // r [x, y, w, h]. o: title, tc, hi, x0, x1, xt (a word for the axis), nox
      var sm = G.small; rr(c, r[0], r[1], r[2], r[3], 14); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(43,59,68,.5)'; c.stroke(); var X0 = r[0] + (sm ? o.hi >= 10000 ? 50 : 42 : o.hi >= 10000 ? 66 : 56), X1 = r[0] + r[2] - (sm ? 14 : 22), Y0 = r[1] + (sm ? 27 : 38), Y1 = r[1] + r[3] - (sm ? 22 : 30), px = function(v){ return mix(X0, X1, (v - o.x0) / (o.x1 - o.x0)); }, py = function(v){ return mix(Y1, Y0, v / o.hi); }, v, d = tick0(o.hi, Y1 - Y0 > 130 ? 4 : 2.5), p = sm ? 11 : 12.5;
      text(c, o.title, r[0] + 12, r[1] + (sm ? 13 : 18), fit(c, o.title, sm ? 12 : 14, r[2] - 24), INK); for(v = 0; v <= o.hi + 1e-9; v += d){ if(v){ c.strokeStyle = 'rgba(43,59,68,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, py(v)); c.lineTo(X1, py(v)); c.stroke(); } text(c, X.num(v), X0 - 6, py(v), p, '#46545C', 'right', 800); }
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y0 - 4); c.lineTo(X0, Y1); c.lineTo(X1, Y1); c.stroke(); d = tick0(o.x1 - o.x0, sm ? 4 : 6); var xt = o.xt || '', w0 = wide(c, xt, p) + 24; for(v = Math.ceil(o.x0 / d - 1e-9) * d; v <= o.x1 + 1e-9; v += d) if(v >= 0 && (px(v) < X1 - w0 - 14 || !xt)) text(c, X.num(Math.round(v)), px(v), Y1 + (sm ? 11 : 15), p, '#46545C', 'center', 800); if(xt) text(c, xt, X1 - (o.xt === 'years' ? 0 : 12), Y1 + (sm ? 11 : 15), p, '#46545C', 'right', 800);
      return { px: px, py: py, X0: X0, X1: X1, Y0: Y0, Y1: Y1, hi: o.hi }; }
    function clip(c, b){ c.save(); c.beginPath(); c.rect(b.X0, b.Y0 - 6, b.X1 - b.X0 + 8, b.Y1 - b.Y0 + 7); c.clip(); }
    function dot(c, x, y, r, col, open){ c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = open ? '#FFFDF6' : col; c.fill(); c.lineWidth = open ? 3 : 2; c.strokeStyle = open ? col : '#fff'; c.stroke(); }
    // o: p, s, N (the stock now, or null), u: how much of the line is drawn, pts: name the points, line: false hides it, peak: mark the top
    function hump(c, r, o){
      var p = o.p, sm = G.small, hi = o.hi, b = panel(c, r, { title: o.title || 'Tonnes a year, for each size of the stock', hi: hi, x0: 0, x1: p.K, xt: sm ? 'stock, t' : 'size of the stock, t' }), i, L = [], w = sm ? 3.2 : 4.4; for(i = 0; i <= 60; i++) L.push([p.K * i / 60, X.grow(p, p.K * i / 60)]);
      clip(c, b); c.beginPath(); L.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[1])); }); c.closePath(); c.fillStyle = 'rgba(21,96,189,.12)'; c.fill(); c.beginPath(); L.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[1])); }); c.strokeStyle = IN; c.lineWidth = w; c.lineJoin = 'round'; c.stroke();
      var s0 = o.s, f = function(N){ return s0.H != null ? s0.H : s0.E * N; }; if(s0 && o.line !== false){ var u = o.u == null ? 1 : o.u; c.beginPath(); c.moveTo(b.X0, b.py(f(0))); c.lineTo(b.px(p.K * u), b.py(f(p.K * u))); c.strokeStyle = OUT; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } c.restore();
      var fs = sm ? 12 : 14; if(o.names !== false){ var pk = X.msy(p), near = s0 && o.line !== false && Math.abs(f(p.K / 2) - pk) < hi * 0.13; if(o.peak) pill(c, 'most: ' + X.num(M.round(pk, 1)) + ' t at ' + X.num(p.K / 2) + ' t', b.px(p.K / 2), b.py(pk) - (sm ? 11 : 15), fs, '#fff', IN, IN); else if(!near) text(c, 'most: ' + X.num(M.round(pk, 1)), b.px(p.K / 2), b.py(pk) - (sm ? 9 : 13), fs, IN, 'center'); pill(c, 'added', b.px(p.K / 2), b.Y1 - (sm ? 14 : 22), fs, IN, '#fff'); }
      if(o.N != null){ var x = b.px(o.N), g = X.grow(p, o.N), h = s0 && o.line !== false ? o.h != null ? o.h : f(o.N) : null, yg = b.py(g), yh = h == null ? null : Math.max(b.Y0 - 4, b.py(h)); c.setLineDash([3, 5]); c.strokeStyle = 'rgba(10,110,100,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, b.Y1); c.lineTo(x, b.Y0 - 4); c.stroke(); c.setLineDash([]);
        if(yh != null && Math.abs(yh - yg) > 3){ c.strokeStyle = g > h ? 'rgba(21,96,189,.55)' : 'rgba(194,74,0,.55)'; c.lineWidth = sm ? 7 : 10; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, yg); c.lineTo(x, yh); c.stroke(); } if(yh != null) dot(c, x, yh, sm ? 5 : 7, OUT); dot(c, x, yg, sm ? 5 : 7, IN); c.beginPath(); c.moveTo(x, b.Y1 - 1); c.lineTo(x - 7, b.Y1 + 9); c.lineTo(x + 7, b.Y1 + 9); c.closePath(); c.fillStyle = POOL; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); }
      if(o.pts && s0){ var q = X.points(p, s0), y = function(N){ return b.py(f(N)); }, off = sm ? 15 : 20; if(q.up != null && (q.tip == null || q.up - q.tip > p.K * 0.02)){ if(q.tip != null){ dot(c, b.px(q.tip), y(q.tip), sm ? 6 : 8, OUT, true); pill(c, 'tips at ' + X.num(M.round(q.tip, 0)), Math.max(b.px(q.tip) - 4, b.X0 + 8 + wide(c, 'tips at ' + X.num(M.round(q.tip, 0)), fs) + fs * 1.2), y(q.tip) - off, fs, '#fff', OUT, OUT, 'right'); }
          if(q.up < p.K * 0.995){ dot(c, b.px(q.up), y(q.up), sm ? 6 : 8, INK); pill(c, 'settles at ' + X.num(M.round(q.up, 0)), Math.min(b.px(q.up) + (q.tip == null ? 10 : 4), b.X1 + 8 - wide(c, 'settles at ' + X.num(M.round(q.up, 0)), fs) - fs * 1.2), q.tip == null ? Math.min(b.Y1 - (sm ? 30 : 48), y(q.up) + off) : Math.max(b.Y0 + 4, y(q.up) - off), fs, '#fff', INK, INK, 'left'); } } }
      if(s0 && o.line !== false && f(p.K) > 0 && !o.peak){ var xe = s0.H != null ? p.K : Math.min(p.K, hi * 0.92 / s0.E), end = xe === p.K; pill(c, 'landed', end ? b.X1 - 2 : b.px(xe) - (sm ? 10 : 14), s0.H != null ? b.py(s0.H) + (b.py(s0.H) > b.Y1 - 26 ? -(sm ? 12 : 16) : sm ? 13 : 17) : b.py(f(xe)) + (end ? (f(p.K) > hi * 0.55 ? 1 : -1) * (sm ? 15 : 20) : 0), fs, OUT, '#fff', null, 'right'); }
      return b; }
    function strip(c, r, L, o){ // the stock over the years. o: K, x0, x1, tip, title
      var sm = G.small, b = panel(c, r, { title: o.title || 'The stock over the years, t', hi: o.K * 1.05, x0: o.x0, x1: o.x1, xt: 'years' }), D = L.filter(function(q, i){ return q[0] >= o.x0 - 1e-9 || L[i + 1] && L[i + 1][0] >= o.x0; }), n = D[D.length - 1]; clip(c, b); c.beginPath(); c.moveTo(b.px(D[0][0]), b.Y1); D.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[1])); }); c.lineTo(b.px(n[0]), b.Y1); c.closePath(); c.fillStyle = 'rgba(10,110,100,.18)'; c.fill(); c.beginPath(); D.forEach(function(q){ c.lineTo(b.px(q[0]), b.py(q[1])); }); c.strokeStyle = POOL; c.lineWidth = sm ? 3.2 : 4.4; c.lineJoin = 'round'; c.stroke();
      if(o.tip != null){ c.setLineDash([7, 6]); c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(b.X0, b.py(o.tip)); c.lineTo(b.X1, b.py(o.tip)); c.stroke(); c.setLineDash([]); } c.restore(); dot(c, b.px(n[0]), b.py(n[1]), sm ? 5 : 7, POOL); if(o.tip != null && o.tip > o.K * 0.04){ var y = b.py(o.tip) + (sm ? 11 : 15); if(y > b.Y1 - 8) y = b.py(o.tip) - (sm ? 11 : 15); text(c, 'tipping point', b.X1 - 4, y, sm ? 11 : 13, OUT, 'right'); } return b; }

    function paint(){
      if(!G || !P) return; var c = cx, q = S.q; if(!bg) bg = back(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(q){ problem(c, q); return; }
      var o = G.pic[0], r = rule(), g = added(), h = landed(), q2 = st(), quota = P.rule === 'H', e = quota ? P.H ? Math.max(1, Math.min(B.Bmax, P.H / (B.q * P.N))) : 0 : P.b; if(quota && q2 === 'low') e = B.Bmax;
      bay(c, o, { N: P.N, u: o.f, g: g, h: h, e: e, nets: !quota && P.nets, cold: P.cold, kind: 'cod' }); var w = P.sh || [P.N, g, h, q2]; signs(c, o, [[o.sm ? 'Added a year' : 'The stock adds, a year', Math.round(w[3] === 'eq' ? w[2] : w[1]) + ' t'], [o.sm ? 'In the bay' : 'Fish in the bay', Math.round(w[0]) + ' t', WD[w[3]][0], WD[w[3]][1]], [o.sm ? 'Landed a year' : 'Landed, a year', Math.round(w[2]) + ' t']]);
      pill(c, quota ? 'Catch: ' + P.H + ' t' + (o.sm ? ' a year' : ' every year') : P.b + (P.b === 1 ? ' boat' : ' boats') + (o.sm ? ': ' : ', together they take ') + Math.round(r.E * 1000) / 10 + '%' + (o.sm ? '' : ' of the fish a year'), G.lab[0], G.lab[1], o.sm ? 13 : 15.5, OUT, '#fff', null, 'left'); pill(c, '1 fish or crate = ' + o.f + ' t', o.x + (o.xn - o.x) + 6, o.yb - (o.sm ? 9 : 16), o.sm ? 10.5 : 12.5, CREAM, INK, null, 'left');
      var k = G.card, gap = G.small ? 5 : 8, h1 = Math.round((k[3] - gap) * 0.6); hump(c, [k[0], k[1], k[2], h1], { p: B, s: r, N: P.N, h: h, hi: 210, pts: quota ? P.H > 0 : P.b > 0 }); var x1 = Math.max(WIN, P.t + WIN * 0.06), pt = X.points(B, r); strip(c, [k[0], k[1] + h1 + gap, k[2], k[3] - h1 - gap], P.L, { K: B.K, x0: x1 - WIN, x1: x1, tip: quota && P.H > 0 ? pt.tip : null });
    }

    /* ================================================================ painting: a question */
    function niceUp(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), q = v / p, L = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < L.length; i++) if(q <= L[i] + 1e-9) return L[i] * p; return 10 * p; }
    function prep(q){ // what the picture needs. run: the stock after the answer, [years, tonnes]
      var p = q.p, k = p.p; q.card = p.type === 'read' || q.done && /grow|msy|bal|share/.test(p.type); q.hi = niceUp(Math.max(X.msy(k) * 1.32, p.s && p.s.H != null ? p.s.H * 1.15 : 0)); q.T = Math.round(14 / k.r); q.u = [0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500].filter(function(u){ return k.K / u <= 100; })[0]; function way(s, N){ var L = [[0, N]], n = 160; for(var i = 1; i <= n; i++) L.push([q.T * i / n, N = X.step(k, s, N, q.T / n)]); var e = X.fate(k, s, L[0][1]); e = e === 'gone' ? 0 : e; L.forEach(function(v){ if(Math.abs(v[1] - e) < k.K * 0.008) v[1] = e; }); return L; }
      q.ways = p.type === 'read' ? [way(p.s, p.N)] : p.type === 'bal' ? [way(p.s, p.ask === 'tip' ? p.a * k.K * 0.93 : p.ask === 'up' ? p.a * k.K * 1.15 : (1 - p.a) * k.K)] : p.type === 'share' ? [way(p.s, k.K)] : p.type === 'rule' ? [way(p.s, p.N), way(p.s2, p.N)] : null; q.N0 = p.type === 'books' ? p.A : p.type === 'grow' || p.type === 'read' || p.type === 'rule' ? p.N : p.type === 'share' ? k.K : p.type === 'bal' && p.ask === 'loss' ? (1 - p.a) * k.K : k.K / 2; }
    function atT(L, t){ var i = clamp(t / L[L.length - 1][0] * (L.length - 1), 0, L.length - 1), a = Math.floor(i), z = Math.min(L.length - 1, a + 1); return mix(L[a][1], L[z][1], i - a); }
    function problem(c, q){
      var p = q.p, k = p.p, d = q.done, still = K.reduced(), u = d ? still ? 1 : clamp(q.t / 6, 0, 1) : 0, N2 = function(v){ return X.num(M.round(v, v < 20 ? 1 : 0)); }, ty = p.type, fish = p.w.fish;
      G.pic.forEach(function(o, i){
        var L = q.ways && q.ways[i], yr = q.T * u, N = d && L ? atT(L, yr) : q.N0, s0 = i ? p.s2 : p.s, g = Math.max(0, X.grow(k, N)), h = s0 ? X.take(s0, N) : 0, gone = N < k.K * 0.002; if(gone){ N = 0; g = h = 0; } var a, b, m, sub = null, col = null;
        if(ty === 'books'){ var v = d ? ease(u * 2) : 0; N = mix(p.A, p.B, v); g = p.g; h = p.C; a = p.ask === 'add' || p.ask === 'hold' ? d ? N2(p.g) : '?' : N2(p.g); b = p.ask === 'catch' ? d ? N2(p.C) : '?' : N2(p.C); m = N2(N); sub = v < 0.5 ? 'at the start' : 'a year later'; if(a === '?') g = 0; if(b === '?') h = 0; }
        else if(ty === 'grow'){ a = d ? N2(p.key) : '?'; if(!d) g = 0; b = d ? N2(p.key) : '0'; h = d ? p.key : 0; m = N2(N); if(d) sub = 'steady'; }
        else if(ty === 'msy'){ a = b = d ? N2(X.msy(k)) : '?'; if(d) g = h = X.msy(k); else g = h = 0; m = d ? N2(k.K / 2) : '?'; N = k.K / 2; if(d) sub = 'half of K'; }
        else if(ty === 'read'){ a = d ? N2(g) : '?'; if(!d) g = 0; b = N2(gone ? 0 : h); m = N2(N); }
        else if(ty === 'share'){ a = d ? N2(g) : '?'; b = d ? N2(h) : '?'; m = d ? N2(N) : '?'; if(!d) g = 0; }
        else { a = d ? N2(g) : '?'; if(!d) g = 0; b = ty === 'rule' && i ? d ? N2(h) : X.num(M.round(p.s2.E * 100, 1)) + '%' : N2(gone ? 0 : s0.H); m = d || ty === 'rule' || p.ask === 'loss' ? N2(N) : '?'; }
        if(d && L){ sub = gone ? 'gone' : Math.abs(g - h) < Math.max(0.6, X.msy(k) * 0.004) ? 'steady' : g > h ? '▲ growing' : '▼ shrinking'; col = sub === 'steady' ? INK : /▲/.test(sub) ? IN : OUT; }
        var unk = ty === 'msy' && !d; bay(c, o, { N: N, u: q.u * (o.w < 420 || o.h < 300 ? 2 : 1), g: g / X.msy(k) * 135, h: h / X.msy(k) * 135, e: s0 && s0.E != null ? clamp(s0.E / k.r * 24, 4, 24) : h ? clamp(h / Math.max(N, 1) / k.r * 24, 4, 24) : 0, nets: false, cold: 0, kind: fish });
        var y = function(t){ return /%|\?/.test(t) ? t === '?' ? '? t' : t : t + ' t'; }; signs(c, o, [['Added a year', y(a)], [up1(fish) + ' in the bay', y(m), sub, col], ['Landed a year', y(b)]]); var ps = o.sm ? 12 : 14.5, top = o.y + (o.sm ? 14 : 20); if(ty === 'rule') pill(c, 'Bay ' + 'AB'[i] + (i ? ': same share' : ': same tonnes'), o.x + 10, top, o.sm ? 13 : 16, INK, '#fff', null, 'left');
        if(d && L) pill(c, 'Year ' + Math.round(yr), o.x + o.w * 0.6, top, ps, '#fff', INK, INK); if(!unk) pill(c, '1 fish = ' + X.num(q.u * (o.w < 420 || o.h < 300 ? 2 : 1)) + ' t', o.xn + 6, o.yb - (o.sm ? 9 : 16), o.sm ? 10.5 : 12.5, CREAM, INK, null, 'left'); });
      if(G.pic.length > 1){ c.fillStyle = 'rgba(255,255,255,.9)'; if(G.nar) c.fillRect(0, G.H / 2 - 1.5, G.W, 3); else c.fillRect(G.W / 2 - 1.5, 0, 3, G.H); }
      if(!G.card) return; var r = G.card, L = q.ways && q.ways[0], yr = q.T * u, gap = G.small ? 5 : 8, h1 = d && L ? Math.round((r[3] - gap) * 0.6) : r[3];
      if(ty === 'grow'){ var v = still ? 1 : ease(q.t / 1.6), n = mix(0, p.N, v); hump(c, r, { p: k, s: { H: p.key }, N: n, hi: q.hi, line: v === 1, names: v === 1 }); } else if(ty === 'msy') hump(c, r, { p: k, s: p.ask === 'E' ? { E: k.r / 2 } : { H: X.msy(k) }, N: k.K / 2, hi: q.hi, peak: true });
      else hump(c, [r[0], r[1], r[2], h1], { p: k, s: p.s, N: d ? atT(L, yr) : p.N, hi: q.hi, pts: d });
      if(d && L){ var M0 = [], n0 = 60; for(var i = 0; i <= n0; i++) M0.push([yr * i / n0, atT(L, yr * i / n0)]); strip(c, [r[0], r[1] + h1 + gap, r[2], r[3] - h1 - gap], M0, { K: k.K, x0: 0, x1: q.T, tip: X.points(k, p.s).tip }); }
    }
    function aria(){
      if(S.q){ var q = S.q.p; cv.setAttribute('aria-label', (q.type === 'rule' ? 'Two bays with ' + q.w.fish + ', ' + X.num(q.N) + ' tonnes in each.' : 'A bay with ' + q.w.fish + ' and the numbers of the question.') + (q.type === 'read' ? ' Beside it the curve of what the stock adds, a hump from 0 to ' + X.num(q.p.K) + ' tonnes with its top at ' + X.num(M.round(X.msy(q.p), 1)) + ' tonnes a year, and the catch as a line.' : '')); return; }
      cv.setAttribute('aria-label', 'A bay with ' + Math.round(P.N) + ' of ' + B.K + ' tonnes of fish. The stock adds ' + Math.round(added()) + ' tonnes a year, ' + Math.round(landed()) + ' are landed. ' + up1(WD[st()][0].replace(/^\W+/, '')) + '. Beside it the curve of growth with the catch as a line, and the stock over the years.'); }

    function show(){ G = null; sync(); layout(true); aria(); run(); }
    function home(){ if(!P) P = fresh(); P.said = ''; show(); tell(); cue.hide(false); if(!K.used('eco-hl-c')) cue.show(); refHtml(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(){ return kN().el.querySelector('.tk2-knob'); }
    function atEl(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'eco-hl-c', text: 'Drag the catch', side: 'right', at: function(){ var a = atEl(knobEl()); return [a[0], a[1] + 16]; } });
    var tour = K.tour({ key: 'eco-hl', label: 'Show me how', steps: [
      { id: 'c', text: 'Drag the catch to about 120 tonnes. Watch where the line meets the curve: there the stock settles.', target: knobEl },
      { id: 'bad', text: 'A cold year kills 35% of the fish. Press it once, wait, then press it twice in a row.', target: function(){ return bBad; } },
      { id: 'rule', text: 'Now start over and let the same boats go out each year. Try the two bad years again.', target: function(){ return RU[1]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ P = fresh(); home(); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'hl-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the stock adds</h3><p>Growth = <i>rN</i>(1 − <i>N</i>/K): births and growth, less all natural deaths. It is zero in a full bay. It is largest at K/2, and there it is <i>r</i>K/4, the maximum sustainable yield (MSY).</p>' +
        '<h3 class="ls-title-l">Two rules</h3><p><b>The same tonnes</b> (a quota) make a flat line. It meets the curve twice. The stock settles at the upper point. The lower one is the tipping point. <b>The same boats</b> take a share of the fish, so their line starts at zero and meets the curve once. There is no tipping point, but too many boats, or better nets, can still take more than <i>r</i>.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p>The bay is invented. It has the numbers of the mussel bank in the notes: <i>r</i> = 0.6 a year, K = 900 tonnes, 2.5% of the stock for each boat. So MSY is 135 tonnes a year, from a stock of 450.</p>' +
        '<h3 class="ls-title-l">In real life</h3><p>Off Newfoundland and Labrador 810,000 tonnes of cod were landed in 1968. Quotas came later, but the stock was overestimated. When the fishery closed in July 1992, the spawning stock was at about 1% of its peak. It reopened in 2024 with a limit of 18,000 tonnes (from the notes). The bay of this tool is not a model of that stock.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All fish count alike, whatever their age. <i>r</i> and K never change, except that a bad year kills 35% at once. The stock is known exactly. Real managers have to estimate it. The boats stop finding fish when 1% of K is left. Here such a stock grows back slowly if it is left alone. Real ones may not. In the picture one boat stands for up to four. Under a quota more boats go out when fish are scarce.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'hl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, t: 0 }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; prep(q); s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      show(); var form = el('form', 'hl-form'), msg = el('div', 'hl-msg'), sol = el('ol', 'hl-sol'), actE = el('div', 'hl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }
      if(p.options){ var fs = el('fieldset', 'hl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'hl-op', '<input type="radio" name="hl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'hl-num', '<span class="hl-lab">Your answer</span><span class="hl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); inp.setAttribute('inputmode', 'decimal'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri hl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, actE] : [form, msg, lad.card, lad.row, sol, actE]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; }), v = X.check(p, inp ? inp.value : k[0] ? k[0].o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); k.forEach(function(l){ l.classList.add('is-no'); });
      });
      function good(l){ return l.o.key === p.answer; }
      function answer(){ return p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.num(p.key) + (p.unit.charAt(0) === '%' ? '' : ' ') + p.unit; }
      function finish(shown){
        q.done = true; q.t = 0; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(good(l) ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + answer() + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        actE.innerHTML = ''; actE.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) actE.appendChild(el('p', 'hl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('ecology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); prep(q); layout(true); aria(); run(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!P) P = fresh(); if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; home(); } refHtml(); if(user) T.event('ecology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'hl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else home();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__hl = { S: S, P: function(){ return P; }, G: function(){ return G; }, st: st, added: added, landed: landed, said: function(){ return P.said; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
