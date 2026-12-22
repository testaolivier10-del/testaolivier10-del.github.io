/* Sampling lab, tools v2 (docs/tools-v2-stat-sampling-lab-brief.md; the standard: docs/tools-v2-standard.md), on the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApStatTools.studioKit2. OWNED BY THIS TOOL ONLY.
   The model is ApStatMath.samplingLab (statistics/assets/tools/math/sampling-lab.js). Styles: sampling-lab.css.

   EXPLORE (free play, nothing graded, no side panel), one screen:
     The population is drawn (households on a hillside, plots in a tomato field, students in classrooms), each unit
     shaded by its value. Beside it (below on phones) the board: one row of sample means for each way of sampling,
     the blue line at the population mean μ. Main control: a method card (the row's name, tapped), then Draw a
     sample: the chosen units light up in the order the method picks them (the strata line, the chosen streets or
     rows or rooms, the surveyor at the convenience spot shown on the scene), and the sample's mean drops into its
     row. Draw 100 streams a hundred more means into the row, so bias (a row off μ in one direction) and
     variability (a wide row) are seen, not told. Quiet: the sample size knob in the board's header (a change starts
     the rows again), the population picker, Start over. Tap a unit to read its value.
     Every count, center and mean on screen is read from what is drawn in that frame: a row counts the dots that
     have landed, the cause line's x̄ is the mean of the lit units.
   TEST YOURSELF (unchanged): the drill (four kinds: method, procedure, bias, numbers) with its figure, first tries
   recorded as sampling-lab:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath, P = window.ApStatPlot;
  if(!T || !M || !M.samplingLab) return;
  var S = M.samplingLab, esc = T.esc, SLUG = 'sampling-lab';
  var SCENE_FOR = { school: 'school', town: 'street', farm: 'field', factory: null, hospital: null };

  function fx(x, d){ return T.F(x, d == null ? 2 : d); }
  function hash(i, k){ var h = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503); h ^= h >>> 13; return Math.abs(h) % 997; }

  /* ------------------------------------------------------- the scene */
  /* layout(scene, pop) -> { W, H, at: [{ x, y, w, h }], bg, bands: { strata:
     [{ x, y, w, h, name }], clusters: [{ x, y, w, h, name }] } } in viewBox
     units, and units(scene, pop, o) draws every unit there. */
  function layout(sc, pop){
    var L = { at: [], strata: [], clusters: [] }, bg = [];
    if(sc.kind === 'houses'){
      var W = 1000, m = 16, cw = (W - 2 * m) / sc.cols, rh = 86, top = 40, split = sc.strata.groups[1].from, gapY = 34;
      var rowY = function(y){ return top + y * rh + (y >= split ? gapY : 0); };
      L.W = W; L.H = top + sc.rows * rh + gapY + 44;
      // hill above, river below; the side-of-town bands are the strata
      sc.strata.groups.forEach(function(g, k){
        var y0 = rowY(g.from) - (k ? gapY : top) + 4, y1 = k ? L.H - 30 : rowY(g.to) + rh - 2;
        L.strata.push({ x: 4, y: y0, w: W - 8, h: y1 - y0, name: g.name });
        bg.push('<rect class="sl-land sl-land-' + k + '" x="0" y="' + y0 + '" width="' + W + '" height="' + (y1 - y0 + 6) + '"/>');
      });
      bg.push('<path class="sl-river" d="M0 ' + (L.H - 30) + ' C 160 ' + (L.H - 44) + ', 320 ' + (L.H - 14) + ', 500 ' + (L.H - 30) + ' S 840 ' + (L.H - 44) + ', 1000 ' + (L.H - 28) + ' V ' + L.H + ' H 0 Z"/>');
      bg.push('<path class="sl-ripple" d="M60 ' + (L.H - 14) + ' q 20 -6 40 0 M300 ' + (L.H - 10) + ' q 20 -6 40 0 M620 ' + (L.H - 12) + ' q 20 -6 40 0 M860 ' + (L.H - 9) + ' q 20 -6 40 0"/>');
      for(var y = 0; y < sc.rows; y++){
        var ly = rowY(y) + 62;
        bg.push('<rect class="sl-lane" x="0" y="' + ly + '" width="' + W + '" height="16"/><text class="sl-lane-t" x="10" y="' + (ly + 12) + '" data-y="' + (ly + 12) + '" data-gy="' + (rowY(y) + 40) + '">' + esc(sc.clusters.names[y]) + '</text>');
        L.clusters.push({ x: 6, y: rowY(y) - 4, w: W - 12, h: rh - 4, name: sc.clusters.names[y] });
      }
      L.zones = [{ x: 14, y: 27, name: sc.strata.groups[0].name }, { x: 14, y: rowY(split) - 11, name: sc.strata.groups[1].name }];
      pop.units.forEach(function(u){ L.at.push({ x: m + u.col * cw, y: rowY(u.row), w: cw, h: 60 }); });
    } else if(sc.kind === 'plots'){
      var W2 = 1000, x0 = 78, x1 = 922, y0 = 44, cs = (x1 - x0) / sc.cols;
      L.W = W2; L.H = y0 + sc.rows * cs + 16;
      bg.push('<rect class="sl-grass" x="0" y="0" width="' + W2 + '" height="' + L.H + '"/>');
      bg.push('<rect class="sl-road" x="8" y="0" width="54" height="' + L.H + '"/><path class="sl-road-d" d="M35 6 V ' + (L.H - 6) + '"/><text class="sl-vert" transform="translate(28 ' + (L.H / 2) + ') rotate(-90)" text-anchor="middle">Farm road</text>');
      bg.push('<rect class="sl-canal" x="' + (x1 + 14) + '" y="0" width="56" height="' + L.H + '"/><path class="sl-ripple" d="' + [0.1, 0.26, 0.74, 0.9].map(function(f){ var yy = L.H * f; return 'M' + (x1 + 26) + ' ' + yy + ' q 8 -5 16 0 t 16 0'; }).join(' ') + '"/><text class="sl-vert" transform="translate(' + (x1 + 48) + ' ' + (L.H / 2) + ') rotate(90)" text-anchor="middle">Irrigation canal</text>');
      sc.strata.groups.forEach(function(g, k){
        var a = x0 + g.from * cs, b = x0 + (g.to + 1) * cs;
        L.strata.push({ x: a - 4, y: y0 - 8, w: b - a + 8, h: sc.rows * cs + 12, name: g.name });
        (L.zones = L.zones || []).push({ x: (a + b) / 2, y: 30, name: g.name, mid: true });
      });
      for(var ry = 0; ry < sc.rows; ry++) L.clusters.push({ x: x0 - 5, y: y0 + ry * cs - 5, w: x1 - x0 + 10, h: cs + 10, name: sc.clusters.names[ry] });
      pop.units.forEach(function(u){ L.at.push({ x: x0 + u.col * cs, y: y0 + u.row * cs, w: cs, h: cs }); });
    } else {
      var R = sc.clusters.rooms, W3 = 1000, mg = 14, gap = 12, rw = (W3 - 2 * mg - 3 * gap) / 4, rhh = 300, hall = 74, t0 = 22;
      L.W = W3; L.H = t0 + 2 * rhh + hall + 18;
      bg.push('<rect class="sl-floor" x="0" y="0" width="' + W3 + '" height="' + L.H + '"/>');
      var hy = t0 + rhh;
      bg.push('<rect class="sl-hall" x="0" y="' + hy + '" width="' + W3 + '" height="' + hall + '"/><text class="sl-hall-t" x="' + (W3 / 2) + '" y="' + (hy + hall / 2 + 6) + '" text-anchor="middle">Hallway</text>');
      bg.push('<rect class="sl-office" x="' + mg + '" y="' + (hy + 10) + '" width="150" height="' + (hall - 20) + '" rx="8"/><text class="sl-office-t" x="' + (mg + 75) + '" y="' + (hy + hall / 2 + 6) + '" text-anchor="middle">Main office</text>');
      for(var q = 0; q < R.count; q++){
        var col = q % 4, top2 = q < 4, rx = mg + col * (rw + gap), ry2 = top2 ? t0 : hy + hall;
        var doorX = rx + rw - 64, wallY = top2 ? ry2 + rhh : ry2;
        bg.push('<rect class="sl-room" x="' + rx + '" y="' + ry2 + '" width="' + rw + '" height="' + rhh + '" rx="6"/>');
        bg.push('<path class="sl-door" d="M' + doorX + ' ' + wallY + ' h 40"/>');
        var by = top2 ? ry2 + 16 : ry2 + rhh - 22;
        bg.push('<rect class="sl-board" x="' + (rx + 30) + '" y="' + by + '" width="' + (rw - 60) + '" height="7" rx="3"/>');
        var ty = top2 ? ry2 + 44 : ry2 + rhh - 34;
        bg.push('<text class="sl-room-t" x="' + (rx + 14) + '" y="' + ty + '">' + esc(sc.clusters.names[q]) + '</text><text class="sl-room-g" x="' + (rx + rw - 14) + '" y="' + ty + '" text-anchor="end">' + esc(sc.strata.groups[pop.units.filter(function(u){ return u.room === q; })[0].stratum].name) + '</text>' +
          '<text class="sl-room-g2" x="' + (rx + 14) + '" y="' + (top2 ? ty + 30 : ty - 34) + '">' + esc(sc.strata.groups[pop.units.filter(function(u){ return u.room === q; })[0].stratum].name) + '</text>');
        L.clusters.push({ x: rx - 4, y: ry2 - 4, w: rw + 8, h: rhh + 8, name: sc.clusters.names[q] });
        var sx = (rw - 20) / R.seatCols, sy = (rhh - 86) / R.seatRows, sy0 = top2 ? ry2 + 58 : ry2 + 12;
        for(var s2 = 0; s2 < R.seatRows * R.seatCols; s2++){
          L.at.push({ x: rx + 10 + (s2 % R.seatCols) * sx, y: sy0 + Math.floor(s2 / R.seatCols) * sy, w: sx, h: sy });
        }
      }
      // grade strata: the two rooms of each grade
      sc.strata.groups.forEach(function(g){
        var a = L.clusters[g.from], b = L.clusters[g.to];
        L.strata.push({ x: Math.min(a.x, b.x) - 2, y: Math.min(a.y, b.y) - 2, w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x) + 4, h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y) + 4, name: g.name });
      });
    }
    L.bg = bg.join('');
    return L;
  }
  /* The value scale (5 tones, light to strong) for "Show each value". */
  function tone(v, lo, hi){ return Math.max(0, Math.min(4, Math.floor((v - lo) / (hi - lo + 1e-9) * 5))); }
  function unitSvg(sc, u, a, o){
    var cls = 'sl-u' + (o.values ? ' sl-tone-' + tone(u.value, o.lo, o.hi) : '');
    var g = '<g class="' + cls + '" data-i="' + u.i + '">';
    if(sc.kind === 'houses'){
      var cx = a.x + a.w / 2, base = a.y + 58, w = 76, h = 36, rf = hash(u.i, 1) % 4, wl = hash(u.i, 2) % 3, big = u.stratum === 0;
      if(big){ w = 80; h = 38; }
      var l = cx - w / 2;
      if(hash(u.i, 3) % 3 === 0) g += '<circle class="sl-bush" cx="' + (l - 3) + '" cy="' + (base - 7) + '" r="8"/>';
      g += '<rect class="sl-wall sl-wall-' + wl + '" x="' + l + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '"/>' +
        '<path class="sl-roof sl-roof-' + rf + '" d="M' + (l - 6) + ' ' + (base - h + 1) + ' L' + cx + ' ' + (base - h - 20) + ' L' + (l + w + 6) + ' ' + (base - h + 1) + ' Z"/>' +
        '<rect class="sl-win" x="' + (l + 8) + '" y="' + (base - h + 8) + '" width="13" height="12" rx="1.5"/><rect class="sl-win" x="' + (l + w - 21) + '" y="' + (base - h + 8) + '" width="13" height="12" rx="1.5"/>' +
        '<rect class="sl-doorx" x="' + (cx - 7) + '" y="' + (base - 19) + '" width="14" height="19" rx="1.5"/>' +
        (big && hash(u.i, 4) % 2 ? '<rect class="sl-chim" x="' + (l + w - 16) + '" y="' + (base - h - 18) + '" width="8" height="14"/>' : '') +
        '<rect class="sl-hit" x="' + a.x + '" y="' + (a.y - 4) + '" width="' + a.w + '" height="' + (a.h + 4) + '"/>' +
        '<text class="sl-lab" x="' + (l + w + 3) + '" y="' + (base - 2) + '">' + u.label + '</text>';
    } else if(sc.kind === 'plots'){
      var pad = 3, x = a.x + pad, y = a.y + pad, s = a.w - 2 * pad, zone = u.stratum;
      g += '<rect class="sl-soil sl-soil-' + zone + '" x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="4"/>';
      var plants = '';
      for(var rr = 0; rr < 3; rr++){
        var py = y + s * (0.22 + rr * 0.28);
        plants += '<path class="sl-furrow" d="M' + (x + 6) + ' ' + (py + 7) + ' H ' + (x + s - 6) + '"/>';
        for(var cc = 0; cc < 4; cc++){
          var px = x + s * (0.17 + cc * 0.22), big2 = zone === 1 ? 7.4 : 6.2;
          plants += '<circle class="sl-leaf" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + big2 + '"/>' + ((cc + rr + u.i) % 2 ? '<circle class="sl-fruit" cx="' + (px + 3).toFixed(1) + '" cy="' + (py + 2).toFixed(1) + '" r="2.4"/>' : '');
        }
      }
      g += plants + '<rect class="sl-hit" x="' + a.x + '" y="' + a.y + '" width="' + a.w + '" height="' + a.h + '"/><text class="sl-lab sl-lab-plot" x="' + (x + 5) + '" y="' + (y + 13) + '">' + u.label + '</text>';
    } else {
      var cx2 = a.x + a.w / 2, base = a.y + a.h * 0.74, skin = hash(u.i, 5) % 4, hair = hash(u.i, 6) % 4, hy = base - 27;
      // a student at a desk, seen from the front: shoulders, head, hair, desk
      g += '<path class="sl-shirt sl-shirt-' + (hash(u.i, 7) % 4) + '" d="M' + (cx2 - 17) + ' ' + base + ' Q ' + (cx2 - 17) + ' ' + (base - 19) + ' ' + cx2 + ' ' + (base - 19) + ' Q ' + (cx2 + 17) + ' ' + (base - 19) + ' ' + (cx2 + 17) + ' ' + base + ' Z"/>' +
        '<circle class="sl-skin sl-skin-' + skin + '" cx="' + cx2 + '" cy="' + hy + '" r="10"/>' +
        '<path class="sl-hair sl-hair-' + hair + '" d="M' + (cx2 - 10.6) + ' ' + (hy + 1) + ' A 10.6 10.6 0 0 1 ' + (cx2 + 10.6) + ' ' + (hy + 1) + ' Q ' + (cx2 + 4) + ' ' + (hy - 6) + ' ' + (cx2 - 10.6) + ' ' + (hy + 1) + ' Z"/>' +
        '<rect class="sl-desk" x="' + (cx2 - 23) + '" y="' + (base - 3) + '" width="46" height="12" rx="2.5"/>' +
        '<rect class="sl-hit" x="' + a.x + '" y="' + a.y + '" width="' + a.w + '" height="' + a.h + '"/>' +
        '<text class="sl-lab" x="' + (cx2 + 19) + '" y="' + (base - 8) + '">' + u.label + '</text>';
    }
    return g + '</g>';
  }
  /* The ring around a chosen unit (and its label badge). */
  function ringSvg(sc, a, label){
    var cx = a.x + a.w / 2, cy, r, h;
    if(sc.kind === 'plots'){ h = '<rect class="sl-ring" x="' + (a.x + 1.5) + '" y="' + (a.y + 1.5) + '" width="' + (a.w - 3) + '" height="' + (a.h - 3) + '" rx="7"/>'; cx = a.x + a.w - 6; cy = a.y + 6; }
    else { cy = sc.kind === 'houses' ? a.y + 30 : a.y + a.h * 0.74 - 14; r = sc.kind === 'houses' ? 40 : 25; h = '<circle class="sl-ring" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '"/>'; cx += r * 0.72; cy -= r * 0.72; }
    if(label != null) h += '<g class="sl-badge"><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="15"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 5).toFixed(1) + '" text-anchor="middle">' + label + '</text></g>';
    return h;
  }
  function sceneSvg(sc, pop, L, o){
    var lo = Infinity, hi = -Infinity;
    pop.units.forEach(function(u){ lo = Math.min(lo, u.value); hi = Math.max(hi, u.value); });
    o.lo = lo; o.hi = hi;
    return '<svg class="sl-scene sl-' + sc.kind + '" viewBox="0 0 ' + L.W + ' ' + L.H + '" data-w="' + L.W + '" data-h="' + L.H + '" data-ls-text="keep" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="' + o.lid + '">' +
      '<title id="' + o.lid + '">' + esc(o.label) + '</title>' +
      '<g class="sl-bg" aria-hidden="true">' + L.bg + '</g><g class="sl-bands" aria-hidden="true"></g>' +
      '<g class="sl-units" aria-hidden="true">' + pop.units.map(function(u){ return unitSvg(sc, u, L.at[u.i], o); }).join('') + '</g>' +
      '<g class="sl-marks" aria-hidden="true"></g>' +
      (L.zones || []).map(function(z, k){ return '<text class="sl-zone" data-z="' + k + '" x="' + z.x + '" y="' + z.y + '"' + (z.mid ? ' text-anchor="middle"' : '') + '>' + esc(z.name) + '</text>'; }).join('') + '</svg>';
  }

  /* Scene text that reads at any size (audit X8). The scene is drawn in
     1000-unit coordinates and shrinks to fit the stage (to about a quarter on
     a phone), so each label's size is set from the drawn scale: at least
     11.5 px on screen. Street names that no longer fit in their lane move
     into a gutter on the left (the picture is height-bound on a phone, so
     the gutter uses spare width); a selected unit's number badge and the
     unit numbers show only where they fit (the strip under the picture
     lists the sample's numbers either way). quick: the badges only. */
  var MINPX = 11.5;
  function readable(svg, sc, quick){
    if(!svg || !svg.isConnected || !svg.getClientRects().length) return;
    var W = +svg.getAttribute('data-w'), H = +svg.getAttribute('data-h'), k = svg._k;
    function all(sel){ return Array.prototype.slice.call(svg.querySelectorAll(sel)); }
    function size(sel, css, min){ var u = Math.max(css, (min || MINPX) / k); all(sel).forEach(function(t){ t.style.fontSize = u.toFixed(1) + 'px'; }); return u; }
    if(!quick || !k){
      var gut = 0;
      for(var pass = 0; pass < 3; pass++){
        svg.setAttribute('viewBox', (-gut) + ' 0 ' + (W + gut) + ' ' + H);
        var m = svg.getScreenCTM(); if(!m || !m.a) return;
        k = svg._k = Math.abs(m.a);
        var need = 0;
        if(sc.kind === 'houses'){
          var fs = Math.max(11, MINPX / k), out = fs > 18, wmax = 0;
          all('.sl-lane-t').forEach(function(t){
            t.style.fontSize = fs.toFixed(1) + 'px';
            t.setAttribute('x', out ? -12 : 10);
            t.setAttribute('text-anchor', out ? 'end' : 'start');
            t.setAttribute('y', out ? (+t.getAttribute('data-gy') + fs * 0.35).toFixed(1) : t.getAttribute('data-y'));
            if(out) wmax = Math.max(wmax, t.getComputedTextLength());
          });
          if(out) need = Math.ceil(wmax + 24);
        }
        if(Math.abs(need - gut) < 4) break;
        gut = need;
      }
      // the streets, the land and the strata bands run into the gutter
      all('.sl-lane, .sl-land').forEach(function(r){ r.setAttribute('x', -gut); r.setAttribute('width', W + gut); });
      svg.classList.toggle('sl-gut', gut > 0);
      var z = size('.sl-zone', 21, 12.5);
      // the top label stays inside the picture
      all('.sl-zone').forEach(function(t, i){ if(sc.kind === 'plots' || i === 0) t.setAttribute('y', Math.max(sc.kind === 'plots' ? 30 : 27, z * 0.85).toFixed(1)); });
      // pass 3: with the street names out in the gutter (a small picture), the area names move to the right
      // edge, so "Hillside" no longer runs on from "Summit Rd"
      if(sc.kind === 'houses') all('.sl-zone').forEach(function(t){ var on = gut > 0; t.setAttribute('x', on ? W - 10 : 14); t.setAttribute('text-anchor', on ? 'end' : 'start'); });
      size('.sl-vert', 15);
      size('.sl-room-t', 18, 12);
      size('.sl-hall-t, .sl-office-t', 17);
      // a room's grade: beside its name while that fits, else on the line below
      var g = Math.max(15, MINPX / k), below = g > 17;
      all('.sl-room-g').forEach(function(t){ t.style.display = below ? 'none' : ''; t.style.fontSize = g.toFixed(1) + 'px'; });
      all('.sl-room-g2').forEach(function(t){ t.style.display = below ? 'inline' : 'none'; t.style.fontSize = g.toFixed(1) + 'px'; });
      // a label wider than its room or office is left out (the strip names the groups)
      if(sc.kind === 'rooms'){
        var rw = (W - 2 * 14 - 3 * 12) / 4 - 24;
        // a room's name, then its number alone ("101"), then nothing
        all('.sl-room-t').forEach(function(t){
          var full = t.getAttribute('data-full') || t.textContent; t.setAttribute('data-full', full);
          t.style.display = ''; t.textContent = full;
          if(t.getComputedTextLength() > rw){ t.textContent = full.split(' ').pop(); if(t.getComputedTextLength() > rw) t.style.display = 'none'; }
        });
        all('.sl-room-g2').forEach(function(t){ if(t.style.display !== 'none' && t.getComputedTextLength() > rw) t.style.display = 'none'; });
        all('.sl-office-t').forEach(function(t){ t.style.display = ''; if(t.getComputedTextLength() > 140) t.style.display = 'none'; });
      }
      var lab = Math.max(12, MINPX / k), labOn = lab <= 26;
      all('.sl-lab').forEach(function(t){ t.style.display = labOn ? '' : 'none'; t.style.fontSize = lab.toFixed(1) + 'px'; });
    }
    var b = Math.max(15, MINPX / k), bOn = b <= 32;
    all('.sl-badge').forEach(function(gb){
      gb.style.display = bOn ? '' : 'none';
      if(!bOn) return;
      var c = gb.querySelector('circle'), t = gb.querySelector('text');
      c.setAttribute('r', b.toFixed(1)); t.style.fontSize = b.toFixed(1) + 'px'; t.setAttribute('y', (+c.getAttribute('cy') + b * 0.34).toFixed(1));
    });
  }
  // Re-fit when the drawn size changes (the stage, Enlarge, zoom).
  function keepReadable(svg, sc){
    if(!svg) return;
    readable(svg, sc);
    if(window.ResizeObserver){ var t = 0; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(function(){ readable(svg, sc); }, 40); }).observe(svg); }
    else window.addEventListener('resize', function(){ readable(svg, sc); });
  }

  /* --------------------------------------------- the dotplot of means */
  /* rows: [{ m, means: [..], last }] in METHODS order; dom [a, b]. Drawn at
     the size of its box in CSS px, so its text is its true size. */
  /* ========================================================= EXPLORE (tools v2) */
  var NS = 'http://www.w3.org/2000/svg';
  var ROWS = ['srs', 'strat', 'cluster', 'sys', 'conv', 'vol'];
  var CARD = { srs: 'Simple random', strat: 'Stratified', cluster: 'Cluster', sys: 'Systematic', conv: 'Convenience', vol: 'Voluntary' };
  var CARD_S = { srs: 'Simple', strat: 'Stratified', cluster: 'Cluster', sys: 'Systematic', conv: 'Convenience', vol: 'Voluntary' };
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function n1(v){ return Math.round(v * 10) / 10; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function txt(e, s){ if(e.textContent !== s) e.textContent = s; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function easeOut(k){ return 1 - Math.pow(1 - k, 3); }
  function easeIO(k){ return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  var mctx = null, mCache = {}, FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
  function tw(s, px, wt){
    var k = (wt || 800) + '|' + px + '|' + s;
    if(mCache[k] != null) return mCache[k];
    if(!mctx){ var c = document.createElement('canvas'); mctx = c.getContext('2d'); }
    mctx.font = (wt || 800) + ' ' + px + 'px ' + FONT;
    return (mCache[k] = mctx.measureText(s).width);
  }
  function meanOf(a){ var s = 0; for(var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : NaN; }
  function sdOf(a){ if(a.length < 2) return 0; var m = meanOf(a), s = 0; for(var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m); return Math.sqrt(s / (a.length - 1)); }

  function explore(host, data){
    var SL = M.samplingLab, K = window.LevlKit2, scenes = ((data.explore && data.explore.scenes) || []).slice();
    var S = { sc: scenes[0], pop: null, method: 'srs', n: scenes[0].n, rows: {}, cur: null, lit: 0, sel: -1, mode: 'explore',
      phase: 'idle', fly: null, stream: null, took: {}, said: {}, last: null, note: null };
    var seed = 10000 + Math.floor(Math.random() * 89999), rng = M.rng(seed);
    ROWS.forEach(function(m){ S.rows[m] = []; });
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function sc(){ return S.sc; }
    function pop(){ return S.pop; }
    function d(){ return sc().decimals == null ? 1 : sc().decimals; }
    function vF(v, dd){ return T.F(v, dd == null ? d() + 1 : dd); }
    function unitWord(u){ var w = sc().unit; return w.charAt(0).toUpperCase() + w.slice(1) + ' ' + u.label; }
    function can(m){ return m !== 'vol' || !!sc().voluntary; }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'sl2');
    var head = K.head({ purpose: 'See how each way of choosing a sample lands', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'sl2-pick'), pick = el('select', 'sl2-sel');
    pickWrap.innerHTML = '<span class="sl2-pick-k">Population</span>';
    pick.setAttribute('aria-label', 'Population');
    pick.innerHTML = scenes.map(function(s, i){ return '<option value="' + i + '">' + esc((window.innerWidth || 1024) < 600 ? s.short : s.name) + '</option>'; }).join('');
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'sl2-scene');
    sceneBox.innerHTML = '<svg class="sl2-svg" role="img" xmlns="' + NS + '" data-ls-text="keep"><g class="sl2-land"></g><g class="sl2-proc"></g><g class="sl2-units"></g><g class="sl2-marks"></g><g class="sl2-board"></g><g class="sl2-dots"></g><g class="sl2-fly"></g><g class="sl2-labs"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gLand = svg.querySelector('.sl2-land'), gProc = svg.querySelector('.sl2-proc'), gUnits = svg.querySelector('.sl2-units'),
      gMarks = svg.querySelector('.sl2-marks'), gBoard = svg.querySelector('.sl2-board'), gDots = svg.querySelector('.sl2-dots'), gFly = svg.querySelector('.sl2-fly'), gLabs = svg.querySelector('.sl2-labs');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'sl2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'sl2-acts');
    acts.innerHTML = '<button type="button" class="tk2-btn tk2-btn-pri sl2-draw">Draw a sample</button><button type="button" class="tk2-btn sl2-100">Draw 100</button><button type="button" class="tk2-link sl2-reset" hidden>Start over</button>';
    var bDraw = acts.querySelector('.sl2-draw'), b100 = acts.querySelector('.sl2-100'), bReset = acts.querySelector('.sl2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var actLayer = K.layer(acts);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var ref = el('div', 'sl2-ref');

    /* ---------------------------------------------------- geometry (picture units = CSS px of the scene box) */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H) return null;
      var g = { W: W, H: H, wide: W >= 900, phone: W < 600 }, pad = g.phone ? 8 : 14, gap = g.phone ? 8 : 14;
      g.pad = pad;
      if(g.wide){
        var sw = Math.round((W - 2 * pad - gap) * 0.56);
        g.sc = { x: pad, y: pad, w: sw, h: H - 2 * pad };
        g.bd = { x: pad + sw + gap, y: pad, w: W - 2 * pad - gap - sw, h: H - 2 * pad };
      } else {
        var bh = clamp(Math.round((H - 2 * pad - gap) * (g.phone ? 0.5 : 0.44)), 210, 340);
        g.sc = { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad - gap - bh };
        g.bd = { x: pad, y: H - pad - bh, w: W - 2 * pad, h: bh };
      }
      // the scene: a title row, then the drawn population
      var s = g.sc;
      s.tY = s.y + 18;
      var it = sc().kind === 'plots' ? 50 : 30;
      s.inner = { x: s.x + 8, y: s.y + it, w: s.w - 16, h: s.h - it - 8 };
      // the board: a header (title, n), six rows of sample means, an axis
      var b = g.bd, phone = g.phone;
      b.head = phone ? 40 : 46; b.axisH = 42;
      b.cardW = Math.ceil(Math.max(phone ? tw('Convenience', 12.5, 900) : Math.max(tw('Simple random', 13.5, 900), tw('Convenience', 13.5, 900)), tw('1,000 samples', 11, 700)) + (phone ? 22 : 30));
      b.l = b.x + b.cardW + (phone ? 12 : 18); b.r = b.x + b.w - (phone ? 12 : 18);
      b.top = b.y + b.head; b.bot = b.y + b.h - b.axisH;
      b.rowH = (b.bot - b.top) / ROWS.length;
      b.knobY = b.y + b.head / 2 + 1;
      var nlab = tw('n = 24', 13, 900);
      b.titleW = tw('Sample means', phone ? 13 : 14, 900);
      b.track = [Math.max(b.x + 16 + b.titleW + 18 + nlab + 30, b.x + b.w * 0.5), b.knobY, b.r - 10, b.knobY];
      return g;
    }
    var DOM = null;
    function domain(){
      var lo = Infinity, hi = -Infinity;
      pop().units.forEach(function(u){ lo = Math.min(lo, u.value); hi = Math.max(hi, u.value); });
      var pad = (hi - lo) * 0.04;
      return [lo - pad, hi + pad];
    }
    function xs(v){ var b = G.bd; return b.l + (v - DOM[0]) / (DOM[1] - DOM[0]) * (b.r - b.l); }
    function rowTop(m){ return G.bd.top + ROWS.indexOf(m) * G.bd.rowH; }
    function rowBase(m){ return rowTop(m) + G.bd.rowH - 5; }

    /* ---------------------------------------------------- the population, drawn */
    var U = [], uEl = [], toneLo = 0, toneHi = 1;
    function toneOf(v){ return clamp(Math.floor((v - toneLo) / (toneHi - toneLo + 1e-9) * 5), 0, 4); }
    function place(){
      var s = sc(), P = pop(), R = G.sc.inner, out = [];
      if(s.kind === 'houses'){
        var split = s.strata.groups[1].from, fence = G.phone ? 8 : 12, river = clamp(R.h * 0.07, 12, 26);
        var rh = (R.h - fence - river) / s.rows, cw = R.w / s.cols;
        G.lane = Math.max(6, Math.min(16, rh * 0.26));
        G.rowY = function(y){ return R.y + y * rh + (y >= split ? fence : 0); };
        G.rh = rh; G.cw = cw; G.fenceY = R.y + split * rh + fence / 2; G.riverY = R.y + R.h - river;
        P.units.forEach(function(u){ var y0 = G.rowY(u.row); out.push({ x: R.x + u.col * cw, y: y0, w: cw, h: rh - G.lane, cx: R.x + (u.col + 0.5) * cw, cy: y0 + (rh - G.lane) * 0.55 }); });
      } else if(s.kind === 'plots'){
        var road = clamp(R.w * 0.07, 16, 40), canal = clamp(R.w * 0.04, 8, 22), gapX = G.phone ? 4 : 6;
        var gw = R.w - road - canal - gapX, cw2 = gw / s.cols, rh2 = R.h / s.rows;
        G.road = { x: R.x, w: road }; G.canal = { x: R.x + R.w - canal, w: canal };
        G.gx = R.x + road; G.cw = cw2; G.rh = rh2; G.splitX = G.gx + s.strata.groups[1].from * cw2 + gapX / 2; G.gapX = gapX;
        P.units.forEach(function(u){ var x0 = G.gx + u.col * cw2 + (u.col >= s.strata.groups[1].from ? gapX : 0), y0 = R.y + u.row * rh2; out.push({ x: x0, y: y0, w: cw2, h: rh2, cx: x0 + cw2 / 2, cy: y0 + rh2 / 2 }); });
      } else {
        var rooms = s.clusters.rooms, per = 4, hall = clamp(R.h * 0.1, 18, 34), labH = G.phone ? 17 : 19;
        var rw = (R.w - (per - 1) * (G.phone ? 6 : 10)) / per, rmh = (R.h - hall) / 2;
        G.rooms = [];
        for(var q = 0; q < rooms.count; q++){ var rc = q % per, rr = Math.floor(q / per); G.rooms.push({ x: R.x + rc * (rw + (G.phone ? 6 : 10)), y: R.y + rr * (rmh + hall), w: rw, h: rmh, lab: labH }); }
        G.hallY = R.y + rmh; G.hall = hall;
        P.units.forEach(function(u){
          var rm = G.rooms[u.room], sw = rm.w / rooms.seatCols, sh = (rm.h - rm.lab - 6) / rooms.seatRows;
          var x0 = rm.x + u.col * sw, y0 = rm.y + rm.lab + 3 + u.row * sh;
          out.push({ x: x0, y: y0, w: sw, h: sh, cx: x0 + sw / 2, cy: y0 + sh * 0.5 });
        });
      }
      return out;
    }
    function drawLand(){
      gLand.textContent = ''; gUnits.textContent = ''; gLabs.textContent = ''; gProc.textContent = '';
      var s = sc(), P = pop(), g = G.sc, R = g.inner;
      U = place();
      mk('rect', 'sl2-panel', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14 }, gLand);
      var title = mk('text', 'sl2-title', { x: g.x + 12, y: g.tY }, gLabs);
      title.textContent = G.phone ? s.units.charAt(0).toUpperCase() + s.units.slice(1) + ': ' + s.variable : P.N + ' ' + s.units + ': ' + s.variable;
      // the shade key: less [five shades] more, at the panel's right
      var kw = G.phone ? 60 : 90, fs = 11.5, mW = tw('more', fs, 800), lW = tw('less', fs, 800);
      var kx = g.x + g.w - 12 - mW - 6 - kw, ky = g.tY - 9;
      var key = mk('g', 'sl2-key', null, gLand);
      for(var t = 0; t < 5; t++) mk('rect', 'sl2-sw sl2-t' + t, { x: kx + t * kw / 5, y: ky, width: kw / 5 - 1, height: 10, rx: 2 }, key);
      mk('text', 'sl2-keyt', { x: kx - 6, y: g.tY, 'text-anchor': 'end' }, gLabs).textContent = 'less';
      mk('text', 'sl2-keyt', { x: kx + kw + 6, y: g.tY }, gLabs).textContent = 'more';
      // the title keeps clear of the key: shortened when it would reach it
      var room = kx - 6 - lW - 12 - (g.x + 12);
      if(tw(title.textContent, G.phone ? 12.5 : 13.5, 900) > room) title.textContent = s.units.charAt(0).toUpperCase() + s.units.slice(1) + ': ' + s.variable;
      if(tw(title.textContent, G.phone ? 12.5 : 13.5, 900) > room) title.textContent = s.units.charAt(0).toUpperCase() + s.units.slice(1);
      if(s.kind === 'houses'){
        var hillY = G.rowY(0) - 2, splitY = G.fenceY;
        mk('rect', 'sl2-hill', { x: R.x - 8, y: g.y + 26, width: R.w + 16, height: splitY - (g.y + 26) }, gLand);
        mk('rect', 'sl2-flat', { x: R.x - 8, y: splitY, width: R.w + 16, height: G.riverY - splitY + 2 }, gLand);
        var rv = G.riverY, rb = g.y + g.h;
        mk('path', 'sl2-river', { d: 'M' + (R.x - 8) + ' ' + (rv + 3) + ' C ' + (R.x + R.w * 0.2) + ' ' + (rv - 4) + ', ' + (R.x + R.w * 0.4) + ' ' + (rv + 8) + ', ' + (R.x + R.w * 0.55) + ' ' + (rv + 2) + ' S ' + (R.x + R.w * 0.9) + ' ' + (rv - 3) + ', ' + (R.x + R.w + 8) + ' ' + (rv + 4) + ' V ' + (rb - 1) + ' H ' + (R.x - 8) + ' Z' }, gLand);
        for(var y = 0; y < s.rows; y++){
          var ly = G.rowY(y) + G.rh - G.lane;
          mk('rect', 'sl2-lane', { x: R.x - 8, y: ly, width: R.w + 16, height: G.lane }, gLand);
        }
        G.laneEls = [];
        for(var y2 = 0; y2 < s.rows; y2++){ var ly2 = G.rowY(y2) + G.rh - G.lane; G.laneEls.push(mk('rect', 'sl2-lanelit', { x: R.x - 8, y: ly2 - (G.rh - G.lane), width: R.w + 16, height: G.rh, rx: 6 }, gProc)); }
        // street names on the lanes where they fit at 11 px
        G.streetLabs = [];
        if(G.lane >= 10 && !G.phone) for(var y3 = 0; y3 < s.rows; y3++){ var t3 = mk('text', 'sl2-street', { x: R.x + 2, y: G.rowY(y3) + G.rh - G.lane / 2 + 4 }, gLabs); t3.textContent = s.clusters.names[y3]; G.streetLabs.push(t3); }
        // the line between the two sides of town, and their names on it
        // the line leaves a gap for the two names that sit on it
        var gl = R.x + R.w / 2 - 8 - tw('↑ ' + s.strata.groups[0].name + ': 10', 11.5, 800) - 6, gr = R.x + R.w / 2 + 8 + tw(s.strata.groups[1].name + ': 10 ↓', 11.5, 800) + 6;
        G.fenceEl = mk('path', 'sl2-fence', { d: 'M' + (R.x - 8) + ' ' + splitY + ' H ' + n1(gl) + 'M' + n1(gr) + ' ' + splitY + ' H ' + (R.x + R.w + 8) }, gProc);
        G.sideA = mk('text', 'sl2-side', { x: R.x + R.w / 2 - 8, y: splitY + 4, 'text-anchor': 'end' }, gLabs); G.sideA.textContent = '↑ ' + s.strata.groups[0].name;
        G.sideB = mk('text', 'sl2-side', { x: R.x + R.w / 2 + 8, y: splitY + 4, 'text-anchor': 'start' }, gLabs); G.sideB.textContent = s.strata.groups[1].name + ' ↓';
      } else if(s.kind === 'plots'){
        mk('rect', 'sl2-grass', { x: g.x + 4, y: R.y - 4, width: g.w - 8, height: R.h + 8, rx: 8 }, gLand);
        mk('rect', 'sl2-road', { x: G.road.x, y: R.y - 4, width: G.road.w - 4, height: R.h + 8 }, gLand);
        for(var yy = R.y + 6; yy < R.y + R.h; yy += 22) mk('rect', 'sl2-roadline', { x: G.road.x + G.road.w / 2 - 3.5, y: yy, width: 3, height: 11 }, gLand);
        mk('rect', 'sl2-canal', { x: G.canal.x + 2, y: R.y - 4, width: G.canal.w - 2, height: R.h + 8 }, gLand);
        G.laneEls = [];
        for(var r2 = 0; r2 < s.rows; r2++) G.laneEls.push(mk('rect', 'sl2-lanelit', { x: G.gx - 3, y: R.y + r2 * G.rh, width: G.canal.x - G.gx + 3, height: G.rh, rx: 4 }, gProc));
        G.fenceEl = mk('path', 'sl2-fence', { d: 'M' + G.splitX + ' ' + (R.y - 4) + ' V ' + (R.y + R.h + 4) }, gProc);
        G.sideA = mk('text', 'sl2-side', { x: G.splitX - 6, y: R.y - 9, 'text-anchor': 'end' }, gLabs); G.sideA.textContent = '← ' + s.strata.groups[0].name;
        G.sideB = mk('text', 'sl2-side', { x: G.splitX + 6, y: R.y - 9, 'text-anchor': 'start' }, gLabs); G.sideB.textContent = s.strata.groups[1].name + ' →';
      } else {
        mk('rect', 'sl2-floor', { x: g.x + 4, y: R.y - 4, width: g.w - 8, height: R.h + 8, rx: 8 }, gLand);
        mk('rect', 'sl2-hall', { x: g.x + 4, y: G.hallY, width: g.w - 8, height: G.hall }, gLand);
        G.laneEls = [];
        G.rooms.forEach(function(rm, q){
          mk('rect', 'sl2-room', { x: rm.x, y: rm.y, width: rm.w, height: rm.h, rx: 5 }, gLand);
          mk('rect', 'sl2-chalk', { x: rm.x + rm.w * 0.25, y: rm.y + 3, width: rm.w * 0.5, height: 3, rx: 1 }, gLand);
          G.laneEls.push(mk('rect', 'sl2-lanelit', { x: rm.x - 2, y: rm.y - 2, width: rm.w + 4, height: rm.h + 4, rx: 7 }, gProc));
          var gi = 0; s.strata.groups.forEach(function(gg, k){ if(q >= gg.from && q <= gg.to) gi = k; });
          var lab = mk('text', 'sl2-roomt', { x: rm.x + rm.w / 2, y: rm.y + rm.lab - 4, 'text-anchor': 'middle' }, gLabs);
          var nm = s.clusters.names[q].replace('Room ', ''), gr = s.strata.groups[gi].name.replace('Grade ', 'Gr ');
          lab.textContent = tw(nm + ' · ' + gr, 11, 800) + 8 < rm.w ? nm + ' · ' + gr : nm;
        });
        // the strata: outlines around each grade's rooms (shown for a stratified sample)
        G.fenceEl = mk('g', 'sl2-gradebox', null, gProc);
        s.strata.groups.forEach(function(gg){ var a = G.rooms[gg.from], b = G.rooms[gg.to]; mk('rect', 'sl2-fencebox', { x: a.x - 3, y: a.y - 3, width: b.x + b.w - a.x + 6, height: a.h + 6, rx: 8 }, G.fenceEl); });
        var off = mk('text', 'sl2-side', { x: G.rooms[0].x + 4, y: G.hallY + G.hall / 2 + 4 }, gLabs); off.textContent = 'Office';
        G.sideA = off; G.sideB = null;
      }
      // the convenience spot: a surveyor where the sample is easiest to reach
      G.spot = null;
      var cv = s.convenience;
      if(cv){
        var sx, sy;
        if(s.kind === 'houses'){ sx = R.x + 12 + (G.streetLabs.length ? tw(s.clusters.names[cv.row], 11, 700) + 8 : 0); sy = G.rowY(cv.row) + G.rh - G.lane / 2; }
        else if(s.kind === 'plots'){ sx = G.road.x + G.road.w / 2 - 2; sy = R.y + R.h * 0.5; }
        else { sx = G.rooms[0].x + G.rooms[0].w * 0.82; sy = G.hallY + G.hall / 2; }
        G.spot = mk('g', 'sl2-spot', { transform: 'translate(' + n1(sx) + ' ' + n1(sy) + ')' }, gMarks);
        mk('circle', 'sl2-spot-ring', { r: 9 }, G.spot);
        mk('circle', 'sl2-spot-head', { cy: -4, r: 3 }, G.spot);
        mk('path', 'sl2-spot-body', { d: 'M-4 5 Q-4 -1 0 -1 Q4 -1 4 5 Z' }, G.spot);
      }
      // the units
      var P2 = pop(); toneLo = Infinity; toneHi = -Infinity;
      P2.units.forEach(function(u){ toneLo = Math.min(toneLo, u.value); toneHi = Math.max(toneHi, u.value); });
      uEl = [];
      P2.units.forEach(function(u, i){ uEl.push(unit(u, U[i])); });
      paintMarks();
    }
    function unit(u, a){
      var s = sc(), g = mk('g', 'sl2-u sl2-t' + toneOf(u.value), { 'data-i': u.i }, gUnits);
      if(s.kind === 'houses'){
        var w = Math.min(a.w * 0.78, a.h * 1.08), h = w * 0.5, base = a.y + a.h - 1, l = a.cx - w / 2, rf = w * 0.36;
        mk('path', 'sl2-roof', { d: 'M' + n1(l - w * 0.08) + ' ' + n1(base - h + 1) + 'L' + n1(a.cx) + ' ' + n1(base - h - rf) + 'L' + n1(l + w * 1.08) + ' ' + n1(base - h + 1) + 'Z' }, g);
        mk('rect', 'sl2-wall', { x: l, y: base - h, width: w, height: h, rx: 1 }, g);
        mk('rect', 'sl2-win', { x: l + w * 0.12, y: base - h * 0.78, width: w * 0.22, height: h * 0.34, rx: 0.8 }, g);
        mk('rect', 'sl2-win', { x: l + w * 0.66, y: base - h * 0.78, width: w * 0.22, height: h * 0.34, rx: 0.8 }, g);
        mk('rect', 'sl2-door', { x: a.cx - w * 0.09, y: base - h * 0.55, width: w * 0.18, height: h * 0.55 }, g);
        a.ring = { x: l - w * 0.14, y: base - h - rf - 3, w: w * 1.28, h: h + rf + 5 };
      } else if(s.kind === 'plots'){
        var p = Math.max(1.5, a.w * 0.06), x = a.x + p, y = a.y + p, ww = a.w - 2 * p, hh = a.h - 2 * p;
        mk('rect', 'sl2-soil', { x: x, y: y, width: ww, height: hh, rx: 3 }, g);
        var t = toneOf(u.value), k = 1 + t, rr = Math.max(1.4, Math.min(ww, hh) * 0.09);
        for(var j = 0; j < k; j++){ var fx2 = x + ww * (0.2 + 0.6 * ((j * 37 + u.i * 11) % 10) / 9), fy = y + hh * (0.25 + 0.5 * ((j * 53 + u.i * 7) % 10) / 9); mk('circle', 'sl2-fruit', { cx: fx2, cy: fy, r: rr }, g); }
        a.ring = { x: a.x + 0.5, y: a.y + 0.5, w: a.w - 1, h: a.h - 1 };
      } else {
        // a student seen from the front: a big sweater in the value's shade, a small head, the desk in front
        var hr = Math.max(2.6, Math.min(a.w * 0.15, a.h * 0.19)), cy = a.y + a.h * 0.26, bw = Math.min(a.w * 0.64, hr * 4.4), sb = a.y + a.h * 0.8;
        mk('path', 'sl2-shirt', { d: 'M' + n1(a.cx - bw / 2) + ' ' + n1(sb) + 'V' + n1(cy + hr * 1.9) + 'Q' + n1(a.cx - bw / 2) + ' ' + n1(cy + hr * 1.05) + ' ' + n1(a.cx) + ' ' + n1(cy + hr * 1.05) + 'Q' + n1(a.cx + bw / 2) + ' ' + n1(cy + hr * 1.05) + ' ' + n1(a.cx + bw / 2) + ' ' + n1(cy + hr * 1.9) + 'V' + n1(sb) + 'Z' }, g);
        mk('circle', 'sl2-headc', { cx: a.cx, cy: cy, r: hr }, g);
        mk('rect', 'sl2-desk', { x: a.cx - a.w * 0.4, y: sb - 1, width: a.w * 0.8, height: Math.max(2.5, a.h * 0.13), rx: 1.5 }, g);
        a.ring = { x: a.cx - a.w * 0.44, y: cy - hr - 2, w: a.w * 0.88, h: sb + a.h * 0.13 - cy + hr + 3 };
      }
      return g;
    }

    /* ---------------------------------------------------- the board of sample means */
    var rowEl = {}, rowCard = {}, rowCnt = {}, rowName = {}, rowPath = {}, rowLast = {}, rowCenter = {}, muLine = null, muLab = null, taps = {}, axisG = null, boardTitle = null, nLab = null;
    function drawBoard(){
      gBoard.textContent = ''; gDots.textContent = '';
      var b = G.bd, phone = G.phone;
      mk('rect', 'sl2-panel', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 14 }, gBoard);
      boardTitle = mk('text', 'sl2-title', { x: b.x + 14, y: b.knobY + 5 }, gLabs); boardTitle.textContent = 'Sample means';
      nLab = mk('text', 'sl2-nlab', { x: b.track[0] - 26, y: b.knobY + 5, 'text-anchor': 'end' }, gLabs);
      // the sample size knob's rail, a tick at every whole n
      mk('line', 'sl2-rail', { x1: b.track[0], x2: b.track[2], y1: b.knobY, y2: b.knobY }, gBoard);
      for(var tn = 4; tn <= 24; tn++){ var tx = b.track[0] + (tn - 4) / 20 * (b.track[2] - b.track[0]); mk('line', 'sl2-railt' + (tn % 5 === 0 ? ' is-5' : ''), { x1: tx, x2: tx, y1: b.knobY - (tn % 5 === 0 ? 5 : 3), y2: b.knobY + (tn % 5 === 0 ? 5 : 3) }, gBoard); }
      ROWS.forEach(function(m, k){
        var y0 = rowTop(m), r = mk('g', 'sl2-row' + (S.rows[m] ? '' : ''), { 'data-m': m }, gBoard);
        if(k) mk('line', 'sl2-rowsep', { x1: b.x + 8, x2: b.x + b.w - 8, y1: y0, y2: y0 }, r);
        if(k === 4) mk('line', 'sl2-rowsep is-nr', { x1: b.x + 8, x2: b.x + b.w - 8, y1: y0, y2: y0 }, r);
        mk('rect', 'sl2-band', { x: b.x + 6, y: y0 + 2, width: b.w - 12, height: b.rowH - 4, rx: 8 }, r);
        mk('rect', 'sl2-card', { x: b.x + 10, y: y0 + 4, width: b.cardW - 4, height: b.rowH - 8, rx: 8 }, r);
        var two = b.rowH >= 46, nm = mk('text', 'sl2-cardt', { x: b.x + 20, y: two ? y0 + b.rowH / 2 - 7 : y0 + b.rowH / 2 + 4.5 }, gLabs);
        nm.textContent = phone ? CARD_S[m] : CARD[m];
        if(tw(nm.textContent, phone ? 12.5 : 13.5, 900) > b.cardW - 24) nm.textContent = CARD_S[m];
        var cnt = mk('text', 'sl2-cardn', { x: b.x + 20, y: y0 + b.rowH / 2 + 15 }, gLabs);
        if(!two) cnt.style.display = 'none';
        rowEl[m] = r; rowName[m] = nm; rowCnt[m] = cnt;
        rowPath[m] = mk('path', 'sl2-mdots', { d: '' }, gDots);
        rowLast[m] = mk('circle', 'sl2-mlast', { r: 0, cx: -20, cy: -20 }, gDots);
        rowCenter[m] = mk('path', 'sl2-center', { d: '' }, gDots);
      });
      // the axis and the population mean
      axisG = mk('g', 'sl2-axis', null, gBoard);
      mk('line', 'sl2-ax', { x1: b.l, x2: b.r, y1: b.bot, y2: b.bot }, axisG);
      var ticks = P ? P.ticks(DOM[0], DOM[1], phone ? 4 : 6) : [DOM[0], DOM[1]];
      ticks.forEach(function(t){ if(t < DOM[0] || t > DOM[1]) return; var x = xs(t); mk('line', 'sl2-tick', { x1: x, x2: x, y1: b.bot, y2: b.bot + 5 }, axisG); var tt = mk('text', 'sl2-tk', { x: x, y: b.bot + 16, 'text-anchor': 'middle' }, gLabs); tt.textContent = String(+t.toPrecision(6)); });
      var un = mk('text', 'sl2-axn', { x: b.r, y: b.bot + 36, 'text-anchor': 'end' }, gLabs); un.textContent = 'sample mean, ' + sc().abbr;
      var mx = xs(pop().mu);
      muLine = mk('line', 'sl2-mu', { x1: mx, x2: mx, y1: b.top - 2, y2: b.bot }, gBoard);
      muLab = mk('text', 'sl2-mut', { x: mx, y: b.bot + 36, 'text-anchor': 'middle' }, gLabs);
      muLab.textContent = 'μ = ' + vF(pop().mu);
      // the μ label keeps clear of the axis name and of the tick numbers
      var mw = tw(muLab.textContent, 13, 900) / 2, axw = tw(un.textContent, 11.5, 800);
      // a tick number under the μ label steps aside (its tick stays)
      Array.prototype.forEach.call(gLabs.querySelectorAll('.sl2-tk'), function(t){ var tx = parseFloat(t.getAttribute('x')), hw = tw(t.textContent, 11.5, 700) / 2; if(Math.abs(tx - mx) < mw + hw + 6) t.style.display = 'none'; });
      if(mx + mw > b.r - axw - 8){ un.setAttribute('x', String(n1(b.l))); un.setAttribute('text-anchor', 'start'); }
      var ux0 = parseFloat(un.getAttribute('x')), ux1 = un.getAttribute('text-anchor') === 'start' ? ux0 + axw : ux0;
      if(un.getAttribute('text-anchor') === 'start' && mx - mw < ux1 + 8) un.textContent = sc().abbr;
      // a press on a row's card picks its method (the cards are real buttons over the picture)
      Object.keys(taps).forEach(function(k){ if(taps[k].el.parentNode) taps[k].el.parentNode.removeChild(taps[k].el); });
      taps = {};
      ROWS.forEach(function(m){
        taps[m] = K.tap(layer, { key: 'apstat-sampling-lab-method', label: CARD[m] + ' sample' + (m === 'conv' || m === 'vol' ? ', not random' : m === 'srs' ? '' : ', random'), box: [b.x + 10, rowTop(m) + 4, b.cardW - 4, b.rowH - 8], pressed: m === S.method, chip: false,
          onClick: function(){ setMethod(m); } });
        taps[m].el.classList.add('sl2-tap');
      });
      paintBoard();
    }
    /* Stack a row's dots: one bin per dot width, higher with each dot in a bin; the stack squeezes to fit the row. */
    function stackOf(m, vals){
      var b = G.bd, rad = clamp(b.rowH * 0.12, 2.6, G.phone ? 3.6 : 4.4), bw = rad * 2, bins = Math.max(10, Math.floor((b.r - b.l) / bw));
      var cnt = {}, mx = 1, pos = [];
      vals.forEach(function(v){ var k = clamp(Math.floor((v - DOM[0]) / (DOM[1] - DOM[0]) * bins), 0, bins - 1); cnt[k] = (cnt[k] || 0) + 1; mx = Math.max(mx, cnt[k]); });
      var room = b.rowH - 10 - 2 * rad, step = Math.min(rad * 2 + 0.4, mx > 1 ? room / (mx - 1) : 0), seen = {}, base = rowBase(m) - rad;
      vals.forEach(function(v){ var k = clamp(Math.floor((v - DOM[0]) / (DOM[1] - DOM[0]) * bins), 0, bins - 1), l = seen[k] = (seen[k] || 0) + 1; pos.push([b.l + (k + 0.5) * (b.r - b.l) / bins, base - (l - 1) * step]); });
      return { pos: pos, rad: rad };
    }
    function dotsPath(pos, rad){ var s = ''; for(var i = 0; i < pos.length; i++){ var p = pos[i]; s += 'M' + n1(p[0] - rad) + ' ' + n1(p[1]) + 'a' + n1(rad) + ' ' + n1(rad) + ' 0 1 0 ' + n1(2 * rad) + ' 0a' + n1(rad) + ' ' + n1(rad) + ' 0 1 0 ' + n1(-2 * rad) + ' 0'; } return s; }
    /* drawn[m]: the means drawn in each row this frame (the landed ones); every count and center is read from these */
    var drawn = {}; ROWS.forEach(function(m){ drawn[m] = []; });
    function paintBoard(){
      if(!G) return;
      var b = G.bd;
      ROWS.forEach(function(m){
        var vals = drawn[m] || [], st = stackOf(m, vals);
        at(rowPath[m], { d: dotsPath(st.pos, st.rad) });
        var off = !can(m), cur = m === S.method;
        rowEl[m].setAttribute('class', 'sl2-row' + (cur ? ' is-cur' : '') + (off ? ' is-off' : '') + (m === 'conv' || m === 'vol' ? ' is-nr' : ''));
        if(taps[m]) taps[m].pressed(cur);
        txt(rowCnt[m], off ? 'not here' : vals.length === 1 ? '1 sample' : vals.length + ' samples');
        // the newest dot of the chosen row, ringed
        var li = cur && S.last && S.last.m === m && vals.length ? vals.length - 1 : -1;
        if(li >= 0){ var p = st.pos[li]; at(rowLast[m], { cx: p[0], cy: p[1], r: st.rad + 2.2 }); rowLast[m].style.display = ''; }
        else rowLast[m].style.display = 'none';
        // the center of 20 or more means: a short bar above the dots
        if(vals.length >= 20){ var c = xs(meanOf(vals)), y0 = rowTop(m) + 5; at(rowCenter[m], { d: 'M' + n1(c) + ' ' + n1(y0) + 'V' + n1(rowBase(m) + 2) }); rowCenter[m].style.display = ''; }
        else rowCenter[m].style.display = 'none';
      });
      txt(nLab, 'n = ' + S.n);
    }
    function paintMarks(){
      if(!G) return;
      var s = sc(), cur = S.cur, m = S.method, lit = {}, k = S.lit;
      if(cur) for(var i = 0; i < Math.min(k, cur.order.length); i++) lit[cur.order[i]] = true;
      var any = !!(cur && k > 0);
      gUnits.setAttribute('class', 'sl2-units' + (any ? ' has-pick' : ''));
      uEl.forEach(function(e, i){
        var on = !!lit[i], sel = i === S.sel;
        var c = 'sl2-u sl2-t' + toneOf(pop().units[i].value) + (on ? ' is-pick' : '') + (sel ? ' is-sel' : '');
        if(e.getAttribute('class') !== c) e.setAttribute('class', c);
      });
      // rings round the lit units, in the order they were chosen
      var have = gMarks.querySelectorAll('.sl2-ring'), need = cur ? Math.min(k, cur.order.length) : 0;
      for(var j = have.length; j < need; j++) mk('rect', 'sl2-ring', { rx: 5 }, gMarks);
      have = gMarks.querySelectorAll('.sl2-ring');
      for(var q = 0; q < have.length; q++){
        if(q < need){ var a = U[cur.order[q]].ring; at(have[q], { x: a.x, y: a.y, width: a.w, height: a.h }); have[q].style.display = ''; have[q].setAttribute('class', 'sl2-ring' + (m === 'vol' && cur.method === 'vol' ? ' is-vol' : '')); }
        else have[q].style.display = 'none';
      }
      var sr = gMarks.querySelector('.sl2-selring');
      if(S.sel >= 0){ if(!sr) sr = mk('rect', 'sl2-selring', { rx: 6 }, gMarks); var a2 = U[S.sel].ring; at(sr, { x: a2.x - 2, y: a2.y - 2, width: a2.w + 4, height: a2.h + 4 }); sr.style.display = ''; }
      else if(sr) sr.style.display = 'none';
      // the process on the scene: the strata line for a stratified sample, the chosen clusters lit, the surveyor for convenience
      var pm = cur ? cur.method : m;
      if(G.fenceEl) G.fenceEl.style.display = pm === 'strat' ? '' : 'none';
      var lc = {};
      if(cur && cur.method === 'cluster' && cur.clusters){
        // a cluster lights once its first unit is lit
        cur.clusters.forEach(function(c){ var first = -1; for(var z = 0; z < cur.order.length; z++) if(pop().units[cur.order[z]].cluster === c){ first = z; break; } if(first > -1 && first < k) lc[c] = true; });
      }
      (G.laneEls || []).forEach(function(e, c){ e.style.display = lc[c] ? '' : 'none'; });
      if(G.spot) G.spot.style.display = pm === 'conv' ? '' : 'none';
      // the side names show the strata's counts after a stratified draw
      if(s.kind !== 'rooms' && G.sideA && G.sideB){
        var cA = 0, cB = 0;
        if(cur && cur.method === 'strat') for(var w = 0; w < Math.min(k, cur.order.length); w++){ if(pop().units[cur.order[w]].stratum === 0) cA++; else cB++; }
        var show = cur && cur.method === 'strat' && k > 0;
        txt(G.sideA, (s.kind === 'houses' ? '↑ ' : '← ') + s.strata.groups[0].name + (show ? ': ' + cA : ''));
        txt(G.sideB, s.strata.groups[1].name + (show ? ': ' + cB : '') + (s.kind === 'houses' ? ' ↓' : ' →'));
      }
    }

    /* ---------------------------------------------------- what the line says (read from the picture as drawn) */
    function litVals(){ var cur = S.cur, out = []; if(!cur) return out; for(var i = 0; i < Math.min(S.lit, cur.order.length); i++) out.push(pop().units[cur.order[i]].value); return out; }
    function verdict(vals){
      if(vals.length < 20) return null;
      var c = meanOf(vals), s = sdOf(vals), mu = pop().mu, off = c - mu;
      if(Math.abs(off) > 3 * s / Math.sqrt(vals.length) && Math.abs(off) > 0.25 * s) return off < 0 ? 'below' : 'above';
      return 'on';
    }
    function procWords(cur){
      var s = sc(), P = pop();
      if(cur.method === 'srs') return cur.n + ' ' + s.units + ' at random';
      if(cur.method === 'strat') return cur.alloc.length > 2 || (G && G.phone) ? cur.alloc.join(' + ') + ' from ' + cur.alloc.length + ' ' + s.strata.word + 's' : cur.alloc.map(function(a, k){ return a + ' from ' + s.strata.groups[k].name; }).join(' + ');
      if(cur.method === 'cluster') return cur.clusters.length + ' ' + (cur.clusters.length === 1 ? s.clusters.one : s.clusters.many) + ' = ' + cur.n + ' ' + s.units;
      if(cur.method === 'sys') return 'start ' + cur.start + ', every ' + SL.ord(cur.k) + (cur.wrap ? ', wrapping' : '');
      if(cur.method === 'conv') return cur.n + ' nearest the ' + (s.kind === 'houses' ? 'bus stop' : s.kind === 'plots' ? 'road' : 'office');
      return cur.n + ' who chose to answer';
    }
    function setCause(){
      var s = sc(), m = S.method, vals = drawn[m] || [], cur = S.cur, mu = 'μ = ' + vF(pop().mu);
      if(S.sel >= 0){
        var u = pop().units[S.sel], where = s.kind === 'rooms' ? s.clusters.names[u.cluster] + ', ' + s.strata.groups[u.stratum].name : s.strata.groups[u.stratum].name + ', ' + s.clusters.names[u.cluster];
        cause.set([{ t: unitWord(u), role: 'unit' }, { t: vF(u.value, d()) + ' ' + s.abbr, role: 'pop' }, { t: where, role: 'plain' }]);
        return;
      }
      if(!can(m)){ cause.set([{ t: CARD[m], role: 'meth' }, { t: s.noVoluntary ? 'cannot volunteer' : 'not here', role: 'plain' }]); return; }
      if(S.phase === 'stream'){ cause.set([{ t: CARD[m], role: 'meth' }, { t: vals.length + ' samples so far', role: 'stat' }, { t: '…', role: 'plain' }]); return; }
      if(cur && cur.method === m && (S.phase === 'light' || S.phase === 'fly')){
        var k = Math.min(S.lit, cur.order.length);
        cause.set([{ t: CARD[m], role: 'meth' }, { t: k < cur.order.length ? 'picking ' + k + ' of ' + cur.order.length : procWords(cur), role: 'samp' }, { t: k < cur.order.length ? '…' : 'x̄ = …', role: 'plain' }]);
        return;
      }
      if(vals.length >= 20){
        var v = verdict(vals), c = meanOf(vals);
        cause.set([{ t: CARD[m], role: 'meth' }, { t: vals.length + ' samples', role: 'stat' }, { t: 'center ' + vF(c), role: 'stat' }, { t: v === 'on' ? 'on ' + mu : (v === 'below' ? 'below ' : 'above ') + mu, role: v === 'on' ? 'pop' : 'bias' }]);
        return;
      }
      if(cur && cur.method === m && S.last && S.last.m === m && vals.length){
        var lv = litVals();
        cause.set([{ t: CARD[m], role: 'meth' }, { t: procWords(cur), role: 'samp' }, { t: 'x̄ = ' + vF(meanOf(lv)), role: 'stat' }, { t: mu, role: 'pop' }]);
        return;
      }
      cause.set([{ t: CARD[m], role: 'meth' }, { t: m === 'srs' ? 'any ' + S.n + ' equally likely' : m === 'strat' ? 'a random sample from each ' + s.strata.word : m === 'cluster' ? 'whole ' + s.clusters.many + ' at random' : m === 'sys' ? 'a random start, then every k-th' : m === 'conv' ? 'the easiest to reach' : 'whoever chooses to answer', role: 'samp' }, { t: mu, role: 'pop' }]);
    }
    function takeaway(m){
      var vals = drawn[m] || [], v = verdict(vals), s = sc();
      if(!v) return;
      var key = s.id + ':' + m + ':' + v + ':' + S.n;
      if(S.said[key]) return;
      S.said[key] = true;
      var t;
      if(v === 'on') t = CARD[m] + ': the means pile up around μ. No bias.';
      else t = CARD[m] + ': the means sit ' + v + ' μ every time. That is bias.';
      if(m === 'strat' && (drawn.srs || []).length >= 20 && sdOf(vals) < sdOf(drawn.srs)) t = 'Stratified means vary less than simple random ones.';
      else if(m === 'cluster' && (drawn.srs || []).length >= 20 && sdOf(vals) > sdOf(drawn.srs)) t = 'Cluster means vary more than simple random ones.';
      cause.take(t);
      say(t);
    }

    /* ---------------------------------------------------- the run loop */
    var raf = 0, flyEl = null;
    function busy(){ return S.phase !== 'idle'; }
    function stopAll(){
      if(raf) cancelAnimationFrame(raf); raf = 0;
      if(S.phase === 'light' || S.phase === 'fly'){ finishOne(); }
      if(S.phase === 'stream'){ finishStream(); }
      S.phase = 'idle';
      if(flyEl) flyEl.style.display = 'none';
    }
    function loop(){ raf = 0; var t = now(); step(t); if(S.phase !== 'idle') raf = requestAnimationFrame(loop); }
    function kick(){ if(!raf && S.phase !== 'idle') raf = requestAnimationFrame(loop); }
    function step(t){
      if(S.phase === 'light'){
        var cur = S.cur, per = S.run.per, k = Math.min(cur.order.length, Math.floor((t - S.run.t0) / per) + 1);
        if(cur.method === 'cluster'){
          // whole clusters light at once, one cluster after another
          var cl = Math.min(cur.clusters.length, Math.floor((t - S.run.t0) / per) + 1), cnt = 0;
          for(var z = 0; z < cur.order.length; z++){ if(cur.clusters.indexOf(pop().units[cur.order[z]].cluster) < cl) cnt = z + 1; }
          k = cnt;
        }
        if(k !== S.lit){ S.lit = k; paintMarks(); setCause(); }
        if(S.lit >= cur.order.length && t - S.run.t0 > per * (cur.method === 'cluster' ? cur.clusters.length : cur.order.length) + 160){ startFly(t); }
      } else if(S.phase === 'fly'){
        var f = S.fly, q = clamp((t - f.t0) / f.dur, 0, 1), e = easeIO(q);
        var x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(Math.PI * e) * f.arc;
        at(flyEl, { cx: x, cy: y });
        if(q >= 1) land();
      } else if(S.phase === 'stream'){
        var st = S.stream, m = st.m, due = Math.min(st.vals.length, Math.floor((t - st.t0) / st.per) + 1);
        var base = st.base;
        if(drawn[m].length !== base + due){ drawn[m] = S.rows[m].slice(0, base + due); paintBoard(); setCause(); }
        if(due >= st.vals.length){ finishStream(); }
      }
    }
    function drawOne(){
      if(!can(S.method)) return;
      stopAll(); hideCue(true); S.sel = -1; cause.take(null);
      var m = S.method, cur = SL.draw(rng, pop(), m, S.n, sc());
      if(!cur.ok) return;
      S.cur = cur; S.lit = 0; S.last = null; S.took[m] = true;
      bReset.hidden = false;
      if(calm()){ S.lit = cur.order.length; S.rows[m].push(cur.mean); finishOne(true); sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); return; }
      var first = !S.ran; S.ran = true;
      var per = cur.method === 'cluster' ? (first ? 420 : 260) : clamp((first ? 1500 : 900) / cur.order.length, 34, first ? 160 : 110);
      S.run = { t0: now(), per: per };
      S.phase = 'light'; paintMarks(); setCause(); kick();
    }
    function startFly(t){
      var cur = S.cur, sx = 0, sy = 0;
      cur.order.forEach(function(i){ sx += U[i].cx; sy += U[i].cy; });
      sx /= cur.order.length; sy /= cur.order.length;
      if(!flyEl) flyEl = mk('circle', 'sl2-ball', { r: 6 }, gFly);
      flyEl.style.display = '';
      var m = cur.method, st = stackOf(m, drawn[m].concat([cur.mean])), p = st.pos[st.pos.length - 1];
      S.fly = { t0: t, dur: 620, x0: sx, y0: sy, x1: p[0], y1: p[1], arc: G.wide ? 60 : 30 };
      at(flyEl, { cx: sx, cy: sy, r: st.rad + 1.5 });
      S.phase = 'fly'; setCause();
    }
    function land(){
      var cur = S.cur, m = cur.method;
      S.rows[m].push(cur.mean); drawn[m] = S.rows[m].slice();
      S.last = { m: m, v: cur.mean };
      if(flyEl) flyEl.style.display = 'none';
      S.phase = 'idle'; paintBoard(); setCause(); takeaway(m); tourDid('draw');
      say(CARD[m] + ' sample: ' + procWords(cur) + '. Sample mean ' + vF(cur.mean) + ' ' + sc().abbr + '; the population mean is ' + vF(pop().mu) + '.');
      refHtml();
    }
    function finishOne(pushed){
      var cur = S.cur; if(!cur) return;
      S.lit = cur.order.length;
      if(!pushed && S.phase !== 'idle') S.rows[cur.method].push(cur.mean);
      drawn[cur.method] = S.rows[cur.method].slice();
      S.last = { m: cur.method, v: cur.mean };
      S.phase = 'idle';
      if(flyEl) flyEl.style.display = 'none';
      paintMarks(); paintBoard(); setCause(); takeaway(cur.method); refHtml();
    }
    function drawMany(k){
      if(!can(S.method)) return;
      stopAll(); hideCue(true); S.sel = -1; cause.take(null);
      var m = S.method, vals = [], last = null;
      for(var j = 0; j < k; j++){ last = SL.draw(rng, pop(), m, S.n, sc()); vals.push(last.mean); }
      var base = S.rows[m].length;
      S.rows[m] = S.rows[m].concat(vals);
      S.cur = last; S.lit = last.order.length; S.last = { m: m, v: last.mean }; S.took[m] = true;
      bReset.hidden = false;
      paintMarks();
      if(calm()){ drawn[m] = S.rows[m].slice(); paintBoard(); setCause(); takeaway(m); refHtml(); sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); return; }
      S.stream = { m: m, vals: vals, base: base, t0: now(), per: 11 };
      S.phase = 'stream'; setCause(); kick();
      tourDid('many');
    }
    function finishStream(){
      var st = S.stream; if(!st) return;
      drawn[st.m] = S.rows[st.m].slice(); S.stream = null; S.phase = 'idle';
      paintBoard(); setCause(); takeaway(st.m); refHtml();
      say(CARD[st.m] + ': ' + drawn[st.m].length + ' sample means, centered at ' + vF(meanOf(drawn[st.m])) + '; μ = ' + vF(pop().mu) + '.');
    }
    function setMethod(m){
      stopAll(); hideCue(true); S.sel = -1; cause.take(null);
      S.method = m; S.cur = S.cur && S.cur.method === m ? S.cur : null; if(!S.cur) S.lit = 0;
      S.last = S.cur ? S.last : null;
      paintBoard(); paintMarks(); setCause(); refHtml(); tourDid('method');
      bDraw.disabled = b100.disabled = !can(m);
      say(CARD[m] + (can(m) ? '' : ': ' + (sc().noVoluntary || 'not possible here')));
    }
    function clearRows(){ ROWS.forEach(function(m){ S.rows[m] = []; drawn[m] = []; }); S.said = {}; S.last = null; }
    function startOver(){
      stopAll(); clearRows(); S.cur = null; S.lit = 0; S.sel = -1; cause.take(null);
      bReset.hidden = true; paintMarks(); paintBoard(); setCause(); refHtml();
      say('Start over: every row is empty.');
    }
    function setScene(i){
      stopAll(); S.sc = scenes[+i] || scenes[0]; S.pop = M.samplingLab.population(S.sc); S.n = S.sc.n;
      if(!can(S.method)) S.method = 'srs';
      clearRows(); S.cur = null; S.lit = 0; S.sel = -1; cause.take(null); bReset.hidden = true;
      bDraw.disabled = b100.disabled = !can(S.method);
      relayout(true);
      if(kN) kN.value(S.n, false);
      refHtml();
      sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade');
      say(S.sc.name + ': ' + S.pop.N + ' ' + S.sc.units + ', mean ' + vF(S.pop.mu) + ' ' + S.sc.abbr + '.');
    }
    function setN(v){
      v = Math.round(v); if(v === S.n) return;
      stopAll(); S.n = v; clearRows(); S.cur = null; S.lit = 0; S.sel = -1; cause.take(null);
      paintMarks(); paintBoard(); setCause(); refHtml();
      say('Sample size ' + v + '. The rows start again.');
    }

    /* ---------------------------------------------------- relayout */
    var kN = null;
    function relayout(full){
      var g = layout(); if(!g) return;
      G = g; DOM = domain();
      at(svg, { viewBox: '0 0 ' + g.W + ' ' + g.H });
      svg.setAttribute('aria-label', sc().name + ': ' + pop().N + ' ' + sc().units + ' drawn with their ' + sc().variable + ', and a board with one row of sample means for each way of sampling.');
      drawLand(); drawBoard();
      if(!kN){
        kN = K.drag(layer, { key: 'apstat-sampling-lab-n', label: 'Sample size n', min: 4, max: 24, step: 1, value: S.n, quiet: true, track: g.bd.track,
          valuetext: function(v){ return 'n = ' + v; }, onInput: function(v){ setN(v); }, onEnd: function(){ tourDid('n'); } });
        kN.el.classList.add('sl2-kn');
      } else kN.place(g.bd.track);
      if(flyEl){ gFly.appendChild(flyEl); flyEl.style.display = 'none'; }
      paintMarks(); paintBoard(); setCause();
      if(cue.active()) cue.place();
    }

    /* ---------------------------------------------------- taps on the units */
    svg.addEventListener('pointerdown', function(e){
      var t = document.elementFromPoint(e.clientX, e.clientY), u = t && t.closest ? t.closest('.sl2-u') : null;
      if(!u) return;
      hideCue(true);
      var i = +u.getAttribute('data-i');
      S.sel = S.sel === i ? -1 : i;
      cause.take(null); paintMarks(); setCause();
      if(S.sel >= 0){ var uu = pop().units[i]; say(unitWord(uu) + ': ' + vF(uu.value, d()) + ' ' + sc().unitOf + '.'); }
    });
    stage.addEventListener('keydown', function(e){ if(e.key === 'Escape' && S.sel >= 0){ S.sel = -1; paintMarks(); setCause(); } if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);

    /* ---------------------------------------------------- the cue and Show me how */
    var cueO = { key: 'apstat-sampling-lab', text: 'Start here', side: 'right', at: function(){ var ar = acts.getBoundingClientRect(), b = bDraw.getBoundingClientRect(), k = actLayer.scale() || 1; return cueO.side === 'right' ? [(b.right - ar.left + 6) / k, (b.top + b.height / 2 - ar.top) / k] : [(b.left - ar.left - 6) / k, (b.top + b.height / 2 - ar.top) / k]; } };
    var cue = K.cue(actLayer, cueO);
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    /* The cue goes right of the last visible button when the bubble fits there (about 170 px with its arrow),
       else left of the main button when it fits there; otherwise above the main button, where the kit keeps it inside the picture (review 2026-12-19: at 390 it
       ran off the edge). */
    function cueSide(row, main){
      var a = row.getBoundingClientRect(), vis = [].filter.call(row.querySelectorAll('button'), function(x){ return !x.hidden && x.getBoundingClientRect().width > 0; });
      var last = vis.reduce(function(m, x){ return !m || x.getBoundingClientRect().right > m.getBoundingClientRect().right ? x : m; }, null) || main;
      var right = a.right - last.getBoundingClientRect().right >= 170 && Math.abs(last.getBoundingClientRect().top - main.getBoundingClientRect().top) < 4;
      // room on the left: from the end of the cause line (or the stage's edge) to the main button
      var sr = stage.getBoundingClientRect(), mr = main.getBoundingClientRect(), edge = sr.left;
      [].forEach.call(stage.querySelectorAll('.tk2-cause .tk2-cz'), function(z){ var zr = z.getBoundingClientRect(); if(zr.width && zr.bottom > mr.top && zr.top < mr.bottom) edge = Math.max(edge, zr.right); });
      var left = !right && mr.left - edge >= 180;
      cueO.side = right ? 'right' : left ? 'left' : 'above';
      cueO.at = function(){
        var ar = row.getBoundingClientRect(), k = actLayer.scale() || 1, bb = (right ? last : main).getBoundingClientRect();
        return right ? [(bb.right - ar.left + 8) / k, (bb.top + bb.height / 2 - ar.top) / k] : left ? [(bb.left - ar.left - 6) / k, (bb.top + bb.height / 2 - ar.top) / k] : [(bb.left + bb.width / 2 - ar.left) / k, (bb.top - ar.top - 4) / k];
      };
    }
    function cueShow(){
      if(S.mode !== 'explore' || S.ran) return;
      cueSide(acts, bDraw);
      cue.show();
    }
    var tour = K.tour({ key: 'apstat-sampling-lab', label: 'Show me how', steps: [
      { id: 'method', text: 'Pick a way to sample: tap a card. The top four use chance; the bottom two let convenience or people choose.', target: function(){ return taps.strat ? taps.strat.el : sceneBox; } },
      { id: 'draw', text: 'Draw a sample. The chosen units light up, and their mean drops into that row.', target: function(){ return bDraw; } },
      { id: 'many', text: 'Draw 100 to see where a method lands over many samples: around μ, or off to one side.', target: function(){ return b100; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    bDraw.addEventListener('click', function(){ drawOne(); });
    b100.addEventListener('click', function(){ drawMany(100); });
    bReset.addEventListener('click', function(){ startOver(); });
    pick.addEventListener('change', function(){ setScene(pick.value); });

    /* ---------------------------------------------------- height: the picture, the cause line and the buttons together */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = lines.offsetHeight || 120;
      var hh = Math.round(vh - Math.min(top, vh * 0.3) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 360 : 430) : 560, vw < 600 ? 760 : 900) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ var w = sceneBox.clientWidth, h = sceneBox.clientHeight; if(G && (w !== G.W || h !== G.H)) relayout(); }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- the reference behind "?" */
    function refHtml(){
      var s = sc(), P2 = pop(), cur = S.cur, n = S.n, k = Math.floor(P2.N / n);
      var h = '<p class="sl2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      h += '<h3>What you are looking at</h3><p><b>The population</b> (the picture): all ' + P2.N + ' ' + esc(s.units) + ' in ' + esc(s.where) + ', each shaded by its ' + esc(s.variable) + ' (lighter is less, darker is more). Their mean is the parameter, <b>μ = ' + vF(P2.mu) + ' ' + esc(s.unitOf) + '</b>. In real life nobody knows μ; here you can see it, so you can see where each method lands.</p>';
      h += '<p><b>The board</b>: one row per way of sampling. Each dot is the mean x̄ of one sample of n = ' + n + '. The blue line is μ. The top four rows use chance; Convenience and Voluntary do not. After 20 samples a short bar marks the center of the row.</p>';
      h += '<h3>The six methods, here</h3><ul>';
      h += '<li><b>Simple random.</b> Label the ' + P2.N + ' ' + esc(s.units) + ' 1 to ' + P2.N + ', generate random integers from 1 to ' + P2.N + ', skip repeats, and take the first ' + n + ' different labels. Every group of ' + n + ' is equally likely.</li>';
      h += '<li><b>Stratified.</b> Split by ' + esc(s.strata.word) + ' (' + s.strata.groups.map(function(g){ return esc(g.name); }).join(', ') + ') and take a simple random sample inside each, in proportion to its size: ' + M.samplingLab.allocate(P2.strata.map(function(x){ return x.n; }), n).join(' + ') + ' = ' + n + '. ' + esc(s.stratWhy) + '</li>';
      var per = P2.N / P2.clusters.length, mC = Math.max(1, Math.min(P2.clusters.length, Math.round(n / per))), exactC = Math.abs(n / per - Math.round(n / per)) < 1e-9;
      h += '<li><b>Cluster.</b> Choose whole ' + esc(s.clusters.many) + ' at random and take everyone in them: ' + mC + ' ' + esc(mC === 1 ? s.clusters.one : s.clusters.many) + ' for n = ' + n + '.' + (exactC ? '' : ' A ' + esc(s.clusters.one) + ' holds ' + per + ' ' + esc(s.units) + ', so n = ' + n + ' is not a whole number of them: the sample is the nearest whole number, ' + mC + ' × ' + per + ' = ' + (mC * per) + ' ' + esc(s.units) + '.') + ' ' + esc(s.clusterWhy) + '</li>';
      var wrapS = k * n < P2.N;
      h += '<li><b>Systematic.</b> k = ' + P2.N + ' ÷ ' + n + (wrapS ? ', rounded down: ' + k : ' = ' + k) + '. ' + (wrapS
        ? 'Here ' + n + ' steps of ' + k + ' cover only ' + (k * n) + ' of the ' + P2.N + ' labels, so the start is a random label from 1 to ' + P2.N + ' and the count wraps around past ' + P2.N + ' back to 1. That way every ' + esc(s.unit) + ' has the same chance, ' + n + ' in ' + P2.N + '. (A start from 1 to ' + k + ' with no wrap would never reach the last ' + (P2.N - k * n) + ' labels.)'
        : 'A random start from 1 to ' + k + ', then every ' + SL.ord(k) + ' label. Each ' + esc(s.unit) + ' has the same 1 in ' + k + ' chance, but only ' + k + ' samples are possible.') + (s.kind === 'plots' && k % s.cols === 0 ? ' Here the labels run row by row, ' + s.cols + ' to a row, so every ' + SL.ord(k) + ' plot is in the same column: the whole sample is dry or irrigated. A list that repeats in a cycle of k is the danger of systematic sampling.' : '') + '</li>';
      h += '<li><b>Convenience.</b> ' + esc(s.convenience.note) + ' ' + esc(s.convWhy) + '</li>';
      h += '<li><b>Voluntary response.</b> ' + (s.voluntary ? esc(s.voluntary.note) + ' ' + esc(s.volWhy) : esc(s.noVoluntary)) + '</li></ul>';
      h += '<h3>Bias and variability</h3><p>A method is <b>biased</b> when its sample means sit off μ in one direction, sample after sample. A bigger sample does not fix that. <b>Variability</b> is how spread out a row is: larger samples, and stratifying by something linked to the value, make it narrower. Random methods are unbiased; convenience and voluntary response usually are not.</p>';
      if(cur){
        var vals = cur.order.map(function(i){ return P2.units[i]; });
        h += '<h3>The last sample (' + esc(CARD[cur.method]) + ')</h3>';
        if(cur.method === 'srs' && cur.draws) h += '<p>Random integers from 1 to ' + P2.N + ': ' + cur.draws.map(function(x){ return x.v + (x.repeat ? ' (repeat, skipped)' : ''); }).join(', ') + '.</p>';
        if(cur.method === 'sys') h += '<p>k = ' + cur.k + ', random start ' + cur.start + (cur.wrap ? ' (from 1 to ' + P2.N + ', wrapping past ' + P2.N + ' to 1)' : '') + ': labels ' + vals.map(function(u){ return u.label; }).join(', ') + '.</p>';
        if(cur.method === 'strat') h += '<p>' + cur.alloc.map(function(a, kk){ return a + ' from ' + esc(s.strata.groups[kk].name); }).join(', ') + '.</p>';
        if(cur.method === 'cluster') h += '<p>' + esc(s.clusters.many.charAt(0).toUpperCase() + s.clusters.many.slice(1)) + ' chosen at random: ' + cur.clusters.map(function(c){ return esc(s.clusters.names[c]); }).join(', ') + '.</p>';
        h += '<table class="sl2-tab"><thead><tr><th scope="col">' + esc(s.unit.charAt(0).toUpperCase() + s.unit.slice(1)) + '</th><th scope="col" class="r">' + esc(s.variable) + ' (' + esc(s.abbr) + ')</th></tr></thead><tbody>' + vals.map(function(u){ return '<tr><td>' + u.label + '</td><td class="r">' + vF(u.value, d()) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><th scope="row">Mean x̄</th><td class="r">' + vF(cur.mean) + '</td></tr></tfoot></table>';
      }
      h += '<h3>Keys</h3><p>Tab to a method card and press Enter to pick it. The sample size knob takes the arrow keys. Tap any ' + esc(s.unit) + ' to read its value; Escape clears it.</p>';
      h += '<h3>About</h3><p>Every population is fixed (made once from a seed), so μ never changes. Samples come from a seeded random number generator. Changing n or the population starts the rows again.</p>';
      ref.innerHTML = h;
      var hb = ref.querySelector('[data-how]'); if(hb) hb.addEventListener('click', function(){ var x = document.querySelector('.ls-sheet-x, .tk2-sheet-x, [data-ls-close]'); if(x) x.click(); startTour(); });
    }

    function boot(){
      S.pop = M.samplingLab.population(S.sc);
      fitHeight();
      relayout(true);
      refHtml();
      setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60);
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ stopAll(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: function(){ stopAll(); },
      // for the sweep test only (window.ApStatSamplingLab when window.LevlToolTest is set before the page loads)
      _t: { S: S, G: function(){ return G; }, U: function(){ return U; }, drawn: function(){ return drawn; }, xs: function(v){ return xs(v); }, stack: stackOf, litVals: litVals,
        drawOne: drawOne, drawMany: drawMany, setMethod: setMethod, setScene: function(i){ pick.value = String(i); setScene(i); }, setN: function(v){ kN.value(v, true); }, startOver: startOver,
        els: function(){ return { rowCnt: rowCnt, rowPath: rowPath, rowCenter: rowCenter, rowLast: rowLast, muLab: muLab, muLine: muLine, nLab: nLab }; }, tapUnit: function(i){ S.sel = i; paintMarks(); setCause(); }, busy: busy, cause: cause, verdict: verdict, meanOf: meanOf, relayout: relayout, finish: function(){ stopAll(); }, kN: function(){ return kN; } }
    };
  }
  function quiz(host, data){
    var scenes = {}, ctxs = {}; ((data.explore && data.explore.scenes) || []).forEach(function(s){ scenes[s.id] = s; });
    (data.contexts || []).forEach(function(c){ ctxs[c.id] = c; });
    var o = { slug: 'sampling-lab', noun: 'drill',
      generate: S.generate,
      types: [{ value: 'method', label: 'Which kind of sample?' }, { value: 'procedure', label: 'Write the procedure' }, { value: 'bias', label: 'Spot the bias' }, { value: 'numbers', label: 'Systematic, strata and clusters' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { method: 'Which kind of sample?', procedure: 'Write the procedure', bias: 'Spot the bias', numbers: 'The numbers of a sample' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.qs = { yours: null, done: {} }; draw(api); },
      onStep: function(s, right, api){ api.qs.done[s.key] = true; api.qs.yours = null; draw(api); },
      onTry: function(s, t, api){
        if(t.right) return;
        if(s.kind === 'choice' && s.key === 'method'){ var m = methodOfOption(s.options[t.value]); if(m) { api.qs.yours = { method: m }; draw(api); } return; }
        if(s.kind === 'num' && isFinite(t.value)){ api.qs.yours = { key: s.key, v: t.value }; draw(api); }
      },
      method: function(s, p){
        var H = { method: 'Look at the picture: one random draw from everyone (simple), a random sample from every group (stratified), whole groups (cluster), every k-th (systematic), or no chance at all (convenience, voluntary).',
          groups: 'Strata are the groups sampled from; clusters are the groups taken whole.', chance: 'Simple random means every GROUP of n is equally likely, not only every unit.',
          represent: 'A nonrandom method can push the estimate one way. Size does not fix that.',
          label: 'Give every unit in the population its own number.', generate: 'Say what the generator makes: integers in the same range as the labels.',
          repeats: 'Sampling is without replacement: a unit cannot be chosen twice.', select: 'Tie the numbers back to the units, and say when to stop.',
          k: 'k = population size ÷ sample size. Your k is marked in red on the list.', start: 'The start is random, within the first k labels.',
          alloc: 'In proportion: sample size × (group size ÷ population size). Your count is the red bar.', within: 'Strata get a random sample inside; clusters are taken whole.',
          m: 'Number of groups = units wanted ÷ units per group. Your choice is outlined in red.',
          split: 'A stratified sample splits by the thing that makes the groups differ, before sampling.', share: 'In proportion: sample size × (group size ÷ population size), for each group.',
          combine: 'The stratified sample is every group\'s random sample together.', labelc: 'In a cluster sample the groups are what gets chosen, so label the groups.',
          take: 'Clusters are taken whole.', kstep: 'k = population size ÷ sample size.', every: 'One random start, then a fixed step of k.',
          bias: 'Ask who was left out, who chose to answer, who did not answer, or what pushed the answers.', direction: 'Think about which way the missing or pushed answers lean.' };
        return H[s.key] || null;
      }
    };
    function draw(api){
      var p = api.problem, st = api.qs;
      if(p.type === 'numbers'){ api.fig.innerHTML = numFig(p.figure, st); return; }
      if(p.type === 'procedure' && p.figure.which){
        // stratified, cluster and systematic procedures: the numbers picture, filled in as the steps are answered
        var dn = st.done || {};
        api.fig.innerHTML = numFig(p.figure, { done: { alloc: dn.share, m: dn.repeats, k: dn.kstep } });
        return;
      }
      if(p.type === 'procedure'){ qtape(api.fig, p, st); return; }
      if(!SCENE_FOR[p.ctx] && p.type === 'method' && ctxs[p.ctx]){ api.fig.innerHTML = rosterFig(ctxs[p.ctx], p.figure.method, st); return; }
      qfig(api.fig, p, scenes, st);
    }
    T.drill(host, data, o);
  }
  /* A setting with no drawn scene (batteries, patients): a model of its list,
     100 numbered entries in rows of 10 (a row stands for a box or a day),
     colored by group, with the described sample ringed and, after a wrong
     answer, what the student's method would look like in red dashes. */
  function rosterFig(c, m, st){
    var N = 100, cols = 10, cs = 58, W = cols * cs + 20, top = 34, gN = c.strata.groups.length, sizes = c.strata.groups.map(function(g){ return g.size; });
    var tot = sizes.reduce(function(a, b){ return a + b; }, 0), cuts = [], acc = 0;
    sizes.forEach(function(z){ acc += z; cuts.push(Math.round(acc / tot * N)); });
    var grp = function(i){ for(var k = 0; k < cuts.length; k++) if(i < cuts[k]) return k; return gN - 1; };
    function pick(mm, seed){
      var r = M.rng(seed), out = [], all = []; for(var i = 0; i < N; i++) all.push(i);
      if(mm === 'srs') out = M.sample(r, all, 10);
      else if(mm === 'vol') out = M.sample(r, all.slice(70), 10); // the ones who chose to answer: bunched, not spread by chance
      else if(mm === 'strat'){ var al = S.allocate ? S.allocate(sizes, 10) : sizes.map(function(z){ return Math.round(z / tot * 10); }); al.forEach(function(a, k){ out = out.concat(M.sample(r, all.filter(function(i){ return grp(i) === k; }), a)); }); }
      else if(mm === 'cluster'){ M.sample(r, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 1).forEach(function(row){ for(var j = 0; j < cols; j++) out.push(row * cols + j); }); }
      else if(mm === 'sys'){ var st0 = r.int(0, 9); for(var j2 = st0; j2 < N; j2 += 10) out.push(j2); }
      else out = all.slice(0, 10);
      return out;
    }
    var on = {}, yo = {}, Y = st && st.yours && st.yours.method !== m ? st.yours.method : null;
    pick(m, 7).forEach(function(i){ on[i] = true; });
    if(Y) pick(Y, 19).forEach(function(i){ yo[i] = true; });
    var g = ['<text class="sl-rh" x="10" y="20">' + esc('100 of the ' + c.N + ' ' + c.units + ' on the list (each row: one ' + c.clusters.one + ')') + '</text>'];
    for(var i = 0; i < N; i++){
      var x = 10 + (i % cols) * cs, y = top + Math.floor(i / cols) * cs;
      g.push('<g class="sl-ro sl-rg' + (grp(i) % 4) + (on[i] ? ' is-pick' : '') + '"><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (cs - 6) + '" height="' + (cs - 6) + '" rx="9"/><text x="' + (x + cs / 2) + '" y="' + (y + cs / 2 + 6) + '" text-anchor="middle">' + (i + 1) + '</text>' +
        (yo[i] ? '<rect class="sl-ro-y" x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cs - 2) + '" height="' + (cs - 2) + '" rx="11"/>' : '') + '</g>');
    }
    var H = top + 10 * cs + 8;
    var key = c.strata.groups.map(function(gg, k){ return '<span class="sl-rk sl-rg' + (k % 4) + '">' + esc(gg.name) + '</span>'; }).join('');
    return '<figure class="sl-qfig sl-roster"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('A model of the list: 100 numbered ' + c.units + ' colored by group, the sample described ringed' + (Y ? ', and a ' + S.NAME[Y] + ' in red dashes' : '') + '.') + '">' + g.join('') + '</svg>' +
      '<figcaption class="bt-small"><span class="sl-rkey">' + key + '</span>' + (Y ? ' <span class="sl-qy">Red dashes: a ' + esc(S.NAME[Y]) + ', your answer.</span>' : '') + '</figcaption></figure>';
  }
  // The method a choice option names ("Cluster sample" -> 'cluster').
  function methodOfOption(t){ t = String(t).replace(/<[^>]+>/g, '').toLowerCase(); var hit = null; S.METHODS.forEach(function(m){ if(t.indexOf(S.NAME[m]) === 0) hit = m; }); return hit; }
  // The procedure's random number tape; once Select is answered the first n different numbers are marked.
  function qtape(el, p, st){
    var d = p.figure.draws.slice(0, 16), n = 0, fin = st.done && st.done.select, keep = {};
    if(fin){ var seen = 0; p.figure.draws.forEach(function(x, i){ if(!x.repeat && seen < 16){ keep[i] = true; seen++; } }); }
    el.innerHTML = '<figure class="sl-qtape"><figcaption class="bt-small">What a random number generator gave, in order' + (fin ? ': the sample is the first different labels (marked)' : '') + '</figcaption><div class="sl-strip sl-strip-q">' +
      d.map(function(x, i){ return '<span class="sl-num' + (x.repeat ? ' is-rep' : '') + (fin && keep[i] ? ' is-pick' : '') + '">' + x.v + '</span>'; }).join('') + (p.figure.draws.length > 16 ? '<span class="sl-k">and so on</span>' : '') + '</div></figure>';
  }
  /* After a numbers step: the systematic list, the proportional split or the
     chosen clusters, drawn from the problem's own numbers. */
  function numFig(f, st){
    st = st || { done: {} };
    var cN = function(x){ return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var W = 640, g = [], H, cap, Y = st.yours, done = st.done || {};
    if(f.which === 'sys'){
      var k = f.k, kk = done.k ? k : Y && Y.key === 'k' && Y.v >= 1 && Y.v <= 60 ? Math.round(Y.v) : 0, st0 = Math.ceil(k / 2), show = Math.min(f.N, 3 * k + st0), cols = Math.min(show, 24), cw = (W - 20) / cols, rows = Math.ceil(show / cols);
      H = rows * 44 + 20;
      for(var i = 1; i <= show; i++){
        var x = 10 + ((i - 1) % cols) * cw, y = 10 + Math.floor((i - 1) / cols) * 44, on = done.k && i >= st0 && (i - st0) % k === 0, yours = !done.k && kk && i >= st0 && (i - st0) % kk === 0;
        g.push('<g class="nf-l' + (on ? ' is-on' : '') + (yours ? ' is-yours' : '') + '"><rect x="' + (x + 1) + '" y="' + y + '" width="' + (cw - 2) + '" height="36" rx="6"/><text x="' + (x + cw / 2) + '" y="' + (y + 23) + '" text-anchor="middle">' + i + '</text></g>');
      }
      cap = done.k ? 'With k = ' + k + ' and a random start of, say, ' + st0 + ': labels ' + st0 + ', ' + (st0 + k) + ', ' + (st0 + 2 * k) + ' and so on, ' + f.n + ' in all.'
        : kk ? 'Your k = ' + kk + ' (red): ' + (kk * f.n > f.N ? f.n + ' units that far apart would need ' + (kk * f.n) + ' labels, but there are ' + f.N + '.' : f.n + ' units that far apart reach only label ' + (kk * f.n) + ' of ' + f.N + ', so the end of the list could never be chosen.') : 'The list, labeled 1 to ' + f.N + ' (the start is shown as an example).';
    } else if(f.which === 'strat'){
      var N = f.N, x0 = 10, bw = W - 20, nn = f.n; H = 200;
      g.push('<text class="nf-k" x="10" y="20">Population, ' + cN(N) + '</text><text class="nf-k" x="10" y="122">Sample, ' + nn + '</text>');
      var a = x0, b = x0;
      f.sizes.forEach(function(sz, j){
        var w1 = bw * sz / N, w2 = bw * f.alloc[j] / nn, cls = 'nf-s nf-s' + (j % 4) + (j === f.h ? ' is-on' : ''), hide = (j === f.h || f.h < 0) && !done.alloc;
        g.push('<g class="' + cls + '"><rect x="' + a + '" y="28" width="' + Math.max(1, w1 - 3) + '" height="52" rx="6"/><text x="' + (a + w1 / 2) + '" y="59" text-anchor="middle">' + cN(sz) + '</text></g>');
        g.push('<g class="' + cls + '"><rect x="' + b + '" y="130" width="' + Math.max(1, w2 - 3) + '" height="52" rx="6"/><text x="' + (b + w2 / 2) + '" y="161" text-anchor="middle">' + (hide ? '?' : f.alloc[j]) + '</text></g>');
        if(hide && Y && Y.key === 'alloc' && Y.v > 0){ var wy = Math.min(bw, bw * Y.v / nn); g.push('<rect class="nf-yours" x="' + b + '" y="186" width="' + Math.max(2, wy - 3) + '" height="10" rx="3"/>'); }
        g.push('<path class="nf-link" d="M' + (a + w1 / 2) + ' 82 L ' + (b + w2 / 2) + ' 128"/>');
        a += w1; b += w2;
      });
      if(Y && Y.key === 'alloc') H = 214;
      cap = done.alloc ? 'Each stratum keeps its share: ' + f.names.map(function(n, j){ return n + ' ' + cN(f.sizes[j]) + ' to ' + f.alloc[j]; }).join(', ') + '.' + (f.tie ? ' A share that ends in .5 can round either way, as long as the counts add to ' + nn + '.' : '')
        : Y && Y.key === 'alloc' ? 'Yours: ' + T.F(Y.v, 0) + ' (the red bar). The sample bar keeps the same shares as the population bar above it.' : f.h < 0 ? 'Each stratum keeps its share of the sample.' : 'Each stratum keeps its share of the sample. The highlighted one is asked.';
    } else {
      var cnt = f.count, cols2 = Math.min(cnt, cnt > 60 ? 15 : 10), cs = Math.min(46, (W - 20) / cols2), rows2 = Math.ceil(cnt / cols2), on2 = {}, yo = {};
      if(done.m) (f.pick || []).forEach(function(i){ on2[i] = true; });
      else if(Y && Y.key === 'm' && Y.v > 0) for(var q = 0; q < Math.min(cnt, Math.round(Y.v)); q++) yo[(f.pick && f.pick[q] != null) ? f.pick[q] : q] = true;
      H = rows2 * cs + 20; W = Math.max(cols2 * cs + 20, 200);
      for(var c = 0; c < cnt; c++) g.push('<rect class="nf-c' + (on2[c] ? ' is-on' : '') + (yo[c] ? ' is-yours' : '') + '" x="' + (10 + (c % cols2) * cs + 2) + '" y="' + (10 + Math.floor(c / cols2) * cs + 2) + '" width="' + (cs - 4) + '" height="' + (cs - 4) + '" rx="6"/>');
      cap = done.m ? f.m + ' of the ' + cnt + ' ' + f.many + ' chosen at random, everyone in them sampled.' : Y && Y.key === 'm' ? 'Yours: ' + T.F(Y.v, 0) + ' ' + f.many + ' (red). Each brings the same number of units.' : 'The ' + cnt + ' ' + f.many + '.';
    }
    return '<figure class="sl-nfig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cap) + '">' + g.join('') + '</svg><figcaption class="bt-small">' + esc(cap) + '</figcaption></figure>';
  }

  /* A drill's picture. Procedure: the random number tape. Method: a small
     model of the setting; once the method is answered, that method's sample
     drawn on it (it is a model of the idea, not the real numbers). */
  function qfig(el, p, scenes, st){
    if(!el) return;
    st = st || {};
    var id = SCENE_FOR[p.ctx], sc = id && scenes[id];
    if(p.type !== 'method' || !sc){ el.innerHTML = ''; return; }
    var pop = S.population(sc), L = layout(sc, pop), lid = T.nid('slq'), m = p.figure.method, Y = st.yours && st.yours.method !== m ? st.yours.method : null;
    var html = '<figure class="sl-qfig">' + sceneSvg(sc, pop, L, { lid: lid, label: 'A small model of the setting: ' + pop.N + ' ' + sc.units + ', with the sample from the problem drawn on it' + (Y ? ', and in red dashes what a ' + S.NAME[Y] + ' would look like' : '') + '.' }) +
      '<figcaption class="bt-small sl-qcap">' + (Y ? '<span class="sl-qy">Red dashes: a ' + esc(S.NAME[Y]) + ', your answer.</span> Orange: the sample described.' : 'The sample described, on a small model of the setting. Tap a ' + esc(sc.unit) + ' to read it.') + '</figcaption></figure>';
    el.innerHTML = html;
    var svg = el.querySelector('svg'), mk = svg.querySelector('.sl-marks'), bandsG = svg.querySelector('.sl-bands');
    function sampleOf(mm, seed){ var nn = mm === 'cluster' ? 2 * pop.N / pop.clusters.length : sc.n; return S.draw(M.rng(seed), pop, mm === 'vol' && !sc.voluntary ? 'conv' : mm, nn, sc); }
    var d2 = sampleOf(m, 7), on = {};
    d2.picks.forEach(function(i){ on[i] = true; });
    svg.classList.add('has-sample');
    svg.querySelectorAll('.sl-u').forEach(function(g){ g.classList.toggle('is-pick', !!on[+g.getAttribute('data-i')]); });
    // The strata or clusters are outlined once the method is answered (the rings alone are the picture of the description).
    var bands = '', named = !!(st.done && st.done.method);
    if(!named){ /* rings only */ }
    else if(m === 'strat') bands += L.strata.map(function(b, k){ return '<rect class="sl-band is-strat sl-band-' + (k % 4) + '" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>'; }).join('');
    else if(m === 'cluster') bands += (d2.clusters || []).map(function(c){ var b = L.clusters[c]; return '<rect class="sl-band is-cluster is-on" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>'; }).join('');
    var marks = d2.picks.map(function(i){ return ringSvg(sc, L.at[i], null); }).join('');
    if(Y){
      var dy = sampleOf(Y, 19);
      if(Y === 'cluster') bands += (dy.clusters || []).map(function(c){ var b = L.clusters[c]; return '<rect class="sl-band is-yours" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>'; }).join('');
      if(Y === 'strat') bands += L.strata.map(function(b){ return '<rect class="sl-band is-yours" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>'; }).join('');
      marks += (dy.picks || []).map(function(i){ return ringSvg(sc, L.at[i], null).replace('class="sl-ring"', 'class="sl-ring is-yours"'); }).join('');
    }
    bandsG.innerHTML = bands; mk.innerHTML = marks;
    keepReadable(svg, sc);
    // Tap a unit to read its label, group and whether it is in the sample.
    svg.addEventListener('click', function(e){
      var g = e.target.closest('.sl-u'); if(!g) return;
      var u = pop.units[+g.getAttribute('data-i')], where = sc.kind === 'rooms' ? pop.clusters[u.cluster].name + ', ' + sc.strata.groups[u.stratum].name : pop.clusters[u.cluster].name + ' (' + sc.strata.groups[u.stratum].name + ')';
      svg.querySelectorAll('.sl-u.is-sel').forEach(function(x){ x.classList.remove('is-sel'); }); g.classList.add('is-sel');
      var cap = el.querySelector('.sl-qcap');
      if(cap) cap.innerHTML = '<b>' + esc(sc.unit.charAt(0).toUpperCase() + sc.unit.slice(1) + ' ' + u.label) + '</b>, ' + esc(where) + ': ' + (on[u.i] ? 'in the sample.' : 'not in the sample.');
    });
  }

  function boot(){
    T.mount(SLUG, function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, { slug: SLUG, labels: ['Explore', 'Test yourself'],
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApStatSamplingLab = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApStatBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
