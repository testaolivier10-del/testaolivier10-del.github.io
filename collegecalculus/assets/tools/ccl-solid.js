/* Small 3D drawing for the Calculus tools: window.CclSolid. SHARED (first: shells-washers-lab; meant for surface-slices-lab, partial-slopes-lab and
   cross-product-lab too). It draws on a 2D canvas and needs no WebGL. A page loads it with "libs": ["ccl-solid"] on its entry in pages.json.
   It holds no numbers of any tool: points go in, a picture comes out. Only turn() touches the page, so the node tests can load the file.

   Coordinates: x to the right, y up, z toward you. A color is [r, g, b].

   VIEW   var V = CclSolid.view({ yaw, pitch, far })     yaw turns about y, pitch looks down from above (radians). far: how strong the
          perspective is, as the distance of the eye in sizes of the picture (0: none; default 6).
     V.fit(points, [x0, y0, x1, y1])   the center and scale that put all points in this box of the canvas -> a fit
     V.use(fit), V.mix(fitA, fitB, t)  set or blend a fit (to move the camera smoothly)
     V.at(p) -> [sx, sy, depth]        where a point lands on the canvas; a larger depth is nearer to you
     V.turn(el, { onTurn(), when(event), limits: [min, max] of the pitch, home: [yaw, pitch] }) -> { stop(), turning() }
                                       drag and arrow keys turn the view (Home goes back)

   SCENE  var S = CclSolid.scene(V); add things; S.paint(ctx). Faces are sorted from back to front (painter's method): cut large faces into
          small ones, and do not let faces cross each other.
     S.face(pts, color, o)             a flat polygon. o: alpha, two (draw both sides; else the side facing away is left out, the front being
                                       the one where the points run counterclockwise), flat (no light), edge (css color), ew (its width), lift
     S.line(a, b, css, width, o)       o: dash, alpha, cap, lift (in world units: draw it over what it touches)
     S.path(pts, css, width, o)        a line through many points
     S.arrow(a, b, css, width, o)      a line with a head at b
     S.dot(p, r, css, line)            a round mark, r in pixels
     S.ring(F, o)                      a ring or a tube about an axis. F: a frame (below). o: r0, r1 (inner and outer radius), h0, h1 (along the
                                       axis), from, to (angles, a full turn if left out), n (steps around), m (steps along), color, cap (color
                                       of the two cut faces), alpha, edge, ew
     S.sheet(F, o)                     one thin tube, cut at the back and rolled flat by o.open (0: tube, 1: flat slab). o: r, thick, h0, h1,
                                       open, mid (the angle that stays in place), shift, n, color, edge. Returns { corners, along, up, out, at }
                                       of the slab as it is now, for labels.
     S.box(o, a, b, c, color, opt)     a block from corner o with the edges a, b, c
     S.surface(f, [x0, x1], [y0, y1], o)   the graph z = f(x, y) of a course: its z is drawn up, its y runs away from you. o: n, m, color or
                                       color(x, y, z), alpha, z: [lo, hi] (parts outside are left out), grid (css), scale: [sx, sy, sz].
                                       Returns W(x, y, z) -> the point in this file's coordinates.
     S.paint(ctx)                      draw all and empty the scene
     ORDER where sorting by depth is not enough: S.layer = n puts all that follows in layer n (lower layers are painted first): use it for
     pieces with a flat cut between them, such as stacked washers. S.deep = CclSolid.radial(V, F) sorts by the distance toward you across the
     axis of F, whatever the height: exact for nested tubes. Set both back to 0 and null.

   FRAME  CclSolid.frame(o, w, u) -> { o, u, v, w, at(r, h, angle) }: the axis goes through o along w; angle 0 points along u.
   Helpers: add, sub, mul, dot, cross, unit, len, shade(color, light), css(color, alpha), mixColor(a, b, t). */
