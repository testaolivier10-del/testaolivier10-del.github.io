/* Electron Transport Lab (biochemistry/tools/electron-transport-lab.html): docs/tools-v2-electron-transport-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: electrons, protons and ATP synthase are tied together, and stopping one stops the others
   unless the membrane leaks.

   One picture: a cut through the inner membrane of a mitochondrion. The space between the membranes is above, the matrix below,
   and that never changes, so "out" is always up. Electrons (blue) run along the chain; protons (red) go across, out through the
   pumps and back in through ATP synthase or a leak. Under it, the oxygen trace of this chamber draws itself as time passes, so
   every addition is seen twice: in the membrane and in the slope of the line.

   S.st is the chamber (fuel, ADP, what has been added); Q is the model's solved state for it; A is what is drawn now. Every
   number on the screen comes from Q, so the picture, the labels and the cause line cannot disagree.
   Model: BchMath.electronTransportLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.electronTransportLab;
  if(!T || !X) return;
  var esc = T.esc, SLUG = 'electron-transport-lab', ADDS = X.ADDS, ADD = X.ADD, FUEL = X.FUEL;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One colour per idea, as in the chapter's figures: electrons blue, protons red, ATP gold, a block red, heat orange.
     Each complex keeps its own colour everywhere (picture, cause line, trace marks). */
  var CX = {
    I: ['#A9BCE8', '#4A62AE', '#26376E'], II: ['#A8D8C9', '#2F7F6B', '#14503F'], III: ['#D4BCE8', '#7A4FA0', '#44266B'],
    IV: ['#F3C4A8', '#B8652A', '#7A3C0F'], V: ['#F2DCA8', '#C08A1E', '#7A5410']
  };
  var C = {
    light: { sky0: '#E8F3FA', sky1: '#C7E2F0', mat0: '#FCF0D8', mat1: '#F0D9A8', lab: '#0B1B33', soft: '#44586B', halo: 'rgba(255,255,255,.92)',
      head0: '#FFE7B0', head1: '#D79A3C', headS: '#8A5A17', core: '#FBF3DF', tail: '#C9A566', panel: '#FFFFFF', pS: '#5B6B78', tick: '#73818C',
      e: '#1F6FB5', h: '#B8432F', atp: '#C08A1E', block: '#B8120A', heat: '#D9701F', water: '#3E8FB0', trace: '#1F2A28' },
    dark: { sky0: '#1B3747', sky1: '#122734', mat0: '#3C3425', mat1: '#271F14', lab: '#F6F3EA', soft: '#B9C6CF', halo: 'rgba(10,18,24,.86)',
      head0: '#E8C88A', head1: '#A2742B', headS: '#4C320C', core: '#4A4029', tail: '#8F7440', panel: '#16232C', pS: '#8FA3B1', tick: '#9FB0BB',
      e: '#6FC2F5', h: '#FF8D72', atp: '#F2C75C', block: '#FF6A5E', heat: '#FFA55C', water: '#8ED4EC', trace: '#EAF2F4' }
  }, P;

  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, a, b, st, lw){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); if(st){ c.lineWidth = lw || Math.max(1, r * 0.22); c.strokeStyle = st; c.stroke(); } }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;

    var O2_FULL = 480, ADP_DOSE = 300, WIN = 150; // nmol O2 in the chamber, nmol ADP in one addition, seconds the trace shows
    var S = { mode: 'explore', q: null, st: X.fresh('nadh'), t: 0, o2Left: O2_FULL, adpLeft: 0, hist: [], marks: [], dead: false };
    var Q = X.steady(S.st), G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, raf = 0, last = 0, seen = true, shownDp = Q.dp, shownO2 = Q.o2;

    /* ================================================================ the stage */
    var stage = el('div', 'et-stage');
    var head = K.head({ purpose: 'See what ties the chain, the protons and ATP together', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'et-scene', '<svg class="et-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="et-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What is happening' }), why = el('div', 'et-why'); why.appendChild(cause.el);
    var below = el('div', 'et-below'); below.hidden = true;
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- the controls, on the picture */
    var bar = el('div', 'et-bar'), addBar = el('div', 'et-add');
    layer.el.appendChild(bar); layer.el.appendChild(addBar);
    var fuelSeg = el('div', 'et-seg'); fuelSeg.setAttribute('role', 'group'); fuelSeg.setAttribute('aria-label', 'Fuel in the chamber');
    ['nadh', 'succinate'].forEach(function(f){
      var b = el('button', 'et-fuel', f === 'nadh' ? 'NADH' : 'Succinate'); b.type = 'button'; b.dataset.f = f;
      b.addEventListener('click', function(){ if(S.st.fuel === f) return; S.st.fuel = f; mark(f === 'nadh' ? 'NADH' : 'succinate'); firstUse(); changed(); T.event('biochemistry-tool-set', { tool: SLUG, what: 'fuel' }); });
      fuelSeg.appendChild(b);
    });
    var bReset = el('button', 'et-b', K.icon('again') + '<span>Fresh mitochondria</span>'); bReset.type = 'button';
    bReset.addEventListener('click', function(){ reset(); });
    bar.appendChild(fuelSeg); bar.appendChild(bReset);
    var chips = {}, addRow = el('div', 'et-chips'); addRow.setAttribute('role', 'group'); addRow.setAttribute('aria-label', 'Add to the chamber');
    addBar.appendChild(el('span', 'et-addlab', 'Add')); addBar.appendChild(addRow);
    [{ id: 'adp', name: 'ADP' }].concat(ADDS).forEach(function(a){
      var b = el('button', 'et-chip is-' + a.id, '<span>' + a.name + '</span>'); b.type = 'button'; b.dataset.add = a.id;
      b.addEventListener('click', function(){ addIt(a.id); });
      chips[a.id] = b; addRow.appendChild(b);
    });
    function addIt(id){
      if(S.q && !(S.q.p.ask === 'make' && !S.q.done)) return;
      if(id === 'adp'){ if(S.adpLeft > 0) return; S.st.adp = true; S.adpLeft = ADP_DOSE; mark('ADP'); }
      else { if(S.st.add[id]) return; S.st.add[id] = true; mark(ADD[id].name); }
      firstUse(); changed(); if(S.q) S.q.touched && S.q.touched();
      tour.did(id === 'adp' ? 'adp' : id === 'dnp' ? 'dnp' : 'add');
      T.event('biochemistry-tool-set', { tool: SLUG, what: id });
    }
    function reset(){
      var f = S.st.fuel; S.st = X.fresh(f); S.t = 0; S.o2Left = O2_FULL; S.adpLeft = 0; S.hist = []; S.marks = []; S.dead = false;
      A.e = []; A.h = []; A.atp = []; A.w = []; trTop = null;
      Q = X.steady(S.st); warm(); changed(true); syncChips();
    }
    // the chamber has been running with its fuel for half a minute when the student arrives, so the line already has a slope
    function warm(){ var q = S.q; S.q = null; for(var i = 0; i < 75; i++) stepChamber(0.4); S.q = q; }
    function firstUse(){ cue.hide(true); }
    function syncChips(){
      var qq = S.q, live2 = !qq || (qq.p.ask === 'make' && !qq.done);
      bar.hidden = !live2; addBar.hidden = !live2;
      fuelSeg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.f === S.st.fuel)); });
      Object.keys(chips).forEach(function(id){
        var b = chips[id], on = id === 'adp' ? S.adpLeft > 0 : S.st.add[id];
        b.classList.toggle('is-on', !!on); b.setAttribute('aria-pressed', String(!!on));
        b.querySelector('span').textContent = id === 'adp' ? (on ? 'ADP in' : 'ADP') : ADD[id].name;
        b.title = id === 'adp' ? 'Add ADP, which ATP synthase needs' : ADD[id].name + ' acts on ' + ADD[id].acts;
      });
    }
    function mark(name){ S.marks.push({ t: S.t, name: name }); if(S.marks.length > 9) S.marks.shift(); }

    /* ================================================================ layout */
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, lowLand = vh < 540;
      if(lowLand){ // a phone on its side: the picture takes what is left of the screen, and the Add row is a short scroll away
        var topL = scene.getBoundingClientRect().top + (window.scrollY || 0);
        scene.style.height = clamp(Math.round(vh - Math.min(topL, vh * 0.45) - 6), 300, 340) + 'px'; return;
      }
      if(S.q){ scene.style.height = (ph ? 470 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0);
      scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.34) - (ph ? 96 : 108)), ph ? 470 : 520, ph ? 600 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif';
      dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 640, short = H < 430, g = { W: W, H: H, nar: nar, short: short, strip: W < 640 || H < 470 };
      g.gw = g.strip ? W - 12 : clamp(W * 0.17, 128, 176);          // the force panel: a strip on a phone, a card beside the picture elsewhere
      g.gx = g.strip ? 6 : W - g.gw - 12; g.gy = S.q ? 6 : g.strip ? 0 : 52;
      g.trH = showTrace() ? (short ? 70 : nar ? 84 : 104) : 0;      // the oxygen trace along the foot
      g.trT = H - g.trH - (g.trH ? (nar ? 6 : 10) : 0);
      // the Add row sits on the picture, just above the trace; on a short screen it moves under the picture, where there is room
      g.addOut = short;
      g.addY = g.trT - (g.trH ? (nar ? 8 : 10) : 8);
      var liveBar = !S.q || S.q.p.ask === 'make';                   // the top bar is on screen whenever the controls are live
      g.top = liveBar ? ((nar || short) ? 62 : 48) : 4;
      var body = (g.trH ? g.trT : H) - g.top - (S.q ? 10 : nar ? 46 : 50);
      g.face = clamp(body * (nar ? 0.26 : 0.32), 50, 122); g.yT = g.top + body * (nar ? 0.36 : 0.46); g.yB = g.yT + g.face;
      if(g.yB > (g.trH ? g.trT : H) - 40){ var over = g.yB - ((g.trH ? g.trT : H) - 40); g.yT -= over; g.yB -= over; }
      if(traceOnly()){ g.trH = H - 14; g.trT = 7; g.addOut = true; }
      g.fw = g.strip ? W - 8 : g.gx - 12;                           // the width the membrane may use
      if(g.strip){ // the strip sits in the space above the membrane; on a short screen it keeps to the right half,
        g.gh = short ? 28 : 32;                                     // so the side labels have the left
        g.gy = Math.min(g.top + (S.q ? 6 : short ? 18 : 40), g.yT - g.gh - 8);
        if(short){ g.gx = Math.round(g.fw * 0.44); g.gw = g.fw - g.gx + 2; }
      }
      // little room under the membrane: either the Add row or the trace is close under it
      g.tight = (!g.addOut && g.yB + 50 > g.addY) || ((g.trH ? g.trT : g.H) - g.yB) < 80;
      g.r = nar ? 4.6 : 6;                                          // a particle's radius
      var cols = nar ? [0.1, 0.37, 0.61, 0.87] : [0.13, 0.39, 0.62, 0.87];
      g.x = { I: g.fw * cols[0], II: g.fw * cols[0], III: g.fw * cols[1], IV: g.fw * cols[2], V: g.fw * cols[3] };
      g.cw = g.fw * 0.2; g.cs = clamp(g.face / 78, 0.62, 1.45);
      g.qx = (g.x.I + g.x.III) / 2; g.ccx = (g.x.III + g.x.IV) / 2;
      G = g; bg = null; SPR = {}; place(); paint();
    }
    function place(){
      if(!G) return;
      var host = G.addOut ? stage : layer.el;
      addBar.classList.toggle('is-row', !!G.addOut);
      if(addBar.parentNode !== host){ if(G.addOut) stage.insertBefore(addBar, why); else host.appendChild(addBar); }
      addBar.style.bottom = G.addOut ? '' : Math.round(G.H - G.addY) + 'px';
      if(cue.active()) cue.place();
    }
    function showTrace(){ return !S.q || /trace|make|predict/.test(S.q.p.type); }
    // a question about a trace is about the trace alone: it takes the whole stage, and the membrane steps aside
    function traceOnly(){ return !!(S.q && S.q.p.type === 'trace'); }

    /* ================================================================ the still picture */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, r = M.rng(7), i, x, g2;
      v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g2 = c.createLinearGradient(0, 0, 0, G.yT); g2.addColorStop(0, P.sky0); g2.addColorStop(1, P.sky1); c.fillStyle = g2; c.fillRect(0, 0, W, G.yT + 1);
      g2 = c.createLinearGradient(0, G.yB, 0, G.trH ? G.trT : H); g2.addColorStop(0, P.mat0); g2.addColorStop(1, P.mat1); c.fillStyle = g2; c.fillRect(0, G.yB - 1, W, (G.trH ? G.trT : H) - G.yB + 2);
      // the matrix is crowded: faint shapes of the enzymes that make NADH
      c.fillStyle = P.lab; for(i = 0; i < (G.nar ? 22 : 54); i++){ c.globalAlpha = 0.03 + r() * 0.028; c.beginPath(); c.ellipse(r() * G.fw, G.yB + 16 + r() * ((G.trH ? G.trT : H) - G.yB - 26), 7 + r() * 15, 5 + r() * 8, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1;
      // the bilayer, cut: two rows of heads with their tails in the middle
      c.fillStyle = P.core; c.fillRect(0, G.yT, W, G.face);
      var R = G.nar ? 5.2 : 7.2, mid = (G.yT + G.yB) / 2, tl = mid - G.yT - R - 2;
      c.lineCap = 'round';
      for(x = R; x < W + R; x += R * 2.06) for(var d = -1; d < 2; d += 2){
        var hy = d < 0 ? G.yT + R - 1 : G.yB - R + 1;
        for(var q2 = -1; q2 < 2; q2 += 2){ var w0 = x + q2 * R * 0.42; c.strokeStyle = P.tail; c.lineWidth = G.nar ? 1.2 : 1.7; c.beginPath(); c.moveTo(w0, hy - d * R * 0.7); for(var t2 = 1; t2 <= 6; t2++) c.lineTo(w0 + Math.sin(t2 * 1.5 + x) * 1.4, hy - d * (R * 0.7 + tl * t2 / 6)); c.stroke(); }
        ball(c, x, hy, R, P.head0, P.head1, P.headS);
      }
      return v;
    }

    /* each complex: a shape that sits in the membrane, its numeral on it */
    function complexShape(c, kind, x, lit){
      var z = G.cs, t = G.yT - 9 * z, b = G.yB + 9 * z, col = CX[kind], w = (G.nar ? 23 : 30) * z, g2;
      c.save();
      g2 = c.createLinearGradient(x - w, t, x + w, b); g2.addColorStop(0, col[0]); g2.addColorStop(0.5, col[1]); g2.addColorStop(1, col[2]);
      c.beginPath();
      if(kind === 'II'){ // smaller, and it sits on the matrix side: it pumps nothing
        t = (G.yT + G.yB) / 2 - 4 * z;
        c.moveTo(x - w * 0.8, t); c.quadraticCurveTo(x - w, b + 6 * z, x, b + 8 * z); c.quadraticCurveTo(x + w, b + 6 * z, x + w * 0.8, t); c.closePath();
      } else if(kind === 'I'){ // the L: an arm in the membrane and a long arm into the matrix
        c.moveTo(x - w, t); c.lineTo(x + w * 0.95, t - 4 * z); c.quadraticCurveTo(x + w * 1.25, (t + b) / 2, x + w * 0.9, b);
        c.lineTo(x + w * 0.1, b); c.quadraticCurveTo(x + w * 0.1, b + 20 * z, x - w * 0.55, b + 26 * z);
        c.quadraticCurveTo(x - w * 1.25, b + 24 * z, x - w * 1.1, b + 6 * z); c.quadraticCurveTo(x - w * 1.2, t + 6 * z, x - w, t); c.closePath();
      } else { // III and IV: a barrel with a shoulder on each side
        c.moveTo(x - w, t - 3 * z); c.quadraticCurveTo(x, t - 9 * z, x + w, t - 3 * z);
        c.quadraticCurveTo(x + w * 1.2, (t + b) / 2, x + w * 0.92, b + 3 * z);
        c.quadraticCurveTo(x, b + 9 * z, x - w * 0.92, b + 3 * z); c.quadraticCurveTo(x - w * 1.2, (t + b) / 2, x - w, t - 3 * z); c.closePath();
      }
      c.fillStyle = g2; c.shadowColor = 'rgba(8,24,40,.26)'; c.shadowBlur = 9 * z; c.shadowOffsetY = 2; c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = (G.nar ? 1.4 : 1.9); c.strokeStyle = col[2]; c.globalAlpha = lit === false ? 0.5 : 1; c.stroke(); c.globalAlpha = 1;
      c.restore();
      var fy = kind === 'II' ? (G.yB + 4 * z) : (G.yT + G.yB) / 2;
      txt(c, x, fy, kind, { s: (G.nar ? 14 : 17) * clamp(z, 0.8, 1.2), w: 900, fg: '#fff', halo: false, shade: col[2] });
    }
    // ATP synthase: the ring in the membrane, the stalk, the three-lobed head in the matrix. The ring turns while protons run.
    function synthase(c, x, spin, lit){
      var z = G.cs, col = CX.V, t = G.yT - 6 * z, b = G.yB + 6 * z, rw = (G.nar ? 21 : 27) * z, hy = b + (G.nar ? 22 : 34) * z, hr = (G.nar ? 17 : 26) * z, i;
      c.save(); c.globalAlpha = lit === false ? 0.55 : 1;
      // the c-ring, drawn as staves that turn
      var g2 = c.createLinearGradient(x - rw, t, x + rw, b); g2.addColorStop(0, col[0]); g2.addColorStop(0.55, col[1]); g2.addColorStop(1, col[2]);
      rr(c, x - rw, t, rw * 2, b - t, 7 * z); c.fillStyle = g2; c.fill(); c.lineWidth = G.nar ? 1.4 : 1.9; c.strokeStyle = col[2]; c.stroke();
      c.save(); rr(c, x - rw, t, rw * 2, b - t, 7 * z); c.clip(); c.strokeStyle = col[2]; c.globalAlpha = (lit === false ? 0.3 : 0.55);
      for(i = 0; i < 9; i++){ var a = (spin + i / 9) % 1, px = x + Math.sin(a * 2 * Math.PI) * rw; c.lineWidth = 1 + 1.4 * Math.abs(Math.cos(a * 2 * Math.PI)); c.beginPath(); c.moveTo(px, t + 2); c.lineTo(px, b - 2); c.stroke(); }
      c.restore(); c.globalAlpha = lit === false ? 0.55 : 1;
      // the stalk and the head
      c.lineWidth = (G.nar ? 5 : 7) * z; c.strokeStyle = col[2]; c.beginPath(); c.moveTo(x, b); c.lineTo(x, hy - hr * 0.5); c.stroke();
      for(i = 0; i < 3; i++){
        var ang = (i / 3) * Math.PI * 2 + 0.4, lx = x + Math.cos(ang) * hr * 0.5, ly = hy + Math.sin(ang) * hr * 0.32;
        ball(c, lx, ly, hr * 0.62, col[0], col[1], col[2], 1.6);
      }
      // the side stalk, which keeps the head from turning along
      c.lineWidth = (G.nar ? 2.4 : 3.2) * z; c.strokeStyle = col[2]; c.beginPath(); c.moveTo(x + rw * 0.9, b - 2); c.quadraticCurveTo(x + rw * 1.5, (b + hy) / 2, x + hr * 0.75, hy - hr * 0.2); c.stroke();
      c.restore();
    }

    /* ---- small things */
    function sprite(kind){
      if(SPR[kind]) return SPR[kind];
      var r = G.r + (kind === 'atp' ? 7 : 2), v = document.createElement('canvas'), c = v.getContext('2d'), w = kind === 'atp' ? (G.nar ? 30 : 36) : r * 2, h = kind === 'atp' ? (G.nar ? 15 : 18) : r * 2;
      v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr);
      if(kind === 'e'){ ball(c, r, r, G.r * 0.78, '#CDE8FA', P.e, dark() ? '#0B3550' : '#123E63', 1.4); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(r - G.r * 0.35, r); c.lineTo(r + G.r * 0.35, r); c.stroke(); }
      else if(kind === 'h'){ ball(c, r, r, G.r * 0.86, '#F7CDC2', P.h, dark() ? '#7A2213' : '#7A2213', 1.4); c.strokeStyle = '#fff'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(r - G.r * 0.4, r); c.lineTo(r + G.r * 0.4, r); c.moveTo(r, r - G.r * 0.4); c.lineTo(r, r + G.r * 0.4); c.stroke(); }
      else if(kind === 'o2'){ ball(c, r - G.r * 0.4, r, G.r * 0.7, '#CFE9F2', P.water, '#19506B', 1.2); ball(c, r + G.r * 0.4, r, G.r * 0.7, '#CFE9F2', P.water, '#19506B', 1.2); }
      else if(kind === 'w'){ ball(c, r, r, G.r * 0.8, '#E6F6FC', '#7FC4DD', '#2A6E88', 1.2); }
      else { rr(c, 0.8, 0.8, w - 1.6, h - 1.6, h / 2); var g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#F8DE9B'); g2.addColorStop(1, '#D79F28'); c.fillStyle = g2; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#8A5A17'; c.stroke(); c.font = '900 ' + (G.nar ? 9.5 : 11) + 'px ' + font; c.fillStyle = '#5A3A08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ATP', w / 2, h / 2 + 0.5); }
      SPR[kind] = { cv: v, w: w, h: h }; return SPR[kind];
    }
    function dot(c, kind, x, y, alpha){ var sp = sprite(kind); if(alpha != null) c.globalAlpha = alpha; c.drawImage(sp.cv, x - sp.w / 2, y - sp.h / 2, sp.w, sp.h); if(alpha != null) c.globalAlpha = 1; }
    function txt(c, x, y, t, o){
      o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle'; c.lineJoin = 'round';
      if(o.shade){ c.lineWidth = 3; c.strokeStyle = o.shade; c.strokeText(t, x, y); }
      else if(o.halo !== false){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); }
      c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width;
    }
    // a label on its own plate, where it has to be drawn over something else
    function plate(c, x, y, t, s){
      c.font = '800 ' + s + 'px ' + font;
      var w = c.measureText(t).width + 14, h = s + 10;
      c.save(); c.globalAlpha = 0.9; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = P.panel; c.fill(); c.globalAlpha = 1;
      c.lineWidth = 1.2; c.strokeStyle = P.pS; c.stroke(); c.restore();
      txt(c, x, y, t, { s: s, w: 800, halo: false });
    }
    function arrow(c, x, y, dy, w, col){
      var d = dy < 0 ? -1 : 1, L = Math.abs(dy), h = Math.min(w * 1.8, L * 0.55);
      c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y + d * (L - h)); c.lineTo(x + w * 1.2, y + d * (L - h)); c.lineTo(x, y + d * L); c.lineTo(x - w * 1.2, y + d * (L - h)); c.lineTo(x - w / 2, y + d * (L - h)); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = P.halo; c.stroke(); c.fillStyle = col; c.fill();
    }

    /* ================================================================ what moves */
    var A = { e: [], h: [], atp: [], w: [], spin: 0, dueE: 0, dueH: 0, dueA: 0, dueW: 0, now: 0, flash: 0 };
    function entry(){ return S.st.fuel === 'nadh' ? 'I' : 'II'; }
    // the way an electron pair travels, as points on the picture
    function ePath(){
      var mid = (G.yT + G.yB) / 2, en = entry(), top = G.yT - (G.nar ? 11 : 15), out = [];
      out.push([G.x[en] - (G.nar ? 26 : 34), G.yB + (G.nar ? 26 : 34)]);     // the fuel, in the matrix
      out.push([G.x[en], en === 'I' ? mid : G.yB + 2]);                       // into the entrance
      out.push([G.qx, mid]);                                                  // Q, in the membrane
      out.push([G.x.III, mid]);
      out.push([G.ccx, top]);                                                 // cytochrome c, on the outer face
      out.push([G.x.IV, mid]);
      out.push([G.x.IV + (G.nar ? 20 : 26), G.yB + (G.nar ? 26 : 32)]);       // O2 becomes water, in the matrix
      return out;
    }
    function blockAt(){ return Q.stop ? Q.stop.at : null; }
    function stageOf(u, pts){ var f = u * (pts.length - 1), i = clamp(Math.floor(f), 0, pts.length - 2); return { i: i, f: f - i }; }
    function atU(u, pts){ var g2 = stageOf(u, pts), a = pts[g2.i], b = pts[g2.i + 1]; return [mix(a[0], b[0], g2.f), mix(a[1], b[1], g2.f)]; }
    function pumpSites(){ var out = []; Q.sites.forEach(function(x2){ if(x2.h > 0 && x2.on) out.push(x2.at); }); return out; }
    function stepAnim(dt){
      A.now += dt; A.spin = (A.spin + dt * clamp(Q.hSyn / 900, 0, 2.2)) % 1;
      var pts = ePath(), rateE = Q.pairs / 60 * 0.55, rateH = Q.hOut / 60 * 0.06, rateA = Q.atp / 60 * 0.09, rateW = Q.o2 / 60 * 0.3;
      // electrons
      A.dueE += dt * rateE; while(A.dueE >= 1 && A.e.length < 26){ A.dueE -= 1; A.e.push({ u: 0, j: Math.random() - 0.5 }); }
      if(A.dueE > 2) A.dueE = 2;
      A.e.forEach(function(p){ p.u += dt * 0.34; });
      A.e = A.e.filter(function(p){ return p.u < 1; });
      // protons out, through whichever complexes are pumping
      var sitesOn = pumpSites();
      A.dueH += dt * rateH; while(A.dueH >= 1 && A.h.length < 40 && sitesOn.length){ A.dueH -= 1; var at = sitesOn[Math.floor(Math.random() * sitesOn.length)],
          side = (Math.random() < 0.5 ? -1 : 1) * ((G.nar ? 18 : 24) * clamp(G.cs, 0.8, 1.2) + Math.random() * 4); // along the edges of the complex, never over its numeral
        A.h.push({ x: G.x[at] + side, u: 0, dir: 'out' }); }
      if(A.dueH > 2) A.dueH = 2;
      // protons back in, through the synthase and through a leak
      var inRate = (Q.hSyn + Q.hUnc + Q.hLeak) / 60 * 0.06;
      A.dueA += dt * inRate; while(A.dueA >= 1 && A.h.length < 60){ A.dueA -= 1;
        var r2 = Math.random() * Math.max(1e-6, Q.hSyn + Q.hUnc + Q.hLeak), via = r2 < Q.hSyn ? 'syn' : r2 < Q.hSyn + Q.hUnc ? 'unc' : 'leak';
        A.h.push({ x: via === 'syn' ? G.x.V + (Math.random() - 0.5) * 8 : via === 'unc' ? G.fw * (0.5 + (Math.random() - 0.5) * 0.5) : G.fw * (0.72 + (Math.random() - 0.5) * 0.08), u: 0, dir: 'in', via: via });
      }
      if(A.dueA > 2) A.dueA = 2;
      A.h.forEach(function(p){ p.u += dt * (p.dir === 'out' ? 0.5 : p.via === 'syn' ? 0.55 : 0.4); });
      A.h = A.h.filter(function(p){ return p.u < 1; });
      // ATP leaving the head, and water leaving Complex IV
      A.dueW += dt * (Q.atp / 60 * 0.12); while(A.dueW >= 1 && A.atp.length < 14){ A.dueW -= 1; A.atp.push({ u: 0, j: Math.random() - 0.5 }); }
      if(A.dueW > 2) A.dueW = 2;
      A.atp.forEach(function(p){ p.u += dt * 0.5; }); A.atp = A.atp.filter(function(p){ return p.u < 1; });
      A.dueA2 = (A.dueA2 || 0) + dt * rateW; while(A.dueA2 >= 1 && A.w.length < 12){ A.dueA2 -= 1; A.w.push({ u: 0, j: Math.random() - 0.5 }); }
      if(A.dueA2 > 2) A.dueA2 = 2;
      A.w.forEach(function(p){ p.u += dt * 0.42; }); A.w = A.w.filter(function(p){ return p.u < 1; });
      shownDp += clamp(Q.dp - shownDp, -dt * 180, dt * 180);
      shownO2 += clamp(Q.o2 - shownO2, -dt * 160, dt * 160);
    }
    function snapAnim(){ shownDp = Q.dp; shownO2 = Q.o2; trTop = null; }

    /* ---- the clock of the chamber: O2 is used up, ADP is spent */
    function stepChamber(dt){
      if(S.q && S.q.p.ask !== 'make') return;
      S.t += dt;
      if(!S.dead && Q.o2 > 0){
        S.o2Left = Math.max(0, S.o2Left - Q.o2 * dt / 60);
        if(S.o2Left <= 0.01 && !S.dead){ S.dead = true; mark('O₂ used up'); changed(); }
      }
      if(S.adpLeft > 0 && Q.atp > 0){
        S.adpLeft = Math.max(0, S.adpLeft - Q.atp * dt / 60);
        if(S.adpLeft <= 0){ S.st.adp = false; mark('ADP used up'); changed(); syncChips(); }
      }
      var lastP = S.hist[S.hist.length - 1];
      if(!lastP || S.t - lastP.t > 0.25) S.hist.push({ t: S.t, o2: S.o2Left });
      while(S.hist.length > 1200) S.hist.shift();
    }
    function changed(quiet){
      Q = X.steady(S.st);
      if(S.dead){ // the chamber has used all its O2: electrons have nowhere to go, as under cyanide
        Q = Object.assign({}, Q, { o2: 0, pairs: 0, hOut: 0, hSyn: 0, hUnc: 0, hLeak: 0, atp: 0, dp: 0, red: { nadh: Q.red.nadh == null ? null : 0.97, q: 0.97, c: 0.97 } });
      }
      words(); syncChips(); if(K.reduced()) snapAnim();
      if(!quiet) run();
      paint();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      stepChamber(dt); stepAnim(dt); paint();
      if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    /* A question must never give its own answer away: in "Name what was added" the picture shows only what was measured
       (how full each carrier is, the force, the rates), and in "Sides and direction" it shows an unlabelled membrane. */
    function secret(){ var q = S.q; return !!q && !q.done && q.p.type === 'poison'; }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg();
      var c = cx, nar = G.nar, i, pts = ePath(), blind = !!(S.q && !S.q.done && S.q.p.type === 'sides'), sec = secret();
      if(traceOnly()){
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        trace(c, S.q.p.trace);
        txt(c, G.W / 2, G.trT + (G.nar ? 12 : 15), 'O₂ left in the chamber', { s: G.nar ? 12.5 : 14.5, w: 900, halo: false, fg: P.soft });
        return;
      }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var still = K.reduced();
      // the free protons in each fluid: as many as the force says, so the picture and the number agree
      if(!blind && !sec) freeProtons(c);
      // what is in the membrane
      if(entry() === 'I') complexShape(c, 'I', G.x.I, sec || !S.st.add.rotenone); else complexShape(c, 'II', G.x.II);
      complexShape(c, 'III', G.x.III, sec || !S.st.add.antimycin); complexShape(c, 'IV', G.x.IV, sec || !S.st.add.cyanide);
      synthase(c, G.x.V, A.spin, sec || (!S.st.add.oligomycin && (S.st.adp || !!S.q)));
      carriers(c, blind);
      // the particles
      if(!blind && !sec){
        A.e.forEach(function(p){ var q2 = atU(p.u, pts), fade = clamp(Math.min(p.u, 1 - p.u) * 12, 0, 1); dot(c, 'e', q2[0], q2[1] + p.j * (G.nar ? 4 : 6), fade); });
        A.h.forEach(function(p){ var y0, y1, xx = p.x;
          if(p.dir === 'out'){ y0 = G.yB + (G.nar ? 16 : 22); y1 = G.yT - (G.nar ? 16 : 22); }
          else { y0 = G.yT - (G.nar ? 16 : 22); y1 = G.yB + (G.nar ? 16 : 22); }
          dot(c, 'h', xx, mix(y0, y1, ease(p.u)), clamp(Math.min(p.u, 1 - p.u) * 10, 0, 1));
        });
        A.atp.forEach(function(p){ var x0 = G.x.V, y0 = G.yB + (G.nar ? 30 : 38), fade = clamp(Math.min(p.u, 1 - p.u) * 10, 0, 1); dot(c, 'atp', x0 - p.u * (G.nar ? 42 : 60), y0 + p.u * (G.nar ? 18 : 26) + p.j * 8, fade); });
        A.w.forEach(function(p){ var x0 = G.x.IV + (G.nar ? 20 : 26), y0 = G.yB + (G.nar ? 24 : 30), fade = clamp(Math.min(p.u, 1 - p.u) * 10, 0, 1); dot(c, 'w', x0 + p.u * (G.nar ? 20 : 30) + p.j * 6, y0 + p.u * (G.nar ? 12 : 18), fade); });
      }
      if(still && !blind && !sec) stillArrows(c);
      if(Q.stop && !blind && !sec) blockMark(c);
      if(S.st.add.dnp && !blind && !sec) dnpMark(c);
      words2(c, blind, sec);
      if(!blind) gauge(c);
      if(G.trH) trace(c, S.q && !S.q.done && S.q.p.type === 'trace' ? S.q.p.trace : null);
    }
    // free protons: one drawn for every few mV of force, more above than below
    function freeProtons(c){
      var n = Math.round(clamp(shownDp, 0, 260) / (G.nar ? 26 : 18)), r = M.rng(3), i, y;
      for(i = 0; i < 14; i++){ var x = G.fw * (0.06 + r() * 0.88), yy = G.yT - (G.nar ? 24 : 32) - r() * (G.yT - G.top - 26);
        if(i < n) dot(c, 'h', x, yy + Math.sin(A.now * 0.7 + i) * 2.5, 0.95);
      }
      var r2 = M.rng(9); for(i = 0; i < 6; i++){ var x2 = G.fw * (0.08 + r2() * 0.84), y2 = G.yB + (G.nar ? 30 : 40) + r2() * ((G.trH ? G.trT : G.H) - G.yB - 56);
        if(i < Math.max(1, 5 - Math.round(n / 3))) dot(c, 'h', x2, y2 + Math.cos(A.now * 0.6 + i) * 2.5, 0.75);
      }
    }
    // Q in the membrane and cytochrome c on the outer face, coloured by how full of electrons they are
    function carriers(c, blind){
      var mid = (G.yT + G.yB) / 2, red = Q.red, z = G.cs, qx = G.qx + (blind ? 0 : Math.sin(A.now * 0.55) * (G.nar ? 12 : 20)), cxx = G.ccx + (blind ? 0 : Math.sin(A.now * 0.73 + 1) * (G.nar ? 12 : 20));
      var qFill = blind ? 0.5 : red.q, cFill = blind ? 0.5 : red.c;
      carrier(c, qx, mid, (G.nar ? 7.5 : 9.5) * clamp(z, 0.8, 1.2), qFill, 'Q', true);
      carrier(c, cxx, G.yT - (G.nar ? 11 : 15), (G.nar ? 6.5 : 8.5) * clamp(z, 0.8, 1.2), cFill, 'c', false);
    }
    function carrier(c, x, y, r, fill, nameT, tail){
      var full = dark() ? '#4FA3DE' : '#1F6FB5', empty = dark() ? '#4D5B66' : '#C9D6DF';
      if(tail){ c.strokeStyle = dark() ? '#9A8148' : '#A88B52'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + r * 0.6, y); for(var i = 1; i <= 5; i++) c.lineTo(x + r * 0.6 + i * r * 0.5, y + Math.sin(i * 1.6) * r * 0.35); c.stroke(); }
      ball(c, x, y, r, '#FFFFFF', empty, dark() ? '#20303A' : '#5B6B78', 1.6);
      if(fill > 0.02){ c.save(); c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.clip(); c.fillStyle = full; c.globalAlpha = clamp(0.35 + fill * 0.65, 0, 1); c.fillRect(x - r, y + r - 2 * r * fill, r * 2, 2 * r * fill); c.restore(); }
      txt(c, x, y + r + (G.nar ? 8 : 10), nameT, { s: G.nar ? 11.5 : 13.5, w: 900, fg: P.soft });
    }
    function stillArrows(c){ // with motion off, the flows are shown as arrows instead of moving dots
      var mid = (G.yT + G.yB) / 2;
      if(Q.hOut > 1) pumpSites().forEach(function(at){ arrow(c, G.x[at] + (G.nar ? 17 : 23), G.yB + 6, -(G.face + (G.nar ? 20 : 28)), G.nar ? 4.5 : 7, P.h); });
      if(Q.hSyn > 1) arrow(c, G.x.V - (G.nar ? 16 : 22), G.yT - (G.nar ? 14 : 20), G.face + (G.nar ? 24 : 34), G.nar ? 4.5 : 7, P.h);
      if(Q.hUnc > 1) arrow(c, G.fw * 0.52, G.yT - (G.nar ? 14 : 20), G.face + (G.nar ? 24 : 34), G.nar ? 4.5 : 7, P.heat);
      if(Q.pairs > 1){ c.save(); c.setLineDash([6, 5]); c.lineWidth = G.nar ? 2 : 2.6; c.strokeStyle = P.e; c.beginPath(); c.moveTo(G.x[entry()], mid); c.lineTo(G.x.IV, mid); c.stroke(); c.restore(); }
    }
    function blockMark(c){
      var at = Q.stop.at, x = G.x[at], y = (G.yT + G.yB) / 2, r = (G.nar ? 13 : 17) * clamp(G.cs, 0.8, 1.2);
      c.save(); c.lineWidth = G.nar ? 3.4 : 4.4; c.strokeStyle = P.block; c.lineCap = 'round';
      c.beginPath(); c.arc(x, y, r, 0, 7); c.globalAlpha = 0.92; c.stroke();
      c.beginPath(); c.moveTo(x - r * 0.68, y - r * 0.68); c.lineTo(x + r * 0.68, y + r * 0.68); c.stroke(); c.restore();
      txt(c, x, G.yB + (G.nar ? 34 : 44), X.ADD[Q.stop.by].name, { s: G.nar ? 12 : 14, w: 900, fg: P.block });
    }
    function dnpMark(c){
      var x = G.fw * 0.52, mid = (G.yT + G.yB) / 2, r = G.nar ? 6 : 7.5;
      ball(c, x, mid + Math.sin(A.now * 1.2) * (G.face * 0.22), r, '#FBDDC0', P.heat, '#7A3C0F', 1.5);
      txt(c, x, G.yT - (G.nar ? 26 : 34), 'DNP', { s: G.nar ? 11.5 : 13.5, w: 900, fg: P.heat });
    }
    function words2(c, blind, sec){
      var nar = G.nar, t1 = nar ? 12.5 : 15.5, en = entry();
      if(!blind){
        // the force strip can sit in the same band (a question on a narrow stage): the side labels go under it
        var ty = G.top, over = G.strip && G.gx < (nar ? 6 : 10) + 170 && G.gy < G.top + (nar ? 34 : 41);
        if(over) ty = G.gy + G.gh + 4;
        txt(c, nar ? 6 : 10, ty + (nar ? 9 : 12), 'Between the membranes', { al: 'left', s: t1, w: 900 });
        txt(c, nar ? 6 : 10, ty + (nar ? 24 : 31), 'more H⁺, positive', { al: 'left', s: t1 - 1.5, w: 700, fg: P.soft });
        // on a phone the matrix is named just under the membrane, on a plate so it is never read as part of a complex
        if(G.tight){ plate(c, G.fw * 0.5, Math.min(G.yB + 15, G.addY - 46), 'Matrix (inside), fewer H⁺, negative', t1 - 1); }
        else if(nar || (G.trH ? G.trT : G.H) - G.yB < 140){ // little room: one plate, clear of the feet of the complexes and of the fuel's name
          plate(c, G.fw * 0.5, Math.min(G.yB + 30, ((G.trH ? G.trT : G.H) + G.yB) / 2), 'Matrix (inside), fewer H⁺, negative', t1 - 1);
        } else {
          var by2 = clamp(G.addY - (G.addOut ? 20 : 48), G.yB + 62, (G.trH ? G.trT : G.H) - 26);
          txt(c, 12, by2 - 18, 'Matrix (inside)', { al: 'left', s: t1, w: 900 });
          txt(c, 12, by2, 'fewer H⁺, negative', { al: 'left', s: t1 - 1.5, w: 700, fg: P.soft });
        }
      }
      var y = G.yT - (nar ? 26 : 38), lean = nar || G.short;        // no room for the words: the numerals on the complexes name them
      if(!blind || (S.q && S.q.done)){
        if(!lean){
          txt(c, G.x[en], en === 'I' ? y : G.yB + 38, en === 'I' ? 'Complex I' : 'Complex II', { s: 13.5, w: 800, fg: P.soft });
          txt(c, G.x.III, y, 'Complex III', { s: 13.5, w: 800, fg: P.soft });
          txt(c, G.x.IV, y, 'Complex IV', { s: 13.5, w: 800, fg: P.soft });
        }
        if(!G.short) txt(c, clamp(G.x.V, 40, G.fw - 40), y, lean ? 'synthase' : 'ATP synthase', { s: lean ? 11.5 : 13.5, w: 800, fg: P.soft });
      }
      // on a phone on its side there is no room under the membrane: the fuel and O₂ names give way to the numerals
      if(!blind && !G.tight && !G.short){
        var fy = G.yB + (nar ? 52 : 58), fx = clamp(G.x[en] + (nar ? 2 : -34), nar ? 26 : 30, G.fw - 70);
        txt(c, fx, fy, S.st.fuel === 'nadh' ? 'NADH' : 'succinate', { s: nar ? 11.5 : 14, w: 900, fg: P.e });
        txt(c, clamp(G.x.IV + (nar ? 22 : 30), 40, G.fw - 34), nar ? G.yT - 18 : fy, 'O₂ → H₂O', { s: nar ? 11.5 : 14, w: 900, fg: P.water });
        if(Q.hPerPair && !sec && !G.short) txt(c, clamp((G.x[en] + G.x.III) / 2, 60, G.fw - 90), G.yT - (nar ? 18 : 56), Q.hPerPair + ' H⁺ out per pair', { s: nar ? 11.5 : 14, w: 900, fg: P.h });
      }
    }
    /* the force panel: one number, and the bar split into the charge part and the pH part */
    function gauge(c){
      var nar = G.nar, atpOn = Q.atp > 0;
      if(G.strip){ // a phone: one slim strip under the membrane, so the picture keeps the whole width
        var x = G.gx, y = G.gy, w = G.gw, h = G.gh, frac = clamp(shownDp / 230, 0, 1);
        c.save(); c.shadowColor = 'rgba(8,24,40,.22)'; c.shadowBlur = 8; c.shadowOffsetY = 2; rr(c, x, y, w, h, h / 2); c.fillStyle = P.panel; c.fill(); c.restore();
        rr(c, x, y, w, h, h / 2); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
        var tx0 = x + 10, mid = y + h / 2;
        tx0 += txt(c, tx0, mid, 'Force', { al: 'left', s: 12, w: 800, halo: false, fg: P.soft }) + 6;
        tx0 += txt(c, tx0, mid, Math.round(shownDp) + ' mV', { al: 'left', s: 15, w: 900, halo: false, fg: P.h }) + 10;
        var bw = Math.max(34, Math.min(90, x + w - tx0 - 112)), bh = 9;
        rr(c, tx0, mid - bh / 2, bw, bh, bh / 2); c.fillStyle = dark() ? '#24323C' : '#E7EDF1'; c.fill();
        c.save(); rr(c, tx0, mid - bh / 2, bw, bh, bh / 2); c.clip();
        c.fillStyle = P.h; c.fillRect(tx0, mid - bh / 2, bw * frac * 0.8, bh);
        c.fillStyle = P.heat; c.fillRect(tx0 + bw * frac * 0.8, mid - bh / 2, bw * frac * 0.2, bh); c.restore();
        rr(c, tx0, mid - bh / 2, bw, bh, bh / 2); c.lineWidth = 1.2; c.strokeStyle = P.pS; c.stroke();
        txt(c, x + w - 10, mid, atpOn ? 'ATP ' + X.fmt(Q.atp) + '/min' : 'no ATP', { al: 'right', s: 12.5, w: 900, halo: false, fg: atpOn ? P.atp : P.soft });
        return;
      }
      var x2 = G.gx, w2 = G.gw, y2 = G.gy, h2 = 146;
      c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 11; c.shadowOffsetY = 3; rr(c, x2, y2, w2, h2, 16); c.fillStyle = P.panel; c.fill(); c.restore();
      rr(c, x2, y2, w2, h2, 16); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      var mxx = x2 + w2 / 2;
      txt(c, mxx, y2 + 18, 'Force', { s: 14, w: 900, halo: false, fg: P.lab });
      txt(c, mxx, y2 + 44, Math.round(shownDp) + ' mV', { s: 24, w: 900, halo: false, fg: P.h });
      var bx = x2 + 16, bw2 = w2 - 32, by = y2 + 60, bh2 = 15, frac2 = clamp(shownDp / 230, 0, 1);
      rr(c, bx, by, bw2, bh2, bh2 / 2); c.fillStyle = dark() ? '#24323C' : '#E7EDF1'; c.fill();
      c.save(); rr(c, bx, by, bw2, bh2, bh2 / 2); c.clip();
      c.fillStyle = P.h; c.fillRect(bx, by, bw2 * frac2 * 0.8, bh2);
      c.fillStyle = P.heat; c.fillRect(bx + bw2 * frac2 * 0.8, by, bw2 * frac2 * 0.2, bh2); c.restore();
      rr(c, bx, by, bw2, bh2, bh2 / 2); c.lineWidth = 1.4; c.strokeStyle = P.pS; c.stroke();
      txt(c, bx, by + bh2 + 13, 'charge ' + Math.round(shownDp * 0.8) + ' mV', { al: 'left', s: 12, w: 700, halo: false, fg: P.soft });
      txt(c, bx, by + bh2 + 29, 'pH ' + (shownDp * 0.2 / 59).toFixed(2) + ' units', { al: 'left', s: 12, w: 700, halo: false, fg: P.soft });
      txt(c, mxx, y2 + 118, atpOn ? 'ATP ' + X.fmt(Q.atp) + '/min' : 'No ATP made', { s: 13.5, w: 900, halo: false, fg: atpOn ? P.atp : P.soft });
    }
    /* the oxygen trace of this chamber */
    /* The O₂ axis of the live trace: it holds the stretch now on screen, never less than MIN_SPAN nmol, so the line always has
       somewhere to fall and two stretches on the same screen keep their true relative slopes. Both ends are numbered, so the
       height of the line still says how much O₂ is left. It follows the window gently, so the line does not jump. */
    var MIN_SPAN = 45, trTop = null, trBot = null;
    function winRange(t0){
      var lo = S.o2Left, hi = S.o2Left;
      S.hist.forEach(function(p){ if(p.t < t0 - 1) return; if(p.o2 < lo) lo = p.o2; if(p.o2 > hi) hi = p.o2; });
      var span = Math.max(hi - lo, MIN_SPAN), mid = (hi + lo) / 2, top = mid + span * 0.62, bot = mid - span * 0.62;
      if(top > O2_FULL){ bot -= top - O2_FULL; top = O2_FULL; }
      if(bot < 0){ top = Math.min(O2_FULL, top - bot); bot = 0; }
      top = Math.ceil(top / 5) * 5; bot = Math.max(0, Math.floor(bot / 5) * 5);
      if(top - bot < MIN_SPAN) top = Math.min(O2_FULL, bot + MIN_SPAN);
      if(trTop == null || K.reduced()){ trTop = top; trBot = bot; }
      else { trTop += (top - trTop) * 0.08; trBot += (bot - trBot) * 0.08; }
      return { top: top, bot: bot };
    }
    function trace(c, data2){
      var nar = G.nar, x0 = nar ? 34 : 46, x1 = G.W - (nar ? 8 : 14), y0 = G.trT + (nar ? 16 : 20) + (data2 ? (nar ? 22 : 26) : 0), y1 = G.trT + G.trH - (nar ? 18 : 22), i;
      var pr = data2 || null, lets = 'ABCDEFG';
      c.save(); rr(c, nar ? 4 : 8, G.trT + 2, G.W - (nar ? 8 : 16), G.trH - 6, nar ? 10 : 13); c.fillStyle = P.panel; c.globalAlpha = 0.96; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = P.pS; c.stroke(); c.restore();
      if(!pr){ // a question's trace draws its own axis, once its key is laid out
        c.lineWidth = 1.6; c.strokeStyle = P.tick; c.beginPath(); c.moveTo(x0, y0 - 4); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
      } else txt(c, x0 - 4, y1 - 2, '0', { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.soft });
      txt(c, x1, y1 + (nar ? 9 : 11), 'time', { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.soft, bl: 'alphabetic' });
      if(pr){ // a trace given by a question: equal stretches, one per addition, with what each one is under the title
        var fs2 = nar ? 11.5 : 13, gapX = nar ? 12 : 18, lines = [[]], lw = 0;
        c.font = '800 ' + fs2 + 'px ' + font;
        pr.forEach(function(p){ var t = p.letter + ' ' + p.label, w = c.measureText(t).width;
          if(lw + w > x1 - x0 + 10 && lines[lines.length - 1].length){ lines.push([]); lw = 0; }
          lines[lines.length - 1].push({ t: t, w: w }); lw += w + gapX; });
        var ly0 = G.trT + (nar ? 34 : 40);
        lines.forEach(function(ln, li){ var lx = x0 - 6; ln.forEach(function(it){ txt(c, lx, ly0 + li * (nar ? 16 : 17), it.t, { al: 'left', s: fs2, w: 800, fg: P.soft }); c.font = '800 ' + fs2 + 'px ' + font; lx += it.w + gapX; }); });
        y0 = ly0 + lines.length * (nar ? 16 : 17) + (nar ? 10 : 14);
        c.lineWidth = 1.6; c.strokeStyle = P.tick; c.beginPath(); c.moveTo(x0, y0 - 4); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
        txt(c, x0 - 4, y0, 'O₂', { al: 'right', s: nar ? 10.5 : 12, w: 800, halo: false, fg: P.soft });
        var n = pr.length, segW = (x1 - x0) / n, top = Math.max.apply(null, pr.map(function(p){ return p.o2; })) || 1;
        c.lineWidth = nar ? 2.2 : 2.8; c.strokeStyle = P.trace; c.beginPath(); c.moveTo(x0, y0);
        var yy = y0;
        pr.forEach(function(p, i2){ var drop = (p.o2 / top) * (y1 - y0) * 0.9 / n; yy = Math.min(y1 - 2, yy + drop); c.lineTo(x0 + segW * (i2 + 1), yy); });
        c.stroke();
        pr.forEach(function(p, i2){
          var mx = x0 + segW * i2;
          c.setLineDash([4, 4]); c.lineWidth = 1.3; c.strokeStyle = P.soft; c.beginPath(); c.moveTo(mx, y0 - 4); c.lineTo(mx, y1); c.stroke(); c.setLineDash([]);
          txt(c, mx + segW / 2, y0 - (nar ? 7 : 8), p.letter, { s: nar ? 12.5 : 14, w: 900, fg: P.lab });
        });
        return;
      }
      // the live trace: O2 left against time, the last WIN seconds. The axis follows the stretch on screen (never the whole
      // chamber), so a slow stretch and a fast one differ as plainly as they do on a real oxygen trace; both ends are numbered.
      var t1 = Math.max(S.t, WIN * 0.35), t0 = Math.max(0, t1 - WIN), xt = function(t){ return mix(x0, x1, clamp((t - t0) / (t1 - t0), 0, 1)); };
      winRange(t0);
      var yv = function(v){ return mix(y1, y0, clamp((v - trBot) / Math.max(1, trTop - trBot), 0, 1)); };
      txt(c, x0 - 4, y0, String(Math.round(trTop)), { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.soft });
      txt(c, x0 - 4, y1 - 2, String(Math.round(trBot)), { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.soft });
      txt(c, x0 + (nar ? 2 : 4), G.trT + (nar ? 11 : 13), 'nmol O₂ left', { al: 'left', s: nar ? 10.5 : 12, w: 800, halo: false, fg: P.soft });
      c.lineWidth = nar ? 2.2 : 2.8; c.strokeStyle = P.trace; c.lineJoin = 'round'; c.beginPath();
      var started = false;
      S.hist.forEach(function(p){ if(p.t < t0 - 1) return; var px = xt(p.t), py = yv(p.o2); if(!started){ c.moveTo(px, py); started = true; } else c.lineTo(px, py); });
      if(started){ c.lineTo(xt(S.t), yv(S.o2Left)); c.stroke(); }
      // the additions, as dashed marks with their names; a name that would land on the one before it drops a row
      var lastX = -999, row = 0, fsM = nar ? 10.5 : 12.5;
      c.font = '800 ' + fsM + 'px ' + font;
      S.marks.forEach(function(m){
        if(m.t < t0) return; var mx = xt(m.t), w = c.measureText(m.name).width;
        c.setLineDash([4, 4]); c.lineWidth = 1.3; c.strokeStyle = P.soft; c.beginPath(); c.moveTo(mx, y0 - 4); c.lineTo(mx, y1); c.stroke(); c.setLineDash([]);
        row = mx < lastX + 6 ? (row + 1) % 2 : 0; lastX = mx + w;
        var tx = mx + 2 > x1 - w ? mx - 3 : mx + 2;
        txt(c, tx, y0 - (nar ? 6 : 7) + row * (nar ? 12 : 14), m.name, { al: mx + 2 > x1 - w ? 'right' : 'left', s: fsM, w: 800, fg: P.lab });
        c.font = '800 ' + fsM + 'px ' + font;
      });
      // the rate now, where the line is
      var rx = xt(S.t), ry = yv(S.o2Left);
      ball(c, rx, ry, nar ? 3.6 : 4.4, '#fff', P.trace, P.trace, 1.2);
      var lab = S.dead ? 'O₂ used up' : X.fmt(shownO2) + ' nmol O₂/min', right = rx > x0 + (x1 - x0) * 0.45;
      txt(c, right ? rx - 6 : rx + 7, clamp(ry + (nar ? 13 : 15), y0 + 8, y1 - (right ? (nar ? 13 : 16) : 6)), lab, { al: right ? 'right' : 'left', s: nar ? 11 : 13, w: 900, fg: S.dead ? P.block : P.trace });
    }

    /* ---- the words under the picture */
    function words(){
      var q = S.q;
      if(!q) cause.set(X.chain(S.st));
      var parts = [];
      parts.push(S.st.fuel === 'nadh' ? 'NADH in the matrix' : 'succinate');
      X.added(S.st).forEach(function(a){ parts.push(a.name + ' added'); });
      if(S.adpLeft > 0) parts.push('ADP present');
      cv.setAttribute('aria-label', 'A cut through the inner mitochondrial membrane: the space between the membranes above, the matrix below. ' +
        parts.join(', ') + '. ' + (Q.stop ? 'The chain is blocked at Complex ' + Q.stop.at + ', so no O₂ is used.' : Q.hPerPair + ' protons leave the matrix for each electron pair. O₂ use ' + X.fmt(Q.o2) + ' nmol per minute, proton-motive force ' + Math.round(Q.dp) + ' millivolts, ATP ' + (Q.atp > 0 ? X.fmt(Q.atp) + ' nmol per minute' : 'none') + '.'));
      if(!q) say(cause.text());
      refLater();
    }

    /* ---- the one cue, the tour and "?" */
    function cueAt(){
      var b = chips.adp.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1;
      return [(b.left + b.width / 2 - z.left) / k, (b.top - z.top) / k - 4];
    }
    var cue = K.cue(layer, { key: 'bch-et-adp', text: 'Add ADP', side: 'above', at: cueAt });
    var tour = K.tour({ key: 'bch-et', label: 'Show me how', steps: [
      { id: 'adp', text: 'Add ADP. Protons run back through ATP synthase, ATP appears, and the line falls faster.', target: function(){ return chips.adp; } },
      { id: 'add', text: 'Now add oligomycin. It shuts the synthase only, and the whole chain slows down.', target: function(){ return chips.oligomycin; } },
      { id: 'dnp', text: 'Add DNP. It lets protons back in on their own, so the chain races with no ATP made.', target: function(){ return chips.dnp; } }
    ], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ reset(); } tour.start(true); }

    var ref = el('div', 'et-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 220); }
    function refHtml(){
      var rows = [], st = S.st;
      [['nadh', 'NADH (Complex I)'], ['succinate', 'Succinate (Complex II)']].forEach(function(f){
        var a = X.fresh(f[0]), b = X.fresh(f[0]); b.adp = true;
        rows.push([f[1], X.FUEL[f[0]].h + ' H⁺', X.fmt(X.steady(a).o2) + ' nmol/min', X.fmt(X.steady(b).o2) + ' nmol/min', X.FUEL[f[0]].po + ' ATP']);
      });
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        '<h3 class="ls-title-l">This chamber now</h3>' + T.dataTable(['Reading', 'Value'], [
          ['Fuel', st.fuel === 'nadh' ? 'NADH, in at Complex I' : 'Succinate, in at Complex II'],
          ['Added', X.added(st).map(function(a){ return a.name; }).join(', ') || 'nothing'],
          ['O₂ use', Q.o2 > 0 ? X.fmt(Q.o2) + ' nmol/min' : 'none'],
          ['Proton-motive force', Math.round(Q.dp) + ' mV (' + Math.round(Q.dp * 0.8) + ' mV charge + ' + (Q.dp * 0.2 / 59).toFixed(2) + ' pH units)'],
          ['ATP made', Q.atp > 0 ? X.fmt(Q.atp) + ' nmol/min' : 'none'],
          ['H⁺ out per electron pair', String(Q.hPerPair)]
        ], 'Rates are per mg of mitochondrial protein') +
        '<h3 class="ls-title-l">The ratios this tool uses</h3>' + T.dataTable(['Fuel', 'H⁺ out per pair', 'Without ADP', 'With ADP', 'Worth'], rows, 'Complex I moves 4 H⁺, Complex II none, Complex III 4 and Complex IV 2, for each pair. Each ATP costs about 4 H⁺ coming back: 3 through the synthase and 1 for transport.') +
        '<h3 class="ls-title-l">What each addition does</h3>' + T.dataTable(['Addition', 'Where it acts', 'What happens'], [
          ['ADP', 'ATP synthase', 'Protons run back through the synthase: O₂ use speeds up and ATP is made, until the ADP is used up'],
          ['Rotenone', 'Complex I', 'NADH electrons stop; succinate still gets in at Complex II'],
          ['Antimycin A', 'Complex III', 'Electrons stop before cytochrome c; nothing gets past'],
          ['Cyanide', 'Complex IV', 'Electrons cannot reach O₂; every carrier fills up'],
          ['Oligomycin', 'ATP synthase', 'The proton path through the synthase is shut: the force stays high and the chain is held back'],
          ['DNP', 'The membrane', 'Protons come back without the synthase: O₂ use is fastest, no ATP, the energy becomes heat']
        ], 'Uncouplers and poisons here are chemistry on isolated mitochondria, not anything to take') +
        '<h3 class="ls-title-l">Reading the picture</h3><p>One blue dot is a pair of electrons; one red dot is a proton. How many protons float in each fluid follows the force, and the flows are drawn faster or slower with the rate, but not to scale. Q is coloured by how full of electrons it is, and so is cytochrome c: at a block, everything before it fills and everything after it empties.</p>' +
        '<p>The line at the foot is the O₂ left in the chamber, as an oxygen electrode would record it. Its <b>slope</b> is the rate; its height is only how much O₂ is left.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The chamber is modelled with one equation: protons pumped out equal protons coming back, through ATP synthase, a basal leak and any uncoupler. The pumping and the return both change with the force, and the force settles where they match. The numbers are set so that the chamber behaves as the chapter says: about 210 mV without ADP (0.17 V of charge and 0.7 of a pH unit), a respiratory control ratio near 6, and the fastest rate of all with an uncoupler.</p>' +
        '<p>Left out: the Q cycle inside Complex III step by step, the carriers inside each complex, superoxide, the pyruvate and phosphate carriers, and any change in the fuel left. ATP synthase here is shut or open, with no slip. The in-between carrier colours are illustrative; only the full-and-empty pattern at a block is exact.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'et-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null };
      S.q = Z.cur; openQ();
    }
    function setStateFor(p){
      if(p.type === 'make'){ S.st = X.fresh('nadh'); S.t = 0; S.o2Left = O2_FULL; S.adpLeft = 0; S.hist = []; S.marks = []; S.dead = false; }
      else if(p.type === 'trace'){ S.st = X.fresh(p.fuel || 'nadh'); S.dead = false; S.adpLeft = 0; S.hist = []; S.marks = []; S.o2Left = O2_FULL; S.t = 0; }
      else if(p.state){ S.st = X.clone(p.state); S.dead = false; S.adpLeft = p.state.adp ? ADP_DOSE : 0; S.o2Left = O2_FULL * 0.7; S.t = 0; S.hist = []; S.marks = []; }
      else { S.st = X.fresh(p.fuel || 'nadh'); S.dead = false; S.adpLeft = 0; S.hist = []; S.marks = []; }
      A.e = []; A.h = []; A.atp = []; A.w = [];
      changed(true); snapAnim(); G = null; layout(true);
    }
    function openQ(){
      var q = S.q, p = q.p;
      s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      setStateFor(p);
      var form = el('form', 'et-form'), msg = el('div', 'et-msg'), sol = el('ol', 'et-sol'), act = el('div', 'et-act'), ops = [], inp = null, num = null, table = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clearNo = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.rows) table = el('div', 'et-rows', T.dataTable(['Reading', 'Value'], p.rows, 'Readings from this chamber. How reduced a carrier is, is illustrative except for the full-and-empty pattern at a block.'));
      if(p.key !== undefined && !p.options){
        num = el('label', 'et-num', '<span class="et-lab">' + (p.ask === 'rcr' ? 'Respiratory control ratio' : p.ask === 'rate' ? 'Rate' : p.ask === 'hpair' ? 'Protons per pair' : 'Answer') + '</span><span class="et-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.ask === 'rate' ? 'nmol O₂/min' : p.ask === 'hpair' ? 'H⁺' : p.ask === 'rcr' || p.ask === 'ring' ? '' : 'ATP') + '</span></span>');
        inp = num.querySelector('input'); form.appendChild(num);
      }
      if(p.options){
        var fs = el('fieldset', 'et-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers'));
        p.options.forEach(function(o){ var l = el('label', 'et-op', '<input type="radio" name="et-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); });
        form.appendChild(fs);
      }
      form.addEventListener('input', clearNo); form.addEventListener('change', clearNo);
      var chk = el('button', 'tk2-btn tk2-btn-pri et-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){
        var on = narrow() && q.done, h = on ? below : card;
        var l = (on ? [msg, table, form, sol, act] : [table, form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return x && !x._gone; });
        if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); });
      };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(p.ask === 'make') return S.st; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return;
        var v = X.check(p, answer());
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt();
        msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.join('</li><li>') + '</li></ul>' : v.why[0]) + '</div>';
        if(num) num.classList.add('is-no');
        ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.key < 10 ? 1 : 0); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ansT = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : p.ask === 'make' ? 'the chamber is set as the question asked' : X.num(p.key, p.key < 10 ? 1 : 0) + (p.ask === 'rate' ? ' nmol O₂/min' : p.ask === 'hpair' ? ' H⁺' : p.ask === 'rcr' || p.ask === 'ring' ? '' : ' ATP');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ansT + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        // the picture now plays the answer
        if(p.type === 'predict'){ S.st = X.clone(p.after); S.adpLeft = S.st.adp ? ADP_DOSE : 0; changed(); }
        else if(p.type === 'poison'){ changed(); }
        else if(p.type === 'sides'){ changed(); }
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.state || p.type === 'make') act.appendChild(btn('Open this chamber in Explore', 'et-quiet', function(){ var keep = p.type === 'predict' ? p.after : S.st; go('explore', true); S.st = X.clone(keep); S.adpLeft = S.st.adp ? ADP_DOSE : 0; reset0(keep); }));
        if(Z.n > 1) act.appendChild(el('p', 'et-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        syncChips(); q.place(); G = null; layout(true); seeTop();
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e2){}
      }
      changed(true); G = null; layout(true); run();
    }
    function reset0(keep){ S.t = 0; S.o2Left = O2_FULL; S.hist = []; S.marks = []; S.dead = false; S.st = X.clone(keep); S.adpLeft = S.st.adp ? ADP_DOSE : 0; changed(); }
    function focusTask(){
      var t = s.root.querySelector('.ls-task-t');
      if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz);
      [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; reset(); cue.show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'et-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed questions' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); reset(); refHtml();

    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null };
      go('quiz', false);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();

    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__et = { S: S, A: A, Q: function(){ return Q; }, G: function(){ return G; }, add: addIt, reset: reset, mode: function(m){ go(m, true); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, q: function(){ return S.q; }, step: function(dt){ stepChamber(dt); stepAnim(dt); paint(); } };
  });
})();
