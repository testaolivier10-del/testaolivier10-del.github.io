/* Integration methods, tools v2 (docs/tools-v2-calcbc-integration-methods-brief.md; the standard:
   docs/tools-v2-standard.md). On the shared kit (assets/course/tool-kit2.js) through AB's course adapter
   ApCalcTools.studioKit2 (BC runs AB's runtime). OWNED BY THIS TOOL ONLY. Model: ApCalcMath.integrationMethods
   (calculus-bc/assets/tools/math/integration-methods.js).

   EXPLORE (free play, nothing graded, no side panel), three tabs, one idea each:
   1. Parts: a garden plot seen from above, v(b) wide and u(b) deep (the fence), with a gravel path from corner to
      corner along (v(x), u(x)). The path splits the plot into two beds: the gold bed under it is ∫u dv, the blue bed
      beside it is ∫v du, and together they always fill uv. The far corner is the knob (drag it along the path: it is
      b); beside the garden, the integrand's own area from a to b is the gold bed again. "Grow" moves b along.
   2. Partial fractions: the fraction's graph on graph paper with its two walls (vertical asymptotes); it peels into
      its two simple pieces A/(x − p) and B/(x − q), and at x (the knob on the ruler under the graph) the pieces'
      heights stack, as two blocks, to exactly f(x). Every value is an exact fraction (x stops on quarters).
   3. Improper: the region under the curve painted out toward the trouble (to ∞, or down to a wall at 0), and
      beside it the running total ∫ from a to b against b on a powers-of-ten axis (the knob rides it): it levels off
      at a number (converges) or keeps climbing (diverges). "Paint" runs b out to 10,000 (or down to 0.0001).
   The cause line works each number from the printed ones before it; "?" holds the method, the numbers and the keys.

   TEST YOURSELF: ApCalcTools.drill over five kinds (parts, tabular, partial, improper, choose), records
   integration-methods:<context>:<step>, ?seed= and #quiz. The figure builds with the answers: the u/dv card fills,
   the tabular table gets its last entry, signs and diagonals, the pieces of a partial fraction appear, the area
   function of an improper integral is drawn with its limit. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Method & numbers');
  })();
  if(!T || !M || !M.integrationMethods || !P) return;
  var IM = M.integrationMethods, esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function tex(s, o){ return window.ApCalcTex ? window.ApCalcTex.render(s, o || {}) : esc(s); }
  function html(s){ return window.ApCalcTex ? window.ApCalcTex.html(s) : esc(s); }
  function r2(v){ return Math.round(v * 100) / 100; }
  function clean(v, d){ return String(+(+v).toFixed(d == null ? 2 : d)).replace('-', '−'); }
  function n3(v){ return clean(v, 3); }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  var uid = 0;
  function pathOf(pts, F){
    var out = '', pen = false;
    pts.forEach(function(p){ if(!isFinite(p[1])){ pen = false; return; } out += (pen ? 'L' : 'M') + r2(F.sx(p[0])) + ' ' + r2(F.sy(p[1])); pen = true; });
    return out;
  }
  function sample(fn, a, b, view, n){
    var pts = [], span = view.y[1] - view.y[0], N = n || 240;
    for(var i = 0; i <= N; i++){ var x = a + (b - a) * i / N, y = fn(x); pts.push([x, isFinite(y) && y > view.y[0] - 2 * span && y < view.y[1] + 2 * span ? y : NaN]); }
    return pts;
  }
  /* The region between a curve and the x-axis from a to b, as a path. */
  function areaPath(fn, a, b, F, view){
    var pts = sample(fn, a, b, view, 160).map(function(p){ return [p[0], isFinite(p[1]) ? Math.max(view.y[0], Math.min(view.y[1], p[1])) : view.y[1]]; });
    return 'M' + r2(F.sx(a)) + ' ' + r2(F.sy(0)) + pts.map(function(p){ return 'L' + r2(F.sx(p[0])) + ' ' + r2(F.sy(p[1])); }).join('') + 'L' + r2(F.sx(b)) + ' ' + r2(F.sy(0)) + 'Z';
  }
  function clip(F){
    var id = 'imc' + (++uid);
    return { id: id, def: '<defs><clipPath id="' + id + '"><rect x="' + F.pad.l + '" y="' + F.pad.t + '" width="' + (F.w - F.pad.l - F.pad.r) + '" height="' + (F.h - F.pad.t - F.pad.b) + '"/></clipPath></defs>' };
  }

  T.mount('integration-methods', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'integration-methods', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcBCIntegration = ex._t; },
      quiz: function(h){ quiz(h, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* ============================================================ explore (tools v2) */
  var uid2 = 0;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  /* Rounding half away from zero, a true minus sign, no "−0". */
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 2 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 2 : d).replace('-', '−'); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  /* Exact fractions [n, d] (d > 0), added and printed ("3/10", "−1/5", "2"). */
  function fr(n, d){ if(d < 0){ n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function fadd(a, b){ return fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function ftxt(f){ return (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + (f[1] === 1 ? '' : '/' + f[1]); }
  function lin(q){ return q === 0 ? 'x' : q > 0 ? 'x − ' + q : 'x + ' + (-q); }
  /* What each parts integrand reads as on the page. */
  var PTXT = { xex: { f: 'x eˣ', u: 'x', v: 'eˣ', F: 'x eˣ − eˣ' }, xcos: { f: 'x cos x', u: 'x', v: 'sin x', F: 'x sin x + cos x' }, lnx: { f: 'ln x', u: 'ln x', v: 'x', F: 'x ln x − x' },
    xlnx: { f: 'x ln x', u: 'ln x', v: 'x²/2', F: '(x²/2) ln x − x²/4' }, x2ex: { f: 'x² eˣ', u: 'x²', v: 'eˣ', F: 'x² eˣ − 2x eˣ + 2eˣ' } };
  var ITXT = { p2: { f: '1/x²', name: '1/x² out to ∞', Fb: '1 − 1/b', FbT: '1 - \\frac{1}{b}' }, p1: { f: '1/x', name: '1/x out to ∞', Fb: 'ln b', FbT: '\\ln b' },
    ph: { f: '1/√x', name: '1/√x out to ∞', Fb: '2√b − 2', FbT: '2\\sqrt{b} - 2' }, ex: { f: 'e⁻ˣ', name: 'e⁻ˣ out to ∞', Fb: '1 − e⁻ᵇ', FbT: '1 - e^{-b}' },
    z2: { f: '1/√x', name: '1/√x down to 0', Fb: '2 − 2√b', FbT: '2 - 2\\sqrt{b}' }, z1: { f: '1/x²', name: '1/x² down to 0', Fb: '1/b − 1', FbT: '\\frac{1}{b} - 1' } };
  var ILIM = { p2: '1', ex: '1', z2: '2' };

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'im2-' + (++uid2), KEY = 'apcalcbc-integration-methods';
    var avail = {}; (data.contexts || []).forEach(function(c){ avail[c.kind] = true; });
    var TABS = [{ value: 'parts', label: 'Parts', short: 'Parts' }];
    if(avail.partial !== false) TABS.push({ value: 'pf', label: 'Partial fractions', short: 'Fractions' });
    if(avail.improper !== false) TABS.push({ value: 'imp', label: 'Improper', short: 'Improper' });
    var st = { tab: 'parts', pid: 'xex', fid: 'a', iid: 'p2', b: 1, bd: 1, x: 3, xd: 3, s: 2, sd: 2, split: 1, splitTo: 1, mode: 'explore', fresh: { parts: true, imp: true } };
    try{ var sv0 = JSON.parse(storeGet('apcalcbc_integration-methods_pick') || 'null'); if(sv0){ if(IM.PARTS.some(function(g){ return g.id === sv0.pid; })) st.pid = sv0.pid; if(IM.PF.some(function(g){ return g.id === sv0.fid; })) st.fid = sv0.fid; if(IM.IMPROPER.some(function(g){ return g.id === sv0.iid; })) st.iid = sv0.iid; } }catch(e){}
    var G = null, lastWH = '', E = {}, tw = null, raf = 0, splitAnim = null;
    function pg(){ return IM.parts(st.pid); } function fg(){ return IM.pfOf(st.fid); } function ig(){ return IM.improper(st.iid); }

    /* ---------------------------------------------------- the stage */
    var stage = el2('div', 'im2');
    var tabs = K.tabs({ label: 'Technique', big: true, value: st.tab, items: TABS, onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'im2-pick'), pickK = el2('span', 'im2-pick-k'), pick = el2('select', 'im2-sel');
    pickWrap.appendChild(pickK); pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'im2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="im2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<pattern id="' + nid + '-soil" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" class="im2-soil0"/><circle cx="3" cy="4" r="1" class="im2-soil1"/><circle cx="9" cy="9" r="1.2" class="im2-soil1"/></pattern>' +
      '<pattern id="' + nid + '-gold" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" class="im2-bedA0"/><circle cx="4" cy="4" r="2.4" class="im2-bedA1"/><circle cx="11" cy="10" r="2.1" class="im2-bedA1"/><circle cx="4" cy="4" r=".9" class="im2-bedA2"/><circle cx="11" cy="10" r=".8" class="im2-bedA2"/></pattern>' +
      '<pattern id="' + nid + '-blue" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" class="im2-bedB0"/><circle cx="10" cy="4" r="2.4" class="im2-bedB1"/><circle cx="3" cy="11" r="2.1" class="im2-bedB1"/><circle cx="10" cy="4" r=".9" class="im2-bedB2"/><circle cx="3" cy="11" r=".8" class="im2-bedB2"/></pattern>' +
      '<pattern id="' + nid + '-boards" width="14" height="40" patternUnits="userSpaceOnUse"><rect width="14" height="40" class="im2-wood0"/><rect width="1.6" height="40" class="im2-wood1"/></pattern>' +
      '<clipPath id="' + nid + '-c1"><rect class="im2-clip1"/></clipPath><clipPath id="' + nid + '-c2"><rect class="im2-clip2"/></clipPath>' +
      '</defs><g class="im2-back"></g><g class="im2-dyn"></g><g class="im2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.im2-back'), gD = svg.querySelector('.im2-dyn'), gT = svg.querySelector('.im2-labs');
    var clip1 = svg.querySelector('.im2-clip1'), clip2 = svg.querySelector('.im2-clip2');
    var layer = K.layer(scene);
    var lines = el2('div', 'im2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return st.tab === 'imp' ? 1 / 6 : 1 / 5; }, labels: { play: 'Grow', pause: 'Pause', again: 'Grow again', rest: 'To the end', next: 'To the end' },
      get: function(){ if(st.tab === 'imp') return st.sd / 4; var g = pg(); return (st.bd - g.b[0]) / (g.b[1] - g.b[0]); },
      set: function(v){ runSet(v); }, before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    var splitB = el2('button', 'tk2-play is-sm im2-split'); splitB.type = 'button';
    splitB.addEventListener('click', function(){ userActs(); tourDid('split'); doSplit(st.splitTo > 0.5 ? 0 : 1, false, true); });
    lines.appendChild(player.el); lines.appendChild(splitB);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- the values as printed */
    /* Review lesson (2026-12-18): every number is computed at the value as drawn, and each one is worked from the
       printed ones before it. Parts: b stops on twentieths; uv and ∫v du print to two places and ∫u dv = uv − ∫v du is
       the difference of the printed values. Partial fractions: x stops on quarters, so both pieces and f(x) are exact
       fractions. Improper: b stops on two significant figures; the area so far prints to two places. */
    function snapB(b){ var g = pg(); return clamp(Math.round(b * 20) / 20, g.b[0], g.b[1]); }
    function partsAt(b){
      var g = pg(), U = g.u(b), V = g.v(b), uv = U * V, udv = g.F(b) - g.F(g.a), vdu = uv - udv, uvp = rnd(uv, 2), vdup = rnd(vdu, 2);
      return { b: b, u: U, v: V, uv: uv, udv: udv, vdu: vdu, uvp: uvp, vdup: vdup, udvp: rnd(uvp - vdup, 2) };
    }
    function xRange(){ var g = fg(); return [Math.min(g.p, g.q) - 2.5, Math.max(g.p, g.q) + 2.5]; }
    function snapX(x, dirn){
      var g = fg(), R = xRange(), v = clamp(Math.round(x * 4) / 4, R[0] + 0.25, R[1] - 0.25);
      if(v === g.p || v === g.q){ var up = v + 0.25, dn = v - 0.25; v = dirn > 0 ? up : dirn < 0 ? dn : (Math.abs(x - up) < Math.abs(x - dn) ? up : dn); if(v === g.p || v === g.q) v += dirn < 0 ? -0.25 : 0.25; }
      return v;
    }
    function pfAt(x){
      var g = fg(), n = Math.round(x * 4), P1 = fr(4 * g.A, n - 4 * g.p), P2 = fr(4 * g.B, n - 4 * g.q);
      return { x: x, p1: g.A / (x - g.p), p2: g.B / (x - g.q), P1: P1, P2: P2, Fx: fadd(P1, P2) };
    }
    /* b out toward the trouble on a powers-of-ten axis s in [0, 4]: b − a + 1 = 10^s (to ∞), or b = a / 10^s (to 0). */
    function two(v){ var d = Math.pow(10, Math.floor(Math.log(v) / Math.LN10 + 1e-12) - 1); return Math.round(v / d) * d; }
    function bOf(s){ var g = ig(); return g.kind === 'inf' ? +(g.a - 1 + two(Math.pow(10, s))).toPrecision(12) : +(g.a / two(Math.pow(10, s))).toPrecision(12); }
    function sOf(b){ var g = ig(); return g.kind === 'inf' ? Math.log(b - g.a + 1) / Math.LN10 : Math.log(g.a / b) / Math.LN10; }
    function snapS(s){ s = clamp(s, 0, 4); return clamp(sOf(bOf(s)), 0, 4); }
    /* The area prints to two places, or to as many as it takes (up to five) not to print as the limit it has not reached. */
    function impAt(s){ var g = ig(), b = bOf(s), A = IM.partial(g, b), d = 2; if(g.limit < Infinity) while(d < 5 && Math.abs(rnd(A, d) - g.limit) < 1e-12) d++; return { s: s, b: b, area: A, ap: rnd(A, d), d: d }; }
    function bTxt(b){ if(b >= 1000) return Math.round(b).toLocaleString('en-US'); if(b >= 10) return String(Math.round(b * 10) / 10); return String(+b.toPrecision(2)).replace(/^0\./, '0.'); }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, fs = phone ? 12 : 13;
      G = { W: W, H: H, phone: phone, fs: fs, tab: st.tab };
      if(st.tab === 'parts'){
        var g = pg(), side = W >= 700 && W / H >= 1.3, A1, A2;
        if(side){ A1 = { l: 14, t: 14, r: Math.round(W * 0.6), b: H - 14 }; A2 = { l: Math.round(W * 0.6) + 64, r: W - 24, t: Math.round(H * 0.2), b: Math.round(H * 0.8) }; }
        else { var gh = Math.round(H * 0.64); A1 = { l: 8, t: 8, r: W - 8, b: gh }; A2 = { l: phone ? 44 : 56, r: W - (phone ? 16 : 24), t: gh + 38, b: H - 30 }; }
        G.box = A1; G.pan = A2;
        // the garden: v across, u up; the plot of the largest b with room for the corner labels
        var vmax = g.v(g.b[1]), umax = g.u(g.b[1]), L = A1.l + (phone ? 38 : 46), B = A1.b - (phone ? 30 : 34), Rr = A1.r - (phone ? 18 : 26), Tt = A1.t + (phone ? 26 : 30);
        G.gd = { l: L, b: B, r: Rr, t: Tt };
        G.sv = function(v){ return L + v / (vmax * 1.04) * (Rr - L); }; G.su = function(u){ return B - u / (umax * 1.06) * (B - Tt); };
        // the integrand's graph
        var span = g.b[1] - g.a, x0 = g.a - span * 0.08, x1 = g.b[1] + span * 0.06, fmax = 0;
        for(var i = 0; i <= 120; i++) fmax = Math.max(fmax, g.f(x0 + (x1 - x0) * i / 120));
        G.px0 = x0; G.px1 = x1; G.pymax = fmax * 1.14;
        G.sx = function(x){ return A2.l + (x - x0) / (x1 - x0) * (A2.r - A2.l); }; G.sy = function(y){ return A2.b - y / G.pymax * (A2.b - A2.t); };
        at(clip1, { x: A2.l, y: A2.t, width: A2.r - A2.l, height: A2.b - A2.t });
      } else if(st.tab === 'pf'){
        var Rg = xRange(), pl = { l: phone ? 40 : 52, r: W - (phone ? 16 : 24), t: 14, b: H - 76 };
        G.pl = pl; G.axisY = H - 34; G.L = pl.l; G.R = pl.r;
        G.sx = function(x){ return pl.l + (x - Rg[0]) / (Rg[1] - Rg[0]) * (pl.r - pl.l); }; G.ix = function(px){ return Rg[0] + (px - pl.l) / (pl.r - pl.l) * (Rg[1] - Rg[0]); };
        G.sy = function(y){ return pl.t + (5.5 - y) / 11 * (pl.b - pl.t); };
        at(clip1, { x: pl.l, y: pl.t, width: pl.r - pl.l, height: pl.b - pl.t });
      } else {
        var gi = ig(), wide = W >= 900 && W / H >= 1.6, F1, F2;
        if(wide){ F1 = { l: 52, r: Math.round(W * 0.52), t: 34, b: H - 40 }; F2 = { l: Math.round(W * 0.52) + 70, r: W - 26, t: 34, b: H - 70 }; }
        else { var fh = Math.round(H * 0.46); F1 = { l: phone ? 40 : 52, r: W - (phone ? 16 : 24), t: 30, b: fh }; F2 = { l: phone ? 44 : 56, r: W - (phone ? 16 : 24), t: fh + 44, b: H - 70 }; }
        G.f1 = F1; G.f2 = F2; G.axisY = F2.b + 36; G.L = F2.l; G.R = F2.r;
        var xm = gi.kind === 'inf' ? gi.a + 9 : gi.a * 1.3, ym = gi.kind === 'inf' ? gi.f(gi.a) * 1.25 : 6;
        G.xm = xm; G.ym = ym;
        G.sx = function(x){ return F1.l + x / xm * (F1.r - F1.l); }; G.sy = function(y){ return F1.b - Math.min(y, ym * 1.6) / ym * (F1.b - F1.t); };
        G.ss = function(s){ return F2.l + s / 4 * (F2.r - F2.l); };
        var top = gi.limit < Infinity ? gi.limit * 1.25 : IM.partial(gi, bOf(4)) * 1.08;
        G.atop = top; G.sa = function(v){ return F2.b - clamp(v, 0, top * 1.2) / top * (F2.b - F2.t); };
        at(clip1, { x: F1.l, y: F1.t, width: F1.r - F1.l, height: F1.b - F1.t }); at(clip2, { x: F2.l, y: F2.t, width: F2.r - F2.l, height: F2.b - F2.t });
      }
    }
    function ticks(lo, hi, n){ var s = niceStep(hi - lo, n), out = []; for(var v = Math.ceil(lo / s - 1e-9) * s; v <= hi + 1e-9; v += s) out.push(+v.toFixed(6)); return { list: out, step: s }; }
    function fmt(v, step){ return nv(v, step < 1 ? (step < 0.1 ? 2 : 1) : 0); }
    var statics = [];
    function drawBack(){
      E = {}; gD.innerHTML = ''; gT.innerHTML = ''; LB = {}; statics = [];
      var o = [], fs = G.fs;
      if(st.tab === 'parts'){
        var g = pg(), A1 = G.box, d = G.gd, A2 = G.pan, T0 = PTXT[g.id];
        o.push('<rect class="im2-lawn" x="' + A1.l + '" y="' + A1.t + '" width="' + (A1.r - A1.l) + '" height="' + (A1.b - A1.t) + '" rx="16"/>');
                o.push('<line class="im2-gaxis" x1="' + d.l + '" x2="' + (d.r + 8) + '" y1="' + d.b + '" y2="' + d.b + '"/><line class="im2-gaxis" x1="' + d.l + '" x2="' + d.l + '" y1="' + d.b + '" y2="' + (d.t - 8) + '"/>');
        statics.push(['o', '0', d.l - 6, d.b + fs + 4, 'end', 'im2-tick'], ['vax', 'v = ' + T0.v, d.r + 6, d.b - 8, 'end', 'im2-axl is-v', [[d.r + 6, d.b - 8, 'end'], [d.r, d.b + fs + 6, 'end']]], ['uax', 'u = ' + T0.u, d.l + 8, d.t - 6, 'start', 'im2-axl is-u']);
        // the planned path, faint, to the largest b
        var pd = ''; for(var i = 0; i <= 160; i++){ var x = g.a + (g.b[1] - g.a) * i / 160; pd += (i ? 'L' : 'M') + f1(G.sv(g.v(x))) + ' ' + f1(G.su(g.u(x))); }
        part('bedA', 'path', 'im2-bed').setAttribute('fill', 'url(#' + nid + '-gold)'); part('bedB', 'path', 'im2-bed').setAttribute('fill', 'url(#' + nid + '-blue)');
        at(part('plan', 'path', 'im2-plan'), { d: pd });
        part('path', 'path', 'im2-path'); part('fence', 'path', 'im2-fence'); part('posts', 'g', 'im2-posts');
        // the integrand's graph, its area from a to b in the gold of the bed
        o.push('<rect class="im2-paper" x="' + A2.l + '" y="' + A2.t + '" width="' + (A2.r - A2.l) + '" height="' + (A2.b - A2.t) + '" rx="4"/>');
        var tx = ticks(G.px0, G.px1, G.phone ? 4 : 6), ty = ticks(0, G.pymax, G.phone ? 3 : 4);
        tx.list.forEach(function(v){ var x = G.sx(v); o.push('<line class="im2-grid" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + A2.t + '" y2="' + A2.b + '"/>'); statics.push(['px' + v, fmt(v, tx.step), x, A2.b + fs + 5, 'middle', 'im2-tick']); });
        ty.list.forEach(function(v){ var y = G.sy(v); o.push('<line class="im2-grid" x1="' + A2.l + '" x2="' + A2.r + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'); statics.push(['py' + v, fmt(v, ty.step), A2.l - 6, y + 4, 'end', 'im2-tick']); });
        o.push('<line class="im2-zero" x1="' + A2.l + '" x2="' + A2.r + '" y1="' + f1(G.sy(0)) + '" y2="' + f1(G.sy(0)) + '"/>');
        statics.push(['ptitle', 'y = ' + T0.f, A2.l, A2.t - 9, 'start', 'im2-axl is-f']);
        part('parea', 'path', 'im2-parea').setAttribute('clip-path', 'url(#' + nid + '-c1)');
        var fd = ''; for(var j = 0; j <= 200; j++){ var xx = G.px0 + (G.px1 - G.px0) * j / 200, yy = g.f(xx); if(isFinite(yy)) fd += (fd ? 'L' : 'M') + f1(G.sx(xx)) + ' ' + f1(G.sy(yy)); }
        at(part('pcurve', 'path', 'im2-pcurve'), { d: fd }); part('pcurve').setAttribute('clip-path', 'url(#' + nid + '-c1)');
        part('pb', 'line', 'im2-pb');
        if(scrubB) scrubB.place([G.sx(g.b[0]), A2.t, G.sx(g.b[1]), A2.b], g.b[0], g.b[1]);
      } else if(st.tab === 'pf'){
        var gf = fg(), pl = G.pl, Rg = xRange();
        o.push('<rect class="im2-paper" x="' + pl.l + '" y="' + pl.t + '" width="' + (pl.r - pl.l) + '" height="' + (pl.b - pl.t) + '" rx="4"/>');
        for(var xv = Math.ceil(Rg[0]); xv <= Rg[1]; xv++){ var gx = G.sx(xv); o.push('<line class="im2-grid" x1="' + f1(gx) + '" x2="' + f1(gx) + '" y1="' + pl.t + '" y2="' + pl.b + '"/>'); }
        for(var yv = -5; yv <= 5; yv++){ var gy = G.sy(yv); o.push('<line class="im2-grid" x1="' + pl.l + '" x2="' + pl.r + '" y1="' + f1(gy) + '" y2="' + f1(gy) + '"/>'); if(yv % 2 === 0 || !G.phone) statics.push(['fy' + yv, nv(yv, 0), pl.l - 6, gy + 4, 'end', 'im2-tick']); }
        o.push('<line class="im2-zero" x1="' + pl.l + '" x2="' + pl.r + '" y1="' + f1(G.sy(0)) + '" y2="' + f1(G.sy(0)) + '"/>');
        // the walls: the function is undefined at the zeros of the denominator
        [gf.p, gf.q].forEach(function(w, k){ var wx = G.sx(w); o.push('<rect class="im2-wall" x="' + f1(wx - 3) + '" y="' + pl.t + '" width="6" height="' + (pl.b - pl.t) + '"/>'); statics.push(['w' + k, 'x = ' + nv(w, 0), wx + 8, pl.t + fs + 6 + k * (fs + 6), 'start', 'im2-axl is-wall', [[wx + 8, pl.t + fs + 6 + k * (fs + 6), 'start'], [wx - 8, pl.t + fs + 6 + k * (fs + 6), 'end'], [wx + 8, pl.b - 8, 'start'], [wx - 8, pl.b - 8, 'end']]]); });
        var ay = G.axisY; o.push('<line class="im2-taxis" x1="' + G.L + '" x2="' + G.R + '" y1="' + ay + '" y2="' + ay + '"/>');
        for(var xt = Math.ceil(Rg[0]); xt <= Rg[1]; xt++){ var tx2 = G.sx(xt); o.push('<line class="im2-mk" x1="' + f1(tx2) + '" x2="' + f1(tx2) + '" y1="' + ay + '" y2="' + (ay + 5) + '"/>'); if(!G.phone || xt % 2 === 0) statics.push(['fx' + xt, nv(xt, 0), tx2, ay + fs + 7, 'middle', 'im2-tick']); }
        statics.push(['fxl', 'x', G.R, ay - 10, 'end', 'im2-axl']);
        var cg = part('curves', 'g', 'im2-curves'); cg.setAttribute('clip-path', 'url(#' + nid + '-c1)');
        part('c1', 'path', 'im2-piece is-1', cg); part('c2', 'path', 'im2-piece is-2', cg); part('cf', 'path', 'im2-fcurve', cg);
        part('bar1', 'rect', 'im2-bar is-1'); part('bar2', 'rect', 'im2-bar is-2'); part('barf', 'rect', 'im2-bar is-f'); part('fdot', 'circle', 'im2-fdot'); part('xcur', 'line', 'im2-xcur');
      } else {
        var gi = ig(), F1 = G.f1, F2 = G.f2, T1 = ITXT[gi.id];
        o.push('<rect class="im2-paper" x="' + F1.l + '" y="' + F1.t + '" width="' + (F1.r - F1.l) + '" height="' + (F1.b - F1.t) + '" rx="4"/>');
        var tx3 = ticks(0, G.xm, G.phone ? 5 : 9); tx3.list.forEach(function(v){ var x = G.sx(v); o.push('<line class="im2-grid" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + F1.t + '" y2="' + F1.b + '"/>'); statics.push(['ix' + v, fmt(v, tx3.step), x, F1.b + fs + 5, 'middle', 'im2-tick']); });
        var ty3 = ticks(0, G.ym, 3); ty3.list.forEach(function(v){ var y = G.sy(v); o.push('<line class="im2-grid" x1="' + F1.l + '" x2="' + F1.r + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'); statics.push(['iy' + v, fmt(v, ty3.step), F1.l - 6, y + 4, 'end', 'im2-tick']); });
        statics.push(['ititle', 'y = ' + T1.f, F1.l, F1.t - 9, 'start', 'im2-axl is-f']);
        var fence = part('fenceAll', 'path', 'im2-fboards'); fence.setAttribute('fill', 'url(#' + nid + '-boards)'); fence.setAttribute('clip-path', 'url(#' + nid + '-c1)');
        var lo0 = gi.kind === 'inf' ? gi.a : G.xm * 0.002, hi0 = gi.kind === 'inf' ? G.xm : gi.a;
        at(fence, { d: regionPath(gi.f, lo0, hi0) });
        part('paint', 'path', 'im2-paint').setAttribute('clip-path', 'url(#' + nid + '-c1)');
        var cd = ''; for(var k2 = 0; k2 <= 300; k2++){ var xk = G.xm * (0.002 + 0.998 * k2 / 300), yk = gi.f(xk); cd += (k2 ? 'L' : 'M') + f1(G.sx(xk)) + ' ' + f1(G.sy(yk)); }
        at(part('icurve', 'path', 'im2-icurve'), { d: cd }); part('icurve').setAttribute('clip-path', 'url(#' + nid + '-c1)');
        if(gi.kind === 'zero'){ var wx2 = G.sx(0); o.push('<rect class="im2-wall" x="' + f1(wx2) + '" y="' + F1.t + '" width="5" height="' + (F1.b - F1.t) + '"/>'); }
        part('ib', 'line', 'im2-pb');
        // the running total against b
        o.push('<rect class="im2-paper" x="' + F2.l + '" y="' + F2.t + '" width="' + (F2.r - F2.l) + '" height="' + (F2.b - F2.t) + '" rx="4"/>');
        var ta = ticks(0, G.atop, G.phone ? 3 : 4); ta.list.forEach(function(v){ var y = G.sa(v); o.push('<line class="im2-grid" x1="' + F2.l + '" x2="' + F2.r + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'); statics.push(['ay' + v, fmt(v, ta.step), F2.l - 6, y + 4, 'end', 'im2-tick']); });
        var marks = gi.kind === 'inf' ? [gi.a, 10, 100, 1000, 10000] : [gi.a, 0.1, 0.01, 0.001, 0.0001];
        var ay2 = G.axisY; o.push('<line class="im2-taxis" x1="' + G.L + '" x2="' + G.R + '" y1="' + ay2 + '" y2="' + ay2 + '"/>');
        marks.forEach(function(bm, k){ var s = sOf(bm), x = G.ss(s); o.push('<line class="im2-grid" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + F2.t + '" y2="' + F2.b + '"/><line class="im2-mk" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + ay2 + '" y2="' + (ay2 + 5) + '"/>'); statics.push(['am' + k, bTxt(bm), x, ay2 + fs + 7, 'middle', 'im2-tick', [[x, ay2 + fs + 7, 'middle'], [x + 6, ay2 + fs + 7, 'end'], [x - 6, ay2 + fs + 7, 'start']]]); });
        statics.push(['abl', gi.kind === 'inf' ? 'b → ∞' : 'b → 0⁺', G.R, ay2 - 10, 'end', 'im2-axl'], ['atitle', 'area from ' + (gi.kind === 'inf' ? gi.a + ' to b' : 'b to ' + gi.a), F2.l, F2.t - 9, 'start', 'im2-axl is-area']);
        if(gi.limit < Infinity){ var ly = G.sa(gi.limit); o.push('<line class="im2-lim" x1="' + F2.l + '" x2="' + F2.r + '" y1="' + f1(ly) + '" y2="' + f1(ly) + '"/>'); }
        var ad = ''; for(var q = 0; q <= 240; q++){ var sq = 4 * q / 240; ad += (q ? 'L' : 'M') + f1(G.ss(sq)) + ' ' + f1(G.sa(IM.partial(gi, gi.kind === 'inf' ? gi.a - 1 + Math.pow(10, sq) : gi.a / Math.pow(10, sq)))); }
        var ag = part('agrp', 'g', 'im2-agrp'); ag.setAttribute('clip-path', 'url(#' + nid + '-c2)');
        at(part('aall', 'path', 'im2-aall', ag), { d: ad }); part('anow', 'path', 'im2-anow', ag); part('adot', 'circle', 'im2-adot'); part('acur', 'line', 'im2-xcur');
      }
      gBack.innerHTML = o.join('');
    }
    function regionPath(fn, lo, hi){
      if(!(hi > lo)) return '';
      var d = 'M' + f1(G.sx(lo)) + ' ' + f1(G.sy(0)), N = 160;
      for(var i = 0; i <= N; i++){ var x = lo + (hi - lo) * i / N, y = fn(x); d += 'L' + f1(G.sx(x)) + ' ' + f1(G.sy(isFinite(y) ? y : G.ym * 2)); }
      return d + 'L' + f1(G.sx(hi)) + ' ' + f1(G.sy(0)) + 'Z';
    }

    /* ---------------------------------------------------- labels (kept 4 px apart, inside the scene) */
    var LB = {}, boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'im2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6, h = px;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - h - 1.5, x0 + w, c[1] + Math.ceil(h * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; if(t.style.fontSize !== px + 'px') t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }

    /* ---------------------------------------------------- one frame */
    function draw(){
      if(!G || G.tab !== st.tab) return;
      boxes = [];
      for(var k0 in LB) LB[k0].style.display = 'none';
      var fs = G.fs, A;
      if(st.tab === 'parts'){
        var g = pg(), b = st.bd; A = partsAt(snapB(b));
        var cx = G.sv(g.v(b)), cy = G.su(g.u(b)), x0 = G.sv(0), y0 = G.su(0);
        boxes.push([cx - 20, cy - 20, cx + 20, cy + 20]);
        statics.forEach(function(s){ put(s[0], s[5], s[1], s[6] || [[s[2], s[3], s[4]]], fs); });
        var pts = [], N = 120; for(var i = 0; i <= N; i++){ var x = g.a + (b - g.a) * i / N; pts.push([G.sv(g.v(x)), G.su(g.u(x))]); }
        var pstr = pts.map(function(p, i){ return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join('');
        at(E.path, { d: pstr });
        at(E.bedA, { d: pstr + 'L' + f1(cx) + ' ' + f1(y0) + 'L' + f1(pts[0][0]) + ' ' + f1(y0) + 'Z' });
        at(E.bedB, { d: pstr + 'L' + f1(x0) + ' ' + f1(cy) + 'L' + f1(x0) + ' ' + f1(y0) + 'L' + f1(pts[0][0]) + ' ' + f1(pts[0][1]) + 'Z' });
        at(E.fence, { d: 'M' + f1(x0) + ' ' + f1(y0) + 'H' + f1(cx) + 'V' + f1(cy) + 'H' + f1(x0) + 'Z' });
        var po = ''; [[x0, y0], [cx, y0], [x0, cy]].forEach(function(q){ po += '<rect x="' + f1(q[0] - 3) + '" y="' + f1(q[1] - 3) + '" width="6" height="6" rx="1.5"/>'; });
        if(E.posts.innerHTML !== po) E.posts.innerHTML = po;
        // the integrand's area from a to b
        var A2 = G.pan; at(E.parea, { d: regionPathP(g.f, g.a, b) }); at(E.pb, { x1: G.sx(b), x2: G.sx(b), y1: A2.t, y2: A2.b });
        boxes.push([G.sx(b) - 4, A2.t, G.sx(b) + 4, A2.t + 4]);
        // words: the beds (inside them, when there is room), the fence's sides, b on the graph
        var bAw = cx - pts[0][0], bBh = y0 - cy;
        put('bedA', 'im2-bedlab is-A', '∫u dv', [[(pts[0][0] + cx) / 2 + bAw * 0.12, y0 - Math.max(10, (y0 - G.su(g.u((g.a + b) / 2))) * 0.35) + 4], [(pts[0][0] + cx) / 2 + bAw * 0.3, y0 - 10]], fs + 1);
        put('bedB', 'im2-bedlab is-B', '∫v du', [[x0 + (G.sv(g.v((g.a + b) * 0.6)) - x0) * 0.45, cy + bBh * 0.3 + 4], [x0 + 40, cy + bBh * 0.2 + 4, 'start'], [x0 + 30, cy + bBh * 0.5, 'start']], fs + 1);
        put('vb', 'is-v', 'v(b) = ' + nv(A.v), [[cx, y0 + fs + 6], [cx, y0 + fs + 6, 'end'], [cx, y0 + fs + 6, 'start']], fs);
        put('ub', 'is-u', 'u(b) = ' + nv(A.u), [[x0 - 6, cy - 6, 'end'], [x0 + 6, cy - 8, 'start'], [x0 + 6, cy + fs + 6, 'start']], fs);
        put('pbl', 'im2-tick', 'b', [[G.sx(b), A2.t - 9 + (G.side ? 0 : 0)], [G.sx(b) + 8, A2.t + fs + 4, 'start']], fs);
        var mid = (g.a + b) / 2;
        put('parea', 'is-A', '∫u dv', [[G.sx(mid), G.sy(g.f(mid) * 0.45) + 4], [G.sx(mid), A2.b - 8]], fs);
        Hb.place(); if(Math.abs(scrubB.value() - b) > 1e-9) scrubB.value(b);
      } else if(st.tab === 'pf'){
        var gf = fg(), xd = st.xd; A = pfAt(snapX(xd));
        var s = st.split, f = function(x){ return (gf.c * x + gf.d) / ((x - gf.p) * (x - gf.q)); }, p1 = function(x){ return gf.A / (x - gf.p); }, p2 = function(x){ return gf.B / (x - gf.q); };
        var kx = G.sx(xd); boxes.push([kx - 19, G.axisY - 19, kx + 19, G.axisY + 19]);
        statics.forEach(function(q){ put(q[0], q[5], q[1], q[6] || [[q[2], q[3], q[4]]], fs); });
        var Rg = xRange();
        function curve(fn){ var d = '', pen = false; for(var i = 0; i <= 600; i++){ var x = Rg[0] + (Rg[1] - Rg[0]) * i / 600; if(Math.abs(x - gf.p) < 0.012 || Math.abs(x - gf.q) < 0.012){ pen = false; continue; } var y = fn(x); if(!isFinite(y) || Math.abs(y) > 40){ pen = false; continue; } d += (pen ? 'L' : 'M') + f1(G.sx(x)) + ' ' + f1(G.sy(clamp(y, -9, 9))); pen = true; } return d; }
        at(E.cf, { d: curve(f) });
        at(E.c1, { d: s > 0.001 ? curve(function(x){ return (1 - s) * f(x) + s * p1(x); }) : '' });
        at(E.c2, { d: s > 0.001 ? curve(function(x){ return (1 - s) * f(x) + s * p2(x); }) : '' });
        // the stacked blocks at x: piece 1 from 0, piece 2 on top of it; they end at f(x)
        var y0p = G.sy(0), v1 = (1 - s) * f(xd) + s * p1(xd), vf = f(xd), bw = G.phone ? 14 : 18;
        function bar(e, a, b2){ var ya = G.sy(clamp(a, -5.5, 5.5)), yb = G.sy(clamp(b2, -5.5, 5.5)); at(e, { x: kx - bw / 2, y: Math.min(ya, yb), width: bw, height: Math.max(0, Math.abs(ya - yb)), rx: 3 }); }
        if(s > 0.001){ bar(E.bar1, 0, v1); bar(E.bar2, v1, vf); at(E.barf, { width: 0, height: 0 }); }
        else { bar(E.barf, 0, vf); at(E.bar1, { width: 0, height: 0 }); at(E.bar2, { width: 0, height: 0 }); }
        at(E.xcur, { x1: kx, x2: kx, y1: G.pl.t, y2: G.axisY });
        at(E.fdot, { cx: kx, cy: G.sy(clamp(vf, -5.5, 5.5)), r: Math.abs(vf) <= 5.5 ? 5.5 : 0 });
        boxes.push([kx - bw / 2 - 2, Math.min(y0p, G.sy(clamp(vf, -5.5, 5.5))) - 2, kx + bw / 2 + 2, Math.max(y0p, G.sy(clamp(vf, -5.5, 5.5))) + 2]);
        // name the curves near the right edge (or the left) where each is drawn
        function nameAt(key, cls, text, fn){ var c = []; [Rg[1] - 0.5, Rg[0] + 0.6, Rg[1] - 1.4, Rg[0] + 1.5].forEach(function(x){ var y = fn(x); if(Math.abs(y) < 5) c.push([G.sx(x), G.sy(y) - 9], [G.sx(x), G.sy(y) + fs + 9]); }); put(key, cls, text, c, fs); }
        nameAt('nf', 'is-f', 'f', f);
        if(s > 0.98){ nameAt('n1', 'is-1', ftxt([gf.A, 1]) + '/(' + lin(gf.p) + ')', p1); nameAt('n2', 'is-2', ftxt([gf.B, 1]) + '/(' + lin(gf.q) + ')', p2); }
        Hx.place();
      } else {
        var gi = ig(), sd = st.sd; A = impAt(snapS(sd));
        var bd = gi.kind === 'inf' ? gi.a - 1 + Math.pow(10, sd) : gi.a / Math.pow(10, sd), F1 = G.f1;
        var ks = G.ss(sd); boxes.push([ks - 19, G.axisY - 19, ks + 19, G.axisY + 19]);
        statics.forEach(function(q){ put(q[0], q[5], q[1], q[6] || [[q[2], q[3], q[4]]], fs); });
        var lo = gi.kind === 'inf' ? gi.a : Math.max(bd, G.xm * 0.002), hi = gi.kind === 'inf' ? Math.min(bd, G.xm) : gi.a;
        at(E.paint, { d: regionPath(gi.f, lo, hi) });
        var bx = G.sx(clamp(bd, 0, G.xm));
        at(E.ib, { x1: bx, x2: bx, y1: F1.t, y2: F1.b });
        if(gi.kind === 'inf' && bd > G.xm) put('boff', 'is-paint', 'b = ' + bTxt(A.b) + ' →', [[F1.r - 6, F1.t + fs + 8, 'end']], fs);
        else put('bl', 'im2-tick', 'b', [[bx, F1.t - 9], [bx + 8, F1.t + fs + 4, 'start']], fs);
        var nd = ''; for(var q = 0; q <= 160; q++){ var sq = sd * q / 160; nd += (q ? 'L' : 'M') + f1(G.ss(sq)) + ' ' + f1(G.sa(IM.partial(gi, gi.kind === 'inf' ? gi.a - 1 + Math.pow(10, sq) : gi.a / Math.pow(10, sq)))); }
        at(E.anow, { d: sd > 1e-6 ? nd : '' });
        var ar = IM.partial(gi, bd), ay = G.sa(ar);
        at(E.adot, { cx: ks, cy: ay, r: ay > G.f2.t - 2 ? 5.5 : 0 }); at(E.acur, { x1: ks, x2: ks, y1: G.f2.t, y2: G.axisY });
        boxes.push([ks - 6, ay - 6, ks + 6, ay + 6]);
        if(gi.limit < Infinity) put('lim', 'is-lim', 'levels off at ' + ILIM[gi.id], [[G.f2.r - 6, G.sa(gi.limit) - 8, 'end'], [G.f2.l + 6, G.sa(gi.limit) - 8, 'start'], [G.f2.r - 6, G.sa(gi.limit) + fs + 8, 'end']], fs);
        else if(sd > 2.5) put('climb', 'is-climb', 'keeps climbing', [[G.ss(sd) - 12, Math.max(G.f2.t + fs + 6, ay + 4), 'end'], [G.f2.l + 8, G.f2.t + fs + 6, 'start']], fs);
        Hs.place();
      }
      words(A);
    }
    function regionPathP(fn, lo, hi){
      if(!(hi > lo)) return '';
      var d = 'M' + f1(G.sx(lo)) + ' ' + f1(G.sy(0));
      for(var i = 0; i <= 120; i++){ var x = lo + (hi - lo) * i / 120; d += 'L' + f1(G.sx(x)) + ' ' + f1(G.sy(fn(x))); }
      return d + 'L' + f1(G.sx(hi)) + ' ' + f1(G.sy(0)) + 'Z';
    }

    /* ---------------------------------------------------- the cause line */
    function partsOf(A){
      if(st.tab === 'parts') return [{ t: 'b = ' + nv(A.b), role: 'ink' }, { t: 'plot uv = ' + nv(A.uvp), role: 'uv' }, { t: '∫v du = ' + nv(A.vdup), role: 'B', say: 'blue bed, integral of v d u, = ' + nv(A.vdup) }, { t: '∫u dv = ' + nv(A.uvp) + ' − ' + nv(A.vdup) + ' = ' + nv(A.udvp), role: 'A', say: 'gold bed, integral of u d v, = ' + nv(A.uvp) + ' minus ' + nv(A.vdup) + ' = ' + nv(A.udvp) }];
      if(st.tab === 'pf'){
        var g = fg(), xs = { t: 'x = ' + nv(A.x, A.x === Math.round(A.x) ? 0 : 2), role: 'ink' }, fv = { t: 'f(' + nv(A.x, A.x === Math.round(A.x) ? 0 : 2) + ') = ' + ftxt(A.Fx), role: 'f' };
        if(st.split < 0.98) return [xs, fv];
        return [xs, { t: ftxt([g.A, 1]) + '/(' + lin(g.p) + ') = ' + ftxt(A.P1), role: 'p1' }, { t: ftxt([g.B, 1]) + '/(' + lin(g.q) + ') = ' + ftxt(A.P2), role: 'p2', join: '+' }, fv];
      }
      var gi = ig(), lab = gi.kind === 'inf' ? 'area from ' + gi.a + ' to b = ' : 'area from b to ' + gi.a + ' = ';
      return [{ t: 'b = ' + bTxt(A.b), role: 'ink' }, { t: lab + nv(A.ap, A.d), role: 'area' }, gi.limit < Infinity ? { t: 'levels off at ' + ILIM[gi.id], role: 'lim' } : { t: 'keeps climbing', role: 'climb' }];
    }
    function partsText(parts){ return parts.map(function(x, i){ return (i ? (x.join === '+' ? ' plus ' : ', then ') : '') + (x.say || x.t); }).join('') + (parts.length ? '.' : ''); }
    function words(A){
      cause.set(partsOf(A));
      var lab = st.tab === 'parts' ? 'A garden plot for ∫ ' + PTXT[st.pid].f + ' dx: two beds fill the plot uv. ' : st.tab === 'pf' ? 'The fraction ' + pfTxt(fg()) + ' and its two pieces. ' : 'The area under ' + ITXT[st.iid].f + ' painted toward the trouble, and its running total. ';
      svg.setAttribute('aria-label', lab + cause.text());
      refLater();
    }
    function pfTxt(g){ var num = (g.c === 0 ? '' : (g.c === 1 ? '' : g.c === -1 ? '−' : g.c) + 'x') + (g.d ? (g.c ? (g.d < 0 ? ' − ' : ' + ') + Math.abs(g.d) : ftxt([g.d, 1])) : ''); var den = function(r){ return r === 0 ? 'x' : '(' + lin(r) + ')'; }; return (/\s/.test(num) ? '(' + num + ')' : num) + '/(' + den(g.p) + den(g.q) + ')'; }

    /* ---------------------------------------------------- the main controls */
    // Parts: the garden's far corner, dragged along the path (it is b)
    var hbO = { key: KEY, label: 'Bound b: drag the corner of the plot along the path', value: 1, min: 0, max: 2, step: 0.05, hint: 'Drag', chip: false,
      at: function(v){ var g = pg(); return G && G.tab === 'parts' ? [G.sv(g.v(v)), G.su(g.u(v))] : null; },
      dir: function(v){ var g = pg(); if(!G || G.tab !== 'parts') return 0; var e = 1e-3, dx = G.sv(g.v(v + e)) - G.sv(g.v(v - e)), dy = G.su(g.u(v + e)) - G.su(g.u(v - e)); return Math.atan2(dy, dx) * 180 / Math.PI; },
      pick: function(x, y){ if(!G || G.tab !== 'parts') return null; var g = pg(), best = null, bd = Infinity; for(var i = 0; i <= 200; i++){ var b = g.b[0] + (g.b[1] - g.b[0]) * i / 200, d = Math.hypot(G.sv(g.v(b)) - x, G.su(g.u(b)) - y); if(d < bd){ bd = d; best = b; } } return snapB(best); },
      keys: function(v, k, big){ var g = pg(), s = big ? 0.25 : 0.05, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 0.25 : k === 'PageDown' ? v - 0.25 : k === 'Home' ? g.b[0] : k === 'End' ? g.b[1] : null; return to == null ? null : snapB(to); },
      valuetext: function(v){ return partsText(partsOf(partsAt(snapB(v)))); },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.fresh.parts = false; st.b = v; glide('b', v); tourDid('drag'); } };
    var Hb = K.handle(layer, hbO);
    var scrubB = K.scrub(scene, { label: 'Bound b on the graph of the integrand', min: 0, max: 1, step: 0.05, value: 0, rect: [0, 0, 1, 1], knob: false,
      onStart: function(){ userActs(); player.stop(); tourDid('graph'); }, onInput: function(v){ if(st.tab !== 'parts') return; var b = snapB(v); st.fresh.parts = false; st.b = st.bd = b; Hb.value(b); tw = null; draw(); } });
    // Partial fractions: x on the ruler under the graph
    var hxO = { key: KEY + '-x', label: 'x: drag along the ruler', value: 3, min: -10, max: 10, step: 0.25, hint: 'Drag', chip: false,
      at: function(v){ return G && G.tab === 'pf' ? [G.sx(v), G.axisY] : null; },
      pick: function(px){ if(!G || G.tab !== 'pf') return null; return snapX(G.ix(px)); },
      keys: function(v, k, big){ var s = big ? 1 : 0.25, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 1 : k === 'PageDown' ? v - 1 : k === 'Home' ? -1e9 : k === 'End' ? 1e9 : null; return to == null ? null : snapX(to, to > v ? 1 : -1); },
      valuetext: function(v){ return partsText(partsOf(pfAt(snapX(v)))); },
      onStart: function(){ userActs(); }, onInput: function(v){ st.x = v; glide('x', v); tourDid('drag'); } };
    var Hx = K.handle(layer, hxO);
    // Improper: b on the powers-of-ten axis under the running total
    var hsO = { key: KEY + '-b', label: 'Bound b: drag toward the trouble (powers of ten)', value: 2, min: 0, max: 4, step: 0.05, hint: 'Drag', chip: false,
      at: function(v){ return G && G.tab === 'imp' ? [G.ss(v), G.axisY] : null; },
      pick: function(px){ if(!G || G.tab !== 'imp') return null; return snapS((px - G.f2.l) / (G.f2.r - G.f2.l) * 4); },
      keys: function(v, k, big){ var s = big ? 0.25 : 0.05, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 1 : k === 'PageDown' ? v - 1 : k === 'Home' ? 0 : k === 'End' ? 4 : null; return to == null ? null : snapS(to + (to > v ? 1e-9 : -1e-9)); },
      valuetext: function(v){ return partsText(partsOf(impAt(snapS(v)))); },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.fresh.imp = false; st.s = v; glide('s', v); tourDid('drag'); } };
    var Hs = K.handle(layer, hsO);
    function glide(which, v){
      var dk = which === 'b' ? 'bd' : which === 'x' ? 'xd' : 'sd', H = which === 'b' ? Hb : which === 'x' ? Hx : Hs;
      if(H.dragging() || K.reduced()){ tw = null; st[dk] = v; draw(); return; }
      var span = which === 'b' ? pg().b[1] - pg().b[0] : which === 'x' ? 6 : 4;
      tw = { k: dk, from: st[dk], to: v, t0: performance.now(), dur: Math.min(440, 140 + Math.abs(v - st[dk]) / span * 700) }; if(!raf) raf = requestAnimationFrame(step);
    }
    function step(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur); st[tw.k] = tw.from + (tw.to - tw.from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if(u >= 1){ st[tw.k] = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(step); }
    scene.addEventListener('pointerdown', function(e){
      if(e.target.closest('.tk2-handle, .tk2-knob, .tk2-scrub, button, .tk2-cue') || !G) return;
      var r = scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      userActs();
      if(st.tab === 'parts'){ var d = G.gd; if(x >= d.l - 10 && x <= d.r + 10 && y >= d.t - 10 && y <= d.b + 10) Hb.grab(e); }
      else if(st.tab === 'pf'){ if(y > G.pl.t) Hx.grab(e); }
      else if(y > G.f2.t - 10) Hs.grab(e);
    });

    /* ---------------------------------------------------- Grow, Paint, Split */
    function runSet(v){
      if(st.tab === 'imp'){ var s = clamp(v, 0, 1) * 4; st.sd = st.s = s; Hs.value(s); }
      else { var g = pg(), b = g.b[0] + clamp(v, 0, 1) * (g.b[1] - g.b[0]); if(v >= 1) b = g.b[1]; st.bd = st.b = b; Hb.value(b); }
      draw();
    }
    function runStart(){
      userActs(); tourDid('run'); tw = null;
      if(st.fresh[st.tab]){ st.fresh[st.tab] = false; if(st.tab === 'imp'){ st.sd = st.s = 0; Hs.value(0); } else { var g = pg(); st.bd = st.b = g.b[0]; Hb.value(g.b[0]); } draw(); }
      if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' });
      return true;
    }
    function takeaway(){
      if(st.tab === 'parts'){ var T0 = PTXT[st.pid]; return 'The beds always fill the plot: ∫u dv = uv − ∫v du, so ∫ ' + T0.f + ' dx = ' + T0.F + ' + C.'; }
      if(st.tab === 'pf'){ var g = fg(); return 'Each piece integrates to a logarithm: ∫ f dx = ' + ftxt([g.A, 1]).replace(/^1$/, '').replace(/^−1$/, '−') + ' ln|' + lin(g.p) + '| ' + (g.B < 0 ? '− ' : '+ ') + (Math.abs(g.B) === 1 ? '' : Math.abs(g.B)) + ' ln|' + lin(g.q) + '| + C.'; }
      var gi = ig(), T1 = ITXT[gi.id], to = gi.kind === 'inf' ? 'b → ∞' : 'b → 0⁺';
      return gi.limit < Infinity ? 'lim (' + to + ') of ' + T1.Fb + ' = ' + ILIM[gi.id] + ': the area is finite, so the integral converges to ' + ILIM[gi.id] + '.' : 'As ' + to + ', ' + T1.Fb + ' grows without bound: the integral diverges.';
    }
    function runEnd(){
      if(st.tab === 'imp'){ st.sd = st.s = 4; Hs.value(4); } else { var g = pg(); st.bd = st.b = g.b[1]; Hb.value(g.b[1]); }
      draw(); cause.take(takeaway()); say(cause.el.textContent);
    }
    function paintSplit(){ splitB.innerHTML = '<span>' + (st.splitTo > 0.5 ? 'Put back together' : 'Split into pieces') + '</span>'; splitB.setAttribute('aria-pressed', String(st.splitTo > 0.5)); }
    function doSplit(to, quiet, user){
      st.splitTo = to; paintSplit();
      if(splitAnim){ cancelAnimationFrame(splitAnim.raf); splitAnim = null; }
      if(K.reduced() || quiet){ st.split = to; draw(); if(to === 1 && user){ cause.take(takeaway()); } return; }
      var from = st.split, t0 = performance.now(), dur = 1100;
      splitAnim = { raf: 0 };
      (function tick(now){
        var u = Math.min(1, ((now || performance.now()) - t0) / dur); st.split = from + (to - from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        draw();
        if(u < 1) splitAnim.raf = requestAnimationFrame(tick); else { splitAnim = null; st.split = to; draw(); if(to === 1 && user) cause.take(takeaway()); }
      })();
    }

    /* ---------------------------------------------------- tabs, picks, layout */
    function fillPick(){
      pick.innerHTML = '';
      var list = st.tab === 'parts' ? IM.PARTS.map(function(g){ return [g.id, '∫ ' + PTXT[g.id].f + ' dx']; }) : st.tab === 'pf' ? IM.PF.map(function(g){ return [g.id, pfTxt(g)]; }) : IM.IMPROPER.map(function(g){ return [g.id, ITXT[g.id].name]; });
      list.forEach(function(q){ var op = document.createElement('option'); op.value = q[0]; op.textContent = q[1]; pick.appendChild(op); });
      pick.value = st.tab === 'parts' ? st.pid : st.tab === 'pf' ? st.fid : st.iid;
      pickK.textContent = st.tab === 'pf' ? 'Fraction' : 'Integral'; pick.setAttribute('aria-label', pickK.textContent);
    }
    function purpose(){ head.purpose(st.tab === 'parts' ? 'The two beds always fill the plot uv.' : st.tab === 'pf' ? 'The fraction is the sum of two simple pieces.' : 'An area out to the trouble can still be finite.'); }
    function controls(){
      Hb.hide(st.tab !== 'parts'); Hx.hide(st.tab !== 'pf'); Hs.hide(st.tab !== 'imp'); scrubB.el.hidden = st.tab !== 'parts';
      player.el.hidden = st.tab === 'pf'; splitB.hidden = st.tab !== 'pf';
      player.labels(st.tab === 'imp' ? { play: 'Paint', again: 'Paint again' } : { play: 'Grow', again: 'Grow again' });
    }
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); tw = null; st.tab = v;
      stage.setAttribute('data-tab', v); fillPick(); purpose(); controls(); load(true);
    }
    function save(){ storeSet('apcalcbc_integration-methods_pick', JSON.stringify({ pid: st.pid, fid: st.fid, iid: st.iid })); }
    function load(anim){
      save();
      if(st.tab === 'parts'){ var g = pg(); st.b = st.bd = snapB(g.b0); st.fresh.parts = true; hbO.min = g.b[0]; hbO.max = g.b[1]; Hb.knob.setAttribute('aria-valuemin', String(g.b[0])); Hb.knob.setAttribute('aria-valuemax', String(g.b[1])); Hb.value(st.b); }
      else if(st.tab === 'pf'){ var R = xRange(), gf = fg(); st.x = st.xd = snapX(Math.max(gf.p, gf.q) + 1, 1); Hx.knob.setAttribute('aria-valuemin', String(R[0] + 0.25)); Hx.knob.setAttribute('aria-valuemax', String(R[1] - 0.25)); Hx.value(st.x); }
      else { st.s = st.sd = snapS(2); st.fresh.imp = true; Hs.value(st.s); }
      layout(true);
      if(st.tab === 'pf'){ st.split = 0; doSplit(1, !anim && K.reduced()); }
      if(anim && !K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
      player.paint();
    }
    pick.addEventListener('change', function(){ userActs(); tourDid('pick'); player.stop(); tw = null; if(st.tab === 'parts') st.pid = pick.value; else if(st.tab === 'pf') st.fid = pick.value; else st.iid = pick.value; load(true); say(pick.options[pick.selectedIndex].textContent + '. ' + cause.text()); });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G && G.tab === st.tab) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack(); draw();
      refLater();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag the corner of the plot', side: 'above', at: function(){ if(!G || G.tab !== 'parts') return [0, 0]; var g = pg(); return [clamp(G.sv(g.v(st.bd)), 120, G.W - 120), G.su(g.u(st.bd)) - 26]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    function tourOf(tab){
      var steps = tab === 'parts' ? [
        { id: 'drag', text: 'Drag the plot\'s far corner along the path: it is the bound b. The plot is v(b) wide and u(b) deep, so its area is uv.', target: function(){ return Hb.knob; } },
        { id: 'graph', text: 'The gold bed under the path is ∫u dv, the same area as under the integrand on this graph. The blue bed beside the path is ∫v du. Together: uv.', target: function(){ var r = scene.getBoundingClientRect(); return G && G.pan ? { left: r.left + G.pan.l, top: r.top + G.pan.t, width: G.pan.r - G.pan.l, height: G.pan.b - G.pan.t } : scene; } },
        { id: 'run', text: 'Grow moves b along the path: the two beds always fill the plot.', target: function(){ return player.el; } }]
        : tab === 'pf' ? [
        { id: 'drag', text: 'Drag x along the ruler. The two blocks are the two pieces at x; stacked, they reach exactly the curve f.', target: function(){ return Hx.knob; } },
        { id: 'pick', text: 'Pick another fraction: each one splits into A/(x − p) and B/(x − q).', target: function(){ return pick; } },
        { id: 'split', text: 'Put the pieces back together, or split them again.', target: function(){ return splitB; } }]
        : [
        { id: 'drag', text: 'Drag b toward the trouble: each mark is ten times farther (or closer to 0). The paint is the area from the start to b.', target: function(){ return Hs.knob; } },
        { id: 'pick', text: 'Try another integral: some running totals level off (converge), others keep climbing (diverge).', target: function(){ return pick; } },
        { id: 'run', text: 'Paint runs b all the way out.', target: function(){ return player.el; } }];
      return K.tour({ key: KEY + (tab === 'parts' ? '' : '-' + tab), label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { parts: tourOf('parts'), pf: tourOf('pf'), imp: tourOf('imp') }, tour = { active: function(){ return tours.parts.active() || tours.pf.active() || tours.imp.active(); }, stop: function(){ tours.parts.stop(); tours.pf.stop(); tours.imp.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" (follows the state; settles 300 ms after a change) */
    var ref = el2('div', 'ls-sec im2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function row(k, v){ return '<tr><th scope="row">' + k + '</th><td class="r">' + v + '</td></tr>'; }
    function refHtml(){
      var o = '<p class="im2-howref"><button type="button" class="tk2-how">Show me how</button></p>';
      if(st.tab === 'parts'){
        var g = pg(), A = partsAt(snapB(st.bd));
        o += '<h3 class="ls-title-l">' + html('$\\int ' + g.tex + '\\,dx$ by parts') + '</h3>';
        o += '<p>' + html('$u = ' + g.uTex + '$, $dv = ' + g.dvTex + '$, so $du = ' + g.duTex + '$ and $v = ' + g.vTex + '$. Then $\\int u\\,dv = uv - \\int v\\,du$, and with bounds the $uv$ term is evaluated at both: $\\int_{' + g.a + '}^{b} u\\,dv = \\big[uv\\big]_{' + g.a + '}^{b} - \\int_{' + g.a + '}^{b} v\\,du$. Here $u(' + g.a + ') = 0$, so $\\big[uv\\big]_{' + g.a + '}^{b} = u(b)v(b)$, the whole plot.') + '</p>';
        o += '<p>' + html('$$\\int ' + g.tex + '\\,dx = ' + g.Ftex + ' + C$$') + '</p>';
        o += '<h3 class="ls-h">Now (b = ' + nv(A.b) + ')</h3><table class="im2-nums"><tbody>' + row('u(b)', nv(A.u, 3)) + row('v(b)', nv(A.v, 3)) + row('Plot uv', nv(A.uv, 3)) + row('Blue bed ∫v du', nv(A.vdu, 3)) + row('Gold bed ∫u dv = the integral', nv(A.udv, 3)) + '</tbody></table>';
        o += '<h3 class="ls-h">Picking u and dv</h3><p>' + html('Pick $u$ so that $du$ is simpler (logarithms first, then powers of $x$), and $dv$ something you can integrate. ' + g.bad) + '</p>';
        o += '<h3 class="ls-h">The tabular method</h3><p>' + html('For $x^2e^x$ (or $x^2$ times $\\sin ax$ or $\\cos ax$), differentiate $x^2$ down one column to $0$, integrate down the other, and add the diagonal products with signs $+, -, +$:') + '</p>' +
          '<table class="im2-nums"><thead><tr><th>D</th><th>I</th><th>sign</th></tr></thead><tbody><tr><td>' + tex('x^2') + '</td><td>' + tex('e^x') + '</td><td>+</td></tr><tr><td>' + tex('2x') + '</td><td>' + tex('e^x') + '</td><td>−</td></tr><tr><td>' + tex('2') + '</td><td>' + tex('e^x') + '</td><td>+</td></tr><tr><td>' + tex('0') + '</td><td>' + tex('e^x') + '</td><td></td></tr></tbody></table>' +
          '<p>' + html('$\\int x^2e^x\\,dx = x^2e^x - 2xe^x + 2e^x + C$.') + '</p>';
        o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the corner\'s knob: arrows move b by 0.05 (Shift: 0.25); Home and End go to the ends. A press on the garden or on the graph moves b too.</p>';
      } else if(st.tab === 'pf'){
        var gf = fg(), Ax = pfAt(snapX(st.xd));
        o += '<h3 class="ls-title-l">' + html('$\\int ' + gf.tex + '\\,dx$') + '</h3>';
        o += '<p>' + html('Write $' + gf.tex + ' = \\frac{A}{' + lin(gf.p).replace('−', '-') + '} + \\frac{B}{' + lin(gf.q).replace('−', '-') + '}$. Cover up $' + lin(gf.p).replace('−', '-') + '$ and put $x = ' + gf.p + '$ into what is left: $A = ' + gf.A + '$. Cover up $' + lin(gf.q).replace('−', '-') + '$ and put $x = ' + gf.q + '$: $B = ' + gf.B + '$.') + '</p>';
        o += '<p>' + html('$$\\int ' + gf.tex + '\\,dx = ' + (gf.A === 1 ? '' : gf.A === -1 ? '-' : gf.A) + '\\ln\\left|' + lin(gf.p).replace('−', '-') + '\\right| ' + (gf.B < 0 ? '-' : '+') + ' ' + (Math.abs(gf.B) === 1 ? '' : Math.abs(gf.B)) + '\\ln\\left|' + lin(gf.q).replace('−', '-') + '\\right| + C$$') + '</p>';
        o += '<h3 class="ls-h">Now (x = ' + nv(Ax.x, 2) + ')</h3><table class="im2-nums"><tbody>' + row('A/(' + lin(gf.p) + ')', ftxt(Ax.P1)) + row('B/(' + lin(gf.q) + ')', ftxt(Ax.P2)) + row('f(x), their sum', ftxt(Ax.Fx)) + '</tbody></table>';
        o += '<h3 class="ls-h">How to read it</h3><p>Each block is one piece at x, drawn from where the one before it ends: the first from 0, the second on top of it (a negative piece goes down). Together they reach the curve. The walls are where a factor below is 0: the fraction is not defined there. In the AP® course, the factors below are distinct and linear.</p>';
        o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the x knob: arrows step 0.25 (Shift: 1) and skip the walls; Home and End go to the ends.</p>';
      } else {
        var gi = ig(), T1 = ITXT[gi.id], Ai = impAt(snapS(st.sd)), inf = gi.kind === 'inf';
        var lim = inf ? '\\lim_{b \\to \\infty} \\int_{' + gi.a + '}^{b} ' + gi.tex + '\\,dx' : '\\lim_{b \\to 0^+} \\int_{b}^{' + gi.a + '} ' + gi.tex + '\\,dx';
        o += '<h3 class="ls-title-l">' + html(inf ? '$\\int_{' + gi.a + '}^{\\infty} ' + gi.tex + '\\,dx$' : '$\\int_{0}^{' + gi.a + '} ' + gi.tex + '\\,dx$') + '</h3>';
        o += '<p>' + html('Replace the trouble by $b$ and take a limit: $' + lim + '$. An antiderivative is $' + gi.Ftex + '$, so the definite integral is $' + T1.FbT + '$.') + '</p>';
        o += '<p>' + html((gi.limit < Infinity ? 'As $' + (inf ? 'b \\to \\infty' : 'b \\to 0^+') + '$ the $b$ term goes to $0$: the limit is $' + ILIM[gi.id] + '$, so the integral converges to $' + ILIM[gi.id] + '$.' : 'As $' + (inf ? 'b \\to \\infty' : 'b \\to 0^+') + '$ it grows without bound: no finite limit, so the integral diverges.') + ' Keep the limit notation to the end; never put $\\infty$ in for $b$.') + '</p>';
        o += '<h3 class="ls-h">Now (b = ' + bTxt(Ai.b) + ')</h3><table class="im2-nums"><tbody>' + row(inf ? 'Area from ' + gi.a + ' to b' : 'Area from b to ' + gi.a, nv(Ai.area, 4)) + '</tbody></table>';
        o += '<h3 class="ls-h">How to read it</h3><p>' + html('The paint is the area from ' + (inf ? '$x = ' + gi.a + '$ out to $b$' : '$b$ up to $x = ' + gi.a + '$') + '. The graph under it is that area against $b$, with each mark ten times ' + (inf ? 'farther out' : 'closer to $0$') + '. The integrand going to $0$ is not enough: $\\frac{1}{x}$ does, and its area keeps climbing. $\\int_1^{\\infty} \\frac{1}{x^p}\\,dx$ converges exactly when $p > 1$; $\\int_0^1 \\frac{1}{x^p}\\,dx$ exactly when $p < 1$.') + '</p>';
        o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the b knob: arrows step 0.05 of a power of ten (Shift: a quarter); Page Up and Page Down multiply or divide the distance by 10; Home and End go to the ends.</p>';
      }
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); purpose(); controls(); paintSplit(); load(false); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); tw = null; st.pid = 'xex'; if(st.tab !== 'parts'){ tabs.value('parts'); setTab('parts'); } fillPick(); load(true); }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } if(splitAnim){ cancelAnimationFrame(splitAnim.raf); splitAnim = null; st.split = st.splitTo; } st.bd = st.b; st.xd = st.x; st.sd = st.s; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, partsAt: partsAt, pfAt: pfAt, impAt: impAt, snapB: snapB, snapX: snapX, snapS: snapS, bOf: bOf, cause: cause, Hb: Hb, Hx: Hx, Hs: Hs, player: player, splitB: splitB, takeaway: takeaway,
        setTab: function(v){ tabs.value(v); setTab(v); }, setPick: function(id){ pick.value = id; pick.dispatchEvent(new Event('change')); },
        atB: function(b){ tw = null; st.b = st.bd = b; Hb.value(b); draw(); }, atX: function(x){ tw = null; st.x = st.xd = x; Hx.value(x); draw(); }, atS: function(s){ tw = null; st.s = st.sd = s; Hs.value(s); draw(); },
        splitNow: function(v){ doSplit(v, true); } }
    };
  }

  /* The tabular table as SVG: D and I columns, the diagonal arrows with
     their signs (shown: how many diagonals to draw). */
  function tabSvg(D, I, signs, shown, o){
    o = o || {};
    var rows = D.length, rh = 46, w = 340, h = 40 + rows * rh, cx1 = 92, cx2 = 248, out = [];
    out.push('<text class="im-th" x="' + cx1 + '" y="22" text-anchor="middle">D (differentiate)</text><text class="im-th" x="' + cx2 + '" y="22" text-anchor="middle">I (integrate)</text>');
    for(var i = 0; i < rows; i++){
      var y = 40 + i * rh + rh / 2;
      out.push('<foreignObject x="' + (cx1 - 70) + '" y="' + (y - 17) + '" width="140" height="34"><div xmlns="http://www.w3.org/1999/xhtml" class="im-cellm">' + tex(D[i]) + '</div></foreignObject>');
      out.push('<foreignObject x="' + (cx2 - 80) + '" y="' + (y - 17) + '" width="160" height="34"><div xmlns="http://www.w3.org/1999/xhtml" class="im-cellm' + (I[i] === '?' ? ' is-q' : '') + '">' + (I[i] === '?' ? '?' : tex(I[i])) + '</div></foreignObject>');
      if(i < rows - 1 && i < shown){
        var y2 = y + rh, sg = signs[i] || '';
        out.push('<line class="im-diag" x1="' + (cx1 + 40) + '" y1="' + (y + 6) + '" x2="' + (cx2 - 52) + '" y2="' + (y2 - 6) + '" marker-end="url(#imArr)"/>');
        out.push('<circle class="im-sgn-c" cx="' + ((cx1 + cx2) / 2 - 6) + '" cy="' + ((y + y2) / 2 - 4) + '" r="12"/><text class="im-sgn" x="' + ((cx1 + cx2) / 2 - 6) + '" y="' + ((y + y2) / 2 + 1) + '" text-anchor="middle">' + esc(sg) + '</text>');
      }
    }
    return '<svg class="calc-plot im-tab" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(o.label || 'Tabular method: the D column ' + D.join(', ') + '; the I column beside it; diagonal products with alternating signs') + '"><defs><marker id="imArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="im-arrh"/></marker></defs>' + out.join('') + '</svg>';
  }

  /* ===================================================== test yourself */
  var QM = T.tries();
  function quiz(host, data){
    T.drill(host, data, { slug: 'integration-methods', noun: 'drill', typeLabel: 'Kind of problem',
      types: [{ value: 'parts', label: 'Integration by parts' }, { value: 'tabular', label: 'Tabular method' }, { value: 'partial', label: 'Partial fractions' }, { value: 'improper', label: 'Improper integrals' }, { value: 'choose', label: 'Which method?' }],
      generate: function(r, ctx, type){ return IM.generate(r, ctx, type); },
      title: function(p){ return { parts: 'Integration by parts', tabular: 'The tabular method', partial: 'Partial fractions', improper: 'An improper integral', choose: 'Which method?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ QM.clear(); QM.last = {}; QM.F = null; QM.svgEl = null; api.fig = figure(el, p); },
      onStep: function(s, right, api){ if(api.fig && api.fig.after) api.fig.after(s); },
      method: function(s){ return METHOD[s.key] || ''; },
      onTry: function(s, t, api){ return onTry(s, t, api.problem); }
    });
  }
  var METHOD = {
    pu: 'Pick u so that du is simpler (logs, then powers of x), and dv something you can integrate.',
    pv: 'Integrate dv; check by differentiating your v (a chain-rule factor 1/a appears with e^(ax), sin(ax), cos(ax)).',
    pr: 'uv minus the integral of v du: write uv, then integrate v du, and keep the minus sign. Add + C.',
    pd: 'Evaluate the antiderivative at the upper bound minus the lower bound.',
    ti: 'Integrate three times; each time divide by the coefficient of x again, and track the sign of sin and cos.',
    ts: 'The diagonals alternate in sign, starting with +.',
    tr: 'Multiply along each diagonal (D entry times the I entry one row down) and use the signs +, −, +. Add + C.',
    fa: 'Cover up the factor under A and put its zero into what is left.', fb: 'Cover up the factor under B and put its zero into what is left.',
    fr: 'Each piece A/(x − a) integrates to A ln|x − a|. Add + C.',
    is: 'Replace the trouble spot (∞, or the point where the integrand blows up) by b and take a limit.',
    ia: 'Find an antiderivative F, then F(upper) − F(lower) with b as one of the bounds.',
    ic: 'Take the limit of your expression in b: a finite number means it converges.',
    iv: 'Let the b term go to its limit and simplify.',
    cm: 'Look for an inner function whose derivative is there (substitution), a product of unlike functions (parts), a factored rational function (partial fractions), or something algebra simplifies.',
    cr: 'Do the method you chose, then check by differentiating. Add + C.'
  };
  function onTry(s, t, p){
    var g = p.fig, who = t.ok || t.shown ? 'right' : 'yours', k = s.key, N = T.numText;
    if(s.kind !== 'num') return false;
    var val = who === 'right' ? s.cell.answer : t.value, mk = [];
    if(!isFinite(val)) return false;
    if(g.kind === 'improper' && k === 'iv') mk.push({ hline: val, who: who, label: (who === 'yours' ? 'yours: ' : 'limit ') + N(val) });
    else return false;
    if(who === 'yours') QM.last[k] = mk; else if(QM.last[k]) mk = QM.last[k].concat(mk);
    QM.set(k, mk);
    if(QM.svgEl && QM.F){ var gg = QM.svgEl.querySelector('.im-tries'); if(gg) gg.innerHTML = QM.svg(QM.F); }
    return true;
  }
  function sized(box, draw, ratio){
    var last = '';
    function dims(){
      var st = box.closest && box.closest('.ls-drill-stage'), w = Math.round(box.clientWidth) || 480, h = st ? Math.round(box.clientHeight) : 0;
      if(!st || h < 150) h = st ? 150 : Math.round(Math.min(w * (ratio || 0.65), 420));
      return [Math.max(220, w), h];
    }
    function go(force){ var d = dims(), k = d.join('x'); if(k === last && !force) return; last = k; draw(d[0], d[1]); }
    draw(480, Math.round(480 * (ratio || 0.65)));
    setTimeout(function(){ go(true); }, 0);
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(box); }
  }
  function figure(el, p){
    var g = p.fig;
    if(g.kind === 'tabular') return tabFig(el, p);
    if(g.kind === 'partial') return pfFig(el, p);
    if(g.kind === 'improper') return impFig(el, p);
    if(g.kind === 'choose') return chooseFig(el, p);
    return partsFig(el, p);
  }
  function fnx(s){ return M.fn(s, ['x']); }
  function viewOf(fns, a, b){
    var lo = Infinity, hi = -Infinity;
    fns.forEach(function(f){ for(var i = 0; i <= 120; i++){ var y = f(a + (b - a) * i / 120); if(isFinite(y) && Math.abs(y) < 50){ lo = Math.min(lo, y); hi = Math.max(hi, y); } } });
    if(!isFinite(lo)){ lo = -1; hi = 1; }
    lo = Math.min(lo, 0); hi = Math.max(hi, 0); var pad = (hi - lo) * 0.12 || 1;
    return { x: [a, b], y: [lo - pad, hi + pad] };
  }
  /* parts: the u/dv card filling in over the integrand's graph. */
  function partsFig(el, p){
    var g = p.fig, done = {}, f = fnx(g.integrand), last = [480, 300];
    var a = g.A != null ? Math.min(g.A, 0) - 0.2 : (/ln/.test(g.integrand) ? 0.2 : -2), b = g.B != null ? g.B + 0.3 : (/ln/.test(g.integrand) ? 3 : 2);
    if(/ln/.test(g.integrand)) a = Math.max(a, 0.05);
    function draw(w, h){
      last = [w, h];
      var cardH = 74, ph = Math.max(140, h - cardH - 10), view = viewOf([f], a, b);
      var spec = { label: 'Graph of the integrand' + (g.A != null ? ' with the area between the bounds shaded' : ''), width: w, height: ph, x: view.x, y: view.y, xLabel: 'x', yLabel: 'y' };
      var F = P.frame(spec), C = clip(F), sh = g.A != null ? '<path class="im-area' + (done.pd ? ' is-done' : '') + '" d="' + areaPath(f, g.A, g.B, F, view) + '"/>' : '';
      var lab = done.pd ? '<text class="im-lab im-lab-a" x="' + r2(F.sx((g.A + g.B) / 2)) + '" y="' + r2(F.pad.t + 14) + '" text-anchor="middle">area ' + n3(g.value) + '</text>' : '';
      var cell = function(k, v){ return '<div class="im-cell' + (v ? '' : ' is-q') + '"><span class="im-k">' + k + '</span>' + (v ? tex(v) : '?') + '</div>'; };
      var vTex = done.pv ? exprTex(p.steps[1].cell.expr.answer) : '';
      el.innerHTML = '<div class="im-qparts"><div class="im-uv-card">' + cell('u', done.pu ? g.u : '') + cell('dv', done.pu ? g.dv : '') + cell('du', done.pu ? duOf(g) : '') + cell('v', vTex) + '</div>' +
        '<figure class="cd-fig">' + P.svg(spec).replace('</svg>', C.def + '<g clip-path="url(#' + C.id + ')">' + sh + '<path class="im-f" d="' + pathOf(sample(f, view.x[0], view.x[1], view), F) + '"/></g>' + lab + '</svg>') + '</figure></div>';
    }
    sized(el, draw, 0.75);
    return { after: function(s){ done[s.key] = true; draw(last[0], last[1]); } };
  }
  function duOf(g){ return /ln/.test(g.integrand) ? '\\frac{1}{x}\\,dx' : 'dx'; }
  function exprTex(s){ var E = window.ApCalcExpr; try{ return E.toTex(E.parse(s, { vars: ['x'] })); }catch(e){ return s; } }
  function tabFig(el, p){
    var g = p.fig, done = {};
    function draw(){
      var I = [g.I[0], g.I[1], g.I[2], done.ti ? g.I[3] : '?'];
      var D0 = g.D[0] === 'x^2' ? 'x^2' : '\\left(' + g.D[0] + '\\right)', D1 = g.D[1] === '2x' ? '2x' : '\\left(' + g.D[1] + '\\right)';
      el.innerHTML = '<figure class="cd-fig im-qtab">' + tabSvg(g.D, I, done.ts ? ['+', '−', '+'] : ['?', '?', '?'], 3, { label: 'Tabular table: D column ' + g.D.join(', ') + '; I column ' + (done.ti ? 'complete' : 'with its last entry to find') }) +
        (done.tr ? '<p class="im-eq">' + tex('\\int ' + D0 + g.I[0] + '\\,dx = ' + D0 + '\\left(' + g.I[1] + '\\right) - ' + D1 + '\\left(' + g.I[2] + '\\right) + 2\\left(' + g.I[3] + '\\right) + C') + '</p>' : '') + '</figure>';
    }
    draw();
    return { after: function(s){ done[s.key] = true; draw(); } };
  }
  function pfFig(el, p){
    var g = p.fig, done = {}, last = [480, 320];
    var f = function(x){ return (g.c * x + g.d) / ((x - g.p) * (x - g.q)); };
    function draw(w, h){
      last = [w, h];
      var lo = g.p - 2.5, hi = g.q + 2.5, view = { x: [lo, hi], y: [-8, 8] };
      var spec = { label: 'Graph of the rational function with its two vertical asymptotes' + (done.fb ? ' and its partial fractions' : ''), width: w, height: h, x: view.x, y: view.y, xLabel: 'x', yLabel: 'y' };
      var F = P.frame(spec), C = clip(F);
      var sm = function(fn){ return pathOf(sample(fn, lo, hi, view, 600).map(function(q){ return Math.abs(q[0] - g.p) < 0.02 || Math.abs(q[0] - g.q) < 0.02 ? [q[0], NaN] : q; }), F); };
      var parts = '<line class="im-asym" x1="' + r2(F.sx(g.p)) + '" x2="' + r2(F.sx(g.p)) + '" y1="' + F.pad.t + '" y2="' + (F.h - F.pad.b) + '"/><line class="im-asym" x1="' + r2(F.sx(g.q)) + '" x2="' + r2(F.sx(g.q)) + '" y1="' + F.pad.t + '" y2="' + (F.h - F.pad.b) + '"/>';
      if(done.fa) parts += '<path class="im-p1c" d="' + sm(function(x){ return g.A / (x - g.p); }) + '"/>';
      if(done.fb) parts += '<path class="im-p2c" d="' + sm(function(x){ return g.B / (x - g.q); }) + '"/>';
      parts += '<path class="im-f" d="' + sm(f) + '"/>';
      var labs = '<text class="im-lab" x="' + r2(F.sx(g.p) + 5) + '" y="' + (F.pad.t + 14) + '">x = ' + g.p + '</text><text class="im-lab" x="' + r2(F.sx(g.q) + 5) + '" y="' + (F.pad.t + 30) + '">x = ' + g.q + '</text>';
      el.innerHTML = '<figure class="cd-fig">' + P.svg(spec).replace('</svg>', C.def + '<g clip-path="url(#' + C.id + ')">' + parts + '</g>' + labs + '</svg>') +
        (done.fa || done.fb ? '<p class="im-legend"><span class="im-key im-key-f"></span>whole' + (done.fa ? ' <span class="im-key im-key-1"></span>' + tex('\\frac{' + g.A + '}{' + lin(g.p) + '}') : '') + (done.fb ? ' <span class="im-key im-key-2"></span>' + tex('\\frac{' + g.B + '}{' + lin(g.q) + '}') : '') + '</p>' : '') + '</figure>';
    }
    function lin(q){ return q === 0 ? 'x' : q > 0 ? 'x - ' + q : 'x + ' + (-q); }
    sized(el, draw, 0.7);
    return { after: function(s){ done[s.key] = true; draw(last[0], last[1]); } };
  }
  function impFig(el, p){
    var g = p.fig, done = {}, last = [480, 320], f = fnx(g.f), Fb = M.fn(p.steps[1].cell.expr.answer, ['b']);
    function draw(w, h){
      last = [w, h];
      var two = done.ia, w1 = two && w > 560 ? Math.round(w * 0.55) - 6 : w, h1 = two && w <= 560 ? Math.round(h * 0.55) : h;
      var xmax = g.inf ? g.a + 8 : g.a * 1.3, ytop = g.inf ? Math.max(f(g.a), f(g.a + 0.5)) * 1.3 : f(g.a * 0.12);
      var view = { x: [0, xmax], y: [0, ytop] };
      var spec = { label: 'Graph of the integrand with the region ' + (g.inf ? 'from ' + g.a + ' to infinity' : 'from 0 to ' + g.a) + ' shaded', width: w1, height: h1, x: view.x, y: view.y, xLabel: 'x', yLabel: 'y' };
      var F = P.frame(spec), C = clip(F);
      var reg = g.inf ? areaPath(f, g.a, xmax, F, view) : areaPath(f, 0.004 * g.a, g.a, F, view);
      var out = '<div class="im-qimp' + (two && w > 560 ? ' is-wide' : '') + '"><figure class="cd-fig">' + P.svg(spec).replace('</svg>', C.def + '<g clip-path="url(#' + C.id + ')"><path class="im-area is-fade" d="' + reg + '"/><path class="im-f" d="' + pathOf(sample(f, 0.003, xmax, view, 400), F) + '"/></g>' +
        '<text class="im-lab" x="' + r2(g.inf ? F.w - F.pad.r - 4 : F.sx(0) + 6) + '" y="' + (F.pad.t + 14) + '" text-anchor="' + (g.inf ? 'end' : 'start') + '">' + (g.inf ? 'to ∞ →' : '↑ unbounded at 0') + '</text></svg>') + '</figure>';
      if(two){
        var pts = [], top = 0;
        for(var i = 0; i <= 200; i++){ var t = i / 200, bb = g.inf ? g.a + 0.5 + (Math.pow(10, 4 * t) - 1) : g.a * Math.pow(10, -4 * t) / 2, v = Fb(bb); pts.push([t, v]); if(isFinite(v)) top = Math.max(top, v); }
        var ymax = Math.max(top, g.value || 0) * 1.15 || 1;
        var spec2 = { label: 'The partial integral as a function of b, as b moves ' + (g.inf ? 'toward infinity' : 'toward 0'), width: two && w > 560 ? w - w1 - 12 : w, height: two && w <= 560 ? h - h1 - 8 : h, x: [0, 1], y: [0, ymax], xLabel: g.inf ? 'b → ∞' : 'b → 0⁺', yLabel: 'area' };
        var F2 = P.frame(spec2);
        var limL = done.ic && g.conv ? '<line class="im-lim" x1="' + F2.pad.l + '" x2="' + (F2.w - F2.pad.r) + '" y1="' + r2(F2.sy(g.value)) + '" y2="' + r2(F2.sy(g.value)) + '"/>' : '';
        out += '<figure class="cd-fig">' + P.svg(spec2).replace('</svg>', limL + '<path class="im-ib" d="' + pathOf(pts, F2) + '"/>' + (done.ic ? '<text class="im-limlab" x="' + (F2.w - F2.pad.r - 4) + '" y="' + (F2.pad.t + 14) + '" text-anchor="end">' + (g.conv ? 'converges' : 'diverges') + '</text>' : '') + '<g class="im-tries">' + QM.svg(F2) + '</g></svg>') + '</figure>';
        QM.F = F2;
      }
      el.innerHTML = out + '</div>';
      var svgs = el.querySelectorAll('svg'); QM.svgEl = svgs[svgs.length - 1];
      Array.prototype.forEach.call(el.querySelectorAll('.cd-fig:nth-child(2) svg text'), function(tx){ if(/^(0|0?\.\d+|1)$/.test(tx.textContent) && tx.getAttribute('text-anchor') === 'middle') tx.textContent = ''; });
    }
    sized(el, draw, 0.62);
    return { after: function(s){ done[s.key] = true; draw(last[0], last[1]); } };
  }
  /* which method: the integral, large, with its structure named once chosen. */
  function chooseFig(el, p){
    var g = p.fig, done = {};
    var NOTE = { sub: g.inner ? 'inner function ' + tex('u = ' + exprTex(g.inner)) + ', and its derivative is the other factor' : 'an inner function and its derivative',
      parts: 'a product of unlike functions: no inner derivative to cancel', pf: 'a rational function with distinct linear factors below', alg: 'simplifies to a sum of powers of ' + tex('x') };
    function draw(){
      el.innerHTML = '<figure class="cd-fig im-qchoose"><div class="im-bigint">' + tex('\\int ' + exprTex(g.f) + '\\,dx', { display: true }) + '</div>' +
        (done.cm ? '<p class="im-note"><b>' + esc(IM.METHODS[['sub', 'parts', 'pf', 'alg'].indexOf(g.m)]) + ':</b> ' + NOTE[g.m] + '.</p>' : '<p class="im-note is-q">Look at its structure: what is inside what, and what multiplies what?</p>') +
        (done.cr ? '<p class="im-eq">' + tex('= ' + exprTex(g.F) + ' + C') + '</p>' : '') + '</figure>';
    }
    draw();
    return { after: function(s){ done[s.key] = true; draw(); } };
  }
})();
