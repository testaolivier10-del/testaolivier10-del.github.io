/* Soil texture trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T2). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.soilTexture (environmental-science/assets/tools/math/soil-texture.js),
   the content environmental-science/data/tools/soil-texture.json (served
   filtered as assets/tool-data/soil-texture.json).

   Job: find a soil on the texture triangle and see how it holds water.

   Explore (tools v2, docs/tools-v2-apenv-soil-texture-brief.md; kit assets/course/tool-kit2.js): two tabs, Texture
   (the triangle pinned to a board with its knob, a glass column of that soil with the same water poured on it, a
   magnifier on the grains) and Horizons (a road cut; drag the corer down). See explore() below.

   Test yourself: ApEnvTools.drill over the model's kinds (classify a
   point, the missing percent then its class, porosity and permeability,
   horizons, erosion and conservation, a percolation test in cm/hr). */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.soilTexture) return;
  var S = M.soilTexture, esc = T.esc, SLUG = 'soil-texture';

  /* ---------------------------------------------------- geometry
     The triangle: clay at the top apex, sand bottom-left, silt bottom-right
     (the USDA layout). A point (sand, silt, clay) sits at
       x = left + side * (silt + clay / 2) / 100,  y = bottom - h * clay / 100. */
  function tri(W, H, phone){
    var padL = phone ? 34 : 54, padR = phone ? 34 : 54, padT = phone ? 26 : 30, padB = phone ? 60 : 64;
    var side = Math.min(W - padL - padR, (H - padT - padB) / 0.866);
    var h = side * 0.866, left = (W - side) / 2;
    padT += Math.max(0, (H - padT - padB - h) / 2);
    var bottom = padT + h;
    function xy(sa, si, cl){ return [left + side * (si + cl / 2) / 100, bottom - h * cl / 100]; }
    function inv(x, y){
      var cl = (bottom - y) / h * 100, si = (x - left) / side * 100 - cl / 2, sa = 100 - si - cl;
      return [sa, si, cl];
    }
    return { side: side, h: h, left: left, bottom: bottom, xy: xy, inv: inv };
  }
  var CLASS_COLOR = { 'sand': 1, 'loamy-sand': 2, 'sandy-loam': 3, 'loam': 4, 'silt-loam': 5, 'silt': 6, 'sandy-clay-loam': 7, 'clay-loam': 8, 'silty-clay-loam': 9, 'sandy-clay': 10, 'silty-clay': 11, 'clay': 12 };
  var SHORT = { 'sand': 'Sand', 'loamy-sand': 'Loamy sand', 'sandy-loam': 'Sandy loam', 'loam': 'Loam', 'silt-loam': 'Silt loam', 'silt': 'Silt', 'sandy-clay-loam': 'Sandy clay loam', 'clay-loam': 'Clay loam', 'silty-clay-loam': 'Silty clay loam', 'sandy-clay': 'Sandy clay', 'silty-clay': 'Silty clay', 'clay': 'Clay' };
  /* Label anchors (fractions) inside each class, placed by hand to read well. */
  var LAB = { 'sand': [90, 6, 4], 'loamy-sand': [80, 13, 7], 'sandy-loam': [64, 25, 11], 'loam': [42, 39, 19], 'silt-loam': [22, 63, 15], 'silt': [7, 87, 6], 'sandy-clay-loam': [60, 12, 28], 'clay-loam': [33, 34, 33], 'silty-clay-loam': [10, 57, 33], 'sandy-clay': [52, 6, 42], 'silty-clay': [7, 46, 47], 'clay': [22, 20, 58] };
  function wrapName(n){ var w = n.split(' '); if(w.length < 2) return [n]; if(w.length === 2) return w; return [w[0] + ' ' + w[1], w[2]]; }

  function triangleSvg(o){
    var W = o.W, H = o.H, phone = o.phone != null ? o.phone : W < 600, G = tri(W, H, phone), out = [];
    var A = G.xy(100, 0, 0), B = G.xy(0, 100, 0), Cc = G.xy(0, 0, 100);
    // class polygons
    Object.keys(S.POLYS).forEach(function(id){
      var d = S.POLYS[id].map(function(q, i){ var p = G.xy(q[0], q[1], q[2]); return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'Z';
      out.push('<path class="st-cls c' + CLASS_COLOR[id] + (o.cls === id ? ' is-on' : '') + (o.hideClasses ? ' blank' : '') + '" data-c="' + id + '" d="' + d + '"/>');
    });
    // grid every 10%
    for(var k = 10; k < 100; k += 10){
      var a1 = G.xy(100 - k, 0, k), a2 = G.xy(0, 100 - k, k); // clay = k (parallel to the base)
      var b1 = G.xy(k, 100 - k, 0), b2 = G.xy(k, 0, 100 - k); // sand = k
      var c1 = G.xy(100 - k, k, 0), c2 = G.xy(0, k, 100 - k); // silt = k
      out.push('<path class="st-grid" d="M' + a1[0].toFixed(1) + ' ' + a1[1].toFixed(1) + 'L' + a2[0].toFixed(1) + ' ' + a2[1].toFixed(1) + 'M' + b1[0].toFixed(1) + ' ' + b1[1].toFixed(1) + 'L' + b2[0].toFixed(1) + ' ' + b2[1].toFixed(1) + 'M' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + 'L' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + '"/>');
      // tick numbers: clay on the left side, silt on the right side, sand on the base
      // A tick under one of the point's readout pills gives way to the pill (consistency audit 2026-11, C3).
      var rp = o.pt && o.readouts !== false ? o.pt : null, near = phone ? 13 : 8;
      if(!phone || k % 20 === 0){
        var cl = G.xy(100 - k, 0, k), si = G.xy(0, 100 - k + 0, k - 0), sa = G.xy(k, 100 - k, 0);
        var siP = G.xy(0, k, 100 - k);
        if(!rp || Math.abs(rp[2] - k) >= near) out.push('<text class="st-tick clay" x="' + (cl[0] - 8).toFixed(1) + '" y="' + (cl[1] + 4).toFixed(1) + '" text-anchor="end">' + k + '</text>');
        if(!rp || Math.abs(rp[1] - k) >= near) out.push('<text class="st-tick silt" x="' + (siP[0] + 8).toFixed(1) + '" y="' + (siP[1] + 4).toFixed(1) + '">' + k + '</text>');
        out.push('<text class="st-tick sand" x="' + sa[0].toFixed(1) + '" y="' + (sa[1] + 17).toFixed(1) + '" text-anchor="middle">' + k + '</text>');
      }
    }
    // class boundaries on top of the grid, then the outline
    Object.keys(S.POLYS).forEach(function(id){
      var d = S.POLYS[id].map(function(q, i){ var p = G.xy(q[0], q[1], q[2]); return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'Z';
      out.push('<path class="st-edge" d="' + d + '"/>');
    });
    out.push('<path class="st-outline" d="M' + A.join(' ') + 'L' + B.join(' ') + 'L' + Cc.join(' ') + 'Z"/>');
    // axis titles with arrows showing the direction each percent increases
    var fs = phone ? 13 : 15;
    var mid = function(p, q, t){ return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    var pt0 = o.pt || [50, 25, 25];
    var tc = pt0[2] > 50 ? 0.22 : 0.74, ts = pt0[1] < 50 ? 0.24 : 0.74, tb = pt0[0] > 50 ? 0.74 : 0.26;
    // A phone: the titles stand further off the edge (past its ticks) and away from the corners.
    if(phone){ tc = pt0[2] > 50 ? 0.3 : 0.7; ts = pt0[1] < 50 ? 0.3 : 0.7; }
    var cm = mid(A, Cc, tc), sm = mid(B, Cc, ts), bm = mid(A, B, tb);
    out.push('<text class="st-axis clay" transform="translate(' + (cm[0] - (phone ? 46 : 34)).toFixed(1) + ' ' + (cm[1] - 6).toFixed(1) + ') rotate(-60)" text-anchor="middle">Clay % →</text>');
    out.push('<text class="st-axis silt" transform="translate(' + (sm[0] + (phone ? 46 : 34)).toFixed(1) + ' ' + (sm[1] - 6).toFixed(1) + ') rotate(60)" text-anchor="middle">← Silt %</text>');
    out.push('<text class="st-axis sand" x="' + bm[0].toFixed(1) + '" y="' + (bm[1] + (phone ? 38 : 42)).toFixed(1) + '" text-anchor="middle">← Sand %</text>');
    // class names
    // o.nameOnly (Explore, pass 3): only the class the point is in is named;
    // the colors still show the others, and moving the point names them.
    if(!o.hideClasses) Object.keys(LAB).forEach(function(id){
      if(o.nameOnly && id !== o.cls) return;
      var q = LAB[id], p = G.xy(q[0], q[1], q[2]), lines = wrapName(SHORT[id]), lf = phone ? 10.5 : 12.5;
      if(phone && (id === 'sand' || id === 'loamy-sand')) lines = [id === 'sand' ? 'S' : 'LS'];
      // The point covers a name: move it off (Loam sideways, since Clay loam
      // sits right above it).
      // How near counts from the name's own width and the point's halo, so a phone's larger type is cleared too.
      if(o.pt){ var P0 = G.xy(o.pt[0], o.pt[1], o.pt[2]), nw = Math.max.apply(null, lines.map(function(l){ return l.length; })) * (phone ? 12 : lf) * 0.6;
        if(Math.abs(P0[0] - p[0]) < nw / 2 + 16 && Math.abs(P0[1] - p[1]) < 18 + (lines.length - 1) * lf * 0.55) p = id === 'loam' ? [p[0] + (P0[0] > p[0] ? -1 : 1) * (nw / 2 + 20), p[1]] : [p[0], p[1] + (P0[1] > p[1] ? -1 : 1) * (20 + (lines.length - 1) * lf * 0.55)]; }
      out.push('<text class="st-name' + (o.cls === id ? ' is-on' : '') + '" x="' + p[0].toFixed(1) + '" y="' + (p[1] - (lines.length - 1) * lf * 0.55).toFixed(1) + '" text-anchor="middle">' + lines.map(function(l, i){ return '<tspan x="' + p[0].toFixed(1) + '" dy="' + (i ? lf * 1.1 : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>');
    });
    // the point and its three reading lines
    if(o.pt){
      var P = G.xy(o.pt[0], o.pt[1], o.pt[2]);
      var toClay = G.xy(100 - o.pt[2], 0, o.pt[2]);              // along constant clay to the left (clay) side
      var toSilt = G.xy(0, o.pt[1], 100 - o.pt[1]);              // along constant silt to the right (silt) side
      var toSand = G.xy(o.pt[0], 100 - o.pt[0], 0);              // along constant sand to the base
      out.push('<path class="st-read clay" d="M' + P[0].toFixed(1) + ' ' + P[1].toFixed(1) + 'L' + toClay[0].toFixed(1) + ' ' + toClay[1].toFixed(1) + '"/>');
      out.push('<path class="st-read silt" d="M' + P[0].toFixed(1) + ' ' + P[1].toFixed(1) + 'L' + toSilt[0].toFixed(1) + ' ' + toSilt[1].toFixed(1) + '"/>');
      out.push('<path class="st-read sand" d="M' + P[0].toFixed(1) + ' ' + P[1].toFixed(1) + 'L' + toSand[0].toFixed(1) + ' ' + toSand[1].toFixed(1) + '"/>');
      if(o.readouts !== false){
        var tag = function(p, txt, cls, dx, dy, anchor){ var tw = txt.length * 7.4 + 12; var x = anchor === 'end' ? p[0] + dx - tw : anchor === 'middle' ? p[0] + dx - tw / 2 : p[0] + dx; return '<g class="st-tag ' + cls + '"><rect x="' + x.toFixed(1) + '" y="' + (p[1] + dy - 11).toFixed(1) + '" width="' + tw.toFixed(1) + '" height="20" rx="10"/><text x="' + (x + tw / 2).toFixed(1) + '" y="' + (p[1] + dy + 3.5).toFixed(1) + '" text-anchor="middle">' + esc(txt) + '</text></g>'; };
        out.push(tag(toClay, o.pt[2] + '%', 'clay', -6, 0, 'end'));
        out.push(tag(toSilt, o.pt[1] + '%', 'silt', 6, 0, 'start'));
        out.push(tag(toSand, o.pt[0] + '%', 'sand', 0, phone ? 30 : 32, 'middle'));
      }
      out.push('<circle class="st-pt-halo" cx="' + P[0].toFixed(1) + '" cy="' + P[1].toFixed(1) + '" r="' + (phone ? 16 : 14) + '"/><circle class="st-pt" cx="' + P[0].toFixed(1) + '" cy="' + P[1].toFixed(1) + '" r="' + (phone ? 8.5 : 8) + '"/>');
    }
    return { svg: out.join(''), G: G };
  }

  /* ---------------------------------------------------- the sample
     A magnified sample: sand grains (big, tan, angular), silt (small grey
     dots) and clay (tiny dark flakes), in proportion to the percentages;
     a seeded layout so redraws do not jump. */
  function sampleSvg(pt, x, y, w, h){
    var r = M.rng(77), out = ['<clipPath id="st-clip"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/></clipPath><g clip-path="url(#st-clip)"><rect class="st-sample-bg" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'];
    var nSand = Math.round(pt[0] / 100 * 26), nSilt = Math.round(pt[1] / 100 * 110), nClay = Math.round(pt[2] / 100 * 420);
    var spots = [];
    for(var i = 0; i < 26; i++) spots.push([x + 8 + r() * (w - 16), y + 8 + r() * (h - 16), r() * 360, 0.75 + r() * 0.5]);
    for(i = 0; i < nSand; i++){ var s = spots[i], rr = 8 * s[3] * w / 160; out.push('<path class="st-g-sand" transform="translate(' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ') rotate(' + s[2].toFixed(0) + ')" d="M' + (-rr) + ' ' + (-rr * 0.4) + ' L' + (-rr * 0.2) + ' ' + (-rr) + ' L' + rr + ' ' + (-rr * 0.5) + ' L' + (rr * 0.8) + ' ' + (rr * 0.7) + ' L' + (-rr * 0.5) + ' ' + rr + 'Z"/>'); }
    for(i = 0; i < nSilt; i++) out.push('<circle class="st-g-silt" cx="' + (x + 4 + r() * (w - 8)).toFixed(1) + '" cy="' + (y + 4 + r() * (h - 8)).toFixed(1) + '" r="' + (1.6 + r() * 1.2).toFixed(1) + '"/>');
    for(i = 0; i < nClay; i++){ var cx = x + 2 + r() * (w - 4), cy = y + 2 + r() * (h - 4); out.push('<rect class="st-g-clay" x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" width="2.4" height="1" transform="rotate(' + (r() * 180).toFixed(0) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')"/>'); }
    out.push('</g><rect class="st-sample-frame" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>');
    return out.join('');
  }
  function barsSvg(P, x, y, w, phone){
    var rows = [['Porosity (pore space)', P.porosity, (P.porosity - 0.3) / 0.3], ['Permeability (drainage)', P.permeability, P.permeability], ['Water-holding capacity', P.holding, P.holding], ['Nutrients held', P.nutrients, P.nutrients]];
    var lh = phone ? 34 : 38, out = [];
    rows.forEach(function(rw, i){
      var yy = y + i * lh, v = Math.max(0.03, Math.min(1, rw[2]));
      out.push('<text class="st-bar-t" x="' + x + '" y="' + (yy + 11) + '">' + esc(rw[0]) + '</text><text class="st-bar-v" x="' + (x + w) + '" y="' + (yy + 11) + '" text-anchor="end">' + (i === 0 ? M.fmt(rw[1] * 100, 2) + '%' : S.word(rw[1])) + '</text>' +
        '<rect class="st-bar-bg" x="' + x + '" y="' + (yy + 16) + '" width="' + w + '" height="8" rx="4"/><rect class="st-bar b' + i + '" x="' + x + '" y="' + (yy + 16) + '" width="' + (w * v).toFixed(1) + '" height="8" rx="4"/>');
    });
    return out.join('');
  }

  /* ---------------------------------------------------- soil profile */
  var HZ = [
    { id: 'O', t: 0.1, fill: 'o' }, { id: 'A', t: 0.2, fill: 'a' }, { id: 'E', t: 0.12, fill: 'e' }, { id: 'B', t: 0.22, fill: 'b' }, { id: 'C', t: 0.18, fill: 'c' }, { id: 'R', t: 0.18, fill: 'r' }
  ];
  function profileSvg(o){
    var W = o.W, H = o.H, phone = W < 600, x0 = phone ? 18 : 60, w = phone ? 150 : 330, top = phone ? 50 : 56, h = H - top - 20, out = [], y = top, r = M.rng(5);
    out.push('<text class="st-title" x="' + x0 + '" y="' + (top - 26) + '">Soil profile</text>');
    // grass and a plant on top
    out.push('<path class="st-grass" d="M' + x0 + ' ' + top + ' h' + w + ' v-4 h-' + w + 'z"/>' + [0.15, 0.35, 0.6, 0.85].map(function(f){ var gx = x0 + w * f; return '<path class="st-blade" d="M' + gx + ' ' + top + ' q-3 -12 -8 -16 M' + gx + ' ' + top + ' q2 -14 6 -20 M' + gx + ' ' + top + ' q5 -8 12 -10"/>'; }).join(''));
    var sel = o.sel, labels = [];
    HZ.forEach(function(z){
      var zh = h * z.t, H0 = S.HORIZONS.filter(function(x){ return x.id === z.id; })[0], ask = o.ask && o.ask.indexOf(z.id) > -1;
      out.push('<g class="st-hz' + (sel === z.id ? ' is-sel' : '') + (ask ? ' is-ask' : '') + '" data-h="' + z.id + '"' + (o.interactive ? ' role="button" tabindex="0" aria-pressed="' + (sel === z.id) + '" aria-label="' + esc(H0.name + ': ' + H0.what) + '"' : '') + '>' +
        '<rect class="st-hzr ' + z.fill + '" x="' + x0 + '" y="' + y.toFixed(1) + '" width="' + w + '" height="' + zh.toFixed(1) + '"/>');
      // texture inside each layer
      var n = z.id === 'O' ? 14 : z.id === 'R' ? 0 : z.id === 'C' ? 10 : 22;
      for(var i = 0; i < n; i++){
        var px = x0 + 6 + r() * (w - 12), py = y + 4 + r() * (zh - 8);
        if(z.id === 'O') out.push('<ellipse class="st-leaf" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="5" ry="2" transform="rotate(' + (r() * 180).toFixed(0) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"/>');
        else if(z.id === 'C') out.push('<path class="st-rockbit" d="M' + px.toFixed(1) + ' ' + py.toFixed(1) + ' l7 -3 l5 5 l-6 5 l-7 -2z"/>');
        else out.push('<circle class="st-speck ' + z.fill + '" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + (1 + r() * 1.6).toFixed(1) + '"/>');
      }
      if(z.id === 'R') out.push('<path class="st-crack" d="M' + (x0 + w * 0.3) + ' ' + y + ' l8 ' + (zh * 0.4) + ' l-6 ' + (zh * 0.3) + ' M' + (x0 + w * 0.7) + ' ' + (y + zh * 0.2) + ' l-10 ' + (zh * 0.5) + '"/>');
      if(z.id === 'A' || z.id === 'O') out.push('<path class="st-rootline" d="M' + (x0 + w * 0.6) + ' ' + y + ' q-6 ' + (zh * 0.5) + ' 4 ' + zh + ' M' + (x0 + w * 0.25) + ' ' + y + ' q8 ' + (zh * 0.6) + ' -2 ' + zh + '"/>');
      out.push('<text class="st-hz-id" x="' + (x0 + 12) + '" y="' + (y + Math.min(zh / 2 + 6, 26)).toFixed(1) + '">' + (ask ? '?' : z.id) + '</text></g>');
      labels.push({ z: z, y: y + zh / 2, H0: H0, ask: ask });
      y += zh;
    });
    // the leaching arrow from E to B
    var eY = labels[2].y, bY = labels[3].y;
    out.push('<path class="st-leach" d="M' + (x0 + w - 18) + ' ' + eY + ' V' + (bY - 6) + '" marker-end="url(#st-arr)"/>');
    // names on the right
    var lx = x0 + w + 14, lw = W - lx - 8;
    labels.forEach(function(L){
      var nm = L.ask ? '?' : L.H0.name, ds = L.ask ? '' : L.H0.what.split(':')[0];
      var show = !L.ask && (!o.sel || o.sel === L.z.id || !phone), full = !phone && !L.ask && o.sel === L.z.id ? L.H0.what.split(': ')[1] || '' : '';   // pass 2: the long line only for the horizon tapped
      out.push('<text class="st-hz-n' + (o.sel === L.z.id ? ' is-sel' : '') + '" x="' + lx + '" y="' + (L.y - (full ? 8 : phone ? 2 : 5)).toFixed(1) + '">' + esc(nm) + '</text>' + (show ? '<text class="st-hz-d" x="' + lx + '" y="' + (L.y + (phone ? 13 : full ? 9 : 12)).toFixed(1) + '">' + esc(phone && ds.length > 22 ? ds.slice(0, 22) + '…' : ds) + '</text>' : '') +
        (full ? '<text class="st-hz-f" x="' + lx + '" y="' + (L.y + 26).toFixed(1) + '">' + esc(full.length > 58 ? full.slice(0, 57) + '…' : full) + '</text>' : ''));
      out.push('<path class="st-hz-tick" d="M' + (x0 + w) + ' ' + L.y.toFixed(1) + ' h10"/>');
    });
    void lw;
    return out.join('');
  }

  /* ------------------------------------------------------- mount */
  T.mount(SLUG, function(app, data){
    var ex = null;
    T.modes(app, { slug: SLUG,
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ------------------------------------------------------- explore (tools v2)
     docs/tools-v2-apenv-soil-texture-brief.md; kit assets/course/tool-kit2.js. Two tabs, one idea each:
       Texture: the USDA triangle drawn as a chart pinned to a board, the knob on it (K.handle, whole percents read off
         the drawn point, the three always summing to 100), the reading lines to the three sides; beside it a glass
         column of that soil on a stand in a garden, a watering can over it, a beaker under it, and a magnifier on the
         grains. Every change pours the same water: it soaks in at the class's speed (sped up, the rate named), the
         soil keeps what it can hold after draining (field capacity, Rawls et al. 1982 class means) and the rest drips
         into the beaker. Four named samples on the board are quiet taps.
       Horizons: a road cut through a wooded hillside; drag the soil corer down: each horizon is named as the corer
         reaches it, with what is in it, the depth on a ruler. */
  var SOIL = { sand: [217, 183, 122], silt: [170, 146, 112], clay: [150, 88, 60] };
  /* Water held after draining (field capacity, share of the column's volume): S.TABLE (Rawls et al. 1982); silt has no
     class mean there, so Explore uses 0.30 (between loam and silt loam; docs/apenv-needs-author.md). */
  function fcOf(id){ var t = S.TABLE[id]; return t && t.fc != null ? t.fc : 0.30; }
  var POUR = 0.30;   // the water poured each time, as a share of the column's volume
  var PRESETS = [{ id: 'beach', name: 'Beach sand', pt: [92, 5, 3] }, { id: 'garden', name: 'Garden loam', pt: [40, 40, 20] }, { id: 'pottery', name: 'Pottery clay', pt: [20, 20, 60] }, { id: 'river', name: 'River silt', pt: [10, 82, 8] }];
  var DEPTHS = [{ id: 'O', d0: 0, d1: 6 }, { id: 'A', d0: 6, d1: 30 }, { id: 'E', d0: 30, d1: 50 }, { id: 'B', d0: 50, d1: 110 }, { id: 'C', d0: 110, d1: 160 }, { id: 'R', d0: 160, d1: 200 }];
  var HZ_SAY = { O: 'leaf litter and humus', A: 'topsoil, roots and worms', E: 'water leached it pale', B: 'clay and iron collect', C: 'broken parent rock', R: 'solid bedrock' };
  var HZ_IN = { O: 'Leaf litter and humus', A: 'Humus mixed with minerals; most roots and worms', E: 'Pale and gray: water has leached out clay, iron and nutrients', B: 'Clay and iron leached from above collect here', C: 'Partly weathered parent rock', R: 'Solid bedrock' };

  function explore(host, data){
    var K = window.LevlKit2, X = data.explore || {};
    var st = { tab: 'texture', pt: (X.start || [40, 40, 20]).slice(), depth: 0, maxDepth: 0, mode: 'explore', take: false, pre: null };
    var LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0, run = null;
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'horizons' || q0 === 'texture') st.tab = q0; }catch(e){}
    var stage = document.createElement('div'); stage.className = 'stv';
    var tabs = K.tabs({ label: 'Soil texture', value: st.tab, big: true, items: [{ value: 'texture', label: 'Texture' }, { value: 'horizons', label: 'Horizons' }], onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { texture: 'How the mix of sand, silt and clay names a soil and moves its water', horizons: 'How soil forms in layers from the top down' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'stv-scene'; window.LevlFx.live(sceneBox);
    // two svgs: the still scene, and the parts that change on their own layer, so a drag never repaints the scene
    sceneBox.innerHTML = '<svg class="stv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="stv-bg"></g></svg><svg class="stv-svg stv-fg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="stv-mid"></g><g class="stv-top"></g></svg><div class="stv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svgFg = sceneBox.querySelector('.stv-fg'), svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.stv-bg'), gMid = sceneBox.querySelector('.stv-mid'), gTop = sceneBox.querySelector('.stv-top'), fade = sceneBox.querySelector('.stv-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'stv-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'stv-ref';

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 96 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 500, 640);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 400, 820);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
      g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 13, name: 11 } : { lab: 13.5, num: 15, small: 12.5, pill: 14, name: 12.5 };
      if(g.wide){ g.board = { x: 0, y: 0, w: Math.round(W * 0.54), h: H }; g.gd = { x: g.board.w, y: 0, w: W - g.board.w, h: H }; }
      else { var gh = clamp(Math.round(H * 0.38), g.phone ? 210 : 240, 300); g.board = { x: 0, y: 0, w: W, h: H - gh }; g.gd = { x: 0, y: H - gh, w: W, h: gh }; }
      g.H = H;
      // the chips (the four named samples) along the board's foot: one row, or two on a narrow phone
      var B = g.board, chipF = g.f.small, chips = PRESETS.map(function(p){ return { p: p, w: tw(p.name, chipF, 800) + 18 }; }), tot = chips.reduce(function(a, c){ return a + c.w + 8; }, -8);
      g.chipRows = tot > B.w - 24 ? 2 : 1; g.chipH = chipF + 13;
      var chipBand = g.chipRows * (g.chipH + 6) + 8;
      var padL = g.phone ? 40 : 58, padR = g.phone ? 40 : 58, padT = g.phone ? 34 : 40, padB = (g.phone ? 58 : 64) + chipBand;
      var side = Math.min(B.w - padL - padR, (B.h - padT - padB) / 0.866, 560), h = side * 0.866;
      var left = B.x + (B.w - side) / 2, bottom = B.y + padT + h + Math.max(0, (B.h - padT - padB - h) / 2);
      g.tri = { side: side, h: h, left: left, bottom: bottom };
      g.xy = function(sa, si, cl){ return [left + side * (si + cl / 2) / 100, bottom - h * cl / 100]; };
      g.inv = function(x, y){ var cl = (bottom - y) / h * 100, si = (x - left) / side * 100 - cl / 2; return [100 - si - cl, si, cl]; };
      // chip boxes
      var cy0 = B.y + B.h - chipBand + 6, perRow = g.chipRows === 1 ? 4 : 2;
      for(var r0 = 0; r0 < g.chipRows; r0++){
        var row = chips.slice(r0 * perRow, r0 * perRow + perRow), rw = row.reduce(function(a, c){ return a + c.w + 8; }, -8), cx = B.x + (B.w - rw) / 2;
        row.forEach(function(c){ c.box = [cx, cy0 + r0 * (g.chipH + 6), c.w, g.chipH]; cx += c.w + 8; });
      }
      g.chips = chips;
      // the garden: column on a stand, beaker under it, can above, magnifier beside
      var D = g.gd, top = D.y + (g.wide ? 70 : g.phone ? 40 : 46), colW = clamp(D.w * (g.wide ? 0.15 : 0.13), 44, 88);
      var colX = D.x + D.w * (g.wide ? 0.2 : 0.17) - colW / 2;
      var bkH = clamp(D.h * (g.wide ? 0.16 : 0.2), 40, 92), colTop = top + (g.wide ? 34 : 22), colBot = D.y + D.h - bkH - (g.wide ? 54 : 26);
      g.col = { x: colX, w: colW, y0: colTop, y1: colBot };
      g.bk = { x: colX - colW * 0.15, w: colW * 1.3, y0: D.y + D.h - bkH - (g.wide ? 22 : 8), y1: D.y + D.h - (g.wide ? 22 : 8) };
      g.can = { x: colX + colW * 0.5, y: top - (g.wide ? 18 : 8) };
      var lr = clamp(Math.min(D.w * (g.wide ? 0.2 : 0.17), D.h * (g.wide ? 0.27 : 0.34)), 56, 150);
      g.lens = { x: D.x + D.w * (g.wide ? 0.76 : 0.8), y: D.y + (g.wide ? D.h * 0.42 : D.h * 0.47), r: lr };
      g.pillX = [colX + colW + 12, g.lens.x - lr - 10];   // the water pills sit between the column and the lens
      g.ground = D.y + D.h - (g.wide ? 30 : 14);
      // Horizons: the road cut fills the stage
      var hs = g.phone ? 70 : 84;
      g.surf = hs; g.cutB = H - (g.phone ? 14 : 18);
      g.dy = function(cm){ return g.surf + (g.cutB - g.surf) * cm / 200; };
      g.corerX = W * (g.wide ? 0.62 : g.phone ? 0.8 : 0.6);
      g.ruler = g.phone ? 34 : 46;
      return g;
    }

    /* ---------------------------------------------------- helpers */
    var NS = 'http://www.w3.org/2000/svg';
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; if(G) x0 = clamp(x0, 4, G.W - w - 4); return '<g class="stv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    function mix(pt){ var c = [0, 1, 2].map(function(k){ return Math.round((SOIL.sand[k] * pt[0] + SOIL.silt[k] * pt[1] + SOIL.clay[k] * pt[2]) / 100); }); return 'rgb(' + c.join(',') + ')'; }
    function polyD(id){ return S.POLYS[id].map(function(q, i){ var p = G.xy(q[0], q[1], q[2]); return (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join('') + 'Z'; }
    function cls(){ return S.classify(st.pt[0], st.pt[1], st.pt[2]); }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML = '<linearGradient id="stv-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient><radialGradient id="stv-sandg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FBE3A6"/><stop offset=".55" stop-color="#DDA94E"/><stop offset="1" stop-color="#A8722A"/></radialGradient>' + 
        '<linearGradient id="stv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="stv-sky0"/><stop offset="1" class="stv-sky1"/></linearGradient>' +
        '<linearGradient id="stv-cork" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="stv-cork0"/><stop offset="1" class="stv-cork1"/></linearGradient>' +
        '<linearGradient id="stv-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="stv-gl0"/><stop offset="0.25" class="stv-gl1"/><stop offset="1" class="stv-gl0"/></linearGradient>' +
        '<pattern id="stv-speck" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.9" class="stv-sp1"/><circle cx="6.5" cy="7" r="0.7" class="stv-sp2"/><circle cx="7" cy="2" r="0.5" class="stv-sp1"/></pattern>' +
        '<g id="stv-pin"><circle r="4.2" class="stv-pinh"/><circle r="1.6" cx="-1.2" cy="-1.2" class="stv-pinl"/></g>';
    }

    /* ---------------------------------------------------- controls on the picture */
    function enc(pt){ return pt[2] * 101 + pt[0]; }
    function dec(v){ v = Math.round(v); var cl = Math.floor(v / 101), sa = v - cl * 101; return [sa, 100 - sa - cl, cl]; }
    function snap(p){ var cl = clamp(Math.round(p[2]), 0, 100), sa = clamp(Math.round(p[0]), 0, 100 - cl); return [sa, 100 - sa - cl, cl]; }
    var knob = K.handle(layer, { key: 'apenv-soil-knob', label: 'The soil: drag the point on the texture triangle (sand, silt and clay always add up to 100%)', value: enc(st.pt), min: 0, max: 100 * 101 + 100, step: 1,
      at: function(v){ var p = dec(v); return G ? G.xy(p[0], p[1], p[2]) : [0, 0]; },
      pick: function(x, y){ if(!G) return null; var p = G.inv(x, y); if(p[2] < -6 || p[1] < -6 || p[0] < -6) return null; return enc(snap(p)); },
      keys: function(v, key, shift){ var p = dec(v), d = shift ? 10 : 1;
        if(key === 'ArrowLeft'){ p[0] += d; p[1] -= d; } else if(key === 'ArrowRight'){ p[0] -= d; p[1] += d; }
        else if(key === 'ArrowUp'){ p[2] += d; var tk = d / 2; p[0] -= tk; p[1] -= tk; } else if(key === 'ArrowDown'){ p[2] -= d; p[0] += d / 2; p[1] += d / 2; }
        else if(key === 'Home') return enc([100, 0, 0]); else if(key === 'End') return enc([0, 0, 100]); else return undefined;
        p = snap([p[0], p[1], p[2]]); if(p[1] < 0){ p[0] += p[1]; p[1] = 0; } return enc(snap(p)); },
      valuetext: function(v){ var p = dec(v); return p[0] + '% sand, ' + p[1] + '% silt, ' + p[2] + '% clay: ' + S.nameOf(S.classify(p[0], p[1], p[2])); },
      tag: function(v){ return S.nameOf(S.classify.apply(null, dec(v))); }, tagSide: function(v){ return dec(v)[2] > 70 ? 'down' : 'up'; },
      bounds: function(){ return G ? [G.board.x + 4, G.board.y + 4, G.board.x + G.board.w - 4, G.board.y + G.board.h - 4] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('knob'); setPt(dec(v), false); }, onEnd: function(){ startPour(); } });
    var chipTaps = PRESETS.map(function(p){ return K.tap(layer, { label: p.name + ': ' + p.pt[0] + '% sand, ' + p.pt[1] + '% silt, ' + p.pt[2] + '% clay', box: [0, 0, 10, 10], pressed: false, chip: false,
      onClick: function(){ hideCue(true); tourDid('sample'); st.pre = p.id; knob.value(enc(p.pt)); setPt(p.pt.slice(), true); startPour(); } }); });
    var corer = K.drag(layer, { key: 'apenv-soil-corer', label: 'The soil corer: drag it down into the soil', min: 0, max: 200, step: 1, value: 0, chip: true, track: [0, 0, 0, 1],
      valuetext: function(v){ var z = hzAt(Math.round(v)); return Math.round(v) + ' cm down: ' + (v < 0.5 ? 'at the surface' : S.HORIZONS.filter(function(h){ return h.id === z.id; })[0].name); },
      tag: function(v){ return Math.round(v) + ' cm'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('corer'); st.depth = v; st.maxDepth = Math.max(st.maxDepth, v); st.take = false; paint(); },
      onEnd: function(){ if(st.depth >= 199){ st.take = true; paint(); } } });
    var cue = K.cue(layer, { key: 'apenv-soil-knob', text: 'Drag the point', side: 'below', at: function(){ return G ? cueAt() : [0, 0]; } });
    function cueAt(){
      if(st.tab === 'texture'){ var p = G.xy(st.pt[0], st.pt[1], st.pt[2]); return [p[0], p[1] + 4]; }
      return [G.corerX, G.surf + 30];
    }
    function hideCue(used){ if(cue.active()){ cue.hide(used); if(G && st.tab === 'texture') setTimeout(function(){ paint(); }, 0); } }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      stopAll(); st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function stopAll(){ cancelAnimationFrame(raf); raf = 0; run = null; clearTimeout(pourT); }

    /* ---------------------------------------------------- Texture */
    var pourT = 0;
    function setPt(p, now){
      var was = cls(); st.pt = p; if(!now) st.pre = PRESETS.filter(function(x){ return x.pt[0] === p[0] && x.pt[1] === p[1]; })[0] ? st.pre : null;
      chipTaps.forEach(function(t, i){ t.pressed(st.pre === PRESETS[i].id); });
      // a new class empties the column (the water run is for the soil now drawn)
      if(cls() !== was || run){ stopAll(); run = null; }
      st.take = false; paint();
    }
    /* The pour: the same water each time. ph: 0 pour, 1 soak, 2 drip, 3 done (t in s within the phase). */
    function soakDur(id){ var lo = Math.log(S.INFIL.clay), hi = Math.log(S.INFIL.sand), f = (Math.log(S.INFIL[id]) - lo) / (hi - lo); return 1.1 + 5.4 * (1 - f); }
    function startPour(){
      clearTimeout(pourT); stopAll();
      var id = cls(), held = Math.min(POUR, fcOf(id)), drain = POUR - held;
      run = { id: id, held: held, drain: drain, ph: 0, t: 0, soak: soakDur(id), last: 0 };
      if(K.reduced()){ run.ph = 3; xfade(); paint(); return; }
      raf = requestAnimationFrame(tick);
    }
    function tick(ts){
      if(!run) return;
      if(!run.last) run.last = ts;
      var dt = Math.min(0.05, (ts - run.last) / 1000); run.last = ts; run.t += dt;
      var lim = [0.9, run.soak, run.drain > 0 ? 1.4 : 0.01];
      while(run.ph < 3 && run.t >= lim[run.ph]){ run.t -= lim[run.ph]; run.ph++; }
      paintWater();
      if(run.ph >= 3){ raf = 0; st.take = true; paint(); return; }
      raf = requestAnimationFrame(tick);
    }
    /* the water now drawn: puddle (share of the pour on top), front (0 to 1 down the column), beaker (share of the pour) */
    function waterNow(){
      if(!run) return { pud: 0, front: 0, bk: 0, stream: false, done: false };
      var p = run.ph, t = run.t;
      if(p === 0) return { pud: POUR * t / 0.9, front: Math.min(0.08, 0.08 * t / 0.9), bk: 0, stream: true, done: false };
      if(p === 1){ var f = t / run.soak; return { pud: POUR * (1 - f), front: 0.08 + (wetDepth() - 0.08) * f, bk: 0, stream: false, done: false }; }
      if(p === 2){ var g2 = t / 1.4; return { pud: 0, front: wetDepth(), bk: run.drain * g2, stream: false, drip: true, done: false }; }
      return { pud: 0, front: wetDepth(), bk: run.drain, stream: false, done: true };
    }
    function wetDepth(){ var fc = fcOf(run.id); return Math.min(1, POUR / fc); }

    var FXA = window.LevlFx.art;
    function drawTextureStatic(){
      var B = G.board, D = G.gd, out = [];
      // the board: a cork board on the wall, the chart pinned to it
      out.push('<rect x="' + B.x + '" y="' + B.y + '" width="' + B.w + '" height="' + B.h + '" class="stv-wall"/>');
      out.push('<rect x="' + r1(B.x + 8) + '" y="' + r1(B.y + 8) + '" width="' + r1(B.w - 16) + '" height="' + r1(B.h - 16) + '" rx="10" fill="url(#stv-cork)" class="stv-board"/>');
      var T0 = G.tri, A = G.xy(100, 0, 0), Bv = G.xy(0, 100, 0), Cv = G.xy(0, 0, 100);
      var px0 = Math.max(B.x + 14, A[0] - (G.phone ? 38 : 54)), px1 = Math.min(B.x + B.w - 14, Bv[0] + (G.phone ? 38 : 54)), py0 = Math.max(B.y + 14, Cv[1] - (G.phone ? 28 : 34)), py1 = A[1] + (G.phone ? 56 : 62);
      out.push('<rect class="stv-paper" x="' + r1(px0) + '" y="' + r1(py0) + '" width="' + r1(px1 - px0) + '" height="' + r1(py1 - py0) + '" rx="3"/>');
      [[px0 + 9, py0 + 9], [px1 - 9, py0 + 9], [px0 + 9, py1 - 9], [px1 - 9, py1 - 9]].forEach(function(p){ out.push('<use href="#stv-pin" x="' + r1(p[0]) + '" y="' + r1(p[1]) + '"/>'); });
      // class regions
      Object.keys(S.POLYS).forEach(function(id){ out.push('<path class="stv-cls" data-c="' + id + '" style="fill:' + classFill(id) + '" d="' + polyD(id) + '"/>'); });
      // grid every 10 (20 on a phone), ticks on the three sides
      var gp = [];
      for(var k = 10; k < 100; k += 10){
        var a1 = G.xy(100 - k, 0, k), a2 = G.xy(0, 100 - k, k), b1 = G.xy(k, 100 - k, 0), b2 = G.xy(k, 0, 100 - k), c1 = G.xy(100 - k, k, 0), c2 = G.xy(0, k, 100 - k);
        gp.push('M' + r1(a1[0]) + ' ' + r1(a1[1]) + 'L' + r1(a2[0]) + ' ' + r1(a2[1]) + 'M' + r1(b1[0]) + ' ' + r1(b1[1]) + 'L' + r1(b2[0]) + ' ' + r1(b2[1]) + 'M' + r1(c1[0]) + ' ' + r1(c1[1]) + 'L' + r1(c2[0]) + ' ' + r1(c2[1]));
      }
      out.push('<path class="stv-grid" d="' + gp.join('') + '"/>');
      Object.keys(S.POLYS).forEach(function(id){ out.push('<path class="stv-edge" d="' + polyD(id) + '"/>'); });
      out.push('<path class="stv-outline" d="M' + A.map(r1).join(' ') + 'L' + Bv.map(r1).join(' ') + 'L' + Cv.map(r1).join(' ') + 'Z"/>');
      var tf = G.f.small;   // the tick numbers are drawn with the value pills (axisNames), which they give way to
      // axis names, each with the way its percent grows
      var mid = function(p, q, t){ return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, af = G.f.lab;
      void mid; void af;   // the axis names are drawn with the value pills (axisNames), so they keep clear of them
      void mid; void af;
      // the four named samples: cards pinned along the foot
      G.chips.forEach(function(c){ var b = c.box; out.push('<g class="stv-chip"><rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(b[2]) + '" height="' + r1(b[3]) + '" rx="' + r1(b[3] / 2) + '"/>' + T_(b[0] + b[2] / 2, b[1] + b[3] / 2 + G.f.small * 0.36, c.p.name, '', 'middle', G.f.small) + '</g>'); });
      // the garden: sky, a fence, grass, the stand
      out.push('<rect x="' + D.x + '" y="' + D.y + '" width="' + D.w + '" height="' + D.h + '" fill="url(#stv-sky)"/>');
      var gy = G.ground;
      for(var fx = D.x + 10; fx < D.x + D.w; fx += 26) out.push('<rect class="stv-fence" x="' + r1(fx) + '" y="' + r1(gy - 58) + '" width="9" height="58" rx="2"/>');
      out.push('<rect class="stv-rail" x="' + D.x + '" y="' + r1(gy - 46) + '" width="' + D.w + '" height="5"/><rect class="stv-rail" x="' + D.x + '" y="' + r1(gy - 22) + '" width="' + D.w + '" height="5"/>');
      out.push(FXA.sun(D.x + D.w * 0.9, D.y + 40, G.phone ? 12 : 18, { glow: 3 }), FXA.cloud(D.x + D.w * 0.36, D.y + D.h * 0.13, Math.min(96, D.w * 0.22), { i: 2, op: 0.9 }));
      out.push('<rect class="stv-grass" x="' + D.x + '" y="' + r1(gy) + '" width="' + D.w + '" height="' + r1(D.y + D.h - gy) + '"/>' + FXA.grass(D.x, D.x + D.w, gy + 3, 14, Math.round(D.w / 8), 3));
      [0.42, 0.55, 0.7, 0.84, 0.95].forEach(function(q, i){ var fh = 26 + 10 * (i % 3); out.push('<g transform="translate(' + r1(D.x + D.w * q) + ' ' + r1(gy + 3) + ')"><g class="fx-sway" style="--fx-l:-' + i * 1.1 + 's"><path fill="none" stroke="#3E7D35" stroke-width="2.4" stroke-linecap="round" d="M0 0Q2 ' + -fh / 2 + ' 0 ' + -fh + 'M0 ' + -fh * 0.35 + 'q8 -2 10 -9M0 ' + -fh * 0.5 + 'q-8 -2 -10 -9"/>' + [0, 1, 2, 3, 4].map(function(k){ var a = k * 1.2566; return '<circle cx="' + r1(Math.cos(a) * 5) + '" cy="' + r1(-fh + Math.sin(a) * 5) + '" r="4" fill="' + ['#E8583E', '#F2B63C', '#C45AA0'][i % 3] + '"/>'; }).join('') + '<circle cy="' + -fh + '" r="3.2" fill="#FFF1B8"/></g></g>'); });

      var C = G.col, bk = G.bk;
      // the stand: two legs and a ring holding the column
      out.push('<path class="stv-stand" d="M' + r1(C.x - 10) + ' ' + r1(C.y1 + 6) + ' L' + r1(bk.x - 8) + ' ' + r1(gy) + ' M' + r1(C.x + C.w + 10) + ' ' + r1(C.y1 + 6) + ' L' + r1(bk.x + bk.w + 8) + ' ' + r1(gy) + '"/><rect class="stv-ring" x="' + r1(C.x - 12) + '" y="' + r1(C.y1 + 2) + '" width="' + r1(C.w + 24) + '" height="7" rx="3"/>');
      // the beaker (its water is in the moving layer)
      out.push('<path class="stv-beaker" d="M' + r1(bk.x) + ' ' + r1(bk.y0) + ' V' + r1(bk.y1) + ' H' + r1(bk.x + bk.w) + ' V' + r1(bk.y0) + '"/>');
      // the lens' handle
      var L = G.lens; out.push('<path class="stv-handle" d="M' + r1(L.x + L.r * 0.7) + ' ' + r1(L.y + L.r * 0.7) + ' L' + r1(L.x + L.r * 1.12) + ' ' + r1(L.y + L.r * 1.12) + '"/>');
      gBg.innerHTML = out.join('');
      buildMoving();
    }
    var PAL = { 'sand': '#F3DDA4', 'loamy-sand': '#E8C27E', 'sandy-loam': '#F0CFA0', 'loam': '#CBA57B', 'silt-loam': '#E3D3AE', 'silt': '#EFE6CC',
      'sandy-clay-loam': '#DDA676', 'clay-loam': '#C38E6A', 'silty-clay-loam': '#D6B49A', 'sandy-clay': '#CF8661', 'silty-clay': '#C29884', 'clay': '#B0705A' };
    function classFill(id){ return PAL[id]; }
    /* The parts that change: built once per layout, then only their attributes change. */
    var E = {};
    function buildMoving(){
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.rl = E.grains = E.mix = E.leadOn = E.ax = E.nkey = E.rkey = E.hiId = null;   // new elements: every cached key starts over
      var C = G.col, L = G.lens, bk = G.bk;
      E.hi = mk('path', 'stv-hi'); gMid.appendChild(E.hi);
      E.names = mk('g', 'stv-names'); gMid.appendChild(E.names);
      E.read = mk('g', 'stv-read'); gMid.appendChild(E.read);
      // column: soil, wet front, puddle, glass
      C.top = C.y0 + Math.round((C.y1 - C.y0) * 0.2);   // head room in the glass for the puddle
      var cp = mk('clipPath', null, { id: 'stv-colclip' }); cp.appendChild(mk('rect', null, { x: C.x, y: C.y0, width: C.w, height: C.y1 - C.y0, rx: 6 })); gMid.appendChild(cp);
      var cg = mk('g', null, { 'clip-path': 'url(#stv-colclip)' }); gMid.appendChild(cg);
      E.soil = mk('rect', 'stv-soil', { x: C.x, y: C.top, width: C.w, height: C.y1 - C.top }); cg.appendChild(E.soil);
      E.spk = mk('rect', null, { x: C.x, y: C.top, width: C.w, height: C.y1 - C.top, fill: 'url(#stv-speck)' }); cg.appendChild(E.spk);
      E.wet = mk('rect', 'stv-wet', { x: C.x, y: C.top, width: C.w, height: 0 }); cg.appendChild(E.wet);
      E.pud = mk('rect', 'stv-pud', { x: C.x, y: C.top, width: C.w, height: 0 }); cg.appendChild(E.pud);
      gMid.appendChild(mk('rect', 'stv-glass', { x: C.x, y: C.y0, width: C.w, height: C.y1 - C.y0, rx: 6, fill: 'url(#stv-glass)' }));
      E.drip = mk('path', 'stv-dripl', { d: 'M' + r1(C.x + C.w / 2) + ' ' + r1(C.y1 + 8) + ' V' + r1(bk.y0 + 4) }); gMid.appendChild(E.drip);
      E.bkw = mk('rect', 'stv-bkw', { x: bk.x + 2, y: bk.y1, width: bk.w - 4, height: 0 }); gMid.appendChild(E.bkw);
      // the can and its stream
      E.can = mk('g', 'stv-can'); E.can.innerHTML = '<path fill="none" stroke="#2F5F78" stroke-width="3.4" d="M-25 -10C-36 -8 -36 10 -24 8"/><path class="stv-can-h" d="M-22 -14 C-22 -30 0 -30 2 -14"/><path fill="#3B7A98" d="M3 2L22 -15L25.5 -11.5L5 9Z"/><path class="stv-can-b" d="M-26 -14 H6 L4 12 H-24 Z"/><path fill="#fff" opacity=".28" d="M-22 -12H-14L-13 10H-20Z"/><path fill="#2F5F78" d="M-26.4 -16H6.4V-12.6H-26.2ZM-24.4 9H4.4L4 12.6H-24Z"/><path class="stv-can-r" d="M20 -18L29 -9.6L26 -8L18.6 -15Z"/>';
      gMid.appendChild(E.can);
      E.stream = mk('path', 'stv-stream'); gMid.appendChild(E.stream);
      // the lens: grains made once at fixed spots; a count of each kind is shown
      var lc = mk('clipPath', null, { id: 'stv-lensclip' }); lc.appendChild(mk('circle', null, { cx: L.x, cy: L.y, r: L.r - 3 })); gMid.appendChild(lc);
      var lg = mk('g', null, { 'clip-path': 'url(#stv-lensclip)' }); gMid.appendChild(lg);
      lg.appendChild(mk('circle', 'stv-lensbg', { cx: L.x, cy: L.y, r: L.r }));
      E.silt = []; E.clay = []; E.sand = [];
      var cg2 = mk('g'), sg = mk('g'), sa = mk('g'); lg.appendChild(cg2); lg.appendChild(sg); lg.appendChild(sa);
      var k = L.r / 100;
      for(var i = 0; i < 160; i++){ var a = hash(i, 11) * Math.PI * 2, rr = Math.sqrt(hash(i, 12)) * (L.r - 4), x = L.x + Math.cos(a) * rr, y = L.y + Math.sin(a) * rr;
        var fl = mk('rect', 'stv-gc is-off', { x: r1(x - 2.4 * k * 1.6), y: r1(y - 0.6), width: r1(4.8 * k * 1.6), height: 1.4, transform: 'rotate(' + Math.round(hash(i, 13) * 180) + ' ' + r1(x) + ' ' + r1(y) + ')' }); cg2.appendChild(fl); E.clay.push(fl); }
      for(i = 0; i < 110; i++){ var a2 = hash(i, 21) * Math.PI * 2, rr2 = Math.sqrt(hash(i, 22)) * (L.r - 5); var d = mk('circle', 'stv-gs is-off', { cx: r1(L.x + Math.cos(a2) * rr2), cy: r1(L.y + Math.sin(a2) * rr2), r: r1(Math.max(1.6, 2.6 * k * 1.3)) }); sg.appendChild(d); E.silt.push(d); }
      // sand: up to 16 big rounded grains packed on a loose hex grid
      var sr = L.r * 0.18, spots = [];
      for(var yy = -0.95; yy <= 0.95; yy += 0.38) for(var xx = -0.95; xx <= 0.95; xx += 0.38){ var ox = xx + (Math.round((yy + 0.95) / 0.38) % 2 ? 0.19 : 0); if(ox * ox + yy * yy < 0.66) spots.push([ox, yy]); }
      spots.sort(function(p, q){ return hash(p[0] * 9 + p[1] * 3, 5) - hash(q[0] * 9 + q[1] * 3, 5); });
      spots.slice(0, 16).forEach(function(p, j){ var x = L.x + p[0] * L.r, y = L.y + p[1] * L.r, rr3 = sr * (0.85 + hash(j, 7) * 0.3);
        var gpath = mk('path', 'stv-gsand is-off', { d: 'M' + r1(x - rr3) + ' ' + r1(y) + ' C' + r1(x - rr3) + ' ' + r1(y - rr3 * 0.9) + ' ' + r1(x + rr3 * 0.6) + ' ' + r1(y - rr3 * 1.05) + ' ' + r1(x + rr3) + ' ' + r1(y - rr3 * 0.2) + ' C' + r1(x + rr3 * 1.05) + ' ' + r1(y + rr3 * 0.8) + ' ' + r1(x - rr3 * 0.4) + ' ' + r1(y + rr3 * 1.02) + ' ' + r1(x - rr3) + ' ' + r1(y) + 'Z' }); sa.appendChild(gpath); E.sand.push(gpath); });
      gMid.appendChild(mk('circle', 'stv-lensrim', { cx: L.x, cy: L.y, r: L.r }));
      E.lensT = mk('g'); gMid.appendChild(E.lensT);
      E.lead = mk('path', 'stv-lead'); gMid.insertBefore(E.lead, gMid.firstChild);
      // pills
      E.pills = mk('g'); gTop.appendChild(E.pills);
    }
    /* how many of each grain the lens shows: sand by area (16 = all sand), silt and clay by number */
    function grainCounts(p){ return { sand: Math.round(p[0] / 100 * 16), silt: Math.round(p[1] / 100 * 110), clay: Math.round(p[2] / 100 * 160) }; }
    function paintTexture(){
      var id = cls(), p = st.pt, P = G.xy(p[0], p[1], p[2]), C = G.col, L = G.lens, bk = G.bk, f = G.f;
      if(E.hiId !== id){ E.hiId = id; E.hi.setAttribute('d', polyD(id)); }
      // class names inside their regions; a name that does not fit its region (a phone) is left to the knob's tag.
      // What depends only on the layout is worked out once per layout (G.names); the knob, the cue and the pills move.
      if(!G.names){ var TB = tickBoxes(); G.names = Object.keys(S.POLYS).map(function(cid){
        var c = LABP[cid], q = G.xy(c[0], c[1], c[2]), lines0 = wrapName(SHORT[cid]), fs = f.name, w0 = Math.max.apply(null, lines0.map(function(l){ return tw(l, fs, 800); })) + 4, h0 = lines0.length * fs * 1.1 + fs * 0.4;
        var fits = [[-w0 / 2, -h0 / 2], [w0 / 2, -h0 / 2], [-w0 / 2, h0 / 2], [w0 / 2, h0 / 2]].every(function(o){ var r = G.inv(q[0] + o[0], q[1] + o[1]); return S.classify.apply(null, snap(r)) === cid && r[0] >= -0.5 && r[1] >= -0.5 && r[2] >= -0.5; });
        var hitT = TB.some(function(b){ return !(q[0] + w0 / 2 + 4 < b[0] || q[0] - w0 / 2 - 4 > b[2] || q[1] + h0 / 2 + 4 < b[1] || q[1] - h0 / 2 - 4 > b[3]); });
        return { cid: cid, q: q, w0: w0, h0: h0, lines: lines0, fs: fs, ok: fits && !hitT }; }); }
      var PB = pillBoxes(p), show = G.names.filter(function(n){
        var q = n.q, w0 = n.w0, h0 = n.h0;
        if(!n.ok) return false;
        if(Math.abs(q[0] - P[0]) < w0 / 2 + 18 && Math.abs(q[1] - P[1]) < h0 / 2 + 18) return false;   // under the knob: its tag names it
        if(underCue(q[0] - w0 / 2, q[1] - h0 / 2, q[0] + w0 / 2, q[1] + h0 / 2)) return false;          // under the first visit cue
        return !PB.some(function(b){ return !(q[0] + w0 / 2 + 4 < b[0] || q[0] - w0 / 2 - 4 > b[2] || q[1] + h0 / 2 + 4 < b[1] || q[1] - h0 / 2 - 4 > b[3]); });   // a value pill is there
      }), nkey = show.map(function(n){ return n.cid; }).join(',') + '|' + id;
      if(nkey !== E.nkey){ E.nkey = nkey;
        E.names.innerHTML = show.map(function(n){ var q = n.q, fs = n.fs; return '<text class="stv-name' + (n.cid === id ? ' is-on' : '') + '" x="' + r1(q[0]) + '" y="' + r1(q[1] - (n.lines.length - 1) * fs * 0.55 + fs * 0.35) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + n.lines.map(function(l, i){ return '<tspan x="' + r1(q[0]) + '" dy="' + (i ? r1(fs * 1.1) : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>'; }).join(''); }
      // the three reading lines and their values where they meet the sides
      var toClay = G.xy(100 - p[2], 0, p[2]), toSilt = G.xy(0, p[1], 100 - p[1]), toSand = G.xy(p[0], 100 - p[0], 0), rf = f.small;
      var rkey = p.join('/') + (cue.active() ? 'c' : '');
      if(rkey !== E.rkey){ E.rkey = rkey;
        // the three lines move by their attributes; the pills are new text; the ticks and axis names only change when
        // the point crosses a tick or a side's middle (perf, review should fix 10)
        if(!E.rl){ E.read.innerHTML = '<path class="stv-rl is-clay"/><path class="stv-rl is-silt"/><path class="stv-rl is-sand"/><g></g><g></g>'; E.rl = E.read.childNodes; }
        var m0 = 'M' + r1(P[0]) + ' ' + r1(P[1]) + 'L';
        E.rl[0].setAttribute('d', m0 + r1(toClay[0]) + ' ' + r1(toClay[1])); E.rl[1].setAttribute('d', m0 + r1(toSilt[0]) + ' ' + r1(toSilt[1])); E.rl[2].setAttribute('d', m0 + r1(toSand[0]) + ' ' + r1(toSand[1]));
        E.rl[3].innerHTML = pill(toClay[0] - 6, toClay[1], p[2] + '% clay', 'is-clay', rf, 'end') + pill(toSilt[0] + 6, toSilt[1], p[1] + '% silt', 'is-silt', rf, 'start') + pill(toSand[0], toSand[1] + rf + 26, p[0] + '% sand', 'is-sand', rf);
        var ax = axisNames(p); if(ax !== E.ax){ E.ax = ax; E.rl[4].innerHTML = ax; } }
      // the soil in the column, the grains in the lens
      var mx = mix(p); if(mx !== E.mix){ E.mix = mx; E.soil.setAttribute('style', 'fill:' + mx); }
      var n = grainCounts(p), was = E.grains || { sand: 0, silt: 0, clay: 0 };
      // only the grains whose state changes are touched
      ['sand', 'silt', 'clay'].forEach(function(k){ var a = Math.min(was[k], n[k]), b = Math.max(was[k], n[k]); for(var i = a; i < b; i++) E[k][i].classList.toggle('is-off', i >= n[k]); });
      E.grains = n; G.lensDrawn = n;
      if(!E.leadOn){ E.leadOn = 1; E.lead.setAttribute('d', 'M' + r1(C.x + C.w) + ' ' + r1((C.y0 + C.y1) / 2) + ' L' + r1(L.x - L.r * 0.96) + ' ' + r1(L.y)); }
      if(!E.lensT.childNodes.length) E.lensT.innerHTML = T_(L.x, L.y - L.r - 10, 'Seen up close', 'stv-cap', 'middle', f.small);
      paintWater();
      // cause line
      var name = S.nameOf(id), w = waterWords(id);
      if(st.take && run && run.ph >= 3) cause.take(takeaway(id));
      else cause.set([{ t: p[0] + '% sand, ' + p[1] + '% silt, ' + p[2] + '% clay', role: 'mix' }, { t: name, role: 'cls' }, { t: w, role: 'water' }]);
      live.textContent = cause.text();
    }
    /* the three axis names, each at the far end of its side from its value pill */
    function axisNames(p){
      var A = G.xy(100, 0, 0), Bv = G.xy(0, 100, 0), Cv = G.xy(0, 0, 100), af = G.f.lab, tf = G.f.small, off = G.phone ? 44 : 54;
      var mid = function(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      // the axis name sits between two ticks, at the end of its side away from its value pill
      var tc = p[2] > 50 ? 0.3 : 0.7, ts = p[1] < 50 ? 0.3 : 0.7, tb = p[0] > 50 ? 0.7 : 0.3;
      var tk = [];
      for(var k = 20; k < 100; k += 20){
        var cl0 = G.xy(100 - k, 0, k), si0 = G.xy(0, k, 100 - k), sa0 = G.xy(k, 100 - k, 0);
        if(Math.abs(p[2] - k) >= 10 && Math.abs(tc * 100 - k) > 6) tk.push(T_(cl0[0] - 7, cl0[1] + 4, String(k), 'stv-tk is-clay', 'end', tf));
        if(Math.abs(p[1] - k) >= 10 && Math.abs((1 - ts) * 100 - k) > 6) tk.push(T_(si0[0] + 7, si0[1] + 4, String(k), 'stv-tk is-silt', 'start', tf));
        if(Math.abs(p[0] - k) >= 10 && !underCue(sa0[0] - 10, sa0[1] + 6, sa0[0] + 10, sa0[1] + tf + 8)) tk.push(T_(sa0[0], sa0[1] + tf + 6, String(k), 'stv-tk is-sand', 'middle', tf));
      }
      var cm = mid(A, Cv, tc), sm = mid(Bv, Cv, ts), bm = mid(A, Bv, tb);
      return '<text class="stv-ax is-clay" transform="translate(' + r1(cm[0] - off * 0.866) + ' ' + r1(cm[1] - off * 0.5) + ') rotate(-60)" text-anchor="middle" style="font-size:' + af + 'px">Clay % →</text>' +
        '<text class="stv-ax is-silt" transform="translate(' + r1(sm[0] + off * 0.866) + ' ' + r1(sm[1] - off * 0.5) + ') rotate(60)" text-anchor="middle" style="font-size:' + af + 'px">← Silt %</text>' +
        T_(bm[0], bm[1] + tf + af + 20, '← Sand %', 'stv-ax is-sand', 'middle', af) + tk.join('');
    }
    /* the clay and silt tick numbers' boxes (outside the two upper sides) */
    function tickBoxes(){
      var tf = G.f.small, out = [];
      for(var k = 20; k < 100; k += 20){ var a = G.xy(100 - k, 0, k), b = G.xy(0, k, 100 - k), w = tw(String(k), tf, 800);
        out.push([a[0] - 7 - w, a[1] - tf, a[0] - 7, a[1] + 4], [b[0] + 7, b[1] - tf, b[0] + 7 + w, b[1] + 4]); }
      return out;
    }
    /* the three value pills' boxes (as pill() places them, kept inside the stage) */
    function pillBoxes(p){
      var rf = G.f.small, h = rf + 11, out = [];
      [[G.xy(100 - p[2], 0, p[2]), p[2] + '% clay', 'end', -6, 0], [G.xy(0, p[1], 100 - p[1]), p[1] + '% silt', 'start', 6, 0], [G.xy(p[0], 100 - p[0], 0), p[0] + '% sand', 'middle', 0, rf + 26]].forEach(function(q){
        var w = tw(q[1], rf, 900) + 16, x = q[0][0] + q[3], x0 = q[2] === 'end' ? x - w : q[2] === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4);
        out.push([x0, q[0][1] + q[4] - h / 2, x0 + w, q[0][1] + q[4] + h / 2]); });
      return out;
    }
    /* the first visit cue's box (picture units): a name or tick under it waits until the cue goes */
    function underCue(x0, y0, x1, y1){
      if(!cue.active() || st.tab !== 'texture') return false;
      var p = G.xy(st.pt[0], st.pt[1], st.pt[2]), w = tw('Drag the point', 15, 800) + 60, b = [p[0] - w / 2 - 4, p[1] + 24, p[0] + w / 2 + 4, p[1] + 82];
      return !(x1 < b[0] || x0 > b[2] || y1 < b[1] || y0 > b[3]);
    }
    var LABP = { 'sand': [91, 5, 4], 'loamy-sand': [81, 13, 6], 'sandy-loam': [64, 25, 11], 'loam': [41, 40, 19], 'silt-loam': [22, 64, 14], 'silt': [6, 88, 6], 'sandy-clay-loam': [59, 13, 28], 'clay-loam': [32, 34, 34], 'silty-clay-loam': [9, 58, 33], 'sandy-clay': [52, 7, 41], 'silty-clay': [7, 45, 48], 'clay': [22, 20, 58] };
    function wrapName(n){ var w = n.split(' '); if(w.length < 2) return [n]; if(w.length === 2) return w; return [w[0] + ' ' + w[1], w[2]]; }
    var SHORT = { 'sand': 'Sand', 'loamy-sand': 'Loamy sand', 'sandy-loam': 'Sandy loam', 'loam': 'Loam', 'silt-loam': 'Silt loam', 'silt': 'Silt', 'sandy-clay-loam': 'Sandy clay loam', 'clay-loam': 'Clay loam', 'silty-clay-loam': 'Silty clay loam', 'sandy-clay': 'Sandy clay', 'silty-clay': 'Silty clay', 'clay': 'Clay' };
    /* words from the class table, never from the animation: drainage against a loam, water kept after draining */
    function waterWords(id){ var k = S.drainVsLoam(id), held = Math.min(POUR, fcOf(id)) / POUR; return (k === 0 ? 'drains fast' : k === 2 ? 'drains slowly' : 'drains well') + ', keeps ' + (held >= 0.995 ? 'all' : Math.round(held * 100) + '%') + (G && G.W <= 400 ? '' : ' of the water'); }
    function takeaway(id){
      var k = S.drainVsLoam(id);
      if(k === 0) return 'Big sand grains leave big pores: water rushes through, and the soil keeps little of it.';
      if(k === 2) return 'Clay holds the most water but lets it through the slowest: tiny pores, and lots of them.';
      return 'A loam balances the three: it drains well and still keeps most of the water for roots.';
    }
    function paintWater(){
      if(!E.wet) return;
      var C = G.col, bk = G.bk, w = waterNow(), top = C.top, H0 = C.y1 - top;
      // the puddle stands above the soil (in the glass's head room), the wet front goes down from the top
      var pudH = (top - C.y0) * 0.85 * (w.pud / POUR);
      E.pud.setAttribute('y', r1(top - pudH)); E.pud.setAttribute('height', r1(pudH));
      E.wet.setAttribute('height', r1(H0 * w.front));
      E.stream.setAttribute('d', w.stream ? 'M' + r1(G.can.x + 24) + ' ' + r1(G.can.y - 12) + ' Q' + r1(G.can.x + 30) + ' ' + r1(G.can.y + 6) + ' ' + r1(C.x + C.w / 2 + 4) + ' ' + r1(top - pudH) : '');
      E.can.setAttribute('transform', 'translate(' + r1(G.can.x) + ' ' + r1(G.can.y) + ') rotate(' + (w.stream ? 28 : 0) + ')');
      E.drip.classList.toggle('is-on', !!w.drip);
      var bH = (bk.y1 - bk.y0 - 4) * (w.bk / POUR);
      E.bkw.setAttribute('y', r1(bk.y1 - bH)); E.bkw.setAttribute('height', r1(Math.max(0, bH)));
      G.waterDrawn = { pud: w.pud, front: w.front, bk: w.bk, done: w.done };
      // result pills only once the picture shows the result
      var out = [], f = G.f.small;
      var px = G.pillX[0], room = G.pillX[1] - px;
      function fit(a, b){ return tw(a, f, 900) + 16 <= room ? a : b; }
      if(w.done && run){
        var held = run.held / POUR;
        out.push(pill(px, C.top + (C.y1 - C.top) * 0.35, 'Keeps ' + (held >= 0.995 ? 'all' : Math.round(held * 100) + '%'), 'is-held', f, 'start'));
        out.push(pill(Math.max(px, bk.x + bk.w + 8), (bk.y0 + bk.y1) / 2, run.drain > 0.0005 ? fit(Math.round(run.drain / POUR * 100) + '% drained', Math.round(run.drain / POUR * 100) + '% out') : fit('None drained', 'None out'), 'is-drain', f, 'start'));
      } else if(!run) out.push(pill(G.can.x + 34, G.can.y - 14, 'Water', 'is-ask', f, 'start'));
      else out.push(pill(px, C.top + (C.y1 - C.top) * 0.35, fit('Soaks in ' + rateTxt(run.id) + ' (sped up)', fit(rateTxt(run.id) + ' (sped up)', rateTxt(run.id))), 'is-rate', f, 'start'));
      E.pills.innerHTML = out.join('');
      clampPills();
    }
    function rateTxt(id){ var v = S.INFIL[id]; return (v >= 1 ? String(v) : String(v).replace(/^0/, '0')) + ' cm/hr'; }
    /* a pill that would leave the stage moves inside it */
    function clampPills(){
      [].forEach.call(E.pills.querySelectorAll('.stv-pill'), function(g){
        var r = g.querySelector('rect'), x = +r.getAttribute('x'), w = +r.getAttribute('width'), over = x + w - (G.W - 6);
        if(over > 0) g.setAttribute('transform', 'translate(' + r1(-over) + ' 0)');
      });
    }

    /* ---------------------------------------------------- Horizons */
    function hzAt(cm){ for(var i = 0; i < DEPTHS.length; i++) if(cm < DEPTHS[i].d1) return DEPTHS[i]; return DEPTHS[DEPTHS.length - 1]; }
    function hzName(id){ return S.HORIZONS.filter(function(h){ return h.id === id; })[0].name; }
    var A = window.LevlFx.art;
    function drawHorizonsStatic(){
      var W = G.W, H = G.H, out = [], s0 = G.surf, ph = G.phone;
      out.push('<rect x="0" y="0" width="' + W + '" height="' + (s0 + 4) + '" fill="url(#stv-sky)"/>');
      // the hill's skyline behind, the road at the foot of the cut
      out.push(A.sun(W * 0.93, s0 * 0.34, ph ? 9 : 13, { glow: 3 }), A.cloud(W * 0.4, s0 * 0.5, ph ? 50 : 84, { i: 1, op: 0.9 }), A.cloud(W * 0.7, s0 * 0.4, ph ? 40 : 64, { i: 3, op: 0.8 }));
      out.push('<path class="stv-hill" opacity=".6" d="' + A.ridge(-10, W + 10, s0, 40, 9, 4, s0 + 2, 1) + '"/><path class="stv-hill" d="M0 ' + r1(s0 - 6) + ' C' + r1(W * 0.25) + ' ' + r1(s0 - 26) + ' ' + r1(W * 0.6) + ' ' + r1(s0 - 18) + ' ' + W + ' ' + r1(s0 - 34) + ' V' + r1(s0 + 2) + ' H0Z"/>');
      // layers, each drawn as what it is
      DEPTHS.forEach(function(z){
        var y0 = G.dy(z.d0), y1 = G.dy(z.d1);
        // each layer's top edge waves a little (its mean is the depth on the ruler), and it darkens downward
        var amp = z.d0 === 0 ? 0 : Math.min(ph ? 2.5 : 4, (y1 - y0) * 0.16), d = 'M0 ' + r1(y0), st0 = W / 26; for(var q = 0; q <= 26; q++) d += 'L' + r1(q * st0) + ' ' + r1(y0 + amp * (Math.sin(q * 1.7 + z.d0) * 0.6 + (hash(q, z.d0 + 1) - 0.5)));
        out.push('<path class="stv-hz is-' + z.id + '" d="' + d + 'V' + r1(y1 + 6) + 'H0Z"/><path fill="url(#stv-deep)" d="' + d + 'V' + r1(y1 + 6) + 'H0Z"/>');
        var n = Math.round(W / (ph ? 22 : 16));
        for(var i = 0; i < n; i++){
          var x = hash(i, z.d0 + 3) * W, y = y0 + 3 + hash(i, z.d0 + 7) * Math.max(2, y1 - y0 - 6);
          if(z.id === 'O') out.push('<ellipse class="stv-leaf" cx="' + r1(x) + '" cy="' + r1(y) + '" rx="4.5" ry="1.6" transform="rotate(' + Math.round(hash(i, 2) * 160) + ' ' + r1(x) + ' ' + r1(y) + ')"/>');
          else if(z.id === 'A' || z.id === 'E') out.push('<circle class="stv-dot is-' + z.id + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(0.8 + hash(i, 9) * 1.3) + '"/>');
          else if(z.id === 'B'){ if(i % 2) out.push('<ellipse class="stv-mottle" cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(3 + hash(i, 4) * 5) + '" ry="' + r1(1.6 + hash(i, 5) * 2) + '"/>'); }
          else if(z.id === 'C'){ var sz = (5 + hash(i, 6) * 12) * (0.55 + 0.75 * (y - y0) / (y1 - y0)); out.push('<g transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + Math.round(hash(i, 8) * 60 - 30) + ')"><path fill="#5E584C" d="M0 0l' + r1(sz) + ' ' + r1(-sz * 0.5) + 'l' + r1(sz * 0.8) + ' ' + r1(sz * 0.6) + 'l' + r1(-sz * 0.5) + ' ' + r1(sz * 0.8) + 'l' + r1(-sz * 1.1) + ' ' + r1(-sz * 0.2) + 'Z"/><path fill="#A59D8B" d="M0 0l' + r1(sz) + ' ' + r1(-sz * 0.5) + 'l' + r1(sz * 0.8) + ' ' + r1(sz * 0.6) + 'l' + r1(-sz * 0.9) + ' ' + r1(sz * 0.12) + 'Z"/></g>'); }
        }
        if(z.id === 'R'){ // solid rock: long cracks and a few big faces, some lighter
          var bw = ph ? 84 : 150; for(var c = -1; c < W / bw + 1; c++){ var cx = c * bw + hash(c + 9, 1) * bw * 0.35, nx = (c + 1) * bw + hash(c + 10, 1) * bw * 0.35, sk = 14 * (hash(c + 3, 4) - 0.5) + 10, my = (y0 + y1) / 2 + (hash(c + 5, 6) - 0.5) * (y1 - y0) * 0.4;
            out.push('<path fill="#fff" opacity="' + (0.03 + hash(c + 4, 5) * 0.1).toFixed(2) + '" d="M' + r1(cx) + ' ' + r1(y0 + 5) + 'L' + r1(nx) + ' ' + r1(y0 + 5) + 'L' + r1(nx - sk) + ' ' + r1(my) + 'L' + r1(cx + sk) + ' ' + r1(my + 5) + 'Z"/><path class="stv-crack" d="M' + r1(cx) + ' ' + r1(y0 + 3) + 'l' + r1(sk * 0.8) + ' ' + r1((my - y0) * 0.5) + 'l' + r1(-sk * 0.5) + ' ' + r1((my - y0) * 0.45) + 'l' + r1(sk) + ' ' + r1((y1 - my) * 0.9) + 'M' + r1(cx + sk * 0.3) + ' ' + r1(my) + 'l' + r1(bw * 0.3) + ' ' + r1(-4) + 'l' + r1(bw * 0.3) + ' 6"/>'); } }
      });
      // roots from the grass and the tree, worms in the topsoil
      var tx = W * (ph ? 0.2 : 0.16), ty = s0;
      out.push('<path class="stv-root" d="M' + r1(tx) + ' ' + r1(ty) + ' C' + r1(tx - 10) + ' ' + r1(G.dy(20)) + ' ' + r1(tx + 26) + ' ' + r1(G.dy(50)) + ' ' + r1(tx + 14) + ' ' + r1(G.dy(85)) + ' M' + r1(tx) + ' ' + r1(ty) + ' C' + r1(tx + 30) + ' ' + r1(G.dy(15)) + ' ' + r1(tx + 50) + ' ' + r1(G.dy(28)) + ' ' + r1(tx + 70) + ' ' + r1(G.dy(40)) + ' M' + r1(tx) + ' ' + r1(ty) + ' C' + r1(tx - 30) + ' ' + r1(G.dy(18)) + ' ' + r1(tx - 34) + ' ' + r1(G.dy(36)) + ' ' + r1(tx - 52) + ' ' + r1(G.dy(48)) + '"/>');
      for(var g = 0; g < 9; g++){ var gx = W * (0.36 + g * 0.07) + hash(g, 8) * 10; out.push('<path class="stv-groot" d="M' + r1(gx) + ' ' + r1(s0) + ' q' + r1(-3 + hash(g, 3) * 6) + ' ' + r1(G.dy(10) - s0) + ' ' + r1(-2 + hash(g, 4) * 4) + ' ' + r1(G.dy(22) - s0) + '"/>'); }
      [[0.42, 16], [0.78, 22], [0.3, 25]].forEach(function(w){ var wx = W * w[0], wy = G.dy(w[1]); out.push('<g transform="translate(' + r1(wx) + ' ' + r1(wy) + ')"><g class="fx-sway" style="--fx-d:2.4s;--fx-l:-' + w[0] * 5 + 's"><path fill="none" stroke="#3A241A" stroke-opacity=".5" stroke-width="7" stroke-linecap="round" d="M-3 1c5 -4 9 4 14 0s9 4 16 0"/><path class="stv-worm" d="M0 0 c5 -4 9 4 14 0 s9 4 13 0"/></g></g>'); });
      // the grass line and a tree on top
      out.push('<rect class="stv-grass" x="0" y="' + r1(s0 - 3) + '" width="' + W + '" height="5"/>');
      out.push(A.grass(0, W, s0 + 1, ph ? 10 : 14, Math.round(W / 6), 5));
      // rain soaking in: water carries minerals down from the top layers to B
      out.push('<path class="fx-flow stv-seep" style="--fx-d:2.6s;--fx-x:-26px" d="' + [0.28, 0.46, 0.56, 0.78, 0.88].map(function(q, i){ return 'M' + r1(W * q + 9) + ' ' + r1(G.dy(8)) + 'q' + (i % 2 ? 5 : -5) + ' ' + r1((G.dy(90) - G.dy(8)) * 0.5) + ' 0 ' + r1(G.dy(90) - G.dy(8)); }).join('') + '"/>');
      out.push(A.tree(tx, s0 + 2, Math.min(s0 - 4, ph ? 60 : 92), 'oak', 1, 2), A.tree(tx + W * 0.09, s0 + 1, Math.min(s0 - 8, ph ? 40 : 58), 'pine', 1, 4));
      // the ruler on the left
      var rx = G.ruler; out.push('<rect class="stv-ruler" x="' + (rx - (ph ? 26 : 34)) + '" y="' + r1(s0) + '" width="' + (ph ? 26 : 34) + '" height="' + r1(G.cutB - s0) + '"/>');
      for(var cm = 0; cm <= 200; cm += 10){ var y = G.dy(cm), big = cm % 50 === 0; out.push('<line class="stv-rt" x1="' + (rx - (big ? 10 : 5)) + '" x2="' + rx + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>'); if(big && cm > 0) out.push(T_(rx - 12, y + 4, String(cm), 'stv-rtt', 'end', G.f.small)); }
      out.push(T_(rx - (ph ? 13 : 17), s0 - 8, 'cm', 'stv-rtt', 'middle', G.f.small));
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.hzHi = mk('rect', 'stv-hzhi', { x: G.ruler, width: G.W - G.ruler, y: 0, height: 0 }); gMid.appendChild(E.hzHi);
      E.letters = mk('g'); gMid.appendChild(E.letters);
      E.hole = mk('rect', 'stv-hole'); gMid.appendChild(E.hole);
      E.tool = mk('g', 'stv-corer'); gMid.appendChild(E.tool);
      E.card = mk('g', 'stv-card'); gTop.appendChild(E.card);
    }
    function paintHorizons(){
      // the horizon is read at the depth as printed (whole cm), so the tag, the card and the cause line agree at a boundary
      var d = st.depth, x = G.corerX, s0 = G.surf, y = G.dy(d), z = hzAt(Math.round(d)), f = G.f;
      // the corer: a T handle, the tube down to the depth
      // the corer: a T handle above the ground, its tube down to the tip (the knob)
      var tubeTop = s0 - (G.phone ? 40 : 48);
      E.hole.setAttribute('x', r1(x - 7)); E.hole.setAttribute('y', r1(s0)); E.hole.setAttribute('width', 14); E.hole.setAttribute('height', r1(Math.max(0, y - s0)));
      E.tool.innerHTML = '<rect class="stv-tube" x="' + r1(x - 5) + '" y="' + r1(tubeTop) + '" width="10" height="' + r1(Math.max(4, y - tubeTop)) + '" rx="2"/><path class="stv-tip" d="M' + r1(x - 5) + ' ' + r1(y - 2) + ' L' + r1(x) + ' ' + r1(y + 6) + ' L' + r1(x + 5) + ' ' + r1(y - 2) + 'Z"/><rect class="stv-thandle" x="' + r1(x - 24) + '" y="' + r1(tubeTop - 8) + '" width="48" height="9" rx="4.5"/>';
      // horizons reached so far: their letter on the ruler side
      var reached = DEPTHS.filter(function(h){ return st.maxDepth > h.d0 + 0.5 || (h.d0 === 0 && st.maxDepth > 0.5); });
      E.letters.innerHTML = reached.map(function(h){ var ym = (G.dy(h.d0) + G.dy(h.d1)) / 2; return T_(G.ruler + 10, ym + f.lab * 0.36, h.id, 'stv-hzl is-' + h.id + (h.id === z.id && d > 0.5 ? ' is-on' : ''), 'start', f.lab + 1); }).join('');
      var at = d > 0.5;
      E.hzHi.setAttribute('y', at ? r1(G.dy(z.d0)) : 0); E.hzHi.setAttribute('height', at ? r1(G.dy(z.d1) - G.dy(z.d0)) : 0);
      // the card beside the corer: the horizon's name and what is in it (or the start)
      // right of the corer when there is room; else left of it, past the knob's depth tag
      var cw = Math.min(G.phone ? 190 : 250, G.W - x - 30), left = cw < 150;
      if(left) cw = Math.min(G.phone ? 190 : 250, x - 96 - G.ruler - 30);
      var cx = left ? x - 96 - cw : x + 26, title = at ? hzName(z.id) : 'At the surface', body = at ? HZ_IN[z.id] : 'Drag the corer down into the soil', bl = wrapText(body, cw - 20, f.small), ch = 16 + f.lab + 6 + bl.length * (f.small * 1.8) + 8;
      var cy = clamp(y - ch / 2, s0 + 4, G.H - ch - 6);
      E.card.innerHTML = '<rect x="' + r1(cx) + '" y="' + r1(cy) + '" width="' + r1(cw) + '" height="' + r1(ch) + '" rx="10" class="stv-cardbox' + (at ? ' is-' + z.id : '') + '"/>' + T_(cx + 10, cy + 10 + f.lab, title, 'stv-cardt', 'start', f.lab) + bl.map(function(l, i){ return T_(cx + 10, cy + 16 + f.lab + 6 + f.small + i * f.small * 1.8 - 2, l, 'stv-cardb', 'start', f.small); }).join('');
      G.cardH = { y0: cy, y1: cy + ch, x0: cx, x1: cx + cw };
      if(st.take) cause.take('Soil forms from the top down: living things build the top layers, water carries minerals down, and weathering breaks up the rock below.');
      else if(!at) cause.set([{ t: 'Surface', role: 'n' }, { t: 'Drag the corer down', role: 'n' }]);
      else cause.set([{ t: Math.round(d) + ' cm down', role: 'n' }, { t: hzName(z.id), role: 'hz-' + z.id }, { t: HZ_SAY[z.id], role: 'hz-' + z.id }]);
      live.textContent = cause.text();
    }
    function wrapText(t, w, fs){ var words = t.split(' '), out = [], cur = ''; words.forEach(function(wd){ var tryS = cur ? cur + ' ' + wd : wd; if(tw(tryS, fs, 700) > w && cur){ out.push(cur); cur = wd; } else cur = tryS; }); if(cur) out.push(cur); return out; }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; E = {}; defsOnce(); if(st.tab === 'texture') drawTextureStatic(); else drawHorizonsStatic(); }
      var tex = st.tab === 'texture';
      knob.hide(!tex); chipTaps.forEach(function(t){ t.el.hidden = !tex; }); corer.hide(tex);
      if(tex) paintTexture(); else paintHorizons();
      if(cue.active()) cue.place();
    }
    function placeControls(){
      G.chips.forEach(function(c, i){ chipTaps[i].place(c.box); });
      corer.place([G.corerX, G.surf, G.corerX, G.dy(200)]);   // the knob is the corer's tip
      knob.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); svgFg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      placeControls();
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'texture' ? [
        { id: 'knob', text: 'Drag the point on the triangle: the three lines show its sand, silt and clay, and they always add up to 100%.', target: function(){ return knob.knob || knob.el; } },
        { id: 'water', text: 'Let go: the same water is poured on that soil. Watch how fast it soaks in and how much drips out.', target: function(){ var r = G && G.col; if(!r) return sceneBox; var b = sceneBox.getBoundingClientRect(), k = b.width / G.W; return { left: b.left + r.x * k, top: b.top + r.y0 * k, width: r.w * k, height: (r.y1 - r.y0) * k, right: b.left + (r.x + r.w) * k, bottom: b.top + r.y1 * k }; } },
        { id: 'sample', text: 'Or tap a named sample: beach sand, garden loam, pottery clay, river silt.', target: function(){ return chipTaps[0].el; } }]
        : [{ id: 'corer', text: 'Drag the corer down. Each layer (horizon) is named as the corer reaches it.', target: function(){ return corer.el.querySelector('.tk2-knob') || corer.el; } }];
      tour = K.tour({ key: 'apenv-soil-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var id = cls(), rows = S.CLASSES.map(function(c){ var t = S.TABLE[c.id]; return [esc(c.name), String(S.INFIL[c.id]), t.por != null ? Math.round(t.por * 100) + '%' : 'not listed', t.fc != null ? Math.round(t.fc * 100) + '%' : 'not listed']; });
      ref.innerHTML = '<p class="stv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Reading the triangle</h3>' +
        '<p>Each side is one fraction. Read <b>clay</b> along lines parallel to the base (clay rises toward the top corner), <b>sand</b> along lines parallel to the right side (sand rises toward the bottom left) and <b>silt</b> along lines parallel to the left side (silt rises toward the bottom right). The three lines through any point meet there, and their percents always add up to 100. The twelve regions are drawn from the USDA class rules (Soil Survey Manual, 2017), the same rules that name the class. Now: ' + st.pt[0] + '% sand, ' + st.pt[1] + '% silt, ' + st.pt[2] + '% clay, a ' + esc(S.nameOf(id).toLowerCase()) + '.</p>' +
        '<p>Particle sizes (USDA): sand 0.05 to 2 mm, silt 0.002 to 0.05 mm, clay under 0.002 mm. The percents are of the mineral part finer than 2 mm. In the magnifier, sand is shown by the area its grains fill, silt and clay by the number of particles, not to scale.</p>' +
        '<h3 class="ls-title-l">Water</h3>' +
        '<p><b>Porosity</b> is the share of a soil that is pore space; <b>permeability</b> is how easily water moves through it. Clay has more pore space than sand, but its pores are so small that water moves through very slowly and much of it stays held. Each pour is the same water (30% of the column\'s volume). The column keeps up to its water held after draining (field capacity) and the rest drips out. Soaking speeds are sped up for the screen; the rate named is the class\'s typical rate.</p>' +
        T.dataTable(['Class', 'Water enters (cm/hr)', 'Pore space', 'Water held after draining'], rows, 'Typical values by class: class means from Rawls, Brakensiek and Saxton (1982); silt is not in their table (Explore uses 30% held)') +
        '<h3 class="ls-title-l">Horizons</h3>' +
        '<p>From the top: <b>O</b> (leaf litter and humus), <b>A</b> (topsoil: humus mixed with minerals, most roots and organisms), <b>E</b> (eluviation: water leaches clay, iron and nutrients out of it, leaving it pale), <b>B</b> (subsoil: what is leached from above collects here), <b>C</b> (partly weathered parent material), <b>R</b> (bedrock). Not every soil has every horizon: an E horizon is common under forests and often missing under grassland or desert, and depths vary widely. The depths drawn are one typical forest soil.</p>';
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
      if(s.mode() === 'explore' && st.tab === 'texture') { if(cue.show()) paint(); }
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }
    var refT = null, paint0 = paint;
    paint = function(){ paint0(); if(!raf){ clearTimeout(refT); refT = setTimeout(refHtml, 150); } };

    // test hooks (read only, plus set for the sweeps)
    window.__stv = { G: function(){ return G; }, S: function(){ return st; }, run: function(){ return run; }, busy: function(){ return !!raf; }, cls: cls,
      set: function(o){ stopAll(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.pt){ knob.value(enc(o.pt)); setPt(o.pt.slice(), true); }
        if(o.pour){ startPour(); if(o.done && run){ run.ph = 3; cancelAnimationFrame(raf); raf = 0; st.take = !!o.take; } }
        if(o.depth != null){ corer.value(o.depth); st.depth = o.depth; st.maxDepth = Math.max(st.maxDepth, o.depth); st.take = !!o.take; }
        paint(); } };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { if(run && run.ph < 3){ run.ph = 3; } cancelAnimationFrame(raf); raf = 0; stopTour(); hideCue(false); }
      }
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
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      types: [{ value: 'classify', label: 'Read the triangle' }, { value: 'missing', label: 'The missing percent' }, { value: 'porosity', label: 'Porosity and permeability' }, { value: 'horizons', label: 'Soil horizons' }, { value: 'erosion', label: 'Erosion and conservation' }, { value: 'percolation', label: 'Percolation test' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { classify: 'Read the texture triangle', missing: 'Find the missing percent', porosity: 'Water in soil', horizons: 'Soil horizons', erosion: 'Erosion and conservation', percolation: 'A percolation test' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; figure(el, p, {}); },
      onStep: function(s, right, api){ keepFocus(api); api.done = api.done || {}; api.done[s.key] = true; figure(api.fig, api.problem, api.done); },
      refit: function(api){ figure(api.fig, api.problem, api.done || {}); }
    });
  }
  function figure(el, p, done){
    var f = p.figure || {}, phone = (window.innerWidth || 1280) <= 640, W = phone ? 400 : 640, H, inner, label;
    var g = p.givens || {};
    if(f.kind === 'triangle'){
      H = phone ? 380 : 470;
      var known = p.type === 'classify' || (done && done.ans);
      var pt = known ? [g.sand, g.silt, g.clay] : null;
      inner = triangleSvg({ W: W, H: H, pt: pt, cls: done && done['class'] ? g.cls : null, readouts: !!pt }).svg;
      label = 'Soil texture triangle' + (pt ? ' with a point at ' + pt[0] + '% sand, ' + pt[1] + '% silt, ' + pt[2] + '% clay' : '');
    } else if(f.kind === 'profile'){
      H = phone ? 420 : T.figSize(W, 400, { max: 0.8 })[1];
      inner = profileSvg({ W: W, H: H, ask: (f.ask || []).filter(function(id){ var k = f.ask.indexOf(id); return !(done && done['h' + (k + 1)]); }), interactive: false });
      label = 'A soil profile from the O horizon down to bedrock';
    } else if(f.kind === 'ring'){
      if(!phone) W = 440;   // drawn narrower, so the ring fills the stage
      H = phone ? 240 : 230;
      inner = ringSvg(W, H, f, done && done.ans);
      label = 'A percolation test: water in a ring dropping ' + f.drop + ' cm in ' + f.mins + ' minutes';
    } else {
      H = phone ? 400 : T.figSize(W, 270, { max: 0.72 })[1];
      inner = columnsSvg(W, H);
      label = 'Water poured through columns of sand, loam and clay';
    }
    el.innerHTML = '<figure class="st-qfig"><svg class="st-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '"><defs><marker id="st-arrq" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" class="st-arr-h"/></marker></defs>' + inner.replace(/url\(#st-arr\)/g, 'url(#st-arrq)') + '</svg></figure>';
  }
  /* Three columns of soil with water poured on top: drained water in the
     beaker under each (sand most, clay least), the water held in between. */
  function columnsSvg(W, H){
    var out = ['<text class="st-title" x="12" y="22">Same water poured on each</text>'], kinds = [['Sand', [92, 4, 4]], ['Loam', [40, 40, 20]], ['Clay', [15, 25, 60]]];
    var cw = Math.min(160, (W - 60) / 3 - 20), gap = (W - 3 * cw) / 4;
    kinds.forEach(function(k, i){
      var x = gap + i * (cw + gap), y = 46, ch = H * 0.42, P = S.props(k[1][0], k[1][1], k[1][2]);
      out.push('<rect class="st-col-w" x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="6"/>');
      out.push('<g clip-path="none">' + sampleSvg(k[1], x + 3, y + 3, cw - 6, ch - 6).replace(/st-clip/g, 'st-clip' + i) + '</g>');
      var by = y + ch + 14, bh = H - by - 30, fill = bh * Math.min(0.95, 0.2 + P.permeability * 0.8);
      out.push('<path class="st-drip" d="M' + (x + cw / 2) + ' ' + (y + ch) + ' v10"/>');
      out.push('<path class="st-beaker" d="M' + (x + 8) + ' ' + by + ' v' + bh + ' h' + (cw - 16) + ' v-' + bh + '"/><rect class="st-water" x="' + (x + 9) + '" y="' + (by + bh - fill) + '" width="' + (cw - 18) + '" height="' + fill + '"/>');
      out.push('<text class="st-col-t" x="' + (x + cw / 2) + '" y="' + (H - 10) + '" text-anchor="middle">' + k[0] + '</text>');
    });
    return out.join('');
  }
  function ringSvg(W, H, f, solved){
    var x = W / 2 - 70, top = 40, out = ['<text class="st-title" x="12" y="22">Percolation test</text>'];
    out.push('<rect class="st-soilblock" x="20" y="' + (top + 70) + '" width="' + (W - 40) + '" height="' + (H - top - 80) + '" rx="6"/>');
    out.push('<path class="st-ring" d="M' + x + ' ' + top + ' v' + 110 + ' M' + (x + 140) + ' ' + top + ' v' + 110 + '"/>');
    out.push('<rect class="st-water" x="' + (x + 2) + '" y="' + (top + 20) + '" width="136" height="50" opacity=".35"/><rect class="st-water" x="' + (x + 2) + '" y="' + (top + 40) + '" width="136" height="30"/>');
    out.push('<path class="st-dim" d="M' + (x + 156) + ' ' + (top + 20) + ' V' + (top + 40) + '" marker-end="url(#st-arr)"/><text class="st-col-t" x="' + (x + 166) + '" y="' + (top + 34) + '">' + f.drop + ' cm in ' + f.mins + ' min</text>');
    out.push('<text class="st-cap" x="' + (x + 70) + '" y="' + (top + 16) + '" text-anchor="middle">start</text>');
    if(solved) out.push('<text class="st-class" x="' + (x + 70) + '" y="' + (H - 16) + '" text-anchor="middle">' + M.fmt(f.drop / (f.mins / 60), 3) + ' cm/hr</text>');
    return out.join('');
  }
})();
