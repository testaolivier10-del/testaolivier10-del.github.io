/* Antibody Lab (microbiology/tools/antibody-lab.html): docs/tools-v2-antibody-lab-brief.md. OWNED BY THIS TOOL
   ONLY. One idea: the second answer to the same antigen is faster, larger and mostly IgG, because the memory cells
   are already there.

   The picture: one lymph node seen cut open (canvas, LevlFx.canvas, for the cells that really move) beside the IgM
   and IgG titers on log paper (SVG). Everything written is read from the model as it is drawn, halfway through a
   change as well. Model: MbiMath.antibodyLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.antibodyLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  /* The shared reader takes a power of ten. A clone is a power of two, and this tool says so on the box, so
     "2^18" and "500 x 2^18" are worked out here before the number is read. Base ten is left to the reader. */
  function pow2(s){
    var N = '(\\d[\\d,]*(?:\\.\\d+)?)', X2 = '\\s*(?:[x\\u00d7*]|\\btimes\\b)\\s*', PW = N + '\\s*(?:\\^|\\*\\*)\\s*\\(?\\s*(-?\\d+)\\s*\\)?';
    var t = String(s == null ? '' : s).replace(/[\u2212\u2013\u2014]/g, '-');
    var m = new RegExp('^\\s*' + PW + X2 + N + '\\s*(.*)$', 'i').exec(t), mul, base, ex, rest;
    if(m){ base = m[1]; ex = m[2]; mul = m[3]; rest = m[4]; }
    else { m = new RegExp('^\\s*(?:' + N + X2 + ')?' + PW + '\\s*(.*)$', 'i').exec(t);
      if(m){ mul = m[1]; base = m[2]; ex = m[3]; rest = m[4]; } }
    if(!m || base === '10') return s;
    var v = (mul ? parseFloat(mul.replace(/,/g, '')) : 1) * Math.pow(parseFloat(base.replace(/,/g, '')), +ex);
    return isFinite(v) ? v + (rest ? ' ' + rest : '') : s;
  }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function d0(t){ return String(Math.round(t)); }
  var NS = 320;                                  // samples along the drawn curves
  var LO2 = Math.log2(10), HI2 = Math.log2(20480);
  var ARRIVE = [{ v: 'same', t: 'the same strain', a: 'the same strain again' },
    { v: 'booster', t: 'a booster dose', a: 'a booster dose of the vaccine' },
    { v: 'half', t: 'a strain that half matches', a: 'a strain that shares half of its patches' },
    { v: 'new', t: 'a new strain', a: 'a new strain that shares nothing' }];
  var FIRSTS = [{ v: 'infection', t: 'an infection' }, { v: 'vaccine', t: 'a vaccine' }];

  T.mount('antibody-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var TB = {
      first: { tab: 'first', T: 220, second: null, t: 12 },
      again: { tab: 'again', T: 320, second: 120, arrive: 'same', t: 132 },
      what: { tab: 'what', T: 320, second: 120, arrive: 'booster', firstKind: 'vaccine', t: 132 }
    }, st = TB.first, S = { q: null, mode: 'explore' };
    function optOf(o){
      o = o || st;
      var ar = ARRIVE.filter(function(a){ return a.v === (o.arrive || 'same'); })[0] || ARRIVE[0];
      return { T: o.T, first: 0, firstKind: o.firstKind || 'infection', second: o.second,
        secondKind: ar.v === 'booster' ? 'vaccine' : 'infection',
        match: ar.v === 'half' ? 0.5 : ar.v === 'new' ? 0 : 1 };
    }
    function model(o){ return X.run(optOf(o)); }

    /* ---- the stage */
    var stage = el('div', 'ab-stage');
    var tabs = K.tabs({ label: 'What to follow', big: true, value: 'first', items: [
      { value: 'first', label: 'First meeting', short: 'First' },
      { value: 'again', label: 'Second meeting', short: 'Second' },
      { value: 'what', label: 'Vaccine or a new strain', short: 'Vaccine' }], onChange: function(v){ setTab(v); } });
    tabs.el.classList.add('ab-tabs');
    var PURP = { first: 'What happens the first time an antigen arrives?',
      again: 'What is different the second time, and why?',
      what: 'What does a vaccine do, and what if the strain has changed?' };
    var head = K.head({ purpose: PURP.first, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ab-scene', '<svg class="ab-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="ab-bg"></g><g class="ab-ax"></g><g class="ab-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.ab-bg'), gAx = svg.querySelector('.ab-ax'), gCv = svg.querySelector('.ab-cv');
    var field = el('div', 'ab-field'), read = el('div', 'ab-read'), key = el('div', 'ab-key');
    field.setAttribute('aria-hidden', 'true'); read.setAttribute('aria-hidden', 'true'); key.setAttribute('aria-hidden', 'true');
    [field, read, key].forEach(function(x){ scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'ab-ctl'), cause = K.cause({ label: 'Why the two lines go that way' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the settings */
    function seg(label, items, on, quiet){
      var b = el('div', 'ab-seg' + (quiet ? ' is-quiet' : '')), lid = T.nid('ab-l'), cur = null;
      b.innerHTML = '<span class="ab-seg-l" id="' + lid + '">' + label + '</span><span class="ab-seg-b" role="group" aria-labelledby="' + lid + '">' +
        items.map(function(i){ return '<button type="button" class="ab-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.ab-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.ab-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = String(v); paint(); } };
    }
    var sArr = seg('What arrives', ARRIVE, function(v){
      st.arrive = v; tour.did('arrive');
      change(v === 'new' ? 'A strain that shares none of the old patches is a first meeting all over again.'
        : v === 'half' ? 'Half the memory fits, so the answer lands between a first meeting and a full repeat.'
        : v === 'booster' ? 'A booster carries the antigen without the microbe, so the answer is the same and there is no illness.'
        : 'Every memory cell fits, so this is a full second response.');
    });
    var sFirst = seg('The first meeting was', FIRSTS, function(v){
      st.firstKind = v;
      change(v === 'vaccine' ? 'A vaccine is a first meeting with no illness: it leaves the same memory behind.' : 'An infection leaves memory too, and an illness with it.');
    }, true);
    [sArr, sFirst].forEach(function(x){ ctl.appendChild(x.el); });
    function paintCtl(){
      sArr.value(st.arrive || 'same'); sFirst.value(st.firstKind || 'infection');
      sArr.el.hidden = sFirst.el.hidden = st.tab !== 'what';
    }

    /* ================================================================ the curves as drawn */
    var R = null, D = null, tw = null, after = null;
    function sampled(o){
      o = o || st;
      var r = model(o), out = { T: o.T, M: [], G: [], A: [], mem: [], cl: [], pl: [], ev: r.ev.map(function(e){ return { t: e.t, kind: e.kind, match: e.match }; }) }, i, p;
      for(i = 0; i <= NS; i++){ p = X.at(r, i / NS * o.T); out.M.push(lg(p.Gm)); out.G.push(lg(p.Gg)); out.A.push(p.A);
        out.mem.push(p.mem); out.cl.push(p.Bn + p.Bm); out.pl.push(p.Pm + p.Pg); }
      R = r; return out;
    }
    function lg(v){ return v >= 1 ? Math.log10(v) : null; }
    function blend(a, b, k){
      var o = { T: b.T, ev: b.ev };
      ['M', 'G'].forEach(function(q){ o[q] = b[q].map(function(v, i){ return v == null || a[q][i] == null ? v : mix(a[q][i], v, k); }); });
      ['A', 'mem', 'cl', 'pl'].forEach(function(q){ o[q] = b[q].map(function(v, i){ return a[q][i] == null ? v : mix(a[q][i], v, k); }); });
      return o;
    }
    function val(arr, t){
      var x = clamp(t / st.T * NS, 0, NS), i = Math.min(NS - 1, Math.floor(x)), a = arr[i], b = arr[i + 1];
      if(a == null && b == null) return 0;
      if(a == null || b == null) return Math.pow(10, a == null ? b : a);
      return Math.pow(10, mix(a, b, x - i));
    }
    function lin(arr, t){ var x = clamp(t / st.T * NS, 0, NS), i = Math.min(NS - 1, Math.floor(x)); return mix(arr[i], arr[i + 1], x - i); }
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
    function qKind(){ return S.q ? S.q.p.type + (S.q.p.ask ? ':' + S.q.p.ask : '') : ''; }
    // which questions get the lymph node and the log paper, and which get a picture of their own
    function plainQ(){
      var k = qKind();
      return !!(S.q && !/^readcurve/.test(k));
    }
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 300 && W >= 620), plain: plainQ() };
      if(g.plain){
        g.LW = 0; g.P = [8, 12, W - 16, H - 24]; g.read = [-99, -99]; g.key = [-99, -99];
        g.x0 = g.P[0] + (g.wide ? 60 : 30); g.x1 = g.P[0] + g.P[2] - (g.wide ? 60 : 30); g.y0 = g.P[1] + 28; g.y1 = g.P[1] + g.P[3] - 40;
        g.fx = (g.x0 + g.x1) / 2; g.fy = (g.y0 + g.y1) / 2; g.R = Math.min((g.x1 - g.x0) * 0.46, (g.y1 - g.y0) * 0.5);
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.355, 266, 440); g.P = [g.LW, 14, W - g.LW - 16, H - 28];
        // the left column holds three things in a row: the key, the node and the readout. On a phone held sideways
        // the stage is only about 240 px tall, so the node gives way until all three fit.
        g.short = H < 320; var keyH = g.short ? 24 : 32, readH = g.short ? 64 : 88;
        g.R = clamp(Math.min(g.LW * 0.42, (H - keyH - readH - 24) / 1.56), 34, H * 0.34);
        g.fx = g.LW * 0.52; g.fy = keyH + 10 + g.R * 0.78;
        g.read = [12, Math.min(g.fy + g.R * 0.78 + 10, H - readH - 6)]; g.key = [12, 8];
      } else {
        g.TH = 190; g.LW = W; g.P = [6, g.TH, W - 12, H - g.TH - 6];
        g.R = Math.min(W * 0.30, 88); g.fx = W * 0.31; g.fy = 30 + g.R * 0.78;
        g.read = [Math.min(W - 150, g.fx + g.R + 6), 36]; g.key = [6, 4];
      }
      var ml = g.wide ? 74 : 56;
      g.x0 = g.P[0] + ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 86 : 16); g.y0 = g.P[1] + (g.wide ? 42 : 36); g.y1 = g.P[1] + g.P[3] - (g.wide ? 44 : 38);
      return g;
    }
    function xo(t){ return G.x0 + t / st.T * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * st.T; }
    function yo(units){ var a = clamp((Math.log2(Math.max(units, 0.1) * 10) - LO2) / (HI2 - LO2), 0, 1); return G.y1 - (G.y1 - G.y0) * a; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 620){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 470 : 196 + (W > 520 ? 320 : 292);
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
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 350); scene.classList.toggle('is-short', !!G.short);
      field.style.cssText = 'left:' + f1(G.fx - G.R) + 'px;top:' + f1(G.fy - G.R * 0.78) + 'px;width:' + f1(2 * G.R) + 'px;height:' + f1(1.56 * G.R) + 'px';
      read.style.left = f1(G.read[0]) + 'px'; read.style.top = f1(G.read[1]) + 'px'; key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px';
      drawBg(); drawAx();
      hT.hide(!!(S.q && !/^readcurve/.test(qKind()))); hD.hide(!!S.q || st.second == null);
      render(); if(FC) FC.kick(); if(cue.active()) cue.place();
    }

    /* ---- the bench, the node and the paper */
    function defs(){
      return '<defs><linearGradient id="abBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ab-b0"/><stop offset="1" class="ab-b1"/></linearGradient>' +
        '<radialGradient id="abNode" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF4E2"/><stop offset="1" stop-color="#F0D9BC"/></radialGradient>' +
        ['n|#E7EDF2|#C3CFDA|#8E9EAC', 'c|#A9EEC2|#4DB977|#1F7D48', 'p|#FFD9B0|#F0954A|#B4561A', 'm|#9FE5DC|#38B5A4|#0F766E', 'a|#D9C4FF|#9A6BE8|#5B21B6']
          .map(function(k){ var p = k.split('|');
            return '<linearGradient id="abG' + p[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[1] + '"/><stop offset=".5" stop-color="' + p[2] + '"/><stop offset="1" stop-color="' + p[3] + '"/></linearGradient>'; }).join('') +
        '</defs>';
    }
    function nodeArt(cx, cy, R){
      // a lymph node cut open: capsule, follicles round the rim, lymph in at the top left, blood and antibody out
      // at the hilum on the right
      var rx = R, ry = R * 0.78, o = '';
      o += '<ellipse cx="' + f1(cx + 3) + '" cy="' + f1(cy + 5) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="#0B1B33" opacity=".16"/>';
      o += '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="url(#abNode)"/>';
      o += '<ellipse class="ab-cap" cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '"/>';
      return o;
    }
    function nodePipes(cx, cy, R){
      var rx = R, ry = R * 0.78, o = '';
      o += '<path class="ab-vessel" d="M' + f1(cx - rx - R * 0.55) + ' ' + f1(cy - ry * 0.7) + 'q' + f1(R * 0.3) + ' ' + f1(R * 0.1) + ' ' + f1(R * 0.56) + ' ' + f1(R * 0.22) + '"/>';
      o += '<path class="ab-vein" d="M' + f1(cx + rx * 0.92) + ' ' + f1(cy + ry * 0.2) + 'q' + f1(R * 0.4) + ' ' + f1(R * 0.08) + ' ' + f1(R * 0.72) + ' ' + f1(-R * 0.12) + '"/>';
      return o;
    }
    function drawBg(){
      var W = G.W, H = G.H, b = G.wide ? H * 0.84 : (G.TH || Math.round(H * 0.62)), o = defs();
      o += '<rect width="' + W + '" height="' + H + '" class="ab-wall"/>' + FX.art.lab(W, b, { win: G.wide ? 0.03 : 0.02, shelf: null });
      o += '<rect y="' + f1(b) + '" width="' + W + '" height="' + f1(H - b + 1) + '" fill="url(#abBench)"/>' + FX.art.grain(W, b, H, 5);
      var P = G.P;
      o += '<rect x="' + (P[0] + 3) + '" y="' + (P[1] + 5) + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" fill="#0B1B33" opacity=".18"/><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" class="ab-paper"/>';
      if(!G.plain) o += nodePipes(G.fx, G.fy, G.R) + nodeArt(G.fx, G.fy, G.R);
      gBg.innerHTML = o;
    }
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawAx(){
      if(G.plain){ gAx.innerHTML = ''; return; }
      var o = '', i, y, step = G.wide ? 1 : 2, tstep = st.T > 240 ? 60 : st.T > 120 ? 40 : 20, u;
      for(i = 0; i <= 11; i += step){
        u = Math.pow(2, i); y = yo(u);
        o += '<path class="ab-gr" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>' + tx(G.x0 - 7, y + 5, '1:' + X.com(u * 10), 'ab-tk', 'end');
      }
      for(i = 0; i <= st.T + 1e-6; i += tstep) o += '<path class="ab-gr" d="M' + f1(xo(i)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(i), G.y1 + 18, d0(i), 'ab-tk', 'middle');
      o += '<path class="ab-axl" d="M' + f1(G.x0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(G.x1) + '"/>' +
        tx((G.x0 + G.x1) / 2, G.y1 + (G.wide ? 37 : 34), 'days', 'ab-tt', 'middle') +
        '<text class="ab-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 18 : 13)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">antibody titer</text>';
      gAx.innerHTML = o;
    }
    function line(arr, cls){
      var d = '', i, out = false;
      function p(t, v){ if(v == null){ out = true; return; } d += (d ? (out ? 'M' : 'L') : 'M') + f1(xo(t)) + ' ' + f1(yo(v)); out = false; }
      for(i = 0; i <= NS; i++) p(i / NS * st.T, arr[i] == null ? null : Math.pow(10, arr[i]));
      return d ? '<path class="' + cls + '" d="' + d + '"/>' : '';
    }

    /* ================================================================ what is true right now */
    var cur = null;
    function now(){
      var mv = val(D.M, st.t), gv = val(D.G, st.t), a = lin(D.A, st.t), mem = lin(D.mem, st.t);
      var exNow = null, i;
      for(i = 0; i < D.ev.length; i++) if(st.t >= D.ev[i].t) exNow = D.ev[i];
      return { M: mv, G: gv, A: a, mem: mem, ill: a >= X.P.Asick, ex: exNow,
        since: exNow ? st.t - exNow.t : null, memBefore: exNow ? lin(D.mem, Math.max(0, exNow.t - 0.1)) : 0 };
    }
    function render(){
      if(!G || !D) return;
      cur = now(); var o = '';
      if(plainQ()){ gCv.innerHTML = drawQ(S.q.p); [hT, hD].forEach(function(h){ h.place(); }); aria(); return; }
      // the days this person is ill, as a band along the foot of the paper
      var i, a0 = null;
      for(i = 0; i <= NS; i++){
        var ill = D.A[i] >= X.P.Asick;
        if(ill && a0 == null) a0 = i / NS * st.T;
        if((!ill || i === NS) && a0 != null){
          var a1 = i / NS * st.T;
          o += '<rect class="ab-illb" x="' + f1(xo(a0)) + '" y="' + f1(G.y1 - 26) + '" width="' + f1(Math.max(2, xo(a1) - xo(a0))) + '" height="26"/>' +
            tx((xo(a0) + xo(a1)) / 2, G.y1 - 8, 'ill', 'ab-en is-ill', 'middle');
          a0 = null;
        }
      }
      // where each meeting happened
      D.ev.forEach(function(e, n){
        var x = xo(e.t);
        if(e.t > st.T) return;
        o += '<path class="ab-ex" d="M' + f1(x) + ' ' + f1(G.y0 - 16) + 'V' + f1(G.y1) + '"/>' +
          tx(clamp(x, G.x0 + (G.wide ? 56 : 44), G.x1 - (G.wide ? 56 : 44)), G.y0 + 15, exName(e, n), 'ab-en is-ag', 'middle');
      });
      o += '<path class="ab-lod" d="M' + f1(G.x0) + ' ' + f1(yo(1)) + 'H' + f1(G.x1) + '"/>';
      o += line(D.M, 'ab-igm') + line(D.G, 'ab-igg');
      o += '<path class="ab-dp" d="M' + f1(xo(st.t)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>';
      [[cur.M, 'ab-igm'], [cur.G, 'ab-igg']].forEach(function(p){
        if(p[0] >= 1) o += '<circle class="ab-dot ' + p[1] + '" cx="' + f1(xo(st.t)) + '" cy="' + f1(yo(p[0])) + '" r="5"/>';
      });
      o += ends();
      gCv.innerHTML = o;
      paintRead(); paintKey(); [hT, hD].forEach(function(h){ h.place(); }); if(cue.active()) cue.place(); if(!S.q) paintCause(); aria();
    }
    function exName(e, n){
      if(n === 0) return e.kind === 'vaccine' ? 'vaccine' : 'first meeting';
      return e.match === 0 ? 'a new strain' : e.match < 1 ? 'a strain that half matches' : e.kind === 'vaccine' ? 'booster dose' : 'the same strain again';
    }
    function ends(){
      // each name sits at the end of its own line, never at the edge where that line is not
      var L = [], i;
      [[D.M, 'IgM', 'is-igm'], [D.G, 'IgG', 'is-igg']].forEach(function(q){
        var last = -1;
        for(i = 0; i <= NS; i++) if(q[0][i] != null) last = i;
        if(last < 0) return;
        L.push({ t: last / NS * st.T, v: Math.pow(10, q[0][last]), name: q[1], c: q[2], end: last === NS });
      });
      L.forEach(function(e){ e.y = yo(e.v); });
      L.sort(function(a, b){ return a.y - b.y; });
      var o = '', low = G.y1 - 30;
      for(i = 0; i < L.length; i++) L[i].p = Math.max(L[i].y - 6, i ? L[i - 1].p + 17 : G.y0 + 14);
      for(i = L.length - 1; i >= 0; i--){ L[i].p = Math.min(L[i].p, low); low = L[i].p - 17; }
      L.forEach(function(e){
        var right = e.end && G.wide;
        o += tx(right ? G.x1 + 14 : clamp(xo(e.t) + 8, G.x0 + 20, G.x1 - 20), e.p, e.name, 'ab-en ' + e.c, right ? 'start' : 'middle');
      });
      return o;
    }
    function paintRead(){
      read.innerHTML = '<b>' + X.tt(X.titer(cur.G)) + '</b><span>IgG on day ' + d0(st.t) + '</span>' +
        '<i>IgM <em>' + X.tt(X.titer(cur.M)) + '</em></i>' +
        '<i>' + (cur.mem >= 1 ? X.com(cur.mem) + ' memory cells' : 'no memory cells yet') + '</i>';
    }
    function paintKey(){
      key.innerHTML = '<span>IgM</span><span class="is-g">IgG</span><span class="is-a">antigen</span>' + (cur.mem >= 1 ? '<span class="is-m">memory</span>' : '');
    }
    function paintCause(){
      var L, p = cur, sinceD = p.since == null ? null : p.since;
      if(p.ex == null) L = [{ t: 'no antigen yet', role: 'ag' }, { t: 'the cells that fit it are waiting', role: 'cell' }, { t: 'no antibody', role: 'igg' }];
      else if(sinceD < 4) L = [{ t: (p.ex.match === 0 ? 'a new strain' : p.memBefore >= 1 && p.ex.match > 0 ? 'a known antigen' : 'the antigen') + ' arrived ' + X.dayWord(sinceD) + ' ago', role: 'ag' },
        { t: p.memBefore >= 1 && p.ex.match > 0 ? X.com(Math.round(p.memBefore * p.ex.match)) + ' memory cells already fit it' : 'about 200 cells in the body fit it', role: p.memBefore >= 1 && p.ex.match > 0 ? 'mem' : 'cell' },
        { t: p.G >= 1 || p.M >= 1 ? 'antibody is already climbing' : 'nothing in the blood yet', role: 'igg' }];
      else if(p.M > p.G && p.M >= 1) L = [{ t: 'the clone is dividing', role: 'cell' },
        { t: 'it has not switched class yet', role: 'igm' }, { t: 'IgM ' + X.tt(X.titer(p.M)) + ', IgG ' + X.tt(X.titer(p.G)), role: 'igg' }];
      else if(p.G >= 1 && sinceD < 40) L = [{ t: p.memBefore >= 1 && p.ex.match > 0 ? 'memory cells had already switched class' : 'the clone has switched class', role: 'cell' },
        { t: 'plasma cells are pouring out IgG', role: 'igg' },
        { t: 'IgG ' + X.tt(X.titer(p.G)) + (p.ill ? ', and the antigen is still winning' : ', and the antigen is cleared'), role: p.ill ? 'ag' : 'igg' }];
      else L = [{ t: 'the plasma cells that made it are gone', role: 'cell' },
        { t: 'IgG runs down with a half-life of about 21 days', role: 'igg' },
        { t: p.mem >= 1 ? X.com(Math.round(p.mem)) + ' memory cells are left' : 'nothing is left', role: 'mem' }];
      cause.set(L);
    }
    function aria(){
      var t, k = qKind();
      if(S.q && /^firstrepeat|^howlong|^fourfold/.test(k)) t = 'Rows of tubes from a dilution series, with the last tube that still shows antibody marked.';
      else if(S.q && /^class/.test(k)) t = 'The five classes of antibody drawn and labeled.';
      else if(S.q && /^clone/.test(k)) t = 'A few B cells that fit the antigen, dividing round by round into a clone.';
      else if(S.q && /^newstrain:epitope/.test(k)) t = 'A microbe surface with its patches, and the ones a new strain still carries.';
      else if(S.q && /^newstrain|^vaccine/.test(k)) t = 'Three antibody curves on one pair of axes: a first meeting, a half-matching strain and a full repeat.';
      else t = 'One lymph node and the antibody titers on log paper. On day ' + d0(st.t) + ' the IgM titer is ' +
        X.tt(X.titer(cur.M)) + ' and the IgG titer is ' + X.tt(X.titer(cur.G)) + '. ' +
        D.ev.map(function(e, n){ return exName(e, n) + ' on day ' + d0(e.t); }).join(', ') + '.';
      svg.setAttribute('aria-label', t);
    }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 160); }

    /* ================================================================ the cells inside the node */
    var NC = 30, cells = [];
    for(var zi = 0; zi < NC; zi++) cells.push({ kind: 'n', ch: 1 });
    function wantKinds(){
      // how many of the cells in view are of each kind. The real numbers are in the readout and on the graph; the
      // node shows one selected cell as soon as there is one, so a rare cell can be seen ("?" says so).
      var out = { n: NC, c: 0, p: 0, m: 0 }, cl = 0, pl = 0, me = 0;
      if(!D) return out;
      var tot = lin(D.cl, st.t), ps = lin(D.pl, st.t), p = { mem: lin(D.mem, st.t) };
      cl = tot >= 1 ? clamp(Math.round(Math.log10(tot + 1) * 3.2), 1, 12) : 0;
      pl = ps >= 1 ? clamp(Math.round(Math.log10(ps + 1) * 3.0), 1, 10) : 0;
      me = p.mem >= 1 ? clamp(Math.round(Math.log10(p.mem + 1) * 1.6), 1, 6) : 0;
      out.c = cl; out.p = pl; out.m = me; out.n = Math.max(2, NC - cl - pl - me);
      return out;
    }
    var COL = { n: ['#E7EDF2', '#C3CFDA', '#8E9EAC', '#6E8292'], c: ['#A9EEC2', '#4DB977', '#1F7D48', '#125A31'],
      p: ['#FFD9B0', '#F0954A', '#B4561A', '#7E3A0E'], m: ['#9FE5DC', '#38B5A4', '#0F766E', '#07504A'] };
    function blob(c, r, col, nuc){
      var g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]);
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = g; c.fill();
      c.lineWidth = Math.max(1, r * 0.16); c.strokeStyle = col[3]; c.stroke();
      if(nuc){ c.beginPath(); c.arc(r * 0.18, r * 0.1, r * nuc, 0, 7); c.fillStyle = col[3]; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; }
    }
    function yMark(c, x, y, s, rot, col){
      c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.lineWidth = Math.max(1, s * 0.3); c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, s); c.lineTo(0, 0); c.moveTo(0, 0); c.lineTo(-s * 0.7, -s * 0.8); c.moveTo(0, 0); c.lineTo(s * 0.7, -s * 0.8); c.stroke(); c.restore();
    }
    var clk = 0;
    var FC = FX.canvas(field, { cls: 'ab-fc', step: function(){},
      draw: function(c, w, h, t, dt){
        if(!cur || !G || G.plain) return;
        var want = wantKinds(), still = K.reduced(), i;
        var rad = Math.min(w, h) * 0.5, cx = w / 2, cy = h / 2, rr = Math.max(4.2, rad * 0.105);
        if(!still) clk += dt * 0.35;
        c.save(); c.beginPath(); c.ellipse(cx, cy, w / 2 - 1, h / 2 - 1, 0, 0, 7); c.clip();
        // the antigen drifting in while it is still there
        var aNow = cur.A;
        if(aNow > 1){
          var n = clamp(Math.round(Math.log10(aNow + 1) * 4), 1, 14);
          for(i = 0; i < n; i++){
            var ax = frac(rnd(i, 21) + (still ? 0 : t * 0.04)) * w, ay = rnd(i, 22) * h;
            c.save(); c.translate(ax, ay); c.rotate(rnd(i, 23) * 6.283);
            c.fillStyle = '#7C3AED'; c.beginPath();
            c.moveTo(0, -4.4); c.lineTo(4.4, 0); c.lineTo(0, 4.4); c.lineTo(-4.4, 0); c.closePath(); c.fill(); c.restore();
          }
        }
        var order = [];
        for(i = 0; i < want.c; i++) order.push('c');
        for(i = 0; i < want.p; i++) order.push('p');
        for(i = 0; i < want.m; i++) order.push('m');
        while(order.length < NC) order.push('n');
        for(i = 0; i < NC; i++){
          var kind = order[i], cl = cells[i];
          if(cl.kind !== kind){ cl.to = kind; cl.ch = 0; }
          cl.ch = still ? 1 : Math.min(1, cl.ch + dt * 2.2);
          if(cl.ch >= 1 && cl.to !== undefined){ cl.kind = cl.to; delete cl.to; }
          var show = cl.to !== undefined ? cl.to : cl.kind;
          var ang = rnd(i, 1) * 6.283, ra = Math.sqrt(rnd(i, 2));
          var px = cx + Math.cos(ang) * ra * (w / 2 - rr * 1.6), py = cy + Math.sin(ang) * ra * (h / 2 - rr * 1.6);
          if(!still){ px += Math.sin(clk * 1.2 + i) * rr * 0.22; py += Math.cos(clk * 1.0 + i * 1.7) * rr * 0.18; }
          c.save(); c.translate(px, py);
          c.globalAlpha = cl.to !== undefined ? 0.4 + 0.6 * cl.ch : 1;
          var r = show === 'p' ? rr * 1.32 : show === 'm' ? rr * 0.84 : rr;
          // a cell of the clone that is dividing pinches in two
          if(show === 'c' && !still){
            var ph = frac(clk * 0.7 + i * 0.31);
            if(ph > 0.72){ var sp = (ph - 0.72) / 0.28 * r * 0.85;
              c.save(); c.translate(-sp, 0); blob(c, r * 0.9, COL.c, 0.42); c.restore();
              c.save(); c.translate(sp, 0); blob(c, r * 0.9, COL.c, 0.42); c.restore();
              c.restore(); continue; }
          }
          blob(c, r, COL[show], show === 'p' ? 0.5 : 0.4);
          if(show === 'n') yMark(c, 0, -r * 1.05, r * 0.42, rnd(i, 4) * 6.283, '#7C8A99');
          if(show === 'c' || show === 'm') yMark(c, 0, -r * 1.05, r * 0.46, 0, show === 'm' ? '#0F766E' : '#1F7D48');
          c.restore();
        }
        // plasma cells pouring antibody out towards the blood
        if(want.p > 0){
          var many = clamp(want.p * 3, 3, 26), lead = cur.G > cur.M ? '#C2410C' : '#1D4ED8';
          for(i = 0; i < many; i++){
            var k = frac((still ? 0.45 : t * 0.22) + rnd(i, 31));
            var sx = rnd(i, 32) * w * 0.7, sy = rnd(i, 33) * h;
            yMark(c, mix(sx, w + 10, k), mix(sy, h * 0.52, k), rr * 0.5, Math.PI, lead);
          }
        }
        c.restore();
      } });

    /* ================================================================ the knobs */
    function bnd(){ return !G ? [0, 0, 9999, 9999] : [G.x0 + 3, 0, G.P[0] + G.P[2] - 4, G.H]; }
    function hd(o){ return K.handle(layer, Object.assign({ min: 0, max: 320, step: 1, bounds: bnd, dir: function(){ return 0; },
      keys: function(v, k, sh){ var m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[k];
        if(m) return clamp(Math.round(v + m * (sh ? 10 : 1)), 0, st.T); return k === 'Home' ? 0 : k === 'End' ? st.T : undefined; } }, o)); }
    function topOf(t){ return Math.max(val(D.M, t) || 0, val(D.G, t) || 0, 1); }
    var hT = hd({ key: 'ab-t', label: 'Day', value: 12, chip: false,
      at: function(t){ return G && D ? [xo(Math.min(t, st.T)), yo(topOf(Math.min(t, st.T)))] : [0, 0]; },
      pick: function(x){ return Math.round(tOf(x)); }, tag: function(t){ return 'day ' + d0(t); },
      // the day's tag steps aside when it would land under the tag of the second meeting
      tagSide: function(t){ return t > st.T * 0.75 ? 'left' : (st.second != null && Math.abs(t - st.second) < st.T * 0.09) ? 'down' : 'up'; },
      valuetext: function(t){ return G && D ? 'day ' + d0(t) + ', IgM ' + X.tt(X.titer(val(D.M, t))) + ', IgG ' + X.tt(X.titer(val(D.G, t))) : ''; },
      onStart: moved, onInput: function(t){ st.t = t; tour.did('time'); render(); }, onEnd: refLater });
    var hD = hd({ key: 'ab-d', label: 'When the second meeting comes', value: 120, chip: false, quiet: false,
      at: function(t){ return G ? [xo(Math.min(t, st.T)), G.y0 - 16] : [0, 0]; }, pick: function(x){ return clamp(Math.round(tOf(x)), 25, st.T - 30); },
      tag: function(t){ return 'again on day ' + d0(t); }, tagSide: function(t){ return t > st.T * 0.6 ? 'left' : 'right'; },
      valuetext: function(t){ return 'the second meeting is on day ' + d0(t); },
      onStart: moved, onInput: function(t){ st.second = t; tw = null; after = null; D = sampled(); tour.did('second'); render(); },
      onEnd: function(){ refLater(); say('The second meeting is on day ' + d0(st.second) + '. ' + cause.text()); } });
    hD.el.classList.add('ab-hd');
    function moved(){ cue.hide(true); play = null; if(tw){ D = tw.b; tw = null; after = null; } }
    svg.addEventListener('pointerdown', function(e){
      if(!G || S.q) return; var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(x < G.x0 - 14 || x > G.x1 + 14 || y < G.y0 - 32 || y > G.y1 + 24) return;
      if(y < G.y0 && st.second != null) hD.grab(e); else hT.grab(e);
    });

    /* ---- the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'mbi-ab-t', text: 'Drag to let the days pass', side: 'up', at: function(){ return G && D ? [xo(st.t), yo(topOf(st.t))] : [0, 0]; } });
    var tour = K.tour({ key: 'mbi-ab', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the point along the days. Watch the node on the left: one cell is picked, divides, and pours out antibody.', target: function(){ return hT.knob; } },
      { id: 'second', text: 'In "Second meeting" the top knob sets the day the same antigen comes back. Nothing before that day moves.', target: function(){ return tabs.el; } },
      { id: 'arrive', text: 'In the third tab you choose what arrives the second time: the same strain, a booster, a half-matching strain or a new one.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ab-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3><p>On the left, one lymph node cut open. Gray cells are B cells that do not fit this antigen, green ones are the cell that does and its clone, orange ones are plasma cells pouring out antibody, teal ones are memory cells. Violet diamonds are the antigen. On the right, the antibody titer in the blood on log paper, with IgM in blue and IgG in orange.</p>' +
        '<p>A titer is the last tube of a two-fold dilution series that still shows antibody, so each line up the scale is twice as much, and a rise of four times is two lines. Below 1:10 nothing is found, and the curve stops there.</p>' +
        '<p>The two curves are two separate tests, each against this one antigen, so they are read down their own ladder and not against each other. In the first week the IgM line sits above the IgG line: that means the IgM test still shows antibody in a tube where the IgG test does not, not that there is more IgM than IgG in the blood. Counting every antigen a person has ever met, IgG is about three quarters of the antibody in blood.</p>' +
        '<p>The node holds thirty cells whatever the real numbers are, and it shows one green cell as soon as a single cell has been selected, so a rare cell can be seen. The real counts are in the box beside the node and on the graph.</p>' +
        '<h3 class="ls-title-l">The two responses</h3>' +
        T.dataTable(['', 'First meeting', 'Second meeting'], [
          ['Cells that can answer', 'about 200 in the whole body', 'the memory cells left by the first, far more of them'],
          ['Before antibody shows', 'about a week', 'a day or two'],
          ['Class', 'IgM first, then IgG as the clone switches', 'IgG from the start: the memory cells have already switched'],
          ['Peak', 'the lower one', '10 to 100 times higher'],
          ['What is left after', 'memory cells, and a plateau of IgG', 'more memory cells, and a higher plateau']], 'The two responses') +
        '<h3 class="ls-title-l">The model</h3><p>Nine compartments stepped every 0.02 days: the antigen, the responding cells that came from naive cells and from memory cells, the plasma cells making IgM and IgG, the long-lived plasma cells, the memory cells and the two antibody levels. A naive cell is switched on about 4 days after the antigen arrives and a memory cell after a day and a half, because nothing has to be found first; each then divides every 12 hours for about a week. IgM runs down with a half-life of 5 days and IgG with 21 days, and the plateau left behind falls with a half-life of 11 years.</p>' +
        '<p>A strain that shares only part of its patches calls up only that part of the memory, and the antibody already in the blood neutralizes it only in proportion to the match. Antibody that is already there also hides some of the antigen from naive cells, which is why a repeat makes little new IgM.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One antigen, one lymph node and one titer for each class, with no T cells drawn and no affinity maturation: the antibody here gets more plentiful, not better. The antigen is one number for the whole body. Real people differ widely, and the day a person falls ill depends on far more than the antibody level. Nothing here is about one patient, one infection or one vaccine, and none of it is advice: what a person should be given, and when, is a question for a doctor.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>IgM appears in the first days of a first infection, peaks in the first week and can still be found 6 to 8 weeks later; IgG is detectable 7 to 10 days in and peaks about two weeks in: CDC, Manual for the Surveillance of Vaccine-Preventable Diseases, chapter 7 (measles), 2024. The days there are counted from the rash, and here from the exposure, so the model runs a few days behind them.</li>' +
        '<li>A repeat meeting gives a fourfold rise in IgG within the first week (the definition of an anamnestic response), and in a person who is already immune IgG can start rising 6 days after the exposure: Kabuga and others, Vaccines 2025;13(1):4 (tetanus booster, Kenya); CDC, chapter 7.</li>' +
        '<li>A fourfold rise between paired samples is the line laboratories use for a real rise: CDC, Serologic tests for dengue virus, and the arboviral case definition.</li>' +
        '<li>The second peak is 10 to 100 times the first, and the second response starts in 1 to 3 days against a week or more: the course notes, Memory and the secondary response.</li>' +
        '<li>Serum half-lives: IgG1, IgG2 and IgG4 about 21 to 22 days and IgG3 about 7; IgM and IgA about 5 to 7 days. The IgG subclasses from Bohlaender and others, 2026 (PMC13614601), IgM and IgA from Baldwin, Valujskikh and Fairchild, 2019 (PMC6591018). The model uses 21 days for IgG and 5 for IgM.</li>' +
        '<li>The plateau that is left falls over years, and how fast depends on the antigen: measles and mumps antibody showed half-lives of more than 200 years, varicella about 50, diphtheria 19 and tetanus 11. Amanna, Carlson and Slifka, New England Journal of Medicine 2007;357:1903. The model uses 11 years, the fastest of those.</li>' +
        '<li>About 200 B cells in the body fit a brand new antigen, and a selected cell divides about every 12 hours: the course notes, Antigens and lymphocytes.</li>' +
        '<li>Chosen for this tool, not measured: how many cells answer per unit of antigen, how much antibody one plasma cell makes, and the level of antigen that counts as an illness. They set the height of the picture, not its shape, and the amount one plasma cell makes is chosen for each class, so how far the IgM line sits above the IgG line in the first week is chosen too. Nothing a question asks is read off those three numbers.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    function still(){ if(raf) cancelAnimationFrame(raf); raf = 0; tw = play = null; after = null; D = sampled(); hT.value(st.t); if(st.second != null) hD.value(st.second); layout(true); render(); }
    function setTab(v){
      cue.hide(false); st = TB[v]; tabs.value(v); head.purpose(PURP[v]); paintCtl(); still();
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      say(PURP[v]); if(v !== 'first') tour.did('time'); refLater();
    }

    /* ================================================================ the pictures a question gets */
    function tubeRow(x, y, w, n, lit, col, label, titer, gap){
      // a two-fold dilution series: each tube holds half as much serum as the one before it
      var o = '', i, tw2 = w / n, bw = Math.min(tw2 * 0.66, 26), bh = clamp(Math.min(bw * 2.4, (gap || 90) * 0.62), 22, 76);
      for(i = 0; i < n; i++){
        var cx = x + (i + 0.5) * tw2, top = y - bh;
        o += '<path class="ab-tube" d="M' + f1(cx - bw / 2) + ' ' + f1(top) + 'V' + f1(y - bw / 2) + 'a' + f1(bw / 2) + ' ' + f1(bw / 2) + ' 0 0 0 ' + f1(bw) + ' 0V' + f1(top) + 'Z"/>';
        if(i < lit) o += '<path class="' + col + '" d="M' + f1(cx - bw / 2 + 3) + ' ' + f1(top + bh * 0.4) + 'V' + f1(y - bw / 2) + 'a' + f1(bw / 2 - 3) + ' ' + f1(bw / 2 - 3) + ' 0 0 0 ' + f1(bw - 6) + ' 0V' + f1(top + bh * 0.4) + 'Z" opacity=".88"/>';
      }
      // a wooden shelf under the row, so the tubes stand on something
      o += '<rect x="' + f1(x - 14) + '" y="' + f1(y + bw * 0.5 + 2) + '" width="' + f1(w + 24) + '" height="7" rx="3" fill="url(#abBench)"/>' +
        '<rect x="' + f1(x - 14) + '" y="' + f1(y + bw * 0.5 + 9) + '" width="' + f1(w + 24) + '" height="4" rx="2" fill="#0B1B33" opacity=".16"/>';
      o += tx(x - 10, y - bh * 0.62, label, 'ab-en', 'end');
      // the titer is the last tube that still shows antibody: mark it, so the picture says the number in the text
      var cls = 'ab-en ' + (col === 'ab-posm' ? 'is-igm' : 'is-igg');
      if(lit > 0) o += '<path class="ab-mark" d="M' + f1(x + (lit - 0.5) * tw2) + ' ' + f1(y - bh - 13) + 'v9"/>' +
        tx(clamp(x + (lit - 0.5) * tw2, x + 24, x + w - 24), y - bh - 17, X.tt(titer), cls, 'middle');
      else o += tx(x - 10, y - bh * 0.62 + 17, 'none found', cls, 'end');
      return o;
    }
    function ladder(x, y, w, n, every){
      var o = '', i, tw2 = w / n;
      for(i = 0; i < n; i += every) o += tx(x + (i + 0.5) * tw2, y + 16, '1:' + X.com(10 * Math.pow(2, i)), 'ab-tk', 'middle');
      return o;
    }
    function rung(titer){ return titer > 0 ? Math.round(Math.log2(titer / 10)) + 1 : 0; }
    function drawTubes(rows, caption){
      var n = 12, x = G.x0 + (G.wide ? 92 : 74), w = G.x1 - x - 4, o = '';
      var top = G.y0 + 28, foot = 54, gap = (G.y1 - top - foot) / rows.length;
      rows.forEach(function(r, i){
        var y = top + gap * (i + 0.92);
        o += tubeRow(x, y, w, n, Math.min(rung(r.v), n), r.cls, r.label, r.v, gap);
      });
      o += ladder(x, top + gap * rows.length, w, n, G.wide ? 2 : 3);
      o += tx((x + G.x1) / 2, top + gap * rows.length + 38, 'how far the serum can be watered down and still show antibody', 'ab-tt', 'middle');
      if(caption) o += tx((G.x0 + G.x1) / 2, top - 10, caption, 'ab-en', 'middle');
      return o;
    }
    function cellSvg(x, y, r, kind, label){ kind = kind || 'n';
      var o = '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="url(#abG' + kind + ')" stroke="' + { n: '#6E8292', c: '#125A31', p: '#7E3A0E', m: '#07504A', a: '#5B21B6' }[kind] + '" stroke-width="' + f1(Math.max(1.2, r * 0.14)) + '"/>' +
        '<circle cx="' + f1(x + r * 0.2) + '" cy="' + f1(y + r * 0.1) + '" r="' + f1(r * 0.4) + '" fill="#1F2A33" opacity=".3"/>';
      if(label) o += tx(x, y + r + 16, label, 'ab-en', 'middle');
      return o;
    }
    function ySvg(x, y, s, col, rot){
      return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')' + (rot ? ' rotate(' + f1(rot) + ')' : '') + '" fill="none" stroke="' + col + '" stroke-width="' + f1(Math.max(2, s * 0.26)) + '" stroke-linecap="round">' +
        '<path d="M0 ' + f1(s) + 'V0M0 0L' + f1(-s * 0.78) + ' ' + f1(-s * 0.9) + 'M0 0L' + f1(s * 0.78) + ' ' + f1(-s * 0.9) + '"/></g>';
    }
    function drawClasses(){
      // five cards: three then two on a wide stage, two to a row on a narrow one
      var per = G.wide ? 3 : 2, rows = Math.ceil(5 / per), o = '';
      var x0 = G.x0, x1 = G.x1, top = G.y0 + 24, bot = G.y1 - 6;
      var cw = (x1 - x0) / per, ch = (bot - top) / rows, s0 = Math.min(cw * 0.23, (ch - 56) * 0.40);
      var spot = function(i){
        var r = Math.floor(i / per), inRow = Math.min(per, 5 - r * per), j = i - r * per;
        var left = x0 + (x1 - x0 - inRow * cw) / 2;
        return { x: left + cw * (j + 0.5), y: top + ch * r, w: cw, h: ch };
      };
      var card = function(q){ return '<rect x="' + f1(q.x - q.w / 2 + 6) + '" y="' + f1(q.y + 4) + '" width="' + f1(q.w - 12) + '" height="' + f1(q.h - 10) + '" rx="14" fill="#F4F8FB" stroke="#D3DEE6" stroke-width="2"/>'; };
      var name = function(q, t, cls, sub){ return tx(q.x, q.y + q.h - 36, t, 'ab-en ' + cls, 'middle') + tx(q.x, q.y + q.h - 17, sub, 'ab-tk', 'middle'); };
      var mid = function(q){ return q.y + (q.h - 46) / 2 + 6; };
      var i, q;
      for(i = 0; i < 5; i++) o += card(spot(i));
      q = spot(0); o += ySvg(q.x, mid(q), s0, '#C2410C') + name(q, 'IgG', 'is-igg', 'one Y, two sites');
      q = spot(1);
      for(i = 0; i < 5; i++){ var a = i / 5 * 6.283 - 1.57; o += ySvg(q.x + Math.cos(a) * s0 * 0.64, mid(q) + Math.sin(a) * s0 * 0.64, s0 * 0.5, '#1D4ED8', a * 57.3 + 90); }
      o += name(q, 'IgM', 'is-igm', 'five Ys, ten sites');
      q = spot(2); o += ySvg(q.x - s0 * 0.44, mid(q), s0 * 0.84, '#0F766E') + ySvg(q.x + s0 * 0.44, mid(q), s0 * 0.84, '#0F766E') + name(q, 'IgA', 'is-mem', 'two Ys at wet surfaces');
      q = spot(3); o += cellSvg(q.x, mid(q) + s0 * 0.58, s0 * 0.82) + ySvg(q.x - s0 * 0.42, mid(q) - s0 * 0.06, s0 * 0.6, '#B45309', -28) +
        ySvg(q.x + s0 * 0.42, mid(q) - s0 * 0.06, s0 * 0.6, '#B45309', 28) + name(q, 'IgE', '', 'on a mast cell');
      q = spot(4); o += cellSvg(q.x, mid(q) + s0 * 0.58, s0 * 0.82) + ySvg(q.x, mid(q) - s0 * 0.1, s0 * 0.66, '#6E8292') + name(q, 'IgD', '', 'on a B cell');
      o += tx((G.x0 + G.x1) / 2, G.y0 + 8, 'the five classes, drawn to the same scale', 'ab-tt', 'middle');
      return o;
    }
    function drawClone(p){
      var o = '', show = Math.min(p.rounds, 4), i, j, cols = show + 1;
      var cx = (G.x0 + G.x1) / 2, cy = (G.y0 + G.y1) / 2 + 6, rx = (G.x1 - G.x0) / 2 - 6, ry = (G.y1 - G.y0) / 2 - 20;
      o += '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="url(#abNode)"/>' +
        '<ellipse class="ab-cap" cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '"/>';
      var inner = rx * 0.80, w = inner * 2 / cols, r = Math.min(w * 0.125, ry * 0.11, 16);
      for(i = 0; i <= show; i++){
        var n = Math.pow(2, i), x = cx - inner + w * (i + 0.5), rows = Math.ceil(Math.sqrt(n));
        for(j = 0; j < n; j++){
          var qx = x + ((j % rows) - (rows - 1) / 2) * r * 2.3, qy = cy + (Math.floor(j / rows) - (Math.ceil(n / rows) - 1) / 2) * r * 2.3;
          o += cellSvg(qx, qy, r, 'c');
        }
        o += tx(x, cy + ry * 0.62, i === 0 ? 'start' : 'round ' + i, 'ab-tk', 'middle');
        o += tx(x, cy - ry * 0.56, i === 0 ? X.com(p.n0) + ' cells' : X.com(p.n0) + ' \u00d7 2' + sup(i), 'ab-en is-cell', 'middle');
        if(i < show) o += '<path d="M' + f1(x + w * 0.42) + ' ' + f1(cy) + 'h' + f1(w * 0.16) + 'm-6 -5l6 5l-6 5" fill="none" stroke="#1F7D48" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>';
      }
      o += tx(cx, G.y0 + 10, 'one lymph node: the cells that fit the antigen, round by round', 'ab-tt', 'middle');
      o += tx(cx, G.y1 - 2, p.rounds > show ? 'the first ' + show + ' of ' + p.rounds + ' rounds, one every ' + p.hours + ' hours' : 'one round every ' + p.hours + ' hours', 'ab-tt', 'middle');
      return o;
    }
    function sup(n){ return '<tspan dy="-7" font-size="11">' + n + '</tspan>'; }
    function drawPatches(p){
      // the microbe's surface, with the patches a new strain still carries marked
      var o = '', cx = (G.x0 + G.x1) / 2, cy = (G.y0 + G.y1) / 2 - 6, R = Math.min((G.x1 - G.x0) * 0.22, (G.y1 - G.y0) * 0.32), i;
      o += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(R) + '" fill="url(#abGa)" stroke="#5B21B6" stroke-width="3"/>';
      for(i = 0; i < p.n; i++){
        var a = -1.57 + i / p.n * 6.283, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R, keep = i < p.keep;
        o += '<circle cx="' + f1(px) + '" cy="' + f1(py) + '" r="' + f1(Math.max(7, R * 0.14)) + '" fill="' + (keep ? '#0F766E' : '#F1F5F8') + '" stroke="' + (keep ? '#07504A' : '#94A3B0') + '" stroke-width="3"' + (keep ? '' : ' stroke-dasharray="4 4"') + '/>';
        if(keep) o += ySvg(cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30), Math.max(9, R * 0.17), '#0F766E', a * 57.3 + 90);
      }
      o += tx(cx, Math.min(cy + R + 56, G.y1 - 6), p.keep + ' of the ' + p.n + ' patches are still there, so memory fits those', 'ab-en is-mem', 'middle');
      o += tx(cx, G.y0 + 6, 'the new strain, patch by patch', 'ab-tt', 'middle');
      return o;
    }
    function drawThree(){
      // three curves on one pair of axes: a first meeting, a half match and a full repeat
      var runs = [{ m: 0, c: '#8E9EAC', n: 'no match: a first meeting again' }, { m: 0.5, c: '#0F766E', n: 'half matches' }, { m: 1, c: '#C2410C', n: 'the same strain' }];
      var T2 = 200, second = 120, o = '', i, y0 = G.y0 + 26, y1 = G.y1 - 44, x0 = G.x0 + 20, x1 = G.x1 - 20;
      var px = function(t){ return x0 + (t - 90) / (T2 - 90) * (x1 - x0); };
      var py = function(u){ return y1 - clamp((Math.log2(Math.max(u, 0.1) * 10) - LO2) / (HI2 - LO2), 0, 1) * (y1 - y0); };
      for(i = 0; i <= 11; i += 2) o += '<path class="ab-gr" d="M' + f1(x0) + ' ' + f1(py(Math.pow(2, i))) + 'H' + f1(x1) + '"/>' + tx(x0 - 7, py(Math.pow(2, i)) + 5, '1:' + X.com(Math.pow(2, i) * 10), 'ab-tk', 'end');
      o += '<path class="ab-axl" d="M' + f1(x0) + ' ' + f1(y0) + 'V' + f1(y1) + 'H' + f1(x1) + '"/>';
      for(i = 90; i <= T2; i += 20) o += '<path class="ab-gr" d="M' + f1(px(i)) + ' ' + f1(y0) + 'V' + f1(y1) + '"/>' + tx(px(i), y1 + 17, d0(i), 'ab-tk', 'middle');
      o += '<path class="ab-ex" d="M' + f1(px(second)) + ' ' + f1(y0) + 'V' + f1(y1) + '"/>' + tx(px(second), y0 + 15, 'it arrives again', 'ab-en is-ag', 'middle');
      runs.forEach(function(q, n){
        var r = X.run({ T: T2, first: 0, second: second, match: q.m }), d = '', t, out = true;
        for(t = 90; t <= T2; t += 1){ var u = X.at(r, t).Gg; if(u < 1){ out = true; continue; } d += (out ? 'M' : 'L') + f1(px(t)) + ' ' + f1(py(u)); out = false; }
        o += '<path d="' + d + '" fill="none" stroke="' + q.c + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
        var pk = X.peak(r, 'Gg', second, T2), ex = X.at(r, T2).Gg;
        o += tx(x1 - 6, clamp(py(ex) - 9 - (n === 1 ? 0 : 0), y0 + 14, y1 - 8), q.n, 'ab-en', 'end');
      });
      o += tx((x0 + x1) / 2, y1 + 36, 'days', 'ab-tt', 'middle') + tx((G.x0 + G.x1) / 2, G.y0 + 8, 'IgG after a second meeting, by how much of the strain still matches', 'ab-tt', 'middle');
      return o;
    }
    function drawQ(p){
      var k = p.type + (p.ask ? ':' + p.ask : '');
      if(p.type === 'firstrepeat') return drawTubes([
        { v: p.igm, cls: 'ab-posm', label: 'IgM, both' },
        { v: p.g1, cls: 'ab-pos', label: 'IgG, first' },
        { v: p.g2, cls: 'ab-pos', label: 'IgG, second' }], 'two samples, ' + p.gap + ' days apart');
      if(p.type === 'howlong') return drawTubes([
        { v: p.igm, cls: 'ab-posm', label: 'IgM' }, { v: p.igg, cls: 'ab-pos', label: 'IgG' }], 'one sample');
      if(p.type === 'fourfold') return drawTubes([
        { v: p.a, cls: 'ab-pos', label: 'first' }, { v: p.b, cls: 'ab-pos', label: 'second' }], 'IgG, ' + p.gap + ' days apart');
      if(p.type === 'class') return drawClasses();
      if(p.type === 'clone') return drawClone(p);
      if(k === 'newstrain:epitope') return drawPatches(p);
      return drawThree();
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'ab-q'), det = el('div', 'ls-drill-det'), pick = null, EXT = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      var U = p.options ? '' : (p.unit || '');
      if(p.type === 'readcurve') st = q.st || (q.st = { tab: 'q', T: 220, second: p.second, arrive: 'same', t: p.second + 15 });
      else st = q.st || (q.st = { tab: 'q', T: 220, second: null, t: 20 });
      still(); s.done(false, 'quiz'); s.root.classList.remove('ab-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'ab-form'), msg = el('div', 'ab-msg');
      msg.tabIndex = -1;
      var  sol = el('ol', 'ab-sol'), act = el('div', 'ab-act'), inp = null, opts = [], chk = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'ab-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'ab-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'ab-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri ab-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){
          var had = document.activeElement === b;
          b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.');
          // a disabled button drops the focus to the page: hand it to the next answer still open
          if(had){ var nx = opts.filter(function(o){ return !o.disabled; })[0];
            try{ (nx || msg).focus({ preventScroll: true }); }catch(e){} }
        }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.MbiGrade.readNumber(pow2(inp.value)) : null; answer(r ? { v: r.value, unit: r.unit } : null);
      });
      function keyText(){ return p.key >= 1000 ? X.com(p.key) : X.num(p.key, p.key < 1 ? 3 : p.key % 1 ? 1 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('ab-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? ' ' + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'ab-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true, st: q.st }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ab-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record('antibody-lab', [{ id: 'antibody-lab:' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.level, diff: p.level === 'analyze' ? 3 : p.level === 'recall' ? 1 : 2, group: p.type }]);
        T.event('microbiology-drill-check', { tool: 'antibody-lab', type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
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
      else { S.q = null; s.root.classList.remove('ab-done'); st = EXT || TB.first; paintCtl(); still(); cue.show(); }
      refHtml(); if(user) T.event('microbiology-tool-mode', { tool: 'antibody-lab', mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ab-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__ab = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; },
      busy: function(){ return !!(tw || play); }, cause: function(){ return cause.text(); },
      val: function(k, t){ return val(D[k], t); }, ev: function(){ return D.ev.slice(); },
      problem: function(sd, t){ Z.type = t || ''; newProblem(sd); }, tab: setTab, mode: function(m){ go(m, true); },
      day: function(d){ st.t = clamp(d, 0, st.T); hT.value(st.t); render(); } };
  });
})();
