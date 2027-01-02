/* Biogeochemical cycles trainer page (docs/apenv-spec.md section 6). OWNED BY
   THIS TOOL ONLY (builder T2). Mounts into #app with ApEnvTools.mount; the
   model is ApEnvMath.cycles (environmental-science/assets/tools/math/cycles.js),
   the content environmental-science/data/tools/cycles.json (served filtered as
   assets/tool-data/cycles.json).

   Job: see where an element is stored, what moves it, and what people change.

   Explore (tools v2, docs/tools-v2-apenv-cycles-brief.md; kit assets/course/tool-kit2.js): four tabs, one cycle
   each, on one landscape cut open. Follow the atom: it sits in a reservoir and the processes that can move it on are
   the labelled arrows; tap one and it travels there. The human actor on the picture (power plant, fertilizer,
   phosphate mine, well) switches a change on and the years run on the time bar. See explore() below.

   Test yourself: ApEnvTools.drill over the model's kinds (name the process,
   the nitrogen order, reservoirs, human changes, the carbon budget in GtC and
   ppm, residence time); each figure is the same landscape. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.cycles) return;
  var CY = M.cycles, esc = T.esc, SLUG = 'cycles';

  /* ------------------------------------------------------- numbers */
  function grp(x){ var s = String(x).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.'); }
  function amt(v){
    var a = Math.abs(v);
    if(a >= 1e8) return grp(Math.round(v / 1e6)) + ' million';
    if(a >= 1e6) return M.fmt(v / 1e6, 3) + ' million';
    if(a >= 100) return grp(Math.round(v));
    return M.fmt(v, 3);
  }
  function amountText(Y, r, v){
    if(Y.relative) return null;
    return amt(v) + ' ' + Y.unit;
  }
  function deltaText(Y, r, v){
    var d = v - r.amount;
    if(Math.abs(d) < (Y.relative ? 0.5 : Math.max(0.05, r.amount * 0.002))) return '';
    if(Y.relative) return (d > 0 ? '▲ +' : '▼ ') + M.fmt(d, 2) + '%';
    return (d > 0 ? '▲ +' : '▼ ') + amt(d).replace('-', '−');
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ------------------------------------------------------- the scene
     One landscape for every cycle: sky (0 to 0.42), land on the left with
     its soil band and a rock layer under everything, the sea on the right.
     Fixed illustration colours (sky, grass, soil, water), each with a dark
     theme twin through CSS classes. */
  function tree(x, y, s, dark){
    return '<g class="cy-tree" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')">' +
      '<path d="M-3 0 L-2.4 -22 L2.4 -22 L3 0Z" class="cy-trunk"/><path d="M0 -24 L-6 -30 M0 -20 L6 -27" class="cy-trunk-l"/>' +
      '<circle cx="-8" cy="-30" r="10" class="cy-leaf' + (dark ? ' d' : '') + '"/><circle cx="8" cy="-31" r="10" class="cy-leaf' + (dark ? ' d' : '') + '"/><circle cx="0" cy="-40" r="12" class="cy-leaf l"/></g>';
  }
  function pine(x, y, s){ return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><path d="M-2 0 V-8 H2 V0Z" class="cy-trunk"/><path d="M0 -40 L-11 -18 H-5 L-13 -6 H13 L5 -18 H11Z" class="cy-leaf d"/></g>'; }
  function cloud(x, y, s, cls){ return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')" class="' + (cls || 'cy-cloud') + '"><ellipse cx="0" cy="0" rx="26" ry="11"/><circle cx="-11" cy="-6" r="11"/><circle cx="7" cy="-10" r="14"/><circle cx="21" cy="-3" r="9"/></g>'; }
  function factory(x, y, s){
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><path d="M-22 0 V-16 L-12 -22 V-16 L-2 -22 V-16 L8 -22 V0Z" class="cy-bldg"/><rect x="10" y="-38" width="7" height="38" class="cy-bldg d"/><rect x="-18" y="-10" width="5" height="5" class="cy-win"/><rect x="-8" y="-10" width="5" height="5" class="cy-win"/>' +
      '<g class="cy-smoke"><circle cx="14" cy="-44" r="5"/><circle cx="20" cy="-52" r="7"/><circle cx="28" cy="-62" r="9"/></g></g>';
  }
  function scene(cy, W, H, on){
    var sea = H * 0.47, landX = W * 0.62, soilB = H * 0.74, rockT = H * 0.8, out = [];
    out.push('<rect class="cy-sky" x="0" y="0" width="' + W + '" height="' + (sea + 4) + '"/>');
    // sun
    var sx = W * 0.86, sy = H * 0.1, sr = Math.min(W, H) * 0.045;
    out.push('<g class="cy-sun">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function(a){ var r = a * Math.PI / 180; return '<path d="M' + (sx + Math.cos(r) * sr * 1.35).toFixed(1) + ' ' + (sy + Math.sin(r) * sr * 1.35).toFixed(1) + ' L' + (sx + Math.cos(r) * sr * 1.8).toFixed(1) + ' ' + (sy + Math.sin(r) * sr * 1.8).toFixed(1) + '"/>'; }).join('') + '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr.toFixed(1) + '"/></g>');
    out.push(cloud(W * 0.24, H * 0.1, W / 900) + cloud(W * 0.66, H * 0.16, W / 1100));
    // rock layer under everything, with strata
    out.push('<rect class="cy-rock" x="0" y="' + rockT.toFixed(1) + '" width="' + W + '" height="' + (H - rockT).toFixed(1) + '"/>');
    for(var i = 1; i < 4; i++) out.push('<path class="cy-strata" d="M0 ' + (rockT + (H - rockT) * i / 4).toFixed(1) + ' Q' + (W * 0.3) + ' ' + (rockT + (H - rockT) * i / 4 - 6).toFixed(1) + ' ' + (W * 0.6) + ' ' + (rockT + (H - rockT) * i / 4 + 3).toFixed(1) + ' T' + W + ' ' + (rockT + (H - rockT) * i / 4).toFixed(1) + '"/>');
    // ocean: water from sea level to the rock, a sloping sea floor
    out.push('<path class="cy-sea" d="M' + (landX - W * 0.04).toFixed(1) + ' ' + sea.toFixed(1) + ' L' + W + ' ' + sea.toFixed(1) + ' L' + W + ' ' + rockT.toFixed(1) + ' L' + (landX + W * 0.08).toFixed(1) + ' ' + rockT.toFixed(1) + ' Z"/>');
    out.push('<path class="cy-wave" d="' + (function(){ var d = '', n = 7, x0 = landX + W * 0.02, w = (W - x0) / n; for(var k = 0; k < n; k++) d += 'M' + (x0 + k * w).toFixed(1) + ' ' + (sea + 8).toFixed(1) + ' q' + (w / 4).toFixed(1) + ' -5 ' + (w / 2).toFixed(1) + ' 0 t' + (w / 2).toFixed(1) + ' 0 '; return d; })() + '"/>');
    // land: a hill surface, soil band below it
    var surf = 'M0 ' + (sea - H * 0.05).toFixed(1) + ' C' + (W * 0.12) + ' ' + (sea - H * 0.11).toFixed(1) + ' ' + (W * 0.3) + ' ' + (sea - H * 0.02).toFixed(1) + ' ' + (W * 0.42) + ' ' + (sea - H * 0.04).toFixed(1) + ' S' + (landX - W * 0.05) + ' ' + (sea - H * 0.01).toFixed(1) + ' ' + (landX + W * 0.06).toFixed(1) + ' ' + (sea + 3).toFixed(1);
    out.push('<path class="cy-soil" d="' + surf + ' L' + (landX + W * 0.08).toFixed(1) + ' ' + rockT.toFixed(1) + ' L0 ' + rockT.toFixed(1) + 'Z"/>');
    out.push('<path class="cy-grass" d="' + surf + ' L' + (landX + W * 0.06).toFixed(1) + ' ' + (sea + 9).toFixed(1) + ' C' + (landX - W * 0.05) + ' ' + (sea + 6).toFixed(1) + ' ' + (W * 0.3) + ' ' + (sea + 4).toFixed(1) + ' 0 ' + (sea + 2 - H * 0.05).toFixed(1) + 'Z"/>');
    // roots in the soil
    out.push('<path class="cy-root" d="M' + (W * 0.1) + ' ' + (sea - H * 0.03).toFixed(1) + ' q-6 20 4 34 M' + (W * 0.1) + ' ' + (sea - H * 0.03).toFixed(1) + ' q10 16 2 30 M' + (W * 0.31) + ' ' + (sea - H * 0.01).toFixed(1) + ' q-8 18 2 30"/>');
    // per cycle decorations
    var s = W / 820;
    if(cy === 'carbon'){
      out.push(tree(W * 0.08, sea - H * 0.06, 1.25 * s) + tree(W * 0.3, sea - H * 0.02, 1.05 * s, true) + pine(W * 0.38, sea - H * 0.03, 1.1 * s));
      if(on.fuel || on.forest || true) out.push(factory(W * 0.5, sea - H * 0.02, 1.15 * s));
      // coal and oil seams
      out.push('<path class="cy-coal" d="M' + (W * 0.22) + ' ' + (rockT + 8) + ' h' + (W * 0.24) + ' l-8 10 h' + (-W * 0.22) + 'Z"/><ellipse class="cy-oil" cx="' + (W * 0.47) + '" cy="' + (H * 0.93) + '" rx="' + (W * 0.06) + '" ry="' + (H * 0.025) + '"/>');
      // shells on the sea floor (limestone)
      for(var k = 0; k < 5; k++) out.push('<path class="cy-shell" d="M' + (W * (0.72 + k * 0.05)).toFixed(1) + ' ' + (rockT - 1) + ' a5 5 0 0 1 10 0Z"/>');
      if(on.forest) out.push('<g class="cy-stump"><rect x="' + (W * 0.2) + '" y="' + (sea - H * 0.06) + '" width="' + (8 * s) + '" height="' + (8 * s) + '"/><rect x="' + (W * 0.25) + '" y="' + (sea - H * 0.05) + '" width="' + (8 * s) + '" height="' + (7 * s) + '"/></g>');
      if(on.trees) out.push(tree(W * 0.22, sea - H * 0.045, 0.7 * s) + tree(W * 0.255, sea - H * 0.04, 0.6 * s));
    } else if(cy === 'nitrogen'){
      out.push(tree(W * 0.08, sea - H * 0.06, 1.1 * s));
      // a legume with nodules
      var lx = W * 0.26, ly = sea - H * 0.035;
      out.push('<g class="cy-legume"><path d="M' + lx + ' ' + ly + ' v-' + (34 * s) + '" class="cy-stem"/>' + [0, 1, 2].map(function(j){ return '<ellipse cx="' + (lx + (j % 2 ? 9 : -9) * s) + '" cy="' + (ly - (12 + j * 9) * s) + '" rx="' + (8 * s) + '" ry="' + (4 * s) + '" class="cy-leaf"/>'; }).join('') +
        '<path d="M' + lx + ' ' + ly + ' q-10 18 -2 34 M' + lx + ' ' + ly + ' q12 14 6 30" class="cy-root"/>' + [[-6, 14], [3, 24], [8, 12], [-3, 28]].map(function(n){ return '<circle cx="' + (lx + n[0] * s) + '" cy="' + (ly + n[1] * s) + '" r="' + (3.2 * s) + '" class="cy-nodule"/>'; }).join('') + '</g>');
      // a field of crops and a fertilizer bag when on
      for(var c = 0; c < 6; c++) out.push('<path class="cy-crop" d="M' + (W * (0.36 + c * 0.03)).toFixed(1) + ' ' + (sea - H * 0.03).toFixed(1) + ' v-' + (16 * s) + ' m0 4 l-5 -5 m5 9 l5 -5"/>');
      if(on.fert) out.push('<g transform="translate(' + (W * 0.55) + ' ' + (sea - H * 0.03) + ') scale(' + s + ')"><path d="M-10 0 L-12 -26 Q0 -30 12 -26 L10 0Z" class="cy-bag"/><text x="0" y="-9" text-anchor="middle" class="cy-bag-t">N</text></g>');
      // lightning
      out.push('<path class="cy-bolt" d="M' + (W * (W < 600 ? 0.6 : 0.66)) + ' ' + (H * 0.18) + ' l-10 22 h9 l-8 22 l20 -28 h-9 l8 -16z"/>');
      if(on.flood) out.push('<path class="cy-puddle" d="M' + (W * 0.36) + ' ' + (sea - H * 0.015) + ' q' + (W * 0.08) + ' 8 ' + (W * 0.16) + ' 0 z"/>');
    } else if(cy === 'phosphorus'){
      out.push(tree(W * 0.08, sea - H * 0.06, 1.1 * s) + tree(W * 0.34, sea - H * 0.03, 0.9 * s, true));
      // a rock outcrop weathering
      out.push('<path class="cy-outcrop" d="M' + (W * 0.44) + ' ' + (sea - H * 0.02) + ' l' + (14 * s) + ' -' + (30 * s) + ' l' + (12 * s) + ' ' + (8 * s) + ' l' + (16 * s) + ' -' + (12 * s) + ' l' + (14 * s) + ' ' + (34 * s) + 'z"/>');
      // a cow (animals hold phosphorus in bones)
      out.push('<g transform="translate(' + (W * 0.22) + ' ' + (sea - H * 0.045) + ') scale(' + (0.9 * s) + ')"><ellipse cx="0" cy="-12" rx="16" ry="9" class="cy-cow"/><circle cx="18" cy="-16" r="6" class="cy-cow"/><path d="M-10 -4 v8 M-4 -4 v8 M6 -4 v8 M12 -4 v8" class="cy-cow-l"/><circle cx="-4" cy="-14" r="3.5" class="cy-cow-s"/><circle cx="6" cy="-9" r="2.8" class="cy-cow-s"/></g>');
      if(on.mine) out.push('<g transform="translate(' + (W * 0.12) + ' ' + (rockT - 4) + ') scale(' + s + ')"><path d="M-14 0 L0 -18 L14 0Z" class="cy-mine"/><text x="0" y="-4" text-anchor="middle" class="cy-bag-t">P</text></g>');
      if(on.sewage) out.push('<g transform="translate(' + (W * 0.56) + ' ' + (sea - H * 0.01) + ') scale(' + s + ')"><rect x="-10" y="-10" width="20" height="8" rx="4" class="cy-pipe"/></g>');
      if(on.erode) out.push('<path class="cy-mud" d="M' + (W * 0.5) + ' ' + (sea - 2) + ' q' + (W * 0.1) + ' 14 ' + (W * 0.22) + ' 10"/>');
    } else {
      // water: snowy mountain with a glacier, a lake, a well
      var mx = W * 0.14, my = sea - H * 0.05;
      out.push('<path class="cy-mtn" d="M' + (mx - 70 * s) + ' ' + my + ' L' + mx + ' ' + (my - 120 * s) + ' L' + (mx + 80 * s) + ' ' + my + 'Z"/><path class="cy-snow" d="M' + (mx - 26 * s) + ' ' + (my - 76 * s) + ' L' + mx + ' ' + (my - 120 * s) + ' L' + (mx + 30 * s) + ' ' + (my - 74 * s) + ' l-12 8 l-10 -8 l-10 10 z"/>');
      out.push('<ellipse class="cy-lake" cx="' + (W * 0.47) + '" cy="' + (sea - H * 0.02) + '" rx="' + (W * 0.07) + '" ry="' + (H * 0.018) + '"/>');
      out.push(tree(W * 0.3, sea - H * 0.025, 0.9 * s, true) + pine(W * 0.35, sea - H * 0.03, s));
      // aquifer: a lens of water-filled rock
      out.push('<path class="cy-aquifer" d="M' + (W * 0.06) + ' ' + (H * 0.84) + ' Q' + (W * 0.3) + ' ' + (H * 0.8) + ' ' + (W * 0.6) + ' ' + (H * 0.85) + ' Q' + (W * 0.32) + ' ' + (H * 0.97) + ' ' + (W * 0.06) + ' ' + (H * 0.84) + 'Z"/>');
      if(on.pump) out.push('<path class="cy-well" d="M' + (W * 0.24) + ' ' + (sea - H * 0.03) + ' V' + (H * 0.86) + '"/><rect class="cy-bldg" x="' + (W * 0.24 - 6) + '" y="' + (sea - H * 0.03 - 10) + '" width="12" height="10"/>');
      if(on.pave) out.push('<rect class="cy-pave" x="' + (W * 0.38) + '" y="' + (sea - H * 0.03) + '" width="' + (W * 0.2) + '" height="' + (5 * s) + '"/>' + '<rect class="cy-bldg" x="' + (W * 0.4) + '" y="' + (sea - H * 0.03 - 26 * s) + '" width="' + (14 * s) + '" height="' + (26 * s) + '"/><rect class="cy-bldg d" x="' + (W * 0.43) + '" y="' + (sea - H * 0.03 - 38 * s) + '" width="' + (12 * s) + '" height="' + (38 * s) + '"/>');
      // rain from a cloud over the land
      out.push(cloud(W * 0.3, H * 0.2, W / 900, 'cy-cloud rain') + '<path class="cy-rain" d="' + [0, 1, 2, 3, 4].map(function(j){ return 'M' + (W * 0.27 + j * 8 * s) + ' ' + (H * 0.24) + ' l-4 12'; }).join(' ') + '"/>');
    }
    return out.join('');
  }

  /* ------------------------------------------ reservoirs and arrows */
  /* Text width in svg units: measured with the page's font when there is a
     canvas (so every card fits its text), else estimated. */
  var tctx = null, FONT = null;
  function textW(s, size, weight){
    try{
      if(!tctx){ tctx = document.createElement('canvas').getContext('2d'); FONT = (getComputedStyle(document.documentElement).getPropertyValue('--font-ui') || 'sans-serif').trim() || 'sans-serif'; }
      tctx.font = (weight || 800) + ' ' + size + 'px ' + FONT;
      return tctx.measureText(String(s)).width;
    }catch(e){ return String(s).length * size * 0.6; }
  }
  /* Hand-made layouts (fractions of the scene) for a desktop stage (D) and
     a phone's portrait stage (P), and a route for every process: it leaves
     its source card from one side ([side, offset along that side, -1 to 1])
     and enters its target from another, through optional via points, so no
     two arrows cross where that can be avoided and each label has room
     beside its own arrow. */
  var LAYOUT = {
    carbon: {
      D: { atm: [0.5, 0.1], plants: [0.17, 0.32], soil: [0.2, 0.62], fossil: [0.42, 0.9], ocean: [0.8, 0.6], rock: [0.78, 0.9] },
      P: { atm: [0.5, 0.08], plants: [0.2, 0.3], soil: [0.2, 0.6], fossil: [0.27, 0.91], ocean: [0.79, 0.62], rock: [0.74, 0.91] },
      R: {
        photo: { f: ['l', -0.3], t: ['t', -0.5] }, plant: { f: ['l', 0.4], t: ['t', 0.05] },
        resp: { f: ['r', -0.5], t: ['b', -0.75] }, clear: { f: ['r', 0.3], t: ['b', -0.48] },
        death: { f: ['b', 0], t: ['t', -0.2] }, decomp: { f: ['r', -0.2], t: ['b', -0.18] },
        burn: { f: ['t', 0.3], t: ['b', 0.12] }, burial: { f: ['b', 0], t: ['l', 0] },
        uptake: { f: ['b', 0.45], t: ['t', -0.45] }, release: { f: ['t', 0.05], t: ['b', 0.8] },
        sediment: { f: ['b', 0], t: ['t', 0] }, volcano: { f: ['r', 0], t: ['b', 0.95], via: [[0.975, 0.62], [0.965, 0.34], [0.74, 0.27]] }
      },
      RP: {
        burn: { f: ['r', 0], t: ['b', 0.2], via: [[0.5, 0.78]] }, decomp: { f: ['r', -0.4], t: ['b', -0.2] },
        clear: { f: ['b', 0.75], t: ['b', -0.5], via: [[0.43, 0.22]] }, plant: { f: ['l', 0.5], t: ['t', 0.3] },
        volcano: { f: ['r', 0], t: ['r', 0.3], via: [[0.975, 0.62], [0.975, 0.34], [0.84, 0.24]] }
      }
    },
    nitrogen: {
      D: { n2: [0.5, 0.09], org: [0.33, 0.3], dead: [0.21, 0.53], nh4: [0.31, 0.75], no3: [0.62, 0.58], water: [0.86, 0.73] },
      P: { n2: [0.5, 0.08], org: [0.33, 0.28], dead: [0.33, 0.5], nh4: [0.33, 0.74], no3: [0.77, 0.56], water: [0.76, 0.85] },
      R: {
        fix: { f: ['l', 0], t: ['l', 0], via: [[0.04, 0.2], [0.04, 0.66]] },
        light: { f: ['b', -0.1], t: ['t', -0.6] }, haber: { f: ['b', 0.35], t: ['t', -0.12] },
        denit: { f: ['t', 0.55], t: ['b', 0.75] }, wdenit: { f: ['r', 0], t: ['r', 0], via: [[0.965, 0.55], [0.965, 0.2]] },
        nitr: { f: ['r', 0], t: ['b', -0.5] }, assim: { f: ['l', 0], t: ['b', 0.6] },
        waste: { f: ['b', -0.4], t: ['t', 0.3] }, ammon: { f: ['b', 0], t: ['t', -0.2] },
        leach: { f: ['b', 0.3], t: ['t', 0] }
      },
      RP: {
        denit: { f: ['t', 0.5], t: ['b', 0.6] }, light: { f: ['b', -0.2], t: ['t', -0.6] },
        wdenit: { f: ['r', 0], t: ['b', 0.95], via: [[0.95, 0.62], [0.95, 0.32]] }
      }
    },
    phosphorus: {
      D: { rock: [0.2, 0.9], soil: [0.44, 0.62], org: [0.2, 0.3], ocean: [0.8, 0.6], sed: [0.8, 0.9] },
      P: { rock: [0.26, 0.91], soil: [0.4, 0.62], org: [0.28, 0.3], ocean: [0.78, 0.6], sed: [0.76, 0.91] },
      R: {
        weather: { f: ['t', 0.5], t: ['b', 0] }, mine: { f: ['t', -0.3], t: ['l', 0.2] },
        assim: { f: ['t', -0.6], t: ['b', 0.5] }, decomp: { f: ['r', 0], t: ['t', 0.1] },
        runoff: { f: ['r', 0], t: ['l', 0] }, sediment: { f: ['b', 0], t: ['t', 0] },
        uplift: { f: ['l', 0], t: ['r', 0] }, sewage: { f: ['t', 0.4], t: ['t', -0.4], via: [[0.55, 0.22]] }
      }
    },
    water: {
      D: { atm: [0.5, 0.1], ice: [0.13, 0.15], soil: [0.18, 0.6], lakes: [0.48, 0.6], ground: [0.36, 0.9], ocean: [0.82, 0.62] },
      P: { atm: [0.66, 0.085], ice: [0.2, 0.2], soil: [0.22, 0.55], lakes: [0.5, 0.74], ground: [0.3, 0.92], ocean: [0.8, 0.6] },
      R: {
        et: { f: ['t', -0.1], t: ['l', 0.25] }, lprecip: { f: ['b', -0.6], t: ['t', 0.6] },
        oprecip: { f: ['b', 0.6], t: ['t', -0.6] }, evap: { f: ['t', -0.1], t: ['r', 0.25] },
        runoff: { f: ['r', 0.3], t: ['l', 0] }, infil: { f: ['b', 0.4], t: ['t', -0.6] }, pump: { f: ['l', 0], t: ['b', -0.3] },
        seep: { f: ['t', 0.4], t: ['b', -0.3] }, rivers: { f: ['r', 0], t: ['l', 0] },
        melt: { f: ['t', 0.3], t: ['r', 0], via: [[0.3, 0.018], [0.975, 0.03], [0.975, 0.5]] }
      },
      RP: {
        pump: { f: ['t', -0.85], t: ['b', -0.75] }, runoff: { f: ['r', 0.5], t: ['l', 0] }, rivers: { f: ['t', 0.7], t: ['b', -0.5] },
        evap: { f: ['t', 0.6], t: ['b', 0.8] }, oprecip: { f: ['b', 0.35], t: ['t', -0.3] },
        melt: { f: ['t', -0.6], t: ['b', 0.6], via: [[0.03, 0.12], [0.03, 0.975], [0.86, 0.975]] }
      }
    }
  };
  function cardSize(phone){ return phone ? { w: 104, h: 46 } : { w: 140, h: 50 }; }
  function cardFont(phone){ return { n: phone ? 13 : 14, a: phone ? 11.5 : 12.5 }; }
  /* The widest second line a card can show: its amount with a change, or
     what it holds. Measured once per card, so a card does not jump while
     the years run. */
  function cardWidth(cy, r, phone, v){
    var Y = CY.CYCLES[cy], f = cardFont(phone), cs = cardSize(phone);
    v = v == null ? r.amount : v;
    var at = amountText(Y, r, v), d = deltaText(Y, r, v);
    var line2 = at ? textW(at, f.a, 700) + (d ? textW(' ' + d, f.a, 900) + 4 : 0) : d ? textW(d, f.a, 900) : textW(r.what, f.a, 700);
    return Math.ceil(Math.max(cs.w, textW(r.name, f.n, 900), line2) + (phone ? 18 : 24));
  }
  function layout(cy, W, H, pools){
    pools = pools || {};
    var Y = CY.CYCLES[cy], phone = W < 600, cs = cardSize(phone), L = LAYOUT[cy] || {}, A = (phone ? L.P : L.D) || {}, pos = {};
    Y.reservoirs.forEach(function(r){
      var at = A[r.id] || r.at, w = cardWidth(cy, r, phone, pools[r.id]), x = at[0] * W, y = at[1] * H;
      x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
      y = Math.max(cs.h / 2 + 4, Math.min(H - cs.h / 2 - 4, y));
      pos[r.id] = { x: x, y: y, w: w, h: cs.h };
    });
    return pos;
  }
  var NORM = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] };
  function port(b, spec, gap){
    var s = spec[0], o = spec[1] || 0, n = NORM[s];
    var x = s === 'l' ? b.x - b.w / 2 : s === 'r' ? b.x + b.w / 2 : b.x + o * b.w / 2 * 0.9;
    var y = s === 't' ? b.y - b.h / 2 : s === 'b' ? b.y + b.h / 2 : b.y + o * b.h / 2 * 0.8;
    return { p: [x + n[0] * gap, y + n[1] * gap], n: n };
  }
  /* A routed path: cubic segments through the via points, leaving and
     entering the cards square to their sides; sampled by length so labels
     and particles can sit at any fraction along it. */
  function route(a, b, R, W, H){
    var s = port(a, R.f, 3), e = port(b, R.t, 6), pts = [s.p].concat((R.via || []).map(function(v){ return [v[0] * W, v[1] * H]; })).concat([e.p]);
    var tan = pts.map(function(p, i){
      if(i === 0) return s.n;
      if(i === pts.length - 1) return [-e.n[0], -e.n[1]];
      var dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      return [dx / L, dy / L];
    });
    var S = [], d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for(var i = 0; i + 1 < pts.length; i++){
      var P0 = pts[i], P3 = pts[i + 1], L = Math.sqrt(Math.pow(P3[0] - P0[0], 2) + Math.pow(P3[1] - P0[1], 2)), k = Math.min(L * 0.42, 60);
      var P1 = [P0[0] + tan[i][0] * k, P0[1] + tan[i][1] * k], P2 = [P3[0] - tan[i + 1][0] * k, P3[1] - tan[i + 1][1] * k];
      d += 'C' + [P1, P2, P3].map(function(q){ return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
      for(var j = i ? 1 : 0; j <= 30; j++){ var u = j / 30, v = 1 - u; S.push([v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]); }
    }
    var cum = [0];
    for(i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.sqrt(Math.pow(S[i][0] - S[i - 1][0], 2) + Math.pow(S[i][1] - S[i - 1][1], 2)));
    var total = cum[cum.length - 1] || 1;
    function at(f){
      var L0 = Math.max(0, Math.min(1, f)) * total, lo = 0, hi = cum.length - 1;
      while(hi - lo > 1){ var m = (lo + hi) >> 1; if(cum[m] < L0) lo = m; else hi = m; }
      var u = (L0 - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      return [S[lo][0] + (S[hi][0] - S[lo][0]) * u, S[lo][1] + (S[hi][1] - S[lo][1]) * u];
    }
    return { at: at, d: d, pts: S, len: total };
  }
  function widthOf(f, phone){ if(!(f > 0)) return phone ? 2 : 2.5; return Math.max(phone ? 2 : 2.5, Math.min(phone ? 8 : 11, (phone ? 1.6 : 2) * Math.log10(f * 10 + 1) + 1)); }

  function draw(cy, o){
    var Y = CY.CYCLES[cy], W = o.W, H = o.H, phone = W < 600, pools = o.pools || {}, pos = layout(cy, W, H, pools), out = [], on = o.on || {}, flux = o.flux || {};
    out.push(scene(cy, W, H, on));
    // arrows
    var cvs = {};
    var procs = Y.processes.filter(function(p){ return !p.human || isOn(Y, on, p.id); });
    procs.forEach(function(p){
      var a = pos[p.from], b = pos[p.to], R = (phone && (LAYOUT[cy].RP || {})[p.id]) || (LAYOUT[cy].R || {})[p.id] || { f: ['b', 0], t: ['t', 0] };
      var cv = route(a, b, R, W, H); cvs[p.id] = cv;
      var f = flux[p.id] != null ? flux[p.id] : p.flux, sel = o.sel === p.id, dim = o.sel && !sel;
      out.push('<path class="cy-arrow' + (p.human ? ' human' : '') + (p.slow ? ' slow' : '') + (sel ? ' is-sel' : '') + (dim ? ' is-dim' : '') + (o.ask === p.id ? ' is-ask' : '') + '" d="' + cv.d + '" stroke-width="' + widthOf(f, phone).toFixed(1) + '" marker-end="url(#' + o.mk + (p.human ? '-h' : sel || o.ask === p.id ? '-s' : '') + ')"/>');
    });
    // particles go under the labels and cards
    out.push('<g class="cy-fx" aria-hidden="true"></g>');
    // labels on the arrows: the name on desktop, a number badge on a phone
    // (or the nitrogen order); the selected process always by name. Each
    // label takes the spot along its arrow that overlaps least with the
    // cards and the labels already placed.
    var placed = Y.reservoirs.map(function(r){ var b = pos[r.id]; return [b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.x + b.w / 2 + 2, b.y + b.h / 2 + 2]; });
    var sr = Math.min(W, H) * 0.045 * 1.8; placed.push([W * 0.86 - sr, H * 0.1 - sr, W * 0.86 + sr, H * 0.1 + sr]);
    if(o.interactive) placed.push([W - (phone ? 64 : 60), H - (phone ? 64 : 60), W, H]); // the stage's Enlarge button
    function overlap(a, b){ var w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
    var order = procs.map(function(p, i){ return { p: p, i: i }; }).sort(function(a, b){ return (b.p.id === o.sel || b.p.id === o.ask) - (a.p.id === o.sel || a.p.id === o.ask); });
    var NUM = numbered(cy).num;
    var TRY = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.2, 0.8, 0.14, 0.86];
    order.forEach(function(e){
      var p = e.p, i = e.i, cv = cvs[p.id], sel = o.sel === p.id, dim = o.sel && !sel, ask = o.ask === p.id;
      if(o.hideLabels && !sel && !ask) return;
      var label = ask && o.hideName ? '?' : p.n ? p.n + '. ' + p.name : p.name;
      // pass 3 (Explore): the arrows carry a dot to tap, not their names; the
      // name shows on the one tapped. The nitrogen order keeps its numbers,
      // and a change the student switched on keeps its name.
      var dot = o.quiet && !sel && !ask && !p.human;
      if(dot) label = p.n ? String(p.n) : '';
      // on a phone a short name, not a bare number (tool-audit: process
      // markers were 20 px numbers with their names in a list below)
      if(phone && !sel && !ask && !dot) label = p.human ? (PHONE_HUMAN[p.id] || p.name.split(' ')[0]) : o.interactive ? ((PHONE_NAME[cy] || {})[p.id] || p.name) : String(NUM[p.id]);
      var fs = phone ? 12 : 12.5, tw = Math.max(textW(label, fs, 800) + 14, fs + 9), th = fs + 9;
      var pref = (LABEL_T[cy] || {})[p.id], tries = pref ? [pref].concat(TRY) : TRY, best = null;
      tries.forEach(function(tt){
        var m0 = cv.at(tt), m1 = cv.at(Math.min(1, tt + 0.02)), dx = m1[0] - m0[0], dy = m1[1] - m0[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        // on the arrow, or just beside it (either side)
        [0, 1, -1].forEach(function(side){
          var off = side ? (Math.abs(dy / L) * tw / 2 + Math.abs(dx / L) * th / 2 + 5) : 0;
          var m = [m0[0] - dy / L * off * side, m0[1] + dx / L * off * side], r = [m[0] - tw / 2, m[1] - th / 2, m[0] + tw / 2, m[1] + th / 2];
          var sc = placed.reduce(function(s, q){ return s + overlap(r, q); }, 0) * 4 + Math.abs(tt - 0.5) * 20 + (side ? 30 : 0) + (r[0] < 2 || r[2] > W - 2 || r[1] < 2 || r[3] > H - 2 ? 1e6 : 0);
          procs.forEach(function(q){ if(q.id === p.id) return; cvs[q.id].pts.forEach(function(pt){ if(pt[0] > r[0] - 3 && pt[0] < r[2] + 3 && pt[1] > r[1] - 3 && pt[1] < r[3] + 3) sc += 400; }); });
          if(!best || sc < best.sc) best = { sc: sc, m: m, r: r };
        });
      });
      placed.push(best.r);
      var m = best.m;
      out.push('<g class="cy-plabel' + (dot ? ' is-dot' : '') + (sel ? ' is-sel' : '') + (dim ? ' is-dim' : '') + (p.human ? ' human' : '') + (ask ? ' is-ask' : '') + '" data-p="' + p.id + '"' + (o.interactive ? ' role="button" tabindex="0" aria-pressed="' + sel + '" aria-label="' + esc(p.name + ': ' + rName(cy, p.from) + ' to ' + rName(cy, p.to)) + '"' : '') + '>' +
        '<rect x="' + (m[0] - tw / 2).toFixed(1) + '" y="' + (m[1] - th / 2).toFixed(1) + '" width="' + tw.toFixed(1) + '" height="' + th + '" rx="' + (th / 2) + '"/>' +
        '<text x="' + m[0].toFixed(1) + '" y="' + (m[1] + fs * 0.36).toFixed(1) + '" text-anchor="middle">' + esc(label) + '</text></g>');
    });
    // reservoir cards
    Y.reservoirs.forEach(function(r){
      var b = pos[r.id], v = pools[r.id] != null ? pools[r.id] : r.amount, d = deltaText(Y, r, v), at = amountText(Y, r, v);
      var hl = o.sel && (Y.processes.filter(function(p){ return p.id === o.sel; })[0] || {});
      var role = hl && (hl.from === r.id ? ' is-from' : hl.to === r.id ? ' is-to' : '');
      var cf = cardFont(phone), fsN = cf.n, fsA = cf.a;
      out.push('<g class="cy-res' + (role || '') + '" data-r="' + r.id + '">' +
        '<rect class="cy-card" x="' + (b.x - b.w / 2).toFixed(1) + '" y="' + (b.y - b.h / 2).toFixed(1) + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>' +
        '<text class="cy-res-n" x="' + b.x.toFixed(1) + '" y="' + (b.y - b.h / 2 + fsN + 5).toFixed(1) + '" text-anchor="middle">' + esc(r.name) + '</text>' +
        '<text class="cy-res-a" x="' + b.x.toFixed(1) + '" y="' + (b.y + b.h / 2 - 8).toFixed(1) + '" text-anchor="middle">' + (o.hideAmounts ? esc(r.what) : at ? esc(at) + (d ? ' <tspan class="cy-d ' + (/▲/.test(d) ? 'up' : 'dn') + '">' + esc(d) + '</tspan>' : '') : d ? '<tspan class="cy-d ' + (/▲/.test(d) ? 'up' : 'dn') + '">' + esc(d) + '</tspan>' : esc(r.what)) + '</text></g>');
    });
    return { svg: out.join(''), curves: cvs, pos: pos };
  }
  /* Every natural process has one number, the same on the picture (on a
     phone) and on its dock chip: the nitrogen processes 1 to 5 in the
     exam's order, then the rest. */
  function numbered(cy){
    var ps = CY.CYCLES[cy].processes.filter(function(p){ return !p.human; });
    if(cy === 'nitrogen') ps = ps.slice().sort(function(a, b){ return (a.n || 9) - (b.n || 9); });
    var m = {}; ps.forEach(function(p, i){ m[p.id] = i + 1; });
    return { list: ps, num: m };
  }
  function isOn(Y, on, pid){ return Y.changes.some(function(c){ return on[c.id] && c.proc === pid; }); }
  function rName(cy, id){ return CY.res(cy, id).name.toLowerCase(); }
  function defs(mk){
    var m = function(id, cls, sz){ return '<marker id="' + mk + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="' + sz + '" markerHeight="' + sz + '" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 L2.5 5z" class="' + cls + '"/></marker>'; };
    return '<defs>' + m('', 'cy-head', 15) + m('-s', 'cy-head s', 18) + m('-h', 'cy-head h', 16) + '</defs>';
  }
  var PHONE_NAME = {
    carbon: { photo: 'Photosynthesis', resp: 'Respiration', death: 'Litter', decomp: 'Decay', uptake: 'Uptake', release: 'Release', sediment: 'Shells', volcano: 'Volcanoes', burial: 'Burial' },
    nitrogen: { fix: '1 Fixation', nitr: '2 Nitrification', assim: '3 Assimilation', ammon: '4 Ammonification', denit: '5 Denitrification', waste: 'Waste', light: 'Lightning', leach: 'Leaching', wdenit: 'Denitrification' },
    phosphorus: { weather: 'Weathering', assim: 'Uptake', decomp: 'Decay', runoff: 'Runoff', sediment: 'Settling', uplift: 'Uplift' },
    water: { evap: 'Evaporation', oprecip: 'Rain (sea)', lprecip: 'Rain (land)', et: 'Transpiration', runoff: 'Runoff', infil: 'Infiltration', seep: 'Seepage', rivers: 'Rivers' }
  };
  var PHONE_HUMAN = { burn: 'Burn', clear: 'Clear', plant: 'Plant', haber: 'Fertilizer', mine: 'Mine', sewage: 'Sewage', melt: 'Melt', pump: 'Pump' };
  var LABEL_T = { nitrogen: { fix: 0.62, wdenit: 0.55 }, carbon: { volcano: 0.55 }, water: { melt: 0.45 } };
  var mkN = 0;

  /* --------------------------------------------------------- mount */
  T.mount(SLUG, function(app, data){
    var ex = null;
    T.modes(app, { slug: SLUG,
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.active(m === 'explore'); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ------------------------------------------------------- explore (tools v2) */
  /* docs/tools-v2-apenv-cycles-brief.md. Four tabs, one cycle each, on one landscape cut open (sky, forest and field,
     soil, rock, the ocean and its floor). The main control is the atom: it sits in a reservoir, and the processes that
     can move it on from there are the only labelled arrows (two or three at a time); tap one and the atom travels
     along it to the next reservoir, where the next choices appear. Every other process of the cycle is a quiet line
     underneath, so the network shows without a wall of labels. A quiet second control is the human actor drawn on the
     picture (a power plant, a fertilizer sack, a phosphate mine, a well): tapping it switches the change on, the
     years run on the time bar, and the reservoirs change by the model's own numbers (ApEnvMath.cycles.simulate). */
  var EL = { carbon: 'C', nitrogen: 'N', phosphorus: 'P', water: 'H₂O' };
  var START = { carbon: 'atm', nitrogen: 'n2', phosphorus: 'rock', water: 'ocean' };
  var ACTOR = { carbon: 'fuel', nitrogen: 'fert', phosphorus: 'mine', water: 'pump' };
  var ACTOR_NAME = { carbon: 'Burn fossil fuels', nitrogen: 'Add fertilizer', phosphorus: 'Mine phosphate', water: 'Pump groundwater' };
  var POS = {
    carbon: { atm: [0.5, 0.085], plants: [0.15, 0.25], soil: [0.2, 0.56], fossil: [0.31, 0.86], ocean: [0.8, 0.6], rock: [0.82, 0.93] },
    nitrogen: { n2: [0.5, 0.085], org: [0.15, 0.25], dead: [0.13, 0.52], nh4: [0.27, 0.7], no3: [0.45, 0.56], water: [0.82, 0.62] },
    phosphorus: { rock: [0.13, 0.9], soil: [0.36, 0.54], org: [0.15, 0.25], ocean: [0.8, 0.58], sed: [0.8, 0.9] },
    water: { atm: [0.5, 0.085], ice: [0.13, 0.2], soil: [0.2, 0.55], lakes: [0.44, 0.47], ground: [0.32, 0.84], ocean: [0.8, 0.62] }
  };
  // phones (a tall picture): the same places, moved so the cards never touch
  var POSP = {
    carbon: { atm: [0.5, 0.07], plants: [0.22, 0.26], soil: [0.24, 0.56], fossil: [0.3, 0.88], ocean: [0.77, 0.64], rock: [0.72, 0.95] },
    nitrogen: { n2: [0.5, 0.07], org: [0.26, 0.24], dead: [0.24, 0.47], nh4: [0.3, 0.66], no3: [0.64, 0.56], water: [0.76, 0.8] },
    phosphorus: { rock: [0.25, 0.9], soil: [0.4, 0.56], org: [0.25, 0.25], ocean: [0.76, 0.63], sed: [0.74, 0.86] },
    water: { atm: [0.56, 0.07], ice: [0.22, 0.18], soil: [0.24, 0.53], lakes: [0.62, 0.42], ground: [0.36, 0.85], ocean: [0.76, 0.66] }
  };
  var WHO = {
    carbon: { photo: 'plants and algae', resp: 'plants and animals', death: 'falling leaves, dead organisms', decomp: 'decomposers', uptake: 'the ocean surface', release: 'the ocean surface', sediment: 'shells settling', volcano: 'eruptions', burial: 'burial and heat', burn: 'power plants, cars', clear: 'clearing forests', plant: 'new trees' },
    nitrogen: { fix: 'nitrogen-fixing bacteria', nitr: 'nitrifying bacteria', assim: 'plant roots', waste: 'wastes and dead bodies', ammon: 'decomposers', denit: 'denitrifying bacteria', light: 'lightning', leach: 'rain washing it out', wdenit: 'bacteria in mud', haber: 'fertilizer factories' },
    phosphorus: { weather: 'weathering, very slowly', assim: 'plant roots', decomp: 'decomposers', runoff: 'rain and rivers', sediment: 'settling particles', uplift: 'plate tectonics', mine: 'phosphate mines', sewage: 'wastewater' },
    water: { evap: 'the sun’s heat', oprecip: 'clouds', lprecip: 'clouds', et: 'plants and the sun', runoff: 'gravity', infil: 'soaking in', seep: 'slow seeping', rivers: 'rivers', melt: 'a warming climate', pump: 'wells' }
  };
  var SLOW_WORDS = { burial: 'millions of years', sediment: 'millions of years', volcano: 'millions of years', uplift: 'millions of years', weather: 'thousands of years', seep: 'centuries' };
  var TAKE = {
    carbon: 'Carbon stored for millions of years returns to the air in decades, faster than plants and the ocean take it back.',
    nitrogen: 'Fertilizer adds fixed nitrogen faster than bacteria return it to the air: the extra washes into water and feeds algae.',
    phosphorus: 'Mining moves phosphorus from rock to fields in years, a trip weathering takes thousands of years; the runoff feeds algae.',
    water: 'Pumping adds an outflow that rain does not replace, so the groundwater falls and the water table near the wells drops.'
  };
  var CYEARS = 100;

  function explore(host, data){
    var K = window.LevlKit2, X = data.explore || {};
    var st = { cy: X.cycle || 'carbon', mode: 'explore', take: false, last: null };
    var tabsState = {};
    CY.CYCLE_IDS.forEach(function(c){ tabsState[c] = { at: START[c], trail: [], steps: 0, on: false, year: 0 }; });
    try{ var q = new URLSearchParams(location.search).get('ch'); if(q && CY.CYCLE_IDS.indexOf(q) > -1) st.cy = q; }catch(e){}
    function TS(){ return tabsState[st.cy]; }
    var LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0, travel = null;
    var stage = document.createElement('div'); stage.className = 'cyv';
    var tabs = K.tabs({ label: 'Cycle', value: st.cy, big: true, items: CY.CYCLE_IDS.map(function(c){ return { value: c, label: CY.CYCLES[c].name.replace(' cycle', '') }; }),
      onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { carbon: 'Follow a carbon atom: it is never used up, only moved', nitrogen: 'Follow a nitrogen atom through the bacteria that change it', phosphorus: 'Follow a phosphorus atom: no gas, so it moves slowly', water: 'Follow a water molecule: sun lifts it, gravity brings it back' };
    var head = K.head({ purpose: PURPOSE[st.cy], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'cyv-scene'; window.LevlFx.live(sceneBox);
    sceneBox.innerHTML = '<svg class="cyv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="cyv-bg"></g><g class="cyv-net"></g><g class="cyv-signl"></g><g class="cyv-res"></g><g class="cyv-opt"></g><g class="cyv-atom"></g></svg><div class="cyv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.cyv-bg'), gNet = svg.querySelector('.cyv-net'), gRes = svg.querySelector('.cyv-res'), gOpt = svg.querySelector('.cyv-opt'), gAtom = svg.querySelector('.cyv-atom'), fade = sceneBox.querySelector('.cyv-fade');
    var layer = K.layer(sceneBox);
    var timeRow = document.createElement('div'); timeRow.className = 'cyv-time';
    var prog = K.progress({ label: 'Years since the change', min: 0, max: CYEARS, step: 1, value: 0, big: true, valuetext: function(v){ return Math.round(v) + ' years since the change'; },
      onStart: function(){ hideCue(true); player.stop(); st.take = false; }, onInput: function(v){ TS().year = v; st.last = 'run'; tourDid('time'); paint(); } });
    var player = K.player({ min: 0, max: CYEARS, speed: 20, labels: { play: 'Watch it happen', again: 'Watch it happen' },
      get: function(){ return TS().year; }, set: function(v){ TS().year = v; prog.value(Math.floor(v)); st.last = 'run'; paint(); },
      before: function(){ hideCue(true); st.take = false; if(!TS().on) return false; if(TS().year >= CYEARS) TS().year = 0; },
      onEnd: function(){ st.take = true; paint(); } });
    player.el.classList.add('is-sm');
    timeRow.appendChild(prog.el); timeRow.appendChild(player.el);
    stage.appendChild(timeRow);
    var lines = document.createElement('div'); lines.className = 'cyv-lines';
    var cause = K.cause({ label: 'Why' });
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm cyv-again'; again.textContent = 'Start a new atom';
    again.addEventListener('click', function(){ hideCue(true); newAtom(); });
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'cyv-ref';

    /* ---------------------------------------------------- the model */
    var runs = {};
    function run(cy){ var k = cy + '/' + ACTOR[cy]; if(!runs[k]) runs[k] = CY.simulate(cy, [ACTOR[cy]], CYEARS); return runs[k]; }
    function pools(){ var Y = CY.CYCLES[st.cy], t = TS(); if(!t.on) { var o = {}; Y.reservoirs.forEach(function(r0){ o[r0.id] = r0.amount; }); return o; }
      var R = run(st.cy), y = Math.floor(t.year), i = Math.floor(y), /* whole years, as the year label shows (review S5) */ f = y - i, a = R.pools[i], b = R.pools[Math.min(CYEARS, i + 1)], out = {};
      Object.keys(a).forEach(function(k){ out[k] = a[k] + (b[k] - a[k]) * f; }); return out; }
    function procs(){ var Y = CY.CYCLES[st.cy], t = TS(), ch = CY.CYCLES[st.cy].changes.filter(function(c){ return c.id === ACTOR[st.cy]; })[0];
      return Y.processes.filter(function(p){ return !p.human || (t.on && ch && ch.proc === p.id); }); }
    function options(){ var at = TS().at; return procs().filter(function(p){ return p.from === at; }); }

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 150 : 112;
      // a phone counts the space above the scene too, so the time bar and the cause line of a run are on the first
      // screen as the page opens (review S6, 2026-12-20: at 390x844 the cause line ended at 998 px)
      if(phone) return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 16, 440, 640);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 430, 760);
    }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { name: 12.5, amt: 11.5, opt: 12.5, lab: 11.5 } : { name: 14, amt: 12.5, opt: 14, lab: 12.5 };
      g.gy = H * 0.4; g.coast = W * 0.57; g.sea = H * 0.46; g.floor = H * 0.8; g.rockY = H * 0.7;
      return g;
    }
    function resBox(id){
      var Y = CY.CYCLES[st.cy], r0 = CY.res(st.cy, id), p = (G.phone ? POSP : POS)[st.cy][id], fs = G.f, name = r0.name, sub = subText(r0);
      var w = Math.max(tw(name, fs.name, 900), tw(sub, fs.amt, 800)) + 20, h = fs.name + fs.amt + (G.phone ? 22 : 27);
      var cx = clamp(p[0] * G.W, w / 2 + 6, G.W - w / 2 - 6), cy = clamp(p[1] * G.H, h / 2 + 6, G.H - h / 2 - 6);
      return { id: id, x: cx - w / 2, y: cy - h / 2, w: w, h: h, cx: cx, cy: cy, name: name, sub: sub };
    }
    function grp(x){ var s = String(x).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.'); }
    function amtText(r0, v){
      if(CY.CYCLES[st.cy].relative) return '';
      if(r0.approx || v >= 1e6) return (v >= 1e6 ? grp(+(v / 1e6).toFixed(v >= 1e8 ? 0 : 1)) + ' million ' : grp(Math.round(v)) + ' ') + CY.CYCLES[st.cy].unit;
      return grp(Math.round(v)) + ' ' + CY.CYCLES[st.cy].unit;
    }
    var curPools = null;
    function subText(r0){
      var v = curPools ? curPools[r0.id] : r0.amount, Y = CY.CYCLES[st.cy];
      if(Y.relative){ var d = (v - r0.amount) / r0.amount * 100; return TS().on && Math.abs(d) >= 0.5 && !r0.fixed ? r0.what + ' (' + (d > 0 ? '+' : '−') + Math.round(Math.abs(d)) + '%)' : r0.what; }
      var t = amtText(r0, v);
      if(st.cy === 'carbon' && r0.id === 'atm') t += ', ' + Math.round(v / CY.PPM) + ' ppm';
      return t;
    }
    /* a process's curve: from its source's box edge to its sink's, bowing to the right of the way it goes */
    function edge(b, tx, ty){
      var dx = tx - b.cx, dy = ty - b.cy, sx = Math.abs(dx) > 1e-6 ? (b.w / 2 + 3) / Math.abs(dx) : Infinity, sy = Math.abs(dy) > 1e-6 ? (b.h / 2 + 3) / Math.abs(dy) : Infinity, s = Math.min(sx, sy, 1);
      return [b.cx + dx * s, b.cy + dy * s];
    }
    function curve(p){
      var A = G.box[p.from], B = G.box[p.to], dx = B.cx - A.cx, dy = B.cy - A.cy, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L;
      var bow = Math.min(70, L * 0.2) * (p.human ? 1.6 : 1), mx = (A.cx + B.cx) / 2 - nx * bow, my = (A.cy + B.cy) / 2 - ny * bow;
      var a = edge(A, mx, my), b = edge(B, mx, my);
      // the control point that makes the curve pass through (mx, my) halfway
      var c = [2 * mx - (a[0] + b[0]) / 2, 2 * my - (a[1] + b[1]) / 2];
      return { a: a, b: b, c: c, at: function(t){ var u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; },
        d: 'M' + r1(a[0]) + ' ' + r1(a[1]) + ' Q' + r1(c[0]) + ' ' + r1(c[1]) + ' ' + r1(b[0]) + ' ' + r1(b[1]) };
    }
    function r1(v){ return Math.round(v * 10) / 10; }
    function widthOf(p){
      var fl = procs().map(function(q){ return q.flux; }).filter(function(f){ return f > 0; }), lo = Math.log10(Math.min.apply(null, fl)), hi = Math.log10(Math.max.apply(null, fl)), f = flowOf(p);
      if(!(f > 0)) return 1.5;
      return 1.6 + 4.4 * (Math.log10(f) - lo) / Math.max(1e-6, hi - lo);
    }
    function flowOf(p){ if(p.human){ var ch = CY.CYCLES[st.cy].changes.filter(function(c){ return c.proc === p.id; })[0]; return ch ? ch.rate : 0; } return p.flux; }

    /* ---------------------------------------------------- the landscape */
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML = '<linearGradient id="cyv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cyv-sky0"/><stop offset="1" class="cyv-sky1"/></linearGradient>' +
        '<linearGradient id="cyv-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cyv-sea0"/><stop offset="1" class="cyv-sea1"/></linearGradient>' +
        '<linearGradient id="cyv-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cyv-soil0"/><stop offset="1" class="cyv-soil1"/></linearGradient>' +
        '<linearGradient id="cyv-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cyv-rock0"/><stop offset="1" class="cyv-rock1"/></linearGradient>' +
        '<marker id="cyv-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="cyv-ahp"/></marker>' +
        '<marker id="cyv-ah-on" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="cyv-ahp-on"/></marker>' +
        '<marker id="cyv-ah-h" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="cyv-ahp-h"/></marker>' +
        '<g id="cyv-tree"><rect class="cyv-trunk" x="-2.5" y="-16" width="5" height="16"/><circle class="cyv-leaf" cx="0" cy="-26" r="13"/><circle class="cyv-leaf2" cx="-6" cy="-30" r="7"/><circle class="cyv-leaf3" cx="6" cy="-22" r="6"/></g>' +
        '<g id="cyv-pine"><rect class="cyv-trunk" x="-2" y="-8" width="4" height="8"/><path class="cyv-leaf" d="M0 -42 L-12 -18 H-6 L-14 -6 H14 L6 -18 H12Z"/></g>' +
        '<g id="cyv-crop"><path class="cyv-crop" d="M0 0 V-14 M0 -6 L-5 -11 M0 -9 L5 -14 M0 -3 L4 -7"/></g>' +
        '<g id="cyv-cloud"><ellipse cx="0" cy="0" rx="26" ry="10"/><circle cx="-11" cy="-6" r="10"/><circle cx="7" cy="-10" r="13"/><circle cx="20" cy="-3" r="8"/></g>';
    }
    function drawScene(){
      var W = G.W, H = G.H, gy = G.gy, cx = G.coast, sea = G.sea, fl = G.floor, rk = G.rockY, out = [], ph = G.phone, cy = st.cy;
      out.push('<rect x="0" y="0" width="' + W + '" height="' + r1(sea + 4) + '" fill="url(#cyv-sky)"/>');
      if(cy === 'carbon') out.push('<g class="cyv-haze" style="opacity:' + clamp(((curPools ? curPools.atm : 870) - 870) / 900, 0, 0.55).toFixed(3) + '"><rect x="0" y="0" width="' + W + '" height="' + r1(gy) + '"/></g>');
      // the sun and clouds
      var A = window.LevlFx.art, wob = function(a, b, y, d){ return A.wave(a, b, y, 3, 44, fl, d[0], { d: d[1], back: d[2] }); };
      out.push(A.sun(W - (ph ? 34 : 60), ph ? 54 : 46, ph ? 15 : 22, { glow: 3.2 }));
      [[0.27, 0.15, 0.9], [0.64, 0.2, 1.1], [0.86, 0.34, 0.75]].forEach(function(c, i){ if(ph && i === 2) return; out.push(A.cloud(c[0] * W, c[1] * H, 78 * c[2] * (ph ? 0.8 : 1), { i: i, op: 0.92 })); });
      // far hills, running down to the coast
      var hills = function(h, x1, o){ var d = 'M-20 ' + r1(gy + 12) + 'V' + r1(gy - h * 0.4), n = 5, w = (x1 + 20) / n; for(var q = 0; q < n; q++){ var up = h * [0.95, 0.35, 1, 0.45, 0.7][q] * (0.85 + o * 0.4), dn = q === n - 1 ? -12 : h * 0.3; d += 'Q' + r1(-20 + w * (q + 0.5 - (q === n - 1 ? 0.2 : 0))) + ' ' + r1(gy - up * 1.5) + ' ' + r1(-20 + w * (q + 1)) + ' ' + r1(gy - dn); } return d + 'Z'; };
      if(cy !== 'water') out.push('<path class="cyv-far" d="' + hills(H * 0.2, cx - 14, 0.3) + '"/><path class="cyv-far2" d="' + hills(H * 0.11, cx - 24, 0) + '"/>');
      // the ocean (behind the coast), its floor, the sediment and the rock under it
      out.push('<clipPath id="cyv-seac"><path d="M' + r1(cx - 24) + ' ' + r1(sea - 8) + ' L' + W + ' ' + r1(sea - 8) + ' L' + W + ' ' + r1(fl) + ' L' + r1(cx + 40) + ' ' + r1(fl) + 'Z"/></clipPath><g clip-path="url(#cyv-seac)">' + wob(cx - 24, W, sea - 1, ['fill="' + (document.documentElement.getAttribute('data-theme') === 'dark' ? '#3B7DA5' : '#8CC6E6') + '"', 8, 1]) + wob(cx - 24, W, sea + 3, ['fill="url(#cyv-sea)"', 6, 0]) +
        '<g class="cyv-rays">' + [0.2, 0.42, 0.66, 0.86].map(function(q, i){ var rx = cx + (W - cx) * q; return '<path class="fx-breathe" style="--fx-d:' + (6 + i) + 's;--fx-l:-' + i * 2 + 's" d="M' + r1(rx) + ' ' + r1(sea + 4) + 'l' + r1(-H * 0.12) + ' ' + r1(fl - sea) + 'h' + r1(H * 0.09) + 'l' + r1(H * 0.09) + ' ' + r1(sea - fl) + 'Z"/>'; }).join('') + '</g></g>');
      // life in the sea
      [[0.36, 0.72, 'silver'], [0.5, 0.62, 'orange'], [0.9, 0.5, 'silver'], [0.8, 0.78, 'blue'], [0.24, 0.5, 'silver']].forEach(function(q, i){ if(ph && i > 2) return; out.push('<g transform="translate(' + r1(cx + (W - cx) * q[0]) + ' ' + r1(sea + (fl - sea) * q[1]) + ')"><g class="fx-swim" style="--fx-l:-' + (i * 1.7).toFixed(1) + 's">' + A.fish(q[2], ph ? 15 : 22) + '</g></g>'); });
      [0.3, 0.47, 0.72, 0.93].forEach(function(q, i){ out.push(A.weed(cx + (W - cx) * q, fl + 2, (fl - sea) * (0.24 + 0.1 * (i % 2)), i)); });

      out.push('<rect class="cyv-sed" x="' + r1(cx) + '" y="' + r1(fl) + '" width="' + r1(W - cx) + '" height="' + r1(H * 0.06) + '"/>');
      out.push('<rect x="0" y="' + r1(rk) + '" width="' + r1(cx + 41) + '" height="' + r1(H - rk) + '" fill="url(#cyv-rock)"/>');
      out.push('<rect x="' + r1(cx) + '" y="' + r1(fl + H * 0.06) + '" width="' + r1(W - cx) + '" height="' + r1(H - fl - H * 0.06) + '" fill="url(#cyv-rock)"/>');
      for(var s = 0; s < 4; s++){ var yy = rk + (H - rk) * (s + 1) / 5; out.push('<path class="cyv-strata" d="M0 ' + r1(yy) + ' C' + r1(W * 0.25) + ' ' + r1(yy - 6) + ' ' + r1(W * 0.5) + ' ' + r1(yy + 6) + ' ' + r1(yy < fl + H * 0.07 ? cx + 40 : W) + ' ' + r1(yy - 3) + '"/>'); }
      // boulders and layers in the rock
      for(var bo = 0; bo < 16; bo++) if(W * hash(bo, 31) < cx + 20 || rk + 10 + (H - rk - 20) * hash(bo, 32) > fl + H * 0.08) out.push('<path class="cyv-stone" d="M' + r1(W * hash(bo, 31)) + ' ' + r1(rk + 10 + (H - rk - 20) * hash(bo, 32)) + 'l' + r1(5 + hash(bo, 33) * 7) + ' -3l6 4l-4 5l-9 0Z"/>');
      // the land: soil under a grassy surface, sloping to the coast
      var land = 'M0 ' + r1(gy) + ' C' + r1(W * 0.2) + ' ' + r1(gy - 10) + ' ' + r1(W * 0.4) + ' ' + r1(gy + 6) + ' ' + r1(cx - 30) + ' ' + r1(gy) + ' C' + r1(cx - 6) + ' ' + r1(gy) + ' ' + r1(cx + 10) + ' ' + r1(sea + 10) + ' ' + r1(cx + 40) + ' ' + r1(fl) + ' L' + r1(cx + 40) + ' ' + r1(rk) + ' L0 ' + r1(rk) + 'Z';
      out.push('<path d="' + land + '" fill="url(#cyv-soil)"/>');
      out.push('<path class="cyv-grass" d="M0 ' + r1(gy) + ' C' + r1(W * 0.2) + ' ' + r1(gy - 10) + ' ' + r1(W * 0.4) + ' ' + r1(gy + 6) + ' ' + r1(cx - 30) + ' ' + r1(gy) + ' C' + r1(cx - 6) + ' ' + r1(gy) + ' ' + r1(cx + 10) + ' ' + r1(sea + 10) + ' ' + r1(cx + 22) + ' ' + r1(sea + 40) + '"/>');
      out.push('<path class="cyv-humus" d="M0 ' + r1(gy + 10) + ' C' + r1(W * 0.2) + ' ' + r1(gy) + ' ' + r1(W * 0.4) + ' ' + r1(gy + 16) + ' ' + r1(cx - 34) + ' ' + r1(gy + 10) + '"/>');
      // roots, stones and worms in the soil
      out.push('<path class="cyv-roots" d="' + [0.03, 0.09, 0.15, 0.21, 0.27].map(function(q, i){ var x = W * q, d = (rk - gy) * (0.32 + 0.12 * (i % 2)); return 'M' + r1(x) + ' ' + r1(gy + 4) + 'q-3 ' + r1(d * 0.5) + ' 1 ' + r1(d) + 'M' + r1(x) + ' ' + r1(gy + 6) + 'q-12 ' + r1(d * 0.3) + ' -15 ' + r1(d * 0.62) + 'M' + r1(x) + ' ' + r1(gy + 6) + 'q12 ' + r1(d * 0.28) + ' 16 ' + r1(d * 0.7); }).join('') + '"/>');
      for(var ps = 0; ps < (ph ? 12 : 26); ps++) out.push('<ellipse class="cyv-peb" cx="' + r1(W * (0.02 + 0.52 * hash(ps, 41))) + '" cy="' + r1(gy + 20 + (rk - gy - 28) * hash(ps, 42)) + '" rx="' + r1(2 + 3 * hash(ps, 43)) + '" ry="' + r1(1.4 + 1.6 * hash(ps, 43)) + '"/>');
      // forest at the left, a field beside it
      var nT = ph ? 5 : 9;
      for(var t = 0; t < nT; t++){ var tx = W * (0.03 + 0.25 * t / (nT - 1)) + (hash(t, 1) - 0.5) * 8, sc = (ph ? 0.8 : 1.05) * (0.85 + hash(t, 2) * 0.3); if(cy === 'water' && t < 5 && !ph) sc *= 0.7; out.push(A.tree(tx, gy + 1 + (t % 2) * 4, sc * 50, t % 3 === 1 ? 'pine' : 'oak', 1, t)); }
      var f0 = W * 0.31, f1 = W * 0.5, nc = Math.round((f1 - f0) / (ph ? 11 : 14));
      if(cy !== 'water') for(var c = 0; c < nc; c++) out.push('<g transform="translate(' + r1(f0 + (f1 - f0) * c / nc) + ' ' + r1(gy + 3) + ')"><g class="fx-sway" style="--fx-l:-' + (c * 0.25).toFixed(2) + 's;--fx-d:3.6s"><path fill="none" stroke="#4F8A34" stroke-width="2" stroke-linecap="round" d="M0 0Q1 -10 0 -19M0 -4Q-5 -8 -7 -13M0 -7Q5 -11 7 -16"/><path fill="#E5C04B" d="M-2.4 -18Q0 -29 2.4 -18Q0 -14 -2.4 -18Z"/></g></g>');
      // the cycle's own features
      if(cy === 'carbon'){
        var ft = Math.max(2, 16 * (curPools ? curPools.fossil : 930) / 930);
        out.push('<path class="cyv-coal" d="M' + r1(W * 0.12) + ' ' + r1(H * 0.86) + ' C' + r1(W * 0.25) + ' ' + r1(H * 0.86 - ft) + ' ' + r1(W * 0.4) + ' ' + r1(H * 0.86 - ft) + ' ' + r1(W * 0.52) + ' ' + r1(H * 0.86) + ' C' + r1(W * 0.4) + ' ' + r1(H * 0.86 + ft * 0.5) + ' ' + r1(W * 0.25) + ' ' + r1(H * 0.86 + ft * 0.5) + ' ' + r1(W * 0.12) + ' ' + r1(H * 0.86) + 'Z"/>');
        for(var l = 0; l < 3; l++) out.push('<path class="cyv-lime" d="M' + r1(cx + 40) + ' ' + r1(fl + H * 0.08 + l * 9) + ' L' + W + ' ' + r1(fl + H * 0.08 + l * 9 - 3) + '"/>');
        for(var sh = 0; sh < 7; sh++) out.push('<g transform="translate(' + r1(cx + 60 + (W - cx - 80) * sh / 6) + ' ' + r1(fl + 6) + ')"><path fill="' + (sh % 2 ? '#F3D9C4' : '#F7EBD8') + '" stroke="#C7A483" stroke-width=".8" d="M-6 0Q-7 -9 0 -9Q7 -9 6 0Z"/><path stroke="#C7A483" stroke-width=".7" d="M0 0V-8M-3 0L-4 -6.6M3 0L4 -6.6"/></g>');
      } else if(cy === 'nitrogen'){
        for(var nd = 0; nd < (ph ? 4 : 7); nd++){ var nx = W * (0.32 + 0.17 * nd / (ph ? 3 : 6)); out.push('<path class="cyv-root" d="M' + r1(nx) + ' ' + r1(gy + 2) + ' q-3 12 0 24 M' + r1(nx) + ' ' + r1(gy + 12) + ' q6 4 8 12"/><circle class="cyv-nod" cx="' + r1(nx + 1) + '" cy="' + r1(gy + 20) + '" r="2.6"/><circle class="cyv-nod" cx="' + r1(nx + 7) + '" cy="' + r1(gy + 23) + '" r="2.2"/>'); }
        (function(){ var bx = W * 0.72, by = H * 0.2; out.push(A.cloud(bx - (ph ? 34 : 52), by + 6, ph ? 66 : 104, { i: 1, amp: 4, foot: '#7C8CA0', top: '#A9B7C6' }), '<path class="fx-flash cyv-bolt" style="--fx-d:3.2s" d="M' + r1(bx) + ' ' + r1(by + 6) + ' l-10 22 h8 l-8 24 l20 -30 h-9 l8 -16z"/>'); })();
      } else if(cy === 'phosphorus'){
        out.push('<path class="cyv-prock" d="M0 ' + r1(rk + 18) + ' C' + r1(W * 0.12) + ' ' + r1(rk + 4) + ' ' + r1(W * 0.3) + ' ' + r1(rk + 10) + ' ' + r1(W * 0.42) + ' ' + r1(rk + 24) + ' C' + r1(W * 0.46) + ' ' + r1(rk + 40) + ' ' + r1(W * 0.4) + ' ' + r1(H - 10) + ' ' + r1(W * 0.3) + ' ' + r1(H) + ' L0 ' + r1(H) + 'Z"/>');
        for(var pk = 0; pk < 10; pk++) out.push('<circle class="cyv-pdot" cx="' + r1(W * (0.08 + 0.28 * hash(pk, 5))) + '" cy="' + r1(rk + 12 + (H - rk - 24) * hash(pk, 6)) + '" r="2.4"/>');
      } else if(cy === 'water'){
        // a snowy mountain at the left (ice), a lake in the land, the aquifer in the rock
        var mx0 = 0, mx1 = W * 0.3, top = H * 0.12;
        var mp = W * 0.13, mh = gy - top, fr = 0.34;
        out.push('<path class="cyv-far" d="' + hills(H * 0.13, cx - 14, 0.3) + '"/>');
        out.push('<path class="cyv-mtn" d="M' + r1(mx0) + ' ' + r1(gy) + 'L' + r1(mp * 0.42) + ' ' + r1(gy - mh * 0.45) + 'L' + r1(mp * 0.55) + ' ' + r1(gy - mh * 0.5) + 'L' + r1(mp) + ' ' + r1(top) + 'L' + r1(mp + (mx1 - mp) * 0.3) + ' ' + r1(gy - mh * 0.66) + 'L' + r1(mp + (mx1 - mp) * 0.48) + ' ' + r1(gy - mh * 0.58) + 'L' + r1(mx1) + ' ' + r1(gy) + 'Z"/><path fill="#000" opacity=".14" d="M' + r1(mp) + ' ' + r1(top) + 'L' + r1(mp + (mx1 - mp) * 0.3) + ' ' + r1(gy - mh * 0.66) + 'L' + r1(mp + (mx1 - mp) * 0.48) + ' ' + r1(gy - mh * 0.58) + 'L' + r1(mx1) + ' ' + r1(gy) + 'H' + r1(mp * 1.12) + 'L' + r1(mp * 0.96) + ' ' + r1(gy - mh * 0.5) + 'Z"/>');
        out.push('<path class="cyv-snow" d="M' + r1(mp * 0.62) + ' ' + r1(gy - mh * 0.58) + 'L' + r1(mp) + ' ' + r1(top) + 'L' + r1(mp + (mx1 - mp) * 0.3) + ' ' + r1(gy - mh * 0.66) + 'l-7 ' + r1(mh * 0.12) + 'l-9 ' + r1(-mh * 0.09) + 'l-9 ' + r1(mh * 0.13) + 'l-10 ' + r1(-mh * 0.1) + 'Z"/>');
        // meltwater, the lake and the river, running to the sea
        out.push('<path class="fx-flow cyv-run" style="--fx-x:-20px;--fx-d:1.2s" d="M' + r1(mp * 1.1) + ' ' + r1(gy - mh * 0.44) + 'Q' + r1(W * 0.2) + ' ' + r1(gy - mh * 0.2) + ' ' + r1(W * 0.27) + ' ' + r1(gy + 1) + 'T' + r1(W * 0.38) + ' ' + r1(gy + 6) + '"/>');
        out.push('<ellipse class="cyv-lake" cx="' + r1(W * 0.44) + '" cy="' + r1(gy + 6) + '" rx="' + r1(W * 0.07) + '" ry="' + r1(ph ? 7 : 9) + '"/><path class="fx-breathe" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" d="M' + r1(W * 0.4) + ' ' + r1(gy + 4) + 'h' + r1(W * 0.04) + 'M' + r1(W * 0.43) + ' ' + r1(gy + 9) + 'h' + r1(W * 0.05) + '"/>');
        var rv = 'M' + r1(W * 0.5) + ' ' + r1(gy + 6) + ' C' + r1(W * 0.53) + ' ' + r1(gy + 4) + ' ' + r1(cx - 10) + ' ' + r1(gy + 2) + ' ' + r1(cx + 10) + ' ' + r1(sea + 2);
        out.push('<path class="cyv-river" d="' + rv + '"/><path class="fx-flow cyv-run" style="--fx-x:-20px;--fx-d:.9s" d="' + rv + '"/>');
        // rain over the land and vapor rising from the sea
        out.push('<path class="fx-flow cyv-rainv" style="--fx-x:-18px;--fx-d:.6s" d="' + [0, 1, 2, 3, 4, 5].map(function(q){ return 'M' + r1(W * 0.29 + q * 11) + ' ' + r1(H * 0.16) + 'l-5 ' + r1(gy - H * 0.2); }).join('') + '"/>');
        out.push([0, 1, 2, 3, 4, 5].map(function(q){ var vx = cx + (W - cx) * (0.16 + 0.15 * q); return '<path class="fx-rise" style="--fx-d:4s;--fx-l:-' + (q * 0.7).toFixed(1) + 's;--fx-x:' + r1(-H * 0.16) + 'px;--fx-o:.75" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" d="M' + r1(vx) + ' ' + r1(sea - 6) + 'q-5 -7 0 -14t0 -14"/>'; }).join(''));
        // the cone of depression: flat at rest, deeper at the well with every year of pumping (review M7, 2026-12-20).
        // A quadratic's middle sits halfway to its control point, so the control point is twice the dip down.
        var aq = H * 0.76, dip = CY.waterTableDip(TS().on ? TS().year : 0, (H * 0.92 - aq) * 0.7), table = aq + 2 * dip;
        out.push('<path class="cyv-aq" d="M0 ' + r1(aq) + ' L' + r1(cx + 30) + ' ' + r1(aq) + ' L' + r1(cx + 30) + ' ' + r1(H * 0.92) + ' L0 ' + r1(H * 0.92) + 'Z"/>');
        var wx = W * 0.36;
        out.push('<path class="cyv-table" d="M0 ' + r1(aq) + ' L' + r1(wx - 60) + ' ' + r1(aq) + ' Q' + r1(wx) + ' ' + r1(table) + ' ' + r1(wx + 60) + ' ' + r1(aq) + ' L' + r1(cx + 30) + ' ' + r1(aq) + '"/>');
        if(TS().on && TS().year > 5) out.push(wx - 64 > tw('water table', G.f.lab, 900) + 8 ? T_(wx - 64, aq - 6, 'water table', 'cyv-tlab', 'end', G.f.lab) : T_(wx + 64, aq - 6, 'water table', 'cyv-tlab', 'start', G.f.lab));
      }
      // what the human change does to the picture: haze in the air (carbon), algae in the water (nitrogen, phosphorus)
      if(cy === 'nitrogen' || cy === 'phosphorus'){ var al = clamp((((curPools || {})[cy === 'nitrogen' ? 'water' : 'ocean'] || 100) - 100) / 160, 0, 0.6); if(al > 0.01) out.push('<path class="cyv-algae" style="opacity:' + al.toFixed(3) + '" d="M' + r1(cx - 20) + ' ' + r1(sea) + ' L' + W + ' ' + r1(sea) + ' L' + W + ' ' + r1(sea + (fl - sea) * 0.35) + ' L' + r1(cx + 14) + ' ' + r1(sea + (fl - sea) * 0.35) + 'Z"/>'); }
      gBg.innerHTML = out.join('');
      drawActor();
    }
    /* the human actor on the picture (a quiet control: off until tapped) */
    function actorBox(){
      var W = G.W, gy = G.gy, ph = G.phone, cy = st.cy;
      if(cy === 'carbon') return [W * 0.49 - (ph ? 18 : 22), gy - (ph ? 52 : 62), ph ? 46 : 56, ph ? 56 : 66];
      if(cy === 'nitrogen') return [W * 0.5 - (ph ? 14 : 18), gy - (ph ? 40 : 48), ph ? 38 : 46, ph ? 44 : 52];
      if(cy === 'phosphorus') return [W * 0.42 - (ph ? 20 : 26), gy - (ph ? 30 : 36), ph ? 48 : 60, ph ? 40 : 48];
      return [W * 0.36 - (ph ? 16 : 20), gy - (ph ? 50 : 60), ph ? 36 : 44, ph ? 56 : 66];
    }
    function drawActor(){
      var b = actorBox(), x = b[0], y = b[1], w = b[2], h = b[3], on = TS().on, cy = st.cy, o = [];
      if(cy === 'carbon'){
        var U = function(sx, sy, d, f){ return '<path fill="' + f + '" d="' + d.replace(/(-?[\d.]+) (-?[\d.]+)/g, function(m, a, b){ return r1(x + a * w / 56) + ' ' + r1(y + b * h / 66); }) + '"/>'; };
        o.push(U(0, 0, 'M36 66L38.5 6L47.5 6L50 66Z', '#A9B3BC') + U(0, 0, 'M44 66L43.6 6L47.5 6L50 66Z', '#7F8B96') + U(0, 0, 'M38.4 9L47.7 9L47.9 14L38.2 14ZM38 20L48.1 20L48.3 25L37.8 25Z', '#D2503A') +
          U(0, 0, 'M0 66L0 38L12 30L12 38L24 30L24 38L36 30L36 66Z', '#8F9BA6') + U(0, 0, 'M0 66L0 58L36 58L36 66Z', '#6B7782') + U(0, 0, 'M4 44L10 44L10 52L4 52ZM15 44L21 44L21 52L15 52ZM26 44L32 44L32 52L26 52Z', on ? '#FFD25A' : '#C9D6E0'));
        if(on) for(var sm = 0; sm < 6; sm++) o.push('<circle class="fx-rise cyv-smoke" style="--fx-d:4.2s;--fx-l:-' + (sm * 0.7).toFixed(1) + 's;--fx-x:' + r1(-h * 0.8) + 'px;--fx-o:.75" cx="' + r1(x + w * 0.77 + (sm % 3) * 4) + '" cy="' + r1(y + h * 0.04) + '" r="' + r1(5 + (sm % 3) * 3) + '"/>');
      } else if(cy === 'nitrogen'){
        o.push('<path class="cyv-sack" d="M' + r1(x + 4) + ' ' + r1(y + h) + ' L' + r1(x + 2) + ' ' + r1(y + 10) + ' Q' + r1(x + w / 2) + ' ' + r1(y + 2) + ' ' + r1(x + w - 2) + ' ' + r1(y + 10) + ' L' + r1(x + w - 4) + ' ' + r1(y + h) + 'Z"/><rect class="cyv-sackl" x="' + r1(x + 7) + '" y="' + r1(y + h * 0.42) + '" width="' + r1(w - 14) + '" height="' + r1(h * 0.24) + '" rx="2"/>');
        o.push(T_(x + w / 2, y + h * 0.42 + h * 0.18, 'N', 'cyv-sackt', 'middle', 11.5));
      } else if(cy === 'phosphorus'){
        o.push('<path class="cyv-pit" d="M' + r1(x) + ' ' + r1(y + h * 0.75) + ' L' + r1(x + w * 0.2) + ' ' + r1(y + h) + ' L' + r1(x + w * 0.8) + ' ' + r1(y + h) + ' L' + r1(x + w) + ' ' + r1(y + h * 0.75) + 'Z"/><rect class="cyv-dig" x="' + r1(x + w * 0.3) + '" y="' + r1(y + h * 0.35) + '" width="' + r1(w * 0.4) + '" height="' + r1(h * 0.3) + '" rx="3"/><path class="cyv-arm" d="M' + r1(x + w * 0.65) + ' ' + r1(y + h * 0.4) + ' L' + r1(x + w * 0.9) + ' ' + r1(y + h * 0.1) + ' L' + r1(x + w) + ' ' + r1(y + h * 0.4) + '"/>');
      } else {
        o.push('<rect class="cyv-pipe" x="' + r1(x + w * 0.45) + '" y="' + r1(y + h * 0.3) + '" width="' + r1(w * 0.12) + '" height="' + r1(G.H * 0.78 - y - h * 0.3) + '"/><path class="cyv-pump" d="M' + r1(x) + ' ' + r1(y + h * 0.35) + ' L' + r1(x + w) + ' ' + r1(y + h * 0.15) + '"/><rect class="cyv-bldg" x="' + r1(x + w * 0.2) + '" y="' + r1(y + h * 0.7) + '" width="' + r1(w * 0.6) + '" height="' + r1(h * 0.3) + '"/>');
      }
      // its name on a small sign
      var lab = ACTOR_NAME[cy], fs = G.f.lab, lw = tw(lab, fs, 800) + 16, lx = clamp(x + w / 2 - lw / 2, 4, G.W - lw - 4), ly = y - fs - 12;
      // a shorter phone scene (review S6) can bring a card down to the sign: then the sign goes beside the actor
      var hits = function(r){ return Object.keys(G.box || {}).some(function(k){ var q = G.box[k]; return r[0] < q.x + q.w + 4 && q.x < r[0] + r[2] + 4 && r[1] < q.y + q.h + 4 && q.y < r[1] + r[3] + 4; }); };
      if(hits([lx, ly, lw, fs + 10])){
        var alt = [[x + w + 6, y + h / 2 - (fs + 10) / 2], [x - lw - 6, y + h / 2 - (fs + 10) / 2], [lx, y + h + 6]].map(function(c){ return [clamp(c[0], 4, G.W - lw - 4), c[1]]; }).filter(function(c){ return !hits([c[0], c[1], lw, fs + 10]); })[0];
        if(alt){ lx = alt[0]; ly = alt[1]; }
      }
      G.actorLab = [lx, ly, lw, fs + 10];
      // the sign sits above the process lines (its card hides them), the drawing below them
      var so = [];
      so.push('<g class="cyv-asign' + (on ? ' is-on' : '') + '"><rect x="' + r1(lx) + '" y="' + r1(ly) + '" width="' + r1(lw) + '" height="' + r1(fs + 10) + '" rx="' + r1((fs + 10) / 2) + '"/>' + T_(lx + lw / 2, ly + fs * 0.92 + 1.5, lab, '', 'middle', fs) + '</g>');
      var ga = gBg.querySelector('.cyv-actor'); if(!ga){ ga = document.createElementNS('http://www.w3.org/2000/svg', 'g'); ga.setAttribute('class', 'cyv-actor'); gBg.appendChild(ga); }
      ga.innerHTML = o.join('');
      svg.querySelector('.cyv-signl').innerHTML = so.join('');
      var ux0 = Math.min(b[0], lx), uy0 = Math.min(b[1], ly), ux1 = Math.max(b[0] + b[2], lx + lw), uy1 = Math.max(b[1] + b[3], ly + fs + 10);
      G.actorAll = [ux0 - 2, uy0 - 2, ux1 - ux0 + 4, uy1 - uy0 + 4];
      cAct.place(G.actorAll);
      cAct.pressed(on);
      cAct.el.setAttribute('aria-label', ACTOR_NAME[cy] + (on ? ': on (tap to undo the change)' : ': tap to start this human change'));
    }

    /* ---------------------------------------------------- the reservoirs, the network and the choices */
    var optTaps = [];
    for(var oi = 0; oi < 4; oi++) (function(i){ optTaps.push(K.tap(layer, { key: i === 0 ? 'apenv-cycles-move' : null, label: 'Process', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('move'); var p = optTaps[i].pid; if(p) move(p); } })); })(oi);
    optTaps.forEach(function(t){ t.el.classList.add('cyv-otap'); });
    var cAct = K.tap(layer, { label: 'Human change', box: [0, 0, 10, 10], pressed: false, chip: false, onClick: function(){ hideCue(true); tourDid('actor'); toggleActor(); } });
    cAct.el.classList.add('cyv-atap');
    var cueSide = 'below';
    var cue = K.cue(layer, { key: 'apenv-cycles-move', text: 'Tap a process', side: 'below', at: function(){ var o0 = G && G.optBoxes && G.optBoxes[G.cueOpt || 0]; if(!o0) return [0, 0]; return cueSide === 'below' ? [o0[0] + o0[2] / 2, o0[1] + o0[3] + 2] : cueSide === 'above' ? [o0[0] + o0[2] / 2, o0[1] - 2] : cueSide === 'right' ? [o0[0] + o0[2] + 2, o0[1] + o0[3] / 2] : [o0[0] - 2, o0[1] + o0[3] / 2]; } });
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    /* the cue goes below the first choice unless a card or another label is there; then above */
    function placeCue(){
      if(!cue.active() || !G || !G.optBoxes || !G.optBoxes[0]) return;
      var cw = G.phone ? 160 : 196, ch = 58, best = null;
      G.optBoxes.forEach(function(o0, oi){
        var cx = o0[0] + o0[2] / 2, cy0 = o0[1] + o0[3] / 2, R = {
          below: [cx - cw / 2, o0[1] + o0[3], cw, ch], above: [cx - cw / 2, o0[1] - ch, cw, ch],
          right: [o0[0] + o0[2], cy0 - 22, cw + 10, 44], left: [o0[0] - cw - 10, cy0 - 22, cw + 10, 44] };
        var boxes = Object.keys(G.box).map(function(k){ var b = G.box[k]; return [b.x, b.y, b.w, b.h]; }).concat(G.optBoxes.filter(function(x, j){ return j !== oi; }), [G.actorLab]);
        var cost = function(r){ var c = (r[0] < 0 || r[0] + r[2] > G.W ? 5000 : 0) + (r[1] < 0 || r[1] + r[3] > G.H ? 5000 : 0) + oi * 50; boxes.forEach(function(q){ if(!q) return; var ox = Math.min(r[0] + r[2], q[0] + q[2]) - Math.max(r[0], q[0]), oy = Math.min(r[1] + r[3], q[1] + q[3]) - Math.max(r[1], q[1]); if(ox > 0 && oy > 0) c += ox * oy; }); return c; };
        ['below', 'above', 'right', 'left'].forEach(function(k){ var c = cost(R[k]); if(!best || c < best.c) best = { c: c, side: k, oi: oi }; });
      });
      cueSide = best.side; G.cueOpt = best.oi;
      var el = layer.el.querySelector('.tk2-cue'); if(el) ['below', 'above', 'right', 'left'].forEach(function(k){ el.classList.toggle('is-' + k, cueSide === k); });
      cue.place();
    }

    function paint(){
      if(!G) return;
      curPools = pools();
      var Y = CY.CYCLES[st.cy], t = TS();
      stage.setAttribute('data-cy', st.cy);
      // reservoirs as cards with their name and amount
      G.box = {};
      Y.reservoirs.forEach(function(r0){ G.box[r0.id] = resBox(r0.id); });
      // never two cards on top of each other: push the lower one down (or up at the bottom edge)
      var ids = Y.reservoirs.map(function(r0){ return r0.id; });
      for(var pass = 0; pass < 4; pass++) for(var i = 0; i < ids.length; i++) for(var j = i + 1; j < ids.length; j++){
        var A = G.box[ids[i]], B = G.box[ids[j]];
        if(A.x + A.w + 6 <= B.x || B.x + B.w + 6 <= A.x || A.y + A.h + 6 <= B.y || B.y + B.h + 6 <= A.y) continue;
        var lo = A.cy > B.cy ? A : B, hi = lo === A ? B : A, dy = hi.y + hi.h + 6 - lo.y;
        if(lo.y + lo.h + dy > G.H - 4){ hi.y -= dy; hi.cy -= dy; } else { lo.y += dy; lo.cy += dy; }
      }
      var ro = [];
      Y.reservoirs.forEach(function(r0){
        var b = G.box[r0.id], here = r0.id === t.at;
        ro.push('<g class="cyv-card' + (here ? ' is-here' : '') + '" data-id="' + r0.id + '"><rect x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" rx="10"/>' +
          T_(b.cx, b.y + G.f.name + 5, b.name, 'cyv-rname', 'middle', G.f.name) + T_(b.cx, b.y + G.f.name + G.f.amt + (G.phone ? 14 : 18), b.sub, 'cyv-ramt', 'middle', G.f.amt) + '</g>');
      });
      gRes.innerHTML = ro.join('');
      // the network: every process of this cycle as a quiet line; the atom's trail and the human flow stronger
      var net = [], opts = options(), trail = t.trail;
      procs().forEach(function(p){
        var c = curve(p), cls = 'cyv-flow', isOpt = opts.indexOf(p) > -1, inTrail = trail.indexOf(p.id) > -1;
        if(p.human) cls += ' is-human'; else if(isOpt) cls += ' is-opt'; else if(inTrail) cls += ' is-trail';
        net.push('<path class="' + cls + '" data-p="' + p.id + '" d="' + c.d + '" style="stroke-width:' + r1(p.human || isOpt ? Math.max(3, widthOf(p)) : inTrail ? 2.6 : 1.6) + 'px" marker-end="url(#' + (p.human ? 'cyv-ah-h' : isOpt ? 'cyv-ah-on' : 'cyv-ah') + ')"/>');
        // what moves, moving: light beads run along the paths that can carry the atom on
        if(isOpt || (p.human && t.on)) net.push('<path class="fx-flow cyv-pulse" style="--fx-x:-18px;--fx-d:1.1s;stroke-width:' + r1(Math.max(1.8, widthOf(p) * 0.45)) + 'px" d="' + c.d + '"/>');
        if(p.human && t.on){ for(var k = 0; k < 5; k++){ var pt = c.at(((t.year * 0.37 + k / 5) % 1)); net.push('<circle class="cyv-dot" cx="' + r1(pt[0]) + '" cy="' + r1(pt[1]) + '" r="3.4"/>'); } }
      });
      gNet.innerHTML = net.join('');
      // the choices: a name pill on each process that can move the atom on from here (taps follow what is drawn)
      var rest = atomRest(), rr = tokR() + 1;
      var oo = [], placed = Y.reservoirs.map(function(r0){ var b = G.box[r0.id]; return [b.x - 2, b.y - 2, b.w + 4, b.h + 4]; }).concat([G.actorLab, G.actorAll, [rest[0] - rr, rest[1] - rr, 2 * rr, 2 * rr]]);
      G.optBoxes = [];
      optTaps.forEach(function(tp){ tp.el.hidden = true; tp.pid = null; });
      if(!travel) opts.forEach(function(p, i){
        if(i >= optTaps.length) return;
        var c = curve(p), fs = G.f.opt, lab = (p.n ? p.n + '. ' : '') + p.name, w = tw(lab, fs, 900) + 22, h = fs + 14, best = null, bestCost = Infinity;
        // along the curve first, then nudged off it either side; the first spot clear of every card, sign and pill wins,
        // else the one that overlaps least
        var over = function(bx){ var a0 = 0; placed.forEach(function(q){ if(!q) return; var ox = Math.min(bx[0] + bx[2] + 8, q[0] + q[2] + 8) - Math.max(bx[0], q[0]), oy = Math.min(bx[1] + bx[3] + 8, q[1] + q[3] + 8) - Math.max(bx[1], q[1]); if(ox > 0 && oy > 0) a0 += ox * oy; }); return a0; };
        [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, 0.12, 0.88].some(function(tt){
          return [0, -1, 1, -2, 2, -3, 3, -4, 4].some(function(side){
            var pt = c.at(tt), bx = [clamp(pt[0] - w / 2, 4, G.W - w - 4), clamp(pt[1] - h / 2 + side * (h + 6), 4, G.H - h - 4), w, h], cost = over(bx) + Math.abs(side) * 30 + Math.abs(tt - 0.5) * 40;
            if(over(bx) === 0){ best = bx; return true; }
            if(cost < bestCost){ bestCost = cost; best = bx; }
            return false;
          });
        });
        placed.push(best); G.optBoxes.push(best);
        oo.push('<g class="cyv-opill' + (p.human ? ' is-human' : '') + '"><rect x="' + r1(best[0]) + '" y="' + r1(best[1]) + '" width="' + r1(best[2]) + '" height="' + r1(best[3]) + '" rx="' + r1(h / 2) + '"/>' + T_(best[0] + w / 2, best[1] + h / 2 + fs * 0.36, lab, '', 'middle', fs) + '</g>');
        var tp = optTaps[i]; tp.pid = p.id; tp.el.hidden = false;
        var tb = [best[0] - 2, best[1] - Math.max(2, (44 - h) / 2), best[2] + 4, Math.max(44, h + 4)];
        tb[0] = clamp(tb[0], 1, G.W - tb[2] - 1); tb[1] = clamp(tb[1], 1, G.H - tb[3] - 1);
        tp.place(tb); tp.el.setAttribute('aria-label', p.name + ': move the atom from ' + CY.res(st.cy, p.from).name.toLowerCase() + ' to ' + CY.res(st.cy, p.to).name.toLowerCase());
      });
      gOpt.innerHTML = oo.join('');
      // the atom
      var ap = travel ? travel.pt : atomRest();
      var tr = tokR();
      gAtom.innerHTML = '<g class="cyv-tok is-' + st.cy + '" transform="translate(' + r1(ap[0]) + ' ' + r1(ap[1]) + ')"><circle r="' + tr + '"/>' + T_(0, 4.2, EL[st.cy], 'cyv-tokt', 'middle', st.cy === 'water' ? 11.5 : (G.phone ? 12 : 13)) + '</g>';
      G.atom = ap;
      // the dead end: nothing natural moves it on from here
      var stuck = !travel && !opts.length;
      again.hidden = !t.steps && !stuck;
      // time row and cause line
      timeRow.hidden = !t.on;
      if(t.on) prog.name('Year ' + Math.floor(t.year));
      causeNow(stuck);
      drawActorOnly();
      placeCue();
    }
    function drawActorOnly(){ if(G) drawActor(); }
    function tokR(){ return st.cy === 'water' ? (G.phone ? 16 : 18) : (G.phone ? 12 : 14); }
    function atomRest(){ var b = G.box[TS().at], r = tokR(); return [clamp(b.x + b.w + r - 6, r + 2, G.W - r - 2), clamp(b.y - r + 8, r + 2, G.H - r - 2)]; }
    function causeNow(stuck){
      var t = TS(), Y = CY.CYCLES[st.cy];
      if(st.take && t.on && t.year >= CYEARS){ cause.take(TAKE[st.cy]); live.textContent = TAKE[st.cy]; return; }
      if(st.last === 'run' && t.on){
        var R0 = run(st.cy), ch = Y.changes.filter(function(c){ return c.id === ACTOR[st.cy]; })[0], yr = Math.floor(t.year), parts = [{ t: ACTOR_NAME[st.cy], role: 'human' }];
        if(st.cy === 'carbon'){ var a = curPools.atm; parts.push({ t: '+' + ch.rate + ' GtC a year', role: 'human' }, { t: 'Year ' + yr + ': air ' + grp(Math.round(a)) + ' GtC, ' + Math.round(a / CY.PPM) + ' ppm', role: 'el' }); }
        else if(st.cy === 'water'){ var gw = curPools.ground, d = (gw - 15300000) / 15300000 * 100; parts.push({ t: grp(ch.rate) + ' km³ a year', role: 'human' }, { t: 'Year ' + yr + ': groundwater ' + (d < 0 ? '−' : '+') + Math.abs(d).toFixed(1) + '%', role: 'el' }); }
        else { var key = st.cy === 'nitrogen' ? 'water' : 'ocean', v = curPools[key], dd = Math.round(v - 100); parts.push({ t: st.cy === 'nitrogen' ? 'Extra nitrate on the fields' : 'Rock to fields in years', role: 'human' }, { t: 'Year ' + yr + ': ' + (st.cy === 'nitrogen' ? 'streams and ocean' : 'ocean and lakes') + ' ' + (dd >= 0 ? '+' : '−') + Math.abs(dd) + '%', role: 'el' }); }
        cause.set(parts); live.textContent = cause.text(); return;
      }
      if(stuck){ var here = CY.res(st.cy, t.at); cause.set([{ t: here.name, role: 'el' }, { t: 'No natural process moves it on quickly', role: 'n' }]); live.textContent = cause.text(); return; }
      if(t.trail.length){
        var p = CY.proc(st.cy, t.trail[t.trail.length - 1]), fl = flowOf(p), who = WHO[st.cy][p.id] || '';
        var amt = Y.relative ? (SLOW_WORDS[p.id] ? 'over ' + SLOW_WORDS[p.id] : who) : (p.slow || SLOW_WORDS[p.id] ? 'over ' + (SLOW_WORDS[p.id] || 'a long time') : grp(fl) + ' ' + Y.funit.replace('/yr', ' a year'));
        cause.set([{ t: p.name, role: p.human ? 'human' : 'el' }, { t: 'into ' + CY.res(st.cy, p.to).name.toLowerCase(), role: 'n' }, { t: amt, role: 'n' }]);
      } else cause.set([{ t: 'One ' + (st.cy === 'water' ? 'water molecule' : st.cy + ' atom'), role: 'el' }, { t: 'in ' + CY.res(st.cy, t.at).name.toLowerCase(), role: 'n' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- moving the atom */
    function move(pid){
      if(travel) return;
      var p = CY.proc(st.cy, pid), t = TS(), c = curve(p);
      st.take = false; st.last = 'move';
      if(K.reduced()){ t.at = p.to; t.trail.push(p.id); if(t.trail.length > 3) t.trail.shift(); t.steps++; xfade(); paint(); say(p); return; }
      var t0 = 0, dur = 1100;
      travel = { pt: c.at(0), p: p };
      paint();
      function fr(ts){ if(!travel) return; if(!t0) t0 = ts; var f = Math.min(1, (ts - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        travel.pt = c.at(e); var g = gAtom.querySelector('.cyv-tok'); if(g) g.setAttribute('transform', 'translate(' + r1(travel.pt[0]) + ' ' + r1(travel.pt[1]) + ')');
        if(f < 1) raf = requestAnimationFrame(fr); else { raf = 0; travel = null; t.at = p.to; t.trail.push(p.id); if(t.trail.length > 3) t.trail.shift(); t.steps++; paint(); say(p); } }
      raf = requestAnimationFrame(fr);
    }
    function say(p){ live.textContent = p.name + ': the atom moved to ' + CY.res(st.cy, p.to).name.toLowerCase() + '. ' + cause.text(); }
    function newAtom(){ stopAnims(); var t = TS(); t.at = START[st.cy]; t.trail = []; t.steps = 0; st.last = 'move'; st.take = false; xfade(); paint(); }
    function toggleActor(){
      var t = TS(); player.stop(); st.take = false;
      if(t.on){ t.on = false; t.year = 0; st.last = 'move'; xfade(); paint(); return; }
      t.on = true; t.year = 0; prog.value(0); st.last = 'run'; paint();
      if(!K.reduced()) player.start(); else { t.year = CYEARS; prog.value(CYEARS); st.take = true; xfade(); paint(); }
    }
    function stopAnims(){ cancelAnimationFrame(raf); raf = 0; if(travel){ var t = TS(); t.at = travel.p.to; t.trail.push(travel.p.id); if(t.trail.length > 3) t.trail.shift(); t.steps++; travel = null; } player.stop(); }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function setTab(v){
      stopAnims(); st.cy = v; st.take = false; st.last = TS().on ? 'run' : 'move';
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      prog.value(Math.floor(TS().year));
      xfade(); layoutNow(true); refHtml();
    }

    /* ---------------------------------------------------- layout */
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      defsOnce(); curPools = pools(); drawScene(); paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }
    var sceneKey = '';
    var paint0 = paint;
    paint = function(){ if(G){ var k = st.cy + '/' + (TS().on ? Math.round(TS().year / 4) : 'off') + '/' + G.W + 'x' + G.H; if(k !== sceneKey){ sceneKey = k; curPools = pools(); drawScene(); } } paint0(); if(!travel && !player.playing()){ clearTimeout(refT); refT = setTimeout(refHtml, 150); } };
    var refT = null;

    /* ---------------------------------------------------- Show me how */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      tour = K.tour({ key: 'apenv-cycles', label: 'Show me how', steps: [
        { id: 'move', text: 'The atom sits in a reservoir. Tap one of the named processes to move it on.', target: function(){ return optTaps[0].el.hidden ? sceneBox : optTaps[0].el; } },
        { id: 'net', text: 'The quiet lines are the cycle’s other processes; the atom can take them from other reservoirs. It is never used up.', target: function(){ return sceneBox; } },
        { id: 'actor', text: 'Tap the ' + ACTOR_NAME[st.cy].toLowerCase() + ' sign to switch on a human change and watch the years run.', target: function(){ return cAct.el; } }] });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var Y = CY.CYCLES[st.cy], unit = Y.relative ? '' : ' (' + Y.funit + ')';
      var rows = Y.processes.map(function(p){ return [esc(p.name) + (p.human ? ' (people)' : ''), esc(CY.res(st.cy, p.from).name + ' → ' + CY.res(st.cy, p.to).name), esc(p.agent + ' ' + p.what), Y.relative ? (p.human ? 'added by people' : '') : (p.human ? 'added by people' : grp(p.flux))]; });
      var res = Y.reservoirs.map(function(r0){ return [esc(r0.name), esc(r0.what), Y.relative ? (r0.fixed ? 'very large' : '100 (relative)') : esc(amtText(r0, r0.amount))]; });
      var other = Y.changes.filter(function(c){ return c.id !== ACTOR[st.cy]; }).map(function(c){
        var R0 = CY.simulate(st.cy, [c.id], 50), ch = Y.reservoirs.filter(function(r0){ return !r0.fixed && (CY.DIR[st.cy][c.id] || {})[r0.id]; }).map(function(r0){ var d = (R0.pools[50][r0.id] - r0.amount) / r0.amount * 100; return Math.abs(d) >= 3 ? r0.name.toLowerCase() + ' ' + (d > 0 ? '+' : '−') + Math.round(Math.abs(d)) + '%' : null; }).filter(Boolean);
        return '<li><b>' + esc(c.name) + '</b>: after 50 years in the model, ' + (ch.length ? esc(ch.join(', ')) : 'small changes everywhere') + '.</li>';
      }).join('');
      var h = '<p class="cyv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<p>Before any human change the cycle is balanced: every reservoir gains as much as it loses each year, so the atom can keep moving forever without any reservoir running out. ' + (Y.relative ? 'Amounts in this cycle are relative (100 = before the change).' : 'Amounts are rounded from IPCC AR6 (carbon, in GtC) and Trenberth et al. 2007 (water, in km³).') + '</p>' +
        T.dataTable(['Process', 'From → to', 'Who or what', 'Flow' + unit], rows, 'Every process of the ' + Y.name.toLowerCase()) +
        T.dataTable(['Reservoir', 'What it holds', 'Amount'], res, 'The reservoirs');
      if(st.cy === 'carbon') h += '<p><b>The carbon budget.</b> In recent years people have released about ' + (9.5 + 1.5) + ' GtC a year (fossil fuels about 9.5, clearing forests about 1.5). About 45% stays in the air, about 25% goes into the ocean and about 30% into land plants and soils (Global Carbon Project). 1 ppm of CO₂ = 2.12 GtC, so 4.95 GtC a year left in the air raises CO₂ by about 2.3 ppm a year.</p>';
      if(st.cy === 'nitrogen') h += '<p><b>The exam order.</b> 1 nitrogen fixation (N₂ to ammonium), 2 nitrification (ammonium to nitrite to nitrate), 3 assimilation (into proteins and DNA), 4 ammonification (wastes and dead matter back to ammonium), 5 denitrification (nitrate back to N₂). Lightning also fixes a little nitrogen.</p>';
      if(st.cy === 'phosphorus') h += '<p><b>No gas phase.</b> Phosphorus has no common gas form, so it never passes through the air: it moves from rock to soil to living things and water, settles as sediment and returns to land only when rock is lifted up, over millions of years. That is why it is so often the nutrient that limits plant and algae growth.</p>';
      if(st.cy === 'water') h += '<p><b>Residence time.</b> A water molecule stays in the air about 9 days, in the ocean about 3,200 years, in deep groundwater thousands of years. The water table near a heavily pumped well falls in a cone; on the picture the cone grows with the years of pumping.</p>';
      h += '<h3 class="ls-title-l">Other human changes</h3><ul>' + other + '</ul><p class="bt-small">These and the process and reservoir questions are in Test yourself.</p>';
      ref.innerHTML = h;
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
      if(s.mode() === 'explore'){ cue.show(); placeCue(); }
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__cyv = { G: function(){ return G; }, S: function(){ return { cy: st.cy, at: TS().at, trail: TS().trail.slice(), steps: TS().steps, on: TS().on, year: TS().year, take: st.take, last: st.last }; },
      pools: function(){ return curPools; }, options: function(){ return options().map(function(p){ return p.id; }); }, busy: function(){ return !!travel || player.playing(); },
      move: move, actor: toggleActor, newAtom: newAtom,
      set: function(o){ stopAnims(); if(o.cy && o.cy !== st.cy){ tabs.value(o.cy); setTab(o.cy); } var t = TS();
        if(o.at){ t.at = o.at; t.trail = o.trail || []; t.steps = t.trail.length; st.last = 'move'; }
        if(o.on != null){ t.on = o.on; t.year = o.year || 0; prog.value(Math.floor(t.year)); st.last = o.on ? 'run' : 'move'; }
        st.take = !!o.take; paint(); } };
    return {
      studio: studio,
      active: function(on){ st.mode = on ? 'explore' : 'quiz'; if(on){ setTimeout(function(){ layoutNow(true); }, 30); } else { stopAnims(); stopTour(); hideCue(false); } }
    };
  }

  /* After a step the drill clears its Check button (the focused element),
     and the figure redraws: keep focus in the drill, on the next step's
     first input, else on the feedback just given, never the page start. */
  function keepFocus(api){
    setTimeout(function(){
      var a = document.activeElement;
      if(a && a !== document.body && document.contains(a) && a.offsetParent !== null) return;
      var area = api.area, root = (area && area.closest('.ls-root')) || document;
      var steps = [].slice.call(root.querySelectorAll('form.cd-step'));
      var open = steps.filter(function(f){ return f.querySelector('button[type=submit]'); }).pop();
      var t = open && [].slice.call(open.querySelectorAll('input:not([readonly]):not([disabled])')).filter(function(x){ return x.offsetParent !== null; })[0];
      if(!t){ var fb = steps.length ? steps[steps.length - 1].querySelector('.cd-fb') : null; if(fb){ fb.setAttribute('tabindex', '-1'); t = fb; } }
      if(!t) t = root.querySelector('.cd-again');
      if(t) try{ t.focus({ preventScroll: true }); }catch(e){}
    }, 30);
  }
  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: SLUG, noun: 'drill',
      generate: function(r, ctx, type){ return CY.generate(r, ctx, type); },
      types: [{ value: 'process', label: 'Name the process' }, { value: 'nitrogen', label: 'Nitrogen in order' }, { value: 'reservoir', label: 'Reservoirs' }, { value: 'human', label: 'Human changes' }, { value: 'budget', label: 'Carbon budget (GtC, ppm)' }, { value: 'residence', label: 'Residence time' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { process: 'Which process moves it?', nitrogen: 'Follow a nitrogen atom', reservoir: 'Where is it stored?', human: 'What people change', budget: 'The carbon budget', residence: 'How long does it stay?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; figure(el, p, {}); },
      onStep: function(s, right, api){ keepFocus(api); api.done = api.done || {}; api.done[s.key] = true; figure(api.fig, api.problem, api.done); },
      refit: function(api){ figure(api.fig, api.problem, api.done || {}); }
    });
  }
  function figure(el, p, done){
    var f = p.figure || {}, phone = (window.innerWidth || 1280) <= 640, W = phone ? 400 : 760, H = phone ? 480 : T.figSize(760, 470, { max: 0.8 })[1], cy = f.cycle || 'carbon', on = {};
    (f.changes || []).forEach(function(c){ on[c] = true; });
    var mk = 'cyq' + (++mkN);
    var o = { W: W, H: H, on: on, mk: mk, interactive: false };
    if(p.type === 'process'){ o.ask = f.ask; o.hideName = !(done && done.name); o.hideLabels = true; if(done && done.name) o.sel = f.ask; }
    if(p.type === 'nitrogen'){ var k = Object.keys(done || {}).length; var ids = CY.NORDER.slice(0, f.numbered + k); o.hideLabels = true; o.sel = ids[ids.length - 1]; }
    if(p.type === 'reservoir' || p.type === 'residence') o.hideLabels = true;
    if(p.type === 'budget'){ o.hideLabels = true; o.on = { fuel: true, forest: true }; }
    var g = draw(cy, o);
    var extra = '';
    if(p.type === 'budget'){
      // on a phone the ledger goes in a band under the picture, clear of the Atmosphere card (review S15)
      var b = f.budget, lh = phone ? 17 : 19, x = phone ? 24 : W - 210, y = phone ? H + 10 : 18;
      if(phone) H += lh * 5 + 26;
      extra = '<g class="cy-ledger"><rect x="' + (x - 10) + '" y="' + (y - 4) + '" width="' + (phone ? 152 : 206) + '" height="' + (lh * 5 + 12) + '" rx="10"/>' +
        [['Sources (GtC)', '', 'h'], ['Fossil fuels', '+' + b.ff, 'src'], ['Forest clearing', '+' + b.luc, 'src'], ['Ocean', '−' + b.oc, 'snk'], ['Land plants, soil', '−' + b.ld, 'snk']].map(function(r, i){ return '<text class="cy-led ' + r[2] + '" x="' + x + '" y="' + (y + lh * (i + 0.8)) + '">' + esc(i ? r[0] : 'One year, in GtC') + '</text>' + (r[1] ? '<text class="cy-led ' + r[2] + '" x="' + (x + (phone ? 132 : 186)) + '" y="' + (y + lh * (i + 0.8)) + '" text-anchor="end">' + esc(r[1]) + '</text>' : ''); }).join('') + '</g>';
    }
    var label = CY.CYCLES[cy].name + (p.type === 'process' ? ', with one process marked by a question mark' : '');
    el.innerHTML = '<figure class="cy-qfig"><svg class="cy-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + defs(mk) + g.svg + extra + '</svg></figure>';
  }
})();
