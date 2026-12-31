/* Shells and Washers Lab (collegecalculus/tools/shells-washers-lab.html): docs/tools-v2-shells-washers-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the direction of the strip decides. A strip that points at the axis sweeps a washer, a strip along it a shell, and both
   build the same solid. Left: the flat region on graph paper with one gold strip (drag it). Right: the same strip sweeping clay on a
   potter's wheel (an upright axis) or a lathe (a level one). "Unroll it" opens a shell to a slab, "Lay it flat" shows a washer from the
   front, "Build it" adds twelve pieces one after another and leaves a quarter open, so you see how they nest or stack.

   S is the state; A is what the picture shows now. Colors: gold the strip, red the radius (outer), blue the inner radius, purple the
   height. Model: CclMath.shellsWashersLab. 3D: CclSolid. Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, D3 = window.CclSolid, X = M && M.shellsWashersLab;
  if(!T || !X || !Q || !D3) return;
  var SLUG = 'shells-washers-lab', num = X.num, N = X.N, TAU = 2 * Math.PI, RED = '#C2263B', BLUE = '#1F66B0', PUR = '#6D3BA6';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = { light: { w0: '#DDE8EC', w1: '#C4D5DC', seam: 'rgba(60,90,105,.13)', b0: '#D9A768', b1: '#B57D3E', edge: '#8A5A26', paper: '#FFFDF6', grid: '#D8E3E6', ink: '#12212C', clay: [206, 122, 82], clayT: '#D98F68', clayL: '#7C3B1C', gold: [250, 196, 48], wheel: [150, 164, 174], wood: [196, 146, 88] },
    dark: { w0: '#1D2C35', w1: '#121D24', seam: 'rgba(160,200,215,.08)', b0: '#7A5830', b1: '#553B1C', edge: '#38260F', paper: '#1A2830', grid: '#2B3D47', ink: '#EEF3F5', clay: [192, 112, 74], clayT: '#A9623F', clayL: '#F0B797', gold: [250, 200, 60], wheel: [128, 142, 152], wood: [146, 104, 60] } }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', id: 'root', ax: 0, way: 'up', t: 1.5, built: false, flat: false, q: null, seen: {} }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;
    function reg(){ return S.q ? S.q.p.R : X.REG.filter(function(r){ return r.id === S.id; })[0]; }
    function axis(){ return S.q ? S.q.p.A : X.axis(reg().axes[S.ax]); }
    function way(){ return S.q ? S.q.p.way : S.way; }
    function kind(){ return X.kind(way(), axis()); }
    function step(){ var W = reg()[way()]; return nice((W.b - W.a) / 100); }
    function dt(){ var W = reg()[way()]; return (W.b - W.a) / N; }
    function mid(w){ var W = reg()[w], st = nice((W.b - W.a) / 20); return +(Math.round((W.a + (W.b - W.a) * 0.38) / st) * st).toPrecision(8); }

    /* ---- the stage */
    var stage = el('div', 'sw-stage'), head = K.head({ purpose: 'One solid, two ways to build it. The strip decides which.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'sw-scene', '<svg class="sw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sw-cv" role="img"></canvas><div class="sw-turn" tabindex="0" role="img" aria-label="The solid. Arrow keys turn it, Home turns it back."></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), pad = scene.querySelector('.sw-turn'), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var form = el('div', 'sw-form'), cause = K.cause({ label: 'What this strip does' }), why = el('div', 'sw-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var bar = el('div', 'sw-bar'), bot = el('div', 'sw-bot'); scene.appendChild(bar); scene.appendChild(bot);
    function select(name, cls){ var l = el('label', 'sw-from', '<span class="tk2-sr">' + name + '</span>'), x = el('select', 'sw-sel ' + cls); l.appendChild(x); bar.appendChild(l); return x; }
    var selR = select('Region', 'sw-r'), selA = select('Axis', 'sw-a'); selR.innerHTML = X.REG.map(function(r){ return '<option value="' + r.id + '">' + r.label + '</option>'; }).join('');
    function axes(){ var r = X.REG.filter(function(z){ return z.id === S.id; })[0]; selA.innerHTML = r.axes.map(function(a, i){ var z = X.axis(a); return '<option value="' + i + '">Turn about ' + (z.c === 0 ? X.axisSay(z) : (z.d === 'v' ? 'x' : 'y') + ' = ' + num(z.c)) + '</option>'; }).join(''); selA.value = String(S.ax); }
    selR.addEventListener('change', function(){ keep(); S.id = selR.value; S.ax = 0; S.way = reg().way; S.t = mid(S.way); off(); axes(); change('new'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'region-' + S.id }); });
    selA.addEventListener('change', function(){ keep(); S.ax = +selA.value; off(); change('new'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'axis' }); });
    var seg = el('div', 'sw-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Direction of the strip'); var SB = {}; [['up', 'Upright strip', '<path d="M12 3v18" stroke-width="6"/>'], ['level', 'Level strip', '<path d="M3 12h18" stroke-width="6"/>']].forEach(function(q){ var b = el('button', 'sw-s', '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor">' + q[2] + '</svg><span>' + q[1] + '</span>'); b.type = 'button'; SB[q[0]] = b; seg.appendChild(b); b.addEventListener('click', function(){ if(S.way === q[0]) return; keep(); S.way = q[0]; S.t = mid(S.way); off(); tour.did('way'); change('turn'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'strip-' + q[0] }); }); }); bar.appendChild(seg);
    var ub = el('button', 'sw-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; var p = past.pop(), nw = p.id !== S.id || p.ax !== S.ax; S.id = p.id; S.ax = p.ax; S.way = p.way; S.t = p.t; off(); axes(); change(nw ? 'new' : 'turn'); });
    var open = el('button', 'sw-b sw-open'), build = el('button', 'sw-b sw-build'); open.type = build.type = 'button'; bot.appendChild(open); bot.appendChild(build);
    open.addEventListener('click', function(){ S.flat = !S.flat; S.built = false; first(); change('flat'); if(S.flat) T.event('collegecalculus-tool-set', { tool: SLUG, what: 'open' }); });
    build.addEventListener('click', function(){ S.built = !S.built; S.flat = false; first(); if(S.built){ tour.did('build'); A.n = 0; T.event('collegecalculus-tool-set', { tool: SLUG, what: 'build' }); } change('build'); });
    function keep(){ past.push({ id: S.id, ax: S.ax, way: S.way, t: S.t }); if(past.length > 80) past.shift(); }
    function off(){ S.built = S.flat = false; first(); }
    function first(){ cue.hide(true); }

    /* ---- the strip's knob, on a rail beside the region */
    var W = K.handle(layer, { key: 'ccl-sw-strip', label: 'Place of the strip', value: S.t, step: 0.01, chip: false,
      at: function(v){ if(!G) return [0, 0]; var b = reg().box; return way() === 'up' ? [G.X(v), G.Y(b[2]) + G.rail] : [G.X(b[1]) + G.rail, G.Y(v)]; }, dir: function(){ return way() === 'up' ? 0 : 90; },
      pick: function(x, y){ return snap(way() === 'up' ? G.Xi(x) : G.Yi(y)); },
      keys: function(v, k, big){ var d = step() * (big ? 10 : 1), w = reg()[way()]; if(k === 'ArrowRight' || k === 'ArrowUp') return snap(v + d); if(k === 'ArrowLeft' || k === 'ArrowDown') return snap(v - d); if(k === 'Home') return snap(w.a); if(k === 'End') return snap(w.b); return undefined; },
      valuetext: function(v){ return (way() === 'up' ? 'x = ' : 'y = ') + num(v); }, tag: function(){ return ''; },
      onStart: function(){ keep(); }, onInput: function(v){ S.t = A.s = v; S.built = false; A.n = 0; first(); tour.did('strip'); buttons(); words(); ub.disabled = false; run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && p.t === S.t && p.way === S.way && p.id === S.id && p.ax === S.ax) past.pop(); ub.disabled = !past.length; T.event('collegecalculus-tool-set', { tool: SLUG, what: 'strip' }); } });
    W.el.classList.add('sw-knob');
    function snap(v){ var w = reg()[way()], h = dt() / 2, st = step(); return +clamp(Math.round(v / st) * st, w.a + h, w.b - h).toPrecision(8); }
    cv.addEventListener('pointerdown', function(e){ if(S.q || !G || e.button) return; var r = scene.getBoundingClientRect(), k = r.width / G.W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, b = G.B; if(x > b[0] && x < b[2] && y > b[1] && y < b[3]) W.grab(e); });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 470 : 420) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 96 : 150)), ph ? 540 : 480, ph ? 620 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, q = !!S.q, top = q ? 10 : g.nar ? 112 : 66, foot = q ? 10 : g.nar ? 60 : 12; g.rail = g.nar ? 30 : 34;
      if(g.nar){ var hb = Math.round((h - top - foot) * (q ? 0.5 : 0.47)); g.B = [8, top, w - 8, top + hb]; g.S = [6, top + hb + 8, w - 6, h - foot]; } else { var bw = Math.round(w * (w > 1100 ? 0.44 : 0.47)); g.B = [16, top, bw, h - 16]; g.S = [bw + 14, q ? 10 : 66, w - 14, h - (q ? 12 : 70)]; }
      G = g; bg = null; frameAll(); pad.style.left = g.S[0] + 'px'; pad.style.top = g.S[1] + 'px'; pad.style.width = g.S[2] - g.S[0] + 'px'; pad.style.height = g.S[3] - g.S[1] + 'px'; if(fresh){ fresh = false; snapA(); } W.place(); if(cue.active()) cue.place(); paint();
    }
    function frameAll(){ // scales of the paper and of the solid for this region and axis
      var g = G, b = reg().box, A0 = axis(), bw = b[1] - b[0], bh = b[3] - b[2], asp = clamp(bw / bh, 0.72, 1.7); g.uy = 1 / bh; g.ux = asp / bw; g.true = Math.abs(asp - bw / bh) < 1e-9; // world units: the region is 1 high
      var x0 = b[0], x1 = b[1], y0 = b[2], y1 = b[3]; if(A0.d === 'v'){ x0 = Math.min(x0, A0.c); x1 = Math.max(x1, A0.c); } else { y0 = Math.min(y0, A0.c); y1 = Math.max(y1, A0.c); }
      var mL = g.nar ? 34 : 46, mR = g.nar ? 52 : 62, mT = g.nar ? 20 : 34, mB = g.nar ? 52 : 66, B = g.B, k = Math.min((B[2] - B[0] - mL - mR) / ((x1 - x0) * g.ux), (B[3] - B[1] - mT - mB) / ((y1 - y0) * g.uy)), ox = (B[0] + mL + B[2] - mR) / 2 - (x0 + x1) / 2 * g.ux * k, oy = (B[1] + mT + B[3] - mB) / 2 + (y0 + y1) / 2 * g.uy * k;
      g.kb = k; g.X = function(x){ return ox + x * g.ux * k; }; g.Y = function(y){ return oy - y * g.uy * k; }; g.Xi = function(x){ return (x - ox) / g.ux / k; }; g.Yi = function(y){ return (oy - y) / g.uy / k; };
      var sd = X.side(reg(), A0) ? 1 : -1, vert = A0.d === 'v'; g.vert = vert; g.F = vert ? D3.frame([A0.c * g.ux, 0, 0], [0, 1, 0], [sd, 0, 0]) : D3.frame([0, A0.c * g.uy, 0], [1, 0, 0], [0, sd, 0]); g.ur = vert ? g.ux : g.uy; g.uh = vert ? g.uy : g.ux; g.sz = g.F.v[2] > 0 ? 1 : -1; g.sd = sd;
      g.Rm = (vert ? Math.max(Math.abs(b[0] - A0.c), Math.abs(b[1] - A0.c)) : Math.max(Math.abs(b[2] - A0.c), Math.abs(b[3] - A0.c))) * g.ur; g.h0 = (vert ? b[2] : b[0]) * g.uh; g.h1 = (vert ? b[3] : b[1]) * g.uh; g.home = vert ? [-0.42 * sd, 0.42] : [-0.5, 0.34]; if(!g.v0) { V.yaw = U.yaw = g.home[0]; V.pitch = U.pitch = g.home[1]; }
      // the outline of the region, for the paper and for the blade
      var w = reg().up.none ? 'level' : 'up', q = reg()[w], n = 60, lo = [], hi = []; g.sl = []; for(var i = 0; i <= n; i++){ var t = q.a + (q.b - q.a) * (1 - Math.cos(Math.PI * i / n)) / 2, e = X.ends(reg(), w, t) || [0, 0]; lo.push(w === 'up' ? [t, e[0]] : [e[0], t]); hi.push(w === 'up' ? [t, e[1]] : [e[1], t]); }
      g.out = lo.concat(hi.slice().reverse()); for(i = 0; i < n; i += 3) g.sl.push([lo[i], lo[i + 3], hi[i + 3], hi[i]]); fits();
    }
    function loc(p){ var A0 = axis(); return G.vert ? [Math.abs(p[0] - A0.c) * G.ux, p[1] * G.uy] : [Math.abs(p[1] - A0.c) * G.uy, p[0] * G.ux]; } // a point of the paper as radius and height
    function fits(){
      var g = G, p = [], i, m = 0.12 * (g.nar ? 0.6 : 1), R = g.Rm * 1.12, box = [g.S[0] + 10, g.S[1] + 10, g.S[2] - 10, g.S[3] - 8]; for(i = 0; i < 16; i++){ var t = TAU * i / 16; p.push(g.F.at(g.vert ? R : g.Rm, g.h0 - (g.vert ? 0.22 : 0.16), t), g.F.at(g.Rm, g.h1 + 0.1, t)); } if(!g.vert) p.push([g.h0 - 0.2, g.F.o[1] - g.Rm - 0.14, 0], [g.h1 + 0.2, g.F.o[1] - g.Rm - 0.14, 0]);
      g.base = p; g.box = box;
    }

    /* ================================================================ what moves */
    var V = D3.view({ far: 7 }), U = { yaw: 0, pitch: 0 }, A = { s: 1.5, sweep: 1, psi: 0, n: 0, flat: 0, t: 0, way: 1, tags: [] }, raf = 0, last = 0, seen = true, fresh = true;
    function hush(){ return !!S.q && !S.q.show && !S.q.done; }
    function snapA(){ A.s = S.t; A.sweep = 1; A.way = 1; A.flat = S.flat ? 1 : 0; A.n = S.built ? N : 0; A.psi = 0.6; }
    function change(what){
      if(what === 'new' && G){ G.v0 = 0; frameAll(); } if(what === 'new' || what === 'turn'){ A.sweep = 0; A.way = 0; A.n = 0; A.flat = 0; A.psi = 0; } A.s = S.t; if(!S.built) A.n = 0;
      selR.value = S.id; if(selA.value !== String(S.ax)) selA.value = String(S.ax); Object.keys(SB).forEach(function(k){ SB[k].setAttribute('aria-pressed', String(k === S.way)); }); W.value(S.t); W.hide(!!S.q); ub.disabled = !past.length; buttons(); if(K.reduced()) snapA(); words(); W.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function buttons(){ var sh = kind() === 'shell'; open.textContent = S.flat ? 'Put it back' : sh ? 'Unroll the shell' : 'See it from the front'; build.textContent = S.built ? 'Back to one piece' : sh ? 'Build it from shells' : 'Build it from washers'; open.hidden = S.built; }
    function run(){ if(!G) return; if(K.reduced()){ snapA(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function lin(a, b, s0){ return Math.abs(a - b) <= s0 ? b : a + (b > a ? s0 : -s0); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, n0 = Math.floor(A.n); last = t; A.t += d; A.way = lin(A.way, 1, d * 2.6);
      if(!hush()){ if(A.way >= 1) A.sweep = lin(A.sweep, 1, d / 1.5); A.flat = lin(A.flat, S.flat ? 1 : 0, d / 1.3); if(S.built){ A.n = lin(A.n, N, d / 0.42); if(Math.floor(A.n) !== n0) words(); } else if(A.sweep >= 1 && A.flat === 0) A.psi = (A.psi + d * 1.5) % TAU; }
      paint(); var still = S.built && A.n >= N || hush() || S.flat && A.flat >= 1; if(!still && seen && !document.hidden || A.way < 1) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the picture */
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, y0 = g.nar ? g.S[1] + (g.S[3] - g.S[1]) * 0.62 : g.H * 0.66; v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr); g.y0 = y0;
      b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 1; i * 150 < g.W; i++){ b.beginPath(); b.moveTo(i * 150, 0); b.lineTo(i * 150, y0); b.stroke(); }
      b.fillStyle = grad(b, 0, y0, 0, g.H, [[0, P.b0], [1, P.b1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = P.edge; b.globalAlpha = 0.5; b.fillRect(0, y0, g.W, 3); b.globalAlpha = 0.15; b.strokeStyle = P.edge; for(i = 0; i < 9; i++){ var yy = y0 + 12 + i * (g.H - y0) / 9; b.beginPath(); b.moveTo(0, yy); b.bezierCurveTo(g.W * 0.3, yy + 7 * Math.sin(i * 2), g.W * 0.6, yy - 8 * Math.cos(i), g.W, yy + 4); b.lineWidth = 1 + (i % 3); b.stroke(); } b.globalAlpha = 1;
      var B = g.B; b.save(); b.shadowColor = 'rgba(8,24,34,.36)'; b.shadowBlur = 16; b.shadowOffsetY = 6; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 12); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#B98A50'], [1, '#8D5F2C']]); b.fill(); b.restore(); rr(b, B[0] + 7, B[1] + 7, B[2] - B[0] - 14, B[3] - B[1] - 14, 5); b.fillStyle = P.paper; b.fill(); [[B[0] + 20, B[1] + 14], [B[2] - 20, B[1] + 14]].forEach(function(p){ b.beginPath(); b.arc(p[0], p[1] + 1.5, 5, 0, 7); b.fillStyle = 'rgba(0,0,0,.25)'; b.fill(); b.beginPath(); b.arc(p[0], p[1], 5, 0, 7); b.fillStyle = '#C2263B'; b.fill(); b.beginPath(); b.arc(p[0] - 1.5, p[1] - 1.5, 1.6, 0, 7); b.fillStyle = '#fff'; b.fill(); });
      return v;
    }
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function pill(b, x, y, t, col, R, o){ // a label that stays in the box R and looks for a free place near (x, y)
      o = o || {}; var fs = G.nar ? 13 : 15, w, h = fs + 10, i, D = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5], box; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + 15; x = clamp(x, R[0] + w / 2 + 2, R[2] - w / 2 - 2);
      function free(q){ return !A.tags.some(function(z){ return q[0] < z[0] + z[2] + 2 && q[0] + q[2] + 2 > z[0] && q[1] < z[1] + z[3] + 2 && q[1] + q[3] + 2 > z[1]; }); }
      for(i = 0; i < D.length; i++){ var yy = clamp(y + D[i] * (h * 0.55), R[1] + h / 2 + 1, R[3] - h / 2 - 1); box = [x - w / 2, yy - h / 2, w, h]; if(free(box)) break; } if(i === D.length){ var xs = [w + 6, -w - 6]; for(i = 0; i < 2; i++){ var xx = clamp(x + xs[i], R[0] + w / 2 + 2, R[2] - w / 2 - 2), b2 = [xx - w / 2, clamp(y - h / 2, R[1], R[3] - h), w, h]; if(free(b2)){ box = b2; break; } } }
      rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = o.fill || '#fff'; b.fill(); b.lineWidth = 2; b.strokeStyle = col; b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: o.fg || col }); A.tags.push(box); return box;
    }
    function nice(r){ var p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function arrow(b, x0, y0, x1, y1, col, w, both){ var L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(11, L * 0.45), x = L ? (x1 - x0) / L : 1, y = L ? (y1 - y0) / L : 0; if(L < 3) return; function hd(px, py, s0){ b.beginPath(); b.moveTo(px, py); b.lineTo(px - s0 * x * h - y * h * 0.5, py - s0 * y * h + x * h * 0.5); b.lineTo(px - s0 * x * h + y * h * 0.5, py - s0 * y * h - x * h * 0.5); b.closePath(); b.fill(); } b.lineCap = 'butt'; b.strokeStyle = '#fff'; b.lineWidth = w + 2.6; b.beginPath(); b.moveTo(x0 + x * 2, y0 + y * 2); b.lineTo(x1 - x * h * 0.8, y1 - y * h * 0.8); b.stroke(); b.strokeStyle = b.fillStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(x0 + (both ? x * h * 0.8 : 0), y0 + (both ? y * h * 0.8 : 0)); b.lineTo(x1 - x * h * 0.8, y1 - y * h * 0.8); b.stroke(); hd(x1, y1, 1); if(both) hd(x0, y0, -1); }
    function paper(b){
      var g = G, R = reg(), A0 = axis(), B = [g.B[0] + 8, g.B[1] + 8, g.B[2] - 8, g.B[3] - 8], w = way(), show = !hush(), strip = !(S.q && S.q.p.blank && !S.q.done), sx = nice((g.Xi(B[2]) - g.Xi(B[0])) / (g.nar ? 5 : 6)), sy = nice((g.Yi(B[1]) - g.Yi(B[3])) / (g.nar ? 4 : 6)), i, fs = g.nar ? 12 : 14; b.save(); b.beginPath(); b.rect(B[0], B[1], B[2] - B[0], B[3] - B[1]); b.clip();
      b.strokeStyle = P.grid; b.lineWidth = 1.2; b.beginPath(); for(i = Math.ceil(g.Xi(B[0]) / sx); i * sx < g.Xi(B[2]); i++){ b.moveTo(g.X(i * sx), B[1]); b.lineTo(g.X(i * sx), B[3]); } for(i = Math.ceil(g.Yi(B[3]) / sy); i * sy < g.Yi(B[1]); i++){ b.moveTo(B[0], g.Y(i * sy)); b.lineTo(B[2], g.Y(i * sy)); } b.stroke();
      b.strokeStyle = P.ink; b.lineWidth = 1.8; b.beginPath(); b.moveTo(B[0], g.Y(0)); b.lineTo(B[2], g.Y(0)); b.moveTo(g.X(0), B[1]); b.lineTo(g.X(0), B[3]); b.stroke();
      // the region
      b.beginPath(); g.out.forEach(function(p, j){ if(j) b.lineTo(g.X(p[0]), g.Y(p[1])); else b.moveTo(g.X(p[0]), g.Y(p[1])); }); b.closePath(); b.fillStyle = grad(b, 0, g.Y(R.box[3]), 0, g.Y(R.box[2]), [[0, dark() ? '#C27B55' : '#EDB091'], [1, dark() ? '#8E4C2B' : '#D98C64']]); b.fill(); b.lineWidth = g.nar ? 2.6 : 3.4; b.lineJoin = 'round'; b.strokeStyle = P.clayL; b.stroke();
      // the axis, a steel rod
      var ho = A0.d === 'h', q0 = ho ? [B[0], g.Y(A0.c)] : [g.X(A0.c), B[1]], q1 = ho ? [B[2], g.Y(A0.c)] : [g.X(A0.c), B[3]], rw = g.nar ? 7 : 9; b.fillStyle = ho ? grad(b, 0, q0[1] - rw / 2, 0, q0[1] + rw / 2, [[0, '#F3F7F9'], [0.45, '#A9B7C0'], [1, '#55656F']]) : grad(b, q0[0] - rw / 2, 0, q0[0] + rw / 2, 0, [[0, '#F3F7F9'], [0.45, '#A9B7C0'], [1, '#55656F']]); if(ho) b.fillRect(B[0], q0[1] - rw / 2, B[2] - B[0], rw); else b.fillRect(q0[0] - rw / 2, B[1], rw, B[3] - B[1]); b.strokeStyle = '#2F3D46'; b.lineWidth = 1.2; b.beginPath(); if(ho){ b.moveTo(B[0], q0[1] - rw / 2); b.lineTo(B[2], q0[1] - rw / 2); b.moveTo(B[0], q0[1] + rw / 2); b.lineTo(B[2], q0[1] + rw / 2); } else { b.moveTo(q0[0] - rw / 2, B[1]); b.lineTo(q0[0] - rw / 2, B[3]); b.moveTo(q0[0] + rw / 2, B[1]); b.lineTo(q0[0] + rw / 2, B[3]); } b.stroke();
      // a turning arrow around the rod
      var ax = ho ? B[2] - (g.nar ? 15 : 20) : q0[0], ay = ho ? q0[1] : B[1] + (g.nar ? 15 : 22), er = g.nar ? 9 : 12, k0 = K.reduced() || hush() ? 0 : A.t * 1.5; b.lineWidth = 2.6; b.strokeStyle = P.ink; b.beginPath(); if(ho) b.ellipse(ax, ay, er * 0.42, er, 0, 0.5, 5.6); else b.ellipse(ax, ay, er, er * 0.42, 0, 0.9, 6.0); b.stroke(); var ea = k0 % TAU, dx = ho ? er * 0.42 : er, dy = ho ? er : er * 0.42; b.beginPath(); b.arc(ax + dx * Math.cos(ea), ay + dy * Math.sin(ea), 3.6, 0, 7); b.fillStyle = '#C98A00'; b.fill();
      b.restore();
      // numbers
      for(i = Math.ceil(g.Xi(B[0] + 12) / sx); i * sx < g.Xi(B[2] - 12); i++) if(i && !(ho === false && Math.abs(g.X(i * sx) - q0[0]) < 18)) txt(b, g.X(i * sx), clamp(g.Y(0) + (A0.d === 'h' && A0.c === 0 ? 15 : 12), B[1] + 8, B[3] - 8), num(i * sx, 3), { s: fs, w: 700, halo: P.paper });
      for(i = Math.ceil(g.Yi(B[3] - 10) / sy); i * sy < g.Yi(B[1] + 20); i++) if(i && !(ho && Math.abs(g.Y(i * sy) - q0[1]) < 14) && !(!ho && A0.c && g.Y(i * sy) > B[3] - 32 && Math.abs(g.X(0) - q0[0]) < 80)) txt(b, clamp(g.X(0) - (A0.d === 'v' && A0.c === 0 ? 10 : 7), B[0] + 18, B[2]), g.Y(i * sy), num(i * sy, 3), { s: fs, w: 700, al: 'right', halo: P.paper });
      if(!S.q){ var kn = W0(); A.tags.push([kn[0] - 21, kn[1] - 21, 42, 42, 'knob']); } // labels keep clear of the knob
      if(A0.c !== 0){ var at = (ho ? 'y = ' : 'x = ') + num(A0.c); if(ho) pill(b, B[2] - (g.nar ? 60 : 76), q0[1], at, '#55656F', B, { fg: '#26343D' }); else pill(b, q0[0], B[3] - (g.nar ? 14 : 18), at, '#55656F', B, { fg: '#26343D' }); }
      if(!strip) return;
      // the strip, thick enough to see
      var p = X.piece(R, w, A0, A.s, dt()); if(!p) return; var a = smooth(A.way), mx = w === 'up' ? A.s : (p.lo + p.hi) / 2, my = w === 'up' ? (p.lo + p.hi) / 2 : A.s, hw = (w === 'up' ? dt() / 2 * g.ux : (p.hi - p.lo) / 2 * g.ux) * g.kb, hh = (w === 'up' ? (p.hi - p.lo) / 2 * g.uy : dt() / 2 * g.uy) * g.kb;
      b.save(); b.translate(g.X(mx), g.Y(my)); if(a < 1) b.rotate((1 - a) * Math.PI / 2); b.fillStyle = 'rgba(40,20,0,.25)'; b.fillRect(-hw + 2, -hh + 3, 2 * hw, 2 * hh); b.fillStyle = w === 'up' ? grad(b, -hw, 0, hw, 0, [[0, '#FFE07A'], [1, '#F0AC12']]) : grad(b, 0, -hh, 0, hh, [[0, '#FFE07A'], [1, '#F0AC12']]); b.fillRect(-hw, -hh, 2 * hw, 2 * hh); b.lineWidth = 2; b.strokeStyle = '#6B4800'; b.strokeRect(-hw, -hh, 2 * hw, 2 * hh); b.restore();
      if(!S.q){ b.setLineDash([3, 5]); b.lineWidth = 2; b.strokeStyle = '#C98A00'; b.beginPath(); var h0 = W0(); if(w === 'up'){ b.moveTo(g.X(mx), g.Y(my) + hh + 3); b.lineTo(h0[0], h0[1] - 18); } else { b.moveTo(g.X(mx) + hw + 3, g.Y(my)); b.lineTo(h0[0] - 18, h0[1]); } b.stroke(); b.setLineDash([]); }
      if(a < 1 || !show) return;
      // distances from the axis
      if(p.kind === 'shell'){ var c0 = ho ? [g.X(mx), g.Y(A0.c)] : [g.X(A0.c), g.Y(my)], c1 = ho ? [g.X(mx), g.Y(A.s)] : [g.X(A.s), g.Y(my)]; arrow(b, c0[0], c0[1], c1[0], c1[1], RED, 3.4); var o = 13; if(w === 'up') arrow(b, g.X(A.s) + hw + o * G.sd, g.Y(p.lo), g.X(A.s) + hw + o * G.sd, g.Y(p.hi), PUR, 3, true); else arrow(b, g.X(p.lo), g.Y(A.s) - (hh + o) * G.sd, g.X(p.hi), g.Y(A.s) - (hh + o) * G.sd, PUR, 3, true);
        pill(b, (c0[0] + c1[0]) / 2, ho ? (c0[1] + c1[1]) / 2 : c0[1] - 19, 'r = ' + num(p.r), RED, B); if(w === 'up') pill(b, g.X(A.s) + (hw + o + 48) * G.sd, g.Y(my), 'h = ' + num(p.h), PUR, B); else pill(b, g.X(mx), g.Y(A.s) - (hh + o + 18) * G.sd, 'h = ' + num(p.h), PUR, B); }
      else { var f = Math.abs(p.hi - A0.c) >= Math.abs(p.lo - A0.c) ? p.hi : p.lo, nr = f === p.hi ? p.lo : p.hi, e = (w === 'up' ? hw : hh) + 9, X1 = function(v, s0){ return ho ? [g.X(A.s) + s0 * e, g.Y(v)] : [g.X(v), g.Y(A.s) + s0 * e]; }, a0 = X1(A0.c, -1), a1 = X1(f, -1), b0 = X1(A0.c, 1), b1 = X1(nr, 1), hole = p.r > 0.005; arrow(b, a0[0], a0[1], a1[0], a1[1], RED, 3.4); if(hole) arrow(b, b0[0], b0[1], b1[0], b1[1], BLUE, 3.4);
        if(ho){ pill(b, a1[0] - 44, (a0[1] + a1[1]) / 2, 'R = ' + num(p.R), RED, B); if(hole) pill(b, b1[0] + 42, (b0[1] + b1[1]) / 2, 'r = ' + num(p.r), BLUE, B); } else { pill(b, (a0[0] + a1[0]) / 2, a0[1] - 18, 'R = ' + num(p.R), RED, B); if(hole) pill(b, (b0[0] + b1[0]) / 2, b0[1] + 18, 'r = ' + num(p.r), BLUE, B); } }
    }
    function W0(){ var b = reg().box; return way() === 'up' ? [G.X(A.s), G.Y(b[2]) + G.rail] : [G.X(b[1]) + G.rail, G.Y(A.s)]; }

    function put(Z, p, o){ if(!p) return; Z.ring(G.F, Object.assign({ r0: p.r0 * G.ur, r1: p.r1 * G.ur, h0: p.h0 * G.uh, h1: p.h1 * G.uh, m: p.kind === 'shell' ? 5 : 1, n: G.nar ? 36 : 44 }, o)); }
    function machine(b, spin, near){ // near: only the post on your side, painted over the clay
      // the potter's wheel under an upright axis, the lathe around a level one; the clay is painted after it
      var g = G, F = g.F, R = g.Rm, y = g.h0 - 0.012, i, Z = D3.scene(V); if(g.vert){ var W1 = R * 1.12, line = function(r, c, w){ var p = []; for(i = 0; i <= 48; i++) p.push(F.at(r, y, TAU * i / 48)); Z.path(p, c, w); };
        Z.ring(F, { r0: 0, r1: W1 * 0.9, h0: y - 0.24, h1: y - 0.07, color: P.wood, n: 48 }); Z.paint(b); Z.ring(F, { r0: 0, r1: W1, h0: y - 0.075, h1: y, color: P.wheel, n: 60 }); Z.paint(b); line(W1 * 0.985, 'rgba(255,255,255,.55)', 2.4); [0.25, 0.42, 0.59, 0.76, 0.9].forEach(function(k, q){ line(W1 * k, q % 2 ? 'rgba(255,255,255,.26)' : 'rgba(20,32,40,.20)', 1.6); }); Z.paint(b);
        for(i = 0; i < 9; i++){ var a = spin + i * 2.399, r1 = W1 * (0.3 + 0.62 * ((i * 0.37) % 1)), L = 0.10 + 0.12 * ((i * 0.61) % 1), p = []; for(var k = 0; k <= 6; k++) p.push(F.at(r1, y, a + L * k)); Z.path(p, 'rgba(176,100,64,' + (0.35 + 0.3 * ((i * 0.53) % 1)) + ')', 3 + (i % 3)); } Z.paint(b); }
      else { var yb = F.o[1] - R - 0.12, t = 0.07, z = Math.min(0.11, R * 0.4), eye = V.dir([1, 0, 0])[2] >= 0 ? 1 : 0, E = { edge: 'rgba(40,22,6,.45)' }; if(!near) Z.box([g.h0 - 0.26, yb - 0.06, -z * 1.5], [g.h1 - g.h0 + 0.52, 0, 0], [0, 0.06, 0], [0, 0, 3 * z], P.wood, E); Z.paint(b); [g.h0 - 0.2, g.h1 + 0.2 - t].forEach(function(q, i){ if((i === eye) === !!near) Z.box([q, yb, -z], [t, 0, 0], [0, F.o[1] - yb + 0.07, 0], [0, 0, 2 * z], P.wood, E); }); Z.paint(b); }
    }
    function bit(Z, h0, h1){ Z.ring(G.F, { r0: 0, r1: 0.018, h0: h0, h1: h1, color: [190, 202, 210], n: 10, m: Math.max(1, Math.round((h1 - h0) / 0.09)) }); }
    function rod(Z){ bit(Z, G.h0 - (G.vert ? 0 : 0.11), G.h1 + (G.vert ? 0.14 : 0.11)); }
    function blade(Z, ang, al, col){ G.sl.forEach(function(q){ var p = q.map(function(z){ var l = loc(z); return G.F.at(l[0], l[1], ang); }); Z.face(p, col, { two: true, alpha: al }); }); }
    function outline(Z, ang, css, w){ var p = G.out.concat([G.out[0]]).map(function(z){ var l = loc(z); return G.F.at(l[0], l[1], ang); }); Z.path(p, css, w, { lift: 0.01 }); }
    function solid(b){
      var g = G, R = reg(), A0 = axis(), w = way(), k = kind(), d = dt(), i, fl = smooth(A.flat), Z, sheet = null, viewer = g.sz > 0 ? Math.PI / 2 : -Math.PI / 2; V.yaw = U.yaw; V.pitch = U.pitch; var f0 = V.fit(g.base, g.box), f1 = f0, p = X.piece(R, w, A0, A.s, d);
      if(fl > 0 && p){ // the camera goes round to look straight at the opened piece
        if(k === 'shell'){ V.yaw = mix(U.yaw, g.vert ? 0 : -0.12, fl); V.pitch = mix(U.pitch, 0.2, fl); var L = Math.PI * p.r * g.ur, o = g.F.o, z0 = p.r * g.ur, q = g.vert ? [[o[0] - L, p.h0 * g.uh, z0], [o[0] + L, p.h0 * g.uh, z0], [o[0] - L, p.h1 * g.uh, z0], [o[0] + L, p.h1 * g.uh, z0]] : [[p.h0 * g.uh, o[1] - L, z0], [p.h1 * g.uh, o[1] - L, z0], [p.h0 * g.uh, o[1] + L, z0], [p.h1 * g.uh, o[1] + L, z0]]; f0 = V.fit(g.base, g.box); f1 = V.fit(q, g.vert ? [g.box[0] + 26, g.box[1] + 40, g.box[2] - 26, g.box[3] - 40] : [g.box[0] + 70, g.box[1] + 16, g.box[2] - 70, g.box[3] - 16]); }
        else { if(g.vert) V.pitch = mix(U.pitch, 1.35, fl); else { V.yaw = mix(U.yaw, -1.32, fl); V.pitch = mix(U.pitch, 0.1, fl); } f0 = f1 = V.fit(g.base, g.box); }
      }
      V.use(fl > 0 ? V.mix(f0, f1, fl) : f0); Z = D3.scene(V); if(k !== 'shell' || fl < 0.5){ if(k === 'shell') b.globalAlpha = 1 - 2 * fl; machine(b, S.built || hush() ? 0 : -(A.sweep >= 1 ? A.psi : smooth(A.sweep) * TAU) * g.sz); b.globalAlpha = 1; if(fl === 0 || k !== 'shell') rod(Z); }
      var blank = hush(), CL = P.clay;
      if(blank){ blade(Z, 0, 1, CL); outline(Z, 0, P.clayL, 2.4); var pq = S.q.p; if(!pq.blank && p) stripAt(Z, p, 0); Z.paint(b); if(!g.vert) machine(b, 0, true); return; }
      if(S.built || S.q && S.q.build){ // twelve pieces, a quarter left open toward you
        var T0 = X.strips(R, w, N), list = T0.at.slice(); if(k === 'shell') list.sort(function(x, y){ return Math.abs(x - A0.c) - Math.abs(y - A0.c); }); var ord = V.dir(g.F.w)[2] >= 0 ? 1 : -1; Z.items.length = 0; if(k === 'shell'){ Z.deep = D3.radial(V, g.F); rod(Z); } else { [[g.h0 - (g.vert ? 0 : 0.11), g.h0, -1], [g.h1, g.h1 + (g.vert ? 0.14 : 0.11), N]].forEach(function(q){ Z.layer = ord * q[2]; bit(Z, q[0], q[1]); }); for(i = 0; i < N; i++){ Z.layer = ord * i; bit(Z, mix(g.h0, g.h1, i / N), mix(g.h0, g.h1, (i + 1) / N)); } } // stacked washers are painted along the axis, nested shells from far to near
        for(i = 0; i < list.length; i++){ if(k !== 'shell') Z.layer = ord * i; var u = clamp(A.n - i, 0, 1); if(u <= 0) break; var ph = smooth(u) * 1.5 * Math.PI, pc = X.piece(R, w, A0, list[i], T0.d), col = D3.mixColor(CL, i % 2 ? [255, 226, 200] : [120, 50, 24], i % 2 ? 0.2 : 0.1); if(u < 1) col = D3.mixColor(P.gold, col, smooth(u)); put(Z, pc, { from: g.sz < 0 ? 0 : -ph, to: g.sz < 0 ? ph : 0, color: col, cap: D3.mixColor(col, [255, 236, 214], 0.34), edge: 'rgba(80,32,12,.55)', ew: 1.1 }); }
        Z.deep = null; Z.layer = 99; if(A.n < N) outline(Z, 0, P.clayL, 2); Z.paint(b); if(!g.vert) machine(b, 0, true); return;
      }
      if(k === 'shell' && fl > 0){ sheet = Z.sheet(g.F, { r: p.r * g.ur, thick: d * g.ur, h0: p.h0 * g.uh, h1: p.h1 * g.uh, open: fl, mid: viewer, color: D3.mixColor(CL, [255, 190, 140], 0.35), edge: 'rgba(80,32,12,.7)', n: 64 }); Z.paint(b); if(fl >= 1) slab(b, sheet, p); return; }
      var sw = smooth(A.sweep) * TAU, dir = -g.sz, full = A.sweep >= 1, psi = full ? dir * A.psi : dir * sw; blade(Z, 0, 0.34, CL); outline(Z, 0, P.clayL, 2); put(Z, p, full ? { color: CL, edge: 'rgba(80,32,12,.6)', ew: 1.3 } : { from: Math.min(0, dir * sw), to: Math.max(0, dir * sw), color: CL, cap: P.gold, edge: 'rgba(80,32,12,.6)', ew: 1.3 }); if(fl < 0.05) stripAt(Z, p, psi); Z.paint(b); if(!g.vert && k !== 'shell' && fl < 1 || !g.vert && fl === 0){ b.globalAlpha = 1 - fl; machine(b, 0, true); b.globalAlpha = 1; }
      if(k === 'washer' && fl >= 1){ var c = p.h1 * g.uh, F = g.F, e0 = V.at(F.at(0, c, 0)), e1 = V.at(F.at(p.r1 * g.ur, c, 0.3)), e2 = V.at(F.at(p.r0 * g.ur, c, -1.2)); arrow(b, e0[0], e0[1], e1[0], e1[1], RED, 3.6); pill(b, mix(e0[0], e1[0], 0.62), mix(e0[1], e1[1], 0.62) - 18, 'R = ' + num(p.R), RED, g.S); if(p.r > 0.005){ arrow(b, e0[0], e0[1], e2[0], e2[1], BLUE, 3.6); pill(b, mix(e0[0], e2[0], 0.6), mix(e0[1], e2[1], 0.6) + 18, 'r = ' + num(p.r), BLUE, g.S); } }
    }
    function stripAt(Z, p, ang){ var g = G, a = p.r0 * g.ur, c = p.r1 * g.ur, h0 = p.h0 * g.uh, h1 = p.h1 * g.uh, e = 0.012, F = g.F, q = [F.at(a - e * 0.4, h0 - e, ang), F.at(c + e, h0 - e, ang), F.at(c + e, h1 + e, ang), F.at(a - e * 0.4, h1 + e, ang)]; Z.face(q, P.gold, { two: true, flat: true, lift: 0.05, edge: '#6B4800', ew: 1.8 }); }
    function slab(b, q, p){ var g = G, A1 = V.at(q.corners[0]), B1 = V.at(q.corners[1]), C1 = V.at(q.corners[2]), D1 = V.at(q.corners[3]), lo = g.vert ? [A1, B1] : [A1, B1], ou = g.vert ? 1 : 0; // corners: along the way around at h0 (0, 1) and at h1 (3, 2)
      if(g.vert){ var yl = Math.max(A1[1], B1[1]) + 14, x0 = Math.min(A1[0], B1[0]), x1 = Math.max(A1[0], B1[0]); arrow(b, x0, yl, x1, yl, RED, 3.4, true); pill(b, (x0 + x1) / 2, yl + 17, '2πr = ' + num(TAU * p.r), RED, g.S); arrow(b, x1 + 13, yl - 14, x1 + 13, Math.min(C1[1], D1[1]), PUR, 3.2, true); pill(b, x1 - 34, (yl - 14 + Math.min(C1[1], D1[1])) / 2, 'h = ' + num(p.h), PUR, g.S); pill(b, x0 + 40, Math.min(C1[1], D1[1]) - 24, 'Δ' + reg()[way()].v + ' thick', '#8A5A00', g.S); }
      else { var xs = [A1[0], B1[0], C1[0], D1[0]], ys = [A1[1], B1[1], C1[1], D1[1]], X0 = Math.min.apply(null, xs), X1 = Math.max.apply(null, xs), Y0 = Math.min.apply(null, ys), Y1 = Math.max.apply(null, ys); arrow(b, X0 - 14, Y1, X0 - 14, Y0, RED, 3.4, true); pill(b, X0 - 62, (Y0 + Y1) / 2, '2πr = ' + num(TAU * p.r), RED, g.S); arrow(b, X0, Y1 + 9, X1, Y1 + 9, PUR, 3.2, true); pill(b, X1 + 44, Y1 - 14, 'h = ' + num(p.h), PUR, g.S); pill(b, X1 + 48, Y0 + 22, 'Δ' + reg()[way()].v + ' thick', '#8A5A00', g.S); }
    }
    function total(){ var R = reg(), A0 = axis(), w = way(), T0 = X.strips(R, w, N), list = T0.at.slice(); if(kind() === 'shell') list.sort(function(x, y){ return Math.abs(x - A0.c) - Math.abs(y - A0.c); }); var s0 = 0; for(var i = 0; i < Math.floor(A.n + 1e-9); i++) s0 += X.vol1(X.piece(R, w, A0, list[i], T0.d), T0.d); return s0; }
    function key(k){ return S.id + S.ax + k; }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var b = cx, g = G; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = [];
      var c = [(g.S[0] + g.S[2]) / 2, g.S[3] - 16]; b.fillStyle = 'rgba(30,14,0,.20)'; b.beginPath(); b.ellipse(c[0], c[1], (g.S[2] - g.S[0]) * 0.3, 12, 0, 0, 7); b.fill(); paper(b); solid(b);
      if(!S.q && S.built){ var n = Math.floor(A.n + 1e-9), k = kind(), R = [g.S[0], g.S[1], g.S[2], g.S[3]]; pill(b, g.S[0] + 90, g.S[1] + 14, n + (k === 'shell' ? ' shell' : ' washer') + (n === 1 ? '' : 's') + ': ' + total().toFixed(2), P.clayL, R, { fill: P.paper, fg: P.ink }); }
      if(!S.q) ['shell', 'washer'].filter(function(k){ return S.seen[key(k)]; }).forEach(function(k, i){ pill(b, g.S[2] - 84, g.S[1] + 14 + i * 30, (k === 'shell' ? 'Shells: ' : 'Washers: ') + 'V = ' + (+vol()).toFixed(2), '#1E7A41', g.S, { fill: P.paper, fg: dark() ? '#8FE0AC' : '#17633A' }); });
    }
    var vc = {}; function vol(){ var k = S.q ? 'q' + S.q.seed + S.q.p.type : S.id + S.ax; if(vc[k] == null) vc[k] = X.volume(reg(), reg().up.none ? 'level' : 'up', axis()); return vc[k]; }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '';
    function words(){
      if(!S.q){
        var R = reg(), A0 = axis(), w = way(), k = kind(), n = Math.floor(A.n + 1e-9), done = S.built && n >= N, t = X.setup(R, w, A0), one = R[w].none, line; if(done) S.seen[key(k)] = 1;
        if(done) line = 'Twelve ' + k + 's add up to ' + total().toFixed(2) + '. Thinner strips close in on [[v|V = ' + (+vol()).toFixed(2) + ']]' + (S.seen[key(k === 'shell' ? 'washer' : 'shell')] ? ', the same as with ' + (k === 'shell' ? 'washers' : 'shells') + '.' : '. Turn the strip and build it the other way.');
        else if(S.built) line = 'Each strip sweeps its own ' + k + '. ' + (k === 'shell' ? 'They nest, one inside the next, like pipes.' : 'They stack, one on the next, like rings.'); else line = X.because(R, w, A0, S.t); cause.say(line); said = line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1');
        form.innerHTML = t ? '<b>' + (k === 'shell' ? 'Shells' : 'Washers') + '</b> ' + window.CclTex.html('$V = ' + t + '$', { wrap: true }) + (R[w].at != null ? ' <span>two integrals: the strip changes its ' + (w === 'up' ? 'top' : 'right end') + ' at ' + R[w].v + ' = ' + R[w].at + '</span>' : '') : '<b>No formula.</b> <span>' + T.esc(one) + '</span>'; if(!S.built || done) say(said); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px';
      }
      cv.setAttribute('aria-label', S.q ? 'Graph paper with the region of the question, the axis' + (S.q.p.blank && !S.q.done ? '' : ', and one ' + (way() === 'up' ? 'upright' : 'level') + ' strip') + '.' : 'Graph paper with the region ' + reg().name + ' and the axis, ' + X.axisSay(axis()) + '. ' + said); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-sw-strip', text: 'Drag the strip', get side(){ return way() === 'up' ? 'below' : 'left'; }, at: function(){ var p = W0(); return p; } });
    var tour = K.tour({ key: 'ccl-sw', label: 'Show me how', steps: [
      { id: 'strip', text: 'Drag the gold strip. On the right you see what it sweeps when the region turns.', target: function(){ return W.knob; } }, { id: 'way', text: 'Turn the strip. Now it lies the other way to the axis, and it sweeps the other kind of piece.', target: function(){ return seg; } }, { id: 'build', text: 'Build the solid from twelve pieces. Then turn the strip and build it again.', target: function(){ return build; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var UV = D3.view({}); UV.turn(pad, { limits: [0.06, 1.35], onTurn: function(){ U.yaw = UV.yaw; U.pitch = UV.pitch; if(G) G.v0 = 1; first(); if(!raf) paint(); }, when: function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; return A.flat === 0; } });
    pad.addEventListener('keydown', function(e){ if(e.key === 'Home' && G){ U.yaw = UV.yaw = G.home[0]; U.pitch = UV.pitch = G.home[1]; e.preventDefault(); paint(); } }); pad.addEventListener('focus', function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; });
    var ref = el('div', 'sw-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var R = reg(), A0 = axis(), rows = ['up', 'level'].map(function(w){ var k = X.kind(w, A0), t = X.setup(R, w, A0); return [w === 'up' ? 'Upright' : 'Level', k === 'shell' ? 'Shells' : 'Washers', t ? Q.rich('$' + t + '$') : 'no formula', num(X.sum(R, w, A0, N)), num(X.sum(R, w, A0, 100), 3)]; }); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This solid, both ways</h3><p>The region ' + R.name + ', turned about ' + X.axisSay(A0) + '. V ' + (X.over(vol()) ? '= ' + X.piText(vol()).replace('pi', 'π') + ' ' : '') + '≈ ' + num(vol(), 3) + '.</p><div class="sw-tb"><table><thead><tr><th>Strips</th><th>Piece</th><th>Integral</th><th>12 pieces</th><th>100 pieces</th></tr></thead><tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
      ref.innerHTML = o + '<h3 class="ls-title-l">How to choose</h3><p>Start with the region, not with the axis. Take the strips whose ends stay on the same two curves and whose ends you can write down. Then look at the axis. A strip along the axis makes a shell, and a strip that points at it makes a washer.</p><p>' + Q.rich('Shell: $2\\pi r \\cdot h \\cdot$ thickness. Washer: $\\pi(R^2 - r^2) \\cdot$ thickness.') + ' A radius is always measured from the axis.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Gold is the strip. Red is the distance from the axis (for a washer, the outer radius), blue the inner radius, purple the height of a shell. Drag the solid to turn it. A built solid has a quarter left out, so you can look inside.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The strips are drawn thick, a twelfth of the region. A real strip is as thin as you like. An unrolled shell is a slab only when it is thin, because its inside is a little shorter than its outside.' + (G && !G.true ? ' On this paper one unit across and one unit up have different lengths, so that everything fits.' : '') + '</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; q.build = false; S.built = S.flat = false; S.t = q.p.t == null ? (q.p.R[q.p.way].a + q.p.R[q.p.way].b) * 0.5 : q.p.t; fresh = true; G = null; W.hide(true); layout(true); words(); run(); },
      touched: function(){}, tried: function(){ return false; },
      done: function(q){ q.build = q.p.type !== 'name' && q.p.type !== 'part'; S.built = q.build; A.n = 0; A.sweep = 0; A.psi = 0; A.way = 1; words(); if(K.reduced()){ snapA(); paint(); } else run(); see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); if(on && S.mode === 'explore') S.keepT = S.t; S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on); [head.el, why, bar, bot].forEach(function(x){ x.hidden = on; }); below.hidden = !on;
      if(on) quiz.start(); else { S.q = null; S.built = S.flat = false; S.t = S.keepT == null ? S.t : S.keepT; fresh = true; G = null; layout(true); axes(); change(); }
      refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'sw-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); axes(); S.t = snap(1.5); layout(true); change('new'); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty) quiz.type(ty[1]); quiz.set(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ quiz.place(); layout(); words(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks (scripts/tools-v2/ccl-tools-sweep.mjs), never by the page
    function problem(seed, t){ quiz.type(t || ''); if(S.mode !== 'quiz') go('quiz', true); quiz.next(seed); }
    function set(id, ax, w, f, mode){ if(S.mode !== 'explore') go('explore', true); S.id = id; S.ax = ax; S.way = w; var q = reg()[w]; S.t = snap(q.a + (q.b - q.a) * f); S.built = mode === 'build'; S.flat = mode === 'flat'; axes(); if(G) G.v0 = 0; frameAll(); change(); }
    window.CclCheck = { S: S, A: A, U: U, G: function(){ return G; }, quiz: quiz, problem: problem, set: set, busy: function(){ return !!raf; }, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.filter(function(t){ return !t[4]; }); },
      states: [].concat.apply([], X.REG.map(function(r){ return [].concat.apply([], r.axes.map(function(a, i){ return [].concat.apply([], ['up', 'level'].map(function(w){ return [0.06, 0.4, 0.92].map(function(f){ return [r.id, i, w, f, 'one']; }).concat([[r.id, i, w, 0.4, 'flat'], [r.id, i, w, 0.4, 'build']]); })); })); })) };
  });
})();
