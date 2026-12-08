/* Accumulation, tools v2 (docs/tools-v2-calc-accumulation-brief.md; the standard: docs/tools-v2-standard.md). On the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2, after the Tangent tracer,
   the Limit explorer and Slope fields. OWNED BY THIS TOOL ONLY. The model is ApCalcMath.accumulation
   (calculus/assets/tools/math/accumulation.js, unchanged); tick values come from ApCalcPlot (calc-plot.js), math text
   from ApCalcTex (calc-math.js). Styles: accumulation.css (the .ac2 part).

   EXPLORE (free play, nothing graded, no side panel): a rain barrel by a garden fence. On the top sheet of graph paper
   f is the rate water flows; the region between f and the axis from a to x is water (blue where f > 0, flowing in;
   amber where f < 0, draining out). Under it, on the same x scale, a pen draws g(x), the signed area so far, wherever
   x has been, with its tangent of slope f(x); beside it the barrel's level is g(x) on the same vertical scale.
     Tab 1, Area so far: drag x along the axis (the main control); a, the lower limit, is a quiet knob with stops.
     Tab 2, Net change: two knobs, from and to; the area between them is the rise of g, drawn as a bracket on g.
   The curve picker sits by "Show me how" (three graphs, two formulas, the Unit 8 water tank, your own formula in "?").
   "Sweep across" (secondary) runs x to the end and gives the takeaway. The cause line (K.cause) reads the drawn frame.

   TEST YOURSELF (unchanged): ApCalcTools.drill over the model's generate() (values, behavior, derivs, chain, netgraph,
   tank), each try drawn on the figure; records accumulation:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  if(!T || !M || !M.accumulation || !P) return;
  var A = M.accumulation, esc = T.esc, F = T.F;
  var NS = 'http://www.w3.org/2000/svg';
  function tr(t){ return X ? X.render(t) : esc(t); }
  function fmt(x, d){ return F(x, d == null ? 3 : d); }
  function nf(x){ return M.fmt(M.round(x, 3), 6); }

  function yRange(vals){
    var lo = Math.min.apply(null, vals.concat([0])), hi = Math.max.apply(null, vals.concat([0])), sp = hi - lo || 1;
    return [lo - sp * 0.1, hi + sp * 0.14];
  }
  /* Equal scales on both axes (a semicircle drawn round, grid squares
     square) in a w x h plot: the shorter range is widened about its middle
     to fill the box. With stretch > 1 one unit up may be up to that many
     times one unit across before a range is widened (a short landscape
     stage). ApCalcPlot's margins are 48 px across and 40 down. */
  function equalAxes(xr, yr, w, h, stretch){
    var iw = Math.max(40, w - 48), ih = Math.max(40, h - 40), px = iw / (xr[1] - xr[0]), py = ih / (yr[1] - yr[0]), k = stretch || 1;
    if(py > px * k) py = px * k; else if(px > py * k) px = py * k;
    var cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2, hx = iw / px / 2, hy = ih / py / 2, ppu = Math.min(px, py);
    return { x: [cx - hx, cx + hx], y: [cy - hy, cy + hy], ppu: ppu, step: ppu >= 24 ? 1 : ppu >= 12 ? 2 : 5 };
  }
  function phone(el){ var r = el && el.closest && el.closest('.ls-root'); return !!(r && r.classList.contains('ls-phone')) || window.innerWidth <= 640; }

  /* sized(box, draw): draw(w, h) at a default size, again once the Tool
     Studio has placed the figure, and whenever its box changes, so an SVG is
     drawn at the size it is shown (its text stays readable on a phone). */
  function sized(box, draw){
    var last = '';
    function dims(){
      var st = box.closest && box.closest('.ls-drill-stage'), w = Math.round(box.clientWidth) || 540, h = st ? Math.round(box.clientHeight) : 0;
      return [Math.max(200, w), h];
    }
    function go(force){ var d = dims(), k = d.join('x'); if(k === last && !force) return; last = k; draw(d[0], d[1]); }
    draw(540, 0);
    setTimeout(function(){ go(true); }, 0);
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(box); }
    return function(){ go(true); };
  }
  /* the tank, its level the amount, an inlet sized by R and a drain by D */
  function tankSvg(amt, cap, R, D, rmax, unit, moving, compact){
    if(compact) return tankSmall(amt, cap, R, D, rmax, unit, moving);
    var W = 170, H = 236, x0 = 34, x1 = 140, top = 50, bot = 206, frac = Math.max(0, Math.min(1, amt / cap)), lev = bot - (bot - top) * frac;
    var wIn = 2 + 7 * Math.max(0, R) / rmax, wOut = 2 + 7 * Math.max(0, D) / rmax;
    var ticks = [0, 0.5, 1].map(function(t){ var y = bot - (bot - top) * t; return '<line class="ac-tk" x1="' + (x1 - 9) + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="ac-tkt" x="' + (x1 + 4) + '" y="' + (y + 4).toFixed(1) + '">' + M.fmt(cap * t, 3) + '</text>'; }).join('');
    return '<svg class="ac-tank-svg" viewBox="0 0 ' + (W + 14) + ' ' + H + '" role="img" aria-label="Tank holding ' + esc(M.fmt(amt, 4)) + ' ' + esc(unit) + '; water comes in at ' + esc(M.fmt(R, 3)) + ' and drains at ' + esc(M.fmt(D, 3)) + ' ' + esc(unit) + ' per hour">' +
      '<defs><clipPath id="acTankClip"><rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" rx="6"/></clipPath></defs>' +
      '<path class="ac-pipe" d="M2 22 H54 Q62 22 62 30 V40"/><text class="ac-tkt" x="4" y="14">in</text>' +
      '<path class="ac-pour' + (moving ? ' is-on' : '') + '" style="stroke-width:' + wIn.toFixed(1) + '" d="M62 40 V' + lev.toFixed(1) + '"/>' +
      '<g clip-path="url(#acTankClip)"><rect class="ac-water" x="' + x0 + '" y="' + lev.toFixed(1) + '" width="' + (x1 - x0) + '" height="' + (bot - lev + 2).toFixed(1) + '"/><path class="ac-wave" d="M' + x0 + ' ' + lev.toFixed(1) + ' q13 -4 26.5 0 t26.5 0 t26.5 0 t26.5 0"/></g>' +
      '<rect class="ac-tank" x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" rx="6"/>' + ticks +
      '<path class="ac-pipe" d="M' + (x1 - 20) + ' ' + bot + ' V' + (bot + 14) + ' H' + (W + 10) + '"/><path class="ac-drain' + (moving ? ' is-on' : '') + '" style="stroke-width:' + wOut.toFixed(1) + '" d="M' + (x1 + 4) + ' ' + (bot + 14) + ' H' + (W + 12) + '"/><text class="ac-tkt" x="' + (W - 14) + '" y="' + (bot + 30) + '">out</text>' +
      '<text class="ac-tank-v" x="' + ((x0 + x1) / 2) + '" y="' + Math.min(bot - 8, Math.max(top + 18, lev + 22)).toFixed(1) + '" text-anchor="middle">' + esc(M.fmt(amt, 4)) + ' ' + esc(unit) + '</text></svg>';
  }

  /* The same tank for a narrow box (a phone): no tick numbers, the amount
     in two big lines, sized for a box about 100 px wide. */
  function tankSmall(amt, cap, R, D, rmax, unit, moving){
    var x0 = 10, x1 = 90, top = 40, bot = 168, frac = Math.max(0, Math.min(1, amt / cap)), lev = bot - (bot - top) * frac;
    var wIn = 2 + 6 * Math.max(0, R) / rmax, wOut = 2 + 6 * Math.max(0, D) / rmax, ty = Math.min(bot - 26, Math.max(top + 20, lev + 20));
    return '<svg class="ac-tank-svg is-small" viewBox="0 0 100 196" role="img" aria-label="Tank holding ' + esc(M.fmt(amt, 4)) + ' ' + esc(unit) + '; it comes in at ' + esc(M.fmt(R, 3)) + ' and goes out at ' + esc(M.fmt(D, 3)) + ' ' + esc(unit) + ' per hour">' +
      '<defs><clipPath id="acTankClipS"><rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" rx="6"/></clipPath></defs>' +
      '<path class="ac-pipe" d="M3 18 H24 Q30 18 30 24 V32"/><text class="ac-tkt" x="36" y="22">in</text>' +
      '<path class="ac-pour' + (moving ? ' is-on' : '') + '" style="stroke-width:' + wIn.toFixed(1) + '" d="M30 32 V' + lev.toFixed(1) + '"/>' +
      '<g clip-path="url(#acTankClipS)"><rect class="ac-water" x="' + x0 + '" y="' + lev.toFixed(1) + '" width="' + (x1 - x0) + '" height="' + (bot - lev + 2).toFixed(1) + '"/><path class="ac-wave" d="M' + x0 + ' ' + lev.toFixed(1) + ' q10 -4 20 0 t20 0 t20 0 t20 0"/></g>' +
      '<rect class="ac-tank" x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bot - top) + '" rx="6"/>' +
      '<path class="ac-pipe" d="M70 ' + bot + ' V' + (bot + 12) + ' H97"/><path class="ac-drain' + (moving ? ' is-on' : '') + '" style="stroke-width:' + wOut.toFixed(1) + '" d="M74 ' + (bot + 12) + ' H98"/><text class="ac-tkt" x="40" y="' + (bot + 17) + '" text-anchor="end">out</text>' +
      '<text class="ac-tank-v" x="50" y="' + ty.toFixed(1) + '" text-anchor="middle">' + esc(M.fmt(amt, 4)) + '</text><text class="ac-tank-u" x="50" y="' + (ty + 16).toFixed(1) + '" text-anchor="middle">' + esc(unit) + '</text></svg>';
  }

  /* ============================================================= explore (tools v2) */
  /* docs/tools-v2-calc-accumulation-brief.md. A rain barrel by a garden fence: f is the rate on the top sheet, the
     region swept from a to x is water, the pen draws g below on the same x scale and the barrel's level is g on the
     same vertical scale as the pen. Every number on the picture and in the cause line is read from what is drawn. */
  var uid = 0, KEY = 'apcalc-accumulation';
  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function cl(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  /* rounded half away from zero, with a hair of tolerance so an exact −0.125 computed as −0.12499999 shows −0.13 */
  function rnd(v, d){ var p = Math.pow(10, d == null ? 2 : d), a = Math.round(Math.abs(+v) * p + 1e-6) / p; return +v < 0 ? -a : a; }
  function clean(v, d){ var s = String(rnd(v, d)); if(s === '-0' || +s === 0) s = '0'; return s.replace('-', '−'); }
  /* "= 0.5" when the shown decimals are exact, "≈ 0.33" when they are not */
  function eqv(v, d){ return (Math.abs(v - rnd(v, d)) > 1e-7 ? '≈ ' : '= ') + clean(v, d); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var MEAS = null, MW = {};
  /* the drawn width of a label: measured once in a hidden svg text with the label's own font */
  function textW(s, px, cls){
    var k = px + '|' + (cls || '') + '|' + s; if(MW[k]) return MW[k];
    if(!MEAS || !MEAS.isConnected){ var sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'ac2-svg'); sv.setAttribute('aria-hidden', 'true'); sv.style.cssText = 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden'; MEAS = document.createElementNS(NS, 'text'); sv.appendChild(MEAS); document.body.appendChild(sv); }
    MEAS.setAttribute('class', 'ac2-lab ' + (cls || ''));
    MEAS.style.fontSize = px + 'px'; MEAS.textContent = s;
    var w = MEAS.getComputedTextLength ? MEAS.getComputedTextLength() : 0;
    if(!(w > 0)) return s.length * px * 0.62;
    return (MW[k] = w + 2);
  }
  function frameOf(xr, yr, L, Tp, W, H){
    return { x: xr, y: yr, L: L, T: Tp, R: L + W, B: Tp + H, W: W, H: H,
      sx: function(t){ return L + (t - xr[0]) / (xr[1] - xr[0]) * W; }, sy: function(t){ return Tp + (yr[1] - t) / (yr[1] - yr[0]) * H; },
      ix: function(p){ return xr[0] + (p - L) / W * (xr[1] - xr[0]); }, iy: function(p){ return yr[1] - (p - Tp) / H * (yr[1] - yr[0]); } };
  }
  var PEN = '<path class="ac2-pen-b" d="M0 0L5 -12L5 -44Q5 -48 0 -48Q-5 -48 -5 -44L-5 -12Z"/><path class="ac2-pen-n" d="M0 0L5 -12L-5 -12Z"/><rect class="ac2-pen-c" x="-5" y="-34" width="10" height="5"/>';

  function explore(host, data){
    var K = window.LevlKit2, nid = 'ac2-' + (++uid);
    var E = data.explore || {}, items = [];
    (E.graphs || []).forEach(function(g){ items.push({ type: 'graph', it: g }); });
    (E.formulas || []).forEach(function(g){ items.push({ type: 'formula', it: g }); });
    (E.tanks || []).forEach(function(g){ items.push({ type: 'tank', it: g }); });
    // tab: 'build' (Area so far) or 'net' (Net change). x is tab 1's upper limit; p and q are tab 2's from and to.
    // The d values (xd, ad, pd, qd) are where each is DRAWN; a tween moves them to their targets.
    var st = { item: 0, tab: 'build', a: 0, x: 0, p: 0, q: 0, xd: 0, ad: 0, pd: 0, qd: 0, vis: null, took: null, mode: 'explore',
      fill: 1, br: 1, rm: 1, r0: null, r1: null, fade: 1, ready: false, lastLv: null };
    var m = null, G = null, LS = null;

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'ac2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: 'build',
      items: [{ value: 'build', label: 'Area so far', short: 'Area so far' }, { value: 'net', label: 'Net change', short: 'Net change' }],
      onChange: function(v){ userActs(); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'ac2-pick'), pick = el('select', 'ac2-sel');
    pickWrap.innerHTML = '<span class="ac2-pick-k">Curve</span>';
    pick.setAttribute('aria-label', 'Graph of f');
    items.forEach(function(it, i){ var op = document.createElement('option'); op.value = String(i); op.textContent = it.type === 'tank' ? 'Unit 8: water tank' : it.it.name; if(it.type === 'tank') op.title = it.it.name; pick.appendChild(op); });
    var opOwn = document.createElement('option'); opOwn.value = 'own'; opOwn.textContent = 'Type your own…'; pick.appendChild(opOwn);
    pick.value = '0';
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el('div', 'ac2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="ac2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><defs></defs><g class="ac2-back"></g><g class="ac2-gback"></g><g class="ac2-water"></g><g class="ac2-front"></g><g class="ac2-gfront"></g><g class="ac2-dyn"></g><g class="ac2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), defs = svg.querySelector('defs'), gBack = svg.querySelector('.ac2-back'), gGB = svg.querySelector('.ac2-gback'),
      gW = svg.querySelector('.ac2-water'), gFr = svg.querySelector('.ac2-front'), gGF = svg.querySelector('.ac2-gfront'), gD = svg.querySelector('.ac2-dyn'), gT = svg.querySelector('.ac2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'ac2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var sweep = K.player({ min: 0, max: 1, speed: 1 / 4.5, labels: { play: 'Sweep across', pause: 'Pause', again: 'Sweep again', rest: 'Sweep across' },
      get: function(){ return sweepGet(); }, set: function(v){ sweepSet(v); }, before: function(){ return sweepStart(); }, onEnd: function(){ sweepEnd(); } });
    sweep.el.classList.add('is-sm');
    lines.appendChild(sweep.el);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* persistent drawn parts (attributes change per frame; nothing is rebuilt while it moves) */
    gW.innerHTML = '<g class="ac2-wclip"><path class="ac2-win"/><path class="ac2-wout"/><path class="ac2-wfront"/></g>';
    var wIn = gW.querySelector('.ac2-win'), wOut = gW.querySelector('.ac2-wout'), wFront = gW.querySelector('.ac2-wfront'), wClip = gW.querySelector('.ac2-wclip');
    gD.innerHTML = '<line class="ac2-aline"/><line class="ac2-pline"/><line class="ac2-qline"/><line class="ac2-stick"/><circle class="ac2-fdot" r="5"/><circle class="ac2-fdot2" r="4.5"/>' +
      '<g class="ac2-gclip"><path class="ac2-ginkh"/><path class="ac2-gink"/><line class="ac2-run"/><line class="ac2-brk"/><line class="ac2-tan"/></g><line class="ac2-guide"/>' +
      '<circle class="ac2-g0" r="4"/><circle class="ac2-gp" r="4.5"/><g class="ac2-pen">' + PEN + '</g>' +
      '<g class="ac2-bclip"><rect class="ac2-bwater"/><path class="ac2-bwave"/></g><line class="ac2-bmark"/><path class="ac2-sin"/><path class="ac2-sout"/>';
    function q(c){ return gD.querySelector('.' + c); }
    var D_ = { aline: q('ac2-aline'), pline: q('ac2-pline'), qline: q('ac2-qline'), stick: q('ac2-stick'), fdot: q('ac2-fdot'), fdot2: q('ac2-fdot2'),
      gclip: q('ac2-gclip'), inkh: q('ac2-ginkh'), ink: q('ac2-gink'), run: q('ac2-run'), brk: q('ac2-brk'), tan: q('ac2-tan'), guide: q('ac2-guide'),
      g0: q('ac2-g0'), gp: q('ac2-gp'), pen: q('ac2-pen'), bclip: q('ac2-bclip'), bw: q('ac2-bwater'), bwave: q('ac2-bwave'), bmark: q('ac2-bmark'), sin: q('ac2-sin'), sout: q('ac2-sout') };
    function at(e, o){ for(var k in o) e.setAttribute(k, o[k]); }
    function show(e, on){ e.style.display = on ? '' : 'none'; }

    /* ---------------------------------------------------- the model of the current curve */
    function isTank(){ return m && m.type === 'tank'; }
    function nm(){ return isTank() ? { f: 'R − D', g: 'A', v: 't' } : { f: 'f', g: 'g', v: 'x' }; }
    function build(item, a){
      var it = item.it, o = { type: item.type, it: it, a: a };
      if(item.type === 'graph'){
        var Pc = it.pieces; o.P = Pc; o.D = A.domain(Pc); o.f = function(t){ return A.val(Pc, t); };
        o.Gf = function(t){ return A.area(Pc, a, t); }; o.stops = A.specials(Pc); o.knots = A.knots(Pc).concat(o.stops);
      } else {
        var f;
        if(item.type === 'formula'){ f = M.fn(it.fn); o.D = it.x.slice(); o.stops = []; for(var v = Math.ceil(o.D[0] - 1e-9); v <= o.D[1] + 1e-9; v++) o.stops.push(v); }
        else { o.R = M.fn(it.R); o.Dout = M.fn(it.D); f = function(t){ return o.R(t) - o.Dout(t); }; o.D = [0, it.T]; o.stops = [0]; }
        o.f = f; o.knots = [];
        // the cumulative integral on a fine grid (for drawing), exact integrals for any single value
        var N = 900, xs = [], cum = [0];
        for(var i = 0; i <= N; i++) xs.push(o.D[0] + (o.D[1] - o.D[0]) * i / N);
        for(i = 1; i <= N; i++) cum.push(cum[i - 1] + M.integral(f, xs[i - 1], xs[i], 1e-12));
        var interp = function(t){ var u = (t - o.D[0]) / (o.D[1] - o.D[0]) * N, j = cl(Math.floor(u), 0, N - 1), w = u - j; return cum[j] + (cum[j + 1] - cum[j]) * w; };
        var base = interp(a), A0 = item.type === 'tank' ? it.A0 : 0;
        o.Gf = function(t){ return A0 + interp(t) - base; };
        o.Gx = function(t){ return A0 + M.integral(f, a, t, 1e-11); };
      }
      if(!o.Gx) o.Gx = o.Gf;
      // ranges: f (or R and D) on the top sheet, g on the bottom one (with 0, and the start amount for the tank)
      var fv = [], gv = [], n = 360;
      for(var k = 0; k <= n; k++){ var t = o.D[0] + (o.D[1] - o.D[0]) * k / n, y = o.f(t); if(o.type === 'tank'){ fv.push(o.R(t)); fv.push(o.Dout(t)); } else if(isFinite(y)) fv.push(y); var g = o.Gf(t); if(isFinite(g)) gv.push(g); }
      o.fmax = Math.max.apply(null, fv.map(Math.abs).concat([1e-9]));
      o.yF = yRange(fv);
      var lo = Math.min.apply(null, gv.concat([0])), hi = Math.max.apply(null, gv.concat([0])), sp = hi - lo || 1;
      o.yG = [lo - sp * 0.12, hi + sp * 0.16];
      if(o.type === 'tank') o.yG = [0, hi + sp * 0.16];
      return o;
    }
    function D0(){ return m.D[0]; } function D1(){ return m.D[1]; }
    function step(){ return 0.1; }
    function snapX(v){ var s = step(), x = Math.round(v / s) * s; x = cl(+x.toFixed(6), D0(), D1()); return x; }
    function isStopA(v){ return m.stops.some(function(s){ return Math.abs(s - v) < 1e-9; }); }
    /* the drawn g: the signed area from the DRAWN a to t (exact for the drawn picture at every frame of a change) */
    function gAt(t){ return m.Gf(t) - (isTank() ? 0 : m.Gf(st.ad)); }
    function gExact(t){ return m.Gx(t) - (isTank() ? 0 : m.Gx(st.ad)); }
    function gRange(){ if(!st.r0 || st.rm >= 1) return st.r1 || m.yG; var e = ease(st.rm); return [st.r0[0] + (st.r1[0] - st.r0[0]) * e, st.r0[1] + (st.r1[1] - st.r0[1]) * e]; }
    function sgn(v){ return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; }

    /* ---------------------------------------------------- geometry */
    function geo(W, H){
      var n = W < 560, g = { W: W, H: H, narrow: n };
      var BW = n ? 64 : cl(Math.round(W * 0.1), 96, 136), gap = n ? 14 : 26, pl = n ? 34 : 46, pr = n ? 6 : 16, pt = 10, tb = 26, mid = n ? 10 : 14, pb = 10;
      var avH = H - pt - tb - mid - tb - pb, H1 = Math.round(avH * 0.55), H2 = avH - H1;
      var iwMax = W - pl - pr - gap - BW - 10, xr = [D0(), D1()], pad = (xr[1] - xr[0]) * 0.035, X = [xr[0] - pad, xr[1] + pad], Y = m.yF.slice(), iw = iwMax;
      // equal scales leave room across on a wide stage: give the rate sheet up to 64% of the height first
      if(m.type === 'graph' && iwMax / (X[1] - X[0]) > H1 / (Y[1] - Y[0])){ H1 = Math.round(avH * cl(0.55 * (iwMax / (X[1] - X[0])) / (H1 / (Y[1] - Y[0])), 0.55, 0.64)); H2 = avH - H1; }
      if(m.type === 'graph'){
        // equal scales on the rate sheet: grid squares are square, a semicircle is round
        var kx = iwMax / (X[1] - X[0]), ky = H1 / (Y[1] - Y[0]), k = Math.min(kx, ky);
        if(kx > ky) iw = Math.round(k * (X[1] - X[0])); else { var cy = (Y[0] + Y[1]) / 2, hy = H1 / k / 2; Y = [cy - hy, cy + hy]; }
        g.ppu = k;
      }
      // the x axis (where the knobs ride) stays at least 30 px above the sheet's bottom, so the knobs never sit on the tick band
      if(m.type !== 'graph' && Y[0] > -30 * Y[1] / (H1 - 30)) Y[0] = -30 * Y[1] / (H1 - 30);
      var ox = Math.round((iwMax - iw) / 2), L = ox + pl;
      g.F = frameOf(X, Y, L, pt, iw, H1);
      g.T2 = pt + H1 + tb + mid; g.H2 = H2; g.L = L; g.iw = iw; g.ox = ox; g.pl = pl;
      g.Gp = frameOf(X, gRange(), L, g.T2, iw, H2);
      g.bx = L + iw + 10 + gap; g.bw = BW;
      return g;
    }
    function remapG(){ G.Gp = frameOf(G.F.x, gRange(), G.L, G.T2, G.iw, G.H2); }
    function axisY(){ var Fr = G.F; return cl(Fr.sy(0), Fr.T, Fr.B); }

    /* ---------------------------------------------------- the static picture: fence, sheets, grids, barrel */
    function ticksOf(r, px, nmin, step){
      if(step) return P.ticks(r[0], r[1], 0, step);
      var n = Math.max(nmin, Math.round(px)), t = P.ticks(r[0], r[1], n);
      for(var j = n + 1; t.length < 3 && j < 14; j++) t = P.ticks(r[0], r[1], j);
      return t;
    }
    function piLab(v){ var k = Math.round(v / (Math.PI / 2)); if(!k) return '0'; var s = k % 2 ? (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'π/2' : (Math.abs(k / 2) === 1 ? '' : Math.abs(k / 2)) + 'π'; return (k < 0 ? '−' : '') + s; }
    function xTicks(){
      var Fr = G.F, it = m.it;
      if(it.piX) return P.piTicks(Fr.x[0], Fr.x[1]).filter(function(v){ return G.narrow ? Math.abs(v / Math.PI - Math.round(v / Math.PI)) < 1e-9 || true : true; });
      if(m.type === 'graph') return ticksOf(Fr.x, 0, 0, G.ppu >= 26 ? 1 : 2);
      return ticksOf(Fr.x, Fr.W / (G.narrow ? 56 : 80), 4);
    }
    function drawBack(){
      var W = G.W, H = G.H, Fr = G.F, o = [];
      defs.innerHTML = '<linearGradient id="' + nid + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ac2s-sky0"/><stop offset="1" class="ac2s-sky1"/></linearGradient>' +
        '<linearGradient id="' + nid + '-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ac2s-in0"/><stop offset="1" class="ac2s-in1"/></linearGradient>' +
        '<linearGradient id="' + nid + '-wout" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ac2s-out0"/><stop offset="1" class="ac2s-out1"/></linearGradient>' +
        '<linearGradient id="' + nid + '-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ac2s-wd0"/><stop offset="0.45" class="ac2s-wd1"/><stop offset="1" class="ac2s-wd0"/></linearGradient>' +
        '<linearGradient id="' + nid + '-bw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ac2s-bw0"/><stop offset="0.5" class="ac2s-bw1"/><stop offset="1" class="ac2s-bw0"/></linearGradient>' +
        '<clipPath id="' + nid + '-cf"><rect x="' + Fr.L + '" y="' + Fr.T + '" width="' + Fr.W + '" height="' + Fr.H + '"/></clipPath>' +
        '<clipPath id="' + nid + '-cg"><rect x="' + G.L + '" y="' + (G.T2 - 2) + '" width="' + G.iw + '" height="' + (G.H2 + 4) + '"/></clipPath>' +
        '<clipPath id="' + nid + '-cb"><rect x="' + (G.bx + 7) + '" y="' + G.T2 + '" width="' + (G.bw - 14) + '" height="' + G.H2 + '"/></clipPath>';
      wClip.setAttribute('clip-path', 'url(#' + nid + '-cf)');
      D_.gclip.setAttribute('clip-path', 'url(#' + nid + '-cg)');
      D_.bclip.setAttribute('clip-path', 'url(#' + nid + '-cb)');
      wIn.setAttribute('fill', 'url(#' + nid + '-win)'); wOut.setAttribute('fill', 'url(#' + nid + '-wout)');
      // the garden: sky, a board fence, grass at the foot
      var gy = H - 16;
      o.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#' + nid + '-sky)"/>');
      var fy = Math.round(H * 0.08), boards = '', bw = G.narrow ? 26 : 34;
      for(var x = -((G.ox * 0.37) % bw); x < W; x += bw) boards += '<rect x="' + r1(x + 1) + '" y="' + fy + '" width="' + (bw - 2) + '" height="' + (gy - fy) + '" rx="2"/><path d="M' + r1(x + 1) + ' ' + fy + 'l' + ((bw - 2) / 2) + ' -9l' + ((bw - 2) / 2) + ' 9z"/>';
      o.push('<g class="ac2-fence">' + boards + '</g>');
      o.push('<rect class="ac2-rail" x="0" y="' + r1(fy + (gy - fy) * 0.18) + '" width="' + W + '" height="7"/><rect class="ac2-rail" x="0" y="' + r1(fy + (gy - fy) * 0.78) + '" width="' + W + '" height="7"/>');
      o.push('<rect class="ac2-grass" x="0" y="' + gy + '" width="' + W + '" height="' + (H - gy) + '"/>');
      var tufts = '', rnd = (function(){ var z = 11; return function(){ z = (z * 16807) % 2147483647; return z / 2147483647; }; })();
      for(var i = 0; i < W / 9; i++){ var tx = rnd() * W, ty = gy + 3 + rnd() * (H - gy - 3); tufts += 'M' + r1(tx) + ' ' + r1(ty) + 'l-2 -6M' + r1(tx) + ' ' + r1(ty) + 'l0.5 -7M' + r1(tx) + ' ' + r1(ty) + 'l3 -5'; }
      o.push('<path class="ac2-tuft" d="' + tufts + '"/>');
      // bushes and flowers along the fence where the sheets and the barrel leave it open
      var plants = '', gapsX = [[4, G.L - G.pl - 6], [G.bx + G.bw + 26, W - 4]];
      gapsX.forEach(function(gx, j){
        var w = gx[1] - gx[0]; if(w < 60) return;
        for(var b = 0; b < Math.min(4, Math.floor(w / 70)); b++){
          var cx = gx[0] + w * (b + 0.5) / Math.min(4, Math.floor(w / 70)), s = 16 + rnd() * 10;
          plants += '<g class="ac2-bush"><circle cx="' + r1(cx - s * 0.7) + '" cy="' + r1(gy - s * 0.5) + '" r="' + r1(s * 0.75) + '"/><circle cx="' + r1(cx + s * 0.6) + '" cy="' + r1(gy - s * 0.45) + '" r="' + r1(s * 0.7) + '"/><circle cx="' + r1(cx) + '" cy="' + r1(gy - s) + '" r="' + r1(s) + '"/></g>';
          var fh = 40 + rnd() * 50, fx = cx + (j ? -1 : 1) * s * 1.3;
          plants += '<path class="ac2-stem" d="M' + r1(fx) + ' ' + gy + 'q4 ' + r1(-fh / 2) + ' 0 ' + r1(-fh) + '"/><g class="ac2-flower"><circle cx="' + r1(fx) + '" cy="' + r1(gy - fh) + '" r="7"/><circle class="ac2-fc" cx="' + r1(fx) + '" cy="' + r1(gy - fh) + '" r="3"/></g>';
        }
      });
      o.push(plants);
      // the two sheets of graph paper, pinned to the fence (the margins hold the tick numbers)
      [[Fr.T, Fr.H], [G.T2, G.H2]].forEach(function(s){
        var x0 = G.L - G.pl + 2, y0 = s[0] - 6, w = G.iw + G.pl + 4, h = s[1] + 30;
        o.push('<rect class="ac2-shadow" x="' + (x0 + 2) + '" y="' + (y0 + 3) + '" width="' + w + '" height="' + h + '" rx="6"/><rect class="ac2-paper" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="6"/>');
        o.push('<circle class="ac2-pin" cx="' + r1(x0 + 10) + '" cy="' + (y0 + 1) + '" r="3.2"/><circle class="ac2-pin" cx="' + r1(x0 + w - 10) + '" cy="' + (y0 + 1) + '" r="3.2"/>');
      });
      // the barrel: wooden staves with a window cut in the front (the water inside shows), on the grass
      var bx = G.bx, bwd = G.bw, top = G.T2 - 16, bot = Math.min(H - 6, G.T2 + G.H2 + 8);
      o.push('<ellipse class="ac2-bshadow" cx="' + r1(bx + bwd / 2) + '" cy="' + r1(bot + 1) + '" rx="' + r1(bwd * 0.62) + '" ry="5"/>');
      o.push('<path class="ac2-barrel" fill="url(#' + nid + '-wood)" d="M' + r1(bx) + ' ' + r1(top) + 'Q' + r1(bx - 5) + ' ' + r1((top + bot) / 2) + ' ' + r1(bx) + ' ' + r1(bot) + 'L' + r1(bx + bwd) + ' ' + r1(bot) + 'Q' + r1(bx + bwd + 5) + ' ' + r1((top + bot) / 2) + ' ' + r1(bx + bwd) + ' ' + r1(top) + 'Z"/>');
      var stv = ''; for(var s2 = 1; s2 < 6; s2++){ var sx = bx + bwd * s2 / 6; stv += 'M' + r1(sx) + ' ' + r1(top + 2) + 'V' + r1(bot - 1); }
      o.push('<path class="ac2-stave" d="' + stv + '"/>');
      o.push('<rect class="ac2-bin" x="' + (bx + 7) + '" y="' + G.T2 + '" width="' + (bwd - 14) + '" height="' + G.H2 + '" fill="url(#' + nid + '-bw)"/>');
      o.push('<ellipse class="ac2-rim" cx="' + r1(bx + bwd / 2) + '" cy="' + r1(top) + '" rx="' + r1(bwd / 2) + '" ry="5"/>');
      gBack.innerHTML = o.join('');
      // front of the barrel: hoops and the window's frame; the downspout and the tap
      var f = [], wx0 = bx + 7, wx1 = bx + bwd - 7;
      f.push('<path class="ac2-hoop" d="M' + r1(bx - 2) + ' ' + r1(top + 6) + 'H' + r1(bx + bwd + 2) + 'M' + r1(bx - 2) + ' ' + r1(bot - 5) + 'H' + r1(bx + bwd + 2) + '"/>');
      f.push('<rect class="ac2-bframe" x="' + r1(wx0) + '" y="' + G.T2 + '" width="' + r1(wx1 - wx0) + '" height="' + G.H2 + '" rx="3"/>');
      var sp = bx + bwd * 0.32;
      G.spout = [sp, top - 10];
      f.push('<path class="ac2-pipe" d="M' + r1(sp) + ' 0V' + r1(top - 22) + 'q0 10 6 12"/>');
      G.tap = [bx + bwd + 3, G.T2 + G.H2 - 10];
      f.push('<path class="ac2-tap" d="M' + r1(bx + bwd - 1) + ' ' + r1(G.tap[1]) + 'h10v6"/>');
      var fp = frontParts();
      gBack.insertAdjacentHTML('beforeend', fp.grid);
      gFr.innerHTML = fp.front + f.join('');
      drawG();
    }
    /* the rate sheet: grid (under the water), axes, ticks and the curve (over it) */
    function frontParts(){
      var Fr = G.F, o = [], xt = xTicks(), yt = m.type === 'graph' ? ticksOf(Fr.y, 0, 0, G.ppu >= 26 ? 1 : 2) : ticksOf(Fr.y, Fr.H / 40, 3);
      var gl = '';
      xt.forEach(function(t){ gl += 'M' + r1(Fr.sx(t)) + ' ' + Fr.T + 'V' + Fr.B; });
      yt.forEach(function(t){ gl += 'M' + Fr.L + ' ' + r1(Fr.sy(t)) + 'H' + Fr.R; });
      var ax = '';
      if(Fr.y[0] <= 0 && Fr.y[1] >= 0) ax += 'M' + Fr.L + ' ' + r1(Fr.sy(0)) + 'H' + Fr.R;
      if(Fr.x[0] <= 0 && Fr.x[1] >= 0) ax += 'M' + r1(Fr.sx(0)) + ' ' + Fr.T + 'V' + Fr.B;
      o.push('<path class="ac2-axis" d="' + ax + '"/>');
      // the curve itself, sampled every 2 px with the corners in
      if(isTank()) o.push('<path class="ac2-curveh" d="' + curveD(m.R) + '"/><path class="ac2-curve is-in" d="' + curveD(m.R) + '"/><path class="ac2-curveh" d="' + curveD(m.Dout) + '"/><path class="ac2-curve is-out" d="' + curveD(m.Dout) + '"/>');
      else o.push('<path class="ac2-curveh" d="' + curveD(m.f) + '"/><path class="ac2-curve" d="' + curveD(m.f) + '"/>');
      var tk = '';
      G.tickF = [];
      xt.forEach(function(t, i){ var s = m.it.piX ? piLab(t) : clean(t); G.tickF.push([Fr.sx(t), s]); tk += '<text class="ac2-tick is-x" data-i="' + i + '" x="' + r1(Fr.sx(t)) + '" y="' + (Fr.B + 17) + '" text-anchor="middle">' + s + '</text>'; });
      yt.forEach(function(t){ var Y = Fr.sy(t); if(Y < Fr.T + 6 || Y > Fr.B - 4) return; tk += '<text class="ac2-tick" x="' + (Fr.L - 7) + '" y="' + r1(Y + 4) + '" text-anchor="end">' + clean(t) + '</text>'; });
      o.push('<g class="ac2-ticks ac2-fticks">' + tk + '</g>');
      return { grid: '<path class="ac2-grid" d="' + gl + '"/>', front: o.join('') };
    }
    function curveD(f){
      var Fr = G.F, lo = D0(), hi = D1(), n = Math.max(60, Math.round((Fr.sx(hi) - Fr.sx(lo)) / 2)), xs = [];
      for(var i = 0; i <= n; i++) xs.push(lo + (hi - lo) * i / n);
      (m.knots || []).forEach(function(k){ if(k > lo && k < hi) xs.push(k); });
      xs.sort(function(p, q2){ return p - q2; });
      var d = '', pen = false;
      xs.forEach(function(x){ var y = f(x); if(!isFinite(y)){ pen = false; return; } d += (pen ? 'L' : 'M') + r1(Fr.sx(x)) + ' ' + r1(cl(Fr.sy(y), Fr.T - 40, Fr.B + 40)); pen = true; });
      return d;
    }
    /* the g sheet: grid, axes and ticks (redrawn while its range changes) */
    function drawG(){
      var Gp = G.Gp, xt = xTicks(), yt = ticksOf(Gp.y, Gp.H / 38, 3), o = [], gl = '';
      xt.forEach(function(t){ gl += 'M' + r1(Gp.sx(t)) + ' ' + Gp.T + 'V' + Gp.B; });
      yt.forEach(function(t){ gl += 'M' + Gp.L + ' ' + r1(Gp.sy(t)) + 'H' + Gp.R; });
      o.push('<path class="ac2-grid" d="' + gl + '"/>');
      var ax = '';
      if(Gp.y[0] <= 0 && Gp.y[1] >= 0) ax += 'M' + Gp.L + ' ' + r1(Gp.sy(0)) + 'H' + Gp.R;
      if(Gp.x[0] <= 0 && Gp.x[1] >= 0) ax += 'M' + r1(Gp.sx(0)) + ' ' + Gp.T + 'V' + Gp.B;
      o.push('<path class="ac2-axis" d="' + ax + '"/>');
      gGB.innerHTML = o.join('');
      var tk = '';
      xt.forEach(function(t){ tk += '<text class="ac2-tick" x="' + r1(Gp.sx(t)) + '" y="' + (Gp.B + 17) + '" text-anchor="middle">' + (m.it.piX ? piLab(t) : clean(t)) + '</text>'; });
      G.tickG = [];
      yt.forEach(function(t){ var Y = Gp.sy(t); if(Y < Gp.T + 6 || Y > Gp.B - 4) return; G.tickG.push(Y); tk += '<text class="ac2-tick" x="' + (Gp.L - 7) + '" y="' + r1(Y + 4) + '" text-anchor="end">' + clean(t, isTank() ? 0 : 2) + '</text>'; });
      gGF.innerHTML = '<g class="ac2-ticks">' + tk + '</g>';
    }

    /* ---------------------------------------------------- the water: the region from u to v, split where the rate changes sign */
    function waterD(u, v){
      var out = { pos: '', neg: '' };
      var lo = Math.min(u, v), hi = Math.max(u, v); if(hi - lo < 1e-9) return out;
      var Fr = G.F, top = isTank() ? m.R : m.f, base = isTank() ? m.Dout : function(){ return 0; };
      var dif = function(t){ return top(t) - base(t); };
      var n = Math.max(6, Math.ceil((Fr.sx(hi) - Fr.sx(lo)) / 2)), xs = [];
      for(var i = 0; i <= n; i++) xs.push(lo + (hi - lo) * i / n);
      (m.knots || []).forEach(function(k){ if(k > lo && k < hi) xs.push(k); });
      xs.sort(function(p, q2){ return p - q2; });
      var run = [], cur = 0;
      function flush(){
        if(run.length > 1){
          var d = 'M' + run.map(function(t){ return r1(Fr.sx(t)) + ' ' + r1(Fr.sy(top(t))); }).join('L') + 'L' + run.slice().reverse().map(function(t){ return r1(Fr.sx(t)) + ' ' + r1(Fr.sy(base(t))); }).join('L') + 'Z';
          if(cur > 0) out.pos += d; else out.neg += d;
        }
        run = [];
      }
      for(i = 0; i < xs.length; i++){
        var t = xs[i], s = sgn(dif(t));
        if(!isFinite(dif(t))){ flush(); continue; }
        if(s && cur && s !== cur){ var z = M.root(dif, xs[i - 1], t); if(isFinite(z)){ run.push(z); flush(); run.push(z); } else flush(); }
        if(s) cur = s;
        run.push(t);
      }
      if(!cur) cur = 1;
      flush();
      return out;
    }

    /* ---------------------------------------------------- the moving parts (every frame) */
    var boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var c = boxes[i]; if(b[0] < c[2] + 5 && c[0] < b[2] + 5 && b[1] < c[3] + 5 && c[1] < b[3] + 5) return false; } return !curveHit(b); }
    /* the drawn curves (f, or R and D, and g's ink) as pixel points: a label never sits on one */
    var curvePts = [];
    function curveHit(b){ for(var i = 0; i < curvePts.length; i++){ var p = curvePts[i]; if(p[0] > b[0] - 2 && p[0] < b[2] + 2 && p[1] > b[1] - 2 && p[1] < b[3] + 2) return true; } return false; }
    function sampleCurves(){
      var Fr = G.F, Gp = G.Gp, pts = [], n = Math.round(Fr.W / 3);
      var fs = isTank() ? [m.R, m.Dout] : [m.f];
      for(var i = 0; i <= n; i++){
        var t = D0() + (D1() - D0()) * i / n;
        fs.forEach(function(f){ var y = f(t); if(isFinite(y)) pts.push([Fr.sx(t), Fr.sy(y)]); });
        var gi = drawn.net ? [D0(), D1()] : st.vis;
        if(gi && t >= gi[0] && t <= gi[1]){ var g = gAt(t); if(isFinite(g)) pts.push([Gp.sx(t), Gp.sy(g)]); }
      }
      curvePts = pts;
    }
    function inRect(b, r){ return b[0] >= r[0] && b[2] <= r[2] && b[1] >= r[1] && b[3] <= r[3]; }
    /* a label at the first candidate inside its area and clear of the others: [x, y baseline, anchor] */
    function place(text, cls, cands, area, px){
      px = px || 13; var w = textW(text, px, cls), h = px + 2, i, b;
      function boxOf(c){ var x0 = c[2] === 'end' ? c[0] - w : c[2] === 'middle' ? c[0] - w / 2 : c[0]; return [x0 - 2, c[1] - h + 2, x0 + w + 2, c[1] + 4]; }
      for(i = 0; i < cands.length; i++){ b = boxOf(cands[i]); if(inRect(b, area) && free(b)){ boxes.push(b); return '<text class="ac2-lab ' + cls + '"' + (px !== 13 ? ' style="font-size:' + px + 'px"' : '') + ' x="' + r1(cands[i][0]) + '" y="' + r1(cands[i][1]) + '" text-anchor="' + (cands[i][2] || 'start') + '">' + esc(text) + '</text>'; } }
      return '';
    }
    function blockDom(e, pad){
      if(!e || e.hidden || e.style.visibility === 'hidden') return;
      // a knob is a 44 px square centred on its style position: read from the style, so a frame forces no layout
      var kk = layer.scale() || 1;
      if(e.classList.contains('tk2-knob') && e.style.left && !e.closest('[hidden]')){
        var cx = parseFloat(e.style.left) / kk, cy = parseFloat(e.style.top) / kk, hk = 22 / kk;
        if(isFinite(cx) && isFinite(cy)){ boxes.push([cx - hk - (pad || 0), cy - hk - (pad || 0), cx + hk + (pad || 0), cy + hk + (pad || 0)]); return; }
      }
      if(!e.offsetWidth || e.closest('[hidden]')) return;
      // where it is going, not where a (reduced motion) transition still draws it
      e.style.transition = 'none';
      var r = e.getBoundingClientRect(), sr = scene.getBoundingClientRect(), k = layer.scale() || 1; pad = pad || 0;
      e.style.transition = '';
      if(!r.width) return;
      boxes.push([(r.left - sr.left) / k - pad, (r.top - sr.top) / k - pad, (r.right - sr.left) / k + pad, (r.bottom - sr.top) / k + pad]);
    }
    function lineAt(e, x, y0, y1){ at(e, { x1: r1(x), x2: r1(x), y1: r1(y0), y2: r1(y1) }); }

    var drawn = {};   // what the last frame drew, read back for the words: x, f, g, level, from, to, area
    function draw(){
      if(!G) return;
      var Fr = G.F, Gp = G.Gp, net = st.tab === 'net', ax = axisY(), t0 = performance.now();
      var u = net ? st.pd : (isTank() ? 0 : st.ad), vEnd = net ? st.qd : st.xd;
      var v = net ? st.pd + (st.qd - st.pd) * st.fill : vEnd;
      // the water
      var w = waterD(u, v);
      wIn.setAttribute('d', w.pos); wOut.setAttribute('d', w.neg);
      var fv = isTank() ? null : m.f(v);
      if(Math.abs(v - u) > 1e-9){ var yTop = isTank() ? Fr.sy(m.R(v)) : Fr.sy(fv), yBase = isTank() ? Fr.sy(m.Dout(v)) : ax; wFront.setAttribute('d', 'M' + r1(Fr.sx(v)) + ' ' + r1(yTop) + 'V' + r1(yBase)); } else wFront.setAttribute('d', '');
      // the lower limit (tab 1) or the from and to lines (tab 2)
      show(D_.aline, !net && !isTank()); show(D_.pline, net); show(D_.qline, net);
      if(!net && !isTank()) lineAt(D_.aline, Fr.sx(st.ad), Fr.T, Fr.B);
      if(net){ lineAt(D_.pline, Fr.sx(st.pd), Fr.T, Fr.B); lineAt(D_.qline, Fr.sx(st.qd), Fr.T, Fr.B); }
      // the height of the rate at x: a stick from the axis (or D) to f (or R), with a dot
      var xs = net ? st.qd : st.xd, fx = isTank() ? m.R(xs) - m.Dout(xs) : m.f(xs);
      var sTop = isTank() ? Fr.sy(m.R(xs)) : Fr.sy(fx), sBot = isTank() ? Fr.sy(m.Dout(xs)) : ax;
      var showStick = !net || st.fill >= 1;
      show(D_.stick, showStick && isFinite(fx)); show(D_.fdot, showStick && isFinite(fx)); show(D_.fdot2, showStick && isTank());
      if(showStick && isFinite(fx)){
        lineAt(D_.stick, Fr.sx(xs), sBot, sTop); D_.stick.setAttribute('class', 'ac2-stick ' + (fx >= 0 ? 'is-in' : 'is-out'));
        at(D_.fdot, { cx: r1(Fr.sx(xs)), cy: r1(sTop), 'class': 'ac2-fdot ' + (isTank() ? 'is-in' : fx >= 0 ? 'is-in' : 'is-out') });
        if(isTank()) at(D_.fdot2, { cx: r1(Fr.sx(xs)), cy: r1(sBot), 'class': 'ac2-fdot2 is-out' });
      }
      // g: tab 1 inks where x has been; tab 2 the whole curve
      var gi = net ? [D0(), D1()] : st.vis;
      var d = '';
      if(gi && gi[1] - gi[0] > 1e-9){
        var n = Math.max(8, Math.ceil((Gp.sx(gi[1]) - Gp.sx(gi[0])) / 2)), pen = false;
        for(var i = 0; i <= n; i++){ var t = gi[0] + (gi[1] - gi[0]) * i / n, y = gAt(t); if(!isFinite(y)){ pen = false; continue; } d += (pen ? 'L' : 'M') + r1(Gp.sx(t)) + ' ' + r1(Gp.sy(y)); pen = true; }
      }
      D_.ink.setAttribute('d', d); D_.inkh.setAttribute('d', d);
      // the pen (tab 1) or the bracket (tab 2), and the level the barrel reads
      var gx = gAt(xs), gpx = Gp.sy(gx), gu = gAt(net ? st.pd : (isTank() ? 0 : st.ad));
      show(D_.pen, !net); show(D_.tan, !net && isFinite(fx)); show(D_.run, net); show(D_.brk, net); show(D_.gp, net);
      var g0x = net ? st.pd : (isTank() ? 0 : st.ad);
      at(D_.g0, { cx: r1(Gp.sx(g0x)), cy: r1(Gp.sy(gu)) });
      var level = gpx;
      if(!net){
        D_.pen.setAttribute('transform', 'translate(' + r1(Gp.sx(xs)) + ' ' + r1(gpx) + ') rotate(32)');
        if(isFinite(fx)){ var kx = Gp.W / (Gp.x[1] - Gp.x[0]), ky = Gp.H / (Gp.y[1] - Gp.y[0]), vx = kx, vy = -fx * ky, L2 = Math.hypot(vx, vy), hl = G.narrow ? 22 : 30; at(D_.tan, { x1: r1(Gp.sx(xs) - vx / L2 * hl), y1: r1(gpx - vy / L2 * hl), x2: r1(Gp.sx(xs) + vx / L2 * hl), y2: r1(gpx + vy / L2 * hl) }); drawn.tanEnd = [Gp.sx(xs) + vx / L2 * hl, gpx + vy / L2 * hl]; }
      } else {
        var e = st.br, yq = Gp.sy(gu) + (gpx - Gp.sy(gu)) * e;
        at(D_.run, { x1: r1(Gp.sx(st.pd)), x2: r1(Gp.sx(st.qd)), y1: r1(Gp.sy(gu)), y2: r1(Gp.sy(gu)) });
        lineAt(D_.brk, Gp.sx(st.qd), Gp.sy(gu), yq); D_.brk.setAttribute('class', 'ac2-brk ' + (gx >= gu ? 'is-in' : 'is-out'));
        at(D_.gp, { cx: r1(Gp.sx(st.qd)), cy: r1(gpx), opacity: e >= 1 ? 1 : 0 });
        level = net && st.fill < 1 ? Gp.sy(gAt(v)) : gpx;
      }
      // the barrel's level is the pen's height (or the to point's), the same vertical scale
      var lv = cl(level, Gp.T, Gp.B), bx = G.bx;
      at(D_.bw, { x: r1(bx + 7), y: r1(lv), width: G.bw - 14, height: r1(Gp.B - lv + 2) });
      var wv = ''; for(var j = 0; j < 4; j++) wv += (j ? 't' : 'q' + r1((G.bw - 14) / 8) + ' -3 ') + (j ? r1((G.bw - 14) / 4) + ' 0' : r1((G.bw - 14) / 4) + ' 0');
      D_.bwave.setAttribute('d', 'M' + r1(bx + 7) + ' ' + r1(lv) + wv);
      at(D_.guide, { x1: r1(net ? Gp.sx(st.qd) : Gp.sx(xs) + 6), x2: r1(bx + 7), y1: r1(lv), y2: r1(lv) });
      // the start mark on the barrel: g = 0 at a (tab 1), g(from) in tab 2, the starting amount for the tank
      var my = cl(Gp.sy(net ? gu : (isTank() ? m.it.A0 : 0)), Gp.T, Gp.B);
      at(D_.bmark, { x1: r1(bx + 3), x2: r1(bx + G.bw - 3), y1: r1(my), y2: r1(my) });
      // streams: in from the downspout while the level rises, out of the tap while it falls (the tank: both, sized by R and D)
      var dl = st.lastLv == null ? 0 : st.lastLv - lv; st.lastLv = lv;
      var moving = Math.abs(dl) > 0.04;
      var inW = 0, outW = 0;
      if(moving){
        if(isTank()){ inW = 2 + 7 * m.R(xs) / m.fmax; outW = 2 + 7 * m.Dout(xs) / m.fmax; }
        else if(dl > 0) inW = 2 + 7 * Math.abs(fx) / m.fmax; else outW = 2 + 7 * Math.abs(fx) / m.fmax;
        flowOn();
      }
      if(inW) { D_.sin.setAttribute('d', 'M' + r1(G.spout[0] + 6) + ' ' + r1(G.spout[1]) + 'V' + r1(lv)); D_.sin.style.strokeWidth = r1(inW) + 'px'; D_.sin.classList.add('is-on'); }
      else if(moving) D_.sin.classList.remove('is-on');
      if(outW){ D_.sout.setAttribute('d', 'M' + r1(G.tap[0] + 10) + ' ' + r1(G.tap[1] + 6) + 'V' + r1(G.H - 4)); D_.sout.style.strokeWidth = r1(outW) + 'px'; D_.sout.classList.add('is-on'); }
      else if(moving) D_.sout.classList.remove('is-on');
      // what is drawn, read back from the picture: the cause line and the labels use these
      drawn = { x: Fr.ix(+(Fr.sx(xs)).toFixed(3)), xs: xs, f: fx, g: Gp.iy(lv), gRaw: gx, level: lv, from: st.pd, to: st.qd, u: u, v: v, gu: gu, net: net, tanEnd: drawn.tanEnd };
      drawn.area = net ? gx - gu : null;
      Hx.place(); Ha.place(); Hp.place();
      placeAll();
      words();
      Hx.knob.setAttribute('aria-valuetext', valueText());
      svg.setAttribute('aria-label', picLabel());
      st.ms = performance.now() - t0;
    }
    var flowT = 0;
    function flowOn(){ clearTimeout(flowT); flowT = setTimeout(function(){ D_.sin.classList.remove('is-on'); D_.sout.classList.remove('is-on'); st.lastLv = null; }, 220); }

    /* ---------------------------------------------------- labels on the picture */
    function placeAll(){
      var Fr = G.F, Gp = G.Gp, out = [], net = drawn.net, xs = drawn.xs, fx = drawn.f;
      boxes = []; sampleCurves();
      [].slice.call(layer.el.querySelectorAll('.tk2-knob, .tk2-tag:not([hidden]), .tk2-cue, .tk2-chip')).forEach(function(e){ blockDom(e, 3); });
      // a y tick number a knob would cover hides (the knobs ride the x axis near the sheet's left edge)
      var kb = boxes.slice(); 
      [].slice.call(gFr.querySelectorAll('.ac2-fticks text:not(.is-x)')).forEach(function(t){ var y = +t.getAttribute('y'), x1 = +t.getAttribute('x'), w = textW(t.textContent, 12, 'ac2-tick'), b = [x1 - w, y - 12, x1, y + 3]; t.style.visibility = kb.some(function(c){ return b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3]; }) ? 'hidden' : ''; });
      var fA = [Fr.L + 2, Fr.T + 2, Fr.R - 2, Fr.B - 2], gA = [Gp.L + 2, Gp.T + 2, Gp.R - 2, Gp.B - 2];
      // the x mark in the tick band: "x = 3" (tab 2: "from 1", "to 4"); the tick numbers it would touch hide
      var bandY = Fr.B + 17, band = [Fr.L - 30, Fr.B + 3, Fr.R + 30, Fr.B + 24], hid = {};
      function bandLab(xp, text, cls, anchor){
        var w = textW(text, 13, cls), x0 = cl(anchor === 'end' ? xp - w : anchor === 'start' ? xp : xp - w / 2, Fr.L - G.pl + 6, Fr.R + 6 - w), b = [x0 - 2, Fr.B + 4, x0 + w + 2, Fr.B + 22];
        (G.tickF || []).forEach(function(t, i){ var tw = textW(t[1], 12, 'ac2-tick'); if(t[0] + tw / 2 > b[0] - 4 && t[0] - tw / 2 < b[2] + 4) hid[i] = 1; });
        boxes.push(b);
        return '<text class="ac2-lab ac2-xlab ' + cls + '" x="' + r1(x0) + '" y="' + bandY + '">' + esc(text) + '</text>';
      }
      var V = nm().v;
      if(!net){
        out.push(bandLab(Fr.sx(xs), V + ' = ' + clean(drawn.x, 2), 'is-x'));
        if(!isTank()){
          // "a = 0" under its knob, or beside it on the side away from x when x is close (a phone), or not at all
          var pa = Fr.sx(st.ad), px2 = Fr.sx(xs), ta = 'a = ' + clean(st.ad, 2), wa = textW(ta, 13, 'is-a'), wx = textW(V + ' = ' + clean(drawn.x, 2), 13, 'is-x'), dd = Math.abs(pa - px2);
          if(dd > (wa + wx) / 2 + 10) out.push(bandLab(pa, ta, 'is-a'));
          else if(dd > wx / 2 + 12) out.push(bandLab(pa + (pa < px2 ? 4 : -4), ta, 'is-a', pa < px2 ? 'end' : 'start'));
        }
      } else {
        var pr = Fr.sx(st.pd), qr = Fr.sx(st.qd), lft = pr < qr, tp = 'from ' + clean(st.pd, 2), tq = 'to ' + clean(st.qd, 2);
        var wp = textW(tp, 13, 'is-a'), wq = textW(tq, 13, 'is-x');
        if(Math.abs(qr - pr) < (wp + wq) / 2 + 12){
          // close together: side by side about their middle, kept inside the band
          var mid = cl((pr + qr) / 2, Fr.L - G.pl + 10 + (lft ? wp : wq), Fr.R + 2 - (lft ? wq : wp));
          out.push(bandLab(mid + (lft ? -6 : 6), tp, 'is-a', lft ? 'end' : 'start'));
          out.push(bandLab(mid + (lft ? 6 : -6), tq, 'is-x', lft ? 'start' : 'end'));
        } else { out.push(bandLab(pr, tp, 'is-a')); out.push(bandLab(qr, tq, 'is-x')); }
      }
      [].slice.call(gFr.querySelectorAll('.ac2-fticks text.is-x')).forEach(function(t){ t.style.visibility = hid[+t.getAttribute('data-i')] ? 'hidden' : ''; });
      // keep labels off the dots, the pen and the bracket
      var dx = Fr.sx(xs), dy = isTank() ? Fr.sy(m.R(xs)) : Fr.sy(isFinite(fx) ? fx : 0);
      boxes.push([dx - 6, dy - 6, dx + 6, dy + 6]);
      var px = Gp.sx(xs), py = Gp.sy(drawn.gRaw);
      if(!net) boxes.push([px - 6, py - 44, px + 30, py + 6]);
      // the rate's value at x
      if(isFinite(fx) && (!net || st.fill >= 1)){
        var ft = isTank() ? 'R − D = ' + clean(fx, 1) : 'f(' + clean(drawn.x) + ') = ' + clean(fx);
        var up = isTank() || fx >= 0, cy = up ? dy - 10 : dy + 20;
        // near the dot first, then farther up and down and a little to either side (never so far it reads as another point's)
        var vc = [[dx + 9, cy, 'start'], [dx - 9, cy, 'end']];
        [0, 36].forEach(function(ox){ [-10, 20, -24, 34, -38, 48, -52, 62].forEach(function(o){ var yy = dy + (up ? o : -o + 10); vc.push([dx + 9 + ox, yy, 'start'], [dx - 9 - ox, yy, 'end']); if(!ox) vc.push([dx, yy, 'middle']); }); });
        out.push(place(ft, fx >= 0 ? 'is-in' : 'is-out', vc, fA, 12.5));
      }
      // the slope at the pen
      if(!net && isFinite(fx) && drawn.tanEnd){ var te = drawn.tanEnd; out.push(place('slope ' + clean(fx, isTank() ? 1 : 2), 'is-g', [[te[0] + 4, te[1] - 6, 'start'], [te[0] + 4, te[1] + 16, 'start'], [px - 34, py + 22, 'end'], [px + 34, py + 22, 'start'], [px - 34, py - 12, 'end'], [px + 12, py + 34, 'start'], [px - 12, py + 34, 'end'], [px + 44, py - 2, 'start'], [px - 44, py - 2, 'end'], [px + 12, py - 50, 'start'], [px - 12, py - 50, 'end']], gA, 12)); }
      // the rise between from and to, beside the bracket
      if(net && st.br >= 1){ var ry = (Gp.sy(drawn.gu) + py) / 2 + 4, rt = (drawn.area >= 0 ? '+' : '−') + clean(Math.abs(drawn.area), isTank() ? 1 : 2) + (isTank() ? ' L' : ''); out.push(place(rt, drawn.area >= 0 ? 'is-in' : 'is-out', [[Gp.sx(st.qd) + 8, ry, 'start'], [Gp.sx(st.qd) - 8, ry, 'end'], [Gp.sx(st.qd) + 8, py - 8, 'start'], [Gp.sx(st.qd) - 8, py - 8, 'end']], gA, 13)); }
      // the curve's names (after the value at x, each with many spots so it always lands)
      if(isTank()){
        out.push(nameOn(m.R, 'R in', 'is-in', fA)); out.push(nameOn(m.Dout, 'D out', 'is-out', fA));
      } else out.push(nameOn(m.f, 'f', 'is-f', fA));
      out.push(gName(gA));
      // the regions: "flowing in" on the biggest blue run, "draining" on the biggest amber one
      regionLabels(out, fA);
      // the barrel: its amount at the level, and the start mark
      var bA = [G.bx + 4, Gp.T - 30, G.bx + G.bw - 4, Gp.B + 2], cx = G.bx + G.bw / 2, lv = drawn.level, val = clean(drawn.g, isTank() ? 0 : 2) + (isTank() ? ' L' : '');
      out.push(place(val, 'is-g ac2-bval', [[cx, lv + 18, 'middle'], [cx, lv - 8, 'middle'], [cx, lv + 34, 'middle']], bA, G.narrow ? 12 : 13));
      var my = cl(Gp.sy(net ? drawn.gu : (isTank() ? m.it.A0 : 0)), Gp.T, Gp.B), sA = [G.bx + 4, Gp.T - 30, G.W - 2, Gp.B + 4];
      boxes.push([G.bx + 3, my - 1, G.bx + G.bw - 3, my + 1]);
      out.push(place(net ? 'from' : 'start', 'is-a ac2-bmk', [[G.bx + G.bw + 8, my + 4, 'start'], [cx, my + 16, 'middle'], [cx, my - 6, 'middle'], [cx, my + 30, 'middle'], [cx, my - 20, 'middle'], [G.bx + G.bw + 4, my - 8, 'start'], [G.bx + G.bw + 4, my + 18, 'start']], sA, 12));
      gT.innerHTML = out.join('');
      G.labelsN = out.filter(Boolean).length;
    }
    function nameOn(f, text, cls, area){
      var Fr = G.F, c = [], w = textW(text, 13, cls);
      var fr = [0.06, 0.94, 0.2, 0.8, 0.5, 0.35, 0.65]; for(var q = 0.03; q < 0.98; q += 0.04) fr.push(q);
      [[-9, 0], [21, 0], [4, 1], [4, -1], [-20, 0], [32, 0], [-31, 0], [44, 0]].forEach(function(o){ fr.forEach(function(s){ var x = D0() + (D1() - D0()) * s, y = f(x); if(!isFinite(y)) return; var X2 = Fr.sx(x), Y = Fr.sy(y); c.push([X2 + o[1] * (w / 2 + 8), Y + o[0], 'middle']); }); });
      return place(text, cls, c, area, 13);
    }
    function gName(area){
      var Gp = G.Gp, c = [], txt = isTank() ? 'A(t), liters' : 'g(x)';
      c.push([Gp.L + 8, Gp.T + 16, 'start'], [Gp.R - 8, Gp.T + 16, 'end'], [Gp.L + 8, Gp.B - 8, 'start'], [Gp.R - 8, Gp.B - 8, 'end']);
      return place(txt, 'is-gname', c, area, 13);
    }
    function regionLabels(out, area){
      var Fr = G.F, u = drawn.u, v = drawn.v, lo = Math.min(u, v), hi = Math.max(u, v);
      if(hi - lo < 1e-6) return;
      var dif = isTank() ? function(t){ return m.R(t) - m.Dout(t); } : m.f, top = isTank() ? m.R : m.f, base = isTank() ? m.Dout : function(){ return 0; };
      var best = { 1: null, '-1': null }, n = 60;
      for(var i = 0; i <= n; i++){ var t = lo + (hi - lo) * i / n, s = sgn(dif(t)); if(!s) continue; var hgt = Math.abs(Fr.sy(top(t)) - Fr.sy(base(t))); if(!best[s] || hgt > best[s].h) best[s] = { t: t, h: hgt }; }
      [[1, 'flowing in', 'is-in'], [-1, 'draining', 'is-out']].forEach(function(r){
        var b = best[r[0]]; if(!b || b.h < 22) return;
        var X2 = Fr.sx(b.t), ym = (Fr.sy(top(b.t)) + Fr.sy(base(b.t))) / 2 + 5, w = textW(r[1], 12.5, r[2]);
        // inside the water only: the label's box must sit between the curve and the base all along its width
        var c = [];
        [0, -w * 0.4, w * 0.4, -w * 0.8, w * 0.8].forEach(function(o2){ c.push([X2 + o2, ym, 'middle']); });
        var cands = c.filter(function(cc){ var x0 = cc[0] - w / 2, x1 = cc[0] + w / 2; if(Fr.ix(x0) < lo || Fr.ix(x1) > hi) return false; for(var k = 0; k <= 6; k++){ var tx = Fr.ix(x0 + (x1 - x0) * k / 6), a1 = Fr.sy(top(tx)), a2 = Fr.sy(base(tx)); if(sgn(dif(tx)) !== r[0] || Math.min(a1, a2) > cc[1] - 15 || Math.max(a1, a2) < cc[1] + 3) return false; } return true; });
        out.push(place(r[1], 'ac2-rlab ' + r[2], cands, area, 12.5));
      });
    }

    /* ---------------------------------------------------- the words: the cause line, read from the drawn frame */
    /* the chain, as long as the line has room for: full, then shorter, then the phone form. The line keeps one height
       (one row at 1280 px and wider, two below; the kit's on phones), so the picture never jumps. */
    var causeLvl = {}, causeFit = {};
    /* measuring the line forces a layout, so it is measured only when the words are longer than any that already
       fitted at this level (a sweep or a drag then costs no layout for the words) */
    function words(){
      if(st.took){ cause.take(st.took); return; }
      var key = (G ? G.W : 0) + '|' + st.tab + '|' + (isTank() ? 't' : 'f') + '|' + window.innerWidth, lv = G && G.W < 600 ? 2 : (causeLvl[key] || 0);
      var ch = chain(lv), n = chLen(ch);
      cause.set(ch);
      if(lv < 2 && n > (causeFit[key + lv] || 0)){
        var room = window.innerWidth >= 1280 ? 46 : 84;
        while(lv < 2 && cause.el.scrollHeight > room + 1){ lv++; ch = chain(lv); n = chLen(ch); cause.set(ch); }
        causeFit[key + lv] = Math.max(causeFit[key + lv] || 0, n);
      }
      causeLvl[key] = Math.max(causeLvl[key] || 0, lv);
    }
    function chLen(ch){ var n = 0; ch.forEach(function(q){ n += q.t.length + 3; }); return n; }
    function chain(lv){
      var X0 = clean(drawn.x), fx = drawn.f, parts = [];
      if(drawn.net){
        var p0 = clean(st.pd), q0 = clean(st.qd), g = nm().g;
        if(st.fill < 1 || st.br < 1) return [{ t: 'from ' + p0 + ' to ' + q0 + ' …', role: 'f' }];
        var ar = drawn.area, d = isTank() ? 1 : 2, un = isTank() ? ' L' : '', rev = st.qd < st.pd;
        parts.push({ t: (lv ? '' : isTank() ? '∫ (R − D) dt ' : 'area ') + 'from ' + p0 + ' to ' + q0 + ' ' + eqv(ar, d) + un + (rev && lv < 2 ? ' (right to left)' : ''), role: ar >= 0 ? 'in' : 'out', say: 'the signed area from ' + p0 + ' to ' + q0 + ' is ' + clean(ar) });
        parts.push({ t: g + '(' + q0 + ') − ' + g + '(' + p0 + ') ' + eqv(ar, d) + un, role: 'g' });
        return parts;
      }
      var s = sgn(fx), sl = sgn(m.f(drawn.xs - 1e-4)), sr = sgn(m.f(drawn.xs + 1e-4));
      if(isTank()){
        var R = m.R(drawn.xs), Dd = m.Dout(drawn.xs);
        parts.push({ t: lv < 2 ? 'R(' + X0 + ') = ' + clean(R, 1) + ', D(' + X0 + ') = ' + clean(Dd, 1) : 'R(' + X0 + ') = ' + clean(R, 1) + ', D = ' + clean(Dd, 1), role: 'f' });
        if(lv < 2) parts.push({ t: s > 0 ? 'R > D: filling' : s < 0 ? 'R < D: draining' : 'R = D: level', role: s > 0 ? 'in' : s < 0 ? 'out' : 'f' });
        parts.push({ t: s > 0 ? 'A rising ' + clean(fx, 1) + ' L/h' : s < 0 ? 'A falling ' + clean(-fx, 1) + ' L/h' : 'A level for an instant', role: 'g' });
        return parts;
      }
      parts.push({ t: 'f(' + X0 + ') ' + eqv(fx) + (lv < 2 ? (s > 0 ? ' > 0' : s < 0 ? ' < 0' : '') : ''), role: 'f' });
      if(!s && sl > 0 && sr < 0){ if(lv < 1) parts.push({ t: '+ to −', role: 'f' }); parts.push({ t: 'g has a maximum', role: 'g' }); }
      else if(!s && sl < 0 && sr > 0){ if(lv < 1) parts.push({ t: '− to +', role: 'f' }); parts.push({ t: 'g has a minimum', role: 'g' }); }
      else if(!s) parts.push({ t: lv < 2 ? 'g level here, slope 0' : 'g level', role: 'g' });
      else { parts.push({ t: s > 0 ? 'filling' : 'draining', role: s > 0 ? 'in' : 'out' }); parts.push({ t: 'g ' + (s > 0 ? 'rising' : 'falling') + (lv < 2 ? ', slope ' + clean(fx) : ''), role: 'g' }); }
      return parts;
    }
    function valueText(){
      var V = nm().v;
      if(st.tab === 'net') return 'to ' + V + ' = ' + clean(st.q) + '. ' + (cause.text() || '');
      return V + ' = ' + clean(st.x) + '. ' + (cause.text() || '');
    }
    function picLabel(){
      var g = nm().g, V = nm().v;
      if(isTank()) return 'Rain barrel: rate in R and rate out D against t, the water between them from 0 to ' + clean(drawn.xs) + ', and the amount A(t) drawn below; the barrel holds ' + clean(drawn.g, 0) + ' liters.';
      if(drawn.net) return 'Graph of f with the area from ' + clean(st.pd) + ' to ' + clean(st.qd) + ' filled with water; below, the graph of g with the change from g(' + clean(st.pd) + ') to g(' + clean(st.qd) + ') bracketed.';
      return 'Graph of f with the signed area from a = ' + clean(st.ad) + ' to x = ' + clean(drawn.x) + ' filled with water; below, a pen draws g(x), and the barrel\'s level is g(' + clean(drawn.x) + ') = ' + clean(drawn.g) + '.';
    }

    /* ---------------------------------------------------- tweens: every change is drawn on its way */
    var tw = [], raf = 0;
    function tween(k, to, dur, done){
      tw = tw.filter(function(t){ return t.k !== k; });
      if(K.reduced() || !dur || st[k] === to){ st[k] = to; if(k === 'rm' && G){ remapG(); drawG(); } if(done) done(); draw(); return; }
      tw.push({ k: k, from: st[k], to: to, t0: performance.now(), dur: dur, done: done });
      kick();
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
    function frame(now){
      raf = 0;
      var fin = [], rangeMoving = false;
      // a limit on its way sits on the 0.01 grid (a third of a pixel or less), so the numbers in the words are exactly the drawn ones
      tw.forEach(function(t){ var u = cl((now - t.t0) / t.dur, 0, 1), v = u >= 1 ? t.to : t.from + (t.to - t.from) * (t.k === 'rm' ? u : ease(u)); if(u < 1 && /^[xpq]d$/.test(t.k)) v = Math.round(v * 100) / 100; st[t.k] = v; if(t.k === 'rm') rangeMoving = true; if(u >= 1) fin.push(t); });
      tw = tw.filter(function(t){ return fin.indexOf(t) < 0; });
      if(rangeMoving){ remapG(); drawG(); }
      if(st.xd !== undefined) visit(st.xd);
      draw();
      fin.forEach(function(t){ if(t.done) t.done(); });
      if(tw.length) kick(); else refLater();
    }
    function stopTweens(){ tw = []; if(raf){ cancelAnimationFrame(raf); raf = 0; } }
    function tweening(k){ return tw.some(function(t){ return t.k === k; }); }
    function visit(x){ if(!st.vis) st.vis = [x, x]; st.vis[0] = Math.min(st.vis[0], x); st.vis[1] = Math.max(st.vis[1], x); }

    /* ---------------------------------------------------- the controls on the picture */
    function axisPt(x){ return G ? [G.F.sx(x), axisY()] : null; }
    function apart(v, other){ if(Math.abs(v - other) > 1e-9) return v; var up = v + step() <= D1() + 1e-9 ? v + step() : v - step(); return snapX(up); }
    var hxO = { key: KEY, label: 'x, the upper limit: drag along the axis', value: 0, min: 0, max: 1, step: 0.1, hint: 'Drag',
      at: function(){ return axisPt(st.tab === 'net' ? st.qd : st.xd); },
      pick: function(px){ if(!G) return null; var x = snapX(G.F.ix(px)); var kk = (m.knots || []).filter(function(k){ return Math.abs(G.F.sx(k) - px) < 7; })[0]; if(kk != null) x = +kk.toFixed(6); return st.tab === 'net' ? apart(x, st.p) : x; },
      keys: function(v, k, big){
        var s = step() * (big ? 10 : 1), to = k === 'ArrowRight' || k === 'ArrowUp' ? v + s : k === 'ArrowLeft' || k === 'ArrowDown' ? v - s : k === 'PageUp' ? v + 1 : k === 'PageDown' ? v - 1 : k === 'Home' ? D0() : k === 'End' ? D1() : null;
        if(to == null) return null;
        to = snapX(to); if(st.tab === 'net') to = apart(to, st.p); return to;
      },
      valuetext: function(){ return valueText(); },
      chipSide: function(){ return 'down'; },
      onStart: function(){ userActs(); sweep.stop(); },
      onInput: function(v){ st.took = null; tourDid('drag'); moveMain(v); },
      onEnd: function(){ refLater(); } };
    var Hx = K.handle(layer, hxO);
    Hx.el.classList.add('ac2-hx');
    var haO = { key: KEY + '-a', quiet: true, label: 'a, the lower limit: drag along the axis to a stop', value: 0, min: 0, max: 1, step: 1,
      at: function(){ return st.tab === 'net' || isTank() ? null : axisPt(st.ad); },
      pick: function(px){ if(!G) return null; var t = G.F.ix(px), best = null; m.stops.forEach(function(s){ if(best == null || Math.abs(s - t) < Math.abs(best - t)) best = s; }); return best; },
      keys: function(v, k){ var i = m.stops.indexOf(m.stops.filter(function(s){ return Math.abs(s - v) < 1e-9; })[0]); if(k === 'ArrowRight' || k === 'ArrowUp') i++; else if(k === 'ArrowLeft' || k === 'ArrowDown') i--; else if(k === 'Home') i = 0; else if(k === 'End') i = m.stops.length - 1; else return null; return m.stops[cl(i, 0, m.stops.length - 1)]; },
      valuetext: function(v){ return 'a = ' + clean(v) + '. g(' + clean(v) + ') = 0.'; },
      onStart: function(){ userActs(); sweep.stop(); },
      onInput: function(v){ st.took = null; setA(v); } };
    var Ha = K.handle(layer, haO);
    Ha.el.classList.add('ac2-ha');
    var hpO = { key: KEY + '-p', quiet: true, label: 'From: the left limit of the net change, drag along the axis', value: 0, min: 0, max: 1, step: 0.1,
      at: function(){ return st.tab === 'net' ? axisPt(st.pd) : null; },
      pick: function(px){ return G ? apart(snapX(G.F.ix(px)), st.q) : null; },
      keys: function(v, k, big){ var s = step() * (big ? 10 : 1), to = k === 'ArrowRight' || k === 'ArrowUp' ? v + s : k === 'ArrowLeft' || k === 'ArrowDown' ? v - s : k === 'Home' ? D0() : k === 'End' ? D1() : null; return to == null ? null : apart(snapX(to), st.q); },
      valuetext: function(v){ return 'from ' + nm().v + ' = ' + clean(v) + '. ' + (cause.text() || ''); },
      onStart: function(){ userActs(); sweep.stop(); },
      onInput: function(v){ st.took = null; st.p = v; glide('pd', v); } };
    var Hp = K.handle(layer, hpO);
    Hp.el.classList.add('ac2-hp');
    function limits(){ [hxO, hpO].forEach(function(o){ o.min = D0(); o.max = D1(); }); haO.min = m.stops[0]; haO.max = m.stops[m.stops.length - 1]; }
    /* a drag follows the finger; a key jump glides there (the screen reader value is where it is going) */
    function glide(k, v){
      var dragging = Hx.dragging() || Hp.dragging();
      if(dragging || K.reduced()){ tw = tw.filter(function(t){ return t.k !== k; }); st[k] = v; if(k === 'xd') visit(v); draw(); refLater(); return; }
      var dist = Math.abs(G ? G.F.sx(v) - G.F.sx(st[k]) : 0);
      tween(k, v, cl(dist * 2.2, 120, 420));
    }
    function moveMain(v){ if(st.tab === 'net'){ st.q = v; glide('qd', v); } else { st.x = v; glide('xd', v); } }
    /* a new lower limit: the line and the knob slide to it while g, the pen and the barrel shift with it (g is the area from
       the drawn a at every frame); the g sheet's scale eases to the new range */
    function setA(v){
      if(Math.abs(v - st.a) < 1e-9) return;
      st.a = v; var keep = st.ad;
      m = build(st.own || items[st.item], v);
      st.r0 = G ? G.Gp.y.slice() : m.yG; st.r1 = m.yG; st.rm = 0;
      // m.Gf now measures from the new a; gAt subtracts the drawn a, so the picture is continuous from the old one
      st.ad = keep;
      tween('ad', v, 420);
      tween('rm', 1, 420);
      st.vis = [Math.min(st.vis ? st.vis[0] : v, v), Math.max(st.vis ? st.vis[1] : v, v)];
      tourDid('a'); refLater();
    }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === st.tab) return;
      sweep.stop(); stopTweens(); st.took = null;
      st.tab = v;
      if(v === 'net'){
        if(!(st.p >= D0() && st.p <= D1()) || Math.abs(st.p - st.q) < 1e-9 || !st.netSet){ st.p = isTank() ? 0 : st.a; st.q = st.x; if(Math.abs(st.q - st.p) < 1e-9) st.q = snapX(st.p + (D1() - D0()) / 3 <= D1() ? st.p + (D1() - D0()) / 3 : st.p - (D1() - D0()) / 3); st.netSet = true; }
        st.pd = st.p; st.qd = st.q;
        Hx.value(st.q); Hp.value(st.p);
        hxO.label = 'To: the right limit of the net change, drag along the axis';
        fillIn();
      } else {
        hxO.label = 'x, the upper limit: drag along the axis';
        st.xd = st.x; Hx.value(st.x);
        st.fill = 1; st.br = 1;
      }
      Hx.knob.setAttribute('aria-label', hxO.label);
      Hp.hide(v !== 'net'); Ha.hide(v === 'net' || isTank());
      head.purpose(purpose());
      sweep.labels({ play: 'Sweep across', again: 'Sweep again', rest: 'Sweep across' });
      sweep.paint();
      layout(true);
      refLater();
    }
    function purpose(){ return st.tab === 'net' ? 'The area between two points is how much ' + nm().g + ' changed.' : (isTank() ? 'The amount is the start plus the area so far.' : 'g(x) is the signed area under f so far.'); }
    /* tab 2: the area fills from "from" to "to", then the bracket on g grows */
    function fillIn(){
      st.fill = 0; st.br = 0;
      tween('fill', 1, 700, function(){ tween('br', 1, 420, function(){ say(cause.text()); }); });
    }

    /* ---------------------------------------------------- Sweep across */
    function sweepFrom(){ if(st.tab === 'net') return st.p; var a = isTank() ? 0 : st.a; return a < D1() - 0.5 ? a : D0(); }
    var swFrom = 0;
    function sweepGet(){ if(!m) return 0; var cur = st.tab === 'net' ? st.q : st.x, e = D1(); return e - swFrom < 1e-9 ? 1 : cl((cur - swFrom) / (e - swFrom), 0, 1); }
    function sweepSet(v){
      var x = v >= 1 ? D1() : Math.round((swFrom + (D1() - swFrom) * v) * 100) / 100;
      if(st.tab === 'net'){ if(Math.abs(x - st.p) < 1e-9) x = apart(x, st.p); st.q = st.qd = x; Hx.value(x); }
      else { st.x = st.xd = x; visit(x); Hx.value(x); }
      draw();
      if(!sweep.playing()) refLater();
    }
    function sweepStart(){
      userActs(); stopTweens(); st.took = null; tourDid('sweep');
      swFrom = sweepFrom();
      var cur = st.tab === 'net' ? st.q : st.x;
      // from the end or from left of the start: the water drains back to the start first (drawn), then the sweep runs
      if(cur >= D1() - 1e-9 || cur < swFrom - 1e-9){
        var k = st.tab === 'net' ? 'qd' : 'xd', to = swFrom + (st.tab === 'net' ? step() : 0);
        if(st.tab === 'net') st.q = to; else st.x = to;
        Hx.value(to);
        tween(k, to, K.reduced() ? 0 : 500, function(){ setTimeout(function(){ if(st.mode === 'explore') sweep.start(); }, 40); });
        return false;
      }
      return true;
    }
    function sweepEnd(){
      st.took = st.tab === 'net' ? (isTank() ? 'A(to) − A(from) = ∫ (R − D) dt from "from" to "to": the change is the area between.' : 'g(to) − g(from) = ∫ f(t) dt from "from" to "to": the change is the area between.')
        : (isTank() ? 'A′(t) = R(t) − D(t): the amount grows at the rate in minus the rate out.' : 'g′(x) = f(x): the area grows at the rate f.');
      draw(); say(st.took); refLater();
    }

    /* ---------------------------------------------------- the curve picker: drain, then the new curve fills */
    function startPoint(){ var a = isTank() ? 0 : st.a; return snapX(a + (D1() - a) * 0.45 > D1() ? D1() : a + (D1() - a) * 0.45); }
    function load(idx, own){
      st.item = idx; st.own = own || null;
      var item = own || items[idx];
      var a = item.type === 'tank' ? 0 : item.it.a;
      m = build(item, a); st.a = a; st.ad = a; st.r0 = null; st.r1 = m.yG; st.rm = 1;
      limits();
      st.x = startPoint(); st.netSet = false;
      // the pen has drawn g from a to the first x (the first view fills that far)
      var a0 = item.type === 'tank' ? 0 : a; st.vis = [Math.min(a0, st.x), Math.max(a0, st.x)];
      Ha.value(a); Ha.hide(st.tab === 'net' || isTank());
      head.purpose(purpose());
    }
    function setCurve(idx, own){
      sweep.stop(); stopTweens(); st.took = null;
      var net = st.tab === 'net', hadCue = cue.active();
      // the first visit cue leaves while the curve changes and comes back beside the knob where it lands (never off the stage)
      if(hadCue){ cue.hide(false); if(G) draw(); }
      // 1: the water drains back to the start (the barrel falls with it)
      var k = net ? 'qd' : 'xd', to = net ? st.pd : (isTank() ? 0 : st.ad);
      // a change stopped half way (leaving for Test yourself) still ends on the new curve: settle() calls this
      st.pending = function(){ st.pending = null; load(idx, own); if(net){ st.p = isTank() ? 0 : st.a; st.q = st.x; st.netSet = true; Hp.value(st.p); Hx.value(st.q); } else Hx.value(st.x); layout(true); };
      tween(k, to, Math.abs(st[k] - to) > 1e-9 ? 380 : 0, function(){
        st.pending = null;
        // 2: the new curve's sheets fade in, the water empty at its start
        load(idx, own);
        if(net){ st.p = isTank() ? 0 : st.a; st.q = st.x; st.netSet = true; st.pd = st.p; st.qd = st.q; Hp.value(st.p); Hx.value(st.q); }
        else { st.xd = isTank() ? 0 : st.a; visit(st.xd); Hx.value(st.x); }
        layout(true);
        fadeStatic();
        // 3: and fills
        if(net) fillIn(); else tween('xd', st.x, 900, function(){ if(hadCue && st.mode === 'explore' && !tour.active()) cueShow(); });
        refLater(); say('Now ' + curveName() + '. ' + cause.text());
      });
    }
    function curveName(){ return st.own ? 'your function' : (items[st.item].type === 'tank' ? 'the water tank' : items[st.item].it.name.toLowerCase()); }
    function fadeStatic(){ [gBack, gGB, gFr, gGF].forEach(function(g){ if(g.animate) g.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: K.reduced() ? 200 : 320, easing: 'ease-out' }); }); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick');
      if(pick.value === 'own'){ pick.value = st.own ? 'custom' : String(st.item); if(LS){ LS.open('details'); setTimeout(function(){ var i = ref.querySelector('.ac2-own input'); if(i) i.focus(); }, 80); } return; }
      if(pick.value === 'custom') return;
      setCurve(+pick.value);
    });
    function goOwn(inp, outEl){
      var s = inp.value.trim().replace(/(^|[^A-Za-z])t(?![A-Za-z])/g, '$1x').replace(/(^|[^A-Za-z])t(?![A-Za-z])/g, '$1x'), r = s ? M.read(s, { vars: ['x'] }) : null;
      if(!r || !r.ok){ outEl.innerHTML = st.ownMsg = '<span class="calc-expr-err">' + esc(r ? r.error : 'Type a function of t first, for example sin(t) + t/2.') + '</span>'; return; }
      // the area must be finite: defined (and not blowing up) all along −4 ≤ t ≤ 4, so 1/t or ln(t) gets a message, not a curve
      var f = M.fn(s), bad = 0, N = 20000, pv = f(-4);
      // fine samples (0.0004 apart): undefined, huge, or a jump through zero between neighbours with both sides far from 0
      // (a pole such as tan(t) at π/2 or 1/(t − 1.01): a continuous f cannot change sign that steeply)
      for(var i = 0; i <= N && !bad; i++){ var v = f(-4 + 8 * i / N); if(!isFinite(v) || Math.abs(v) > 1e4) bad++; else if(i && v * pv < 0 && Math.abs(v) > 10 && Math.abs(pv) > 10) bad++; pv = v; }
      if(bad){ outEl.innerHTML = st.ownMsg = '<span class="calc-expr-err">That function is not defined all along −4 ≤ t ≤ 4, so its area there is not a number. Try another.</span>'; return; }
      var o = pick.querySelector('option[value="custom"]');
      if(!o){ o = document.createElement('option'); o.value = 'custom'; pick.insertBefore(o, opOwn); }
      o.textContent = 'Your function'; pick.value = 'custom'; st.ownMsg = '';
      st.ownText = inp.value.trim();
      if(LS) LS.close();
      setCurve(st.item, { type: 'formula', it: { id: 'own', name: 'Your function', fn: s, tex: 'f(t) = ' + r.tex.replace(/x/g, 't'), x: [-4, 4], a: 0 } });
    }

    /* ---------------------------------------------------- presses on the sheet: x comes to that spot */
    scene.addEventListener('pointerdown', function(e){
      if(!G || e.target.closest('.tk2-knob, .tk2-cue, button')) return;
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      var r = scene.getBoundingClientRect(), k = layer.scale() || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, Fr = G.F, Gp = G.Gp;
      var inF = x >= Fr.L - 6 && x <= Fr.R + 6 && y >= Fr.T - 6 && y <= Fr.B + 24, inG = x >= Gp.L - 6 && x <= Gp.R + 6 && y >= Gp.T - 6 && y <= Gp.B + 6;
      if(!inF && !inG) return;
      hideCue(true);
      if(st.tab === 'net' && Math.abs(Fr.ix(x) - st.p) < Math.abs(Fr.ix(x) - st.q)) Hp.grab(e); else Hx.grab(e);
    });
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);

    /* ---------------------------------------------------- the cue and "Show me how" */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cueO = { key: KEY, text: 'Drag x along the axis', side: 'right',
      at: function(){ if(!G) return [0, 0]; var p = axisPt(st.xd); return cueO.side === 'right' ? [p[0] + 26, p[1]] : cueO.side === 'left' ? [p[0] - 26, p[1]] : p; } };
    var cue = K.cue(layer, cueO);
    function cueShow(){ if(!G || st.tab !== 'build' || touched) return; var p = axisPt(st.xd); cueO.side = G.F.R - p[0] > 200 ? 'right' : p[0] - G.F.L > 200 ? 'left' : p[1] - G.F.T > 90 ? 'above' : 'below'; if(cue.show()){ draw(); draw(); } }
    function hideCue(used){ if(cue.active()){ cue.hide(used); if(G) draw(); } }
    var tour = K.tour({ key: KEY, label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag x along the axis. The water fills the area under f, and the barrel and the pen below rise or fall by that much.', target: function(){ return Hx.knob; } },
      { id: 'sweep', text: 'Sweep across runs x to the end: watch g climb where f is above the axis and fall where it is below.', target: function(){ return sweep.el; } },
      { id: 'pick', text: 'Pick another curve, the Unit 8 water tank, or type your own f.', target: function(){ return pick; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); if(st.tab !== 'build'){ tabs.value('build'); setTab('build'); } tour.start(true); }

    /* ---------------------------------------------------- "?": the numbers, the shapes, why, your own f */
    var ref = el('div', 'ls-sec ac2-ref'), refT = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, Hx.dragging() || Hp.dragging() || sweep.playing() || tw.length ? 300 : 60); }
    function exactAt(a0, t){ return m.type === 'graph' && Math.abs(t * 2 - Math.round(t * 2)) < 1e-9 && Math.abs(a0 * 2 - Math.round(a0 * 2)) < 1e-9 ? A.exact(m.P, a0, t) : null; }
    function valText(a0, t){ var e = exactAt(a0, t), v = isTank() ? m.Gx(t) : m.Gx(t) - m.Gx(a0); return e && e.q ? A.pi(e.p, e.q) + ' ≈ ' + clean(v, 3) : e ? A.pi(e.p, e.q) : clean(v, 3); }
    function refHtml(){
      if(!m || !G) return;
      var own = ref.querySelector('.ac2-own'), keep = own ? own.querySelector('input').value : (st.ownText || '');
      var it = m.it, net = st.tab === 'net', a = st.a, x = net ? st.q : st.x, fx = m.f(x), html = '';
      var row = function(k, v){ return '<tr><th scope="row">' + k + '</th><td class="r">' + v + '</td></tr>'; };
      html += '<p class="ac2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      html += '<h3 class="ls-title-l">' + esc(st.own ? 'Your function' : it.name) + '</h3><p>' + (isTank() ? tr(it.Rtex) + ', ' + tr(it.Dtex) + ', ' + tr('A(0) = ' + it.A0) + ' liters, t in hours.' : m.type === 'graph' ? 'The graph of ' + tr('f') + ': line segments and semicircles, drawn to scale (grid squares are 1 by 1).' : tr(it.tex)) + '</p>';
      if(isTank()){
        var R = m.R(x), Dd = m.Dout(x), Ax = m.Gx(x);
        html += '<h3 class="ls-title-l">At t = ' + esc(clean(x)) + ' hours</h3><table class="ls-tbl ac2-nums"><tbody>' + row('Rate in, R', esc(clean(R, 3) + ' L/h')) + row('Rate out, D', esc(clean(Dd, 3) + ' L/h')) + row('A′(t) = R − D', esc(clean(R - Dd, 3) + ' L/h')) + row('Amount, A(t)', esc(clean(Ax, 3) + ' L')) + '</tbody></table>' +
          tr('A(t) = ' + it.A0 + ' + \\int_0^t \\left(R(s) - D(s)\\right)ds', { display: true }) +
          '<p>' + esc('A(' + clean(x) + ') = ' + it.A0 + ' + (' + clean(Ax - it.A0, 3) + ') = ' + clean(Ax, 3) + ' liters. The integral of a rate in liters per hour, over hours, is in liters.') + '</p>';
        if(net){ var A1 = m.Gx(st.p); html += '<h3 class="ls-title-l">Net change</h3><p>' + esc('A(' + clean(st.q) + ') − A(' + clean(st.p) + ') = ' + clean(Ax, 3) + ' − ' + clean(A1, 3) + ' = ' + clean(Ax - A1, 3) + ' liters: the integral of R − D from ' + clean(st.p) + ' to ' + clean(st.q) + '.') + '</p>'; }
        var pts = []; for(var t = 0; t <= it.T + 1e-9; t += 2) pts.push(t);
        html += '<h3 class="ls-title-l">Hour by hour</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Rates and amount"><table class="ls-tbl"><thead><tr><th scope="col">t (h)</th><th scope="col">R (L/h)</th><th scope="col">D (L/h)</th><th scope="col">A (L)</th></tr></thead><tbody>' +
          pts.map(function(t){ return '<tr><th scope="row">' + t + '</th><td class="r">' + clean(m.R(t), 2) + '</td><td class="r">' + clean(m.Dout(t), 2) + '</td><td class="r">' + clean(m.Gx(t), 2) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p>The amount is greatest where R − D changes from positive to negative (check the ends too).</p>';
      } else {
        var sl = M.deriv(m.f, x, 1e-5), ss = Math.abs(sl) < 1e-6 ? 0 : sl > 0 ? 1 : -1, s = sgn(fx);
        if(!net){
          html += '<h3 class="ls-title-l">At x = ' + esc(clean(x)) + '</h3><table class="ls-tbl ac2-nums"><tbody>' + row('a, the lower limit', esc(clean(a))) + row('g(x), the signed area', esc(valText(a, x))) + row('g′(x) = f(x)', esc(isFinite(fx) ? clean(fx, 3) : 'undefined')) +
            row('g″(x) = f′(x)', esc(m.type === 'graph' && m.knots.some(function(k){ return Math.abs(k - x) < 1e-9; }) ? 'does not exist: a corner of f' : clean(sl, 3) + (ss > 0 ? ', g concave up' : ss < 0 ? ', g concave down' : ''))) + '</tbody></table>' +
            tr('g(x) = \\int_{' + clean(a).replace('−', '-') + '}^{x} f(t)\\,dt', { display: true }) +
            '<p>' + esc(x >= a ? 'g(' + clean(x) + ') is the signed area under f from ' + clean(a) + ' to ' + clean(x) + ': water above the axis adds, water below subtracts.' : clean(x) + ' is left of the lower limit ' + clean(a) + ', so g(' + clean(x) + ') = −∫ from ' + clean(x) + ' to ' + clean(a) + ' of f(t) dt: the area counts with the opposite sign.') + '</p>';
          if(m.type === 'graph'){ var parts = A.pieceText(m.P, a, x); if(parts.length) html += '<p>' + esc('From the shapes: ' + parts.map(function(q2){ return q2.what + ' on [' + clean(q2.from) + ', ' + clean(q2.to) + ']: ' + q2.text; }).join('; ') + (x < a ? '; then flip the sign.' : '.')) + '</p>'; }
          html += '<h3 class="ls-title-l">Why g does this</h3><p>' + esc('The Fundamental Theorem of Calculus, part 1: if f is continuous, g′(x) = f(x). Moving x a little to the right adds a thin strip of height f(x), so g changes at the rate f(x). Here f(' + clean(x) + ') = ' + clean(fx, 3) + ', so g is ' + (s > 0 ? 'increasing' : s < 0 ? 'decreasing' : 'momentarily level') + ' at ' + clean(x) + '.') + '</p>' +
            '<p>' + esc('g″(x) = f′(x): where f is increasing, g is concave up; where f is decreasing, g is concave down. g has a relative maximum where f changes from positive to negative, a relative minimum where f changes from negative to positive, and a point of inflection where f changes from increasing to decreasing (or the reverse).') + '</p>';
        } else {
          var g1 = m.Gx(st.p) - m.Gx(a), g2 = m.Gx(st.q) - m.Gx(a), v = g2 - g1;
          html += '<h3 class="ls-title-l">From ' + esc(clean(st.p)) + ' to ' + esc(clean(st.q)) + '</h3>' + tr('\\int_{' + clean(st.p).replace('−', '-') + '}^{' + clean(st.q).replace('−', '-') + '} f(t)\\,dt = g(' + clean(st.q).replace('−', '-') + ') - g(' + clean(st.p).replace('−', '-') + ')', { display: true }) +
            '<p>' + esc('g(' + clean(st.q) + ') − g(' + clean(st.p) + ') = ' + clean(g2, 3) + ' − ' + (g1 < -5e-4 ? '(' + clean(g1, 3) + ')' : clean(g1, 3)) + ' = ' + valText(st.p, st.q) + '.') + '</p>' +
            (m.type === 'graph' ? '<p>' + esc('From the shapes: ' + A.pieceText(m.P, st.p, st.q).map(function(q2){ return q2.what + ' on [' + clean(q2.from) + ', ' + clean(q2.to) + ']: ' + q2.text; }).join('; ') + (st.q < st.p ? '; the limits run right to left, so flip the sign.' : '.')) + '</p>' : '') +
            '<h3 class="ls-title-l">Why</h3><p>The Fundamental Theorem of Calculus, part 2: the integral of f from one point to another equals the change in any antiderivative between them. g is one antiderivative of f, so the area between the two points is exactly how much g rose (or fell: area below the axis subtracts). Changing a moves every value of g by the same amount, so the difference does not change.</p>';
        }
        // the table and reading g from f
        var pts2 = m.type === 'graph' ? m.stops : m.stops.length ? m.stops : [];
        html += '<h3 class="ls-title-l">Values of g</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Values of f and g"><table class="ls-tbl"><thead><tr><th scope="col">x</th><th scope="col">f(x)</th><th scope="col">g(x)</th></tr></thead><tbody>' +
          pts2.map(function(t){ var fv = m.f(t); return '<tr' + (Math.abs(t - x) < 1e-9 ? ' class="hl"' : '') + '><th scope="row">' + clean(t) + '</th><td class="r">' + (isFinite(fv) ? clean(fv, 3) : '—') + '</td><td class="r">' + esc(valText(a, t)) + '</td></tr>'; }).join('') + '</tbody></table></div>';
        if(m.type === 'graph'){
          var Z = A.zeros(m.P), mx = Z.filter(function(z){ return z.from > 0 && z.to < 0; }).map(function(z){ return clean(z.x); }), mn = Z.filter(function(z){ return z.from < 0 && z.to > 0; }).map(function(z){ return clean(z.x); }), inf = A.inflections(m.P).map(function(v2){ return clean(v2); });
          html += '<h3 class="ls-title-l">Reading g from f</h3><ul><li>' + esc('Relative maximum of g where f changes from + to −: ' + (mx.length ? 'x = ' + mx.join(', ') : 'none')) + '</li><li>' + esc('Relative minimum where f changes from − to +: ' + (mn.length ? 'x = ' + mn.join(', ') : 'none')) + '</li><li>' + esc('Points of inflection where f changes between increasing and decreasing: ' + (inf.length ? 'x = ' + inf.join(', ') : 'none')) + '</li></ul>';
        }
      }
      html += '<h3 class="ls-title-l">Your own f</h3><div class="ac2-own"><label for="' + nid + '-own">Type f(t), for t from −4 to 4</label><div class="bt-num-row"><input type="text" id="' + nid + '-own" autocomplete="off" spellcheck="false" placeholder="e.g. sin(t) + t/2"><button type="button" class="bt-btn ac2-own-go">Use it</button></div><div class="calc-expr-preview ac2-own-p" aria-live="polite"></div></div>';
      html += '<p class="bt-small">How it is drawn: graphs of segments and semicircles use exact geometry (a half circle is πr²/2), formulas are integrated numerically to many decimal places. The barrel\'s level, the pen and every number on the picture are read from what is drawn. The barrel uses the same vertical scale as the graph of g.</p>' +
        '<details class="ac2-keys"><summary>Keyboard</summary><p class="bt-small">Tab to the x knob. Arrow keys move it 0.1, Shift and an arrow 1; Home and End go to the ends. The small a knob steps between the corners of f (or whole numbers). In Net change, the from and to knobs move the same way and never sit on each other.</p></details>' +
        '<p class="tool-about-n">Notes for this topic: <a href="../notes/ftc-accumulation.html">The Fundamental Theorem and Accumulation Functions</a>, <a href="../notes/accumulation-behavior.html">Behavior of accumulation functions</a>, <a href="../notes/accumulation-in-context.html">Accumulation in context</a></p>';
      ref.innerHTML = html;
      var inp = ref.querySelector('.ac2-own input'), outEl = ref.querySelector('.ac2-own-p');
      inp.value = keep; if(st.ownMsg) outEl.innerHTML = st.ownMsg;
      var t2 = null;
      inp.addEventListener('input', function(){ st.ownMsg = ''; clearTimeout(t2); t2 = setTimeout(function(){ var r = inp.value.trim() ? M.read(inp.value.replace(/\bt\b/g, 'x'), { vars: ['x'] }) : null; outEl.innerHTML = !r ? '' : r.ok ? '<span class="bt-small">Reads as</span> ' + tr(r.tex.replace(/x/g, 't')) : '<span class="calc-expr-err">' + esc(r.error) + '</span>'; }, 150); });
      inp.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); goOwn(inp, outEl); } });
      ref.querySelector('.ac2-own-go').addEventListener('click', function(){ goOwn(inp, outEl); });
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout */
    var lastWH = '';
    function layout(force){
      if(stage.hidden || !stage.isConnected || !m) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      G = geo(W, Hh); lastWH = W + 'x' + Hh;
      drawBack();
      if(st.tab === 'build') visit(st.xd);
      draw(); draw();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    else window.addEventListener('resize', function(){ layout(); });

    function boot(){
      st.ready = true;
      load(0);
      // the first view fills from a to x (drawn on its way; with reduced motion it is there at once)
      st.xd = K.reduced() ? st.x : st.a; visit(st.xd); Hx.value(st.x);
      Hp.hide(true);
      layout(true); refHtml();
      setTimeout(function(){ layout(true); refHtml(); tween('xd', st.x, 900, function(){ if(st.mode === 'explore' && !tour.active()) cueShow(); }); }, 60);
    }
    /* the menu's Start over: the first curve, Area so far, a and x at their first spots (in Test yourself the page
       starts over, as before) */
    function startOver(){
      if(st.mode !== 'explore'){ location.reload(); return; }
      sweep.stop(); stopTweens(); st.took = null;
      if(st.tab !== 'build'){ tabs.value('build'); setTab('build'); }
      pick.value = '0';
      setCurve(0);
    }
    function stopAll(){ sweep.stop(); stopTweens(); tour.stop(); if(cue.active()) cue.hide(false); clearTimeout(flowT); D_.sin.classList.remove('is-on'); D_.sout.classList.remove('is-on'); settle(); }
    /* a stopped change ends where it was going (never half way) */
    function settle(){ if(st.pending) st.pending(); st.xd = st.x; st.qd = st.q; st.pd = st.p; st.ad = st.a; st.fill = 1; st.br = 1; st.rm = 1; if(G){ remapG(); drawG(); draw(); } }
    function shown(md){
      st.mode = md;
      if(md !== 'explore'){ stopAll(); return; }
      setTimeout(function(){ layout(true); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll, redraw: function(){ layout(true); },
      // for the sweep and the browser checks only: window.ApCalcAccumulation exists only when a test sets
      // window.LevlToolTest before the page loads (never in production)
      _t: { st: st, G: function(){ return G; }, m: function(){ return m; }, drawn: function(){ return drawn; }, cause: cause, Hx: Hx, Ha: Ha, Hp: Hp, sweep: sweep, items: items,
        gAt: gAt, gExact: gExact, tweening: function(){ return tw.length > 0; }, ms: function(){ return st.ms; },
        setCurve: function(i){ pick.value = String(i); setCurve(i); }, setTab: function(v){ tabs.value(v); setTab(v); },
        setX: function(v){ stopTweens(); Hx.value(v, true); }, setA: function(v){ Ha.value(v, true); }, setP: function(v){ stopTweens(); Hp.value(v, true); },
        jump: function(v){ stopTweens(); if(st.tab === 'net'){ st.q = st.qd = v; } else { st.x = st.xd = v; visit(v); } Hx.value(v); draw(); refHtml(); },
        jumpP: function(v){ stopTweens(); st.p = st.pd = v; Hp.value(v); draw(); refHtml(); },
        startOver: function(){ startOver(); }, own: function(text){ var i = ref.querySelector('.ac2-own input'); i.value = text; goOwn(i, ref.querySelector('.ac2-own-p')); }, settle: settle }
    };
  }

  /* ========================================================= mount */
  function boot(){
    T.mount('accumulation', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'accumulation', labels: ['Explore', 'Test yourself'],
        explore: function(h){ ex = explore(h, data); if(window.LevlToolTest) window.ApCalcAccumulation = ex._t; },
        quiz: function(h){ quiz(h, data); },
        onShow: function(mode){
          if(ex) ex.shown(mode);
          setTimeout(function(){ if(mode === 'explore' && ex) ex.redraw(); }, 30);
        },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }


  /* ------------------------------------------------------ test yourself */
  /* A tank problem's scene: the two rates on [0, T] and the tank at t = 0. */
  function tankFigure(el, k){
    var R = M.fn(k.Rx), D = M.fn(k.Dx), vals = [];
    for(var i = 0; i <= 60; i++){ var t = k.T * i / 60; vals.push(R(t)); vals.push(D(t)); }
    var rmax = Math.max.apply(null, vals);
    el.innerHTML = '<figure class="ac-qfig ac-qtank"><div class="ac-qrow"><div class="ac-qplot"></div><div class="ac-qtk"></div></div><figcaption class="bt-small">Rate in R (blue) and rate out D (orange), in ' + esc(k.rateUnit) + '; the tank at t = 0 holds ' + esc(String(k.A0)) + ' ' + esc(k.unit) + '.</figcaption></figure>';
    var box = el.querySelector('.ac-qplot'), tk = el.querySelector('.ac-qtk');
    redrawFig = sized(box, function(w, h){
      if(!h) h = Math.round(Math.min(300, Math.max(190, w * 0.62))); else h = Math.max(90, h);
      var spec = { label: 'Graphs of the rate in R and the rate out D, in ' + k.rateUnit + ', for t from 0 to ' + k.T + ' ' + k.tUnit, width: w, height: h, x: [-0.2, k.T + 0.2], y: yRange(vals), xStep: 1,
        xLabel: 't', yLabel: 'rate', curves: [{ fn: R, domain: [0, k.T], cls: 's2', label: 'R' }, { fn: D, domain: [0, k.T], cls: 's4', label: 'D' }] };
      box.innerHTML = P.svg(spec).replace(/<\/svg>$/, MK.svg(P.frame(spec)) + '</svg>');
      tk.innerHTML = tankSvg(k.A0, k.A0 * 2, R(0), D(0), rmax, k.unit, false, tk.clientWidth > 0 && tk.clientWidth < 140);
    });
  }
  /* The grid lines the plot left out when its numbers step by 2 or 5: every whole unit gets a line, so the
     squares stay 1 by 1 as the caption says. */
  function unitGrid(svg, F, eq, step){
    if(step === 1) return svg;
    var L = F.sx(eq.x[0]), R = F.sx(eq.x[1]), T = F.sy(eq.y[1]), B = F.sy(eq.y[0]), out = '';
    for(var v = Math.ceil(eq.x[0]); v <= eq.x[1]; v++) if(v % step) out += '<line x1="' + F.sx(v).toFixed(1) + '" y1="' + T.toFixed(1) + '" x2="' + F.sx(v).toFixed(1) + '" y2="' + B.toFixed(1) + '"/>';
    for(var u = Math.ceil(eq.y[0]); u <= eq.y[1]; u++) if(u % step) out += '<line x1="' + L.toFixed(1) + '" y1="' + F.sy(u).toFixed(1) + '" x2="' + R.toFixed(1) + '" y2="' + F.sy(u).toFixed(1) + '"/>';
    return svg.replace('<g class="calc-plot-grid">', '<g class="calc-plot-grid">' + out);
  }
  /* Test yourself is visual (docs/tool-audit-2026-10.md X1): each try is
     drawn on the graph, the student's answer dashed and the right one solid. */
  var MK = T.tries(), redrawFig = function(){};
  function shadeMarks(fn, a, c, label){
    // the signed area from a to c (reversed limits flip the sign), split at the axis
    var lo = Math.min(a, c), hi = Math.max(a, c), sg = c < a ? -1 : 1, out = [], N = 240, run = [], cur = 0, A = 0;
    function flush(){ if(run.length > 1){ out.push({ fill: [[run[0][0], 0]].concat(run, [[run[run.length - 1][0], 0]]), who: 'right', tone: cur * sg > 0 ? 'pos' : 'neg' }); } run = []; }
    for(var i = 0; i <= N; i++){
      var x = lo + (hi - lo) * i / N, y = fn(x), s = y > 1e-9 ? 1 : y < -1e-9 ? -1 : 0;
      if(s && cur && s !== cur){ var z = M.root(fn, x - (hi - lo) / N, x); if(isFinite(z)) run.push([z, 0]); flush(); if(isFinite(z)) run.push([z, 0]); }
      if(s) cur = s;
      run.push([x, y]);
    }
    flush();
    if(label) out.push({ label: label, at: [(lo + hi) / 2, 1e9], who: 'right', anchor: 'middle' });
    return out;
  }
  function markTry(s, t, p){
    var who = t.ok || t.shown ? 'right' : 'yours', k = s.key, mk = [], fn;
    var val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value, N = function(v){ return T.numText(v); };
    if(p.graph){
      fn = function(x){ return A.val(p.graph, x); };
      var lab = String(s.label).replace(/<[^>]+>/g, '');
      var cOf = /\(([−\-]?\d+(?:\.\d+)?)\)/.exec(lab), c = cOf ? +cOf[1].replace('−', '-') : NaN;
      if(k === 'g1' || k === 'g2' || k === 'h1' || k === 'h2'){
        if(!isFinite(c)) return [];
        var a = p.a;
        if(who === 'right') mk = shadeMarks(fn, a, c, (p.type === 'netgraph' ? 'h(' + N(c) + ') = h(' + N(a) + ') + signed area = ' : 'g(' + N(c) + ') = signed area = ') + N(val));
        mk.push({ vline: c, who: who, label: who === 'yours' ? 'yours: ' + lab.replace(/\s+/g, '') + ' = ' + N(val) : '' });
      } else if(k === 'gp' || k === 'gp2'){
        if(isFinite(c) && isFinite(val)) mk.push({ point: [c, val], who: who, label: (who === 'yours' ? 'yours: ' : 'f(' + N(c) + ') = ') + N(val) });
      } else if(k === 'gpp'){
        if(isFinite(c) && isFinite(val)) mk.push({ tangent: [c, fn(c)], slope: val, half: 1.2, who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope of f = ') + N(val) });
      } else if(k === 'absmax'){
        if(isFinite(val)) mk.push({ label: (who === 'yours' ? 'yours: ' : 'largest h = ') + N(val), at: [A.domain(p.graph)[1], 1e9], who: who, anchor: 'end' });
      } else if(s.kind === 'choice' && t.pick > -1){
        var cm = T.choiceMarks(s.options[t.pick], 'x');
        cm.ivs.forEach(function(iv){ mk.push({ band: iv, who: who, label: who === 'yours' ? 'yours' : '' }); });
        cm.xs.forEach(function(x){ mk.push({ vline: x, who: who, label: 'x = ' + N(x) }); });
      }
    } else if(p.tank){
      var R = M.fn(p.tank.Rx), D = M.fn(p.tank.Dx), Tm = p.tank.T;
      var t1m = /=\s*(\d+)/.exec(String(s.label).replace(/<[^>]+>/g, '')), t1 = t1m ? +t1m[1] : NaN;
      if(k === 'rate' && isFinite(t1)){
        if(who === 'right') mk.push({ line: [[t1, D(t1)], [t1, R(t1)]], who: 'right', label: 'R − D = ' + N(val) });
        else mk.push({ label: 'yours: ' + N(val), at: [t1, -1e9], who: 'yours' });
      } else if(k === 'total'){
        if(who === 'right'){
          // R − D between the curves: in (R above D) and out (D above R)
          var N2 = 120, up = [], dn = [];
          for(var i = 0; i <= N2; i++){ var x = Tm * i / N2; up.push([x, Math.max(R(x), D(x))]); dn.push([x, Math.min(R(x), D(x))]); }
          mk.push({ fill: up.concat(dn.reverse()), who: 'right', tone: 'pos' });
          mk.push({ label: 'A(' + N(Tm) + ') = ' + N(p.tank.A0) + ' + ∫(R − D) = ' + N(val), at: [Tm / 2, 1e9], who: 'right', anchor: 'middle' });
        } else mk.push({ label: 'yours: ' + N(val), at: [Tm, 1e9], who: 'yours', anchor: 'end' });
      } else if(s.kind === 'choice' && t.pick > -1){
        T.choiceMarks(s.options[t.pick], 't').xs.forEach(function(x){ mk.push({ vline: x, who: who, label: 't = ' + N(x) }); });
      }
    }
    return mk;
  }
  function quiz(host, data){
    var o = { slug: 'accumulation', noun: 'drill',
      generate: function(r, ctx, type){ var p = A.generate(r, ctx, type); o.textOnStage = true; return p; },
      // the problems hold real formulas: read on the stage, over the figure
      textOnStage: true,
      types: [{ value: 'values', label: 'Values of g from the graph' }, { value: 'behavior', label: 'Where g rises, peaks and bends' }, { value: 'derivs', label: 'g′ and g″ at a point' }, { value: 'chain', label: 'A variable upper limit (chain rule)' }, { value: 'netgraph', label: 'Net change from a derivative' }, { value: 'tank', label: 'Rate in, rate out (Unit 8)' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { values: 'Values of an accumulation function', behavior: 'Reading g from the graph of f', derivs: 'The derivatives of g', chain: 'A variable limit of integration', netgraph: 'Net change', tank: 'Rate in, rate out' }[p.type] || 'Practice problem'; },
      extra: function(el, p){ MK.clear(); MK.last = {}; redrawFig = function(){}; figure(el, p); },
      method: function(s, p){ return METHOD[s.key] || (p.type === 'behavior' ? METHOD.behavior : ''); },
      onTry: function(s, t, api){
        var mk = markTry(s, t, api.problem), last = MK.last || (MK.last = {});
        if(!mk.length) return false;
        if(!t.ok && !t.shown) last[s.key] = mk; else if(last[s.key]) mk = last[s.key].concat(mk);
        MK.set(s.key, mk); redrawFig();
        return true;
      }
    };
    T.drill(host, data, o);
  }
  var METHOD = {
    g1: 'g(c) is the signed area from the lower limit a to c: add the shapes (triangles, rectangles, half circles), above the axis plus and below minus.',
    g2: 'g(c) is the signed area from a to c. If c is left of a, g(c) = −(the signed area from c to a): add the shapes, then flip the sign.',
    gp: 'By the Fundamental Theorem, g′(x) = f(x): read the height of the graph at that x.',
    gpp: 'g″(x) = f′(x): the slope of the graph of f at that x (rise over run on its segment).',
    zero: 'When the two limits of integration are equal, the integral is 0.',
    deriv: 'Chain rule: put the upper limit into the integrand, then multiply by the derivative of the upper limit.',
    h1: 'h(c) = h(a) + the signed area under h′ from a to c.',
    h2: 'h(c) = h(a) − the signed area under h′ from c to a, when c is left of a.',
    absmax: 'Compare h at the endpoints and where h′ changes from positive to negative; the largest value wins.',
    rate: 'The amount changes at R(t) − D(t): rate in minus rate out at that time.',
    dir: 'Compare R and D at that moment: more in than out means the amount is increasing.',
    total: 'Amount at T = amount at 0 + the integral of R − D from 0 to T.',
    when: 'The amount peaks where R − D changes from positive to negative. Check the endpoints too.',
    behavior: 'g′ = f: g rises where f > 0, peaks where f changes from + to −, and is concave up where f is rising.'
  };
  /* The graph of f (or h′) drawn to scale at the size it is shown: grid
     squares are square, so a semicircle looks round. */
  function figure(el, p){
    if(p.tank){ tankFigure(el, p.tank); return; }
    if(!p.graph){ el.innerHTML = ''; return; }
    var Pc = p.graph, D = A.domain(Pc), vals = [];
    for(var i = 0; i <= 200; i++) vals.push(A.val(Pc, D[0] + (D[1] - D[0]) * i / 200));
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), fn = p.fname || 'f';
    var xr = [D[0] - 0.5, D[1] + 0.5], yr = [Math.floor(lo) - 0.6, Math.ceil(hi) + 0.6];
    el.innerHTML = '<figure class="ac-qfig"><div class="ac-qplot"></div><figcaption class="bt-small">The graph of ' + esc(fn) + ' (grid squares are 1 by 1)' + (p.a != null && p.type !== 'netgraph' ? '; lower limit a = ' + nf(p.a) : '') + '.</figcaption></figure>';
    var box = el.querySelector('.ac-qplot');
    redrawFig = sized(box, function(w, h){
      // off the stage (or before it is placed): as tall as the graph needs
      if(!h) h = Math.round(Math.min(560, 40 + (yr[1] - yr[0]) * Math.min(64, (w - 48) / (xr[1] - xr[0])))); else h = Math.max(90, h);
      var eq = equalAxes(xr, yr, w, h), ph = phone(el);
      // the end of the graph's label sits clear of the end point
      // numbers every 1, 2 or 5 units so they never run together on a small figure; the grid stays 1 by 1 (the caption)
      var lstep = eq.ppu >= 26 ? 1 : eq.ppu >= 13 ? 2 : 5;
      var spec = { label: A.graphDesc(Pc, fn).replace(/′/g, ' prime'), width: w, height: h, x: eq.x, y: eq.y, xStep: lstep, yStep: lstep,
        xLabel: 'x', yLabel: 'y', curves: [{ fn: function(t){ return A.val(Pc, t); }, domain: D, cls: 's1', ends: ['closed', 'closed'], samples: 600 }] };
      var F0 = P.frame(spec), mid = D[0] + (D[1] - D[0]) * 0.12, yl = A.val(Pc, mid);
      box.innerHTML = unitGrid(P.svg(spec), F0, eq, lstep).replace('</svg>', '<text class="calc-plot-label ac-fname" x="' + F0.sx(mid).toFixed(1) + '" y="' + (F0.sy(yl) + (yl >= 0 ? -10 : 20)).toFixed(1) + '" text-anchor="middle">' + esc(fn) + '</text>' + MK.svg(F0) + '</svg>');
      box.classList.toggle('is-phone', ph);
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApCalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
