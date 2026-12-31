/* Mixing Tank Lab (collegecalculus/tools/mixing-tank-lab.html): docs/tools-v2-mixing-tank-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the amount changes at rate in minus rate out, and only the rate out depends on what is in the tank. A stirred glass tank:
   one cube is one kilogram of salt, so you can see the amount; the color of the water is the concentration; the plate on each pipe
   multiplies flow by concentration; two gauges compare salt in with salt out; beside it the amount is drawn as time passes. You drag
   the salt at the start; on release time runs. Three quiet taps change the flows and the strength of the inflow.

   S is the state (S.tank, S.t the clock); A is what the picture shows now, and every level, color and number on it reads A. Colors: green
   salt in, orange salt out, violet the amount. Model: CclMath.mixingTankLab. Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, X = M && M.mixingTankLab;
  if(!T || !X || !Q) return;
  var SLUG = 'mixing-tank-lab', num = X.num, TAU = 2 * Math.PI, KG = { m: 'kg', v: 'L', sub: 'salt' }, SECS = 10;
  var GRN = '#1E8446', ORG = '#C2570C', VIO = '#5B3FA8';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function copy(o){ var z = {}, i; for(i in o) z[i] = o[i]; return z; }
  var C = { light: { w0: '#DDE8EC', w1: '#C4D5DC', seam: 'rgba(60,90,105,.13)', f0: '#B9A58C', f1: '#96816A', edge: '#6D5B47', paper: '#FFFDF6', grid: '#D8E3E6', ink: '#12212C', amt: VIO, plate: '#FFFFFF', g: '#176B38', o: '#A8480A', ghost: 'rgba(91,63,168,.34)' },
    dark: { w0: '#1D2C35', w1: '#121D24', seam: 'rgba(160,200,215,.08)', f0: '#4A4035', f1: '#332B23', edge: '#1F1A14', paper: '#1A2830', grid: '#2B3D47', ink: '#EEF3F5', amt: '#BBA2FF', plate: '#1A2830', g: '#7FE0A4', o: '#FFB077', ghost: 'rgba(187,162,255,.36)' } }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function rgb(a, al){ return 'rgba(' + a.map(Math.round).join() + ',' + (al == null ? 1 : al) + ')'; }
  function niceUp(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p, L = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10], i; for(i = 0; i < L.length; i++) if(m <= L[i] + 1e-9) return +(L[i] * p).toPrecision(6); return 10 * p; }
  function nice(r){ var p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', id: 'brine', tank: copy(X.CASES[0].S), t: 0, play: false, q: null, ghosts: [] }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;
    function U(){ return S.q ? S.q.p.U : KG; }
    function hush(){ return !!S.q && !S.q.done; }
    function bare(){ return !!S.q && !!S.q.p.bare; }
    function T1(){ return X.span(S.tank); }

    /* ---- the stage */
    var stage = el('div', 'mt-stage'), head = K.head({ purpose: 'What comes in is steady. What leaves depends on what is inside.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'mt-scene', '<svg class="mt-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="mt-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var taps = el('div', 'mt-taps'); taps.setAttribute('role', 'group'); taps.setAttribute('aria-label', 'The two flows');
    var form = el('div', 'mt-form'), cause = K.cause({ label: 'What happens to the salt' }), why = el('div', 'mt-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, taps, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }

    /* ---- controls */
    var bar = el('div', 'mt-bar'); scene.appendChild(bar);
    var lab = el('label', 'mt-from', '<span class="tk2-sr">Choose a tank</span>'), sel = el('select', 'mt-sel'); lab.appendChild(sel); bar.appendChild(lab);
    function options(){ sel.innerHTML = X.CASES.map(function(q){ return '<option value="' + q.id + '">' + q.label + '</option>'; }).join('') + (S.id === 'own' ? '<option value="own">Your own tank</option>' : ''); sel.value = S.id; }
    sel.addEventListener('change', function(){ if(sel.value === 'own') return; keep(); S.id = sel.value; S.tank = copy(X.CASES.filter(function(q){ return q.id === S.id; })[0].S); S.ghosts = []; restart(true); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'tank-' + S.id }); });
    var ub = el('button', 'mt-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; var p = past.pop(); S.id = p.id; S.tank = copy(p.tank); S.ghosts = p.ghosts; restart(true); });
    var go1 = el('button', 'mt-run'); go1.type = 'button'; bar.appendChild(go1);
    go1.addEventListener('click', function(){ first(); tour.did('run'); if(S.play){ S.play = false; change(); } else { if(S.t >= T1() - 1e-9){ S.t = 0; A.m = 0; from(); } S.play = true; change(); } T.event('collegecalculus-tool-set', { tool: SLUG, what: S.play ? 'run' : 'pause' }); });
    var TB = {}; [['ri', 'Flow in', 'mt-in'], ['c', 'Salt in the inflow', 'mt-in'], ['ro', 'Flow out', 'mt-out']].forEach(function(q){
      var w = el('div', 'mt-tap ' + q[2], '<span class="mt-n">' + q[1] + '</span>'), dn = el('button', 'mt-st', '−'), v = el('span', 'mt-v'), up = el('button', 'mt-st', '+'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', q[1]); dn.type = up.type = 'button'; dn.setAttribute('aria-label', 'Less: ' + q[1]); up.setAttribute('aria-label', 'More: ' + q[1]); v.setAttribute('aria-live', 'polite'); [dn, v, up].forEach(function(x){ w.appendChild(x); }); taps.appendChild(w); TB[q[0]] = { dn: dn, up: up, v: v };
      [[dn, -1], [up, 1]].forEach(function(z){ z[0].addEventListener('click', function(){ var R = X.STEPS[q[0]], n = +clamp(S.tank[q[0]] + z[1] * R[2], R[0], R[1]).toFixed(4); if(n === S.tank[q[0]]) return; keep(); S.tank[q[0]] = n; S.id = 'own'; S.ghosts = []; tour.did('taps'); restart(true); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'tap-' + q[0] }); }); });
    });
    function keep(){ past.push({ id: S.id, tank: copy(S.tank), ghosts: S.ghosts.slice() }); if(past.length > 80) past.shift(); }
    function first(){ cue.hide(true); }
    function ghost(){ if(S.t > 0.08 * T1() && !S.ghosts.some(function(g){ return Math.abs(g.A0 - S.tank.A0) < 0.5; })) S.ghosts.push({ A0: S.tank.A0, t: S.t }); if(S.ghosts.length > 6) S.ghosts.shift(); }
    function restart(run1){ from(); S.t = 0; S.play = !!run1; first(); change(); }

    /* ---- the knobs: the salt at the start on the axis, and the clock on its rail */
    var W = K.handle(layer, { key: 'ccl-mt-start', label: 'Salt in the tank at the start', value: 10, min: 0, max: X.AMAX, step: 1, chip: false,
      at: function(v){ return G && !S.q ? [G.px0, G.Y(v)] : null; }, dir: function(){ return 90; }, pick: function(x, y){ return clamp(Math.round(G.Yi(y)), 0, X.AMAX); },
      keys: function(v, k, big){ var d = big ? 10 : 1; if(k === 'ArrowUp' || k === 'ArrowRight') return clamp(v + d, 0, X.AMAX); if(k === 'ArrowDown' || k === 'ArrowLeft') return clamp(v - d, 0, X.AMAX); if(k === 'Home') return 0; if(k === 'End') return X.AMAX; return undefined; },
      valuetext: function(v){ return v + ' kg at the start'; }, tag: function(v){ return 'Start: ' + v + ' kg'; }, tagSide: function(v){ return G && G.Y(v) - G.py0 < 40 ? 'down' : 'up'; }, bounds: function(){ return [G ? G.px0 - 30 : 0, 0, G ? G.W - 4 : 300, 999]; },
      onStart: function(){ keep(); ghost(); from(); S.play = false; S.t = 0; }, onInput: function(v){ S.tank.A0 = v; if(S.id !== 'own' && v !== X.CASES.filter(function(q){ return q.id === S.id; })[0].S.A0) {} first(); tour.did('start'); A.m = 1; S.t = 0; words(); H.value(0); buttons(); run(); },
      onEnd: function(){ var p = past[past.length - 1]; if(p && p.tank.A0 === S.tank.A0) past.pop(); S.play = true; change(); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'start' }); } });
    W.el.classList.add('mt-knob');
    var H = K.handle(layer, { key: 'ccl-mt-time', quiet: true, label: 'Time in minutes', value: 0, min: 0, step: 1, at: function(v){ return G && !S.q ? [G.Xt(v), G.rail] : null; }, dir: function(){ return 0; }, pick: function(x){ return clamp(G.Ti(x), 0, T1()); },
      keys: function(v, k, big){ var d = T1() / (big ? 10 : 100); if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(v + d, 0, T1()); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(v - d, 0, T1()); if(k === 'Home') return 0; if(k === 'End') return T1(); return undefined; },
      valuetext: function(v){ return num(v, 0) + ' minutes, ' + num(X.amt(S.tank, v), 1) + ' kg of salt'; }, tag: function(){ return ''; }, onStart: function(){ S.play = false; first(); }, onInput: function(v){ S.play = false; S.t = v; A.m = 1; words(); buttons(); run(); }, onEnd: function(){ T.event('collegecalculus-tool-set', { tool: SLUG, what: 'time' }); } });
    H.el.classList.add('mt-time');

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 350, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 470 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 96 : 190)), ph ? 580 : 500, ph ? 620 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var n = w < 640, q = !!S.q, g = { W: w, H: h, nar: n }, top = q ? 14 : n ? 60 : 68, zb = n ? top + (q ? 236 : 288) : h, zw = n ? w : Math.round(clamp(w * 0.52, 350, 740)); g.fs = n ? 12.5 : zw < 520 ? 13 : 15; g.top = top; g.zb = zb; g.zw = zw;
      // the tank and its pipes
      g.pt = n ? 11 : 15; g.iy = top + g.pt / 2 + 4; g.x0 = n ? 14 : Math.round(zw * 0.06); g.x1 = Math.round(n ? w * 0.44 : zw * 0.485); g.y0 = g.iy + (n ? 34 : 46); g.y1 = zb - (n ? 58 : 96); g.ry = Math.round((g.x1 - g.x0) * (n ? 0.055 : 0.06)); g.cx = (g.x0 + g.x1) / 2; g.floor = n ? zb - 26 : zb - 56; g.nx = g.x1 - (g.x1 - g.x0) * 0.17; g.r0 = g.x1 + (n ? 12 : 26); g.r1 = zw - (n ? 8 : 14); g.oy = g.y1 - g.pt; g.ox = Math.min(g.r1 - 14, g.r0 + (n ? 150 : 170)); g.ph = g.fs * 2.75 + 6;
      // the paper with the amount
      g.B = n ? [6, zb + 6, w - 6, h - 6] : [zw + 4, q ? 14 : 68, w - 14, h - 14]; g.px0 = g.B[0] + (n ? 46 : 62); g.px1 = g.B[2] - (n ? 24 : 28); g.py0 = g.B[1] + (n ? 34 : 48); g.py1 = g.B[3] - (q ? (n ? 40 : 48) : n ? 66 : 72); g.rail = g.py1 + (n ? 45 : 47);
      G = g; bg = null; scales(); if(fresh){ fresh = false; A.m = 1; read(); grains(count(), true); } W.place(); H.place(); if(cue.active()) cue.place(); paint();
    }
    function scales(){
      var g = G, Z = S.tank, u = U(), cMax = Math.max(Z.c, Z.A0 / Z.V0), e = X.end(Z), top = 0, i, TT = T1(); if(!g) return; g.T = TT; for(i = 0; i <= 20; i++) top = Math.max(top, X.amt(Z, TT * i / 20)); g.ym = S.q ? niceUp(Math.max(top, S.q.p.target || 0) * 1.12) : Math.max(top, X.steady(Z) || 0) > 100 ? 150 : 110; if(!S.q && g.ym === 150 && top > 146) g.ym = niceUp(top * 1.08);
      g.Xt = function(t){ return g.px0 + (g.px1 - g.px0) * t / TT; }; g.Ti = function(x){ return (x - g.px0) / (g.px1 - g.px0) * TT; }; g.Y = function(a){ return g.py1 - (g.py1 - g.py0) * a / g.ym; }; g.Yi = function(y){ return (g.py1 - y) / (g.py1 - g.py0) * g.ym; };
      g.mm = niceUp(S.q ? Math.max(X.inn(Z), Z.ro * cMax) : Math.max(X.inn(Z), Z.ro * Math.max(Z.c, X.AMAX / Z.V0))); g.cc = S.q ? cMax : 0.12; g.u = S.q ? Math.max(niceUp(Math.max(top, 1e-9) / 90), 1e-6) : 1; g.why = e.why; g.unit = u;
    }

    /* ================================================================ what moves */
    var A = { m: 1, V: 1000, a: 10, c: 0.05, co: 0.01, ri: 20, ro: 20, t: 0, stir: 0, flow: 0, ai: 0, ao: 0, tags: [] }, F = null, raf = 0, last = 0, seen = true, fresh = true, GR = [], gid = 0;
    function target(){ var Z = S.tank, t = Math.min(S.t, T1()); return { V: X.vol(Z, t), a: X.amt(Z, t), c: Z.c, co: X.conc(Z, t), ri: Z.ri, ro: Z.ro }; }
    function from(){ F = { V: A.V, a: A.a, c: A.c, co: A.co, ri: A.ri, ro: A.ro }; A.m = 0; }
    function read(){ var w = target(), k = A.m >= 1 || !F ? 1 : smooth(A.m); Object.keys(w).forEach(function(i){ A[i] = k >= 1 ? w[i] : mix(F[i], w[i], k); }); }
    function over(){ return G && !!G.why && S.t >= G.T - 1e-9; } // full or empty
    function flowing(){ return !hush() && !over() && (S.play || S.t >= T1() - 1e-9 && !S.hold); }
    function count(){ return Math.round(A.a / G.u); }
    // cubes of salt: one for each kilogram (in a problem, for each round number of grams)
    function grain(st){ var i = ++gid, h = function(k){ var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; return { th: h(1) * TAU, w: 0.9 + 0.7 * h(2), r: 0.18 + 0.78 * Math.sqrt(h(3)), v: h(4), z: 0.85 + 0.4 * h(5), rot: h(6) * 3, st: st, p: 0, j: h(7) - 0.5 }; }
    function inside(){ return GR.filter(function(q){ return q.st === 'tank' || q.st === 'new' || q.st === 'in'; }); }
    function grains(n, now){ var L = inside(), d = n - L.length, i; if(now){ GR = GR.filter(function(q){ return q.st === 'tank' || q.st === 'in' || q.st === 'new'; }); GR.forEach(function(q){ q.st = 'tank'; q.p = 1; }); d = n - GR.length; } for(i = 0; i < d; i++) GR.push(grain(now ? 'tank' : 'new')); if(d < 0){ if(now) GR.splice(n); else L.slice(d).forEach(function(q){ q.st = 'gone'; q.p = 0; }); } }
    function orbit(q){ var a = q.th + A.stir * q.w, ys = level(), h = G.y1 - ys - 20, x = Math.cos(a), z = Math.sin(a); return [G.cx + (G.x1 - G.x0 - 22) / 2 * q.r * x, clamp(ys + 10 + Math.max(0, h) * clamp(q.v + 0.05 * Math.sin(A.stir * 1.7 + q.th * 3), 0, 1) + z * G.ry * q.r * 0.8, ys + 5, G.y1 - 6 + G.ry * 0.5), z]; }
    function level(){ return G.y1 - (G.y1 - G.y0 - 8) * clamp(A.V / S.tank.cap, 0, 1); }
    function change(){
      options(); W.value(S.tank.A0); W.hide(!!S.q); if(G) scales(); H.value(S.t); H.hide(!!S.q); ub.disabled = !past.length; if(K.reduced()){ A.m = 1; if(S.play){ S.t = stopT(); S.play = false; } read(); if(G) grains(count(), true); H.value(S.t); } buttons(); words(); W.place(); H.place(); if(cue.active()) cue.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function stopT(){ return S.q && S.q.p.tt ? Math.min(S.q.p.tt, T1()) : S.q && S.q.p.t ? Math.min(S.q.p.t, T1()) : T1(); }
    function buttons(){
      var e = S.t >= T1() - 1e-9; go1.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (S.play ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3l15 9-15 9z') + '" fill="currentColor"/></svg>' + (S.play ? 'Pause' : e ? 'Run it again' : 'Let time run');
      var V = { ri: num(S.tank.ri) + ' L/min', c: num(S.tank.c) + ' kg/L', ro: num(S.tank.ro) + ' L/min' }; if(!S.q) Object.keys(TB).forEach(function(k){ TB[k].v.textContent = V[k]; TB[k].dn.disabled = S.tank[k] <= X.STEPS[k][0]; TB[k].up.disabled = S.tank[k] >= X.STEPS[k][1]; });
    }
    function run(){ if(!G) return; if(K.reduced()){ A.m = 1; read(); grains(count(), true); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, sp = G.T / (S.q ? 7 : SECS), fl = flowing(), was = A.m; last = t; if(A.m < 1) A.m = Math.min(1, A.m + d / 0.5);
      if(S.play && A.m >= 1){ S.t = Math.min(stopT(), S.t + d * sp); if(S.t >= stopT() - 1e-9){ S.play = false; S.hold = stopT() < T1() - 1e-9; if(S.hold) A.held = true; buttons(); words(); } H.value(S.t); words(true); }
      read(); var frozen = !S.play && !fl && A.m >= 1 && !W.dragging() && S.t > 0 && !over() && !hush(); A.flow = fl && A.m >= 1 ? Math.min(1, A.flow + d * 5) : Math.max(0, A.flow - d * 5); if(!frozen) A.stir += d; A.still = frozen;
      // cubes that come and go at the two rates; the rest is set right against the amount
      if(fl && A.m >= 1){ A.ai += X.inn(S.tank) * sp * d / G.u; A.ao += A.ro * A.co * sp * d / G.u; while(A.ai >= 1){ A.ai--; GR.push(grain('in')); } while(A.ao >= 1){ A.ao--; var L = GR.filter(function(q){ return q.st === 'tank'; }); if(L.length){ var o = L[(gid * 7 + L.length * 3) % L.length]; o.at = orbit(o); o.st = 'out'; o.p = 0; } } if(Math.abs(inside().length - count()) > 1) grains(count()); }
      else if(inside().length !== count()) grains(count());
      if(!frozen) GR = GR.filter(function(q){ if(q.st === 'in' || q.st === 'out') q.p += d / (q.st === 'in' ? 0.9 : 1.1); else if(q.st === 'new' || q.st === 'gone') q.p += d / 0.3; if(q.p >= 1){ if(q.st === 'out' || q.st === 'gone') return false; q.st = 'tank'; } return true; });
      paint(); if(was < 1) W.place(); var rest = hush() ? false : frozen && A.flow === 0; if(!rest && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the picture */
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, y0 = g.floor, yb = g.nar ? g.zb : g.H; v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr);
      b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 0; i * 34 < y0; i++){ b.beginPath(); b.moveTo(0, i * 34); b.lineTo(g.W, i * 34); b.stroke(); for(var j = i % 2 ? 0 : 42; j < g.W; j += 84){ b.beginPath(); b.moveTo(j, i * 34); b.lineTo(j, Math.min(y0, i * 34 + 34)); b.stroke(); } } // tiles
      b.fillStyle = grad(b, 0, y0, 0, yb, [[0, P.f0], [1, P.f1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = P.edge; b.globalAlpha = 0.55; b.fillRect(0, y0, g.W, 3); b.globalAlpha = 1;
      // drain in the floor
      var dx = g.ox, dy = y0 + (yb - y0) * 0.45; b.fillStyle = 'rgba(0,0,0,.28)'; b.beginPath(); b.ellipse(dx, dy, g.nar ? 21 : 34, g.nar ? 6 : 10, 0, 0, 7); b.fill(); b.strokeStyle = '#5B6872'; b.lineWidth = 2.4; b.stroke(); b.lineWidth = 1.6; for(i = -2; i <= 2; i++){ b.beginPath(); b.moveTo(dx + i * (g.nar ? 7 : 11), dy - (g.nar ? 4 : 7)); b.lineTo(dx + i * (g.nar ? 7 : 11), dy + (g.nar ? 4 : 7)); b.stroke(); } g.dy = dy;
      // the stand of the tank
      var sx = g.x0 + 8, sw = g.x1 - g.x0 - 16, sy = g.y1 + g.ry - 2, sh = Math.max(20, (g.nar ? g.zb - 5 : y0 + 26) - sy); b.fillStyle = 'rgba(20,14,6,.25)'; b.beginPath(); b.ellipse(g.cx, sy + sh, sw * 0.56, g.nar ? 5 : 10, 0, 0, 7); b.fill(); rr(b, sx, sy, sw, sh, 7); b.fillStyle = grad(b, sx, 0, sx + sw, 0, [[0, '#5B6B77'], [0.25, '#A9B8C2'], [0.6, '#7E8F9B'], [1, '#43525D']]); b.fill(); b.strokeStyle = '#2C3942'; b.lineWidth = 1.6; b.stroke(); g.st = [sx, sy, sw, sh];
      // the paper
      var B = g.B; b.save(); b.shadowColor = 'rgba(8,24,34,.36)'; b.shadowBlur = 16; b.shadowOffsetY = 6; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 12); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#5F7380'], [1, '#2C3C47']]); b.fill(); b.restore(); rr(b, B[0] + 6, B[1] + 6, B[2] - B[0] - 12, B[3] - B[1] - 12, 6); b.fillStyle = P.paper; b.fill(); return v;
    }
    function brine(co){ var k = Math.pow(clamp(co / G.cc, 0, 1), 0.75), a = [186, 224, 240], c = [22, 104, 132]; return a.map(function(v, i){ return mix(v, c[i], k); }); }
    function lighter(c, k){ return c.map(function(v){ return mix(v, 255, k); }); }
    function deeper(c, k){ return c.map(function(v){ return v * (1 - k); }); }
    function pipe(b, pts, co, shift){
      var w = G.pt, c = brine(co), i, L = function(){ b.beginPath(); pts.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); }; b.lineJoin = 'round'; b.lineCap = 'butt'; L(); b.strokeStyle = '#4C5E6A'; b.lineWidth = w + 5; b.stroke(); L(); b.strokeStyle = '#E9F1F4'; b.lineWidth = w + 1.6; b.stroke(); L(); b.strokeStyle = rgb(c); b.lineWidth = w - 1.4; b.stroke();
      if(A.flow > 0.01 || A.still){ L(); b.setLineDash([w * 0.9, w * 1.5]); b.lineDashOffset = -shift; b.strokeStyle = rgb(lighter(c, 0.55), 0.75 * (A.still ? 1 : A.flow)); b.lineWidth = w * 0.28; b.lineCap = 'round'; b.stroke(); b.setLineDash([]); b.lineCap = 'butt'; } b.save(); b.translate(0, -w * 0.28); L(); b.strokeStyle = 'rgba(255,255,255,.5)'; b.lineWidth = 1.8; b.stroke(); b.restore();
    }
    function flange(b, x, y, up){ var w = G.pt + 13, h = G.nar ? 6 : 8; b.fillStyle = up ? grad(b, x - w / 2, 0, x + w / 2, 0, [[0, '#5D6E79'], [0.4, '#D5DFE5'], [1, '#4C5B66']]) : grad(b, 0, y - w / 2, 0, y + w / 2, [[0, '#8697A2'], [0.35, '#E2E9ED'], [1, '#4C5B66']]); if(up) rr(b, x - w / 2, y - h / 2, w, h, 2); else rr(b, x - h / 2, y - w / 2, h, w, 2); b.fill(); b.strokeStyle = '#2F3E48'; b.lineWidth = 1.2; b.stroke(); }
    function stream(b, x, y0, y1, w, co, al){ if(al <= 0.01 || y1 - y0 < 2) return; var c = brine(co), n = 10, i, e = []; for(i = 0; i <= n; i++){ var y = mix(y0, y1, i / n), k = 1 - 0.28 * i / n; e.push([w / 2 * k + 0.8 * Math.sin(y * 0.16 - A.stir * 17), y]); } b.globalAlpha = al; b.beginPath(); e.forEach(function(q, j){ if(j) b.lineTo(x - q[0], q[1]); else b.moveTo(x - q[0], q[1]); }); e.slice().reverse().forEach(function(q){ b.lineTo(x + q[0], q[1]); }); b.closePath(); b.fillStyle = grad(b, x - w / 2, 0, x + w / 2, 0, [[0, rgb(deeper(c, 0.18))], [0.35, rgb(lighter(c, 0.5))], [1, rgb(deeper(c, 0.1))]]); b.fill(); b.globalAlpha = 1; }
    function cube(b, x, y, r, rot, al){ b.globalAlpha = al; b.save(); b.translate(x, y); b.rotate(rot); b.fillStyle = '#fff'; b.strokeStyle = 'rgba(16,52,68,.85)'; b.lineWidth = 1; b.beginPath(); b.rect(-r, -r, 2 * r, 2 * r); b.fill(); b.stroke(); b.fillStyle = 'rgba(120,160,180,.55)'; b.fillRect(-r, r * 0.25, 2 * r, r * 0.75); b.restore(); b.globalAlpha = 1; }
    function plate(b, x, y, L, col, al){ // one or two lines on a card, left edge x, top y; returns its box
      var fs = G.fs, w = 0, h = L.length * fs * 1.32 + 9; b.font = '900 ' + fs + 'px ' + font; L.forEach(function(q){ w = Math.max(w, b.measureText(q[0]).width); }); w += 18; if(al === 'r') x -= w; if(al === 'c') x -= w / 2; x = clamp(x, 4, G.W - w - 4); b.fillStyle = 'rgba(8,24,34,.18)'; rr(b, x + 1, y + 3, w, h, 9); b.fill(); rr(b, x, y, w, h, 9); b.fillStyle = P.plate; b.fill(); b.lineWidth = 2; b.strokeStyle = col; b.stroke(); L.forEach(function(q, i){ txt(b, x + w / 2, y + 4.5 + fs * 1.32 * (i + 0.5), q[0], { s: fs, w: 900, fg: q[1] || P.ink }); }); A.tags.push([x, y, w, h]); return [x, y, w, h];
    }
    function cn(v){ return num(+(+v).toPrecision(3), 5); }
    function tank(b){
      var g = G, ys = level(), w = g.x1 - g.x0, rx = w / 2, c = brine(A.co), i, wet = A.V > 0.002 * S.tank.cap, u = g.unit, sh = -A.stir * 34, p, list, sw = function(r){ return clamp(g.pt * (0.42 + 0.5 * Math.sqrt(r / (S.q ? Math.max(S.tank.ri, S.tank.ro) : 40))), 3, g.pt - 1); };
      // back of the glass
      b.beginPath(); b.ellipse(g.cx, g.y0, rx, g.ry, 0, Math.PI, TAU); b.lineTo(g.x1, g.y1); b.ellipse(g.cx, g.y1, rx, g.ry, 0, 0, Math.PI); b.lineTo(g.x0, g.y0); b.closePath(); b.fillStyle = 'rgba(240,250,255,.42)'; b.fill();
      if(wet){ b.beginPath(); b.moveTo(g.x0, ys); b.lineTo(g.x0, g.y1); b.ellipse(g.cx, g.y1, rx, g.ry, 0, Math.PI, 0, true); b.lineTo(g.x1, ys); b.ellipse(g.cx, ys, rx, g.ry, 0, 0, Math.PI); b.closePath(); b.fillStyle = grad(b, g.x0, 0, g.x1, 0, [[0, rgb(deeper(c, 0.2), 0.95)], [0.3, rgb(lighter(c, 0.14), 0.93)], [0.72, rgb(c, 0.93)], [1, rgb(deeper(c, 0.26), 0.95)]]); b.fill();
        b.beginPath(); b.ellipse(g.cx, ys, rx - 1, g.ry, 0, 0, TAU); b.fillStyle = rgb(lighter(c, 0.38)); b.fill(); b.strokeStyle = 'rgba(255,255,255,.7)'; b.lineWidth = 1.4; b.stroke();
        for(i = 0; i < 2; i++){ var rp = (A.stir * 0.45 + i / 2) % 1; b.beginPath(); b.ellipse(g.cx, ys, rx * (0.2 + 0.66 * rp), g.ry * (0.2 + 0.66 * rp), 0, 0, TAU); b.strokeStyle = 'rgba(255,255,255,' + 0.42 * (1 - rp) + ')'; b.stroke(); } }
      // cubes behind the shaft, the paddle, cubes in front
      list = GR.map(function(q){ var o = q.st === 'out' ? q.at : orbit(q), al = q.st === 'new' ? q.p : q.st === 'gone' ? 1 - q.p : 1, x = o[0], y = o[1], z = o[2], e = q.p; if(q.st === 'in'){ var f = clamp(e / 0.4, 0, 1), yn = g.iy + g.pt; if(e < 0.4){ x = g.nx + q.j * 5; y = mix(yn, ys, f * f); z = 1; } else { f = smooth((e - 0.4) / 0.6); x = mix(g.nx + q.j * 5, x, f); y = mix(ys, y, f); } } else if(q.st === 'out'){ if(e < 0.42){ f = smooth(e / 0.42); x = mix(x, g.x1 - 4, f); y = mix(y, g.oy, f); } else if(e < 0.78){ x = mix(g.x1 - 4, g.ox, (e - 0.42) / 0.36); y = g.oy + q.j * 3; z = 1; } else { f = (e - 0.78) / 0.22; x = g.ox + q.j * 5; y = mix(g.oy, g.dy, f * f); al = 1 - 0.6 * f; z = 1; } } return { x: x, y: y, z: z, al: al, r: (g.nar ? 2.3 : 3.5) * q.z * (1 + 0.14 * z), rot: q.rot + A.stir * q.w * 1.3, out: q.st === 'out' && e >= 0.42 }; });
      list.forEach(function(q){ if(q.z < 0 && !q.out) cube(b, q.x, q.y, q.r, q.rot, q.al * 0.78); });
      var my = g.y0 - (g.nar ? 15 : 22), yb = g.y1 - (g.nar ? 13 : 22), a = A.stir * 4.4, bl = rx * 0.42; b.fillStyle = grad(b, g.cx - 4, 0, g.cx + 4, 0, [[0, '#6B7C87'], [0.4, '#E8EEF1'], [1, '#566570']]); b.fillRect(g.cx - (g.nar ? 2 : 3), my, g.nar ? 4 : 6, yb - my);
      [0, Math.PI / 2].forEach(function(o){ var cs = Math.cos(a + o), ht = g.nar ? 7 : 11; b.beginPath(); b.moveTo(g.cx - bl * cs, yb - ht + 3 * Math.sin(a + o)); b.lineTo(g.cx + bl * cs, yb - ht - 3 * Math.sin(a + o)); b.lineTo(g.cx + bl * cs, yb + ht * 0.5 - 3 * Math.sin(a + o)); b.lineTo(g.cx - bl * cs, yb + ht * 0.5 + 3 * Math.sin(a + o)); b.closePath(); b.fillStyle = o ? 'rgba(178,192,201,.92)' : 'rgba(210,220,226,.95)'; b.fill(); b.strokeStyle = '#46555F'; b.lineWidth = 1.2; b.stroke(); });
      stream(b, g.nx, g.iy + g.pt * 0.9, Math.max(ys, g.iy + g.pt), sw(A.ri), A.c, A.still ? 1 : A.flow); if(A.flow > 0 || A.still){ b.strokeStyle = 'rgba(255,255,255,' + 0.8 * (A.still ? 1 : A.flow) + ')'; b.lineWidth = 1.6; [0, 0.5].forEach(function(o){ var k = (A.stir * 1.8 + o) % 1; b.beginPath(); b.ellipse(g.nx, ys, 5 + 15 * k, 1.8 + 4 * k, 0, 0, TAU); b.globalAlpha = 1 - k; b.stroke(); b.globalAlpha = 1; }); }
      list.forEach(function(q){ if(q.z >= 0 && !q.out) cube(b, q.x, q.y, q.r, q.rot, q.al); });
      // the front of the glass, its rim, and a scale for the water
      b.fillStyle = grad(b, g.x0, 0, g.x1, 0, [[0, 'rgba(255,255,255,.5)'], [0.07, 'rgba(255,255,255,.08)'], [0.16, 'rgba(255,255,255,.34)'], [0.22, 'rgba(255,255,255,0)'], [0.9, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.34)']]); b.fillRect(g.x0, g.y0, w, g.y1 - g.y0); b.strokeStyle = '#5F7885'; b.lineWidth = 2.4; b.beginPath(); b.moveTo(g.x0, g.y0); b.lineTo(g.x0, g.y1); b.ellipse(g.cx, g.y1, rx, g.ry, 0, Math.PI, 0, true); b.lineTo(g.x1, g.y0); b.stroke(); b.beginPath(); b.ellipse(g.cx, g.y0, rx, g.ry, 0, 0, TAU); b.lineWidth = 3; b.strokeStyle = '#7F97A3'; b.stroke(); b.lineWidth = 1; b.strokeStyle = 'rgba(255,255,255,.8)'; b.stroke();
      if(!bare()){ var cap = S.tank.cap, st = nice(cap / 3.4), f1 = g.nar ? 11 : 12.5; for(i = st; i <= cap * 1.0001; i += st){ var yy = g.y1 - (g.y1 - g.y0 - 8) * i / cap; b.strokeStyle = 'rgba(18,33,44,.75)'; b.lineWidth = 2; b.beginPath(); b.moveTo(g.x0 + 2, yy); b.lineTo(g.x0 + (g.nar ? 9 : 14), yy); b.stroke(); if(yy > g.y0 + g.ry + 8) txt(b, g.x0 + (g.nar ? 12 : 18), yy, X.th(i) + (i <= st * 1.001 ? ' ' + u.v : ''), { s: f1, w: 800, al: 'left', fg: '#12212C', halo: 'rgba(255,255,255,.75)' }); } }
      // the motor on its beam
      var mw = g.nar ? 26 : 40, mh = g.nar ? 15 : 22; b.fillStyle = grad(b, 0, g.y0 - 7, 0, g.y0 + 1, [[0, '#C7D2D9'], [1, '#6A7A85']]); rr(b, g.x0 - 4, g.y0 - 6, w * 0.66, g.nar ? 6 : 8, 3); b.fill(); b.strokeStyle = '#36454F'; b.lineWidth = 1.2; b.stroke(); rr(b, g.cx - mw / 2, my - mh * 0.5, mw, mh, 5); b.fillStyle = grad(b, g.cx - mw / 2, 0, g.cx + mw / 2, 0, [[0, '#30566F'], [0.4, '#6FA0BE'], [1, '#274659']]); b.fill(); b.strokeStyle = '#17303F'; b.stroke(); for(i = 1; i < 4; i++){ b.beginPath(); b.moveTo(g.cx - mw / 2 + mw * i / 4, my - mh * 0.34); b.lineTo(g.cx - mw / 2 + mw * i / 4, my + mh * 0.3); b.strokeStyle = 'rgba(10,30,42,.5)'; b.stroke(); }
      // pipes
      pipe(b, [[g.nar ? g.W + 10 : g.B[0], g.iy], [g.nx, g.iy], [g.nx, g.iy + g.pt * 1.2]], A.c, A.stir * 40); flange(b, g.nx, g.iy + g.pt * 1.2, true); flange(b, g.r0 + 4, g.iy);
      pipe(b, [[g.x1 - 1, g.oy], [g.ox, g.oy], [g.ox, g.oy + g.pt * 1.1]], A.co, A.stir * 40); flange(b, g.x1 + 3, g.oy); flange(b, g.ox, g.oy + g.pt * 1.1, true); list.forEach(function(q){ if(q.out) cube(b, q.x, q.y, q.r * 0.9, q.rot, q.al); }); stream(b, g.ox, g.oy + g.pt * 1.4, g.dy, sw(A.ro), A.co, wet || A.flow > 0 ? (A.still ? 1 : A.flow) : 0); list.forEach(function(q){ if(q.out && q.y > g.oy + g.pt) cube(b, q.x, q.y, q.r * 0.9, q.rot, q.al); });
      // plates
      var IN, OUT, m = u.m, pr = m + '/min', p1 = S.q && S.q.p, aT = num(A.a, A.a < 10 && S.q ? 2 : 1) + ' ' + m; if(hush()){ if(!bare()){ IN = [[num(S.tank.ri) + ' ' + u.v + '/min']].concat(S.tank.c || p1.hide === 'in' ? [[(p1.type === 'steady' && p1.hide === 'in' ? '?' : num(S.tank.c, 3)) + ' ' + m + '/' + u.v]] : [['pure water']]); OUT = [[num(S.tank.ro) + ' ' + u.v + '/min']]; } }
      else if(bare()){ IN = [['Salt in'.replace('Salt', u.sub.charAt(0).toUpperCase() + u.sub.slice(1))], [num(A.ri * A.c, 2) + ' ' + pr, P.g]]; OUT = [[num(S.tank.ro / S.tank.V0, 4) + ' × ' + num(A.a, 1) + ' ' + m], ['= ' + num(A.ro * A.co, 2) + ' ' + pr, P.o]]; }
      else { IN = [[num(A.ri, 1) + ' ' + u.v + '/min × ' + num(A.c, 3) + ' ' + m + '/' + u.v], ['= ' + num(A.ri * A.c, 2) + ' ' + pr, P.g]]; OUT = [[num(A.ro, 1) + ' ' + u.v + '/min × ' + cn(A.co) + ' ' + m + '/' + u.v], ['= ' + num(A.ro * A.co, 2) + ' ' + pr, P.o]]; }
      if(over() && !hush()) IN = OUT = [['stopped']]; // full or empty: nothing flows any more
      if(IN) plate(b, g.r0 + 6, g.iy + g.pt / 2 + (g.nar ? 7 : 10), IN, GRN); if(OUT) plate(b, g.r0 + 6, g.oy - g.pt / 2 - (g.nar ? 7 : 10) - (OUT.length * g.fs * 1.32 + 9), OUT, ORG);
      p = g.st; var L2 = p1 && p1.lab && /Concentration/.test(p1.lab) && p1.given && hush() ? [['some ' + u.sub, P.amt]] : [[aT + ' of ' + u.sub, P.amt]]; if(!bare()) L2.push(['in ' + X.th(+A.V.toFixed(A.V < 100 && S.q ? 1 : 0)) + ' ' + u.v]); var hh = L2.length * g.fs * 1.32 + 9; plate(b, g.cx, p[1] + (p[3] - hh) / 2 + (g.nar ? 1 : 0), L2, VIO, 'c');
      meters(b);
    }
    function meters(b){ // salt in and salt out on one scale
      var g = G, y0 = g.iy + g.pt / 2 + (g.nar ? 7 : 10) + 2 * g.fs * 1.32 + 9 + (g.nar ? 21 : 34), y1 = g.oy - g.pt / 2 - (g.nar ? 7 : 10) - (2 * g.fs * 1.32 + 9) - (g.nar ? 11 : 32), h = y1 - y0, mid = !g.nar && g.zw < 540, w = g.nar ? 22 : mid ? 26 : 46, x1 = g.r0 + (g.nar ? 34 : mid ? 36 : 50), x2 = x1 + w + (g.nar ? 16 : mid ? 15 : 38), hs = hush(), shut = over() && !hush(), i = shut ? 0 : A.ri * A.c, o = shut ? 0 : A.ro * A.co, Yv = function(v){ return y1 - 3 - (h - 6) * clamp(v / g.mm, 0, 1.02); }, f = g.nar ? 11 : 13, u = g.unit, k; if(h < 40) return;
      for(k = 0; k <= 2 && !hs; k++){ var v = g.mm * k / 2; b.strokeStyle = 'rgba(70,95,108,.55)'; b.lineWidth = 1.4; b.beginPath(); b.moveTo(x1 - 7, Yv(v)); b.lineTo(x2 + w + 3, Yv(v)); b.stroke(); txt(b, x1 - 10, Yv(v), num(v, 3), { s: f, al: 'right', w: 800 }); }
      [[x1, i, ['#7FD99E', '#1E8446'], 'in', P.g], [x2, o, ['#FFB77A', '#C2570C'], 'out', P.o]].forEach(function(q){ rr(b, q[0] - 3, y0 - 4, w + 6, h + 8, 8); b.fillStyle = grad(b, q[0], 0, q[0] + w, 0, [[0, '#5D6E79'], [0.4, '#C5D1D8'], [1, '#4C5B66']]); b.fill(); rr(b, q[0], y0, w, h, 5); b.fillStyle = '#EEF5F8'; b.fill(); b.save(); rr(b, q[0], y0, w, h, 5); b.clip(); var yy = hs ? y1 + 4 : Yv(q[1]); b.fillStyle = grad(b, q[0], 0, q[0] + w, 0, [[0, q[2][0]], [0.35, q[2][0]], [1, q[2][1]]]); b.fillRect(q[0], yy, w, y1 - yy + 2); b.fillStyle = 'rgba(255,255,255,.55)'; b.fillRect(q[0], yy, w, 2); b.fillStyle = 'rgba(255,255,255,.4)'; b.fillRect(q[0] + w * 0.16, y0, w * 0.14, h); b.restore(); txt(b, q[0] + w / 2, y0 - (g.nar ? 12 : 15), q[3], { s: g.fs, w: 900, fg: q[4], halo: P.w0 }); });
      if(hs){ [x1, x2].forEach(function(q){ txt(b, q + w / 2, (y0 + y1) / 2, '?', { s: g.nar ? 16 : 24, w: 900, fg: '#7C909B' }); }); return; } b.setLineDash([5, 4]); b.strokeStyle = '#0F5A2B'; b.lineWidth = 2; b.beginPath(); b.moveTo(x1, Yv(i)); b.lineTo(x2 + w + 6, Yv(i)); b.stroke(); b.setLineDash([]);
      if(shut) return; var d = i - o, xa = x2 + w + (g.nar || mid ? 11 : 16), ya = Yv(i), yo = Yv(o); if(Math.abs(ya - yo) > 7){ b.strokeStyle = b.fillStyle = P.ink; b.lineWidth = 2.6; var sg = ya < yo ? -1 : 1; b.beginPath(); b.moveTo(xa, yo); b.lineTo(xa, ya - sg * 5); b.stroke(); b.beginPath(); b.moveTo(xa, ya); b.lineTo(xa - 4.5, ya - sg * 7); b.lineTo(xa + 4.5, ya - sg * 7); b.closePath(); b.fill(); }
      var gt = num(Math.abs(d), 2) === '0' ? 'no change' : (d > 0 ? '+' : '−') + num(Math.abs(d), 2), gx = xa + (g.nar || mid ? 7 : 11), gy = clamp((ya + yo) / 2, y0 + 8, y1 - 8); if((g.nar || mid) && gt === 'no change') gt = '0'; txt(b, gx, gy, gt, { s: g.fs, w: 900, al: 'left', halo: P.w0 }); if(!g.nar) txt(b, x1 - (mid ? 32 : 28), y1 + 19, u.m + ' of ' + u.sub + ' per minute', { s: mid ? 12 : 13, al: 'left', w: 800, halo: P.w1 });
    }
    function ticks(lo, hi, st){ var o = [], i = Math.ceil(lo / st - 1e-6); for(; i * st <= hi + st * 1e-6; i++) o.push(+(i * st).toPrecision(10)); return o; }
    function curve(b, Z, t0){ var n = 90, i; b.beginPath(); for(i = 0; i <= n; i++){ var t = t0 * i / n, x = G.Xt(t), y = G.Y(X.amt(Z, t)); if(i) b.lineTo(x, y); else b.moveTo(x, y); } }
    function free(box){ return !A.tags.some(function(z){ return box[0] < z[0] + z[2] + 3 && box[0] + box[2] + 3 > z[0] && box[1] < z[1] + z[3] + 3 && box[1] + box[3] + 3 > z[1]; }); }
    function pill(b, x, y, t, col, fg){ var fs = G.nar ? 12.5 : 14.5, h = fs + 10, w, i, D = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7], box; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + 15; x = clamp(x, G.px0 + 3 + w / 2, G.B[2] - 9 - w / 2); for(i = 0; i < D.length; i++){ box = [x - w / 2, clamp(y + D[i] * h * 0.6, G.B[1] + 9 + h / 2, G.py1 - h / 2 - 2) - h / 2, w, h]; if(free(box)) break; } rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = P.paper; b.fill(); b.lineWidth = 2; b.strokeStyle = col; b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: fg }); A.tags.push(box); }
    function paper(b){
      var g = G, Z = S.tank, u = g.unit, f = g.nar ? 12 : 13.5, hs = hush(), B = g.B, xs = nice(g.T / (g.nar ? 4 : 6)), ysT = nice(g.ym / (g.nar ? 4 : 6)), k = A.m >= 1 ? 1 : smooth(A.m); b.save(); b.beginPath(); b.rect(B[0] + 7, B[1] + 7, B[2] - B[0] - 14, B[3] - B[1] - 14); b.clip();
      b.strokeStyle = P.grid; b.lineWidth = 1.2; b.beginPath(); ticks(0, g.T, xs).forEach(function(v){ b.moveTo(g.Xt(v), g.py0); b.lineTo(g.Xt(v), g.py1); }); ticks(0, g.ym, ysT).forEach(function(v){ b.moveTo(g.px0, g.Y(v)); b.lineTo(g.px1, g.Y(v)); }); b.stroke(); b.strokeStyle = P.ink; b.lineWidth = 2; b.beginPath(); b.moveTo(g.px0, g.py0 - 6); b.lineTo(g.px0, g.py1); b.lineTo(g.px1 + 6, g.py1); b.stroke();
      txt(b, B[0] + 16, B[1] + (g.nar ? 20 : 25), 'Amount of ' + u.sub + ' (' + u.m + ')', { s: g.nar ? 13 : 15, w: 900, al: 'left', fg: P.amt }); ticks(0, g.T, xs).forEach(function(v){ if(v || S.q) txt(b, g.Xt(v), g.py1 + (g.nar ? 11 : 14), num(v, 1), { s: f, w: 700 }); }); if(!hs) ticks(0, g.ym, ysT).forEach(function(v){ if(S.q || Math.abs(g.Y(v) - g.Y(Z.A0)) > 24) txt(b, g.px0 - 8, g.Y(v), num(v, 2), { s: f, w: 700, al: 'right' }); });
      if(!S.q){ rr(b, g.px0 - 4, g.rail - 4, g.px1 - g.px0 + 8, 8, 4); b.fillStyle = grad(b, 0, g.rail - 4, 0, g.rail + 4, [[0, '#E8EEF1'], [1, '#94A5B0']]); b.fill(); b.strokeStyle = '#4A5B68'; b.lineWidth = 1.2; b.stroke(); rr(b, g.px0 - 4, g.rail - 4, Math.max(8, g.Xt(S.t) - g.px0 + 4), 8, 4); b.fillStyle = '#4C6E80'; b.fill(); var tt = num(S.t, 0) + ' min', tr = g.Xt(S.t) < (g.px0 + g.px1) / 2; var ts = g.nar ? 13 : 14.5, tx; b.font = '900 ' + ts + 'px ' + font; var tw = b.measureText(tt).width + 14; tx = g.Xt(S.t) + (tr ? 23 : -23 - tw); rr(b, tx, g.rail - 11, tw, 22, 11); b.fillStyle = P.paper; b.fill(); txt(b, tx + tw / 2, g.rail + 0.5, tt, { s: ts, w: 900 }); } else txt(b, g.px1, B[3] - (g.nar ? 15 : 18), 'minutes', { s: f, w: 800, al: 'right' });
      var L = X.steady(Z); if(!S.q){ var kn = [g.px0, g.Y(Z.A0)]; A.tags.push([kn[0] - 21, kn[1] - 21, 42, 42, 1]); var tg = g.Y(Z.A0) - g.py0 < 40 ? 1 : -1; A.tags.push([kn[0] - 30, kn[1] + (tg > 0 ? 20 : -50), 122, 30, 1]); }
      if(!hs && L != null && (S.seen || S.q)){ b.setLineDash([9, 6]); b.strokeStyle = P.g; b.lineWidth = 2; b.beginPath(); b.moveTo(g.px0, g.Y(L)); b.lineTo(g.px1, g.Y(L)); b.stroke(); b.setLineDash([]); }
      S.ghosts.forEach(function(q){ var z = copy(Z); z.A0 = q.A0; curve(b, z, q.t); b.strokeStyle = P.ghost; b.lineWidth = g.nar ? 2.4 : 3; b.stroke(); });
      if(S.q && S.q.p.target && S.q.p.type === 'amount'){ b.setLineDash([3, 5]); b.strokeStyle = P.amt; b.lineWidth = 2; b.beginPath(); b.moveTo(g.px0, g.Y(S.q.p.target)); b.lineTo(g.px1, g.Y(S.q.p.target)); b.stroke(); b.setLineDash([]); if(hs) pill(b, g.px1 - 40, g.Y(S.q.p.target), num(S.q.p.target, 2) + ' ' + u.m, P.amt, P.amt); }
      var x = g.Xt(S.t), y = g.Y(k < 1 ? A.a : X.amt(Z, S.t)); if(!hs){ curve(b, Z, S.t); b.lineCap = b.lineJoin = 'round'; b.strokeStyle = 'rgba(20,10,60,.18)'; b.lineWidth = (g.nar ? 4 : 5.5) + 3; b.stroke(); b.strokeStyle = P.amt; b.lineWidth = g.nar ? 4 : 5.5; b.stroke(); }
      if(S.t > 0 && !hs){ b.strokeStyle = P.ink; b.globalAlpha = 0.35; b.setLineDash([2, 5]); b.lineWidth = 2; b.beginPath(); b.moveTo(x, y); b.lineTo(x, g.py1); b.stroke(); b.setLineDash([]); b.globalAlpha = 1; }
      if(!S.q || !(S.q.p.given && hs)){ if(S.q || S.t > 0){ b.beginPath(); b.arc(x, y, g.nar ? 7 : 9, 0, 7); b.fillStyle = P.amt; b.fill(); b.lineWidth = 3; b.strokeStyle = P.paper; b.stroke(); } }
      if(hs){ if(!S.q.p.given) pill(b, g.px0 + 70, y - 24, 'start: ' + num(Z.A0, 2) + ' ' + u.m, P.amt, P.amt); txt(b, (g.px0 + g.px1) / 2 + 20, (g.py0 + g.py1) / 2, '?', { s: g.nar ? 58 : 96, w: 900, fg: P.grid }); }
      else if(S.t > 0.02 * g.T){ if(L != null && (S.seen || S.q) && Math.abs(g.Y(L) - y) > 34) pill(b, g.px1 - 70, g.Y(L), (S.q ? 'settles at ' : 'steady at ') + num(L, 2) + ' ' + u.m, GRN, P.g); pill(b, x + (x > (g.px0 + g.px1) / 2 ? -40 : 44), y + (X.rate(Z, S.t) >= 0 ? 28 : -28), num(A.a, S.q ? 2 : 1) + ' ' + u.m, P.amt, P.amt); }
      if(over() && !hs) pill(b, x - 46, (g.py0 + g.py1) / 2, g.why === 'full' ? 'Full' : 'Empty', '#55656F', P.ink); b.restore();
    }
    function paint(){ if(!G) return; if(!bg) bg = drawBg(); var b = cx; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = []; if(K.reduced()){ A.flow = flowing() || S.t > 0 && !over() && !hush() ? 1 : 0; A.still = false; } tank(b); paper(b); }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '', formed = '';
    function words(quick){
      var Z = S.tank; if(!S.q){ if(X.steady(Z) != null && S.t >= 0.6 * T1()) S.seen = true; var line = X.because(Z, Math.min(S.t, T1())), f = X.eq(Z); if(line !== said){ cause.say(line); said = line; }
        if(f !== formed){ formed = f; form.innerHTML = window.CclTex.html('$\\frac{dA}{dt} = ' + f + '$', { wrap: true }); } if(!quick) say(line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1')); }
      if(!quick) cv.setAttribute('aria-label', S.q ? 'A stirred tank with an inflow and an outflow, and paper for the amount of ' + U().sub + '.' : 'A stirred tank with ' + num(X.amt(Z, S.t), 1) + ' kg of salt in ' + num(X.vol(Z, S.t), 0) + ' liters after ' + num(S.t, 0) + ' minutes, two gauges, and the curve of the amount. ' + said.replace(/\[\[\w+\|(.*?)\]\]/g, '$1')); if(!quick) refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-mt-start', text: 'Drag the salt at the start', side: narrow() ? 'above' : 'right', at: function(){ return [G.px0, G.Y(S.tank.A0) - (narrow() ? 24 : 0)]; } }); // beside the knob it would be cut off on a phone
    var tour = K.tour({ key: 'ccl-mt', label: 'Show me how', steps: [
      { id: 'start', text: 'Drag up or down to choose the salt at the start. Let go, and time runs.', target: function(){ return W.knob; } }, { id: 'run', text: 'Stop time or run it again. Compare the gauges: salt in and salt out.', target: function(){ return go1; } }, { id: 'taps', text: 'Change a flow or the strength of the inflow. See where the tank settles now.', target: function(){ return taps; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'mt-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var Z = S.tank, L = X.steady(Z), E = X.end(Z); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This tank</h3><p>' + Q.rich('Equation: $\\frac{dA}{dt} = ' + X.eq(Z) + '$, with $A(0) = ' + num(Z.A0) + '$.') + '</p><p>' + Q.rich('Solution: $A(t) = ' + X.formTex(Z) + '$.') + '</p><p>' + (L != null ? 'Both flows are equal, so the volume stays the same. The tank settles at ' + num(Z.c) + ' · ' + num(Z.V0) + ' = ' + num(L) + ' kg, as strong as the inflow. The start does not matter for that.' : Q.rich('The flows differ, so the volume is $V = ' + X.volTex(Z) + '$. The tank is ' + E.why + ' after ' + num(E.t, 1) + ' minutes.')) + '</p>'; }
      ref.innerHTML = o + '<h3 class="ls-title-l">Three things to keep apart</h3><p><b>Amount</b> (kg): the cubes in the tank. One cube is 1 kg of salt.</p><p><b>Concentration</b> (kg/L): how much salt one liter holds. Darker water is stronger.</p><p><b>Rate</b> (kg/min): flow times concentration. This is what the gauges show, and what each term of the equation stands for.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Green is the salt that comes in, orange the salt that leaves, violet the amount in the tank. The pale curves are your earlier starts with the same taps. Drag the lower knob to go back and forth in time.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The tank mixes at once, so every liter in it is equally strong. The salt takes up no room of its own. Time runs much faster than on a clock. In a problem one cube can stand for more or less than one unit, so that you can still see them.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; S.tank = q.p.S; S.t = 0; S.play = false; S.hold = false; S.ghosts = []; GR = []; fresh = true; G = null; W.hide(true); H.hide(true); A.flow = 0; layout(true); words(); run(); },
      touched: function(){}, tried: function(){ return false; },
      done: function(){ S.t = 0; S.play = true; words(); if(K.reduced()) change(); else run(); see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); if(on && S.mode === 'explore') S.was = { id: S.id, tank: S.tank, t: S.t, ghosts: S.ghosts }; S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on); [head.el, why, bar, taps].forEach(function(x){ x.hidden = on; }); below.hidden = !on;
      if(on) quiz.start(); else { S.q = null; S.play = S.hold = false; if(S.was){ S.id = S.was.id; S.tank = S.was.tank; S.t = S.was.t; S.ghosts = S.was.ghosts; } GR = []; said = ''; fresh = true; G = null; W.hide(false); H.hide(false); layout(true); change(); }
      refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'mt-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); layout(true); S.play = true; change(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty) quiz.type(ty[1]); quiz.set(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ quiz.place(); layout(); words(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks (scripts/tools-v2/ccl-tools-sweep.mjs), never by the page
    function problem(seed, t){ quiz.type(t || ''); if(S.mode !== 'quiz') go('quiz', true); quiz.next(seed); }
    function set(id, A0, f, o){ if(S.mode !== 'explore') go('explore', true); cue.hide(false); S.id = id; S.tank = copy(X.CASES.filter(function(q){ return q.id === id; })[0].S); if(A0 != null) S.tank.A0 = A0; for(var i in o || {}){ S.tank[i] = o[i]; S.id = 'own'; } S.play = false; S.t = f * T1(); A.m = 1; S.seen = f > 0.5; change(); read(); grains(count(), true); paint(); }
    window.__cclmt = { S: S, A: A, G: function(){ return G; }, GR: function(){ return GR; }, inside: function(){ return inside().length; }, quiz: quiz, problem: problem, set: set, busy: function(){ return !!raf; }, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.filter(function(t){ return !t[4]; }); },
      states: [].concat.apply([], X.CASES.map(function(q){ return [].concat.apply([], [0, 45, 100].map(function(a){ return [0, 0.1, 0.45, 1].map(function(f){ return [q.id, a, f]; }); })); })).concat([['brine', 10, 0.5, { ri: 40, ro: 40, c: 0.1 }], ['brine', 100, 1, { ri: 40, ro: 5, c: 0.1 }], ['brine', 100, 0.9, { ri: 5, ro: 40, c: 0.1 }], ['brine', 0, 1, { ri: 5, ro: 5, c: 0.01 }], ['fill', 100, 0.99, { ri: 40, ro: 5, c: 0.1 }]]) };
  });
})();
