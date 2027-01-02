/* Two Draws Lab (intropsychology/tools/two-draws-lab.html): docs/tools-v2-two-draws-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: chance at the front door decides who the result is about; chance at the inner door decides if you may name a cause.

   120 townspeople stand on a square. The color of the shirt shows how keen each one is. 60 walk through the front door, then into two rooms; each door
   has its own switch: people go as they like, or a hat draws names. The ruler splits the gap that was found into what each door did.
   F holds where everybody is drawn (tweened); S.st is what is set. Averages, bars and the ruler read the people who stand there.
   Model: IpsMath.twoDrawsLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, X = M && M.twoDrawsLab;
  if(!T || !X) return;
  var SLUG = 'two-draws-lab', PEOPLE = X.town();
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', FRONT = '#0B6A5E', INNER = '#A3206B', FOUND = '#5B2A86'; // each door has one color, in the picture, on the ruler and in the words
  function keen(m){ var t = clamp((m + 1.7) / 3.4, 0, 1); return t < 0.5 ? hex('#2C78C4', '#F4E3B0', t * 2) : hex('#F4E3B0', '#D22F1E', t * 2 - 1); }

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function front(c, x, y, w, h, i){ var wa = ['#F3E2C2', '#E8CFAE', '#F6EAD8', '#DDC9B4', '#EAD9C9'][i % 5], ro = ['#B34E30', '#8E4B32', '#6D5A78', '#A8402A'][i % 4], k, n = Math.max(1, Math.round(w / 26)); box(c, x, y - h, w, h, wa); poly(c, [x - 3, y - h, x + w * 0.12, y - h - 13, x + w * 0.88, y - h - 13, x + w + 3, y - h], ro); for(k = 0; k < n; k++) box(c, x + (k + 0.5) * w / n - 5, y - h + 6, 10, Math.min(13, h * 0.4), '#7FB0CE'); box(c, x + w * 0.44, y - h * 0.42, 10, h * 0.42, '#6E4326'); }
  function hat(c, x, y, s, up){ // a top hat upside down on a small table, with slips of paper; up: how far a slip is out
    box(c, x - 19 * s, y - 13 * s, 38 * s, 4.5 * s, '#8A5A30'); box(c, x - 15 * s, y - 9 * s, 3.5 * s, 11 * s, '#6E4524'); box(c, x + 11.5 * s, y - 9 * s, 3.5 * s, 11 * s, '#6E4524');
    [[-6, -4, -0.3], [1, -7, 0.15], [7, -4, 0.4]].forEach(function(q, i){ c.save(); c.translate(x + q[0] * s, y - 36 * s + q[1] * s * 0.6 - (i === 1 ? up * 20 * s : 0)); c.rotate(q[2]); box(c, -5 * s, -6 * s, 10 * s, 12 * s, '#FFFDF4'); box(c, -3 * s, -2.5 * s, 6 * s, 1.3 * s, '#8593A0'); box(c, -3 * s, 0.6 * s, 4.5 * s, 1.3 * s, '#8593A0'); c.restore(); });
    poly(c, [x - 13 * s, y - 35 * s, x + 13 * s, y - 35 * s, x + 10 * s, y - 13 * s, x - 10 * s, y - 13 * s], '#20242E'); poly(c, [x - 12.4 * s, y - 31 * s, x + 12.4 * s, y - 31 * s, x + 11.8 * s, y - 26 * s, x - 11.8 * s, y - 26 * s], '#C8413B'); c.beginPath(); c.ellipse(x, y - 35 * s, 18 * s, 3.6 * s, 0, 0.0, Math.PI); c.lineWidth = 3.4 * s; c.strokeStyle = '#2E3441'; c.stroke();
  }
  function welcome(c, x, y, s){ box(c, x - 1.6 * s, y - 30 * s, 3.2 * s, 32 * s, '#7A5230'); rr(c, x - 21 * s, y - 42 * s, 42 * s, 21 * s, 4 * s, '#FFF6DC'); c.lineWidth = 2 * s; c.strokeStyle = '#7A5230'; c.stroke(); poly(c, [x - 12 * s, y - 34.5 * s, x + 3 * s, y - 34.5 * s, x + 3 * s, y - 39 * s, x + 14 * s, y - 31.5 * s, x + 3 * s, y - 24 * s, x + 3 * s, y - 28.5 * s, x - 12 * s, y - 28.5 * s], '#3F7D4E'); }
  // drawn people (assets/course/people/, scripts/people/drawn); the white shirts are colored by keenness
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null, WHO = [['adult-cW', 'adult-shirt'], ['female2-cX', 'female2-shirt'], ['adult2-cW', 'adult2-shirt'], ['female-cX', 'female-shirt']];
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }
  function kind(i){ return [i % 4, Math.floor(i / 4) % 2]; } // which of four people, and whether mirrored
  function person(c, i, h, dpr){
    var k = kind(i), im = pic(WHO[k[0]][0]), mk = pic(WHO[k[0]][1]), w = h * 0.4; dot(c, 0, -1, h * 0.17, h * 0.04, 'rgba(20,24,34,.28)'); if(!im || !mk) return; var n = document.createElement('canvas'), d = n.getContext('2d'); n.width = Math.ceil(w * dpr * 2); n.height = Math.ceil(h * dpr * 2);
    d.drawImage(mk, 0, 0, n.width, n.height); d.globalCompositeOperation = 'source-in'; d.fillStyle = keen(PEOPLE[i].m); d.fillRect(0, 0, n.width, n.height); // the white shirt takes the color through its own mask, folds and all
    if(k[1]) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.globalCompositeOperation = 'multiply'; c.drawImage(n, -w / 2, -h, w, h); c.globalCompositeOperation = 'source-over';
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: null }, dpr = 1, font = 'sans-serif', bg = null, seedAt = 41;
    function rng(){ seedAt = (seedAt * 48271) % 2147483647; return M.rng(seedAt); }
    function state(o, extra){ return Object.assign({ o: o, front: o.front, inner: o.inner, n: o.n, stage: 3, heap: null }, extra || {}); }
    var EX = state(X.study('self', 'self', X.BIG, M.rng(12))); S.st = EX;

    /* ---- the stage */
    var stage = el('div', 'td-stage'), head = K.head({ purpose: 'Two doors, two draws. What does each one do?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'td-row'), size = el('div', 'td-seg td-size'); size.setAttribute('role', 'radiogroup'); size.setAttribute('aria-label', 'How many people take part');
    function seg(host, items, on){ var B = {}; items.forEach(function(it){ var b = el('button', 'td-sb', it[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.addEventListener('click', function(){ if(b.getAttribute('aria-checked') !== 'true') on(it[0]); }); b.addEventListener('keydown', function(e){ if(/^Arrow/.test(e.key)){ e.preventDefault(); var o = items.filter(function(x){ return x[0] !== it[0]; })[0]; on(o[0]); B[o[0]].focus(); } }); host.appendChild(b); B[it[0]] = b; }); return { value: function(v){ items.forEach(function(it){ var y = it[0] === v; B[it[0]].setAttribute('aria-checked', y ? 'true' : 'false'); B[it[0]].tabIndex = y ? 0 : -1; }); }, el: B }; }
    var sSize = seg(size, [[X.BIG, '60 people'], [X.TINY, '10 people']], function(n){ var o = S.st; o.n = n; first(); fresh(); });
    function rb(t, icon, fn){ var b = el('button', 'td-b', K.icon(icon) + '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bOne = rb('Run it again', 'again', function(){ first(); fresh(); use('again'); }), bMany = rb('Run it 100 times', 'play', function(){ first(); hundred(); use('hundred'); }); var key = el('p', 'td-key', '<span>Shirts: a little keen</span><i aria-hidden="true"></i><span>very keen</span>'); key.lastChild.previousSibling.style.background = 'linear-gradient(90deg,' + [-1.7, -0.85, 0, 0.85, 1.7].map(keen).join() + ')';
    [size, key, bOne, bMany].forEach(function(x){ row.appendChild(x); });
    var scene = el('div', 'td-scene', '<svg class="td-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="td-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    function door(cls, q, on){ var d = el('div', 'td-door ' + cls), g = el('div', 'td-seg'); d.appendChild(el('span', 'td-dq', q)); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', q); d.appendChild(g); layer.el.appendChild(d); var o = seg(g, [['self', 'as they like'], ['hat', 'the hat draws']], on); o.box = d; o.q = d.firstChild; return o; }
    var dF = door('is-front', 'Who comes in?', function(v){ setDoor('front', v); }), dI = door('is-inner', 'Who takes the course?', function(v){ setDoor('inner', v); });
    var signs = el('div', 'td-signs'), SG = {}; signs.setAttribute('role', 'group'); signs.setAttribute('aria-label', 'What this study may claim'); [['cause', 'The course is the cause'], ['all', 'True for the whole town']].forEach(function(k){ var d = el('div', 'td-sign is-' + k[0], '<b>' + k[1] + '</b><em></em>'); signs.appendChild(d); SG[k[0]] = d; }); scene.appendChild(signs);
    var below = el('div', 'td-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'td-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }
    function use(w){ T.event('intropsychology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q) S.q.touched(); }
    function sync(){ var o = S.st, q = S.q, on = !q || q.p.type === 'fix' && !q.done; dF.value(o.front); dI.value(o.inner); sSize.value(o.n); [dF, dI].forEach(function(d){ d.box.hidden = !on; }); var L = q && q.p.pic.labels; dI.q.textContent = L ? 'Who gets which group?' : 'Who takes the course?'; }

    /* ---- running a study: everybody home, 60 through the front door, into the rooms, then the test */
    function setDoor(w, v){ var o = S.st; o[w] = v; first(); tour.did(w); use(w + '-' + v); if(w === 'inner' && o.stage >= 1 && o.o.front === o.front && o.o.n === o.n){ o.o = X.study(o.front, v, o.n, rng(), o.o.inside); o.stage = 3; o.heap = null; sync(); film(['hall', 'rooms', 'score']); } else fresh(); }
    function fresh(){ var o = S.st; o.o = X.study(o.front, o.inner, o.n, rng()); o.stage = 3; o.heap = null; sync(); film(['home', 'hall', 'rooms', 'score']); }
    function hundred(){ var o = S.st; o.heap = X.many(o.front, o.inner, o.n, 100, rng()); F.heap = 0; if(K.reduced()){ F.heap = 1; paint(); } else run(); words(); }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; }
    function ruled(){ return !S.q || S.q.p.type !== 'doors'; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, dr = !dF.box.hidden, H = (ph ? 384 : 430) + (dr ? (ph ? 118 : 60) : 0) + (ruled() ? (ph ? 96 : 112) : 0) + (S.q ? 0 : ph ? 66 : 0);
      if(!S.q) H = Math.max(H, Math.min(ph ? 680 : 800, vh - 250)); scene.style.height = H + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var nar = W < 620, dr = !dF.box.hidden, sg = !S.q, side = sg && !nar, g = { W: W, H: H, nar: nar, tall: nar }, top = dr ? (nar ? 118 : 60) : 0, rh = ruled() ? (nar ? 96 : 112) : 0, sh = sg && nar ? 70 : 0, y1 = H - rh - sh, h = y1 - top, wall = nar ? 9 : 13, bar = nar ? 25 : 32; g.top = top; g.wall = wall; g.bar = bar;
      if(nar){ var a = Math.round(h * 0.4), b = Math.round(h * 0.24); g.sq = [0, top, W, a]; g.hall = [0, top + a + wall, W, b]; var ry = top + a + b + 2 * wall, rhh = y1 - ry, rw = (W - wall) / 2; g.rc = [0, ry, rw, rhh]; g.rr = [rw + wall, ry, rw, rhh]; g.d1 = [W / 2, top + a + wall / 2]; g.dc = [rw * 0.5, ry - wall / 2]; g.dr = [rw * 1.5 + wall, ry - wall / 2]; }
      else { var aw = Math.round(W * 0.4), bw = Math.round(W * 0.18), rx = aw + bw + 2 * wall, rwd = W - rx, hh = (h - wall) / 2; g.sq = [0, top, aw, h]; g.hall = [aw + wall, top, bw, h]; g.rc = [rx, top, rwd, hh]; g.rr = [rx, top + hh + wall, rwd, hh]; g.d1 = [aw + wall / 2, top + h * 0.6]; g.dc = [rx - wall / 2, top + hh * 0.66]; g.dr = [rx - wall / 2, top + hh + wall + hh * 0.66]; }
      g.ph = clamp(Math.sqrt(g.sq[2] * (g.sq[3] - bar) / X.SIZE) * (nar ? 1.42 : 1.34), 19, 60); g.gap = nar ? 40 : 58;
      var gw = side ? Math.max(270, Math.min(400, W * 0.31)) : 0; g.ru = rh ? [0, y1, W - gw, rh] : null; signs.hidden = !sg; signs.style.cssText = side ? 'right:0;bottom:0;width:' + gw + 'px;height:' + rh + 'px' : 'left:0;right:0;bottom:0;height:' + sh + 'px';
      if(dr){ if(nar){ dF.box.style.cssText = 'left:8px;top:4px;width:' + (W - 16) + 'px'; dI.box.style.cssText = 'left:8px;top:61px;width:' + (W - 16) + 'px'; } else { var half = (W - 36) / 2; dF.box.style.cssText = 'left:12px;top:7px;width:' + half + 'px'; dI.box.style.cssText = 'left:' + (24 + half) + 'px;top:7px;width:' + half + 'px'; } }
      G = g; bg = null; SPR = {}; slots(); jump(); if(cue.active()) cue.place(); paint();
    }
    function grid(R, n, seed){ var w = R[2] - 12, h = R[3] - G.bar - 6, k = G.ph, cols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * w / h * 1.5)))), rows = Math.max(1, Math.round(n / cols)), out = [], i = 0, r, c; var y0 = R[1] + G.bar + Math.min(k * 0.95, h * 0.6), y1 = R[1] + R[3] - 6; for(r = 0; r < rows; r++){ var m = Math.floor(n * (r + 1) / rows) - Math.floor(n * r / rows); for(c = 0; c < m; c++, i++) out.push([R[0] + 6 + w * (c + 0.5 + (m > 2 ? r % 2 ? 0.18 : -0.18 : 0) + (rnd(i, seed) - 0.5) * 0.3) / m, rows > 1 ? mix(y0, y1, r / (rows - 1)) - rnd(i, seed + 1) * 3 : mix(y0, y1, 0.6)]); } return M.shuffle(M.rng(seed + 5), out); }
    var L = {}; function slots(){ L.home = grid(G.sq, X.SIZE, 3); [X.BIG, X.TINY].forEach(function(n){ L['hall' + n] = grid(G.hall, n, 5); L['c' + n] = grid(G.rc, n / 2, 7); L['r' + n] = grid(G.rr, n / 2, 9); }); }

    /* ================================================================ where everybody is */
    var F = { p: PEOPLE.map(function(){ return { x: 0, y: 0, at: 'home' }; }), film: null, ruler: 1, heap: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function goal(i, phase){ var o = S.st.o, k = o.inside.indexOf(i); if(phase === 'home' || k < 0) return { p: L.home[i], at: 'home' }; if(phase === 'hall') return { p: L['hall' + o.n][k], at: 'hall' }; var c = o.course.indexOf(i); return c >= 0 ? { p: L['c' + o.n][c], at: 'c' } : { p: L['r' + o.n][o.rest.indexOf(i)], at: 'r' }; }
    function jump(){ F.film = null; F.p.forEach(function(q, i){ var t = goal(i, S.st.stage >= 2 ? 'rooms' : 'home'); q.x = t.p[0]; q.y = t.p[1]; q.at = t.at; q.w = null; }); F.ruler = S.st.stage === 3 ? 1 : 0; if(S.st.heap) F.heap = 1; }
    function via(a, b){ var o = []; if(a === b) return o; if(a === 'c') o.push(G.dc); if(a === 'r') o.push(G.dr); if(a !== 'hall' && a !== 'home' && b === 'home' || a === 'hall' && b === 'home' || a === 'home') o.push(G.d1); if(b === 'c') o.push(G.dc); if(b === 'r') o.push(G.dr); return o; }
    function film(list){ if(!G) return; if(K.reduced()){ jump(); paint(); words(); return; } F.film = { list: list, i: -1, until: 0 }; F.ruler = 0; step(); words(); run(); }
    function step(){
      var f = F.film; f.i++; if(f.i >= f.list.length){ F.film = null; words(); return; } var ph = f.list[f.i]; if(ph === 'score'){ f.until = now0 + 0.9; return; } var end = 0;
      F.p.forEach(function(q, i){ var t = goal(i, ph); if(q.at === t.at && Math.abs(q.x - t.p[0]) + Math.abs(q.y - t.p[1]) < 1){ q.w = null; return; } var P = [[q.x, q.y]].concat(via(q.at, t.at)).concat([t.p]), len = 0, k; for(k = 1; k < P.length; k++) len += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); q.w = { P: P, len: len, t0: now0 + rnd(i, f.i + 11) * (ph === 'home' ? 0.25 : 0.75), d: ph === 'home' ? 0.7 : 1.05, at: t.at, ph: ph }; end = Math.max(end, q.w.t0 + q.w.d); });
      f.until = Math.max(now0 + 0.05, end + (ph === 'hall' ? 0.45 : 0.15));
    }
    function walk(q){ var w = q.w, t = (now0 - w.t0) / w.d; if(t <= 0) return; if(t >= 1){ var e = w.P[w.P.length - 1]; q.x = e[0]; q.y = e[1]; q.at = w.at; q.w = null; return; } var d = ease(t) * w.len, k; for(k = 1; k < w.P.length; k++){ var a = w.P[k - 1], b = w.P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if(d <= l || k === w.P.length - 1){ var u = l ? clamp(d / l, 0, 1) : 1; q.x = mix(a[0], b[0], u); q.y = mix(a[1], b[1], u); return; } d -= l; } }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; F.p.forEach(function(q){ if(q.w) walk(q); }); var f = F.film; if(f){ if(f.list[f.i] === 'score') F.ruler = Math.min(1, F.ruler + dt / 0.85); if(now0 >= f.until) step(); } if(S.st.heap && F.heap < 1) F.heap = Math.min(1, F.heap + dt / 2.2); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function settled(){ return !F.film && F.ruler === (S.st.stage === 3 ? 1 : 0); }
    function mean(at){ var m = 0, n = 0; F.p.forEach(function(q, i){ if(at.indexOf(q.at) >= 0 && !q.w){ m += PEOPLE[i].m; n++; } }); return n ? { m: m / n, n: n } : null; }

    /* ---- words: a verdict only once everybody has arrived */
    function words(){
      var o = S.st, ok = settled(), V = X.verdict(o.front, o.inner), few = o.n <= X.TINY; cv.setAttribute('aria-label', 'A town square with 120 people, a hall and two rooms. ' + (ok && o.stage === 3 && !(S.q && !S.q.done) ? 'Average keenness inside: ' + X.f1(o.o.mIn) + '. Course room ' + X.f1(o.o.mC) + ', other room ' + X.f1(o.o.mR) + '. The gap found is ' + X.f1(o.o.found) + ' points.' : '')); if(S.q) return;
      if(o.heap){ var a = o.heap.reduce(function(p, q){ return p + q; }, 0) / o.heap.length, off = Math.abs(a - X.ADD) > 1; cause.say('In 100 studies like this one the gap is [[found|' + X.f1(a) + ']] on average. ' + (off ? 'Running it more often does not help: it stays off, because ' + (o.inner === 'self' ? 'people chose their own room' : 'keen people came in') + '.' : few ? 'The average is about right, but single studies are far off. That is luck in tiny groups.' : 'That is close to the ' + X.f1(X.ADD) + ' that the course adds in the whole town. Single studies miss it a little, by luck.')); }
      else cause.say(ok ? X.sentence(o.o) : 'People are on their way.');
      SG.cause.setAttribute('data-v', ok ? V.cause ? 'yes' : 'no' : ''); SG.all.setAttribute('data-v', ok ? V.all ? 'yes' : 'no' : ''); SG.cause.lastChild.textContent = !ok ? 'wait for the test' : V.cause ? few ? 'yes, but much luck' : 'yes: the rooms are alike' : 'no: the rooms differ'; SG.all.lastChild.textContent = !ok ? 'wait for the test' : V.all ? few ? 'yes, but much luck' : 'yes: like the town' : 'no: mostly keen people';
      if(ok) say(cause.el.textContent);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, px, col, side, solid){ var w = wid(c, t, px) + px * 1.2, h = px * 1.7, R = G.ru, x0 = clamp(side > 0 ? x : side < 0 ? x - w : x - w / 2, R[0] + 4, R[0] + R[2] - w - 4); rr(c, x0, y - h / 2, w, h, h / 2, solid ? col : '#FFFDF6'); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); text(c, t, x0 + px * 0.6, y + 0.7, px, solid ? '#fff' : col); return [x0, x0 + w]; }
    function sprite(i){ var id = kind(i) + '|' + keen(PEOPLE[i].m); if(SPR[id]) return SPR[id]; var h = G.ph, w = h * 0.62 + 6, H = h + 6, c0 = document.createElement('canvas'), c = c0.getContext('2d'); c0.width = Math.ceil(w * dpr); c0.height = Math.ceil(H * dpr); c.scale(dpr, dpr); c.translate(w / 2, H - 3); person(c, i, h, dpr); return (SPR[id] = { c: c0, w: w, h: H }); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, j, g, R = G.sq, bar = G.bar; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); box(c, 0, 0, W, H, '#F3EADB');
      if(G.top){ g = c.createLinearGradient(0, 0, 0, G.top); g.addColorStop(0, '#E9DDC8'); g.addColorStop(1, '#DCCCB0'); c.fillStyle = g; c.fillRect(0, 0, W, G.top); }
      // the square: paving, house fronts along the back, a fountain
      c.save(); c.beginPath(); c.rect(R[0], R[1], R[2], R[3]); c.clip(); g = c.createLinearGradient(0, R[1], 0, R[1] + R[3]); g.addColorStop(0, '#CFC8B8'); g.addColorStop(1, '#BDB6A6'); c.fillStyle = g; c.fillRect(R[0], R[1], R[2], R[3]); c.strokeStyle = 'rgba(90,80,65,.2)'; c.lineWidth = 1; for(i = 0; i * 11 < R[3]; i++){ c.beginPath(); c.moveTo(R[0], R[1] + i * 11); c.lineTo(R[0] + R[2], R[1] + i * 11); for(j = 0; j < R[2] / 21; j++){ var jx = R[0] + (j + (i % 2) * 0.5) * 21; c.moveTo(jx, R[1] + i * 11); c.lineTo(jx, R[1] + i * 11 + 11); } c.stroke(); }
      box(c, R[0], R[1], R[2], bar, '#BFDCEB'); for(i = 0, j = R[0] - 6; j < R[0] + R[2]; i++){ var fw = 52 + rnd(i, 2) * 40; front(c, j, R[1] + bar + 5, fw - 5, bar * (0.62 + rnd(i, 3) * 0.25), i); j += fw; }
      var fx = R[0] + R[2] * 0.5, fy = R[1] + bar + (R[3] - bar) * 0.55, fs = Math.min(R[2], R[3]) / 330; dot(c, fx, fy + 6 * fs, 54 * fs, 20 * fs, 'rgba(60,55,45,.25)'); dot(c, fx, fy, 50 * fs, 18 * fs, '#9C978B'); dot(c, fx, fy - 3 * fs, 45 * fs, 15 * fs, '#7FC0DA'); dot(c, fx - 10 * fs, fy - 5 * fs, 20 * fs, 5 * fs, 'rgba(255,255,255,.45)'); c.restore();
      function floor(Q, a, b, wall, seedN){ c.save(); c.beginPath(); c.rect(Q[0], Q[1], Q[2], Q[3]); c.clip(); box(c, Q[0], Q[1], Q[2], Q[3], a); c.strokeStyle = b; c.lineWidth = 1.2; for(var k = 0; k * 17 < Q[3]; k++){ c.beginPath(); c.moveTo(Q[0], Q[1] + k * 17); c.lineTo(Q[0] + Q[2], Q[1] + k * 17); for(var n = 0; n < Q[2] / 120; n++){ var nx = Q[0] + (n + rnd(k, n + seedN)) * 120; c.moveTo(nx, Q[1] + k * 17); c.lineTo(nx, Q[1] + k * 17 + 17); } c.stroke(); } box(c, Q[0], Q[1], Q[2], bar, wall); var sh = c.createLinearGradient(0, Q[1] + bar, 0, Q[1] + bar + 12); sh.addColorStop(0, 'rgba(50,30,10,.28)'); sh.addColorStop(1, 'rgba(50,30,10,0)'); c.fillStyle = sh; c.fillRect(Q[0], Q[1] + bar, Q[2], 12); c.restore(); }
      floor(G.hall, '#E7CFA4', 'rgba(120,75,25,.18)', '#C9D8D2', 3); floor(G.rc, '#EAD7B4', 'rgba(120,75,25,.16)', '#3F6B57', 5); floor(G.rr, '#DDD9E2', 'rgba(70,60,95,.14)', '#B9AFC9', 7);
      var HL = G.hall, hs = G.nar ? 0.62 : 1, rx0 = HL[0] + HL[2] * 0.5, ry0 = HL[1] + bar + (HL[3] - bar) * 0.55; dot(c, rx0, ry0, Math.min(HL[2] * 0.36, 130), Math.min((HL[3] - bar) * 0.3, 90), 'rgba(150,60,50,.28)'); dot(c, rx0, ry0, Math.min(HL[2] * 0.31, 113), Math.min((HL[3] - bar) * 0.25, 77), 'rgba(235,200,130,.4)'); dot(c, rx0, ry0, Math.min(HL[2] * 0.24, 88), Math.min((HL[3] - bar) * 0.19, 58), 'rgba(150,60,50,.2)');
      [[HL[0] + HL[2] - 18 * hs, HL[1] + HL[3] - 6], [HL[0] + 18 * hs, HL[1] + HL[3] - 6]].forEach(function(q){ poly(c, [q[0] - 8 * hs, q[1] - 14 * hs, q[0] + 8 * hs, q[1] - 14 * hs, q[0] + 6 * hs, q[1], q[0] - 6 * hs, q[1]], '#B5653A'); [-0.9, -0.45, 0, 0.45, 0.9].forEach(function(t){ c.save(); c.translate(q[0], q[1] - 13 * hs); c.rotate(t); dot(c, 0, -13 * hs, 4 * hs, 14 * hs, t ? '#4C8B4A' : '#6BAA5C'); c.restore(); }); });
      // walls with their doorways
      var wc = '#8C6F52', wl = '#B39470', gp = G.gap / 2; function vw(x, y0, y1){ box(c, x, y0, G.wall, y1 - y0, wc); box(c, x, y0, 4, y1 - y0, wl); } function hw(y, x0, x1){ box(c, x0, y, x1 - x0, G.wall, wc); box(c, x0, y, x1 - x0, 3, wl); }
      if(G.tall){ var y = G.d1[1] - G.wall / 2; hw(y, 0, G.d1[0] - gp); hw(y, G.d1[0] + gp, W); y = G.dc[1] - G.wall / 2; hw(y, 0, G.dc[0] - gp); hw(y, G.dc[0] + gp, G.dr[0] - gp); hw(y, G.dr[0] + gp, W); vw(G.rc[0] + G.rc[2], G.rc[1], G.rc[1] + G.rc[3]); box(c, G.d1[0] - gp, G.d1[1] - G.wall / 2, gp * 2, G.wall, '#D8BE93'); [G.dc, G.dr].forEach(function(d){ box(c, d[0] - gp, d[1] - G.wall / 2, gp * 2, G.wall, '#D8BE93'); }); }
      else { var x = G.d1[0] - G.wall / 2, yb = G.sq[1] + G.sq[3]; vw(x, G.top, G.d1[1] - gp); vw(x, G.d1[1] + gp, yb); box(c, x, G.d1[1] - gp, G.wall, gp * 2, '#D8BE93'); x = G.dc[0] - G.wall / 2; vw(x, G.top, G.dc[1] - gp); vw(x, G.dc[1] + gp, G.dr[1] - gp); vw(x, G.dr[1] + gp, yb); [G.dc, G.dr].forEach(function(d){ box(c, x, d[1] - gp, G.wall, gp * 2, '#D8BE93'); }); hw(G.rc[1] + G.rc[3], G.rc[0], W); }
      if(G.ru){ box(c, 0, G.ru[1], W, H - G.ru[1], '#FBF5E8'); box(c, 0, G.ru[1], W, 3, '#8C6F52'); } return v;
    }
    /* a name on the back wall and the keenness of the people who stand there, on the same small scale everywhere */
    function plate(c, R, name, at, tone){ var nar = G.nar, px = nar ? 12.5 : 15, y = R[1] + G.bar / 2 + 0.5, m = mean(at), hide = S.q && S.q.p.pic.hide && !S.q.done, bw = nar ? 46 : Math.min(84, Math.round(R[2] * 0.38)), tw = wid(c, name, px), full = tw + (hide ? 0 : bw + 12) + 18; if(full > R[2] - 8){ px *= (R[2] - 8 - (hide ? 18 : bw + 30)) / tw; tw = wid(c, name, px); full = tw + (hide ? 0 : bw + 12) + 18; } var x = R[0] + 5; rr(c, x, y - (nar ? 10 : 12.5), full, nar ? 20 : 25, 8, 'rgba(255,253,246,.96)'); text(c, name, x + 9, y + 0.5, px, tone || INK); if(hide) return; x += tw + 21; var g = c.createLinearGradient(x, 0, x + bw, 0); [0, 0.25, 0.5, 0.75, 1].forEach(function(t){ g.addColorStop(t, keen(-1.7 + 3.4 * t)); }); rr(c, x, y - 4, bw, 8, 4, '#fff'); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(20,20,30,.45)'; c.stroke(); if(m){ var k = x + bw * clamp((m.m + 1.7) / 3.4, 0.03, 0.97); poly(c, [k - 5, y - 11, k + 5, y - 11, k, y - 2.5], INK); box(c, k - 1.2, y - 5, 2.4, 10, INK); } }
    function arrow(c, x0, x1, y, col){ if(Math.abs(x1 - x0) < 2.5){ dot(c, x0, y, 4, null, col); return; } var d = x1 > x0 ? 1 : -1, h = Math.min(10, Math.abs(x1 - x0)); c.lineWidth = 6; c.lineCap = 'butt'; c.strokeStyle = col; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1 - d * h * 0.9, y); c.stroke(); poly(c, [x1, y, x1 - d * h, y - 7.5, x1 - d * h, y + 7.5], col); }
    function vline(c, x, y0, y1, col, w, dash){ c.beginPath(); c.setLineDash(dash || []); c.moveTo(x, y0); c.lineTo(x, y1); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    function paintRuler(c){
      var R = G.ru, o = S.st, d = o.o, nar = G.nar, q = S.q, px = R[2] < 360 ? 11.5 : nar ? 12 : 14.5, lo = -5, hi = R[2] < 360 ? 24 : nar ? 19 : 22, x = function(v){ return mix(R[0] + (nar ? 14 : 26), R[0] + R[2] - (nar ? 14 : 26), (clamp(v, lo, hi) - lo) / (hi - lo)); }, ya = R[1] + R[3] - (nar ? 32 : 36), y1 = R[1] + (nar ? 15 : 18), y2 = R[1] + (nar ? 37 : 45), i, t = F.ruler, ask = q && !q.done ? q.p.type === 'read' ? q.p.ask : '' : '';
      c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(R[0] + 8, ya); c.lineTo(R[0] + R[2] - 8, ya); c.stroke(); for(i = -5; i <= hi; i += 1) vline(c, x(i), ya, ya + (i % 5 ? 4 : 8), INK, i % 5 ? 1 : 2);
      function nums(P){ for(var v = 0; v <= hi; v += 5) if(!P.some(function(z){ return x(v) > z[0] - 9 && x(v) < z[1] + 9; })) text(c, String(v), x(v), ya + (nar ? 17 : 19), nar ? 11.5 : 13, '#5A5F69', 'center'); }
      if(q && !q.done && /draws|conclude|flaw|fix/.test(q.p.type)){ text(c, 'The gap between the groups, in points', R[0] + 12, y1 + 6, px, INK); nums([]); return; }
      var xt = x(d.town), yt = ya + (nar ? 19 : 22);
      if(o.heap){ var B = {}, n = Math.round(F.heap * o.heap.length), sz = nar ? 2.8 : 4, m = 0; for(i = 0; i < n; i++){ var b = Math.round((x(o.heap[i]) - R[0]) / (sz * 2.1)), k = B[b] = (B[b] || 0) + 1; m += o.heap[i]; dot(c, R[0] + b * sz * 2.1, ya - sz - 1 - (k - 1) * Math.min(sz * 2, (ya - R[1] - 14) / 16), sz, null, FOUND); } vline(c, xt, R[1] + 8, ya + 8, INK, 2.5, [5, 4]); if(n){ m /= n; var up = m > d.town + 0.3, z1 = pill(c, 'whole town ' + X.f1(d.town), xt + (up ? 8 : -8) * -1, yt, px, INK, up ? -1 : 1), z2 = pill(c, 'average ' + X.f1(m), up ? Math.max(x(m), xt + 13) : Math.min(x(m), xt - 13), yt, px, FOUND, up ? 1 : -1, true); nums([z1, z2]); } text(c, n + ' studies', R[0] + 10, y1, px, FOUND); return; }
      vline(c, xt, y1 - 9, ya + 8, INK, 2.5, [5, 4]); if(t <= 0 && o.stage === 3){ nums([pill(c, 'whole town ' + X.f1(d.town), xt, yt, px, INK, 0)]); text(c, 'The test is still to come', x(d.town) + 16, y1 + 8, px, '#5A5F69'); return; }
      var a = ease(t * 2), b2 = ease(t * 2 - 1), xs = x(mix(d.town, d.these, a)), xf = x(mix(d.these, d.found, b2)), n1 = !ask && o.front === 'hat' && !(q && q.p.type === 'read') ? 'luck at the front door ' : 'who came in ', n2 = !ask && o.inner === 'hat' && !(q && q.p.type === 'read') ? 'luck at the inner door ' : 'who went where ', r1 = n1 + (ask ? ask === 'who' ? '?' : ask === 'where' ? '' : X.f1(d.who) : X.f1(d.who)), r2 = n2 + (ask ? ask === 'where' ? '?' : ask === 'who' ? '' : X.f1(d.where) : X.f1(d.where));
      vline(c, xs, y1, y2 + 3, 'rgba(27,34,48,.45)', 1.6, [3, 3]); arrow(c, xt, xs, y1, FRONT); if(t > 0.45){ arrow(c, xs, xf, y2, INNER); vline(c, xf, y2, ya + 8, FOUND, 2.5); }
      function tag(s1, xa, xb, y, col){ var w = wid(c, s1, px), r = Math.max(xa, xb) + 9; if(r + w < R[0] + R[2] - 4) text(c, s1, r, y + 0.5, px, col, 'left', '#FBF5E8'); else text(c, s1, Math.min(xa, xb) - 9, y + 0.5, px, col, 'right', '#FBF5E8'); }
      if(a >= 1) tag(r1, xt, xs, y1, FRONT); if(b2 >= 1) tag(r2, xs, xf, y2, INNER); var right = d.found >= d.town, z3 = [], z = pill(c, 'whole town ' + X.f1(d.town), xt + (right ? 9 : -9), yt, px, INK, right ? -1 : 1); z3.push(z); if(b2 >= 1) z3.push(pill(c, 'found ' + (ask === 'found' ? '?' : X.f1(d.found)), Math.abs(xf - xt) < 26 ? xt + (right ? 13 : -13) : xf + (right ? -10 : 10), yt, nar ? 13 : 16, FOUND, right ? 1 : -1, true)); nums(z3);
    }
    function paint(){
      if(!G) return; var c = cx, o = S.st, q = S.q, still = K.reduced(), hid = q && !q.done && q.p.type !== 'fix' && q.p.type !== 'read', Lb = q && q.p.pic.labels, f = F.film, ph = f ? f.list[f.i] : '', hs = G.nar ? 0.78 : 1.12;
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!still){ var R = G.sq, fs = Math.min(R[2], R[3]) / 330, fx = R[0] + R[2] * 0.5, fy = R[1] + G.bar + (R[3] - G.bar) * 0.55; for(var i = 0; i < 14; i++){ var u = (now0 * 0.8 + i / 14) % 1, d = i % 2 ? 1 : -1; dot(c, fx + d * u * 26 * fs, fy - 8 * fs - Math.sin(u * Math.PI) * 34 * fs, 2.2 * fs, null, 'rgba(235,250,255,.9)'); } }
      function thing(how, x, y, on){ if(hid) return; if(how === 'hat') hat(c, x, y, hs, on && !still ? Math.abs(Math.sin(now0 * 7)) : 0.25); else welcome(c, x, y, hs); }
      var P = F.p.map(function(p, i){ return i; }).sort(function(a, b){ return F.p[a].y - F.p[b].y; }), done = false;
      function props(){ done = true; if(G.tall){ thing(o.front, G.d1[0] + G.gap / 2 + 26, G.d1[1] + 12, ph === 'hall'); thing(o.inner, (G.dc[0] + G.dr[0]) / 2, G.dc[1] + 6, ph === 'rooms'); } else { thing(o.front, G.d1[0] + 34, G.d1[1] - G.gap / 2 - 2, ph === 'hall'); thing(o.inner, G.dc[0] - 34, (G.dc[1] + G.dr[1]) / 2 + 24, ph === 'rooms'); } }
      P.forEach(function(i){ var p = F.p[i], z = sprite(i), mv = p.w && now0 > p.w.t0, bob = !still && mv ? Math.abs(Math.sin(now0 * 13 + i)) * 2.6 : 0, lean = still ? 0 : mv ? Math.sin(now0 * 13 + i) * 0.07 : Math.sin(now0 * (0.9 + rnd(i, 2) * 0.6) + i) * 0.018; c.save(); c.translate(p.x, p.y - bob); c.rotate(lean); c.drawImage(z.c, -z.w / 2, -z.h + 3, z.w, z.h); c.restore(); });
      props(); plate(c, G.sq, Lb ? 'All ' + Lb.few : 'The town', ['home', 'hall', 'c', 'r']); plate(c, G.hall, 'Inside', ['hall', 'c', 'r'], FRONT); plate(c, G.rc, Lb ? Lb.g : 'Memory course', ['c'], INNER); plate(c, G.rr, Lb ? Lb.h : 'No course', ['r'], INNER);
      if(!(q && q.p.pic.hide) || q && q.done){ if(F.ruler > 0 && !(hid && q.p.type !== 'read') && o.stage === 3 && !Lb){ [[G.rc, o.o.yC], [G.rr, o.o.yR]].forEach(function(z){ var t = 'test: ' + M.fixed(z[1], 1), px = G.nar ? 12.5 : 15, w = wid(c, t, px) + 16, x = z[0][0] + z[0][2] - w - 5, y = z[0][1] + G.bar / 2; if(G.W < 1000) y = z[0][1] + z[0][3] - 14; c.globalAlpha = Math.min(1, F.ruler * 3); rr(c, x, y - px * 0.85, w, px * 1.7, 8, FOUND); text(c, t, x + 8, y + 0.7, px, '#fff'); c.globalAlpha = 1; }); } }
      if(G.ru) paintRuler(c);
    }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 2]; }
    var cue = K.cue(layer, { key: 'ips-td-door', text: 'Tap: let the hat draw', side: 'below', at: function(){ return at((G && G.nar ? dI : dF).el.hat); } });
    var tour = K.tour({ key: 'ips-td', label: 'Show me how', steps: [
      { id: 'front', text: 'Put the hat at the front door. Now the shirts inside look like the shirts in the town.', target: function(){ return dF.el.hat; } },
      { id: 'inner', text: 'Now the hat at the inner door. The two rooms become alike, and the pink arrow shrinks.', target: function(){ return dI.el.hat; } },
      { id: 'many', text: 'Run it 100 times. A wrong door stays wrong, however often you try.', target: function(){ return bMany; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ Object.assign(EX, state(X.study('self', 'self', X.BIG, M.rng(12)))); S.st = EX; show(); } tour.start(true); }
    function show(){ sync(); G = null; layout(true); words(); refLater(); run(); }
    var ref = el('div', 'td-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Two draws, two jobs</h3>' + T.dataTable(['', 'Front door', 'Inner door'], [['Called', 'random sampling', 'random assignment'], ['Chance decides', 'who comes in', 'who gets which treatment'], ['So we may say', 'it holds for the whole group', 'it is the cause'], ['Without it', 'the people are special', 'the rooms differ from the start']], 'What each draw is for') +
        '<p>Most experiments in psychology have only the inner draw. They can show a cause in people like those who took part. Good surveys have only the front draw. Few studies have both.</p><h3 class="ls-title-l">Reading the ruler</h3><p><b>Whole town:</b> what the course would add on average if all 120 took it. <b>Who came in</b> moves this to what it adds for the people inside. <b>Who went where</b> moves it to the gap that is found between the rooms. In a real study only the last number is seen.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The town, the course and all numbers are invented. One trait, keenness, decides who comes, who takes the course, how well people remember and how much the course helps. Real people differ in many ways at once, and a draw evens out all of them, also those nobody thought of. Everybody who is drawn comes, and nobody drops out. In life some always do.</p><p>A draw makes groups alike on average, not exactly. The smaller the groups, the larger the leftover luck.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'td-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = state(p.pic.study, { stage: p.pic.wait ? 0 : 3 }); S.st = q.st; var typed = p.type === 'read', fix = p.type === 'fix', num = null, inp = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show();
      var form = el('form', 'td-form'), msg = el('div', 'td-msg'), sol = el('ol', 'td-sol'), act = el('div', 'td-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'td-num', '<span class="td-lab">Points</span><span class="td-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); var sg = el('button', 'td-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.td-in').appendChild(sg); form.addEventListener('input', clear); }
      if(p.options){ var fs = el('fieldset', 'td-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'td-op', '<input type="radio" name="td-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri td-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (q.done || fix), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ if(!q.done) msg.innerHTML = ''; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, fix ? { front: S.st.front === 'hat', inner: S.st.inner === 'hat' } : typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(typed){ if(shown) inp.value = X.f1(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); num.querySelector('.td-sg').hidden = true; }
        if(fix){ var fa = p.a || p.needA ? 'hat' : 'self', fb = p.b || p.needB ? 'hat' : 'self'; if(S.st.front !== fa || S.st.inner !== fb){ S.st.front = fa; S.st.inner = fb; S.st.o = X.study(fa, fb, X.BIG, rng()); } }
        var ans = typed ? X.f1(p.key) + ' points' : fix ? p.needA && p.needB ? 'A hat at both doors' : p.needA ? 'A hat at the front door' : 'A hat at the inner door' : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t); Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'td-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        S.st.stage = 3; sync(); q.place(); if(fix) show(); if(p.pic.wait || fix){ F.p.forEach(function(q, i){ q.x = L.home[i][0]; q.y = L.home[i][1]; q.at = 'home'; q.w = null; }); film(['hall', 'rooms', 'score']); } else paint(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; show(); cue.show(); }
      refHtml(); if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'td-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__td = { S: S, F: F, G: function(){ return G; }, settled: settled, people: PEOPLE, L: function(){ return L; } };
  });
})();
