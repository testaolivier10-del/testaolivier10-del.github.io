/* Resistance Lab (microbiology/tools/resistance-lab.html): docs/tools-v2-resistance-lab-brief.md. OWNED BY THIS TOOL
   ONLY. One idea: the drug does not make resistance. The few cells that were already resistant live through it, take
   the room the others leave, and a plasmid can hand resistance to another cell, even of another species.

   The picture: a drop of the culture seen down a microscope (canvas, LevlFx.canvas) beside the two counts on log
   paper (SVG). Everything written is read from the model as it is drawn, halfway through a change as well.
   Model: MbiMath.resistanceLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.resistanceLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function h1(t){ return (+t).toFixed(1); }
  var NS = 300, LO = 0, HI = 10;                       // the graph: 10^0 to 10^10 cells per mL
  var MUS = [{ v: 1e-6, t: '1 in 10⁶', a: 'one in a million divisions' }, { v: 1e-8, t: '1 in 10⁸', a: 'one in a hundred million divisions' }, { v: 1e-10, t: '1 in 10¹⁰', a: 'one in ten billion divisions' }];
  var DOSES = [{ v: 0, t: 'none', a: 'no drug' }, { v: 0.5, t: 'half', a: 'half of what stops the ordinary cells' }, { v: 8, t: '8 ×', a: 'eight times what stops the ordinary cells' }, { v: 300, t: '300 ×', a: 'three hundred times what stops the ordinary cells' }];
  var DONS = [{ v: 0, t: 'none' }, { v: 1e5, t: '10⁵' }, { v: 1e7, t: '10⁷' }];

  T.mount('resistance-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var TB = {
      before: { tab: 'before', mu: 1e-8, dose: 8, at: 6, course: 18, cost: 0.05, donors: 0, t: 0, T: 24 },
      dose: { tab: 'dose', mu: 1e-8, dose: 8, at: 6, course: 6, cost: 0.05, donors: 0, t: 14, T: 24 },
      plasmid: { tab: 'plasmid', mu: 1e-30, dose: 0, at: 6, course: 6, cost: 0.05, donors: 1e5, cross: true, N0: 1e7, t: 10, T: 24 }
    }, st = TB.before, S = { q: null, mode: 'explore' };
    function optOf(){ return { mu: st.mu, dose: st.dose, at: st.at, course: st.course, cost: st.cost, donors: st.donors, cross: st.cross !== false, N0: st.N0 || 1e5, T: st.T, seed: st.seed || 7 }; }
    function model(){ return X.run(optOf()); }

    /* ---- the stage */
    var stage = el('div', 'rl-stage');
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'before', items: [
      { value: 'before', label: 'Before the drug', short: 'Before' }, { value: 'dose', label: 'Dose and course', short: 'Dose' }, { value: 'plasmid', label: 'A plasmid arrives', short: 'Plasmid' }], onChange: function(v){ setTab(v); } });
    tabs.el.classList.add('rl-tabs');
    var PURP = { before: 'Were any cells resistant before the drug went in?', dose: 'What does the dose, and how long it is given, do to the two groups?', plasmid: 'How does a plasmid hand resistance to another cell?' };
    var head = K.head({ purpose: PURP.before, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'rl-scene', '<svg class="rl-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="rl-bg"></g><g class="rl-ax"></g><g class="rl-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.rl-bg'), gAx = svg.querySelector('.rl-ax'), gCv = svg.querySelector('.rl-cv');
    var field = el('div', 'rl-field'), read = el('div', 'rl-read'), key = el('div', 'rl-key');
    field.setAttribute('aria-hidden', 'true'); read.setAttribute('aria-hidden', 'true'); key.setAttribute('aria-hidden', 'true');
    [field, read, key].forEach(function(x){ scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'rl-ctl'), cause = K.cause({ label: 'Why the two lines go that way' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the settings */
    function seg(label, items, on){
      var b = el('div', 'rl-seg'), lid = T.nid('rl-l'), cur = null;
      b.innerHTML = '<span class="rl-seg-l" id="' + lid + '">' + label + '</span><span class="rl-seg-b" role="group" aria-labelledby="' + lid + '">' +
        items.map(function(i){ return '<button type="button" class="rl-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.rl-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.rl-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = String(v); paint(); } };
    }
    var sMu = seg('A resistance mutation', MUS, function(v){
      st.mu = +v; change('Mutations ' + (st.mu > 1e-8 ? 'more often' : st.mu < 1e-8 ? 'less often' : 'once in 10⁸ divisions') + ': the first resistant cell appears ' + (st.mu > 1e-8 ? 'sooner' : 'later') + ', and the drug still only picks.');
    });
    var sDose = seg('Dose', DOSES, function(v){ st.dose = +v; change(null); });
    var sDon = seg('Donors with a plasmid', DONS, function(v){ st.donors = +v; change(null); });
    var sCross = seg('The donor is', [{ v: 'y', t: 'another species' }, { v: 'n', t: 'the same species' }], function(v){ st.cross = v === 'y'; change(null); });
    [sMu, sDose, sDon, sCross].forEach(function(x){ ctl.appendChild(x.el); });
    function paintCtl(){
      sMu.value(st.mu); sDose.value(st.dose); sDon.value(st.donors); sCross.value(st.cross === false ? 'n' : 'y');
      sMu.el.hidden = st.tab !== 'before'; sDose.el.hidden = st.tab === 'plasmid'; sDon.el.hidden = sCross.el.hidden = st.tab !== 'plasmid';
    }

    /* ================================================================ the curves as drawn */
    var R = null, D = null, tw = null, after = null;
    function sampled(){
      var r = model(), o = { S: [], E: [], O: [], a: [], T: st.T, at: st.at, course: st.dose > 0 ? st.course : 0, ev: r.ev.map(function(e){ return e.t; }) }, i, p;
      for(i = 0; i <= NS; i++){ p = X.at(r, i / NS * st.T); o.S.push(lg(p.S)); o.E.push(lg(p.res)); o.O.push(lg(p.D)); o.a.push(p.a); }
      R = r; return o;
    }
    function lg(v){ return v >= 1 ? Math.log10(v) : null; }
    function blend(a, b, k){ var o = { T: b.T, at: b.at, course: b.course, ev: b.ev, a: b.a }; ['S', 'E', 'O'].forEach(function(q){ o[q] = b[q].map(function(v, i){ return v == null || a[q][i] == null ? v : mix(a[q][i], v, k); }); }); return o; }
    function val(arr, t){ var x = clamp(t / st.T * NS, 0, NS), i = Math.min(NS - 1, Math.floor(x)), a = arr[i], b = arr[i + 1]; return a == null || b == null ? (a == null ? b : a) : Math.pow(10, mix(a, b, x - i)); }
    function change(take){
      cue.hide(true); var to = sampled(); after = take || null;
      if(K.reduced() || !D){ D = to; tw = null; render(); done(); if(gCv.animate) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 240 }); return; }
      tw = { a: D, b: to, t: 0 }; run();
    }
    function done(){ if(after){ cause.take(after); say(after); } after = null; refLater(); }
    var raf = 0, last = 0, play = null;
    function run(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now){
      raf = 0; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      if(tw){ tw.t += dt / 0.55; D = tw.t >= 1 ? tw.b : blend(tw.a, tw.b, ease(tw.t)); if(tw.t >= 1){ tw = null; if(!play){ render(); done(); return; } } }
      if(play){ play.k += dt / play.d; st.t = mix(play.a, play.b, ease(play.k)); if(play.k >= 1){ st.t = play.b; play = null; } }
      render(); if(tw || play) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    var G = null;
    // a question that is not about this flask over time gets the whole stage for its own picture, with no log paper
    function plainQ(){ return !!(S.q && S.q.p.type !== 'why' && S.q.p.type !== 'persist'); }
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 300 && W >= 620), plain: plainQ() };
      if(g.plain){
        g.LW = 0; g.P = [8, 12, W - 16, H - 24]; g.read = [-99, -99]; g.key = [-99, -99];
        g.x0 = g.P[0] + (g.wide ? 70 : 40); g.x1 = g.P[0] + g.P[2] - (g.wide ? 70 : 40); g.y0 = g.P[1] + 30; g.y1 = g.P[1] + g.P[3] - 44;
        g.ruler = S.q.p.type === 'window';
        g.R = g.ruler ? 1 : Math.min((g.x1 - g.x0) * 0.46, (g.y1 - g.y0) * 0.5); g.fx = (g.x0 + g.x1) / 2; g.fy = (g.y0 + g.y1) / 2 - (g.ruler ? 999 : 6);
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.36, 280, 470); g.P = [g.LW, 14, W - g.LW - 16, H - 28];
        // on a phone held sideways the stage is short: shrink the drop just enough that the key above it and the
        // readout below it both still fit in the left column, instead of the key clipping the drop's rim
        // 46 above for the key, 16 + 84 below for the readout, 6 of margin: the rest is the drop
        g.R = Math.min(g.LW * 0.38, H * 0.285, Math.max(48, (H - 152) / 2));
        g.fx = g.LW * 0.54; g.fy = Math.max(H * 0.40, 46 + g.R);
        g.read = [14, g.fy + g.R + 16]; g.key = [14, 12];
      } else {
        // the key is one row here and sits above the drop, which starts below it, so the pill never covers the rim
        g.LW = W; g.TH = 206; g.P = [6, g.TH, W - 12, H - g.TH - 6];
        g.R = Math.min(W * 0.26, 82); g.fx = W * 0.3; g.fy = 36 + Math.min(W * 0.26, 82);
        g.read = [Math.min(W - 148, g.fx + g.R + 8), 44]; g.key = [6, 6];
      }
      var ml = g.wide ? 70 : 52;
      g.x0 = g.P[0] + ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 104 : 20); g.y0 = g.P[1] + (g.wide ? 46 : 40); g.y1 = g.P[1] + g.P[3] - (g.wide ? 46 : 40);
      return g;
    }
    function xo(t){ return G.x0 + t / st.T * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * st.T; }
    function yo(v){ var a = clamp((Math.log10(Math.max(v, 1)) - LO) / (HI - LO), 0, 1); return G.y1 - (G.y1 - G.y0) * a; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 620){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 470 : 206 + (W > 520 ? 320 : 290);
      // a phone on its side: the picture gives way so that all of it is on the screen
      if(vh < 620) want = Math.max(230, Math.min(want, vh - 150));
      scene.style.height = f1(want) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight(); var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      field.hidden = read.hidden = key.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 350);
      field.style.cssText = 'left:' + f1(G.fx - G.R) + 'px;top:' + f1(G.fy - G.R) + 'px;width:' + f1(2 * G.R) + 'px;height:' + f1(2 * G.R) + 'px';
      read.style.left = f1(G.read[0]) + 'px'; read.style.top = f1(G.read[1]) + 'px'; key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px';
      drawBg(); drawAx(); hT.hide(!!(S.q && S.q.p.type !== 'why')); hD.hide(!!S.q || st.tab === 'plasmid'); hC.hide(!!S.q || st.tab !== 'dose');
      render(); if(FC) FC.kick(); if(cue.active()) cue.place();
    }

    /* ---- the bench and the paper */
    function drawBg(){
      var W = G.W, H = G.H, b = G.wide ? H * 0.82 : G.TH, o = '';
      o += '<defs><linearGradient id="rlBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rl-b0"/><stop offset="1" class="rl-b1"/></linearGradient>' +
        '<radialGradient id="rlDrop" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#FFFDF4"/><stop offset="1" stop-color="#F0E6C8"/></radialGradient>' +
        ['s|#9BE3B4|#4DB977|#1F7D48', 'r|#FFC89B|#F08A3C|#B4561A', 'd|#D9C4FF|#9A6BE8|#6B3FB5'].map(function(k){ var p = k.split('|');
          return '<linearGradient id="rlG' + p[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[1] + '"/><stop offset=".5" stop-color="' + p[2] + '"/><stop offset="1" stop-color="' + p[3] + '"/></linearGradient>'; }).join('') + '</defs>';
      o += '<rect width="' + W + '" height="' + H + '" class="rl-wall"/>' + FX.art.lab(W, b, { win: G.wide ? 0.03 : 0.02, shelf: null });
      o += '<rect y="' + f1(b) + '" width="' + W + '" height="' + f1(H - b + 1) + '" fill="url(#rlBench)"/>' + FX.art.grain(W, b, H, 3);
      var P = G.P;
      if(G.plain){
        o += '<rect x="' + (P[0] + 3) + '" y="' + (P[1] + 5) + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" fill="#0B1B33" opacity=".18"/><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" class="rl-paper"/>';
        if(!G.ruler) o += '<circle class="rl-ring" cx="' + f1(G.fx) + '" cy="' + f1(G.fy) + '" r="' + f1(G.R + 7) + '"/><circle cx="' + f1(G.fx) + '" cy="' + f1(G.fy) + '" r="' + f1(G.R) + '" fill="url(#rlDrop)"/>';
        gBg.innerHTML = o;
        return;
      }
      o += '<rect x="' + (P[0] + 3) + '" y="' + (P[1] + 5) + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" fill="#0B1B33" opacity=".18"/><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" class="rl-paper"/>';
      // the microscope stage: a lit drop under a round field of view
      o += '<circle class="rl-ring" cx="' + f1(G.fx) + '" cy="' + f1(G.fy) + '" r="' + f1(G.R + 7) + '"/>' +
        '<circle cx="' + f1(G.fx) + '" cy="' + f1(G.fy) + '" r="' + f1(G.R) + '" fill="url(#rlDrop)"/>';
      gBg.innerHTML = o;
    }
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawAx(){
      if(G.plain){ gAx.innerHTML = ''; return; }
      var o = '', i, y, step = G.wide ? 1 : 2, tstep = st.T > 20 ? 4 : 2;
      for(i = LO; i <= HI; i += step){
        y = yo(Math.pow(10, i));
        o += '<path class="rl-gr" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>' + tx(G.x0 - 8, y + 5, '10<tspan dy="-6" font-size="11">' + i + '</tspan>', 'rl-tk', 'end');
      }
      for(i = 0; i <= st.T; i += tstep) o += '<path class="rl-gr" d="M' + f1(xo(i)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(i), G.y1 + 18, i, 'rl-tk', 'middle');
      o += '<path class="rl-axl" d="M' + f1(G.x0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(G.x1) + '"/>' +
        tx((G.x0 + G.x1) / 2, G.y1 + (G.wide ? 37 : 34), 'hours', 'rl-tt', 'middle') +
        '<text class="rl-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 20 : 14)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">cells per mL</text>';
      gAx.innerHTML = o;
    }
    function line(arr, a, b){
      var d = '', i0 = Math.ceil(a / st.T * NS - 1e-6), i1 = Math.floor(b / st.T * NS + 1e-6), i, out = false;
      function p(t, v){ if(v == null || v < 1){ out = true; return; } if(out && d) d += 'M'; d += (d ? (out ? '' : 'L') : 'M') + f1(xo(t)) + ' ' + f1(yo(v)); out = false; }
      if(b <= a) return ''; p(a, val(arr, a)); for(i = i0; i <= i1; i++) p(i / NS * st.T, arr[i] == null ? null : Math.pow(10, arr[i])); p(b, val(arr, b));
      return d;
    }

    /* ================================================================ what is true right now */
    var cur = null;
    function now(){
      var p = X.at(R, st.t), sv = val(D.S, st.t) || 0, ev = val(D.E, st.t) || 0, ov = val(D.O, st.t) || 0;
      var on = st.dose > 0 && st.t >= st.at && st.t < st.at + st.course;
      return { S: sv, E: ev, O: ov, on: on, raw: p, first: D.ev.length ? D.ev[0] : null, frac: sv + ev > 0 ? ev / (sv + ev) : 0 };
    }
    function render(){
      if(!G || !D) return;
      cur = now(); var q = S.q, o = '';
      if(q && q.p.type !== 'why' && q.p.type !== 'persist'){ gCv.innerHTML = drawQ(q.p); paintRead(); [hT, hD, hC].forEach(function(h){ h.place(); }); aria(); return; }
      var band = st.dose > 0 && st.course > 0 ? '<rect class="rl-dz" x="' + f1(xo(st.at)) + '" y="' + f1(G.y0) + '" width="' + f1(xo(Math.min(st.T, st.at + st.course)) - xo(st.at)) + '" height="' + f1(G.y1 - G.y0) + '"/>' +
        '<path class="rl-dl" d="M' + f1(xo(st.at)) + ' ' + f1(G.y0 - 18) + 'V' + f1(G.y1) + '"/>' : '';
      o += band;
      // the flags: when each resistant lineage started. Usually that is before the drug; at the lowest mutation
      // rate with the drug in from the first hour a flag can fall inside the band, and the cause line says so.
      if(st.tab !== 'plasmid') D.ev.slice(0, 8).forEach(function(te, i){
        if(te > st.T) return; var x = xo(te), y = yo(1.6);
        o += '<path class="rl-fl" d="M' + f1(x) + ' ' + f1(G.y1) + 'V' + f1(i ? y : yo(Math.pow(10, 2.1))) + '"/><circle class="rl-fd" cx="' + f1(x) + '" cy="' + f1(i ? y : yo(Math.pow(10, 2.1))) + '" r="' + (i ? 3.5 : 5) + '"/>';
        if(!i) o += tx(clamp(x, G.x0 + 82, G.x1 - 82), yo(Math.pow(10, 2.4)), 'first resistant cell, ' + h1(te) + ' h', 'rl-en is-res', 'middle');
      });
      o += '<path class="rl-sus" d="' + line(D.S, 0, st.T) + '"/>';
      if(st.tab === 'plasmid' && st.donors > 0) o += '<path class="rl-don" d="' + line(D.O, 0, st.T) + '"/>';
      o += '<path class="rl-res" d="' + line(D.E, 0, st.T) + '"/>';
      o += '<path class="rl-dp" d="M' + f1(xo(st.t)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>';
      [[cur.S, 'rl-sus'], [cur.E, 'rl-res'], [st.tab === 'plasmid' && st.donors > 0 ? cur.O : 0, 'rl-don']].forEach(function(p){
        if(p[0] >= 1) o += '<circle class="rl-dot ' + p[1] + '" cx="' + f1(xo(st.t)) + '" cy="' + f1(yo(p[0])) + '" r="5"/>';
      });
      o += ends();
      gCv.innerHTML = o;
      paintRead(); paintKey(); [hT, hD, hC].forEach(function(h){ h.place(); }); if(!S.q) paintCause(); aria();
    }
    // the label at the right edge names the line that ends there, at the height it ends: a group that is gone by
    // the end of the graph has no line to name, so it has no label (rule 15)
    function ends(){
      var end = st.T;
      var L = [{ v: val(D.S, end) || 0, t: 'ordinary', c: 'is-sus' }, { v: val(D.E, end) || 0, t: st.tab === 'plasmid' ? 'has the plasmid' : 'resistant', c: 'is-res' }];
      if(st.tab === 'plasmid' && st.donors > 0) L.push({ v: val(D.O, end) || 0, t: 'donors', c: 'is-don' });
      L = L.filter(function(e){ return e.v >= 1; }).map(function(e){ e.y = yo(e.v); return e; }).sort(function(a, b){ return a.y - b.y; });
      var i, o = '', low = G.y1 - 4;
      for(i = 0; i < L.length; i++) L[i].p = Math.max(L[i].y - 7, i ? L[i - 1].p + 16 : G.y0 + 12);
      for(i = L.length - 1; i >= 0; i--){ L[i].p = Math.min(L[i].p, low); low = L[i].p - 16; }
      L.forEach(function(e){ o += tx(G.wide ? G.x1 + 6 : G.x1 - 2, e.p, e.t, 'rl-en ' + e.c, G.wide ? 'start' : 'end'); });
      return o;
    }
    function paintRead(){
      var share = cur.S + cur.E > 0 ? cur.frac : 0, pct = share >= 0.01 ? Math.round(share * 100) + '%' : share > 0 ? '1 in ' + X.com(Math.round(1 / share)) : '0';
      read.innerHTML = '<b>' + (cur.E >= 1 ? X.sci(cur.E) : '0') + '</b><span>' + (st.tab === 'plasmid' ? 'of our cells have the plasmid, per mL' : 'resistant cells per mL') + '</span><i>' + (cur.E >= 1 ? pct + ' of the living cells' : 'none yet') + '</i>';
    }
    function paintKey(){
      key.innerHTML = '<span class="is-s">ordinary</span><span class="is-r">' + (st.tab === 'plasmid' ? 'has the plasmid' : 'resistant') + '</span>' + (st.tab === 'plasmid' && st.donors > 0 ? '<span class="is-d">donor</span>' : '') + (cur.on ? '<span class="is-x">drug in</span>' : '');
    }
    function paintCause(){
      var L, p = cur, first = p.first;
      if(st.tab === 'plasmid'){
        L = st.donors <= 0 ? [{ t: 'no donor in the flask', role: 'drug' }, { t: 'no plasmid to pass on', role: 'cell' }, { t: 'one line only', role: 'ink' }]
          : [{ t: (st.cross === false ? 'a donor of the same species' : 'a donor of another species') + ' touches a cell', role: 'drug' },
            { t: 'one strand of the plasmid crosses, the donor keeps its own', role: 'cell' },
            { t: p.E >= 1 ? X.sciT(p.E) + ' of our cells now carry it' : 'no transfer yet', role: 'ink' }];
      } else if(p.on){
        L = [{ t: 'drug at ' + (st.dose >= 1 ? st.dose + ' times' : 'half of') + ' what stops the ordinary cells', role: 'drug' },
          { t: st.dose >= 300 ? 'every cell is above its own limit' : st.dose >= 1 ? 'ordinary cells die, resistant cells go on growing' : 'ordinary cells slow down, resistant cells do not', role: 'cell' },
          { t: p.frac > 0.5 ? 'the resistant line passes the other' : 'the resistant share climbs', role: 'ink' }];
      } else if(cur.S < 1 && cur.E < 1){
        L = [{ t: 'the drug went in at ' + h1(st.at) + ' h', role: 'drug' }, { t: 'no cell was resistant yet', role: 'cell' }, { t: 'nothing is left alive', role: 'ink' }];
      } else if(first != null && st.t >= first){
        // the mutation can also arise while a low dose is in, because the cells are still dividing: say which it was
        var preDrug = st.dose <= 0 || first < st.at;
        L = [{ t: 'a copying error at ' + h1(first) + ' h, ' + (preDrug ? 'with no drug in the flask' : 'while the drug was in and the cells were still dividing'), role: 'cell' },
          { t: st.t < st.at || st.dose <= 0 ? 'it grows like the rest, and stays rare' : preDrug ? 'the drug removed its competition' : 'the drug did not write it, it only cleared the rest', role: 'drug' },
          { t: p.E >= 1 ? X.sciT(p.E) + ' resistant cells per mL' : 'none left', role: 'ink' }];
      } else L = [{ t: 'fresh broth, no drug', role: 'food' }, { t: 'every cell doubles', role: 'cell' }, { t: 'no resistant cell yet', role: 'ink' }];
      cause.set(L);
    }
    function aria(){
      var t;
      if(S.q && S.q.p.type === 'window') t = 'A ruler of drug amounts with the two limits marked and the dose on it.';
      else if(S.q && (S.q.p.type === 'transfer' || S.q.p.type === 'route')) t = 'Two bacterial cells, one with a plasmid, meeting.';
      else t = 'A drop of the culture under a microscope and the counts on log paper. At ' + h1(st.t) + ' hours there are ' + (cur.S >= 1 ? X.sciSay(cur.S) : 'no') + ' ordinary cells and ' + (cur.E >= 1 ? X.sciSay(cur.E) : 'no') + ' resistant cells per mL.' +
        (D.ev.length ? ' The first resistant cell appeared at ' + h1(D.ev[0]) + ' hours.' : '') + (st.dose > 0 ? ' The drug is in the flask from ' + h1(st.at) + ' to ' + h1(Math.min(st.T, st.at + st.course)) + ' hours.' : ' No drug is given.');
      svg.setAttribute('aria-label', t);
    }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 160); }

    /* ================================================================ the drop under the microscope */
    var NC = 26, cells = [], brid = [];
    for(var zi = 0; zi < NC; zi++) cells.push({ kind: 's', a: 0, d: 0 });
    function wantKinds(){
      // how many of the cells in view are of each kind: the real shares, except that one resistant cell is always
      // shown as soon as one exists, so a rare cell can be seen ("?" says so)
      var tot = cur.S + cur.E + cur.O, out = { s: NC, r: 0, d: 0 };
      if(tot <= 0) return { s: 0, r: 0, d: 0 };
      var r = Math.round(cur.E / tot * NC), d = Math.round(cur.O / tot * NC);
      if(cur.E >= 1 && r < 1) r = 1; if(cur.O >= 1 && d < 1) d = 1;
      out.r = Math.min(r, NC); out.d = Math.min(d, NC - out.r); out.s = Math.max(0, NC - out.r - out.d);
      if(cur.S >= 1 && out.s < 1 && out.r + out.d < NC) out.s = 1;
      return out;
    }
    function rodPath(c, len, w, pinch, col, ring){
      var h = w / 2, x = len / 2 - h;
      c.beginPath(); c.moveTo(-x, -h);
      if(pinch){ c.quadraticCurveTo(-w * 0.18, -h, 0, -h * (1 - pinch)); c.quadraticCurveTo(w * 0.18, -h, x, -h); } else c.lineTo(x, -h);
      c.arc(x, 0, h, -Math.PI / 2, Math.PI / 2);
      if(pinch){ c.quadraticCurveTo(w * 0.18, h, 0, h * (1 - pinch)); c.quadraticCurveTo(-w * 0.18, h, -x, h); } else c.lineTo(-x, h);
      c.arc(-x, 0, h, Math.PI / 2, Math.PI * 1.5); c.closePath();
      var g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]);
      c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.2, w * 0.1); c.strokeStyle = col[3]; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(0, 0, len * 0.22, h * 0.34, 0, 0, 7); c.fill();
      if(ring){ c.strokeStyle = ring; c.lineWidth = Math.max(1.6, w * 0.13); c.beginPath(); c.ellipse(len * 0.2, 0, h * 0.44, h * 0.3, 0.4, 0, 7); c.stroke(); }
    }
    var COL = { s: ['#9BE3B4', '#4DB977', '#1F7D48', '#125A31'], r: ['#FFC89B', '#F08A3C', '#B4561A', '#7E3A0E'], d: ['#D9C4FF', '#9A6BE8', '#6B3FB5', '#4A2A80'] };
    var clk = 0;
    var FC = FX.canvas(field, { cls: 'rl-fc', step: function(){},
      draw: function(c, w, h, t, dt){
        if(!cur || !G) return;
        var Rr = w / 2, B = Rr * 0.30, Wd = B * 0.42, i, want = wantKinds(), still = K.reduced();
        var growth = cur.on && st.dose >= 1 ? 0.25 : 1;
        if(!still) clk += dt * growth * 0.5;
        c.save(); c.beginPath(); c.arc(Rr, Rr, Rr - 1, 0, 7); c.clip();
        c.fillStyle = cur.on ? 'rgba(124,58,237,.14)' : 'rgba(255,255,255,0)'; c.fillRect(0, 0, w, h);
        if(cur.on){ for(i = 0; i < 26; i++){ var ax = rnd(i, 11) * w, ay = frac(rnd(i, 12) + (still ? 0 : t * 0.05)) * h; c.fillStyle = 'rgba(109,40,217,.5)'; c.beginPath(); c.arc(ax, ay, 2.1, 0, 7); c.fill(); } }
        for(i = 0; i < NC; i++){
          var kind = i < want.r ? 'r' : i < want.r + want.d ? 'd' : i < want.r + want.d + want.s ? 's' : null;
          var cl = cells[i]; if(cl.kind !== kind){ cl.to = kind; cl.ch = cl.ch == null ? 1 : 0; }
          cl.ch = still ? 1 : Math.min(1, (cl.ch == null ? 1 : cl.ch) + dt * 2.4);
          if(cl.ch >= 1 && cl.to !== undefined){ cl.kind = cl.to; delete cl.to; }
          var show = cl.to !== undefined ? cl.to : cl.kind; if(!show){ continue; }
          var ph = frac(clk + i * 0.37), pin = clamp((ph - 0.72) / 0.28, 0, 1) * 0.9, len = B * (1 + ph * (growth > 0.5 ? 1 : 0.2));
          var ang = rnd(i, 1) * 6.283, rad = Math.sqrt(rnd(i, 2)) * (Rr - B * 0.9);
          c.save(); c.translate(Rr + Math.cos(ang) * rad, Rr + Math.sin(ang) * rad); c.rotate(rnd(i, 3) * 6.283 + (still ? 0 : Math.sin(t * 0.3 + i) * 0.06));
          c.globalAlpha = cl.to !== undefined ? 0.55 + 0.45 * cl.ch : 1;
          rodPath(c, len, Wd, pin, COL[show], show === 's' ? null : show === 'd' ? '#E9DDFF' : '#FFE6CF');
          c.restore();
        }
        // the pilus: a donor reaching a neighbour, then the plasmid crossing
        if(st.tab === 'plasmid' && want.d > 0 && want.s + want.r > want.d){
          var k = still ? 0.6 : frac(t * 0.33);
          var a1 = rnd(0, 1) * 6.283, r1 = Math.sqrt(rnd(0, 2)) * (Rr - B), a2 = rnd(want.r + want.d, 1) * 6.283, r2 = Math.sqrt(rnd(want.r + want.d, 2)) * (Rr - B);
          var p1 = [Rr + Math.cos(a1) * r1, Rr + Math.sin(a1) * r1], p2 = [Rr + Math.cos(a2) * r2, Rr + Math.sin(a2) * r2];
          c.strokeStyle = '#6B3FB5'; c.lineWidth = 2.2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); c.setLineDash([]);
          var px = mix(p1[0], p2[0], k), py = mix(p1[1], p2[1], k);
          c.strokeStyle = '#E9DDFF'; c.lineWidth = 3; c.beginPath(); c.ellipse(px, py, 5, 3.4, 0.4, 0, 7); c.stroke();
          c.strokeStyle = '#6B3FB5'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(p1[0] + 3, p1[1], 5, 3.4, 0.4, 0, 7); c.stroke();  // the donor keeps its own
        }
        if(want.s + want.r + want.d === 0){
          c.fillStyle = '#6B4A1E'; c.font = '800 ' + Math.max(12, Math.round(Rr * 0.16)) + 'px ' + (getComputedStyle(scene).fontFamily || 'sans-serif');
          c.textAlign = 'center'; c.fillText('nothing left alive', Rr, Rr);
        }
        c.restore();
      } });

    /* ================================================================ the knobs */
    function bnd(){ return !G ? [0, 0, 9999, 9999] : [G.x0 + 3, 0, G.P[0] + G.P[2] - 4, G.H]; }
    function hd(o){ return K.handle(layer, Object.assign({ min: 0, max: 24, step: 0.1, bounds: bnd, dir: function(){ return 0; },
      keys: function(v, k, sh){ var m = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 }[k];
        if(m) return clamp(Math.round((v + m * (sh ? 10 : 1)) * 10) / 10, 0, st.T); return k === 'Home' ? 0 : k === 'End' ? st.T : undefined; } }, o)); }
    function topOf(t){ var a = val(D.S, t) || 0, b = val(D.E, t) || 0; return Math.max(a, b, 1); }
    var hT = hd({ key: 'rl-t', label: 'Time', value: 0, chip: false, at: function(t){ return G && D ? [xo(Math.min(t, st.T)), yo(topOf(Math.min(t, st.T)))] : [0, 0]; },
      pick: function(x){ return Math.round(tOf(x) * 10) / 10; }, tag: function(t){ return h1(t) + ' h'; }, tagSide: function(t){ return t > st.T * 0.75 ? 'left' : 'up'; },
      valuetext: function(t){ return G && D ? h1(t) + ' hours, ' + (val(D.S, t) >= 1 ? X.sciSay(val(D.S, t)) : 'no') + ' ordinary and ' + (val(D.E, t) >= 1 ? X.sciSay(val(D.E, t)) : 'no') + ' resistant cells per millilitre' : ''; },
      onStart: moved, onInput: function(t){ st.t = t; tour.did('time'); render(); }, onEnd: refLater });
    var hD = hd({ key: 'rl-d', label: 'When the drug goes in', value: 6, chip: false, quiet: false,
      at: function(t){ return G ? [xo(Math.min(t, st.T)), G.y0 - 18] : [0, 0]; }, pick: function(x){ return Math.round(tOf(x) * 10) / 10; },
      tag: function(t){ return st.tab === 'dose' ? 'in at ' + h1(t) + ' h' : 'drug in at ' + h1(t) + ' h'; },
      tagSide: function(t){ return st.tab === 'dose' || t > st.T * 0.6 ? 'left' : 'right'; }, valuetext: function(t){ return h1(t) + ' hours'; },
      onStart: moved, onInput: function(t){ st.at = t; tw = null; after = null; D = sampled(); tour.did('drug'); render(); },
      onEnd: function(){ refLater(); say('Drug in at ' + h1(st.at) + ' hours. ' + cause.text()); } });
    var hC = hd({ key: 'rl-c', label: 'How long the drug is given', value: 6, chip: false, quiet: true,
      at: function(v){ return G ? [xo(Math.min(st.at + v, st.T)), G.y0 - 18] : [0, 0]; },
      pick: function(x){ return clamp(Math.round((tOf(x) - st.at) * 10) / 10, 0, st.T - st.at); },
      tag: function(v){ return 'for ' + h1(v) + ' h'; }, tagSide: function(){ return 'right'; }, valuetext: function(v){ return 'given for ' + h1(v) + ' hours'; },
      onStart: moved, onInput: function(v){ st.course = v; tw = null; after = null; D = sampled(); tour.did('course'); render(); },
      onEnd: function(){ refLater(); say('The drug is given for ' + h1(st.course) + ' hours. ' + cause.text()); } });
    hD.el.classList.add('rl-hd'); hC.el.classList.add('rl-hd');
    function moved(){ cue.hide(true); play = null; if(tw){ D = tw.b; tw = null; after = null; } }
    svg.addEventListener('pointerdown', function(e){
      if(!G || S.q) return; var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(x < G.x0 - 14 || x > G.x1 + 14 || y < G.y0 - 34 || y > G.y1 + 24) return;
      if(y < G.y0 && st.dose > 0 && st.tab !== 'plasmid') (st.tab === 'dose' && Math.abs(x - xo(st.at + st.course)) < Math.abs(x - xo(st.at)) ? hC : hD).grab(e);
      else hT.grab(e);
    });

    /* ---- the cue, the tour, "?" */
    /* The bubble sits above the knob ("above" is the kit's own side, with its arrow pointing down at it), so it
       never covers the flag that dates the first resistant cell, which is this tool's most important label. */
    var cue = K.cue(layer, { key: 'mbi-res-t', text: 'Drag to let time pass', side: 'above',
      at: function(){ return G && D ? [xo(st.t), clamp(yo(topOf(st.t)), G.y0 + 46, G.y1)] : [0, 0]; } });
    var tour = K.tour({ key: 'mbi-res', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the point along the hours. Watch when the first resistant cell appears, and when the drug goes in.', target: function(){ return hT.knob; } },
      { id: 'drug', text: 'Drag "drug in" to any hour. Nothing before that hour moves: the drug cannot reach back and make a cell resistant.', target: function(){ return hD.knob; } },
      { id: 'course', text: 'In "Dose and course" the second knob sets how long the drug is given, and the tabs hold the plasmid.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'rl-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3><p>One flask of broth. The round picture is a drop of it under a microscope, and the lines are the counts of the two groups on log paper. Green cells are ordinary, orange cells carry resistance, purple cells are the donor of another species.</p>' +
        '<p>A rare cell would never land in one small drop, so the drop shows one resistant cell as soon as the flask holds one, even when that is one cell in a million. The number and the share beside the drop are the real ones.</p>' +
        '<h3 class="ls-title-l">Where resistance comes from</h3>' +
        T.dataTable(['Route', 'What happens', 'Does it need the drug?'], [
          ['A copying error', 'One cell in about 10⁸ divisions gets a change that the drug cannot work around.', 'No. The flag on the graph dates each one. Put the drug in after a few hours of growth and the flags are all behind it; put it in at the first hour, at the lowest rate, and you can watch a flag appear while the drug is there, because the cells are still dividing. Either way the error is a copying mistake, not an answer to the drug.'],
          ['A plasmid from another cell', 'One strand of a resistance plasmid crosses on contact. Both cells end with a whole copy.', 'No. The donor keeps its plasmid, and the plasmid can cross between species.'],
          ['The drug', 'It kills or stops the cells that are not resistant, so the few that are get the room and the food.', 'This is all the drug does. It picks; it does not make.']], 'Where resistance comes from') +
        '<h3 class="ls-title-l">The model</h3><p>Growth and killing follow the published pharmacodynamic function of Regoes and others (2004) fitted to <i>Escherichia coli</i> under ampicillin: at rest the cells double about every 24 minutes, and at eight times the amount that stops them the count falls about thirty fold an hour. A resistance mutation or the plasmid multiplies that amount by 64. Resistant cells grow 5% slower, which is why they stay rare with no drug.</p>' +
        '<p>Mutations are drawn one at a time from the rate times the number of divisions, so a resistance mutation that arises early leaves a large family and a late one leaves a small one. Plasmid transfer uses a rate of 10⁻¹¹ mL per cell per hour between species and 10⁻⁹ within one species.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One closed flask that holds 2 × 10⁹ cells per mL, with room as the only limit. The drug is a flat amount that goes in and out at once; in a body it rises and falls between doses. Once a lineage has started it is followed as a smooth number, so it never dies out by chance, and a group below one cell per mL is counted as gone. Nothing here is about one patient or one infection.</p>' +
        '<h3 class="ls-title-l">About taking medicine</h3><p>This is a model of a flask, not advice. Whether stopping a course early makes resistance more likely is a question people still disagree about: several reviews report that shorter courses work as well as longer ones for common infections, and the evidence linking either length to resistance is thin. How long to take a medicine is a question for a doctor.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul"><li>Growth and killing: Regoes and others 2004, Antimicrob Agents Chemother 48:3670, Table 1 (ampicillin).</li>' +
        '<li>A resistance mutation once in about 10⁸ divisions: the course notes on bacterial mutation. The rate is not fixed: Krašovec and others 2014 (Nat Commun 5:3742) found it changes at least threefold with how crowded the culture is.</li>' +
        '<li>Plasmid transfer rates: within the published spread, which Quon and others 2025 give as 10⁻¹⁷ to 10⁻⁹ mL per cell per hour for clinical plasmids. Ours sit at the high end so that transfer can be seen in a day.</li>' +
        '<li>64 times as much drug for a resistant cell, and the 5% cost of carrying resistance: chosen for this tool, not measured.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    function still(){ if(raf) cancelAnimationFrame(raf); raf = 0; tw = play = null; after = null; D = sampled(); hT.value(st.t); hD.value(st.at); hC.value(st.course); layout(true); render(); }
    function setTab(v){
      cue.hide(false); st = TB[v]; tabs.value(v); head.purpose(PURP[v]); paintCtl(); still();
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      say(PURP[v]); if(v !== 'before') tour.did('time'); refLater();
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'rl-q'), det = el('div', 'ls-drill-det'), pick = null, EXT = null;
    function drawQ(p){
      var o = '', cx = G.fx, cy = G.fy, Rr = G.R;
      if(p.type === 'window'){
        var lo = Math.log10(Math.min(p.ms, p.dose) / 3), hi = Math.log10(Math.max(p.mr, p.dose) * 3), w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2 + 10;
        var px = function(v){ return G.x0 + (Math.log10(v) - lo) / (hi - lo) * w; }, i, v;
        // three bands on one ruler of drug amounts, with the cells that still grow drawn in each
        o += '<rect class="rl-bnd is-both" x="' + f1(G.x0) + '" y="' + f1(y - 86) + '" width="' + f1(px(p.ms) - G.x0) + '" height="172" rx="10"/>' +
          '<rect class="rl-bnd is-res" x="' + f1(px(p.ms)) + '" y="' + f1(y - 86) + '" width="' + f1(px(p.mr) - px(p.ms)) + '" height="172" rx="10"/>' +
          '<rect class="rl-bnd is-none" x="' + f1(px(p.mr)) + '" y="' + f1(y - 86) + '" width="' + f1(G.x1 - px(p.mr)) + '" height="172" rx="10"/>';
        o += '<path class="rl-axl" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>';
        for(i = Math.ceil(lo * 3) / 3, v = Math.pow(2, Math.ceil(Math.log2(Math.pow(10, lo)))); v < Math.pow(10, hi); v *= 2)
          o += '<path class="rl-gr" d="M' + f1(px(v)) + ' ' + f1(y - 7) + 'V' + f1(y + 7) + '"/>' + tx(px(v), y + 24, X.num(v), 'rl-tk', 'middle');
        // a green cell still growing below its limit, an orange one still growing below its own
        o += rod((G.x0 + px(p.ms)) / 2, y - 40, 86, 38, 's', -8) + rod((px(p.ms) + px(p.mr)) / 2, y - 40, 86, 38, 'r', 6);
        o += tx((G.x0 + px(p.ms)) / 2, y - 70, 'both kinds grow', 'rl-en is-sus', 'middle') +
          tx((px(p.ms) + px(p.mr)) / 2, y - 70, 'only the resistant grow', 'rl-en is-res', 'middle') +
          tx((px(p.mr) + G.x1) / 2, y - 70, 'nothing grows', 'rl-en', 'middle');
        [[p.ms, 'ordinary cells stop, ' + X.num(p.ms) + ' mg/L', 'is-sus'], [p.mr, 'resistant cells stop, ' + X.num(p.mr) + ' mg/L', 'is-res']].forEach(function(m, k){
          o += '<path class="rl-dl" d="M' + f1(px(m[0])) + ' ' + f1(y - 86) + 'V' + f1(y + 86) + '"/>' +
            tx(clamp(px(m[0]), G.x0 + 90, G.x1 - 90), y + (k ? 70 : 104), m[1], 'rl-en ' + m[2], 'middle');
        });
        // the flask, held at the dose
        o += '<g transform="translate(' + f1(clamp(px(p.dose), G.x0 + 26, G.x1 - 26)) + ' ' + f1(y - 116) + ') scale(.42)">' +
          '<path d="M-20 -150V-86L-70 -4Q-76 14 -56 14H56Q76 14 70 -4L20 -86V-150" fill="#EAF6FB" stroke="#5E7688" stroke-width="7" stroke-linejoin="round"/>' +
          '<path d="M-44 -46L-70 -4Q-76 14 -56 14H56Q76 14 70 -4L44 -46Z" fill="#C9B4F2"/><rect x="-26" y="-162" width="52" height="14" rx="7" fill="#D6E6EF" stroke="#5E7688" stroke-width="6"/></g>' +
          '<path class="rl-dp" d="M' + f1(px(p.dose)) + ' ' + f1(y - 116) + 'V' + f1(y) + '"/><circle class="rl-dot rl-res" cx="' + f1(px(p.dose)) + '" cy="' + f1(y) + '" r="9"/>' +
          tx(clamp(px(p.dose), G.x0 + 90, G.x1 - 90), y - 160, 'the flask is held at ' + X.num(p.dose) + ' mg/L', 'rl-en', 'middle') +
          tx((G.x0 + G.x1) / 2, G.y1 + 20, 'drug in the flask, mg per L', 'rl-tt', 'middle');
        return o;
      }
      if(p.type === 'transfer' || p.type === 'route'){
        var gap = Math.min(Rr * 0.52, 120), len = Math.min(Rr * 0.62, 132), wid = len * 0.44;
        o += '<path class="rl-br" d="M' + f1(cx - gap + len / 2 - 4) + ' ' + f1(cy) + 'H' + f1(cx + gap - len / 2 + 4) + '"/>';
        o += rod(cx - gap, cy, len, wid, 'd', -4, true) + rod(cx + gap, cy, len, wid, 's', 5, false);
        o += tx(cx - gap, cy + wid + 26, p.type === 'route' ? 'one strain' : p.donor, 'rl-en is-don', 'middle') +
          tx(cx + gap, cy + wid + 26, p.type === 'route' ? 'the other strain' : p.rec, 'rl-en is-sus', 'middle') +
          tx(cx, cy - wid - 22, p.type === 'route' ? 'a gene reached the other strain' : 'contact, and one strand of the plasmid crosses', 'rl-en', 'middle');
        if(p.type === 'route'){
          // the three carriers that the two tests tell apart: loose DNA, a phage, and contact
          o += '<path class="rl-dna" d="M' + f1(cx - Rr * 0.72) + ' ' + f1(cy - Rr * 0.52) + 'q14 -16 28 0t28 0t28 0"/>' +
            tx(cx - Rr * 0.6, cy - Rr * 0.62, 'loose DNA', 'rl-en', 'middle');
          var phx = cx + Rr * 0.58, phy = cy - Rr * 0.5;
          o += '<g transform="translate(' + f1(phx) + ' ' + f1(phy) + ')"><path d="M0 -18L15 -9V9L0 18L-15 9V-9Z" fill="#8FA3B2" stroke="#3B4C5A" stroke-width="2.5"/>' +
            '<path d="M0 18V33M0 33l-9 9M0 33l9 9" stroke="#3B4C5A" stroke-width="3" fill="none" stroke-linecap="round"/></g>' + tx(phx, phy - 26, 'a phage', 'rl-en', 'middle');
        }
        return o;
      }
      // already, arise, two, persist: the drop, with one rare cell marked
      var n = 7, i, j, step = Rr * 1.42 / n, x, y2, k = 0;
      for(i = 0; i < n; i++) for(j = 0; j < n; j++){
        x = cx - Rr * 0.71 + (j + 0.5) * step; y2 = cy - Rr * 0.71 + (i + 0.5) * step;
        if(Math.pow(x - cx, 2) + Math.pow(y2 - cy, 2) > Math.pow(Rr - step * 0.4, 2)) continue;
        var one = i === 3 && j === 4 && p.type !== 'persist';
        o += rod(x + (rnd(k, 1) - 0.5) * step * 0.4, y2 + (rnd(k, 2) - 0.5) * step * 0.4, step * 0.74, step * 0.34, one ? 'r' : 's', (rnd(k, 3) - 0.5) * 120, false);
        if(one){ o += '<circle class="rl-mark" cx="' + f1(x) + '" cy="' + f1(y2) + '" r="' + f1(step * 0.62) + '"/>'; }
        k++;
      }
      o += tx(cx, cy + Rr + 26, p.type === 'persist' ? 'one strain, before the drug' : 'one cell here is already resistant: in the flask it is far rarer', 'rl-tt', 'middle');
      return o;
    }
    var EDGE = { s: '#125A31', r: '#7E3A0E', d: '#4A2A80' };
    /* one cell, drawn as the rod the drop shows: len along x, w across, rot in degrees */
    function rod(x, y, len, w, kind, rot, ring){
      var h = w / 2;
      return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')' + (rot ? ' rotate(' + f1(rot) + ')' : '') + '">' +
        '<rect x="' + f1(-len / 2) + '" y="' + f1(-h) + '" width="' + f1(len) + '" height="' + f1(w) + '" rx="' + f1(h) + '" fill="url(#rlG' + kind + ')" stroke="' + EDGE[kind] + '" stroke-width="' + f1(Math.max(1.2, w * 0.1)) + '"/>' +
        '<ellipse cx="0" cy="' + f1(-h * 0.35) + '" rx="' + f1(len * 0.22) + '" ry="' + f1(h * 0.26) + '" fill="#fff" opacity=".45"/>' +
        (ring ? '<ellipse cx="' + f1(len * 0.2) + '" cy="0" rx="' + f1(h * 0.5) + '" ry="' + f1(h * 0.33) + '" fill="none" stroke="#fff" stroke-width="' + f1(Math.max(1.6, w * 0.12)) + '" transform="rotate(22 ' + f1(len * 0.2) + ' 0)"/>' : '') + '</g>';
    }
    function cell(x, y, kind, name){ return rod(x, y, 104, 46, kind, 0, kind === 'd') + tx(x, y + 52, name, 'rl-en', 'middle'); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      var U = { already: 'cells', arise: 'times', two: 'cells' }[p.type] || '';
      if(p.type === 'why' || p.type === 'persist'){
        st = q.st || (q.st = { tab: 'q', mu: 1e-8, dose: 8, at: p.atDrug || 6, course: 18, cost: 0.05, donors: 0, t: (p.atDrug || 6) + 8, T: 24, seed: p.seed || 3 });
      } else st = q.st || (q.st = { tab: 'q', mu: 1e-8, dose: 0, at: 99, course: 0, cost: 0.05, donors: 0, t: 0, T: 24, seed: 3 });
      still(); s.done(false, 'quiz'); s.root.classList.remove('rl-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'rl-form'), msg = el('div', 'rl-msg'), sol = el('ol', 'rl-sol'), act = el('div', 'rl-act'), inp = null, opts = [], chk = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'rl-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'rl-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'rl-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer, in ' + U + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri rl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.'); }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.MbiGrade.readNumber(inp.value) : null; answer(r ? { v: r.value, unit: r.unit } : null);
      });
      function finish(sh){
        q.done = true; s.root.classList.add('rl-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = X.sciT(p.key); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh ? ' is marked.' : '.') : ': ' + X.sciT(p.key) + ' ' + U + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'rl-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true, st: q.st }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'rl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record('resistance-lab', [{ id: 'resistance-lab:' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.level, diff: p.level === 'analyze' ? 3 : 2, group: p.type }]);
        T.event('microbiology-drill-check', { tool: 'resistance-lab', type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        layout(true); refHtml(); if(!K.reduced() && gCv.animate) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 320 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){
      var t = s.root.querySelector('.ls-task-t');
      if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} if(window.innerWidth < 1000 && stage.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el, ctl].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(S.mode === 'explore' && quiz) EXT = st;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; s.root.classList.remove('rl-done'); st = EXT || TB.before; paintCtl(); still(); cue.show(); }
      refHtml(); if(user) T.event('microbiology-tool-mode', { tool: 'resistance-lab', mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'rl-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    paintCtl(); refHtml(); still();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      EXT = st; s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    // read by the checks, never by the page
    window.__rl = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; }, busy: function(){ return !!(tw || play); },
      cause: function(){ return cause.text(); }, val: function(k, t){ return val(D[k], t); }, ev: function(){ return D.ev.slice(); }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
