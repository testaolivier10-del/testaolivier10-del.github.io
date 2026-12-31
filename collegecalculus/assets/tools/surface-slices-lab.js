/* Surface Slices Lab (collegecalculus/tools/surface-slices-lab.html): docs/tools-v2-surface-slices-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: hold one letter still, and the surface becomes a curve you know. A thin porcelain shell stands in a scanner; a sheet of light on
   rails (drag it) marks the curve where it meets the shell, and the same curve lies flat on graph paper beside it. "Scan it" lets the light
   run from end to end and leaves a curve at each step, until the curves alone show the surface.

   S is the state; A is what the picture shows now. Colors belong to the letter you hold: x red, y green, z blue. Model:
   CclMath.surfaceSlicesLab. 3D: CclSolid (the shell is cut exactly at the light, so the half in front of it can be made see-through).
   Kit: LevlKit2 on the Tool Studio; Test yourself: CclQuiz. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2, Q = window.CclQuiz, D3 = window.CclSolid, X = M && M.surfaceSlicesLab;
  if(!T || !X || !Q || !D3) return;
  var SLUG = 'surface-slices-lab', num = X.num, L = X.L, TAU = 2 * Math.PI, COL = [[194, 38, 59], [27, 122, 66], [28, 98, 178]], HEX = COL.map(function(c){ return D3.css(c); }), FROM = ['from the right', 'from the front', 'from above'];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = { light: { w0: '#DCE4EE', w1: '#B9C7D8', seam: 'rgba(50,72,104,.12)', b0: '#D9A768', b1: '#B57D3E', edge: '#8A5A26', paper: '#FFFDF6', grid: '#D8E3E6', ink: '#12212C', out: [246, 236, 216], inn: [236, 212, 176], line: 'rgba(120,88,48,.20)', rim: '#8A6638', plate: [104, 118, 134], etch: 'rgba(255,255,255,.34)' },
    dark: { w0: '#1D2735', w1: '#111924', seam: 'rgba(160,190,225,.08)', b0: '#7A5830', b1: '#553B1C', edge: '#38260F', paper: '#1A2830', grid: '#2B3D47', ink: '#EEF3F5', out: [226, 214, 192], inn: [196, 170, 134], line: 'rgba(80,56,26,.28)', rim: '#F0D9B0', plate: [66, 78, 92], etch: 'rgba(255,255,255,.2)' } }, P;
  var DARKC = ['#FF9FAD', '#7FE0A4', '#93C4F5'];
  function ink(i){ return dark() ? DARKC[i] : HEX[i]; }
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function grad(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', id: 'bowl', i: 2, c: 4, scan: {}, q: null }, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null;
    function fig(){ return S.q ? S.q.p.F : X.CASES.filter(function(f){ return f.id === S.id; })[0]; }
    function dir(){ return S.q ? S.q.p.i : S.i; }

    /* ---- the stage */
    var stage = el('div', 'ss-stage'), head = K.head({ purpose: 'Hold one letter still, and the surface becomes a curve you know.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ss-scene', '<svg class="ss-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ss-cv" role="img"></canvas><div class="ss-turn" tabindex="0" role="img" aria-label="The surface. Arrow keys turn it, Home turns it back."></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), pad = scene.querySelector('.ss-turn'), layer = K.layer(scene);
    var below = el('div', 'cq-below'); below.hidden = true;
    var form = el('div', 'ss-form'), cause = K.cause({ label: 'What this slice shows' }), why = el('div', 'ss-why'); why.appendChild(form); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var bar = el('div', 'ss-bar'), bot = el('div', 'ss-bot'); scene.appendChild(bar); scene.appendChild(bot);
    var lab = el('label', 'ss-from', '<span class="tk2-sr">Surface</span>'), sel = el('select', 'ss-sel'); lab.appendChild(sel); bar.appendChild(lab); sel.innerHTML = X.CASES.map(function(f){ return '<option value="' + f.id + '">' + f.label + '</option>'; }).join('');
    sel.addEventListener('change', function(){ keep(); S.id = sel.value; S.c = fig().at[S.i]; S.scan = {}; first(); change('new'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'surface-' + S.id }); });
    var seg = el('div', 'ss-seg'), SB = []; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Letter you hold still'); L.forEach(function(h, i){ var b = el('button', 'ss-s is-' + h, '<span class="ss-hold">Hold </span><i>' + h + '</i>'); b.type = 'button'; SB.push(b); seg.appendChild(b); b.addEventListener('click', function(){ if(S.i === i) return; keep(); S.i = i; S.c = fig().at[i]; first(); tour.did('dir'); change('turn'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'hold-' + h }); }); }); bar.appendChild(seg);
    var ub = el('button', 'ss-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; var p = past.pop(), nw = p.id !== S.id, tu = p.i !== S.i; S.id = p.id; S.i = p.i; S.c = p.c; S.scan = p.scan; first(); change(nw ? 'new' : tu ? 'turn' : 'back'); });
    var go2 = el('button', 'ss-b ss-scan'); go2.type = 'button'; bot.appendChild(go2);
    go2.addEventListener('click', function(){ keep(); first(); if(S.scan[S.i]){ S.scan = {}; A.run = null; change('shell'); return; } S.scan = clone(S.scan); S.scan[S.i] = 1; tour.did('scan'); A.run = K.reduced() ? null : { t: 0, i: S.i }; change('scan'); T.event('collegecalculus-tool-set', { tool: SLUG, what: 'scan' }); });
    function clone(o){ var z = {}, k; for(k in o) z[k] = o[k]; return z; }
    function keep(){ A.run = null; past.push({ id: S.id, i: S.i, c: S.c, scan: S.scan }); if(past.length > 80) past.shift(); }
    function first(){ cue.hide(true); }

    /* ---- the light's knob, on the rail of the letter you hold */
    var W = K.handle(layer, { key: 'ccl-ss-light', label: 'Place of the light', value: S.c, step: 0.01, chip: false,
      at: function(v){ if(!G || !G.box) return [0, 0]; var p = V.at(rail(S.i, v)); return [p[0], p[1]]; }, dir: function(){ if(!G || !G.box) return 0; var r = X.range(fig(), S.i), a = V.at(rail(S.i, r[0])), b = V.at(rail(S.i, r[1])); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      pick: function(x, y){ var r = X.range(fig(), S.i), a = V.at(rail(S.i, r[0])), b = V.at(rail(S.i, r[1])), ux = b[0] - a[0], uy = b[1] - a[1], w = (x - a[0]) * ux + (y - a[1]) * uy, lo = r[0], hi = r[1]; for(var n = 0; n < 30; n++){ var m = (lo + hi) / 2, p = V.at(rail(S.i, m)); if((p[0] - a[0]) * ux + (p[1] - a[1]) * uy < w) lo = m; else hi = m; } return snap((lo + hi) / 2); },
      keys: function(v, k, big){ var d = 0.1 * (big ? 10 : 1), r = X.range(fig(), S.i); if(k === 'ArrowRight' || k === 'ArrowUp') return snap(v + d); if(k === 'ArrowLeft' || k === 'ArrowDown') return snap(v - d); if(k === 'Home') return snap(r[0]); if(k === 'End') return snap(r[1]); return undefined; },
      valuetext: function(v){ return L[S.i] + ' = ' + num(v) + ', ' + X.SAY[X.cut(fig(), S.i, v).name]; }, tag: function(){ return ''; },
      onStart: function(){ keep(); }, onInput: function(v){ S.c = A.c = v; first(); tour.did('light'); words(); ub.disabled = false; run(); }, onEnd: function(){ var p = past[past.length - 1]; if(p && p.c === S.c && p.i === S.i && p.id === S.id) past.pop(); ub.disabled = !past.length; T.event('collegecalculus-tool-set', { tool: SLUG, what: 'light' }); } });
    W.el.classList.add('ss-knob');
    function snap(v){ var r = X.range(fig(), S.i), a = Math.ceil(r[0] * 10 - 1e-9) / 10, b = Math.floor(r[1] * 10 + 1e-9) / 10; return +clamp(Math.round(v * 10) / 10, a, b).toFixed(1) + 0; }
    scene.addEventListener('pointerdown', function(e){ // a press on the frame of light or near its rail takes it, so the student need not hit the knob
      if(S.q || !G || !G.box || e.button || e.target !== pad) return; var r = scene.getBoundingClientRect(), k = r.width / G.W, p = [(e.clientX - r.left) / k, (e.clientY - r.top) / k], f = frame3(S.i, S.c).map(function(z){ return V.at(z); }), hit = f.some(function(a, j){ return seg2(p, a, f[(j + 1) % 4]) < 13; }); if(hit){ e.stopPropagation(); W.grab(e); }
    }, true);
    function seg2(p, a, b){ var x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 460) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 480 : 430) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 116 : 150)), ph ? 520 : 480, ph ? 620 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, q = !!S.q, top = q ? 8 : g.nar ? 108 : 62, foot = q ? 6 : 8;
      if(g.nar){ var hb = Math.round((h - top - foot) * 0.59); g.S = [4, top, w - 4, top + hb - (q ? 0 : 0)]; g.B = [8, top + hb + 6, w - 8, h - foot]; } else { var bw = Math.round(w * (w > 1100 ? 0.40 : 0.41)); g.S = [10, top, w - bw - 18, h - (q ? 8 : 12)]; g.B = [w - bw - 8, q ? 12 : 14, w - 14, h - 14]; }
      G = g; bg = null; geometry(); pad.style.left = g.S[0] + 'px'; pad.style.top = g.S[1] + 'px'; pad.style.width = g.S[2] - g.S[0] + 'px'; pad.style.height = g.S[3] - g.S[1] + 'px'; bot.style.left = g.S[0] + (g.nar ? 3 : 4) + 'px'; bot.style.top = g.S[3] - (g.nar ? 42 : 46) + 'px'; if(fresh){ fresh = false; snapA(); } W.place(); if(cue.active()) cue.place(); paint();
    }

    /* ---- the space of the surface. World: x right, z up, y away from you; each letter with its own scale F.sc */
    var V = D3.view({ far: 6 }), HOME = [-0.62, 0.42], U = { yaw: HOME[0], pitch: HOME[1] };
    function w3(p){ var f = G.F.sc; return [p[0] * f[0], p[2] * f[2], -p[1] * f[1]]; }
    function geometry(){
      var F = fig(), g = G, R = [0, 1, 2].map(function(i){ return X.range(F, i); }), d = Math.max.apply(null, R.map(function(r, i){ return (r[1] - r[0]) * F.sc[i]; })), m = [0, 1, 2].map(function(i){ return 0.07 * d / F.sc[i]; }), pts = [], i, j, k; g.F = F; g.R = R; g.m = m; g.d = d; g.zb = R[2][0] - 0.5 * m[2];
      g.lo = [0, 1, 2].map(function(i){ return R[i][0] - m[i]; }); g.hi = [0, 1, 2].map(function(i){ return R[i][1] + m[i]; }); g.box = 1; g.N = X.grid(F);
      for(i = 0; i < 2; i++) for(j = 0; j < 2; j++) for(k = 0; k < 2; k++) pts.push(w3([i ? g.hi[0] : g.lo[0], j ? g.hi[1] : g.lo[1], k ? g.hi[2] : g.zb - 1.1 * m[2]])); g.pts = pts; aim();
    }
    function aim(){ var g = G, n = g.nar; V.yaw = U.yaw; V.pitch = U.pitch; V.use(V.fit(g.pts, [g.S[0] + (n ? 24 : 40), g.S[1] + (n ? 24 : 26), g.S[2] - (n ? 32 : 42), g.S[3] - (n ? 40 : 48)])); }
    function rail(i, v){ var g = G, p = i === 0 ? [v, g.lo[1], g.zb] : i === 1 ? [g.hi[0], v, g.zb] : [g.lo[0], g.lo[1], v]; return w3(p); }
    function frame3(i, c){ var g = G, a = X.other(i), lo = [g.lo[0], g.lo[1], g.zb], hi = g.hi; return [[0, 0], [1, 0], [1, 1], [0, 1]].map(function(q){ var p = [0, 0, 0]; p[i] = c; p[a[0]] = q[0] ? hi[a[0]] : lo[a[0]]; p[a[1]] = q[1] ? hi[a[1]] : lo[a[1]]; return w3(p); }); }

    /* ================================================================ what moves */
    var A = { c: 4, i: 2, on: 1, fly: 1, big: 1, ghost: 0, run: null, tags: [], t: 0, j: 0 }, raf = 0, last = 0, seen = true, fresh = true;
    function hush(){ return !!S.q && !S.q.show && !S.q.done; }
    function shellOn(){ return !hush() || false; }
    function snapA(){ A.c = S.q ? S.q.p.c : S.c; A.i = dir(); A.on = 1; A.fly = 1; A.big = 1; A.ghost = scanned() ? 1 : 0; A.run = null; A.j = 1; }
    function scanned(){ return !S.q && Object.keys(S.scan).length > 0; }
    function change(what){
      if(what === 'new' && G){ geometry(); A.big = 0; } if(what === 'new' || what === 'turn'){ A.on = 0; A.fly = 0; A.c = S.c; A.i = S.i; A.run = null; }
      sel.value = S.id; SB.forEach(function(b, i){ b.setAttribute('aria-pressed', String(i === S.i)); }); W.value(S.c); W.hide(!!S.q); W.el.setAttribute('data-hold', L[S.i]); ub.disabled = !past.length; buttons(); if(K.reduced()) snapA(); words(); W.place(); if(K.reduced()) paint(); else run(); refLater();
    }
    function buttons(){ go2.textContent = S.scan[S.i] ? 'Show the shell' : 'Scan it'; }
    function run(){ if(!G) return; if(K.reduced()){ snapA(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function step(a, b, d){ return Math.abs(a - b) <= d ? b : a + (b > a ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var d = last ? Math.min(0.05, (t - last) / 1000) : 0.016, goal = S.q ? S.q.p.c : S.c, R = X.range(fig(), dir()), sp = (R[1] - R[0]); last = t; A.t += d; A.big = step(A.big, 1, d / 0.6); A.on = step(A.on, 1, d / 0.35); if(A.on >= 1) A.fly = step(A.fly, 1, d / 0.95); A.ghost = step(A.ghost, scanned() ? 1 : 0, d / 0.7); A.j = step(A.j, 1, d / 0.8);
      if(A.run){ A.run.t += d / 4.4; if(A.run.t >= 1){ A.run = null; words(); } else A.c = mix(R[0], R[1], smooth(A.run.t) * 0.35 + A.run.t * 0.65); } else if(A.c !== goal) A.c = Math.abs(A.c - goal) < sp * 0.004 ? goal : mix(A.c, goal, 1 - Math.exp(-d * 9));
      if(A.run || A.c !== goal) W.value(A.run ? A.c : S.c); if(!S.q && !A.run && A.c !== goal){ var kv = V.at(rail(S.i, A.c)); kv = 0; } paint(); if(A.run || A.c !== goal || A.big < 1 || A.on < 1 || A.fly < 1 || A.j < 1 || A.ghost !== (scanned() ? 1 : 0)) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ the picture */
    function drawBg(){
      var v = document.createElement('canvas'), b = v.getContext('2d'), g = G, i, y0 = g.nar ? g.S[1] + (g.S[3] - g.S[1]) * 0.66 : g.H * 0.68; v.width = cv.width; v.height = cv.height; b.scale(dpr, dpr);
      b.fillStyle = grad(b, 0, 0, 0, y0, [[0, P.w0], [1, P.w1]]); b.fillRect(0, 0, g.W, g.H); b.strokeStyle = P.seam; b.lineWidth = 2; for(i = 1; i * 150 < g.W; i++){ b.beginPath(); b.moveTo(i * 150, 0); b.lineTo(i * 150, y0); b.stroke(); }
      b.fillStyle = grad(b, 0, y0, 0, g.H, [[0, P.b0], [1, P.b1]]); b.fillRect(0, y0, g.W, g.H - y0); b.fillStyle = P.edge; b.globalAlpha = 0.5; b.fillRect(0, y0, g.W, 3); b.globalAlpha = 0.15; b.strokeStyle = P.edge; for(i = 0; i < 9; i++){ var yy = y0 + 12 + i * (g.H - y0) / 9; b.beginPath(); b.moveTo(0, yy); b.bezierCurveTo(g.W * 0.3, yy + 7 * Math.sin(i * 2), g.W * 0.6, yy - 8 * Math.cos(i), g.W, yy + 4); b.lineWidth = 1 + (i % 3); b.stroke(); } b.globalAlpha = 1;
      sheets().forEach(function(z){ var B = z.box, f = g.nar ? 5 : 7; b.save(); b.shadowColor = 'rgba(8,24,34,.36)'; b.shadowBlur = 16; b.shadowOffsetY = 6; rr(b, B[0], B[1], B[2] - B[0], B[3] - B[1], 12); b.fillStyle = grad(b, 0, B[1], 0, B[3], [[0, '#B98A50'], [1, '#8D5F2C']]); b.fill(); b.restore(); rr(b, B[0] + f, B[1] + f, B[2] - B[0] - 2 * f, B[3] - B[1] - 2 * f, 5); b.fillStyle = P.paper; b.fill(); });
      return v;
    }
    function sheets(){ // one paper; three small ones where a problem gives three slices
      var B = G.B; if(!(S.q && S.q.p.type === 'which')) return [{ box: B, i: dir() }]; return [0, 1, 2].map(function(i){ var w = (B[2] - B[0] - 12) / 3, h = (B[3] - B[1] - 12) / 3; return { i: i, small: 1, box: G.nar ? [B[0] + i * (w + 6), B[1], B[0] + i * (w + 6) + w, B[3]] : [B[0], B[1] + i * (h + 6), B[2], B[1] + i * (h + 6) + h] }; });
    }
    function txt(b, x, y, t, o){ o = o || {}; b.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; b.textAlign = o.al || 'center'; b.textBaseline = 'middle'; if(o.halo){ b.lineJoin = 'round'; b.lineWidth = 4; b.strokeStyle = o.halo; b.strokeText(t, x, y); } b.fillStyle = o.fg || P.ink; b.fillText(t, x, y); }
    function pill(b, x, y, t, i, R, o){
      o = o || {}; var fs = o.s || (G.nar ? 13 : 15), h = fs + 10, w, box; b.font = '900 ' + fs + 'px ' + font; w = b.measureText(t).width + 16; box = [clamp(x - (o.al === 'left' ? 0 : o.al === 'right' ? w : w / 2), R[0], R[2] - w), clamp(y - h / 2, R[1], R[3] - h), w, h]; rr(b, box[0], box[1], w, h, h / 2); b.fillStyle = o.solid ? HEX[i] : P.paper; b.fill(); b.lineWidth = 2; b.strokeStyle = o.solid ? '#fff' : ink(i); b.stroke(); txt(b, box[0] + w / 2, box[1] + h / 2 + 0.5, t, { s: fs, w: 900, fg: o.solid ? '#fff' : ink(i) }); A.tags.push(box); return box;
    }
    function stroke(b, q, css, w, al){ b.globalAlpha = al == null ? 1 : al; b.strokeStyle = css; b.lineWidth = w; b.lineCap = b.lineJoin = 'round'; b.beginPath(); q.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.stroke(); b.globalAlpha = 1; }
    function dot(b, p, r, css){ b.beginPath(); b.arc(p[0], p[1], r, 0, 7); b.fillStyle = css; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); }
    function arrow(b, x0, y0, x1, y1, col, w){ var l = Math.hypot(x1 - x0, y1 - y0), h = Math.min(12, l * 0.4), x = l ? (x1 - x0) / l : 1, y = l ? (y1 - y0) / l : 0; if(l < 3) return; stroke(b, [[x0 + x * h * 0.7, y0 + y * h * 0.7], [x1 - x * h * 0.7, y1 - y * h * 0.7]], col, w); [[x0, y0, -1], [x1, y1, 1]].forEach(function(q){ b.beginPath(); b.moveTo(q[0], q[1]); b.lineTo(q[0] - q[2] * x * h - y * h * 0.5, q[1] - q[2] * y * h + x * h * 0.5); b.lineTo(q[0] - q[2] * x * h + y * h * 0.5, q[1] - q[2] * y * h - x * h * 0.5); b.closePath(); b.fillStyle = col; b.fill(); }); }

    function floor(b){ // the base plate with its etched grid, the shell's shadow and the stand
      var g = G, Z = D3.scene(V), a = g.lo, c = g.hi, z0 = g.zb - 0.02 * g.d / g.F.sc[2], th = 0.95 * g.m[2], e = function(x, y, z){ return w3([x, y, z == null ? z0 : z]); }, i, k; [[1.6, 0.10, 12], [1.2, 0.13, 7], [0.9, 0.16, 3]].forEach(function(q){ b.fillStyle = 'rgba(30,14,0,' + q[1] + ')'; b.beginPath(); [[a[0], a[1]], [c[0], a[1]], [c[0], c[1]], [a[0], c[1]]].forEach(function(p, j){ var x = j === 1 || j === 2 ? 1 : -1, y = j > 1 ? 1 : -1, t = V.at(e(p[0] + x * q[0] * g.m[0], p[1] + y * q[0] * g.m[1], z0 - th)); if(j) b.lineTo(t[0], t[1] + q[2]); else b.moveTo(t[0], t[1] + q[2]); }); b.closePath(); b.fill(); });
      var ex = 0.6 * g.m[0], ey = 0.6 * g.m[1], o = e(a[0] - ex, a[1] - ey, z0 - th), A1 = D3.sub(e(c[0] + ex, a[1] - ey, z0 - th), o), B1 = D3.sub(e(a[0] - ex, c[1] + ey, z0 - th), o), C1 = D3.sub(e(a[0] - ex, a[1] - ey, z0), o); Z.box(o, A1, B1, C1, P.plate, { edge: 'rgba(255,255,255,.22)' }); Z.paint(b);
      var sx = X.nice((g.R[0][1] - g.R[0][0]) / 6), sy = X.nice((g.R[1][1] - g.R[1][0]) / 6); for(k = Math.ceil(g.R[0][0] / sx); k * sx <= g.R[0][1] + 1e-9; k++) Z.line(e(k * sx, a[1]), e(k * sx, c[1]), P.etch, k ? 1 : 2); for(k = Math.ceil(g.R[1][0] / sy); k * sy <= g.R[1][1] + 1e-9; k++) Z.line(e(a[0], k * sy), e(c[0], k * sy), P.etch, k ? 1 : 2); Z.paint(b);
      if(!shellOn()) return; b.save(); b.globalAlpha = (1 - 0.75 * A.ghost) * smooth(A.big); var l = g.F.lim, r0 = V.at(e((l[0][0] + l[0][1]) / 2, (l[1][0] + l[1][1]) / 2)), n = [], t; for(t = 0; t < 28; t++) n.push(V.at(e((l[0][0] + l[0][1]) / 2 + (l[0][1] - l[0][0]) * 0.46 * Math.cos(TAU * t / 28), (l[1][0] + l[1][1]) / 2 + (l[1][1] - l[1][0]) * 0.46 * Math.sin(TAU * t / 28)))); b.beginPath(); n.forEach(function(p, j){ if(j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.closePath(); b.fillStyle = 'rgba(12,18,28,.26)'; b.fill(); b.restore();
      var k0 = g.F.kind, up = k0 === 'ell' || k0 === 'para' && g.F.ax === 2 && g.F.W > g.F.k / g.F.ln[2]; if(up){ var ct = w3([0, 0, 0]), F3 = D3.frame([ct[0], w3([0, 0, z0])[1], ct[2]], [0, 1, 0], [1, 0, 0]), hh = w3([0, 0, l[2][0]])[1] - w3([0, 0, z0])[1]; Z.ring(F3, { r0: 0.075 * g.d, r1: 0.1 * g.d, h0: 0, h1: Math.max(0.01, hh) + 0.012 * g.d, color: [150, 164, 178], n: 26 }); Z.paint(b); }
    }
    function clip(p, i, c, sgn){ // the part of a polygon where sgn (p[i] - c) >= 0
      var o = [], j; for(j = 0; j < p.length; j++){ var a = p[j], b = p[(j + 1) % p.length], x = sgn * (a[i] - c), y = sgn * (b[i] - c); if(x >= 0) o.push(a); if(x * y < 0){ var t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } } return o;
    }
    function shell(Z, i, c, lit){ // the surface as thin faces, cut at the light
      var g = G, F = g.F, sc = F.sc, ax = [0, 0, 0]; ax[i] = 1; var eye = V.dir(w3n(ax))[2], big = smooth(A.big), gh = mix(1, 0.10, smooth(A.ghost)) * smooth(A.j), near = eye >= 0 ? 1 : -1, sol = clamp(Math.abs(eye) * 3, 0, 1), aN = lit ? mix(1, 0.22, sol) : 1; function w3n(v){ return [v[0], v[2], -v[1]]; }
      if(gh < 0.02) return; g.N.forEach(function(M0){ for(var a = 0; a + 1 < M0.length; a++) for(var b = 0; b + 1 < M0[a].length; b++){ var f = [M0[a][b], M0[a + 1][b], M0[a + 1][b + 1], M0[a][b + 1]], m = [0, 1, 2].map(function(k){ return (f[0][k] + f[1][k] + f[2][k] + f[3][k]) / 4; }), n = [0, 1, 2].map(function(k){ return (2 * F.sq[k] * m[k] + F.ln[k]) / sc[k]; }), out = V.dir(w3n(n))[2] >= 0, col = out ? P.out : P.inn;
        [1, -1].forEach(function(sg){ var q = lit ? clip(f, i, c, sg) : sg > 0 ? f : []; if(q.length < 3) return; var al = gh * (sg === near ? aN : 1), d = 0; if(lit) Z.layer = sg === near ? 3 : 1; q = q.map(function(p){ return w3(big < 1 ? [mid(0, p[0], big), mid(1, p[1], big), mid(2, p[2], big)] : p); }); for(d = q.length - 1; d > 0; d--) if(D3.len(D3.sub(q[d], q[d - 1])) < 1e-9) q.splice(d, 1); if(q.length > 2) Z.face(q, col, { two: true, alpha: al < 0.995 ? al : undefined, edge: al > 0.5 ? P.line : undefined, ew: 0.9 }); }); } });
      // the rims where the picture stops
      if(big >= 1) rims(F).forEach(function(q){ for(var k = 1; k < q.length; k++){ var m = (q[k][i] + q[k - 1][i]) / 2, sd = m >= c ? 1 : -1; Z.layer = lit ? (sd === near ? 3 : 1) : 1; Z.line(w3(q[k - 1]), w3(q[k]), P.rim, G.nar ? 1.6 : 2.2, { alpha: gh * (lit && sd === near ? Math.max(0.5, aN) : 1), lift: 0.01 * g.d }); } }); Z.layer = 0;
    }
    function mid(i, v, t){ var l = G.F.lim[i], c = i === 2 ? l[0] : (l[0] + l[1]) / 2; return mix(c, v, t); }
    function rims(F){ if(G.rm && G.rmF === F && G.rmN === G.N) return G.rm; var o = []; G.N.forEach(function(M0){ var e = [M0.map(function(r){ return r[0]; }), M0.map(function(r){ return r[r.length - 1]; })]; if(/saddle|gutter|sheets/.test(F.kind)) e.push(M0[0], M0[M0.length - 1]); e.forEach(function(q){ var l = 0, k; for(k = 1; k < q.length; k++) l += Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1], q[k][2] - q[k - 1][2]); if(l > 1e-6) o.push(q); }); }); G.rm = o; G.rmF = F; G.rmN = G.N; return o; }
    function curve3(b, sl, o){ // a glowing curve in space
      var col = HEX[sl.i], w = G.nar ? 3.6 : 4.8; sl.polys.forEach(function(q){ var p = q.map(function(z){ return V.at(w3(z)); }); if(q.length < 2){ dot(b, p[0], o.thin ? 3.5 : 7, col); return; } if(o.thin){ for(var k = 0; k + 1 < p.length; k += 4){ var part = p.slice(k, k + 5), dp = clamp(0.5 + part[0][2] / (1.2 * G.d), 0, 1); stroke(b, part, dark() ? DARKC[sl.i] : col, G.nar ? 1.8 : 2.4, mix(0.4, 1, dp) * o.al); } return; } stroke(b, p, col, w + 8, 0.22 * o.al); stroke(b, p, '#fff', w + 2.4, 0.9 * o.al); stroke(b, p, col, w, o.al); });
    }
    function lightOn(){ return !(S.q && (S.q.p.blank || S.q.p.type === 'which') && !S.q.done) && !(S.q && S.q.p.type === 'which'); }
    function light(Z, i, c){ // the sheet of light in its steel frame
      var f = frame3(i, c), on = smooth(A.on), col = COL[i]; Z.layer = 2; Z.face(f, col, { two: true, flat: true, alpha: (dark() ? 0.2 : 0.13) * on }); f.forEach(function(p, j){ var q = f[(j + 1) % 4]; Z.line(p, q, 'rgba(34,46,58,' + on + ')', G.nar ? 6 : 9, { cap: 'round' }); }); Z.layer = 2.5; f.forEach(function(p, j){ var q = f[(j + 1) % 4]; Z.line(p, q, 'rgba(190,204,216,' + on + ')', G.nar ? 3 : 5, { cap: 'round' }); }); Z.layer = 2.6; f.forEach(function(p, j){ Z.line(p, f[(j + 1) % 4], D3.css(col, on), G.nar ? 1.6 : 2.4, {}); });
    }
    var MOTE = []; (function(){ var r = M.rng(77), k; for(k = 0; k < 90; k++) MOTE.push([r(), r(), r(), r()]); })();
    function motes(b, i, c){ var g = G, w = 0.022 * (g.hi[i] - g.lo[i]); MOTE.forEach(function(q){ var p = [0, 1, 2].map(function(k){ return mix(g.lo[k], g.hi[k], q[k]); }), d = Math.abs(p[i] - c) / w; if(d >= 1) return; var z = V.at(w3(p)); b.globalAlpha = (1 - d) * 0.9; b.beginPath(); b.arc(z[0], z[1], 1 + 1.6 * q[3], 0, 7); b.fillStyle = '#fff'; b.fill(); b.globalAlpha = 1; }); }
    function rails(b, front){
      var g = G, h = dir(), n = g.nar, i; for(i = 0; i < 3; i++){ var a = V.at(rail(i, g.lo[i])), c = V.at(rail(i, g.hi[i])), on = i === h && lightOn(); if((i !== 2) !== front) continue; stroke(b, [a, c], '#2A3742', on ? (n ? 6 : 8) : 4); stroke(b, [a, c], on ? '#D5DEE6' : '#9AAAB6', on ? (n ? 3 : 4.4) : 1.8);
        var q0 = V.at(rail(i, g.R[i][0])), q1 = V.at(rail(i, g.R[i][1])), ql = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, fr = on || i === 0 && h === 1 ? (n ? 36 : 40) / Math.max(Math.abs(q1[0] - q0[0]), Math.abs(q1[1] - q0[1])) * ql : n ? 21 : 27, lx = q1[0] + (q1[0] - q0[0]) / ql * fr, ly = q1[1] + (q1[1] - q0[1]) / ql * fr; if(i === 0) ly += 17; b.beginPath(); b.arc(lx, ly, n ? 10 : 13, 0, 7); b.fillStyle = HEX[i]; b.fill(); b.lineWidth = 2; b.strokeStyle = '#fff'; b.stroke(); txt(b, lx, ly + 0.5, L[i], { s: n ? 14 : 17, w: 900, fg: '#fff' }); A.tags.push([lx - (n ? 10 : 13), ly - (n ? 10 : 13), n ? 20 : 26, n ? 20 : 26, 'axis']);
        var r = g.R[i], st = X.nice((r[1] - r[0]) / (on ? (n ? 4 : 6) : n ? 2.4 : 3.2)), k, dx = i === 0 ? -0.62 : i === 1 ? 0.62 : -1, dy = i === 2 ? 0 : 0.8, off = on ? (n ? 21 : 27) : n ? 12 : 15; for(k = Math.ceil(r[0] / st - 1e-9); k * st <= r[1] + 1e-9; k++){ var p = V.at(rail(i, k * st)); b.beginPath(); b.arc(p[0], p[1], on ? 2.6 : 1.8, 0, 7); b.fillStyle = '#12212C'; b.fill(); var qx = p[0] + dx * off, qy = p[1] + dy * off; if(!A.tags.some(function(z){ return qx > z[0] - 13 && qx < z[0] + z[2] + 13 && qy > z[1] - 9 && qy < z[1] + z[3] + 9; })) txt(b, qx, qy, num(k * st, 3), { s: n ? 11.5 : 13.5, w: 800, fg: '#fff', halo: 'rgba(18,30,42,.82)' }); } }
    }

    /* ---- the paper */
    function plane(z, F){ // paper coordinates for the slice direction z.i in the box z.box
      var n = G.nar, sm = z.small, B = z.box, f = n ? 5 : 7, I = [B[0] + f, B[1] + f, B[2] - f, B[3] - f], a = X.other(z.i), Ru = F.lim[a[0]], Rv = F.lim[a[1]], su = F.sc[a[0]], sv = F.sc[a[1]], mL = sm ? 14 : n ? 26 : 40, mR = sm ? 12 : n ? 22 : 34, mT = sm ? 28 : n ? 40 : 58, mB = sm ? 12 : n ? 18 : 40, eu = 0.05 * (Ru[1] - Ru[0]), ev = 0.05 * (Rv[1] - Rv[0]), k = Math.min((I[2] - I[0] - mL - mR) / ((Ru[1] - Ru[0] + 2 * eu) * su), (I[3] - I[1] - mT - mB) / ((Rv[1] - Rv[0] + 2 * ev) * sv)), ox = (I[0] + mL + I[2] - mR) / 2 - (Ru[0] + Ru[1]) / 2 * su * k, oy = (I[1] + mT + I[3] - mB) / 2 + (Rv[0] + Rv[1]) / 2 * sv * k;
      return { I: I, u: a[0], v: a[1], x: function(t){ return ox + t * su * k; }, y: function(t){ return oy - t * sv * k; }, xi: function(p){ return (p - ox) / su / k; }, yi: function(p){ return (oy - p) / sv / k; }, at: function(p){ return [ox + p[a[0]] * su * k, oy - p[a[1]] * sv * k]; } };
    }
    function sheet(b, z, sl, o){
      var F = G.F, g = plane(z, F), I = g.I, n = G.nar, sm = z.small, fs = sm ? 11 : n ? 12 : 14, i, su = X.nice((g.xi(I[2]) - g.xi(I[0])) / (sm ? 5 : n ? 7 : 8)), sv = X.nice((g.yi(I[1]) - g.yi(I[3])) / (sm ? 4 : n ? 5 : 8)), x0 = clamp(g.x(0), I[0] + 1, I[2] - 1), y0 = clamp(g.y(0), I[1] + 1, I[3] - 1); b.save(); b.beginPath(); b.rect(I[0], I[1], I[2] - I[0], I[3] - I[1]); b.clip();
      b.strokeStyle = P.grid; b.lineWidth = 1.2; b.beginPath(); for(i = Math.ceil(g.xi(I[0]) / su); i * su < g.xi(I[2]); i++){ b.moveTo(g.x(i * su), I[1]); b.lineTo(g.x(i * su), I[3]); } for(i = Math.ceil(g.yi(I[3]) / sv); i * sv < g.yi(I[1]); i++){ b.moveTo(I[0], g.y(i * sv)); b.lineTo(I[2], g.y(i * sv)); } b.stroke(); stroke(b, [[I[0], y0], [I[2], y0]], P.ink, 1.8); stroke(b, [[x0, I[1]], [x0, I[3]]], P.ink, 1.8);
      if(o.many) o.many.forEach(function(m){ m.polys.forEach(function(q){ if(q.length < 2) dot(b, g.at(q[0]), 3, HEX[z.i]); else stroke(b, q.map(g.at), ink(z.i), n ? 1.5 : 2, 0.5); }); });
      if(sl) sl.polys.forEach(function(q){ if(q.length < 2) dot(b, g.at(q[0]), n ? 6 : 8, HEX[z.i]); else { stroke(b, q.map(g.at), HEX[z.i], sm ? 5 : n ? 8 : 11, 0.2); stroke(b, q.map(g.at), ink(z.i), sm ? 2.6 : n ? 3.4 : 4.6); } }); b.restore();
      for(i = Math.ceil(g.xi(I[0] + 14) / su); i * su < g.xi(I[2] - 24); i++) if(i && (!sm || i % 2 === 0)) txt(b, g.x(i * su), clamp(y0 + (sm ? 9 : 12), I[1] + 30, I[3] - 7), num(i * su, 3), { s: fs, w: 700, halo: P.paper }); for(i = Math.ceil(g.yi(I[3] - 9) / sv); i * sv < g.yi(I[1] + (sm ? 30 : n ? 38 : 56)); i++) if(i && (!sm || i % 2 === 0)) txt(b, Math.max(x0 - 7, I[0] + 22), g.y(i * sv), num(i * sv, 3), { s: fs, w: 700, al: 'right', halo: P.paper });
      txt(b, I[2] - (sm ? 9 : 13), clamp(y0 - (sm ? 9 : 13), I[1] + 34, I[3] - 9), L[g.u], { s: sm ? 13 : 17, w: 900, halo: P.paper, fg: ink(g.u) }); txt(b, clamp(x0 + (sm ? 10 : 14), I[0] + 8, I[2] - 9), I[1] + (sm ? 32 : I[2] - I[0] < 330 ? 48 : 15), L[g.v], { s: sm ? 13 : 17, w: 900, halo: P.paper, fg: ink(g.v) });
      var R = [I[0] + 4, I[1] + 4, I[2] - 4, I[3] - 4]; pill(b, I[0] + 6, I[1] + (sm ? 15 : n ? 19 : 24), L[z.i] + ' = ' + num(o.c, A.run ? 1 : 2), z.i, R, { al: 'left', solid: 1, s: sm ? 12 : 0 }); if(o.name) pill(b, I[2] - 6, sm ? I[3] - 16 : I[1] + (n ? 19 : 24), o.name, z.i, R, { al: 'right', s: sm ? 12 : 0 }); else if(!sm && !S.q) txt(b, I[2] - 10, I[1] + 22, 'seen ' + FROM[z.i], { s: n ? 12 : 14, w: 700, al: 'right', fg: P.ink });
      return g;
    }
    function paint(){
      if(!G || !G.box) return; if(!bg) bg = drawBg(); aim(); var b = cx, g = G, F = g.F, i = dir(), c = A.c, h = hush(), wh = S.q && S.q.p.type === 'which', Z, sl, on = lightOn(); b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(bg, 0, 0); b.setTransform(dpr, 0, 0, dpr, 0, 0); A.tags = []; sl = X.slice(F, i, c);
      floor(b); rails(b, false); Z = D3.scene(V); if(shellOn()) shell(Z, i, c, on); if(on) light(Z, i, c); Z.paint(b);
      if(wh) [0, 1, 2].forEach(function(k){ curve3(b, X.slice(F, k, S.q.p.at[k]), { al: 1 }); });
      var R = X.range(F, i), ms = []; if(!S.q) Object.keys(S.scan).forEach(function(k){ k = +k; X.many(F, k).forEach(function(v){ if(A.run && A.run.i === k && v > c) return; var m = kept(F, k, v); if(k === i) ms.push(m); curve3(b, m, { thin: 1, al: 1 }); }); });
      var show = on && !h; if(show) curve3(b, sl, { al: smooth(A.on) }); if(on && !K.reduced()) motes(b, i, c); rails(b, true); if(!S.q) W.place();
      if(on && !h){ var nm = null; }
      if(wh){ sheets().forEach(function(z){ var q = X.slice(F, z.i, S.q.p.at[z.i]); sheet(b, z, q, { c: S.q.p.at[z.i], name: q.name === 'none' ? 'nothing' : '' }); }); return; }
      var z = sheets()[0], back = S.q && S.q.p.type === 'back' && h, pg, onp = (show && A.fly >= 1) || back, few = S.q && !onp && !S.q.done; if(back) sl = X.slice(F, i, S.q.p.c);
      if(S.q && S.q.p.blank && h && !back){ blankPaper(b, z); return; } pg = sheet(b, z, onp ? sl : null, { c: c, many: ms, name: h ? (back ? '?' : '') : X.SAY[sl.name] }); if(back) coverC(b, pg);
      if(show && A.fly < 1) fly(b, sl, pg); if(S.q && S.q.done && S.q.p.type === 'size') width(b, sl, pg);
    }
    var KC = {}; function kept(F, k, v){ var q = F.id + k + ',' + v; return KC[q] || (KC[q] = X.slice(F, k, v)); } // the curves a scan leaves never change
    function blankPaper(b, z){ var B = z.box, x = (B[0] + B[2]) / 2, y = (B[1] + B[3]) / 2, i = dir(), n = G.nar; txt(b, x, y - (n ? 12 : 16), 'The surface appears', { s: n ? 14 : 17, w: 800 }); txt(b, x, y + (n ? 8 : 10), 'after your answer', { s: n ? 14 : 17, w: 800 }); }
    function coverC(b, g){ var t = A.tags.pop(), u = A.tags.pop(); if(!u) return; b.fillStyle = P.paper; b.fillRect(u[0] - 2, u[1] - 2, u[2] + 4, u[3] + 4); b.fillRect(t[0] - 2, t[1] - 2, t[2] + 4, t[3] + 4); pill(b, u[0], u[1] + u[3] / 2, L[dir()] + ' = ?', dir(), [g.I[0] + 4, g.I[1] + 4, g.I[2] - 4, g.I[3] - 4], { al: 'left', solid: 1 }); }
    function fly(b, sl, g){ // the curve leaves the shell and lies down on the paper
      var t = smooth(A.fly), col = HEX[sl.i]; sl.polys.forEach(function(q){ var p = q.map(function(z){ var a = V.at(w3(z)), c = g.at(z); return [mix(a[0], c[0], t), mix(a[1], c[1], t) - 40 * Math.sin(Math.PI * t)]; }); if(p.length < 2){ dot(b, p[0], 6, col); return; } stroke(b, p, '#fff', G.nar ? 6 : 8, 0.85); stroke(b, p, col, G.nar ? 3.4 : 4.6); });
    }
    function width(b, sl, g){ var w = S.q.p.w, r = S.q.p.val / 2, p = [0, 0, 0], q = [0, 0, 0]; p[w] = -r; q[w] = r; p = g.at(p); q = g.at(q); var hz = w === g.u, o = 16; stroke(b, [p, q], P.paper, 7); arrow(b, p[0], p[1], q[0], q[1], ink(w), 3); pill(b, (p[0] + q[0]) / 2 + (hz ? 0 : 44), (p[1] + q[1]) / 2 + (hz ? -18 : -14), num(S.q.p.val, 2), w, [g.I[0] + 4, g.I[1] + 40, g.I[2] - 4, g.I[3] - 4]); }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    var said = '';
    function words(){
      if(!S.q){
        var F = fig(), sl = X.cut(F, S.i, S.c), done = S.scan[S.i] && !A.run, line = A.run ? 'The light runs through every ' + L[S.i] + ' and leaves a curve behind at each step.' : done && S.c === scanC() ? X.after(F, S.i) : X.because(F, S.i, S.c); cause.say(line); said = line.replace(/\[\[\w+\|(.*?)\]\]/g, '$1');
        form.innerHTML = window.CclTex.html('$' + F.tex + '$', { wrap: true }) + (A.run ? ' <span>for one ' + L[S.i] + ' after another</span>' : ' <span>at</span> <b class="is-' + L[S.i] + '">' + L[S.i] + ' = ' + num(S.c) + '</b><span>:</span> ' + (sl.name === 'none' ? '<span>' + (/^0/.test(sl.tex) ? 'no points' : '') + '</span>' : '') + window.CclTex.html('$' + sl.tex + '$', { wrap: true })); say(said); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px';
      }
      cv.setAttribute('aria-label', S.q ? 'The space of the question' + (hush() ? ', the surface not shown yet.' : ' with the surface and its slice.') : fig().label + ' in a scanner. The light stands at ' + L[S.i] + ' = ' + num(S.c) + '. ' + said); refLater();
    }
    var sc0 = null; function scanC(){ var p = past[past.length - 1]; return p && p.i === S.i ? p.c : null; }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ccl-ss-light', text: 'Drag the light', side: 'below', at: function(){ var p = G && G.box ? V.at(rail(S.i, S.c)) : [0, 0]; return [p[0], p[1]]; } });
    var tour = K.tour({ key: 'ccl-ss', label: 'Show me how', steps: [
      { id: 'light', text: 'Drag the light along its rail. The curve where it meets the shell also lies on the paper.', target: function(){ return W.knob; } }, { id: 'dir', text: 'Hold another letter still. The light turns, and you get another kind of curve.', target: function(){ return seg; } }, { id: 'scan', text: 'Let the light run through the whole surface and leave its curves behind.', target: function(){ return go2; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var UV = D3.view({}); UV.turn(pad, { limits: [0.12, 1.15], onTurn: function(){ UV.yaw = clamp(UV.yaw, -1.28, -0.24); U.yaw = UV.yaw; U.pitch = UV.pitch; if(!raf) paint(); }, when: function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; return true; } });
    pad.addEventListener('keydown', function(e){ if(e.key === 'Home' && G){ U.yaw = UV.yaw = HOME[0]; U.pitch = UV.pitch = HOME[1]; e.preventDefault(); paint(); } }); pad.addEventListener('focus', function(){ UV.yaw = U.yaw; UV.pitch = U.pitch; });
    var ref = el('div', 'ss-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    var KINDS = [['Ellipsoid', '\\frac{x^2}{a^2} + \\frac{y^2}{b^2} + \\frac{z^2}{c^2} = 1', 'ovals', 'ovals'], ['Paraboloid (bowl)', 'z = \\frac{x^2}{a^2} + \\frac{y^2}{b^2}', 'ovals', 'parabolas'], ['Saddle', 'z = \\frac{y^2}{b^2} - \\frac{x^2}{a^2}', 'hyperbolas', 'parabolas, one up, one down'], ['One sheet', '\\frac{x^2}{a^2} + \\frac{y^2}{b^2} - \\frac{z^2}{c^2} = 1', 'ovals, smallest at 0', 'hyperbolas'], ['Two sheets', '\\frac{z^2}{c^2} - \\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1', 'ovals, none near 0', 'hyperbolas'], ['Cone', '\\frac{z^2}{c^2} = \\frac{x^2}{a^2} + \\frac{y^2}{b^2}', 'ovals, a point at 0', 'hyperbolas, lines at 0']];
    function refHtml(){
      var o = ''; if(!S.q){ var F = fig(); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This surface, three ways</h3><p>' + Q.rich('$' + F.tex + '$') + '</p><div class="ss-tb"><table><thead><tr><th>Hold still</th><th>Equation left</th><th>Curve</th></tr></thead><tbody>' + [0, 1, 2].map(function(i){ var c = i === S.i ? S.c : F.at[i], z = X.cut(F, i, c); return '<tr><td>' + L[i] + ' = ' + num(c) + '</td><td>' + Q.rich('$' + z.tex + '$') + '</td><td>' + X.SAY[z.name] + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
      ref.innerHTML = o + '<h3 class="ls-title-l">How to find a slice</h3><p>Put the number in for the letter you hold still. The equation that is left has two letters, and it is a curve you know. Two squares with the same sign give an oval, with opposite signs a hyperbola. One square and one plain letter give a parabola. One letter alone gives straight lines.</p><p>A letter that is missing from the equation is free. The same curve then comes back at every value, and the surface is a tube or a gutter.</p>' +
        '<h3 class="ls-title-l">The six surfaces</h3><div class="ss-tb"><table><thead><tr><th>Name</th><th>Equation</th><th>Level slices</th><th>Upright slices</th></tr></thead><tbody>' + KINDS.map(function(k){ return '<tr><td>' + k[0] + '</td><td>' + Q.rich('$' + k[1] + '$') + '</td><td>' + k[2] + '</td><td>' + k[3] + '</td></tr>'; }).join('') + '</tbody></table></div><p>If the letters are swapped, the surface lies along another axis.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Red belongs to x, green to y, blue to z. The part of the shell in front of the light is see-through. Drag the picture to turn it.</p><h3 class="ls-title-l">What is simplified</h3><p>Most of these surfaces have no end. Here they are cut off so that they fit on the plate. The surface itself has no thickness; the slice is only the curve, not the area inside it.' + (G && G.F && Math.max.apply(null, G.F.sc) !== Math.min.apply(null, G.F.sc) ? ' On this picture and its paper one unit up is drawn shorter or longer than one unit sideways.' : '') + '</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var quiz = Q.make({ slug: SLUG, s: s, X: X, below: below, narrow: narrow,
      open: function(q){ S.q = q; fresh = true; G = null; W.hide(true); U.yaw = HOME[0]; U.pitch = HOME[1]; layout(true); words(); }, touched: function(){}, tried: function(){ return false; },
      done: function(){ words(); if(K.reduced()){ snapA(); paint(); } else { A.big = 1; A.j = 0; A.on = lightOn() ? 0.3 : 1; A.fly = 0; run(); } see(); } });
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function go(m, user){
      var on = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); if(tour.stop) tour.stop(); A.run = null; S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', on); [head.el, why, bar, bot].forEach(function(x){ x.hidden = on; }); below.hidden = !on;
      if(on) quiz.start(); else { S.q = null; fresh = true; G = null; layout(true); change(); } refHtml(); if(user) T.event('collegecalculus-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', quiz.det, { mode: 'quiz' }); s.add('dock', quiz.card, { mode: 'quiz' }); s.add('about', el('div', 'ss-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    function set(id, i, f, scan){ if(S.mode !== 'explore') go('explore', true); S.id = id; S.i = i; var r = X.range(fig(), i); S.c = snap(r[0] + (r[1] - r[0]) * f); S.scan = {}; if(scan) S.scan[i] = 1; geometry(); change(); }
    window.CclCheck = { S: S, A: A, U: U, G: function(){ return G; }, quiz: quiz, problem: problem, set: set, busy: function(){ return !!raf; }, paint: paint, types: X.TYPES.map(function(t){ return t.value; }), tags: function(){ return A.tags.slice(); },
      states: [].concat.apply([], X.CASES.map(function(f){ return [].concat.apply([], [0, 1, 2].map(function(i){ return [0, 0.35, 0.5, 0.8, 1].map(function(v){ return [f.id, i, v, 0]; }).concat([[f.id, i, 0.6, 1]]); })); })) };
  });
})();
