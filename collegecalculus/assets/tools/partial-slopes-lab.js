/* Partial Slopes Lab (collegecalculus/tools/partial-slopes-lab.html): docs/tools-v2-partial-slopes-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: at one spot a surface has a slope for each direction, and a partial derivative holds the other letter still. A model landscape
   stands on the bench and a hiker (drag them) stands on it. Two paths cross under their feet, east (y stays, orange) and north (x stays, blue), and
   each path is cut open on its own board beside it, with the slope as a plank. "From above" tilts the landscape into its contour map,
   "Tangent plane" lays a board on both slopes, "Walk east" and "Walk north" change one letter at a time.

   S is the state; A is what the picture shows now. Model: CclMath.partialSlopesLab. 3D: CclSolid (the ground is its surface()).
   Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, D3 = window.CclSolid, X = M && M.partialSlopesLab;
  if(!T || !X || !Q || !D3) return;
  var SLUG = 'partial-slopes-lab', num = X.num, TAU = 2 * Math.PI, HEX = ['#BF4E06', '#1C62B2'], DK = ['#FFB27A', '#93C4F5'], DIR = ['east', 'north'], N = 30;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function ink(i){ return dark() ? DK[i] : HEX[i]; }
  var C = { light: { w0: '#DCE7EA', w1: '#BDD0D6', seam: 'rgba(50,84,96,.12)', b0: '#D9A768', b1: '#B57D3E', edge: '#8A5A26', paper: '#FFFDF6', sky0: '#D6EBF5', sky1: '#F6FBFC', grid: 'rgba(60,100,120,.16)', ink: '#12212C', plate: [122, 96, 66], k: 1 },
    dark: { w0: '#1B2A30', w1: '#101A1E', seam: 'rgba(160,205,215,.08)', b0: '#7A5830', b1: '#553B1C', edge: '#38260F', paper: '#1A2830', sky0: '#16303F', sky1: '#223F4C', grid: 'rgba(180,215,230,.14)', ink: '#EEF3F5', plate: [88, 68, 46], k: 0.82 } }, P;
  var LOW = [118, 168, 84], MID = [168, 190, 98], HIGH = [206, 190, 138], SOIL = ['#9A6B3E', '#6B4524'];
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', id: 'hill', x: 1, y: 1, top: false, board: false, q: null }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;
    function fig(){ return S.q ? S.q.p.F : X.LAND.filter(function(f){ return f.id === S.id; })[0]; }
    function names(){ return S.q && S.q.p.names || ['x', 'y', 'z']; }

    /* ---- the stage */
    var stage = el('div', 'pl-stage'), head = K.head({ purpose: 'One spot, two slopes: walk one way and the other letter stays.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'pl-scene', '<svg class="pl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pl-cv" role="img"></canvas><div class="pl-turn" tabindex="0" role="img" aria-label="The landscape. Arrow keys turn it, Home turns it back."></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), pad = scene.querySelector('.pl-turn'), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var form = el('div', 'pl-form'), cause = K.cause({ label: 'The two slopes here' }), why = el('div', 'pl-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var bar = el('div', 'pl-bar'), bot = el('div', 'pl-bot'); scene.appendChild(bar); scene.appendChild(bot);
    var lab = el('label', 'pl-from', '<span class="tk2-sr">Landscape</span>'), sel = el('select', 'pl-sel'); lab.appendChild(sel); bar.appendChild(lab); sel.innerHTML = X.LAND.map(function(f){ return '<option value="' + f.id + '">' + f.label + '</option>'; }).join('');
    sel.addEventListener('change', function(){ keep(); S.id = sel.value; var a = fig().at; S.x = a[0]; S.y = a[1]; first(); change('new'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'land-' + S.id }); });
    function btn(cls, html, box, fn){ var b = el('button', 'pl-b ' + cls, html); b.type = 'button'; b.addEventListener('click', fn); box.appendChild(b); return b; }
    var tb = btn('pl-tog', 'From above', bar, function(){ keep(); S.top = !S.top; first(); tour.did('top'); change('view'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'above' }); }), pb = btn('pl-tog', 'Tangent plane', bar, function(){ keep(); S.board = !S.board; first(); change('board'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'plane' }); });
    var ub = btn('pl-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', bar, function(){ if(!past.length) return; var p = past.pop(), nw = p.id !== S.id; ['id', 'x', 'y', 'top', 'board'].forEach(function(k){ S[k] = p[k]; }); A.walk = null; first(); change(nw ? 'new' : 'back'); }); ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo';
    var WB = [0, 1].map(function(i){ return btn('pl-w is-' + 'en'[i], 'Walk ' + DIR[i] + (i ? ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6"/></svg>' : ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'), bot, function(){ walk(i); }); });
    function walk(i){ var F = fig(), R = i ? F.Y : F.X, k = i ? 'y' : 'x', to = Math.min(R[1], +(S[k] + 0.5).toFixed(1)); if(to <= S[k] + 1e-9) return; keep(); first(); S[k] = to; A.walk = K.reduced() ? null : { i: i }; tour.did('walk'); change('walk'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'walk-' + DIR[i] }); }
    function keep(){ past.push({ id: S.id, x: S.x, y: S.y, top: S.top, board: S.board }); if(past.length > 80) past.shift(); }
    function first(){ cue.hide(true); }

    /* ---- the hiker's knob, under their feet: two letters in one value */
    function enc(x, y){ var F = fig(); return Math.round((x - F.X[0]) * 10) * 1000 + Math.round((y - F.Y[0]) * 10); }
    function dec(v){ var F = fig(), i = Math.floor(v / 1000 + 1e-9); return [+(F.X[0] + i / 10).toFixed(1) + 0, +(F.Y[0] + (v - i * 1000) / 10).toFixed(1) + 0]; }
    function drop(){ return G.nar ? 29 : 34; }
    var W = K.handle(layer, { key: 'ccl-ps-hiker', label: 'Place of the hiker', value: 0, step: 1, chip: false,
      at: function(){ if(!G || !G.box) return [0, 0]; var p = V.at(on(A.x, A.y)); return [p[0], p[1] + drop()]; }, dir: function(){ return 0; },
      pick: function(x, y){ return near(x, y - drop()); },
      keys: function(v, k, big){ var p = [S.x, S.y], d = big ? 0.5 : 0.1, F = fig(); if(k === 'ArrowRight') p[0] += d; else if(k === 'ArrowLeft') p[0] -= d; else if(k === 'ArrowUp') p[1] += d; else if(k === 'ArrowDown') p[1] -= d; else if(k === 'Home') p = F.at.slice(); else return undefined; return enc(clamp(p[0], F.X[0], F.X[1]), clamp(p[1], F.Y[0], F.Y[1])); },
      valuetext: function(v){ var p = dec(v), F = fig(); return 'x = ' + num(p[0]) + ', y = ' + num(p[1]) + ', slope east ' + num(X.dx(F, p[0], p[1])) + ', slope north ' + num(X.dy(F, p[0], p[1])); }, tag: function(){ return ''; },
      onStart: function(){ keep(); A.walk = null; }, onInput: function(v){ var p = dec(v); S.x = p[0]; S.y = p[1]; A.foot += Math.hypot(S.x - A.x, S.y - A.y); A.x = S.x; A.y = S.y; first(); tour.did('hiker'); words(); buttons(); run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && p.x === S.x && p.y === S.y && p.id === S.id && p.top === S.top && p.board === S.board) past.pop(); buttons(); refLater(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'hiker' }); } });
    W.el.classList.add('pl-knob'); W.knob.querySelector('.tk2-ar').innerHTML = '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'; // the kit's arrow, now four ways
    function near(px, py){ // the spot of the ground under the finger; the spot closer to the hiker wins where the ground folds behind itself
      var F = fig(), nx = Math.round((F.X[1] - F.X[0]) * 10), ny = Math.round((F.Y[1] - F.Y[0]) * 10), b = null, m = 1e9; for(var i = 0; i <= nx; i++) for(var j = 0; j <= ny; j++){ var x = F.X[0] + i / 10, y = F.Y[0] + j / 10, p = V.at(on(x, y)), d = Math.hypot(p[0] - px, p[1] - py) + 5 * Math.hypot(x - A.x, y - A.y); if(d < m){ m = d; b = i * 1000 + j; } } return b;
    }
    scene.addEventListener('pointerdown', function(e){ if(S.q || !G || !G.box || e.button || e.target !== pad) return; var r = scene.getBoundingClientRect(), k = r.width / G.W, p = V.at(on(A.x, A.y)), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; if(Math.abs(x - p[0]) < 24 && y < p[1] + 12 && y > p[1] - (G.nar ? 40 : 56)){ e.stopPropagation(); W.grab(e); } }, true);

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 480 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 126 : 150)), ph ? 530 : 480, ph ? 620 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, q = !!S.q, top = q ? 8 : g.nar ? 106 : 62, foot = 8;
      if(g.nar){ var hb = Math.round((h - top - foot) * (q ? 0.62 : 0.66)), y = top + hb + 6, m = w / 2; g.S = [4, top, w - 4, top + hb - (q ? 0 : 46)]; g.B = [[7, y, m - 3, h - foot], [m + 3, y, w - 7, h - foot]]; } else { var bw = Math.round(w * (w > 1100 ? 0.36 : 0.38)), x0 = w - bw - 8, hh = (h - 28 - 10) / 2; g.S = [10, top, x0 - 10, h - (q ? 8 : 62)]; g.B = [[x0, 14, w - 14, 14 + hh], [x0, 24 + hh, w - 14, h - 14]]; }
      G = g; bg = null; geometry(); pad.style.left = g.S[0] + 'px'; pad.style.top = g.S[1] + 'px'; pad.style.width = g.S[2] - g.S[0] + 'px'; pad.style.height = g.S[3] - g.S[1] + 'px'; bot.style.left = g.S[0] + 4 + 'px'; bot.style.width = g.nar ? w - 16 + 'px' : ''; bot.style.top = g.S[3] + (g.nar ? 2 : 4) + 'px'; if(fresh){ fresh = false; snapA(); } W.place(); if(cue.active()) cue.place(); paint();
    }

    /* ---- the space. World: x right, z up, y away from you */
    var V = D3.view({ far: 6 }), HOME = [-0.62, 0.52], U = { yaw: HOME[0], pitch: HOME[1] }, GC = {};
    function geometry(){
      var F = fig(), g = G, k = S.q ? 'q' + S.q.seed + S.q.p.type : S.id, c = GC[k]; g.F = F; g.zs = X.span(F); if(!S.q && !F.S) F.S = g.zs; var H = g.zs[1] - g.zs[0], q = !!S.q, sx = q ? 3.8 / (F.X[1] - F.X[0]) : 1, sy = q ? 3.8 / (F.Y[1] - F.Y[0]) : 1; g.sc = [sx, sy, q ? 1.9 / H : 0.62]; g.zb = g.zs[0] - 0.42 / g.sc[2]; g.dx = (F.X[1] - F.X[0]) / N; g.dy = (F.Y[1] - F.Y[0]) / N;
      if(!c){ var Z = [], i, j; for(i = 0; i <= N; i++){ Z.push([]); for(j = 0; j <= N; j++) Z[i].push(X.val(F, F.X[0] + i * g.dx, F.Y[0] + j * g.dy)); } c = { Z: Z, L: X.contours(F, F.n || 40, q ? 9 : 0) }; if(q) GC = {}; GC[k] = c; } g.Z = c.Z; g.L = c.L; g.box = 1;
var pts = [], hk = (q ? 0.25 : 0.42) / g.sc[2]; [0, 1].forEach(function(a){ [0, 1].forEach(function(b){ pts.push(w3([F.X[a], F.Y[b], g.zb - 0.1 / g.sc[2]])); }); }); for(var u = 0; u <= N; u += 5) for(var v = 0; v <= N; v += 5) pts.push(w3([F.X[0] + u * g.dx, F.Y[0] + v * g.dy, g.Z[u][v] + hk])); g.pts = pts; aim();
    }
    function w3(p){ var f = G.sc; return [p[0] * f[0], p[2] * f[2], -p[1] * f[1]]; }
    function hz(z){ return mix(G.zs[0], z, smooth(A.big)); } // a new landscape grows out of the ground
    function on(x, y, up){ return w3([x, y, hz(X.val(G.F, x, y)) + (up || 0)]); }
    function aim(){ var g = G, n = g.nar, t = smooth(A.top); V.yaw = mix(U.yaw, 0, t); V.pitch = mix(U.pitch, 1.555, t); V.far = 1 / mix(1 / 6, 1 / 90, t); V.use(V.fit(g.pts, [g.S[0] + (n ? 26 : 44), g.S[1] + (n ? 14 + 14 * t : 20 + 10 * t), g.S[2] - (n ? 26 : 44), g.S[3] - (n ? 36 : 40)])); }

    /* ================================================================ what moves */
    var A = { x: 1, y: 1, top: 0, board: 0, big: 1, foot: 0, walk: null, show: 1, tags: [] }, raf = 0, last = 0, seen = true, fresh = true;
    function hush(){ return !!S.q && !S.q.show && !S.q.done; }
    function pic(){ return S.q ? S.q.p.pic : ''; }
    function bare(){ return hush() && pic() !== 'map'; } // the ground is not shown yet
    function goalTop(){ return S.q ? pic() === 'map' ? 1 : 0 : S.top ? 1 : 0; }
    function goalBoard(){ return S.q ? /step|plane|meaning/.test(S.q.p.type) && !hush() ? 1 : 0 : S.board ? 1 : 0; }
    function place(){ return S.q ? S.q.p.at : [S.x, S.y]; }
    function snapA(){ var p = place(); A.x = p[0]; A.y = p[1]; A.top = goalTop(); A.board = goalBoard(); A.big = 1; A.show = 1; A.walk = null; }
    function change(what){
      if(what === 'new' && G){ geometry(); A.big = 0; A.x = S.x; A.y = S.y; A.walk = null; } sel.value = S.id; W.value(enc(S.x, S.y)); W.hide(!!S.q); buttons(); if(K.reduced()) snapA(); words(); W.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function buttons(){ var F = X.LAND.filter(function(f){ return f.id === S.id; })[0]; tb.setAttribute('aria-pressed', String(S.top)); pb.setAttribute('aria-pressed', String(S.board)); ub.disabled = !past.length; WB[0].disabled = S.x >= F.X[1] - 1e-9; WB[1].disabled = S.y >= F.Y[1] - 1e-9; }
    function run(){ if(!G) return; if(K.reduced()){ snapA(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function step(a, b, d){ return Math.abs(a - b) <= d ? b : a + (b > a ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, p = place(), v = A.walk ? 0.55 : 5, m = Math.hypot(p[0] - A.x, p[1] - A.y), k; last = t; if(m > 0){ k = Math.min(1, v * d / m); A.x = k >= 1 ? p[0] : mix(A.x, p[0], k); A.y = k >= 1 ? p[1] : mix(A.y, p[1], k); A.foot += Math.min(m, v * d); } if(A.walk && A.x === p[0] && A.y === p[1]){ A.walk = null; words(); }
      A.top = step(A.top, goalTop(), d / 0.9); A.board = step(A.board, goalBoard(), d / 0.5); A.big = step(A.big, 1, d / 0.8); A.show = step(A.show, 1, d / 0.8); paint(); if(A.x !== p[0] || A.y !== p[1] || A.top !== goalTop() || A.board !== goalBoard() || A.big < 1 || A.show < 1) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the picture */
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, y0 = g.nar ? g.S[1] + (g.S[3] - g.S[1]) * 0.62 : g.H * 0.62; v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr);
      b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 1; i * 150 < g.W; i++){ b.beginPath(); b.moveTo(i * 150, 0); b.lineTo(i * 150, y0); b.stroke(); }
      b.fillStyle = grad(b, 0, y0, 0, g.H, [[0, P.b0], [1, P.b1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = P.edge; b.globalAlpha = 0.5; b.fillRect(0, y0, g.W, 3); b.globalAlpha = 0.15; b.strokeStyle = P.edge; for(i = 0; i < 9; i++){ var yy = y0 + 12 + i * (g.H - y0) / 9; b.beginPath(); b.moveTo(0, yy); b.bezierCurveTo(g.W * 0.3, yy + 7 * Math.sin(i * 2), g.W * 0.6, yy - 8 * Math.cos(i), g.W, yy + 4); b.lineWidth = 1 + (i % 3); b.stroke(); } b.globalAlpha = 1;
      g.B.forEach(function(B){ var f = g.nar ? 4 : 7; b.save(); b.shadowColor = 'rgba(8,24,34,.36)'; b.shadowBlur = 14; b.shadowOffsetY = 5; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 11); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#B98A50'], [1, '#8D5F2C']]); b.fill(); b.restore(); rr(b, B[0] + f, B[1] + f, B[2] - B[0] - 2 * f, B[3] - B[1] - 2 * f, 5); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, P.sky0], [1, P.sky1]]); b.fill(); });
      return v;
    }
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function hits(q, m){ m = m || 0; return A.tags.some(function(z){ return q[0] < z[0] + z[2] + m && q[0] + q[2] + m > z[0] && q[1] < z[1] + z[3] + m && q[1] + q[3] + m > z[1]; }); }
    function pill(b, x, y, t, o){ // o: col, solid, al, s, box, free (look for a free place around)
      o = o || {}; var fs = o.s || (G.nar ? 12.5 : 15), h = fs + 9, w, R = o.box || [2, 2, G.W - 2, G.H - 2], box, i; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + 14; function at(X0, Y0){ return [clamp(X0 - (o.al === 'left' ? 0 : o.al === 'right' ? w : w / 2), R[0], R[2] - w), clamp(Y0 - h / 2, R[1], R[3] - h), w, h]; } box = at(x, y);
      if(o.free) for(i = 1; i < 40 && hits(box, 2); i++){ var a = i * 2.4, r = 5 + i * 2.6; box = at(x + r * Math.cos(a), y + r * Math.sin(a)); } if(o.free && hits(box, 2) && o.skip) return null;
      rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = o.solid ? o.solid : P.paper; b.fill(); b.lineWidth = 2; b.strokeStyle = o.solid ? '#fff' : o.col || P.ink; b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: o.solid ? '#fff' : o.col || P.ink }); A.tags.push(box); return box;
    }
    function stroke(b, q, css, w, al, dash){ b.globalAlpha = al == null ? 1 : al; b.strokeStyle = css; b.lineWidth = w; b.lineCap = b.lineJoin = 'round'; if(dash) b.setLineDash(dash); b.beginPath(); q.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.stroke(); if(dash) b.setLineDash([]); b.globalAlpha = 1; }
    function arrow(b, a, c, col, w){ var l = Math.hypot(c[0] - a[0], c[1] - a[1]), h = Math.min(w * 3.4, l * 0.5), x = l ? (c[0] - a[0]) / l : 1, y = l ? (c[1] - a[1]) / l : 0; if(l < 4) return; [['#fff', w + 3], [col, w]].forEach(function(q, k){ stroke(b, [a, [c[0] - x * h * 0.8, c[1] - y * h * 0.8]], q[0], q[1]); b.beginPath(); b.moveTo(c[0], c[1]); b.lineTo(c[0] - x * h - y * h * 0.55, c[1] - y * h + x * h * 0.55); b.lineTo(c[0] - x * h + y * h * 0.55, c[1] - y * h - x * h * 0.55); b.closePath(); if(!k){ b.lineWidth = 3; b.strokeStyle = '#fff'; b.stroke(); } b.fillStyle = col; b.fill(); }); }
    function hiker(b, x, y, h, t, face){ // feet at (x, y), h high; t: 0 standing, 1 seen from above
      var up = 1 - t, sw = Math.sin(A.foot * 16) * (A.walk || W.dragging() ? 1 : 0.35), hh = h * mix(1, 0.22, t), f = face || 1; b.save(); b.translate(x, y); b.fillStyle = 'rgba(10,24,14,.3)'; b.beginPath(); b.ellipse(0, 1, h * 0.26, h * mix(0.09, 0.24, t), 0, 0, 7); b.fill(); b.lineCap = 'round'; b.lineJoin = 'round';
      function limb(q, c, w){ b.strokeStyle = c; b.lineWidth = w; b.beginPath(); q.forEach(function(p, j){ if(j) b.lineTo(p[0] * h * f, -p[1] * hh); else b.moveTo(p[0] * h * f, -p[1] * hh); }); b.stroke(); }
      if(up > 0.05){ limb([[0, 0.46], [-0.1 * sw - 0.03, 0.22], [-0.17 * sw - 0.02, 0.02]], '#2C3E57', h * 0.115); limb([[0.01, 0.46], [0.1 * sw + 0.05, 0.24], [0.17 * sw + 0.03, 0.02]], '#3B5273', h * 0.115); limb([[-0.17 * sw - 0.04, 0.015], [-0.17 * sw + 0.045, 0.015]], '#4A2C17', h * 0.07); limb([[0.17 * sw + 0.01, 0.015], [0.17 * sw + 0.095, 0.015]], '#4A2C17', h * 0.07); limb([[0.26 + 0.05 * sw, 0.56], [0.33 + 0.1 * sw, 0.0]], '#8A5A26', h * 0.035); }
      rr(b, -h * 0.215 * f - (f < 0 ? h * 0.17 : 0), -hh * 0.79, h * 0.17, hh * 0.33, h * 0.05); b.fillStyle = '#2F7A4A'; b.fill(); b.lineWidth = h * 0.02; b.strokeStyle = '#174A2A'; b.stroke(); rr(b, -h * 0.11, -hh * 0.79, h * 0.23, hh * 0.38, h * 0.08); b.fillStyle = '#D6342C'; b.fill(); if(up > 0.05) limb([[0.02, 0.72], [0.14 + 0.05 * sw, 0.58], [0.27 + 0.05 * sw, 0.56]], '#B5231E', h * 0.085);
      b.beginPath(); b.arc(h * 0.02 * f, -hh * 0.89, h * 0.105, 0, 7); b.fillStyle = '#D9A27A'; b.fill(); b.beginPath(); b.ellipse(h * 0.02 * f, -hh * 0.94, h * mix(0.18, 0.17, t), h * mix(0.045, 0.16, t), 0, 0, 7); b.fillStyle = '#E8C46A'; b.fill(); b.beginPath(); b.ellipse(h * 0.02 * f, -hh * 0.965, h * 0.1, h * mix(0.075, 0.09, t), 0, 0, 7); b.fillStyle = '#C79B38'; b.fill(); b.restore();
    }
    var TREE = []; (function(){ var r = M.rng(41), k; for(k = 0; k < 26; k++) TREE.push([r(), r(), 0.8 + 0.5 * r()]); })();
    function soil(k){ return [[196, 146, 94], [172, 122, 74], [146, 100, 58]][k]; }
    function shade(z){ var t = (z - G.zs[0]) / (G.zs[1] - G.zs[0]); return D3.mul(t < 0.55 ? D3.mixColor(LOW, MID, t / 0.55) : D3.mixColor(MID, HIGH, (t - 0.55) / 0.45), P.k); }
    function ground(Z){ // the landscape: grass on top, cut earth on the sides
      var g = G, F = g.F, i, j, k, X0 = F.X, Y0 = F.Y, lift = mix(0.1, 0.5, smooth(A.top)); Z.layer = 1; Z.surface(function(x, y){ return hz(g.Z[Math.round((x - X0[0]) / g.dx)][Math.round((y - Y0[0]) / g.dy)]); }, X0, Y0, { n: N, m: N, scale: g.sc, color: function(x, y){ var a = Math.min(N - 1, Math.floor((x - X0[0]) / g.dx)), c = Math.min(N - 1, Math.floor((y - Y0[0]) / g.dy)), q = shade(g.Z[a][c]); return q; } });
      Z.layer = 2; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(function(e){ for(i = 0; i < N; i += 2){ var q = [i, i + 2].map(function(n){ return e[0] ? [e[1] ? N : 0, n] : [n, e[1] ? N : 0]; }), a = q.map(function(p){ return [X0[0] + p[0] * g.dx, Y0[0] + p[1] * g.dy, hz(g.Z[p[0]][p[1]])]; }), flip = (e[0] === e[1]); for(k = 0; k < 3; k++){ var u = [0, 0.12, 0.5][k], v = [0.12, 0.5, 1][k], f = [[a[0], v], [a[1], v], [a[1], u], [a[0], u]].map(function(z){ return w3([z[0][0], z[0][1], mix(z[0][2], g.zb, z[1])]); }); if(flip ? !e[0] : !e[0]) f = e[1] ? f.slice().reverse() : f; else f = e[1] ? f : f.slice().reverse(); Z.face(f, D3.mul(k ? soil(k) : [118, 164, 80], P.k), {}); } } });
      Z.layer = 1; g.L.forEach(function(c){ var big = Math.abs(c.z - Math.round(c.z)) < 1e-9; c.seg.forEach(function(q){ Z.line(w3([q[0], q[1], hz(c.z)]), w3([q[2], q[3], hz(c.z)]), dark() ? 'rgba(20,16,4,.62)' : 'rgba(76,54,16,.55)', (big ? 1.9 : 1.2) * (g.nar ? 0.85 : 1), { lift: lift }); }); });
      var ta = (1 - smooth(A.top)) * smooth(A.big), R = [X0[1] - X0[0], Y0[1] - Y0[0]]; if(ta > 0.03) TREE.forEach(function(t){ var x = mix(X0[0], X0[1], 0.04 + 0.92 * t[0]), y = mix(Y0[0], Y0[1], 0.04 + 0.92 * t[1]), n = Math.min(Math.abs(x - A.x) / R[0], Math.abs(y - A.y) / R[1]), al = ta * clamp((n - 0.05) * 14, 0, 1), h = 0.27 * t[2], w = 0.085 * t[2], c = Math.cos(V.yaw), s0 = Math.sin(V.yaw), o; if(al < 0.04) return; o = on(x, y); function at(a, u){ return [o[0] + a * c, o[1] + u, o[2] + a * s0]; } Z.line(o, at(0, h * 0.3), 'rgba(90,58,28,' + al + ')', 2.4, { lift: 0.09 }); [[0.18, 1.0, 0.62], [0.42, 0.8, 0.8], [0.64, 0.58, 1]].forEach(function(q, m){ Z.face([at(-w * q[1], h * q[0]), at(w * q[1], h * q[0]), at(0, h * Math.min(1, q[0] + 0.45))], D3.mul([[38, 96, 58], [46, 110, 66], [58, 126, 76]][m], P.k), { two: true, flat: true, alpha: al < 0.99 ? al : undefined, lift: 0.1 + 0.004 * m }); }); });
      Z.layer = 0;
    }
    function path3(i, a){ var F = G.F, R = i ? F.Y : F.X, q = [], k; for(k = 0; k <= 48; k++){ var t = mix(R[0], R[1], k / 48); q.push(i ? on(A.x, t) : on(t, A.y)); } return q; }
    function plate(b){
      var g = G, F = g.F, Z = D3.scene(V), e = 0.12, x0 = F.X[0] - e / g.sc[0], x1 = F.X[1] + e / g.sc[0], y0 = F.Y[0] - e / g.sc[1], y1 = F.Y[1] + e / g.sc[1], z = g.zb, th = 0.14 / g.sc[2], o = w3([x0, y0, z - th]); [[0.24, 0.10, 10], [0.14, 0.14, 5]].forEach(function(q){ b.fillStyle = 'rgba(30,14,0,' + q[1] + ')'; b.beginPath(); [[x0, y0, -1, -1], [x1, y0, 1, -1], [x1, y1, 1, 1], [x0, y1, -1, 1]].forEach(function(p, j){ var t = V.at(w3([p[0] + p[2] * q[0] / g.sc[0], p[1] + p[3] * q[0] / g.sc[1], z - th])); if(j) b.lineTo(t[0], t[1] + q[2]); else b.moveTo(t[0], t[1] + q[2]); }); b.closePath(); b.fill(); });
      Z.box(o, D3.sub(w3([x1, y0, z - th]), o), D3.sub(w3([x0, y1, z - th]), o), D3.sub(w3([x0, y0, z]), o), P.plate, { edge: 'rgba(255,236,206,.22)' }); Z.paint(b); if(!bare()) return;
      var sx = X.nice((F.X[1] - F.X[0]) / 6), sy = X.nice((F.Y[1] - F.Y[0]) / 6), k; for(k = Math.ceil(F.X[0] / sx - 1e-9); k * sx <= F.X[1] + 1e-9; k++) Z.line(w3([k * sx, F.Y[0], z]), w3([k * sx, F.Y[1], z]), 'rgba(255,240,214,.34)', 1.3); for(k = Math.ceil(F.Y[0] / sy - 1e-9); k * sy <= F.Y[1] + 1e-9; k++) Z.line(w3([F.X[0], k * sy, z]), w3([F.X[1], k * sy, z]), 'rgba(255,240,214,.34)', 1.3); Z.paint(b);
    }
    function scales(b){ // numbers along the two near edges, and the letters
      var g = G, F = g.F, n = g.nar, nm = names(), e = 0.12; [0, 1].forEach(function(i){ var R = i ? F.Y : F.X, st = X.nice((R[1] - R[0]) / (n ? 3.2 : 4.4)), k, at = function(t){ return V.at(w3(i ? [F.X[1] + e / g.sc[0], t, g.zb] : [t, F.Y[0] - e / g.sc[1], g.zb])); }, a = at(R[0]), c = at(R[1]), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tp = smooth(A.top), dx = i ? mix(0.62, 1, tp) : mix(-0.62, 0, tp), dy = i ? mix(0.8, 0, tp) : mix(0.8, 1, tp), off = n ? 11 : 15;
        var lx = c[0] + (c[0] - a[0]) / l * (n ? 18 : 24), ly = c[1] + (c[1] - a[1]) / l * (n ? 18 : 24) + (i ? 0 : 6 * (1 - tp)), r = n ? 10 : 13; if(!i) ly += (n ? 6 : 8) * (1 - tp); b.beginPath(); b.arc(lx, ly, r, 0, 7); b.fillStyle = HEX[i]; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); txt(b, lx, ly + 0.5, nm[i], { s: n ? 14 : 17, w: 900, fg: '#fff' }); A.tags.push([lx - r, ly - r, 2 * r, 2 * r, 'axis']);
        for(k = Math.ceil(R[0] / st - 1e-9); k * st <= R[1] + 1e-9; k++){ var p = at(k * st), qx = p[0] + dx * off, qy = p[1] + dy * off; b.beginPath(); b.arc(p[0], p[1], 1.8, 0, 7); b.fillStyle = '#FFF0D6'; b.fill(); if(!hits([qx - 9, qy - 7, 18, 14])) txt(b, qx, qy, num(k * st, 3), { s: n ? 11.5 : 13.5, w: 800, fg: '#fff', halo: 'rgba(28,18,8,.8)' }); } });
    }
    function heights(b){ // numbers on the contour lines, seen from above
      var t = smooth((A.top - 0.6) / 0.4); if(t <= 0 || A.big < 1) return; var g = G, F = g.F, fs = g.nar ? 11 : 13.5, two = pic() === 'map'; b.globalAlpha = t; b.font = '900 ' + fs + 'px ' + font; g.L.forEach(function(c, i){ var S1 = c.seg, n = 0, k, d = [], lim = two ? 2 : 1, mk = []; if(!S1.length) return; for(k = 0; k < S1.length; k += Math.max(1, Math.floor(S1.length / 60))) d.push(S1[k]); var th = 0.75 + 0.35 * (i % 2); d.sort(function(u, v){ return key(u) - key(v); }); function key(q){ var x = (q[0] - (F.X[0] + F.X[1]) / 2) / (F.X[1] - F.X[0]), y = (q[1] - (F.Y[0] + F.Y[1]) / 2) / (F.Y[1] - F.Y[0]); return Math.abs(Math.sin(Math.atan2(y, x) - th)) - 0.2 * Math.hypot(x, y); }
        for(k = 0; k < d.length && n < lim; k++){ var p = V.at(w3([d[k][0], d[k][1], c.z])), s0 = num(c.z, 2), w = b.measureText(s0).width + 6, q = [p[0] - w / 2, p[1] - fs * 0.6, w, fs * 1.2], e = V.at(w3([F.X[0], F.Y[0], c.z])), f = V.at(w3([F.X[1], F.Y[1], c.z])); if(q[0] < e[0] + 3 || q[0] + w > f[0] - 3 || q[1] < f[1] + 3 || q[1] + q[3] > e[1] - 3 || hits(q, 2) || mk.some(function(z){ return Math.hypot(z[0] - p[0], z[1] - p[1]) < 90; })) continue; A.tags.push(q); mk.push(p); n++; txt(b, p[0], p[1] + 0.5, s0, { s: fs, w: 900, fg: '#3A2604', halo: 'rgba(236,240,196,.92)' }); } }); b.globalAlpha = 1;
    }
    function posts(b){ // readings as posts on the bare plate
      var g = G, p = S.q.p, Z = D3.scene(V); p.R.forEach(function(q){ var o = w3([q[0], q[1], g.zb]), t = w3([q[0], q[1], q[2]]); Z.line(o, t, '#5A3A1A', g.nar ? 6 : 8, { cap: 'butt' }); Z.line(o, t, '#E3B878', g.nar ? 3 : 4.4, { cap: 'butt' }); Z.dot(t, g.nar ? 5 : 6.5, '#D6342C', '#fff'); }); Z.paint(b); p.R.forEach(function(q, i){ var t = V.at(w3(q)); A.tags.push([t[0] - 7, t[1] - 7, 14, 14, 'post']); }); p.R.forEach(function(q){ var t = V.at(w3(q)); pill(b, t[0], t[1] - (g.nar ? 17 : 21), num(q[2]), { free: 1, box: [g.S[0], g.S[1], g.S[2], g.S[3]] }); });
    }
    function flag(b, x, y, col){ var a = V.at(w3([x, y, G.zb])), h = G.nar ? 26 : 36; stroke(b, [a, [a[0], a[1] - h]], '#3A2A18', 3); b.beginPath(); b.moveTo(a[0], a[1] - h); b.lineTo(a[0] + h * 0.55, a[1] - h * 0.8); b.lineTo(a[0], a[1] - h * 0.58); b.closePath(); b.fillStyle = col; b.fill(); b.beginPath(); b.arc(a[0], a[1], 4, 0, 7); b.fill(); }
    function board3(Z){ // the tangent plane as a wooden board on both slopes
      var t = smooth(A.board); if(t <= 0) return; var F = G.F, u = 0.8 / G.sc[0] * t, v = 0.8 / G.sc[1] * t, a = X.dx(F, A.x, A.y), c = X.dy(F, A.x, A.y), z = X.val(F, A.x, A.y), at = function(p, q){ return w3([A.x + p * u, A.y + q * v, hz(z + p * u * a + q * v * c) + 0.03 / G.sc[2]]); }, k, m = 6; Z.layer = 3; for(k = 0; k < m; k++){ var q0 = -1 + 2 * k / m, q1 = -1 + 2 * (k + 1) / m; Z.face([at(-1, q0), at(1, q0), at(1, q1), at(-1, q1)], D3.mul(k % 2 ? [226, 180, 116] : [214, 164, 98], P.k), { two: true, alpha: 0.88, edge: 'rgba(96,58,20,.8)', ew: 1.2 }); }
    }
    function slopes(){ var F = G.F; return [X.dx(F, A.x, A.y), X.dy(F, A.x, A.y)]; }
    function paint(){
      if(!G || !G.box) return; if(!bg) bg = drawBg(); aim(); var b = cx, g = G, F = g.F, h = hush(), Z, n = g.nar, m = slopes(), nm = names(), p = V.at(on(A.x, A.y)), box = [g.S[0], g.S[1], g.S[2], g.S[3]]; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = []; plate(b);
      if(!bare()){ b.globalAlpha = 1; Z = D3.scene(V); ground(Z); var E = [0, 1].map(function(i){ return path3(i); }); if(!h){ Z.layer = 1; E.forEach(function(q, i){ Z.path(q, '#fff', n ? 5 : 7.5, { lift: 0.14 + 0.5 * smooth(A.top), alpha: 0.9 }); Z.path(q, HEX[i], n ? 3 : 4.6, { lift: 0.15 + 0.5 * smooth(A.top) }); }); } board3(Z); Z.paint(b); if(!h) E.forEach(function(q, i){ stroke(b, q.map(function(z){ return V.at(z); }), HEX[i], n ? 1.6 : 2, 0.5, [1, 7]); }); }
      if(bare()){ if(pic() === 'posts') posts(b); else { flag(b, F === G.F && S.q.p.at[0], S.q.p.at[1], '#D6342C'); if(S.q.p.to) flag(b, S.q.p.to[0], S.q.p.to[1], '#2F7A4A'); } }
      else { var hh = n ? 34 : 50, kn = !S.q; if(kn) A.tags.push([p[0] - 21, p[1] + drop() - 21, 42, 42, 'knob']); A.tags.push([p[0] - hh * 0.3, p[1] - hh * mix(1, 0.4, A.top), hh * 0.6, hh * mix(1.05, 0.7, A.top), 'hiker']); var ends = []; if(!h && A.big >= 1){ [0, 1].forEach(function(i){ var u = 0.85 / g.sc[i], q = w3(i ? [A.x, A.y + u, 0] : [A.x + u, A.y, 0]); q[1] = (X.val(F, A.x, A.y) + u * m[i]) * g.sc[2]; q = V.at(q); ends.push(q); if(!(S.q && S.q.p.to)) arrow(b, p, q, HEX[i], n ? 3.6 : 5.4); }); }
        if(S.q && S.q.p.to && !h) stair(b, box); scales(b); if(S.q && S.q.p.type === 'table' && !h) S.q.p.R.forEach(function(q){ var t = V.at(w3(q)); b.beginPath(); b.arc(t[0], t[1], n ? 4.5 : 6, 0, 7); b.fillStyle = '#D6342C'; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); });
        if(A.top > 0.5){ b.beginPath(); b.arc(p[0], p[1] - hh * 0.12, hh * 0.36, 0, 7); b.lineWidth = 3; b.strokeStyle = 'rgba(255,255,255,' + (A.top - 0.5) * 2 + ')'; b.stroke(); } hiker(b, p[0], p[1], hh, smooth(A.top), 1); if(h && pic() === 'map') pill(b, p[0], p[1] + (n ? 26 : 34), 'you', { solid: '#D6342C', box: box }); if(!(S.q && S.q.p.to)) ends.forEach(function(q, i){ var l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; pill(b, q[0] + (q[0] - p[0]) / l * (n ? 17 : 24), q[1] + (q[1] - p[1]) / l * (n ? 14 : 18), num(m[i]), { solid: HEX[i], free: 1, box: box }); }); heights(b); }
      if(bare()) scales(b);
      g.B.forEach(function(B, i){ side(b, B, i, h); }); if(!S.q) W.place();
    }
    function stair(b, box){ // the two parts of a small step, one after the other
      var g = G, q = S.q.p, F = g.F, a = q.at, t = q.to, z0 = X.val(F, a[0], a[1]), z1 = X.val(F, t[0], a[1]), z2 = X.val(F, t[0], t[1]), up = 0.05 / g.sc[2], p0 = V.at(w3([a[0], a[1], z0 + up])), p1 = V.at(w3([t[0], a[1], z1 + up])), p2 = V.at(w3([t[0], t[1], z2 + up])), sg = function(v){ return (v >= 0 ? '+' : '') + num(v); }; stroke(b, [p0, p1], '#fff', 9); stroke(b, [p1, p2], '#fff', 9); stroke(b, [p0, p1], HEX[0], 5.4); stroke(b, [p1, p2], HEX[1], 5.4); b.beginPath(); b.arc(p2[0], p2[1], 7, 0, 7); b.fillStyle = '#2F7A4A'; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); A.tags.push([p2[0] - 8, p2[1] - 8, 16, 16, 'end']);
      pill(b, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 24, sg(z1 - z0), { solid: HEX[0], free: 1, box: box }); pill(b, (p1[0] + p2[0]) / 2 + 30, (p1[1] + p2[1]) / 2, sg(z2 - z1), { solid: HEX[1], free: 1, box: box });
    }
    function side(b, B, i, h){ // one path cut open and seen from the side
      var g = G, F = g.F, n = g.nar, f = n ? 4 : 7, I = [B[0] + f, B[1] + f, B[2] - f, B[3] - f], nm = names(), R = i ? F.Y : F.X, fs = n ? 11 : 13.5, x = A.x, y = A.y, col = ink(i), z0 = g.zs[0], z1 = g.zs[1], tp = n ? 46 : 46, w = I[2] - I[0]; b.save(); rr(b, I[0], I[1], w, I[3] - I[1], 5); b.clip();
      if(h){ var c = (I[0] + I[2]) / 2, d = (I[1] + I[3]) / 2, l = n ? ['The side view', 'comes after', 'your answer'] : ['The side view ' + (i ? 'to the north' : 'to the east'), 'comes after your answer']; l.forEach(function(t, k){ txt(b, c, d + (k - (l.length - 1) / 2) * (n ? 17 : 22), t, { s: n ? 13 : 16, w: 800 }); }); b.restore(); return; }
      var mL = n ? 22 : 38, mR = n ? 8 : 18, bt = n ? 17 : 24, ku = (w - mL - mR) / (R[1] - R[0]), kv = (I[3] - I[1] - tp - bt - 6) / (z1 - z0), eq = !S.q; if(eq) ku = kv = Math.min(ku, kv); var ox = (I[0] + mL + I[2] - mR) / 2 - (R[0] + R[1]) / 2 * ku, oy = I[3] - bt - 6 + z0 * kv; function PX(t){ return ox + t * ku; } function PY(t){ return oy - t * kv; }
      var st = X.nice((I[2] - I[0]) / ku / (n ? 4 : eq && w > 340 ? 7 : 5)), sv = X.nice((I[3] - I[1]) / kv / (n ? 4 : 6)), k; b.strokeStyle = P.grid; b.lineWidth = 1.2; b.beginPath(); for(k = Math.ceil((I[0] - ox) / ku / st); PX(k * st) < I[2]; k++){ b.moveTo(PX(k * st), I[1]); b.lineTo(PX(k * st), I[3]); } for(k = Math.ceil((oy - I[3]) / kv / sv); PY(k * sv) > I[1]; k++){ b.moveTo(I[0], PY(k * sv)); b.lineTo(I[2], PY(k * sv)); } b.stroke();
      var q = [], at = i ? y : x; for(k = 0; k <= 60; k++){ var t = mix(R[0], R[1], k / 60); q.push([PX(t), PY(hz(i ? X.val(F, x, t) : X.val(F, t, y)))]); } b.beginPath(); b.moveTo(q[0][0], I[3] + 4); q.forEach(function(p){ b.lineTo(p[0], p[1]); }); b.lineTo(q[60][0], I[3] + 4); b.closePath(); b.fillStyle = grad(b, 0, PY(z1), 0, I[3], [[0, dark() ? '#7E5A36' : '#B98A58'], [1, dark() ? '#4E351C' : '#83582E']]); b.fill(); stroke(b, q.map(function(p){ return [p[0], p[1] + 3]; }), dark() ? '#4F7A38' : '#76A854', n ? 6 : 8); stroke(b, q, HEX[i], n ? 2.6 : 3.8);
      // the plank of this slope, with one step of 1 (Explore) or a fifth of the ground
      var ms = slopes()[i], m = ms * smooth(A.big), zc = hz(X.val(F, x, y)), px = PX(at), py = PY(zc), run = eq ? 1 : X.nice((R[1] - R[0]) / 5), L = Math.min(run * 1.25, 1.3 * (I[3] - I[1]) / kv / 2 / Math.max(0.2, Math.abs(m))), ex = [px + L * ku, py - L * m * kv], sx = [px - L * ku * 0.8, py + L * m * kv * 0.8]; stroke(b, [sx, ex], '#6B4015', n ? 6 : 8.5); stroke(b, [sx, ex], '#E6B574', n ? 3.6 : 5.4);
      if(Math.abs(m) > 0.004){ var r2 = Math.min(run, L), cr = [px + r2 * ku, py], ce = [cr[0], py - m * r2 * kv]; stroke(b, [[px, py], cr], P.ink, 1.8, 1, [4, 4]); stroke(b, [cr, ce], col, n ? 2.4 : 3); }
      hiker(b, px, py, n ? 24 : 34, 0, 1); for(k = Math.ceil(R[0] / st - 1e-9); k * st <= R[1] + 1e-9; k++) if(PX(k * st) > I[0] + (eq ? 12 : mL + 9) && PX(k * st) < I[2] - (n ? 26 : 34)) txt(b, PX(k * st), I[3] - (n ? 9 : 12), num(k * st, 3), { s: fs, w: 800, fg: '#fff', halo: 'rgba(40,24,8,.75)' }); for(k = Math.ceil(z0 / sv - 1e-9); k * sv <= z1 + 1e-9; k++) if(PY(k * sv) > I[1] + tp - 6 && PY(k * sv) < I[3] - bt - 4) txt(b, I[0] + (n ? 20 : 32), PY(k * sv), num(k * sv, 3), { s: fs, w: 700, al: 'right', halo: P.sky1 }); b.beginPath(); b.arc(I[2] - (n ? 11 : 15), I[3] - (n ? 11 : 15), n ? 8.5 : 11, 0, 7); b.fillStyle = HEX[i]; b.fill(); txt(b, I[2] - (n ? 11 : 15), I[3] - (n ? 11 : 15) + 0.5, nm[i], { s: n ? 13 : 15.5, w: 900, fg: '#fff' }); b.restore();
      var bx = [I[0] + 3, I[1] + 3, I[2] - 3, I[3] - 3]; pill(b, I[0] + 5, I[1] + (n ? 14 : 20), S.q ? nm[1 - i] + ' stays ' + num(i ? x : y) : (w < 340 ? '' : 'Going ' + DIR[i] + ': ') + nm[1 - i] + ' stays ' + num(i ? x : y), { solid: HEX[i], al: 'left', box: bx }); if(n) pill(b, I[0] + 5, I[1] + 38, 'slope ' + num(ms), { col: col, al: 'left', box: bx }); else pill(b, I[2] - 5, I[1] + 20, 'slope ' + num(ms), { col: col, al: 'right', box: bx });
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '';
    function part(F, i){ var e = i ? F.fy : F.fx, v = (i ? X.dy : X.dx)(F, S.x, S.y), r = +v.toFixed(2), same = !/[xy]/.test(e); return '<b class="is-' + 'en'[i] + '">' + window.CclTex.html('$f_' + 'xy'[i] + ' = ' + X.tex(e) + (same ? '' : (Math.abs(r - v) < 1e-9 ? ' = ' : ' \\approx ') + X.tn(r)) + '$', { wrap: true }) + '</b>'; }
    function words(){
      if(!S.q){
        var F = fig(), line = A.walk ? X.walking(F, A.walk.i, S.x, S.y) : X.because(F, S.x, S.y); cause.say(line); said = line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1');
        form.innerHTML = '<span class="pl-f">' + window.CclTex.html('$f(x, y) = ' + X.tex(F.f) + '$', { wrap: true }) + '</span>' + (A.walk ? ' <span class="pl-at">with ' + (A.walk.i ? 'x = ' + num(S.x) : 'y = ' + num(S.y)) + ' all the way</span>' : ' <span class="pl-at">at (' + num(S.x) + ', ' + num(S.y) + '):</span> ' + part(F, 0) + ' ' + part(F, 1)) + (S.board && !A.walk ? '<span class="pl-pl">Tangent plane: ' + window.CclTex.html('$' + X.planeTex(F, S.x, S.y) + '$', { wrap: true }) + '</span>' : ''); say(said); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px';
      }
      cv.setAttribute('aria-label', S.q ? aria() : fig().label + ', a model landscape with a hiker at x = ' + num(S.x) + ', y = ' + num(S.y) + '. ' + said); refLater();
    }
    function aria(){ var p = S.q.p, F = p.F, a = p.at; if(p.pic !== 'map') return 'A ground plate with the spot of the question' + (hush() ? '.' : ', the surface above it and its two slopes.'); var d = 0.5, z = function(x, y){ return num(X.val(F, x, y)); }; return 'A map with contour lines. Height at the spot ' + z(a[0], a[1]) + ', a little to the east ' + z(a[0] + d, a[1]) + ', to the west ' + z(a[0] - d, a[1]) + ', to the north ' + z(a[0], a[1] + d) + ', to the south ' + z(a[0], a[1] - d) + '.'; }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-ps-hiker', text: 'Drag the hiker', side: 'below', at: function(){ var p = G && G.box ? V.at(on(A.x, A.y)) : [0, 0]; return [p[0], p[1] + (G ? drop() : 0)]; } });
    var tour = K.tour({ key: 'ccl-ps', label: 'Show me how', steps: [
      { id: 'hiker', text: 'Drag the hiker over the land. Both side views show the ground under their feet.', target: function(){ return W.knob; } }, { id: 'walk', text: 'Walk east. Only x changes, y stays. Then walk north.', target: function(){ return WB[0]; } }, { id: 'top', text: 'Look from above. Where the lines are close together, the ground is steep.', target: function(){ return tb; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var UV = D3.view({}); UV.turn(pad, { limits: [0.2, 1.2], onTurn: function(){ UV.yaw = clamp(UV.yaw, -1.3, 0.1); U.yaw = UV.yaw; U.pitch = UV.pitch; if(!raf) paint(); }, when: function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; return A.top === 0; } });
    pad.addEventListener('keydown', function(e){ if(e.key === 'Home' && G){ U.yaw = UV.yaw = HOME[0]; U.pitch = UV.pitch = HOME[1]; e.preventDefault(); paint(); } }); pad.addEventListener('focus', function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; });
    var ref = el('div', 'pl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var F = fig(), z = X.val(F, S.x, S.y), a = X.dx(F, S.x, S.y), c = X.dy(F, S.x, S.y); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This spot in numbers</h3><p>' + Q.rich('$f(x, y) = ' + X.tex(F.f) + '$') + '</p><div class="pl-tb"><table><thead><tr><th>Small step</th><th>Slopes say</th><th>Really</th></tr></thead><tbody>' + [[0.1, 0], [0, 0.1], [0.1, 0.1]].map(function(q){ return '<tr><td>' + (q[0] ? '0.1 east' : '') + (q[0] && q[1] ? ' and ' : '') + (q[1] ? '0.1 north' : '') + '</td><td>' + num(z, 3) + ' → ' + num(z + a * q[0] + c * q[1], 3) + '</td><td>' + num(X.val(F, S.x + q[0], S.y + q[1]), 3) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
      ref.innerHTML = o + '<h3 class="ls-title-l">How to find a partial derivative</h3><p>' + Q.rich('For $f_x$ read $y$ as a plain number and differentiate by $x$. For $f_y$ read $x$ as a number. In $x^2y$ the $y$ is a factor and stays: $f_x = 2xy$. A term without $x$ is a constant for $f_x$ and gives 0.') + '</p><p>Always say what stays: “With y still at 1, the ground falls 2 for one step of 1 east.”</p><h3 class="ls-title-l">The tangent plane</h3><p>' + Q.rich('$z = f(a, b) + f_x(a, b)(x - a) + f_y(a, b)(y - b)$') + '</p><p>It lies on both slopes and stands in for the surface near the spot. A step changes the height by slope times step, once for each letter. That sum is a change of height, not a slope.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Orange is the way east, where y stays. Blue is the way north, where x stays. The thin brown lines join places of the same height. Drag the land to turn it.</p><h3 class="ls-title-l">What is simplified</h3><p>The land is drawn flatter than it is. The two side views have the true steepness in Explore. A plank shows the slope only at the hiker\'s feet. In other directions than east and north the ground has slopes too; those belong to the next course.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; fresh = true; G = null; W.hide(true); U.yaw = HOME[0]; U.pitch = HOME[1]; layout(true); words(); }, touched: function(){}, tried: function(){ return false; },
      done: function(){ words(); if(K.reduced()){ snapA(); paint(); } else { if(pic() !== 'map') A.big = 0; A.board = 0; run(); } see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on1 = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); A.walk = null; S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on1); [head.el, why, bar, bot].forEach(function(x){ x.hidden = on1; }); below.hidden = !on1;
      if(on1) quiz.start(); else { S.q = null; fresh = true; G = null; layout(true); change(); } refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'pl-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); layout(true); change(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty) quiz.type(ty[1]); quiz.set(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ quiz.place(); layout(); words(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks (scripts/tools-v2/ccl-tools-sweep.mjs), never by the page
    function problem(seed, t){ quiz.type(t || ''); if(S.mode !== 'quiz') go('quiz', true); quiz.next(seed); }
    function set(id, fx, fy, top, board){ if(S.mode !== 'explore') go('explore', true); S.id = id; var F = fig(); S.x = +(F.X[0] + Math.round((F.X[1] - F.X[0]) * fx * 10) / 10).toFixed(1) + 0; S.y = +(F.Y[0] + Math.round((F.Y[1] - F.Y[0]) * fy * 10) / 10).toFixed(1) + 0; S.top = !!top; S.board = !!board; geometry(); change(); }
    window.__cclps = { S: S, A: A, U: U, G: function(){ return G; }, quiz: quiz, problem: problem, set: set, paint: paint, busy: function(){ return !!raf; }, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.filter(function(t){ return !t[4]; }); },
      states: [].concat.apply([], X.LAND.map(function(f){ return [].concat.apply([], [[0, 0], [0.5, 0.5], [0.8, 0.75], [0.3, 0.8], [1, 1], [0.7, 0.2]].map(function(p){ return [[f.id, p[0], p[1], 0, 0], [f.id, p[0], p[1], 1, 0], [f.id, p[0], p[1], 0, 1]]; })); })) };
  });
})();
