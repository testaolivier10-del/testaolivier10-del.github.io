/* Rate of change (simulator, free; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.rateOfChange (precalculus/assets/tools/math/rate-of-change.js).

   EXPLORE (tools v2, docs/tools-v2-pcalc-rate-of-change-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   A situation (taxi, ball, water level, tea, bacteria, typing speed) is drawn on a card beside its graph, showing the
   value at the knob's input. Two tabs, one idea each:
     1. Equal intervals: drag the start along the curve; 2 to 4 equal intervals follow, each a colored secant ramp.
        The slopes stand as bars of the same colors on their own card, with arrows for how each slope changes from
        the one before: rising slopes, the rate of change is increasing, concave up; falling, concave down. The cause
        line keeps "f is increasing" and "its rate of change is increasing" apart (precalculus wording).
     2. Estimate on a secant: drag the input between the two ends of a secant line (small knobs on the curve). The
        estimate sits on the line, the true value on the curve, the gap tinted over or under, the region between them
        tinted by the concavity on the interval.
   "?" holds how it works, the table of the current rates and the keys.

   TEST YOURSELF (the shared drill): four kinds; the concavity kind asks both questions since tools v2 (step "both").
   Record ids rate-of-change:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Rates & keys'); })();
  if(!T || !M || !M.rateOfChange || M.rateOfChange.stub || !P) return;
  var RC = M.rateOfChange, esc = T.esc;
  function html(s){ return X ? X.html(s) : s; }
  function tex(s){ return X ? X.render(s) : esc(s); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function num(v, d){ return RC.n(v, d == null ? 2 : d).replace(/^-/, '−'); }

  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-rate-of-change-brief.md) */
  var uid = 0, COLS2 = ['i1', 'i2', 'i3', 'i4'];
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  function n3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); return mn(s === '-0' ? '0' : s); }
  /* "= 7.9" when three decimals are exact, "≈ 61.267" when rounded */
  function eq3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); if(s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-9 ? '= ' : '≈ ') + mn(s); }
  function xs(v){ return mn(String(+(+v).toFixed(2))); }
  var TAB = { equal: { label: 'Equal intervals', short: 'Intervals' }, estimate: { label: 'Estimate on a secant', short: 'Estimate' } };
  var PURPOSE = { equal: 'Over equal intervals, rising slopes mean concave up; falling slopes, concave down.', estimate: 'A secant line overestimates where the graph is concave up, underestimates where concave down.' };

  function explore(host, data){
    var K = window.LevlKit2, id = 'rc' + (++uid);
    var ctxs = (data.functions || []).map(function(f){ return f.id; }).filter(function(k){ return RC.FUNCS[k]; });
    if(!ctxs.length) ctxs = RC.ORDER.slice();
    var S = { tab: 'equal', mode: 'explore', ctx: ctxs.indexOf('ball') > -1 ? 'ball' : ctxs[0], a: 0, d: 1, n: 3, p: 0.5, q: 3, x0: 1.5, shown: null };
    var G = null, LS = null, raf = 0, BOX = [], STATIC = [];
    function F(){ return RC.FUNCS[S.ctx]; }
    var STEP = { taxi: 0.25, ball: 0.1, cubic: 0.1, cooling: 0.25, growth: 0.25, learning: 0.25 };
    function st(){ return STEP[S.ctx] || 0.25; }
    function snap(v){ var s = st(); return Math.round(v / s) * s; }
    function fitCtx(){ var f = F(); S.a = f.start; S.n = 3; S.d = Math.max(st(), snap((f.dom[1] - f.dom[0]) / 6)); /* room to drag the start */ var w = f.dom[1] - f.dom[0]; S.p = snap(f.dom[0] + w * 0.15); S.q = snap(f.dom[0] + w * 0.6); S.x0 = snap((S.p + S.q) / 2); clampAll(); }
    function clampAll(){ var f = F(); S.d = Math.max(st(), Math.min(S.d, (f.dom[1] - f.dom[0]) / S.n)); S.a = Math.max(f.dom[0], Math.min(S.a, f.dom[1] - S.n * S.d)); S.a = +snap(S.a).toFixed(4); S.d = +snap(S.d).toFixed(4); if(S.a + S.n * S.d > f.dom[1] + 1e-9) S.a = +(f.dom[1] - S.n * S.d).toFixed(4); S.p = Math.max(f.dom[0], Math.min(S.p, f.dom[1] - st())); S.q = Math.max(S.p + st(), Math.min(S.q, f.dom[1])); S.x0 = Math.max(S.p, Math.min(S.x0, S.q)); }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'rc2');
    var tabs = K.tabs({ label: 'What the tool shows', items: ['equal', 'estimate'].map(function(v){ return { value: v, label: TAB[v].label, short: TAB[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'rc2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var ctxSel = el('select', 'rc2-sel'); ctxSel.setAttribute('aria-label', 'Situation');
    ctxs.forEach(function(k){ var o = document.createElement('option'); o.value = k; o.textContent = RC.FUNCS[k].name; ctxSel.appendChild(o); });
    ctxSel.value = S.ctx;
    ctxSel.addEventListener('change', function(){ S.ctx = ctxSel.value; fitCtx(); grow(); layout(); flash(); hideCue(true); tourDid('opt'); });
    var nSeg = el('div', 'rc2-seg'); nSeg.setAttribute('role', 'group'); nSeg.setAttribute('aria-label', 'Number of equal intervals');
    nSeg.innerHTML = '<span class="rc2-seg-k" aria-hidden="true">Intervals</span>' + [2, 3, 4].map(function(k){ return '<button type="button" data-n="' + k + '">' + k + '</button>'; }).join('');
    nSeg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b || b.disabled) return; S.n = +b.getAttribute('data-n'); clampAll(); paintSeg(); grow(); placeAll(); draw(); hideCue(true); });
    function paintSeg(){ var f = F(); nSeg.querySelectorAll('button').forEach(function(b){ var k = +b.getAttribute('data-n'); b.setAttribute('aria-pressed', String(k === S.n)); b.disabled = S.a + k * S.d > f.dom[1] + 1e-9; b.title = b.disabled ? 'Move the start left or make the intervals shorter to fit ' + k : ''; }); }

    var scene = el('div', 'rc2-scene');
    scene.innerHTML = '<svg class="rc2-svg" role="img" aria-label="" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs><filter id="' + id + '-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".16"/></filter><clipPath id="' + id + '-clip"><rect x="0" y="0" width="10" height="10"/></clipPath><linearGradient id="' + id + '-tea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="rc2s-t0"/><stop offset="1" class="rc2s-t1"/></linearGradient></defs><g class="rc2-static"></g><g class="rc2-dyn"></g><g class="rc2-labs"></g></svg>';
    stage.appendChild(scene);
    var svg = scene.querySelector('svg'), gS = svg.querySelector('.rc2-static'), gD = svg.querySelector('.rc2-dyn'), gL = svg.querySelector('.rc2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'rc2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- geometry: the story (top left), the slopes (bottom left), the graph */
    function geo(W, H){
      var g = { W: W, H: H, phone: W < 520 }, wide = W >= 700 && W / H >= 1.1;
      g.wide = wide;
      if(wide){ var cw = Math.round(Math.max(170, Math.min(270, W * 0.24))); g.side = [10, 10, cw, H - 10]; g.story = [10, 10, cw, S.tab === 'equal' ? Math.round(H * 0.42) : H - 10]; g.bars = [10, g.story[3] + 10, cw, H - 10]; g.L = cw + 64; g.R = W - 20; g.T = 22; g.B = H - (S.tab === 'estimate' ? 82 : 64); }
      else { var bh = Math.round(Math.max(172, Math.min(210, H * 0.38))); g.story = [10, 10, S.tab === 'equal' ? Math.round(W * 0.42) : W - 10, bh]; g.bars = [g.story[2] + 8, 10, W - 10, bh]; g.L = 50; g.R = W - 16; g.T = bh + 26; g.B = H - (S.tab === 'estimate' ? 82 : 64); }
      var f = F(), lo = Infinity, hi = -Infinity;
      for(var i = 0; i <= 200; i++){ var y = f.f(f.dom[0] + (f.dom[1] - f.dom[0]) * i / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if(lo > 0 && lo < (hi - lo) * 0.8) lo = 0;
      var pad = (hi - lo) * 0.1; g.y = [lo - (lo === 0 ? 0 : pad), hi + pad]; g.x = f.dom;
      g.sx = function(v){ return g.L + (v - g.x[0]) / (g.x[1] - g.x[0]) * (g.R - g.L); };
      g.ix = function(p){ return g.x[0] + (p - g.L) / (g.R - g.L) * (g.x[1] - g.x[0]); };
      g.sy = function(v){ return g.T + (g.y[1] - v) / (g.y[1] - g.y[0]) * (g.B - g.T); };
      return g;
    }

    /* ---------------------------------------------------- the knobs */
    function bnd(){ return G ? [8, 8, G.W - 8, G.H - 8] : null; }
    function onCurve(v){ return G ? [G.sx(v), G.sy(F().f(v))] : null; }
    function curveDir(v){ var f = F().f, h = (F().dom[1] - F().dom[0]) / 400, s = (G.sy(f(v + h)) - G.sy(f(v - h))) / (G.sx(v + h) - G.sx(v - h)); return Math.atan(s) * 180 / Math.PI; }
    function nearX(x, y, lo, hi){ var f = F().f, best = lo, bd = 1e9; for(var t = lo; t <= hi + 1e-9; t += st() / 4){ var d = Math.hypot(G.sx(t) - x, G.sy(f(t)) - y); if(d < bd){ bd = d; best = t; } } return +Math.max(lo, Math.min(hi, snap(best))).toFixed(4); }
    var aK = K.handle(layer, { key: 'apprecalc-rate-of-change-drag', label: 'Start of the first interval: drag it along the curve. The equal intervals follow it.',
      value: 0, min: -100, max: 100, step: 0.05,
      at: function(){ return onCurve(S.a); }, dir: function(){ return curveDir(S.a); },
      pick: function(x, y){ var f = F(); return nearX(x, y, f.dom[0], f.dom[1] - S.n * S.d); },
      keys: function(v, k, sh){ var f = F(), s = st() * (sh ? 4 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(f.dom[1] - S.n * S.d, +(S.a + s).toFixed(4)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(f.dom[0], +(S.a - s).toFixed(4)); if(k === 'Home') return f.dom[0]; if(k === 'End') return +(f.dom[1] - S.n * S.d).toFixed(4); return null; },
      tag: function(){ return F().x + ' = ' + xs(S.a); }, valuetext: function(){ return srState(); }, bounds: bnd,
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.a = v; hideCue(true); tourDid('knob'); paintSeg(); placeAll(); draw(); } });
    var dK = K.handle(layer, { key: 'apprecalc-rate-of-change-width', quiet: true, label: 'Width of each interval: drag along the axis.',
      value: 1, min: 0, max: 100, step: 0.05,
      at: function(){ return G ? [G.sx(S.a + S.d), G.B] : null; }, dir: function(){ return 0; }, tagSide: function(){ return 'down'; },
      pick: function(x){ var f = F(), w = snap(G.ix(x) - S.a); return +Math.max(st(), Math.min((f.dom[1] - S.a) / S.n, w)).toFixed(4); },
      keys: function(v, k, sh){ var f = F(), s = st() * (sh ? 4 : 1), mx = (f.dom[1] - S.a) / S.n; if(k === 'ArrowRight' || k === 'ArrowUp') return +Math.min(mx, S.d + s).toFixed(4); if(k === 'ArrowLeft' || k === 'ArrowDown') return +Math.max(st(), S.d - s).toFixed(4); return null; },
      tag: function(){ return 'width ' + xs(S.d); }, bounds: bnd, valuetext: function(){ return 'Each interval is ' + xs(S.d) + ' ' + F().xus + ' wide. ' + srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.d = v; hideCue(true); paintSeg(); placeAll(); draw(); } });
    var pK = K.handle(layer, { key: 'apprecalc-rate-of-change-p', quiet: true, label: 'Left end of the secant line: drag along the curve.', value: 0, min: -100, max: 100, step: 0.05,
      at: function(){ return onCurve(S.p); }, dir: function(){ return curveDir(S.p); },
      pick: function(x, y){ return nearX(x, y, F().dom[0], S.q - st()); },
      keys: function(v, k, sh){ var s = st() * (sh ? 4 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(S.q - st(), +(S.p + s).toFixed(4)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(F().dom[0], +(S.p - s).toFixed(4)); return null; },
      tag: function(){ return F().x + ' = ' + xs(S.p); }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.p = v; if(S.x0 < S.p) S.x0 = S.p; hideCue(true); placeAll(); draw(); } });
    var qK = K.handle(layer, { key: 'apprecalc-rate-of-change-q', quiet: true, label: 'Right end of the secant line: drag along the curve.', value: 0, min: -100, max: 100, step: 0.05,
      at: function(){ return onCurve(S.q); }, dir: function(){ return curveDir(S.q); },
      pick: function(x, y){ return nearX(x, y, S.p + st(), F().dom[1]); },
      keys: function(v, k, sh){ var s = st() * (sh ? 4 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(F().dom[1], +(S.q + s).toFixed(4)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(S.p + st(), +(S.q - s).toFixed(4)); return null; },
      tag: function(){ return F().x + ' = ' + xs(S.q); }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.q = v; if(S.x0 > S.q) S.x0 = S.q; hideCue(true); placeAll(); draw(); } });
    var xK = K.handle(layer, { key: 'apprecalc-rate-of-change-x', label: 'The input to estimate at: drag along the axis between the two ends.', value: 0, min: -100, max: 100, step: 0.05,
      at: function(){ return G ? [G.sx(S.x0), G.B + 20] : null; }, dir: function(){ return 0; },
      pick: function(x){ return +Math.max(S.p, Math.min(S.q, snap(G.ix(x)))).toFixed(4); },
      keys: function(v, k, sh){ var s = st() * (sh ? 4 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(S.q, +(S.x0 + s).toFixed(4)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(S.p, +(S.x0 - s).toFixed(4)); return null; },
      tag: function(){ return F().x + ' = ' + xs(S.x0); }, tagSide: function(){ return 'down'; }, bounds: bnd, valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.x0 = v; hideCue(true); tourDid('knob'); placeAll(); draw(); } });
    var KNOBS = { equal: [aK, dK], estimate: [xK, pK, qK] };
    function placeAll(){ if(!G) return; [aK, dK, pK, qK, xK].forEach(function(k){ k.hide(KNOBS[S.tab].indexOf(k) < 0); });
      aK.value(S.a); dK.value(S.d); pK.value(S.p); qK.value(S.q); xK.value(S.x0); KNOBS[S.tab].forEach(function(k){ k.place(); }); }

    /* ---------------------------------------------------- labels */
    var MC = null, MW = {};
    function textW(s, fs){ fs = fs || 13; var key = fs + '|' + s; if(MW[key]) return MW[key]; if(!MC){ try{ MC = document.createElement('canvas').getContext('2d'); }catch(e){} } var w = String(s).length * fs * 0.64;
      if(MC){ MC.font = '800 ' + fs + 'px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); w = MC.measureText(String(s)).width; } return (MW[key] = w); }
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 5 <= c[0] || c[2] + 5 <= b[0] || b[3] + 5 <= c[1] || c[3] + 5 <= b[1]); }); }
    function inside(b, R){ R = R || [8, 8, G.W - 8, G.H - 8]; return b[0] >= R[0] && b[1] >= R[1] && b[2] <= R[2] && b[3] <= R[3]; }
    function lab(o, s, cls, cands, pill, R, fs){
      fs = fs || 13; var w = textW(s, fs) + (pill ? 18 : 6), h = pill ? 22 : 16;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(!inside(b, R) || hits(b)) continue;
        BOX.push(b);
        if(c[3]){ var lx = Math.max(b[0], Math.min(b[2], c[3][0])), ly = c[3][1] > b[3] ? b[3] : b[1]; o.push('<line class="rc2-lead" x1="' + r1(lx) + '" y1="' + r1(ly) + '" x2="' + r1(c[3][0]) + '" y2="' + r1(c[3][1]) + '"/>'); }
        o.push('<g class="rc2-lab ' + (c[4] || cls) + '">' + (pill ? '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + h + '" rx="11"/>' : '') + '<text class="rc2-lt" x="' + r1(b[0] + w / 2) + '" y="' + r1(c[1] + fs * 0.35) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(s) + '</text></g>');
        return b;
      }
      return null;
    }
    function tb(x, y, s, fs, anchor){ var w = textW(s, fs) + 4, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, y - fs, x0 + w, y + 3]; }

    /* ---------------------------------------------------- the static layer: paper, cards, grid, axes */
    function card(o, R, cls){ o.push('<rect class="rc2-card ' + (cls || '') + '" x="' + R[0] + '" y="' + R[1] + '" width="' + (R[2] - R[0]) + '" height="' + (R[3] - R[1]) + '" rx="10" filter="url(#' + id + '-sh)"/>'); }
    function drawStatic(){
      if(!G) return;
      var g = G, o = [], f = F(), xt = P.ticks(g.x[0], g.x[1], g.phone ? 5 : 9), yt = P.ticks(g.y[0], g.y[1], g.phone ? 4 : 6);
      STATIC = [];
      var paperR = [g.wide ? g.side[2] + 10 : 10, g.wide ? 10 : g.story[3] + 8, g.W - 10, g.H - 10];
      card(o, paperR, 'is-paper'); card(o, g.story, 'is-story'); if(S.tab === 'equal') card(o, g.bars, 'is-bars');
      o.push('<g class="rc2-grid">' + xt.map(function(v){ return '<line x1="' + r1(g.sx(v)) + '" y1="' + r1(g.T) + '" x2="' + r1(g.sx(v)) + '" y2="' + r1(g.B) + '"/>'; }).join('') + yt.map(function(v){ return '<line x1="' + r1(g.L) + '" y1="' + r1(g.sy(v)) + '" x2="' + r1(g.R) + '" y2="' + r1(g.sy(v)) + '"/>'; }).join('') + '</g>');
      var ax = g.y[0] <= 0 && g.y[1] >= 0 ? g.sy(0) : g.B; g.ax = ax;
      o.push('<g class="rc2-axis"><line x1="' + r1(g.L) + '" y1="' + r1(g.B) + '" x2="' + r1(g.R) + '" y2="' + r1(g.B) + '"/><line x1="' + r1(g.L) + '" y1="' + r1(g.T) + '" x2="' + r1(g.L) + '" y2="' + r1(g.B) + '"/></g>');
      xt.forEach(function(v){ var s = mn(+v.toPrecision(6)), x = g.sx(v); STATIC.push(tb(x, g.B + 18, s, 12.5, 'middle')); o.push('<text class="rc2-tk" x="' + r1(x) + '" y="' + r1(g.B + 18) + '" text-anchor="middle">' + s + '</text>'); });
      yt.forEach(function(v){ var s = mn(+v.toPrecision(6)), y = g.sy(v) + 4; STATIC.push(tb(g.L - 6, y, s, 12.5, 'end')); o.push('<text class="rc2-tk" x="' + r1(g.L - 6) + '" y="' + r1(y) + '" text-anchor="end">' + s + '</text>'); });
      var axl = f.x + ' (' + f.xus + ')'; STATIC.push(tb(g.R - 2, g.B - 8, axl, 12.5, 'end')); o.push('<text class="rc2-axl" x="' + r1(g.R - 2) + '" y="' + r1(g.B - 8) + '" text-anchor="end">' + esc(axl) + '</text>');
      var yl = f.fn + ' (' + f.yu + ')'; STATIC.push(tb(g.L + 8, g.T + 12, yl, 12.5, 'start')); o.push('<text class="rc2-axl" x="' + r1(g.L + 8) + '" y="' + r1(g.T + 12) + '">' + esc(yl) + '</text>');
      // the curve
      var pts = []; for(var i = 0; i <= 300; i++){ var x = f.dom[0] + (f.dom[1] - f.dom[0]) * i / 300; pts.push(r1(g.sx(x)) + ' ' + r1(g.sy(f.f(x)))); }
      o.push('<path class="rc2-curve" d="M' + pts.join('L') + '"/>');
      gS.innerHTML = o.join('');
      var cp = svg.querySelector('#' + id + '-clip rect'); if(cp){ cp.setAttribute('x', r1(g.L)); cp.setAttribute('y', r1(g.T)); cp.setAttribute('width', r1(g.R - g.L)); cp.setAttribute('height', r1(g.B - g.T)); }
    }

    /* ---------------------------------------------------- the story: the situation drawn at the knob's input */
    function story(o, L, x){
      var R = G.story, f = F(), v = f.f(x), w = R[2] - R[0], h = R[3] - R[1], cx = (R[0] + R[2]) / 2, k = S.ctx;
      var lo = G.y[0], hi = G.y[1], u = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
      var top = R[1] + 28, bot = R[3] - 12, ih = bot - top;
      if(ih > 240){ top += (ih - 240) / 2; bot = top + 240; ih = 240; }
      L.push([f.name, 'is-m', [[cx, R[1] + 15, 'middle']], false, 6, R, 12.5]);
      if(k === 'taxi'){
        var tw = Math.min(w - 24, 150), tx = cx - tw / 2, ty = bot - 34;
        o.push('<rect class="rc2-road" x="' + (R[0] + 6) + '" y="' + r1(bot - 8) + '" width="' + (w - 12) + '" height="8" rx="3"/>');
        o.push('<rect class="rc2-taxi" x="' + r1(tx) + '" y="' + r1(ty) + '" width="' + r1(tw) + '" height="24" rx="8"/><path class="rc2-taxi" d="M' + r1(tx + tw * 0.2) + ' ' + r1(ty) + 'L' + r1(tx + tw * 0.32) + ' ' + r1(ty - 14) + 'L' + r1(tx + tw * 0.7) + ' ' + r1(ty - 14) + 'L' + r1(tx + tw * 0.82) + ' ' + r1(ty) + 'Z"/>');
        o.push('<rect class="rc2-win" x="' + r1(tx + tw * 0.34) + '" y="' + r1(ty - 11) + '" width="' + r1(tw * 0.15) + '" height="10" rx="2"/><rect class="rc2-win" x="' + r1(tx + tw * 0.52) + '" y="' + r1(ty - 11) + '" width="' + r1(tw * 0.15) + '" height="10" rx="2"/>');
        [0.22, 0.78].forEach(function(q){ o.push('<circle class="rc2-wheel" cx="' + r1(tx + tw * q) + '" cy="' + r1(ty + 24) + '" r="7"/>'); });
        var mw = 96, mx = cx - mw / 2, my = top + 2;
        o.push('<rect class="rc2-meter" x="' + r1(mx) + '" y="' + r1(my) + '" width="' + mw + '" height="30" rx="6"/>');
        L.push(['$' + (Math.round(v * 100) / 100).toFixed(2), 'is-meter', [[cx, my + 15, 'middle']], false, 6, R, 14]);
      } else if(k === 'ball'){
        var rx = R[0] + 34, ry0 = bot, ry1 = top + 6;
        o.push('<rect class="rc2-bldg" x="' + r1(R[2] - 46) + '" y="' + r1(top + ih * 0.35) + '" width="32" height="' + r1(ih * 0.65) + '" rx="2"/>');
        for(var j = 0; j < 5; j++) o.push('<rect class="rc2-win" x="' + r1(R[2] - 40) + '" y="' + r1(top + ih * 0.4 + j * ih * 0.11) + '" width="7" height="6"/><rect class="rc2-win" x="' + r1(R[2] - 27) + '" y="' + r1(top + ih * 0.4 + j * ih * 0.11) + '" width="7" height="6"/>');
        o.push('<line class="rc2-ruler" x1="' + rx + '" y1="' + r1(ry0) + '" x2="' + rx + '" y2="' + r1(ry1) + '"/>');
        for(var t2 = 0; t2 <= 4; t2++){ var yy = ry0 - (ry0 - ry1) * t2 / 4; o.push('<line class="rc2-ruler" x1="' + (rx - 5) + '" y1="' + r1(yy) + '" x2="' + (rx + 5) + '" y2="' + r1(yy) + '"/>'); }
        var by = ry0 - (ry0 - ry1) * u;
        o.push('<circle class="rc2-ball" cx="' + r1(rx + 26) + '" cy="' + r1(by) + '" r="9"/><path class="rc2-ballhi" d="M' + r1(rx + 21) + ' ' + r1(by - 3) + 'a6 6 0 0 1 6 -5"/>');
        BOX.push([rx + 15, by - 11, rx + 37, by + 11]);   // review S8: the tag never covers the ball (a narrow card at 390)
        L.push([f.fn + '(' + xs(x) + ') ' + eq3(v) + ' m', 'is-a', [[rx + 42, by, 'start'], [rx + 42, by + 22, 'start'], [rx + 42, by - 22, 'start'], [rx + 26, by - 30, 'middle'], [R[0] + 6, by - 30, 'start'], [R[0] + 6, by + 30, 'start'], [cx, bot - 2, 'middle'], [cx, top + 4, 'middle'], [cx, by + 24, 'middle'], [cx, by - 24, 'middle']], true, 6, R, 12]);
      } else if(k === 'cubic'){
        var ww = Math.min(w - 30, 140), wx = cx - ww / 2;
        o.push('<rect class="rc2-wall" x="' + r1(wx - 10) + '" y="' + r1(top) + '" width="10" height="' + r1(ih) + '"/><rect class="rc2-wall" x="' + r1(wx + ww) + '" y="' + r1(top) + '" width="10" height="' + r1(ih) + '"/><rect class="rc2-wall" x="' + r1(wx - 10) + '" y="' + r1(bot) + '" width="' + r1(ww + 20) + '" height="6"/>');
        var wy = bot - ih * u;
        o.push('<rect class="rc2-water" x="' + r1(wx) + '" y="' + r1(wy) + '" width="' + r1(ww) + '" height="' + r1(bot - wy) + '"/><path class="rc2-wave" d="M' + r1(wx) + ' ' + r1(wy) + 'q' + r1(ww / 8) + ' -4 ' + r1(ww / 4) + ' 0t' + r1(ww / 4) + ' 0t' + r1(ww / 4) + ' 0t' + r1(ww / 4) + ' 0"/>');
        L.push([f.fn + '(' + xs(x) + ') ' + eq3(v) + ' ft', 'is-a', [[cx, wy - 14, 'middle'], [cx, wy + 16, 'middle']], true, 6, R, 12.5]);
      } else if(k === 'cooling'){
        var mx2 = cx - 46, my2 = bot - 46;
        o.push('<path class="rc2-mug" d="M' + r1(mx2) + ' ' + r1(my2) + 'h52v34a10 10 0 0 1 -10 10h-32a10 10 0 0 1 -10 -10z"/><path class="rc2-mugh" d="M' + r1(mx2 + 52) + ' ' + r1(my2 + 8) + 'a10 10 0 0 1 0 20"/><rect class="rc2-teaS" x="' + r1(mx2 + 3) + '" y="' + r1(my2 + 4) + '" width="46" height="6" rx="2" fill="url(#' + id + '-tea)"/>');
        var steam = Math.max(0, Math.min(1, (v - 25) / 55));
        [0, 1, 2].forEach(function(q){ o.push('<path class="rc2-steam" opacity="' + r1(steam * 100) / 100 + '" d="M' + r1(mx2 + 12 + q * 14) + ' ' + r1(my2 - 6) + 'c-6 -8 6 -12 0 -22"/>'); });
        var thx = cx + 40, tht = top + 4, thb = bot - 6, thy = thb - (thb - tht - 10) * u;
        o.push('<rect class="rc2-therm" x="' + (thx - 5) + '" y="' + tht + '" width="10" height="' + r1(thb - tht) + '" rx="5"/><circle class="rc2-bulb" cx="' + thx + '" cy="' + r1(thb) + '" r="8"/><rect class="rc2-merc" x="' + (thx - 2.5) + '" y="' + r1(thy) + '" width="5" height="' + r1(thb - thy) + '" rx="2.5"/>');
        L.push([f.fn + '(' + xs(x) + ') ' + eq3(v) + ' °C', 'is-a', [[thx - 12, thy, 'end'], [thx + 14, thy, 'start'], [cx, top + 4, 'middle']], true, 6, R, 12.5]);
      } else if(k === 'growth'){
        var dr = Math.min(w, h) * 0.32, dcx = cx, dcy = (top + bot) / 2 + 4;
        o.push('<ellipse class="rc2-dish" cx="' + r1(dcx) + '" cy="' + r1(dcy) + '" rx="' + r1(dr * 1.25) + '" ry="' + r1(dr) + '"/><ellipse class="rc2-agar" cx="' + r1(dcx) + '" cy="' + r1(dcy) + '" rx="' + r1(dr * 1.12) + '" ry="' + r1(dr * 0.88) + '"/>');
        var nd = Math.min(160, Math.round(v / 4)), sd = 7;
        for(var q2 = 0; q2 < nd; q2++){ sd = (sd * 9301 + 49297) % 233280; var a1 = sd / 233280 * 6.283; sd = (sd * 9301 + 49297) % 233280; var rr = Math.sqrt(sd / 233280) * 0.95; o.push('<circle class="rc2-cell" cx="' + r1(dcx + Math.cos(a1) * rr * dr * 1.1) + '" cy="' + r1(dcy + Math.sin(a1) * rr * dr * 0.84) + '" r="2"/>'); }
        L.push([f.fn + '(' + xs(x) + ') ' + eq3(v) + ' thousand', 'is-a', [[cx, bot - 2, 'middle'], [cx, top + 2, 'middle']], true, 6, R, 12]);
      } else {
        var gr = Math.min(w * 0.3, h * 0.32), gcx = cx, gcy = top + gr + 6;
        o.push('<path class="rc2-gauge" d="M' + r1(gcx - gr) + ' ' + r1(gcy) + 'A' + r1(gr) + ' ' + r1(gr) + ' 0 0 1 ' + r1(gcx + gr) + ' ' + r1(gcy) + '"/>');
        var ang = Math.PI * (1 - u);
        o.push('<line class="rc2-needle" x1="' + r1(gcx) + '" y1="' + r1(gcy) + '" x2="' + r1(gcx + Math.cos(ang) * gr * 0.9) + '" y2="' + r1(gcy - Math.sin(ang) * gr * 0.9) + '"/><circle class="rc2-hub" cx="' + r1(gcx) + '" cy="' + r1(gcy) + '" r="4"/>');
        var kx = cx - Math.min(w - 30, 130) / 2, kw = Math.min(w - 30, 130), ky = gcy + 14;
        o.push('<rect class="rc2-kbd" x="' + r1(kx) + '" y="' + r1(ky) + '" width="' + r1(kw) + '" height="' + r1(Math.max(16, bot - ky - 18)) + '" rx="5"/>');
        for(var row = 0; row < 2; row++) for(var col = 0; col < 8; col++) o.push('<rect class="rc2-key" x="' + r1(kx + 5 + col * (kw - 10) / 8) + '" y="' + r1(ky + 4 + row * 8) + '" width="' + r1((kw - 10) / 8 - 2) + '" height="6" rx="1"/>');
        L.push([f.fn + '(' + xs(x) + ') ' + eq3(v) + ' wpm', 'is-a', [[cx, bot - 4, 'middle'], [cx, gcy + 14, 'middle']], true, 6, R, 12.5]);
      }
    }

    /* ---------------------------------------------------- TAB 1: equal intervals, the slopes and how they change */
    var BARS = null;     // drawn bar values (they grow toward the model's)
    function secs(){ return RC.secants(F().f, S.a, S.d, S.n); }
    function grow(){ var target = secs().map(function(s){ return s.m; }); if(K.reduced() || !BARS || BARS.length !== target.length){ BARS = target.map(function(m){ return K.reduced() ? m : 0; }); }
      if(K.reduced()){ BARS = target; return; }
      if(raf) cancelAnimationFrame(raf); var from = BARS.slice(), t0 = now();
      (function f(){ var u = Math.min(1, (now() - t0) / 420), e = 1 - Math.pow(1 - u, 3); var tg = secs().map(function(s){ return s.m; }); BARS = tg.map(function(m, i){ return (from[i] || 0) + (m - (from[i] || 0)) * e; }); draw(); if(u < 1) raf = requestAnimationFrame(f); else { raf = 0; BARS = null; draw(); } })(); }
    function trendOf(ms){ return RC.trend(ms, 1e-6); }
    function drawEqual(o, L){
      var g = G, f = F(), sc = secs(), ms = sc.map(function(s){ return s.m; }), shown = BARS || ms, tr = trendOf(ms);
      // equal steps: stopwatch ticks on the axis, the secant ramps in their colors
      sc.forEach(function(s, i){
        var x0 = g.sx(s.a), x1 = g.sx(s.b), y0 = g.sy(s.fa), y1 = g.sy(s.fb);
        o.push('<rect class="rc2-band ' + COLS2[i] + '" x="' + r1(x0) + '" y="' + r1(g.T) + '" width="' + r1(x1 - x0) + '" height="' + r1(g.B - g.T) + '"/>');
        o.push('<line class="rc2-ramp ' + COLS2[i] + '" x1="' + r1(x0) + '" y1="' + r1(y0) + '" x2="' + r1(x1) + '" y2="' + r1(y1) + '" clip-path="url(#' + id + '-clip)"/>');
      });
      sc.forEach(function(s, i){ [s.a, s.b].forEach(function(x, k){ if(k && i < sc.length - 1) return; o.push('<line class="rc2-tick" x1="' + r1(g.sx(x)) + '" y1="' + r1(g.B - 7) + '" x2="' + r1(g.sx(x)) + '" y2="' + r1(g.B + 7) + '"/>'); }); });
      sc.forEach(function(s, i){ o.push('<circle class="rc2-pt" cx="' + r1(g.sx(s.a)) + '" cy="' + r1(g.sy(s.fa)) + '" r="4.5"/>'); if(i === sc.length - 1) o.push('<circle class="rc2-pt" cx="' + r1(g.sx(s.b)) + '" cy="' + r1(g.sy(s.fb)) + '" r="4.5"/>'); });
      story(o, L, S.a);
      // the slopes as bars on their own card, with arrows for how each changes from the one before
      var R = g.bars, bw = (R[2] - R[0] - 24) / sc.length, top = R[1] + (g.wide ? 56 : 46), bot = R[3] - (g.wide ? 30 : 26), mx = Math.max.apply(null, ms.concat([0]).map(Math.abs).concat([1e-9]));
      var hasNeg = ms.some(function(m){ return m < 0; }), hasPos = ms.some(function(m){ return m > 0; });
      var zero = hasNeg && hasPos ? top + (bot - top) * (Math.max.apply(null, ms) / (Math.max.apply(null, ms) - Math.min.apply(null, ms))) : hasNeg ? top : bot;
      var span = hasNeg && hasPos ? (Math.max.apply(null, ms) - Math.min.apply(null, ms)) : mx, k = (bot - top) / (span || 1);
      var word = tr === 'up' ? 'rising' : tr === 'down' ? 'falling' : tr === 'same' ? 'all equal' : 'up and down';
      L.push(['slopes: ' + word, tr === 'up' ? 'is-up' : tr === 'down' ? 'is-down' : 'is-m', [[(R[0] + R[2]) / 2, R[1] + 15, 'middle']], false, 6, R, 12.5]);
      o.push('<line class="rc2-zero" x1="' + r1(R[0] + 10) + '" y1="' + r1(zero) + '" x2="' + r1(R[2] - 10) + '" y2="' + r1(zero) + '"/>');
      var tops = [];
      shown.forEach(function(m, i){
        var x = R[0] + 12 + i * bw, y = zero - m * k, hgt = Math.abs(y - zero);
        o.push('<rect class="rc2-bar ' + COLS2[i] + '" x="' + r1(x + bw * 0.16) + '" y="' + r1(Math.min(y, zero)) + '" width="' + r1(bw * 0.68) + '" height="' + r1(Math.max(1, hgt)) + '" rx="3"/>');
        tops.push([x + bw / 2, y]);
      });
      if(!BARS){
        for(var i = 1; i < tops.length; i++){ var up = ms[i] > ms[i - 1] + 1e-9, dn = ms[i] < ms[i - 1] - 1e-9, a = tops[i - 1], b = tops[i];
          if(up || dn) o.push('<path class="rc2-step ' + (up ? 'is-up' : 'is-down') + '" d="M' + r1(a[0] + bw * 0.34) + ' ' + r1(a[1]) + 'L' + r1(b[0] - bw * 0.34) + ' ' + r1(b[1]) + '"/>' +
            '<path class="rc2-head ' + (up ? 'is-up' : 'is-down') + '" d="' + arrowHead(a[0] + bw * 0.34, a[1], b[0] - bw * 0.34, b[1]) + '"/>'); }
        ms.forEach(function(m, i){ var x = R[0] + 12 + i * bw + bw / 2, y = zero - m * k; L.push([n3(m), 'is-' + COLS2[i], [[x, m >= 0 ? y - 10 : y + 12, 'middle'], [x, m >= 0 ? y - 26 : y + 28, 'middle'], [x, m >= 0 ? y + 12 : y - 10, 'middle', null, 'is-inbar'], [x, m >= 0 ? y + 28 : y - 26, 'middle', null, 'is-inbar'], [x, (y + zero) / 2 + 4, 'middle', null, 'is-inbar']], false, 5, [R[0] + 2, R[1] + 22, R[2] - 2, R[3] - 2], g.phone ? 11.5 : 12.5]); });
      }
      // the interval names on the graph: [a, b] under each ramp, only where there is room
      sc.forEach(function(s, i){ var x = (g.sx(s.a) + g.sx(s.b)) / 2, nm = '[' + xs(s.a) + ', ' + xs(s.b) + ']'; if(g.sx(s.b) - g.sx(s.a) > textW(nm, 12) + 8) L.push([nm, 'is-' + COLS2[i], [[x, g.B - 14, 'middle']], false, 1, null, 12]); });
    }
    function arrowHead(x0, y0, x1, y1){ var a = Math.atan2(y1 - y0, x1 - x0), L = 7; return 'M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x1 - L * Math.cos(a - 0.5)) + ' ' + r1(y1 - L * Math.sin(a - 0.5)) + 'L' + r1(x1 - L * Math.cos(a + 0.5)) + ' ' + r1(y1 - L * Math.sin(a + 0.5)) + 'Z'; }
    function moveWord(ms){ var p = ms.every(function(m){ return m > 0; }), n = ms.every(function(m){ return m < 0; }), z = ms.every(function(m){ return Math.abs(m) < 1e-9; }); return z ? 'constant' : p ? 'increasing' : n ? 'decreasing' : 'up and down'; }
    function narrow(){ return scene.getBoundingClientRect().width < 640; }
    function causeEqual(){
      var f = F(), ms = secs().map(function(s){ return s.m; }), tr = trendOf(ms), mv = moveWord(ms);
      var parts = [narrow() ? { t: 'slopes ' + (tr === 'up' ? 'rising' : tr === 'down' ? 'falling' : tr === 'same' ? 'all equal' : 'up and down'), role: 'm', say: 'slopes ' + ms.map(n3).join(', ') } : { t: 'slopes ' + ms.map(n3).join(', '), role: 'm' }];
      var nr = narrow(), fm = mv === 'increasing' || mv === 'decreasing' ? f.fn + (nr ? ' ' : ' is ') + mv : mv === 'up and down' ? f.fn + ' rises and falls' : f.fn + (nr ? ' ' : ' is ') + 'constant';
      var rw = tr === 'up' ? 'increasing' : tr === 'down' ? 'decreasing' : tr === 'same' ? 'constant' : (nr ? 'mixed' : 'rises and falls');
      parts.push({ t: fm, role: 'a' });
      parts.push({ t: (nr ? 'rate of change ' : (tr === 'mixed' ? 'its rate of change ' : 'its rate of change is ')) + rw, role: tr === 'up' ? 'up' : tr === 'down' ? 'down' : 'm', join: '+', say: 'its rate of change ' + (tr === 'mixed' ? 'rises and falls' : 'is ' + rw) });
      parts.push({ t: tr === 'up' ? 'concave up' : tr === 'down' ? 'concave down' : tr === 'same' ? 'a line' : 'concavity changes', role: tr === 'up' ? 'up' : tr === 'down' ? 'down' : 'm' });
      cause.set(parts);
    }

    /* ---------------------------------------------------- TAB 2: estimate on a secant */
    function drawEstimate(o, L){
      var g = G, f = F(), E = RC.estimate(f.f, S.p, S.q, S.x0), cs = RC.concOn(f, S.p, S.q);
      var x0 = g.sx(S.p), x1 = g.sx(S.q), y0 = g.sy(f.f(S.p)), y1 = g.sy(f.f(S.q));
      // the region between the curve and the secant, tinted by the concavity
      var reg = []; for(var i = 0; i <= 60; i++){ var x = S.p + (S.q - S.p) * i / 60; reg.push(r1(g.sx(x)) + ' ' + r1(g.sy(f.f(x)))); }
      o.push('<path class="rc2-region ' + (cs > 0 ? 'is-up' : cs < 0 ? 'is-down' : 'is-m') + '" d="M' + reg.join('L') + 'L' + r1(x0) + ' ' + r1(y0) + 'Z"/>');
      var ext = (S.q - S.p) * 0.25, ex0 = Math.max(f.dom[0], S.p - ext), ex1 = Math.min(f.dom[1], S.q + ext);
      o.push('<line class="rc2-secant" x1="' + r1(g.sx(ex0)) + '" y1="' + r1(g.sy(f.f(S.p) + E.m * (ex0 - S.p))) + '" x2="' + r1(g.sx(ex1)) + '" y2="' + r1(g.sy(f.f(S.p) + E.m * (ex1 - S.p))) + '" clip-path="url(#' + id + '-clip)"/>');
      var X = g.sx(S.x0), Ye = g.sy(E.est), Yt = g.sy(E.true);
      o.push('<line class="rc2-drop" x1="' + r1(X) + '" y1="' + r1(Math.min(Ye, Yt)) + '" x2="' + r1(X) + '" y2="' + r1(g.B) + '"/>');
      if(Math.abs(Ye - Yt) > 1.5) o.push('<rect class="rc2-gap ' + (E.over ? 'is-over' : 'is-under') + '" x="' + r1(X - 5) + '" y="' + r1(Math.min(Ye, Yt)) + '" width="10" height="' + r1(Math.abs(Ye - Yt)) + '" rx="3"/>');
      o.push('<circle class="rc2-pt" cx="' + r1(x0) + '" cy="' + r1(y0) + '" r="4.5"/><circle class="rc2-pt" cx="' + r1(x1) + '" cy="' + r1(y1) + '" r="4.5"/>');
      o.push('<circle class="rc2-true" cx="' + r1(X) + '" cy="' + r1(Yt) + '" r="6"/><circle class="rc2-est" cx="' + r1(X) + '" cy="' + r1(Ye) + '" r="6"/>');
      BOX.push([X - 8, Ye - 8, X + 8, Ye + 8], [X - 8, Yt - 8, X + 8, Yt + 8]);
      story(o, L, S.x0);
      var side = X > (g.L + g.R) / 2 ? 'end' : 'start', dx = side === 'end' ? -12 : 12, opp = side === 'end' ? 'start' : 'end';
      var estUp = Ye < Yt;
      var far = function(y0, pt){ return [[X + dx, y0, side, pt], [X - dx, y0, opp, pt], [g.L + 8, y0, 'start', pt], [g.R - 8, y0, 'end', pt]]; };
      L.push(['estimate ' + eq3(E.est), 'is-est', [[X + dx + 4, Ye + (estUp ? -4 : 4), side], [X - dx - 4, Ye + (estUp ? -4 : 4), opp], [X + dx, Ye + (estUp ? -16 : 18), side], [X - dx, Ye + (estUp ? -16 : 18), opp], [X + dx, Ye, side]].concat(far(g.T + 14, [X, Ye]), far(g.T + 42, [X, Ye]), far(g.B - 44, [X, Ye]), far(g.B - 70, [X, Ye])), true, 4]);
      L.push([f.fn + '(' + xs(S.x0) + ') ' + eq3(E.true), 'is-true', [[X + dx + 4, Yt + (estUp ? 4 : -4), side], [X - dx - 4, Yt + (estUp ? 4 : -4), opp], [X + dx, Yt + (estUp ? 18 : -16), side], [X - dx, Yt + (estUp ? 18 : -16), opp], [X + dx, Yt, side]].concat(far(g.T + 42, [X, Yt]), far(g.T + 70, [X, Yt]), far(g.T + 14, [X, Yt]), far(g.B - 18, [X, Yt]), far(g.B - 44, [X, Yt])), true, 4]);
      if(Math.abs(Ye - Yt) > 16) L.push([E.over ? 'over' : E.under ? 'under' : '', E.over ? 'is-over' : 'is-under', [[X - dx * 1.6, (Ye + Yt) / 2, opp], [X + dx * 1.6, (Ye + Yt) / 2, side]], false, 3]);
      L.push(['secant line', 'is-sec', [[g.sx(ex1) - 6, g.sy(f.f(S.p) + E.m * (ex1 - S.p)) + (E.m > 0 ? 18 : -16), 'end'], [(x0 + x1) / 2, (y0 + y1) / 2 + 18, 'middle'], [(x0 + x1) / 2, (y0 + y1) / 2 - 16, 'middle']], false, 1]);
    }
    function causeEstimate(){
      var f = F(), E = RC.estimate(f.f, S.p, S.q, S.x0), cs = RC.concOn(f, S.p, S.q), I = '[' + xs(S.p) + ', ' + xs(S.q) + ']';
      var at = S.x0 <= S.p + 1e-9 || S.x0 >= S.q - 1e-9;
      if(at){ cause.set([{ t: f.x + ' = ' + xs(S.x0) + ': an end', role: 'm' }, { t: 'secant meets the graph', role: 'm', say: 'the secant line meets the graph there' }, { t: 'exact', role: 'good', say: 'the estimate is exact' }]); return; }
      if(!isFinite(cs) || cs === 0){ cause.set([{ t: cs === 0 ? 'a line on ' + I : 'concavity changes on ' + I, role: 'm' }, { t: cs === 0 ? 'the secant line is the graph' : 'graph crosses the secant line', role: 'm' }, { t: E.over ? 'over here' : E.under ? 'under here' : 'exact here', role: E.over ? 'over' : E.under ? 'under' : 'm' }]); return; }
      cause.set([{ t: 'concave ' + (cs > 0 ? 'up' : 'down') + ' on ' + I, role: cs > 0 ? 'up' : 'down', say: f.fn + ' is concave ' + (cs > 0 ? 'up' : 'down') + ' on ' + I },
        { t: 'graph ' + (cs > 0 ? 'below' : 'above') + ' the secant line', role: 'm', say: 'the graph lies ' + (cs > 0 ? 'below' : 'above') + ' the secant line' },
        { t: (cs > 0 ? 'an overestimate' : 'an underestimate'), role: cs > 0 ? 'over' : 'under', say: 'the estimate ' + eq3(E.est) + ' is an ' + (cs > 0 ? 'overestimate' : 'underestimate') + ' of ' + f.fn + '(' + xs(S.x0) + ') ' + eq3(E.true) }]);
    }

    /* ---------------------------------------------------- draw */
    function draw(){
      if(!G) return;
      var o = [], L = [], lo = [];
      BOX = STATIC.slice();
      // knobs and their tags, from where they are placed; a number under them steps aside
      var cover = [];
      KNOBS[S.tab].forEach(function(k){ var p = k === aK ? onCurve(S.a) : k === dK ? [G.sx(S.a + S.d), G.B] : k === pK ? onCurve(S.p) : k === qK ? onCurve(S.q) : [G.sx(S.x0), G.B + 20]; if(!p) return; var r = k === dK || k === pK || k === qK ? 16 : 24; cover.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]);
        var tag = k.el.querySelector('.tk2-tag'), down = k === xK || k === dK, tw = (tag && tag.textContent ? textW(tag.textContent, 13) : 50) + 20; var tx0 = Math.max(8, Math.min(G.W - 8 - tw, p[0] - tw / 2)); cover.push(down ? [tx0, p[1] + r - 6, tx0 + tw, p[1] + r + 30] : [tx0, p[1] - r - 36, tx0 + tw, p[1] - r + 4]); });
      gS.querySelectorAll('text').forEach(function(t, i){ var b = STATIC[i]; if(!b) return; var hid = cover.some(function(c){ return !(b[2] + 4 <= c[0] || c[2] + 4 <= b[0] || b[3] + 4 <= c[1] || c[3] + 4 <= b[1]); }); t.style.visibility = hid ? 'hidden' : ''; if(hid){ var ix = BOX.indexOf(b); if(ix > -1) BOX.splice(ix, 1); } });
      BOX = BOX.concat(cover);
      if(cue.active()){ var cr = layer.el.querySelector('.tk2-cue'); if(cr){ var R0 = cr.getBoundingClientRect(), SR = scene.getBoundingClientRect(), kq = (SR.width / G.W) || 1; BOX.push([(R0.left - SR.left) / kq - 3, (R0.top - SR.top) / kq - 3, (R0.right - SR.left) / kq + 3, (R0.bottom - SR.top) / kq + 3]); } }
      if(S.tab === 'equal') drawEqual(o, L); else drawEstimate(o, L);
      gD.innerHTML = o.join('');
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ lab(lo, l[0], l[1], l[2], !!l[3], l[5], l[6]); });
      gL.innerHTML = lo.join('');
      if(S.tab === 'equal') causeEqual(); else causeEstimate();
      svg.setAttribute('aria-label', 'Graph of ' + F().tex.replace(/\\/g, '') + '. ' + srState());
    }
    function srState(){ var c = cause.el.textContent; return c.replace(/→/g, ', ').replace(/\s+/g, ' '); }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === S.tab) return;
      if(raf){ cancelAnimationFrame(raf); raf = 0; BARS = null; }
      hideCue(true);
      S.tab = v; chrome(); layout(); flash(); tourDid('tabs');
      say(TAB[v].label + '. ' + srState());
    }
    function chrome(){
      head.purpose(PURPOSE[S.tab]); stage.setAttribute('data-tab', S.tab);
      if(typeof cueO !== 'undefined') cueO.text = CUE[S.tab];
      opt.innerHTML = ''; opt.appendChild(ctxSel); if(S.tab === 'equal'){ opt.appendChild(nSeg); paintSeg(); }
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var CUE = { equal: 'Drag the start along the curve', estimate: 'Drag the input along the axis' };
    var cueO = { key: 'apprecalc-rate-of-change', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; var p = S.tab === 'equal' ? onCurve(S.a) : [G.sx(S.x0), G.B + 20], low = p[1] > (G.T + G.B) / 2; cueO.side = low ? 'above' : 'below'; return [Math.max(130, Math.min(G.W - 130, p[0])), low ? p[1] - 86 : p[1] + 44]; },
      side: 'above' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-rate-of-change', label: 'Show me how', steps: [
      { id: 'tabs', text: 'Two ideas: slopes over equal intervals tell the concavity; the concavity tells whether a secant estimate is over or under.', target: function(){ return tabs.el; } },
      { id: 'knob', text: 'Drag the big knob: the start of the intervals, or the input to estimate at. Small knobs set the width or the ends of the secant line.', target: function(){ var k = KNOBS[S.tab][0]; return k.el.querySelector('.tk2-dot') || scene; } },
      { id: 'opt', text: 'Pick a situation above the picture: a taxi, a ball, water, tea, bacteria or typing speed.', target: function(){ return ctxSel; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'rc2-ref');
    function refHtml(){
      var f = F(), sc = secs();
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? html(data.howItWorks) : '') +
        '<h3>The intervals now</h3><table class="rc2-tbl"><thead><tr><th scope="col">Interval</th><th scope="col">Average rate of change</th></tr></thead><tbody>' + sc.map(function(s){ return '<tr><td>[' + xs(s.a) + ', ' + xs(s.b) + ']</td><td>' + n3(s.m) + ' ' + esc(f.rate) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h3>What you see</h3><ul><li><b>Equal intervals.</b> Each colored ramp is the secant line over one interval; its slope is the average rate of change there, drawn again as a bar in the same color. The arrows between the bars show how the slope changes from one interval to the next: rising slopes mean the rate of change is increasing and the graph is concave up; falling slopes, concave down.</li>' +
        '<li><b>Two separate questions.</b> Whether ' + esc(f.fn) + ' is increasing or decreasing is about the sign of the slopes. Whether its rate of change is increasing or decreasing is about how the slopes change. Any pair can happen: increasing with its rate of change decreasing (a ball rising and slowing), decreasing with its rate of change increasing (tea cooling more and more slowly).</li>' +
        '<li><b>Estimate on a secant.</b> The estimate is the point on the secant line at the input; the true value is on the curve. Concave up on the interval: the graph lies below the secant line, so the estimate is an overestimate. Concave down: an underestimate.</li></ul>' +
        '<h3>Keys</h3><ul><li>Every knob: arrow keys (Shift: bigger steps), Home and End.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      G = geo(W, H); lastWH = W + 'x' + H;
      drawStatic(); placeAll(); draw(); refHtml(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(scene); }
    else window.addEventListener('resize', layout);
    function boot(){
      fitCtx(); chrome(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; MW = {}; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(raf){ cancelAnimationFrame(raf); raf = 0; BARS = null; } tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); },
      // for the sweep only: window.ApPrecalcRateOfChange is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, RC: RC, F: F, secs: secs, cause: cause,
        set: function(o){
          if(raf){ cancelAnimationFrame(raf); raf = 0; } BARS = null;
          if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
          if(o.ctx && o.ctx !== S.ctx){ S.ctx = o.ctx; ctxSel.value = o.ctx; fitCtx(); }
          ['a', 'd', 'n', 'p', 'q', 'x0'].forEach(function(k){ if(o[k] != null) S[k] = o[k]; });
          clampAll(); chrome(); layout();
        } }
    };
  }

  /* ============================================================ test yourself */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    if(W <= 640) return [340, Math.round(Math.max(260, Math.min(420, Hh * 0.62 - 90)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(220, Math.min(300, Hh - 110)))];
    return [w, h];
  }
  function range(f, a, b){ var lo = Infinity, hi = -Infinity; for(var i = 0; i <= 120; i++){ var y = f(a + (b - a) * i / 120); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; }
  function figSpec(p){
    var g = p.fig, sz = figSize(560, 380), spec = { label: 'Graph of ' + g.fn + ' with the points the problem uses', width: sz[0], height: sz[1], xLabel: g.x, yLabel: g.fn, curves: [], points: [] };
    var ys;
    if(g.pts){
      ys = g.pts.map(function(q){ return q[1]; });
      var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = (hi - lo) * 0.15 || 1;
      spec.x = [g.pts[0][0] - (g.pts[1][0] - g.pts[0][0]) * 0.4, g.pts[4][0] + (g.pts[1][0] - g.pts[0][0]) * 0.4]; spec.y = [Math.min(0, lo - pad), hi + pad];
      spec.points = g.pts.map(function(q){ return { at: q, cls: 's1' }; });
      spec.label = 'The values in the table, plotted';
      return spec;
    }
    var f = function(x){ return RC.peval(g.c, x); }, r = range(f, g.dom[0], g.dom[1]), pd = (r[1] - r[0]) * 0.15 || 1;
    spec.x = g.dom; spec.y = [Math.min(0, r[0] - pd), r[1] + pd];
    spec.curves.push({ fn: f, cls: 's1', label: g.fn });
    var xsOn = p.type === 'aroc' ? [g.a, g.b] : p.type === 'estimate' ? [g.p, g.q] : g.secs.map(function(s){ return s.a; }).concat([g.secs[g.secs.length - 1].b]);
    spec.points = xsOn.map(function(x){ return { at: [x, f(x)], cls: 's1', label: '(' + RC.n(x) + ', ' + RC.n(f(x)) + ')' }; });
    if(p.type === 'quadratic') spec.points.forEach(function(q){ q.label = ''; });
    return spec;
  }
  var METHOD = {
    m: 'Average rate of change = (f(b) − f(a)) / (b − a): the change in the output over the change in the input.',
    means: 'An average rate is the change in output per unit of input, over the whole interval.',
    est: 'Write the secant line through one of its points: y = f(a) + m(x − a). Then put in x.',
    ou: 'Concave up: the graph sags below a secant line. Concave down: it bulges above. The estimate is on the line.',
    r1: 'Rate on one interval: the change in the output divided by the width of the interval.',
    r2: 'Rate on one interval: the change in the output divided by the width of the interval.',
    r4: 'Rate on one interval: the change in the output divided by the width of the interval.',
    conc: 'List the rates over the equal intervals in order. Rising rates: concave up. Falling rates: concave down.',
    dd: 'Subtract: the later rate minus the earlier one.',
    why: 'Compare: lines have equal rates, exponentials have equal ratios of outputs.',
    both: 'Two separate questions: are the rates positive or negative (is the function increasing or decreasing)? Do the rates rise or fall from one interval to the next (is its rate of change increasing or decreasing)?'
  };
  function quiz(host, data){
    var fig = null, prob = null;
    T.drill(host, data, { slug: 'rate-of-change', noun: 'drill',
      types: RC.KINDS.map(function(k){ return { value: k, label: RC.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: RC.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        prob = p;
        // the table of values goes on the stage, over the figure (the caption keeps the words)
        var tb = el.parentNode && el.parentNode.querySelector('.bt-context table');
        if(tb){ var tw = document.createElement('div'); tw.className = 'rc-tabwrap'; tw.appendChild(tb.closest('.bt-table-wrap') || tb); el.appendChild(tw); }
        var box = document.createElement('div'); el.appendChild(box);
        fig = T.markedFigure(box, function(){ return figSpec(p); }, 'rc-figwrap');
      },
      method: function(s){ return METHOD[s.key]; },
      onTry: function(s, t){
        var p = prob, v = p.values, g = p.fig;
        if(!fig || s.kind !== 'num') return false;
        // a rate is a secant: draw the line with the student's slope from the left point
        var seg = null;
        if(p.type === 'aroc' && s.key === 'm') seg = [v.a, v.b, RC.peval(v.c, v.a)];
        if(p.type === 'estimate' && s.key === 'm') seg = [v.p, v.q, RC.peval(v.c, v.p)];
        if(p.type === 'quadratic' && (s.key === 'r1' || s.key === 'r2')){ var i0 = s.key === 'r1' ? 0 : 1, sc = g.secs[i0]; seg = [sc.a, sc.b, sc.fa]; }
        if(p.type === 'concavity' && (s.key === 'r1' || s.key === 'r4')){ var j = s.key === 'r1' ? 0 : 3; seg = [v.xs[j], v.xs[j + 1], v.ys[j]]; }
        var marks = [], last = fig.lastS || (fig.lastS = {});
        function line(m, who){ return { line: [[seg[0], seg[2]], [seg[1], seg[2] + m * (seg[1] - seg[0])]], who: who, label: who === 'yours' ? 'yours: slope ' + T.numText(m) : 'slope ' + T.numText(m) }; }
        if(seg){
          if(!t.ok && !t.shown){ if(isFinite(t.value)) marks.push(line(t.value, 'yours')); last[s.key] = marks.slice(); }
          else marks = (last[s.key] || []).concat([line(s.cell.answer, 'right')]);
        } else if(p.type === 'estimate' && s.key === 'est'){
          if(!t.ok && !t.shown){ if(isFinite(t.value)) marks.push({ point: [v.x0, t.value], who: 'yours', label: 'yours' }); last.est = marks.slice(); }
          else marks = (last.est || []).concat([{ line: [[v.p, RC.peval(v.c, v.p)], [v.q, RC.peval(v.c, v.q)]], who: 'right' }, { point: [v.x0, s.cell.answer], who: 'right', label: 'on the secant' }]);
        } else return false;
        if(!marks.length) return false;
        fig.marks.set(s.key, marks); fig.redraw();
        return true;
      } });
  }
  function boot(){
    T.mount('rate-of-change', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'rate-of-change',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcRateOfChange = ex._t; },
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
