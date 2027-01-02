/* Oscillator lab (Unit 7 trainer; docs/apphys-spec.md section 6). OWNED BY
   THIS TOOL ONLY. Model: ApPhysMath.oscillatorLab (tools/math/oscillator-lab.js).

   Explore (tools v2, docs/tools-v2-phys-oscillator-lab-brief.md): tabs
   Spring and Pendulum on the shared kit (below). The first version (three
   systems, a variable picker with sliders, Play, x, v and a graphs, energy
   bars and the measured period) is now the two tabs with a strip chart
   tape; the art below still draws Test yourself's figures.

   Test yourself: ApPhysTools.drill over the model's five problem kinds
   (period, what changes the period, maxima, energy, reading an x-t graph). */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.oscillatorLab || !S) return;
  var OL = M.oscillatorLab, esc = T.esc, F = T.F, TAU = 2 * Math.PI;
  var uid = 0;
  function phoneNow(){ try{ return matchMedia('(max-width:640px), (max-width:999.98px) and (max-height:540px)').matches; }catch(e){ return false; } }
  function nid(p){ return (p || 'ol') + (++uid); }
  function n1(x){ return Math.round(x * 10) / 10; }
  function gv(x){ return M.fmt(x, Number(Number(x).toPrecision(2)) === x ? 2 : 3); }
  function ratioTxt(r){ return Math.abs(r - 1) < 0.005 ? 'unchanged' : '× ' + F(r, 2); }

  (function(){ var me = document.currentScript, href = me && me.src ? me.src.replace(/\.js(\?.*)?$/, '.css') : '';
    if(href && !document.querySelector('link[href$="tools/oscillator-lab.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); } })();
  var appEl = document.getElementById('app');
  if(appEl) appEl.setAttribute('data-details-title', 'Settings & numbers');

  T.mount('oscillator-lab', function(app, data){
    document.body.classList.add('ol-root', 'ol2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'oscillator-lab', labels: ['Explore', 'Test yourself'], explore: function(pane){ ex = explore(pane, data, kit); },
      quiz: function(pane){ quiz(pane, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-oscillator-lab-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea: mass and
     stiffness set a spring's period (length and g a pendulum's); how far you pull it does not. Two tabs:
       1 Spring. A cart on a track tied to a coil spring on a wall bracket (or, the quiet "Hanging" choice, a mass on a
         spring from a beam). Main control: drag the cart and let go; it oscillates and a pen on it draws on a paper
         tape that runs under it (x against t, time running down the tape; across it for the hanging one). Quiet: brass
         blocks (+ and −) and a soft or stiff spring. A stopwatch shows the period once one full swing is done.
       2 Pendulum. A bob on a string from a clamp; the same tape under it. Main control: drag the bob sideways and let
         go (up to 15°). Quiet: the length (a knob on the ruler), the bob (light or heavy) and the planet (g).
     The motion is the ideal one, x = A cos(2πt/T) (the pendulum in the small angle model of the equation sheet, said in
     "?"); the pen draws each frame's drawn position, so the trace's spacing is the period. */
  var PURPOSE = { spring: 'Pull the cart and let go: what sets the period?', hang: 'Pull the mass down and let go: what sets the period?', pend: 'Pull the bob and let go: what sets the period?' };
  var CUE = { spring: 'Drag and let go', pend: 'Drag the bob, let go' };
  var KS = { soft: 20, stiff: 80 }, PLAN = [{ k: 'earth', name: 'Earth', g: 9.8 }, { k: 'moon', name: 'Moon', g: 1.62 }, { k: 'mars', name: 'Mars', g: 3.71 }];
  var NS2 = 'http://www.w3.org/2000/svg', TAU2 = 2 * Math.PI;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function S2(x){ return M.minus(M.fixed(Math.abs(x) < 0.005 ? 0 : x, 2)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function fx(x, d){ return M.fixed(x, d); }

  function explore(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'ol2';
    var tabs = kit ? K.tabs({ label: 'Which oscillator', big: true, value: 'spring', items: [{ value: 'spring', label: 'Spring' }, { value: 'pend', label: 'Pendulum' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.spring, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'ol2-scene'; box.id = 'ol2-scene';
    box.innerHTML = '<svg class="ol2-svg" xmlns="' + NS2 + '" role="img" aria-labelledby="ol2-t"><title id="ol2-t">A cart on a spring with a pen drawing on a moving paper tape.</title><defs></defs><g class="ol2-bg"></g><g class="ol2-tape"><rect class="ol2-paper"/><g class="ol2-grid"></g><polyline class="ol2-trace"/></g><g class="ol2-world"></g><g class="ol2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.ol2-bg'), gW = svg.querySelector('.ol2-world'), gL = svg.querySelector('.ol2-labs'), title = svg.querySelector('title');
    var paper = svg.querySelector('.ol2-paper'), gGrid = svg.querySelector('.ol2-grid'), trace = svg.querySelector('.ol2-trace');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    // quiet choices on the picture (built per tab)
    var bar = document.createElement('div'); bar.className = 'ol2-bar'; layer.el.appendChild(bar);
    var lines = document.createElement('div'); lines.className = 'ol2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm ol2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 150); }

    var DEF = { spring: { m: 0.50, k: 'soft', A: 0.12, hang: false }, pend: { L: 1.00, deg: 10, bob: 'light', pl: 'earth' } };
    var st = { tab: 'spring', mode: 'explore', spring: Object.assign({}, DEF.spring), pend: Object.assign({}, DEF.pend) };
    var G = null, W = 0, H = 0, built = '', raf = 0, H_ = {}, cue = null, tour = null;
    /* the motion: released from rest at amplitude A at tape time t0; while held, no motion and the tape stops */
    var mo = { run: false, t: 0, t0: 0, A: 0, held: false, hx: 0, pts: [], swings: 0 }, tPrev = 0, prev = null;
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function phone(){ return W < 520 || (window.innerWidth || 1000) < 600; }
    function purpose(){ return st.tab === 'spring' && st.spring.hang ? PURPOSE.hang : PURPOSE[st.tab]; }

    /* ---------------------------------------------------------------- the physics */
    function g0(){ return PLAN.filter(function(p){ return p.k === st.pend.pl; })[0].g; }
    function kOf(){ return KS[st.spring.k]; }
    function period(){ return st.tab === 'spring' ? TAU2 * Math.sqrt(st.spring.m / kOf()) : TAU2 * Math.sqrt(st.pend.L / g0()); }
    function T2(){ return Number(M.fixed(period(), 2)); }
    function ampMax(){ return st.tab === 'spring' ? (st.spring.hang ? 0.12 : 0.20) : 15; }
    /* displacement now: m for the spring (+ right, or + down when hanging), degrees for the pendulum */
    function xNow(){ if(mo.held) return mo.hx; if(!mo.run) return mo.A; return mo.A * Math.cos(TAU2 * (mo.t - mo.t0) / period()); }
    function release(A){
      mo.A = A; mo.held = false; mo.t0 = mo.t; mo.run = Math.abs(A) > 1e-6; prev = { T: T2(), why: null };
      if(mo.run && !red()){ start(); return; }
      // reduced motion: the tape's whole window is drawn at once (the full result, no movement)
      if(mo.run && G){ var n = Math.round(tapeLen() / G.ts * 60); for(var i = 0; i < n; i++){ mo.t += 1 / 60; paintTape(xNow()); } fadeBox(); }
      paint();
    }

    /* ---------------------------------------------------------------- geometry */
    function geo(){
      var g = { W: W, H: H, ph: phone() }, hang = st.tab === 'spring' && st.spring.hang;
      g.top = Math.round(bar.getBoundingClientRect().height / (layer.scale() || 1)) + 16;
      if(st.tab === 'spring' && !hang){
        g.ppm = Math.min((W - (g.ph ? 24 : 80)) / 0.80, 1000);
        g.ty = g.top + Math.max((H - g.top) * (g.ph ? 0.28 : 0.30), Math.min(46, Math.max(30, 0.09 * g.ppm)) + 88);   // the track's top: room above for the blocks and the knob
        g.wall = Math.max(10, (W - 0.80 * g.ppm) / 2);              // the wall's face
        g.eq = g.wall + 0.42 * g.ppm;                               // where the cart's middle sits at rest
        g.cw = 0.16 * g.ppm; g.ch = Math.min(46, Math.max(30, 0.09 * g.ppm));
        g.tapeX0 = g.eq - 0.26 * g.ppm; g.tapeX1 = g.eq + 0.26 * g.ppm; g.tapeY0 = g.ty + 18; g.tapeY1 = H - 8;
        g.ts = (g.tapeY1 - g.tapeY0) / 3.2;                         // px of tape per second
      } else if(hang){
        g.beam = g.top + 10; g.ppm = Math.min((H - g.beam - 30) / 0.98, (W - 40) / 0.9, 700);
        g.mx = W - (g.ph ? 70 : Math.max(120, W * 0.16));             // the mass's middle (x)
        g.tapeX0 = 10; g.tapeX1 = g.mx - 0.06 * g.ppm - 6; g.ts = (g.tapeX1 - g.tapeX0) / 3.2;
        g.cw = 0.11 * g.ppm; g.ch = Math.max(26, 0.07 * g.ppm);
      } else {
        g.clampY = g.top + 8; var tapeH = g.ph ? 120 : 150;
        g.ppm = Math.min((H - g.clampY - tapeH - 62) / 2.05, 260);
        g.px = W / 2; g.tapeY1 = H - 8; g.ts = (g.tapeY1 - (g.clampY + 2.0 * g.ppm + 74)) / 3.2;
        g.tapeY0 = g.clampY + st.pend.L * g.ppm + 74;   // the paper runs just under the bob
        g.tapeX0 = g.px - Math.max(0.6 * g.ppm, 90); g.tapeX1 = g.px + Math.max(0.6 * g.ppm, 90);
      }
      return g;
    }
    /* where the pen is now, and the tape's direction: { x, y } on the picture */
    function penAt(x){
      var g = G;
      if(st.tab === 'spring' && !st.spring.hang) return [g.eq + x * g.ppm, g.tapeY0];
      if(st.tab === 'spring') return [g.tapeX1, yEq() + x * g.ppm];
      var L = st.pend.L, a = x * Math.PI / 180; return [g.px + L * Math.sin(a) * g.ppm, g.tapeY0];
    }
    function yEq(){ var s = st.spring; return G.beam + (0.20 + s.m * 9.8 / kOf()) * G.ppm + G.ch / 2; }

    /* ---------------------------------------------------------------- drawing */
    function defs(){
      return '<linearGradient id="ol2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol2-w1"/><stop offset="1" class="ol2-w2"/></linearGradient>' +
        '<linearGradient id="ol2-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-m1"/><stop offset="1" class="ol-m2"/></linearGradient>' +
        '<linearGradient id="ol2-cart" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-c1"/><stop offset="1" class="ol-c2"/></linearGradient>' +
        '<linearGradient id="ol2-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-b1"/><stop offset="1" class="ol-b2"/></linearGradient>' +
        '<radialGradient id="ol2-bob" cx=".35" cy=".32" r=".75"><stop offset="0" class="ol-b1"/><stop offset="1" class="ol-b2"/></radialGradient>' +
        '<pattern id="ol2-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="ol-hatch"/></pattern>';
    }
    function build(){
      var g = G;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.querySelector('defs').innerHTML = defs();
      gBg.innerHTML = '<rect width="' + W + '" height="' + H + '" fill="url(#ol2-wall)"/>' + window.LevlFx.art.lab(W, H, { win: 0.72, shelf: 0.05 });
      var hang = st.tab === 'spring' && st.spring.hang;
      if(st.tab === 'spring' && !hang) paper.setAttribute('x', n1(g.tapeX0)), paper.setAttribute('y', n1(g.tapeY0 - 6)), paper.setAttribute('width', n1(g.tapeX1 - g.tapeX0)), paper.setAttribute('height', n1(g.tapeY1 - g.tapeY0 + 6));
      else if(hang){ var hy = yEq(); paper.setAttribute('x', n1(g.tapeX0)); paper.setAttribute('y', n1(hy - 0.16 * g.ppm)); paper.setAttribute('width', n1(g.tapeX1 - g.tapeX0 + 6)); paper.setAttribute('height', n1(0.32 * g.ppm)); }
      else { paper.setAttribute('x', n1(g.tapeX0)); paper.setAttribute('y', n1(g.tapeY0 - 6)); paper.setAttribute('width', n1(g.tapeX1 - g.tapeX0)); paper.setAttribute('height', n1(g.tapeY1 - g.tapeY0 + 6)); }
      gW.innerHTML = ''; gL.innerHTML = ''; gGrid.innerHTML = '';
      mo.pts = []; trace.setAttribute('points', '');
    }
    function n1(x){ return Math.round(x * 10) / 10; }
    function zig(x1, y1, x2, y2, turns, w){
      var dx = x2 - x1, dy = y2 - y1, Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln, px = -uy, py = ux, lead = Math.min(10, Ln * 0.1), d = 'M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 + ux * lead) + ' ' + n1(y1 + uy * lead);
      for(var i = 0; i < 2 * turns; i++){ var t = lead + (Ln - 2 * lead) * (i + 0.5) / (2 * turns), sd = i % 2 ? -1 : 1; d += 'L' + n1(x1 + ux * t + px * sd * w / 2) + ' ' + n1(y1 + uy * t + py * sd * w / 2); }
      return d + 'L' + n1(x2 - ux * lead) + ' ' + n1(y2 - uy * lead) + 'L' + n1(x2) + ' ' + n1(y2);
    }
    function blocks(cx, ytop, nb, bw, bh){ var out = ''; for(var i = 0; i < nb; i++) out += '<rect class="ol2-block" x="' + n1(cx - bw / 2) + '" y="' + n1(ytop - (i + 1) * (bh + 1)) + '" width="' + n1(bw) + '" height="' + n1(bh) + '" rx="2" fill="url(#ol2-brass)"/>'; return out; }

    /* ---------------------------------------------------------------- paint (every frame reads the drawn position) */
    var drawn = {};
    function paint(){
      if(!G) return;
      var x = xNow();
      if(st.tab === 'spring' && !st.spring.hang) paintTrack(x); else if(st.tab === 'spring') paintHang(x); else paintPend(x);
      paintTape(x);
      placeControls();
      paintCause();
    }
    function paintTrack(x){
      var g = G, s = st.spring, cx = g.eq + x * g.ppm, out = '';
      out += '<rect class="ol2-wallb" x="' + n1(g.wall - 22) + '" y="' + n1(g.ty - 70) + '" width="22" height="' + n1(g.ty - g.top + 80 - (g.ty - g.top)) + '" fill="url(#ol2-hatch)"/><rect class="ol2-wallf" x="' + n1(g.wall - 4) + '" y="' + n1(g.ty - 70) + '" width="5" height="80"/>';
      out += '<rect x="' + n1(g.wall) + '" y="' + n1(g.ty) + '" width="' + n1(0.80 * g.ppm) + '" height="10" rx="2" fill="url(#ol2-steel)"/>';
      out += '<line class="ol2-eq" x1="' + n1(g.eq) + '" x2="' + n1(g.eq) + '" y1="' + n1(g.ty - g.ch - 26) + '" y2="' + n1(g.ty + 12) + '"/>';
      var sy = g.ty - g.ch * 0.55, coils = s.k === 'stiff' ? 14 : 10;
      out += '<path class="ol2-coil' + (s.k === 'stiff' ? ' is-stiff' : '') + '" d="' + zig(g.wall, sy, cx - g.cw / 2, sy, coils, g.ch * 0.5) + '"/>';
      var bx = cx - g.cw / 2, by = g.ty - g.ch;
      out += '<rect class="ol2-cart" x="' + n1(bx) + '" y="' + n1(by) + '" width="' + n1(g.cw) + '" height="' + n1(g.ch - 7) + '" rx="6" fill="url(#ol2-cart)"/>';
      out += blocks(cx, by, Math.round((s.m - 0.25) / 0.25), Math.min(g.cw * 0.6, 40), 9);
      [-0.28, 0.28].forEach(function(f){ out += '<circle class="ol2-wheel" cx="' + n1(cx + g.cw * f) + '" cy="' + n1(g.ty - 5) + '" r="6"/>'; });
      // the pen: an arm from the cart's side down past the track to the tape
      out += '<path class="ol2-arm" d="M' + n1(cx + g.cw / 2 - 4) + ' ' + n1(g.ty - g.ch * 0.4) + 'h8v' + n1(g.ch * 0.4 + 10) + 'H' + n1(cx) + 'V' + n1(g.tapeY0 - 4) + '"/><path class="ol2-pen" d="M' + n1(cx - 4) + ' ' + n1(g.tapeY0 - 12) + 'h8l-4 12z"/>';
      // the tape's roll at the top, rollers
      out += '<rect class="ol2-roll" x="' + n1(g.tapeX0 - 6) + '" y="' + n1(g.tapeY0 - 12) + '" width="' + n1(g.tapeX1 - g.tapeX0 + 12) + '" height="8" rx="4"/>';
      var em = energyMeter();
      gW.innerHTML = out + em.svg;
      drawn = { x: x, cx: cx, energy: em.f };
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .ol2-seg, .tk2-cue');
      gL.innerHTML = labelsFit([
        { s: 'rest position', x: g.eq, y: g.tapeY1 - 8, anchor: 'middle', cls: 'is-eq', avoid: av },
        { s: kOf() + ' N/m', x: (g.wall + bx) / 2, y: sy - g.ch * 0.5 - 6, anchor: 'middle', cls: 'is-k', avoid: av }
      ].concat(tapeLabels(av), em.labels));
      title.textContent = 'A ' + S2(s.m) + ' kilogram cart on a ' + kOf() + ' newton per meter spring, ' + (mo.run ? 'oscillating with amplitude ' + S2(mo.A) + ' meters' : mo.held ? 'held ' + S2(Math.abs(x)) + ' meters from rest' : 'at rest') + '. Period ' + S2(T2()) + ' seconds.';
    }
    /* The energy meter (Track; review 2026-12-22 suggestion): two bars left of the tape, the cart's kinetic energy K and
       the spring's potential energy U as shares of the total ½kA², from the same motion the cart is drawn with
       (x = A cos φ, v = −Aω sin φ: U/E = cos²φ, K/E = sin²φ). No numbers, so nothing to disagree with the cause line. */
    function energyMeter(){
      var g = G, fK = 0, fU = 0;
      if(mo.run){ var ph = TAU2 * (mo.t - mo.t0) / period(); fK = Math.pow(Math.sin(ph), 2); fU = 1 - fK; }
      else if(mo.held && Math.abs(mo.hx) > 1e-6) fU = 1;
      var cx = g.tapeX0 > 150 ? g.tapeX0 - 60 : g.tapeX0 / 2, bw = 14, bh = Math.min(90, (g.tapeY1 - g.tapeY0) * 0.35), y0 = g.tapeY0 + 44, out = '';
      [[cx - 11, fK, 'is-K'], [cx + 11, fU, 'is-U']].forEach(function(b){
        out += '<rect class="ol2-eb" x="' + n1(b[0] - bw / 2) + '" y="' + n1(y0) + '" width="' + bw + '" height="' + n1(bh) + '" rx="2"/>';
        if(b[1] > 0.004) out += '<rect class="ol2-ef ' + b[2] + '" x="' + n1(b[0] - bw / 2) + '" y="' + n1(y0 + bh * (1 - b[1])) + '" width="' + bw + '" height="' + n1(bh * b[1]) + '" rx="2"/>';
      });
      return { f: { K: fK, U: fU }, svg: '<g class="ol2-em">' + out + '</g>', labels: [
        { s: 'energy', x: cx, y: y0 - 8, anchor: 'middle', cls: 'is-mut', fixed: true },
        { s: 'K', x: cx - 11, y: y0 + bh + 16, anchor: 'middle', cls: 'is-K', fixed: true },
        { s: 'U', x: cx + 11, y: y0 + bh + 16, anchor: 'middle', cls: 'is-U', fixed: true }] };
    }
    function paintHang(x){
      var g = G, s = st.spring, ye = yEq(), cy = ye + x * g.ppm, out = '';
      var bw2 = Math.min(0.25 * g.ppm, W - g.mx - 6);
      out += '<rect x="' + n1(g.mx - bw2) + '" y="' + n1(g.beam - 10) + '" width="' + n1(2 * bw2) + '" height="12" rx="3" fill="url(#ol2-steel)"/>';
      out += '<line class="ol2-eq" x1="' + n1(g.mx - g.cw) + '" x2="' + n1(g.mx + g.cw) + '" y1="' + n1(ye) + '" y2="' + n1(ye) + '"/>';
      var coils = s.k === 'stiff' ? 14 : 10;
      out += '<path class="ol2-coil' + (s.k === 'stiff' ? ' is-stiff' : '') + '" d="' + zig(g.mx, g.beam + 2, g.mx, cy - g.ch / 2, coils, Math.min(26, g.cw * 0.5)) + '"/>';
      out += '<rect class="ol2-mass" x="' + n1(g.mx - g.cw / 2) + '" y="' + n1(cy - g.ch / 2) + '" width="' + n1(g.cw) + '" height="' + n1(g.ch) + '" rx="4" fill="url(#ol2-brass)"/>';
      if(g.cw >= 58) out += '<text class="ol2-mt" x="' + n1(g.mx) + '" y="' + n1(cy + 4.5) + '" text-anchor="middle">' + S2(s.m) + ' kg</text>';
      out += '<path class="ol2-arm" d="M' + n1(g.mx - g.cw / 2) + ' ' + n1(cy) + 'H' + n1(g.tapeX1 + 6) + '"/><path class="ol2-pen" d="M' + n1(g.tapeX1 + 12) + ' ' + n1(cy - 4) + 'v8l-12 -4z"/>';
      out += '<rect class="ol2-roll" x="' + n1(g.tapeX1 + 2) + '" y="' + n1(ye - 0.17 * g.ppm) + '" width="8" height="' + n1(0.34 * g.ppm) + '" rx="4"/>';
      gW.innerHTML = out;
      drawn = { x: x, cy: cy };
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .ol2-seg, .tk2-cue');
      av.push({ x: g.mx - g.cw / 2 - 2, y: cy - g.ch / 2 - 2, w: g.cw + 4, h: g.ch + 4 });
      gL.innerHTML = labelsFit([
        // near rest the knob sits on the line's right end, so the label goes just above it (review 2026-12-22: it was
        // missing until the mass was pulled)
        W - (g.mx + g.cw / 2 + 46) > 96 ? { s: 'rest position', x: g.mx + g.cw / 2 + 46, y: ye + 4, cls: 'is-eq', avoid: av }
          : Math.abs(cy - ye) < g.ch + 24 ? { s: 'rest position', x: g.mx + 16, y: Math.min(ye, cy) - g.ch / 2 - 14, cls: 'is-eq', avoid: av } : { s: 'rest position', x: g.mx + g.cw + 6, y: ye + 4, cls: 'is-eq', avoid: av },
        { s: kOf() + ' N/m', x: g.mx + 16, y: (g.beam + cy) / 2 - 20, cls: 'is-k', avoid: av }
      ].concat(tapeLabels(av)));
      title.textContent = 'A ' + S2(s.m) + ' kilogram mass hanging from a ' + kOf() + ' newton per meter spring, ' + (mo.run ? 'oscillating with amplitude ' + S2(mo.A) + ' meters' : 'at rest') + '. Period ' + S2(T2()) + ' seconds.';
    }
    function paintPend(x){
      var g = G, p = st.pend, a = x * Math.PI / 180, L = p.L * g.ppm, bx = g.px + L * Math.sin(a), by = g.clampY + L * Math.cos(a), r = p.bob === 'heavy' ? 15 : 9, out = '';
      out += '<rect x="' + n1(g.px - 60) + '" y="' + n1(g.clampY - 12) + '" width="120" height="12" rx="3" fill="url(#ol2-steel)"/><rect class="ol2-clamp" x="' + n1(g.px - 8) + '" y="' + n1(g.clampY - 4) + '" width="16" height="8" rx="2"/>';
      out += '<line class="ol2-eq" x1="' + n1(g.px) + '" x2="' + n1(g.px) + '" y1="' + n1(g.clampY + 4) + '" y2="' + n1(g.tapeY0 - 14) + '"/>';
      // the ruler (length in m) on the left of the swing
      var rx = g.px - Math.max(0.62 * g.ppm, 70) - 18;
      out += '<rect class="ol2-ruler" x="' + n1(rx - 8) + '" y="' + n1(g.clampY) + '" width="16" height="' + n1(2.0 * g.ppm + 4) + '" rx="2"/>';
      for(var i = 0; i <= 20; i++){ var yy = g.clampY + i * 0.1 * g.ppm; out += '<line class="ol2-rt" x1="' + n1(rx - 8) + '" x2="' + n1(rx - 8 + (i % 5 ? 5 : 10)) + '" y1="' + n1(yy) + '" y2="' + n1(yy) + '"/>'; }
      out += '<line class="ol2-string" x1="' + n1(g.px) + '" y1="' + n1(g.clampY) + '" x2="' + n1(bx) + '" y2="' + n1(by) + '"/>';
      out += '<circle class="ol2-bob" cx="' + n1(bx) + '" cy="' + n1(by) + '" r="' + r + '" fill="url(#ol2-bob)"/>';
      // the pen under the bob, down to the tape
      out += '<line class="ol2-arm" x1="' + n1(bx) + '" y1="' + n1(by + r) + '" x2="' + n1(bx) + '" y2="' + n1(g.tapeY0 - 12) + '"/><path class="ol2-pen" d="M' + n1(bx - 4) + ' ' + n1(g.tapeY0 - 12) + 'h8l-4 12z"/>';
      out += '<rect class="ol2-roll" x="' + n1(g.tapeX0 - 6) + '" y="' + n1(g.tapeY0 - 12) + '" width="' + n1(g.tapeX1 - g.tapeX0 + 12) + '" height="8" rx="4"/>';
      gW.innerHTML = out;
      drawn = { x: x, bx: bx, by: by };
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .ol2-seg, .tk2-cue');
      av.push({ x: bx - r - 2, y: by - r - 2, w: 2 * r + 4, h: 2 * r + 4 });
      gL.innerHTML = labelsFit([
        { s: S2(p.L) + ' m', x: rx + 12, y: g.clampY + p.L * g.ppm * 0.5, cls: 'is-k', avoid: av },
        { s: (p.bob === 'heavy' ? '1.00 kg' : '0.10 kg'), x: bx + r + 8, y: by + 4, cls: 'is-m', avoid: av },
        { s: Math.abs(x) >= 0.5 ? Math.round(Math.abs(x)) + '°' : '', x: g.px + (x >= 0 ? 8 : -8), y: g.clampY + 52, anchor: x >= 0 ? 'start' : 'end', cls: 'is-eq', avoid: av }
      ].concat(tapeLabels(av)));
      var pl = PLAN.filter(function(q){ return q.k === p.pl; })[0];
      title.textContent = 'A ' + S2(p.L) + ' meter pendulum on ' + pl.name + ' with a ' + (p.bob === 'heavy' ? '1 kilogram' : '0.1 kilogram') + ' bob, ' + (mo.run ? 'swinging ' + Math.round(Math.abs(mo.A)) + ' degrees each way' : 'at rest') + '. Period ' + S2(T2()) + ' seconds.';
    }
    /* the tape: the trace from the drawn positions, the time lines every 0.5 s moving with the paper */
    function tapeXY(pt){
      var g = G, age = mo.t - pt.t;
      if(st.tab === 'spring' && st.spring.hang) return [g.tapeX1 - age * g.ts, pt.p];
      return [pt.p, g.tapeY0 + age * g.ts];
    }
    function tapeLen(){ var g = G; return st.tab === 'spring' && st.spring.hang ? g.tapeX1 - g.tapeX0 : g.tapeY1 - g.tapeY0; }
    function paintTape(x){
      var g = G, pen = penAt(x), hang = st.tab === 'spring' && st.spring.hang;
      var p = hang ? pen[1] : pen[0];
      // a new point each frame the tape moves (and a straight jump when the pen was moved while the tape stood still)
      var last = mo.pts[mo.pts.length - 1];
      if(!last || last.t !== mo.t || Math.abs(last.p - p) > 0.05){ if(last && last.t === mo.t) last.p = p; else mo.pts.push({ t: mo.t, p: p }); }
      var maxAge = tapeLen() / g.ts + 0.1;
      while(mo.pts.length > 2 && mo.t - mo.pts[1].t > maxAge) mo.pts.shift();
      // the oldest point may lie past the tape's end: cut the line exactly at the edge
      var xy = mo.pts.map(tapeXY), hz = st.tab === 'spring' && st.spring.hang, edge = hz ? g.tapeX0 : g.tapeY1, k2 = hz ? 0 : 1;
      if(xy.length > 1){ var p0 = xy[0], p1 = xy[1], past = hz ? p0[0] < edge : p0[1] > edge;
        if(past){ var f = (edge - p1[k2]) / (p0[k2] - p1[k2]); xy[0] = hz ? [edge, p1[1] + (p0[1] - p1[1]) * f] : [p1[0] + (p0[0] - p1[0]) * f, edge]; } }
      trace.setAttribute('points', xy.map(function(a){ return n1(a[0]) + ',' + n1(a[1]); }).join(' '));
      // time lines every 0.5 s of tape time
      var lines2 = '', step = 0.5, k0 = Math.ceil((mo.t - maxAge) / step);
      for(var k = k0; k * step <= mo.t + 1e-9; k++){ var age = mo.t - k * step, d = age * g.ts; if(d < 0 || d > tapeLen()) continue;
        if(hang) lines2 += '<line class="ol2-tl' + (k % 2 ? '' : ' is-s') + '" x1="' + n1(g.tapeX1 - d) + '" x2="' + n1(g.tapeX1 - d) + '" y1="' + paper.getAttribute('y') + '" y2="' + n1(+paper.getAttribute('y') + +paper.getAttribute('height')) + '"/>';
        else lines2 += '<line class="ol2-tl' + (k % 2 ? '' : ' is-s') + '" x1="' + n1(g.tapeX0) + '" x2="' + n1(g.tapeX1) + '" y1="' + n1(g.tapeY0 + d) + '" y2="' + n1(g.tapeY0 + d) + '"/>'; }
      // the rest line along the tape
      if(hang){ var ye = yEq(); lines2 += '<line class="ol2-mid" x1="' + n1(g.tapeX0) + '" x2="' + n1(g.tapeX1) + '" y1="' + n1(ye) + '" y2="' + n1(ye) + '"/>'; }
      else { var xe = st.tab === 'spring' ? g.eq : g.px; lines2 += '<line class="ol2-mid" x1="' + n1(xe) + '" x2="' + n1(xe) + '" y1="' + n1(g.tapeY0) + '" y2="' + n1(g.tapeY1) + '"/>'; }
      gGrid.innerHTML = lines2;
      drawn.pen = pen; drawn.pts = mo.pts;
    }
    function swAt(){
      var g = G, hang = st.tab === 'spring' && st.spring.hang;
      if(st.tab === 'spring' && !hang) return W - g.tapeX1 > 110 ? [g.tapeX1 + 58, g.tapeY0 + 110] : g.tapeX0 > 110 ? [g.tapeX0 - 58, g.tapeY0 + 60] : [38, g.top + 34];
      // hanging: by the pen's end of the tape, next to the spring and the mass (review 2026-12-22)
      if(hang){ var py0 = +paper.getAttribute('y'), pyb = py0 + +paper.getAttribute('height'); return py0 - g.top > 110 ? [g.tapeX1 - 44, py0 - 52] : H - pyb > 110 ? [g.tapeX1 - 44, pyb + 50] : [g.tapeX1 - 44, H - 50]; }
      return W - g.tapeX1 > 110 ? [g.tapeX1 + 58, g.tapeY0 + 60] : [W - 40, g.clampY + 50];
    }
    function tapeLabels(av){
      var g = G, hang = st.tab === 'spring' && st.spring.hang, out = [];
      if(hang) out.push({ s: '← earlier', x: g.tapeX0 + 6, y: +paper.getAttribute('y') - 8, cls: 'is-mut', avoid: av });
      else out.push({ s: 'earlier ↓', x: g.tapeX1 + 8, y: g.tapeY0 + 30, cls: 'is-mut', avoid: av });
      out.push(hang ? { s: 'lines 0.5 s apart', x: g.tapeX0 + 6, y: +paper.getAttribute('y') + +paper.getAttribute('height') + 16, cls: 'is-mut', avoid: av } : { s: 'lines 0.5 s apart', x: g.tapeX1 + 8, y: g.tapeY0 + 50, cls: 'is-mut', avoid: av });
      // the stopwatch: the period, once one full swing is done since the release
      var done = mo.run && mo.t - mo.t0 >= period() - 1e-6;
      // the stopwatch: it starts when you let go and stops after one full swing, showing the period
      var sp = swAt(), el = mo.run ? Math.min(mo.t - mo.t0, period()) : 0, shownT = done ? S2(T2()) : mo.run ? S2(el) : '0.00', r = 25;
      var a = mo.run ? (done ? 1 : el / period()) * 2 * Math.PI : 0;
      gW.insertAdjacentHTML('beforeend', '<g class="ol2-sw' + (done ? ' is-done' : '') + '"><rect x="' + n1(sp[0] - 4) + '" y="' + n1(sp[1] - r - 9) + '" width="8" height="6" rx="1.5"/><circle cx="' + n1(sp[0]) + '" cy="' + n1(sp[1]) + '" r="' + r + '"/>' +
        (mo.run ? '<path class="ol2-swa" d="M' + n1(sp[0]) + ' ' + n1(sp[1]) + 'L' + n1(sp[0]) + ' ' + n1(sp[1] - r + 3) + 'A' + (r - 3) + ' ' + (r - 3) + ' 0 ' + (a > Math.PI ? 1 : 0) + ' 1 ' + n1(sp[0] + Math.sin(a) * (r - 3)) + ' ' + n1(sp[1] - Math.cos(a) * (r - 3)) + 'Z"/>' : '') + '</g>');
      av.push({ x: sp[0] - r - 2, y: sp[1] - r - 10, w: 2 * r + 4, h: 2 * r + 12 });
      out.push({ s: shownT + ' s', x: sp[0], y: sp[1] + 5, anchor: 'middle', cls: done ? 'is-T is-sw' : 'is-sw', fixed: true });
      out.push({ s: done ? 'period' : mo.run ? 'timing…' : 'stopwatch', x: sp[0], y: sp[1] + r + 16, anchor: 'middle', cls: done ? 'is-T' : 'is-mut', fixed: true });
      drawn.sw = done ? T2() : null; drawn.swText = shownT;
      return out;
    }

    /* labels in priority order; a later one that would touch an earlier one moves, or is dropped */
    var meas = null, mcache = {};
    function measure(s2, cls){
      var key = (cls || '') + '|' + s2; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NS2, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'ol2-l' + (cls ? ' ' + cls : '')); meas.textContent = s2;
      var w2 = 0; try{ w2 = meas.getBBox().width; }catch(e){} if(!w2) w2 = s2.length * 7.4;
      mcache[key] = w2; return w2;
    }
    function labelsFit(list){
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q || !q.s) return;
        var wd = measure(q.s, q.cls) + 4, ht = 17, x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        x = Math.max(4, Math.min(G.W - wd - 4, x));
        var tries = q.fixed ? [0] : [0, 16, -16, 32, -32], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){ var b = { x: x, y: q.y - 13 + tries[i], w: wd, h: ht }; if(b.y < 2 || b.y + ht > G.H - 2) continue;
          var hit = function(p){ return b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 4 && p.y < b.y + b.h + 4; };
          if(!placed.some(hit) && !(q.avoid || []).some(hit)) ok = b; }
        if(!ok) return;
        placed.push(ok); out += '<text class="ol2-l' + (q.cls ? ' ' + q.cls : '') + '" data-lab="1" x="' + n1(ok.x + 2) + '" y="' + n1(ok.y + 13) + '">' + T.esc(q.s) + '</text>';
      });
      return out;
    }
    function boxesOf(sel){
      var b = svg.getBoundingClientRect(), k = b.width / G.W, out = [];
      layer.el.querySelectorAll(sel).forEach(function(e){ if(e.hidden || e.closest('[hidden]')) return; var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 3, y: (r.top - b.top) / k - 3, w: r.width / k + 6, h: r.height / k + 6 }); });
      return out;
    }

    /* ---------------------------------------------------------------- the loop: the tape runs while it swings */
    function start(){ tPrev = now(); if(!raf) raf = requestAnimationFrame(loop); }
    function loop(){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]') || !mo.run || mo.held) return;
      var tn = now(), dt = Math.min(0.05, (tn - tPrev) / 1000); tPrev = tn;
      var wasDone = mo.t - mo.t0 >= period();
      mo.t += dt;
      paint();
      if(!wasDone && mo.t - mo.t0 >= period()) say('One full swing: period ' + S2(T2()) + ' seconds.');
      raf = requestAnimationFrame(loop);
    }

    /* ---------------------------------------------------------------- the controls */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle').forEach(function(e){ e.remove(); }); H_ = {}; }
    function grabStart(){ hideCue(true); cause.take(null); mo.hx = xNow(); mo.held = true; mo.run = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } paint(); }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var hang = st.tab === 'spring' && st.spring.hang, amax = ampMax();
      if(st.tab === 'spring'){
        H_.x = K.handle(layer, { key: 'apphys-ol-cart', chip: false, label: (hang ? 'The mass: drag it up or down and let go' : 'The cart: drag it left or right and let go') + '; it swings from where you let go', value: 0, min: -amax, max: amax, step: 0.01,
          at: function(){ var x = xNow(); return hang ? [G.mx + G.cw / 2 + 22, yEq() + x * G.ppm] : [G.eq + x * G.ppm, G.ty - G.ch - Math.round((st.spring.m - 0.25) / 0.25) * 10 - 22]; },
          pick: function(px, py){ var v = hang ? (py - yEq()) / G.ppm : (px - G.eq) / G.ppm; return clamp(Math.round(v * 100) / 100, -amax, amax); }, dir: function(){ return hang ? 90 : 0; },
          keys: function(v, key, shift){ var d = shift ? 0.05 : 0.01, x = mo.held ? mo.hx : mo.run ? mo.A : 0; if(key === (hang ? 'ArrowDown' : 'ArrowRight')) return clamp(Math.round((x + d) * 100) / 100, -amax, amax); if(key === (hang ? 'ArrowUp' : 'ArrowLeft')) return clamp(Math.round((x - d) * 100) / 100, -amax, amax); return undefined; },
          valuetext: function(){ return mo.held ? 'held ' + S2(Math.abs(mo.hx)) + ' meters from rest' : mo.run ? 'swinging ' + S2(Math.abs(mo.A)) + ' meters each way; period ' + S2(T2()) + ' seconds' : 'at rest'; },
          onStart: function(){ grabStart(); tourDid('pull'); }, onInput: function(v){ mo.held = true; mo.hx = v; paint(); }, onEnd: function(){ var a = mo.hx; mo.held = false; if(Math.abs(a) < 0.005){ mo.run = false; mo.A = 0; paint(); return; } release(a); setPrevA(a); } });
      } else {
        H_.x = K.handle(layer, { key: 'apphys-ol-bob', chip: false, label: 'The bob: drag it to the side and let go (up to 15 degrees)', value: 0, min: -15, max: 15, step: 1,
          at: function(){ var a = xNow() * Math.PI / 180, L = st.pend.L * G.ppm + (st.pend.bob === 'heavy' ? 15 : 9) + 24; return [G.px + L * Math.sin(a), G.clampY + L * Math.cos(a)]; },
          pick: function(px, py){ var a = Math.atan2(px - G.px, Math.max(10, py - G.clampY)) * 180 / Math.PI; return clamp(Math.round(a), -15, 15); }, dir: function(){ return 0; },
          keys: function(v, key, shift){ var d = shift ? 5 : 1, x = mo.held ? mo.hx : mo.run ? mo.A : 0; if(key === 'ArrowRight') return clamp(Math.round(x + d), -15, 15); if(key === 'ArrowLeft') return clamp(Math.round(x - d), -15, 15); return undefined; },
          valuetext: function(){ return mo.held ? 'held ' + Math.round(Math.abs(mo.hx)) + ' degrees to the side' : mo.run ? 'swinging ' + Math.round(Math.abs(mo.A)) + ' degrees each way; period ' + S2(T2()) + ' seconds' : 'hanging straight down'; },
          onStart: function(){ grabStart(); tourDid('pull'); }, onInput: function(v){ mo.held = true; mo.hx = v; paint(); }, onEnd: function(){ var a = mo.hx; mo.held = false; if(Math.abs(a) < 0.5){ mo.run = false; mo.A = 0; paint(); return; } release(a); setPrevA(a); } });
        H_.L = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Length of the string: drag up or down on the ruler', value: st.pend.L, min: 0.5, max: 2.0, step: 0.05,
          at: function(v){ return [G.px - Math.max(0.62 * G.ppm, 70) - 18, G.clampY + v * G.ppm]; }, pick: function(px, py){ return clamp(Math.round((py - G.clampY) / G.ppm * 20) / 20, 0.5, 2.0); }, dir: function(){ return 90; },
          valuetext: function(v){ return 'length ' + S2(v) + ' meters; period ' + S2(T2()) + ' seconds'; },
          onStart: function(){ hideCue(true); cause.take(null); tourDid('len'); prevT(); }, onInput: function(v){ st.pend.L = Math.round(v * 20) / 20; tapeUnderBob(); restart(); }, onEnd: function(){ say(cause.text()); } });
      }
      placeControls();
    }
    function tapeUnderBob(){ if(st.tab !== 'pend' || !G) return; G.tapeY0 = G.clampY + st.pend.L * G.ppm + 74; paper.setAttribute('y', n1(G.tapeY0 - 6)); paper.setAttribute('height', n1(G.tapeY1 - G.tapeY0 + 6)); }
    /* a setting changed: the period changes; it swings again from the same amplitude (a fresh release) */
    var prevSet = null;
    function prevT(){ prevSet = { T: T2(), tab: st.tab }; }
    function restart(){ if(mo.run) release(mo.A); paint(); }
    function setPrevA(a){ prevSet = { A: a, tab: st.tab }; say(cause.text()); }
    function placeControls(){
      if(!kit || !G) return;
      Object.keys(H_).forEach(function(k){ if(H_[k].place) H_[k].place(); });
      bar.style.left = '8px'; bar.style.right = '8px'; bar.style.top = '8px';
    }
    function buildBar(){
      var html = '';
      if(st.tab === 'spring') html = '<div class="ol2-seg ol2-mass" role="group" aria-label="Mass"><span class="ol2-seg-l" aria-hidden="true">Mass</span><button type="button" class="ol2-mb" data-s="-" aria-label="Take off a 0.25 kg block"' + (st.spring.m <= 0.251 ? ' disabled' : '') + '>−</button><span class="ol2-mv" aria-live="polite">' + S2(st.spring.m) + ' kg</span><button type="button" class="ol2-mb" data-s="+" aria-label="Add a 0.25 kg block"' + (st.spring.m >= 0.999 ? ' disabled' : '') + '>+</button></div>' +
        seg('k', 'Spring', [['soft', 'Soft'], ['stiff', 'Stiff']], st.spring.k) + seg('hang', 'Set up', [['0', 'Track'], ['1', 'Hanging']], st.spring.hang ? '1' : '0');
      else html = seg('bob', 'Bob', [['light', 'Light'], ['heavy', 'Heavy']], st.pend.bob) + seg('pl', 'On', PLAN.map(function(p){ return [p.k, p.name]; }), st.pend.pl);
      bar.innerHTML = html;
    }
    function seg(key, lab, items, val){ return '<div class="ol2-seg" role="group" aria-label="' + lab + '" data-k="' + key + '"><span class="ol2-seg-l" aria-hidden="true">' + lab + '</span>' + items.map(function(x){ return '<button type="button" class="ol2-segb" data-v="' + x[0] + '" aria-pressed="' + (x[0] === val) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
    bar.addEventListener('click', function(e){
      var mb = e.target.closest('.ol2-mb'); if(mb){ massClick(mb.getAttribute('data-s')); return; }
      var b = e.target.closest('.ol2-segb'); if(!b) return;
      var key = b.closest('.ol2-seg').getAttribute('data-k'), v = b.getAttribute('data-v');
      hideCue(true); cause.take(null); tourDid(key);
      if(key === 'hang'){ st.spring.hang = v === '1'; mo.run = false; mo.A = 0; mo.held = false; prevSet = null; if(head) head.purpose(purpose()); fadeBox(); built = ''; layout(); return; }
      prevT();
      if(key === 'k') st.spring.k = v; else if(key === 'bob') st.pend.bob = v; else if(key === 'pl') st.pend.pl = v;
      buildBar(); restart(); say(cause.text());
    });
    function massClick(sg){
      hideCue(true); cause.take(null); tourDid('mass'); prevT();
      st.spring.m = clamp(Math.round((st.spring.m + (sg === '+' ? 0.25 : -0.25)) * 100) / 100, 0.25, 1.0);
      var keep = { run: mo.run, A: mo.A }; buildBar(); built = ''; layout(); if(keep.run) release(keep.A); else paint();
      var f = bar.querySelector('.ol2-mb[data-s="' + sg + '"]'); if(f && !f.disabled) try{ f.focus({ preventScroll: true }); }catch(e){}
      say(cause.text());
    }
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); cause.take(null); st[st.tab] = Object.assign({}, DEF[st.tab]); mo.run = false; mo.A = 0; mo.held = false; prevSet = null; if(head) head.purpose(purpose()); fadeBox(); built = ''; buildBar(); layout(); });

    /* ---------------------------------------------------------------- the cause line */
    var causeQ = '';
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var nm = (window.innerWidth || 1000) < 640, parts, pre = '', Tn = S2(T2());
      if(st.tab === 'spring'){
        var s = st.spring, a = [{ t: 'm ' + S2(s.m) + ' kg', role: 'm' }, { t: 'k ' + kOf() + ' N/m', role: 'k', join: '+' }];
        if(mo.held) parts = a.concat([{ t: 'held ' + S2(Math.abs(mo.hx)) + ' m out', role: 'A' }, { t: 'let go', role: 'res' }]);
        else if(prevSet && prevSet.T != null && prevSet.tab === 'spring' && Math.abs(prevSet.T - T2()) > 0.004) parts = a.concat([{ t: (nm ? 'T ' : 'period ') + S2(prevSet.T) + ' → ' + Tn + ' s', role: 'T' }]);
        else parts = a.concat([{ t: (nm ? 'T ' : 'T = 2π√(m/k) = ') + Tn + ' s', role: 'T' }, { t: mo.run ? (nm ? 'A ' + S2(Math.abs(mo.A)) + ' m: same T' : 'amplitude ' + S2(Math.abs(mo.A)) + ' m changes nothing') : 'pull and let go', role: 'A' }]);
      } else {
        var p = st.pend, pl = PLAN.filter(function(q){ return q.k === p.pl; })[0], b = [{ t: 'L ' + S2(p.L) + ' m', role: 'k' }, { t: 'g ' + M.fmt(pl.g, 3) + ' m/s²', role: 'm', join: '+' }];
        if(mo.held) parts = b.concat([{ t: 'held ' + Math.round(Math.abs(mo.hx)) + '°', role: 'A' }, { t: 'let go', role: 'res' }]);
        else if(prevSet && prevSet.T != null && prevSet.tab === 'pend' && Math.abs(prevSet.T - T2()) > 0.004) parts = b.concat([{ t: (nm ? 'T ' : 'period ') + S2(prevSet.T) + ' → ' + Tn + ' s', role: 'T' }]);
        else parts = b.concat([{ t: (nm ? 'T ' : 'T = 2π√(L/g) = ') + Tn + ' s', role: 'T' }, { t: mo.run ? (nm ? 'bob, swing: same T' : 'the bob and the swing change nothing') : 'pull and let go', role: 'A' }]);
      }
      var q = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts, pre);
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec ol2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How this picture is drawn</h3><ul class="ol2-list">' +
      '<li>The pen on the cart (or the bob) draws on paper that runs past it at a steady speed, so the line on the tape is position against time. Lines across the tape are 0.5 s apart; one wave from crest to crest is one period. The tape stops while you hold the cart.</li>' +
      '<li>Spring: T = 2π√(m/k), the same for any amplitude. The cart is 0.25 kg and each brass block adds 0.25 kg; the soft spring is 20 N/m, the stiff one 80 N/m. No friction, so it keeps swinging. Hanging: the spring first stretches mg/k to a new rest position; it oscillates about that with the same period.</li>' +
      '<li>Pendulum: T = 2π√(L/g), the same for any bob. g is 9.8 m/s² on Earth, 1.62 on the Moon and 3.71 on Mars. The picture uses the small angle model of the equation sheet (x = A cos(2πt/T)); at 15° a real pendulum’s period is about 0.4% longer, so the angle stops at 15°.</li>' +
      '<li>The motion is x = A cos(2πt/T) from the moment you let go: the speed is largest at the rest position and the acceleration is largest at the ends (Test yourself asks this), and the energy goes back and forth between kinetic and potential (Test yourself: Energy at a point).</li>' +
      '<li>The energy meter (Track): the cart’s kinetic energy K and the spring’s potential energy U = ½kx², each as a share of the total ½kA². At the ends it is all U; passing the rest position it is all K; the two always add up to the same total.</li>' +
      '<li>The stopwatch shows the period once one full swing is done.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">On the cart (or the bob): each arrow key pulls it a step farther (Shift: bigger steps) and lets it go from there. The length: up and down.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle || 'How it works') + '</h3><div class="ol2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      // above the knob; on a phone the Spring tab's cue sits to the knob's right, clear of the choice pills above it
      // (review 2026-12-22)
      var cueAt = function(side){ return function(){
          var h2 = H_.x; if(!h2 || !G) return [0, 0];
          var r = h2.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / G.W;
          if(side === 'right') return [(r.right - b.left) / s - 20, (r.top + r.height / 2 - b.top) / s];
          return [(r.left + r.width / 2 - b.left) / s, (r.top - b.top) / s - 4];
        }; };
      ['spring', 'pend'].forEach(function(k){
        var dk = K.cue(layer, { key: 'apphys-ol-' + k, text: CUE[k], side: 'above', at: cueAt('above') }),
          ph = k === 'spring' ? K.cue(layer, { key: 'apphys-ol-' + k, text: 'Drag, let go', side: 'right', at: cueAt('right') }) : dk;
        cues[k] = { show: function(){ return (phone() ? ph : dk).show(); }, hide: function(u){ if(dk.active()) dk.hide(u); if(ph.active()) ph.hide(u); }, place: function(){ (dk.active() ? dk : ph).place(); }, active: function(){ return dk.active() || ph.active(); } };
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel) || stage.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.spring = K.tour({ key: 'apphys-ol-spring', label: 'Show me how', steps: [
        { id: 'pull', text: 'Drag the cart and let go. The pen draws its motion on the tape; the waves’ spacing is the period.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'mass', text: 'Add a block: the waves spread out (a longer period). Pull farther: taller waves, the same spacing.', target: function(){ return kr('.ol2-mass'); } },
        { id: 'k', text: 'A stiffer spring makes the period shorter.', target: function(){ return kr('.ol2-seg[data-k="k"]'); } }] });
      tours.pend = K.tour({ key: 'apphys-ol-pend', label: 'Show me how', steps: [
        { id: 'pull', text: 'Drag the bob to the side and let go.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'len', text: 'Drag the ruler’s knob: a longer string, a longer period.', target: function(){ return kr('.tk2-handle.is-quiet .tk2-knob'); } },
        { id: 'pl', text: 'Try the Moon: weaker gravity, a slower swing. A heavier bob changes nothing.', target: function(){ return kr('.ol2-seg[data-k="pl"]'); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 26;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      // never rebuild under a finger: a drag that changes the cause line's height waits until the drag ends
      if(Object.keys(H_).some(function(k){ return H_[k] && H_[k].dragging && H_[k].dragging(); })){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(clamp(availH(), ph ? 420 : 440, ph ? 580 : 640)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(440, Math.round(r.height)); }
      var sig = st.tab + (st.spring.hang ? 'h' : '') + st.spring.m + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; buildBar(); G = geo(); mcache = {};
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
      if(mo.run && !mo.held) start();
    }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      cause.take(null); mo.run = false; mo.A = 0; mo.held = false; prevSet = null;
      st.tab = v; built = ''; causeQ = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(purpose());
      if(tabs && tabs.value() !== v) tabs.value(v);
      fadeBox(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'oscillator-lab', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__ol = { st: st, mo: mo, geo: function(){ return G; }, drawn: function(){ return drawn; }, period: period, T2: T2, xNow: xNow, layout: layout, penAt: penAt, tapeXY: tapeXY,
      release: function(a){ release(a); paint(); }, set: function(o){ prevT(); Object.assign(st[st.tab], o); if(head) head.purpose(purpose()); if('hang' in o || 'm' in o){ built = ''; var keep = { run: mo.run, A: mo.A }; layout(); if(keep.run) release(keep.A); } else { tapeUnderBob(); buildBar(); makeControls(); restart(); } },
      advance: function(dt){ mo.t += dt; paint(); } };
    stage.setAttribute('data-tab', 'spring');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* ------------------------------------------------------------ art */
  function defs(id){
    return '<defs>' +
      '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-m1"/><stop offset="1" class="ol-m2"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ol-b2"/><stop offset=".4" class="ol-b1"/><stop offset="1" class="ol-b2"/></linearGradient>' +
      '<radialGradient id="' + id + 'r" cx=".35" cy=".32" r=".75"><stop offset="0" class="ol-b1"/><stop offset="1" class="ol-b2"/></radialGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-w1"/><stop offset="1" class="ol-w2"/></linearGradient>' +
      '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ol-c1"/><stop offset="1" class="ol-c2"/></linearGradient>' +
      '<pattern id="' + id + 'h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="ol-hatch"/></pattern>' +
      '</defs>';
  }
  /* A coil spring from (x1, y1) to (x2, y2): straight leads, then n turns of
     width w drawn as a zigzag with a lighter back stroke, so it reads as a
     helix and stretches with the motion. */
  function coil(x1, y1, x2, y2, n, w){
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var lead = Math.min(12, L * 0.12), a = lead, b = L - lead, seg = (b - a) / (2 * n);
    var front = 'M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 + ux * a) + ' ' + n1(y1 + uy * a), back = '';
    for(var i = 0; i < 2 * n; i++){
      var t = a + seg * (i + 0.5), side = i % 2 ? -1 : 1, X = x1 + ux * t + px * side * w / 2, Y = y1 + uy * t + py * side * w / 2;
      if(i % 2){ back += 'M' + n1(x1 + ux * (t - seg) + px * w / 2) + ' ' + n1(y1 + uy * (t - seg) + py * w / 2) + 'L' + n1(X) + ' ' + n1(Y); }
      front += 'L' + n1(X) + ' ' + n1(Y);
    }
    front += 'L' + n1(x1 + ux * b) + ' ' + n1(y1 + uy * b) + 'L' + n1(x2) + ' ' + n1(y2);
    return '<path class="ol-coilb" d="' + back + '"/><path class="ol-coil" d="' + front + '"/>';
  }
  function cartArt(id, x, y, w, h){
    return '<rect class="ol-body" x="' + n1(x - w / 2) + '" y="' + n1(y - h) + '" width="' + n1(w) + '" height="' + n1(h - 6) + '" rx="6" fill="url(#' + id + 'c)" stroke="#173F5F" stroke-width="1.2"/>' +
      '<rect x="' + n1(x - w / 2 + 6) + '" y="' + n1(y - h + 5) + '" width="' + n1(w - 12) + '" height="4" rx="2" fill="#fff" opacity=".3"/>' +
      [-1, 1].map(function(sg){ return '<circle cx="' + n1(x + sg * w * 0.28) + '" cy="' + n1(y - 6) + '" r="7" fill="url(#' + id + 'm)" class="ol-metal"/><circle cx="' + n1(x + sg * w * 0.28) + '" cy="' + n1(y - 6) + '" r="2" fill="#2E3438"/>'; }).join('');
  }
  function massArt(id, x, y, w, h, label){
    return '<rect class="ol-body" x="' + n1(x - w / 2) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="5" fill="url(#' + id + 'b)" stroke="#6B4E12" stroke-width="1.2"/>' +
      '<rect x="' + n1(x - w / 2 + 3) + '" y="' + n1(y + 3) + '" width="' + n1(w - 6) + '" height="3" rx="1.5" fill="#fff" opacity=".35"/>' +
      (label ? '<text x="' + n1(x) + '" y="' + n1(y + h / 2 + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#2B2205">' + esc(label) + '</text>' : '');
  }
  function kgTxt(m){ return m < 1 ? Math.round(m * 1000) + ' g' : F(m, 2).replace(/0$/, '') + ' kg'; }

  /* ------------------------------------------------------------ quiz */
  function figure(p){
    var f = p.fig, id = nid('olq'), W = 520, H = 200, out = '', label = '';
    if(f.kind === 'spring'){
      var A = f.A, ppm = Math.min(1100, 160 / A), eqX = 300, y = 150,   // +A and the cart stay inside the frame up to A = 0.20 m
        cx = eqX + (f.x != null ? f.x : A) * ppm;
      out += '<rect class="ol-wood" x="20" y="' + y + '" width="' + (W - 30) + '" height="14" rx="3" fill="url(#' + id + 'w)"/><rect class="ol-wall" x="14" y="40" width="22" height="' + (y - 40) + '"/><rect x="14" y="40" width="22" height="' + (y - 40) + '" fill="url(#' + id + 'h)"/>' +
        '<line class="ol-eq" x1="' + eqX + '" x2="' + eqX + '" y1="40" y2="' + (y + 22) + '"/><text class="ol-tm" x="' + eqX + '" y="' + (y + 36) + '" text-anchor="middle">x = 0</text>' +
        [-1, 1].map(function(sg){ return '<line class="ol-amp" x1="' + n1(eqX + sg * A * ppm) + '" x2="' + n1(eqX + sg * A * ppm) + '" y1="52" y2="' + (y + 18) + '"/><text class="ol-tm" x="' + n1(eqX + sg * A * ppm) + '" y="48" text-anchor="middle">' + (sg < 0 ? '−A' : '+A') + '</text>'; }).join('') +
        coil(36, y - 26, cx - 36, y - 26, 11, 22) + cartArt(id, cx, y, 72, 46);
      label = 'A cart on a spring on a level track, with the equilibrium position x = 0 and the turning points plus and minus A marked' + (f.x != null ? '; the cart is shown at x = ' + gv(f.x) + ' m' : '') + '.';
    } else if(f.kind === 'pendulum'){
      H = 230; var px = W / 2, py = 24, L = 170, a = M.rad(f.ang * 2.2), bx = px + L * Math.sin(a), by = py + L * Math.cos(a);
      out += '<rect class="ol-metal" x="' + (px - 110) + '" y="' + (py - 14) + '" width="220" height="10" rx="3" fill="url(#' + id + 'm)"/><line class="ol-eq" x1="' + px + '" x2="' + px + '" y1="' + py + '" y2="' + (py + L + 24) + '"/>' +
        '<line class="ol-string" x1="' + px + '" y1="' + py + '" x2="' + n1(bx) + '" y2="' + n1(by) + '"/><circle cx="' + n1(bx) + '" cy="' + n1(by) + '" r="16" fill="url(#' + id + 'r)" stroke="#6B4E12" stroke-width="1.2"/>' +
        '<path class="ol-arc" d="M' + px + ' ' + (py + 60) + 'A60 60 0 0 0 ' + n1(px + 60 * Math.sin(a)) + ' ' + n1(py + 60 * Math.cos(a)) + '"/><text class="ol-t" x="' + n1(px + 70 * Math.sin(a / 2) + 4) + '" y="' + n1(py + 70 * Math.cos(a / 2)) + '">' + f.ang + '°</text>' +
        '<text class="ol-tm" x="' + n1(px - 12) + '" y="' + n1(py + L * 0.55) + '" text-anchor="end">ℓ</text>';
      label = 'A simple pendulum pulled ' + f.ang + ' degrees to the side (angle drawn larger for clarity).';
    } else {
      H = 250; var GL = 70, GR = 20, GT = 20, GB = 40, PW = W - GL - GR, PH = H - GT - GB, tMax = 2 * f.T, yM = f.A * 1.5;
      function X(t){ return GL + t / tMax * PW; } function Y(v){ return GT + PH / 2 - v / yM * PH / 2; }
      for(var i = 0; i <= 8; i++){ var t = i * f.T / 4; out += '<line class="ol-g-grid" x1="' + n1(X(t)) + '" x2="' + n1(X(t)) + '" y1="' + GT + '" y2="' + (GT + PH) + '"/>' + (i % 2 === 0 ? '<text class="ol-g-tick" font-size="12" x="' + n1(X(t)) + '" y="' + (GT + PH + 16) + '" text-anchor="middle">' + gv(Number(M.fixed(t, 3))) + '</text>' : ''); }
      [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].forEach(function(k){ var yv = k * f.A; out += '<line class="' + (k ? 'ol-g-grid' : 'ol-g-zero') + '" x1="' + GL + '" x2="' + (GL + PW) + '" y1="' + n1(Y(yv)) + '" y2="' + n1(Y(yv)) + '"/>' + (Math.abs(k) === 1 || Math.abs(k) === 0.5 ? '<text class="ol-g-tick" font-size="12" x="' + (GL - 6) + '" y="' + n1(Y(yv) + 4) + '" text-anchor="end">' + M.fmt(yv, 2) + '</text>' : ''); });
      var pts = []; for(var j = 0; j <= 240; j++){ var tt = j / 240 * tMax; pts.push(n1(X(tt)) + ',' + n1(Y(f.A * Math.cos(TAU * tt / f.T + f.phase)))); }
      out = '<rect class="ol-g-bg" x="' + GL + '" y="' + GT + '" width="' + PW + '" height="' + PH + '"/>' + out + '<line class="ol-g-axis" x1="' + GL + '" x2="' + GL + '" y1="' + GT + '" y2="' + (GT + PH) + '"/>' +
        '<polyline class="ol-g-line ol-g-x" points="' + pts.join(' ') + '"/>' +
        '<line class="ol-g-T" x1="' + n1(X(f.mark)) + '" x2="' + n1(X(f.mark)) + '" y1="' + GT + '" y2="' + (GT + PH) + '" stroke-dasharray="5 4"/><text class="ol-g-Tt" font-size="12" x="' + n1(X(f.mark) + 4) + '" y="' + (GT + 12) + '">marked time</text>' +
        '<text class="ol-g-lbl" x="8" y="' + (GT + PH / 2 - 6) + '">x (m)</text><text class="ol-g-lbl" x="' + (GL + PW) + '" y="' + (H - 6) + '" text-anchor="end">t (s)</text>';
      label = 'A graph of position x against time t for two periods of simple harmonic motion, with a grid and a marked time.';
    }
    return '<figure class="cd-fig ol-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" class="phys-scene phys-svg" role="img" aria-label="' + esc(label) + '">' + defs(id) + out + '</svg></figure>';
  }
  function quiz(pane, data){
    T.drill(pane, data, {
      slug: 'oscillator-lab', generate: OL.generate,
      types: [{ value: 'period', label: 'Period and frequency' }, { value: 'change', label: 'What changes the period' }, { value: 'points', label: 'Where speed and acceleration peak' }, { value: 'energy', label: 'Energy at a point' }, { value: 'graph', label: 'Read an x–t graph' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { period: 'Period and frequency', change: 'What changes the period?', points: 'Speed and acceleration', energy: 'Energy in SHM', graph: 'Read the graph' }[p.type]; },
      extra: function(host, p){ host.innerHTML = figure(p); }
    });
  }
})();
