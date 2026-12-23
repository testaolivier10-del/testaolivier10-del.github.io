/* Symbolic steps (Units 2-3, Premium; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY.
   Model: ApPrecalcMath.symbolicSteps (precalculus/assets/tools/math/symbolic-steps.js); typed expressions
   ApPrecalcExpr; math text ApPrecalcTex; curve sampling ApPrecalcPlot.

   EXPLORE (tools v2, docs/tools-v2-pcalc-symbolic-steps-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   Two tabs, one idea each:
     1. Same or not?: an expression (picker) and a rewrite (one of three, or typed). Two ropes on graph paper, green
        the expression, orange the rewrite; where they are equal they braid into one, where one is undefined its rope
        ends in a knot. A strip under the axis is green (equal), red (not equal) or gray (only one defined), stretch by
        stretch, from the model's compareForms. The glass (the knob on the strip) reads both values at its x; once it
        has visited every stretch the cause line becomes the takeaway.
     2. Solve step by step: an equation (picker) in a notebook; each line's two sides are drawn as the two ropes, so
        their crossings are its solutions. The student picks the next move (each names its rule); the ropes morph to
        the new line and the pins say what happened: same solutions, an extraneous one (a crossing the original lacks)
        or a lost one (a ring on the axis). A move that changes the answer can only be undone. The last move checks the
        candidates in the original.
   "?" holds how it works, the rules and the keys.

   TEST YOURSELF (the shared drill): nine kinds since tools v2 (trig-factor new; log-eq, quad-ex, trig-eq and trig-id
   generated, not picked from short lists). Record ids symbolic-steps:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Rules & keys'); })();
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, XP = window.ApPrecalcExpr;
  if(!T || !M || !M.symbolicSteps || M.symbolicSteps.stub || !P || !XP) return;
  var SS = M.symbolicSteps, esc = T.esc;
  function X(){ return window.ApPrecalcTex; }
  function tx(s){ return X() ? X().html(String(s)) : esc(s); }
  function tm(t, d){ return X() ? X().render(t, { display: !!d }) : esc(t); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  var WORD = { same: 'equal', diff: 'different', a: 'only the first is defined', b: 'only the rewrite is defined', none: 'neither is defined' };

  function frameOf(w, h, xr, yr, o){
    o = o || {};
    var L = w < 420 ? 34 : 42, Rr = 12, T0 = 10, B = h - (o.bottom || 24);
    if(o.square){ var s = Math.min((w - L - Rr) / (xr[1] - xr[0]), (B - T0) / (yr[1] - yr[0])), pw = s * (xr[1] - xr[0]), ph = s * (yr[1] - yr[0]); L += ((w - L - Rr) - pw) / 2; Rr = w - L - pw; T0 += ((B - T0) - ph) / 2; B = T0 + ph; }
    var G = { w: w, h: h, L: L, R: w - Rr, T: T0, B: B, x: xr, y: yr, phone: w < 420 };
    G.sx = function(v){ return L + (v - xr[0]) / (xr[1] - xr[0]) * (G.R - L); };
    G.sy = function(v){ return T0 + (yr[1] - v) / (yr[1] - yr[0]) * (B - T0); };
    return G;
  }
  function axes(G, o){
    o = o || {}; var out = [], xt = o.piX ? P.piTicks(G.x[0], G.x[1]) : P.ticks(G.x[0], G.x[1], G.phone ? 5 : 8), yt = P.ticks(G.y[0], G.y[1], G.phone ? 4 : 6);
    out.push('<rect class="ss-bg" x="' + r1(G.L) + '" y="' + r1(G.T) + '" width="' + r1(G.R - G.L) + '" height="' + r1(G.B - G.T) + '" rx="8"/>');
    out.push('<g class="ss-grid">' + xt.map(function(v){ return '<line x1="' + r1(G.sx(v)) + '" y1="' + r1(G.T) + '" x2="' + r1(G.sx(v)) + '" y2="' + r1(G.B) + '"/>'; }).join('') + yt.map(function(v){ return '<line x1="' + r1(G.L) + '" y1="' + r1(G.sy(v)) + '" x2="' + r1(G.R) + '" y2="' + r1(G.sy(v)) + '"/>'; }).join('') + '</g>');
    var ax = G.y[0] <= 0 && G.y[1] >= 0 ? G.sy(0) : G.B, ay = G.x[0] <= 0 && G.x[1] >= 0 ? G.sx(0) : G.L;
    out.push('<g class="ss-axis"><line x1="' + r1(G.L) + '" y1="' + r1(ax) + '" x2="' + r1(G.R) + '" y2="' + r1(ax) + '"/><line x1="' + r1(ay) + '" y1="' + r1(G.T) + '" x2="' + r1(ay) + '" y2="' + r1(G.B) + '"/></g>');
    var pl = function(v){ var k = Math.round(v / (Math.PI / 2)); if(!k) return '0'; return (k % 2 ? (k === 1 ? '' : k) + 'π/2' : (k / 2 === 1 ? '' : k / 2) + 'π').replace('-', '−'); };
    out.push('<g class="ss-tk">' + xt.filter(function(v){ return Math.abs(v) > 1e-9 || ay === G.L; }).map(function(v){ return '<text x="' + r1(G.sx(v)) + '" y="' + r1(G.B + 15) + '" text-anchor="middle">' + (o.piX ? pl(v) : mn(+v.toPrecision(6))) + '</text>'; }).join('') +
      yt.filter(function(v){ return Math.abs(v) > 1e-9 || ax === G.B; }).map(function(v){ return '<text x="' + r1(G.L - 5) + '" y="' + r1(G.sy(v) + 4) + '" text-anchor="end">' + mn(+v.toPrecision(6)) + '</text>'; }).join('') + (o.xLabel ? '<text class="ss-axl" x="' + r1(G.R - 2) + '" y="' + r1(G.B - 6) + '" text-anchor="end">' + esc(o.xLabel) + '</text>' : '') + '</g>');
    return out.join('');
  }
  function path(G, f, a, b, cls, n){ var runs = P.sample(f, a, b, G, n || 400); return '<path class="' + cls + '" d="' + runs.map(function(rn){ return 'M' + rn.map(function(p){ return r1(G.sx(p[0])) + ' ' + r1(G.sy(p[1])); }).join('L'); }).join('') + '"/>'; }
  function dot(G, x, y, cls, r){ return '<circle class="' + cls + '" cx="' + r1(G.sx(x)) + '" cy="' + r1(G.sy(y)) + '" r="' + (r || 5) + '"/>'; }
  function lab(G, x, y, t, cls, anchor, dx, dy){ return '<text class="ss-lab ' + (cls || '') + '" x="' + r1(G.sx(x) + (dx || 0)) + '" y="' + r1(G.sy(y) + (dy || 0)) + '" text-anchor="' + (anchor || 'start') + '">' + esc(t) + '</text>'; }
  function observe(el, fn){ if(window.ResizeObserver){ var t = null, last = ''; new ResizeObserver(function(){ var k = el.clientWidth + 'x' + el.clientHeight; if(k === last) return; last = k; clearTimeout(t); t = setTimeout(fn, 40); }).observe(el); } }
  function size(el, w, h){ return [Math.max(260, Math.round(el.clientWidth || w)), Math.max(190, Math.round(el.clientHeight || h))]; }

  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-symbolic-steps-brief.md) */
  var NS = 'http://www.w3.org/2000/svg', uid = 0, PI = Math.PI;
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function ease(u){ return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  /* A value as text: "= 1.5" when the three decimals are exact, "≈ 1.386" when rounded. */
  function val3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); if(s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-12 ? '= ' : '≈ ') + mn(s); }
  function num3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); return mn(s === '-0' ? '0' : s); }
  /* x as text: a multiple of π/24 on a trig window ("5π/6"), a whole number, else three decimals with ≈ */
  function xText(x, trig){
    if(trig){ var u = Math.round(x / (PI / 24)); if(Math.abs(u * PI / 24 - x) < 1e-7){ var a = SS.ang(u, 24); return { s: a.s.replace('pi', 'π').replace('-', '−'), exact: true }; } }
    if(Math.abs(x - Math.round(x)) < 1e-7) return { s: mn(String(Math.round(x))), exact: true };
    return { s: num3(x), exact: false };
  }
  function xEq(x, trig){ var t = xText(x, trig); return 'x ' + (t.exact ? '= ' : '≈ ') + t.s; }
  var TAB = { same: { label: 'Same or not?', short: 'Same?' }, solve: { label: 'Solve step by step', short: 'Solve' } };
  var PURPOSE = { same: 'A rewrite is only equal where both sides are defined: check it everywhere.', solve: 'Every move must keep the same solutions: the crossings of the two sides.' };
  var KINDNAME = { same: 'same', diff: 'not equal', a: 'only the original', b: 'only the rewrite', none: 'neither defined' };

  function explore(host, data){
    var K = window.LevlKit2, id = 'ss' + (++uid);
    var S = { tab: 'same', mode: 'explore', took: false,
      form: SS.FORMS[0].id, rw: 0, typed: null, gx: -2, seen: {}, moved: false,
      eq: SS.EQS[0].id, path: [], bad: false, t: 1 };
    var G = null, LS = null, raf = 0, CMP = null, BOX = [];

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'ss2');
    var tabs = K.tabs({ label: 'What the tool shows', items: ['same', 'solve'].map(function(v){ return { value: v, label: TAB[v].label, short: TAB[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'ss2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var formSel = el('select', 'ss2-sel'); formSel.setAttribute('aria-label', 'Expression');
    SS.FORMS.forEach(function(F){ var o = document.createElement('option'); o.value = F.id; o.textContent = F.p; formSel.appendChild(o); });
    formSel.addEventListener('change', function(){ S.form = formSel.value; S.rw = 0; S.typed = null; typeIn.value = ''; resetSeen(); paintRw(); compare(); hideCue(true); tourDid('opt'); });
    var eqSel = el('select', 'ss2-sel'); eqSel.setAttribute('aria-label', 'Equation');
    SS.EQS.forEach(function(E){ var o = document.createElement('option'); o.value = E.id; o.textContent = E.name; eqSel.appendChild(o); });
    eqSel.addEventListener('change', function(){ S.eq = eqSel.value; restart(); hideCue(true); tourDid('opt'); });

    var scene = el('div', 'ss2-scene');
    var book = el('div', 'ss2-book'); book.setAttribute('aria-label', 'Your work, one line per move');
    var plot = el('div', 'ss2-plot');
    plot.innerHTML = '<svg class="ss2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><defs><filter id="' + id + '-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".16"/></filter><clipPath id="' + id + '-clip"><rect x="0" y="0" width="10" height="10"/></clipPath></defs><g class="ss2-static"></g><g class="ss2-dyn"></g><g class="ss2-labs"></g></svg>';
    scene.appendChild(book); scene.appendChild(plot);
    stage.appendChild(scene);
    var svg = plot.querySelector('svg'), gS = svg.querySelector('.ss2-static'), gD = svg.querySelector('.ss2-dyn'), gL = svg.querySelector('.ss2-labs');
    var layer = K.layer(plot);
    var lines = el('div', 'ss2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'ss2-acts'); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- tab 1 controls: the rewrite (three to pick, or typed) */
    var rwSeg = el('div', 'ss2-rw'); rwSeg.setAttribute('role', 'group'); rwSeg.setAttribute('aria-label', 'Rewrite to compare');
    var typeBtn = el('button', 'ss2-sm ss2-typebtn', 'Type one'); typeBtn.type = 'button'; typeBtn.setAttribute('aria-label', 'Type your own rewrite');
    var typeBox = el('label', 'ss2-type'); typeBox.hidden = true; typeBox.innerHTML = '<span class="ss2-type-k">Your rewrite</span>';
    typeBtn.addEventListener('click', function(){ typeBox.hidden = false; typeBtn.hidden = true; try{ typeIn.focus(); }catch(e){} hideCue(true); });
    var typeIn = el('input', 'ss2-in'); typeIn.type = 'text'; typeIn.setAttribute('autocomplete', 'off'); typeIn.setAttribute('autocapitalize', 'off'); typeIn.setAttribute('spellcheck', 'false');
    typeIn.placeholder = 'a rewrite, like 2ln(x)'; typeIn.setAttribute('aria-label', 'Type a rewrite of the expression, then press Enter');
    typeBox.appendChild(typeIn);
    function form(){ return SS.FORMS.filter(function(F){ return F.id === S.form; })[0]; }
    function rw(){ return S.typed || form().rw[S.rw]; }
    function paintRw(){
      var F = form();
      rwSeg.innerHTML = '<span class="ss2-rw-k" aria-hidden="true">Rewrite</span>' + F.rw.map(function(R, i){ return '<button type="button" data-i="' + i + '" aria-pressed="' + (!S.typed && i === S.rw) + '" aria-label="' + esc(R.p) + '">' + tm(R.t) + '</button>'; }).join('');
    }
    rwSeg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; S.rw = +b.getAttribute('data-i'); S.typed = null; typeIn.value = ''; resetSeen(); paintRw(); compare(); hideCue(true); tourDid('opt'); });
    function readTyped(){
      var v = typeIn.value.trim();
      if(!v){ if(S.typed){ S.typed = null; resetSeen(); paintRw(); compare(); } return; }
      var r = XP.read(v, { vars: ['x'] });
      if(!r.ok){ S.typeErr = r.error; draw(); return; }
      var c = SS.compareForms(form().e, v, form().win);
      if(!c.ok){ S.typeErr = c.error; draw(); return; }
      S.typeErr = null; S.typed = { e: v, t: r.tex, p: v.replace(/\s+/g, ''), take: null };
      resetSeen(); paintRw(); compare(); hideCue(true);
      if(matchMedia('(max-width: 640px)').matches) try{ scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){}
    }
    typeIn.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); readTyped(); } });
    typeIn.addEventListener('change', readTyped);

    /* ---------------------------------------------------- tab 1 model: the stretches, merged and cleaned */
    function compare(){
      var F = form(), R = rw(), c = SS.compareForms(F.e, R.e, F.win), w = F.win[1] - F.win[0];
      if(!c.ok){ CMP = null; draw(); return; }
      // drop slivers (a touch, a rounding tie) into their neighbour, then merge equal neighbours
      var ps = c.pieces.map(function(p){ return { a: p.a, b: p.b, s: p.s }; });
      for(var k = 0; k < 3; k++) ps = ps.filter(function(p, i){
        if(p.b - p.a > w * 0.008 || ps.length < 2) return true;
        var nb = ps[i - 1] || ps[i + 1]; if(nb === ps[i - 1]) nb.b = p.b; else nb.a = p.a; return false; });
      var out = [];
      ps.forEach(function(p){ var L = out[out.length - 1]; if(L && L.s === p.s){ L.b = p.b; } else out.push(p); });
      CMP = { F: F, R: R, fa: c.fa, fb: c.fb, pieces: out };
      fitY(); drawStatic(); placeGlass(); draw();
    }
    function kindAt(x){ if(!CMP) return 'none'; for(var i = 0; i < CMP.pieces.length; i++){ var p = CMP.pieces[i]; if(x >= p.a - 1e-9 && x <= p.b + 1e-9) return p.s; } return 'none'; }
    function resetSeen(){ S.seen = {}; S.moved = false; S.took = false; }
    function defd(v){ return isFinite(v) && Math.abs(v) < 1e7; }

    /* ---------------------------------------------------- tab 2 model: the path through the stages */
    function eq(){ return SS.EQS.filter(function(E){ return E.id === S.eq; })[0]; }
    var ORIG = {};
    function origSols(E){ return ORIG[E.id] || (ORIG[E.id] = SS.crossings(E.L, E.R, E.win)); }
    function lineAt(i){ var E = eq(); if(i < 0) return { t: E.t, L: E.L, R: E.R, rule: null }; var st = S.path[i]; return E.stages[st[0]][st[1]]; }
    function curLine(){ return lineAt(S.path.length - 1); }
    function stageNow(){ return S.bad ? null : eq().stages[S.path.length] || null; }
    function done(){ var L = curLine(); return !S.bad && !!L.final; }
    function restart(){ S.path = []; S.bad = false; S.took = false; S.t = 1; LN = sample(curLine()); PREV = null; paintBook(); fitPlot(); drawStatic(); draw(); }
    function pick(j){
      if(S.bad || done()) return;
      var st = stageNow(); if(!st) return;
      var mv = st[j]; PREV = LN;
      S.path.push([S.path.length, j]); S.bad = !mv.ok; S.took = false;
      LN = sample(mv); morph(); paintBook(true); tourDid('move');
      say(mv.rule + ': ' + plainLine(mv) + '. ' + statusText().t);
    }
    function undo(){ if(!S.path.length) return; PREV = LN; S.path.pop(); S.bad = false; S.took = false; LN = sample(curLine()); morph(); paintBook(); }

    /* ---------------------------------------------------- sampling and the picture's numbers */
    var NSMP = 420, LN = null, PREV = null;
    function winOf(){ return S.tab === 'same' ? (CMP ? CMP.F.win : form().win) : eq().win; }
    function sample(line){
      var w = winOf(), f = XP.fn(line.L), rs = line.R.map(function(e){ return XP.fn(e); }), xs = [], L = [], R = rs.map(function(){ return []; });
      for(var i = 0; i <= NSMP; i++){ var x = w[0] + (w[1] - w[0]) * i / NSMP; xs.push(x); var y = f(x); L.push(defd(y) ? y : NaN); rs.forEach(function(g, k){ var v = g(x); R[k].push(defd(v) ? v : NaN); }); }
      var cr = SS.crossings(line.L, line.R, w);
      return { line: line, xs: xs, L: L, R: R, cr: cr, yr: rangeOf([L].concat(R)) };
    }
    function rangeOf(arrs){
      var v = []; arrs.forEach(function(a){ a.forEach(function(y){ if(isFinite(y)) v.push(y); }); });
      if(!v.length) return [-1, 1];
      v.sort(function(a, b){ return a - b; });
      var lo = v[Math.floor(v.length * 0.03)], hi = v[Math.ceil(v.length * 0.97) - 1];
      if(lo > 0 && lo < (hi - lo) * 0.6) lo = 0; if(hi < 0 && -hi < (hi - lo) * 0.6) hi = 0;
      if(hi - lo < 1e-6){ lo -= 1; hi += 1; }
      var pad = (hi - lo) * 0.14; return [lo - pad, hi + pad];
    }
    function fitY(){ if(!CMP) return; var F = CMP.F, a = [], b = []; for(var i = 0; i <= NSMP; i++){ var x = F.win[0] + (F.win[1] - F.win[0]) * i / NSMP, u = CMP.fa(x), v = CMP.fb(x); a.push(defd(u) ? u : NaN); b.push(defd(v) ? v : NaN); } CMP.A = a; CMP.B = b; CMP.yr = rangeOf([a, b]); }

    /* ---------------------------------------------------- geometry */
    function geo(W, H){
      var trig = S.tab === 'solve' && eq().trig, g = { W: W, H: H, trig: trig, phone: W < 420 };
      g.L = W < 420 ? 40 : 50; g.R = W - 14; g.T = 16;
      g.B = S.tab === 'same' ? H - 92 : H - 46;
      g.sy0 = g.B + 26; g.sy1 = g.B + 50;            // the strip (tab 1), under the numbers of the x axis
      return g;
    }
    function frame(yr){
      var w = winOf(), g = G;
      g.trig = S.tab === 'solve' && !!eq().trig;   // review S9: a new equation from the picker keeps π ticks on a trig window
      g.x = w; g.y = yr;
      g.sx = function(v){ return g.L + (v - w[0]) / (w[1] - w[0]) * (g.R - g.L); };
      g.ix = function(p){ return w[0] + (p - g.L) / (g.R - g.L) * (w[1] - w[0]); };
      g.sy = function(v){ return g.T + (yr[1] - v) / (yr[1] - yr[0]) * (g.B - g.T); };
    }
    function fitPlot(){ if(!G) return; frame(S.tab === 'same' ? (CMP ? CMP.yr : [-1, 1]) : LN.yr); }

    /* ---------------------------------------------------- the static layer: paper, grid, axes, numbers, domain */
    var STATIC = [];
    function piLab(v){ var k = Math.round(v / (PI / 2)); if(!k) return '0'; return (k % 2 ? (k === 1 ? '' : k) + 'π/2' : (k / 2 === 1 ? '' : k / 2) + 'π').replace('-', '−'); }
    function drawStatic(){
      if(!G) return;
      fitPlot();
      var g = G, o = [], xt = g.trig ? [0, PI / 2, PI, 3 * PI / 2, 2 * PI] : P.ticks(g.x[0], g.x[1], g.phone ? 6 : 9), yt = P.ticks(g.y[0], g.y[1], g.phone ? 4 : 6);
      STATIC = [];
      o.push('<rect class="ss2-paper" x="4" y="4" width="' + r1(g.W - 8) + '" height="' + r1(g.H - 8) + '" rx="10" filter="url(#' + id + '-sh)"/>');
      [[16, 15], [g.W - 16, 15]].forEach(function(q){ o.push('<circle class="ss2-tack" cx="' + q[0] + '" cy="' + q[1] + '" r="5"/><circle class="ss2-tack-hi" cx="' + (q[0] - 1.5) + '" cy="' + (q[1] - 1.5) + '" r="1.6"/>'); });
      var cp = svg.querySelector('#' + id + '-clip rect'); if(cp){ cp.setAttribute('x', r1(g.L)); cp.setAttribute('y', r1(g.T)); cp.setAttribute('width', r1(g.R - g.L)); cp.setAttribute('height', r1(g.B - g.T)); }
      o.push('<g class="ss2-grid">' + xt.map(function(v){ return '<line x1="' + r1(g.sx(v)) + '" y1="' + r1(g.T) + '" x2="' + r1(g.sx(v)) + '" y2="' + r1(g.B) + '"/>'; }).join('') + yt.map(function(v){ return '<line x1="' + r1(g.L) + '" y1="' + r1(g.sy(v)) + '" x2="' + r1(g.R) + '" y2="' + r1(g.sy(v)) + '"/>'; }).join('') + '</g>');
      var ax = g.y[0] <= 0 && g.y[1] >= 0 ? g.sy(0) : g.B, ay = g.x[0] <= 0 && g.x[1] >= 0 ? g.sx(0) : g.L;
      g.ax = ax;
      // the original's domain (tab 2): where either side is undefined, a gray band
      if(S.tab === 'solve'){
        var E = eq(), fl = XP.fn(E.L), frs = E.R.map(function(e){ return XP.fn(e); }), run = null, bands = [];
        for(var i = 0; i <= 240; i++){ var x = g.x[0] + (g.x[1] - g.x[0]) * i / 240, ok = defd(fl(x)) && frs.every(function(f){ return defd(f(x)); }); if(!ok){ if(!run) run = [x, x]; else run[1] = x; } else if(run){ bands.push(run); run = null; } }
        if(run) bands.push(run);
        g.bands = bands;
        bands.forEach(function(b){ var x0 = g.sx(b[0]), x1 = g.sx(Math.min(g.x[1], b[1] + (g.x[1] - g.x[0]) / 240)); o.push('<rect class="ss2-nodom" x="' + r1(x0) + '" y="' + r1(g.T) + '" width="' + r1(Math.max(2, x1 - x0)) + '" height="' + r1(g.B - g.T) + '"/>'); });
      }
      o.push('<g class="ss2-axis"><line x1="' + r1(g.L) + '" y1="' + r1(ax) + '" x2="' + r1(g.R) + '" y2="' + r1(ax) + '"/><line x1="' + r1(ay) + '" y1="' + r1(g.T) + '" x2="' + r1(ay) + '" y2="' + r1(g.B) + '"/></g>');
      var ty = g.B + 18;
      xt.forEach(function(v){ if(Math.abs(v) < 1e-9 && ay !== g.L && S.tab !== 'same') return; var s = g.trig ? piLab(v) : mn(+v.toPrecision(6)), x = g.sx(v); STATIC.push(tb(x, ty, s, 12.5, 'middle')); o.push('<text class="ss2-tk" x="' + r1(x) + '" y="' + r1(ty) + '" text-anchor="middle">' + s + '</text>'); });
      yt.forEach(function(v){ if(Math.abs(v) < 1e-9 && ax !== g.B) return; var s = mn(+v.toPrecision(6)), y = g.sy(v) + 4; STATIC.push(tb(g.L - 6, y, s, 12.5, 'end')); o.push('<text class="ss2-tk" x="' + r1(g.L - 6) + '" y="' + r1(y) + '" text-anchor="end">' + s + '</text>'); });
      gS.innerHTML = o.join('');
    }
    function tb(x, y, s, fs, anchor){ var w = String(s).length * fs * 0.6 + 4, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, y - fs, x0 + w, y + 3]; }

    /* ---------------------------------------------------- labels (kept clear of each other, of numbers and knobs) */
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 5 <= c[0] || c[2] + 5 <= b[0] || b[3] + 5 <= c[1] || c[3] + 5 <= b[1]); }); }
    function inside(b){ return b[0] >= 10 && b[1] >= 8 && b[2] <= G.W - 10 && b[3] <= G.H - 8; }
    var MC = null, MW = {};
    function textW(s){ if(MW[s]) return MW[s]; if(!MC){ try{ MC = document.createElement('canvas').getContext('2d'); }catch(e){} } var w = String(s).length * 13 * 0.64;
      if(MC){ MC.font = '800 13px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); w = MC.measureText(String(s)).width; } return (MW[s] = w); }
    function lab(o, s, cls, cands, pill){
      var w = textW(s) + (pill ? 18 : 6), h = pill ? 22 : 16;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(!inside(b) || hits(b)) continue;
        BOX.push(b);
        o.push('<g class="ss2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + h + '" rx="11"/>' : '') + '<text class="ss2-lt" x="' + r1(b[0] + w / 2) + '" y="' + r1(c[1] + 4.5) + '" text-anchor="middle">' + esc(s) + '</text></g>');
        return b;
      }
      return null;
    }

    /* ---------------------------------------------------- ropes */
    function runs(xs, ys, off){
      var g = G, out = [], cur = null, lim = (g.B - g.T) * 3;
      for(var i = 0; i < xs.length; i++){
        var y = ys[i];
        if(!isFinite(y)){ cur = null; continue; }
        var px = g.sx(xs[i]), py = g.sy(y) + (off ? off[i] : 0);
        if(py < g.T - lim || py > g.B + lim){ cur = null; continue; }
        if(cur && Math.abs(py - cur[cur.length - 1][1]) > (g.B - g.T) * 1.2){ cur = null; }
        if(!cur){ cur = []; out.push(cur); }
        cur.push([px, py]);
      }
      return out.filter(function(r){ return r.length > 1; });
    }
    function d(rs){ return rs.map(function(r){ return 'M' + r.map(function(p){ return r1(p[0]) + ' ' + r1(p[1]); }).join('L'); }).join(''); }
    function rope(o, rs, cls, op){ if(!rs.length) return; var D = d(rs), a = op == null ? '' : ' opacity="' + r1(op * 100) / 100 + '"'; o.push('<g class="ss2-rope ' + cls + '"' + a + ' clip-path="url(#' + id + '-clip)"><path class="ss2-r0" d="' + D + '"/><path class="ss2-r1" d="' + D + '"/><path class="ss2-r2" d="' + D + '"/></g>'); }
    function ends(o, rs, cls){
      var g = G; rs.forEach(function(r){ [r[0], r[r.length - 1]].forEach(function(p){ if(p[0] > g.L + 3 && p[0] < g.R - 3 && p[1] > g.T && p[1] < g.B) o.push('<circle class="ss2-knot ' + cls + '" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="4.5"/>'); }); });
    }

    /* ---------------------------------------------------- TAB 1: draw */
    var glass = K.handle(layer, { key: 'apprecalc-symbolic-steps-rewrite', label: 'The magnifying glass: drag it along the x axis to compare the two expressions at that x. Arrow keys move it.',
      value: S.gx, min: -10, max: 10, step: 0.05,
      at: function(){ return G && G.sx ? [G.sx(S.gx), (G.sy0 + G.sy1) / 2] : null; },
      dir: function(){ return 0; },
      pick: function(x){ if(!G) return null; var w = winOf(); return clamp(Math.round(G.ix(x) * 20) / 20, w[0], w[1]); },
      keys: function(v, k, sh){ var w = winOf(), st = sh ? 0.5 : 0.05; if(k === 'ArrowRight' || k === 'ArrowUp') return clamp(+(S.gx + st).toFixed(2), w[0], w[1]); if(k === 'ArrowLeft' || k === 'ArrowDown') return clamp(+(S.gx - st).toFixed(2), w[0], w[1]); if(k === 'Home') return w[0]; if(k === 'End') return w[1]; return null; },
      tag: function(){ return 'x = ' + mn(String(+S.gx.toFixed(2))); },
      valuetext: function(){ return srState(); },
      onStart: function(){ hideCue(true); },
      onInput: function(v){ S.gx = v; S.moved = true; hideCue(true); tourDid('glass'); draw(); },
      onEnd: function(){ checkTake(); } });
    function placeGlass(){ var w = winOf(); S.gx = clamp(S.gx, w[0], w[1]); glass.value(S.gx); glass.place(); }
    function drawSame(o, L){
      var g = G; if(!CMP){ return; }
      var A = CMP.A, B = CMP.B, xs = [], n = A.length, offA = [], offB = [];
      for(var i = 0; i < n; i++){ var x = CMP.F.win[0] + (CMP.F.win[1] - CMP.F.win[0]) * i / NSMP; xs.push(x); }
      // the braid: where the two are equal they twist round each other (ramped at the ends of the stretch)
      var ramp = new Array(n).fill(0);
      for(i = 0; i < n; i++) if(kindAt(xs[i]) === 'same') ramp[i] = 1;
      var sm = ramp.slice(); for(var pass = 0; pass < 6; pass++) for(i = 1; i < n - 1; i++) sm[i] = Math.min(ramp[i], (sm[i - 1] + sm[i] + sm[i + 1]) / 3);
      for(i = 0; i < n; i++){ var s = Math.sin(i * 0.62) * 2.6 * sm[i]; offA.push(s); offB.push(-s); }
      // the strip
      CMP.pieces.forEach(function(p){
        var x0 = g.sx(p.a), x1 = g.sx(p.b);
        o.push('<rect class="ss2-strip is-' + p.s + '" x="' + r1(x0 + 1) + '" y="' + r1(g.sy0) + '" width="' + r1(Math.max(1, x1 - x0 - 2)) + '" height="' + r1(g.sy1 - g.sy0) + '" rx="6"/>');
      });
      var ra = runs(xs, A, offA), rb = runs(xs, B, offB);
      rope(o, rb, 'is-b'); rope(o, ra, 'is-a');
      ends(o, ra, 'is-a'); ends(o, rb, 'is-b');
      // the glass: a hairline and the two values at its x
      var x = S.gx, fa = CMP.fa(x), fb = CMP.fb(x), X = g.sx(x);
      o.push('<line class="ss2-hair" x1="' + r1(X) + '" y1="' + r1(g.T) + '" x2="' + r1(X) + '" y2="' + r1(g.sy0 - 2) + '"/>');
      var ya = defd(fa) ? clamp(g.sy(fa), g.T, g.B) : null, yb = defd(fb) ? clamp(g.sy(fb), g.T, g.B) : null;
      if(yb != null) o.push('<circle class="ss2-dot is-b" cx="' + r1(X) + '" cy="' + r1(yb) + '" r="6"/>');
      if(ya != null) o.push('<circle class="ss2-dot is-a" cx="' + r1(X) + '" cy="' + r1(ya) + '" r="' + (yb != null && Math.abs(ya - yb) < 3 ? 3.5 : 6) + '"/>');
      CMP.ya = ya; CMP.yb = yb;
      // labels: the values at the glass first (they matter most), then the strip's names, then the ropes' names
      var side = X > g.W * 0.62 ? 'end' : 'start', dx = side === 'end' ? -12 : 12;
      var k = kindAt(x), Fp = CMP.F.p, Rp = CMP.R.p;
      if(k === 'same' && ya != null) L.push([Fp + ' and ' + Rp + ' ' + val3(fa), 'is-same', [[X + dx, ya - 18, side], [X + dx, ya + 22, side], [X - dx, ya - 18, side === 'end' ? 'start' : 'end']], true, 3]);
      else {
        if(ya != null) L.push([Fp + ' ' + val3(fa), 'is-a', [[X + dx, ya - (yb != null && yb < ya ? -20 : 18), side], [X + dx, ya + 22, side], [X - dx, ya - 18, side === 'end' ? 'start' : 'end'], [X - dx, ya + 22, side === 'end' ? 'start' : 'end']], true, 3]);
        else L.push([Fp + ' undefined', 'is-a', [[X + dx, g.T + 16, side], [X - dx, g.T + 16, side === 'end' ? 'start' : 'end'], [X + dx, g.T + 44, side]], true, 3]);
        if(yb != null) L.push([Rp + ' ' + val3(fb), 'is-b', [[X + dx, yb + (ya != null && ya > yb ? -20 : 22), side], [X + dx, yb - 18, side], [X - dx, yb + 22, side === 'end' ? 'start' : 'end'], [X - dx, yb - 18, side === 'end' ? 'start' : 'end']], true, 3]);
        else L.push([Rp + ' undefined', 'is-b', [[X + dx, g.T + 44, side], [X - dx, g.T + 44, side === 'end' ? 'start' : 'end'], [X + dx, g.T + 72, side]], true, 3]);
      }
      CMP.pieces.forEach(function(p){
        var x0 = g.sx(p.a), x1 = g.sx(p.b), nm = KINDNAME[p.s], cx = (x0 + x1) / 2;
        var my = (g.sy0 + g.sy1) / 2, tw = nm.length * 7.8 + 10, cs = [];
        [0.5, 0.25, 0.75, 0.12, 0.88].forEach(function(f){ var c = x0 + (x1 - x0) * f; if(c - tw / 2 > x0 + 4 && c + tw / 2 < x1 - 4) cs.push([c, my, 'middle']); });
        if(cs.length) L.push([nm, 'is-st is-' + p.s, cs, false, 2]);
      });
      [[ra, Fp, 'is-a'], [rb, Rp, 'is-b']].forEach(function(q){
        var rs = q[0], cands = [];
        rs.forEach(function(r){ [0.86, 0.7, 0.3, 0.14, 0.5].forEach(function(f){ var p = r[Math.floor((r.length - 1) * f)]; if(p && p[1] > g.T + 14 && p[1] < g.B - 14) cands.push([p[0], p[1] - 18, 'middle'], [p[0], p[1] + 22, 'middle']); }); });
        if(cands.length) L.push([q[1], q[2] + ' is-name', cands, false, 1]);
      });
    }
    function causeSame(){
      if(!CMP){ cause.set([{ t: S.typeErr ? 'Cannot read that rewrite' : 'Pick a rewrite', role: 'bad' }]); return; }
      var x = S.gx, fa = CMP.fa(x), fb = CMP.fb(x), k = kindAt(x);
      var na = CMP.F.p.length > 11 ? 'original' : CMP.F.p, nb = CMP.R.p.length > 11 ? 'rewrite' : CMP.R.p;
      var parts = [{ t: 'x = ' + mn(String(+x.toFixed(2))), role: 'm' },
        { t: defd(fa) ? na + ' ' + val3(fa) : na + ' undefined', role: 'a', say: (defd(fa) ? CMP.F.p + ' ' + val3(fa) : CMP.F.p + ' undefined') },
        { t: defd(fb) ? nb + ' ' + val3(fb) : nb + ' undefined', role: 'b', join: '+', say: (defd(fb) ? CMP.R.p + ' ' + val3(fb) : CMP.R.p + ' undefined') },
        { t: k === 'same' ? 'equal here' : k === 'diff' ? 'not equal here' : k === 'a' ? 'only the original here' : k === 'b' ? 'only the rewrite here' : 'neither defined here', role: k === 'same' ? 'good' : 'bad' }];
      if(S.typeErr) parts = [{ t: 'Cannot read: ' + S.typeErr, role: 'bad' }];
      cause.set(parts);
    }
    function checkTake(){
      if(!CMP || S.tab !== 'same' || !S.moved) return;
      var need = {}; CMP.pieces.forEach(function(p){ need[p.s] = 1; });
      if(!Object.keys(need).every(function(k){ return S.seen[k]; })) return;
      S.took = true;
      var t = CMP.R.take || genericTake();
      cause.take(t); say(t);
    }
    function genericTake(){
      var iv = function(p){ return '(' + num3(p.a) + ', ' + num3(p.b) + ')'; }, by = {};
      CMP.pieces.forEach(function(p){ (by[p.s] = by[p.s] || []).push(iv(p)); });
      if(Object.keys(by).length === 1 && by.same) return 'Equal on the whole window: the rewrite holds wherever both are defined here.';
      var out = [];
      if(by.same) out.push('equal on ' + by.same.join(' and '));
      if(by.diff) out.push('not equal on ' + by.diff.join(' and '));
      if(by.a) out.push('only the original is defined on ' + by.a.join(' and '));
      if(by.b) out.push('only the rewrite is defined on ' + by.b.join(' and '));
      var s = out.join('; '); return s.charAt(0).toUpperCase() + s.slice(1) + '. A rewrite counts only where it matches everywhere the original is defined.';
    }

    /* ---------------------------------------------------- TAB 2: the notebook */
    function plainLine(line){ var t = line.t; return (Array.isArray(t) ? t.map(function(s){ return s === 'or' ? 'or' : X() ? X().text(s) : s; }).join(' ') : (X() ? X().text(t) : t)); }
    function mathLine(line){ var t = line.t; return Array.isArray(t) ? t.map(function(s){ return s === 'or' ? '<span class="ss2-or">or</span>' : tm(s); }).join(' ') : tm(t); }
    function paintBook(grow){
      var E = eq(), rows = ['<li class="ss2-ln"><span class="ss2-n" aria-hidden="true">1</span><span class="ss2-m">' + mathLine({ t: E.t }) + '</span><span class="ss2-rule is-orig">the equation</span></li>'];
      S.path.forEach(function(st, i){
        var mv = E.stages[st[0]][st[1]], last = i === S.path.length - 1;
        rows.push('<li class="ss2-ln' + (mv.ok ? '' : ' is-bad') + (mv.final ? ' is-final' : '') + (grow && last ? ' is-new' : '') + '"><span class="ss2-n" aria-hidden="true">' + (i + 2) + '</span><span class="ss2-m">' + mathLine(mv) + '</span><span class="ss2-rule">' + esc(mv.rule) + '</span></li>');
      });
      var st = stageNow(), foot = '';
      if(S.bad){ var mb = curLine(); foot = '<div class="ss2-note is-bad"><b>This move: ' + esc(mb.effect) + '.</b> Result: ' + esc(statusText().t) + '.</div><div class="ss2-mvs"><button type="button" class="ss2-mv is-undo" data-act="undo"><b>Undo this move</b></button></div>'; }
      else if(done()) foot = '<div class="ss2-note is-done"><b>Solved:</b> ' + esc(E.sol.replace(/-/g, '−')) + '</div><div class="ss2-mvs"><button type="button" class="ss2-mv is-undo" data-act="again"><b>Solve it again</b></button></div>';
      else if(st) foot = '<p class="ss2-ask">Next move: pick one</p><div class="ss2-mvs" role="group" aria-label="Next move">' + st.map(function(mv, j){ return '<button type="button" class="ss2-mv" data-j="' + j + '"><b>' + esc(mv.rule) + '</b><span>' + esc(mv.say) + '</span></button>'; }).join('') + '</div>';
      book.innerHTML = '<div class="ss2-bk-top"><span class="ss2-bk-t">Your work</span><span class="ss2-bk-b"><button type="button" class="ss2-sm" data-act="undo"' + (S.path.length ? '' : ' disabled') + '>Undo</button><button type="button" class="ss2-sm" data-act="again"' + (S.path.length ? '' : ' disabled') + '>Start over</button></span></div><ol class="ss2-lns">' + rows.join('') + '</ol>' + foot;
    }
    book.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b || b.disabled) return;
      hideCue(true);
      var a = b.getAttribute('data-act');
      if(a === 'undo'){ undo(); return; }
      if(a === 'again'){ restart(); tourDid('move'); return; }
      if(b.hasAttribute('data-j')) pick(+b.getAttribute('data-j'));
    });

    /* ---------------------------------------------------- TAB 2: draw */
    function statusText(){
      var E = eq(), sols = origSols(E), cr = LN ? LN.cr : [], trig = !!E.trig, L = curLine();
      var near = function(a, b){ return Math.abs(a - b) < 1e-4 * Math.max(1, Math.abs(E.win[1] - E.win[0])); };
      var extra = cr.filter(function(x){ return !sols.some(function(s){ return near(s, x); }); });
      var lost = sols.filter(function(s){ return !cr.some(function(x){ return near(s, x); }); });
      var rej = (L.reject || []).map(function(q){ return q[0]; });
      var lostT = lost.length ? 'lost ' + lost.map(function(x){ return xEq(x, trig); }).join(', ') : '';
      if(extra.length) return { t: extra.map(function(x){ return xEq(x, trig); }).join(', ') + (L.ok ? (extra.length > 1 ? ' are extraneous: not solutions of the original' : ' is extraneous: not a solution of the original') : (extra.length > 1 ? ' are not solutions' : ' is not a solution')) + (lostT ? '; ' + lostT : ''), bad: true, extra: extra, lost: lost };
      if(lost.length) return { t: lostT, bad: true, extra: extra, lost: lost };
      if(rej.length) return { t: rej.map(function(x){ return xEq(x, trig); }).join(', ') + ' rejected', bad: false, extra: [], lost: [] };
      return { t: cr.length ? 'same solutions' : 'no solution', bad: false, extra: [], lost: [] };
    }
    function drawSolve(o, L){
      var g = G, A = LN, P0 = PREV, t = S.t, e = ease(t);
      var E = eq(), trig = !!E.trig;
      // the ropes: morph where both lines are drawn, fade where only one is
      function side(get, k, cls){
        var nn = get(A, k), oo = P0 ? get(P0, Math.min(k, (P0.R.length) - 1)) : null, xs = A.xs;
        if(!oo || t >= 1){ rope(o, runs(xs, nn, null), cls); return; }
        var both = [], newOnly = [], oldOnly = [];
        for(var i = 0; i < xs.length; i++){
          var yn = nn[i], yo = oo[i], pn = isFinite(yn) ? g.sy(yn) : NaN, po = isFinite(yo) ? sOld(yo) : NaN;
          both.push(isFinite(pn) && isFinite(po) ? g.iy(po + (pn - po) * e) : NaN);
          newOnly.push(isFinite(pn) && !isFinite(po) ? yn : NaN);
          oldOnly.push(!isFinite(pn) && isFinite(po) ? g.iy(po) : NaN);
        }
        rope(o, runs(xs, both, null), cls); rope(o, runs(xs, newOnly, null), cls, e); rope(o, runs(xs, oldOnly, null), cls, 1 - e);
      }
      var sOld = function(y){ return g.T + (P0.yr[1] - y) / (P0.yr[1] - P0.yr[0]) * (g.B - g.T); };
      g.iy = function(p){ return g.y[1] - (p - g.T) / (g.B - g.T) * (g.y[1] - g.y[0]); };
      A.R.forEach(function(r, k){ side(function(Z, kk){ return Z.R[kk]; }, k, 'is-b'); });
      side(function(Z){ return Z.L; }, 0, 'is-a');
      if(t < 1) return;          // labels and pins wait for the picture
      // names of the two sides
      var ra = runs(A.xs, A.L, null), cands = [];
      ra.forEach(function(r){ [0.9, 0.75, 0.1, 0.25, 0.5].forEach(function(f){ var p = r[Math.floor((r.length - 1) * f)]; if(p && p[1] > g.T + 14 && p[1] < g.B - 14) cands.push([p[0], p[1] - 18, 'middle'], [p[0], p[1] + 22, 'middle']); }); });
      // pins: each crossing, its status; lost solutions as rings on the axis; rejected values crossed out
      var st = statusText(), ay = clamp(g.ax, g.T, g.B), pinsAt = [];
      A.cr.forEach(function(x){
        var y = XP.fn(A.line.L)(x), X = g.sx(x), Y = defd(y) ? clamp(g.sy(y), g.T + 6, g.B - 6) : ay, bad = st.extra.some(function(q){ return Math.abs(q - x) < 1e-6; });
        o.push('<line class="ss2-drop' + (bad ? ' is-bad' : '') + '" x1="' + r1(X) + '" y1="' + r1(Y) + '" x2="' + r1(X) + '" y2="' + r1(ay) + '"/>');
        o.push('<circle class="ss2-pin' + (bad ? ' is-bad' : '') + '" cx="' + r1(X) + '" cy="' + r1(Y) + '" r="7"/>');
        BOX.push([X - 8, Y - 8, X + 8, Y + 8]);
        pinsAt.push([X, Y, x, bad]);
      });
      st.lost.forEach(function(x){ var X = g.sx(x); o.push('<circle class="ss2-lost" cx="' + r1(X) + '" cy="' + r1(ay) + '" r="7"/>'); BOX.push([X - 8, ay - 8, X + 8, ay + 8]); pinsAt.push([X, ay, x, 'lost']); });
      (A.line.reject || []).forEach(function(q){ var X = g.sx(q[0]); o.push('<path class="ss2-x" d="M' + r1(X - 6) + ' ' + r1(ay - 6) + 'L' + r1(X + 6) + ' ' + r1(ay + 6) + 'M' + r1(X + 6) + ' ' + r1(ay - 6) + 'L' + r1(X - 6) + ' ' + r1(ay + 6) + '"/>'); BOX.push([X - 8, ay - 8, X + 8, ay + 8]); pinsAt.push([X, ay, q[0], 'rej']); });
      // review S3: two or more lost rings share one tag ("lost x = 0, x = π"), placed near any of them or along the top
      var lostPins = pinsAt.filter(function(p){ return p[3] === 'lost'; }), lostC = [];
      if(lostPins.length > 1) pinsAt = pinsAt.filter(function(p){ return p[3] !== 'lost'; });
      pinsAt.forEach(function(p){
        var s = xEq(p[2], trig).replace(/^x = /, 'x = '), cls = p[3] === true ? 'is-bad' : p[3] === 'lost' ? 'is-lost' : p[3] === 'rej' ? 'is-bad' : 'is-good';
        if(p[3] === 'lost') s = 'lost ' + s; else if(p[3] === 'rej') s = s + ' rejected'; else if(p[3] === true) s = s + (curLine().ok ? ': extraneous' : ': not a solution');
        var below = p[1] < ay - 24 || ay < g.T + 30, up = p[1] > ay + 24;
        var y1 = below ? ay + 22 : ay - 20, y2 = below ? ay - 20 : ay + 22;
        L.push([s, cls, [[p[0], y1, 'middle'], [p[0], y2, 'middle'], [p[0] - 8, y1, 'start'], [p[0] + 8, y1, 'end'], [p[0] - 8, y2, 'start'], [p[0] + 8, y2, 'end'], [p[0] + 10, (below ? ay + 22 : ay - 20) + 24, 'start'], [p[0] - 10, (below ? ay + 22 : ay - 20) + 24, 'end'], [p[0], up ? p[1] + 22 : p[1] - 20, 'middle'], [p[0], g.T + 16 + 26 * (L.length % 3), 'middle']], true, 3]);
      });
      if(lostPins.length > 1){
        lostPins.forEach(function(p){ lostC.push([p[0] + 10, ay + 22, 'start'], [p[0] - 10, ay + 22, 'end'], [p[0] + 10, ay - 20, 'start'], [p[0] - 10, ay - 20, 'end'], [p[0], ay + 46, 'middle'], [p[0], ay - 44, 'middle']); });
        var mx = (lostPins[0][0] + lostPins[lostPins.length - 1][0]) / 2;
        [0, 1, 2].forEach(function(k){ lostC.push([mx, g.T + 16 + 26 * k, 'middle'], [mx, g.B - 14 - 26 * k, 'middle']); });
        L.push(['lost ' + lostPins.map(function(p){ return xEq(p[2], trig); }).join(', '), 'is-lost', lostC, true, 3]);
      }
      if(cands.length) L.push(['left side', 'is-a is-name', cands, false, 1]);
      A.R.forEach(function(r, k){
        var rr = runs(A.xs, r, null), cc = [];
        rr.forEach(function(q){ [0.92, 0.8, 0.08, 0.2, 0.5].forEach(function(f){ var p = q[Math.floor((q.length - 1) * f)]; if(p && p[1] > g.T + 14 && p[1] < g.B - 14) cc.push([p[0], p[1] - 18, 'middle'], [p[0], p[1] + 22, 'middle']); }); });
        var nm = A.R.length > 1 ? 'right side ' + (k + 1) : 'right side';
        if(A.R.length > 1){ var v = +XP.fn(A.line.R[k])(0); nm = 'y = ' + num3(v); }
        if(cc.length) L.push([nm, 'is-b is-name', cc, false, 1]);
      });
      if(g.bands && g.bands.length){ var bb = g.bands.reduce(function(a, b){ return (b[1] - b[0]) > (a[1] - a[0]) ? b : a; }), bx0 = g.sx(bb[0]), bx1 = g.sx(bb[1]);
        if(bx1 - bx0 > 90) L.push(['original undefined', 'is-m', [[(bx0 + bx1) / 2, g.T + 16, 'middle'], [(bx0 + bx1) / 2, g.B - 14, 'middle']], false, 0]); }
    }
    function causeSolve(){
      if(S.tab !== 'solve' || S.took) return;
      var st = statusText(), L = curLine();
      if(!S.path.length){ cause.set([{ t: 'the crossings are the solutions', role: 'm' }, { t: LN.cr.length ? LN.cr.map(function(x){ return xEq(x, !!eq().trig); }).join(', ') : 'no crossing', role: 'good' }]); return; }
      if(done()){ S.took = true; cause.take(eq().take); say(eq().take); return; }
      cause.set([{ t: L.rule, role: 'rule' }, { t: L.effect, role: L.ok ? 'm' : 'bad' }, { t: st.t, role: st.bad ? 'bad' : 'good' }]);
    }
    function morph(){
      if(raf){ cancelAnimationFrame(raf); raf = 0; }
      frame(LN.yr);
      if(K.reduced() || !PREV){ S.t = 1; drawStatic(); draw(); flash(); return; }
      var t0 = now(), dur = 650, yrA = PREV.yr, yrB = LN.yr;
      S.t = 0;
      (function f(){
        var u = Math.min(1, (now() - t0) / dur), e = ease(u);
        S.t = u; frame([yrA[0] + (yrB[0] - yrA[0]) * e, yrA[1] + (yrB[1] - yrA[1]) * e]);
        drawStatic(); draw();
        if(u < 1) raf = requestAnimationFrame(f); else { raf = 0; frame(yrB); drawStatic(); draw(); }
      })();
    }

    /* ---------------------------------------------------- draw */
    function draw(){
      if(!G) return;
      var o = [], L = [], lo = [];
      BOX = STATIC.slice();
      if(cue.active()){ var cr = layer.el.querySelector('.tk2-cue'); if(cr){ var R0 = cr.getBoundingClientRect(), SR = plot.getBoundingClientRect(), kq = (SR.width / G.W) || 1; BOX.push([(R0.left - SR.left) / kq - 3, (R0.top - SR.top) / kq - 3, (R0.right - SR.left) / kq + 3, (R0.bottom - SR.top) / kq + 3]); } }
      if(S.tab === 'same'){
        // the glass and its tag, from where they are placed (not their box mid transition); a number under them steps aside
        var gx0 = G.sx(S.gx), gy0 = (G.sy0 + G.sy1) / 2, tw = ('x = ' + mn(String(+S.gx.toFixed(2)))).length * 8 + 18, cover = [[gx0 - 24, gy0 - 24, gx0 + 24, gy0 + 24], [gx0 - tw / 2 - 4, gy0 - 56, gx0 + tw / 2 + 4, gy0 - 18]];
        gS.querySelectorAll('text').forEach(function(t, i){ var b = STATIC[i]; if(!b) return; var hid = cover.some(function(c){ return !(b[2] + 4 <= c[0] || c[2] + 4 <= b[0] || b[3] + 4 <= c[1] || c[3] + 4 <= b[1]); }); t.style.visibility = hid ? 'hidden' : ''; if(hid){ var ix = BOX.indexOf(b); if(ix > -1) BOX.splice(ix, 1); } });
        BOX = BOX.concat(cover);
        drawSame(o, L);
        if(CMP) S.seen[kindAt(S.gx)] = 1;
      } else drawSolve(o, L);
      gD.innerHTML = o.join('');
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ lab(lo, l[0], l[1], l[2], !!l[3]); });
      gL.innerHTML = lo.join('');
      if(S.tab === 'same'){ if(!S.took) causeSame(); } else causeSolve();
      svg.setAttribute('aria-label', S.tab === 'same' ? (CMP ? 'Graph of ' + CMP.F.p + ' (green rope) and ' + CMP.R.p + ' (orange rope); the strip under the axis is green where they are equal' : 'Graph') : 'Graph of the two sides of the current line; their crossings are the solutions');
    }
    function srState(){ var c = cause.el.textContent; return c.replace(/→/g, ', ').replace(/\s+/g, ' '); }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      if(v === S.tab) return;
      if(raf){ cancelAnimationFrame(raf); raf = 0; S.t = 1; }
      hideCue(true);
      S.tab = v; S.took = false;
      chrome(); layout(); flash(); tourDid('tabs');
      say(TAB[v].label + '. ' + srState());
    }
    function chrome(){
      head.purpose(PURPOSE[S.tab]); stage.setAttribute('data-tab', S.tab);
      if(typeof cueO !== 'undefined'){ cueO.text = CUE[S.tab]; cueO.side = S.tab === 'same' ? 'above' : 'below'; }
      opt.innerHTML = ''; acts.innerHTML = '';
      book.hidden = S.tab !== 'solve';
      glass.hide(S.tab !== 'same');
      if(S.tab === 'same'){ opt.appendChild(formSel); acts.appendChild(rwSeg); acts.appendChild(typeBtn); acts.appendChild(typeBox); }
      else { opt.appendChild(eqSel); paintBook(); }
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var CUE = { same: 'Drag the glass along the axis', solve: 'Pick the next move' };
    var cueO = { key: 'apprecalc-symbolic-steps', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; if(S.tab === 'same') return [G.sx(S.gx), G.sy0 - 26]; return [G.W / 2, G.T + 30]; },
      side: 'above' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-symbolic-steps', label: 'Show me how', steps: [
      { id: 'tabs', text: 'Two ideas: whether a rewrite is really the same, and solving an equation one move at a time.', target: function(){ return tabs.el; } },
      { id: 'glass', text: 'Same or not: drag the glass along the axis. The strip turns green where the two are equal, red where they differ, gray where only one is defined.', target: function(){ return S.tab === 'same' ? glass.el.querySelector('.tk2-dot') : book; } },
      { id: 'move', text: 'Solve: pick a move. A move that loses or adds a crossing changes the answer; Undo takes it back.', target: function(){ return S.tab === 'solve' ? (book.querySelector('.ss2-mvs') || book) : tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x === 'opt' ? (S.tab === 'same' ? 'glass' : 'move') : x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'ss2-ref');
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? tx(data.howItWorks) : '') +
        '<h3>What you see</h3><ul><li><b>Same or not?</b> Two ropes: green is the expression, orange the rewrite. Where they are equal they braid into one. The strip under the axis says, stretch by stretch: green equal, red not equal, gray only one defined. The glass reads both values at its x.</li>' +
        '<li><b>Solve step by step.</b> Each line of your work is an equation; its left side is the green rope and its right side the orange one, so the crossings are its solutions. A move that keeps them is safe. A crossing that appears is a candidate that does not solve the original (extraneous); one that disappears is a lost solution. The last move checks every candidate in the original.</li></ul>' +
        '<h3>Rules used</h3><ul><li>Product rule: log a + log b = log(ab), for a, b &gt; 0. Power rule: c·log a = log(a<sup>c</sup>), for a &gt; 0.</li><li>log<sub>b</sub> M = c means M = b<sup>c</sup>. Equal powers of one base have equal exponents.</li><li>e<sup>x</sup> &gt; 0 for every x, so e<sup>x</sup> = −2 has no solution.</li><li>cos(2x) = 2cos²x − 1; sin(2x) = 2 sin x cos x; sin²x + cos²x = 1.</li><li>Dividing both sides by an expression that can be 0 (like sin x) loses the solutions where it is 0: move everything to one side and factor.</li></ul>' +
        '<h3>Typing a rewrite</h3><p>Type it as you would write it: 2ln(x), ln|x|, log_2(x), e^(x+2), sqrt(x^2), sin(x)^2, arcsin(x). Press Enter.</p>' +
        '<h3>Keys</h3><ul><li>The glass: arrow keys (Shift: bigger steps), Home and End.</li><li>Moves, Undo and Start over are buttons: Tab and Enter.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(LS) LS.close(); setTimeout(startTour, 60); });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = plot.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      G = geo(W, H); lastWH = W + 'x' + H;
      if(S.tab === 'same'){ if(!CMP) compare(); else { fitY(); drawStatic(); placeGlass(); draw(); } }
      else { if(!LN) LN = sample(curLine()); frame(LN.yr); drawStatic(); draw(); }
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = plot.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(plot); }
    else window.addEventListener('resize', layout);
    function boot(){
      paintRw(); chrome(); refHtml(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(raf){ cancelAnimationFrame(raf); raf = 0; S.t = 1; } tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); },
      // for the sweep only: window.ApPrecalcSymbolicSteps is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, SS: SS, cause: cause, CMP: function(){ return CMP; }, LN: function(){ return LN; }, status: statusText, origSols: function(){ return origSols(eq()); }, kindAt: kindAt,
        pick: pick, undo: undo,
        set: function(o){
          if(raf){ cancelAnimationFrame(raf); raf = 0; } S.t = 1;
          if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
          if(o.form){ S.form = o.form; formSel.value = o.form; S.rw = 0; S.typed = null; }
          if(o.rw != null){ S.rw = o.rw; S.typed = null; }
          if(o.typed){ typeBox.hidden = false; typeBtn.hidden = true; typeIn.value = o.typed; readTyped(); }
          if(o.gx != null) S.gx = o.gx;
          if(o.eq){ S.eq = o.eq; eqSel.value = o.eq; }
          if(o.path){ S.path = []; S.bad = false; o.path.forEach(function(j){ var st = stageNow(); if(st){ var mv = st[j]; S.path.push([S.path.length, j]); S.bad = !mv.ok; } }); }
          S.took = false; resetSeen();
          if(S.tab === 'same'){ paintRw(); compare(); glass.value(S.gx); placeGlass(); draw(); }
          else { LN = sample(curLine()); PREV = null; paintBook(); frame(LN.yr); drawStatic(); draw(); }
          if(o.sweep && S.tab === 'same'){ S.moved = true; var w = winOf(); [w[0] + 0.01, (w[0] + w[1]) / 2, w[1] - 0.01].concat(CMP ? CMP.pieces.map(function(p){ return (p.a + p.b) / 2; }) : []).forEach(function(x){ S.seen[kindAt(x)] = 1; }); checkTake(); }
        } }
    };
  }

  /* ============================================================ test yourself */
  function texify(p){
    p.text = '<p>' + tx(p.text) + '</p>'; p.solution = p.solution.map(tx);
    p.steps.forEach(function(s){
      s.label = tx(s.label); if(s.hint) s.hint = tx(s.hint);
      if(s.options) s.options = s.options.map(function(o){ return '<span class="ss-opt">' + tx(o) + '</span>'; });
      if(s.why) s.why = s.why.map(tx);
      if(s.cell && s.cell.mistakes) s.cell.mistakes.forEach(function(m){ m.why = tx(m.why); });
      if(s.cell && s.cell.expr && s.cell.expr.mistakes) s.cell.expr.mistakes.forEach(function(m){ m.why = tx(m.why); });
    });
    return p;
  }
  var METHOD = {
    A: 'Use one rule at a time: a power of a power multiplies exponents; a coefficient in front of a log becomes an exponent; match the identity term by term.',
    B: 'Products of powers add exponents, quotients subtract. Sums of logs multiply the insides, differences divide.',
    dom: 'The rewrite is only claimed where the ORIGINAL expression is defined: every log needs a positive input.',
    iso: 'Undo the outside operations first (add or subtract, then divide) until the power or trig function stands alone.',
    x: 'Undo the base with its log (ln for e). For a log equation, rewrite in exponential form, solve, then check each root in the original logs.',
    N: 'log_b M = c means M = b^c.',
    count: 'Check each candidate against the domain (log inputs positive, e^x > 0) or the interval.',
    u: 'e^(2x) = (e^x)^2 = u^2; 4^x = (2^x)^2 = u^2 when u = 2^x.',
    x1: 'Solve b^x = u for each positive u: x = ln u for e, x = log_b u for base b.',
    x2: 'Solve b^x = u for the other positive u.',
    r1: 'Write the equation in one trig function (an identity first if needed), let u be it, move everything to one side and factor. Never divide by sin x or cos x.',
    r2: 'The other factor gives the other root.',
    tx1: 'Find the reference angle, then use the quadrants where the function has this sign; keep angles in [0, 2π). For f(2x), find every angle in [0, 4π), then divide by 2.',
    tx2: 'List every solution in [0, 2π) in order; the last one is the largest.',
    v: 'arcsin gives angles in [−π/2, π/2], arctan in (−π/2, π/2) and arccos in [0, π].',
    comp: 'Let θ be the inner angle; draw a right triangle from the given ratio and choose the sign from θ\'s quadrant.',
    k: 'Factor out what the identity needs: 2 sin x cos x = sin(2x).',
    n: 'Use the double-angle or Pythagorean identity on this part only.',
    d: 'cos(2x) = 2cos²x − 1.',
    // A trig rewrite's last step: the identity it matches (the power and log rules above do not apply).
    idA: 'Match the expression to one identity: sin(a ± b) = sin a cos b ± cos a sin b, cos(a ± b) = cos a cos b ∓ sin a sin b, or a double-angle identity. Type the whole function, such as cos(x − pi/12).'
  };
  function quiz(host, data){
    var cur = null;
    T.drill(host, data, { slug: 'symbolic-steps', noun: 'drill', typeLabel: 'Problem type', textOnStage: true,
      types: SS.KINDS.map(function(k){ return { value: k, label: SS.TITLE[k] }; }),
      generate: function(r, ctx, type){ return texify(SS.generate(r, ctx, type)); },
      title: function(p){ return p.title; },
      extra: function(el, p){ cur = p.fig ? figure(el, p) : null; },
      onStep: function(s){ if(cur) cur.done(s.key); },
      onTry: function(s, t){ if(!cur || t.ok || t.shown) return false; return cur.yours(s.key, t.value); },
      method: function(s, p){ return ((p.type === 'trig-eq' || p.type === 'trig-factor') && METHOD['t' + s.key]) || (p.type === 'trig-id' && s.key === 'A' && METHOD.idA) || METHOD[s.key] || ''; }
    });
  }
  function figure(el, p){
    var F = p.fig, box = document.createElement('div'); box.className = 'ss-figwrap';
    box.innerHTML = '<div class="ss-plotwrap ss-fig-plot"><svg class="ss-svg" role="img"></svg></div>';
    el.appendChild(box);
    var svg = box.querySelector('svg'), wrap = box.querySelector('.ss-fig-plot'), got = {}, mine = null;
    function draw(){
      var sz = size(wrap, 420, 260), w = sz[0], h = sz[1], o = [], G;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      if(F.kind === 'trig'){
        var f0 = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[F.f], kk = F.k || 1, f = function(x){ return f0(kk * x); }, Y = F.f === 'tan' ? 3 : 1.4;
        G = frameOf(w, h, [0, 2 * Math.PI], [-Y, Y]);
        o.push(axes(G, { piX: true }));
        o.push(path(G, f, 0, 2 * Math.PI, 'ss-curve ss-a', 700));
        if(got.iso || got.count) o.push('<line class="ss-hline" x1="' + r1(G.L) + '" y1="' + r1(G.sy(F.v)) + '" x2="' + r1(G.R) + '" y2="' + r1(G.sy(F.v)) + '"/>', lab(G, 2 * Math.PI, F.v, 'y = ' + mn(M.fixed(F.v, 3)), 'ss-mut', 'end', -4, F.v > 0 ? -6 : 14));
        if(got.count) F.sols.forEach(function(x, i){ o.push('<line class="ss-drop" x1="' + r1(G.sx(x)) + '" y1="' + r1(G.sy(F.v)) + '" x2="' + r1(G.sx(x)) + '" y2="' + r1(G.sy(0)) + '"/>', dot(G, x, F.v, 'ss-pt' + ((i === 0 && got.x1) || (i === F.sols.length - 1 && i && got.x2) ? ' is-got' : ''), 6)); });
        o.push(lab(G, 0.15, Y * 0.85, 'y = ' + F.f + (kk === 1 ? ' x' : '(' + kk + 'x)'), 'ss-a', 'start'));
        if(mine != null && isFinite(mine)){ var mx = Math.max(-0.2, Math.min(2 * Math.PI + 0.2, mine)); o.push('<line class="ss-yours" x1="' + r1(G.sx(mx)) + '" y1="' + r1(G.T) + '" x2="' + r1(G.sx(mx)) + '" y2="' + r1(G.B) + '"/>', lab(G, mx, -Y * 0.85, 'yours', 'ss-yours-t', mx > 5.4 ? 'end' : 'start', mx > 5.4 ? -5 : 5)); }   // at the right edge the word goes left of its line
      } else if(F.kind === 'quad'){
        var q = function(u){ return (u - F.u1) * (u - F.u2); }, lo = Math.min(F.u1, F.u2, 0) - 1.5, hi = Math.max(F.u1, F.u2) + 1.5, vy = q((F.u1 + F.u2) / 2);
        G = frameOf(w, h, [lo, hi], [Math.min(-1, vy * 1.2), Math.max(q(lo), q(hi)) * 0.8]);
        o.push('<rect class="ss-forbid" x="' + r1(G.L) + '" y="' + r1(G.T) + '" width="' + r1(G.sx(0) - G.L) + '" height="' + r1(G.B - G.T) + '"/>');
        var bx = F.base && F.base !== 'e' ? F.base + 'ˣ' : 'eˣ';
        o.push(axes(G, { xLabel: 'u = ' + bx }));
        o.push(lab(G, lo, G.y[1], 'u = ' + bx + ' > 0: nothing here', 'ss-forbid-t', 'start', 6, 16));
        o.push(path(G, q, lo, hi, 'ss-curve ss-a', 300));
        if(got.u || got.count) [F.u1, F.u2].forEach(function(u){ o.push(dot(G, u, 0, u > 0 ? 'ss-pt is-got' : 'ss-pt is-out', 6), lab(G, u, 0, 'u = ' + mn(u) + (u > 0 ? '' : ': rejected'), u > 0 ? 'ss-ok' : 'ss-no', 'middle', 0, -12)); });
        if(mine != null && isFinite(mine) && mine > lo && mine < hi){ o.push('<line class="ss-yours" x1="' + r1(G.sx(mine)) + '" y1="' + r1(G.T) + '" x2="' + r1(G.sx(mine)) + '" y2="' + r1(G.B) + '"/>', lab(G, mine, G.y[1], 'yours (u)', 'ss-yours-t', 'start', 5, 30)); }
      } else {
        G = frameOf(w, h, [-1.5, 1.5], [-1.3, 1.3], { square: true });
        var cx = G.sx(0), cy = G.sy(0), rr = G.sx(1) - G.sx(0), arc = function(a, b, cls){ var pts = []; for(var i = 0; i <= 60; i++){ var t = a + (b - a) * i / 60; pts.push(r1(cx + rr * Math.cos(t)) + ' ' + r1(cy - rr * Math.sin(t))); } return '<path class="' + cls + '" d="M' + pts.join('L') + '"/>'; };
        o.push('<line class="ss-axis-l" x1="' + r1(G.L) + '" y1="' + r1(cy) + '" x2="' + r1(G.R) + '" y2="' + r1(cy) + '"/><line class="ss-axis-l" x1="' + r1(cx) + '" y1="' + r1(G.T) + '" x2="' + r1(cx) + '" y2="' + r1(G.B) + '"/>');
        o.push('<circle class="ss-circle" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(rr) + '"/>');
        var rg = F.fn === 'arccos' ? [0, Math.PI] : [-Math.PI / 2, Math.PI / 2];
        o.push(arc(rg[0], rg[1], 'ss-range'));
        o.push('<text class="ss-lab ss-ok" x="' + r1(F.fn === 'arccos' ? cx : cx + rr + 8) + '" y="' + r1(F.fn === 'arccos' ? cy - rr - 8 : cy + 4) + '" text-anchor="' + (F.fn === 'arccos' ? 'middle' : 'start') + '">' + (F.fn === 'arccos' ? 'range [0, π]' : 'range [−π/2, π/2]') + '</text>');
        var ray = function(t, cls){ return '<line class="' + cls + '" x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(cx + rr * Math.cos(t)) + '" y2="' + r1(cy - rr * Math.sin(t)) + '"/><circle class="' + cls + '-d" cx="' + r1(cx + rr * Math.cos(t)) + '" cy="' + r1(cy - rr * Math.sin(t)) + '" r="5"/>'; };
        if(got.v) o.push(ray(F.ang, 'ss-ray'));
        if(mine != null && isFinite(mine)) o.push(ray(mine, 'ss-yours'), '<text class="ss-lab ss-yours-t" x="' + r1(cx + (rr + 12) * Math.cos(mine)) + '" y="' + r1(cy - (rr + 12) * Math.sin(mine) + 4) + '" text-anchor="middle">yours</text>');
      }
      svg.innerHTML = o.join('');
      svg.setAttribute('aria-label', F.kind === 'trig' ? 'Graph of y = ' + F.f + ((F.k || 1) === 1 ? ' x' : ' of ' + F.k + 'x') + ' on 0 to 2 pi' + (got.count ? ', meeting y = ' + M.fixed(F.v, 3) + ' at ' + F.sols.length + (F.sols.length === 1 ? ' point' : ' points') : '') : F.kind === 'quad' ? 'The parabola in u; the region u ≤ 0 is shaded because u is always positive' : 'Unit circle with the principal range of ' + F.fn + ' highlighted');
    }
    observe(wrap, draw); draw(); setTimeout(draw, 0);
    return {
      done: function(k){ got[k] = true; mine = null; draw(); },
      yours: function(k, v){
        if(F.kind === 'trig' && (k === 'x1' || k === 'x2') && isFinite(v)){ mine = v; draw(); return true; }
        if(F.kind === 'circle' && k === 'v' && isFinite(v)){ mine = v; draw(); return true; }
        return false;
      }
    };
  }
  function boot(){
    T.mount('symbolic-steps', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'symbolic-steps',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcSymbolicSteps = ex._t; },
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
