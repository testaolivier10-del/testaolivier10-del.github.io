/* Line Spectra Lab (generalchemistry/tools/line-spectra-lab.html): docs/tools-v2-line-spectra-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each jump between levels gives one color, and the gap sets the color.
   The levels of one hydrogen atom, drawn to scale from level 2 up. The student sends the electron from level to level; a jump down
   lets out a photon that runs through the prism and leaves its line on the strip. Then many atoms at once, and light shone in.

   S.st is what is set. A.lines are the lines the strip shows, added only when their light arrives; words, arrows and strip read them.
   Model: GchMath.lineSpectraLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.lineSpectraLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'line-spectra-lab', BE = X.B, KN = 1000;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function css(c, a){ return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }
  function wcol(w){ return X.rgb(w); }
  var WHITE = '#F4F7FB', SOFT = '#B9C6D6', INK = '#0A111C';
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var tab = 'jump', S = { mode: 'explore', q: null, st: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, SOLID = { id: 'bulb', name: 'Hot bulb', glow: [255, 214, 150] };
    var EX = { jump: { at: 3 }, lamp: { lamp: 'H' }, shine: { from: 2, k: 455 } };

    /* ---- the stage */
    var stage = el('div', 'lsp-stage'), WHY = { jump: 'Every jump down gives off one color', lamp: 'Each gas has its own levels, so its own lines', shine: 'Light is taken in only when it fits a gap' };
    var head = K.head({ purpose: WHY.jump, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'jump', items: [{ value: 'jump', label: 'Make lines', short: 'Make lines' }, { value: 'lamp', label: 'Compare lamps', short: 'Lamps' }, { value: 'shine', label: 'Shine light in', short: 'Shine in' }], onChange: function(v){ setTab(v); } });
    var picks = el('div', 'lsp-picks'); picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Lamp');
    X.LAMPS.slice(0, 5).concat([SOLID]).forEach(function(x){ var b = el('button', 'lsp-pick', x.name); b.type = 'button'; b.setAttribute('data-lamp', x.id); b.addEventListener('click', function(){ if(S.st.lamp === x.id) return; S.st.lamp = x.id; show(S.st); T.event('generalchemistry-tool-set', { tool: ID, what: x.id }); }); picks.appendChild(b); });
    var scene = el('div', 'lsp-scene', '<svg class="lsp-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lsp-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'lsp-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this color' }), why = el('div', 'lsp-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, picks, scene, below, why, live].forEach(function(x){ stage.appendChild(x); }); var TOP_ROWS = [head.el, tabs.el, picks, why];
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }

    /* ---- controls on the picture: one button per level, and the end of the photon's arrow */
    var lv = []; for(var bi = 1; bi <= X.TOP; bi++) (function(n){ var b = el('button', 'lsp-lv', ''); b.type = 'button'; b.addEventListener('click', function(){ tapLevel(n); }); layer.el.appendChild(b); lv.push(b); })(bi);
    var bClear = el('button', 'lsp-b', K.icon('again') + '<span>Clear lines</span>'); bClear.type = 'button'; bClear.setAttribute('aria-label', 'Clear lines'); bClear.addEventListener('click', function(){ clearLines(); }); layer.el.appendChild(bClear);
    var knob = K.drag(layer, { key: 'gch-lsp-k', label: 'Energy of the photon', min: 0, max: KN, step: 1, value: EX.shine.k, track: [0, 1, 0, 0], chip: false, valuetext: function(v){ if(!G || tab !== 'shine') return ''; var J = photonJ(v); return X.pw(J, 'J') + ', ' + X.wl(X.nmOf(J)); },
      onInput: function(v){ hideCues(true); S.st.k = v; tour.did('knob'); if(K.reduced()){ S.st.at = 0; A.lineK = ''; still(); } words(); run(); } });
    function kind(){ var q = S.q; return q ? q.p.type : tab; }
    function view(){ var k = kind(); return { ladder: k !== 'lamp', quizLamp: !!S.q && k === 'lamp', gas: !S.q && k === 'lamp', right: !S.q || k === 'make', strip: !(S.q && (k === 'lamp' || k === 'atom' || k === 'rank' || (k === 'photon' || k === 'level'))), taps: k === 'jump' || k === 'make', knob: k === 'shine', starts: k === 'shine' }; }
    function levels(){ var q = S.q, i; if(q && q.p.type === 'atom') return q.p.v.map(function(e, k){ return { n: k + 1, e: e, t: M.minus(M.fixed(e, 1)) }; }); var o = [], ZZ = q && q.p.Z ? q.p.Z * q.p.Z : 1; for(i = 1; i <= X.TOP; i++) o.push({ n: i, e: -1 / (i * i), t: M.minus(M.fixed(-21.8 * ZZ / (i * i), i === 1 && ZZ > 1 || ZZ > 4 ? 1 : 2)) }); return o; }
    function tapLevel(n){
      hideCues(true); if(tab === 'shine' && !S.q){ if(n < 3 && S.st.from !== n){ S.st.from = n; S.st.k = n === 1 ? 520 : 455; tour.did('start'); show(S.st); } return; }
      if(S.q && (S.q.done || S.q.p.type !== 'make')) return; if(S.q) S.q.touched(); finishJump(); if(S.st.at === n) return; jump([S.st.at, n]); tour.did(n < S.st.at ? 'down' : 'up');
    }
    function jump(j){ S.st.at = j[1]; A.jump = { j: j, u: 0, sent: false }; A.last = j; if(K.reduced()){ finishJump(); words(); paint(); fade(); return; } words(); run(); }
    function finishJump(){ if(A.jump){ A.el = A.jump.j[1]; if(A.jump.j[0] > A.jump.j[1]) addLine(A.jump.j); A.jump = null; } A.ph = A.ph.filter(function(p){ if(p.j) addLine(p.j); return !p.j; }); }
    function addLine(j){ if(!A.lines.some(function(q){ return q.j[0] === j[0] && q.j[1] === j[1]; })) A.lines.push({ j: j, g: K.reduced() ? 1 : 0 }); A.show = j; bClear.disabled = false; }
    function clearLines(){ hideCues(false); if(S.q){ S.q.touched(); S.st.at = 1; } A.el = S.st.at; A.jump = null; A.ph = []; A.lines = []; A.last = null; A.show = null; bClear.disabled = true; words(); paint(); run(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 640; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ var k = S.q.p.type; scene.style.height = (k === 'make' ? (ph ? 470 : 560) : k === 'which' ? (ph ? 400 : 480) : k === 'lamp' ? (ph ? 330 : 400) : ph ? 300 : 380) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - 96), ph ? 440 : 520, ph ? 540 : 700) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var V = view(), nar = W < 640, pad = nar ? 10 : 20, g = { W: W, H: H, nar: nar, V: V, pad: pad }, low = H - pad;
      if(V.strip){ var sh = nar ? 44 : clamp(H * 0.11, 50, 76), foot = nar ? 32 : 40; g.s = [pad, H - foot - sh, W - 2 * pad, sh]; low = g.s[1] - (V.right ? (nar ? 58 : 84) : nar ? 40 : 48); }
      var full = W - 2 * pad, rw = V.right ? clamp(full * 0.3, nar ? 92 : 170, 330) : 0, lw = V.right ? full - rw - (nar ? 8 : 18) : Math.min(full, 760); g.p = [V.right ? pad : (W - lw) / 2, pad, lw, low - pad];
      if(V.right){ g.r = [W - pad - rw, pad, rw, low - pad]; var ps = nar ? 40 : 66; g.pr = { x: g.r[0] + rw / 2, y: low + (nar ? 4 : 6), s: ps }; g.lamp = { x: g.pr.x, y0: pad + (nar ? 12 : 16), y1: g.pr.y - ps * (V.starts ? 0.1 : 1.02) }; }
      if(V.ladder){
        var p = g.p, L = levels(), bh = nar ? 34 : 38, gp = nar ? 4 : 6, bw = nar ? 88 : 118, top = p[1] + (nar ? 34 : 42), bot = p[1] + p[3] - bh / 2 - 8, brk = !(S.q && S.q.p.type === 'atom'); g.bw = bw; g.bh = bh; g.sx0 = p[0] + (nar ? 24 : 40); g.bx = p[0] + p[2] - bw - (nar ? 6 : 12); g.sx1 = g.bx - (nar ? 16 : 34); g.brk = brk;
        if(brk){ g.y0 = top; g.y2 = bot - (nar ? 52 : 66); g.y1 = bot; } else { var lo = L[0].e, hi = L[L.length - 1].e; g.yA = top + 12; g.yB = bot; g.lo = lo; g.hi = hi; }
        L.forEach(function(q){ q.y = yOf(q.e, g); }); var ys = L.map(function(q){ return q.y; }), mn = p[1] + bh / 2 + (nar ? 28 : 32), st = bh + gp, n = L.length, i, room = brk ? ys[1] - st : ys[0]; // the tags spread out, the shelves keep their true heights
        for(i = n - 1; i >= 0; i--) ys[i] = Math.max(ys[i], mn + st * (n - 1 - i)); for(i = 1; i < n; i++) ys[i] = Math.min(ys[i], ys[i - 1] - st); L.forEach(function(q, k){ q.by = ys[k]; }); g.L = L; void room;
      }
      G = g; bg = null; scene.classList.toggle('is-nar', nar); place(); if(A.new){ A.new = false; snap(); } [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); if(tour.active()) tour.place(); paint();
    }
    function yOf(e, g){ g = g || G; if(!g.brk) return mix(g.yB, g.yA, (e - g.lo) / (g.hi - g.lo)); return e <= -0.9 ? g.y1 : g.y0 + (g.y2 - g.y0) * (-e / 0.25); }
    function eOf(y){ return -(y - G.y0) / (G.y2 - G.y0) * 0.25; }
    function kr(){ return [S.st.from === 1 ? G.y2 + (G.nar ? 18 : 24) : G.y2 - 12, G.y0 - (G.nar ? 12 : 16)]; }
    function kx(){ return G.sx0 + (G.sx1 - G.sx0) * (G.nar ? 0.5 : 0.42); }
    function photonJ(k){ // the arrow's end sets the energy; close to a level it lands on it
      var r = kr(), y = mix(r[0], r[1], k / KN), J, i; for(i = S.st.from + 1; i <= X.TOP; i++) if(Math.abs(y - yOf(-1 / (i * i))) < 3.6) return X.gap(S.st.from, i); J = (eOf(y) + 1 / (S.st.from * S.st.from)) * BE; return J; }
    function tipY(J){ return yOf(J / BE - 1 / (S.st.from * S.st.from)); }
    function place(){
      var V = G.V, L = G.L || [], q = S.q; lv.forEach(function(b, i){ var l = L[i], on = V.ladder && l; b.hidden = !on; if(!on) return; var act = V.taps && !(q && q.done) || V.starts && i < 2; b.style.left = G.bx + 'px'; b.style.top = l.by - G.bh / 2 + 'px'; b.style.width = G.bw + 'px'; b.style.height = G.bh + 'px'; b.innerHTML = '<b>' + (q && q.p.type === 'atom' ? 'level ' : 'n = ') + l.n + '</b><span>' + l.t + '</span>'; b.disabled = !act; b.setAttribute('aria-label', (V.starts ? 'Start the electron in level ' : V.taps ? 'Send the electron to level ' : 'Level ') + l.n + ', energy ' + l.t + ' times 10 to the minus 19 joules'); if(V.starts && i < 2) b.setAttribute('aria-pressed', String(S.st.from === i + 1)); else b.removeAttribute('aria-pressed'); });
      knob.hide(!V.knob); if(V.knob){ var r = kr(); knob.place([kx(), r[0], kx(), r[1]]); knob.value(S.st.k); }
      bClear.hidden = !V.taps || !!(q && q.done); bClear.style.right = G.pad + (G.nar ? 0 : 4) + 'px'; bClear.style.top = (G.s ? G.s[1] - (G.nar ? 48 : 54) : 0) + 'px'; bClear.disabled = !A.lines.length && !A.jump;
    }

    /* ================================================================ what moves */
    var A = { lines: [], ph: [], jump: null, el: 3, last: null, show: null, new: true, gas: [], hit: {}, bins: [], dark: {}, next: 0, t: 0, rv: 0, got: 0, lineK: '' }, raf = 0, last = 0, seen = true, rnd = M.rng(11);
    function made(){ var o = A.lines.map(function(l){ return l.j; }); A.ph.forEach(function(p){ if(p.j) o.push(p.j); }); if(A.jump && !A.jump.sent && A.jump.j[0] > A.jump.j[1]) o.push(A.jump.j); return o.filter(function(j, i){ return o.findIndex(function(q){ return q[0] === j[0] && q[1] === j[1]; }) === i; }); }
    function settled(){ return !A.jump && !A.ph.length && A.lines.every(function(l){ return l.g === 1; }) && (!S.q || !S.q.done || A.rv === 1); }
    function sx(w){ return G.s[0] + G.s[2] * X.pos(w); }
    function snap(){ A.ph = []; A.jump = null; A.t = 0; A.next = 0; if(G.V.gas) gas(); if(K.reduced()){ A.rv = S.q && S.q.done ? 1 : 0; still(); } }
    function still(){ // the finished picture, for reduced motion
      if(!G) return; if(G.V.gas){ if(S.st.lamp === 'bulb') for(var i = 0; i < 74; i++) A.bins[i] = 1; else X.lamp(S.st.lamp).L.forEach(function(q, k){ A.hit[k] = 1; }); } if(G.V.knob){ var J = photonJ(S.st.k), m = X.meet(S.st.from, J); A.el = m.n || S.st.from; if(m.n) A.dark[S.st.from + '>' + m.n] = 1; A.out = !!m.out; } paint();
    }
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); }
    function gas(){ var p = G.p, n = S.st.lamp === 'bulb' ? 0 : G.nar ? 13 : 22, i; A.gas = []; if(!n){ var cols = G.nar ? 7 : 10, rows = Math.max(4, Math.round(cols * p[3] / p[2])); for(i = 0; i < cols * rows; i++) A.gas.push({ hx: p[0] + p[2] * (i % cols + 0.5) / cols, hy: p[1] + p[3] * (Math.floor(i / cols) + 0.5) / rows, s: rnd() * 9, f: 0, c: [255, 200, 120] }); G.ar = Math.min(p[2] / cols, p[3] / rows) * 0.36; } else { for(i = 0; i < n; i++){ var a = rnd() * 6.28, v = 26 + rnd() * 26; A.gas.push({ x: p[0] + 20 + rnd() * (p[2] - 40), y: p[1] + 40 + rnd() * (p[3] - 60), vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: 0, c: [255, 255, 255] }); } G.ar = G.nar ? 10 : 15; } }
    function route(x, y){ var l = G.lamp, r = G.pr; return [[x, y], [l.x, y], [l.x, r.y - r.s * 0.45]]; }
    function send(x, y, w, o){ var pts = route(x, y); pts.push([sx(w), G.s[1] + G.s[3] / 2]); var p = { pts: pts, w: w, d: 0, v: G.nar ? 330 : 560 }; for(var k in o) p[k] = o[k]; p.len = plen(p.pts); A.ph.push(p); return p; }
    function plen(P){ var n = 0; for(var i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; }
    function at(P, d){ for(var i = 1; i < P.length; i++){ var dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy) || 1; if(d <= l || i === P.length - 1) return [P[i - 1][0] + dx * d / l, P[i - 1][1] + dy * d / l, dx / l, dy / l]; d -= l; } return [0, 0, 1, 0]; }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016, V = G.V, was = settled(); last = t; A.t += dt;
      if(A.jump){ var J = A.jump, up = J.j[0] < J.j[1]; J.u += dt / (up ? 0.65 : 0.5); if(!up && !J.sent && J.u > 0.55){ J.sent = true; var y = (yOf(-1 / (J.j[0] * J.j[0])) + yOf(-1 / (J.j[1] * J.j[1]))) / 2; send(slot(J.j), y, X.nm(J.j[0], J.j[1]), { j: J.j }); } if(J.u >= 1){ A.el = J.j[1]; A.jump = null; words(); } }
      A.ph.forEach(function(p){ p.d += p.v * dt; if(p.d >= p.len && !p.gone){ p.gone = true; if(p.j){ addLine(p.j); words(); } if(p.k != null) A.hit[p.k] = Math.min(1, (A.hit[p.k] || 0) + 0.4); if(p.bin != null) for(var b = -3; b <= 3; b++) A.bins[p.bin + b] = Math.min(1, (A.bins[p.bin + b] || 0) + 0.2 * (1 - Math.abs(b) / 5)); if(p.into) arrive(p); } }); A.ph = A.ph.filter(function(p){ return !p.gone; });
      A.lines.forEach(function(l){ l.g = Math.min(1, l.g + dt * 3); }); A.rv = clamp(A.rv + (S.q && S.q.done ? 1 : -1) * dt * 1.8, 0, 1);
      if(V.gas) gasStep(dt); if(V.knob) shine(dt); if(was !== settled()) words(); paint();
      if(seen && !document.hidden && (!settled() || V.gas || V.knob || V.right || A.rv > 0 && A.rv < 1)) raf = requestAnimationFrame(tick);
    }
    function gasStep(dt){
      var p = G.p, sol = S.st.lamp === 'bulb', L = sol ? null : X.lamp(S.st.lamp).L; A.gas.forEach(function(q){ q.f = Math.max(0, q.f - dt * 2.2); if(sol) return; q.x += q.vx * dt; q.y += q.vy * dt; if(q.x < p[0] + 18 && q.vx < 0 || q.x > p[0] + p[2] - 18 && q.vx > 0) q.vx *= -1; if(q.y < p[1] + 40 && q.vy < 0 || q.y > p[1] + p[3] - 18 && q.vy > 0) q.vy *= -1; });
      A.next -= dt; if(A.next <= 0 && A.gas.length){ A.next = sol ? 0.05 : 0.13; var ok = A.gas.filter(function(q){ return (sol ? q.hy : q.y) > p[1] + 34; }), q = ok[Math.floor(rnd() * ok.length)] || A.gas[0], w, o = {}; if(sol){ w = 380 + 370 * rnd(); o.bin = Math.floor((w - 380) / 5); } else { var sum = L.reduce(function(a, l){ return a + l[1] + 0.12; }, 0), u = rnd() * sum, k = 0; while(k < L.length - 1 && u > L[k][1] + 0.12){ u -= L[k][1] + 0.12; k++; } w = L[k][0]; o.k = k; } q.f = 1; q.c = wcol(w); send(sol ? q.hx : q.x, sol ? q.hy : q.y, w, o); }
    }
    function shine(dt){ // one photon after another, each with the energy the arrow had when it left
      A.next -= dt; if(A.next <= 0 && !A.ph.length && !A.hold){ A.next = 0.35; A.out = false; A.el = S.st.from; var J = photonJ(S.st.k), m = X.meet(S.st.from, J), y = (yOf(-1 / (S.st.from * S.st.from)) + tipY(J)) / 2, x1 = ex(), hit = m.n || m.out, P = [[G.lamp.x, y], [hit ? x1 : G.p[0] - 60, y]]; A.ph.push({ pts: P, w: X.nmOf(J), d: 0, v: G.nar ? 260 : 460, len: plen(P), into: hit ? m : null, from: S.st.from }); }
      if(A.hold){ A.hold.t += dt; var h = A.hold; if(h.k === 'up'){ h.u = Math.min(1, h.t / 0.4); if(h.t > 1.5){ A.hold = null; A.el = S.st.from; A.out = false; A.next = 0.15; } } }
    }
    function arrive(p){ if(p.from !== S.st.from) return; A.hold = { k: 'up', t: 0, u: 0, n: p.into.n, out: p.into.out }; if(p.into.n) A.dark[p.from + '>' + p.into.n] = 1; }
    function ex(){ return G.sx0 + (G.nar ? 13 : 24); }
    function slot(j){ var k = 0; for(var f = j[1] - 1; f >= 1; f--) k += X.TOP - f; k += j[0] - j[1] - 1; var x0 = ex() + (G.nar ? 17 : 34); return mix(x0, G.sx1 - 6, k / 14); }

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo){ c.lineWidth = 4; c.strokeStyle = 'rgba(8,14,24,.85)'; c.strokeText(t, x, y); } c.fillStyle = o.fg || WHITE; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, sz){ c.font = '900 ' + sz + 'px ' + font; return c.measureText(t).width; }
    function drawBg(){ // a dark room, a bench, the glass panel that shows one atom from inside the lamp
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, p = G.p; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1B2740'); g.addColorStop(0.7, '#0F1828'); g.addColorStop(1, '#0B121F'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(G.V.right){ g = c.createRadialGradient(G.lamp.x, (G.lamp.y0 + G.lamp.y1) / 2, 10, G.lamp.x, (G.lamp.y0 + G.lamp.y1) / 2, G.r[2] * 1.3); g.addColorStop(0, 'rgba(120,150,220,.22)'); g.addColorStop(1, 'rgba(120,150,220,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); var lx = G.lamp.x - (G.nar ? 10 : 15), my = (G.lamp.y0 + G.lamp.y1) / 2; c.beginPath(); c.moveTo(lx, my - 9); c.lineTo(p[0] + p[2] - 2, p[1] + 14); c.lineTo(p[0] + p[2] - 2, p[1] + p[3] - 14); c.lineTo(lx, my + 9); c.closePath(); g = c.createLinearGradient(p[0] + p[2], 0, lx, 0); g.addColorStop(0, 'rgba(170,195,245,.16)'); g.addColorStop(1, 'rgba(170,195,245,.34)'); c.fillStyle = g; c.fill(); }
      if(!G.V.quizLamp){ c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rr(c, p[0], p[1], p[2], p[3], G.nar ? 14 : 20); g = c.createLinearGradient(p[0], p[1], p[0] + p[2], p[1] + p[3]); g.addColorStop(0, '#22314E'); g.addColorStop(1, '#141E33'); c.fillStyle = g; c.fill(); c.restore(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(178,200,240,.5)'; c.stroke(); }
      if(G.V.right && !G.V.starts){ var r = G.pr; c.save(); c.translate(r.x, r.y); c.beginPath(); c.moveTo(0, -r.s * 0.9); c.lineTo(r.s * 0.62, r.s * 0.18); c.lineTo(-r.s * 0.62, r.s * 0.18); c.closePath(); g = c.createLinearGradient(-r.s * 0.6, 0, r.s * 0.6, 0); g.addColorStop(0, 'rgba(210,230,255,.5)'); g.addColorStop(0.5, 'rgba(150,185,235,.2)'); g.addColorStop(1, 'rgba(230,242,255,.42)'); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.lineJoin = 'round'; c.strokeStyle = 'rgba(225,238,255,.85)'; c.stroke(); c.restore(); }
      if(G.V.strip) stripBack(c); return v;
    }
    function stripBack(c){
      var s = G.s, x, i, g; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, s[0] - 4, s[1] - 4, s[2] + 8, s[3] + 8, 8); c.fillStyle = '#5B6880'; c.fill(); c.restore(); rr(c, s[0], s[1], s[2], s[3], 5); c.fillStyle = '#05080E'; c.fill();
      var a = sx(380), b = sx(750), sz = G.nar ? 12 : 14; for(i = 400; i <= 700; i += 100){ x = sx(i); c.fillStyle = '#93A4BC'; c.fillRect(x - 0.75, s[1] + s[3] + 4, 1.5, 6); txt(c, x, s[1] + s[3] + (G.nar ? 18 : 20), i + (i === 700 && !G.nar ? ' nm' : ''), { s: sz, w: 700, fg: '#D3DCE8' }); }
      c.fillStyle = 'rgba(147,164,188,.5)'; c.fillRect(a - 0.5, s[1], 1, s[3]); c.fillRect(b - 0.5, s[1], 1, s[3]); txt(c, (s[0] + a) / 2, s[1] + s[3] + (G.nar ? 18 : 20), G.nar ? 'UV' : 'ultraviolet', { s: sz, w: 700, fg: '#CFC6FF' }); txt(c, (b + s[0] + s[2]) / 2, s[1] + s[3] + (G.nar ? 18 : 20), G.nar ? 'IR' : 'infrared', { s: sz, w: 700, fg: '#EBBBAA' }); void g;
    }
    function vline(c, w, g, wd){ var s = G.s, x = sx(w), col = wcol(w), h = s[3] - 6; wd = wd || (G.nar ? 3 : 4.5); if(g <= 0) return; var gr = c.createLinearGradient(x - 12, 0, x + 12, 0); gr.addColorStop(0, css(col, 0)); gr.addColorStop(0.5, css(col, 0.5 * g)); gr.addColorStop(1, css(col, 0)); c.fillStyle = gr; c.fillRect(x - 12, s[1] + 3, 24, h); c.fillStyle = css(col, Math.min(1, 0.25 + g)); c.fillRect(x - wd / 2, s[1] + 3 + h * (1 - ease(g)) / 2, wd, h * ease(g)); }
    function wave(c, p){ // the light itself: long waves for red, short ones for violet
      var L = Math.min(G.nar ? 44 : 78, p.len * 0.45), lam = clamp((Math.log(p.w) - Math.log(90)) / Math.log(80) * 22 + 5, 5, 27) * (G.nar ? 0.72 : 1), amp = G.nar ? 4.5 : 7, col = wcol(p.w), i, d, a, e; for(var pass = 0; pass < 2; pass++){ c.beginPath(); for(i = 0, d = Math.max(0, p.d - L); d <= Math.min(p.d, p.len); d += 1.6, i++){ a = at(p.pts, d); e = Math.sin(Math.PI * clamp((p.d - d) / L, 0, 1)); var o = Math.sin(d / lam * 6.283) * amp * e; if(i) c.lineTo(a[0] - a[3] * o, a[1] + a[2] * o); else c.moveTo(a[0] - a[3] * o, a[1] + a[2] * o); } c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = pass ? 2.4 : 8; c.strokeStyle = css(col, pass ? 1 : 0.28); c.stroke(); }
    }
    function ball(c, x, y, r, a){ var g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.3); g.addColorStop(0, 'rgba(96,200,255,' + 0.55 * a + ')'); g.addColorStop(1, 'rgba(96,200,255,0)'); c.fillStyle = g; c.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#F2FBFF'); g.addColorStop(0.55, '#5CC4FF'); g.addColorStop(1, '#1677BE'); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.fillStyle = '#062A46'; c.fillRect(x - r * 0.45, y - r * 0.12, r * 0.9, r * 0.26); c.globalAlpha = 1; }
    function arrow(c, x, y0, y1, col, wd, a){ var d = y1 > y0 ? 1 : -1, h = Math.min(G.nar ? 6 : 9, Math.abs(y1 - y0) * 0.6); if(Math.abs(y1 - y0) < 1) return; c.globalAlpha = a == null ? 1 : a; c.strokeStyle = c.fillStyle = col; c.lineWidth = wd; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1 - d * h * 0.8); c.stroke(); c.beginPath(); c.moveTo(x, y1); c.lineTo(x - h * 0.6, y1 - d * h); c.lineTo(x + h * 0.6, y1 - d * h); c.closePath(); c.fill(); c.globalAlpha = 1; }
    function ly(n){ return G.L[n - 1].y; }
    function ladder(c){
      var p = G.p, q = S.q, i, sz = G.nar ? 12.5 : 15, L = G.L, tp = q && q.p.type; txt(c, p[0] + (G.nar ? 10 : 16), p[1] + (G.nar ? 15 : 20), tp === 'atom' ? 'One unknown atom' : q && q.p.Z > 1 ? 'One ' + ['', '', 'He⁺', 'Li²⁺', 'Be³⁺'][q.p.Z] + ' ion' : 'One hydrogen atom', { al: 'left', s: sz, w: 900 }); txt(c, p[0] + p[2] - (G.nar ? 8 : 14), p[1] + (G.nar ? 15 : 20), G.nar ? '10⁻¹⁹ J' : 'energy in 10⁻¹⁹ J', { al: 'right', s: G.nar ? 12 : 13.5, w: 700, fg: SOFT });
      var ax = p[0] + (G.nar ? 12 : 20), yt = G.brk ? G.y0 - 4 : G.yA - 14, yb = G.brk ? G.y1 : G.yB; c.strokeStyle = SOFT; c.lineWidth = 1.6; c.beginPath(); if(G.brk){ var bm = (G.y1 + G.y2) / 2; c.moveTo(ax, yb); c.lineTo(ax, bm + 6); c.lineTo(ax - 4, bm + 3); c.lineTo(ax + 4, bm - 3); c.lineTo(ax, bm - 6); } else c.moveTo(ax, yb); c.lineTo(ax, yt); c.moveTo(ax - 4, yt + 6); c.lineTo(ax, yt); c.lineTo(ax + 4, yt + 6); c.stroke(); if(G.brk) txt(c, ex() + (G.nar ? 16 : 24), (G.y1 + G.y2) / 2, G.nar ? 'far below' : 'level 1 is far below', { al: 'left', s: G.nar ? 11.5 : 13, w: 700, fg: SOFT });
      if(!G.nar){ c.save(); c.translate(p[0] + 9, (yb + yt) / 2 - 20); c.rotate(-Math.PI / 2); txt(c, 0, 0, 'energy', { s: 12.5, w: 700, fg: SOFT }); c.restore(); }
      if(G.V.knob){ var g = c.createLinearGradient(0, p[1] + 26, 0, G.y0); g.addColorStop(0, 'rgba(120,235,190,.05)'); g.addColorStop(1, 'rgba(120,235,190,.34)'); c.fillStyle = g; c.fillRect(G.sx0, G.y0 - (G.nar ? 13 : 18), G.sx1 - G.sx0, G.nar ? 13 : 18); }
      L.forEach(function(l){ c.beginPath(); c.moveTo(G.sx1, l.y); c.lineTo(G.sx1 + (G.bx - G.sx1) * 0.3, l.y); c.lineTo(G.bx - 3, l.by); c.lineWidth = 1.2; c.strokeStyle = 'rgba(190,206,232,.55)'; c.stroke(); c.lineWidth = G.nar ? 2.4 : 3.4; c.strokeStyle = '#E3ECF9'; c.beginPath(); c.moveTo(G.sx0, l.y); c.lineTo(G.sx1, l.y); c.stroke(); });
      if(!q || tp === 'make') arrows(c); else quizArrows(c, q);
    }
    function arrows(c){
      if(G.V.knob){ var J = photonJ(S.st.k), y0 = ly(S.st.from), y1 = tipY(J), w = X.nmOf(J); arrow(c, kx(), y0, y1, css(wcol(w)), G.nar ? 4 : 6); var t = X.wl(w), lx = kx() + (G.nar ? 20 : 28), hy = clamp((y0 + y1) / 2, y1 + 22, Math.max(y1 + 22, y0 - 12)); txt(c, lx, hy, t, { al: 'left', s: G.nar ? 12.5 : 15.5, w: 900, halo: true }); if(!G.nar) txt(c, lx, hy + 18, X.word(w), { al: 'left', s: 13, w: 700, halo: true }); electron(c); return; }
      A.lines.forEach(function(l){ var nw = A.show && l.j[0] === A.show[0] && l.j[1] === A.show[1]; arrow(c, slot(l.j), ly(l.j[0]), ly(l.j[1]), css(wcol(X.nm(l.j[0], l.j[1]))), G.nar ? (nw ? 3.4 : 2.2) : nw ? 5 : 3, nw ? 1 : 0.75); });
      A.ph.forEach(function(p){ if(p.j) arrow(c, slot(p.j), ly(p.j[0]), ly(p.j[1]), css(wcol(p.w)), G.nar ? 3.4 : 5); }); electron(c);
    }
    function electron(c){
      var r = G.nar ? 8 : 11, x = ex(), J = A.jump, n = A.el, y; if(G.V.knob){ var h = A.hold; if(h && h.out){ y = mix(ly(S.st.from), G.p[1] - 20, ease(h.t / 0.6)); if(h.t < 0.6) ball(c, x, y - r, r, 1 - h.t / 0.7); else txt(c, G.sx0, ly(S.st.from) - 14, 'electron gone', { al: 'left', s: G.nar ? 12 : 14, w: 800, fg: '#A9F0D2', halo: true }); return; } if(K.reduced() && A.out){ txt(c, G.sx0, ly(S.st.from) - 14, 'electron gone', { al: 'left', s: G.nar ? 12 : 14, w: 800, fg: '#A9F0D2', halo: true }); return; } y = h && h.n ? mix(ly(S.st.from), ly(h.n), ease(h.u)) : ly(n); ball(c, x, y, r, 1); return; }
      if(J){ var up = J.j[0] < J.j[1], e = ease(up ? (J.u - 0.35) / 0.65 : J.u); y = mix(ly(J.j[0]), ly(J.j[1]), e); if(up && J.u < 0.75) bolt(c, G.sx1 - 4, y - 8, x + r + 4, y, 1 - J.u / 0.8); } else y = ly(n); ball(c, x, y, r, 1);
    }
    function bolt(c, x0, y0, x1, y1, a){ c.globalAlpha = clamp(a, 0, 1); c.strokeStyle = '#FFE27A'; c.lineWidth = G.nar ? 2.4 : 3.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0 - 6); for(var i = 1; i < 6; i++) c.lineTo(mix(x0, x1, i / 6), mix(y0 - 6, y1, i / 6) + (i % 2 ? 8 : -8)); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1; }
    function tagged(c, x, ym, t, col, a){ c.globalAlpha = a; txt(c, x, ym, t, { al: 'left', s: G.nar ? 12.5 : 14.5, w: 900, halo: true, fg: col || WHITE }); c.globalAlpha = 1; }
    function quizArrows(c, q){
      var p = q.p, a = A.rv, GR = '#C5D0DF', wd = G.nar ? 3 : 5, sp = G.sx1 - G.sx0, xs = function(i, n){ return G.sx0 + sp * (i + 0.5) / n; }, r = G.nar ? 8 : 11, y, e;
      if(p.type === 'rank'){ p.L.forEach(function(j, i){ var x = xs(i, 4), best = j.join('>') === p.answer, col = wcol(X.nm(j[0], j[1])); arrow(c, x, ly(j[0]), ly(j[1]), GR, wd, 1 - a); if(a) arrow(c, x, ly(j[0]), ly(j[1]), css(col), best ? wd + 2.5 : wd, a * (best ? 1 : 0.5)); }); if(a) tagged(c, xs(p.L.findIndex(function(j){ return j.join('>') === p.answer; }), 4) + (G.nar ? 7 : 12), 0.5 * (ly(p.answer[0]) + ly(p.answer[2])), '', null, a); return; }
      if(p.type === 'atom'){ var all = p.ask === 'not' || p.ask === 'count', list = all ? p.D : p.jump ? [p.jump] : []; if(p.ask === 'absorb'){ y = mix(ly(1), ly(p.jump.i + 1), q.done ? ease(a) : 0); ball(c, ex(), y, r, 1); } if(a) list.forEach(function(d, i){ var x = all ? xs(i, list.length) : xs(1, 2.6), w = X.nmOf(d.d * 1e-19), up = p.ask === 'absorb'; arrow(c, x, ly(up ? d.f + 1 : d.i + 1), ly(up ? d.i + 1 : d.f + 1), css(wcol(w)), wd, a); tagged(c, x + (G.nar ? 5 : 8), clamp((ly(d.i + 1) + ly(d.f + 1)) / 2, 0, 1e4), M.fixed(d.d, 1), null, a); }); return; }
      var j = p.j, up2 = p.type === 'which' ? p.dark : p.type === 'photon' ? p.up : p.k === 0, s0 = up2 ? j[1] : j[0], s1 = up2 ? j[0] : j[1], w2 = X.nm(j[0], j[1], p.Z), x2 = xs(1, 2.4), col2 = css(wcol(w2));
      if(p.type === 'photon'){ arrow(c, x2, ly(s0), ly(s1), GR, wd, 1 - a); }
      if(a){ arrow(c, x2, ly(s0), mix(ly(s0), ly(s1), ease(a * 1.3)), col2, wd + 1, 1); tagged(c, x2 + (G.nar ? 9 : 14), (ly(s0) + ly(s1)) / 2, X.wl(w2), null, a); }
      e = p.type === 'which' && !q.done ? null : p.type === 'level' && p.k === 2 && !q.done ? s1 : s0; if(e != null){ y = q.done ? mix(ly(e), ly(s1), ease(a)) : ly(e); ball(c, ex(), y, r, 1); }
    }
    function strip(c){
      var s = G.s, q = S.q, i, x, w, lab = null, dark = G.V.knob || q && q.p.type === 'which' && q.p.dark, g; c.save(); rr(c, s[0], s[1], s[2], s[3], 5); c.clip();
      if(dark){ for(i = 0; i < s[2]; i += 2){ x = i / s[2]; w = x < 0.2 ? 200 : x > 0.8 ? 1500 : 380 + (x - 0.2) / 0.6 * 370; var cc = wcol(w), dm = x < 0.2 || x > 0.8 ? 0.66 : 0.95; c.fillStyle = css([Math.round(cc[0] * dm), Math.round(cc[1] * dm), Math.round(cc[2] * dm)]); c.fillRect(s[0] + i, s[1], 3, s[3]); } }
      if(G.V.knob) Object.keys(A.dark).forEach(function(k){ var j = k.split('>'); x = sx(X.nm(+j[0], +j[1])); c.fillStyle = '#04070C'; c.fillRect(x - (G.nar ? 1.6 : 2.4), s[1], G.nar ? 3.2 : 4.8, s[3]); });
      else if(q && q.p.type === 'which'){ x = sx(q.p.w); if(dark){ c.fillStyle = '#04070C'; c.fillRect(x - (G.nar ? 1.8 : 2.6), s[1], G.nar ? 3.6 : 5.2, s[3]); } else vline(c, q.p.w, 1); lab = [q.p.w, X.wl(q.p.w)]; }
      else if(G.V.gas){ if(S.st.lamp === 'bulb'){ for(i = 0; i < 74; i++) if(A.bins[i]){ x = sx(380 + i * 5); c.fillStyle = css(wcol(382 + i * 5), 0.95 * A.bins[i]); c.fillRect(x, s[1], s[2] * 0.6 / 74 + 0.8, s[3]); } var ir = A.bins.reduce(function(a, v){ return a + (v || 0); }, 0) / 74; c.fillStyle = css([152, 116, 105], ir); c.fillRect(sx(750), s[1], s[0] + s[2] - sx(750), s[3]); } else X.lamp(S.st.lamp).L.forEach(function(l, k){ vline(c, l[0], (A.hit[k] || 0) * (0.5 + 0.5 * l[1])); }); }
      else A.lines.forEach(function(l){ vline(c, X.nm(l.j[0], l.j[1]), l.g); }); c.restore();
      if(G.V.right && !G.V.starts && !G.V.gas){ A.lines.forEach(function(l){ ray(c, X.nm(l.j[0], l.j[1]), 0.32 * l.g); }); var h = A.show, L = h && A.lines.filter(function(l){ return l.j[0] === h[0] && l.j[1] === h[1]; })[0]; if(L){ w = X.nm(h[0], h[1]); lab = [w, h[0] + ' to ' + h[1] + ': ' + X.wl(w)]; } }
      if(G.V.gas && S.st.lamp !== 'bulb') X.lamp(S.st.lamp).L.forEach(function(l, k){ ray(c, l[0], 0.24 * (A.hit[k] || 0)); }); if(G.V.gas && S.st.lamp === 'bulb'){ g = A.bins.filter(function(v){ return v > 0.5; }).length / 74; for(i = 385; i < 750; i += 9) ray(c, i, 0.16 * g); }
      if(G.V.knob){ var m = Object.keys(A.dark); txt(c, s[0], s[1] - (G.nar ? 15 : 18), m.length ? 'What comes through: ' + m.length + (m.length === 1 ? ' color is missing' : ' colors are missing') : 'What comes through: every color so far', { al: 'left', s: G.nar ? 13 : 15, w: 800, halo: true }); }
      if(lab){ var sz = G.nar ? 13 : 16, tw = wid(c, lab[1], sz) / 2 + 9, lx = clamp(sx(lab[0]), s[0] + tw, s[0] + s[2] - tw), y = s[1] - (G.nar ? 17 : 21), rt = !bClear.hidden ? s[0] + s[2] - (G.nar ? 50 : 150) - tw : 1e9; if(lx > rt) lx = rt; rr(c, lx - tw, y - sz * 0.8, tw * 2, sz * 1.6, sz * 0.8); c.fillStyle = '#0A1220'; c.fill(); c.lineWidth = 2; c.strokeStyle = css(wcol(lab[0])); c.stroke(); c.beginPath(); c.moveTo(clamp(sx(lab[0]), lx - tw + 8, lx + tw - 8), y + sz * 0.8); c.lineTo(sx(lab[0]), s[1] - 2); c.stroke(); txt(c, lx, y + 0.5, lab[1], { s: sz, w: 900 }); }
    }
    function ray(c, w, a){ if(a <= 0) return; var r = G.pr; c.beginPath(); c.moveTo(r.x, r.y - r.s * 0.35); c.lineTo(sx(w), G.s[1]); c.lineWidth = G.nar ? 1.6 : 2.4; c.strokeStyle = css(wcol(w), a); c.stroke(); }
    function lampArt(c){ // a discharge tube, a bulb, or a white lamp for the last tab
      var l = G.lamp, x = l.x, y0 = l.y0, y1 = l.y1, k = G.nar ? 0.68 : 1, L = G.V.knob || S.st.lamp === 'bulb' ? SOLID : G.V.gas ? X.lamp(S.st.lamp) : X.LAMPS[0], gl = G.V.knob ? [255, 250, 235] : L.glow, fl = 0.86 + 0.1 * Math.sin(A.t * 9) + 0.04 * Math.sin(A.t * 23), g, hh = y1 - y0, sz = G.nar ? 12.5 : 15;
      txt(c, x, y0 + 2, G.V.knob ? (G.nar ? 'Lamp' : 'White light') : L.name, { s: sz, w: 900 }); y0 += G.nar ? 14 : 18; hh = y1 - y0;
      if(L === SOLID){ var r = Math.min(G.r[2] * 0.36, hh * 0.24), yc = y0 + r + 6; g = c.createRadialGradient(x, yc, r * 0.2, x, yc, r * 2.4); g.addColorStop(0, css(gl, 0.65 * fl)); g.addColorStop(1, css(gl, 0)); c.fillStyle = g; c.fillRect(x - r * 2.4, yc - r * 2.4, r * 4.8, r * 4.8); c.beginPath(); c.arc(x, yc, r, 0.72 * Math.PI, 0.28 * Math.PI); c.quadraticCurveTo(x + r * 0.42, yc + r * 1.05, x + r * 0.38, yc + r * 1.35); c.lineTo(x - r * 0.38, yc + r * 1.35); c.quadraticCurveTo(x - r * 0.42, yc + r * 1.05, x + Math.cos(0.72 * Math.PI) * r, yc + Math.sin(0.72 * Math.PI) * r); c.closePath(); c.fillStyle = 'rgba(255,240,205,.32)'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,248,230,.8)'; c.stroke(); c.beginPath(); c.moveTo(x - r * 0.2, yc + r * 1.3); c.lineTo(x - r * 0.34, yc); for(var i = 0; i <= 8; i++) c.lineTo(x - r * 0.34 + r * 0.68 * i / 8, yc + (i % 2 ? -r * 0.14 : r * 0.08)); c.lineTo(x + r * 0.2, yc + r * 1.3); c.lineWidth = 2.4 * k; c.strokeStyle = '#FFF3C4'; c.stroke(); rr(c, x - r * 0.4, yc + r * 1.33, r * 0.8, r * 0.55, 4); c.fillStyle = '#8C99AB'; c.fill(); c.strokeStyle = '#5D697A'; c.lineWidth = 1.5; for(i = 1; i < 4; i++){ c.beginPath(); c.moveTo(x - r * 0.4, yc + r * (1.33 + 0.14 * i)); c.lineTo(x + r * 0.4, yc + r * (1.33 + 0.14 * i)); c.stroke(); } return; }
      var w = 13 * k, cap = Math.min(26 * k, hh * 0.13), ya = y0 + cap, yb = y1 - cap; g = c.createLinearGradient(x - w * 5, 0, x + w * 5, 0); g.addColorStop(0, css(gl, 0)); g.addColorStop(0.5, css(gl, 0.5 * fl)); g.addColorStop(1, css(gl, 0)); c.fillStyle = g; c.fillRect(x - w * 5, ya, w * 10, yb - ya);
      rr(c, x - w, ya - 3, 2 * w, yb - ya + 6, w); g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(235,244,255,.55)'); g.addColorStop(0.3, css(gl, 0.55)); g.addColorStop(0.7, css(gl, 0.55)); g.addColorStop(1, 'rgba(235,244,255,.35)'); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(235,244,255,.8)'; c.stroke(); rr(c, x - w * 0.42, ya + 4, w * 0.84, yb - ya - 8, w * 0.42); g = c.createLinearGradient(x - w * 0.4, 0, x + w * 0.4, 0); g.addColorStop(0, css(gl, 0.9)); g.addColorStop(0.5, 'rgba(255,255,255,' + fl + ')'); g.addColorStop(1, css(gl, 0.9)); c.fillStyle = g; c.fill();
      [[y0, 1], [yb, 0]].forEach(function(q){ rr(c, x - w * 1.25, q[0], w * 2.5, cap, 5); var m = c.createLinearGradient(x - w * 1.25, 0, x + w * 1.25, 0); m.addColorStop(0, '#5B6778'); m.addColorStop(0.4, '#C9D3DF'); m.addColorStop(1, '#4C5767'); c.fillStyle = m; c.fill(); });
    }
    function gasArt(c){
      var p = G.p, sol = S.st.lamp === 'bulb', R = G.ar, sz = G.nar ? 12.5 : 15; c.save(); rr(c, p[0], p[1], p[2], p[3], G.nar ? 14 : 20); c.clip(); if(sol){ var g = c.createLinearGradient(0, p[1], 0, p[1] + p[3]); g.addColorStop(0, 'rgba(255,150,60,.42)'); g.addColorStop(1, 'rgba(255,110,30,.3)'); c.fillStyle = g; c.fillRect(p[0], p[1], p[2], p[3]); }
      A.gas.forEach(function(q){ var x = sol ? q.hx + Math.sin(A.t * 17 + q.s) * R * 0.22 : q.x, y = sol ? q.hy + Math.cos(A.t * 15 + q.s * 2) * R * 0.22 : q.y, g2; if(q.f > 0){ g2 = c.createRadialGradient(x, y, R * 0.4, x, y, R * 3); g2.addColorStop(0, css(q.c, 0.85 * q.f)); g2.addColorStop(1, css(q.c, 0)); c.fillStyle = g2; c.fillRect(x - R * 3, y - R * 3, R * 6, R * 6); } g2 = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); if(sol){ g2.addColorStop(0, '#FFF3CF'); g2.addColorStop(0.6, '#F0A04A'); g2.addColorStop(1, '#8E4513'); } else { g2.addColorStop(0, '#F3F7FD'); g2.addColorStop(0.6, '#8FA3C4'); g2.addColorStop(1, '#41526F'); } c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = g2; c.fill(); });
      c.restore(); var t = sol ? (G.nar ? 'Atoms packed in a solid' : 'Atoms packed tight in a hot solid') : (G.nar ? 'Free atoms of a gas' : 'Free atoms in the glowing gas'); txt(c, p[0] + (G.nar ? 10 : 16), p[1] + (G.nar ? 16 : 21), t, { al: 'left', s: sz, w: 900, halo: true });
    }
    function refStrips(c){ // Name the gas: the lamp on top, known gases below
      var q = S.q.p, n = q.refs.length, w = G.W - 2 * G.pad, x0 = G.pad, sz = G.nar ? 13 : 16, H = G.H - 2 * G.pad, big = H * 0.3, lh = sz + 8, sm = (H - big - lh - 14) / n, y = G.pad, keep = G.s; function one(ids, y0, h, name, hi){ txt(c, x0 + 2, y0 + lh / 2 - 1, name, { al: 'left', s: hi ? sz + 1 : sz, w: 900, fg: hi ? '#FFF' : '#D3DCE8' }); G.s = [x0, y0 + lh, w, Math.max(12, h - lh - 5)]; rr(c, x0 - 2, G.s[1] - 2, w + 4, G.s[3] + 4, 6); c.fillStyle = hi ? '#8FA3C4' : '#4B5870'; c.fill(); c.fillStyle = '#05080E'; c.fillRect(x0, G.s[1], w, G.s[3]); c.save(); c.beginPath(); c.rect(x0, G.s[1], w, G.s[3]); c.clip(); ids.forEach(function(id){ X.lamp(id).L.forEach(function(l){ var X0 = x0 + w * (l[0] - 390) / 330, col = wcol(l[0]), a = 0.45 + 0.55 * l[1]; c.fillStyle = css(col, 0.25 * a); c.fillRect(X0 - 5, G.s[1], 10, G.s[3]); c.fillStyle = css(col, a); c.fillRect(X0 - (G.nar ? 1.2 : 1.8), G.s[1], G.nar ? 2.4 : 3.6, G.s[3]); }); }); c.restore(); }
      one(q.gas, y, big + lh, 'The lamp', true); y += big + lh + 14; q.refs.forEach(function(id){ var inL = q.gas.indexOf(id) >= 0; if(S.q.done && !inL) c.globalAlpha = 1 - 0.65 * A.rv; one([id], y, sm, X.lamp(id).name + (S.q.done && inL && A.rv > 0.5 ? ' ✓' : ''), S.q.done && inL); c.globalAlpha = 1; y += sm; }); G.s = keep;
    }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, V = G.V; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(V.quizLamp){ refStrips(c); return; } if(V.right) lampArt(c); if(V.strip) strip(c); if(V.gas) gasArt(c); if(V.ladder) ladder(c); A.ph.forEach(function(p){ wave(c, p); });
    }

    /* ---- words */
    function words(){
      if(!G) return; var L = '', k = kind(), pr;
      if(!S.q){ pr = k === 'jump' ? X.chainJump(A.last, A.last && !A.jump && A.lines.some(function(l){ return l.j[0] === A.last[0] && l.j[1] === A.last[1]; })) : k === 'shine' ? X.chainIn(S.st.from, photonJ(S.st.k)) : S.st.lamp === 'bulb' ? [{ t: 'Packed atoms', role: 'gap' }, { t: 'their levels blend', role: 'e' }, { t: 'every color, no lines', role: 'line' }] : [{ t: 'Each ' + X.lamp(S.st.lamp).name.toLowerCase() + ' atom has the same levels', role: 'gap' }, { t: 'only these gaps', role: 'e' }, { t: 'only these lines', role: 'line' }]; cause.set(pr); say(cause.text()); }
      if(k === 'jump' || k === 'make') L = 'Energy levels of one hydrogen atom, with its electron in level ' + S.st.at + '. Lines on the strip: ' + (A.lines.length ? A.lines.map(function(l){ var w = X.nm(l.j[0], l.j[1]); return l.j[0] + ' to ' + l.j[1] + ' at ' + X.wl(w) + ', ' + X.word(w); }).join('; ') : 'none yet') + '.';
      else if(k === 'lamp' && !S.q) L = S.st.lamp === 'bulb' ? 'The filament of a hot bulb, atoms packed together. Its light makes an unbroken rainbow.' : X.lamp(S.st.lamp).name + ' gas glowing. Its light makes separate lines at ' + X.lamp(S.st.lamp).L.map(function(l){ return l[0]; }).join(', ') + ' nanometers.';
      else if(k === 'shine') L = 'White light shines on a hydrogen atom whose electron starts in level ' + S.st.from + '. Photon chosen: ' + cause.text();
      else if(S.q){ var p = S.q.p; L = k === 'atom' ? 'Energy levels of an unknown atom, in 10 to the minus 19 joules: ' + p.alt + '.' : k === 'lamp' ? 'Spectrum of the lamp: lines at ' + p.gas.reduce(function(a, id){ return a.concat(X.lamp(id).L.map(function(l){ return l[0]; })); }, []).sort(function(a, b){ return a - b; }).join(', ') + ' nanometers. ' + p.refs.map(function(id){ return X.lamp(id).name + ': ' + X.lamp(id).L.map(function(l){ return l[0]; }).sort(function(a, b){ return a - b; }).join(', '); }).join('. ') + '.' : 'Energy levels 1 to 6 with their energies.' + (k === 'which' ? ' The strip shows a ' + (p.dark ? 'dark' : 'bright') + ' line at ' + X.wl(p.w) + '.' : ''); }
      cv.setAttribute('aria-label', L); bClear.disabled = !A.lines.length && !A.jump && !A.ph.length;
    }

    /* ---- cues, tour, "?" */
    function by(i){ return function(){ return G && G.L ? [G.bx + G.bw * 0.5, G.L[i].by + G.bh / 2 + 1] : [0, 0]; }; }
    var cue = K.cue(layer, { key: 'gch-lsp-a', text: 'Tap a lower level', side: 'below', at: by(1) }), cue2 = K.cue(layer, { key: 'gch-lsp-b', text: 'Drag the photon', side: 'below', at: function(){ return G && G.V.knob ? [kx(), tipY(photonJ(S.st.k)) + 22] : [0, 0]; } });
    function hideCues(u){ cue.hide(u); cue2.hide(u); }
    var tour = K.tour({ key: 'gch-lsp', label: 'Show me how', steps: [
      { id: 'down', text: 'Tap a lower level. The electron falls and gives off one photon.', target: function(){ return lv[1]; } },
      { id: 'up', text: 'Tap a high level to lift it again. That takes energy and gives no light.', target: function(){ return lv[4]; } },
      { id: 'look', text: 'Each arrow has the color of its own line. Bigger gap, shorter wavelength.', target: function(){ return scene; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ hideCues(false); if(!S.q && tab !== 'jump'){ tabs.value('jump'); setTab('jump'); hideCues(false); } tour.start(true); }
    function setTab(v, quiet){ tab = v; if(S.q) return; hideCues(false); head.purpose(WHY[v]); show(EX[v]); if(v === 'jump') cue.show(); if(v === 'shine') cue2.show(); refHtml(); if(!quiet) T.event('generalchemistry-tool-mode', { tool: ID, mode: v }); }
    function show(st){
      S.st = st; picks.hidden = !!S.q || tab !== 'lamp'; [].forEach.call(picks.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-lamp') === st.lamp)); });
      var jl = kind() === 'jump' || kind() === 'make'; A.new = true; A.jump = null; A.ph = []; A.hold = null; A.out = false; A.hit = {}; A.bins = []; A.dark = {}; A.rv = 0; A.lines = jl ? (st.lines || (st.lines = [])) : []; A.show = jl && A.lines.length ? A.lines[A.lines.length - 1].j : null; A.last = A.show; A.el = jl ? st.at : st.from || 1; G = null; layout(true); words(); run();
    }
    function quizState(p){ return p.type === 'make' ? { at: 1, lines: [] } : {}; }
    function wrong(v){ if(!v.keep){ S.st.lines = A.lines = []; A.ph = []; A.jump = null; S.st.at = A.el = 1; A.show = A.last = null; words(); paint(); run(); } }
    function answerText(p){ return p.want.map(function(j){ return 'level ' + j[0] + ' to level ' + j[1]; }).join(', and '); }
    function reveal(q, shown){ if(q.p.type === 'make'){ finishJump(); if(shown){ S.st.lines = A.lines = []; q.p.want.forEach(function(j){ addLine(j); }); S.st.at = A.el = q.p.want[q.p.want.length - 1][1]; } } place(); if(K.reduced()){ A.rv = 1; paint(); fade(); } words(); run(); }
    var ref = el('div', 'lsp-ref');
    function refHtml(){
      var J = [[3, 2], [4, 2], [5, 2], [6, 2], [2, 1], [3, 1], [4, 3]]; ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">From a jump to a color</h3><p>1. Take the energies of the two levels: <b>E<sub>n</sub> = −2.180 × 10⁻¹⁸ J × Z²/n²</b>. For hydrogen Z = 1.<br>2. Subtract. The photon has exactly this energy.<br>3. Turn it into a wavelength: <b>λ = hc / E</b>, with hc = 1.986 × 10⁻²⁵ J m.</p>' + T.dataTable(['Jump', 'Photon energy', 'Wavelength'], J.map(function(j){ var g = X.gap(j[0], j[1]); return [j[0] + ' to ' + j[1], X.pw(g, 'J'), X.wl(X.nmOf(g)) + ', ' + X.word(X.nmOf(g))]; }), 'Hydrogen') +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Levels 2 to 6 stand at their true heights. Level 1 is more than four times as deep as level 2, so the axis is cut there. The strip shows visible light evenly. Its two ends squeeze in the ultraviolet and the infrared, where the pale colors only stand for light we cannot see.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>There are more levels above 6, closer and closer together. An electron does not travel through the space between levels as a ball would. The picture only shows where it was and where it is.</p><p>In a real lamp, electricity lifts the electrons. The lamp tab shows the strongest visible lines, from the tables of the National Institute of Standards and Technology. Real lamps also show weaker ones. In a cool gas nearly every hydrogen atom has its electron in level 1. Atoms that start in level 2 are found in hot gas, such as the outer layers of some stars.</p><p>After it takes light in, an atom soon gives it off again, but in any direction. So the straight beam stays darker at that color.</p>';
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lsp-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, mk = !p.options && !p.cell; if(!q.st) q.st = quizState(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'lsp-form'), msg = el('div', 'lsp-msg'), sol = el('ol', 'lsp-sol'), act = el('div', 'lsp-act'), ops = [], inp = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', 'lsp-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lsp-op', '<input type="radio" name="lsp-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.cell){ var lb = el('label', 'lsp-num', '<span>' + X.cap(p.ask) + '</span><span class="lsp-in"><input type="text" ' + (p.unit === 'nm' || !p.unit ? 'inputmode="decimal" ' : '') + 'autocomplete="off" autocapitalize="off" spellcheck="false"><b>' + p.unit + '</b></span>'); inp = lb.querySelector('input'); form.appendChild(lb); inp.addEventListener('input', clear); if(p.unit && p.unit !== 'nm') lb.appendChild(el('small', 'lsp-tip', 'Powers of ten: 4.5e-7 or 4.5 x 10^-7')); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri lsp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (mk || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? made() : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(mk){ wrong(v); seeTop(); }
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ inp.disabled = true; inp.closest('label').hidden = true; }
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = mk ? answerText(p) : p.cell ? p.answerText : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'lsp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('generalchemistry-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); reveal(q, shown); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; hideCues(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); TOP_ROWS.forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; setTab(tab, true); }
      refHtml(); if(user) T.event('generalchemistry-tool-mode', { tool: ID, mode: m });
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'lsp-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else setTab(tab, true);
    refHtml();
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__lsp = { S: S, A: A, G: function(){ return G; }, settled: settled, tab: function(){ return tab; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
