/* Slice and Add Lab (collegecalculus/tools/slice-force-lab.html): docs/tools-v2-slice-force-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: cut where one factor is constant, build the product for one slice, then add. Tab 1: a cut open tank; the gold layer rises to the
   outlet and its work drops onto the paper. Tab 2: a gate under water from the side and from the front; the gold strip lies at one depth and
   its force drops onto the paper. The paper shares its height with the picture: each bar lies level with its slice.

   S is the state (S.i the slice from the bottom, S.got the bars on the paper); A is what the picture shows now. Colors: gold the slice, blue
   its width, red its distance or depth, green the total. Model: CclMath.sliceForceLab. Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, X = M && M.sliceForceLab;
  if(!T || !X || !Q) return;
  var SLUG = 'slice-force-lab', num = X.num, N = X.N, TAU = 2 * Math.PI, RED = '#C2263B', BLUE = '#1F66B0', GRN = '#1E7A41';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function copy(o){ var z = {}, i; for(i in o) z[i] = o[i]; return z; }
  var C = { light: { w0: '#DDE8EC', w1: '#C4D5DC', seam: 'rgba(60,90,105,.13)', f0: '#B9A58C', f1: '#96816A', paper: '#FFFDF6', grid: '#D8E3E6', ink: '#12212C', pill: '#FFFFFF', red: RED, blue: BLUE, grn: '#17633A', sky0: '#CFE6F2', sky1: '#EAF4F8' },
    dark: { w0: '#1D2C35', w1: '#121D24', seam: 'rgba(160,200,215,.08)', f0: '#4A4035', f1: '#332B23', paper: '#1A2830', grid: '#2B3D47', ink: '#EEF3F5', pill: '#1A2830', red: '#FF9FAD', blue: '#93C4F5', grn: '#8FE0AC', sky0: '#1B2C38', sky1: '#28404E' } }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function nice(r){ var p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', tab: 'pump', id: { pump: 'barrel', gate: 'rect' }, ext: { pump: 0, gate: 1 }, i: 3, got: {}, all: false, q: null }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;
    function kase(){ return X.CASES[S.tab].filter(function(k){ return k.id === S.id[S.tab]; })[0]; }
    function fig(ext){ if(S.q) return S.q.p.G; var g = copy(kase().G); g[X.EXTRA[S.tab].k] = ext == null ? S.ext[S.tab] : ext; return g; }
    function pump(){ return S.q ? S.q.p.G.tab === 'pump' : S.tab === 'pump'; }
    function hush(){ return !!S.q && !S.q.done; }
    function coord(){ return S.q ? S.q.p.c : pump() ? 'bot' : 'top'; }
    function full(){ return Object.keys(S.got).length >= N; }

    /* ---- the stage */
    var stage = el('div', 'sf-stage'), tabs = K.tabs({ label: 'Pump a tank or press on a gate', items: [{ value: 'pump', label: 'Pump a tank' }, { value: 'gate', label: 'Water on a gate' }], value: 'pump', big: true, onChange: function(v){ keep(); S.tab = v; S.got = {}; S.all = false; A.fly = []; S.i = v === 'pump' ? 3 : 6; change(true); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'tab-' + v }); } });
    var head = K.head({ purpose: 'Cut level slices. Each one has a single distance.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'sf-scene', '<svg class="sf-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sf-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var tap = el('div', 'sf-tap', '<span class="sf-n"></span>'), dn = el('button', 'sf-st', '−'), tv = el('span', 'sf-v'), up = el('button', 'sf-st', '+'); dn.type = up.type = 'button'; tv.setAttribute('aria-live', 'polite'); tap.setAttribute('role', 'group'); [dn, tv, up].forEach(function(x){ tap.appendChild(x); });
    var form = el('div', 'sf-form'), cause = K.cause({ label: 'What this slice adds' }), why = el('div', 'sf-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [tabs.el, head.el, scene, below, tap, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var bar = el('div', 'sf-bar'); scene.appendChild(bar);
    var lab = el('label', 'sf-from', '<span class="tk2-sr">Shape</span>'), sel = el('select', 'sf-sel'); lab.appendChild(sel); bar.appendChild(lab);
    sel.addEventListener('change', function(){ keep(); S.id[S.tab] = sel.value; S.ext[S.tab] = kase().G[X.EXTRA[S.tab].k]; clear(); change(true); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'shape-' + sel.value }); });
    var ub = el('button', 'sf-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; var p = past.pop(), nw = p.tab !== S.tab || p.id[p.tab] !== S.id[S.tab]; S.tab = p.tab; S.id = p.id; S.ext = p.ext; S.i = p.i; S.got = p.got; S.all = false; A.fly = []; tabs.value(S.tab); change(nw); });
    var go1 = el('button', 'sf-go'); go1.type = 'button'; bar.appendChild(go1);
    go1.addEventListener('click', function(){ keep(); first(); tour.did('all'); if(full() || S.all){ clear(); change(); } else { S.all = true; A.wait = 0; change(); } T.event('collegecalculus-tool-set', { tool: SLUG, what: S.all ? 'add-all' : 'again' }); });
    [[dn, -1], [up, 1]].forEach(function(z){ z[0].addEventListener('click', function(){ var E = X.EXTRA[S.tab], n = clamp(S.ext[S.tab] + z[1] * E.step, 0, E.max); if(n === S.ext[S.tab]) return; keep(); S.ext[S.tab] = n; clear(); tour.did('ext'); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: S.tab === 'pump' ? 'outlet' : 'water' }); }); });
    function keep(){ past.push({ tab: S.tab, id: copy(S.id), ext: copy(S.ext), i: S.i, got: copy(S.got) }); if(past.length > 80) past.shift(); }
    function clear(){ S.got = {}; S.all = false; A.fly = []; }
    function first(){ cue.hide(true); }

    /* ---- the knob: on the axis of the paper, level with the slice */
    var W = K.handle(layer, { key: 'ccl-sf-slice', label: 'Height of the slice', value: 3, min: 0, max: N - 1, step: 1, chip: false,
      at: function(){ return G && !S.q ? [G.px0, G.Y(A.pos)] : null; }, dir: function(){ return 90; }, pick: function(x, y){ return clamp(Math.floor(G.Ti(y) / X.top(fig()) * N), 0, N - 1); },
      keys: function(v, k, big){ var d = big ? 3 : 1; if(k === 'ArrowUp' || k === 'ArrowRight') return clamp(v + d, 0, N - 1); if(k === 'ArrowDown' || k === 'ArrowLeft') return clamp(v - d, 0, N - 1); if(k === 'Home') return 0; if(k === 'End') return N - 1; return undefined; },
      valuetext: function(v){ var g = fig(), t = (v + 0.5) * X.top(g) / N; return (pump() ? 'layer ' : 'strip ') + (v + 1) + ' from the bottom, ' + num(X.dist(g, t)) + (pump() ? ' m below the outlet' : ' m deep'); }, tag: function(){ return ''; },
      onStart: function(){ keep(); if(full()) S.got = {}; }, onInput: function(v){ S.i = v; S.all = false; first(); tour.did('slice'); words(); buttons(); run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && p.i === S.i && Object.keys(p.got).length === Object.keys(S.got).length && S.got[S.i]) past.pop(); send(S.i); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'slice' }); } });
    W.el.classList.add('sf-knob');
    cv.addEventListener('pointerdown', function(e){ if(S.q || !G || e.button) return; var r = scene.getBoundingClientRect(), k = r.width / G.W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; if(x < G.zw && y > G.Y(X.top(fig())) - 6 && y < G.Y(0) + 6) W.grab(e); });
    function send(i){ if(S.got[i] || A.fly.some(function(f){ return f.i === i; })) return; if(K.reduced()){ S.got[i] = 1; return; } A.fly.push({ i: i, p: 0 }); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 360 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 130 : 190)), ph ? 420 : 460, ph ? 520 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var n = w < 620, q = !!S.q, g = { W: w, H: h, nar: n, fs: n ? 12.5 : 15 }, t0 = q ? 10 : n ? 60 : 66; g.zw = Math.round(n ? w * 0.58 : w * 0.57); g.B = [g.zw, t0, w - (n ? 6 : 14), h - (n ? 6 : 14)]; g.px0 = g.zw + (n ? 40 : 66); g.px1 = g.B[2] - (n ? 16 : 30); g.top = g.B[1] + (n ? 66 : 76); g.bot = g.B[3] - (n ? 42 : 48); g.sec = n ? 56 : Math.min(150, g.zw * 0.22); G = g; bg = null; if(fresh){ fresh = false; snap(); } scales(); W.place(); if(cue.active()) cue.place(); paint();
    }
    function scales(){ // one height scale for the picture and the paper; the width scale is smaller where the figure would not fit
      if(!G) return; var g = G, F = fig(A.ext), hi = pump() ? F.h + F.o : F.h + F.s, a0, a1, w = 0, i; g.F = F; g.hi = hi; g.k = (g.bot - g.top) / hi; g.Y = function(t){ return g.bot - t * g.k; }; g.Ti = function(y){ return (g.bot - y) / g.k; };
      if(pump()){ a0 = g.nar ? 44 : 84; a1 = g.zw - (g.nar ? 30 : 74); } else { a0 = g.sec + (g.nar ? 40 : 84); a1 = g.zw - (g.nar ? 8 : 26); } for(i = 0; i <= 20; i++) w = Math.max(w, X.wide(F, F.h * i / 20)); g.dx = F.kind === 'trough' || F.kind === 'box' ? (g.nar ? 18 : 54) : 0; g.dy = g.dx * 0.32; g.kx = (a1 - a0 - g.dx) / w; if(F.kind === 'half' || F.kind === 'disk' || F.kind === 'bowl') g.k = Math.min(g.k, (g.nar && F.kind !== 'disk' ? 1.9 : 1.35) * g.kx); /* a circle must still look like one */ g.kx = Math.min(g.k, g.kx); g.cx = (a0 + a1 - g.dx) / 2; g.wm = w * g.kx / 2; if(pump()) g.wm = Math.max(g.wm, 1);
      g.max = 0; for(i = 0; i < N; i++) g.max = Math.max(g.max, X.one(F, i, N)); g.max *= 1.06; g.u = X.units(F); g.Bx = function(v){ return g.px0 + (g.px1 - g.px0) * v / g.max; };
    }
    function hw(t){ return X.wide(G.F, t) * G.kx / 2; }

    /* ================================================================ what moves */
    var A = { pos: 0.35, ext: 0, fly: [], t: 0, wait: 0, tot: 0, fade: 1, curve: 0, tags: [] }, raf = 0, last = 0, seen = true, fresh = true;
    function tpos(){ return (S.i + 0.5) * X.top(fig()) / N; }
    function snap(){ A.pos = tpos(); A.ext = S.q ? 0 : S.ext[S.tab]; A.tot = sumGot(); A.fade = 1; A.curve = full() ? 1 : 0; }
    function sumGot(){ var g = fig(), v = 0; Object.keys(S.got).forEach(function(i){ v += X.one(g, +i, N); }); return v; }
    function change(nw){
      var g = fig(), E = X.EXTRA[S.tab]; if(!S.q){ sel.innerHTML = X.CASES[S.tab].map(function(k){ return '<option value="' + k.id + '">' + k.label + '</option>'; }).join(''); sel.value = S.id[S.tab]; tabs.value(S.tab); var nm = S.tab === 'pump' ? 'Outlet above the rim' : 'Water above the gate'; tap.querySelector('.sf-n').textContent = nm; tap.setAttribute('aria-label', nm); dn.setAttribute('aria-label', 'Less: ' + nm); up.setAttribute('aria-label', 'More: ' + nm); tv.textContent = num(S.ext[S.tab]) + ' m'; dn.disabled = S.ext[S.tab] <= 0; up.disabled = S.ext[S.tab] >= E.max; head.purpose(S.tab === 'pump' ? 'Cut level layers. Each one has a single way to the outlet.' : 'Cut level strips. Each one lies at a single depth.'); }
      if(nw || K.reduced()){ if(K.reduced() && S.all){ for(var i = 0; i < N; i++) S.got[i] = 1; S.all = false; } snap(); if(nw) A.fade = K.reduced() ? 1 : 0; bg = null; } scales(); W.value(S.i); W.hide(!!S.q); ub.disabled = !past.length; buttons(); words(); W.place(); if(cue.active()) cue.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function buttons(){ go1.textContent = full() || S.all ? 'Start again' : 'Add them all'; }
    function run(){ if(!G) return; if(K.reduced()){ snap(); scales(); W.place(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(a, b, k, e){ return Math.abs(a - b) < e ? b : mix(a, b, k); }
    function lin(a, b, d){ return Math.abs(a - b) <= d ? b : a + (b > a ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-d * 13), p0 = A.pos, e0 = A.ext; last = t; A.t += d; A.fade = lin(A.fade, 1, d * 2.6);
      A.pos = near(A.pos, tpos(), k, 1e-4 * G.hi); if(!S.q){ A.ext = near(A.ext, S.ext[S.tab], 1 - Math.exp(-d * 7), 2e-3); if(A.ext !== e0) scales(); }
      if(S.all && !hush()){ A.wait -= d; if(A.wait <= 0){ for(var i = N - 1; i >= 0; i--) if(!S.got[i] && !A.fly.some(function(f){ return f.i === i; })) break; if(i >= 0){ send(i); A.wait = 0.3; S.i = i; W.value(i); words(); } else if(!A.fly.length) S.all = false; } }
      A.fly = A.fly.filter(function(f){ f.p += d / (pump() ? 1.25 : 1.0); if(f.p < 1) return true; S.got[f.i] = 1; words(); buttons(); return false; }); var tt = sumGot(); A.tot = near(A.tot, tt, 1 - Math.exp(-d * 10), 1e-3 * Math.max(1, tt)); A.curve = lin(A.curve, full() ? 1 : 0, d * 1.6);
      if(A.pos !== p0 || A.ext !== e0) W.place(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the picture */
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function pill(b, x, y, t, col, fg, R){ // stays in the box R and looks for a free place near (x, y)
      var fs = G.nar ? 12.5 : 14.5, h = fs + 10, w, i, D = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6], box; R = R || [2, 2, G.W - 2, G.H - 2]; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + (G.nar ? 12 : 15); x = clamp(x, R[0] + w / 2 + 1, R[2] - w / 2 - 1);
      for(i = 0; i < D.length; i++){ box = [x - w / 2, clamp(y + D[i] * h * 0.6, R[1] + h / 2, R[3] - h / 2) - h / 2, w, h]; if(!A.tags.some(function(z){ return box[0] < z[0] + z[2] + 2 && box[0] + w + 2 > z[0] && box[1] < z[1] + z[3] + 2 && box[1] + h + 2 > z[1]; })) break; }
      rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = P.pill; b.fill(); b.lineWidth = 2; b.strokeStyle = col; b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: fg || col }); A.tags.push(box);
    }
    function arrow(b, x0, y0, x1, y1, col, w, both){ var L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(w * 3.2, L * 0.45), x = L ? (x1 - x0) / L : 1, y = L ? (y1 - y0) / L : 0; if(L < 3) return; function hd(px, py, s0){ b.beginPath(); b.moveTo(px, py); b.lineTo(px - s0 * x * h - y * h * 0.52, py - s0 * y * h + x * h * 0.52); b.lineTo(px - s0 * x * h + y * h * 0.52, py - s0 * y * h - x * h * 0.52); b.closePath(); b.fill(); } b.lineCap = 'butt'; b.strokeStyle = 'rgba(255,255,255,.85)'; b.lineWidth = w + (w < 2.2 ? 0 : 2.4); b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1 - x * h * 0.8, y1 - y * h * 0.8); b.stroke(); b.strokeStyle = b.fillStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(x0 + (both ? x * h * 0.8 : 0), y0 + (both ? y * h * 0.8 : 0)); b.lineTo(x1 - x * h * 0.8, y1 - y * h * 0.8); b.stroke(); hd(x1, y1, 1); if(both) hd(x0, y0, -1); }
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, j, y0 = g.bot + (g.nar ? 14 : 20); v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr);
      if(pump()){ b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 1; i * 150 < g.W; i++){ b.beginPath(); b.moveTo(i * 150, 0); b.lineTo(i * 150, y0); b.stroke(); } b.fillStyle = grad(b, 0, y0, 0, g.H, [[0, P.f0], [1, P.f1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = 'rgba(40,26,10,.4)'; b.fillRect(0, y0, g.W, 3); }
      else { // the concrete face of the dam
        b.fillStyle = grad(b, 0, 0, 0, g.H, [[0, dark() ? '#6F7A7E' : '#CBD0CE'], [1, dark() ? '#3F494E' : '#98A19F']]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = 'rgba(40,52,56,.22)'; b.lineWidth = 2; for(i = 0; i * 66 < g.H; i++){ b.beginPath(); b.moveTo(0, i * 66); b.lineTo(g.W, i * 66); b.stroke(); for(j = i % 2 ? 0 : 70; j < g.W; j += 140){ b.beginPath(); b.moveTo(j, i * 66); b.lineTo(j, i * 66 + 66); b.stroke(); } } for(i = 0; i < 260; i++){ var q = Math.sin(i * 91.7) * 4375.5, r = Math.sin(i * 47.3) * 9137.1; b.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(30,40,44,.13)'; b.fillRect((q - Math.floor(q)) * g.W, (r - Math.floor(r)) * g.H, 3, 2); } }
      var B = g.B; b.save(); b.shadowColor = 'rgba(8,24,34,.36)'; b.shadowBlur = 16; b.shadowOffsetY = 6; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 12); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#B98A50'], [1, '#8D5F2C']]); b.fill(); b.restore(); rr(b, B[0] + 6, B[1] + 6, B[2] - B[0] - 12, B[3] - B[1] - 12, 5); b.fillStyle = P.paper; b.fill(); return v;
    }
    // one level slab of the tank between the heights t0 and t1, moved up by lift pixels; wide: a factor on its width (it narrows while it pours)
    function slab(b, t0, t1, c, lift, o){
      o = o || {}; var g = G, f = o.wide == null ? 1 : o.wide, sx = o.sx || 0, a0 = Math.max(0.5, hw(t0) * f), a1 = Math.max(0.5, hw(t1) * f), y0 = g.Y(t0) - lift, y1 = g.Y(t1) - lift, x = g.cx + sx; b.globalAlpha = o.al == null ? 1 : o.al; b.lineJoin = 'round';
      if(g.dx){ var ex = g.dx, ey = -g.dy; b.beginPath(); b.moveTo(x + a0, y0); b.lineTo(x + a1, y1); b.lineTo(x + a1 + ex, y1 + ey); b.lineTo(x + a0 + ex, y0 + ey); b.closePath(); b.fillStyle = c[2]; b.fill(); b.beginPath(); b.moveTo(x - a1, y1); b.lineTo(x + a1, y1); b.lineTo(x + a1 + ex, y1 + ey); b.lineTo(x - a1 + ex, y1 + ey); b.closePath(); b.fillStyle = c[0]; b.fill(); if(o.edge){ b.strokeStyle = o.edge; b.lineWidth = 1.4; b.stroke(); } b.beginPath(); b.moveTo(x - a0, y0); b.lineTo(x + a0, y0); b.lineTo(x + a1, y1); b.lineTo(x - a1, y1); b.closePath(); b.fillStyle = grad(b, x - a1, 0, x + a1, 0, [[0, c[2]], [0.35, c[1]], [1, c[2]]]); b.fill(); if(o.edge) b.stroke(); }
      else { var e = 0.13; b.beginPath(); b.moveTo(x - a1, y1); b.lineTo(x - a0, y0); b.ellipse(x, y0, a0, a0 * e, 0, Math.PI, 0, true); b.lineTo(x + a1, y1); b.ellipse(x, y1, a1, a1 * e, 0, 0, Math.PI); b.closePath(); b.fillStyle = grad(b, x - a1, 0, x + a1, 0, [[0, c[2]], [0.3, c[1]], [0.6, c[1]], [1, c[2]]]); b.fill(); if(o.edge){ b.strokeStyle = o.edge; b.lineWidth = 1.4; b.stroke(); } b.beginPath(); b.ellipse(x, y1, a1, a1 * e, 0, 0, TAU); b.fillStyle = c[0]; b.fill(); if(o.edge) b.stroke(); }
      b.globalAlpha = 1;
    }
    var WAT = ['#A9DAEA', '#5FB0CB', '#357F9B'], WA2 = ['#A9DAEA', '#6BB9D2', '#3D88A4'], GOLD = ['#FFE48A', '#FAC430', '#C98A08'];
    function tank(b){
      var g = G, F = g.F, D = X.top(F) / N, i, yR = g.Y(F.h), yO = g.Y(F.h + F.o), wall = g.nar ? 6 : 10, wood = F.kind === 'cyl' && !S.q, mat = wood ? ['#C99257', '#8F5B28', '#5E3A16'] : F.kind === 'trough' || F.kind === 'box' ? ['#C6A27A', '#9A764C', '#67492A'] : ['#D3DCE1', '#8A9CA8', '#4B5C68'], n = 26, pts = [], x = g.cx, y0 = g.bot + (g.nar ? 14 : 20);
      for(i = 0; i <= n; i++){ var t = F.h * (1 - Math.cos(Math.PI * i / n)) / 2; pts.push([hw(t), g.Y(t)]); }
      // stand
      b.fillStyle = 'rgba(30,18,4,.25)'; b.beginPath(); b.ellipse(x + g.dx / 2, y0 + 7, g.wm * 0.9 + 12, g.nar ? 5 : 9, 0, 0, 7); b.fill(); if(F.kind === 'cone' || F.kind === 'bowl' || F.kind === 'trough'){ [-1, 1].forEach(function(q){ var lx = q * g.wm * 0.72, ly = g.Y(F.h * 0.62); b.lineWidth = g.nar ? 5 : 9; b.strokeStyle = '#4A5A66'; b.beginPath(); b.moveTo(x + lx, ly); b.lineTo(x + lx * 1.06, y0 + 5); b.stroke(); b.lineWidth = g.nar ? 2 : 3; b.strokeStyle = '#A9B9C4'; b.beginPath(); b.moveTo(x + lx - 1, ly); b.lineTo(x + lx * 1.06 - 1, y0 + 5); b.stroke(); }); } else { b.fillStyle = mat[2]; b.fillRect(x - g.wm - wall, g.bot, 2 * g.wm + 2 * wall + (g.dx ? 0 : 0), y0 - g.bot + 4); }
      function shell(off){ b.beginPath(); pts.slice().reverse().forEach(function(p, j){ var X0 = x - p[0] - off, Y0 = p[1] + (F.kind === 'cyl' || F.kind === 'box' ? 0 : off * 0.6); if(j) b.lineTo(X0, Y0); else b.moveTo(X0, p[1]); }); pts.forEach(function(p, j){ b.lineTo(x + p[0] + off, j === n ? p[1] : p[1] + (F.kind === 'cyl' || F.kind === 'box' ? 0 : off * 0.6)); }); }
      if(g.dx){ b.beginPath(); b.moveTo(x + pts[n][0] + wall, yR); b.lineTo(x + pts[n][0] + wall + g.dx, yR - g.dy); b.lineTo(x + pts[0][0] + wall * 0.6 + g.dx, g.bot - g.dy); b.lineTo(x + pts[0][0] + wall * 0.6, g.bot + wall * 0.6); b.closePath(); b.fillStyle = mat[2]; b.fill(); b.strokeStyle = 'rgba(20,14,6,.6)'; b.lineWidth = 1.6; b.stroke(); }
      shell(wall); b.closePath(); b.fillStyle = grad(b, x - g.wm - wall, 0, x + g.wm + wall, 0, [[0, mat[1]], [0.25, mat[0]], [0.7, mat[1]], [1, mat[2]]]); b.fill(); b.strokeStyle = 'rgba(20,24,28,.7)'; b.lineWidth = 1.8; b.stroke();
      // the inside, seen through the cut
      shell(0); b.closePath(); b.fillStyle = grad(b, 0, yR, 0, g.bot, wood ? [[0, '#A8794A'], [1, '#6B4420']] : [[0, dark() ? '#54656F' : '#B9C7CF'], [1, dark() ? '#36444D' : '#7D909C']]); b.fill(); if(g.dx){ b.beginPath(); b.moveTo(x - pts[n][0], yR); b.lineTo(x + pts[n][0], yR); b.lineTo(x + pts[n][0] + g.dx, yR - g.dy); b.lineTo(x - pts[n][0] + g.dx, yR - g.dy); b.closePath(); b.fillStyle = dark() ? '#4A5A64' : '#A3B3BC'; b.fill(); } else { b.beginPath(); b.ellipse(x, yR, pts[n][0], pts[n][0] * 0.13, 0, 0, TAU); b.fillStyle = wood ? '#9A6B3C' : dark() ? '#5C6E79' : '#C6D2D9'; b.fill(); }
      // the water, layer by layer; a layer that is on the paper has left
      var cur = hush() && S.q.p.type === 'compute' ? -1 : S.i, live0 = (A.pos / D - 0.5), flying = function(k){ return A.fly.some(function(f){ return f.i === k; }); }; for(i = 0; i < N; i++){ var t0 = i * D, t1 = t0 + D, gone = S.got[i] || flying(i); if(gone){ slab(b, t0, t1, ['rgba(190,226,238,.30)', 'rgba(150,205,224,.22)', 'rgba(110,170,192,.26)'], 0, { edge: 'rgba(255,255,255,.35)' }); continue; } slab(b, t0, t1, i % 2 ? WAT : WA2, 0); if(i === N - 1){ var hx = hw(t1); b.strokeStyle = 'rgba(255,255,255,.8)'; b.lineWidth = 1.6; if(g.dx){ b.beginPath(); b.moveTo(x - hx, g.Y(t1)); b.lineTo(x + hx, g.Y(t1)); b.stroke(); } else { b.beginPath(); b.ellipse(x, g.Y(t1), hx, hx * 0.13, 0, 0, TAU); b.stroke(); var rp = (A.t * 0.3) % 1; b.globalAlpha = 0.5 * (1 - rp); b.beginPath(); b.ellipse(x, g.Y(t1), hx * (0.2 + 0.7 * rp), hx * 0.13 * (0.2 + 0.7 * rp), 0, 0, TAU); b.stroke(); b.globalAlpha = 1; } } }
      if(cur >= 0 && !(full() && !A.fly.length && !hush())){ t0 = live0 * D; slab(b, clamp(t0, 0, X.top(F) - D), clamp(t0 + D, D, X.top(F)), GOLD, 0, { edge: '#6B4800', al: S.got[cur] || flying(cur) ? 0.45 : 1 }); }
      // front of the wall: hoops of the barrel, rim
      if(wood) [0.12, 0.5, 0.88].forEach(function(q){ var yy = g.Y(F.h * q); [-1, 1].forEach(function(d){ rr(b, x + d * (g.wm + wall / 2) - wall * 0.75, yy - (g.nar ? 4 : 6), wall * 1.5, g.nar ? 8 : 12, 2); b.fillStyle = '#4F5B63'; b.fill(); b.strokeStyle = '#22292E'; b.lineWidth = 1; b.stroke(); }); }); b.strokeStyle = mat[2]; b.lineWidth = g.nar ? 2.4 : 3.4; if(g.dx){ b.beginPath(); b.moveTo(x - pts[n][0] - wall, yR); b.lineTo(x - pts[n][0] - wall + g.dx, yR - g.dy); b.lineTo(x + pts[n][0] + wall + g.dx, yR - g.dy); b.lineTo(x + pts[n][0] + wall, yR); b.stroke(); } else { b.beginPath(); b.ellipse(x, yR, pts[n][0] + wall * 0.7, (pts[n][0] + wall * 0.7) * 0.13, 0, Math.PI, TAU); b.stroke(); }
      // the outlet: a chute and a pipe down
      var cxr = x + g.wm + wall + g.dx + (g.nar ? 3 : 8), cw = g.nar ? 13 : 30, ch = g.nar ? 6 : 10, pw = g.nar ? 8 : 15, px = cxr + cw; b.fillStyle = grad(b, px - pw / 2, 0, px + pw / 2, 0, [[0, '#66788A'], [0.4, '#D9E2E8'], [1, '#4E5F6C']]); b.fillRect(px - pw / 2, yO - 1, pw, y0 + 6 - yO); b.strokeStyle = '#2F3E48'; b.lineWidth = 1.3; b.strokeRect(px - pw / 2, yO - 1, pw, y0 + 6 - yO); rr(b, cxr - (g.nar ? 4 : 9), yO - ch, cw + pw / 2 + (g.nar ? 5 : 11), ch, 3); b.fillStyle = grad(b, 0, yO - ch, 0, yO, [[0, '#E6EDF1'], [1, '#6B7D8A']]); b.fill(); b.stroke();
      b.setLineDash([7, 5]); b.strokeStyle = P.red; b.lineWidth = 2; b.beginPath(); b.moveTo(x - g.wm - (g.nar ? 30 : 52), yO); b.lineTo(cxr - 3, yO); b.stroke(); b.setLineDash([]);
      // layers on their way out
      A.fly.forEach(function(f){ var tt = (f.i + 0.5) * D, up1 = smooth(f.p / 0.52), y1 = (g.hi - tt) * g.k * up1; if(f.p < 0.52) slab(b, f.i * D, (f.i + 1) * D, GOLD, y1, { edge: '#6B4800', al: 0.93 }); else if(f.p < 0.78){ var q = smooth((f.p - 0.52) / 0.26), wd = hw(tt); slab(b, f.i * D, (f.i + 1) * D, GOLD, y1 + 3 * Math.sin(q * Math.PI), { wide: mix(1, Math.min(1, 6 / Math.max(6, wd)), q), sx: q * (px - x), al: 1 - 0.5 * q }); } if(f.p > 0.68 && f.p < 0.96){ b.fillStyle = 'rgba(120,200,224,.9)'; b.fillRect(px - pw * 0.22, yO, pw * 0.44, y0 + 4 - yO); } });
      if(cur < 0) return; var yS = g.Y(A.pos), wS = hw(A.pos), ax = x - g.wm - (g.nar ? 18 : 36); if(!full() || S.q && hush()) marks(b, ax, yO, yS, wS);
      txt(b, x - g.wm - (g.nar ? 30 : 52), yO - (g.nar ? 9 : 12), 'outlet', { s: g.nar ? 12 : 14, w: 900, al: 'left', fg: P.red, halo: P.w0 });
    }
    function marks(b, ax, yO, yS, wS){ // the way (or depth) in red at the left, the width in blue on the slice
      var g = G, F = g.F, u = g.unit || g.u, h = hush(), dim = u.l; b.setLineDash([3, 4]); b.strokeStyle = P.red; b.lineWidth = 1.8; b.beginPath(); b.moveTo(ax, yS); b.lineTo(g.cx - wS, yS); b.stroke(); b.setLineDash([]); if(pump()) arrow(b, ax, yS, ax, yO, RED, g.nar ? 3 : 4); else arrow(b, ax, yO, ax, yS, RED, g.nar ? 3 : 4); if(wS > 9) arrow(b, g.cx - wS + 2, yS, g.cx + wS - 2, yS, BLUE, g.nar ? 2.6 : 3.4, true);
      var box = [2, g.B[1], g.zw - 4, g.H - 4]; pill(b, ax, (yS + yO) / 2, h ? '?' : num(X.dist(F, tpos())) + ' ' + dim, RED, P.red, box); pill(b, g.cx, yS + (yS > g.bot - 40 ? -(g.nar ? 22 : 28) : g.nar ? 22 : 28), h ? '?' : num(X.wide(F, tpos())) + ' ' + dim + (g.nar ? '' : ' wide'), BLUE, P.blue, box);
    }
    function wave(b, x0, x1, y, amp){ var i; b.moveTo(x0, y); for(i = 0; i <= 40; i++){ var x = mix(x0, x1, i / 40); b.lineTo(x, y + amp * Math.sin(x * 0.045 + A.t * 1.5) + amp * 0.5 * Math.sin(x * 0.021 - A.t)); } }
    function gate(b){
      var g = G, F = g.F, D = X.top(F) / N, i, yW = g.Y(F.s + F.h), yT = g.Y(F.h), yB = g.bot, sx = g.sec, fx0 = sx + (g.nar ? 5 : 12), fx1 = g.zw - (g.nar ? 3 : 8), x = g.cx, amp = K.reduced() ? 0 : g.nar ? 1.4 : 2.2, dk = dark(), n = 40, L = [], R = [];
      function water(x0, x1){ b.beginPath(); wave(b, x0, x1, yW, amp); b.lineTo(x1, g.H); b.lineTo(x0, g.H); b.closePath(); } b.save(); b.beginPath(); b.rect(0, 0, g.zw, g.H); b.clip();
      // front view: the gate in the wall
      for(i = 0; i <= n; i++){ var t = F.h * (1 - Math.cos(Math.PI * i / n)) / 2, w = hw(t); L.push([x - w, g.Y(t)]); R.push([x + w, g.Y(t)]); } function outline(){ b.beginPath(); L.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); R.slice().reverse().forEach(function(p){ b.lineTo(p[0], p[1]); }); b.closePath(); }
      outline(); b.lineJoin = 'round'; b.lineWidth = g.nar ? 11 : 20; b.strokeStyle = '#33424C'; b.stroke(); b.lineWidth = g.nar ? 8 : 15; b.strokeStyle = '#8FA1AD'; b.stroke(); b.save(); outline(); b.clip(); b.fillStyle = grad(b, x - g.wm, 0, x + g.wm, 0, [[0, '#8395A1'], [0.3, '#C3CFD7'], [0.7, '#A3B3BE'], [1, '#6E808C']]); b.fillRect(x - g.wm - 5, yT - 5, 2 * g.wm + 10, yB - yT + 10);
      for(i = 0; i < N; i++){ var y1 = g.Y((i + 1) * D), hh = D * g.k; if(S.got[i]){ b.fillStyle = 'rgba(30,138,122,.62)'; b.fillRect(0, y1, g.zw, hh); } b.fillStyle = 'rgba(30,44,54,.28)'; b.fillRect(0, y1 - 0.8, g.zw, 1.6); } b.restore();
      // the water over it
      water(fx0 - 4, fx1 + 6); b.fillStyle = grad(b, 0, yW, 0, g.H, [[0, dk ? 'rgba(52,130,158,.42)' : 'rgba(92,178,206,.40)'], [1, dk ? 'rgba(10,50,74,.72)' : 'rgba(18,92,128,.62)']]); b.fill(); b.beginPath(); wave(b, fx0 - 4, fx1 + 6, yW, amp); b.strokeStyle = '#F2FBFF'; b.lineWidth = 3; b.stroke();
      for(i = 0; i < 4; i++){ var bx = fx0 + (fx1 - fx0) * (0.12 + 0.26 * i), k0 = (A.t * 0.09 + i * 0.29) % 1, by = mix(g.H, yW + 6, k0); b.strokeStyle = 'rgba(255,255,255,' + 0.55 * Math.sin(Math.PI * k0) + ')'; b.lineWidth = 1.6; b.beginPath(); b.arc(bx + 5 * Math.sin(A.t + i * 2), by, g.nar ? 2.4 : 4, 0, 7); b.stroke(); }
      // the strip
      var cur = hush() && S.q.p.type === 'compute' ? -1 : S.i, done = full() && !A.fly.length && !hush(), t0 = clamp(A.pos - D / 2, 0, F.h - D), al = S.got[cur] ? 0.55 : 1; if(cur >= 0 && !done){ var pl = 0; A.fly.forEach(function(f){ if(f.i === cur && f.p < 0.5) pl = Math.sin(f.p * TAU); }); b.save(); outline(); b.clip(); b.globalAlpha = al; b.fillStyle = grad(b, 0, g.Y(t0 + D), 0, g.Y(t0), [[0, '#FFE48A'], [1, pl > 0 ? '#FF9F1C' : '#EFAE17']]); b.fillRect(0, g.Y(t0 + D), g.zw, D * g.k); b.strokeStyle = '#6B4800'; b.lineWidth = 2; b.strokeRect(-9, g.Y(t0 + D), g.zw + 18, D * g.k); b.restore(); b.globalAlpha = 1; }
      outline(); b.lineWidth = 2; b.strokeStyle = '#22303A'; b.stroke();
      // side view: the lake at the left, the wall, and the push of the water at every depth
      b.fillStyle = P.paper; b.fillRect(0, 0, sx, g.H); b.fillStyle = grad(b, 0, 0, 0, yW, [[0, P.sky0], [1, P.sky1]]); b.fillRect(0, 0, sx, g.H); var wl = g.nar ? 11 : 26, wx = sx - wl, zm = F.s + F.h, len = wx - (g.nar ? 3 : 14); water(0, sx); b.fillStyle = grad(b, 0, yW, 0, g.H, [[0, dk ? '#2F7F9B' : '#7CC3DA'], [1, dk ? '#0F4057' : '#2B7E9F']]); b.fill(); b.beginPath(); wave(b, 0, sx, yW, amp); b.strokeStyle = '#fff'; b.lineWidth = 2.4; b.stroke();
      b.beginPath(); b.moveTo(wx, Math.max(0, yW - (g.nar ? 20 : 34))); b.lineTo(sx, Math.max(0, yW - (g.nar ? 20 : 34))); b.lineTo(sx, g.H); b.lineTo(wx, g.H); b.closePath(); b.fillStyle = grad(b, wx, 0, sx, 0, [[0, '#8C9694'], [0.4, '#D2D7D5'], [1, '#A3ACAA']]); b.fill(); b.strokeStyle = '#48535A'; b.lineWidth = 1.6; b.stroke(); b.fillStyle = grad(b, wx, 0, sx, 0, [[0, '#4E616E'], [0.4, '#A9BAC5'], [1, '#6A7D89']]); b.fillRect(wx, yT, wl * 0.72, yB - yT); b.strokeStyle = '#22303A'; b.strokeRect(wx, yT, wl * 0.72, yB - yT);
      var m = g.nar ? 7 : 9, beat = K.reduced() ? 0 : 1.5 + 1.5 * Math.sin(A.t * 3); for(i = 1; i <= m; i++){ var z = zm * i / m, yy = g.Y(zm - z), l = len * z / zm; if(Math.abs(yy - g.Y(A.pos)) < (g.nar ? 7 : 10) && cur >= 0 && !done) continue; arrow(b, wx - l - beat, yy, wx - 1 - beat, yy, dk ? '#C9EEFA' : '#0E445D', g.nar ? 2 : 2.6); }
      if(cur >= 0 && !done){ var zz = zm - A.pos, yS = g.Y(A.pos), l1 = len * zz / zm; arrow(b, wx - l1 - beat, yS, wx - 1 - beat, yS, '#C98A00', g.nar ? 4 : 6.5); b.setLineDash([3, 4]); b.strokeStyle = '#8A5A00'; b.lineWidth = 1.8; b.beginPath(); b.moveTo(sx, yS); b.lineTo(x - hw(A.pos), yS); b.stroke(); b.setLineDash([]); b.restore(); if(!full() || hush()) marks(b, fx0 + (g.nar ? 13 : 26), yW, yS, hw(A.pos)); } else b.restore();
      b.fillStyle = 'rgba(20,34,42,.75)'; b.fillRect(sx, S.q ? 0 : 0, g.nar ? 2 : 3, g.H); if(!g.nar){ txt(b, 12, g.H - 16, sx < 112 ? 'side view' : 'from the side', { s: 13, al: 'left', w: 800, fg: '#fff' }); txt(b, fx0 + 10, g.H - 16, sx < 112 ? 'front view' : 'from the lake', { s: 13, al: 'left', w: 800, fg: '#fff' }); } txt(b, g.zw - 10, yW - (g.nar ? 11 : 15), 'water level', { s: g.nar ? 12 : 14, w: 900, al: 'right', fg: dk ? '#fff' : '#12212C', halo: dk ? '#2A3940' : 'rgba(255,255,255,.7)' });
    }
    function paper(b){
      var g = G, F = g.F, D = X.top(F) / N, B = g.B, i, f = g.nar ? 12 : 13.5, P0 = pump(), h = hush(), c = coord(), u = g.u, uf = P0 ? u.w : u.f; b.save(); b.beginPath(); b.rect(B[0] + 6, B[1] + 6, B[2] - B[0] - 12, B[3] - B[1] - 12); b.clip();
      txt(b, B[0] + (g.nar ? 13 : 18), B[1] + (g.nar ? 20 : 26), h ? 'Your figure' : (P0 ? (g.nar ? 'Work per layer (' : 'Work for each layer (') : (g.nar ? 'Force per strip (' : 'Force on each strip (')) + uf + ')', { s: g.nar ? 12.5 : 15.5, w: 900, al: 'left' });
      b.strokeStyle = P.ink; b.lineWidth = 2; b.beginPath(); b.moveTo(g.px0, g.Y(g.hi) - 4); b.lineTo(g.px0, g.bot + 4); if(!h) b.lineTo(g.px1 + 6, g.bot + 4); b.stroke();
      if(h){ dims(b); b.restore(); return; }
      var xs = nice(g.max / (g.nar ? 1.5 : 3.2)), v; b.lineWidth = 1.2; for(v = 0; v <= g.max * 1.0001; v += xs){ var xx = g.Bx(v); if(v){ b.strokeStyle = P.grid; b.beginPath(); b.moveTo(xx, g.Y(X.top(F))); b.lineTo(xx, g.bot + 4); b.stroke(); } if(xx < g.B[2] - (g.nar ? 24 : 32)) txt(b, xx, g.bot + (g.nar ? 15 : 19), X.th(v), { s: f, w: 700 }); }
      // the ruler: heights of the tank, depths of the gate, or the letter of the problem
      var bot = c === 'bot', off = P0 ? F.h : F.s + F.h, st = nice(g.hi / (g.nar ? 4 : 5)); for(v = 0; v <= g.hi * 1.0001; v += st){ var tt = bot ? v : off - v; if(tt < -1e-9 || tt > g.hi + 1e-9) continue; if(!S.q && Math.abs(g.Y(tt) - g.Y(A.pos)) < 27) continue; b.strokeStyle = P.ink; b.lineWidth = 1.6; b.beginPath(); b.moveTo(g.px0 - 5, g.Y(tt)); b.lineTo(g.px0, g.Y(tt)); b.stroke(); txt(b, g.px0 - 8, g.Y(tt), num(v), { s: f, w: 700, al: 'right' }); } if(!(S.i === 0 && !S.q)) txt(b, g.px0 - 8, g.bot + (g.nar ? 15 : 19), (bot ? 'y' : 'z') + (g.nar ? '' : ' (' + u.l + ')'), { s: f, w: 800, al: 'right' });
      // the bars, each level with its slice
      function barAt(k, L, gold, al){ var y1 = g.Y((k + 1) * D) + 1.2, hh = Math.max(2, D * g.k - 2.4), w = g.Bx(L) - g.px0; if(w < 0.5) return; b.globalAlpha = al; b.fillStyle = gold ? grad(b, 0, y1, 0, y1 + hh, [[0, '#FFE07A'], [1, '#F0AC12']]) : grad(b, 0, y1, 0, y1 + hh, [[0, '#59BBA9'], [1, '#1E8A7A']]); rr(b, g.px0 + 1, y1, w, hh, Math.min(3, hh / 3)); b.fill(); b.lineWidth = 1.4; b.strokeStyle = gold ? '#6B4800' : '#0F5A4E'; b.stroke(); b.globalAlpha = 1; }
      for(i = 0; i < N; i++) if(S.got[i]) barAt(i, X.one(F, i, N), false, 1); A.fly.forEach(function(q){ var p = smooth(pump() ? (q.p - 0.72) / 0.28 : (q.p - 0.4) / 0.6); if(p > 0) barAt(q.i, X.one(F, q.i, N) * p, true, 1); });
      if(!S.q && !full() && !S.got[S.i] && !A.fly.some(function(q){ return q.i === S.i; })){ var y1 = g.Y((S.i + 1) * D) + 1.2; b.setLineDash([5, 4]); b.lineWidth = 2; b.strokeStyle = '#C98A00'; b.strokeRect(g.px0 + 1, y1, g.Bx(X.one(F, S.i, N)) - g.px0, Math.max(2, D * g.k - 2.4)); b.setLineDash([]); }
      if(A.curve > 0){ b.globalAlpha = A.curve; b.beginPath(); for(i = 0; i <= 60; i++){ var ti = X.top(F) * i / 60, r = X.wt(F) * X.size(F, ti) * X.dist(F, ti) * D; if(i) b.lineTo(g.Bx(r), g.Y(ti)); else b.moveTo(g.Bx(r), g.Y(ti)); } b.lineWidth = g.nar ? 3 : 4; b.strokeStyle = GRN; b.lineJoin = 'round'; b.stroke(); b.globalAlpha = 1; }
      var cnt = Object.keys(S.got).length; if(!S.q) A.tags.push([g.px0 - 21, g.Y(A.pos) - 21, 42, 42, 1]); pill(b, g.nar ? (B[0] + B[2]) / 2 : B[0] + 130, B[1] + (g.nar ? 43 : 55), (g.nar ? '' : cnt + ' of ' + N + ': ') + 'total ' + X.big(A.tot) + ' ' + uf, GRN, P.grn, [B[0] + 8, B[1] + 8, B[2] - 8, B[3]]); b.restore();
    }
    function dims(b){ // what the words of a problem give, as brackets level with the picture
      var g = G, F = g.F, u = g.u, L = [], x0 = g.px0 + (g.nar ? 14 : 34), st = g.nar ? 34 : 92; if(pump()){ L.push([0, F.h, num(F.h) + ' ' + u.l, g.nar ? '' : 'tank']); if(F.f < F.h) L.push([0, F.f, num(F.f) + ' ' + u.l, g.nar ? '' : 'water']); if(F.o) L.push([F.h, F.h + F.o, num(F.o) + ' ' + u.l, '']); } else { L.push([0, F.h, num(F.h) + ' ' + u.l, g.nar ? '' : F.kind === 'half' ? 'window' : 'gate']); if(F.s) L.push([F.h, F.h + F.s, num(F.s) + ' ' + u.l, '']); }
      b.setLineDash([3, 5]); b.strokeStyle = P.grid; b.lineWidth = 2; [0, F.h, g.hi].concat(pump() ? [F.f] : []).forEach(function(t){ b.beginPath(); b.moveTo(B0(), g.Y(t)); b.lineTo(g.px1, g.Y(t)); b.stroke(); }); b.setLineDash([]); function B0(){ return g.B[0] + 8; }
      L.forEach(function(q, i){ var x = x0 + i * st * (i > 1 && !g.nar ? 0.9 : 1); arrow(b, x, g.Y(q[0]), x, g.Y(q[1]), dark() ? '#C6D3DB' : '#33505F', g.nar ? 2 : 2.6, true); pill(b, x + (g.nar ? 4 : 6), (g.Y(q[0]) + g.Y(q[1])) / 2, q[2] + (q[3] ? ' ' + q[3] : ''), '#55656F', P.ink, [g.B[0] + 8, g.B[1] + 34, g.B[2] - 8, g.B[3] - 4]); });
      var lines = []; if(F.R) lines.push('radius ' + num(F.R) + ' ' + u.l); if(F.kind === 'trap') lines.push(num(F.W) + ' ' + u.l + ' wide at the top', num(F.B) + ' ' + u.l + ' wide at the bottom'); else if(F.W) lines.push(num(F.W) + ' ' + u.l + ' wide' + (F.kind === 'down' || F.kind === 'trough' ? ' at the top' : F.kind === 'up' ? ' at the bottom' : '')); if(F.L) lines.push(num(F.L) + ' ' + u.l + ' long'); lines.forEach(function(t, i){ txt(b, g.B[0] + (g.nar ? 13 : 18), g.B[1] + (g.nar ? 38 : 48) + i * (g.nar ? 15 : 19), g.nar ? t.replace(' at the ', ', ') : t, { s: g.nar ? 12 : 14, w: 800, al: 'left' }); });
    }
    function paint(){ if(!G) return; if(!bg) bg = drawBg(); var b = cx, g = G; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = []; if(!S.q) A.tags.push([g.px0 - 21, g.Y(A.pos) - 21, 42, 42, 1]); b.save(); if(A.fade < 1) b.globalAlpha = A.fade; if(pump()) tank(b); else gate(b); b.restore(); if(!S.q && !full()){ b.setLineDash([3, 5]); b.strokeStyle = '#C98A00'; b.lineWidth = 2; b.beginPath(); b.moveTo(g.cx + hw(A.pos) + g.dx, g.Y(A.pos)); b.lineTo(g.px0 - 18, g.Y(A.pos)); b.stroke(); b.setLineDash([]); } A.tags = A.tags.filter(function(t){ return !t[4]; }); paper(b); }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '', formed = '';
    function words(){
      var g = fig(); if(!S.q){ var line = full() ? X.after(g, N) : X.because(g, S.i, N), t = X.setup(g, coord()).tex; if(line !== said){ said = line; cause.say(line); say(line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1')); } if(t !== formed){ formed = t; form.innerHTML = window.CclTex.html('$' + (pump() ? 'W' : 'F') + ' = ' + t + '$', { wrap: true }); } }
      cv.setAttribute('aria-label', (pump() ? 'A tank cut open with a level layer of water, its way to the outlet' : 'A gate under water, from the side with arrows that grow with the depth and from the front with a level strip') + (S.q ? ', and the lengths the question gives.' : ', and paper with one bar for each slice, level with it. ' + said.replace(/\[\[\w+\|(.*?)\]\]/g, '$1'))); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-sf-slice', text: 'Drag up or down, then let go', side: window.innerWidth < 1000 ? 'above' : 'right', at: function(){ return [G.px0, G.Y(A.pos) - (window.innerWidth < 1000 ? 24 : 0)]; } }); // beside the knob it would be cut off on a phone
    var tour = K.tour({ key: 'ccl-sf', label: 'Show me how', steps: [{ id: 'slice', text: 'Drag the slice up or down and let go. Its bar drops onto the paper.', target: function(){ return W.knob; } }, { id: 'all', text: 'Add all ten slices and compare the sum with the integral.', target: function(){ return go1; } }, { id: 'ext', text: 'Move the outlet or the water level. The width stays, the distance changes.', target: function(){ return tap; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'sf-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var g = fig(), u = X.units(g), L = pump() ? 'W' : 'F', un = pump() ? u.w : u.f, r = ['bot', 'top'].map(function(c){ var e = X.setup(g, c); return '<tr><td>' + Q.rich('$' + e.v + '$') + (c === 'bot' ? ', up from the lowest point' : pump() ? ', down from the rim' : ', down from the water level') + '</td><td>' + Q.rich('$' + e.tex + '$') + '</td></tr>'; }).join(''); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This figure, measured both ways</h3><div class="sf-tb"><table><tbody>' + r + '</tbody></table></div><p>' + L + ' ≈ ' + X.big(X.total(g)) + ' ' + un + '. Ten slices give ' + X.big(X.sum(g, 10)) + ' ' + un + ', a hundred give ' + X.big(X.sum(g, 100)) + ' ' + un + '.</p>'; }
      ref.innerHTML = o + '<h3 class="ls-title-l">The recipe</h3><p>Cut so that one factor is the same on the whole slice. In both tabs that means level slices.</p><p><b>Pumping.</b> Work for one layer = weight density × area × thickness × way to the outlet.</p><p><b>A gate.</b> Force on one strip = weight density × depth × width × thickness.</p><p>Then add the slices. The limits say where the water or the gate is. An outlet or a water level that lies higher changes only the distance.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Gold is the slice, blue its width, red its way up or its depth. Each bar on the paper lies level with its slice. The green line shows how long the bars would be at every height.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Water weighs 9,800 newtons per cubic meter. It is lifted slowly and nothing is lost to friction. In a real tank the water sinks while you pump, but the total work is the same if each layer goes from its place to the outlet. The air presses on both sides of a gate, so it cancels. The slices are drawn thick, a tenth of the height, and a wide figure is drawn narrower than it is.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; S.got = {}; S.all = false; A.fly = []; S.i = 4 + q.seed % 3; fresh = true; G = null; W.hide(true); layout(true); words(); run(); },
      touched: function(){}, tried: function(){ return false; },
      done: function(){ S.got = {}; A.fly = []; S.all = true; A.wait = 0.3; A.curve = 0; words(); if(K.reduced()) change(); else run(); see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); if(on && S.mode === 'explore') S.was = { i: S.i, got: S.got }; S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on); [tabs.el, head.el, why, bar, tap].forEach(function(x){ x.hidden = on; }); below.hidden = !on;
      if(on) quiz.start(); else { S.q = null; S.all = false; A.fly = []; if(S.was){ S.i = S.was.i; S.got = S.was.got; } said = ''; fresh = true; G = null; W.hide(false); layout(true); change(); }
      refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'sf-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    function set(tab, id, ext, i, got){ if(S.mode !== 'explore') go('explore', true); cue.hide(false); S.tab = tab; S.id[tab] = id; S.ext[tab] = ext; S.i = i; S.got = {}; S.all = false; A.fly = []; for(var k = 0; k < got; k++) S.got[N - 1 - k] = 1; change(true); A.fade = 1; paint(); }
    window.__cclsf = { S: S, A: A, G: function(){ return G; }, quiz: quiz, problem: problem, set: set, busy: function(){ return !!raf; }, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.filter(function(t){ return !t[4]; }); },
      states: [].concat.apply([], ['pump', 'gate'].map(function(t){ return [].concat.apply([], X.CASES[t].map(function(k){ return [].concat.apply([], [0, X.EXTRA[t].step, X.EXTRA[t].max].map(function(e){ return [[t, k.id, e, 0, 0], [t, k.id, e, 5, 3], [t, k.id, e, 9, 0], [t, k.id, e, 4, 10]]; })); })); })) };
  });
})();
