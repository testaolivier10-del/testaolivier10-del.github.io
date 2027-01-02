/* Crowding Lab (ecology/tools/crowding-lab.html): docs/tools-v2-crowding-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: K is where births per head meet deaths per head, so it moves when conditions do. An invented island of sparrows beside its two
   lines. The student puts a number of birds on it and lets go: the number walks to the crossing by itself. Switches bend or lift a line.
   The number on the sign is always the number of birds drawn (flock). Birds arrive from the nest bushes and leave over the sea as often as the
   lines say, also at K, where the number holds. Tab 2: one hard event on a sparse and a crowded island, share against count.
   Model: EcoMath.crowdingLab. Kit: LevlKit2 on the Tool Studio; animals: EcoArt. The habit "let go and it walks" is walkTo and step here. */
(function(){
  'use strict';
  var T = window.EcoTools, M = window.EcoMath, K = window.LevlKit2, A = window.EcoArt, X = M && M.crowdingLab;
  if(!T || !X || !A) return;
  var SLUG = 'crowding-lab', esc = T.esc, PI = Math.PI, rnd = A.rnd;
  function up1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  var UP = '#1560BD', DN = '#C24A00', KC = '#5B3A8E', INK = '#1B2A33', WALK = 1.25, REST = 4, FLY = 0.75; // births, deaths, K; seconds for a year on the way and at rest; one flight

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { tab: 'k', on: {}, n: 50, ev: '' }, S = { mode: 'explore', q: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true;
    // what is drawn: L the lines now (they glide to P.to), n the number, birds the flock. what: the reason of the last change, for the sentence
    var P = { L: X.lines({}), from: null, to: X.lines({}), t: 1, n: 50, n0: 50, hold: false, birds: [], ab: 0, told: true, what: '', wait: 0, go: false }, E = { t: 99, id: '', flock: [[], []] };

    /* ---- the stage */
    var WHY = { k: 'See why a population settles where it does', ev: 'See what makes a cause of death depend on crowding' };
    var stage = el('div', 'cr-stage'), head = K.head({ purpose: WHY.k, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', value: 'k', big: true, items: [{ value: 'k', label: 'Where numbers settle', short: 'Where it settles' }, { value: 'ev', label: 'One hard event', short: 'One hard event' }], onChange: function(v){ goTab(v); T.event('ecology-tool-use', { tool: SLUG, what: 'tab-' + v }); } });
    var scene = el('div', 'cr-scene', '<svg class="cr-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cr-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'cr-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'cr-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ cause.say(t); clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/\[\[\w+\||\]\]|<[^>]+>/g, ''); }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'cr-bar'), CH = [], EV = []; bar.setAttribute('role', 'group'); layer.el.appendChild(bar);
    X.SW.forEach(function(w){ var b = el('button', 'cr-chip', '<i aria-hidden="true"></i><span class="cr-l">' + w.label + '</span><span class="cr-s">' + w.short + '</span>'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function(){ first(); EX.on[w.id] = !EX.on[w.id]; tour.did('sw'); bend(w.id); T.event('ecology-tool-use', { tool: SLUG, what: 'switch-' + w.id }); }); CH.push(b); bar.appendChild(b); });
    X.EVENTS.forEach(function(e){ var b = el('button', 'cr-chip is-ev', '<span>' + e.label + '</span>'); b.type = 'button'; b.addEventListener('click', function(){ first(); strike(e.id); T.event('ecology-tool-use', { tool: SLUG, what: 'event-' + e.id }); }); EV.push(b); bar.appendChild(b); });
    var kN = K.drag(layer, { key: 'eco-cr-n', label: 'Birds on the island', min: 2, max: X.MAX, step: 1, value: 50, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' birds'; }, onInput: function(v){ first(); P.hold = true; P.go = false; P.n = P.n0 = v; P.what = 'drag'; P.wait = 1.4; EX.n = v; crowd(v, true); if(!K.reduced()) cause.say(v + ' birds. Let go and see where the number goes.'); paint(); run(); }, onEnd: function(){ if(byHand){ byHand = false; P.wait = 0; letGo(); } tour.did('n'); } }), byHand = false; kN.el.addEventListener('pointerdown', function(){ byHand = true; }, true); kN.el.classList.add('is-n');
    function first(){ cue.hide(true); }
    function letGo(){ if(!P.hold) return; P.hold = false; P.go = true; P.told = false; if(K.reduced()) jump(); else if(X.cap(P.to) != null && Math.abs(P.n - goal()) > 0.6) cause.say(P.n > goal() ? 'Too crowded: more birds die than are born, so the number falls.' : 'Room to spare: more birds are born than die, so the number rises.'); run(); }
    function bend(id){ // a line moves, then the birds follow
      P.from = P.L; P.to = X.lines(EX.on); P.t = K.reduced() ? 1 : 0; P.what = id; P.n0 = P.n; P.hold = false; P.go = true; P.told = false; if(P.t === 1) P.L = P.to; sync(); if(K.reduced()) jump(); else cause.say(EX.on[id] ? { food: 'More seeds for every bird.', nests: 'Three of the five nest bushes are gone.', sick: 'A sickness spreads from bird to bird.', cold: 'Every winter is hard now.', flat: 'Now nobody is in anybody’s way.' }[id] : 'Back as it was.'); run(); paint();
    }
    function goal(){ var k = X.cap(P.to); return k == null ? X.MAX : Math.min(k, X.MAX); }
    function jump(){ P.n = goal(); P.go = false; crowd(Math.round(P.n), true); told(); paint(); }
    function told(){ P.told = true; EX.n = Math.round(P.n); kN.value(EX.n); if(!S.q && EX.tab === 'k') say(X.say(P.to, EX.on, P.what, P.n0)); aria(); }
    function sync(){ var ex = !S.q, k = EX.tab === 'k'; bar.hidden = !ex; CH.forEach(function(b, i){ b.hidden = !k; b.setAttribute('aria-pressed', EX.on[X.SW[i].id] ? 'true' : 'false'); }); EV.forEach(function(b, i){ b.hidden = k; b.classList.toggle('is-on', E.id === X.EVENTS[i].id); }); bar.setAttribute('aria-label', k ? 'Conditions on the island' : 'Events'); kN.hide(!ex || !k); }

    /* ---- the flock: birds.length is the number on the sign */
    function crowd(n, now){ // set the number at once (a drag): birds appear and vanish, nobody flies
      n = Math.round(n); while(sitting() < n) P.birds.push({ i: slot(), a: now ? 0.3 : 0, m: 'pop', t: 0, r: Math.random() }); var out = 0; while(sitting() > n && out++ < 300){ var b = P.birds.filter(function(q){ return q.m !== 'out'; }).pop(); P.birds.splice(P.birds.indexOf(b), 1); } P.ab = 0; }
    function sitting(){ return P.birds.reduce(function(a, b){ return a + (b.m === 'out' ? 0 : 1); }, 0); }
    function slot(){ var used = {}; P.birds.forEach(function(b){ if(b.m !== 'out') used[b.i] = 1; }); for(var i = 0; i < 400; i++) if(!used[i]) return i; return 0; }
    function step(dt){
      if(P.t < 1){ P.t = Math.min(1, P.t + dt / 0.8); var u = ease(P.t); P.L = {}; ['b0', 'be', 'd0', 'de'].forEach(function(k){ P.L[k] = mix(P.from[k], P.to[k], u); }); if(P.t === 1) P.L = P.to; }
      if(P.hold){ if(P.wait > 0){ P.wait -= dt; if(P.wait <= 0 && !dragging()) letGo(); } }
      else { var near = Math.abs(P.n - goal()) < 0.45, yr = dt / (near ? REST : WALK); if(!near || P.t < 1){ P.n = Math.min(X.MAX, X.at(P.L, P.n, yr)); kN.value(Math.round(P.n)); } else if(!P.told && P.t === 1){ P.n = goal(); told(); }
        P.ab += X.b(P.L, P.n) * P.n * yr; var born = Math.min(6, Math.floor(P.ab)); P.ab = Math.min(6, P.ab) - Math.min(6, Math.floor(P.ab)); if(near && X.cap(P.to) == null) born = 0; var target = Math.round(P.n), die = sitting() + born - target; if(die < 0){ born -= die; die = 0; } // births as often as the line says; deaths make up the rest, so the sign and the picture agree
        while(born-- > 0) P.birds.push({ i: slot(), a: 1, m: 'in', t: 0, r: Math.random(), from: Math.floor(Math.random() * 5) }); while(die-- > 0){ var L = P.birds.filter(function(b){ return b.m === 'sit' || b.m === 'pop'; }); if(!L.length) L = P.birds.filter(function(b){ return b.m === 'in'; }); if(!L.length) break; var q = L[Math.floor(Math.random() * L.length)]; q.m = 'out'; q.t = 0; } }
      for(var i = P.birds.length - 1; i >= 0; i--){ var b = P.birds[i]; if(b.m === 'sit') continue; b.t += dt / (b.m === 'pop' ? 0.25 : FLY); if(b.t >= 1){ if(b.m === 'out') P.birds.splice(i, 1); else b.m = 'sit'; } }
    }
    function dragging(){ return kN.el.classList.contains('is-drag') || kN.el.matches(':active') || !!kN.el.querySelector(':active'); }
    function busy(){ return P.hold || P.t < 1 || !P.told; }

    /* ---- tab 2: a hard event */
    function strike(id){ E.id = id; E.t = K.reduced() ? 99 : 0; E.told = false; sync(); if(!K.reduced()) cause.say(X.event(id).label + ' on both islands.'); if(K.reduced()){ E.told = true; say(X.sayEvent(id)); } aria(); run(); paint(); }
    function deadNow(k){ if(!E.id) return 0; var d = X.event(E.id).dead[k]; return Math.round(d * clamp((E.t - 0.7) / 2, 0, 1)); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (ph ? 440 : 460) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? clamp(Math.round(vh - Math.min(top, vh * 0.4) - 88), 560, 680) : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 600, 760)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = S.q, stack = W < 780 && !(H < 440 && W >= 640) && !(q && W >= 560), g = { W: W, H: H, nar: stack, small: W < 480, two: q ? q.p.type === 'which' : EX.tab === 'ev' }; stage.classList.toggle('is-nar', W < 900); G = g; bg = null; g.top = q ? 0 : bar.offsetHeight + (stack ? 10 : 14);
      if(g.two) g.box = stack ? [[0, g.top, W, (H - g.top) / 2], [0, g.top + (H - g.top) / 2, W, (H - g.top) / 2]] : [[0, g.top, W / 2, H - g.top], [W / 2, g.top, W / 2, H - g.top]];
      else if(stack){ var hh = q ? Math.round(H * 0.32) : Math.round((H - g.top) * 0.44); g.box = [[0, g.top, W, hh]]; g.card = [6, g.top + hh + 4, W - 12, H - g.top - hh - 10]; } else { var xi = Math.round(W * (q ? 0.4 : 0.5)); g.box = [[0, g.top, xi, H - g.top]]; g.card = [xi + 6, g.top + (q ? 12 : 0), W - xi - 18, H - g.top - (q ? 24 : 12)]; }
      g.isle = g.box.map(function(b, i){ return isle(b, i); });
      if(g.card){ var c = g.card, l = g.small ? 34 : 46; g.x0 = c[0] + l; g.x1 = c[0] + c[2] - (g.small ? 16 : 26); g.y0 = c[1] + (g.small ? 32 : 44); g.y1 = c[1] + c[3] - (g.small ? 50 : 60); }
      place(); paint();
    }
    function isle(b, i){ // the ground birds stand on: a mound seen from a little above, and where each one stands
      var x = b[0], y = b[1], w = b[2], h = b[3], tall = h > 330, land = S.q && S.q.p.who.k !== 'sparrow', o = { b: b, cx: x + w / 2, cy: y + h * (tall ? land ? 0.6 : 0.46 : land ? 0.62 : 0.5), rx: w * 0.45, ry: h * (tall ? land ? 0.29 : 0.19 : land ? 0.3 : 0.25), slot: [] }, max = S.q ? 100 : G.two ? X.TWO[i] : X.MAX, cell = Math.sqrt(PI * o.rx * o.ry * 0.86 / Math.max(max, 24)), k = 0;
      for(var r = -Math.ceil(o.ry / cell / 0.62); r <= Math.ceil(o.ry / cell / 0.62); r++) for(var c = -Math.ceil(o.rx / cell / 1.3); c <= Math.ceil(o.rx / cell / 1.3); c++){ var X0 = (c + (r % 2 ? 0.5 : 0)) * cell * 1.3, Y0 = r * cell * 0.62; if(X0 * X0 / (o.rx * o.rx) + Y0 * Y0 / (o.ry * o.ry) > 0.86) continue; k++; o.slot.push({ x: o.cx + X0 + (rnd(k, 3) - 0.5) * cell * 0.5, y: o.cy + Y0 + (rnd(k, 4) - 0.5) * cell * 0.25 + cell * 0.2, r: rnd(k, 5 + i) }); }
      while(o.slot.length < max){ k++; var a = rnd(k, 8) * 6.28, q = Math.sqrt(rnd(k, 9)) * 0.88; o.slot.push({ x: o.cx + Math.cos(a) * o.rx * q, y: o.cy + Math.sin(a) * o.ry * q, r: 1 + rnd(k, 10) }); } o.slot.sort(function(p, q){ return p.r - q.r; }); o.w = clamp(cell * 1.5, 15, 46); if(!tall) o.w = Math.min(o.w, 34);
      o.bush = [-0.78, -0.4, 0.02, 0.44, 0.8].map(function(v, j){ return { x: o.cx + v * o.rx, y: o.cy - o.ry * Math.sqrt(1 - v * v) * 0.82 + 4, w: clamp(o.rx * 0.27, 40, 88) }; }); return o;
    }
    function xmax(){ return S.q ? S.q.xm : X.MAX; } function ymax(){ return S.q ? S.q.ym : 1.8; }
    function px(n){ return mix(G.x0, G.x1, n / xmax()); } function py(v){ return mix(G.y1, G.y0, v / ymax()); }
    function place(){ if(!G) return; if(G.card && !S.q) kN.place([px(2), G.y1, px(X.MAX), G.y1]); if(cue.active()) cue.place(); }

    /* ================================================================ the clock */
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt; if(!S.q && EX.tab === 'k' && !still) step(dt); if(still && P.hold && P.wait > 0){ P.wait -= dt; if(P.wait <= 0 && !dragging()) letGo(); } E.t += dt; if(!S.q && EX.tab === 'ev' && E.id && !E.told && E.t > 2.9){ E.told = true; say(X.sayEvent(E.id)); aria(); } if(S.q) S.q.t += dt; paint(); if(seen && !document.hidden && (!still || P.hold)) raf = requestAnimationFrame(tick); }
    A.onload(function(){ if(G) paint(); });

    /* ================================================================ painting: the place */
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function key(){ return S.q ? 'q' + S.q.p.who.k : EX.tab + (EX.tab === 'k' ? (EX.on.cold ? 'c' : '') + (EX.on.food ? 'f' : '') : E.id !== 'sick' && E.id && E.t > 0.2 && E.t < 900 ? 'c' : ''); }
    function ground(){
      var sea = !S.q || S.q.p.who.k === 'sparrow', cold = !S.q && (EX.tab === 'k' ? EX.on.cold : /frost|shelter/.test(E.id) && E.t > 0.2), v = canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, i; if(G.card){ c.fillStyle = sea ? (cold ? '#2B5C7B' : '#215F88') : '#6CA547'; c.fillRect(0, 0, W, H); } G.isle.forEach(function(o, n){
          var b = o.b, x = b[0], y = n && G.nar ? b[1] : n ? 0 : 0, w = G.card && !G.nar ? W : b[2], bot = b[1] + b[3], hz = o.cy - o.ry - (sea ? 10 : 16); if(n && G.nar) y = b[1]; c.save(); c.beginPath(); c.rect(x, y, w, bot - y); c.clip();
          c.fillStyle = lg(c, 0, y, 0, hz, cold ? ['#B9C9D6', '#E6EDF1'] : ['#8CC7EC', '#DDF1F6']); c.fillRect(x, y, w, hz - y + 2); for(i = 0; i < 3; i++) cloud(c, x + w * (0.06 + i * 0.36), y + (hz - y) * (0.42 + 0.2 * (i % 2)), Math.min(130, w * 0.24), cold);
          if(sea){ c.fillStyle = lg(c, 0, hz, 0, bot, cold ? ['#7FA9BE', '#4C7E9A', '#2B5C7B'] : ['#6FBBD4', '#3E93B8', '#215F88']); c.fillRect(x, hz, w, bot - hz); var k = o.cy + o.ry * 1.05, foot = Math.min(bot, k + Math.max(26, (bot - k) * 0.62));
            c.beginPath(); c.moveTo(o.cx - o.rx * 1.06, o.cy); c.bezierCurveTo(o.cx - o.rx * 1.04, mix(o.cy, foot, 0.7), o.cx - o.rx * 0.86, foot, o.cx - o.rx * 0.6, foot + 4); c.lineTo(o.cx + o.rx * 0.62, foot + 4); c.bezierCurveTo(o.cx + o.rx * 0.9, foot, o.cx + o.rx * 1.05, mix(o.cy, foot, 0.66), o.cx + o.rx * 1.06, o.cy); c.closePath(); c.save(); c.fillStyle = lg(c, 0, o.cy, 0, foot, ['#B79A72', '#8C7253', '#5D4B38']); c.fill(); c.clip(); for(i = 0; i < 9; i++){ c.strokeStyle = i % 2 ? 'rgba(60,42,24,.3)' : 'rgba(255,236,200,.2)'; c.lineWidth = 3; c.beginPath(); for(var u = -1.1; u <= 1.1; u += 0.1) c.lineTo(o.cx + u * o.rx, o.cy + o.ry * Math.sqrt(Math.max(0, 1.2 - u * u)) + 10 + i * 15 + Math.sin(u * 9 + i) * 3); c.stroke(); } c.restore();
          } else { c.fillStyle = lg(c, 0, hz, 0, bot, ['#A9D27C', '#86BC58', '#6CA547']); c.fillRect(x, hz, w, bot - hz); c.fillStyle = '#7FB46C'; c.beginPath(); c.moveTo(x, hz + 8); for(i = 0; i <= w; i += 14) c.lineTo(x + i, hz - 9 - Math.sin(i / w * 8 + 1) * 7); c.lineTo(x + w, hz + 8); c.closePath(); c.fill(); }
          c.beginPath(); c.ellipse(o.cx, o.cy, o.rx * 1.06, o.ry * 1.1, 0, 0, 7); if(sea){ c.fillStyle = lg(c, 0, o.cy - o.ry, 0, o.cy + o.ry, cold ? ['#F4F8FA', '#E4ECEF', '#CBD8DC'] : ['#9CCB6C', '#86BC58', '#74AA49']); c.fill(); c.lineWidth = 3; c.strokeStyle = cold ? '#fff' : '#A9D880'; c.stroke(); }
          for(i = 0; i < o.rx * o.ry / 130; i++){ var a = rnd(i, 31) * 6.28, r0 = Math.sqrt(rnd(i, 32)), gx = o.cx + Math.cos(a) * r0 * o.rx, gy = o.cy + Math.sin(a) * r0 * o.ry; c.strokeStyle = cold ? 'rgba(130,150,120,.5)' : i % 2 ? 'rgba(58,116,40,.45)' : 'rgba(214,240,160,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx, gy - 5, gx + (rnd(i, 33) - 0.5) * 7, gy - 8); c.stroke(); }
          if(!S.q && EX.tab === 'k' && EX.on.food) for(i = 0; i < 150; i++){ var a2 = rnd(i, 41) * 6.28, r2 = Math.sqrt(rnd(i, 42)) * 0.96; c.fillStyle = i % 3 ? '#E8C25A' : '#B8792B'; c.beginPath(); c.ellipse(o.cx + Math.cos(a2) * r2 * o.rx, o.cy + Math.sin(a2) * r2 * o.ry, 2.7, 1.9, a2, 0, 7); c.fill(); }
          c.restore(); }); }); v.k = key(); return v;
    }
    function cloud(c, x, y, w, dull){ c.fillStyle = dull ? 'rgba(240,244,247,.9)' : 'rgba(255,255,255,.85)'; [[0, 0, 0.2], [0.18, -0.1, 0.24], [0.42, -0.13, 0.27], [0.66, -0.05, 0.22], [0.82, 0.02, 0.15]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.62, 0, 0, 7); c.fill(); }); }
    function waves(c, o){ var b = o.b, y = o.cy - o.ry - 8; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for(var k = 0; k < 9; k++){ var x = b[0] + ((rnd(k, 51) * b[2] + now0 * 5) % b[2]), yy = mix(o.cy + o.ry * 0.3, b[1] + b[3] - 8, rnd(k, 52)); if(Math.abs(x - o.cx) < o.rx * 1.12 && yy < o.cy + o.ry * 2.6) continue; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 9, yy - 5, x + 18, yy); c.stroke(); } }
    function snow(c, b){ c.fillStyle = 'rgba(255,255,255,.95)'; for(var i = 0; i < b[2] * b[3] / 4200; i++){ var y = (rnd(i, 61) + now0 * (0.07 + rnd(i, 62) * 0.06)) % 1, x = rnd(i, 63) * b[2] + Math.sin(now0 + i) * 8; c.beginPath(); c.arc(b[0] + clamp(x, 0, b[2]), b[1] + y * b[3], 1.4 + rnd(i, 64) * 1.8, 0, 7); c.fill(); } }
    function sprite(c, k, x, y, w, seed, flip, al, sp){ var ph = K.reduced() ? 1 : Math.floor((now0 * (sp || 0.35) + rnd(seed, 71)) * 8) % 8, q = A.sprite(k, w, dpr, ph, seed); c.globalAlpha = al == null ? 1 : al; if(flip){ c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(q.v, -q.x, y - q.y, q.w, q.h); c.restore(); } else c.drawImage(q.v, x - q.x, y - q.y, q.w, q.h); c.globalAlpha = 1; }
    function bushes(c, o, few){ o.bush.forEach(function(b, i){ var gone = few && (i === 0 || i === 2 || i === 3); if(!gone){ sprite(c, 'nestbush', b.x, b.y, b.w, i, false, 1, 0.25); return; } c.fillStyle = 'rgba(40,30,10,.25)'; c.beginPath(); c.ellipse(b.x, b.y, b.w * 0.26, 4, 0, 0, 7); c.fill(); c.fillStyle = '#7A5634'; c.fillRect(b.x - 5, b.y - 9, 10, 10); c.fillStyle = '#D9B483'; c.beginPath(); c.ellipse(b.x, b.y - 9, 5, 2.4, 0, 0, 7); c.fill(); }); }
    function shade(c, x, y, w){ c.fillStyle = 'rgba(30,45,15,.24)'; c.beginPath(); c.ellipse(x, y, w * 0.34, w * 0.08, 0, 0, 7); c.fill(); }
    function flock(c, o){
      var sickN = EX.on.sick ? Math.round(P.birds.length * clamp(0.009 * P.n / X.d(P.L, P.n), 0, 0.8)) : 0, L = P.birds.map(function(b){ var p = o.slot[b.i % o.slot.length]; return { b: b, x: p.x, y: p.y }; }).sort(function(p, q){ return p.y - q.y; });
      L.forEach(function(q){ if(q.b.m === 'in' || q.b.m === 'out') return; var b = q.b, hop = K.reduced() ? 0 : Math.max(0, Math.sin((now0 * 0.9 + b.r * 40) % 6.28 * 3) * ((now0 * 0.9 + b.r * 40) % 6.28 < 1.05 ? 1 : 0)) * o.w * 0.13, w = o.w * (b.m === 'pop' ? mix(0.5, 1, ease(b.t)) : 1); shade(c, q.x, q.y, w); sprite(c, 'sparrow', q.x, q.y - hop, w, b.i, b.r < 0.5, 1, 0.2); if(b.i < sickN * 1.02 && EX.on.sick){ c.strokeStyle = '#5E8F2A'; c.lineWidth = 2; for(var k = 0; k < 2; k++){ var u = (now0 * 0.6 + k * 0.5 + b.r) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(q.x + (k ? 5 : -4), q.y - o.w * 0.66 - u * 10, 2.6, 0, 5); c.stroke(); } c.globalAlpha = 1; } });
      P.birds.forEach(function(b){ if(b.m !== 'in' && b.m !== 'out') return; var p = o.slot[b.i % o.slot.length], u = ease(b.t), x, y, right = false; if(b.m === 'in'){ var f = o.bush[EX.on.nests ? [1, 4][b.from % 2] : b.from]; x = mix(f.x, p.x, u); y = mix(f.y - f.w * 0.3, p.y, u) - Math.sin(u * PI) * 22; right = p.x > f.x; } else { right = p.x > o.cx; x = p.x + (right ? 1 : -1) * u * (o.rx * 0.7 + 30); y = p.y - Math.sin(u * PI * 0.6) * o.ry * 0.9; } sprite(c, 'sparrowfly', x, y, o.w * (b.m === 'in' ? mix(0.6, 1, u) : 1), b.i, right, b.m === 'out' ? 1 - u * u : 1, 1.4); });
    }

    /* ================================================================ painting: words, signs, the graph */
    function text(c, t, x, y, p, col, al, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function pill(c, t, x, y, p, back, col, ln, al){ c.font = '900 ' + p + 'px ' + font; var w = c.measureText(t).width + p * 1.2, h = p * 1.75; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = back; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.6, p, col, 'center'); return w; }
    function board(c, x, y, w, h, title, rows){ rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(255,253,244,.96)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6B5A3C'; c.stroke(); var sm = h < 60 || w < 205, p = sm ? w < 205 && h > 60 ? 11 : 12 : 13.5; text(c, title, x + 11, y + (sm ? 13 : 17), p, INK); rows.forEach(function(r, i){ var cw = (w - 16) / rows.length, X0 = x + 11 + i * cw, Y0 = y + h - (sm ? 15 : 22); var z = sm ? w < 205 ? 13.5 : 15 : 19; c.font = '900 ' + z + 'px ' + font; var a = text(c, r[0], X0, Y0, z, r[2]); text(c, r[1], X0 + a + (w < 205 ? 3 : 5), Y0 + (w < 205 ? 0.8 : 1.5), sm ? w < 205 ? 11 : 11.5 : 13, r[2], 'left', 800); }); }
    function f2(v){ return M.fixed(v, 2); }
    function signs(c, o){ // the number, then one bird and the whole island
      var n = sitting(), b = X.b(P.L, P.n), d = X.d(P.L, P.n), B = o.b, sm = G.nar || B[3] < 330, h = sm ? 46 : 62, y = B[1] + B[3] - h - (sm ? 5 : 12), w = (B[2] - (sm ? 18 : 40)) / 2, x = B[0] + (sm ? 6 : 14), born = Math.round(b * P.n), die = Math.round(d * P.n), end = X.cap(P.to) == null && P.n >= X.MAX - 0.5; if(busy() === false && X.cap(P.to) != null) die = born;
      pill(c, (end ? 'more than ' : '') + n + ' birds', B[0] + (sm ? 8 : 16), B[1] + (sm ? 16 : 20), sm ? 16 : 21, '#1B2A33', '#fff', null, 'left');
      board(c, x, y, w, h, G.small ? 'Each bird, a year' : 'Each bird, in a year', [['▲ ' + f2(b), w < 250 ? 'born' : 'births', UP], ['▼ ' + f2(d), w < 250 ? 'die' : 'deaths', DN]]); board(c, x + w + 6, y, w, h, G.small ? 'All birds, a year' : w < 205 ? 'All birds, in a year' : 'The whole island, in a year', [['▲ ' + born, 'born', UP], ['▼ ' + die, 'die', DN]]);
    }
    function graph(c, L, n, o){ // the card with the two lines. o: ghost lines, K shown, N mark
      var k = G.card, sm = G.small, i, xm = xmax(), K0 = X.cap(L), p = sm ? 12 : 13.5; rr(c, k[0], k[1], k[2], k[3], 16); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(43,59,68,.55)'; c.stroke();
      function line(f, a, z){ c.beginPath(); for(i = 0; i <= 60; i++) c.lineTo(px(mix(a, z, i / 60)), py(f(mix(a, z, i / 60)))); } function band(a, z, col){ if(z <= a) return; c.beginPath(); for(i = 0; i <= 40; i++) c.lineTo(px(mix(a, z, i / 40)), py(X.b(L, mix(a, z, i / 40)))); for(i = 40; i >= 0; i--) c.lineTo(px(mix(a, z, i / 40)), py(X.d(L, mix(a, z, i / 40)))); c.closePath(); c.fillStyle = col; c.fill(); }
      c.save(); c.beginPath(); c.rect(G.x0 - 2, G.y0 - 6, G.x1 - G.x0 + 4, G.y1 - G.y0 + 8); c.clip(); var cut = K0 == null ? (L.b0 > L.d0 ? xm : 0) : clamp(K0, 0, xm); band(0, cut, 'rgba(21,96,189,.14)'); band(cut, xm, 'rgba(194,74,0,.14)');
      if(o.ghost){ c.setLineDash([5, 6]); c.lineWidth = 2; c.strokeStyle = 'rgba(21,96,189,.5)'; line(function(v){ return X.b(o.ghost, v); }, 0, xm); c.stroke(); c.strokeStyle = 'rgba(194,74,0,.5)'; line(function(v){ return X.d(o.ghost, v); }, 0, xm); c.stroke(); c.setLineDash([]); }
      c.lineWidth = sm ? 4 : 5; c.lineCap = 'round'; c.strokeStyle = UP; line(function(v){ return X.b(L, v); }, 0, xm); c.stroke(); c.strokeStyle = DN; line(function(v){ return X.d(L, v); }, 0, xm); c.stroke(); c.restore();
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x0, G.y0 - 8); c.lineTo(G.x0, G.y1); c.lineTo(G.x1 + 6, G.y1); c.stroke();
      var st = tick0(ymax(), 4); for(var v = 0; v <= ymax() + 1e-9; v += st){ c.strokeStyle = 'rgba(43,59,68,.12)'; c.lineWidth = 1; if(v){ c.beginPath(); c.moveTo(G.x0, py(v)); c.lineTo(G.x1, py(v)); c.stroke(); } text(c, X.num(M.round(v, 2)), G.x0 - 6, py(v), sm ? 11 : 12.5, '#46545C', 'right', 800); }
      if(!o.noX){ st = tick0(xm, sm ? 4 : 5); for(v = 0; v <= xm + 1e-9; v += st) text(c, String(Math.round(v)), px(v), G.y1 + (S.q ? 14 : sm ? 25 : 30), sm ? 11 : 12.5, '#46545C', 'center', 800); } text(c, 'Rate per ' + o.one + ', a year', G.x0 - (sm ? 24 : 34), k[1] + (sm ? 14 : 19), p, INK); text(c, o.many, (G.x0 + G.x1) / 2, k[1] + k[3] - (sm ? 10 : 13), p, INK, 'center');
      var lx = [0.06, 0.74, 0.36, 0.55].filter(function(f){ var a = px(f * xm); return py(X.d(L, f * xm)) >= G.y0 && py(X.b(L, f * xm)) >= G.y0 && (n == null || n > xm || px(n) < a - 14 || px(n) > a + (sm ? 66 : 78)) && (K0 == null || px(K0) < a - 44 || px(K0) > a + (sm ? 100 : 120)); })[0]; lx = (lx == null || !S.q ? 0.06 : lx) * xm; pill(c, 'births', px(lx), clamp(py(X.b(L, lx)) + (X.b(L, lx) < X.d(L, lx) ? 1 : -1) * (sm ? 16 : 20), G.y0 + 2, G.y1 - 12), sm ? 12 : 14, '#fff', UP, UP, 'left'); var dy = py(X.d(L, lx)) + (X.b(L, lx) < X.d(L, lx) ? -1 : 1) * (sm ? 16 : 20); if(dy > G.y1 - 12) dy = py(X.d(L, lx)) - (sm ? 16 : 20); dy = Math.max(dy, G.y0 + 2); pill(c, 'deaths', px(lx), dy, sm ? 12 : 14, '#fff', DN, DN, 'left');
      if(!sm && !S.q){ if(cut > 34) mid(c, 'numbers rise', cut * (G.W < 900 && !G.nar ? 0.42 : 0.55), L, UP); if(cut < xm * 0.72) mid(c, 'numbers fall', (cut + xm) / 2 + xm * 0.04, L, DN); }
      if(K0 != null && o.K && K0 <= xm){ var kx = px(K0), ky = py(X.b(L, K0)); c.setLineDash([3, 5]); c.strokeStyle = KC; c.lineWidth = 2.5; c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx, G.y1); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(kx, ky, 7, 0, 7); c.fillStyle = KC; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); pill(c, 'K = ' + Math.round(K0), kx, ky - (sm ? 21 : 27), sm ? 14 : 17, KC, '#fff'); }
      if(n != null){ var nx = px(n), yb = py(X.b(L, n)), yd = py(X.d(L, n)); c.strokeStyle = 'rgba(27,42,51,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(nx, G.y1); c.lineTo(nx, Math.min(yb, yd)); c.stroke(); if(Math.abs(yb - yd) > 5){ c.strokeStyle = yb < yd ? UP : DN; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.moveTo(nx, yb); c.lineTo(nx, yd); c.stroke(); } [[yb, UP], [yd, DN]].forEach(function(q){ c.beginPath(); c.arc(nx, q[0], 6.5, 0, 7); c.fillStyle = q[1]; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); });
        if(S.q){ c.beginPath(); c.arc(nx, G.y1, 7, 0, 7); c.fillStyle = INK; c.fill(); pill(c, String(Math.round(n)), nx, G.y1 - 17, sm ? 13 : 15, INK, '#fff'); } }
    }
    function mid(c, t, n, L, col){ var a = py(X.b(L, n)), b = py(X.d(L, n)); if(Math.abs(a - b) > 30) text(c, t, px(n), (a + b) / 2, 14, col, 'center'); }
    function tick0(m, n){ var r = m / n, p = Math.pow(10, Math.floor(Math.log10(r))), q = r / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }

    function paint(){
      if(!G) return; var c = cx, q = S.q, ex = !q; if(!bg || bg.k !== key()) bg = ground(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(ex && EX.tab === 'k'){ var o = G.isle[0]; waves(c, o); bushes(c, o, EX.on.nests); flock(c, o); if(EX.on.cold) snow(c, G.nar ? o.b : [0, 0, o.b[2], G.H]); signs(c, o); graph(c, P.L, P.n, { one: 'bird', many: 'Birds on the island, N', K: true, ghost: X.SW.some(function(w){ return EX.on[w.id]; }) ? X.lines({}) : null }); }
      else if(ex) events(c); else if(q.p.type === 'which') pair(c, q); else problem(c, q);
    }
    function events(c){
      G.isle.forEach(function(o, k){ var N = X.TWO[k], dead = deadNow(k), e = E.id && X.event(E.id), list = o.slot.slice(0, N).map(function(p, i){ return { p: p, i: i, dead: i < dead }; }).sort(function(a, b){ return a.p.y - b.p.y; }), sm = G.nar || o.b[3] < 330; waves(c, o); bushes(c, o, false);
        var w = Math.min(o.w, G.isle[1].w * 1.15); list.forEach(function(q){ shade(c, q.p.x, q.p.y, w); if(q.dead){ c.save(); c.filter = 'grayscale(1) brightness(1.5)'; sprite(c, 'sparrow', q.p.x, q.p.y, w, q.i, q.i % 2, 0.38, 0.0001); c.restore(); } else { if(e && e.id === 'sick' && E.t < 3 && i0(q.i)) ring(c, q.p.x, q.p.y - w * 0.7); sprite(c, 'sparrow', q.p.x, q.p.y, w, q.i, q.i % 2, 1, 0.2); } });
        if(e && e.id !== 'sick' && !K.reduced()) snow(c, o.b); pill(c, k ? 'Crowded island: ' + N + ' birds' : 'Sparse island: ' + N + ' birds', o.b[0] + (sm ? 8 : 16), o.b[1] + (sm ? 16 : 22), sm ? 14.5 : 18, INK, '#fff', null, 'left');
        var h = sm ? 48 : 74, bw = Math.min(o.b[2] - 24, 460), x = o.cx - bw / 2, y = o.b[1] + o.b[3] - h - (sm ? 6 : 16), sh = dead / N; rr(c, x, y, bw, h, 12); c.fillStyle = 'rgba(255,253,244,.96)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6B5A3C'; c.stroke(); var full = E.id && dead === X.event(E.id).dead[k];
        text(c, !E.id ? 'Nobody has died' : dead + ' of ' + N + ' die', x + 12, y + (sm ? 14 : 20), sm ? 14 : 17, DN); if(E.id) text(c, 'Risk for one bird: ' + Math.round(sh * 100) + '%', x + bw - 12, y + (sm ? 14 : 20), sm ? 14 : 17, full ? KC : '#6B7780', 'right'); var by = y + h - (sm ? 19 : 30), bh = sm ? 11 : 17; rr(c, x + 12, by, bw - 24, bh, bh / 2); c.fillStyle = '#DDE4E6'; c.fill(); if(sh > 0){ c.save(); rr(c, x + 12, by, bw - 24, bh, bh / 2); c.clip(); c.fillStyle = KC; c.fillRect(x + 12, by, (bw - 24) * sh, bh); c.restore(); } });
      if(!G.nar){ c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(G.W / 2 - 1.5, G.top, 3, G.H); }
    }
    function i0(i){ return rnd(i, 77) < 0.5; } function ring(c, x, y){ var u = (now0 * 0.8 + x) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#5E8F2A'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - u * 8, 3, 0, 5); c.stroke(); c.globalAlpha = 1; }
    function herd(c, o, k, n){ var u = A.kinds[k], w = clamp(o.w * (n > 45 ? 1 : 1.25), 16, 60) * (u[1] > 80 ? 0.8 : 1); o.slot.slice(0, n).map(function(p, i){ return { p: p, i: i }; }).sort(function(a, b){ return a.p.y - b.p.y; }).forEach(function(q){ shade(c, q.p.x, q.p.y, w); sprite(c, k, q.p.x, q.p.y, w, q.i, q.i % 2, 1, 0.2); }); }
    function scaleOf(n){ var m = [1, 2, 5, 10, 20, 50]; for(var i = 0; i < m.length; i++) if(n / m[i] <= 48) return m[i]; return 100; }
    function pair(c, q){ var p = q.p, z = scaleOf(p.C / 1.6); G.isle.forEach(function(o, k){ var N = k ? p.C : p.S; if(p.who.k === 'sparrow') waves(c, o); herd(c, o, p.who.k, Math.max(1, Math.round(N / z))); pill(c, (k ? 'Crowded: ' : 'Sparse: ') + N + ' ' + p.who.many, o.b[0] + 10, o.b[1] + 20, G.small ? 14.5 : 17, INK, '#fff', null, 'left'); if(z > 1) pill(c, '1 drawn = ' + z, G.nar ? o.b[0] + o.b[2] - 10 : o.b[0] + 10, o.b[1] + o.b[3] - 18, 12.5, 'rgba(255,253,244,.95)', INK, null, G.nar ? 'right' : 'left'); }); if(!G.nar){ c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(G.W / 2 - 1.5, 0, 3, G.H); } }
    function problem(c, q){ // the place with the animals of the problem, and its lines
      var p = q.p, u = K.reduced() ? 1 : ease(q.t / 0.9), L = p.L, n = p.N, d = q.done, o = G.isle[0]; if(d && p.L2){ L = {}; ['b0', 'be', 'd0', 'de'].forEach(function(k){ L[k] = mix(p.L[k], p.L2[k], u); }); } if(d && p.type === 'next'){ var yr = K.reduced() ? 1e3 : q.t * q.pace; n = clamp(X.at(L, p.N, yr), 0, q.xm); } var show = n != null ? n : d || !p.hideK ? (p.L2 && d ? mix(p.K, p.key, u) : p.K) : null, z = scaleOf(q.xm * 0.75); if(p.type === 'fast' && !d) show = null;
      if(p.type === 'fast' && d) n = show = +p.answer; if(p.who.k === 'sparrow') waves(c, o); var cnt = show == null ? Math.round(q.xm * 0.35 / z) : Math.round(show / z); herd(c, o, p.who.k, clamp(cnt, 0, o.slot.length)); pill(c, show == null ? up1(p.who.many) : (p.type === 'k' || p.type === 'shift' ? 'K = ' : '') + Math.round(show) + ' ' + p.who.many, o.b[0] + 10, o.b[1] + 20, G.small ? 14 : 17, INK, '#fff', null, 'left'); if(show != null && z > 1) pill(c, '1 drawn = ' + z, G.nar ? o.b[0] + o.b[2] - 10 : o.b[0] + 10, G.nar ? o.b[1] + 20 : o.b[1] + o.b[3] - 18, 12.5, 'rgba(255,253,244,.95)', INK, null, G.nar ? 'right' : 'left');
      graph(c, L, n, { one: p.who.one, many: up1(p.who.many) + ', N', K: d || !p.hideK, noX: p.noX && !d, ghost: d && p.L2 ? p.L : null });
    }
    function aria(){
      if(S.q){ var p = S.q.p; cv.setAttribute('aria-label', p.type === 'which' ? 'A sparse place with ' + p.S + ' ' + p.who.many + ' and a crowded one with ' + p.C + '.' : 'Births per head: ' + X.bText(p.L).replace(/<[^>]+>/g, '') + '. Deaths per head: ' + X.dText(p.L).replace(/<[^>]+>/g, '') + '.' + (p.N ? ' There are ' + p.N + ' ' + p.who.many + '.' : '')); return; }
      cv.setAttribute('aria-label', EX.tab === 'k' ? 'An island with ' + Math.round(P.n) + ' sparrows. Per bird ' + f2(X.b(P.L, P.n)) + ' births and ' + f2(X.d(P.L, P.n)) + ' deaths a year.' + (X.cap(P.to) == null ? ' The lines never cross.' : ' The lines cross at K = ' + Math.round(X.cap(P.to)) + '.') : 'A sparse island with 20 birds and a crowded one with 80.' + (E.id ? ' ' + X.event(E.id).label + ': ' + X.event(E.id).dead[0] + ' and ' + X.event(E.id).dead[1] + ' die.' : '')); }

    function goTab(t){ EX.tab = t; tabs.value(t); head.purpose(WHY[t]); show(); cue.hide(false); if(t === 'k' && !K.used('eco-cr-n')) cue.show(); refHtml(); }
    function show(){ G = null; sync(); if(!S.q && EX.tab === 'k'){ P.to = P.L = X.lines(EX.on); P.t = 1; P.hold = false; P.birds = []; P.n = P.n0 = EX.n; P.told = Math.abs(EX.n - goal()) < 0.6; crowd(EX.n, true); P.birds.forEach(function(b){ b.m = 'sit'; }); kN.value(EX.n); if(P.told) say(P.what ? X.say(P.to, EX.on, P.what, P.n0) : 'Drag the number of birds along the graph and let go. Or change the island.'); } if(!S.q && EX.tab === 'ev'){ E.t = 99; E.told = true; say(E.id ? X.sayEvent(E.id) : 'Pick an event. It strikes both islands. Which birds run the greater risk?'); } layout(true); aria(); run(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knob(){ return kN.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'eco-cr-n', text: 'Drag me', side: 'right', at: function(){ var a = at(knob()); return [a[0], a[1] + 16]; } });
    var tour = K.tour({ key: 'eco-cr', label: 'Show me how', steps: [
      { id: 'n', text: 'Drag the number of birds far to the left or right and let go. It walks back to where the two lines cross.', target: knob },
      { id: 'sw', text: 'Change the island. One line bends or moves, the crossing moves with it, and the birds follow.', target: function(){ return CH[1]; } },
      { id: 'ev', text: 'One hard event: compare how many die with the risk for one bird.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[1]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(EX.tab === 'ev') tour.did('ev'); });
    function startTour(){ cue.hide(false); if(!S.q){ EX.on = {}; EX.n = 50; P.what = ''; goTab('k'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'cr-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">The rule</h3><p>Births per head: <i>b</i> = <i>b</i>₀ − β<i>N</i>. Deaths per head: <i>d</i> = <i>d</i>₀ + δ<i>N</i>. The population changes by (<i>b</i> − <i>d</i>) × <i>N</i> a year. It holds where the lines cross: K = (<i>b</i>₀ − <i>d</i>₀) / (β + δ). This is logistic growth with <i>r</i> = <i>b</i>₀ − <i>d</i>₀.</p><p>K is a result, not a property of the animal. Whatever moves a line moves K.</p>' +
        '<h3 class="ls-title-l">Per head or in total</h3><p>Growth per head is best when the place is almost empty. The whole population grows fastest near half of K. At K birds are still born and still die, in equal numbers.</p>' +
        '<h3 class="ls-title-l">Density dependent or not</h3><p>Compare the <b>share</b> that dies, or the young per head, in a sparse and a crowded place. If it changes with crowding, the cause is density dependent. More deaths alone prove nothing.</p>' +
        '<h3 class="ls-title-l">Real birds</h3><p>Song sparrows on Mandarte Island, Canada, are the classic case. In the crowded year 1985, pairs that got extra food raised about 3.8 young each, the others about 1.0 (Arcese and Smith, 1988; from the notes).</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The island in this tool, its rates and its events are invented. The lines are straight and crowding acts at once. Real populations often answer late, pass K and swing (the notes on population cycles), and very small ones can fail to find mates. All birds are alike, none arrives from elsewhere, and there is no chance in the walk. Birds that die are drawn flying out to sea. The numbers on the sign are rounded.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cr-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, t: 0 }; S.q = Z.cur; openQ(); }
    function nice(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), q = v / p; return (q <= 1.2 ? 1.2 : q <= 1.5 ? 1.5 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 3 ? 3 : q <= 4 ? 4 : q <= 5 ? 5 : q <= 6 ? 6 : q <= 8 ? 8 : 10) * p; }
    function openQ(){
      var q = S.q, p = q.p; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      if(p.L){ var kk = Math.max(p.K || 0, p.L2 ? p.key : 0, p.N || 0); q.xm = nice(kk * (p.type === 'next' && p.K == null ? 2 : 1.4)); var top = Math.max(p.L.b0, p.L2 ? p.L2.b0 : 0, X.d(p.L, q.xm), p.L2 ? Math.min(X.d(p.L2, q.xm), X.d(p.L2, p.key) * 1.6) : 0); q.ym = nice(top * 1.12); var r = Math.abs(p.L.b0 - p.L.d0); q.pace = 1.6 / Math.max(0.05, r); }
      show(); var form = el('form', 'cr-form'), msg = el('div', 'cr-msg'), sol = el('ol', 'cr-sol'), act = el('div', 'cr-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }
      if(p.table) form.appendChild(el('div', 'cr-table', T.dataTable(p.table.cols, p.table.rows, 'Deaths in one year')));
      if(p.options || p.rows){ var many = !!p.rows, fs = el('fieldset', 'cr-ops' + (many ? ' is-many' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); (many ? p.rows.map(function(x){ return { key: x.name, t: x.name }; }) : p.options).forEach(function(o){ var l = el('label', 'cr-op', '<input type="' + (many ? 'checkbox' : 'radio') + '" name="cr-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'cr-num', '<span class="cr-lab">' + (p.type === 'gain' ? 'Your answer' : 'K') + '</span><span class="cr-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); if(!p.signed) inp.setAttribute('inputmode', 'decimal'); form.appendChild(num);
        if(p.signed){ var sg = el('button', 'cr-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.cr-in').insertBefore(sg, inp.nextSibling); } }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri cr-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; }), v = X.check(p, p.rows ? k.map(function(l){ return l.o.key; }) : inp ? inp.value : k[0] ? k[0].o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(!p.rows) k.forEach(function(l){ l.classList.add('is-no'); });
      });
      function good(l){ return p.rows ? p.key.indexOf(l.o.key) >= 0 : l.o.key === p.answer; }
      function answer(){ return p.rows ? p.key.join(' and ') : p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : (p.type === 'gain' ? '' : 'K = ') + (p.signed && p.key > 0 ? '+' : '') + X.num(p.key) + ' ' + p.unit; }
      function finish(shown){
        q.done = true; q.t = 0; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var g = num.querySelector('.cr-sg'); if(g) g.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(good(l) ? 'is-ok' : 'is-off'); if(shown && p.rows) l.inp.checked = good(l); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + answer() + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'cr-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('ecology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); run(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; goTab(EX.tab); } refHtml(); if(user) T.event('ecology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cr-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null, t: 0 }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('k');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__cr = { S: S, EX: EX, P: P, E: E, G: function(){ return G; }, busy: busy, count: sitting, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
