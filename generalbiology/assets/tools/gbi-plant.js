/* The drawn plant every plant tool of General Biology shares: window.GbiPlant. Canvas only, no science and no numbers here.
   First used by plant-mass-lab; sugar-flow-lab and water-pull-lab can use the same leaf, stem and root. A page loads it with
   "plant": true in generalbiology/data/pages.json.

     leaf(c, L, o)            one blade along +x from (0, 0), L long. o: green 0 (starved, yellow) to 1, w (width share), lit 0 to 1
     trifoliate(c, L, o)      a bean leaf: three blades on one stalk end
     root(c, x, y, o)         a branching root system down from (x, y). o: w, h (the box it may fill), grow 0 to 1, col
     bean(c, o)               a whole bean plant. o: x, y (where it leaves the soil), h (its full height in px), grow 0 to 1, green,
                              droop 0 to 1, wide (leaves this much larger than usual, default 1), t (sway time), lit. Returns { leaves: [[x, y, size]], stem(s) -> [x, y] }
     sprout(c, o)             a bean seedling. o: x, y, h, age 0 to 1, dark 0 to 1 (pale and long, or short and green), t, lit, leaf 0 to 1.
                              Returns the same
     seed(c, x, y, r, o)      a bean seed; o.split 0 to 1 */
(function(W){
  'use strict';
  if(W.GbiPlant) return;
  var PI = Math.PI;
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; t = clamp(t, 0, 1); for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function blade(c, L, w){ // a pointed oval, a little fuller near the stalk
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.10, -w * 0.62, L * 0.42, -w * 0.66, L * 0.66, -w * 0.36); c.bezierCurveTo(L * 0.82, -w * 0.17, L * 0.93, -w * 0.04, L, 0);
    c.bezierCurveTo(L * 0.93, w * 0.04, L * 0.82, w * 0.17, L * 0.66, w * 0.36); c.bezierCurveTo(L * 0.42, w * 0.66, L * 0.10, w * 0.62, 0, 0); c.closePath();
  }
  function leaf(c, L, o){
    o = o || {}; var gr = o.green == null ? 1 : o.green, lit = o.lit == null ? 0.6 : o.lit, w = L * (o.w || 0.74), base = hex('#C9B24A', '#3C8B3A', gr), hi = hex(base, '#D6F08A', 0.22 + 0.3 * lit), lo = hex(base, '#123A1E', 0.34), g, i;
    if(L < 1.5) return; blade(c, L, w); g = c.createLinearGradient(0, -w * 0.5, 0, w * 0.5); g.addColorStop(0, hi); g.addColorStop(0.47, base); g.addColorStop(0.53, hex(base, lo, 0.5)); g.addColorStop(1, lo); c.fillStyle = g; c.fill();
    if(L > 10){
      c.save(); blade(c, L, w); c.clip(); c.lineCap = 'round'; c.strokeStyle = hex(base, '#F2F7C4', 0.5); c.globalAlpha *= 0.75; c.lineWidth = Math.max(0.5, L * 0.013);
      for(i = 1; i < 6; i++){ var x = L * (0.06 + i * 0.135), e = w * 0.62 * Math.sin(PI * clamp(i / 6.4 + 0.12, 0, 1)); [-1, 1].forEach(function(s){ c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + L * 0.08, s * e * 0.45, x + L * 0.2, s * e); c.stroke(); }); }
      c.lineWidth = Math.max(0.8, L * 0.024); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.94, 0); c.stroke(); c.restore();
    }
    blade(c, L, w); c.lineWidth = Math.max(0.6, L * 0.014); c.strokeStyle = hex(lo, '#0C2A14', 0.35); c.stroke();
  }
  function trifoliate(c, L, o){
    var st = hex('#B5A552', '#5E9A47', o && o.green != null ? o.green : 1); c.lineCap = 'round'; c.strokeStyle = st; c.lineWidth = Math.max(1, L * 0.045); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.2, 0); c.stroke();
    [[-1.02, 0.03], [1.02, 0.03]].forEach(function(q){ c.save(); c.translate(L * q[1], 0); c.rotate(q[0]); leaf(c, L * 0.8, o); c.restore(); }); c.save(); c.translate(L * 0.2, 0); leaf(c, L * 0.92, o); c.restore();
  }

  /* roots: a tap root and laterals, each drawn as far as it has grown */
  function root(c, x, y, o){
    var gr = clamp(o.grow, 0, 1), col = o.col || '#EBD9B4', H = o.h, w = o.w, i, tips = []; c.lineCap = 'round'; c.lineJoin = 'round';
    function strand(x0, y0, a, len, wd, k, dep){
      var n = 9, px = x0, py = y0, j, l = len * k, pts = [[px, py]]; if(l < 2) return;
      for(j = 1; j <= n; j++){ a += (rnd(j + dep * 17, x0 * 0.013 + len) - 0.5) * 0.5; a = mix(a, PI / 2, 0.07); px = clamp(px + Math.cos(a) * l / n, o.x0, o.x1); py = Math.min(py + Math.abs(Math.sin(a)) * l / n, o.y1); pts.push([px, py]); }
      for(j = 1; j <= n; j++){ c.beginPath(); c.moveTo(pts[j - 1][0], pts[j - 1][1]); c.lineTo(pts[j][0], pts[j][1]); c.lineWidth = Math.max(0.6, wd * (1 - 0.75 * j / n)); c.strokeStyle = col; c.stroke(); }
      if(dep < 2) for(j = 2; j < n; j += 2) strand(pts[j][0], pts[j][1], a + (j % 4 ? 1 : -1) * (0.7 + rnd(j, dep) * 0.5), len * 0.42, wd * 0.5, clamp(k * 1.7 - j / n, 0, 1), dep + 1); else return; tips.push(pts[n]);
    }
    strand(x, y, PI / 2, H * 0.92, o.wd || 4, gr, 0);
    for(i = 0; i < 6; i++) strand(x, y + H * (0.02 + i * 0.05), i % 2 ? 0.42 + i * 0.09 : PI - 0.42 - i * 0.09, w * (0.5 - i * 0.03), (o.wd || 4) * 0.7, clamp(gr * 1.5 - i * 0.12, 0, 1), 1);
    return tips;
  }

  /* the bean plant */
  var NODE = [[0.20, -1, 0.80], [0.20, 1, 0.80], [0.36, 1, 1.0], [0.49, -1, 1.08], [0.62, 1, 1.04], [0.73, -1, 0.95], [0.83, 1, 0.82], [0.91, -1, 0.66], [0.975, 1, 0.5]];
  function bean(c, o){
    var gr = clamp(o.grow, 0.05, 1), H = o.h * (0.34 + 0.66 * gr), t = o.t || 0, dr = o.droop || 0, green = o.green == null ? 1 : o.green, lit = o.lit == null ? 0.6 : o.lit, sway = Math.sin(t * 0.9) * 0.012 + Math.sin(t * 1.7 + 1) * 0.006, out = [], wd = o.h * (0.012 + 0.016 * gr) * (1 - 0.25 * dr), wf = o.wide || 1;
    function stem(s){ return [o.x + H * (Math.sin(s * 3.1 + 0.3) * 0.028 - 0.008 + sway * s * s * 1.6 + dr * 0.05 * s * s), o.y - H * s * (1 - dr * 0.06 * s)]; }
    var top = 0.30 + 0.70 * gr, i, list = [];
    for(i = 0; i < NODE.length; i++){ var n = NODE[i], k = ease((gr * 10.2 - i + 1.1) / 2.2); if(k < 0.03) continue; list.push({ i: i, s: clamp(n[0] / top * (0.5 + 0.5 * top), 0, 1), side: n[1], k: k, z: n[2] }); }
    var maxs = list.reduce(function(m, q){ return Math.max(m, q.s); }, 0.1); list.forEach(function(q){ q.s = q.s / maxs; });
    function draw(q){
      var p = stem(q.s), first = q.i < 2, old = q.i < 4 ? clamp(dr * 1.5 - q.i * 0.2, 0, 1) : 0, L = o.h * wf * 0.205 * q.z * q.k * (1 - 0.22 * old) * (0.72 + 0.28 * gr), pl = o.h * wf * (first ? 0.10 : 0.155) * q.k * (0.7 + 0.3 * gr), sw = Math.sin(t * 1.15 + q.i * 1.9) * 0.035, up = (first ? 0.42 : 0.62) + 0.24 * q.s - dr * 0.75, a = -up + sw, ex, ey, lf = green * (1 - 0.65 * old);
      ex = p[0] + q.side * Math.cos(a) * pl; ey = p[1] + Math.sin(a) * pl; c.strokeStyle = hex('#AE9C4C', '#5E9A47', lf); c.lineWidth = Math.max(1.1, o.h * 0.0085); c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + q.side * pl * 0.45, p[1] + Math.sin(a) * pl * 0.95, ex, ey); c.stroke();
      c.save(); c.translate(ex, ey); c.scale(q.side, 1); c.rotate((first ? 0.10 : -0.10) + dr * 0.95 + sw * 1.6 - 0.18 * q.s); c.scale(1, 0.84); if(first) leaf(c, L * 1.12, { green: lf, lit: lit, w: 0.86 }); else trifoliate(c, L, { green: lf, lit: lit }); c.restore();
      out.push([ex + q.side * L * 0.55, ey + L * 0.55 * Math.sin((first ? 0.1 : -0.1) + dr * 0.95), L]);
    }
    list.filter(function(q){ return q.side < 0; }).forEach(draw);
    var pts = [], j; for(j = 0; j <= 16; j++) pts.push(stem(j / 16)); c.lineCap = 'round'; c.lineJoin = 'round';
    [[wd + 1.6, hex('#6F6430', '#2C5A2B', green)], [wd, hex('#B9A857', '#6BA84F', green)], [wd * 0.36, hex('#D8CB86', '#A8D77E', green)]].forEach(function(q, z){ for(j = 1; j <= 16; j++){ c.beginPath(); c.moveTo(pts[j - 1][0] - (z === 2 ? wd * 0.18 : 0), pts[j - 1][1]); c.lineTo(pts[j][0] - (z === 2 ? wd * 0.18 : 0), pts[j][1]); c.lineWidth = Math.max(0.7, q[0] * (1 - 0.62 * j / 16)); c.strokeStyle = q[1]; c.stroke(); } });
    list.filter(function(q){ return q.side > 0; }).forEach(draw);
    var tp = stem(1); c.save(); c.translate(tp[0], tp[1]); c.rotate(-PI / 2 + 0.2 + dr); leaf(c, o.h * 0.055, { green: Math.min(1, green + 0.1), lit: 1, w: 0.6 }); c.restore();
    return { leaves: out, stem: stem };
  }

  function seed(c, x, y, r, o){
    o = o || {}; var g; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * 1.05, -r * 0.78, -r * 0.2, -r * 0.86, r * 0.35, -r * 0.7); c.bezierCurveTo(r * 1.15, -r * 0.5, r * 1.15, r * 0.52, r * 0.42, r * 0.62); c.bezierCurveTo(r * 0.1, r * 0.66, r * 0.02, r * 0.34, -r * 0.2, r * 0.36); c.bezierCurveTo(-r * 0.5, r * 0.4, -r * 0.9, r * 0.6, -r, 0); c.closePath();
    g = c.createRadialGradient(-r * 0.2, -r * 0.35, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, '#FBEBCB'); g.addColorStop(0.55, '#DDB67B'); g.addColorStop(1, '#8E5B2C'); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.8, r * 0.06); c.strokeStyle = '#6E431E'; c.stroke(); c.beginPath(); c.ellipse(-r * 0.12, r * 0.33, r * 0.17, r * 0.08, 0, 0, 7); c.fillStyle = '#6E431E'; c.fill(); c.restore();
  }
  /* a bean seedling lifts its two seed halves on a hook, then opens its first leaves. In the dark it stays pale, hooked and long */
  function sprout(c, o){
    var a = clamp(o.age, 0, 1), dk = clamp(o.dark, 0, 1), t = o.t || 0, up = ease((a - 0.16) / 0.84), H = o.h * up * mix(0.62, 1, dk), hook = Math.max(1 - ease((a - 0.3) / 0.3), dk * 0.92), green = 1 - dk, col = hex('#7DB85A', '#F1EBC8', dk), edge = hex('#3C6E32', '#B7A774', dk), wd = o.h * mix(0.03, 0.02, dk), sw = Math.sin(t * 0.9) * 0.015, out = [], hr = o.h * 0.055 * hook, j;
    function stem(s){ return [o.x + H * (Math.sin(s * 3) * 0.02 + sw * s * s), o.y - H * s]; }
    if(up <= 0.01){ return { leaves: [[o.x, o.y + 6, 4]], stem: function(){ return [o.x, o.y + 4]; } }; }
    var tip = stem(1), pts = []; for(j = 0; j <= 14; j++) pts.push(stem(j / 14)); if(hook > 0.05) for(j = 1; j <= 8; j++){ var q = PI + j / 8 * PI * 0.95; pts.push([tip[0] + hr + Math.cos(q) * hr, tip[1] + Math.sin(q) * hr]); }
    var end = pts[pts.length - 1]; c.lineCap = 'round'; c.lineJoin = 'round'; [[wd + 1.6, edge], [wd, col], [wd * 0.35, hex(col, '#FFFFFF', 0.45)]].forEach(function(z, k){ c.beginPath(); pts.forEach(function(p, i){ c[i ? 'lineTo' : 'moveTo'](p[0] - (k === 2 ? wd * 0.18 : 0), p[1]); }); c.lineWidth = z[0]; c.strokeStyle = z[1]; c.stroke(); });
    var L = o.h * mix(0.27, 0.075, dk) * clamp(o.leaf == null ? a : o.leaf, 0, 1) * (1 - hook * 0.35), down = hook > 0.05 ? PI / 2 : -PI / 2, cr = o.h * 0.05 * mix(1, 0.62, a);
    if(L > 2) [-1, 1].forEach(function(s){ var ang = hook > 0.3 ? PI / 2 + s * 0.35 : -PI / 2 + s * mix(0.5, 1.12, a) + Math.sin(t * 1.1 + s) * 0.03; c.save(); c.translate(end[0], end[1]); c.rotate(ang); leaf(c, L, { green: green * 0.95 + 0.05, lit: o.lit, w: 0.8 }); c.restore(); out.push([end[0] + Math.cos(ang) * L * 0.6, end[1] + Math.sin(ang) * L * 0.6, L]); });
    var cy = hook > 0.05 ? end : stem(0.72); [-1, 1].forEach(function(s){ c.save(); c.translate(cy[0] + s * cr * 0.55, cy[1] + (hook > 0.05 ? cr * 0.3 : 0)); c.rotate(hook > 0.05 ? s * -0.25 + PI / 2 : s * 0.5); c.beginPath(); c.ellipse(0, 0, cr, cr * 0.58, 0, 0, 7); c.fillStyle = hex(hex('#B9C56A', '#E8D79B', dk), '#C89A58', a * 0.5); c.fill(); c.lineWidth = 1; c.strokeStyle = '#7C6A33'; c.stroke(); c.restore(); });
    if(!out.length) out.push([cy[0], cy[1], cr]); return { leaves: out, stem: stem };
  }
  W.GbiPlant = { leaf: leaf, trifoliate: trifoliate, root: root, bean: bean, sprout: sprout, seed: seed, hex: hex, rnd: rnd, ease: ease };
})(typeof window !== 'undefined' ? window : globalThis);
