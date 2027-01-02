/* Fluids tank (Unit 8 trainer; docs/apphys-spec.md section 6). OWNED BY THIS
   TOOL ONLY. Job: see why things float or sink, what a spring scale reads
   under water, how pressure grows with depth and how an ideal fluid speeds up
   and loses pressure in a narrowing pipe.

   Explore (tools v2, docs/tools-v2-phys-fluids-tank-brief.md): tabs Buoyancy,
   Pressure and Flow on the shared kit (below). The first version's five
   scenes (Float or sink, Spring scale, Pressure, Pipe flow, Hole in a tank)
   are now the three tabs; the drawing helpers below still draw Test
   yourself's figures.
   Test yourself: ApPhysTools.drill on ApPhysMath.fluidsTank.generate
   (density, buoyant force, float fraction, apparent weight, pressure at
   depth, continuity, Bernoulli, hole), each with a figure. */
(function(){
  'use strict';
  var T = window.ApPhysTools, M = window.ApPhysMath, S = window.ApPhysScene;
  if(!T || !M || !M.fluidsTank) return;
  var FT = M.fluidsTank, G = M.C.g, ATM = M.C.ATM;
  function phoneNow(){ try{ return matchMedia('(max-width:640px), (max-width:999.98px) and (max-height:540px)').matches; }catch(e){ return false; } }
  var here = document.currentScript && document.currentScript.src;
  if(here && !document.querySelector('link[data-ft-css], link[href$="tools/fluids-tank.css"]')){
    var ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = here.replace(/fluids-tank\.js(\?.*)?$/, 'fluids-tank.css'); ln.setAttribute('data-ft-css', '1');
    document.head.appendChild(ln);
  }
  var esc = T.esc, F = T.F;
  function fm(x, n){ return M.fmt(x, n || 3); }
  var SCENES = [
    { id: 'float', label: 'Float or sink', topic: 'buoyancy' },
    { id: 'scale', label: 'Spring scale', topic: 'buoyancy' },
    { id: 'pressure', label: 'Pressure', topic: 'fluid-pressure' },
    { id: 'pipe', label: 'Pipe flow', topic: 'fluid-flow' },
    { id: 'hole', label: 'Hole in a tank', topic: 'fluid-flow' }
  ];

  /* ---------------------------------------------------------- drawing */
  // Gradients and patterns, written once per SVG (ids are unique per call).
  var gid = 0;
  function defs(p){
    return '<defs>' +
      '<linearGradient id="' + p + 'al" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EDF0"/><stop offset=".45" stop-color="#AEB7BE"/><stop offset=".55" stop-color="#C9D0D5"/><stop offset="1" stop-color="#7D878F"/></linearGradient>' +
      '<linearGradient id="' + p + 'wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2B878"/><stop offset="1" stop-color="#B98544"/></linearGradient>' +
      '<linearGradient id="' + p + 'ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FBFF" stop-opacity=".95"/><stop offset="1" stop-color="#BFE0F2" stop-opacity=".85"/></linearGradient>' +
      '<radialGradient id="' + p + 'ball" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFB38A"/><stop offset=".6" stop-color="#E5622A"/><stop offset="1" stop-color="#A63E14"/></radialGradient>' +
      '<linearGradient id="' + p + 'wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>' +
      '<pattern id="' + p + 'hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="ft-hatch"/></pattern>' +
      '</defs>';
  }
  /* An object of size hPx (box side or ball diameter), bottom-centre at (cx, by). */
  function objSvg(o, cx, by, ppm, p, label){
    var h = FT.height(o) * ppm, out = '';
    if(o.shape === 'ball'){
      var r = h / 2, cy = by - r;
      out = '<circle cx="' + cx + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="url(#' + p + 'ball)" stroke="#7A2E0E" stroke-width="2"/>' +
        '<circle cx="' + cx + '" cy="' + cy.toFixed(1) + '" r="' + (r * 0.78).toFixed(1) + '" fill="none" stroke="#FFD9C4" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 4"/>' +
        '<ellipse cx="' + (cx - r * 0.35).toFixed(1) + '" cy="' + (cy - r * 0.4).toFixed(1) + '" rx="' + (r * 0.22).toFixed(1) + '" ry="' + (r * 0.13).toFixed(1) + '" fill="#fff" fill-opacity=".55"/>';
    } else {
      var x = cx - h / 2, y = by - h, fill = o.key === 'wood' ? p + 'wd' : o.key === 'ice' ? p + 'ice' : p + 'al';
      var stroke = o.key === 'wood' ? '#7A4E1C' : o.key === 'ice' ? '#7FB4CF' : '#59636B';
      out = '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + h.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (o.key === 'ice' ? 6 : 2.5) + '" fill="url(#' + fill + ')" stroke="' + stroke + '" stroke-width="2"/>';
      if(o.key === 'wood') for(var i = 1; i < 4; i++) out += '<path d="M' + (x + 3).toFixed(1) + ' ' + (y + h * i / 4).toFixed(1) + ' q' + (h * 0.3).toFixed(1) + ' ' + (i % 2 ? -4 : 4) + ' ' + (h * 0.55).toFixed(1) + ' 0 t' + (h * 0.4 - 6).toFixed(1) + ' 0" fill="none" stroke="#8C5A22" stroke-opacity=".45" stroke-width="1.4"/>';
      if(o.key === 'ice') out += '<path d="M' + (x + 6).toFixed(1) + ' ' + (y + 8).toFixed(1) + 'h' + (h * 0.35).toFixed(1) + 'M' + (x + 6).toFixed(1) + ' ' + (y + 8).toFixed(1) + 'v' + (h * 0.35).toFixed(1) + '" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
      if(o.key === 'aluminum') out += '<path d="M' + (x + 4).toFixed(1) + ' ' + (y + h - 5).toFixed(1) + 'L' + (x + h - 5).toFixed(1) + ' ' + (y + 4).toFixed(1) + '" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>';
    }
    if(label) out += '<text x="' + cx + '" y="' + (by - h / 2 + 5).toFixed(1) + '" text-anchor="middle" class="ft-mut" style="font-size:11px">' + esc(label) + '</text>';
    return out;
  }
  /* A glass tank: inner box x0..x1, rim at yRim, floor at yFloor, fluid surface at ySurf. */
  function tankSvg(fl, x0, x1, yRim, yFloor, ySurf, front){
    var w = x1 - x0;
    var water = '<rect class="ft-water ' + fl + '" x="' + x0 + '" y="' + ySurf.toFixed(1) + '" width="' + w + '" height="' + (yFloor - ySurf).toFixed(1) + '"/>' +
      '<rect x="' + x0 + '" y="' + ySurf.toFixed(1) + '" width="' + w + '" height="' + (yFloor - ySurf).toFixed(1) + '" fill="url(#' + front + 'wat)"/>';
    var glass = '<rect class="ft-glassfill" x="' + (x0 - 5) + '" y="' + yRim + '" width="' + (w + 10) + '" height="' + (yFloor - yRim + 5) + '" rx="6"/>' +
      '<path class="ft-glass" d="M' + (x0 - 3) + ' ' + yRim + 'V' + (yFloor + 3) + 'H' + (x1 + 3) + 'V' + yRim + '"/>' +
      '<path class="ft-glass-hi" d="M' + (x0 + 6) + ' ' + (yRim + 12) + 'V' + (yFloor - 20) + '"/>' +
      '<rect class="ft-base" x="' + (x0 - 14) + '" y="' + (yFloor + 5) + '" width="' + (w + 28) + '" height="7" rx="3"/>';
    return { back: glass + water, surf: '<line class="ft-surf ' + fl + '" x1="' + x0 + '" x2="' + x1 + '" y1="' + ySurf.toFixed(1) + '" y2="' + ySurf.toFixed(1) + '"/>' };
  }
  // Force arrows: pixels per newton chosen so the largest force fits.
  function forceArrows(f, cx, cy, kN, onFloorY){
    var out = '', fb = f.Fb * kN, fg = f.Fg * kN, n = f.N * kN;
    out += S.arrow(cx, cy, 0, fg, { cls: 'f-grav', label: 'F_g', width: 3.5 });
    out += S.arrow(cx - (n > 0.5 ? 9 : 0), cy, 0, -fb, { cls: 'f-buoy', label: fb > 2 ? 'F_b' : '', width: 3.5 });
    if(n > 0.5) out += S.arrow(cx + 9, cy, 0, -n, { cls: 'f-normal', label: 'F_N', width: 3.5 });
    return out + '<circle cx="' + cx + '" cy="' + cy.toFixed(1) + '" r="3.5" fill="var(--ink)"/>';
  }

  /* A free-body diagram (the course conventions: the object as a box with a
     dot, each force an arrow starting on it, labeled with type and agent,
     lengths to scale). list: [{ cls, sym, agent, value, up }]. */
  function fbdSvg(list, on, note, h){
    // Phone on its side: height-limited, so a wider frame keeps the bigger labels in.
    var W = phoneNow() && window.innerHeight <= 540 ? 420 : 280, H = h || 380, cx = 92, cy = H / 2, bx = 26, max = Math.max.apply(null, list.map(function(f){ return f.value; }).concat([1e-9])), k = (H / 2 - 40) / max;
    var ups = list.filter(function(f){ return f.up && f.value > 1e-9; }), downs = list.filter(function(f){ return !f.up && f.value > 1e-9; });
    var inner = '<rect x="' + (cx - bx) + '" y="' + (cy - bx) + '" width="' + (2 * bx) + '" height="' + (2 * bx) + '" rx="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>';
    function put(arr, sgn){
      var tips = [];
      arr.forEach(function(f, i){
        var dx = arr.length === 1 ? 0 : (i - (arr.length - 1) / 2) * 18, L = Math.max(6, f.value * k), x = cx + dx;
        inner += S.arrow(x, cy, 0, sgn * L, { cls: f.cls, width: 4, head: 11 });
        tips.push({ f: f, y: cy + sgn * L });
      });
      // labels at the tips, pushed apart so they never overlap
      tips.sort(function(a, b){ return sgn < 0 ? a.y - b.y : b.y - a.y; });
      var last = null;
      tips.forEach(function(t){
        var y = sgn < 0 ? Math.max(16, t.y + 6) : Math.min(H - 22, t.y - 6);
        if(last != null) y = sgn < 0 ? Math.max(y, last + 38) : Math.min(y, last - 38);
        last = y;
        inner += '<text x="' + (cx + 40) + '" y="' + y.toFixed(1) + '" class="ft-fbdl">' + t.f.html + '<tspan x="' + (cx + 40) + '" dy="1.3em" class="ft-mut">' + F(t.f.value, 2) + ' N, ' + t.f.agent + '</tspan></text>';
      });
    }
    put(ups, -1); put(downs, 1);
    inner += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="var(--ink)"/>';
    var lab = 'Free-body diagram of the ' + on + ', to scale: ' + list.filter(function(f){ return f.value > 1e-9; }).map(function(f){ return f.text + ' ' + F(f.value, 2) + ' N ' + (f.up ? 'up' : 'down') + ' (' + f.agent + ')'; }).join(', ') + '.';
    return S.svg(W, H, lab, inner).replace('class="phys-scene"', 'class="phys-scene ft-svg ft-fbd"') + (note ? '<p class="ft-cap ft-note">' + note + '</p>' : '');
  }
  function sub(t, s2){ return t + '<tspan dy="4" font-size=".75em">' + s2 + '</tspan><tspan dy="-4"> </tspan>'; }
  function fbdList(f, fluidName, objName, scale){
    var l = [{ cls: 'f-grav', html: sub('F', 'g'), text: 'gravitational force', agent: 'Earth', value: f.Fg, up: false },
      { cls: 'f-buoy', html: sub('F', 'b'), text: 'buoyant force', agent: fluidName, value: f.Fb, up: true }];
    if(f.N > 1e-9) l.push({ cls: 'f-normal', html: sub('F', 'N'), text: 'normal force', agent: 'floor', value: f.N, up: true });
    if(scale && f.T > 1e-9) l.push({ cls: 'f-tension', html: sub('F', 'T'), text: 'tension', agent: 'string', value: f.T, up: true });
    return l;
  }

  /* Float or sink. st: { fluid, obj, y (bottom depth, m), forces?, quiz?, dims? } */
  var TK = { x0: 80, x1: 320, rim: 96, floor: 330, depth: 0.30, ppm: 600 };
  function surfY(){ return TK.floor - TK.depth * TK.ppm; }
  function floatSvg(st){
    var p = 'ft' + (++gid), o = st.obj, ys = surfY(), by = ys + st.y * TK.ppm, cx = 200, h = FT.height(o) * TK.ppm;
    var t = tankSvg(st.fluid, TK.x0, TK.x1, TK.rim, TK.floor, ys, p), inner = defs(p) + t.back + '<g class="ft-o">' + objSvg(o, cx, by, TK.ppm, p) + '</g>' + t.surf;
    if(st.dims){
      var dy = Math.max(0, Math.min(h, st.y * TK.ppm));
      inner += '<path class="ft-dim" d="M' + (cx + h / 2 + 10) + ' ' + ys.toFixed(1) + 'v' + dy.toFixed(1) + 'm-5 0h10m-10 ' + (-dy).toFixed(1) + 'h10"/><text x="' + (cx + h / 2 + 18) + '" y="' + (ys + dy / 2 + 5).toFixed(1) + '" class="ft-mut">' + esc(st.dims) + '</text>';
    }
    if(st.forces){
      var f = st.forces, max = Math.max(f.Fg, f.Fb, f.N, 1e-9), kN = 110 / Math.max(max, 9);
      inner += forceArrows(f, cx, by - h / 2, kN);
    }
    // a depth ruler on the tank's right wall
    for(var d = 0; d <= TK.depth + 1e-9; d += 0.05){
      var yy = ys + d * TK.ppm; inner += '<line class="ft-rule" x1="' + (TK.x1 - 10) + '" x2="' + TK.x1 + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"/>' + (Math.round(d * 100) % 10 === 0 ? '<text x="' + (TK.x1 + 12) + '" y="' + (yy + 4).toFixed(1) + '" class="ft-mut">' + Math.round(d * 100) + '</text>' : '');
    }
    inner += '<text x="' + (TK.x1 + 12) + '" y="' + (ys - 10) + '" class="ft-mut">cm</text>';
    return S.svg(400, 350, st.label || 'A glass tank of fluid with an object in it.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"').replace('viewBox="0 0 400 350"', 'viewBox="56 58 316 290"');
  }

  /* Spring scale. st: { fluid, obj, hook (bottom depth on a taut string), res: FT.scale(...), max (N), quiz? } */
  var SK = { x0: 90, x1: 310, rim: 260, floor: 460, depth: 0.28, ppm: 600 };
  function scaleSvg(st){
    var p = 'ft' + (++gid), o = st.obj, ys = SK.floor - SK.depth * SK.ppm, r = st.res, h = FT.height(o) * SK.ppm, cx = 200;
    var by = ys + r.y * SK.ppm, top = by - h;
    var t = tankSvg(st.fluid, SK.x0, SK.x1, SK.rim, SK.floor, ys, p), inner = defs(p);
    // stand: base beside the tank, post, arm over the tank
    inner += '<rect class="ft-steel" x="340" y="' + (SK.floor + 5) + '" width="50" height="8" rx="3"/><rect class="ft-steel" x="361" y="14" width="8" height="' + (SK.floor - 9) + '"/><rect class="ft-steel" x="186" y="12" width="183" height="8" rx="3"/>';
    // scale body: tube 30..150, the spring stretches with the reading
    var x = cx, ty = 28, tl = 128, frac = Math.min(1, r.reading / st.max), sp = 20 + frac * (tl - 34), hookY = ty + sp + 8;
    inner += '<line class="ft-string" x1="' + x + '" x2="' + x + '" y1="20" y2="' + ty + '"/><rect class="ft-tube" x="' + (x - 17) + '" y="' + ty + '" width="34" height="' + tl + '" rx="8"/>';
    for(var n = 0; n <= st.max + 1e-9; n += st.max / 10){
      var yy = ty + 20 + n / st.max * (tl - 34);
      inner += '<line class="ft-tick" x1="' + (x + 6) + '" x2="' + (x + 15) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"/>' + (st.quiz ? '' : Math.round(n / st.max * 10) % 2 === 0 ? '<text x="' + (x + 22) + '" y="' + (yy + 4).toFixed(1) + '" class="ft-mut" style="font-size:' + (phoneNow() ? 17 : 11) + 'px">' + F(n, st.max < 6 ? 1 : 0) + '</text>' : '');
    }
    var coils = '', nC = 9, c0 = ty + 8, c1 = ty + sp;
    for(var i = 0; i <= nC; i++) coils += (i ? 'L' : 'M') + (x + (i % 2 ? -8 : 8) * (i && i < nC ? 1 : 0)) + ' ' + (c0 + (c1 - c0) * i / nC).toFixed(1);
    inner += '<path class="ft-spring" d="' + coils + '"/><path class="ft-ptr" d="M' + (x - 4) + ' ' + (ty + sp).toFixed(1) + 'h14l4 -4v8l-4 -4z"/>';
    inner += '<line class="ft-string" x1="' + x + '" x2="' + x + '" y1="' + (ty + tl) + '" y2="' + (ty + tl + 6) + '"/><path class="ft-string" d="M' + x + ' ' + (ty + tl + 6) + 'a5 5 0 1 0 5 5"/>';
    // string from the hook to the object (slack: a sagging curve)
    var sy = ty + tl + 16, hookTop = top;
    if(r.slack){ inner += '<path class="ft-string" d="M' + x + ' ' + sy + 'Q' + (x + 28) + ' ' + ((sy + top) / 2).toFixed(1) + ' ' + x + ' ' + hookTop.toFixed(1) + '"/>'; }
    else inner += '<line class="ft-string" x1="' + x + '" x2="' + x + '" y1="' + sy + '" y2="' + hookTop.toFixed(1) + '"/>';
    inner += t.back + objSvg(o, cx, by, SK.ppm, p) + t.surf;
    if(!st.quiz){
      inner += '<text x="' + (x - 26) + '" y="' + (ty + tl / 2) + '" text-anchor="end" class="ft-big">' + F(r.reading, 2) + ' N</text>';
    }
    return S.svg(400, 480, st.label || 'An object hanging from a spring scale over a tank of fluid.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"');
  }

  /* Pressure in a deep tank. st: { fluid, depth (m), H (m, default 10), quiz?, above? } */
  function pressureSvg(st){
    var p = 'ft' + (++gid), H = st.H || 10, x0 = 140, x1 = 300, ys = 52, yf = 330, ppm = (yf - ys) / H, py = ys + st.depth * ppm;
    var t = tankSvg(st.fluid, x0, x1, 30, yf, ys, p), inner = defs(p) + t.back + t.surf;
    var step = H > 6 ? 1 : H > 3 ? 0.5 : 0.25, lab = H > 6 ? 2 : H > 3 ? 1 : 0.5;
    for(var d = 0; d <= H + 1e-9; d += step){
      var yy = ys + d * ppm;
      inner += '<line class="ft-rule" x1="' + (x0 - 22) + '" x2="' + (x0 - 12) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"/>' + (Math.abs(d / lab - Math.round(d / lab)) < 1e-6 ? '<text x="' + (x0 - 28) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end" class="ft-mut">' + F(d, lab < 1 ? 1 : 0) + '</text>' : '');
    }
    inner += '<text x="' + (x0 - 28) + '" y="' + (ys - 16) + '" text-anchor="end" class="ft-mut">depth (m)</text>';
    if(phoneNow()) inner += '<text x="' + (x1 + 10) + '" y="' + (ys - 10) + '" class="ft-mut">air above:</text><text x="' + (x1 + 10) + '" y="' + (ys + 10) + '" class="ft-mut">P<tspan dy="4" font-size=".75em">atm</tspan><tspan dy="-4"> =</tspan></text><text x="' + (x1 + 10) + '" y="' + (ys + 30) + '" class="ft-mut">100 kPa</text>';   // phone: bigger text, three lines inside the frame
    else inner += '<text x="' + (x1 + 10) + '" y="' + (ys - 4) + '" class="ft-mut">air above:</text><text x="' + (x1 + 10) + '" y="' + (ys + 12) + '" class="ft-mut">P<tspan dy="4" font-size=".75em">atm</tspan><tspan dy="-4"> = 100 kPa</tspan></text>';
    // the probe on its cable, with pressure pushing on it from every side
    inner += '<line class="ft-string" x1="' + (x1 - 50) + '" x2="' + (x1 - 50) + '" y1="14" y2="' + (py - 10).toFixed(1) + '"/><rect class="ft-steel" x="' + (x1 - 64) + '" y="6" width="28" height="12" rx="4"/>';
    if(!st.quiz){
      var P = FT.pressure(st.depth, FT.FLUIDS[st.fluid].rho), L = 6 + P.abs / 250000 * 26, c = { x: x1 - 50, y: py };
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(v){ inner += S.arrow(c.x + v[0] * (14 + L), c.y + v[1] * (14 + L), -v[0] * L, -v[1] * L, { cls: 'ft-parr', width: 2.5, head: 7 }); });
    }
    inner += '<circle class="ft-probe" cx="' + (x1 - 50) + '" cy="' + py.toFixed(1) + '" r="10"/><circle cx="' + (x1 - 50) + '" cy="' + py.toFixed(1) + '" r="4" fill="var(--phys-s2)"/>';
    if(st.above != null){
      var yb = yf; inner += '<path class="ft-dim" d="M' + (x1 - 28) + ' ' + py.toFixed(1) + 'V' + yb + 'm-5 0h10m-10 ' + (py - yb).toFixed(1) + 'h10"/><text x="' + (x1 - 22) + '" y="' + ((py + yb) / 2 + 4).toFixed(1) + '" class="ft-mut">' + esc(st.aboveLabel || '') + '</text>';
    }
    if(!st.quiz) inner += '<rect class="ft-probe-hit" x="' + x0 + '" y="' + (ys - 6) + '" width="' + (x1 - x0) + '" height="' + (yf - ys + 12) + '"/>';
    var svgOut = S.svg(400, 345, st.label || 'A deep tank of fluid with a pressure probe at a depth.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"');
    // Phone on its side: height-limited, so a wider frame holds the bigger labels.
    return !st.quiz && phoneNow() && window.innerHeight <= 540 ? svgOut.replace('viewBox="0 0 400 345"', 'viewBox="-40 0 480 345"') : svgOut;
  }

  /* A pipe that narrows (d1 to d2, cm) and rises dy (m). st: { fluid, d1, d2, dy, res?, dots?, quiz?, labels? } */
  var PP = { xa: 16, xb: 165, xc: 225, xd: 350, y0: 200, cmPx: 9.5, mPx: 34 };
  function pipeGeom(st){
    var r1 = st.d1 * PP.cmPx / 2, r2 = st.d2 * PP.cmPx / 2, c1 = PP.y0, c2 = PP.y0 - st.dy * PP.mPx;
    function at(x){ // centre and radius at x
      if(x <= PP.xb) return { c: c1, r: r1 };
      if(x >= PP.xc) return { c: c2, r: r2 };
      var u = (x - PP.xb) / (PP.xc - PP.xb), s = u * u * (3 - 2 * u);
      return { c: c1 + (c2 - c1) * s, r: r1 + (r2 - r1) * s };
    }
    return { at: at, r1: r1, r2: r2, c1: c1, c2: c2 };
  }
  function dial(cx, cy, Pabs, label, quiz){
    var a = -210 + Math.max(0, Math.min(1, Pabs / 300000)) * 240, rad = a * Math.PI / 180, out = '<circle class="ft-dial" cx="' + cx + '" cy="' + cy + '" r="27"/>';
    for(var k = 0; k <= 6; k++){ var b = (-210 + k * 40) * Math.PI / 180; out += '<line class="ft-tick" x1="' + (cx + 21 * Math.cos(b)).toFixed(1) + '" y1="' + (cy + 21 * Math.sin(b)).toFixed(1) + '" x2="' + (cx + 26 * Math.cos(b)).toFixed(1) + '" y2="' + (cy + 26 * Math.sin(b)).toFixed(1) + '"/>'; }
    if(!quiz) out += '<line class="ft-needle" x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 20 * Math.cos(rad)).toFixed(1) + '" y2="' + (cy + 20 * Math.sin(rad)).toFixed(1) + '"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="var(--ink)"/><text x="' + cx + '" y="' + (cy - 34) + '" text-anchor="middle" class="ft-mut">' + label + '</text>';
    return out;
  }
  function pipeSvg(st){
    var g = pipeGeom(st), top = [], bot = [], N = 48;
    for(var i = 0; i <= N; i++){ var x = PP.xa + (PP.xd - PP.xa) * i / N, q = g.at(x); top.push(x.toFixed(1) + ' ' + (q.c - q.r).toFixed(1)); bot.push(x.toFixed(1) + ' ' + (q.c + q.r).toFixed(1)); }
    var fluid = '<path class="ft-water ' + st.fluid + '" d="M' + top.join('L') + 'L' + bot.slice().reverse().join('L') + 'Z"/>';
    var walls = '<path class="ft-pipe" d="M' + top.join('L') + '"/><path class="ft-pipe" d="M' + bot.join('L') + '"/>' +
      '<path class="ft-glass-hi" d="M' + (PP.xa + 8) + ' ' + (g.c1 - g.r1 + 6).toFixed(1) + 'H' + (PP.xb - 10) + '"/>';
    var inner = fluid + (st.dots || '') + walls;
    // gauges on short risers at 1 and 2
    var x1 = 90, x2 = 290, t1 = g.c1 - g.r1, t2 = g.c2 - g.r2, res = st.res;
    inner += '<rect class="ft-steel" x="' + (x1 - 4) + '" y="' + (t1 - 26) + '" width="8" height="26"/><rect class="ft-steel" x="' + (x2 - 4) + '" y="' + (t2 - 26) + '" width="8" height="26"/>';
    inner += dial(x1, t1 - 52, res ? res.P1 : 0, st.quiz ? 'P₁' : 'P₁ ' + F(res.P1 / 1000, 0) + ' kPa', st.quiz) + dial(x2, t2 - 52, res ? res.P2 : 0, st.quiz ? 'P₂' : 'P₂ ' + F(res.P2 / 1000, 0) + ' kPa', st.quiz);
    if(!st.quiz && res){
      var k = 9;
      var vk = 70 / Math.max(res.v1, res.v2);
      inner += S.arrow(x1 - 40, g.c1, res.v1 * vk, 0, { cls: 'vel', label: 'v₁', head: 9, width: 3.5 });
      inner += S.arrow(x2 - 40, g.c2, res.v2 * vk, 0, { cls: 'vel', label: 'v₂', head: 9, width: 3.5 });
    }
    // labels and the height
    inner += '<text x="' + x1 + '" y="' + (g.c1 + g.r1 + 22).toFixed(1) + '" text-anchor="middle" class="ft-mut">' + esc(st.quiz ? '1: d₁ = ' + F(st.d1, 1) + ' cm' : 'point 1') + '</text><text x="' + x2 + '" y="' + (g.c2 + g.r2 + 22).toFixed(1) + '" text-anchor="middle" class="ft-mut">' + esc(st.quiz ? '2: d₂ = ' + F(st.d2, 1) + ' cm' : 'point 2') + '</text>';
    if(st.dy > 0){ inner += '<line class="ft-wl" x1="' + (PP.xd - 4) + '" x2="' + (PP.xd + 14) + '" y1="' + g.c1 + '" y2="' + g.c1 + '" opacity=".5"/><line class="ft-wl" x1="' + (PP.xd - 4) + '" x2="' + (PP.xd + 14) + '" y1="' + g.c2.toFixed(1) + '" y2="' + g.c2.toFixed(1) + '" opacity=".5"/><path class="ft-dim" d="M' + (PP.xd + 10) + ' ' + g.c1 + 'V' + g.c2.toFixed(1) + '"/><text x="' + (PP.xd + 16) + '" y="' + ((g.c1 + g.c2) / 2 + 4).toFixed(1) + '" class="ft-mut">' + F(st.dy, 1) + ' m</text>'; }
    var out = S.svg(400, 300, st.label || 'A full pipe that narrows and rises, with pressure gauges at two points.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"');
    return phoneNow() && st.dy > 0 ? out.replace('viewBox="0 0 400 300"', 'viewBox="0 0 416 300"') : out;   // phone: room for the rise's bigger label
  }

  /* Hole in a tank. st: { fluid, H (m), yh (m), quiz?, t (jet phase) } */
  var HS = { x0: 40, x1: 120, ground: 300, ppm: 120 };
  function holeSvg(st){
    var p = 'ft' + (++gid), ys = HS.ground - st.H * HS.ppm, yhP = HS.ground - st.yh * HS.ppm, rim = HS.ground - 2.25 * HS.ppm, res = FT.hole(st.H, st.yh);
    var t = tankSvg(st.fluid, HS.x0, HS.x1, rim, HS.ground - 4, ys, p), inner = defs(p) + t.back + t.surf;
    inner += '<line class="ft-ground" x1="10" x2="395" y1="' + (HS.ground + 12) + '" y2="' + (HS.ground + 12) + '"/>';
    for(var gx = 16; gx < 395; gx += 14) inner += '<line class="ft-hatch" x1="' + gx + '" x2="' + (gx - 8) + '" y1="' + (HS.ground + 12) + '" y2="' + (HS.ground + 20) + '"/>';
    // the jet: x = v t, y = ½ g t² (to the ground line)
    var pts = [], n = 40, tt = res.t;
    for(var i = 0; i <= n; i++){ var s = tt * i / n; pts.push((HS.x1 + 3 + res.v * s * HS.ppm).toFixed(1) + ' ' + (yhP + 0.5 * G * s * s * HS.ppm).toFixed(1)); }
    if(!st.quiz && res.h > 0.005){
      inner += '<path class="ft-jet ' + st.fluid + '" stroke-width="' + (st.thin ? 4 : 6) + '" d="M' + pts.join('L') + '"/>';
      if(st.drops) inner += st.drops;
      inner += S.arrow(HS.x1 + 6, yhP, Math.min(90, res.v * 14), 0, { cls: 'vel', label: 'v', head: 8 });
      var R = HS.x1 + 3 + res.range * HS.ppm;
      inner += '<path class="ft-dim" d="M' + (HS.x1 + 3) + ' ' + (HS.ground + 30) + 'H' + R.toFixed(1) + 'm0 -5v10M' + (HS.x1 + 3) + ' ' + (HS.ground + 25) + 'v10"/><text x="' + ((HS.x1 + R) / 2).toFixed(1) + '" y="' + (HS.ground + 45) + '" text-anchor="middle" class="ft-mut">' + F(res.range, 2) + ' m</text>';
    }
    inner += '<circle cx="' + HS.x1 + '" cy="' + yhP.toFixed(1) + '" r="3.5" fill="var(--ink)"/>';
    // depth h from the surface to the hole, and the hole's height
    inner += '<path class="ft-dim" d="M' + (HS.x0 - 14) + ' ' + ys.toFixed(1) + 'V' + yhP.toFixed(1) + 'm-5 0h10m-10 ' + (ys - yhP).toFixed(1) + 'h10"/><text x="' + (HS.x0 - 20) + '" y="' + ((ys + yhP) / 2 + 4).toFixed(1) + '" text-anchor="end" class="ft-mut">h</text>';
    inner += '<path class="ft-dim" d="M' + (HS.x1 + 16) + ' ' + (yhP + 6).toFixed(1) + 'V' + (HS.ground) + '" stroke-dasharray="3 3"/><text x="' + (HS.x1 + 22) + '" y="' + ((yhP + HS.ground) / 2 + 4).toFixed(1) + '" class="ft-mut">' + F(st.yh, 2) + ' m</text>';
    return S.svg(400, 350, st.label || 'A tank of water with a small hole near the bottom and the jet it makes.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"');
  }

  /* ------------------------------------------------------------ mount */
  T.mount('fluids-tank', function(app, data){
    document.body.classList.add('ft2-root');
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    T.modes(app, { slug: 'fluids-tank', labels: ['Explore', 'Test yourself'],
      explore: function(host){ ex = explore(host, data, kit); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
  });

  /* ============================================================ explore (tools v2)
     docs/tools-v2-phys-fluids-tank-brief.md. On the shared kit through ApPhysTools.studioKit2. The one idea: an
     object floats once it has pushed aside its own weight of fluid (F_b = ρ_fluid V_under g = F_g). Three tabs:
       1 Buoyancy. A glass tank on a lab bench, a spring scale on a stand over it holding the object on a string. Main
         control: the hook (lower it into the water). The water rises by the volume pushed aside, F_b grows, the scale
         reads F_g − F_b; a light object's string goes slack where F_b = F_g. "Let go" frees it: it falls, bobs and
         settles (ApPhysMath.fluidsTank.sim); then the knob is your hand on it (hold it under: your hand pushes).
         Quiet: the object and the liquid.
       2 Pressure. A tall tank kept full by a tap. Main control: the pressure probe's tip (gauge = ρgh on a dial).
         Quiet: a hole in the side wall; its jet leaves at √(2gh) and lands on the floor.
       3 Flow. A full pipe that narrows. Main control: the narrow part's wall (its diameter). Dye streaks move at
         the local speed (A₁v₁ = A₂v₂), gauges read the pressure (Bernoulli). Quiet: the speed in the wide part.
     Every number, word and arrow is computed from what is drawn; force numbers are rounded to 0.01 N first and
     every sum is made of the rounded numbers, so what is printed always adds up. g = 9.8 m/s², ideal fluids. */
  var PURPOSE = { buoy: 'Lower it into the liquid: when does it float?', press: 'Move the probe down: how does pressure grow?', flow: 'Squeeze the pipe: what happens to the water?' };
  var CUE = { buoy: 'Drag down', press: 'Drag down', flow: 'Drag to squeeze it' };
  var LIQ = { water: 'water', salt: 'salt water', oil: 'oil' };   // the liquid's name on the picture (review 2026-12-22)
  var OBJ_ORDER = ['wood', 'ice', 'aluminum', 'ball'], OBJ_SHORT = { wood: 'Wood block', ice: 'Ice cube', aluminum: 'Aluminum block', ball: 'Hollow ball' };
  var FL_ORDER = ['water', 'oil', 'salt'];
  var TANK = { w: 0.40, d: 0.25, h: 0.32, H0: 0.22, s: 0.04 };   // buoyancy tank (m): inside width, front to back, wall height, water at the start; string length
  var PT = { H: 1.60, w: 0.60 };                                    // pressure tank: water depth, width (m)
  var PIPE = { d1: 6.0, P1: 200 };                                  // flow: wide diameter (cm), its pressure (kPa, absolute)
  var SLOW = 0.01;                                                  // the dye is drawn 100 times slower than the water
  var NS2 = 'http://www.w3.org/2000/svg', GR = M.C.g;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function n1(x){ return Math.round(x * 10) / 10; }
  function r2(x){ return Math.round(x * 100 + (x >= 0 ? 1e-9 : -1e-9)) / 100; }
  function r1(x){ return Math.round(x * 10 + 1e-9) / 10; }
  function N2(x){ return M.minus(M.fixed(Math.abs(x) < 0.005 ? 0 : x, 2)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function sub2(a, b){ return a + '<tspan class="ft2-sub" dy="3">' + b + '</tspan><tspan dy="-3"></tspan>'; }

  function explore(host, data, kit){
    var K = window.LevlKit2, LS = null;
    var stage = document.createElement('div'); stage.className = 'ft2';
    var tabs = kit ? K.tabs({ label: 'Which idea', big: true, value: 'buoy', items: [{ value: 'buoy', label: 'Buoyancy' }, { value: 'press', label: 'Pressure' }, { value: 'flow', label: 'Flow' }],
      onChange: function(v){ setTab(v, true); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = kit ? K.head({ purpose: PURPOSE.buoy, how: { label: 'Show me how', onClick: function(){ startTour(true); } } }) : null;
    if(head) stage.appendChild(head.el);
    var box = document.createElement('div'); box.className = 'ft2-scene'; box.id = 'ft2-scene';
    box.innerHTML = '<svg class="ft2-svg" xmlns="' + NS2 + '" role="img" aria-labelledby="ft2-t"><title id="ft2-t">A tank of water on a lab bench with a spring scale over it.</title><defs></defs><g class="ft2-bg"></g><g class="ft2-world"></g><g class="ft2-frc"></g><g class="ft2-labs"></g></svg>';
    stage.appendChild(box);
    if(tabs) tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', box.id); });
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.ft2-bg'), gW = svg.querySelector('.ft2-world'), gF = svg.querySelector('.ft2-frc'), gL = svg.querySelector('.ft2-labs'), title = svg.querySelector('title');
    var layer = kit ? K.layer(box) : { el: document.createElement('div'), scale: function(){ return 1; } };
    if(!kit) box.appendChild(layer.el);
    // the quiet choices on the picture: the object and the liquid
    var picks = document.createElement('div'); picks.className = 'ft2-picks';
    picks.innerHTML = '<label class="ft2-pick" data-k="obj"><span>Object</span><select aria-label="Object">' + OBJ_ORDER.map(function(k){ return '<option value="' + k + '">' + OBJ_SHORT[k] + '</option>'; }).join('') + '</select></label>' +
      '<label class="ft2-pick" data-k="fl"><span>Liquid</span><select aria-label="Liquid">' + FL_ORDER.map(function(k){ return '<option value="' + k + '">' + FT.FLUIDS[k].name + '</option>'; }).join('') + '</select></label>';
    layer.el.appendChild(picks);
    var selObj = picks.querySelector('[data-k="obj"] select'), selFl = picks.querySelector('[data-k="fl"] select');
    var lines = document.createElement('div'); lines.className = 'ft2-lines';
    var cause = kit ? K.cause({ label: 'Why' }) : { el: document.createElement('p'), set: function(){}, take: function(){}, text: function(){ return ''; } };
    var goB = document.createElement('button'); goB.type = 'button'; goB.className = 'tk2-btn ft2-go'; goB.textContent = 'Let go';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn is-sm ft2-again'; again.textContent = 'Start over';
    lines.appendChild(cause.el); lines.appendChild(goB); lines.appendChild(again);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 120); }

    var DEF = { buoy: { obj: 'wood', fl: 'water', hook: 0.40, hung: true }, press: { fl: 'water', d: 0.60, yh: 0.40 }, flow: { d2: 3.0, v1: 1.0 } };
    var st = { tab: 'buoy', mode: 'explore', buoy: Object.assign({}, DEF.buoy), press: Object.assign({}, DEF.press), flow: Object.assign({}, DEF.flow) };
    var G = null, W = 0, H = 0, built = '', raf = 0, H_ = {}, cue = null, tour = null;
    var sim = null, hand = null, streaks = null, tPrev = 0, settledSaid = '';
    function red(){ return kit ? K.reduced() : T.reduced(); }
    function phone(){ return W < 520 || (window.innerWidth || 1000) < 600; }

    /* ---------------------------------------------------------------- the physics of what is drawn */
    function obj(){ return FT.OBJECTS[st.buoy.obj]; }
    function rhoF(){ return FT.FLUIDS[st.tab === 'press' ? st.press.fl : st.buoy.fl].rho; }
    var AREA = TANK.w * TANK.d;
    /* The water's surface (m above the tank floor) when the object's bottom is y below it: H0 plus the volume pushed
       aside spread over the tank. */
    function surf(y){ return TANK.H0 + FT.submerged(obj(), y) / AREA; }
    /* depth of the bottom below the risen surface for a bottom zb above the floor (a few fixed point steps) */
    function depthAt(zb){ var y = TANK.H0 - zb; for(var i = 0; i < 12; i++) y = surf(y) - zb; return y; }
    function floatState(){ var s = FT.settle(obj(), rhoF()); if(s.state !== 'floats') return null; return { y: s.y, zb: surf(s.y) - s.y }; }
    /* The drawn state of the Buoyancy tab: { zb, y, Hs, Fg, Fb, T (scale), N, hand, frac, slack, moving } */
    function buoyState(){
      var o = obj(), h = FT.height(o), b = st.buoy, Fg = FT.mass(o) * GR, rho = rhoF(), out = { h: h };
      if(b.hung){
        var zb = b.hook - TANK.s - h, y = depthAt(zb), Fb = rho * FT.submerged(o, y) * GR, fs = floatState();
        if(Fb > Fg + 1e-9 && fs){ out.slack = true; zb = fs.zb; y = fs.y; Fb = Fg; }
        out.zb = zb; out.y = y;
        out.Fb = Fb;
      } else if(hand){
        out.zb = hand.zb; out.y = depthAt(hand.zb); out.Fb = rho * FT.submerged(o, out.y) * GR; out.held = true;
      } else {
        var s = sim ? sim.state : null, yy = s ? s.y : (b.y == null ? 0 : b.y);
        out.y = yy; out.zb = surf(yy) - yy; out.Fb = rho * FT.submerged(o, yy) * GR; out.moving = !!(sim && !s.still);
      }
      out.Hs = surf(out.y); out.frac = FT.submerged(o, out.y) / FT.volume(o);
      // rounded first: every printed sum is made of the printed numbers
      out.Fg2 = r2(Fg); out.Fb2 = out.slack ? out.Fg2 : r2(out.Fb);
      out.T2 = b.hung ? (out.slack ? 0 : r2(out.Fg2 - out.Fb2)) : 0;
      out.onFloor = !b.hung && !out.held && out.zb <= 1e-4;
      out.N2 = out.onFloor ? r2(Math.max(0, out.Fg2 - out.Fb2)) : 0;
      out.H2 = out.held ? r2(out.Fg2 - out.Fb2) : 0;   // + your hand holds it up, − it pushes it down
      out.pct = Math.round(out.frac * 100);
      return out;
    }
    function pressState(){
      var p = st.press, rho = rhoF(), gauge = r1(rho * GR * p.d / 1000), hole = FT.hole(PT.H, p.yh);
      return { d: p.d, rho: rho, gauge: gauge, abs: r1(100 + gauge), h: hole.h, v: r2(hole.v), range: r2(hole.range), t: hole.t, vex: hole.v };
    }
    function flowState(){
      var f = st.flow, res = FT.pipe({ rho: 1000, v1: f.v1, d1: PIPE.d1 / 100, d2: f.d2 / 100, y1: 0, y2: 0, P1: PIPE.P1 * 1000 });
      return { d2: f.d2, v1: f.v1, v2: res.v2, P2: r1(res.P2 / 1000), share: Math.round(f.d2 * f.d2 / (PIPE.d1 * PIPE.d1) * 100) };
    }

    /* ---------------------------------------------------------------- geometry */
    function geo(){
      var g = { W: W, H: H, ph: phone() };
      g.top = g.ph ? 84 : 54;                 // the band of the choices at the top
      g.gy = H - (g.ph ? 30 : 40);            // the bench's top
      if(st.tab === 'buoy'){
        var need = 0.62, ppm = Math.min((g.gy - g.top - 6) / need, (W - (g.ph ? 24 : 120)) / 0.66, 1100);
        g.ppm = ppm; g.cx = W / 2 - (g.ph ? 0.02 : 0.06) * ppm;   // the tank's middle
        g.floor = g.gy - 0.02 * ppm;          // inside floor of the tank (a glass base under it)
        g.rodX = g.cx + (TANK.w / 2 + 0.10) * ppm;
      } else if(st.tab === 'press'){
        g.dr = g.ph ? 24 : 34; var ppm2 = Math.min((g.gy - g.top - 18 - 2 * g.dr) / (PT.H + 0.12), (W - 30) / (PT.w + 2.0), 420);
        g.ppm = ppm2; g.tx = Math.max(16, (W - (PT.w + 1.75) * ppm2) / 2); g.floor = g.gy;
      } else {
        g.cy = g.top + (g.gy - g.top) * 0.56; g.r1 = Math.min((g.gy - g.top) * 0.2, 86); g.ppcm = g.r1 * 2 / PIPE.d1;   // px per cm of diameter
        g.xa = W * 0.34; g.xb = W * 0.52;
      }
      return g;
    }
    function Zb(z){ return G.floor - z * G.ppm; }   // buoyancy: height above the tank floor to the picture

    /* ---------------------------------------------------------------- the drawn scene */
    function defs(){
      return '<linearGradient id="ft2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ft2-w1"/><stop offset="1" class="ft2-w2"/></linearGradient>' +
        '<linearGradient id="ft2-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ft2-k1"/><stop offset="1" class="ft2-k2"/></linearGradient>' +
        '<linearGradient id="ft2-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ft2-g1"/><stop offset=".12" class="ft2-g2"/><stop offset=".88" class="ft2-g2"/><stop offset="1" class="ft2-g1"/></linearGradient>' +
        '<linearGradient id="ft2-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ft2-l1"/><stop offset="1" class="ft2-l2"/></linearGradient>' +
        '<linearGradient id="ft2-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ft2-s1"/><stop offset=".5" class="ft2-s2"/><stop offset="1" class="ft2-s1"/></linearGradient>' +
        '<linearGradient id="ft2-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7C08A"/><stop offset="1" stop-color="#B9844A"/></linearGradient>' +
        '<linearGradient id="ft2-al" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EEF1F3"/><stop offset=".5" stop-color="#B3BCC3"/><stop offset="1" stop-color="#7F8A93"/></linearGradient>' +
        '<linearGradient id="ft2-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6FCFF" stop-opacity=".96"/><stop offset="1" stop-color="#B8DDF0" stop-opacity=".9"/></linearGradient>' +
        '<radialGradient id="ft2-ball" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFB38A"/><stop offset=".6" stop-color="#E5622A"/><stop offset="1" stop-color="#A63E14"/></radialGradient>' +
        '<pattern id="ft2-tile" width="46" height="30" patternUnits="userSpaceOnUse"><rect width="46" height="30" class="ft2-t0"/><path d="M0 .5H46M.5 0V30" class="ft2-t1"/></pattern>';
    }
    function build(){
      var g = G, w = W, h = H;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.querySelector('defs').innerHTML = defs();
      var bg = '<rect width="' + w + '" height="' + g.gy + '" fill="url(#ft2-wall)"/>' + window.LevlFx.art.lab(w, g.gy, { win: 0.06, shelf: 0.8 });
      if(st.tab !== 'flow') bg += '<rect width="' + w + '" height="' + g.gy + '" fill="url(#ft2-tile)" opacity=".5"/>';
      bg += '<rect y="' + n1(g.gy) + '" width="' + w + '" height="' + n1(h - g.gy) + '" fill="url(#ft2-bench)"/><line class="ft2-edge" x1="0" x2="' + w + '" y1="' + n1(g.gy + 0.5) + '" y2="' + n1(g.gy + 0.5) + '"/>';
      gBg.innerHTML = bg; gW.innerHTML = ''; gF.innerHTML = ''; gL.innerHTML = '';
      streaks = null;
    }
    function arrow(x, y, dx, dy, cls, wd){
      var L = Math.hypot(dx, dy); if(L < 2) return '';
      var ux = dx / L, uy = dy / L, hd = Math.min(10, L * 0.45), bx = x + dx - ux * hd, by = y + dy - uy * hd;
      return '<g class="ft2-ar ' + cls + '" data-len="' + n1(L) + '"><line x1="' + n1(x) + '" y1="' + n1(y) + '" x2="' + n1(bx) + '" y2="' + n1(by) + '" stroke-width="' + (wd || 3.4) + '"/><polygon points="' + n1(x + dx) + ',' + n1(y + dy) + ' ' + n1(bx - uy * hd * 0.6) + ',' + n1(by + ux * hd * 0.6) + ' ' + n1(bx + uy * hd * 0.6) + ',' + n1(by - ux * hd * 0.6) + '"/></g>';
    }
    /* labels in priority order; one that would touch an earlier one moves down, then up, then is dropped */
    var meas = null, mcache = {};
    function measure(s2, cls){
      var key = (cls || '') + '|' + s2; if(mcache[key]) return mcache[key];
      if(!meas || !meas.isConnected){ meas = document.createElementNS(NS2, 'text'); svg.appendChild(meas); meas.setAttribute('x', -999); meas.setAttribute('y', -999); }
      meas.setAttribute('class', 'ft2-l' + (cls ? ' ' + cls : '')); meas.innerHTML = s2;
      var w2 = 0; try{ w2 = meas.getBBox().width; }catch(e){} if(!w2) w2 = s2.replace(/<[^>]+>/g, '').length * 7.4;
      mcache[key] = w2; return w2;
    }
    function labelsFit(list){
      var placed = [], out = '';
      list.forEach(function(q){
        if(!q) return;
        var wd = measure(q.s, q.cls) + 4, ht = /tspan/.test(q.s) ? 21 : 18;
        var x = q.anchor === 'end' ? q.x - wd : q.anchor === 'middle' ? q.x - wd / 2 : q.x;
        x = Math.max(4, Math.min(G.W - wd - 4, x));
        var tries = q.fixed ? [0] : [0, 17, -17, 34, -34], ok = null;
        for(var i = 0; i < tries.length && !ok; i++){ var b = { x: x, y: q.y - 13 + tries[i], w: wd, h: ht }; if(b.y < 2 || b.y + ht > G.H - 2) continue;
          var hit = function(p){ return b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 4 && p.y < b.y + b.h + 4; };
          if(!placed.some(hit) && !(q.avoid || []).some(hit)) ok = b; }
        if(!ok) return;
        placed.push(ok);
        out += '<text class="ft2-l' + (q.cls ? ' ' + q.cls : '') + '" data-lab="1" x="' + n1(ok.x + 2) + '" y="' + n1(ok.y + 13) + '">' + q.s + '</text>';
      });
      return out;
    }
    function knobBoxes(){
      var b = svg.getBoundingClientRect(), k = b.width / G.W, out = [];
      layer.el.querySelectorAll('.tk2-handle:not([hidden]) .tk2-knob, .tk2-handle:not([hidden]) .tk2-tag, .ft2-picks, .tk2-cue').forEach(function(e){ var r = e.getBoundingClientRect(); if(r.width) out.push({ x: (r.left - b.left) / k - 4, y: (r.top - b.top) / k - 4, w: r.width / k + 8, h: r.height / k + 8 }); });
      return out;
    }

    /* ---------------------------------------------------------------- paint */
    var drawn = {};
    function paint(){
      if(!G) return;
      placeControls();
      if(st.tab === 'buoy') paintBuoy(); else if(st.tab === 'press') paintPress(); else paintFlow();
      paintCause();
    }
    function objArt(o, cx, by, ppm){
      var h = FT.height(o) * ppm;
      if(o.shape === 'ball'){ var r = h / 2; return '<circle class="ft2-obj" cx="' + n1(cx) + '" cy="' + n1(by - r) + '" r="' + n1(r) + '" fill="url(#ft2-ball)" stroke="#7A2E0E" stroke-width="2"/><ellipse cx="' + n1(cx - r * 0.35) + '" cy="' + n1(by - r * 1.35) + '" rx="' + n1(r * 0.28) + '" ry="' + n1(r * 0.16) + '" fill="#fff" opacity=".45"/><path d="M' + n1(cx - r) + ' ' + n1(by - r) + 'q' + n1(r) + ' ' + n1(r * 0.34) + ' ' + n1(2 * r) + ' 0" fill="none" stroke="#7A2E0E" stroke-width="1.2" opacity=".6"/>'; }
      var x = cx - h / 2, y = by - h, f = o.key === 'wood' ? 'url(#ft2-wood)' : o.key === 'ice' ? 'url(#ft2-ice)' : 'url(#ft2-al)', s = o.key === 'wood' ? '#7A4E1C' : o.key === 'ice' ? '#6FA9C7' : '#59636B';
      var extra = '';
      if(o.key === 'wood') for(var i = 1; i < 4; i++) extra += '<path d="M' + n1(x + 3) + ' ' + n1(y + h * i / 4) + 'q' + n1(h * 0.4) + ' ' + n1((i % 2 ? 1 : -1) * 3) + ' ' + n1(h - 6) + ' 0" fill="none" stroke="#9A6A34" stroke-width="1" opacity=".55"/>';
      if(o.key === 'ice') extra = '<path d="M' + n1(x + h * 0.2) + ' ' + n1(y + h * 0.25) + 'l' + n1(h * 0.25) + ' ' + n1(h * 0.18) + '" stroke="#fff" stroke-width="2" opacity=".8"/>';
      if(o.key === 'aluminum') extra = '<rect x="' + n1(x + 3) + '" y="' + n1(y + 3) + '" width="' + n1(h - 6) + '" height="3" fill="#fff" opacity=".5"/>';
      return '<rect class="ft2-obj" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(h) + '" height="' + n1(h) + '" rx="' + n1(o.key === 'ice' ? 4 : 2) + '" fill="' + f + '" stroke="' + s + '" stroke-width="2"/>' + extra + '<circle class="ft2-eye" cx="' + n1(cx) + '" cy="' + n1(y + 3) + '" r="2.4"/>';
    }
    function tank(x0, x1, yRim, yFloor, ySurf, fl, yStart){
      var out = '<rect class="ft2-gback" x="' + n1(x0) + '" y="' + n1(yRim) + '" width="' + n1(x1 - x0) + '" height="' + n1(yFloor - yRim) + '"/>';
      out += '<rect class="ft2-liq is-' + fl + '" x="' + n1(x0) + '" y="' + n1(ySurf) + '" width="' + n1(x1 - x0) + '" height="' + n1(yFloor - ySurf) + '"/>';
      out += '<rect x="' + n1(x0) + '" y="' + n1(ySurf) + '" width="' + n1(x1 - x0) + '" height="' + n1(yFloor - ySurf) + '" fill="url(#ft2-liq)"/>';
      if(yStart != null && yStart - ySurf > 0.8) out += '<rect class="ft2-rise" x="' + n1(x0) + '" y="' + n1(ySurf) + '" width="' + n1(x1 - x0) + '" height="' + n1(yStart - ySurf) + '"/>';
      return out;
    }
    function tankFront(x0, x1, yRim, yFloor, ySurf, fl){
      return '<path class="ft2-surf is-' + fl + '" d="M' + n1(x0) + ' ' + n1(ySurf) + 'H' + n1(x1) + '"/><path class="ft2-men" d="M' + n1(x0 + 1) + ' ' + n1(ySurf - 3) + 'q3 3 7 3M' + n1(x1 - 1) + ' ' + n1(ySurf - 3) + 'q-3 3 -7 3"/>' +
        '<rect class="ft2-glass" x="' + n1(x0 - 4) + '" y="' + n1(yRim) + '" width="' + n1(x1 - x0 + 8) + '" height="' + n1(yFloor - yRim + 4) + '" rx="4" fill="url(#ft2-glass)"/>' +
        '<path class="ft2-ghi" d="M' + n1(x0 + 6) + ' ' + n1(yRim + 10) + 'V' + n1(yFloor - 14) + '"/>';
    }

    function paintBuoy(){
      var g = G, o = obj(), s = buoyState(), ppm = g.ppm, b = st.buoy, fl = b.fl;
      var x0 = g.cx - TANK.w / 2 * ppm, x1 = g.cx + TANK.w / 2 * ppm, yRim = Zb(TANK.h), ySurf = Zb(s.Hs), yStart = Zb(TANK.H0);
      var by = Zb(s.zb), h = s.h * ppm, cy = by - h / 2, out = '';
      // the stand: base, rod, the clamp at the hook's height, the arm out over the tank
      var hookY = Zb(b.hung ? b.hook : hookRange()[1]), armY = hookY - 0.17 * ppm, rx = g.rodX;
      out += '<rect class="ft2-base" x="' + n1(rx - 0.07 * ppm) + '" y="' + n1(g.gy - 9) + '" width="' + n1(0.16 * ppm) + '" height="9" rx="3"/>';
      out += '<rect x="' + n1(rx - 4) + '" y="' + n1(g.top + 4) + '" width="8" height="' + n1(g.gy - g.top - 8) + '" fill="url(#ft2-steel)" rx="3"/>';
      out += '<rect class="ft2-clamp" x="' + n1(rx - 9) + '" y="' + n1(armY - 9) + '" width="18" height="18" rx="3"/><rect x="' + n1(g.cx) + '" y="' + n1(armY - 3) + '" width="' + n1(rx - g.cx) + '" height="6" fill="url(#ft2-steel)" rx="2"/>';
      // the spring scale: a body, its slot with a 0 to 10 N scale, the pointer at the reading, its hook
      var sbTop = armY + 4, sbH = Math.max(40, hookY - 16 - sbTop), sw = Math.max(18, 0.05 * ppm), reading = b.hung ? s.T2 : 0;
      out += '<line class="ft2-thread" x1="' + n1(g.cx) + '" y1="' + n1(armY) + '" x2="' + n1(g.cx) + '" y2="' + n1(sbTop) + '"/>';
      out += '<rect class="ft2-scale" x="' + n1(g.cx - sw / 2) + '" y="' + n1(sbTop) + '" width="' + n1(sw) + '" height="' + n1(sbH) + '" rx="' + n1(sw / 2.4) + '"/>';
      var s0 = sbTop + 8, s1 = sbTop + sbH - 8, max = 10;
      for(var i = 0; i <= max; i++){ var ty = s0 + (s1 - s0) * i / max; out += '<line class="ft2-tick" x1="' + n1(g.cx - sw / 2 + 3) + '" x2="' + n1(g.cx - sw / 2 + (i % 5 ? 7 : 10)) + '" y1="' + n1(ty) + '" y2="' + n1(ty) + '"/>'; }
      var py = s0 + (s1 - s0) * clamp(reading / max, 0, 1);
      out += '<path class="ft2-pointer" d="M' + n1(g.cx - sw / 2 + 2) + ' ' + n1(py) + 'h' + n1(sw - 4) + '"/>';
      out += '<path class="ft2-hook" d="M' + n1(g.cx) + ' ' + n1(sbTop + sbH) + 'V' + n1(hookY - 4) + 'a4 4 0 1 0 4 4"/>';
      // the tank and the water (the band between the start level and the surface is the water pushed aside)
      out += '<rect class="ft2-tbase" x="' + n1(x0 - 10) + '" y="' + n1(g.floor) + '" width="' + n1(x1 - x0 + 20) + '" height="' + n1(g.gy - g.floor) + '" rx="2"/>';
      out += tank(x0, x1, yRim, g.floor, ySurf, fl, yStart);
      // the string, taut or slack, and the object
      if(b.hung){
        var top = by - h;
        if(s.slack){ var sag = Math.min(18, Math.max(4, (hookY + 4 - top) * -1 + TANK.s * ppm * 0.6)); out += '<path class="ft2-string" d="M' + n1(g.cx) + ' ' + n1(hookY + 4) + 'Q' + n1(g.cx + sag) + ' ' + n1((hookY + top) / 2 + 2) + ' ' + n1(g.cx) + ' ' + n1(top + 2) + '"/>'; }
        else out += '<line class="ft2-string" x1="' + n1(g.cx) + '" y1="' + n1(hookY + 4) + '" x2="' + n1(g.cx) + '" y2="' + n1(top + 2) + '"/>';
      }
      out += objArt(o, g.cx, by, ppm);
      if(s.held){ out += '<g class="ft2-hand" transform="translate(' + n1(g.cx + h / 2 - 2) + ' ' + n1(cy - 10) + ')"><path d="M0 4h14a5 5 0 0 1 0 10H0z"/><path d="M14 4v-4h7a3 3 0 0 1 0 6"/></g>'; }
      out += tankFront(x0, x1, yRim, g.floor, ySurf, fl);
      // the start level: a small tick on the glass
      out += '<line class="ft2-tick0" x1="' + n1(x1 + 2) + '" x2="' + n1(x1 + 12) + '" y1="' + n1(yStart) + '" y2="' + n1(yStart) + '"/>';
      gW.innerHTML = out;
      // the forces, one scale for this object in this liquid
      var fmax = Math.max(FT.mass(o) * GR, rhoF() * FT.volume(o) * GR), fs = Math.min(Math.min(0.26 * ppm, (g.gy - g.top) * 0.36) / Math.max(fmax, 0.1), (H - 6 - (g.floor - s.h * ppm / 2)) / Math.max(FT.mass(o) * GR, 0.1));
      var fr = arrow(g.cx, cy, 0, s.Fg2 * fs, 'is-fg') + arrow(g.cx - 10, cy, 0, -s.Fb2 * fs, 'is-fb');
      if(b.hung && s.T2 > 0) fr += arrow(g.cx + 10, cy, 0, -s.T2 * fs, 'is-sc');
      if(s.N2 > 0) fr += arrow(g.cx + 10, cy, 0, -s.N2 * fs, 'is-n');
      if(s.held && Math.abs(s.H2) > 0) fr += arrow(g.cx + 10, cy, 0, -s.H2 * fs, 'is-hand');
      gF.innerHTML = fr;
      drawn = { s: s, fs: fs, ySurf: ySurf, Hs: s.Hs, by: by, cy: cy, hookY: hookY };
      var av = knobBoxes(), rise = (s.Hs - TANK.H0) * 100;
      av.push({ x: g.cx - h / 2 - 2, y: by - h - 2, w: h + 4, h: h + 4 });
      var lx = g.cx - h / 2 - 12;
      gL.innerHTML = labelsFit([
        { s: sub2('F', 'g') + ' ' + N2(s.Fg2) + ' N', x: lx, y: cy + s.Fg2 * fs * 0.6 + 6, anchor: 'end', cls: 'is-fg', avoid: av },
        s.Fb2 > 0.004 ? { s: sub2('F', 'b') + ' ' + N2(s.Fb2) + ' N', x: lx, y: cy - s.Fb2 * fs * 0.6, anchor: 'end', cls: 'is-fb', avoid: av } : null,
        b.hung && s.T2 > 0 ? { s: 'scale', x: g.cx + h / 2 + 10, y: cy - s.T2 * fs * 0.6, cls: 'is-sc', avoid: av } : null,
        s.N2 > 0 ? { s: 'floor ' + N2(s.N2) + ' N', x: g.cx + h / 2 + 10, y: cy - s.N2 * fs * 0.6, cls: 'is-n', avoid: av } : null,
        s.held && Math.abs(s.H2) > 0.004 ? { s: 'hand ' + N2(Math.abs(s.H2)) + ' N ' + (s.H2 > 0 ? 'up' : 'down'), x: g.cx + h / 2 + 10, y: cy + (s.H2 > 0 ? -1 : 1) * Math.abs(s.H2) * fs * 0.6, cls: 'is-hand', avoid: av } : null,
        b.hung ? { s: N2(reading) + ' N', x: g.cx + sw / 2 + 8, y: (sbTop + Math.min(sbTop + sbH, hookY)) / 2 + 4, cls: 'is-sc is-big', avoid: av } : null,
        rise >= 0.05 ? { s: LIQ[fl] + ' rose ' + M.fixed(rise, 1) + ' cm', x: x1 + 16, y: Math.min(ySurf, yStart) - 6, cls: 'is-rise', avoid: av } : { s: LIQ[fl] + ' level', x: x1 + 16, y: yStart + 4, cls: 'is-rise', avoid: av }
      ]);
      title.textContent = OBJ_SHORT[o.key] + ' in ' + FT.FLUIDS[fl].name.toLowerCase() + ': ' + s.pct + ' percent under the surface. Weight ' + N2(s.Fg2) + ' newtons, buoyant force ' + N2(s.Fb2) + ' newtons' + (b.hung ? (s.slack ? '; the string is slack.' : '; the spring scale reads ' + N2(s.T2) + ' newtons.') : '.');
    }

    function paintPress(){
      var g = G, p = pressState(), ppm = g.ppm, fl = st.press.fl, out = '';
      var x0 = g.tx, x1 = g.tx + PT.w * ppm, yF = g.floor - 6, ySurf = yF - PT.H * ppm, yRim = ySurf - 0.10 * ppm;
      // tap above, keeping the tank full
      var tapX = x0 + PT.w * ppm * 0.16;
      out += '<path class="ft2-pipe" d="M' + n1(tapX - 14) + ' ' + n1(g.top - 20) + 'V' + n1(yRim - 26) + 'H' + n1(tapX + 6) + '"/><rect class="ft2-tap" x="' + n1(tapX - 8) + '" y="' + n1(yRim - 34) + '" width="16" height="14" rx="3"/>';
      out += '<path class="ft2-pour is-' + fl + '" d="M' + n1(tapX) + ' ' + n1(yRim - 20) + 'V' + n1(ySurf) + '"/>';
      out += '<rect class="ft2-tbase" x="' + n1(x0 - 8) + '" y="' + n1(yF) + '" width="' + n1(x1 - x0 + 16) + '" height="6" rx="2"/>';
      out += tank(x0, x1, yRim, yF, ySurf, fl, null);
      // depth ruler on the left wall, every 0.2 m
      // depth ruler on the left wall: a tick every 0.1 m, a long one with its number every 0.5 m (review 2026-12-22)
      var rule = [];
      for(var di = 0; di <= Math.round(PT.H * 10); di++){ var yy = ySurf + di / 10 * ppm, big = di % 5 === 0; out += '<line class="ft2-rule" x1="' + n1(x0) + '" x2="' + n1(x0 + (big ? 12 : 6)) + '" y1="' + n1(yy) + '" y2="' + n1(yy) + '"/>'; if(big && di) rule.push({ s: M.fixed(di / 10, 1) + ' m', x: x0 - 11, y: yy + 4, anchor: 'end', cls: 'is-rule', fixed: true }); }
      // the probe on a rod, its dial above the tank
      var px = x0 + PT.w * ppm * 0.58, py = ySurf + p.d * ppm, dr = g.dr, dcx = px, dcy = yRim - dr - 8;
      out += '<line class="ft2-rod" x1="' + n1(px) + '" x2="' + n1(px) + '" y1="' + n1(dcy + dr) + '" y2="' + n1(py - 6) + '"/><circle class="ft2-probe" cx="' + n1(px) + '" cy="' + n1(py) + '" r="6"/>';
      var gmax = 20, ang = -210 + 240 * clamp(p.gauge / gmax, 0, 1), ar = ang * Math.PI / 180;
      out += '<circle class="ft2-dial" cx="' + n1(dcx) + '" cy="' + n1(dcy) + '" r="' + n1(dr) + '"/>';
      for(var k = 0; k <= 4; k++){ var a = (-210 + 60 * k) * Math.PI / 180; out += '<line class="ft2-tick" x1="' + n1(dcx + Math.cos(a) * dr * 0.74) + '" y1="' + n1(dcy + Math.sin(a) * dr * 0.74) + '" x2="' + n1(dcx + Math.cos(a) * dr * 0.92) + '" y2="' + n1(dcy + Math.sin(a) * dr * 0.92) + '"/>'; }
      out += '<line class="ft2-needle" x1="' + n1(dcx) + '" y1="' + n1(dcy) + '" x2="' + n1(dcx + Math.cos(ar) * dr * 0.8) + '" y2="' + n1(dcy + Math.sin(ar) * dr * 0.8) + '"/><circle cx="' + n1(dcx) + '" cy="' + n1(dcy) + '" r="3" class="ft2-hub"/>';
      // the hole and its jet (x = v t, y = yh − ½ g t²), the jet's speed arrow at the hole
      var hy = yF - st.press.yh * ppm, pts = [];
      for(var j = 0; j <= 30; j++){ var tt = p.t * j / 30; pts.push(n1(x1 + p.vex * tt * ppm) + ',' + n1(hy + 0.5 * GR * tt * tt * ppm)); }
      out += '<polyline class="ft2-jet is-' + fl + '" points="' + pts.join(' ') + '"/><circle class="ft2-hole" cx="' + n1(x1) + '" cy="' + n1(hy) + '" r="3.5"/>';
      var landX = x1 + p.vex * p.t * ppm;
      out += '<ellipse class="ft2-puddle is-' + fl + '" cx="' + n1(landX) + '" cy="' + n1(g.gy + 3) + '" rx="' + n1(12 + 0.03 * ppm) + '" ry="3.5"/>';
      gW.innerHTML = out;
      var vs = Math.min(0.09 * ppm, 34) / 3;
      gF.innerHTML = arrow(x1 + 4, hy - 9, Math.min(p.vex * vs, 90), 0, 'is-v', 3);
      drawn = { p: p, py: py, ySurf: ySurf, hy: hy, landX: landX, x1: x1 };
      var av = knobBoxes();
      av.push({ x: dcx - dr - 2, y: dcy - dr - 2, w: 2 * dr + 4, h: 2 * dr + 4 }, { x: px - 8, y: py - 8, w: 16, h: 16 });
      gL.innerHTML = labelsFit(rule.concat([
        g.ph ? null : { s: p.d === 0 ? 'at the surface' : M.fixed(p.d, 2) + ' m deep', x: px - 30, y: py + 5, anchor: 'end', cls: 'is-depth', avoid: av },
        { s: 'gauge ' + M.fixed(p.gauge, 1) + ' kPa', x: dcx + dr + 8, y: dcy - 2, cls: 'is-p is-big', avoid: av },
        { s: 'v ' + N2(p.v) + ' m/s', x: x1 + 10, y: hy - 18, cls: 'is-v', avoid: av },
        { s: N2(p.range) + ' m out', x: landX, y: g.gy - 8, anchor: 'middle', cls: 'is-v', avoid: av },
        { s: 'hole ' + M.fixed(p.h, 2) + ' m deep', x: x1 + 10, y: hy + 18, cls: 'is-depth', avoid: av }
      ]));
      title.textContent = 'A tank of ' + FT.FLUIDS[fl].name.toLowerCase() + ' ' + M.fixed(PT.H, 2) + ' meters deep. The probe at ' + M.fixed(p.d, 2) + ' meters reads a gauge pressure of ' + M.fixed(p.gauge, 1) + ' kilopascals. A hole ' + M.fixed(p.h, 2) + ' meters below the surface squirts at ' + N2(p.v) + ' meters per second and lands ' + N2(p.range) + ' meters out.';
    }

    /* the pipe: radius in px at x (wide, a smooth taper, narrow) */
    function rad(x){ var g = G, r2_ = st.flow.d2 / 2 * g.ppcm; if(x <= g.xa) return g.r1; if(x >= g.xb) return r2_; var u = (x - g.xa) / (g.xb - g.xa), e = (1 - Math.cos(Math.PI * u)) / 2; return g.r1 + (r2_ - g.r1) * e; }
    function vAt(x){ var r = rad(x); return st.flow.v1 * (G.r1 * G.r1) / (r * r); }
    function paintFlow(){
      var g = G, f = flowState(), out = '';
      var top = [], bot = [];
      for(var x = -4; x <= W + 4; x += 8){ top.push(n1(x) + ',' + n1(g.cy - rad(x))); bot.push(n1(x) + ',' + n1(g.cy + rad(x))); }
      out += '<polygon class="ft2-water is-water" points="' + top.join(' ') + ' ' + bot.reverse().join(' ') + '"/>';
      out += '<polyline class="ft2-pwall" points="' + top.join(' ') + '"/><polyline class="ft2-pwall" points="' + bot.slice().reverse().join(' ') + '"/>';
      out += '<polyline class="ft2-phi" points="' + top.map(function(p){ var a = p.split(','); return a[0] + ',' + n1(+a[1] + 5); }).join(' ') + '"/>';
      // supports
      [g.xa * 0.45, (g.xb + W) / 2].forEach(function(sx){ out += '<rect class="ft2-base" x="' + n1(sx - 5) + '" y="' + n1(g.cy + rad(sx) + 2) + '" width="10" height="' + n1(g.gy - g.cy - rad(sx) - 2) + '"/>'; });
      // gauges on short stems over each part
      var gx1 = g.xa * 0.55, gx2 = g.xb + (W - g.xb) * 0.64, gr = Math.min(g.ph ? 28 : 44, 0.06 * H + 12);
      [[gx1, PIPE.P1], [gx2, f.P2]].forEach(function(q, i){
        var x2 = q[0], yS = g.cy - rad(x2), yc = yS - 30 - gr, ang = (-210 + 240 * clamp(q[1] / 250, 0, 1)) * Math.PI / 180;
        out += '<rect class="ft2-stem" x="' + n1(x2 - 3) + '" y="' + n1(yc + gr - 2) + '" width="6" height="' + n1(yS - yc - gr + 3) + '"/><circle class="ft2-dial" cx="' + n1(x2) + '" cy="' + n1(yc) + '" r="' + n1(gr) + '"/>' +
          '<line class="ft2-needle" data-g="' + i + '" x1="' + n1(x2) + '" y1="' + n1(yc) + '" x2="' + n1(x2 + Math.cos(ang) * gr * 0.8) + '" y2="' + n1(yc + Math.sin(ang) * gr * 0.8) + '"/><circle cx="' + n1(x2) + '" cy="' + n1(yc) + '" r="2.5" class="ft2-hub"/>';
      });
      out += '<g class="ft2-dye"></g>';
      gW.innerHTML = out;
      streaks = null; paintDye(0);
      var vs = Math.min((W - g.xb - 40) / 19, 22), y1a = g.cy, y2a = g.cy;
      gF.innerHTML = arrow(g.xa * 0.2, y1a, f.v1 * vs, 0, 'is-v', 3.2) + arrow(g.xb + 14, y2a, f.v2 * vs, 0, 'is-v', 3.2);
      drawn = { f: f, vs: vs };
      var av = knobBoxes();
      [gx1, gx2].forEach(function(x2){ var yc = g.cy - rad(x2) - 30 - gr; av.push({ x: x2 - gr - 2, y: yc - gr - 2, w: 2 * gr + 4, h: 2 * gr + 4 }); });
      gL.innerHTML = labelsFit([
        { s: PIPE.P1.toFixed(1) + ' kPa', x: gx1 + gr + 6, y: g.cy - rad(gx1) - 30 - gr + 5, cls: 'is-p is-big', avoid: av },
        { s: M.fixed(f.P2, 1) + ' kPa', x: gx2 + gr + 6 + 80 < W ? gx2 + gr + 6 : gx2 - gr - 6, anchor: gx2 + gr + 6 + 80 < W ? 'start' : 'end', y: g.cy - rad(gx2) - 30 - gr + 5, cls: 'is-p is-big', avoid: av },
        { s: 'v ' + N2(f.v1) + ' m/s', x: g.xa * 0.2, y: g.cy + g.r1 + 22, cls: 'is-v', avoid: av },
        { s: 'v ' + N2(f.v2) + ' m/s', x: g.xb + 14, y: g.cy + rad(g.xb + 14) + 20, cls: 'is-v', avoid: av },
        { s: M.fixed(PIPE.d1, 1) + ' cm wide', x: g.xa * 0.62, y: g.cy + g.r1 + 22, cls: 'is-depth', avoid: av },
        { s: M.fixed(f.d2, 1) + ' cm', x: g.xb + (W - g.xb) * 0.64, y: g.cy + rad(W) + 20, cls: 'is-depth', avoid: av },
        { s: 'dye: 100× slow motion', x: 10, y: g.gy - 10, cls: 'is-mut', avoid: av }
      ]);
      title.textContent = 'A full pipe narrows from ' + M.fixed(PIPE.d1, 1) + ' to ' + M.fixed(f.d2, 1) + ' centimeters. The water speeds up from ' + N2(f.v1) + ' to ' + N2(f.v2) + ' meters per second and its pressure falls from ' + PIPE.P1 + ' to ' + M.fixed(f.P2, 1) + ' kilopascals.';
    }
    /* dye streaks: each moves at the local speed (10 times slower than the water), stretched where it is fast */
    function paintDye(dt){
      var gd = gW.querySelector('.ft2-dye'); if(!gd) return;
      var g = G, n = g.ph ? 18 : 30, k = SLOW * g.ppcm * 100;   // px per m on the pipe's own scale, slowed
      if(!streaks){ streaks = []; gd.innerHTML = ''; for(var i = 0; i < n; i++){ var e = document.createElementNS(NS2, 'line'); e.setAttribute('class', 'ft2-streak'); gd.appendChild(e); streaks.push({ x: (i + 0.5) / n * (W + 60) - 30 + ((i * 37) % 11), r: ((i * 53) % 13) / 13 * 1.5 - 0.75, e: e }); } }
      streaks.forEach(function(q){
        q.x += vAt(q.x) * k * dt;
        if(q.x > W + 40) q.x -= W + 80;
        var len = clamp(vAt(q.x) * k * 0.4, 6, 160), y = g.cy + q.r * rad(q.x) * 0.8;
        q.e.setAttribute('x1', n1(q.x)); q.e.setAttribute('x2', n1(q.x - len)); q.e.setAttribute('y1', n1(y)); q.e.setAttribute('y2', n1(g.cy + q.r * rad(q.x - len) * 0.8));
      });
    }

    /* ---------------------------------------------------------------- the controls on the picture */
    function clearControls(){ layer.el.querySelectorAll('.tk2-handle').forEach(function(e){ e.remove(); }); H_ = {}; }
    function hookRange(){
      var o = obj(), h = FT.height(o), lo = h + TANK.s + 0.005, fs = floatState();
      if(fs) lo = Math.max(lo, fs.zb + h + 0.003);
      // the hook (and the spring scale above it) stays above the liquid even with the object all the way under: a scale
      // under the liquid would feel its own buoyant force (review 2026-12-22). The string is long enough that the object
      // is still all under there.
      lo = Math.max(lo, TANK.H0 + FT.volume(o) / AREA + 0.012);
      return [Math.ceil(lo * 1000) / 1000, Math.round((TANK.H0 + 0.05 + h + TANK.s) * 1000) / 1000];
    }
    function makeControls(){
      if(!kit) return;
      clearControls();
      var g = G;
      if(st.tab === 'buoy'){
        var rg = hookRange(); st.buoy.hook = clamp(st.buoy.hook, rg[0], rg[1]);
        H_.hook = K.handle(layer, { key: 'apphys-ft-hook', chip: false, label: 'Spring scale hook: drag down to lower the object into the liquid, up to lift it out', value: st.buoy.hook, min: rg[0], max: rg[1], step: 0.001,
          at: function(v){ return [G.cx, Zb(v) + 4]; }, pick: function(x, y){ var r = hookRange(); return clamp(Math.round((G.floor - y + 4) / G.ppm * 1000) / 1000, r[0], r[1]); }, dir: function(){ return 90; },
          keys: function(v, key, shift){ var r = hookRange(), d = shift ? 0.02 : 0.005; if(key === 'ArrowDown') return clamp(Math.round((v - d) * 1000) / 1000, r[0], r[1]); if(key === 'ArrowUp') return clamp(Math.round((v + d) * 1000) / 1000, r[0], r[1]); return undefined; },
          valuetext: function(){ var s = buoyState(), up = (s.zb - s.Hs) * 100; return (s.pct <= 0 && up > 0 ? 'bottom ' + M.fixed(up, 1) + ' centimeters above the ' + LIQ[st.buoy.fl] + '; ' : '') + s.pct + ' percent under; scale reads ' + N2(s.T2) + ' newtons' + (s.slack ? '; string slack, it floats' : ''); },
          onStart: function(){ hideCue(true); tourDid('hook'); cause.take(null); }, onInput: function(v){ st.buoy.hook = v; paint(); }, onEnd: function(){ sayState(); } });
        H_.hand = K.handle(layer, { key: null, chip: false, label: 'The object: drag it up or down to hold it there with your hand; let go to release it', value: 0.1, min: 0, max: 0.40, step: 0.001,
          at: function(){ var s = buoyState(); return [G.cx + s.h * G.ppm / 2 + 30, Zb(s.zb) - s.h * G.ppm / 2]; },
          pick: function(x, y){ var h = FT.height(obj()); return clamp(Math.round((G.floor - y - h * G.ppm / 2) / G.ppm * 1000) / 1000, 0, 0.40); }, dir: function(){ return 90; },
          keys: function(v, key, shift){ var s = buoyState(), d = shift ? 0.02 : 0.005; if(key === 'ArrowDown') return clamp(Math.round((s.zb - d) * 1000) / 1000, 0, 0.40); if(key === 'ArrowUp') return clamp(Math.round((s.zb + d) * 1000) / 1000, 0, 0.40); return undefined; },
          valuetext: function(){ var s = buoyState(); return s.pct + ' percent under; ' + (s.held ? (s.H2 > 0 ? 'your hand holds it up with ' : 'your hand pushes it down with ') + N2(Math.abs(s.H2)) + ' newtons' : 'free'); },
          onStart: function(){ hideCue(true); tourDid('hand'); cause.take(null); var s = buoyState(); sim = null; hand = { zb: s.zb }; }, onInput: function(v){ hand = { zb: v }; paint(); },
          onEnd: function(){ if(!hand) return; var y = depthAt(hand.zb); hand = null; startSim(y); } });
      } else if(st.tab === 'press'){
        H_.probe = K.handle(layer, { key: 'apphys-ft-probe', chip: false, label: 'Pressure probe: drag up or down to change its depth', value: st.press.d, min: 0, max: PT.H, step: 0.05,
          at: function(v){ return [G.tx + PT.w * G.ppm * 0.58, G.floor - 6 - (PT.H - v) * G.ppm]; }, pick: function(x, y){ return clamp(Math.round((y - (G.floor - 6 - PT.H * G.ppm)) / G.ppm * 20) / 20, 0, PT.H); }, dir: function(){ return 90; },
          keys: function(v, key){ if(key === 'ArrowDown') return clamp(Math.round((v + 0.05) * 20) / 20, 0, PT.H); if(key === 'ArrowUp') return clamp(Math.round((v - 0.05) * 20) / 20, 0, PT.H); return undefined; },
          valuetext: function(v){ var p = pressState(); return M.fixed(v, 2) + ' meters deep, gauge pressure ' + M.fixed(p.gauge, 1) + ' kilopascals'; },
          onStart: function(){ hideCue(true); tourDid('probe'); cause.take(null); }, onInput: function(v){ st.press.d = v; paint(); } });
        H_.hole = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Hole in the side: drag up or down to move it', value: st.press.yh, min: 0.10, max: 1.50, step: 0.05,
          at: function(v){ return [G.tx + PT.w * G.ppm - 14, G.floor - 6 - v * G.ppm]; }, pick: function(x, y){ return clamp(Math.round((G.floor - 6 - y) / G.ppm * 20) / 20, 0.10, 1.50); }, dir: function(){ return -90; },
          valuetext: function(){ var p = pressState(); return 'hole ' + M.fixed(p.h, 2) + ' meters below the surface; the water leaves at ' + N2(p.v) + ' meters per second'; },
          onStart: function(){ hideCue(true); tourDid('hole'); cause.take(null); }, onInput: function(v){ st.press.yh = v; paint(); } });
      } else {
        H_.d2 = K.handle(layer, { key: 'apphys-ft-pipe', chip: false, label: 'Narrow part of the pipe: drag its wall to squeeze it or widen it', value: st.flow.d2, min: 2.0, max: 6.0, step: 0.1,
          at: function(v){ return [G.xb + (W - G.xb) * 0.3, G.cy - v / 2 * G.ppcm]; }, pick: function(x, y){ return clamp(Math.round((G.cy - y) * 2 / G.ppcm * 10) / 10, 2.0, 6.0); }, dir: function(){ return 90; },
          keys: function(v, key, shift){ var d = shift ? 0.5 : 0.1; if(key === 'ArrowDown') return clamp(Math.round((v - d) * 10) / 10, 2, 6); if(key === 'ArrowUp') return clamp(Math.round((v + d) * 10) / 10, 2, 6); return undefined; },
          valuetext: function(v){ var f = flowState(); return 'narrow part ' + M.fixed(v, 1) + ' centimeters across; water ' + N2(f.v2) + ' meters per second; pressure ' + M.fixed(f.P2, 1) + ' kilopascals'; },
          onStart: function(){ hideCue(true); tourDid('pipe'); cause.take(null); }, onInput: function(v){ st.flow.d2 = Math.round(v * 10) / 10; paint(); } });
        H_.v1 = K.handle(layer, { key: null, quiet: true, chip: false, label: 'Speed in the wide part: drag the arrow’s tip', value: st.flow.v1, min: 0.5, max: 2.0, step: 0.1,
          at: function(v){ return [G.xa * 0.2 + v * drawnVs() + 16, G.cy]; }, pick: function(x){ return clamp(Math.round((x - G.xa * 0.2 - 16) / drawnVs() * 10) / 10, 0.5, 2.0); }, dir: function(){ return 0; },
          valuetext: function(v){ return 'wide part ' + N2(v) + ' meters per second'; },
          onStart: function(){ hideCue(true); tourDid('v1'); cause.take(null); }, onInput: function(v){ st.flow.v1 = Math.round(v * 10) / 10; paint(); } });
      }
      placeControls();
    }
    function drawnVs(){ return Math.min((W - G.xb - 40) / 19, 22); }
    function placeControls(){
      if(!kit || !G) return;
      if(st.tab === 'buoy'){
        if(H_.hook) H_.hook.el.hidden = !st.buoy.hung;
        if(H_.hand){ H_.hand.el.hidden = st.buoy.hung; }
      }
      Object.keys(H_).forEach(function(k){ if(H_[k] && H_[k].place && !H_[k].el.hidden) H_[k].place(); });
      picks.hidden = st.tab === 'flow';
      picks.querySelector('[data-k="obj"]').hidden = st.tab !== 'buoy';
    }

    /* ---------------------------------------------------------------- letting go: the fall, the bob, the rest */
    function floorDepth(){ return TANK.H0 + FT.volume(obj()) / AREA; }
    function startSim(y0){
      stopSim();
      var o = obj();
      sim = FT.sim(o, rhoF(), floorDepth(), y0);
      if(red()){ sim.end(); settle(); fadeBox(); paint(); return; }
      tPrev = now(); paint(); kick();
    }
    function stopSim(){ if(sim && !sim.state.still) sim.state.still = true; }
    function settle(){
      var s = sim.state; st.buoy.y = s.y; sim = null;
      paint();
      var b = buoyState(), o = obj(), set = FT.settle(o, rhoF()).state;
      var tk = set === 'floats' ? 'It floats once it has pushed aside its own weight of ' + (st.buoy.fl === 'water' ? 'water' : 'liquid') + '.' : set === 'sinks' ? 'It sinks: even all the way under, the liquid it pushes aside weighs less than it does.' : 'It hovers: all the way under, it pushes aside exactly its own weight.';
      if(kit) cause.take(tk); say(tk + ' ' + b.pct + ' percent under.');
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    function loop(){
      raf = 0;
      if(!G || st.mode !== 'explore' || box.closest('[hidden]')) return;
      var t = now(), dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
      var busy = false;
      if(st.tab === 'buoy' && sim){ sim.step(dt); if(sim.state.still){ sim.end(); settle(); } else { busy = true; paint(); } }
      if(st.tab === 'flow' && !red()){ paintDye(dt); busy = true; }
      if(busy) raf = requestAnimationFrame(loop);
    }
    goB.addEventListener('click', function(){
      hideCue(true); cause.take(null); tourDid('go');
      if(st.buoy.hung){
        var s = buoyState(); st.buoy.hung = false; hand = null;
        if(s.slack){ st.buoy.y = s.y; sim = null; paint(); settleSay(); }
        else startSim(s.y);
      } else {
        stopSim(); sim = null;
        // hang it back where it is: the hook comes down to the object's top (taut), or rests on a floating one
        var s2 = buoyState(), rg = hookRange(); st.buoy.hook = clamp(Math.round((s2.zb + s2.h + TANK.s) * 1000) / 1000, rg[0], rg[1]); st.buoy.hung = true;
        paint();
      }
      goB.textContent = st.buoy.hung ? 'Let go' : 'Hang it on the scale';
      sayState();
    });
    function settleSay(){ var set = FT.settle(obj(), rhoF()).state; if(set === 'floats' && kit) cause.take('It floats once it has pushed aside its own weight of ' + (st.buoy.fl === 'water' ? 'water' : 'liquid') + '.'); }
    function sayState(){ var s = buoyState(); say(s.pct + ' percent under. Weight ' + N2(s.Fg2) + ' newtons, buoyant force ' + N2(s.Fb2) + ' newtons' + (st.buoy.hung ? (s.slack ? ', string slack: it floats.' : ', scale ' + N2(s.T2) + ' newtons.') : '.')); }
    function fadeBox(){ box.classList.remove('is-fade'); void box.offsetWidth; box.classList.add('is-fade'); }
    function pickChange(){
      hideCue(true); cause.take(null); tourDid('pick');
      var tab = st.tab, fl = selFl.value;
      if(tab === 'buoy'){ st.buoy.obj = selObj.value; st.buoy.fl = fl; stopSim(); sim = null; hand = null;
        if(!st.buoy.hung) startSim(-0.04); }
      else st.press.fl = fl;
      fadeBox(); built = ''; mcache = {}; layout();
    }
    selObj.addEventListener('change', pickChange); selFl.addEventListener('change', pickChange);
    again.addEventListener('click', function(){ hideCue(true); stopSim(); sim = null; hand = null; cause.take(null); st[st.tab] = Object.assign({}, DEF[st.tab]); syncPicks(); goB.textContent = 'Let go'; fadeBox(); built = ''; layout(); });
    function syncPicks(){ selObj.value = st.buoy.obj; selFl.value = st.tab === 'press' ? st.press.fl : st.buoy.fl; }

    /* ---------------------------------------------------------------- the cause line, from what is drawn */
    var causeQ = '';
    function paintCause(){
      if(!kit || cause.el.classList.contains('is-take')) return;
      var parts, pre = '', nm = (window.innerWidth || 1000) < 640;
      if(st.tab === 'buoy'){
        var s = buoyState(), fg = 'weight ' + N2(s.Fg2) + ' N', fb = (nm ? 'buoyant ' : 'buoyant force ') + N2(s.Fb2) + ' N';
        var under = s.pct >= 100 ? 'all under' : s.pct <= 0 ? 'in the air' : s.pct + '% under';
        if(st.buoy.hung){
          if(s.slack) parts = [{ t: under + ': ' + fb, role: 'fb' }, { t: '= ' + fg, role: 'fg' }, { t: nm ? 'string slack: floats' : 'string slack: it floats', role: 'res' }];
          else if(s.pct <= 0) parts = [{ t: 'in the air: buoyant 0 N', role: 'fb' }, { t: 'scale reads the ' + fg, role: 'sc' }];
          else parts = [{ t: under + ': ' + fb, role: 'fb' }, { t: 'scale ' + N2(s.Fg2) + ' − ' + N2(s.Fb2) + ' = ' + N2(s.T2) + ' N', role: 'sc' }];
        } else if(s.held){
          parts = [{ t: under + ': ' + fb, role: 'fb' }, { t: Math.abs(s.H2) < 0.005 ? 'balances the ' + fg : (s.H2 > 0 ? 'hand holds up ' : 'hand pushes down ') + N2(Math.abs(s.H2)) + ' N', role: 'hand' }];
        } else if(s.moving){
          // the forces set the acceleration, not the direction: the line says which way it moves and whether it speeds up
          var mw = FT.motionWords(FT.mass(obj()) * GR, s.Fb, sim.state.v, sim.acc(), LIQ[st.buoy.fl]);
          parts = [{ t: mw.cmp, role: mw.cmpRole }, { t: mw.res, role: 'res' }];
        } else if(s.onFloor){
          parts = [{ t: 'all under: ' + fb, role: 'fb' }, { t: 'less than ' + fg, role: 'fg' }, { t: 'floor pushes ' + N2(s.N2) + ' N', role: 'res' }];
        } else parts = [{ t: under + ': ' + fb, role: 'fb' }, { t: '= ' + fg, role: 'fg' }, { t: s.pct >= 100 ? 'hovers' : 'floats', role: 'res' }];
      } else if(st.tab === 'press'){
        var p = pressState();
        parts = [{ t: M.fixed(p.d, 2) + ' m deep', role: 'depth' }, { t: 'ρgh ' + M.fixed(p.gauge, 1) + ' kPa', role: 'p' }, { t: (nm ? 'total ' : 'with the air ') + M.fixed(p.abs, 1) + ' kPa', role: 'res' }];
      } else {
        var f = flowState();
        parts = [{ t: 'area ' + f.share + '% of the wide part', role: 'depth' }, { t: 'speed ' + N2(f.v1) + ' → ' + N2(f.v2) + ' m/s', role: 'v' }, { t: 'pressure ' + PIPE.P1 + ' → ' + M.fixed(f.P2, 1) + ' kPa', role: 'p' }];
        if(nm){ parts[0].t = 'area ' + f.share + '%'; parts[2].t = M.fixed(f.P2, 1) + ' kPa'; }
      }
      var q2 = st.tab + '|' + pre + '|' + parts.map(function(x){ return x.t; }).join('|');
      if(q2 === causeQ) return; causeQ = q2;
      cause.set(parts, pre);
    }

    /* ---------------------------------------------------------------- "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec ft2-ref';
    ref.innerHTML = '<p><button type="button" class="tk2-btn" data-how>Show me how</button></p>' +
      '<h3 class="ls-title-l">How this picture is drawn</h3><ul class="ft2-list">' +
      '<li>Buoyancy: the buoyant force is the weight of the liquid pushed aside, F<sub>b</sub> = ρ<sub>liquid</sub>V<sub>under</sub>g, with g = 9.8 m/s². The tank is ' + Math.round(TANK.w * 100) + ' cm by ' + Math.round(TANK.d * 100) + ' cm inside, so the water rises by the volume under the surface ÷ ' + M.fixed(AREA, 2) + ' m²; the shaded band is that volume.</li>' +
      '<li>On the spring scale the object is at rest, so scale + F<sub>b</sub> = F<sub>g</sub>: the scale reads F<sub>g</sub> − F<sub>b</sub>. A light object’s string goes slack where F<sub>b</sub> = F<sub>g</sub>: it floats on its own. Forces are shown to 0.01 N and every sum uses the numbers shown.</li>' +
      '<li>Let go: the object falls, bobs and comes to rest (the water slows it; how fast it settles is not to scale). Then drag the object to hold it with your hand: held under, your hand pushes down with F<sub>b</sub> − F<sub>g</sub>.</li>' +
      '<li>Densities: wood block 500, ice 917, aluminum 2700 kg/m³, hollow ball 1000 kg/m³ overall; water 1000, light oil 800, salt water 1025 kg/m³.</li>' +
      '<li>Pressure: the gauge reads ρgh, the pressure above the air’s; the total (absolute) pressure adds the air’s 100 kPa. The tap keeps the tank full, so the surface does not drop. Water leaves a small hole h below the surface at v = √(2gh) (½ρv² = ρgh); its speed does not depend on the liquid’s density.</li>' +
      '<li>Flow: an ideal liquid in a full pipe: the same volume passes each section every second, A₁v₁ = A₂v₂, so v₂ = v₁(d₁/d₂)². Bernoulli: P₁ + ½ρv₁² = P₂ + ½ρv₂² for a level pipe, so faster water is at lower pressure. A pipe that rises (ρgy) is in Test yourself. The dye moves 100 times slower than the water so it can be followed.</li></ul>' +
      '<h3 class="ls-title-l">Keys</h3><p class="bt-small">The hook, the object, the probe and the hole: up and down arrows (Shift: bigger steps). The pipe’s wall: up and down widen and squeeze it. Each knob is a slider for a screen reader.</p>' +
      (data.howItWorks ? '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3><div class="ft2-howit">' + data.howItWorks + '</div>' : '');
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(function(){ startTour(true); }, 60); });

    /* ---------------------------------------------------------------- the cue and the tour */
    var cues = {}, tours = {};
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    var tourDid = function(id){ if(tour) tour.did(id); };
    if(kit){
      var SIDES = { buoy: ['left', 'right'], press: ['right', 'right'], flow: ['left', 'left'] }, cueAt = function(k, side){ return function(){
          var h2 = H_[k === 'buoy' ? 'hook' : k === 'press' ? 'probe' : 'd2']; if(!h2 || !G || h2.el.hidden) return [0, 0];
          var r = h2.knob.getBoundingClientRect(), b = svg.getBoundingClientRect(), s = b.width / G.W;
          if(side === 'below') return [(r.left + r.width / 2 - b.left) / s, (r.bottom - b.top) / s + 4];
          if(side === 'right') return [(r.right - b.left) / s + 6, (r.top + r.height / 2 - b.top) / s];
          return [(r.left - b.left) / s - 6, (r.top + r.height / 2 - b.top) / s];
        }; };
      ['buoy', 'press', 'flow'].forEach(function(k){
        var dk = K.cue(layer, { key: 'apphys-ft-' + k, text: CUE[k], side: SIDES[k][0], at: cueAt(k, SIDES[k][0]) }),
          ph = SIDES[k][1] === SIDES[k][0] ? dk : K.cue(layer, { key: 'apphys-ft-' + k, text: CUE[k], side: SIDES[k][1], at: cueAt(k, SIDES[k][1]) });
        cues[k] = { show: function(){ return (phone() ? ph : dk).show(); }, hide: function(u){ if(dk.active()) dk.hide(u); if(ph.active()) ph.hide(u); }, place: function(){ (dk.active() ? dk : ph).place(); }, active: function(){ return dk.active() || ph.active(); } };
      });
      cue = { show: function(){ return cues[st.tab].show(); }, hide: function(u){ Object.keys(cues).forEach(function(k){ if(cues[k].active()) cues[k].hide(u && k === st.tab); }); }, place: function(){ cues[st.tab].place(); }, active: function(){ return cues[st.tab].active(); } };
      var kr = function(sel){ var e = layer.el.querySelector(sel) || box.querySelector(sel) || stage.querySelector(sel); return e ? e.getBoundingClientRect() : box.getBoundingClientRect(); };
      tours.buoy = K.tour({ key: 'apphys-ft-buoy', label: 'Show me how', steps: [
        { id: 'hook', text: 'Drag the hook down: the deeper the object, the more liquid it pushes aside and the less the scale reads.', target: function(){ return kr('.tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob'); } },
        { id: 'go', text: 'Let go: it floats where it has pushed aside its own weight of water.', target: function(){ return goB.getBoundingClientRect(); } },
        { id: 'pick', text: 'Try another object or liquid.', target: function(){ return picks.getBoundingClientRect(); } }] });
      tours.press = K.tour({ key: 'apphys-ft-press', label: 'Show me how', steps: [
        { id: 'probe', text: 'Drag the probe down: the gauge climbs by ρgh.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'hole', text: 'Move the hole: the deeper it is, the faster the water leaves.', target: function(){ return kr('.tk2-handle.is-quiet .tk2-knob'); } }] });
      tours.flow = K.tour({ key: 'apphys-ft-flow', label: 'Show me how', steps: [
        { id: 'pipe', text: 'Drag the narrow part’s wall: a smaller pipe makes the water faster.', target: function(){ return kr('.tk2-handle:not(.is-quiet) .tk2-knob'); } },
        { id: 'v1', text: 'Watch the gauges: where the water is faster, its pressure is lower.', target: function(){ return kr('.tk2-handle.is-quiet .tk2-knob'); } }] });
      tour = { start: function(f){ return tours[st.tab].start(f); }, stop: function(){ Object.keys(tours).forEach(function(k){ tours[k].stop(); }); }, active: function(){ return Object.keys(tours).some(function(k){ return tours[k].active(); }); }, did: function(id){ tours[st.tab].did(id); } };
    }
    function startTour(force){ if(!tour) return; if(cue) cue.hide(false); tour.start(force); }

    /* ---------------------------------------------------------------- layout */
    function availH(){
      var r = box.getBoundingClientRect(), sc = document.scrollingElement || document.documentElement, y0 = r.top + sc.scrollTop;
      return (window.innerHeight || 800) - Math.min(y0, 230) - lines.getBoundingClientRect().height - 26;
    }
    var dragHold = false;
    function layout(){
      if(!box.isConnected || box.closest('[hidden]')) return;
      // never rebuild under a finger: a drag that changes the cause line's height waits until the drag ends
      if(Object.keys(H_).some(function(k){ return H_[k] && H_[k].dragging && H_[k].dragging(); })){ if(!dragHold){ dragHold = true; window.addEventListener('pointerup', function(){ dragHold = false; setTimeout(layout, 30); }, { once: true }); } return; }
      var r = box.getBoundingClientRect(); if(!r.width) return;
      W = Math.max(280, Math.round(r.width));
      var vw = window.innerWidth || W, ph = vw < 600 || W < 420, fitH = vw < 1000;
      if(fitH){ H = Math.round(clamp(availH(), ph ? 400 : 420, ph ? 560 : 640)); box.style.height = H + 'px'; }
      else { box.style.height = ''; r = box.getBoundingClientRect(); H = Math.max(420, Math.round(r.height)); }
      var sig = st.tab + ':' + W + 'x' + H;
      goB.hidden = st.tab !== 'buoy';
      stage.classList.toggle('is-still', red());
      if(sig === built){ paint(); if(cue && cue.active()) cue.place(); return; }
      built = sig; G = geo(); mcache = {};
      build(); makeControls(); paint();
      if(cue && cue.active()) cue.place();
      if(st.tab === 'flow') kick();
    }
    var ro = null, rt = null;
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(layout, 40); }); ro.observe(box); }
    else window.addEventListener('resize', layout);

    function setTab(v, user){
      if(cue) cue.hide(false); if(tour) tour.stop();
      if(st.tab === 'buoy' && sim){ sim.end(); st.buoy.y = sim.state.y; sim = null; }
      hand = null; cause.take(null);
      st.tab = v; built = ''; causeQ = '';
      stage.setAttribute('data-tab', v);
      if(head) head.purpose(PURPOSE[v]);
      if(tabs && tabs.value() !== v) tabs.value(v);
      syncPicks(); fadeBox(); layout();
      if(user) T.event('apphys-tool-drive', { tool: 'fluids-tank', drive: v });
      setTimeout(function(){ if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 80);
    }
    function shown(m){
      st.mode = m;
      if(m !== 'explore'){ if(sim){ sim.end(); st.buoy.y = sim.state.y; sim = null; } hand = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } if(tour) tour.stop(); if(cue) cue.hide(false); return; }
      setTimeout(function(){ built = ''; layout(); if(cue && !(tour && tour.active()) && cue.show()) paint(); }, 30);
    }
    stage.__ft = { st: st, geo: function(){ return G; }, buoy: buoyState, press: pressState, flow: flowState, drawn: function(){ return drawn; }, layout: layout, sim: function(){ return sim; },
      set: function(o){ Object.assign(st[st.tab], o); if(o.obj || o.fl){ syncPicks(); built = ''; layout(); } else { makeControls(); paint(); } }, pipeR: function(x){ return rad(x); }, vAt: function(x){ return vAt(x); },
      finish: function(){ if(sim){ sim.end(); settle(); } }, hold: function(zb){ sim = null; hand = { zb: zb }; paint(); }, letGo: function(){ goB.click(); } };
    stage.setAttribute('data-tab', 'buoy');
    return {
      shown: shown,
      kit2: function(pane, s){ LS = s; setTimeout(function(){ layout(); if(cue && cue.show()) paint(); }, 30);
        return { stage: stage, ref: ref, about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = data.intro || ''; return d; })()] }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); setTimeout(layout, 30); }
    };
  }

  /* -------------------------------------------------------------- quiz */
  var KINDS = [{ value: 'density', label: 'Density: float or sink' }, { value: 'buoyant', label: 'Buoyant force' }, { value: 'float', label: 'Floating: fraction under' }, { value: 'apparent', label: 'Spring scale under water' },
    { value: 'pressure', label: 'Pressure at depth' }, { value: 'continuity', label: 'Continuity' }, { value: 'bernoulli', label: 'Bernoulli' }, { value: 'hole', label: 'Hole in a tank' }];
  function quizFigure(p){
    var v = p.values, fl = v.rhoF === 800 ? 'oil' : v.rhoF === 1025 ? 'salt' : 'water';
    var cube = function(rho, side){ return { key: rho > 2000 ? 'aluminum' : rho > 900 && rho < 960 ? 'ice' : 'wood', shape: 'box', side: side, rho: rho }; };
    if(p.type === 'density'){
      var dm = (p.text.match(/(\d+) cm × (\d+) cm × (\d+) cm/) || []).slice(1).map(Number), id = 'ft' + (++gid), a = dm[0], b = dm[1], c = dm[2], k = Math.min(16, 200 / (a + b * 0.5), 110 / (c + b * 0.5));
      var W = a * k, Hh = c * k, D = b * k * 0.5, x0 = 200 - (W + D) / 2, y0 = 222, light = v.rho < 1000;
      var top = light ? '#E7C28A' : '#D5DBDF', front = light ? 'url(#' + id + 'wd)' : 'url(#' + id + 'al)', side = light ? '#A87438' : '#8D979E', st2 = light ? '#7A4E1C' : '#59636B';
      var inner = defs(id) + '<rect x="90" y="226" width="220" height="16" rx="5" class="ft-steel"/><rect x="70" y="242" width="260" height="56" rx="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><rect x="150" y="256" width="100" height="30" rx="5" fill="#1F2A28"/><text x="200" y="278" text-anchor="middle" style="fill:#9FF2C6;font:700 18px var(--font-mono)">' + M.fmt(v.m * 1000, 3) + ' g</text>';
      inner += '<path d="M' + x0 + ' ' + (y0 - Hh) + 'l' + D + ' ' + (-D * 0.6) + 'h' + W + 'l' + (-D) + ' ' + (D * 0.6) + 'z" fill="' + top + '" stroke="' + st2 + '" stroke-width="2"/>' +
        '<path d="M' + (x0 + W) + ' ' + y0 + 'v' + (-Hh) + 'l' + D + ' ' + (-D * 0.6) + 'v' + Hh + 'z" fill="' + side + '" stroke="' + st2 + '" stroke-width="2"/>' +
        '<rect x="' + x0 + '" y="' + (y0 - Hh) + '" width="' + W + '" height="' + Hh + '" fill="' + front + '" stroke="' + st2 + '" stroke-width="2"/>';
      inner += '<text x="' + (x0 + W / 2) + '" y="' + (y0 - Hh - D * 0.6 - 10) + '" text-anchor="middle" class="ft-mut" style="font-size:14px">' + a + ' cm</text><text x="' + (x0 - 8) + '" y="' + (y0 - Hh / 2 + 5) + '" text-anchor="end" class="ft-mut" style="font-size:14px">' + c + ' cm</text><text x="' + (x0 + W + D + 8) + '" y="' + (y0 - Hh - D * 0.3 + 5) + '" class="ft-mut" style="font-size:14px">' + b + ' cm</text>';
      return S.svg(400, 310, 'A rectangular block, ' + a + ' cm by ' + b + ' cm by ' + c + ' cm, on an electronic balance reading ' + M.fmt(v.m * 1000, 3) + ' grams.', inner).replace('class="phys-scene"', 'class="phys-scene ft-svg"');
    }
    if(p.type === 'buoyant'){ var c = cube(v.rhoO, 0.08); return floatSvg({ fluid: fl, obj: c, y: TK.depth, label: 'A cube resting on the bottom of a tank, fully under the fluid.' }); }
    if(p.type === 'float'){ var o = cube(v.rhoO, 0.10); return floatSvg({ fluid: fl, obj: o, y: v.frac * 0.10, dims: 'depth?', label: 'A cube floating upright in a tank, part of it under the surface.' }); }
    if(p.type === 'apparent'){ var a = { key: 'aluminum', shape: 'box', side: 0.06, rho: 2700 }; return scaleSvg({ fluid: fl, obj: a, hook: 0.15, res: { reading: 0.6, Fg: 1, Fb: 0.4, y: 0.15, slack: false }, max: 1, quiz: true, label: 'A block hanging from a spring scale, fully under the fluid, not touching the bottom.' }); }
    if(p.type === 'pressure'){ return pressureSvg({ fluid: fl, depth: v.d, H: v.H, quiz: true, above: v.above, aboveLabel: F(v.above, 2) + ' m', label: 'A tank filled to ' + F(v.H, 2) + ' m with a pressure sensor ' + F(v.above, 2) + ' m above the bottom.' }); }
    if(p.type === 'continuity' || p.type === 'bernoulli'){ return pipeSvg({ fluid: 'water', d1: v.d1, d2: v.d2, dy: v.dy || 0, quiz: true, label: 'A full pipe that narrows from point 1 to point 2' + (v.dy ? ' and rises ' + F(v.dy, 1) + ' m' : '') + '.' }); }
    if(p.type === 'hole'){ return holeSvg({ fluid: 'water', H: v.H, yh: v.yHole, quiz: true, label: 'A tank of water with a small hole near the bottom.' }); }
    return '';
  }
  function quiz(host, data){
    T.drill(host, data, {
      slug: 'fluids-tank', noun: 'drill',
      generate: function(r, ctx, t){ return FT.generate(r, ctx, t); },
      types: KINDS, typeLabel: 'Kind of problem',
      title: function(p){ var k = KINDS.filter(function(x){ return x.value === p.type; })[0]; return k ? k.label : 'Fluids'; },
      extra: function(el, p){ var svg = quizFigure(p); el.classList.add('ft-root'); el.innerHTML = svg ? '<figure class="ft-fig cd-fig">' + svg + '</figure>' : ''; }
    });
  }
})();
