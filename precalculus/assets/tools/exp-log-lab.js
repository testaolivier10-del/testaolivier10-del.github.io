/* Exponential and log lab (simulator, Unit 2, Premium; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.expLogLab (precalculus/assets/tools/math/exp-log-lab.js); math text ApPrecalcTex.

   EXPLORE (tools v2, docs/tools-v2-pcalc-exp-log-lab-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   Four tabs, one idea each; a tab shows only once its topic is published (data.views, as before):
     1. Add or multiply: two glass jars of coins on a shelf. The step knob walks x along the shelf: the left jar gains
        m coins a step (L(x) = 2 + m x), the right jar is multiplied by b (E(x) = 2 b^x); both count with one coin
        size, shown on the shelf, so a jar never overflows. Quiet knobs set m and b. The graph beside grows step by
        step. "Count the steps" plays 0 to 8 and ends on the takeaway.
     2. Inverse: tracing paper with y = b^x, y = log_b x and the fold line y = x. Drag the point on b^x: its mirror
        swaps the coordinates. "Fold along y = x" folds the paper so the curve lands on the log curve. Base 2, 3, 10.
     3. Log rules: a slide rule (C slides over D, both marked at log10 of each number). Product: C's 1 over u, the
        cursor at v on C reads uv on D. Quotient: v on C under the cursor at u reads u/v under C's 1. Power: k copies
        of log u end to end reach u^k. Brackets show the lengths; the cause line adds them.
     4. Semi-log: a data set; "Straighten" turns the y axis into log10 y (animated); exponential data fall on a line
        whose slope and intercept give b and a; the linear set bends.
   "?" holds how it works, the step table and the keys.

   TEST YOURSELF (the shared drill): seven kinds since tools v2 (table, model, inverse, rules, semilog, forms,
   equations); the figure builds as you answer and a wrong value is drawn dashed. Record ids
   exp-log-lab:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Tables & formulas'); })();
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot;
  if(!T || !M || !M.expLogLab || M.expLogLab.stub || !P) return;
  var EL = M.expLogLab, esc = T.esc;
  function X(){ return window.ApPrecalcTex; }
  function tx(s){ return X() ? X().html(String(s)) : esc(s); }
  function tm(t, d){ return X() ? X().render(t, { display: !!d }) : esc(t); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  function f2(v){ return mn(M.fixed(v, 2)); }
  function f3(v){ return mn(M.fixed(v, 3)); }
  function g3(v){ return mn(String(+M.fixed(v, 3))); }
  var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '.': '.' };
  function logName(b){ var s = g3(b); return /^[\d.]+$/.test(s) && s.length <= 4 ? 'log' + s.replace(/./g, function(c){ return SUB[c]; }) : 'log_b'; }
  var VIEW_NAME = { ratios: 'Ratios', inverse: 'Inverse', rules: 'Rules', semilog: 'Semi-log' };

  /* ------------------------------------------------ a plot frame */
  function frameOf(w, h, xr, yr, o){
    o = o || {};
    var L = o.L || (w < 420 ? 34 : 44), Rr = 12, T0 = 10, B = h - (o.bottom || 24);
    if(o.square){
      // equal scales: shrink one side
      var sx = (w - L - Rr) / (xr[1] - xr[0]), sy = (B - T0) / (yr[1] - yr[0]), s = Math.min(sx, sy);
      var pw = s * (xr[1] - xr[0]), phh = s * (yr[1] - yr[0]); L = L + ((w - L - Rr) - pw) / 2; Rr = w - L - pw; T0 = T0 + ((B - T0) - phh) / 2; B = T0 + phh;
    }
    var G = { w: w, h: h, L: L, R: w - Rr, T: T0, B: B, x: xr, y: yr, phone: w < 420 };
    G.sx = function(v){ return L + (v - xr[0]) / (xr[1] - xr[0]) * (G.R - L); };
    G.sy = function(v){ return T0 + (yr[1] - v) / (yr[1] - yr[0]) * (B - T0); };
    G.ix = function(p){ return xr[0] + (p - L) / (G.R - L) * (xr[1] - xr[0]); };
    G.iy = function(p){ return yr[1] - (p - T0) / (B - T0) * (yr[1] - yr[0]); };
    return G;
  }
  function axes(G, o){
    o = o || {}; var out = [], xt = P.ticks(G.x[0], G.x[1], o.nx || (G.phone ? 5 : 8)), yt = P.ticks(G.y[0], G.y[1], o.ny || (G.phone ? 4 : 6));
    out.push('<rect class="el-bg" x="' + r1(G.L) + '" y="' + r1(G.T) + '" width="' + r1(G.R - G.L) + '" height="' + r1(G.B - G.T) + '" rx="8"/>');
    out.push('<g class="el-grid">' + xt.map(function(v){ return '<line x1="' + r1(G.sx(v)) + '" y1="' + r1(G.T) + '" x2="' + r1(G.sx(v)) + '" y2="' + r1(G.B) + '"/>'; }).join('') + yt.map(function(v){ return '<line x1="' + r1(G.L) + '" y1="' + r1(G.sy(v)) + '" x2="' + r1(G.R) + '" y2="' + r1(G.sy(v)) + '"/>'; }).join('') + '</g>');
    var ax = G.y[0] <= 0 && G.y[1] >= 0 ? G.sy(0) : G.B, ay = G.x[0] <= 0 && G.x[1] >= 0 ? G.sx(0) : G.L;
    out.push('<g class="el-axis"><line x1="' + r1(G.L) + '" y1="' + r1(ax) + '" x2="' + r1(G.R) + '" y2="' + r1(ax) + '"/><line x1="' + r1(ay) + '" y1="' + r1(G.T) + '" x2="' + r1(ay) + '" y2="' + r1(G.B) + '"/></g>');
    out.push('<g class="el-tk">' + xt.filter(function(v){ return v !== 0 || ay === G.L; }).map(function(v){ return '<text x="' + r1(G.sx(v)) + '" y="' + r1(G.B + 15) + '" text-anchor="middle">' + mn(+v.toPrecision(6)) + '</text>'; }).join('') +
      yt.filter(function(v){ return v !== 0 || ax === G.B; }).map(function(v){ return '<text x="' + r1(G.L - 5) + '" y="' + r1(G.sy(v) + 4) + '" text-anchor="end">' + (o.yfmt ? o.yfmt(v) : mn(+v.toPrecision(6))) + '</text>'; }).join('') +
      (o.xLabel ? '<text class="el-axl" x="' + r1(G.R - 2) + '" y="' + r1(G.B - 6) + '" text-anchor="end">' + esc(o.xLabel) + '</text>' : '') +
      (o.yLabel ? '<text class="el-axl" x="' + r1(G.L + 6) + '" y="' + r1(G.T + 14) + '">' + esc(o.yLabel) + '</text>' : '') + '</g>');
    return out.join('');
  }
  function path(G, f, a, b, cls, n){
    var runs = P.sample(f, a, b, G, n || 300);
    return '<path class="' + cls + '" d="' + runs.map(function(rn){ return 'M' + rn.map(function(p){ return r1(G.sx(p[0])) + ' ' + r1(G.sy(p[1])); }).join('L'); }).join('') + '"/>';
  }
  function dot(G, x, y, cls, r){ return x >= G.x[0] && x <= G.x[1] && y >= G.y[0] && y <= G.y[1] ? '<circle class="' + cls + '" cx="' + r1(G.sx(x)) + '" cy="' + r1(G.sy(y)) + '" r="' + (r || 5) + '"/>' : ''; }
  function label(G, x, y, text, cls, anchor, dx, dy){ return '<text class="el-lab ' + (cls || '') + '" x="' + r1(G.sx(x) + (dx || 0)) + '" y="' + r1(G.sy(y) + (dy || 0)) + '" text-anchor="' + (anchor || 'start') + '">' + esc(text) + '</text>'; }
  function niceUp(v){ var p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1e-9)))), ms = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < ms.length; i++) if(v <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function sizeOf(wrap, mw, mh){ return [Math.max(260, Math.round(wrap.clientWidth || mw)), Math.max(200, Math.round(wrap.clientHeight || mh))]; }
  function observe(wrap, fn){ if(window.ResizeObserver){ var t = null, last = ''; new ResizeObserver(function(){ var k = wrap.clientWidth + 'x' + wrap.clientHeight; if(k === last) return; last = k; clearTimeout(t); t = setTimeout(fn, 40); }).observe(wrap); } }


  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-exp-log-lab-brief.md) */
  var NS = 'http://www.w3.org/2000/svg', uid = 0, LOG10 = Math.log10, PI = Math.PI;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function txt(x, y, s, cls, anchor){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + cls + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '.': '·' };
  function sup(v){ return String(v).replace(/./g, function(c){ return SUP[c] || c; }); }
  function sub(v){ return String(v).replace(/./g, function(c){ return SUB[c] || c; }); }
  var TAB = { ratios: { label: 'Add or multiply', short: '+ or ×' }, inverse: { label: 'Inverse', short: 'Inverse' }, rules: { label: 'Log rules', short: 'Rules' }, semilog: { label: 'Semi-log', short: 'Semi-log' } };
  var PURPOSE = { ratios: 'A line adds the same amount each step; an exponential multiplies.', inverse: 'y = log_b x undoes y = bˣ: every point swaps, a mirror in y = x.',
    rules: 'Logs turn multiplying into adding lengths: that is a slide rule.', semilog: 'Exponential data plotted as log₁₀ y against x fall on a line.' };
  var TAKE = { ratios: 'A line adds the same amount each step; an exponential multiplies by the same factor, so with a factor greater than 1 it passes any line in the end.',
    inverse: 'y = log_b x undoes y = bˣ: every point (a, c) becomes (c, a), a mirror in y = x.',
    semilog: 'On a semi-log plot exponential data fall on a line: slope log₁₀ b, intercept log₁₀ a.' };
  var A0 = 2, NSTEP = 8;

  function explore(host, data){
    var K = window.LevlKit2, id = 'el' + (++uid);
    var views = (data.views || []).map(function(v){ return v.id; }).filter(function(v){ return TAB[v]; });
    if(!views.length) views = ['ratios'];
    var sets = (data.datasets || []).map(function(d){ return d.id; }).filter(function(x){ return EL.DATASETS[x]; });
    if(!sets.length) sets = EL.DATASET_ORDER.slice();
    var S = { tab: views[0], mode: 'explore', took: false,
      x: 0, dx: 0, m: 3, b: 1.5,                     // add or multiply (dx: the drawn step, gliding to x)
      ib: 2, px: 2, fold: 0,                         // inverse
      rule: 'product', u: 2, v: 3, kp: 3,            // log rules
      set: sets[0], logy: 0 };                       // semi-log (logy: 0 linear axis, 1 log axis, between while it moves)
    var G = null, LS = null, raf = 0, BOX = [];

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'el2');
    var tabs = views.length > 1 ? K.tabs({ label: 'What the lab shows', items: views.map(function(v){ return { value: v, label: TAB[v].label, short: TAB[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } }) : null;
    if(tabs) stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'el2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var scene = el('div', 'el2-scene');
    scene.innerHTML = '<svg class="el2-bg" aria-hidden="true" xmlns="' + NS + '"><defs></defs><g class="el2-static"></g></svg>' +
      '<svg class="el2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><g class="el2-dyn"></g><g class="el2-labs"></g></svg>';
    stage.appendChild(scene);
    var svgB = scene.querySelector('.el2-bg'), svg = scene.querySelector('.el2-svg'), defs = svgB.querySelector('defs'), gS = svgB.querySelector('.el2-static'), gD = svg.querySelector('.el2-dyn'), gL = svg.querySelector('.el2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'el2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'el2-acts'); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- options beside "Show me how" (one per tab, where the tab has one) */
    function seg(label, items, val, on){
      var g = el('div', 'el2-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
      g.innerHTML = '<span class="el2-seg-k" aria-hidden="true">' + esc(label) + '</span>' + items.map(function(it){ return '<button type="button" data-v="' + it[0] + '" aria-pressed="' + (String(it[0]) === String(val)) + '">' + esc(it[1]) + '</button>'; }).join('');
      g.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; g.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); on(b.getAttribute('data-v')); });
      return g;
    }
    var baseSeg = seg('Base', [[2, '2'], [3, '3'], [10, '10']], S.ib, function(v){ S.ib = +v; S.px = clamp(S.px, pxMin(), pxMax()); S.fold = 0; fold.reset(); S.took = false; drawStatic(); placeAll(); draw(); flash(); hideCue(true); });
    var ruleSeg = seg('Rule', [['product', 'product'], ['quotient', 'quotient'], ['power', 'power']], S.rule, function(v){ S.rule = v; if(v === 'quotient' && S.u < 2){ S.u = 6; S.v = 2; } chrome(); S.took = false; fitRule(); placeAll(); draw(); flash(); hideCue(true); tourDid('opt'); });
    var setSel = el('select', 'el2-sel'); setSel.setAttribute('aria-label', 'Data set');
    sets.forEach(function(k){ var o = document.createElement('option'); o.value = k; o.textContent = EL.DATASETS[k].name; setSel.appendChild(o); });
    setSel.addEventListener('change', function(){ S.set = setSel.value; S.took = false; drawStatic(); draw(); flash(); hideCue(true); tourDid('opt'); });

    /* ---------------------------------------------------- the players (one per tab that plays) */
    var steps = K.player({ min: 0, max: NSTEP, speed: 1.6, hold: 0.35,
      labels: { play: 'Count the steps', again: 'Count again', pause: 'Pause', next: 'Next step', rest: 'To step 8' },
      get: function(){ return S.dx; }, set: function(v){ S.dx = v; S.x = Math.round(v); stepK.value(S.x); draw(); },
      stops: function(){ var o = []; for(var i = 1; i < NSTEP; i++) o.push(i); return o; },
      onStart: function(){ hideCue(true); tourDid('play'); },
      onEnd: function(){ S.x = S.dx = NSTEP; stepK.value(NSTEP); S.took = true; draw(); cause.take(TAKE.ratios); say(TAKE.ratios); } });
    var fold = K.player({ min: 0, max: 1, speed: 1 / 1.3, hold: 0.4,
      labels: { play: 'Fold along y = x', again: 'Fold again', pause: 'Pause', next: 'Finish the fold', rest: 'Finish the fold' },
      get: function(){ return S.fold; }, set: function(v){ S.fold = v; draw(); },
      stops: function(){ return [0.5]; },
      onStart: function(){ hideCue(true); tourDid('play'); },
      onEnd: function(){ S.fold = 1; S.took = true; draw(); cause.take(TAKE.inverse); say(TAKE.inverse); } });
    var straight = el('button', 'tk2-play is-sm el2-straight'); straight.type = 'button';
    function paintStraight(){ var on = S.logy > 0.5; straight.setAttribute('aria-pressed', String(on)); straight.innerHTML = '<span>' + (on ? 'Back to y against x' : 'Straighten: plot log₁₀ y') + '</span>'; }
    straight.addEventListener('click', function(){ hideCue(true); tourDid('play'); morphLog(S.logy > 0.5 ? 0 : 1); });
    [steps.el, fold.el].forEach(function(b){ b.classList.add('is-sm'); });

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var g = { W: W, H: H, wide: W / H >= 1.15 && W >= 600 };
      if(S.tab === 'ratios'){
        if(g.wide){ g.jx0 = 16; g.jx1 = Math.round(W * 0.46); g.jt = 20; g.jb = H - 36; g.px0 = g.jx1 + 58; g.px1 = W - 22; g.pt = 34; g.pb = H - 44; }
        else { g.jx0 = 10; g.jx1 = W - 10; g.jt = 10; g.jb = Math.round(H * 0.56); g.px0 = 50; g.px1 = W - 18; g.pt = g.jb + 30; g.pb = H - 36; }
      } else if(S.tab === 'inverse'){
        var side = Math.min(W - 70, H - 64); g.side = side; g.ox = Math.round((W - side) / 2 + 14); g.oy = Math.round((H - side) / 2 - 6); g.lo = -3; g.hi = 8;
        g.sx = function(v){ return g.ox + (v - g.lo) / (g.hi - g.lo) * side; }; g.sy = function(v){ return g.oy + side - (v - g.lo) / (g.hi - g.lo) * side; };
      } else if(S.tab === 'rules'){
        g.rx0 = 30; g.rx1 = W - 24; g.L = g.rx1 - g.rx0 - 20; g.r0 = g.rx0 + 10;
        var hh = Math.round(clamp(H * 0.2, 56, 124)), mid = H / 2 - 20; g.hC = hh; g.hD = hh; g.yD = Math.round(mid + 6); g.yC = g.yD - hh + 6;
        g.pos = function(v){ return g.r0 + g.L * LOG10(v); };
      } else {
        g.x0 = 70; g.x1 = W - 26; g.t = 46; g.b = H - 48;
      }
      return g;
    }

    /* ---------------------------------------------------- the knobs */
    var stepK = K.drag(layer, { key: 'apprecalc-exp-log-lab-slider', label: 'Step x: drag along the shelf to take steps (0 to 8). Each step adds m coins to the left jar and multiplies the right jar by b.',
      min: 0, max: NSTEP, step: 1, value: S.x, track: [0, 0, 1, 0], valuetext: function(v){ return 'step ' + v + '. ' + srState(); },
      onInput: function(v){ hideCue(true); tourDid('step'); if(steps.playing()) steps.stop(); glideStep(+v); } });
    var mK = K.drag(layer, { key: 'apprecalc-exp-log-lab-m', quiet: true, label: 'm, the coins the left jar gains each step (1 to 8)', min: 1, max: 8, step: 1, value: S.m, track: [0, 0, 1, 0],
      tag: function(v){ return '+' + v + ' a step'; }, onInput: function(v){ S.m = +v; S.took = false; S.held = mK; hideCue(true); drawStatic(); placeAll(); draw(); }, onEnd: function(){ S.held = null; placeAll(); draw(); } });
    var bK = K.drag(layer, { key: 'apprecalc-exp-log-lab-b', quiet: true, label: 'b, the factor the right jar is multiplied by each step (0.5 to 3)', min: 0.5, max: 3, step: 0.1, value: S.b, track: [0, 0, 1, 0],
      tag: function(v){ return '×' + g3(+v) + ' a step'; }, onInput: function(v){ S.b = +(+v).toFixed(1); S.took = false; S.held = bK; hideCue(true); drawStatic(); placeAll(); draw(); }, onEnd: function(){ S.held = null; placeAll(); draw(); } });
    function pxMin(){ return Math.max(-3, Math.log(0.12) / Math.log(S.ib)); }
    function pxMax(){ return Math.log(7.6) / Math.log(S.ib); }
    var ptK = K.handle(layer, { key: 'apprecalc-exp-log-lab-point', label: 'A point on y = b to the x: drag it along the curve. Its mirror on y = log base b of x swaps the coordinates. Arrow keys move it.',
      value: S.px, min: -3, max: 3, step: 0.25,
      at: function(){ return G && G.sx ? [G.sx(S.px), G.sy(Math.pow(S.ib, S.px))] : null; },
      dir: function(){ var d = Math.log(S.ib) * Math.pow(S.ib, S.px); return -Math.atan(d) * 180 / PI; },
      pick: function(x, y){
        var best = S.px, bd = 1e9;
        for(var t = pxMin(); t <= pxMax() + 1e-9; t += 0.01){ var d = Math.hypot(G.sx(t) - x, G.sy(Math.pow(S.ib, t)) - y); if(d < bd){ bd = d; best = t; } }
        var r = Math.round(best); return Math.abs(best - r) < 0.08 ? r : Math.round(best * 20) / 20;
      },
      keys: function(v, k, shift){ var st = shift ? 1 : 0.25; if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(+(S.px + st).toFixed(2), pxMin(), pxMax()); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(+(S.px - st).toFixed(2), pxMin(), pxMax()); return null; },
      valuetext: function(){ return srState(); },
      tag: function(){ return '(' + g3(S.px) + ', ' + g3(Math.pow(S.ib, S.px)) + ')'; },
      tagSide: function(){ return S.px > 0.6 ? 'left' : 'up'; },
      onStart: function(){ hideCue(true); tourDid('point'); if(fold.playing()) fold.stop(); },
      onInput: function(v){ S.px = clamp(v, pxMin(), pxMax()); S.took = false; if(S.fold > 0 && S.fold < 1){ S.fold = 0; fold.reset(); } placeAll(); draw(); },
      onEnd: function(){ say(srState()); } });
    /* The slide and the cursor move along log scales, so their values are log10 positions (0 to 1); a value snaps to the
       nearest tenth of the number it stands for. The power rule's cursor counts copies (1, 2, 3, ...). */
    var snapN = function(lv){ return clamp(Math.round(Math.pow(10, lv) * 10) / 10, 1, 10); };
    var slideK = K.drag(layer, { key: 'apprecalc-exp-log-lab-slide', label: 'The slide: drag it along the rule.', min: 0, max: 1, step: 0.001, value: LOG10(S.u), track: [0, 0, 1, 0],
      valuetext: function(){ return srState(); }, onInput: function(v){ hideCue(true); tourDid('slide'); slideTo(snapN(+v)); } });
    var curO = { key: 'apprecalc-exp-log-lab-cursor', quiet: true, label: 'The cursor: drag it along the scale.', min: 0, max: 1, step: 0.001, value: LOG10(S.v), track: [0, 0, 1, 0],
      valuetext: function(){ return srState(); }, onInput: function(v){ hideCue(true); cursorTo(S.rule === 'power' ? Math.round(+v) : snapN(+v)); } };
    var curK = K.drag(layer, curO);
    function curRange(min, max, step){ curO.min = min; curO.max = max; curO.step = step; var i = curK.input; i.min = min; i.max = max; i.step = step; }
    stepK._mm = [0, NSTEP]; mK._mm = [1, 8]; bK._mm = [0.5, 3]; slideK._mm = [0, 1];
    mK._tag = function(v){ return '+' + v + ' a step'; }; bK._tag = function(v){ return '×' + g3(+v) + ' a step'; };
    var KNOBS = { ratios: [stepK, mK, bK], inverse: [ptK], rules: [slideK, curK], semilog: [] };
    function showKnobs(){ [stepK, mK, bK, ptK, slideK, curK].forEach(function(k){ k.hide(KNOBS[S.tab].indexOf(k) < 0); }); }
    function put(k, tr){ k._tr = tr; k.place(tr); }
    function placeAll(){
      if(!G) return;
      // m and b sit just above their jar's lid (the jars' height follows m and b; the knob being dragged stays put until let go)
      if(S.tab === 'ratios'){ var ky = jarTop() - 30; put(stepK, [G.stepT0, G.stepY, G.stepT1, G.stepY]); if(S.held !== mK) put(mK, [G.mT0, ky, G.mT1, ky]); if(S.held !== bK) put(bK, [G.bT0, ky, G.bT1, ky]); }
      else if(S.tab === 'inverse') ptK.place();
      else if(S.tab === 'rules') placeRule();
    }

    /* ---------------------------------------------------- labels that keep apart */
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 6 <= c[0] || c[2] + 6 <= b[0] || b[3] + 6 <= c[1] || c[3] + 6 <= b[1]); }); }
    function inside(b){ return b[0] >= 3 && b[1] >= 3 && b[2] <= G.W - 3 && b[3] <= G.H - 3; }
    function wOf(s, fs){ return String(s).length * fs * 0.6 + 4; }
    function lab(o, s, cls, cands, fs, pill, must){
      var w = wOf(s, fs) + (pill ? 14 : 0), h = fs + (pill ? 9 : 4), pick = null;
      for(var i = 0; i < cands.length && !pick; i++){ var c = cands[i], x0 = c[2] === 'start' ? c[0] : c[2] === 'end' ? c[0] - w : c[0] - w / 2, b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2]; if(inside(b) && !hits(b)) pick = b; }
      if(!pick && must){ var c0 = cands[0]; for(var rr = 12; rr <= 200 && !pick; rr += 10) for(var k = 0; k < 16 && !pick; k++){ var xa = c0[0] + rr * Math.cos(k * PI / 8), ya = c0[1] + rr * Math.sin(k * PI / 8), xb = c0[2] === 'start' ? xa : c0[2] === 'end' ? xa - w : xa - w / 2, bb = [xb, ya - h / 2, xb + w, ya + h / 2]; if(inside(bb) && !hits(bb)) pick = bb; } }
      if(!pick){ if(!must) return null; var x1 = clamp(cands[0][0] - w / 2, 3, G.W - 3 - w), y1 = clamp(cands[0][1] - h / 2, 3, G.H - 3 - h); pick = [x1, y1, x1 + w, y1 + h]; }
      BOX.push(pick);
      o.push('<g class="el2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(pick[0]) + '" y="' + r1(pick[1]) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' : '') + txt((pick[0] + pick[2]) / 2, (pick[1] + pick[3]) / 2 + fs * 0.36, esc(s), 'el2-lt') + '</g>');
      return pick;
    }
    function boxOfText(sv, fs){ var re = /<text x="([\d.-]+)" y="([\d.-]+)" class="[^"]*" text-anchor="(\w+)">([^<]*)</g, m, out = []; while((m = re.exec(sv))){ var w = wOf(m[4].replace(/&[a-z]+;/g, 'x'), fs), x0 = m[3] === 'start' ? +m[1] : m[3] === 'end' ? +m[1] - w : +m[1] - w / 2; out.push([x0, +m[2] - fs, x0 + w, +m[2] + 3]); } return out; }
    var measC = {}, meas = null;
    function measTag(t){ if(measC[t]) return measC[t]; if(!meas){ meas = el('span', 'tk2-tag'); meas.setAttribute('aria-hidden', 'true'); meas.style.cssText = 'visibility:hidden;left:0;top:0;transform:none;'; layer.el.appendChild(meas); } meas.textContent = t; var r = [meas.offsetWidth || t.length * 7 + 24, meas.offsetHeight || 24]; if(meas.offsetWidth) measC[t] = r; return r; }
    /* where a knob and its tag are, from the geometry (the kit paints them; a measure of the page could be a frame old) */
    function geoBoxes(k){
      if(k.el.hidden) return [];
      var p, tg = '', side = 'up';
      if(k === ptK){ p = [G.sx(S.px), G.sy(Math.pow(S.ib, S.px))]; tg = '(' + g3(S.px) + ', ' + g3(Math.pow(S.ib, S.px)) + ')'; side = S.px > 0.6 ? 'left' : 'up'; }
      else { var tr = k._tr, mm = k === curK ? [curO.min, curO.max] : k._mm; if(!tr) return []; var f = (k.value() - mm[0]) / ((mm[1] - mm[0]) || 1); p = [tr[0] + (tr[2] - tr[0]) * f, tr[1] + (tr[3] - tr[1]) * f]; tg = k._tag ? k._tag(k.value()) : ''; }
      var out = [[p[0] - 26, p[1] - 26, p[0] + 26, p[1] + 26]];
      if(tg){ var m = measTag(tg), w = m[0], h = m[1]; out.push(side === 'left' ? [p[0] - 26 - w - 2, p[1] - h / 2 - 2, p[0] - 24, p[1] + h / 2 + 2] : [p[0] - w / 2 - 2, p[1] - 26 - h - 2, p[0] + w / 2 + 2, p[1] - 24]); }
      return out;
    }
    function knobBox(k){ var d = k.el.querySelector('.tk2-dot'); if(!d || k.el.hidden || !d.getClientRects().length) return null; var r = d.getBoundingClientRect(), s = scene.getBoundingClientRect(), q = (s.width / G.W) || 1; return [(r.left - s.left) / q - 4, (r.top - s.top) / q - 4, (r.right - s.left) / q + 4, (r.bottom - s.top) / q + 4]; }
    function tagBox(k){ var t = k.el.querySelector('.tk2-tag'); if(!t || t.hidden || !t.textContent || !t.getClientRects().length) return null; var r = t.getBoundingClientRect(), s = scene.getBoundingClientRect(), q = (s.width / G.W) || 1; return [(r.left - s.left) / q - 2, (r.top - s.top) / q - 2, (r.right - s.left) / q + 2, (r.bottom - s.top) / q + 2]; }
    var STATIC = [], STATICEL = [];

    /* ---------------------------------------------------- the static layer of each tab */
    function drawStatic(){
      var g = G, o = [], d = [];
      d.push('<linearGradient id="' + id + '-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="el2s-g0"/><stop offset=".25" class="el2s-g1"/><stop offset="1" class="el2s-g0"/></linearGradient>');
      d.push('<linearGradient id="' + id + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="el2s-w0"/><stop offset="1" class="el2s-w1"/></linearGradient>');
      d.push('<filter id="' + id + '-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".2"/></filter>');
      defs.innerHTML = d.join('');
      o.push('<rect class="el2-wall" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
      if(S.tab === 'ratios') staticRatios(o, g);
      else if(S.tab === 'inverse') staticInverse(o, g);
      else if(S.tab === 'rules') staticRules(o, g);
      else staticSemilog(o, g);
      gS.innerHTML = o.join('');
      STATIC = []; o.forEach(function(sv){ STATIC = STATIC.concat(boxOfText(sv, S.tab === 'rules' && g.hC > 80 ? 16 : 13)); });
      var tels = gS.querySelectorAll('text'); STATICEL = STATIC.map(function(b, i){ return { b: b, e: tels[i] }; }).filter(function(q){ return q.e; });
      svgB.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H);
      svg.setAttribute('aria-label', { ratios: 'Two glass jars of coins on a shelf, one gaining the same number of coins each step, one multiplied each step, beside a graph of both', inverse: 'A sheet of tracing paper with y = b to the x and y = log base b of x, mirror images in the line y = x', rules: 'A slide rule: two log scales from 1 to 10, the top one sliding', semilog: 'A data set plotted as y against x or as log base 10 of y against x' }[S.tab]);
    }
    function paper(o, x0, y0, x1, y1){ o.push('<g filter="url(#' + id + '-sh)"><rect class="el2-paper" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(x1 - x0) + '" height="' + r1(y1 - y0) + '" rx="6"/></g>'); }
    function niceStep(span, n){ var raw = span / (n || 6), p = Math.pow(10, Math.floor(LOG10(raw))), ms = [1, 2, 2.5, 5, 10]; for(var i = 0; i < ms.length; i++) if(raw <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }

    /* ======== tab 1: add or multiply ======== */
    function Lv(x){ return A0 + S.m * x; } function Ev(x){ return A0 * Math.pow(S.b, x); }
    function ymaxR(){ var hi = 0; for(var x = 0; x <= NSTEP; x++) hi = Math.max(hi, Lv(x), Ev(x)); return niceUp(hi * 1.08); }
    function staticRatios(o, g){
      var jw = Math.min(150, (g.jx1 - g.jx0) * 0.36), gap = (g.jx1 - g.jx0 - 2 * jw) / 3;
      g.J = [{ x: g.jx0 + gap, w: jw }, { x: g.jx0 + 2 * gap + jw, w: jw }];
      g.shelf = g.jb - 62; g.knY = g.jt + 40; g.jTop = g.knY + 58; g.stepY = g.shelf + 34;
      g.mT0 = g.J[0].x + 8; g.mT1 = g.J[0].x + jw - 8; g.bT0 = g.J[1].x + 8; g.bT1 = g.J[1].x + jw - 8;
      g.stepT0 = g.J[0].x + jw / 2; g.stepT1 = g.J[1].x + jw / 2;
      o.push('<rect x="' + r1(g.jx0) + '" y="' + r1(g.shelf) + '" width="' + r1(g.jx1 - g.jx0) + '" height="14" rx="3" fill="url(#' + id + '-wood)" class="el2-shelf"/>');
      o.push('<rect class="el2-shelf-edge" x="' + r1(g.jx0) + '" y="' + r1(g.shelf + 14) + '" width="' + r1(g.jx1 - g.jx0) + '" height="4"/>');
      // the step ruler under the shelf
      o.push('<line class="el2-rule" x1="' + r1(g.stepT0) + '" y1="' + r1(g.stepY) + '" x2="' + r1(g.stepT1) + '" y2="' + r1(g.stepY) + '"/>');
      for(var i = 0; i <= NSTEP; i++){ var x = g.stepT0 + (g.stepT1 - g.stepT0) * i / NSTEP; o.push('<line class="el2-rule" x1="' + r1(x) + '" y1="' + r1(g.stepY - 5) + '" x2="' + r1(x) + '" y2="' + r1(g.stepY + 5) + '"/>'); if(i % (g.stepT1 - g.stepT0 < 180 ? 2 : 1) === 0) o.push(txt(x, g.stepY + 27, i, 'el2-tk')); }
      // the graph paper
      paper(o, g.px0 - 46, g.pt - 22, g.px1 + 12, g.pb + 36);
      var ym = ymaxR(), ys = niceStep(ym, g.wide ? 6 : 4);
      g.gx = function(x){ return g.px0 + x / NSTEP * (g.px1 - g.px0); }; g.gy = function(v){ return g.pb - v / ym * (g.pb - g.pt); };
      for(var v = 0; v <= ym + 1e-9; v += ys){ o.push('<line class="el2-grid" x1="' + r1(g.px0) + '" y1="' + r1(g.gy(v)) + '" x2="' + r1(g.px1) + '" y2="' + r1(g.gy(v)) + '"/>', txt(g.px0 - 7, g.gy(v) + 4.5, g3(v), 'el2-tk', 'end')); }
      for(var s = 0; s <= NSTEP; s++) o.push(txt(g.gx(s), g.pb + 18, s, 'el2-tk'));
      o.push('<line class="el2-axis" x1="' + r1(g.px0) + '" y1="' + r1(g.pb) + '" x2="' + r1(g.px1 + 6) + '" y2="' + r1(g.pb) + '"/><line class="el2-axis" x1="' + r1(g.px0) + '" y1="' + r1(g.pt - 6) + '" x2="' + r1(g.px0) + '" y2="' + r1(g.pb) + '"/>');
      o.push(txt(g.px1 + 6, g.pb + 32, 'step x', 'el2-axl', 'end'), txt(g.px0 - 40, g.pt - 10, 'coins', 'el2-axl', 'start'));
    }
    function unitFor(cap){ var hi = 1; for(var x = 0; x <= NSTEP; x++) hi = Math.max(hi, Lv(x), Ev(x)); var u = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000]; for(var i = 0; i < u.length; i++) if(hi / u[i] <= cap) return u[i]; return 1e6; }
    function coins(o, J, val, unit, top, bot){
      var cw = 25, cols = Math.max(1, Math.floor((J.w - 12) / cw)), dy = 8.4, rows = Math.max(1, Math.floor((bot - top - 10) / dy)), n = Math.round(val / unit), x0 = J.x + (J.w - cols * cw) / 2 + cw / 2;
      // whole coins, then the part of a coin that is left (drawn narrower, so 66 in coins of 500 still shows)
      var whole = Math.min(Math.floor(val / unit + 1e-9), cols * rows), part = Math.min(1, val / unit - whole);
      n = whole + (part > 0.02 && whole < cols * rows ? 1 : 0);
      for(var i = 0; i < n; i++){ var c = i % cols, rr = Math.floor(i / cols), x = x0 + c * cw + (rr % 2 ? 3 : 0) - 1.5, y = bot - 7 - rr * dy, pt = i === whole;
        o.push('<ellipse class="el2-coin' + (pt ? ' is-part' : '') + '" cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(pt ? Math.max(2.5, 11 * part) : 11) + '" ry="4.4"/>'); }
      return n;
    }
    function jarUnit(){ var g = G, cols = Math.floor((g.J[0].w - 12) / 25); return { cols: cols, unit: unitFor(cols * Math.floor((g.shelf - g.jTop - 10) / 8.4)) }; }
    // each jar is as tall as the most it will hold over the eight steps (never overflowing, never mostly empty)
    function jarTop(){ var g = G, ju = jarUnit(), most = 0; for(var q = 0; q <= NSTEP; q++) most = Math.max(most, Lv(q), Ev(q)); return Math.max(g.jTop, g.shelf - 18 - Math.ceil((Math.floor(most / ju.unit + 1e-9) + 1) / ju.cols) * 8.4); }
    function drawRatios(o, L){
      var g = G, dx = S.dx, J = g.J, bot = g.shelf, unit = jarUnit().unit, top = jarTop();
      [0, 1].forEach(function(j){ var Jj = J[j]; o.push('<rect class="el2-jar-back" x="' + r1(Jj.x) + '" y="' + r1(top) + '" width="' + r1(Jj.w) + '" height="' + r1(bot - top) + '" rx="12"/>'); });
      var nL = coins(o, J[0], Lv(dx), unit, top, bot), nE = coins(o, J[1], Ev(dx), unit, top, bot);
      [0, 1].forEach(function(j){ var Jj = J[j]; o.push('<rect x="' + r1(Jj.x) + '" y="' + r1(top) + '" width="' + r1(Jj.w) + '" height="' + r1(bot - top) + '" rx="12" fill="url(#' + id + '-glass)" class="el2-jar"/><rect class="el2-lid" x="' + r1(Jj.x + 6) + '" y="' + r1(top - 8) + '" width="' + r1(Jj.w - 12) + '" height="9" rx="3"/>'); });
      // the graph: both up to the current step
      var xs = []; for(var s = 0; s <= Math.floor(dx + 1e-9); s++) xs.push(s);
      var pl = xs.map(function(s, i){ return (i ? 'L' : 'M') + r1(g.gx(s)) + ' ' + r1(g.gy(Lv(s))); }).join(''), pe = xs.map(function(s, i){ return (i ? 'L' : 'M') + r1(g.gx(s)) + ' ' + r1(Math.max(g.pt - 12, g.gy(Ev(s)))); }).join('');
      if(xs.length > 1) o.push('<path class="el2-lin" d="' + pl + '"/><path class="el2-exp" d="' + pe + '"/>');
      xs.forEach(function(s){ o.push('<circle class="el2-dot is-L" cx="' + r1(g.gx(s)) + '" cy="' + r1(g.gy(Lv(s))) + '" r="5"/><circle class="el2-dot is-E" cx="' + r1(g.gx(s)) + '" cy="' + r1(Math.max(g.pt - 12, g.gy(Ev(s)))) + '" r="5"/>'); BOX.push([g.gx(s) - 3, g.gy(Lv(s)) - 3, g.gx(s) + 3, g.gy(Lv(s)) + 3]); });
      o.push('<line class="el2-cur" x1="' + r1(g.gx(dx)) + '" y1="' + r1(g.pt - 8) + '" x2="' + r1(g.gx(dx)) + '" y2="' + r1(g.pb) + '"/>');
      var x = S.x, lt = 'L(' + x + ') = ' + g3(Lv(x)), et = 'E(' + x + ') = ' + g3(Ev(x));
      L.push(['is-L', 'L(x) = 2 + ' + S.m + 'x', [[J[0].x + J[0].w / 2, top - 96, 'middle'], [J[0].x + J[0].w / 2, top + 64, 'middle']], false, 1]);
      L.push(['is-E', 'E(x) = 2 · ' + g3(S.b) + 'ˣ', [[J[1].x + J[1].w / 2, top - 96, 'middle'], [J[1].x + J[1].w / 2, top + 64, 'middle']], false, 1]);
      L.push(['is-L', lt, [[J[0].x + J[0].w / 2, top + 18, 'middle'], [J[0].x + J[0].w / 2, top + 40, 'middle']], true, 1]);
      L.push(['is-E', et, [[J[1].x + J[1].w / 2, top + 18, 'middle'], [J[1].x + J[1].w / 2, top + 40, 'middle']], true, 1]);
      L.push(['is-ink', 'each coin = ' + unit, [[(J[0].x + J[1].x + J[1].w) / 2, top - 128, 'middle'], [g.jx1 - 4, g.jt + 10, 'end'], [g.jx0 + 4, g.jt + 10, 'start'], [(g.jx0 + g.jx1) / 2, g.jt + 10, 'middle']], false, 1]);
      if(x > 0){ L.push(['is-L', '+' + S.m + ' each step', [[g.gx(x) - 10, g.gy(Lv(x)) + 18, 'end'], [g.gx(x) + 10, g.gy(Lv(x)) + 18, 'start'], [g.gx(x) - 10, g.gy(Lv(x)) - 16, 'end']], false, 0]);
        L.push(['is-E', '×' + g3(S.b) + ' each step', [[g.gx(x) - 10, Math.max(g.pt, g.gy(Ev(x))) - 16, 'end'], [g.gx(x) + 10, Math.max(g.pt, g.gy(Ev(x))) - 16, 'start'], [g.gx(x) - 10, Math.max(g.pt, g.gy(Ev(x))) + 18, 'end']], false, 0]); }
      void nL; void nE;
    }
    function causeRatios(){
      var x = S.x;
      cause.set([{ t: 'step ' + x, role: 'ink' }, { t: 'L = 2 + ' + x + '·' + S.m + ' = ' + g3(Lv(x)), role: 'L' }, { t: 'E = 2·' + g3(S.b) + sup(x) + ' = ' + g3(Ev(x)), role: 'E', join: '+' }]);
    }
    function glideStep(v){
      if(raf) cancelAnimationFrame(raf);
      var from = S.dx; S.x = v; S.took = false;
      if(K.reduced()){ S.dx = v; draw(); flash(); say(srState()); return; }
      var t0 = now(), dur = 320 + 120 * Math.abs(v - from);
      (function f(){ var u = Math.min(1, (now() - t0) / dur); S.dx = from + (v - from) * (1 - Math.pow(1 - u, 3)); draw(); if(u < 1) raf = requestAnimationFrame(f); else { raf = 0; S.dx = v; draw(); say(srState()); } })();
    }

    /* ======== tab 2: inverse ======== */
    function staticInverse(o, g){
      var s = g.side;
      o.push('<g filter="url(#' + id + '-sh)"><rect class="el2-trace" x="' + r1(g.ox) + '" y="' + r1(g.oy) + '" width="' + r1(s) + '" height="' + r1(s) + '" rx="4"/></g>');
      for(var v = g.lo; v <= g.hi; v++){ o.push('<line class="el2-grid" x1="' + r1(g.sx(v)) + '" y1="' + r1(g.oy) + '" x2="' + r1(g.sx(v)) + '" y2="' + r1(g.oy + s) + '"/><line class="el2-grid" x1="' + r1(g.ox) + '" y1="' + r1(g.sy(v)) + '" x2="' + r1(g.ox + s) + '" y2="' + r1(g.sy(v)) + '"/>');
        if(v && v % 2 === 0){ o.push(txt(g.sx(v), g.sy(0) + 16, v, 'el2-tk'), txt(g.sx(0) - 7, g.sy(v) + 4.5, v, 'el2-tk', 'end')); } }
      o.push('<line class="el2-axis" x1="' + r1(g.ox) + '" y1="' + r1(g.sy(0)) + '" x2="' + r1(g.ox + s) + '" y2="' + r1(g.sy(0)) + '"/><line class="el2-axis" x1="' + r1(g.sx(0)) + '" y1="' + r1(g.oy) + '" x2="' + r1(g.sx(0)) + '" y2="' + r1(g.oy + s) + '"/>');
      o.push('<line class="el2-mirror" x1="' + r1(g.sx(g.lo)) + '" y1="' + r1(g.sy(g.lo)) + '" x2="' + r1(g.sx(g.hi)) + '" y2="' + r1(g.sy(g.hi)) + '"/>');
      o.push(txt(g.ox + s - 6, g.sy(0) - 8, 'x', 'el2-axl', 'end'), txt(g.sx(0) + 8, g.oy + 16, 'y', 'el2-axl', 'start'));
    }
    function curveD(f, a, b, n, map){ var d = '', on = false; for(var i = 0; i <= n; i++){ var t = a + (b - a) * i / n, p = f(t); if(!p || !isFinite(p[0]) || !isFinite(p[1]) || p[0] < G.lo - 0.05 || p[0] > G.hi + 0.05 || p[1] < G.lo - 0.05 || p[1] > G.hi + 0.05){ on = false; continue; } var q = map ? map(p) : p; d += (on ? 'L' : 'M') + r1(G.sx(q[0])) + ' ' + r1(G.sy(q[1])); on = true; } return d; }
    function drawInverse(o, L){
      var g = G, b = S.ib, f = S.fold, ln = Math.log(b), Lb = 'log' + sub(b);
      var mir = function(p){ var c = Math.cos(PI * f), m = (p[0] + p[1]) / 2, d = (p[0] - p[1]) / 2; return [m + d * c, m - d * c]; };
      o.push('<path class="el2-logc' + (f >= 1 ? ' is-on' : '') + '" d="' + curveD(function(x){ return [x, Math.log(x) / ln]; }, 1e-3, g.hi, 300) + '"/>');
      o.push('<path class="el2-expc" d="' + curveD(function(x){ return [x, Math.pow(b, x)]; }, g.lo, g.hi, 300) + '"/>');
      if(f > 0) o.push('<path class="el2-foldc" style="opacity:' + (0.35 + 0.65 * f).toFixed(2) + '" d="' + curveD(function(x){ return [x, Math.pow(b, x)]; }, g.lo, Math.log(g.hi) / ln, 300, mir) + '"/>');
      var P = [S.px, Math.pow(b, S.px)], Q = [P[1], P[0]];
      o.push('<line class="el2-swap" x1="' + r1(g.sx(P[0])) + '" y1="' + r1(g.sy(P[1])) + '" x2="' + r1(g.sx(Q[0])) + '" y2="' + r1(g.sy(Q[1])) + '"/>');
      o.push('<circle class="el2-pin is-L" cx="' + r1(g.sx(Q[0])) + '" cy="' + r1(g.sy(Q[1])) + '" r="7"/>');
      BOX.push([g.sx(Q[0]) - 9, g.sy(Q[1]) - 9, g.sx(Q[0]) + 9, g.sy(Q[1]) + 9]);
      L.push(['is-L', '(' + g3(Q[0]) + ', ' + g3(Q[1]) + ')', [[g.sx(Q[0]) + 12, g.sy(Q[1]) + 18, 'start'], [g.sx(Q[0]) - 12, g.sy(Q[1]) + 18, 'end'], [g.sx(Q[0]) + 12, g.sy(Q[1]) - 14, 'start'], [g.sx(Q[0]) - 12, g.sy(Q[1]) - 14, 'end']], true, 1]);
      var ex = Math.log(7) / ln;
      L.push(['is-E', 'y = ' + b + 'ˣ', [[g.sx(ex) - 12, g.sy(7), 'end'], [g.sx(ex) + 12, g.sy(7), 'start']], false, 1]);
      L.push(['is-Lc', 'y = ' + Lb + ' x', [[g.sx(7), g.sy(Math.log(7) / ln) - 14, 'end'], [g.sx(7), g.sy(Math.log(7) / ln) + 18, 'end']], false, 1]);
      L.push(['is-m', 'y = x', [[g.sx(g.hi - 0.6) - 6, g.sy(g.hi - 0.6) + 16, 'end'], [g.sx(g.hi - 1.6), g.sy(g.hi - 1.6) + 16, 'end']], false, 0]);
    }
    function causeInverse(){
      var b = S.ib, P = [S.px, Math.pow(b, S.px)], Lb = 'log' + sub(b);
      cause.set([{ t: '(' + g3(P[0]) + ', ' + g3(P[1]) + ') on y = ' + b + 'ˣ', role: 'E' }, { t: '(' + g3(P[1]) + ', ' + g3(P[0]) + '): ' + Lb + ' ' + g3(P[1]) + ' = ' + g3(P[0]), role: 'L', say: 'the mirror point (' + g3(P[1]) + ', ' + g3(P[0]) + ') is on y = log base ' + b + ' of x, so log base ' + b + ' of ' + g3(P[1]) + ' is ' + g3(P[0]) }]);
    }

    /* ======== tab 3: log rules (a slide rule) ======== */
    function offU(){ return S.rule === 'quotient' ? LOG10(S.u) - LOG10(S.v) : LOG10(S.u); }
    function fitRule(){
      if(S.rule === 'product'){ S.v = clamp(S.v, 1, 10 / S.u); }
      else if(S.rule === 'quotient'){ if(S.v > S.u){ var t = S.v; S.v = S.u; S.u = t; } }
      else { if(S.u < 1.1) S.u = 2; S.kp = clamp(Math.round(S.kp), 1, kMax()); }
    }
    function slideTo(v){
      // product and power: the slide puts C's 1 over u on D. quotient: the slide moves v (on C) under the cursor at u.
      if(S.rule === 'quotient'){ S.v = clamp(+(S.u / v).toFixed(4), 1, S.u); S.v = Math.max(1, Math.round(S.v * 10) / 10); }
      else { S.u = v; }
      fitRule(); S.took = false; placeAll(); draw();
    }
    function cursorTo(v){
      if(S.rule === 'product') S.v = v; else if(S.rule === 'quotient') S.u = Math.max(v, S.v); else S.kp = Math.round(v);
      fitRule(); S.took = false; placeAll(); draw();
    }
    function placeRule(){
      var g = G, off = offU(), y = g.yD + g.hD + 22;
      // the slide knob rides on the C scale's 1 (its left index)
      slideK.value(off); put(slideK, [g.r0, g.yC - 14, g.r0 + g.L, g.yC - 14]);
      if(S.rule === 'product'){ curRange(0, LOG10(10 / S.u), 0.001); curK.value(LOG10(S.v)); put(curK, [g.pos(S.u), y, g.pos(S.u) + g.L * LOG10(10 / S.u) + 1e-6, y]); }
      else if(S.rule === 'quotient'){ curRange(0, 1, 0.001); curK.value(LOG10(S.u)); put(curK, [g.r0, y, g.r0 + g.L, y]); }
      else { var km = kMax(); curRange(1, Math.max(2, km), 1); curK.value(S.kp); put(curK, [g.pos(S.u), y, g.pos(Math.pow(S.u, Math.max(2, km))), y]); }
    }
    function kMax(){ return Math.max(1, Math.floor(1 / Math.max(LOG10(S.u), 1e-9) + 1e-9)); }
    function staticRules(o, g){
      o.push('<rect x="' + r1(g.rx0) + '" y="' + r1(g.yD) + '" width="' + r1(g.rx1 - g.rx0) + '" height="' + g.hD + '" rx="6" fill="url(#' + id + '-wood)" class="el2-stock"/>');
      o.push('<rect class="el2-stock-face" x="' + r1(g.rx0 + 4) + '" y="' + r1(g.yD + 4) + '" width="' + r1(g.rx1 - g.rx0 - 8) + '" height="' + (g.hD - 8) + '" rx="4"/>');
      scale(o, g.yD + 4, 1, 'D');
    }
    function scale(o, y, dir, name, shift){
      // marks at log10 positions: tall at 1..10, short at the tenths (1 to 2) and halves (2 to 10)
      var g = G, out = [], labelAll = g.L > 520;
      for(var v = 1; v <= 10.0001; v += v < 2 ? 0.1 : v < 5 ? 0.5 : 1){
        var x = g.pos(v), big = Math.abs(v - Math.round(v)) < 1e-6, len = (big ? 14 : 7) * (g.hC > 80 ? 1.5 : 1);
        out.push('<line class="el2-mark" x1="' + r1(x) + '" y1="' + r1(y) + '" x2="' + r1(x) + '" y2="' + r1(y + dir * len) + '"/>');
        if(big && (labelAll || [1, 2, 3, 5, 10].indexOf(Math.round(v)) > -1) && x + (shift || 0) < G.W - 12) out.push(txt(x, y + dir * (len + (g.hC > 80 ? 15 : 12)) + (dir < 0 ? 4 : 0), Math.round(v), 'el2-sc' + (g.hC > 80 ? ' is-big' : '')));
      }
      out.push(txt(g.rx0 - 6, y + dir * 28 + 4, name, 'el2-scn', 'end'));
      o.push(out.join(''));
    }
    function drawRules(o, L){
      var g = G, off = offU(), sx = g.L * off, u = S.u, v = S.v;
      // the slide (C scale) shifted by off
      o.push('<g transform="translate(' + r1(sx) + ' 0)"><rect class="el2-slide" x="' + r1(g.rx0) + '" y="' + r1(g.yC) + '" width="' + r1(g.rx1 - g.rx0) + '" height="' + g.hC + '" rx="5"/>');
      var tmp = []; scale(tmp, g.yC + g.hC - 4, -1, 'C', sx); o.push(tmp.join('') + '</g>');
      boxOfText(tmp.join(''), g.hC > 80 ? 16 : 13).forEach(function(b){ BOX.push([b[0] + sx, b[1], b[2] + sx, b[3]]); });
      var yb = g.yD + g.hD + 26, ya = g.yC - 30, res, parts;
      var br = function(x0, x1, y, cls){ o.push('<path class="el2-brk ' + cls + '" d="M' + r1(x0) + ' ' + r1(y - 5) + ' V' + r1(y) + ' H' + r1(x1) + ' V' + r1(y - 5) + '"/>'); };
      if(S.rule === 'product'){
        res = u * v; br(g.pos(1), g.pos(u), ya, 'is-u'); br(g.pos(u), g.pos(res), ya - 0, 'is-v'); br(g.pos(1), g.pos(res), yb + 26, 'is-r');
        o.push('<line class="el2-hair" x1="' + r1(g.pos(res)) + '" y1="' + r1(g.yC - 8) + '" x2="' + r1(g.pos(res)) + '" y2="' + r1(g.yD + g.hD + 8) + '"/>');
        parts = [['is-u', 'log ' + g3(u) + ' = ' + f3(LOG10(u)), (g.pos(1) + g.pos(u)) / 2, ya - 14], ['is-v', 'log ' + g3(v) + ' = ' + f3(LOG10(v)), (g.pos(u) + g.pos(res)) / 2, ya - 14], ['is-r', resLbl(res, u, v), (g.pos(1) + g.pos(res)) / 2, yb + 44]];
      } else if(S.rule === 'quotient'){
        res = u / v; br(g.pos(1), g.pos(u), yb + 26, 'is-u'); br(g.pos(res), g.pos(u), ya, 'is-v'); br(g.pos(1), g.pos(res), ya, 'is-r');
        o.push('<line class="el2-hair" x1="' + r1(g.pos(u)) + '" y1="' + r1(g.yC - 8) + '" x2="' + r1(g.pos(u)) + '" y2="' + r1(g.yD + g.hD + 8) + '"/>');
        parts = [['is-u', 'log ' + g3(u) + ' = ' + f3(LOG10(u)), (g.pos(1) + g.pos(u)) / 2, yb + 44], ['is-v', 'log ' + g3(v) + ' = ' + f3(LOG10(v)), (g.pos(res) + g.pos(u)) / 2, ya - 14], ['is-r', resLbl(res, u, v), (g.pos(1) + g.pos(res)) / 2, ya - 34]];
      } else {
        res = Math.pow(u, S.kp); for(var i = 0; i < S.kp; i++) br(g.pos(Math.pow(u, i)), g.pos(Math.pow(u, i + 1)), yb + 26, i % 2 ? 'is-v' : 'is-u');
        o.push('<line class="el2-hair" x1="' + r1(g.pos(res)) + '" y1="' + r1(g.yC - 8) + '" x2="' + r1(g.pos(res)) + '" y2="' + r1(g.yD + g.hD + 8) + '"/>');
        parts = [['is-u', S.kp + ' copies of log ' + g3(u) + ' = ' + f3(LOG10(u)), (g.pos(1) + g.pos(res)) / 2, yb + 44], ['is-r', resLbl(res, u, v), g.pos(res), ya - 14]];
      }
      parts.forEach(function(p){ L.push([p[0], p[1], [[p[2], p[3], 'middle'], [p[2], p[3] + (p[3] < g.yC ? -20 : 20), 'middle'], [clamp(p[2], 80, G.W - 80), p[3] + (p[3] < g.yC ? -40 : 40), 'middle']], true, 1]); });
      S.res = res;
    }
    // the result bracket shows the same number as the pill under it (the sum of the shown logs), with ≈ when that is not log res to 3 places
    function resLbl(res, u, v){ var Q = EL.ruleLine(S.rule, u, S.rule === 'power' ? S.kp : v), t = f3(LOG10(res)), m = mn(Q.sum); return 'log ' + g3(res) + (t === m ? ' = ' : ' ≈ ') + m; }
    function causeRules(){
      // the middle pill is the arithmetic of the shown three decimal logs (EL.ruleLine), so it adds up as written
      var u = g3(S.u), v = g3(S.v), r = g3(S.res), Q = EL.ruleLine(S.rule, S.u, S.rule === 'power' ? S.kp : S.v), P1 = mn(Q.parts[0]), P2 = Q.parts[1] != null ? mn(Q.parts[1]) : '', SM = mn(Q.sum);
      var tail = (Math.abs(+M.fixed(S.res, 3) - S.res) < 1e-9 ? ' = log ' : ' ≈ log ') + r;
      if(S.rule === 'product') cause.set([{ t: 'log ' + u + ' + log ' + v, role: 'u' }, { t: P1 + ' + ' + P2 + ' = ' + SM, role: 'ink' }, { t: '≈ log(' + u + ' × ' + v + ')' + tail, role: 'r' }]);
      else if(S.rule === 'quotient') cause.set([{ t: 'log ' + u + ' − log ' + v, role: 'u' }, { t: P1 + ' − ' + P2 + ' = ' + SM, role: 'ink' }, { t: '≈ log(' + u + ' ÷ ' + v + ')' + tail, role: 'r' }]);
      else cause.set([{ t: S.kp + ' · log ' + u, role: 'u' }, { t: S.kp + ' · ' + P1 + ' = ' + SM, role: 'ink' }, { t: '≈ log(' + u + sup(S.kp) + ')' + tail, role: 'r' }]);
    }

    /* ======== tab 4: semi-log ======== */
    function ds(){ return EL.DATASETS[S.set]; }
    function rangeY(){ var P = ds().pts, hi = Math.max.apply(null, P.map(function(p){ return p[1]; })), lo = Math.min.apply(null, P.map(function(p){ return p[1]; })); return { lin: [0, niceUp(hi * 1.08)], log: [Math.floor(LOG10(lo) * 2) / 2 - 0.25, Math.ceil(LOG10(hi) * 2) / 2 + 0.25] }; }
    function staticSemilog(o, g){
      var D = ds(), P = D.pts, xmax = P[P.length - 1][0];
      paper(o, g.x0 - 60, g.t - 24, g.x1 + 14, g.b + 40);
      g.gx = function(x){ return g.x0 + x / xmax * (g.x1 - g.x0); };
      var xs = niceStep(xmax, g.W > 600 ? 8 : 4);
      for(var x = 0; x <= xmax + 1e-9; x += xs) o.push('<line class="el2-grid" x1="' + r1(g.gx(x)) + '" y1="' + r1(g.t) + '" x2="' + r1(g.gx(x)) + '" y2="' + r1(g.b) + '"/>', txt(g.gx(x), g.b + 18, g3(x), 'el2-tk'));
      o.push('<line class="el2-axis" x1="' + r1(g.x0) + '" y1="' + r1(g.b) + '" x2="' + r1(g.x1 + 6) + '" y2="' + r1(g.b) + '"/><line class="el2-axis" x1="' + r1(g.x0) + '" y1="' + r1(g.t - 6) + '" x2="' + r1(g.x0) + '" y2="' + r1(g.b) + '"/>');
      o.push(txt(g.x1 + 6, g.b + 34, D.xLabel, 'el2-axl', 'end'));
    }
    function drawSemilog(o, L){
      var g = G, D = ds(), P = D.pts, R = rangeY(), u = S.logy, lin = R.lin, lg = R.log;
      var yL = function(v){ return g.b - (v - lin[0]) / (lin[1] - lin[0]) * (g.b - g.t); }, yG = function(v){ return g.b - (LOG10(v) - lg[0]) / (lg[1] - lg[0]) * (g.b - g.t); };
      var Y = function(v){ return yL(v) * (1 - u) + yG(v) * u; };
      // the vertical axis: its numbers cross fade from y to log10 y
      var ys = niceStep(lin[1], 5), o2 = [];
      if(u < 0.999) for(var v = ys; v <= lin[1] + 1e-9; v += ys){ o2.push('<g style="opacity:' + (1 - u).toFixed(2) + '">' + '<line class="el2-grid" x1="' + r1(g.x0) + '" y1="' + r1(Y(v)) + '" x2="' + r1(g.x1) + '" y2="' + r1(Y(v)) + '"/>' + txt(g.x0 - 8, Y(v) + 4.5, g3(v), 'el2-tk', 'end') + '</g>'); }
      if(u > 0.001) for(var k = Math.ceil(lg[0] * 2) / 2; k <= lg[1] + 1e-9; k += 0.5){ var vv = Math.pow(10, k), yy = Y(vv); o2.push('<g style="opacity:' + u.toFixed(2) + '">' + '<line class="el2-grid is-log" x1="' + r1(g.x0) + '" y1="' + r1(yy) + '" x2="' + r1(g.x1) + '" y2="' + r1(yy) + '"/>' + txt(g.x0 - 8, yy + 4.5, g3(k), 'el2-tk', 'end') + '</g>'); }
      o.push(o2.join(''));
      var name = u > 0.5 ? 'log₁₀ y' : D.yLabel;
      L.push(['is-ink', name, [[g.x0 - 52, g.t - 26, 'start']], false, 1]);
      // the points (and, once straight, the least squares line of log10 y on x)
      if(u >= 0.999){ var F = EL.fit(P), xm = P[P.length - 1][0]; o.push('<line class="el2-fit' + (S.set === 'linear' ? ' is-bad' : '') + '" x1="' + r1(g.gx(0)) + '" y1="' + r1(yG(Math.pow(10, F.c))) + '" x2="' + r1(g.gx(xm)) + '" y2="' + r1(yG(Math.pow(10, F.c + F.m * xm))) + '"/>'); }
      P.forEach(function(p){ o.push('<circle class="el2-pt" cx="' + r1(g.gx(p[0])) + '" cy="' + r1(Y(p[1])) + '" r="5.5"/>'); BOX.push([g.gx(p[0]) - 3, Y(p[1]) - 3, g.gx(p[0]) + 3, Y(p[1]) + 3]); });
      if(u >= 0.999){ var F2 = EL.fit(P);
        L.push([S.set === 'linear' ? 'is-bad' : 'is-fit', S.set === 'linear' ? 'not a line: these data are not exponential' : 'slope ' + mn(EL.semiShown(F2).m) + ', intercept ' + mn(EL.semiShown(F2).c), [[(g.x0 + g.x1) / 2, g.t + 8, 'middle'], [(g.x0 + g.x1) / 2, g.b - 16, 'middle']], true, 1]); }
      L.push(['is-ink', D.name, [[g.x1 - 4, g.b - 14, 'end'], [g.x1 - 4, g.t + 30, 'end']], false, 0]);
    }
    function causeSemilog(){
      // slope and intercept to four decimals; b and a computed from those shown exponents (EL.semiShown)
      var D = ds(), F = EL.fit(D.pts), Z = EL.semiShown(F), zm = mn(Z.m);
      if(S.logy < 0.5) cause.set([{ t: D.name.toLowerCase(), role: 'ink' }, { t: 'y against x: ' + (S.set === 'linear' ? 'a line' : 'a curve'), role: 'E' }]);
      else if(S.set === 'linear') cause.set([{ t: 'log₁₀ y against x', role: 'L' }, { t: 'it bends', role: 'bad' }, { t: 'not exponential', role: 'bad' }]);
      else cause.set([{ t: 'slope ' + zm + ' → b = 10^' + zm + ' ≈ ' + Z.b, role: 'E', say: 'a line of slope ' + zm + ', so b = 10 to the ' + zm + ', about ' + Z.b }, { t: 'intercept ' + mn(Z.c) + ' → a = 10^' + mn(Z.c) + ' ≈ ' + Z.a, role: 'E', join: '+' }], 'A line:');
    }
    function morphLog(to){
      if(raf) cancelAnimationFrame(raf);
      var from = S.logy; S.took = false;
      if(K.reduced()){ S.logy = to; paintStraight(); draw(); flash(); done(); return; }
      var t0 = now();
      (function f(){ var u = Math.min(1, (now() - t0) / 700), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; S.logy = from + (to - from) * e; draw(); if(u < 1) raf = requestAnimationFrame(f); else { raf = 0; S.logy = to; paintStraight(); draw(); done(); } })();
      function done(){ if(to === 1 && S.set !== 'linear'){ S.took = true; var Z = EL.semiShown(EL.fit(ds().pts)); cause.take(TAKE.semilog + ' Here b ≈ ' + Z.b + ' and a ≈ ' + Z.a + '.'); } say(srState()); }
    }

    /* ---------------------------------------------------- draw */
    function draw(){
      if(!G) return;
      var o = [], L = [], lo = [];
      BOX = STATIC.slice();
      var cover = [];
      KNOBS[S.tab].forEach(function(k){ cover = cover.concat(geoBoxes(k)); });
      // a painted number under a knob or its tag steps aside while covered
      STATICEL.forEach(function(q){ var hid = cover.some(function(c){ return !(q.b[2] + 5 <= c[0] || c[2] + 5 <= q.b[0] || q.b[3] + 5 <= c[1] || c[3] + 5 <= q.b[1]); }); q.e.style.visibility = hid ? 'hidden' : ''; if(hid){ var ix = BOX.indexOf(q.b); if(ix > -1) BOX.splice(ix, 1); } });
      BOX = BOX.concat(cover);
      if(cue.active()){ var cr = layer.el.querySelector('.tk2-cue'); if(cr){ var R0 = cr.getBoundingClientRect(), SR = scene.getBoundingClientRect(), kq = (SR.width / G.W) || 1; BOX.push([(R0.left - SR.left) / kq - 3, (R0.top - SR.top) / kq - 3, (R0.right - SR.left) / kq + 3, (R0.bottom - SR.top) / kq + 3]); } }
      if(S.tab === 'ratios') drawRatios(o, L); else if(S.tab === 'inverse') drawInverse(o, L); else if(S.tab === 'rules') drawRules(o, L); else drawSemilog(o, L);
      gD.innerHTML = o.join('');
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ lab(lo, l[1], l[0], l[2], l[3] ? 13 : 13, !!l[3], !!l[4]); });
      gL.innerHTML = lo.join('');
      if(!S.took){ if(S.tab === 'ratios') causeRatios(); else if(S.tab === 'inverse') causeInverse(); else if(S.tab === 'rules') causeRules(); else causeSemilog(); }
    }
    function srState(){ var c = cause.el.textContent; return c.replace(/→/g, ', ').replace(/\s+/g, ' '); }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === S.tab) return;
      [steps, fold].forEach(function(p){ if(p.playing()) p.stop(); });
      if(raf){ cancelAnimationFrame(raf); raf = 0; }
      hideCue(true);
      S.tab = v; S.took = false;
      chrome(); layout(); flash(); tourDid('tabs');
      say(TAB[v].label + '. ' + srState());
    }
    function chrome(){
      head.purpose(PURPOSE[S.tab]); stage.setAttribute('data-tab', S.tab);
      if(typeof cueO !== 'undefined'){ cueO.text = CUE[S.tab]; cueO.side = S.tab === 'rules' || S.tab === 'ratios' ? 'above' : 'below'; }
      opt.innerHTML = ''; acts.innerHTML = '';
      if(S.tab === 'inverse'){ opt.appendChild(baseSeg); acts.appendChild(fold.el); }
      else if(S.tab === 'rules') opt.appendChild(ruleSeg);
      else if(S.tab === 'semilog'){ opt.appendChild(setSel); paintStraight(); acts.appendChild(straight); }
      else acts.appendChild(steps.el);
      showKnobs();
      if(S.tab === 'rules'){ slideK.el.querySelector('input').setAttribute('aria-label', S.rule === 'quotient' ? 'The slide: drag it to set v, the divisor, under the cursor.' : 'The slide: drag it to put the C scale\u2019s 1 over u on the D scale.'); }
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var CUE = { ratios: 'Drag the step along the shelf', inverse: 'Drag the point along y = bˣ', rules: 'Drag the slide', semilog: 'Press Straighten' };
    var cueO = { key: 'apprecalc-exp-log-lab', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; if(S.tab === 'ratios') return [(G.stepT0 + G.stepT1) / 2, G.stepY - 22]; if(S.tab === 'inverse') return [G.sx(S.px), G.sy(Math.pow(S.ib, S.px)) + 30]; if(S.tab === 'rules') return [G.pos(Math.pow(10, offU())), G.yC - 50]; return [(G.x0 + G.x1) / 2, G.b - 30]; },
      side: S.tab === 'rules' || S.tab === 'ratios' ? 'above' : 'below' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-exp-log-lab', label: 'Show me how', steps: [
      { id: 'tabs', text: 'Each tab shows one idea: adding against multiplying, logs as inverses, the log rules, semi-log plots.', target: function(){ return tabs ? tabs.el : head.el; } },
      { id: 'step', text: 'Drag the knob on the picture: the step, the point, the slide. Everything else follows it.', target: function(){ var k = KNOBS[S.tab][0]; return k ? k.el.querySelector('.tk2-dot') : scene; } },
      { id: 'play', text: 'The button under the picture plays the idea through and ends with the takeaway.', target: function(){ return acts.firstChild || cause.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x === 'point' || x === 'slide' ? 'step' : x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'el2-ref');
    function refHtml(){
      var rows = EL.table(A0, S.m, S.b, NSTEP, 1).map(function(r){ return '<tr><td>' + r.x + '</td><td>' + g3(r.L) + '</td><td>' + (r.dL == null ? '' : '+' + g3(r.dL)) + '</td><td>' + g3(r.E) + '</td><td>' + (r.rE == null ? '' : '×' + g3(r.rE)) + '</td></tr>'; }).join('');
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? tx(data.howItWorks) : '') +
        '<h3>The step table (add or multiply)</h3><table class="el2-tbl"><thead><tr><th scope="col">x</th><th scope="col">L(x)</th><th scope="col">change</th><th scope="col">E(x)</th><th scope="col">ratio</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<h3>What you see</h3><ul><li>Add or multiply: L(x) = 2 + m·x gains m coins each step; E(x) = 2·bˣ is multiplied by b. Both jars count with the same coin, shown on the shelf.</li>' +
        '<li>Inverse: the tracing paper folds along y = x and y = bˣ lands on y = log_b x; the point (a, c) lands on (c, a).</li>' +
        '<li>Log rules: a slide rule\u2019s scales are marked at log₁₀ of each number, so sliding one along the other adds lengths: log u + log v = log(uv). Logs here are base 10; the rules hold in every base.</li>' +
        '<li>Semi-log: Straighten replaces y by log₁₀ y; exponential data y = a·bˣ become the line log₁₀ y = log₁₀ a + x·log₁₀ b.</li></ul>' +
        '<h3>Keys</h3><ul><li>Every knob: arrow keys (Shift: bigger steps), Home and End.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      G = geo(W, H); lastWH = W + 'x' + H;
      drawStatic(); placeAll(); draw(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(scene); }
    else window.addEventListener('resize', layout);
    function boot(){
      chrome(); refHtml(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ [steps, fold].forEach(function(p){ if(p.playing()) p.stop(); }); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); },
      // for the sweep only: window.ApPrecalcExpLogLab is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, EL: EL, cause: cause, views: views, Lv: Lv, Ev: Ev, offU: offU,
        set: function(o){ if(o.tab && o.tab !== S.tab){ if(tabs) tabs.value(o.tab); setTab(o.tab); }
          ['x', 'm', 'b', 'ib', 'px', 'fold', 'rule', 'u', 'v', 'kp', 'set', 'logy'].forEach(function(k){ if(o[k] != null) S[k] = o[k]; });
          if(o.x != null) S.dx = o.x; if(o.set) setSel.value = o.set;
          [[baseSeg, S.ib], [ruleSeg, S.rule]].forEach(function(q){ q[0].querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(q[1]))); }); });
          stepK.value(S.x); mK.value(S.m); bK.value(S.b); ptK.value(S.px); S.px = clamp(S.px, pxMin(), pxMax()); fitRule(); S.took = false; paintStraight();
          if(raf){ cancelAnimationFrame(raf); raf = 0; } drawStatic(); placeAll(); draw();
          if(S.tab === 'inverse' && S.fold >= 1){ S.took = true; cause.take(TAKE.inverse); } } }
    };
  }

  /* ============================================================ test yourself */
  function texify(p){
    p.text = '<div class="el-ptext">' + tx(p.text) + '</div>'; p.solution = p.solution.map(tx);
    p.steps.forEach(function(s){
      s.label = tx(s.label); if(s.hint) s.hint = tx(s.hint);
      if(s.options) s.options = s.options.map(function(o){ return '<span class="el-opt">' + tx(o) + '</span>'; });
      if(s.why) s.why = s.why.map(tx);
      if(s.cell && s.cell.mistakes) s.cell.mistakes.forEach(function(m){ m.why = tx(m.why); });
    });
    return p;
  }
  var METHOD = {
    type: 'Check that the x steps are equal, then compute the differences and the ratios of the outputs. Name the one that is constant, with its value.',
    k: 'Linear: subtract consecutive outputs. Exponential: divide each output by the one before it.',
    next: 'One more step: add the difference (linear) or multiply by the ratio (exponential).',
    a: 'At x = 0, a·b⁰ = a.',
    b: 'Divide the later value by a to get bᵏ, then take the k-th root.',
    pred: 'Use the stored b (every digit) in a·bˣ; round only the final answer.',
    lx: 'Inverse functions swap coordinates: (a, c) on y = bˣ becomes (c, a) on y = log_b x.',
    ly: 'The y-coordinate on the log graph is the exponent.',
    val: 'log_b N asks: b to what power gives N?',
    pow: 'Power rule: log_b(Pᵐ) = m·log_b P.',
    comb: 'Product: add the logs. Quotient: subtract. A root is the power 1/2.',
    m: 'Slope = rise / run between the two points of the line.',
    form: 'log_b y = x means b^x = y: the base stays the base, the exponent is the value of the log.',
    eval: 'Write the base and the argument as powers of one number, then divide the exponents.',
    solve: 'Undo a log with a power: log_b x = k means x = b^k.',
    eq: 'Write both sides as powers of one base; then the exponents are equal.',
    iso: 'Get the power alone first: undo the adding, then the multiplying.',
    arg: 'Get the log alone, then undo it with a power of the base.',
    x: 'Finish solving for x. A log equation: check that the argument is positive.'
  };
  function quiz(host, data){
    var cur = null;
    T.drill(host, data, { slug: 'exp-log-lab', noun: 'drill', typeLabel: 'Problem type', textOnStage: true,
      types: EL.KINDS.map(function(k){ return { value: k, label: EL.TITLE[k] }; }),
      generate: function(r, ctx, type){ return texify(EL.generate(r, ctx, type)); },
      title: function(p){ return p.title; },
      extra: function(el, p){ cur = figure(el, p); },
      onStep: function(s){ if(cur) cur.done(s.key); },
      onTry: function(s, t){ if(!cur || t.ok || t.shown || !isFinite(t.value)) return false; return cur.yours(s.key, t.value); },
      method: function(s, p){ return p.type === 'semilog' && s.key === 'b' ? 'The slope is log₁₀ b, so b = 10^slope.' : p.type === 'semilog' && s.key === 'a' ? 'The intercept is log₁₀ a, so a = 10^intercept.' : METHOD[s.key] || ''; }
    });
  }
  /* The drill figure: the problem's points and curves, more as you answer. */
  function figure(el, p){
    if(p.type === 'rules' || p.type === 'forms' || p.type === 'equations') return null;
    var box = document.createElement('div'); box.className = 'el-figwrap';
    box.innerHTML = '<div class="el-plotwrap el-fig-plot"><svg class="el-svg" role="img"></svg></div>';
    el.appendChild(box);
    var svg = box.querySelector('svg'), wrap = box.querySelector('.el-fig-plot'), got = {}, mine = null, V = p.values;
    function draw(){
      var sz = sizeOf(wrap, 420, 260), w = sz[0], h = sz[1], o = [], G;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      if(p.type === 'table'){
        var xs = V.xs, ys = V.ys.concat([V.next]), hx = V.h, all = ys.concat(mine != null ? [mine] : []);
        var lo = Math.min(0, Math.min.apply(null, all)), hi = Math.max.apply(null, all);
        G = frameOf(w, h, [Math.max(0, xs[0] - hx), xs[3] + 1.6 * hx], [lo < 0 ? -niceUp(-lo * 1.15) : 0, niceUp(hi * 1.15)]);
        o.push(axes(G, { xLabel: 'x', yLabel: 'g(x)' }));
        if(got.type) o.push(path(G, V.lin ? function(x){ return V.ys[0] + V.k * (x - xs[0]) / hx; } : function(x){ return V.ys[0] * Math.pow(V.k, (x - xs[0]) / hx); }, G.x[0], G.x[1], 'el-curve el-E is-faint'));
        xs.forEach(function(x, i){ o.push(dot(G, x, V.ys[i], 'el-pt el-data')); if(i && got.k) o.push(label(G, (x + xs[i - 1]) / 2, (V.ys[i] + V.ys[i - 1]) / 2, V.lin ? (V.k > 0 ? '+' : '') + mn(g3(V.k)) : '×' + g3(V.k), 'el-E', 'middle', 0, -10)); });
        if(got.next) o.push(dot(G, xs[3] + hx, V.next, 'el-pt el-r', 6), label(G, xs[3] + hx, V.next, g3(V.next), 'el-r', 'end', -9, -8));
        if(mine != null) o.push(dot(G, xs[3] + hx, mine, 'el-yours', 6), label(G, xs[3] + hx, mine, 'yours', 'el-yours-t', 'start', 9, 4));
      } else if(p.type === 'model'){
        var top = Math.max(V.a, V.yk, got.pred ? V.pred : 0, mine && mine.k === 'pred' ? mine.v : 0);
        G = frameOf(w, h, [0, V.t + 1], [0, niceUp(top * 1.15)]);
        o.push(axes(G, { xLabel: 'x', yLabel: 'y' }));
        if(got.b) o.push(path(G, function(x){ return V.a * Math.pow(V.B, x); }, 0, V.t + 1, 'el-curve el-E'));
        if(mine && mine.k === 'b') o.push(path(G, function(x){ return V.a * Math.pow(mine.v, x); }, 0, V.t + 1, 'el-curve el-yours-c'));
        o.push(dot(G, 0, V.a, 'el-pt el-data'), dot(G, V.k, V.yk, 'el-pt el-data'));
        o.push(label(G, V.k, V.yk, '(' + V.k + ', ' + g3(V.yk) + ')', '', 'start', 8, -8));
        if(got.pred) o.push(dot(G, V.t, V.pred, 'el-pt el-r', 6), label(G, V.t, V.pred, g3(V.pred), 'el-r', 'end', -9, -8));
        if(mine && mine.k === 'pred') o.push(dot(G, V.t, mine.v, 'el-yours', 6), label(G, V.t, mine.v, 'yours', 'el-yours-t', 'start', 9, 4));
      } else if(p.type === 'inverse'){
        var b = V.b, lim = Math.max(4, Math.min(300, niceUp(Math.max(V.N, Math.abs(V.k)) * 1.15))), lo2 = -Math.max(3, Math.abs(V.k) + 1);
        G = frameOf(w, h, [lo2, lim], [lo2, lim], { square: true });
        o.push(axes(G, {}));
        o.push('<line class="el-mirror" x1="' + r1(G.sx(lo2)) + '" y1="' + r1(G.sy(lo2)) + '" x2="' + r1(G.sx(lim)) + '" y2="' + r1(G.sy(lim)) + '"/>');
        o.push(path(G, function(x){ return Math.pow(b, x); }, lo2, lim, 'el-curve el-E', 400));
        o.push(dot(G, V.k, V.N, 'el-pt el-E', 6));
        if(got.lx || got.ly){ o.push(path(G, function(x){ return Math.log(x) / Math.log(b); }, 1e-4, lim, 'el-curve el-L', 400)); }
        if(got.ly){ o.push('<line class="el-swap" x1="' + r1(G.sx(V.k)) + '" y1="' + r1(G.sy(V.N)) + '" x2="' + r1(G.sx(V.N)) + '" y2="' + r1(G.sy(V.k)) + '"/>', dot(G, V.N, V.k, 'el-pt el-L', 6)); }
        if(mine) o.push('<line class="el-yours-l" x1="' + r1(G.sx(mine.k === 'lx' ? mine.v : G.x[0])) + '" y1="' + r1(G.sy(mine.k === 'lx' ? G.y[0] : mine.v)) + '" x2="' + r1(G.sx(mine.k === 'lx' ? mine.v : G.x[1])) + '" y2="' + r1(G.sy(mine.k === 'lx' ? G.y[1] : mine.v)) + '"/>');
      } else {
        var y0 = V.c, y1 = V.y1, ylo = Math.min(0, y0, y1) - 0.3, yhi = Math.max(y0, y1) + 0.4;
        G = frameOf(w, h, [0, V.x1 * 1.2], [ylo, yhi], { L: w < 420 ? 40 : 48 });
        o.push(axes(G, { xLabel: 'x', yLabel: 'log₁₀ y' }));
        o.push('<line class="el-curve el-fit" x1="' + r1(G.sx(0)) + '" y1="' + r1(G.sy(y0)) + '" x2="' + r1(G.sx(V.x1 * 1.2)) + '" y2="' + r1(G.sy(y0 + V.m * V.x1 * 1.2)) + '"/>');
        o.push(dot(G, 0, y0, 'el-pt el-data', 6), dot(G, V.x1, y1, 'el-pt el-data', 6));
        o.push(label(G, V.x1, y1, '(' + V.x1 + ', ' + g3(y1) + ')', '', 'end', -8, -10));
        if(got.m){ o.push('<line class="el-rise el-E" x1="' + r1(G.sx(0)) + '" y1="' + r1(G.sy(y0)) + '" x2="' + r1(G.sx(V.x1)) + '" y2="' + r1(G.sy(y0)) + '"/><line class="el-rise el-E" x1="' + r1(G.sx(V.x1)) + '" y1="' + r1(G.sy(y0)) + '" x2="' + r1(G.sx(V.x1)) + '" y2="' + r1(G.sy(y1)) + '"/>', label(G, V.x1, (y0 + y1) / 2, 'slope ' + g3(V.m), 'el-E', 'start', 8, 4)); }
        if(got.b) o.push(label(G, V.x1 * 0.5, y0 + V.m * V.x1 * 0.5, 'b = 10^' + g3(V.m) + ' ≈ ' + f3(V.b), 'el-r', 'middle', 0, V.m > 0 ? 22 : -14));
      }
      svg.innerHTML = o.join('');
      svg.setAttribute('aria-label', p.type === 'table' ? 'The table\'s points plotted' : p.type === 'model' ? 'The two data points of the model' : p.type === 'inverse' ? 'Graph of y = ' + V.b + ' to the x with the given point' : 'The semi-log line through the two given points');
    }
    observe(wrap, draw); draw(); setTimeout(draw, 0);
    return {
      done: function(k){ got[k] = true; mine = null; draw(); },
      yours: function(k, v){
        if(p.type === 'table' && k === 'next'){ mine = v; draw(); return true; }
        if(p.type === 'model' && (k === 'pred' || k === 'b') && v > 0){ mine = { k: k, v: v }; draw(); return true; }
        if(p.type === 'inverse' && (k === 'lx' || k === 'ly')){ mine = { k: k, v: v }; draw(); return true; }
        return false;
      }
    };
  }
  function boot(){
    T.mount('exp-log-lab', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'exp-log-lab',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcExpLogLab = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
