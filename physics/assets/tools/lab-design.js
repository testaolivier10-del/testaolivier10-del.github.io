/* Lab design (the Experimental Design and Analysis trainer; docs/apphys-spec.md
   section 6). OWNED BY THIS TOOL ONLY. Job: plan a measurement, take data that
   scatter like real data, find the graph that makes a straight line, read what
   its slope means, and see what a measuring slip does to the result.

   Explore (tools v2, docs/tools-v2-phys-lab-design-brief.md): tabs Straighten
   and Mistakes on the shared kit (explore2 below). A lab bench (pendulum, cart
   on a ramp, mass on a spring) beside graph paper; the setting is dragged on
   the picture, the photogate times each run, the point flies to the graph, the
   axis names cycle what is plotted. The first version's six benches, data
   table and pendulum mass and angle variables are in "?" and Test yourself
   (the brief lists each); bench() and drillBench() still draw Test yourself.

   Test yourself: ApPhysTools.drill on ApPhysMath.labDesign.generate: the
   independent variable, the instruments, what to plot, the slope from the
   fit, the quantity from the slope, a source of error and its effect. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.labDesign) return;
  var LD = M.labDesign, G = M.C.g, PI = Math.PI;
  var here = document.currentScript && document.currentScript.src;
  if(here && !document.querySelector('link[data-ld-css], link[href$="tools/lab-design.css"]')){
    var ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = here.replace(/lab-design\.js(\?.*)?$/, 'lab-design.css'); ln.setAttribute('data-ld-css', '1');
    document.head.appendChild(ln);
  }
  var esc = T.esc, F = T.F, sym = LD.sym;
  function fm(x, n){ return M.fmt(x, n || 3); }
  function svgOut(w, h, label, inner, vb){ var s = S.svg(w, h, label, inner).replace('class="phys-scene"', 'class="phys-scene ld-svg"'); return vb ? s.replace('viewBox="0 0 ' + w + ' ' + h + '"', 'viewBox="' + vb + '"') : s; }

  /* ------------------------------------------------------- bench scenes
     bench(exp, P, x, o) -> SVG string. x is the current setting of the
     variable being changed (o.iv: 'mass' or 'angle' for the pendulum),
     o.t an animation phase (s), o.reading the last reading or null. */
  var gid = 0;
  function defs(p){
    return '<defs><linearGradient id="' + p + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EDF0"/><stop offset=".5" stop-color="#A9B3BA"/><stop offset="1" stop-color="#7D878F"/></linearGradient>' +
      '<linearGradient id="' + p + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8B07A"/><stop offset="1" stop-color="#A9783F"/></linearGradient>' +
      '<radialGradient id="' + p + 'b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F3F5F6"/><stop offset=".55" stop-color="#9BA6AE"/><stop offset="1" stop-color="#5D676E"/></radialGradient>' +
      '<pattern id="' + p + 'h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="ld-hatch"/></pattern></defs>';
  }
  function table(x, y, w){ return '<rect class="ld-bench" x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="3"/><rect class="ld-bench-e" x="' + x + '" y="' + (y + 12) + '" width="' + w + '" height="5"/>'; }
  function clamp(x){ return '<rect class="ld-steel" x="' + (x - 4) + '" y="18" width="8" height="300"/><rect class="ld-steel" x="' + (x - 28) + '" y="314" width="56" height="9" rx="3"/>'; }
  function massStack(cx, by, n, p){
    var out = '<rect class="ld-hook" x="' + (cx - 1.5) + '" y="' + (by - 12 - n * 9 - 10) + '" width="3" height="12"/>';
    for(var i = 0; i < n; i++) out += '<rect x="' + (cx - 16) + '" y="' + (by - (i + 1) * 9) + '" width="32" height="8" rx="2" fill="url(#' + p + 'm)" stroke="#59636B" stroke-width="1.2"/>';
    return out + '<rect class="ld-steel" x="' + (cx - 18) + '" y="' + (by - 2) + '" width="36" height="4" rx="1.5"/>';
  }
  function cart(x, y, ang, p, w){
    w = w || 64;
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(2) + ')">' +
      '<rect x="' + (-w / 2) + '" y="-24" width="' + w + '" height="16" rx="4" class="ld-cart"/><rect x="' + (-w / 2 + 4) + '" y="-22" width="' + (w - 8) + '" height="4" rx="2" class="ld-cart-hi"/>' +
      '<circle cx="' + (-w / 2 + 13) + '" cy="-6" r="6.5" class="ld-wheel"/><circle cx="' + (w / 2 - 13) + '" cy="-6" r="6.5" class="ld-wheel"/><circle cx="' + (-w / 2 + 13) + '" cy="-6" r="2" class="ld-hub"/><circle cx="' + (w / 2 - 13) + '" cy="-6" r="2" class="ld-hub"/></g>';
  }
  function detector(x, y, ang, beam){
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><rect x="-14" y="-20" width="20" height="26" rx="4" class="ld-det"/><circle cx="6" cy="-7" r="7" class="ld-det-face"/>' +
      (beam ? '<path d="M14 -7 l' + beam + ' -14 v28 z" class="ld-beam"/>' : '') + '</g>';
  }
  function bench(exp, P, x, o){
    var p = 'ld' + (++gid), t = o.t || 0, inner = defs(p), lab = '';
    if(exp.id === 'ramp'){
      var th = 14, rad = th * PI / 180, x0 = 40, y0 = 90, len = 330, ex = x0 + len * Math.cos(rad), ey = y0 + len * Math.sin(rad);
      inner += table(10, ey + 4, 380) + '<path d="M' + x0 + ' ' + y0 + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + x0 + ' ' + ey.toFixed(1) + 'Z" class="ld-ramp-fill"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" class="ld-ramp"/>';
      // the cart's position along the ramp: x(t) in meters, 1 m = 220 px, from the detector
      var ts = o.run ? Math.min(x, t) : x, d = exp.truth(P, ts), along = 30 + (d - P.x0) * 220 + 34;
      along = Math.min(len - 36, along);
      var cxp = x0 + along * Math.cos(rad), cyp = y0 + along * Math.sin(rad);
      inner += detector(x0 + 4, y0 - 4, th, Math.max(10, along - 50)) + cart(cxp, cyp, th, p);
      inner += '<text x="' + (x0 + 6) + '" y="' + (y0 - 30) + '" class="ld-lab">motion detector</text>';
      inner += '<text x="250" y="60" class="ld-big">t = ' + F(ts, 2) + ' s</text><text x="250" y="86" class="ld-big ld-big2">x = ' + (o.reading != null ? F(o.reading, 3) + ' m' : '…') + '</text>';
      lab = 'A cart rolling down a ramp from rest with a motion detector at the top. At t = ' + F(ts, 2) + ' s.';
      return svgOut(400, 330, lab, inner, '0 36 400 250');
    }
    if(exp.id === 'pendulum'){
      var L = o.iv === 'mass' || o.iv === 'angle' ? P.Lfix : x, th0 = o.iv === 'angle' ? x : P.theta, m = o.iv === 'mass' ? x : 0.2, Tp = LD.pendT(L, th0, P.g);
      var ang = th0 * Math.cos(2 * PI * t / Tp) * (o.run ? 1 : 1), ppm = 200, px = 200, py = 34, br = 8 + 12 * Math.cbrt(m / 0.5);
      var bx = px + L * ppm * Math.sin(ang * PI / 180), by = py + L * ppm * Math.cos(ang * PI / 180);
      inner += clamp(330) + '<rect class="ld-steel" x="150" y="22" width="184" height="8" rx="3"/><rect class="ld-steel" x="190" y="26" width="20" height="12" rx="2"/>';
      inner += '<line x1="' + px + '" y1="' + py + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" class="ld-string"/><circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="' + br.toFixed(1) + '" fill="url(#' + p + 'b)" stroke="#4A545B" stroke-width="1.5"/>';
      inner += '<line x1="' + px + '" y1="' + py + '" x2="' + px + '" y2="' + (py + L * ppm + 16) + '" class="ld-plumb"/>';
      // a protractor arc and the release angle
      var ra = th0 * PI / 180;
      inner += '<path d="M' + px + ' ' + (py + 46) + ' A46 46 0 0 1 ' + (px + 46 * Math.sin(ra)).toFixed(1) + ' ' + (py + 46 * Math.cos(ra)).toFixed(1) + '" class="ld-arc"/><text x="' + (px + 50 * Math.sin(ra / 2) + 4).toFixed(1) + '" y="' + (py + 60) + '" class="ld-mut">' + F(th0, 0) + '°</text>';
      // the meterstick (L) and a stopwatch
      inner += '<rect x="58" y="' + py + '" width="16" height="' + (1.25 * ppm) + '" class="ld-stick"/>';
      for(var k = 0; k <= 12; k++) inner += '<line x1="58" x2="' + (k % 5 === 0 ? 70 : 64) + '" y1="' + (py + k * 0.1 * ppm) + '" y2="' + (py + k * 0.1 * ppm) + '" class="ld-tick"/>';
      inner += '<path d="M78 ' + py + 'h8M78 ' + (py + L * ppm).toFixed(1) + 'h8M82 ' + py + 'V' + (py + L * ppm).toFixed(1) + '" class="ld-dim"/><text x="90" y="' + (py + L * ppm / 2 + 5).toFixed(1) + '" class="ld-lab">L = ' + F(L, 2) + ' m</text>';
      var sw = o.run ? (t % 100) : 0;
      inner += '<g transform="translate(282 262)"><circle r="28" class="ld-watch"/><rect x="-6" y="-40" width="12" height="9" rx="2" class="ld-steel"/><line x1="0" y1="0" x2="' + (22 * Math.sin(sw / 60 * 2 * PI)).toFixed(1) + '" y2="' + (-22 * Math.cos(sw / 60 * 2 * PI)).toFixed(1) + '" class="ld-needle"/><text y="46" text-anchor="middle" class="ld-mut">' + (o.reading != null ? '10T = ' + F(o.reading * 10, 2) + ' s' : 'stopwatch') + '</text></g>';
      if(o.iv === 'mass') inner += '<text x="' + (bx + br + 6).toFixed(1) + '" y="' + (by + 5).toFixed(1) + '" class="ld-lab">' + F(m * 1000, 0) + ' g</text>';
      lab = 'A pendulum: a bob on a string ' + F(L, 2) + ' m long, released from ' + F(th0, 0) + '°, with a meterstick and a stopwatch.';
      return svgOut(400, 330, lab, inner);
    }
    if(exp.id === 'spring'){
      var stretch = exp.truth(P, x) + (o.run ? 0.004 * Math.exp(-t * 3) * Math.cos(t * Math.sqrt(P.k / Math.max(0.05, x)) ) : 0), ppm2 = 900, top = 40, L0 = 90, n = Math.round(x / 0.025);
      inner += clamp(300) + '<rect class="ld-steel" x="150" y="28" width="154" height="8" rx="3"/>';
      var yEnd = top + L0 + stretch * ppm2, coils = '', N = 14, xc = 190;
      coils = 'M' + xc + ' ' + top + 'v8';
      for(var i = 0; i < N; i++){ var yy = top + 8 + (yEnd - top - 16) * (i + 0.5) / N; coils += 'L' + (xc + (i % 2 ? -11 : 11)) + ' ' + yy.toFixed(1); }
      coils += 'L' + xc + ' ' + (yEnd - 8).toFixed(1) + 'V' + yEnd.toFixed(1);
      inner += '<path d="' + coils + '" class="ld-spring"/>' + massStack(xc, yEnd + 22 + n * 9, n, p);
      // meterstick with the zero at the unstretched end
      inner += '<rect x="230" y="' + (top + L0 - 10) + '" width="16" height="140" class="ld-stick"/>';
      for(var kk = 0; kk <= 13; kk++) inner += '<line x1="230" x2="' + (kk % 5 === 0 ? 242 : 236) + '" y1="' + (top + L0 + kk * 0.01 * ppm2) + '" y2="' + (top + L0 + kk * 0.01 * ppm2) + '" class="ld-tick"/>';
      inner += '<line x1="' + (xc + 14) + '" x2="226" y1="' + (top + L0) + '" y2="' + (top + L0) + '" class="ld-plumb"/><line x1="' + (xc + 14) + '" x2="226" y1="' + yEnd.toFixed(1) + '" y2="' + yEnd.toFixed(1) + '" class="ld-plumb"/>';
      inner += '<text x="252" y="' + (top + L0 - 8) + '" class="ld-mut">0: no load</text><text x="252" y="' + (yEnd + 5).toFixed(1) + '" class="ld-lab">x = ' + (o.reading != null ? F(o.reading * 100, 1) + ' cm' : '…') + '</text>';
      inner += '<text x="60" y="' + (yEnd + 22 + n * 9 - 10).toFixed(1) + '" class="ld-lab">m = ' + F(x * 1000, 0) + ' g</text>';
      lab = 'A spring hanging from a clamp with ' + F(x * 1000, 0) + ' g of slotted masses, stretched ' + F(exp.truth(P, x) * 100, 1) + ' cm, with a meterstick beside it.';
      return svgOut(400, 330, lab, inner);
    }
    if(exp.id === 'atwood'){
      var a = exp.truth(P, x), tt = o.run ? Math.min(t, 0.9) : 0, s = 0.5 * a * tt * tt * 240, nh = Math.round(x / 0.01);
      inner += table(10, 150, 330) + '<rect class="ld-track" x="30" y="140" width="290" height="10" rx="3"/>';
      var cxp2 = 90 + s, pulleyX = 338, pulleyY = 142;
      inner += detector(22, 120, 0, Math.max(10, cxp2 - 70)) + cart(cxp2, 140, 0, p, 70);
      // slotted masses on the cart: what was moved to the hanger is gone from the cart
      for(var j = 0; j < 8 - nh; j++) inner += '<rect x="' + (cxp2 - 24 + j * 6) + '" y="' + (140 - 31) + '" width="5" height="8" rx="1" fill="url(#' + p + 'm)" stroke="#59636B" stroke-width=".8"/>';
      inner += '<line x1="' + (cxp2 + 35) + '" y1="124" x2="' + pulleyX + '" y2="' + (pulleyY - 14) + '" class="ld-string"/><rect class="ld-steel" x="' + (pulleyX - 3) + '" y="' + pulleyY + '" width="6" height="18"/><circle cx="' + pulleyX + '" cy="' + pulleyY + '" r="14" class="ld-pulley"/><circle cx="' + pulleyX + '" cy="' + pulleyY + '" r="3" class="ld-hub"/>';
      var hy = 200 + s;
      inner += '<line x1="' + (pulleyX + 14) + '" y1="' + pulleyY + '" x2="' + (pulleyX + 14) + '" y2="' + (hy - 6 - nh * 9 - 10).toFixed(1) + '" class="ld-string"/>' + massStack(pulleyX + 14, hy, nh, p);
      inner += '<text x="270" y="' + (hy - nh * 4 + 30).toFixed(1) + '" text-anchor="end" class="ld-lab">m = ' + F(x * 1000, 0) + ' g</text>';
      inner += '<text x="30" y="60" class="ld-big">a = ' + (o.reading != null ? F(o.reading, 3) + ' m/s²' : '…') + '</text><text x="30" y="82" class="ld-mut">M<tspan dy="4" font-size=".75em">total</tspan><tspan dy="-4"> = cart + every slotted mass + hanger</tspan></text>';
      lab = 'A cart on a level track pulled by a string over a pulley to a ' + F(x * 1000, 0) + ' g hanging mass, with a motion detector behind the cart.';
      return svgOut(400, 330, lab, inner, '0 30 400 270');
    }
    if(exp.id === 'pulley'){
      var a2 = exp.truth(P, x), tt2 = o.run ? Math.min(t, 1.2) : 0, s2 = Math.min(30, 0.5 * a2 * tt2 * tt2 * 40), nm = Math.max(1, Math.round(x / 0.05)), R = 52, r = 52 * P.r / 0.05;
      var cx3 = 180, cy3 = 78, rot = (s2 / Math.max(6, r)) * 180 / PI;
      inner += clamp(320) + '<rect class="ld-steel" x="' + cx3 + '" y="74" width="144" height="8" rx="3"/>';
      inner += '<g transform="rotate(' + rot.toFixed(1) + ' ' + cx3 + ' ' + cy3 + ')"><circle cx="' + cx3 + '" cy="' + cy3 + '" r="' + R + '" class="ld-wheel2"/>';
      for(var sp = 0; sp < 6; sp++){ var aa = sp * PI / 3; inner += '<line x1="' + cx3 + '" y1="' + cy3 + '" x2="' + (cx3 + (R - 6) * Math.cos(aa)).toFixed(1) + '" y2="' + (cy3 + (R - 6) * Math.sin(aa)).toFixed(1) + '" class="ld-spoke"/>'; }
      inner += '<circle cx="' + cx3 + '" cy="' + cy3 + '" r="' + r.toFixed(1) + '" class="ld-spool"/></g><circle cx="' + cx3 + '" cy="' + cy3 + '" r="4" class="ld-hub"/>';
      var hy2 = 262 + s2;
      inner += '<line x1="' + (cx3 + r).toFixed(1) + '" y1="' + cy3 + '" x2="' + (cx3 + r).toFixed(1) + '" y2="' + (hy2 - nm * 9 - 16).toFixed(1) + '" class="ld-string"/>' + massStack(cx3 + r, hy2, nm, p);
      inner += detector(cx3 + r - 20, 318, -90, 0) + '<text x="' + (cx3 + r + 26).toFixed(1) + '" y="' + (hy2 - 10).toFixed(1) + '" class="ld-lab">m = ' + F(x * 1000, 0) + ' g</text>';
      inner += '<path d="M' + cx3 + ' ' + cy3 + 'L' + (cx3 - r * 0.7).toFixed(1) + ' ' + (cy3 + r * 0.7).toFixed(1) + 'L' + (cx3 - R - 8) + ' ' + (cy3 + R + 14) + '" class="ld-dim"/><text x="' + (cx3 - R - 12) + '" y="' + (cy3 + R + 30) + '" text-anchor="middle" class="ld-mut">spool r = ' + F(P.r * 100, 1) + ' cm</text>';
      inner += '<text x="20" y="230" class="ld-big">a = ' + (o.reading != null ? F(o.reading, 3) : '…') + '</text><text x="20" y="250" class="ld-mut">m/s²</text>';
      lab = 'A pulley wheel with a spool of radius ' + F(P.r * 100, 1) + ' cm; a string wound on the spool holds a ' + F(x * 1000, 0) + ' g mass above a motion detector.';
      return svgOut(400, 330, lab, inner);
    }
    // buoyancy
    var A = PI * Math.pow(P.D / 200, 2), ppm3 = 1500, surf = 190, dd = x, cylH = 0.10 * ppm3, cylW = P.D / 100 * ppm3, Fr = exp.truth(P, x);
    inner += clamp(330) + '<rect class="ld-steel" x="186" y="14" width="148" height="8" rx="3"/>';
    var bot = surf + dd * ppm3, topc = bot - cylH;
    inner += '<rect x="180" y="20" width="22" height="70" rx="6" class="ld-scale"/><line x1="191" x2="191" y1="90" y2="' + topc.toFixed(1) + '" class="ld-string"/>';
    var fr = Math.min(1, Fr / 10);
    inner += '<path d="M185 ' + (30 + fr * 50).toFixed(1) + 'h12" class="ld-ptr"/><text x="174" y="' + (34 + fr * 50).toFixed(1) + '" text-anchor="end" class="ld-lab">' + (o.reading != null ? F(o.reading, 2) + ' N' : '') + '</text>';
    inner += '<rect x="110" y="150" width="170" height="160" class="ld-liquid"/><path d="M106 140V312H284V140" class="ld-glass"/>';
    inner += '<rect x="' + (191 - cylW / 2).toFixed(1) + '" y="' + topc.toFixed(1) + '" width="' + cylW.toFixed(1) + '" height="' + cylH.toFixed(1) + '" rx="3" fill="url(#' + p + 'm)" stroke="#59636B" stroke-width="1.5"/>';
    inner += '<rect x="110" y="' + surf + '" width="170" height="' + (310 - surf) + '" class="ld-liquid2"/><line x1="110" x2="280" y1="' + surf + '" y2="' + surf + '" class="ld-surf"/>';
    inner += '<path d="M' + (191 + cylW / 2 + 8).toFixed(1) + ' ' + surf + 'V' + bot.toFixed(1) + '" class="ld-dim"/><text x="' + (191 + cylW / 2 + 14).toFixed(1) + '" y="' + ((surf + bot) / 2 + 5).toFixed(1) + '" class="ld-lab">d = ' + F(dd * 100, 1) + ' cm</text>';
    lab = 'A metal cylinder on a spring scale, lowered ' + F(dd * 100, 1) + ' cm into a container of liquid.';
    return svgOut(400, 330, lab, inner);
  }

  /* The drill's own bench: the experiment drawn large on a lab table, with a
     shelf holding every instrument in the lab (all of them, so the picture
     never says which ones this experiment needs). */
  function tool(kind, x, y, p){
    var o = '<g transform="translate(' + x + ' ' + y + ')">';
    if(kind === 'meterstick'){ o += '<rect x="-46" y="-8" width="92" height="12" class="ld-stick"/>'; for(var i = 0; i <= 10; i++) o += '<line x1="' + (-46 + i * 9.2).toFixed(1) + '" x2="' + (-46 + i * 9.2).toFixed(1) + '" y1="-8" y2="' + (i % 5 ? -4 : -1) + '" class="ld-tick"/>'; }
    else if(kind === 'stopwatch') o += '<circle cy="-14" r="13" class="ld-watch" style="stroke-width:2.5"/><rect x="-4" y="-32" width="8" height="5" rx="1.5" class="ld-steel"/><line x1="0" y1="-14" x2="6" y2="-22" class="ld-needle"/>';
    else if(kind === 'detector') o += '<rect x="-14" y="-30" width="28" height="30" rx="5" class="ld-det"/><circle cx="0" cy="-15" r="9" class="ld-det-face"/>';
    else if(kind === 'scale') o += '<rect x="-7" y="-34" width="14" height="30" rx="5" class="ld-scale"/><path d="M-4 -22h8" class="ld-ptr"/><path d="M0 -4v2m-3 0a3 3 0 0 0 6 0" class="ld-string"/>';
    else if(kind === 'balance') o += '<rect x="-30" y="-14" width="60" height="14" rx="4" class="ld-det"/><rect x="-22" y="-20" width="44" height="5" rx="2" class="ld-steel"/><rect x="-12" y="-10" width="24" height="7" rx="1.5" class="ld-lcd"/>';
    else if(kind === 'photogate') o += '<path d="M-20 0v-34h10v26h20v-26h10v34z" class="ld-det"/><circle cx="-15" cy="-26" r="2.5" class="ld-led"/>';
    else if(kind === 'protractor') o += '<path d="M-26 0a26 26 0 0 1 52 0z" class="ld-prot"/><path d="M0 0l-18 -18M0 0v-24M0 0l18 -18" class="ld-tick" style="opacity:.6"/>';
    return o + '</g>';
  }
  function drillBench(exp, P, x){
    var inner = bench(exp, P, x, { t: 0, run: false, reading: null }), vb = (/viewBox="([^"]+)"/.exec(inner) || [])[1] || '0 0 400 330';
    var lab = (/aria-label="([^"]+)"/.exec(inner) || [])[1] || 'The bench';
    var body = inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), v = vb.split(' ').map(Number), W = 760, H = 360;
    var sc = Math.min(470 / v[2], 300 / v[3]), bw = v[2] * sc, bh = v[3] * sc, bx = 18 + (470 - bw) / 2, by = 324 - bh;
    // Ramp and track setups bring their own table; the stands get the bench.
    var own = exp.id === 'ramp' || exp.id === 'atwood';
    var o = '<rect x="0" y="0" width="' + W + '" height="' + H + '" class="ld-wall"/>' + (own ? '' : '<rect x="0" y="316" width="' + W + '" height="16" class="ld-bench"/><rect x="0" y="332" width="' + W + '" height="7" class="ld-bench-e"/><rect x="0" y="339" width="' + W + '" height="21" class="ld-floor"/>');
    if(own){ sc = Math.min(480 / v[2], 340 / v[3]); bw = v[2] * sc; bh = v[3] * sc; bx = 12 + (480 - bw) / 2; by = (H - bh) / 2; }
    // (a group, not a nested svg: the figure's CSS sizes every svg inside it)
    o += '<g transform="translate(' + (bx - v[0] * sc).toFixed(1) + ' ' + (by - v[1] * sc).toFixed(1) + ') scale(' + sc.toFixed(4) + ')">' + body + '</g>';
    // the instrument shelf
    var sx = 508, sy = 30;
    o += '<rect x="' + sx + '" y="' + sy + '" width="236" height="276" rx="10" class="ld-cab"/><text x="' + (sx + 118) + '" y="' + (sy + 22) + '" text-anchor="middle" class="ld-mut">Instruments in the lab</text>';
    var kinds = ['meterstick', 'stopwatch', 'detector', 'scale', 'balance', 'photogate', 'protractor'], names = LD.INSTRUMENTS || {};
    kinds.forEach(function(k, i){
      var col = i % 2, row = Math.floor(i / 2), cx = sx + 62 + col * 112, cy = sy + 72 + row * 60;
      if(i === 6){ cx = sx + 118; }
      o += '<rect x="' + (cx - 54) + '" y="' + (cy + 4) + '" width="108" height="5" rx="2" class="ld-shelf"/>' + tool(k, cx, cy + 4, '') + '<text x="' + cx + '" y="' + (cy + 22) + '" text-anchor="middle" class="ld-tn">' + esc(names[k] || k) + '</text>';
    });
    return svgOut(W, H, lab + ' Beside it, a shelf of lab instruments: meterstick, stopwatch, motion detector, spring scale, electronic balance, photogate and protractor.', o);
  }

  /* -------------------------------------------------------------- mount */
  T.mount('lab-design', function(app, data){
    document.body.classList.add('ld2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'lab-design', labels: ['Explore', 'Test yourself'],
      explore: function(host){ ex = explore2(host, data, kit); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-lab-design-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea: plot the
     right quantities and the readings fall on a straight line whose slope means something. Two tabs:
       1 Straighten. A lab bench (pendulum, cart on a ramp or mass on a spring: quiet chips) beside graph paper on a
         clipboard. Main control: the setting on the picture (the bob's length, the cart's release point, the masses on
         the hanger). Let go and it runs: the photogate times it, the timer shows the reading and the point flies to the
         graph. The axis names under and beside the graph are buttons: tap to cycle L, √L, L² and T, T². When the pair is
         a straight line through the physics the best fit line draws, its slope named, and the quantity from it.
       2 Mistakes. Eight readings already taken; pick a slip (on the picture): the same readings, recorded wrong, slide
         to where the slip puts them and their line shows what the slip does to the quantity from the slope.
     Every reading comes from ApPhysMath.labDesign.bench (seeded scatter, rounded to the photogate's 1 ms), and the
     picture plays the motion back with that very period or time. Slope and quantity to 3 significant figures. */
  var B2 = LD.bench, BN = B2.BENCH, NSV = 'http://www.w3.org/2000/svg';
  var PURP = { line: 'Plot it so the readings make a straight line.', slip: 'See what a measuring slip does to the result.' };
  var CUE2 = { pendulum: 'Drag the bob to set L', ramp: 'Drag the cart to set d', spring: 'Drag to add masses' };
  function cl(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(x){ return Math.round(x * 10) / 10; }
  function sig3(x){ return M.fmt(x, 3); }
  function niceCeil(x){ var e = Math.pow(10, Math.floor(Math.log10(x))), f = x / e; return (f <= 1 ? 1 : f <= 1.2 ? 1.2 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * e; }
  function tickStep(max, n){ var raw = max / n, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
  function unitHtml(u){ return String(u).replace(/\^½/g, '<tspan class="ld2-sup" dy="-5">½</tspan><tspan dy="5"></tspan>'); }
  function unitTxt(u){ return String(u).replace(/\^½/g, '^½'); }
  function now2(){ return window.performance ? performance.now() : Date.now(); }

  function explore2(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'ld2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'line', items: [{ value: 'line', label: 'Straighten', short: 'Straighten' }, { value: 'slip', label: 'Mistakes', short: 'Mistakes' }], onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURP.line, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'ld2-scene'; box.id = 'ld2-scene';
    box.innerHTML = '<svg class="ld2-svg" xmlns="' + NSV + '" role="img" aria-labelledby="ld2-t"><title id="ld2-t">A lab bench beside graph paper.</title><defs></defs><g class="ld2-bg"></g><g class="ld2-app"></g><g class="ld2-gr"></g><g class="ld2-pts"></g><g class="ld2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.ld2-bg'), gA = svg.querySelector('.ld2-app'), gG = svg.querySelector('.ld2-gr'), gP = svg.querySelector('.ld2-pts'), gL = svg.querySelector('.ld2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    // quiet controls on the picture: the apparatus, Take 6, the axis names, the slips
    function seg(label, items, cls){ var d = document.createElement('div'); d.className = 'ld2-seg ' + cls; d.setAttribute('role', 'group'); d.setAttribute('aria-label', label); d.setAttribute('data-ls-allchips', '');
      d.innerHTML = items.map(function(it){ return '<button type="button" class="ld2-segb" data-v="' + it[0] + '">' + it[1] + '</button>'; }).join(''); layer.el.appendChild(d); return d; }
    var appSeg = seg('Apparatus', [['pendulum', 'Pendulum'], ['ramp', 'Ramp'], ['spring', 'Spring']], 'is-app');
    var slipSeg = seg('Mistake', [['none', 'No mistake'], ['0', ''], ['1', ''], ['2', '']], 'is-slip');
    var take6 = document.createElement('button'); take6.type = 'button'; take6.className = 'ld2-take6'; take6.textContent = 'Take 6'; layer.el.appendChild(take6);
    var xBtn = document.createElement('button'); xBtn.type = 'button'; xBtn.className = 'ld2-ax is-x'; layer.el.appendChild(xBtn);
    var yBtn = document.createElement('button'); yBtn.type = 'button'; yBtn.className = 'ld2-ax is-y'; layer.el.appendChild(yBtn);
    var lines = document.createElement('div'); lines.className = 'ld2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm ld2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(again); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 120); }

    /* ------------------------------------------------------------ state */
    var DEFX = { pendulum: 0.60, ramp: 0.60, spring: 0.25 };
    var st = { tab: 'line', mode: 'explore', app: 'pendulum', x: Object.assign({}, DEFX), rows: { pendulum: [], ramp: [], spring: [] }, ax: { pendulum: [0, 0], ramp: [0, 0], spring: [0, 0] }, slip: { pendulum: -1, ramp: -1, spring: -1 },
      run: null, queue: [], fly: null, morph: null, slipK: 0, seed: 1 + Math.floor(Math.random() * 99999) };
    var rnd = M.rng(st.seed), G2 = null, W = 0, H = 0, built = '', raf = 0, hd = null, cue = null, tour = null;
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function bn(){ return BN[st.app]; }
    function rows(){ return st.rows[st.app]; }
    /* Mistakes: eight readings at spread settings, the same physical readings for every slip (seeded per apparatus) */
    var slipData = {};
    function slipRows(){ if(!slipData[st.app]){ var b = bn(), r = M.rng(st.seed + st.app.length * 17); slipData[st.app] = B2.spread(b, 8).map(function(x){ return [x, B2.reading(b, x, r)]; }); } return slipData[st.app]; }
    function lineKey(b){ var k = Object.keys(b.lines)[0].split('|'); return [b.xs.map(function(o){ return o.id; }).indexOf(k[0]), b.ys.map(function(o){ return o.id; }).indexOf(k[1])]; }
    function axes(){ return st.tab === 'slip' ? lineKey(bn()) : st.ax[st.app]; }

    /* ------------------------------------------------------------ geometry */
    function geo(){
      var g = { W: W, H: H, ph: W < 600 };
      if(g.ph){
        g.bx = 0; g.by = 0; g.bw = W; g.bh = Math.round(H * 0.5);
        g.cx = 6; g.cy = g.bh + 4; g.cw = W - 12; g.ch = H - g.bh - 10;
      } else {
        g.bx = 0; g.by = 0; g.bw = Math.round(W * 0.46); g.bh = H;
        g.cx = g.bw + 6; g.cy = 10; g.cw = W - g.bw - 16; g.ch = H - 20;
      }
      g.top = 52;                           // the chips' band at the top of the bench
      g.floor = g.by + g.bh - (g.ph ? 20 : 34);   // the bench top
      // the graph paper inside the clipboard, the plot inside the paper (room for tick labels and the axis buttons)
      g.px = g.cx + 12; g.py = g.cy + 30; g.pw = g.cw - 24; g.ph2 = g.ch - 42;
      // in Mistakes the slips sit in a band at the top of the paper (its measured height), the plot under it
      g.band = 0;
      if(st.tab === 'slip'){ slipSeg.hidden = false; slipSeg.querySelectorAll('.ld2-segb').forEach(function(x){ var v = x.getAttribute('data-v'); if(v !== 'none') x.textContent = bn().mistakes[+v].chip; }); slipSeg.style.maxWidth = (g.cw - 20) + 'px'; g.band = slipSeg.offsetHeight + 14; }
      g.l = g.px + (g.ph ? 42 : 50); g.r = g.px + g.pw - 14; g.t = g.py + g.band + (g.ph ? 40 : 46); g.b = g.py + g.ph2 - (g.ph ? 58 : 64);
      return g;
    }

    /* ------------------------------------------------------------ drawing: the room, the bench, the clipboard */
    function defs(){
      return '<linearGradient id="ld2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ld2-w1"/><stop offset="1" class="ld2-w2"/></linearGradient>' +
        '<linearGradient id="ld2-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ld2-k1"/><stop offset="1" class="ld2-k2"/></linearGradient>' +
        '<linearGradient id="ld2-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E99A2"/><stop offset=".45" stop-color="#E3E8EC"/><stop offset="1" stop-color="#7B858E"/></linearGradient>' +
        '<radialGradient id="ld2-bob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FCE9B6"/><stop offset=".5" stop-color="#D9A441"/><stop offset="1" stop-color="#8C6114"/></radialGradient>' +
        '<linearGradient id="ld2-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D67A"/><stop offset="1" stop-color="#B8892A"/></linearGradient>' +
        '<linearGradient id="ld2-cart" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6EA6E6"/><stop offset="1" stop-color="#2A5E9E"/></linearGradient>' +
        '<linearGradient id="ld2-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ld2-b1"/><stop offset="1" class="ld2-b2"/></linearGradient>' +
        '<pattern id="ld2-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="ld2-gp"/></pattern>';
    }
    function build(){
      var g = G2;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.querySelector('defs').innerHTML = defs();
      var bg = '<rect width="' + W + '" height="' + H + '" fill="url(#ld2-wall)"/>' + window.LevlFx.art.lab(W, g.floor, { win: 0.09, shelf: null });
      bg += '<rect x="' + g.bx + '" y="' + g.floor + '" width="' + g.bw + '" height="' + (g.by + g.bh - g.floor) + '" fill="url(#ld2-wood)"/><line class="ld2-edge" x1="' + g.bx + '" x2="' + (g.bx + g.bw) + '" y1="' + (g.floor + 0.5) + '" y2="' + (g.floor + 0.5) + '"/>';
      // the clipboard: a board, a sheet of graph paper, the clip
      bg += '<rect x="' + g.cx + '" y="' + g.cy + '" width="' + g.cw + '" height="' + g.ch + '" rx="12" fill="url(#ld2-board)" class="ld2-boardr"/>';
      bg += '<rect x="' + g.px + '" y="' + g.py + '" width="' + g.pw + '" height="' + g.ph2 + '" rx="3" class="ld2-paper"/><rect x="' + g.px + '" y="' + g.py + '" width="' + g.pw + '" height="' + g.ph2 + '" fill="url(#ld2-grid)"/>';
      var cmx = g.cx + g.cw / 2;
      bg += '<rect x="' + (cmx - 46) + '" y="' + (g.cy + 8) + '" width="92" height="26" rx="6" class="ld2-clip"/><rect x="' + (cmx - 30) + '" y="' + (g.cy + 2) + '" width="60" height="12" rx="5" class="ld2-clip2"/>';
      gBg.innerHTML = bg;
    }

    /* ------------------------------------------------------------ the apparatus */
    // drawn at the setting shown (x) and the moment of the run (phase u in [0, 1) of the motion, or null at rest)
    function scale(){ var g = G2, b = bn(); if(st.app === 'pendulum'){ var avail = g.floor - (g.by + g.top + 24) - 44; return avail / 1.25; } if(st.app === 'spring'){ return (g.floor - (g.by + g.top + 24) - 132) / 0.33; } return (g.bw - 70) / 1.20; }
    function pivot(){ var g = G2; return [g.bx + g.bw * (g.ph ? 0.40 : 0.50), g.by + g.top + 26]; }
    function rampGeo(){ var g = G2, th = 5 * Math.PI / 180, ppm = scale(), gx = g.bx + g.bw - 40, gy = g.floor - 46; return { th: th, ppm: ppm, gx: gx, gy: gy, ux: -Math.cos(th), uy: -Math.sin(th) }; }
    function springGeo(x){ var g = G2, p = pivot(), ppm = scale(), L0 = 0.10, stretch = x * 9.8 / bn().P.k; return { p: p, ppm: ppm, top: p[1] + 6, eq: p[1] + 6 + (L0 + stretch) * ppm }; }
    function stand(px, py){ var g = G2, rx = g.bx + Math.max(22, g.bw * 0.16);
      return '<rect x="' + (rx - 4) + '" y="' + (py - 14) + '" width="8" height="' + (g.floor - py + 10) + '" fill="url(#ld2-steel)"/><rect x="' + (rx - 30) + '" y="' + (g.floor - 8) + '" width="60" height="9" rx="3" class="ld2-base"/>' +
        '<rect x="' + (rx - 2) + '" y="' + (py - 4) + '" width="' + (px - rx + 10) + '" height="7" rx="2" fill="url(#ld2-steel)"/><rect x="' + (rx - 8) + '" y="' + (py - 9) + '" width="16" height="16" rx="3" class="ld2-boss"/>'; }
    function gate(x, y, lit, open){ // a U shaped photogate, opening upward (open: 'up') or sideways along a track
      var s = '<g class="ld2-gate' + (lit ? ' is-lit' : '') + '">';
      if(open === 'track') s += '<path d="M' + (x - 9) + ' ' + (y + 6) + 'v-40h18v40" class="ld2-gatef"/><line x1="' + x + '" y1="' + (y - 32) + '" x2="' + x + '" y2="' + (y + 2) + '" class="ld2-beam"/>';
      else s += '<path d="M' + (x - 24) + ' ' + (y - 10) + 'v22h48v-22h-8v14h-32v-14z" class="ld2-gatef"/><line x1="' + (x - 16) + '" y1="' + (y - 4) + '" x2="' + (x + 16) + '" y2="' + (y - 4) + '" class="ld2-beam"/>';
      return s + '</g>';
    }
    function timerBox(x, y, txt, cls){ return '<g class="ld2-timer' + (cls ? ' ' + cls : '') + '"><rect x="' + (x - 46) + '" y="' + (y - 16) + '" width="92" height="30" rx="6" class="ld2-tb"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" class="ld2-tt">' + txt + '</text></g>'; }
    var drawn = {};
    function paintApp(){
      var g = G2, b = bn(), x = st.tab === 'slip' ? B2.spread(b, 8)[4] : st.x[st.app], run = st.run, u = run && run.app === st.app ? run.u : null, out = '', labs = [];
      var tShow = run && run.app === st.app ? run.shown : lastT(), mk = st.tab === 'slip' && st.slip[st.app] >= 0 ? b.mistakes[st.slip[st.app]] : null;
      if(run && run.app === st.app) x = run.x;
      var af = run && run.app === st.app ? (run.done ? Math.max(0, 1 - (run.t - run.Tm) / run.hold) : 1) : 0;
      if(st.app === 'pendulum'){
        var p = pivot(), ppm = scale(), L = x * ppm, th0 = (mk && mk.id === 'swing' ? 45 : 8) * Math.PI / 180, th = u == null ? 0 : af * th0 * Math.cos(2 * Math.PI * u), R = g.ph ? 9 : 11;
        out += stand(p[0], p[1]);
        // the meter stick, hung from the arm beside the string (0 at the pivot)
        var mx = p[0] + (g.ph ? 40 : 52), top = p[1] + 4, len = 1.25 * ppm;
        out += '<rect x="' + (mx - 7) + '" y="' + top + '" width="14" height="' + r1(len) + '" rx="2" class="ld2-stick"/>';
        for(var cm = 0; cm <= 125; cm += 5){ var yy = top + cm / 100 * ppm; out += '<line x1="' + (mx - 7) + '" x2="' + (mx - 7 + (cm % 10 ? 4 : 8)) + '" y1="' + r1(yy) + '" y2="' + r1(yy) + '" class="ld2-tick"/>'; }
        var bxp = p[0] + L * Math.sin(th), byp = p[1] + L * Math.cos(th);
        out += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + r1(bxp) + '" y2="' + r1(byp) + '" class="ld2-string"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" class="ld2-pin"/>';
        // the photogate at the bottom of the swing, on its own stand
        var gy = p[1] + L + 2, lit = u != null && af > 0.2 && Math.abs(Math.sin(2 * Math.PI * u)) > 0.97;
        out += '<rect x="' + (p[0] + 30) + '" y="' + (gy - 2) + '" width="4" height="' + r1(Math.max(0, g.floor - gy + 2)) + '" class="ld2-post"/><rect x="' + (p[0] + 20) + '" y="' + (gy + 4) + '" width="14" height="4" class="ld2-post"/><rect x="' + (p[0] + 22) + '" y="' + (g.floor - 6) + '" width="20" height="6" rx="2" class="ld2-base"/>' + gate(p[0], gy, lit);
        out += '<circle cx="' + r1(bxp) + '" cy="' + r1(byp) + '" r="' + R + '" fill="url(#ld2-bob)" class="ld2-bobc"/>';
        if(mk && mk.id === 'top') out += '<line x1="' + (mx + 12) + '" x2="' + (mx + 12) + '" y1="' + top + '" y2="' + r1(byp - R) + '" class="ld2-slipbar"/><path d="M' + (mx + 7) + ' ' + r1(byp - R) + 'h10" class="ld2-slipbar"/>';
        if(mk && mk.id === 'swing'){ var bx2 = p[0] + L * Math.sin(th0), by2 = p[1] + L * Math.cos(th0); out += '<path d="M' + p[0] + ' ' + r1(p[1] + 46) + 'A46 46 0 0 0 ' + r1(p[0] + 46 * Math.sin(th0)) + ' ' + r1(p[1] + 46 * Math.cos(th0)) + '" class="ld2-arc"/><line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + r1(bx2) + '" y2="' + r1(by2) + '" class="ld2-faint"/>'; labs.push({ s: '45°', x: p[0] + 20, y: p[1] + 70, cls: 'is-slip', fixed: false }); }
        var tbx = g.bx + Math.max(60, g.bw * 0.26), tby = g.floor - 26;
        out += timerBox(tbx, tby, tShow == null ? '– – –' : tShow.toFixed(3) + ' s', u != null && !run.done ? 'is-run' : '');
        drawn.timer = [tbx, tby]; drawn.bob = [bxp, byp]; drawn.L = L; drawn.app = { x: x };
        labs.push({ s: (st.tab === 'slip' ? 'L ' : 'set L ') + x.toFixed(2) + ' m', x: mx + 12, y: p[1] + L * 0.5 + 4, cls: 'is-set', avoid: true });
        labs.push({ s: 'measure T', x: p[0] + 30, y: gy + 26, cls: 'is-meas', avoid: true });
        labs.push({ s: 'photogate timer', x: tbx, y: tby - 22, anchor: 'middle', cls: 'is-note', avoid: true });
        if(mk) labs.push({ s: mk.chip, x: mk.id === 'top' ? mx + 18 : mk.id === 'tape' ? mx + 12 : p[0] - 16, y: mk.id === 'swing' ? p[1] + L * 0.7 : p[1] + 30, anchor: mk.id === 'swing' ? 'end' : 'start', cls: 'is-slip', avoid: true });
      } else if(st.app === 'ramp'){
        var R2 = rampGeo(), ppm2 = R2.ppm, X0 = R2.gx, Y0 = R2.gy, P2 = function(s){ return [X0 + R2.ux * s * ppm2, Y0 + R2.uy * s * ppm2]; };
        var e1 = P2(-0.12), e2 = P2(1.12);
        // the track on two supports: a block under the high end makes the tilt
        out += '<path d="M' + r1(e1[0]) + ' ' + r1(e1[1]) + 'L' + r1(e2[0]) + ' ' + r1(e2[1]) + 'l0 8L' + r1(e1[0]) + ' ' + r1(e1[1] + 8) + 'Z" fill="url(#ld2-steel)" class="ld2-track"/>';
        out += '<rect x="' + r1(e2[0] - 8) + '" y="' + r1(e2[1] + 8) + '" width="30" height="' + r1(g.floor - e2[1] - 8) + '" rx="2" class="ld2-block"/><rect x="' + r1(e1[0] - 18) + '" y="' + r1(e1[1] + 8) + '" width="22" height="' + r1(g.floor - e1[1] - 8) + '" rx="2" class="ld2-block"/>';
        out += '<rect x="' + r1(e1[0] - 6) + '" y="' + r1(e1[1] - 16) + '" width="7" height="18" rx="2" class="ld2-stop"/>';
        // the tape along the track, 0 at the gate
        for(var c2 = 0; c2 <= 110; c2 += 5){ var q2 = P2(c2 / 100); out += '<line x1="' + r1(q2[0]) + '" y1="' + r1(q2[1] + 8) + '" x2="' + r1(q2[0]) + '" y2="' + r1(q2[1] + (c2 % 10 ? 12 : 16)) + '" class="ld2-tick"/>'; }
        // the cart: at rest at d, or running down (s from d to past the gate)
        var s0 = x, sNow = s0;
        if(u != null){ var tt = run.t; if(tt <= run.T2) sNow = s0 - 0.5 * run.a * tt * tt; else { var ad = run.v * run.v / (2 * 0.04), tau = Math.min(tt - run.T2, run.v / ad); sNow = -(run.v * tau - 0.5 * ad * tau * tau); } }
        var cp = P2(sNow), cw2 = 0.16 * ppm2, chh = g.ph ? 14 : 18, ang = 5;
        out += '<g transform="translate(' + r1(cp[0]) + ' ' + r1(cp[1]) + ') rotate(' + (-ang) + ')"><rect x="' + r1(-cw2 / 2) + '" y="' + (-chh - 6) + '" width="' + r1(cw2) + '" height="' + chh + '" rx="4" fill="url(#ld2-cart)" class="ld2-cartb"/><rect x="-3" y="' + (-chh - 18) + '" width="6" height="13" class="ld2-flag"/><circle cx="' + r1(-cw2 * 0.3) + '" cy="-4" r="4" class="ld2-wheel"/><circle cx="' + r1(cw2 * 0.3) + '" cy="-4" r="4" class="ld2-wheel"/></g>';
        var litR = u != null && Math.abs(sNow) < 0.02;
        out += gate(X0, Y0, litR, 'track');
        if(mk && mk.id === 'front'){ var f1 = P2(sNow), f2 = P2(sNow - 0.08); out += '<line x1="' + r1(f1[0]) + '" y1="' + r1(f1[1] + 22) + '" x2="' + r1(f2[0]) + '" y2="' + r1(f2[1] + 22) + '" class="ld2-slipbar"/>'; }
        var tbx2 = g.bx + Math.max(60, g.bw * 0.30), tby2 = Math.min(g.floor - 26, Y0 - 70);
        tby2 = g.top + 40;
        out += timerBox(tbx2, tby2, tShow == null ? '– – –' : tShow.toFixed(3) + ' s', u != null && !run.done ? 'is-run' : '');
        drawn.timer = [tbx2, tby2]; drawn.cart = cp; drawn.app = { x: x, s: sNow };
        var mid = P2(s0 / 2);
        labs.push({ s: (st.tab === 'slip' ? 'd ' : 'set d ') + x.toFixed(2) + ' m', x: mid[0], y: mid[1] + 34, anchor: 'middle', cls: 'is-set', avoid: true });
        labs.push({ s: 'measure t', x: X0, y: Y0 + 30, anchor: 'end', cls: 'is-meas', avoid: true });
        labs.push({ s: 'photogate timer', x: tbx2, y: tby2 + 32, anchor: 'middle', cls: 'is-note', avoid: true });
        if(mk) labs.push({ s: mk.chip, x: mk.id === 'clock' ? tbx2 : mid[0], y: mk.id === 'clock' ? tby2 + 50 : mid[1] - 34, anchor: 'middle', cls: 'is-slip', avoid: true });
      } else {
        var SG = springGeo(x), p3 = SG.p, amp = 0.03 * SG.ppm, yb = SG.eq + (u == null ? 0 : af * amp * Math.cos(2 * Math.PI * u)), ns = Math.round((x - 0.05) / 0.05);
        out += stand(p3[0], p3[1]);
        // the spring: coils from the arm to the hanger's hook
        var y0 = SG.top, y1 = yb - 2, nc = 14, zz = 'M' + p3[0] + ' ' + p3[1] + 'L' + p3[0] + ' ' + y0;
        for(var i = 0; i <= nc; i++){ var yy2 = y0 + 6 + (y1 - y0 - 12) * i / nc; zz += 'L' + (p3[0] + (i % 2 ? 11 : -11)) + ' ' + r1(yy2); }
        zz += 'L' + p3[0] + ' ' + r1(y1 - 6) + 'L' + p3[0] + ' ' + r1(y1);
        out += '<path d="' + zz + '" class="ld2-coil"/>';
        // the hanger (50 g) and its slots, each 50 g
        var sw = g.ph ? 34 : 42, sh = g.ph ? 7 : 8.5, yh = yb + 4;
        out += '<path d="M' + p3[0] + ' ' + r1(yb - 2) + 'v' + (ns * (sh + 1) + 12) + '" class="ld2-rod"/>';
        for(var k2 = 0; k2 < ns; k2++) out += '<rect x="' + r1(p3[0] - sw / 2) + '" y="' + r1(yh + k2 * (sh + 1)) + '" width="' + sw + '" height="' + sh + '" rx="2" fill="url(#ld2-brass)" class="ld2-slot"/>';
        var yBase = yh + ns * (sh + 1);
        out += '<rect x="' + r1(p3[0] - sw / 2 - 3) + '" y="' + r1(yBase) + '" width="' + (sw + 6) + '" height="6" rx="2" class="ld2-hangb' + (mk && mk.id === 'hanger' ? ' is-slipc' : '') + '"/>';
        // the photogate at the hanger base's rest height
        var gyS = SG.eq + 4 + ns * (sh + 1) + 3, litS = u != null && af > 0.2 && Math.abs(Math.cos(2 * Math.PI * u)) < 0.12;
        out += '<rect x="' + (p3[0] + 30) + '" y="' + r1(gyS - 3) + '" width="' + r1(Math.max(4, g.bx + g.bw - p3[0] - 44)) + '" height="5" class="ld2-post"/>' + '<g transform="rotate(90 ' + p3[0] + ' ' + r1(gyS) + ')">' + gate(p3[0], gyS, litS) + '</g>';
        var tbx3 = g.bx + g.bw - Math.max(58, g.bw * 0.22), tby3 = g.floor - 26;
        out += timerBox(tbx3, tby3, tShow == null ? '– – –' : tShow.toFixed(3) + ' s', u != null && !run.done ? 'is-run' : '');
        drawn.timer = [tbx3, tby3]; drawn.app = { x: x, y: yb, ns: ns };
        labs.push({ s: (st.tab === 'slip' ? 'm ' : 'set m ') + x.toFixed(2) + ' kg', x: p3[0] - sw / 2 - 10, y: yh + ns * (sh + 1) / 2 + 4, anchor: 'end', cls: 'is-set', avoid: true });
        labs.push({ s: 'measure T', x: p3[0] + 34, y: gyS - 8, cls: 'is-meas', avoid: true });
        labs.push({ s: 'photogate timer', x: tbx3, y: tby3 - 22, anchor: 'middle', cls: 'is-note', avoid: true });
        if(mk) labs.push({ s: mk.chip, x: mk.id === 'hanger' ? p3[0] + sw / 2 + 10 : tbx3, y: mk.id === 'hanger' ? yBase + 6 : tby3 - 42, anchor: mk.id === 'hanger' ? 'start' : 'middle', cls: 'is-slip', avoid: true });
      }
      gA.innerHTML = out;
      return labs;
    }
    function lastT(){ var rw = rows(); return st.tab === 'slip' ? null : rw.length ? rw[rw.length - 1][1] : null; }

    /* ------------------------------------------------------------ the graph */
    function range(b, xi, yi){
      // fixed per apparatus and axis choice (never rescaled by a reading): from the setting's range, and in Mistakes
      // from every slip's numbers too, so the slid points stay on the paper
      var X = b.xs[xi].f, Y = b.ys[yi].f, xs = [b.set.max], ys = [b.time(b.P, b.set.max)];
      if(st.tab === 'slip') b.mistakes.forEach(function(mk){ slipRows().forEach(function(rw){ var q = mk.rec(rw[0], rw[1], b.P); xs.push(q[0]); ys.push(q[1]); }); });
      var xm = 0, ym = 0; xs.forEach(function(v){ xm = Math.max(xm, X(v)); }); ys.forEach(function(v){ ym = Math.max(ym, Y(v)); });
      return { x: niceCeil(xm * 1.04), y: niceCeil(ym * 1.06) };
    }
    function GX(v, rg){ var g = G2; return g.l + v / rg.x * (g.r - g.l); }
    function GY(v, rg){ var g = G2; return g.b - v / rg.y * (g.b - g.t); }
    var tickFont = 0;
    function paintGraph(){
      var g = G2, b = bn(), a = axes(), rg = range(b, a[0], a[1]), out = '', labs = [];
      var xs = tickStep(rg.x, g.ph ? 4 : 5), ys = tickStep(rg.y, g.ph ? 4 : 5), dX = M.fmt(xs, 2).split('.')[1], dY = M.fmt(ys, 2).split('.')[1];
      var dx = dX ? dX.length : 0, dy = dY ? dY.length : 0;
      for(var v = 0; v <= rg.x + 1e-9; v += xs){ var X = GX(v, rg); out += '<line x1="' + r1(X) + '" x2="' + r1(X) + '" y1="' + g.t + '" y2="' + g.b + '" class="ld2-gl"/>'; labs.push({ s: v < 1e-9 ? '0' : M.fixed(v, dx), x: X, y: g.b + 16, anchor: 'middle', cls: 'is-tk', fixed: true }); }
      for(var w = 0; w <= rg.y + 1e-9; w += ys){ var Y = GY(w, rg); out += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + r1(Y) + '" y2="' + r1(Y) + '" class="ld2-gl"/>'; if(w > 1e-9) labs.push({ s: M.fixed(w, dy), x: g.l - 6, y: Y + 4, anchor: 'end', cls: 'is-tk', fixed: true }); }
      out += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + g.b + '" y2="' + g.b + '" class="ld2-axl"/><line x1="' + g.l + '" x2="' + g.l + '" y1="' + g.t + '" y2="' + g.b + '" class="ld2-axl"/>';
      drawn.rg = rg; drawn.ax = a;
      // the fit (straight pairs, 3 readings or more) or the slip's two lines
      var fitOut = '', A = null, A2 = null, ln = b.lines[b.xs[a[0]].id + '|' + b.ys[a[1]].id] || null;
      drawn.fit = null; drawn.fit2 = null;
      if(st.tab === 'line'){
        A = B2.analyse(b, rows(), a[0], a[1]);
        if(A.fit && !st.morph){ fitOut += fitLine(A.fit, rg, 'is-fit'); drawn.fit = A; }
      } else {
        A = B2.analyse(b, slipRows(), a[0], a[1]);
        fitOut += fitLine(A.fit, rg, st.slip[st.app] >= 0 ? 'is-ok' : 'is-fit');
        drawn.fit = A;
        var mk = st.slip[st.app] >= 0 ? b.mistakes[st.slip[st.app]] : null;
        if(mk && !st.morph){ A2 = B2.withMistake(b, slipRows(), mk, a[0], a[1]); fitOut += fitLine(A2.fit, rg, 'is-slipl'); drawn.fit2 = A2; }
      }
      gG.innerHTML = out + fitOut;
      return { labs: labs, A: A, A2: A2, ln: ln, rg: rg };
    }
    function fitLine(f, rg, cls){
      // the line across the plot, clipped to the paper's plot box
      var x0 = 0, x1 = rg.x, y0 = f.b, y1 = f.m * rg.x + f.b;
      if(y1 > rg.y){ x1 = (rg.y - f.b) / f.m; y1 = rg.y; } if(y0 < 0){ x0 = -f.b / f.m; y0 = 0; } if(y0 > rg.y){ x0 = (rg.y - f.b) / f.m; y0 = rg.y; }
      return '<line x1="' + r1(GX(x0, rg)) + '" y1="' + r1(GY(y0, rg)) + '" x2="' + r1(GX(x1, rg)) + '" y2="' + r1(GY(y1, rg)) + '" class="ld2-line ' + cls + '"/>';
    }
    /* the points: each reading keeps its identity; a change of axis or slip slides them (st.morph) */
    function ptsNow(){
      var b = bn(), a = axes(), rg = drawn.rg;
      if(st.tab === 'line') return B2.plotted(b, rows(), a[0], a[1]).map(function(q, i){ return { x: GX(q[0], rg), y: GY(q[1], rg), i: i, cls: 'is-pt' }; });
      var base = B2.plotted(b, slipRows(), a[0], a[1]), mk = st.slip[st.app] >= 0 ? b.mistakes[st.slip[st.app]] : null;
      var mov = mk ? B2.plotted(b, slipRows().map(function(rw){ return mk.rec(rw[0], rw[1], b.P); }), a[0], a[1]) : base;
      return mov.map(function(q, i){ return { x: GX(q[0], rg), y: GY(q[1], rg), i: i, cls: mk ? 'is-slipp' : 'is-pt' }; });
    }
    function paintPts(){
      var now = ptsNow(), m = st.morph, out = '';
      if(m){ var e = m.e; now = now.map(function(p, i){ var f = m.from[i] || p; return { x: f.x + (p.x - f.x) * e, y: f.y + (p.y - f.y) * e, i: i, cls: p.cls }; }); }
      // the newest reading flies from the timer to its place
      var fl = st.fly && st.fly.app === st.app && st.tab === 'line' ? st.fly : null, R = G2.ph ? 4.5 : 5.5;
      now.forEach(function(p, i){
        if(fl && i === rows().length - 1){ var e2 = fl.e, s0 = drawn.timer, k = e2 * e2 * (3 - 2 * e2); p = { x: s0[0] + (p.x - s0[0]) * k, y: s0[1] + (p.y - s0[1]) * k - Math.sin(Math.PI * k) * 40, i: i, cls: p.cls + ' is-fly' }; }
        out += '<circle cx="' + r1(p.x) + '" cy="' + r1(p.y) + '" r="' + R + '" class="ld2-p ' + p.cls + '" data-i="' + i + '"/>';
      });
      gP.innerHTML = out; drawn.pts = now;
      return now;
    }

    /* ------------------------------------------------------------ labels (measured, kept apart) */
    var meas = null, mcache = {};
    function measure(s, cls){
      var key = (cls || '') + '|' + s; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NSV, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'ld2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s;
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
        x = Math.max(3, Math.min(W - wd - 3, x));
        var tries = q.fixed ? [[0, 0]] : [[0, 0], [0, -15], [0, 15], [0, -30], [0, 30], [-20, 0], [20, 0], [0, -45], [0, 45]], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){
          var bx = { x: Math.max(3, Math.min(W - wd - 3, x + tries[i][0])), y: q.y - 13 + tries[i][1], w: wd, h: ht };
          if(bx.y < 2 || bx.y + ht > H - 2) continue;
          var hit = function(p){ return bx.x < p.x + p.w + 4 && p.x < bx.x + bx.w + 4 && bx.y < p.y + p.h + 4 && p.y < bx.y + bx.h + 4; };
          if(!placed.some(hit) && !(q.avoid ? avoid : []).some(hit) && !(q.box || []).some(hit)) ok = bx;
        }
        if(!ok) return;
        placed.push(ok);
        out += '<text class="ld2-l' + (q.cls ? ' ' + q.cls : '') + '" data-lab="1" x="' + r1(ok.x + 2) + '" y="' + r1(ok.y + 13) + '">' + q.s + '</text>';
      });
      return out;
    }

    /* ------------------------------------------------------------ paint */
    function paint(){
      if(!G2) return;
      placeControls();
      var labs = paintApp(), gr = paintGraph(), pts = paintPts(), g = G2, b = bn(), a = axes();
      var av = boxesOf('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .ld2-seg, .ld2-take6, .ld2-ax, .tk2-cue');
      // the points and the drawn lines are kept clear by the graph's labels
      var ptBox = pts.map(function(p){ return { x: p.x - 7, y: p.y - 7, w: 14, h: 14 }; });
      if(drawn.timer) av = av.concat([{ x: drawn.timer[0] - 48, y: drawn.timer[1] - 18, w: 96, h: 34 }]);
      var glabs = [];
      var A = gr.A, A2 = gr.A2;
      if(st.tab === 'line'){
        if(A.fit && !st.morph){
          var xm = drawn.rg.x * 0.72, ym = A.fit.m * xm + A.fit.b;
          if(ym > drawn.rg.y * 0.92){ xm = (drawn.rg.y * 0.8 - A.fit.b) / A.fit.m; ym = A.fit.m * xm + A.fit.b; }
          glabs.push({ s: 'slope ' + sig3(A.slope) + ' ' + unitHtml(A.line.su), x: GX(xm, drawn.rg) - 10, y: GY(ym, drawn.rg) - 10, anchor: 'end', cls: 'is-line', box: ptBox, avoid: true });
          glabs.push({ s: A.line.q + ' = ' + sig3(A.q) + ' ' + A.line.qu + (hiNote(A) ? ', a little high' : ''), x: GX(xm, drawn.rg) + 12, y: GY(ym, drawn.rg) + 22, cls: 'is-q', box: ptBox, avoid: true });
          if(hiNote(A)) glabs.push({ s: A.refLabel + ' gives ' + sig3(hiNote(A).q), x: GX(xm, drawn.rg) + 12, y: GY(ym, drawn.rg) + 44, cls: 'is-note', box: ptBox, avoid: true });
        } else if(!A.line && rows().length >= 3 && !st.morph) glabs.push({ s: 'the points curve', x: (g.l + g.r) / 2, y: g.t + 4, anchor: 'middle', cls: 'is-curve', box: ptBox, avoid: true });
        else if(!rows().length) glabs.push({ s: 'no readings yet', x: (g.l + g.r) / 2, y: (g.t + g.b) / 2, anchor: 'middle', cls: 'is-note', fixed: true });
      } else if(!st.morph){
        // a two line key in the plot's top left corner (above both lines, which start at the bottom left)
        var mk = st.slip[st.app] >= 0;
        glabs.push({ s: (mk ? 'no mistake: ' : 'from the slope: ') + A.line.q + ' ' + sig3(A.q) + ' ' + A.line.qu, x: g.l + 8, y: g.t + 14, cls: mk ? 'is-ok' : 'is-q', fixed: true });
        if(A2) glabs.push({ s: 'with the mistake: ' + A.line.q + ' ' + sig3(A2.q), x: g.l + 8, y: g.t + 37, cls: 'is-slipt', fixed: true });
      }
      // the axis names are buttons (Straighten) or plain names (Mistakes)
      var tl = gr.labs;
      gL.innerHTML = place(tl.concat(glabs).concat(labs.map(function(q){ q.box = ptBox; return q; })), av);
      paintCause(A, A2);
      title.textContent = describe(A, A2);
    }
    /* The result on a pair with a cleaner twin (spring: T against √m): its own number, flagged a little high, and the
       twin's number fitted on the same readings. Both come from the plotted data. */
    function hiNote(A){ return A && A.fit && A.ref && A.ref.fit && A.q > A.ref.q ? A.ref : null; }
    function hiSay(A){ var R = hiNote(A); return R ? ' A little high: the spring’s own mass bends this line slightly. ' + A.refLabel + ' gives ' + A.line.q + ' = ' + sig3(R.q) + ' ' + A.line.qu + ', the cleaner choice.' : ''; }
    function describe(A, A2){
      var b = bn(), a = axes(), rw = st.tab === 'slip' ? slipRows() : rows();
      var s = b.name + '. ' + (st.tab === 'slip' ? 'Eight readings taken. ' : rw.length + ' reading' + (rw.length === 1 ? '' : 's') + ' so far. ') + 'Graph of ' + b.ys[a[1]].l + ' against ' + b.xs[a[0]].l + '. ';
      if(A && A.fit) s += 'Straight line, slope ' + sig3(A.slope) + ' ' + unitTxt(A.line.su) + ', so ' + A.line.q + ' = ' + sig3(A.q) + ' ' + A.line.qu + '.' + hiSay(A) + ' ';
      else if(A && !A.line && rw.length >= 3) s += 'The points curve: no single slope. ';
      if(A2) s += 'With the mistake ' + A.line.q + ' = ' + sig3(A2.q) + '. ';
      return s;
    }

    /* ------------------------------------------------------------ the cause line */
    var causeQ = '';
    function paintCause(A, A2){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var b = bn(), a = axes(), nm = (window.innerWidth || 1000) < 640, parts;
      var pair = b.ys[a[1]].l + ' against ' + b.xs[a[0]].l;
      if(st.tab === 'line'){
        var n = rows().length;
        if(n < 3) parts = [{ t: 'set ' + b.set.sym, role: 'set' }, { t: 'measure ' + b.meas.sym, role: 'meas' }, { t: n + ' point' + (n === 1 ? '' : 's') + (nm ? '' : ': 3 make a line'), role: 'ink' }];
        else if(!A.line) parts = [{ t: pair, role: 'ink' }, { t: 'the points curve', role: 'curve' }, { t: nm ? 'tap an axis' : 'tap an axis name', role: 'ink' }];
        else if(hiNote(A)) parts = [{ t: pair, role: 'ink' }, { t: 'slope ' + sig3(A.slope), role: 'line' }, { t: A.line.q + ' ' + sig3(A.q) + ' ' + A.line.qu + ', a little high', role: 'q' }, { t: (nm ? '' : A.refLabel + ' gives ') + sig3(hiNote(A).q) + (nm ? ' from T² vs m' : ''), role: 'ink' }];
        else parts = [{ t: pair, role: 'ink' }, { t: nm ? 'slope ' + sig3(A.slope) : 'straight, slope ' + sig3(A.slope), role: 'line' }, { t: (nm ? A.line.q + ' ' : A.line.how + ' = ') + sig3(A.q) + ' ' + A.line.qu, role: 'q' }];
      } else {
        var mk = st.slip[st.app] >= 0 ? b.mistakes[st.slip[st.app]] : null;
        if(!mk) parts = [{ t: pair, role: 'ink' }, { t: 'slope ' + sig3(A.slope), role: 'line' }, { t: A.line.q + ' ' + sig3(A.q) + ' ' + A.line.qu, role: 'q' }, { t: nm ? 'pick a mistake' : 'now pick a mistake', role: 'ink' }];
        else {
          var eff = mk.effect === 'same' ? 'unchanged' : mk.effect === 'larger' ? 'too large' : 'too small';
          var sl = A2 ? (Math.abs(A2.slope - A.slope) / A.slope < 0.002 ? 'same slope' : A2.slope > A.slope ? 'steeper' : 'less steep') : '';
          parts = nm ? [{ t: mk.chip, role: 'slip' }, { t: sl, role: 'line' }, { t: A.line.q + ' ' + sig3(A2 ? A2.q : A.q) + ', ' + eff, role: 'q' }]
            : [{ t: mk.chip, role: 'slip' }, { t: sl, role: 'line' }, { t: A.line.q + ' ' + sig3(A2 ? A2.q : A.q) + ' ' + A.line.qu, role: 'q' }, { t: eff, role: 'slip' }];
        }
      }
      var q = parts.map(function(x){ return x.t; }).join('|');
      if(q === causeQ) return; causeQ = q;
      cause.set(parts);
    }

    /* ------------------------------------------------------------ the controls on the picture */
    function clearControls(){ if(hd){ hd.el.remove(); hd = null; } }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var b = bn(), s = b.set, n = Math.round((s.max - s.min) / s.step);
      hd = K.handle(layer, { key: 'apphys-ld-set', chip: false, label: { pendulum: 'Length of the pendulum: drag the bob up or down', ramp: 'Release point of the cart: drag it up or down the ramp', spring: 'Hanging mass: drag the hanger down to add 50 g masses, up to take them off' }[st.app],
        value: Math.round((st.x[st.app] - s.min) / s.step), min: 0, max: n, step: 1,
        at: function(v){ return knobAt(s.min + v * s.step); },
        pick: function(px, py){ return pickAt(px, py); },
        dir: function(){ return st.app === 'ramp' ? 180 - 5 : 90; },
        valuetext: function(v){ var x = s.min + v * s.step; return s.name + ' ' + x.toFixed(2) + ' ' + ({ m: 'meters', kg: 'kilograms' })[s.unit]; },
        onStart: function(){ hideCue(true); tourDid('set'); stopRun(); cause.take(null); },
        onInput: function(v){ st.x[st.app] = M.round(s.min + v * s.step, 4); paint(); },
        onEnd: function(){ if(st.tab === 'line') startReading(st.x[st.app]); } });
      hd.el.hidden = st.tab !== 'line';
    }
    function knobAt(x){
      var g = G2;
      if(st.app === 'pendulum'){ var p = pivot(); return [p[0] - (g.ph ? 26 : 30), p[1] + x * scale()]; }
      if(st.app === 'ramp'){ var R2 = rampGeo(); return [R2.gx + R2.ux * x * R2.ppm, R2.gy + R2.uy * x * R2.ppm - 18]; }
      var SG = springGeo(x), ns = Math.round((x - 0.05) / 0.05), sh = g.ph ? 7 : 8.5, sw = g.ph ? 34 : 42; return [SG.p[0] - sw / 2 - 24, SG.eq + 4 + ns * (sh + 1) + 3];
    }
    function pickAt(px, py){
      var b = bn(), s = b.set, n = Math.round((s.max - s.min) / s.step), best = 0, bd = 1e9;
      for(var v = 0; v <= n; v++){ var q = knobAt(s.min + v * s.step), d = st.app === 'ramp' ? Math.abs(q[0] - px) : Math.abs(q[1] - py); if(d < bd){ bd = d; best = v; } }
      return best;
    }
    function placeControls(){
      if(!kit || !G2) return;
      var g = G2, k = layer.scale();
      if(hd){ hd.el.hidden = st.tab !== 'line' || !!(st.run && (!st.run.done || st.queue.length)); if(!hd.el.hidden) hd.place(); }
      appSeg.style.left = (g.bx + 10) * k + 'px'; appSeg.style.top = (g.by + 8) * k + 'px';
      appSeg.querySelectorAll('.ld2-segb').forEach(function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === st.app)); });
      var b = bn(), sl = st.slip[st.app];
      slipSeg.hidden = st.tab !== 'slip';
      slipSeg.querySelectorAll('.ld2-segb').forEach(function(x){ var v = x.getAttribute('data-v'); if(v !== 'none') x.textContent = b.mistakes[+v].chip; x.setAttribute('aria-pressed', String(v === 'none' ? sl < 0 : +v === sl)); });
      slipSeg.style.left = (g.px + 4) * k + 'px'; slipSeg.style.top = (g.py + 4) * k + 'px'; slipSeg.style.maxWidth = (g.cw - 20) * k + 'px';
      take6.hidden = st.tab !== 'line';
      take6.disabled = !!st.queue.length;
      take6.textContent = st.queue.length ? 'Taking ' + (6 - st.queue.length) + ' of 6' : 'Take 6';
      if(g.ph){ take6.style.left = ''; take6.style.right = 8 + 'px'; take6.style.top = (g.by + 52) * k + 'px'; } else { take6.style.right = ''; take6.style.left = (g.bx + 10) * k + 'px'; take6.style.top = (g.by + 58) * k + 'px'; }
      var a = axes(), xo = b.xs[a[0]], yo = b.ys[a[1]];
      xBtn.innerHTML = '<span>' + xo.l + ' (' + unitTxt(xo.u) + ')</span>' + (st.tab === 'line' ? '<span class="ld2-cyc" aria-hidden="true">⇄</span>' : '');
      yBtn.innerHTML = '<span>' + yo.l + ' (' + unitTxt(yo.u) + ')</span>' + (st.tab === 'line' ? '<span class="ld2-cyc" aria-hidden="true">⇅</span>' : '');
      var nx = b.xs[(a[0] + 1) % b.xs.length], ny = b.ys[(a[1] + 1) % b.ys.length];
      xBtn.disabled = yBtn.disabled = st.tab !== 'line';
      xBtn.setAttribute('aria-label', 'Horizontal axis: ' + xo.l + '. Tap to plot ' + nx.l + ' instead');
      yBtn.setAttribute('aria-label', 'Vertical axis: ' + yo.l + '. Tap to plot ' + ny.l + ' instead');
      xBtn.style.left = ((g.l + g.r) / 2) * k + 'px'; xBtn.style.top = (g.b + (g.ph ? 41 : 44)) * k + 'px';
      yBtn.style.left = (g.l + 4) * k + 'px'; yBtn.style.top = (g.t - 22) * k + 'px';
    }
    svg.addEventListener('pointerdown', function(e){
      if(!hd || hd.el.hidden || !G2 || st.tab !== 'line') return;
      var b = svg.getBoundingClientRect(), k = b.width / W, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k, o = st.app === 'pendulum' ? drawn.bob : st.app === 'ramp' ? drawn.cart : [pivot()[0], drawn.app.y + 20];
      if(o && Math.abs(x - o[0]) < 30 && Math.abs(y - o[1]) < (st.app === 'spring' ? 50 : 30)){ e.preventDefault(); hd.grab(e); }
    });
    appSeg.addEventListener('click', function(e){ var x = e.target.closest('.ld2-segb'); if(!x || x.getAttribute('data-v') === st.app) return; hideCue(true); stopRun(); cause.take(null); st.app = x.getAttribute('data-v'); built = ''; causeQ = ''; fade(); layout(); say(bn().name + '. ' + cause.text()); setTimeout(function(){ if(cue && st.tab === 'line' && cue.show()) paint(); }, 60); });
    slipSeg.addEventListener('click', function(e){
      var x = e.target.closest('.ld2-segb'); if(!x) return; hideCue(true); tourDid('slip');
      var v = x.getAttribute('data-v') === 'none' ? -1 : +x.getAttribute('data-v'); if(v === st.slip[st.app]) return;
      var from = drawn.pts ? drawn.pts.slice() : null; st.slip[st.app] = v; cause.take(null); morph(from); say(cause.text());
    });
    function cycle(which){
      if(st.tab !== 'line') return;
      hideCue(true); tourDid('axis'); cause.take(null);
      var b = bn(), a = st.ax[st.app], from = drawn.pts ? drawn.pts.slice() : null;
      if(which === 'x') a[0] = (a[0] + 1) % b.xs.length; else a[1] = (a[1] + 1) % b.ys.length;
      morph(from);
      var A = B2.analyse(b, rows(), a[0], a[1]);
      if(A.fit) setTimeout(function(){ if(kit && !st.morph) cause.take(takeaway()); }, red() ? 30 : 700);
      say('Plotting ' + b.ys[a[1]].l + ' against ' + b.xs[a[0]].l + '. ' + (A.fit ? 'A straight line: ' + A.line.q + ' = ' + sig3(A.q) + ' ' + A.line.qu + '.' + hiSay(A) : A.line ? 'Take 3 readings for a line.' : 'The points curve.'));
    }
    function takeaway(){
      var b = bn(), a = st.ax[st.app], key = b.xs[a[0]].id + '|' + b.ys[a[1]].id;
      return {
        'L|T2': 'Square the period, plot it against length, and the slope gives g.',
        'sqrtL|T': 'Plot the period against √L: the slope is 2π/√g, so it gives g.',
        'd|t2': 'Square the time, plot it against distance, and the slope gives the acceleration.',
        'sqrtd|t': 'Plot the time against √d: the slope is √(2/a), so it gives the acceleration.',
        'm|T2': 'Square the period, plot it against mass, and the slope gives the spring constant. The line misses the origin: the spring’s own mass adds a little.',
        'sqrtm|T': 'T against √m is nearly straight, but the spring’s own mass bends it a little, so k comes out high. Square the period and plot it against mass: that line stays straight.'
      }[key] || '';
    }
    xBtn.addEventListener('click', function(){ cycle('x'); });
    yBtn.addEventListener('click', function(){ cycle('y'); });

    /* ------------------------------------------------------------ motion: a reading, the points sliding */
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    var tPrev = 0;
    function loop(){
      raf = 0;
      if(!G2 || st.mode !== 'explore' || box.closest('[hidden]')) return;
      var tn = now2(), dt = Math.min(0.05, (tn - tPrev) / 1000); tPrev = tn;
      var more = false;
      if(st.run){
        var r = st.run; r.t += dt;
        r.u = (r.t / r.T) % 1;
        if(!r.done){ r.shown = Math.min(r.t, r.Tm); if(r.t >= r.Tm){ r.done = true; r.shown = r.Tm; land(r); placeControls(); } }
        if(r.done && r.t > r.Tm + (st.queue.length ? 0.35 : r.hold)){ if(st.queue.length) nextQueued(); else { st.run = null; if(st.app === 'ramp') fade(); placeControls(); } }
        more = true;
      }
      if(st.fly){ st.fly.e = Math.min(1, st.fly.e + dt / 0.55); if(st.fly.e >= 1) st.fly = null; else more = true; }
      if(st.morph){ st.morph.e = Math.min(1, st.morph.e + dt / 0.45); if(st.morph.e >= 1){ st.morph = null; } more = true; }
      paint();
      if(more) raf = requestAnimationFrame(loop);
    }
    /* A reading: the timer runs with the motion and stops at the measured time; then the point flies to the graph. */
    function startReading(x){
      var b = bn(), Tm = B2.reading(b, x, rnd), r;
      if(st.app === 'ramp'){ var a = 2 * x / (Tm * Tm); r = { app: st.app, x: x, Tm: Tm, T: Tm + 0.08 / (a * Tm) + 0.5, T2: Tm, a: a, v: a * Tm, t: 0, u: 0, done: false, shown: 0, hold: 0.08 / (a * Tm) + 0.5 }; }
      else r = { app: st.app, x: x, Tm: Tm, T: Tm, t: 0, u: 0, done: false, shown: 0, hold: 1.2 * Tm };
      if(red()){ r.done = true; r.shown = Tm; r.t = Tm; st.run = null; land(r); fade(); paint(); return; }
      st.run = r; tPrev = now2(); paint();
      var rb = box.getBoundingClientRect(); if(rb.top < 0 || rb.bottom > (window.innerHeight || 800)) try{ box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){}
      kick();
    }
    function land(r){
      var b = BN[r.app]; st.rows[r.app].push([r.x, r.Tm]);
      if(!red()) st.fly = { app: r.app, e: 0 };
      var A = B2.analyse(b, st.rows[r.app], st.ax[r.app][0], st.ax[r.app][1]);
      say(b.set.sym + ' ' + r.x.toFixed(2) + ' ' + b.set.unit + ': ' + b.meas.sym + ' ' + r.Tm.toFixed(3) + ' seconds. ' + st.rows[r.app].length + ' readings. ' + (A.fit ? A.line.q + ' = ' + sig3(A.q) + ' ' + A.line.qu + '.' + hiSay(A) : ''));
      refRows();
      if(!st.queue.length && st.rows[r.app].length === 6 && A.fit && kit) setTimeout(function(){ if(!st.morph && !st.run) cause.take(takeaway()); }, 900);
    }
    function nextQueued(){ var x = st.queue.shift(); st.x[st.app] = x; if(hd) hd.value(Math.round((x - bn().set.min) / bn().set.step), false); startReading(x); if(!st.queue.length) placeControls(); }
    function stopRun(){ st.run = null; st.queue = []; st.fly = null; }
    take6.addEventListener('click', function(){
      hideCue(true); tourDid('take6'); stopRun(); cause.take(null);
      var xs = B2.spread(bn(), 6);
      if(red()){ xs.forEach(function(x){ var Tm = B2.reading(bn(), x, rnd); st.rows[st.app].push([x, Tm]); }); st.x[st.app] = xs[5]; if(hd) hd.value(Math.round((xs[5] - bn().set.min) / bn().set.step), false); refRows(); fade(); paint(); say('Six readings taken. ' + cause.text()); return; }
      st.queue = xs.slice(); nextQueued(); placeControls();
    });
    function morph(from){ if(red() || !from){ st.morph = null; fade(); paint(); return; } st.morph = { from: from, e: 0 }; tPrev = now2(); kick(); }
    function fade(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    again.addEventListener('click', function(){ hideCue(true); stopRun(); cause.take(null); if(st.tab === 'line'){ st.rows[st.app] = []; st.ax[st.app] = [0, 0]; st.x[st.app] = DEFX[st.app]; } else st.slip[st.app] = -1; refRows(); fade(); built = ''; causeQ = ''; layout(); say('Started over. ' + cause.text()); });

    /* ------------------------------------------------------------ "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec ld2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How this bench works</h3><ul class="ld2-list">' +
      '<li><b>Variables.</b> You set the independent variable (the pendulum’s length L, the cart’s release distance d, the hanging mass m) and the photogate measures the dependent one (the period T or the time t). Everything else is kept the same: the bob and its 8° release, the ramp’s 5° tilt, the spring.</li>' +
      '<li><b>Real readings.</b> A setting is read off a scale, so the true value scatters a little (1.5 mm on the meter stick, 1 g on the balance); each release and the gate add about 2 ms; the photogate reads to 1 ms. Take the same setting twice and the times differ slightly, as in a real lab. The picture plays each run back with the time that was measured.</li>' +
      '<li><b>Straighten.</b> Pendulum: T = 2π√(L/g), so T² = (4π²/g)L: T² against L is straight with slope 4π²/g (T against √L works too, slope 2π/√g). Ramp: d = ½at², so t² = (2/a)d: t² against d, slope 2/a. Spring: T = 2π√(m/k), so T² against m, slope 4π²/k; a real spring’s own mass adds about a third of its mass to m, which moves the line up (an intercept) but leaves the slope. T against √m is nearly straight too, but that same spring mass bends it a little, so k from it comes out a little high: T² against m is the cleaner choice.</li>' +
      '<li><b>Best fit.</b> The line is the least squares fit through every point (not dot to dot); slope and the quantity from it to 3 significant figures.</li>' +
      '<li><b>Mistakes.</b> A slip that adds the same amount to every reading (measuring to the top of the bob, leaving out the hanger) moves the line but not its slope, so the result is unchanged. A slip that scales every reading (a tape that reads 5% long, a slow timer, timing two bounces) changes the slope and the result. A large release angle makes each swing a little longer.</li>' +
      '<li>Other benches (Atwood machine, a pulley’s rotational inertia, buoyancy in a liquid, a spring stretched by masses) are in Test yourself, with the choice of variables and instruments. A pendulum’s period does not depend on the bob’s mass, and only slightly on the release angle below about 15°.</li></ul>' +
      '<h3 class="ls-title-l">Your readings</h3><div class="ld2-data"></div>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">The setting knob: arrow keys step it; let go (or press a key and wait) to take a reading. The axis names are buttons. Take 6 takes six readings across the range.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="ld2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });
    function refRows(){
      var el = ref.querySelector('.ld2-data'); if(!el) return;
      el.innerHTML = Object.keys(BN).map(function(k){ var b = BN[k], rw = st.rows[k]; if(!rw.length) return '';
        return '<p class="bt-small"><b>' + b.name + '</b></p>' + T.dataTable([b.set.sym + ' (' + b.set.unit + ')', b.meas.sym + ' (' + b.meas.unit + ')'], rw.map(function(q){ return [q[0].toFixed(2), q[1].toFixed(3)]; }), b.name + ' readings'); }).join('') || '<p class="bt-small">No readings yet: drag the setting on the bench and let go.</p>';
    }
    refRows();

    /* ------------------------------------------------------------ cue and tour */
    function hideCue(u){ if(cue && cue.active()) cue.hide(u); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      var cues = {};
      Object.keys(CUE2).forEach(function(k){ cues[k] = K.cue(layer, { key: 'apphys-ld-' + k, text: CUE2[k], side: k === 'ramp' ? 'above' : 'right', at: function(){
        if(!hd || hd.el.hidden || !G2) return [0, 0];
        var r = hd.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / W;
        return k === 'ramp' ? [(r.left + r.width / 2 - b.left) / s, (r.top - b.top) / s - 6] : [(r.right - b.left) / s + 6, (r.top + r.height / 2 - b.top) / s];
      } }); });
      cue = { show: function(){ return st.tab === 'line' && cues[st.app].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.app); }); }, place: function(){ if(cues[st.app].active()) cues[st.app].place(); }, active: function(){ return Object.keys(cues).some(function(k){ return cues[k].active(); }); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      var tours = {
        line: K.tour({ key: 'apphys-ld-line', label: 'Show me how', steps: [
          { id: 'set', text: 'Drag the setting and let go: the photogate times the run and a point lands on the graph.', target: function(){ return kr('.tk2-handle:not([hidden]) .tk2-knob'); } },
          { id: 'take6', text: 'Take 6 readings across the range.', target: function(){ return take6.getBoundingClientRect(); } },
          { id: 'axis', text: 'Tap an axis name to plot T², √L or L² instead, until the points make a straight line.', target: function(){ return yBtn.getBoundingClientRect(); } }] }),
        slip: K.tour({ key: 'apphys-ld-slip', label: 'Show me how', steps: [
          { id: 'slip', text: 'Pick a mistake: the same readings, recorded wrong, slide to new places. Does the slope change?', target: function(){ return slipSeg.getBoundingClientRect(); } }] })
      };
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ tours.line.stop(); tours.slip.stop(); }, active: function(){ return tours.line.active() || tours.slip.active(); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(f){ if(!tour) return; if(cue) cue.hide(false); tour.start(f); }

    /* ------------------------------------------------------------ layout */
    var lineH = 0;
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 30;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      if(hd && hd.dragging && hd.dragging()){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = W < 600, fitH = vw < 1000;
      if(fitH){ H = Math.round(cl(availH(), ph ? 600 : 420, ph ? 760 : 620)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(440, Math.round(r.height)); }
      var sig = st.app + ':' + st.tab + ':' + W + 'x' + H;
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G2 = geo(); mcache = {};
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
    }
    // text widths are measured once the web fonts are in (a fallback font measures narrower)
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ mcache = {}; if(G2) paint(); }); }catch(e){}
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      stopRun(); cause.take(null); st.morph = null;
      st.tab = v; built = ''; causeQ = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(PURP[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      fade(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'lab-design', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ stopRun(); st.morph = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__ld = { st: st, geo: function(){ return G2; }, drawn: function(){ return drawn; }, layout: layout, B: B2, slipRows: slipRows,
      set: function(o){ stopRun(); st.morph = null; st.fly = null; if(o.app && o.app !== st.app){ st.app = o.app; built = ''; } if(o.rows) st.rows[st.app] = o.rows.map(function(q){ return q.slice(); }); if(o.ax) st.ax[st.app] = o.ax.slice(); if(o.x != null) st.x[st.app] = o.x; if(o.slip != null) st.slip[st.app] = o.slip; causeQ = ''; cause.take(null); built = ''; layout(); },
      read: function(x){ startReading(x == null ? st.x[st.app] : x); } };
    stage.setAttribute('data-tab', 'line');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* --------------------------------------------------------------- quiz */
  function quiz(host, data){
    var fig = null, cur = null;
    T.drill(host, data, {
      slug: 'lab-design', noun: 'experiment', studioAsk: true,
      generate: function(r, ctx){ return LD.generate(r, ctx); },
      types: (data.contexts || []).map(function(c){ return { value: c.exp, label: LD.EXPS[c.exp].name }; }),
      typeLabel: 'Experiment',
      title: function(p){ return LD.EXPS[p.exp].name; },
      newLabel: 'New experiment',
      extra: function(el, p){
        cur = p; fig = el;
        var exp = LD.EXPS[p.exp], v = p.values, x = v.rows[Math.round((v.rows.length - 1) * 0.6)][0];
        var rows = v.rows.map(function(rw, i){ return ['' + (i + 1), F(rw[0], exp.iv.d), F(rw[1], exp.dv.d)]; });
        el.innerHTML = '<div class="ld-qfig"><div class="ld-qbench">' + drillBench(exp, v.P, x) + bench(exp, v.P, x, { t: 0, run: false, reading: null }).replace('class="phys-scene ld-svg"', 'class="phys-scene ld-svg ld-qsmall"') + '</div><div class="ld-qdata">' + T.dataTable(['Trial', sym(exp.iv.sym) + ' (' + exp.iv.unit + ')', sym(exp.dv.sym) + ' (' + exp.dv.unit + ')'], rows, 'The data') + '<div class="ld-qplot"></div></div></div>';
      },
      onStep: function(s, right, api){
        // Once the plot is chosen, the linearized data and its best-fit line appear.
        if(s.key === 'plot' && fig){
          var exp = LD.EXPS[cur.exp], p = LD.plotOf(exp, exp.best), pts = cur.values.lin, f = cur.values.fit;
          var xs = pts.map(function(q){ return q[0]; }), ys = pts.map(function(q){ return q[1]; });
          var xmax = T.niceMax(Math.max.apply(null, xs) * 1.05), ymin = Math.min(0, Math.min.apply(null, ys)), ymax = Math.max.apply(null, ys);
          var y0 = exp.id === 'buoyancy' ? Math.floor(Math.min.apply(null, ys) - 0.3) : ymin, ytop = exp.id === 'buoyancy' ? Math.ceil(ymax + 0.3) : T.niceMax(ymax * 1.1);
          fig.querySelector('.ld-qplot').innerHTML = T.plot({ w: 400, h: 300, title: 'Graph of ' + LD.plotLabel(p).replace(/<[^>]+>/g, '') + ' with the best-fit line.', x: { label: p.xl, unit: p.xu, min: 0, max: xmax, step: T.niceStep(xmax, 5) }, y: { label: p.yl, unit: p.yu, min: y0, max: ytop, step: T.niceStep(ytop - y0, 5) },
            curves: [{ cls: 's2', points: [[0, f.b], [xmax, f.m * xmax + f.b]] }], points: pts.map(function(q){ return { x: q[0], y: q[1], cls: 's1' }; }) });
        }
      }
    });
  }
})();
