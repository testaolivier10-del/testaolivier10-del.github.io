/* Energy bar charts (Unit 3; docs/apphys-spec.md section 6). OWNED BY THIS TOOL
   ONLY. Job: watch energy move between stores while YOU choose the system,
   and see that the bars change with the system (inside: a potential energy
   or thermal bar; outside: work across the boundary).

   Explore (tools v2, docs/tools-v2-phys-energy-bar-charts-brief.md): four
   tabs on the shared kit (below). The first version, for the record: four scenes (a skater on a valley, hill or drop track, dragged to
   any start point; a spring launcher onto a ramp; a block sliding down a
   ramp onto a rough floor; a cable lifting a box), run from the model in
   ApPhysMath.energyBarCharts (sim, ledger). Live bars for K, U_g, U_s and
   thermal energy for the stores inside the chosen system, a W column for
   the work done by everything outside it (stacked by agent), a ghost of the
   start bars and the line "start + W = now". Speed, height and (for the
   lift) power read out on the stage.

   Test yourself: ApPhysTools.drill over the model's generate(): pick the
   system and build before/after bar charts by dragging bars (or typing),
   then speed, height, spring compression, work by friction, work by a
   force, power and kinetic energy, each slip named. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.energyBarCharts || !S) return;
  var E = M.energyBarCharts, esc = T.esc;
  // This tool's own stylesheet (the generator loads only phys-tools.css).
  (function(){
    var href = (window.ApPhysBase || '../') + 'assets/tools/energy-bar-charts.css';
    if(!document.querySelector('link[href$="tools/energy-bar-charts.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  })();
  function J(x){ return Math.abs(x) < 0.05 ? '0 J' : M.fmt(x, 3) + ' J'; }
  function F1(x, d){ return T.F(x, d == null ? 1 : d); }
  function sub(t){ return String(t).replace(/_(\w+)/, '<tspan class="eb-sub" dy="4" font-size="0.72em">$1</tspan>'); }
  function subH(t){ return String(t).replace(/_(\w+)/, '<sub>$1</sub>'); }
  /* Phones (docs/tools-phone-pass.md): the scene and bars draw in fixed
     viewBox units, so on a phone each svg gets --eb-k = viewBox units per CSS
     px (1 to 4) and energy-bar-charts.css multiplies its phone font sizes by
     it: the labels keep their on-screen size however small the picture is. */
  function kfit(root){
    if(!root) return;
    var ph = !!(root.closest && root.closest('.ls-phone'));
    [].slice.call(root.querySelectorAll('svg.phys-scene')).forEach(function(svg){
      var vb = svg.viewBox && svg.viewBox.baseVal, r = svg.getBoundingClientRect();
      if(!ph || !vb || !vb.width || r.width < 20 || r.height < 20){ svg.style.removeProperty('--eb-k'); return; }
      var k = 1 / Math.min(r.width / vb.width, r.height / vb.height);
      svg.style.setProperty('--eb-k', String(Math.round(Math.max(1, Math.min(4, k)) * 100) / 100));
    });
  }
  function onPhone(el){ return !!(el && el.closest && el.closest('.ls-phone')); }

  T.mount('energy-bar-charts', function(app, data){
    document.body.classList.add('eb2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'energy-bar-charts', labels: ['Explore', 'Test yourself'],
      explore: function(pane){ ex = explore(pane, data, kit); },
      quiz: function(pane){ quiz(pane, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore */
  var STORE = {
    K: { sym: 'K', name: 'kinetic energy', cls: 'eb-k' },
    Ug: { sym: 'U_g', name: 'gravitational potential energy', cls: 'eb-ug', ag: 'earth' },
    Us: { sym: 'U_s', name: 'elastic (spring) energy', cls: 'eb-us', ag: 'spring' },
    Eth: { sym: 'E_th', name: 'thermal energy', cls: 'eb-th', ag: 'surface' }
  };
  var WORK = { grav: { name: 'gravity (Earth)', cls: 'eb-ug' }, spring: { name: 'the spring', cls: 'eb-us' }, fric: { name: 'friction', cls: 'eb-th' }, cable: { name: 'the cable', cls: 'eb-cable' } };
  var SCENE_UI = {
    skater: { label: 'Skater', obj: 'skater', surf: 'track', stores: ['K', 'Ug', 'Eth'] },
    launcher: { label: 'Launcher', obj: 'block', surf: 'floor', stores: ['K', 'Ug', 'Us'] },
    ramp: { label: 'Ramp', obj: 'block', surf: 'floor', stores: ['K', 'Ug', 'Eth'] },
    lift: { label: 'Lift', obj: 'box', surf: null, stores: ['K', 'Ug'] }
  };
  var VW = 640, VH = 330, SIZE = { skater: 330, launcher: 250, ramp: 205, lift: 330 };

  /* ============================================================== explore (tools v2)
     docs/tools-v2-phys-energy-bar-charts-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea:
     energy moves between kinds and the total stays, unless a force from outside the system does work. Four tabs, one
     picture each, with the bar chart drawn as glass tubes of liquid beside the scene (under it on a phone):
       1 Skate park: drag the skater to any point of the half pipe and let go; K and U_g trade, the total never changes.
       2 Spring: drag the block back against the spring; U_s becomes K, then U_g on the ramp.
       3 Friction: drag the block up the ramp; on the rough floor K becomes thermal energy. Quiet: the floor in or out
         of the system (in: a thermal tube, the total stays; out: friction's work is a bar below zero, the total drops).
       4 Lift: drag the stop marker to choose how high a motor lifts a box; the cable's work fills U_g and K; power.
     Every tube, number and word is read from the model's state on the drawn frame (ApPhysMath.energyBarCharts: sim,
     ledger), whose integrator keeps start + work = now exactly. */
  var PURPOSE = { skate: 'Drop the skater and watch the energy trade places.', spring: 'Squeeze the spring and follow the energy.', friction: 'Slide a block onto rough ground: where does the energy go?', lift: 'Lift a box: the cable’s work becomes energy.' };
  var CUE = { skate: 'Drag the skater', spring: 'Drag the block back', friction: 'Drag the block up', lift: 'Drag to set the height' };
  var NAME = { K: 'kinetic', Ug: 'gravitational', Us: 'spring', Eth: 'thermal', Wc: 'cable’s work', Wf: 'friction’s work', tot: 'total' };
  var NS3 = 'http://www.w3.org/2000/svg';
  function n1(x){ return Math.round(x * 10) / 10; }
  function cl(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(x){ return Math.round(x * 10) / 10; }
  function tnow(){ return window.performance ? performance.now() : Date.now(); }
  function EJ(x){ var a = Math.abs(x), s = x < -1e-9 ? '−' : ''; if(a < 0.05) return '0 J'; if(a < 100) return s + a.toFixed(1) + ' J'; if(a < 1000) return s + Math.round(a) + ' J'; return s + (a / 1000).toFixed(2) + ' kJ'; }
  function sy(a, b){ return a + '<tspan class="eb2-sub" dy="3">' + b + '</tspan><tspan dy="-3"></tspan>'; }

  function explore(pane, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'eb2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'skate', items: [{ value: 'skate', label: 'Skate park', short: 'Skate' }, { value: 'spring', label: 'Spring' }, { value: 'friction', label: 'Friction' }, { value: 'lift', label: 'Lift' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.skate, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'eb2-scene'; box.id = 'eb2-scene';
    box.innerHTML = '<svg class="eb2-svg" xmlns="' + NS3 + '" role="img" aria-labelledby="eb2-t"><title id="eb2-t">A skater on a half pipe, with the energy shown as tubes of liquid.</title><defs></defs><g class="eb2-bg"></g><g class="eb2-world"></g><g class="eb2-tubes"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.eb2-bg'), gW = svg.querySelector('.eb2-world'), gT = svg.querySelector('.eb2-tubes'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    var lines = document.createElement('div'); lines.className = 'eb2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var btns = document.createElement('div'); btns.className = 'eb2-btns';
    var playB = document.createElement('button'); playB.type = 'button'; playB.className = 'tk2-btn eb2-play';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm eb2-again'; again.textContent = 'Start over';
    btns.appendChild(playB); btns.appendChild(again);
    lines.appendChild(cause.el); lines.appendChild(btns);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 80); }

    var DEF = { skate: { track: 'valley', s0: 1.4 }, spring: { xc: 0.30 }, friction: { h: 1.5, floorIn: true }, lift: { H: 6, v: 1 } };
    var st = { tab: 'skate', mode: 'explore', run: null, s0: null, now: null, playing: false, held: false, ride: 0, done: false,
      skate: Object.assign({}, DEF.skate), spring: Object.assign({}, DEF.spring), friction: Object.assign({}, DEF.friction), lift: Object.assign({}, DEF.lift) };
    var G = null, W = 0, H = 0, built = '', raf = 0, lastT = 0, H_ = {}, cue = null, tour = null, Emax = 1;
    function red(){ return kit ? K.reduced() : T.reduced(); }

    /* ---------------------------------------------------------------- the run (the model) */
    function makeRun(){
      var t = st.tab;
      if(t === 'skate') return E.sim('skater', { track: st.skate.track, s0: st.skate.s0, m: 50, mu: 0, g: 9.8 });
      if(t === 'spring') return E.sim('launcher', { m: 1, k: 300, x: st.spring.xc, g: 9.8 });
      if(t === 'friction') return E.sim('ramp', { m: 2, h: st.friction.h, mu: 0.4, g: 9.8 });
      return E.sim('lift', { m: 40, H: st.lift.H, v: st.lift.v, a: 1.5, g: 9.8 });
    }
    function sysOf(){ return st.tab === 'friction' ? { earth: true, surface: !!st.friction.floorIn, spring: false } : { earth: true, spring: true, surface: true }; }
    function reset(play){
      st.run = makeRun(); st.s0 = st.run.state(); st.now = st.s0; st.done = false; st.ride = 0;
      Emax = st.tab === 'lift' ? 40 * 9.8 * st.lift.H + 0.5 * 40 * st.lift.v * st.lift.v : Math.max(1, st.s0.E0);
      st.playing = !!play; if(play) kick();
      paintButtons();
    }
    /* The columns of the bar chart, from the ledger of the drawn state. */
    function columns(){
      var s0 = st.s0, s = st.now, L = E.ledger(s0, s, sysOf()), c = [];
      if(st.tab === 'lift') c.push({ k: 'Wc', v: L.work.cable, role: 'work' });
      if(st.tab === 'spring') c.push({ k: 'Us', v: L.now.Us, role: 'us' });
      c.push({ k: 'K', v: L.now.K, role: 'k' });
      c.push({ k: 'Ug', v: L.now.Ug, role: 'ug' });
      if(st.tab === 'friction'){ if(st.friction.floorIn) c.push({ k: 'Eth', v: L.now.Eth, role: 'th' }); else c.push({ k: 'Wf', v: L.work.fric, role: 'work' }); }
      c.push({ k: 'tot', v: L.totalNow, role: 'tot' });
      return { cols: c, L: L };
    }

    /* ---------------------------------------------------------------- geometry */
    function geo(w, h, phone){
      var g = { W: w, H: h, ph: phone, side: !phone && w >= 640 };
      if(g.side){ g.sc = { x: 0, y: 0, w: Math.round(w * 0.64), h: h }; g.tb = { x: g.sc.w, y: 0, w: w - g.sc.w, h: h }; }
      else { var th = Math.round(cl(h * 0.4, 170, 240)); g.sc = { x: 0, y: 0, w: w, h: h - th }; g.tb = { x: 0, y: h - th, w: w, h: th }; }
      return g;
    }
    var view = null;   // world (m) to picture: { ppm, ox, oy }
    function fitView(){
      var t = st.tab, b;
      if(t === 'skate') b = { x0: -0.3, x1: 10.3, y0: -0.4, y1: st.skate.track === 'drop' ? 7.9 : 7.2 };
      else if(t === 'spring') b = { x0: -0.6, x1: 11.4, y0: -0.5, y1: 4.6 };
      else if(t === 'friction') b = { x0: -0.6, x1: 3 / Math.tan(35 * Math.PI / 180) + 11, y0: -0.5, y1: 4.2 };
      else b = { x0: -3.2, x1: 3.2, y0: -0.6, y1: 12.2 };
      var sc = G.sc, pad = 14, top = 46, ppm = Math.min((sc.w - 2 * pad) / (b.x1 - b.x0), (sc.h - top - pad) / (b.y1 - b.y0));
      if(camOn()){
        /* phones, Spring tab: a camera about 3.6 m wide. While the spring is squeezed it frames the wall, the spring
           and the block (the block sits left of the follow point, so the frame holds still while you drag); once the
           block runs past that point the camera follows it along the floor and up the ramp. */
        var Wz = 3.6, zp = (sc.w - 2 * pad) / Wz, Hz = (sc.h - top - pad) / zp, q = st.now || st.s0, bp = E.at(st.run.path, (q ? q.s : 0) + 0.2);
        var x0 = cl(bp.x - Wz * 0.4, b.x0, b.x1 - Wz), y0 = Math.max(b.y0, Math.min(bp.y - Hz * 0.3, b.y1 - Hz));
        view = { ppm: zp, ox: sc.x + pad - x0 * zp, oy: sc.y + sc.h - pad + y0 * zp, b: b, cam: true };
        return;
      }
      view = { ppm: ppm, ox: sc.x + (sc.w - (b.x1 - b.x0) * ppm) / 2 - b.x0 * ppm, oy: sc.y + sc.h - pad + b.y0 * ppm, b: b };
    }
    function camOn(){ return st.tab === 'spring' && G && G.ph && !!st.run; }
    function X(x){ return view.ox + x * view.ppm; }
    function Y(y){ return view.oy - y * view.ppm; }
    function toW(px, py){ return [(px - view.ox) / view.ppm, (view.oy - py) / view.ppm]; }

    /* ---------------------------------------------------------------- the drawn scene */
    function defs(){
      return '<linearGradient id="eb2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="eb2-s1"/><stop offset="1" class="eb2-s2"/></linearGradient>' +
        '<linearGradient id="eb2-conc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="eb2-c1"/><stop offset="1" class="eb2-c2"/></linearGradient>' +
        '<linearGradient id="eb2-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="eb2-g1"/><stop offset="0.35" class="eb2-g2"/><stop offset="1" class="eb2-g3"/></linearGradient>' +
        '<linearGradient id="eb2-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="eb2-w1"/><stop offset="1" class="eb2-w2"/></linearGradient>';
    }
    function trackPts(P){ var pts = []; for(var i = 0; i <= P.n; i += 8) pts.push(n1(X(P.x[i])) + ',' + n1(Y(P.y[i]))); pts.push(n1(X(P.x[P.n])) + ',' + n1(Y(P.y[P.n]))); return pts; }
    function build(){
      var g = G, w = g.W, h = g.H, sc = g.sc;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.querySelector('defs').innerHTML = defs();
      fitView();
      paintBg();
      var tb = g.tb;
      gT.innerHTML = '<rect class="eb2-panel" x="' + tb.x + '" y="' + tb.y + '" width="' + tb.w + '" height="' + tb.h + '"/>';
      gW.innerHTML = '';
    }
    function paintBg(){
      var sc = G.sc;
      var bg = '<rect x="' + sc.x + '" y="' + sc.y + '" width="' + sc.w + '" height="' + sc.h + '" fill="url(#eb2-sky)"/>';
      var gy = Y(0);
      if(st.tab === 'skate'){
        // dusk: a low sun and a city line behind the park
        bg += '<circle class="eb2-sun" cx="' + n1(sc.x + sc.w * 0.78) + '" cy="' + n1(gy - sc.h * 0.18) + '" r="' + n1(Math.min(sc.w, sc.h) * 0.07) + '"/>';
        var cityP = 'M' + sc.x + ' ' + n1(gy);
        for(var i = 0; i < 18; i++){ var bx = sc.x + sc.w * i / 18, bh = sc.h * (0.08 + 0.1 * ((i * 41) % 7) / 6); cityP += ' L' + n1(bx) + ' ' + n1(gy - bh) + ' L' + n1(bx + sc.w / 18) + ' ' + n1(gy - bh); }
        bg += '<path class="eb2-city" d="' + cityP + ' L' + (sc.x + sc.w) + ' ' + n1(gy) + ' Z"/>';
      }
      if(gy < sc.y + sc.h) bg += '<rect class="eb2-ground" x="' + sc.x + '" y="' + n1(gy) + '" width="' + sc.w + '" height="' + n1(sc.y + sc.h - gy) + '"/>';
      gBg.innerHTML = bg;
    }
    function sceneSkate(s){
      var P = st.run.path, pts = trackPts(P), out = '';
      out += '<polygon class="eb2-pipe" fill="url(#eb2-conc)" points="' + pts.join(' ') + ' ' + n1(X(P.x[P.n])) + ',' + n1(Y(-0.4)) + ' ' + n1(X(P.x[0])) + ',' + n1(Y(-0.4)) + '"/>';
      out += '<polyline class="eb2-coping" points="' + pts.join(' ') + '"/>';
      // decks at both lips
      out += '<rect class="eb2-deck" x="' + n1(X(P.x[0]) - 12) + '" y="' + n1(Y(P.y[0])) + '" width="14" height="' + n1(Y(-0.4) - Y(P.y[0])) + '"/><rect class="eb2-deck" x="' + n1(X(P.x[P.n]) - 2) + '" y="' + n1(Y(P.y[P.n])) + '" width="14" height="' + n1(Y(-0.4) - Y(P.y[P.n])) + '"/>';
      // the skater, upright to the track's surface
      var p = { x: s.x, y: s.y, th: s.th }, u = view.ppm, deg = -p.th * 180 / Math.PI;
      out += '<g class="eb2-skater" transform="translate(' + n1(X(p.x)) + ' ' + n1(Y(p.y)) + ') rotate(' + n1(deg) + ')">' +
        '<rect class="eb2-board" x="' + n1(-0.42 * u) + '" y="' + n1(-0.1 * u) + '" width="' + n1(0.84 * u) + '" height="' + n1(0.06 * u) + '" rx="' + n1(0.03 * u) + '"/>' +
        '<circle class="eb2-wheel" cx="' + n1(-0.28 * u) + '" cy="' + n1(-0.03 * u) + '" r="' + n1(0.05 * u) + '"/><circle class="eb2-wheel" cx="' + n1(0.28 * u) + '" cy="' + n1(-0.03 * u) + '" r="' + n1(0.05 * u) + '"/>' +
        '<path class="eb2-legs" d="M' + n1(-0.16 * u) + ' ' + n1(-0.11 * u) + ' L' + n1(-0.06 * u) + ' ' + n1(-0.55 * u) + ' L' + n1(0.02 * u) + ' ' + n1(-0.9 * u) + ' M' + n1(0.18 * u) + ' ' + n1(-0.11 * u) + ' L' + n1(0.1 * u) + ' ' + n1(-0.55 * u) + ' L' + n1(0.02 * u) + ' ' + n1(-0.9 * u) + '" stroke-width="' + n1(0.11 * u) + '"/>' +
        '<path class="eb2-body" d="M' + n1(0.02 * u) + ' ' + n1(-0.9 * u) + ' L' + n1(0.06 * u) + ' ' + n1(-1.38 * u) + '" stroke-width="' + n1(0.2 * u) + '"/>' +
        '<path class="eb2-arms" d="M' + n1(-0.34 * u) + ' ' + n1(-1.12 * u) + ' L' + n1(0.06 * u) + ' ' + n1(-1.3 * u) + ' L' + n1(0.42 * u) + ' ' + n1(-1.1 * u) + '" stroke-width="' + n1(0.08 * u) + '"/>' +
        '<circle class="eb2-head" cx="' + n1(0.07 * u) + '" cy="' + n1(-1.56 * u) + '" r="' + n1(0.13 * u) + '"/><path class="eb2-helmet" d="M' + n1(-0.07 * u) + ' ' + n1(-1.57 * u) + ' A' + n1(0.15 * u) + ' ' + n1(0.15 * u) + ' 0 0 1 ' + n1(0.22 * u) + ' ' + n1(-1.57 * u) + ' Z"/></g>';
      return out;
    }
    function sceneSpring(s){
      var P = st.run.path, pts = trackPts(P), out = '', L0 = E.LAUNCH.L0, u = view.ppm;
      out += '<polygon class="eb2-floor" fill="url(#eb2-conc)" points="' + pts.join(' ') + ' ' + n1(X(P.x[P.n])) + ',' + n1(Y(-0.5)) + ' ' + n1(X(P.x[0])) + ',' + n1(Y(-0.5)) + '"/><polyline class="eb2-edge" points="' + pts.join(' ') + '"/>';
      out += '<rect class="eb2-wall" x="' + n1(X(-0.6)) + '" y="' + n1(Y(1.1)) + '" width="' + n1(0.6 * u) + '" height="' + n1(Y(-0.5) - Y(1.1)) + '"/>';
      // the spring: from the wall to the block's back while compressed, else to its relaxed end
      var end = Math.min(s.s, L0), n = 14, cp = [];
      for(var i = 0; i <= n * 2; i++){ var f = i / (n * 2), x = end * f, yy = 0.22 + (i === 0 || i === n * 2 ? 0 : (i % 2 ? 0.13 : -0.13)); cp.push(n1(X(x)) + ',' + n1(Y(yy))); }
      out += '<polyline class="eb2-coil" points="' + cp.join(' ') + '"/>';
      out += blockAt(P, s.s + 0.2, 0.4, 0.34, 'eb2-blk');
      return out;
    }
    function blockAt(P, sMid, w2, h2, cls){
      var p = E.at(P, sMid), u = view.ppm, deg = -p.th * 180 / Math.PI;
      return '<g class="' + cls + '" transform="translate(' + n1(X(p.x)) + ' ' + n1(Y(p.y)) + ') rotate(' + n1(deg) + ')"><rect x="' + n1(-w2 / 2 * u) + '" y="' + n1(-h2 * u) + '" width="' + n1(w2 * u) + '" height="' + n1(h2 * u) + '" rx="' + n1(0.04 * u) + '" fill="url(#eb2-wood)"/><path class="eb2-grain" d="M' + n1(-w2 / 2 * u + 3) + ' ' + n1(-h2 * u * 0.5) + ' H' + n1(w2 / 2 * u - 3) + '"/></g>';
    }
    function sceneFriction(s){
      var P = st.run.path, pts = trackPts(P), out = '', u = view.ppm;
      out += '<polygon class="eb2-floor" fill="url(#eb2-conc)" points="' + pts.join(' ') + ' ' + n1(X(P.x[P.n])) + ',' + n1(Y(-0.5)) + ' ' + n1(X(P.x[0])) + ',' + n1(Y(-0.5)) + '"/><polyline class="eb2-edge" points="' + pts.join(' ') + '"/>';
      // the rough floor: a gritty band where friction acts
      out += '<line class="eb2-rough" x1="' + n1(X(P.floorX)) + '" x2="' + n1(X(P.x[P.n])) + '" y1="' + n1(Y(0) + 2) + '" y2="' + n1(Y(0) + 2) + '"/>';
      out += blockAt(P, s.s + 0.25, 0.5, 0.4, 'eb2-blk' + (s.Eth - st.s0.Eth > 0.05 && s.v !== 0 ? ' is-hot' : ''));
      return out;
    }
    function sceneLift(s){
      var u = view.ppm, out = '', top = 11.4, x = 0;
      // a building under construction behind the hoist: floors every 3 m with windows
      out += '<rect class="eb2-bldg" x="' + n1(X(0.9)) + '" y="' + n1(Y(12)) + '" width="' + n1(2.2 * u) + '" height="' + n1(Y(0) - Y(12)) + '"/>';
      for(var fl = 0; fl < 4; fl++) for(var wn = 0; wn < 2; wn++) out += '<rect class="eb2-win" x="' + n1(X(1.15 + wn * 1.0)) + '" y="' + n1(Y(fl * 3 + 2.3)) + '" width="' + n1(0.7 * u) + '" height="' + n1(1.2 * u) + '"/>';
      for(fl = 1; fl < 4; fl++) out += '<line class="eb2-slab" x1="' + n1(X(0.9)) + '" x2="' + n1(X(3.1)) + '" y1="' + n1(Y(fl * 3)) + '" y2="' + n1(Y(fl * 3)) + '"/>';
      out += '<rect class="eb2-tower" x="' + n1(X(-2.6)) + '" y="' + n1(Y(top + 0.4)) + '" width="' + n1(0.5 * u) + '" height="' + n1(Y(0) - Y(top + 0.4)) + '"/>';
      out += '<rect class="eb2-beam" x="' + n1(X(-2.6)) + '" y="' + n1(Y(top + 0.4)) + '" width="' + n1(2.9 * u) + '" height="' + n1(0.3 * u) + '"/>';
      out += '<g class="eb2-motor"><rect x="' + n1(X(-0.55)) + '" y="' + n1(Y(top + 1.2)) + '" width="' + n1(1.1 * u) + '" height="' + n1(0.8 * u) + '" rx="4"/><circle cx="' + n1(X(0)) + '" cy="' + n1(Y(top)) + '" r="' + n1(0.3 * u) + '"/></g>';
      var by = s.y, bs = 0.9;
      out += '<line class="eb2-cable" x1="' + n1(X(0)) + '" x2="' + n1(X(0)) + '" y1="' + n1(Y(top)) + '" y2="' + n1(Y(by + bs)) + '"/>';
      out += '<g class="eb2-box"><rect x="' + n1(X(-bs / 2)) + '" y="' + n1(Y(by + bs)) + '" width="' + n1(bs * u) + '" height="' + n1(bs * u) + '" rx="3" fill="url(#eb2-wood)"/><path class="eb2-grain" d="M' + n1(X(-bs / 2) + 3) + ' ' + n1(Y(by + bs / 2)) + ' H' + n1(X(bs / 2) - 3) + '"/></g>';
      // the stop marker: a bracket on the tower at the chosen height (the box's bottom stops there)
      var hy = Y(st.lift.H);
      out += '<path class="eb2-stop" d="M' + n1(X(-2.1)) + ' ' + n1(hy) + ' H' + n1(X(-0.7)) + '"/>';
      return out;
    }

    /* ---------------------------------------------------------------- the tubes, from the drawn state */
    var drawnCols = null;
    function paintTubes(){
      var g = G, tb = g.tb, C = columns(), cols = C.cols, n = cols.length, neg = cols.some(function(c){ return c.role === 'work' && c.v < -0.01; }) || (st.tab === 'friction' && !st.friction.floorIn);
      var labH = 34, numH = 22, top = tb.y + numH + 8, bottom = tb.y + tb.h - labH, span = bottom - top;
      var zero = neg ? top + span * 0.58 : bottom, up = zero - top, down = bottom - zero;
      var scale = (neg ? Math.min(up, down / 0.95) : up) / Emax;
      var pitch = (tb.w - 16) / n, tw = cl(pitch * 0.46, 22, 46), out = '<rect class="eb2-panel" x="' + tb.x + '" y="' + tb.y + '" width="' + tb.w + '" height="' + tb.h + '"/>';
      out += '<line class="eb2-zero" x1="' + n1(tb.x + 8) + '" x2="' + n1(tb.x + tb.w - 8) + '" y1="' + n1(zero) + '" y2="' + n1(zero) + '"/>';
      drawnCols = [];
      cols.forEach(function(c, i){
        var cx = tb.x + 8 + pitch * (i + 0.5), x0 = cx - tw / 2, v = c.v || 0, hgt = Math.abs(v) * scale, yTop = v >= 0 ? zero - hgt : zero, gh = (c.role === 'work' ? (v >= 0 ? up : down) : up);
        var gy = c.role === 'work' && v < 0 ? zero : zero - up;
        out += '<g class="eb2-tube is-' + c.role + '" data-k="' + c.k + '" data-v="' + v.toFixed(6) + '" data-h="' + hgt.toFixed(3) + '">';
        out += '<rect class="eb2-glass" x="' + n1(x0) + '" y="' + n1(gy) + '" width="' + n1(tw) + '" height="' + n1(c.role === 'work' && v < 0 ? down : up) + '" rx="' + n1(tw / 2.4) + '" fill="url(#eb2-glass)"/>';
        if(hgt > 0.4) out += '<rect class="eb2-liq" x="' + n1(x0 + 3) + '" y="' + n1(yTop) + '" width="' + n1(tw - 6) + '" height="' + n1(hgt) + '" rx="' + n1(Math.min((tw - 6) / 2.6, hgt / 2)) + '"/>' + (v >= 0 && hgt > 4 ? '<ellipse class="eb2-men" cx="' + n1(cx) + '" cy="' + n1(yTop + 1.5) + '" rx="' + n1((tw - 6) / 2) + '" ry="2.2"/>' : '');
        out += '</g>';
        // its number above the glass (or under it, below zero) and its name under the chart
        out += '<text class="eb2-num is-' + c.role + '" x="' + n1(cx) + '" y="' + n1(c.role === 'work' && v < 0 ? bottom + 14 : top - 8) + '" text-anchor="middle">' + EJ(v) + '</text>';
        var lab = { K: 'K', Ug: sy('U', 'g'), Us: sy('U', 's'), Eth: 'thermal', Wc: sy('W', 'cable'), Wf: sy('W', 'friction'), tot: 'total' }[c.k];
        out += '<text class="eb2-name is-' + c.role + '" x="' + n1(cx) + '" y="' + n1(c.role === 'work' && v < 0 ? top - 8 : bottom + 20) + '" text-anchor="middle">' + lab + '</text>';
        drawnCols.push({ k: c.k, v: v, h: hgt, scale: scale });
      });
      gT.innerHTML = out;
      return C;
    }

    /* ---------------------------------------------------------------- paint */
    function paint(){
      if(!G || !st.run) return;
      if(camOn()){ var o = view && view.ox + ',' + view.oy; fitView(); if(view.ox + ',' + view.oy !== o) paintBg(); }
      placeControls();
      var s = st.now;
      gW.innerHTML = st.tab === 'skate' ? sceneSkate(s) : st.tab === 'spring' ? sceneSpring(s) : st.tab === 'friction' ? sceneFriction(s) : sceneLift(s);
      var C = paintTubes();
      paintSpeed(s);
      paintCause(C);
      title.textContent = ({ skate: 'A 50 kilogram skater on a frictionless half pipe', spring: 'A 1 kilogram block against a spring, then up a ramp', friction: 'A 2 kilogram block slides down a smooth ramp onto a rough floor', lift: 'A motor lifts a 40 kilogram box' })[st.tab] + '. ' + C.cols.map(function(c){ return NAME[c.k] + ' ' + EJ(c.v); }).join(', ') + '. Speed ' + r1(s.speed) + ' meters per second.';
    }
    function paintSpeed(s){
      var sp = layer.el.querySelector('.eb2-spd'); if(!sp) return;
      var t = 'v = ' + T.F(s.speed, 1) + ' m/s' + (st.tab === 'lift' ? ', P = ' + Math.round(s.P) + ' W' : ', ' + T.F(s.y, 1) + ' m up');
      if(sp.__t !== t){ sp.textContent = t; sp.__t = t; }
    }

    /* ---------------------------------------------------------------- the controls on the picture */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle, .eb2-seg, .eb2-spd').forEach(function(e){ e.remove(); }); H_ = {}; }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var t = st.tab, h;
      var common = { chip: false, onStart: function(){ hideCue(true); tourDid('drag'); cause.take(null); st.held = true; st.playing = false; paintButtons(); }, onEnd: function(){ st.held = false; letGo(); } };
      if(t === 'skate'){
        h = K.handle(layer, Object.assign({ key: 'apphys-eb-skate', label: 'Skater: drag along the half pipe to choose where she starts', value: st.skate.s0, min: 0, max: st.run.path.len, step: 0.05,
          at: function(v){ var p = E.at(st.held || !st.playing ? st.run.path : st.run.path, st.held || st.now === st.s0 ? v : st.now.s); return [X(p.x) - Math.sin(p.th) * 2.05 * view.ppm, Y(p.y) - Math.cos(p.th) * 2.05 * view.ppm]; },
          pick: function(x, y){ var q = toW(x, y); return Math.round(E.nearest(st.run.path, q[0], q[1]) / 0.05) * 0.05; },
          valuetext: function(v){ var p = E.at(st.run.path, v); return 'skater starts ' + T.F(p.y, 1) + ' meters up'; },
          onInput: function(v){ st.skate.s0 = v; reset(false); paint(); } }, common));
      } else if(t === 'spring'){
        h = K.handle(layer, Object.assign({ key: 'apphys-eb-spring', label: 'Block: drag it back to squeeze the spring', value: st.spring.xc, min: 0.05, max: 0.45, step: 0.01,
          at: function(v){ var s = st.now === st.s0 || st.held ? E.LAUNCH.L0 - v : st.now.s, p = E.at(st.run.path, s + 0.2); return [X(p.x), Y(p.y) - 0.34 * view.ppm - 26]; },
          pick: function(x){ var q = toW(x, 0); return cl(Math.round((E.LAUNCH.L0 - (q[0] - 0.2)) * 100) / 100, 0.05, 0.45); }, dir: function(){ return 180; },
          valuetext: function(v){ return 'spring squeezed ' + Math.round(v * 100) + ' centimeters'; }, tag: function(v){ return 'x ' + Math.round(v * 100) + ' cm'; }, tagSide: function(){ return 'up'; },
          onInput: function(v){ st.spring.xc = v; reset(false); paint(); } }, common));
      } else if(t === 'friction'){
        h = K.handle(layer, Object.assign({ key: 'apphys-eb-friction', label: 'Block: drag it up or down the ramp to choose its starting height', value: st.friction.h, min: 0.5, max: 3, step: 0.1,
          at: function(v){ if(st.now === st.s0 || st.held){ var P = E.path('ramp', { h: v }), p = E.at(P, 0.25); return [X(p.x), Y(p.y) - 0.4 * view.ppm - 26]; } var p2 = E.at(st.run.path, st.now.s + 0.25); return [X(p2.x), Y(p2.y) - 0.4 * view.ppm - 26]; },
          pick: function(x, y){ var q = toW(x, y + 0.4 * view.ppm + 26); return cl(Math.round(q[1] * 10) / 10, 0.5, 3); }, dir: function(){ return -90; },
          valuetext: function(v){ return 'block starts ' + v.toFixed(1) + ' meters up the ramp'; }, tag: function(v){ return v.toFixed(1) + ' m'; }, tagSide: function(){ return 'up'; },
          onInput: function(v){ st.friction.h = v; reset(false); paint(); } }, common));
        seg('Floor in the system', [['in', 'Yes'], ['out', 'No']], st.friction.floorIn ? 'in' : 'out', function(v){ st.friction.floorIn = v === 'in'; tourDid('system'); fadeTubes(); paint(); say(v === 'in' ? 'The floor is in the system: friction’s energy is a thermal tube, and the total stays.' : 'The floor is outside the system: friction does negative work on the block, and the total drops.'); });
      } else {
        h = K.handle(layer, Object.assign({ key: 'apphys-eb-lift', label: 'Stop marker: drag it to choose how high the box is lifted', value: st.lift.H, min: 2, max: 10, step: 0.5,
          at: function(v){ return [X(-1.4), Y(v)]; }, pick: function(x, y){ var q = toW(x, y); return cl(Math.round(q[1] * 2) / 2, 2, 10); }, dir: function(){ return -90; },
          valuetext: function(v){ return 'lift to ' + v + ' meters'; }, tag: function(v){ return v + ' m'; }, tagSide: function(){ return 'left'; },
          onInput: function(v){ st.lift.H = v; reset(false); paint(); } }, common));
        seg('Speed', [['0.5', '0.5 m/s'], ['1', '1 m/s'], ['2', '2 m/s']], String(st.lift.v), function(v){ st.lift.v = +v; tourDid('speed'); reset(false); paint(); letGo(); });
      }
      H_.main = h;
      placeControls();
    }
    function seg(label, items, val, on){
      var s = document.createElement('div'); s.className = 'eb2-seg'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', label);
      s.innerHTML = '<span class="eb2-seg-l" aria-hidden="true">' + esc(label) + '</span>' + items.map(function(x){ return '<button type="button" class="eb2-segb" data-v="' + x[0] + '" aria-pressed="' + (x[0] === val) + '">' + x[1] + '</button>'; }).join('');
      s.addEventListener('click', function(e){ var b = e.target.closest('.eb2-segb'); if(!b) return; hideCue(true); cause.take(null); s.querySelectorAll('.eb2-segb').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); on(b.getAttribute('data-v')); });
      layer.el.appendChild(s);
    }
    function trackSeg(){
      if(st.tab !== 'skate' || !kit) return;
      seg('Track', [['valley', 'Valley'], ['hill', 'Hill'], ['drop', 'Drop']], st.skate.track, function(v){ st.skate.track = v; tourDid('track'); st.skate.s0 = 0.3; reset(false); fadeBox(); built = ''; layout(); letGo(); });
    }
    function placeControls(){
      if(!kit || !G) return;
      if(H_.main) H_.main.place();
      var sg = layer.el.querySelector('.eb2-seg'), sp = layer.el.querySelector('.eb2-spd');
      if(sg){ sg.style.left = (G.sc.x + 8) + 'px'; sg.style.top = '8px'; }
      if(sp){ sp.style.right = (G.side ? G.tb.w + 8 : 8) + 'px'; sp.style.top = (sg && !G.side && sg.offsetWidth > G.sc.w - 200 ? sg.offsetHeight + 14 : 8) + 'px'; }
    }

    /* ---------------------------------------------------------------- the loop */
    function letGo(){ st.playing = true; st.done = false; st.ride = 0; paintButtons(); if(red()){ runToEnd(); return; } kick(); }
    function runToEnd(){
      // reduced motion: the run's end (or, for the frictionless skater, the bottom of her first swing) at once
      if(st.tab === 'skate' || st.tab === 'spring'){ var n = 0, s, lo = null; do{ s = st.run.step(0.02); n++; if(!lo || s.y < lo.y) lo = s; } while(n < 300); st.run = makeRun(); var q = st.run.state(), m2 = 0; while(m2++ < 300 && !(Math.abs(q.y - lo.y) < 1e-3 && q.speed > 0)) q = st.run.step(0.02); st.now = q; st.playing = false; }
      else { var m = 0; while(!st.run.settled() && m++ < 4000) st.now = st.run.step(0.02); st.playing = false; finish(); }
      fadeBox(); paint(); paintButtons();
    }
    function kick(){ if(!raf){ lastT = 0; raf = requestAnimationFrame(loop); } }
    function loop(ts){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]') || !st.playing) return;
      var dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016; lastT = ts;
      st.now = st.run.step(dt); st.ride += dt;
      // no friction (skate park, spring): it runs on; the takeaway comes after a few swings
      var free = st.tab === 'skate' || st.tab === 'spring';
      if(!free && st.run.settled()){ st.playing = false; finish(); }
      else if(free && st.ride > 7 && !st.done) finish();
      paint(); paintButtons();
      if(st.playing) raf = requestAnimationFrame(loop);
    }
    function finish(){
      if(st.done) return; st.done = true;
      var tk = { skate: 'With no friction the total never changes: kinetic and gravitational energy just trade places.', spring: 'The spring’s energy became kinetic, then gravitational energy: the total stayed.', friction: st.friction.floorIn ? 'Friction moved the energy into thermal energy; the total stayed.' : 'Friction did negative work from outside: the total dropped by that much.', lift: 'The cable’s work became gravitational and kinetic energy; power is how fast it was done.' }[st.tab];
      if(kit && tk) cause.take(tk); if(tk) say(tk);
    }
    function stopAll(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } st.playing = false; paintButtons(); }
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    function fadeTubes(){ box.classList.remove('is-fadet'); void box.offsetWidth; box.classList.add('is-fadet'); }
    function paintButtons(){
      var atStart = st.now === st.s0;
      playB.textContent = st.playing ? 'Pause' : atStart ? 'Let go' : st.done && st.tab !== 'skate' && st.tab !== 'spring' ? 'Run again' : 'Play';
      playB.setAttribute('aria-pressed', String(!!st.playing));
    }
    playB.addEventListener('click', function(){
      hideCue(true); cause.take(null);
      if(st.playing){ st.playing = false; paintButtons(); paint(); return; }
      if(st.done && st.tab !== 'skate' && st.tab !== 'spring'){ reset(false); }
      letGo();
      var r = box.getBoundingClientRect(); if(r.top < 0 || r.bottom > (window.innerHeight || 800)) try{ box.scrollIntoView({ block: 'nearest', behavior: red() ? 'auto' : 'smooth' }); }catch(e){}
    });
    again.addEventListener('click', function(){ hideCue(true); cause.take(null); stopAll(); st[st.tab] = Object.assign({}, DEF[st.tab]); reset(false); fadeBox(); built = ''; layout(); });

    /* ---------------------------------------------------------------- the cause line, from the drawn state */
    var causeQ = '';
    function narrow(){ return (window.innerWidth || 1000) < 640; }
    function paintCause(C){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var s = st.now, by = {}, nm = narrow(), parts, pre = '';
      C.cols.forEach(function(c){ by[c.k] = c.v; });
      var sp = { t: r1(s.speed).toFixed(1) + ' m/s', role: 'res' };
      if(st.tab === 'skate'){ pre = (nm ? '' : 'At ') + T.F(s.y, 1) + ' m up:'; parts = [{ t: (nm ? 'grav. ' : 'gravitational ') + EJ(by.Ug), role: 'ug' }, { t: 'kinetic ' + EJ(by.K), role: 'k', join: '+' }, { t: 'total ' + EJ(by.tot), role: 'tot' }, sp]; }
      else if(st.tab === 'spring'){ parts = [{ t: 'spring ' + EJ(by.Us), role: 'us' }, { t: 'kinetic ' + EJ(by.K), role: 'k', join: '+' }, { t: (nm ? 'grav. ' : 'gravitational ') + EJ(by.Ug), role: 'ug', join: '+' }, { t: 'total ' + EJ(by.tot), role: 'tot' }]; }
      else if(st.tab === 'friction'){
        if(st.friction.floorIn) parts = [{ t: (nm ? 'grav. ' : 'gravitational ') + EJ(by.Ug), role: 'ug' }, { t: 'kinetic ' + EJ(by.K), role: 'k', join: '+' }, { t: 'thermal ' + EJ(by.Eth), role: 'th', join: '+' }, { t: 'total ' + EJ(by.tot), role: 'tot' }];
        else parts = [{ t: (nm ? 'grav. ' : 'gravitational ') + EJ(by.Ug), role: 'ug' }, { t: 'kinetic ' + EJ(by.K), role: 'k', join: '+' }, { t: 'total ' + EJ(by.tot), role: 'tot' }, { t: 'friction did ' + EJ(by.Wf), role: 'work' }];
      } else parts = [{ t: (nm ? 'cable ' : 'cable did ') + EJ(by.Wc), role: 'work' }, { t: (nm ? 'grav. ' : 'gravitational ') + EJ(by.Ug), role: 'ug' }, { t: 'kinetic ' + EJ(by.K), role: 'k', join: '+' }, { t: 'power ' + Math.round(s.P) + ' W', role: 'res' }];
      var q = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts, pre); cause.el.setAttribute('data-res', st.playing ? 'run' : 'still');
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec eb2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="eb2-howit">' + (data.howItWorks || '') + '</div>' +
      '<h3 class="ls-title-l">How this picture is drawn</h3><ul class="eb2-list">' +
      '<li>K = ½mv², ΔU<sub>g</sub> = mgΔy with U<sub>g</sub> = 0 at the ground, U<sub>s</sub> = ½kx², W = Fd cos θ, P = ΔE/Δt (the equations sheet), g = 9.8 m/s².</li>' +
      '<li>Each tube’s liquid is that energy on one scale (set by the run’s largest total), so the tubes can be compared by height. A bar below the line is negative work: energy that left the system.</li>' +
      '<li>Skate park: a 50 kg skater, no friction; the system is the skater, the track and Earth. Spring: a 1 kg block, k = 300 N/m, no friction. Friction: a 2 kg block, a smooth 35° ramp onto a floor with μ<sub>k</sub> = 0.40. Lift: a 40 kg box, the cable speeds it up and slows it at 1.5 m/s²; the cable is outside the system.</li>' +
      '<li>Thermal energy is shown only as energy that left the mechanical bars; no temperature is worked out (the course leaves heat out).</li>' +
      '<li>The motion is integrated in 1 ms steps and the speed is set from the energy account, so the tubes add up exactly on every frame.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">Tab to the knob on the object; the arrow keys move it; Let go (or Enter) starts the run. Pause stops it where it is.</p>';
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      ['skate', 'spring', 'friction', 'lift'].forEach(function(k){
        cues[k] = K.cue(layer, { key: 'apphys-eb-' + k, text: CUE[k], side: k === 'skate' ? 'below' : 'above', at: function(){
          if(!H_.main || !G) return [0, 0];
          var r = H_.main.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / G.W;
          if(k === 'skate') return [(r.left + r.width / 2 - b.left) / s, (r.bottom - b.top) / s + 6];
          return [(r.left + r.width / 2 - b.left) / s, (r.top - b.top) / s - 6];
        } });
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      var tubeR = function(){ var e = box.querySelector('.eb2-tube'); return e ? box.querySelector('.eb2-panel').getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.skate = K.tour({ key: 'apphys-eb-skate', label: 'Show me how', steps: [
        { id: 'drag', text: 'Drag the skater up the half pipe and let go.', target: function(){ return kr('.tk2-handle .tk2-knob'); } },
        { id: 'tubes', text: 'Watch the tubes: gravitational energy pours into kinetic on the way down, and back on the way up. The total never moves.', target: tubeR },
        { id: 'track', text: 'Try another track: the trade is the same.', target: function(){ return kr('.eb2-seg'); } }] });
      tours.spring = K.tour({ key: 'apphys-eb-spring', label: 'Show me how', steps: [
        { id: 'drag', text: 'Drag the block back to squeeze the spring, then let go.', target: function(){ return kr('.tk2-handle .tk2-knob'); } },
        { id: 'tubes', text: 'Spring energy empties into kinetic, then kinetic into gravitational on the ramp.', target: tubeR }] });
      tours.friction = K.tour({ key: 'apphys-eb-friction', label: 'Show me how', steps: [
        { id: 'drag', text: 'Drag the block up the ramp and let go.', target: function(){ return kr('.tk2-handle .tk2-knob'); } },
        { id: 'system', text: 'Put the floor in or out of the system: thermal energy inside, or negative work from outside.', target: function(){ return kr('.eb2-seg'); } }] });
      tours.lift = K.tour({ key: 'apphys-eb-lift', label: 'Show me how', steps: [
        { id: 'drag', text: 'Drag the marker to choose the height; the motor lifts the box there.', target: function(){ return kr('.tk2-handle .tk2-knob'); } },
        { id: 'speed', text: 'A faster lift: the same work, more power.', target: function(){ return kr('.eb2-seg'); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 26;
    }
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, phone = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(cl(availH(), phone ? 440 : 420, phone ? 640 : 640)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(420, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H + ':' + (st.tab === 'skate' ? st.skate.track : '');
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G = geo(W, H, phone);
      if(!st.run) reset(false);
      build(); makeControls(); trackSeg(); paint();
      if(cue && cue.active()) cue.place();
    }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopAll(); cause.take(null);
      st.tab = v; built = ''; st.run = null;
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(PURPOSE[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      reset(false); fadeBox(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'energy-bar-charts', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active())) cue.show(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopAll(); if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active())) cue.show(); }, 30);
    }
    stage.__eb = { st: st, geo: function(){ return G; }, cols: function(){ return drawnCols; }, Emax: function(){ return Emax; }, sys: sysOf,
      set: function(o){ stopAll(); Object.assign(st[st.tab], o); reset(false); built = ''; layout(); }, go: letGo, layout: layout };
    stage.setAttribute('data-tab', 'skate');
    reset(false); paintButtons();
    return {
      shown: shown, stop: stopAll,
      kit2: function(p, s){ LS = s; setTimeout(function(){ layout(); if(cue) cue.show(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ pane.appendChild(stage); pane.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* ============================================================== quiz */
  var TYPES = [
    { value: 'bars', label: 'Build the bar charts' }, { value: 'speed', label: 'Find a speed' }, { value: 'height', label: 'Find a height' },
    { value: 'spring', label: 'Spring compression' }, { value: 'friction', label: 'Work by friction' }, { value: 'work', label: 'Work by a force' },
    { value: 'power', label: 'Power' }, { value: 'ke', label: 'Kinetic energy and ΔK' }
  ];
  function quiz(pane, data){
    var fig = null, cur = null;
    // A bar chart to build is the stage; its problem text is the caption.
    var opts = {
      slug: 'energy-bar-charts', generate: function(r, c, t){ var p = E.generate(r, c, t); opts.textOnStage = !(p.figure && /bars/.test(p.figure.kind)); return p; }, types: TYPES, typeLabel: 'Kind of problem', newLabel: 'New problem', textOnStage: true,
      title: function(p){ var t = TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Energy problem'; },
      extra: function(host, p){
        cur = p; fig = host;
        if(p.figure && p.figure.kind === 'bars') builder(host, p);
        else if(p.figure){ host.innerHTML = '<figure class="cd-fig eb-qfig">' + sceneThumb(p.figure.scene) + '</figure>'; requestAnimationFrame(function(){ kfit(host); }); }
      },
      onStep: function(s, right){ if(s.key === 'system' && fig){ var n = fig.querySelector('.eb-q-sys'); if(n) n.innerHTML = 'System: <b>' + esc(cur.figure.sysName) + '</b>'; } if(fig && fig._redraw) fig._redraw(); }
    };
    T.drill(pane, data, opts);
    var rq = 0; window.addEventListener('resize', function(){ if(rq) return; rq = requestAnimationFrame(function(){ rq = 0; if(fig) kfit(fig); }); });
  }

  /* The bar chart builder: one column per cell; drag a bar, press the arrow
     keys in its box or type a whole number of units. drill() puts the
     inputs into the [data-i] slots of the [data-row="bars"] strip. */
  function builder(host, p){
    var f = p.figure, cells = f.cells, MAX = 8, W = 520, H = 250, L = 34, R = 8, Tp = 18, B = 30;
    var cw = (W - L - R) / cells.length, zy = Tp + (H - Tp - B) / 2, ppu = (H - Tp - B) / (2 * MAX);
    host.innerHTML = '<figure class="eb-build"><div class="eb-build-top"><div class="eb-thumb">' + sceneThumb(f.scene) + '</div><p class="eb-q-sys">' + (f.given ? 'System: <b>' + esc(f.sysName) + '</b>' : 'System: <b>choose it in step 1</b>') + '</p></div>' +
      '<div class="eb-chart"></div><div class="eb-slots" data-row="bars"><span></span>' +
      cells.map(function(c, i){ return '<span class="eb-slot" data-i="' + i + '" data-label="' + esc(c.label) + '"></span>'; }).join('') + '<span></span></div></figure>';
    var chart = host.querySelector('.eb-chart');
    function inputs(){ return cells.map(function(c, i){ var s = host.querySelector('.eb-slot[data-i="' + i + '"] input'); return s || null; }); }
    function val(inp){ if(!inp) return null; var x = window.ApPhysQuestions.parseNumber(inp.value); return isFinite(x) ? x : null; }
    function fit(){
      var r = chart.getBoundingClientRect();
      W = r.width > 20 && r.height > 20 ? Math.max(360, Math.min(980, H * r.width / r.height)) : 520;
      cw = (W - L - R) / cells.length;
      host.querySelector('.eb-slots').style.gridTemplateColumns = (L / W * 100).toFixed(2) + '% repeat(' + cells.length + ',minmax(0,1fr)) ' + (R / W * 100).toFixed(2) + '%';
    }
    function draw(){
      fit();
      var ins = inputs(), out = '';
      for(var u = -MAX; u <= MAX; u++){ var y = zy - u * ppu; out += '<line class="' + (u === 0 ? 'eb-zero' : 'eb-gridl') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; if(u % 2 === 0) out += '<text class="eb-tick" x="' + (L - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + M.minus(String(u)) + '</text>'; }
      var groups = { i: 'Before', w: 'Work', f: 'After' }, seen = {};
      cells.forEach(function(c, i){
        var x = L + i * cw, v = val(ins[i]), inp = ins[i], cls = STORE[c.key.replace(/[if]$/, '')] ? STORE[c.key.replace(/[if]$/, '')].cls : c.key === 'W' ? 'eb-w' : 'eb-th';
        if(c.key === 'Ethf') cls = 'eb-th';
        if(!seen[c.grp]){ seen[c.grp] = 1; if(i) out += '<line class="eb-div" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (Tp - 6) + '" y2="' + (H - 4) + '"/>'; out += '<text class="eb-grp" x="' + (x + 4).toFixed(1) + '" y="' + (Tp - 2) + '">' + groups[c.grp] + '</text>'; }
        if(v != null && v !== 0){ var h = Math.min(MAX, Math.abs(v)) * ppu; out += '<rect class="eb-bar ' + cls + (inp && inp.classList.contains('is-wrong') ? ' is-wrong' : inp && inp.classList.contains('is-right') ? ' is-right' : '') + '" x="' + (x + cw * 0.18).toFixed(1) + '" y="' + (v > 0 ? zy - h : zy).toFixed(1) + '" width="' + (cw * 0.64).toFixed(1) + '" height="' + h.toFixed(1) + '"/>'; }
        out += '<text class="eb-lab" x="' + (x + cw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + sub(c.sym) + '</text>';
        out += '<rect class="eb-hit" data-c="' + i + '" x="' + x.toFixed(1) + '" y="' + Tp + '" width="' + cw.toFixed(1) + '" height="' + (H - Tp - B) + '"/>';
      });
      var ready = ins.some(Boolean);
      var lab = 'Bar chart to build, in units of ' + M.fmt(f.unit || 1, 3) + ' J. ' + cells.map(function(c, i){ var v = val(ins[i]); return c.label + ' ' + (v == null ? 'empty' : M.minus(String(v))); }).join(', ') + '.' + (ready ? '' : ' The bars open in the next step.');
      chart.innerHTML = S.svg(W, H, lab, out);
      kfit(host); requestAnimationFrame(function(){ kfit(host); });
      chart.classList.toggle('is-live', ready && ins.some(function(x){ return x && !x.readOnly; }));
    }
    host._redraw = draw;
    function setFrom(ev, svg, i){
      var inp = inputs()[i]; if(!inp || inp.readOnly) return;
      var b = svg.getBoundingClientRect(), y = (ev.clientY - b.top) * H / b.height, v = Math.round((zy - y) / ppu);
      v = Math.max(-MAX, Math.min(MAX, v));
      inp.value = String(v); inp.dispatchEvent(new Event('input', { bubbles: true })); draw();
    }
    host.addEventListener('pointerdown', function(e){
      var hit = e.target.closest && e.target.closest('.eb-hit'); if(!hit) return;
      var svg = hit.ownerSVGElement, i = +hit.getAttribute('data-c');
      e.preventDefault(); setFrom(e, svg, i);
      var mv = function(ev){ setFrom(ev, svg, i); }, up = function(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); var inp = inputs()[i]; if(inp && !inp.readOnly) inp.focus({ preventScroll: true }); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    host.addEventListener('input', draw);
    host.addEventListener('keydown', function(e){
      var inp = e.target; if(!inp.classList || !inp.classList.contains('cd-cell') || inp.readOnly) return;
      if(e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      var v = val(inp) || 0; v = Math.max(-MAX, Math.min(MAX, Math.round(v) + (e.key === 'ArrowUp' ? 1 : -1)));
      inp.value = String(v); draw();
    });
    // drill() adds the inputs and marks them right or wrong: redraw then.
    // Watch only the input slots (drill() adds inputs and marks them right or
    // wrong there), not the chart, which draw() itself rewrites.
    if(window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(host.querySelector('.eb-slots'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'readonly'] });
    draw();
  }

  /* Small scene pictures for the drill problems (to the numbers given). */
  function sceneThumb(sc){
    if(!sc) return '';
    var w = 300, h = 170, out = '<rect class="eb-sky" width="' + w + '" height="' + h + '"/><rect class="eb-ground" y="148" width="' + w + '" height="22"/><line class="eb-ground-l" x1="0" x2="' + w + '" y1="148" y2="148"/>', lab = '';
    var gy = 148, blk = function(x, y, ang, s){ return '<g class="eb-block" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (-ang).toFixed(1) + ')"><rect x="' + (-s / 2) + '" y="' + (-s * 0.75) + '" width="' + s + '" height="' + (s * 0.75) + '" rx="2"/></g>'; };
    if(sc.scene === 'ramp' || sc.scene === 'incline'){
      var ang = sc.scene === 'incline' ? sc.ang : 35, run = 150, rise = Math.tan(ang * Math.PI / 180) * run, x0 = 30;
      if(rise > 110){ rise = 110; run = rise / Math.tan(ang * Math.PI / 180); }
      if(sc.scene === 'ramp'){
        out += '<polygon class="eb-ramp" points="' + x0 + ',' + (gy - rise).toFixed(1) + ' ' + (x0 + run).toFixed(1) + ',' + gy + ' ' + x0 + ',' + gy + '"/><line class="eb-surface' + (sc.rough === 'ramp' ? ' is-rough' : '') + '" x1="' + x0 + '" y1="' + (gy - rise).toFixed(1) + '" x2="' + (x0 + run).toFixed(1) + '" y2="' + gy + '"/>';
        if(sc.rough === 'floor') out += '<rect class="eb-rough" x="' + (x0 + run + 10).toFixed(1) + '" y="' + (gy - 3) + '" width="' + (w - x0 - run - 20).toFixed(1) + '" height="6"/>';
        out += blk(x0 + 14 * Math.cos(ang * Math.PI / 180), gy - rise + 14 * Math.sin(ang * Math.PI / 180), ang, 22) + '<g class="eb-hmark"><line x1="' + (x0 - 10) + '" x2="' + (x0 - 10) + '" y1="' + (gy - rise).toFixed(1) + '" y2="' + gy + '"/><text x="' + (x0 - 6) + '" y="' + (gy - rise - 6).toFixed(1) + '">h = ' + F1(sc.h, 2) + ' m</text></g>';
        lab = 'A block at the top of a ramp ' + F1(sc.h, 2) + ' m high' + (sc.rough === 'floor' ? ', with a rough floor after it.' : sc.rough === 'ramp' ? ', the ramp rough.' : '.');
      } else {
        out += '<polygon class="eb-ramp" points="' + (w - 30) + ',' + (gy - rise).toFixed(1) + ' ' + (w - 30 - run).toFixed(1) + ',' + gy + ' ' + (w - 30) + ',' + gy + '"/><line class="eb-surface" x1="' + (w - 30) + '" y1="' + (gy - rise).toFixed(1) + '" x2="' + (w - 30 - run).toFixed(1) + '" y2="' + gy + '"/>';
        out += blk(w - 30 - run - 30, gy, 0, 22) + S.arrow(w - 30 - run - 18, gy - 26, 30, 0, { cls: 'vel', label: 'v' }) + '<text class="eb-note" x="' + (w - 30 - run + 30).toFixed(1) + '" y="' + (gy - 6) + '">' + sc.ang + '°</text>';
        lab = 'A block sliding toward a ramp inclined at ' + sc.ang + ' degrees.';
      }
    } else if(sc.scene === 'launcher'){
      out += '<rect class="eb-wall" x="0" y="' + (gy - 60) + '" width="16" height="60"/><path class="eb-spring is-squeezed" d="M16 ' + (gy - 14) + ' l8 0 l6 -9 l8 18 l8 -18 l8 18 l8 -18 l8 18 l6 -9 l8 0"/>' + blk(110, gy, 0, 34);
      if(sc.up) out += '<polygon class="eb-ramp" points="' + (w - 10) + ',' + (gy - 70) + ' ' + (w - 130) + ',' + gy + ' ' + (w - 10) + ',' + gy + '"/><line class="eb-surface" x1="' + (w - 10) + '" y1="' + (gy - 70) + '" x2="' + (w - 130) + '" y2="' + gy + '"/>';
      out += '<text class="eb-note" x="40" y="' + (gy - 30) + '">k = ' + sc.k + ' N/m</text>';
      lab = 'A block against a spring with k = ' + sc.k + ' N/m' + (sc.up ? ', a ramp ahead.' : '.');
    } else if(sc.scene === 'lift'){
      out += '<rect class="eb-frame" x="200" y="12" width="8" height="136"/><rect class="eb-frame" x="120" y="12" width="88" height="8"/><circle class="eb-pulley" cx="130" cy="24" r="10"/><line class="eb-cable" x1="120" y1="24" x2="120" y2="78"/>' +
        '<g class="eb-block eb-box"><rect x="100" y="78" width="40" height="32" rx="2"/></g><g class="eb-hmark"><line x1="90" x2="90" y1="110" y2="148"/><text x="30" y="134">h = ' + F1(sc.h, 2) + ' m</text></g>';
      lab = 'A cable lifting a box ' + F1(sc.h, 2) + ' m.';
    } else if(sc.scene === 'skater'){
      var top = Math.max(sc.h1 || 6, 6), py = function(m){ return gy - m / top * 120; };
      var d = 'M10 ' + py(sc.h1).toFixed(1) + ' C 90 ' + py(sc.h1).toFixed(1) + ', 110 ' + py(0.4).toFixed(1) + ', 170 ' + py(0.4).toFixed(1) + ' S 250 ' + py(sc.h2).toFixed(1) + ', 290 ' + py(sc.h2).toFixed(1);
      out += '<path class="eb-rail-under" d="' + d + '"/><path class="eb-rail' + (sc.rough ? ' is-rough' : '') + '" d="' + d + '"/>' +
        '<circle class="eb-dot" cx="18" cy="' + py(sc.h1).toFixed(1) + '" r="6"/><circle class="eb-dot" cx="282" cy="' + py(sc.h2).toFixed(1) + '" r="6"/>' +
        '<text class="eb-note" x="26" y="' + (py(sc.h1) - 10).toFixed(1) + '">' + F1(sc.h1, 1) + ' m</text><text class="eb-note" x="282" y="' + (py(sc.h2) - 12).toFixed(1) + '" text-anchor="end">' + F1(sc.h2, 1) + ' m</text>';
      lab = 'A skater track from ' + F1(sc.h1, 1) + ' m down to ' + F1(sc.h2, 1) + ' m above the ground.';
    } else if(sc.scene === 'floor'){
      out += '<rect class="eb-rough" x="80" y="' + (gy - 3) + '" width="210" height="6"/>' + blk(60, gy, 0, 30) + S.arrow(76, gy - 30, 34, 0, { cls: 'vel', label: 'v' }) + '<text class="eb-note" x="185" y="' + (gy + 18) + '" text-anchor="middle">μ = ' + F1(sc.mu, 2) + '</text>';
      lab = 'A block sliding onto a rough floor with friction coefficient ' + F1(sc.mu, 2) + '.';
    } else if(sc.scene === 'pull'){
      var a = sc.ang * Math.PI / 180;
      out += blk(120, gy, 0, 46) + S.arrow(143, gy - 18, 100 * Math.cos(a), -100 * Math.sin(a), { cls: 'f-tension', label: 'F' }) + (sc.ang ? '<path class="eb-angle" d="M183 ' + (gy - 18) + ' A40 40 0 0 0 ' + (143 + 40 * Math.cos(a)).toFixed(1) + ' ' + (gy - 18 - 40 * Math.sin(a)).toFixed(1) + '"/><text class="eb-note" x="190" y="' + (gy - 24) + '">' + sc.ang + '°</text>' : '');
      lab = 'A crate pulled by a rope at ' + sc.ang + ' degrees above the horizontal.';
    } else if(sc.scene === 'car'){
      out += '<g class="eb-car"><rect x="70" y="' + (gy - 34) + '" width="120" height="22" rx="8"/><path d="M95 ' + (gy - 34) + ' l14 -18 h46 l16 18 z"/><circle class="eb-wheel" cx="98" cy="' + (gy - 10) + '" r="10"/><circle class="eb-wheel" cx="162" cy="' + (gy - 10) + '" r="10"/></g>' + S.arrow(200, gy - 26, 60, 0, { cls: 'vel', label: 'v' });
      lab = 'A car speeding up from ' + F1(sc.v1, 1) + ' to ' + F1(sc.v2, 1) + ' m/s.';
    }
    return S.svg(w, h, lab || 'The situation in the problem, drawn to its numbers', out);
  }
})();
