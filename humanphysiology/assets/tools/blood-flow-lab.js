/* Blood Flow Lab (humanphysiology/tools/blood-flow-lab.html): docs/tools-v2-blood-flow-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: organs sit side by side, so opening or closing one changes the total resistance and, through it, everyone else.

   The body as one loop: heart and lungs, one artery, six organs side by side, one vein. The student opens or shuts the arterioles of any
   organ. Red cells travel the whole loop: how many pass a point in a second goes with the flow there, everywhere.
   S.st is the state (HphMath.bloodFlowLab decides every number); A is what is drawn, which runs after S.st for a moment when a case is
   chosen. All numbers on the picture are worked out from A, so picture and labels agree while it moves.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js). */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.bloodFlowLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'blood-flow-lab', IDS = X.IDS, clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var ART = '#C8332F', ARTD = '#6F161C', VEN = '#5C7FBF', VEND = '#24395F', CREAM = '#FFF6E6', INK = '#1B2230', MORE = '#FFC861', LESS = '#9CCBFF';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, did: null }, dpr = 1, font = 'sans-serif', bg = null, G = null;

    /* ---- the stage */
    var stage = el('div', 'bf-stage'), head = K.head({ purpose: 'Open or shut one organ. What happens to the others?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'bf-row'), pre = el('div', 'bf-pre'), hold = el('div', 'bf-hold'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases'); hold.setAttribute('role', 'radiogroup'); hold.setAttribute('aria-label', 'What stays the same');
    X.PRESETS.forEach(function(p){ var b = el('button', 'bf-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.did = null; IDS.forEach(function(k){ S.st.r[k] = p.r[k] == null ? 1 : p.r[k]; }); glide(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    hold.appendChild(el('span', 'bf-hl', 'Stays the same:'));
    var HB = [['output', 'Heart’s output'], ['pressure', 'Pressure']].map(function(o){ var b = el('button', 'bf-h', o[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.v = o[0]; b.addEventListener('click', function(){ setHold(o[0]); }); b.addEventListener('keydown', function(e){ if(/^Arrow/.test(e.key)){ e.preventDefault(); var n = HB[HB[0] === b ? 1 : 0]; setHold(n.v); n.focus(); } }); hold.appendChild(b); return b; });
    function setHold(v){ first(); if(S.st.hold !== v){ S.st.hold = v; glide(); use('hold-' + v); } tour.did('hold'); }
    row.appendChild(pre); row.appendChild(hold);
    var scene = el('div', 'bf-scene', '<svg class="bf-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="bf-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'bf-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'bf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 500); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); }

    /* ---- one knob for each organ, on a rail under its arteriole */
    function rad(v){ return v < X.RMIN ? 0 : v; }
    function words1(v){ v = rad(v); return v === 0 ? 'shut' : v === 1 ? 'usual radius' : v.toFixed(2) + (v > 1 ? ' times' : ' of') + ' the usual radius'; }
    var knobs = {}, dragging = false; X.ORGANS.forEach(function(o){
      var k = knobs[o.id] = K.drag(layer, { key: 'hph-bf-' + o.id, label: 'Arterioles of ' + o.the, min: 0, max: X.RMAX, step: 0.01, value: 1, track: [0, 0, 10, 0], valuetext: words1, quiet: true,
        onInput: function(v){ first(); S.st.r[o.id] = rad(v); S.did = o.id; now(); if(!use[o.id]){ use[o.id] = 1; use('knob-' + o.id); } tour.did('knob'); if(S.q && S.q.touched) S.q.touched(); } });
      k.el.classList.add('bf-knob'); });
    window.addEventListener('pointerdown', function(e){ if(e.target.closest && e.target.closest('.bf-knob')) dragging = true; }, true); ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(dragging){ dragging = false; layout(); } }); });
    function sync(){
      var q = S.q, w = X.which(S.st); IDS.forEach(function(k){ var on = !q || q.p.type === 'set' && !q.done && q.p.lock.indexOf(k) < 0; knobs[k].hide(!on); knobs[k].value(S.st.r[k]); });
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); }); HB.forEach(function(b){ var y = b.v === S.st.hold; b.setAttribute('aria-checked', y ? 'true' : 'false'); b.tabIndex = y ? 0 : -1; });
    }

    /* ================================================================ what is drawn: A runs after S.st */
    var A = { r: {}, P: X.PA, t: 1, from: null }, raf = 0, last = 0, clock = 0, seen = true, C = [], acc = {};
    function goal(){ return X.solve(S.st); }
    function show(){ return X.blend({ r: A.r, hold: S.st.hold }, A.P); }
    function snap(){ IDS.forEach(function(k){ A.r[k] = S.st.r[k]; }); A.P = goal().P; A.t = 1; }
    function now(){ snap(); sync(); words(); if(K.reduced()) fill(); paint(); run(); }                                   // a drag: at once
    function glide(){ sync(); if(K.reduced()){ now(); return; } A.from = { r: Object.assign({}, A.r), P: A.P }; A.t = 0; run(); }   // a case or a switch: over 0.7 s
    function run(){ if(!raf && seen && !document.hidden && !K.reduced()){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ now(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt;
      if(A.t < 1){ A.t = Math.min(1, A.t + dt / 0.7); var u = A.t * A.t * (3 - 2 * A.t), g = goal(); IDS.forEach(function(k){ A.r[k] = mix(A.from.r[k], S.st.r[k], u); }); A.P = mix(A.from.P, g.P, u); if(A.t >= 1){ snap(); words(); } }
      step(dt, show()); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 552 : 580) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000, g = G = { W: W, H: H, ph: ph, wide: wide, d: ph ? -1 : 1 };
      g.pw = wide ? clamp(W * 0.21, 236, 300) : 0; var SW = W - g.pw;
      if(ph){ g.s = Math.min(0.4, W * 0.00106); g.cx = W - 27 - 222 * g.s; g.cy = 92; g.top = 178; g.ax = W - 14; g.vx = 14; g.arch = g.cy - 160 * g.s - 6; g.join = g.top; g.low = g.top - 8; g.rh = (H - g.top - 6) / 6; }
      else { g.s = wide ? clamp((H - 130) / 560, 0.5, 0.78) : clamp(W * 0.00068, 0.42, 0.62); g.cx = 16 + 226 * g.s; g.cy = wide ? H * 0.5 : H < 500 ? H * 0.67 : H * 0.62; g.top = 8; g.ax = g.cx + 226 * g.s + 26; g.vx = SW - 24; g.arch = g.cy - 160 * g.s - 4; g.join = g.arch + 34; g.low = H - 20; g.rh = (H - 52) / 6; }
      g.tr = ph ? 8 : wide ? 12 : 10; g.br = ph ? 5.6 : 7.5; g.cr = ph ? 3 : 3.9;
      var L = Math.abs(g.vx - g.ax); g.a0 = ph ? 16 : 26; g.a1 = g.a0 + (ph ? 104 : clamp(L * 0.28, 112, 184)); g.ow = ph ? 82 : clamp(L * 0.26, 100, 168); g.o0 = g.a1 + (ph ? 7 : 16); g.o1 = g.o0 + g.ow; g.rx = g.o1 + (ph ? 6 : 14);
      if(wide) g.dial = [SW + g.pw / 2, 0, Math.min(g.pw * 0.36, H * 0.19)], g.dial[1] = 54 + g.dial[2]; else if(ph) g.dial = [58, 74, Math.min(46, (g.cx - 230 * g.s) * 0.29)]; else { g.dial = [g.cx, 0, H < 500 ? 47 : 62]; g.dial[1] = (H < 500 ? 34 : 40) + g.dial[2]; }
      if(ph) g.dial[0] = Math.max(g.dial[2] + 10, (g.cx - 230 * g.s) / 2);
      bg = null; ways(); IDS.forEach(function(k, i){ var y = rowY(i) + g.rh * (ph ? 0.68 : 0.7); knobs[k].place(rail(k)); }); C = []; fill(); sync(); paint(); if(cue.active()) cue.place();
    }
    function rail(k){ var y = rowY(IDS.indexOf(k)) + G.rh * (G.ph ? 0.68 : 0.7), a = ux(G.a0 + 18), b = ux(G.a1 - 18); return [Math.min(a, b), y, Math.max(a, b), y]; } // left is shut, right is wide
    function ux(u){ return G.ax + G.d * u; }                               // along a row, from the artery to the vein
    function rowY(i){ return G.top + G.rh * i; }
    function tubeY(i){ return rowY(i) + (G.ph ? 14 : Math.min(23, G.rh * 0.28)); }
    function port(n){ var p = B.PORT[n]; return [G.cx + p[0] * G.s, G.cy + p[1] * G.s]; }
    /* the way of a cell: out of the left ventricle, through one organ by one of three small paths, back, through one lung */
    var WAY = {}, VES = null;
    function ways(){
      var g = G, s = g.s, H1 = function(x, y){ return [g.cx + x * s, g.cy + y * s]; }, ao = B.smooth([H1(44, 70), H1(24, 0), H1(16, -96), [g.cx + 34 * s, g.arch + 8 * s], [g.cx + 74 * s, g.arch], [g.ax - 30 * (g.ph ? 0.8 : 1), g.arch], [g.ax - 4, g.arch + 14], [g.ax, g.join]]);
      var back = g.ph ? [[g.vx, g.low], [port('cava')[0] - 6, g.low], [port('cava')[0], g.low - 12]] : [[g.vx, g.low], [port('cava')[0] + 10, g.low], [port('cava')[0], g.low - 12]], rh = [port('cava'), H1(-72, -10), H1(-54, 12), H1(-34, 60), H1(-14, 40), H1(-14, -52), H1(-8, -94)], cava = back.concat([port('cava')]);
      VES = { ao: ao.filter(function(p, i){ return i >= 20; }), cava: cava }; WAY = {};
      IDS.forEach(function(k, i){ var y = tubeY(i), oy = rowY(i) + g.rh * 0.5; [-1, 0, 1].forEach(function(j){ [-1, 1].forEach(function(side){
        var P = ao.slice(), m = {}, add = function(Q){ Q.forEach(function(p){ P.push(p); }); }; add([[g.ax, y]]); m.b = P.length - 1; add([[ux(g.a0), y], [ux(g.a1), y], [ux(g.o0 - 2), y]]); m.c0 = P.length - 1;
        add(B.smooth([[ux(g.o0 - 2), y], [ux(g.o0 + g.ow * 0.1), mix(y, oy, 0.55) + j * g.rh * 0.1], [ux(g.o0 + g.ow * 0.26), oy + j * g.rh * 0.23], [ux(g.o0 + g.ow * 0.5), oy + j * g.rh * 0.29 + Math.sin(i * 2 + j) * 3], [ux(g.o0 + g.ow * 0.74), oy + j * g.rh * 0.23], [ux(g.o1 - g.ow * 0.1), mix(y, oy, 0.55) + j * g.rh * 0.1], [ux(g.o1 + 2), y]]).slice(1)); m.c1 = P.length - 1; add([[g.vx, y]]); m.v = P.length - 1;
        add(cava.slice(0, -1)); add(B.smooth(rh)); m.l0 = P.length - 1; var lx = side * 165;
        add(B.smooth([H1(-8, -94), H1(side < 0 ? -58 : 52, -110), H1(side * 100, -92), H1(side * 134, -56), H1(lx + side * 26, -30), H1(lx + side * 22, 30), H1(lx - side * 14, 14), H1(side * 134, -22), H1(side * 100, -34), H1(side < 0 ? 0 : 66, -40), H1(60, -30)]).slice(1)); m.l1 = P.length - 1; add(B.smooth([H1(60, -30), H1(58, 14), H1(48, 64)]).slice(1));
        B.long(P); var D = {}; for(var n in m) D[n] = P.len[m[n]]; D.a0 = D.b + g.a0; D.a1 = D.b + g.a1; P.D = D; P.k = k; WAY[k + j + side] = P; }); }); });
    }
    /* ---- the cells. K1 cells a second for each liter a minute, so the count passing any point goes with the flow there */
    var K1 = 2.5, V0 = 150, VB = 82, seed = 7; function r1(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function speed(P, d, o, rel){ var D = P.D; return d > D.b && d < D.v ? VB * rel[P.k] * (d > D.c0 && d < D.c1 ? 0.8 : 1) : V0 * rel.all * (d > D.l0 && d < D.l1 ? 0.6 : 1) * (G.ph ? 0.72 : 1); }
    function step(dt, o){
      var rel = { all: Math.sqrt(clamp(o.co / X.REST_CO, 0, 6)) }; IDS.forEach(function(k){ rel[k] = Math.sqrt(clamp(o.flow[k] * 1000 / X.org(k).rest, 0, 8)) * (G.ph ? 0.72 : 1); });
      for(var i = C.length - 1; i >= 0; i--){ var q = C[i]; q.d += speed(q.P, q.d, o, rel) * dt; if(q.d >= q.P.all) C.splice(i, 1); }
      IDS.forEach(function(k, n){ if(acc[k] == null) acc[k] = n * 0.16; acc[k] += o.flow[k] * K1 * dt; while(acc[k] >= 1){ acc[k] -= 1; C.push({ P: WAY[k + (Math.floor(r1() * 3) - 1) + (r1() < 0.5 ? -1 : 1)], d: r1() * 6, off: r1() * 1.3 - 0.65 }); } });
    }
    function fill(){ var o = show(), i; C = []; seed = 7; acc = {}; if(!(o.co > 0)) return; for(i = 0; i < 620; i++) step(0.06, o); }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    var TEMP = {}; function organPic(k){ // the organ as it is, and pale as it looks with little blood
      if(TEMP[k]) return TEMP[k]; var w = G.ow, h = G.rh - 4, mk = function(pale){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); B.organ(c, k, w / 2, h / 2, w, h); if(pale){ c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(150,164,184,.62)'; c.fillRect(0, 0, w, h); } return v; }; return (TEMP[k] = [mk(0), mk(1)]);
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H, i; TEMP = {}; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = B.lin(c, 0, 0, W, H, ['#22384D', '#14263A', '#0F1D2D']); c.fillRect(0, 0, W, H);
      // the outline of a chest behind heart and lungs
      c.save(); c.translate(g.cx, g.cy); c.scale(g.s, g.s); c.beginPath(); c.moveTo(-46, -232); c.bezierCurveTo(-46, -186, -120, -184, -196, -160); c.bezierCurveTo(-236, -140, -236, -60, -222, 20); c.lineTo(-206, 190); c.lineTo(206, 190); c.lineTo(222, 20); c.bezierCurveTo(236, -60, 236, -140, 196, -160); c.bezierCurveTo(120, -184, 46, -186, 46, -232); c.closePath(); c.fillStyle = 'rgba(236,196,168,.13)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,220,196,.22)'; c.stroke(); c.restore();
      IDS.forEach(function(k, n){ var a = Math.min(ux(g.a0 - 6), ux(Math.abs(g.vx - g.ax) - g.tr - 6)), b = Math.max(ux(g.a0 - 6), ux(Math.abs(g.vx - g.ax) - g.tr - 6)); B.rr(c, a, rowY(n) + 2, b - a, g.rh - 4, 12); c.fillStyle = 'rgba(255,240,226,.065)'; c.fill(); });
      // veins first, then arteries
      var y0 = tubeY(0), y5 = tubeY(5), veins = [[[g.vx, g.ph ? y5 : y0], [g.vx, g.low]].concat(VES.cava.slice(1))]; IDS.forEach(function(k, n){ line(c, [[ux(g.o1), tubeY(n)], [g.vx, tubeY(n)]], g.br * 2 + 5, VEND); }); line(c, veins[0], g.tr * 2 + 5, VEND); IDS.forEach(function(k, n){ line(c, [[ux(g.o1), tubeY(n)], [g.vx, tubeY(n)]], g.br * 2, VEN); }); line(c, veins[0], g.tr * 2, VEN); line(c, veins[0], g.tr * 0.9, 'rgba(255,255,255,.12)');
      [-1, 1].forEach(function(d){ var q = function(x, y){ return [g.cx + x * g.s, g.cy + y * g.s]; }, v = [B.smooth([q(d < 0 ? -58 : 52, -110), q(d * 100, -92), q(d * 134, -56)]), B.smooth([q(d * 134, -22), q(d * 100, -34), q(d < 0 ? 0 : 66, -40)])]; [[0, VEND, 5], [0, VEN, 0], [1, ARTD, 5], [1, ART, 0]].forEach(function(z){ line(c, v[z[0]], 19 * g.s + z[2], z[1]); }); });
      [-1, 1].forEach(function(d){ B.lung(c, g.cx + d * 165 * g.s, g.cy + 4 * g.s, g.s, d, 0.4); });
      IDS.forEach(function(k, n){ line(c, [[g.ax, tubeY(n)], [ux(g.o0), tubeY(n)]], g.br * 2 + 5, ARTD); }); var tr = [[g.ax, Math.min(y0, g.join)], [g.ax, y5]]; line(c, tr, g.tr * 2 + 5, ARTD); line(c, VES.ao, g.tr * 2.2 + 5, ARTD); IDS.forEach(function(k, n){ line(c, [[g.ax, tubeY(n)], [ux(g.o0), tubeY(n)]], g.br * 2, ART); }); line(c, tr, g.tr * 2, ART); line(c, VES.ao, g.tr * 2.2, ART); line(c, tr, g.tr * 0.9, 'rgba(255,255,255,.14)');
      if(g.wide){ var x = W - g.pw; c.fillStyle = B.lin(c, x, 0, W, 0, ['#EFE4D0', '#F8F0E1']); c.fillRect(x, 0, g.pw, H); c.fillStyle = '#8C6F52'; c.fillRect(x, 0, 5, H); }
      return v;
    }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, g = G, o = show(), hid = hideNums(), pump = Math.min(1.35, Math.sqrt(o.co / X.REST_CO)), beat = K.reduced() || !(o.co > 0) ? 0 : Math.pow(Math.max(0, Math.sin(clock * 6.6)), 1.5) * pump;
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      B.heart(c, g.cx, g.cy, g.s, beat);
      line(c, VES.ao.slice(0, 12), g.tr * 2.2 + 3, 'rgba(111,22,28,0)');
      // organs, their small vessels and the arteriole of each
      IDS.forEach(function(k, i){
        var ratio = o.flow[k] * 1000 / X.org(k).rest, y = tubeY(i), oy = rowY(i) + g.rh / 2, x0 = Math.min(ux(g.o0), ux(g.o1)), pic = organPic(k), glow = clamp((ratio - 1) / 2.5, 0, 1); if(glow > 0.01){ c.fillStyle = B.rad(c, x0 + g.ow / 2, oy, 4, g.ow * 0.62, ['rgba(255,90,60,' + (0.55 * glow).toFixed(3) + ')', 'rgba(255,90,60,0)']); c.save(); c.beginPath(); c.rect(x0 - 12, rowY(i) + 2, g.ow + 24, g.rh - 4); c.clip(); c.fillRect(x0 - 40, rowY(i), g.ow + 80, g.rh); c.restore(); }
        c.drawImage(pic[0], x0, rowY(i) + 2, g.ow, g.rh - 4); if(ratio < 1){ c.globalAlpha = clamp(1 - ratio, 0, 1); c.drawImage(pic[1], x0, rowY(i) + 2, g.ow, g.rh - 4); c.globalAlpha = 1; }
        [-1, 0, 1].forEach(function(j){ var P = WAY[k + j + '1'], a = P.len.indexOf(P.D.c0), Q = []; for(var n = 0; n < P.length; n++) if(P.len[n] >= P.D.c0 - 0.01 && P.len[n] <= P.D.c1 + 0.01) Q.push(P[n]); line(c, Q, g.cr * 1.5 + 2, 'rgba(80,16,32,.5)'); line(c, Q, g.cr * 1.5, 'rgba(255,222,210,.6)'); });
        if(!knobs[k].el.hidden){ var K0 = rail(k), ry = K0[1], xa = K0[0], xb = K0[2], xr = mix(xa, xb, 1 / X.RMAX), hw = g.ph ? 6 : 7.5; c.beginPath(); c.moveTo(xa, ry - 1.2); c.lineTo(xb, ry - hw); c.arc(xb, ry, hw, -Math.PI / 2, Math.PI / 2); c.lineTo(xa, ry + 1.2); c.closePath(); c.fillStyle = 'rgba(255,214,200,.34)'; c.fill(); line(c, [[xr, ry - hw - 1], [xr, ry + hw + 1]], 2, 'rgba(255,246,230,.75)'); }
        var ar = g.br * 1.02 * A.r[k]; c.fillStyle = 'rgba(20,38,58,1)'; c.fillRect(Math.min(ux(g.a0), ux(g.a1)), y - g.br - 3, g.a1 - g.a0, g.br * 2 + 6); B.arteriole(c, ux(g.a0), ux(g.a1), y, ar, g.br * 1.02);
      });
      // the cells
      var p = [0, 0]; for(var n = 0; n < C.length; n++){ var q = C[n], D = q.P.D, d = q.d, inA = d > D.a0 && d < D.a1, inC = d > D.c0 && d < D.c1, lum = inA ? g.br * A.r[q.P.k] : d > D.b && d < D.v ? g.br : g.tr, r = inC ? g.cr * 0.9 : Math.min(g.cr, lum * 0.86); if(inA && A.r[q.P.k] < 0.12) continue; p.off = inC ? 0 : q.off * Math.max(0, lum - r); B.at(q.P, d, p); var ox = d < D.c0 ? 1 : d < D.c1 ? 1 - (d - D.c0) / (D.c1 - D.c0) : d < D.l0 ? 0 : d < D.l1 ? clamp((d - D.l0) / (D.l1 - D.l0) * 1.6 - 0.2, 0, 1) : 1; B.cell(c, p[0], p[1], r, ox); }
      // the numbers of each organ
      IDS.forEach(function(k, i){ var x = ux(g.rx), al = g.ph ? 'right' : 'left', y = rowY(i), z = X.org(k), ratio = o.flow[k] * 1000 / z.rest, px = g.ph ? 12.5 : g.rh < 72 ? 13 : 15, dl = Math.round((ratio - 1) * 100), room = Math.abs(g.vx - x) - g.tr - 6, nm = B.wid(c, z.name, px, font) > room ? 'Skin, the rest' : z.name, F = hid ? '?' : X.num(Math.round(o.flow[k] * 1000)), y1 = y + g.rh * (g.wide ? 0.55 : 0.49), y2 = y + g.rh * (g.wide ? 0.78 : 0.7), y3 = y + g.rh * 0.89;
        txt(c, nm, x, y1, px, CREAM, al); var t = F + ' mL/min', dt = hid || !dl ? '' : (dl > 0 ? '+' : '−') + Math.abs(dl) + '%';
        txt(c, t, x, y2, px, '#FFFFFF', al, 800); var w = B.wid(c, t, px, font), rt = A.r[k] < 0.005 ? 'shut' : 'radius ' + A.r[k].toFixed(2);
        if(g.ph){ txt(c, rt, x, y3, 11, 'rgba(255,246,230,.82)', al, 800); if(dt) txt(c, dt, g.vx + g.tr + 5, y3, 12, dl > 0 ? MORE : LESS, 'left'); }
        else { var in3 = w + 10 + B.wid(c, dt, px, font) > room; if(dt) txt(c, dt, in3 ? g.vx - g.tr - 6 : x + w + 10, in3 ? y3 : y2, in3 ? 13 : px, dl > 0 ? MORE : LESS, in3 ? 'right' : 'left'); var nw = B.wid(c, nm, px, font); if(g.wide) txt(c, rt, x + nw + 12, y1, 12.5, 'rgba(255,246,230,.8)', 'left', 800); else txt(c, rt, x, y3, 12.5, 'rgba(255,246,230,.8)', 'left', 800); } });
      gauges(c, o, hid);
    }
    function gauges(c, o, hid){
      var g = G, D = g.dial, lim = goal().lim, held = S.st.hold === 'pressure' && !lim, heldO = S.st.hold === 'output' && !lim, tp = o.g > 0 ? (o.tpr > 999 ? '999+' : X.num(o.tpr, 1)) : 'no limit', dk = g.wide ? INK : CREAM, co = hid ? '?' : X.num(o.co, 1), px = g.ph ? 11.5 : 14.5;
      B.dial(c, D[0], D[1], D[2], A.P, { max: 200, step: 50, rest: X.PA, unit: 'mmHg', font: font, hide: hid && S.st.hold === 'output' }); txt(c, g.ph ? 'Arterial pressure' : held ? 'Arterial pressure, held' : 'Arterial pressure', D[0], D[1] - D[2] - (g.ph ? 10 : 16), px, dk, 'center');
      if(g.wide){ // all organs as one tube
        var x0 = g.W - g.pw + 26, x1 = g.W - 22, y = D[1] + D[2] + Math.min(120, g.H * 0.19), rr = Math.min(24, g.H * 0.04), R = Math.min(rr * 2.1, rr * o.tube), m = (x0 + x1) / 2; txt(c, 'All organs as one tube', m, y - rr * 2.1 - 20, px, dk, 'center');
        c.save(); c.setLineDash([5, 5]); c.lineWidth = 1.6; c.strokeStyle = '#1D6B4F'; [-1, 1].forEach(function(d){ c.beginPath(); c.moveTo(x0, y + d * rr); c.lineTo(x1, y + d * rr); c.stroke(); }); c.restore();
        B.arteriole(c, x0, x1, y, R, rr); c.save(); c.setLineDash([5, 5]); c.lineWidth = 1.8; c.strokeStyle = '#1D6B4F'; [-1, 1].forEach(function(d){ c.beginPath(); c.moveTo(x0, y + d * rr); c.lineTo(x1, y + d * rr); c.stroke(); }); c.restore();
        var N = Math.max(0, Math.round(9 * Math.sqrt(o.co / X.REST_CO) * 1.6)), sp = Math.sqrt(o.co / X.REST_CO) * 60; for(var i = 0; i < N; i++){ var f = (i / N + rnd(i, 4) * 0.05 + clock * sp / (x1 - x0)) % 1; B.cell(c, mix(x0 + 8, x1 - 8, f), y + (rnd(i, 5) - 0.5) * 1.5 * Math.max(0, R - 5), Math.min(5, R * 0.8), 1 - f); }
        txt(c, hid ? '?' : tp, m, y + rr * 2.1 + 24, 24, '#8A2A12', 'center'); txt(c, 'total resistance, mmHg per L/min', m, y + rr * 2.1 + 46, 12.5, '#4B4238', 'center', 800);
      } else txt(c, 'Total resistance ' + (hid ? '?' : tp), D[0], D[1] + D[2] + (g.ph ? 12 : 18), px, g.ph ? '#FFC9B8' : '#FFC9B8', 'center');
      // on the chest: what the heart pumps, and that the lungs get all of it
      if(g.ph){ B.pill(c, 'Heart and lungs: ' + co + ' L/min', g.cx, g.top - 26, 11.5, INK, '#FFE7A8', 'center', font); if(held) txt(c, 'held', D[0], D[1] + D[2] + 26, 11.5, '#BFE8D6', 'center'); }
      else { var y9 = g.cy + 142 * g.s + 12; B.pill(c, 'Heart pumps ' + co + ' L/min' + (heldO ? ', held' : ''), g.cx + 6, y9, g.wide ? 14.5 : 12.5, INK, '#FFE7A8', 'center', font); B.pill(c, 'Lungs get all ' + co, g.cx + 6, y9 + (g.wide ? 31 : 26), g.wide ? 14.5 : 12.5, INK, '#CFE2FF', 'center', font); }
    }

    /* ---- words */
    function words(){
      var o = goal(), hid = hideNums(), lab = 'Heart and lungs, one artery, six organs side by side and one vein. ' + (hid ? 'The numbers are hidden while the question is open.' : 'Arterial pressure ' + Math.round(o.P) + ' millimeters of mercury, output ' + X.num(o.co, 1) + ' liters a minute. ' + X.ORGANS.map(function(z){ return z.name + ' ' + X.num(Math.round(o.flow[z.id] * 1000)); }).join(', ') + ' milliliters a minute.');
      cv.setAttribute('aria-label', lab); if(S.q) return; cause.say(X.says(S.st, S.did)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    // beside its knob, on its own row: above it, it lay on the knob of the kidneys
    var cue = K.cue(layer, { key: 'hph-bf', text: 'Drag to shut muscle', get side(){ return G && G.ph ? 'left' : 'right'; }, at: function(){ return G ? [knobX('muscle'), rail('muscle')[1]] : [40, 40]; } });
    function knobX(k){ var q = rail(k); return mix(q[0], q[2], S.st.r[k] / X.RMAX); }
    var tour = K.tour({ key: 'hph-bf', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag a knob to open or shut the arterioles of one organ.', target: function(){ return knobs.muscle.el.querySelector('.tk2-knob'); } },
      { id: 'hold', text: 'Choose what stays the same. In a real body, reflexes guard the pressure.', target: function(){ return hold; } },
      { id: 'case', text: 'Try a meal or a run, once with each choice.', target: function(){ return pre; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'bf-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = goal(); ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['Organ', 'Radius', 'Resistance', 'Flow, mL/min'], X.ORGANS.map(function(z){ var r = S.st.r[z.id]; return [z.name, r ? r.toFixed(2) : 'shut', r ? X.num((o.P - X.PV) / o.flow[z.id], 0) : 'no limit', X.num(Math.round(o.flow[z.id] * 1000))]; }).concat([['All together', '', o.g > 0 ? X.num(o.tpr, 1) : 'no limit', X.num(Math.round(o.co * 1000))]]), 'What the picture shows now. Resistance in mmHg per L/min.')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'bf-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = X.same(p.from.r, p.to.r) || p.type === 'set' && p.kind !== 'pressure'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.st = X.state(q.done ? p.to : p.from); S.did = null; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; snap(); layout(true); words();
      var form = el('form', 'bf-form'), msg = el('div', 'bf-msg'), sol = el('ol', 'bf-sol'), act = el('div', 'bf-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'bf-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'bf-op', '<input type="radio" name="bf-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else if(p.type !== 'set'){ num = el('label', 'bf-num', '<span class="bf-l">' + p.lab + '</span><span class="bf-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri bf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(p.type === 'set') return S.st; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); var ans = p.type === 'set' ? (shown ? 'The knobs now show one way to do it' : 'Right. That does it') : inp ? nice(p) + ' ' + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = nice(p); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (p.type === 'set' ? ans + '. ' : shown ? 'The answer: ' : 'Right. ') + '</b>' + (p.type === 'set' ? '' : ans + '.') + '</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'bf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.type !== 'set' || shown) S.st = X.state(p.to); q.place(); layout(); glide(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function nice(p){ return X.num(p.key, p.unit === 'mL/min' || p.unit === 'mmHg' ? 0 : p.unit === 'L/min' ? 2 : 1); }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.did = null; snap(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'bf-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); snap(); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__bf = { S: S, A: A, G: function(){ return G; }, C: function(){ return C; }, show: show, goal: goal, step: function(dt){ step(dt, show()); }, set: function(r, h){ Object.assign(S.st.r, r); if(h) S.st.hold = h; now(); }, mode: function(m){ go(m, false); } };
  });
})();
