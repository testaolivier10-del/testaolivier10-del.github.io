/* Polynomials and rationals (simulator, Unit 1, Premium; docs/apprecalc-spec.md section 6).
   OWNED BY THIS TOOL ONLY (builder T2, docs/apprecalc-briefs/t2.md). The model is
   ApPrecalcMath.polyRational (precalculus/assets/tools/math/poly-rational.js): every
   number and sentence here comes from it; math text is ApPrecalcTex.

   EXPLORE (tools v2, docs/tools-v2-pcalc-poly-rational-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   A sheet of graph paper with the formula card on it (each factor in its own color) and a wooden ruler under it on
   which each factor is a pin. Three tabs:
     1. Zeros and ends: drag a pin (its zero moves), tap it for multiplicity ×1, ×2 or ×3. The graph is blue where it
        rises, orange where it falls, a ring at each turn; both ends in limit notation from the leading term ("Make 0.5
        negative" flips the number in front).
     2. Asymptotes and holes: tap a pin: Top (a zero), Bottom (a vertical asymptote with both one-sided limits) or Both
        (a hole); the ruler is the sign strip.
     3. Far ends: zoom the x-axis from ±6 to ±600 (knob or Zoom out): the horizontal or slant asymptote, or no line,
        with both end limits.
   "?" holds how the features are read from the factors and the keys.

   TEST YOURSELF: ApPrecalcTools.drill over the model's kinds (zeros and multiplicity, rates between zeros, polynomial
   end behavior, horizontal asymptotes, slant asymptotes, zeros of a rational function, vertical asymptotes, holes),
   record ids poly-rational:<context>:<step>; ?seed= and #quiz. The figure builds as you answer: each feature appears
   once its step is answered, and a wrong x-value is drawn where you put it. */
