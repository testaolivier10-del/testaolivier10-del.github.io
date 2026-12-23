/* Scaling drills (skills tool, free; docs/apphys-spec.md section 6). OWNED BY
   THIS TOOL ONLY. Job: how a quantity scales when another is multiplied, and
   units that cancel.

   Explore (tools v2, docs/tools-v2-phys-scaling-drills-brief.md): tabs One
   change and Two changes on the shared kit (explore2 below). Six drawn
   situations; the factor handle sits on the quantity in the picture and the
   result is the before and now strip under it. The first version's 31
   relations, its picture and bars views and its sliders are in Test yourself
   and "?" (the brief lists each); pic() and bars() still draw Test yourself.

   Test yourself: ApPhysTools.drill over ApPhysMath.scalingDrills.generate:
   one quantity scaled, two changes at once, unit checks, SI conversions. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.scalingDrills) return;
  var SD = M.scalingDrills, PI = Math.PI;
  var here = document.currentScript && document.currentScript.src;
  if(here && !document.querySelector('link[data-sd-css], link[href$="tools/scaling-drills.css"]')){
    var ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = here.replace(/scaling-drills\.js(\?.*)?$/, 'scaling-drills.css'); ln.setAttribute('data-sd-css', '1');
    document.head.appendChild(ln);
  }
  var esc = T.esc, F = T.F, sub = SD.sub;
  function nice(x){ var r = M.round(x, 3); return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : Math.abs(x - 0.5) < 1e-9 ? '½' : Math.abs(x - 0.25) < 1e-9 ? '¼' : M.fmt(x, 3); }
  function pw(p){ return p === 0.5 ? '<sup>½</sup>' : p === -0.5 ? '<sup>−½</sup>' : p === 1 ? '' : '<sup>' + String(p).replace('-', '−') + '</sup>'; }
  function svgOut(w, h, label, inner){ return S.svg(w, h, label, inner).replace('class="phys-scene"', 'class="phys-scene sd-svg"'); }

  /* ------------------------------------------------------ the pictures
     pic(rel, k, t, f) -> SVG (480 × 280): "before" and "after" side by side
     (or one over the other for scenes that run left to right). Everything
     the relation scales is drawn to one honest scale per scene: when the
     "after" object would not fit, both are shrunk by the same factor.
     k: { sym: factor } for every variable; t: animation time (s) since the
     factors last changed (so swing and orbit counters compare fairly). */
  var W = 480, H = 280, uid = 0;
  function r1(x){ return Math.round(x * 10) / 10; }
  function kOf(k, sym){ return k[sym] == null ? 1 : k[sym]; }
  function relKey(rel){ for(var q in SD.REL) if(SD.REL[q] === rel) return q; return ''; }
  // Relations without a scene of their own borrow the closest one.
  var BORROW = { rect: 'rect', spring: 'spring', pespring: 'spring', surfaceg: 'surface', fromrest: 'run', vat: 'run', trip: 'trip', newton: 'newton', centripetal: 'centri', range: 'range', pressure: 'press', torricelli: 'torri', buoyant: 'buoy', torque: 'torque', inertia: 'inertia', rotke: 'rotke', pegrav: 'lift', power: 'lift', impulse: 'impulse' };
  function sceneOf(rel){ return rel.pic !== 'generic' ? rel.pic : BORROW[relKey(rel)] || 'generic'; }
  function defs(g){
    return '<defs>' +
      '<radialGradient id="' + g + 'bob" cx=".34" cy=".3" r=".8"><stop offset="0" class="sd-g-b1"/><stop offset="1" class="sd-g-b2"/></radialGradient>' +
      '<linearGradient id="' + g + 'brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="sd-g-b2"/><stop offset=".42" class="sd-g-b1"/><stop offset="1" class="sd-g-b2"/></linearGradient>' +
      '<linearGradient id="' + g + 'met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd-g-m1"/><stop offset="1" class="sd-g-m2"/></linearGradient>' +
      '<linearGradient id="' + g + 'wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd-g-w1"/><stop offset="1" class="sd-g-w2"/></linearGradient>' +
      '<linearGradient id="' + g + 'car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd-g-c1"/><stop offset="1" class="sd-g-c2"/></linearGradient>' +
      '<radialGradient id="' + g + 'pl" cx=".36" cy=".32" r=".85"><stop offset="0" class="sd-g-p1"/><stop offset="1" class="sd-g-p2"/></radialGradient>' +
      '<radialGradient id="' + g + 'moon" cx=".36" cy=".32" r=".85"><stop offset="0" class="sd-g-m1"/><stop offset="1" class="sd-g-m2"/></radialGradient>' +
      '<linearGradient id="' + g + 'wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd-g-h1"/><stop offset=".5" class="sd-g-h2"/><stop offset="1" class="sd-g-h1"/></linearGradient>' +
      '<linearGradient id="' + g + 'tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sd-g-t1"/><stop offset="1" class="sd-g-t2"/></linearGradient>' +
      '<pattern id="' + g + 'hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="sd-hatch"/></pattern>' +
      '</defs>';
  }
  function chip(x, y, txt, after){ var w = txt.length * 7.6 + 18; return '<rect x="' + r1(x - w / 2) + '" y="' + (y - 13) + '" width="' + r1(w) + '" height="20" rx="10" class="sd-chip' + (after ? ' sd-chip-a' : '') + '"/><text x="' + x + '" y="' + (y + 1.5) + '" text-anchor="middle" class="sd-h' + (after ? ' sd-h-a' : '') + '">' + esc(txt) + '</text>'; }
  function txt(x, y, s, cls, anchor){ return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' class="' + cls + '">' + s + '</text>'; }
  // A dimension line with end ticks; the label sits beside its middle.
  function dim(x1, y1, x2, y2, lab, side){
    var vert = Math.abs(x1 - x2) < 0.5, o = '<g class="sd-dimg"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" class="sd-dim"/>';
    o += vert ? '<path d="M' + r1(x1 - 4) + ' ' + r1(y1) + 'h8M' + r1(x2 - 4) + ' ' + r1(y2) + 'h8" class="sd-dim"/>' : '<path d="M' + r1(x1) + ' ' + r1(y1 - 4) + 'v8M' + r1(x2) + ' ' + r1(y2 - 4) + 'v8" class="sd-dim"/>';
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    o += vert ? txt(side === 'r' ? mx + 7 : mx - 7, my + 5, lab, 'sd-dl', side === 'r' ? 'start' : 'end') : txt(mx, side === 'b' ? my + 17 : my - 7, lab, 'sd-dl', 'middle');
    return o + '</g>';
  }
  function ssub(x){ return sub(String(x)).replace(/<sub>/g, '<tspan dy="3" font-size=".75em">').replace(/<\/sub>/g, '</tspan><tspan dy="-3"> </tspan>'); }
  /* An arrow whose label may be "F_b × 12": only the letter after _ is a subscript. */
  function arw(x, y, dx, dy, o){
    var lab = o.label, oo = {}; for(var q in o) if(q !== 'label') oo[q] = o[q];
    var out = S.arrow(x, y, dx, dy, oo);
    if(!lab) return out;
    var L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, tx = x + dx + ux * 10 + (Math.abs(uy) > 0.7 ? 8 : 0), ty = y + dy + uy * 12 + 4;
    var anchor = ux < -0.3 ? 'end' : 'start';
    if(anchor === 'start' && tx > W - 40){ anchor = 'end'; ty -= 14; tx = Math.min(tx, W - 4); }
    return out + txt(tx, ty, ssub(lab.split(' ')[0].replace('_', '_')) + (lab.indexOf(' ') > 0 ? ' ' + lab.slice(lab.indexOf(' ') + 1) : ''), 'sd-al', anchor);
  }
  function changes(rel, k){
    var c = rel.vars.filter(function(v){ return Math.abs(kOf(k, v.sym) - 1) > 1e-9; }).map(function(v){ return ssub(v.sym) + ' × ' + nice(kOf(k, v.sym)); });
    return c.length ? c.join(', ') : 'nothing changed yet';
  }
  var hideY = false;
  function yres(rel, f){ if(hideY) return '<tspan class="sd-y">' + ssub(rel.Y.sym) + ' × ?</tspan>'; return '<tspan class="sd-y">' + ssub(rel.Y.sym) + ' × ' + nice(f) + '</tspan>'; }
  // Two side-by-side panels: chips on top, captions at the foot.
  function panels(rel, k, f, foot0, foot1){
    return '<line x1="240" x2="240" y1="16" y2="262" class="sd-div"/>' + chip(120, 18, 'Before') + chip(360, 18, 'After', true) +
      txt(120, 258, foot0 || 'the original', 'sd-cap', 'middle') + txt(360, 258, changes(rel, k), 'sd-cap', 'middle') +
      // Pass 3: in Explore the factor shows once (the pill); the picture keeps it only as the question in Test yourself.
      txt(360, 274, hideY ? (foot1 ? foot1 + ' · ' : '') + yres(rel, f) : (foot1 || ''), 'sd-cap2', 'middle');
  }
  // Two rows (before on top) for scenes that run left to right.
  function rows(rel, k, f){
    return '<line x1="12" x2="468" y1="140" y2="140" class="sd-div"/>' + chip(46, 22, 'Before') + chip(42, 160, 'After', true) +
      txt(468, 26, 'the original', 'sd-cap', 'end') + txt(468, 164, changes(rel, k) + ' → ' + yres(rel, f), 'sd-cap', 'end');
  }

  /* pendulums on one wooden beam: pivot bracket, string, brass bob; they
     swing at their true period ratio and count their swings. */
  function scPend(rel, k, t, f, g){
    var Lk = kOf(k, 'L'), mk = kOf(k, 'm'), gk = kOf(k, 'g'), L0 = 110, sc = Math.min(1, 150 / Math.max(L0, L0 * Lk));
    var o = '<rect x="18" y="34" width="444" height="12" rx="3" fill="url(#' + g + 'wood)" class="sd-wood"/>', n = [];
    [[120, L0 * sc, 1, 1], [360, L0 * Lk * sc, mk, Math.sqrt(Lk / gk)]].forEach(function(q, i){
      var px = q[0], py = 58, Ln = q[1], Tn = 1.5 * q[3], amp = 16 * PI / 180, a = amp * Math.cos(2 * PI * t / Tn), bx = px + Ln * Math.sin(a), by = py + Ln * Math.cos(a), br = 9 * Math.cbrt(q[2]);
      n.push(Math.floor(t / Tn));
      o += '<line x1="' + px + '" y1="' + py + '" x2="' + px + '" y2="' + r1(py + Ln + br + 8) + '" class="sd-rest"/>';
      var ax = Ln * Math.sin(amp), ay = py + Ln * Math.cos(amp);
      o += '<path d="M' + r1(px - ax) + ' ' + r1(ay) + 'A' + r1(Ln) + ' ' + r1(Ln) + ' 0 0 0 ' + r1(px + ax) + ' ' + r1(ay) + '" class="sd-arc"/>';
      o += '<path d="M' + (px - 15) + ' 46h30v5l-9 9h-12l-9-9z" fill="url(#' + g + 'met)" class="sd-metal"/>';
      o += '<line x1="' + px + '" y1="' + py + '" x2="' + r1(bx) + '" y2="' + r1(by) + '" class="sd-string"/><circle cx="' + px + '" cy="' + py + '" r="2.6" class="sd-pin"/>';
      o += '<circle cx="' + r1(bx) + '" cy="' + r1(by) + '" r="' + r1(br) + '" fill="url(#' + g + 'bob)" class="sd-bobo"/><circle cx="' + r1(bx) + '" cy="' + r1(by - br - 1.5) + '" r="1.8" class="sd-metal" fill="url(#' + g + 'met)"/>';
      o += dim(px - 66, py, px - 66, py + Ln, i ? 'L × ' + nice(Lk) : 'L');
    });
    if(gk !== 1) o += '<g>' + S.arrow(442, 70, 0, Math.min(60, 26 * gk), { cls: 'f-grav', head: 8 }) + txt(434, 100 + Math.min(30, 13 * gk), 'g × ' + nice(gk), 'sd-dl', 'end') + '</g>';
    o += panels(rel, k, f, 'swings: ' + n[0], 'swings: ' + n[1]);
    return { svg: o, lab: 'Two pendulums swinging side by side from one beam; the right one has length × ' + nice(Lk) + ', bob mass × ' + nice(mk) + ', g × ' + nice(gk) + ', so its period is × ' + nice(f) + '.' };
  }

  /* a coil spring hanging from a beam with a brass slotted mass. springT and
     shmE oscillate (period ratio √(m/k), amplitude marks ±A); F = kx and
     U = ½kx² show a stretch x from the unstretched mark and the spring's pull. */
  function coil(x, y1, y2, w, sw){
    var N = 14, d = 'M' + x + ' ' + y1 + 'v5', hl = '', L = y2 - y1 - 10;
    for(var i = 0; i <= N; i++){ var yy = y1 + 5 + L * i / N, xx = i === 0 || i === N ? x : x + (i % 2 ? -w : w); d += 'L' + r1(xx) + ' ' + r1(yy); }
    d += 'V' + r1(y2);
    return '<path d="' + d + '" class="sd-coil" style="stroke-width:' + sw.toFixed(1) + '"/><path d="' + d + '" class="sd-coil2" style="stroke-width:' + Math.max(0.6, sw * 0.35).toFixed(1) + '" transform="translate(-0.6 -0.6)"/>';
  }
  function mass(x, yTop, s, g, lab){
    var w = s * 1.25, h = s;
    return '<path d="M' + r1(x - 3) + ' ' + r1(yTop - 7) + 'h6v7h-6z" class="sd-metal" fill="url(#' + g + 'met)"/><rect x="' + r1(x - w / 2) + '" y="' + r1(yTop) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="3" fill="url(#' + g + 'brass)" class="sd-brass"/>' +
      '<line x1="' + r1(x - w / 2 + 3) + '" x2="' + r1(x + w / 2 - 3) + '" y1="' + r1(yTop + h * 0.34) + '" y2="' + r1(yTop + h * 0.34) + '" class="sd-groove"/>' +
      (lab && s > 22 ? txt(x, yTop + h * 0.78, lab, 'sd-ml', 'middle') : '');
  }
  function scSpring(rel, k, t, f, g){
    var key = relKey(rel), osc = key === 'springT' || key === 'shmE';
    var o = '<rect x="18" y="34" width="444" height="12" rx="3" fill="url(#' + g + 'wood)" class="sd-wood"/>', n = [];
    if(osc){
      var mk = kOf(k, 'm'), kk = kOf(k, 'k'), Ak = kOf(k, 'A'), scA = Math.min(1, 1 / Math.max(1, Ak));
      [[120, 1, 1, 1], [360, mk, kk, Ak]].forEach(function(q, i){
        var px = q[0], Tn = 1.3 * Math.sqrt(q[1] / q[2]), A = 30 * q[3] * scA, yEq = 138, y = yEq - A * Math.cos(2 * PI * t / Tn), s = 26 * Math.cbrt(q[1]);
        n.push(Math.floor(t / Tn));
        o += '<path d="M' + (px - 8) + ' 46h16v6h-16z" class="sd-metal" fill="url(#' + g + 'met)"/>';
        o += coil(px, 52, y - 7, 9 + 2 * Math.min(2, Math.sqrt(q[2])), Math.max(1.2, Math.min(4, 2 * Math.sqrt(q[2]))));
        o += mass(px, y, s, g, i && q[1] !== 1 ? 'm × ' + nice(q[1]) : 'm');
        var mx = px + 52;
        o += '<line x1="' + (px - 44) + '" x2="' + (mx + 8) + '" y1="' + yEq + '" y2="' + yEq + '" class="sd-rest"/>' + txt(mx + 10, yEq + 4, 'eq.', 'sd-tl', 'start');
        o += dim(mx, yEq - A, mx, yEq + A, '', 'r') + txt(mx + 7, yEq - A + 4, '+A', 'sd-tl', 'start') + txt(mx + 7, yEq + A + 4, '−A', 'sd-tl', 'start');
      });
      o += panels(rel, k, f, 'cycles: ' + n[0], 'cycles: ' + n[1]);
      return { svg: o, lab: 'Two blocks oscillating on springs; the right one has ' + changes(rel, k).replace(/<[^>]+>/g, '') + ', so its ' + rel.Y.name + ' is × ' + nice(f) + '.' };
    }
    var xk = kOf(k, 'x'), kk2 = kOf(k, 'k'), x0 = 34, scX = Math.min(1, 88 / (x0 * Math.max(1, xk))), Fmax = Math.max(1, f), scF = Math.min(1, 70 / (34 * Fmax));
    [[120, 1, 1, 1], [360, xk, kk2, f]].forEach(function(q, i){
      var px = q[0] - 14, nat = 108, x = x0 * q[1] * scX, y = nat + x, s = 28;
      o += '<path d="M' + (px - 8) + ' 46h16v6h-16z" class="sd-metal" fill="url(#' + g + 'met)"/>';
      o += coil(px, 52, y - 7, 9 + 2 * Math.min(2, Math.sqrt(q[2])), Math.max(1.2, Math.min(4, 2 * Math.sqrt(q[2]))));
      o += mass(px, y, s, g, '');
      o += '<line x1="' + (px - 46) + '" x2="' + (px + 30) + '" y1="' + nat + '" y2="' + nat + '" class="sd-rest"/>' + txt(px - 50, nat + 4, 'x = 0', 'sd-tl', 'end');
      o += dim(px + 40, nat, px + 40, y, i ? 'x × ' + nice(q[1]) : 'x', 'r');
      if(key === 'spring') o += arw(px - 34, y + s / 2, 0, -Math.max(2, 34 * q[3] * scF), { cls: 'f-spring', head: 8, label: 'F_s' });
      else { var bh = Math.max(2, 34 * q[3] * scF); o += '<rect x="' + (px + 76) + '" y="' + r1(232 - bh) + '" width="16" height="' + r1(bh) + '" rx="2" class="sd-ubar"/><line x1="' + (px + 70) + '" x2="' + (px + 98) + '" y1="232" y2="232" class="sd-axis"/>' + txt(px + 84, 246, 'U_s'.replace('_s', '<tspan dy="3" font-size=".75em">s</tspan>'), 'sd-tl', 'middle'); }
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'Two springs stretched by a hanging block; the right one has ' + changes(rel, k).replace(/<[^>]+>/g, '') + ', so its ' + rel.Y.name + ' is × ' + nice(f) + '.' };
  }

  /* a car on a road. ke and momentum: the speed arrow and, with the same
     brakes, the braking distance (∝ K) or the time to stop (∝ p).
     fromrest/vat: a cart from rest, its distance Δx and final speed v. */
  function car(x, yRoad, s, g, flip){
    var w = 74 * s, h = 22 * s, b = yRoad - 6 * s, wr = 8 * s;
    var d = 'M' + r1(x) + ' ' + r1(b) + 'v' + r1(-h * 0.55) + 'q0 ' + r1(-h * 0.2) + ' ' + r1(w * 0.08) + ' ' + r1(-h * 0.22) + 'l' + r1(w * 0.16) + ' -2' +
      'l' + r1(w * 0.14) + ' ' + r1(-h * 0.5) + 'h' + r1(w * 0.34) + 'l' + r1(w * 0.16) + ' ' + r1(h * 0.5) + 'l' + r1(w * 0.1) + ' 2q' + r1(w * 0.02) + ' 0 ' + r1(w * 0.02) + ' ' + r1(h * 0.24) + 'v' + r1(h * 0.53) + 'z';
    return '<g' + (flip ? '' : '') + '><path d="' + d + '" fill="url(#' + g + 'car)" class="sd-carb"/>' +
      '<path d="M' + r1(x + w * 0.27) + ' ' + r1(b - h * 0.95) + 'l' + r1(w * 0.11) + ' ' + r1(-h * 0.4) + 'h' + r1(w * 0.13) + 'v' + r1(h * 0.4) + 'z M' + r1(x + w * 0.54) + ' ' + r1(b - h * 0.95) + 'v' + r1(-h * 0.4) + 'h' + r1(w * 0.12) + 'l' + r1(w * 0.12) + ' ' + r1(h * 0.4) + 'z" class="sd-glass"/>' +
      [0.22, 0.78].map(function(p){ return '<circle cx="' + r1(x + w * p) + '" cy="' + r1(yRoad - wr) + '" r="' + r1(wr) + '" class="sd-tire"/><circle cx="' + r1(x + w * p) + '" cy="' + r1(yRoad - wr) + '" r="' + r1(wr * 0.45) + '" class="sd-hub"/>'; }).join('') + '</g>';
  }
  function road(y, x1, x2){ return '<rect x="' + x1 + '" y="' + y + '" width="' + (x2 - x1) + '" height="12" class="sd-road"/><line x1="' + x1 + '" x2="' + x2 + '" y1="' + (y + 6) + '" y2="' + (y + 6) + '" class="sd-lane"/>'; }
  function scCar(rel, k, t, f, g){
    var key = relKey(rel), vk = kOf(k, 'v'), mk = kOf(k, 'm'), o = rows(rel, k, f);
    var stripLab = key === 'momentum' ? 'time to stop (same brakes) ∝ p' : 'braking distance (same brakes) ∝ K';
    var Lb = 90, scS = Math.min(1, 260 / (Lb * Math.max(1, f))), scV = Math.min(1, 1 / Math.max(1, vk));
    [[106, 1, 1, 1], [244, vk, mk, f]].forEach(function(q, i){
      var yR = q[0], s = Math.min(1.35, Math.cbrt(q[2])), w = 74 * s, x = 96;
      o += road(yR, 12, 468) + car(x, yR, s, g);
      var front = x + w + 6, sl = Math.max(2, Lb * q[3] * scS);
      if(key === 'momentum') o += '<rect x="' + r1(front) + '" y="' + (yR - 30) + '" width="' + r1(sl) + '" height="12" rx="6" class="sd-tbar"/>';
      else o += '<rect x="' + r1(front) + '" y="' + (yR + 1) + '" width="' + r1(sl) + '" height="10" fill="url(#' + g + 'hatch)" class="sd-skid"/><path d="M' + r1(front + sl) + ' ' + (yR - 14) + 'l5 14h-10z" class="sd-cone"/>';
      o += txt(front + 2, key === 'momentum' ? yR - 36 : yR + 23, (i ? '× ' + nice(q[3]) + ' ' : '') + (i ? '' : stripLab), 'sd-tl', 'start');
      o += arw(x + w * 0.2, yR - 34 * s - 18, Math.max(2, 46 * q[1] * scV), 0, { cls: 'vel', head: 8, label: i ? 'v × ' + nice(q[1]) : 'v' });
    });
    return { svg: o, lab: 'Two cars on a road; the lower one has ' + changes(rel, k).replace(/<[^>]+>/g, '') + '. With the same brakes its ' + (key === 'momentum' ? 'time to stop' : 'braking distance') + ' is × ' + nice(f) + '.' };
  }
  function scRun(rel, k, t, f, g){
    var key = relKey(rel), tk = kOf(k, 't'), ak = kOf(k, 'a'), dx = tk * tk * ak, vv = tk * ak, o = rows(rel, k, f);
    var L0 = 120, scD = Math.min(1, 330 / (L0 * Math.max(1, dx))), scV = Math.min(1, 1 / Math.max(1, vv));
    [[106, 1, 1], [244, dx, vv]].forEach(function(q, i){
      var yR = q[0], x0 = 30, d = Math.max(1, L0 * q[1] * scD), w = 74 * 0.8;
      o += road(yR, 12, 468) + '<line x1="' + x0 + '" x2="' + x0 + '" y1="' + (yR - 40) + '" y2="' + (yR + 12) + '" class="sd-start"/>' + txt(x0 + 3, yR + 23, 'start, at rest', 'sd-tl', 'start');
      o += '<g opacity=".28">' + car(x0, yR, 0.8, g) + '</g>' + car(x0 + d, yR, 0.8, g);
      o += dim(x0, yR - 52, x0 + d, yR - 52, i ? 'Δx × ' + nice(q[1]) : 'Δx', 't');
      o += arw(x0 + d + w + 6, yR - 18, Math.max(2, 40 * q[2] * scV), 0, { cls: 'vel', head: 8, label: i ? 'v × ' + nice(q[2]) : 'v' });
    });
    return { svg: o, lab: 'A cart starting from rest, before and after; the lower one has ' + changes(rel, k).replace(/<[^>]+>/g, '') + ', so its ' + rel.Y.name + ' is × ' + nice(f) + '.' };
  }

  /* orbits: a satellite circling a planet (true angular-speed ratio v/r),
     or two moons pulling on each other (equal and opposite forces ∝ F). */
  function sat(x, y, ang){
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(ang * 180 / PI) + ')"><rect x="-3" y="-11" width="6" height="7" class="sd-panel"/><rect x="-3" y="4" width="6" height="7" class="sd-panel"/><rect x="-4" y="-4" width="8" height="8" rx="1.5" class="sd-satb"/></g>';
  }
  function scOrbit(rel, k, t, f, g){
    var key = relKey(rel), o = '';
    if(key === 'orbitv'){
      var rk = kOf(k, 'r'), Mk = kOf(k, 'M'), r0 = 66, sc = Math.min(1, 84 / (r0 * Math.max(1, rk))), n = [];
      var rmin = Math.min(r0 * sc, r0 * rk * sc), scV = Math.min(1, 1 / Math.max(1, f));
      [[120, r0 * sc, 1, 1], [360, r0 * rk * sc, Mk, f]].forEach(function(q, i){
        var cx = q[0], cy = 134, R = Math.max(6, Math.min(16 * Math.cbrt(q[2]), 0.55 * rmin)), w = 0.9 * (i ? f / rk : 1), ang = -w * t, sx = cx + q[1] * Math.cos(ang), sy = cy + q[1] * Math.sin(ang);
        n.push(Math.floor(w * t / (2 * PI)));
        o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(q[1]) + '" class="sd-orbit"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" fill="url(#' + g + 'pl)" class="sd-planet"/>';
        o += sat(sx, sy, ang) + S.arrow(sx, sy, 30 * q[3] * scV * Math.sin(ang), -30 * q[3] * scV * Math.cos(ang), { cls: 'vel', head: 7, width: 2.5 });
        o += dim(cx, cy + q[1] + 12, cx + q[1], cy + q[1] + 12, i ? 'r × ' + nice(rk) : 'r', 'b');
      });
      o += panels(rel, k, f, 'orbits: ' + n[0], 'orbits: ' + n[1]);
      return { svg: o, lab: 'Two satellites in circular orbits; the right orbit has radius × ' + nice(rk) + ' around a planet of mass × ' + nice(Mk) + ', so its speed is × ' + nice(f) + '.' };
    }
    var rk2 = kOf(k, 'r'), mk = kOf(k, 'm₁'), d0 = 150, scD = Math.min(1, 330 / (d0 * Math.max(1, rk2))), scF = Math.min(1, 1 / Math.max(1, f));
    o = rows(rel, k, f);
    [[84, 1, 1, 1], [222, rk2, mk, f]].forEach(function(q, i){
      var y = q[0], x1 = 70, x2 = x1 + d0 * q[1] * scD, Ra = 13 * Math.cbrt(q[2]), Rb = 13, Fl = Math.max(2, 44 * q[3] * scF);
      o += '<circle cx="' + x1 + '" cy="' + y + '" r="' + r1(Ra) + '" fill="url(#' + g + 'moon)" class="sd-moon"/><circle cx="' + r1(x2) + '" cy="' + y + '" r="' + Rb + '" fill="url(#' + g + 'moon)" class="sd-moon"/>';
      o += S.arrow(x1 + Ra + 2, y, Fl, 0, { cls: 'f-grav', head: 8 }) + S.arrow(x2 - Rb - 2, y, -Fl, 0, { cls: 'f-grav', head: 8 });
      o += txt(x1, y + Ra + 16, i ? 'm₁ × ' + nice(q[2]) : 'm₁', 'sd-tl', 'middle') + txt(x2, y + Rb + 16, 'm₂', 'sd-tl', 'middle');
      o += dim(x1, y + 30, x2, y + 30, i ? 'r × ' + nice(q[1]) : 'r', 'b');
      o += txt(x1 + Ra + 4, y - 10, i ? 'F × ' + nice(q[3]) : 'F', 'sd-tl', 'start');
    });
    return { svg: o, lab: 'Two moons pulling on each other with equal and opposite forces; on the lower row ' + changes(rel, k).replace(/<[^>]+>/g, '') + ', so each force arrow is × ' + nice(f) + '.' };
  }
  function scSurface(rel, k, t, f, g){
    var Rk = kOf(k, 'R'), Mk = kOf(k, 'M'), R0 = 58, sc = Math.min(1, 76 / (R0 * Math.max(1, Rk))), scG = Math.min(1, 1 / Math.max(1, f)), o = '';
    [[120, R0 * sc, 1, 1], [360, R0 * Rk * sc, Mk, f]].forEach(function(q, i){
      var cx = q[0], cy = 156, R = q[1];
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" fill="url(#' + g + 'pl)" class="sd-planet"/>';
      o += '<circle cx="' + cx + '" cy="' + r1(cy - R - 6) + '" r="6" fill="url(#' + g + 'bob)" class="sd-bobo"/>' + arw(cx + 18, cy - R - 46, 0, Math.max(2, 40 * q[3] * scG), { cls: 'f-grav', head: 8, label: i ? 'g × ' + nice(q[3]) : 'g' });
      o += dim(cx, cy, cx + R, cy, i ? 'R × ' + nice(Rk) : 'R', 't') + txt(cx, cy + 20, i ? 'M × ' + nice(q[2]) : 'M', 'sd-ml', 'middle');
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'Two planets with a ball on the surface; the right one has radius × ' + nice(Rk) + ' and mass × ' + nice(Mk) + ', so g at its surface is × ' + nice(f) + '.' };
  }

  /* drop: a ball let go from a ledge, with faint strobe images at equal time
     steps (the gaps grow: it speeds up); the fall time ratio is true. */
  function scDrop(rel, k, t, f, g){
    var hk = kOf(k, 'h'), gk = kOf(k, 'g'), h0 = 150, sc = Math.min(1, 180 / (h0 * Math.max(1, hk))), T0 = 1.1, cyc = T0 * Math.max(1, f) + 1.2, tt = t % cyc, o = '';
    [[120, h0 * sc, 1], [360, h0 * hk * sc, f]].forEach(function(q, i){
      var px = q[0], yG = 236, Tf = T0 * q[2], top = yG - q[1], st = 0.18;
      o += '<rect x="' + (px - 100) + '" y="' + yG + '" width="200" height="8" class="sd-grass"/><rect x="' + (px - 100) + '" y="' + (yG + 8) + '" width="200" height="6" class="sd-soil"/>';
      o += '<rect x="' + (px - 64) + '" y="' + r1(top + 8) + '" width="22" height="' + r1(yG - top - 8) + '" fill="url(#' + g + 'hatch)" class="sd-wall"/><rect x="' + (px - 70) + '" y="' + r1(top + 4) + '" width="62" height="6" rx="2" fill="url(#' + g + 'wood)" class="sd-wood"/>';
      for(var s = st; s < Tf; s += st){ var yy = top + (q[1] - 8) * (s / Tf) * (s / Tf); o += '<circle cx="' + (px - 8 + 26) + '" cy="' + r1(yy - 0) + '" r="6" class="sd-ghost"/>'; }
      var u = Math.min(1, tt / Tf), yb = top - 2 + (q[1] - 6) * u * u;
      o += '<circle cx="' + (px + 18) + '" cy="' + r1(yb) + '" r="7" fill="url(#' + g + 'bob)" class="sd-bobo"/>';
      o += dim(px + 54, top, px + 54, yG, i ? 'h × ' + nice(hk) : 'h', 'r');
    });
    if(gk !== 1) o += txt(468, 44, 'g × ' + nice(gk), 'sd-dl', 'end');
    o += panels(rel, k, f, 'faint balls: equal time steps');
    return { svg: o, lab: 'Two balls dropped from rest from ledges, with strobe images at equal time steps; on the right the height is × ' + nice(hk) + ' and g is × ' + nice(gk) + ', so the fall time is × ' + nice(f) + '.' };
  }

  /* pipe: water through a full pipe that narrows. Tracer dots are spaced
     equally in time, so they bunch where the water is slow and spread where
     it is fast (the volume per second is the same everywhere). */
  function scPipe(rel, k, t, f, g){
    var dk = kOf(k, 'd'), D = 56, d0 = 34, sc = Math.min(1, 92 / Math.max(D, d0 * dk)), o = rows(rel, k, f), u0 = 26;
    [[86, d0 * sc], [222, d0 * dk * sc]].forEach(function(q, i){
      var yc = q[0], Dw = D * sc, dn = q[1], xa = 24, xb = 160, xc = 196, xd = 300, xe = 336, xf = 456;
      function half(x){ var dd = x < xb || x > xe ? Dw : x < xc ? Dw + (dn - Dw) * (x - xb) / (xc - xb) : x <= xd ? dn : dn + (Dw - dn) * (x - xd) / (xe - xd); return dd / 2; }
      var top = 'M' + xa + ' ' + r1(yc - Dw / 2) + 'H' + xb + 'L' + xc + ' ' + r1(yc - dn / 2) + 'H' + xd + 'L' + xe + ' ' + r1(yc - Dw / 2) + 'H' + xf;
      var bot = 'M' + xa + ' ' + r1(yc + Dw / 2) + 'H' + xb + 'L' + xc + ' ' + r1(yc + dn / 2) + 'H' + xd + 'L' + xe + ' ' + r1(yc + Dw / 2) + 'H' + xf;
      o += '<path d="' + top + 'V' + r1(yc + Dw / 2) + 'H' + xe + 'L' + xd + ' ' + r1(yc + dn / 2) + 'H' + xc + 'L' + xb + ' ' + r1(yc + Dw / 2) + 'H' + xa + 'z" fill="url(#' + g + 'wat)" class="sd-water"/><path d="' + top + bot + '" class="sd-pipe"/>';
      // time-of-flight table along the pipe: dτ = dx / u(x), u = u0 (Dw / d(x))²
      var xs = [], ts = [0], N = 216; for(var j = 0; j <= N; j++) xs.push(xa + (xf - xa) * j / N);
      for(j = 1; j <= N; j++){ var xm = (xs[j] + xs[j - 1]) / 2, u = u0 * Math.pow(Dw / (2 * half(xm)), 2); ts.push(ts[j - 1] + (xs[j] - xs[j - 1]) / u); }
      var Tt = ts[N], gap = 0.62, lanes = [-0.55, 0, 0.55];
      lanes.forEach(function(ln, li){
        for(var s = ((t + li * gap / 3) % gap); s < Tt; s += gap){
          var a = 0, b = N; while(b - a > 1){ var m = (a + b) >> 1; if(ts[m] < s) a = m; else b = m; }
          var x = xs[a] + (xs[b] - xs[a]) * (s - ts[a]) / Math.max(1e-9, ts[b] - ts[a]), hw = half(x), uu = u0 * Math.pow(Dw / (2 * hw), 2), len = Math.min(26, 2 + uu * 0.035);
          o += '<line x1="' + r1(x - len) + '" x2="' + r1(x) + '" y1="' + r1(yc + ln * hw) + '" y2="' + r1(yc + ln * hw) + '" class="sd-tracer"/>';
        }
      });
      o += dim(xd + 10 + 0, yc - dn / 2, xd + 10, yc + dn / 2, '', 'r') + txt(248, r1(yc - Math.max(dn, 14) / 2 - 8), i ? 'd × ' + nice(dk) + ', v × ' + nice(f) : 'd, v', 'sd-tl', 'middle');
    });
    return { svg: o, lab: 'Water flowing through a full pipe that narrows; on the lower row the narrow part has diameter × ' + nice(dk) + ', so the water there moves × ' + nice(f) + ' as fast. Tracer dots are spaced equally in time.' };
  }

  /* squares (tiles), rectangles (garden beds), circles (pizzas, the same
     pepperoni slices: their number scales with the area) and cubes (stacked
     unit boxes): the original size is drawn as a grid inside the new one. */
  function scArea(rel, k, t, f, g){
    var key = relKey(rel), sq = rel.pic === 'square', o = '';
    var a0 = sq ? 72 : 96, b0 = sq ? 72 : 60, ka = sq ? kOf(k, 's') : kOf(k, 'ℓ'), kb = sq ? ka : kOf(k, 'w');
    var sc = Math.min(1, 196 / (a0 * Math.max(1, ka)), 160 / (b0 * Math.max(1, kb)));
    [[120, 1, 1], [360, ka, kb]].forEach(function(q, i){
      var w = a0 * q[1] * sc, h = b0 * q[2] * sc, x = q[0] - w / 2, y = 132 - h / 2, uw = a0 * sc, uh = b0 * sc;
      o += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="2" fill="url(#' + g + 'tile)" class="' + (sq ? 'sd-tilef' : 'sd-bed') + '"/>';
      for(var gx = uw; !hideY && gx < w - 0.5; gx += uw) o += '<line x1="' + r1(x + gx) + '" x2="' + r1(x + gx) + '" y1="' + r1(y) + '" y2="' + r1(y + h) + '" class="sd-grout"/>';
      for(var gy = uh; !hideY && gy < h - 0.5; gy += uh) o += '<line x1="' + r1(x) + '" x2="' + r1(x + w) + '" y1="' + r1(y + gy) + '" y2="' + r1(y + gy) + '" class="sd-grout"/>';
      if(i) o += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(uw) + '" height="' + r1(uh) + '" class="sd-orig"/>';
      o += dim(x, y + h + 12, x + w, y + h + 12, sq ? (i ? 's × ' + nice(q[1]) : 's') : (i ? 'ℓ × ' + nice(q[1]) : 'ℓ'), 'b');
      if(!sq) o += dim(x - 12, y, x - 12, y + h, i ? 'w × ' + nice(q[2]) : 'w');
    });
    o += panels(rel, k, f, 'one tile of the original', hideY ? '' : 'dashed: the original');
    return { svg: o, lab: (sq ? 'Two square tiles' : 'Two rectangular garden beds') + ' with the original drawn as a grid inside the new one; the area is × ' + nice(f) + '.' };
  }
  function scCircle(rel, k, t, f, g){
    var rk = kOf(k, 'r'), r0 = 42, sc = Math.min(1, 90 / (r0 * Math.max(1, rk))), o = '', n0 = hideY ? 8 : Math.max(6, Math.round(6 / f)), pr = 0.4 * r0 * sc / Math.sqrt(n0);
    [[120, r0 * sc, n0], [360, r0 * rk * sc, hideY ? 0 : Math.round(n0 * f)]].forEach(function(q, i){
      var cx = q[0], cy = 128, R = q[1], N = Math.min(400, q[2]);
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" class="sd-crust"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R * 0.86) + '" class="sd-cheese"/>';
      // same-size slices in a sunflower spiral: their number scales with the area
      for(var j = 0; j < N; j++){ var rr = (R * 0.86 - pr - 1) * Math.sqrt((j + 0.5) / N), an = j * 2.39996; o += '<circle cx="' + r1(cx + rr * Math.cos(an)) + '" cy="' + r1(cy + rr * Math.sin(an)) + '" r="' + r1(pr) + '" class="sd-pep"/>'; }
      o += dim(cx, cy + R + 12, cx + R, cy + R + 12, i ? 'r × ' + nice(rk) : 'r', 'b');
    });
    o += hideY ? panels(rel, k, f, 'a pizza') : panels(rel, k, f, n0 + ' slices fit', Math.round(n0 * f) + ' slices fit');
    return { svg: o, lab: 'Two pizzas with same-size pepperoni slices; the right one has radius × ' + nice(rk) + ', so its area (and the number of slices that fit) is × ' + nice(f) + '.' };
  }
  function scCube(rel, k, t, f, g){
    var kk = kOf(k, 's'), e0 = 66, sc = Math.min(1, 124 / (e0 * Math.max(1, kk))), o = '';
    [[120, 1], [360, kk]].forEach(function(q, i){
      var e = e0 * q[1] * sc, u = e0 * sc, d = e * 0.5, dy = d * 0.6, x = q[0] - (e + d) / 2, yb = 138 + (e + dy) / 2, yt = yb - e;
      o += '<path d="M' + r1(x) + ' ' + r1(yt) + 'l' + r1(d) + ' ' + r1(-dy) + 'h' + r1(e) + 'l' + r1(-d) + ' ' + r1(dy) + 'z" class="sd-ctop"/>';
      o += '<path d="M' + r1(x + e) + ' ' + r1(yb) + 'v' + r1(-e) + 'l' + r1(d) + ' ' + r1(-dy) + 'v' + r1(e) + 'z" class="sd-cside"/>';
      o += '<rect x="' + r1(x) + '" y="' + r1(yt) + '" width="' + r1(e) + '" height="' + r1(e) + '" class="sd-cfront"/>';
      var gl = '';
      for(var a = u; !hideY && a < e - 0.5; a += u){
        var fa = a / e;
        gl += 'M' + r1(x + a) + ' ' + r1(yt) + 'v' + r1(e) + 'M' + r1(x) + ' ' + r1(yt + a) + 'h' + r1(e);           // front
        gl += 'M' + r1(x + a) + ' ' + r1(yt) + 'l' + r1(d) + ' ' + r1(-dy) + 'M' + r1(x + d * fa) + ' ' + r1(yt - dy * fa) + 'h' + r1(e); // top
        gl += 'M' + r1(x + e + d * fa) + ' ' + r1(yt - dy * fa) + 'v' + r1(e) + 'M' + r1(x + e) + ' ' + r1(yt + a) + 'l' + r1(d) + ' ' + r1(-dy); // side
      }
      if(gl) o += '<path d="' + gl + '" class="sd-grout"/>';
      if(i) o += '<rect x="' + r1(x) + '" y="' + r1(yb - u) + '" width="' + r1(u) + '" height="' + r1(u) + '" class="sd-orig"/>';
      o += dim(x, yb + 12, x + e, yb + 12, i ? 's × ' + nice(q[1]) : 's', 'b');
    });
    o += panels(rel, k, f, 'one box', hideY ? '' : 'grid: boxes of the original size');
    return { svg: o, lab: 'Two cube-shaped boxes; the right one has edge × ' + nice(kk) + ' and is drawn as a stack of the original box, so its volume is × ' + nice(f) + '.' };
  }

  /* ---- more scenes: every remaining relation gets a real object */
  function tank(x, yT, w, h, wl, g){ // glass tank, water from wl down to the floor
    return '<rect x="' + r1(x) + '" y="' + r1(wl) + '" width="' + r1(w) + '" height="' + r1(yT + h - wl) + '" fill="url(#' + g + 'wat)" class="sd-water" opacity=".75"/>' +
      '<line x1="' + r1(x) + '" x2="' + r1(x + w) + '" y1="' + r1(wl) + '" y2="' + r1(wl) + '" class="sd-surf"/>' +
      '<path d="M' + r1(x) + ' ' + r1(yT) + 'V' + r1(yT + h) + 'H' + r1(x + w) + 'V' + r1(yT) + '" class="sd-glassw"/>';
  }
  function bar(x, yb, hgt, lab){ return '<rect x="' + r1(x) + '" y="' + r1(yb - hgt) + '" width="16" height="' + r1(Math.max(1.5, hgt)) + '" rx="2" class="sd-ybar"/><line x1="' + r1(x - 5) + '" x2="' + r1(x + 21) + '" y1="' + r1(yb) + '" y2="' + r1(yb) + '" class="sd-axis"/>' + txt(x + 8, yb + 14, lab, 'sd-tl', 'middle'); }
  function ysym(rel){ return sub(rel.Y.sym).replace(/<sub>/g, '<tspan dy="3" font-size=".75em">').replace(/<\/sub>/g, '</tspan>'); }
  function plain(rel, k){ return changes(rel, k).replace(/<[^>]+>/g, ''); }
  function scTrip(rel, k, t, f, g){
    var vk = kOf(k, 'v'), dk = kOf(k, 'd'), o = rows(rel, k, f), L0 = 150, scD = Math.min(1, 300 / (L0 * Math.max(1, dk))), T0 = 70, scT = Math.min(1, 300 / (T0 * Math.max(1, f)));
    [[106, 1, 1, 1], [244, vk, dk, f]].forEach(function(q, i){
      var yR = q[0], x0 = 40, d = L0 * q[2] * scD;
      o += road(yR, 12, 468) + car(x0, yR, 0.7, g) + '<path d="M' + r1(x0 + 52 + d) + ' ' + (yR - 30) + 'v30M' + r1(x0 + 52 + d) + ' ' + (yR - 30) + 'h14v9h-14" class="sd-flag"/>';
      o += dim(x0 + 52, yR + 20, x0 + 52 + d, yR + 20, i ? 'd × ' + nice(q[2]) : 'd', 'b');
      o += arw(x0 + 8, yR - 34, Math.max(2, 36 * q[1] / Math.max(1, vk)), 0, { cls: 'vel', head: 7, label: i ? 'v × ' + nice(q[1]) : 'v' });
      o += '<rect x="' + (x0 + 130) + '" y="' + (yR - 44) + '" width="' + r1(Math.max(2, T0 * q[3] * scT)) + '" height="10" rx="5" class="sd-tbar"/>' + txt(x0 + 126, yR - 35, 't', 'sd-tl', 'end');
    });
    return { svg: o, lab: 'A bus on a trip, before and after; the lower one has ' + plain(rel, k) + ', so the time bar is × ' + nice(f) + '.' };
  }
  function cart(x, yR, s, g, lab){
    var w = 60 * s, h = 26 * s;
    return '<rect x="' + r1(x) + '" y="' + r1(yR - h - 8) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="4" fill="url(#' + g + 'car)" class="sd-carb"/>' +
      [0.22, 0.78].map(function(p){ return '<circle cx="' + r1(x + w * p) + '" cy="' + (yR - 6) + '" r="6" class="sd-tire"/><circle cx="' + r1(x + w * p) + '" cy="' + (yR - 6) + '" r="2.4" class="sd-hub"/>'; }).join('') +
      (lab ? txt(x + w / 2, yR - 8 - h / 2 + 4, lab, 'sd-cl', 'middle') : '');
  }
  function track(y){ return '<rect x="12" y="' + y + '" width="456" height="6" rx="2" fill="url(#' + g0 + 'met)" class="sd-metal"/>'; }
  var g0 = '';
  function scNewton(rel, k, t, f, g){
    g0 = g; var Fk = kOf(k, 'F'), mk = kOf(k, 'm'), o = rows(rel, k, f), scF = Math.min(1, 1 / Math.max(1, Fk)), scA = Math.min(1, 1 / Math.max(1, f));
    [[106, 1, 1, 1], [244, Fk, mk, f]].forEach(function(q, i){
      var yR = q[0], s = Math.min(1.5, Math.cbrt(q[2])), x = 190, w = 60 * s;
      o += track(yR) + cart(x, yR, s, g, i ? 'm × ' + nice(q[2]) : 'm');
      o += '<path d="M' + r1(x - 40) + ' ' + r1(yR - 22) + 'h-16v-12h16z" class="sd-hand"/>' + S.arrow(x - 70 - 50 * q[1] * scF + 20, yR - 20, 50 * q[1] * scF, 0, { cls: 'f-applied', head: 8 });
      o += txt(x - 46, yR - 44, i ? 'F × ' + nice(q[1]) : 'F', 'sd-dl', 'end');
      o += arw(x + w + 16, yR - 20, Math.max(2, 70 * q[3] * scA), 0, { cls: 'acc', head: 8, label: i ? 'a × ' + nice(q[3]) : 'a' });
    });
    return { svg: o, lab: 'A cart pushed along a frictionless track; the lower one has ' + plain(rel, k) + ', so its acceleration arrow is × ' + nice(f) + '.' };
  }
  function scCentri(rel, k, t, f, g){
    var vk = kOf(k, 'v'), rk = kOf(k, 'r'), r0 = 64, sc = Math.min(1, 86 / (r0 * Math.max(1, rk))), scA = Math.min(1, 1 / Math.max(1, f)), scV = Math.min(1, 1 / Math.max(1, vk)), o = '';
    [[120, r0 * sc, 1, 1], [360, r0 * rk * sc, vk, f]].forEach(function(q, i){
      var cx = q[0], cy = 134, R = q[1], w = 0.8 * q[2] / (q[1] / (r0 * sc)), an = -w * t, x = cx + R * Math.cos(an), y = cy + R * Math.sin(an);
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" class="sd-track"/><circle cx="' + cx + '" cy="' + cy + '" r="2.5" class="sd-pin"/>';
      o += S.arrow(x, y, -Math.cos(an) * Math.min(R - 6, 44 * q[3] * scA), -Math.sin(an) * Math.min(R - 6, 44 * q[3] * scA), { cls: 'acc', head: 7 });
      o += S.arrow(x, y, 34 * q[2] * scV * Math.sin(an), -34 * q[2] * scV * Math.cos(an), { cls: 'vel', head: 7 });
      o += '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(an * 180 / PI) + ')"><rect x="-6" y="-10" width="12" height="20" rx="4" fill="url(#' + g + 'car)" class="sd-carb"/></g>';
      o += dim(cx, cy + R + 12, cx + R, cy + R + 12, i ? 'r × ' + nice(rk) : 'r', 'b');
    });
    o += '<g>' + arw(18, 236, 22, 0, { cls: 'vel', head: 6, width: 2.5, label: 'v' }) + arw(70, 236, 22, 0, { cls: 'acc', head: 6, width: 2.5, label: 'a_c' }) + '</g>';
    o += panels(rel, k, f);
    return { svg: o, lab: 'Top view of a car on a circular track, with its velocity and centripetal acceleration arrows; the right one has ' + plain(rel, k) + ', so a_c is × ' + nice(f) + '.' };
  }
  function scRange(rel, k, t, f, g){
    var vk = kOf(k, 'v₀'), o = rows(rel, k, f), R0 = 150, sc = Math.min(1, 380 / (R0 * Math.max(1, f))), Tf = 1.2, cyc = Tf * Math.max(1, vk) + 1;
    [[118, 1, 1], [256, vk, f]].forEach(function(q, i){
      var yG = q[0], x0 = 40, R = R0 * q[2] * sc, Hm = Math.min(76, R * 0.36), d = 'M' + x0 + ' ' + yG + 'Q' + r1(x0 + R / 2) + ' ' + r1(yG - 2 * Hm) + ' ' + r1(x0 + R) + ' ' + yG;
      o += '<rect x="12" y="' + yG + '" width="456" height="7" class="sd-grass"/><path d="' + d + '" class="sd-traj"/>';
      var u = Math.min(1, (t % cyc) / (Tf * q[1])), bx = x0 + R * u, by = yG - 4 * Hm * u * (1 - u) - 6;
      o += '<circle cx="' + r1(bx) + '" cy="' + r1(by) + '" r="6" fill="url(#' + g + 'bob)" class="sd-bobo"/>';
      o += arw(x0, yG - 6, 28 * q[1] / Math.max(1, vk) * 0.7, -28 * q[1] / Math.max(1, vk) * 0.7, { cls: 'vel', head: 7, label: i ? 'v₀ × ' + nice(q[1]) : 'v₀' });
      o += dim(x0, yG + 14, x0 + R, yG + 14, i ? 'R × ' + nice(q[2]) : 'R', 'b');
    });
    return { svg: o, lab: 'A ball launched at the same angle over level ground; the lower one has launch speed × ' + nice(vk) + ', so its range is × ' + nice(f) + '.' };
  }
  function diver(x, y){ return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')"><ellipse cx="0" cy="0" rx="16" ry="5.5" class="sd-diver"/><circle cx="-19" cy="-1" r="5" class="sd-diver"/><rect x="-24" y="-4" width="6" height="4" rx="1" class="sd-mask"/><path d="M14 -2l10 -5v12z" class="sd-diver"/><rect x="-8" y="-10" width="14" height="5" rx="2.5" class="sd-tankd"/></g>'; }
  function scPress(rel, k, t, f, g){
    var hk = kOf(k, 'h'), rk = kOf(k, 'ρ'), h0 = 70, sc = Math.min(1, 160 / (h0 * Math.max(1, hk))), scP = Math.min(1, 1 / Math.max(1, f)), o = '';
    [[120, 1, 1, 1], [360, hk, rk, f]].forEach(function(q, i){
      var x = q[0] - 96, wl = 50, d = h0 * q[1] * sc;
      o += '<g style="filter:saturate(' + (0.8 + 0.4 * Math.min(2, q[2])).toFixed(2) + ') brightness(' + (1.08 - 0.1 * Math.min(2, q[2])).toFixed(2) + ')">' + tank(x, 40, 150, 196, wl, g) + '</g>';
      o += diver(x + 70, wl + d) + dim(x + 18, wl, x + 18, wl + d, i ? 'h × ' + nice(q[1]) : 'h', 'r');
      o += bar(q[0] + 70, 230, 150 * 0.4 * q[3] * scP, 'P');
      if(i && q[2] !== 1) o += txt(x + 140, wl + 18, 'ρ × ' + nice(q[2]), 'sd-dl', 'end');
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'A diver under water at depth h, with a gauge-pressure bar; the right one has ' + plain(rel, k) + ', so the gauge pressure is × ' + nice(f) + '.' };
  }
  function scTorri(rel, k, t, f, g){
    var hk = kOf(k, 'h'), h0 = 60, sc = Math.min(1, 150 / (h0 * Math.max(1, hk))), o = '', yH = 196, scV = Math.min(1, 1 / Math.max(1, f));
    [[120, 1, 1], [360, hk, f]].forEach(function(q, i){
      var x = q[0] - 84, wl = yH - h0 * q[1] * sc, v = 70 * q[2] * scV, drop = 40, reach = v * 0.9;
      o += tank(x, 38, 80, yH - 38 + 18, wl, g) + '<circle cx="' + (x + 80) + '" cy="' + yH + '" r="3" class="sd-pin"/>';
      o += '<path d="M' + (x + 80) + ' ' + yH + 'Q' + r1(x + 80 + reach * 0.55) + ' ' + yH + ' ' + r1(x + 80 + reach) + ' ' + (yH + drop) + '" class="sd-jet"/>';
      o += arw(x + 84, yH - 14, Math.max(2, v * 0.7), 0, { cls: 'vel', head: 7, label: i ? 'v × ' + nice(q[2]) : 'v' });
      o += dim(x - 10, wl, x - 10, yH, i ? 'h × ' + nice(q[1]) : 'h') + '<rect x="' + (x - 20) + '" y="' + (yH + 40) + '" width="220" height="5" class="sd-soil"/>';
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'Water leaking from a small hole a depth h below the surface; the right one is × ' + nice(hk) + ' as deep, so the water leaves × ' + nice(f) + ' as fast.' };
  }
  function scBuoy(rel, k, t, f, g){
    var sk = kOf(k, 's'), rk = kOf(k, 'ρ'), e0 = 40, sc = Math.min(1, 80 / (e0 * Math.max(1, sk))), scF = Math.min(1, 1 / Math.max(1, f)), o = '';
    [[120, 1, 1, 1], [360, sk, rk, f]].forEach(function(q, i){
      var x = q[0] - 90, e = e0 * q[1] * sc, cx = q[0] - 20, cy = 168, Fl = Math.max(2, 70 * q[3] * scF);
      o += '<g style="filter:saturate(' + (0.8 + 0.4 * Math.min(2, q[2])).toFixed(2) + ')">' + tank(x, 58, 150, 176, 76, g) + '</g>';
      o += '<path d="M' + cx + ' 40V' + r1(cy - e / 2) + '" class="sd-string"/><path d="M' + (cx - 12) + ' 34h24v6h-24z" class="sd-metal" fill="url(#' + g + 'met)"/>';
      o += '<rect x="' + r1(cx - e / 2) + '" y="' + r1(cy - e / 2) + '" width="' + r1(e) + '" height="' + r1(e) + '" rx="2" fill="url(#' + g + 'brass)" class="sd-brass"/>';
      o += arw(cx + e / 2 + 14, cy + Fl / 2, 0, -Fl, { cls: 'f-buoy', head: 8, label: i ? 'F_b × ' + nice(q[3]) : 'F_b' });
      o += dim(cx - e / 2, cy + e / 2 + 12, cx + e / 2, cy + e / 2 + 12, i ? 's × ' + nice(q[1]) : 's', 'b');
      if(i && q[2] !== 1) o += txt(x + 144, 96, 'ρ × ' + nice(q[2]), 'sd-dl', 'end');
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'A cube held fully under water on a string, with the buoyant force arrow; the right one has ' + plain(rel, k) + ', so the buoyant force is × ' + nice(f) + '.' };
  }
  function scTorque(rel, k, t, f, g){
    var rk = kOf(k, 'r'), Fk = kOf(k, 'F'), L = 170, r0 = 70, sc = Math.min(1, 1 / Math.max(1, rk) * 1.0), scF = Math.min(1, 1 / Math.max(1, Fk)), o = '';
    [[56, 1, 1, 1], [296, rk, Fk, f]].forEach(function(q, i){
      var x0 = q[0], yD = 116, rr = Math.min(L - 6, r0 * q[1] * (rk > 2.4 ? 2.4 / rk : 1));
      o += '<rect x="' + (x0 - 14) + '" y="' + (yD - 34) + '" width="10" height="80" fill="url(#' + g + 'hatch)" class="sd-wall"/>';
      o += '<rect x="' + x0 + '" y="' + (yD - 5) + '" width="' + L + '" height="10" rx="2" fill="url(#' + g + 'wood)" class="sd-wood"/><circle cx="' + x0 + '" cy="' + yD + '" r="5" class="sd-pin"/>';
      o += S.arrow(x0 + rr, yD + 8 + 54 * q[2] * scF, 0, -54 * q[2] * scF, { cls: 'f-applied', head: 8 }) + txt(x0 + rr + 8, yD + 8 + 54 * q[2] * scF, i ? 'F × ' + nice(q[2]) : 'F', 'sd-al', 'start');
      o += dim(x0, yD - 18, x0 + rr, yD - 18, i ? 'r × ' + nice(q[1]) : 'r', 't');
      var ra = 26, sw = Math.min(150, 50 * q[3] / Math.max(1, f) * 1.6);
      o += '<path d="M' + r1(x0 + ra) + ' ' + yD + 'A' + ra + ' ' + ra + ' 0 0 0 ' + r1(x0 + ra * Math.cos(sw * PI / 180)) + ' ' + r1(yD - ra * Math.sin(sw * PI / 180)) + '" class="sd-tarc" style="stroke-width:' + (2 + 3 * q[3] / Math.max(1, f)).toFixed(1) + '"/>' + txt(x0 + 4, yD + 36, 'τ', 'sd-dl', 'middle');
    });
        o += panels(rel, k, f, 'top view of a door on its hinge');
    return { svg: o, lab: 'Top view of a door on its hinge pushed perpendicular to it; the right one has ' + plain(rel, k) + ', so the torque is × ' + nice(f) + '.' };
  }
  function scInertia(rel, k, t, f, g){
    var rk = kOf(k, 'r'), mk = kOf(k, 'm'), r0 = 50, sc = Math.min(1, 92 / (r0 * Math.max(1, rk))), o = '';
    [[120, 1, 1], [360, rk, mk]].forEach(function(q, i){
      var cx = q[0], cy = 132, R = r0 * q[1] * sc, an = -0.9 * t, x = cx + R * Math.cos(an), y = cy + R * Math.sin(an), b = 8 * Math.cbrt(q[2]);
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" class="sd-orbit"/><line x1="' + cx + '" y1="' + cy + '" x2="' + r1(x) + '" y2="' + r1(y) + '" class="sd-rod"/>';
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="url(#' + g + 'met)" class="sd-metal"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(b) + '" fill="url(#' + g + 'bob)" class="sd-bobo"/>';
      o += dim(cx, cy + R + 14, cx + R, cy + R + 14, i ? 'r × ' + nice(q[1]) : 'r', 'b') + (i && q[2] !== 1 ? txt(x, y - b - 6, 'm × ' + nice(q[2]), 'sd-dl', 'middle') : '');
    });
    o += panels(rel, k, f, 'same spin rate');
    return { svg: o, lab: 'Top view of a small mass on a light rod spinning about an axis; the right one has ' + plain(rel, k) + ', so its rotational inertia is × ' + nice(f) + '.' };
  }
  function scRotKE(rel, k, t, f, g){
    var wk = kOf(k, 'ω'), Ik = kOf(k, 'I'), o = '';
    [[120, 1, 1], [360, wk, Ik]].forEach(function(q, i){
      var cx = q[0], cy = 130, R = 48 * Math.min(1.7, Math.pow(q[2], 1 / 3)), an = -1.2 * q[1] * t, sp = '';
      for(var j = 0; j < 6; j++){ var a = an + j * PI / 3; sp += 'M' + cx + ' ' + cy + 'L' + r1(cx + R * 0.82 * Math.cos(a)) + ' ' + r1(cy + R * 0.82 * Math.sin(a)); }
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R) + '" fill="url(#' + g + 'met)" class="sd-metal"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R * 0.82) + '" class="sd-fwin"/><path d="' + sp + '" class="sd-spoke"/><circle cx="' + cx + '" cy="' + cy + '" r="7" class="sd-pin"/>';
      o += '<circle cx="' + r1(cx + R * 0.91 * Math.cos(an)) + '" cy="' + r1(cy + R * 0.91 * Math.sin(an)) + '" r="3.5" class="sd-dotm"/>';
      var a1 = -150 * PI / 180, a2 = -150 * PI / 180 + Math.min(2.4, 0.9 * q[1]), Ra = R + 12;
      o += '<path d="M' + r1(cx + Ra * Math.cos(a1)) + ' ' + r1(cy + Ra * Math.sin(a1)) + 'A' + r1(Ra) + ' ' + r1(Ra) + ' 0 0 1 ' + r1(cx + Ra * Math.cos(a2)) + ' ' + r1(cy + Ra * Math.sin(a2)) + '" class="sd-tarc"/>' + txt(cx - Ra - 4, cy - Ra + 10, i ? 'ω × ' + nice(q[1]) : 'ω', 'sd-dl', 'end');
      o += txt(cx, cy + R + 22, i ? 'I × ' + nice(q[2]) : 'I', 'sd-tl', 'middle');
    });
    o += panels(rel, k, f);
    return { svg: o, lab: 'Two spinning flywheels; the right one has ' + plain(rel, k) + ', so its rotational kinetic energy is × ' + nice(f) + '.' };
  }
  function scLift(rel, k, t, f, g){
    var key = relKey(rel), o = '';
    if(key === 'pegrav'){
      var hk = kOf(k, 'Δh'), mk = kOf(k, 'm'), h0 = 70, sc = Math.min(1, 150 / (h0 * Math.max(1, hk)));
      [[120, hk === hk ? 1 : 1, 1, 1], [360, hk, mk, f]].forEach(function(q, i){
        var x = q[0] - 60, yF = 228, hS = h0 * q[1] * sc, s = 26 * Math.min(1.5, Math.cbrt(q[2]));
        o += '<rect x="' + (x - 30) + '" y="' + yF + '" width="180" height="6" class="sd-soil"/><rect x="' + (x + 30) + '" y="' + r1(yF - hS) + '" width="80" height="7" rx="2" fill="url(#' + g + 'wood)" class="sd-wood"/><path d="M' + (x + 106) + ' ' + r1(yF - hS + 7) + 'V' + yF + '" class="sd-leg"/>';
        o += '<rect x="' + r1(x - 20) + '" y="' + r1(yF - s) + '" width="' + r1(s) + '" height="' + r1(s) + '" rx="2" class="sd-box" opacity=".35"/>';
        o += '<rect x="' + r1(x + 54) + '" y="' + r1(yF - hS - s) + '" width="' + r1(s) + '" height="' + r1(s) + '" rx="2" class="sd-box"/><path d="M' + r1(x + 54) + ' ' + r1(yF - hS - s / 2) + 'h' + r1(s) + '" class="sd-tape"/>';
        o += dim(x + 20, yF - hS, x + 20, yF, i ? 'Δh × ' + nice(q[1]) : 'Δh') + (i && q[2] !== 1 ? txt(x + 54 + s / 2, yF - hS - s - 6, 'm × ' + nice(q[2]), 'sd-dl', 'middle') : '');
        o += bar(q[0] + 86, yF, Math.max(1.5, 60 * q[3] / Math.max(1, f)), 'ΔU');
      });
      o += panels(rel, k, f);
      return { svg: o, lab: 'A box lifted from the floor onto a shelf; the right one has ' + plain(rel, k) + ', so its change in gravitational potential energy is × ' + nice(f) + '.' };
    }
    var tk = kOf(k, 'Δt'), Wk = kOf(k, 'W'), cyc = 1.6 * Math.max(1, tk) + 1, scP = Math.min(1, 1 / Math.max(1, f));
    [[120, tk, Wk, 1, 1], [360, tk, Wk, 0, f]].forEach(function(q, i){
      var x = q[0] - 40, Tl = 1.6 * (i ? q[1] : 1), u = Math.min(1, (t % cyc) / Tl), hi = 130, yL = 220 - hi * u, s = 24 * Math.min(1.5, Math.cbrt(i ? q[2] : 1));
      o += '<rect x="' + (x - 10) + '" y="42" width="60" height="30" rx="5" fill="url(#' + g + 'car)" class="sd-carb"/><circle cx="' + (x + 20) + '" cy="57" r="11" fill="url(#' + g + 'met)" class="sd-metal"/>' + txt(x + 20, 36, 'motor', 'sd-tl', 'middle');
      o += '<line x1="' + (x + 31) + '" y1="57" x2="' + (x + 31) + '" y2="' + r1(yL - s) + '" class="sd-string"/>' + '<rect x="' + r1(x + 31 - s / 2) + '" y="' + r1(yL - s) + '" width="' + r1(s) + '" height="' + r1(s) + '" rx="2" fill="url(#' + g + 'brass)" class="sd-brass"/>';
      o += '<rect x="' + (x - 20) + '" y="220" width="110" height="5" class="sd-soil"/>' + txt(x - 18, 100, i ? 'Δt × ' + nice(q[1]) : 'Δt', 'sd-dl', 'start') + (i && q[2] !== 1 ? txt(x - 18, 118, 'W × ' + nice(q[2]), 'sd-dl', 'start') : '');
      o += bar(q[0] + 70, 220, Math.max(1.5, 60 * q[4] * scP), 'P');
    });
    o += panels(rel, k, f, 'lifts in Δt');
    return { svg: o, lab: 'A motor lifting a load; the right one has ' + plain(rel, k) + ', so its average power is × ' + nice(f) + '.' };
  }
  function scImpulse(rel, k, t, f, g){
    var tk = kOf(k, 'Δt'), o = '', scF = Math.min(1, 1 / Math.max(1, f));
    [[120, 1, 1], [360, tk, f]].forEach(function(q, i){
      var cx = q[0], th = Math.min(60, 12 * q[1]), yF = 226, top = yF - th;
      o += '<rect x="' + (cx - 80) + '" y="' + yF + '" width="160" height="6" class="sd-soil"/><rect x="' + (cx - 46) + '" y="' + r1(top) + '" width="92" height="' + r1(th) + '" rx="' + r1(Math.min(8, th / 2)) + '" class="sd-cush"/>';
      o += '<ellipse cx="' + cx + '" cy="' + r1(top - 15) + '" rx="11" ry="15" class="sd-egg"/>';
      o += arw(cx + 30, top - 2, 0, -Math.max(2, 80 * q[2] * scF), { cls: 'f-normal', head: 8, label: i ? 'F × ' + nice(q[2]) : 'F' });
      o += txt(cx - 50, r1(top + th / 2 + 4), i ? 'stops in Δt × ' + nice(q[1]) : 'stops in Δt', 'sd-tl', 'end');
    });
    o += panels(rel, k, f, 'same Δp in both');
    return { svg: o, lab: 'An egg stopped by a softer surface; the right one takes Δt × ' + nice(tk) + ' to stop with the same change in momentum, so the average force is × ' + nice(f) + '.' };
  }
  var SCENES = { trip: scTrip, newton: scNewton, centri: scCentri, range: scRange, press: scPress, torri: scTorri, buoy: scBuoy, torque: scTorque, inertia: scInertia, rotke: scRotKE, lift: scLift, impulse: scImpulse, pendulum: scPend, spring: scSpring, car: scCar, run: scRun, orbit: scOrbit, surface: scSurface, drop: scDrop, pipe: scPipe, square: scArea, rect: scArea, circle: scCircle, cube: scCube };
  var ANIM = { pendulum: 1, spring: 1, orbit: 1, drop: 1, pipe: 1, centri: 1, range: 1, inertia: 1, rotke: 1, lift: 1 };
  function pic(rel, k, t, f){
    var fn = SCENES[sceneOf(rel)];
    if(!fn) return '';
    var g = 'sd' + (++uid) + '-', r = fn(rel, k, t, f, g);
    return svgOut(W, H, r.lab, defs(g) + r.svg);
  }
  /* Bars: for each variable and the result, a "before" bar of 1 and an
     "after" bar of its factor, on one linear scale. */
  function bars(rel, k, f, mine){
    var hide = f == null, off = !hide && mine != null && isFinite(mine) && mine > 0 && Math.abs(mine / f - 1) > 0.012;
    var items = rel.vars.map(function(v){ return { sym: v.sym, k: kOf(k, v.sym), p: v.p, name: v.name }; }).concat([{ sym: rel.Y.sym, k: hide ? 1 : f, y: true, name: rel.Y.name, hide: hide }]);
    var top = Math.max(1, Math.max.apply(null, items.map(function(x){ return x.k; }).concat(off ? [Math.min(mine, 16)] : [])));
    var W = 400, rowH = 46, H = 22 + items.length * rowH, x0 = 92, bw = W - x0 - 72, out = '';
    items.forEach(function(it, i){
      var y = 16 + i * rowH, b1 = bw / top, b2 = bw * it.k / top;
      out += '<text x="' + (x0 - 10) + '" y="' + (y + 24) + '" text-anchor="end" class="sd-sym' + (it.y ? ' sd-y' : '') + '">' + sub(it.sym).replace(/<sub>/g, '<tspan dy="4" font-size=".7em">').replace(/<\/sub>/g, '</tspan><tspan dy="-4"></tspan>') + '</text>';
      out += '<rect x="' + x0 + '" y="' + (y + 4) + '" width="' + b1.toFixed(1) + '" height="14" rx="3" class="sd-b0"/>' + (it.hide ? '<rect x="' + x0 + '" y="' + (y + 21) + '" width="' + bw + '" height="14" rx="3" class="sd-bq"/>' : '<rect x="' + x0 + '" y="' + (y + 21) + '" width="' + Math.max(1.5, b2).toFixed(1) + '" height="14" rx="3" class="sd-b1' + (it.y ? ' y' : '') + '"/>');
      out += '<text x="' + (it.hide ? x0 + bw / 2 : x0 + Math.max(b1, b2) + 8).toFixed(1) + '" y="' + (y + 33) + '"' + (it.hide ? ' text-anchor="middle"' : '') + ' class="sd-k' + (it.y ? ' sd-y' : '') + '">' + (it.hide ? '× ?' : '× ' + esc(nice(it.k))) + '</text>';
      // Test yourself: the student's own factor, dashed, under the right one.
      if(it.y && off){ var bm = bw * Math.min(mine, 16) / top; out += '<rect x="' + x0 + '" y="' + (y + 40) + '" width="' + Math.max(1.5, bm).toFixed(1) + '" height="10" rx="3" class="sd-mine"/><text x="' + (x0 + Math.max(bm, 0) + 8).toFixed(1) + '" y="' + (y + 50) + '" class="sd-k sd-mine-t">yours × ' + esc(nice(mine)) + '</text>'; }
    });
    if(off) H += 18;
    var lab = 'Bars before (light) and after (dark): ' + items.map(function(it){ return it.sym.replace(/_/g, '') + (it.hide ? ' × ? (to find)' : ' × ' + nice(it.k)); }).join(', ') + '.' + (off ? ' Your answer, × ' + nice(mine) + ', is the dashed bar.' : '');
    return S.svg(W, H, lab, out).replace('class="phys-scene"', 'class="phys-scene sd-svg sd-bars"');
  }

  /* -------------------------------------------------------------- mount */
  T.mount('scaling-drills', function(app, data){
    document.body.classList.add('sd2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'scaling-drills', labels: ['Explore', 'Test yourself'],
      explore: function(host){ ex = explore2(host, data, kit); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-scaling-drills-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea: when
     one quantity is multiplied, the result changes by that factor raised to its power in the equation. Six drawn
     situations (quiet chips on the picture): two moons pulling on each other, a stretched spring, a moving pickup, a
     car on a round track, a pendulum, a wrench on a bolt. Main control: the factor handle on the quantity in the
     picture (pull the moon away, stretch the spring, lengthen the speed arrow...), snapping to ×½, ×1, ×2, ×3, ×4.
     The result is drawn in the "before and now" strip under the picture: the before bar is one unit and the now bar
     is made of before sized units, so ×4 is seen as four of them and ×¼ as a quarter of one; a pill names the factor.
     Two tabs: One change (one handle) and Two changes (two handles: the factors multiply). The pendulum swings with its
     real period, so a longer one is seen to swing slower. Factors: SD.EX (the relations' powers from SD.REL). */
  var NSS = 'http://www.w3.org/2000/svg';
  var EXR = [
    // tag2: the side of the second handle's tag (and its one time cue) in Two changes; names / say: the scene's own
    // words where the relation's are another situation's (the torque relation speaks of a door and its hinge)
    { key: 'gravity', chip: 'Gravity', a: 0, b: 1, cue: 'Drag the moon away', tag2: 'up', cue2: 'right' },
    { key: 'spring', chip: 'Spring', a: 0, b: 1, cue: 'Drag to stretch', tag2: 'right' },
    { key: 'ke', chip: 'Kinetic energy', a: 0, b: 1, cue: 'Drag the speed arrow', tag2: 'up' },
    { key: 'centripetal', chip: 'Round track', a: 0, b: 1, cue: 'Drag the speed arrow', tag2: 'down' },
    { key: 'pendulum', chip: 'Pendulum', a: 0, b: 1, cue: 'Drag the bob down', tag2: 'down' },
    { key: 'torque', chip: 'Wrench', a: 0, b: 1, cue: 'Drag the hand along', tag2: 'right', say: 'a push on a wrench', names: ['distance from the bolt to the hand', 'perpendicular push'] }
  ];
  var KS1 = [0.5, 1, 2, 3, 4], KS2 = [0.5, 1, 2, 3];
  var SPURP = { one: 'Change one quantity: how much does the result change?', two: 'Change two at once: the factors multiply.' };
  function scl(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function snow(){ return window.performance ? performance.now() : Date.now(); }
  /* a factor as it reads: ×4, ×¼, ×1/16, ×1.41 */
  var FR = { 0.5: '½', 0.25: '¼', 0.75: '¾' };
  function fTxt(f){
    if(Math.abs(f - Math.round(f)) < 1e-9) return String(Math.round(f));
    for(var k in FR) if(Math.abs(f - +k) < 1e-9) return FR[k];
    var inv = 1 / f; if(Math.abs(inv - Math.round(inv)) < 1e-9) return '1/' + Math.round(inv);
    for(var n = 2; n <= 9; n++){ var m = f * n; if(Math.abs(m - Math.round(m)) < 1e-9) return Math.round(m) + '/' + n; }
    return M.fmt(f, 3);
  }
  function kTx(k){ return k === 0.5 ? '½' : String(k); }
  function powSay(sym, p){ return p === 2 ? sym + '²' : p === -2 ? '1/' + sym + '²' : p === 0.5 ? '√' + sym : p === -1 ? '1/' + sym : p === 0 ? 'no ' + sym : sym; }

  function explore2(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var live = {}; (data.contexts || []).forEach(function(c){ (c.relations || []).forEach(function(k){ live[k] = 1; }); });
    var RELS = EXR.filter(function(r){ return live[r.key] && SD.REL[r.key]; });
    if(!RELS.length) RELS = EXR.slice(0, 1);
    var stage = document.createElement('div'); stage.className = 'sd2';
    var tabs = kit ? K.tabs({ label: 'How many changes', big: true, value: 'one', items: [{ value: 'one', label: 'One change', short: 'One' }, { value: 'two', label: 'Two changes', short: 'Two' }], onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: SPURP.one, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'sd2-scene'; box.id = 'sd2-scene';
    box.innerHTML = '<svg class="sd2-svg" xmlns="' + NSS + '" role="img" aria-labelledby="sd2-t"><title id="sd2-t">A drawn situation.</title><defs></defs><g class="sd2-bg"></g><g class="sd2-pic"></g><g class="sd2-strip"></g><g class="sd2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.sd2-bg'), gP = svg.querySelector('.sd2-pic'), gS = svg.querySelector('.sd2-strip'), gL = svg.querySelector('.sd2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    var chips = document.createElement('div'); chips.className = 'sd2-seg'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Situation'); chips.setAttribute('data-ls-allchips', '');
    chips.innerHTML = RELS.map(function(r){ return '<button type="button" class="sd2-segb" data-v="' + r.key + '">' + r.chip + '</button>'; }).join('');
    layer.el.appendChild(chips);
    var lines = document.createElement('div'); lines.className = 'sd2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm sd2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var liveP = document.createElement('p'); liveP.className = 'tk2-sr'; liveP.setAttribute('aria-live', 'polite'); stage.appendChild(liveP);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ liveP.textContent = t; }, 120); }

    var st = { tab: 'one', mode: 'explore', rel: RELS.some(function(r){ return r.key === 'gravity'; }) ? 'gravity' : RELS[0].key, k: {}, phase: 0 };
    RELS.forEach(function(r){ st.k[r.key] = { one: [1, 1], two: [1, 1] }; });
    var G4 = null, W = 0, H = 0, built = '', raf = 0, HD = [], cue = null, tour = null, drawn = {};
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function rx(){ return RELS.filter(function(r){ return r.key === st.rel; })[0]; }
    function rel(){ return SD.REL[st.rel]; }
    function vA(){ return rel().vars[rx().a]; }
    function vB(){ return rel().vars[rx().b]; }
    function nmOf(i){ var r = rx(); return (r.names && r.names[i]) || (i === 0 ? vA() : vB()).name; }
    function sayOf(){ return rx().say || rel().say; }
    /* wide stages: the situation is drawn in a centered column (review 2026-12-23: not in the left third) */
    function ox(){ return G4 && !G4.ph ? Math.max(0, (W - 880) / 2) : 0; }
    function cw(){ return W - 2 * ox(); }
    /* the second handle's stops in Two changes, for the quantities without a drawn length of their own (a mass, a
       spring constant): a short purple track beside the object, ×½ ×1 ×2 ×3 from left to right */
    function s2(){ return G4.ph ? 24 : 30; }
    function trk2(){
      if(st.tab !== 'two' || ['gravity', 'spring', 'ke', 'pendulum'].indexOf(st.rel) < 0) return '';
      var pts = KS2.map(function(kk){ return P[st.rel].at(1, kk); }), a = pts[0], b = pts[pts.length - 1], dk = st.rel === 'gravity' ? ' is-dark' : '';
      return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" class="sd2-trk' + dk + '"/>' +
        pts.map(function(q){ return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.5" class="sd2-stop' + dk + '"/>'; }).join('');
    }
    function ks(){ return st.k[st.rel][st.tab]; }
    function KS(){ return st.tab === 'one' ? KS1 : KS2; }
    /* the result's factor: the product of each change raised to its power (the second change only in Two changes) */
    function factor(){ var k = ks(), f = Math.pow(k[0], vA().p); if(st.tab === 'two') f *= Math.pow(k[1], vB().p); return f; }
    function maxF(){ var a = vA().p, b = vB().p, s = KS(), m = 1;
      s.forEach(function(x){ var fa = Math.pow(x, a); if(st.tab === 'one') m = Math.max(m, fa); else s.forEach(function(y){ m = Math.max(m, fa * Math.pow(y, b)); }); });
      return m; }

    /* ------------------------------------------------------------ geometry */
    function geo(){
      var g = { W: W, H: H, ph: W < 600 };
      g.top = g.ph ? 96 : 56;                     // the chips' band
      g.sh = g.ph ? 132 : 150;                    // the strip's height at the bottom
      g.sy = H - g.sh - 8; g.pb = g.sy - 14;      // the picture's bottom
      g.sx0 = g.ph ? 70 : 96; g.sx1 = W - (g.ph ? 70 : 120);   // the strip's bar span (room for "before" / "now" and the pill)
      g.u = scl((g.sx1 - g.sx0) / maxF(), 6, g.ph ? 120 : 200);
      return g;
    }
    function defs(){
      return '<linearGradient id="sd2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd2-w1"/><stop offset="1" class="sd2-w2"/></linearGradient>' +
        '<linearGradient id="sd2-space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1A2B"/><stop offset="1" stop-color="#1D3150"/></linearGradient>' +
        '<radialGradient id="sd2-moonA" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F4E7C8"/><stop offset=".6" stop-color="#C9B184"/><stop offset="1" stop-color="#7C6740"/></radialGradient>' +
        '<radialGradient id="sd2-moonB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#D9E5F2"/><stop offset=".6" stop-color="#8FA7C2"/><stop offset="1" stop-color="#4A5F7A"/></radialGradient>' +
        '<radialGradient id="sd2-bob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FCE9B6"/><stop offset=".5" stop-color="#D9A441"/><stop offset="1" stop-color="#8C6114"/></radialGradient>' +
        '<linearGradient id="sd2-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3E8EC"/><stop offset=".5" stop-color="#A9B3BA"/><stop offset="1" stop-color="#7B858E"/></linearGradient>' +
        '<linearGradient id="sd2-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sd2-k1"/><stop offset="1" class="sd2-k2"/></linearGradient>' +
        '<linearGradient id="sd2-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F07A88"/><stop offset="1" stop-color="#B83246"/></linearGradient>';
    }
    function build(){
      var g = G4, bg = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.querySelector('defs').innerHTML = defs();
      if(st.rel === 'gravity'){
        bg += '<rect width="' + W + '" height="' + (g.sy - 4) + '" fill="url(#sd2-space)"/>';
        var r = M.rng(7); for(var i = 0; i < Math.round(W / 9); i++) bg += '<circle cx="' + (r() * W).toFixed(1) + '" cy="' + (r() * (g.sy - 8)).toFixed(1) + '" r="' + (0.5 + r() * 1.2).toFixed(2) + '" class="sd2-star"/>';
      } else if(st.rel === 'centripetal'){
        bg += '<rect width="' + W + '" height="' + (g.sy - 4) + '" class="sd2-grass"/>';
      } else {
        bg += '<rect width="' + W + '" height="' + (g.sy - 4) + '" fill="url(#sd2-wall)"/>';
        if(st.rel === 'ke') bg += '<rect y="' + (g.pb - 34) + '" width="' + W + '" height="' + (g.sy - 4 - g.pb + 34) + '" class="sd2-road"/><line x1="0" x2="' + W + '" y1="' + (g.pb - 17) + '" y2="' + (g.pb - 17) + '" class="sd2-lane"/>';
        else bg += '<rect y="' + (g.pb - 8) + '" width="' + W + '" height="' + (g.sy - 4 - g.pb + 8) + '" fill="url(#sd2-wood)"/>';
      }
      // the strip's card
      bg += '<rect x="6" y="' + g.sy + '" width="' + (W - 12) + '" height="' + g.sh + '" rx="12" class="sd2-card"/>';
      gBg.innerHTML = bg;
    }

    /* ------------------------------------------------------------ the pictures (each draws its quantities at k) */
    function arrowS(x, y, dx, dy, cls, wd){
      var L = Math.hypot(dx, dy); if(L < 2) return '';
      var ux = dx / L, uy = dy / L, hd = Math.min(12, L * 0.5), bx = x + dx - ux * hd, by = y + dy - uy * hd;
      return '<g class="sd2-ar ' + cls + '" data-len="' + L.toFixed(1) + '"><line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke-width="' + (wd || 4) + '"/><polygon points="' + (x + dx).toFixed(1) + ',' + (y + dy).toFixed(1) + ' ' + (bx - uy * hd * 0.6).toFixed(1) + ',' + (by + ux * hd * 0.6).toFixed(1) + ' ' + (bx + uy * hd * 0.6).toFixed(1) + ',' + (by - ux * hd * 0.6).toFixed(1) + '"/></g>';
    }
    function kOf(i){ var k = ks(); return i === 0 ? k[0] : st.tab === 'two' ? k[1] : 1; }
    /* where each handle sits for a factor (picture units) and the picture itself */
    var P = {
      gravity: {
        g: function(){ var g = G4, cy = g.top + (g.pb - g.top) * 0.5, a = g.ph ? 52 : 120, xA = ox() + a, d0 = (cw() - a - (g.ph ? 40 : 80)) / 4.2; return { cy: cy, xA: xA, d0: d0, R0: Math.min(g.ph ? 22 : 34, (g.pb - g.top) * 0.16) }; },
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.xA + q.d0 * k, q.cy - q.R0 - 24] : [q.xA - s2() + KS2.indexOf(k) * s2(), q.cy - q.R0 - 66]; },
        draw: function(){ var q = this.g(), kr = kOf(0), km = kOf(1), xB = q.xA + q.d0 * kr, RA = q.R0 * Math.cbrt(km), out = '', labs = [];
          out += '<line x1="' + q.xA + '" x2="' + xB.toFixed(1) + '" y1="' + (q.cy + q.R0 * 1.5 + 30).toFixed(1) + '" y2="' + (q.cy + q.R0 * 1.5 + 30).toFixed(1) + '" class="sd2-dim is-dark"/><path d="M' + q.xA + ' ' + (q.cy + q.R0 * 1.5 + 24).toFixed(1) + 'v12M' + xB.toFixed(1) + ' ' + (q.cy + q.R0 * 1.5 + 24).toFixed(1) + 'v12" class="sd2-dim is-dark"/>';
          out += '<circle cx="' + q.xA + '" cy="' + q.cy.toFixed(1) + '" r="' + RA.toFixed(1) + '" fill="url(#sd2-moonA)"/><circle cx="' + xB.toFixed(1) + '" cy="' + q.cy.toFixed(1) + '" r="' + q.R0.toFixed(1) + '" fill="url(#sd2-moonB)"/>';
          labs.push({ s: 'r ×' + kTx(kr), x: (q.xA + xB) / 2, y: q.cy + q.R0 * 1.5 + 50, anchor: 'middle', cls: 'is-a is-dark' });
          if(st.tab === 'two'){ out += trk2(); labs.push({ s: 'm₁', x: q.xA, y: q.cy + RA + 18, anchor: 'middle', cls: 'is-b is-dark' }); }
          labs.push({ s: 'm₂', x: xB + q.R0 + 8, y: q.cy + 5, cls: 'is-dark' });
          return { out: out, labs: labs, obj: [xB, q.cy] }; }
      },
      spring: {
        g: function(){ var g = G4, y = g.top + (g.pb - g.top) * 0.55, a = g.ph ? 24 : 60, x0 = ox() + a, L0 = (cw() - a - (g.ph ? 70 : 120)) / 5.2; return { y: y, x0: x0, L0: L0, xs: L0 * 0.9 }; },
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.x0 + q.L0 + q.xs * k + 58, q.y] : [q.x0 + q.L0 * 0.5 - s2() + KS2.indexOf(k) * s2(), q.y - 62]; },
        draw: function(){ var q = this.g(), kx = kOf(0), kk = kOf(1), xe = q.x0 + q.L0 + q.xs * kx, out = '', labs = [], n = 12, wd = 1.6 + 1.6 * Math.log2(kk * 2);
          out += '<rect x="' + (q.x0 - 14) + '" y="' + (q.y - 50) + '" width="14" height="100" class="sd2-wallb"/>';
          var z = 'M' + q.x0 + ' ' + q.y; for(var i = 1; i < n; i++) z += 'L' + (q.x0 + (xe - q.x0) * i / n).toFixed(1) + ' ' + (q.y + (i % 2 ? -14 : 14)); z += 'L' + xe.toFixed(1) + ' ' + q.y;
          out += '<path d="' + z + '" class="sd2-coil" style="stroke-width:' + wd.toFixed(2) + 'px"/>';
          out += '<rect x="' + xe.toFixed(1) + '" y="' + (q.y - 20) + '" width="34" height="40" rx="5" fill="url(#sd2-red)" class="sd2-blk"/>';
          // the stretch x, from where the spring ends unstretched
          var x0e = q.x0 + q.L0, yd = q.y + 40;
          out += '<line x1="' + x0e.toFixed(1) + '" x2="' + xe.toFixed(1) + '" y1="' + yd + '" y2="' + yd + '" class="sd2-dim"/><path d="M' + x0e.toFixed(1) + ' ' + (yd - 6) + 'v12M' + xe.toFixed(1) + ' ' + (yd - 6) + 'v12" class="sd2-dim"/><line x1="' + x0e.toFixed(1) + '" x2="' + x0e.toFixed(1) + '" y1="' + (q.y - 30) + '" y2="' + (yd + 6) + '" class="sd2-tick0"/>';
          labs.push({ s: 'x ×' + kTx(kx), x: (x0e + xe) / 2, y: yd + 20, anchor: 'middle', cls: 'is-a' });
          labs.push({ s: 'unstretched', x: x0e, y: q.y - 38, anchor: 'middle', cls: 'is-note' });
          out += trk2();
          return { out: out, labs: labs, obj: [xe + 17, q.y] }; }
      },
      ke: {
        g: function(){ var g = G4, y = g.pb - 22, a = g.ph ? 30 : 70, x = ox() + a, v0 = (cw() - a - 120 - (g.ph ? 30 : 60)) / 4.3; return { y: y, x: x, v0: v0 }; },
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.x + 112 + q.v0 * k + 14, q.y - 74] : [q.x + 4 + KS2.indexOf(k) * s2(), q.y - 132]; },
        draw: function(){ var q = this.g(), kv = kOf(0), km = kOf(1), out = '', labs = [], x = q.x, y = q.y, nb = Math.round(km * 2);
          // a pickup: cab, bed, wheels; its load is crates (each the pickup's mass ×½ counted with it). Half the mass
          // (m ×½) is a smaller pickup of the same shape, half the volume, over a dashed outline of the ×1 one.
          var truck = '<path d="M' + x + ' ' + (y - 12) + 'v-22h62l14 -22h28l12 22h4v22z" fill="url(#sd2-red)" class="sd2-body"/><rect x="' + (x + 78) + '" y="' + (y - 52) + '" width="22" height="16" rx="3" class="sd2-glass"/>';
          for(var i = 0; i < nb - 2; i++){ var cx = x + 6 + (i % 3) * 19, cyy = y - 34 - 17 * (1 + Math.floor(i / 3)); truck += '<rect x="' + cx + '" y="' + cyy + '" width="17" height="15" rx="2" class="sd2-crate"/>'; }
          truck += '<circle cx="' + (x + 22) + '" cy="' + (y - 10) + '" r="11" class="sd2-tire"/><circle cx="' + (x + 96) + '" cy="' + (y - 10) + '" r="11" class="sd2-tire"/>';
          if(km < 1){ var sc = Math.cbrt(km);
            out += '<path d="M' + x + ' ' + (y - 12) + 'v-22h62l14 -22h28l12 22h4v22z" class="sd2-ghost"/>';
            out += '<g transform="translate(' + x + ' ' + (y + 1) + ') scale(' + sc.toFixed(4) + ') translate(' + (-x) + ' ' + (-y - 1) + ')">' + truck + '</g>';
          } else out += truck;
          out += arrowS(x + 112, y - 74, q.v0 * kv, 0, 'is-v', 4.5);
          labs.push({ s: 'v ×' + kTx(kv), x: x + 112 + q.v0 * kv / 2, y: y - 86, anchor: 'middle', cls: 'is-a' });
          out += trk2();
          return { out: out, labs: labs, obj: [x + 60, y - 30] }; }
      },
      centripetal: {
        g: function(){ var g = G4, cy = g.top + (g.pb - g.top) * 0.55, full = Math.min((g.pb - g.top) / 2 - 16, cw() * 0.40); return { cx: W * 0.5, cy: cy, R0: full / (st.tab === 'two' ? 3 : 1), v0: Math.min(g.ph ? 24 : 34, (cy - g.top - 30) / 4) }; },
        R: function(){ var q = this.g(); return q.R0 * (st.tab === 'two' ? kOf(1) : 1); },
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.cx + this.R(), q.cy - 16 - q.v0 * k - 16] : [q.cx - q.R0 * k, q.cy]; },
        draw: function(){ var q = this.g(), kv = kOf(0), kr = kOf(1), R = this.R(), out = '', labs = [];
          out += '<circle cx="' + q.cx.toFixed(1) + '" cy="' + q.cy.toFixed(1) + '" r="' + (R + 12).toFixed(1) + '" class="sd2-track"/><circle cx="' + q.cx.toFixed(1) + '" cy="' + q.cy.toFixed(1) + '" r="' + Math.max(2, R - 12).toFixed(1) + '" class="sd2-infield"/><circle cx="' + q.cx.toFixed(1) + '" cy="' + q.cy.toFixed(1) + '" r="' + R.toFixed(1) + '" class="sd2-lane2"/>';
          out += '<line x1="' + (q.cx - R).toFixed(1) + '" y1="' + q.cy.toFixed(1) + '" x2="' + q.cx.toFixed(1) + '" y2="' + q.cy.toFixed(1) + '" class="sd2-dim"/><circle cx="' + q.cx.toFixed(1) + '" cy="' + q.cy.toFixed(1) + '" r="3" class="sd2-ctr"/>';
          // the car on the right of the track, heading up (counterclockwise), its speed arrow ahead of it
          out += '<rect x="' + (q.cx + R - 9).toFixed(1) + '" y="' + (q.cy - 14).toFixed(1) + '" width="18" height="28" rx="5" fill="url(#sd2-red)" class="sd2-body"/>';
          out += arrowS(q.cx + R, q.cy - 16, 0, -q.v0 * kv, 'is-v', 4.5);
          labs.push({ s: 'v ×' + kTx(kv), x: q.cx + R + 16, y: q.cy - 16 - q.v0 * kv / 2 + 4, cls: 'is-a' });
          if(st.tab !== 'two') labs.push({ s: 'r', x: q.cx - R / 2, y: q.cy - 10, anchor: 'middle', cls: 'is-note' });
          return { out: out, labs: labs, obj: [q.cx + R, q.cy] }; }
      },
      pendulum: {
        g: function(){ var g = G4, px = ox() + cw() * (g.ph ? 0.5 : 0.42), py = g.top + 14, L0 = (g.pb - py - 24) / 4.15; return { px: px, py: py, L0: L0 }; },
        // the mass's stops sit at the bob's rest height, clear of its widest swing (12° at the longest string, ×3)
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.px - 34, q.py + q.L0 * k] : [q.px + 0.63 * q.L0 + 40 + KS2.indexOf(k) * s2(), q.py + q.L0 * kOf(0)]; },
        draw: function(){ var q = this.g(), kL = kOf(0), km = kOf(1), L = q.L0 * kL, out = '', labs = [];
          // the swing: real period T ∝ √L (the drawn period for ×1 is 1.2 s), 12° amplitude
          var T0 = 1.2, Tn = T0 * Math.sqrt(kL), th = (red() ? 0 : 12 * Math.PI / 180 * Math.sin(2 * Math.PI * st.phase / Tn)), R = 10 * Math.cbrt(km);
          out += '<rect x="' + (q.px - 60) + '" y="' + (q.py - 12) + '" width="120" height="10" rx="3" fill="url(#sd2-steel)"/><circle cx="' + q.px + '" cy="' + q.py + '" r="3.5" class="sd2-pin"/>';
          var bx = q.px + L * Math.sin(th), by = q.py + L * Math.cos(th);
          out += '<line x1="' + q.px + '" y1="' + q.py + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" class="sd2-string"/><circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="' + R.toFixed(1) + '" fill="url(#sd2-bob)" class="sd2-bobc"/>';
          var dx = q.px - 52; out += '<line x1="' + dx + '" x2="' + dx + '" y1="' + q.py + '" y2="' + (q.py + L).toFixed(1) + '" class="sd2-dim"/><path d="M' + (dx - 6) + ' ' + q.py + 'h12M' + (dx - 6) + ' ' + (q.py + L).toFixed(1) + 'h12" class="sd2-dim"/>';
          labs.push({ s: 'L ×' + kTx(kL), x: dx - 10, y: q.py + L / 2 + 4, anchor: 'end', cls: 'is-a' });
          out += trk2();
          drawn.Tn = Tn;
          return { out: out, labs: labs, obj: [bx, by] }; }
      },
      torque: {
        g: function(){ var g = G4, cy = g.top + (g.pb - g.top) * 0.55, a = g.ph ? 40 : 90, bx = ox() + a, r0 = (cw() - a - (g.ph ? 40 : 90)) / 4.4; return { cy: cy, bx: bx, r0: r0, F0: Math.min(g.ph ? 22 : 30, ((g.pb - g.top) * 0.55 - 40) / 8) }; },
        at: function(i, k){ var q = this.g(); return i === 0 ? [q.bx + q.r0 * k, q.cy + 30] : [q.bx + q.r0 * kOf(0), q.cy - 8 - q.F0 * k * 2 - 16]; },
        draw: function(){ var q = this.g(), kr = kOf(0), kF = kOf(1), xr = q.bx + q.r0 * kr, out = '', labs = [];
          // a long wrench from the bolt; the hand pushes up on it at r
          var Lw = q.r0 * 4.2;
          out += '<rect x="' + (q.bx - 24) + '" y="' + (q.cy - 24) + '" width="48" height="48" rx="6" class="sd2-plate"/><path d="M' + (q.bx - 12) + ' ' + (q.cy - 7) + 'l6 -10h12l6 10l-6 10h-12z" class="sd2-bolt"/>';
          out += '<path d="M' + (q.bx - 18) + ' ' + q.cy + 'a18 18 0 1 1 18 18" class="sd2-head"/><rect x="' + q.bx + '" y="' + (q.cy - 7) + '" width="' + Lw.toFixed(1) + '" height="14" rx="7" fill="url(#sd2-steel)" class="sd2-wrench"/>';
          out += '<path d="M' + (xr - 14).toFixed(1) + ' ' + (q.cy + 8) + 'c-4 10 0 22 14 22s18 -12 14 -22z" class="sd2-hand"/>';
          out += arrowS(xr, q.cy - 8, 0, -q.F0 * kF * 2, 'is-f', 4.5);
          out += '<line x1="' + q.bx + '" x2="' + xr.toFixed(1) + '" y1="' + (q.cy + 44) + '" y2="' + (q.cy + 44) + '" class="sd2-dim"/><path d="M' + q.bx + ' ' + (q.cy + 38) + 'v12M' + xr.toFixed(1) + ' ' + (q.cy + 38) + 'v12" class="sd2-dim"/>';
          labs.push({ s: 'r ×' + kTx(kr), x: (q.bx + xr) / 2, y: q.cy + 62, anchor: 'middle', cls: 'is-a' });
          if(st.tab !== 'two') labs.push({ s: 'F', x: xr - 10, y: q.cy - 12 - q.F0 * kF, anchor: 'end', cls: 'is-note' });
          return { out: out, labs: labs, obj: [xr, q.cy] }; }
      }
    };

    /* ------------------------------------------------------------ the before and now strip */
    function paintStrip(){
      var g = G4, f = factor(), u = g.u, y1 = g.sy + (g.ph ? 40 : 46), y2 = g.sy + (g.ph ? 96 : 108), bh = g.ph ? 18 : 22, out = '', labs = [];
      var Y = rel().Y, cls = 'is-y';
      out += '<rect x="' + g.sx0 + '" y="' + (y1 - bh / 2) + '" width="' + u.toFixed(2) + '" height="' + bh + '" rx="3" class="sd2-bar is-before" data-w="' + u.toFixed(2) + '"/>';
      var wNow = u * f;
      out += '<rect x="' + g.sx0 + '" y="' + (y2 - bh / 2) + '" width="' + wNow.toFixed(2) + '" height="' + bh + '" rx="3" class="sd2-bar is-now" data-w="' + wNow.toFixed(2) + '"/>';
      // dividers: one per before sized unit inside the now bar (whole units); a quarter is a quarter of one unit
      for(var i = 1; i < f - 1e-9 && u * i < wNow; i++) out += '<line x1="' + (g.sx0 + u * i).toFixed(2) + '" x2="' + (g.sx0 + u * i).toFixed(2) + '" y1="' + (y2 - bh / 2) + '" y2="' + (y2 + bh / 2) + '" class="sd2-div"/>';
      // one unit marked under the now bar when it is smaller than one, so its share of a unit is seen
      if(f < 1 - 1e-9) out += '<path d="M' + g.sx0 + ' ' + (y2 + bh / 2 + 6) + 'v6h' + u.toFixed(2) + 'v-6" class="sd2-unit"/>';
      gS.innerHTML = out;
      drawn.strip = { u: u, f: f, wNow: wNow, y1: y1, y2: y2 };
      labs.push({ s: 'before', x: g.sx0 - 10, y: y1 + 4, anchor: 'end', cls: 'is-note', fixed: true });
      labs.push({ s: 'now', x: g.sx0 - 10, y: y2 + 4, anchor: 'end', cls: 'is-note', fixed: true });
      labs.push({ s: Y.name + ' ' + ssub2(Y.sym), x: g.sx0, y: g.sy + 20, cls: 'is-y', fixed: true });
      labs.push({ s: '×' + fTxt(f), x: g.sx0 + wNow + 10, y: y2 + 5, cls: 'is-pill', fixed: true });
      if(f < 1 - 1e-9) labs.push({ s: '1 before', x: g.sx0 + u + 8, y: y2 + bh / 2 + 24, cls: 'is-note', fixed: true });
      return labs;
    }
    function ssub2(s){ return String(s).replace(/_([A-Za-z]+)/, '<tspan class="sd2-sub" dy="3">$1</tspan><tspan dy="-3"></tspan>'); }

    /* ------------------------------------------------------------ labels */
    var meas = null, mcache = {};
    function measure(s, cls){
      var key = (cls || '') + '|' + s; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NSS, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'sd2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s;
      var w = 0; try{ w = meas.getBBox().width; }catch(e){} if(!w) w = s.replace(/<[^>]+>/g, '').length * 7.4;
      meas.textContent = '';   // the measurer sits off the picture: leave it empty
      mcache[key] = w; return w;
    }
    function boxesOf(sel){
      var b = svg.getBoundingClientRect(), k = b.width / W, out = [];
      layer.el.querySelectorAll(sel).forEach(function(e){ if(e.hidden || e.closest('[hidden]')) return; var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 3, y: (r.top - b.top) / k - 3, w: r.width / k + 6, h: r.height / k + 6 }); });
      return out;
    }
    function place(list, avoid){
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q) return;
        var wd = measure(q.s, q.cls) + 4, ht = 18, x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        var tries = q.fixed ? [[0, 0]] : [[0, 0], [0, -15], [0, 15], [0, -30], [0, 30], [-24, 0], [24, 0]], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){
          var bx = { x: Math.max(3, Math.min(W - wd - 3, x + tries[i][0])), y: q.y - 13 + tries[i][1], w: wd, h: ht };
          if(bx.y < 2 || bx.y + ht > H - 2) continue;
          var hit = function(p){ return bx.x < p.x + p.w + 4 && p.x < bx.x + bx.w + 4 && bx.y < p.y + p.h + 4 && p.y < bx.y + bx.h + 4; };
          if(!placed.some(hit) && !(q.fixed ? [] : avoid).some(hit)) ok = bx;
        }
        if(!ok) return;
        placed.push(ok);
        out += '<text class="sd2-l' + (q.cls ? ' ' + q.cls : '') + '" data-lab="1" x="' + (ok.x + 2).toFixed(1) + '" y="' + (ok.y + 13).toFixed(1) + '">' + q.s + '</text>';
      });
      return out;
    }

    /* ------------------------------------------------------------ paint */
    function paint(){
      if(!G4) return;
      placeControls();
      var pic = P[st.rel].draw();
      gP.innerHTML = pic.out; drawn.obj = pic.obj;
      var labs = paintStrip().concat(pic.labs);
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .sd2-seg, .tk2-cue');
      gL.innerHTML = place(labs, av);
      paintCause();
      var a = vA(), b = vB(), k = ks(), f = factor();
      title.textContent = sayOf().charAt(0).toUpperCase() + sayOf().slice(1) + ': ' + rel().formula.replace(/_/g, '') + '. The ' + nmOf(0) + ' is multiplied by ' + kTx(k[0]) + (st.tab === 'two' ? ' and the ' + nmOf(1) + ' by ' + kTx(k[1]) : '') + ', so the ' + rel().Y.name + ' becomes ' + fTxt(f) + ' times what it was.';
    }
    var causeQ = '';
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var a = vA(), b = vB(), k = ks(), f = factor(), Ys = rel().Y.sym.replace(/_/g, ''), nm = (window.innerWidth || 1000) < 640, parts;
      var as = a.sym.replace(/_/g, ''), bs = b.sym.replace(/_/g, '');
      if(st.tab === 'one') parts = [{ t: as + ' ×' + kTx(k[0]), role: 'a' }, { t: Ys + ' ∝ ' + powSay(as, a.p), role: 'law' }, { t: Ys + ' ×' + fTxt(f), role: 'y' }];
      else parts = [{ t: as + ' ×' + kTx(k[0]), role: 'a' }, { t: bs + ' ×' + kTx(k[1]), role: 'b', join: '+' }, { t: nm ? fTxt(Math.pow(k[0], a.p)) + ' × ' + fTxt(Math.pow(k[1], b.p)) : Ys + ' ∝ ' + powSay(as, a.p) + ' · ' + powSay(bs, b.p).replace(/^no /, 'no ') , role: 'law' }, { t: Ys + ' ×' + fTxt(f), role: 'y' }];
      var q = st.tab + st.rel + parts.map(function(x){ return x.t; }).join('|'); if(q === causeQ) return; causeQ = q;
      cause.set(parts);
    }
    function takeaway(){
      if(st.tab === 'two') return 'Each change gives its own factor; multiply them: ' + fTxt(Math.pow(ks()[0], vA().p)) + ' × ' + fTxt(Math.pow(ks()[1], vB().p)) + ' = ' + fTxt(factor()) + '.';
      var p = vA().p;
      return p === 2 ? 'Squared in the equation: square the factor.' : p === -2 ? 'Squared in the denominator: square the factor and flip it.' : p === 1 ? 'In proportion: the result changes by the same factor.' : p === 0.5 ? 'Under a square root: take the square root of the factor.' : p === -1 ? 'In the denominator: flip the factor.' : 'Not in the equation: no change.';
    }

    /* ------------------------------------------------------------ controls */
    function clearControls(){ HD.forEach(function(h){ h.el.remove(); }); HD = []; }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var n = st.tab === 'one' ? 1 : 2;
      for(var i = 0; i < n; i++) (function(i){
        var v = i === 0 ? vA() : vB(), dirs = { gravity: [0, 0], spring: [0, 0], ke: [0, 0], centripetal: [90, 0], pendulum: [90, 0], torque: [0, 90] }[st.rel];
                // the second handle is a full knob too (ring, arrows, a pulse until first used), with its own tag at the knob
        var bsym = v.sym.replace(/_/g, '');
        HD[i] = K.handle(layer, { key: i === 0 ? 'apphys-sd-a' : 'apphys-sd-b', chip: false, label: 'The ' + nmOf(i) + ': drag to multiply it by ½, 2, 3' + (st.tab === 'one' ? ' or 4' : ''),
          tag: i === 1 ? function(x){ return cue2on() ? '' : bsym + ' ×' + kTx(KS()[x]); } : null,
          tagSide: function(){ return rx().tag2; },
          bounds: function(){ return [4, G4.top, W - 4, G4.pb]; },
          value: KS().indexOf(ks()[i]), min: 0, max: KS().length - 1, step: 1,
          at: function(x){ return P[st.rel].at(i, KS()[x]); },
          pick: function(px, py){ var best = 0, bd = 1e9; KS().forEach(function(kk, j){ var q = P[st.rel].at(i, kk), d = Math.hypot(q[0] - px, q[1] - py); if(d < bd){ bd = d; best = j; } }); return best; },
          dir: function(){ return dirs[i]; },
          valuetext: function(x){ return nmOf(i) + ' times ' + kTx(KS()[x]) + '; ' + rel().Y.name + ' times ' + fTxt(factorWith(i, KS()[x])); },
          onStart: function(){ hideCue(true); if(i === 1) hideCue2(true); tourDid(i === 0 ? 'a' : 'b'); cause.take(null); },
          onInput: function(x){ ks()[i] = KS()[x]; paint(); },
          onEnd: function(){ if(kit && Math.abs(factor() - 1) > 1e-9) cause.take(takeaway()); say(cause.text() + ' ' + takeaway()); if(i === 0) setTimeout(showCue2, 300); } });
      })(i);
      placeControls();
    }
    function factorWith(i, kk){ var k = ks().slice(); k[i] = kk; var f = Math.pow(k[0], vA().p); if(st.tab === 'two') f *= Math.pow(k[1], vB().p); return f; }
    function placeControls(){
      if(!kit || !G4) return;
      var k = layer.scale();
      HD.forEach(function(h){ h.place(); });
      chips.style.left = 10 * k + 'px'; chips.style.top = 8 * k + 'px'; chips.style.maxWidth = (W - 20) * k + 'px';
      chips.querySelectorAll('.sd2-segb').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === st.rel)); });
    }
    // a press on the drawn object itself (the moon, the bob, the hand) drags it, as the cue says
    svg.addEventListener('pointerdown', function(e){
      if(!HD[0] || !G4 || !drawn.obj || ['gravity', 'pendulum', 'torque'].indexOf(st.rel) < 0) return;
      var b = svg.getBoundingClientRect(), k = b.width / W, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k;
      if(Math.abs(x - drawn.obj[0]) < 30 && Math.abs(y - drawn.obj[1]) < 30){ e.preventDefault(); HD[0].grab(e); }
    });
    chips.addEventListener('click', function(e){ var b = e.target.closest('.sd2-segb'); if(!b || b.getAttribute('data-v') === st.rel) return; hideCue(true); hideCue2(false); cause.take(null); st.rel = b.getAttribute('data-v'); built = ''; causeQ = ''; fade(); layout(); say(rx().chip + '. ' + cause.text()); setTimeout(function(){ if(cue && cue.show()) paint(); }, 60); });

    /* ------------------------------------------------------------ motion: only the pendulum swings */
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    var tPrev = 0;
    function loop(){
      raf = 0;
      if(!G4 || st.mode !== 'explore' || box.closest('[hidden]') || st.rel !== 'pendulum' || red()) return;
      var tn = snow(), dt = Math.min(0.05, (tn - tPrev) / 1000); tPrev = tn;
      if(!(HD[0] && HD[0].dragging && HD[0].dragging())) st.phase += dt;
      paint(); raf = requestAnimationFrame(loop);
    }
    function fade(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); cause.take(null); st.k[st.rel][st.tab] = [1, 1]; fade(); built = ''; causeQ = ''; layout(); });

    /* ------------------------------------------------------------ "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec sd2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How the pictures work</h3><ul class="sd2-list">' +
      '<li>Each situation changes one quantity (or two) and keeps everything else the same. The handle snaps to ×½, ×1, ×2, ×3 and ×4 (×3 at most in Two changes).</li>' +
      '<li><b>Before and now.</b> The result is the bar under the picture: the before bar is one unit, and the now bar is made of before sized units, so ×4 is four of them and ×¼ is a quarter of one. The pill names the factor.</li>' +
      '<li><b>The rule.</b> Find the power of the quantity that changes, then raise its factor to that power: F<sub>g</sub> = Gm₁m₂/r² has r in the denominator squared, so twice as far gives (½)² = ¼ of the force. Changes that happen together multiply: K = ½mv² with m ×2 and v ×3 gives 2 × 3² = 18.</li>' +
      '<li>The relations: F<sub>g</sub> = Gm₁m₂/r²; F<sub>s</sub> = kx; K = ½mv²; a<sub>c</sub> = v²/r; T = 2π√(L/g), which does not depend on the bob’s mass; τ = rF sin θ with the push at 90° to the wrench. The pendulum swings with its period to scale: four times as long takes twice as long per swing.</li>' +
      '<li><b>Two changes.</b> Each quantity has its own handle with its own tag; the second one sits beside the object it changes (a mass or a spring constant has a short track of its own).</li>' +
      '<li>Every other relation in the course (31 in all), unit checks in kg, m and s, and SI conversions are in Test yourself.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">Each handle: arrow keys step through ×½, ×1, ×2, ×3, ×4.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="sd2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ------------------------------------------------------------ cue and tour */
    function hideCue(u){ if(cue && cue.active()) cue.hide(u); }
    var cues2 = {};
    function cue2on(){ return !!(cues2[st.rel] && cues2[st.rel].active()); }
    function hideCue2(u){ var on = false; Object.keys(cues2).forEach(function(k){ if(cues2[k].active()){ on = true; cues2[k].hide(u && k === st.rel); } }); if(on && HD[1]) HD[1].place(); }
    function showCue2(){
      if(st.tab !== 'two' || st.mode !== 'explore' || !cues2[st.rel] || !HD[1] || (tour && tour.active()) || (cue && cue.active()) || Math.abs(ks()[1] - 1) > 1e-9) return;
      if(cues2[st.rel].show()){ HD[1].place(); paint(); }
    }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      var cues = {};
      RELS.forEach(function(r){ cues[r.key] = K.cue(layer, { key: 'apphys-sd-' + r.key, text: r.cue, side: 'below', at: function(){
        var h = HD[0]; if(!h || !G4) return [0, 0];
        var rr = h.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / W;
        return [(rr.left + rr.width / 2 - b.left) / s, (rr.bottom - b.top) / s + 6];
      } }); });
      cue = { show: function(){ return cues[st.rel].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.rel); }); }, place: function(){ if(cues[st.rel].active()) cues[st.rel].place(); }, active: function(){ return Object.keys(cues).some(function(k){ return cues[k].active(); }); } };
      // one time, in Two changes: "now change m₁ too", at the second handle, on the side its tag uses (the tag waits)
      RELS.forEach(function(r){ var t2 = r.cue2 || r.tag2, side = t2 === 'up' ? 'above' : t2 === 'down' ? 'below' : t2, sym2 = SD.REL[r.key].vars[r.b].sym.replace(/_/g, '');
        cues2[r.key] = K.cue(layer, { key: 'apphys-sd-two-b', text: 'Now change ' + sym2 + ' too', side: side, at: function(){
          var h = HD[1]; if(!h || !G4) return [0, 0];
          var rr = h.knob.querySelector('.tk2-dot').getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / W, cx = (rr.left + rr.width / 2 - b.left) / s, cy = (rr.top + rr.height / 2 - b.top) / s, hr = rr.width / 2 / s;
          return side === 'right' ? [cx + hr - 18, cy] : side === 'above' ? [cx, cy - hr + 4] : [cx, cy + hr - 4];
        } }); });
      var kr = function(sel){ var e = layer.el.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      var tours = {
        one: K.tour({ key: 'apphys-sd-one', label: 'Show me how', steps: [
          { id: 'a', text: 'Drag the handle to double, triple or halve the quantity.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } },
          { id: 'strip', text: 'The now bar is made of before sized units: count them to see the factor.', target: function(){ var b = svg.getBoundingClientRect(), s = b.width / W; return { left: b.left + G4.sx0 * s, top: b.top + G4.sy * s, right: b.left + G4.sx1 * s, bottom: b.top + (G4.sy + G4.sh) * s, width: (G4.sx1 - G4.sx0) * s, height: G4.sh * s }; } }] }),
        two: K.tour({ key: 'apphys-sd-two', label: 'Show me how', steps: [
          { id: 'a', text: 'Change the first quantity.', target: function(){ return HD[0] ? HD[0].knob.getBoundingClientRect() : box.getBoundingClientRect(); } },
          { id: 'b', text: 'Then the second: the two factors multiply.', target: function(){ return HD[1] ? HD[1].knob.getBoundingClientRect() : box.getBoundingClientRect(); } }] })
      };
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ tours.one.stop(); tours.two.stop(); }, active: function(){ return tours.one.active() || tours.two.active(); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(f){ if(!tour) return; if(cue) cue.hide(false); hideCue2(false); tour.start(f); }

    /* ------------------------------------------------------------ layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 30;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      if(HD.some(function(h){ return h.dragging && h.dragging(); })){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = W < 600, fitH = vw < 1000;
      if(fitH){ H = Math.round(scl(availH(), ph ? 470 : 440, ph ? 680 : 620)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(440, Math.round(r.height)); }
      var sig = st.rel + ':' + st.tab + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); if(cue2on()) cues2[st.rel].place(); return; }
      built = sig; G4 = geo(); mcache = {};
      build(); makeControls(); paint();
      if(st.rel === 'pendulum'){ tPrev = snow(); kick(); }
      if(cue && cue.active()) cue.place();
      if(cue2on()) cues2[st.rel].place();
    }
    // text widths are measured once the web fonts are in (a fallback font measures narrower)
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ mcache = {}; if(G4) paint(); }); }catch(e){}
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);
    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop(); hideCue2(false);
      cause.take(null); st.tab = v; built = ''; causeQ = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(SPURP[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      fade(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'scaling-drills', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); else showCue2(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); hideCue2(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__sd = { st: st, geo: function(){ return G4; }, drawn: function(){ return drawn; }, factor: factor, fTxt: fTxt, layout: layout, rels: RELS.map(function(r){ return r.key; }),
      set: function(o){ hideCue(false); hideCue2(false); if(o.rel && o.rel !== st.rel){ st.rel = o.rel; built = ''; } if(o.k) st.k[st.rel][st.tab] = o.k.slice(); causeQ = ''; cause.take(null); built = ''; layout(); } };
    stage.setAttribute('data-tab', 'one');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* --------------------------------------------------------------- quiz */
  var KINDS = [{ value: 'factor', label: 'One quantity scaled' }, { value: 'combo', label: 'Two changes at once' }, { value: 'units', label: 'Unit check' }, { value: 'convert', label: 'SI conversions' }];
  /* Test yourself pictures for the two kinds that had none (audit 2026-10:
     Test was text only). Unit checks: a column for each of kg, m and s whose
     power is "?" until answered, then drawn up (positive) or down
     (negative). Conversions: the unit relation drawn: a ruler for a length,
     a gridded square or cube for an area or a volume, else the rule. */
  function unitCols(d){
    var names = ['kg', 'm', 's'], pw0 = d ? [d[1], d[0], d[2]] : [null, null, null], W2 = 360, H2 = 200, mid = 100, u = 18, out = '';
    out += '<line x1="20" x2="' + (W2 - 20) + '" y1="' + mid + '" y2="' + mid + '" class="sd-axis"/>';
    names.forEach(function(n, i){
      var cx = 70 + i * 110, p = pw0[i];
      out += '<text x="' + cx + '" y="' + (H2 - 6) + '" text-anchor="middle" class="sd-sym">' + n + '</text>';
      if(p == null){ out += '<rect x="' + (cx - 22) + '" y="' + (mid - 40) + '" width="44" height="80" rx="6" class="sd-bq"/><text x="' + cx + '" y="' + (mid + 6) + '" text-anchor="middle" class="sd-k sd-y">?</text>'; return; }
      for(var j = 0; j < Math.abs(p); j++){ var y = p > 0 ? mid - (j + 1) * u : mid + j * u; out += '<rect x="' + (cx - 20) + '" y="' + (y + 1) + '" width="40" height="' + (u - 2) + '" rx="3" class="sd-b1 y"/>'; }
      out += '<text x="' + (cx + 28) + '" y="' + (p > 0 ? mid - p * u + 12 : p < 0 ? mid + Math.abs(p) * u - 4 : mid - 6) + '" class="sd-k sd-y">' + (p === 0 ? '0' : (p > 0 ? '+' : '−') + Math.abs(p)) + '</text>';
    });
    var lab = d ? 'Powers of the base units: kg ' + pw0[0] + ', m ' + pw0[1] + ', s ' + pw0[2] + '.' : 'The powers of kg, m and s, to find.';
    return S.svg(W2, H2, lab, out).replace('class="phys-scene"', 'class="phys-scene sd-svg sd-ucols"');
  }
  function convPic(key){
    var c = SD.CONV[key]; if(!c) return '';
    var W2 = 360, H2 = 160, out = '';
    if(key === 'cm2' || key === 'cm3'){
      // One meter on a side, cut in tenths: each small square is 10 cm across.
      var x = 30, y = key === 'cm3' ? 34 : 14, a = 110, i;
      for(i = 1; i < 10; i++) out += '<line x1="' + (x + i * a / 10) + '" x2="' + (x + i * a / 10) + '" y1="' + y + '" y2="' + (y + a) + '" class="sd-grid"/><line x1="' + x + '" x2="' + (x + a) + '" y1="' + (y + i * a / 10) + '" y2="' + (y + i * a / 10) + '" class="sd-grid"/>';
      out += '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + a + '" class="sd-cframe"/>';
      if(key === 'cm3') out += '<path d="M' + x + ' ' + y + 'l26 -20h' + a + 'l-26 20M' + (x + a) + ' ' + (y + a) + 'l26 -20v-' + a + '" class="sd-cframe"/>';
      out += '<text x="' + (x + a / 2) + '" y="' + (y + a + 18) + '" text-anchor="middle" class="sd-k">1 m = 100 cm</text>';
      out += '<text x="' + (x + a + 46) + '" y="60" class="sd-k">' + (key === 'cm2' ? '1 m² = 100 × 100 cm²' : '1 m³ = 100 × 100 × 100 cm³') + '</text><text x="' + (x + a + 46) + '" y="86" class="sd-k sd-y">' + (key === 'cm2' ? '= 10⁴ cm²' : '= 10⁶ cm³') + '</text>';
    } else if(key === 'cm' || key === 'mm'){
      var x0 = 20, L = 320, y0 = 64;
      out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + L + '" height="36" rx="4" class="sd-ruler"/>';
      for(var t = 0; t <= 100; t++){ var xx = x0 + t * L / 100, big = t % 10 === 0; out += '<line x1="' + xx.toFixed(1) + '" x2="' + xx.toFixed(1) + '" y1="' + y0 + '" y2="' + (y0 + (big ? 16 : 8)) + '" class="sd-tick"/>'; if(big && t % 20 === 0) out += '<text x="' + xx.toFixed(1) + '" y="' + (y0 + 31) + '" text-anchor="middle" class="sd-tn">' + (key === 'cm' ? t : t * 10) + '</text>'; }
      out += '<text x="' + x0 + '" y="' + (y0 - 16) + '" class="sd-k">One meter stick: 1 m = ' + (key === 'cm' ? '100 cm' : '1000 mm') + '</text>';
    } else {
      out += '<text x="' + (W2 / 2) + '" y="66" text-anchor="middle" class="sd-sym">' + esc(c.from) + ' → ' + esc(c.to) + '</text><text x="' + (W2 / 2) + '" y="98" text-anchor="middle" class="sd-k">' + esc(c.how) + '</text>';
    }
    return S.svg(W2, H2, 'Converting ' + c.what + ' from ' + c.from + ' to ' + c.to + ': ' + c.how + '.', out).replace('class="phys-scene"', 'class="phys-scene sd-svg sd-conv"');
  }
  function quiz(host, data){
    var cur = null, typed = [];
    // The first value typed (or choice made) at each step, in order, so the
    // picture can show it next to the right one after Show the answer fills
    // the box in. On the document: the Tool Studio moves the drill out of host.
    document.addEventListener('submit', function(e){
      var f = e.target; if(!cur || !f.classList || !f.classList.contains('cd-step')) return;
      var m = /-s(\d+)-l$/.exec(f.getAttribute('aria-labelledby') || ''), idx = m ? +m[1] : -1, inp = f.querySelector('.cd-num input'), rad = f.querySelector('input[type=radio]:checked');
      if(idx < 0) return;
      if(typed[idx] != null) return;
      if(inp && inp.value.trim()) typed[idx] = inp.value;
      else if(rad){ var lb = f.querySelector('label[for="' + rad.id + '"]'); typed[idx] = lb ? lb.innerText.trim() : ''; }
    }, true);
    T.drill(host, data, {
      slug: 'scaling-drills', noun: 'drill',
      generate: function(r, ctx, t){ return SD.generate(r, ctx, t); },
      types: KINDS, typeLabel: 'Kind of problem',
      title: function(p){ var k = KINDS.filter(function(x){ return x.value === p.type; })[0]; return k ? k.label : 'Scaling'; },
      extra: function(el, p){
        var v = p.values; cur = { el: el, p: p }; typed = [];
        if(p.type === 'units'){ el.innerHTML = '<figure class="sd-fig cd-fig">' + unitCols(null) + '<figcaption class="bt-small">Write each quantity in kg, m and s, then add the powers: N = kg·m/s², J = kg·m²/s², Pa = kg/(m·s²).</figcaption></figure>'; return; }
        if(p.type === 'convert'){ el.innerHTML = '<figure class="sd-fig cd-fig">' + convPic(v.a) + (v.b !== v.a ? convPic(v.b) : '') + '</figure>'; return; }
        if(p.type !== 'factor' && p.type !== 'combo'){ el.innerHTML = ''; return; }
        el.innerHTML = factorFig(p, null, null);
      },
      onStep: function(s, right, api){
        var p = api.problem, el = cur && cur.el; if(!el) return;
        var idx = p.steps.indexOf(s), raw = typed[idx], Qp = window.ApPhysQuestions, mine = raw != null ? (Qp && Qp.parseNumber ? Qp.parseNumber(raw) : parseFloat(raw)) : null;
        if((p.type === 'factor' && s.key === 'k') || (p.type === 'combo' && s.key === 'tot')) el.innerHTML = factorFig(p, p.values.ans, right ? null : mine);
        if(p.type === 'units' && s.key === 'base'){
          var fig = el.querySelector('.sd-fig');
          if(fig) fig.innerHTML = unitCols(p.values.dims) + '<figcaption class="bt-small"><b>' + esc(SD.dimsText(p.values.dims)) + '</b>' + (!right && raw ? ' <span class="sd-mine-p">(you chose ' + esc(raw) + ')</span>' : '') + '</figcaption>';
        }
      }
    });
    function factorFig(p, ans, mine){
      var v = p.values, rel = SD.REL[v.rel], k = {};
      rel.vars.forEach(function(x){ k[x.sym] = 1; });
      if(p.type === 'factor') k[v.v] = v.k; else { k[v.a] = v.ka; k[v.b] = v.kb; }
      // The picture and the bars show the change; the result's bar is a "?" until it is answered.
      hideY = true;
      var svg = pic(rel, k, 0, rel.vars.reduce(function(a, x){ return a * Math.pow(k[x.sym], x.p); }, 1));
      hideY = false;
      if(svg && rel.pic !== 'square' && rel.pic !== 'circle' && rel.pic !== 'cube') svg = '';
      return '<figure class="sd-fig cd-fig">' + (svg && ans == null ? svg.replace(/aria-label="[^"]*"/, 'aria-label="Before and after for ' + esc(rel.say) + '. The result is for you to find."') : '') + bars(rel, k, ans, mine) + '</figure>';
    }
  }
})();
