/* Enzyme Kinetics Lab (biochemistry/tools/enzyme-kinetics-lab.html): docs/tools-v2-enzyme-kinetics-lab-brief.md. OWNED BY
   THIS TOOL ONLY. One idea: Km and Vmax are read from how the rate climbs with substrate, and each kind of inhibitor
   moves them its own way. A cuvette of twenty enzymes stands beside the graph they give; the point on the curve sets the
   substrate, a knob under the cuvette sets the inhibitor.

   The scenery is one SVG, the enzymes a canvas over it, the graph and labels an SVG on top. Everything is drawn from
   one set of values (sh), so picture, labels and cause line agree at every frame. Model: BchMath.enzymeKineticsLab.
   Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.enzymeKineticsLab, FX = window.LevlFx;
  if(!T || !X) return;
  var SLUG = 'enzyme-kinetics-lab', N = 20, ENZ = X.ENZ;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.BchQuestions.parseNumber(raw); return v == null || !isFinite(v) ? null : v; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  // Vmax, Km, v0 with real subscripts, in HTML and in SVG
  function subs(t){ return t.replace(/Vmax/g, 'V<sub>max</sub>').replace(/Km/g, 'K<sub>m</sub>').replace(/v0/g, 'v<sub>0</sub>'); }
  function tsub(t){ return t.replace(/(V)max|(K)m|(v)0/g, function(m){ return m.charAt(0) + '<tspan class="ek-sub" dy="4">' + m.slice(1) + '</tspan><tspan dy="-4">\u200b</tspan>'; }); }
  function plain(t){ return t.replace(/Vmax/g, 'V max').replace(/Km/g, 'K m').replace(/v0/g, 'v zero').replace(/α′/g, 'alpha prime').replace(/α/g, 'alpha').replace(/\[S\]/g, 'substrate').replace(/\bESI\b/g, 'E S I').replace(/\bES\b/g, 'E S').replace(/ mM/g, ' millimolar').replace(/ μM/g, ' micromolar'); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    /* each tab keeps its own settings */
    function fresh(id){ var t = X.TABS[id]; return { id: id, S: ENZ.S0, I: t.I0, pref: 'e' }; }
    var TB = {}, S = { q: null, mode: 'explore', view: 'curve' };
    Object.keys(X.TABS).forEach(function(k){ TB[k] = fresh(k); });
    var st = TB.none;

    /* ---- the stage */
    var stage = el('div', 'ek-stage');
    var tabs = K.tabs({ label: 'Inhibitor', big: true, value: 'none', items: [{ value: 'none', label: 'No inhibitor', short: 'None' }, { value: 'comp', label: 'Competitive', short: 'Comp.' }, { value: 'unc', label: 'Uncompetitive', short: 'Uncomp.' }, { value: 'mix', label: 'Mixed', short: 'Mixed' }], onChange: function(v){ setTab(v); } });
    tabs.el.classList.add('ek-tabs');
    var PURP = { none: 'How does the rate climb with substrate?', comp: 'It takes the active site. What moves?', unc: 'It holds only ES. What moves?', mix: 'It binds E and ES. What moves?' };
    var head = K.head({ purpose: PURP.none, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var NS = 'xmlns="http://www.w3.org/2000/svg"';
    var scene = el('div', 'ek-scene', '<svg class="ek-svg ek-back" role="img" data-ls-text="keep" ' + NS + '></svg><canvas class="ek-cv" aria-hidden="true"></canvas><svg class="ek-svg ek-front" aria-hidden="true" data-ls-text="keep" ' + NS + '><g class="ek-pp"></g><g class="ek-gr"></g><g class="ek-tl"></g></svg>');
    var back = scene.querySelector('.ek-back'), front = scene.querySelector('.ek-front'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d');
    var gP = front.querySelector('.ek-pp'), gG = front.querySelector('.ek-gr'), gT = front.querySelector('.ek-tl');
    var layer = K.layer(scene), cause = K.cause({ label: 'What happens and why' }), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    var ctl = el('div', 'ek-ctl');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });

    function seg(cls, label, items, on, showLabel){
      var b = el('div', 'ek-seg ' + cls), h = el('span', 'ek-seg-b'), cur = null;
      if(showLabel) b.appendChild(el('span', 'ek-seg-l', label));
      h.setAttribute('role', 'group'); h.setAttribute('aria-label', label); b.appendChild(h);
      items.forEach(function(i){ var o = el('button', 'ek-opt', subs(i.t)); o.type = 'button'; o.setAttribute('data-v', i.v); if(i.a) o.setAttribute('aria-label', i.a); h.appendChild(o); });
      function paint(){ h.querySelectorAll('.ek-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      h.addEventListener('click', function(e){ var o = e.target.closest('.ek-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = v; paint(); } };
    }
    var sPref = seg('ek-pref', 'It prefers', [{ v: 'e', t: 'E', a: 'E, free enzyme' }, { v: 'both', t: 'neither', a: 'neither: noncompetitive' }, { v: 'es', t: 'ES', a: 'E S' }], function(v){ st.pref = v; tour.did('pref'); go2(); said(); }, true);
    var sView = seg('ek-view', 'Graph', [{ v: 'curve', t: 'Curve' }, { v: 'line', t: 'Lineweaver-Burk' }], function(v){ setView(v); });
    sPref.value('e'); sView.value('curve');
    var again = el('button', 'ek-again', K.icon('again')); again.type = 'button'; again.title = 'Start this tab again'; again.setAttribute('aria-label', 'Start this tab again');
    again.addEventListener('click', function(){ TB[st.id] = st = fresh(st.id); sPref.value('e'); knob.value(st.I); if(S.view !== 'curve') setView('curve'); go2(); say('This tab is back to where it started.'); });
    layer.el.appendChild(sView.el); layer.el.appendChild(again);

    /* ================================================================ values: what is drawn now (sh) and where it goes */
    function lab(){ // the enzyme and inhibitor on the stage: the real one, or the data of a problem
      var q = S.q; if(!q) { var t = X.TABS[st.id]; return { V: ENZ.V, Km: ENZ.Km, X: ENZ.Smax, Y: 240, dy: 55, dx: 1, cu: 'mM', ru: 'μmol/min per mg', kind: t.kind, name: t.inh, Smax: ENZ.Smax, If: t.Imax ? st.I / t.Imax : 0 }; }
      var d = q.p.d; return { V: d.V, Km: d.Km, X: d.X, Y: d.Y, dy: d.Y / 5, dx: d.X / 5, cu: 'μM', ru: 'μM/min', kind: d.kind, name: 'inhibitor', Smax: d.X, If: 0.6 };
    }
    function aim(){ var q = S.q; if(q){ var r = redOn(); return { S: q.S, a: r ? q.p.d.a : 1, ap: r ? q.p.d.ap : 1 }; } var t = X.tab(st.id, st.S, st.I, st.pref); return { S: st.S, a: t.a, ap: t.ap }; }
    var sh = aim(), tw = null, L = lab(), F = X.form(L.V, L.Km, sh.S, 1, 1);
    // does the picture show the inhibitor? In a problem only once it may be known
    function redOn(){ var q = S.q; if(!q) return st.id !== 'none' && st.I > 0; var t = q.p.type; return t === 'read' ? false : t === 'rate' || t === 'more' ? q.done : true; }
    function put(){ L = lab(); F = X.form(L.V, L.Km, sh.S, sh.a, sh.ap); }
    /* go2(now): move to the settings; now (a drag) at once, else over 0.35 s */
    function go2(now){
      var t = aim();
      if(now || K.reduced()){ tw = null; sh = t; frame0(); return; }
      tw = { a: { S: sh.S, a: sh.a, ap: sh.ap }, b: t, t: 0 }; run();
    }
    function frame0(){ put(); forms(); graph(); tally(); paintCause(); hand.place(); aria(); if(K.reduced()) still(); else run(); }

    /* ================================================================ layout */
    var G = null, dpr = 1, font = 'sans-serif', id = T.nid('ek');
    function narrow(){ return window.innerWidth < 1000; }
    function hasTube(){ return !S.q || S.q.tube; }
    function geo(W, H){
      var wide = W >= 760, q = S.q, g = { W: W, H: H, wide: wide }, knobOn = !q && st.id !== 'none', tube = hasTube();
      if(wide){
        var cw = tube ? Math.round(W * (q ? 0.4 : 0.43)) : 0;
        g.t = tube ? { x0: 26, x1: cw, y0: !q && st.id === 'mix' ? 70 : 24, y1: H - (knobOn ? 130 : q ? 66 : 84) } : null;
        g.tally = H - (knobOn ? 102 : q ? 34 : 50); g.track = H - 30; g.tr = [156, cw - 72];
        g.p = { x0: tube ? cw + 26 : 18, x1: W - 18, y0: 18, y1: H - 18 };
      } else {
        var ch = tube ? clamp(W * 0.68, 236, 310) : 0, y = 8, ph = sheetH(q);
        if(q){ g.p = { x0: 6, x1: W - 6, y0: y, y1: y + ph }; y += ph + 10; }
        if(tube){ g.t = { x0: 10, x1: W - 10, y0: y, y1: y + ch }; y += ch; g.tally = y + 21; y += 34; }
        if(knobOn){ g.track = y + 50; g.tr = [70, W - 70]; y += 76; }
        if(!q) g.p = { x0: 6, x1: W - 6, y0: y, y1: y + ph };
      }
      var P = g.p; g.gx0 = P.x0 + (wide ? 66 : 48); g.gx1 = P.x1 - (wide ? 30 : 18); g.gy0 = P.y0 + (wide ? 92 : 84); g.gy1 = P.y1 - (wide ? 66 : 60);
      if(g.t){
        var t = g.t; g.lq = t.y0 + 40; var iw = t.x1 - t.x0 - 24, ih = t.y1 - g.lq - 26, best = null;
        for(var c = 4; c <= 7; c++){ var r = Math.ceil(N / c); if(c * r !== N && c !== 7) continue; var u = Math.min(iw / c / 112, ih / r / 104); if(!best || u > best.u) best = { c: c, r: r, u: u }; }
        g.cell = { c: best.c, r: best.r, w: iw / best.c, h: ih / best.r, u: Math.min(best.u, 1.12) };
      }
      return g;
    }
    function sheetH(q){ return !q ? 316 : narrow() ? 320 : 496; } // the graph paper, when the picture is stacked
    function height(){
      var W = scene.clientWidth, q = S.q, wide = W >= 760, h;
      if(!narrow() && wide){ scene.style.height = scene.style.flex = ''; return; }
      if(wide) h = q ? 440 : 520; else { h = 8 + sheetH(q) + 8; if(hasTube()) h += clamp(W * 0.68, 236, 310) + 34 + (q ? 10 : 0); if(!q && st.id !== 'none') h += 76; }
      scene.style.height = Math.round(h) + 'px'; scene.style.flex = 'none'; // never squeezed: the stage scrolls instead
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      height();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); dpr = Math.min(2, (window.devicePixelRatio || 1) * z); font = getComputedStyle(scene).fontFamily || 'sans-serif'; SPR = {}; TW = {};
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      [back, front].forEach(function(v){ v.setAttribute('viewBox', '0 0 ' + W + ' ' + H); v.setAttribute('width', W); v.setAttribute('height', H); });
      var P = G.p, two = twoOrOne();
      sView.el.style.right = W - P.x1 + 12 + 'px'; sView.el.style.top = P.y0 + 12 + 'px'; sView.el.hidden = !two;
      again.style.left = P.x0 + 12 + 'px'; again.style.top = P.y0 + 12 + 'px'; again.hidden = !!S.q;
      var on = G.wide && !S.q; ctl.classList.toggle('is-on', on); if(on) layer.el.appendChild(ctl); else if(ctl.nextSibling !== scene) stage.insertBefore(ctl, scene);
      if(sPref.el.parentNode !== ctl) ctl.appendChild(sPref.el);
      ctl.hidden = !!S.q || st.id !== 'mix';
      knob.hide(!!S.q || st.id === 'none'); if(G.track) knob.place([G.tr[0], G.track, G.tr[1], G.track]);
      hand.hide(!handOn());
      put(); drawBg(); drawPaper(); cells(); forms(true); graph(); tally(); hand.place(); paint(); if(cue.active()) cue.place();
    }
    function twoCurves(){ var t = S.q.p.type; return t !== 'read' && (t !== 'rate' && t !== 'more' || S.q.done) && t !== 'app'; }
    function handOn(){ var q = S.q; return !q || ((q.p.type === 'read' || q.p.type === 'app') && !q.done); }

    /* ---- the scenery: a lab bench, the cuvette, the sheet of graph paper */
    function drawBg(){
      var W = G.W, H = G.H, d = dark(), o = '', t = G.t, by = G.wide ? Math.round(H * 0.7) : t && !S.q ? Math.round(t.y1 - 46) : H * 0.5;
      function lg(n, a, b, x){ return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="' + (x ? 1 : 0) + '" y2="' + (x ? 0 : 1) + '">' + [a, b].map(function(c, i){ return '<stop offset="' + i + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; }
      o += '<defs>' + lg('bn', d ? '#5B4731' : '#D9B689', d ? '#3D2F20' : '#B98B57') + lg('lq', d ? '#2D5663' : '#DDF1F4', d ? '#1F4350' : '#B3DDE4') + '</defs>';
      o += FX && FX.art.lab ? FX.art.lab(W, by, { win: null, board: null, shelf: null }) : '<rect width="' + W + '" height="' + by + '" fill="' + (d ? '#24333A' : '#EAF0EE') + '"/>';
      o += '<rect y="' + by + '" width="' + W + '" height="' + (H - by) + '" fill="url(#' + id + 'bn)"/>' + (FX && FX.art.grain ? FX.art.grain(W, by, H, 3) : '') + '<rect y="' + by + '" width="' + W + '" height="3" fill="#fff" opacity="' + (d ? 0.1 : 0.4) + '"/>';
      if(t){
        o += '<ellipse cx="' + (t.x0 + t.x1) / 2 + '" cy="' + (t.y1 + 2) + '" rx="' + (t.x1 - t.x0) * 0.52 + '" ry="9" fill="#1A0E00" opacity=".25"/>';
        o += '<rect x="' + t.x0 + '" y="' + t.y0 + '" width="' + (t.x1 - t.x0) + '" height="' + (t.y1 - t.y0) + '" rx="12" fill="' + (d ? '#33464D' : '#F6FBFC') + '" opacity=".93"/>';
        o += '<rect x="' + (t.x0 + 8) + '" y="' + G.lq + '" width="' + (t.x1 - t.x0 - 16) + '" height="' + (t.y1 - 9 - G.lq) + '" rx="7" fill="url(#' + id + 'lq)"/><rect class="ek-yel" x="' + (t.x0 + 8) + '" y="' + G.lq + '" width="' + (t.x1 - t.x0 - 16) + '" height="' + (t.y1 - 9 - G.lq) + '" rx="7" fill="' + (d ? '#C9A400' : '#FFE64A') + '"/>';
        o += '<ellipse cx="' + (t.x0 + t.x1) / 2 + '" cy="' + G.lq + '" rx="' + ((t.x1 - t.x0) / 2 - 9) + '" ry="3.5" fill="#fff" opacity="' + (d ? 0.25 : 0.75) + '"/>';
      }
      back.innerHTML = o; YEL = back.querySelector('.ek-yel');
    }
    var YEL = null;
    function drawPaper(){
      var P = G.p, w = P.x1 - P.x0, h = P.y1 - P.y0, o = '', t = G.t;
      o += '<rect x="' + (P.x0 + 4) + '" y="' + (P.y0 + 6) + '" width="' + w + '" height="' + h + '" rx="10" fill="#1A0E00" opacity=".22"/><rect class="ek-paper" x="' + P.x0 + '" y="' + P.y0 + '" width="' + w + '" height="' + h + '" rx="10"/>';
      if(t){ // glass over the liquid: walls, rim and a long highlight
        o += '<rect class="ek-glass" x="' + t.x0 + '" y="' + t.y0 + '" width="' + (t.x1 - t.x0) + '" height="' + (t.y1 - t.y0) + '" rx="12"/><rect class="ek-glass2" x="' + (t.x0 + 7) + '" y="' + (t.y0 + 5) + '" width="' + (t.x1 - t.x0 - 14) + '" height="' + (t.y1 - t.y0 - 13) + '" rx="7"/><rect x="' + (t.x0 + 2.5) + '" y="' + (t.y0 + 14) + '" width="3.4" height="' + (t.y1 - t.y0 - 40) + '" rx="1.7" fill="#fff" opacity=".85"/>';
        var ks = [['s', 'substrate']]; if(kindDrawn()) ks.push(['i', L.name]); ks.push(['p', 'yellow product']);
        var fs = G.wide ? 14 : 13, tw0 = ks.reduce(function(a, k){ return a + textW(k[1], fs) + 26; }, 0), gap = Math.min(22, (t.x1 - t.x0 - 28 - tw0) / Math.max(1, ks.length - 1)), x = t.x0 + 18; KEY = [];
        ks.forEach(function(k){ KEY.push([k[0], x + 8, t.y0 + 22]); o += '<text class="ek-key" style="font-size:' + fs + 'px" x="' + f1(x + 22) + '" y="' + (t.y0 + 27) + '">' + k[1] + '</text>'; x += textW(k[1], fs) + 26 + gap; });
      }
      gP.innerHTML = o;
    }
    var KEY = [];
    function kindDrawn(){ return S.q ? (redOn() ? L.kind : null) : X.TABS[st.id].kind; }
    var TW = {}; function textW(t, f){ var k = t + f; if(TW[k]) return TW[k]; cx.save(); cx.font = '800 ' + f + 'px ' + font; TW[k] = cx.measureText(t).width + 1; cx.restore(); return TW[k]; }

    /* ================================================================ the graph */
    function tx(x, y, t, cls, a, extra){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + (extra || '') + '>' + tsub(t) + '</text>'; }
    function pxS(v){ return G.gx0 + (G.gx1 - G.gx0) * v / L.X; }
    function pyV(v){ return G.gy1 - (G.gy1 - G.gy0) * v / L.Y; }
    function curveD(V, Km){ var d = '', i, n = 90, x; for(i = 0; i <= n; i++){ x = L.X * Math.pow(i / n, 1.7); d += (i ? 'L' : 'M') + f1(pxS(x)) + ' ' + f1(pyV(V * x / (Km + x))); } return d; }
    function num(v){ return X.n3(v); }
    function graph(){
      if(!G) return;
      gG.innerHTML = (S.view === 'line' && twoOrOne() ? lineView() : curveView()) + (!G.wide && handOn() ? tx(G.gx1, G.gy0 - 18, readout().replace('₀', '0'), 'ek-axn ek-rd', 'end') : '');
    }
    function twoOrOne(){ return !S.q || twoCurves(); }
    function known(){ var q = S.q; return !q || q.done || (q.p.type !== 'read' && q.p.type !== 'app'); } // may the constants be written on the graph?
    function curveView(){
      var o = '', i, x0 = G.gx0, x1 = G.gx1, y0 = G.gy0, y1 = G.gy1, red = redOn(), q = S.q, kn = known(), n = q ? 20 : 12, m = q ? 20 : 8, w = G.wide;
      var grid = ''; for(i = 1; i <= n; i++) grid += 'M' + f1(x0 + (x1 - x0) * i / n) + ' ' + y0 + 'V' + y1; for(i = 1; i <= (q ? 20 : 240 / 27.5); i++) grid += 'M' + x0 + ' ' + f1(q ? y1 - (y1 - y0) * i / 20 : pyV(i * 27.5)) + 'H' + x1;
      o += '<path class="ek-grid" d="' + grid + '"/>';
      for(i = 0; i * L.dx <= L.X + 1e-9; i++) o += tx(pxS(i * L.dx), y1 + (w ? 23 : 18), num(i * L.dx), 'ek-ax', 'middle');
      for(i = 1; i * L.dy <= L.Y + 1e-9; i++) o += tx(x0 - 8, pyV(i * L.dy) + 4.5, num(i * L.dy), 'ek-ax', 'end');
      o += tx(x1, y1 + (w ? 42 : 40), '[S] (' + L.cu + ')', 'ek-axn', 'end') + tx(G.p.x0 + 14, y0 - (w ? 18 : 14), 'v0 (' + L.ru + ')', 'ek-axn');
      o += '<path class="ek-axis" d="M' + x0 + ' ' + (y0 - 6) + 'V' + y1 + 'H' + x1 + '"/>';
      // the two (or one) plateaus and half heights
      var A = { V: L.V, Km: L.Km }, B = F, bl = !(q && q.p.type === 'app' && !q.done), sameV = Math.abs(B.V - A.V) < 0.005 * A.V, sameK = Math.abs(B.Km - A.Km) < 0.005 * A.Km;
      function plate(V, cls, t, up){ var y = pyV(V), r = '<path class="ek-pl ' + cls + '" d="M' + x0 + ' ' + f1(y) + 'H' + x1 + '"/>'; if(t) r += tx(x1 - 2, y + (up ? -10 : 17), t, 'ek-lb ' + cls, 'end'); return r; }
      function half(V, Km, cls){ return '<path class="ek-hf ' + cls + '" d="M' + x0 + ' ' + f1(pyV(V / 2)) + 'H' + f1(pxS(Km)) + 'V' + y1 + '"/><circle class="ek-hd ' + cls + '" cx="' + f1(pxS(Km)) + '" cy="' + f1(pyV(V / 2)) + '" r="4"/>'; }
      if(red && !sameV) o += plate(A.V, 'is-b', kn || q.p.type === 'app' ? 'Vmax ' + num(A.V) : '', true) + plate(B.V, 'is-r', kn ? 'apparent Vmax ' + num(B.V) : '', true);
      else o += plate(A.V, red && !bl ? 'is-r' : 'is-b', kn ? 'Vmax ' + num(A.V) + (red ? ', the same' : '') : '', true);
      if(kn){ o += half(A.V, A.Km, 'is-b'); if(red) o += half(B.V, B.Km, 'is-r'); }
      o += '<path class="ek-c is-b' + (red ? ' is-thin' : '') + '" d="' + curveD(A.V, A.Km) + '"/>'; if(red) o += '<path class="ek-c is-r" d="' + curveD(B.V, B.Km) + '"/>';
      // Km tags in their own row under the axis: the smaller one ends at its line, the larger one starts there
      if(kn){
        var ky = y1 + (w ? 42 : 40);
        if(red && !sameK){ var lo = A.Km < B.Km, a = 'Km ' + num(A.Km), b = (w && x1 - x0 > 400 ? 'apparent Km ' : 'Km ') + num(B.Km), xl = G.p.x0 + 6;
          var p1 = lo ? [a, 'is-b', A.Km] : [b, 'is-r', B.Km], p2 = lo ? [b, 'is-r', B.Km] : [a, 'is-b', A.Km], w1 = textW(p1[0], 14), e1 = Math.max(pxS(p1[2]) + 6, xl + w1);
          o += tx(e1, ky, p1[0], 'ek-lb ' + p1[1], 'end') + tx(Math.max(pxS(p2[2]) - 4, e1 + (w ? 14 : 8)), ky, p2[0], 'ek-lb ' + p2[1], 'start');
        } else o += tx(Math.max(pxS(A.Km) - 14, G.p.x0 + 14), ky, 'Km ' + num(A.Km) + (red ? ', the same' : ''), 'ek-lb is-b', 'start');
      }
      // the point: its height, and how far it is from the curve without inhibitor
      if(handOn() || (q && q.done && q.p.type === 'rate')){
        var X_ = pxS(sh.S), Y_ = pyV(F.v); 
        if(red && bl && handOn() && !q){ var yb = pyV(A.V * sh.S / (A.Km + sh.S)); if(Y_ - yb > 3) o += '<path class="ek-gap" d="M' + f1(X_) + ' ' + f1(Y_) + 'V' + f1(yb) + '"/><circle class="ek-hd is-b" cx="' + f1(X_) + '" cy="' + f1(yb) + '" r="4"/>'; }
        if(!handOn()) o += '<circle class="ek-dot" cx="' + f1(X_) + '" cy="' + f1(Y_) + '" r="7"/>' + tx(X_ + 12, Y_ + 20, 'v0 ' + num(F.v), 'ek-lb is-r');
      }
      return o;
    }
    /* the Lineweaver-Burk plot: the same constants as straight lines; dashed where no experiment can be done */
    function lb(){
      var A = { V: L.V, Km: L.Km }, q = S.q, kmin = q ? Math.min(L.Km, q.p.d.Ka) : { none: 0.5, comp: 0.5, unc: 0.19, mix: 0.27 }[st.id], xr = q ? 2.4 / L.Km : 2.6, xl = -1.12 / kmin;
      var worst = q ? { a: q.p.d.a, ap: q.p.d.ap } : { none: { a: 1, ap: 1 }, comp: { a: 4.19, ap: 1 }, unc: { a: 1, ap: 3.5 }, mix: st.pref === 'e' ? { a: 5, ap: 2 } : st.pref === 'both' ? { a: 3, ap: 3 } : { a: 2, ap: 5 } }[st.id];
      return { xl: xl, xr: xr, yt: 1.06 * (worst.a * A.Km * xr + worst.ap) / A.V };
    }
    function lx(R, u){ return G.gx0 - (G.wide ? 34 : 26) + (G.gx1 - G.gx0 + (G.wide ? 34 : 26)) * (u - R.xl) / (R.xr - R.xl); }
    function ly1(){ return G.gy1 - (G.wide ? 0 : 16); }
    function ly(R, w){ return ly1() - (ly1() - G.gy0 + 14) * w / R.yt; }
    function lineView(){
      var R = lb(), o = '', red = redOn(), A = { V: L.V, Km: L.Km, a: 1, ap: 1 }, x0 = lx(R, R.xl), xa = lx(R, 0), y1 = ly1(), w = G.wide;
      var sw = textW(lineSay().split(': ')[0], 15), top = w && sw < xa - G.p.x0 - 34, rt = top && sw > xa - G.p.x0 - 74; // the sentence at the top left, and which side of the axis its name goes
      o += '<path class="ek-axis" d="M' + f1(x0) + ' ' + y1 + 'H' + G.gx1 + 'M' + f1(xa) + ' ' + f1(G.gy0 - (w ? 14 : 4)) + 'V' + (y1 + 6) + '"/>';
      o += tx(G.gx1, y1 + (w ? 38 : 40), '1/[S] (' + L.cu + '⁻¹)', 'ek-axn', 'end') + tx(xa + (rt ? 10 : -9), G.gy0 + (w ? -2 : 8), '1/v0', 'ek-axn', rt ? 'start' : 'end');
      function ln(f, cls){ var m = f.Km / f.V, c = 1 / f.V, xi = -1 / f.Km; return '<path class="ek-c is-ext ' + cls + '" d="M' + f1(lx(R, xi)) + ' ' + y1 + 'L' + f1(xa) + ' ' + f1(ly(R, c)) + '"/><path class="ek-c ' + cls + '" d="M' + f1(xa) + ' ' + f1(ly(R, c)) + 'L' + G.gx1 + ' ' + f1(ly(R, c + m * R.xr)) + '"/><circle class="ek-hd ' + cls + '" cx="' + f1(xa) + '" cy="' + f1(ly(R, c)) + '" r="4.5"/><circle class="ek-hd ' + cls + '" cx="' + f1(lx(R, xi)) + '" cy="' + y1 + '" r="4.5"/>'; }
      o += ln(A, 'is-b' + (red ? ' is-thin' : '')); if(red) o += ln(F, 'is-r');
      var sameV = !red || Math.abs(F.V - A.V) < 0.005 * A.V, sameK = !red || Math.abs(F.Km - A.Km) < 0.005 * A.Km, yb = ly(R, 1 / A.V), yr = ly(R, 1 / F.V);
      // crossings on the upright axis, labeled at its left; on the flat axis, labeled under it
      var rk = '−' + (sh.ap > 1.005 ? 'α′' : '1') + '/' + (sh.a > 1.005 ? 'α' : '') + 'Km', close = !sameV && yb - yr < 17;
      o += tx(xa + 10, Math.min(y1 - 5, yb + 15), '1/Vmax', 'ek-lb ' + (red && sameV ? 'is-k' : 'is-b')) ;
      if(!sameV) o += tx(xa - 10, yr - (close ? 4 : 2), 'α′/Vmax', 'ek-lb is-r', 'end');
      var ky = y1 + (w ? 22 : 20), lo = F.Km > A.Km, xb = lx(R, -1 / A.Km), xr = lx(R, -1 / F.Km);
      if(sameK) o += tx(xb, ky, '−1/Km', 'ek-lb ' + (red ? 'is-k' : 'is-b'), 'middle');
      else { var ml = G.p.x0 + 6; o += tx(Math.max(xb + (lo ? 6 : -6), lo ? ml + textW('−1/Km', 14) : 0), ky, '−1/Km', 'ek-lb is-b', lo ? 'end' : 'start') + tx(Math.max(xr + (lo ? -6 : 6), lo ? 0 : ml + textW(rk, 14)), ky + (Math.abs(xb - xr) < 14 ? 18 : 0), rk, 'ek-lb is-r', lo ? 'start' : 'end'); }
      var sy = lineSay().split(': '); return o + (w && textW(sy[0], 15) < xa - G.p.x0 - 34 ? tx(G.p.x0 + 20, G.gy0 + 4, sy[0] + (sy[1] ? ':' : ''), 'ek-say') + (sy[1] ? tx(G.p.x0 + 20, G.gy0 + 25, sy[1], 'ek-say is-2') : '') : tx(G.p.x0 + 12, G.p.y1 - (w ? 7 : 10), lineSay(), 'ek-say'));
    }
    function lineSay(){
      if(!redOn()) return S.q ? '' : 'One line: it crosses at 1/Vmax and −1/Km';
      var a = sh.a, ap = sh.ap; return ap < 1.005 ? 'Lines meet on the upright axis: same Vmax' : a < 1.005 ? 'Parallel lines: same slope, Km/Vmax' : Math.abs(a - ap) < 0.01 ? 'Lines meet on the flat axis: same Km' : a > ap ? 'Lines meet left of the upright axis: both move' : 'Lines would meet below the flat axis: both move';
    }
    function setView(v){
      S.view = v; sView.value(v); tour.did('view');
      if(!K.reduced()) gG.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      graph(); hand.place(); said();
    }

    /* ================================================================ controls on the picture */
    // the rate at the point: a tag beside it, or on a phone (where a tag would cover the curves) a line over the graph
    function readout(){ var r = redOn() && !S.q; if(S.view === 'line' && twoOrOne() && sh.S * lb().xr < 0.999) return 'v₀ ' + num(F.v) + (sh.S > 0 ? ' lies farther right' : ': no point here'); return S.q ? 'v₀ ' + num(F.v) + ' at ' + num(sh.S) + ' μM' : r && sh.S > 0 ? 'v₀ ' + num(F.v) + ', ' + Math.round(100 * F.v / (L.V * sh.S / (L.Km + sh.S) || 1)) + '% of blue' : 'v₀ ' + num(F.v) + ' at ' + num(sh.S) + ' mM';  }
    function snap(v){ v = Math.round(v / 0.05) * 0.05; return v; }
    function sSet(v){ if(S.q) S.q.S = v; else st.S = v; }
    function spotAt(){
        if(!G) return [0, 0];
        if(S.view === 'line' && twoOrOne()){ var R = lb(), u = sh.S > 0 ? Math.min(1 / sh.S, R.xr) : R.xr, w = F.ap / L.V + F.a * L.Km / L.V * u; return [lx(R, u), ly(R, w)]; }
        return [pxS(sh.S), pyV(F.v)];
      }
    var hand = K.handle(layer, { key: 'bch-ek-s', label: 'Substrate concentration', chip: false, value: st.S, min: 0, max: ENZ.Smax, step: 0.05,
      at: spotAt,
      pick: function(x){
        var v; if(S.view === 'line' && twoOrOne()){ var R = lb(), u = R.xl + (x - (G.gx0 - (G.wide ? 34 : 26))) / (G.gx1 - G.gx0 + (G.wide ? 34 : 26)) * (R.xr - R.xl); v = u <= 1 / L.X ? L.X : 1 / Math.min(u, R.xr); }
        else v = L.X * (x - G.gx0) / (G.gx1 - G.gx0);
        v = clamp(v, 0, L.X);
        if(S.q) return Math.round(v / (L.X / 200)) * (L.X / 200);
        var km = F.Km; if(S.view === 'curve' && Math.abs(pxS(v) - pxS(km)) < 5) return km; // a small catch at Km
        return Math.max(S.view === 'line' ? 0.05 : 0, snap(v));
      },
      dir: function(){ if(!G || S.view === 'line') return 0; var a = pyV(F.v), b = pyV(L.V / F.ap * (sh.S + 0.02 * L.X) / (F.Km + sh.S + 0.02 * L.X)); return Math.atan2(b - a, pxS(0.02 * L.X) - pxS(0)) * 180 / Math.PI; },
      keys: function(v, k, big){ var d = (S.q ? L.X / 100 : 0.1) * (big ? 5 : 1); return k === 'ArrowRight' || k === 'ArrowUp' ? v + d : k === 'ArrowLeft' || k === 'ArrowDown' ? v - d : k === 'PageUp' ? v + 5 * d : k === 'PageDown' ? v - 5 * d : k === 'Home' ? 0 : k === 'End' ? L.X : null; },
      valuetext: function(){ return plain(num(sh.S) + ' ' + (L ? L.cu : 'mM') + ', rate ' + num(F.v)); },
      tag: function(){ return G && !G.wide ? '' : readout(); },
      tagSide: function(){ if(!G) return 'up'; if(S.view === 'line' && twoOrOne()) return spotAt()[1] < G.gy0 + 44 ? 'down' : 'up'; return pyV(F.v) + 54 < G.gy1 ? 'down' : pxS(sh.S) < G.gx0 + (G.gx1 - G.gx0) * 0.3 ? 'right' : 'up'; },
      bounds: function(){ return G ? [G.gx0 + 4, 0, G.p.x1 - 6, G.H] : [0, 0, 999, 999]; },
      onStart: function(){ cue.hide(true); },
      onInput: function(v){ v = clamp(v, 0, L.X); sSet(v); tw = null; sh.S = v; go2(true); tour.did('s'); },
      onEnd: function(){ if(!S.q){ takeaway(); said(); } } });
    var knob = K.drag(layer, { key: 'bch-ek-i', chip: false, label: 'Inhibitor concentration', min: 0, max: 100, step: 1, value: 0, track: [0, 0, 1, 0],
      valuetext: function(v){ return plain(num(iOf(v)) + ' mM ' + X.TABS[st.id].inh); },
      tag: function(v){ return st.id === 'none' ? '' : iOf(v) ? num(iOf(v)) + ' mM ' + X.TABS[st.id].inh : 'no ' + X.TABS[st.id].inh; }, tagSide: 'up',
      onInput: function(v){ cue.hide(true); st.I = iOf(v); go2(true); tour.did('i'); }, onEnd: function(){ said(); } });
    (function(){ var kv = knob.value; knob.value = function(I){ kv(I == null || !X.TABS[st.id].Imax ? 0 : Math.round(100 * I / X.TABS[st.id].Imax)); }; })();
    function iOf(v){ var t = X.TABS[st.id]; return Math.round(v / 100 * t.Imax * 100) / 100; }

    /* ================================================================ the enzymes, on the canvas */
    var EZ = [], PR = [], SPR = {}, COL = { s: ['#FFE0A0', '#E9B44C', '#A9742033', '#8E5E12'], i: ['#F6B3AA', '#D9584B', '', '#8E1F16'], p: ['#FFFBC2', '#FFE100', '', '#A58C00'] };
    var r0 = M.rng(77);
    for(var ii = 0; ii < N; ii++) EZ.push({ st: 'E', s: 0, i: 0, pk: 0, ph: r0() * 6.28, dx: r0() - 0.5, dy: r0() - 0.5, hit: 0, x: 0, y: 0 });
    var FREE = { s: [], i: [] }; for(ii = 0; ii < 30; ii++) FREE.s.push({ x: r0(), y: r0(), p: r0() * 6.28, a: 0 }); for(ii = 0; ii < 14; ii++) FREE.i.push({ x: r0(), y: r0(), p: r0() * 6.28, a: 0 });
    function hasS(x){ return x === 'ES' || x === 'ESI'; } function hasI(x){ return x === 'EI' || x === 'ESI'; }
    function cells(){ if(!G.t) return; var c = G.cell, t = G.t; EZ.forEach(function(e, k){ var cc = k % c.c, rr = Math.floor(k / c.c); e.x = t.x0 + 12 + (cc + 0.5) * c.w + e.dx * Math.max(0, c.w - 106 * c.u) * 0.8; e.y = G.lq + 13 + (rr + 0.5) * c.h + e.dy * Math.max(0, c.h - 100 * c.u) * 0.6 + 2 * c.u; }); }
    var CNT = null;
    function pkOf(e){ var k = kindDrawn(); return k === 'uncompetitive' ? (hasS(e.st) ? 1 : 0) : k === 'mixed' || k === 'noncompetitive' ? 1 : 0; }
    /* give the twenty enzymes the forms the model asks for, changing as few as possible */
    function forms(jump){
      CNT = X.count(F.share, N);
      var have = { E: [], ES: [], EI: [], ESI: [] }; EZ.forEach(function(e){ have[e.st].push(e); });
      var NEAR = { E: ['ES', 'EI', 'ESI'], ES: ['E', 'ESI', 'EI'], EI: ['E', 'ESI', 'ES'], ESI: ['ES', 'EI', 'E'] };
      X.FORMS.forEach(function(f){ NEAR[f].forEach(function(g){ while(have[f].length < CNT[f] && have[g].length > CNT[g]){ var e = have[g].pop(); e.st = f; have[f].push(e); } }); });
      if(jump || K.reduced()) EZ.forEach(function(e){ e.s = hasS(e.st) ? 1 : 0; e.i = hasI(e.st) ? 1 : 0; e.pk = pkOf(e); });
      if(jump || K.reduced()) ['s', 'i'].forEach(function(k){ var n = freeN(k); FREE[k].forEach(function(p, i){ p.a = i < n ? 1 : 0; }); });
      if(YEL) YEL.setAttribute('opacity', (0.06 + 0.42 * F.v / L.V).toFixed(3)); 
    }
    function freeN(k){ if(k === 's') return sh.S > 0 ? Math.max(1, Math.round(26 * sh.S / L.Smax)) : 0; return redOn() ? Math.max(1, Math.round(14 * L.If)) : 0; }

    function body(c, pk){ // the enzyme: a globule with the active site on top and, when pk is 1, a second pocket at the right
      c.beginPath(); c.moveTo(-17, -35); c.bezierCurveTo(-34, -44, -52, -28, -51, -2); c.bezierCurveTo(-51, 26, -30, 39, -2, 39); c.bezierCurveTo(26, 40, 43, 33, 48, 16);
      c.lineTo(48 - 17 * pk, 13 - 1 * pk); c.lineTo(48 - 21 * pk, -1 - 2 * pk); c.lineTo(48 - 6 * pk, -12);
      c.bezierCurveTo(46, -28, 34, -43, 17, -35); c.lineTo(13.5, -8); c.lineTo(-13.5, -8); c.closePath();
    }
    function sprite(pk, stop){
      var q = Math.round(pk * 6), k = q + (stop ? 'x' : '') + G.cell.u; if(SPR[k]) return SPR[k];
      var u = G.cell.u * dpr, v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(116 * u); v.height = Math.ceil(100 * u); c.scale(u, u); c.translate(58, 50); c.lineJoin = 'round';
      c.save(); c.shadowColor = 'rgba(10,40,50,.35)'; c.shadowBlur = 6 * u; c.shadowOffsetY = 3 * u; body(c, q / 6); c.fillStyle = '#6FA8A2'; c.fill(); c.restore();
      c.save(); body(c, q / 6); c.clip(); var g = c.createRadialGradient(-16, -16, 4, 0, 0, 64); g.addColorStop(0, '#E9F8F4'); g.addColorStop(0.45, '#A9D6CE'); g.addColorStop(1, '#4E8F89'); c.fillStyle = g; c.fillRect(-60, -52, 120, 104);
      // the folded chain: soft lumps and two coils, so it reads as a protein
      [[-34, -14, 15], [-36, 12, 14], [-16, 24, 15], [8, 22, 16], [30, 20, 13], [32, -22, 13], [-2, 6, 12], [20, 2, 11]].forEach(function(b){ var h = c.createRadialGradient(b[0] - b[2] * 0.35, b[1] - b[2] * 0.4, 1, b[0], b[1], b[2]); h.addColorStop(0, 'rgba(255,255,255,.5)'); h.addColorStop(0.7, 'rgba(150,205,196,.16)'); h.addColorStop(1, 'rgba(38,98,94,.2)'); c.fillStyle = h; c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); });
      c.strokeStyle = 'rgba(28,92,90,.42)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-42, 4); c.bezierCurveTo(-36, -8, -30, 14, -24, 2); c.bezierCurveTo(-19, -8, -14, 14, -8, 6); c.stroke(); c.beginPath(); c.moveTo(-14, 28); c.bezierCurveTo(-7, 18, -2, 36, 5, 26); c.bezierCurveTo(11, 17, 16, 34, 24, 24); c.stroke();
      // the lining of the active site
      c.strokeStyle = 'rgba(20,74,74,.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(-17, -38); c.lineTo(-13.5, -8); c.lineTo(13.5, -8); c.lineTo(17, -38); c.stroke(); c.restore();
      body(c, q / 6); c.strokeStyle = stop ? '#B3352A' : '#2F6B67'; c.lineWidth = stop ? 3 : 2.2; c.stroke();
      return (SPR[k] = v);
    }
    function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function block(c, k, side, letter){ // substrate, inhibitor or product, in enzyme units, its middle at 0, 0
      var q = COL[k], g;
      if(side){ c.beginPath(); c.moveTo(-14, -6); c.lineTo(11, -13); c.lineTo(14, 8); c.lineTo(-10, 8); c.closePath(); g = c.createLinearGradient(0, -12, 0, 9); }
      else if(k === 'p'){ c.beginPath(); c.arc(0, 0, 11, 0, 7); g = c.createRadialGradient(-4, -4, 1, 0, 0, 12); }
      else { rr(c, -11.5, -15, 23, 30, 5); g = c.createLinearGradient(-8, -14, 8, 14); }
      g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.fillStyle = g; c.fill(); c.strokeStyle = q[3]; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
      if(letter){ c.fillStyle = k === 'i' ? '#fff' : '#3A2503'; c.font = '900 17px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k === 'i' ? 'I' : 'S', side ? 0.5 : 0, side ? -1.5 : 1); }
    }
    function bl(k, x, y, z, al, side, rot, letter){ cx.save(); cx.globalAlpha = clamp(al, 0, 1); cx.translate(x, y); if(rot) cx.rotate(rot); cx.scale(z, z); block(cx, k, side, letter); cx.restore(); }
    function sideI(){ var k = kindDrawn(); return k !== 'competitive'; }
    function paint(){
      if(!G) return;
      var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if(!G.t) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var u = G.cell.u, t = G.t, w = t.x1 - t.x0 - 44, h = t.y1 - G.lq - 40, let_ = u * 17 > 9.5, still_ = K.reduced();
      KEY.forEach(function(k){ bl(k[0], k[1], k[2], 0.56, 1, k[0] === 'i' && sideI()); });
      c.save(); c.beginPath(); c.rect(t.x0 + 9, G.lq + 1, t.x1 - t.x0 - 18, t.y1 - G.lq - 11); c.clip();
      ['s', 'i'].forEach(function(k){ FREE[k].forEach(function(p){ if(p.a > 0.01) bl(k, t.x0 + 22 + p.x * w + Math.sin(clock * 0.5 + p.p) * 9, G.lq + 20 + p.y * h + Math.cos(clock * 0.43 + p.p * 1.7) * 8, 0.44 * Math.max(u, 0.62), 0.92 * p.a, k === 'i' && sideI(), Math.sin(clock * 0.3 + p.p) * 0.6); }); });
      EZ.forEach(function(e){
        var a = still_ ? 0 : Math.sin(clock * 0.8 + e.ph) * 0.05, y = e.y + (still_ ? 0 : Math.sin(clock * 1.1 + e.ph * 2) * 1.6), z = u * (1 + 0.05 * e.hit), sp = sprite(e.pk, hasI(e.st) && e.i > 0.5);
        c.save(); c.translate(e.x, y); c.rotate(a); c.scale(z, z);
        // substrate or a competitive inhibitor in the active site; the inhibitor's own pocket at the right
        function part(k, p, side){ if(p < 0.01) return; var q = ease(p); c.save(); c.globalAlpha = clamp(q * 1.6, 0, 1); if(side) c.translate(40 + (1 - q) * 34, 3 - (1 - q) * 14); else c.translate(0, -23.5 - (1 - q) * 40); block(c, k, side, let_); c.restore(); }
        if(e.hit > 0){ c.globalAlpha = e.hit * 0.8; var g = c.createRadialGradient(0, -26, 2, 0, -26, 34); g.addColorStop(0, '#FFF27A'); g.addColorStop(1, 'rgba(255,240,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -26, 34, 0, 7); c.fill(); c.globalAlpha = 1; }
        c.drawImage(sp, -58, -50, 116, 100);
        part('s', e.s); part('i', e.i, sideI()); c.restore();
        if(still_ && e.st === 'ES') bl('p', e.x + 27 * u, y - 45 * u, 0.6 * u, 1);
      });
      PR.forEach(function(p){ bl('p', p.x, p.y, 0.8 * u * (1 - 0.25 * p.t), Math.min(1, (1 - p.t) * 3)); });
      c.restore();
    }

    /* ---- time: binding and leaving, turnover at the model's pace, drifting molecules */
    var raf = 0, last = 0, clock = 0, acc = 0, swap = 0, seen = true, rr0 = M.rng((Date.now() % 1e9) | 1), PACE = 0.26; // product from each working enzyme, per second
    function pickE(f){ var l = EZ.filter(f); return l.length ? l[Math.floor(rr0() * l.length)] : null; }
    function step(dt){
      clock += dt;
      EZ.forEach(function(e){
        var sT = hasS(e.st) ? 1 : 0, iT = hasI(e.st) ? 1 : 0, d = dt / 0.42, same = !sideI();
        if(same){ if(sT && e.i > 0.25) sT = e.s; if(iT && e.s > 0.25) iT = e.i; } // one site: what is in it leaves first
        else if(kindDrawn() === 'uncompetitive'){ if(iT && e.s < 0.8) iT = e.i; if(!hasS(e.st) && e.i > 0.3) sT = e.s; }
        e.s += clamp(sT - e.s, -d, d); e.i += clamp(iT - e.i, -d, d); var p = pkOf(e); e.pk += clamp(p - e.pk, -d * 1.4, d * 1.4); e.hit = Math.max(0, e.hit - dt / 0.5);
      });
      ['s', 'i'].forEach(function(k){ var n = freeN(k); FREE[k].forEach(function(p, i){ p.a += clamp((i < n ? 1 : 0) - p.a, -dt / 0.4, dt / 0.4); }); });
      // turnover: a working enzyme lets its product go; the next substrate lands on any free enzyme
      var on = CNT ? CNT.ES : 0; acc = on ? acc + dt * PACE * N * F.share.ES : 0;
      while(acc >= 1){ acc -= 1; var e = pickE(function(x){ return x.st === 'ES' && x.s > 0.95; }); if(!e) break; e.s = 0; e.hit = 1; PR.push({ x: e.x, y: e.y - 24 * G.cell.u, t: 0, v: (rr0() - 0.5) * 22, h: 34 + rr0() * 20 }); var o = pickE(function(x){ return x.st === 'E' && x.i < 0.05; }); if(o){ o.st = 'ES'; e.st = 'E'; } }
      PR.forEach(function(p){ p.t += dt / 1.9; p.y -= p.h * dt; p.x += p.v * dt; }); PR = PR.filter(function(p){ return p.t < 1; });
      // a reversible inhibitor lets go and binds again elsewhere
      swap += dt; if(swap > 1.5){ swap = 0; var a = pickE(function(x){ return hasI(x.st) && x.i > 0.95; }); if(a){ var tw_ = a.st === 'EI' ? 'E' : 'ES', b = pickE(function(x){ return x.st === tw_ && (tw_ === 'E' || x.s > 0.95); }); if(b){ b.st = a.st; a.st = tw_; } } }
    }
    function run(){ if(!raf && !K.reduced() && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now){
      raf = 0; if(!G || K.reduced() || !seen || document.hidden) return;
      var real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now;
      if(tw){ tw.t = Math.min(1, tw.t + real / 0.35); var k = ease(tw.t); ['S', 'a', 'ap'].forEach(function(p){ sh[p] = tw.a[p] + (tw.b[p] - tw.a[p]) * k; }); var end = tw.t >= 1; if(end){ sh = tw.b; tw = null; } put(); forms(); graph(); tally(); paintCause(); hand.place(); if(end) aria(); }
      if(G.t){ step(dt); paint(); }
      if(G.t || tw) raf = requestAnimationFrame(tick);
    }
    function still(){ PR = []; paint(); if(cv.animate) cv.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 220 }); }

    /* ---- how many enzymes are in each form */
    var WORD = { ES: 'working', EI: 'blocked', ESI: 'held', E: 'empty' };
    function tally(){
      if(!G || !G.t || !CNT){ gT.innerHTML = ''; return; }
      var k = kindDrawn(), fs = ['ES'].concat(k === 'competitive' ? ['EI'] : k === 'uncompetitive' ? ['ESI'] : k ? ['EI', 'ESI'] : [], ['E']), size = G.wide ? 14 : 13, W = G.t.x1 - G.t.x0, i, t, tot, gp = 26;
      function w(long){ return fs.map(function(f){ return (long ? f + ' ' : '') + CNT[f] + ' ' + WORD[f]; }); }
      t = w(true); tot = t.reduce(function(a, x){ return a + textW(x, size) + 26; }, 0); if(tot > W - 6){ gp = 20; t = w(false); tot = t.reduce(function(a, x){ return a + textW(x, size) + 20; }, 0); }
      var pad = clamp((W - tot - 14) / fs.length, 0, 24), x = (G.t.x0 + G.t.x1) / 2 - (tot + pad * (fs.length - 1)) / 2, o = '<rect class="ek-pill" x="' + f1(x - 8) + '" y="' + (G.tally - 14) + '" width="' + f1(tot + pad * (fs.length - 1) + 14) + '" height="28" rx="14"/>';
      for(i = 0; i < fs.length; i++){ o += '<circle class="ek-sw is-' + fs[i] + '" cx="' + f1(x + 8) + '" cy="' + G.tally + '" r="5.5"/>' + '<text class="ek-ty" style="font-size:' + size + 'px" x="' + f1(x + 17) + '" y="' + (G.tally + 5) + '">' + t[i] + '</text>'; x += textW(t[i], size) + gp + pad; }
      gT.innerHTML = o + (G.track && G.wide && !S.q && st.id !== 'none' ? '<rect class="ek-pill" x="26" y="' + (G.track - 14) + '" width="' + f1(textW('Drag inhibitor', 14) + 16) + '" height="28" rx="14"/>' + '<text class="ek-ty" style="font-size:14px" x="34" y="' + (G.track + 5) + '">Drag inhibitor</text>' : '');
    }

    /* ---- the cause line */
    function near(a, b, e){ return Math.abs(a - b) <= (e || 0.005) * Math.abs(b); }
    function paintCause(){
      if(S.q) return;
      var id_ = st.id, L_ = [], n = CNT, V = num(F.V), Km = num(F.Km), t = X.TABS[id_];
      if(id_ === 'none'){
        if(sh.S === 0) L_ = [{ t: 'no substrate', role: 's' }, { t: 'every site is empty', role: 'ink' }, { t: 'no rate', role: 'p' }];
        else if(near(sh.S, F.Km, 0.02)) L_ = [{ t: '[S] = Km', role: 's' }, { t: n.ES + ' of ' + N + ' working', role: 'ink' }, { t: 'half of Vmax', role: 'p' }];
        else L_ = [{ t: '[S] is ' + num(+(sh.S / F.Km).toPrecision(2)) + ' × Km', role: 's' }, { t: n.ES + ' of ' + N + ' working', role: 'ink' }, { t: Math.round(100 * F.v / F.V) + '% of Vmax', role: 'p' }];
      } else if(!redOn()) L_ = [{ t: 'no inhibitor', role: 'i' }, { t: 'red and blue are one curve', role: 'ink' }];
      else {
        var KM = near(F.Km, L.Km) ? 'Km the same' : 'Km ' + (F.Km > L.Km ? 'up' : 'down') + ' to ' + Km + ' mM', VM = near(F.V, L.V) ? 'Vmax the same' : 'Vmax down to ' + V;
        L_ = [{ t: id_ === 'comp' ? 'phosphate blocks E' : id_ === 'unc' ? 'levamisole holds ES' : 'it binds E and ES', role: 'i' }, { t: (sh.a > 1.004 ? 'α = ' + num(sh.a) : '') + (sh.a > 1.004 && sh.ap > 1.004 ? ', ' : '') + (sh.ap > 1.004 ? 'α′ = ' + num(sh.ap) : ''), role: 'ink' }, { t: VM, role: 'v' }, { t: KM, role: 'k', join: '+' }];
      }
      L_.forEach(function(x){ x.say = plain(x.t); });
      cause.set(L_); dressCause();
    }
    function dressCause(){ cause.el.querySelectorAll('.tk2-cz').forEach(function(e){ e.innerHTML = subs(e.textContent); }); }
    function pct(S_){ return Math.round(100 * X.form(L.V, L.Km, S_, sh.a, sh.ap).v / X.form(L.V, L.Km, S_, 1, 1).v); }
    /* after a drag of the point: the plain sentence for where it was left */
    function takeaway(){
      var t = null, S_ = sh.S, r = redOn();
      if(!r){ if(near(S_, F.Km, 0.02)) t = 'At Km half of the enzyme is working, so the rate is half of Vmax.'; else if(S_ >= 4) t = 'Nearly every enzyme is busy. More substrate adds little, so the curve levels off toward Vmax.'; else if(S_ > 0 && S_ <= 0.3) t = 'Most enzymes are empty, so a little more substrate raises the rate a lot.'; }
      else if(S_ >= 4){ var p = pct(S_), p0 = pct(0.3); t = near(sh.a, sh.ap) ? 'More substrate does not help: ' + p + '% of the rate is left at any [S].' : sh.a > sh.ap ? 'More substrate wins enzyme back: ' + p + '% of the rate is left here, ' + p0 + '% at 0.3 mM.' : 'More substrate makes more ES to hold: ' + p + '% of the rate is left here, ' + p0 + '% at 0.3 mM.'; }
      if(t){ cause.take(t); cause.el.innerHTML = '<span>' + subs(cause.el.innerHTML) + '</span>'; }
    }
    function said(){ setTimeout(function(){ if(!S.q) say(plain(cause.el.classList.contains('is-take') ? cause.el.textContent : cause.text())); }, K.reduced() ? 0 : 420); }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 140); }
    function aria(){
      var t = '', q = S.q;
      if(G && G.t && CNT) t += 'A cuvette with ' + N + ' enzymes: ' + X.FORMS.filter(function(f){ return CNT[f]; }).map(function(f){ return CNT[f] + ' ' + WORD[f]; }).join(', ') + '. ';
      t += S.view === 'line' && twoOrOne() ? 'A Lineweaver-Burk plot. ' + lineSay() + '. ' : 'A graph of rate against substrate' + (redOn() ? ' with and without inhibitor. ' : '. ');
      if(q && !known()) t += 'The curve levels off at the dashed line. Move the point to read it.'; else t += 'V max ' + num(L.V) + ', K m ' + num(L.Km) + ' ' + L.cu + (redOn() ? '. With inhibitor ' + num(F.V) + ' and ' + num(F.Km) + ' ' + L.cu : '') + '.';
      back.setAttribute('aria-label', plain(t));
    }

    /* ---- tabs, cue, tour, "?" */
    function setTab(v){
      st = TB[v]; tabs.value(v); head.purpose(PURP[v]); sPref.value(st.pref); hand.el.classList.toggle('is-quiet', v !== 'none');
      var from = { S: sh.S, a: 1, ap: 1 }; sh = from; hand.value(st.S); knob.value(st.I); layout(true); cue.hide(false);
      if(K.reduced()) sh = aim(); go2(K.reduced()); if(v === 'none') cue.show(); said(); refLater();
    }
    var cue = K.cue(layer, { key: 'bch-ek', text: 'Drag the point', side: 'below', at: function(){ return G ? [pxS(sh.S), pyV(F.v) + 46] : [0, 0]; } });
    function box(x0, y0, x1, y1){ var r = scene.getBoundingClientRect(), k = r.width / G.W; return { left: r.left + x0 * k, top: r.top + y0 * k, right: r.left + x1 * k, bottom: r.top + y1 * k, width: (x1 - x0) * k, height: (y1 - y0) * k }; }
    var tour = K.tour({ key: 'bch-ek', label: 'Show me how', steps: [
      { id: 's', text: 'Drag the point along the curve: right is more substrate. Watch how many enzymes are working.', target: function(){ return hand.knob; } },
      { id: 'km', text: 'The dashed line is Vmax. Go to half of it on the curve and read down: that is Km.', target: function(){ return box(G.gx0, G.gy0, G.gx1, G.gy1); } },
      { id: 'i', text: 'Pick a kind of inhibitor, then drag the inhibitor knob. Red shows where Vmax and Km go.', target: function(){ return tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ek-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      var h = subs, o = '';
      if(S.q){ ref.innerHTML = h('<p><i>v0</i> = Vmax[S] / (αKm + α′[S])</p><p>α = 1 + [I]/K<sub>i</sub> is for free enzyme (E). α′ = 1 + [I]/K<sub>i</sub>′ is for ES. Both are 1 without inhibitor.</p><p>Apparent Vmax = Vmax/α′. Apparent Km = αKm/α′.</p>'); return; }
      o += '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">One equation</h3><p>v0 = Vmax[S] / (αKm + α′[S])</p><p>α = 1 + [I]/K<sub>i</sub> is for free enzyme (E). α′ = 1 + [I]/K<sub>i</sub>′ is for ES. Without inhibitor both are 1.</p>';
      o += T.dataTable(['Kind', 'Binds', 'Apparent Vmax', 'Apparent Km', 'More substrate helps?'].map(h), [['Competitive', 'E', 'same', 'αKm, up', 'yes, fully'], ['Uncompetitive', 'ES', 'Vmax/α′, down', 'Km/α′, down', 'no, the effect grows'], ['Mixed', 'E and ES', 'Vmax/α′, down', 'αKm/α′, up or down', 'partly, if it prefers E'], ['Noncompetitive', 'E and ES equally', 'Vmax/α′, down', 'same', 'no change']].map(function(r){ return r.map(h); }), 'What each kind does');
      o += '<h3 class="ls-title-l">The enzyme</h3><p>Alkaline phosphatase from chicken cartilage cuts phosphate off p-nitrophenyl phosphate. What is left turns the tube yellow. At pH 10.3 and 37 °C it has a Vmax of 220 μmol/min per mg and a Km of 0.7 mM. Phosphate is competitive (K<sub>i</sub> 1.88 mM) and levamisole is uncompetitive (K<sub>i</sub>′ 0.32 mM). Source: Cyboron and Wuthier, J Biol Chem 1981, 256, 7262.</p><p>The mixed inhibitor is invented. Its constant is 1 mM for the form it prefers and 4 mM for the other, or 2 mM for both when it prefers neither. The data in Test yourself are invented too.</p>';
      o += '<h3 class="ls-title-l">What is simplified</h3><p>Each enzyme you see is 5% of the enzyme in the tube, rounded. The real rate is thousands of times faster. Few of the free molecules are drawn, and the phosphate that comes off is not.</p><p>The shapes are a cartoon. What counts is which form an inhibitor binds, E or ES, not where on the surface it sits. The rates are initial rates, so no product has built up. Real tubes also scatter around the curve.</p>';
      ref.innerHTML = h(o);
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same graph */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ek-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed, at){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      Z.run = { seed: seed, list: Z.type ? [X.generate(M.rng(seed), Z.type)] : X.steps(seed), i: 0 }; openStep(at || 0);
    }
    function openStep(i){ Z.run.i = i; var p = Z.run.list[i]; Z.cur = S.q = { p: p, seed: Z.run.seed, done: false, tries: 0, first: null, S: p.type === 'rate' ? p.d.S : p.d.X * 0.42, tube: false }; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, whole = !Z.type, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], lab_ = TY.label;
      if(S.view !== 'curve'){ S.view = 'curve'; sView.value('curve'); }
      tw = null; PR = []; sh = aim(); hand.el.classList.remove('is-quiet'); layout(true); hand.place(); aria(); run(); s.done(false, 'quiz');
      s.task({ kicker: whole ? 'Question ' + (Z.run.i + 1) + ' of 5' : lab_, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p>Invented data.</p><p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; s.root.classList.remove('ek-done');
      var form = el('form', 'ek-form'), msg = el('div', 'ek-msg'), sol = el('ol', 'ek-sol'), act = el('div', 'ek-act'), inputs = [], opts = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'ek-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){ var b = el('button', 'ek-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id); b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b); });
        form.appendChild(ol);
      } else {
        var row = el('div', 'ek-in is-' + p.key.length);
        p.key.forEach(function(x, i){ var w = el('label', 'ek-cell', '<span class="ek-nm">' + p.cells[i] + '</span>'), b = el('span', 'ek-box'), inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', p.say[i] + (p.units[i] ? ', in ' + plain(' ' + p.units[i]).trim() : '')); b.appendChild(inp); if(p.units[i]) b.appendChild(el('span', 'ek-un', p.units[i])); w.appendChild(b); row.appendChild(w); inputs.push(inp); });
        form.appendChild(row);
        var chk = el('button', 'tk2-btn tk2-btn-pri ek-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function note(why){ return '<div class="tk2-note">' + (why.length > 1 ? '<ul>' + why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul>' : why[0]) + '</div>'; }
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = note(v.why);
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + ' Not right.'); }
        inputs.forEach(function(x, i){ x.classList.toggle('is-no', !v.cells[i]); x.classList.toggle('is-ok', v.cells[i]); x.setAttribute('aria-invalid', String(!v.cells[i])); x.addEventListener('input', function(){ x.classList.remove('is-no', 'is-ok'); x.removeAttribute('aria-invalid'); }, { once: true }); });
      }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(!q.done && inputs.length) answer(inputs.map(function(x){ return numOf(x.value); })); });
      function finish(sh_){
        q.done = true; s.root.classList.add('ek-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        inputs.forEach(function(x, i){ if(sh_) x.value = num(p.key[i]); x.readOnly = true; x.classList.remove('is-no'); x.removeAttribute('aria-invalid'); x.classList.add('is-ok'); });
        opts.forEach(function(b){ var ok = p.options.filter(function(o){ return o.id === b.getAttribute('data-id'); })[0].ok; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh_) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh_ ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh_ ? ' is marked.' : '.') : ': ' + p.key.map(function(x, i){ return p.cells[i].replace(/ \(.*\)/, '') + ' ' + num(x) + (p.units[i] ? ' ' + p.units[i] : ''); }).join(', ') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; var more = !Z.type && Z.run.i < Z.run.list.length - 1;
        act.appendChild(btn(more ? 'Next question' : Z.type ? 'Next problem' : 'Next inhibitor', 'tk2-btn-pri', function(){ if(more) openStep(Z.run.i + 1); else newProblem(); focusTask(); }));
        if(!more) act.appendChild(btn(Z.type ? 'Try this one again' : 'Try this inhibitor again', '', function(){ newProblem(Z.run.seed); focusTask(); }));
        if(!more) act.appendChild(el('p', 'ek-links', '<a href="' + '../notes/reversible-inhibition.html">Read the notes: Reversible inhibition</a>'));
        if(Z.n > 1) act.appendChild(el('p', 'ek-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + '-' + p.d.kind + ':answer', correct: !!q.first && !sh_, topic: p.topic, practice: p.practice, level: p.options ? 'analyze' : 'apply', diff: p.type === 'more' || p.type === 'factor' ? 3 : 2, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !sh_ ? 1 : 0, total: 1 });
        // the answer plays on the picture: the constants appear on the graph and the tube shows where the inhibitor sits
        if(p.type !== 'read' && p.type !== 'app'){ q.tube = true; if(p.type !== 'rate') q.S = p.d.Km; }
        var a0 = { S: q.S, a: 1, ap: 1 }; if(q.tube && !K.reduced()) sh = a0;
        layout(true); go2(); refHtml(); if(q.tube && !K.reduced()) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var dk = s.root.querySelector('.ls-dock'); if(narrow() && dk) dk.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz); tw = null;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; PR = []; s.root.classList.remove('ek-done'); if(S.view !== 'curve') { S.view = 'curve'; sView.value('curve'); } hand.el.classList.toggle('is-quiet', st.id !== 'none'); put(); sh = aim(); hand.value(st.S); layout(true); paintCause(); aria(); run(); if(st.id === 'none') cue.show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ek-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'One inhibitor, start to finish' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    refHtml(); layout(true); paintCause(); aria(); if(K.reduced()) still(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    document.addEventListener('visibilitychange', function(){ last = 0; run(); });
    // read by the checks, never by the page
    window.__ek = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, sh: function(){ return sh; }, F: function(){ return F; }, cnt: function(){ return CNT; }, ez: function(){ return EZ; }, products: function(){ return PR.length; }, busy: function(){ return !!tw; }, tab: function(v){ setTab(v); }, set: function(o){ if(o.S != null){ st.S = o.S; hand.value(o.S); } if(o.I != null){ st.I = o.I; knob.value(o.I); } if(o.pref){ st.pref = o.pref; sPref.value(o.pref); } if(o.view) setView(o.view); go2(true); }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
