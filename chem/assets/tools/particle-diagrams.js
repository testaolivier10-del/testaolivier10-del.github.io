/* Particle diagrams, tools v2 (docs/tools-v2-chem-particle-diagrams-brief.md; the standard: docs/tools-v2-standard.md).
   On the shared kit (assets/course/tool-kit2.js) through the course adapter ApChemTools.studioKit2 (chem-tools.js).

   THE ONE IDEA: particles rearrange but are never lost: a reaction regroups the same atoms, an ionic solid splits into
   its ions in the formula's ratio, a strong acid gives every proton to water while a weak acid keeps most.
   EXPLORE, three tabs, one idea each. "React": two sealed boxes, Before and After, with a tray of reactant molecules;
   drag (or tap) a molecule into Before, tap one there to take it out; the atoms fly across into the After box and
   regroup into products, the reactant left over stays whole and is named; atom tallies under each box are read from
   the drawn atoms. "Dissolve": drag (or tap) a crystal into a beaker of water; its ions come away one by one, each
   wrapped by water molecules turned the right way (oxygen to a cation, hydrogens to an anion), in the formula's ratio.
   "Acids": tap a bottle (HCl, HF, acetic acid, 0.10 M) and ten molecules go into the water; each that ionizes hands its
   H⁺ to the water molecule beside it (all ten for HCl, one for HF and, by the AP convention Test yourself also uses, one for acetic acid, whose real
   share is about 1 in 75: the cause line says the drawing exaggerates).
   Every count and word is read from what is drawn; result words wait for the picture. Reduced motion: cross fades.
   TEST YOURSELF: "Build the after box" (the old Build it, same grading) and "Pick the picture" (the drill: ions in water,
   salts in water, limiting reactant, equilibrium counts, acid strength; ids "particle-diagrams:<context>:<step>",
   ?seed= and #quiz open it). */
