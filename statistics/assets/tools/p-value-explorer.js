/* p-value explorer, tools v2 (docs/tools-v2-stat-p-value-explorer-brief.md; the standard: docs/tools-v2-standard.md), on
   the shared kit (assets/course/tool-kit2.js) through the course adapter ApStatTools.studioKit2. OWNED BY THIS TOOL ONLY.
   The model is ApStatMath.pValueExplorer (statistics/assets/tools/math/p-value-explorer.js); every area and number
   comes from ApStatDist; math text is ApStatTex. Styles: p-value-explorer.css.

   EXPLORE (free play, nothing graded, no side panel), two tabs on one picture:
     The p-value   a heap of every sample we could get if H0 were true (ballots, survey cards or batteries piled at
                   their result: the null distribution, normal for a proportion, t for a mean), our sample's result a
                   flag standing on the ruler. The part of the heap at least as extreme as the flag in the direction
                   of Ha is lit; its share of the heap is the p-value. The alpha cutoff is a thin line. Main control:
                   the flag (drag it, or press anywhere on the heap). Quiet: Ha (>, ≠, <) under the cause line.
     Errors and power   two shelves: above, the heap if H0 is true (blue); below, the heap if the true p is the value
                   dragged (orange). A red band past the cutoff is where the test rejects: it holds alpha of the upper
                   heap (Type I) and the power of the lower one (green; the rest is beta). Main control: the true p.
                   Quiet: n (a stepper; the axis zooms so both heaps fit) and alpha.
     Every number, label and the cause line is read from what is DRAWN in that frame (the flag, the lit tails, the
     cutoffs, the true p and n as they stand mid animation). "?" holds the reasoning, the conclusion, the 2 x 2 table,
     every number with its formula, a typed result, n, alpha and Ha, and the keys.
   TEST YOURSELF (unchanged): ApStatTools.drill on pValueExplorer.generate (one-proportion z test, one-sample t test,
   what a p-value says, Type I and II and power); the figure fills in as the steps are answered; records
   p-value-explorer:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath;
  if(!T || !M || !M.pValueExplorer) return;
  var PV = M.pValueExplorer, esc = T.esc, SLUG = 'p-value-explorer', NS = 'http://www.w3.org/2000/svg';
  var uid = 0;
  function D(){ return window.ApStatDist; }
  function TX(){ return window.ApStatTex; }
  function tx(s){ return TX() ? TX().html(String(s), { wrap: true }) : esc(s); }
  function F(x, d){ return T.F(x, d); }
  function P4(p){ return PV.P4(p); }
  // A p-value in a sentence or after "=": "< 0.0001" reads as words there.
  function PW(p){ var s = P4(p); return s.charAt(0) === '<' ? 'less than 0.0001' : s; }
  function PEQ(p){ var s = P4(p); return s.charAt(0) === '<' ? s : '= ' + s; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function r1(v){ return Math.round(v * 10) / 10; }

  /* ================================================================ drawing */
  /* A density picture in pixels: x in data units, y in density units.
     cfg: { W, H, lo, hi, ymax, pad: { l, r, t, b } } */
  function frame(cfg){
    var p = cfg.pad, iw = cfg.W - p.l - p.r, ih = cfg.H - p.t - p.b;
    return {
      W: cfg.W, H: cfg.H, l: p.l, r: cfg.W - p.r, t: p.t, b: cfg.H - p.b, lo: cfg.lo, hi: cfg.hi, ymax: cfg.ymax,
      sx: function(v){ return p.l + (v - cfg.lo) / (cfg.hi - cfg.lo) * iw; },
      sy: function(v){ return p.t + ih - v / cfg.ymax * ih; },
      ix: function(px){ return cfg.lo + (px - p.l) / iw * (cfg.hi - cfg.lo); }
    };
  }
  function f2(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function curvePath(f, G, a, b, n){
    a = a == null ? G.lo : Math.max(G.lo, a); b = b == null ? G.hi : Math.min(G.hi, b);
    n = n || 160; var d = '';
    for(var i = 0; i <= n; i++){ var x = a + (b - a) * i / n, y = Math.min(G.ymax * 1.02, f(x)); d += (i ? 'L' : 'M') + f2(G.sx(x)) + ' ' + f2(G.sy(y)); }
    return d;
  }
  function areaPath(f, G, a, b){
    a = Math.max(G.lo, a); b = Math.min(G.hi, b);
    if(!(b > a)) return '';
    return 'M' + f2(G.sx(a)) + ' ' + f2(G.sy(0)) + curvePath(f, G, a, b, Math.max(8, Math.round(120 * (b - a) / (G.hi - G.lo)))).replace(/^M/, 'L') + 'L' + f2(G.sx(b)) + ' ' + f2(G.sy(0)) + 'Z';
  }
  function niceStep(raw){ var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function ticks(a, b, n){ var s = niceStep((b - a) / n), out = []; for(var v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(+v.toPrecision(10)); return { list: out, step: s }; }
  function decs(step){ var s = String(+step.toPrecision(6)); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }
  function minus(s){ return String(s).replace(/^-/, '−'); }
  function svgText(x, y, text, cls, anchor){ return '<text x="' + f2(x) + '" y="' + f2(y) + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + esc(text) + '</text>'; }
  // A label in a rounded tag (the observed value), kept inside the picture.
  function tag(G, x, y, text, cls){
    var w = text.length * 7.4 + 16, h = 22, left = Math.max(G.l - 8, Math.min(G.r + 8 - w, x - w / 2));
    return '<g class="pv-tag ' + (cls || '') + '"><rect x="' + f2(left) + '" y="' + f2(y - h) + '" width="' + f2(w) + '" height="' + h + '" rx="11"/>' + svgText(left + w / 2, y - 7, text) + '</g>';
  }
  // Two axes: the statistic (top row) and z or t (bottom row), aligned.
  function axes(G, o){
    var out = [], b = G.b, tk = ticks(G.lo, G.hi, G.W < 420 ? 6 : 8), d = Math.max(o.minDec || 0, decs(tk.step));
    out.push('<line class="pv-axis" x1="' + f2(G.l) + '" y1="' + f2(b) + '" x2="' + f2(G.r) + '" y2="' + f2(b) + '"/>');
    tk.list.forEach(function(v){ var x = G.sx(v); if(x < G.l + 18 || x > G.W - 6) return; /* clear of the axis name at the left end */ if(o.avoid != null && Math.abs(o.avoid - x) < 22) return; out.push('<line class="pv-tick" x1="' + f2(x) + '" y1="' + f2(b) + '" x2="' + f2(x) + '" y2="' + f2(b + 5) + '"/>' + svgText(x, b + 19, minus(v.toFixed(d)), 'pv-tl')); });
    out.push(svgText(G.l - 4, b + 19, o.name, 'pv-an', 'end'));
    if(o.z){
      var zb = b + 34, zlo = Math.ceil((G.lo - o.z.center) / o.z.se), zhi = Math.floor((G.hi - o.z.center) / o.z.se);
      for(var k = zlo; k <= zhi; k++){ var zx = G.sx(o.z.center + k * o.z.se); if(zx < G.l + 10) continue; out.push('<line class="pv-ztick" x1="' + f2(zx) + '" y1="' + f2(zb - 9) + '" x2="' + f2(zx) + '" y2="' + f2(zb - 4) + '"/>' + svgText(zx, zb + 7, minus(String(k)), 'pv-zl')); }
      out.push(svgText(G.l - 4, zb + 7, o.z.name, 'pv-an pv-zn', 'end'));
    }
    return out.join('');
  }
  function patternDefs(id){
    return '<defs><pattern id="' + id + '-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="pv-hatch-bg"/><line x1="0" y1="0" x2="0" y2="7" class="pv-hatch"/></pattern></defs>';
  }

  /* The figure of one test: the null curve, the observed value and (optionally)
     the shaded p-value. v: { kind: 'prop'|'mean', p0, n, x | mu0, s, xbar, ha,
     alpha, shade: bool, showP: bool, cut: bool, W, H, small } */
  function nullModel(v){
    if(v.kind === 'mean'){
      var se = v.s / Math.sqrt(v.n), df = v.n - 1;
      return { center: v.mu0, se: se, df: df, obs: v.xbar, stat: (v.xbar - v.mu0) / se,
        f: function(x){ return D().tPdf((x - v.mu0) / se, df) / se; }, cdf: function(x){ return D().tCdf((x - v.mu0) / se, df); },
        name: 'x̄', zname: 't', lo: v.mu0 - 4.4 * se, hi: v.mu0 + 4.4 * se };
    }
    var se0 = Math.sqrt(v.p0 * (1 - v.p0) / v.n), ph = v.x / v.n;
    return { center: v.p0, se: se0, obs: ph, stat: (ph - v.p0) / se0,
      f: function(x){ return D().normPdf(x, v.p0, se0); }, cdf: function(x){ return D().normCdf(x, v.p0, se0); },
      name: 'p̂', zname: 'z', lo: v.p0 - 4.2 * se0, hi: v.p0 + 4.2 * se0 };
  }
  function pFigure(v, id){
    var nm = nullModel(v), W = v.W, H = v.H, small = W < 420;
    var lo = nm.lo, hi = nm.hi;
    // Keep the observed value on the picture.
    if(nm.obs < lo + nm.se * 0.3) lo = nm.obs - nm.se * 0.6;
    if(nm.obs > hi - nm.se * 0.3) hi = nm.obs + nm.se * 0.6;
    var peak = nm.f(nm.center);
    var G = frame({ W: W, H: H, lo: lo, hi: hi, ymax: peak * 1.18, pad: { l: small ? 30 : 38, r: v.noZ ? 14 : 50, t: 34, b: v.noZ ? 34 : 60 } });
    var out = [patternDefs(id)], obs = nm.obs, mir = 2 * nm.center - obs, ha = v.ha;
    out.push('<path class="pv-under s1" d="' + areaPath(nm.f, G, G.lo, G.hi) + '"/>');
    if(v.shade){
      var regs = [];
      if(ha === 'greater') regs.push([obs, G.hi]);
      else if(ha === 'less') regs.push([G.lo, obs]);
      else { regs.push([G.lo, Math.min(obs, mir)]); regs.push([Math.max(obs, mir), G.hi]); }
      regs.forEach(function(r){ out.push('<path class="pv-pshade" d="' + areaPath(nm.f, G, r[0], r[1]) + '"/>'); });
    }
    out.push('<path class="pv-curve s1" d="' + curvePath(nm.f, G) + '"/>');
    // α cutoff(s)
    if(v.cut){
      var zs = PV.crit(nm.df ? 't' : 'z', v.alpha, ha, nm.df), cs = [];
      if(ha !== 'less') cs.push(nm.center + zs * nm.se);
      if(ha !== 'greater') cs.push(nm.center - zs * nm.se);
      cs.forEach(function(c){ if(c < G.lo || c > G.hi) return; var x = G.sx(c); out.push('<line class="pv-cut" x1="' + f2(x) + '" y1="' + f2(G.t + 6) + '" x2="' + f2(x) + '" y2="' + f2(G.b) + '"/>'); });
      if(cs.length && !small){ var c0 = cs[0], cx0 = G.sx(c0); if(c0 >= G.lo && c0 <= G.hi) out.push(svgText(cx0 + (c0 >= nm.center ? 5 : -5), G.t + 16, 'α = ' + v.alpha + ' cutoff', 'pv-cutl', c0 >= nm.center ? 'start' : 'end')); }
    }
    // center label
    out.push(svgText(G.sx(nm.center), G.sy(peak) - 8, (v.kind === 'mean' ? 'μ₀ = ' + v.mu0 : 'p₀ = ' + v.p0), 'pv-cl'));
    // observed and its mirror
    var ox = G.sx(Math.max(G.lo, Math.min(G.hi, obs)));
    if(v.noObs){ out.push(axes(G, { name: nm.name, minDec: v.kind === 'mean' ? 1 : 2, z: v.noZ ? null : { center: nm.center, se: nm.se, name: nm.zname } })); return { svg: out.join(''), G: G, nm: nm }; }
    if(ha === 'two' && v.shade && mir > G.lo && mir < G.hi){ var mx = G.sx(mir); out.push('<line class="pv-mirror" x1="' + f2(mx) + '" y1="' + f2(G.sy(nm.f(mir))) + '" x2="' + f2(mx) + '" y2="' + f2(G.b) + '"/>'); }
    if(v.dot){ out.push('<line class="pv-obs" x1="' + f2(ox) + '" y1="' + f2(G.sy(nm.f(obs))) + '" x2="' + f2(ox) + '" y2="' + f2(G.b) + '"/><circle class="pv-obsdot" cx="' + f2(ox) + '" cy="' + f2(G.b) + '" r="5"/>'); out.push(axes(G, { name: nm.name, minDec: 2 })); return { svg: out.join(''), G: G, nm: nm }; }
    out.push('<line class="pv-obs" x1="' + f2(ox) + '" y1="' + f2(Math.min(G.b - 18, G.sy(nm.f(obs)) - 14)) + '" x2="' + f2(ox) + '" y2="' + f2(G.b) + '"/>');
    var lab = (v.kind === 'mean' ? 'x̄ = ' + F(obs, v.places != null ? v.places : 2) : 'p̂ = ' + F(obs, 3));
    out.push(tag(G, ox, Math.min(G.b - 22, G.sy(nm.f(obs)) - 18), lab, 'pv-obstag'));
    if(v.showP && v.shade){
      // A leader from inside the shaded tail to the value, on the open side.
      var p = PV.test(v).p, side = ha === 'less' ? -1 : 1, edge = ha === 'two' ? Math.max(obs, mir) : obs;
      if(ha === 'two' && G.sx(edge) > G.r - 40){ side = -1; edge = Math.min(obs, mir); }
      var inX = Math.max(G.lo, Math.min(G.hi, edge + side * nm.se * 0.35)), inY = G.sy(nm.f(inX) * 0.35);
      var lx = G.sx(inX) + side * Math.max(26, G.W * 0.05), ly = Math.min(G.sy(peak * 0.5), G.sy(nm.f(inX)) - 34);
      var txt = 'p-value ' + P4(p), tw = txt.length * 7.6, anchor = side > 0 ? 'start' : 'end';
      if(side > 0 && lx + tw > G.W - 4){ lx = G.W - 4 - tw; }
      if(side < 0 && lx - tw < 4){ lx = 4 + tw; }
      var tx0 = side > 0 ? lx : lx - tw, tx1 = side > 0 ? lx + tw : lx, top = G.b;
      for(var k = 0; k <= 12; k++){ var xv = G.ix(tx0 + (tx1 - tx0) * k / 12); if(xv >= G.lo && xv <= G.hi) top = Math.min(top, G.sy(nm.f(xv))); }
      ly = Math.max(G.t + 12, Math.min(ly, top - 10));
      out.push('<path class="pv-lead" d="M' + f2(G.sx(inX)) + ' ' + f2(inY) + 'L' + f2(lx) + ' ' + f2(ly + 5) + '"/><circle class="pv-leaddot" cx="' + f2(G.sx(inX)) + '" cy="' + f2(inY) + '" r="3"/>');
      out.push(svgText(lx + (side > 0 ? 2 : -2), ly, txt, 'pv-parea', anchor));
    }
    out.push(axes(G, { name: nm.name, minDec: v.kind === 'mean' ? 1 : 2, z: v.noZ ? null : { center: nm.center, se: nm.se, name: nm.zname }, avoid: v.handle ? ox : null }));
    return { svg: out.join(''), G: G, nm: nm };
  }

  /* Errors and power: the null curve and the true curve with the regions. */
  function eFigure(v, id){
    var Dd = D(), se0 = Math.sqrt(v.p0 * (1 - v.p0) / v.n), e = PV.errors({ p0: v.p0, n: v.n, ha: v.ha }, v.alpha, v.pa), sdA = e.sdA;
    var f0 = function(x){ return Dd.normPdf(x, v.p0, se0); }, fA = function(x){ return Dd.normPdf(x, v.pa, sdA); };
    var lo = Math.min(v.p0 - 3.8 * se0, v.pa - 3.8 * sdA), hi = Math.max(v.p0 + 3.8 * se0, v.pa + 3.8 * sdA);
    var small = v.W < 420, peak = Math.max(f0(v.p0), fA(v.pa));
    var G = frame({ W: v.W, H: v.H, lo: lo, hi: hi, ymax: peak * 1.22, pad: { l: small ? 30 : 38, r: 50, t: 30, b: 40 } });
    var out = [patternDefs(id)], cuts = e.cuts, L = cuts.lo != null ? cuts.lo : -Infinity, U = cuts.hi != null ? cuts.hi : Infinity;
    // β: true curve inside the "fail to reject" region; power: the rest.
    out.push('<path class="pv-beta" d="' + areaPath(fA, G, Math.max(G.lo, L), Math.min(G.hi, U)) + '"/>');
    if(cuts.hi != null) out.push('<path class="pv-power" d="' + areaPath(fA, G, U, G.hi) + '"/>');
    if(cuts.lo != null) out.push('<path class="pv-power" d="' + areaPath(fA, G, G.lo, L) + '"/>');
    // α: null curve in the rejection region.
    if(cuts.hi != null) out.push('<path class="pv-alpha" d="' + areaPath(f0, G, U, G.hi) + '" fill="url(#' + id + '-hatch)"/>');
    if(cuts.lo != null) out.push('<path class="pv-alpha" d="' + areaPath(f0, G, G.lo, L) + '" fill="url(#' + id + '-hatch)"/>');
    out.push('<path class="pv-curve s1" d="' + curvePath(f0, G) + '"/>');
    out.push('<path class="pv-curve s2" d="' + curvePath(fA, G) + '"/>');
    [cuts.lo, cuts.hi].forEach(function(c){
      if(c == null || c < G.lo || c > G.hi) return;
      var x = G.sx(c);
      out.push('<line class="pv-cut is-e" x1="' + f2(x) + '" y1="' + f2(G.t - 4) + '" x2="' + f2(x) + '" y2="' + f2(G.b) + '"/>');
    });
    // Region words, placed where the region is.
    var rejX = cuts.hi != null ? G.sx(U) : G.sx(L), rejSide = cuts.hi != null ? 1 : -1;
    out.push(svgText(rejX + rejSide * 6, G.t + 4, small ? 'Reject H₀' : 'Reject H₀ →', 'pv-rl', rejSide > 0 ? 'start' : 'end'));
    if(cuts.hi != null && cuts.lo != null && !small) out.push(svgText(G.sx(L) - 6, G.t + 4, '← Reject H₀', 'pv-rl', 'end'));
    // The two peak labels, pushed apart when the peaks are close.
    var t0 = 'p₀ = ' + v.p0, tA = 'true p = ' + F(v.pa, 3), x0 = G.sx(v.p0), xA = G.sx(v.pa), w0 = t0.length * 6.6, wA = tA.length * 6.6;
    var y0 = G.sy(f0(v.p0)) - 8, yA = G.sy(fA(v.pa)) - 8, a0 = 'middle', aA = 'middle';
    if(Math.abs(x0 - xA) < (w0 + wA) / 2 + 8){ var mid = (x0 + xA) / 2; if(xA >= x0){ a0 = 'end'; aA = 'start'; x0 = mid - 5; xA = mid + 5; } else { a0 = 'start'; aA = 'end'; x0 = mid + 5; xA = mid - 5; } y0 = yA = Math.min(y0, yA); }
    x0 = Math.max(G.l + (a0 === 'end' ? w0 : a0 === 'middle' ? w0 / 2 : 0), Math.min(G.r - (a0 === 'start' ? w0 : a0 === 'middle' ? w0 / 2 : 0), x0));
    xA = Math.max(G.l + (aA === 'end' ? wA : aA === 'middle' ? wA / 2 : 0), Math.min(G.r - (aA === 'start' ? wA : aA === 'middle' ? wA / 2 : 0), xA));
    out.push(svgText(x0, y0, t0, 'pv-cl s1t pv-halo-t', a0));
    out.push(svgText(xA, yA, tA, 'pv-cl s2t pv-halo-t', aA));
    out.push(axes(G, { name: 'p̂', minDec: 2, avoid: v.handle ? G.sx(v.pa) : null }));
    return { svg: out.join(''), G: G, e: e };
  }

  /* Small pictures for the "which picture" step (one per shading). */
  function picSvg(pc, k, i){
    var v = { kind: 'prop', p0: pc.p0, n: pc.n, x: pc.x, ha: k === 'center' ? 'two' : k, shade: k !== 'center', W: 260, H: 110, noZ: true, alpha: 0.05, dot: true };
    var id = 'pvp' + (++uid) + '-' + i, f = pFigure(v, id), extra = '';
    if(k === 'center'){
      var nm = f.nm, G = f.G, a = Math.min(nm.obs, 2 * nm.center - nm.obs), b = Math.max(nm.obs, 2 * nm.center - nm.obs);
      extra = '<path class="pv-pshade" d="' + areaPath(nm.f, G, a, b) + '"/>';
    }
    var names = { greater: 'the right tail', less: 'the left tail', two: 'both tails', center: 'the middle' };
    return '<svg class="pv-pic" viewBox="0 0 260 120" role="img" aria-label="Null distribution with ' + names[k] + ' shaded">' + f.svg.replace('<path class="pv-curve', extra + '<path class="pv-curve') + '</svg>';
  }

  /* ============================================================ TeX in problems */
  // The problem text is also the plain caption: H₀ and Hₐ read as letters there.
  function hText(t){ return String(t).replace(/\$H_0\$/g, 'H₀').replace(/\$H_a\$/g, 'Hₐ').replace(/\$H_0: /g, 'H₀: $').replace(/\$H_a: /g, 'Hₐ: $'); }
  function texify(p){
    var q = {}; for(var k in p) q[k] = p[k];
    q.text = tx(hText(p.text));
    q.solution = p.solution.map(tx);
    q.steps = p.steps.map(function(s){
      var t = {}; for(var k2 in s) t[k2] = s[k2];
      t.label = tx(s.label); if(s.hint) t.hint = tx(s.hint);
      if(s.options) t.options = s.options.map(tx);
      if(s.why) t.why = s.why.map(tx);
      if(s.cell){ t.cell = {}; for(var k3 in s.cell) t.cell[k3] = s.cell[k3]; t.cell.mistakes = s.cell.mistakes.map(function(m){ return { value: m.value, why: tx(m.why) }; }); }
      if(s.pics) t.optionsHtml = s.pics.list.map(function(k, i){ return picSvg(s.pics, k, i); });
      return t;
    });
    return q;
  }

  /* ================================================================ EXPLORE (tools v2) */
  function n1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function stx(e, s){ if(e.textContent !== s) e.textContent = s; }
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
  // α as printed: two decimals ("0.05", "0.10"), also for a drawn α while a cutoff slides
  function A2(a){ return (Math.round(a * 100) / 100).toFixed(2); }
  function pEq(p){ var s = P4(p); return s.charAt(0) === '<' ? s : '= ' + s; }
  function nice(v, d){ return minus(F(v, d)); }
  // a p-value as shown in Explore: "< 0.0001" and "> 0.9999" at the ends (never "1.0000")
  function PX(p){ return p > 0.99995 ? '> 0.9999' : P4(p); }
  function PXW(p){ return p > 0.99995 ? 'greater than 0.9999' : PW(p); }
  // "there is a 0.0808 probability" / "there is less than a 0.0001 probability"
  function probA(p){ return p < 0.00005 ? 'less than a 0.0001 probability' : p > 0.99995 ? 'greater than a 0.9999 probability' : 'a ' + P4(p) + ' probability'; }

  /* The tokens a heap is made of (one tile of a pattern, about 16 x 22 px): ballots or survey cards for a proportion,
     batteries for a mean. Each tint is its own pattern (one colour per idea). */
  function tile(tok){
    if(tok === 'battery') return '<rect class="pv2-tk" x="1.5" y="2" width="10" height="5.4" rx="1.3"/><rect class="pv2-tn" x="11.5" y="3.4" width="1.6" height="2.6" rx=".5"/><rect class="pv2-tk" x="7.5" y="13" width="10" height="5.4" rx="1.3"/><rect class="pv2-tn" x="17.5" y="14.4" width="1.6" height="2.6" rx=".5"/><rect class="pv2-tk" x="-8.5" y="13" width="10" height="5.4" rx="1.3"/><rect class="pv2-tn" x="1.5" y="14.4" width="1.6" height="2.6" rx=".5"/>';
    return '<rect class="pv2-tk" x="1.5" y="1.8" width="11" height="7.6" rx="1.2"/><path class="pv2-tc" d="M4.2 5.6l1.6 1.6l3.4-3.4"/><rect class="pv2-tk" x="9.5" y="12.8" width="11" height="7.6" rx="1.2"/><path class="pv2-tc" d="M12.2 16.6l1.6 1.6l3.4-3.4"/><rect class="pv2-tk" x="-6.5" y="12.8" width="11" height="7.6" rx="1.2"/><path class="pv2-tc" d="M-3.8 16.6l1.6 1.6l3.4-3.4"/>';
  }

  function explore2(host, data){
    var K = window.LevlKit2, E = data.explore || {}, scs = E.scenarios || [];
    var S = { tab: 'p', sc: null, ha: 'greater', alpha: 0.05, n: 400, v: 0, pa: 0.55, mode: 'explore', touched: false, take: null, took: {}, pre: '' };
    // what is DRAWN in this frame (every number on screen is read from these):
    //   obs  the flag's statistic;  wR, wL  how far each tail is lit (0 to 1);  k2  the two sided anchors (0 to 1);
    //   al   α as drawn (the cutoffs follow it);  pa  the true p (tab 2);  ln  log of n (tab 2);
    //   kL, kR  how far the true p may go below and above p₀ (in SEs at the study's n): tab 2's axis fits them
    var Dr = { obs: 0, wR: 1, wL: 0, k2: 0, al: 0.05, pa: 0.55, ln: Math.log(400), kL: 0.5, kR: 2.6 };
    var TW = {}, seed = 1 + Math.floor(Math.random() * 99999);
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function isMean(){ return S.sc.kind === 'mean'; }
    function Ds(){ return window.ApStatDist; }

    /* ---------------------------------------------------- the model */
    // the null distribution of the statistic for samples of n (u = (statistic − centre) / SE)
    function nullOf(n){
      var c = S.sc;
      if(c.kind === 'mean'){ var se = c.s / Math.sqrt(n), df = n - 1; return { c: c.mu0, se: se, df: df, pdf: function(u){ return Ds().tPdf(u, df); }, cdf: function(u){ return !isFinite(u) ? (u > 0 ? 1 : 0) : Ds().tCdf(u, df); }, q: function(p){ return Ds().invT(p, df); } }; }
      var s0 = Math.sqrt(c.p0 * (1 - c.p0) / n);
      return { c: c.p0, se: s0, pdf: function(u){ return Ds().normPdf(u); }, cdf: function(u){ return !isFinite(u) ? (u > 0 ? 1 : 0) : Ds().normCdf(u); }, q: function(p){ return Ds().invNorm(p); } };
    }
    function critOf(NM, ha, a){ return NM.q(1 - (ha === 'two' ? a / 2 : a)); }
    function obsOf(v){ return isMean() ? v : v / S.n; }
    function places(){ return S.sc.places != null ? S.sc.places : 2; }
    function obsRange(){
      var c = S.sc, NM = nullOf(S.n);
      if(isMean()){ var d = places(); return [M.round(c.mu0 - 4 * NM.se, d), M.round(c.mu0 + 4 * NM.se, d)]; }
      return [Math.max(0, Math.ceil(S.n * (c.p0 - 4 * NM.se))), Math.min(S.n, Math.floor(S.n * (c.p0 + 4 * NM.se)))];
    }
    function nBase(){ return S.sc.n; }
    function nChoices(){ return S.sc.nChoices || [Math.round(S.sc.n / 2), S.sc.n, S.sc.n * 2]; }
    // tab 2: the true p's range is fixed for the study (2.6 SE at its own n), so changing n never moves it
    // the true p may go 2.6 SE (at the study's n) toward Hₐ and stops at p₀ on the other side (2.6 SE both ways for ≠):
    // a true p on H₀'s side of a one sided Hₐ makes H₀ true, so there is no power or Type II error to show. An Hₐ change
    // that leaves the true p on H₀'s side brings it to p₀ (setHa); one already past 2.6 SE toward Hₐ widens the range
    function kFor(ha){ var c = S.sc, seB = Math.sqrt(c.p0 * (1 - c.p0) / nBase()), k = ha === 'greater' ? [0, 2.6] : ha === 'less' ? [2.6, 0] : [2.6, 2.6];
      if(c.kind !== 'mean' && S.pa != null){ if(ha !== 'greater') k[0] = Math.max(k[0], (c.p0 - S.pa) / seB + 1e-9); if(ha !== 'less') k[1] = Math.max(k[1], (S.pa - c.p0) / seB + 1e-9); } return k; }
    function paSide(ha){ var c = S.sc; return c.kind !== 'mean' && S.pa != null && ((ha === 'greater' && S.pa < c.p0) || (ha === 'less' && S.pa > c.p0)); }
    function paRange(){ var c = S.sc, seB = Math.sqrt(c.p0 * (1 - c.p0) / nBase()), k = S.kk || kFor(S.ha); return [Math.max(0.01, M.round(c.p0 - k[0] * seB, 3)), Math.min(0.99, M.round(c.p0 + k[1] * seB, 3))]; }
    function sdAt(p, n){ return Math.sqrt(p * (1 - p) / n); }
    // tab 2's axis at sample size n: the null heap and the true heap anywhere in its range fit, so a drag never zooms
    function axisE(n){
      var c = S.sc, s0 = sdAt(c.p0, n), seB = sdAt(c.p0, nBase()), a = c.p0 - Dr.kL * seB, b = c.p0 + Dr.kR * seB;
      var sdm = Math.max(s0, sdAt(clamp(a, 0.01, 0.99), n), sdAt(clamp(b, 0.01, 0.99), n));
      return [Math.min(c.p0 - 3.7 * s0, a - 3.3 * sdm), Math.max(c.p0 + 3.7 * s0, b + 3.3 * sdm)];
    }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'pv2');
    var tabs = K.tabs({ label: 'What to explore', items: [{ value: 'p', label: 'The p-value', short: 'p-value' }, { value: 'e', label: 'Errors and power', short: 'Power' }], value: 'p', onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'pv2-pick'), pick = el('select', 'pv2-sel');
    pickWrap.innerHTML = '<span class="pv2-pick-k">Study</span>';
    pick.setAttribute('aria-label', 'Study');
    pick.innerHTML = scs.map(function(s){ return '<option value="' + esc(s.id) + '">' + esc(s.short || s.name) + '</option>'; }).join('');
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'pv2-scene');
    sceneBox.innerHTML = '<svg class="pv2-svg" role="img" xmlns="' + NS + '" data-ls-text="keep"><title></title><defs></defs><g class="pv2-back"></g><g class="pv2-heaps"></g><g class="pv2-front"></g><g class="pv2-labs"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), sTitle = svg.querySelector('title'), sDefs = svg.querySelector('defs'), gBack = svg.querySelector('.pv2-back'),
      gHeaps = svg.querySelector('.pv2-heaps'), gFront = svg.querySelector('.pv2-front'), gLabs = svg.querySelector('.pv2-labs');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'pv2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'pv2-acts');
    acts.innerHTML = '<div class="pv2-seg pv2-ha" role="group" aria-label="Alternative hypothesis"><span class="pv2-segk" aria-hidden="true">H<sub>a</sub></span></div>' +
      '<div class="pv2-step" role="group" aria-label="Sample size"><button type="button" class="pv2-sb pv2-nm" aria-label="Smaller sample">−</button><span class="pv2-n"></span><button type="button" class="pv2-sb pv2-np" aria-label="Larger sample">+</button></div>' +
      '<div class="pv2-seg pv2-al" role="group" aria-label="Significance level α"><span class="pv2-segk" aria-hidden="true">α</span>' + [0.01, 0.05, 0.1].map(function(a){ return '<button type="button" class="pv2-b" data-a="' + a + '" aria-pressed="false">' + A2(a) + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="tk2-link pv2-reset">Start over</button>';
    var haBox = acts.querySelector('.pv2-ha'), stepBox = acts.querySelector('.pv2-step'), nLab = acts.querySelector('.pv2-n'), alBox = acts.querySelector('.pv2-al'), bReset = acts.querySelector('.pv2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var ref = el('div', 'pv2-ref');

    function haButtons(){
      var sym = isMean() ? 'μ' : 'p', v0 = isMean() ? S.sc.mu0 : S.sc.p0;
      var h = '<span class="pv2-segk" aria-hidden="true">H<sub>a</sub></span>' + [['greater', '>', 'greater than'], ['two', '≠', 'not equal to'], ['less', '<', 'less than']].map(function(o){
        return '<button type="button" class="pv2-b" data-ha="' + o[0] + '" aria-pressed="' + (S.ha === o[0]) + '" aria-label="' + sym + ' ' + o[2] + ' ' + v0 + '">' + sym + ' ' + o[1] + ' ' + v0 + '</button>'; }).join('');
      if(haBox._h !== h){ haBox._h = h; haBox.innerHTML = h; }
    }
    function pressAll(){
      Array.prototype.forEach.call(haBox.querySelectorAll('[data-ha]'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-ha') === S.ha)); });
      Array.prototype.forEach.call(alBox.querySelectorAll('[data-a]'), function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-a') === S.alpha)); });
      var ch = nChoices();
      stepBox.querySelector('.pv2-nm').disabled = S.n <= ch[0]; stepBox.querySelector('.pv2-np').disabled = S.n >= ch[ch.length - 1];
    }

    /* ---------------------------------------------------- geometry (picture units = CSS px of the scene) */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H || !S.sc) return null;
      var g = { W: W, H: H, phone: W < 600, tab: S.tab };
      g.fs = g.phone ? 12 : 13.5; g.fsT = g.phone ? 11.5 : 12.5;
      g.padX = g.phone ? 10 : 20; g.nameW = g.phone ? 18 : 26;
      g.l = g.padX + g.nameW; g.r = W - g.padX - (g.phone ? 4 : 10);
      g.rulerH = g.phone ? 56 : 64; g.yb = H - g.rulerH;
      g.top = g.phone ? 8 : 14;
      g.rowH = g.phone ? 25 : 27;
      if(S.tab === 'p'){
        g.rowA = g.top + 12; g.rowB = g.rowA + g.rowH; g.yPeak = g.rowB + (g.phone ? 14 : 18);
        var NM = nullOf(S.n); g.NM = NM; g.loU = -4.3; g.hiU = 4.3; g.pdf0 = NM.pdf(0);
        g.X = function(u){ return g.l + (u - g.loU) / (g.hiU - g.loU) * (g.r - g.l); };
        g.Y = function(u){ return g.yb - NM.pdf(u) / g.pdf0 * (g.yb - g.yPeak); };
      } else {
        var sh = (g.yb - g.top) / 2, mkS = function(y0, base){ var s = { y0: y0, base: base }; s.row1 = y0 + 12; s.row2 = s.row1 + g.rowH - 2; s.peak = s.row2 + (g.phone ? 13 : 17); return s; };
        g.sA = mkS(g.top, g.top + sh - 12); g.sB = mkS(g.top + sh + 2, g.yb);
      }
      return g;
    }
    // tab 2 scale in this frame (the axis zooms with the drawn n)
    function scaleE(){
      var n = Math.exp(Dr.ln), ax = axisE(n), g = G;
      g.n = n; g.lo = ax[0]; g.hi = ax[1];
      g.X = function(v){ return g.l + (v - g.lo) / (g.hi - g.lo) * (g.r - g.l); };
      g.V = function(x){ return g.lo + (x - g.l) / (g.r - g.l) * (g.hi - g.lo); };
    }

    /* ---------------------------------------------------- the static picture (on a layout, a tab or a study) */
    var P = {};
    // a pattern's rows start on its base line, so whole tokens rest on the table (or shelf)
    function pat(id, tint, tok, base){
      var w = tok === 'battery' ? 18 : 16;
      var k = G ? clamp(G.W / 760, 1, 1.6) : 1;
      return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + w + '" height="22" y="' + (base / k).toFixed(3) + '"' + (k > 1.01 ? ' patternTransform="scale(' + k.toFixed(3) + ')"' : '') + '><rect class="pv2-pb pv2-' + tint + '" width="' + w + '" height="22"/><g class="pv2-pg pv2-' + tint + '">' + tile(tok) + '</g></pattern>';
    }
    function pid(t, sh){ return 'url(#pv2-' + t + (sh || 'm') + '-' + seed + ')'; }
    function drawStatic(){
      var g = G, tok = S.sc.token || 'ballot';
      svg.setAttribute('class', 'pv2-svg' + (g.phone ? ' is-ph' : ''));
      sDefs.innerHTML = '<linearGradient id="pv2-wall-' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pv2s-w0"/><stop offset="1" class="pv2s-w1"/></linearGradient>' +
        '<linearGradient id="pv2-wood-' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pv2s-c0"/><stop offset="1" class="pv2s-c1"/></linearGradient>' +
        (S.tab === 'p' ? [['m', g.yb]] : [['a', g.sA.base], ['b', g.sB.base]]).map(function(sh){ return ['h0', 'lit', 'tru', 'pow', 'alp'].map(function(t){ return pat('pv2-' + t + sh[0] + '-' + seed, t, tok, sh[1]); }).join(''); }).join('');
      gBack.textContent = ''; gHeaps.textContent = ''; gFront.textContent = ''; gLabs.textContent = ''; P = {};
      mk('rect', 'pv2-wall', { x: 0, y: 0, width: g.W, height: g.H, fill: 'url(#pv2-wall-' + seed + ')' }, gBack);
      // the table (tab 1) or the bottom shelf (tab 2) and the ruler on its front
      mk('rect', 'pv2-shadow', { x: g.l - 6, y: g.yb + 2, width: g.r - g.l + 12, height: 6, rx: 3 }, gBack);
      mk('rect', 'pv2-top', { x: 0, y: g.yb, width: g.W, height: 9, fill: 'url(#pv2-wood-' + seed + ')' }, gBack);
      mk('rect', 'pv2-front', { x: 0, y: g.yb + 9, width: g.W, height: g.H - g.yb - 9 }, gBack);
      mk('rect', 'pv2-ruler', { x: g.l - g.nameW - 4, y: g.yb + 12, width: g.r - g.l + g.nameW + 10, height: g.H - g.yb - 16, rx: 6 }, gBack);
      P.ticks = mk('g', 'pv2-ticks', null, gBack);
      if(S.tab === 'p') staticP(); else staticE();
    }
    // a point every 4 px; every 6 px while the n zoom redraws every path each frame
    function stepPx(){ return TW.ln ? 6 : 4; }
    function heapD(f, a, b, X, base){
      // the area under f from a to b (in the axis's own units), as a closed path on the baseline
      if(!(b > a)) return 'M0 0';
      var n = Math.max(6, Math.ceil((X(b) - X(a)) / stepPx())), d = 'M' + n1(X(a)) + ' ' + n1(base);
      for(var i = 0; i <= n; i++){ var v = a + (b - a) * i / n; d += 'L' + n1(X(v)) + ' ' + n1(f(v)); }
      return d + 'L' + n1(X(b)) + ' ' + n1(base) + 'Z';
    }
    function curveD(f, a, b, X){
      var n = Math.max(8, Math.ceil((X(b) - X(a)) / stepPx())), d = '';
      for(var i = 0; i <= n; i++){ var v = a + (b - a) * i / n; d += (i ? 'L' : 'M') + n1(X(v)) + ' ' + n1(f(v)); }
      return d;
    }
    function niceStep(raw){ var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
    function decs(step){ var s = String(+step.toPrecision(6)); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }

    function staticP(){
      var g = G, NM = g.NM, X = g.X, Y = g.Y;
      P.heap = mk('path', 'pv2-heap', { d: heapD(Y, g.loU, g.hiU, X, g.yb), fill: pid('h0') }, gHeaps);
      P.litR = mk('path', 'pv2-lit', { fill: pid('lit') }, gHeaps);
      P.litL = mk('path', 'pv2-lit', { fill: pid('lit') }, gHeaps);
      P.curve = mk('path', 'pv2-curve is-h0', { d: curveD(Y, g.loU, g.hiU, X) }, gHeaps);
      P.cutR = mk('line', 'pv2-cut', null, gFront); P.cutL = mk('line', 'pv2-cut', null, gFront);
      P.drop = mk('line', 'pv2-drop', null, gFront); P.dropD = mk('circle', 'pv2-dropd', { r: 3 }, gFront);
      // the flag: our sample's result, standing on the table at its value
      P.flag = mk('g', 'pv2-flag', null, gFront);
      P.pole = mk('line', 'pv2-pole', null, P.flag); P.ball = mk('circle', 'pv2-ball', { r: 3.2 }, P.flag);
      P.cloth = mk('rect', 'pv2-cloth', { rx: 6 }, P.flag);
      P.f1 = mk('text', 'pv2-f1', { 'text-anchor': 'middle' }, P.flag); P.f2 = mk('text', 'pv2-f2', { 'text-anchor': 'middle' }, P.flag);
      // labels: the heap's name over its peak, the cutoff, the p-value
      P.h0 = mk('text', 'pv2-lab is-h0', { x: X(0), y: g.rowB + 4.5, 'text-anchor': 'middle' }, gLabs);
      P.h0.textContent = isMean() ? 'If μ = ' + S.sc.mu0 + ' ' + (S.sc.uShort || S.sc.units) : 'If p = ' + S.sc.p0;
      P.cutT = mk('text', 'pv2-lab is-cut', null, gLabs);
      P.pill = mk('g', 'pv2-pill', null, gLabs); P.pillR = mk('rect', null, { height: g.phone ? 22 : 26, rx: g.phone ? 11 : 13 }, P.pill); P.pillT = mk('text', null, { 'text-anchor': 'middle' }, P.pill);
      // the ruler: the statistic's scale and the z (or t) scale under it
      var lo = NM.c + g.loU * NM.se, hi = NM.c + g.hiU * NM.se, st = niceStep((hi - lo) / (g.W < 420 ? 6 : 8)), d = Math.max(isMean() ? 1 : 2, decs(st));
      P.tl = [];
      var y1 = g.yb + (g.phone ? 29 : 32), y2 = g.yb + (g.phone ? 47 : 53);
      for(var v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st){
        var u = (v - NM.c) / NM.se, x = X(u); if(x < g.l + 6 || x > g.r - 2) continue;
        mk('line', 'pv2-tick', { x1: x, y1: g.yb + 12, x2: x, y2: g.yb + 18 }, P.ticks);
        var t = mk('text', 'pv2-tl', { x: x, y: y1, 'text-anchor': 'middle' }, P.ticks); t.textContent = minus((+v.toPrecision(10)).toFixed(d)); P.tl.push(t);
      }
      for(var k = Math.ceil(g.loU); k <= Math.floor(g.hiU); k++){ var zx = X(k); if(zx < g.l + 6) continue; var zt = mk('text', 'pv2-zl', { x: zx, y: y2, 'text-anchor': 'middle' }, P.ticks); zt.textContent = minus(String(k)); P.tl.push(zt); }
      var an = mk('text', 'pv2-an', { x: g.l - 8, y: y1, 'text-anchor': 'end' }, P.ticks); an.textContent = isMean() ? 'x̄' : 'p̂';
      var zn = mk('text', 'pv2-an is-z', { x: g.l - 8, y: y2, 'text-anchor': 'end' }, P.ticks); zn.textContent = isMean() ? 't' : 'z';
      P.names = [an, zn];
    }
    function staticE(){
      var g = G;
      // the upper shelf: a plank on two brackets
      var sA = g.sA;
      mk('rect', 'pv2-plank', { x: g.l - 14, y: sA.base, width: g.r - g.l + 28, height: 8, rx: 2, fill: 'url(#pv2-wood-' + seed + ')' }, gBack);
      [g.l + 16, g.r - 16].forEach(function(bx){ mk('path', 'pv2-bracket', { d: 'M' + n1(bx - 3) + ' ' + n1(sA.base + 8) + 'v14l14 -14z' }, gBack); });
      P.bandR = mk('rect', 'pv2-band', null, gBack); P.bandL = mk('rect', 'pv2-band', null, gBack);
      P.hA = mk('path', 'pv2-heap', { fill: pid('h0', 'a') }, gHeaps);
      P.aR = mk('path', 'pv2-heap', { fill: pid('alp', 'a') }, gHeaps); P.aL = mk('path', 'pv2-heap', { fill: pid('alp', 'a') }, gHeaps);
      P.hB = mk('path', 'pv2-heap', { fill: pid('tru', 'b') }, gHeaps);
      P.pR = mk('path', 'pv2-heap', { fill: pid('pow', 'b') }, gHeaps); P.pL = mk('path', 'pv2-heap', { fill: pid('pow', 'b') }, gHeaps);
      P.cA = mk('path', 'pv2-curve is-h0', null, gHeaps); P.cB = mk('path', 'pv2-curve is-tru', null, gHeaps);
      P.cutR = mk('line', 'pv2-cut is-e', null, gFront); P.cutL = mk('line', 'pv2-cut is-e', null, gFront);
      P.lA = mk('text', 'pv2-lab is-h0', { 'text-anchor': 'middle' }, gLabs); P.lB = mk('text', 'pv2-lab is-tru', { 'text-anchor': 'middle' }, gLabs);
      P.rjR = mk('text', 'pv2-lab is-rej', null, gLabs); P.rjL = mk('text', 'pv2-lab is-rej', null, gLabs);
      P.tA = mk('text', 'pv2-lab is-alp', null, gLabs); P.tP = mk('text', 'pv2-lab is-pow', null, gLabs); P.tB = mk('text', 'pv2-lab is-beta', null, gLabs);
      P.an = mk('text', 'pv2-an', { x: g.l - 8, y: g.yb + (g.phone ? 36 : 40), 'text-anchor': 'end' }, gBack); P.an.textContent = 'p̂'; P.names = [P.an];
      P.tickPool = [];
    }

    /* ---------------------------------------------------- one frame of tab 1: everything from the drawn flag and tails */
    /* Every number is the value of what is DRAWN in this frame (the flag, each lit edge, each cutoff as they stand mid
       animation), computed unrounded; positions are written to 0.0001 px, so a number and its picture agree (review
       round 1: a 0.01 px read back cost the last digit). */
    function q2(v){ return v; }
    function s2(v){ return (Math.round(v * 10000) / 10000).toFixed(4); }
    function U(x){ var g = G; return (x - g.l) / (g.r - g.l) * (g.hiU - g.loU) + g.loU; }
    function litU(){
      var g = G, NM = g.NM, xo = q2(g.X((Dr.obs - NM.c) / NM.se)), uo = U(xo), xm = q2(g.l + g.r - xo), um = U(xm);
      var aR = uo + Dr.k2 * (Math.max(uo, um) - uo), bL = uo - Dr.k2 * (uo - Math.min(uo, um));
      // a tail is lit from the outside in: it always runs on past the axis's end, and its inner edge comes in from the
      // end to its anchor as it lights (so a tail that comes or goes grows or shrinks from the edge of the heap)
      var iR = aR + (1 - Dr.wR) * (Math.max(g.hiU, aR) - aR), iL = bL - (1 - Dr.wL) * (bL - Math.min(g.loU, bL));
      var xR = q2(g.X(clamp(iR, g.loU, g.hiU))), xL = q2(g.X(clamp(iL, g.loU, g.hiU))), xe = q2(g.X(g.hiU)), xs = q2(g.X(g.loU));
      var R = Dr.wR > 0.0005 && xR < xe - 0.005 ? [U(xR), Infinity] : null, L = Dr.wL > 0.0005 && xL > xs + 0.005 ? [-Infinity, U(xL)] : null;
      return { R: R, L: L, uo: uo, xo: xo };
    }
    // the drawn p-value: the share of the heap that is lit (the whole tail when a tail is fully lit); the drawn α: the
    // tail areas past the drawn cutoffs, each as strong as its tail is lit
    function drawnP(){
      var g = G, NM = g.NM, lu = litU(), p = 0;
      if(lu.R) p += NM.cdf(lu.R[1]) - NM.cdf(lu.R[0]);
      if(lu.L) p += NM.cdf(lu.L[1]) - NM.cdf(lu.L[0]);
      // the cutoff sits where each lit tail holds its share of the drawn α (Dr.al): with weights wR and wL the tails
      // past ±z hold (wR + wL) × tail(z) = α, so α never jumps while only Hₐ changes (review round 1)
      var zcv = NM.q(1 - Dr.al / Math.max(0.5, Dr.wR + Dr.wL)), xc = g.X(zcv), uc = zcv, oR = (0.2 + 0.8 * Dr.wR).toFixed(6), oL = (0.2 + 0.8 * Dr.wL).toFixed(6);
      var a = (oR - 0.2) / 0.8 * (1 - NM.cdf(uc)) + (oL - 0.2) / 0.8 * NM.cdf(-uc);
      return { p: Math.max(0, p), lu: lu, stat: lu.uo, alpha: a, xc: xc, xcL: g.X(-zcv), oR: oR, oL: oL };
    }
    // the area under f from a to b with its two ends at exact (0.01 px) positions
    function heapQ(f, a, b, X, base){
      if(!(b > a)) return 'M0 0';
      var xa = q2(X(a)), xb = q2(X(b)), n = Math.max(6, Math.ceil((xb - xa) / stepPx())), d = 'M' + s2(xa) + ' ' + n1(base);
      for(var i = 0; i <= n; i++){ var v = a + (b - a) * i / n; d += 'L' + (i === 0 ? s2(xa) : i === n ? s2(xb) : n1(X(v))) + ' ' + n1(f(v)); }
      return d + 'L' + s2(xb) + ' ' + n1(base) + 'Z';
    }
    function paintP(){
      var g = G, NM = g.NM, X = g.X, Y = g.Y, d = drawnP(), lu = d.lu;
      d.obs = NM.c + lu.uo * NM.se;
      var clipR = lu.R ? [clamp(lu.R[0], g.loU, g.hiU), clamp(lu.R[1], g.loU, g.hiU)] : null, clipL = lu.L ? [clamp(lu.L[0], g.loU, g.hiU), clamp(lu.L[1], g.loU, g.hiU)] : null;
      at(P.litR, { d: clipR ? heapQ(Y, clipR[0], clipR[1], X, g.yb) : 'M0 0' });
      at(P.litL, { d: clipL ? heapQ(Y, clipL[0], clipL[1], X, g.yb) : 'M0 0' });
      // the cutoffs, each as strong as its tail is lit
      var cx = [d.xc, d.xcL];
      at(P.cutR, { x1: s2(cx[0]), y1: g.rowB + 10, x2: s2(cx[0]), y2: g.yb, 'stroke-opacity': d.oR });
      at(P.cutL, { x1: s2(cx[1]), y1: g.rowB + 10, x2: s2(cx[1]), y2: g.yb, 'stroke-opacity': d.oL });
      P.cutR.style.display = Dr.wR > 0.02 ? '' : 'none'; P.cutL.style.display = Dr.wL > 0.02 ? '' : 'none';
      // the cutoff's name beside the line of the side that is lit most, on its outer side, in row B
      var right = Dr.wR >= Dr.wL, ct = 'α = ' + A2(d.alpha), cw = tw(ct, g.fs, 800), cxx = right ? cx[0] + 5 : cx[1] - 5;
      var h0w = tw(P.h0.textContent, g.fs, 900), hx = X(0);
      if(right) cxx = Math.max(cxx, hx + h0w / 2 + 8); else cxx = Math.min(cxx, hx - h0w / 2 - 8);
      if(right && cxx + cw > g.r + 6) cxx = g.r + 6 - cw; if(!right && cxx - cw < g.l - g.nameW) cxx = g.l - g.nameW + cw;
      at(P.cutT, { x: cxx, y: g.rowB + 4.5, 'text-anchor': right ? 'start' : 'end' }); stx(P.cutT, ct);
      // the flag
      var fx = lu.xo, lab1 = (S.sc.flag || 'Our sample') + ' of ' + S.n, ob = NM.c + lu.uo * NM.se, lab2 = (isMean() ? 'x̄ = ' + F(ob, places()) + ' ' + (S.sc.uShort || '') : 'p̂ = ' + F(ob, 3)).trim();
      var f1 = g.phone ? 11.5 : 12.5, f2 = g.phone ? 13 : 14.5, cw2 = Math.max(tw(lab1, f1, 800), tw(lab2, f2, 900)) + (g.phone ? 14 : 20), ch = g.phone ? 36 : 44;
      var ctop = g.yPeak + (g.phone ? 14 : 18), cl = fx + 1.5;
      if(cl + cw2 > g.r + 8) cl = fx - 1.5 - cw2;
      at(P.pole, { x1: s2(fx), y1: ctop - 4, x2: s2(fx), y2: g.yb });
      at(P.ball, { cx: fx, cy: ctop - 6 });
      at(P.cloth, { x: cl, y: ctop, width: cw2, height: ch });
      at(P.f1, { x: cl + cw2 / 2, y: ctop + (g.phone ? 14 : 17) }); stx(P.f1, lab1);
      at(P.f2, { x: cl + cw2 / 2, y: ctop + (g.phone ? 29 : 35) }); stx(P.f2, lab2);
      P.cloth._box = [cl, ctop, cw2, ch];
      // the p-value: a pill over the lit tail (row A), with a thin line down into it when that line meets no label
      var two = Dr.k2 > 0.5 && Dr.wR > 0.5 && Dr.wL > 0.5, pt = 'p-value ' + PX(d.p) + (two ? ' (both tails)' : ''), pwid = tw(pt, g.fs, 900) + (g.phone ? 18 : 24), px;
      if(two) px = X(0);
      else {
        var seg = right ? clipR : clipL;
        if(seg && seg[1] - seg[0] > 0.02){ var xa = X(seg[0]), xb = X(seg[1]); px = right ? Math.min((xa + xb) / 2, xa + 70) : Math.max((xa + xb) / 2, xb - 70); }
        else px = X(right ? Math.min(lu.uo, g.hiU) : Math.max(lu.uo, g.loU)) + (right ? 30 : -30);
      }
      px = clamp(px, g.l - g.nameW + pwid / 2, g.r + 8 - pwid / 2);
      var ph = g.phone ? 22 : 26;
      at(P.pillR, { x: px - pwid / 2, y: g.rowA - ph / 2, width: pwid }); at(P.pillT, { x: px, y: g.rowA + (g.phone ? 4.2 : 5) }); stx(P.pillT, pt);
      // a thin line from the pill down into the lit tail: under the pill, beside any label, the cloth, the pole and the
      // cutoffs (it slides along the pill until it finds a clear way; none only when the lit tail is too thin to reach)
      var dropOK = false, dx = px, dropU = 0;
      if(!two){
        var bx = [P.h0, P.cutT].map(function(t){ var w = tw(t.textContent, g.fs, 900), a = t.getAttribute('text-anchor'), x0 = +t.getAttribute('x'); return a === 'middle' ? [x0 - w / 2, x0 + w / 2] : a === 'end' ? [x0 - w, x0] : [x0, x0 + w]; });
        var cb = P.cloth._box; bx.push([cb[0] - 2, cb[0] + cb[2] + 2]); bx.push([fx - 2, fx + 2]); bx.push([cx[0] - 2, cx[0] + 2]); bx.push([cx[1] - 2, cx[1] + 2]);
        var half = pwid / 2 - 10, clear = function(cand){ var cu = U(cand), lit = (clipR && cu >= clipR[0] && cu <= clipR[1]) || (clipL && cu >= clipL[0] && cu <= clipL[1]);
          return lit && Y(cu) < g.yb - 10 && !bx.some(function(b){ return cand > b[0] - 6 && cand < b[1] + 6; }); };
        // nearest clear spot under the pill; failing that, the nearest clear spot in the lit tail, and the pill slides over it
        for(var k = 0; k <= 2 * (g.r - g.l) && !dropOK; k += 2){
          var cand = px + (k % 4 === 0 ? 1 : -1) * Math.ceil(k / 4) * 2;
          if(cand < g.l || cand > g.r) continue;
          if(clear(cand)){ dropOK = true; dx = cand; dropU = U(cand); }
        }
        if(dropOK && Math.abs(dx - px) > half){
          px = clamp(dx + (dx > px ? half : -half) * 0.6, g.l - g.nameW + pwid / 2, g.r + 8 - pwid / 2);
          if(Math.abs(dx - px) > half) dropOK = false;
          else { at(P.pillR, { x: px - pwid / 2 }); at(P.pillT, { x: px }); }
        }
      }
      var dy = dropOK ? Math.min(g.yb - 6, Y(dropU) + Math.max(6, (g.yb - Y(dropU)) * 0.45)) : 0;
      at(P.drop, { x1: dx, y1: g.rowA + ph / 2, x2: dx, y2: dropOK ? dy : g.rowA + ph / 2 }); P.drop.style.display = dropOK ? '' : 'none';
      at(P.dropD, { cx: dx, cy: dy }); P.dropD.style.display = dropOK ? '' : 'none';
      // tick numbers under the flag's knob give way to it
      (P.tl || []).forEach(function(t){ var on = Math.abs(+t.getAttribute('x') - fx) > tw(t.textContent, g.phone ? 12.5 : 12.5, 700) / 2 + (g.phone ? 19 : 21); t.style.visibility = on ? '' : 'hidden'; });
      (P.names || []).forEach(function(t){ t.style.visibility = fx - g.l > 26 ? '' : 'hidden'; });
      sTitle.textContent = 'A heap of ' + (S.sc.noun || 'samples') + ', every possible sample of ' + S.n + ' if the null hypothesis is true, piled at its result; our result is the flag at ' + lab2 + '; the lit part, as extreme as ours or more in the direction of the alternative, is the p-value ' + PXW(d.p) + '.';
      return d;
    }

    /* ---------------------------------------------------- one frame of tab 2 */
    function drawnE(){
      scaleE();
      // the true p as drawn moves in steps of 0.001 (its label's digits); the cutoffs follow the drawn α and Hₐ's weights
      var g = G, c = S.sc, n = g.n, s0 = sdAt(c.p0, n), pa = M.round(Dr.pa, 3), sA = sdAt(pa, n), N = Ds();
      var zc = N.invNorm(1 - Dr.al / Math.max(0.5, Dr.wR + Dr.wL));
      var hiC = Dr.wR > 0.001 ? c.p0 + zc * s0 : null, loC = Dr.wL > 0.001 ? c.p0 - zc * s0 : null;
      var pR = hiC != null ? 1 - N.normCdf((hiC - pa) / sA) : 0, pL = loC != null ? N.normCdf((loC - pa) / sA) : 0;
      var pow = Dr.wR * pR + Dr.wL * pL, tail = 1 - N.normCdf(zc);
      return { n: n, s0: s0, sA: sA, pa: pa, hi: hiC, lo: loC, xh: hiC != null ? g.X(hiC) : null, xl: loC != null ? g.X(loC) : null, power: pow, beta: 1 - pow, alpha: (Dr.wR + Dr.wL) * tail, tail: tail };
    }
    // H₀ is true for the DRAWN picture when the true p is p₀, or when it sits on H₀'s side of a one sided test as drawn
    // (an Hₐ blend mostly on one side, e.g. Start over from ≠ with the true p below p₀): then every rejection is a Type I
    // error and there is no power or Type II error to name
    function h0True(d){ var p0 = S.sc.p0; return Math.abs(d.pa - p0) < 0.0005 || (Dr.wL < 0.5 && d.pa < p0) || (Dr.wR < 0.5 && d.pa > p0); }
    function paintE(){
      var d = drawnE(), g = G, c = S.sc, X = g.X, sA = g.sA, sB = g.sB, N = Ds();
      var f0 = function(v){ return N.normPdf(v, c.p0, d.s0); }, fA = function(v){ return N.normPdf(v, d.pa, d.sA); };
      var YA = function(v){ return sA.base - f0(v) / f0(c.p0) * (sA.base - sA.peak); }, YB = function(v){ return sB.base - fA(v) / fA(d.pa) * (sB.base - sB.peak); };
      var lo = g.lo, hi = g.hi, eq0 = h0True(d);
      at(P.hA, { d: heapD(YA, lo, hi, X, sA.base) });
      at(P.aR, { d: d.hi != null && d.hi < hi ? heapQ(YA, d.hi, hi, X, sA.base) : 'M0 0' });
      at(P.aL, { d: d.lo != null && d.lo > lo ? heapQ(YA, lo, d.lo, X, sA.base) : 'M0 0' });
      at(P.hB, { d: heapD(YB, lo, hi, X, sB.base) });
      // each tail's part fades with Hₐ's weight on that side; at p₀ the lower heap's rejections are Type I errors (red)
      P.aR.style.opacity = P.pR.style.opacity = P.bandR.style.opacity = Dr.wR.toFixed(3); P.aL.style.opacity = P.pL.style.opacity = P.bandL.style.opacity = Dr.wL.toFixed(3);
      at(P.pR, { fill: pid(eq0 ? 'alp' : 'pow', 'b') }); at(P.pL, { fill: pid(eq0 ? 'alp' : 'pow', 'b') });
      at(P.pR, { d: d.hi != null && d.hi < hi ? heapQ(YB, d.hi, hi, X, sB.base) : 'M0 0' });
      at(P.pL, { d: d.lo != null && d.lo > lo ? heapQ(YB, lo, d.lo, X, sB.base) : 'M0 0' });
      at(P.cA, { d: curveD(YA, lo, hi, X) }); at(P.cB, { d: curveD(YB, lo, hi, X) });
      // the rejection region: a band over both shelves past each cutoff
      var bTop = sA.y0 + 2, bH = sB.base - bTop;
      if(d.hi != null){ var xh = d.xh; at(P.bandR, { x: s2(xh), y: bTop, width: s2(Math.max(0, g.r + 6 - xh)), height: bH }); at(P.cutR, { x1: s2(xh), y1: bTop, x2: s2(xh), y2: sB.base, 'stroke-opacity': (0.2 + 0.8 * Dr.wR).toFixed(6) }); P.bandR.style.display = P.cutR.style.display = ''; }
      else { P.bandR.style.display = P.cutR.style.display = 'none'; }
      if(d.lo != null){ var xl = d.xl; at(P.bandL, { x: g.l - 6, y: bTop, width: s2(Math.max(0, xl - g.l + 6)), height: bH }); at(P.cutL, { x1: s2(xl), y1: bTop, x2: s2(xl), y2: sB.base, 'stroke-opacity': (0.2 + 0.8 * Dr.wL).toFixed(6) }); P.bandL.style.display = P.cutL.style.display = ''; }
      else { P.bandL.style.display = P.cutL.style.display = 'none'; }
      // labels: each heap's name over its peak (row 1), "Reject H₀" at each band's outer end (row 1), the shares beside the cutoff (row 2)
      var fs = g.fs, y1A = sA.row1 + 4.5, y2A = sA.row2 + 4.5, y1B = sB.row1 + 4.5, y2B = sB.row2 + 4.5;
      var tA = 'If p = ' + c.p0, tB = (g.phone ? 'True p = ' : 'If the true p = ') + F(d.pa, 3);
      var wA = tw(tA, fs, 900), wB = tw(tB, fs, 900), cuts = [d.xh, d.xl].filter(function(v){ return v != null; });
      // a heap's name sits over its peak, on the peak's side of every cutoff line (6 px clear of it)
      var place = function(xc, w){
        var lo0 = g.l - g.nameW + w / 2, hi0 = g.r + 6 - w / 2, okAt = function(x){ return x >= lo0 - 0.01 && x <= hi0 + 0.01 && cuts.every(function(cx){ return x - w / 2 >= cx + 6 || x + w / 2 <= cx - 6; }); };
        var cands = [clamp(xc, lo0, hi0)];
        cuts.forEach(function(cx){ cands.push(cx + 6 + w / 2, cx - 6 - w / 2); });
        cands = cands.filter(okAt).sort(function(a, b){ return Math.abs(a - xc) - Math.abs(b - xc); });
        return cands.length ? cands[0] : clamp(xc, lo0, hi0); };
      at(P.lA, { x: place(X(c.p0), wA), y: y1A }); stx(P.lA, tA);
      at(P.lB, { x: place(X(d.pa), wB), y: y1B }); stx(P.lB, tB);
      var rj = g.phone ? 'Reject' : 'Reject H₀';
      at(P.rjR, { x: g.r + 2, y: y1A, 'text-anchor': 'end' }); stx(P.rjR, rj); P.rjR.style.display = d.hi != null ? '' : 'none';
      at(P.rjL, { x: g.l - 2, y: y1A, 'text-anchor': 'start' }); stx(P.rjL, rj); P.rjL.style.display = d.lo != null ? '' : 'none';
      // a band too narrow for its name, or a name that meets the H₀ heap's name, drops it (the other band keeps one)
      [[P.rjR, d.hi], [P.rjL, d.lo]].forEach(function(q){ if(q[1] == null) return; var w = tw(rj, fs, 900), x0 = +q[0].getAttribute('x'), a = q[0] === P.rjR ? [x0 - w, x0] : [x0, x0 + w], ax = +P.lA.getAttribute('x');
        if((q[0] === P.rjR ? a[0] < X(q[1]) + 4 : a[1] > X(q[1]) - 4) || (a[0] < ax + wA / 2 + 6 && a[1] > ax - wA / 2 - 6)) q[0].style.display = 'none'; });
      // the shares: α on the upper shelf, power and β on the lower, beside the cutoff of the side the truth is on
      var both = Dr.wR > 0.5 && Dr.wL > 0.5, side = both ? (d.pa >= c.p0 ? 1 : -1) : Dr.wR >= Dr.wL ? 1 : -1;
      if(side > 0 && d.xh == null) side = -1; if(side < 0 && d.xl == null) side = 1;
      var cx = side > 0 ? d.xh : d.xl;
      // when the truth is p₀, H₀ is true: a rejection is a Type I error (not power) and failing to reject is correct
      var ta = both ? 'α/2 ' + F(d.tail, 3) : 'α ' + A2(d.alpha), tp = (eq0 ? 'Type I ' : 'power ') + F(d.power, 3), tb = (eq0 ? 'correct ' : 'β ') + F(d.beta, 3);
      var wa = tw(ta, fs, 900), wp = tw(tp, fs, 900), wb = tw(tb, fs, 900);
      var xa = side > 0 ? Math.min(cx + 6, g.r + 6 - wa) : Math.max(cx - 6, g.l - g.nameW + wa);
      at(P.tA, { x: xa, y: y2A, 'text-anchor': side > 0 ? 'start' : 'end' }); stx(P.tA, ta);
      var xp = side > 0 ? Math.min(cx + 6, g.r + 6 - wp) : Math.max(cx - 6, g.l - g.nameW + wp);
      at(P.tP, { x: xp, y: y2B, 'text-anchor': side > 0 ? 'start' : 'end', 'class': 'pv2-lab ' + (eq0 ? 'is-alp' : 'is-pow') }); stx(P.tP, tp);
      var xb;
      if(both) xb = clamp(X(c.p0), (side > 0 ? g.l - g.nameW : cx + 10) + wb / 2, (side > 0 ? cx - 10 : g.r + 6) - wb / 2);
      else xb = side > 0 ? Math.max(cx - 6 - wb / 2, g.l - g.nameW + wb / 2) : Math.min(cx + 6 + wb / 2, g.r + 6 - wb / 2);
      at(P.tB, { x: xb, y: y2B, 'text-anchor': 'middle' }); stx(P.tB, tb);
      // the ruler: ticks of p̂ for this frame's zoom (a pool of elements, reused). Its numbers sit low enough to clear the
      // knob (dot bottom yb + 19, number tops yb + 26 / 31), so the number under the true p always shows
      var st = niceStep((hi - lo) / (g.W < 420 ? 5 : 8)), dd = Math.max(2, decs(st)), i = 0, ty = g.yb + (g.phone ? 36 : 40);
      for(var v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st){
        var x = X(v); if(x < g.l + 6 || x > g.r - 2) continue;
        var tk = P.tickPool[i] || (P.tickPool[i] = { l: mk('line', 'pv2-tick', null, P.ticks), t: mk('text', 'pv2-tl', { 'text-anchor': 'middle' }, P.ticks) });
        at(tk.l, { x1: x, y1: g.yb + 12, x2: x, y2: g.yb + 18 }); at(tk.t, { x: x, y: ty }); stx(tk.t, minus((+v.toPrecision(10)).toFixed(dd)));
        tk.l.style.display = ''; tk.t.style.display = ''; i++;
      }
      for(; i < P.tickPool.length; i++){ P.tickPool[i].l.style.display = 'none'; P.tickPool[i].t.style.display = 'none'; }
      sTitle.textContent = 'Two heaps of samples of ' + Math.round(d.n) + ': above, if p = ' + c.p0 + '; below, if the true p is ' + F(d.pa, 3) + '. The band past the cutoff is where we reject the null hypothesis: it holds ' + A2(d.alpha) + ' of the upper heap (Type I error) and ' + F(d.power, 3) + (eq0 ? ' of the lower heap, all Type I errors, since the null hypothesis is true.' : ' of the lower heap (the power).');
      return d;
    }

    /* ---------------------------------------------------- the cause line */
    var settledKey = '';
    function words(d){
      var parts, pre = '', c = S.sc;
      if(S.tab === 'p'){
        var rej = d.p < d.alpha, aT = A2(d.alpha);
        var eqs = G.phone ? ' ' : ' = ';
        parts = [{ t: isMean() ? 'x̄' + eqs + F(d.obs, places()) + ' ' + (c.uShort || '') : 'p̂' + eqs + F(d.obs, 3), role: 'flag', say: isMean() ? 'sample mean ' + F(d.obs, places()) + ' ' + c.units : 'sample proportion ' + F(d.obs, 3) },
          { t: (isMean() ? 't' : 'z') + eqs + nice(d.stat, 2) + (isMean() && !G.phone ? ', df ' + G.NM.df : ''), role: 'ink', say: (isMean() ? 't = ' : 'z = ') + F(d.stat, 2) },
          { t: 'p-value ' + PX(d.p), role: 'p', say: 'p-value ' + PXW(d.p) },
          { t: (rej ? '< ' : '> ') + aT + ': ' + (rej ? 'reject H₀' : 'fail to reject H₀'), role: rej ? 'rej' : 'keep', say: (rej ? 'less than α ' : 'greater than α ') + aT + ': ' + (rej ? 'reject the null hypothesis' : 'fail to reject the null hypothesis') }];
        parts[0].t = parts[0].t.trim();
      } else {
        var eq = Math.abs(d.pa - c.p0) < 0.0005, h0 = h0True(d);
        pre = 'n ' + Math.round(d.n) + ':';
        parts = !eq && h0 ? [{ t: 'true p ' + F(d.pa, 3), role: 'tru', say: 'true p ' + F(d.pa, 3) + ', on the null hypothesis side, so the null hypothesis is true' }, { t: 'rejects ' + F(d.power, 3), role: 'rej', say: 'the test rejects with probability ' + F(d.power, 3) }, { t: 'Type I error', role: 'rej', say: 'each rejection is a Type I error' }]
          : eq ? [{ t: 'true p = p₀', role: 'tru', say: 'the true p is ' + c.p0 + ', so the null hypothesis is true' }, { t: 'rejects ' + A2(d.alpha) + ' = α', role: 'rej', say: 'the test rejects with probability α, ' + A2(d.alpha) }, { t: 'Type I error', role: 'rej', say: 'each rejection is a Type I error' }]
          : [{ t: 'true p ' + F(d.pa, 3), role: 'tru', say: 'true p ' + F(d.pa, 3) }, { t: 'power ' + F(d.power, 3), role: 'pow', say: 'power ' + F(d.power, 3) }, { t: 'β ' + F(d.beta, 3), role: 'beta', say: 'Type II error probability ' + F(d.beta, 3) }];
      }
      if(S.pre && !busy()) { pre = S.pre; }
      var key = pre + '|' + parts.map(function(p){ return p.t; }).join('|');
      if(S.take && !busy()){ var tk = S.take; S.take = null; cause.take(tk); say(tk); settledKey = key; }
      else if(key !== settledKey || (busy() && cause.el.classList.contains('is-take'))){ settledKey = key; cause.set(parts, pre); }
      if(!busy()) say(cause.el.classList.contains('is-take') ? cause.el.textContent : cause.text());
    }

    /* ---------------------------------------------------- animation */
    var raf = 0;
    function busy(){ for(var k in TW) return true; return false; }
    function tween(k, to, dur, ease){
      if(calm() || !dur || Math.abs(Dr[k] - to) < 1e-12){ delete TW[k]; Dr[k] = to; return; }
      TW[k] = { a: Dr[k], b: to, t0: now(), dur: dur, ease: ease || easeIO };
    }
    function kick(){ if(!raf && busy()) raf = requestAnimationFrame(frame); }
    function frame(){
      raf = 0;
      if(S.mode !== 'explore' || !G) return;
      var t = now();
      for(var k in TW){ var w = TW[k], q = w.dur > 0 ? clamp((t - w.t0) / w.dur, 0, 1) : 1; Dr[k] = w.a + (w.b - w.a) * w.ease(q); if(q >= 1){ Dr[k] = w.b; delete TW[k]; } }
      paint();
      if(busy()) kick(); else settled();
    }
    // a takeaway goes as soon as anything moves
    function go(){ if(busy()){ if(cause.el.classList.contains('is-take')){ settledKey = ''; paint(); } kick(); } else { paint(); settled(); } }
    function finish(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } for(var k in TW){ Dr[k] = TW[k].b; delete TW[k]; } }
    function settled(){ if(S.take) paint(); refHtml(); }
    function paint(){
      if(!G) return null;
      var d = S.tab === 'p' ? paintP() : paintE();
      placeKnob(); words(d);
      return d;
    }
    function fade(){ sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); }
    function scrollIn(){ var r = sceneBox.getBoundingClientRect(); if(r.top < 0 || r.bottom > (window.innerHeight || 800)) try{ sceneBox.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }catch(e){} }

    /* ---------------------------------------------------- the main controls: the flag (tab 1), the true p (tab 2) */
    var fromP = null, fromPow = null;
    var oP = { key: 'apstat-p-value-explorer', label: 'Our result', value: 0, min: 0, max: 1, step: 1, chip: false,
      at: function(){ return G && S.tab === 'p' ? [q2(G.X((Dr.obs - G.NM.c) / G.NM.se)), G.yb] : null; },
      pick: function(x){ if(!G || S.tab !== 'p') return null; var u = (x - G.l) / (G.r - G.l) * (G.hiU - G.loU) + G.loU, v = G.NM.c + u * G.NM.se, rg = obsRange();
        return isMean() ? clamp(M.round(v, places()), rg[0], rg[1]) : clamp(Math.round(v * S.n), rg[0], rg[1]); },
      dir: function(){ return 0; },
      valuetext: function(v){ var o = obsOf(v), t = PV.test(scen(v)); return (isMean() ? 'x̄ = ' + F(o, places()) + ' ' + S.sc.units : 'p̂ = ' + F(o, 3) + ' (' + v + ' of ' + S.n + ')') + ', p-value ' + PXW(t.p); },
      onStart: function(){ hideCue(true); if(fromP == null) fromP = PV.test(scen()).p; },
      onInput: function(v){ setObs(v, kP.dragging() ? 0 : 240); tourDid('drag'); },
      onEnd: function(){ endP(); } };
    var kP = K.handle(layer, oP); kP.el.classList.add('pv2-knob');
    var oE = { key: 'apstat-p-value-explorer-true', label: 'The true proportion', value: 0.55, min: 0.01, max: 0.99, step: 0.001, chip: false,
      at: function(){ if(!G || S.tab !== 'e' || G.X == null) return null; return [q2(G.X(M.round(Dr.pa, 3))), G.yb]; },
      pick: function(x){ if(!G || S.tab !== 'e') return null; var rg = paRange(); return clamp(M.round(G.V(x), 3), rg[0], rg[1]); },
      keys: function(v, k, big){ var s = big ? 0.01 : 0.001, rg = paRange(); if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(M.round(v + s, 3), rg[0], rg[1]); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(M.round(v - s, 3), rg[0], rg[1]); if(k === 'PageUp') return clamp(M.round(v + 0.01, 3), rg[0], rg[1]); if(k === 'PageDown') return clamp(M.round(v - 0.01, 3), rg[0], rg[1]); return undefined; },
      dir: function(){ return 0; },
      valuetext: function(v){ var e = PV.errors({ p0: S.sc.p0, n: S.n, ha: S.ha }, S.alpha, v);
        if(Math.abs(v - S.sc.p0) < 0.0005) return 'true p = p₀ = ' + F(v, 3) + ', so the null hypothesis is true: the test rejects with probability α, ' + A2(S.alpha) + ', and each rejection is a Type I error';
        return 'true p = ' + F(v, 3) + ', power ' + F(e.power, 3) + ', Type II error probability ' + F(e.typeII, 3); },
      onStart: function(){ hideCue(true); if(fromPow == null) fromPow = { pa: S.pa, pow: PV.errors({ p0: S.sc.p0, n: S.n, ha: S.ha }, S.alpha, S.pa).power }; },
      onInput: function(v){ S.pa = v; S.pre = ''; tween('pa', v, kE.dragging() ? 0 : 240, easeOut); go(); },
      onEnd: function(){ endE(); } };
    var kE = K.handle(layer, oE); kE.el.classList.add('pv2-knob');
    function scen(v){ var c = S.sc; v = v == null ? S.v : v; return isMean() ? { kind: 'mean', mu0: c.mu0, s: c.s, n: S.n, xbar: v, ha: S.ha } : { kind: 'prop', p0: c.p0, n: S.n, x: v, ha: S.ha }; }
    function knobLimits(){
      var rg = obsRange(), rgE = paRange();
      oP.min = rg[0]; oP.max = rg[1]; oP.step = isMean() ? (S.sc.step || 0.01) : 1;
      oE.min = rgE[0]; oE.max = rgE[1];
      kP.knob.setAttribute('aria-valuemin', String(rg[0])); kP.knob.setAttribute('aria-valuemax', String(rg[1]));
      kE.knob.setAttribute('aria-valuemin', String(rgE[0])); kE.knob.setAttribute('aria-valuemax', String(rgE[1]));
      kP.knob.setAttribute('aria-label', (isMean() ? 'Our sample mean' : 'Our sample proportion') + ': drag along the axis');
      kE.knob.setAttribute('aria-label', 'The true proportion: drag along the axis');
    }
    function placeKnob(){ kP.hide(S.tab !== 'p'); kE.hide(S.tab !== 'e'); kP.place(); kE.place(); if(cue.active()) cue.place(); if(cue2.active()) cue2.place(); }
    function setObs(v, dur){ S.v = v; S.pre = ''; if(!isMean()) S.ph = v / S.n; tween('obs', obsOf(v), dur, easeOut); go(); }
    function endP(){
      var from = fromP; fromP = null; if(from == null) return;
      var t = PV.test(scen()), was = from < S.alpha, is = t.p < S.alpha;
      if(was !== is && !S.took[(is ? 'rej' : 'keep') + S.sc.id]){ S.took[(is ? 'rej' : 'keep') + S.sc.id] = 1; S.take = is ? (E.takeaways || {}).reject || 'Below α: a result this extreme would be rare if H₀ were true. Reject H₀.' : (E.takeaways || {}).keep || 'Above α: not rare enough under H₀ to rule out chance. Fail to reject H₀.'; }
      if(S.take && !busy()) { paint(); settled(); }
    }
    function endE(){
      var from = fromPow; fromPow = null; if(!from) return;
      var e = PV.errors({ p0: S.sc.p0, n: S.n, ha: S.ha }, S.alpha, S.pa), far = Math.abs(S.pa - S.sc.p0) > Math.abs(from.pa - S.sc.p0);
      if(far && Math.abs(S.pa - S.sc.p0) >= 0.0005 && e.power > from.pow + 0.1 && !S.took['far' + S.sc.id]){ S.took['far' + S.sc.id] = 1; S.take = (E.takeaways || {}).far || 'Farther from p₀: the heaps overlap less, so the power grows.'; }
      if(S.take && !busy()) { paint(); settled(); }
    }

    /* ---------------------------------------------------- Hₐ, α, n, Start over, the study, the tab */
    haBox.addEventListener('click', function(e){ var b = e.target.closest('[data-ha]'); if(!b) return; hideCue(true); setHa(b.getAttribute('data-ha')); tourDid('ha'); });
    function setHa(h){
      if(h === S.ha) return;
      var old = PV.test(scen()).p, toP0 = paSide(h);
      S.ha = h; S.pre = ''; pressAll();
      // a one sided Hₐ that leaves the true p on H₀'s side brings it to p₀ (H₀ true there): never power on the wrong side
      if(toP0){ S.pa = S.sc.p0; kE.value(S.pa); if(S.tab === 'e') tween('pa', S.pa, 520); else Dr.pa = S.pa; }
      var NM = nullOf(S.n);
      if(S.tab === 'p'){
        tween('wR', h !== 'less' ? 1 : 0, 520); tween('wL', h !== 'greater' ? 1 : 0, 520); tween('k2', h === 'two' ? 1 : 0, 520);
        if(h === 'two' && !S.took['two' + S.sc.id]){ S.took['two' + S.sc.id] = 1; S.take = (E.takeaways || {}).two || 'Two sided: both tails count, so the p-value is twice one tail.'; }
        S.kk = kFor(h); Dr.kL = S.kk[0]; Dr.kR = S.kk[1]; knobLimits();
        if(calm()) fade();
      } else {
        // tab 2 slides too: the band and the cutoff move to the new side, the ruler widens or narrows for the true p's range
        tween('wR', h !== 'less' ? 1 : 0, 520); tween('wL', h !== 'greater' ? 1 : 0, 520); tween('k2', h === 'two' ? 1 : 0, 520);
        S.kk = kFor(h); tween('kL', S.kk[0], 520); tween('kR', S.kk[1], 520); knobLimits();
        if(calm()) fade();
      }
      void old; scrollIn(); go();
    }
    function setTails(){ var h = S.ha; Dr.wR = h !== 'less' ? 1 : 0; Dr.wL = h !== 'greater' ? 1 : 0; Dr.k2 = h === 'two' ? 1 : 0; Dr.al = S.alpha; S.kk = kFor(h); Dr.kL = S.kk[0]; Dr.kR = S.kk[1]; }
    alBox.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if(!b) return; hideCue(true); setAlpha(+b.getAttribute('data-a')); });
    function setAlpha(a){
      if(a === S.alpha) return;
      var up = a > S.alpha; S.alpha = a; S.pre = ''; pressAll();
      var NM = nullOf(S.n);
      tween('al', a, 450);
      if(S.tab === 'e'){
        // at p₀ H₀ is true: α only changes how often we make a Type I error (no power to gain or lose)
        var z0 = Math.abs(S.pa - S.sc.p0) < 0.0005, k = (up ? 'aUp' : 'aDn') + (z0 ? '0' : '');
        if(!S.took[k + S.sc.id]){ S.took[k + S.sc.id] = 1; S.take = z0 ? (up ? 'H₀ true: a larger α means more Type I errors.' : 'H₀ true: a smaller α means fewer Type I errors.') : up ? (E.takeaways || {}).alphaUp || 'Larger α: more power, but more Type I errors.' : (E.takeaways || {}).alphaDown || 'Smaller α: fewer Type I errors, but less power (more Type II errors).'; } }
      if(calm()) fade();
      scrollIn(); go();
    }
    stepBox.addEventListener('click', function(e){ var b = e.target.closest('.pv2-sb'); if(!b || b.disabled) return; hideCue(true); var ch = nChoices(), up = b.classList.contains('pv2-np');
      var nx = up ? ch.filter(function(v){ return v > S.n; })[0] : ch.filter(function(v){ return v < S.n; }).pop(); if(nx) setN(nx, true); });
    function setN(n, anim){
      if(n === S.n) return;
      var up = n > S.n;
      S.n = n; S.pre = '';
      // our result keeps the proportion last set on the flag (never a count rounded twice), so n there and back gives it back
      if(!isMean()) S.v = Math.round(S.ph * n);
      var rg = obsRange(); S.v = clamp(S.v, rg[0], rg[1]);
      knobLimits(); kP.value(S.v); nLab.textContent = 'n = ' + n; pressAll();
      Dr.obs = obsOf(S.v); setTails();
      if(S.tab === 'e' && anim){
        tween('ln', Math.log(n), 620);
        var z0 = Math.abs(S.pa - S.sc.p0) < 0.0005, k = (up ? 'nUp' : 'nDn') + (z0 ? '0' : '');
        if(!S.took[k + S.sc.id]){ S.took[k + S.sc.id] = 1; S.take = z0 ? 'H₀ true: any n rejects α of the time, and each rejection is a Type I error.' : up ? (E.takeaways || {}).nUp || 'Larger n: narrower heaps that overlap less, so more power.' : (E.takeaways || {}).nDown || 'Smaller n: wider heaps that overlap more, so less power.'; }
        if(calm()) fade();
        scrollIn(); go();
      } else { Dr.ln = Math.log(n); fade(); relayout(true); refHtml(); }
    }
    bReset.addEventListener('click', function(){ hideCue(true); scrollIn(); startOver(); });
    function startOver(){
      var c = S.sc; S.take = null; S.pre = '';
      if(S.n !== c.n){ S.n = c.n; knobLimits(); nLab.textContent = 'n = ' + S.n; Dr.ln = Math.log(S.n); relayout(true); }
      if(S.alpha !== 0.05){ S.alpha = 0.05; }
      // a true p on the study's Hₐ's H₀ side starts its trip from p₀ (no frame shows a blend of one sided power there)
      if(paSide(c.ha)) Dr.pa = c.p0;
      S.ha = c.ha; S.v = isMean() ? c.xbar : c.x; S.ph = isMean() ? null : c.x / c.n; S.pa = defPa(); pressAll(); haButtons();
      S.kk = kFor(S.ha); knobLimits(); kP.value(S.v); kE.value(S.pa);
      tween('obs', obsOf(S.v), 600); tween('wR', S.ha !== 'less' ? 1 : 0, 520); tween('wL', S.ha !== 'greater' ? 1 : 0, 520); tween('k2', S.ha === 'two' ? 1 : 0, 520);
      tween('kL', S.kk[0], 520); tween('kR', S.kk[1], 520);
      tween('al', S.alpha, 450); tween('pa', S.pa, 600); tween('ln', Math.log(S.n), 10);
      if(calm()) fade();
      // paint this first frame now, so the knob (placed above from Dr.pa) and the picture never disagree for a frame
      paint(); go();
    }
    function defPa(){ var c = S.sc; if(isMean()) return S.pa; return M.round(c.p0 + (c.ha === 'less' ? -1 : 1) * 2 * Math.sqrt(c.p0 * (1 - c.p0) / c.n), 3); }
    pick.addEventListener('change', function(){ hideCue(true); setSc(pick.value, true); });
    function setSc(idv, doFade){
      var c = scs.filter(function(s){ return s.id === idv; })[0] || scs[0];
      finish();
      S.sc = c; pick.value = c.id; S.n = c.n; S.ha = c.ha; S.alpha = S.alpha || 0.05; S.v = c.kind === 'mean' ? c.xbar : c.x; S.ph = c.kind === 'mean' ? null : c.x / c.n; S.take = null;
      if(c.kind !== 'mean') S.pa = defPa();
      S.kk = kFor(S.ha);
      knobLimits(); kP.value(S.v); kE.value(S.pa); nLab.textContent = 'n = ' + S.n;
      Dr.obs = obsOf(S.v); Dr.pa = S.pa; Dr.ln = Math.log(S.n); setTails();
      haButtons(); pressAll(); syncPick();
      if(doFade) fade();
      G = null; relayout(true); refHtml();
    }
    function syncPick(){ Array.prototype.forEach.call(pick.options, function(o){ var s = scs.filter(function(x){ return x.id === o.value; })[0]; o.disabled = S.tab === 'e' && s && s.kind === 'mean'; o.textContent = (s.short || s.name) + (o.disabled ? ' (p-value tab)' : ''); }); }
    function setTab(v){
      if(v === S.tab && G && S.tabSet) return;
      S.tabSet = 1;
      finish(); S.take = null; S.pre = '';
      if(v === 'e' && S.sc.kind === 'mean'){ var prop = scs.filter(function(s){ return s.kind !== 'mean'; })[0]; S.tab = v; setSc(prop.id, false); S.pre = 'Power is shown for a proportion:'; }
      S.tab = v; tabs.value(v); syncPick();
      head.purpose(((E.purpose || {})[v]) || (v === 'p' ? 'See how unusual our result is if H₀ is true' : 'See how often a test catches a real difference'));
      haBox.hidden = v !== 'p'; stepBox.hidden = v !== 'e'; alBox.hidden = v !== 'e';
      sceneBox.setAttribute('data-tab', v);
      fade(); G = null; relayout(true); refHtml(); tourDid('tab');
      if(cue.active()) cue.hide(false);
      setTimeout(cueShow, 60);
    }

    /* ---------------------------------------------------- the first visit cue and "Show me how" */
    var cueO = { key: 'apstat-p-value-explorer', text: 'Drag the flag', side: 'left',
      at: function(){ if(!G || S.tab !== 'p') return [0, 0]; var x = G.X((Dr.obs - G.NM.c) / G.NM.se), left = x > G.W / 2; cueO.side = left ? 'left' : 'right'; var b = layer.el.querySelector('.tk2-cue'); if(b) b.className = 'tk2-cue is-' + cueO.side; return [x + (left ? -20 : 20), G.yb - (G.phone ? 26 : 32)]; } };
    var cue = K.cue(layer, cueO);
    // tab 2 has its own one time cue on the true p's knob (only one cue at a time: each shows on its own tab)
    var cue2O = { key: 'apstat-p-value-explorer-true', text: 'Drag the true p', side: 'left',
      at: function(){ if(!G || S.tab !== 'e' || G.X == null) return [0, 0]; var x = G.X(Dr.pa), left = x > G.W / 2; cue2O.side = left ? 'left' : 'right'; var b = layer.el.querySelector('.tk2-cue'); if(b) b.className = 'tk2-cue is-' + cue2O.side; return [x + (left ? -20 : 20), G.yb - (G.phone ? 26 : 32)]; } };
    var cue2 = K.cue(layer, cue2O);
    function hideCue(used){ if(used){ if(S.tab === 'e') S.touchedE = true; else S.touched = true; } if(cue.active()) cue.hide(used); if(cue2.active()) cue2.hide(used); }
    var tour = K.tour({ key: 'apstat-p-value-explorer', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the flag: it is our sample’s result. The heap is every sample we could get if H₀ were true; the lit part, at least as extreme as ours, is the p-value.', target: function(){ return S.tab === 'p' ? kP.knob : tabs.el; } },
      { id: 'ha', text: 'Hₐ picks which way counts as extreme: one tail, or both tails for ≠.', target: function(){ return S.tab === 'p' ? haBox : tabs.el; } },
      { id: 'tab', text: 'Errors and power: the lower heap is the truth. Its share past the cutoff is the power, the chance the test catches it.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);
    sceneBox.addEventListener('pointerdown', function(e){
      // a press on the picture away from the knob grabs it there (the flag or the true heap comes to the finger)
      if(!G || S.mode !== 'explore' || e.target.closest('.tk2-knob') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var r = sceneBox.getBoundingClientRect(), y = (e.clientY - r.top) * (G.H / Math.max(1, r.height));
      var top = S.tab === 'p' ? G.rowB + 10 : G.sB.y0;
      if(y < top || y > G.yb + 22) return;
      hideCue(true); (S.tab === 'p' ? kP : kE).grab(e);
    });

    /* ---------------------------------------------------- layout */
    function relayout(force){
      var g = layout(); if(!g) return;
      var key = g.W + 'x' + g.H + ':' + S.sc.id + ':' + S.tab + ':' + S.n;
      if(!force && G && key === G.key) return;
      g.key = key; G = g;
      stage.classList.toggle('pv2-xs', g.phone);
      svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
      if(S.tab === 'e') scaleE();
      drawStatic(); settledKey = '';
      paint();
      if(busy()) kick();
    }
    /* the picture's height comes from the room left on screen, so the picture, the knob and the cause line show together */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = vw < 600 ? (cause.el.offsetHeight || 70) + 12 : lines.offsetHeight || 120;
      var hh = Math.round(vh - (vw < 600 ? top : Math.min(top, vh * 0.34)) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 300 : 360) : 460, vw < 600 ? 640 : Math.min(820, Math.round(vw * 0.8))) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ relayout(); }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- the reference behind "?" */
    function refHtml(){
      if(!S.sc) return;
      var c = S.sc, t = PV.test(scen()), e = isMean() ? null : PV.errors({ p0: c.p0, n: S.n, ha: S.ha }, S.alpha, S.pa), mean = isMean();
      var sym = mean ? '\\mu' : 'p', v0 = mean ? c.mu0 : c.p0, u = mean ? ' ' + c.units : '';
      var param = mean ? 'the true mean ' + c.measure + ' of all ' + c.pop : 'the true proportion of all ' + c.pop + ' who ' + c.trait;
      var obsT = mean ? F(t.obs, places()) + u : String(+t.obs.toFixed(4)), rej = t.p < S.alpha;
      var side = S.ha === 'greater' ? 'or more' : S.ha === 'less' ? 'or less' : 'or farther from ' + v0 + u + ' in either direction';
      var x = '<p class="pv2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      x += '<h3>What you are looking at</h3><p><b>The study.</b> ' + esc(c.story || '') + ' ' + tx('$H_0: ' + sym + ' = ' + v0 + '$, $H_a: ' + sym + ' ' + PV.HA_TEX[S.ha] + ' ' + v0 + '$') + ', with ' + tx('$\\alpha = ' + A2(S.alpha) + '$') + '.</p>';
      x += '<p><b>The heap</b> is every sample of ' + S.n + ' we could get if ' + tx('$H_0$') + ' were true, each ' + esc(c.tokenWord || 'token') + ' standing for many samples, piled at its ' + (mean ? 'sample mean' : 'sample proportion') + ': the null distribution, ' + (mean ? 'the ' + tx('$t$') + ' distribution with ' + tx('$df = n - 1 = ' + (S.n - 1) + '$') + ' for ' + tx('$t = \\frac{\\bar{x} - \\mu_0}{s/\\sqrt{n}}$') + ', drawn on the ' + tx('$\\bar{x}$') + ' scale' : 'the normal model with mean ' + tx('$p_0 = ' + c.p0 + '$') + ' and SD ' + tx('$\\sqrt{p_0(1 - p_0)/n} = ' + F(t.se, 4) + '$')) + '. Its height at each value shows how often that result comes up by chance. <b>The flag</b> is our sample’s result.</p>';
      x += '<h3>The p-value</h3><p>The lit part of the heap is every sample at least as extreme as ours in the direction ' + tx('$H_a$') + ' names (' + (S.ha === 'two' ? 'both tails, beyond ours and its mirror image on the other side' : S.ha === 'greater' ? 'the right tail' : 'the left tail') + '). Its share of the whole heap is the p-value, ' + PXW(t.p) + '. <b>In context:</b> assuming ' + esc(param) + ' is ' + v0 + u + ', there is ' + probA(t.p) + ' of getting a sample ' + (mean ? 'mean' : 'proportion') + ' of ' + obsT + ' ' + side + ' by chance in a random sample of ' + S.n + '.</p>';
      x += '<p>A p-value is <b>not</b> the probability that ' + tx('$H_0$') + ' is true: it is computed assuming ' + tx('$H_0$') + ' is true. A two sided test counts both tails, so its p-value is twice the area of the tail beyond our result. A very small p-value (shown as < 0.0001) lights a tail too thin to see.</p>';
      x += '<p><b>Decide and conclude.</b> Because the p-value ' + (t.p < 0.00005 ? '(less than 0.0001)' : t.p > 0.99995 ? '(greater than 0.9999)' : 'of ' + PX(t.p)) + ' is ' + (rej ? 'less' : 'greater') + ' than ' + tx('$\\alpha = ' + A2(S.alpha) + '$') + ', we ' + (rej ? 'reject' : 'fail to reject') + ' ' + tx('$H_0$') + '. There ' + (rej ? 'is' : 'is not') + ' convincing evidence that ' + esc(param) + ' is ' + PV.HA_WORD[S.ha] + ' ' + v0 + u + '. Failing to reject never proves ' + tx('$H_0$') + '.</p>';
      if(!mean){
        var eq0 = Math.abs(S.pa - c.p0) < 0.0005;
        x += '<h3>Errors and power</h3><p>The upper heap is ' + tx('$\\hat{p}$') + ' if ' + tx('$H_0$') + ' is true (' + tx('$p = ' + c.p0 + '$') + '); the lower heap is ' + tx('$\\hat{p}$') + ' if the true proportion is ' + F(S.pa, 3) + ' (SD ' + tx('$\\sqrt{p(1 - p)/n} = ' + F(e.sdA, 4) + '$') + '). The red band past the cutoff is where a sample makes us reject ' + tx('$H_0$') + ' (its p-value is below α).</p><ul class="pv2-list">' +
          '<li><b>Type I error</b> (red, probability ' + tx('$\\alpha = ' + A2(S.alpha) + '$') + '): a Type I error would occur if ' + esc(param.replace(/^the true/, 'the true')) + ' is ' + c.p0 + ' but we find convincing evidence that it is ' + PV.HA_WORD[S.ha] + ' ' + c.p0 + '.</li>' +
          (eq0 ? '<li><b>Right now the truth is ' + tx('$p_0$') + '</b>, so ' + tx('$H_0$') + ' is true: there is no Type II error and no power to speak of. The lower heap’s share in the band (red, ' + F(e.power, 3) + ' = α) is the chance of a Type I error; its share outside the band (' + F(e.typeII, 3) + ' = 1 − α) is the chance of correctly failing to reject. Drag the true p away from ' + c.p0 + ' to see power and Type II errors.</li></ul>'
          : '<li><b>Type II error</b> (orange, ' + tx('$\\beta$') + ' = ' + F(e.typeII, 3) + '): the true proportion is ' + F(S.pa, 3) + ', but the sample lands short of the cutoff and we fail to find convincing evidence.</li>' +
          '<li><b>Power</b> (green, ' + tx('$1 - \\beta$') + ' = ' + F(e.power, 3) + '): the probability of rejecting ' + tx('$H_0$') + ' when the true proportion is ' + F(S.pa, 3) + '.</li></ul>') +
          '<p><b>More power</b> comes from a larger sample (narrower heaps that overlap less), a larger α (the cutoff moves toward ' + tx('$p_0$') + '), or a true value farther from ' + tx('$p_0$') + ' in the direction of ' + tx('$H_a$') + '. A smaller α means fewer Type I errors but more Type II errors. When the true p equals ' + tx('$p_0$') + ', ' + tx('$H_0$') + ' is true: the test still rejects a share α of the time, and each rejection is a Type I error (that rate is α, not power).' + (S.ha === 'two' ? ' With a two sided ' + tx('$H_a$') + ' the band has two parts, each holding α/2 of the upper heap; the power counts the lower heap in both parts.' : '') + '</p>';
        x += '<div class="table-wrap" tabindex="0" role="region" aria-label="Decision against the truth"><table class="ls-tbl pv-2x2"><caption>Decision against the truth</caption><thead><tr><th scope="col"><span class="sr-only">Decision</span></th><th scope="col">' + tx('$H_0$') + ' true (p = ' + c.p0 + ')</th><th scope="col">' + (eq0 ? 'Truth now: p = ' + c.p0 + ' (H₀ true)' : 'Truth: p = ' + F(S.pa, 3)) + '</th></tr></thead><tbody>' +
          '<tr><th scope="row">Reject ' + tx('$H_0$') + '</th><td class="is-alpha"><b>Type I error</b><span>α = ' + A2(S.alpha) + '</span></td>' + (eq0 ? '<td class="is-alpha"><b>Type I error</b><span>' + F(e.power, 3) + ' = α</span></td>' : '<td class="is-power"><b>Correct</b><span>power ' + F(e.power, 3) + '</span></td>') + '</tr>' +
          '<tr><th scope="row">Fail to reject</th><td class="is-ok"><b>Correct</b><span>1 − α = ' + A2(1 - S.alpha) + '</span></td>' + (eq0 ? '<td class="is-ok"><b>Correct</b><span>' + F(e.typeII, 3) + ' = 1 − α</span></td>' : '<td class="is-beta"><b>Type II error</b><span>β = ' + F(e.typeII, 3) + '</span></td>') + '</tr></tbody></table></div>';
      } else x += '<h3>Errors and power</h3><p>The Errors and power tab shows a test about a proportion, as in topic 3.8.</p>';
      x += '<h3>Every number</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Every number"><table class="ls-tbl pv-ntbl"><tbody>';
      if(mean){
        x += '<tr><th scope="row">' + tx('$\\bar{x}$, $s$, $n$') + '</th><td>' + F(S.v, places()) + ', ' + F(c.s, places()) + ', ' + S.n + '</td></tr>' +
          '<tr><th scope="row">SE</th><td>' + tx('$s/\\sqrt{n} = ' + F(c.s, places()) + '/\\sqrt{' + S.n + '} = ' + F(t.se, 4) + '$') + '</td></tr>' +
          '<tr><th scope="row">' + tx('$t$, df') + '</th><td>' + tx('$t = \\frac{' + F(S.v, places()) + ' - ' + c.mu0 + '}{' + F(t.se, 4) + '} = ' + minus(F(t.stat, 2)) + '$, $df = ' + t.df + '$') + '</td></tr>' +
          '<tr><th scope="row">p-value</th><td>' + PX(t.p) + '</td></tr><tr><th scope="row">' + tx('$t^*$') + '</th><td>' + F(PV.crit('t', S.alpha, S.ha, t.df), 3) + (S.ha === 'two' ? ' (two sided)' : '') + '</td></tr>';
      } else {
        var cut = [e.cuts.lo, e.cuts.hi].filter(function(v){ return v != null; }).map(function(v){ return F(v, 4); }).join(' and ');
        x += '<tr><th scope="row">' + tx('$\\hat{p}$') + '</th><td>' + S.v + '/' + S.n + ' = ' + F(t.obs, 4) + '</td></tr>' +
          '<tr><th scope="row">SE</th><td>' + tx('$\\sqrt{p_0(1 - p_0)/n} = ' + F(t.se, 4) + '$') + '</td></tr>' +
          '<tr><th scope="row">' + tx('$z$') + '</th><td>' + tx('$\\frac{' + F(t.obs, 4) + ' - ' + c.p0 + '}{' + F(t.se, 4) + '} = ' + minus(F(t.stat, 2)) + '$') + '</td></tr>' +
          '<tr><th scope="row">p-value</th><td>' + PX(t.p) + ' (Table A with z = ' + minus(F(t.stat, 2)) + ': ' + P4(tableP(t.stat)) + ')</td></tr>' +
          '<tr><th scope="row">' + tx('$z^*$') + ', cutoff</th><td>' + F(e.zStar, 3) + '; ' + tx('$\\hat{p}$') + ' beyond ' + cut + '</td></tr>' +
          '<tr><th scope="row">Power</th><td>at true p = ' + F(S.pa, 3) + ': ' + F(e.power, 4) + '</td></tr>';
      }
      x += '</tbody></table></div>';
      // settings: forgiving typed input, n, α and Hₐ
      x += '<h3>More settings</h3><div class="pv2-set"><label for="pv2-o-' + seed + '">' + (mean ? 'Our sample mean (' + esc(c.units) + ')' : 'Our result (a count out of ' + S.n + ', a proportion or a percent)') + '</label><input type="text" id="pv2-o-' + seed + '" class="pv2-type" inputmode="decimal" autocomplete="off" spellcheck="false" value="' + (mean ? F(S.v, places()) : S.v) + '"></div>';
      x += '<div class="pv2-set"><label for="pv2-n-' + seed + '">Sample size n</label><input type="text" id="pv2-n-' + seed + '" class="pv2-type" inputmode="numeric" autocomplete="off" spellcheck="false" value="' + S.n + '"></div>';
      x += '<div class="pv2-set" role="group" aria-label="Significance level α"><span class="pv2-setk">Significance level α</span>' + [0.01, 0.05, 0.1].map(function(a){ return '<button type="button" class="tk2-btn pv2-ra" data-a="' + a + '" aria-pressed="' + (a === S.alpha) + '">' + A2(a) + '</button>'; }).join('') + '</div>';
      x += '<div class="pv2-set" role="group" aria-label="Alternative hypothesis"><span class="pv2-setk">' + tx('$H_a$') + '</span>' + [['greater', '>'], ['two', '≠'], ['less', '<']].map(function(o){ return '<button type="button" class="tk2-btn pv2-rh" data-ha="' + o[0] + '" aria-pressed="' + (o[0] === S.ha) + '">' + (mean ? 'μ' : 'p') + ' ' + o[1] + ' ' + v0 + '</button>'; }).join('') + '</div>';
      x += '<h3>Keys</h3><p>The knob on the flag (or under the lower heap): left and right arrows move it one step (' + (mean ? F(c.step || 0.01, 2) + ' ' + esc(c.units) : 'one ' + esc((c.unit || 'person').replace(/s$/, '')) + ' in tab 1, 0.001 in tab 2') + '), Shift or Page Up and Down ten, Home and End to the ends. A press anywhere on the heaps moves it there.</p>';
      x += '<div class="pv2-about">' + (data.intro || '') + '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + tx(data.howItWorks || '') + '</div>';
      if(ref._h !== x){ ref._h = x; ref.innerHTML = x; bindRef(); }
    }
    function tableP(z){ var l = Ds().tableRoute('normal', z); return S.ha === 'less' ? l : S.ha === 'greater' ? 1 - l : Math.min(1, 2 * Math.min(l, 1 - l)); }
    // forgiving: "214", "0.535", ".535", "53.5%", "53.5 %", "214/400", "9.6 h", "9,6"
    function parseObs(s){
      var str = String(s).trim().replace(',', '.').replace(/\s+/g, ''), m;
      if(isMean()){ var v = parseFloat(str.replace(/[^0-9.\-−]/g, '').replace('−', '-')); return isFinite(v) ? v : null; }
      if((m = /^(\d+)\/(\d+)$/.exec(str))) return +m[2] === S.n ? +m[1] : Math.round(+m[1] / +m[2] * S.n);
      if(/%$/.test(str)){ var pc = parseFloat(str); return isFinite(pc) ? Math.round(pc / 100 * S.n) : null; }
      var x = parseFloat(str); if(!isFinite(x)) return null;
      return x <= 1 && str.indexOf('.') >= 0 ? Math.round(x * S.n) : Math.round(x);
    }
    function bindRef(){
      var hw = ref.querySelector('[data-how]'); if(hw) hw.addEventListener('click', function(){ startTour(); });
      var o = ref.querySelector('#pv2-o-' + seed), nI = ref.querySelector('#pv2-n-' + seed);
      if(o){ var typed = function(){ var v = parseObs(o.value), rg = obsRange(); if(v == null){ o.value = isMean() ? F(S.v, places()) : String(S.v); return; } hideCue(true); v = isMean() ? clamp(M.round(v, places()), rg[0], rg[1]) : clamp(v, rg[0], rg[1]); fromP = PV.test(scen()).p; kP.value(v); setObs(v, 420); endP(); o.value = isMean() ? F(v, places()) : String(v); };
        o.addEventListener('change', typed); o.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); typed(); } }); }
      if(nI){ var typedN = function(){ var v = parseInt(String(nI.value).replace(/[^0-9]/g, ''), 10); if(!isFinite(v)){ nI.value = String(S.n); return; } var lim = nLimits(); v = clamp(v, lim[0], lim[1]); hideCue(true); setN(v, false); nI.value = String(v); };
        nI.addEventListener('change', typedN); nI.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); typedN(); } }); }
      Array.prototype.forEach.call(ref.querySelectorAll('.pv2-ra'), function(b){ b.addEventListener('click', function(){ setAlpha(+b.getAttribute('data-a')); refHtml(); focusRef('.pv2-ra[data-a="' + b.getAttribute('data-a') + '"]'); }); });
      Array.prototype.forEach.call(ref.querySelectorAll('.pv2-rh'), function(b){ b.addEventListener('click', function(){ setHa(b.getAttribute('data-ha')); refHtml(); focusRef('.pv2-rh[data-ha="' + b.getAttribute('data-ha') + '"]'); }); });
    }
    function focusRef(sel){ var nb = ref.querySelector(sel); if(nb) try{ nb.focus(); }catch(e){} }
    // large counts for a proportion (n p₀ and n(1 − p₀) at least 10); a mean from 5 to 200
    function nLimits(){ var c = S.sc; if(isMean()) return [5, 200]; return [Math.ceil(10 / Math.min(c.p0, 1 - c.p0)), 2000]; }

    function boot(){
      setSc(scs[0].id, false); setTab('p');
      fitHeight(); relayout(true);
      setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60);
    }
    function cueShow(){
      if(S.mode !== 'explore' || !G || cue.active() || cue2.active() || tour.active()) return;
      if(S.tab === 'e'){ if(!S.touchedE) cue2.show(); return; }
      if(S.touched) return;
      try{ if(localStorage.getItem('tk2c:' + cueO.key)) return; }catch(e){}
      cue.show();
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ finish(); if(G) paint(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    if(!scs.length) return { kit2: function(){ return { stage: el('p', 'bt-small', 'The explore studies arrive with their unit.'), ref: null }; }, plain: function(){}, shown: function(){}, _t: {} };
    return {
      kit2: function(){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown,
      // for the sweep test only: window.ApStatPValueExplorer when the test sets window.LevlToolTest before the page loads
      _t: { S: S, Dr: Dr, P: function(){ return P; }, G: function(){ return G; }, busy: busy, finish: function(){ finish(); paint(); settled(); }, drawnP: function(){ return drawnP(); }, drawnE: function(){ return drawnE(); },
        setSc: function(id){ setSc(id, true); }, setTab: function(v){ tabs.value(v); setTab(v); }, setHa: setHa, setAlpha: setAlpha, setN: function(n){ setN(n, true); }, typeN: function(n){ setN(n, false); },
        obs: function(v){ fromP = PV.test(scen()).p; kP.value(v); setObs(v, 240); endP(); }, pa: function(v){ oE.onStart(); kE.value(v, true); oE.onEnd(); },
        reset: function(){ bReset.click(); }, cause: cause, cue: cue, cue2: cue2, tour: tour, kP: kP, kE: kE, obsRange: obsRange, paRange: paRange, relayout: relayout,
        go: function(m){ var b = document.querySelector('.bt-mode[data-m="' + m + '"]'); if(b) b.click(); } }
    };
  }

  /* ================================================================ QUIZ */
  function fit(box, draw){
    var w0 = 0, h0 = 0, pending = false;
    function go(){ pending = false; var w = Math.round(box.clientWidth), h = Math.round(box.clientHeight); if(w < 50 || h < 50) return; if(w === w0 && h === h0) return; w0 = w; h0 = h; draw(w, h); }
    function later(){ if(pending) return; pending = true; (window.requestAnimationFrame || setTimeout)(go); }
    if(window.ResizeObserver) new ResizeObserver(later).observe(box);
    window.addEventListener('resize', later);
    later();
    return { redraw: function(){ if(w0) draw(w0, h0); }, size: function(){ return [w0, h0]; }, force: function(){ w0 = 0; later(); } };
  }
  /* The drill's figure: the problem's null distribution, filled in as the
     steps are answered (the shading after the tail step, the p-value after
     the p step; for errors, the two curves after the power step). */
  function quizFigure(host, p, api){
    var fg = p.fig;
    if(!fg) return;
    var box = el('div', 'pv-qfig'), svgId = 'pvq' + (++uid);
    box.innerHTML = '<svg class="pv-svg" role="img" aria-labelledby="' + svgId + '-t"><title id="' + svgId + '-t"></title><g class="pv-layer"></g></svg>';
    host.appendChild(box);
    var svg = box.querySelector('svg'), layer = box.querySelector('.pv-layer'), title = box.querySelector('title');
    var state = { shade: false, showP: false, cut: false, power: false, yours: null };
    function draw(w, h){
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('width', w); svg.setAttribute('height', h);
      if(fg.kind === 'errors'){
        if(state.power){ var r = eFigure({ W: w, H: h, p0: fg.p0, n: fg.n, ha: fg.ha, alpha: fg.alpha, pa: fg.pa }, svgId); layer.innerHTML = r.svg; title.textContent = 'Null and true sampling distributions with the rejection region'; }
        else { var r0 = pFigure({ kind: 'prop', p0: fg.p0, n: fg.n, x: Math.round(fg.p0 * fg.n), ha: fg.ha, alpha: fg.alpha, W: w, H: h, cut: state.cut, noZ: true, noObs: true }, svgId); layer.innerHTML = r0.svg; title.textContent = 'Null distribution with the α cutoff'; }
        return;
      }
      var v = { W: w, H: h, shade: state.shade, showP: state.showP, cut: state.cut }; for(var k in fg) v[k] = fg[k];
      var rr = pFigure(v, svgId), extra = '';
      // The student's test statistic, as a dashed line where it would put the observed value.
      if(state.yours && rr.nm && rr.G){
        var Y = state.yours, G = rr.G, nm = rr.nm, xv = null;
        if(Y.key === 'z' || Y.key === 't') xv = nm.center + Y.v * nm.se;
        if(Y.key === 'se') xv = nm.center + (nm.obs - nm.center) / Y.v * nm.se; // the observed value's z with their SE
        if(xv != null && isFinite(xv)){
          var inside = xv > G.lo && xv < G.hi, px = G.sx(Math.max(G.lo, Math.min(G.hi, xv)));
          if(inside) extra += '<line class="stat-yours" x1="' + f2(px) + '" y1="' + f2(G.t + 28) + '" x2="' + f2(px) + '" y2="' + f2(G.b) + '"/>';
          extra += svgText(Math.max(50, Math.min(G.W - 50, px)), G.t + 20, 'yours: ' + (Y.key === 'se' ? 'z = ' + F((nm.obs - nm.center) / Y.v, 2) : Y.key + ' = ' + F(Y.v, 2)) + (inside ? '' : (xv > G.hi ? ' →' : ' ←')), 'stat-yours-t', 'middle');
        } else extra += svgText(G.W - 8, G.t + 4, 'Yours: ' + F(Y.v, Y.key === 'df' ? 0 : 4), 'stat-yours-t', 'end');
      }
      layer.innerHTML = rr.svg + extra;
      title.textContent = 'Null distribution with the observed value' + (state.shade ? ' and the p-value shaded' : '');
    }
    var sized = fit(box, draw);
    api.pvFig = { set: function(k){ state[k] = true; state.yours = null; sized.redraw(); }, yours: function(y){ state.yours = y; sized.redraw(); } };
  }

  // One method hint per step, in this problem's numbers.
  function methodOf(s, p){
    var fg = p.fig || {}, tl = fg.ha === 'two' ? 'both tails (double one tail)' : fg.ha === 'greater' ? 'the right tail' : 'the left tail';
    var H = {
      tail: 'Read the alternative hypothesis: ">" is the right tail, "<" the left tail, "≠" both tails.',
      se: tx('Use the null value, not $\\hat{p}$: $\\text{SE} = \\sqrt{\\frac{p_0(1 - p_0)}{n}}$ with $p_0 = ' + fg.p0 + '$ and $n = ' + fg.n + '$.'),
      z: tx('$z = \\frac{\\hat{p} - p_0}{\\text{SE}}$: statistic minus null value, over the SE from step 1. Your z is the dashed line.'),
      t: tx('$t = \\frac{\\bar{x} - \\mu_0}{s/\\sqrt{n}}$: statistic minus null value, over the standard error. Your t is the dashed line.'),
      df: tx('One sample mean: $df = n - 1$.'),
      p: 'The p-value is the shaded area beyond the observed value: ' + tl + ' of the null distribution.',
      decide: 'Reject the null hypothesis only when the p-value is less than α.',
      conclude: tx('Evidence language, $H_a$ in context, about the population parameter.'),
      shade: 'The p-value is the area as extreme as the dot or more, in the direction of the alternative.',
      meaning: 'A p-value assumes the null hypothesis is true and asks how often a result this extreme or more would happen by chance.',
      sides: 'A two-sided test counts both tails, so its p-value is twice the area of the tail beyond the observed value.',
      which: 'Rejecting can only be a Type I error; failing to reject can only be a Type II error.',
      typeI: 'A Type I error rejects a null hypothesis that is true. Put that in the words of this study.',
      pI: 'The chance of a Type I error is the significance level α, set before the data.',
      power: 'Power and the probability of a Type II error add to 1: power = 1 − β.',
      increase: 'Power grows with a larger sample, a larger α, or a true value farther from the null.'
    };
    return H[s.key] || null;
  }

  function boot(){
    T.mount(SLUG, function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, { slug: SLUG,
        explore: function(pane){ ex = explore2(pane, data); if(window.LevlToolTest) window.ApStatPValueExplorer = ex._t; },
        quiz: function(pane){
          T.drill(pane, data, {
            slug: SLUG, noun: 'test', newLabel: 'New problem',
            types: [{ value: 'pvalue', label: 'A z test, step by step' }, { value: 'tmean', label: 'A t test for a mean' }, { value: 'meaning', label: 'What a p-value says' }, { value: 'errors', label: 'Errors and power' }],
            typeLabel: 'Problem type',
            generate: function(r, c, t){ return texify(PV.generate(r, c, t)); },
            extra: quizFigure,
            onStep: function(s, right, api){
              if(!api.pvFig) return;
              if(s.key === 'tail' || s.key === 't' || s.key === 'shade'){ api.pvFig.set('shade'); }
              if(s.key === 'meaning'){ api.pvFig.set('showP'); }
              if(s.key === 'p'){ api.pvFig.set('shade'); api.pvFig.set('showP'); api.pvFig.set('cut'); }
              if(s.key === 'pI') api.pvFig.set('cut');
              if(s.key === 'power') api.pvFig.set('power');
            },
            onTry: function(s, t, api){ if(api.pvFig && !t.right && s.kind === 'num' && isFinite(t.value)) api.pvFig.yours({ key: s.key, v: t.value }); },
            method: methodOf
          });
        },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      // Without the frame (no Tool Studio, or no kit) the stage still works on its own, above Test yourself.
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