(function(G){
  'use strict';
  var TAU = 2 * Math.PI;
  function add(a, b){ return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k){ return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a){ return Math.sqrt(dot(a, a)); }
  function unit(a){ var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function css(c, al){ return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (al == null ? 1 : al) + ')'; }
  function mixColor(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function shade(c, l){ return l <= 1 ? [c[0] * l, c[1] * l, c[2] * l] : mixColor(c, [255, 255, 255], Math.min(0.6, l - 1)); }
  function frame(o, w, u){ w = unit(w); u = unit(sub(u, mul(w, dot(u, w)))); var v = cross(w, u); return { o: o, u: u, v: v, w: w, at: function(r, h, t){ var c = r * Math.cos(t), s = r * Math.sin(t); return [o[0] + w[0] * h + u[0] * c + v[0] * s, o[1] + w[1] * h + u[1] * c + v[1] * s, o[2] + w[2] * h + u[2] * c + v[2] * s]; } }; }

  function view(o){
    o = o || {}; var V = { yaw: o.yaw || 0, pitch: o.pitch || 0, far: o.far == null ? 6 : o.far, f: { c: [0, 0, 0], k: 1, x: 0, y: 0, s: 1 } };
    V.dir = function(n){ var cy = Math.cos(V.yaw), sy = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch), x = cy * n[0] + sy * n[2], z = -sy * n[0] + cy * n[2]; return [x, cp * n[1] - sp * z, sp * n[1] + cp * z]; };
    V.at = function(p){ var q = V.dir(sub(p, V.f.c)), k = (V.far ? 1 / Math.max(0.2, 1 - q[2] / (V.far * V.f.s)) : 1) * V.f.k; return [V.f.x + q[0] * k, V.f.y - q[1] * k, q[2]]; };
    V.fit = function(pts, box){
      var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], old = V.f; pts.forEach(function(p){ for(var i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }); var c = mul(add(lo, hi), 0.5), s = Math.max(1e-9, len(sub(hi, lo)) / 2);
      V.f = { c: c, k: 1, x: 0, y: 0, s: s }; var a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function(p){ var q = V.at(p); a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); });
      var k = Math.min((box[2] - box[0]) / Math.max(1e-9, a[2] - a[0]), (box[3] - box[1]) / Math.max(1e-9, a[3] - a[1])); V.f = old; return { c: c, k: k, x: (box[0] + box[2]) / 2 - (a[0] + a[2]) / 2 * k, y: (box[1] + box[3]) / 2 - (a[1] + a[3]) / 2 * k, s: s };
    };
    V.use = function(f){ V.f = f; return V; };
    V.mix = function(a, b, t){ return { c: add(mul(a.c, 1 - t), mul(b.c, t)), k: Math.exp(Math.log(a.k) * (1 - t) + Math.log(b.k) * t), x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t }; };
    V.turn = function(el, q){
      var g = null, L = q.limits || [-1.3, 1.3]; function set(y, p){ V.yaw = y; V.pitch = clamp(p, L[0], L[1]); if(q.onTurn) q.onTurn(); }
      function down(e){ if(e.button || q.when && !q.when(e)) return; g = [e.clientX, e.clientY, V.yaw, V.pitch, e.pointerId]; try{ el.setPointerCapture(e.pointerId); }catch(z){} }
      function move(e){ if(g && e.pointerId === g[4]) set(g[2] + (e.clientX - g[0]) * 0.011, g[3] + (e.clientY - g[1]) * 0.009); }
      function up(e){ if(g && e.pointerId === g[4]) g = null; }
      function key(e){ var s = e.shiftKey ? 0.35 : 0.12, k = e.key; if(k === 'ArrowLeft') set(V.yaw - s, V.pitch); else if(k === 'ArrowRight') set(V.yaw + s, V.pitch); else if(k === 'ArrowUp') set(V.yaw, V.pitch + s); else if(k === 'ArrowDown') set(V.yaw, V.pitch - s); else if(k === 'Home' && q.home) set(q.home[0], q.home[1]); else return; e.preventDefault(); }
      var E = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key]]; E.forEach(function(z){ el.addEventListener(z[0], z[1]); });
      return { stop: function(){ E.forEach(function(z){ el.removeEventListener(z[0], z[1]); }); }, turning: function(){ return !!g; } };
    };
    return V;
  }

  var LIGHT = unit([-0.45, 0.75, 0.62]); // from the upper left, in front; it stays with the eye
  function scene(V){
    var S = { items: [], layer: 0, deep: null }, I = S.items; function place(t, p){ t.y = S.layer; if(S.deep){ var c = [0, 0, 0], i; for(i = 0; i < p.length; i++) c = add(c, p[i]); t.d = S.deep(mul(c, 1 / p.length)) + (t.up || 0); } I.push(t); }
    S.face = function(p, color, o){
      o = o || {}; var n = V.dir(cross(sub(p[1], p[0]), sub(p[2], p[0]))), l = len(n), i, q = [], d = 0, k = 1; if(l < 1e-14 && p.length > 3){ n = V.dir(cross(sub(p[2], p[0]), sub(p[3], p[0]))); l = len(n); } if(l < 1e-14) return;
      for(i = 0; i < p.length; i++){ q.push(V.at(p[i])); d += q[i][2]; }
      if(!o.two){ var a = 0; for(i = 0; i < q.length; i++){ var b = q[(i + 1) % q.length]; a += q[i][0] * b[1] - b[0] * q[i][1]; } if(a > 0) return; } // y runs down on a canvas
      if(!o.flat){ var u = dot(n, LIGHT) / l; if(o.two && n[2] < 0) u = -u; k = 0.62 + 0.46 * Math.max(0, u) + (u < 0 ? 0.1 * u : 0); }
      place({ d: d / p.length + (o.lift || 0), up: o.lift, q: q, f: css(shade(color, k), o.alpha), a: o.alpha, e: o.edge, w: o.ew }, p);
    };
    S.path = function(p, c, w, o){ for(var i = 1; i < p.length; i++) S.line(p[i - 1], p[i], c, w, o); };
    S.line = function(a, b, c, w, o){ o = o || {}; var p = V.at(a), q = V.at(b); place({ d: (p[2] + q[2]) / 2 + (o.lift || 0), up: o.lift, l: [p, q], c: c, w: w, dash: o.dash, al: o.alpha, cap: o.cap }, [a, b]); };
    S.arrow = function(a, b, c, w, o){ o = o || {}; var p = V.at(a), q = V.at(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), h = Math.min(o.head || 5 + 2.4 * w, L * 0.6), x = L ? (q[0] - p[0]) / L : 1, y = L ? (q[1] - p[1]) / L : 0;
      place({ d: (p[2] + q[2]) / 2 + (o.lift || 0), up: o.lift, l: [p, [q[0] - x * h * 0.8, q[1] - y * h * 0.8]], c: c, w: w, dash: o.dash, al: o.alpha, h: [[q[0], q[1]], [q[0] - x * h - y * h * 0.5, q[1] - y * h + x * h * 0.5], [q[0] - x * h + y * h * 0.5, q[1] - y * h - x * h * 0.5]] }, [a, b]); };
    S.dot = function(p, r, c, line){ var q = V.at(p); place({ d: q[2] + 1e-6, o: q, r: r, c: c, e: line }, [p]); };
    S.ring = function(F, o){
      var a = o.from || 0, b = o.to == null ? a + TAU : o.to, full = b - a > TAU - 1e-6, n = Math.max(1, Math.ceil((o.n || 40) * (b - a) / TAU)), m = o.m || 1, i, j, P = F.at, r0 = Math.max(0, o.r0), r1 = o.r1, h0 = o.h0, h1 = o.h1, opt = { alpha: o.alpha, two: o.alpha != null && o.alpha < 1 }; if(b - a < 1e-6 || r1 - r0 < 1e-12 || h1 - h0 < 1e-12) return;
      for(i = 0; i < n; i++){ var t = a + (b - a) * i / n, s = a + (b - a) * (i + 1) / n;
        for(j = 0; j < m; j++){ var x = h0 + (h1 - h0) * j / m, y = h0 + (h1 - h0) * (j + 1) / m; S.face([P(r1, x, t), P(r1, x, s), P(r1, y, s), P(r1, y, t)], o.color, opt); if(r0 > 1e-9) S.face([P(r0, x, s), P(r0, x, t), P(r0, y, t), P(r0, y, s)], o.inner || o.color, opt); }
        var up = [P(r0, h1, t), P(r1, h1, t), P(r1, h1, s), P(r0, h1, s)], dn = [P(r0, h0, s), P(r1, h0, s), P(r1, h0, t), P(r0, h0, t)]; if(r0 < 1e-9){ up.pop(); dn.shift(); } S.face(up, o.color, opt); S.face(dn, o.color, opt);
        if(o.edge) [[r1, h0], [r1, h1], [r0, h0], [r0, h1]].forEach(function(q){ if(q[0] > 1e-9) S.line(P(q[0], q[1], t), P(q[0], q[1], s), o.edge, o.ew || 1.2, { lift: o.lift == null ? r1 * 0.02 : o.lift }); }); }
      if(!full){ var C = { alpha: o.alpha, two: true }; for(j = 0; j < m; j++){ var u = h0 + (h1 - h0) * j / m, v = h0 + (h1 - h0) * (j + 1) / m; [a, b].forEach(function(z){ S.face([P(r0, u, z), P(r1, u, z), P(r1, v, z), P(r0, v, z)], o.cap || o.color, C); }); } if(o.edge) [a, b].forEach(function(z){ S.path([P(r0, h0, z), P(r1, h0, z), P(r1, h1, z), P(r0, h1, z), P(r0, h0, z)], o.edge, o.ew || 1.2, { lift: r1 * 0.03 }); }); }
    };
    S.sheet = function(F, o){
      var q = clamp(o.open || 0, 0, 1), r = o.r, th = o.thick, n = o.n || 56, L = Math.PI * r, k = (1 - q) / r, mid = o.mid == null ? Math.PI / 2 : o.mid, out = add(mul(F.u, Math.cos(mid)), mul(F.v, Math.sin(mid))), tan = add(mul(F.u, -Math.sin(mid)), mul(F.v, Math.cos(mid))), base = add(F.o, mul(out, r)), i, d = th / 2, h0 = o.h0, h1 = o.h1, E = { two: true };
      if(o.shift) base = add(base, o.shift);
      function P(s, e, h){ var a, b; if(k < 1e-6){ a = s; b = e; } else { a = Math.sin(k * s) * (1 / k + e); b = Math.cos(k * s) * (1 / k + e) - 1 / k; } return add(base, add(mul(tan, a), add(mul(out, b), mul(F.w, h)))); }
      for(i = 0; i < n; i++){ var s = -L + 2 * L * i / n, t = -L + 2 * L * (i + 1) / n; [[P(s, d, h0), P(t, d, h0), P(t, d, h1), P(s, d, h1)], [P(t, -d, h0), P(s, -d, h0), P(s, -d, h1), P(t, -d, h1)], [P(s, -d, h1), P(s, d, h1), P(t, d, h1), P(t, -d, h1)], [P(s, -d, h0), P(t, -d, h0), P(t, d, h0), P(s, d, h0)]].forEach(function(f){ S.face(f, o.color, E); }); if(o.edge) [[d, h0], [d, h1], [-d, h1], [-d, h0]].forEach(function(z){ S.line(P(s, z[0], z[1]), P(t, z[0], z[1]), o.edge, o.ew || 1.4, { lift: r * 0.02 }); }); }
      [-L, L].forEach(function(z){ S.face([P(z, -d, h0), P(z, d, h0), P(z, d, h1), P(z, -d, h1)], o.cap || o.color, { two: true, edge: o.edge, ew: o.ew }); });
      return { corners: [P(-L, d, h0), P(L, d, h0), P(L, d, h1), P(-L, d, h1)], along: tan, up: F.w, out: out, at: P };
    };
    S.box = function(o, a, b, c, color, q){ if(dot(cross(a, b), c) < 0) return S.box(o, b, a, c, color, q); var A = add(o, a), B = add(o, b), C = add(o, c), AB = add(A, b), AC = add(A, c), BC = add(B, c), D = add(AB, c); [[o, B, AB, A], [C, AC, D, BC], [o, A, AC, C], [B, BC, D, AB], [o, C, BC, B], [A, AB, D, AC]].forEach(function(f){ S.face(f, color, q); }); };
    S.surface = function(f, X, Y, o){
      o = o || {}; var n = o.n || 24, m = o.m || n, sc = o.scale || [1, 1, 1], i, j, z = o.z || [-Infinity, Infinity]; function W(x, y, h){ return [x * sc[0], h * sc[2], -y * sc[1]]; }
      for(i = 0; i < n; i++) for(j = 0; j < m; j++){ var x0 = X[0] + (X[1] - X[0]) * i / n, x1 = X[0] + (X[1] - X[0]) * (i + 1) / n, y0 = Y[0] + (Y[1] - Y[0]) * j / m, y1 = Y[0] + (Y[1] - Y[0]) * (j + 1) / m, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function(p){ return [p[0], p[1], f(p[0], p[1])]; }); if(q.some(function(p){ return !isFinite(p[2]) || p[2] < z[0] || p[2] > z[1]; })) continue; var c = typeof o.color === 'function' ? o.color((x0 + x1) / 2, (y0 + y1) / 2, (q[0][2] + q[2][2]) / 2) : o.color; S.face(q.map(function(p){ return W(p[0], p[1], p[2]); }), c, { two: true, alpha: o.alpha, edge: o.grid, ew: 0.8 }); }
      return W;
    };
    S.paint = function(c){
      I.sort(function(a, b){ return a.y - b.y || a.d - b.d; }); c.lineJoin = 'round';
      for(var i = 0; i < I.length; i++){ var t = I[i], j;
        if(t.q){ c.beginPath(); c.moveTo(t.q[0][0], t.q[0][1]); for(j = 1; j < t.q.length; j++) c.lineTo(t.q[j][0], t.q[j][1]); c.closePath(); c.fillStyle = t.f; c.fill(); if(t.e || t.a == null || t.a >= 1){ c.strokeStyle = t.e || t.f; c.lineWidth = t.e ? t.w || 1 : 0.7; c.stroke(); } } // the thin line in the face's own color hides the seams
        else if(t.l){ c.globalAlpha = t.al == null ? 1 : t.al; c.lineCap = t.cap || 'round'; if(t.dash) c.setLineDash(t.dash); c.beginPath(); c.moveTo(t.l[0][0], t.l[0][1]); c.lineTo(t.l[1][0], t.l[1][1]); c.strokeStyle = t.c; c.lineWidth = t.w; c.stroke(); if(t.dash) c.setLineDash([]); if(t.h){ c.beginPath(); c.moveTo(t.h[0][0], t.h[0][1]); c.lineTo(t.h[1][0], t.h[1][1]); c.lineTo(t.h[2][0], t.h[2][1]); c.closePath(); c.fillStyle = t.c; c.fill(); } c.globalAlpha = 1; }
        else { c.beginPath(); c.arc(t.o[0], t.o[1], t.r, 0, TAU); c.fillStyle = t.c; c.fill(); if(t.e){ c.lineWidth = 2; c.strokeStyle = t.e; c.stroke(); } } }
      I.length = 0;
    };
    return S;
  }
  function radial(V, F){ var e = [V.dir([1, 0, 0])[2], V.dir([0, 1, 0])[2], V.dir([0, 0, 1])[2]], n = unit(sub(e, mul(F.w, dot(e, F.w)))); return function(p){ return dot(sub(p, F.o), n); }; } // e: the direction toward the eye
  G.CclSolid = { radial: radial, view: view, scene: scene, frame: frame, add: add, sub: sub, mul: mul, dot: dot, cross: cross, unit: unit, len: len, shade: shade, css: css, mixColor: mixColor };
})(typeof window !== 'undefined' ? window : globalThis);
