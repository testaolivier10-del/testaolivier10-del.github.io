/* Fuel Map Lab (biochemistry/tools/fuel-map-lab.html): docs/tools-v2-fuel-map-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: insulin, glucagon and what the body is doing decide which pathways run, and the
   organs trade fuels through the blood.

   One picture: a body cut open, with the liver, the brain, muscle, fat (and the kidney, once it is making glucose) around
   one loop of blood. Fuels travel along the loop as drawn molecules: glucose blue, fatty acids gold, ketone bodies orange,
   lactate green, amino acids purple. The main control is the time bar: how long since the last meal, from the meal itself
   to forty days. The six state chips jump to a state; the quiet switches take one hormone or one enzyme away.

   S.st is the body (time, what it is doing, what is switched off); Q is the model's solved state for it; A is what is
   drawn now. Every number on the screen comes from Q, so the picture, the labels and the cause line cannot disagree.
   Model: BchMath.fuelMapLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.fuelMapLab;
  if(!T || !X) return;
  var esc = T.esc, SLUG = 'fuel-map-lab', STATES = X.STATES, SWITCH = X.SWITCH;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, everywhere: glucose blue, fatty acids gold, ketone bodies orange, lactate green,
     amino acids purple, insulin blue, glucagon red. */
  var FUEL = {
    glucose: { name: 'Glucose', c: ['#BFDCF5', '#2176B8', '#124C78'] },
    'fatty acid': { name: 'Fatty acids', c: ['#F6E0A8', '#C9971F', '#7D5B0C'] },
    ketone: { name: 'Ketone bodies', c: ['#F8CFA6', '#D4701C', '#86420B'] },
    lactate: { name: 'Lactate', c: ['#BFE4C9', '#3C8D57', '#1E5733'] },
    'amino acid': { name: 'Amino acids', c: ['#DCCAEC', '#7B4FA8', '#4A2A6B'] },
    fat: { name: 'Fat (VLDL)', c: ['#F6E0A8', '#B98A28', '#6E5110'] }
  };
  var C = {
    light: { bg0: '#EFF3F6', bg1: '#DCE6EC', skin: '#F2CDAE', skin2: '#DDAE88', edge: '#B98463', lab: '#17242F', soft: '#4C5F6E',
      halo: 'rgba(255,255,255,.92)', panel: '#FFFFFF', pS: '#59697A', liver: ['#A3553F', '#7A3626'], brain: ['#EFC0C6', '#C47F8D'],
      muscle: ['#D4706A', '#9E3F3C'], fat: ['#F7DB93', '#D4AF4A'], kidney: ['#B96A5A', '#8A4435'], gut: ['#E6A98E', '#C07A5D'],
      vessel: '#C94B49', vein: '#5D7FA8', ins: '#2176B8', glg: '#C0392B', gluc: '#2176B8', keto: '#D4701C' },
    dark: { bg0: '#1C2A33', bg1: '#13202A', skin: '#8E6448', skin2: '#6E4A33', edge: '#4E3423', lab: '#F3F7F9', soft: '#A9BBC7',
      halo: 'rgba(10,18,24,.86)', panel: '#17242D', pS: '#8CA0AE', liver: ['#9A4D3A', '#5F2A1D'], brain: ['#D5A2AB', '#925F6B'],
      muscle: ['#BE5F5A', '#7E302E'], fat: ['#DFC173', '#A9873A'], kidney: ['#A55B4C', '#6B3328'], gut: ['#C98B70', '#96583F'],
      vessel: '#D96360', vein: '#7B9BC4', ins: '#6FB4EC', glg: '#F0796B', gluc: '#6FB4EC', keto: '#F09A50' }
  }, P;

  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, a, b, st, lw){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15); g.addColorStop(0, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); if(st){ c.lineWidth = lw || Math.max(1, r * 0.22); c.strokeStyle = st; c.stroke(); } }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;

    var S = { mode: 'explore', q: null, st: X.fresh() };
    var Q = X.at(S.st), G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, raf = 0, last = 0, seen = true;
    var shown = { bg: Q.bg, ffa: Q.ffa, bhb: Q.bhb, gly: Q.liverGly, kb: Q.kb, ins: Q.ins, glg: Q.glg };

    /* ================================================================ the time scale of the bar
       The first day matters most, so the first half of the bar is the first 24 hours and the second half runs on to 40
       days. A real range input underneath, so keys and screen readers work. */
    var STEPS = 120;
    function tOf(i){ i = clamp(i, 0, STEPS); return i <= STEPS / 2 ? 24 * (i / (STEPS / 2)) : 24 * Math.pow(X.T_MAX / 24, (i - STEPS / 2) / (STEPS / 2)); }
    function iOf(t){ t = clamp(t, 0, X.T_MAX); return t <= 24 ? Math.round(t / 24 * (STEPS / 2)) : Math.round(STEPS / 2 + Math.log(t / 24) / Math.log(X.T_MAX / 24) * (STEPS / 2)); }

    /* ================================================================ the stage */
    var stage = el('div', 'fm-stage');
    var head = K.head({ purpose: 'See which organs give out fuel and which take it in', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'fm-scene', '<svg class="fm-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fm-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What is happening' }), why = el('div', 'fm-why'); why.appendChild(cause.el);
    var below = el('div', 'fm-below'); below.hidden = true;
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');

    /* ---- the time bar: the main control */
    var bar = K.progress({ label: 'Time since the last meal', min: 0, max: STEPS, step: 1, value: iOf(S.st.t),
      valuetext: function(v){ return X.timeWords(tOf(v)); },
      onInput: function(v){ if(S.st.work !== 'rest'){ S.st.work = 'rest'; } S.st.t = tOf(v); firstUse(); changed(); tour.did('time'); },
      onStart: function(){ firstUse(); } });
    bar.el.classList.add('fm-bar');
    bar.marks(STATES.filter(function(x){ return x.work === 'rest'; }).map(function(x){ return iOf(x.t); }));

    var afterBar = el('div', 'fm-after'), side = el('div', 'fm-side');
    [head.el, scene, side, bar.el, afterBar, below, why, live].forEach(function(x){ stage.appendChild(x); });
    /* A phone held sideways has no room to stack the picture and its controls: the controls move into a column beside
       the picture, so the time bar, the switches and the cause line are all on the first screen (review, must fix 1). */
    function landscape(){ try{ return matchMedia('(max-width:999.98px) and (max-height:560px) and (orientation:landscape)').matches; }catch(e){ return false; } }
    function placeSide(){
      var land = landscape();
      if(stage.classList.contains('is-land') === land) return false;
      stage.classList.toggle('is-land', land);
      // the cause line is a chain of pills and needs the width, so it stays under the picture, not in the column
      if(land){ [bar.el, afterBar].forEach(function(x){ side.appendChild(x); }); }
      else [bar.el, afterBar].forEach(function(x){ stage.insertBefore(x, below); });
      return true;
    }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- the state chips, on the picture */
    var chipBar = el('div', 'fm-chips'); chipBar.setAttribute('role', 'group'); chipBar.setAttribute('aria-label', 'Jump to a state');
    layer.el.appendChild(chipBar);
    var chips = {};
    STATES.forEach(function(x){
      var b = el('button', 'fm-chip', '<span class="fm-l">' + esc(x.label) + '</span><span class="fm-s">' + esc(x.short) + '</span>'); b.type = 'button'; b.dataset.id = x.id;
      b.addEventListener('click', function(){ setState(x.id); });
      chips[x.id] = b; chipBar.appendChild(b);
    });
    function setState(id){
      var x = X.ST[id]; S.st.t = x.t; S.st.work = x.work;
      bar.value(iOf(x.t)); firstUse(); changed(); tour.did(id === 'sprint' ? 'sprint' : 'state');
      T.event('biochemistry-tool-set', { tool: SLUG, what: id });
    }

    /* ---- the quiet switch row, under the time bar */
    var swRow = el('div', 'fm-sw'), swChips = {};
    swRow.appendChild(el('span', 'fm-swlab', 'Switch off'));
    var swList = el('div', 'fm-swlist'); swList.setAttribute('role', 'group'); swList.setAttribute('aria-label', 'Switch a hormone or an enzyme off');
    swRow.appendChild(swList);
    SWITCH.forEach(function(x){
      var b = el('button', 'fm-schip is-' + x.kind, '<span>' + esc(x.short) + '</span>'); b.type = 'button'; b.dataset.id = x.id;
      b.title = x.name + ' acts on ' + x.acts;
      b.addEventListener('click', function(){ toggleSwitch(x.id); });
      swChips[x.id] = b; swList.appendChild(b);
    });
    var bReset = el('button', 'fm-b', K.icon('again') + '<span>Healthy body</span>'); bReset.type = 'button';
    bReset.addEventListener('click', function(){ reset(); focusAfter(bReset); });
    swRow.appendChild(bReset);
    afterBar.appendChild(swRow);
    function toggleSwitch(id){
      if(S.q && !(S.q.p.ask === 'make' && !S.q.done)) return;
      S.st.off[id] = !S.st.off[id];
      firstUse(); changed(); tour.did(id === 'hmg' ? 'hmg' : 'switch');
      T.event('biochemistry-tool-set', { tool: SLUG, what: id });
    }
    function focusAfter(b){ try{ b.focus({ preventScroll: true }); }catch(e){} }
    function reset(){ S.st = X.fresh(); bar.value(iOf(S.st.t)); changed(); }
    function firstUse(){ cue.hide(true); }
    function syncChips(){
      var qq = S.q, liveNow = !qq || (qq.p.ask === 'make' && !qq.done);
      chipBar.hidden = !liveNow; swRow.hidden = !liveNow; bar.el.hidden = !liveNow;
      STATES.forEach(function(x){
        var on = Math.abs(S.st.t - x.t) < 0.6 && S.st.work === x.work;
        chips[x.id].setAttribute('aria-pressed', String(on));
        chips[x.id].classList.toggle('is-on', on);
      });
      SWITCH.forEach(function(x){
        var b = swChips[x.id], on = !!S.st.off[x.id];
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
      });
      bReset.hidden = !X.anyOff(S.st).length && S.st.work === 'rest' && Math.abs(S.st.t - 12) < 0.6;
    }

    /* ================================================================ layout */
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600;
      if(landscape()){ // a phone on its side: the picture and its controls are side by side, both on the first screen
        var topL = scene.getBoundingClientRect().top + (window.scrollY || 0);
        scene.style.height = clamp(Math.round(vh - Math.min(topL, vh * 0.5) - 74), 172, 320) + 'px'; return;   // room for the cause line under it
      }
      if(S.q){ scene.style.height = (ph ? 430 : 480) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0);
      scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.3) - (ph ? 240 : 206)), ph ? 344 : 440, ph ? 560 : 720) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      if(placeSide()) force = true;
      fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 150) return;                                 // a phone on its side leaves the picture about 170 px
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif';
      dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 640, short = H < 400, g = { W: W, H: H, nar: nar, short: short };
      // the state chips sit at the top of the picture: the room they really take, measured
      g.top = S.q ? 6 : clamp((chipBar.offsetHeight || 40) + 12, 44, 120);
      g.x0 = 8; g.x1 = W - 8; g.y0 = g.top + 2; g.y1 = H - 6;
      // the blood runs across the picture when there is room, and down it when the stage is tall
      g.flat = (g.x1 - g.x0) / Math.max(1, g.y1 - g.y0) > 1.25;
      var along = g.flat ? g.x1 - g.x0 : g.y1 - g.y0, across = g.flat ? g.y1 - g.y0 : g.x1 - g.x0, n = shownOrgans().length;
      g.vt = clamp(across * 0.17, 24, 54);                             // how thick the vessel is drawn
      g.r = clamp(Math.min(along / (n * 2.5), across * 0.215), 17, 62); // half an organ
      if(g.flat){                                                      // an organ, its store and its words all have to fit above the blood
        var stackH = clamp(g.r * 0.27, 10.5, 15.5) * 3 + 14;
        g.r = clamp(Math.min(g.r, (across / 2 - g.vt / 2 - stackH) / 2), 16, 62);
        if(g.r < 24) g.r = clamp(Math.min(along / (n * 2.5), (across / 2 - g.vt / 2 - 26) / 2), 14, 62);
      }
      g.mid = g.flat ? (g.y0 + g.y1) / 2 : (g.x0 + g.x1) / 2;          // where the vessel runs
      g.a1 = (g.flat ? g.x1 : g.y1) - g.r * 0.9;
      // the blood's own card (what is dissolved in it, and the two hormones) sits at the start of the vessel
      if(g.flat){ g.cw = clamp(W * 0.2, 146, 212); g.ch = clamp(g.y1 - g.y0, 118, 176); g.cx2 = g.x0; g.cy2 = (g.y0 + g.y1) / 2 - g.ch / 2; g.a0 = g.x0 + g.cw + 12 + g.r * 0.9; }
      else { g.cw = g.x1 - g.x0; g.ch = clamp(across * 0.2, 74, 104); g.cx2 = g.x0; g.cy2 = g.y0; g.a0 = g.y0 + g.ch + 10 + g.r * 0.9; }
      if(g.flat) g.mid = (g.y0 + g.y1) / 2; else g.mid = (g.x0 + g.x1) / 2;
      g.dot = clamp(g.r * 0.23, 3.8, 9);                                // a drawn molecule
      g.s1 = clamp(g.r * 0.27, 10.5, 15.5); g.s2 = g.s1 - 1.6;         // the two text sizes
      G = g; bg = null; SPR = {}; place(); paint();
    }
    function place(){ if(cue.active()) cue.place(); }

    /* ================================================================ the picture
       One vessel runs across the picture (or down it on a tall screen) and every organ sits beside it, drawn as itself,
       with a short branch into the blood. Fuels travel along the branches as drawn molecules. The vessel itself carries
       what is dissolved in the blood, on pills along its length. Nothing is stacked in a corner and no band is empty. */
    var ORDER = ['gut', 'liver', 'brain', 'muscle', 'fat', 'kidney'];
    var ORG = {
      gut: { side: -1, label: 'Gut' }, liver: { side: 1, label: 'Liver' }, brain: { side: -1, label: 'Brain' },
      muscle: { side: 1, label: 'Muscle' }, fat: { side: -1, label: 'Fat' }, kidney: { side: 1, label: 'Kidney' }
    };
    function shownOrgans(){
      var q = G ? Q : X.at(S.st);
      return ORDER.filter(function(id){
        if(id === 'gut') return q.fed;                                 // the meal arrives whatever the hormones do
        if(id === 'kidney') return q.gngKidney > 0.35;
        return true;
      });
    }
    // where an organ sits: a point along the vessel, and its own middle out to one side
    function slot(id){
      var list = shownOrgans(), i = list.indexOf(id), n = list.length;
      if(i < 0) return null;
      var f = n < 2 ? 0.5 : 0.08 + (i / (n - 1)) * 0.84;
      return G.a0 + (G.a1 - G.a0) * f;
    }
    function vesselPt(a){ return G.flat ? [a, G.mid] : [G.mid, a]; }
    function orgPt(id){
      var a = slot(id), side = ORG[id].side, d = G.vt / 2 + G.r * 1.1;
      return G.flat ? [a, G.mid + side * d] : [G.mid + side * d, a];
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g2;
      v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g2 = c.createLinearGradient(0, 0, G.flat ? 0 : W, G.flat ? H : 0); g2.addColorStop(0, P.bg0); g2.addColorStop(1, P.bg1);
      c.fillStyle = g2; c.fillRect(0, 0, W, H);
      return v;
    }

    /* ---- the vessel the fuels travel in */
    function vesselBox(){
      var t = G.vt / 2;
      return G.flat ? [G.x0, G.mid - t, G.x1 - G.x0, G.vt] : [G.mid - t, G.y0, G.vt, G.y1 - G.y0];
    }
    function drawVessel(c){
      var b = vesselBox(), g2;
      c.save();
      rr(c, b[0], b[1], b[2], b[3], G.vt / 2); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 8; c.shadowOffsetY = 2;
      g2 = G.flat ? c.createLinearGradient(0, b[1], 0, b[1] + b[3]) : c.createLinearGradient(b[0], 0, b[0] + b[2], 0);
      g2.addColorStop(0, dark() ? '#8E3331' : '#E27C78'); g2.addColorStop(0.45, P.vessel); g2.addColorStop(1, dark() ? '#6E2523' : '#A83C39');
      c.fillStyle = g2; c.fill(); c.restore();
      rr(c, b[0], b[1], b[2], b[3], G.vt / 2); c.lineWidth = 1.6; c.strokeStyle = dark() ? '#5A1E1C' : '#8A2B29'; c.stroke();
    }
    // the blood itself keeps moving, whatever the setting
    function bloodCells(c){
      var b = vesselBox(), len = G.flat ? b[2] : b[3], n = Math.max(6, Math.round(len / 54)), i, r = Math.max(2.4, G.vt * 0.17);
      c.save(); rr(c, b[0], b[1], b[2], b[3], G.vt / 2); c.clip();
      for(i = 0; i < n; i++){
        var f = ((i / n + A.now * 0.035) % 1), a = (G.flat ? b[0] : b[1]) + f * len, off = ((i % 3) - 1) * G.vt * 0.22;
        var x = G.flat ? a : G.mid + off, y = G.flat ? G.mid + off : a;
        ball(c, x, y, r, '#FFC9C3', dark() ? '#A33A37' : '#B8514D', null);
      }
      c.restore();
    }
    function branches(c){
      c.save(); c.lineWidth = Math.max(3, G.vt * 0.3); c.strokeStyle = P.vessel; c.lineCap = 'round';
      shownOrgans().forEach(function(id){
        var p = orgPt(id), a = slot(id), v = vesselPt(a);
        c.beginPath(); c.moveTo(v[0], v[1]); c.lineTo(p[0], p[1]); c.stroke();
      });
      c.restore();
    }

    /* ---- the organs, each drawn as itself */
    function organ(c, id, on){
      var p = orgPt(id), r = G.r;
      c.save(); c.globalAlpha = on === false ? 0.45 : 1;
      if(id === 'brain') brainArt(c, p[0], p[1], r);
      else if(id === 'liver') liverArt(c, p[0], p[1], r);
      else if(id === 'kidney') kidneyArt(c, p[0], p[1], r * 0.66);
      else if(id === 'gut') gutArt(c, p[0], p[1], r * 0.9);
      else if(id === 'fat') fatArt(c, p[0], p[1], r * 0.9);
      else if(id === 'muscle') muscleArt(c, p[0], p[1], r);
      c.restore();
    }
    function lobe(c, x, y, r, col){ var g2 = c.createLinearGradient(x - r, y - r, x + r, y + r); g2.addColorStop(0, col[0]); g2.addColorStop(1, col[1]); c.fillStyle = g2; }
    function shadow(c, r){ c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = r * 0.3; c.shadowOffsetY = r * 0.08; }
    function brainArt(c, x, y, r){
      lobe(c, x, y, r, P.brain);
      c.beginPath(); c.ellipse(x, y, r, r * 0.84, 0, 0, 7); shadow(c, r); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = Math.max(1, r * 0.07); c.strokeStyle = P.brain[1]; c.stroke();
      c.save(); c.beginPath(); c.ellipse(x, y, r - 1, r * 0.84 - 1, 0, 0, 7); c.clip();
      c.lineWidth = Math.max(1.2, r * 0.1); c.strokeStyle = P.brain[1]; c.globalAlpha = 0.8; c.lineCap = 'round';
      for(var i = -3; i <= 3; i++){ var yy = y + i * r * 0.25; c.beginPath(); c.moveTo(x - r, yy); for(var j = 0; j <= 6; j++) c.quadraticCurveTo(x - r + (j + 0.5) * r / 3, yy + (j % 2 ? r * 0.11 : -r * 0.11), x - r + (j + 1) * r / 3, yy); c.stroke(); }
      c.restore();
    }
    function liverArt(c, x, y, r){
      lobe(c, x, y, r, P.liver);
      c.beginPath();
      c.moveTo(x - r, y - r * 0.4); c.bezierCurveTo(x - r * 0.2, y - r * 0.92, x + r * 0.9, y - r * 0.72, x + r, y - r * 0.16);
      c.bezierCurveTo(x + r * 1.04, y + r * 0.45, x + r * 0.3, y + r * 0.86, x - r * 0.3, y + r * 0.64);
      c.bezierCurveTo(x - r * 0.82, y + r * 0.48, x - r * 1.06, y + r * 0.1, x - r, y - r * 0.4);
      c.closePath(); shadow(c, r); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = Math.max(1, r * 0.06); c.strokeStyle = P.liver[1]; c.stroke();
      c.globalAlpha = 0.5; c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); c.moveTo(x + r * 0.2, y - r * 0.78); c.lineTo(x + r * 0.08, y + r * 0.72); c.stroke(); c.globalAlpha = 1;
    }
    function kidneyArt(c, x, y, r){
      lobe(c, x, y, r, P.kidney);
      c.beginPath();
      c.moveTo(x + r * 0.2, y - r); c.bezierCurveTo(x + r * 1.15, y - r * 0.8, x + r * 1.15, y + r * 0.8, x + r * 0.2, y + r);
      c.bezierCurveTo(x - r * 0.7, y + r * 0.95, x - r * 0.78, y + r * 0.25, x - r * 0.26, y);
      c.bezierCurveTo(x - r * 0.78, y - r * 0.25, x - r * 0.7, y - r * 0.95, x + r * 0.2, y - r);
      c.closePath(); shadow(c, r); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = Math.max(1, r * 0.1); c.strokeStyle = P.kidney[1]; c.stroke();
    }
    function gutArt(c, x, y, r){
      lobe(c, x, y, r, P.gut);
      c.beginPath(); c.ellipse(x - r * 0.12, y - r * 0.6, r * 0.62, r * 0.44, -0.4, 0, 7); shadow(c, r); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = Math.max(1, r * 0.08); c.strokeStyle = P.gut[1]; c.stroke();
      c.lineWidth = Math.max(2.4, r * 0.3); c.strokeStyle = P.gut[1]; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.12);
      for(var i = 0; i < 3; i++){ var yy = y + r * (0.06 + i * 0.3); c.bezierCurveTo(x - r, yy + r * 0.2, x + r, yy + r * 0.2, x + r * 0.6, yy + r * 0.28); c.bezierCurveTo(x + r * 0.2, yy + r * 0.4, x - r * 0.2, yy + r * 0.4, x - r * 0.62, yy + r * 0.3); }
      c.stroke(); c.lineWidth = Math.max(1.2, r * 0.16); c.strokeStyle = P.gut[0]; c.stroke();
    }
    function fatArt(c, x, y, r){
      var n = 5, i;                                                    // fat cells, each nearly all one drop
      for(i = 0; i < n; i++){
        var ang = i / n * Math.PI * 2 + 0.3, dx = Math.cos(ang) * r * 0.52, dy = Math.sin(ang) * r * 0.48;
        ball(c, x + dx, y + dy, r * 0.46, P.fat[0], P.fat[1], P.fat[1], Math.max(1, r * 0.045));
        c.globalAlpha = 0.35; ball(c, x + dx - r * 0.13, y + dy - r * 0.14, r * 0.15, '#FFFFFF', P.fat[0], null); c.globalAlpha = 1;
      }
      ball(c, x, y, r * 0.48, P.fat[0], P.fat[1], P.fat[1], Math.max(1, r * 0.045));
      c.globalAlpha = 0.35; ball(c, x - r * 0.13, y - r * 0.14, r * 0.16, '#FFFFFF', P.fat[0], null); c.globalAlpha = 1;
    }
    function muscleArt(c, x, y, r){
      lobe(c, x, y, r, P.muscle);
      c.save(); c.translate(x, y); c.rotate(G.flat ? -0.3 : 1.2);
      c.beginPath(); c.ellipse(0, 0, r * 1.04, r * 0.58, 0, 0, 7); shadow(c, r); c.fill(); c.shadowColor = 'transparent';
      c.lineWidth = Math.max(1, r * 0.06); c.strokeStyle = P.muscle[1]; c.stroke();
      c.beginPath(); c.ellipse(0, 0, r * 1.04 - 1, r * 0.58 - 1, 0, 0, 7); c.clip();
      c.globalAlpha = 0.45; c.lineWidth = Math.max(1, r * 0.05); c.strokeStyle = P.muscle[1];
      for(var i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(-r * 1.2, i * r * 0.125); c.lineTo(r * 1.2, i * r * 0.125); c.stroke(); }
      c.restore();
    }

    /* ---- what moves: a molecule along the branch between an organ and the blood */
    function flowPath(f){
      var id = f.org === 'blood' ? 'muscle' : f.org;
      if(!ORG[id] || shownOrgans().indexOf(id) < 0) id = 'liver';
      var p = orgPt(id), a = slot(id), v = vesselPt(a);
      if(f.org === 'blood'){ var d = G.vt * 0.9; return G.flat ? [[v[0] - d, G.mid], [v[0] + d, G.mid]] : [[G.mid, v[1] - d], [G.mid, v[1] + d]]; }
      return f.dir === 'out' ? [[p[0], p[1]], [v[0], v[1]]] : [[v[0], v[1]], [p[0], p[1]]];
    }

    /* ================================================================ the clock
       Each flow sends molecules along its branch at a rate that follows its size. The readings and the stores ease to
       their new values, so every change is seen happening. */
    var A = { parts: [], due: {}, now: 0 };
    function flowKey(f){ return f.org + '|' + f.fuel + '|' + f.dir; }
    function rateOf(f){ return clamp(Math.sqrt(f.v) * 0.9, 0.25, 5.5); }   // the square root, so one big flow does not swamp the picture
    function stepAnim(dt){
      A.now += dt;
      var fl = Q.flows, i;
      for(i = 0; i < fl.length; i++){
        var f = fl[i], key = flowKey(f), r = rateOf(f);
        A.due[key] = (A.due[key] || 0) + dt * r;
        while(A.due[key] >= 1 && A.parts.length < 80){ A.due[key] -= 1; A.parts.push({ f: f, u: 0, j: Math.random() - 0.5 }); }
        if(A.due[key] > 2) A.due[key] = 2;
      }
      for(i = A.parts.length - 1; i >= 0; i--){ var p = A.parts[i]; p.u += dt * 0.5; if(p.u >= 1) A.parts.splice(i, 1); }
      ['bg', 'ffa', 'bhb', 'kb', 'ins', 'glg'].forEach(function(k){ shown[k] += clamp(Q[k] - shown[k], -dt * 9, dt * 9); });
      shown.gly += clamp(Q.liverGly - shown.gly, -dt * 90, dt * 90);
    }
    function snapAnim(){ shown = { bg: Q.bg, ffa: Q.ffa, bhb: Q.bhb, gly: Q.liverGly, kb: Q.kb, ins: Q.ins, glg: Q.glg }; }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      stepAnim(dt); paint();
      if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    function changed(quiet){
      var was = G && G.flat, n0 = shownOrgans().length;
      Q = X.at(S.st);
      words(); syncChips(); if(K.reduced()) snapAnim();
      bar.name(Q.work === 'rest' ? X.timeWords(Q.t) : X.WORK[Q.work].name + ', ' + X.timeWords(Q.t));
      if(shownOrgans().length !== n0) layout(true);                     // an organ came or went: the row is laid out again
      if(!quiet) run();
      paint();
    }

    /* ================================================================ paint */
    function hiddenAsk(){ var q = S.q; return !!q && !q.done && q.p.type === 'state'; }   // "Read the body" must not answer itself
    function paint(){
      if(!G) return; if(!bg) bg = drawBg();
      var c = cx;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(hiddenAsk()){ blindCard(c); return; }
      drawVessel(c); branches(c);
      if(!K.reduced()) bloodCells(c);
      shownOrgans().forEach(function(id){ organ(c, id, lit(id)); });
      if(K.reduced()) stillArrows(c); else parts(c);
      labels(c);
      bloodCard(c);
    }
    function lit(id){ return !(id === 'fat' && S.st.off.lipase); }
    function parts(c){
      A.parts.forEach(function(p){
        var pts = flowPath(p.f), u = ease(p.u), x = mix(pts[0][0], pts[1][0], u), y = mix(pts[0][1], pts[1][1], u);
        var j = p.j * G.dot * 1.1;
        molecule(c, p.f.fuel, x + (G.flat ? j : 0), y + (G.flat ? 0 : j), clamp(Math.min(p.u, 1 - p.u) * 9, 0, 1));
      });
    }
    function stillArrows(c){                                            // motion off: every flow as an arrow of its color
      Q.flows.forEach(function(f){
        var pts = flowPath(f), col = (FUEL[f.fuel] || FUEL.glucose).c[1];
        arrow(c, pts[0][0], pts[0][1], pts[1][0], pts[1][1], col, clamp(1.4 + Math.sqrt(f.v) * 0.8, 1.6, 5.2) * clamp(G.r / 40, 0.6, 1.4));
        molecule(c, f.fuel, mix(pts[0][0], pts[1][0], 0.5), mix(pts[0][1], pts[1][1], 0.5), 1);
      });
    }
    function arrow(c, x0, y0, x1, y1, col, w){
      var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(L * 0.45, w * 2.8);
      c.save(); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.globalAlpha = 0.9;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * h, y1 - uy * h); c.stroke();
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * h - uy * h * 0.55, y1 - uy * h + ux * h * 0.55); c.lineTo(x1 - ux * h + uy * h * 0.55, y1 - uy * h - ux * h * 0.55); c.closePath();
      c.fillStyle = col; c.fill(); c.restore();
    }
    function molecule(c, kind, x, y, alpha){
      var sp = sprite(kind); if(!sp) return;
      if(alpha != null) c.globalAlpha = alpha;
      c.drawImage(sp.cv, x - sp.w / 2, y - sp.h / 2, sp.w, sp.h);
      if(alpha != null) c.globalAlpha = 1;
    }
    function sprite(kind){
      if(SPR[kind]) return SPR[kind];
      var f = FUEL[kind]; if(!f) return null;
      var r = G.dot, w = kind === 'fatty acid' || kind === 'fat' ? r * 4.6 : r * 2.5, h = r * 2.5;
      var v = document.createElement('canvas'), c = v.getContext('2d');
      v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr);
      var cxx = w / 2, cyy = h / 2, i, j, g2;
      if(kind === 'glucose'){                                           // the ring of six
        c.beginPath(); for(i = 0; i < 6; i++){ var a = i / 6 * Math.PI * 2 - Math.PI / 2, px = cxx + Math.cos(a) * r * 0.92, py = cyy + Math.sin(a) * r * 0.92; if(i) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath();
        g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, f.c[0]); g2.addColorStop(1, f.c[1]); c.fillStyle = g2; c.fill();
        c.lineWidth = 1.4; c.strokeStyle = f.c[2]; c.stroke();
      } else if(kind === 'fatty acid' || kind === 'fat'){                // a long tail with its head
        c.lineWidth = Math.max(1.8, r * 0.52); c.strokeStyle = f.c[1]; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(r * 1.0, cyy); for(j = 1; j <= 5; j++) c.lineTo(r * 1.0 + j * (w - r * 1.8) / 5, cyy + (j % 2 ? -r * 0.52 : r * 0.52)); c.stroke();
        ball(c, r * 0.85, cyy, r * 0.76, f.c[0], f.c[1], f.c[2], 1.3);
      } else if(kind === 'ketone'){
        ball(c, cxx, cyy, r * 0.84, f.c[0], f.c[1], f.c[2], 1.4);
        c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath(); c.moveTo(cxx - r * 0.32, cyy); c.lineTo(cxx + r * 0.32, cyy); c.stroke();
      } else if(kind === 'lactate'){
        c.beginPath(); c.moveTo(cxx, cyy - r * 0.9); c.lineTo(cxx + r * 0.9, cyy + r * 0.62); c.lineTo(cxx - r * 0.9, cyy + r * 0.62); c.closePath();
        c.fillStyle = f.c[1]; c.fill(); c.lineWidth = 1.3; c.strokeStyle = f.c[2]; c.stroke();
      } else {
        rr(c, cxx - r * 0.88, cyy - r * 0.88, r * 1.76, r * 1.76, r * 0.46); c.fillStyle = f.c[1]; c.fill();
        c.lineWidth = 1.3; c.strokeStyle = f.c[2]; c.stroke();
      }
      SPR[kind] = { cv: v, w: w, h: h }; return SPR[kind];
    }

    /* ---- what sits beside each organ: its store, its name, and the one number it carries.
       Everything an organ owns is stacked on its far side from the blood, in a fixed order, so nothing can land on
       anything else at any width. */
    function txt(c, x, y, t, o){
      o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle'; c.lineJoin = 'round';
      if(o.halo !== false){ c.lineWidth = 3.8; c.strokeStyle = P.halo; c.strokeText(t, x, y); }
      c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width;
    }
    /* Work the numbers sets its own figures in the question and has no body behind it, so while one is open the
       picture carries no numbers at all: the organs and the blood, and nothing a student could read against it. */
    function quiet(){ var q = S.q; return !!q && q.p.type === 'budget'; }
    function stack(id){
      var out = [], r = G.r;
      if(quiet()) return [{ t: ORG[id].label, s: G.s1, w: 900 }];
      if(id === 'liver'){
        out.push({ bar: shown.gly / X.LIVER_GLY0, col: P.gluc });
        out.push({ t: X.num(shown.gly, 0) + ' g glycogen', s: G.s2 - 0.5, fg: P.soft, w: 700 });
      } else if(id === 'muscle'){
        out.push({ bar: Q.muscleGly / X.MUSCLE_GLY0, col: P.gluc });
        out.push({ t: 'glycogen, stays here', s: G.s2 - 0.5, fg: P.soft, w: 700 });
      } else if(id === 'brain'){
        out.push({ split: 1 - shown.kb });
        out.push({ t: Q.kb > 0.02 ? Math.round(Q.kb * 100) + '% on ketone bodies' : 'all on glucose', s: G.s2 - 0.5, fg: Q.kb > 0.02 ? P.keto : P.gluc, w: 800 });
      }
      out.push({ t: ORG[id].label, s: G.s1, w: 900 });
      if(id === 'liver' && !Q.fed && Q.liverOut > 0.05) out.push({ t: X.fmt(Q.liverOut) + ' g/h glucose out', s: G.s2 - 0.5, fg: P.gluc, w: 800 });
      if(id === 'fat' && !Q.fed && Q.fatH > 0.05) out.push({ t: X.fmt(Q.fatH) + ' g/h fat out', s: G.s2 - 0.5, fg: FUEL['fatty acid'].c[1], w: 800 });
      if(id === 'kidney') out.push({ t: X.fmt(Q.gngKidney) + ' g/h glucose out', s: G.s2 - 0.5, fg: P.gluc, w: 800 });
      if(id === 'gut') out.push({ t: 'the meal arrives', s: G.s2 - 0.5, fg: P.soft, w: 700 });
      return out;
    }
    function drawStack(c, id){
      var p = orgPt(id), side = G.flat ? ORG[id].side : 1, items = stack(id), r = G.r;
      if(G.flat){                                                      // no room above or below: the notes go, the name stays
        var room = side < 0 ? p[1] - r * 0.9 - G.y0 : G.y1 - (p[1] + r * 0.9);
        var need = function(list){ return list.reduce(function(a2, x){ return a2 + (x.bar != null || x.split != null ? Math.max(5, r * 0.15) + 3 : x.s * 1.44 + 4); }, 2); };
        while(need(items) > room && items.some(function(x){ return x.s && x.s < G.s1; }))
          items.splice(items.map(function(x){ return !!(x.s && x.s < G.s1); }).lastIndexOf(true), 1);
        while(need(items) > room && items.length > 1) items.shift();
      }
      var d = (G.flat ? r * (id === 'fat' || id === 'gut' || id === 'kidney' ? 0.82 : 0.9) : r * 0.86) + 4, i, bw = r * 1.45, bh = Math.max(5, r * 0.15);
      // on a tall screen the stack hangs under the organ; the name goes to the side instead, where there is more room
      if(!G.flat){
        var nm = items.filter(function(x){ return x.s === G.s1; })[0];
        items = items.filter(function(x){ return x !== nm; });
        var nx = p[0] + ORG[id].side * (r * 1.02 + 6);
        txt(c, nx, p[1] - r * 0.1, nm.t, { s: G.s1, w: 900, al: ORG[id].side > 0 ? 'left' : 'right' });
      }
      for(i = 0; i < items.length; i++){
        var it = items[i];
        if(it.bar != null || it.split != null){
          var y = side > 0 ? p[1] + d : p[1] - d - bh, x = p[0] - bw / 2;
          rr(c, x, y, bw, bh, bh / 2); c.fillStyle = dark() ? '#27343D' : '#E8EEF2'; c.fill();
          c.save(); rr(c, x, y, bw, bh, bh / 2); c.clip();
          if(it.split != null){ c.fillStyle = P.gluc; c.fillRect(x, y, bw * it.split, bh); c.fillStyle = P.keto; c.fillRect(x + bw * it.split, y, bw * (1 - it.split), bh); }
          else { c.fillStyle = it.col; c.fillRect(x, y, bw * clamp(it.bar, 0, 1), bh); }
          c.restore();
          rr(c, x, y, bw, bh, bh / 2); c.lineWidth = 1.2; c.strokeStyle = P.pS; c.stroke();
          d += bh + 3;
        } else {
          if(G.r < 24 && it.s < G.s1) { continue; }                     // a small picture keeps the names only
          d += it.s * 0.72;
          txt(c, p[0], p[1] + side * d, it.t, { s: it.s, w: it.w, fg: it.fg });
          d += it.s * 0.72 + 2;
        }
      }
    }
    function labels(c){ shownOrgans().forEach(function(id){ drawStack(c, id); }); }

    /* ---- the blood's own card: what is dissolved in it, and the two hormones that give the orders */
    function bloodCard(c){
      var x = G.cx2, y = G.cy2, w = G.cw, h = G.ch;
      if(quiet()){
        c.save(); c.shadowColor = 'rgba(8,24,40,.2)'; c.shadowBlur = 10; c.shadowOffsetY = 2; rr(c, x, y, w, h, 14); c.fillStyle = P.panel; c.globalAlpha = 0.97; c.fill(); c.restore();
        rr(c, x, y, w, h, 14); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
        var s0 = clamp(Math.min(G.s1 - 0.5, (w - 20) / 8.6), 10, 14);
        txt(c, x + w / 2, y + h / 2 - s0 * 0.85, 'The numbers are', { s: s0, w: 900, halo: false, fg: P.soft });
        txt(c, x + w / 2, y + h / 2 + s0 * 0.85, 'in the question', { s: s0, w: 900, halo: false, fg: P.soft });
        return;
      }
      c.save(); c.shadowColor = 'rgba(8,24,40,.2)'; c.shadowBlur = 10; c.shadowOffsetY = 2; rr(c, x, y, w, h, 14); c.fillStyle = P.panel; c.globalAlpha = 0.97; c.fill(); c.restore();
      rr(c, x, y, w, h, 14); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
      var pad = Math.max(9, w * 0.05), s1 = clamp(G.s1 - 1, 10.5, 13.5), s2 = clamp(G.s1 + 1, 12.5, 17);
      var rows = [['Glucose', X.mM(shown.bg), P.gluc], ['Fatty acids', X.mM(shown.ffa), FUEL['fatty acid'].c[1]], ['Ketone bodies', X.mM(shown.bhb), P.keto]];
      var horm = [['Insulin', shown.ins / 10, P.ins], ['Glucagon', shown.glg / 5, P.glg]];
      if(G.flat){
        var yy = y + h * 0.13;
        txt(c, x + w / 2, yy, 'In the blood', { s: s1, w: 900, halo: false, fg: P.soft });
        var lead = h * 0.168;
        rows.forEach(function(r, i){
          var ry = yy + lead * (i + 1);
          txt(c, x + pad, ry, r[0], { al: 'left', s: s1, w: 700, halo: false, fg: P.soft });
          txt(c, x + w - pad, ry, r[1], { al: 'right', s: s2, w: 900, halo: false, fg: r[2] });
        });
        var hy = yy + lead * 3.9, bh = Math.max(5, h * 0.042), bw = (w - pad * 2) * 0.5;
        // the pair only means anything together, so if one would not fit, neither is drawn and the cause line says it
        if(hy + (bh + Math.max(11, h * 0.075)) + bh > y + h - 5) return;
        horm.forEach(function(r, i){
          var ry = hy + i * (bh + Math.max(11, h * 0.075));
          txt(c, x + pad, ry + bh / 2, r[0], { al: 'left', s: s1 - 0.5, w: 700, halo: false, fg: P.soft });
          hbar(c, x + w - pad - bw, ry, bw, bh, r[1], r[2]);
        });
        return;
      }
      // a tall screen: one row across the top of the picture
      var cw = (w - pad * 2) / 3, i2;
      for(i2 = 0; i2 < 3; i2++){
        var r2 = rows[i2], cx2 = x + pad + cw * (i2 + 0.5);
        // the reading is β-hydroxybutyrate, which is not a ketone, so the row keeps the course's own name
        txt(c, cx2, y + h * 0.26, r2[0], { s: r2[0].length > 10 ? s1 - 1.6 : s1 - 0.5, w: 700, halo: false, fg: P.soft });
        txt(c, cx2, y + h * 0.52, r2[1], { s: s2, w: 900, halo: false, fg: r2[2] });
      }
      var by2 = y + h * 0.78, bh2 = Math.max(5, h * 0.09), bw2 = (w - pad * 2) / 2 - 62;
      horm.forEach(function(r, i){
        var hx = x + pad + i * ((w - pad * 2) / 2);
        txt(c, hx, by2, r[0], { al: 'left', s: s1 - 0.5, w: 700, halo: false, fg: P.soft });
        hbar(c, hx + 58, by2 - bh2 / 2, Math.max(28, bw2), bh2, r[1], r[2]);
      });
    }
    function hbar(c, x, y, w, h, frac, col){
      rr(c, x, y, w, h, h / 2); c.fillStyle = dark() ? '#27343D' : '#E6EDF2'; c.fill();
      c.save(); rr(c, x, y, w, h, h / 2); c.clip(); c.fillStyle = col; c.fillRect(x, y, w * clamp(frac, 0, 1), h); c.restore();
      rr(c, x, y, w, h, h / 2); c.lineWidth = 1.1; c.strokeStyle = P.pS; c.stroke();
    }
    function blindCard(c){
      // "Read the body" hides the picture so the question cannot answer itself
      var w = Math.min(G.W - 40, 330), h = 126, x = (G.W - w) / 2, y = (G.H - h) / 2;
      c.save(); c.shadowColor = 'rgba(8,24,40,.2)'; c.shadowBlur = 12; rr(c, x, y, w, h, 16); c.fillStyle = P.panel; c.fill(); c.restore();
      rr(c, x, y, w, h, 16); c.lineWidth = 1.8; c.strokeStyle = P.pS; c.stroke();
      txt(c, G.W / 2, y + 46, 'Read the readings', { s: 16, w: 900, halo: false });
      txt(c, G.W / 2, y + 72, 'beside the question.', { s: 16, w: 900, halo: false });
      txt(c, G.W / 2, y + 100, 'The body is drawn once you answer.', { s: 12.5, w: 700, halo: false, fg: P.soft });
    }

    /* ---- the words under the picture */
    function words(){
      if(!S.q) cause.set(X.chain(S.st));
      var parts = [X.timeWords(Q.t) + ', ' + (Q.work === 'rest' ? 'resting' : X.WORK[Q.work].name.toLowerCase())];
      X.anyOff(S.st).forEach(function(a){ parts.push(a.name + ' switched off'); });
      cv.setAttribute('aria-label', 'A body cut open, with the brain, the liver, muscle and fat around one loop of blood. ' +
        parts.join('; ') + '. Blood glucose ' + X.mM(Q.bg) + ', free fatty acids ' + X.mM(Q.ffa) + ', ketone bodies ' + X.mM(Q.bhb) +
        '. The liver holds ' + X.num(Q.liverGly, 0) + ' g of glycogen and gives out ' + X.fmt(Q.liverOut) + ' g of glucose an hour. The brain takes ' +
        (Q.kb > 0.02 ? Math.round(Q.kb * 100) + '% of its energy from ketone bodies.' : 'all of its energy from glucose.'));
      if(!S.q) say(cause.text());
      refLater();
    }

    /* ---- the one cue, the tour and "?" */
    function cueAt(){
      var b = bar.input.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1;
      return [(b.left + b.width * 0.5 - z.left) / k, (b.bottom - z.top) / k + 4];
    }
    var cue = K.cue(layer, { key: 'bch-fm-time', text: 'Drag the time bar', side: 'below', at: cueAt });
    var tour = K.tour({ key: 'bch-fm', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the time bar on to three days. Fatty acids pour out, the liver turns them into ketone bodies, and the brain starts to burn them.', target: function(){ return bar.input; } },
      { id: 'sprint', text: 'Now press Sprint. The muscle works on its own glycogen and pours lactate into the blood for the liver to take back.', target: function(){ return chips.sprint; } },
      { id: 'hmg', text: 'Switch HMG-CoA synthase off. No ketone bodies can be made, so the brain is back on glucose and far more of it has to be made.', target: function(){ return swChips.hmg; } }
    ], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ reset(); } tour.start(true); }

    var ref = el('div', 'fm-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 220); }
    function refHtml(){
      var rows = [];
      [['meal', 2], ['night', 12], ['day3', 72], ['week3', 504]].forEach(function(p){
        var st = X.fromState(p[0]), q = X.at(st);
        rows.push([X.ST[p[0]].label, X.mM(q.bg), X.mM(q.ffa), X.mM(q.bhb), q.kb > 0.02 ? Math.round(q.kb * 100) + '%' : 'none', X.num(q.liverGly, 0) + ' g']);
      });
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        '<h3 class="ls-title-l">This body now</h3>' + T.dataTable(['Reading', 'Value'], [
          ['Time since the last meal', Q.work === 'rest' ? X.timeWords(Q.t) : X.WORK[Q.work].name + ', ' + X.timeWords(Q.t)],
          ['Switched off', X.anyOff(S.st).map(function(a){ return a.name; }).join(', ') || 'nothing'],
          ['Blood glucose', X.mM(Q.bg)], ['Free fatty acids', X.mM(Q.ffa)], ['β-Hydroxybutyrate', X.mM(Q.bhb)],
          ['Glucose the body needs', X.num(Q.perDay, 0) + ' g a day'],
          ['From liver glycogen', X.fmt(Q.glycogenolysis) + ' g/h'],
          ['Made new (gluconeogenesis)', X.fmt(Q.gng) + ' g/h, of which the kidney makes ' + Math.round(Q.gngKidney / Math.max(0.001, Q.gng) * 100) + '%'],
          ['Liver glycogen left', X.num(Q.liverGly, 0) + ' g of ' + X.LIVER_GLY0],
          ['Fat burned', X.fmt(Q.fatH) + ' g/h'],
          ['Brain', Q.kb > 0.02 ? Math.round(Q.kb * 100) + '% of its energy from ketone bodies' : 'all of its energy from glucose'],
          ['Protein broken down', Q.protein.name]
        ], 'Rates for a lean adult of about 70 kg') +
        '<h3 class="ls-title-l">The states, side by side</h3>' + T.dataTable(['State', 'Glucose', 'Fatty acids', 'Ketone bodies', 'Brain on ketones', 'Liver glycogen'], rows, 'The same four states as the chapter\u2019s table') +
        '<h3 class="ls-title-l">Where the numbers come from</h3>' +
        '<p>Species and size: a lean adult human of about 70 kg, as the chapter describes one.</p>' + T.dataTable(['Number', 'Value here', 'Source'], [
          ['The brain\u2019s need', '120 g of glucose a day', 'The chapter (Fed, fasted and starved; Ketone bodies)'],
          ['Liver glycogen', '100 g full; 70 g when the meal arrives; about a third of it left after a day', 'The chapter (What each tissue does); how fast it goes follows from the Rothman row below'],
          ['Ketone bodies in the blood', '0.6 mM at 36 h, 2.2 at 60 h, 3.0 at 72 h, about 5 after a week', 'Lean volunteers, gathered in a 2026 systematic review (PMC13762781): Andriessen 2023, Bak 2018, Solianik 2023, Stec 2023'],
          ['Gluconeogenesis as a share of the glucose made', '64% over the first 22 h, 82% over the next 14 h, 96% over the next 18 h', 'Rothman and colleagues, Science 254:573 (1991), PMID 1948033. They report an average across each stretch, and this tool is fitted to those averages: its own come out at 64%, 82% and 96%'],
          ['Glucose made at 5 to 6 weeks', '81 g a day here, about half from the kidney', 'Owen and colleagues, J Clin Invest 48:574 (1969), PMID 5773093: about 86 g a day, 55% from the liver and 45% from the kidney'],
          ['The brain\u2019s fuel after weeks', 'ketone bodies take most of it', 'Owen and colleagues, J Clin Invest 46:1589 (1967), PMID 6061736'],
          ['A long run', 'muscle glycogen the largest fuel, blood glucose next, fat about a quarter', 'Romijn and colleagues, Am J Physiol 265:E380 (1993), PMID 8214047']
        ], 'Every number on screen is worked out from these') +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Each drawn molecule is one fuel on its way between an organ and the blood: glucose blue, fatty acids gold, ketone bodies orange, lactate green, amino acids purple. How fast they flow follows the rate, but they are not drawn to scale. The bar in the liver and in the muscle is the glycogen left; the bar under the brain is how its energy is split between glucose and ketone bodies.</p>' +
        '<p>The kidney is drawn only once it is making a real share of the glucose, which is what happens in a long fast.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>One budget holds the whole tool together: the brain\u2019s need and the body\u2019s energy use are fixed, the measured curves give the hormones, the blood levels and the brain\u2019s ketone share, and everything else follows. The glucose made each day comes out at 81 g at 5 to 6 weeks, a little under the 86 g Owen and colleagues measured.</p>' +
        '<p><b>How long liver glycogen lasts is worked out, not set.</b> Each hour the liver takes out of its store whatever gluconeogenesis does not cover, in the shares Rothman and colleagues measured. So the store carries the blood through the first day and is about a third full at the end of it, and the last grams go over the next few days, which is what they still measured in the liver at 68 h. That is the chapter\u2019s \u201cit lasts for about a day\u201d: a day is how long it carries the work, not the hour the last gram goes.</p>' +
        '<p>Left out: the gut hormones, cortisol and growth hormone; the glucose-alanine and Cori cycles as separate paths (the lactate that comes back is counted, but not drawn as a cycle); any change in body weight; the amount of protein broken down as a number, which is shown only as a level, because the carbon that comes back as lactate makes a gram figure easy to read wrongly. A sprint is not balanced over its seconds: it is paid for by phosphocreatine and muscle glycogen, and the tool shows that without a sum.</p>' +
        '<p><b>This curve and the chapter\u2019s figure are not the same people.</b> Lean and heavier people ketose at different speeds: at 72 h of fasting β-hydroxybutyrate reached 3.0 mM in lean men and 1.9 mM in men with obesity in the same study (Bak 2018). <b>Every ketone body reading in this tool is a lean adult.</b> The chapter\u2019s figure was drawn after the classic measurements in volunteers with obesity, so the two do not line up, and the gap is not one simple shift: from the second day to the second week this tool runs higher (3.0 mM against 1.8 at three days), while in the first day and after about three weeks the two are close. The clearest difference is when ketone bodies pass glucose in the blood: about five days here, about ten days in the chapter\u2019s figure. Neither is wrong; they are different bodies. If you are answering on the chapter\u2019s figure, read its days, not these.</p>' +
        '<p>Switching a hormone or an enzyme off means this body never had it working, so the picture is the whole history, not a change made at that moment. Blood glucose falls in proportion to how far the liver and kidney fall short; the size of that fall is illustrative, the direction and the cause are not. Nothing here is advice about eating, fasting or any illness; diabetes appears only as the chapter teaches it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null };
      S.q = Z.cur; openQ();
    }
    function setStateFor(p){
      if(p.type === 'make') S.st = X.fresh();
      else if(p.state) S.st = X.clone(p.state);
      else S.st = X.fromState('night');
      bar.value(iOf(S.st.t)); A.parts = []; A.due = {};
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
      var form = el('form', 'fm-form'), msg = el('div', 'fm-msg'), sol = el('ol', 'fm-sol'), act = el('div', 'fm-act'), ops = [], inp = null, num = null, table = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clearNo = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.rows) table = el('div', 'fm-rows', T.dataTable(['Reading', 'Value'], p.rows, 'Measured in this body'));
      if(p.key !== undefined && !p.options){
        num = el('label', 'fm-num', '<span class="fm-lab">' + (p.ask === 'rq' ? 'Share going to carbohydrate' : p.ask === 'store' ? 'Hours' : 'Answer') + '</span><span class="fm-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.ask === 'rq' ? '%' : p.ask === 'store' ? 'h' : p.ask === 'spare' ? 'g of protein a day' : 'g') + '</span></span>');
        inp = num.querySelector('input'); form.appendChild(num);
      }
      if(p.options){
        var fs = el('fieldset', 'fm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers'));
        p.options.forEach(function(o){ var l = el('label', 'fm-op', '<input type="radio" name="fm-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); });
        form.appendChild(fs);
      }
      form.addEventListener('input', clearNo); form.addEventListener('change', clearNo);
      var chk = el('button', 'tk2-btn tk2-btn-pri fm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
      function finish(shownAns){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shownAns) inp.value = X.num(p.key, p.key < 10 ? 1 : 0); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shownAns) Z.right++;
        var ansT = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t
          : p.ask === 'make' ? 'the body is set as the question asked' : X.num(p.key, p.key < 10 ? 1 : 0) + (p.ask === 'rq' ? '%' : p.ask === 'store' ? ' hours' : ' g');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shownAns ? 'The answer: ' : 'Right. ') + '</b>' + ansT + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        // the picture now plays the answer
        if(p.type === 'switch' && p.after){ S.st = X.clone(p.after); bar.value(iOf(S.st.t)); changed(); }
        else changed();
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.state || p.type === 'make') act.appendChild(btn('Open this body in Explore', 'fm-quiet', function(){ var keep = p.type === 'switch' && p.after ? p.after : S.st; go('explore', true); S.st = X.clone(keep); bar.value(iOf(S.st.t)); changed(); }));
        if(Z.n > 1) act.appendChild(el('p', 'fm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shownAns, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shownAns ? 1 : 0, total: 1 });
        syncChips(); q.place(); G = null; layout(true); seeTop();
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e2){}
      }
      changed(true); G = null; layout(true); run();
    }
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
    s.add('about', el('div', 'fm-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__fm = { S: S, A: A, Q: function(){ return Q; }, G: function(){ return G; }, set: setState, sw: toggleSwitch, reset: reset,
      time: function(h){ S.st.t = h; bar.value(iOf(h)); changed(); }, mode: function(m){ go(m, true); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, q: function(){ return S.q; }, step: function(dt){ stepAnim(dt); paint(); } };
  });
})();
