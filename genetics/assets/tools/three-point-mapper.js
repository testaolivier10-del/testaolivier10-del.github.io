/* Three-Point Mapper (genetics/tools/three-point-mapper.html): docs/tools-v2-three-point-mapper-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: the rarest offspring show which gene is in the middle, and the counts show how far apart the genes
   are. Explore, tab 1 (slide): a duplicated chromosome pair in one cell of the parent, three genes to slide along it, and
   eight jars of offspring that change with it. Tab 2 (read): eight counts of an unknown cross turned into a map, one press
   a step. Test yourself asks the same steps on the same picture.

   The scenery is SVG. Everything that moves (chromosomes, distances, flowers, labels, counts) is one canvas, drawn from
   eased copies (E) of the true state (S), so a change is always seen happening and a count, its pile and its label come
   from one number. A second canvas over the buttons holds what flies: an egg, the tester's pollen, numbers on their way
   to the map. Model: GenMath.threePointMapper. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.threePointMapper;
  if(!T || !X) return;
  var esc = T.esc, GN = X.GENES, MAXN = 1000;
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function readI(raw){ var v = readN(raw); return v != null && /%\s*$/.test(raw) ? v / 100 : v; }
  function readN(raw){ return X.readNum(raw, window.GenQuestions && window.GenQuestions.parseNumber); }

  /* ================================================================ colors: one per idea
     purple and orange = the parent's two homologs (as in the notes' figures); amber = the rarest pair and the middle
     gene; blue = a distance. Flowers keep their own colors. */
  var HOM = [{ d: '#4A2263', m: '#6F3A8E', l: '#B48ACB', ink: '#6F3A8E' }, { d: '#8A3900', m: '#C65300', l: '#F2A368', ink: '#B04A00' }];
  var GRAY = { d: '#6D777D', m: '#9AA5AB', l: '#D3DADD' };
  var PAL = {
    light: { sky0: '#BCE0F4', sky1: '#EDF7F8', h1: '#D3E4C6', h2: '#A8CC8A', h3: '#7FB154', bush: '#6BA043', wood0: '#E4C08A', wood1: '#C99A5C', wood2: '#8A5F31', cloud: '#fff', wall: '#7DB04C', wall2: '#4E7F28', cyt0: '#FBFDF3', cyt1: '#E9F3D6', pap0: '#FFFDF5', pap1: '#F8F1DF', line: '#CFE0EC', pin: '#E9A9A0', ink: '#0B1B33', soft: '#43515C', halo: '#FFFFFF', glass: 'rgba(232,245,250,.62)', glassS: '#7FA3B2', plate: '#FFFDF6', plateInk: '#1F2A33', blue: '#1D4ED8', blueBg: '#E3EBFF', am: '#9A5B00', amBg: '#FFE9B8', amS: '#D98A00', leg: '#2A1A08' },
    dark: { sky0: '#16303F', sky1: '#22434C', h1: '#25463F', h2: '#2A5139', h3: '#33602F', bush: '#2F5A2B', wood0: '#A9844F', wood1: '#85623A', wood2: '#4B331A', cloud: '#5E7C88', wall: '#5C8A36', wall2: '#2F5416', cyt0: '#2B3A33', cyt1: '#22302A', pap0: '#38403F', pap1: '#2D3434', line: '#46565A', pin: '#7A4C48', ink: '#F3F7FA', soft: '#C9D5DB', halo: '#14262D', glass: 'rgba(160,200,215,.16)', glassS: '#8FB0BD', plate: '#FFFDF6', plateInk: '#1F2A33', blue: '#1D4ED8', blueBg: '#E3EBFF', am: '#7A4700', amBg: '#FFDE9C', amS: '#F0A92B', leg: '#FFF8EA' }
  };

  /* ================================================================ a flower: petal color, petal edge and center show the
     three genes. Radius 1 round (0, 0); the same drawing for a pile, a label and a side plant. */
  var PET = (function(){
    function petal(a, tooth){
      var c = Math.cos(a), s = Math.sin(a), P = function(r, w){ return (c * r - s * w).toFixed(3) + ' ' + (s * r + c * w).toFixed(3); };
      if(!tooth) return 'M' + P(0.16, 0) + 'C' + P(0.36, -0.52) + ' ' + P(0.98, -0.6) + ' ' + P(0.98, 0) + 'C' + P(0.98, 0.6) + ' ' + P(0.36, 0.52) + ' ' + P(0.16, 0) + 'Z';
      return 'M' + P(0.16, 0) + 'L' + P(0.5, -0.4) + 'L' + P(0.86, -0.47) + 'L' + P(0.78, -0.25) + 'L' + P(1.04, -0.17) + 'L' + P(0.86, 0) + 'L' + P(1.04, 0.17) + 'L' + P(0.78, 0.25) + 'L' + P(0.86, 0.47) + 'L' + P(0.5, 0.4) + 'Z';
    }
    return [0, 1].map(function(t){ var d = ''; for(var i = 0; i < 5; i++) d += petal(-Math.PI / 2 + i * Math.PI * 0.4, t); return d; });
  })();
  var PCOL = [{ f: '#FFFFFF', f2: '#DCE6EE', s: '#7E8C99' }, { f: '#F4738C', f2: '#CF3358', s: '#8E1B3C' }], CCOL = [{ f: '#FFCB2E', s: '#A97100' }, { f: '#51301F', s: '#2A160C' }];
  var PP = [null, null];
  function flower(c, x, y, r, cls){
    var R = X.bit(cls, 0), D = X.bit(cls, 1), t = X.bit(cls, 2), p = PCOL[R], q = CCOL[D];
    c.save(); c.translate(x, y); c.scale(r, r);
    if(!PP[t]) PP[t] = new Path2D(PET[t]);
    if(r > 5){ var g = c.createRadialGradient(0, 0, 0.15, 0, 0, 1); g.addColorStop(0, p.f2); g.addColorStop(0.6, p.f); g.addColorStop(1, p.f); c.fillStyle = g; } else c.fillStyle = R ? '#E8506F' : p.f;
    c.strokeStyle = r > 5 || !R ? p.s : '#B02A4C'; c.lineWidth = r > 5 ? 0.09 : 0.12; c.lineJoin = 'round'; c.fill(PP[t]); c.stroke(PP[t]);
    c.beginPath(); c.arc(0, 0, 0.31, 0, 7); c.fillStyle = q.f; c.fill(); if(r > 4){ c.strokeStyle = q.s; c.lineWidth = 0.07; c.stroke(); }
    c.restore();
  }
  function flowerSvg(x, y, r, cls){
    var R = X.bit(cls, 0), D = X.bit(cls, 1), t = X.bit(cls, 2), p = PCOL[R], q = CCOL[D];
    return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + n1(r) + ')"><path d="' + PET[t] + '" fill="' + (R ? '#F0627E' : p.f) + '" stroke="' + p.s + '" stroke-width=".08" stroke-linejoin="round"/><circle r=".31" fill="' + q.f + '" stroke="' + q.s + '" stroke-width=".07"/></g>';
  }
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ================================================================ mount */
  T.mount('three-point-mapper', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('tp'), P = PAL.light;

    /* ---- the true state. view: slide | read | quiz. counts: what the jars hold. kn: what is known so far of the map
       (read and quiz); in slide everything is. pick: jars chosen. hl: jars that count now. */
    var EX = { at: [4, 16, 36], off: [], rnd: M.rng(20), tab: 'slide', p: null, step: 0 };
    var S = { mode: 'explore', view: 'slide', at: EX.at, counts: [0, 0, 0, 0, 0, 0, 0, 0], N: 0, pA: 7, order: [0, 1, 2], kn: {}, pick: [], hl: null, title: '', q: null, p: null };
    var E = { cnt: [0, 0, 0, 0, 0, 0, 0, 0], sx: [0, 1, 2, 3, 4, 5, 6, 7], gx: null, lab: [0, 1, 2], col: [1, 1, 1, 1, 1, 1, 1, 1], k: { par: 0, dco: 0, mid: 0, d1: 0, d2: 0, intf: 0 }, dim: [0, 0, 0, 0, 0, 0, 0, 0], rare: 0, rx: 3, xo: 0 };
    for(var i0 = 0; i0 < 500; i0++) EX.off.push(X.draw(EX.rnd));

    /* ---- the stage */
    var stage = el('div', 'tpm-stage');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: 'slide', items: [{ value: 'slide', label: 'Slide the genes' }, { value: 'read', label: 'Read the counts' }], onChange: function(v){ setTab(v, true); } });
    tabs.el.classList.add('tpm-tabs');
    var head = K.head({ purpose: ' ', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'tpm-scene', '<svg class="tpm-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tpm-cv tpm-map" aria-hidden="true"></canvas><canvas class="tpm-cv tpm-jars" aria-hidden="true"></canvas>');
    var back = scene.querySelector('svg'), cm = scene.querySelector('.tpm-map'), mc = cm.getContext('2d'), cv = scene.querySelector('.tpm-jars'), cx = cv.getContext('2d'), mKey = '';
    var layer = K.layer(scene), air = el('canvas', 'tpm-cv tpm-air'), ax = air.getContext('2d'), airOn = false;
    air.setAttribute('aria-hidden', 'true'); scene.appendChild(air);
    var below = el('div', 'tpm-below'), cause = el('p', 'tk2-cause tpm-cause'), live = el('p', 'tk2-sr');
    below.hidden = true; cause.setAttribute('aria-label', 'Why'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, below, cause, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the genes: three knobs on the picture */
    var genes = GN.map(function(g, i){
      var h = K.handle(layer, { key: 'gen-tpm-gene', chip: false, label: 'Gene ' + g.L, min: 0, max: X.MAX, step: 1, value: EX.at[i],
        at: function(v){ return G ? [(E.gx ? E.gx[i] : xAt(v)), G.knobY] : null; },
        pick: function(x){ return X.place(S.at, i, (x - G.x0) / (G.x1 - G.x0) * X.MAX); },
        keys: function(v, k, big){
          var d = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0;
          if(k === 'Home') return X.place(S.at, i, 0); if(k === 'End') return X.place(S.at, i, X.MAX);
          return d ? X.place(S.at, i, v + d * (big || /^Page/.test(k) ? 5 : 1), d) : undefined;
        },
        valuetext: function(v){ var o = X.orderOf(S.at); return v + ' centimorgans along' + (o[1] === i ? ', in the middle' : ', ' + (o[0] === i ? 'left end' : 'right end')); },
        onStart: function(){ cue.hide(true); killOne(); },
        onInput: function(v){ S.at[i] = v; slid(); },
        onEnd: function(){ settle(); tour.did('slide'); saySlide(); } });
      h.knob.querySelector('.tk2-dot').innerHTML = '<b class="tpm-kb">' + g.L + '</b>' + K.icon('arrows', 'tk2-ar');
      h.el.classList.add('tpm-gene');
      return h;
    });

    /* ---- the bars of buttons */
    function mkbar(label, items, fn){
      var b = el('div', 'tpm-bar'); b.setAttribute('role', 'group'); b.setAttribute('aria-label', label);
      b.innerHTML = items.map(function(x){ return '<button type="button" class="tpm-mk' + (x[3] || '') + '" data-k="' + x[0] + '"' + (x[2] ? ' aria-label="' + x[2] + '" title="' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('');
      b.addEventListener('click', function(e){ var t = e.target.closest('button'); if(t && t.getAttribute('aria-disabled') !== 'true') fn(t.getAttribute('data-k')); });
      layer.el.appendChild(b); return b;
    }
    var bar1 = mkbar('Make offspring', [['1', '+1 offspring'], ['100', '+100', 'Make 100 offspring'], ['0', K.icon('again'), 'Empty the jars', ' is-ic']], function(k){
      cue.hide(true);
      if(k === '0'){ killOne(); fly = []; queue = 0; EX.off = []; recount(); say('The jars are empty.'); return; }
      if(k === '1') makeOne(); else makeMany(100);
      see(scene);
    });
    var bar2 = mkbar('Steps', [['back', '<span class="tpm-chev" aria-hidden="true"></span>', 'Step back', ' is-ic'], ['next', 'Next'], ['new', 'New cross', '', ' is-new-x']], function(k){
      cue.hide(true);
      if(k === 'new'){ newCross(); return; }
      setStep(k === 'back' ? EX.step - 1 : EX.step >= 6 ? 0 : EX.step + 1, true); tour.did('next');
    });

    /* ---- the jars as buttons (only while two must be chosen) */
    var jars = [0, 1, 2, 3, 4, 5, 6, 7].map(function(c){
      var b = el('button', 'tpm-jar'); b.type = 'button'; b.hidden = true;
      b.addEventListener('click', function(){
        var i = S.pick.indexOf(c); if(i > -1) S.pick.splice(i, 1); else { S.pick.push(c); if(S.pick.length > 2) S.pick.shift(); }
        paintJars(); if(S.q && S.q.touched) S.q.touched();
      });
      layer.el.appendChild(b); return b;
    });
    function picking(){ var q = S.q; return !!(q && !q.ok && (q.step === 'par' || q.step === 'dco')); }
    function paintJars(){
      var on = picking();
      jars.forEach(function(b, c){
        b.hidden = !on; if(!on || !G) return;
        var x = G.jx[slots().indexOf(c)];
        b.style.left = n1(x - G.slot / 2 + 1) + 'px'; b.style.top = (G.jarT - 5) + 'px'; b.style.width = n1(G.slot - 2) + 'px'; b.style.height = (G.H - G.leg - G.jarT + 4) + 'px';
        b.setAttribute('aria-pressed', String(S.pick.indexOf(c) > -1)); b.setAttribute('aria-label', X.text(c) + ', ' + S.counts[c] + ' offspring');
      });
      // reading order follows the picture
      if(on){ var l = slots(), f = document.activeElement; if(jars.map(function(b){ return b.parentNode; }) && l.some(function(c, i){ return i && !(jars[l[i - 1]].compareDocumentPosition(jars[c]) & 4); })){ l.forEach(function(c){ layer.el.appendChild(jars[c]); }); if(f && f.classList && f.classList.contains('tpm-jar')) f.focus({ preventScroll: true }); } }
    }

    /* ================================================================ layout */
    var G = null, dpr = 1, font = 'sans-serif';
    function xAt(v){ return G.x0 + v / X.MAX * (G.x1 - G.x0); }
    function geo(W, H){
      var v = S.view, g = { W: W, H: H, v: v, wide: W >= 700 }, w = g.wide;
      g.side = W >= 1000 ? clamp(W * 0.12, 120, 168) : 0;
      g.c0 = g.side + (g.side ? 6 : 5); g.c1 = W - g.c0;
      var p = w ? 23 : 17, gap = w ? 14 : 9, y0 = v === 'slide' ? (w ? 84 : 71) : (w ? 66 : 51);
      g.r = w ? 10.5 : 8.2; g.th = w ? 13 : 9.5; g.p = p;
      g.knobY = w ? 36 : 32;
      g.rows = [y0, y0 + p, y0 + 2 * p + gap, y0 + 3 * p + gap];
      g.brY = g.rows[3] + (w ? 31 : 25); g.outY = g.brY + (w ? 29 : 25); g.cb = g.outY + (w ? 20 : 17);
      if(v === 'slide'){ g.x0 = g.c0 + (w ? 74 : 37); g.x1 = g.c1 - (w ? 46 : 33); g.xc = g.c0 + (w ? 40 : 17); g.xl = g.c0 + (w ? 18 : 7); g.xr = g.c1 - (w ? 18 : 9); }
      else { g.x0 = g.c0 + (w ? 176 : 92); g.x1 = g.c1 - (w ? 64 : 26); g.xl = g.x0 - (w ? 34 : 17); g.xr = g.x1 + (w ? 34 : 17); g.xc = g.xl + (w ? 12 : 5); }
      g.barY = g.cb + 8; g.hd = (v === 'quiz' ? g.cb + 6 : g.barY + 50) + 14;
      g.jarT = g.hd + (w ? 25 : 22); g.leg = 20; g.plate = w ? 56 : 46; g.jarB = H - g.leg - g.plate;
      g.slot = Math.min((W - 2 * g.side - (w ? 20 : 8)) / 8, 168); g.jw = g.slot - (w ? 12 : W < 380 ? 2.5 : 5);
      g.jx = []; for(var i = 0; i < 8; i++) g.jx.push(W / 2 + (i - 3.5) * g.slot);
      g.cw = w ? Math.min(26, (g.jw - 8) / 3) : Math.min(14.5, (g.jw - (W < 380 ? 1 : 3)) / 3); g.ch = w ? 21 : 17;
      g.mx = w ? W / 2 + 232 : W - (W < 340 ? 46 : 62); g.my = g.barY + 22;
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600;
      var h = S.view === 'quiz' ? (ph ? 424 : 520) : vh - Math.min(top, vh * 0.36) - (ph ? 100 : 72), lo = S.view === 'quiz' ? 410 : S.view === 'slide' ? 486 : 470;
      scene.style.height = clamp(Math.round(h), ph ? lo : 520, 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H && G.v === S.view) return;
      var was = G; G = geo(W, H); P = PAL[dark() ? 'dark' : 'light'];
      dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); font = getComputedStyle(scene).fontFamily || 'sans-serif';
      G.cvT = Math.round(G.cb - 34); cv.style.top = G.cvT + 'px';
      [cv, air, cm].forEach(function(v){ var h = v === cm ? G.cb + 4 : v === cv ? H - G.cvT : H; v.width = Math.round(W * dpr); v.height = Math.round(h * dpr); v.style.width = W + 'px'; v.style.height = h + 'px'; }); mKey = '';
      back.setAttribute('viewBox', '0 0 ' + W + ' ' + H); back.setAttribute('width', W); back.setAttribute('height', H);
      SPR = {}; BEAD = {}; TWC = {}; pile = null; old = null; still = {}; drawBg();
      if(!was || !E.gx || was.W !== W || was.v !== S.view) E.gx = geneTo();
      gxAt = []; genes.forEach(function(h){ h.hide(S.view !== 'slide'); h.place(); });
      [[bar1, 'slide'], [bar2, 'read']].forEach(function(b){ b[0].hidden = S.view !== b[1]; b[0].style.top = G.barY + 'px'; b[0].classList.toggle('is-mid', G.wide || b[1] === 'read'); });
      paintJars(); if(cue.active()) cue.place(); go();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function see(e){
      if(!narrow()) return;
      requestAnimationFrame(function(){
        var vh = window.innerHeight, d = e.getBoundingClientRect().bottom + 8 - vh;
        if(d > 1 && scene.getBoundingClientRect().height < vh) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' });
      });
    }

    /* ---- the still parts: garden, the cell (or the notebook page), the bench, the two plants */
    function hill(y, a, w, f, fill){ var d = 'M0 ' + G.H, i; for(i = 0; i <= 30; i++) d += 'L' + n1(G.W * i / 30) + ' ' + n1(y + Math.sin(i / 30 * Math.PI * w + f) * a); return '<path d="' + d + 'L' + G.W + ' ' + G.H + 'Z" fill="' + fill + '"/>'; }
    function leaf(x, y, len, ang){ return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1(ang) + ') scale(' + (len / 30).toFixed(2) + ')"><path d="M0 0C5 -11 20 -13 30 -1C22 9 7 9 0 0Z" fill="url(#' + id + '-lf)" stroke="#3B6E22" stroke-width=".9"/><path d="M2 0C11 -2 20 -2 28 -1" fill="none" stroke="#DDF0BE" stroke-width="1" opacity=".7"/></g>'; }
    function plant(x, yT, yB, cls, dir){
      var pw = 27, o = '', h = yB - 44 - yT, i, n = 5;
      o += '<path d="M' + n1(x) + ' ' + n1(yB - 40) + 'C' + n1(x + 10 * dir) + ' ' + n1(yB - 40 - h * 0.35) + ' ' + n1(x - 10 * dir) + ' ' + n1(yB - 40 - h * 0.7) + ' ' + n1(x) + ' ' + n1(yT) + '" fill="none" stroke="#3B6E22" stroke-width="7" stroke-linecap="round"/><path d="M' + n1(x) + ' ' + n1(yB - 40) + 'C' + n1(x + 10 * dir) + ' ' + n1(yB - 40 - h * 0.35) + ' ' + n1(x - 10 * dir) + ' ' + n1(yB - 40 - h * 0.7) + ' ' + n1(x) + ' ' + n1(yT) + '" fill="none" stroke="#7DB946" stroke-width="3" stroke-linecap="round"/>';
      for(i = 0; i < n; i++){ var y = yB - 48 - h * (i + 0.2) / n, sd = i % 2 ? 1 : -1; o += leaf(x, y, 46 - i * 4, sd > 0 ? -24 : 204); }
      [[-0.36, 0.3], [0.42, 0.5]].forEach(function(q, j){ var fx = x + q[0] * 92, fy = yT + h * q[1]; o += '<path d="M' + n1(x) + ' ' + n1(fy + 30) + 'Q' + n1(fx) + ' ' + n1(fy + 26) + ' ' + n1(fx) + ' ' + n1(fy) + '" fill="none" stroke="#4E8A2C" stroke-width="3"/>' + flowerSvg(fx, fy, 19 - j, cls); });
      o += flowerSvg(x, yT, 25, cls);
      o += '<path d="M' + n1(x - pw) + ' ' + n1(yB - 42) + 'H' + n1(x + pw) + 'L' + n1(x + pw - 7) + ' ' + n1(yB) + 'H' + n1(x - pw + 7) + 'Z" fill="url(#' + id + '-pot)" stroke="#7A3A1C" stroke-width="1.5"/><rect x="' + n1(x - pw - 4) + '" y="' + n1(yB - 49) + '" width="' + (2 * pw + 8) + '" height="12" rx="3" fill="#D27B4C" stroke="#7A3A1C" stroke-width="1.5"/>';
      return o;
    }
    function drawBg(){
      var W = G.W, H = G.H, r = M.rng(7), i, o, cw = G.c1 - G.c0, ch = G.cb - 6;
      function lg(n, a, b, h){ return '<linearGradient id="' + id + '-' + n + '" x1="0" y1="0" x2="' + (h ? 1 : 0) + '" y2="' + (h ? 0 : 1) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      o = '<defs>' + lg('sky', P.sky0, P.sky1) + lg('wood', P.wood0, P.wood1) + lg('lf', '#8FC75A', '#4E8A2C') + lg('pot', '#D98A5C', '#A4532B', 1) + lg('pap', P.pap0, P.pap1) + '<radialGradient id="' + id + '-cyt" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="' + P.cyt0 + '"/><stop offset="1" stop-color="' + P.cyt1 + '"/></radialGradient></defs>';
      o += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + '-sky)"/>';
      var hor = G.side ? H * 0.5 : G.cb - 4;
      o += hill(hor, 12, 2.2, 0.4, P.h1) + hill(hor + 24, 9, 3.1, 2, P.h2) + hill(hor + 48, 5, 2.4, 1, P.h3);
      for(i = 0; i < (G.wide ? 26 : 12); i++){ var bx = W * (i + r() * 0.8) / (G.wide ? 26 : 12), bs = 7 + r() * 8; o += '<ellipse cx="' + n1(bx) + '" cy="' + n1(hor + 42) + '" rx="' + n1(bs) + '" ry="' + n1(bs * 1.15) + '" fill="' + P.bush + '" opacity=".8"/>'; }
      // the bench
      o += '<rect y="' + n1(G.jarB - 3) + '" width="' + W + '" height="' + n1(H - G.jarB + 4) + '" fill="url(#' + id + '-wood)"/><rect y="' + n1(G.jarB - 3) + '" width="' + W + '" height="6" fill="' + P.wood2 + '" opacity=".4"/>';
      for(i = 0; i < 3; i++) o += '<path d="M4 ' + n1(G.jarB + 18 + i * 22) + 'c' + n1(W * 0.3) + ' -5 ' + n1(W * 0.6) + ' 6 ' + n1(W - 8) + ' 0" fill="none" stroke="' + P.wood2 + '" stroke-width="1" opacity=".25"/>';
      if(G.side){ o += plant(G.side / 2 + 2, 62, G.jarB + 2, 7, 1) + plant(W - G.side / 2 - 2, 78, G.jarB + 2, 0, -1); }
      if(S.view === 'slide'){
        // one plant cell of the parent: wall, membrane, cytoplasm with a few small bodies and faint spindle fibers
        o += '<rect x="' + G.c0 + '" y="5" width="' + cw + '" height="' + ch + '" rx="' + (G.wide ? 40 : 24) + '" fill="' + P.wall + '" stroke="' + P.wall2 + '" stroke-width="2"/><rect x="' + (G.c0 + 5) + '" y="10" width="' + (cw - 10) + '" height="' + (ch - 10) + '" rx="' + (G.wide ? 35 : 19) + '" fill="url(#' + id + '-cyt)" stroke="' + P.wall2 + '" stroke-width="1.2"/>';
        for(i = 0; i < (G.wide ? 16 : 8); i++){ var gx = G.c0 + 22 + r() * (cw - 44), gy = r() < 0.5 ? 20 + r() * 14 : G.cb - 28 + r() * 14; o += '<ellipse cx="' + n1(gx) + '" cy="' + n1(gy) + '" rx="' + n1(4 + r() * 4) + '" ry="' + n1(2.5 + r() * 1.6) + '" transform="rotate(' + n1(r() * 60 - 30) + ' ' + n1(gx) + ' ' + n1(gy) + ')" fill="' + P.wall + '" opacity=".3"/>'; }
      } else {
        // a notebook page: the parent's chromosomes are not seen, they are worked out
        o += '<rect x="' + (G.c0 + 3) + '" y="9" width="' + cw + '" height="' + (ch - 1) + '" rx="10" fill="#000" opacity=".14"/><rect x="' + G.c0 + '" y="5" width="' + cw + '" height="' + ch + '" rx="10" fill="url(#' + id + '-pap)" stroke="' + P.wood2 + '" stroke-width="1.2"/>';
        for(i = 34; i < G.cb - 12; i += 19) o += '<path d="M' + (G.c0 + 2) + ' ' + i + 'H' + (G.c1 - 2) + '" stroke="' + P.line + '" stroke-width="1" opacity=".75"/>';
        var mx = G.x0 - (G.wide ? 52 : 25); o += '<path d="M' + mx + ' 6V' + (G.cb - 2) + '" stroke="' + P.pin + '" stroke-width="1.4"/>';
        if(G.wide) for(i = 24; i < G.cb - 12; i += 26) o += '<circle cx="' + (G.c0 + 16) + '" cy="' + i + '" r="5" fill="' + P.sky1 + '" stroke="' + P.wood2 + '" stroke-width="1"/>';
      }
      back.innerHTML = o;
    }

    /* ================================================================ what the jars and the map should look like now */
    function known(k){ return S.view === 'slide' || !!S.kn[k]; }
    // classes in the order of the jars; mirror pairs sit together once the parental pair is known
    function slots(){
      var o = S.order, A = S.pA;
      if(S.view === 'slide') return [7, 0, 3, 4, 5, 2, 6, 1];
      // "From a map to offspring": until it is answered the jars say nothing of their kind
      var b = S.p.jars; if(S.hide || (!S.kn.par && !S.kn.mid)) return b;
      function pr(c){ return c > 3 ? [c, 7 - c] : [7 - c, c]; }
      if(S.kn.mid) return [].concat(pr(A), pr(X.classOf(1, 0, 0, A, o)), pr(X.classOf(0, 1, 0, A, o)), pr(X.classOf(1, 1, 0, A, o)));
      var d = S.kn.dco ? X.flip(A, o[1]) : -1, rest = b.filter(function(c){ return c > 3 && c !== A && c !== 7 - A && c !== d && c !== 7 - d; });
      // the parental homolog is listed first, whichever class that is
      var out = pr(A); rest.forEach(function(c){ out = out.concat(pr(c)); }); return d > -1 ? out.concat(pr(d)) : out;
    }
    function listed(){ return S.view === 'slide' || known('mid') ? S.order : [0, 1, 2]; }
    // where each gene is drawn: to scale once both distances are known
    function geneTo(){
      if(S.view === 'slide') return S.at.map(function(v){ return xAt(v); });
      var o = listed(), f = 0.5, out = []; if(known('mid') && known('d1') && known('d2')) f = S.p.r1x / (S.p.r1x + S.p.r2x);
      out[o[0]] = G.x0; out[o[1]] = mix(G.x0, G.x1, clamp(f, G.wide ? 0.1 : 0.17, G.wide ? 0.9 : 0.83)); out[o[2]] = G.x1; return out;
    }
    function colTo(c){ return S.view === 'slide' || (S.kn.mid && !S.hide) || (S.kn.par && (c === S.pA || c === 7 - S.pA)) ? 1 : 0; }
    function rarePair(){ // the rarest of the four pairs, when one is clearly last
      if(S.view !== 'slide' || S.N < 20) return -1;
      var sl = slots(), v = [0, 1, 2, 3].map(function(k){ return S.counts[sl[2 * k]] + S.counts[sl[2 * k + 1]]; }), m = Math.min.apply(null, v);
      return v.filter(function(x){ return x === m; }).length > 1 ? -1 : v.indexOf(m);
    }

    /* ================================================================ drawing */
    var SPR = {}, BEAD = {}, TWC = {}, still = {}, pile = null, old = null, scale = null, drawn = [], boxes = null;
    function txt(c, t, x, y, size, o){
      o = o || {}; c.font = (o.it ? 'italic ' : '') + (o.w || 800) + ' ' + size + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'alphabetic';
      if(o.halo){ c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = P.halo; c.strokeText(t, x, y); }
      c.fillStyle = o.c || P.ink; c.fillText(t, x, y);
      if(boxes && c.globalAlpha > 0.5){ var w = c.measureText(t).width, l = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; boxes.push({ t: t, x: l, y: y - size * 0.74, w: w, h: size * 0.76, size: size }); }
    }
    function tw(t, size, w, it){ var k = t + '|' + size + '|' + w + (it || ''); if(TWC[k]) return TWC[k]; cx.font = (it ? 'italic ' : '') + (w || 800) + ' ' + size + 'px ' + font; return (TWC[k] = cx.measureText(t).width); }
    function pill(c, t, x, y, size, o){ var w = tw(t, size, 900) + (o.pad || 14), h = size + 8; x = clamp(x, (o.lo || 0) + w / 2, (o.hi || 1e5) - w / 2); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = o.bg; c.fill(); if(o.s){ c.lineWidth = 1.6; c.strokeStyle = o.s; c.stroke(); } txt(c, t, x, y + size * 0.36, size, { w: 900, c: o.c }); }

    /* One chromatid: a bent, shaded cord. pts: [[x, y]...]; q: homolog colors. */
    function cord(c, pts, q, h, a){
      function line(dy){ c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1] + dy); else c.moveTo(p[0], p[1] + dy); }); c.stroke(); }
      if(pts.length < 2) return; c.globalAlpha = a; c.lineJoin = 'round';
      c.strokeStyle = q.d; c.lineWidth = h; line(0); c.strokeStyle = q.m; c.lineWidth = h * 0.78; line(-h * 0.05); c.strokeStyle = q.l; c.lineWidth = h * 0.2; line(-h * 0.24); c.globalAlpha = 1;
    }
    function wob(x, row){ return Math.sin(x / 47 + row * 0.9) * (G.wide ? 1.6 : 1); }
    // sister chromatids come together at the centromere
    function pinch(x, row){ var d = (x - G.xc) / (G.wide ? 11 : 6.5); return Math.exp(-d * d) * (row % 2 ? -1 : 1) * (G.p - G.th * 0.72) / 2; }
    /* A whole chromatid in row `row`. or: homolog (0, 1) of each gene; k: 0 gray (not known yet) to 1 colored.
       path(x): extra y, for a crossover. */
    function strand(c, row, or, k, a, path, sw){
      var y0 = G.rows[row], gs = [0, 1, 2].sort(function(u, v){ return E.gx[u] - E.gx[v]; }), cuts = [G.xl], cols = [or[gs[0]]], i, x;
      for(i = 1; i < 3; i++) if(or[gs[i]] !== or[gs[i - 1]]){ cuts.push((E.gx[gs[i]] + E.gx[gs[i - 1]]) / 2); cols.push(or[gs[i]]); }
      if(sw){ cuts = [G.xl].concat(sw.xs); cols = cuts.map(function(u, j){ return (sw.s + j) % 2; }); }
      cuts.push(G.xr);
      function yAt(x){ return y0 + wob(x, row) + (S.view === 'slide' ? pinch(x, row) : 0) + (path ? path(x) : 0); }
      function seg(u, v){ var p = []; for(x = u; x < v; x += path || (S.view === 'slide' && x < G.xc + 34) ? 4 : 15) p.push([x, yAt(x)]); p.push([v, yAt(v)]); return p; }
      function ends(q){ [[G.xl, q[0]], [G.xr, q[1]]].forEach(function(e){ c.beginPath(); c.arc(e[0], yAt(e[0]), G.th / 2, 0, 7); c.fillStyle = e[1].d; c.fill(); c.beginPath(); c.arc(e[0], yAt(e[0]) - G.th * 0.05, G.th * 0.39, 0, 7); c.fillStyle = e[1].m; c.fill(); }); }
      c.lineCap = 'butt';
      if(k < 1){ c.globalAlpha = a; ends([GRAY, GRAY]); cord(c, seg(G.xl, G.xr), GRAY, G.th, a); }
      if(k > 0){ c.globalAlpha = a * k; ends([HOM[cols[0]], HOM[cols[cols.length - 1]]]); for(i = 0; i < cols.length; i++) cord(c, seg(cuts[i], cuts[i + 1]), HOM[cols[i]], G.th, a * k); }
      c.globalAlpha = 1; return yAt;
    }
    function bead(c, x, y, t, q, a, r){
      var k = t + q.m + r.toFixed(1), v = BEAD[k], sz = Math.ceil((2 * r + 4) * dpr);
      if(!v){ v = BEAD[k] = document.createElement('canvas'); v.width = v.height = sz; var p = v.getContext('2d'); p.scale(dpr, dpr); beadNow(p, sz / dpr / 2, sz / dpr / 2, t, q, r); }
      c.globalAlpha = a; c.drawImage(v, Math.round((x - v.width / dpr / 2) * dpr) / dpr, Math.round((y - v.height / dpr / 2) * dpr) / dpr, v.width / dpr, v.height / dpr); c.globalAlpha = 1;
    }
    function beadNow(c, x, y, t, q, r){
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = G.wide ? 2.2 : 1.8; c.strokeStyle = q.m; c.stroke();
      c.font = (t === '?' ? '' : 'italic ') + '900 ' + (r * 1.42) + 'px ' + font; c.textAlign = 'center'; c.fillStyle = q === GRAY ? '#4C585F' : q.ink; c.fillText(t, x, y + r * 0.48);
    }
    function origin(c){ return [0, 1, 2].map(function(g){ return X.bit(c, g) === X.bit(S.pA, g) ? 0 : 1; }); }

    function drawMap(c){
      var v = S.view, i, g;
      if(v === 'slide'){
        // a gene is one place on all four chromatids
        for(g = 0; g < 3; g++){ c.strokeStyle = P.soft; c.globalAlpha = 0.55; c.lineWidth = 1.6; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(E.gx[g], G.knobY + 18); c.lineTo(E.gx[g], G.brY - 4); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
        var o1 = one && one.t < 9 ? one : null, xo = o1 ? o1.xs : [], vx = E.xo;
        // the two inner chromatids trade places past each crossover: that is what the student sees as an X
        var sw = function(dir){ return !xo.length || !vx ? null : function(x){ var n = 0, j; for(j = 0; j < xo.length; j++){ var t = clamp((x - xo[j]) / (G.wide ? 22 : 15) + 0.5, 0, 1); t = t * t * (3 - 2 * t); n = j % 2 ? n - t : n + t; } return dir * n * vx * (G.rows[2] - G.rows[1]); }; };
        // once the exchange is done each of the two keeps its row, and only the one that went into the egg is gone
        var up = !!o1 && o1.t > o1.T.lift, bk = o1 ? clamp((o1.t - o1.T.end + 0.45) / 0.4, 0, 1) : 0, lv = up ? (o1.o.s ? 2 : 1) : -1;
        if(!o1){
          // nothing crosses over: the four chromatids stand still while the genes slide along them
          keep(c, 'cords', 'slide', 0, G.cb, function(q){ for(var w = 0; w < 4; w++){ var h = w > 1 ? 1 : 0; strand(q, w, [h, h, h], 1, 1); } kinet(q, 0); kinet(q, 3); });
          for(i = 0; i < 4; i++) for(g = 0; g < 3; g++) bead(c, E.gx[g], G.rows[i] + wob(E.gx[g], i) + pinch(E.gx[g], i), X.al(i < 2 ? 7 : 0, g), HOM[i < 2 ? 0 : 1], 1, G.r);
          brackets(c); return;
        }
        var ys = [strand(c, 0, [0, 0, 0], 1, 1), null, null, strand(c, 3, [1, 1, 1], 1, 1)];
        function inner(row, a, mixed){
          if(a <= 0) return; var h = row - 1, xs = mixed ? xo : [], y = strand(c, row, [h, h, h], 1, a, up ? null : sw(h ? -1 : 1), mixed ? { xs: xs, s: h } : null);
          for(var q = 0; q < 3; q++){ var hh = (h + xs.filter(function(x){ return x < E.gx[q]; }).length) % 2; bead(c, E.gx[q], y(E.gx[q]), X.al(hh ? 0 : 7, q), HOM[hh], a, G.r); }
        }
        if(!up){ inner(2, 1); inner(1, 1); } else [2, 1].forEach(function(w){ inner(w, (w === lv ? 0.16 : 1) * (1 - bk), true); inner(w, bk); });
        kinet(c, 0); kinet(c, 3);
        for(i = 0; i < 4; i += 3) for(g = 0; g < 3; g++) bead(c, E.gx[g], ys[i](E.gx[g]), X.al(i < 2 ? 7 : 0, g), HOM[i ? 1 : 0], 1, G.r);
        xo.forEach(function(x){ if(vx > 0.05 && !up){ c.globalAlpha = vx; c.lineWidth = 3; c.strokeStyle = P.amS; c.beginPath(); c.arc(x, (G.rows[1] + G.rows[2]) / 2, G.wide ? 19 : 15, 0, 7); c.stroke(); c.globalAlpha = 1; } });
      } else {
        // amber column: the middle gene, once it is known
        if(E.k.mid > 0.01){ var mx = E.gx[S.order[1]], w = G.r * 2 + (G.wide ? 14 : 9); c.globalAlpha = E.k.mid; rr(c, mx - w / 2, G.rows[0] - G.r - 5, w, G.rows[3] - G.rows[0] + 2 * G.r + 10, w / 2); c.fillStyle = P.amBg; c.fill(); c.lineWidth = 2; c.strokeStyle = P.amS; c.stroke(); c.globalAlpha = 1; }
        var lx = G.c0 + (G.wide ? 30 : 7), dA = X.flip(S.pA, S.order[1]), rowC = [S.pA, 7 - S.pA, dA, 7 - dA];
        [['parental', 0], ['doubles', 2]].forEach(function(l){ txt(c, l[0], lx, (G.rows[l[1]] + G.rows[l[1] + 1]) / 2 + 5, G.wide ? 16 : 12.5, { al: 'left', c: P.ink, w: 900 }); });
        for(i = 0; i < 4; i++){
          var kk = i < 2 ? E.k.par : E.k.dco, cc = i < 2 ? E.k.par : E.k.mid, y = G.rows[i];
          if(kk < 1) ghost(c, i, 1 - kk);
          if(kk > 0){ strand(c, i, origin(rowC[i]), cc, kk); for(g = 0; g < 3; g++) bead(c, E.gx[g], y + wob(E.gx[g], i), X.al(rowC[i], g), cc > 0.5 ? HOM[origin(rowC[i])[g]] : GRAY, kk, G.r); }
        }
        if(S.title){ var tz = G.wide ? 18 : 14, tl = tw(S.title, tz, 900), room = G.c1 - G.c0 - 16; if(tl > room){ tz *= room / tl; tl = room; } txt(c, S.title, Math.min((G.x0 + G.x1) / 2, G.c1 - 8 - tl / 2), G.wide ? 36 : 29, tz, { w: 900 }); }
      }
      brackets(c);
    }
    function kinet(c, row){ var y = (G.rows[row ? 2 : 0] + G.rows[row ? 3 : 1]) / 2, q = HOM[row ? 1 : 0]; c.beginPath(); c.ellipse(G.xc, y + wob(G.xc, row), G.wide ? 6 : 3.8, G.wide ? 7.5 : 5.6, 0, 0, 7); c.fillStyle = q.d; c.fill(); }
    function ghost(c, row, a){ c.globalAlpha = a * 0.75; rr(c, G.xl - 4, G.rows[row] - G.th / 2, G.xr - G.xl + 8, G.th, G.th / 2); c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeStyle = dark() ? '#9DB0B7' : '#8593A0'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; for(var g = 0; g < 3; g++) bead(c, E.gx[g], G.rows[row], '?', GRAY, a, G.r); }
    function dists(){ // distances as counted now
      var R1 = 0, R2 = 0, D = 0, n = 0; S.counts.forEach(function(x, c){ x = Math.round(E.cnt[c]); var k = X.kind(c, S.pA, S.order); n += x; if(k & 1) R1 += x; if(k & 2) R2 += x; if(k === 3) D += x; });
      return { n: n, d1: n ? R1 / n : null, d2: n ? R2 / n : null, out: n ? (R1 + R2 - 2 * D) / n : null, D: D };
    }
    function brackets(c){
      var v = S.view, o = S.order, d = v === 'slide' ? dists() : null, sz = G.wide ? 15 : 12, a, t;
      if(v !== 'slide' && E.k.mid < 0.02) return;
      [0, 1].forEach(function(i){
        var l = E.gx[o[i]], r = E.gx[o[i + 1]], mx = (l + r) / 2; if(r < l){ var z = l; l = r; r = z; }
        a = v === 'slide' ? 1 : E.k.mid;
        c.globalAlpha = a; c.strokeStyle = dark() ? '#8FB4FF' : P.blue; c.lineWidth = 2; c.beginPath(); c.moveTo(l + 2, G.brY - 5); c.lineTo(l + 2, G.brY + 5); c.moveTo(l + 2, G.brY); c.lineTo(r - 2, G.brY); c.moveTo(r - 2, G.brY - 5); c.lineTo(r - 2, G.brY + 5); c.stroke();
        var kk = v === 'slide' ? 1 : E.k[i ? 'd2' : 'd1'];
        t = v === 'slide' ? (d['d' + (i + 1)] == null ? '?' : X.cm(d['d' + (i + 1)]) + (r - l > 48 ? ' cM' : '')) : kk > 0.4 ? X.cm(i ? S.p.r2x : S.p.r1x) + ' cM' : '?';
        pill(c, t, mx, G.brY, sz, { bg: P.blueBg, c: P.blue, pad: r - l < 60 ? 5 : 14, s: kk > 0.4 ? P.blue : null }); c.globalAlpha = 1;
      });
      var xl = Math.min.apply(null, E.gx) + 2, xr = Math.max.apply(null, E.gx) - 2, y = G.outY;
      if(v === 'slide'){
        var nm = GN[o[0]].L + ' and ' + GN[o[2]].L, miss = d.n ? d.d1 + d.d2 - d.out : 0;
        c.strokeStyle = P.soft; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(xl, y - 5); c.lineTo(xl, y + 5); c.moveTo(xl, y); c.lineTo(xr, y); c.moveTo(xr, y - 5); c.lineTo(xr, y + 5); c.stroke(); c.setLineDash([]);
        pill(c, d.n ? nm + ' alone: ' + X.cm(d.out) + ' cM' + (miss > 0.00049 ? ', ' + X.cm(miss) + ' too short' : '') : nm + ' alone: ?', (xl + xr) / 2, y, G.wide ? 14 : 12, { bg: dark() ? '#DDE6EA' : '#F1F4F6', c: '#33424D', s: '#8593A0', lo: G.c0 + 8, hi: G.c1 - 8 });
      } else if(E.k.intf > 0.02){ c.globalAlpha = E.k.intf; pill(c, 'interference ' + S.p.ix, (xl + xr) / 2, y, sz, { bg: '#EFE8F2', c: '#574A5E', s: '#574A5E' }); c.globalAlpha = 1; }
    }

    /* ---- jars, piles, labels */
    function sprite(c, r){
      var k = c + '|' + r.toFixed(2); if(SPR[k]) return SPR[k];
      var v = document.createElement('canvas'), sz = Math.ceil((r * 2.3 + 2) * dpr), q = v.getContext('2d'); v.width = v.height = sz; q.scale(dpr, dpr); flower(q, sz / dpr / 2, sz / dpr / 2, r, c); return (SPR[k] = v);
    }
    function blit(c, v, x, y){ c.drawImage(v, x - v.width / dpr / 2, y - v.height / dpr / 2, v.width / dpr, v.height / dpr); }
    function scaleFor(){
      var top = 1, w = G.jw - 6, h = (G.jarB - G.jarT) - 12; S.counts.forEach(function(n, c){ top = Math.max(top, n, E.cnt[c]); });
      top = Math.max(top, 12); var d = Math.min(w / 2 - 0.5, G.wide ? 34 : 19), k = 0;
      while(k++ < 60){ if(Math.ceil(top / Math.max(1, Math.floor(w / d))) * d * 0.88 <= h) break; d *= 0.88; }
      return { d: d, cols: Math.max(1, Math.floor(w / d)), w: w };
    }
    // a pile is drawn round x = 0, so a jar can glide with it
    function spot(k){ var c = scale.cols, row = Math.floor(k / c), col = row % 2 ? c - 1 - k % c : k % c, pad = (scale.w - c * scale.d) / 2, sh = c > 1 ? Math.min(pad, scale.d * 0.25) * (row % 2 ? 1 : -1) : 0; return [-scale.w / 2 + pad + (col + 0.5) * scale.d + sh, G.jarB - 4 - scale.d * 0.5 - row * scale.d * 0.88]; }
    function piles(){
      var sc = scaleFor(), c, k;
      if(!scale || !pile || Math.abs(sc.d - scale.d) > 1e-6 || sc.cols !== scale.cols){ if(pile && !K.reduced()) old = { c: pile, n: drawn, s: scale, t: 0 }; scale = sc; pile = []; drawn = []; }
      for(c = 0; c < 8; c++){
        var n = Math.round(E.cnt[c]); if(drawn[c] === n && pile[c]) continue;
        var v = pile[c], h = G.jarB - G.jarT + 4, from = drawn[c] || 0;
        if(!v){ v = pile[c] = document.createElement('canvas'); v.width = Math.ceil(G.slot * dpr); v.height = Math.ceil(h * dpr); from = 0; }
        var p = v.getContext('2d'); p.setTransform(dpr, 0, 0, dpr, G.slot / 2 * dpr, -G.jarT * dpr);
        // a shorter pile: wipe its top rows and draw the two that stay again
        if(n < from){ var rw = Math.floor(n / scale.cols); p.clearRect(-G.slot / 2, G.jarT, G.slot, rw > 1 ? G.jarB - 4 - scale.d - (rw - 2) * scale.d * 0.88 - G.jarT : h); from = Math.max(0, (rw - 1) * scale.cols); }
        var sp = sprite(c, scale.d * 0.5); for(k = from; k < n; k++){ var q = spot(k); blit(p, sp, q[0], q[1]); }
        drawn[c] = n;
      }
    }
    function keep(c, name, key, y, h, draw){
      var k = still[name] || (still[name] = {}), v = k.v;
      if(boxes || k.key !== key){ k.key = key; k.ok = false; draw(c); return; }
      if(!k.ok){
        if(!v) v = k.v = document.createElement('canvas');
        v.width = Math.round(G.W * dpr); v.height = Math.ceil(h * dpr); var q = v.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, -y * dpr); draw(q); k.ok = true;
      }
      c.drawImage(v, 0, y, v.width / dpr, v.height / dpr);
    }
    function jarX(c){ var u = E.sx[c], i = clamp(Math.floor(u), 0, 7), f = u - i; return i >= 7 ? G.jx[7] : mix(G.jx[i], G.jx[i + 1], f); }
    function cells(c, x, y, cls, k, cw, ch, a){
      // the gamete's chromosome as a short label: three alleles, each in the color of the homolog it came from
      var or = origin(cls), f = Math.min(ch * 0.74, cw * 1.02), g;
      c.globalAlpha = a; rr(c, x - cw * 1.5, y - ch / 2, cw * 3, ch, ch * 0.4); c.fillStyle = '#E6EBEE'; c.fill();
      if(k > 0){ c.save(); rr(c, x - cw * 1.5, y - ch / 2, cw * 3, ch, ch * 0.4); c.clip(); for(g = 0; g < 3; g++){ c.globalAlpha = a * k; c.fillStyle = HOM[or[g]].m; c.fillRect(x + (E.lab[g] - 1) * cw - cw / 2 - 0.3, y - ch / 2, cw + 0.6, ch); } c.restore(); }
      for(g = 0; g < 3; g++){ c.globalAlpha = a; txt(c, X.al(cls, g), x + (E.lab[g] - 1) * cw - f * 0.07, y + f * 0.36, f, { it: true, w: 900, c: k > 0.5 ? '#fff' : '#1F2A33' }); }
      c.globalAlpha = 1;
    }
    function heads(){
      var v = S.view, o = S.order, L = function(g){ return GN[g].L; };
      if(v === 'slide') return [['parental', 'no crossover']].concat([0, 1, 2].map(function(g){ return [L(g) + ' swapped', o[1] === g ? '2 crossovers' : '1 crossover']; }));
      if(S.hide) return [];
      if(S.kn.mid) return [['parental', 'no crossover'], [L(o[0]) + ' to ' + L(o[1]), '1 crossover'], [L(o[1]) + ' to ' + L(o[2]), '1 crossover'], ['doubles', '2 crossovers']];
      return [S.kn.par ? ['parental', 'most common'] : null, null, null, S.kn.dco ? ['doubles', 'rarest'] : null];
    }
    // only the filled part of a pile is copied
    function pileAt(c, v, x, n, sc){
      if(!v || !n) return; var h = G.jarB - G.jarT + 4, t = Math.min(h, Math.ceil(n / sc.cols) * sc.d * 0.88 + sc.d * 0.3 + 10), sy = Math.max(0, Math.floor((h - t) * dpr)), sh = v.height - sy;
      c.drawImage(v, 0, sy, v.width, sh, x - G.slot / 2, G.jarT + sy / dpr, v.width / dpr, sh / dpr);
    }
    function drawJars(c){
      var i, k, h = G.jarB - G.jarT, w = G.jw, hd = heads();
      var am = S.view === 'slide' ? rarePair() : -1, key = [hd.map(function(q){ return q && q.join(); }), am, [E.rare, E.rx].concat(E.sx, E.dim, E.col, E.lab).map(function(v){ return v.toFixed(3); }), S.pA].join('|');
      // the jars, their names and labels change only now and then; the flowers and the counts change all the time
      keep(c, 'jars', key, G.cvT, G.H - G.cvT, function(c){
        if(E.rare > 0.02){ var x0 = mix(G.jx[0], G.jx[6], E.rx / 3) - G.slot / 2 + 1; c.globalAlpha = E.rare; rr(c, x0, G.hd - 17, G.slot * 2 - 2, G.H - G.leg - G.hd + 18, 12); c.fillStyle = P.amBg; c.fill(); c.lineWidth = 2.5; c.strokeStyle = P.amS; c.stroke(); c.globalAlpha = 1; }
        hd.forEach(function(q, j){
          if(!q) return; var hx = (G.jx[2 * j] + G.jx[2 * j + 1]) / 2, on = am === j, col = on ? '#3A2400' : P.ink;
          txt(c, q[0], hx, G.hd, G.wide ? 16 : 13.5, { w: 900, c: col, halo: !on }); txt(c, q[1], hx, G.hd + (G.wide ? 17 : 15), G.wide ? 13.5 : 11.5, { w: 800, c: on ? '#3A2400' : P.soft, halo: !on });
        });
        for(var i = 0; i < 8; i++){
          var x = jarX(i), l = x - w / 2, rd = Math.min(12, w / 4), a = 1 - 0.5 * E.dim[i];
          c.globalAlpha = a; rr(c, l, G.jarT + 5, w, h - 5, rd); c.fillStyle = P.glass; c.fill();
          c.strokeStyle = P.glassS; c.lineWidth = 2; c.beginPath(); c.moveTo(l, G.jarT + 5); c.lineTo(l, G.jarB - rd); c.quadraticCurveTo(l, G.jarB, l + rd, G.jarB); c.lineTo(l + w - rd, G.jarB); c.quadraticCurveTo(l + w, G.jarB, l + w, G.jarB - rd); c.lineTo(l + w, G.jarT + 5); c.stroke();
          rr(c, l - 1.5, G.jarT + 1, w + 3, 6, 3); c.fillStyle = P.glass; c.fill(); c.lineWidth = 1.5; c.stroke();
          var py = G.jarB + 6, ph = G.plate - 8; rr(c, l, py, w, ph, 6); c.fillStyle = P.plate; c.fill(); c.lineWidth = 1.2; c.strokeStyle = P.wood2; c.stroke();
          cells(c, x, py + 4 + G.ch / 2, i, E.col[i], G.cw, G.ch, a);
        }
        c.globalAlpha = 1;
      });
      for(i = 0; i < 8; i++){
        var x = jarX(i), l = x - w / 2, a = 1 - 0.5 * E.dim[i];
        if(old){ c.globalAlpha = a * (1 - old.t); pileAt(c, old.c[i], x, old.n[i], old.s); c.globalAlpha = a * old.t; } else c.globalAlpha = a;
        pileAt(c, pile && pile[i], x, drawn[i], scale);
        c.globalAlpha = a * (dark() ? 0.2 : 0.55); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = G.wide ? 3 : 2; c.beginPath(); c.moveTo(l + w * 0.13 + 1, G.jarT + 16); c.lineTo(l + w * 0.13 + 1, G.jarB - 14); c.stroke(); c.lineCap = 'butt';
        c.globalAlpha = a; txt(c, S.hide ? '?' : X.num(Math.round(E.cnt[i])), x, G.jarB + G.plate - 2 - (G.wide ? 6 : 4.5), G.wide ? 19 : 14.5, { w: 900, c: P.plateInk });
        if(S.hl && S.hl.indexOf(i) > -1){ rr(c, x - G.slot / 2 + 1, G.jarT - 4, G.slot - 2, G.H - G.leg - G.jarT + 3, 10); c.lineWidth = 3; c.strokeStyle = dark() ? '#8FB4FF' : P.blue; c.stroke(); }
        c.globalAlpha = 1;
      }
      if(S.view === 'slide' && E.rare > 0.5){ var rx = (G.jx[0] * (1 - E.rx / 3) + G.jx[6] * E.rx / 3) + G.slot / 2; pill(c, 'rarest', rx, G.jarT + (G.wide ? 26 : 22), G.wide ? 14 : 12.5, { bg: P.amS, c: '#2A1800' }); }
      txt(c, S.view === 'quiz' && S.p.type === 'back' ? X.num(S.p.N) + ' offspring expected' : X.num(E.cnt.reduce(function(u, v){ return u + Math.round(v); }, 0)) + ' offspring' + (S.view === 'slide' && S.N >= MAXN ? ', full' : ''), G.W / 2, G.H - 6, 12.5, { c: P.leg });
      if(G.side){ txt(c, 'parent', G.side / 2 + 2, G.H - 40, 14, { c: P.leg, w: 900 }); txt(c, 'tester', G.W - G.side / 2 - 2, G.H - 40, 14, { c: P.leg, w: 900 }); txt(c, 'r d t / r d t', G.W - G.side / 2 - 2, G.H - 22, 13, { c: P.leg, it: true }); if(S.view === 'slide') txt(c, 'R D T / r d t', G.side / 2 + 2, G.H - 22, 13, { c: P.leg, it: true }); }
      else if(S.view === 'slide' && !one){ flower(c, G.mx, G.my - 8, 13, 0); txt(c, 'tester rdt', G.mx, G.my + 19, 12, { halo: true }); }
    }

    /* ---- what flies: one offspring made slowly, many made fast, numbers on their way to the map */
    var one = null, fly = [], queue = 0, gap = 0, rain = 0.011, tok = [];
    function mini(c, x, y, w, h, cls, gr, a, u){
      // a chromatid leaving the cell (u = 0, full length) becomes the short chromosome in the egg (u = 1)
      var gs = S.order, or = origin(cls), L = mix(G.xr - G.xl, w, u), hh = mix(G.th, h, u), p = gs.map(function(g, i){ return mix((E.gx[g] - (G.xl + G.xr) / 2), (i - 1) * w / 3.1, u); }), l = -L / 2, j;
      c.save(); c.translate(x, y); c.globalAlpha = a; rr(c, -L / 2, -hh / 2, L, hh, hh / 2); c.save(); c.clip();
      for(j = 0; j < 3; j++){ var r = j < 2 ? (p[j] + p[j + 1]) / 2 : L / 2; c.fillStyle = gr ? '#8B969D' : HOM[or[gs[j]]].m; c.fillRect(l - 0.5, -hh / 2, r - l + 1, hh); c.fillStyle = gr ? '#C5CDD1' : HOM[or[gs[j]]].l; c.fillRect(l - 0.5, -hh * 0.32, r - l + 1, hh * 0.16); l = r; }
      c.restore();
      gs.forEach(function(g, i){ bead(c, p[i], 0, X.al(cls, g), gr ? GRAY : HOM[or[g]], a, mix(G.r, 8.2, u)); }); c.restore(); c.globalAlpha = 1;
    }
    function killOne(){ settle(); if(one){ var o = one; one = null; E.xo = 0; if(!o.landed){ EX.off.push(o.o); recount(true); } } }
    function makeOne(){
      if(EX.off.length + queue + fly.length >= MAXN) return;
      killOne(); var m = X.mapOf(S.at), o = X.draw(EX.rnd), c = X.classAt(o, m), r = EX.rnd, xs = [];
      if(K.reduced()){ EX.off.push(o); recount(true); soft(); say('One offspring: ' + X.text(c, m.order) + '.'); return; }
      [o.u < m.r1, o.v < m.r2].forEach(function(y, i){ var l = xAt(S.at[m.order[i]]), rr2 = xAt(S.at[m.order[i + 1]]), pd = Math.min(22, (rr2 - l) * 0.46); if(y) xs.push(mix(l + pd, rr2 - pd, r())); });
      var t0 = xs.length ? 0.95 : 0.3;
      one = { o: o, c: c, xs: xs, t: 0, T: { lift: t0, meet: t0 + 0.85, pol: t0 + 1.35, pop: t0 + 1.7, land: t0 + 2.45, end: t0 + 2.6 } };
      say('One offspring, ' + (xs.length ? xs.length + (xs.length > 1 ? ' crossovers' : ' crossover') : 'no crossover') + ': ' + X.text(c, m.order) + '.'); go();
    }
    function makeMany(k){
      k = Math.min(k, MAXN - EX.off.length - queue - fly.length - (one ? 1 : 0)); if(k <= 0) return;
      if(K.reduced()){ while(k--) EX.off.push(X.draw(EX.rnd)); recount(true); soft(); saySlide(); return; }
      queue += k; gap = 0; rain = Math.min(0.011, 1.1 / queue); paintBar(); go();
    }
    function drawOne(c){
      var o = one, t = o.t, Q = o.T, w = G.wide ? 78 : 66, y1 = G.rows[o.o.s ? 2 : 1], x0 = (G.xl + G.xr) / 2;
      // a resolved chromatid keeps its place: row 2 when its left end is purple, row 3 when orange
      if(t < Q.lift){ if(t > 0.1) pill(c, o.xs.length ? (o.xs.length > 1 ? '2 crossovers' : '1 crossover') : 'no crossover', G.mx, G.my, G.wide ? 15 : 13, { bg: '#0B1B33', c: '#fff', hi: G.W - 4 }); return; }
      if(t < Q.pop){
        var u = ease((t - Q.lift) / (Q.meet - Q.lift)), x = mix(x0, G.mx - (t > Q.pol ? 0 : 0), u), y = mix(y1, G.my, u), eg = clamp((u - 0.45) / 0.5, 0, 1), jn = clamp((t - Q.pol) / (Q.pop - Q.pol), 0, 1);
        if(t > Q.meet){ var v = ease((t - Q.meet) / (Q.pol - Q.meet)), px = mix(G.side ? G.W - G.side / 2 : G.W - 20, G.mx, v), py = mix(G.side ? 78 : G.my - 70, G.my - (1 - jn) * 34, v); c.globalAlpha = clamp((t - Q.meet) * 6, 0, 1); c.beginPath(); c.ellipse(px, py, 37, 15, 0, 0, 7); c.fillStyle = '#F6CF6A'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#A8720C'; c.stroke(); mini(c, px, py, 56, 10, 0, true, c.globalAlpha, 1); }
        if(eg){ c.globalAlpha = eg; c.beginPath(); c.ellipse(x, y, w / 2 + 13, 18, 0, 0, 7); c.fillStyle = '#FBEBDD'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#B98A6A'; c.stroke(); c.globalAlpha = 1; }
        mini(c, x, y, w, 11, o.c, false, 1, u); return;
      }
      var f = clamp((t - Q.pop) / 0.22, 0, 1), d = clamp((t - Q.pop - 0.2) / (Q.land - Q.pop - 0.2), 0, 1), R = scale ? scale.d * 0.5 : 8, sp = spot(Math.round(E.cnt[o.c])), tx = jarX(o.c) + sp[0], big = G.wide ? 24 : 19;
      if(t < Q.land){ if(f < 1){ c.globalAlpha = 1 - f; c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(G.mx, G.my, 18 + f * 26, 0, 7); c.stroke(); c.globalAlpha = 1; }
        var e2 = ease(d), top = G.jarT - 12, yy = d < 0.5 ? mix(G.my, top, ease(d * 2)) : mix(top, sp[1], Math.pow((d - 0.5) * 2, 1.6)), xx = mix(G.mx, tx, ease(Math.min(1, d * 2))); flower(c, xx, yy, mix(big * (0.5 + 0.5 * f), Math.max(R, 4), e2), o.c); }
    }
    function drawFly(c){
      fly.forEach(function(f){ var m = X.mapOf(S.at), k = X.classAt(f.o, m), u = f.t / f.T, sp = spot(Math.round(E.cnt[k])), x0 = G.W / 2 + f.x, x = mix(x0, jarX(k) + sp[0], ease(Math.min(1, u * 1.5))), y = mix(G.cb - 8, sp[1], u * u); blit(c, sprite(k, Math.max(4, scale.d * 0.5)), x, y); });
    }
    function drawTok(c){ tok.forEach(function(k){ if(k.t < 0) return; var u = ease(k.t), x = mix(k.x0, k.x1, u), y = mix(k.y0, k.y1, u) - Math.sin(u * Math.PI) * 18; c.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1; pill(c, k.s, x, y, G.wide ? 15 : 13, { bg: k.bg || P.blueBg, c: k.c || P.blue, s: k.c || P.blue }); c.globalAlpha = 1; }); }

    /* ================================================================ the loop: every shown value eases to its true one */
    var raf = 0, last = 0, moved = false, words = false, gxAt = [];
    function go(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now){
      raf = 0; if(!G || !E.gx) return;
      var dt = last ? Math.min(one ? 0.05 : 0.1, (now - last) / 1000) : 0.016, mv = false, i, red = K.reduced(); last = now;
      function to(v, t, sp, eps){ if(red) return t; if(Math.abs(t - v) < (eps || 0.004)) return t; mv = true; return v + (t - v) * (1 - Math.exp(-dt * sp)); }
      // several moves of a finger in one frame are one count
      if(moved){ moved = false; if(S.view === 'slide') recount(true, true); }
      if(queue){ gap -= dt; while(queue && gap <= 0){ fly.push({ o: X.draw(EX.rnd), t: 0, T: 0.55 + EX.rnd() * 0.15, x: (EX.rnd() - 0.5) * G.slot * 3 }); queue--; gap += rain; } mv = true; }
      if(fly.length){ var nl = 0; fly = fly.filter(function(f){ f.t += dt; if(f.t >= f.T){ EX.off.push(f.o); nl++; return false; } return true; }); mv = true; if(nl) recount(true, true); if(!fly.length && !queue){ saySlide(); paintBar(); } }
      if(one){ mv = true; one.t += dt; var T1 = one.T; E.xo = one.xs.length ? clamp((one.t - 0.12) / 0.5, 0, 1) * (one.t > T1.end - 0.5 ? 1 - clamp((one.t - T1.end + 0.5) / 0.2, 0, 1) : 1) : 0; if(one.t >= T1.land && !one.landed){ one.landed = true; EX.off.push(one.o); recount(true, true); } if(one.t >= T1.end){ one = null; E.xo = 0; } }
      var sl = slots(), gt = geneTo(), li = listed(), rp = rarePair();
      tok = tok.filter(function(k){ k.t += dt / 0.75; return k.t < 1; }); if(tok.length) mv = true;
      for(i = 0; i < 8; i++){
        E.cnt[i] = Math.abs(S.counts[i] - E.cnt[i]) < 1.01 ? S.counts[i] : to(E.cnt[i], S.counts[i], 11, 0.5); E.sx[i] = to(E.sx[i], sl.indexOf(i), 8); E.col[i] = to(E.col[i], colTo(i), 9); E.dim[i] = to(E.dim[i], S.hl && S.hl.indexOf(i) < 0 ? 1 : 0, 9);
      }
      for(i = 0; i < 3; i++){ E.gx[i] = to(E.gx[i], gt[i], genes[i].dragging() ? 40 : 14, 0.2); E.lab[i] = to(E.lab[i], li.indexOf(i), 10); }
      ['par', 'dco', 'mid', 'd1', 'd2', 'intf'].forEach(function(k){ var t = S.kn[k] ? 1 : 0; if(t && tok.some(function(q){ return q.k === k && q.t < 0.8; })) t = 0; E.k[k] = to(E.k[k], t, 7); });
      E.rare = to(E.rare, rp > -1 ? 1 : 0, 9); if(rp > -1) E.rx = E.rare < 0.05 ? rp : to(E.rx, rp, 10);
      if(S.view === 'slide') genes.forEach(function(h, i){ if(gxAt[i] !== E.gx[i]){ gxAt[i] = E.gx[i]; h.place(); } });
      if(old){ old.t += dt / 0.2; if(old.t >= 1 || red) old = null; else mv = true; }
      piles(); if(old) mv = true;
      paint();
      // text on the page last, so nothing above has to lay the page out twice
      if(words){ words = false; paintBar(); causeSlide(); }
      if(mv && !raf) raf = requestAnimationFrame(tick);
    }
    function paint(){
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(dpr, 0, 0, dpr, 0, -G.cvT * dpr);
      if(boxes) boxes.length = 0;
      // the map has its own canvas, drawn again only when something on it changed
      var d = S.view === 'slide' ? dists() : null, k = [S.view, S.title, S.pA, S.order, d && [d.n, d.d1, d.d2, d.D], E.gx.map(n1), Object.keys(E.k).map(function(q){ return E.k[q].toFixed(2); }), one ? one.t : ''].join('|');
      if(k !== mKey || boxes){ mKey = k; mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, cm.width, cm.height); mc.setTransform(dpr, 0, 0, dpr, 0, 0); drawMap(mc); }
      drawJars(cx); if(fly.length) drawFly(cx);
      if(airOn || one || tok.length){ ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, air.width, air.height); ax.setTransform(dpr, 0, 0, dpr, 0, 0); airOn = false; if(one){ airOn = true; drawOne(ax); } if(tok.length){ airOn = true; drawTok(ax); } }
    }
    // reduced motion: a change is a short fade
    function soft(){ if(K.reduced()) [cv, cm].forEach(function(v){ v.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 240 }); }); }
    var sayT = 0, ariaT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }

    /* ================================================================ tab 1: slide the genes */
    function recount(quiet, inLoop){
      var m = X.mapOf(S.at), c = [0, 0, 0, 0, 0, 0, 0, 0]; EX.off.forEach(function(o){ c[X.classAt(o, m)]++; });
      S.counts = c; S.N = EX.off.length; S.order = m.order; S.pA = 7; if(inLoop) words = true; else { paintBar(); causeSlide(); } clearTimeout(ariaT); ariaT = setTimeout(aria, 150); refLater(); if(!inLoop) go();
    }
    function slid(){ moved = true; go(); }
    function settle(){ if(moved){ moved = false; recount(true); } }
    function paintBar(){
      var left = MAXN - EX.off.length - queue - fly.length;
      bar1.querySelectorAll('button').forEach(function(b){ var k = +b.getAttribute('data-k'); b.setAttribute('aria-disabled', String(k ? left < 1 : !EX.off.length && !queue && !fly.length)); });
    }
    function chips(l){ return l.map(function(x, i){ return (i ? '<span class="tk2-cz-a" aria-hidden="true">' + (x[2] || '→') + '</span>' : '') + '<span class="tk2-cz is-' + x[1] + '">' + x[0] + '</span>'; }).join(''); }
    function setCause(h){ if(cause.innerHTML !== h) cause.innerHTML = h; }
    function causeSlide(){
      if(S.view !== 'slide') return; var g = GN[S.order[1]].L, r = rarePair(), n = S.counts[X.flip(7, S.order[1])] + S.counts[X.flip(0, S.order[1])];
      setCause(chips([['<b><i>' + g + '</i></b> in the middle', 'mid'], ['2 crossovers swap only <i>' + g + '</i>', 'x'], [S.N < 20 ? 'make more offspring to see it' : r === 1 + S.order[1] ? 'rarest: <b>' + n + '</b> of ' + X.num(S.N) : S.N < MAXN ? 'not the rarest by chance: make more' : 'not the rarest here, by chance', 'rare']]));
    }
    function saySlide(){ var d = X.analyse(S.counts), o = S.order, R1 = 0, R2 = 0; if(S.view !== 'slide') return; S.counts.forEach(function(x, c){ var k = X.kind(c, 7, o); if(k & 1) R1 += x; if(k & 2) R2 += x; }); say('Order ' + o.map(function(g){ return GN[g].L; }).join(', ') + '. ' + (S.N ? S.N + ' offspring. ' + GN[o[0]].L + ' to ' + GN[o[1]].L + ' ' + X.cm(R1 / S.N) + ', ' + GN[o[1]].L + ' to ' + GN[o[2]].L + ' ' + X.cm(R2 / S.N) + ' centimorgans. ' + 'Only ' + GN[o[1]].L + ' swapped: ' + (S.counts[X.flip(7, o[1])] + S.counts[X.flip(0, o[1])]) + '.' : 'No offspring yet.')); }

    /* ================================================================ tab 2: read the counts, one press a step */
    function prep(p){ p.r1x = p.a ? p.a.r1 : p.r1; p.r2x = p.a ? p.a.r2 : p.r2; p.ix = p.a ? X.dec(p.a.interf, 2) : String(p.I); return p; }
    function load(p){ S.p = p; S.pA = p.pA; S.order = p.order; S.counts = p.counts ? p.counts.slice() : [0, 0, 0, 0, 0, 0, 0, 0]; S.N = p.N; S.kn = {}; S.hl = null; S.pick = []; S.hide = false; }
    function cross(seed){ return prep(X.generate(M.rng(seed), 'steps')); }
    function newCross(seed){ EX.p = cross(seed || 1 + Math.floor(Math.random() * 1e8)); EX.step = 0; load(EX.p); E.cnt = E.cnt.map(function(){ return 0; }); setStep(0); soft(); say('A new cross with ' + EX.p.N + ' offspring.'); }
    function knUpTo(n){ var o = {}; X.STEPS.forEach(function(k, i){ if(i < n) o[k] = true; }); return o; }
    function titleOf(p, n){
      var a = p.a, o = a.order.map(function(g){ return GN[g].L; });
      return ['What is the map behind these counts?', 'The two largest classes are parental.', 'The two smallest are double crossovers.', 'Only ' + GN[a.mid].L + ' differs, so ' + GN[a.mid].L + ' is in the middle.', o[0] + ' to ' + o[1] + ' is ' + X.cm(a.r1) + ' cM.', o[1] + ' to ' + o[2] + ' is ' + X.cm(a.r2) + ' cM.', 'Interference is ' + p.ix + '.'][n];
    }
    function hlOf(p, n){ var a = p.a; return n === 1 ? a.par : n === 2 ? a.dco : n === 3 ? [a.pA, X.flip(a.pA, a.mid)] : n === 4 ? X.recClasses(p.counts, a, 1) : n === 5 ? X.recClasses(p.counts, a, 2) : n === 6 ? a.dco : null; }
    // numbers (or classes) leave their jars for the map
    function send(p, n){
      if(K.reduced() || !G) return; var k = X.STEPS[n - 1], o = p.order, ty = n < 3 ? G.rows[n === 1 ? 0 : 2] + G.p / 2 : n < 6 ? G.brY : G.outY, l = n === 3 ? [] : hlOf(p, n) || [];
      var i = n - 4, g = geneTo(), tx = n === 4 || n === 5 ? (g[o[i]] + g[o[i + 1]]) / 2 : (G.x0 + G.x1) / 2;
      l.forEach(function(c, j){ tok.push({ k: k, t: -j * 0.12 - 0.15, s: n < 3 ? X.text(c, listed()) : String(p.counts[c]), x0: jarX(c), y0: G.jarB + 30, x1: tx, y1: ty + (n < 3 ? (j ? G.p / 2 : -G.p / 2) : 0), bg: n < 3 ? '#fff' : null, c: n < 3 ? '#33424D' : null }); });
    }
    var NEXT = ['Next: parental', 'Next: doubles', 'Next: middle gene', 'Next: first distance', 'Next: second distance', 'Next: interference', 'Start again'];
    function setStep(n, user){
      var fw = n === EX.step + 1; EX.step = clamp(n, 0, 6); n = EX.step; var p = EX.p, a = p.a;
      tok = []; if(user && fw) send(p, n);
      S.kn = knUpTo(n); S.hl = hlOf(p, n); S.title = titleOf(p, n);
      var bt = bar2.querySelectorAll('button'); bt[0].setAttribute('aria-disabled', String(!n)); bt[1].textContent = NEXT[n];
      var near = X.diff(a.pA, a.dco[0]).length === 1 ? a.dco[0] : a.dco[1];
      setCause(chips([
        [['<b>' + X.num(p.N) + '</b> offspring', 'x'], ['8 classes', 'x'], ['1 map', 'd']],
        [['no crossover is most common', 'x'], ['<b>' + p.counts[a.par[0]] + ' + ' + p.counts[a.par[1]] + '</b> are parental', 'mid']],
        [['two crossovers are rare', 'x'], ['<b>' + p.counts[a.dco[0]] + ' + ' + p.counts[a.dco[1]] + '</b> are doubles', 'rare']],
        [['parental ' + X.html(a.pA), 'x'], ['double ' + X.html(near), 'rare', 'and'], ['<b>' + X.gene(a.mid) + '</b> changed, so it is in the middle', 'mid']],
        [['1 crossover + doubles', 'x'], ['<b>' + X.distLine(p, 1).replace(/ = .* = /, ' = ') + '</b>', 'd']],
        [['1 crossover + doubles', 'x'], ['<b>' + X.distLine(p, 2).replace(/ = .* = /, ' = ') + '</b>', 'd']],
        [['expected ' + X.dec(a.r1, 4) + ' × ' + X.dec(a.r2, 4) + ' × ' + X.num(a.N) + ' = <b>' + X.dec(a.expD, 1) + '</b>', 'x'], ['seen <b>' + a.D + '</b>', 'rare'], ['1 − ' + a.D + ' ÷ ' + X.dec(a.expD, 1) + ' = <b>' + p.ix + '</b>', 'i']]
      ][n]));
      aria(); refLater(); if(user){ soft(); say(S.title + ' ' + cause.textContent); see(cause); } go();
    }
    function setTab(v, user){
      EX.tab = v; if(tabs.value() !== v) tabs.value(v);
      killOne(); fly = []; queue = 0; tok = []; one = null; E.xo = 0; S.view = v; S.hl = null; S.title = ''; S.hide = false; S.kn = {}; S.pick = []; pile = null; old = null;
      head.purpose(v === 'slide' ? 'Which gene is in the middle?' : 'From eight counts to a map');
      if(v === 'slide'){ S.at = EX.at; S.p = null; } else { if(!EX.p) EX.p = cross(256); load(EX.p); }
      E.gx = null; layout(true); if(!E.gx) return;
      if(v === 'slide'){ recount(); genes.forEach(function(h, i){ h.value(S.at[i]); }); } else setStep(EX.step);
      snapSlots(); if(user && !K.reduced()) scene.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      cue.hide(false); cueShow(); if(user) T.event('genetics-tool-tab', { tool: 'three-point-mapper', tab: v });
    }
    function snapSlots(){ var sl = slots(), li = listed(); E.sx = E.sx.map(function(x, c){ return sl.indexOf(c); }); E.lab = E.lab.map(function(x, g){ return li.indexOf(g); }); E.col = E.col.map(function(x, c){ return colTo(c); }); E.gx = geneTo(); ['par', 'dco', 'mid', 'd1', 'd2', 'intf'].forEach(function(k){ E.k[k] = S.kn[k] ? 1 : 0; }); E.rare = 0; E.dim = E.dim.map(function(){ return 0; }); go(); }

    function aria(){
      clearTimeout(ariaT); if(S.view !== 'slide' && !S.p) return;
      var t; if(S.view === 'slide') t = 'A chromosome pair of one parent with the genes in the order ' + S.order.map(function(g){ return GN[g].L; }).join(', ') + '. ';
      else t = 'A notebook page for the map. ' + (S.kn.mid ? 'Order ' + S.order.map(function(g){ return GN[g].L; }).join(', ') + '. ' : 'The gene order is not known yet. ') + (S.kn.d1 ? 'First distance ' + X.cm(S.p.r1x) + ' centimorgans. ' : '') + (S.kn.d2 ? 'Second distance ' + X.cm(S.p.r2x) + ' centimorgans. ' : '') + (S.p.type === 'back' ? 'The parent carries ' + X.text(S.pA, S.order) + ' on one homolog and ' + X.text(7 - S.pA, S.order) + ' on the other. Interference ' + S.p.ix + '. ' : '');
      t += 'Offspring in the jars: ' + slots().map(function(c){ return X.text(c, listed()) + ' ' + (S.hide ? 'not known' : S.counts[c]); }).join('; ') + '.'; back.setAttribute('aria-label', t);
    }

    /* ---- the cue, the tour, "?" */
    var cue1 = K.cue(layer, { key: 'gen-tpm-slide', text: 'Slide a gene', side: 'below', at: function(){ return [E.gx ? E.gx[1] : 0, G ? G.knobY - 6 : 0]; } });
    var cue2 = K.cue(layer, { key: 'gen-tpm-next', text: 'Press to read the first clue', side: 'below', at: function(){ var b = bar2.querySelectorAll('button')[1]; return [bar2.offsetLeft - (bar2.classList.contains('is-mid') ? bar2.offsetWidth / 2 : 0) + b.offsetLeft + b.offsetWidth / 2, G.barY + 18]; } });
    var cue = { show: function(){ return EX.tab === 'slide' ? cue1.show() : cue2.show(); }, hide: function(u){ cue1.hide(u); cue2.hide(u); }, place: function(){ cue1.place(); cue2.place(); }, active: function(){ return cue1.active() || cue2.active(); } };
    function cueShow(){ if(G && S.mode === 'explore') cue.show(); }
    function rectOf(x, y, w, h){ var r = scene.getBoundingClientRect(); return { left: r.left + x, top: r.top + y, right: r.left + x + w, bottom: r.top + y + h, width: w, height: h, x: r.left + x, y: r.top + y }; }
    var tourS = [
      { id: 'slide', text: 'Slide a gene along the chromosome. The jars show what the same number of offspring would look like.', target: function(){ return genes[1].knob; } },
      { id: 'rare', text: 'Two crossovers swap only the middle gene. That is rare, so the rarest pair names the middle gene. Slide another gene into the middle to check.', target: function(){ return rectOf(G.jx[2 * Math.max(0, rarePair())] - G.slot / 2, G.hd - 16, G.slot * 2, 60); } },
      { id: 'out', text: 'Distances are counted from the jars. The two outer genes alone come out too short, because double crossovers hide from them.', target: function(){ return rectOf(G.W / 2 - 110, G.outY - 11, 220, 22); } }];
    var tourR = [{ id: 'next', text: 'Each press does one step of the procedure on these counts. Step back any time.', target: function(){ return bar2; } }, { id: 'map', text: 'What each step finds is added to the map here.', target: function(){ return rectOf(G.c0 + 10, 12, G.c1 - G.c0 - 20, G.cb - 24); } }];
    function tourOf(st){ return K.tour({ key: 'gen-tpm', label: 'Show me how', steps: st, onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } }); }
    var t1 = tourOf(tourS), t2 = tourOf(tourR), tour = { did: function(x){ t1.did(x); t2.did(x); }, stop: function(){ t1.stop(); t2.stop(); } };
    function startTour(){ cue.hide(false); tour.stop(); (EX.tab === 'slide' ? t1 : t2).start(true); }
    var ref = el('div', 'tpm-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var proc = '<ol><li>Pair the mirror images. The largest pair is parental.</li><li>The smallest pair is the double crossovers. A pair that never appeared counts as 0.</li><li>Compare a double crossover with the parental class most like it. The one gene that differs is in the middle.</li><li>For each distance, add every class with a crossover in that interval, double crossovers included. Divide by all the offspring and multiply by 100.</li><li>Expected doubles = first frequency × second frequency × offspring. Interference = 1 − seen ÷ expected.</li></ol>';
      if(S.q){ ref.innerHTML = '<h3 class="ls-title-l">The procedure</h3>' + proc; return; }
      if(S.view === 'read'){ var p = EX.p; ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The procedure</h3>' + proc + '<h3 class="ls-title-l">This cross, worked</h3><ol>' + X.why(p, 'whole').map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>'; return; }
      var m = X.mapOf(S.at), e = X.expected(m, S.N), o = m.order, L = function(g){ return '<i>' + GN[g].L + '</i>'; };
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Why the rarest pair names the middle gene</h3><p>One crossover swaps everything on one side of it, so an end gene changes partners. To swap only ' + L(o[1]) + ', a gamete needs a crossover on each side of it. Two are rarer than one.</p>' +
        '<h3 class="ls-title-l">These offspring</h3>' + T.dataTable(['Gamete', 'Crossovers', 'Counted', 'Expected'], slots().map(function(c){ var k = X.kind(c, 7, o); return [X.html(c, o), k === 3 ? '2' : k ? '1' : '0', String(S.counts[c]), X.dec(e[c], 1)]; }), S.N + ' testcross offspring, genes in map order') +
        '<h3 class="ls-title-l">What ' + L(o[0]) + ' and ' + L(o[2]) + ' alone miss</h3><p>After two crossovers the two outer genes are back with their old partners, so that gamete looks parental to them. Each one hides two crossovers. The middle gene shows them.</p>' +
        '<h3 class="ls-title-l">What is assumed</h3><p>A crossover in one interval does not affect the other, so interference is about 0 here. Each interval has at most one crossover per gamete, so 1% recombinants is 1 cM. Over long distances real counts fall short of that.</p><p>Each chromosome is drawn after it has copied itself. Only crossovers on the strand that ends up in the gamete are shown.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tpm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      Z.cur = { p: prep(X.generate(M.rng(seed), Z.type || undefined)), seed: seed, i: 0, ok: false, past: [], clean: true }; openQ(true);
    }
    function openQ(fresh){
      var q = S.q = Z.cur, p = q.p; S.view = 'quiz'; load(p); q.past.forEach(function(x){ S.kn[x.step] = true; });
      if(p.type === 'back'){ S.kn = q.ok ? knUpTo(6) : { par: true, d1: true, d2: true, intf: true, mid: true }; S.hide = !q.ok; if(q.ok) S.counts = p.key.slice(); }
      E.gx = null; if(fresh) E.cnt = E.cnt.map(function(){ return 0; }); pile = null; layout(true); if(E.gx) snapSlots();
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      ask();
    }
    function field(label, unit, ph){ var w = el('label', 'tpm-f'), t = el('span', 'tpm-fl', label), b = el('span', 'tpm-fi'), i = el('input'); i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; if(ph) i.placeholder = ph; b.appendChild(i); if(unit) b.appendChild(el('span', 'tpm-u', unit)); w.appendChild(t); w.appendChild(b); return { el: w, i: i, t: t }; }
    function icon(c){ var v = el('canvas', 'tpm-ic'); v.width = v.height = 68; v.setAttribute('aria-hidden', 'true'); flower(v.getContext('2d'), 34, 34, 30, c); return v; }
    function ask(){
      var q = S.q, p = q.p, step = q.step = p.steps[q.i], A = X.ask(p, step), bd = step; q.ok = false; q.tries = 0; q.first = null; S.pick = []; S.hl = null;
      S.title = p.type === 'back' ? 'The parent, with its map' : q.past.length ? 'Your map so far' : 'Work out this map';
      s.done(false, 'quiz'); s.task({ kicker: A.kicker, title: A.title, todo: A.todo }, 'quiz'); s.caption('', 'quiz');
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'tpm-form'), msg = el('div', 'tpm-msg'), sol = el('ul', 'tpm-sol'), act = el('div', 'tpm-act'), past = el('div', 'tpm-past'), F = {}, inputs = [], mid = null, mids = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function pickMid(){
        var g = el('div', 'tpm-mid'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Middle gene'); if(step === 'whole') g.appendChild(el('span', 'tpm-fl', 'Middle gene'));
        GN.forEach(function(x, i){ var b = el('button', 'tpm-g', '<i>' + x.L + '</i>'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Gene ' + x.L); b.addEventListener('click', function(){ mid = i; mids.forEach(function(y, j){ y.setAttribute('aria-pressed', String(j === i)); y.classList.remove('is-no'); }); msg.innerHTML = ''; names(); }); mids.push(b); g.appendChild(b); });
        form.appendChild(g);
      }
      function names(){ if(step !== 'whole' || mid == null) return; var o = [0, 1, 2].filter(function(g){ return g !== mid; }); F.d1.t.innerHTML = X.gene(o[0]) + ' to ' + X.gene(mid); F.d2.t.innerHTML = X.gene(mid) + ' to ' + X.gene(o[1]); }
      function add(k, f){ F[k] = f; inputs.push(f.i); form.appendChild(f.el); return f; }
      if(step === 'mid') pickMid();
      else if(step === 'd1' || step === 'd2') add(step, field('Distance', 'cM'));
      else if(step === 'intf') add('i', field('Interference', '', 'such as 0.35'));
      else if(step === 'whole'){ pickMid(); add('d1', field('First distance', 'cM')); add('d2', field('Second distance', 'cM')); add('i', field('Interference', '')); form.classList.add('is-grid'); }
      else if(step === 'back'){ form.classList.add('is-grid'); p.ask.forEach(function(c){ var f = add('c' + c, field(X.html(c, p.order), '')); f.t.insertBefore(icon(c), f.t.firstChild); f.i.setAttribute('aria-label', X.text(c, p.order) + ', expected number'); }); }
      var chk = el('button', 'tk2-btn tk2-btn-pri tpm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: X.hints(p, step), answer: { label: 'Show the answer', onShow: function(){ finish(true); return ''; } } });
      if(q.past.length) past.innerHTML = '<p class="tpm-past-t">Steps so far</p>' + q.past.map(function(x, i){ return '<details><summary><span>' + (i + 1) + '. ' + x.a + '</span></summary><ul>' + x.why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul></details>'; }).join('');
      q.place = function(){ var h = narrow() ? below : card; if(form.parentNode === h || msg.parentNode === h) return; [form, msg, act, sol, lad.card, lad.row, past].forEach(function(x){ if(!x._gone) h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      inputs.forEach(function(x){ x.addEventListener('input', function(){ x.classList.remove('is-no'); msg.innerHTML = ''; }); });
      function verdict(){
        if(step === 'par' || step === 'dco') return X.gradePair(p, step, S.pick);
        if(step === 'mid') return X.gradeMid(p, mid);
        if(step === 'd1' || step === 'd2') return X.gradeDist(p, step === 'd1' ? 1 : 2, readN(F[step].i.value), X.hasUnit(F[step].i.value));
        if(step === 'intf') return X.gradeIntf(p, readI(F.i.i.value));
        if(step === 'whole') return X.gradeWhole(p, { mid: mid, d1: readN(F.d1.i.value), d2: readN(F.d2.i.value), u1: X.hasUnit(F.d1.i.value), u2: X.hasUnit(F.d2.i.value), i: readI(F.i.i.value) });
        return X.gradeBack(p, inputs.map(function(x){ return readN(x.value); }));
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.ok) return; var v = verdict();
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why.join('<br>') + '</div>'; see(msg); return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul>' + v.why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul>' : v.why[0]) + '</div>';
        var bad = v.bad; inputs.forEach(function(x, i){ if(!bad || bad.indexOf(i) > -1 || Object.keys(F).some(function(k){ return F[k].i === x && bad.indexOf(k) > -1; })) x.classList.add('is-no'); });
        if(mid != null && (step === 'mid' || (bad && bad.indexOf('mid') > -1))) mids[mid].classList.add('is-no'); see(msg);
      });
      function finish(shown){
        if(q.ok) return; q.ok = true; if(shown) q.first = false; if(!q.first) q.clean = false;
        var a = p.a, n = X.STEPS.indexOf(step) + 1, why = X.why(p, step), ans = X.answer(p, step), end = q.i >= p.steps.length - 1;
        [lad.row, lad.card, past, chk].forEach(function(x){ x._gone = true; x.remove(); });
        if(step === 'mid' || step === 'whole') mids.forEach(function(b, i){ b.setAttribute('aria-pressed', String(i === a.mid)); b.classList.remove('is-no'); b.disabled = true; b.classList.toggle('is-ok', i === a.mid); });
        if(F.d1) F.d1.i.value = X.cm(a.r1); if(F.d2) F.d2.i.value = X.cm(a.r2); if(F.i) F.i.i.value = p.ix; if(step === 'back') inputs.forEach(function(x, i){ x.value = p.key[p.ask[i]]; });
        if(step === 'whole'){ mid = a.mid; names(); }
        inputs.forEach(function(x){ x.readOnly = true; x.classList.remove('is-no'); x.classList.add('is-ok'); }); if(step === 'par' || step === 'dco') form.remove();
        // the map and the jars show what was just found
        tok = []; S.pick = [];
        if(n){ send(p, p.type === 'middle' ? 2 : n); S.kn = knUpTo(n); S.hl = hlOf(p, n); S.title = titleOf(p, n); }
        else if(step === 'whole'){ S.kn = knUpTo(6); S.title = 'The finished map'; }
        else { S.hide = false; S.kn = knUpTo(6); S.counts = p.key.slice(); S.title = 'The parent, with its map'; }
        paintJars(); aria(); soft(); go(); if(q.past.every(function(x){ return x.step !== step; })) q.past.push({ step: step, a: ans, why: why });
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = why.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = '';
        if(!end) act.appendChild(btn('Next step', 'tk2-btn-pri', function(){ q.i++; S.hl = null; ask(); focusTask(); go(); }));
        else {
          Z.n++; if(q.clean) Z.right++;
          act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
          if(p.counts) act.appendChild(btn('See every step in Explore', 'tpm-quiet', function(){ EX.p = p; EX.step = 0; EX.tab = 'read'; modeTo('explore', true); }));
          if(Z.n > 1) act.appendChild(el('p', 'tpm-tally', Z.right + ' of ' + Z.n + ' problems right on the first try'));
        }
        T.record('three-point-mapper', [{ id: 'three-point-mapper:' + p.type + '-' + step + ':answer', correct: !!q.first, topic: step === 'intf' ? 'interference' : p.topic, practice: step === 'back' ? '2' : /^(d1|d2|intf)$/.test(step) ? '4' : '3', level: step === 'whole' || step === 'mid' || step === 'back' ? 'analyze' : 'apply', diff: step === 'whole' || step === 'back' ? 3 : 2, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'three-point-mapper', type: p.type, step: step, correct: q.first ? 1 : 0, total: 1 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
        if(narrow()) requestAnimationFrame(function(){ var r = scene.getBoundingClientRect(); if(r.top < 0 || f.getBoundingClientRect().bottom > window.innerHeight) window.scrollBy({ top: Math.min(r.top - 8, f.getBoundingClientRect().bottom + 12 - window.innerHeight), behavior: K.reduced() ? 'auto' : 'smooth' }); });
      }
      paintJars(); aria(); refLater(); go();
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function frame(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz; }
    function modeTo(m, user, seed){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      killOne(); fly = []; queue = 0; tok = []; cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); frame(quiz);
      if(quiz){ if(Z.cur && !seed && !(Z.cur.ok && Z.cur.i >= Z.cur.p.steps.length - 1)){ if(Z.cur.ok) Z.cur.i++; openQ(); } else newProblem(seed); }
      else { S.q = null; S.hide = false; setTab(EX.tab); }
      paintJars(); if(user) T.event('genetics-tool-mode', { tool: 'three-point-mapper', mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' });
    s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tpm-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) modeTo(v, true); } });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(!sd && !/^#(quiz|practice)\b/.test(location.hash)){ s.mode('explore'); setTab('slide'); }
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } modeTo('quiz', false, +sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) modeTo('quiz', false);
    refHtml();
    function re(f){ if(S.view === 'slide' && G && !E.gx) E.gx = geneTo(); layout(f); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ re(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); re(); }, 60); });
    new MutationObserver(function(){ re(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ re(true); });
    document.addEventListener('visibilitychange', function(){ last = 0; });

    // read by the checks, never by the page
    window.__tpm = { S: S, E: E, EX: EX, G: function(){ return G; }, q: function(){ return S.q; }, busy: function(){ return !!raf; }, boxes: function(on){ boxes = on ? [] : null; go(); return boxes; }, read: function(){ return boxes; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); }, cross: newCross, dists: dists };
  });
})();
