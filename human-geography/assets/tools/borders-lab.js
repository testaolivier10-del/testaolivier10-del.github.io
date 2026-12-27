/* Borders lab page (docs/aphug-spec.md section 6; tools v2: docs/tools-v2-aphug-borders-lab-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is ApHugMath.bordersLab
   (human-geography/assets/tools/math/borders-lab.js), the content human-geography/data/tools/borders-lab.json.
   EXPLORE (explore() below), four tabs, one idea each:
     Boundary types  an invented borderland; drag the years: farms appear, the border is drawn at its year (before or
                     after the farms), a relict line fades to traces when the countries join. Five history cards
                     (antecedent, subsequent, consequent, superimposed, relict) and a quiet form switch (river,
                     straight line, language divide) beside the map.
     State shapes    five invented states drawn large with the capital and rings every 300 km from it; tap a shape:
                     the outline changes and the rings grow out, the farthest point marked with its distance.
     Holding together  Country A (the course's invented country) with six features to tap; each adds its arrows:
                     in toward the capital (centripetal) or out (centrifugal), named.
     Sea zones       the sea out from a coast drawn to scale, with the first 30 nautical miles enlarged under it and a
                     cross-section of the seabed; drag the ship out: the zone and what Country A may do there.
   Every word on the picture and in the cause line is read from what is drawn at that moment.
   TEST YOURSELF: ApHugTools.drill over generate() (record ids borders-lab:<context>:<step>). */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath;
  if(!T || !M || !M.bordersLab || M.bordersLab.stub) return;
  var B = M.bordersLab, B0 = window.ApHugBase || '../';
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var MC = document.createElement('canvas').getContext('2d'), FAM = null;
  function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  function TX(x, y, t, cls, anchor, size){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function free(b, boxes){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }
  // A pill centered at (x, y), moved to the first free spot of a few tries; boxes collects every placed box.
  function pill(W, H, x, y, t, fs, cls, boxes, tries){
    var w = tw(t, fs, 900) + 14, h = fs + 10, spots = tries || [[0, 0]], b = null, x0, y0;
    for(var i = 0; i < spots.length; i++){ x0 = clamp(x + spots[i][0] - w / 2, 4, W - w - 4); y0 = clamp(y + spots[i][1] - h / 2, 4, H - h - 4); b = [x0, y0, x0 + w, y0 + h]; if(!boxes || free(b, boxes)) break; if(i === spots.length - 1) return ''; }
    if(boxes) boxes.push(b);
    return '<g class="blx-pill ' + (cls || '') + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/>' + TX(x0 + w / 2, y0 + h / 2 + fs * 0.36, t, '', 'middle', fs) + '</g>';
  }
  var AROUND = [[0, 0], [0, -24], [0, 24], [-44, 0], [44, 0], [0, -46], [0, 46], [-70, -22], [70, 22], [70, -22], [-70, 22]];
  function star(cx, cy, r){ var p = []; for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a))); } return 'M' + p.join('L') + 'Z'; }
  function arrow(x1, y1, x2, y2, w, cls){
    var a = Math.atan2(y2 - y1, x2 - x1), hl = Math.min(14, Math.hypot(x2 - x1, y2 - y1) * 0.45), hw = w * 2.2;
    var bx = x2 - Math.cos(a) * hl, by = y2 - Math.sin(a) * hl;
    return '<g class="' + cls + '"><path d="M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(bx) + ' ' + n1(by) + '" stroke-width="' + w + '"/><path d="M' + n1(x2) + ' ' + n1(y2) + 'L' + n1(bx - Math.sin(a) * hw) + ' ' + n1(by + Math.cos(a) * hw) + 'L' + n1(bx + Math.sin(a) * hw) + ' ' + n1(by - Math.cos(a) * hw) + 'Z"/></g>';
  }

  /* ================================================== the borderland (Explore and Test yourself) */
  // Design space 600 x 300: Country A north of the border, Country B south. Fourteen farm towns.
  var TOWNS = [[70, 55], [200, 45], [330, 60], [470, 50], [560, 95], [130, 112], [400, 108], [80, 205], [300, 200], [540, 205], [150, 262], [230, 250], [370, 255], [470, 262]];
  // The Ardic homeland, which a superimposed line cuts in two.
  var HOMELAND = [[180, 34], [250, 22], [330, 28], [410, 30], [446, 70], [436, 130], [448, 190], [430, 262], [350, 280], [260, 276], [196, 262], [172, 200], [184, 140], [168, 82]];
  function lineY(f, x){
    if(f.form === 'geometric') return 150;
    if(f.form === 'cultural') return 150 + 30 * Math.sin(x / 55) + 12 * Math.sin(x / 19);
    return 150 + 16 * Math.sin(x / 70); // a river or the crest of the hills
  }
  function inside(poly, p){ var c = false; for(var i = 0, j = poly.length - 1; i < poly.length; j = i++){ var a = poly[i], b = poly[j]; if((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function founded(f, i){ return f.settled + (i * 13) % 50; }
  function lang(f, i){
    var t = TOWNS[i];
    if(f.extra === 'consequent') return t[1] < lineY(f, t[0]) ? 0 : 1;
    if(f.extra === 'superimposed') return inside(HOMELAND, t) ? 0 : -1;
    return -1;
  }
  function smooth(pts, P){
    var q = pts.map(function(t){ return P(t[0], t[1]); }), n = q.length, mid = function(a, b){ return [n1((a[0] + b[0]) / 2), n1((a[1] + b[1]) / 2)]; };
    var d = 'M' + mid(q[n - 1], q[0]).join(' ');
    for(var i = 0; i < n; i++) d += 'Q' + q[i].join(' ') + ' ' + mid(q[i], q[(i + 1) % n]).join(' ');
    return d + 'Z';
  }
  var FA = window.LevlFx && window.LevlFx.art;
  function hill(P, x, y, s){ var p = P(x, y); return '<path class="blx-hill" d="M' + n1(p[0] - s) + ' ' + n1(p[1] + s * 0.55) + 'L' + n1(p[0] - s * 0.15) + ' ' + n1(p[1] - s * 0.75) + 'L' + n1(p[0] + s * 0.2) + ' ' + n1(p[1] - s * 0.4) + 'L' + n1(p[0] + s) + ' ' + n1(p[1] + s * 0.55) + 'Z"/><path fill="#000" opacity=".16" d="M' + n1(p[0] - s * 0.15) + ' ' + n1(p[1] - s * 0.75) + 'L' + n1(p[0] + s * 0.2) + ' ' + n1(p[1] - s * 0.4) + 'L' + n1(p[0] + s) + ' ' + n1(p[1] + s * 0.55) + 'H' + n1(p[0] + s * 0.12) + 'L' + n1(p[0] - s * 0.04) + ' ' + n1(p[1] - s * 0.1) + 'Z"/><path fill="#fff" opacity=".85" d="M' + n1(p[0] - s * 0.34) + ' ' + n1(p[1] - s * 0.45) + 'L' + n1(p[0] - s * 0.15) + ' ' + n1(p[1] - s * 0.75) + 'L' + n1(p[0] + s * 0.06) + ' ' + n1(p[1] - s * 0.53) + 'L' + n1(p[0] - s * 0.08) + ' ' + n1(p[1] - s * 0.38) + 'Z"/>'; }
  function house(x, y, s, cls){ return '<ellipse cx="' + n1(x + s * 0.1) + '" cy="' + n1(y + s * 0.72) + '" rx="' + n1(s * 0.8) + '" ry="' + n1(s * 0.16) + '" fill="#000" opacity=".18"/>' + '<path class="' + cls + '" d="M' + n1(x - s * 0.62) + ' ' + n1(y + s * 0.7) + 'V' + n1(y - s * 0.1) + 'L' + n1(x) + ' ' + n1(y - s * 0.8) + 'L' + n1(x + s * 0.62) + ' ' + n1(y - s * 0.1) + 'V' + n1(y + s * 0.7) + 'Z"/><path d="M' + n1(x - s * 0.8) + ' ' + n1(y - s * 0.02) + 'L' + n1(x) + ' ' + n1(y - s * 0.86) + 'L' + n1(x + s * 0.8) + ' ' + n1(y - s * 0.02) + 'Z" fill="#9A4B33"/><rect x="' + n1(x - s * 0.14) + '" y="' + n1(y + s * 0.26) + '" width="' + n1(s * 0.28) + '" height="' + n1(s * 0.44) + '" fill="#5B3A22"/>'; }
  function town(P, t, i, k, L, pop){
    var p = P(t[0], t[1]), s = Math.max(4.4, 6.2 * k), o = '', cls = 'blx-house' + (L === 0 ? ' is-p0' : L === 1 ? ' is-p1' : '');
    var hs = i % 3 === 0 ? [[-1.1, 0.25], [0, -0.35], [1.1, 0.25]] : [[-0.6, 0], [0.6, -0.2]];
    hs.forEach(function(h){ o += house(p[0] + h[0] * s * 1.3, p[1] + h[1] * s, s, cls); });
    // the people's mark: a dot for the first people, a small square for the second (never color alone)
    if(L === 0) o += '<circle class="blx-mark" cx="' + n1(p[0]) + '" cy="' + n1(p[1] + s * 1.5) + '" r="' + n1(s * 0.32) + '"/>';
    if(L === 1) o += '<rect class="blx-mark" x="' + n1(p[0] - s * 0.3) + '" y="' + n1(p[1] + s * 1.2) + '" width="' + n1(s * 0.6) + '" height="' + n1(s * 0.6) + '"/>';
    return '<g class="blx-town' + (pop ? ' is-pop' : '') + '" style="transform-origin:' + n1(p[0]) + 'px ' + n1(p[1]) + 'px">' + o + '</g>';
  }
  /* The land at a year, inside box { x, y, w, h }. o.pops: town indexes that just appeared; o.drawNow: the line is
     drawn now (it draws itself). Returns { svg, boxes, P, k, line: [[x, y]] }. */
  function landAt(f, year, box, o){
    o = o || {};
    // the land fills its box: positions stretch to the box, sizes follow the smaller scale
    var kx = box.w / 600, ky = Math.min(box.h / 300, kx * 1.25), k = Math.min(kx, ky), ox = box.x, oy = box.y + (box.h - 300 * ky) / 2;
    var P = function(x, y){ return [n1(ox + x * kx), n1(oy + y * ky)]; }, out = [], x0 = P(0, 0), x1 = P(600, 300), cid = 'blx-clip-' + (landAt.n = (landAt.n || 0) + 1);
    out.push('<clipPath id="' + cid + '"><rect x="' + x0[0] + '" y="' + x0[1] + '" width="' + n1(x1[0] - x0[0]) + '" height="' + n1(x1[1] - x0[1]) + '" rx="10"/></clipPath>');
    out.push('<rect class="blx-land" x="' + x0[0] + '" y="' + x0[1] + '" width="' + n1(x1[0] - x0[0]) + '" height="' + n1(x1[1] - x0[1]) + '" rx="10"/>');
    var g = [], settled = year >= f.settled, s = Math.max(7, 10 * k);
    // fields and woods away from the border band, so the land reads as land
    // plowed and growing fields, in quilts
    if(settled) [[70, 60, 0], [180, 236, 1], [360, 58, 1], [548, 118, 0], [400, 262, 0], [96, 268, 1]].forEach(function(w, i){ var a = P(w[0] - 34, w[1] - 17), b = P(w[0] + 34, w[1] + 17), fw = (b[0] - a[0]) / 3, fh = b[1] - a[1]; for(var q = 0; q < 3; q++){ g.push('<rect x="' + n1(a[0] + q * fw) + '" y="' + a[1] + '" width="' + n1(fw - 1.5) + '" height="' + n1(fh) + '" rx="2" fill="' + ['#C9BE5C', '#8DB55A', '#B08C4F', '#A7C36A'][(i + q) % 4] + '" opacity=".5"/><path stroke="#000" stroke-opacity=".09" d="' + [0.2, 0.4, 0.6, 0.8].map(function(v){ return 'M' + n1(a[0] + q * fw + 2) + ' ' + n1(a[1] + fh * v) + 'h' + n1(fw - 5); }).join('') + '"/>'); } });
    [[262, 96], [432, 210], [584, 262], [300, 286], [30, 150], [520, 30]].forEach(function(w, i){ [[-1.6, 0.9], [0, 0], [1.5, 1], [0.1, 1.9]].forEach(function(d, j){ var p = P(w[0] + d[0] * 7, w[1] + d[1] * 5); g.push(FA ? FA.tree(p[0], p[1], Math.max(16, 27 * k), (i + j) % 3 ? 'pine' : 'oak', 1, i * 4 + j) : '<circle class="blx-wood" cx="' + p[0] + '" cy="' + p[1] + '" r="' + n1(Math.max(3.2, 4.4 * k)) + '"/>'); }); });
    if(f.extra === 'superimposed' && settled) g.push('<path class="blx-home" d="' + smooth(HOMELAND, P) + '"/>');
    if(f.extra === 'consequent' && settled){
      var top = []; for(var x = 0; x <= 600; x += 10) top.push(P(x, lineY(f, x)).join(' '));
      g.push('<path class="blx-area is-p0" d="M' + P(0, 0).join(' ') + 'L' + top.join('L') + 'L' + P(600, 0).join(' ') + 'Z"/>');
      g.push('<path class="blx-area is-p1" d="M' + P(0, 300).join(' ') + 'L' + top.join('L') + 'L' + P(600, 300).join(' ') + 'Z"/>');
    }
    var feats = [];
    if(f.form === 'physical' && f.line === 'ridge'){
      for(var hx = 20; hx < 600; hx += 34) g.push(hill(P, hx, lineY(f, hx) + 2, s * 1.1));
      feats.push({ at: P(470, lineY(f, 470) + 26), t: f.feature.replace(/^the /, '') });
    } else if(f.form === 'physical'){
      var rv = []; for(var x3 = 0; x3 <= 600; x3 += 10) rv.push(P(x3, lineY(f, x3) + 7).join(' '));
      g.push('<path class="blx-river is-wide" d="M' + rv.join('L') + '"/><path class="fx-flow blx-run" style="--fx-x:-40px;--fx-d:2.4s" d="M' + rv.join('L') + '"/>');
      feats.push({ at: P(470, lineY(f, 470) + 30), t: f.feature });
    } else {
      // a river and a ridge that cross the border band: a straight or a cultural line ignores them
      var rn = []; for(var y = 0; y <= 300; y += 10) rn.push(P(500 + 9 * Math.sin(y / 40), y).join(' '));
      g.push('<path class="blx-river" d="M' + rn.join('L') + '"/><path class="fx-flow blx-run" style="--fx-x:-40px;--fx-d:2.4s" d="M' + rn.join('L') + '"/>');
      if(f.form === 'geometric') [[300, 124], [318, 138], [306, 156], [326, 168], [312, 180]].forEach(function(h){ g.push(hill(P, h[0], h[1], s)); });
      feats.push({ at: P(500, 22), t: 'Mell River' });
    }
    out.push('<g clip-path="url(#' + cid + ')">' + g.join('') + '</g>');
    var joined = f.extra === 'relict' ? f.joined : Infinity, isLine = year >= f.drawn, rel = year >= joined, line = [];
    for(var x2 = 0; x2 <= 600; x2 += 6) line.push(P(x2, lineY(f, x2)));
    if(isLine){
      out.push('<path class="blx-border' + (rel ? ' is-relict' : '') + (o.drawNow ? ' is-draw' : '') + '" pathLength="1" d="M' + line.map(function(q){ return q.join(' '); }).join('L') + '"/>');
      if(rel) [100, 300, 500].forEach(function(xx){ var q = P(xx, lineY(f, xx)); out.push('<rect class="blx-post' + (o.relNow ? ' is-pop' : '') + '" x="' + n1(q[0] - 5) + '" y="' + n1(q[1] - 5) + '" width="10" height="10" rx="1.5" style="transform-origin:' + q[0] + 'px ' + q[1] + 'px"/>'); });
    }
    TOWNS.forEach(function(t, i){ if(year >= founded(f, i)) out.push(town(P, t, i, k, settled ? lang(f, i) : -1, o.pops && o.pops.indexOf(i) >= 0)); });
    return { svg: out.join(''), P: P, k: k, line: line, feats: feats, isLine: isLine, rel: rel, x0: x0, x1: x1 };
  }

  /* ================================================== shapes (Explore and Test yourself) */
  var KM = 12, RING = 300; // one unit of the 200 x 140 drawing is 12 km; rings every 300 km
  // a coastline: each edge split in four, the new points pushed in or out a little (the same every time)
  function rough(pts){
    var out = [], h = 0;
    for(var i = 0; i < pts.length; i++){ var a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      out.push(a); for(var t = 1; t < 4; t++){ h = (h * 9301 + 49297 + i * 31 + t * 7) % 233280; var j = (h / 233280 - 0.5) * Math.min(2.4, L * 0.12); out.push([a[0] + dx * t / 4 - dy / L * j, a[1] + dy * t / 4 + dx / L * j]); } }
    return out;
  }
  function shapePath(pts, P){ return 'M' + rough(pts).map(function(q){ var p = P(q[0], q[1]); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z'; }
  // two segments cross (strictly)
  function crosses(a, b, c, d){ var o = function(p, q, r){ return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }; return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
  // the state inside, grown by a third about its middle, so the line passes it with room to spare
  function throughInner(o, q){ if(!o.inner) return false; var n = o.inner.length, c = o.inner.reduce(function(a, p){ return [a[0] + p[0] / n, a[1] + p[1] / n]; }, [0, 0]), g = o.inner.map(function(p){ return [c[0] + (p[0] - c[0]) * 1.35, c[1] + (p[1] - c[1]) * 1.35]; });
    for(var i = 0; i < n; i++) if(crosses(o.cap, q, g[i], g[(i + 1) % n])) return true; return false; }
  /* The farthest edge point from the capital in a straight line. A perforated state's line never runs across the
     state inside it: the farthest point is chosen among those the capital sees past it. */
  function farthest(o){
    var best = { d: 0, p: o.cap };
    o.pieces.forEach(function(pc){ for(var i = 0; i < pc.length; i++){ var a = pc[i], b = pc[(i + 1) % pc.length]; for(var t = 0; t <= 1; t += 0.1){ var q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = Math.hypot(q[0] - o.cap[0], q[1] - o.cap[1]); if(d > best.d && !throughInner(o, q)) best = { d: d, p: q }; } } });
    best.km = Math.round(best.d * KM / 50) * 50;
    return best;
  }
  function shapeSvg(o, box, cid, opts){
    opts = opts || {};
    var k = Math.min(box.w / 200, box.h / 140), ox = box.x + (box.w - 200 * k) / 2, oy = box.y + (box.h - 140 * k) / 2;
    var P = function(x, y){ return [ox + x * k, oy + y * k]; }, out = [], c = P(o.cap[0], o.cap[1]);
    out.push('<clipPath id="' + cid + '">' + o.pieces.map(function(pc){ return '<path d="' + shapePath(pc, P) + '"/>'; }).join('') + '</clipPath>');
    out.push('<g class="blx-st">' + o.pieces.map(function(pc){ return '<path class="blx-state" d="' + shapePath(pc, P) + '"/>'; }).join('') + '</g>');
    if(opts.rings !== false){
      var far = farthest(o), n = Math.ceil(far.km / RING), rr = [];
      for(var i = 1; i <= n; i++) rr.push('<circle class="blx-ring' + (i % 2 ? '' : ' is-alt') + '" cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(i * RING / KM * k) + '"/>');
      out.push('<g clip-path="url(#' + cid + ')"><g class="blx-rings' + (opts.grow ? ' is-grow' : '') + '" style="transform-origin:' + n1(c[0]) + 'px ' + n1(c[1]) + 'px">' + rr.join('') + '</g></g>');
    }
    out.push('<g class="blx-st-edge">' + o.pieces.map(function(pc){ return '<path d="' + shapePath(pc, P) + '"/>'; }).join('') + '</g>');
    if(o.inner) out.push('<path class="blx-inner" d="' + shapePath(o.inner, P) + '"/>');
    out.push('<path class="blx-cap" d="' + star(c[0], c[1], Math.max(7, 9 * Math.min(1.4, k / 2))) + '"/>');
    return { svg: out.join(''), P: P, k: k, cap: c };
  }

  /* ================================================== the sea (Explore and Test yourself) */
  var ZCOL = { ts: 'is-ts', cz: 'is-cz', eez: 'is-eez', hs: 'is-hs' };
  function zoneOf(nm){ return B.zoneAt(nm).id; }

  T.mount('borders-lab', function(app, data){
    T.kit2(app, { slug: 'borders-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ============================================================ EXPLORE (tools v2) */
  var PURPOSE = { types: 'When and how a border was drawn names its type', shapes: 'A state\u2019s shape decides how far its capital reaches', forces: 'Some forces pull a state together, others pull it apart', sea: 'A coastal state\u2019s rights shrink with distance from its coast' };
  var HIST = ['antecedent', 'subsequent', 'consequent', 'superimposed', 'relict'];
  var HNAME = { antecedent: 'Antecedent', subsequent: 'Subsequent', consequent: 'Consequent', superimposed: 'Superimposed', relict: 'Relict' };
  var HSUB = { antecedent: 'drawn first', subsequent: 'drawn after', consequent: 'follows a divide', superimposed: 'drawn from outside', relict: 'no longer used' };
  var FORMN = { physical: 'River', geometric: 'Straight line', cultural: 'Language divide' };
  var SHAPES = ['compact', 'elongated', 'prorupted', 'perforated', 'fragmented'];
  var SHAPE_SEED = { compact: 4, elongated: 3, prorupted: 6, perforated: 2, fragmented: 9 };
  var FEATS = [
    { id: 'rail', name: 'National railway', force: 'in', role: 'Better transport', say: 'links every province' },
    { id: 'team', name: 'National team', force: 'in', role: 'Cultural cohesion', say: 'cheered everywhere' },
    { id: 'hills', name: 'Mountain wall', force: 'out', role: 'Physical geography', say: 'cuts off the west' },
    { id: 'bessan', name: 'Bessan speakers', force: 'out', role: 'Ethnic separatism', say: 'ask for self-rule' },
    { id: 'jobs', name: 'Jobs gap', force: 'out', role: 'Economic problems', say: 'south falls behind' },
    { id: 'claim', name: 'Country B\u2019s claim', force: 'out', role: 'Irredentism', say: 'wants the Lake District' }
  ];

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'types', hist: 'subsequent', form: 'physical', year: 2000, shape: 'compact', on: {}, nm: 150, narrow: false, take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(PURPOSE[q0]) st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, onScreen = false, ready = false, raf = 0, busyUntil = 0, tour = null, BASE = null, timers = [];
    var stage = document.createElement('div'); stage.className = 'blx';
    var tabs = K.tabs({ label: 'Borders lab', value: st.tab, big: true, items: [{ value: 'types', label: 'Boundary types', short: 'Types' }, { value: 'shapes', label: 'State shapes', short: 'Shapes' }, { value: 'forces', label: 'Holding together', short: 'Forces' }, { value: 'sea', label: 'Sea zones', short: 'Sea' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'blx-scene';
    sceneBox.innerHTML = '<svg class="blx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Borders lab picture" data-ls-text="keep"><g class="blx-bg"></g><g class="blx-mid"></g><g class="blx-top"></g></svg><div class="blx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.blx-bg'), gMid = svg.querySelector('.blx-mid'), gTop = svg.querySelector('.blx-top'), fade = sceneBox.querySelector('.blx-fade');
    var layer = K.layer(sceneBox);
    var btnEl = document.createElement('div'); btnEl.className = 'blx-btns'; layer.el.appendChild(btnEl);
    var lines = document.createElement('div'); lines.className = 'blx-lines';
    var cause = K.cause({ label: 'What the picture shows' }); lines.appendChild(cause.el);
    var takeLine = K.cause({ label: 'Takeaway' }); takeLine.el.classList.add('blx-take'); takeLine.el.hidden = true; lines.appendChild(takeLine.el);
    function takeShow(t){ if(t){ takeLine.take(t); takeLine.el.hidden = false; } else takeLine.el.hidden = true; }
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec blx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 120 : 96; if(phone) return clamp(window.innerHeight - lh - 40, 470, 640); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 24, 440, 720); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone), wide = W >= 820;
      g.f = g.phone ? { lab: 12, small: 12, pill: 12 } : { lab: 13.5, small: 12.5, pill: 13 };
      if(st.tab === 'types'){
        var TL = wide ? 100 : 124; // the time bar's room: two rows of event labels clear of the knob, and its year tag clear of the cards
        if(wide){ var cw = 178; g.map = { x: 10, y: 8, w: W - cw - 30, h: H - TL - 40 }; g.cards = { x: W - cw - 10, y: 8, w: cw, h: 54, col: true }; g.forms = { x: W - cw - 10, y: 8 + 5 * 58 + 12, w: cw }; }
        else { var mh = Math.min((W - 20) * 0.8, H - TL - 2 * 48 - 48 - 16); g.map = { x: 10, y: 8, w: W - 20, h: mh }; }
        g.tl = { x: g.map.x + 64, x1: g.map.x + g.map.w - 64, y: g.map.y + g.map.h + 66 };
        if(!wide){ g.cards = { x: 10, y: g.tl.y + 56, w: (W - 20) / 3, h: 44, col: false }; g.forms = { x: 10, y: g.cards.y + 2 * 48 + 4, w: W - 20 }; H = g.forms.y + 44; }
      } else if(st.tab === 'shapes'){
        if(wide){ var cw2 = 170; g.map = { x: 14, y: 14, w: W - cw2 - 40, h: H - 28 }; g.cards = { x: W - cw2 - 12, y: 10, w: cw2, h: (H - 20) / 5, col: true }; }
        else { var ch = g.phone ? 74 : 86, mh2 = Math.min((W - 20) * 0.78, H - 2 * ch - 20); g.map = { x: 10, y: 10, w: W - 20, h: mh2 }; g.cards = { x: 10, y: mh2 + 16, w: (W - 20) / 3, h: ch, col: false }; H = g.cards.y + 2 * ch + 6; }
      } else if(st.tab === 'forces'){
        if(g.phone){ var fh = Math.round((W - 20) * 0.7); g.map = { x: 10, y: 34, w: W - 20, h: fh }; g.chips = { x: 10, y: 34 + fh + 8, w: (W - 20) / 2, h: 38 }; H = g.chips.y + 3 * 42 + 4; }
        else g.map = { x: 10, y: 34, w: W - 20, h: H - 44 };
      } else {
        var LX = g.phone ? 40 : 56;
        g.strip = { x: LX, y: 40, w: W - LX - 16, h: g.phone ? 50 : 62 };
        g.inset = { x: LX, y: g.strip.y + g.strip.h + (g.phone ? 62 : 70), w: W - LX - 16, h: g.phone ? 66 : 74 };
        g.sect = { x: LX, y: g.inset.y + g.inset.h + 50, w: W - LX - 16, h: clamp(H - (g.inset.y + g.inset.h + 50) - 54, 96, g.phone ? 130 : 170) };
        H = g.sect.y + g.sect.h + (g.phone ? 70 : 30);
        // the Country B switch: top right on a wide screen, under the side view on a phone (clear of the ship's tag)
        g.togs = g.phone ? { x: W - 16 - 210, y: H - 38, w: 210, h: 32 } : { x: W - 16 - 230, y: 2, w: 230, h: 30 };
      }
      g.H = H;
      return g;
    }
    function maxNm(){ return st.narrow ? 320 : 260; }

    /* ---------------------------------------------------- controls */
    var yearH = K.handle(layer, { key: 'aphug-bl-year', label: 'Year: drag along the time bar', value: st.year, min: 1700, max: 2000, step: 1, chip: false,
      at: function(v){ if(!G || !G.tl) return [NaN, NaN]; return [G.tl.x + (G.tl.x1 - G.tl.x) * (v - 1700) / 300, G.tl.y]; },
      pick: function(x){ if(!G || !G.tl) return null; return Math.round(clamp(1700 + (x - G.tl.x) / (G.tl.x1 - G.tl.x) * 300, 1700, 2000)); },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Year ' + v; }, tag: function(v){ return String(v); }, tagSide: function(){ return 'down'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ stopAnim(); hideCue(true); }, onInput: function(v){ tourDid('year'); setYear(v, false); }, onEnd: function(){ setYear(st.year, true); } });
    var shipH = K.handle(layer, { key: 'aphug-bl-ship', label: 'Ship: drag it out to sea', value: st.nm, min: 1, max: 320, step: 1, chip: false,
      at: function(v){ if(!G || !G.strip) return [NaN, NaN]; return [nmX(v), G.strip.y + G.strip.h * 0.5]; },
      pick: function(x){ if(!G || !G.strip) return null; return Math.round(clamp((x - G.strip.x) / G.strip.w * maxNm(), 1, maxNm())); },
      keys: function(v, key, shift){ var s = shift ? 10 : (v < 30 ? 1 : 5), d = { ArrowRight: s, ArrowUp: s, ArrowLeft: -s, ArrowDown: -s }[key]; if(d == null) return undefined; return clamp(v + d, 1, maxNm()); },
      dir: function(){ return 0; }, valuetext: function(v){ return v + ' nautical miles from the baseline: ' + B.zoneAt(v).name; }, tag: function(v){ return v + ' nm'; }, tagSide: function(){ return 'up'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('ship'); st.nm = clamp(v, 1, maxNm()); st.take = false; paintSea(true); }, onEnd: function(){ paintSea(false); } });
    function nmX(v){ return G.strip.x + G.strip.w * clamp(v, 0, maxNm()) / maxNm(); }
    btnEl.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; hideCue(true);
      var v = b.getAttribute('data-v'), kind = b.getAttribute('data-k');
      if(kind === 'hist'){ tourDid('card'); if(v === st.hist) return; st.hist = v; st.form = B.EXPLORE_HISTORIES[v].forms.indexOf(st.form) >= 0 ? st.form : B.EXPLORE_HISTORIES[v].forms[0]; st.take = false; layoutNow(true); runYears(); }
      else if(kind === 'form'){ tourDid('form'); if(v === st.form) return; st.form = v; st.take = false; layoutNow(true); runYears(); }
      else if(kind === 'shape'){ tourDid('card'); if(v === st.shape) return; st.shape = v; st.take = false; xfade(); drawShapes(true); }
      else if(kind === 'feat'){ tourDid('feat'); st.on[v] = !st.on[v]; st.take = Object.keys(st.on).filter(function(k){ return st.on[k]; }).length >= 4; drawForces(v); }
      else if(kind === 'narrow'){ tourDid('narrow'); st.narrow = !st.narrow; st.nm = clamp(st.nm, 1, maxNm()); st.take = false; xfade(); layoutNow(true); }
    });
    var cueY = K.cue(layer, { key: 'aphug-bl-year', text: 'Drag the years', side: 'above', at: function(){ return G && G.tl ? [G.tl.x + (G.tl.x1 - G.tl.x) * (st.year - 1700) / 300 - 30, G.tl.y - 40] : [0, 0]; } });
    var cueS = K.cue(layer, { key: 'aphug-bl-card', text: 'Tap a shape', side: 'left', at: function(){ if(!G || !G.cards) return [0, 0]; var c = G.cards; return c.col ? [c.x - 6, c.y + c.h * 1.5] : [c.x + c.w * 0.5, c.y - 4]; } });
    var cueF = K.cue(layer, { key: 'aphug-bl-feat', text: 'Tap a feature', side: 'right', at: function(){ if(G && G.chips) return [G.chips.x + 8, G.chips.y - 6]; var b = G && G.featAt && G.featAt.claim; return b ? [b[0] + 28, b[1]] : [0, 0]; } });
    var cueSh = K.cue(layer, { key: 'aphug-bl-ship', text: 'Drag the ship', side: 'below', at: function(){ return G && G.strip ? [nmX(st.nm), G.strip.y + G.strip.h + 18] : [0, 0]; } });
    var CUES = { types: cueY, shapes: cueS, forces: cueF, sea: cueSh };
    var cue = { active: function(){ return Object.keys(CUES).some(function(k){ return CUES[k].active(); }); }, place: function(){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); }); }, show: function(){ return CUES[st.tab].show(); }, hide: function(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function xfade(){ if(K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function setTab(v){
      stopAnim(); var had = cue.active(); hideCue(false);
      st.tab = v; st.take = false; head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); if(had) cue.show();
    }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; busyUntil = 0; timers.forEach(clearTimeout); timers = []; }
    function later(ms, fn){ busyUntil = Math.max(busyUntil, performance.now() + ms + 60); timers.push(setTimeout(fn, ms)); }

    /* ---------------------------------------------------- buttons drawn as cards on the picture */
    function cardBtn(x, y, w, h, kind, v, aria, pressed){
      var kk = layer.scale(), b = document.createElement('button'); b.type = 'button'; b.className = 'blx-btn'; b.setAttribute('data-k', kind); b.setAttribute('data-v', v); b.setAttribute('aria-label', aria);
      if(pressed != null) b.setAttribute('aria-pressed', String(!!pressed));
      b.style.left = n1(x * kk) + 'px'; b.style.top = n1(y * kk) + 'px'; b.style.width = n1(w * kk) + 'px'; b.style.height = n1(h * kk) + 'px';
      btnEl.appendChild(b); return b;
    }

    /* ---------------------------------------------------- Boundary types */
    function facts(){ var h = B.EXPLORE_HISTORIES[st.hist], f = { when: h.when, extra: h.extra, form: st.form, line: st.form === 'physical' ? 'river' : st.form === 'geometric' ? 'parallel' : 'culture', feature: st.form === 'physical' ? 'Tarn River' : st.form === 'geometric' ? 'the 41st parallel' : 'the language divide', peoples: ['Ardic', 'Bessan'], empire: 'Corvia', settled: h.settled, drawn: h.drawn }; if(h.joined) f.joined = h.joined; return f; }
    var shownT = { towns: [], line: false, rel: false };
    function drawTypes(){
      var g = G, f = g.f, c = g.cards, out = [], kk = layer.scale();
      btnEl.innerHTML = '';
      HIST.forEach(function(h, i){
        var x = c.col ? c.x : c.x + c.w * (i % 3), y = c.col ? c.y + i * (c.h + 4) : c.y + Math.floor(i / 3) * (c.h + 4), w = c.col ? c.w : c.w - 6, hh = c.h, on = h === st.hist;
        out.push('<g class="blx-card' + (on ? ' is-sel' : '') + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(hh) + '" rx="10"/>' + (c.col ? TX(x + 12, y + 20, HNAME[h], 'blx-cardl', null, f.lab) + TX(x + 12, y + 42, HSUB[h], 'blx-cards', null, f.small) : TX(x + w / 2, y + hh / 2 + f.lab * 0.36, HNAME[h], 'blx-cardl', 'middle', f.lab)) + '</g>');
        cardBtn(x, y, w, hh, 'hist', h, HNAME[h] + ' boundary: ' + HSUB[h], on);
      });
      // the form switch: only the forms this history can take
      var fm = B.EXPLORE_HISTORIES[st.hist].forms, fx = g.forms.x, fy = g.forms.y;
      out.push(TX(fx, fy + 14, 'Form of the line:', 'blx-formh', null, f.small));
      var bx = c.col ? fx : fx + tw('Form of the line:', f.small, 800) + 10, by = c.col ? fy + 22 : fy;
      fm.forEach(function(k){ var w = tw(FORMN[k], f.small, 800) + 26, on = k === st.form; if(c.col && bx + w > fx + g.forms.w){ bx = fx; by += 38; } out.push('<g class="blx-chip' + (on ? ' is-sel' : '') + '"><rect x="' + n1(bx) + '" y="' + n1(by) + '" width="' + n1(w) + '" height="30" rx="15"/>' + TX(bx + w / 2, by + 15 + f.small * 0.36, FORMN[k], '', 'middle', f.small) + '</g>'); var b = cardBtn(bx, by, w, 30, 'form', k, 'Form: ' + FORMN[k], on); if(fm.length === 1) b.disabled = true; bx += w + 8; });
      gBg.innerHTML = '<rect class="blx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + out.join('');
      shownT = { towns: [], line: false, rel: false };
      paintTypes(true, false);
    }
    function setYear(v, end){ st.year = clamp(Math.round(v), 1700, 2000); st.take = false; paintTypes(!end ? false : true, !end); }
    /* paint the land at st.year. settle: words now (no animation pending); moving: a drag in progress. */
    function paintTypes(settle, moving){
      var g = G, f = facts(), y = st.year, pops = [];
      TOWNS.forEach(function(t, i){ if(y >= founded(f, i) && shownT.towns.indexOf(i) < 0) pops.push(i); });
      var lineNow = y >= f.drawn && !shownT.line, relNow = f.joined && y >= f.joined && !shownT.rel;
      var L = landAt(f, y, g.map, { pops: K.reduced() ? [] : pops, drawNow: lineNow && !K.reduced(), relNow: relNow && !K.reduced() });
      shownT = { towns: TOWNS.map(function(t, i){ return y >= founded(f, i) ? i : -1; }).filter(function(i){ return i >= 0; }), line: y >= f.drawn, rel: !!(f.joined && y >= f.joined) };
      gMid.innerHTML = L.svg + timelineSvg(f);
      // words wait for the picture: a line that draws itself now gets its words when it has finished
      if(lineNow && !K.reduced()){ gTop.innerHTML = ''; later(650, function(){ if(st.tab === 'types') wordsTypes(f, L); }); }
      else wordsTypes(f, L);
      yearH.value(y); yearH.place();
    }
    function timelineSvg(f){
      var g = G, t = g.tl, X = function(yr){ return t.x + (t.x1 - t.x) * (clamp(yr, 1700, 2000) - 1700) / 300; }, o = [], fs = g.f.small;
      o.push('<line class="blx-axis" x1="' + n1(t.x) + '" y1="' + t.y + '" x2="' + n1(t.x1) + '" y2="' + t.y + '"/>');
      o.push('<rect class="blx-span" x="' + n1(X(f.settled)) + '" y="' + n1(t.y - 5) + '" width="' + n1(X(f.settled + 50) - X(f.settled)) + '" height="10" rx="5"/>');
      o.push(TX(t.x - 26, t.y + fs * 0.36, '1700', 'blx-yr', 'end', fs), TX(t.x1 + 26, t.y + fs * 0.36, '2000', 'blx-yr', null, fs));
      var ev = [{ y: f.settled, t: 'Farms ' + f.settled, c: 'is-town' }, { y: f.drawn, t: 'Border ' + f.drawn, c: 'is-line' }];
      if(f.joined) ev.push({ y: f.joined, t: 'Joined ' + f.joined, c: 'is-join' });
      ev.sort(function(a, b){ return a.y - b.y; });
      var lastR = -999, row = 0;
      ev.forEach(function(e){ var x = X(e.y), w = tw(e.t, fs, 800); var lx = clamp(x, t.x - 40 + w / 2, t.x1 + 40 - w / 2); row = lx - w / 2 < lastR + 8 ? 1 - row : 0; lastR = lx + w / 2;
        o.push('<circle class="blx-ev ' + e.c + '" cx="' + n1(x) + '" cy="' + t.y + '" r="6"/>' + TX(lx, t.y - 30 - row * (fs + 10), e.t, 'blx-evl', 'middle', fs)); });
      return o.join('');
    }
    function typeNow(f, y){
      if(y < f.drawn) return null;
      if(f.joined && y >= f.joined) return 'relict';
      if(f.extra === 'consequent' || f.extra === 'superimposed') return y >= f.settled ? f.extra : null;
      return f.when === 'antecedent' ? 'antecedent' : (y >= f.settled ? 'subsequent' : null);
    }
    function wordsTypes(f, L){
      var g = G, fs = g.f.pill, y = st.year, boxes = [], o = [], W = g.W, H = g.H;
      var x0 = L.x0, x1 = L.x1, ty = typeNow(f, y), one = f.joined && y >= f.joined;
      o.push(pill(W, H, x0[0] + 60, x0[1] + 16, one ? 'One country since ' + f.joined : 'Country A', fs, 'is-name', boxes, [[0, 0], [20, 4]]));
      if(!one) o.push(pill(W, H, x0[0] + 60, x1[1] - 16, 'Country B', fs, 'is-name', boxes, [[0, 0], [20, -4]]));
      L.feats.forEach(function(ft){ o.push(pill(W, H, ft.at[0], ft.at[1], ft.t, fs, 'is-feat', boxes, AROUND)); });
      if(y >= f.settled && (f.extra === 'consequent' || f.extra === 'superimposed')){
        var p0 = L.P(f.extra === 'superimposed' ? 300 : 130, f.extra === 'superimposed' ? 94 : 82), p1 = L.P(130, 225);
        o.push(pill(W, H, p0[0], p0[1], f.extra === 'superimposed' ? 'Ardic homeland' : 'Ardic villages', fs, 'is-p0', boxes, AROUND));
        if(f.extra === 'consequent') o.push(pill(W, H, p1[0], p1[1], 'Bessan villages', fs, 'is-p1', boxes, AROUND));
      }
      if(L.isLine){
        var lp = L.P(f.form === 'geometric' ? 200 : 236, lineY(f, f.form === 'geometric' ? 200 : 236) - 22);
        var lt = one ? 'Old border line' : f.extra === 'superimposed' ? 'Drawn by Corvia, ' + f.drawn : (f.form === 'geometric' ? '41°N, ' : '') + 'Border ' + f.drawn;
        o.push(pill(W, H, lp[0], lp[1], lt, fs, one ? 'is-old' : 'is-line', boxes, AROUND));
        if(one){ var pq = L.P(300, lineY(f, 300) + 24); o.push(pill(W, H, pq[0], pq[1], 'Old customs posts', fs, 'is-old', boxes, AROUND)); }
      }
      gTop.innerHTML = o.join('');
      var pre = y + ':', parts = [];
      if(y < f.settled && y < f.drawn) parts = [{ t: 'No farms yet', role: 'town' }, { t: 'no border yet', role: 'line' }];
      else {
        parts.push(y >= f.settled ? { t: (f.extra === 'superimposed' ? 'Ardic farms ' : 'Farms ') + f.settled, role: 'town' } : { t: 'No farms yet', role: 'town' });
        parts.push(y >= f.drawn ? { t: (one ? 'Joined ' + f.joined : (f.extra === 'superimposed' ? 'Corvia\u2019s line ' : 'Border ') + f.drawn), role: one ? 'join' : 'line' } : { t: 'no border yet', role: 'line' });
        if(ty) parts.push({ t: HNAME[ty] + ' \u00b7 ' + B.FORMS[f.form].name, role: 'type' });
      }
      cause.set(parts, pre);
      if(ty && y === 2000){ st.seen = st.seen || {}; st.seen[st.hist] = 1; }
      takeShow(st.seen && Object.keys(st.seen).length >= 3 && y === 2000 ? 'Antecedent and subsequent say when a line was drawn; consequent, superimposed and relict say more about it; by form it is geometric, physical or cultural.' : null);
      live.textContent = y + '. ' + parts.map(function(p){ return p.t; }).join(', ') + '.';
      svg.setAttribute('aria-label', 'An invented borderland in ' + y + ': ' + live.textContent);
    }
    // a tap on a card or a form runs the years from 1700 to 2000 (reduced motion: straight to 2000)
    function runYears(){
      stopAnim(); st.year = 1700; paintTypes(true, false);
      if(K.reduced()){ xfade(); st.year = 2000; paintTypes(true, false); return; }
      var t0 = 0, D = 2400; busyUntil = performance.now() + D + 800;
      function fr(ts){ if(!t0) t0 = ts; var t = clamp((ts - t0) / D, 0, 1), y = Math.round(1700 + 300 * t); if(y !== st.year){ st.year = y; paintTypes(false, true); } if(t < 1) raf = requestAnimationFrame(fr); else { raf = 0; later(700, function(){ if(st.tab === 'types') paintTypes(true, false); }); } }
      raf = requestAnimationFrame(fr);
    }

    /* ---------------------------------------------------- State shapes */
    var OUT = {}; SHAPES.forEach(function(k){ OUT[k] = B.outline(M.rng(SHAPE_SEED[k]), k); });
    function drawShapes(grow){
      var g = G, f = g.f, c = g.cards, out = ['<rect class="blx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      btnEl.innerHTML = '';
      SHAPES.forEach(function(k, i){
        var x = c.col ? c.x : c.x + c.w * (i % 3), y = c.col ? c.y + c.h * i : c.y + c.h * Math.floor(i / 3), w = c.col ? c.w : c.w - 6, h = c.h - 6, on = k === st.shape;
        var S = shapeSvg(OUT[k], { x: x + 8, y: y + 6, w: w - 16, h: h - f.small - 18 }, 'blx-th-' + k, { rings: false });
        out.push('<g class="blx-card' + (on ? ' is-sel' : '') + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="12"/><g class="blx-thumb">' + S.svg + '</g>' + TX(x + w / 2, y + h - 8, B.SHAPES[k].name, 'blx-cardl', 'middle', f.small) + '</g>');
        cardBtn(x, y, w, h, 'shape', k, B.SHAPES[k].name + ' state', on);
      });
      gBg.innerHTML = out.join('');
      var o = OUT[st.shape], S2 = shapeSvg(o, g.map, 'blx-main', { grow: grow && !K.reduced() }), far = farthest(o), fp = S2.P(far.p[0], far.p[1]), gr = '';
      for(var gx = g.map.x; gx <= g.map.x + g.map.w; gx += 60) gr += 'M' + n1(gx) + ' ' + g.map.y + 'V' + (g.map.y + g.map.h);
      for(var gy = g.map.y; gy <= g.map.y + g.map.h; gy += 60) gr += 'M' + g.map.x + ' ' + n1(gy) + 'H' + (g.map.x + g.map.w);
      gMid.innerHTML = '<path class="blx-grat" d="' + gr + '"/><g class="blx-shape' + (grow && !K.reduced() ? ' is-in' : '') + '">' + S2.svg + '<path class="blx-far" d="M' + n1(S2.cap[0]) + ' ' + n1(S2.cap[1]) + 'L' + n1(fp[0]) + ' ' + n1(fp[1]) + '"/><circle class="blx-fard" cx="' + n1(fp[0]) + '" cy="' + n1(fp[1]) + '" r="5"/></g>';
      G.shapeWords = { S: S2, far: far, fp: fp };
      if(grow && !K.reduced()){ gTop.innerHTML = ''; later(900, function(){ if(st.tab === 'shapes') wordsShapes(); }); } else wordsShapes();
    }
    var MEAN = { compact: function(km){ return ['Every edge within ' + nf(km) + ' km', 'easy to reach']; }, elongated: function(km){ return ['Far end ' + nf(km) + ' km away', 'hard to reach']; }, prorupted: function(km){ return ['The arm reaches ' + nf(km) + ' km out', 'hard to defend']; }, perforated: function(){ return ['Country B inside it', 'B crosses it to trade']; }, fragmented: function(){ return ['Islands, no land link', 'ferries and planes']; } };
    function wordsShapes(){
      var g = G, w = g.shapeWords, fs = g.f.pill, boxes = [], o = [], k = st.shape, m = MEAN[k](w.far.km), W = g.W, H = g.H, mp = g.map;
      o.push(pill(W, H, w.S.cap[0], w.S.cap[1] - 22, 'Capital', fs, 'is-cap', boxes, [[0, 0], [0, 44], [-50, 0], [50, 0]]));
      if(k !== 'perforated' && k !== 'fragmented') o.push(pill(W, H, w.fp[0], w.fp[1] - 20, nf(w.far.km) + ' km', fs, 'is-far', boxes, AROUND));
      if(k === 'fragmented'){ o.push(pill(W, H, w.fp[0], w.fp[1] - 20, nf(w.far.km) + ' km by sea', fs, 'is-far', boxes, AROUND)); }
      if(k === 'perforated'){ var ic = OUT.perforated.inner.reduce(function(a, q){ return [a[0] + q[0] / OUT.perforated.inner.length, a[1] + q[1] / OUT.perforated.inner.length]; }, [0, 0]), ip = w.S.P(ic[0], ic[1]); o.push(pill(W, H, ip[0], ip[1], 'Country B', fs, 'is-inner', boxes, AROUND)); }
      o.push(pill(W, H, mp.x + mp.w / 2, mp.y + 14, 'Rings every 300 km from the capital', g.f.small, 'is-ring', boxes, [[0, 0], [0, mp.h - 28]]));
      gTop.innerHTML = o.join('');
      cause.set([{ t: B.SHAPES[k].name, role: 'type' }, { t: m[0], role: 'line' }, { t: m[1], role: k === 'compact' ? 'in' : 'out' }]);
      takeShow(null);
      live.textContent = B.SHAPES[k].name + ': ' + m.join(', ') + '.';
      svg.setAttribute('aria-label', 'An invented ' + B.SHAPES[k].name.toLowerCase() + ' state with rings every 300 km from its capital. ' + live.textContent);
    }

    /* ---------------------------------------------------- Holding together */
    function drawForces(changed){
      var g = G, f = g.f, mp = g.map, k = Math.min(mp.w / 600, (mp.h) / 400), ox = mp.x + (mp.w - 600 * k) / 2, oy = mp.y + (mp.h - 400 * k) / 2;
      var P = function(x, y){ return [ox + x * k, oy + y * k]; }, tf = 'translate(' + n1(ox) + ' ' + n1(oy) + ') scale(' + k.toFixed(5) + ')', SC = BASE.scenery || {};
      var C = {}; BASE.features.forEach(function(ft){ C[ft.id] = ft.c; });
      var cap = P(C.capital[0], C.capital[1]), bg = ['<rect class="blx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      bg.push('<g transform="' + tf + '"><path class="blx-sea" d="' + SC.sea + '"/>' + BASE.features.map(function(ft){ return '<path class="blx-prov' + (ft.id === 'east' && st.on.bessan ? ' is-bessan' : '') + (ft.id === 'northeast' && st.on.claim ? ' is-claim' : '') + (ft.id === 'south' && st.on.jobs ? ' is-poor' : '') + '" data-id="' + ft.id + '" d="' + ft.d + '"/>'; }).join('') + (SC.lake ? '<path class="blx-lake" d="' + SC.lake + '"/>' : '') + (SC.rivers || []).map(function(d){ return '<path class="blx-riv" d="' + d + '"/>'; }).join('') + '</g>');
      // the features, always drawn: railway, stadium, mountains, Bessan villages, factories, the claimed lake land
      var o = [];
      if(st.on.rail) ['north', 'northeast', 'east', 'west', 'central', 'south', 'coast'].forEach(function(id){ var p = P(C[id][0], C[id][1]); o.push('<path class="blx-rail" d="M' + n1(cap[0]) + ' ' + n1(cap[1]) + 'L' + n1(p[0]) + ' ' + n1(p[1]) + '"/>'); });
      var hills = []; for(var i = 0; i < 6; i++){ var q = P(196 + i * 4, 130 + i * 30); hills.push(hill(function(x, y){ return [x, y]; }, q[0], q[1], Math.max(9, 15 * k))); }
      o.push('<g class="blx-range">' + hills.join('') + '</g>');
      var stad = P(C.capital[0] + 30, C.capital[1] + 26); o.push('<g class="blx-stad"><ellipse cx="' + n1(stad[0]) + '" cy="' + n1(stad[1]) + '" rx="' + n1(14 * Math.max(1, k)) + '" ry="' + n1(9 * Math.max(1, k)) + '"/><ellipse class="pitch" cx="' + n1(stad[0]) + '" cy="' + n1(stad[1]) + '" rx="' + n1(8 * Math.max(1, k)) + '" ry="' + n1(4.5 * Math.max(1, k)) + '"/></g>');
      var fac = P(C.capital[0] - 34, C.capital[1] + 18); o.push('<g class="blx-fac"><path d="M' + n1(fac[0] - 12) + ' ' + n1(fac[1] + 8) + 'V' + n1(fac[1] - 2) + 'L' + n1(fac[0] - 4) + ' ' + n1(fac[1] + 3) + 'V' + n1(fac[1] - 2) + 'L' + n1(fac[0] + 4) + ' ' + n1(fac[1] + 3) + 'V' + n1(fac[1] - 12) + 'H' + n1(fac[0] + 9) + 'V' + n1(fac[1] + 8) + 'Z"/></g>');
      var ep = P(C.east[0] + 10, C.east[1] - 10); for(var j = 0; j < 3; j++) o.push(house(ep[0] - 12 + j * 12, ep[1] + (j % 2) * 6, 6, 'blx-house is-p1'));
      var flg = P(C.northeast[0] + 6, C.northeast[1] - 22); o.push('<g class="blx-flag"><path d="M' + n1(flg[0]) + ' ' + n1(flg[1] + 14) + 'V' + n1(flg[1] - 12) + '"/><rect x="' + n1(flg[0]) + '" y="' + n1(flg[1] - 12) + '" width="16" height="10"/></g>');
      var bars = P(C.south[0] - 6, C.south[1] - 8); o.push('<g class="blx-bars">' + [16, 11, 7].map(function(h, n){ return '<rect x="' + n1(bars[0] - 10 + n * 8) + '" y="' + n1(bars[1] + 8 - h) + '" width="6" height="' + h + '"/>'; }).join('') + '</g>');
      o.push('<path class="blx-cap" d="' + star(cap[0], cap[1], 8) + '"/>');
      // arrows: in toward the capital (pull together), out (pull apart); a feature just switched on draws them in
      var ar = [];
      FEATS.forEach(function(ft){ if(!st.on[ft.id]) return; var cls = 'blx-ar ' + (ft.force === 'in' ? 'is-in' : 'is-out') + (changed === ft.id && !K.reduced() ? ' is-new' : '');
        if(ft.id === 'rail' || ft.id === 'team') (ft.id === 'rail' ? ['west', 'coast'] : ['north', 'south']).forEach(function(id, n){ var p = P(C[id][0], C[id][1]), d = Math.hypot(cap[0] - p[0], cap[1] - p[1]), u = [(cap[0] - p[0]) / d, (cap[1] - p[1]) / d], off = (ft.id === 'team' ? 10 : -10); ar.push(arrow(p[0] + u[0] * d * 0.25 - u[1] * off, p[1] + u[1] * d * 0.25 + u[0] * off, p[0] + u[0] * d * 0.62 - u[1] * off, p[1] + u[1] * d * 0.62 + u[0] * off, 3.5, cls)); });
        else { var from = { hills: C.west, bessan: C.east, jobs: C.south, claim: C.northeast }[ft.id], dir = { hills: [-1, 0.1], bessan: [1, 0], jobs: [0, 1], claim: [0.3, -1] }[ft.id], p0 = P(from[0], from[1]), L = 70 * Math.max(0.8, k); ar.push(arrow(p0[0] - dir[0] * 10, p0[1] - dir[1] * 10, p0[0] + dir[0] * L, p0[1] + dir[1] * L, 4.5, cls)); } });
      gBg.innerHTML = bg.join('');
      gMid.innerHTML = o.join('') + ar.join('');
      // tap targets on each feature
      btnEl.innerHTML = ''; var at = { rail: P(C.central[0] + 20, C.central[1] + 10), team: stad, hills: P(206, 210), bessan: ep, jobs: bars, claim: P(C.northeast[0] + 12, C.northeast[1] - 24) };
      G.featAt = at; G.P = P; G.C = C; G.cap = cap;
      FEATS.forEach(function(ft){ var p = at[ft.id]; cardBtn(p[0] - 22, p[1] - 22, 44, 44, 'feat', ft.id, ft.name + ': ' + (ft.force === 'in' ? 'pulls Country A together' : 'pulls Country A apart'), !!st.on[ft.id]).classList.add('is-spot'); });
      if(g.chips){ var ch = g.chips, cx = []; FEATS.forEach(function(ft, n){ var x = ch.x + (n % 2) * ch.w, y = ch.y + Math.floor(n / 2) * (ch.h + 4), on = !!st.on[ft.id];
        cx.push('<g class="blx-card' + (on ? ' is-sel is-' + ft.force : '') + '"><rect x="' + n1(x + 2) + '" y="' + n1(y) + '" width="' + n1(ch.w - 4) + '" height="' + ch.h + '" rx="10"/>' + TX(x + ch.w / 2, y + ch.h / 2 + f.small * 0.36, ft.name, 'blx-cardl', 'middle', f.small) + '</g>');
        cardBtn(x + 2, y, ch.w - 4, ch.h, 'feat', ft.id, ft.name + ': ' + (ft.force === 'in' ? 'pulls Country A together' : 'pulls Country A apart'), on).setAttribute('data-chip', '1'); }); gBg.innerHTML += cx.join(''); }
      if(changed && !K.reduced()){ gTop.innerHTML = ''; later(560, function(){ if(st.tab === 'forces') wordsForces(changed); }); } else wordsForces(changed);
    }
    function wordsForces(last){
      var g = G, fs = g.f.pill, boxes = [], o = [], W = g.W, H = g.H, at = g.featAt, nIn = 0, nOut = 0;
      FEATS.forEach(function(ft){ if(st.on[ft.id]){ if(ft.force === 'in') nIn++; else nOut++; } });
      o.push(pill(W, H, W / 2, 16, 'Pulling together: ' + nIn + ' \u00b7 Pulling apart: ' + nOut, g.f.small, 'is-tug', boxes, [[0, 0]]));
      var cp = g.cap; o.push(pill(W, H, cp[0], cp[1] - 22, 'Capital', fs, 'is-cap', boxes, [[0, 0], [0, 40], [-46, 0], [46, 0]]));
      var nb = g.P(g.C.northeast[0] + 30, 8); o.push(pill(W, H, nb[0], Math.max(nb[1], 44), 'Country B', fs, 'is-name', boxes, [[0, 0], [60, 0], [-60, 0]]));
      // on a phone the names are the chips under the map; the map names only what is switched on
      FEATS.forEach(function(ft){ if(g.chips && !st.on[ft.id]) return; var p = at[ft.id]; o.push(pill(W, H, p[0], p[1] + 30, g.chips ? (ft.force === 'in' ? 'Together' : 'Apart') : ft.name, fs, 'is-feat' + (st.on[ft.id] ? (ft.force === 'in' ? ' is-in' : ' is-out') : ''), boxes, [[0, 0], [0, -60], [50, 0], [-50, 0], [0, 22], [60, -30], [-60, -30], [0, 44]])); });
      gTop.innerHTML = o.join('');
      var ft = FEATS.filter(function(x){ return x.id === last && st.on[x.id]; })[0] || FEATS.filter(function(x){ return st.on[x.id]; }).slice(-1)[0];
      if(ft) cause.set([{ t: ft.name, role: 'type' }, { t: ft.say, role: 'line' }, { t: (ft.force === 'in' ? 'Centripetal: ' : 'Centrifugal: ') + ft.role, role: ft.force === 'in' ? 'in' : 'out' }]);
      else cause.set([{ t: 'Tap a feature of Country A', role: 'type' }, { t: 'see which way it pulls', role: 'line' }]);
      takeShow(st.take ? 'Centripetal forces pull a state together; centrifugal forces pull it apart and can push power out to regions (devolution).' : null);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Country A (invented) with ' + nIn + ' forces pulling it together and ' + nOut + ' pulling it apart. ' + live.textContent);
    }

    /* ---------------------------------------------------- Sea zones */
    var SEA_SH = 60, SEA_SL = 110; // the side view's continental shelf ends at 60 nm, its slope at 110 nm (not to depth scale)
    var RIGHT = { ts: 'Its laws apply; ships pass peacefully', cz: 'Customs and immigration checks', eez: 'Its fish, oil and gas; ships pass', hs: 'Open to every country' };
    var ZN = { ts: 'Territorial sea', cz: 'Contiguous zone', eez: 'EEZ', hs: 'High seas' };
    // the zone at a distance, from Country A's coast and, with Country B across the sea, from Country B's too
    function seaWords(nm){
      var z = zoneOf(nm);
      if(!st.narrow) return { zone: ZN[z], right: RIGHT[z], cls: z };
      var zb = zoneOf(maxNm() - nm);
      if(zb === 'ts' || zb === 'cz') return { zone: 'Country B\u2019s ' + ZN[zb].toLowerCase(), right: zb === 'ts' ? 'Country B\u2019s laws apply' : 'Country B\u2019s customs checks', cls: 'b' };
      if(z === 'eez' && zb === 'eez') return { zone: 'EEZs overlap', right: 'both claim it until they agree', cls: 'ovl' };
      if(z === 'hs') return { zone: 'Country B\u2019s EEZ', right: 'Country B\u2019s fish, oil and gas', cls: 'b' };
      return { zone: ZN[z], right: RIGHT[z], cls: z };
    }
    function drawSea(){
      var g = G, f = g.f, s = g.strip, I = g.inset, X = g.sect, mx = maxNm(), out = ['<rect class="blx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      var x = function(nm){ return s.x + s.w * nm / mx; }, xi = function(nm){ return I.x + I.w * nm / 30; };
      // the strip from above, to scale: the coast at the left edge
      out.push('<rect class="blx-z is-eez" x="' + n1(x(12)) + '" y="' + s.y + '" width="' + n1(x(200) - x(12)) + '" height="' + s.h + '"/>');
      out.push('<rect class="blx-z is-ts" x="' + n1(s.x) + '" y="' + s.y + '" width="' + n1(x(12) - s.x) + '" height="' + s.h + '"/>');
      out.push('<rect class="blx-z is-cz" x="' + n1(x(12)) + '" y="' + s.y + '" width="' + n1(x(24) - x(12)) + '" height="' + s.h + '"/>');
      out.push('<rect class="blx-z ' + (st.narrow ? 'is-eez' : 'is-hs') + '" x="' + n1(x(200)) + '" y="' + s.y + '" width="' + n1(s.x + s.w - x(200)) + '" height="' + s.h + '"/>');
      if(st.narrow) out.push('<rect class="blx-z is-cz" x="' + n1(x(mx - 24)) + '" y="' + s.y + '" width="' + n1(x(mx - 12) - x(mx - 24)) + '" height="' + s.h + '"/><rect class="blx-z is-ts" x="' + n1(x(mx - 12)) + '" y="' + s.y + '" width="' + n1(s.x + s.w - x(mx - 12)) + '" height="' + s.h + '"/>');
      if(st.narrow){ out.push('<rect class="blx-z is-ovl" x="' + n1(x(mx - 200)) + '" y="' + s.y + '" width="' + n1(x(200) - x(mx - 200)) + '" height="' + s.h + '"/>', '<path class="blx-half" d="M' + n1(x(mx / 2)) + ' ' + (s.y - 6) + 'V' + (s.y + s.h + 6) + '"/>'); }
      out.push('<rect class="blx-zedge" x="' + n1(s.x) + '" y="' + s.y + '" width="' + n1(s.w) + '" height="' + s.h + '" rx="3"/>');
      out.push('<rect class="blx-coastland" x="-4" y="' + (s.y - 26) + '" width="' + n1(s.x + 4) + '" height="' + n1(g.sect.y + g.sect.h - s.y + 26) + '"/>');
      [12, 24].forEach(function(n){ out.push('<path class="blx-tick" d="M' + n1(x(n)) + ' ' + (s.y + s.h - 10) + 'V' + (s.y + s.h) + '"/>'); });
      out.push('<path class="blx-coast" d="M' + n1(s.x) + ' ' + (s.y - 10) + 'V' + (s.y + s.h + 10) + '"/>');
      if(st.narrow) out.push('<path class="blx-coast" d="M' + n1(s.x + s.w) + ' ' + (s.y - 10) + 'V' + (s.y + s.h + 10) + '"/>');
      // the zoom: the first 30 nm of the strip, enlarged into the inset
      out.push('<path class="blx-zoom" d="M' + n1(s.x) + ' ' + (s.y + s.h) + 'L' + n1(I.x) + ' ' + I.y + 'M' + n1(x(30)) + ' ' + (s.y + s.h) + 'L' + n1(I.x + I.w) + ' ' + I.y + '"/>');
      out.push('<rect class="blx-zbox" x="' + n1(s.x) + '" y="' + (s.y - 3) + '" width="' + n1(x(30) - s.x) + '" height="' + (s.h + 6) + '"/>');
      out.push('<rect class="blx-z is-ts" x="' + n1(I.x) + '" y="' + I.y + '" width="' + n1(xi(12) - I.x) + '" height="' + I.h + '"/><rect class="blx-z is-cz" x="' + n1(xi(12)) + '" y="' + I.y + '" width="' + n1(xi(24) - xi(12)) + '" height="' + I.h + '"/><rect class="blx-z is-eez" x="' + n1(xi(24)) + '" y="' + I.y + '" width="' + n1(I.x + I.w - xi(24)) + '" height="' + I.h + '"/>');
      out.push('<rect class="blx-zedge" x="' + n1(I.x) + '" y="' + I.y + '" width="' + n1(I.w) + '" height="' + I.h + '" rx="3"/>');
      // the cross-section: same scale across, the seabed and the shelf, an oil rig and fishing boats
      // the seabed: a nearly flat continental shelf out to about 60 nm, the slope dropping to the deep floor by 110 nm
      var sy = X.y + 16, SH = SEA_SH, SL = SEA_SL, dep = function(nm){ if(nm <= SH) return 0.06 * nm / SH; if(nm <= SL){ var u = (nm - SH) / (SL - SH); return 0.06 + 0.7 * u * u * (3 - 2 * u); } return 0.76 + 0.04 * Math.min(1, (nm - SL) / 150); }, bed = function(nm){ return sy + 14 + dep(nm) * (X.h - 30); };
      var bp = []; for(var nm = 0; nm <= mx; nm += 2) bp.push(n1(x(nm)) + ' ' + n1(Math.min(X.y + X.h, bed(nm))));
      out.push('<path class="blx-water" d="M' + n1(s.x) + ' ' + sy + 'H' + n1(s.x + s.w) + 'V' + n1(X.y + X.h) + 'H' + n1(s.x) + 'Z"/><path class="blx-bed" d="M' + n1(s.x) + ' ' + n1(X.y + X.h) + 'L' + bp.join('L') + 'L' + n1(s.x + s.w) + ' ' + n1(X.y + X.h) + 'Z"/>');
      if(FA){ var dk = X.y + X.h - sy, wd = s.x + s.w, id0 = 'blx-seac';
        out.push('<clipPath id="' + id0 + '"><rect x="' + n1(s.x) + '" y="' + n1(sy - 5) + '" width="' + n1(s.w) + '" height="' + n1(dk + 6) + '"/></clipPath><g clip-path="url(#' + id0 + ')">' + FA.wave(s.x, wd, sy + 1, 2.4, 40, sy + 8, 'fill="#fff" opacity=".45"', { d: 4 }) + [90, 130, 175, 220].map(function(q, i){ return '<path class="fx-breathe" style="--fx-l:-' + i * 1.7 + 's" fill="#fff" opacity=".12" d="M' + n1(x(q)) + ' ' + n1(sy) + 'l-26 ' + n1(dk) + 'h26l22 ' + n1(-dk) + 'Z"/>'; }).join('') + '</g>');
        [18, 46, 66].forEach(function(q, i){ out.push(FA.weed(x(q), bed(q) + 2, Math.min(12, bed(q) - sy - 2), i)); });
        [[100, 0.45, 'silver'], [122, 0.62, 'blue'], [158, 0.4, 'silver'], [190, 0.66, 'silver'], [232, 0.5, 'orange']].forEach(function(q, i){ if(q[0] < mx) out.push('<g transform="translate(' + n1(x(q[0])) + ' ' + n1(sy + dk * q[1]) + ')"><g class="fx-swim" style="--fx-l:-' + (i * 1.3).toFixed(1) + 's">' + FA.fish(q[2], g.phone ? 12 : 18) + '</g></g>'); }); }
      var rig = x(40); out.push('<g class="blx-rig"><path d="M' + n1(rig - 8) + ' ' + n1(bed(40)) + 'L' + n1(rig - 4) + ' ' + n1(sy - 6) + 'M' + n1(rig + 8) + ' ' + n1(bed(40)) + 'L' + n1(rig + 4) + ' ' + n1(sy - 6) + '"/><rect x="' + n1(rig - 10) + '" y="' + n1(sy - 12) + '" width="20" height="6"/></g><path fill="none" stroke="#5B6672" stroke-width="1.4" d="M' + n1(rig - 4) + ' ' + n1(sy - 12) + 'l3.4 -15l3.4 15M' + n1(rig - 2.8) + ' ' + n1(sy - 17) + 'h4.6M' + n1(rig + 5) + ' ' + n1(sy - 12) + 'v-7"/><path class="fx-shake" fill="#F39A2B" d="M' + n1(rig + 5) + ' ' + n1(sy - 25) + 'q4 4 0 7q-4 -3 0 -7Z"/>');
      [55, 80].forEach(function(n){ var bx = x(n); out.push('<path stroke="#5B4632" fill="none" stroke-width="1.2" d="M' + n1(bx) + ' ' + n1(sy - 4) + 'v-10l6 9"/><path class="blx-boat" d="M' + n1(bx - 8) + ' ' + n1(sy - 4) + 'H' + n1(bx + 8) + 'L' + n1(bx + 5) + ' ' + n1(sy + 2) + 'H' + n1(bx - 5) + 'Z"/>'); });
      out.push('<path class="blx-surf" d="M' + n1(s.x) + ' ' + sy + 'H' + n1(s.x + s.w) + '"/>');
      gBg.innerHTML = out.join('');
      btnEl.innerHTML = '';
      var tg = g.togs, kk = layer.scale(), tb = cardBtn(tg.x, tg.y, tg.w, tg.h, 'narrow', 'narrow', 'Country B across the sea, 320 nautical miles away', st.narrow); tb.classList.add('blx-tog'); tb.textContent = 'Country B across the sea';
      paintSea(false);
    }
    function paintSea(moving){
      var g = G, f = g.f, s = g.strip, I = g.inset, X = g.sect, mx = maxNm(), nm = clamp(st.nm, 1, mx), z = zoneOf(nm), fs = f.pill, W = g.W, H = g.H;
      var x = function(n){ return s.x + s.w * n / mx; }, xi = function(n){ return I.x + I.w * n / 30; }, o = [], boxes = [];
      var sx = x(nm), sy = X.y + 16;
      // the ship in the cross-section, the ship in the inset while it is within 30 nm, and its position line
      // it skips the enlargement (and the 12 and 24 nm marks under it), so it never crosses a zone the ship is not in
      o.push('<path class="blx-pos" d="M' + n1(sx) + ' ' + (s.y + s.h) + 'V' + n1(I.y - 4) + 'M' + n1(sx) + ' ' + n1(I.y + I.h + 22) + 'V' + n1(sy - 8) + '"/>');
      o.push('<path class="blx-ship" d="M' + n1(sx - 17) + ' ' + n1(sy - 6) + 'H' + n1(sx + 19) + 'L' + n1(sx + 13) + ' ' + n1(sy + 3) + 'H' + n1(sx - 14) + 'Z"/><rect fill="#fff" stroke="#3A4754" stroke-width=".8" x="' + n1(sx - 13) + '" y="' + n1(sy - 15) + '" width="9" height="9"/><path fill="#3A4754" d="M' + n1(sx - 11.5) + ' ' + n1(sy - 13) + 'h6v2.4h-6z"/>' + ['#C8553D', '#E9B44C', '#2F6690', '#588157'].map(function(c, i){ return '<rect x="' + n1(sx - 2 + i * 4.4) + '" y="' + n1(sy - 10 - (i % 2) * 3) + '" width="4" height="' + (4 + (i % 2) * 3) + '" fill="' + c + '"/>'; }).join(''));
      if(nm <= 30){ var ix = xi(nm); o.push('<path class="blx-ship" d="M' + n1(ix - 11) + ' ' + n1(I.y + I.h / 2 - 3) + 'H' + n1(ix + 11) + 'L' + n1(ix + 7) + ' ' + n1(I.y + I.h / 2 + 5) + 'H' + n1(ix - 7) + 'Z"/>'); }
      gMid.innerHTML = o.join('');
      shipH.value(nm); shipH.place();
      // words: zone names and limits; the inset names the two narrow zones
      var w = [], ty = s.y - 8, by = s.y + s.h + 16;
      w.push('<text class="blx-lim" transform="translate(' + n1(s.x / 2 + 4) + ' ' + n1(s.y + s.h + 6) + ') rotate(-90)" text-anchor="middle" style="font-size:' + f.small + 'px">Country A</text>');
      if(!st.narrow) w.push(TX(x(200), by, '200 nm', 'blx-lim', 'middle', f.small));
      var eezL = (x(24) + x(st.narrow ? mx - 200 : 200)) / 2, hsL = (x(200) + s.x + s.w) / 2;
      w.push(TX(eezL, s.y + s.h / 2 + 4, g.phone ? 'EEZ' : 'Exclusive economic zone', 'blx-zl', 'middle', f.lab));
      if(!st.narrow) w.push(TX(hsL, s.y + s.h / 2 + 4, 'High seas', 'blx-zl', 'middle', f.lab));
      else { w.push(TX(x(mx / 2), by, 'Halfway line', 'blx-lim', 'middle', f.small), TX(s.x + s.w, by, 'Country B', 'blx-lim', 'end', f.small)); w.push(TX(x(140), s.y + s.h / 2 + 4, 'Both claim', 'blx-zl', 'middle', f.small)); if(!g.phone) w.push(TX(x(260), s.y + s.h / 2 + 4, 'Country B\u2019s EEZ', 'blx-zl', 'middle', f.lab)); }
      w.push(TX(I.x + I.w, I.y - 10, 'First 30 nm, enlarged ' + Math.round((I.w / 30) / (s.w / mx)) + '\u00d7', 'blx-lim', 'end', f.small));
      w.push(TX((xi(0) + xi(12)) / 2, I.y + I.h / 2 + 4 - (nm <= 12 ? 18 : 0), g.phone ? 'Territorial' : 'Territorial sea', 'blx-zl is-dk', 'middle', f.lab));
      w.push(TX((xi(12) + xi(24)) / 2, I.y + I.h / 2 + 4 - (nm > 12 && nm <= 24 ? 18 : 0), g.phone ? 'Contiguous' : 'Contiguous zone', 'blx-zl is-dk', 'middle', f.lab));
      w.push(TX(xi(12), I.y + I.h + 16, '12 nm', 'blx-lim', 'middle', f.small), TX(xi(24), I.y + I.h + 16, '24 nm', 'blx-lim', 'middle', f.small));
      w.push(TX(X.x, X.y + X.h + 18, 'Side view: the seabed, not to depth scale', 'blx-lim', null, f.small));
      var rx = x(40); if(Math.abs(rx - sx) > 140) w.push(TX(rx + 14, sy + 24, 'Oil rig', 'blx-lim', null, f.small));
      var shX = x(SEA_SH * 0.5), slX = x((SEA_SH + SEA_SL) / 2) + 10, sb = X.y + 16 + 14 + 0.06 * (X.h - 30);
      if(Math.abs(shX - sx) > 70) w.push(TX(Math.max(shX, X.x + 4), sb + 30, g.phone ? 'Shelf' : 'Continental shelf', 'blx-lim is-bed', 'middle', f.small));
      if(Math.abs(slX - sx) > 50) w.push(TX(slX, X.y + 16 + 14 + 0.5 * (X.h - 30) + 4, 'Slope', 'blx-lim is-bed', null, f.small));
      var Z = seaWords(nm);
      if(!moving){ var tag = pill(W, H, clamp(sx, s.x + 90, s.x + s.w - 90), sy - 30, Z.right, fs, 'is-' + Z.cls, boxes, [[0, 0], [0, 18], [0, 36]]); w.push(tag); }
      gTop.innerHTML = w.join('');
      cause.set([{ t: nm + ' nm out', role: 'type' }, { t: Z.zone, role: Z.cls === 'hs' || Z.cls === 'b' ? 'out' : 'line' }, { t: Z.right, role: Z.cls === 'hs' || Z.cls === 'b' ? 'out' : 'in' }]);
      if(nm > 200 && !moving) st.farSea = true;
      takeShow(st.farSea && !moving && !st.narrow ? 'A coastal state\u2019s power shrinks with distance: its laws to 12 nautical miles, checks to 24, the resources to 200, then open sea.' : null);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'The sea out from Country A\u2019s coast, drawn to scale, with a ship ' + nm + ' nautical miles out. ' + live.textContent);
    }

    /* ---------------------------------------------------- layout */
    function layoutNow(force){
      if(!BASE) return;
      var W = Math.round(sceneBox.clientWidth); if(W < 200) return;
      if(!force && W === lastW && G && G.tab === st.tab && Math.abs(availH(W <= 640) - lastH) < 8) return;
      stopAnim();
      G = geo(W); G.tab = st.tab; lastW = W; lastH = availH(W <= 640);
      sceneBox.style.height = G.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
      gBg.innerHTML = gMid.innerHTML = gTop.innerHTML = '';
      yearH.hide(st.tab !== 'types'); shipH.hide(st.tab !== 'sea');
      if(st.tab === 'types') drawTypes(); else if(st.tab === 'shapes') drawShapes(false); else if(st.tab === 'forces') drawForces(null); else drawSea();
      cue.place(); refHtml();
    }
    function refHtml(){
      var R = B.REAL.map(function(x){ return '<li><b>' + esc(x.name) + '</b>: ' + esc(x.text) + '</li>'; }).join('');
      var D = B.DREAL.map(function(x){ return '<li><b>' + esc(B.DISPUTES[x.type].name) + '</b>: ' + esc(x.text) + '</li>'; }).join('');
      ref.innerHTML = '<h3 class="ls-title-l">Help and reference</h3><p><button type="button" class="tk2-how blx-how">Show me how</button></p>' +
        '<h4>How to use it</h4><p><b>Boundary types</b>: drag the years along the time bar, or tap a history card (the years then run by themselves). Tap a form to redraw the line as a river or a straight line. <b>State shapes</b>: tap a shape. <b>Holding together</b>: tap the features on Country A. <b>Sea zones</b>: drag the ship; <b>Country B across the sea</b> adds a second coast 320 nautical miles away.</p>' +
        '<h4>Boundary types by origin</h4><ul>' + Object.keys(B.BTYPES).map(function(k){ return '<li><b>' + B.BTYPES[k].name + '</b>: ' + esc(B.BTYPES[k].def.replace(/^An? \w+ boundary /, '')) + '</li>'; }).join('') + '</ul><p>Antecedent and subsequent say WHEN a line was drawn; a line can also be consequent, superimposed or relict.</p>' +
        '<h4>Boundary types by form</h4><ul>' + Object.keys(B.FORMS).map(function(k){ return '<li><b>' + B.FORMS[k].name + '</b>: ' + esc(B.FORMS[k].def.replace(/^An? \w+ boundary /, '')) + '</li>'; }).join('') + '</ul>' +
        '<h4>Real boundaries (often classed as)</h4><ul>' + R + '</ul>' +
        '<h4>State shapes</h4><ul>' + B.SHAPE_IDS.map(function(k){ var S = B.SHAPES[k]; return '<li><b>' + S.name + '</b>: ' + esc(S.def) + ' Often given: ' + esc(S.ex.map(function(e){ return S.note && S.note[e] ? e + ' (' + S.note[e] + ')' : e; }).join(', ')) + '.</li>'; }).join('') + '</ul><p>The rings are straight-line distance from the capital (one ring every 300 km); the states are invented. State shapes are an older classification that many classes still use.</p>' +
        '<h4>Holding together</h4><p><b>Centripetal</b> forces unite a state: transport and communication, shared symbols and events, fairer sharing of money and services, a shared national identity. <b>Centrifugal</b> forces divide it: physical barriers, ethnic separatism, terrorism, economic and social gaps, irredentism (a neighbor claiming land because its people share the neighbor\u2019s culture); the course also lists ethnic cleansing (forcing a group out of an area so another group controls it). Centrifugal forces can lead to <b>devolution</b> (power moving from the central government to regions) and, at worst, to a failed state. <b>Sovereignty</b> is a state\u2019s power over its own territory, as other states recognize it. In a <b>unitary</b> state the national government holds most power; in a <b>federal</b> state it shares power with regional governments. <b>Supranationalism</b> is states joining a body above them, such as a union of states, and giving it some of their powers (over trade or a shared currency, for example) while keeping others.</p>' +
        '<h4>Boundary disputes</h4><ul>' + B.DIDS.map(function(k){ return '<li>' + esc(B.DISPUTES[k].def) + '</li>'; }).join('') + '</ul><p>Real disputes are stated by who claims what, with a date, and no verdict:</p><ul>' + D + '</ul>' +
        '<h4>Sea zones (UNCLOS, 1982)</h4><ul>' + B.ZONES.map(function(z){ return '<li><b>' + z.name + '</b>' + (isFinite(z.to) ? ' (to ' + z.to + ' nautical miles)' : ' (beyond 200 nautical miles)') + ': ' + esc(z.rights) + '</li>'; }).join('') + '</ul><p>One nautical mile is about 1.85 km. The strip is drawn to scale; the first 30 nautical miles are enlarged under it. A state may claim its continental shelf beyond 200 nautical miles, up to 350 in some cases. Where two coasts are less than 400 nautical miles apart, their EEZs overlap and the states must agree on a line, often halfway between.</p>' +
        '<h4>What moved</h4><p>The old Real cases scene is here in "?". Practice (boundary histories, outlines, disputes, forces, governance and the sea) is in Test yourself.</p>' +
        '<h4>How it is made</h4>' + (data.howItWorks || '');
      var how = ref.querySelector('.blx-how'); if(how) how.addEventListener('click', function(){ startTour(true); });
    }

    /* ---------------------------------------------------- tour */
    function startTour(force){
      if(tour) tour.stop();
      var steps = st.tab === 'types' ? [
        { id: 'year', text: 'Drag the years: farms appear, then the border is drawn at its year.', target: function(){ return yearH.knob || yearH.el; } },
        { id: 'card', text: 'Tap another history: the years run again and the border is drawn its way.', target: function(){ return btnEl.children[0] || btnEl; } },
        { id: 'read', text: 'The line under the map names the type once the map shows it.', target: function(){ return cause.el; } }
      ] : st.tab === 'shapes' ? [
        { id: 'card', text: 'Tap a shape: rings spread from the capital every 300 km.', target: function(){ return btnEl.children[1] || btnEl; } },
        { id: 'look', text: 'Count the rings to the farthest edge: more rings, harder to reach.', target: function(){ return sceneBox; } },
        { id: 'read', text: 'The line under the map says what the shape means for the state.', target: function(){ return cause.el; } }
      ] : st.tab === 'forces' ? [
        { id: 'feat', text: 'Tap a feature of Country A: arrows show which way it pulls.', target: function(){ return btnEl.children[0] || btnEl; } },
        { id: 'look', text: 'Green arrows point in to the capital (together); orange ones point out (apart).', target: function(){ return sceneBox; } },
        { id: 'read', text: 'The line under the map names the force.', target: function(){ return cause.el; } }
      ] : [
        { id: 'ship', text: 'Drag the ship out to sea, along the strip.', target: function(){ return shipH.knob || shipH.el; } },
        { id: 'look', text: 'The first 30 nautical miles are enlarged under the strip, so the two narrow zones show.', target: function(){ return sceneBox; } },
        { id: 'narrow', text: 'Add Country B across the sea: the two EEZs overlap.', target: function(){ return btnEl.querySelector('.blx-tog') || btnEl; } }
      ];
      tour = K.tour({ key: 'aphug-bl-' + st.tab, label: 'Show me how', steps: steps });
      tour.start(force);
    }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- start */
    fetch(B0 + 'figures/base/country-a.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(b){
      BASE = b; ready = true; layoutNow(true); if(onScreen) cue.show();
    }).catch(function(e){ try{ console.error(e); }catch(x){} sceneBox.insertAdjacentHTML('beforeend', '<p class="blx-load">The map could not load. Check your connection and reload the page.</p>'); });
    var ro = new ResizeObserver(function(){ if(onScreen) layoutNow(false); }); ro.observe(sceneBox);
    window.addEventListener('resize', function(){ if(onScreen) layoutNow(false); });
    refHtml();

    window.__blx = {
      S: function(){ return JSON.parse(JSON.stringify(st)); }, G: function(){ return ready && G; }, busy: function(){ return !!raf || performance.now() < busyUntil; },
      set: function(o){ stopAnim(); var tab = o.tab && o.tab !== st.tab; Object.keys(o).forEach(function(k){ st[k] = o[k]; }); if(tab){ tabs.value(st.tab); head.purpose(PURPOSE[st.tab]); } var had = tab && cue.active(); if(had) hideCue(false); layoutNow(true); if(had) cue.show(); },
      facts: facts, typeNow: function(){ return typeNow(facts(), st.year); }, founded: founded, TOWNS: TOWNS, far: function(){ return G && G.shapeWords ? G.shapeWords.far.km : null; }, zone: function(){ return zoneOf(st.nm); }
    };

    return {
      stage: stage, ref: ref,
      shown: function(m){ onScreen = m === 'explore'; if(!onScreen){ stopAnim(); if(tour) tour.stop(); if(G && st.tab === 'types') paintTypes(true, false); } else { layoutNow(true); if(ready) cue.show(); } },
      ready: function(){ layoutNow(true); }
    };
  }

  /* ======================================================= TEST YOURSELF */
  var TITLES = { boundary: 'Boundary types', shape: 'State shapes', dispute: 'Boundary disputes', forces: 'Forces and devolution', governance: 'Sovereignty and governance', sea: 'Zones of the sea' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'borders-lab', noun: 'problem',
      generate: function(r, ctx, type){ return B.generate(r, ctx, type); },
      types: Object.keys(TITLES).map(function(k){ return { value: k, label: TITLES[k] }; }),
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p){ figure(el, p); }
    });
  }
  function figure(el, p){
    var g = p.figure; if(!g || g.kind === 'forces'){ el.innerHTML = ''; return; }
    var W = (window.innerWidth || 1280) <= 640 ? 360 : 600, H, inner = '', label;
    if(g.kind === 'boundary'){
      var f = g.facts; H = W < 400 ? 250 : 380;
      var L = landAt(f, 2000, { x: 8, y: 8, w: W - 16, h: H - 70 }), o = [L.svg], fs = 12, boxes = [];
      // a time bar of the story under the map: when the farms came, when the line was drawn, when it stopped
      var tx = 50, tx1 = W - 50, ty = H - 22, X = function(y){ return tx + (tx1 - tx) * (clamp(y, 1700, 2000) - 1700) / 300; };
      o.push('<line class="blx-axis" x1="' + tx + '" y1="' + ty + '" x2="' + tx1 + '" y2="' + ty + '"/>' + TX(tx - 8, ty + 4, '1700', 'blx-yr', 'end', fs) + TX(tx1 + 8, ty + 4, '2000', 'blx-yr', null, fs));
      var ev = [{ y: f.settled, t: 'Farms ' + f.settled }, { y: f.drawn, t: 'Border ' + f.drawn }].concat(f.joined ? [{ y: f.joined, t: 'Joined ' + f.joined }] : []).sort(function(a, b){ return a.y - b.y; }), lastR = -999, row = 0;
      ev.forEach(function(e){ var x = X(e.y), w = tw(e.t, fs, 800); row = x - w / 2 < lastR + 8 ? 1 - row : 0; lastR = x + w / 2; o.push('<circle class="blx-ev" cx="' + n1(x) + '" cy="' + ty + '" r="5"/>' + TX(clamp(x, tx - 40 + w / 2, tx1 + 40 - w / 2), ty - 12 - row * 16, e.t, 'blx-evl', 'middle', fs)); });
      o.push(pill(W, H, L.x0[0] + 52, L.x0[1] + 14, f.joined ? 'One country since ' + f.joined : 'Country A', fs, 'is-name', boxes));
      if(!f.joined) o.push(pill(W, H, L.x0[0] + 52, L.x1[1] - 14, 'Country B', fs, 'is-name', boxes));
      L.feats.forEach(function(ft){ o.push(pill(W, H, ft.at[0], ft.at[1], ft.t, fs, 'is-feat', boxes, AROUND)); });
      if(f.extra === 'consequent'){ var p0 = L.P(130, 82), p1 = L.P(130, 225); o.push(pill(W, H, p0[0], p0[1], f.peoples[0] + ' villages', fs, 'is-p0', boxes, AROUND), pill(W, H, p1[0], p1[1], f.peoples[1] + ' villages', fs, 'is-p1', boxes, AROUND)); }
      if(f.extra === 'superimposed'){ var ph = L.P(300, 94); o.push(pill(W, H, ph[0], ph[1], f.peoples[0] + ' homeland', fs, 'is-p0', boxes, AROUND)); }
      inner = o.join(''); label = 'Map of the invented borderland in 2000, with a time bar of when the farms came, when the border was drawn' + (f.joined ? ' and when the countries joined' : '') + '.';
    } else if(g.kind === 'shape'){
      H = W < 400 ? 230 : 320; var S = shapeSvg(g.outline, { x: 10, y: 10, w: W - 20, h: H - 20 }, 'blx-q-' + Math.round(Math.random() * 1e6), { rings: false });
      inner = '<rect class="blx-paper" width="' + W + '" height="' + H + '"/><g class="blx-quizshape">' + S.svg + '</g>'; label = 'The outline of an invented state, its capital marked with a star.';
    } else if(g.kind === 'sea'){
      H = W < 400 ? 150 : 170; var s = { x: 16, y: 40, w: W - 32, h: 44 }, x = function(n){ return s.x + s.w * n / 260; }, o2 = ['<rect class="blx-paper" width="' + W + '" height="' + H + '"/>'];
      o2.push('<rect class="blx-z is-plain" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '"/>');
      [12, 24, 200].forEach(function(n){ o2.push('<path class="blx-tick" d="M' + n1(x(n)) + ' ' + (s.y - 4) + 'V' + (s.y + s.h + 4) + '"/>'); });
      o2.push('<path class="blx-coast" d="M' + s.x + ' ' + (s.y - 10) + 'V' + (s.y + s.h + 10) + '"/>');
      var sx = x(Math.min(g.nm, 258)); o2.push('<path class="blx-ship" d="M' + n1(sx - 10) + ' ' + (s.y + s.h / 2 - 3) + 'H' + n1(sx + 10) + 'L' + n1(sx + 6) + ' ' + (s.y + s.h / 2 + 5) + 'H' + n1(sx - 6) + 'Z"/>');
      // the coast named under the strip, the 12 and 24 nm marks above it, so the two never run together on a phone
      o2.push(TX(s.x, s.y + s.h + 20, 'Coast', 'blx-lim', null, 12), TX(x(200), s.y + s.h + 20, '200 nm', 'blx-lim', 'middle', 12), TX(x(12) - 2, s.y - 12, '12 and 24 nm', 'blx-lim', null, 12));
      var shipT = 'Ship: ' + g.nm + ' nm' + (g.nm > 258 ? ' (off the strip)' : ''), stw = tw(shipT, 12, 800);
      o2.push(TX(clamp(sx, s.x + stw / 2 + 4, W - s.x - stw / 2 - 4), s.y + s.h + 40, shipT, 'blx-lim', 'middle', 12));
      inner = o2.join(''); label = 'Strip of sea from Country A\u2019s coast, drawn to scale out to 260 nautical miles, with marks at 12, 24 and 200 and a ship ' + g.nm + ' nautical miles out.';
    }
    el.innerHTML = '<figure class="cd-fig blx-qfig"><svg class="blx-svg-q" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg></figure>';
  }
})();
