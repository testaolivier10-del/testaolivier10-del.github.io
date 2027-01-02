/* Lens Lab (collegephysics/tools/lens-lab.html): docs/tools-v2-lens-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: every part of a lens helps make the whole image. An optical bench in a dark room with a small lighthouse as the object.
   Tab 1: slide a card, a coin or a plate with a hole over the lens, and move the screen. The panel shows the lens from the front
   and what is on the screen. Tab 2: move the object and see where the rays meet, or only seem to.

   st = { f, d, s, c, L, gone, mask } is what is set, A is what the picture shows now (A.p is 1/f). Rays, screen, image and
   numbers all come from A. The screen is worked out from the lens equation: every open spot of the lens lays down one whole image,
   and all of them are added as light (shot). Model: CphMath.lensLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.lensLab;
  if(!T || !X) return;
  var SLUG = 'lens-lab', esc = T.esc, LR = X.LR, TOP = 2.35, BOT = -2.7; // the two points of the lighthouse whose rays are drawn
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = { light: { w0: '#1D3340', w1: '#2B4A59', tag: '#FFFFFF', obj: '#8A4B00', out: '#5B2A86', f: '#0E5A6B', cov: '#22323F' }, dark: { w0: '#101C24', w1: '#1B2E39', tag: '#13212B', obj: '#FFCB7D', out: '#D9BBFF', f: '#8FDCEB', cov: '#E6EDF1' } }, P;
  var LAMP = '#FFCE54', GRASS = '#7BE495';
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var CV = { card: ['Card', '<path d="M9 5h14v22H9z" fill="#22323F"/>'], coin: ['Coin', '<circle cx="16" cy="16" r="10" fill="#D8A93A" stroke="#6B4E14" stroke-width="2.4"/><circle cx="16" cy="16" r="6" fill="none" stroke="#6B4E14" stroke-width="1.6"/>'], hole: ['Small hole', '<path d="M5 5h22v22H5z" fill="#22323F"/><circle cx="16" cy="16" r="4.6" fill="#fff"/>'] };

  /* the lighthouse, 4 wide and 6 tall, middle at 0, up is -y */
  function house(c){
    c.fillStyle = '#2E9E57'; c.beginPath(); c.moveTo(-2, 3); c.bezierCurveTo(-1.6, 2, -0.7, 1.75, 0, 1.75); c.bezierCurveTo(0.9, 1.75, 1.7, 2.1, 2, 3); c.closePath(); c.fill();
    c.fillStyle = '#F6F1E3'; c.fillRect(0.72, 1.18, 0.98, 0.95); c.fillStyle = '#E8872B'; c.beginPath(); c.moveTo(0.55, 1.22); c.lineTo(1.21, 0.6); c.lineTo(1.87, 1.22); c.closePath(); c.fill(); c.fillStyle = '#3B82C4'; c.fillRect(1.03, 1.5, 0.36, 0.34);
    var i, x = function(y){ return mix(0.5, 0.86, (y + 1.55) / 3.45); }; for(i = 0; i < 5; i++){ var a = -1.55 + i * 0.69, b = a + 0.7; c.fillStyle = i % 2 ? '#FFFFFF' : '#E23B32'; c.beginPath(); c.moveTo(-x(a) - 0.15, a); c.lineTo(x(a) - 0.15, a); c.lineTo(x(b) - 0.15, b); c.lineTo(-x(b) - 0.15, b); c.closePath(); c.fill(); }
    c.fillStyle = '#3B4B57'; c.fillRect(-0.95, -1.78, 1.6, 0.26); c.fillStyle = '#FFE680'; c.fillRect(-0.55, -2.58, 0.8, 0.82); c.fillStyle = '#FFFFFF'; c.fillRect(-0.32, -2.48, 0.34, 0.62); c.fillStyle = '#C22B25'; c.beginPath(); c.moveTo(-0.78, -2.55); c.lineTo(-0.15, -3); c.lineTo(0.48, -2.55); c.closePath(); c.fill();
  }
  var LIN = [], i0; for(i0 = 0; i0 < 256; i0++) LIN.push(Math.pow(i0 / 255, 2.2)); // screen color to amount of light

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var E1 = { f: 8, d: 14, s: 56 / 3, c: { k: 'card', y: X.OFF.card } }, E2 = { f: 8, d: 14, s: 0, c: { k: 'none', y: 0 } };
    var S = { mode: 'explore', q: null, st: E1 }, tab = 'cover', past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var stage = el('div', 'll-stage'), WHY = { cover: 'Every part of the lens makes the whole image', move: 'Where the rays meet, there is a real image' };
    var head = K.head({ purpose: WHY.cover, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'cover', items: [{ value: 'cover', label: 'Cover the lens', short: 'Cover the lens' }, { value: 'move', label: 'Move the object', short: 'Move the object' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'll-scene', '<svg class="ll-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ll-cv" role="img"></canvas><div class="ll-hs"></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), hs = scene.querySelector('.ll-hs'), layer = K.layer(scene);
    var below = el('div', 'll-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the image looks this way' }), why = el('div', 'll-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'll-bar'); scene.appendChild(bar);
    function mk(cls, html, lab, fn){ var b = el('button', cls, html); b.type = 'button'; if(lab) b.setAttribute('aria-label', lab); b.addEventListener('click', fn); return b; }
    var kinds = el('div', 'll-seg'), KB = {}; kinds.setAttribute('role', 'group'); kinds.setAttribute('aria-label', 'What to put over the lens'); Object.keys(CV).forEach(function(k){ KB[k] = mk('ll-k', '<svg viewBox="0 0 32 32" aria-hidden="true">' + CV[k][1] + '</svg><span>' + CV[k][0] + '</span>', '', function(){ keep(); var same = S.st.c.k === k; S.st.c = { k: k, y: k === 'card' ? LR : 0 }; if(!same) A.c = { k: k, y: k === 'hole' ? 9 : X.OFF[k] }; first(); tour.did('cover'); change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'cover-' + k }); }); kinds.appendChild(KB[k]); }); bar.appendChild(kinds);
    var lensB = el('div', 'll-seg is-lens'), LB = {}; lensB.setAttribute('role', 'group'); lensB.setAttribute('aria-label', 'Kind of lens'); [[1, 'Converging', 'M16 3c7 8 7 18 0 26c-7-8-7-18 0-26z'], [-1, 'Diverging', 'M9 3h14c-6 8-6 18 0 26H9c6-8 6-18 0-26z']].forEach(function(z){ LB[z[0]] = mk('ll-k', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + z[2] + '" fill="#BFE6F2" stroke="#0E5A6B" stroke-width="2.4"/></svg><span>' + z[1] + '</span>', z[1] + ' lens', function(){ if(S.st.f * z[0] > 0) return; keep(); S.st.f = -S.st.f; first(); tour.did('lens'); change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'lens-' + z[1].toLowerCase() }); }); lensB.appendChild(LB[z[0]]); }); bar.appendChild(lensB);
    var fb = el('div', 'll-f'), fm = mk('ll-vb', '−', 'Shorter focal length', function(){ foc(-1); }), ft = el('span', 'll-vt'), fp = mk('ll-vb', '+', 'Longer focal length', function(){ foc(1); }); fb.setAttribute('role', 'group'); fb.setAttribute('aria-label', 'Focal length'); [fm, ft, fp].forEach(function(b){ fb.appendChild(b); }); bar.appendChild(fb);
    function foc(d){ var g = S.st.f < 0 ? -1 : 1, a = clamp(Math.abs(S.st.f) + d, 4, 14); if(a === Math.abs(S.st.f)) return; keep(); S.st.f = g * a; first(); change(); }
    var ub = mk('ll-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'Undo', function(){ var z = past.pop(); if(!z) return; if(tab === 'cover') E1 = z; else E2 = z; S.st = z; change(); }); ub.title = 'Undo'; bar.appendChild(ub);
    function keep(){ past.push(X.clone(S.st)); if(past.length > 60) past.shift(); }

    /* ---- what can be dragged: the cover, the screen and the object */
    var HC = grip('cover'), HS = grip('screen'), HO = grip('object');
    function grip(kind){
      var b = el('button', 'll-h is-' + kind, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (kind === 'cover' ? 'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5' : 'M3 12h18M8 7l-5 5 5 5M16 7l5 5-5 5') + '" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'); b.type = 'button'; b.setAttribute('role', 'slider'); b.setAttribute('aria-orientation', kind === 'cover' ? 'vertical' : 'horizontal'); hs.appendChild(b); var on = false, off = 0, moved = false, p0;
      b.addEventListener('pointerdown', function(e){ if(e.button || !may(kind)) return; on = true; moved = false; p0 = toPic(e); off = val(kind) - raw(kind, p0); try{ b.setPointerCapture(e.pointerId); }catch(z){} b.classList.add('is-on'); });
      b.addEventListener('pointermove', function(e){ if(!on) return; var p = toPic(e); if(!moved){ if(Math.hypot(p[0] - p0[0], p[1] - p0[1]) < 2) return; moved = true; if(!S.q) keep(); } move(kind, raw(kind, p) + off, true); });
      function end(){ on = false; b.classList.remove('is-on'); } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
      b.addEventListener('keydown', function(e){ if(!may(kind)) return; var g = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.key], r = lim(kind), v = val(kind), st = (kind === 'cover' ? 0.5 : 0.2) * (e.shiftKey ? 5 : 1); if(/Page/.test(e.key)){ g = e.key === 'PageUp' ? 1 : -1; st *= 10; } if(g && kind === 'object' && /Arrow(Left|Right)/.test(e.key)) g = -g; if(e.key === 'Home') v = r[0]; else if(e.key === 'End') v = r[1]; else if(g) v += g * st; else return; e.preventDefault(); if(!S.q) keep(); move(kind, v, false); }); return b;
    }
    function may(kind){ var q = S.q; if(q) return !q.done && (kind === 'screen' ? q.p.type === 'sharp' : kind === 'object' ? q.p.type === 'aim' : false); return kind === 'object' ? tab === 'move' : tab === 'cover'; }
    function val(kind){ return kind === 'cover' ? S.st.c.y : kind === 'screen' ? S.st.s : S.st.d; }
    function raw(kind, p){ return kind === 'cover' ? unY(p[1]) : kind === 'screen' ? unX(p[0]) : -unX(p[0]); }
    function lim(kind){ if(kind === 'cover'){ var o = S.st.c.k === 'hole' ? 7 : X.OFF[S.st.c.k]; return [-o, o]; } return kind === 'screen' ? S.q ? [3, 44] : [5, 32] : S.q ? [0.5, Math.round(5.6 * S.st.f)] : [2, 30]; }
    function move(kind, v, drag){
      var r = lim(kind), st = S.st, q; v = clamp(v, r[0], r[1]); if(kind === 'cover') st.c.y = Math.abs(v) < 0.3 && drag ? 0 : Math.round(v * 20) / 20;
      else if(kind === 'screen'){ v = Math.round(v * 10) / 10; q = X.img(st.f, st.d); if(!S.q && q.real && Math.abs(v - q.di) < (drag ? 0.45 : 0.099)) v = q.di; st.s = v; }
      else { v = Math.round(v * 10) / 10; if(!S.q && drag && Math.abs(v - Math.abs(st.f)) < 0.3) v = Math.abs(st.f); st.d = v; }
      A[kind === 'screen' ? 's' : kind === 'object' ? 'd' : 'cy'] = v; if(kind === 'cover') A.c.y = st.c.y; first(); tour.did(kind); if(S.q){ S.q.moved = true; if(S.q.touched) S.q.touched(); } change();
    }
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout: the bench, and beside or under it the panel */
    function panel(){ var q = S.q; return q ? q.p.type === 'cover' || q.p.type === 'sharp' && q.done : tab === 'cover'; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 440) + 'px'; return; } if(S.q){ scene.style.height = (panel() ? ph ? 400 : 440 : ph ? 270 : 360) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 440 : 540, ph ? 560 : 720) + 'px';
    }
    function span(){ // how much of the bench is shown, and how tall
      var q = S.q, st = S.st, L, R, U, z; if(!q) return tab === 'cover' ? [14, 34, 11.5] : [30, 38, 9.5]; z = X.img(st.f, st.d); if(q.p.type === 'sharp') return [st.d, 47, 7]; if(q.p.type === 'aim') return [5.8 * st.f, Math.max(4.2 * st.f, 1.15 * q.p.di), 9.5];
      if(q.p.type === 'cover'){ var t = [st, q.p.after]; R = 0; U = 7; t.forEach(function(a){ R = Math.max(R, a.s); U = Math.max(U, (a.L || LR) + 1.6, 3.4 * Math.abs(X.img(a.f, a.d).m)); if(a.c.k === 'hole') U = Math.max(U, 8); }); return [Math.max(st.d, q.p.after.d), R + 5, U]; }
      L = Math.max(st.d, Math.abs(st.f), z.real ? 0 : Math.min(-z.di, 60)) * 1.02; R = Math.max(z.real ? Math.min(z.di, 62) * 1.15 : 0, Math.abs(st.f) * 1.25, L * 0.45) + 2; return [L, R, Math.max(6.6, 3.5 * Math.min(Math.abs(z.m), 4))];
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, pn = panel(), under = pn && w < 620 && h >= 380, sp = span(); g.x0 = 0; g.y0 = S.q ? 4 : 58; g.x1 = w; g.y1 = h; g.pn = pn; g.under = under;
      if(pn){ if(under){ g.ph = clamp(h * 0.36, 130, 200); g.y1 = h - g.ph; } else { g.pw = clamp(w * 0.25, 160, 290); g.x1 = w - g.pw; } }
      g.rail = g.y1 - (g.nar ? 31 : 38); var a0 = g.y0, a1 = g.rail - (g.nar ? 32 : 42), pad; g.ay = (a0 + a1) / 2; g.ky = Math.min((a1 - a0) / 2 / sp[2], (g.x1 - g.x0) / 22); pad = 4 + 2.1 * g.ky; g.kx = (g.x1 - g.x0 - pad - 4) / (sp[0] + sp[1]); g.lx = g.x0 + pad + sp[0] * g.kx; g.L = sp[0] + pad / g.kx; g.R = sp[1];
      var kk = S.q && S.q.p.type === 'cover' ? Math.max(Math.abs(X.img(S.q.p.st.f, S.q.p.st.d).m), Math.abs(X.img(S.q.p.after.f, S.q.p.after.d).m)) : 0; g.Sv = Math.max(4.7, 3.3 * kk); if(S.q && S.q.p.type === 'sharp') g.Sv = Math.max(4.7, 3.3 * S.q.p.key / S.st.d); g.Sv = Math.min(g.Sv, sp[2]);
      if(pn){ if(under){ var ih = g.ph - 34; g.scr = { h: ih, w: ih * 0.8 }; g.scr.x = w * 0.66 - g.scr.w / 2; g.scr.y = g.y1 + 8; g.fr = { r: Math.min(ih / 2, w * 0.17), x: w * 0.22, y: g.y1 + 8 + ih / 2 }; } else { var tot = h - g.y0 - 16, sh = Math.min((g.pw - 26) / 0.8, tot * 0.62 - 28); g.scr = { h: sh, w: sh * 0.8, x: g.x1 + (g.pw - sh * 0.8) / 2, y: h - sh - 34 }; var fh = g.scr.y - g.y0 - 40; g.fr = { r: clamp(fh / 2, 24, 74), x: g.x1 + g.pw / 2 }; g.fr.y = g.y0 + 6 + (g.scr.y - g.y0 - 34) / 2; } }
      var ex = 1; if(S.q && S.q.p.type === 'cover'){ var af = S.q.p.after; ex = 1 / Math.max(1, Math.pow((af.L || LR) / LR, 2)); } g.ex = ex;
      G = g; bg = null; SH.key = ''; if(fresh){ fresh = false; snap(); } put(); paint(); run();
    }
    function sx(x){ return G.lx + x * G.kx; } function sy(y){ return G.ay - y * G.ky; } function unX(p){ return (p - G.lx) / G.kx; } function unY(p){ return (G.ay - p) / G.ky; }
    function put(){ // the grips follow what is drawn
      if(!G) return; [[HC, 'cover'], [HS, 'screen'], [HO, 'object']].forEach(function(z){ var b = z[0]; b.hidden = !may(z[1]); if(b.hidden) return; var p = where(z[1]); b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; }); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }
    function where(kind){ return kind === 'cover' ? [sx(0) - gap(), sy(A.c.y - (A.c.k === 'hole' ? 6.4 : 0))] : [kind === 'screen' ? sx(A.s) : sx(-A.d), G.rail]; }
    function gap(){ return G.nar ? 9 : 14; } // the cover stands just in front of the lens
    function names(){ var st = S.st, q = X.img(st.f, st.d), r; [[HC, 'cover'], [HS, 'screen'], [HO, 'object']].forEach(function(z){ r = lim(z[1]); z[0].setAttribute('aria-valuemin', r[0]); z[0].setAttribute('aria-valuemax', r[1]); z[0].setAttribute('aria-valuenow', M.round(val(z[1]), 1)); }); var hid = S.q && !S.q.done;
      HC.setAttribute('aria-label', CV[st.c.k] ? CV[st.c.k][0] + ' over the lens' : 'Cover'); HC.setAttribute('aria-valuetext', X.what(st.c) + ', ' + X.pct(X.share(st.c)) + ' of it is open'); HS.setAttribute('aria-label', 'Screen'); HS.setAttribute('aria-valuetext', X.cm(st.s) + ' behind the lens' + (hid ? '' : X.sharp(st) ? ', sharp' : ', blurred')); HO.setAttribute('aria-label', 'Object'); HO.setAttribute('aria-valuetext', X.cm(st.d) + ' from the lens' + (hid ? '' : q.none ? ', no image' : ', ' + (q.real ? 'real' : 'virtual') + ' image at ' + X.sgnd(q.di) + ' cm')); }

    /* ================================================================ what moves */
    var A = { p: 1 / 8, d: 14, s: 19, c: { k: 'card', y: 10 }, L: LR, mask: 0, show: 1, ph: 0 }, raf = 0, last = 0, seen = true, fresh = true;
    function hidden(){ var q = S.q; return !!q && !q.done && !q.show; }
    function goal(){ var st = S.st; return { p: st.gone ? 0 : 1 / st.f, d: st.d, s: st.s, L: st.L || LR, mask: st.mask || 0, show: hidden() && S.q.p.type !== 'cover' ? 0 : 1 }; }
    function snap(){ var g = goal(); for(var k in g) A[k] = g[k]; A.c = X.clone(S.st.c); }
    function change(){ bars(); names(); words(); if(K.reduced()){ snap(); put(); paint(); } else run(); }
    function run(){ if(!G) return; if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-dt * 6), g = goal(), eps = { p: 1e-4, d: 0.02, s: 0.02, L: 0.01, mask: 0.01, show: 0.02 }; last = t;
      for(var n in g){ if(Math.abs(A[n] - g[n]) < eps[n]) A[n] = g[n]; else A[n] = mix(A[n], g[n], k); } var c = S.st.c; if(A.c.k !== c.k || A.c.h !== c.h){ A.c = X.clone(c); if(c.k !== 'none') A.c.y = X.OFF[c.k] || 9; } A.c.y = Math.abs(A.c.y - c.y) < 0.02 ? c.y : mix(A.c.y, c.y, k);
      A.ph = (A.ph + dt * 46) % 2600; put(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); // light keeps moving
    }

    /* ================================================================ the picture */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 900) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || '#fff'; c.fillText(t, x, y + 0.5); }
    var TAGS = [], SOLID = [];
    function tag(c, x, y, t, col, o){ o = o || {}; var fs = o.s || (G.nar ? 12.5 : 15); c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width + 14, h = fs + 9, b = { x: x, y: y, w: w, h: h, t: t, col: col, fs: fs }; TAGS.push(b); return b; }
    function layTags(c){ // the nearest free place for each tag, so none covers another or a knob
      TAGS.forEach(function(a){ a.hx = a.x = clamp(a.x, G.x0 + a.w / 2 + 3, G.x1 - a.w / 2 - 3); a.hy = a.y = clamp(a.y, G.y0 + a.h / 2 + 2, G.y1 - a.h / 2 - 2); });
      TAGS.forEach(function(a, i){ var all = SOLID.concat(TAGS.slice(0, i)), over = function(x, y){ return all.reduce(function(z, b){ var ox = (a.w + b.w) / 2 + 4 - Math.abs(x - b.x), oy = (a.h + b.h) / 2 + 3 - Math.abs(y - b.y); return z + (ox > 0 && oy > 0 ? Math.min(ox, oy) : 0); }, 0); }, best = [over(a.x, a.y), a.x, a.y], q, k; if(!best[0]) return;
        for(q = 3; q <= 150 && best[0]; q += 4) for(k = 0; k < 24; k++){ var x = a.hx + Math.cos(k * Math.PI / 12) * q, y = a.hy + Math.sin(k * Math.PI / 12) * q; if(x < G.x0 + a.w / 2 + 2 || x > G.x1 - a.w / 2 - 2 || y < G.y0 + a.h / 2 + 2 || y > G.y1 - a.h / 2 - 2) continue; var v = over(x, y); if(v < best[0] - 0.01){ best = [v, x, y]; if(!v) break; } } a.x = best[1]; a.y = best[2]; });
      TAGS.forEach(function(a){ rr(c, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, a.h / 2); c.fillStyle = P.tag; c.fill(); c.lineWidth = 2; c.strokeStyle = a.col; c.stroke(); txt(c, a.x, a.y, a.t, { s: a.fs, fg: a.col }); }); A.tags = TAGS; A.solid = SOLID; TAGS = []; SOLID = [];
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d', { alpha: false }), g, x, y = G.rail; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      g = c.createLinearGradient(0, y - 7, 0, G.y1); g.addColorStop(0, '#8D6A43'); g.addColorStop(0.12, '#6F5030'); g.addColorStop(1, '#4A331C'); c.fillStyle = g; c.fillRect(G.x0, y - 5, G.x1 - G.x0, G.y1 - y + 5); g = c.createLinearGradient(0, y - 6, 0, y + 6); g.addColorStop(0, '#EDF3F6'); g.addColorStop(0.5, '#9FB0BA'); g.addColorStop(1, '#5D6F7A'); c.fillStyle = g; c.fillRect(G.x0, y - 5, G.x1 - G.x0, 10);
      c.strokeStyle = 'rgba(255,255,255,.75)'; for(x = -Math.floor(G.L); x <= G.R; x++){ if(G.kx < 7 && x % 5) continue; c.lineWidth = x % 10 ? 1 : 2; c.beginPath(); c.moveTo(sx(x), y + 7); c.lineTo(sx(x), y + (x % 5 ? 10 : 13)); c.stroke(); if(x % 10 === 0 && sx(x) > 12 && sx(x) < G.x1 - 16) txt(c, sx(x), y + (G.nar ? 21 : 24), String(Math.abs(x)) + (x ? '' : ' cm'), { s: G.nar ? 11 : 12.5, w: 800 }); }
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(G.x0, sy(0)); c.lineTo(G.x1, sy(0)); c.stroke();
      if(G.pn){ c.fillStyle = 'rgba(0,0,0,.28)'; if(G.under) c.fillRect(0, G.y1, G.W, G.H - G.y1); else c.fillRect(G.x1, 0, G.W - G.x1, G.H); } return v;
    }
    function post(c, x, y){ c.lineCap = 'butt'; c.lineWidth = G.nar ? 4 : 6; c.strokeStyle = '#7F919C'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, G.rail); c.stroke(); rr(c, x - 15, G.rail - 7, 30, 14, 5); c.fillStyle = '#33444F'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#0F1A21'; c.stroke(); }
    function lensArt(c){
      var x = sx(0), h = A.L * G.ky, q = S.q, t = clamp(A.p * 8, -2, 2) * (G.nar ? 7 : 10), e = G.nar ? 3 : 4; if(S.st.gone && Math.abs(A.p) < 0.004) return; post(c, x, sy(-A.L));
      if(q && q.p.type === 'lens' && !q.done){ rr(c, x - 19, sy(A.L), 38, 2 * h, 9); c.fillStyle = '#5C7380'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#D8E5EB'; c.stroke(); txt(c, x, sy(0), '?', { s: 26 }); return; }
      var ed = t < 0 ? e - t : e * 0.35, md = t < 0 ? e * 0.6 : e * 0.35 + t; c.globalAlpha = S.st.gone ? clamp(A.p * 20, 0, 1) : 1; c.beginPath(); c.moveTo(x - ed, sy(A.L)); c.lineTo(x + ed, sy(A.L)); c.quadraticCurveTo(x + 2 * md - ed, sy(0), x + ed, sy(-A.L)); c.lineTo(x - ed, sy(-A.L)); c.quadraticCurveTo(x - 2 * md + ed, sy(0), x - ed, sy(A.L)); c.closePath(); var g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, 'rgba(214,244,255,.75)'); g.addColorStop(0.5, 'rgba(140,205,228,.42)'); g.addColorStop(1, 'rgba(214,244,255,.75)'); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#E8F8FF'; c.stroke(); c.globalAlpha = 1;
    }
    function coverArt(c){
      var k = A.c.k; if(k === 'none') return; var x = sx(0) - gap(), y = A.c.y, h = A.c.h || LR, w = G.nar ? 6 : 8, seg = function(a, b, col){ if(b <= a) return; rr(c, x - w / 2, sy(b), w, (b - a) * G.ky, 2.5); c.fillStyle = col; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#F2F6F8'; c.stroke(); }, topH = k === 'card' ? h : k === 'coin' ? X.COIN : 9;
      c.save(); c.beginPath(); c.rect(G.x0, G.y0 - 4, G.x1 - G.x0, G.rail - G.y0); c.clip(); c.lineWidth = 3; c.strokeStyle = '#93A5AF'; c.beginPath(); c.moveTo(x, G.y0 - 6); c.lineTo(x, sy(y + topH)); c.stroke(); if(k === 'card') seg(y - h, y + h, '#0C1318'); else if(k === 'coin') seg(y - X.COIN, y + X.COIN, '#D8A93A'); else { seg(y + X.HOLE, y + 9, '#0C1318'); seg(y - 9, y - X.HOLE, '#0C1318'); } c.restore();
    }
    function obj(c, x, m, al){ c.save(); c.globalAlpha = al; c.translate(x, sy(0)); c.scale(m * G.ky, m * G.ky); house(c); c.restore(); }
    var DOT = {}; function dot(col){ var v = DOT[col + dpr], r = (G.nar ? 1.9 : 2.5) * dpr, c; if(v) return v; v = DOT[col + dpr] = document.createElement('canvas'); v.width = v.height = Math.ceil(2 * r + 2); c = v.getContext('2d'); c.fillStyle = col; c.beginPath(); c.arc(v.width / 2, v.height / 2, r, 0, 7); c.fill(); return v; }
    function lines(c, L, col, al){ // rays of one color: thin lines with light running along them, drawn in one go
      var v = dot(col), w = v.width / dpr, gapD = G.nar ? 20 : 26; c.globalAlpha = al * 0.6; c.strokeStyle = col; c.lineWidth = G.nar ? 1.4 : 1.9; c.lineJoin = 'bevel'; c.beginPath(); L.forEach(function(q){ q.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); }); c.stroke(); c.globalAlpha = al;
      L.forEach(function(q){ var at = A.ph % gapD, i; for(i = 1; i < q.length; i++){ var a = q[i - 1], b = q[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]); for(; at < n; at += gapD){ var x = mix(a[0], b[0], at / n), y = mix(a[1], b[1], at / n); if(x > G.x1 + 4 || y < G.y0 - 4 || y > G.rail) break; c.drawImage(v, x - w / 2, y - w / 2, w, w); } if(at < n) break; at -= n; } }); c.globalAlpha = 1;
    }
    function rays(c){
      var tabM = S.q ? !G.pn : tab === 'move', f = A.p ? 1 / A.p : Infinity, d = A.d, al = A.show, n = G.nar ? 7 : 9, q = X.img(f, d), cu = -gap() / G.kx, from = tabM ? [[TOP, LAMP]] : [[TOP, LAMP], [BOT, GRASS]], end = tabM ? G.R + 2 : A.s; if(al < 0.02) return;
      c.save(); c.beginPath(); c.rect(G.x0, G.y0, G.x1 - G.x0, G.rail - G.y0 - 6); c.clip();
      from.forEach(function(z){ if(A.mask && (z[0] > 0) === (A.mask > 0) && Math.abs(A.mask) > 0.5) return; var h = z[0], i, on = [], off = []; if(tabM && !q.none && !q.real && f !== Infinity) for(i = 0; i < n; i++){ var y0 = mix(-A.L, A.L, (i + 0.5) / n); c.beginPath(); c.moveTo(sx(0), sy(y0)); c.lineTo(sx(q.di), sy(h * q.m)); c.setLineDash([5, 6]); c.globalAlpha = al * 0.6; c.lineWidth = 1.4; c.strokeStyle = '#D9E6EC'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
        for(i = 0; i < n; i++){ var y = mix(-A.L, A.L, (i + 0.5) / n), a = [sx(-d), sy(h)]; if(X.open(A.c, y, 0, A.L)){ var e = !tabM && Math.abs(X.after(f, d, h, y, end)) > G.Sv ? G.R + 2 : end; on.push([a, [sx(0), sy(y)], [sx(e), sy(X.after(f, d, h, y, e))]]); } else off.push([a, [sx(cu), sy(h + (y - h) * (1 + cu / d))]]); }
        lines(c, off, z[1], al * 0.75); lines(c, on, z[1], al); });
      c.restore();
    }

    /* the screen: each open spot of the lens lays down one whole image, moved by b times its place on the lens */
    var SP = null, SH = { key: '', cv: document.createElement('canvas') }, TM = document.createElement('canvas');
    function sprite(){ if(SP) return SP; SP = document.createElement('canvas'); SP.width = 200; SP.height = 300; var c = SP.getContext('2d'); c.translate(100, 150); c.scale(50, 50); house(c); return SP; }
    function masked(c, w, h){ if(A.mask){ var m = Math.abs(A.mask) * h / 2; c.fillStyle = '#000'; c.fillRect(-w / 2 - 1, A.mask > 0 ? -h / 2 - 1 : h / 2 - m, w + 2, m + 1); } }
    function shot(){
      var f = A.p ? 1 / A.p : Infinity, q = X.spot(f, A.d, A.s), key = [q.k, q.b, A.c.k, A.c.y, A.c.h, A.L, A.mask, G.Sv, G.ex].join(); if(SH.key === key) return; SH.key = key; SH.free = X.share(A.c, A.L); SH.light = SH.free * A.L * A.L / LR / LR; SH.k = q.k; SH.b = q.b;
      var rh = 100, rw = 80, u = rh / (2 * G.Sv), r = A.L * Math.abs(q.b) * u; SH.sharp = r < 0.7; if(SH.sharp) return; if(r > 14){ rh = 50; rw = 40; u /= 2; r /= 2; } // a wide blur has no fine detail: a quarter of the cells
      var w = Math.max(2, Math.round(4 * Math.abs(q.k) * u)), h = Math.max(2, Math.round(6 * Math.abs(q.k) * u)), c; TM.width = w; TM.height = h; c = TM.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.scale(-1, -1); c.drawImage(sprite(), -w / 2, -h / 2, w, h); masked(c, w, h); var D = c.getImageData(0, 0, w, h).data, L = new Float32Array(w * h * 3), O = new Float32Array(rw * rh * 3), i, j; for(i = 0, j = 0; i < D.length; i += 4){ L[j++] = LIN[D[i]]; L[j++] = LIN[D[i + 1]]; L[j++] = LIN[D[i + 2]]; }
      var n = r > 40 ? 900 : r > 14 ? 260 : r > 5 ? 130 : 40, W = [], a; for(a = 0; a < n; a++){ var ra = A.L * Math.sqrt((a + 0.5) / n), y = ra * Math.cos(a * 2.399963), z = ra * Math.sin(a * 2.399963); if(X.open(A.c, y, z, A.L)) W.push([Math.round(rw / 2 - w / 2 + q.b * z * u), Math.round(rh / 2 - h / 2 - q.b * y * u)]); }
      var g = W.length ? SH.light * G.ex / W.length : 0; // the count of spots is rough, the open area is not
      W.forEach(function(o){ for(var yy = Math.max(0, -o[1]); yy < h && yy + o[1] < rh; yy++) for(var xx = Math.max(0, -o[0]), p = (yy * w + xx) * 3, t = ((yy + o[1]) * rw + xx + o[0]) * 3; xx < w && xx + o[0] < rw; xx++){ O[t++] += L[p++] * g; O[t++] += L[p++] * g; O[t++] += L[p++] * g; } });
      SH.cv.width = rw; SH.cv.height = rh; c = SH.cv.getContext('2d'); var I = c.createImageData(rw, rh); for(i = 0, j = 0; j < O.length; i += 4){ I.data[i] = 255 * Math.pow(Math.min(1, O[j++] + 0.008), 0.4545); I.data[i + 1] = 255 * Math.pow(Math.min(1, O[j++] + 0.009), 0.4545); I.data[i + 2] = 255 * Math.pow(Math.min(1, O[j++] + 0.011), 0.4545); I.data[i + 3] = 255; } c.putImageData(I, 0, 0);
    }
    function panelArt(c){
      var F = G.fr, R = G.scr, fs = G.nar ? 12.5 : 14; shot(); // the lens from the front
      var fu = F.r / Math.max(LR, A.L, S.q && S.q.p.after && S.q.p.after.L || 0); c.save(); c.beginPath(); c.arc(F.x, F.y, A.L * fu, 0, 7); var g = c.createRadialGradient(F.x - F.r * 0.3, F.y - F.r * 0.35, 3, F.x, F.y, F.r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#8FD0E8'); c.globalAlpha = clamp(Math.abs(A.p) * 20, 0, 1); c.fillStyle = g; c.fill(); c.clip(); var y = F.y - A.c.y * fu; if(A.c.k === 'card'){ var ch = (A.c.h || LR) * fu; c.fillStyle = '#0C1318'; c.fillRect(F.x - 2 * F.r, y - ch, 4 * F.r, 2 * ch); } else if(A.c.k === 'coin'){ c.beginPath(); c.arc(F.x, y, X.COIN * fu, 0, 7); c.fillStyle = '#D8A93A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6B4E14'; c.stroke(); } else if(A.c.k === 'hole'){ c.beginPath(); c.rect(F.x - 2 * F.r, F.y - 2 * F.r, 4 * F.r, 4 * F.r); c.moveTo(F.x + X.HOLE * fu, y); c.arc(F.x, y, X.HOLE * fu, 0, 2 * Math.PI, true); c.fillStyle = '#0C1318'; c.fill(); } c.restore(); c.beginPath(); c.arc(F.x, F.y, A.L * fu, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#E8F8FF'; c.stroke();
      txt(c, F.x, F.y + F.r + 14, 'Lens from the front', { s: fs, w: 800 });
      c.save(); rr(c, R.x, R.y, R.w, R.h, 7); c.clip(); c.fillStyle = '#1B1D20'; c.fillRect(R.x, R.y, R.w, R.h); if(SH.sharp){ var k = Math.abs(SH.k) * R.h / (2 * G.Sv); c.translate(R.x + R.w / 2, R.y + R.h / 2); c.scale(-1, -1); c.drawImage(sprite(), -2 * k, -3 * k, 4 * k, 6 * k); masked(c, 4 * k, 6 * k); c.fillStyle = 'rgba(24,26,29,' + (1 - Math.pow(Math.min(1, SH.light * G.ex), 0.4545)) + ')'; c.fillRect(-2 * k - 1, -3 * k - 1, 4 * k + 2, 6 * k + 2); } else { c.imageSmoothingEnabled = true; c.drawImage(SH.cv, R.x, R.y, R.w, R.h); } c.restore(); rr(c, R.x, R.y, R.w, R.h, 7); c.lineWidth = 4; c.strokeStyle = '#F4F1E6'; c.stroke();
      var ct = S.st.gone ? 'no lens' : SH.light > 1.01 ? M.fmt(SH.light, 2) + ' times the light' : X.pct(SH.light) + ' of the light', cw = G.under ? G.W * 0.6 : G.W - G.x1; c.font = '900 ' + fs + 'px ' + font; if(c.measureText('On the screen: ' + ct).width < cw - 12) ct = 'On the screen: ' + ct; txt(c, R.x + R.w / 2, R.y + R.h + 16, ct, { s: fs, w: 900, fg: '#FFE08A' });
    }
    function dim(c, a, b, t, col){ var y = G.rail - (G.nar ? 19 : 24), x0 = sx(a), x1 = sx(b); c.lineWidth = 2.4; c.strokeStyle = '#F2F6F8'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.moveTo(x0, y - 6); c.lineTo(x0, y + 6); c.moveTo(x1, y - 6); c.lineTo(x1, y + 6); c.stroke(); tag(c, (clamp(x0, G.x0, G.x1) + clamp(x1, G.x0, G.x1)) / 2, y, t, col); }
    function paint(){
      if(!G) return; var c = cx, q = S.q, st = S.st, f = A.p ? 1 / A.p : Infinity, z = X.img(f, A.d), tabM = !G.pn, vis = A.show > 0.5, type = q && q.p.type, fr = G.nar ? 12.5 : 15; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(bg, 0, 0); c.imageSmoothingEnabled = true; c.setTransform(dpr, 0, 0, dpr, 0, 0); TAGS = []; SOLID = [];
      var ox = sx(-A.d); if(tabM && !z.real) image(); post(c, ox, sy(-3)); var gl = c.createRadialGradient(ox, sy(TOP), 2, ox, sy(TOP), 2.6 * G.ky); gl.addColorStop(0, 'rgba(255,224,120,.55)'); gl.addColorStop(1, 'rgba(255,224,120,0)'); c.fillStyle = gl; c.fillRect(ox - 3 * G.ky, sy(TOP) - 3 * G.ky, 6 * G.ky, 6 * G.ky); obj(c, ox, 1, 1);
      if(A.mask){ var mh = 3 * G.ky * Math.abs(A.mask); rr(c, ox - 2.3 * G.ky, A.mask > 0 ? sy(3.1) : sy(-3.1) - mh, 4.6 * G.ky, mh, 3); c.fillStyle = '#0C1318'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#F2F6F8'; c.stroke(); }
      var scr = G.pn || type === 'sharp'; if(scr) post(c, sx(A.s), sy(-G.Sv)); rays(c); lensArt(c); coverArt(c);
      if(scr){ rr(c, sx(A.s), sy(G.Sv), G.nar ? 5 : 7, 2 * G.Sv * G.ky, 2); c.fillStyle = '#F4F1E6'; c.fill(); }
      if(tabM && z.real) image();
      function image(){ if(type === 'sharp' || !vis || z.none) return; var ix = sx(z.di), am = Math.abs(z.m), fa = clamp((9 - am) / 3, 0, 1) * A.show; c.save(); c.beginPath(); c.rect(G.x0, G.y0, G.x1 - G.x0, G.rail - G.y0 - 5); c.clip(); if(ix > -200 && ix < G.x1 + 200) obj(c, ix, z.m, fa * (z.real ? 1 : 0.62)); c.restore(); if(!z.real && f !== Infinity){ var ex = G.x1 - 26, ey = sy(0); c.beginPath(); c.moveTo(ex - 17, ey); c.quadraticCurveTo(ex, ey - 17, ex + 17, ey); c.quadraticCurveTo(ex, ey + 17, ex - 17, ey); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0F1A21'; c.stroke(); c.beginPath(); c.arc(ex - 4, ey, 6.5, 0, 7); c.fillStyle = '#2C6E8F'; c.fill(); c.beginPath(); c.arc(ex - 5, ey, 3, 0, 7); c.fillStyle = '#0F1A21'; c.fill(); SOLID.push({ x: ex, y: ey, w: 38, h: 24 }); } }
      // focal points
      if(!(type === 'lens' && !q.done) && !st.gone && f !== Infinity && Math.abs(f) < 60) [-1, 1].forEach(function(g){ var x = sx(g * Math.abs(f)); if(x < G.x0 + 4 || x > G.x1 - 4) return; c.beginPath(); c.arc(x, sy(0), G.nar ? 4 : 5.5, 0, 7); c.fillStyle = '#8FDCEB'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0F1A21'; c.stroke(); tag(c, x, sy(0) + (G.nar ? 17 : 21), 'F', P.f, { s: fr }); });
      [['object', HO], ['screen', HS], ['cover', HC]].forEach(function(k){ if(may(k[0])){ var p = where(k[0]); SOLID.push({ x: p[0], y: p[1], w: 38, h: 38 }); } });
      if(!q || type !== 'cover') dim(c, -A.d, 0, (G.nar ? '' : 'object ') + X.cm(A.d), P.obj);
      if(scr && !(type === 'cover')) dim(c, 0, A.s, (G.nar ? '' : 'screen ') + X.cm(A.s), P.cov);
      if(tabM && type !== 'sharp' && (vis || type === 'lens' && q.p.from === 'di')){ if(z.none || Math.abs(z.m) > 60) tag(c, sx(G.R * 0.62), sy(-1.5), 'no image', P.out); else { var far = sx(z.di) < G.x0 || sx(z.di) > G.x1, y2 = clamp(sy(0) - 3 * Math.abs(z.m) * G.ky - 16, G.y0 + 14, 1e4); if(z.real) dim(c, 0, Math.min(z.di, G.R), (G.nar ? '' : 'image ') + X.sgnd(z.di) + ' cm' + (far ? ' →' : ''), P.out); else if(!far) tag(c, sx(z.di), y2, (G.nar ? '' : 'image ') + X.sgnd(z.di) + ' cm', P.out); else tag(c, G.x0 + 60, y2, '← image ' + X.sgnd(z.di) + ' cm', P.out); if(vis && !far && z.real) tag(c, sx(z.di), y2, 'm = ' + X.sgnd(z.m, 2), P.out); else if(vis && !z.real) tag(c, sx(G.R * 0.4), G.y0 + 16, 'm = ' + X.sgnd(z.m, 2), P.out); } }
      if(G.pn) panelArt(c); layTags(c);
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var q = S.q, st = S.st, ph = window.innerWidth < 600, z = X.img(st.f, st.d); if(!q){ cause.set(tab === 'cover' ? X.chain1(st, ph) : X.chain2(st, ph)); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; say(cause.text()); }
      cv.setAttribute('aria-label', 'An optical bench. A small lighthouse is ' + X.cm(st.d) + ' in front of ' + (q && q.p.type === 'lens' && !q.done ? 'a lens' : 'a ' + (st.f > 0 ? 'converging' : 'diverging') + ' lens with a focal length of ' + X.sgnd(st.f) + ' cm') + '. ' + (hidden() ? '' : tab === 'cover' && !q ? 'The screen is ' + X.cm(st.s) + ' behind it. ' + X.what(st.c) + '. ' : z.none ? 'There is no image.' : 'The image is ' + (z.real ? 'real' : 'virtual') + ', at ' + X.sgnd(z.di) + ' cm, magnification ' + X.sgnd(z.m) + '.')); refLater();
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function bars(){ var q = !!S.q, st = S.st; bar.hidden = q; if(q) return; kinds.hidden = tab !== 'cover'; lensB.hidden = fb.hidden = tab === 'cover'; Object.keys(KB).forEach(function(k){ KB[k].setAttribute('aria-pressed', String(k === st.c.k)); }); [1, -1].forEach(function(k){ LB[k].setAttribute('aria-pressed', String(k * st.f > 0)); }); ft.textContent = 'f = ' + X.sgnd(st.f) + ' cm'; fm.disabled = Math.abs(st.f) <= 4; fp.disabled = Math.abs(st.f) >= 14; ub.disabled = !past.length; }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-ll-c', text: 'Drag the card down', side: 'right', at: function(){ var p = where('cover'); return [p[0] + 24, p[1]]; } });
    var cue2 = K.cue(layer, { key: 'cph-ll-o', text: 'Drag the object', side: 'above', at: function(){ return [sx(-A.d), G.rail - 40]; } });
    var tour = K.tour({ key: 'cph-ll', label: 'Show me how', steps: [
      { id: 'cover', text: 'Pull the card down over the lens. Watch the picture on the screen: does any of it go missing?', target: function(){ return tab === 'cover' ? HC : tabs.el.querySelector('[data-v="cover"]'); } },
      { id: 'screen', text: 'Slide the screen. Only where the rays from each point meet is the image sharp.', target: function(){ return tab === 'cover' ? HS : tabs.el.querySelector('[data-v="cover"]'); } },
      { id: 'object', text: 'Now move the object. Beyond F the rays meet. Inside F they never do.', target: function(){ return tab === 'move' ? HO : tabs.el.querySelector('[data-v="move"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(tab !== 'cover'){ tabs.value('cover'); setTab('cover'); cue.hide(false); } tour.start(true); }
    function setTab(v){ var was = tab; tab = v; if(S.q) return; if(was !== v) past = []; cue.hide(false); cue2.hide(false); head.purpose(WHY[v]); showSt(v === 'cover' ? E1 : E2); refHtml(); setTimeout(function(){ if(!S.q && tab === v) (v === 'cover' ? cue : cue2).show(); }, K.reduced() ? 0 : 450); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'll-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = '', q = X.img(st.f, st.d); if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (q.none ? '' : '<h3 class="ls-title-l">This lens now</h3>' + T.dataTable(['Quantity', 'Value', 'What the sign says'], [['Focal length f', X.sgnd(st.f) + ' cm', st.f > 0 ? 'converging' : 'diverging'], ['Object distance dₒ', X.sgnd(st.d) + ' cm', 'a real object'], ['Image distance dᵢ', X.sgnd(q.di) + ' cm', q.real ? 'real, behind the lens' : 'virtual, on the object’s side'], ['Magnification m', X.sgnd(q.m), q.m > 0 ? 'upright' : 'upside down']]));
      ref.innerHTML = o + '<h3 class="ls-title-l">The rules</h3><p><b>Where:</b> 1/f = 1/dₒ + 1/dᵢ</p><p><b>How large:</b> m = hᵢ/hₒ = −dᵢ/dₒ</p><p>The signs are those of the curved mirrors. f is positive for a converging lens, dᵢ is positive for a real image, and m is negative for an upside down one.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Yellow rays leave the lamp of the lighthouse, green ones the grass. Each point really sends light everywhere. Only rays that aim at the lens are drawn.</p><p>Dashed lines are not light. They show where rays seem to come from.</p><p>On the screen, each open spot of the lens lays down one whole image. In focus they all fall on the same place. Out of focus they do not line up, and that is the blur.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The lens is thin and ideal: it bends once, and every ray obeys the equation. Heights are stretched compared with distances. The screen is shown for an eye that has got used to the dark, so half of the light looks more than half as bright. A larger image is also dimmer in life. The picture leaves that out, and the percent compares only with the open lens.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same bench */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'll-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, first: null }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function showSt(st){ S.st = st; fresh = true; bars(); names(); G = null; layout(true); words(); run(); }
    var ROWS = [['a', 'Kind', [['real', 'Real'], ['virtual', 'Virtual']]], ['b', 'Way up', [['upright', 'Upright'], ['upside down', 'Upside down']]], ['c', 'Size', [['larger', 'Larger'], ['smaller', 'Smaller']]]];
    function openQ(){
      var q = S.q, p = q.p; q.show = false; if(!q.st) q.st = X.clone(p.st);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; showSt(q.st);
      var form = el('form', 'll-form'), msg = el('div', 'll-msg'), sl = el('ol', 'll-sol'), act = el('div', 'll-act'), ops = [], segs = {}, inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); for(var k in segs) segs[k].classList.remove('is-no'); };
      if(p.num){ num = el('label', 'll-num', '<span class="ll-lab">' + p.num.lab + '</span><span class="ll-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.num.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.type === 'kind') ROWS.forEach(function(r){ var f = segs[r[0]] = el('fieldset', 'll-row', '<legend>' + r[1] + '</legend><div class="ll-segb">' + r[2].map(function(o){ return '<label class="ll-so"><input type="radio" name="ll-' + r[0] + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>'; }).join('') + '</div>'); form.appendChild(f); });
      if(p.options){ var fs = el('fieldset', 'll-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'll-op', '<input type="radio" name="ll-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ll-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function on(f){ var z = f.querySelector('input:checked'); return z ? z.value : null; }
      function answer(){ if(p.type === 'kind') return { a: on(segs.a), b: on(segs.b), c: on(segs.c) }; if(inp) return inp.value; if(p.options) return on(form); return q.moved ? p.type === 'sharp' ? S.st.s : S.st.d : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.map(esc).join('</li><li>') + '</li></ul>' : esc(v.why[0])) + '</div>'; if(num) num.classList.add('is-no'); for(var k in segs) segs[k].classList.toggle('is-no', !!v.bad[k]); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(/sharp|aim/.test(p.type)){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.sgnd(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        for(var k in segs){ segs[k].querySelectorAll('input').forEach(function(z){ z.checked = z.value === p.key[k]; z.disabled = true; }); segs[k].classList.remove('is-no'); segs[k].classList.add('is-ok'); }
        // now the bench plays the answer
        var fr = X.clone(A); if(p.type === 'cover') S.st = X.clone(p.after); if(p.type === 'sharp') S.st.s = p.key; if(p.type === 'aim') S.st.d = p.key; q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'sharp' ? X.cm(p.key) + ' behind the lens' : p.type === 'aim' ? X.cm(p.key) + ' from the lens' : p.type === 'kind' ? p.key.a + ', ' + p.key.b + ', ' + p.key.c : p.num ? X.sgnd(p.key) + ' ' + p.num.unit : p.options.filter(function(z){ return z.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'll-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        bars(); q.place(); if(p.type === 'sharp') G = null; layout(true); if(!K.reduced()){ A.show = fr.show; A.d = fr.d; A.s = fr.s; A.p = fr.p; A.c = fr.c; } change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'll-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); showSt(E1); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__ll = { paint: paint, S: S, A: A, SH: SH, G: function(){ return G; }, sx: sx, sy: sy, where: where, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, set: function(st, t){ tab = t || tab; if(tab === 'cover') E1 = st; else E2 = st; showSt(st); } };
  });
})();
