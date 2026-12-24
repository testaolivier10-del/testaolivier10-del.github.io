/* Regression lab (simulator, Premium; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.regressionLab (precalculus/assets/tools/math/regression-lab.js).

   EXPLORE (tools v2, docs/tools-v2-pcalc-regression-lab-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   THE ONE IDEA: a model fits when its residuals look like random scatter; a pattern in them says try another model.
   Tap a model card: the curve bends from the old model to the new one, each residual stretches or shrinks with it, and
   the residual plot below (the same residuals stood on zero) settles into scatter or into runs, which are shaded. The
   situation is drawn beside the graph and follows the prediction knob on the x axis: its size is the model's
   prediction. New data measures the same thing again (other noise; only draws whose residual plot tells the truth).
   Everything on screen is read from the curve drawn. "?" holds the stored constants, the table and how each regression
   works.

   TEST YOURSELF is unchanged: linear, exponential and quadratic regressions with a prediction (the rounded constants
   slip named), a residual and what a residual plot says, linear or exponential from differences and ratios. Record ids
   regression-lab:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Constants & data');
  })();
  if(!T || !M || !M.regressionLab || M.regressionLab.stub || !P) return;
  var RL = M.regressionLab, esc = T.esc;
  function html(t){ return X ? X.html(t) : t; }
  function tex(t){ return X ? X.render(t) : esc(t); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function num(v, d){ return RL.n(v, d == null ? 2 : d).replace(/^-/, '−'); }
  function fix3(v){ return M.fixed(v, 3).replace(/^-/, '−'); }
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }

  T.mount('regression-lab', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'regression-lab',
      explore: function(host){ if(!window.LevlKit2) return; ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcRegressionLab = ex._t; if(!window.LevlStudio || !window.LevlStudio.get()) ex.plain(); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { kit2: function(pane, s){ return ex.kit2(pane, s); } } });
  });

  /* ======================================================= EXPLORE */
  // each situation: its name, the short unit of y and of x, the knob's step, its first model, where the knob starts
  var SIT = {
    crickets: { yu: '°F', xl: 'chirps a minute', step: 1, x: 120 }, stopping: { yu: 'ft', xl: 'mph', step: 1, x: 46 }, box: { yu: 'cm³', xl: 'cm cut', step: 0.05, x: 2.5 },
    caffeine: { yu: 'mg', xl: 'hours', step: 0.1, x: 4 }, practice: { yu: 'points', xl: 'hours', step: 0.5, x: 12 }, daylight: { yu: 'hours', xl: 'month', step: 0.1, x: 6 }
  };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // the shape of each model, as its card's little picture (24 by 16)
  var ICON = { linear: 'M2 14L22 2', quadratic: 'M2 3Q12 25 22 3', cubic: 'M2 14C8 -8 14 24 22 2', quartic: 'M2 3C5 22 9 13 12 8C15 13 19 22 22 3', exponential: 'M2 14Q17 14 22 1', logarithmic: 'M3 15Q4 4 22 2', sinusoidal: 'M2 8C5 -2 8 -2 12 8S19 18 22 8' };

  function explore(host, data){
    var K = window.LevlKit2, LS = null, G = null, raf = 0;
    var ids = (data.datasets || []).map(function(d){ return d.id; }).filter(function(id){ return RL.DATASETS[id]; });
    if(!ids.length) ids = ['crickets'];
    var S = { id: ids.indexOf('stopping') > -1 ? 'stopping' : ids[0], kind: 'linear', x: 0, seed: null, mode: 'explore', u: 1, from: null };
    var D0 = null, fits = {};
    function D(){ return RL.DATASETS[S.id]; }
    function load(){ D0 = S.seed == null ? RL.data(S.id) : RL.fresh(S.id, S.seed); fits = {}; }
    function fitOf(k){ return k in fits ? fits[k] : (fits[k] = RL.fit(k, D0.xs, D0.ys)); }
    function range(){ var a = Math.min.apply(null, D0.xs), b = Math.max.apply(null, D0.xs), p = (b - a) * 0.05; return [Math.max(S.id === 'box' || S.id === 'practice' ? 0.02 : -1e9, a - p), b + p]; }
    /* the curve on screen: between two models while it bends from one to the other */
    function val(f, x){ var v = f(x), lo = G ? G.y[0] : -1e6, hi = G ? G.y[1] : 1e6, sp = hi - lo; return isFinite(v) ? clamp(v, lo - sp * 2, hi + sp * 2) : lo - sp * 2; }
    function drawn(x){ var b = fitOf(S.kind).f; if(S.u >= 1 || !S.from) return b(x); return val(S.from, x) * (1 - S.u) + val(b, x) * S.u; }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'rl2');
    var head = K.head({ purpose: 'A model fits when its residuals look like random scatter.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'rl2-opt'), sel = el('select', 'rl2-sel'), again = el('button', 'tk2-btn is-sm rl2-new', 'New data');
    sel.setAttribute('aria-label', 'Data'); again.type = 'button'; again.setAttribute('aria-label', 'New data: measure the same thing again');
    ids.forEach(function(id){ var o = document.createElement('option'); o.value = id; o.textContent = RL.DATASETS[id].name; sel.appendChild(o); });
    sel.value = S.id;
    sel.addEventListener('change', function(){ S.id = sel.value; S.seed = null; S.kind = 'linear'; touch('data'); start(); });
    again.addEventListener('click', function(){ S.seed = (D0.seed || Math.floor(Math.random() * 9000) + 1000) + 1 + Math.floor(Math.random() * 40); touch('data'); start(true); say('New data. ' + words()); });
    opt.appendChild(sel); opt.appendChild(again); head.el.insertBefore(opt, head.how); stage.appendChild(head.el);
    var scene = el('div', 'rl2-scene');
    scene.innerHTML = '<svg class="rl2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs><clipPath id="rl2-clip"><rect/></clipPath><clipPath id="rl2-body"><path/></clipPath><linearGradient id="rl2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl2-s0"/><stop offset="1" class="rl2-s1"/></linearGradient><linearGradient id="rl2-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14233F"/><stop offset="1" stop-color="#3B5B7C"/></linearGradient></defs><g class="rl2-static"></g><g class="rl2-story"></g><g class="rl2-dyn"></g><g class="rl2-labs"></g></svg><div class="rl2-models" data-ls-allchips role="group" aria-label="Model"></div><div class="rl2-eq" data-ls-text="keep" aria-live="off"></div>';
    stage.appendChild(scene);
    var svg = scene.querySelector('svg'), gS = svg.querySelector('.rl2-static'), gP = svg.querySelector('.rl2-story'), gD = svg.querySelector('.rl2-dyn'), gL = svg.querySelector('.rl2-labs'), models = scene.querySelector('.rl2-models'), eq = scene.querySelector('.rl2-eq');
    var layer = K.layer(scene), cause = K.cause({ label: 'Does this model fit?' }), lines = el('div', 'rl2-lines'); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    models.innerHTML = RL.MORDER.map(function(k){ return '<button type="button" class="rl2-m" data-k="' + k + '" aria-pressed="false"><svg viewBox="0 0 24 16" aria-hidden="true"><path d="' + ICON[k] + '"/></svg><span>' + esc(RL.MODELS[k].name) + '</span></button>'; }).join('');
    models.addEventListener('click', function(e){ var b = e.target.closest('.rl2-m'); if(!b || b.disabled) return; touch('model'); pick(b.getAttribute('data-k')); });

    /* ---------------------------------------------------- text sizes and labels */
    var MC = null, MW = {};
    function textW(s, fs){ var k = fs + '|' + s; if(MW[k]) return MW[k]; if(!MC) MC = document.createElement('canvas').getContext('2d'); MC.font = '800 ' + fs + 'px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); return (MW[k] = MC.measureText(String(s)).width); }
    function pill(x, y, s, cls, an, fs){ fs = fs || G.fs; var w = textW(s, fs) + 16, x0 = clamp(an === 'end' ? x - w : an === 'start' ? x : x - w / 2, 6, G.W - w - 6); return '<g class="rl2-lab ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - (fs + 10) / 2) + '" width="' + r1(w) + '" height="' + (fs + 10) + '" rx="' + (fs + 10) / 2 + '"/><text x="' + r1(x0 + w / 2) + '" y="' + r1(y + fs * 0.36) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(s) + '</text></g>'; }

    /* ---------------------------------------------------- geometry: the models on top, the situation, the graph over its residuals */
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 700 }, st = g.wide ? 62 : 98; g.fs = g.wide ? 13 : 12; g.strip = st;
      if(g.wide){ g.story = [10, st, Math.round(clamp(W * 0.27, 190, 330)), H - 10]; g.paper = [g.story[2] + 10, st, W - 10, H - 10]; }
      else { g.story = [8, st, W - 8, st + Math.round(clamp(H * 0.2, 104, 150))]; g.paper = [8, g.story[3] + 8, W - 8, H - 8]; }
      var p = g.paper, ph = p[3] - p[1];
      g.L = p[0] + (g.wide ? 56 : 46); g.R = p[2] - 14; g.T = p[1] + (g.wide ? 40 : 34);
      g.RB = p[3] - 10; var rh = Math.round(ph * (g.wide ? 0.27 : 0.25)); g.RT = g.RB - rh; g.B = g.RT - (g.wide ? 74 : 70);
      var x = range(), ys = D0.ys, lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pd = (hi - lo) * 0.13;
      g.x = x; g.y = [lo >= 0 && lo - pd < 0 ? 0 : lo - pd, hi + pd];
      g.sx = function(v){ return g.L + (v - x[0]) / (x[1] - x[0]) * (g.R - g.L); }; g.ix = function(q){ return x[0] + (q - g.L) / (g.R - g.L) * (x[1] - x[0]); };
      g.sy = function(v){ return g.T + (g.y[1] - v) / (g.y[1] - g.y[0]) * (g.B - g.T); };
      return g;
    }

    /* the prediction knob, on the x axis of the graph */
    function snap(v){ var k = SIT[S.id].step, r = range(), a = Math.ceil(r[0] / k - 1e-9) * k, b = Math.floor(r[1] / k + 1e-9) * k; return +clamp(Math.round(v / k) * k, a, b).toFixed(4); }
    var xK = K.handle(layer, { key: 'apprecalc-regression-lab-x', quiet: true, label: 'Predict at this x: drag along the axis.', value: 0, min: -1e6, max: 1e6, step: 0.05,
      at: function(){ return G ? [G.sx(S.x), G.B] : null; }, dir: function(){ return 0; }, pick: function(x){ return snap(G.ix(x)); },
      keys: function(v, k, sh){ var s = SIT[S.id].step * (sh ? 10 : 1), r = range(); if(k === 'ArrowRight' || k === 'ArrowUp') return snap(S.x + s); if(k === 'ArrowLeft' || k === 'ArrowDown') return snap(S.x - s); if(k === 'Home') return snap(r[0]); if(k === 'End') return snap(r[1]); return null; },
      valuetext: function(){ return 'x = ' + num(S.x) + ' ' + SIT[S.id].xl + ', the model predicts ' + fix3(drawn(S.x)) + ' ' + SIT[S.id].yu; },
      onStart: function(){ touch('x'); }, onInput: function(v){ S.x = v; xK.place(); touch('x'); draw(); refSoon(); } });

    /* ---------------------------------------------------- the paper: grid, numbers, points, the zero line */
    function drawStatic(){
      var g = G, o = [], xt = S.id === 'daylight' ? [2, 4, 6, 8, 10, 12] : P.ticks(g.x[0], g.x[1], g.wide ? 8 : 5), yt = P.ticks(g.y[0], g.y[1], g.wide ? 5 : 4), box = function(R, c){ return '<rect class="rl2-csh" x="' + (R[0] + 1) + '" y="' + (R[1] + 3) + '" width="' + (R[2] - R[0]) + '" height="' + (R[3] - R[1]) + '" rx="12"/><rect class="rl2-card ' + c + '" x="' + R[0] + '" y="' + R[1] + '" width="' + (R[2] - R[0]) + '" height="' + (R[3] - R[1]) + '" rx="12"/>'; };
      var falls = D0.ys[0] > (g.y[0] + g.y[1]) / 2;   // the y name keeps clear of the first points
      o.push(box(g.paper, 'is-paper'));
      xt.forEach(function(v){ var q = r1(g.sx(v)); o.push('<path class="rl2-grid" d="M' + q + ' ' + r1(g.T) + 'V' + r1(g.B) + 'M' + q + ' ' + r1(g.RT) + 'V' + r1(g.RB) + '"/><text class="rl2-tk" x="' + q + '" y="' + r1(g.B + 26) + '" text-anchor="middle">' + num(v) + '</text>'); });
      yt.forEach(function(v){ var q = r1(g.sy(v)); o.push('<path class="rl2-grid" d="M' + r1(g.L) + ' ' + q + 'H' + r1(g.R) + '"/><text class="rl2-tk is-y" data-y="' + q + '" x="' + r1(g.L - 7) + '" y="' + r1(q + 4) + '" text-anchor="end">' + num(v) + '</text>'); });
      o.push('<path class="rl2-axis" d="M' + r1(g.L) + ' ' + r1(g.T) + 'V' + r1(g.B) + 'H' + r1(g.R) + 'M' + r1(g.L) + ' ' + r1(g.RT) + 'V' + r1(g.RB) + '"/><path class="rl2-zero" d="M' + r1(g.L) + ' ' + r1((g.RT + g.RB) / 2) + 'H' + r1(g.R) + '"/>');
      o.push('<text class="rl2-tk" x="' + r1(g.L - 7) + '" y="' + r1((g.RT + g.RB) / 2 + 4) + '" text-anchor="end">0</text><text class="rl2-axl" x="' + r1(g.L) + '" y="' + r1(g.RT - 12) + '">Residuals</text>');
      o.push('<text class="rl2-axl" x="' + r1(g.R) + '" y="' + r1(g.B + 42) + '" text-anchor="end">' + esc(D().x) + '</text><text class="rl2-axl" x="' + r1(falls ? g.R : g.L + 8) + '" y="' + r1(g.T + 12) + '"' + (falls ? ' text-anchor="end"' : '') + '>' + esc(D().y) + '</text>');
      gS.innerHTML = o.join('');
      var c = svg.querySelector('#rl2-clip rect'); c.setAttribute('x', r1(g.L)); c.setAttribute('y', r1(g.T)); c.setAttribute('width', r1(g.R - g.L)); c.setAttribute('height', r1(g.B - g.T));
      models.style.height = (g.strip - 14) + 'px';
      eq.style.left = (g.wide ? g.L : g.paper[0] + 10) + 'px'; eq.style.width = (g.wide ? g.R - g.L : g.paper[2] - g.paper[0] - 20) + 'px'; eq.style.top = (g.paper[1] + 7) + 'px';
    }

    /* ---------------------------------------------------- one frame, read from the curve drawn */
    function residuals(){ return D0.xs.map(function(x, i){ return D0.ys[i] - drawn(x); }); }
    /* runs of residuals on one side of zero, in order of x */
    function runs(res){ var out = []; res.forEach(function(e, i){ var s = e >= 0 ? 1 : -1, l = out[out.length - 1]; if(l && l.s === s) l.b = i; else out.push({ s: s, a: i, b: i }); }); return out; }
    function verdict(){ var F = fitOf(S.kind), p = RL.pattern(D0.xs, F.res), best = RL.simplest(S.id, D0.xs, D0.ys); return { pattern: p.pattern, runs: runs(F.res), simpler: !p.pattern && best && RL.MODELS[best].letters.length < RL.MODELS[S.kind].letters.length ? best : null }; }
    function draw(){
      if(!G || !D0) return;
      var g = G, o = [], res = residuals(), set = S.u >= 1, V = set ? verdict() : null, mid = (g.RT + g.RB) / 2, top = Math.max.apply(null, res.map(Math.abs)) || 1;
      // the residual plot keeps the scale of the larger of the two fits while the curve bends, then settles
      var m = top * 1.18, ry = function(e){ return mid - e / m * (g.RB - g.RT) / 2; };
      if(V && V.pattern) V.runs.forEach(function(q){ if(q.b === q.a) return; var pts = []; for(var i = q.a; i <= q.b; i++) pts.push(r1(g.sx(D0.xs[i])) + ' ' + r1(ry(res[i]))); o.push('<path class="rl2-run ' + (q.s > 0 ? 'is-pos' : 'is-neg') + '" d="M' + r1(g.sx(D0.xs[q.a])) + ' ' + r1(mid) + 'L' + pts.join('L') + 'L' + r1(g.sx(D0.xs[q.b])) + ' ' + r1(mid) + 'Z"/>'); });
      o.push('<g clip-path="url(#rl2-clip)">');
      D0.xs.forEach(function(x, i){ o.push('<path class="rl2-stem ' + (res[i] >= 0 ? 'is-pos' : 'is-neg') + '" d="M' + r1(g.sx(x)) + ' ' + r1(g.sy(D0.ys[i])) + 'V' + r1(g.sy(val(drawn, x))) + '"/>'); });
      var pts = []; for(var i = 0; i <= 160; i++){ var x = g.x[0] + (g.x[1] - g.x[0]) * i / 160; pts.push(r1(g.sx(x)) + ' ' + r1(g.sy(val(drawn, x)))); }
      o.push('<path class="rl2-curve" d="M' + pts.join('L') + '"/></g>');
      var px = r1(g.sx(S.x)), pv = drawn(S.x), py = clamp(g.sy(pv), g.T, g.B);
      o.push('<path class="rl2-pline" d="M' + px + ' ' + r1(g.B) + 'V' + r1(py) + 'H' + r1(g.L) + '"/>');
      D0.xs.forEach(function(x, i){ o.push('<circle class="rl2-pt" cx="' + r1(g.sx(x)) + '" cy="' + r1(g.sy(D0.ys[i])) + '" r="' + (g.wide ? 5.4 : 4.4) + '"/><path class="rl2-stem ' + (res[i] >= 0 ? 'is-pos' : 'is-neg') + '" d="M' + r1(g.sx(x)) + ' ' + r1(mid) + 'V' + r1(ry(res[i])) + '"/><circle class="rl2-rpt ' + (res[i] >= 0 ? 'is-pos' : 'is-neg') + '" cx="' + r1(g.sx(x)) + '" cy="' + r1(ry(res[i])) + '" r="' + (g.wide ? 5 : 4) + '"/>'); });
      o.push('<circle class="rl2-pred" cx="' + px + '" cy="' + r1(py) + '" r="6.5"/>');
      // the residual plot's scale: its largest residual, above and below zero
      [top, -top].forEach(function(e){ o.push('<text class="rl2-tk" x="' + r1(g.L - 7) + '" y="' + r1(ry(e) + 4) + '" text-anchor="end">' + num(e, top < 1 ? 2 : top < 10 ? 1 : 0) + '</text>'); });
      gD.innerHTML = o.join('');
      // a number under the knob steps aside
      gS.querySelectorAll('.is-y').forEach(function(t){ t.style.visibility = +px < g.L + 22 && +t.getAttribute('data-y') > g.B - 24 ? 'hidden' : ''; });
      story(pv);
      var lo = [];
      if(V) lo.push(pill(g.L + textW('Residuals', 12.5) + 10, g.RT - 16, V.pattern ? 'A pattern' : 'No pattern', V.pattern ? 'is-bad' : 'is-good', 'start'));
      gL.innerHTML = lo.join('') + STORYL;
      if(set) eqText(); else if(eq._k){ eq._k = ''; eq.innerHTML = ''; }   // no equation while the curve is between two models
      causeLine(V);
      svg.setAttribute('aria-label', words());
    }
    var eqT = 0;
    function eqText(){ var k = S.kind + D0.ys[0] + G.W; if(eq._k === k) return; eq._k = k; eq.innerHTML = tex(RL.eqTex(S.kind, fitOf(S.kind).k)); eqFit(); clearTimeout(eqT); eqT = setTimeout(eqFit, 200); }
    // sized from its length first (the math font loads on first use, so a measurement alone can be early), then measured
    try{ document.fonts.addEventListener('loadingdone', function(){ eqFit(); }); }catch(e){}
    function eqFit(){ if(!G) return; var n = (eq.querySelector('mrow') || eq).textContent.length, fs = Math.max(10.5, Math.min(G.wide ? 17 : 14, Math.floor(eq.clientWidth / (n * 0.64) * 2) / 2)); eq.style.fontSize = fs + 'px'; while(eq.scrollWidth > eq.clientWidth + 1 && fs > 10.5){ fs -= 0.5; eq.style.fontSize = fs + 'px'; } }
    function lower(k){ return RL.MODELS[k].name.toLowerCase(); }
    function causeLine(V){
      var nm = RL.MODELS[S.kind].name;
      if(!V){ cause.set([{ t: nm, role: 'm' }, { t: 'the curve moves, the residuals follow', role: 'n' }]); return; }
      if(V.pattern){ var q = V.runs, big = q.filter(function(z){ return z.b > z.a; }).length, short = q.length <= 3 ? q.map(function(z){ return z.s > 0 ? 'above' : 'below'; }).join(', ') : 'long runs on one side';
        cause.set([{ t: nm, role: 'm' }, { t: q.length <= 3 ? 'points ' + short : short, role: 'bad' }, { t: 'wrong shape: try another', role: 'bad' }]); }
      else cause.set([{ t: nm, role: 'm' }, { t: 'residuals scatter', role: 'good' }, { t: V.simpler ? 'fits, but ' + lower(V.simpler) + ' is simpler' : 'a good fit', role: V.simpler ? 'n' : 'good' }]);
    }
    function words(){ var V = verdict(); return D().name + ': ' + D0.xs.length + ' points with the ' + lower(S.kind) + ' regression through them. The residuals ' + (V.pattern ? 'show a pattern, so the model has the wrong shape.' : 'show no pattern.') + ' At x = ' + num(S.x) + ' the model predicts ' + fix3(fitOf(S.kind).f(S.x)) + ' ' + SIT[S.id].yu + '.'; }

    /* ---------------------------------------------------- the situation, drawn at the knob's x with the model's prediction */
    var STORYL = '';
    function story(v){
      var R = G.story, x0 = R[0], y0 = R[1], w = R[2] - R[0], h = R[3] - R[1], cx = x0 + w / 2, o = [], L = [], id = S.id, wide = G.wide, bot = R[3], u = SIT[id], i;
      var u0 = clamp((v - G.y[0]) / (G.y[1] - G.y[0]), 0, 1), inTxt = num(S.x) + ' ' + u.xl, outTxt = '≈ ' + fix3(v) + ' ' + u.yu;
      o.push('<rect class="rl2-csh" x="' + (x0 + 1) + '" y="' + (y0 + 3) + '" width="' + w + '" height="' + h + '" rx="12"/><svg x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + h + '"><rect class="rl2-back" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="url(#' + (id === 'crickets' ? 'rl2-night' : 'rl2-sky') + ')"/>');
      var gy = bot - (wide ? h * (id === 'stopping' ? 0.34 : 0.2) : 22);
      function thermo(tx, t0, t1, f, hot){ return '<rect class="rl2-tube" x="' + (tx - 7) + '" y="' + r1(t0) + '" width="14" height="' + r1(t1 - t0) + '" rx="7"/><circle class="rl2-tube" cx="' + tx + '" cy="' + r1(t1) + '" r="13"/><rect class="rl2-merc" x="' + (tx - 3.5) + '" y="' + r1(t1 - (t1 - t0 - 8) * f) + '" width="7" height="' + r1((t1 - t0 - 8) * f) + '" rx="3.5"/><circle class="rl2-merc" cx="' + tx + '" cy="' + r1(t1) + '" r="9"/>' + [0.2, 0.4, 0.6, 0.8, 1].map(function(q){ return '<path class="rl2-mk" d="M' + (tx + 9) + ' ' + r1(t1 - (t1 - t0 - 8) * q) + 'h6"/>'; }).join(''); }
      if(id === 'crickets'){
        o.push('<circle cx="' + r1(x0 + w * 0.8) + '" cy="' + r1(y0 + h * 0.2) + '" r="' + (wide ? 18 : 12) + '" fill="#F6EFD2"/>'); for(i = 0; i < 14; i++) o.push('<circle cx="' + r1(x0 + ((i * 0.618) % 1) * w) + '" cy="' + r1(y0 + ((i * 0.37) % 1) * h * 0.45) + '" r="1.1" fill="#fff" opacity=".8"/>');
        o.push('<path class="rl2-gr" d="M' + x0 + ' ' + r1(gy) + 'q' + r1(w / 4) + ' -10 ' + r1(w / 2) + ' 0t' + r1(w / 2) + ' 0V' + bot + 'H' + x0 + 'Z"/>'); for(i = 0; i < 16; i++){ var bx = x0 + ((i * 0.618 + 0.1) % 1) * w; o.push('<path class="rl2-bl" d="M' + r1(bx) + ' ' + r1(gy + 6) + 'q2 -10 ' + (i % 2 ? 6 : -6) + ' -' + (14 + i % 5 * 3) + '"/>'); }
        var kx = x0 + w * (wide ? 0.4 : 0.36), ky = gy - 4, ks = wide ? 1.35 : 0.85, arcs = Math.round(clamp(S.x / 40, 1, 5));
        o.push('<g transform="translate(' + r1(kx) + ' ' + r1(ky) + ') scale(' + ks + ')"><path class="rl2-leg" d="M-16 -4L-30 -24L-38 2M-4 0L-10 10M10 0L14 10M18 -2L26 9"/><path class="rl2-leg" d="M26 -13Q40 -34 58 -30M25 -14Q34 -38 48 -42"/><ellipse class="rl2-cr" cx="-4" cy="-6" rx="24" ry="8.5"/><path class="rl2-crw" d="M-28 -8Q-6 -20 14 -11Q-4 -4 -28 -8Z"/><circle class="rl2-cr" cx="22" cy="-8" r="8"/><circle cx="25" cy="-10" r="1.8" fill="#fff"/></g>');
        for(i = 0; i < arcs; i++) o.push('<path class="rl2-arc" d="M' + r1(kx - 12 * ks - i * 9 * ks) + ' ' + r1(ky - (32 + i * 4) * ks) + 'q' + r1(-9 * ks) + ' ' + r1(12 * ks) + ' 0 ' + r1(24 * ks) + '"/>');
        o.push(thermo(x0 + w * 0.84, y0 + h * (wide ? 0.36 : 0.3), gy - 4, clamp((v - 40) / 60, 0.03, 1)));
      } else if(id === 'stopping'){
        o.push('<path class="rl2-hill" d="M' + x0 + ' ' + r1(gy - 6) + 'q' + r1(w * 0.25) + ' ' + r1(-h * 0.28) + ' ' + r1(w * 0.5) + ' ' + r1(-h * 0.04) + 't' + r1(w * 0.5) + ' ' + r1(-h * 0.05) + 'V' + bot + 'H' + x0 + 'Z"/><rect class="rl2-road" x="' + x0 + '" y="' + r1(gy - 8) + '" width="' + w + '" height="' + r1(bot - gy + 8) + '"/>');
        if(wide) o.push('<circle class="rl2-sun is-sky" cx="' + r1(x0 + w * 0.76) + '" cy="' + r1(y0 + h * 0.2) + '" r="20"/><path class="rl2-cloud" d="M' + r1(x0 + w * 0.16) + ' ' + r1(y0 + h * 0.3) + 'a13 13 0 0 1 14 -15a17 17 0 0 1 32 2a12 12 0 0 1 8 23h-46a9 9 0 0 1 -8 -10z"/>');
        [0.12, 0.34, 0.62, 0.9].forEach(function(q, n){ var tx = x0 + w * q, th = (wide ? 46 : 24) * (n % 2 ? 0.8 : 1); o.push('<path class="rl2-trunk" d="M' + r1(tx) + ' ' + r1(gy - 6) + 'v' + r1(-th * 0.5) + '"/><ellipse class="rl2-leaf" cx="' + r1(tx) + '" cy="' + r1(gy - 6 - th * 0.75) + '" rx="' + r1(th * 0.34) + '" ry="' + r1(th * 0.45) + '"/>'); });
        // the road from where the brakes went on (left post) to where the car stops: its length is the prediction, 340 ft across
        var a = x0 + 22, e = x0 + w - 22, car = wide ? 78 : 52, stopX = a + (e - a - car) * clamp(v / 340, 0, 1), ry0 = gy + (wide ? 26 : 2), mk = function(q){ return a + (e - a - car) * q / 340; };
        o.push('<path class="rl2-lane" d="M' + x0 + ' ' + r1(wide ? ry0 + 46 : bot - 7) + 'H' + (x0 + w) + '"/><path class="rl2-skid" d="M' + r1(a) + ' ' + r1(ry0) + 'H' + r1(stopX + 12) + 'M' + r1(a) + ' ' + r1(ry0 + 5) + 'H' + r1(stopX + 12) + '"/><path class="rl2-post" d="M' + r1(a) + ' ' + r1(ry0 + 4) + 'v-' + (wide ? 60 : 36) + '"/><path class="rl2-flag" d="M' + r1(a) + ' ' + r1(ry0 - (wide ? 56 : 32)) + 'h22l-5 7l5 7h-22z"/>');
        for(i = 100; i <= 300; i += 100) o.push('<path class="rl2-post is-mark" d="M' + r1(mk(i)) + ' ' + r1(ry0 + 12) + 'v7"/>');
        o.push('<g transform="translate(' + r1(stopX) + ' ' + r1(ry0 + 4) + ') scale(' + car / 62 + ')"><path class="rl2-car" d="M2 -8V-17Q3 -21 9 -22L18 -34Q20 -36 24 -36H41Q45 -36 47 -33L53 -23Q60 -21 60 -15V-8Q60 -5 57 -5H5Q2 -5 2 -8Z"/><path class="rl2-glass" d="M15 -23L22 -32H29V-23ZM32 -23V-32H41L47 -23Z"/><circle class="rl2-tire" cx="15" cy="-5" r="6.5"/><circle class="rl2-tire" cx="47" cy="-5" r="6.5"/><circle class="rl2-hub" cx="15" cy="-5" r="2.6"/><circle class="rl2-hub" cx="47" cy="-5" r="2.6"/><rect x="0" y="-19" width="4" height="5" rx="1" fill="#E23B2E"/></g>');
      } else if(id === 'box'){
        // the folded box to scale: 20 − 2x by 14 − 2x by x, seen from above one corner
        var c = clamp(S.x, 0.05, 6.9), A = 20 - 2 * c, B = 14 - 2 * c, k = Math.min(w / (wide ? 31 : 34), h / (wide ? 22 : 15)) * (wide ? 0.99 : 0.86), ax = 0.87 * k, ay = 0.42 * k, ox = cx - (A - B) * ax / 2, oy = gy + (wide ? -h * 0.06 : 6), q = function(a1, b1, z){ return r1(ox + (a1 - b1) * ax) + ' ' + r1(oy - (a1 + b1) * ay - z * k); };
        o.push('<rect class="rl2-desk" x="' + x0 + '" y="' + r1(bot - h * 0.5) + '" width="' + w + '" height="' + r1(h * 0.5) + '"/><path class="rl2-bsh" d="M' + q(-0.6, -0.6, -0.3) + 'L' + q(A + 0.8, -0.6, -0.3) + 'L' + q(A + 0.8, B, -0.3) + 'L' + q(-0.6, B, -0.3) + 'Z"/>');
        o.push('<path class="rl2-b1" d="M' + q(A, 0, 0) + 'L' + q(A, B, 0) + 'L' + q(A, B, c) + 'L' + q(A, 0, c) + 'Z"/><path class="rl2-b1" d="M' + q(0, B, 0) + 'L' + q(A, B, 0) + 'L' + q(A, B, c) + 'L' + q(0, B, c) + 'Z"/><path class="rl2-b0" d="M' + q(0, 0, 0) + 'L' + q(A, 0, 0) + 'L' + q(A, B, 0) + 'L' + q(0, B, 0) + 'Z"/><path class="rl2-b2" d="M' + q(0, 0, 0) + 'L' + q(A, 0, 0) + 'L' + q(A, 0, c) + 'L' + q(0, 0, c) + 'Z"/><path class="rl2-b3" d="M' + q(0, 0, 0) + 'L' + q(0, B, 0) + 'L' + q(0, B, c) + 'L' + q(0, 0, c) + 'Z"/>');
      } else if(id === 'caffeine'){
        // a body that holds the caffeine: full is 200 mg
        var fh = wide ? h * 0.62 : h * 0.98, s = fh / 100, fx = wide ? cx : x0 + w * 0.42, fy = wide ? y0 + h * 0.25 : y0 + 5, lv = clamp(v / 200, 0, 1);
        var body = 'M' + r1(fx - 9 * s) + ' ' + r1(fy + 24 * s) + 'Q' + r1(fx - 25 * s) + ' ' + r1(fy + 26 * s) + ' ' + r1(fx - 27 * s) + ' ' + r1(fy + 42 * s) + 'L' + r1(fx - 30 * s) + ' ' + r1(fy + 98 * s) + 'H' + r1(fx + 30 * s) + 'L' + r1(fx + 27 * s) + ' ' + r1(fy + 42 * s) + 'Q' + r1(fx + 25 * s) + ' ' + r1(fy + 26 * s) + ' ' + r1(fx + 9 * s) + ' ' + r1(fy + 24 * s) + 'Z';
        svg.querySelector('#rl2-body path').setAttribute('d', body);
        o.push('<rect class="rl2-desk" x="' + x0 + '" y="' + r1(fy + 98 * s) + '" width="' + w + '" height="' + r1(Math.max(0, bot - fy - 98 * s)) + '"/><circle class="rl2-skin" cx="' + r1(fx) + '" cy="' + r1(fy + 12 * s) + '" r="' + r1(12 * s) + '"/><path class="rl2-hair" d="M' + r1(fx - 12.5 * s) + ' ' + r1(fy + 11 * s) + 'A' + r1(12.5 * s) + ' ' + r1(12.5 * s) + ' 0 0 1 ' + r1(fx + 12.5 * s) + ' ' + r1(fy + 11 * s) + 'Q' + r1(fx) + ' ' + r1(fy + 3 * s) + ' ' + r1(fx - 12.5 * s) + ' ' + r1(fy + 11 * s) + 'Z"/><circle cx="' + r1(fx - 4 * s) + '" cy="' + r1(fy + 13 * s) + '" r="' + r1(1.3 * s) + '" fill="#2A1C14"/><circle cx="' + r1(fx + 4 * s) + '" cy="' + r1(fy + 13 * s) + '" r="' + r1(1.3 * s) + '" fill="#2A1C14"/><path class="rl2-shirt" d="' + body + '"/><g clip-path="url(#rl2-body)"><rect class="rl2-caf" x="' + r1(fx - 32 * s) + '" y="' + r1(fy + (98 - 72 * lv) * s) + '" width="' + r1(64 * s) + '" height="' + r1(72 * lv * s + 2) + '"/></g><path class="rl2-line" d="' + body + '"/>');
        var mx = wide ? x0 + w * 0.8 : x0 + w * 0.68, my = fy + 98 * s, cs = wide ? 1 : 0.75;
        o.push('<g transform="translate(' + r1(mx) + ' ' + r1(my) + ') scale(' + cs + ')"><path class="rl2-cup" d="M0 -30H28V-6Q28 0 22 0H6Q0 0 0 -6Z"/><path class="rl2-cuph" d="M28 -24q12 0 12 9t-12 9"/></g>');
      } else if(id === 'practice'){
        var sw = Math.min(w - 36, wide ? 250 : 150), sh = wide ? Math.min(h * 0.42, 190) : h * 0.6, sx = wide ? cx - sw / 2 : x0 + w * 0.5 - sw / 2, sy = wide ? y0 + h * 0.22 : y0 + 6, top = 50, bars = 10, fill = Math.round(clamp(v / top, 0, 1) * 40);
        o.push('<rect class="rl2-desk" x="' + x0 + '" y="' + r1(sy + sh + (wide ? 24 : 9)) + '" width="' + w + '" height="' + r1(bot - sy - sh) + '"/><path class="rl2-stand" d="M' + r1(sx + sw / 2 - 12) + ' ' + r1(sy + sh) + 'h24v' + (wide ? 28 : 12) + 'h-24z"/><rect class="rl2-mon" x="' + r1(sx) + '" y="' + r1(sy) + '" width="' + r1(sw) + '" height="' + r1(sh) + '" rx="8"/><rect class="rl2-scr" x="' + r1(sx + 7) + '" y="' + r1(sy + 7) + '" width="' + r1(sw - 14) + '" height="' + r1(sh - 14) + '" rx="4"/>');
        // the typed text: 50 points fills the screen
        for(i = 0; i < 40; i++){ var cl = i % 10, rw = Math.floor(i / 10), cw = (sw - 30) / 10, ch = (sh - 26) / 4; o.push('<rect class="rl2-word' + (i < fill ? ' is-on' : '') + '" x="' + r1(sx + 15 + cl * cw) + '" y="' + r1(sy + 15 + rw * ch) + '" width="' + r1(cw - 4) + '" height="' + r1(Math.min(ch * 0.55, 11)) + '" rx="2"/>'); }
        if(wide){ var kw = sw * 0.94, kx2 = cx - kw / 2, ky2 = sy + sh + 34; o.push('<rect class="rl2-kbd" x="' + r1(kx2) + '" y="' + r1(ky2) + '" width="' + r1(kw) + '" height="50" rx="7"/>'); for(i = 0; i < 30; i++) o.push('<rect class="rl2-key" x="' + r1(kx2 + 7 + (i % 10) * (kw - 12) / 10) + '" y="' + r1(ky2 + 7 + Math.floor(i / 10) * 13) + '" width="' + r1((kw - 12) / 10 - 3) + '" height="10" rx="2"/>'); }
      } else {
        // a 24 hour dial, noon on top: the bright slice is the daylight
        var rr = Math.min(w * 0.36, h * (wide ? 0.3 : 0.44)), dx = wide ? cx : x0 + w * 0.5, dy = wide ? y0 + h * 0.5 : y0 + h / 2, th = clamp(v, 0.2, 23.8) / 24 * Math.PI, sxx = Math.sin(th) * rr, syy = -Math.cos(th) * rr;
        o.push('<circle class="rl2-dark" cx="' + r1(dx) + '" cy="' + r1(dy) + '" r="' + r1(rr) + '"/><path class="rl2-day" d="M' + r1(dx) + ' ' + r1(dy) + 'L' + r1(dx - sxx) + ' ' + r1(dy + syy) + 'A' + r1(rr) + ' ' + r1(rr) + ' 0 ' + (v > 12 ? 1 : 0) + ' 1 ' + r1(dx + sxx) + ' ' + r1(dy + syy) + 'Z"/><circle class="rl2-ring" cx="' + r1(dx) + '" cy="' + r1(dy) + '" r="' + r1(rr) + '"/>');
        for(i = 0; i < 24; i++){ var ta = i / 24 * Math.PI * 2, r0 = rr - (i % 6 ? 5 : 10); o.push('<path class="rl2-hr" d="M' + r1(dx + Math.sin(ta) * r0) + ' ' + r1(dy - Math.cos(ta) * r0) + 'L' + r1(dx + Math.sin(ta) * rr) + ' ' + r1(dy - Math.cos(ta) * rr) + '"/>'); }
        o.push('<circle class="rl2-sun" cx="' + r1(dx) + '" cy="' + r1(dy - rr * 0.55) + '" r="' + r1(rr * 0.17) + '"/><path class="rl2-moon" transform="translate(' + r1(dx) + ' ' + r1(dy + rr * 0.6) + ') scale(' + r1(rr / 50 * 10) / 10 + ')" d="M4 -8A8 8 0 1 0 8 3A7 7 0 0 1 4 -8Z"/>');
        inTxt = MON[clamp(Math.round(S.x) - 1, 0, 11)]; }
      o.push('</svg>');
      if(wide) L.push(pill(cx, y0 + 20, inTxt, '', 'middle'), pill(cx, bot - 20, outTxt, 'is-v', 'middle'));
      else L.push(pill(x0 + 8, y0 + 18, inTxt, '', 'start'), pill(R[2] - 8, y0 + 18, outTxt, 'is-v', 'end'));
      gP.innerHTML = o.join(''); STORYL = L.join('');
    }

    /* ---------------------------------------------------- changes */
    function paintModels(){ models.querySelectorAll('.rl2-m').forEach(function(b){ var k = b.getAttribute('data-k'), ok = RL.allowed(k, D0.xs, D0.ys); b.setAttribute('aria-pressed', String(k === S.kind)); b.disabled = !ok; b.title = ok ? '' : k === 'logarithmic' ? 'Needs every x above 0' : 'Needs every y above 0'; }); }
    function pick(k){
      if(k === S.kind && S.u >= 1) return;
      var old = fitOf(S.kind).f, u0 = S.u, f0 = S.from, was = u0 >= 1 || !f0 ? old : function(x){ return val(f0, x) * (1 - u0) + val(old, x) * u0; };
      if(raf){ cancelAnimationFrame(raf); raf = 0; }
      S.kind = k; paintModels();
      function end(){ S.u = 1; S.from = null; draw(); refHtml(); say(words()); }
      if(K.reduced()){ end(); fade(); return; }
      S.from = was; var t0 = null;
      raf = requestAnimationFrame(function go(t){ if(t0 == null) t0 = t; var z = Math.min(1, (t - t0) / 620); S.u = z < 1 ? (z < 0.5 ? 2 * z * z : 1 - Math.pow(-2 * z + 2, 2) / 2) : 1; if(z < 1){ draw(); raf = requestAnimationFrame(go); } else { raf = 0; end(); } });
      S.u = 0; draw();
    }
    function fade(){ svg.classList.remove('is-fade'); void svg.getBoundingClientRect(); svg.classList.add('is-fade'); }
    function stop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } S.u = 1; S.from = null; }
    function start(keep){ stop(); load(); if(!RL.allowed(S.kind, D0.xs, D0.ys)) S.kind = 'linear'; if(!keep) S.x = snap(SIT[S.id].x); paintModels(); layout(); fade(); refHtml(); }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var cue = K.cue(layer, { key: 'apprecalc-regression-lab', text: 'Tap another model', side: 'below', at: function(){ if(!G) return [0, 0]; var b = models.querySelector('[data-k="exponential"]').getBoundingClientRect(), s = scene.getBoundingClientRect(), k = s.width / G.W || 1; return [G.wide ? (b.left + b.width / 2 - s.left) / k : G.W * 0.46, G.strip + 26]; } });
    function touch(id){ if(cue.active()) cue.hide(true); if(tour.active()) tour.did(id); }
    var tour = K.tour({ key: 'apprecalc-regression-lab', label: 'Show me how', steps: [
      { id: 'model', text: 'Tap a model. The curve is that regression, and each colored line is a residual: actual minus predicted.', target: function(){ return models; } },
      { id: 'res', text: 'The same residuals stand on zero down here. Long runs on one side mean the model has the wrong shape.', target: function(){ var s = scene.getBoundingClientRect(), k = s.width / G.W || 1; return { left: s.left + G.L * k, right: s.left + G.R * k, top: s.top + G.RT * k, bottom: s.top + G.RB * k, width: (G.R - G.L) * k, height: (G.RB - G.RT) * k }; } },
      { id: 'x', text: 'Drag this along the axis to predict. The picture shows what the model says.', target: function(){ return xK.el.querySelector('.tk2-dot'); } },
      { id: 'data', text: 'Pick another situation, or New data to measure this one again.', target: function(){ return sel; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function startTour(){ if(S.mode !== 'explore') return; if(cue.active()) cue.hide(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'rl2-ref ls-sec'), refT = 0;
    function refSoon(){ clearTimeout(refT); refT = setTimeout(refHtml, 180); }
    function refHtml(){
      var F = fitOf(S.kind), Md = RL.MODELS[S.kind], best = S.kind;
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p><h3 class="ls-title-l">' + esc(Md.name) + ' regression now</h3><p>' + esc(D().story) + '</p><p>' + tex(Md.form) + '</p><table class="ls-tbl rl-ktbl"><thead><tr><th scope="col">Constant</th><th scope="col" class="r">Three decimals</th><th scope="col" class="r">Stored</th></tr></thead><tbody>' +
        F.k.map(function(c, i){ return '<tr><th scope="row"><i>' + Md.letters[i] + '</i></th><td class="r">' + fix3(c) + '</td><td class="r rl-full">' + M.fixed(c, 10).replace(/^-/, '−') + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p>At x = ' + num(S.x) + ' the stored constants give <b>' + fix3(F.f(S.x)) + '</b> ' + esc(SIT[S.id].yu) + '. Sum of squared residuals: <b>' + num(F.sse, 3) + '</b>' + (S.kind === 'exponential' ? ' (ExpReg makes the residuals of ln y smallest, so this is not the smallest possible for y)' : '') + '.</p>' +
        '<h3 class="ls-title-l">Choosing a model</h3><ul><li>Look at the arrangement of the residuals, not their size. A curve, or long runs on one side of zero, means the wrong shape.</li><li>Several models can leave no pattern. More constants bend to fit anything, so prefer the simplest one that fits and that makes sense for the situation.</li><li>The equation on the graph shows three decimals. Predictions use the stored constants.</li></ul>' +
        '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? html(data.howItWorks) : '') +
        '<h3 class="ls-title-l">' + esc(D().name) + ', every point</h3><table class="ls-tbl rl-dtbl"><thead><tr><th scope="col">' + esc(D().x) + '</th><th scope="col" class="r">' + esc(D().y) + '</th><th scope="col" class="r">Predicted</th><th scope="col" class="r">Residual</th></tr></thead><tbody>' +
        D0.xs.map(function(x, i){ return '<tr><td>' + num(x) + '</td><td class="r">' + num(D0.ys[i]) + '</td><td class="r">' + fix3(F.f(x)) + '</td><td class="r ' + (F.res[i] >= 0 ? 'rl-pos' : 'rl-neg') + '">' + fix3(F.res[i]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h3 class="ls-title-l">Keys</h3><ul><li>Models: Tab, then Enter. Prediction knob: arrow keys (Shift: bigger steps), Home and End.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(!e.target.closest('[data-how]')) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(!stage.isConnected || !D0) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); G = geo(W, H); lastWH = W + 'x' + H; eq._k = '';
      drawStatic(); xK.value(S.x); xK.place(); draw(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver) new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) !== lastWH){ stop(); layout(); } }).observe(scene);
    else window.addEventListener('resize', layout);
    function cueShow(){ if(S.mode === 'explore' && G && !tour.active() && cue.show()) cue.place(); }
    function boot(){ start(); setTimeout(function(){ layout(); cueShow(); }, 60); try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ MW = {}; layout(); }); }catch(e){} }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: function(m){ S.mode = m; if(m !== 'explore'){ stop(); if(G) draw(); tour.stop(); if(cue.active()) cue.hide(false); return; } setTimeout(function(){ layout(); cueShow(); }, 40); },
      // for the sweep only (scripts/tools-v2/pcalc-regression-lab-sweep.mjs sets window.LevlToolTest before load)
      _t: { S: S, RL: RL, G: function(){ return G; }, data: function(){ return D0; }, fit: function(){ return fitOf(S.kind); }, verdict: verdict, drawn: drawn, pick: pick,
        set: function(o){ stop(); if(o.id) S.id = o.id; S.seed = o.seed == null ? null : o.seed; S.kind = o.kind || 'linear'; sel.value = S.id; start(); if(o.at != null){ var r = range(); S.x = snap(r[0] + (r[1] - r[0]) * o.at); layout(); refHtml(); } } }
    };
  }

  /* ============================================================ test yourself */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    // a phone's quiz stage is short (the data table sits above the plot): a plot drawn taller than its slot is shrunk to fit and its numbers drop to 7px
    if(W <= 640) return [340, Math.round(Math.max(190, Math.min(260, Hh * 0.36 - 70)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(200, Math.min(280, Hh - 130)))];
    return [w, h];
  }
  function figSpec(p){
    var g = p.fig, sz = figSize(560, 360), xs = g.xs, ys = g.ys;
    if(g.resid){
      var f = function(x){ return g.k[0] * x + g.k[1]; }, res = xs.map(function(x, i){ return ys[i] - f(x); }), m = Math.max.apply(null, res.map(Math.abs)) * 1.3 || 1;
      return { label: 'Residual plot for the linear model, residual against x', width: sz[0], height: sz[1], x: [0, xs[xs.length - 1] + 1], y: [-m, m], xStep: 1, xLabel: 'x', yLabel: 'residual',
        points: xs.map(function(x, i){ return { at: [x, res[i]], cls: 's1' }; }) };
    }
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pd = (hi - lo) * 0.15 || 1, span = xs[xs.length - 1] - xs[0];
    var x1 = g.x0 != null ? Math.max(xs[xs.length - 1], g.x0) + span * 0.08 : xs[xs.length - 1] + span * 0.1;
    var spec = { label: 'Scatter plot of the data in the table', width: sz[0], height: sz[1], x: [Math.min(0, xs[0] - span * 0.08), x1], y: [Math.min(0, lo - pd), hi + pd], xLabel: 'x', yLabel: 'y',
      points: xs.map(function(x, i){ return { at: [x, ys[i]], cls: 's1' }; }) };
    if(g.kind && g.k && g.x0 != null){ var F = RL.fnOf(g.kind, g.k), pv = F(g.x0); if(isFinite(pv)) spec.y[1] = Math.max(spec.y[1], pv + pd); spec.y[0] = Math.min(spec.y[0], pv - pd); }
    return spec;
  }
  var METHOD = {
    a: 'Enter the table in two lists, run the regression the question names, and read the constant. Keep every digit.',
    b: 'Read the constant from the same regression output, every digit.',
    p: 'Use the stored regression equation (Y-VARS on a TI calculator) at the new x. Round only the final answer to three decimals.',
    kind: 'b > 1 is growth by (b − 1) × 100% per step; 0 < b < 1 is decay by (1 − b) × 100%.',
    open: 'The sign of the leading coefficient sets which way a parabola opens.',
    res: 'Residual = actual y − predicted y. Predict with the model at that x first.',
    fit: 'Look at the arrangement of the residuals, not their size: random scatter is good, a curve is not.',
    d: 'Later output minus earlier output.',
    q: 'Later output divided by earlier output.',
    model: 'Over equal input steps: constant differences mean linear, constant ratios mean exponential.'
  };
  function quiz(host, data){
    var fig = null, prob = null;
    T.drill(host, data, { slug: 'regression-lab', noun: 'drill',
      types: RL.KINDS.map(function(k){ return { value: k, label: RL.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: RL.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        prob = p;
        var tb = el.parentNode && el.parentNode.querySelector('.bt-context table');
        if(tb){ var tw = document.createElement('div'); tw.className = 'rl-tabwrap'; tw.appendChild(tb.closest('.bt-table-wrap') || tb); el.appendChild(tw); }
        var box = document.createElement('div'); el.appendChild(box);
        fig = T.markedFigure(box, function(){ return figSpec(p); }, 'rl-figwrap');
      },
      method: function(s){ return METHOD[s.key]; },
      onTry: function(s, t){
        var p = prob, g = p.fig;
        if(!fig) return false;
        // a prediction is a point at x0; once right, the fitted model is drawn through the data
        if(s.key === 'p') return T.tryOn(function(){ return fig; }, { pt: { p: g.x0 } })(s, t);
        if(s.key === 'res'){ var v = p.values; return T.tryOn(function(){ return fig; }, { pt: { res: v.x0 } })(s, t); }
        if((s.key === 'kind' || s.key === 'open') && (t.ok || t.shown)){
          fig.marks.set('model', [{ curve: RL.fnOf(g.kind, g.k), who: 'right', label: 'model' }]); fig.redraw();
          return 'The fitted model is drawn through the data.';
        }
        return false;
      } });
  }
})();
