/* Epsilon-Delta Lab (collegecalculus/tools/epsilon-delta-lab.html): docs/tools-v2-epsilon-delta-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the allowed error comes first, then you answer with a distance that keeps the curve inside it. A pump on a bench: the
   curve is a steel cable through a green glass channel (the outputs that are allowed), a flow meter on the left has the same green
   zone at the same height, and an orange gate runs on the rail below (the inputs you offer). One knob opens both doors of the gate.

   S is the state; A is what the picture shows now (error A.e, gate A.d, size of the view A.hx, A.hy). Everything drawn and every
   number on the picture reads A, so they agree in the middle of a change too. Model: CclMath.epsilonDeltaLab. Kit: LevlKit2 on the
   Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, X = M && M.epsilonDeltaLab;
  if(!T || !X || !Q) return;
  var SLUG = 'epsilon-delta-lab', num = X.num;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = { light: { w0: '#DDE8EC', w1: '#C4D5DC', seam: 'rgba(60,90,105,.13)', b0: '#D9A768', b1: '#B57D3E', edge: '#8A5A26', paper: '#FFFDF6', grid: '#D8E3E6', ink: '#12212C', frame0: '#5F7380', frame1: '#2C3C47', ch: 'rgba(54,170,92,.30)', rail: '#1E8446', tk: '#12212C', halo: '#D3E0E6' },
    dark: { w0: '#1D2C35', w1: '#121D24', seam: 'rgba(160,200,215,.08)', b0: '#7A5830', b1: '#553B1C', edge: '#38260F', paper: '#1A2830', grid: '#2B3D47', ink: '#EEF3F5', frame0: '#4F626E', frame1: '#1C2932', ch: 'rgba(76,200,118,.26)', rail: '#5CD38A', tk: '#E3ECEF', halo: '#17242C' } }, P;
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', id: 'pump', i: 0, d: 0, q: null }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null, last9 = false;
    function kase(){ return X.CASES.filter(function(k){ return k.id === S.id; })[0]; }
    function open0(id){ S.id = id; S.i = 0; S.d = kase().d0; }
    open0('pump');

    /* ---- the stage */
    var stage = el('div', 'ed-stage');
    var head = K.head({ purpose: 'The error is named first. You answer with a distance.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ed-scene', '<svg class="ed-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ed-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var cause = K.cause({ label: 'Does this gate keep the promise?' }), why = el('div', 'ed-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    var bar = el('div', 'ed-bar'); scene.appendChild(bar);
    var lab = el('label', 'ed-from', '<span class="tk2-sr">Choose a curve</span>'), sel = el('select', 'ed-sel'); sel.innerHTML = X.CASES.map(function(k){ return '<option value="' + k.id + '">' + k.label + '</option>'; }).join(''); lab.appendChild(sel); bar.appendChild(lab);
    sel.addEventListener('change', function(){ keep(); open0(sel.value); A.sway = 0; change(true); if(tab9()) cue.show(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'curve-' + sel.value }); });
    var ub = el('button', 'ed-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; var p = past.pop(); S.id = p.id; S.i = p.i; S.d = p.d; sel.value = S.id; change(); });
    var ask = el('button', 'ed-ask'); ask.type = 'button'; bar.appendChild(ask);
    ask.addEventListener('click', function(){ if(S.i >= X.LEVELS - 1) return; keep(); S.i++; S.d = Math.min(S.d, dmax()); tour.did('ask'); change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'less-error' }); });
    function keep(){ past.push({ id: S.id, i: S.i, d: S.d }); if(past.length > 80) past.shift(); }
    function tab9(){ return !S.q; }

    /* ---- what the state means */
    function c(){ return S.q ? S.q.p.c : kase().c; }
    function want(){ // where the picture is going
      var q = S.q; if(!q){ var k = kase(), D = X.demand(k, S.i); return { e: D.eps, d: S.d, hx: k.hx / D.z, hy: k.hy / D.z, gate: 1, chan: 1 }; }
      var p = q.p, e = p.eps == null ? p.showEps : p.eps, v = viewOf(p), show = q.show || q.done;
      return { e: e, d: q.d == null ? p.keyd : q.d, hx: v.hx, hy: v.hy, gate: show || p.letters ? 1 : 0, chan: p.eps == null && !show ? 0 : 1 };
    }
    function viewOf(p){ if(p.type !== 'fail') return X.view(p.c, p.eps); var g = Math.max(Math.abs(X.lim(p.c, -1) - p.c.L), Math.abs(X.lim(p.c, 1) - p.c.L)), m = Math.abs(p.c.m[0] / p.c.m[1]); return { hx: 1.6, hy: Math.max(1.6 * m + g, 1.35 * p.showEps, 1.3 * g) * 1.05 }; }
    function stepNow(){ return kase().step / X.demand(kase(), S.i).z; }
    function dmax(){ var k = kase(); return +(k.hx / X.demand(k, S.i).z * 0.92).toPrecision(6); }
    function judged(){ return !S.q || S.q.show || S.q.done; }
    function letters(){ return !!(S.q && S.q.p.letters && !S.q.done); }

    /* ---- the gate's knob */
    var W = K.handle(layer, { key: 'ccl-ed-gate', label: 'Gate: the distance delta on each side', value: S.d, min: 0.0001, step: 0.01, chip: false,
      at: function(v){ return G ? [Xp(c().a + v), G.rail] : [0, 0]; }, dir: function(){ return 0; },
      pick: function(x){ var st = stepNow(); return clamp(Math.round((x - Xp(c().a)) / G.kx / st) * st, st, dmax()); },
      keys: function(v, k, big){ var st = stepNow() * (big ? 10 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(v + st, stepNow(), dmax()); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(v - st, stepNow(), dmax()); if(k === 'Home') return stepNow(); if(k === 'End') return dmax(); return undefined; },
      valuetext: function(v){ return 'delta ' + num(v, 5) + (S.q ? '' : X.works(c(), want().e, v) ? ', the promise is kept' : ', the promise breaks'); },
      tag: function(v){ return 'δ = ' + num(v, X.places(v)); }, tagSide: function(){ return 'down'; }, bounds: function(){ return [4, 0, G ? G.W - 4 : 300, 999]; },
      onStart: function(){ keep(); }, onInput: function(v){ S.d = +v.toPrecision(8); A.d = S.d; first(); tour.did('gate'); words(); ub.disabled = false; run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && p.d === S.d && p.i === S.i && p.id === S.id) past.pop(); ub.disabled = !past.length; T.event('collegecalculus-tool-set', { tool: SLUG, what: 'gate' }); } });
    W.el.classList.add('ed-knob');
    // Each door can be taken anywhere along its height, not only by the knob.
    function doorAt(e){ if(S.q || !G) return 0; var r = scene.getBoundingClientRect(), k = r.width / G.W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, R = Math.abs(x - Xp(c().a + S.d)), Lf = Math.abs(x - Xp(c().a - S.d)); if(y < G.py0 - 4 || y > G.rail + 30 || Math.min(R, Lf) > (e.pointerType === 'mouse' ? 13 : 24)) return 0; return R <= Lf ? 1 : -1; }
    cv.addEventListener('pointerdown', function(e){ if(e.button) return; var w = doorAt(e), r = scene.getBoundingClientRect(); if(w > 0) W.grab(e); else if(w < 0) left(e, r.width / G.W, r); });
    cv.addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse') cv.style.cursor = doorAt(e) ? 'ew-resize' : ''; });
    function left(e, k, r){ keep(); e.preventDefault(); var st = stepNow(), id = e.pointerId; function mv(z){ if(z.pointerId !== id) return; var v = clamp(Math.round((Xp(c().a) - (z.clientX - r.left) / k) / G.kx / st) * st, st, dmax()); S.d = A.d = +v.toPrecision(8); W.value(S.d); first(); words(); run(); } function up(z){ if(z.pointerId !== id) return; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); ub.disabled = !past.length; } document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 330, 440) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 340 : 420) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 118 : 104)), ph ? 420 : 480, ph ? 560 : 700) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return; P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var n = w < 620, g = { W: w, H: h, nar: n }; g.tx = n ? 27 : 92; g.tw = n ? 26 : 40; g.px0 = n ? 92 : 186; g.px1 = w - (n ? 16 : 40); g.py0 = (S.q ? n ? 16 : 24 : n ? 66 : 74); g.py1 = h - (n ? 112 : 116); g.rail = g.py1 + (n ? 55 : 52); g.cx = (g.px0 + g.px1) / 2; g.cy = (g.py0 + g.py1) / 2; g.kx = 1; g.ky = 1; G = g; bg = null; if(fresh){ fresh = false; snap(); } scale(); W.place(); paint();
    }
    function scale(){ if(!G) return; G.kx = (G.px1 - G.px0) / 2 / A.hx; G.ky = (G.py1 - G.py0) / 2 / A.hy; }
    function Xp(x){ return G.cx + (x - c().a) * G.kx; }
    function Yp(y){ return G.cy - (y - c().L) * G.ky; }

    /* ================================================================ what moves */
    var A = { e: 1, d: 1, hx: 1, hy: 1, gate: 1, chan: 1, t: 0 }, raf = 0, last = 0, seen = true, fresh = true;
    function snap(){ var w = want(); ['e', 'd', 'hx', 'hy', 'gate', 'chan'].forEach(function(k){ A[k] = w[k]; }); }
    function change(jump){
      sel.value = S.id; W.value(S.d); W.hide(!!S.q); ub.disabled = !past.length; if(jump || K.reduced()){ snap(); scale(); } words(); W.place(); if(cue.active()) cue.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function run(){ if(!G) return; if(K.reduced()){ snap(); scale(); W.place(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function busy(){ var w = want(); return ['e', 'd', 'hx', 'hy'].some(function(k){ return Math.abs(A[k] / w[k] - 1) > 0.002; }) || Math.abs(A.gate - w.gate) > 0.01 || Math.abs(A.chan - w.chan) > 0.01; }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, w = want(), k = 1 - Math.exp(-dt * 5.5); last = t; A.t += dt; var e0 = A.e;
      // the error narrows first, then the picture moves closer
      A.e = near(A.e, w.e, k); var slow = Math.abs(Math.log(A.e / w.e)) > 0.25 ? 0 : 1 - Math.exp(-dt * 4); A.hx = near(A.hx, w.hx, slow); A.hy = near(A.hy, w.hy, slow); A.d = W.dragging() ? w.d : near(A.d, w.d, k); A.gate = lin(A.gate, w.gate, dt * 3); A.chan = lin(A.chan, w.chan, dt * 3);
      if(!S.q && A.e !== e0) words(); scale(); if(A.hx !== w.hx || A.d !== w.d) W.place(); else if(W._was !== G.kx){ W._was = G.kx; W.place(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function near(a, b, k){ if(Math.abs(a / b - 1) < 0.0015) return b; return Math.exp(mix(Math.log(a), Math.log(b), k)); }
    function lin(a, b, s0){ return Math.abs(a - b) <= s0 ? b : a + (b > a ? s0 : -s0); }

    /* ================================================================ the picture */
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, y0 = g.py1 + (g.nar ? 26 : 28); v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr);
      b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 1; i * 150 < g.W; i++){ b.beginPath(); b.moveTo(i * 150, 0); b.lineTo(i * 150, y0); b.stroke(); }
      b.fillStyle = grad(b, 0, y0, 0, g.H, [[0, P.b0], [1, P.b1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = P.edge; b.globalAlpha = 0.55; b.fillRect(0, y0, g.W, 3); b.globalAlpha = 0.16; b.strokeStyle = P.edge; for(i = 0; i < 7; i++){ var yy = y0 + 10 + i * 14; b.beginPath(); b.moveTo(0, yy); b.bezierCurveTo(g.W * 0.3, yy + 6 * Math.sin(i * 2), g.W * 0.6, yy - 7 * Math.cos(i), g.W, yy + 4); b.lineWidth = 1 + (i % 3); b.stroke(); } b.globalAlpha = 1;
      // the window
      b.save(); b.shadowColor = 'rgba(8,24,34,.38)'; b.shadowBlur = 16; b.shadowOffsetY = 6; rr(b, g.px0 - 8, g.py0 - 8, g.px1 - g.px0 + 16, g.py1 - g.py0 + 16, 12); b.fillStyle = grad(b, 0, g.py0, 0, g.py1, [[0, P.frame0], [1, P.frame1]]); b.fill(); b.restore(); rr(b, g.px0, g.py0, g.px1 - g.px0, g.py1 - g.py0, 5); b.fillStyle = P.paper; b.fill();
      [[g.px0 - 4, g.py0 - 4], [g.px1 + 4, g.py0 - 4], [g.px0 - 4, g.py1 + 4], [g.px1 + 4, g.py1 + 4]].forEach(function(p){ b.beginPath(); b.arc(p[0], p[1], 2, 0, 7); b.fillStyle = '#C7D3D9'; b.fill(); });
      // the rail
      b.fillStyle = 'rgba(20,10,0,.3)'; rr(b, g.px0 - 10, g.rail - 2, g.px1 - g.px0 + 20, 13, 6); b.fill(); rr(b, g.px0 - 10, g.rail - 6, g.px1 - g.px0 + 20, 12, 6); b.fillStyle = grad(b, 0, g.rail - 6, 0, g.rail + 6, [[0, '#F2F6F8'], [0.45, '#AEBCC5'], [1, '#657580']]); b.fill(); b.lineWidth = 1.4; b.strokeStyle = '#33424C'; b.stroke();
      return v;
    }
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function pill(b, x, y, t, fill, fg, line, al){ var fs = G.nar ? 13 : 15; b.font = '900 ' + fs + 'px ' + font; var w = b.measureText(t).width + 16, h = fs + 11; x = al === 'r' ? x - w / 2 : al === 'l' ? x + w / 2 : x; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(b, x - w / 2, y - h / 2, w, h, h / 2); b.fillStyle = fill; b.fill(); b.lineWidth = 2; b.strokeStyle = line; b.stroke(); txt(b, x, y + 0.5, t, { s: fs, w: 900, fg: fg }); return [x - w / 2, y - h / 2, w, h]; }
    function nice(r){ var p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function ticks(lo, hi, st){ var o = [], i = Math.ceil(lo / st - 1e-6); for(; i * st <= hi + st * 1e-6; i++) o.push(+(i * st).toPrecision(10)); return o; }
    function fmt(v, st){ return num(v, Math.max(0, Math.min(6, Math.ceil(-Math.log10(st) - 1e-9)))); }

    function segs(){ // the cable in pieces: [x0, x1, state]; state: '' outside the gate, ok, bad
      var k = c(), x0 = k.a - A.hx * 1.02, x1 = k.a + A.hx * 1.02, dom = k.k === 'root' ? 0 : k.k === 'recip' ? 1e-3 * k.a : -Infinity, o = [], on = judged() && A.gate > 0.5 && A.chan > 0.5; x0 = Math.max(x0, dom);
      function part(a, b){ if(b - a < 1e-12) return; if(!on){ o.push([a, b, '']); return; } var cut = [a, b]; [k.a - A.d, k.a + A.d].concat([].concat.apply([], X.bad(k, A.e, A.d))).forEach(function(z){ if(z > a + 1e-12 && z < b - 1e-12) cut.push(z); }); cut.sort(function(p, q){ return p - q; }); for(var i = 1; i < cut.length; i++){ if(cut[i] - cut[i - 1] < 1e-12) continue; var m = (cut[i] + cut[i - 1]) / 2; o.push([cut[i - 1], cut[i], Math.abs(m - k.a) > A.d ? '' : Math.abs(X.f(k, m) - k.L) < A.e ? 'ok' : 'bad']); } }
      part(x0, k.a); part(k.a, x1); return o;
    }
    function trace(b, x0, x1, shift){ var k = c(), n = Math.max(2, Math.ceil((x1 - x0) * G.kx / 3)), i; b.beginPath(); for(i = 0; i <= n; i++){ var x = mix(x0, x1, i / n), y; if(Math.abs(x - k.a) < 1e-12 * Math.max(1, Math.abs(k.a))) y = X.lim(k, x1 <= k.a + 1e-12 ? -1 : 1); else y = X.f(k, x); if(!isFinite(y)) continue; var py = clamp(Yp(y), -4000, 4000) + (shift || 0); if(i) b.lineTo(Xp(x), py); else b.moveTo(Xp(x), py); } }
    function cable(b){
      var g = G, S0 = segs(), w = g.nar ? 9 : 12; b.save(); rr(b, g.px0, g.py0, g.px1 - g.px0, g.py1 - g.py0, 5); b.clip(); b.lineCap = 'butt'; b.lineJoin = 'round';
      S0.forEach(function(q){ if(q[2]){ trace(b, q[0], q[1]); b.lineWidth = w + 13; b.strokeStyle = q[2] === 'ok' ? 'rgba(60,205,110,.32)' : 'rgba(240,50,40,.30)'; b.stroke(); } });
      S0.forEach(function(q){ trace(b, q[0], q[1], 2.5); b.lineWidth = w + 2; b.strokeStyle = 'rgba(10,25,35,.22)'; b.stroke(); });
      S0.forEach(function(q){ var K0 = q[2] === 'ok' ? ['#0F5A2E', '#35B463', '#B9F2CB'] : q[2] === 'bad' ? ['#7D0F0A', '#E23A2E', '#FFC9C2'] : ['#3A4A55', '#8FA1AC', '#E4ECF0']; trace(b, q[0], q[1]); b.lineWidth = w; b.strokeStyle = K0[0]; b.stroke(); b.lineWidth = w - 3.4; b.strokeStyle = K0[1]; b.stroke(); trace(b, q[0], q[1], -w * 0.17); b.lineWidth = w * 0.2; b.strokeStyle = K0[2]; b.stroke(); trace(b, q[0], q[1]); b.setLineDash([2, 7]); b.lineWidth = w - 3.4; b.strokeStyle = 'rgba(10,20,28,.28)'; b.stroke(); b.setLineDash([]); });
      // x = a itself: the definition never looks there
      var k = c(), yl = X.lim(k, -1), yr = X.lim(k, 1), r = g.nar ? 7 : 8.5; (Math.abs(yl - yr) < 1e-9 ? [[yl, 1]] : [[yl, 1], [yr, k.k === 'jump' ? 0 : 1]]).forEach(function(q){ b.beginPath(); b.arc(Xp(k.a), Yp(q[0]), r, 0, 7); b.fillStyle = q[1] ? '#fff' : '#3A4A55'; b.fill(); b.lineWidth = 2.6; b.strokeStyle = q[1] ? '#3A4A55' : '#fff'; b.stroke(); });
      b.restore(); return S0;
    }
    function rnd(i, j){ var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
    function sparks(b, S0){ // where the cable is out of the channel
      if(K.reduced()) return; b.save(); rr(b, G.px0, G.py0, G.px1 - G.px0, G.py1 - G.py0, 5); b.clip(); b.lineCap = 'round'; S0.forEach(function(q, j){ if(q[2] !== 'bad') return; var n = clamp(Math.round((q[1] - q[0]) * G.kx / 14), 3, 10); for(var i = 0; i < n; i++){ var ph = A.t * 1.5 + rnd(i, j), cyc = Math.floor(ph), u = ph - cyc, x = mix(q[0], q[1], rnd(i + cyc * 13, j + 3)), y = X.f(c(), x); if(!isFinite(y)) continue; var an = -Math.PI * rnd(cyc + i * 5, j + 9), v = 26 + 34 * rnd(i, cyc), px = Xp(x) + Math.cos(an) * v * u, py = Yp(y) + Math.sin(an) * v * u + 50 * u * u; b.globalAlpha = (1 - u) * A.gate; b.strokeStyle = u < 0.4 ? '#FFD84D' : '#FF7A2B'; b.lineWidth = 2.6; b.beginPath(); b.moveTo(px, py); b.lineTo(px - Math.cos(an) * 7 * (1 - u), py - (Math.sin(an) * v + 100 * u) * 0.12); b.stroke(); } }); b.restore();
    }
    function channel(b){
      if(A.chan < 0.01) return; var g = G, L = c().L, y0 = clamp(Yp(L + A.e), g.py0, g.py1), y1 = clamp(Yp(L - A.e), g.py0, g.py1), in0 = Yp(L + A.e) >= g.py0, in1 = Yp(L - A.e) <= g.py1; b.globalAlpha = A.chan; b.fillStyle = P.ch; b.fillRect(g.px0, y0, g.px1 - g.px0, y1 - y0); b.fillStyle = dark() ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.20)'; b.fillRect(g.px0, y0 + (y1 - y0) * 0.1, g.px1 - g.px0, (y1 - y0) * 0.13);
      [[y0, in0], [y1, in1]].forEach(function(q){ if(!q[1]) return; b.fillStyle = grad(b, 0, q[0] - 3.5, 0, q[0] + 3.5, [[0, '#8FE3AE'], [0.5, '#2F9E58'], [1, '#146232']]); b.fillRect(g.px0, q[0] - 3, g.px1 - g.px0, 6); }); b.globalAlpha = 1;
    }
    function meter(b, xr, bad){ // a flow meter: the height of the float is the output, on the scale of the graph
      var g = G, x = g.tx, w = g.tw, L = c().L, y0 = g.py0, y1 = g.py1, e0 = clamp(Yp(L + A.e), y0, y1), e1 = clamp(Yp(L - A.e), y0, y1), fy, y;
      // pump and pipe
      var py = g.py1 + (g.nar ? 58 : 62), R = g.nar ? 21 : 34; b.lineCap = 'round'; b.strokeStyle = '#22323C'; b.lineWidth = g.nar ? 13 : 18; b.beginPath(); b.moveTo(x, y1 + 4); b.lineTo(x, py - R * 0.5); b.stroke(); b.strokeStyle = '#5FB3D9'; b.lineWidth = g.nar ? 7 : 11; b.stroke();
      if(!K.reduced()){ b.fillStyle = '#E8F8FF'; for(var i = 0; i < 3; i++){ var u = (A.t * 1.1 + i / 3) % 1; b.beginPath(); b.arc(x + 2 * Math.sin(i * 3 + u * 6), mix(py - R * 0.6, y1, u), 2.2, 0, 7); b.fill(); } }
      if(!g.nar){ rr(b, x - 62, py - 18, 124, 48, 12); b.fillStyle = grad(b, 0, py - 18, 0, py + 30, [[0, '#4F6A7A'], [1, '#22333E']]); b.fill(); b.lineWidth = 2; b.strokeStyle = '#14212A'; b.stroke(); }
      b.beginPath(); b.arc(x, py + 2, R, 0, 7); b.fillStyle = grad(b, x - R, py - R, x + R, py + R, [[0, '#F7FAFB'], [1, '#B9C7CF']]); b.fill(); b.lineWidth = 2.6; b.strokeStyle = '#1B2A34'; b.stroke(); for(i = -4; i <= 4; i++){ var an = -Math.PI / 2 + i * 0.27; b.beginPath(); b.moveTo(x + Math.cos(an) * R * 0.78, py + 2 + Math.sin(an) * R * 0.78); b.lineTo(x + Math.cos(an) * R * 0.92, py + 2 + Math.sin(an) * R * 0.92); b.lineWidth = i ? 1.6 : 3; b.strokeStyle = i ? '#4A5C67' : '#B4470A'; b.stroke(); }
      an = -Math.PI / 2 + clamp((xr - c().a) / A.hx, -1, 1) * 1.08; b.beginPath(); b.moveTo(x - Math.cos(an) * R * 0.2, py + 2 - Math.sin(an) * R * 0.2); b.lineTo(x + Math.cos(an) * R * 0.7, py + 2 + Math.sin(an) * R * 0.7); b.lineWidth = g.nar ? 3.2 : 4.6; b.strokeStyle = '#D9620E'; b.stroke(); b.beginPath(); b.arc(x, py + 2, R * 0.16, 0, 7); b.fillStyle = '#1B2A34'; b.fill();
      // glass
      b.save(); rr(b, x - w / 2, y0 - 6, w, y1 - y0 + 12, w * 0.34); b.fillStyle = dark() ? '#20333E' : '#EAF5F9'; b.fill(); b.clip(); y = X.f(c(), xr); if(!isFinite(y)) y = X.lim(c(), 1); fy = clamp(Yp(y), y0 + 4, y1 - 4); if(A.gate < 0.5 && S.q) fy = Yp(L); if(S.q && S.q.p.type === 'fail' && !judged()) fy = clamp(Yp(X.lim(c(), 1)), y0 + 4, y1 - 4);
      b.fillStyle = grad(b, x - w / 2, 0, x + w / 2, 0, [[0, '#3E93BD'], [0.35, '#8FD2EE'], [1, '#2F7CA3']]); b.fillRect(x - w / 2, fy, w, y1 + 12 - fy); if(A.chan > 0.01){ b.globalAlpha = 0.5 * A.chan; b.fillStyle = '#35B463'; b.fillRect(x - w / 2, e0, w, e1 - e0); b.globalAlpha = A.chan; b.fillStyle = '#146232'; b.fillRect(x - w / 2, e0 - 1.5, w, 3); b.fillRect(x - w / 2, e1 - 1.5, w, 3); b.globalAlpha = 1; }
      if(!K.reduced()){ b.fillStyle = 'rgba(255,255,255,.7)'; for(i = 0; i < 6; i++){ u = (A.t * 0.45 + i / 6) % 1; var by = mix(y1 + 8, y0, u); if(by > fy + 9){ b.beginPath(); b.arc(x + (rnd(i, 2) - 0.5) * w * 0.55 + 2 * Math.sin(A.t * 4 + i), by, 1.6 + 1.6 * rnd(i, 4), 0, 7); b.fill(); } } } b.restore();
      rr(b, x - w * 0.42, fy - (g.nar ? 7 : 9), w * 0.84, g.nar ? 14 : 18, 5); b.fillStyle = bad ? '#E23A2E' : '#F2B21B'; b.fill(); b.lineWidth = 2; b.strokeStyle = bad ? '#6E0E08' : '#6B4800'; b.stroke(); b.fillStyle = 'rgba(255,255,255,.55)'; b.fillRect(x - w * 0.3, fy - (g.nar ? 4 : 6), w * 0.6, 3);
      rr(b, x - w / 2, y0 - 6, w, y1 - y0 + 12, w * 0.34); b.lineWidth = 2.6; b.strokeStyle = '#33505E'; b.stroke(); b.globalAlpha = 0.5; b.fillStyle = '#fff'; rr(b, x - w * 0.34, y0, w * 0.13, y1 - y0, 3); b.fill(); b.globalAlpha = 1; [y0 - 8, y1 + 4].forEach(function(z){ rr(b, x - w * 0.62, z - 4, w * 1.24, 11, 4); b.fillStyle = grad(b, 0, z - 4, 0, z + 7, [[0, '#8CA0AC'], [1, '#33444F']]); b.fill(); }); return fy;
    }
    function door(b, x, al){ var g = G; if(x < g.px0 - 12 || x > g.px1 + 12) return; b.globalAlpha = al; var w = g.nar ? 7 : 10; b.fillStyle = 'rgba(20,10,0,.28)'; b.fillRect(x - w / 2 + 3, g.py0, w, g.rail - g.py0); b.fillStyle = grad(b, x - w / 2, 0, x + w / 2, 0, [[0, '#FFB566'], [0.45, '#EE7B1A'], [1, '#A34A06']]); b.fillRect(x - w / 2, g.py0 - 3, w, g.rail - g.py0 + 3); b.lineWidth = 1.2; b.strokeStyle = '#7A3703'; b.strokeRect(x - w / 2, g.py0 - 3, w, g.rail - g.py0 + 3); rr(b, x - 15, g.rail - 10, 30, 15, 5); b.fillStyle = '#EE7B1A'; b.fill(); b.stroke(); [-8, 8].forEach(function(o){ b.beginPath(); b.arc(x + o, g.rail + 6, 4.6, 0, 7); b.fillStyle = '#2A3740'; b.fill(); b.beginPath(); b.arc(x + o, g.rail + 6, 1.6, 0, 7); b.fillStyle = '#D5DFE4'; b.fill(); }); b.globalAlpha = 1; }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var b = cx, g = G, k = c(), q = S.q, a0 = Xp(k.a), x1 = Xp(k.a - A.d), x2 = Xp(k.a + A.d), i, big = g.nar ? 13 : 15; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = [];
      // graph paper with its numbers
      var sx = nice(2 * A.hx / (g.nar ? 4 : 8)), sy = nice(2 * A.hy / (g.nar ? 5 : 7)), tx = ticks(k.a - A.hx, k.a + A.hx, sx), ty = ticks(k.L - A.hy, k.L + A.hy, sy); b.save(); rr(b, g.px0, g.py0, g.px1 - g.px0, g.py1 - g.py0, 5); b.clip(); b.lineWidth = 1.3; b.strokeStyle = P.grid; b.beginPath(); tx.forEach(function(x){ b.moveTo(Xp(x), g.py0); b.lineTo(Xp(x), g.py1); }); ty.forEach(function(y){ b.moveTo(g.px0, Yp(y)); b.lineTo(g.px1, Yp(y)); }); b.stroke(); b.restore();
      channel(b);
      if(A.gate > 0.01){ b.globalAlpha = A.gate; b.fillStyle = 'rgba(245,140,40,.16)'; var c0 = clamp(x1, g.px0, g.px1), c1 = clamp(x2, g.px0, g.px1); b.fillRect(c0, g.py0, c1 - c0, g.py1 - g.py0); b.globalAlpha = 1; }
      b.setLineDash([3, 6]); b.lineWidth = 2; b.strokeStyle = P.rail; b.beginPath(); b.moveTo(g.px0, g.cy); b.lineTo(g.px1, g.cy); b.stroke(); b.strokeStyle = '#C25A0A'; b.beginPath(); b.moveTo(a0, g.py0); b.lineTo(a0, g.rail - 8); b.stroke(); b.setLineDash([]);
      if(q && q.p.marks){ q.p.marks.forEach(function(x){ var y = Yp(X.f(k, x)); b.setLineDash([7, 5]); b.lineWidth = 2.4; b.strokeStyle = P.ink; b.beginPath(); b.moveTo(Xp(x), y); b.lineTo(Xp(x), g.py1 + 4); b.stroke(); b.setLineDash([]); }); }
      var S0 = cable(b); if(judged()) sparks(b, S0);
      if(q && q.p.marks) q.p.marks.forEach(function(x){ b.beginPath(); b.arc(Xp(x), Yp(X.f(k, x)), 7, 0, 7); b.fillStyle = '#5B2A86'; b.fill(); b.lineWidth = 2.4; b.strokeStyle = '#fff'; b.stroke(); });
      // a bead runs along the cable inside the gate; the meter and the dial follow it
      var sw = K.reduced() ? 0.62 : Math.sin(A.t * 1.25), xr = k.a + (A.gate > 0.5 ? A.d : 0) * 0.985 * sw, yr = X.f(k, xr), show = A.gate > 0.5 && isFinite(yr) && Math.abs(xr - k.a) * g.kx > 1.5 && judged(), bad = show && Math.abs(yr - k.L) >= A.e * (1 - 1e-9) && A.chan > 0.5;
      if(!judged()){ xr = k.a; bad = false; } var fy = meter(b, xr, bad);
      if(A.gate > 0.01){ door(b, x1, A.gate); door(b, x2, A.gate); }
      if(show){ var bx = clamp(Xp(xr), g.px0, g.px1), by = Yp(yr); if(by > g.py0 && by < g.py1){ b.setLineDash([2, 5]); b.lineWidth = 2; b.strokeStyle = bad ? '#D5281C' : P.ink; b.globalAlpha = 0.75; b.beginPath(); b.moveTo(g.tx + g.tw / 2 + 4, fy); b.lineTo(bx, by); b.lineTo(bx, g.rail - 7); b.stroke(); b.setLineDash([]); b.globalAlpha = 1; b.beginPath(); b.arc(bx, by, g.nar ? 8 : 10, 0, 7); b.fillStyle = bad ? '#E23A2E' : '#F2B21B'; b.fill(); b.lineWidth = 2.4; b.strokeStyle = bad ? '#6E0E08' : '#6B4800'; b.stroke(); b.beginPath(); b.arc(bx - 3, by - 3, 2.6, 0, 7); b.fillStyle = 'rgba(255,255,255,.85)'; b.fill(); } }
      // numbers: L in green, a in orange, the rest quiet
      ty.forEach(function(y){ var v = Yp(y); if(Math.abs(v - g.cy) < 19 || v < g.py0 + 6 || v > g.py1 - 4) return; txt(b, g.px0 - 13, v, fmt(y, sy), { al: 'right', s: g.nar ? 12 : 14, w: 700, fg: P.tk, halo: P.halo }); });
      tx.forEach(function(x){ var v = Xp(x); if(Math.abs(v - a0) < (g.nar ? 24 : 30) || v < g.px0 + 8 || v > g.px1 - 8 || (q && q.p.marks && q.p.marks.some(function(m){ return Math.abs(Xp(m) - v) < 46; }))) return; txt(b, v, g.py1 + 18, fmt(x, sx), { s: g.nar ? 12 : 14, w: 700, fg: P.tk, halo: P.halo }); });
      A.tags.push(pill(b, g.px0 - 9, g.cy, num(k.L, 4), '#1E7A41', '#fff', '#fff', 'r'), pill(b, a0, g.py1 + 18, num(k.a, 4), '#B4470A', '#fff', '#fff'));
      if(q && q.p.marks) q.p.marks.forEach(function(x){ A.tags.push(pill(b, Xp(x), g.py1 + 18, num(x, 2), '#5B2A86', '#fff', '#fff')); });
      // the demand, on the channel
      if(A.chan > 0.5){ var et = letters() ? 'ε' : 'ε = ' + num(A.e, X.places(A.e)), xe = g.px1 - (g.nar ? 10 : 16), y0 = Yp(k.L + A.e), hh = g.cy - y0; b.strokeStyle = P.rail; b.lineWidth = 3; b.beginPath(); b.moveTo(xe, y0); b.lineTo(xe, g.cy); b.moveTo(xe - 5, y0 + 6); b.lineTo(xe, y0 + 1); b.lineTo(xe + 5, y0 + 6); b.moveTo(xe - 5, g.cy - 6); b.lineTo(xe, g.cy - 1); b.lineTo(xe + 5, g.cy - 6); b.stroke(); A.tags.push(pill(b, xe - 9, hh > 34 ? mix(y0, g.cy, 0.5) : y0 - 18, et, P.paper, P.rail, P.rail, 'r')); }
      else if(q && q.p.type === 'fail') A.tags.push(pill(b, g.px1 - 10, g.cy - 20, 'claim: ' + num(k.L), P.paper, P.rail, P.rail, 'r'));
      // the gate's distance, the same on both sides
      if(A.gate > 0.5){ var ry = g.rail + 24, w0 = a0 - x1; if(w0 > 40 && x1 > g.px0 - 6){ b.strokeStyle = '#fff'; b.lineWidth = 2.6; b.beginPath(); b.moveTo(x1 + 3, ry); b.lineTo(a0 - 3, ry); b.moveTo(x1 + 10, ry - 5); b.lineTo(x1 + 3, ry); b.lineTo(x1 + 10, ry + 5); b.moveTo(a0 - 10, ry - 5); b.lineTo(a0 - 3, ry); b.lineTo(a0 - 10, ry + 5); b.stroke(); txt(b, (x1 + a0) / 2, ry, 'δ', { s: big + 4, w: 900, fg: '#fff', halo: '#7A4A1C' }); }
        if(q) A.tags.push(pill(b, x2, g.rail + 26, letters() ? 'δ' : q.over ? 'δ = ' + num(q.over) + ' →' : 'δ = ' + num(A.d, q.p.type === 'graph' ? 2 : X.places(A.d)), '#fff', '#8A3A05', '#C25A0A')); }
      if(!(A.gate > 0.5 && x2 > g.px1 - 66)) txt(b, g.px1 + (g.nar ? 2 : 14), g.rail + (g.nar ? 26 : 24), 'x', { s: big + 2, w: 900, fg: '#fff', halo: '#7A4A1C', al: 'right' }); txt(b, g.nar ? g.px0 - 8 : g.px0 - 13, g.py0 - (g.nar ? 1 : 2), 'f(x)', { s: big, w: 900, fg: P.tk, halo: P.halo, al: 'right' });
    }

    /* ---- words */
    var said = ''; function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var q = S.q, w = want(), k = c(); if(!q){
        var e = Math.abs(A.e / w.e - 1) > 1e-9 ? +A.e.toPrecision(3) : w.e, ok = X.works(k, e, S.d), end = S.i >= X.LEVELS - 1, line = ok && end ? 'Nine demands, and each one has an answer. A limit means that this never stops.' : X.because(k, e, S.d, stepNow()); cause.say(line); said = line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1');
        ask.textContent = end ? (window.innerWidth < 600 ? 'It never ends' : 'You can go on forever') : window.innerWidth < 600 ? 'Less error' : 'Ask for less error'; ask.disabled = end; ask.classList.toggle('is-go', ok && !end); scene.classList.toggle('is-ok', ok); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; say(said); }
      cv.setAttribute('aria-label', 'Graph of f of x = ' + X.say(k) + ' near x = ' + num(k.a) + '. The claimed limit is ' + num(k.L) + '. ' + (w.chan && !letters() ? 'The green channel allows outputs from ' + num(k.L - w.e, 5) + ' to ' + num(k.L + w.e, 5) + '. ' : '') + (q && q.p.marks ? 'The curve leaves the channel at x = ' + num(q.p.marks[0]) + ' and x = ' + num(q.p.marks[1]) + '. ' : '') + (q ? '' : said)); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-ed-gate', text: 'Drag the gate until no red is left', side: 'above', at: function(){ return [Xp(k0()), low() ? G.py0 + 110 : G.rail - 16]; } });
    function low(){ return window.innerHeight <= 540 && window.innerWidth < 1000; } // a phone on its side: point at a part of the door that is on the first screen
    function k0(){ return c().a + S.d; }
    var tour = K.tour({ key: 'ccl-ed', label: 'Show me how', steps: [
      { id: 'gate', text: 'Green is what is allowed. Drag the gate until the cable between the two doors is green all the way.', target: function(){ return W.knob; } },
      { id: 'ask', text: 'Now ask for less error. The channel gets thinner, and you have to answer again.', target: function(){ return ask; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ed-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var o = '', k = c(), w = want(), R = X.reach(k, w.e), n = function(v){ return !isFinite(v) ? 'no end' : v ? num(v, 5) : 'none'; };
      if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This demand</h3>' + T.dataTable(['Allowed error ε', 'Works on the left up to', 'Works on the right up to', 'Largest δ'], [[num(w.e, 5), n(R.l), n(R.r), R.max ? num(R.max, 5) : 'no δ works']], 'The curve is f(x) = ' + X.say(k) + ', and the claimed limit at x = ' + num(k.a) + ' is ' + num(k.L) + '.');
      ref.innerHTML = o + '<h3 class="ls-title-l">The definition</h3><p>' + Q.rich('$\\lim_{x \\to a} f(x) = L$ means: for every $\\varepsilon > 0$ there is a $\\delta > 0$ such that $0 < |x - a| < \\delta$ gives $|f(x) - L| < \\varepsilon$.') + '</p><p>The order matters. ε is named first, by someone else. You answer with δ, and δ may depend on ε. If one single ε has no answer, L is not the limit.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Green shows the outputs that are allowed, from L − ε to L + ε. The flow meter on the left has the same green zone at the same height. Orange shows the inputs you offer, from a − δ to a + δ. Both doors move together, because δ is one number.</p><p>The cable between the doors is green where the promise holds and red where it breaks. The small ring at x = a is never tested. The definition says 0 &lt; |x − a|, so the value at a, or a missing value, changes nothing.</p><p>After three demands the picture moves in 10 times closer, and after six 100 times. If the gate would be wider than the picture, it is set to the edge.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>A picture is not a proof. You answer a few demands here, and a proof answers all of them at once, with a δ written in terms of ε. The gate moves in small steps, so it can stop just short of the largest δ. The pump is a story for the numbers: real pumps do not follow curves such as x² exactly.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; q.d = null; fresh = true; G = null; layout(true); change(true); A.gate = want().gate; run(); },
      touched: function(q){ q.d = null; q.over = 0; change(); },
      tried: function(q, v){ var p = q.p; if(/graph|algebra/.test(p.type) && v.v > 0){ q.d = Math.min(v.v, viewOf(p).hx * 0.96); q.over = v.v > q.d ? v.v : 0; A.d = Math.min(A.d, q.d); q.show = true; change(); see(); return true; } return false; },
      done: function(q){ q.over = 0; q.d = q.p.keyd; q.show = true; change(); see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    function go(m, user){
      var on = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on); [head.el, why, bar].forEach(function(x){ x.hidden = on; }); below.hidden = !on;
      if(on) quiz.start(); else { S.q = null; fresh = true; G = null; layout(true); change(true); }
      refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' });
    s.add('about', el('div', 'ed-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); layout(true); change(true); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty) quiz.type(ty[1]); quiz.set(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); if(cue.active()) cue.place(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ quiz.place(); layout(); words(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); if(cue.active()) cue.place(); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks (scripts/tools-v2/ccl-tools-sweep.mjs), never by the page
    function problem(seed, t){ quiz.type(t || ''); if(S.mode !== 'quiz') go('quiz', true); quiz.next(seed); }
    function set(id, i, d){ if(S.mode !== 'explore') go('explore', true); open0(id); S.i = i || 0; S.d = d == null ? Math.min(kase().d0, dmax()) : d; change(true); }
    window.CclCheck = { S: S, A: A, G: function(){ return G; }, busy: busy, quiz: quiz, problem: problem, set: set, Xp: Xp, types: X.TYPES.map(function(t){ return t.value; }),
      states: [].concat.apply([], X.CASES.map(function(k){ return [0, 1, 2, 3, 5, 8].reduce(function(o, i){ return o.concat([0.12, 0.45, 0.92].map(function(f){ return [k.id, i, +(k.hx / X.demand(k, i).z * f).toPrecision(3)]; })); }, []); })), tags: function(){ return A.tags.filter(Boolean); } };
  });
})();
