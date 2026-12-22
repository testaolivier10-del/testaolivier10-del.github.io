/* Energy chain trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T3). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.energyChain (environmental-science/assets/tools/math/energy-chain.js), the
   content environmental-science/data/tools/energy-chain.json (served filtered as
   assets/tool-data/energy-chain.json). The frame is ApEnvTools.modes (Explore, then
   Test yourself) on the Tool Studio.

   Explore (tools v2, docs/tools-v2-apenv-energy-chain-brief.md; kit assets/course/tool-kit2.js): two tabs, Energy
   flow (100 units of energy as a gold packet dragged through the drawn chain, the heat each step loses rising off it
   to the same measure) and CO2 by source (the home's meter against six plants, CO2 stacked in bags: coal and gas at the plant, the others life cycle).
   See explore() below.
   Test yourself: ApEnvTools.drill over the model's generate(), each problem
   with a figure from its own numbers. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.energyChain) return;
  var E = M.energyChain, esc = T.esc;
  function n2(x){ return (+x).toFixed(1); }
  function f0(x){ return T.F(x, 0); }
  function f1(x){ return T.F(x, 1); }
  function big(x){ var s = String(x).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.'); }
  function txt(x, y, s, cls, anchor){ return '<text class="' + (cls || 'ech-t') + '" x="' + n2(x) + '" y="' + n2(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }

  T.mount('energy-chain', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'energy-chain',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ============================================== stage illustrations
     Each draws a small picture centered at (x, y), size s (about 1 = 40 px). */
  var ICON = {
    coal: function(x, y, s){ var o = '<g class="ech-ic ech-ic-coal">'; [[-10, 6, 9], [4, 7, 10], [-3, -4, 9], [11, -2, 7], [-14, -6, 6]].forEach(function(r){ o += '<path d="M' + n2(x + r[0] * s - r[2] * s) + ' ' + n2(y + r[1] * s) + 'l' + n2(r[2] * s * 0.6) + ' ' + n2(-r[2] * s * 0.9) + 'l' + n2(r[2] * s * 1.1) + ' ' + n2(r[2] * s * 0.2) + 'l' + n2(r[2] * s * 0.4) + ' ' + n2(r[2] * s * 0.8) + 'z"/>'; }); return o + '</g>'; },
    gas: function(x, y, s){ return '<g class="ech-ic ech-ic-gas"><path d="M' + n2(x) + ' ' + n2(y - 18 * s) + 'c' + n2(10 * s) + ' ' + n2(10 * s) + ' ' + n2(14 * s) + ' ' + n2(18 * s) + ' ' + n2(8 * s) + ' ' + n2(28 * s) + 'c-' + n2(4 * s) + ' ' + n2(6 * s) + ' -' + n2(12 * s) + ' ' + n2(6 * s) + ' -' + n2(16 * s) + ' 0c-' + n2(6 * s) + ' -' + n2(10 * s) + ' ' + n2(2 * s) + ' -' + n2(18 * s) + ' ' + n2(8 * s) + ' -' + n2(28 * s) + 'z"/><path class="ech-ic-in" d="M' + n2(x) + ' ' + n2(y - 2 * s) + 'c' + n2(5 * s) + ' ' + n2(5 * s) + ' ' + n2(6 * s) + ' ' + n2(10 * s) + ' ' + n2(2 * s) + ' ' + n2(14 * s) + 'c-' + n2(2 * s) + ' ' + n2(2 * s) + ' -' + n2(5 * s) + ' ' + n2(2 * s) + ' -' + n2(6 * s) + ' 0c-' + n2(2 * s) + ' -' + n2(4 * s) + ' ' + n2(1 * s) + ' -' + n2(9 * s) + ' ' + n2(4 * s) + ' -' + n2(14 * s) + 'z"/></g>'; },
    nuclear: function(x, y, s){ var o = '<g class="ech-ic ech-ic-nuc"><circle cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(4 * s) + '"/>'; for(var i = 0; i < 3; i++){ var a = i * 60; o += '<ellipse cx="' + n2(x) + '" cy="' + n2(y) + '" rx="' + n2(17 * s) + '" ry="' + n2(6.5 * s) + '" transform="rotate(' + a + ' ' + n2(x) + ' ' + n2(y) + ')" class="ech-orb"/>'; } return o + '</g>'; },
    hydro: function(x, y, s){ return '<g class="ech-ic ech-ic-hydro"><path class="ech-dam" d="M' + n2(x - 4 * s) + ' ' + n2(y - 18 * s) + 'h' + n2(8 * s) + 'l' + n2(6 * s) + ' ' + n2(36 * s) + 'h-' + n2(20 * s) + 'z"/><path class="ech-water" d="M' + n2(x - 22 * s) + ' ' + n2(y - 12 * s) + 'h' + n2(18 * s) + 'v' + n2(30 * s) + 'h-' + n2(18 * s) + 'z"/></g>'; },
    wind: function(x, y, s){ var o = '<g class="ech-ic ech-ic-wind"><path class="ech-mast" d="M' + n2(x - 1.6 * s) + ' ' + n2(y + 20 * s) + 'L' + n2(x - 0.8 * s) + ' ' + n2(y - 6 * s) + 'h' + n2(1.6 * s) + 'L' + n2(x + 1.6 * s) + ' ' + n2(y + 20 * s) + 'z"/>'; for(var i = 0; i < 3; i++){ var a = (i * 120 - 90) * Math.PI / 180, b = a + 0.22; o += '<path class="ech-blade" d="M' + n2(x) + ' ' + n2(y - 7 * s) + 'L' + n2(x + Math.cos(a) * 18 * s) + ' ' + n2(y - 7 * s + Math.sin(a) * 18 * s) + 'L' + n2(x + Math.cos(b) * 7 * s) + ' ' + n2(y - 7 * s + Math.sin(b) * 7 * s) + 'z"/>'; } return o + '<circle cx="' + n2(x) + '" cy="' + n2(y - 7 * s) + '" r="' + n2(2.2 * s) + '"/></g>'; },
    solar: function(x, y, s){ var o = '<g class="ech-ic ech-ic-solar"><path class="ech-panel" d="M' + n2(x - 18 * s) + ' ' + n2(y + 10 * s) + 'L' + n2(x - 10 * s) + ' ' + n2(y - 10 * s) + 'h' + n2(28 * s) + 'L' + n2(x + 14 * s) + ' ' + n2(y + 10 * s) + 'z"/>'; for(var i = 1; i < 4; i++) o += '<line class="ech-grid-l" x1="' + n2(x - 18 * s + i * 8 * s) + '" y1="' + n2(y + 10 * s) + '" x2="' + n2(x - 10 * s + i * 7 * s) + '" y2="' + n2(y - 10 * s) + '"/>'; return o + '<line class="ech-grid-l" x1="' + n2(x - 14 * s) + '" y1="' + n2(y) + '" x2="' + n2(x + 16 * s) + '" y2="' + n2(y) + '"/></g>'; },
    boil: function(x, y, s){ return '<g class="ech-ic ech-ic-boil"><rect class="ech-metal" x="' + n2(x - 12 * s) + '" y="' + n2(y - 16 * s) + '" width="' + n2(24 * s) + '" height="' + n2(32 * s) + '" rx="' + n2(4 * s) + '"/><path class="ech-flame" d="M' + n2(x) + ' ' + n2(y + 12 * s) + 'c-' + n2(7 * s) + ' -' + n2(2 * s) + ' -' + n2(7 * s) + ' -' + n2(9 * s) + ' 0 -' + n2(16 * s) + 'c' + n2(1 * s) + ' ' + n2(5 * s) + ' ' + n2(6 * s) + ' ' + n2(6 * s) + ' ' + n2(5 * s) + ' ' + n2(10 * s) + 'c' + n2(2 * s) + ' ' + n2(3 * s) + ' ' + n2(0) + ' ' + n2(5 * s) + ' -' + n2(5 * s) + ' ' + n2(6 * s) + 'z"/><path class="ech-stack" d="M' + n2(x + 5 * s) + ' ' + n2(y - 16 * s) + 'v-' + n2(8 * s) + 'h' + n2(5 * s) + 'v' + n2(8 * s) + '"/></g>'; },
    core: function(x, y, s){ return '<g class="ech-ic ech-ic-core"><path class="ech-metal" d="M' + n2(x - 12 * s) + ' ' + n2(y + 16 * s) + 'v-' + n2(22 * s) + 'a' + n2(12 * s) + ' ' + n2(12 * s) + ' 0 0 1 ' + n2(24 * s) + ' 0v' + n2(22 * s) + 'z"/>' + [-6, 0, 6].map(function(d){ return '<rect class="ech-rod" x="' + n2(x + d * s - 1.5 * s) + '" y="' + n2(y - 4 * s) + '" width="' + n2(3 * s) + '" height="' + n2(16 * s) + '"/>'; }).join('') + '</g>'; },
    burn: function(x, y, s){ return ICON.boil(x, y, s); },
    pen: function(x, y, s){ return '<g class="ech-ic"><path class="ech-pipe" d="M' + n2(x - 16 * s) + ' ' + n2(y - 14 * s) + 'Q' + n2(x) + ' ' + n2(y - 12 * s) + ' ' + n2(x + 4 * s) + ' ' + n2(y + 4 * s) + 'L' + n2(x + 16 * s) + ' ' + n2(y + 14 * s) + '"/></g>'; },
    turb: function(x, y, s){ var o = '<g class="ech-ic ech-ic-turb"><circle class="ech-metal" cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(15 * s) + '"/>'; for(var i = 0; i < 8; i++){ var a = i * Math.PI / 4; o += '<path class="ech-vane" d="M' + n2(x) + ' ' + n2(y) + 'Q' + n2(x + Math.cos(a + 0.5) * 9 * s) + ' ' + n2(y + Math.sin(a + 0.5) * 9 * s) + ' ' + n2(x + Math.cos(a) * 13 * s) + ' ' + n2(y + Math.sin(a) * 13 * s) + '"/>'; } return o + '<circle class="ech-hub" cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(3 * s) + '"/></g>'; },
    rotor: function(x, y, s){ return ICON.wind(x, y + 4 * s, s); },
    gear: function(x, y, s){ var o = '<g class="ech-ic"><circle class="ech-metal" cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(11 * s) + '"/>'; for(var i = 0; i < 10; i++){ var a = i * Math.PI / 5; o += '<rect class="ech-metal" x="' + n2(x + Math.cos(a) * 13 * s - 2.5 * s) + '" y="' + n2(y + Math.sin(a) * 13 * s - 2.5 * s) + '" width="' + n2(5 * s) + '" height="' + n2(5 * s) + '"/>'; } return o + '<circle class="ech-hub" cx="' + n2(x) + '" cy="' + n2(y) + '" r="' + n2(4 * s) + '"/></g>'; },
    cell: function(x, y, s){ return ICON.solar(x, y, s); },
    inv: function(x, y, s){ return '<g class="ech-ic"><rect class="ech-metal" x="' + n2(x - 13 * s) + '" y="' + n2(y - 11 * s) + '" width="' + n2(26 * s) + '" height="' + n2(22 * s) + '" rx="' + n2(3 * s) + '"/><path class="ech-wave" d="M' + n2(x - 8 * s) + ' ' + n2(y) + 'q' + n2(4 * s) + ' -' + n2(8 * s) + ' ' + n2(8 * s) + ' 0t' + n2(8 * s) + ' 0"/></g>'; },
    gen: function(x, y, s){ return '<g class="ech-ic ech-ic-gen"><rect class="ech-metal" x="' + n2(x - 15 * s) + '" y="' + n2(y - 11 * s) + '" width="' + n2(30 * s) + '" height="' + n2(22 * s) + '" rx="' + n2(8 * s) + '"/><path class="ech-bolt" d="M' + n2(x + 2 * s) + ' ' + n2(y - 9 * s) + 'l-' + n2(7 * s) + ' ' + n2(10 * s) + 'h' + n2(5 * s) + 'l-' + n2(2 * s) + ' ' + n2(8 * s) + 'l' + n2(7 * s) + ' -' + n2(10 * s) + 'h-' + n2(5 * s) + 'z"/></g>'; },
    grid: function(x, y, s){ return '<g class="ech-ic ech-ic-grid"><path class="ech-tower" d="M' + n2(x - 8 * s) + ' ' + n2(y + 18 * s) + 'L' + n2(x - 2 * s) + ' ' + n2(y - 16 * s) + 'h' + n2(4 * s) + 'L' + n2(x + 8 * s) + ' ' + n2(y + 18 * s) + 'M' + n2(x - 12 * s) + ' ' + n2(y - 10 * s) + 'h' + n2(24 * s) + 'M' + n2(x - 9 * s) + ' ' + n2(y - 2 * s) + 'h' + n2(18 * s) + 'M' + n2(x - 6 * s) + ' ' + n2(y + 8 * s) + 'l' + n2(12 * s) + ' -' + n2(10 * s) + 'M' + n2(x + 6 * s) + ' ' + n2(y + 8 * s) + 'l-' + n2(12 * s) + ' -' + n2(10 * s) + '"/></g>'; },
    home: function(x, y, s){ return '<g class="ech-ic ech-ic-home"><path class="ech-house" d="M' + n2(x - 15 * s) + ' ' + n2(y - 1 * s) + 'L' + n2(x) + ' ' + n2(y - 15 * s) + 'L' + n2(x + 15 * s) + ' ' + n2(y - 1 * s) + 'v' + n2(17 * s) + 'h-' + n2(30 * s) + 'z"/><rect class="ech-window" x="' + n2(x - 4 * s) + '" y="' + n2(y + 3 * s) + '" width="' + n2(8 * s) + '" height="' + n2(8 * s) + '"/></g>'; }
  };

  var SHORT = { 'Steam turbine': 'Turbine', 'Gas and steam turbines': 'Turbines', 'Water turbine': 'Turbine', 'Rotor blades': 'Rotor', 'Solar cells': 'Cells', 'Power lines': 'Power lines', 'Your outlet': 'Your outlet' };

  var WHY = {
    boil: 'Burning coal heats water in the boiler’s tubes to high-pressure steam. Some heat escapes with the hot exhaust up the stack.',
    burn: 'Natural gas burns in the gas turbine’s combustor; almost all its chemical energy becomes heat in the hot gas.',
    core: 'Uranium-235 nuclei split (fission) and release heat that makes steam. No burning, so no CO₂ at the plant.',
    turb: 'The biggest loss in any heat engine. Steam (or hot gas) spins the turbine, but most of the heat must be dumped to cooling water or the air: the second law of thermodynamics. A combined-cycle gas plant reuses its exhaust heat in a second, steam turbine, which is why it beats coal.',
    gen: 'A spinning magnet inside coils of wire makes electricity (electromagnetic induction). Generators lose only a few percent as heat.',
    grid: 'Current in long wires heats them (resistance), so about 5% is lost between the plant and you. High voltage lowers the loss.',
    pen: 'Water from behind the dam falls through a large pipe, the penstock; friction takes a little.',
    rotor: 'The blades catch part of the wind’s kinetic energy. Some wind must pass through to keep flowing, so no turbine can catch more than 59% (the Betz limit).',
    gear: 'A gearbox speeds up the slow rotor for the generator; friction costs a few percent.',
    cell: 'Solar cells turn about 20% of the sunlight that hits them into DC electricity; the rest is reflected or heats the panel.',
    inv: 'An inverter changes the panels’ direct current to the alternating current the grid uses.'
  };

  /* ------------------------------------------------------------ explore (tools v2)
     docs/tools-v2-apenv-energy-chain-brief.md; kit assets/course/tool-kit2.js. Two tabs, one idea each:
       Energy flow: 100 units of energy as a gold packet on a track that runs through the drawn chain (the resource,
         the plant's machines, the power lines, your outlet, a lamp). Drag the packet's knob along the track: at each
         step it shrinks to what the step passes on, and what the step loses rises off it as heat, drawn to the same
         measure (area per unit) as the packet. Tap a source on the picture's board to change the chain; tap the lamp
         to swap an incandescent bulb for an LED.
       CO2: the same electricity from six sources side by side. Drag the home's meter: each source's CO2 (coal and gas at the plant, the others life cycle)
         for that much electricity is drawn as bags of 25 kg stacked over its plant (the clean ones small, never zero). */
  var LAMPS = { inc: { name: 'Incandescent bulb', short: 'Incandescent', eff: 0.05 }, led: { name: 'LED bulb', short: 'LED', eff: 0.33 } };
  var RES = { coal: 'Coal', gas: 'Natural gas', nuclear: 'Uranium', hydro: 'Water behind the dam', wind: 'Wind', solar: 'Sunlight' };
  var RES_S = { coal: 'Coal', gas: 'Gas', nuclear: 'Uranium', hydro: 'Dam', wind: 'Wind', solar: 'Sunlight' };
  var GROUP = { coal: 'Coal power plant', gas: 'Gas power plant', nuclear: 'Nuclear power plant', hydro: 'Hydro plant', wind: 'Wind turbine', solar: 'Solar farm' };
  var SHORTN = { 'Steam turbine': 'Turbine', 'Gas and steam turbines': 'Turbines', 'Water turbine': 'Turbine', 'Rotor blades': 'Rotor', 'Solar cells': 'Cells', 'Power lines': 'Lines' };
  var SRC_NAME = { coal: 'Coal', gas: 'Natural gas', nuclear: 'Nuclear', hydro: 'Hydro', wind: 'Wind', solar: 'Solar' };
  var SRC_S = { coal: 'Coal', gas: 'Gas', nuclear: 'Nuclear', hydro: 'Hydro', wind: 'Wind', solar: 'Solar' };
  var BAG = 25, KWH0 = 900;
  function fmtE(x){ return x >= 9.95 ? String(Math.round(x)) : (Math.round(x * 10) / 10).toFixed(1); }
  function grp(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function kgTxt(x){ return x >= 9.95 ? grp(x) : (Math.round(x * 10) / 10).toFixed(1); }

  function explore(host, data){
    var K = window.LevlKit2, LS = null;
    var st = { tab: 'flow', src: 'coal', v: 0, lamp: 'inc', kwh: KWH0, mode: 'explore', take: false };
    try{ var q0 = new URLSearchParams(location.search); if(q0.get('ch') === 'co2' || q0.get('ch') === 'flow') st.tab = q0.get('ch'); if(E.SOURCES[q0.get('src')]) st.src = q0.get('src'); }catch(e){}
    var G = null, lastW = 0, lastH = 0, tour = null, raf = 0, shownP = 0, EL = {};
    var stage = document.createElement('div'); stage.className = 'ecv';
    var tabs = K.tabs({ label: 'Energy chain', value: st.tab, big: true, items: [{ value: 'flow', label: 'Energy flow' }, { value: 'co2', label: 'CO₂ by source' }], onChange: function(v){ hideCue(false); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { flow: 'How much of a fuel’s energy reaches your outlet', co2: 'How much CO₂ the same electricity puts out by source' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'ecv-scene';
    sceneBox.innerHTML = '<svg class="ecv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="ecv-bg"></g><g class="ecv-mid"></g><g class="ecv-top"></g></svg><div class="ecv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.ecv-bg'), gMid = svg.querySelector('.ecv-mid'), gTop = svg.querySelector('.ecv-top'), fade = sceneBox.querySelector('.ecv-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'ecv-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'ecv-ref';

    /* ---------------------------------------------------- the chain: stations with the energy after each */
    function stations(){
      var c = E.chain(st.src, 100), L = LAMPS[st.lamp], out = [{ id: 'res', name: RES[st.src], short: RES_S[st.src], e: 100, loss: 0, eff: null }];
      c.stages.forEach(function(s){ out.push({ id: s.id, name: s.name, short: SHORTN[s.name] || s.name, e: s.eout, loss: s.waste, eff: s.eff, wind: s.id === 'rotor' }); });
      var last = out[out.length - 1].e;
      out.push({ id: 'out', name: 'Your outlet', short: 'Outlet', e: last, loss: 0, eff: null });
      out.push({ id: 'lamp', name: L.name, short: L.short, e: last * L.eff, loss: last * (1 - L.eff), eff: L.eff });
      return out;
    }
    var ST = stations();
    function N(){ return ST.length - 1; }
    function passed(){ return Math.min(N(), Math.floor(st.v + 1e-6)); }
    function eAt(p){ var k = Math.floor(p), f = p - k; if(k >= N()) return ST[N()].e; return ST[k].e + (ST[k + 1].e - ST[k].e) * f; }
    function lossShown(i, p){ return ST[i].loss * Math.max(0, Math.min(1, p - (i - 1))); }

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 96 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 560, 680);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 420, 800);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, avail = availH(g.phone);
      g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // the source board: one row on the picture's top (two rows of three on a phone)
      var bw = g.phone ? Math.floor((W - 24 - 2 * 6) / 3) : Math.min(108, Math.floor((W - 40 - 5 * 8) / 6)), bh = g.phone ? 40 : 52;
      g.board = ['coal', 'gas', 'nuclear', 'hydro', 'wind', 'solar'].map(function(id, i){ var r = g.phone ? Math.floor(i / 3) : 0, c = g.phone ? i % 3 : i; return { id: id, x: (g.phone ? 12 : 20) + c * (bw + (g.phone ? 6 : 8)), y: 10 + r * (bh + 6), w: bw, h: bh }; });
      g.boardB = g.board[g.board.length - 1].y + bh;
      g.R0 = g.phone ? 24 : clamp(W * 0.032, 30, 52);
      g.sIcon = g.phone ? 23 : clamp(W * 0.032, 30, 52);
      g.rail = g.sIcon + 2 * g.f.lab + 40;                                         // the knob's track runs this far under the stations
      g.heatUp = g.sIcon * 1.25 + 7 + g.R0 * 0.9 * 3 + 6 + g.f.small + 4;               // room above a station for its heat and number
      var flowH = g.phone ? g.boardB + 8 + 2 * g.heatUp + 2 * g.rail + 26 + 40 : g.boardB + 12 + g.heatUp + g.rail + 74;
      g.H = st.tab === 'flow' ? Math.round(g.phone ? flowH + 16 : Math.max(400, flowH)) : Math.round(g.phone ? Math.max(flowH, 520) : Math.max(420, Math.min(avail, 640)));
      return g;
    }
    /* the track: stations in one row (two on a phone: the plant on top, then right to left the lines, outlet and lamp) */
    function trackGeo(){
      var g = G, n = ST.length, plantN = n - 3, W = g.W, H = g.H, pts = [], s = g.sIcon;
      if(!g.phone){
        var top = g.boardB + 12 + g.heatUp, y = top + Math.max(0, (H - top - g.rail - 74) * 0.5);
        var x0 = 70 + s * 0.5, x1 = W - 70;
        for(var i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / (n - 1), y]);
        g.rowY = [y];
        g.poly = pts.map(function(p, i){ return { x: p[0], y: p[1], t: i }; });
      } else {
        var y1 = g.boardB + 8 + g.heatUp, y2 = y1 + g.rail + 26 + g.heatUp;
        var L = 40, R = W - 62;
        for(var a = 0; a < plantN; a++) pts.push([L + (R - L) * a / Math.max(1, plantN - 1), y1]);
        // the bottom row runs right to left: lines, outlet, lamp
        [R, (L + R) / 2 + 10, L + 6].forEach(function(x){ pts.push([x, y2]); });
        g.rowY = [y1, y2];
        g.poly = [];
        pts.forEach(function(p, i){
          g.poly.push({ x: p[0], y: p[1], t: i });
          if(i === plantN - 1){ g.poly.push({ x: W - 24, y: y1, t: i + 0.35 }); g.poly.push({ x: W - 24, y: y2, t: i + 0.65 }); }
        });
      }
      g.st = pts;
    }
    function along(v, dy){
      var P = G.poly; if(v <= P[0].t) return [P[0].x, P[0].y + dy];
      for(var i = 1; i < P.length; i++) if(v <= P[i].t + 1e-9){ var a = P[i - 1], b = P[i], f = (v - a.t) / ((b.t - a.t) || 1); return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f + dy]; }
      var z = P[P.length - 1]; return [z.x, z.y + dy];
    }
    function nearestT(x, y, dy){
      var P = G.poly, best = null, bd = Infinity;
      for(var i = 1; i < P.length; i++){
        var a = P[i - 1], b = P[i], ax = a.x, ay = a.y + dy, bx = b.x, by = b.y + dy, dx = bx - ax, dyy = by - ay, L2 = dx * dx + dyy * dyy || 1;
        var f = clamp(((x - ax) * dx + (y - ay) * dyy) / L2, 0, 1), px = ax + dx * f, py = ay + dyy * f, d = Math.hypot(x - px, y - py);
        if(d < bd){ bd = d; best = a.t + (b.t - a.t) * f; }
      }
      return best;
    }

    /* ---------------------------------------------------- helpers */
    var NS = 'http://www.w3.org/2000/svg';
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4); return '<g class="ecv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML =
        '<linearGradient id="ecv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-sky0"/><stop offset="1" class="ecv-sky1"/></linearGradient>' +
        '<radialGradient id="ecv-gold" cx="0.38" cy="0.34" r="0.7"><stop offset="0" class="ecv-gold0"/><stop offset="1" class="ecv-gold1"/></radialGradient>' +
        '<radialGradient id="ecv-heat" cx="0.5" cy="0.6" r="0.6"><stop offset="0" class="ecv-heat0"/><stop offset="1" class="ecv-heat1"/></radialGradient>' +
        '<radialGradient id="ecv-wind" cx="0.5" cy="0.5" r="0.6"><stop offset="0" class="ecv-wind0"/><stop offset="1" class="ecv-wind1"/></radialGradient>' +
        '<linearGradient id="ecv-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-metal0"/><stop offset="1" class="ecv-metal1"/></linearGradient>' +
        '<linearGradient id="ecv-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ecv-water0"/><stop offset="1" class="ecv-water1"/></linearGradient>';
    }

    /* ---------------------------------------------------- drawn things (centered at x, y; s = half size) */
    function art(id, x, y, s){
      var o = [], q = function(v){ return r1(v); };
      if(id === 'coal'){   // a coal car on rails, heaped with coal
        o.push('<rect class="ecv-steel" x="' + q(x - s * 1.1) + '" y="' + q(y - s * 0.1) + '" width="' + q(s * 2.2) + '" height="' + q(s * 0.75) + '" rx="' + q(s * 0.08) + '"/>');
        o.push('<path class="ecv-coal" d="M' + q(x - s * 1.05) + ' ' + q(y - s * 0.08) + ' Q' + q(x - s * 0.6) + ' ' + q(y - s * 0.75) + ' ' + q(x - s * 0.1) + ' ' + q(y - s * 0.55) + ' Q' + q(x + s * 0.35) + ' ' + q(y - s * 0.95) + ' ' + q(x + s * 1.05) + ' ' + q(y - s * 0.08) + ' Z"/>');
        [-0.6, 0.6].forEach(function(d){ o.push('<circle class="ecv-wheel" cx="' + q(x + d * s) + '" cy="' + q(y + s * 0.72) + '" r="' + q(s * 0.2) + '"/>'); });
        o.push('<line class="ecv-railline" x1="' + q(x - s * 1.4) + '" x2="' + q(x + s * 1.4) + '" y1="' + q(y + s * 0.93) + '" y2="' + q(y + s * 0.93) + '"/>');
      } else if(id === 'gas'){   // a wellhead with a flow valve and a pipe
        o.push('<rect class="ecv-ground2" x="' + q(x - s * 1.2) + '" y="' + q(y + s * 0.62) + '" width="' + q(s * 2.4) + '" height="' + q(s * 0.32) + '" rx="3"/>');
        o.push('<rect class="ecv-pipe" x="' + q(x - s * 0.14) + '" y="' + q(y - s * 0.75) + '" width="' + q(s * 0.28) + '" height="' + q(s * 1.4) + '"/>');
        o.push('<rect class="ecv-pipe" x="' + q(x - s * 0.5) + '" y="' + q(y - s * 0.3) + '" width="' + q(s * 1.0) + '" height="' + q(s * 0.22) + '" rx="2"/>');
        o.push('<circle class="ecv-valve" cx="' + q(x) + '" cy="' + q(y - s * 0.82) + '" r="' + q(s * 0.32) + '"/><path class="ecv-valvex" d="M' + q(x - s * 0.22) + ' ' + q(y - s * 0.82) + 'h' + q(s * 0.44) + 'M' + q(x) + ' ' + q(y - s * 1.04) + 'v' + q(s * 0.44) + '"/>');
        o.push('<rect class="ecv-pipe" x="' + q(x + s * 0.14) + '" y="' + q(y + s * 0.2) + '" width="' + q(s * 1.0) + '" height="' + q(s * 0.22) + '" rx="2"/>');
      } else if(id === 'nuclear'){   // a fuel assembly: pellets in rods
        for(var k = -2; k <= 2; k++){ o.push('<rect class="ecv-rod" x="' + q(x + k * s * 0.32 - s * 0.11) + '" y="' + q(y - s * 0.85) + '" width="' + q(s * 0.22) + '" height="' + q(s * 1.6) + '" rx="' + q(s * 0.1) + '"/>'); }
        o.push('<rect class="ecv-steel" x="' + q(x - s * 0.85) + '" y="' + q(y - s * 0.95) + '" width="' + q(s * 1.7) + '" height="' + q(s * 0.16) + '" rx="2"/><rect class="ecv-steel" x="' + q(x - s * 0.85) + '" y="' + q(y + s * 0.72) + '" width="' + q(s * 1.7) + '" height="' + q(s * 0.16) + '" rx="2"/>');
      } else if(id === 'hydro'){   // a reservoir behind a concrete dam
        o.push('<path class="ecv-res" d="M' + q(x - s * 1.3) + ' ' + q(y - s * 0.4) + ' H' + q(x + s * 0.3) + ' V' + q(y + s * 0.85) + ' H' + q(x - s * 1.3) + ' Z"/>');
        o.push('<path class="ecv-dam" d="M' + q(x + s * 0.25) + ' ' + q(y - s * 0.75) + ' H' + q(x + s * 0.55) + ' L' + q(x + s * 1.05) + ' ' + q(y + s * 0.85) + ' H' + q(x + s * 0.25) + ' Z"/>');
        o.push('<path class="ecv-wavel" d="M' + q(x - s * 1.2) + ' ' + q(y - s * 0.22) + ' q' + q(s * 0.2) + ' ' + q(-s * 0.1) + ' ' + q(s * 0.4) + ' 0 t' + q(s * 0.4) + ' 0 t' + q(s * 0.4) + ' 0"/>');
      } else if(id === 'wind'){   // moving air
        [-0.45, 0, 0.45].forEach(function(d, i){ o.push('<path class="ecv-gust" d="M' + q(x - s * 1.1) + ' ' + q(y + d * s) + ' C' + q(x - s * 0.4) + ' ' + q(y + d * s - s * 0.2) + ' ' + q(x + s * 0.2) + ' ' + q(y + d * s + s * 0.2) + ' ' + q(x + s * (0.8 + i * 0.15)) + ' ' + q(y + d * s) + '"/>'); });
      } else if(id === 'solar'){   // the sun
        o.push('<circle class="ecv-sun" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.55) + '"/>');
        for(var a = 0; a < 8; a++){ var an = a * Math.PI / 4; o.push('<line class="ecv-ray" x1="' + q(x + Math.cos(an) * s * 0.72) + '" y1="' + q(y + Math.sin(an) * s * 0.72) + '" x2="' + q(x + Math.cos(an) * s * 1.0) + '" y2="' + q(y + Math.sin(an) * s * 1.0) + '"/>'); }
      } else if(id === 'boil' || id === 'burn'){   // a firebox with flames under boiler tubes
        o.push('<rect class="ecv-mach" x="' + q(x - s * 0.8) + '" y="' + q(y - s * 0.9) + '" width="' + q(s * 1.6) + '" height="' + q(s * 1.8) + '" rx="' + q(s * 0.12) + '"/>');
        o.push('<rect class="ecv-fire" x="' + q(x - s * 0.55) + '" y="' + q(y + s * 0.05) + '" width="' + q(s * 1.1) + '" height="' + q(s * 0.6) + '" rx="3"/>');
        o.push('<path class="ecv-flame" d="M' + q(x - s * 0.35) + ' ' + q(y + s * 0.6) + ' q' + q(-s * 0.1) + ' ' + q(-s * 0.35) + ' ' + q(s * 0.12) + ' ' + q(-s * 0.5) + ' q' + q(0) + ' ' + q(s * 0.25) + ' ' + q(s * 0.18) + ' ' + q(s * 0.22) + ' q' + q(s * 0.05) + ' ' + q(-s * 0.3) + ' ' + q(s * 0.25) + ' ' + q(-s * 0.38) + ' q' + q(s * 0.15) + ' ' + q(s * 0.4) + ' ' + q(0) + ' ' + q(s * 0.66) + ' Z"/>');
        for(var t = 0; t < 3; t++) o.push('<line class="ecv-tube" x1="' + q(x - s * 0.55) + '" x2="' + q(x + s * 0.55) + '" y1="' + q(y - s * 0.6 + t * s * 0.2) + '" y2="' + q(y - s * 0.6 + t * s * 0.2) + '"/>');
      } else if(id === 'core'){   // a reactor vessel with rods
        o.push('<path class="ecv-mach" d="M' + q(x - s * 0.7) + ' ' + q(y + s * 0.9) + ' V' + q(y - s * 0.3) + ' A' + q(s * 0.7) + ' ' + q(s * 0.7) + ' 0 0 1 ' + q(x + s * 0.7) + ' ' + q(y - s * 0.3) + ' V' + q(y + s * 0.9) + ' Z"/>');
        [-0.35, 0, 0.35].forEach(function(d){ o.push('<rect class="ecv-glow" x="' + q(x + d * s - s * 0.08) + '" y="' + q(y - s * 0.2) + '" width="' + q(s * 0.16) + '" height="' + q(s * 0.9) + '" rx="2"/>'); });
      } else if(id === 'turb'){   // a turbine wheel
        o.push('<circle class="ecv-mach" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.88) + '"/>');
        for(var b = 0; b < 10; b++){ var bn = b * Math.PI / 5; o.push('<path class="ecv-vane" d="M' + q(x + Math.cos(bn) * s * 0.18) + ' ' + q(y + Math.sin(bn) * s * 0.18) + ' Q' + q(x + Math.cos(bn + 0.45) * s * 0.55) + ' ' + q(y + Math.sin(bn + 0.45) * s * 0.55) + ' ' + q(x + Math.cos(bn + 0.2) * s * 0.78) + ' ' + q(y + Math.sin(bn + 0.2) * s * 0.78) + '"/>'); }
        o.push('<circle class="ecv-hub" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.16) + '"/>');
      } else if(id === 'gen'){   // a generator: a drum with coils and a bolt
        o.push('<rect class="ecv-mach" x="' + q(x - s * 0.9) + '" y="' + q(y - s * 0.62) + '" width="' + q(s * 1.8) + '" height="' + q(s * 1.24) + '" rx="' + q(s * 0.5) + '"/>');
        for(var c = -2; c <= 2; c++) o.push('<line class="ecv-coil" x1="' + q(x + c * s * 0.28) + '" x2="' + q(x + c * s * 0.28) + '" y1="' + q(y - s * 0.55) + '" y2="' + q(y + s * 0.55) + '"/>');
        o.push('<path class="ecv-bolt" d="M' + q(x + s * 0.12) + ' ' + q(y - s * 0.45) + ' l' + q(-s * 0.36) + ' ' + q(s * 0.5) + ' h' + q(s * 0.24) + ' l' + q(-s * 0.12) + ' ' + q(s * 0.4) + ' l' + q(s * 0.36) + ' ' + q(-s * 0.5) + ' h' + q(-s * 0.24) + ' Z"/>');
      } else if(id === 'pen'){   // the penstock pipe
        o.push('<path class="ecv-penp" d="M' + q(x - s * 0.95) + ' ' + q(y - s * 0.7) + ' Q' + q(x - s * 0.1) + ' ' + q(y - s * 0.6) + ' ' + q(x + s * 0.1) + ' ' + q(y + s * 0.1) + ' L' + q(x + s * 0.95) + ' ' + q(y + s * 0.7) + '"/>');
        o.push('<path class="ecv-penw" d="M' + q(x - s * 0.95) + ' ' + q(y - s * 0.7) + ' Q' + q(x - s * 0.1) + ' ' + q(y - s * 0.6) + ' ' + q(x + s * 0.1) + ' ' + q(y + s * 0.1) + ' L' + q(x + s * 0.95) + ' ' + q(y + s * 0.7) + '"/>');
      } else if(id === 'rotor'){   // three blades on a tower
        o.push('<path class="ecv-tower" d="M' + q(x - s * 0.08) + ' ' + q(y + s * 1.0) + ' L' + q(x - s * 0.04) + ' ' + q(y - s * 0.1) + ' H' + q(x + s * 0.04) + ' L' + q(x + s * 0.08) + ' ' + q(y + s * 1.0) + ' Z"/>');
        for(var d = 0; d < 3; d++){ var dn = (d * 120 - 90) * Math.PI / 180; o.push('<path class="ecv-blade" d="M' + q(x) + ' ' + q(y - s * 0.1) + ' L' + q(x + Math.cos(dn) * s * 0.98) + ' ' + q(y - s * 0.1 + Math.sin(dn) * s * 0.98) + ' L' + q(x + Math.cos(dn + 0.3) * s * 0.3) + ' ' + q(y - s * 0.1 + Math.sin(dn + 0.3) * s * 0.3) + ' Z"/>'); }
        o.push('<circle class="ecv-hub" cx="' + q(x) + '" cy="' + q(y - s * 0.1) + '" r="' + q(s * 0.12) + '"/>');
      } else if(id === 'gear'){
        o.push('<circle class="ecv-mach" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.6) + '"/>');
        for(var e = 0; e < 10; e++){ var en = e * Math.PI / 5; o.push('<rect class="ecv-mach" x="' + q(x + Math.cos(en) * s * 0.7 - s * 0.12) + '" y="' + q(y + Math.sin(en) * s * 0.7 - s * 0.12) + '" width="' + q(s * 0.24) + '" height="' + q(s * 0.24) + '" rx="1"/>'); }
        o.push('<circle class="ecv-hub" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.2) + '"/>');
      } else if(id === 'cell'){   // a tilted panel
        o.push('<path class="ecv-panel" d="M' + q(x - s * 1.0) + ' ' + q(y + s * 0.55) + ' L' + q(x - s * 0.55) + ' ' + q(y - s * 0.6) + ' H' + q(x + s * 0.95) + ' L' + q(x + s * 0.55) + ' ' + q(y + s * 0.55) + ' Z"/>');
        for(var f = 1; f < 4; f++) o.push('<line class="ecv-pgrid" x1="' + q(x - s * 1.0 + f * s * 0.39) + '" y1="' + q(y + s * 0.55) + '" x2="' + q(x - s * 0.55 + f * s * 0.375) + '" y2="' + q(y - s * 0.6) + '"/>');
        o.push('<line class="ecv-pgrid" x1="' + q(x - s * 0.78) + '" y1="' + q(y) + '" x2="' + q(x + s * 0.75) + '" y2="' + q(y) + '"/>');
        o.push('<line class="ecv-steel-l" x1="' + q(x) + '" y1="' + q(y + s * 0.55) + '" x2="' + q(x) + '" y2="' + q(y + s * 0.95) + '"/>');
      } else if(id === 'inv'){
        o.push('<rect class="ecv-mach" x="' + q(x - s * 0.7) + '" y="' + q(y - s * 0.6) + '" width="' + q(s * 1.4) + '" height="' + q(s * 1.2) + '" rx="' + q(s * 0.14) + '"/><path class="ecv-sine" d="M' + q(x - s * 0.45) + ' ' + q(y) + ' q' + q(s * 0.22) + ' ' + q(-s * 0.45) + ' ' + q(s * 0.45) + ' 0 t' + q(s * 0.45) + ' 0"/>');
      } else if(id === 'grid'){   // a pylon
        o.push('<path class="ecv-pylon" d="M' + q(x - s * 0.55) + ' ' + q(y + s * 1.0) + ' L' + q(x - s * 0.12) + ' ' + q(y - s * 0.95) + ' H' + q(x + s * 0.12) + ' L' + q(x + s * 0.55) + ' ' + q(y + s * 1.0) + ' M' + q(x - s * 0.75) + ' ' + q(y - s * 0.6) + ' H' + q(x + s * 0.75) + ' M' + q(x - s * 0.55) + ' ' + q(y - s * 0.2) + ' H' + q(x + s * 0.55) + ' M' + q(x - s * 0.36) + ' ' + q(y + s * 0.3) + ' L' + q(x + s * 0.4) + ' ' + q(y - s * 0.2) + ' M' + q(x + s * 0.36) + ' ' + q(y + s * 0.3) + ' L' + q(x - s * 0.4) + ' ' + q(y - s * 0.2) + '"/>');
      } else if(id === 'out'){   // a wall outlet
        o.push('<rect class="ecv-plate" x="' + q(x - s * 0.45) + '" y="' + q(y - s * 0.6) + '" width="' + q(s * 0.9) + '" height="' + q(s * 1.2) + '" rx="' + q(s * 0.16) + '"/>');
        [-0.25, 0.25].forEach(function(d){ o.push('<rect class="ecv-slot" x="' + q(x - s * 0.2) + '" y="' + q(y + d * s - s * 0.12) + '" width="' + q(s * 0.1) + '" height="' + q(s * 0.24) + '"/><rect class="ecv-slot" x="' + q(x + s * 0.1) + '" y="' + q(y + d * s - s * 0.12) + '" width="' + q(s * 0.1) + '" height="' + q(s * 0.24) + '"/>'); });
      } else if(id === 'lamp'){   // a hanging bulb, lit by the light that reached it
        o.push('<line class="ecv-cord" x1="' + q(x) + '" x2="' + q(x) + '" y1="' + q(y - s * 1.0) + '" y2="' + q(y - s * 0.55) + '"/>');
        o.push('<rect class="ecv-cap" x="' + q(x - s * 0.18) + '" y="' + q(y - s * 0.6) + '" width="' + q(s * 0.36) + '" height="' + q(s * 0.24) + '" rx="2"/>');
        o.push(st.lamp === 'led' ? '<path class="ecv-bulb is-led" d="M' + q(x - s * 0.4) + ' ' + q(y - s * 0.36) + ' H' + q(x + s * 0.4) + ' V' + q(y + s * 0.1) + ' A' + q(s * 0.4) + ' ' + q(s * 0.4) + ' 0 0 1 ' + q(x - s * 0.4) + ' ' + q(y + s * 0.1) + ' Z"/>' : '<circle class="ecv-bulb" cx="' + q(x) + '" cy="' + q(y) + '" r="' + q(s * 0.45) + '"/><path class="ecv-fil" d="M' + q(x - s * 0.18) + ' ' + q(y) + ' q' + q(s * 0.09) + ' ' + q(-s * 0.2) + ' ' + q(s * 0.18) + ' 0 t' + q(s * 0.18) + ' 0"/>');
      }
      return o.join('');
    }
    /* the small plant drawn for a source (the board and the CO2 tab) */
    function plantArt(id, x, y, s){   // (x, y) = middle of its ground line; s = scale
      var o = [], q = r1;
      if(id === 'coal' || id === 'gas'){
        o.push('<rect class="ecv-bld" x="' + q(x - s * 1.0) + '" y="' + q(y - s * 0.9) + '" width="' + q(s * 1.5) + '" height="' + q(s * 0.9) + '" rx="2"/>');
        o.push('<rect class="ecv-stack' + (id === 'gas' ? ' is-gas' : '') + '" x="' + q(x + s * 0.6) + '" y="' + q(y - s * (id === 'coal' ? 2.0 : 1.4)) + '" width="' + q(s * 0.26) + '" height="' + q(s * (id === 'coal' ? 2.0 : 1.4)) + '"/>');
        if(id === 'coal') o.push('<path class="ecv-coal" d="M' + q(x - s * 1.4) + ' ' + q(y) + ' Q' + q(x - s * 1.2) + ' ' + q(y - s * 0.45) + ' ' + q(x - s * 0.95) + ' ' + q(y) + ' Z"/>');
        else o.push('<rect class="ecv-pipe" x="' + q(x - s * 1.5) + '" y="' + q(y - s * 0.3) + '" width="' + q(s * 0.55) + '" height="' + q(s * 0.14) + '"/>');
        o.push('<rect class="ecv-win" x="' + q(x - s * 0.75) + '" y="' + q(y - s * 0.6) + '" width="' + q(s * 0.3) + '" height="' + q(s * 0.22) + '"/><rect class="ecv-win" x="' + q(x - s * 0.25) + '" y="' + q(y - s * 0.6) + '" width="' + q(s * 0.3) + '" height="' + q(s * 0.22) + '"/>');
      } else if(id === 'nuclear'){
        o.push('<path class="ecv-tower2" d="M' + q(x - s * 0.8) + ' ' + q(y) + ' Q' + q(x - s * 0.35) + ' ' + q(y - s * 0.9) + ' ' + q(x - s * 0.55) + ' ' + q(y - s * 1.7) + ' H' + q(x + s * 0.55) + ' Q' + q(x + s * 0.35) + ' ' + q(y - s * 0.9) + ' ' + q(x + s * 0.8) + ' ' + q(y) + ' Z"/>');
        o.push('<path class="ecv-dome" d="M' + q(x + s * 0.75) + ' ' + q(y) + ' V' + q(y - s * 0.55) + ' A' + q(s * 0.4) + ' ' + q(s * 0.4) + ' 0 0 1 ' + q(x + s * 1.55) + ' ' + q(y - s * 0.55) + ' V' + q(y) + ' Z"/>');
      } else if(id === 'hydro'){
        o.push('<path class="ecv-res" d="M' + q(x - s * 1.5) + ' ' + q(y - s * 1.1) + ' H' + q(x - s * 0.1) + ' V' + q(y) + ' H' + q(x - s * 1.5) + ' Z"/>');
        o.push('<path class="ecv-dam" d="M' + q(x - s * 0.15) + ' ' + q(y - s * 1.3) + ' H' + q(x + s * 0.15) + ' L' + q(x + s * 0.65) + ' ' + q(y) + ' H' + q(x - s * 0.15) + ' Z"/>');
        o.push('<path class="ecv-river" d="M' + q(x + s * 0.65) + ' ' + q(y - s * 0.12) + ' H' + q(x + s * 1.5) + ' V' + q(y) + ' H' + q(x + s * 0.65) + ' Z"/>');
      } else if(id === 'wind'){
        o.push('<path class="ecv-tower" d="M' + q(x - s * 0.1) + ' ' + q(y) + ' L' + q(x - s * 0.05) + ' ' + q(y - s * 1.6) + ' H' + q(x + s * 0.05) + ' L' + q(x + s * 0.1) + ' ' + q(y) + ' Z"/>');
        for(var d = 0; d < 3; d++){ var dn = (d * 120 - 90 + 15) * Math.PI / 180; o.push('<path class="ecv-blade" d="M' + q(x) + ' ' + q(y - s * 1.6) + ' L' + q(x + Math.cos(dn) * s * 0.95) + ' ' + q(y - s * 1.6 + Math.sin(dn) * s * 0.95) + ' L' + q(x + Math.cos(dn + 0.3) * s * 0.3) + ' ' + q(y - s * 1.6 + Math.sin(dn + 0.3) * s * 0.3) + ' Z"/>'); }
      } else if(id === 'solar'){
        [-0.75, 0.25].forEach(function(d){ o.push('<path class="ecv-panel" d="M' + q(x + d * s - s * 0.45) + ' ' + q(y - s * 0.12) + ' L' + q(x + d * s - s * 0.2) + ' ' + q(y - s * 0.75) + ' H' + q(x + d * s + s * 0.55) + ' L' + q(x + d * s + s * 0.3) + ' ' + q(y - s * 0.12) + ' Z"/>'); });
      }
      return o.join('');
    }

    /* ---------------------------------------------------- controls on the picture */
    var knob = K.handle(layer, { key: 'apenv-ech-packet', label: 'Energy: drag it along the chain, from the resource to the lamp', value: st.v, min: 0, max: 8, step: 0.02,
      at: function(v){ return G && G.poly ? along(v, G.rail) : [0, 0]; },
      pick: function(x, y){ if(!G || !G.poly) return null; return clamp(nearestT(x, y, G.rail), 0, N()); },
      dir: function(v){ if(!G || !G.poly) return 0; var a = along(Math.max(0, v - 0.05), 0), b = along(Math.min(N(), v + 0.05), 0); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      keys: function(v, k){ if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(N(), Math.floor(v + 1e-6) + 1); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(0, Math.ceil(v - 1e-6) - 1); if(k === 'Home') return 0; if(k === 'End') return N(); return null; },
      valuetext: function(v){ var p = Math.min(N(), Math.floor(v + 1e-6)); return 'At ' + ST[p].name + ': ' + fmtE(ST[p].e) + ' of 100 units left'; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('drag'); st.v = v; st.take = false; go(); },
      onEnd: function(){ if(passed() >= N()){ st.take = true; paint(); } } });
    var srcTaps = ['coal', 'gas', 'nuclear', 'hydro', 'wind', 'solar'].map(function(id){ return K.tap(layer, { label: SRC_NAME[id] + ': follow its energy', box: [0, 0, 10, 10], pressed: id === st.src, chip: false,
      onClick: function(){ hideCue(true); tourDid('src'); setSrc(id); } }); });
    var lampTap = K.tap(layer, { label: 'Lamp: swap the incandescent bulb and the LED', box: [0, 0, 10, 10], chip: false,
      onClick: function(){ hideCue(true); tourDid('lamp'); st.lamp = st.lamp === 'inc' ? 'led' : 'inc'; ST = stations(); st.take = false; xfade(); drawFlowStatic(); paint(); } });
    var meter = K.drag(layer, { key: 'apenv-ech-meter', label: 'Electricity used at home in a month: drag the meter', min: 100, max: 2000, step: 50, value: st.kwh, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return v + ' kWh a month'; }, tag: function(v){ return grp(v) + ' kWh'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('meter'); st.kwh = v; st.take = false; paint(); },
      onEnd: function(){ st.take = true; paint(); } });
    var cue = K.cue(layer, { key: 'apenv-ech-packet', text: 'Drag the energy along', side: 'right', at: function(){ if(!G || !G.poly) return [0, 0]; if(st.tab === 'co2') return [G.mtrack[0] + 24, G.mtrack[1] - 40]; var p = along(st.v, G.rail); return [p[0] + 26, p[1]]; } });
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    /* ---------------------------------------------------- tabs and sources */
    function setTab(v){
      stopAnim(); st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]); urlSet();
      xfade(); layoutNow(true); refHtml();
    }
    function setSrc(id){
      if(id === st.src) return;
      stopAnim(); st.src = id; ST = stations(); st.v = 0; shownP = 0; knob.value(0); knob.knob.setAttribute('aria-valuemax', String(N())); st.take = false;
      srcTaps.forEach(function(t, i){ t.pressed(['coal', 'gas', 'nuclear', 'hydro', 'wind', 'solar'][i] === id); });
      urlSet(); xfade(); layoutNow(true);
    }
    function urlSet(){ try{ var u = new URL(location.href); u.searchParams.set('ch', st.tab); u.searchParams.set('src', st.src); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){} }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; shownP = passed(); }

    /* the packet eases from one station's energy to the next as it passes (about 0.3 s a step) */
    function go(){
      var want = passed();
      if(K.reduced()){ if(shownP !== want){ shownP = want; xfade(); } paint(); return; }
      if(Math.abs(shownP - want) < 1e-3){ shownP = want; paint(); return; }
      if(raf) { paint(); return; }
      var last = 0;
      function step(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var target = passed(), sp = Math.max(3.2, Math.abs(target - shownP) * 4);
        if(shownP < target) shownP = Math.min(target, shownP + sp * dt); else shownP = Math.max(target, shownP - sp * dt);
        paint();
        if(Math.abs(shownP - target) < 1e-4){ shownP = target; raf = 0; paint(); return; }
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }

    /* ---------------------------------------------------- Energy flow */
    function drawFlowStatic(){
      trackGeo();
      var g = G, f = g.f, out = [], s = g.sIcon;
      out.push('<rect x="0" y="0" width="' + g.W + '" height="' + g.H + '" fill="url(#ecv-sky)"/>');
      // far hills, then a ground strip under each row of stations (the track runs in it)
      out.push('<path class="ecv-hill" d="M0 ' + r1(g.H * 0.62) + ' Q' + r1(g.W * 0.25) + ' ' + r1(g.H * 0.5) + ' ' + r1(g.W * 0.5) + ' ' + r1(g.H * 0.6) + ' T' + g.W + ' ' + r1(g.H * 0.56) + ' V' + g.H + ' H0 Z"/>');
      g.rowY.forEach(function(y){ var gy = y + s + 4; out.push('<rect class="ecv-ground" x="0" y="' + r1(gy) + '" width="' + g.W + '" height="' + r1(g.rail - s + 22) + '" rx="0"/>'); });
      // the board of sources
      out.push('<rect class="ecv-boardbg" x="' + (g.phone ? 6 : 12) + '" y="4" width="' + r1(g.board[g.phone ? 2 : 5].x + g.board[0].w - (g.phone ? 0 : 6) + (g.phone ? 6 : 0)) + '" height="' + r1(g.boardB + 2) + '" rx="12"/>');
      g.board.forEach(function(b){ var on = b.id === st.src, cx = b.x + (g.phone ? 20 : b.w / 2), cy = b.y + (g.phone ? b.h / 2 + 8 : b.h * 0.5);
        out.push('<g class="ecv-src' + (on ? ' is-on' : '') + '"><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="9"/><g class="ecv-srcart">' + plantArt(b.id, g.phone ? b.x + 13 : cx, g.phone ? b.y + b.h - 9 : b.y + b.h - 22, g.phone ? 8 : 13) + '</g>' +
          T_(g.phone ? b.x + 25 : cx, g.phone ? b.y + b.h / 2 + 4.5 : b.y + b.h - 6, g.phone ? SRC_S[b.id] : SRC_NAME[b.id], 'ecv-srcn' + (on ? ' is-on' : ''), g.phone ? 'start' : 'middle', f.small) + '</g>'); });
      // the group frame behind the plant's machines (the power plant, the turbine, the farm)
      var k = ST.length - 3;
      if(k >= 2){ var a = g.st[1], b = g.st[k - 1], gx0 = a[0] - s * 1.25, gx1 = b[0] + s * 1.25, gy0 = a[1] - s * 1.25, gy1 = a[1] + s * 1.15;
        out.push('<rect class="ecv-plant" x="' + r1(gx0) + '" y="' + r1(gy0) + '" width="' + r1(gx1 - gx0) + '" height="' + r1(gy1 - gy0) + '" rx="12"/>');
        g.grpBox = [gx0, gy0, gx1, gy1]; }
      // the house around the outlet and the lamp
      var po = g.st[ST.length - 2], pl = g.st[ST.length - 1], hx0 = Math.min(po[0], pl[0]) - s * 1.25, hx1 = Math.max(po[0], pl[0]) + s * 1.1, hy0 = po[1] - s * 1.45, hy1 = po[1] + s + 6;
      out.push('<path class="ecv-house" d="M' + r1(hx0) + ' ' + r1(hy1) + ' V' + r1(hy0) + ' L' + r1((hx0 + hx1) / 2) + ' ' + r1(hy0 - s * 0.9) + ' L' + r1(hx1) + ' ' + r1(hy0) + ' V' + r1(hy1) + ' Z"/>');
      // the track the knob rides, with a thin line from track to stations
      var rail = g.poly.map(function(p){ return r1(p.x) + ',' + r1(p.y + g.rail); }).join(' ');
      out.push('<polyline class="ecv-rail" points="' + rail + '"/>');
      // the wires between stations (the energy's way)
      out.push('<polyline class="ecv-wire" points="' + g.poly.map(function(p){ return r1(p.x) + ',' + r1(p.y); }).join(' ') + '"/>');
      gBg.innerHTML = out.join('');
      // the machines and their names (names under each)
      var mid = [];
      ST.forEach(function(S0, i){ var p = g.st[i], id = i === 0 ? st.src : S0.id; mid.push('<g class="ecv-st" data-i="' + i + '">' + art(id, p[0], p[1], i === 0 ? s * 1.45 : s) + '</g>'); });
      gMid.innerHTML = mid.join('');
      EL.heat = mk('g', 'ecv-heats'); gMid.appendChild(EL.heat);
      EL.names = mk('g', 'ecv-names'); gMid.appendChild(EL.names);
      EL.pk = mk('g', 'ecv-pk'); gTop.innerHTML = ''; gTop.appendChild(EL.pk);
      EL.light = mk('g', 'ecv-light'); gMid.insertBefore(EL.light, gMid.firstChild);
      EL.heatN = []; EL.drawn = '';
      lampTap.place([pl[0] - s * 0.9, pl[1] - s * 1.0, s * 1.8, s * 1.9]);
      g.board.forEach(function(b, i){ srcTaps[i].place([b.x, b.y, b.w, b.h]); });
    }
    function heatSpot(i){ var p = G.st[i]; return [p[0], p[1] - G.sIcon * 1.25 - 7]; }
    function paintFlow(){
      var g = G, f = g.f, p = shownP, s = g.sIcon, n = N();
      // heat (or the wind that passes) rising off each passed step: area per unit the same as the packet's
      var hs = [];
      for(var i = 1; i <= n; i++){
        var L = lossShown(i, p); if(L <= 0.001) continue;
        var r = g.R0 * Math.sqrt(L / 100), hp = heatSpot(i), cy = hp[1] - r, wind = ST[i].wind;
        hs.push('<circle class="ecv-heat' + (wind ? ' is-wind' : '') + '" cx="' + r1(hp[0]) + '" cy="' + r1(cy) + '" r="' + r1(Math.max(1.2, r)) + '"/>');
        if(!wind && r > 5) hs.push('<path class="ecv-wisp" d="M' + r1(hp[0] - r * 0.35) + ' ' + r1(cy - r * 0.9) + ' q' + r1(-r * 0.3) + ' ' + r1(-r * 0.5) + ' 0 ' + r1(-r * 1.0) + ' M' + r1(hp[0] + r * 0.3) + ' ' + r1(cy - r * 0.9) + ' q' + r1(r * 0.3) + ' ' + r1(-r * 0.5) + ' 0 ' + r1(-r * 1.0) + '"/>');
        var ly = cy - r - (r > 5 ? r * 1.0 + 6 : 6);
        hs.push(T_(hp[0], ly, fmtE(L) + (wind ? ' passes by' : ' heat'), 'ecv-heatn' + (wind ? ' is-wind' : ''), 'middle', f.small));
      }
      EL.heat.innerHTML = hs.join('');
      // names under the stations; the efficiency joins once the packet has passed
      var nm = [], pass = Math.floor(p + 1e-6);
      var gap = g.phone ? 0 : (G.st.length > 1 ? G.st[1][0] - G.st[0][0] : 999);
      ST.forEach(function(S0, i){ var q = G.st[i], nmTxt = g.phone || tw(S0.name, f.lab, 900) > gap - 10 ? S0.short : S0.name, y = q[1] + (i === 0 ? s * 1.4 : s) + f.lab + 6;
        nm.push(T_(q[0], y, nmTxt, 'ecv-stn' + (i <= pass ? ' is-on' : ''), 'middle', f.lab));
        if(S0.eff != null && i <= pass) nm.push(T_(q[0], y + f.lab + 9, Math.round(S0.eff * 1000) / 10 + '% kept', 'ecv-eff', 'middle', f.small)); });
      EL.names.innerHTML = nm.join('');
      // the packet on the wire, at the knob's place along the chain
      var e = eAt(p), r = g.R0 * Math.sqrt(e / 100), at = along(st.v, 0), last = pass >= n;
      var pk = '<circle class="ecv-packet' + (last ? ' is-light' : '') + '" cx="' + r1(at[0]) + '" cy="' + r1(at[1]) + '" r="' + r1(Math.max(2, r)) + '"/>';
      var lab = fmtE(e) + (last ? ' light' : ''), lw = tw(lab, f.num, 900);
      if(r * 2 > lw + 6 && !last) pk += T_(at[0], at[1] + f.num * 0.36, lab, 'ecv-pkn', 'middle', f.num);
      else if(last) pk += g.phone ? T_(at[0] + Math.max(r, s * 0.9) + 8, at[1] + f.num * 0.36, lab, 'ecv-pkn is-out is-light', 'start', f.num) : T_(at[0] - Math.max(r, s * 0.9) - 8, at[1] + f.num * 0.36, lab, 'ecv-pkn is-out is-light', 'end', f.num);
      else pk += T_(at[0] + r + 6, at[1] - Math.max(r, 8) - 4, lab, 'ecv-pkn is-out', 'start', f.num);
      EL.pk.innerHTML = pk;
      // light from the lamp, sized by what reached it
      var lp = G.st[n], lit = pass >= n ? ST[n].e : 0, lr = lit > 0 ? g.R0 * Math.sqrt(lit / 100) : 0;
      EL.light.innerHTML = lit > 0 ? '<circle class="ecv-glowc" cx="' + r1(lp[0]) + '" cy="' + r1(lp[1]) + '" r="' + r1(s * 0.5 + lr * 2.2) + '"/>' : '';
      G.drawnE = e; G.drawnLoss = [];
      for(var j = 1; j <= n; j++) G.drawnLoss[j] = lossShown(j, p);
      // the cause line, from what is drawn at this frame
      var parts = [{ t: g.phone ? RES_S[st.src] + ' 100' : '100 units of ' + RES[st.src].toLowerCase().replace('water behind the dam', 'falling water'), role: 'in' }];
      for(var m = 1; m <= Math.min(n, Math.ceil(p - 1e-6)); m++){
        if(ST[m].id === 'out') continue;
        var shown = m <= Math.floor(p + 1e-6) ? ST[m].e : eAt(p);
        parts.push({ t: m === n ? (g.phone ? 'light ' + fmtE(shown) : ST[m].name.replace(/^LED/, 'LED').replace(/^Incandescent/, 'incandescent') + ' ' + fmtE(shown) + ' light') : (g.phone ? ST[m].short : ST[m].name).toLowerCase() + ' ' + fmtE(shown), role: m === n ? 'light' : 'e' });
      }
      if(st.take && pass >= n) cause.take(SRC_NAME[st.src] + ': ' + fmtE(ST[n - 1].e) + ' of 100 units reach your outlet and ' + fmtE(ST[n].e) + ' become light. Each step keeps only part; ' + (st.src === 'wind' ? 'the rest passes the blades or leaves as heat.' : 'the rest leaves as heat.'));
      else cause.set(parts.length > 1 ? parts : parts.concat([{ t: 'drag it into the ' + (ST[1].short || '').toLowerCase(), role: 'q' }]));
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- CO2 by source */
    var ORD6 = ['coal', 'gas', 'solar', 'hydro', 'nuclear', 'wind'];
    function massOf(id, kwh){ return kwh / E.LOSS * E.co2Bag(id).g / 1000; }
    function drawCo2Static(){
      var g = G, f = g.f, out = [], W = g.W, H = g.H;
      out.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#ecv-sky)"/>');
      var top = g.phone ? 104 : 96;
      // the house and its meter along the top
      var hs = g.phone ? 26 : 34, hx = g.phone ? 34 : 56, hy = top - 18;
      out.push('<path class="ecv-house" d="M' + (hx - hs) + ' ' + hy + ' V' + (hy - hs * 1.1) + ' L' + hx + ' ' + (hy - hs * 1.9) + ' L' + (hx + hs) + ' ' + (hy - hs * 1.1) + ' V' + hy + ' Z"/><rect class="ecv-win" x="' + (hx - hs * 0.35) + '" y="' + r1(hy - hs * 0.9) + '" width="' + r1(hs * 0.7) + '" height="' + r1(hs * 0.5) + '"/>');
      g.mtrack = [hx + hs + 30, hy - hs * 0.55, W - (g.phone ? 58 : 70), hy - hs * 0.55];
      out.push('<line class="ecv-mline" x1="' + r1(g.mtrack[0]) + '" x2="' + r1(g.mtrack[2]) + '" y1="' + r1(g.mtrack[1]) + '" y2="' + r1(g.mtrack[1]) + '"/>');
      [100, 500, 1000, 1500, 2000].forEach(function(v){ var x = g.mtrack[0] + (g.mtrack[2] - g.mtrack[0]) * (v - 100) / 1900; out.push('<line class="ecv-mtick" x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(g.mtrack[1] + 6) + '" y2="' + r1(g.mtrack[1] + 11) + '"/>' + T_(x, g.mtrack[1] + (g.phone ? 26 : 12) + f.small, grp(v), 'ecv-tk', 'middle', f.small)); });   // on a phone, below the knob (review should fix 14)
      // six cells: the plant at the foot, its bags stacked above
      var cols = g.phone ? 3 : 6, rows = g.phone ? 2 : 1, cw = (W - 16) / cols, ch = (H - top - 8) / rows;
      g.cells = ORD6.map(function(id, i){ var c = i % cols, r = Math.floor(i / cols), x0 = 8 + c * cw, y0 = top + r * ch; return { id: id, x0: x0, y0: y0, w: cw, h: ch, gy: y0 + ch - (g.phone ? 34 : 40) }; });
      var nameH = f.lab + f.pill + 22;
      var pw = cw - (g.phone ? 14 : 30), ph = g.cells[0].gy - g.cells[0].y0 - nameH - (g.phone ? 44 : 84);
      var maxBags = Math.ceil(massOf('coal', 2000) / BAG);
      var b = Math.floor(Math.sqrt(pw * ph / (maxBags * 1.15)));
      b = clamp(b, 8, g.phone ? 14 : 34);
      while(b > 8 && Math.floor(pw / b) * Math.floor(ph / b) < maxBags) b--;
      g.bag = b; g.bagCols = Math.floor(pw / b);
      g.cells.forEach(function(c){
        out.push('<rect class="ecv-ground" x="' + r1(c.x0) + '" y="' + r1(c.gy) + '" width="' + r1(c.w) + '" height="' + r1(c.y0 + c.h - c.gy) + '" rx="6"/>');
        out.push(plantArt(c.id, c.x0 + c.w / 2, c.gy, g.phone ? 13 : clamp(c.w * 0.13, 18, 30)));
        out.push(T_(c.x0 + c.w / 2, c.y0 + c.h - 8, SRC_NAME[c.id], 'ecv-celln', 'middle', f.lab));
      });
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      EL.piles = ORD6.map(function(){ var e = mk('g', 'ecv-pile'); gMid.appendChild(e); return e; });
      EL.bagN = ORD6.map(function(){ return 0; }); EL.bagFrac = ORD6.map(function(){ return -1; });
      EL.lab = mk('g'); gTop.appendChild(EL.lab);
      meter.place(g.mtrack);
    }
    function bagEl(x, y, b){
      var gg = mk('g', 'ecv-bag'); gg.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ')');
      gg.innerHTML = '<path class="ecv-sack" d="M' + r1(b * 0.12) + ' ' + r1(b * 0.92) + ' Q0 ' + r1(b * 0.5) + ' ' + r1(b * 0.22) + ' ' + r1(b * 0.22) + ' H' + r1(b * 0.78) + ' Q' + r1(b) + ' ' + r1(b * 0.5) + ' ' + r1(b * 0.88) + ' ' + r1(b * 0.92) + ' Z"/><path class="ecv-tie" d="M' + r1(b * 0.36) + ' ' + r1(b * 0.2) + ' L' + r1(b * 0.5) + ' ' + r1(b * 0.06) + ' L' + r1(b * 0.64) + ' ' + r1(b * 0.2) + '"/>';
      return gg;
    }
    function paintCo2(){
      var g = G, f = g.f, b = g.bag, lab = [];
      g.drawnKg = {};
      g.cells.forEach(function(c, i){
        var m = massOf(c.id, st.kwh), full = Math.floor(m / BAG + 1e-9), frac = m / BAG - full, pile = EL.piles[i];
        var cols = g.bagCols, px0 = c.x0 + (c.w - cols * b) / 2, base = c.gy - (g.phone ? 42 : 76);
        var place = function(k){ return [px0 + (k % cols) * b, base - (Math.floor(k / cols) + 1) * b]; };
        // full bags: add or remove only what changed (one element per bag)
        var have = EL.bagN[i];
        while(have < full){ var at = place(have), e = bagEl(at[0], at[1], b); if(!K.reduced()) e.classList.add('is-new'); e.setAttribute('data-k', have); pile.appendChild(e); have++; }
        while(have > full){ var lastB = pile.querySelector('.ecv-bag[data-k="' + (have - 1) + '"]:not(.is-gone)'); if(lastB){ if(K.reduced()) pile.removeChild(lastB); else { lastB.classList.add('is-gone'); (function(e){ setTimeout(function(){ if(e.parentNode) e.parentNode.removeChild(e); }, 240); })(lastB); } } have--; }
        EL.bagN[i] = full;
        // the last, part-full bag: an outline with its fill to the share
        var pb = pile.querySelector('.ecv-part');
        if(frac > 0.004){
          var at2 = place(full);
          if(!pb){ pb = mk('g', 'ecv-part'); pile.appendChild(pb); }
          pb.setAttribute('transform', 'translate(' + r1(at2[0]) + ' ' + r1(at2[1]) + ')');
          var fh = Math.max(1.5, b * 0.7 * frac);
          pb.innerHTML = '<path class="ecv-sack is-empty" d="M' + r1(b * 0.12) + ' ' + r1(b * 0.92) + ' Q0 ' + r1(b * 0.5) + ' ' + r1(b * 0.22) + ' ' + r1(b * 0.22) + ' H' + r1(b * 0.78) + ' Q' + r1(b) + ' ' + r1(b * 0.5) + ' ' + r1(b * 0.88) + ' ' + r1(b * 0.92) + ' Z"/><rect class="ecv-sackfill" x="' + r1(b * 0.14) + '" y="' + r1(b * 0.92 - fh) + '" width="' + r1(b * 0.72) + '" height="' + r1(fh) + '" rx="1.5"/>';
        } else if(pb) pile.removeChild(pb);
        var drawn = (full + (frac > 0.004 ? frac : 0)) * BAG;
        g.drawnKg[c.id] = drawn;
        var count = full + (frac > 0.004 ? 1 : 0), topY = count ? base - (Math.floor((count - 1) / cols) + 1) * b : base;
        var ly = topY - 8;
        lab.push(pill(c.x0 + c.w / 2, ly - f.pill * 0.5, kgTxt(drawn) + ' kg', 'ecv-kg is-' + c.id, f.pill));
      });
      EL.lab.innerHTML = lab.join('');
      var k = g.drawnKg;
      var lo = Math.min(k.wind, k.nuclear, k.hydro, k.solar) / k.coal * 100, hi = Math.max(k.wind, k.nuclear, k.hydro, k.solar) / k.coal * 100;
      if(st.take) cause.take('Natural gas puts out about ' + Math.round(k.gas / k.coal * 100) + '% of coal’s CO₂ at the plant: less than half, but not zero. Wind, nuclear, hydro and solar put out ' + Math.round(lo) + '% to ' + Math.round(hi) + '% of coal’s plant figure even over their whole life cycle.');
      else cause.set([{ t: grp(st.kwh) + ' kWh at home', role: 'in' }, { t: grp(st.kwh / E.LOSS) + ' kWh made', role: 'e' }, { t: 'coal ' + kgTxt(k.coal) + ' kg, gas ' + kgTxt(k.gas) + ' kg CO₂ at the plant; wind ' + kgTxt(k.wind) + ' kg life cycle', role: 'coal' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; EL = {}; defsOnce(); if(st.tab === 'flow') drawFlowStatic(); else drawCo2Static(); }
      knob.hide(st.tab !== 'flow'); lampTap.el.hidden = st.tab !== 'flow'; srcTaps.forEach(function(t){ t.el.hidden = st.tab !== 'flow'; });
      meter.hide(st.tab !== 'co2');
      if(st.tab === 'flow'){ paintFlow(); knob.place(); } else paintCo2();
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      stopAnim();
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'flow' ? [
        { id: 'drag', text: 'Drag the energy along the track: at each step the gold packet shrinks to what that step passes on, and the rest rises off as heat.', target: function(){ return knob.knob || knob.el; } },
        { id: 'src', text: 'Tap a source on this board to follow its energy instead: wind, sun and water lose much less on the way.', target: function(){ return srcTaps[4].el; } },
        { id: 'lamp', text: 'Tap the lamp to swap the incandescent bulb for an LED: more of what reaches it becomes light.', target: function(){ return lampTap.el; } }]
        : [{ id: 'meter', text: 'Drag the meter: each source’s CO₂ for that much electricity stacks up in bags of 25 kg over its plant.', target: function(){ return knobEl(meter); } }];
      tour = K.tour({ key: 'apenv-ech-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var rows = E.ORDER.map(function(id){ var S = E.SOURCES[id], c = E.chain(id, 100); return [esc(S.name), T.F(c.plant, 1) + '%', T.F(c.total, 1) + '%', S.co2 ? T.F(S.co2, 2) + ' lb' : 'none', (function(b){ return T.F(Math.round(b.g), 0) + ' g' + (b.basis === 'plant' ? ' (at the plant)' : ' (life cycle)'); })(E.co2Bag(id)), S.cf + '%', S.dispatch ? 'Yes' : 'No (intermittent)']; });
      var steps = [];
      Object.keys(WHY).forEach(function(k){ steps.push('<li><b>' + esc(WHYN[k]) + '.</b> ' + esc(WHY[k]) + '</li>'); });
      ref.innerHTML = '<p class="ecv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Each step keeps only part</h3>' +
        '<p>Efficiency is the share of the energy a step is given that it passes on. In a chain they <b>multiply</b>: 0.88 × 0.37 × 0.98 × 0.95 = 0.30, so 30 of every 100 units of coal energy reach your outlet. The rest is not destroyed (the first law): it leaves as heat too spread out to use (the second law). A wind turbine’s rotor leaves part of the wind blowing past it instead; no turbine can catch more than 59% (the Betz limit).</p>' +
        '<ul class="ecv-ul">' + steps.join('') + '</ul>' +
        '<p>The lamp: an incandescent bulb turns about 5% of its electricity into light (about 90% or more becomes heat; DOE). An LED gives the same light from about 9 W instead of 60 W, so about 33% here.</p>' +
        '<h3 class="ls-title-l">The six sources</h3>' +
        T.dataTable(['Source', 'Plant efficiency', 'To your outlet', 'CO₂ at the plant per kWh', 'CO₂ in the bags per kWh', 'Capacity factor', 'Can follow demand'], rows, 'Efficiency, CO₂, capacity factor and dispatch by source') +
        '<p><b>Capacity factor</b> is the share of the year a plant’s full output is actually made (EIA, recent U.S. averages). <b>Following demand</b>: coal, gas, nuclear and hydro can be run when needed (dispatchable); wind and solar make power only when the wind blows or the sun shines, so a grid built on them needs storage or backup.</p>' +
        '<h3 class="ls-title-l">CO₂ by source</h3>' +
        '<p>The bags hold the CO₂ for the electricity made to deliver what the home used: about 5% is lost in the power lines, so 900 kWh at home takes 947 kWh made. One bag holds 25 kg. <b>Coal and natural gas are counted at the plant</b> (what the U.S. fleet’s smokestacks put out: ' + T.F(E.SOURCES.coal.co2, 2) + ' lb = ' + grp(E.co2Bag('coal').g) + ' g of CO₂ per kWh for coal, ' + T.F(E.SOURCES.gas.co2, 2) + ' lb = ' + grp(E.co2Bag('gas').g) + ' g for gas; EIA). Mining the coal, drilling for the gas and leaks along the pipes would add more, so their whole life cycle is higher still. <b>Wind, nuclear, hydro and solar are counted over their whole life cycle</b> (mining, building, fuel and decommissioning included; IPCC AR5 medians), since they put out none at the plant. Even so, they stay at a few percent of coal. Natural gas is <b>lower carbon, not zero carbon</b>: less than half of coal’s CO₂ per kWh.</p>' +
        '<p>Sources: EIA Electric Power Annual 2024, table 8.1 (heat rates: coal 10,777, natural gas 7,754, nuclear 10,443 BTU per kWh; 1 kWh = 3,412 BTU); EIA, CO₂ per kWh at the plant (2023); EIA, about 5% lost in transmission and distribution; IPCC AR5 WGIII Annex III (life cycle of wind, nuclear, hydro and solar); DOE (lighting).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });

    function studio(pane, s){
      LS = s;
      K.on(s);
      s.add('stage', stage, { mode: 'explore' });
      s.add('details', ref, { mode: 'explore' });
      stage.setAttribute('data-ls-only', 'explore'); ref.setAttribute('data-ls-only', 'explore');
      var ab = pane.querySelector('details.tool-about, .tool-about'); if(ab) s.add('about', ab, { mode: 'explore' });
      s.mode(s.mode());
      layoutNow(true); refHtml();
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      window.addEventListener('resize', function(){ setTimeout(function(){ layoutNow(); }, 60); });
      if(s.mode() === 'explore') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__ecv = { G: function(){ return G; }, S: function(){ return st; }, ST: function(){ return ST; }, busy: function(){ return !!raf; }, shown: function(){ return shownP; }, mass: massOf,
      set: function(o){ stopAnim(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.src && o.src !== st.src) setSrc(o.src);
        if(o.lamp && o.lamp !== st.lamp){ st.lamp = o.lamp; ST = stations(); drawnTab = ''; }
        if(o.v != null){ st.v = o.v; knob.value(o.v); shownP = passed(); }
        if(o.kwh != null){ st.kwh = o.kwh; meter.value(o.kwh); }
        st.take = !!o.take; paint(); },
      drag: function(v){ st.v = v; knob.value(v); go(); } };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { stopAnim(); stopTour(); hideCue(false); }
      }
    };
  }
  var WHYN = { boil: 'Boiler', burn: 'Combustion', core: 'Reactor', turb: 'Turbine', gen: 'Generator', grid: 'Power lines', pen: 'Penstock', rotor: 'Rotor blades', gear: 'Gearbox', cell: 'Solar cells', inv: 'Inverter' };

  /* ================================================== test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'energy-chain', noun: 'drill',
      generate: function(r, ctx, type){ return E.generate(r, ctx, type); },
      types: [{ value: 'chain', label: 'Efficiency of a chain' }, { value: 'fuel', label: 'Fuel needed, kWh to BTU' }, { value: 'heatrate', label: 'Heat rate to efficiency' }, { value: 'co2', label: 'Carbon dioxide from kWh' }, { value: 'power', label: 'Watts, hours and cost' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { chain: 'How much reaches the home?', fuel: 'How much fuel?', co2: 'How much carbon dioxide?', power: 'Watts to kilowatt-hours', heatrate: 'From heat rate to efficiency' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        api.fig = el; api.st = {}; figure(el, p, api.st);
        // a list of stages reads as one run-on line in the side caption: make it one sentence
        var ul = api.area.querySelector('.bt-context ul.ech-list');
        if(ul){ var items = Array.prototype.map.call(ul.querySelectorAll('li'), function(li){ return li.textContent.replace(': ', ' '); }); var para = document.createElement('p'); para.textContent = 'The steps, in order: ' + items.join('; ') + '.'; ul.parentNode.replaceChild(para, ul); }
      },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); },
      refit: function(api){ figure(api.fig, api.problem, api.st); }
    });
  }
  function figure(el, p, st){
    var g = p.figure, phone = (window.innerWidth || 1280) <= 640, W = phone ? 360 : g && g.kind === 'chain' ? 640 : 480, H = T.figSize(W, 300, { max: g && g.kind === 'chain' ? 0.62 : 0.5 })[1], svg = '';
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'chain'){
      // the problem's own efficiencies as a band; values appear once found
      var e = 100, L = 16, R = W - 16, n = g.effs.length, cw = (R - L) / (n + 1), bm = phone ? 64 : Math.min(130, 80 + (H - 300) * 0.3), mid = Math.max(120, H * 0.36), o = [];
      var names = E.SOURCES[g.source].stages.map(function(s){ return s.name; }).concat(['Power lines']);
      for(var i = 0; i < n; i++){
        var x0 = L + cw * i, x1 = x0 + cw, e1 = e * g.effs[i], h0 = bm * e / 100, h1 = bm * e1 / 100;
        o.push('<path class="ech-band" d="M' + n2(x0) + ' ' + n2(mid - h0 / 2) + 'L' + n2(x1) + ' ' + n2(mid - h0 / 2) + 'L' + n2(x1) + ' ' + n2(mid - h0 / 2 + h1) + 'L' + n2(x0) + ' ' + n2(mid - h0 / 2 + h1) + 'Z"/>');
        o.push('<path class="ech-waste" d="M' + n2(x1) + ' ' + n2(mid - h0 / 2 + h1) + 'L' + n2(x1) + ' ' + n2(mid + h0 / 2) + 'L' + n2(x1 - 4) + ' ' + n2(Math.min(H - 40, mid + bm / 2 + 110)) + 'L' + n2(x1 - 4 - (h0 - h1) * 0.6) + ' ' + n2(Math.min(H - 40, mid + bm / 2 + 110)) + 'Z" opacity=".75"/>');
        o.push(txt(x0 + cw / 2, mid - bm / 2 - 30, esc(phone ? names[i].split(' ').slice(-1)[0] : SHORT[names[i]] || names[i]), 'ech-t ech-name', 'middle'));
        o.push(txt(x0 + cw / 2, mid - bm / 2 - 12, Math.round(g.effs[i] * 1000) / 10 + '%', 'ech-t ech-eff', 'middle'));
        e = e1;
      }
      o.push(txt(R - 4, mid + 4, st.total ? f1(e) + '%' : '?', 'ech-t ech-ev', 'end'));
      svg = '<svg class="ech-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('A band of energy narrowing through ' + n + ' steps: ' + g.effs.map(function(x, k){ return names[k] + ' ' + Math.round(x * 1000) / 10 + '%'; }).join(', ') + (st.total ? '; ' + f1(e) + '% is left.' : '.')) + '">' + o.join('') + '</svg>';
    } else if(g.kind === 'need' || g.kind === 'heat'){
      var eff = g.kind === 'heat' ? (st.eff ? E.heatRateEff(g.hr) : null) : g.eff, Wd = W, o2 = [], bx = 30, bw = Wd - 60, by = 60, bh = 54;
      o2.push(txt(bx, 40, g.kind === 'heat' ? 'Fuel energy in: ' + big(g.hr) + ' BTU for each kWh' : 'Fuel energy in', 'ech-t ech-b'));
      o2.push('<rect class="ech-waste" x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="8"/>');
      if(eff != null) o2.push('<rect class="ech-band" x="' + bx + '" y="' + by + '" width="' + n2(bw * eff / 100) + '" height="' + bh + '" rx="8"/>' + txt(bx + bw * eff / 200, by + bh / 2 + 5, 'Electricity ' + f0(eff) + '%', 'ech-t ech-b ech-on-band', 'middle') + txt(bx + bw * (1 + eff / 100) / 2, by + bh / 2 + 5, 'Waste heat ' + f0(100 - eff) + '%', 'ech-t ech-b ech-on-heat', 'middle'));
      else o2.push(txt(bx + bw / 2, by + bh / 2 + 5, 'Electricity ? %   Waste heat ? %', 'ech-t ech-b ech-on-heat', 'middle'));
      if(g.kind === 'need') o2.push(txt(bx, by + bh + 30, 'Electricity out: ' + big(g.kwh) + ' kWh' + (st.fuel ? '; fuel in: ' + big(f0(g.kwh / (g.eff / 100))) + ' kWh' : ''), 'ech-t'));
      o2.push((ICON[E.SOURCES[g.source].icon])(Wd - 40, 30, 0.7));
      svg = '<svg class="ech-svg" viewBox="0 0 ' + Wd + ' 190" role="img" aria-label="' + esc('A bar for the fuel energy, split into electricity and waste heat' + (eff != null ? ': ' + f0(eff) + '% electricity.' : '.')) + '">' + o2.join('') + '</svg>';
    } else if(g.kind === 'co2' || g.kind === 'power'){
      var o3 = [], items = g.kind === 'co2' ? ['coal', 'gas', 'nuclear', 'wind'].map(function(id){ return [id, E.SOURCES[id].co2]; }) : null;
      if(items){
        o3.push(txt(20, 26, 'CO₂ at the plant, lb per kWh (EIA, 2023)', 'ech-t ech-b'));
        items.forEach(function(it, k){ var y = 50 + k * 36, w = (W - 190) * it[1] / 2.5; o3.push((ICON[E.SOURCES[it[0]].icon])(32, y + 10, 0.5)); o3.push(txt(56, y + 15, esc(E.SOURCES[it[0]].name), 'ech-t')); o3.push('<rect class="ech-bar ech-bar-' + (it[1] ? 'fossil' : 'clean') + (it[0] === g.source ? ' is-sel' : '') + '" x="150" y="' + y + '" width="' + n2(Math.max(2, w)) + '" height="20" rx="4"/>'); o3.push(txt(156 + Math.max(2, w), y + 15, it[1] ? T.F(it[1], 2) : '0 at the plant', 'ech-t ech-ev')); });
        svg = '<svg class="ech-svg" viewBox="0 0 ' + W + ' 200" role="img" aria-label="CO2 per kWh: coal ' + T.F(E.SOURCES.coal.co2, 2) + ' lb, natural gas ' + T.F(E.SOURCES.gas.co2, 2) + ' lb, nuclear and wind 0 at the plant.">' + o3.join('') + '</svg>';
      } else {
        // a meter: power (the rate) times hours
        o3.push(txt(20, 28, big(g.w) + ' W for ' + g.h + ' h a day, ' + g.days + ' days', 'ech-t ech-b'));
        var cols = Math.min(g.days, 30), cw2 = (W - 40) / cols;
        for(var d = 0; d < cols; d++){ var hh = 120 * g.h / 24; o3.push('<rect class="ech-day" x="' + n2(20 + d * cw2 + 1) + '" y="50" width="' + n2(cw2 - 2) + '" height="120" rx="2"/><rect class="ech-band" x="' + n2(20 + d * cw2 + 1) + '" y="' + n2(170 - hh) + '" width="' + n2(cw2 - 2) + '" height="' + n2(hh) + '" rx="2"/>'); }
        o3.push(txt(20, 192, (g.days > 30 ? 'First 30 of ' + g.days + ' days; ' : '') + 'shaded: hours on each day', 'ech-t ech-s ech-muted'));
        svg = '<svg class="ech-svg" viewBox="0 0 ' + W + ' 200" role="img" aria-label="' + esc('Each day as a column of 24 hours, ' + g.h + ' of them shaded: the device is on.') + '">' + o3.join('') + '</svg>';
      }
    }
    el.innerHTML = '<figure class="cd-fig ech-qfig">' + svg + '</figure>';
  }
})();
