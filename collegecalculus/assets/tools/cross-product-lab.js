/* Cross Product Lab (collegecalculus/tools/cross-product-lab.html): docs/tools-v2-cross-product-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a × b stands at a right angle to both, its length is the area between them, and the order picks the side. On a camp site two poles
   a (orange) and b (blue) start at one ring, a cloth is stretched between them, and a mast (violet) stands on the cloth. The student carries the
   tip of b (drag, keys), raises and lowers it, and swaps the order. Beside it the same cloth lies flat on squared paper, and a right hand, seen
   from the same place as the camp, curls from the first pole to the second.

   S is the state; A is what the picture shows now. Model: CclMath.crossProductLab. 3D: CclSolid. Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz.
   Space: x right, y away from you, z up; the ring is at 0, the deck DZ below it. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, D3 = window.CclSolid, X = M && M.crossProductLab;
  if(!T || !X || !Q || !D3) return;
  var SLUG = 'cross-product-lab', num = X.num, HEX = ['#BF4E06', '#1C62B2', '#7B2FA6'], DEEP = ['#6E2C02', '#0E3563', '#421160'], DZ = -2.5, HALF = 3.5, MS = 0.26, HOME = [-0.42, 0.56];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function w3(p){ return [p[0], p[2], -p[1]]; }
  var C = { light: { sky: ['#8CC6E8', '#CFE9F5', '#F3F6E4'], far: ['#9DBBC4', '#7FA39F', '#5F8B78'], pine: ['#2F6147', '#3C7553'], grass: ['#8DB765', '#5F9147'], blade: 'rgba(38,82,30,.5)', cloud: 'rgba(255,255,255,.92)', wood: [206, 164, 112], paper: '#FFFDF6', grid: 'rgba(60,100,120,.24)', ink: '#12212C', side: [232, 210, 246], back: [243, 222, 176], pane: ['#D9ECF3', '#F7FAF3'], k: 1 },
    dark: { sky: ['#0E1B33', '#1C3350', '#3A4D66'], far: ['#2A3E52', '#20333F', '#182A30'], pine: ['#10241F', '#173027'], grass: ['#2C4A31', '#1C3423'], blade: 'rgba(120,170,110,.28)', cloud: 'rgba(120,145,175,.38)', wood: [142, 108, 70], paper: '#1A2830', grid: 'rgba(180,215,230,.2)', ink: '#EEF3F5', side: [190, 158, 214], back: [200, 176, 128], pane: ['#1B2F42', '#24404A'], k: 0.84 } }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function caseOf(id){ return X.CASES.filter(function(c){ return c.id === id; })[0]; }
    var S = { mode: 'explore', id: 'right', b: [0, 2.5, 0], swap: false, top: false, q: null, from: null, did: '' }, past = [], G = null, dpr = 1, font = 'sans-serif', sky = null, land = null;
    function Z(){ var c = caseOf(S.id); return { c: c, a: c.a, b: S.b, swap: S.swap }; }

    /* ---- the stage */
    var stage = el('div', 'cp-stage'), head = K.head({ purpose: 'Two poles, one cloth: the mast shows a × b.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cp-scene', '<svg class="cp-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cp-cv" role="img"></canvas><div class="cp-turn" tabindex="0" role="img" aria-label="The camp. Arrow keys turn it, Home turns it back."></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), pad = scene.querySelector('.cp-turn'), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var form = el('div', 'cp-form'), cause = K.cause({ label: 'What the product does here' }), why = el('div', 'cp-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var bar = el('div', 'cp-bar'), bot = el('div', 'cp-bot'); scene.appendChild(bar); scene.appendChild(bot);
    var lab = el('label', 'cp-from', '<span class="tk2-sr">Case</span>'), sel = el('select', 'cp-sel'); lab.appendChild(sel); bar.appendChild(lab); sel.innerHTML = X.CASES.map(function(f){ return '<option value="' + f.id + '">' + f.label + '</option>'; }).join('');
    sel.addEventListener('change', function(){ keep(); S.id = sel.value; S.b = caseOf(S.id).b.slice(); first(); fresh(); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'case-' + S.id }); });
    function btn(cls, html, box, fn){ var b = el('button', 'cp-b ' + cls, html); b.type = 'button'; b.addEventListener('click', fn); box.appendChild(b); return b; }
    function arrowIcon(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
    var tb = btn('cp-tog', 'From above', bar, function(){ keep(); S.top = !S.top; first(); tour.did('top'); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'above' }); });
    var ub = btn('cp-ib', arrowIcon('M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3'), bar, function(){ if(!past.length) return; var p = past.pop(); S.id = p.id; S.b = p.b; S.swap = p.swap; S.top = p.top; first(); fresh(); change(); }); ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo';
    var sb = btn('cp-swap', '', bot, function(){ keep(); S.swap = !S.swap; first(); fresh(); S.did = 'swap'; tour.did('swap'); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'swap' }); });
    var LB = [1, -1].map(function(d){ return btn('cp-lift', (d > 0 ? 'Raise' : 'Lower') + ' b ' + arrowIcon(d > 0 ? 'M12 20V5M6 11l6-6 6 6' : 'M12 4v15M6 13l6 6 6-6'), bot, function(){ var n = lifted(d); if(!n) return; keep(); fresh(); S.from = X.facts(Z()).area; S.b = n; first(); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'lift' }); }); });
    function lifted(d){ var n = S.b.slice(); do n[2] += d * X.STEP; while(!n[0] && !n[1] && !n[2]); return Math.abs(n[2]) > X.LIM[2] + 1e-9 ? null : n; }
    function keep(){ past.push({ id: S.id, b: S.b.slice(), swap: S.swap, top: S.top }); if(past.length > 80) past.shift(); }
    function fresh(){ S.from = null; S.did = ''; }
    function first(){ cue.hide(true); }

    /* ---- the knob at the tip of b: x, y and z coded in one value */
    function enc(b){ return (Math.round((b[0] + 3) * 2) * 100 + Math.round((b[1] + 3) * 2)) * 100 + Math.round((b[2] + 2) * 2); }
    function dec(v){ return [Math.floor(v / 10000) / 2 - 3, Math.floor(v / 100) % 100 / 2 - 3, v % 100 / 2 - 2]; }
    var off = [22, 0], start = null;
    var W = K.handle(layer, { key: 'ccl-cp-pole', label: 'Tip of pole b', value: 0, step: 1, chip: false, at: function(){ if(!G) return [0, 0]; var p = V.at(w3(A.b)); return [p[0] + off[0], p[1] + off[1]]; }, dir: function(){ return 0; },
      pick: function(x, y){ var m = 1e9, r = null, i, j; for(i = -6; i <= 6; i++) for(j = -6; j <= 6; j++){ if(!i && !j && !S.b[2]) continue; var p = V.at(w3([i / 2, j / 2, S.b[2]])), d = Math.hypot(p[0] + off[0] - x, p[1] + off[1] - y); if(d < m){ m = d; r = [i / 2, j / 2, S.b[2]]; } } return enc(r); },
      keys: function(v, k, big){ var b = S.b.slice(), d = big ? 1 : X.STEP, i = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowUp: [1, 1], ArrowDown: [1, -1], PageUp: [2, 1], PageDown: [2, -1] }[k]; if(k === 'Home') return enc(caseOf(S.id).b); if(!i) return undefined; do b[i[0]] = b[i[0]] + d * i[1]; while(!b[0] && !b[1] && !b[2]); return Math.abs(b[i[0]]) > X.LIM[i[0]] ? null : enc(b); },
      valuetext: function(v){ var b = dec(v), z = Z(); z.b = b; return 'b = ' + X.vs(b) + ', product ' + X.vs(X.product(z)); }, tag: function(){ return ''; },
      onStart: function(){ keep(); fresh(); start = X.product(Z()); S.from = X.len(start); }, onInput: function(v){ S.b = dec(v); var n = X.product(Z()), c = caseOf(S.id); S.did = start && X.dot(start, n) < 0 && !c.a[2] && !S.b[2] ? 'past' : ''; first(); tour.did('pole'); words(); buttons(); run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && X.same(p.b, S.b) && p.id === S.id && p.swap === S.swap && p.top === S.top) past.pop(); buttons(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'pole' }); } });
    W.el.classList.add('cp-knob'); W.knob.querySelector('.tk2-ar').innerHTML = '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>';

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 480 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 136 : 150)), ph ? 520 : 480, ph ? 620 : 640) + 'px';
    }
    var V = D3.view({ far: 5 }), VH = D3.view({ far: 7 }), U = { yaw: HOME[0], pitch: HOME[1] }, FP = [];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function(q){ FP.push(w3([q[0] * HALF, q[1] * HALF, DZ - 0.25]), w3([q[0] * 3, q[1] * 3, 1.35]), w3([q[0] * 0.8, q[1] * 0.8, 2.2])); });
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, q = !!S.q, top = q ? 6 : g.nar ? 56 : 58, foot = 8;
      if(g.nar){ var ph = q ? 158 : 168, y = h - foot - ph, m = w / 2; g.S = [2, top, w - 2, y - (q ? 4 : 50)]; g.B = [[7, y, m - 3, h - foot], [m + 3, y, w - 7, h - foot]]; } else { var bw = Math.round(w * (w > 1100 ? 0.33 : 0.35)), x0 = w - bw - 8, hh = (h - 28 - 10) / 2; g.S = [8, top, x0 - 8, h - (q ? 8 : 60)]; g.B = [[x0, 14, w - 14, 14 + hh], [x0, 24 + hh, w - 14, h - 14]]; }
      G = g; sky = land = null; pad.style.left = g.S[0] + 'px'; pad.style.top = g.S[1] + 'px'; pad.style.width = g.S[2] - g.S[0] + 'px'; pad.style.height = g.S[3] - g.S[1] + 'px'; bot.style.left = g.S[0] + 4 + 'px'; bot.style.width = g.nar ? w - 12 + 'px' : ''; bot.style.top = g.S[3] + (g.nar ? 4 : 6) + 'px'; if(snapNow){ snapNow = false; snapA(); } aim(); W.place(); if(cue.active()) cue.place(); paint(); run();
    }
    function aim(){ var g = G, t = smooth(A.top), m = g.nar ? 10 : 24; V.yaw = mix(U.yaw, 0, t); V.pitch = mix(U.pitch, 1.5, t); V.far = 1 / mix(1 / 5, 1 / 14, t); V.use(V.fit(FP, [g.S[0] + m, g.S[1] + (g.nar ? 8 : 14), g.S[2] - m, g.S[3] - (g.nar ? 16 : 22)])); var p = V.at(w3(A.b)), o = V.at([0, 0, 0]), l = Math.hypot(p[0] - o[0], p[1] - o[1]), d = g.nar ? 20 : 24; if(l > 6) off = [(p[0] - o[0]) / l * d, (p[1] - o[1]) / l * d]; }

    /* ================================================================ what moves */
    var A = { a: [2, 0, 0], b: [0, 2, 0], f: 1, m: 1, top: 0, sheet: 0, tri: 0, hand: null, t: 0, tags: [] }, raf = 0, last = 0, drawn = 0, seen = true, snapNow = true, moving = false;
    function hush(){ return !!S.q && !S.q.show && !S.q.done; }
    function kq(p){ var m = 0; [p.a, p.b, p.a0, p.b0].forEach(function(v){ if(v) v.forEach(function(x, i){ m = Math.max(m, Math.abs(x) * (i === 2 ? 1.5 : 1)); }); }); return 2.4 / m; }
    function goal(){ // the vectors the picture should show, the side of the mast and how far things are open
      if(!S.q) return { a: caseOf(S.id).a, b: S.b, f: S.swap ? -1 : 1, m: 1, top: S.top ? 1 : 0, sheet: S.id === 'plane' ? 1 : 0, tri: S.id === 'tri' ? 1 : 0 };
      var p = S.q.p, h = hush(), k = kq(p), pre = p.type === 'rules' && h; return { a: X.mul(pre ? p.a0 : p.a, k), b: X.mul(pre ? p.b0 : p.b, k), f: p.swap ? -1 : 1, m: h && !pre ? 0 : 1, top: p.top && h ? 1 : 0, sheet: p.shape === 'plane' && !h ? 1 : 0, tri: p.shape === 'tri' ? 1 : 0 };
    }
    function snapA(){ var g = goal(); A.a = g.a.slice(); A.b = g.b.slice(); ['f', 'm', 'top', 'sheet', 'tri'].forEach(function(k){ A[k] = g[k]; }); A.hand = null; }
    function change(){ sel.value = S.id; W.value(enc(S.b)); W.hide(!!S.q); buttons(); if(K.reduced()) snapA(); words(); if(G){ aim(); W.place(); } if(K.reduced()) paint(); else run(); }
    function buttons(){ tb.setAttribute('aria-pressed', String(S.top)); ub.disabled = !past.length; sb.innerHTML = 'Swap to ' + (S.swap ? 'a × b' : 'b × a'); LB[0].disabled = !lifted(1); LB[1].disabled = !lifted(-1); }
    function run(){ if(!G) return; if(K.reduced()){ snapA(); aim(); paint(); return; } moving = true; if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(a, b, d){ return Math.abs(a - b) <= d ? b : a + (b > a ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !seen || document.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, g, k, i, on = false;
      if(!moving && last && t - last < 48){ raf = requestAnimationFrame(tick); return; } // only the clouds and the cloth's folds: 20 pictures a second are enough
      last = t; A.t += d; g = goal(); k = 1 - Math.exp(-d * (W.dragging() ? 22 : 9)); [['a', g.a], ['b', g.b]].forEach(function(q){ var v = A[q[0]], m = 0; for(i = 0; i < 3; i++) m = Math.max(m, Math.abs(q[1][i] - v[i])); if(m < 0.006) A[q[0]] = q[1].slice(); else { on = true; A[q[0]] = v.map(function(x, j){ return x + (q[1][j] - x) * k; }); } });
      [['f', 1.9], ['m', 1.3], ['top', 1.2], ['sheet', 1.4], ['tri', 1.8]].forEach(function(q){ A[q[0]] = near(A[q[0]], g[q[0]], q[1] * d); if(A[q[0]] !== g[q[0]]) on = true; }); aim(); if(paint(d)) on = true; moving = on; raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the camp */
    function canvas(w, h){ var c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); var b = c.getContext('2d'); b.scale(dpr, dpr); return { c: c, b: b }; }
    function pine(b, x, y, h, col, trunk){ b.fillStyle = trunk; b.fillRect(x - h * 0.025, y - h * 0.16, h * 0.05, h * 0.17); for(var i = 0; i < 5; i++){ var t = i / 5, w = h * 0.21 * (1 - t * 0.78), y0 = y - h * (0.1 + 0.17 * i); b.beginPath(); b.moveTo(x, y0 - h * 0.27); b.quadraticCurveTo(x + w * 0.45, y0 - h * 0.08, x + w, y0); b.quadraticCurveTo(x + w * 0.4, y0 + h * 0.03, x, y0 + h * 0.012); b.quadraticCurveTo(x - w * 0.4, y0 + h * 0.03, x - w, y0); b.quadraticCurveTo(x - w * 0.45, y0 - h * 0.08, x, y0 - h * 0.27); b.fillStyle = col; b.fill(); b.beginPath(); b.moveTo(x, y0 - h * 0.25); b.quadraticCurveTo(x - w * 0.45, y0 - h * 0.08, x - w, y0); b.quadraticCurveTo(x - w * 0.5, y0 + h * 0.01, x - w * 0.15, y0 - h * 0.02); b.closePath(); b.fillStyle = 'rgba(255,255,220,.09)'; b.fill(); } }
    function tent(b, x, y, h){ b.fillStyle = 'rgba(10,24,10,.22)'; b.beginPath(); b.ellipse(x + h * 0.2, y + 2, h * 1.15, h * 0.12, 0, 0, 7); b.fill(); function poly(q, c){ b.beginPath(); q.forEach(function(p, i){ if(i) b.lineTo(x + p[0] * h, y - p[1] * h); else b.moveTo(x + p[0] * h, y - p[1] * h); }); b.closePath(); b.fillStyle = c; b.fill(); } poly([[-0.1, 0.86], [0.62, 0.8], [1.2, 0.02], [0.45, -0.03]], dark() ? '#7A3524' : '#C6543A'); poly([[-0.75, 0], [-0.1, 0.86], [0.45, -0.03]], dark() ? '#99452F' : '#E2704F'); poly([[-0.3, 0], [-0.1, 0.6], [0.1, -0.01]], dark() ? '#F2B95C' : '#5A2116'); if(!dark()) poly([[-0.3, 0], [-0.1, 0.6], [-0.18, 0]], '#F0A07F'); }
    function drawLand(){
      var g = G, w = g.W * 1.7, h = 190, o = canvas(w, h), b = o.b, r = M.rng(9), i, x; [[96, 34, 0.011, 0], [118, 24, 0.019, 1], [136, 14, 0.03, 2]].forEach(function(q){ b.beginPath(); b.moveTo(0, h); for(x = 0; x <= w; x += 6) b.lineTo(x, q[0] - q[1] * (Math.sin(x * q[2] + q[3]) + 0.5 * Math.sin(x * q[2] * 2.3 + 2 * q[3]))); b.lineTo(w, h); b.closePath(); b.fillStyle = grad(b, 0, q[0] - q[1] * 1.5, 0, h, [[0, P.far[q[3]]], [1, P.far[Math.min(2, q[3] + 1)]]]); b.fill(); });
      for(i = 0, x = -10; x < w + 20; i++){ var u = 34 + 40 * r(); if(i % 9 > 5){ x += 26; continue; } pine(b, x, 166 + 8 * r(), u, P.pine[1], dark() ? '#1B140E' : '#5A4028'); x += 12 + 20 * r(); } for(i = 0; i < 6; i++) pine(b, w * [0.05, 0.13, 0.36, 0.62, 0.8, 0.94][i], 184, 92 + 34 * r(), P.pine[0], dark() ? '#150F0A' : '#4A331F'); tent(b, w * 0.235, 184, 42);
      b.fillStyle = grad(b, 0, 168, 0, h, [[0, P.grass[0] + '00'], [1, P.grass[0]]]); b.fillRect(0, 168, w, 22); return o.c;
    }
    function drawSky(){
      var g = G, o = canvas(g.W, g.H), b = o.b, r = M.rng(4), i; b.fillStyle = grad(b, 0, 0, 0, g.H * 0.55, [[0, P.sky[0]], [0.6, P.sky[1]], [1, P.sky[2]]]); b.fillRect(0, 0, g.W, g.H); if(dark()){ for(i = 0; i < 90; i++){ b.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * r()) + ')'; b.beginPath(); b.arc(r() * g.W, r() * g.H * 0.36, 0.5 + r(), 0, 7); b.fill(); } } var sx = g.nar ? g.W * 0.84 : g.W * 0.5; b.fillStyle = dark() ? '#F4EFD6' : '#FFF3B8'; b.beginPath(); b.arc(sx, g.nar ? 74 : 40, dark() ? 13 : 17, 0, 7); b.fill(); b.globalAlpha = 0.25; b.beginPath(); b.arc(sx, g.nar ? 74 : 40, 30, 0, 7); b.fill(); return o.c;
    }
    function cloud(b, x, y, u){ b.fillStyle = P.cloud; b.beginPath(); [[-1.5, 0.1, 0.62], [-0.7, -0.3, 0.85], [0.3, -0.45, 1], [1.2, -0.05, 0.75], [0.2, 0.15, 0.9]].forEach(function(q){ b.moveTo(x + (q[0] + q[2]) * u, y + q[1] * u); b.arc(x + q[0] * u, y + q[1] * u, q[2] * u, 0, 7); }); b.fill(); }
    var TUFT = []; (function(){ var r = M.rng(77), i; for(i = 0; i < 90; i++) TUFT.push([r(), r(), 0.6 + r()]); })();
    function camp(b){
      var g = G, i, hy = g.S[1] + (g.S[3] - g.S[1]) * (0.27 - (V.pitch - HOME[1]) * 1.15) + (g.nar ? 8 : 26); if(!sky) sky = drawSky(); b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(sky, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(hy > -20){ if(!land) land = drawLand(); for(i = 0; i < 3; i++) cloud(b, ((i * 0.37 + 0.1) * (g.W + 200) + A.t * (5 + 2 * i)) % (g.W + 200) - 100, hy - 128 + 26 * i, 15 + 5 * (i % 2)); var sh = clamp((V.yaw - HOME[0]) * 260, -g.W * 0.35, g.W * 0.35); b.drawImage(land, -g.W * 0.35 + sh, hy - 176, g.W * 1.7, 190); }
      var y0 = Math.max(0, hy + 6); b.fillStyle = grad(b, 0, hy, 0, hy + g.H * 0.75, [[0, P.grass[0]], [1, P.grass[1]]]); b.fillRect(0, y0, g.W, g.H - y0); b.strokeStyle = P.blade; b.lineCap = 'round'; TUFT.forEach(function(t, n){ var y = hy + 14 + t[1] * t[1] * (g.H - Math.min(0, hy)), x = t[0] * g.W, u = (3 + 7 * t[1]) * t[2], sw = 1.2 * Math.sin(A.t * 1.3 + n); if(y < y0 + 4 || y > g.H) return; b.lineWidth = 1.4; b.beginPath(); b.moveTo(x - 3, y); b.quadraticCurveTo(x - 4, y - u * 0.6, x - 5 + sw, y - u); b.moveTo(x, y); b.quadraticCurveTo(x, y - u * 0.7, x + 1 + sw, y - u * 1.25); b.moveTo(x + 3, y); b.quadraticCurveTo(x + 4, y - u * 0.6, x + 6 + sw, y - u * 0.9); b.stroke(); });
    }
    function poly(b, pts, css, al){ b.globalAlpha = al == null ? 1 : al; b.beginPath(); pts.forEach(function(p, i){ var q = V.at(w3(p)); if(i) b.lineTo(q[0], q[1]); else b.moveTo(q[0], q[1]); }); b.closePath(); b.fillStyle = css; b.fill(); b.globalAlpha = 1; }
    function deck(b){
      var S3 = D3.scene(V), h = HALF, i, j, wood = D3.mul(P.wood, 1), k; poly(b, [[-h - 0.25, -h - 0.25, DZ - 0.3], [h + 0.25, -h - 0.25, DZ - 0.3], [h + 0.25, h + 0.25, DZ - 0.3], [-h - 0.25, h + 0.25, DZ - 0.3]], '#0A1A08', 0.28); [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(function(q, n){ var a = [q[0], q[1]], c = [[h, -h], [h, h], [-h, h], [-h, -h]][n], f = [[a[0], a[1], DZ - 0.3], [c[0], c[1], DZ - 0.3], [c[0], c[1], DZ], [a[0], a[1], DZ]]; S3.face(f.map(w3), D3.mul(wood, 0.72), { edge: 'rgba(60,34,10,.4)' }); });
      for(i = 0; i < 14; i++) for(j = 0; j < 2; j++){ var y0 = -h + i * 0.5, x0 = j ? (i % 3 - 1) * 1.1 : -h, x1 = j ? h : (i % 3 - 1) * 1.1; S3.face([[x0, y0, DZ], [x1, y0, DZ], [x1, y0 + 0.5, DZ], [x0, y0 + 0.5, DZ]].map(w3), D3.mul(wood, 0.93 + 0.05 * ((i * 7 + j * 3) % 4)), { edge: 'rgba(80,48,18,.32)', ew: 0.9 }); }
      for(k = -3; k <= 3; k++){ var c = k ? 'rgba(255,250,235,.5)' : 'rgba(255,255,255,.95)', w = k ? 1 : 2.2; S3.line(w3([k, -h, DZ]), w3([k, h, DZ]), c, w, { lift: 0.4 }); S3.line(w3([-h, k, DZ]), w3([h, k, DZ]), c, w, { lift: 0.4 }); } S3.paint(b);
    }
    function scales(b){ // the letters of the axes, and in Explore the meters along the two near edges
      var g = G, n = g.nar, t = smooth(A.top), org = caseOf(S.id).P || [0, 0, 0]; [0, 1].forEach(function(i){ var at = function(v){ return V.at(w3(i ? [HALF + 0.1, v, DZ] : [v, -HALF - 0.1, DZ])); }, dx = i ? mix(0.7, 1, t) : mix(-0.6, 0, t), dy = i ? mix(0.7, 0, t) : 1, o = n ? 9 : 13, k, e = at(i ? 3.55 : 3.55), r = n ? 9 : 12; if(!S.q && !(n && !t)) for(k = -3; k <= 2; k++){ var p = at(k), x = p[0] + dx * o, y = p[1] + dy * o; if(!hits([x - 8, y - 7, 16, 14])) txt(b, x, y, num(k + org[i]), { s: n ? 11 : 13, fg: '#fff', halo: 'rgba(24,40,16,.8)' }); }
        var X0 = e[0] + dx * (o + 6), Y0 = e[1] + dy * (o + 4); X0 = clamp(X0, g.S[0] + r + 2, g.S[2] - r - 2); Y0 = clamp(Y0, g.S[1] + r, g.S[3] - r); b.beginPath(); b.arc(X0, Y0, r, 0, 7); b.fillStyle = '#22323F'; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); txt(b, X0, Y0 + 0.5, i ? 'y' : 'x', { s: n ? 13 : 16, w: 900, fg: '#fff' }); A.tags.push([X0 - r, Y0 - r, 2 * r, 2 * r, 'axis']); });
    }

    /* ---- writing on the picture */
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 3.6; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function hits(q, m){ m = m || 0; return A.tags.some(function(z){ return q[0] < z[0] + z[2] + m && q[0] + q[2] + m > z[0] && q[1] < z[1] + z[3] + m && q[1] + q[3] + m > z[1]; }); }
    function pill(b, x, y, t, o){
      o = o || {}; var fs = o.s || (G.nar ? 12.5 : 15), h = fs + 9, w, R = o.box || G.S, box, i; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + 14; function at(X0, Y0){ return [clamp(X0 - (o.al === 'left' ? 0 : o.al === 'right' ? w : w / 2), R[0] + 2, R[2] - w - 2), clamp(Y0 - h / 2, R[1] + 2, R[3] - h - 2), w, h]; } box = at(x, y);
      if(o.free) for(i = 1; i < 70 && hits(box, 2); i++){ var a = i * 2.4, r = 5 + i * 2.4; box = at(x + r * Math.cos(a), y + r * Math.sin(a)); }
      rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = o.solid || P.paper; b.fill(); b.lineWidth = 2; b.strokeStyle = o.solid ? '#fff' : o.col || P.ink; b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: o.solid ? '#fff' : o.col || P.ink }); A.tags.push(box); return box;
    }
    function along(p, q, r){ for(var i = 0; i <= 5; i++) A.tags.push([mix(p[0], q[0], i / 5) - r, mix(p[1], q[1], i / 5) - r, 2 * r, 2 * r, 'line']); } // names stay off an arrow
    function stroke(b, q, css, w, dash){ b.strokeStyle = css; b.lineWidth = w; b.lineCap = b.lineJoin = 'round'; if(dash) b.setLineDash(dash); b.beginPath(); q.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.stroke(); if(dash) b.setLineDash([]); }

    /* ---- poles, cloth, mast */
    function cols(){ var c = S.q && S.q.p.col && !hush() ? S.q.p.col : [0, 1]; return c; }
    function names(){ // what the two tips and the ring are called, and the product
      var p = S.q && S.q.p, z = Z(), n = G.nar, c = z.c; if(!p){ if(c.P) return { P: n ? 'P' : 'P (' + c.P.map(function(v){ return num(v); }).join(', ') + ')', tip: ['Q', 'R'].map(function(l, i){ return n ? l : l + ' (' + X.add(c.P, i ? S.b : c.a).map(function(v){ return num(v); }).join(', ') + ')'; }), mid: ['a', 'b'], c: S.swap ? 'b × a' : 'a × b' }; return { tip: ['a', 'b'].map(function(l, i){ return n ? l : l + ' ' + X.vs(i ? S.b : c.a); }), c: S.swap ? 'b × a' : 'a × b' }; }
      if(p.P) return { P: 'P', tip: p.two ? ['a', 'b'] : ['Q', 'R'], c: p.two ? 'normal vector' : 'the product' }; if(p.type === 'rules' && !hush()) return { tip: p.names, c: 'the new product' }; if(p.axes){ var nm = function(v){ var k = v.findIndex(function(x){ return x; }); return (v[k] < 0 ? '−' : '') + 'ijk'.charAt(k); }; return { tip: [nm(p.a), nm(p.b)], c: 'the product' }; } return { tip: ['a', 'b'], c: p.swap ? 'b × a' : 'a × b' };
    }
    function mastScale(){ if(!S.q) return MS; var g = goal(), l = X.len(X.cross(g.a, g.b)); return Math.min(0.34, 2.1 / Math.max(1e-9, l)); }
    function pt(u, v){ return [A.a[0] * u + A.b[0] * v, A.a[1] * u + A.b[1] * v, A.a[2] * u + A.b[2] * v]; }
    function camping(b, nm){
      var S3 = D3.scene(V), h = hush(), a = A.a, c = A.b, n = X.cross(a, c), area = X.len(n), i, j, N = 8, nar = G.nar, wide = nar ? 0.68 : 1, tri = A.tri > 0.5, eye = V.dir(w3(n))[2] * (A.f < 0 ? -1 : 1), known = A.m > 0.02, CO = cols(), side = known ? D3.mixColor(P.back, P.side, eye > 0 ? smooth(Math.abs(A.f) * A.m) : 0) : P.back, ms = mastScale(), top = X.mul(n, ms * A.f * smooth(A.m)), mast = X.len(top);
      // shadow on the deck: straight down
      var sh = tri ? [[0, 0], [1, 0], [0, 1]] : [[0, 0], [1, 0], [1, 1], [0, 1]]; poly(b, sh.map(function(q){ var p = pt(q[0], q[1]); return [p[0], p[1], DZ]; }), '#1D0F02', 0.3);
      // legs
      [[1, 0], [0, 1]].concat(tri || A.sheet > 0.5 ? [] : [[1, 1]]).forEach(function(q){ var p = pt(q[0], q[1]), f = [p[0], p[1], DZ]; if(Math.abs(p[0]) > 3.5 || Math.abs(p[1]) > 3.5) f = [p[0], p[1], DZ - 0.3]; for(j = 0; j < 5; j++){ var y0 = X.add(X.mul(f, 1 - j / 5), X.mul(p, j / 5)), y1 = X.add(X.mul(f, 1 - (j + 1) / 5), X.mul(p, (j + 1) / 5)); S3.line(w3(y0), w3(y1), '#4A2F14', 6 * wide, { cap: 'butt' }); S3.line(w3(y0), w3(y1), '#A87B48', 3.4 * wide, { lift: 0.02 }); } S3.dot(w3(f), 4.5 * wide, '#4A2F14', '#F3E2C6'); });
      // the whole plane, for the plane cases
      if(A.sheet > 0.01 && area > 1e-6){ var e1 = X.mul(a, 1 / X.len(a)), e2 = X.cross(X.mul(n, 1 / area), e1), R = 3.3 * smooth(A.sheet), m = 10; for(i = 0; i < m; i++) for(j = 0; j < m; j++){ var q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(function(z){ return w3(X.add(X.mul(e1, (z[0] / m * 2 - 1) * R), X.mul(e2, (z[1] / m * 2 - 1) * R))); }); S3.face(q, D3.mul(side, 0.95), { two: true, alpha: 0.42, edge: 'rgba(90,50,130,.25)', ew: 0.8, lift: -0.03 }); } }
      // the cloth, flat, with slow folds of light
      if(area > 1e-4) for(i = 0; i < N; i++) for(j = 0; j < N; j++){ if(tri && i + j >= N) continue; var cell = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; if(tri && i + j === N - 1) cell.splice(2, 1); var lt = 1 + 0.045 * Math.sin(i * 0.9 + j * 0.6 + A.t * 1.5) + 0.03 * Math.sin(j * 1.3 - A.t * 1.1); S3.face(cell.map(function(z){ return w3(pt(z[0] / N, z[1] / N)); }), D3.mul(side, lt * P.k), { two: true }); }
      var hem = known && eye > 0 ? '#6F3E94' : '#A4702C', edge = tri ? [[[1, 0], [0, 1]]] : [[[1, 0], [1, 1]], [[0, 1], [1, 1]]]; if(area > 1e-4) edge.forEach(function(q){ for(i = 0; i < 6; i++) S3.line(w3(pt(mix(q[0][0], q[1][0], i / 6), mix(q[0][1], q[1][1], i / 6))), w3(pt(mix(q[0][0], q[1][0], (i + 1) / 6), mix(q[0][1], q[1][1], (i + 1) / 6))), hem, 2.6 * wide, { lift: 0.25 }); }); if(tri) [[[1, 0], [1, 1]], [[0, 1], [1, 1]]].forEach(function(q){ S3.line(w3(pt(q[0][0], q[0][1])), w3(pt(1, 1)), 'rgba(34,50,63,.75)', 1.6, { dash: [5, 5] }); });
      // the two poles
      [a, c].forEach(function(v, k){ var col = CO[k], l = X.len(v), o = [0, 0, 0]; if(l < 0.02) return; shaft(S3, v, HEX[col], DEEP[col], 6 * wide, 0.32); });
      // the turn from the first to the second, and the mast
      var fr = first3(); if(fr && known && fr.th > 0.12){ var rad = Math.min(0.95, 0.5 * Math.min(X.len(a), X.len(c))), arc = [], k2 = 14; for(i = 0; i <= k2; i++){ var t = fr.th * mix(0.06, 0.9, i / k2) * smooth(A.m); arc.push(w3(X.add(X.mul(fr.u, rad * Math.cos(t)), X.mul(fr.v, rad * Math.sin(t))))); } S3.path(arc.slice(0, k2 - 1), '#fff', 7 * wide, { lift: 0.28 }); S3.path(arc.slice(0, k2 - 1), '#22323F', 3.6 * wide, { lift: 0.42 }); S3.arrow(arc[k2 - 3], arc[k2], '#22323F', 3.6 * wide, { head: 13 * wide, lift: 0.44 }); }
      if(mast > 0.03){ var md = X.mul(top, 1 / mast), sq = Math.min(0.26, mast * 0.5); if(mast > 0.25) [[a, 0], [c, 1]].forEach(function(q){ var u = X.mul(q[0], sq / Math.max(1e-6, X.len(q[0]))), w = X.mul(md, sq); S3.path([w3(u), w3(X.add(u, w)), w3(w)], '#22323F', 1.8, { lift: 0.13 }); });
        shaft(S3, top, HEX[2], DEEP[2], 7.6 * wide, 0.05); }
      S3.dot([0, 0, 0], 6.5 * wide, '#F5C543', '#22323F'); S3.paint(b);
      var O = V.at([0, 0, 0]), E = V.at(w3(top)); if(mast > 0.05 && eye < 0) stroke(b, [O, E], 'rgba(123,47,166,.75)', 2, [2, 6]); // seen through the cloth
      // names
      if(!S.q) A.tags.push([W0()[0] - 21, W0()[1] - 21, 42, 42, 'knob']); A.tags.push([O[0] - 8, O[1] - 8, 16, 16, 'ring']); [a, c].forEach(function(v){ var p = V.at(w3(v)); A.tags.push([p[0] - 7, p[1] - 7, 14, 14, 'tip']); }); if(mast > 0.2) A.tags.push([E[0] - 8, E[1] - 8, 16, 16, 'tip']); along(O, E, 7);
      function out(v, d){ var p = V.at(w3(v)), l = Math.hypot(p[0] - O[0], p[1] - O[1]) || 1; return [p[0] + (p[0] - O[0]) / l * d, p[1] + (p[1] - O[1]) / l * d]; } var d0 = nar ? 18 : 26, z = out(a, d0); if(X.len(a) > 0.05) pill(b, z[0], z[1], nm.tip[0], { solid: HEX[CO[0]], free: 1 }); z = out(c, S.q ? d0 : nar ? 48 : 62); if(X.len(c) > 0.05) pill(b, z[0], z[1], nm.tip[1], { solid: HEX[CO[1]], free: 1 }); if(mast > 0.12){ z = out(top, nar ? 17 : 22); pill(b, z[0], z[1], nm.c + (!S.q && G.W > 900 ? ', length ' + num(area) : ''), { solid: HEX[2], free: 1 }); }
      if(nm.P) pill(b, O[0] - (nar ? 18 : 30), O[1] + (nar ? 16 : 20), nm.P, { free: 1 }); if(nm.mid && !nar) [a, c].forEach(function(v, k){ var p = V.at(w3(X.mul(v, 0.55))); pill(b, p[0], p[1] + 20, nm.mid[k], { col: dark() ? ['#FFB27A', '#93C4F5'][k] : HEX[k], free: 1 }); });
    }
    function shaft(S3, v, css, deep, w, lift){ // an arrow from the ring to v, in pieces, so that the cloth can cover a part of it
      var l = X.len(v), px = V.at(w3(v)), p0 = V.at([0, 0, 0]), sc = Math.hypot(px[0] - p0[0], px[1] - p0[1]) / l || 1, hl = Math.min(l * 0.6, (w * 2 + 8) / Math.max(8, sc)), n = Math.max(1, Math.ceil((l - hl) / 0.35)), i, u = X.mul(v, 1 / l), b0 = l - hl; for(i = 0; i < n; i++){ var a = w3(X.mul(u, b0 * i / n)), c = w3(X.mul(u, b0 * (i + 1) / n)); S3.line(a, c, deep, w + 3.6, { lift: lift, cap: 'butt' }); S3.line(a, c, css, w, { lift: lift + 0.02 }); }
      S3.arrow(w3(X.mul(u, b0 - Math.min(0.12, b0 * 0.3))), w3(v), deep, w + 3.6, { head: w * 2 + 12, lift: lift + 0.05 }); S3.arrow(w3(X.mul(u, b0 - Math.min(0.12, b0 * 0.3))), w3(X.mul(u, l - Math.min(0.05, l * 0.1))), css, w, { head: w * 2 + 6, lift: lift + 0.08 });
    }
    function W0(){ var p = V.at(w3(A.b)); return [p[0] + off[0], p[1] + off[1]]; }
    function first3(){ // the frame of the hand: u along the first factor, v toward the second, w the thumb, th the angle between them
      var one = A.f < 0 ? A.b : A.a, two = A.f < 0 ? A.a : A.b, n = X.cross(one, two), l = X.len(n), a = X.len(one), b = X.len(two); if(l < 1e-3 || a < 1e-3 || b < 1e-3) return null; var u = X.mul(one, 1 / a), w = X.mul(n, 1 / l); return { u: u, w: w, v: X.cross(w, u), th: Math.acos(clamp(X.dot(one, two) / a / b, -1, 1)) };
    }

    /* ---- the cloth laid flat */
    function frame(b, B){ var f = G.nar ? 4 : 7; b.save(); b.shadowColor = 'rgba(8,24,34,.4)'; b.shadowBlur = 14; b.shadowOffsetY = 5; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 11); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#B98A50'], [1, '#8D5F2C']]); b.fill(); b.restore(); return [B[0] + f, B[1] + f, B[2] - f, B[3] - f]; }
    function later(b, I, t){ var c = (I[0] + I[2]) / 2, d = (I[1] + I[3]) / 2, l = G.nar ? t.concat(['comes after', 'your answer']) : [t.join(' '), 'comes after your answer']; l.forEach(function(x, k){ txt(b, c, d + (k - (l.length - 1) / 2) * (G.nar ? 17 : 22), x, { s: G.nar ? 13 : 16 }); }); }
    function flatPane(b, B){
      var I = frame(b, B), n = G.nar, w = I[2] - I[0], h = I[3] - I[1], cl = [I[0], I[1], I[2], I[3]]; b.save(); rr(b, I[0], I[1], w, h, 5); b.fillStyle = P.paper; b.fill(); b.clip(); if(hush() && pre()){ later(b, I, ['The flat cloth']); b.restore(); return; }
      var F = X.flat(A.a, A.b), q = S.q, k0 = q ? kq(q.p) : 1, top = n ? 28 : 40, u = Math.min((w - 24) / 8.6, (h - top - 16) / 4.6), x0 = clamp((I[0] + I[2]) / 2 - (F.base + F.foot) * u / 2, I[0] + 8 - Math.min(0, F.foot) * u, Math.max(I[0] + 8, I[2] - 8 - Math.max(F.base, F.base + F.foot) * u)), y0 = I[3] - (n ? 18 : 26), i, g = u * k0, tri = A.tri > 0.5; b.strokeStyle = P.grid; b.lineWidth = 1; if(g < 11) g *= 5; b.beginPath(); for(i = Math.ceil((I[0] - x0) / g); x0 + i * g < I[2]; i++){ b.moveTo(x0 + i * g, I[1]); b.lineTo(x0 + i * g, I[3]); } for(i = Math.ceil((y0 - I[3]) / g); y0 - i * g > I[1]; i++){ b.moveTo(I[0], y0 - i * g); b.lineTo(I[2], y0 - i * g); } b.stroke();
      var O = [x0, y0], E = [x0 + F.base * u, y0], D = [x0 + F.foot * u, y0 - F.height * u], Y = [E[0] + F.foot * u, D[1]], co = cols(), cs = D3.css(D3.mul(P.side, 1), 0.92); b.beginPath(); (tri ? [O, E, D] : [O, E, Y, D]).forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.closePath(); b.fillStyle = cs; b.fill(); if(tri) stroke(b, [E, Y, D], P.ink, 1.4, [4, 5]); else stroke(b, [E, Y, D], dark() ? '#E3C7F3' : '#6F3E94', 2.4);
      if(F.height > 0.12) stroke(b, [D, [D[0], y0]], P.ink, 1.8, [4, 4]); if(F.foot < -0.02 || F.foot > F.base) stroke(b, [F.foot < 0 ? O : E, [D[0], y0]], P.ink, 1.2, [2, 4]); stroke(b, [O, E], HEX[co[0]], n ? 4 : 6); stroke(b, [O, D], HEX[co[1]], n ? 4 : 6);
      var real = X.len(X.cross(A.a, A.b)) / k0 / k0, bx = cl, inP = { box: bx }; A.tags.push([O[0] - 4, y0 - 3, F.base * u + 8, 7, 'line']); pill(b, I[0] + 5, I[1] + (n ? 14 : 20), (tri ? 'Triangle ' + num(real / 2) : 'Area ' + num(real)), { solid: HEX[2], al: 'left', box: bx }); if(!n && !tri) txt(b, I[2] - 10, I[1] + 20, 'the cloth laid flat', { al: 'right', s: 13.5, w: 700 }); else if(!n) txt(b, I[2] - 10, I[1] + 20, 'half of ' + num(real), { al: 'right', s: 13.5, w: 700 });
      if(!(q && /size|side/.test(q.p.type))) { if(F.base * u > 26) pill(b, (O[0] + E[0]) / 2, y0 + (n ? 9 : 13), num(F.base / k0), { col: dark() ? '#FFB27A' : HEX[co[0]], s: n ? 11 : 13, box: bx }); if(F.height * u > (n ? 26 : 34)) pill(b, D[0] + (F.foot > F.base * 0.5 ? -1 : 1) * (n ? 34 : 44), (D[1] + y0) / 2, 'height ' + num(F.height / k0), { s: n ? 11 : 13, box: bx, free: 1 }); } if(real < 0.02) txt(b, (I[0] + I[2]) / 2, (I[1] + I[3]) / 2, n ? 'no area' : 'No cloth between them', { s: n ? 13 : 16 }); b.restore();
    }
    function pre(){ return !(S.q && S.q.p.type === 'rules'); }

    /* ---- the right hand, from the same side as the camp */
    function rot(v, ax, t){ var c = Math.cos(t), s0 = Math.sin(t), d = X.dot(ax, v), k = X.cross(ax, v); return [0, 1, 2].map(function(i){ return v[i] * c + k[i] * s0 + ax[i] * d * (1 - c); }); }
    function turnHand(fr, d){ // turn the drawn hand toward the frame fr by at most 5.5 rad a second; true while it still turns
      if(!fr) return false; var H = A.hand; if(!H || !d){ A.hand = { u: fr.u, v: fr.v, w: fr.w, th: fr.th }; return false; } H.th = near(H.th, fr.th, 6 * d); var m = X.dot(H.u, fr.u) + X.dot(H.v, fr.v) + X.dot(H.w, fr.w), an = Math.acos(clamp((m - 1) / 2, -1, 1)); if(an < 0.012){ H.u = fr.u; H.v = fr.v; H.w = fr.w; return H.th !== fr.th; } var ax = X.add(X.add(X.cross(H.u, fr.u), X.cross(H.v, fr.v)), X.cross(H.w, fr.w)), l = X.len(ax); if(l < 0.05){ ax = Math.abs(X.dot(H.u, fr.u)) > 0.9 ? H.u : H.w; l = 1; } ax = X.mul(ax, 1 / l); var st = Math.min(an, 5.5 * d); ['u', 'v', 'w'].forEach(function(k){ H[k] = rot(H[k], ax, st); }); return true;
    }
    var SKIN = { a: '#8E5636', b: '#E2A67E', c: '#F6CBA9' };
    function handPane(b, B){
      var I = frame(b, B), n = G.nar, w = I[2] - I[0], h = I[3] - I[1], q = S.q; b.save(); rr(b, I[0], I[1], w, h, 5); b.fillStyle = grad(b, 0, I[1], 0, I[3], [[0, P.pane[0]], [1, P.pane[1]]]); b.fill(); b.clip(); if(hush() && pre()){ later(b, I, ['The right hand']); b.restore(); return; }
      var H = A.hand, fr = first3(), co = cols(), f1 = A.f < 0 ? 1 : 0, nm = names(), l1 = nm.mid ? nm.mid[f1] : q ? nm.tip[f1] : 'ab'.charAt(f1), l2 = nm.mid ? nm.mid[1 - f1] : q ? nm.tip[1 - f1] : 'ab'.charAt(1 - f1); if(!H || !fr){ later2(b, I); b.restore(); return; }
      VH.yaw = V.yaw; VH.pitch = V.pitch; VH.use({ c: [0, 0, 0], k: Math.min(w / 5.4, (h - (n ? 26 : 34)) / 4.9), x: (I[0] + I[2]) / 2, y: I[1] + (n ? 26 : 34) + (h - (n ? 26 : 34)) / 2 + (n ? 4 : 10), s: 2.4 }); var k = VH.f.k;
      function at(u, v, z){ return X.add(X.add(X.mul(H.u, u + 0.35), X.mul(H.v, v)), X.mul(H.w, z - 0.2)); } function pr(p){ return VH.at(w3(p)); }
      var it = []; function cap(p, q0, r0, r1, g, o){ var a = pr(p), c = pr(q0); it.push({ d: (a[2] + c[2]) / 2 + (o && o.up || 0), a: a, c: c, r0: r0 * k, r1: r1 * k, g: g, col: o && o.col }); }
      // sleeve, palm, thumb, four fingers that bend from u toward v
      cap(at(-2.15, 0.02, 0), at(-1.55, 0.02, 0), 0.42, 0.4, 'sleeve', { up: 0.02 }); cap(at(-1.6, 0, 0), at(-1.15, 0, 0), 0.27, 0.33, 'palm'); [0.36, 0.12, -0.12, -0.35].forEach(function(z, i){ cap(at(-1.1, 0.02, z * 0.8), at(-0.02 - 0.04 * i, 0, z), 0.25, 0.19, 'palm'); }); cap(at(-1.05, 0.14, 0.24), at(-0.62, 0.2, 0.5), 0.24, 0.19, 'thumb', { up: 0.05 }); cap(at(-0.62, 0.2, 0.5), at(-0.5, 0.2, 0.95), 0.18, 0.16, 'thumb', { up: 0.06 }); cap(at(-0.5, 0.2, 0.95), at(-0.48, 0.18, 1.34), 0.16, 0.13, 'thumb', { up: 0.06 });
      var th = Math.min(H.th, 2.9), L = [[0.5, 0.36, 0.26], [0.55, 0.4, 0.28], [0.52, 0.37, 0.27], [0.4, 0.28, 0.22]]; [0.37, 0.12, -0.13, -0.37].forEach(function(z, i){ var x = 0, y = 0, a = 0, j; for(j = 0; j < 3; j++){ a = th * [0.42, 0.8, 1][j]; var x1 = x + L[i][j] * Math.cos(a), y1 = y + L[i][j] * Math.sin(a); cap(at(x - 0.04 * i, y, z), at(x1 - 0.04 * i, y1, z), [0.175, 0.16, 0.145][j], [0.16, 0.145, 0.12][j], 'f' + i); x = x1; y = y1; } });
      // the two poles as arrows below the little finger, the thumb's arrow above
      function ray(p, d, l, col, name){ it.push({ d: (pr(p)[2] + pr(X.add(p, X.mul(d, l)))[2]) / 2, ray: [pr(p), pr(X.add(p, X.mul(d, l)))], css: col, name: name }); } var base = at(0, 0, -1), sec = X.add(X.mul(H.u, Math.cos(H.th)), X.mul(H.v, Math.sin(H.th))); ray(base, H.u, 1.9, HEX[co[f1]], l1); ray(base, sec, 1.9, HEX[co[1 - f1]], l2); ray(at(-0.48, 0.18, 1.5), H.w, 0.6, HEX[2], '');
      it.sort(function(a, c){ return a.d - c.d; }); function hull(t, g, css){ var a = t.a, c = t.c, x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y), r0 = t.r0 + g, r1 = t.r1 + g; b.fillStyle = css; b.beginPath(); b.arc(a[0], a[1], r0, 0, 7); b.fill(); b.beginPath(); b.arc(c[0], c[1], r1, 0, 7); b.fill(); if(l > 0.5){ x /= l; y /= l; b.beginPath(); b.moveTo(a[0] - y * r0, a[1] + x * r0); b.lineTo(c[0] - y * r1, c[1] + x * r1); b.lineTo(c[0] + y * r1, c[1] - x * r1); b.lineTo(a[0] + y * r0, a[1] - x * r0); b.closePath(); b.fill(); } }
      var i = 0, o = n ? 1.3 : 2; while(i < it.length){ var t = it[i]; if(t.ray){ var p = t.ray[0], e = t.ray[1], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, x = (e[0] - p[0]) / l, y = (e[1] - p[1]) / l, hd = Math.min(n ? 10 : 15, l * 0.6), wd = n ? 3.4 : 5; [['#fff', wd + 3, 2], [t.css, wd, 0]].forEach(function(z){ stroke(b, [p, [e[0] - x * hd * 0.8, e[1] - y * hd * 0.8]], z[0], z[1]); b.beginPath(); b.moveTo(e[0] + x * z[2], e[1] + y * z[2]); b.lineTo(e[0] - x * hd - y * (hd * 0.55 + z[2]), e[1] - y * hd + x * (hd * 0.55 + z[2])); b.lineTo(e[0] - x * hd + y * (hd * 0.55 + z[2]), e[1] - y * hd - x * (hd * 0.55 + z[2])); b.closePath(); b.fillStyle = z[0]; b.fill(); }); i++; continue; }
        var j = i; while(j < it.length && !it[j].ray && it[j].g === t.g) j++; var gr = it.slice(i, j); gr.forEach(function(z){ hull(z, o, t.g === 'sleeve' ? '#173A34' : SKIN.a); }); gr.forEach(function(z){ hull(z, 0, t.g === 'sleeve' ? '#2F7A6B' : SKIN.b); }); gr.forEach(function(z){ var m = { a: [z.a[0] - z.r0 * 0.22, z.a[1] - z.r0 * 0.28], c: [z.c[0] - z.r1 * 0.22, z.c[1] - z.r1 * 0.28], r0: z.r0 * 0.52, r1: z.r1 * 0.52 }; hull(m, 0, t.g === 'sleeve' ? '#46998A' : SKIN.c); }); i = j; }
      var bx = [I[0], I[1], I[2], I[3]]; pill(b, I[0] + 5, I[1] + (n ? 14 : 20), n ? 'Right hand' : w < 330 ? 'Your right hand' : 'Right hand: fingers from ' + (l1.length + l2.length < 9 ? l1 + ' to ' + l2 : 'first to second'), { al: 'left', box: bx }); it.forEach(function(t2){ if(t2.ray) along(t2.ray[0], t2.ray[1], 5); }); it.forEach(function(t2){ if(!t2.ray || !t2.name) return; var p = t2.ray[0], e = t2.ray[1], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1; pill(b, e[0] + (e[0] - p[0]) / l * 14, e[1] + (e[1] - p[1]) / l * 13, t2.name, { solid: t2.css, free: 1, box: bx, s: n ? 11.5 : 14 }); }); it.forEach(function(t2){ if(t2.ray && !t2.name){ var e = t2.ray[1], p = t2.ray[0], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1; pill(b, e[0] + (e[0] - p[0]) / l * 16 + (n ? 0 : 36), e[1] + (e[1] - p[1]) / l * 15, n ? 'thumb' : 'thumb: ' + (nm.c.length < 7 ? nm.c : 'product'), { solid: HEX[2], free: 1, box: bx, s: n ? 11.5 : 14 }); } }); b.restore();
    }
    function later2(b, I){ var c = (I[0] + I[2]) / 2, d = (I[1] + I[3]) / 2, l = G.nar ? ['No turn, so', 'no side for', 'the thumb'] : ['No turn between the poles,', 'so no side for the thumb']; l.forEach(function(x, k){ txt(b, c, d + (k - (l.length - 1) / 2) * (G.nar ? 17 : 22), x, { s: G.nar ? 13 : 16 }); }); }

    function paint(d){ if(!G) return false; var b = cx, tu = turnHand(first3(), d || 0), nm = names(); camp(b); A.tags = []; deck(b); scales(b); camping(b, nm); flatPane(b, G.B[0]); handPane(b, G.B[1]); if(!S.q){ if(!W.dragging() || moving) W.place(); if(cue.active()) cue.place(); } return tu; }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '';
    function words(){
      if(!S.q){ var z = Z(), line = X.because(z, S.from, S.did), ex = X.extraTex(z); cause.say(line); said = line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1'); form.innerHTML = '<span class="cp-f">' + window.CclTex.html('$' + X.lineTex(z) + '$', { wrap: true }) + '</span>' + (ex ? ' <span class="cp-x">' + window.CclTex.html('$' + ex + '$', { wrap: true }) + '</span>' : ''); say(said); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; }
      cv.setAttribute('aria-label', S.q ? aria() : 'A camp with two poles from one ring, a cloth between them and a mast on it. a = ' + X.vs(caseOf(S.id).a) + ', b = ' + X.vs(S.b) + '. ' + said);
    }
    function aria(){ var p = S.q.p, n = names(); return 'Two poles from one ring' + (p.type === 'side' ? ': ' + n.tip[0] + ' = ' + X.vs(p.a) + ' and ' + n.tip[1] + ' = ' + X.vs(p.b) : ', ' + n.tip[0] + ' and ' + n.tip[1]) + (hush() ? '.' : ', with the cloth between them and the product as a mast.'); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-cp-pole', text: 'Carry pole b around', side: window.innerWidth < 660 ? 'above' : 'right', at: function(){ if(!G) return [0, 0]; var p = W0(); return [p[0] + (window.innerWidth < 660 ? 0 : 12), p[1] - (window.innerWidth < 660 ? 16 : 0)]; } });
    var tour = K.tour({ key: 'ccl-cp', label: 'Show me how', steps: [
      { id: 'pole', text: 'Carry the tip of b all the way around. Watch the mast shrink, vanish and come out on the other side.', target: function(){ return W.knob; } }, { id: 'swap', text: 'Swap the order. The cloth stays, the mast changes sides.', target: function(){ return sb; } }, { id: 'top', text: 'Look from above. If the turn runs counterclockwise, the mast comes toward you.', target: function(){ return tb; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var UV = D3.view({}); UV.turn(pad, { limits: [0.12, 1.2], onTurn: function(){ UV.yaw = clamp(UV.yaw, -1.5, 0.9); U.yaw = UV.yaw; U.pitch = UV.pitch; if(K.reduced()){ aim(); paint(); } else run(); }, when: function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; return A.top === 0; } });
    pad.addEventListener('keydown', function(e){ if(e.key === 'Home' && G){ U.yaw = UV.yaw = HOME[0]; U.pitch = UV.pitch = HOME[1]; e.preventDefault(); aim(); paint(); } }); pad.addEventListener('focus', function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; });
    var ref = el('div', 'cp-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">How to compute it</h3><p>' + Q.rich('$\\mathbf{a} \\times \\mathbf{b} = \\left\\langle a_2b_3 - a_3b_2,\\ a_3b_1 - a_1b_3,\\ a_1b_2 - a_2b_1 \\right\\rangle$') + '</p><p>Then test it: the dot product with a and with b must be 0. That finds nearly every wrong sign.</p><h3 class="ls-title-l">Which side?</h3><p>Point the fingers of your right hand along the first vector. Curl them the short way to the second. Your thumb shows the product. Swap the two, and the thumb turns around.</p><h3 class="ls-title-l">How long?</h3><p>' + Q.rich('$|\\mathbf{a} \\times \\mathbf{b}| = |\\mathbf{a}||\\mathbf{b}|\\sin\\theta$') + '. That is base times height of the parallelogram. A triangle is half of it.</p><h3 class="ls-title-l">Plane through three points</h3><p>' + Q.rich('Take $\\mathbf{n} = (Q - P) \\times (R - P)$. Its three parts go in front of $x$, $y$ and $z$. Put $P$ in to find the right side.') + '</p><h3 class="ls-title-l">Dot or cross?</h3><p>The dot product is a number and is 0 at a right angle. The cross product is a vector and is the zero vector when both lie on one line.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Orange is a, blue is b, violet is the product. The cloth is violet on the side where the mast stands and sand on the other. The legs show how high each tip is. The dark patch on the deck is the shadow. The hand is seen from the same place as the camp.</p><h3 class="ls-title-l">What is simplified</h3><p>The mast has its own scale: an area of 1 is drawn as 0.26 units of length, because areas and lengths cannot be compared. A real cloth sags; this one is flat, as in the math.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; snapNow = true; G = null; W.hide(true); U.yaw = HOME[0]; U.pitch = HOME[1]; layout(true); words(); }, touched: function(){}, tried: function(){ return false; },
      done: function(){ words(); if(K.reduced()){ snapA(); aim(); paint(); } else run(); see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on1 = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on1); [head.el, why, bar, bot].forEach(function(x){ x.hidden = on1; }); below.hidden = !on1;
      if(on1) quiz.start(); else { S.q = null; snapNow = true; G = null; layout(true); change(); } refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'cp-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    function set(id, b, swap, top){ if(S.mode !== 'explore') go('explore', true); S.id = id; S.b = b.slice(); S.swap = !!swap; S.top = !!top; fresh(); change(); }
    window.__cclcp = { S: S, A: A, U: U, G: function(){ return G; }, quiz: quiz, problem: problem, set: set, paint: paint, busy: function(){ return moving; }, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.filter(function(t){ return !t[4]; }); },
      states: [].concat.apply([], X.CASES.map(function(c){ return [].concat.apply([], [c.b, [3, 3, 1.5], [-3, -3, 0.5], [-3, 3, -1.5], [1, -3, 1.5], X.mul(c.a, 1), [-0.5, 0.5, 0]].map(function(b){ return [[c.id, b, 0, 0], [c.id, b, 1, 0], [c.id, b, 0, 1], [c.id, b, 1, 1]]; })); })) };
  });
})();