(function(){
  'use strict';
  var SLUG = 'particle-diagrams';
  var T = window.ApChemTools;
  if(!T) return;
  var TITLE = { hydration: 'Ions in water', dissolve: 'Salts in water', acid: 'Strong and weak acids', limiting: 'Limiting reactant', equilibrium: 'Equilibrium particle counts' };
  var NAMES = { A: 'A', B: 'B', A2: 'A₂', B2: 'B₂', AB: 'AB', H2: 'H₂', O2: 'O₂', N2: 'N₂', Cl2: 'Cl₂', CO: 'CO', H2O: 'H₂O', NH3: 'NH₃', CO2: 'CO₂', HCl: 'HCl' };
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rot(dx, dy, a){ var c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; }
  var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  function subF(f){ return String(f).replace(/\d/g, function(d){ return SUB[d]; }); }

  /* ---------------------------------------------------- molecules, atom by atom (our own drawings) */
  var AR = { H: 5.5, C: 8.5, O: 8, N: 8.5, F: 8, Cl: 10 };
  function at(el, dx, dy, z){ return { el: el, dx: dx, dy: dy, r: AR[el], z: z || 0 }; }
  var MOL = {
    H2: [at('H', -5, 0), at('H', 5, 0)], O2: [at('O', -7, 0), at('O', 7, 0)], N2: [at('N', -7.5, 0), at('N', 7.5, 0)], Cl2: [at('Cl', -9, 0), at('Cl', 9, 0)],
    CO: [at('C', -7.5, 0), at('O', 7.5, 0)], CO2: [at('O', -15, 0), at('C', 0, 0, 1), at('O', 15, 0)],
    H2O: [at('O', 0, 0), at('H', -9, 8), at('H', 9, 8)], NH3: [at('H', 0, -12, -1), at('N', 0, 0), at('H', -11, 5), at('H', 11, 5)],
    HCl: [at('Cl', 4, 0), at('H', -9, 0)], 'Cl-': [at('Cl', 0, 0)], HF: [at('F', 3, 0), at('H', -9, 0)], 'F-': [at('F', 0, 0)],
    'H3O+': [at('O', 0, 0), at('H', -9, 8), at('H', 9, 8), at('H', 0, -11, 2)],
    'CH3COO-': [at('H', -12, -10.5, -1), at('C', -12, 0), at('H', -21, -5), at('H', -20, 8), at('O', 9, -11), at('O', 10, 10), at('C', 2, 0, 1)],
    CH3COOH: [at('H', -12, -10.5, -1), at('C', -12, 0), at('H', -21, -5), at('H', -20, 8), at('O', 9, -11), at('O', 10, 10), at('C', 2, 0, 1), at('H', 18, 16, 2)]
  };
  var CHG = { 'Cl-': -1, 'F-': -1, 'H3O+': 1, 'CH3COO-': -1 };
  var MNAME = { H2: 'H₂', O2: 'O₂', N2: 'N₂', Cl2: 'Cl₂', CO: 'CO', CO2: 'CO₂', H2O: 'H₂O', NH3: 'NH₃', HCl: 'HCl', 'Cl-': 'Cl⁻', HF: 'HF', 'F-': 'F⁻', 'H3O+': 'H₃O⁺', 'CH3COO-': 'CH₃COO⁻', CH3COOH: 'CH₃COOH' };
  // the acid, its anion and which atom is the acidic H
  var ACID = { HCl: { m: 'HCl', a: 'Cl-' }, HF: { m: 'HF', a: 'F-' }, 'CH₃COOH': { m: 'CH3COOH', a: 'CH3COO-' } };
  function ext(key){ return Math.max.apply(null, MOL[key].map(function(a){ return Math.hypot(a.dx, a.dy) + a.r; })); }
  function atomsSvg(list, s, extra){
    return list.slice().sort(function(p, q){ return (p.z || 0) - (q.z || 0); }).map(function(a){ return '<circle class="pd2-at is-' + a.el + (extra || '') + '" cx="' + (a.x * s).toFixed(1) + '" cy="' + (a.y * s).toFixed(1) + '" r="' + (a.r * s).toFixed(1) + '"/>'; }).join('');
  }
  function placed(key, ang){ return MOL[key].map(function(a){ var p = rot(a.dx, a.dy, ang || 0); return { el: a.el, x: p[0], y: p[1], r: a.r, z: a.z }; }); }
  function chargeSvg(key, s){
    var c = CHG[key]; if(!c) return '';
    var R = ext(key) * s, qx = R * 0.72, qy = -R * 0.72, qr = Math.max(4, 5 * s);
    return '<g class="pd2-q ' + (c > 0 ? 'is-pos' : 'is-neg') + '"><circle cx="' + qx.toFixed(1) + '" cy="' + qy.toFixed(1) + '" r="' + qr.toFixed(1) + '"/><path d="M' + (qx - qr * 0.55).toFixed(1) + ' ' + qy.toFixed(1) + 'h' + (qr * 1.1).toFixed(1) + (c > 0 ? 'M' + qx.toFixed(1) + ' ' + (qy - qr * 0.55).toFixed(1) + 'v' + (qr * 1.1).toFixed(1) : '') + '"/></g>';
  }
  function molSvg(key, s, ang, cls){ return '<g class="' + (cls || 'pd2-mol') + '">' + atomsSvg(placed(key, ang), s) + chargeSvg(key, s) + '</g>'; }
  function atomsOf(counts){ var n = {}; Object.keys(counts).forEach(function(k){ MOL[k].forEach(function(a){ n[a.el] = (n[a.el] || 0) + counts[k]; }); }); return n; }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  function boot(){
    var K = window.LevlKit2, M = window.ApChemMath;
    T.mount(SLUG, function(app, data, ctx){
      var EX = data.explore, CT = {};
      data.contexts.forEach(function(c){ CT[c.id] = c; });
      var RX = CT['limiting-reactant'].reactions.map(function(r, i){ var re = r.species.filter(function(x){ return x.nu < 0; }), pr = r.species.filter(function(x){ return x.nu > 0; }); return { i: i, eq: r.equation, re: re, pr: pr, label: re.map(function(x){ return (-x.nu > 1 ? -x.nu + ' ' : '') + MNAME[x.k]; }).join(' + ') }; });
      var SALTS = EX.salts.map(function(x){ var s = CT['salts-in-water'].salts.filter(function(y){ return y.formula === x.formula; })[0]; return Object.assign({}, s, { units: x.units }); });
      var ACIDS = EX.acids.map(function(x){ var a = CT['acid-strength'].acids.filter(function(y){ return y.formula === x.formula; })[0]; var pct = a.strong ? 100 : M.weakAcid(EX.acidC, a.Ka).percent; return Object.assign({}, a, ACID[x.formula], { short: x.short, pct: pct, n: a.strong ? EX.acidN : M.particles.weakPairs(pct, EX.acidN), over: !a.strong && Math.round(EX.acidN * pct / 100) === 0 }); });   // the AP convention, as Test yourself: at least one pair
      var S = { tab: 'react', rx: 0, before: {}, salt: 0, dissolved: false, acid: null, mode: 'explore' };
      function R(){ return RX[S.rx]; }
      R().re.forEach(function(x){ S.before[x.k] = 0; });

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'pd2';
      var top = document.createElement('div'); top.className = 'pd2-top';
      var tabs = K.tabs({ label: 'Particles', value: 'react', items: [{ value: 'react', label: 'React' }, { value: 'dissolve', label: 'Dissolve' }, { value: 'acids', label: 'Acids' }], onChange: function(v){ hideCue(true); setTab(v); } });
      top.appendChild(tabs.el);
      var pickBox = document.createElement('label'); pickBox.className = 'pd2-pick';
      pickBox.innerHTML = '<span class="pd2-pick-l"></span><select class="pd2-pick-s"></select>';
      var pickSel = pickBox.querySelector('select'), pickL = pickBox.querySelector('.pd2-pick-l');
      pickSel.addEventListener('change', function(){ hideCue(true); if(S.tab === 'react') setReaction(+pickSel.value); else if(S.tab === 'dissolve') setSalt(+pickSel.value); });
      top.appendChild(pickBox);
      stage.appendChild(top);
      var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sceneBox = document.createElement('div'); sceneBox.className = 'pd2-scene'; sceneBox.id = T.nid('pd2');
      sceneBox.innerHTML = '<svg class="pd2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg>';
      stage.appendChild(sceneBox);
      var svg = sceneBox.querySelector('svg'), layer = K.layer(sceneBox);
      var lines = document.createElement('div'); lines.className = 'pd2-lines';
      var cause = K.cause({ label: 'Why' });
      var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn pd2-again'; again.hidden = true;
      again.addEventListener('click', function(){ hideCue(true); startOver(); });
      lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);

      /* ---------------------------------------------------- geometry */
      var G = null, lastW = 0;
      var MC = document.createElement('canvas').getContext('2d');
      var FAM = null;
      function measure(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
      function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 120 : 60; if(phone) return Math.max(500, window.innerHeight - lh - 18); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 460, 760); }
      function geo(W){
        var g = { W: W, phone: W <= 640, wide: W >= 860 }, H = availH(g.phone);
        g.f = g.phone ? { lab: 12.5, big: 14, tally: 12.5 } : { lab: 13.5, big: 15, tally: 13.5 };
        g.H = H;
        g.benchY = H - (g.phone ? 26 : 40);
        // React: two boxes side by side, an arrow between, the tray under the Before box (wide) or under both (narrow)
        var pad = g.phone ? 10 : 22, gapA = g.phone ? 30 : 64, trayH = g.phone ? 74 : 86, tallyH = g.f.tally + 14;
        // a box is a 4 x 3 grid of places, or 3 x 4 when the boxes are narrow (a phone): taller boxes, larger molecules
        var GC = g.phone ? 3 : 4, GR = g.phone ? 4 : 3;
        g.bw = Math.floor((W - 2 * pad - gapA) / 2);
        g.bh = Math.floor(Math.min(g.bw * (g.phone ? 1.4 : 0.86), g.benchY - 24 - g.f.big - 10 - tallyH - trayH - 16));
        g.bh = Math.max(g.bh, 150);
        g.by = 18 + g.f.big + 8;
        if(g.phone && S.tab === 'react'){ var needR = g.by + g.bh + tallyH + trayH + 24 + (H - g.benchY); if(needR < H){ H = g.H = needR; g.benchY = H - 26; } }
        g.box = [{ x: pad, y: g.by, w: g.bw, h: g.bh }, { x: pad + g.bw + gapA, y: g.by, w: g.bw, h: g.bh }];
        g.tallyY = g.by + g.bh + g.f.tally + 8;
        g.trayY = g.tallyY + 12; g.trayH = trayH;
        var sw = (g.bw - 16) / GC, sh = (g.bh - 16) / GR;
        g.sw = sw; g.sh = sh;
        g.s = clamp(Math.min(sw, sh) * 0.42 / 20, 0.55, 2.1);
        g.slots = [];
        for(var r0 = 0; r0 < GR; r0++) for(var c0 = 0; c0 < GC; c0++){ var jx = (((c0 * 7 + r0 * 3) % 5) - 2) * 0.06, jy = (((c0 * 3 + r0 * 5) % 5) - 2) * 0.07; g.slots.push([8 + sw * (c0 + 0.5 + jx), 8 + sh * (r0 + 0.5 + jy)]); }
        // Dissolve and Acids: a beaker; the crystal on a watch glass (or the bottles) beside or above it
        var bkW = g.wide ? Math.min(W * 0.5, 620) : W - 2 * pad - (g.phone ? 0 : 0);
        var topRoom = g.wide ? 0 : (g.phone ? 136 : 146);
        g.bk = { w: bkW, h: Math.min(g.benchY - 30 - topRoom - (g.f.tally + 16), bkW * 0.78) };
        if(!g.wide && S.tab !== 'react'){
          // narrower: the scene ends where the beaker and the shelf above it need (no bare wall)
          var bh = Math.min(bkW * 0.8, g.benchY - 30 - topRoom - (g.f.tally + 16));
          var need = Math.round(topRoom + (g.f.tally + 16) + 24 + bh + (H - g.benchY));
          if(need < H){ H = g.H = need; g.benchY = H - (g.phone ? 26 : 40); }
          g.bk.h = bh;
        }
        // wide: the source (watch glass or the three bottles) and the beaker as one group, centred, so no half of the
        // stage is a bare wall (review fix 2026-12-19, rule 12)
        g.bot = g.wide ? { w: 104, gap: 30, h: 130 } : { w: g.phone ? 64 : 80, gap: g.phone ? 14 : 26, h: g.phone ? 88 : 100 };
        g.wgW = g.wide ? 230 : 130;
        if(g.wide){ var srcW = S.tab === 'acids' ? 3 * g.bot.w + 2 * g.bot.gap : g.wgW, gapS = 70; g.srcX = Math.max(pad, (W - (srcW + gapS + bkW)) / 2); g.bk.x = g.srcX + srcW + gapS; }
        else g.bk.x = (W - bkW) / 2;
        g.bk.y = g.benchY - g.bk.h;
        g.shelfY = g.wide ? g.benchY : g.bk.y - g.f.tally - 22;
        g.keyY = g.bk.y - 10;
        return g;
      }
      function boxSlot(b, i){ var bx = G.box[b], s = G.slots[i]; return [bx.x + s[0], bx.y + s[1]]; }

      /* ---------------------------------------------------- the still scene per tab */
      var L = {};
      function defs(){ return '<defs><linearGradient id="pd2g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pd2s-w0"/><stop offset="1" class="pd2s-w1"/></linearGradient><linearGradient id="pd2g-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pd2s-b0"/><stop offset="1" class="pd2s-b1"/></linearGradient><linearGradient id="pd2g-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="pd2s-g0"/><stop offset=".5" class="pd2s-g1"/><stop offset="1" class="pd2s-g0"/></linearGradient></defs>'; }
      function wallBench(){
        var g = G, h = ['<rect class="pd2-wall" x="0" y="0" width="' + g.W + '" height="' + g.benchY + '"/>', window.LevlFx.art.lab(g.W, g.benchY, { win: S.tab === 'react' ? null : 0.04, shelf: null })], tl = [];
        for(var y = 46; y < g.benchY; y += 46) tl.push('M0 ' + y + 'H' + g.W);
        for(var r0 = 0, yy = 0; yy < g.benchY; yy += 46, r0++) for(var x = (r0 % 2) * 46; x < g.W; x += 92) tl.push('M' + x + ' ' + yy + 'V' + Math.min(g.benchY, yy + 46));
        h.push('<path class="pd2-grout" d="' + tl.join('') + '"/><rect class="pd2-bench" x="0" y="' + g.benchY + '" width="' + g.W + '" height="' + (g.H - g.benchY) + '"/><path class="pd2-benchedge" d="M0 ' + (g.benchY + 0.75) + 'H' + g.W + '"/>');
        return h.join('');
      }
      function drawStatic(){
        var g = G, h = [defs(), wallBench()];
        if(S.tab === 'react'){
          g.box.forEach(function(b, i){
            h.push('<text class="pd2-boxt" x="' + (b.x + 4) + '" y="' + (b.y - 9) + '" font-size="' + g.f.big + '">' + (i ? 'After' : 'Before') + '</text>');
            h.push('<rect class="pd2-boxsh" x="' + (b.x + 4) + '" y="' + (b.y + 6) + '" width="' + b.w + '" height="' + b.h + '" rx="12"/><rect class="pd2-boxbody" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="12"/>');
          });
          var ax = g.box[0].x + g.bw + 6, ax1 = g.box[1].x - 6, ay = g.by + g.bh / 2;
          h.push('<path class="pd2-arrow" d="M' + ax + ' ' + ay + 'H' + (ax1 - 4) + '"/><path class="pd2-arrowh" d="M' + (ax1 - 10) + ' ' + (ay - 7) + 'L' + ax1 + ' ' + ay + 'L' + (ax1 - 10) + ' ' + (ay + 7) + 'Z"/>');
          h.push('<g class="pd2-before"></g><g class="pd2-after"></g><g class="pd2-fly"></g>');
          g.box.forEach(function(b){ h.push('<rect class="pd2-boxrim" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="12"/><path class="pd2-shine" d="M' + (b.x + 8) + ' ' + (b.y + 14) + 'V' + (b.y + b.h * 0.5) + '"/>'); });
          h.push('<g class="pd2-tally"></g><g class="pd2-tray"></g><g class="pd2-leftlab"></g>');
        } else {
          var bk = g.bk;
          if(S.tab === 'dissolve'){
            // the watch glass with the crystal
            var wx = g.wide ? g.srcX : 16, ww = g.wgW, wy = g.wide ? g.benchY - 10 : g.shelfY - 6;
            g.wg = { x: wx, y: wy, w: ww };
            if(!g.wide) h.push('<rect class="pd2-shelf" x="6" y="' + (g.shelfY) + '" width="' + (ww + 30) + '" height="8" rx="3"/>');
            h.push('<path class="pd2-watch" d="M' + wx + ' ' + (wy - 10) + 'Q' + (wx + ww / 2) + ' ' + (wy + 8) + ' ' + (wx + ww) + ' ' + (wy - 10) + '"/>');
          } else {
            g.bottles = ACIDS.map(function(a, i){ var bw2 = g.bot.w, gap = g.bot.gap, x0 = g.wide ? g.srcX : (g.W - (bw2 * 3 + gap * 2)) / 2; return { x: x0 + i * (bw2 + gap), w: bw2, y: g.wide ? g.benchY : g.shelfY, h: g.bot.h }; });
            if(!g.wide) h.push('<rect class="pd2-shelf" x="6" y="' + g.shelfY + '" width="' + (g.W - 12) + '" height="8" rx="3"/>');
          }
          h.push('<ellipse class="pd2-shadow" cx="' + (bk.x + bk.w / 2) + '" cy="' + (g.benchY - 1) + '" rx="' + (bk.w * 0.52) + '" ry="5"/>');
          h.push('<path class="pd2-beakbody" d="M' + bk.x + ' ' + bk.y + 'V' + (g.benchY - 10) + 'Q' + bk.x + ' ' + g.benchY + ' ' + (bk.x + 10) + ' ' + g.benchY + 'H' + (bk.x + bk.w - 10) + 'Q' + (bk.x + bk.w) + ' ' + g.benchY + ' ' + (bk.x + bk.w) + ' ' + (g.benchY - 10) + 'V' + bk.y + '"/>');
          h.push('<rect class="pd2-water" x="' + (bk.x + 3) + '" y="' + (bk.y + 16) + '" width="' + (bk.w - 6) + '" height="' + (g.benchY - bk.y - 19) + '" rx="6"/><path class="pd2-watertop" d="M' + (bk.x + 4) + ' ' + (bk.y + 16) + 'H' + (bk.x + bk.w - 4) + '"/>');
          h.push('<g class="pd2-free"></g><g class="pd2-parts"></g><g class="pd2-fly"></g><g class="pd2-src"></g>');
          h.push('<path class="pd2-beakrim" d="M' + (bk.x - 4) + ' ' + bk.y + 'H' + (bk.x + 2) + 'V' + (g.benchY - 10) + 'Q' + (bk.x + 2) + ' ' + (g.benchY - 2) + ' ' + (bk.x + 10) + ' ' + (g.benchY - 2) + 'H' + (bk.x + bk.w - 10) + 'Q' + (bk.x + bk.w - 2) + ' ' + (g.benchY - 2) + ' ' + (bk.x + bk.w - 2) + ' ' + (g.benchY - 10) + 'V' + bk.y + 'H' + (bk.x + bk.w + 4) + '"/>');
          h.push('<path class="pd2-shine" d="M' + (bk.x + 9) + ' ' + (bk.y + 24) + 'V' + (bk.y + bk.h * 0.55) + '"/>');
          h.push('<g class="pd2-key"></g>');
        }
        svg.innerHTML = h.join('');
        L = { before: svg.querySelector('.pd2-before'), after: svg.querySelector('.pd2-after'), fly: svg.querySelector('.pd2-fly'), tally: svg.querySelector('.pd2-tally'), tray: svg.querySelector('.pd2-tray'), leftlab: svg.querySelector('.pd2-leftlab'),
          free: svg.querySelector('.pd2-free'), parts: svg.querySelector('.pd2-parts'), src: svg.querySelector('.pd2-src'), key: svg.querySelector('.pd2-key') };
      }

      /* ====================================================== REACT */
      var taps = [], anim = { on: false, t0: 0, atoms: [], dur: 700 }, raf = 0;
      var shown = { after: null };   // the After box as drawn (counts), set when its atoms land
      function afterOf(before){
        var r = R(), ext0 = Math.min.apply(null, r.re.map(function(x){ return Math.floor((before[x.k] || 0) / -x.nu); }));
        var out = {}; r.re.forEach(function(x){ out[x.k] = (before[x.k] || 0) + x.nu * ext0; }); r.pr.forEach(function(x){ out[x.k] = x.nu * ext0; });
        return { counts: out, ext: ext0 };
      }
      function beforeList(){ var list = []; R().re.forEach(function(x){ for(var i = 0; i < (S.before[x.k] || 0); i++) list.push(x.k); }); return list; }
      function slotAng(i){ return ((i * 2.3) % 2) - 1; }
      function afterList(){ var a = afterOf(S.before), list = []; R().pr.forEach(function(x){ for(var i = 0; i < a.counts[x.k]; i++) list.push({ k: x.k, left: false }); }); R().re.forEach(function(x){ for(var i = 0; i < a.counts[x.k]; i++) list.push({ k: x.k, left: true }); }); return list; }
      function drawBefore(){
        var h = []; beforeList().forEach(function(k, i){ var p = boxSlot(0, i); h.push('<g class="pd2-m" data-k="' + k + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' + molSvg(k, G.s, slotAng(i)) + '</g>'); });
        L.before.innerHTML = h.join('');
      }
      function drawAfter(){
        var h = [], al = afterList();
        var ran = afterOf(S.before).ext > 0;
        al.forEach(function(m, i){ var p = boxSlot(1, i); h.push('<g class="pd2-m' + (m.left && ran ? ' is-left' : '') + '" data-k="' + m.k + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' + molSvg(m.k, G.s, slotAng(i + 5)) + '</g>'); });
        L.after.innerHTML = h.join('');
        shown.after = afterOf(S.before);
        paintLeftLabel(al);
      }
      function paintLeftLabel(al){
        var i = al.map(function(m){ return m.left; }).indexOf(true), h = '';
        if(i > -1 && afterOf(S.before).ext > 0){
          // on the After box's title row, at its right end: always clear of the molecules and the tallies
          var n = al.filter(function(m){ return m.left; }).length, k = al[i].k, t = n + ' ' + MNAME[k] + ' left over', b = G.box[1], w = measure(t, G.f.lab, 800) + 14;
          var x = b.x + b.w - w - 2, y = b.y - G.f.lab - 14;
          h = '<rect class="pd2-leftr" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (G.f.lab + 8) + '" rx="' + ((G.f.lab + 8) / 2) + '"/><text class="pd2-leftt" x="' + (x + 7).toFixed(1) + '" y="' + (y + G.f.lab * 0.95 + 1).toFixed(1) + '" font-size="' + G.f.lab + '">' + esc(t) + '</text>';
        }
        L.leftlab.innerHTML = h;
      }
      // the atom tallies under each box, read from the atoms drawn in it
      function drawnAtoms(which){
        var n = {}, root = which === 0 ? L.before : L.after;
        if(which === 1 && anim.on){ anim.atoms.forEach(function(a){ n[a.el] = (n[a.el] || 0) + 1; }); return n; }
        root.querySelectorAll('.pd2-at').forEach(function(c){ var el = c.getAttribute('class').match(/is-(\w+)/)[1]; n[el] = (n[el] || 0) + 1; });
        return n;
      }
      function paintTally(){
        var g = G, h = [];
        [0, 1].forEach(function(b){
          var n = drawnAtoms(b), els = Object.keys(atomsOf(R().re.reduce(function(o, x){ o[x.k] = 1; return o; }, {}))), t = els.map(function(e){ return e + ' ' + (n[e] || 0); }).join(' · ');
          h.push('<text class="pd2-tallyt" x="' + (g.box[b].x + 4) + '" y="' + g.tallyY + '" font-size="' + g.f.tally + '">' + (t ? 'Atoms: ' + t : '') + '</text>');
        });
        L.tally.innerHTML = h.join('');
      }
      // the tray: one dish per reactant under the boxes; tap or drag a molecule from it into Before
      function drawTray(){
        var g = G, r = R(), h = [], n = r.re.length, tw = g.wide ? g.bw : g.W - 20, x0 = g.wide ? g.box[0].x : 10, dw = Math.min(150, (tw - 12 * (n - 1)) / n);
        g.dishes = r.re.map(function(x, i){ return { k: x.k, x: x0 + i * (dw + 12), y: g.trayY, w: dw, h: g.trayH - 8 }; });
        g.dishes.forEach(function(d){
          h.push('<rect class="pd2-dish" x="' + d.x + '" y="' + d.y + '" width="' + d.w + '" height="' + d.h + '" rx="12"/>');
          [-1, 0, 1].forEach(function(j){ h.push('<g transform="translate(' + (d.x + d.w * 0.32 + j * 9).toFixed(1) + ' ' + (d.y + d.h / 2 + j * 3).toFixed(1) + ')">' + molSvg(d.k, G.s * 0.95, j * 0.4) + '</g>'); });
          h.push('<text class="pd2-dishl" x="' + (d.x + d.w * 0.62) + '" y="' + (d.y + d.h / 2 + g.f.big * 0.36).toFixed(1) + '" font-size="' + g.f.big + '">' + MNAME[d.k] + '</text>');
        });
        L.tray.innerHTML = h.join('');
      }
      function makeReactTaps(){
        clearTaps();
        G.dishes.forEach(function(d){
          var full = (S.before[d.k] || 0) >= EX.maxEach || beforeList().length >= EX.maxBefore;
          var t = K.tap(layer, { key: null, label: 'Add one ' + MNAME[d.k] + ' to the Before box', chip: false, box: [d.x, d.y, d.w, d.h], onClick: function(){ if(t.el._drag) return; addOne(d.k); } });
          t.el.classList.add('pd2-tap', 'pd2-dishtap'); t.el.disabled = full; t.el.setAttribute('data-k', d.k);
          t.el.addEventListener('pointerdown', function(e){ startDrag(e, t.el, d.k); });
          taps.push(t);
        });
        beforeList().forEach(function(k, i){
          var p = boxSlot(0, i), sw = G.sw, sh = G.sh;
          var t = K.tap(layer, { label: 'Take one ' + MNAME[k] + ' out of the Before box', chip: false, box: [p[0] - sw / 2 + 2, p[1] - sh / 2 + 2, sw - 4, sh - 4], onClick: function(){ removeOne(k); } });
          t.el.classList.add('pd2-tap', 'pd2-moltap'); taps.push(t);
        });
      }
      function clearTaps(){ taps.forEach(function(t){ t.el.remove(); }); taps = []; }
      function startDrag(e, btn, k){
        if(e.button > 0 || btn.disabled) return;
        var sx = e.clientX, sy = e.clientY, moved = false, ghost = null;
        function mv(ev){
          if(!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
          if(!moved){ moved = true; btn._drag = true; ghost = document.createElementNS(NS, 'svg'); ghost.setAttribute('class', 'pd2-ghost'); ghost.setAttribute('width', 70); ghost.setAttribute('height', 50); ghost.setAttribute('viewBox', '-35 -25 70 50'); ghost.innerHTML = molSvg(k, G.s * 1.1, 0); document.body.appendChild(ghost); }
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault();
        }
        function up(ev){
          window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
          if(ghost) ghost.remove();
          if(moved){ setTimeout(function(){ btn._drag = false; }, 0); if(ev.type !== 'pointercancel' && overBox(ev)) addOne(k); }
        }
        function overBox(ev){ var r0 = svg.getBoundingClientRect(), kx = r0.width / G.W, b = G.box[0], m = 24; return ev.clientX >= r0.left + b.x * kx - m && ev.clientX <= r0.left + (b.x + b.w) * kx + m && ev.clientY >= r0.top + b.y * kx - m && ev.clientY <= r0.top + (b.y + b.h) * kx + m; }
        window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      }
      function addOne(k){ if((S.before[k] || 0) >= EX.maxEach || beforeList().length >= EX.maxBefore) return; tourDid('add'); S.before[k] = (S.before[k] || 0) + 1; changed(); }
      function removeOne(k){ if(!S.before[k]) return; S.before[k]--; changed(); }
      // a change: the Before box redraws at once; the atoms fly from Before into After and regroup
      function changed(){
        drawBefore(); makeReactTaps(); again.hidden = !beforeList().length;
        var al = afterList(), src = [];
        L.before.querySelectorAll('.pd2-m').forEach(function(g0, i){ var p = boxSlot(0, i), k = g0.getAttribute('data-k'); placed(k, slotAng(i)).forEach(function(a){ src.push({ el: a.el, x: p[0] + a.x * G.s, y: p[1] + a.y * G.s, used: false }); }); });
        var dst = [];
        al.forEach(function(m, i){ var p = boxSlot(1, i); placed(m.k, slotAng(i + 5)).forEach(function(a){ dst.push({ el: a.el, x: p[0] + a.x * G.s, y: p[1] + a.y * G.s, r: a.r * G.s, z: a.z }); }); });
        dst.forEach(function(d){ var s0 = src.filter(function(q){ return !q.used && q.el === d.el; })[0]; if(s0){ s0.used = true; d.sx = s0.x; d.sy = s0.y; } else { d.sx = d.x; d.sy = d.y; } });
        L.after.innerHTML = ''; L.leftlab.innerHTML = '';
        if(K.reduced() || !dst.length){ anim.on = false; L.fly.innerHTML = ''; drawAfter(); sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap'); settle(); return; }
        anim = { on: true, t0: now(), atoms: dst, dur: 760 };
        L.fly.innerHTML = dst.map(function(d){ return '<circle class="pd2-at is-' + d.el + '" r="' + d.r.toFixed(1) + '" cx="' + d.sx.toFixed(1) + '" cy="' + d.sy.toFixed(1) + '"/>'; }).join('');
        anim.els = [].slice.call(L.fly.querySelectorAll('circle'));
        paintTally();
        kick();
      }
      function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
      function tick(){
        raf = 0;
        var more = false, tn = now();
        if(S.tab === 'react' && anim.on){
          var t = (tn - anim.t0) / anim.dur;
          anim.atoms.forEach(function(d, i){ var e = ease(clamp(t * 1.15 - (i % 8) * 0.02, 0, 1)), arc = Math.sin(Math.PI * e) * -18; var el = anim.els[i]; el.setAttribute('cx', lerp(d.sx, d.x, e).toFixed(1)); el.setAttribute('cy', (lerp(d.sy, d.y, e) + arc).toFixed(1)); });
          if(t >= 1){ anim.on = false; L.fly.innerHTML = ''; drawAfter(); settle(); } else more = true;
        }
        if(S.tab !== 'react' && W2.anims.length){ more = stepW2(tn) || more; }
        if(more) raf = requestAnimationFrame(tick);
      }
      function settle(){ paintTally(); paintCause(); svg.setAttribute('aria-label', describe()); }

      /* ====================================================== DISSOLVE and ACIDS (one beaker) */
      var W2 = { list: [], anims: [], free: [] };   // list: drawn particles { kind, key, x, y, el, state }
      function bkSlots(n){
        // n places spread over the water, as a grid that fits the beaker
        var bk = G.bk, x0 = bk.x + 14, x1 = bk.x + bk.w - 14, y0 = bk.y + 34, y1 = G.benchY - 14, cols = Math.ceil(Math.sqrt(n * (x1 - x0) / (y1 - y0))), rows = Math.ceil(n / cols), out = [];
        for(var i = 0; i < n; i++){ var c = i % cols, r = Math.floor(i / cols); out.push([x0 + (x1 - x0) * (c + 0.5) / cols + (r % 2 ? 6 : -6), y0 + (y1 - y0) * (r + 0.5) / rows]); }
        return { pts: out, cw: (x1 - x0) / cols, ch: (y1 - y0) / rows };
      }
      function ionR(pm){ return clamp(pm * 0.11, 13, 20) * (G && G.ik || 1); }
      var IONPM = { 'Na⁺': 102, 'Ca²⁺': 100, 'Al³⁺': 54, 'Cl⁻': 181, 'K⁺': 138, 'Mg²⁺': 72 };
      function ionSvg(label, charge, r){ var fs = Math.max(11, Math.min(15, r * 0.8)); return '<circle class="pd2-ion ' + (charge > 0 ? 'is-cat' : 'is-an') + '" r="' + r.toFixed(1) + '"/><text class="pd2-iont" y="' + (fs * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + fs.toFixed(1) + '">' + esc(label) + '</text>'; }
      function salt(){ return SALTS[S.salt]; }
      function crystalIons(){
        var s = salt(), list = [];
        for(var u = 0; u < s.units; u++){ for(var i = 0; i < s.nc; i++) list.push({ label: s.cat, q: 1 }); for(var j = 0; j < s.na; j++) list.push({ label: s.an, q: -1 }); }
        return list;
      }
      function drawCrystal(){
        var g = G, s = salt(), ions = crystalIons(), cols = s.units * (s.nc + s.na) > 6 ? 4 : 3, rw = 2 * ionR(181) / (G.ik || 1) - 2;
        var cx = Math.max(g.wg.x + g.wg.w / 2, cols * rw / 2 + 14), cy = g.wg.y - 14 - rw;
        // a lattice: cations and anions alternate
        var cat = ions.filter(function(x){ return x.q > 0; }), an = ions.filter(function(x){ return x.q < 0; }), order = [], ci = 0, ai = 0;
        for(var i = 0; i < ions.length; i++){ var wantCat = (i % cols + Math.floor(i / cols)) % 2 === 0; if(wantCat && ci < cat.length) order.push(cat[ci++]); else if(ai < an.length) order.push(an[ai++]); else order.push(cat[ci++]); }
        var rows = Math.ceil(order.length / cols);
        g.cry = order.map(function(x, i){ var c = i % cols, r = Math.floor(i / cols); return { label: x.label, q: x.q, x: cx + (c - (cols - 1) / 2) * rw, y: cy - (rows - 1 - r) * rw }; });
        g.cryBox = [cx - cols * rw / 2 - 6, cy - rows * rw + rw / 2 - 6, cols * rw + 12, rows * rw + 12];
      }
      function paintCrystal(){
        var g = G, h = [];
        if(!S.dissolved) g.cry.forEach(function(c){ h.push('<g class="pd2-cry" transform="translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ')">' + ionSvg(c.label, c.q, ionR(IONPM[c.label] || 120) / (g.ik || 1)) + '</g>'); });
        L.src.innerHTML = h.join('');
        if(!S.dissolved) L.src.insertAdjacentHTML('beforeend', '<text class="pd2-srcl" x="' + Math.max(g.wg.x + g.wg.w / 2, measure(salt().name + ' crystal', g.f.lab, 800) / 2 + 8).toFixed(1) + '" y="' + (g.cryBox[1] - 8).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + esc(salt().name + ' crystal') + '</text>');
      }
      // dissolving: each ion leaves the crystal (already in the water) for its place, and water molecules turn to it
      function dissolve(){
        if(S.dissolved) return;
        tourDid('drop');
        S.dissolved = true; again.hidden = false;
        var g = G, ions = g.cry.slice(), sl = bkSlots(ions.length), bk = g.bk, mid = [bk.x + bk.w / 2, bk.y + 40 + (g.benchY - bk.y) * 0.35];
        L.src.innerHTML = '';
        W2.list = []; L.parts.innerHTML = '';
        var dx = mid[0] - (g.cryBox[0] + g.cryBox[2] / 2), dy = mid[1] - (g.cryBox[1] + g.cryBox[3] / 2);
        // order: alternate so the ratio grows evenly as they come off
        ions.forEach(function(c, i){
          var p = sl.pts[i], r = ionR(IONPM[c.label] || 120), gEl = mk('g', 'pd2-hyd');
          gEl.innerHTML = '<g class="pd2-waters"></g><g class="pd2-ionb">' + ionSvg(c.label, c.q, r) + '</g>';
          L.parts.appendChild(gEl);
          var item = { kind: 'ion', label: c.label, q: c.q, r: r, x0: c.x, y0: c.y, xm: c.x + dx, ym: c.y + dy, x: p[0], y: p[1], el: gEl, free: false };
          W2.list.push(item);
        });
        if(K.reduced()){ W2.list.forEach(function(it){ it.free = true; placeIon(it, 1, 1); }); afterDissolve(); return; }
        // the crystal falls in (0.5 s), then the ions come away one by one (0.28 s apart, 0.6 s each)
        var t0 = now();
        W2.list.forEach(function(it, i){ W2.anims.push({ it: it, t0: t0, kind: 'fall', dur: 520 }); W2.anims.push({ it: it, t0: t0 + 560 + i * 280, kind: 'free', dur: 620 }); });
        kick(); paintCause();
      }
      function placeIon(it, tFall, tFree){
        var x, y;
        var ib = it.el.querySelector('.pd2-ionb'), k0 = 1 / (G.ik || 1);
        if(ib) ib.setAttribute('transform', 'scale(' + (tFree > 0 ? 1 : lerp(k0, 1, ease(tFall))).toFixed(3) + ')');
        if(tFree <= 0){ var e = ease(tFall); x = lerp(it.x0, it.xm, e); y = lerp(it.y0, it.ym, e); }
        else { var e2 = ease(tFree); x = lerp(it.xm, it.x, e2); y = lerp(it.ym, it.y, e2); }
        it.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
        // water molecules gather once the ion is out of the crystal: oxygen toward a cation, hydrogens toward an anion
        var ws = it.el.querySelector('.pd2-waters'), k = clamp(tFree, 0, 1);
        if(k > 0 && !it.wDrawn){ it.wDrawn = true; ws.innerHTML = waters(it); }
        if(it.wDrawn){ ws.setAttribute('opacity', k.toFixed(2)); ws.setAttribute('transform', 'scale(' + (1.5 - 0.5 * ease(k)).toFixed(3) + ')'); }
        if(tFree >= 0.5 && !it.free){ it.free = true; paintKey(); }
      }
      function waters(it){
        var h = [], n = 4, s = (G.phone ? 0.62 : 0.72) * (G.ik || 1);
        for(var i = 0; i < n; i++){
          var th = i * Math.PI / 2 + 0.45 + (it.q > 0 ? 0 : 0.3), d = it.r + (it.q > 0 ? 8.5 : 10) * s * 1.25 + 4 * (G.ik || 1);
          var ang = it.q > 0 ? th - Math.PI / 2 : th + Math.PI / 2;
          var cx = d * Math.cos(th), cy = d * Math.sin(th);
          h.push('<g class="pd2-w" transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')">' + molSvg('H2O', s, ang) + '</g>');
        }
        return h.join('');
      }
      function stepW2(tn){
        var live = false;
        W2.anims.forEach(function(a){
          var t = clamp((tn - a.t0) / a.dur, 0, 1);
          if(tn < a.t0){ live = true; return; }
          if(a.kind === 'fall'){ if(!a.it.freeStarted) placeIon(a.it, t, 0); }
          else if(a.kind === 'free'){ a.it.freeStarted = true; placeIon(a.it, 1, t); }
          else if(a.kind === 'pour'){ stepPour(a, t); }
          else if(a.kind === 'hop'){ stepHop(a, t); }
          if(t >= 1) a.done = true; else live = true;
        });
        W2.anims = W2.anims.filter(function(a){ return !a.done; });
        if(!live){ if(S.tab === 'dissolve' && S.dissolved) afterDissolve(); if(S.tab === 'acids' && S.acid != null) afterPour(); }
        return live;
      }
      function afterDissolve(){ paintKey(); paintCause(); svg.setAttribute('aria-label', describe()); }
      function drawnIons(){ var n = { cat: 0, an: 0 }; W2.list.forEach(function(it){ if(it.kind === 'ion' && it.free) n[it.q > 0 ? 'cat' : 'an']++; }); return n; }

      /* ---- acids */
      function drawBottles(){
        var g = G, h = [];
        g.bottles.forEach(function(b, i){
          var a = ACIDS[i], x = b.x, w = b.w, y1 = b.y, y0 = y1 - b.h, neck = w * 0.32, on = S.acid === i;
          h.push('<g class="pd2-bottle' + (on ? ' is-used' : '') + '"><path class="pd2-bglass" d="M' + (x + w / 2 - neck / 2) + ' ' + y0 + 'V' + (y0 + b.h * 0.22) + 'Q' + x + ' ' + (y0 + b.h * 0.3) + ' ' + x + ' ' + (y0 + b.h * 0.42) + 'V' + (y1 - 6) + 'Q' + x + ' ' + y1 + ' ' + (x + 6) + ' ' + y1 + 'H' + (x + w - 6) + 'Q' + (x + w) + ' ' + y1 + ' ' + (x + w) + ' ' + (y1 - 6) + 'V' + (y0 + b.h * 0.42) + 'Q' + (x + w) + ' ' + (y0 + b.h * 0.3) + ' ' + (x + w / 2 + neck / 2) + ' ' + (y0 + b.h * 0.22) + 'V' + y0 + 'Z"/>' +
            '<rect class="pd2-bcap" x="' + (x + w / 2 - neck / 2 - 2) + '" y="' + (y0 - 9) + '" width="' + (neck + 4) + '" height="10" rx="3"/>' +
            '<rect class="pd2-blab" x="' + (x + 4) + '" y="' + (y0 + b.h * 0.44) + '" width="' + (w - 8) + '" height="' + (b.h * 0.53) + '" rx="5"/>' +
            '<text class="pd2-blt" x="' + (x + w / 2) + '" y="' + (y0 + b.h * 0.44 + g.f.lab + 4).toFixed(1) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + esc(a.short) + '</text>' +
            '<text class="pd2-blc" x="' + (x + w / 2) + '" y="' + (y0 + b.h * 0.44 + 2 * g.f.lab + 17).toFixed(1) + '" text-anchor="middle" font-size="' + (g.f.lab - 1) + '">0.10 M</text></g>');
        });
        L.src.innerHTML = h.join('');
      }
      function drawFreeWater(){
        var sl = bkSlots(EX.acidN), s = G.phone ? 0.62 : 0.72, h = [];
        G.wslots = sl.pts.map(function(p){ return [p[0] + sl.cw * 0.2, p[1] + 2]; });
        G.aslots = sl.pts.map(function(p){ return [p[0] - sl.cw * 0.18, p[1] - 2]; });
        G.ms = Math.min(G.phone ? 0.95 : G.wide ? 1.5 : 1.15, sl.cw * 0.4 / 26, sl.ch * 0.5 / 22);
        G.wslots.forEach(function(p, i){ h.push('<g class="pd2-fw" data-i="' + i + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' + molSvg('H2O', G.ms, 0.3) + '</g>'); });
        L.free.innerHTML = h.join('');
      }
      function pour(i){
        if(S.acid === i && W2.anims.length) return;
        tourDid('drop');
        var g = G, a = ACIDS[i];
        S.acid = i; again.hidden = false; W2.list = []; W2.anims = []; L.parts.innerHTML = ''; drawFreeWater(); drawBottles();
        var b = g.bottles[i], from = [b.x + b.w / 2, b.y - b.h];
        // which molecules ionize: the first n of the ten
        g.aslots.forEach(function(p, j){
          var gEl = mk('g', 'pd2-acid'); gEl.innerHTML = molSvg(a.m, G.ms, 0.2);
          L.parts.appendChild(gEl);
          W2.list.push({ kind: 'acid', key: a.m, x: p[0], y: p[1], fx: from[0], fy: from[1], el: gEl, ion: j < a.n, done: false });
        });
        if(K.reduced()){ W2.list.forEach(function(it){ it.el.setAttribute('transform', 'translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ')'); if(it.ion) hopDone(it); }); afterPour(); return; }
        var t0 = now();
        W2.list.forEach(function(it, j){ it.el.setAttribute('transform', 'translate(' + it.fx + ' ' + it.fy + ')'); it.el.setAttribute('opacity', '0'); W2.anims.push({ it: it, t0: t0 + j * 70, kind: 'pour', dur: 520 }); });
        var t1 = t0 + EX.acidN * 70 + 620;
        W2.list.filter(function(it){ return it.ion; }).forEach(function(it, j){ W2.anims.push({ it: it, t0: t1 + j * 110, kind: 'hop', dur: 520 }); });
        L.src.querySelectorAll('.pd2-bottle')[i].classList.add('is-tilt');
        setTimeout(function(){ var bt = L.src.querySelectorAll('.pd2-bottle')[i]; if(bt) bt.classList.remove('is-tilt'); }, 900);
        paintKey(); paintCause(); kick();
      }
      function stepPour(a, t){ var it = a.it, e = ease(t); it.el.setAttribute('opacity', Math.min(1, t * 3).toFixed(2)); it.el.setAttribute('transform', 'translate(' + lerp(it.fx, it.x, e).toFixed(1) + ' ' + (lerp(it.fy, it.y, e) - Math.sin(Math.PI * e) * 20).toFixed(1) + ')'); if(t >= 1){ it.landed = true; paintKey(); } }
      // the H⁺ hops from the acid to the water molecule beside it: an H drawn crossing, counted when it is halfway
      function stepHop(a, t){
        var it = a.it, i = W2.list.indexOf(it), w = G.wslots[i], s = G.ms;
        if(!a.h){ a.h = mk('circle', 'pd2-at is-H pd2-hop', { r: (AR.H * s).toFixed(1) }); L.parts.appendChild(a.h); var hAtom = placed(it.key, 0.2).filter(function(q){ return q.el === 'H'; }).pop(); a.sx = it.x + hAtom.x * s; a.sy = it.y + hAtom.y * s; a.tx = w[0]; a.ty = w[1] - 11 * s; it.el.innerHTML = molSvg(ACIDS[S.acid].a, s, 0.2); it.el.classList.add('is-hot'); }
        var e = ease(t);
        a.h.setAttribute('cx', lerp(a.sx, a.tx, e).toFixed(1)); a.h.setAttribute('cy', (lerp(a.sy, a.ty, e) - Math.sin(Math.PI * e) * 12).toFixed(1));
        if(t >= 0.5 && !it.done){ hopDone(it); }
        if(t >= 1){ a.h.remove(); it.el.classList.remove('is-hot'); }
      }
      function hopDone(it){
        var i = W2.list.indexOf(it), fw = L.free.querySelector('.pd2-fw[data-i="' + i + '"]');
        it.done = true; it.el.innerHTML = molSvg(ACIDS[S.acid].a, G.ms, 0.2);
        if(fw){ fw.innerHTML = molSvg('H3O+', G.ms, 0.3); fw.classList.add('is-h3o'); }
        paintKey();
      }
      function afterPour(){ paintKey(); paintCause(); svg.setAttribute('aria-label', describe()); }
      function drawnAcid(){ var n = { acid: 0, h3o: 0, an: 0 }; W2.list.forEach(function(it){ if(it.kind !== 'acid' || !it.landed && !it.done && !K.reduced()) return; if(it.done){ n.h3o++; n.an++; } else n.acid++; }); return n; }

      /* ---- the key above the beaker, from what is drawn */
      function paintKey(){
        if(!L.key) return;
        var g = G, h = [], x = g.bk.x + 6, y = g.keyY, rows = [];
        if(S.tab === 'dissolve'){ var s = salt(), n = drawnIons(); rows = [s.cat + ' ' + n.cat, s.an + ' ' + n.an]; if(S.dissolved && !W2.anims.length) rows.push('ratio ' + s.nc + ' : ' + s.na); }
        else if(S.acid != null){ var a = ACIDS[S.acid], m = drawnAcid(); rows = [MNAME[a.m] + ' ' + m.acid, 'H₃O⁺ ' + m.h3o, MNAME[a.a] + ' ' + m.an]; }
        var cx = x;
        rows.forEach(function(t, i){ h.push('<text class="pd2-keyt' + (i === 2 && S.tab === 'dissolve' ? ' is-ratio' : '') + '" x="' + cx.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + g.f.lab + '">' + esc(t) + '</text>'); cx += measure(t, g.f.lab, 800) + 18; });
        L.key.innerHTML = h.join('');
      }

      /* ====================================================== the cause line, from what is drawn */
      function causeParts(){
        if(S.tab === 'react'){
          var b = S.before, r = R(), a = shown.after || afterOf(b), have = r.re.filter(function(x){ return b[x.k] > 0; });
          if(!have.length) return [{ t: 'Before box empty', role: 'ink' }, { t: 'add ' + r.re.map(function(x){ return MNAME[x.k]; }).join(' and '), role: 'ink' }];
          var reac = r.re.map(function(x){ return (b[x.k] || 0) + ' ' + MNAME[x.k]; }).join(' + ');
          if(have.length < r.re.length){ var miss = r.re.filter(function(x){ return !b[x.k]; })[0]; return [{ t: reac, role: 'reac' }, { t: 'no ' + MNAME[miss.k], role: 'left' }, { t: 'nothing reacts', role: 'ink' }]; }
          if(!a.ext) return [{ t: reac, role: 'reac' }, { t: 'too few for one reaction', role: 'left' }, { t: 'nothing reacts', role: 'ink' }];
          var prods = r.pr.map(function(x){ return a.counts[x.k] + ' ' + MNAME[x.k]; }).join(' + '), left = r.re.filter(function(x){ return a.counts[x.k] > 0; })[0], lim = r.re.filter(function(x){ return a.counts[x.k] === 0; });
          var out = [{ t: reac, role: 'reac' }, { t: prods + (left ? ', ' + a.counts[left.k] + ' ' + MNAME[left.k] + ' left over' : ''), role: 'prod' }];
          out.push({ t: lim.length === r.re.length ? 'both used up exactly' : MNAME[lim[0].k] + ' ran out first', role: 'left' });
          return out;
        }
        if(S.tab === 'dissolve'){
          var s = salt(), n = drawnIons(), sf = subF(s.formula);
          if(!S.dissolved) return [{ t: 'a crystal of ' + s.units + ' ' + sf, role: 'ink' }, { t: 'drop it in the water', role: 'ink' }];
          if(W2.anims.length) return [{ t: s.units + ' ' + sf + ' in water', role: 'ink' }, { t: 'ions coming away', role: 'cat' }];
          return [{ t: s.units + ' ' + sf + ' → ' + n.cat + ' ' + s.cat + ' + ' + n.an + ' ' + s.an, role: 'cat' }, { t: 'ratio ' + s.nc + ' : ' + s.na, role: 'an' }, { t: 'each ion wrapped in water', role: 'wat' }];
        }
        if(S.acid == null) return [{ t: 'tap a bottle', role: 'ink' }, { t: 'ten molecules go in', role: 'ink' }];
        var A0 = ACIDS[S.acid], m = drawnAcid();
        if(W2.anims.length) return [{ t: '10 ' + MNAME[A0.m] + ' in water', role: 'ink' }, { t: 'mixing', role: 'ink' }];
        var kaT = A0.strong ? 'strong acid' : 'weak, Ka ' + kaText(A0.Ka);
        var frac = A0.strong ? 'all ionize' : '1 in ' + M.particles.oneIn(A0.pct) + ' ionize (' + M.particles.pctText(A0.pct) + '%)';
        var drawn = m.h3o + ' H₃O⁺ + ' + m.an + ' ' + MNAME[A0.a] + (m.acid ? ', ' + m.acid + ' ' + MNAME[A0.m] : '');
        // the AP convention: a weak acid shows at least one pair; when that is more than the real share, say so
        if(A0.over) return [{ t: MNAME[A0.m] + ': ' + kaT, role: 'acid' }, { t: '1 in ' + M.particles.oneIn(A0.pct) + ' ionize (' + M.particles.pctText(A0.pct) + '%): ' + m.h3o + ' pair drawn to show it', role: 'h3o' }];
        return [{ t: MNAME[A0.m] + ': ' + kaT, role: A0.strong ? 'h3o' : 'acid' }, { t: frac, role: 'ink' }, { t: drawn, role: 'h3o' }];
      }
      function kaText(k){ var e = Math.floor(Math.log10(k)), m = k / Math.pow(10, e); return (Math.round(m * 10) / 10).toFixed(1) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, function(d){ return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }); }
      var takeT = 0;
      function paintCause(){
        clearTimeout(takeT);
        cause.set(causeParts()); live.textContent = cause.text();
        if(S.tab === 'react' && shown.after && shown.after.ext && R().re.every(function(x){ return shown.after.counts[x.k] === 0; }))
          takeT = setTimeout(function(){ if(!anim.on) cause.take('Count atoms: the same atoms are on both sides, only the partners change.'); }, 1400);
      }
      function describe(){
        if(S.tab === 'react'){ var a = shown.after; return 'Before box: ' + (M.particles.describe(S.before, MNAME) || 'empty') + '. After box: ' + (a ? M.particles.describe(a.counts, MNAME) : 'empty') + '.'; }
        if(S.tab === 'dissolve'){ var n = drawnIons(), s = salt(); return 'A beaker of water' + (S.dissolved ? ' with ' + n.cat + ' ' + s.cat + ' and ' + n.an + ' ' + s.an + ' ions, each surrounded by water molecules' : ' and a crystal of ' + s.name + ' on a watch glass') + '.'; }
        if(S.acid == null) return 'A beaker of water and three bottles of 0.10 M acid: HCl, HF and acetic acid.';
        var m = drawnAcid(), A0 = ACIDS[S.acid]; return 'A beaker with ' + m.acid + ' ' + MNAME[A0.m] + ' molecules, ' + m.h3o + ' H₃O⁺ and ' + m.an + ' ' + MNAME[A0.a] + ' ions.';
      }

      /* ====================================================== tabs, settings, layout */
      function setTab(v){
        snap(); S.tab = v;
        pickBox.hidden = v === 'acids';
        if(v === 'react'){ pickL.textContent = 'Reaction'; pickSel.innerHTML = RX.map(function(r, i){ return '<option value="' + i + '">' + esc(r.eq) + '</option>'; }).join(''); pickSel.value = String(S.rx); }
        if(v === 'dissolve'){ pickL.textContent = 'Salt'; pickSel.innerHTML = SALTS.map(function(s, i){ return '<option value="' + i + '">' + esc(subF(s.formula)) + '</option>'; }).join(''); pickSel.value = String(S.salt); }
        head.purpose(v === 'react' ? 'See a reaction regroup the same atoms.' : v === 'dissolve' ? 'See an ionic solid split into its ions in water.' : 'See a strong acid ionize fully and a weak acid barely.');
        sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap');
        layoutNow(true);
      }
      function setReaction(i){ S.rx = i; pickSel.value = String(i); S.before = {}; R().re.forEach(function(x){ S.before[x.k] = 0; }); shown.after = null; fade(); layoutNow(true); }
      function setSalt(i){ S.salt = i; pickSel.value = String(i); S.dissolved = false; W2.list = []; W2.anims = []; fade(); layoutNow(true); }
      function fade(){ sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap'); }
      function startOver(){
        snap();
        if(S.tab === 'react'){ R().re.forEach(function(x){ S.before[x.k] = 0; }); shown.after = null; }
        if(S.tab === 'dissolve'){ S.dissolved = false; W2.list = []; }
        if(S.tab === 'acids'){ S.acid = null; W2.list = []; }
        fade(); layoutNow(true);
      }
      // leave mid animation: everything already started finishes at once
      function snap(){
        if(raf){ cancelAnimationFrame(raf); raf = 0; }
        if(anim.on){ anim.on = false; if(L.fly) L.fly.innerHTML = ''; if(S.tab === 'react' && G) drawAfter(); }
        if(W2.anims.length){ W2.anims.forEach(function(a){ if(a.kind === 'free') { a.it.freeStarted = true; placeIon(a.it, 1, 1); } if(a.kind === 'pour'){ a.it.el.setAttribute('opacity', '1'); a.it.landed = true; a.it.el.setAttribute('transform', 'translate(' + a.it.x.toFixed(1) + ' ' + a.it.y.toFixed(1) + ')'); } if(a.kind === 'hop'){ if(a.h) a.h.remove(); a.it.el.classList.remove('is-hot'); if(!a.it.done) hopDone(a.it); } }); W2.anims = []; }
        if(G && L.key){ paintKey(); }
        if(G) paintCause();
      }
      function layoutNow(force){
        var r0 = sceneBox.getBoundingClientRect(), W = Math.round(r0.width);
        if(!W || (!force && W === lastW && G)){ if(cue.active()) cue.place(); return; }
        lastW = W; if(raf){ cancelAnimationFrame(raf); raf = 0; } anim.on = false; W2.anims = [];
        G = geo(W);
        sceneBox.style.height = G.H + 'px';
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); svg.setAttribute('width', W); svg.setAttribute('height', G.H);
        drawStatic(); clearTaps();
        if(S.tab === 'react'){ drawTray(); drawBefore(); drawAfter(); makeReactTaps(); again.textContent = 'Empty the box'; again.hidden = !beforeList().length; paintTally(); }
        else if(S.tab === 'dissolve'){
          var sl8 = bkSlots(8); G.ik = clamp(Math.min(sl8.cw, sl8.ch) / (2 * (20 + 24)), 1, 1.6);
          drawCrystal(); again.textContent = 'Start over'; again.hidden = !S.dissolved;
          if(S.dissolved){ var keep = S.dissolved; S.dissolved = false; dissolveNow(); S.dissolved = keep; }
          else paintCrystal();
          if(!S.dissolved){ var t = K.tap(layer, { label: 'Drop the ' + salt().name + ' crystal into the water', chip: false, box: G.cryBox, onClick: function(){ if(t.el._drag) return; hideCue(true); dissolveGo(); } }); t.el.classList.add('pd2-tap', 'pd2-crytap'); t.el.addEventListener('pointerdown', function(e){ dragTo(e, t.el, dissolveGo); }); taps.push(t); }
          paintKey();
        } else {
          again.textContent = 'Start over'; again.hidden = S.acid == null; drawFreeWater(); drawBottles();
          if(S.acid != null){ var ai = S.acid; S.acid = null; pourNow(ai); }
          G.bottles.forEach(function(b, i){ var t = K.tap(layer, { label: 'Pour ten ' + ACIDS[i].short + ' molecules (0.10 M ' + MNAME[ACIDS[i].m] + ') into the water', chip: false, box: [b.x - 4, b.y - b.h - 12, b.w + 8, b.h + 14], onClick: function(){ if(t.el._drag) return; hideCue(true); pour(i); } }); t.el.classList.add('pd2-tap', 'pd2-bottap'); t.el.addEventListener('pointerdown', function(e){ dragTo(e, t.el, function(){ pour(i); }); }); taps.push(t); });
          paintKey();
        }
        paintCause(); svg.setAttribute('aria-label', describe());
        if(cue.active()) cue.place();
      }
      function dissolveGo(){ hideCue(true); clearTaps(); dissolve(); }
      function dissolveNow(){ var red = K.reduced; K.reduced = function(){ return true; }; try{ dissolve(); } finally { K.reduced = red; } }
      function pourNow(i){ var red = K.reduced; K.reduced = function(){ return true; }; try{ pour(i); } finally { K.reduced = red; } }
      // drag the crystal or a bottle over the beaker (a tap does the same)
      function dragTo(e, btn, go){
        if(e.button > 0) return;
        var sx = e.clientX, sy = e.clientY, moved = false;
        function mv(ev){ if(!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return; moved = true; btn._drag = true; btn.style.transform = 'translate(' + (ev.clientX - sx) + 'px,' + (ev.clientY - sy) + 'px)'; ev.preventDefault(); }
        function up(ev){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); btn.style.transform = '';
          if(moved){ setTimeout(function(){ btn._drag = false; }, 0); var r0 = svg.getBoundingClientRect(), k = r0.width / G.W, bk = G.bk; if(ev.type !== 'pointercancel' && ev.clientX >= r0.left + (bk.x - 20) * k && ev.clientX <= r0.left + (bk.x + bk.w + 20) * k && ev.clientY >= r0.top + (bk.y - 40) * k && ev.clientY <= r0.top + G.benchY * k) go(); } }
        window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      }

      /* ---------------------------------------------------- cue and tour */
      var cue = K.cue(layer, { key: 'apchem-particles-add', text: 'Tap or drag into Before', side: 'above', at: function(){ if(!G || !G.dishes) return [0, 0]; var d = G.dishes[0]; return [d.x + d.w / 2, d.y - 2]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
      function rectOf(x, y, w, h){ var r0 = svg.getBoundingClientRect(), k = r0.width / G.W; return { left: r0.left + x * k, top: r0.top + y * k, right: r0.left + (x + w) * k, bottom: r0.top + (y + h) * k, width: w * k, height: h * k }; }
      var tour = K.tour({ key: 'apchem-particles', label: 'Show me how', steps: [
        { id: 'add', text: 'Tap a molecule in the tray (or drag it) to put it in the Before box. Tap one in the box to take it out.', target: function(){ return taps[0] ? taps[0].el : sceneBox; } },
        { id: 'after', text: 'The atoms move into the After box and regroup. Count them: the tallies match.', target: function(){ return G && G.box ? rectOf(G.box[1].x, G.box[1].y, G.box[1].w, G.box[1].h) : sceneBox; } },
        { id: 'tabs', text: 'Dissolve and Acids show ions coming apart in water.', target: function(){ return tabs.el; } }],
        onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ if(S.mode !== 'explore') return; if(S.tab !== 'react'){ tabs.value('react'); setTab('react'); } hideCue(false); tour.start(true); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec pd2-ref';
      ref.innerHTML = '<p class="pd2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
        '<h3 class="ls-title-l">React</h3><p>Each molecule is drawn with its atoms (H white, O red, N blue, C gray, Cl green). The reaction runs to completion: it uses the reactants in the ratio of the coefficients until one runs out (the limiting reactant); the other is left over. The atoms of the Before box fly into the After box and regroup into product molecules, so the atom tallies under the two boxes always match: atoms are conserved, only the partners change.</p>' +
        '<h3 class="ls-title-l">Dissolve</h3><p>An ionic solid is a lattice of ions. In water the ions come apart (a strong electrolyte), each surrounded by water molecules: the partly negative oxygen end of water turns to a cation, the partly positive hydrogen ends to an anion (ion-dipole attraction). The ions stay in the formula\'s ratio, so the charges balance (1 Na⁺ for 1 Cl⁻, 1 Ca²⁺ for 2 Cl⁻, 1 Al³⁺ for 3 Cl⁻). No formula units or neutral atoms remain. Only the water molecules touching each ion are drawn; the sizes are not to scale.</p>' +
        '<h3 class="ls-title-l">Acids</h3><p>Ten acid molecules go into the water; the water drawn is one molecule beside each (real water is far more). A strong acid (HCl) gives every proton to water: HCl + H₂O → H₃O⁺ + Cl⁻, all ten. A weak acid sets up an equilibrium and stays mostly molecules: at 0.10 M about ' + ACIDS.filter(function(a){ return !a.strong; }).map(function(a){ return '1 in ' + M.particles.oneIn(a.pct) + ' ' + MNAME[a.m] + ' molecules ionize (' + M.particles.pctText(a.pct) + '%, K<sub>a</sub> = ' + kaText(a.Ka) + ')'; }).join(' and ') + '. A weak acid is drawn as the AP exam draws it, mostly molecules with at least one ion pair, so the picture shows that it ionizes (a picture with no ions shows no acid behavior; one with many ions shows a strong acid). Ten molecules show ' + ACIDS.filter(function(a){ return !a.strong; }).map(function(a){ return a.n + ' ionized for ' + MNAME[a.m] + (a.over ? ' (the drawing exaggerates: the real share rounds to none of ten)' : ' (the nearest whole number)'); }).join(' and ') + '. Test yourself uses the same rule.</p>' +
        '<h3 class="ls-title-l">Test yourself</h3><p>Build the after box: fill the After box for a reaction run to completion or for an equilibrium mixture, and check it. Pick the picture: choose the particle picture that represents ions in water, a salt dissolved, a limiting reactant, an equilibrium mixture or an acid.</p>' +
        (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How Test yourself checks') + '</h3>' + T.wrapTables(data.howItWorks) : '') +
        '<p class="bt-small">Notes: <a href="../notes/reaction-representations.html">Representations of reactions</a></p>';
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(startTour, 60); });

      /* ================================================== TEST YOURSELF */
      var qz = document.createElement('div'); qz.className = 'bt-pane bt-pane-quiz pd2-quiz';
      app.appendChild(qz);
      quiz(qz, data, M);
      var drillStage = ctx.studio ? ctx.studio.root.querySelector('.ls-drill-stage') : null, drillDock = ctx.studio ? ctx.studio.root.querySelector('.ls-drill') : qz.querySelector('.cd-problem');
      if(ctx.studio){ var dab = ctx.studio.root.querySelector('.bt-about'); if(dab) dab.remove(); }
      // Build the after box (the old Build it, same grading): its boxes on the stage, its particles and buttons in the side panel
      var bStage = document.createElement('div'); bStage.className = 'pd2-bstage';
      var bDock = document.createElement('div'); bDock.className = 'pd2-bdock';
      var builder = build(bStage, bDock, data.contexts.filter(function(c){ return c.kind === 'limiting' || c.kind === 'equilibrium'; }), M, ctx.studio);
      function shownMode(mode, part){
        S.mode = mode; tour.stop();
        stage.setAttribute('data-view', mode);
        // the drill's own "Kind of picture" dropdown belongs to Pick the picture only
        if(ctx.studio) [].slice.call(ctx.studio.root.querySelectorAll('.ls-pick')).forEach(function(w){ var sel0 = w.querySelector('select'); if(sel0 && sel0.querySelector('option[value=""]') && /Any kind/.test(sel0.textContent)) w.classList.toggle('pd2-off', part === 'build'); });
        if(mode !== 'explore'){ hideCue(false); snap(); if(builder) builder.shown(part === 'build'); return; }
        if(builder) builder.shown(false);
        setTimeout(function(){ layoutNow(); if(!tour.active() && S.tab === 'react') cue.show(); if(cue.active()) cue.place(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, onShow: shownMode,
        parts: [{ value: 'build', label: 'Build the after box', stage: bStage, dock: bDock, task: function(){ return builder.task(); } },
          { value: 'quiz', label: 'Pick the picture', placed: true, stage: drillStage, dock: drillDock }],
        about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = '<p><b>Explore:</b> put molecules in a box and watch their atoms regroup into products, drop a salt crystal into water and watch its ions come apart, and pour a strong and a weak acid into water.</p><p><b>Test yourself:</b></p>' + (data.intro || ''); return d; })()],
        start: function(){ try{ if(/[?&#]seed=\d+/.test(location.search + location.hash) || /^#quiz\b/.test(location.hash)) return { mode: 'quiz', part: 'quiz' }; if(/^#build\b/.test(location.hash)) return { mode: 'quiz', part: 'build' }; }catch(e){} return null; } };
      setTab('react');
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shownMode('explore'); }
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G) layoutNow(true); });
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      document.addEventListener('visibilitychange', function(){ if(document.hidden) snap(); });
      window.__pd2 = {
        G: function(){ return G; }, busy: function(){ return anim.on || W2.anims.length > 0; }, state: function(){ return { tab: S.tab, rx: S.rx, before: Object.assign({}, S.before), salt: S.salt, dissolved: S.dissolved, acid: S.acid }; },
        after: function(){ return shown.after; }, afterOf: afterOf, drawnAtoms: drawnAtoms, drawnIons: drawnIons, drawnAcid: drawnAcid, salt: salt, acids: ACIDS, rx: R, MNAME: MNAME,
        set: function(o){ if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); } if(o.rx != null && o.rx !== S.rx){ pickSel.value = String(o.rx); setReaction(o.rx); } if(o.salt != null && o.salt !== S.salt){ setSalt(o.salt); } if(o.before){ Object.keys(o.before).forEach(function(k){ S.before[k] = o.before[k]; }); changed(); } if(o.dissolve) dissolveGo(); if(o.acid != null) pour(o.acid); },
        snap: snap, add: addOne, remove: removeOne, mols: function(b){ return [].slice.call((b ? L.after : L.before).querySelectorAll('.pd2-m')).map(function(g0){ return { k: g0.getAttribute('data-k'), left: g0.classList.contains('is-left'), box: g0.getBBox() }; }); }
      };
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }

  /* ================================================== Pick the picture (the drill), as before the rebuild */
  function quiz(host, data, M){
    T.drill(host, data, {
      slug: 'particle-diagrams',
      generate: function(r, ctx){ return M.particles.generate(r, ctx); },
      types: [{ value: 'hydration', label: TITLE.hydration + ' (Unit 3)' }, { value: 'dissolve', label: TITLE.dissolve + ' (Unit 3)' }, { value: 'limiting', label: TITLE.limiting + ' (Unit 4)' }, { value: 'equilibrium', label: TITLE.equilibrium + ' (Unit 7)' }, { value: 'acid', label: TITLE.acid + ' (Unit 8)' }],
      typeLabel: 'Kind of picture',
      title: function(p){ return TITLE[p.type]; },
      studioAsk: true,
      extra: function(h, p){
        if(p.extra.before) h.innerHTML = '<figure class="cd-fig"><figcaption class="bt-small">' + (p.type === 'limiting' ? 'Before the reaction' : 'Before any reaction') + '</figcaption>' + p.extra.before + '</figure>';
      }
    });
  }

  /* ================================================== Build the after box (Test yourself; the old Build it, same grading)
     For a limiting-reactant reaction (Unit 4) or an A₂ + B₂ ⇌ 2 AB equilibrium (Unit 7) from ApChemMath.particles.generate,
     the Before box is given and the student fills the After box: tap a particle (or its +) in the side panel to add it,
     tap one in the box (or −) to take it out. A live tally counts the atoms of each element before and after; "Check my
     box" compares with the generator's answer and says what is wrong. The finished card: Next problem first. */
  function build(stageEl, dockEl, ctxs, M, LS){
    if(!ctxs.length) return null;
    var esc2 = T.esc, BP = window.ApChemBeaker.pure, roots = [stageEl, dockEl];
    function $(sel){ for(var i = 0; i < roots.length; i++){ var e = roots[i].querySelector(sel); if(e) return e; } return null; }
    function $$(sel){ var a = []; roots.forEach(function(r){ a = a.concat([].slice.call(r.querySelectorAll(sel))); }); return a; }
    var BH = 190, BOX = { x0: 22, x1: 278, y0: 22, y1: 168 }, SL = BP.slots(20, 5, BOX);
    var ci = 0, seed = 1 + Math.floor(Math.random() * 9999), p, keys, before, mine = {}, placedP = [], on = false, finished = false;
    stageEl.innerHTML = '<section class="bt-problem pb-card pd2-bcard" aria-label="Build the after box"><div class="pb-text"></div>' +
      '<div class="pb-boxes"><figure class="pb-fig"><figcaption class="bt-small">Before</figcaption><div class="pb-before"></div></figure>' +
      '<figure class="pb-fig"><figcaption class="bt-small">After: your box</figcaption><div class="pb-after"></div></figure></div></section>';
    dockEl.innerHTML = '<div class="pb-kind"></div><div class="pb-palette" role="group" aria-label="Particles to add"></div>' +
      '<div class="bt-buttons pd2-bbtns"><button type="button" class="ls-btn ls-pri pb-check">Check my box</button><button type="button" class="ls-btn pb-clear">Empty the box</button></div>' +
      '<div class="pb-fb" role="status" aria-live="polite"></div>' +
      '<details class="pb-tally-d" open><summary>Atom tally <span class="pb-tally-s"></span></summary><div class="pb-tally" aria-live="polite"></div></details>';
    if(ctxs.length > 1){
      var sel = T.choiceSelect({ label: 'Kind', options: ctxs.map(function(c, i){ return { value: i, label: TITLE[c.kind] }; }), value: 0, onChange: function(v){ ci = +v; seed++; fresh(); } });
      sel.el.classList.add('bt-inline'); $('.pb-kind').appendChild(sel.el);
    }
    $('.pb-clear').addEventListener('click', function(){ keys.forEach(function(k){ mine[k] = 0; }); draw(); fb(''); });
    $('.pb-check').addEventListener('click', check);
    function fresh(){
      var ctx = ctxs[ci];
      p = M.particles.generate(M.rng(seed), ctx);
      if(p.type === 'limiting'){ before = p.extra.start; keys = Object.keys(p.extra.after); }
      else { var e = p.extra.eq, x = p.extra.x; before = { A2: e.A2 + x, B2: e.B2 + x, AB: 0 }; keys = ['A2', 'B2', 'AB']; }
      keys.forEach(function(k){ mine[k] = 0; });
      placedP = []; finished = false;
      $('.pb-text').innerHTML = p.type === 'limiting'
        ? '<p class="bt-eq">' + eqOf(p) + '</p><p class="bt-small">The reaction goes to completion. Fill the After box: what is left, and what formed?</p>'
        : '<p class="bt-eq">A₂ + B₂ ⇌ 2 AB &nbsp; K = ' + M.fmt(p.extra.K, 3) + '</p><p class="bt-small">The gas particle count does not change, so Q can be worked from counts. Fill the box with the mixture at equilibrium.</p>';
      var bc = {}; Object.keys(before).forEach(function(k){ if(before[k]) bc[k] = before[k]; });
      $('.pb-before').innerHTML = M.particles.box(bc, seed + 9, { w: 300, h: BH, label: 'Before: a box containing ' + M.particles.describe(bc) });
      $('.pb-palette').innerHTML = keys.map(function(k){
        return '<div class="pb-pal" data-k="' + k + '"><button type="button" class="pb-chip" data-k="' + k + '" aria-label="Add one ' + esc2(NAMES[k] || k) + '"><svg viewBox="-22 -18 44 36" aria-hidden="true">' + M.particles.mol(k, 0, 0, 0) + '</svg><span>' + esc2(NAMES[k] || k) + '</span></button>' +
          '<button type="button" class="bt-step pb-minus" data-k="' + k + '" aria-label="Remove one ' + esc2(NAMES[k] || k) + '">−</button><b class="pb-n" data-k="' + k + '">0</b><button type="button" class="bt-step pb-plus" data-k="' + k + '" aria-label="Add one ' + esc2(NAMES[k] || k) + '">+</button></div>';
      }).join('');
      $$('.pb-plus, .pb-chip').forEach(function(b){ b.addEventListener('click', function(){ add(b.getAttribute('data-k'), 1); }); });
      $$('.pb-minus').forEach(function(b){ b.addEventListener('click', function(){ add(b.getAttribute('data-k'), -1); }); });
      $('.pb-after').innerHTML = '<svg class="chem-svg pt-box pb-svg" viewBox="0 0 300 ' + BH + '" role="img" aria-label="Your after box"><rect class="pt-frame" x="1" y="1" width="298" height="' + (BH - 2) + '" rx="10"/><g class="pb-parts"></g><text class="pb-empty" x="150" y="' + (BH / 2 + 5) + '" text-anchor="middle">Empty: add particles</text></svg>';
      $('.pb-after svg').addEventListener('click', function(e){ var g = e.target.closest('.pb-p'); if(g) add(g.getAttribute('data-k'), -1); });
      fb(''); draw();
      if(LS && on){ LS.done(false, 'quiz'); LS.task(task(), 'quiz'); }
    }
    function eqOf(q){ var m = /<p class="bt-eq">([\s\S]*?)<\/p>/.exec(q.text); return m ? m[1] : ''; }
    function add(k, d){
      if(finished) return;
      var total = keys.reduce(function(s, x){ return s + mine[x]; }, 0);
      if(d > 0 && total >= SL.length){ fb('<span class="bt-small">The box is full (' + SL.length + ' particles). No answer needs that many.</span>'); return; }
      mine[k] = Math.max(0, mine[k] + d); draw(); fb('');
    }
    function draw(){
      var counts = {}; keys.forEach(function(k){ counts[k] = mine[k]; });
      placedP = BP.assign(placedP, counts, SL.length);
      var g = $('.pb-parts'), reduced = T.reduced(), have = {}, keep = {};
      g.querySelectorAll('.pb-p').forEach(function(n){ have[n.getAttribute('data-id')] = n; });
      placedP.forEach(function(q){
        keep[q.id] = 1; if(have[q.id]) return;
        var s = SL[q.slot], n = document.createElementNS(NS, 'g');
        n.setAttribute('class', 'pb-p' + (reduced ? '' : ' is-in')); n.setAttribute('data-id', q.id); n.setAttribute('data-k', q.key);
        n.setAttribute('transform', 'translate(' + s.x + ' ' + s.y + ')');
        n.innerHTML = '<title>' + esc2(NAMES[q.key] || q.key) + ': tap to take it out</title><g transform="scale(1.15)">' + M.particles.mol(q.key, 0, 0, s.a) + '</g>';
        g.appendChild(n);
        if(!reduced) requestAnimationFrame(function(){ requestAnimationFrame(function(){ n.classList.remove('is-in'); }); });
      });
      Object.keys(have).forEach(function(id){ if(!keep[id]) have[id].remove(); });
      $('.pb-empty').style.display = placedP.length ? 'none' : '';
      $('.pb-after svg').setAttribute('aria-label', 'Your after box: ' + M.particles.describe(counts));
      keys.forEach(function(k){ $('.pb-n[data-k="' + k + '"]').textContent = mine[k]; });
      tally(counts);
    }
    function tally(counts){
      var a0 = M.atomsOf(before), a1 = M.atomsOf(counts), els = Object.keys(a0);
      var rows = els.map(function(el){ var ok = a0[el] === (a1[el] || 0); return '<li class="' + (ok ? 'ok' : 'off') + '"><b>' + el + '</b> before ' + a0[el] + ', after ' + (a1[el] || 0) + ' <span>' + (ok ? '✓ conserved' : (a1[el] || 0) < a0[el] ? (a0[el] - (a1[el] || 0)) + ' missing' : ((a1[el] || 0) - a0[el]) + ' too many') + '</span></li>'; }).join('');
      var extra = p.type === 'equilibrium' && counts.A2 * counts.B2 > 0 && els.every(function(el){ return a0[el] === (a1[el] || 0); })
        ? '<p class="bt-small pb-q">Q from your counts = (' + counts.AB + ')² / (' + counts.A2 + ' × ' + counts.B2 + ') = ' + M.fmt(counts.AB * counts.AB / (counts.A2 * counts.B2), 3) + ', K = ' + M.fmt(p.extra.K, 3) + '.</p>' : '';
      var off = els.filter(function(el){ return a0[el] !== (a1[el] || 0); }).length;
      $('.pb-tally').innerHTML = '<ul class="pb-atoms">' + rows + '</ul>' + extra;
      $('.pb-tally-s').textContent = off ? '(' + off + ' element' + (off === 1 ? '' : 's') + ' not balanced yet)' : '(every atom conserved ✓)';
    }
    function fb(h){ $('.pb-fb').innerHTML = h; }
    function finish(ok, msg){
      finished = true;
      if(!LS) return;
      LS.done({ kicker: ok ? 'Solved' : 'Finished', title: ok ? 'Your box is right.' : 'The answer is shown.', text: esc2(msg),
        next: { label: 'Next problem', onClick: function(){ seed++; fresh(); } },
        links: [{ label: 'Try this one again', onClick: function(){ keys.forEach(function(k){ mine[k] = 0; }); finished = false; LS.done(false, 'quiz'); fb(''); draw(); } }] }, 'quiz');
    }
    function check(){
      if(finished) return;
      var counts = {}; keys.forEach(function(k){ counts[k] = mine[k]; });
      var a0 = M.atomsOf(before), a1 = M.atomsOf(counts);
      var lost = Object.keys(a0).filter(function(el){ return a0[el] !== (a1[el] || 0); });
      var right = p.type === 'limiting' ? p.extra.after : p.extra.eq;
      var ok = keys.every(function(k){ return (right[k] || 0) === counts[k]; });
      if(ok){ fb('<span class="chem-mark ok">Correct</span> ' + p.why[0]); finish(true, p.why[0].replace(/<[^>]+>/g, '')); return; }
      var msg;
      if(lost.length) msg = 'Atoms are not conserved: ' + lost.map(function(el){ return el + ' (' + (a1[el] || 0) + ' after, ' + a0[el] + ' before)'; }).join(', ') + '. Every atom in the before box must appear in the after box.';
      else if(p.type === 'limiting'){
        var lim = Object.keys(before).filter(function(k){ return right[k] === 0 && before[k] > 0; })[0];
        msg = counts[lim] > 0 ? 'Atoms balance, but there is still ' + (NAMES[lim] || lim) + ' left. The reaction goes to completion: it runs until ' + (NAMES[lim] || lim) + ', the limiting reactant, is gone.'
          : 'Atoms balance, but too much reacted: with no ' + (NAMES[lim] || lim) + ' left, the reaction cannot go further, so the other reactant must have some left over in the coefficient ratio.';
        if(keys.some(function(k){ return before[k] === undefined && counts[k] !== right[k]; }) && counts[lim] === 0) msg = 'Atoms balance, but the products are not in the ratio of the coefficients. Count the reaction events: each one uses the reactants and makes the products exactly as the equation says.';
      } else {
        var q = counts.A2 * counts.B2 ? counts.AB * counts.AB / (counts.A2 * counts.B2) : Infinity;
        msg = !isFinite(q) ? 'Atoms balance, but a reactant is gone: that is complete reaction. At equilibrium some of every species remains.'
          : counts.AB === 0 ? 'Atoms balance, but nothing has reacted: Q = 0, far below K.'
          : 'Atoms balance, but Q = ' + M.fmt(q, 3) + ' is ' + (q < p.extra.K ? 'below' : 'above') + ' K = ' + M.fmt(p.extra.K, 3) + ': ' + (q < p.extra.K ? 'let more A₂ and B₂ react (each event turns one A₂ and one B₂ into 2 AB).' : 'undo some reaction events (each turns 2 AB back into one A₂ and one B₂).');
      }
      fb('<span class="chem-mark no">Not yet</span> ' + msg + ' <button type="button" class="ls-btn pb-show">Show the answer</button>');
      $('.pb-show').addEventListener('click', function(){ keys.forEach(function(k){ mine[k] = right[k] || 0; }); draw(); var sh = 'The answer: ' + p.why[0].replace(/^Right:\s*/, ''); fb('<span class="chem-mark no">Shown</span> ' + sh); finish(false, sh.replace(/<[^>]+>/g, '')); });
    }
    function task(){ return { kicker: 'Test yourself', title: 'Build the after box: ' + TITLE[p.type].toLowerCase(), todo: 'Add particles to your After box with the buttons below, then Check my box.' }; }
    fresh();
    return { task: task, shown: function(v){ var was = on; on = v; if(LS && was && !v && finished) LS.done(false, 'quiz'); } };
  }

  if(window.LevlKit2) boot();
  else {
    var up = (window.ApChemBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; document.head.appendChild(sc);
  }
})();