(function(){
  'use strict';
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Formulas & tables'); })();
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot;
  if(!T || !M || !M.polyRational || M.polyRational.stub || !P) return;
  var PR = M.polyRational, esc = T.esc;
  function X(){ return window.ApPrecalcTex; }
  function tx(s){ return X() ? X().html(String(s)) : esc(s); }
  function tm(t, d){ return X() ? X().render(t, { display: !!d }) : esc(t); }
  function words(t){ return X() && X().text ? X().text(t) : t; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  // a label: halves as decimals (like the factors), anything else exact
  function lab(v){ return mn(Math.abs(v * 2 - Math.round(v * 2)) < 1e-9 ? PR.n(v) : PR.typed(v)); }
  var XW = [-6, 6], MAXF = 5;
  var KIND_WORD = { num: 'Zero', den: 'Asymptote', hole: 'Hole' };

  /* ------------------------------------------------ layout and drawing */
  function niceY(v){
    var steps = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200];
    for(var i = 0; i < steps.length; i++) if(v <= steps[i]) return steps[i];
    return 200;
  }
  function yRange(spec, R){
    var f = sOf(spec), feats = [0].concat(R.zeros.map(function(z){ return z.x; }), R.vas.map(function(v){ return v.x; }), R.holes.map(function(h){ return h.x; }));
    var a = Math.max(XW[0], Math.min.apply(null, feats) - 1.6), b = Math.min(XW[1], Math.max.apply(null, feats) + 1.6), ys = [];
    for(var i = 0; i <= 240; i++){
      var x = a + (b - a) * i / 240;
      if(R.vas.some(function(v){ return Math.abs(x - v.x) < 0.6; })) continue;
      var y = f(x); if(isFinite(y)) ys.push(Math.abs(y));
    }
    ys.sort(function(p, q){ return p - q; });
    // a polynomial: its largest value in the window of its features; a rational
    // function: most of its values (the branches by an asymptote run off anyway)
    var top = !ys.length ? 1 : R.vas.length ? ys[Math.floor(ys.length * 0.8)] : ys[ys.length - 1];
    top = Math.max(top, 2.5);
    R.holes.forEach(function(h){ top = Math.max(top, Math.abs(h.y) * 1.15); });
    if(R.end.kind === 'ha') top = Math.max(top, Math.abs(R.end.ha) * 1.6);
    var Y = niceY(top * 1.2);
    return [-Y, Y];
  }
  function layout(w, h, yr, o){
    o = o || {};
    var ph = w < 420, L = ph ? 30 : 38, Rr = 12, T0 = 10, strip = o.signs === false ? 0 : (ph ? 22 : 26), lab = 18;
    var B = h - lab - (strip ? strip + 8 : 0);
    var G = { w: w, h: h, L: L, R: w - Rr, T: T0, B: B, strip: strip, sy0: B + lab + 2, x: XW, y: yr, phone: ph };
    G.sx = function(v){ return L + (v - XW[0]) / (XW[1] - XW[0]) * (G.R - L); };
    G.sy = function(v){ return T0 + (yr[1] - v) / (yr[1] - yr[0]) * (B - T0); };
    G.ix = function(px){ return XW[0] + (px - L) / (G.R - L) * (XW[1] - XW[0]); };
    G.iy = function(py){ return yr[1] - (py - T0) / (B - T0) * (yr[1] - yr[0]); };
    return G;
  }
  // colour index per factor (stable while the factor exists)
  function fOf(spec){ return spec._f || PR.fn(spec); }
  function sOf(spec){ return spec._f || PR.simple(spec); }
  function cls(f){ return 'pr-c' + ((f.c || 0) % 5 + 1); }
  /* The scene: o.show = { curve, zeros, vas, holes, end, signs } (default all),
     o.marks = [{ x } | { y, at }] student tries (dashed), o.factors for colours. */
  function scene(G, spec, R, o){
    o = o || {}; var S = o.show || {}, on = function(k){ return S[k] !== false; }, out = [], f = fOf(spec);
    var colorAt = function(x){ var hit = (spec.factors || []).filter(function(g){ return g.r === x; })[0]; return hit ? cls(hit) : 'pr-c0'; };
    var yt = P.ticks(G.y[0], G.y[1], G.phone ? 4 : 6), xt = P.ticks(XW[0], XW[1], 12, G.phone ? 2 : 1).filter(function(v){ return Math.abs(v) < XW[1] - 1e-9; });
    out.push('<rect class="pr-bg" x="' + G.L + '" y="' + G.T + '" width="' + r1(G.R - G.L) + '" height="' + r1(G.B - G.T) + '" rx="8"/>');
    out.push('<g class="pr-grid">' + xt.map(function(v){ return '<line x1="' + r1(G.sx(v)) + '" y1="' + G.T + '" x2="' + r1(G.sx(v)) + '" y2="' + G.B + '"/>'; }).join('') +
      yt.map(function(v){ return '<line x1="' + G.L + '" y1="' + r1(G.sy(v)) + '" x2="' + G.R + '" y2="' + r1(G.sy(v)) + '"/>'; }).join('') + '</g>');
    var ax = r1(G.sy(0)), ay = r1(G.sx(0));
    out.push('<g class="pr-axis"><line x1="' + G.L + '" y1="' + ax + '" x2="' + G.R + '" y2="' + ax + '"/><line x1="' + ay + '" y1="' + G.T + '" x2="' + ay + '" y2="' + G.B + '"/></g>');
    out.push('<g class="pr-tk">' + xt.filter(function(v){ return v !== 0; }).map(function(v){ return '<text x="' + r1(G.sx(v)) + '" y="' + r1(G.B + 14) + '" text-anchor="middle">' + mn(v) + '</text>'; }).join('') +
      yt.filter(function(v){ return v !== 0; }).map(function(v){ return '<text x="' + (G.L - 5) + '" y="' + r1(G.sy(v) + 4) + '" text-anchor="end">' + mn(v) + '</text>'; }).join('') + '</g>');
    // asymptotes first, under the curve
    if(on('end') && R.end.kind === 'ha' && R.rational){
      var hy = r1(G.sy(R.end.ha));
      out.push('<line class="pr-ha" x1="' + G.L + '" y1="' + hy + '" x2="' + G.R + '" y2="' + hy + '"/>');
      out.push('<text class="pr-lab pr-lab-ha" x="' + (G.R - 4) + '" y="' + r1(+hy + (R.end.ha >= 0 ? -6 : 14)) + '" text-anchor="end">y = ' + mn(PR.typed(R.end.ha)) + '</text>');
    }
    if(on('end') && R.slant){
      var sl = function(x){ return R.slant.m * x + R.slant.b; }, runs = P.sample(sl, XW[0], XW[1], G, 2);
      if(runs.length){ var a0 = runs[0][0], a1 = runs[0][runs[0].length - 1]; out.push('<line class="pr-ha" x1="' + r1(G.sx(a0[0])) + '" y1="' + r1(G.sy(a0[1])) + '" x2="' + r1(G.sx(a1[0])) + '" y2="' + r1(G.sy(a1[1])) + '"/>'); }
      // in the corner the line stays out of: top left when it rises (its right end, the end arrow and usually an x = label share the top right)
      var slM = PR.typed(R.slant.m), slUp = R.slant.m > 0;
      out.push('<text class="pr-lab pr-lab-ha" x="' + (slUp ? G.L + 6 : G.R - 4) + '" y="' + (G.T + 14) + '" text-anchor="' + (slUp ? 'start' : 'end') + '">slant y = ' + (slM.indexOf('/') > -1 ? '(' + mn(slM) + ')' : mn(slM)) + 'x ' + (R.slant.b < 0 ? '− ' + mn(PR.typed(-R.slant.b)) : '+ ' + PR.typed(R.slant.b)) + '</text>');
    }
    var labY = [];
    if(on('vas')) R.vas.forEach(function(v){
      var px = r1(G.sx(v.x)), c = colorAt(v.x);
      out.push('<line class="pr-va ' + c + '" x1="' + px + '" y1="' + G.T + '" x2="' + px + '" y2="' + G.B + '"/>');
      var ly = G.T + 13; labY.forEach(function(q){ if(Math.abs(q - px) < 46) ly += 15; }); labY.push(+px);
      out.push('<text class="pr-lab ' + c + '" x="' + r1(+px + 5) + '" y="' + ly + '">x = ' + lab(v.x) + '</text>');
      // the one-sided limits: an arrow on each side, up for ∞, down for −∞
      [['l', v.left, -1], ['r', v.right, 1]].forEach(function(sd){
        var x = +px + sd[2] * 9, up = sd[1] > 0, y = up ? G.T + 30 : G.B - 10;
        out.push('<path class="pr-arrow ' + c + '" d="M' + r1(x - 4) + ' ' + r1(up ? y + 6 : y - 6) + 'L' + r1(x) + ' ' + r1(y) + 'L' + r1(x + 4) + ' ' + r1(up ? y + 6 : y - 6) + '"/>');
      });
    });
    if(on('curve')){
      var runs2 = P.sample(f, XW[0], XW[1], G, 520);
      out.push('<path class="pr-curve" d="' + runs2.map(function(rn){ return 'M' + rn.map(function(p){ return r1(G.sx(p[0])) + ' ' + r1(G.sy(p[1])); }).join('L'); }).join('') + '"/>');
      if(on('end') && R.end.kind !== 'ha'){
        [['l', R.end.left, G.L + 10], ['r', R.end.right, G.R - 10]].forEach(function(e){
          var up = e[1] > 0, y = up ? G.T + 12 : G.B - 12, x = e[2];
          out.push('<text class="pr-end" x="' + r1(x) + '" y="' + r1(y + 4) + '" text-anchor="middle" aria-hidden="true">' + (up ? '▲' : '▼') + '</text>');
        });
      }
    }
    if(on('zeros')) R.zeros.forEach(function(z){
      if(o.pins) return;   // the pin is the zero
      out.push('<circle class="pr-zero ' + colorAt(z.x) + '" cx="' + r1(G.sx(z.x)) + '" cy="' + ax + '" r="5.5"/>');
    });
    if(on('holes')) R.holes.forEach(function(h){
      if(h.y < G.y[0] || h.y > G.y[1]) return;
      var hx = r1(G.sx(h.x)), hyy = r1(G.sy(h.y));
      out.push('<line class="pr-hole-drop ' + colorAt(h.x) + '" x1="' + hx + '" y1="' + ax + '" x2="' + hx + '" y2="' + hyy + '"/>');
      out.push('<circle class="pr-hole ' + colorAt(h.x) + '" cx="' + hx + '" cy="' + hyy + '" r="5.5"/>');
      if(!G.phone || !o.pins) out.push('<text class="pr-lab ' + colorAt(h.x) + '" x="' + r1(+hx + 9) + '" y="' + r1(+hyy - 8) + '">(' + mn(h.x) + ', ' + mn(PR.typed(h.y)) + ')</text>');
    });
    (o.marks || []).forEach(function(m){
      if(m.x != null){ var mx = r1(G.sx(Math.max(XW[0], Math.min(XW[1], m.x)))); out.push('<line class="cd-yours pr-mark" x1="' + mx + '" y1="' + G.T + '" x2="' + mx + '" y2="' + G.B + '"/><text class="cd-yours pr-mark-t" x="' + r1(+mx + (+mx > G.R - 44 ? -5 : 5)) + '" y="' + r1(G.B - 8) + '"' + (+mx > G.R - 44 ? ' text-anchor="end"' : '') + '>yours</text>'); }
      else if(m.y != null && m.y >= G.y[0] && m.y <= G.y[1]){ var my = r1(G.sy(m.y)), mxx = r1(G.sx(m.at)); out.push('<circle class="cd-yours pr-mark" cx="' + mxx + '" cy="' + my + '" r="6"/><text class="cd-yours pr-mark-t" x="' + r1(+mxx + 9) + '" y="' + r1(+my + 4) + '">yours</text>'); }
    });
    // the sign chart under the graph, on the same x-scale
    if(G.strip && on('signs')){
      var y0 = G.sy0, hh = G.strip;
      out.push('<g class="pr-signs"><text class="pr-sk" x="' + (G.L - 5) + '" y="' + r1(y0 + hh / 2 + 4) + '" text-anchor="end">sign</text>');
      R.signs.forEach(function(sg){
        var a = Math.max(XW[0], sg.a), b = Math.min(XW[1], sg.b); if(b <= a) return;
        var x1 = G.sx(a), x2 = G.sx(b), wd = x2 - x1;
        out.push('<rect class="pr-sg ' + (sg.s > 0 ? 'is-pos' : 'is-neg') + '" x="' + r1(x1 + 1) + '" y="' + r1(y0) + '" width="' + r1(Math.max(1, wd - 2)) + '" height="' + hh + '" rx="6"/>');
        if(wd > 16) out.push('<text class="pr-sgt" x="' + r1((x1 + x2) / 2) + '" y="' + r1(y0 + hh / 2 + 5) + '" text-anchor="middle">' + (sg.s > 0 ? '+' : '−') + '</text>');
      });
      R.zeros.forEach(function(z){ out.push('<circle class="pr-scut ' + colorAt(z.x) + '" cx="' + r1(G.sx(z.x)) + '" cy="' + r1(y0 + hh / 2) + '" r="4.5"/>'); });
      R.vas.forEach(function(v){ var px = r1(G.sx(v.x)); out.push('<line class="pr-scut-va ' + colorAt(v.x) + '" x1="' + px + '" y1="' + r1(y0 - 2) + '" x2="' + px + '" y2="' + r1(y0 + hh + 2) + '"/>'); });
      R.holes.forEach(function(h){ out.push('<circle class="pr-scut-h ' + colorAt(h.x) + '" cx="' + r1(G.sx(h.x)) + '" cy="' + r1(y0 + hh / 2) + '" r="4"/>'); });
      out.push('</g>');
    }
    return out.join('');
  }
  function srText(spec, R){
    var parts = [words(PR.tex(spec)) + '.'];
    R.zeros.forEach(function(z){ parts.push('Zero at x = ' + z.x + ', multiplicity ' + z.m + ', ' + (z.cross ? 'crosses.' : 'touches.')); });
    R.vas.forEach(function(v){ parts.push('Vertical asymptote x = ' + v.x + ': left side to ' + (v.left > 0 ? 'infinity' : 'negative infinity') + ', right side to ' + (v.right > 0 ? 'infinity.' : 'negative infinity.')); });
    R.holes.forEach(function(h){ parts.push('Hole at (' + h.x + ', ' + PR.typed(h.y) + ').'); });
    parts.push(words(PR.endText(R).replace(/\$([^$]*)\$/g, function(m, t){ return words(t); })));
    return parts.join(' ');
  }
  /* The formula with each factor in its colour: lead · top / bottom. */
  function formulaHtml(spec, name){
    var top = [], bot = [], fs = (spec.factors || []).slice().sort(function(p, q){ return p.r - q.r; });
    function piece(f, m){ var t = PR.lin(f.r); if(m > 1) t = (t === 'x' ? 'x' : t) + '^{' + m + '}'; return '<span class="pr-fx ' + cls(f) + '">' + tm(t) + '</span>'; }
    fs.forEach(function(f){ if(f.where === 'hole'){ top.push(piece(f, 1)); bot.push(piece(f, 1)); } else (f.where === 'den' ? bot : top).push(piece(f, f.m)); });
    var a = spec.a, lead = a === 1 && (top.length || bot.length) ? '' : a === -1 && (top.length || bot.length) ? tm('-') : tm(PR.n(a));
    var body = bot.length ? '<span class="pr-frac"><span class="pr-num">' + (top.join('') || tm('1')) + '</span><span class="pr-den">' + bot.join('') + '</span></span>' : top.join('');
    return '<span class="pr-formula-in" aria-hidden="true">' + tm((name || 'f') + '(x) =') + ' ' + lead + body + '</span><span class="sr-only">' + esc(words(PR.tex(spec, name))) + '</span>';
  }
  function fitSvg(wrap, svg, draw){
    var last = '';
    function go(){ var w = Math.max(260, Math.round(wrap.clientWidth || 600)), h = Math.max(220, Math.round(wrap.clientHeight || 380)); if(w + 'x' + h === last) return; last = w + 'x' + h; draw(w, h); }
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(wrap); }
    return { now: function(){ last = ''; go(); } };
  }

  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-poly-rational-brief.md) */
  var uid2 = 0, PI = Math.PI;
  function el(tag, c, h){ var e = document.createElement(tag); if(c) e.className = c; if(h != null) e.innerHTML = h; return e; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function reducedNow(){ return !!(window.LevlKit2 && window.LevlKit2.reduced()); }
  function n3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); return mn(s === '-0' ? '0' : s); }
  // an exact value as text: an integer, a fraction (5/3) or, failing those, three decimals with ≈
  function ex(v){ var r = PR.ratio(v); return r ? mn(r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1]) : '≈ ' + mn(M.fixed(v, 3)); }
  // a value printed the way the formula prints it: quarters as decimals (0.5), anything else exact (5/3)
  function exs(v){ return Math.abs(v * 4 - Math.round(v * 4)) < 1e-9 ? mn(PR.n(v)) : ex(v).replace('≈ ', ''); }
  function eqx(v){ var t = ex(v); return t.charAt(0) === '≈' ? t : '= ' + t; }
  var SUP = { 1: '', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function linT(r){ return mn(r === 0 ? 'x' : r > 0 ? '(x − ' + PR.n(r) + ')' : '(x + ' + PR.n(-r) + ')'); }
  function facT(f, m){ var t = linT(f.r); return (m || f.m) > 1 ? t + SUP[m || f.m] : t; }
  function leadT(a, d){ return (a === 1 ? '' : a === -1 ? '−' : mn(PR.n(a))) + (d === 0 ? (a === 1 || a === -1 ? mn(PR.n(a)) : '') : d === 1 ? 'x' : 'x' + SUP[d]); }
  var TABS = { zeros: { label: 'Zeros and ends', short: 'Zeros' }, rational: { label: 'Asymptotes and holes', short: 'Holes' }, ends: { label: 'Far ends', short: 'Far ends' } };
  var PURPOSE = { zeros: 'Multiplicity and the leading term shape the graph.', rational: 'On top, below or both: a zero, an asymptote, a hole.', ends: 'Far from 0, only the leading terms matter.' };
  var TAKE = {
    zeros: 'Odd multiplicity crosses, even touches and turns back; between two zeros the graph turns; the leading term sets both ends.',
    rational: 'A factor on top makes a zero, one left below makes a vertical asymptote, and one on both lines cancels to a hole.',
    ends: 'Far out only the leading terms count: bottom degree higher gives y = 0, equal degrees the ratio of the leading coefficients, one more on top a slant line.'
  };
  var CUE = { zeros: 'Drag a pin along the ruler', rational: 'Drag a pin along the ruler', ends: 'Drag the zoom knob' };
  var COLORS = 5;

  function explore(host, data){
    var K = window.LevlKit2, id = 'pr' + (++uid2);
    var pre = (data.presets || []).filter(function(p){ return PR.PRESETS[p.id] && TABS[p.tab]; });
    var ids = { zeros: [], rational: [], ends: [] };
    pre.forEach(function(p){ ids[p.tab].push(p.id); });
    Object.keys(ids).forEach(function(t){ if(!ids[t].length) ids[t] = PR.PRESET_ORDER.filter(function(k){ return PR.TAB_OF[k] === t; }); });
    var S = { tab: 'zeros', mode: 'explore', id: {}, spec: {}, cur: { zeros: 0, rational: 0 }, open: false, zoom: 0, drag: -1, seen: { zeros: {}, rational: {} }, took: false, next: {} };
    var G = null, LS = null, BOX = [], Yfix = null, anim = null, Yanim = null;
    function load(tab, pid){
      S.id[tab] = pid; var sp = PR.clone(PR.PRESETS[pid].spec);
      sp.factors.forEach(function(f, i){ f.c = i % COLORS; });
      S.next[tab] = sp.factors.length; S.spec[tab] = sp; S.cur[tab] = 0;
    }
    Object.keys(ids).forEach(function(t){ load(t, ids[t][0]); });
    function spec(){ return S.spec[S.tab]; }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'pr2');
    var tabs = K.tabs({ label: 'What the tool shows', items: ['zeros', 'rational', 'ends'].map(function(v){ return { value: v, label: TABS[v].label, short: TABS[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'pr2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var sel = el('select', 'pr2-sel'); sel.setAttribute('aria-label', 'Start from');
    var addB = el('button', 'pr2-add', 'Add a factor'); addB.type = 'button';
    sel.addEventListener('change', function(){ hideCue(true); setPreset(sel.value); tourDid('opt'); });
    addB.addEventListener('click', function(){ hideCue(true); addFactor(); });
    function paintSel(){ sel.innerHTML = ids[S.tab].map(function(k){ return '<option value="' + k + '">' + esc(PR.PRESETS[k].name) + '</option>'; }).join(''); sel.value = S.id[S.tab]; }

    var sceneEl = el('div', 'pr2-scene');
    sceneEl.innerHTML = '<svg class="pr2-svg" role="img" aria-label="" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs><filter id="' + id + '-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".16"/></filter><clipPath id="' + id + '-clip"><rect x="0" y="0" width="10" height="10"/></clipPath><linearGradient id="' + id + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pr2s-w0"/><stop offset="1" class="pr2s-w1"/></linearGradient></defs><g class="pr2-dyn"></g><g class="pr2-labs"></g></svg><div class="pr2-formula" aria-hidden="true"></div>';
    stage.appendChild(sceneEl);
    var svg = sceneEl.querySelector('svg'), gD = svg.querySelector('.pr2-dyn'), gL = svg.querySelector('.pr2-labs'), formEl = sceneEl.querySelector('.pr2-formula');
    var layer = K.layer(sceneEl);
    var lines = el('div', 'pr2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'pr2-acts'); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    var leadB = el('button', 'pr2-lead'); leadB.type = 'button'; layer.el.appendChild(leadB);
    leadB.addEventListener('click', function(){ hideCue(true); var sp = S.spec.zeros, old = PR.clone(sp); sp.a = -sp.a; S.cur.zeros = 'lead'; S.took = false; morph(old); tourDid('tap'); });

    /* ---------------------------------------------------- Far ends: zoom */
    function Wz(){ return 6 * Math.pow(10, S.zoom); }
    var player = K.player({ min: 0, max: 2, speed: 0.55, hold: 0,
      labels: { play: 'Zoom out', again: 'Zoom out again', pause: 'Pause', next: 'Zoom out', rest: 'Zoom out' },
      get: function(){ return S.zoom; }, set: function(v){ S.zoom = v; S.took = false; zoomK.value(v); draw(); },
      before: function(){ if(S.zoom >= 2 - 1e-9) S.zoom = 0; return true; },
      onStart: function(){ hideCue(true); tourDid('knob'); },
      onEnd: function(){ S.zoom = 2; zoomK.value(2); draw(); cause.take(TAKE.ends); say(TAKE.ends); } });
    player.el.classList.add('is-sm', 'pr2-zoomplay'); layer.el.appendChild(player.el);
    var zoomK = K.drag(layer, { key: 'apprecalc-poly-rational-zoom', label: 'Zoom out: how far the x-axis reaches, from 6 to 600 on each side', min: 0, max: 2, step: 0.05, value: 0, track: [0, 0, 10, 0],
      valuetext: function(v){ return 'x from −' + Math.round(6 * Math.pow(10, v)) + ' to ' + Math.round(6 * Math.pow(10, v)); },
      tag: function(v){ return 'x to ±' + Math.round(6 * Math.pow(10, v)); }, tagSide: 'up',
      onInput: function(v){ if(player.playing()) player.stop(); S.zoom = v; S.took = false; hideCue(true); tourDid('knob'); draw(); if(v >= 2 - 1e-9){ cause.take(TAKE.ends); say(TAKE.ends); } } });

    /* ---------------------------------------------------- geometry */
    function geo(W, H){
      var g = { W: W, H: H, phone: W < 560 };
      g.paper = [8, 8, W - 8, H - 8];
      var fh = formEl.offsetHeight || 44, fw = formEl.offsetWidth || 200;
      g.fbox = [g.paper[0] + 10, g.paper[1] + 10, g.paper[0] + 10 + fw, g.paper[1] + 10 + fh];
      g.railH = 46;
      g.L = g.paper[0] + (g.phone ? 34 : 44); g.R = g.paper[2] - 14;
      // Far ends: Zoom out sits at the paper's top right unless the formula card reaches it; then under the card (as the
      // sign button is in Zeros and ends)
      g.zoomBelow = S.tab === 'ends' && g.fbox[2] + 10 + ((player && player.el.offsetWidth) || 132) + 10 > g.paper[2];
      g.T = g.fbox[3] + (S.tab === 'zeros' || g.zoomBelow ? 56 : 14); g.B = g.paper[3] - g.railH - 12;
      g.railY = g.paper[3] - g.railH / 2 - 6;
      g.X = S.tab === 'ends' ? [-Wz(), Wz()] : [-6, 6];
      g.sx = function(x){ return g.L + (x - g.X[0]) / (g.X[1] - g.X[0]) * (g.R - g.L); };
      g.ix = function(p){ return g.X[0] + (p - g.L) / (g.R - g.L) * (g.X[1] - g.X[0]); };
      return g;
    }
    function yset(g, Y){ g.Y = Y; g.sy = function(y){ return g.T + (Y[1] - y) / (Y[1] - Y[0]) * (g.B - g.T); }; }
    function niceTop(v){ var st = [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500, 800, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 20000, 50000, 100000]; for(var i = 0; i < st.length; i++) if(v <= st[i]) return st[i]; return st[st.length - 1]; }
    function yAuto(){
      var sp = spec(), R = PR.analyze(sp), f = PR.simple(sp), X = G ? G.X : [-6, 6];
      if(S.tab === 'ends' && R.end.kind === 'slant'){ var m = R.slant.m, b = R.slant.b, top = Math.max(Math.abs(m * X[1] + b), Math.abs(m * X[0] + b)) * 1.3; return [-niceTop(top), niceTop(top)]; }
      var ys = [];
      for(var i = 0; i <= 300; i++){
        var x = X[0] + (X[1] - X[0]) * i / 300, near = R.vas.some(function(v){ return Math.abs(x - v.x) < (X[1] - X[0]) * 0.05; });
        if(near) continue; var y = f(x); if(isFinite(y)) ys.push(Math.abs(y));
      }
      ys.sort(function(p, q){ return p - q; });
      var top;
      if(S.tab === 'zeros'){
        // the scale that shows every turn between the zeros (the ends leave the paper, their arrows and limits stay)
        var xs = sp.factors.map(function(q){ return q.r; }), a0 = Math.min.apply(null, xs), b0 = Math.max.apply(null, xs), TT = PR.turns(sp, a0 - 0.01, b0 + 0.01).filter(function(t){ return t.x > a0 && t.x < b0; });
        top = 0; TT.forEach(function(t){ top = Math.max(top, Math.abs(t.y) * 1.35); });
        if(!TT.length || top < 1e-9){ for(var j = 0; j <= 200; j++){ var yy = Math.abs(f(a0 - 1.4 + (b0 - a0 + 2.8) * j / 200)); if(isFinite(yy)) top = Math.max(top, yy); } }
      } else top = ys.length ? ys[Math.floor(ys.length * (R.end.kind === 'grow' && S.tab === 'ends' ? 0.97 : 0.8))] : 3;
      if(R.end.kind === 'ha' && R.rational) top = Math.max(top, Math.abs(R.end.ha) * 1.8);
      R.holes.forEach(function(h){ top = Math.max(top, Math.abs(h.y) * 1.2); });
      var T0 = niceTop(Math.max(top * 1.15, 3));
      return [-T0, T0];
    }

    /* ---------------------------------------------------- the factor pins (one handle each, on the ruler under the paper) */
    var pins = [];
    function factorAt(i){ return spec().factors[i]; }
    function kindWord(f){ return f.where === 'den' ? 'vertical asymptote' : f.where === 'hole' ? 'hole' : 'zero'; }
    function pinLabel(f){ return 'Factor ' + facT(f, f.where === 'hole' ? 1 : f.m).replace(/[()]/g, '') + ': ' + kindWord(f) + (f.where !== 'hole' && f.m > 1 ? ' of multiplicity ' + f.m : '') + ' at x = ' + mn(PR.n(f.r)) + '. Drag along the x-axis; Enter opens its choices.'; }
    function snap(x){ return clamp(Math.round(x * 2) / 2, -5.5, 5.5); }
    function freeNear(x, me){
      var fs = spec().factors, taken = function(v){ return fs.some(function(f){ return f !== me && f.r === v; }); };
      if(!taken(x)) return x;
      for(var d = 0.5; d <= 11; d += 0.5){ if(x + d <= 5.5 && !taken(x + d)) return x + d; if(x - d >= -5.5 && !taken(x - d)) return x - d; }
      return me.r;
    }
    function buildPins(){
      pins.forEach(function(p){ if(p.el.parentNode) p.el.parentNode.removeChild(p.el); });
      pins = [];
      if(S.tab === 'ends') return;
      spec().factors.forEach(function(f, i){
        var t0 = 0, moved = false;
        var h = K.handle(layer, { key: i === 0 ? 'apprecalc-poly-rational-pin' : null, chip: false, label: pinLabel(f), value: f.r, min: -5.5, max: 5.5, step: 0.5,
          at: function(){ return G ? [G.sx(f.r), G.railY] : null; }, dir: function(){ return 0; },
          pick: function(x){ return G ? freeNear(snap(G.ix(x)), f) : null; },
          keys: function(v, k, sh){ var s = sh ? 2 : 0.5; if(k === 'ArrowRight' || k === 'ArrowUp') return freeNear(clamp(f.r + s, -5.5, 5.5), f); if(k === 'ArrowLeft' || k === 'ArrowDown') return freeNear(clamp(f.r - s, -5.5, 5.5), f); if(k === 'Enter' || k === ' ') return null; return undefined; },
          tag: function(){ return S.drag === spec().factors.indexOf(f) ? 'x = ' + mn(PR.n(f.r)) : ''; }, tagSide: function(){ return 'up'; }, bounds: function(){ return G ? [G.L - 20, 8, G.R + 20, G.H - 8] : null; },
          valuetext: function(){ return pinLabel(f).replace(/\. Drag.*$/, '') + '. ' + cause.text(); },
          onStart: function(){ t0 = now(); moved = false; hideCue(true); S.drag = spec().factors.indexOf(f); S.cur[S.tab] = S.drag; S.took = false; Yfix = G ? G.Y.slice() : null; },
          onInput: function(v){ moved = true; f.r = v; S.cur[S.tab] = spec().factors.indexOf(f); tourDid('pin'); placeAll(); draw(); },
          onEnd: function(){ var i0 = spec().factors.indexOf(f); S.drag = -1; var was = Yfix; Yfix = null; if(!moved && now() - t0 < 600){ openChooser(i0); } rescale(was); placeAll(); draw(); } });
        h.el.style.setProperty('--cink', 'var(--pr2-c' + (f.c + 1) + ')');
        h.el.classList.add('pr2-pin', 'is-' + f.where);
        h.knob.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openChooser(spec().factors.indexOf(f)); } if(e.key === 'Escape' && S.open){ e.preventDefault(); closeChooser(); } });
        h.f = f; pins.push(h);
      });
    }
    function placeAll(){
      if(!G) return;
      pins.forEach(function(h){ h.knob.setAttribute('aria-label', pinLabel(h.f)); h.value(h.f.r); h.place(); });
      zoomK.el.hidden = S.tab !== 'ends';
      if(S.tab === 'ends') zoomK.place([G.L + 24, G.railY, G.R - 24, G.railY]);
      placeChooser();
      // on the paper: "Make 0.5 negative" (it names the number in front) under the formula card (Zeros and ends), Zoom out at the paper's top right (Far ends)
      var k = layer.scale();
      if(S.tab === 'zeros'){ leadB.style.left = (G.fbox[0] * k) + 'px'; leadB.style.top = ((G.fbox[1] + formEl.offsetHeight + 6) * k) + 'px'; }
      if(S.tab === 'ends'){ if(G.zoomBelow){ player.el.style.right = ''; player.el.style.left = (G.fbox[0] * k) + 'px'; player.el.style.top = ((G.fbox[1] + formEl.offsetHeight + 6) * k) + 'px'; } else { player.el.style.left = ''; player.el.style.right = ((G.W - G.paper[2] + 10) * k) + 'px'; player.el.style.top = ((G.paper[1] + 10) * k) + 'px'; } }
    }
    // after a drag the y scale settles to the new function (animated)
    function rescale(was){
      if(!G) return;
      var to = yAuto();
      if(!was || reducedNow() || (Math.abs(was[1] - to[1]) < 1e-9)) { G.Ylock = null; return; }
      Yanim = { from: was, to: to, t0: now(), d: 260 }; tick();
    }

    /* ---------------------------------------------------- the chooser: tap a pin */
    // every choice shows (no "More"): the studio folds long chip rows unless told not to
    var ch = el('div', 'pr2-ch'); ch.setAttribute('role', 'group'); ch.setAttribute('data-ls-allchips', ''); ch.hidden = true; layer.el.appendChild(ch);
    function openChooser(i){ if(i < 0 || S.tab === 'ends') return; S.cur[S.tab] = i; S.open = true; S.took = false; tourDid('tap'); paintChooser(); placeChooser(); draw(); var b = ch.querySelector('button[aria-pressed="true"]') || ch.querySelector('button'); if(b) try{ b.focus({ preventScroll: true }); }catch(e){} }
    function closeChooser(back){ if(!S.open) return; S.open = false; ch.hidden = true; draw(); if(back){ var h = pins[S.cur[S.tab]]; if(h) try{ h.knob.focus({ preventScroll: true }); }catch(e){} } }
    function paintChooser(){
      var f = factorAt(S.cur[S.tab]); if(!f){ ch.hidden = true; return; }
      ch.setAttribute('aria-label', 'Choices for the factor ' + facT(f, 1));
      var b = function(act, txt, on, dis, title){ return '<button type="button" data-act="' + act + '"' + (on != null ? ' aria-pressed="' + !!on + '"' : '') + (dis ? ' disabled' : '') + (title ? ' aria-label="' + esc(title) + '"' : '') + '>' + esc(txt) + '</button>'; };
      var h = '';
      if(S.tab === 'zeros') h = '<span class="pr2-ch-h">Multiplicity</span>' + [1, 2, 3].map(function(m){ return b('m' + m, '×' + m, f.m === m, false, 'Multiplicity ' + m); }).join('');
      else {
        h = '<span class="pr2-ch-h">Factor on</span>' + b('num', 'Top', f.where === 'num') + b('den', 'Bottom', f.where === 'den') + b('hole', 'Both', f.where === 'hole', false, 'Both: top and bottom');
        if(f.where !== 'hole') h += '<span class="pr2-ch-gap"></span>' + [1, 2].map(function(m){ return b('m' + m, '×' + m, f.m === m, false, 'Power ' + m); }).join('');
      }
      h += '<span class="pr2-ch-gap"></span>' + b('del', 'Remove', null, spec().factors.length <= 1) + b('close', '✕', null, false, 'Close the choices');
      ch.innerHTML = h; ch.hidden = false;
    }
    function placeChooser(){
      if(!S.open || !G || S.tab === 'ends'){ ch.hidden = true; return; }
      var f = factorAt(S.cur[S.tab]); if(!f){ ch.hidden = true; return; }
      ch.hidden = false;
      var k = layer.scale(), w = ch.offsetWidth, hh = ch.offsetHeight, x = G.sx(f.r) * k - w / 2;
      x = clamp(x, 8 * k, G.W * k - 8 * k - w);
      ch.style.left = x + 'px'; ch.style.top = ((G.railY - 30) * k - hh) + 'px';
    }
    ch.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b || b.disabled) return;
      var a = b.getAttribute('data-act'), i = S.cur[S.tab], f = factorAt(i), old = PR.clone(spec());
      if(a === 'close'){ closeChooser(true); return; }
      if(a === 'del'){ spec().factors.splice(i, 1); S.cur[S.tab] = 0; S.open = false; ch.hidden = true; buildPins(); morph(old); say('Factor removed. ' + cause.text()); return; }
      if(/^m\d$/.test(a)){ f.m = +a.slice(1); if(S.tab === 'zeros') S.seen.zeros[f.m] = 1; }
      else { f.where = a; if(a === 'hole') f.m = 1; S.seen.rational[a] = 1; }
      S.took = false;
      paintChooser(); placeChooser(); pins.forEach(function(h){ h.el.className = h.el.className.replace(/ is-(num|den|hole)/, ' is-' + h.f.where); });
      morph(old); checkTake();
      var fb = ch.querySelector('[data-act="' + a + '"]'); if(fb) try{ fb.focus({ preventScroll: true }); }catch(x){}
      say(cause.text());
    });
    ch.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ e.preventDefault(); closeChooser(true); } });
    sceneEl.addEventListener('pointerdown', function(e){ if(S.open && !e.target.closest('.pr2-ch') && !e.target.closest('.tk2-knob')) closeChooser(false); });
    function addFactor(){
      var sp = spec(); if(sp.factors.length >= 5) return;
      var old = PR.clone(sp), x = freeNear(0, { r: NaN });
      var f = { r: x, m: 1, where: S.tab === 'rational' ? (sp.factors.some(function(q){ return q.where === 'den'; }) ? 'num' : 'den') : 'num', c: (S.next[S.tab]++) % COLORS };
      sp.factors.push(f); S.cur[S.tab] = sp.factors.length - 1; S.took = false;
      buildPins(); placeAll(); morph(old); say('Added the factor ' + facT(f, 1) + '. ' + cause.text());
    }
    function setPreset(pid){
      if(player.playing()) player.stop();
      var old = PR.clone(spec()); load(S.tab, pid); S.open = false; S.took = false; ch.hidden = true;
      buildPins(); paintSel(); layout(); morph(old);
    }

    /* ---------------------------------------------------- morph: the graph re-hangs when a factor changes */
    function fBlend(){
      var sp = spec(), f1 = PR.simple(sp);
      if(!anim) return f1;
      var s = clamp((now() - anim.t0) / anim.d, 0, 1), e = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2, f0 = anim.f0;
      return function(x){ var a = f0(x), b = f1(x); if(!isFinite(a)) return b; if(!isFinite(b)) return b; return a + (b - a) * e; };
    }
    var raf = 0;
    function tick(){
      if(raf) return;
      raf = requestAnimationFrame(function step(){
        raf = 0; var t = now(), more = false;
        if(anim && t - anim.t0 >= anim.d) anim = null; else if(anim) more = true;
        if(Yanim && t - Yanim.t0 >= Yanim.d){ Yanim = null; } else if(Yanim) more = true;
        draw();
        if(more) raf = requestAnimationFrame(step);
      });
    }
    function morph(old){
      if(stage.hidden){ draw(); return; }
      var was = G ? G.Y.slice() : null;
      if(reducedNow() || !old){ anim = null; flash(); rescale(null); draw(); return; }
      anim = { f0: PR.simple(old), vas0: PR.analyze(old).vas.map(function(v){ return v.x; }), t0: now(), d: 320 };
      var to = yAuto(); if(was && Math.abs(was[1] - to[1]) > 1e-9) Yanim = { from: was, to: to, t0: now(), d: 320 };
      tick();
    }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- labels (placed clear of each other, 4 px apart) */
    var MC = null, MW = {};
    function textW(s, fs, w){ fs = fs || 13; var key = fs + '|' + (w || 800) + '|' + s; if(MW[key]) return MW[key]; if(!MC){ try{ MC = document.createElement('canvas').getContext('2d'); }catch(e){} } var v = String(s).length * fs * 0.62;
      if(MC){ MC.font = (w || 800) + ' ' + fs + 'px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); v = MC.measureText(String(s)).width; } return (MW[key] = v); }
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 5 <= c[0] || c[2] + 5 <= b[0] || b[3] + 5 <= c[1] || c[3] + 5 <= b[1]); }); }
    function inside(b){ return b[0] >= G.paper[0] + 2 && b[1] >= G.paper[1] + 2 && b[2] <= G.paper[2] - 2 && b[3] <= G.paper[3] - 2; }
    // s: a string, or { lim: 'x→2⁻', rest: ' f(x) = ∞' } for limit notation (lim with the approach written under it)
    function lab(o, s, cls, cands, pill, fs){
      fs = fs || 13;
      var isLim = typeof s === 'object', sub = Math.max(11, Math.round(fs * 0.85));
      var tw = isLim ? textW('lim', fs) + textW(s.lim, sub) + textW(s.rest, fs) + 2 : textW(s, fs);
      var w = tw + (pill ? 18 : 6), h = pill ? (isLim ? 30 : 22) : (isLim ? 24 : 16);
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(!inside(b) || hits(b)) continue;
        BOX.push(b);
        var ty = c[1] + fs * 0.35 - (isLim ? 3 : 0), inner = isLim ? 'lim<tspan class="pr2-sub" dy="' + Math.round(sub * 0.55) + '" style="font-size:' + sub + 'px">' + esc(s.lim) + '</tspan><tspan dy="-' + Math.round(sub * 0.55) + '">' + esc(s.rest) + '</tspan>' : esc(s);
        o.push('<g class="pr2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + h + '" rx="11"/>' : '') + '<text class="pr2-lt" x="' + r1(b[0] + (pill ? 9 : 3)) + '" y="' + r1(ty) + '" style="font-size:' + fs + 'px">' + inner + '</text></g>');
        return b;
      }
      return null;
    }
    function limL(at, val, name){ return { lim: 'x→' + at, rest: ' ' + (name || 'f') + '(x) = ' + val }; }
    function infT(s){ return s > 0 ? '∞' : '−∞'; }

    /* ---------------------------------------------------- the formula card (HTML, factors in their colors) */
    function piece(f, m){ var t = PR.lin(f.r); if(m > 1) t = (t === 'x' ? 'x' : t) + '^{' + m + '}'; return '<span class="pr2-fx pr2-c' + (f.c + 1) + (S.tab !== 'ends' && spec().factors.indexOf(f) === S.cur[S.tab] ? ' is-cur' : '') + '">' + tm(t) + '</span>'; }
    function formulaHtml2(sp){
      var top = [], bot = [], fs = (sp.factors || []).slice().sort(function(p, q){ return p.r - q.r; });
      fs.forEach(function(f){ if(f.where === 'hole'){ top.push(piece(f, 1)); bot.push(piece(f, 1)); } else (f.where === 'den' ? bot : top).push(piece(f, f.m)); });
      var a = sp.a, lead = a === 1 && (top.length || bot.length) ? '' : a === -1 && (top.length || bot.length) ? tm('-') : tm(PR.n(a));
      var body = bot.length ? '<span class="pr2-frac"><span class="pr2-num">' + (top.join('') || tm('1')) + '</span><span class="pr2-den">' + bot.join('') + '</span></span>' : top.join('');
      var R = PR.analyze(sp), note;
      if(S.tab === 'zeros') note = 'leading term ' + leadT(R.numC[R.numC.length - 1], R.degN);
      else note = 'top degree ' + R.degN + ', bottom degree ' + R.degD;
      return '<span class="pr2-fl">' + tm('f(x) =') + ' ' + lead + body + '</span><span class="pr2-note">' + esc(note) + '</span>';
    }

    /* ---------------------------------------------------- draw */
    function curvePath(f, a, b, n, g){
      var pts = [], out = [], lo = g.Y[0] - (g.Y[1] - g.Y[0]) * 2, hi = g.Y[1] + (g.Y[1] - g.Y[0]) * 2;
      for(var i = 0; i <= n; i++){
        var x = a + (b - a) * i / n, y = f(x);
        if(!isFinite(y)){ if(pts.length > 1) out.push('M' + pts.join('L')); pts = []; continue; }
        pts.push(r1(g.sx(x)) + ' ' + r1(g.sy(clamp(y, lo, hi))));
      }
      if(pts.length > 1) out.push('M' + pts.join('L'));
      return out.join('');
    }
    function segs(R, a, b){
      var cut = R.vas.map(function(v){ return v.x; }).concat(anim ? anim.vas0 : []).filter(function(x){ return x > a && x < b; }).sort(function(p, q){ return p - q; });
      var e = (b - a) * 1e-4, pts = [a].concat(cut, [b]), out = [];
      for(var i = 0; i < pts.length - 1; i++) out.push([pts[i] + (i ? e : 0), pts[i + 1] - (i < pts.length - 2 ? e : 0)]);
      return out;
    }
    function draw(){
      if(!G) return;
      var sp = spec(), R = PR.analyze(sp), f = fBlend(), o = [], L = [], lo = [];
      var Y = Yanim ? (function(){ var s = clamp((now() - Yanim.t0) / Yanim.d, 0, 1); return [Yanim.from[0] + (Yanim.to[0] - Yanim.from[0]) * s, Yanim.from[1] + (Yanim.to[1] - Yanim.from[1]) * s]; })() : Yfix || yAuto();
      yset(G, Y);
      var fk = S.tab + '|' + PR.tex(sp) + '|' + S.cur[S.tab] + '|' + sp.a; if(formEl.getAttribute('data-k') !== fk){ formEl.innerHTML = formulaHtml2(sp); formEl.setAttribute('data-k', fk); }
      var g = G, X0 = g.X[0], X1 = g.X[1], y0 = g.sy(0), axisIn = 0 >= Y[0] && 0 <= Y[1];
      BOX = [[g.fbox[0] - 2, g.fbox[1] - 2, g.fbox[0] + formEl.offsetWidth + 2, g.fbox[1] + formEl.offsetHeight + 2]];
      // the sheet of graph paper and its grid
      o.push('<rect class="pr2-desk" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
      o.push('<rect class="pr2-paper" x="' + r1(g.paper[0]) + '" y="' + r1(g.paper[1]) + '" width="' + r1(g.paper[2] - g.paper[0]) + '" height="' + r1(g.paper[3] - g.paper[1]) + '" rx="10" filter="url(#' + id + '-sh)"/>');
      var xs = P.ticks(X0, X1, g.phone ? 6 : 12), yt = P.ticks(Y[0], Y[1], Math.max(4, Math.round((g.B - g.T) / 46)));
      o.push('<g class="pr2-grid">' + xs.map(function(v){ return '<line x1="' + r1(g.sx(v)) + '" y1="' + r1(g.T) + '" x2="' + r1(g.sx(v)) + '" y2="' + r1(g.B) + '"/>'; }).join('') + yt.map(function(v){ return '<line x1="' + r1(g.L) + '" y1="' + r1(g.sy(v)) + '" x2="' + r1(g.R) + '" y2="' + r1(g.sy(v)) + '"/>'; }).join('') + '</g>');
      if(axisIn) o.push('<line class="pr2-axis" x1="' + r1(g.L) + '" y1="' + r1(y0) + '" x2="' + r1(g.R) + '" y2="' + r1(y0) + '"/>');
      if(X0 <= 0 && X1 >= 0) o.push('<line class="pr2-axis" x1="' + r1(g.sx(0)) + '" y1="' + r1(g.T) + '" x2="' + r1(g.sx(0)) + '" y2="' + r1(g.B) + '"/>');
      var tkY = axisIn ? clamp(y0 + 15, g.T + 12, g.B - 3) : g.B - 4;
      xs.forEach(function(v){ if(!v || Math.abs(v - X0) < 1e-9 || Math.abs(v - X1) < 1e-9) return; var s = mn(PR.n(v)), x = g.sx(v), bb = [x - textW(s, 11.5, 700) / 2 - 2, tkY - 12, x + textW(s, 11.5, 700) / 2 + 2, tkY + 4]; BOX.push(bb); o.push('<text class="pr2-tk" x="' + r1(x) + '" y="' + r1(tkY) + '" text-anchor="middle">' + s + '</text>'); });
      var tkX = X0 <= 0 && X1 >= 0 ? clamp(g.sx(0) - 5, g.L + 22, g.R) : g.L - 4;
      // the zoom knob's tag (Far ends) keeps the numbers under it hidden
      var zt = S.tab === 'ends' ? (function(){ var zx = g.L + 24 + (g.R - g.L - 48) * S.zoom / 2, tw = textW('x to ±' + Math.round(Wz()), 13, 900) + 22; return [zx - tw / 2 - 6, g.railY - 56, zx + tw / 2 + 6, g.railY - 20]; })() : null;
      var underTag = function(bb){ return zt && !(bb[2] <= zt[0] || zt[2] <= bb[0] || bb[3] <= zt[1] || zt[3] <= bb[1]); };
      yt.forEach(function(v){ if(!v) return; var s = mn(PR.n(v)), y = g.sy(v) + 4; if(y < g.T + 6 || y > g.B - 2) return; var bb = [tkX - textW(s, 11.5, 700) - 2, y - 12, tkX + 2, y + 4]; if(underTag(bb)) return; BOX.push(bb); o.push('<text class="pr2-tk" x="' + r1(tkX) + '" y="' + r1(y) + '" text-anchor="end">' + s + '</text>'); });
      o.push('<g clip-path="url(#' + id + '-clip)">');
      // asymptote lines: horizontal or slant (thin, solid), vertical poles in their factor's color
      if(R.rational && S.tab !== 'zeros'){
        if(R.end.kind === 'ha'){ var hy = g.sy(R.end.ha); o.push('<line class="pr2-ha" x1="' + r1(g.L) + '" y1="' + r1(hy) + '" x2="' + r1(g.R) + '" y2="' + r1(hy) + '"/>'); }
        if(R.slant){ var sl = function(x){ return R.slant.m * x + R.slant.b; }; o.push('<line class="pr2-ha" x1="' + r1(g.sx(X0)) + '" y1="' + r1(g.sy(sl(X0))) + '" x2="' + r1(g.sx(X1)) + '" y2="' + r1(g.sy(sl(X1))) + '"/>'); }
      }
      var colorOf = function(x){ var hit = sp.factors.filter(function(q){ return q.r === x; })[0]; return hit ? 'pr2-c' + (hit.c + 1) : ''; };
      R.vas.forEach(function(v){ if(v.x < X0 || v.x > X1) return; var px = g.sx(v.x); o.push('<line class="pr2-pole ' + colorOf(v.x) + '" x1="' + r1(px) + '" y1="' + r1(g.T) + '" x2="' + r1(px) + '" y2="' + r1(g.B) + '"/>'); });
      // the curve: rising blue, falling orange (Zeros and ends); one ink elsewhere
      var N = Math.max(240, Math.round((g.R - g.L) * 1.2));
      if(S.tab === 'zeros' && !R.rational){
        PR.incPieces(sp, X0, X1).forEach(function(pc){ o.push('<path class="pr2-curve ' + (pc.dir > 0 ? 'is-up' : pc.dir < 0 ? 'is-down' : '') + '" d="' + curvePath(f, pc.a, pc.b, Math.max(8, Math.round(N * (pc.b - pc.a) / (X1 - X0))), g) + '"/>'); });
      } else segs(R, X0, X1).forEach(function(sg){ o.push('<path class="pr2-curve is-one" d="' + curvePath(f, sg[0], sg[1], Math.max(30, Math.round(N * (sg[1] - sg[0]) / (X1 - X0))), g) + '"/>'); });
      o.push('</g>');
      // zeros: a dot in the factor's color on the axis, holes: a ring
      R.zeros.forEach(function(z){ if(z.x < X0 || z.x > X1 || !axisIn) return; var px = g.sx(z.x); o.push('<circle class="pr2-zero ' + colorOf(z.x) + '" cx="' + r1(px) + '" cy="' + r1(y0) + '" r="5.5"/>'); BOX.push([px - 7, y0 - 7, px + 7, y0 + 7]); });
      R.holes.forEach(function(hl){ if(hl.x < X0 || hl.x > X1 || hl.y < Y[0] || hl.y > Y[1]) return; var hx = g.sx(hl.x), hy = g.sy(hl.y); o.push('<circle class="pr2-hole ' + colorOf(hl.x) + '" cx="' + r1(hx) + '" cy="' + r1(hy) + '" r="6"/>'); BOX.push([hx - 8, hy - 8, hx + 8, hy + 8]); });
      // the ruler the pins ride on: plain wood, or the sign strip (Asymptotes and holes)
      var rx0 = g.L, rx1 = g.R, ry0 = g.railY - 15, ry1 = g.railY + 15;
      o.push('<rect class="pr2-rail" x="' + r1(rx0) + '" y="' + r1(ry0) + '" width="' + r1(rx1 - rx0) + '" height="' + r1(ry1 - ry0) + '" rx="8" fill="url(#' + id + '-wood)"/>');
      if(S.tab === 'rational'){
        R.signs.forEach(function(sg){ var a = Math.max(X0, sg.a), b = Math.min(X1, sg.b); if(b <= a) return; var x1 = g.sx(a), x2 = g.sx(b); o.push('<rect class="pr2-sg ' + (sg.s > 0 ? 'is-pos' : 'is-neg') + '" x="' + r1(x1 + 1) + '" y="' + r1(ry0 + 3) + '" width="' + r1(Math.max(1, x2 - x1 - 2)) + '" height="' + r1(ry1 - ry0 - 6) + '" rx="6"/>'); });
      }
      if(S.tab !== 'ends') for(var tx = -5; tx <= 5; tx++) o.push('<line class="pr2-rtk" x1="' + r1(g.sx(tx)) + '" y1="' + r1(ry1 - 6) + '" x2="' + r1(g.sx(tx)) + '" y2="' + r1(ry1 - 1) + '"/>');
      // the current factor: a thin guide from its pin up to the axis while it is being dragged
      if(S.drag > -1 && factorAt(S.drag)){ var gx = g.sx(factorAt(S.drag).r); o.push('<line class="pr2-guide ' + colorOf(factorAt(S.drag).r) + '" x1="' + r1(gx) + '" y1="' + r1(ry0) + '" x2="' + r1(gx) + '" y2="' + r1(axisIn ? y0 : g.B) + '"/>'); }
      // keep labels off the knobs, the chooser and the cue
      pins.forEach(function(h){ var x = g.sx(h.f.r); BOX.push([x - 20, g.railY - 20, x + 20, g.railY + 20]); });
      [leadB, player.el].forEach(function(b){ if(b.hidden || !b.offsetWidth) return; var br = b.getBoundingClientRect(), SR3 = sceneEl.getBoundingClientRect(), k3 = (SR3.width / g.W) || 1; BOX.push([(br.left - SR3.left) / k3 - 3, (br.top - SR3.top) / k3 - 3, (br.right - SR3.left) / k3 + 3, (br.bottom - SR3.top) / k3 + 3]); });
      if(S.tab === 'ends'){ var zx = G.L + 24 + (G.R - G.L - 48) * S.zoom / 2; BOX.push([zx - 22, g.railY - 50, zx + 60, g.railY + 22]); }
      if(S.open && !ch.hidden){ var cr = ch.getBoundingClientRect(), SR = sceneEl.getBoundingClientRect(), kq = (SR.width / g.W) || 1; BOX.push([(cr.left - SR.left) / kq - 3, (cr.top - SR.top) / kq - 3, (cr.right - SR.left) / kq + 3, (cr.bottom - SR.top) / kq + 3]); }
      if(cue.active()){ var cq = layer.el.querySelector('.tk2-cue'); if(cq){ var R0 = cq.getBoundingClientRect(), SR2 = sceneEl.getBoundingClientRect(), k2 = (SR2.width / g.W) || 1; BOX.push([(R0.left - SR2.left) / k2 - 3, (R0.top - SR2.top) / k2 - 3, (R0.right - SR2.left) / k2 + 3, (R0.bottom - SR2.top) / k2 + 3]); } }
      if(S.tab === 'zeros') labelsZeros(o, L, sp, R, f);
      else if(S.tab === 'rational') labelsRational(o, L, sp, R, f);
      else labelsEnds(o, L, sp, R, f);
      gD.innerHTML = o.join('');
      // l[6]: spots tried only after every label has had its own near spots (so a fallback never takes another's place)
      var later = [];
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ if(!lab(lo, l[0], l[1], l[2], !!l[3], l[5]) && l[6]) later.push(l); });
      later.forEach(function(l){ lab(lo, l[0], l[1], l[6], !!l[3], l[5]); });
      gL.innerHTML = lo.join('');
      causeNow(sp, R);
      svg.setAttribute('aria-label', 'Graph of ' + words(PR.tex(sp)) + ' on graph paper. ' + cause.text());
      var cp = svg.querySelector('#' + id + '-clip rect'); cp.setAttribute('x', r1(g.L)); cp.setAttribute('y', r1(g.T)); cp.setAttribute('width', r1(g.R - g.L)); cp.setAttribute('height', r1(g.B - g.T));
    }
    // where the curve leaves the paper at an end: [x, y] in pixels and whether it leaves at the top
    function endExit(f, side){
      var g = G, X0 = g.X[0], X1 = g.X[1], x = side > 0 ? X1 : X0, y = f(x);
      if(isFinite(y) && y <= g.Y[1] && y >= g.Y[0]) return [g.sx(x), g.sy(y), null];
      // walk inward to the edge
      for(var i = 1; i <= 400; i++){ var xx = side > 0 ? X1 - (X1 - X0) * i / 400 : X0 + (X1 - X0) * i / 400, yy = f(xx); if(isFinite(yy) && yy <= g.Y[1] && yy >= g.Y[0]) return [g.sx(xx), yy > 0 ? g.T : g.B, yy > 0]; }
      return [g.sx(x), g.T, true];
    }
    function labelsZeros(o, L, sp, R, f){
      var g = G, cur = S.cur.zeros, y0 = g.sy(0);
      R.zeros.forEach(function(z){
        var fct = sp.factors.filter(function(q){ return q.r === z.x; })[0], isCur = fct && sp.factors.indexOf(fct) === cur, px = g.sx(z.x);
        var t = '×' + z.m + (z.cross ? (z.m === 1 ? ' crosses' : ' crosses, flat') : ' touches');
        var up = !(f(z.x - 0.3) > 0 && f(z.x + 0.3) > 0);   // a touch from above: the label goes under the axis
        L.push([t, 'pr2-c' + (fct ? fct.c + 1 : 0) + (isCur ? ' is-cur' : ''), [[px, y0 + (up ? -27 : 30), 'middle'], [px, y0 + (up ? 30 : -27), 'middle'], [px + 12, y0 - 27, 'start'], [px - 12, y0 - 27, 'end'], [px + 12, y0 + 30, 'start'], [px - 12, y0 + 30, 'end'], [px, y0 + (up ? -52 : 54), 'middle']], isCur, isCur ? 6 : 3]);
      });
      PR.turns(sp, g.X[0], g.X[1]).forEach(function(t){
        if(t.y < g.Y[0] || t.y > g.Y[1]) return; var px = g.sx(t.x), py = g.sy(t.y);
        o.push('<circle class="pr2-turn" cx="' + r1(px) + '" cy="' + r1(py) + '" r="4.5"/>'); BOX.push([px - 6, py - 6, px + 6, py + 6]);
        L.push(['turns', 'is-turn', [[px, py + (t.kind === 'max' ? -20 : 21), 'middle'], [px, py + (t.kind === 'max' ? 21 : -20), 'middle'], [px + 12, py + (t.kind === 'max' ? -16 : 16), 'start'], [px - 12, py + (t.kind === 'max' ? -16 : 16), 'end']], false, 1, 12]);
      });
      // both ends in limit notation, where the graph leaves the paper; when both ends go the same way one label says it
      // for both (lim x→±∞), so the two never fight for the same strip of a narrow paper
      var same = R.end.left === R.end.right, both = { c: [], far: [] };
      [-1, 1].forEach(function(side){
        var e = endExit(f, side), s = side > 0 ? R.end.right : R.end.left, at = side > 0 ? '∞' : '−∞', ex0 = e[0] + (side > 0 ? -12 : 12), an = side > 0 ? 'end' : 'start';
        var yA = s > 0 ? g.T + 20 : g.B - 20, yB = s > 0 ? g.T + 52 : g.B - 52;
        o.push(arrowHead(e[0], s > 0 ? g.T + 2 : g.B - 2, s > 0 ? -1 : 1, 'pr2-endar' + (cur === 'lead' ? ' is-cur' : '')));
        // near where it leaves first, then further in (a phone's narrow paper often has the other end's label or the curve there)
        var cs = [], qx = (g.L + g.R) / 2 + side * (g.R - g.L) / 4, edge = side > 0 ? g.R - 8 : g.L + 8;
        var ys = [yA, yB, s > 0 ? g.T + 84 : g.B - 84, s > 0 ? g.T + 116 : g.B - 116], far = [];
        ys.forEach(function(y){ cs.push([ex0, y, an], [edge, y, an], [qx, y, 'middle']); });
        // the label reads on its own (it names its end), so the middle of the paper will do when its own side is full
        ys.forEach(function(y){ far.push([(g.L + g.R) / 2, y, 'middle']); });
        if(same){ both.c = side > 0 ? cs.concat(both.c) : both.c.concat(cs); both.far = far; return; }
        L.push([limL(at, infT(s)), 'is-end' + (cur === 'lead' ? ' is-cur' : ''), cs, cur === 'lead', cur === 'lead' ? 7 : 4, undefined, far]);
      });
      if(same) L.push([limL('±∞', infT(R.end.right)), 'is-end' + (cur === 'lead' ? ' is-cur' : ''), both.c, cur === 'lead', cur === 'lead' ? 7 : 4, undefined, both.far]);
    }
    function arrowHead(x, y, dir, cls){ return '<path class="' + cls + '" d="M' + r1(x - 6) + ' ' + r1(y - dir * 9) + 'L' + r1(x) + ' ' + r1(y) + 'L' + r1(x + 6) + ' ' + r1(y - dir * 9) + '"/>'; }
    function labelsRational(o, L, sp, R, f){
      var g = G, cur = S.cur.rational, cf = factorAt(cur);
      R.vas.forEach(function(v){
        var fct = sp.factors.filter(function(q){ return q.r === v.x; })[0], isCur = fct === cf, px = g.sx(v.x), c = 'pr2-c' + (fct ? fct.c + 1 : 0);
        [['l', v.left, -1], ['r', v.right, 1]].forEach(function(sd){ var x = px + sd[2] * 9; o.push(arrowHead(x, sd[1] > 0 ? g.T + 4 : g.B - 4, sd[1] > 0 ? -1 : 1, 'pr2-vaar ' + c)); });
        L.push(['x = ' + mn(PR.n(v.x)), c + (isCur ? ' is-cur' : ''), [[px + 8, g.T + 14, 'start'], [px - 8, g.T + 14, 'end'], [px + 8, g.T + 34, 'start'], [px - 8, g.T + 34, 'end']], false, isCur ? 6 : 3]);
        if(isCur){
          var lt = v.left > 0 ? g.T + 58 : g.B - 30, rt = v.right > 0 ? g.T + 58 : g.B - 30;
          L.push([limL(mn(PR.n(v.x)) + '⁻', infT(v.left)), c + ' is-cur', [[px - 14, lt, 'end'], [px - 14, lt + (v.left > 0 ? 32 : -32), 'end'], [px - 14, (g.T + g.B) / 2, 'end']], true, 7]);
          L.push([limL(mn(PR.n(v.x)) + '⁺', infT(v.right)), c + ' is-cur', [[px + 14, rt, 'start'], [px + 14, rt + (v.right > 0 ? 32 : -32), 'start'], [px + 14, (g.T + g.B) / 2, 'start']], true, 7]);
        }
      });
      R.holes.forEach(function(hl){
        var fct = sp.factors.filter(function(q){ return q.r === hl.x; })[0], isCur = fct === cf, hx = g.sx(hl.x), hy = g.sy(hl.y);
        L.push(['hole (' + mn(PR.n(hl.x)) + ', ' + ex(hl.y).replace('≈ ', '') + ')', 'pr2-c' + (fct ? fct.c + 1 : 0) + (isCur ? ' is-cur' : ''), [[hx + 12, hy - 22, 'start'], [hx - 12, hy - 22, 'end'], [hx + 12, hy + 24, 'start'], [hx - 12, hy + 24, 'end'], [hx, hy - 30, 'middle'], [hx, hy + 32, 'middle']], isCur, isCur ? 6 : 3]);
      });
      R.zeros.forEach(function(z){
        var fct = sp.factors.filter(function(q){ return q.r === z.x; })[0], isCur = fct === cf, px = g.sx(z.x), y0 = g.sy(0);
        L.push(['zero', 'pr2-c' + (fct ? fct.c + 1 : 0) + (isCur ? ' is-cur' : ''), [[px, y0 - 24, 'middle'], [px, y0 + 28, 'middle'], [px + 12, y0 - 22, 'start'], [px - 12, y0 - 22, 'end']], false, isCur ? 5 : 2]);
      });
      if(R.rational && R.end.kind === 'ha'){ var hy2 = g.sy(R.end.ha); L.push(['y = ' + exs(R.end.ha), 'is-ha', [[g.R - 8, hy2 - 13, 'end'], [g.R - 8, hy2 + 15, 'end'], [g.L + 30, hy2 - 13, 'start'], [g.L + 30, hy2 + 15, 'start']], false, 2]); }
      if(R.slant){ L.push(['slant y = ' + slantT(R.slant), 'is-ha', [[g.R - 8, g.T + 14, 'end'], [g.L + 30, g.T + 14, 'start']], false, 2]); }
      // the sign strip's own words
      R.signs.forEach(function(sg){ var a = Math.max(g.X[0], sg.a), b = Math.min(g.X[1], sg.b); if(b - a < 0.6) return; var cx = g.sx((a + b) / 2); L.push([sg.s > 0 ? '+' : '−', 'is-sgn', [[cx, g.railY, 'middle']], false, 0, 14]); });
    }
    function slantT(sl){ var m = exs(sl.m), b = sl.b; return (m === '1' ? '' : m === '−1' ? '−' : (m.indexOf('/') > -1 ? '(' + m + ')' : m)) + 'x' + (Math.abs(b) < 1e-12 ? '' : b < 0 ? ' − ' + exs(-b) : ' + ' + exs(b)); }
    function labelsEnds(o, L, sp, R, f){
      var g = G, E = R.end;
      [-1, 1].forEach(function(side){
        var at = side > 0 ? '∞' : '−∞', v = E.kind === 'ha' ? exs(E.ha) : infT(side > 0 ? E.right : E.left), an = side > 0 ? 'end' : 'start', xx = side > 0 ? g.R - 10 : g.L + 10;
        var yE = E.kind === 'ha' ? g.sy(E.ha) : endExit(f, side)[1];
        var cands = E.kind === 'ha' ? [[xx, yE - 30, an], [xx, yE + 32, an], [xx, g.T + 18, an], [xx, g.B - 18, an]] : [[xx, (side > 0 ? E.right : E.left) > 0 ? g.T + 20 : g.B - 20, an], [xx, (side > 0 ? E.right : E.left) > 0 ? g.T + 54 : g.B - 54, an], [xx, (g.T + g.B) / 2, an]];
        L.push([limL(at, v), 'is-end is-cur', cands, true, 7]);
      });
      if(E.kind === 'ha'){ var hy = g.sy(E.ha); L.push(['y = ' + exs(E.ha), 'is-ha', [[(g.L + g.R) / 2, hy - 13, 'middle'], [(g.L + g.R) / 2, hy + 15, 'middle'], [g.L + (g.R - g.L) * 0.3, hy - 13, 'middle']], false, 5]); }
      if(R.slant){ var xm = g.X[1] * 0.35, ym = g.sy(R.slant.m * xm + R.slant.b); L.push(['slant y = ' + slantT(R.slant), 'is-ha', [[g.sx(xm) + 10, ym + (R.slant.m > 0 ? 18 : -16), 'start'], [g.sx(-xm) - 10, g.sy(-R.slant.m * xm + R.slant.b) + (R.slant.m > 0 ? -16 : 18), 'end'], [(g.L + g.R) / 2, g.T + 16, 'middle']], false, 5]); }
      R.vas.forEach(function(v){ if(v.x < g.X[0] || v.x > g.X[1]) return; L.push(['x = ' + mn(PR.n(v.x)), 'pr2-c' + ((sp.factors.filter(function(q){ return q.r === v.x; })[0] || { c: -1 }).c + 1), [[g.sx(v.x) + 8, g.B - 14, 'start'], [g.sx(v.x) - 8, g.B - 14, 'end']], false, 1, 12]); });
    }

    /* ---------------------------------------------------- the cause line */
    function role(f){ return 'f' + (f.c + 1); }
    function causeNow(sp, R){
      if(S.took) return;
      if(S.tab === 'ends'){
        var E = R.end, d = R.degN - R.degD, deg = { t: 'top degree ' + R.degN + ', bottom ' + R.degD, role: 'ink' };
        if(E.kind === 'ha') cause.set([deg, { t: d === 0 ? 'equal degrees' : 'bottom higher', role: 'ink' }, { t: 'y = ' + exs(E.ha), role: 'ha', say: 'horizontal asymptote y = ' + ex(E.ha) }, { t: 'lim x→±∞ f(x) = ' + exs(E.ha), role: 'ha' }]);
        else if(E.kind === 'slant') cause.set([deg, { t: 'one more on top', role: 'ink' }, { t: 'slant y = ' + slantT(R.slant), role: 'ha' }]);
        else cause.set([deg, { t: d + ' more on top', role: 'ink' }, { t: 'no line fits', role: 'ha' }, { t: 'lim x→∞ f(x) = ' + infT(E.right), role: 'ha' }]);
        return;
      }
      var cur = S.cur[S.tab];
      if(S.tab === 'zeros' && cur === 'lead'){
        var lc = R.numC[R.numC.length - 1], n = R.degN;
        cause.set([{ t: 'leading term ' + leadT(lc, n), role: 'ink' }, { t: 'degree ' + n + (n % 2 ? ' (odd)' : ' (even)') + ', a ' + (lc > 0 ? '> 0' : '< 0'), role: 'ink' }, { t: (R.end.left > 0 ? 'up' : 'down') + ' on the left, ' + (R.end.right > 0 ? 'up' : 'down') + ' on the right', role: 'end' }]);
        return;
      }
      var f = factorAt(cur); if(!f){ cause.set([]); return; }
      if(S.tab === 'zeros'){
        cause.set([{ t: facT(f), role: role(f) }, { t: 'zero at x = ' + mn(PR.n(f.r)), role: role(f) }, { t: 'multiplicity ' + f.m + (f.m % 2 ? ': odd' : ': even'), role: f.m % 2 ? 'odd' : 'even' }, { t: f.m % 2 ? (f.m === 1 ? 'crosses' : 'crosses, flattening') : 'touches and turns back', role: f.m % 2 ? 'odd' : 'even' }]);
        return;
      }
      var Rz = R, at = f.r;
      if(f.where === 'hole'){ var hl = Rz.holes.filter(function(h){ return h.x === at; })[0]; cause.set([{ t: facT(f, 1) + ' on both lines', role: role(f) }, { t: 'cancels', role: 'hole' }, { t: hl ? 'hole at (' + mn(PR.n(at)) + ', ' + ex(hl.y).replace('≈ ', '') + ')' : 'hole at x = ' + mn(PR.n(at)), role: 'hole' }]); return; }
      var va = Rz.vas.filter(function(v){ return v.x === at; })[0], z = Rz.zeros.filter(function(q){ return q.x === at; })[0], h2 = Rz.holes.filter(function(q){ return q.x === at; })[0];
      var where = facT(f) + (f.where === 'den' ? ' below' : ' on top');
      if(va) cause.set([{ t: where, role: role(f) }, { t: 'vertical asymptote x = ' + mn(PR.n(at)), role: 'va' }, { t: 'lim x→' + mn(PR.n(at)) + '⁻ f(x) = ' + infT(va.left), role: 'va' }, { t: 'lim x→' + mn(PR.n(at)) + '⁺ f(x) = ' + infT(va.right), role: 'va' }]);
      else if(z) cause.set([{ t: where, role: role(f) }, { t: 'zero at x = ' + mn(PR.n(at)), role: 'zero' }, { t: z.cross ? 'crosses' : 'touches and turns back', role: 'zero' }]);
      else if(h2) cause.set([{ t: where, role: role(f) }, { t: 'another factor cancels it', role: 'hole' }, { t: 'hole at (' + mn(PR.n(at)) + ', ' + ex(h2.y).replace('≈ ', '') + ')', role: 'hole' }]);
      else cause.set([{ t: where, role: role(f) }]);
    }
    // the takeaway, once each multiplicity (or each place for a factor) has been chosen in the chooser
    function checkTake(){
      var seen = S.seen[S.tab]; if(!seen) return;
      var all = S.tab === 'zeros' ? seen[1] && seen[2] && seen[3] : seen.num && seen.den && seen.hole;
      if(all && !seen.done){ seen.done = 1; draw(); S.took = true; cause.take(TAKE[S.tab]); say(TAKE[S.tab]); }
    }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === S.tab) return;
      if(player.playing()) player.stop();
      hideCue(true); S.open = false; ch.hidden = true; anim = null; Yanim = null;
      S.tab = v; S.took = false; chrome(); buildPins(); layout(); flash(); tourDid('tabs');
      say(TABS[v].label + '. ' + cause.text());
    }
    function chrome(){
      head.purpose(PURPOSE[S.tab]); stage.setAttribute('data-tab', S.tab);
      cueO.text = CUE[S.tab];
      opt.innerHTML = ''; opt.appendChild(sel); paintSel();
      if(S.tab !== 'ends'){ addB.textContent = S.tab === 'zeros' ? '+ Zero' : '+ Factor'; addB.setAttribute('aria-label', S.tab === 'zeros' ? 'Add a zero' : 'Add a factor'); opt.appendChild(addB); }
      acts.innerHTML = '';
      leadB.hidden = S.tab !== 'zeros'; player.el.hidden = S.tab !== 'ends';
      paintLead();
    }
    // the button names the number in front (the formula card shows 0.5, never "a"): "Make 0.5 negative"
    function paintLead(){ var a = S.spec.zeros.a, t = 'Make ' + mn(PR.n(a)) + (a > 0 ? ' negative' : ' positive'); if(leadB.textContent !== t) leadB.textContent = t; leadB.setAttribute('aria-label', 'The number in front is ' + mn(PR.n(a)) + '. ' + t + ': flip the sign of every value.'); }
    var drawBase = draw;
    draw = function(){ drawBase(); paintLead(); addB.disabled = spec().factors.length >= 5; };

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var cueO = { key: 'apprecalc-poly-rational', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; if(S.tab === 'ends'){ return [Math.max(110, G.L + 24), G.railY - 22]; } var f = spec().factors[0]; return [clamp(G.sx(f.r), 110, G.W - 110), G.railY - 22]; },
      side: 'above' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-poly-rational', label: 'Show me how', steps: [
      { id: 'pin', text: 'Drag a pin along the ruler: its factor\'s zero (or asymptote, or hole) moves with it, and the graph re-hangs.', target: function(){ return pins[0] ? pins[0].el.querySelector('.tk2-dot') : sceneEl; } },
      { id: 'tap', text: 'Tap a pin for its choices: the multiplicity here; on the next tab, whether its factor is on top, below or both.', target: function(){ return pins[0] ? pins[0].el.querySelector('.tk2-dot') : sceneEl; } },
      { id: 'tabs', text: 'The other tabs: asymptotes and holes, then zoom out to the far ends.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'pr2-ref');
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? tx(data.howItWorks) : '') +
        '<h3>What you see</h3><ul><li><b>Zeros and ends.</b> Each pin on the ruler is a factor, in its own color in the formula. Its zero is the dot of the same color on the axis. Tap a pin for ×1, ×2 or ×3. The graph is blue where it rises and orange where it falls; a small ring marks each turn. The arrows and limits at the two ends follow the leading term in the formula card.</li>' +
        '<li><b>Asymptotes and holes.</b> Tap a pin and choose Top (a zero), Bottom (a vertical asymptote, a colored line with an arrow on each side and both one-sided limits) or Both (it cancels: a ring, the hole). The ruler under the paper is the sign strip: blue where f(x) &gt; 0, orange where f(x) &lt; 0.</li>' +
        '<li><b>Far ends.</b> Drag the zoom knob (or press Zoom out): the x-axis reaches from ±6 to ±600. Near-zero detail shrinks away and the graph lies along its horizontal or slant asymptote, or grows past every line.</li></ul>' +
        '<h3>Keys</h3><ul><li>A pin: arrow keys move it by 0.5 (Shift: 2); Enter opens its choices, Escape closes them.</li><li>The zoom knob: arrow keys.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = sceneEl.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      formEl.innerHTML = formulaHtml2(spec()); formEl.removeAttribute('data-k');
      G = geo(W, H); lastWH = W + 'x' + H;
      yset(G, yAuto());
      placeAll(); draw(); placeAll(); refHtml(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = sceneEl.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(sceneEl); }
    else window.addEventListener('resize', layout);
    function boot(){
      chrome(); buildPins(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; MW = {}; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(player.playing()) player.stop(); tour.stop(); hideCue(false); anim = null; Yanim = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } closeChooser(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); }, pause: function(){ if(player.playing()) player.stop(); },
      // for the sweep only: window.ApPrecalcPolyRational is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, PR: PR, cause: cause, spec: spec,
        set: function(o){
          if(player.playing()) player.stop();
          anim = null; Yanim = null;
          if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
          if(o.id){ load(S.tab, o.id); paintSel(); }
          if(o.spec){ S.spec[S.tab] = o.spec; o.spec.factors.forEach(function(f, i){ if(f.c == null) f.c = i % COLORS; }); }
          if(o.cur != null) S.cur[S.tab] = o.cur;
          if(o.zoom != null){ S.zoom = o.zoom; zoomK.value(o.zoom); }
          S.open = !!o.open; S.took = false; S.drag = -1;
          buildPins(); layout();
          if(S.open){ paintChooser(); placeChooser(); draw(); }
          if(S.tab === 'ends' && S.zoom >= 2 - 1e-9){ S.took = true; cause.take(TAKE.ends); }
        } }
    };
  }

  /* ============================================================ test yourself */
  function texify(p){
    p.text = '<p>' + tx(p.text) + '</p>'; p.solution = p.solution.map(tx);
    p.steps.forEach(function(s){
      s.label = tx(s.label); if(s.hint) s.hint = tx(s.hint);
      if(s.options) s.options = s.options.map(function(o){ return '<span class="pr-opt">' + tx(o) + '</span>'; });
      if(s.why) s.why = s.why.map(tx);
      if(s.cell && s.cell.mistakes) s.cell.mistakes.forEach(function(m){ m.why = tx(m.why); });
    });
    return p;
  }
  // Which features each kind's steps reveal on the figure, and which steps are x-values.
  var REVEAL = {
    zeros: { touch: ['zeros'], pass: ['curve', 'end', 'signs'] },
    rates: { avg: ['zeros'], between: ['curve', 'end', 'signs'] },
    slant: { line: ['end'], va: ['vas'], right: ['curve', 'zeros'], left: ['signs'] },
    end: { right: ['curve'], left: ['end', 'zeros', 'signs'] },
    ha: { ha: ['end'], lim: ['curve', 'vas', 'zeros', 'holes', 'signs'] },
    rzeros: { zero: ['zeros'], sign: ['signs', 'vas'], at: ['holes', 'curve', 'end'] },
    va: { x: ['vas'], right: ['curve', 'end', 'signs'], zero: ['zeros'] },
    hole: { hx: [], hy: ['holes'], va: ['vas', 'curve', 'zeros', 'end', 'signs'] }
  };
  var XSTEP = { touch: 1, zero: 1, x: 1, hx: 1, va: 1 };
  var METHOD2 = {
    yint: 'Put x = 0 into every factor, keep each sign, and multiply by the constant in front.',
    avg: 'Average rate of change on [p, q] = (f(q) − f(p)) / (q − p), the slope of the secant line.',
    between: 'Test one x between the two zeros for the sign; a graph that leaves the axis and comes back must turn once in between.',
    line: 'Divide the numerator by x − p (long or synthetic division). The quotient, without the remainder, is the slant line.'
  };
  var METHOD = {
    deg: 'Add the exponents of every factor; a factor without an exponent counts 1.',
    touch: 'Find the factor with an even exponent. Its zero is where the graph touches and turns back.',
    pass: 'Odd multiplicity crosses; 1 crosses like a line, 3 or more flattens as it crosses.',
    lead: 'Multiply the constant in front by the x-coefficient of each factor (a factor written c − x contributes −1).',
    right: 'Leading term a·xⁿ: for large positive x its sign is the sign of a.',
    left: 'For large negative x, xⁿ is positive when n is even and negative when n is odd; then multiply by the sign of a.',
    compare: 'The degree is the highest power of x on each line.',
    ha: 'Denominator higher: y = 0. Equal: the ratio of the leading coefficients. Numerator higher: none.',
    lim: 'Write the end behavior as lim as x → ∞ of r(x) = the value (or ∞, −∞).',
    zero: 'Cancel common factors first; a zero makes the numerator 0 and the denominator not 0.',
    sign: 'Pick a test value in each interval and find the sign of every factor there.',
    at: 'A factor on both lines cancels: hole. A factor left in the denominator: asymptote.',
    x: 'The denominator is 0 and the numerator is not.',
    hx: 'The hole is where the canceled factor is 0.',
    hy: 'Cancel the common factor, then put the hole\'s x into what is left.',
    va: 'Look for the factor left in the denominator after canceling.'
  };
  function quiz(host, data){
    var cur = null;
    T.drill(host, data, { slug: 'poly-rational', noun: 'drill', typeLabel: 'Problem type',
      types: PR.KINDS.map(function(k){ return { value: k, label: PR.TITLE[k] }; }),
      generate: function(r, ctx, type){ return texify(PR.generate(r, ctx, type)); },
      title: function(p){ return p.title; },
      extra: function(el, p){ cur = figure(el, p); },
      onStep: function(s){ if(cur) cur.reveal(s.key); },
      onTry: function(s, t){ if(!cur) return false; if(t.shown || t.ok) return false; if((XSTEP[s.key] || (cur.p.type === 'slant' && s.key === 'va')) && isFinite(t.value)){ cur.mark({ x: t.value }); return true; } if(s.key === 'hy' && isFinite(t.value)){ cur.mark({ y: t.value, at: cur.p.values.h }); return true; } return false; },
      method: function(s, p){ return (p && p.type === 'slant' && s.key === 'va') ? METHOD.x : (p && p.type === 'va' && s.key === 'zero') ? 'A zero makes the numerator 0 and the denominator not 0.' : METHOD2[s.key] || METHOD[s.key] || ''; }
    });
  }
  function figure(el, p){
    var spec = p.fig || (p.poly ? polySpec(p.poly) : null);
    // each factor its own colour, as in Explore
    if(p.fig) spec = { a: p.fig.a, factors: p.fig.factors.map(function(f, i){ return { r: f.r, m: f.m, where: f.where, c: i }; }) };
    var box = document.createElement('div'); box.className = 'pr-figwrap';
    box.innerHTML = '<p class="pr-formula pr-fig-formula"></p><div class="pr-plotwrap pr-fig-plot"><svg class="pr-svg" role="img"><g class="pr-layer"></g></svg></div>';
    el.appendChild(box);
    var shown = { curve: false, zeros: false, vas: false, holes: false, end: false, signs: false }, marks = [], svg = box.querySelector('svg'), wrap = box.querySelector('.pr-fig-plot');
    var formula = box.querySelector('.pr-fig-formula');
    var m = /<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/.exec(p.text);
    formula.innerHTML = m ? tm(m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), true) : '';
    function draw(){
      if(!spec){ svg.innerHTML = ''; return; }
      var R = spec.analyze ? spec.R : PR.analyze(spec.spec || spec), sp = spec.spec || spec;
      var w = Math.max(260, Math.round(wrap.clientWidth || 420)), h = Math.max(200, Math.round(wrap.clientHeight || 300));
      var G = layout(w, h, yRange(sp, R), { signs: true });
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.querySelector('.pr-layer').innerHTML = scene(G, sp, R, { show: shown, marks: marks });
      var vis = Object.keys(shown).filter(function(k){ return shown[k]; });
      svg.setAttribute('aria-label', vis.length ? 'Graph so far: ' + srText(sp, R) : 'Empty axes: the graph builds as you answer.');
    }
    fitSvg(wrap, svg, draw).now();
    setTimeout(draw, 0);
    return { p: p,
      reveal: function(key){ (REVEAL[p.type][key] || []).forEach(function(k){ shown[k] = true; }); marks = []; if(key === p.steps[p.steps.length - 1].key) Object.keys(shown).forEach(function(k){ shown[k] = true; }); draw(); },
      mark: function(mk){ marks = [mk]; draw(); } };
  }
  // The horizontal-asymptote problems give polynomials by coefficients: a spec-like
  // object the scene can draw (its own fn, no factors).
  function polySpec(poly){
    var ev = function(c, x){ return c.reduce(function(a, k, i){ return a + k * Math.pow(x, i); }, 0); };
    var f = function(x){ return ev(poly.num, x) / ev(poly.den, x); };
    var nd = poly.num.length - 1, k = poly.den.length - 1, lead = poly.num[nd] / poly.den[k];
    var zs = M.roots(function(x){ return ev(poly.num, x); }, -6, 6, 600), ps = M.roots(function(x){ return ev(poly.den, x); }, -6, 6, 600);
    var vas = ps.map(function(x){ var l = f(x - 1e-6), r = f(x + 1e-6); return { x: x, left: l > 0 ? 1 : -1, right: r > 0 ? 1 : -1, k: 1 }; });
    var end = nd < k ? { kind: 'ha', d: nd - k, ha: 0, left: 0, right: 0 } : nd === k ? { kind: 'ha', d: 0, ha: lead, left: lead, right: lead } : { kind: nd === k + 1 ? 'slant' : 'grow', left: (nd - k) % 2 ? -Math.sign(lead) : Math.sign(lead), right: Math.sign(lead) };
    var slant = null; if(nd === k + 1){ var qd = PR.polyDiv(poly.num.slice(), poly.den.slice()); slant = { m: qd.q[1], b: qd.q[0] }; }
    var cuts = zs.concat(ps).sort(function(a, b){ return a - b; }), edges = [-Infinity].concat(cuts, [Infinity]), signs = [];
    for(var i = 0; i < edges.length - 1; i++){ var a = edges[i], b = edges[i + 1], at = !isFinite(a) && !isFinite(b) ? 0 : !isFinite(a) ? b - 1 : !isFinite(b) ? a + 1 : (a + b) / 2; signs.push({ a: a, b: b, s: f(at) > 0 ? 1 : -1, at: at }); }
    var R = { zeros: zs.map(function(x){ return { x: x, m: 1, cross: true }; }), vas: vas, holes: [], end: end, slant: slant, signs: signs, rational: true,
      // what PR.endText reads for the figure's spoken description: without these, a numerator of higher degree threw and the problem could not be finished
      degN: nd, degD: k, d: nd - k, numC: poly.num, denC: poly.den };
    // a stand-in spec that carries its own evaluation (fOf, sOf)
    return { analyze: true, R: R, spec: { a: 1, factors: [], _f: f } };
  }
  function boot(){
    T.mount('poly-rational', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'poly-rational',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcPolyRational = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
