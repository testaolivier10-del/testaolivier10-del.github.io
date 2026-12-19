/* Distribution areas (simulator; docs/apstat-spec.md section 6). OWNED BY THIS TOOL
   ONLY. The model is ApStatMath.distributionAreas (statistics/assets/tools/math/
   distribution-areas.js); every area and number comes from ApStatDist through
   it; math text is ApStatTex; the frame is ApStatTools.modes on the Tool
   Studio. Styles: distribution-areas.css.

   Explore, two distributions:
     Explore (tools v2) is explore2 below: the Normal and Binomial tabs on
     the shared kit (docs/tools-v2-stat-distribution-areas-brief.md).

   Test yourself: ApStatTools.drill on distributionAreas.generate (a normal
   area, a boundary from an area, a binomial event in words, the empirical
   rule against the exact area); the figure on the stage fills in as the
   steps are answered. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath;
  if(!T || !M || !M.distributionAreas) return;
  var DA = M.distributionAreas, esc = T.esc, SLUG = 'distribution-areas';
  var uid = 0;
  function D(){ return window.ApStatDist; }
  function TX(){ return window.ApStatTex; }
  function tx(s){ return TX() ? TX().html(String(s), { wrap: true }) : esc(s); }
  function F(x, d){ return T.F(x, d); }
  function P4(p){ return p < 0.00005 ? '< 0.0001' : p > 0.99995 ? '> 0.9999' : DA.P4(p); }
  function cap1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function EQ(p){ var t = P4(p); return /^[<>]/.test(t) ? t : '= ' + t; }
  // A percent that never shows 100.0% for 0.9996 or 0.0% for 0.0004.
  function PCT(p){ var x = p * 100; if(x >= 99.995) return 'more than 99.99'; if(x <= 0.005) return 'less than 0.01'; return x < 1 || x > 99 ? F(x, 2) : F(x, 1); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }

  /* ================================================================ drawing */
  function frame(cfg){
    var p = cfg.pad, iw = cfg.W - p.l - p.r, ih = cfg.H - p.t - p.b;
    return { W: cfg.W, H: cfg.H, l: p.l, r: cfg.W - p.r, t: p.t, b: cfg.H - p.b, lo: cfg.lo, hi: cfg.hi, ymax: cfg.ymax,
      sx: function(v){ return p.l + (v - cfg.lo) / (cfg.hi - cfg.lo) * iw; },
      sy: function(v){ return p.t + ih - v / cfg.ymax * ih; },
      ix: function(px){ return cfg.lo + (px - p.l) / iw * (cfg.hi - cfg.lo); } };
  }
  function f2(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function curvePath(f, G, a, b, n){
    a = a == null ? G.lo : Math.max(G.lo, a); b = b == null ? G.hi : Math.min(G.hi, b); n = n || 160;
    var d = ''; for(var i = 0; i <= n; i++){ var x = a + (b - a) * i / n; d += (i ? 'L' : 'M') + f2(G.sx(x)) + ' ' + f2(G.sy(Math.min(G.ymax * 1.02, f(x)))); }
    return d;
  }
  function areaPath(f, G, a, b){
    a = Math.max(G.lo, a); b = Math.min(G.hi, b);
    if(!(b > a)) return '';
    return 'M' + f2(G.sx(a)) + ' ' + f2(G.sy(0)) + curvePath(f, G, a, b, Math.max(8, Math.round(140 * (b - a) / (G.hi - G.lo)))).replace(/^M/, 'L') + 'L' + f2(G.sx(b)) + ' ' + f2(G.sy(0)) + 'Z';
  }
  function niceStep(raw){ var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function ticks(a, b, n){ var s = niceStep((b - a) / n), out = []; for(var v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(+v.toPrecision(10)); return { list: out, step: s }; }
  function decs(step){ var s = String(+step.toPrecision(6)); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }
  function minus(s){ return String(s).replace(/^-/, '−'); }
  function txt(x, y, t, cls, anchor){ return '<text x="' + f2(x) + '" y="' + f2(y) + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + esc(t) + '</text>'; }
  function tag(G, x, y, t, cls){
    var w = t.length * 7.3 + 16, h = 22, left = Math.max(2, Math.min(G.W - 2 - w, x - w / 2));
    return '<g class="da-tag ' + (cls || '') + '"><rect x="' + f2(left) + '" y="' + f2(y - h) + '" width="' + f2(w) + '" height="' + h + '" rx="11"/>' + txt(left + w / 2, y - 7, t) + '</g>';
  }
  function xAxis(G, o){
    var out = [], b = G.b, tk = ticks(G.lo, G.hi, G.W < 420 ? 5 : 8), d = Math.max(o.minDec || 0, decs(tk.step));
    out.push('<line class="da-axis" x1="' + f2(G.l) + '" y1="' + f2(b) + '" x2="' + f2(G.r) + '" y2="' + f2(b) + '"/>');
    (o.list || tk.list).forEach(function(v){ var x = G.sx(v); if(x < G.l + 6 || x > G.W - 6) return; if((o.avoid || []).some(function(h){ return Math.abs(h - x) < 22; })) return; out.push('<line class="da-tick" x1="' + f2(x) + '" y1="' + f2(b) + '" x2="' + f2(x) + '" y2="' + f2(b + 5) + '"/>' + txt(x, b + 19, minus(o.list ? String(v) : v.toFixed(d)), 'da-tl')); });
    if(o.z){
      var zb = b + 34;
      for(var k = -4; k <= 4; k++){ var zx = G.sx(o.z.mu + k * o.z.sd); if(zx < G.l + 6 || zx > G.r) continue; out.push('<line class="da-ztick" x1="' + f2(zx) + '" y1="' + f2(zb - 9) + '" x2="' + f2(zx) + '" y2="' + f2(zb - 4) + '"/>' + txt(zx, zb + 7, minus(String(k)), 'da-zl')); }
      out.push(txt(G.l - 6, zb + 7, 'z', 'da-an', 'end'));
    }
    if(o.label) out.push(txt((G.l + G.r) / 2, o.z ? b + 58 : b + 38, o.label, 'da-axl'));
    return out.join('');
  }

  /* The normal picture. v: { mu, sd, mode, a, b, shade, showP, emp, W, H,
     label, hideX, small, noZ } */
  function normalFig(v){
    var mu = v.mu, sd = v.sd, f = function(x){ return D().normPdf(x, mu, sd); }, W = v.W, H = v.H, small = W < 420 || v.small;
    var lo = mu - 3.8 * sd, hi = mu + 3.8 * sd, peak = f(mu);
    var bot = v.noZ ? (v.label ? 42 : 30) : (v.label ? 68 : 52);
    var G = frame({ W: W, H: H, lo: lo, hi: hi, ymax: peak * (v.emp ? 1.42 : 1.16), pad: { l: small ? 24 : 34, r: v.noZ ? 14 : 50, t: 16, b: bot } });
    var out = [], a = v.a, b = v.b, regs = [];
    out.push('<path class="da-under" d="' + areaPath(f, G, G.lo, G.hi) + '"/>');
    if(v.mode === 'less') regs = [[G.lo, b]]; else if(v.mode === 'greater') regs = [[a, G.hi]]; else if(v.mode === 'between') regs = [[a, b]]; else if(v.mode === 'outside') regs = [[G.lo, a], [b, G.hi]];
    if(v.shade) regs.forEach(function(r){ out.push('<path class="da-shade" d="' + areaPath(f, G, r[0], r[1]) + '"/>'); });
    if(v.emp){
      for(var k = -3; k <= 3; k++){ var ex = G.sx(mu + k * sd); out.push('<line class="da-empl' + (k === 0 ? ' is-mid' : '') + '" x1="' + f2(ex) + '" y1="' + f2(G.sy(f(mu + k * sd))) + '" x2="' + f2(ex) + '" y2="' + f2(G.b) + '"/>'); }
      [[1, '68%'], [2, '95%'], [3, '99.7%']].forEach(function(e, i){
        var y = G.sy(peak * (1.08 + i * 0.11)), x1 = G.sx(mu - e[0] * sd), x2 = G.sx(mu + e[0] * sd);
        out.push('<path class="da-brk" d="M' + f2(x1) + ' ' + f2(y + 5) + 'V' + f2(y) + 'H' + f2(x2) + 'V' + f2(y + 5) + '"/>' + txt((x1 + x2) / 2, y - 4, e[1], 'da-brkl'));
      });
    }
    out.push('<path class="da-curve" d="' + curvePath(f, G) + '"/>');
    var bounds = v.mode === 'less' ? [b] : v.mode === 'greater' ? [a] : [a, b];
    bounds.forEach(function(x){ if(x < G.lo || x > G.hi) return; var px = G.sx(x); out.push('<line class="da-bline" x1="' + f2(px) + '" y1="' + f2(G.sy(f(x)) - 10) + '" x2="' + f2(px) + '" y2="' + f2(G.b) + '"/>'); });
    if(v.tags !== false) bounds.forEach(function(x, i){
      if(x < G.lo || x > G.hi) return;
      var t = v.hideX ? 'x = ?' : (v.fmt ? v.fmt(x) : F(x, v.places != null ? v.places : 1));
      var y = G.sy(f(x)) - 14;
      if(bounds.length === 2 && Math.abs(G.sx(bounds[0]) - G.sx(bounds[1])) < 90) y = i ? y : y - 26;
      out.push(tag(G, G.sx(x), Math.max(22, y), t, 'da-btag'));
    });
    if(v.showP && v.shade){
      var p = DA.normal(mu, sd, v.mode === 'outside' ? 'between' : v.mode, a, b).p; if(v.mode === 'outside') p = 1 - p;
      var cx = v.mode === 'less' ? Math.max(G.lo + sd * 0.6, Math.min(b - sd * 0.45, mu)) : v.mode === 'greater' ? Math.min(G.hi - sd * 0.6, Math.max(a + sd * 0.45, mu)) : (a + b) / 2;
      var room = v.mode === 'between' ? (b - a) / sd : v.mode === 'less' ? (b - G.lo) / sd : (G.hi - a) / sd;
      var lbl = P4(p), y0 = G.sy(Math.min(f(cx) * 0.42, peak * 0.4));
      if(room > 1.4 && f(cx) > peak * 0.15) out.push(txt(G.sx(cx), y0, lbl, 'da-parea'));
      else {
        // A thin tail: a leader to the label above it.
        var ix = v.mode === 'less' ? b - sd * 0.25 : a + sd * 0.25, iy = G.sy(f(ix) * 0.3), side = v.mode === 'less' ? -1 : 1;
        var lx = Math.max(40, Math.min(G.W - 40, G.sx(ix) + side * 30)), ly = Math.min(G.sy(peak * 0.5), G.sy(f(ix)) - 30);
        out.push('<path class="da-lead" d="M' + f2(G.sx(ix)) + ' ' + f2(iy) + 'L' + f2(lx) + ' ' + f2(ly + 4) + '"/>' + txt(lx, ly, lbl, 'da-parea', side > 0 ? 'start' : 'end'));
      }
    }
    if(v.yours){
      var Y = v.yours;
      if(Y.lo != null){
        var ylo = Math.max(G.lo, Y.lo), yhi = Math.min(G.hi, Y.hi);
        if(yhi > ylo) out.push('<path class="da-yours-a" d="' + areaPath(f, G, ylo, yhi) + '"/>');
      }
      if(Y.x != null && Y.x > G.lo && Y.x < G.hi){
        var yx = G.sx(Y.x);
        out.push('<line class="stat-yours" x1="' + f2(yx) + '" y1="' + f2(G.t + 26) + '" x2="' + f2(yx) + '" y2="' + f2(G.b) + '"/>');
      }
      if(Y.text){
        var tx0 = Y.x != null ? G.sx(Math.max(G.lo, Math.min(G.hi, Y.x))) : Y.lo != null ? G.sx(Math.max(G.lo, Math.min(G.hi, (Math.max(G.lo, Y.lo) + Math.min(G.hi, Y.hi)) / 2))) : (G.l + G.r) / 2;
        out.push(tag(G, tx0, G.t + 22, 'Yours ' + Y.text, 'da-ytag'));
      }
    }
    // μ over the peak, unless a boundary's tag stands near it (the inverse figure on a phone)
    if(v.tags === false || !bounds.some(function(x){ return Math.abs(G.sx(x) - G.sx(mu)) < 46; })) out.push(txt(G.sx(mu), G.sy(peak) - 6, 'μ', 'da-cl'));
    out.push(xAxis(G, { minDec: v.places || 0, z: v.noZ ? null : { mu: mu, sd: sd }, label: v.label, avoid: v.handles ? bounds.map(function(x){ return G.sx(x); }) : null }));
    return { svg: out.join(''), G: G };
  }

  /* The binomial picture. v: { n, p, lo, hi, shade, W, H, label, k } */
  function binomFig(v){
    var n = v.n, p = v.p, W = v.W, H = v.H, small = W < 420, pm = [], top = 0, k;
    for(k = 0; k <= n; k++){ pm.push(D().binomPmf(k, n, p)); if(pm[k] > top) top = pm[k]; }
    var mean = n * p, sd = Math.sqrt(n * p * (1 - p));
    // Show the counts that carry the probability (the whole range when n is small).
    var lo = n <= 30 ? -0.5 : Math.max(-0.5, Math.floor(mean - 5 * sd) - 0.5), hi = n <= 30 ? n + 0.5 : Math.min(n + 0.5, Math.ceil(mean + 5 * sd) + 0.5);
    if(v.lo != null){ lo = Math.min(lo, Math.max(-0.5, v.lo - 1.5)); hi = Math.max(hi, Math.min(n + 0.5, (v.hi === n ? v.lo : v.hi) + 1.5)); }
    var G = frame({ W: W, H: H, lo: lo, hi: hi, ymax: top * 1.2, pad: { l: small ? 34 : 44, r: v.small ? 10 : 50, t: 16, b: v.label ? 44 : 30 } });
    var out = [], bw = Math.max(1, (G.sx(1) - G.sx(0)) * 0.78);
    // y gridlines with probability labels
    var yt = ticks(0, top * 1.15, small ? 3 : 4);
    yt.list.forEach(function(y){ if(y <= 0) return; var py = G.sy(y); out.push('<line class="da-grid" x1="' + f2(G.l) + '" y1="' + f2(py) + '" x2="' + f2(G.r) + '" y2="' + f2(py) + '"/>' + txt(G.l - 5, py + 4, String(+y.toFixed(decs(yt.step))), 'da-yl', 'end')); });
    for(k = Math.ceil(lo); k <= Math.floor(hi); k++){
      var x = G.sx(k), y = G.sy(pm[k]), inE = v.shade && v.lo != null && k >= v.lo && k <= v.hi;
      out.push('<rect class="da-bar' + (inE ? ' is-in' : '') + (k === v.k ? ' is-k' : '') + '" x="' + f2(x - bw / 2) + '" y="' + f2(y) + '" width="' + f2(bw) + '" height="' + f2(Math.max(0, G.b - y)) + '" rx="' + (bw > 10 ? 2 : 0) + '"/>');
    }
    if(v.barLabels && bw >= 30 && n <= 20) for(k = Math.ceil(lo); k <= Math.floor(hi); k++){ if(pm[k] < 0.0005) continue; out.push(txt(G.sx(k), G.sy(pm[k]) - 5, pm[k].toFixed(3).replace(/^0/, ''), 'da-bl' + (v.shade && v.lo != null && k >= v.lo && k <= v.hi ? ' is-in' : ''))); }
    if(v.showP && v.shade && v.lo != null && v.hi >= v.lo){
      // A bracket over the bars in the event, with their total.
      var s = 0, mx = 0; for(k = v.lo; k <= v.hi; k++){ s += pm[k]; if(pm[k] > mx) mx = pm[k]; }
      var a0 = Math.max(v.lo, Math.ceil(lo)), b0 = Math.min(v.hi, Math.floor(hi)), x1 = G.sx(a0) - bw / 2, x2 = G.sx(b0) + bw / 2, by = Math.max(G.t + 22, G.sy(mx) - (v.barLabels && bw >= 30 && n <= 20 ? 24 : 10));
      out.push('<path class="da-brk is-ev" d="M' + f2(x1) + ' ' + f2(by + 6) + 'V' + f2(by) + 'H' + f2(x2) + 'V' + f2(by + 6) + '"/>');
      out.push(txt(Math.max(G.l + 34, Math.min(G.r - 34, (x1 + x2) / 2)), by - 6, P4(Math.min(1, s)), 'da-parea'));
    }
    if(v.yours){
      if(v.yours.x != null && v.yours.x > lo && v.yours.x < hi){ var yb = G.sx(v.yours.x); out.push('<line class="stat-yours" x1="' + f2(yb) + '" y1="' + f2(G.t + 26) + '" x2="' + f2(yb) + '" y2="' + f2(G.b) + '"/>'); }
      if(v.yours.text) out.push(tag(G, v.yours.x != null ? G.sx(Math.max(lo, Math.min(hi, v.yours.x))) : (G.l + G.r) / 2, G.t + 22, 'Yours ' + v.yours.text, 'da-ytag'));
    }
    out.push(txt(G.l - 5, G.t + 2, 'P(X = k)', 'da-yl da-ylab', 'start'));
    // count axis
    out.push('<line class="da-axis" x1="' + f2(G.l) + '" y1="' + f2(G.b) + '" x2="' + f2(G.r) + '" y2="' + f2(G.b) + '"/>');
    var span = Math.floor(hi) - Math.ceil(lo), every = span <= 12 ? 1 : span <= 25 ? (small ? 5 : 2) : span <= 60 ? 5 : 10;
    for(k = Math.ceil(lo); k <= Math.floor(hi); k++){ if(k % every && k !== v.k) continue; var tx0 = G.sx(k); out.push(txt(tx0, G.b + 17, String(k), 'da-tl' + (k === v.k ? ' is-k' : ''))); }
    if(v.label) out.push(txt((G.l + G.r) / 2, G.b + 37, v.label, 'da-axl'));
    return { svg: out.join(''), G: G, pm: pm };
  }

  function picSvg(pc, k, i){
    var id = 'dap' + (++uid) + '-' + i, a = isFinite(pc.a) ? pc.a : pc.b, b = isFinite(pc.b) ? pc.b : pc.a;
    var v = { mu: pc.mu, sd: pc.sd, mode: k === 'height' ? 'none' : k, a: a, b: b, shade: k !== 'height', W: 260, H: 100, noZ: true, tags: false, small: true };
    var r = normalFig(v), extra = '';
    if(k === 'height'){ var G = r.G, x = k === 'height' ? (isFinite(pc.b) ? pc.b : pc.a) : 0, px = G.sx(x), py = G.sy(D().normPdf(x, pc.mu, pc.sd)); extra = '<line class="da-hline" x1="' + f2(px) + '" y1="' + f2(G.b) + '" x2="' + f2(px) + '" y2="' + f2(py) + '"/><circle class="da-hdot" cx="' + f2(px) + '" cy="' + f2(py) + '" r="5"/>'; }
    var names = { less: 'the area to the left of the boundary', greater: 'the area to the right of the boundary', between: 'the area between the two boundaries', outside: 'the area outside the two boundaries', height: 'the height of the curve at the boundary' };
    return '<svg class="da-pic" id="' + id + '" viewBox="0 0 260 100" role="img" aria-label="Normal curve showing ' + names[k] + '">' + r.svg + extra + '</svg>';
  }

  // The problem text is also the plain caption: H₀ and Hₐ read as letters there.
  function hText(t){ return String(t).replace(/\$H_0\$/g, 'H₀').replace(/\$H_a\$/g, 'Hₐ').replace(/\$H_0: /g, 'H₀: $').replace(/\$H_a: /g, 'Hₐ: $'); }
  function texify(p){
    var q = {}; for(var k in p) q[k] = p[k];
    q.text = tx(hText(p.text)); q.solution = p.solution.map(tx);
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

  /* ================================================================ EXPLORE */
  function fit(box, draw){
    var w0 = 0, h0 = 0, pending = false;
    function go(){ pending = false; var w = Math.round(box.clientWidth), h = Math.round(box.clientHeight); if(w < 50 || h < 50) return; if(w === w0 && h === h0) return; w0 = w; h0 = h; draw(w, h); }
    function later(){ if(pending) return; pending = true; (window.requestAnimationFrame || setTimeout)(go); }
    if(window.ResizeObserver) new ResizeObserver(later).observe(box);
    window.addEventListener('resize', later);
    later();
    return { redraw: function(){ if(w0) draw(w0, h0); }, size: function(){ return [w0, h0]; } };
  }
  /* ================================================================ EXPLORE (tools v2) */
  /* docs/tools-v2-stat-distribution-areas-brief.md. Two tabs on one picture, each a room with a wooden table and a
     cream ruler (the p-value explorer's room):
       Normal    the area under the normal curve as a heap of what is measured (women, phones, score sheets), the
                 boundary a post standing on the ruler at a value; the part of the heap the region names is lit and
                 its share of the heap is the probability. Region (less than, between, greater than) and the
                 68 95 99.7 presets under the cause line.
       Binomial  one stack per count k (basketballs, answer sheets, chargers), its height P(X = k); the counts the
                 words include are lit (a post marks where they stop) and their total is the probability. Main
                 control: the count k; the words (at most, fewer than, exactly, at least, more than) under it.
     Every number, label and the cause line is read from what is DRAWN in that frame (each post, each lit edge). */
  var NSV = 'http://www.w3.org/2000/svg';
  function n1(v){ return Math.round(v * 10) / 10; }
  function n4(v){ return (Math.round(v * 10000) / 10000).toFixed(4); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NSV, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function stx(e, s){ if(e.textContent !== s) e.textContent = s; }
  function easeOut(k){ return 1 - Math.pow(1 - k, 3); }
  function easeIO(k){ return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  var mctx = null, mCache = {}, FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
  function twd(s, px, wt){
    var k = (wt || 800) + '|' + px + '|' + s;
    if(mCache[k] != null) return mCache[k];
    if(!mctx){ var c = document.createElement('canvas'); mctx = c.getContext('2d'); }
    mctx.font = (wt || 800) + ' ' + px + 'px ' + FONT;
    return (mCache[k] = mctx.measureText(s).width);
  }
  var REL_WORD = { atMost: 'at most', fewer: 'fewer than', exactly: 'exactly', atLeast: 'at least', more: 'more than' };
  // the counts "words k" includes, for a binomial count out of n
  function relRange(rel, k, n){ return rel === 'atMost' ? [0, k] : rel === 'fewer' ? [0, k - 1] : rel === 'exactly' ? [k, k] : rel === 'atLeast' ? [k, n] : [k + 1, n]; }
  function relSymOf(rel, k){ return rel === 'atMost' ? 'X ≤ ' + k : rel === 'fewer' ? 'X ≤ ' + (k - 1) : rel === 'exactly' ? 'X = ' + k : rel === 'atLeast' ? 'X ≥ ' + k : 'X ≥ ' + (k + 1); }
  /* One tile of a heap's pattern (about 16 x 22 px): what is counted, drawn small. */
  function tile(tok){
    if(tok === 'phone') return '<rect class="da2-tk" x="2" y="1.5" width="7" height="11" rx="1.6"/><rect class="da2-tn" x="3.2" y="3" width="4.6" height="7" rx=".6"/><rect class="da2-tk" x="10" y="12" width="7" height="11" rx="1.6"/><rect class="da2-tn" x="11.2" y="13.5" width="4.6" height="7" rx=".6"/><rect class="da2-tk" x="-6" y="12" width="7" height="11" rx="1.6"/><rect class="da2-tn" x="-4.8" y="13.5" width="4.6" height="7" rx=".6"/>';
    if(tok === 'sheet') return '<path class="da2-tk" d="M2 1.5h7.5l2.5 2.5v8.5h-10z"/><path class="da2-tc" d="M3.8 5.5h5.4M3.8 7.8h5.4M3.8 10h3.6"/><path class="da2-tk" d="M10 12.5h7.5l2.5 2.5v8.5h-10z"/><path class="da2-tc" d="M11.8 16.5h5.4M11.8 18.8h5.4M11.8 21h3.6"/><path class="da2-tk" d="M-6 12.5h7.5l2.5 2.5v8.5h-10z"/><path class="da2-tc" d="M-4.2 16.5h5.4M-4.2 18.8h5.4M-4.2 21h3.6"/>';
    if(tok === 'ball') return '<circle class="da2-tb" cx="6" cy="6" r="4.6"/><path class="da2-tc" d="M1.4 6h9.2M6 1.4v9.2M2.9 2.7q3.1 3.3 0 6.6M9.1 2.7q-3.1 3.3 0 6.6"/><circle class="da2-tb" cx="14" cy="17" r="4.6"/><path class="da2-tc" d="M9.4 17h9.2M14 12.4v9.2M10.9 13.7q3.1 3.3 0 6.6M17.1 13.7q-3.1 3.3 0 6.6"/><circle class="da2-tb" cx="-2" cy="17" r="4.6"/><path class="da2-tc" d="M-6.6 17h9.2M-2 12.4v9.2"/>';
    if(tok === 'charger') return '<rect class="da2-tk" x="2" y="3" width="8" height="7.5" rx="1.6"/><path class="da2-tc" d="M4.6 3v-2M7.4 3v-2"/><rect class="da2-tk" x="10" y="14" width="8" height="7.5" rx="1.6"/><path class="da2-tc" d="M12.6 14v-2M15.4 14v-2"/><rect class="da2-tk" x="-6" y="14" width="8" height="7.5" rx="1.6"/><path class="da2-tc" d="M-3.4 14v-2M-.6 14v-2"/>';
    // a person (a woman standing), the default
    return '<circle class="da2-tk" cx="6" cy="3.4" r="2.1"/><path class="da2-tk" d="M3.4 12.2l1.2-6.2h2.8l1.2 6.2z"/><circle class="da2-tk" cx="14" cy="14.4" r="2.1"/><path class="da2-tk" d="M11.4 23.2l1.2-6.2h2.8l1.2 6.2z"/><circle class="da2-tk" cx="-2" cy="14.4" r="2.1"/><path class="da2-tk" d="M-4.6 23.2l1.2-6.2h2.8l1.2 6.2z"/>';
  }

  function explore2(host, data){
    var K = window.LevlKit2, E = data.explore || {}, NS = E.normal || [], BS = E.binomial || [];
    var S = { tab: NS.length ? 'n' : 'b', ns: null, bs: null, mode: 'greater', a: 0, b: 0, emp: 0, rel: 'atMost', k: 3, mu: 0, sd: 1, n: 10, p: 0.5, mode2: 'explore', touched: false, take: null, took: {}, pre: '' };
    // what is DRAWN in this frame (every number on screen is read from these):
    //   x1, x2   the posts (normal: value units; x2 only in "between");  lo, hi  the lit interval (z units; past the ends = a whole tail)
    //   o2       the second post's height (0 to 1, it grows up from the ruler)
    //   le, re   binomial: the lit range's edges (count units, at k ± 0.5)
    var Dr = { x1: 0, x2: 0, lo: 0, hi: 9, o2: 0, le: -0.5, re: 3.5 };
    var TW = {}, seed = 1 + Math.floor(Math.random() * 99999);
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function Ds(){ return window.ApStatDist; }
    var LOU = -4.2, HIU = 4.2;

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'da2');
    var tabItems = []; if(NS.length) tabItems.push({ value: 'n', label: 'Normal', short: 'Normal' }); if(BS.length) tabItems.push({ value: 'b', label: 'Binomial', short: 'Binomial' });
    var tabs = K.tabs({ label: 'What to explore', items: tabItems, value: S.tab, onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'da2-pick'), pick = el('select', 'da2-sel');
    pickWrap.innerHTML = '<span class="da2-pick-k">Study</span>';
    pick.setAttribute('aria-label', 'Study');
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'da2-scene');
    sceneBox.innerHTML = '<svg class="da2-svg" role="img" xmlns="' + NSV + '" data-ls-text="keep"><title></title><defs></defs><g class="da2-back"></g><g class="da2-heaps"></g><g class="da2-front"></g><g class="da2-labs"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), sTitle = svg.querySelector('title'), sDefs = svg.querySelector('defs'), gBack = svg.querySelector('.da2-back'),
      gHeaps = svg.querySelector('.da2-heaps'), gFront = svg.querySelector('.da2-front'), gLabs = svg.querySelector('.da2-labs');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'da2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'da2-acts');
    acts.innerHTML = '<div class="da2-seg da2-mode" role="group" aria-label="Region">' + [['less', 'Less than'], ['between', 'Between'], ['greater', 'Greater than']].map(function(o){ return '<button type="button" class="da2-b" data-m="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="da2-b da2-emp" aria-label="68 95 99.7 rule: boundaries at 1, 2 or 3 standard deviations">68 95 99.7</button>' +
      '<div class="da2-seg da2-rel" role="group" aria-label="The event in words">' + ['atMost', 'fewer', 'exactly', 'atLeast', 'more'].map(function(r){ return '<button type="button" class="da2-b" data-r="' + r + '" aria-pressed="false">' + REL_WORD[r] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="tk2-link da2-reset">Start over</button>';
    var modeBox = acts.querySelector('.da2-mode'), bEmp = acts.querySelector('.da2-emp'), relBox = acts.querySelector('.da2-rel'), bReset = acts.querySelector('.da2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var ref = el('div', 'da2-ref');

    function pressAll(){
      Array.prototype.forEach.call(modeBox.querySelectorAll('[data-m]'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === S.mode)); });
      Array.prototype.forEach.call(relBox.querySelectorAll('[data-r]'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-r') === S.rel)); });
      bEmp.setAttribute('aria-pressed', String(!!S.emp));
    }
    function fillPick(){
      var list = S.tab === 'n' ? NS : BS, cur = S.tab === 'n' ? S.ns : S.bs;
      var h = list.map(function(s){ return '<option value="' + esc(s.id) + '">' + esc(s.short || s.name) + '</option>'; }).join('');
      if(pick._h !== h){ pick._h = h; pick.innerHTML = h; }
      if(cur) pick.value = cur.id;
    }

    /* ---------------------------------------------------- the model as drawn */
    function places(){ return S.ns.places || 0; }
    // the region's probability from the posts as set (Less than and Greater than use the one post, S.a)
    function pN(mode, a, b){ mode = mode || S.mode; a = a == null ? S.a : a; b = b == null ? S.b : b; return mode === 'less' ? DA.normal(S.mu, S.sd, 'less', -Infinity, a) : mode === 'greater' ? DA.normal(S.mu, S.sd, 'greater', a, Infinity) : DA.normal(S.mu, S.sd, 'between', a, b); }
    function grid(){ return S.ns.grid || 1; }
    function fmtX(v){ return minus(F(v, places())); }
    function U(v){ return (v - S.mu) / S.sd; }
    function V(u){ return S.mu + u * S.sd; }
    // the lit share of the heap from the drawn lit interval (a lit edge at the axis end counts the whole tail)
    function drawnN(){
      var lo = Dr.lo <= LOU + 1e-9 ? -Infinity : Dr.lo, hi = Dr.hi >= HIU - 1e-9 ? Infinity : Dr.hi, p = 0, Dd = Ds();
      if(hi > lo) p = (isFinite(hi) ? Dd.normCdf(hi) : 1) - (isFinite(lo) ? Dd.normCdf(lo) : 0);
      return { p: Math.max(0, p), lo: lo, hi: hi, x1: Dr.x1, x2: Dr.x2, z1: U(Dr.x1), z2: U(Dr.x2) };
    }
    function kMax(){
      // the counts beyond this together have a probability under 0.00005: the picture stops here
      var n = S.n, p = S.p, Dd = Ds();
      if(n <= 30) return n;
      for(var k = Math.ceil(n * p); k < n; k++){ if(1 - Dd.binomCdf(k, n, p) < 0.00005) return k; }
      return n;
    }
    function kMin(){ return 0; }
    function lit(k){ return clamp(Math.min(Dr.re, k + 0.5) - Math.max(Dr.le, k - 0.5), 0, 1); }
    function drawnB(){
      var n = S.n, p = S.p, Dd = Ds(), km = kMax(), tot = 0;
      for(var k = 0; k <= km; k++){ var f = lit(k); if(f > 0) tot += f * Dd.binomPmf(k, n, p); }
      // the counts past the picture's end: lit when the lit range runs past the end
      if(km < n && Dr.re >= km + 0.5 - 1e-9 && Dr.le <= km + 0.5 + 1e-9){ tot += 1 - Dd.binomCdf(km, n, p); }
      return { p: Math.max(0, Math.min(1, tot)), le: Dr.le, re: Dr.re, km: km };
    }
    function targetRange(){ return relRange(S.rel, S.k, S.n); }
    function kLim(){ var km = kMax(); return [S.rel === 'fewer' ? 1 : 0, S.rel === 'more' ? Math.min(km, S.n - 1) : km]; }

    /* ---------------------------------------------------- geometry (picture units = CSS px of the scene) */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H || !(S.tab === 'n' ? S.ns : S.bs)) return null;
      var g = { W: W, H: H, phone: W < 600, tab: S.tab };
      g.padX = g.phone ? 10 : 20; g.nameW = g.phone ? 18 : 26;
      g.l = g.padX + g.nameW; g.r = W - g.padX - (g.phone ? 4 : 10);
      g.rulerH = g.phone ? 60 : 64; g.yb = H - g.rulerH;
      g.top = g.phone ? 8 : 14; g.rowH = g.phone ? 26 : 30;
      g.rowA = g.top + 14; g.rowB = g.rowA + g.rowH; g.rowC = g.rowB + g.rowH; g.yPeak = g.rowC + (g.phone ? 16 : 18);
      if(S.tab === 'n'){
        g.X = function(u){ return g.l + (u - LOU) / (HIU - LOU) * (g.r - g.l); };
        g.Uof = function(x){ return LOU + (x - g.l) / (g.r - g.l) * (HIU - LOU); };
        var p0 = Ds().normPdf(0);
        g.Y = function(u){ return g.yb - Ds().normPdf(u) / p0 * (g.yb - g.yPeak); };
      } else {
        var km = kMax(); g.km = km; g.nb = km + 1 + (km < S.n ? 0.8 : 0);
        g.bw = (g.r - g.l) / g.nb;
        g.X = function(k){ return g.l + (k + 0.5) * g.bw; };
        g.Kof = function(x){ return (x - g.l) / g.bw - 0.5; };
        var mx = 0; for(var k = 0; k <= km; k++) mx = Math.max(mx, Ds().binomPmf(k, S.n, S.p));
        g.pmax = mx;
        g.Hb = function(k){ return Ds().binomPmf(k, S.n, S.p) / mx * (g.yb - g.yPeak); };
      }
      return g;
    }

    /* ---------------------------------------------------- the static picture */
    var P = {};
    function pat(id, tint, tok, base){
      var w = 16, k = G ? clamp(G.W / 760, 1, 1.6) : 1;
      return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + w + '" height="22" y="' + (base / k).toFixed(3) + '"' + (k > 1.01 ? ' patternTransform="scale(' + k.toFixed(3) + ')"' : '') + '><rect class="da2-pb da2-' + tint + '" width="' + w + '" height="22"/><g class="da2-pg da2-' + tint + '">' + tile(tok) + '</g></pattern>';
    }
    function pid(t){ return 'url(#da2-' + t + '-' + seed + ')'; }
    function token(){ return S.tab === 'n' ? (S.ns.token || 'person') : (S.bs.token || 'ball'); }
    function drawStatic(){
      var g = G, tok = token();
      svg.setAttribute('class', 'da2-svg' + (g.phone ? ' is-ph' : ''));
      sDefs.innerHTML = '<linearGradient id="da2-wall-' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="da2s-w0"/><stop offset="1" class="da2s-w1"/></linearGradient>' +
        '<linearGradient id="da2-wood-' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="da2s-c0"/><stop offset="1" class="da2s-c1"/></linearGradient>' +
        pat('da2-base-' + seed, 'base', tok, g.yb) + pat('da2-lit-' + seed, 'lit', tok, g.yb);
      gBack.textContent = ''; gHeaps.textContent = ''; gFront.textContent = ''; gLabs.textContent = ''; P = {};
      mk('rect', 'da2-wall', { x: 0, y: 0, width: g.W, height: g.H, fill: 'url(#da2-wall-' + seed + ')' }, gBack);
      mk('rect', 'da2-shadow', { x: g.l - 6, y: g.yb + 2, width: g.r - g.l + 12, height: 6, rx: 3 }, gBack);
      mk('rect', 'da2-top', { x: 0, y: g.yb, width: g.W, height: 9, fill: 'url(#da2-wood-' + seed + ')' }, gBack);
      mk('rect', 'da2-front', { x: 0, y: g.yb + 9, width: g.W, height: g.H - g.yb - 9 }, gBack);
      mk('rect', 'da2-ruler', { x: g.l - g.nameW - 4, y: g.yb + 12, width: g.r - g.l + g.nameW + 10, height: g.H - g.yb - 16, rx: 6 }, gBack);
      P.ticks = mk('g', 'da2-ticks', null, gBack);
      if(S.tab === 'n') staticN(); else staticB();
    }
    function heapD(f, a, b, X, base, exact){
      if(!(b > a)) return 'M0 0';
      var xa = X(a), xb = X(b), n = Math.max(6, Math.ceil((xb - xa) / 4)), d = 'M' + (exact ? n4(xa) : n1(xa)) + ' ' + n1(base);
      for(var i = 0; i <= n; i++){ var v = a + (b - a) * i / n, xx = i === 0 ? xa : i === n ? xb : X(v); d += 'L' + (exact && (i === 0 || i === n) ? n4(xx) : n1(xx)) + ' ' + n1(f(v)); }
      return d + 'L' + (exact ? n4(xb) : n1(xb)) + ' ' + n1(base) + 'Z';
    }
    function curveD(f, a, b, X){ var n = Math.max(8, Math.ceil((X(b) - X(a)) / 4)), d = ''; for(var i = 0; i <= n; i++){ var v = a + (b - a) * i / n; d += (i ? 'L' : 'M') + n1(X(v)) + ' ' + n1(f(v)); } return d; }
    function niceStep(raw){ var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
    function staticN(){
      var g = G, X = g.X, Y = g.Y;
      P.heap = mk('path', 'da2-heap', { d: heapD(Y, LOU, HIU, X, g.yb), fill: pid('base') }, gHeaps);
      P.lit = mk('path', 'da2-heap da2-litp', { fill: pid('lit') }, gHeaps);
      P.curve = mk('path', 'da2-curve', { d: curveD(Y, LOU, HIU, X) }, gHeaps);
      // the posts: a pole from the ruler up to a sign with its value
      P.posts = [0, 1].map(function(i){
        var gg = mk('g', 'da2-post', null, gFront);
        return { g: gg, pole: mk('line', 'da2-pole', null, gg), lead: mk('path', 'da2-lead', null, gg), sign: mk('rect', 'da2-sign', { rx: 6 }, gg), t: mk('text', 'da2-signt', { 'text-anchor': 'middle' }, gg) };
      });
      P.pill = mk('g', 'da2-pill', null, gLabs); P.pillR = mk('rect', null, { height: g.phone ? 24 : 28, rx: g.phone ? 12 : 14 }, P.pill); P.pillT = mk('text', null, { 'text-anchor': 'middle' }, P.pill);
      // the ruler: the variable's scale (whole values) and the z scale under it
      var lo = V(LOU), hi = V(HIU), st = niceStep((hi - lo) / (g.W < 420 ? 5 : g.W < 800 ? 7 : 9)), d = Math.max(0, String(+st.toPrecision(6)).indexOf('.') < 0 ? 0 : String(+st.toPrecision(6)).split('.')[1].length);
      var y1 = g.yb + (g.phone ? 28 : 32), y2 = g.yb + (g.phone ? 50 : 53);
      P.tl = [];
      for(var v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st){
        var x = X(U(v)); if(x < g.l + 8 || x > g.r - 4) continue;
        mk('line', 'da2-tick', { x1: x, y1: g.yb + 12, x2: x, y2: g.yb + 18 }, P.ticks);
        var t = mk('text', 'da2-tl', { x: x, y: y1, 'text-anchor': 'middle' }, P.ticks); t.textContent = minus((+v.toPrecision(10)).toFixed(d)); P.tl.push(t);
      }
      for(var k = -4; k <= 4; k++){ var zx = X(k); if(zx < g.l + 8 || zx > g.r - 4) continue; var zt = mk('text', 'da2-zl', { x: zx, y: y2, 'text-anchor': 'middle' }, P.ticks); zt.textContent = minus(String(k)); P.tl.push(zt); }
      var an = mk('text', 'da2-an', { x: g.l - 8, y: y1, 'text-anchor': 'end' }, P.ticks); an.textContent = 'X';
      var zn = mk('text', 'da2-an is-z', { x: g.l - 8, y: y2, 'text-anchor': 'end' }, P.ticks); zn.textContent = 'z';
      P.names = [an, zn];
      // the heap's name over the peak: the distribution and its parameters
      P.name = mk('text', 'da2-lab is-name', { x: X(0), y: g.rowC + (g.phone ? 4.5 : 5), 'text-anchor': 'middle' }, gLabs);
      P.name.textContent = 'μ = ' + fmtX(S.mu) + ', σ = ' + minus(F(S.sd, places() + (S.sd < 1 ? 2 : 0))) + ' ' + (S.ns.uShort || S.ns.units);
      P.nameAt = X(0);
    }
    function staticB(){
      var g = G, km = g.km;
      P.bars = []; P.lits = [];
      for(var k = 0; k <= km; k++){
        var h = g.Hb(k), x0 = g.l + k * g.bw + g.bw * 0.1, w = g.bw * 0.8;
        P.bars.push(mk('rect', 'da2-bar', { x: x0, y: g.yb - h, width: w, height: Math.max(0, h), fill: pid('base') }, gHeaps));
        P.lits.push(mk('rect', 'da2-bar da2-litb', { x: x0, y: g.yb - h, width: 0, height: Math.max(0, h), fill: pid('lit') }, gHeaps));
      }
      // the counts past the picture's end, as one flat strip with an arrow ("on to n")
      if(km < S.n){
        var xe = g.l + (km + 1) * g.bw;
        P.tail = mk('path', 'da2-tail', { d: 'M' + n1(xe + 2) + ' ' + n1(g.yb - 5) + 'h' + n1(g.bw * 0.55) + 'l-4 -4m4 4l-4 4' }, gHeaps);
      }
      P.posts = [0, 1].map(function(i){
        var gg = mk('g', 'da2-post', null, gFront);
        return { g: gg, pole: mk('line', 'da2-pole', null, gg), lead: mk('path', 'da2-lead', null, gg), sign: mk('rect', 'da2-sign', { rx: 6 }, gg), t: mk('text', 'da2-signt', { 'text-anchor': 'middle' }, gg) };
      });
      P.pill = mk('g', 'da2-pill', null, gLabs); P.pillR = mk('rect', null, { height: g.phone ? 24 : 28, rx: g.phone ? 12 : 14 }, P.pill); P.pillT = mk('text', null, { 'text-anchor': 'middle' }, P.pill);
      var y1 = g.yb + (g.phone ? 28 : 32), y2 = g.yb + (g.phone ? 50 : 53);
      var every = [1, 2, 5, 10, 20].filter(function(s){ return g.bw * s >= (g.phone ? 22 : 26); })[0] || 25;
      var endT = km < S.n ? '→ ' + S.n : '', endW = endT ? twd(endT, 12.5, 700) + 10 : 0;
      P.tl = [];
      for(var j = 0; j <= km; j += every){
        var x = g.X(j);
        if(endT && x + twd(String(j), 12.5, 700) / 2 > g.r - endW) continue;
        mk('line', 'da2-tick', { x1: x, y1: g.yb + 12, x2: x, y2: g.yb + 18 }, P.ticks);
        var t = mk('text', 'da2-tl', { x: x, y: y1, 'text-anchor': 'middle' }, P.ticks); t.textContent = String(j); P.tl.push(t);
      }
      if(endT){ var te = mk('text', 'da2-tl is-end', { x: g.r - 2, y: y1, 'text-anchor': 'end' }, P.ticks); te.textContent = endT; P.tl.push(te); }
      var an = mk('text', 'da2-an', { x: g.l - 8, y: y1, 'text-anchor': 'end' }, P.ticks); an.textContent = 'X';
      P.names = [an];
      P.zrow = y2;
      P.name = mk('text', 'da2-lab is-name', { x: g.X(S.n * S.p), y: g.rowC + (g.phone ? 4.5 : 5), 'text-anchor': 'middle' }, gLabs);
      P.name.textContent = 'n = ' + S.n + ', p = ' + S.p;
      P.nameAt = g.X(S.n * S.p);
    }

    /* ---------------------------------------------------- one frame */
    function placeSigns(list){
      // list: [{ x, text }] sorted by x; signs in row A, pushed apart so they never overlap, kept inside the picture
      var g = G, fs = g.phone ? 12.5 : 14, h = g.phone ? 24 : 28, gap = 8;
      list.forEach(function(s){ s.w = twd(s.text, fs, 900) + (g.phone ? 14 : 18); s.cx = s.x; });
      for(var it = 0; it < 4; it++){
        for(var i = 0; i < list.length - 1; i++){ var A = list[i], B = list[i + 1], need = (A.w + B.w) / 2 + gap, d = B.cx - A.cx; if(d < need){ var m = (A.cx + B.cx) / 2; A.cx = m - need / 2; B.cx = m + need / 2; } }
        list.forEach(function(s){ s.cx = clamp(s.cx, 4 + s.w / 2, g.W - 4 - s.w / 2); });
      }
      list.forEach(function(s){ s.y = g.rowA - h / 2 - 4; s.h = h; });
      return list;
    }
    function drawPost(po, s, show, grow){
      var g = G;
      po.g.style.display = show ? '' : 'none';
      if(!show) return;
      var top = s.y + s.h, yTop = g.yb - (g.yb - top - 4) * grow;
      at(po.pole, { x1: n4(s.x), y1: g.yb, x2: n4(s.x), y2: Math.max(top + 4, yTop) });
      at(po.lead, { d: grow >= 0.999 && !s.hide ? 'M' + n1(s.x) + ' ' + n1(top + 4) + 'L' + n1(s.cx) + ' ' + n1(top) : 'M0 0' });
      po.sign.style.opacity = po.t.style.opacity = grow >= 0.999 && !s.hide ? '' : '0';
      at(po.sign, { x: s.cx - s.w / 2, y: s.y, width: s.w, height: s.h });
      at(po.t, { x: s.cx, y: s.y + s.h / 2 + (g.phone ? 4.5 : 5) });
      stx(po.t, s.text);
    }
    // the centre nearest want for a box of width w that keeps 5 px clear of every pole (and inside the picture)
    function avoid(want, w, poles){
      var g = G, lo = 4 + w / 2, hi = g.W - 4 - w / 2, cand = [want], best = null;
      poles.forEach(function(x){ cand.push(x + 5 + w / 2, x - 5 - w / 2); });
      cand.forEach(function(c){ c = clamp(c, lo, hi); var ok = poles.every(function(x){ return x < c - w / 2 - 4.5 || x > c + w / 2 + 4.5; }); if(ok && (best == null || Math.abs(c - want) < Math.abs(best - want))) best = c; });
      return best == null ? clamp(want, lo, hi) : best;
    }
    function nameAt(poles){
      var g = G, w = twd(P.name.textContent, g.phone ? 12 : 13.5, 900) + 4;
      at(P.name, { x: avoid(P.nameAt, w, poles) });
    }
    function pillAt(text, cx, cy, poles){
      var g = G, fs = g.phone ? 12.5 : 14, w = twd(text, fs, 900) + (g.phone ? 18 : 22), h = g.phone ? 24 : 28;
      cx = avoid(cx, w, poles || []);
      at(P.pillR, { x: cx - w / 2, y: cy - h / 2, width: w });
      at(P.pillT, { x: cx, y: cy + (g.phone ? 4.5 : 5) });
      stx(P.pillT, text);
      return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
    }
    function paintN(){
      var g = G, X = g.X, Y = g.Y, d = drawnN();
      var lo = clamp(Dr.lo, LOU, HIU), hi = clamp(Dr.hi, LOU, HIU);
      at(P.lit, { d: hi > lo + 1e-6 ? heapD(Y, lo, hi, X, g.yb, true) : 'M0 0' });
      var u1 = U(Dr.x1), u2 = U(Dr.x2), two = Dr.o2 > 0.001;
      var signs = [{ x: X(u1), text: fmtX(Dr.x1) + ' ' + (S.ns.uShort || S.ns.units), i: 0 }];
      if(two) signs.push({ x: X(u2), text: fmtX(Dr.x2) + ' ' + (S.ns.uShort || S.ns.units), i: 1 });
      placeSigns(signs.slice().sort(function(a, b){ return a.x - b.x; }));
      drawPost(P.posts[0], signs[0], true, 1);
      drawPost(P.posts[1], signs[1] || signs[0], two, Dr.o2);
      // the pill over the lit part, at its middle, in row B
      var mid = d.p > 0 ? (Math.max(lo, LOU) + Math.min(hi, HIU)) / 2 : 0, poles = [X(u1)].concat(two ? [X(u2)] : []);
      d.pillBox = pillAt('P = ' + P4(d.p), X(mid), g.rowB, poles);
      nameAt(poles);
      d.sign = signs;
      return d;
    }
    function paintB(){
      var g = G, d = drawnB();
      for(var k = 0; k <= g.km; k++){
        var f0 = clamp(Math.max(Dr.le, k - 0.5), k - 0.5, k + 0.5), f1 = clamp(Math.min(Dr.re, k + 0.5), k - 0.5, k + 0.5);
        var x0 = g.l + k * g.bw + g.bw * 0.1, w = g.bw * 0.8, a = x0 + (f0 - (k - 0.5)) * w, b = x0 + (f1 - (k - 0.5)) * w;
        at(P.lits[k], { x: n4(a), width: n4(Math.max(0, b - a)) });
      }
      if(P.tail) P.tail.setAttribute('class', 'da2-tail' + (Dr.re >= g.km + 0.5 - 1e-9 && Dr.le <= g.km + 0.5 ? ' is-lit' : ''));
      // posts where the lit range stops inside the picture
      var signs = [], edges = [];
      if(Dr.le > -0.5 + 1e-6) edges.push(Dr.le);
      if(Dr.re < g.km + 0.5 - 1e-6) edges.push(Dr.re);
      var ed = edges.map(function(e){ return { x: g.l + (e + 0.5) * g.bw, text: '', e: e }; });
      // the signs name the counts on the lit side of each post
      // the signs name the counts on the lit side of each post; mid way between two stacks a post has no sign yet
      ed.forEach(function(s){ var inLeft = Math.abs(s.e - Dr.re) < 1e-6; var kk = inLeft ? Math.round(s.e - 0.5) : Math.round(s.e + 0.5); s.text = (inLeft ? '≤ ' : '≥ ') + kk; s.hide = Math.abs(s.e - Math.round(s.e - 0.5) - 0.5) > 0.01; });
      if(ed.length) placeSigns(ed.slice().sort(function(a, b){ return a.x - b.x; }));
      drawPost(P.posts[0], ed[0] || { x: 0, cx: 0, w: 0, y: 0, h: 0, text: '' }, !!ed[0], 1);
      drawPost(P.posts[1], ed[1] || ed[0] || { x: 0, cx: 0, w: 0, y: 0, h: 0, text: '' }, !!ed[1], 1);
      var mid = (Math.max(Dr.le, -0.5) + Math.min(Dr.re, g.km + 0.5)) / 2, poles = ed.map(function(s){ return s.x; });
      d.pillBox = pillAt('P = ' + P4(d.p), g.l + (mid + 0.5) * g.bw, g.rowB, poles);
      nameAt(poles);
      d.sign = ed;
      return d;
    }
    // the words and the cause line, from what is drawn
    var settledKey = '';
    function words(d){
      var parts, title;
      if(S.tab === 'n'){
        var u = S.ns.uShort || S.ns.units, two = Dr.o2 > 0.5, ph = G.phone;
        var x1 = Math.min(Dr.x1, two ? Dr.x2 : Dr.x1), x2 = Math.max(Dr.x1, two ? Dr.x2 : Dr.x1);
        var ev = S.mode === 'less' ? 'X < ' + fmtX(x1) : S.mode === 'greater' ? 'X > ' + fmtX(x1) : fmtX(x1) + ' < X < ' + fmtX(x2);
        if(two) parts = [{ t: fmtX(x1) + ' to ' + fmtX(x2) + ' ' + u, role: 'post' }, { t: 'z ' + minus(F(U(x1), 2)) + ' to ' + minus(F(U(x2), 2)), role: 'z' }, { t: (ph ? '' : 'P(' + ev + ') ') + EQ(d.p), role: 'p' }];
        else parts = [{ t: fmtX(x1) + ' ' + u, role: 'post' }, { t: 'z = ' + minus(F(U(x1), 2)), role: 'z' }, { t: (ph ? 'P ' : 'P(' + ev + ') ') + EQ(d.p), role: 'p' }];
        title = 'Normal curve of ' + S.ns.var + ', mean ' + fmtX(S.mu) + ' and standard deviation ' + F(S.sd, places()) + ' ' + S.ns.units + '; the lit area ' + (two ? 'between ' + fmtX(x1) + ' and ' + fmtX(x2) : (S.mode === 'less' ? 'below ' : 'above ') + fmtX(x1)) + ' is ' + P4(d.p) + ' of the whole.';
      } else {
        var lo = Math.round(Dr.le + 0.5), hi = Math.round(Dr.re - 0.5), r = targetRange(), set = Math.abs(Dr.le - (r[0] - 0.5)) < 1e-6 && Math.abs(Dr.re - (r[1] + 0.5)) < 1e-6;
        var hiT = hi >= G.km && G.km < S.n ? S.n : hi;
        var bars = lo > hi ? 'no stacks' : lo === hi ? 'stack ' + lo : (G.phone ? lo + ' to ' + hiT : 'stacks ' + lo + ' to ' + hiT);
        parts = [{ t: REL_WORD[S.rel] + ' ' + S.k, role: 'post' }, { t: set ? relSymOf(S.rel, S.k) : '…', role: 'z' }, { t: set ? bars : '…', role: 'bars' }, { t: 'P ' + EQ(d.p), role: 'p' }];
        if(G.phone) parts.splice(1, 1);
        title = 'Binomial distribution with n = ' + S.n + ' and p = ' + S.p + ': one stack for each count; the lit stacks, ' + bars + ', add to ' + P4(d.p) + '.';
      }
      stx(sTitle, title);
      var key = JSON.stringify(parts) + S.pre;
      if(S.take && !busy()){ cause.take(S.take); say(S.take); S.take = null; settledKey = key; return; }
      if(cause.el.classList.contains('is-take') && !busy() && key === settledKey) return;
      settledKey = key;
      cause.set(parts, S.pre);
      if(!busy()) say(cause.text());
    }

    /* ---------------------------------------------------- animation */
    var raf = 0;
    function busy(){ for(var k in TW) return true; return false; }
    function tween(k, to, dur, ease){
      if(calm() || !dur){ Dr[k] = to; delete TW[k]; return; }
      TW[k] = { a: Dr[k], b: to, t0: now(), dur: dur, ease: ease || easeIO };
    }
    function kick(){ if(!raf && busy()) raf = requestAnimationFrame(frame); }
    function frame(){
      raf = 0;
      if(S.mode2 !== 'explore' || !G) return;
      var t = now();
      for(var k in TW){ var w = TW[k], q = w.dur > 0 ? clamp((t - w.t0) / w.dur, 0, 1) : 1; Dr[k] = w.a + (w.b - w.a) * w.ease(q); if(q >= 1){ Dr[k] = w.b; delete TW[k]; } }
      paint();
      if(busy()) kick(); else settled();
    }
    function go(){ if(busy()){ if(cause.el.classList.contains('is-take')){ settledKey = ''; } kick(); } else { paint(); settled(); } }
    function finish(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } for(var k in TW){ Dr[k] = TW[k].b; delete TW[k]; } }
    function settled(){ paint(); refHtml(); }
    function paint(){
      if(!G) return null;
      var d = S.tab === 'n' ? paintN() : paintB();
      placeKnobs(); words(d);
      return d;
    }
    function fade(){ sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); }
    function scrollIn(){ var r = sceneBox.getBoundingClientRect(); if(r.top < 0 || r.bottom > (window.innerHeight || 800)) try{ sceneBox.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }catch(e){} }

    /* ---------------------------------------------------- the lit interval for the region (normal) */
    function litTarget(){
      var u1 = U(S.a), u2 = U(S.b);
      if(S.mode === 'less') return [LOU - 0.5, u1];
      if(S.mode === 'greater') return [u1, HIU + 0.5];
      return [Math.min(u1, u2), Math.max(u1, u2)];
    }
    // the drawn interval uses LOU / HIU as "the whole tail": past the axis's end counts as infinite
    function normLit(L){ return [L[0] <= LOU ? LOU : L[0], L[1] >= HIU ? HIU : L[1]]; }
    function toRegion(dur){
      var L = normLit(litTarget());
      tween('lo', L[0], dur, easeOut); tween('hi', L[1], dur, easeOut);
    }

    /* ---------------------------------------------------- the main controls: the posts (normal), the count k (binomial) */
    var fromN = null;
    function xRange(){ var g = grid(); return [M.round(Math.ceil(V(-3.9) / g) * g, places() + 2), M.round(Math.floor(V(3.9) / g) * g, places() + 2)]; }
    function snapX(v){ var g = grid(); return M.round(Math.round(v / g) * g, places() + 2); }
    var o1 = { key: 'apstat-distribution-areas', label: 'Boundary', value: 0, min: 0, max: 1, step: 1, chip: false,
      at: function(){ return G && S.tab === 'n' ? [G.X(U(Dr.x1)), G.yb] : null; },
      pick: function(x){ if(!G || S.tab !== 'n') return null; var r = xRange(), v = clamp(snapX(V(G.Uof(x))), r[0], r[1]); if(S.mode === 'between') v = Math.min(v, M.round(S.b - grid(), places() + 2)); return v; },
      dir: function(){ return 0; },
      valuetext: function(v){ return fmtX(v) + ' ' + S.ns.units + ', z = ' + minus(F(U(v), 2)) + ', probability ' + P4(pN(S.mode, v).p); },
      onStart: function(){ hideCue(true); if(fromN == null) fromN = pN().p; },
      onInput: function(v){ setA(v, k1.dragging() ? 0 : 240); tourDid('drag'); },
      onEnd: function(){ endDrag(); } };
    var k1 = K.handle(layer, o1); k1.el.classList.add('da2-knob');
    var o2 = { key: 'apstat-distribution-areas-2', label: 'Second boundary', value: 0, min: 0, max: 1, step: 1, chip: false,
      at: function(){ return G && S.tab === 'n' && S.mode === 'between' ? [G.X(U(Dr.x2)), G.yb] : null; },
      pick: function(x){ if(!G || S.tab !== 'n') return null; var r = xRange(); return clamp(Math.max(snapX(V(G.Uof(x))), M.round(S.a + grid(), places() + 2)), r[0], r[1]); },
      dir: function(){ return 0; },
      valuetext: function(v){ return fmtX(v) + ' ' + S.ns.units + ', z = ' + minus(F(U(v), 2)) + ', probability between ' + P4(DA.normal(S.mu, S.sd, 'between', S.a, v).p); },
      onStart: function(){ hideCue(true); if(fromN == null) fromN = pN().p; },
      onInput: function(v){ setB(v, k2.dragging() ? 0 : 240); },
      onEnd: function(){ endDrag(); } };
    var k2 = K.handle(layer, o2); k2.el.classList.add('da2-knob');
    var oK = { key: 'apstat-distribution-areas-k', label: 'The count k', value: 3, min: 0, max: 10, step: 1, chip: false,
      at: function(){ return G && S.tab === 'b' ? [G.X(S.k), G.yb] : null; },
      pick: function(x){ if(!G || S.tab !== 'b') return null; var r = kLim(); return clamp(Math.round(G.Kof(x)), r[0], r[1]); },
      dir: function(){ return 0; },
      valuetext: function(v){ var b = DA.binom(S.n, S.p, S.rel, v); return REL_WORD[S.rel] + ' ' + v + ': ' + relSymOf(S.rel, v) + ', probability ' + P4(b.p); },
      onStart: function(){ hideCue(true); },
      onInput: function(v){ setK(v, kK.dragging() ? 140 : 260); tourDid('drag'); },
      onEnd: function(){} };
    var kK = K.handle(layer, oK); kK.el.classList.add('da2-knob');
    function knobLimits(){
      if(S.ns){ var r = xRange(); o1.min = o2.min = r[0]; o1.max = o2.max = r[1]; o1.step = o2.step = grid();
        k1.knob.setAttribute('aria-valuemin', String(r[0])); k1.knob.setAttribute('aria-valuemax', String(r[1])); k2.knob.setAttribute('aria-valuemin', String(r[0])); k2.knob.setAttribute('aria-valuemax', String(r[1])); }
      if(S.bs){ var q = kLim(); oK.min = q[0]; oK.max = q[1]; kK.knob.setAttribute('aria-valuemin', String(q[0])); kK.knob.setAttribute('aria-valuemax', String(q[1])); }
      k1.knob.setAttribute('aria-label', (S.mode === 'between' ? 'Lower boundary' : 'Boundary') + ': drag along the ruler');
      k2.knob.setAttribute('aria-label', 'Upper boundary: drag along the ruler');
      kK.knob.setAttribute('aria-label', 'The count k: drag along the ruler');
    }
    function placeKnobs(){
      k1.hide(S.tab !== 'n'); k2.hide(S.tab !== 'n' || S.mode !== 'between' || Dr.o2 < 0.999); kK.hide(S.tab !== 'b');
      k1.place(); k2.place(); kK.place(); if(cue.active()) cue.place();
    }
    function setA(v, dur){ S.a = v; S.emp = 0; S.pre = ''; pressAll(); tween('x1', v, dur, easeOut); toRegion(dur); go(); }
    function setB(v, dur){ S.b = v; S.emp = 0; S.pre = ''; pressAll(); tween('x2', v, dur, easeOut); toRegion(dur); go(); }
    function endDrag(){
      var from = fromN; fromN = null; if(from == null) return;
      var p = pN().p;
      if(Math.abs(p - from) > 0.25 && !S.took['far' + S.ns.id]){ S.took['far' + S.ns.id] = 1; S.take = (E.takeaways || {}).area || 'The probability is the share of the heap that is lit: more of the heap past the post, more probability.'; }
      if(S.take && !busy()){ paint(); settled(); }
    }
    function setK(v, dur){
      var oldR = targetRange(); S.k = v; S.pre = '';
      var r = targetRange();
      tween('le', r[0] - 0.5, dur, easeOut); tween('re', r[1] + 0.5, dur, easeOut); void oldR;
      go();
    }

    /* ---------------------------------------------------- region, the rule, the words, Start over, the study, the tab */
    modeBox.addEventListener('click', function(e){ var b = e.target.closest('[data-m]'); if(!b) return; hideCue(true); setMode(b.getAttribute('data-m')); tourDid('mode'); });
    function setMode(m){
      if(m === S.mode) return;
      var was = S.mode; S.mode = m; S.emp = 0; S.pre = '';
      if(m === 'between'){
        // the second post grows up a standard deviation to the right of the first (or to its left near the right end)
        var r = xRange(), up = snapX(S.a + S.sd);
        if(up > r[1]){ S.b = S.a; S.a = snapX(S.b - S.sd); } else S.b = up;
        Dr.x2 = S.b; if(Dr.o2 < 0.001) Dr.x2 = S.b;
        tween('x1', S.a, 420); tween('o2', 1, 420);
      } else if(was === 'between'){ tween('o2', 0, 360); }
      pressAll(); knobLimits(); k1.value(S.a); k2.value(S.b);
      toRegion(520);
      if(calm()) fade();
      scrollIn(); go();
    }
    bEmp.addEventListener('click', function(){ hideCue(true); empStep(); tourDid('mode'); });
    function empStep(){
      var k = S.emp >= 3 ? 1 : S.emp + 1;
      S.emp = k; S.pre = '';
      var was = S.mode; S.mode = 'between';
      S.a = M.round(S.mu - k * S.sd, places() + 2); S.b = M.round(S.mu + k * S.sd, places() + 2);
      if(was !== 'between'){ Dr.x2 = Dr.x1; }
      tween('x1', S.a, 520); tween('x2', S.b, 520); tween('o2', 1, 420);
      toRegion(520);
      pressAll(); knobLimits(); k1.value(S.a); k2.value(S.b);
      var exact = DA.normal(S.mu, S.sd, 'between', S.a, S.b).p;
      S.take = 'Within ' + k + ' SD of the mean: ' + P4(exact) + ' of the area, the rule’s ' + ({ 1: '68%', 2: '95%', 3: '99.7%' })[k] + '.';
      if(calm()) fade();
      scrollIn(); go();
    }
    relBox.addEventListener('click', function(e){ var b = e.target.closest('[data-r]'); if(!b) return; hideCue(true); setRel(b.getAttribute('data-r')); tourDid('mode'); });
    function setRel(r){
      if(r === S.rel) return;
      var was = S.rel; S.rel = r; S.pre = '';
      var q = kLim(); S.k = clamp(S.k, q[0], q[1]); knobLimits(); kK.value(S.k);
      var tr = targetRange();
      tween('le', tr[0] - 0.5, 520, easeOut); tween('re', tr[1] + 0.5, 520, easeOut);
      var pair = (was === 'atMost' && r === 'fewer') || (was === 'fewer' && r === 'atMost') || (was === 'atLeast' && r === 'more') || (was === 'more' && r === 'atLeast');
      if(pair && !S.took['pair' + S.bs.id]){ S.took['pair' + S.bs.id] = 1; var out = r === 'fewer' || r === 'more';
        S.take = '“' + REL_WORD[r] + ' ' + S.k + '” ' + (out ? 'leaves ' + S.k + ' out' : 'includes ' + S.k) + ': ' + (out ? 'one stack fewer' : 'one stack more') + ' than “' + REL_WORD[was] + ' ' + S.k + '”.'; }
      pressAll();
      if(calm()) fade();
      scrollIn(); go();
    }
    bReset.addEventListener('click', function(){ hideCue(true); scrollIn(); startOver(); });
    function startOver(){
      S.take = null; S.pre = '';
      if(S.tab === 'n'){
        var c = S.ns, was = S.mode;
        if(S.mu !== c.mu || S.sd !== c.sd){ setNs(c.id, true); return; }
        S.mode = c.mode; S.emp = 0; S.a = c.mode === 'less' ? c.b : c.a; S.b = c.b;
        if(S.mode === 'between' && was !== 'between') Dr.x2 = Dr.x1;
        tween('x1', S.a, 600); tween('x2', S.b, 600); tween('o2', S.mode === 'between' ? 1 : 0, 420); toRegion(600);
        pressAll(); knobLimits(); k1.value(S.a); k2.value(S.b);
      } else {
        var b = S.bs;
        if(S.n !== b.n || S.p !== b.p){ setBs(b.id, true); return; }
        S.rel = b.rel; S.k = b.k; pressAll(); knobLimits(); kK.value(S.k);
        var tr = targetRange(); tween('le', tr[0] - 0.5, 600, easeOut); tween('re', tr[1] + 0.5, 600, easeOut);
      }
      if(calm()) fade();
      paint(); go();
    }
    pick.addEventListener('change', function(){ hideCue(true); if(S.tab === 'n') setNs(pick.value, true); else setBs(pick.value, true); });
    function setNs(idv, doFade, mu, sd){
      var c = NS.filter(function(s){ return s.id === idv; })[0] || NS[0];
      finish();
      S.ns = c; S.mu = mu != null ? mu : c.mu; S.sd = sd != null ? sd : c.sd; S.mode = c.mode; S.emp = 0; S.take = null;
      S.a = c.mode === 'less' ? c.b : c.a; S.b = c.b;
      if(mu != null || sd != null){ var r0 = xRange(); S.a = clamp(snapX(S.mu - S.sd), r0[0], r0[1]); S.b = clamp(snapX(S.mu + S.sd), r0[0], r0[1]); }
      Dr.x1 = S.a; Dr.x2 = S.b; Dr.o2 = S.mode === 'between' ? 1 : 0;
      var L = normLit(litTarget()); Dr.lo = L[0]; Dr.hi = L[1];
      knobLimits(); k1.value(S.a); k2.value(S.b); pressAll(); fillPick();
      if(doFade) fade();
      G = null; relayout(true); refHtml();
    }
    function setBs(idv, doFade, n, p){
      var b = BS.filter(function(s){ return s.id === idv; })[0] || BS[0];
      finish();
      S.bs = b; S.n = n != null ? n : b.n; S.p = p != null ? p : b.p; S.rel = b.rel; S.take = null;
      S.k = n != null || p != null ? Math.max(1, Math.round(S.n * S.p)) : b.k;
      var q = kLim(); S.k = clamp(S.k, q[0], q[1]);
      var tr = targetRange(); Dr.le = tr[0] - 0.5; Dr.re = tr[1] + 0.5;
      knobLimits(); kK.value(S.k); pressAll(); fillPick();
      if(doFade) fade();
      G = null; relayout(true); refHtml();
    }
    function setTab(v){
      if(v === S.tab && G && S.tabSet) return;
      S.tabSet = 1;
      finish(); S.take = null; S.pre = '';
      S.tab = v; tabs.value(v);
      head.purpose(((E.purpose || {})[v]) || (v === 'n' ? 'See a probability as the share of the area under the curve' : 'See a probability as the stacks the words include'));
      modeBox.hidden = bEmp.hidden = v !== 'n'; relBox.hidden = v !== 'b';
      sceneBox.setAttribute('data-tab', v);
      fillPick(); knobLimits();
      fade(); G = null; relayout(true); refHtml(); tourDid('tab');
      if(cue.active()) cue.hide(false);
      setTimeout(cueShow, 60);
    }

    /* ---------------------------------------------------- the first visit cue and "Show me how" */
    var cueO = { key: 'apstat-distribution-areas', text: 'Drag the post', side: 'left',
      at: function(){ if(!G) return [0, 0]; var x = S.tab === 'n' ? G.X(U(Dr.x1)) : G.X(S.k), left = x > G.W / 2; cueO.side = left ? 'left' : 'right'; var b = layer.el.querySelector('.tk2-cue'); if(b) b.className = 'tk2-cue is-' + cueO.side; return [x + (left ? -22 : 22), G.yb - (G.phone ? 26 : 32)]; } };
    var cue = K.cue(layer, cueO);
    function hideCue(used){ if(used) S.touched = true; if(cue.active()) cue.hide(used); }
    var tour = K.tour({ key: 'apstat-distribution-areas', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the knob on the ruler: the post moves, and the lit part of the heap is the probability.', target: function(){ return S.tab === 'n' ? k1.knob : kK.knob; } },
      { id: 'mode', text: 'Pick which side counts: less than, between or greater than (Binomial: at most, fewer than, exactly, at least, more than).', target: function(){ return S.tab === 'n' ? modeBox : relBox; } },
      { id: 'tab', text: 'Binomial: a count out of n trials. Each stack is one count; the lit stacks add to the probability.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode2 !== 'explore') return; hideCue(false); tour.start(true); }
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);
    sceneBox.addEventListener('pointerdown', function(e){
      // a press on the heap away from the knobs brings the nearest post (or the count) to the finger
      if(!G || S.mode2 !== 'explore' || e.target.closest('.tk2-knob') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var r = sceneBox.getBoundingClientRect(), k = G.W / Math.max(1, r.width), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      if(y < G.rowB + 14 || y > G.yb + 22 || x < G.l - 6 || x > G.r + 6) return;
      hideCue(true);
      if(S.tab === 'b'){ kK.grab(e); return; }
      if(S.mode === 'between' && Math.abs(x - G.X(U(Dr.x2))) < Math.abs(x - G.X(U(Dr.x1)))) k2.grab(e); else k1.grab(e);
    });

    /* ---------------------------------------------------- layout */
    function relayout(force){
      var g = layout(); if(!g) return;
      var key = g.W + 'x' + g.H + ':' + S.tab + ':' + (S.tab === 'n' ? S.ns.id + S.mu + '/' + S.sd : S.bs.id + S.n + '/' + S.p);
      if(!force && G && key === G.key) return;
      g.key = key; G = g;
      stage.classList.toggle('da2-xs', g.phone);
      svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
      drawStatic(); settledKey = '';
      paint();
      if(busy()) kick();
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = vw < 600 ? (cause.el.offsetHeight || 70) + 12 : lines.offsetHeight || 120;
      var hh = Math.round(vh - (vw < 600 ? top : Math.min(top, vh * 0.34)) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 300 : 360) : 440, vw < 600 ? 620 : Math.min(800, Math.round(vw * 0.75))) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ relayout(); }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- the reference behind "?" */
    function refHtml(){
      var x = '<p class="da2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      if(S.tab === 'n' && S.ns){
        var c = S.ns, d = places(), sdT = F(S.sd, d + (S.sd < 1 ? 2 : 0)), r = pN(), u = ' ' + c.units;
        var ev = S.mode === 'less' ? 'X < ' + F(S.a, d) : S.mode === 'greater' ? 'X > ' + F(S.a, d) : F(S.a, d) + ' < X < ' + F(S.b, d);
        var evTex = S.mode === 'less' ? 'X < ' + F(S.a, d) : S.mode === 'greater' ? 'X > ' + F(S.a, d) : F(S.a, d) + ' < X < ' + F(S.b, d);
        var za = (S.a - S.mu) / S.sd, zb = (S.b - S.mu) / S.sd;
        x += '<h3>What you are looking at</h3><p><b>The study.</b> ' + esc(c.story || c.name) + ' Let ' + tx('$X$') + ' = the ' + esc(c.var) + ' of a randomly chosen ' + esc(c.one || 'one') + '. ' + tx('$X$') + ' is normal with ' + tx('$\\mu = ' + F(S.mu, d) + '$') + ' and ' + tx('$\\sigma = ' + sdT + '$') + esc(u) + '.</p>';
        x += '<p><b>The heap</b> fills the area under the normal curve, each ' + esc(c.tokenWord || 'figure') + ' standing for many ' + esc(c.who) + ': its height at each value shows how common that value is. The whole heap is 1. <b>The post</b> stands on the ruler at the boundary; the ruler’s lower row is z, the number of standard deviations from the mean.</p>';
        x += '<h3>The probability is an area</h3><p>The lit part of the heap is the region ' + tx('$' + evTex + '$') + '; its share of the whole heap is ' + tx('$P(' + evTex + ') = ' + P4(r.p) + '$') + '. ';
        x += S.mode === 'between' ? 'Between two posts: ' + tx('$P(' + T.esc(minus(F(za, 2))) + ' < Z < ' + minus(F(zb, 2)) + ')$') + ', the area left of the upper post minus the area left of the lower one.' : S.mode === 'less' ? 'Less than: the area to the left of the post.' : 'Greater than: the area to the right, 1 minus the area to the left.';
        x += ' For a normal variable “less than” and “at most” give the same area: one value has probability 0.</p>';
        x += '<p><b>The work the exam wants.</b> Name the distribution, its parameters, the boundary and the direction, then the number: “' + tx('$X$') + ' is normal with ' + tx('$\\mu = ' + F(S.mu, d) + '$') + ' and ' + tx('$\\sigma = ' + sdT + '$') + '; ' + tx('$P(' + evTex + ') = ' + P4(r.p) + '$') + '.” Calculator syntax alone is not work.</p>';
        x += '<h3>Every number</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Every number"><table class="ls-tbl"><tbody>' +
          '<tr><th scope="row">Distribution</th><td>Normal, μ = ' + F(S.mu, d) + ', σ = ' + sdT + esc(u) + '</td></tr>' +
          '<tr><th scope="row">Event</th><td>' + esc(ev) + '</td></tr>' +
          '<tr><th scope="row">z of ' + F(S.a, d) + '</th><td>' + tx('$z = \\frac{' + F(S.a, d) + ' - ' + F(S.mu, d) + '}{' + sdT + '} = ' + minus(F(za, 2)) + '$') + '</td></tr>' +
          (S.mode === 'between' ? '<tr><th scope="row">z of ' + F(S.b, d) + '</th><td>' + tx('$z = \\frac{' + F(S.b, d) + ' - ' + F(S.mu, d) + '}{' + sdT + '} = ' + minus(F(zb, 2)) + '$') + '</td></tr>' : '') +
          '<tr><th scope="row">Technology</th><td>' + P4(r.p) + '</td></tr><tr><th scope="row">Table A</th><td>' + P4(r.pTable) + ' (each z rounded to two places)</td></tr></tbody></table></div>';
        x += '<h3>The 68 95 99.7 rule</h3><p>About 68%, 95% and 99.7% of a normal distribution lies within 1, 2 and 3 standard deviations of the mean. It is an approximation: the exact areas are 0.6827, 0.9545 and 0.9973. The “68 95 99.7” button puts the posts at 1, 2, then 3 standard deviations.</p>';
        x += '<h3>More settings</h3><div class="da2-set"><label for="da2-inv-' + seed + '">A boundary from an area (inverse normal): area to the left</label><input type="text" id="da2-inv-' + seed + '" class="da2-type" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0.90"></div>' +
          '<div class="da2-set"><label for="da2-mu-' + seed + '">Mean μ (' + esc(c.units) + ')</label><input type="text" id="da2-mu-' + seed + '" class="da2-type" inputmode="decimal" autocomplete="off" spellcheck="false" value="' + F(S.mu, d) + '"><label for="da2-sd-' + seed + '">SD σ</label><input type="text" id="da2-sd-' + seed + '" class="da2-type" inputmode="decimal" autocomplete="off" spellcheck="false" value="' + sdT + '"></div><p class="da2-msg" aria-live="polite"></p>';
        x += '<h3>Keys</h3><p>The knob under each post: left and right arrows move it ' + F(grid(), d) + ' ' + esc(c.units) + ', Shift or Page Up and Down ten steps, Home and End to the ends. A press on the heap brings the nearest post there.</p>';
      } else if(S.bs){
        var b = S.bs, bn = DA.binom(S.n, S.p, S.rel, S.k), km = kMax(), rows = '';
        for(var k = bn.lo; k <= Math.min(bn.hi, km) && k - bn.lo < 14; k++) rows += '<tr><td>' + k + '</td><td>' + P4(Ds().binomPmf(k, S.n, S.p)) + '</td></tr>';
        if(Math.min(bn.hi, km) - bn.lo >= 14) rows += '<tr><td colspan="2">and ' + (Math.min(bn.hi, km) - bn.lo - 13) + ' more counts</td></tr>';
        if(bn.hi > km) rows += '<tr><td>' + (km + 1) + ' to ' + S.n + '</td><td>' + P4(1 - Ds().binomCdf(km, S.n, S.p)) + ' together</td></tr>';
        var eqT = relSymOf(S.rel, S.k).replace('≤', '\\le').replace('≥', '\\ge');
        x += '<h3>What you are looking at</h3><p><b>The study.</b> ' + esc(b.story || b.name) + ' Let ' + tx('$X$') + ' = ' + esc(b.X) + '. ' + tx('$X$') + ' is binomial with ' + tx('$n = ' + S.n + '$') + ' and ' + tx('$p = ' + S.p + '$') + ': a fixed number of independent trials, two outcomes each, the same chance of success every time.</p>';
        x += '<p><b>Each stack</b> is one count k, from 0 to ' + S.n + '; its height is ' + tx('$P(X = k) = \\binom{n}{k}p^k(1 - p)^{n - k}$') + '. All the stacks together make 1. ' + (km < S.n ? 'Counts above ' + km + ' together have a probability under 0.0001 (' + P4(1 - Ds().binomCdf(km, S.n, S.p)) + '), so the picture stops at ' + km + '; the arrow stands for them and lights when the event includes them.' : '') + '</p>';
        x += '<h3>Words to counts</h3><p>“' + esc(REL_WORD[S.rel]) + ' ' + S.k + '” is ' + tx('$' + eqT + '$') + ': ' + (bn.lo === bn.hi ? 'the one stack ' + bn.lo : 'the stacks ' + bn.lo + ' to ' + bn.hi) + '. For a count, the words matter: “at most 3” includes 3 (' + tx('$X \\le 3$') + '), “fewer than 3” does not (' + tx('$X \\le 2$') + '); “at least 3” is ' + tx('$X \\ge 3$') + ', “more than 3” is ' + tx('$X \\ge 4$') + '. The post stands where the lit stacks stop.</p>';
        x += '<p><b>The work the exam wants.</b> “' + tx('$X$') + ' is binomial with ' + tx('$n = ' + S.n + '$') + ' and ' + tx('$p = ' + S.p + '$') + '; ' + tx('$P(' + eqT + ') = ' + P4(bn.p) + '$') + '.”' + (bn.lo > 0 && bn.hi === S.n ? ' Technology adds from 0, so ' + tx('$P(' + eqT + ') = 1 - P(X \\le ' + (bn.lo - 1) + ')$') + '.' : '') + ' The mean is ' + tx('$\\mu_X = np = ' + F(bn.mean, 2) + '$') + ' and the SD ' + tx('$\\sigma_X = \\sqrt{np(1 - p)} = ' + F(bn.sd, 3) + '$') + '.</p>';
        x += '<div class="table-wrap" tabindex="0" role="region" aria-label="The stacks in the event"><table class="ls-tbl"><caption>The stacks in the event, total ' + P4(bn.p) + '</caption><thead><tr><th scope="col">k</th><th scope="col">P(X = k)</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
        x += '<h3>More settings</h3><div class="da2-set"><label for="da2-n-' + seed + '">Number of trials n</label><input type="text" id="da2-n-' + seed + '" class="da2-type" inputmode="numeric" autocomplete="off" spellcheck="false" value="' + S.n + '"><label for="da2-p-' + seed + '">Chance of success p</label><input type="text" id="da2-p-' + seed + '" class="da2-type" inputmode="decimal" autocomplete="off" spellcheck="false" value="' + S.p + '"></div><p class="da2-msg" aria-live="polite"></p>';
        x += '<h3>Keys</h3><p>The knob under the stacks: left and right arrows move k by one count, Shift or Page Up and Down by ten, Home and End to the ends. A press on the stacks brings k there.</p>';
        x += '<p class="da2-note">No normal curve is drawn over the stacks: the normal approximation to the binomial is not part of the revised course, and every probability here is exact.</p>';
      }
      x += '<div class="da2-about">' + (data.intro ? tx(data.intro) : '') + '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + tx(data.howItWorks || '') + '</div>';
      // a re-render keeps the focused box focused (so Esc still closes the sheet) and the last message
      if(ref._h !== x){ var fid = ref.contains(document.activeElement) ? document.activeElement.id : '', om = ref.querySelector('.da2-msg'), mt = om ? om.textContent : '';
        ref._h = x; ref.innerHTML = x; bindRef();
        var nm = ref.querySelector('.da2-msg'); if(nm && mt) nm.textContent = mt;
        if(fid){ var fe = document.getElementById(fid); if(fe) try{ fe.focus({ preventScroll: true }); }catch(e){} } }
    }
    // forgiving numbers: "0.9", ".9", "90%", "90 %", "9,5"
    function num(s){ var t = String(s).trim().replace(',', '.').replace(/\s+/g, ''), pc = /%$/.test(t), v = parseFloat(t.replace(/[^0-9.\-−]/g, '').replace('−', '-')); return isFinite(v) ? (pc ? v / 100 : v) : null; }
    function bindRef(){
      var hw = ref.querySelector('[data-how]'); if(hw) hw.addEventListener('click', function(){ startTour(); });
      function tell(t){ var m = ref.querySelector('.da2-msg'); if(m) m.textContent = t; }
      // after a change the sheet re-renders: focus goes back to the same box, so Esc still closes the sheet
      function on(id, fn){ var i = ref.querySelector('#' + id + '-' + seed); if(i) i.addEventListener('change', function(){ fn(i.value, i); }); }
      on('da2-inv', function(v){ var a = num(v); if(a == null || !(a > 0 && a < 1)) return tell('Type an area between 0 and 1, such as 0.90 or 90%.');
        var inv = DA.inverse(S.mu, S.sd, a, 'left'), r = xRange(), x0 = clamp(M.round(inv.x, places() + 1), r[0], r[1]);
        if(S.mode !== 'less') setMode('less');
        S.a = x0; knobLimits(); k1.value(x0); finish(); setA(x0, 400); tell('The exact boundary is ' + F(inv.x, places() + 2) + ' ' + S.ns.units + ' (z = ' + minus(F(inv.z, 3)) + '); the post stands at ' + F(x0, places() + 1) + ', so its area to the left is ' + P4(pN('less', x0).p) + '.'); });
      on('da2-mu', function(v){ var m = num(v); if(m == null) return tell('Type a number for the mean.'); setNs(S.ns.id, true, m, S.sd); tell('Mean set to ' + m + '.'); });
      on('da2-sd', function(v){ var s = num(v); if(s == null || !(s > 0)) return tell('The standard deviation must be a positive number.'); setNs(S.ns.id, true, S.mu, s); tell('Standard deviation set to ' + s + '.'); });
      on('da2-n', function(v){ var n = Math.round(num(v)); if(!(n >= 1 && n <= 100)) return tell('Type a whole number of trials from 1 to 100.'); setBs(S.bs.id, true, n, S.p); tell('n set to ' + n + '.'); });
      on('da2-p', function(v){ var p = num(v); if(p == null || !(p > 0 && p < 1)) return tell('Type a chance of success between 0 and 1, such as 0.3 or 30%.'); setBs(S.bs.id, true, S.n, M.round(p, 4)); tell('p set to ' + M.round(p, 4) + '.'); });
    }

    function boot(){
      if(BS.length) setBs(BS[0].id, false);
      if(NS.length) setNs(NS[0].id, false);
      setTab(S.tab);
      fitHeight(); relayout(true);
      setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60);
    }
    function cueShow(){
      if(S.mode2 !== 'explore' || !G || cue.active() || tour.active() || S.touched) return;
      try{ if(localStorage.getItem('tk2c:' + cueO.key)) return; }catch(e){}
      cue.show();
    }
    function shown(m){
      S.mode2 = m;
      if(m !== 'explore'){ finish(); if(G) paint(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    if(!NS.length && !BS.length) return { kit2: function(){ return { stage: el('p', 'bt-small', 'The explore studies arrive with their unit.'), ref: null }; }, plain: function(){}, shown: function(){}, _t: {} };
    return {
      kit2: function(){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown,
      // for the sweep test only: window.ApStatDistributionAreas when the test sets window.LevlToolTest before the page loads
      _t: { S: S, Dr: Dr, P: function(){ return P; }, G: function(){ return G; }, busy: busy, finish: function(){ finish(); paint(); settled(); },
        drawnN: function(){ return drawnN(); }, drawnB: function(){ return drawnB(); }, kMax: kMax,
        setNs: function(id){ setNs(id, true); }, setBs: function(id){ setBs(id, true); }, setTab: function(v){ tabs.value(v); setTab(v); },
        setMode: setMode, emp: empStep, setRel: setRel, a: function(v){ fromN = pN().p; k1.value(v); setA(v, 240); endDrag(); },
        b: function(v){ k2.value(v); setB(v, 240); }, k: function(v){ kK.value(v); setK(v, 260); },
        reset: function(){ bReset.click(); }, cause: cause, cue: cue, tour: tour, k1: k1, k2: k2, kK: kK, xRange: xRange, kLim: kLim, relayout: relayout,
        go: function(m){ var b = document.querySelector('.bt-mode[data-m="' + m + '"]'); if(b) b.click(); } }
    };
  }

  /* ================================================================ QUIZ */
  function handleEl(cls){ return '<g class="da-handle ' + cls + '" tabindex="0" role="slider"><circle class="da-hit" r="24"/><circle class="da-halo" r="15"/><circle class="da-dot" r="8"/></g>'; }
  function quizFigure(host, p, api){
    var fg = p.fig;
    if(!fg) return;
    var box = el('div', 'da-qfig');
    box.innerHTML = '<svg class="da-svg" role="img"><title></title><g class="da-layer"></g>' + handleEl('da-qh') + '</svg>';
    host.appendChild(box);
    var svg = box.querySelector('svg'), layer = box.querySelector('.da-layer'), title = box.querySelector('title'), hq = box.querySelector('.da-qh');
    var st = { shade: fg.kind === 'normal' && !!fg.hideX, showP: !!fg.hideX, x: false, emp: false, yours: null, drag: false, at: null }, G = null;
    hq.style.display = 'none';
    function draw(w, h){
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('width', w); svg.setAttribute('height', h);
      if(fg.kind === 'binom'){
        var rb = binomFig({ n: fg.n, p: fg.p, lo: fg.lo, hi: fg.hi, shade: st.shade, showP: st.showP, W: w, H: h, label: fg.label, yours: st.yours });
        layer.innerHTML = rb.svg; G = rb.G;
        title.textContent = 'Binomial distribution with n = ' + fg.n + ' and p = ' + fg.p + (st.shade ? ', the event shaded' : '') + (st.yours && st.yours.text ? '. Your answer: ' + st.yours.text : '');
      } else {
        var a = isFinite(fg.a) ? fg.a : fg.b, b = isFinite(fg.b) ? fg.b : fg.a;
        // Dragging the boundary (inverse problem): the region follows the student's x.
        if(st.drag && st.at != null){ a = st.at; b = st.at; }
        var r = normalFig({ mu: fg.mu, sd: fg.sd, mode: fg.mode, a: a, b: b, shade: st.shade || fg.emp && st.emp || st.drag, showP: (st.showP || st.drag) && !fg.emp, emp: fg.emp && st.emp, W: w, H: h, label: fg.label, hideX: fg.hideX && !st.x && !(st.drag && st.at != null), places: fg.places != null ? fg.places + (st.drag ? 1 : 0) : 1, tags: fg.emp ? st.emp : true, yours: st.yours });
        layer.innerHTML = r.svg; G = r.G;
        title.textContent = 'Normal curve with mean ' + fg.mu + ' and standard deviation ' + fg.sd + (st.yours && st.yours.text ? '. Your answer: ' + st.yours.text : '');
        if(st.drag){
          var hx = st.at != null ? st.at : fg.mu;
          hq.style.display = ''; hq.setAttribute('transform', 'translate(' + f2(G.sx(hx)) + ' ' + f2(G.b) + ')');
          hq.setAttribute('aria-label', 'Boundary: drag to set ' + (fg.label || 'x')); hq.setAttribute('aria-valuetext', st.at != null ? F(st.at, (fg.places || 0) + 1) : 'not set');
        } else hq.style.display = 'none';
      }
    }
    var sized = fit(box, draw);
    function setAt(px){
      if(!G) return;
      var dp = (fg.places || 0) + 1, lo = fg.mu - 3.6 * fg.sd, hi = fg.mu + 3.6 * fg.sd;
      st.at = Math.max(lo, Math.min(hi, M.round(G.ix(px), dp)));
      st.yours = null; sized.redraw();
      if(api.answer) api.answer(st.at, dp);
    }
    function local(e){ var rc = svg.getBoundingClientRect(); return (e.clientX - rc.left) * (G ? G.W / Math.max(1, rc.width) : 1); }
    var dragging = false;
    svg.addEventListener('pointerdown', function(e){ if(!st.drag) return; dragging = true; svg.classList.add('is-drag'); try{ svg.setPointerCapture(e.pointerId); }catch(x){} setAt(local(e)); e.preventDefault(); });
    svg.addEventListener('pointermove', function(e){ if(dragging) setAt(local(e)); });
    function up(){ dragging = false; svg.classList.remove('is-drag'); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    hq.addEventListener('keydown', function(e){
      if(!st.drag) return;
      var dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if(!dir || !G) return;
      e.preventDefault(); var g = fg.sd / 20 * (e.shiftKey ? 10 : 1); st.at = M.round((st.at != null ? st.at : fg.mu) + dir * g, (fg.places || 0) + 1); setAt(G.sx(st.at));
    });
    api.daFig = {
      set: function(k){ st[k] = true; if(k === 'x'){ st.drag = false; box.classList.remove('is-drag-on'); } st.yours = null; sized.redraw(); },
      clear: function(){ st.yours = null; sized.redraw(); },
      // The inverse problem's x step: drag the boundary to the student's answer.
      drag: function(on){ st.drag = !!on; st.at = null; box.classList.toggle('is-drag-on', !!on); svg.style.touchAction = on ? 'none' : ''; sized.redraw(); },
      yours: function(y){ st.yours = y; sized.redraw(); }
    };
  }
  // The student's wrong number, as something to draw: a z or an x as a boundary,
  // a probability as the region it is the area of (or a tag), a mean as a line.
  function yoursOf(s, v, p){
    var fg = p.fig, d = p.data || {}, Dd = D();
    if(!isFinite(v) || !fg) return null;
    var dsh = function(x){ return F(x, s.d != null ? s.d : 2); };
    if(fg.kind === 'binom'){
      if(s.key === 'mean') return { x: v, text: dsh(v) };
      return { text: dsh(v) };
    }
    var mu = fg.mu, sd = fg.sd;
    if(s.key === 'z' || s.key === 'za' || s.key === 'zb' || s.key === 'zstar') return { x: mu + v * sd, text: 'z = ' + minus(dsh(v)) };
    if(s.key === 'x') return { x: v, text: dsh(v) };
    if((s.key === 'p' || s.key === 'exact') && v > 0 && v < 1){
      // The region whose area is the student's number, on the side the event asks for.
      if(fg.mode === 'less') return { lo: -Infinity, hi: mu + Dd.invNorm(v) * sd, text: dsh(v) };
      if(fg.mode === 'greater') return { lo: mu + Dd.invNorm(1 - v) * sd, hi: Infinity, text: dsh(v) };
      return { text: dsh(v) };
    }
    if(s.key === 'pct') return { text: dsh(v) + '%' };
    return { text: dsh(v) };
  }
  // One method hint per step, in this problem's numbers.
  function methodOf(s, p){
    var d = p.data || {}, fg = p.fig || {}, pl = fg.places || 0;
    var X = { sketch: '"Less than" is the area to the left of the boundary, "greater than" to the right. A probability is an area, never a height.',
      event: 'Translate the words: "at most k" keeps k, "fewer than k" stops at k − 1, "at least k" keeps k, "more than k" starts at k + 1.',
      work: 'Full credit names the distribution, its parameters, the boundary and the direction, then gives the number.',
      check: 'A small upper tail is above the mean; a small lower tail is below it.' };
    if(X[s.key]) return X[s.key];
    if(fg.kind === 'normal' && /^z[ab]?$/.test(s.key)){
      var bx = s.key === 'za' || (s.key === 'z' && fg.mode === 'greater') ? fg.a : fg.b;
      if(fg.emp) return null;
      return tx('Standardize the boundary: $z = \\frac{x - \\mu}{\\sigma} = \\frac{' + F(bx, pl) + ' - ' + F(fg.mu, pl) + '}{' + F(fg.sd, pl + (fg.sd < 1 ? 2 : 0)) + '}$. Values above the mean get positive z. Your z is the dashed line.');
    }
    if(s.key === 'p' && fg.kind === 'normal') return tx(fg.mode === 'less' ? 'Read the area to the LEFT of z: $P(Z < z)$ from technology or Table A. The dashed region is the area your number would be.' : fg.mode === 'greater' ? 'Technology and Table A give the area to the left; "greater than" is $1 - P(Z < z)$. The dashed region is the area your number would be.' : 'Subtract the two left areas: $P(Z < z_b) - P(Z < z_a)$.');
    if(s.key === 'p') return tx(d.rel === 'atLeast' || d.rel === 'more' ? 'Technology adds from 0: use $1 - P(X \\le ' + (d.lo - 1) + ')$ with $n = ' + d.n + '$ and $p = ' + d.p + '$.' : d.rel === 'exactly' ? 'One bar: $\\binom{n}{k}p^k(1 - p)^{n - k}$ with $n = ' + d.n + '$, $k = ' + d.k + '$.' : 'Add the shaded bars from 0 to ' + d.hi + ': the binomial cdf with $n = ' + d.n + '$ and $p = ' + d.p + '$.');
    if(s.key === 'zstar') return tx(d.side === 'right' ? 'Technology and Table A use the area to the left: look up $' + F(1 - d.area, 2) + '$, not ' + F(d.area, 2) + '.' : 'Look up an area of $' + F(d.area, 2) + '$ to the left (inverse normal).');
    if(s.key === 'x') return tx('$x = \\mu + z\\sigma$ with the z from step 1. You can also drag the boundary on the curve until the shaded area is ' + F(d.area, 2) + '.');
    if(s.key === 'pct') return 'Mark the boundaries as whole standard deviations from the mean, then add the halves of each band: 34%, 13.5% and 2.35% on each side.';
    if(s.key === 'exact') return tx('Use the exact z-scores of the two boundaries: $P(Z < z_b) - P(Z < z_a)$.');
    return null;
  }

  function boot(){
    T.mount(SLUG, function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, {
        slug: SLUG,
        explore: function(pane){ ex = explore2(pane, data); if(window.LevlToolTest) window.ApStatDistributionAreas = ex._t; },
        quiz: function(pane){
          T.drill(pane, data, {
            slug: SLUG, noun: 'problem',
            types: [{ value: 'normal', label: 'A normal area' }, { value: 'inverse', label: 'A boundary from an area' }, { value: 'binomial', label: 'A binomial event in words' }, { value: 'empirical', label: 'The 68-95-99.7 rule' }],
            generate: function(r, c, t){ return texify(DA.generate(r, c, t)); },
            extra: quizFigure,
            onStep: function(s, right, api){
              if(!api.daFig) return;
              if(s.key === 'sketch' || s.key === 'event') api.daFig.set('shade');
              if(s.key === 'p'){ api.daFig.set('shade'); api.daFig.set('showP'); }
              if(s.key === 'x') api.daFig.set('x');
              if(s.key === 'pct') api.daFig.set('emp');
            },
            onStepStart: function(s, api){ if(!api.daFig) return; api.daFig.clear(); api.daFig.drag(s.key === 'x'); },
            onTry: function(s, t, api){ if(api.daFig && !t.right && s.kind === 'num') api.daFig.yours(yoursOf(s, t.value, api.problem)); },
            method: methodOf
          });
        },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {}
      });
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
