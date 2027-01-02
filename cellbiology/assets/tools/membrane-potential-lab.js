/* Membrane Potential Lab (cellbiology/tools/membrane-potential-lab.html): docs/tools-v2-membrane-potential-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: the voltage sits near the equilibrium potential of whichever ion can cross.
   A slab of cell membrane seen from outside and cut open at the front: 100 channels of each kind on its face, one of each cut
   open, the fluids with their ions, and a voltmeter whose scale carries each ion's equilibrium potential. The student opens
   channels (tab 1) or changes one ion's gradient (tab 2).

   S.st is what is set; A is what the picture shows now. A.V runs to the model's voltage, and the charges, the flows, the needle
   and the number all read A.V, so they never disagree. The cause line names where it settles.
   Model: CelMath.membranePotentialLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.membranePotentialLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, IONS = X.IONS, ION = X.ION;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, as in the notes' figures: purple K+, blue Na+, green Cl-, brown Ca2+, red the voltage. a light, b mid, c deep. */
  var CI = { K: ['#D9CBF0', '#7A5BA8', '#4B3373'], Na: ['#BFE3EF', '#2F87A3', '#14566C'], Cl: ['#C6E8D2', '#4C9A6A', '#22603C'], Ca: ['#F5D9B5', '#B4691F', '#74400B'] };
  var TX = { light: { K: '#5B3E8C', Na: '#14607A', Cl: '#22643E', Ca: '#7E460D' }, dark: { K: '#D9C8F5', Na: '#A6DDEE', Cl: '#A9E0BD', Ca: '#F3C996' } };
  var C = {
    light: { o0: '#E4F4FB', o1: '#B9DEEE', i0: '#FBEFD6', i1: '#EFD8AC', lab: '#0B1B33', halo: 'rgba(255,255,255,.9)', top0: '#F0D9A6', top1: '#E2BE77', head0: '#FFE7B0', head1: '#D79A3C', headS: '#8A5A17', core: '#FBF3DF', tail: '#C9A566', shut: '#A98140', panel: '#FFFFFF', pS: '#5B6B78', pT: '#0B1B33', tick: '#73818C', v: '#B8330F' },
    dark: { o0: '#1C3B49', o1: '#142C38', i0: '#3E3525', i1: '#2B2418', lab: '#F6F3EA', halo: 'rgba(12,20,26,.85)', top0: '#8D713B', top1: '#6F5628', head0: '#E8C88A', head1: '#A2742B', headS: '#4C320C', core: '#4C412B', tail: '#8F7440', shut: '#4F3B17', panel: '#16232C', pS: '#8FA3B1', pT: '#F4F7F8', tick: '#9FB0BB', v: '#FF9A7A' }
  }, P;

  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, a, b, st){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, r * 0.15); c.strokeStyle = st; c.stroke(); }

  T.mount('membrane-potential-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(){ return { kind: 'cell', cell: X.rest() }; }
    function freshOne(ion){ var d = { K: [15, 150], Na: [145, 12], Cl: [110, 8], Ca: [1.2, 0.0001] }[ion || 'K']; return { kind: 'one', ion: ion || 'K', out: d[0], inn: d[1] }; }
    var EX = { cell: fresh(), one: freshOne() }, tab = 'cell', S = { mode: 'explore', q: null, st: EX.cell }, G = null, dpr = 1, font = 'sans-serif', bg = null, pores = null, poreKey = '', over = null, overKey = '', SPR = {};

    /* ---- the stage */
    var stage = el('div', 'mp-stage'), WHY = { cell: 'The ion that crosses most easily pulls the voltage hardest', one: 'At one voltage, an ion’s gradient is exactly balanced' };
    var head = K.head({ purpose: WHY.cell, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to change', big: true, value: 'cell', items: [{ value: 'cell', label: 'Open channels' }, { value: 'one', label: 'Change a gradient', short: 'Gradient' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'mp-scene', '<svg class="mp-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="mp-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'mp-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the voltage is where it is' }), why = el('div', 'mp-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'mp-bar'); layer.el.appendChild(bar);
    var bR = el('button', 'mp-b', K.icon('again') + '<span>Back to rest</span>'); bR.type = 'button'; bR.addEventListener('click', function(){ if(S.st.kind === 'cell') EX.cell = S.st = fresh(); else EX.one = S.st = freshOne(S.st.ion); syncKnobs(); change(); }); 
    var chips = el('div', 'mp-ions'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Which ion can cross');
    ['K', 'Na', 'Cl', 'Ca'].forEach(function(k){ var b = el('button', 'mp-ion is-' + k, ION[k].h); b.type = 'button'; b.dataset.ion = k; b.addEventListener('click', function(){ if(S.q || S.st.ion === k) return; EX.one = S.st = freshOne(k); syncKnobs(); change(true); T.event('cellbiology-tool-set', { tool: 'membrane-potential-lab', what: 'ion' }); }); chips.appendChild(b); });
    bar.appendChild(chips); bar.appendChild(bR);
    var kn = {}, ko = {}; // the channel knobs; the two concentration knobs of the ion on screen
    function idx(list, v){ var b = 0; list.forEach(function(x, i){ if(Math.abs(x - v) < Math.abs(list[b] - v)) b = i; }); return b; }
    IONS.forEach(function(k){
      kn[k] = K.drag(layer, { key: 'cel-mp-' + k, label: 'Open ' + ION[k].name + ' channels, out of 100', min: 0, max: X.STOPS.length - 1, step: 1, value: idx(X.STOPS, S.st.cell.n[k]), track: [0, 0, 1, 0], chip: false,
        valuetext: function(v){ return X.STOPS[v] + ' open'; }, onInput: function(v){ S.st.cell.n[k] = X.STOPS[v]; first(); if(S.q) S.q.touched(); if(k === 'Na') tour.did('na'); if(k === 'K') tour.did('k'); change(); } });
      kn[k].el.classList.add('is-' + k);
    });
    function concKnobs(){ // each ion has its own range, so the two knobs are made again for it
      ['out', 'inn'].forEach(function(w, side){ if(ko[w]) ko[w].el.remove(); var ion = S.st.ion, L = X.stops(ion, side);
        ko[w] = K.drag(layer, { key: 'cel-mp-' + w, label: ION[ion].name + (side ? ' inside' : ' outside') + ', in millimolar', min: 0, max: L.length - 1, step: 1, value: idx(L, S.st[w]), track: [0, 0, 1, 0], chip: false, tagSide: 'up',
          valuetext: function(v){ return X.conc(L[v]) + ' millimolar'; }, tag: function(v){ return X.conc(L[v]) + ' mM ' + (side ? 'inside' : 'outside'); }, onInput: function(v){ S.st[w] = L[v]; first(); tour.did('conc'); change(); } });
        ko[w].el.classList.add('is-' + ion); });
    }
    function knobsOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function syncKnobs(){
      var cell = S.st.kind === 'cell', on = knobsOn(); IONS.forEach(function(k){ kn[k].hide(!cell || !on); if(cell) kn[k].value(idx(X.STOPS, S.st.cell.n[k])); });
      if(!cell && on) concKnobs(); ['out', 'inn'].forEach(function(w){ if(ko[w]) ko[w].hide(cell || !on); });
      bar.hidden = !!S.q; chips.hidden = cell; chips.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.ion === S.st.ion)); }); bR.classList.toggle('is-ic', !cell); bR.setAttribute('aria-label', cell ? 'Back to rest' : 'Start this ion again'); bR.title = bR.getAttribute('aria-label'); place();
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (ph ? (knobsOn() ? 540 : 400) : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 520 : 560, ph ? 580 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, one = S.st.kind === 'one', k = knobsOn(), g = { W: W, H: H, nar: nar, one: one };
      g.mw = nar ? 112 : clamp(W * 0.2, 198, 230); g.mx = W - g.mw - (nar ? 5 : 14); g.my = nar ? 6 : 14; g.mh = H - 2 * g.my - (S.q && window.innerWidth >= 1000 ? 34 : 0); /* the frame's full screen button has the corner */ g.fw = g.mx - (nar ? 5 : 20);
      g.y0 = S.q ? 8 : 54; var short = H < 500 && !nar, low = (short ? 8 : 14), knob = 40;
      g.oT = g.y0 + (nar ? 11 : 15); g.oL = g.oT + (nar ? 20 : 25); g.oK = g.y0 + 58; g.oX = nar ? 8 : 18; if(!nar && !one && !S.q){ g.oT = 29; g.oL = 67; g.oX = 172; } // beside Back to rest
      if(one && k) g.oT = g.oK + (nar ? 30 : 0); // under the knob on a phone, left of its track elsewhere
      var oE = one && k ? g.oK + 24 : g.oL + 14; // title, amounts, knob, end of the head
      g.surf = clamp(H * (short ? 0.1 : 0.115), 42, 78); g.rim = nar ? 17 : 21; g.face = clamp(H * 0.14, 56, 92);
      g.iL = H - (nar ? 14 : 19); g.iT = g.iL - (nar ? 19 : 25); g.iN = g.iT - (nar ? 18 : 23); g.iK = one ? H - (nar ? 26 : 30) : g.iN - 31; var iS = k ? g.iK - (one ? 62 : 26) : g.iN - 14; // from the bottom: amounts, title, how many are open, knob
      var room = iS - oE - g.surf - g.rim - g.face - (nar ? 20 : 24); g.oI = [oE, oE + room / 2]; g.yS = g.oI[1]; g.yT = g.yS + g.surf + g.rim; g.yB = g.yT + g.face; g.iI = [g.yB + (nar ? 20 : 24), iS];
      if(one && k) g.iT = g.iK - 62; g.up = nar && k && !one ? g.yB + 38 : 0; if(g.up) g.iI[1] = g.iK + 8;
      g.r = nar ? 5.6 : 8; g.per = nar ? 20 : 5; g.x0 = nar ? 4 : 12; g.cols = one ? 1 : 3; g.cw = (g.fw - g.x0) / g.cols; g.cs = nar ? 0.62 : clamp(g.face / 84, 0.8, 1.1); 
      g.ax = g.mx + (nar ? 63 : g.mw - 65); g.sT = g.my + (nar ? 84 : 96); g.sB = g.my + g.mh - (nar ? 18 : 22);
      G = g; bg = pores = over = null; poreKey = ''; SPR = {}; slots(); place(); ionsTo(true); if(A.V == null) snap(); paint();
    }
    function cX(i){ return G.x0 + G.cw * (i + 0.5); }
    function ionAt(i){ return G.one ? S.st.ion : IONS[i]; }
    function place(){
      if(!G) return; IONS.forEach(function(k, i){ var w = Math.min(G.cw * 0.5 - (G.nar ? 20 : 34), 110); kn[k].place(G.up ? [cX(i), G.iK, cX(i), G.up] : [cX(i) - w, G.iK, cX(i) + w, G.iK]); }); // a phone's columns are narrow: there the tracks stand up
      var m = G.nar ? 62 : 190; if(ko.out) ko.out.place([G.x0 + m, G.oK, G.fw - m, G.oK]); if(ko.inn) ko.inn.place([G.x0 + m, G.iK, G.fw - m, G.iK]);
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ the still picture */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, x, i, r = M.rng(4), g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.yT); g.addColorStop(0, P.o0); g.addColorStop(1, P.o1); c.fillStyle = g; c.fillRect(0, 0, W, G.yT);
      g = c.createLinearGradient(0, G.yB, 0, H); g.addColorStop(0, P.i0); g.addColorStop(1, P.i1); c.fillStyle = g; c.fillRect(0, G.yB - 4, W, H - G.yB + 4);
      // the inside is crowded: faint shapes of large molecules, no color of an ion
      c.fillStyle = P.lab; for(i = 0; i < (G.nar ? 26 : 70); i++){ c.globalAlpha = 0.035 + r() * 0.03; c.beginPath(); c.ellipse(r() * W, G.yB + 20 + r() * (H - G.yB), 8 + r() * 16, 6 + r() * 9, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1;
      // the outer face of the membrane, seen from above
      var y0 = G.yS, y1 = G.yT; c.save(); c.shadowColor = 'rgba(0,30,50,.28)'; c.shadowBlur = 12; g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, P.top1); g.addColorStop(0.35, P.top0); g.addColorStop(1, P.top0); c.fillStyle = g; c.beginPath(); c.moveTo(-10, y0 + 5); c.quadraticCurveTo(W * 0.3, y0 - 5, W * 0.55, y0 + 2); c.quadraticCurveTo(W * 0.8, y0 + 8, W + 10, y0); c.lineTo(W + 10, y1); c.lineTo(-10, y1); c.closePath(); c.fill(); c.restore();
      c.strokeStyle = P.head1; c.globalAlpha = 0.34; c.lineWidth = 1; var hr = G.nar ? 3.4 : 5; for(var row = 0, y = y0 + 9; y < y1 - 6; y += hr * 1.35, row++) for(x = (row % 2) * hr; x < W; x += hr * 2){ c.beginPath(); c.ellipse(x, y, hr * 0.95, hr * 0.62, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
      // the cut: two rows of lipids, tails in the middle
      c.fillStyle = P.core; c.fillRect(0, y1, W, G.yB - y1); var R = G.nar ? 5 : 7.4, mid = (y1 + G.yB) / 2, tl = mid - y1 - R - 3; c.lineCap = 'round'; c.strokeStyle = P.tail; c.lineWidth = G.nar ? 1.3 : 1.9;
      for(x = R; x < W + R; x += R * 2.06) for(var d = -1; d < 2; d += 2){ var h = d < 0 ? y1 + R - 1 : G.yB - R + 1; for(var q = -1; q < 2; q += 2){ var w0 = x + q * R * 0.42; c.strokeStyle = P.tail; c.lineWidth = G.nar ? 1.3 : 1.9; c.beginPath(); c.moveTo(w0, h - d * R * 0.7); for(var t = 1; t <= 6; t++) c.lineTo(w0 + Math.sin(t * 1.5 + x) * 1.5, h - d * (R * 0.7 + tl * t / 6)); c.stroke(); } ball(c, x, h, R, P.head0, P.head1, P.headS); }
      return v;
    }
    // 100 channels of each kind on the face; the ones that are open are lit
    var ORD = (function(){ var r = M.rng(21), a = []; for(var i = 0; i < 100; i++) a.push(i); return M.shuffle(r, a); })();
    function drawPores(cnt, hid){
      var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = cv.width; v.height = Math.ceil((G.surf + 8) * dpr); c.scale(dpr, dpr); var cols = 20, rows = 5;
      for(var i = 0; i < G.cols; i++){ var k = ionAt(i), I = CI[k], w = Math.min(G.cw * (G.nar ? 0.94 : 0.84), 460), sx = w / cols, sy = (G.surf - 8) / rows, rx = Math.min(sx * 0.4, 6.4), ry = Math.min(rx * 0.72, sy * 0.4); if(G.nar) ry = Math.min(rx * 1.15, sy * 0.4);
        for(var j = 0; j < 100; j++){ var n = ORD[j], x = cX(i) - w / 2 + sx * (n % cols + 0.5), y = 10 + sy * (Math.floor(n / cols) + 0.5), on = !hid && j < cnt[i]; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = on ? I[1] : P.shut; c.globalAlpha = on ? 1 : 0.42; c.fill(); c.globalAlpha = 1; if(on){ c.lineWidth = G.nar ? 0.7 : 1.3; c.strokeStyle = I[2]; c.stroke(); c.beginPath(); c.ellipse(x, y, rx * 0.42, ry * 0.42, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); } } }
      return v;
    }
    // one channel, cut open: open is 0 (gate shut) to 1
    function channel(c, x, k, open){
      var I = CI[k], z = G.cs, t = G.yT - 7 * z, b = G.yB + 7 * z, h = b - t, f = Math.max(G.r + 2, 9 * z), gate = mix(0.6, f + 3 * z, open), R = 36 * z;
      c.fillStyle = dark() ? '#20313B' : '#EAF5FA'; c.fillRect(x - R * 0.6, t + 2, R * 1.2, h - 4);
      for(var s2 = -1; s2 < 2; s2 += 2){ c.save(); c.translate(x, 0); c.scale(s2, 1); c.beginPath(); c.moveTo(f + 6 * z, t); c.bezierCurveTo(R, t - 3 * z, R + 5 * z, t + h * 0.22, R, t + h * 0.45); c.bezierCurveTo(R - 5 * z, t + h * 0.62, R + 6 * z, b - h * 0.12, R - 4 * z, b); c.lineTo(gate + 4 * z, b); c.bezierCurveTo(gate, b - 3 * z, gate, b - h * 0.1, gate + 1, b - h * 0.2); c.bezierCurveTo(f + 10 * z, b - h * 0.34, f + 10 * z, t + h * 0.52, f + 1, t + h * 0.42); c.bezierCurveTo(f - 1, t + h * 0.36, f - 1, t + h * 0.22, f + 1, t + h * 0.18); c.bezierCurveTo(f + 3 * z, t + h * 0.1, f + 4 * z, t + h * 0.04, f + 6 * z, t); c.closePath();
        var g = c.createLinearGradient(0, t, R, b); g.addColorStop(0, I[0]); g.addColorStop(0.55, I[1]); g.addColorStop(1, I[2]); c.fillStyle = g; c.fill(); c.lineWidth = G.nar ? 1.3 : 1.9; c.strokeStyle = I[2]; c.stroke(); c.restore(); }
    }
    function chan(c, x, k, open){ // drawn once open and once shut; live only while the gate moves
      if(open > 0.01 && open < 0.99){ channel(c, x, k, open); return; } var key = 'c' + k + Math.round(open), hw = 48 * G.cs, y = G.yT - 14 * G.cs, h = G.face + 28 * G.cs, v = SPR[key]; if(!v){ v = SPR[key] = document.createElement('canvas'); v.width = Math.ceil(hw * 2 * dpr); v.height = Math.ceil(h * dpr); var q = v.getContext('2d'); q.scale(dpr, dpr); q.translate(0, -y); channel(q, hw, k, Math.round(open)); } c.drawImage(v, x - hw, y, v.width / dpr, v.height / dpr);
    }
    function sprite(k){ if(SPR[k]) return SPR[k]; var h = G.r + 2, v = SPR[k] = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = Math.ceil(h * 2 * dpr); c.scale(dpr, dpr); ball(c, h, h, G.r, CI[k][0], CI[k][1], CI[k][2]); if(k !== 'Ca'){ var q = G.r * 0.5; c.lineCap = 'round'; c.lineWidth = G.nar ? 1.7 : 2.2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(h - q, h); c.lineTo(h + q, h); if(ION[k].z > 0){ c.moveTo(h, h - q); c.lineTo(h, h + q); } c.stroke(); } else { c.font = '900 ' + Math.round(G.r * 1.25) + 'px ' + font; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2+', h, h + 0.5); } return v; }
    function ion(c, k, x, y){ var h = G.r + 2; c.drawImage(sprite(k), x - h, y - h, h * 2, h * 2); }

    /* ================================================================ what moves */
    var A = { V: null, to: 0, ions: [], mv: [], ch: [], open: [0, 0, 0], cnt: [0, 0, 0], due: {}, alt: {} }, raf = 0, last = 0, now0 = 0, seen = true, SL = [[], []];
    function hideV(){ var q = S.q; return !!q && !q.done && !q.show && /nernst|goldman|make/.test(q.p.type); }
    function hideE(){ return !!S.q && !S.q.done && S.q.p.type !== 'make'; }
    function hideN(){ return !!S.q && !S.q.done && S.q.p.type === 'patch'; }
    function still(){ return !!S.q && !S.q.done && (hideV() || /patch|drive/.test(S.q.p.type)); } // nothing crosses while that would give the answer away
    function settle(){ var st = S.st; if(st.hold != null) return st.hold; if(st.kind === 'one') return X.nernst(st.ion, st.out, st.inn); var V = X.goldman(st.cell); return V == null ? (A.V == null ? 0 : A.to) : V; }
    function nOf(i){ return G.one ? 100 : S.st.cell.n[IONS[i]]; }
    function amt(k, side){ var st = S.st; return st.kind === 'one' ? (k === st.ion ? side ? st.inn : st.out : 0) : k === 'Ca' ? 0 : st.cell[k][side]; }
    function flow(i){ var k = ionAt(i), n = nOf(i); if(!n || hideN()) return 0; var j = X.flux(k, A.V, amt(k, 0), amt(k, 1), n); return Math.abs(j) < 40 ? 0 : j; }
    function slots(){ // places for the ions in each fluid: a loose grid, dealt in one fixed order
      SL = [G.oI, G.iI].map(function(b, side){ var w = G.fw - G.x0 - 6, h = Math.max(20, b[1] - b[0] - (side ? 0 : 8)), up = side && G.up, n = G.one ? 32 : 66, W = up ? w - 3 * 46 : w, cols = Math.max(6, Math.round(Math.sqrt(n * W / h))), rows = Math.ceil(n / cols), r = M.rng(side ? 8 : 3), out = [], jit = function(cell, most){ return clamp((cell - 2 * G.r - 3) / cell, 0, most); }, jx = jit(W / cols, 0.5), jy = jit(h / rows, 0.4), xAt = function(q){ if(!up) return G.x0 + q; for(var u = 0; u < 3; u++) if(q > cX(u) - 23 - G.x0) q += 46; return G.x0 + q; }; for(var i = 0; i < cols * rows; i++) out.push([xAt(W * ((i % cols) + 0.5 + (r() - 0.5) * jx) / cols), b[0] + h * (Math.floor(i / cols) + 0.5 + (r() - 0.5) * jy) / rows]); return M.shuffle(r, out); });
      A.ions.forEach(function(o){ o.p = null; });
    }
    function ionsTo(fast){ // one ion is drawn for every 5 mM
      if(!G) return; ['K', 'Na', 'Cl', 'Ca'].forEach(function(k){ [0, 1].forEach(function(side){ var a = amt(k, side), n = a >= 1 ? Math.max(1, Math.round(a / 5)) : 0, L = A.ions.filter(function(o){ return o.k === k && o.side === side && o.on; }); while(L.length > n) L.pop().on = false; while(L.length < n){ var o = { k: k, side: side, on: true, a: fast ? 1 : 0, p: null, ph: (A.ions.length * 2.4) % 6.28 }; A.ions.push(o); L.push(o); } }); });
      if(fast) A.ions = A.ions.filter(function(o){ return o.on; });
      [0, 1].forEach(function(side){ var used = A.ions.filter(function(o){ return o.side === side && o.p != null; }).map(function(o){ return o.p; }), j = 0; A.ions.forEach(function(o){ if(o.side !== side || o.p != null) return; while(used.indexOf(j) >= 0) j++; o.p = Math.min(j, SL[side].length - 1); used.push(j); }); });
    }
    function snap(){ A.to = settle(); A.V = A.to; [0, 1, 2].forEach(function(i){ if(i < G.cols){ A.cnt[i] = nOf(i); A.open[i] = nOf(i) && !hideN() ? 1 : 0; } }); charges(true); }
    function spread(x){ var out = [], used = {}, i, h, f, j; for(i = 1; out.length < x.length && i < 4000; i++){ h = 0; f = 0.5; for(j = i; j; j >>= 1){ h += f * (j & 1); f /= 2; } j = Math.floor(h * x.length); if(!used[j]){ used[j] = 1; out.push(x[j]); } } return out; } // halves, quarters, eighths: even at any count
    function charges(fast){ // a pair of charges for every 5 mV (20 on a phone), on the two faces
      if(!G) return; var n = hideV() ? 0 : Math.round(Math.abs(A.V) / G.per), sg = A.V < 0 ? -1 : 1; if(!A.ch.length || A.chW !== G.W + '-' + G.cols){ A.chW = G.W + '-' + G.cols; var x = [], N = Math.floor((G.fw - G.x0) / 4), gap = G.nar ? 12 : 15; for(var i = 0; i < N; i++){ var q = G.x0 + 6 + (G.fw - G.x0 - 12) * (i + 0.5) / N, free = true; for(var c = 0; c < G.cols; c++) if(Math.abs(q - cX(c)) < 40 * G.cs + 5) free = false; if(free && (!x.length || q - x[x.length - 1] >= gap)) x.push(q); } A.ch = spread(x).map(function(v){ return { x: v, a: 0, s: sg }; }); }
      A.ch.forEach(function(o, i3){ o.t = i3 < n ? 1 : 0; if(o.a < 0.05 || fast) o.s = sg; if(o.s !== sg) o.t = 0; if(fast) o.a = o.t; });
    }
    function change(ionsFade){
      A.to = settle(); ionsTo(K.reduced()); words(); if(K.reduced()){ snap(); A.mv = []; paint(); return; } if(ionsFade) A.mv = []; run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, i; last = t; now0 += dt;
      var gap = A.to - A.V, go1 = Math.max(Math.abs(gap) * (1 - Math.exp(-dt * 3)), dt * 5); A.V = Math.abs(gap) <= go1 ? A.to : A.V + (gap < 0 ? -go1 : go1); charges();
      A.ch.forEach(function(o){ o.a = clamp(o.a + clamp(o.t - o.a, -dt * 5, dt * 5), 0, 1); });
      A.ions.forEach(function(o){ o.a = clamp(o.a + (o.on ? dt * 3 : -dt * 3), 0, 1); }); A.ions = A.ions.filter(function(o){ return o.on || o.a > 0; });
      for(i = 0; i < G.cols; i++){ var n = nOf(i), k = ionAt(i); A.open[i] += clamp((n && !hideN() ? 1 : 0) - A.open[i], -dt * 5, dt * 5); A.cnt[i] += clamp(n - A.cnt[i], -dt * 220, dt * 220);
        if(n && !still() && A.open[i] > 0.9){ var J = flow(i), rate = J ? clamp(0.95 * Math.sqrt(Math.abs(J) / 1200), 0.6, 7) : 0.7; A.due[i] = (A.due[i] || 0) + dt * rate; if(A.due[i] >= 1){ A.due[i] = 0; A.alt[i] = !A.alt[i]; A.mv.push({ i: i, k: k, u: 0, d: J ? (J > 0 ? 1 : -1) : A.alt[i] ? 1 : -1, a: Math.random() - 0.5, b: Math.random() - 0.5 }); } } }
      A.mv.forEach(function(m){ m.u += dt / 1.5; if(m.u > 0.25 && m.u < 0.6 && !nOf(m.i)) m.u = 0.6; }); A.mv = A.mv.filter(function(m){ return m.u < 1; });
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function arrow(c, x, y, dy, w, col){ // from (x, y), dy long (down is positive)
      var d = dy < 0 ? -1 : 1, L = Math.abs(dy), h = Math.min(w * 1.7, L * 0.6); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y + d * (L - h)); c.lineTo(x + w * 1.15, y + d * (L - h)); c.lineTo(x, y + d * L); c.lineTo(x - w * 1.15, y + d * (L - h)); c.lineTo(x - w / 2, y + d * (L - h)); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = col; c.fill();
    }
    function paint(){
      if(!G || A.V == null) return; if(!bg) bg = drawBg(); var c = cx, i, hid = hideN(), key = (hid ? 'h' : '') + A.cnt.slice(0, G.cols).map(Math.round).join() + (G.one ? S.st.ion : ''); if(!pores || key !== poreKey){ pores = drawPores(A.cnt.map(Math.round), hid); poreKey = key; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.drawImage(pores, 0, Math.round(G.yS * dpr)); c.setTransform(dpr, 0, 0, dpr, 0, 0); var still0 = K.reduced(), nar = G.nar, tx = TX[dark() ? 'dark' : 'light'];
      A.ions.forEach(function(o){ var p = SL[o.side][o.p]; if(!p) return; var w = still0 ? 0 : 1; c.globalAlpha = o.a; ion(c, o.k, p[0] + w * Math.sin(now0 * 0.8 + o.ph) * 3.2, p[1] + w * Math.cos(now0 * 0.67 + o.ph * 1.7) * 2.6); }); c.globalAlpha = 1;
      for(i = 0; i < G.cols; i++) chan(c, cX(i), ionAt(i), A.open[i]);
      // the charges on the two faces
      A.ch.forEach(function(o){ if(o.a <= 0) return; c.globalAlpha = o.a; [[G.yT - G.rim * 0.52, -o.s], [G.yB + (nar ? 9 : 12), o.s]].forEach(function(q){ var r = nar ? 4 : 5.2; c.lineCap = 'round'; for(var z = 0; z < 2; z++){ c.lineWidth = z ? (nar ? 2 : 2.6) : (nar ? 4.4 : 5.4); c.strokeStyle = z ? (q[1] > 0 ? '#C2260B' : '#12387A') : 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(o.x - r, q[0]); c.lineTo(o.x + r, q[0]); if(q[1] > 0){ c.moveTo(o.x, q[0] - r); c.lineTo(o.x, q[0] + r); } c.stroke(); } }); }); c.globalAlpha = 1;
      // ions on their way through
      A.mv.forEach(function(m){ var x0 = cX(m.i), y1 = G.yT - 12 * G.cs, y2 = G.yB + 12 * G.cs, u = m.d > 0 ? 1 - m.u : m.u, sp = Math.min(G.cw * 0.36, 90), x, y; if(u < 0.3){ var a = ease(u / 0.3); x = mix(x0 + m.a * 2 * sp, x0, a); y = mix(G.yS - 16, y1, a); } else if(u < 0.7){ x = x0; y = mix(y1, y2, (u - 0.3) / 0.4); } else { a = ease((u - 0.7) / 0.3); x = mix(x0, x0 + m.b * 2 * sp, a); y = mix(y2, G.iI[0] + (G.iI[1] - G.iI[0]) * 0.55, a); } c.globalAlpha = clamp(Math.min(m.u, 1 - m.u) * 9, 0, 1); ion(c, m.k, x, y); }); c.globalAlpha = 1;
      // the words and the meter's scale are drawn once per setting
      var ok = JSON.stringify([S.st, !!S.q, knobsOn(), hideV(), hideE(), hid]); if(!over || ok !== overKey){ over = document.createElement('canvas'); over.width = cv.width; over.height = cv.height; var oc = over.getContext('2d'); oc.scale(dpr, dpr); words2(oc, tx, hid); meterBase(oc, tx); overKey = ok; }
      c.setTransform(1, 0, 0, 1, 0, 0); [[0, 0, G.fw + 4, (G.one ? Math.max(G.oT, G.oL) : G.oL) + 14], [0, (G.one ? G.iT : G.iN) - 14, G.fw + 4, G.H], [G.mx - 46, 0, G.W, G.H]].forEach(function(q){ var a = q.map(function(v){ return Math.round(v * dpr); }), w = Math.min(a[2], over.width) - a[0], h = Math.min(a[3], over.height) - a[1]; if(w > 0 && h > 0) c.drawImage(over, a[0], a[1], w, h, a[0], a[1], w, h); }); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      for(i = 0; i < G.cols; i++){ var k = ionAt(i), x = cX(i);
        var J = hideV() || still() ? 0 : flow(i), n = nOf(i);
        if(!G.one){ if(J){ var ax = x + 36 * G.cs + (nar ? 9 : 20), L = clamp(12 + Math.sqrt(Math.abs(J)) * 0.32, 18, G.face - 12), m = (G.yT + G.yB) / 2; arrow(c, ax, m + (J > 0 ? L / 2 : -L / 2), J > 0 ? -L : L, nar ? 4.5 : 8, CI[k][2]); if(!nar && G.cw > 190) txt(c, ax + 14, m, J > 0 ? 'out' : 'in', { al: 'left', s: 15, w: 900, fg: tx[k] }); } else if(n && !hid && !still() && !nar && G.cw > 200) txt(c, x + 36 * G.cs + 10, (G.yT + G.yB) / 2, 'balanced', { al: 'left', s: 14, w: 800, fg: tx[k] }); }
        else if(!hideE()) balance(c, x, k, tx);
      }
      meterLive(c);
    }
    function words2(c, tx, hid){
      var nar = G.nar, i;
      var t1 = nar ? 14 : 17; txt(c, G.oX, G.oT, 'Outside', { al: 'left', s: t1, w: 900 }); txt(c, G.x0 + (nar ? 4 : 6), G.iT, S.q && /liposome/.test(S.q.p.text) ? 'Inside the liposome' : 'Inside the cell', { al: 'left', s: t1, w: 900 });
      var on = knobsOn(), fs = nar ? 13 : 16; c.font = '900 ' + fs + 'px ' + font;
      if(!G.one) [0, 1, 2].forEach(function(j){ [0, 1].forEach(function(q){ var w = c.measureText(ION[IONS[j]].t + ' ' + X.conc(amt(IONS[j], q)) + ' mM').width; fs = Math.max(10, Math.min(fs, (nar ? 13 : 16) * (G.cw - 7) / w)); }); });
      for(i = 0; i < G.cols; i++){ var k = ionAt(i), x = cX(i);
        if(!(G.one && on)) [[G.oL, 0], [G.iL, 1]].forEach(function(q){ var t = ION[k].t + ' ' + X.conc(amt(k, q[1])) + ' mM'; c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width; if(!nar) ion(c, k, x - w / 2 - 6, q[0]); txt(c, x + (nar ? 0 : 7), q[0], t, { s: fs, w: 900, fg: tx[k] }); });
        if(!G.one) txt(c, x, G.iN, hid ? (nar ? '? open' : 'open: ?') : nOf(i) + (nar ? ' open' : ' of 100 open'), { s: nar ? 12.5 : 14.5, w: 800 });
      }
    }
    // tab 2: the push of the gradient on the ion beside the pull of the voltage
    function balance(c, x, k, tx){
      var E = X.nernst(k, S.st.out, S.st.inn), z = ION[k].z, m = (G.yT + G.yB) / 2, U = (G.face + (G.nar ? 34 : 60)) / 150, off = 36 * G.cs + (G.nar ? 16 : 34), a = z * E, b = z * A.V; // a < 0: the gradient pushes it out
      [[a / Math.abs(z) < 0 ? -1 : 1, Math.abs(E), -1, 'gradient', CI[k][2], tx[k]], [b < 0 ? 1 : -1, Math.abs(A.V), 1, 'voltage', '#B8330F', P.v]].forEach(function(q){ var L = q[1] * U, X0 = x + q[2] * off; if(L > 7) arrow(c, X0, m - q[0] * L / 2, q[0] * L, G.nar ? 7 : 11, q[4]); else { c.beginPath(); c.arc(X0, m, 4, 0, 7); c.fillStyle = q[4]; c.fill(); } txt(c, X0 + q[2] * (G.nar ? 11 : 20), m, q[3], { al: q[2] < 0 ? 'right' : 'left', s: G.nar ? 12.5 : 15, w: 900, fg: q[5] }); });
      if(S.st.hold != null){ var J = flow(0); txt(c, x, G.iN, J ? ION[k].t + ' flows ' + (J > 0 ? 'out' : 'in') : 'balanced', { s: G.nar ? 13 : 15, w: 900, fg: tx[k] }); }
    }
    function range(){ // the meter's scale
      if(G.one) return [-150, 150, 50]; var lo = -110, cs = S.q && S.q.p.after ? [S.q.p.cell, S.q.p.after] : [S.st.cell]; cs.forEach(function(q){ IONS.forEach(function(k){ lo = Math.min(lo, Math.floor((X.nernst(k, q[k][0], q[k][1]) - 6) / 10) * 10); }); }); return [lo, 90, 20];
    }
    function yOf(v){ var R = range(); return mix(G.sB, G.sT, clamp((v - R[0]) / (R[1] - R[0]), 0, 1)); }
    function meterBase(c, tx){
      var nar = G.nar, x = G.mx, y = G.my, w = G.mw, h = G.mh, R = range(), Y = yOf, hv = hideV(), he = hideE(), i, v;
      // the two probes: one in each fluid
      [[G.oI[0] + (G.oI[1] - G.oI[0]) * 0.5, '#5B6B78'], [G.iI[0] + (G.iI[1] - G.iI[0]) * 0.5, P.v]].forEach(function(q){ var L = nar ? 13 : 30; c.beginPath(); c.moveTo(x + 2, q[0] - (nar ? 4 : 6)); c.lineTo(x - L, q[0] - 1); c.lineTo(x - L, q[0] + 1); c.lineTo(x + 2, q[0] + (nar ? 4 : 6)); c.closePath(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = P.pS; c.stroke(); c.beginPath(); c.moveTo(x + 2, q[0]); c.lineTo(x - L * 0.75, q[0]); c.lineWidth = 2; c.strokeStyle = q[1]; c.stroke(); });
      c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, x, y, w, h, nar ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, x, y, w, h, nar ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      var mxx = x + w / 2; txt(c, mxx, y + (nar ? 15 : 19), 'Voltage', { s: nar ? 13 : 15, w: 900, halo: false, fg: P.pT }); txt(c, mxx, y + (nar ? 59 : 76), nar ? (G.one ? 'mV, in minus out' : 'in minus out') : 'inside minus outside', { s: nar ? 11 : 12.5, w: 700, halo: false, fg: P.pT });
      // the scale
      c.lineCap = 'round'; c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.tick; c.beginPath(); c.moveTo(G.ax, G.sT); c.lineTo(G.ax, G.sB); c.stroke(); c.lineWidth = 1.5;
      for(v = Math.ceil(R[0] / R[2]) * R[2]; v <= R[1]; v += R[2]){ c.beginPath(); c.moveTo(G.ax, Y(v)); c.lineTo(G.ax + 6, Y(v)); c.stroke(); txt(c, x + w - (nar ? 5 : 12), Y(v), X.num(v), { al: 'right', s: nar ? 11 : 13, w: v ? 700 : 900, halo: false, fg: P.pT }); }
      var L = []; if(!he) for(i = 0; i < G.cols; i++){ var k = ionAt(i), E = X.nernst(k, amt(k, 0), amt(k, 1)); L.push({ k: k, i: i, E: E, y: Y(E), p: Y(E), n: nOf(i) }); }
      // the labels keep apart; each points at its own height
      L.sort(function(a, b){ return a.y - b.y; }); var gap = nar ? 24 : 27; for(var it = 0; it < 6; it++) for(i = 1; i < L.length; i++){ var d = gap - (L[i].p - L[i - 1].p); if(d > 0){ L[i].p += d / 2; L[i - 1].p -= d / 2; } } if(L.length && L[L.length - 1].p > G.sB + 4){ d = L[L.length - 1].p - G.sB - 4; L.forEach(function(q){ q.p -= d; }); }
      L.forEach(function(q){
        var I = CI[q.k], pw = nar ? 32 : 78, px = x + (nar ? 4 : 9), ph = nar ? 21 : 24, on = q.n > 0; c.globalAlpha = on ? 1 : 0.8;
        c.beginPath(); c.moveTo(px + pw, q.p); c.lineTo(px + pw + (nar ? 4 : 6), q.y); c.lineTo(G.ax, q.y); c.lineWidth = on ? 2 : 1.4; c.strokeStyle = I[1]; c.stroke(); c.beginPath(); c.arc(G.ax, q.y, nar ? 3.6 : 5, 0, 7); c.fillStyle = I[1]; c.fill();
        rr(c, px, q.p - ph / 2, pw, ph, 8); c.fillStyle = on ? I[2] : P.panel; c.fill(); c.lineWidth = 1.6; c.strokeStyle = I[1]; c.stroke(); var fg = on ? '#fff' : tx[q.k], fz = nar ? 13 : 14.5; c.font = '900 ' + fz + 'px ' + font; txt(c, px + (nar ? 4 : 7), q.p, 'E', { al: 'left', s: fz, w: 900, halo: false, fg: fg }); txt(c, px + (nar ? 13 : 17), q.p + 4, ION[q.k].b, { al: 'left', s: fz * 0.74, w: 900, halo: false, fg: fg }); if(!nar) txt(c, px + pw - 6, q.p, X.num(q.E, G.one ? 1 : 0), { al: 'right', s: G.one ? 13.5 : 14, w: 900, halo: false, fg: fg });
        c.globalAlpha = 1;
      });
    }
    function meterLive(c){
      var nar = G.nar, hv = hideV(), Y = yOf, yv = Y(A.V), big = hv ? '?' : X.num(A.V, G.one ? 1 : 0), i;
      txt(c, G.mx + G.mw / 2, G.my + (nar ? 38 : 48), big + (hv ? '' : nar && G.one ? '' : ' mV'), { s: nar ? (G.one ? 23 : 21) : 31, w: 900, halo: false, fg: P.v });
      // the pull: a band from the voltage to each value, as thick as the number of open channels
      if(!hv && !hideE() && !G.one) for(i = 0; i < G.cols; i++){ var n = nOf(i), k = IONS[i], yE = Y(X.nernst(k, amt(k, 0), amt(k, 1))), lx = G.ax - (nar ? 6 : 9) - i * (nar ? 6.5 : 10); if(n && Math.abs(yv - yE) > 3){ c.beginPath(); c.moveTo(lx, yE); c.lineTo(lx, yv); c.lineCap = 'butt'; c.lineWidth = 1.2 + Math.sqrt(n / 100) * (nar ? 4 : 7); c.strokeStyle = CI[k][1]; c.stroke(); c.lineCap = 'round'; } }
      if(!hv){ c.beginPath(); c.moveTo(G.ax - (nar ? 20 : 32), yv); c.lineTo(G.ax + 4, yv); c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.v; c.stroke(); c.beginPath(); c.moveTo(G.ax + 2, yv); c.lineTo(G.ax + (nar ? 13 : 19), yv - (nar ? 7 : 10)); c.lineTo(G.ax + (nar ? 13 : 19), yv + (nar ? 7 : 10)); c.closePath(); c.fillStyle = P.v; c.fill(); }
    }

    /* ---- words */
    function words(){
      var st = S.st, t = '', q = S.q, V = A.to; if(!q) cause.set(st.kind === 'cell' ? X.chain(st.cell, V) : X.chainOne(st.ion, st.out, st.inn));
      if(!q && narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; // a shorter line must not move the page under a finger
      if(st.kind === 'cell') IONS.forEach(function(k){ t += ION[k].name + ' ' + X.conc(st.cell[k][0]) + ' millimolar outside, ' + X.conc(st.cell[k][1]) + ' inside, ' + (hideN() ? 'channels not known' : st.cell.n[k] + ' of 100 channels open') + '. '; }); else t = ION[st.ion].name + ' ' + X.conc(st.out) + ' millimolar outside, ' + X.conc(st.inn) + ' inside, its channels open. ';
      cv.setAttribute('aria-label', 'A cell membrane with ion channels and a voltmeter. ' + t + (hideV() ? 'The voltage is hidden.' : 'Voltage ' + X.mv(V, st.kind === 'one' ? 1 : 0) + ', inside minus outside.')); if(!q) say(cause.text()); else if(q.show) say('Voltage ' + X.mv(V) + '.');
      refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(d){ var n = knobEl(d), r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 6]; }
    var cue = K.cue(layer, { key: 'cel-mp-na', text: window.innerWidth < 600 ? 'Open Na⁺' : 'Open Na⁺ channels', side: 'above', at: function(){ return at(kn.Na); } });
    var cue2 = K.cue(layer, { key: 'cel-mp-conc', text: 'Drag the amount', side: 'below', at: function(){ var p = at(ko.out); return [p[0], p[1] + 32]; } });
    var tour = K.tour({ key: 'cel-mp', label: 'Show me how', steps: [
      { id: 'na', text: 'Drag to open Na⁺ channels. Na⁺ runs in, and the voltage climbs toward its value.', target: function(){ return knobEl(kn.Na); } },
      { id: 'k', text: 'Now close K⁺ channels. With less pull from K⁺, the voltage goes further.', target: function(){ return knobEl(kn.K); } },
      { id: 'conc', text: 'Change a gradient: take one ion, drag its amount, and see its own value move.', target: function(){ return S.st.kind === 'one' ? knobEl(ko.out) : tabs.el.querySelector('[data-v="one"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.cell = fresh(); if(tab !== 'cell'){ tabs.value('cell'); setTab('cell'); cue.hide(false); } else { S.st = EX.cell; syncKnobs(); change(); } } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'one' ? cue2 : cue).show(); if(tour.active()) tour.place(); refHtml(); T.event('cellbiology-tool-mode', { tool: 'membrane-potential-lab', mode: v }); }
    function show(st){ S.st = st; A.ions = []; A.mv = []; A.ch = []; A.V = null; A.to = 0; G = null; syncKnobs(); layout(true); words(); run(); }
    var ref = el('div', 'mp-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, q = S.q, o = '';
      if(!q){ var L = st.kind === 'cell' ? IONS.map(function(k){ return [k, st.cell[k][0], st.cell[k][1]]; }) : [[st.ion, st.out, st.inn]], V = A.to; o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This membrane now, at ' + X.mv(V, st.kind === 'one' ? 1 : 0) + '</h3>' + T.dataTable(['Ion', 'Outside', 'Inside', 'Equilibrium potential', 'Driving force'], L.map(function(r){ var E = X.nernst(r[0], r[1], r[2]); return [ION[r[0]].h, X.conc(r[1]) + ' mM', X.conc(r[2]) + ' mM', X.mv(E, st.kind === 'one' ? 1 : 0), X.mv(Math.round(V * 10) / 10 - Math.round(E * 10) / 10)]; }), 'Inside minus outside, 37 °C'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The two equations</h3><p><b>Nernst</b>, one ion: E = (61.5 / z) × log(outside / inside), in mV at 37 °C. z is the charge.</p><p><b>Goldman</b>, several ions: V = 61.5 × log of (K<sup>+</sup> outside + p × Na<sup>+</sup> outside) over (K<sup>+</sup> inside + p × Na<sup>+</sup> inside). p is how easily Na<sup>+</sup> crosses compared with K<sup>+</sup>. Cl<sup>−</sup> goes in the other way up, because it is negative.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>E<sub>K</sub>, E<sub>Na</sub> and E<sub>Cl</sub> on the meter are the equilibrium potentials. The colored bands show which ions pull on the voltage. A thicker band means more open channels.</p><p>One ion is drawn for every 5 mM, and one pair of charges for every ' + (G ? G.per : 5) + ' mV. The channel cut open in front stands for all the open ones of its kind. More ions passing means a larger flow, but not to scale. When an ion is balanced, as many go in as out.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All open channels leak equally, so 80 K<sup>+</sup> and 3 Na<sup>+</sup> channels mean p = 3 / 80. Real channels differ. The concentrations do not change, because very few ions have to cross to change the voltage, and pumps make up for the slow leak. The pump’s own few mV are left out. A real voltage changes within milliseconds; here it is slowed down.</p><p>With every channel closed the voltage stays where it was. In a real membrane it would slowly fade. Other negative ions inside, such as proteins and phosphates, are not drawn one by one.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'mp-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false;
      if(!q.st) q.st = p.one ? { kind: 'one', ion: p.one.ion, out: p.one.out, inn: p.one.inn, hold: p.one.hold } : { kind: 'cell', cell: X.clone(p.cell), hold: p.type === 'patch' ? p.V : undefined };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'mp-form'), msg = el('div', 'mp-msg'), sol = el('ol', 'mp-sol'), act = el('div', 'mp-act'), ops = [], inp = null, num = null, dir = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); if(dir) dir.classList.remove('is-no'); };
      if(/nernst|goldman|drive/.test(p.type)){ num = el('label', 'mp-num', '<span class="mp-lab">' + (p.type === 'drive' ? 'Driving force' : p.type === 'nernst' ? 'Equilibrium potential' : 'Voltage') + '</span><span class="mp-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>mV</span></span>'); inp = num.querySelector('input'); form.appendChild(num); // a full keyboard: a phone's number pad may have no minus
        var sg = el('button', 'mp-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.mp-in').appendChild(sg); }
      if(p.type === 'drive'){ dir = el('fieldset', 'mp-seg', '<legend>Which way does ' + ION[p.one.ion].h + ' flow?</legend><div class="mp-segb">' + [['in', 'Into the cell'], ['out', 'Out of the cell']].map(function(o){ return '<label class="mp-so"><input type="radio" name="mp-dir" value="' + o[0] + '"><span>' + o[1] + '</span></label>'; }).join('') + '</div>'); form.appendChild(dir); }
      if(p.options){ var fs = el('fieldset', 'mp-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'mp-op', '<input type="radio" name="mp-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri mp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(p.type === 'drive'){ var d = dir.querySelector('input:checked'); return { mv: inp.value, dir: d ? d.value : null }; } if(inp) return inp.value; if(make) return S.st.cell; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.join('</li><li>') + '</li></ul>' : v.why[0]) + '</div>';
        if(num) num.classList.toggle('is-no', !v.bad || v.bad.mv); if(dir) dir.classList.toggle('is-no', v.bad.dir); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; if(v.V != null) A.V = A.shown == null ? A.V : A.shown; A.shown = v.V == null ? A.shown : v.V; change(); seeTop(); }
      });
      function finish(shown){
        var mine = make ? X.goldman(S.st.cell) : null; q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.type === 'drive' ? p.key.mv : p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var sb = num.querySelector('.mp-sg'); if(sb) sb.hidden = true; }
        if(dir){ dir.querySelectorAll('input').forEach(function(i){ i.checked = i.value === p.key.dir; i.disabled = true; }); dir.classList.remove('is-no'); dir.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        // now the picture plays the answer
        var from = p.type === 'change' ? p.before : p.type === 'patch' || p.type === 'drive' ? A.V : p.type === 'make' && shown ? X.goldman(p.cell) : 0;
        if(p.type === 'change') S.st.cell = X.clone(p.after); if(make && shown){ S.st.cell.n = { K: p.way.K, Na: p.way.Na, Cl: 0 }; } if(p.type === 'patch') S.st.hold = p.values[p.answer], S.st.cell.n = { K: /^K/.test(p.answer) ? 100 : 0, Na: /Na$/.test(p.answer) ? 100 : 0, Cl: p.answer === 'Cl' ? 100 : 0 };
        q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'drive' ? X.mv(p.key.mv) + ', ' + (p.key.dir === 'in' ? 'into' : 'out of') + ' the cell' : inp ? X.mv(p.key) : make ? (shown ? p.way.K + ' ' + ION.K.h + ' and ' + p.way.Na + ' ' + ION.Na.h + ' channels give ' + X.mv(p.wayV) : 'It settles at ' + X.mv(mine)) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (make && !shown ? [p.solution[0], p.solution[2]] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.cell) act.appendChild(btn('Open this cell in Explore', 'mp-quiet', function(){ EX.cell = { kind: 'cell', cell: X.clone(S.st.cell) }; tab = 'cell'; tabs.value('cell'); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'mp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('membrane-potential-lab', [{ id: 'membrane-potential-lab:' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('cellbiology-drill-check', { tool: 'membrane-potential-lab', type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        syncKnobs(); q.place(); G = null; layout(true); if(!K.reduced()){ A.V = from; } change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(make) A.shown = X.goldman(p.cell);
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'one' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: 'membrane-potential-lab', mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'mp-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.cell); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__mp = { S: S, A: A, G: function(){ return G; }, busy: function(){ return Math.abs(A.V - A.to) > 0.05; }, q: function(){ return S.q; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
