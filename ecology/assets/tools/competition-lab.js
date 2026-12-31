/* Competition Lab (ecology/tools/competition-lab.html): docs/tools-v2-competition-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: two species stay together when each limits itself more than it limits the other. A pond seen from above, filled by two newts, beside the graph
   of their two numbers with both lines. The student puts the point anywhere and lets go: it walks, pushed by one arrow for each species, and the pond
   fills to match. The lines are moved by their ends on the axes. Two bars say how full the pond is as each species counts it.
   Model: EcoMath.competitionLab. What is drawn is always the state P.n and the set P.p. Kit: LevlKit2 on the Tool Studio; animals: EcoArt. */
(function(){
  'use strict';
  var T = window.EcoTools, M = window.EcoMath, K = window.LevlKit2, A = window.EcoArt, X = M && M.competitionLab;
  if(!T || !X || !A) return;
  var SLUG = 'competition-lab', esc = T.esc, PI = Math.PI, rnd = A.rnd, KIN = { newt: ['newtblue', 'newtrust'], sunfish: ['sunfishblue', 'sunfishred'] };
  function up1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function oval(c, x, y, a, b, f, rot){ c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot || 0, 0, 7); c.fillStyle = f; c.fill(); }
  var C1 = '#1560BD', C2 = '#B84500', INK = '#1B2A33', SUB = ['₁', '₂'];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true;
    // p: the four numbers, as the ends e of the two lines; n: the two numbers now; s0: where the walk began; go: it walks; path: the way so far; old: the lines before a change
    var P = null;
    function fresh(id){ var q = X.set(id); return { id: id, e: X.ends(q.p), p: { K1: q.p.K1, a12: q.p.a12, K2: q.p.K2, a21: q.p.a21 }, n: q.s.slice(), s0: q.s.slice(), go: false, hold: '', wait: 0, path: [], old: null, done: false }; }

    /* ---- the stage */
    var stage = el('div', 'cl-stage'), head = K.head({ purpose: 'See when two rivals can live side by side', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cl-scene', '<svg class="cl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'cl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'cl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ cause.say(t); P.said = t; clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/\[\[\w+\||\]\]|<[^>]+>/g, ''); }, 600); }

    /* ---- controls on the picture */
    var bar = el('div', 'cl-bar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Four cases, and one species twice'); layer.el.appendChild(bar);
    var CH = X.SETS.map(function(q){ var b = el('button', 'cl-chip', '<span class="cl-l">' + q.label + '</span><span class="cl-s">' + q.short + '</span>'); b.type = 'button'; b.addEventListener('click', function(){ cue.hide(true); P = fresh(q.id); sync(); tour.did('set'); start(); T.event('ecology-tool-use', { tool: SLUG, what: 'set-' + q.id }); }); bar.appendChild(b); return b; });
    // the point: both numbers in one value, 1000 x N1 + N2
    function enc(n){ return Math.round(n[0]) * 1000 + Math.round(n[1]); } function dc(v){ return [Math.floor(v / 1000), v % 1000]; }
    function words(n){ return X.count(n[0]) + ' of newt 1 and ' + X.count(n[1]) + ' of newt 2'; }
    var kP = K.handle(layer, { key: 'eco-cl-n', label: 'How many of each newt', min: 0, max: X.MAX * 1000 + X.MAX, step: 1, value: 0, chip: false,
      at: function(){ return G && P ? [px(P.n[0]), py(P.n[1])] : [0, 0]; }, pick: function(x, y){ return enc([clamp(ux(x), 0, X.MAX), clamp(uy(y), 0, X.MAX)]); },
      keys: function(v, k, big){ var n = dc(v), d = big ? 10 : 2, q = { ArrowRight: [d, 0], ArrowLeft: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d], PageUp: [0, 10], PageDown: [0, -10], Home: [-X.MAX, 0], End: [X.MAX, 0] }[k]; return q ? enc([clamp(n[0] + q[0], 0, X.MAX), clamp(n[1] + q[1], 0, X.MAX)]) : null; },
      valuetext: function(){ return P ? words(P.n) : ''; }, onInput: function(v){ cue.hide(true); P.n = dc(v); hold('n'); placeAll(); say(X.during(P.p, P.n)); aria(); paint(); run(); }, onEnd: function(){ P.s0 = P.n.slice(); tour.did('n'); release(kP); } });
    kP.el.classList.add('is-n'); kP.knob.querySelector('.tk2-dot').innerHTML = '<svg class="tk2-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v19M2.5 12h19M9 5.500l3-3 3 3M9 18.500l3 3 3-3M5.500 9l-3 3 3 3M18.500 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var ENDS = [['x1', 0, 'K₁', 1], ['y1', 1, 'K₁/α₁₂', 1], ['x2', 0, 'K₂/α₂₁', 2], ['y2', 1, 'K₂', 2]], KE = ENDS.map(function(q){
      var h = K.handle(layer, { key: 'eco-cl-e', quiet: true, label: 'Line of newt ' + q[3] + ', its end on the axis of newt ' + (q[1] + 1), min: 20, max: X.MAX, step: 5, value: 100, at: function(v){ return G ? q[1] ? [G.x0 - off(q[0]), py(v)] : [px(v), G.y1 + off(q[0])] : [0, 0]; }, dir: function(){ return q[1] ? 90 : 0; }, pick: function(x, y){ return Math.round(clamp(q[1] ? uy(y) : ux(x), 20, X.MAX) / 5) * 5; },
        valuetext: function(v){ return Math.round(v) + ' of newt ' + (q[1] + 1); }, onStart: function(){ if(P.hold !== 'e') P.old = X.ends(P.p); }, onInput: function(v){ cue.hide(true); P.e[q[0]] = v; P.p = X.fromEnds(P.e); P.id = ''; P.n = P.s0.slice(); hold('e'); sync(); placeAll(); say(ruleText(q[3])); aria(); paint(); run(); }, onEnd: function(){ tour.did('e'); release(h); T.event('ecology-tool-use', { tool: SLUG, what: 'end-' + q[0] }); } }); h.el.classList.add('is-e', 'is-' + (q[3] === 1 ? 'a' : 'b')); return h; });
    function ruleText(i){ var a = i === 1 ? P.p.a12 : P.p.a21, j = 3 - i; return '[[' + (i === 1 ? 'a' : 'b') + '|Newt ' + i + ']] now fills the pond with ' + Math.round(i === 1 ? P.p.K1 : P.p.K2) + ' of its own, and it counts each newt ' + j + ' as ' + fa(a) + ' of itself. Let go to see who stays.'; }
    function fa(a){ return M.fixed(a, a < 1.995 && Math.abs(a * 10 - Math.round(a * 10)) > 0.02 ? 2 : 1); }
    function off(id){ // two knobs at one spot: the second end steps outward, and so does an end on which the point has come to rest
      if(!P) return 0; var X0 = id[0] === 'x', a = X0 ? 'x1' : 'y2', b = X0 ? 'x2' : 'y1', f = X0 ? px : py, d = 0; function on(k){ return P.done && P.n[X0 ? 1 : 0] === 0 && Math.abs(f(P.e[k]) - f(P.n[X0 ? 0 : 1])) < 27; }
      if(on(id)) d = 1; if(id !== a && Math.abs(f(P.e[a]) - f(P.e[b])) < 27) d = on(a) ? 2 : 1; return d * 27; }
    function placeAll(){ kP.place(); KE.forEach(function(k){ k.place(); }); }
    function hold(w){ P.hold = w; P.go = false; P.done = false; P.path = []; P.wait = 1.3; }
    function release(h){ if(h.dragging && h.dragging()) return; if(byHand){ byHand = false; P.wait = 0; start(); } else if(K.reduced()) start(); }
    var byHand = false; [kP].concat(KE).forEach(function(h){ h.el.addEventListener('pointerdown', function(){ byHand = true; }, true); });
    function held(){ return [kP].concat(KE).some(function(h){ return h.dragging(); }); }
    function start(){ P.hold = ''; P.path = [P.n.slice()]; P.done = false; P.go = true; placeAll(); if(K.reduced()){ skip(); return; } say(X.during(P.p, P.n)); aria(); paint(); run(); }
    function skip(){ for(var i = 0; i < 9000 && P.go; i++) walk(0.03, true); aria(); paint(); }
    function sync(){ var ex = !S.q; bar.hidden = !ex; CH.forEach(function(b, i){ b.setAttribute('aria-pressed', P.id === X.SETS[i].id ? 'true' : 'false'); }); kP.hide(!ex); KE.forEach(function(h, i){ h.hide(!ex); h.value(P.e[ENDS[i][0]]); }); kP.value(enc(P.n)); if(G) placeAll(); }

    /* ---- the walk. A species that the lines doom is gone once less than half a newt is left */
    function walk(d, quiet){
      var p = P.p, n = X.step(p, P.n, d), o = X.outcome(p), v = X.rate(p, n); [0, 1].forEach(function(i){ if(n[i] && n[i] < 0.5 && v[i] < 0 && (o === String(2 - i) || o === 'first' && n[1 - i] > 5)) n[i] = 0; });
      P.n = n; P.path.push(n); if(P.path.length > 1400) P.path = P.path.filter(function(q, i){ return i % 2 === 0; });
      if(Math.abs(v[0]) + Math.abs(v[1]) < 0.12 && (!n[0] || !n[1] || n[0] >= 0.5 && n[1] >= 0.5)){ var c = X.cross(p), t = !n[0] || !n[1] ? [n[0] ? p.K1 : 0, n[1] ? p.K2 : 0] : c && Math.abs(c[0] - n[0]) + Math.abs(c[1] - n[1]) < 3 ? c : n; P.n = t; P.path.push(t); P.go = false; P.done = true; P.old = null; if(!S.q){ say(X.end(p, P.n, P.s0)); kP.value(enc(P.n)); placeAll(); } }
    }
    function pace(p, n){ // years a second: quick where little happens, so the point never crawls. The graph shows direction, not time
      var v = X.rate(p, n), q = Math.hypot(v[0], v[1]) * 220 / G.xm; return clamp(36 / Math.max(q, 0.5), 0.5, 8); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt;
      if(!S.q && P.hold && !held()){ P.wait -= dt; if(P.wait <= 0){ if(P.hold === 'n') P.s0 = P.n.slice(); start(); } }
      if(!S.q && P.go && !still){ var y = dt * pace(P.p, P.n), m = Math.ceil(y / 0.05); while(m-- > 0 && P.go) walk(y / Math.ceil(y / 0.05)); kP.place(); if(!P.go) aria(); else { var w = X.during(P.p, P.n); if(w !== P.said) say(w); } } // the sentence keeps pace with the bars
      if(S.q){ S.q.t += dt; if(S.q.done) S.q.runs.forEach(function(w){ if(w.wait > 0) w.wait -= dt; else move(w, dt); }); }
      paint(); if(seen && !document.hidden && (!still || P.hold && !S.q)) raf = requestAnimationFrame(tick);
    }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    A.onload(function(){ if(G) paint(); });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (S.q.view === 'pond' ? 320 : ph ? 560 : 460) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? clamp(Math.round(vh - Math.min(top, vh * 0.4) - 88), 606, 740) : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 700, 800)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !P) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      stage.classList.toggle('is-nar', W < 900); var q = S.q, stack = W < 780 && !(H < 440 && W >= 640) && !(q && W >= 620), g = { W: W, H: H, nar: stack, small: W < 480, xm: q ? q.xm : X.MAX * 1.06, ym: q ? q.ym : X.MAX * 1.06 }; G = g; bg = null; g.top = q ? 0 : bar.offsetHeight + (stack ? 12 : 16);
      if(q && q.view === 'pond') g.box = [[0, 0, W, H]];
      else if(stack){ var hh = Math.round(q ? H * 0.42 : g.top + (H - g.top) * 0.41); g.box = [[0, 0, W, hh]]; g.card = [6, hh + 5, W - 12, H - hh - 11]; }
      else { var xi = Math.round(W * (q ? 0.44 : 0.52)); g.box = [[0, 0, xi, H]]; g.card = [xi + 12, g.top + (q ? 12 : 0), W - xi - 24, H - g.top - (q ? 24 : 12)]; }
      if(q && q.p.type === 'start'){ var b = g.box[0]; g.box = stack ? [[0, 0, W / 2, b[3]], [W / 2, 0, W / 2, b[3]]] : [[0, 0, b[2], H / 2], [0, H / 2, b[2], H / 2]]; }
      g.pic = g.box.map(function(b, i){ return pool(b, i); });
      if(g.card){ var c = g.card, sm = g.small; g.x0 = c[0] + (sm ? 46 : 62); g.x1 = c[0] + c[2] - (sm ? 14 : 24); g.y0 = c[1] + (sm ? 36 : 50); g.y1 = c[1] + c[3] - (sm ? 88 : 106); }
      kP.place(); KE.forEach(function(h){ h.place(); }); if(cue.active()) cue.place(); paint();
    }
    function px(v){ return mix(G.x0, G.x1, v / G.xm); } function py(v){ return mix(G.y1, G.y0, v / G.ym); } function ux(x){ return (x - G.x0) / (G.x1 - G.x0) * G.xm; } function uy(y){ return (G.y1 - y) / (G.y1 - G.y0) * G.ym; }
    // one pond: its water, the places in it, the two bars at its foot
    function pool(b, i){
      var sm = b[2] < 520 || b[3] < 330, tiny = b[2] < 230, o = { x: b[0], y: b[1], w: b[2], h: b[3], sm: sm, tiny: tiny, bars: S.q && !S.q.bars ? 0 : sm ? 62 : 104 }, top = b[1] + (S.q ? 0 : G.top), bot = b[1] + b[3] - o.bars - (o.bars ? sm ? 8 : 14 : 0), hh = bot - top; o.top = top; o.bot = bot; o.cx = b[0] + b[2] / 2; o.cy = top + hh * (S.q ? 0.53 : 0.52); o.rx = b[2] * 0.465; o.ry = hh * (S.q ? 0.4 : 0.44);
      var cap = S.q ? 90 : G.small ? 80 : 150; o.cap = cap; var area = PI * o.rx * o.ry * 0.76, cell = Math.sqrt(area / cap / 0.62), L = [], k = 0; o.aw = clamp(cell * 1.18, 13, 58); for(var r = -30; r <= 30; r++) for(var c = -30; c <= 30; c++){ var X0 = (c + (r % 2 ? 0.5 : 0)) * cell, Y0 = r * cell * 0.62; if(X0 * X0 / (o.rx * o.rx) + Y0 * Y0 / (o.ry * o.ry) > 0.78) continue; k++; L.push({ x: o.cx + X0 + (rnd(k, 3 + i) - 0.5) * cell * 0.34, y: o.cy + Y0 + (rnd(k, 4 + i) - 0.5) * cell * 0.2, r: rnd(k, 5 + i), a: (rnd(k, 6) - 0.5) * 1.1, f: rnd(k, 7) < 0.5, k: k }); }
      L.sort(function(p, q){ return p.r - q.r; }); o.slot = L; return o; }

    /* ================================================================ painting: the pond */
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function rim(c, o, k){ c.beginPath(); for(var i = 0; i <= 72; i++){ var a = i / 72 * 2 * PI, q = 1 + Math.sin(a * 3 + 0.7) * 0.022 + Math.sin(a * 5 + 2) * 0.018; c.lineTo(o.cx + Math.cos(a) * (o.rx * q + k), o.cy + Math.sin(a) * (o.ry * q + k * 0.8)); } c.closePath(); }
    function ground(){ return canvas(G.W, G.H, function(c){
      c.fillStyle = '#7FB35E'; c.fillRect(0, 0, G.W, G.H); G.pic.forEach(function(o, n){
        c.save(); c.beginPath(); c.rect(o.x, o.y, n || G.nar || !G.card ? o.w : G.pic.length > 1 ? o.w : o.w, o.h); c.clip(); c.fillStyle = lg(c, 0, o.y, 0, o.y + o.h, ['#9CCB74', '#84B95E', '#6FA54C']); c.fillRect(o.x, o.y, o.w, o.h); var i, x, y, sm = o.sm ? 0.6 : 1;
        for(i = 0; i < o.w * o.h / 700; i++){ x = o.x + rnd(i, 21) * o.w; y = o.y + rnd(i, 22) * o.h; c.strokeStyle = i % 2 ? 'rgba(54,110,36,.4)' : 'rgba(214,240,160,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - 5, x + (rnd(i, 23) - 0.5) * 7, y - 9); c.stroke(); } for(i = 0; i < 26; i++){ x = o.x + rnd(i, 24) * o.w; y = o.y + rnd(i, 25) * o.h; for(var k = 0; k < 5; k++) oval(c, x + Math.cos(k * 1.26) * 2.6 * sm, y + Math.sin(k * 1.26) * 2.6 * sm, 1.8 * sm, 1.8 * sm, i % 2 ? '#fff' : '#F7D9EE'); oval(c, x, y, 1.6 * sm, 1.6 * sm, '#F2C230'); }
        rim(c, o, 11 * sm); c.fillStyle = '#A88A5E'; c.fill(); rim(c, o, 5 * sm); c.fillStyle = '#CDB385'; c.fill(); rim(c, o, 0); c.fillStyle = lg(c, 0, o.cy - o.ry, 0, o.cy + o.ry, ['#6DB7BD', '#8ECDCB', '#7CC0C3']); c.fill(); c.save(); rim(c, o, 0); c.clip(); c.strokeStyle = 'rgba(20,70,80,.35)'; c.lineWidth = 12 * sm; rim(c, o, 0); c.stroke();
        for(i = 0; i < 90; i++){ var a = rnd(i, 31) * 6.28, r = Math.sqrt(rnd(i, 32)), q = (3 + rnd(i, 33) * 8) * sm; oval(c, o.cx + Math.cos(a) * r * o.rx, o.cy + Math.sin(a) * r * o.ry, q, q * 0.66, ['rgba(214,200,164,.5)', 'rgba(120,150,140,.42)', 'rgba(236,228,200,.45)'][i % 3], rnd(i, 34)); } c.restore();
        for(i = 0; i < 30; i++){ a = i / 30 * 2 * PI + rnd(i, 35) * 0.16; q = (6 + rnd(i, 36) * 10) * sm; x = o.cx + Math.cos(a) * (o.rx + 7 * sm); y = o.cy + Math.sin(a) * (o.ry + 6 * sm); if(i % 4 === 1){ for(k = 0; k < 7; k++){ c.strokeStyle = k % 2 ? '#3F7A34' : '#5C9A42'; c.lineWidth = 2.4 * sm; c.beginPath(); c.moveTo(x + (k - 3) * 3 * sm, y); c.quadraticCurveTo(x + (k - 3) * 4 * sm, y - 14 * sm, x + (k - 3) * 6 * sm, y - (22 + rnd(k, i) * 12) * sm); c.stroke(); } } else { oval(c, x, y + q * 0.2, q, q * 0.62, 'rgba(50,40,24,.35)'); oval(c, x, y, q, q * 0.62, ['#B9B2A2', '#A39B8A', '#CBC4B4'][i % 3], 0.2); oval(c, x - q * 0.25, y - q * 0.2, q * 0.4, q * 0.18, 'rgba(255,255,255,.45)'); } }
        for(i = 0; i < 5; i++){ a = [0.5, 2.5, 3.7, 5.5, 5.9][i]; q = (13 + rnd(i, 37) * 8) * sm; x = o.cx + Math.cos(a) * o.rx * 0.9; y = o.cy + Math.sin(a) * o.ry * 0.86; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, q, q * 0.62, 0, 0.4 + i, 6.2 + i); c.closePath(); c.fillStyle = i % 2 ? '#4E9A50' : '#62AE58'; c.fill(); c.strokeStyle = '#2F7038'; c.lineWidth = 1.2; c.stroke(); if(i % 2){ for(k = 0; k < 6; k++) oval(c, x + Math.cos(k * 1.05) * 4 * sm, y - 3 * sm + Math.sin(k * 1.05) * 2.6 * sm, 3.6 * sm, 2.2 * sm, '#FBE4F0', k * 1.05); oval(c, x, y - 3 * sm, 2 * sm, 1.6 * sm, '#F2C230'); } }
        c.restore(); }); }); }
    function ripples(c, o){ c.save(); rim(c, o, -2); c.clip(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; for(var i = 0; i < 7; i++){ var u = (now0 * 0.13 + rnd(i, 41)) % 1, x = o.cx + (rnd(i, 42) - 0.5) * o.rx * 1.7, y = o.cy + (rnd(i, 43) - 0.5) * o.ry * 1.6; c.globalAlpha = (1 - u) * 0.8; c.beginPath(); c.ellipse(x, y, 6 + u * o.rx * 0.14, 3 + u * o.rx * 0.08, 0, 0, 7); c.stroke(); } c.restore(); c.globalAlpha = 1; }
    function scaleOf(o, m){ var L = [1, 2, 5, 10, 20, 50]; for(var i = 0; i < L.length; i++) if(m / L[i] <= o.cap) return L[i]; return 100; }
    function animals(c, o, n, z, who){ // n / z of each are drawn, the last one paler and smaller while it comes or goes. Species 1 takes the places from one side of the list, 2 from the other
      var L = [], q = o.slot, N = q.length; [0, 1].forEach(function(s0){ var m = n[s0] / z, k = Math.min(N, Math.ceil(m - 1e-9)); for(var j = 0; j < k; j++) L.push({ p: q[s0 ? N - 1 - j : j], s: s0, a: n[s0] >= 1 && j === 0 ? 1 : clamp(m - j, 0, 1) }); }); L.sort(function(a, b){ return a.p.y - b.p.y; });
      L.forEach(function(q2){ var p = q2.p, fish = who === 'sunfish', w = o.aw * (fish ? 0.8 : q2.s ? 1.12 : 0.96) * (0.45 + 0.55 * q2.a), t = K.reduced() ? 0 : now0, dx = Math.sin(t * 0.5 + p.k) * o.aw * 0.16, dy = Math.cos(t * 0.4 + p.k * 1.7) * o.aw * 0.07, ph = K.reduced() ? 1 : Math.floor((t * 0.55 + rnd(p.k, 71)) * 8) % 8, im = A.sprite(KIN[who][q2.s], w, dpr, ph, p.k), mid = (fish ? 28 : 22) * w / 100; oval(c, p.x + dx, p.y + dy + w * 0.13, w * 0.42, w * 0.12, 'rgba(14,60,70,.2)'); c.save(); c.globalAlpha = 0.25 + 0.75 * q2.a; c.translate(p.x + dx, p.y + dy); if(!fish) c.rotate(p.a); if(p.f) c.scale(-1, 1); c.drawImage(im.v, -im.x, -im.y + mid, im.w, im.h); c.restore(); }); }

    /* ================================================================ painting: words, bars */
    function text(c, t, x, y, p, col, al, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function wide(c, t, p, wt){ c.font = (wt || 900) + ' ' + p + 'px ' + font; return c.measureText(t).width; } function fit(c, t, p, w){ var m = wide(c, t, p); return m > w ? Math.max(9, p * w / m) : p; }
    function pill(c, t, x, y, p, back, col, ln, al){ var w = wide(c, t, p) + p * 1.2, h = p * 1.75; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = back; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.6, p, col, 'center'); return w; }
    function bars(c, o, p, n, who){ // the pond as each species counts it: its own kind, then the rivals at their exchange rate. The mark is K
      var one = who === 'sunfish' ? 'sunfish' : 'newt', x = o.x + (o.sm ? 5 : 12), w = o.w - (o.sm ? 10 : 24), h = o.bars, y = o.y + o.h - h - (o.sm ? 4 : 8), rh = h / 2; rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(255,253,244,.97)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6B5A3C'; c.stroke();
      [[p.K1, p.a12, n[0], n[1], C1, C2], [p.K2, p.a21, n[1], n[0], C2, C1]].forEach(function(q, i){
        var used = q[2] + q[1] * q[3], left = q[0] - used, st = Math.abs(left) < 0.6 ? 'just full' : left > 0 ? 'room for ' + Math.round(left) : 'too full by ' + Math.round(-left), Y = y + i * rh, ps = o.sm ? 11.5 : 14.5, X0 = x + 10, BW = w - 20, lab = o.tiny ? 'As ' + one + ' ' + (i + 1) + ' counts' : 'As ' + one + ' ' + (i + 1) + ' counts: 1 ' + one + ' ' + (2 - i) + ' = ' + fa(q[1]) + ' of itself', bh = o.sm ? 9 : 17, by = Y + rh - bh - (o.sm ? 4 : 8), f = BW / (q[0] * 1.5), sw = wide(c, st, ps);
        text(c, st, X0 + BW, Y + (o.sm ? 11 : 16), ps, left > 0.6 ? q[4] : INK, 'right'); text(c, lab, X0, Y + (o.sm ? 11 : 16), fit(c, lab, ps, BW - sw - 10), q[4]);
        c.save(); rr(c, X0, by, BW, bh, bh / 2); c.fillStyle = '#E3E0D4'; c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(X0, by, q[0] * f, bh); c.fillStyle = q[4]; c.fillRect(X0, by, q[2] * f, bh); c.fillStyle = q[5]; c.fillRect(X0 + q[2] * f, by, q[1] * q[3] * f, bh); c.fillStyle = 'rgba(255,255,255,.35)'; for(var k = 0; k < BW; k += 9) if(k >= q[2] * f && k <= used * f){ c.beginPath(); c.moveTo(X0 + k, by + bh); c.lineTo(X0 + k + 6, by); c.lineTo(X0 + k + 9, by); c.lineTo(X0 + k + 3, by + bh); c.fill(); } c.restore();
        c.strokeStyle = INK; c.lineWidth = o.sm ? 2 : 3; c.beginPath(); c.moveTo(X0 + q[0] * f, by - 3); c.lineTo(X0 + q[0] * f, by + bh + 3); c.stroke(); var kt = 'K' + SUB[i] + ' ' + Math.round(q[0]), kp = o.sm ? 10.5 : 13, kw = wide(c, kt, kp) + 8; rr(c, X0 + q[0] * f + 3, by + bh / 2 - kp * 0.62, kw, kp * 1.24, 4); c.fillStyle = 'rgba(255,253,244,.95)'; c.fill(); text(c, kt, X0 + q[0] * f + 7, by + bh / 2 + 0.5, kp, INK); });
    }
    function tally(c, o, n, z, who){ var one = who === 'sunfish' ? 'sunfish' : 'newt', p = o.tiny ? 11.5 : o.sm ? 13 : 16, y = o.top + (o.sm ? 13 : 18), a = pill(c, X.count(n[0]) + (o.tiny ? '' : ' of ' + one + ' 1'), o.x + 8, y, p, C1, '#fff', null, 'left'); pill(c, X.count(n[1]) + (o.tiny ? '' : ' of ' + one + ' 2'), o.x + 14 + a, y, p, C2, '#fff', null, 'left'); var lf = S.q && !G.card; if(z > 1) pill(c, '1 drawn = ' + z, lf ? o.x + 8 : o.x + o.w - 8, o.sm ? o.bot - 10 : o.bot - 14, o.sm ? 10.5 : 12.5, 'rgba(255,253,244,.95)', INK, null, lf ? 'left' : 'right'); }

    /* ---- the graph */
    function tick0(m, n){ var r = m / n, p = Math.pow(10, Math.floor(Math.log10(r))), q = r / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
    function frame(c, who){
      var k = G.card, sm = G.small, one = who === 'sunfish' ? 'sunfish' : 'newt', v, d = tick0(G.xm, sm ? 4 : 5); rr(c, k[0], k[1], k[2], k[3], 16); c.fillStyle = '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(43,59,68,.55)'; c.stroke();
      for(v = 0; v <= G.xm; v += d){ c.strokeStyle = 'rgba(43,59,68,.11)'; c.lineWidth = 1; if(v){ c.beginPath(); c.moveTo(px(v), G.y0); c.lineTo(px(v), G.y1); c.stroke(); } text(c, X.num(v), px(v), G.y1 + (sm ? 21 : 25), sm ? 10.5 : 12.5, '#5A676E', 'center', 800); } d = tick0(G.ym, sm ? 4 : 5); for(v = d; v <= G.ym; v += d){ c.strokeStyle = 'rgba(43,59,68,.11)'; c.beginPath(); c.moveTo(G.x0, py(v)); c.lineTo(G.x1, py(v)); c.stroke(); text(c, X.num(v), G.x0 - (sm ? 15 : 19), py(v), sm ? 10.5 : 12.5, '#5A676E', 'right', 800); }
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x0, G.y0 - 8); c.lineTo(G.x0, G.y1); c.lineTo(G.x1 + 6, G.y1); c.stroke(); text(c, 'How many of ' + one + ' 2, N₂', k[0] + 12, k[1] + (sm ? 14 : 19), sm ? 12 : 14, C2); text(c, 'How many of ' + one + ' 1, N₁', G.x1, k[1] + k[3] - (sm ? 11 : 14), sm ? 12 : 14, C1, 'right'); }
    function lines(c, e, o){ // o: hide1, hide2, names, ghost, u (how much of the lines is drawn)
      o = o || {}; var u = o.u == null ? 1 : o.u; [[1, [0, e.y1], [e.x1, 0], C1], [2, [0, e.y2], [e.x2, 0], C2]].forEach(function(q){ if(o['hide' + q[0]]) return; var same = Math.abs(e.x1 - e.x2) < 0.5 && Math.abs(e.y1 - e.y2) < 0.5; c.beginPath(); c.moveTo(px(q[1][0]), py(q[1][1])); c.lineTo(px(mix(q[1][0], q[2][0], u)), py(mix(q[1][1], q[2][1], u))); c.strokeStyle = q[3]; c.globalAlpha = o.ghost ? 0.45 : 1; c.lineWidth = o.ghost ? 2 : G.small ? 3.6 : 5; c.lineCap = same ? 'butt' : 'round'; c.setLineDash(o.ghost ? [5, 6] : same && q[0] === 2 ? [14, 14] : []); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }); }
    function endTags(c, e, o){ // names at the ends. Where two ends are near, their names go to opposite sides
      o = o || {}; G.tags = []; var sm = G.small, p = sm ? 12 : 14, yL = [['K₂', e.y2, C2, 'y2'], ['K₁/α₁₂', e.y1, C1, 'y1']].filter(function(q){ return !(o.no && o.no[q[3]]); }), xL = [['K₁', e.x1, C1, 'x1'], ['K₂/α₂₁', e.x2, C2, 'x2']].filter(function(q){ return !(o.no && o.no[q[3]]); }); yL.sort(function(a, b){ return b[1] - a[1]; }); xL.sort(function(a, b){ return a[1] - b[1]; });
      yL.forEach(function(q, i){ var y = py(q[1]) + (i ? 1 : -1) * (sm ? 15 : 18), w0 = pill(c, q[0] + (o.val ? ' = ' + X.num(M.round(q[1], 1)) : ''), G.x0 + (sm ? 15 : 18), clamp(y, G.y0 - (sm ? 8 : 12), G.y1 - 14), p, '#FFFDF6', q[2], q[2], 'left'); G.tags.push([G.x0 + (sm ? 15 : 18), clamp(y, G.y0 - (sm ? 8 : 12), G.y1 - 14) - p, w0, p * 2]); });
      var y0 = G.y1 + (!S.q && Math.max(off('x1'), off('x2')) ? sm ? 53 : 62 : sm ? 42 : 50), xs = xL.map(function(q){ return px(q[1]); }), W = xL.map(function(q){ return wide(c, q[0] + (o.val ? ' = ' + X.num(M.round(q[1], 1)) : ''), p) + p * 1.2; }); if(xs.length > 1){ var need = (W[0] + W[1]) / 2 + 4, gap = xs[1] - xs[0]; if(gap < need){ xs[0] -= (need - gap) / 2; xs[1] += (need - gap) / 2; } var over = xs[1] + W[1] / 2 - (G.card[0] + G.card[2] - 4); if(over > 0){ xs[1] -= over; if(xs[1] - xs[0] < need) xs[0] = xs[1] - need; } } xL.forEach(function(q, i){ pill(c, q[0] + (o.val ? ' = ' + X.num(M.round(q[1], 1)) : ''), xs[i], y0, p, 'rgba(255,253,246,.94)', q[2], q[2], null); }); }
    function badge(c, t, n){ // the letter of a start, beside its point and clear of the names of the ends
      var sm = G.small, p = sm ? 12 : 14, x = px(n[0]), y = py(n[1]), d = sm ? 16 : 20, w = p * 1.1, at0 = [[d, -d * 0.6], [d, d * 0.8], [-d, -d * 0.8], [d * 0.2, -d * 1.4], [d * 0.2, d * 1.4], [d * 2, 0]].filter(function(q){ return x + q[0] - w > G.x0 - 14 && y + q[1] + w < G.y1 + 6 && !(G.tags || []).some(function(r){ return x + q[0] + w > r[0] && x + q[0] - w < r[0] + r[2] && y + q[1] + w > r[1] && y + q[1] - w < r[1] + r[3]; }); })[0] || [d, -d * 0.6]; pill(c, t, x + at0[0], y + at0[1], p, INK, '#fff'); }
    function trail(c, path, s0){ if(!path || !path.length) return; c.beginPath(); path.forEach(function(q){ c.lineTo(px(q[0]), py(q[1])); }); c.strokeStyle = 'rgba(27,42,51,.75)'; c.lineWidth = G.small ? 2.4 : 3; c.lineJoin = 'round'; c.stroke(); var a = s0 || path[0]; oval(c, px(a[0]), py(a[1]), 5, 5, '#8A979E'); }
    function arrow(c, x, y, dx, dy, col){ var L = Math.hypot(dx, dy); if(L < 3) return; var ux0 = dx / L, uy0 = dy / L, h = Math.min(12, L * 0.6), X1 = x + dx, Y1 = y + dy; [['#fff', 9], [col, 5]].forEach(function(q){ c.strokeStyle = c.fillStyle = q[0]; c.lineWidth = q[1]; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, y); c.lineTo(X1 - ux0 * h * 0.8, Y1 - uy0 * h * 0.8); c.stroke(); var b = q[1] > 6 ? 2 : 0; c.beginPath(); c.moveTo(X1 + ux0 * b, Y1 + uy0 * b); c.lineTo(X1 - ux0 * (h + b) - uy0 * (h * 0.7 + b), Y1 - uy0 * (h + b) + ux0 * (h * 0.7 + b)); c.lineTo(X1 - ux0 * (h + b) + uy0 * (h * 0.7 + b), Y1 - uy0 * (h + b) - ux0 * (h * 0.7 + b)); c.closePath(); c.fill(); }); }
    function push(c, p, n, r0){ // one arrow for each species: right or left, up or down
      var v = X.rate(p, n), f = function(x, m){ return Math.abs(x) < 0.12 ? 0 : (x > 0 ? 1 : -1) * (r0 + 14 + 40 * Math.min(1, Math.abs(x) / (m * 0.12))); }, x = px(n[0]), y = py(n[1]), a = f(v[0], G.xm), b = f(v[1], G.ym); if(n[0]) arrow(c, x, y, clamp(a, G.x0 - x + 2, G.x1 - x), 0, C1); if(n[1]) arrow(c, x, y, 0, clamp(-b, G.y0 - 10 - y, G.y1 - y - 2), C2); }
    function meet(c, p){ var o = X.outcome(p), q = X.cross(p); if(!q) return; c.beginPath(); c.arc(px(q[0]), py(q[1]), G.small ? 6 : 8, 0, 7); c.fillStyle = o === 'both' ? INK : '#FFFDF6'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }

    function paint(){
      if(!G || !P) return; var c = cx, q = S.q; if(!bg) bg = ground(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(q){ problem(c, q); return; }
      var o = G.pic[0], z = G.small ? 5 : 2; ripples(c, o); animals(c, o, P.n, z, 'newt'); tally(c, o, P.n, z, 'newt'); bars(c, o, P.p, P.n, 'newt');
      frame(c, 'newt'); if(P.old) lines(c, P.old, { ghost: true }); lines(c, P.e); if(P.done) meet(c, P.p); trail(c, P.path, P.s0); push(c, P.p, P.n, G.small ? 14 : 18); endTags(c, P.e, { val: true });
    }

    /* ================================================================ painting: a question */
    function nice(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), q = v / p, L = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < L.length; i++) if(q <= L[i] + 1e-9) return L[i] * p; return 10 * p; }
    function prep(q){
      var p = q.p, x = p.p, e = X.ends(x), f = p.z ? X.ends(p.z) : e, n = p.n || [0, 0]; q.view = p.type === 'room' ? 'pond' : 'graph'; q.bars = false; q.e = e; q.xm = nice(Math.max(e.x1, e.x2, f.x1, f.x2, n[0]) * 1.03) * 1.05; q.ym = nice(Math.max(e.y1, e.y2, f.y1, f.y2, n[1]) * 1.03) * 1.05; q.runs = [];
      q.at = p.type === 'start' ? p.s : p.type === 'out' ? [[x.K1 * 0.7, x.K2 * 0.1], [x.K1 * 0.1, x.K2 * 0.7]].map(function(s0){ return s0.map(function(v){ return Math.max(2, Math.round(v)); }); }) : p.type === 'cross' ? [[Math.round(x.K1 * 0.1), Math.round(x.K2 * 0.9)]] : p.type === 'save' ? [p.L === 1 ? [Math.max(2, Math.round(x.K1 * 0.05)), x.K2] : [x.K1, Math.max(2, Math.round(x.K2 * 0.05))]] : p.type === 'line' ? [(p.ask === 'own') === (p.i === 1) ? [0, 0.01] : [0, 0]] : [n];
      if(p.type === 'line'){ var far = p.i === 1 ? [0, e.y1] : [e.x2, 0], own = p.i === 1 ? [x.K1, 0] : [0, x.K2]; q.from = p.ask === 'own' ? far : own; q.to = p.ask === 'own' ? own : far; q.at = [q.from]; }
    }
    function release2(q){ var p = q.p; if(/move|out|cross|start|save/.test(p.type)) q.runs = q.at.map(function(n){ return { p: p.z || p.p, n: n.slice(), s0: n.slice(), path: [n.slice()], wait: p.type === 'move' ? 0.2 : 1.1, go: true }; }); if(K.reduced()) q.runs.forEach(function(w){ w.wait = 0; for(var i = 0; i < 9000 && w.go; i++) stride(w, 0.03); }); }
    function stride(w, d){ var n = X.step(w.p, w.n, d), v = X.rate(w.p, n), o = X.outcome(w.p), m = Math.max(G.xm, G.ym); [0, 1].forEach(function(i){ if(n[i] && n[i] < 0.5 && v[i] < 0 && (o === String(2 - i) || o === 'first' && n[1 - i] > 5)) n[i] = 0; }); w.n = n; w.path.push(n); if(Math.abs(v[0]) + Math.abs(v[1]) < m * 0.0004 && (!n[0] || !n[1] || n[0] >= 0.5 && n[1] >= 0.5)){ var c = X.cross(w.p); if(!n[0] || !n[1]) w.n = [n[0] ? w.p.K1 : 0, n[1] ? w.p.K2 : 0]; else if(c && o === 'both') w.n = c; w.path.push(w.n); w.go = false; } }
    function move(w, dt){ if(!w.go || K.reduced()) return; var y = dt * pace(w.p, w.n), m = Math.ceil(y / 0.05); for(var i = 0; i < m && w.go; i++) stride(w, y / m); }
    function problem(c, q){
      var p = q.p, who = p.w.k, d = q.done, still = K.reduced(), u = d ? still ? 1 : ease(q.t / 1) : 0, e = q.e, now = q.at.map(function(n, i){ return q.runs[i] ? q.runs[i].n : n; }), sm = G.small, one = p.w.one;
      if(p.type === 'line'){ now = [d && u > 0.5 ? q.to : q.from]; } if(p.type === 'save' && d) e = { x1: 0 }, ['x1', 'y1', 'x2', 'y2'].forEach(function(k){ e[k] = mix(q.e[k], X.ends(p.z)[k], u); });
      var most = Math.max.apply(null, q.at.concat([[p.p.K1, 0], [0, p.p.K2]]).concat(p.type === 'line' ? [q.from, q.to] : []).concat(p.n ? [p.n] : []).map(function(n){ return n[0] + n[1]; }).concat([Math.max(p.p.K1, p.p.K2) * 1.25])); G.pic.forEach(function(o, i){ var z = scaleOf(o, most), n = now[i] || now[0]; ripples(c, o); animals(c, o, n, z, who); if(q.at.length > 1){ var t = p.type === 'start' ? up1(p.w.place) + ' ' + 'AB'[i] : 'Start ' + 'AB'[i]; var slim = p.type === 'start' && o.w < 380; /* no room beside the two counts: the name goes under them */ pill(c, t, slim ? o.x + 8 : o.x + o.w - 8, o.y + (slim ? 37 : o.sm ? 13 : 18), o.tiny ? 11.5 : o.sm ? 12.5 : 15, INK, '#fff', null, slim ? 'left' : 'right'); } tally(c, o, n, z, who); if(q.bars) bars(c, o, p.p, n, who); });
      if(G.pic.length > 1){ c.fillStyle = 'rgba(255,255,255,.9)'; var b = G.box[1]; if(G.nar) c.fillRect(b[0] - 1.5, 0, 3, b[3]); else c.fillRect(0, b[1] - 1.5, b[2], 3); }
      if(!G.card) return; frame(c, who);
      if(p.type === 'line'){
        var no = { x1: 1, y1: 1, x2: 1, y2: 1 }, mine = p.i === 1 ? { own: 'x1', far: 'y1' } : { own: 'y2', far: 'x2' }; if(p.ask === 'alpha' || d){ no[mine.own] = 0; no[mine.far] = 0; } else no[p.ask === 'own' ? mine.far : mine.own] = 0;
        if(p.ask === 'alpha') lines(c, e, { hide1: p.i !== 1, hide2: p.i !== 2 }); else if(d){ var A0 = q.from, Z0 = q.to; c.beginPath(); c.moveTo(px(A0[0]), py(A0[1])); c.lineTo(px(mix(A0[0], Z0[0], u)), py(mix(A0[1], Z0[1], u))); c.strokeStyle = p.i === 1 ? C1 : C2; c.lineWidth = sm ? 3.6 : 5; c.lineCap = 'round'; c.stroke(); }
        [q.from].concat(d || p.ask === 'alpha' ? [q.to] : []).forEach(function(n){ oval(c, px(n[0]), py(n[1]), sm ? 6 : 8, sm ? 6 : 8, p.i === 1 ? C1 : C2); }); if(!d && p.ask !== 'alpha'){ var ax = q.to[0] > 0; text(c, '?', ax ? (G.x0 + G.x1) / 2 : G.x0 + 26, ax ? G.y1 - 28 : (G.y0 + G.y1) / 2, sm ? 32 : 44, p.i === 1 ? C1 : C2, 'center'); } endTags(c, q.e, { val: true, no: no }); return; }
      var show = d || p.type === 'move' || p.type === 'save'; if(!show){ G.tags = []; text(c, '?', (G.x0 + G.x1) / 2, (G.y0 + G.y1) / 2, sm ? 44 : 64, 'rgba(27,42,51,.35)', 'center'); q.at.forEach(function(n, i){ oval(c, px(n[0]), py(n[1]), sm ? 5 : 7, sm ? 5 : 7, INK); if(q.at.length > 1) badge(c, 'AB'[i], n); }); return; }
      if(p.type === 'save' && d) lines(c, q.e, { ghost: true }); lines(c, e, { u: /move|save/.test(p.type) ? 1 : u }); if(d && u === 1 && p.type !== 'move') meet(c, p.z || p.p); now.forEach(function(n, i){ var w = q.runs[i]; if(w) trail(c, w.path, w.s0); }); endTags(c, e, { val: true });
      now.forEach(function(n, i){ var w = q.runs[i]; if(d && w && w.go && w.wait <= 0) push(c, w.p, n, sm ? 6 : 8); oval(c, px(n[0]), py(n[1]), sm ? 7 : 9, sm ? 7 : 9, '#fff'); oval(c, px(n[0]), py(n[1]), sm ? 5 : 7, sm ? 5 : 7, INK); if(q.at.length > 1) badge(c, 'AB'[i], q.at[i]); });
    }
    function aria(){
      if(S.q){ var q = S.q.p; cv.setAttribute('aria-label', up1(q.w.place) + ' with two kinds of ' + q.w.one + (q.n ? ', ' + q.n[0] + ' and ' + q.n[1] : '') + '. ' + (S.q.view === 'pond' ? '' : q.type === 'move' || q.type === 'save' ? 'The two lines with the numbers of the question.' : 'A graph that is filled in after your answer.')); return; }
      var a = X.used(P.p, 1, P.n), b = X.used(P.p, 2, P.n); cv.setAttribute('aria-label', 'A pond with ' + words(P.n) + '. As newt 1 counts, ' + Math.round(a) + ' of ' + Math.round(P.p.K1) + ' places are taken. As newt 2 counts, ' + Math.round(b) + ' of ' + Math.round(P.p.K2) + '. Beside it the graph with both lines.'); }

    function show(){ G = null; sync(); layout(true); aria(); run(); }
    function home(){ if(!P) P = fresh('both'); show(); say(P.done ? X.end(P.p, P.n, P.s0) : 'Drag the point to put newts in the pond, and let go. Each newt pushes it its own way.'); cue.hide(false); if(!K.used('eco-cl-n')) cue.show(); refHtml(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function atEl(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'eco-cl-n', text: 'Drag me, then let go', side: 'right', at: function(){ var a = atEl(kP.knob); return [a[0], a[1] + 16]; } });
    var tour = K.tour({ key: 'eco-cl', label: 'Show me how', steps: [
      { id: 'n', text: 'Drag the point: right for more of newt 1, up for more of newt 2. Let go and see where it walks.', target: function(){ return kP.knob; } },
      { id: 'set', text: 'Try another pair of newts. The same start can end quite differently.', target: function(){ return CH[3]; } },
      { id: 'e', text: 'Drag the end of a line. Can you find ends that let both newts stay?', target: function(){ return KE[1].knob; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ P = fresh('both'); home(); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'cl-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">The lines</h3><p>On its own line a species stands still: its room is just full. Inside the line it grows, outside it shrinks. Line 1 runs from K₁ on its own axis to K₁/α₁₂ on the other. Line 2 runs from K₂ to K₂/α₂₁.</p><p>α₁₂ is the effect <b>on</b> species 1 <b>of</b> one individual of species 2.</p>' +
        '<h3 class="ls-title-l">Who stays</h3><p><b>Both,</b> if each K is the inner end on its own axis: K₁ &lt; K₂/α₂₁ and K₂ &lt; K₁/α₁₂. Each species then limits itself more than it limits the other. <b>The first one there,</b> if each K is the outer end. <b>One of them always,</b> if its line lies outside on both axes.</p>' +
        '<h3 class="ls-title-l">The equations</h3><p>d<i>N</i>₁/d<i>t</i> = <i>r</i>₁<i>N</i>₁ (1 − (<i>N</i>₁ + α₁₂<i>N</i>₂)/K₁), and the same for species 2 with the numbers swapped.</p>' +
        '<h3 class="ls-title-l">In real life</h3><p>Thomas Park kept two species of flour beetle together in jars of flour. One always died out, and in some climates it was not the same one in every jar (from the notes). The numbers in this tool are not his.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The newts, the sunfish and all numbers are invented. Both newts have the same growth rate <i>r</i> here. <i>r</i> sets the pace and bends the path. It can change the winner only near the border between two starts in the first come case. α and K stay the same at all numbers, crowding acts at once, and there is no chance in the walk. A losing species counts as gone when less than half an animal is left. The point moves faster where little happens, so the graph shows direction, not time.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, t: 0 }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; prep(q); s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      show(); var form = el('form', 'cl-form'), msg = el('div', 'cl-msg'), sol = el('ol', 'cl-sol'), act = el('div', 'cl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }
      if(p.options){ var fs = el('fieldset', 'cl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'cl-op', '<input type="radio" name="cl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'cl-num', '<span class="cl-lab">Your answer</span><span class="cl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); if(!p.signed) inp.setAttribute('inputmode', 'decimal'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri cl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; }), v = X.check(p, inp ? inp.value : k[0] ? k[0].o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); k.forEach(function(l){ l.classList.add('is-no'); });
      });
      function good(l){ return l.o.key === p.answer; }
      function answer(){ return p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.num(p.key) + (p.unit ? ' ' + p.unit : ''); }
      function finish(shown){
        q.done = true; q.t = 0; q.bars = /move|room/.test(p.type); chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(good(l) ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + answer() + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'cl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('ecology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); release2(q); aria(); run(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!P) P = fresh('both'); P.go = false; P.hold = ''; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; home(); } refHtml(); if(user) T.event('ecology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__cl = { S: S, P: function(){ return P; }, G: function(){ return G; }, px: function(n){ return [px(n[0]), py(n[1])]; }, said: function(){ return P.said; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
