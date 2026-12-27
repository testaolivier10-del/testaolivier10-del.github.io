/* Growth Curve Lab (microbiology/tools/growth-curve-lab.html): docs/tools-v2-growth-curve-lab-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: steady doubling makes a straight line on a log scale, and the line bends when the food runs out
   or a drug acts. The student drags time along the curve; the flask turns cloudy, the close up shows what the cells do.

   One SVG holds the lab, the flask and the graph; the close up is a canvas (LevlFx.canvas) in a round box; the worked
   sheet of "Measure" is HTML. Everything written is read from the curve as it is drawn, also halfway through a change.
   Model: MbiMath.growthCurveLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.growthCurveLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function h1(t){ return t.toFixed(1); }
  function count(v, lo){ return v < Math.pow(10, lo) * 0.999 ? 'under ' + X.com(Math.pow(10, lo)) : X.sci(v); }
  function countSay(v, lo){ return v < Math.pow(10, lo) * 0.999 ? 'under ' + X.com(Math.pow(10, lo)) : X.sciSay(v); }
  var FOODS = [{ v: 0.0625, t: '1/16', a: 'one sixteenth of full broth' }, { v: 0.25, t: '1/4', a: 'a quarter of full broth' }, { v: 1, t: 'full', a: 'full broth' }];
  var DRUGS = [{ v: 'stop', t: 'stops growth' }, { v: 'burst', t: 'bursts growing cells' }, { v: 'kill', t: 'kills every cell' }];
  var NS = 300;

  T.mount('growth-curve-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    /* one state per tab. t, A, B, at: hours. */
    var TB = {
      grow: { tab: 'grow', g: 30, food: 1, scale: 'log', t: 0, T: 30, lo: 4 },
      measure: { tab: 'measure', g: 30, food: 1, scale: 'log', t: 0, A: 1, B: 6, T: 20, lo: 4 },
      drug: { tab: 'drug', g: 30, food: 1, scale: 'log', t: 12, at: 6, type: 'stop', T: 24, lo: 2 }
    }, st = TB.grow, S = { q: null, mode: 'explore' };
    function cultOf(){ return st.cult || { g: st.g, food: st.food, drug: st.tab === 'drug' ? { type: st.type, at: st.at } : null }; }
    function cul(){ return X.culture(cultOf()); }

    /* ---- the stage */
    var stage = el('div', 'gc-stage');
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'grow', items: [{ value: 'grow', label: 'Growth curve', short: 'Curve' }, { value: 'measure', label: 'Measure doubling', short: 'Measure' }, { value: 'drug', label: 'Add a drug', short: 'Drug' }], onChange: function(v){ setTab(v); } });
    tabs.el.classList.add('gc-tabs');
    var PURP = { grow: 'Why is doubling a straight line, and what bends it?', measure: 'How long does one doubling take?', drug: 'How does a drug bend the curve?' };
    var head = K.head({ purpose: PURP.grow, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'gc-scene', '<svg class="gc-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="gc-bg"></g><g class="gc-fl"></g><g class="gc-ax"></g><g class="gc-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.gc-bg'), gFl = svg.querySelector('.gc-fl'), gAx = svg.querySelector('.gc-ax'), gCv = svg.querySelector('.gc-cv');
    var loupe = el('div', 'gc-loupe'), veil = el('span', 'gc-veil', '?'), key = el('div', 'gc-key'), read = el('div', 'gc-read'), sheet = el('div', 'gc-sheet');
    loupe.setAttribute('aria-hidden', 'true'); loupe.appendChild(veil); [loupe, key, read, sheet].forEach(function(x){ scene.appendChild(x); }); key.setAttribute('aria-hidden', 'true'); read.setAttribute('aria-hidden', 'true');
    var layer = K.layer(scene); layer.scale = function(){ return 1; }; // the picture is always drawn 1 : 1
    var ctl = el('div', 'gc-ctl'), cause = K.cause({ label: 'Why the line looks like this' }), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the settings */
    function seg(label, items, on){
      var b = el('div', 'gc-seg'), lid = T.nid('gc-l'), cur = null;
      b.innerHTML = '<span class="gc-seg-l" id="' + lid + '">' + label + '</span><span class="gc-seg-b" role="group" aria-labelledby="' + lid + '">' + items.map(function(i){ return '<button type="button" class="gc-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.gc-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.gc-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = String(v); paint(); } };
    }
    var sG = seg('Doubles every', [20, 30, 60].map(function(v){ return { v: v, t: v + ' min' }; }), function(v){
      var a = cul(); st.g = +v; change(st.tab === 'grow' ? 'Doubling every ' + v + ' min: ' + (st.g < a.o.g ? 'a steeper line' : 'a flatter line') + ', the same top.' : null); say('One doubling now takes ' + v + ' minutes.');
    });
    var sFood = seg('Food', FOODS, function(v){
      var was = st.food, c0 = cul(); st.food = +v; var c1 = cul(), up = st.food > was, k = up ? st.food / was : was / st.food, n = Math.round(Math.log(k) / Math.LN2);
      change((up ? k + ' times the' : '1/' + k + ' of the') + ' food: only ' + n + (up ? ' more' : ' fewer') + ' doublings, so the line bends ' + X.num(Math.abs(c1.stat - c0.stat)) + ' h ' + (up ? 'later' : 'sooner') + '.');
    });
    var sScale = seg('Scale', [{ v: 'log', t: 'log' }, { v: 'lin', t: 'ordinary' }], function(v){
      st.scale = v; change(v === 'lin' ? 'Same counts, ordinary scale: the early doublings are there, but too low to see.' : 'Same counts, log scale: each step up is 10 times more, so steady doubling is a straight line.'); 
    });
    var sDrug = seg('This drug', DRUGS, function(v){ st.type = v; change(null); say('The drug now ' + DRUGS.filter(function(d){ return d.v === v; })[0].t + '.'); });
    sDrug.el.classList.add('is-long'); [sG, sFood, sScale, sDrug].forEach(function(x){ ctl.appendChild(x.el); });
    function paintCtl(){ sG.value(st.g); sFood.value(st.food); sScale.value(st.scale); sDrug.value(st.type || 'stop'); sFood.el.hidden = sScale.el.hidden = st.tab !== 'grow'; sDrug.el.hidden = st.tab !== 'drug'; }

    /* ================================================================ the curve as drawn: it glides from one setup to the next */
    var D = null, tw = null, lin = 0;
    function sampled(){
      var c = cul(), T1 = st.T, o = { L: [], W: [], N: [], T: T1, lin: st.scale === 'lin' ? 1 : 0, lo: st.lo }, i, a, base = st.first ? X.culture(st.first) : st.tab === 'drug' && !S.q ? X.culture({ g: st.g, food: st.food }) : null;
      for(i = 0; i <= NS; i++){ a = X.at(c, i / NS * T1); o.L.push(lg(a.L)); o.W.push(lg(a.W)); o.N.push(base ? lg(X.at(base, i / NS * T1).L) : null); }
      o.at = st.at; return o;
    }
    function lg(v){ return Math.log10(Math.max(v, 1)); }
    function blend(a, b, k){ var o = { T: b.T, lo: b.lo, at: b.at, lin: mix(a.lin, b.lin, k) }; ['L', 'W', 'N'].forEach(function(q){ o[q] = b[q].map(function(v, i){ return v == null || a[q][i] == null ? v : mix(a[q][i], v, k); }); }); return o; }
    function val(arr, t){ var x = clamp(t / D.T * NS, 0, NS), i = Math.min(NS - 1, Math.floor(x)); return Math.pow(10, mix(arr[i], arr[i + 1], x - i)); }
    // a setting changed: the line moves to its new place, and every number on the picture follows it
    var after = null;
    function change(take){
      cue.hide(true); var to = sampled(); after = take || null;
      if(K.reduced() || !D){ D = to; tw = null; render(); done(); scene.animate && gCv.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 240 }); return; }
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
    function pairOn(){ return !S.q ? st.tab !== 'measure' : S.q.p.type === 'count' || S.q.p.type === 'phase'; }
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760, pair: pairOn(), two: !S.q && st.tab === 'measure' }, left = g.pair || g.two;
      if(g.wide){
        g.LW = left ? clamp(W * 0.36, 292, 500) : 16; g.P = [g.LW, 14, W - g.LW - 16, H - 28]; g.bench = H * 0.8; g.base = H - Math.max(26, H * 0.08);
        g.fh = Math.min(H * 0.52, g.LW * 0.72); g.fx = g.LW * 0.33; g.R = Math.min(g.LW * 0.225, H * 0.19); g.lx = g.LW * 0.715; g.ly = g.R + 22;
        g.key = [g.lx, g.ly + g.R + 10]; g.read = g.LW < 430 ? [g.lx, g.ly + g.R + 84] : [g.LW * 0.745, g.base - 74];
        g.s2 = Math.min(H * 0.34, g.LW * 0.44); g.x2 = [g.LW * 0.27, g.LW * 0.73];
      } else {
        g.LW = W; g.TH = g.pair ? 190 : g.two ? 194 : 6; g.P = [6, g.TH, W - 12, H - g.TH - 6]; g.bench = 146; g.base = 174; g.fh = !S.q && st.tab === 'drug' ? 122 : 150; g.fx = Math.max(76, W * 0.19); g.R = clamp(W * 0.145, 48, 72); g.lx = W * 0.515; g.ly = g.R + 12;
        g.key = [Math.max(g.lx, g.fx + g.fh * 0.42 + 90), g.ly + g.R + 6]; g.read = [W < 350 ? W - 52 : W * 0.83, 64]; // the key stays clear of the card behind the flask
      }
      var ml = g.wide ? 74 : 54;
      g.x0 = g.P[0] + ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 26 : 16); g.y0 = g.P[1] + (g.wide ? 50 : 44); g.y1 = g.P[1] + g.P[3] - (g.wide ? 48 : 42);
      return g;
    }
    function xo(t){ return G.x0 + t / st.T * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * st.T; }
    function yo(v, l){ var a = clamp((lg(v) - st.lo) / (10 - st.lo), 0, 1), b = clamp(v / 2.4e9, 0, 1), k = l == null ? (D ? D.lin : 0) : l; return G.y1 - (G.y1 - G.y0) * mix(a, b, k); }
    function fitHeight(){
      var vw = window.innerWidth || 1024;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var W = scene.clientWidth; scene.style.height = (W >= 760 ? 470 : (pairOn() ? 190 : !S.q && st.tab === 'measure' ? 194 : 6) + (W > 520 ? 340 : 300)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight(); var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H); scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 350);
      loupe.hidden = read.hidden = !G.pair; key.hidden = !G.pair || !!(S.q && S.q.p.type === 'phase' && !S.q.done); // "dead" in the key would give the phase away
      sheet.hidden = !G.two;
      loupe.style.cssText = 'left:' + f1(G.lx - G.R) + 'px;top:' + f1(G.ly - G.R) + 'px;width:' + f1(2 * G.R) + 'px;height:' + f1(2 * G.R) + 'px';
      key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px'; read.style.left = f1(G.read[0]) + 'px'; read.style.top = f1(G.read[1]) + 'px';
      sheet.style.width = (G.wide ? G.LW - 34 : G.W - 14) + 'px'; sheet.style.left = (G.wide ? 17 : 7) + 'px'; sheet.style.top = (G.wide ? 14 : 6) + 'px';
      drawBg(); drawAx(); hT.hide(!!S.q || G.two); hA.hide(!marks()); hB.hide(!marks()); hD.hide(!!S.q || st.tab !== 'drug'); hT.el.classList.toggle('is-quiet', st.tab === 'drug');
      render(); if(FC) FC.kick(); if(cue.active()) cue.place();
    }
    function marks(){ return S.q ? S.q.p.type === 'measure' && !S.q.done : st.tab === 'measure'; }

    /* ---- the lab, and a flask in front of a lined card */
    function drawBg(){
      var W = G.W, H = G.H, b = G.wide ? G.bench : G.TH > 20 ? G.bench : H, o = '';
      o += '<defs><linearGradient id="gcBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="gc-b0"/><stop offset="1" class="gc-b1"/></linearGradient><linearGradient id="gcGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".22" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient><linearGradient id="gcShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A3A00" stop-opacity=".26"/><stop offset=".25" stop-color="#5A3A00" stop-opacity="0"/><stop offset=".78" stop-color="#5A3A00" stop-opacity="0"/><stop offset="1" stop-color="#5A3A00" stop-opacity=".3"/></linearGradient></defs>';
      o += '<rect width="' + W + '" height="' + H + '" class="gc-wall"/>' + FX.art.lab(W, b, { win: G.two && G.wide ? null : G.wide ? 0.03 : 0.02, shelf: null });
      o += '<rect y="' + f1(b) + '" width="' + W + '" height="' + f1(H - b + 1) + '" fill="url(#gcBench)"/>' + FX.art.grain(W, b, H, 3) + '<rect y="' + f1(b) + '" width="' + W + '" height="3" fill="#fff" opacity=".3"/>';
      var P = G.P; o += '<rect x="' + (P[0] + 3) + '" y="' + (P[1] + 5) + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" fill="#0B1B33" opacity=".18"/><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" rx="10" class="gc-paper"/>';
      gBg.innerHTML = o; pipIn = null;
      // the loupe's cone from the broth
      var c = ''; if(G.pair){ var k = G.fh / 200, fy = G.base - 34 * k, fx = G.fx + 30 * k, a = Math.atan2(fy - G.ly, fx - G.lx), d1 = a + 1.25, d2 = a - 1.25; c = '<path class="gc-cone" d="M' + f1(fx) + ' ' + f1(fy) + 'L' + f1(G.lx + Math.cos(d1) * G.R) + ' ' + f1(G.ly + Math.sin(d1) * G.R) + 'L' + f1(G.lx + Math.cos(d2) * G.R) + ' ' + f1(G.ly + Math.sin(d2) * G.R) + 'Z"/><circle class="gc-spot" cx="' + f1(fx) + '" cy="' + f1(fy) + '" r="4"/>'; }
      gFl.innerHTML = G.pair ? flask('f', G.fx, G.base, G.fh) + c : G.two && G.wide ? flask('A', G.x2[0], G.base, G.s2) + flask('B', G.x2[1], G.base, G.s2) : '';
      if(st.tab === 'drug' && G.pair && !S.q) gFl.insertAdjacentHTML('beforeend', '<g class="gc-pip" transform="translate(' + f1(G.fx) + ' ' + f1(G.base - G.fh) + ') scale(' + f1(G.fh / 200) + ')"><path d="M-5 -34h10v22l-3 14h-4l-3 -14z" fill="#EAF4FA" stroke="#4A5F70" stroke-width="2"/><path class="gc-pip-in" d="M-4 -22h8v10l-3 13h-2l-3 -13z" fill="#7C3AED"/><path d="M-7 -34q0 -20 7 -20t7 20z" fill="#B4442F" stroke="#7A2A1B" stroke-width="2"/><circle class="gc-drop" cy="12" r="4.5" fill="#7C3AED"/></g>');
    }
    var BODY = 'M-20 -186V-128L-72 -18Q-78 0 -58 0H58Q78 0 72 -18L20 -128V-186', LIQ = 'M-46 -76L-72 -18Q-78 0 -58 0H58Q78 0 72 -18L46 -76Z';
    function flask(n, x, y, h){
      var o = '<g class="gc-flask" data-f="' + n + '" transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + (h / 200).toFixed(3) + ')"><ellipse cx="6" cy="2" rx="92" ry="9" fill="#2A1600" opacity=".25"/><path d="M-84 -118H84V0H-84Z" fill="#fff" stroke="#B8C2CA" stroke-width="1.5"/>', i;
      for(i = 0; i < 7; i++) o += '<rect x="-76" y="' + (-108 + i * 15) + '" width="152" height="6" rx="1" fill="#22303C"/>';
      o += '<path d="' + BODY + 'Z" fill="#EAF6FB" opacity=".22"/><path d="' + LIQ + '" fill="#F2B94A" opacity=".34"/><path class="gc-cloud" d="' + LIQ + '" fill="#EAD9A6" opacity="0"/><path d="' + LIQ + '" fill="url(#gcShade)"/><ellipse class="gc-top" cx="0" cy="-76" rx="46" ry="6.5" fill="#F7DD9A" opacity=".75"/>' +
        '<path d="' + BODY + '" fill="url(#gcGlass)" stroke="#5E7688" stroke-width="3" stroke-linejoin="round"/><path d="M-58 -26L-26 -98" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><rect x="-25" y="-190" width="50" height="8" rx="4" fill="#D6E6EF" stroke="#5E7688" stroke-width="2"/>';
      if(!(st.tab === 'drug' && !S.q)) o += '<path d="M-17 -184V-196Q-17 -206 0 -206T17 -196V-184Z" fill="#F6F1E4" stroke="#B9AE93" stroke-width="2"/>';
      return o + '</g>' + (n !== 'f' ? '<text class="gc-fn" x="' + f1(x) + '" y="' + f1(y - h * 0.18) + '" text-anchor="middle">' + n + '</text>' : '');
    }
    function setCloud(n, W){ var c = gFl.querySelector('[data-f="' + n + '"] .gc-cloud'), t = gFl.querySelector('[data-f="' + n + '"] .gc-top'), k = X.cloud(W); if(!c) return; c.setAttribute('opacity', (k * 0.97).toFixed(3)); t.setAttribute('fill', k > 0.5 ? '#F2E6BF' : '#F7DD9A'); }

    /* ---- the axes: log paper and ordinary paper, one fading into the other */
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawAx(){
      var o = '<g class="gc-lg">', i, k, y, X0 = G.x0, X1 = G.x1, st1 = st.T > 20 ? 5 : st.T > 12 ? 4 : st.T > 6 ? 2 : 1;
      for(i = st.lo; i <= 10; i++){
        y = yo(Math.pow(10, i), 0); o += '<path class="gc-gr" d="M' + f1(X0) + ' ' + f1(y) + 'H' + f1(X1) + '"/>' + tx(X0 - 8, y + 5, '10<tspan dy="-6" font-size="11">' + i + '</tspan>', 'gc-tk', 'end');
        if(i < 10 && G.wide && !S.q) for(k = 2; k < 10; k++) o += '<path class="gc-gm" d="M' + f1(X0) + ' ' + f1(yo(k * Math.pow(10, i), 0)) + 'H' + f1(X1) + '"/>';
      }
      o += '</g><g class="gc-ln">'; if(!S.q && st.tab === 'grow') for(i = 0; i <= 4; i++){ y = yo(i * 5e8, 1); o += '<path class="gc-gr" d="M' + f1(X0) + ' ' + f1(y) + 'H' + f1(X1) + '"/>' + tx(X0 - 8, y + 5, X.num(i * 0.5), 'gc-tk', 'end'); }
      o += '</g>'; for(i = 0; i <= st.T; i += st1) o += '<path class="gc-gr" d="M' + f1(xo(i)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(i), G.y1 + 18, i, 'gc-tk', 'middle');
      o += '<path class="gc-axl" d="M' + f1(X0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(X1) + '"/>' + tx((X0 + X1) / 2, G.y1 + (G.wide ? 37 : 34), 'hours', 'gc-tt', 'middle') ; function ttl(t){ return '<text class="gc-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 20 : 14)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">' + t + '</text>'; }
      gAx.innerHTML = o.replace('<g class="gc-lg">', '<g class="gc-lg">' + ttl('cells per mL')).replace('<g class="gc-ln">', '<g class="gc-ln">' + ttl('billion cells per mL'));
    }
    function line(arr, a, b){
      var d = '', i0 = Math.ceil(a / st.T * NS - 1e-6), i1 = Math.floor(b / st.T * NS + 1e-6), i;
      var fl = D.lin > 0.5 ? 0 : Math.pow(10, st.lo) * 0.999, out = false; // a count under the paper leaves it: no flat line along the axis
      function p(t, v){ if(out) return; if(v < fl){ out = true; if(!d) return; } d += (d ? 'L' : 'M') + f1(xo(t)) + ' ' + f1(yo(v)); }
      if(b <= a) return ''; p(a, val(arr, a)); for(i = i0; i <= i1; i++) p(i / NS * st.T, Math.pow(10, arr[i])); p(b, val(arr, b)); return d;
    }
    var TW = {}, tcx = document.createElement('canvas').getContext('2d');
    function textW(t, f){ var k = t + f; if(TW[k]) return TW[k]; tcx.font = '800 ' + f + 'px ' + (getComputedStyle(scene).fontFamily || 'sans-serif'); return (TW[k] = tcx.measureText(t).width); }

    /* the names of the phases stand over their part of the curve */
    function phaseNames(c, tm, all){
      var L = [['Lag', 0, c.o.lag, 'lag'], ['Log', c.o.lag, c.stat || st.T, 'log'], ['Stationary', c.stat, c.death, 'stationary'], ['Death', c.death, st.T, 'death']], o = '', now = tm == null ? null : X.phase(c, tm), fs = G.wide ? 15 : 13;
      L.forEach(function(p, i){
        if(p[1] == null || p[1] >= st.T) return; var a = xo(p[1]), b = xo(Math.min(p[2] == null ? st.T : p[2], st.T)), on = now === p[3], w = textW(p[0], fs);
        o += '<rect class="gc-band' + (i % 2 ? ' is-b' : '') + (on ? ' is-on' : '') + '" x="' + f1(a) + '" y="' + f1(G.y0 - 26) + '" width="' + f1(Math.max(0, b - a)) + '" height="' + f1(G.y1 - G.y0 + 26) + '"/>';
        if(b - a > w - 3) o += tx((a + b) / 2, G.y0 - 8, p[0], 'gc-ph' + (on ? ' is-on' : ''), 'middle');
      });
      return o;
    }
    // names at the right end of the lines, kept apart
    function ends(L){
      L = L.filter(Boolean).sort(function(a, b){ return a.y - b.y; }); var i, o = '';
      for(i = 0; i < L.length; i++) L[i].p = Math.max(L[i].y - 8, i ? L[i - 1].p + 17 : G.y0 + 12);
      var low = G.y1 - 6; for(i = L.length - 1; i >= 0; i--){ L[i].p = Math.min(L[i].p, low); low = L[i].p - 17; }
      L.forEach(function(e){ o += tx(G.x1 - 4, e.p, e.t, 'gc-en ' + e.c, 'end'); }); return o;
    }

    // the time tag wins: a line's name under it steps aside until the point has moved on
    var ceT = 0;
    function clearEnds(){
      var tg = hT.el.querySelector('.tk2-tag'), k = hT.knob.getBoundingClientRect(), t = tg.hidden ? k : tg.getBoundingClientRect(); if(S.q || st.tab === 'measure') return;
      gCv.querySelectorAll('.gc-en').forEach(function(e){ var r = e.getBoundingClientRect(); [k, t].forEach(function(b){ if(Math.min(r.right, b.right) - Math.max(r.left, b.left) > -3 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 0) e.style.visibility = 'hidden'; }); });
    }

    /* ================================================================ draw everything that follows the state */
    function now(){ // the flask at the time shown, read from the drawn curve
      var c = shownC(), a = X.at(c, st.t), L = val(D.L, st.t), W = Math.max(L, val(D.W, st.t));
      return { c: c, L: L, W: W, food: a.food, act: a.act, burst: a.burst, dead: clamp(1 - L / W, 0, 1), ph: X.phase(c, st.t) };
    }
    // halfway through a change the picture, the names and the cause line pass from the old flask to the new one together
    var cur = null, C0 = null;
    function shownC(){ return tw && tw.t < 0.5 && C0 ? C0 : cul(); }
    function render(){
      if(!G || !D) return;
      var c = shownC(), q = S.q, o = '', p = q && q.p; cur = now(); if(!tw) C0 = c;
      gAx.querySelector('.gc-lg').style.opacity = 1 - D.lin; gAx.querySelector('.gc-ln').style.opacity = D.lin;
      if(q) o = drawQ(c, p, q);
      else if(st.tab === 'grow'){
        var dies = c.death != null && c.death < st.T - 1;
        o = phaseNames(c, st.t) + (dies && st.t > c.death ? '<path class="gc-tot" d="' + line(D.W, c.death, st.T) + '"/>' : '') + '<path class="gc-fut" d="' + line(D.L, st.t, st.T) + '"/><path class="gc-liv" d="' + line(D.L, 0, st.t) + '"/>' + drop(st.t, cur.L) +
          (dies && st.t > c.death ? ends([{ y: yo(val(D.W, st.T)), t: G.wide ? 'living and dead' : 'all cells', c: 'is-tot' }, { y: yo(val(D.L, st.T)) + 24, t: 'living', c: 'is-liv' }]) : '');
      } else if(st.tab === 'measure') o = phaseNames(c, null) + '<path class="gc-liv" d="' + line(D.L, 0, st.T) + '"/>' + steps(st.A, st.B) + drop(st.A, val(D.L, st.A)) + drop(st.B, val(D.L, st.B));
      else {
        var xd = xo(st.at), tot = st.type === 'kill' || Math.abs(D.W[NS] - D.L[NS]) > 0.15;
        o = '<rect class="gc-dz" x="' + f1(xd) + '" y="' + f1(G.y0) + '" width="' + f1(G.x1 - xd) + '" height="' + f1(G.y1 - G.y0) + '"/><path class="gc-dl" d="M' + f1(xd) + ' ' + f1(G.y0 - 20) + 'V' + f1(G.y1) + '"/><path class="gc-nod" d="' + line(D.N, 0, st.T) + '"/>' + (tot ? '<path class="gc-tot" d="' + line(D.W, st.at, st.T) + '"/>' : '') +
          '<path class="gc-fut" d="' + line(D.L, st.t, st.T) + '"/><path class="gc-liv" d="' + line(D.L, 0, st.t) + '"/>' + drop(st.t, cur.L) +
          ends(Math.abs(D.N[NS] - D.L[NS]) < 0.12 ? [{ y: yo(val(D.L, st.T)), t: 'with or without the drug', c: 'is-liv' }] : [{ y: Math.min(yo(val(D.N, st.T)), yo(val(D.N, st.T * 0.84))), t: 'no drug', c: 'is-nod' }, tot ? { y: yo(val(D.W, st.T)), t: G.wide ? 'living and dead' : 'all cells', c: 'is-tot' } : null, { y: yo(val(D.L, st.T)), t: val(D.L, st.T) < Math.pow(10, st.lo) * 0.999 ? 'living: under ' + X.com(Math.pow(10, st.lo)) : 'living', c: 'is-liv' }]);
      }
      gCv.innerHTML = o;
      if(G.pair){ setCloud('f', cur.W); paintRead(); paintPip(); } else if(G.two){ setCloud('A', val(D.W, st.A)); setCloud('B', val(D.W, st.B)); paintSheet(); }
      [hT, hA, hB, hD].forEach(function(h){ h.place(); }); clearEnds(); clearTimeout(ceT); ceT = setTimeout(clearEnds, 220); if(!q) paintCause(); aria(); if(FC && K.reduced()) FC.kick();
    }
    function drop(t, v){ return '<path class="gc-dp" d="M' + f1(xo(t)) + ' ' + f1(yo(v)) + 'V' + f1(G.y1) + '"/>'; }
    /* one step for each doubling between two times */
    function steps(a, b){
      if(a > b){ var z = a; a = b; b = z; } var v0 = val(D.L, a), n = Math.log(val(D.L, b) / v0) / Math.LN2, d = 'M' + f1(xo(a)) + ' ' + f1(yo(v0)), t = a, k, m = Math.floor(n + 0.051), tk; if(m < 1) return '';
      for(k = 1; k <= m; k++){ tk = null; for(var u = t; u <= b + 1e-9; u += 0.02) if(val(D.L, u) >= v0 * Math.pow(2, k) * 0.96){ tk = u; break; } if(tk == null) break; d += 'H' + f1(xo(tk)) + 'V' + f1(yo(v0 * Math.pow(2, k))); t = tk; }
      return '<path class="gc-stp" d="' + d + '"/>' + tx(G.x1 - 6, G.y1 - 10, k - 1 + (k === 2 ? ' step of ×2' : ' steps of ×2'), 'gc-en is-stp', 'end');
    }
    function paintRead(){
      var k = X.cloud(cur.W), clear = k < 0.25 ? 'looks clear' : k < 0.9 ? 'a little cloudy' : 'cloudy';
      read.innerHTML = '<b>' + count(cur.L, st.lo) + '</b><span>living cells ' + (G.wide ? '' : '<br>') + 'per mL</span><i>' + clear + '</i>'; key.innerHTML = '<span class="is-l">living</span>' + (cur.dead > 0.06 ? '<span class="is-d">dead</span>' : cur.burst > 0.06 ? '<span class="is-x">burst</span>' : '') + '<span class="is-f">food</span>';
    }
    var pipIn = null;
    function paintPip(){
      var p = gFl.querySelector('.gc-pip'); if(!p) return; var on = st.t >= st.at; if(on === pipIn) return; var first = pipIn == null; pipIn = on;
      p.querySelector('.gc-pip-in').style.opacity = on ? 0 : 1; var d = p.querySelector('.gc-drop'); d.style.opacity = 0;
      if(on && !first && !K.reduced() && d.animate) d.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(108px)', opacity: 1 }], { duration: 420, easing: 'ease-in' });
    }
    function paintSheet(){
      var a = Math.min(st.A, st.B), b = Math.max(st.A, st.B), va = val(D.L, a), vb = val(D.L, b), t = b - a, m = t > 0.04 ? X.measure(va, vb, t) : null, ok = m && m.n > 0.05;
      function r(k, v){ return '<tr><th scope="row">' + k + '</th><td>' + v + '</td></tr>'; }
      sheet.innerHTML = '<table class="gc-tb"><caption class="tk2-sr">The generation time from two counts</caption><tbody>' + r('<i>N</i><sub>0</sub> at ' + h1(a) + ' h', X.sci(va)) + r('<i>N</i> at ' + h1(b) + ' h', X.sci(vb)) +
        r('<i>n</i> = log(<i>N</i> / <i>N</i><sub>0</sub>) / log 2', ok ? h1(m.n) + ' doublings' : 'no doublings') + r('<i>t</i>', Math.round(t * 60) + ' min') + '</tbody><tfoot>' + r('<i>g</i> = <i>t</i> / <i>n</i>', ok ? '<b>' + (m.g > 999 ? 'over 999' : Math.round(m.g)) + ' min</b>' : 'none') + '</tfoot></table>';
    }

    /* the chain under the picture */
    function paintCause(){
      var L, c = cur.c, ph = cur.ph, dt = c.o.drug && c.o.drug.type;
      if(st.tab === 'measure'){
        var a = Math.min(st.A, st.B), b = Math.max(st.A, st.B), t = b - a, m = t > 0.04 ? X.measure(val(D.L, a), val(D.L, b), t) : null, ok = m && X.straight(c, a, b);
        if(!m || m.n <= 0.05) L = [{ t: 'the count did not grow between A and B', role: 'ink' }, { t: 'no doubling to time', role: 'off' }];
        else L = [{ t: ok ? 'A and B on the straight part' : a < c.o.lag - 0.05 ? 'the lag is in it' : 'the bend at the top is in it', role: ok ? 'cell' : 'food' }, { t: Math.round(t * 60) + ' min / ' + h1(m.n) + ' doublings', role: 'step' }, { t: 'g = ' + (m.g > 999 ? 'over 999' : Math.round(m.g)) + ' min' + (ok ? '' : Math.abs(m.g / c.o.g - 1) < 0.04 ? ', a little off' : ', too long'), role: ok ? 'ok' : 'off' }];
      } else L = ({
        lag: [{ t: 'new broth', role: 'food' }, { t: 'cells make enzymes, no doubling yet', role: 'cell' }, { t: 'flat line', role: 'ink' }],
        log: [{ t: 'plenty of food', role: 'food' }, { t: 'every cell doubles each ' + c.o.g + ' min', role: 'cell' }, { t: D.lin > 0.5 ? 'the curve shoots up' : 'straight line up', role: 'ink' }],
        stationary: [{ t: 'food gone', role: 'food' }, { t: 'few divide, about as many die', role: 'cell' }, { t: 'flat line', role: 'ink' }],
        death: [{ t: 'no food for hours', role: 'food' }, { t: 'more cells die than form', role: 'cell' }, { t: 'the line falls', role: 'ink' }],
        stopped: [{ t: 'drug in', role: 'drug' }, { t: 'no doubling, but the cells live', role: 'cell' }, { t: 'flat line', role: 'ink' }],
        waits: [{ t: 'drug in', role: 'drug' }, { t: 'cells are not growing yet, so none burst', role: 'cell' }, { t: 'flat line', role: 'ink' }],
        falling: [{ t: 'drug in', role: 'drug' }, dt === 'kill' ? { t: 'cells die but stay whole', role: 'cell' } : { t: 'growing cells burst', role: 'cell' }, { t: 'living count falls', role: 'ink' }].concat(dt === 'kill' ? [{ t: X.cloud(cur.W) > 0.25 ? 'the broth stays as cloudy' : 'the broth stays clear', role: 'ink' }] : []),
        noeffect: [{ t: 'drug in', role: 'drug' }, { t: dt === 'stop' ? 'growth had already stopped' : 'cells are not growing, so few burst', role: 'cell' }, { t: 'no change', role: 'ink' }]
      })[ph];
      if(st.tab === 'grow' && ph === 'log' && cur.food / c.o.food < 0.5){ L[0].t = 'food left: ' + Math.max(1, Math.round(cur.food / c.o.food * 100)) + '%'; if(cur.food / c.o.food < 0.03){ L[1].t = 'doubling slows'; L[2].t = 'the line bends'; } }
      cause.set(L);
    }
    function aria(){
      var c = cul(), q = S.q, t;
      if(q) t = ({ measure: 'A growth curve on a log scale with two movable points, A and B.', count: 'A flask and an empty graph with the starting count.', lag: 'A graph on a log scale with counts: ' + (q.p.pts || []).map(function(x){ return X.com(x[1]) + ' at ' + x[0] + ' hours'; }).join(', ') + '.',
        phase: 'A growth curve on a log scale with a marker at ' + (q.p.mark || 0) + ' hours. ' + markSay(q.p, c), change: 'Two growth curves on a log scale. ' + changeSay(q.p) })[q.p.type];
      else if(st.tab === 'measure') t = 'A growth curve on a log scale. Point A at ' + h1(st.A) + ' hours, ' + X.sciSay(val(D.L, st.A)) + ' cells per milliliter. Point B at ' + h1(st.B) + ' hours, ' + X.sciSay(val(D.L, st.B)) + '.';
      else t = 'A flask in front of a lined card, a close up of its cells and its growth curve on ' + (st.scale === 'lin' ? 'an ordinary' : 'a log') + ' scale. At ' + h1(st.t) + ' hours there are ' + countSay(cur.L, st.lo) + ' living cells per milliliter.' + (st.tab === 'drug' ? ' A drug is added at ' + h1(st.at) + ' hours.' : '');
      svg.setAttribute('aria-label', t);
    }
    function markSay(p, c){ if(p.mark == null) return ''; var a = X.at(c, 0).L, m = X.at(c, p.mark).L, d = X.at(c, Math.max(0, p.mark - 1)).L, u = X.at(c, Math.min(30, p.mark + 1)).L; return 'The count is ' + X.sciSay(a) + ' at the start, ' + X.sciSay(d) + ' an hour before the marker, ' + X.sciSay(m) + ' at the marker and ' + X.sciSay(u) + ' an hour after.'; }
    function changeSay(p){ if(!p.first) return ''; return [['First', p.first], ['Second', p.cult]].map(function(f){ var c = X.culture(f[1]); return f[0] + ' flask: ' + [0, 2, 4, 6, 8, 10, 12, 16].map(function(t){ return X.sciSay(Math.max(1, X.at(c, t).L)) + ' at ' + t + ' hours'; }).join(', ') + '.'; }).join(' '); }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/<[^>]*>/g, ''); }, 160); }

    /* ================================================================ the close up: what the cells do (not how many) */
    var clk = 0, dead = [], pop = [], food = [], NC = 9, SL = [[-0.02, 0.04, 0.4], [-0.55, -0.2, 1.3], [0.52, -0.3, -0.5], [-0.3, 0.58, 0.1], [0.36, 0.5, 0.9], [-0.08, -0.6, -0.2], [0.68, 0.16, 1.5], [-0.66, 0.28, -0.9], [0.3, -0.72, 0.6]];
    for(var zi = 0; zi < NC; zi++){ dead.push(0); pop.push(0); }
    for(zi = 0; zi < 32; zi++) food.push(1);
    function rod(c, len, w, pinch, d){ // a rod lying along x, len between the two ends
      var h = w / 2, x = len / 2 - h; c.beginPath(); c.moveTo(-x, -h); if(pinch){ c.quadraticCurveTo(-w * 0.18, -h, 0, -h * (1 - pinch)); c.quadraticCurveTo(w * 0.18, -h, x, -h); } else c.lineTo(x, -h);
      c.arc(x, 0, h, -Math.PI / 2, Math.PI / 2); if(pinch){ c.quadraticCurveTo(w * 0.18, h, 0, h * (1 - pinch)); c.quadraticCurveTo(-w * 0.18, h, -x, h); } else c.lineTo(-x, h); c.arc(-x, 0, h, Math.PI / 2, Math.PI * 1.5); c.closePath();
      var g = c.createLinearGradient(0, -h, 0, h); if(d > 0.5){ g.addColorStop(0, '#E3E6E9'); g.addColorStop(1, '#AEB6BD'); } else { g.addColorStop(0, '#9BE3B4'); g.addColorStop(0.45, '#4DB977'); g.addColorStop(1, '#1F7D48'); }
      c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.2, w * 0.1); c.strokeStyle = d > 0.5 ? '#79838C' : '#125A31'; if(d > 0.5) c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]);
    }
    function dna(c, x, w, l){ c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x, 0, l, w * 0.17, 0, 0, 7); c.fill(); }
    function go2(list, i, to, dt){ list[i] = K.reduced() ? to : list[i] + clamp(to - list[i], -dt * 2.2, dt * 2.2); }
    var FC = FX.canvas(loupe, { before: veil, cls: 'gc-lc',
      step: function(){}, draw: function(c, w, h, t, dt){
        if(!cur || !G.pair) return; var R = w / 2, B = R * 0.32, Wd = B * 0.46, i, still = K.reduced();
        if(!still) clk += dt * cur.act / (st.g || cur.c.o.g) * 9; // 20 min in 2.2 s, 30 in 3.3 s, 60 in 6.7 s
        var lagP = cur.c.o.lag > 0 ? clamp(st.t / cur.c.o.lag, 0, 1) : 1, grow = cur.ph === 'lag' || cur.ph === 'waits' ? 0 : 1, starve = cur.c.stat != null ? clamp((st.t - cur.c.stat) / 1.2, 0, 1) : 0;
        var g = c.createRadialGradient(R * 0.8, R * 0.7, R * 0.1, R, R, R); g.addColorStop(0, '#FFFBEE'); g.addColorStop(1, '#F6E5B5'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for(i = 0; i < 32; i++){ go2(food, i, i < Math.round(cur.food * 32) ? 1 : 0, dt); if(food[i] < 0.02) continue; var a = rnd(i, 1) * 6.28 + Math.sin(t * 0.2 + i) * 0.05, r = Math.sqrt(rnd(i, 2)) * R * 0.93; c.save(); c.globalAlpha = food[i]; c.translate(R + Math.cos(a) * r, R + Math.sin(a) * r); c.rotate(i); c.fillStyle = '#EE9B1B'; c.strokeStyle = '#A45F00'; c.lineWidth = 1; c.beginPath(); for(var k = 0; k < 6; k++) c.lineTo(Math.cos(k * 1.047) * R * 0.036, Math.sin(k * 1.047) * R * 0.036); c.closePath(); c.fill(); c.stroke(); c.restore(); }
        for(i = 0; i < NC; i++){
          var q = SL[i], fl = clk + i * 0.618, ph = frac(fl), cyc = Math.floor(fl) - Math.floor(i * 0.618), sm = 1 - 0.32 * starve, len, off = 0;
          go2(dead, i, i < Math.round(cur.dead * NC) ? 1 : 0, dt); go2(pop, i, i < Math.round(cur.burst * NC) ? 1 : 0, dt);
          if(grow){ ph *= 1 - starve; len = B * (1 + ph) * sm; if(starve < 0.01 && cyc > 0 && ph < 0.3) off = 1 - ph / 0.3; } else { ph = 0; len = B * mix(0.68, 1 + 0.25 * rnd(i, 4), lagP); }
          c.save(); c.translate(R + q[0] * R + Math.sin(t * 0.5 + i * 2) * R * 0.012, R + q[1] * R + Math.cos(t * 0.43 + i) * R * 0.012); c.rotate(q[2] + Math.sin(t * 0.3 + i) * 0.05);
          if(pop[i] > 0){ // burst: the wall opens and the pieces drift apart
            var e = pop[i]; if(e < 0.45){ c.globalAlpha = 1 - e; rod(c, len * (1 + e * 0.5), Wd * (1 + e), 0, 0); }
            c.globalAlpha = clamp(e * 2, 0, 1) * 0.85; c.strokeStyle = '#5E8F72'; c.lineWidth = 2; c.lineCap = 'round'; for(k = 0; k < 5; k++){ var an = k * 1.257 + i, ds = Wd * (0.6 + e * 0.9); c.beginPath(); c.arc(Math.cos(an) * ds, Math.sin(an) * ds * 0.8, Wd * 0.3, an - 0.7, an + 0.7); c.stroke(); } c.restore(); continue;
          }
          if(off > 0){ c.save(); c.globalAlpha = off; c.translate(B * (0.5 + (1 - off) * 1.1), 0); rod(c, B, Wd, 0, dead[i]); dna(c, 0, Wd, B * 0.24); c.restore(); c.translate(-B * 0.5 * off, 0); }
          var pin = clamp((ph - 0.72) / 0.28, 0, 1) * 0.92; rod(c, len, Wd * (starve ? mix(1, 0.92, starve) : 1), pin, dead[i]);
          if(dead[i] < 0.5){ if(ph > 0.45){ var sp = len * 0.25 * clamp((ph - 0.45) / 0.3, 0, 1); dna(c, -sp, Wd, B * 0.22); dna(c, sp, Wd, B * 0.22); } else dna(c, 0, Wd, len * 0.24); }
          c.restore();
        }
      } });

    /* ================================================================ the knobs */
    function snap(x){ return Math.round(tOf(x) * 10) / 10; }
    function nearCurve(t){ return [xo(t), yo(val(D.L, t))]; }
    function side(t){ var y = yo(val(D.L, t)), k = val(D.L, Math.min(st.T, t + 0.4)) / val(D.L, t), up = k > 1.15 || k < 0.6; return y > G.y1 - 22 ? 'up' : up && t < st.T * 0.8 ? 'right' : y < G.y0 + 60 ? 'down' : 'up'; }
    // two points close together: their tags go to different sides
    function sideAB(n, t){
      var o = n === 'A' ? st.B : st.A, w = S.q ? 140 : 80, x = xo(Math.min(t, st.T)), y = yo(val(D.L, t)), yb = yo(val(D.L, o)), sd = side(Math.min(t, st.T));
      if(Math.abs(xo(o) - x) > w + 60) return S.q && !G.wide && sd === 'right' ? 'up' : sd;
      if(t < o || (t === o && n === 'A')) return Math.abs(y - yb) < 30 ? (x - G.x0 > w + 24 ? 'left' : 'up') : y < G.y1 - 52 ? 'down' : 'up';
      return G.x1 - x > w + 10 ? 'right' : y < G.y0 + 60 ? 'down' : 'up';
    }
    function bnd(){ return !G ? [0, 0, 9999, 9999] : [G.x0 + 3, 0, G.P[0] + G.P[2] - 4, G.H]; }
    function hd(o){ return K.handle(layer, Object.assign({ min: 0, max: 30, step: 0.1, bounds: bnd, dir: function(){ return 0; }, keys: function(v, k, sh){ var m = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 }[k]; if(m) return clamp(Math.round((v + m * (sh ? 10 : 1)) * 10) / 10, 0, st.T); return k === 'Home' ? 0 : k === 'End' ? st.T : undefined; } }, o)); }
    var hT = hd({ key: 'gc-t', label: 'Time', value: 0, chip: false, at: function(t){ return G && D ? nearCurve(Math.min(t, st.T)) : [0, 0]; }, pick: function(x){ return snap(x); }, tag: function(t){ return h1(t) + ' h'; }, tagSide: function(t){ return G && D ? side(Math.min(t, st.T)) : 'up'; }, valuetext: function(t){ return G && D ? h1(t) + ' hours, ' + countSay(val(D.L, Math.min(t, st.T)), st.lo) + ' living cells per milliliter' : ''; },
      onStart: moved, onInput: function(t){ st.t = t; tour.did('time'); render(); }, onEnd: refLater });
    function mk(n){ return hd({ key: 'gc-' + n, label: 'Point ' + n, value: TB.measure[n], chip: false, at: function(t){ return G && D ? nearCurve(Math.min(t, st.T)) : [0, 0]; }, pick: function(x){ return snap(x); }, tag: function(t){ return G && D ? n + ': ' + h1(t) + ' h' + (S.q ? ', ' + X.sciT(val(D.L, Math.min(t, st.T))) : '') : ''; }, tagSide: function(t){ return G && D ? sideAB(n, t) : 'up'; },
      valuetext: function(t){ return G && D ? h1(t) + ' hours, ' + X.sciSay(val(D.L, Math.min(t, st.T))) + ' cells per milliliter' : ''; }, onStart: moved, onInput: function(t){ st[n] = t; tour.did('pts'); render(); }, onEnd: refLater }); }
    var hA = mk('A'), hB = mk('B');
    var hD = hd({ key: 'gc-d', label: 'When the drug is added', value: 6, chip: false, at: function(t){ return G ? [xo(Math.min(t, st.T)), G.y0 - 20] : [0, 0]; }, pick: function(x){ return snap(x); }, tag: function(t){ return 'drug at ' + h1(t) + ' h'; }, tagSide: function(t){ return t > st.T * 0.6 ? 'left' : 'right'; }, valuetext: function(t){ return h1(t) + ' hours'; },
      onStart: moved, onInput: function(t){ st.at = t; tw = null; after = null; D = sampled(); tour.did('drug'); render(); }, onEnd: function(){ refLater(); say('Drug added at ' + h1(st.at) + ' hours. ' + cause.text()); } });
    hD.el.classList.add('gc-hd');
    function moved(){ cue.hide(true); play = null; if(tw){ D = tw.b; tw = null; after = null; } }
    // a press anywhere on the graph takes the nearest knob there
    svg.addEventListener('pointerdown', function(e){
      if(!G) return; var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if(x < G.x0 - 14 || x > G.x1 + 14 || y < G.y0 - 34 || y > G.y1 + 24) return;
      if(marks()){ (Math.abs(x - xo(st.A)) <= Math.abs(x - xo(st.B)) ? hA : hB).grab(e); } else if(!S.q){ if(st.tab === 'drug' && y < G.y0) hD.grab(e); else hT.grab(e); }
    });

    /* ---- the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'mbi-growth-t', text: 'Drag to let time pass', side: 'right', at: function(){ return G && D ? [xo(st.t), yo(val(D.L, st.t))] : [0, 0]; } });
    var tour = K.tour({ key: 'mbi-growth', label: 'Show me how', steps: [
      { id: 'time', text: 'Drag the point along the curve. The flask, the close up and the count follow. Watch where the line is straight.', target: function(){ return st.tab === 'measure' ? hA.knob : hT.knob; } },
      { id: 'pts', text: 'In “Measure doubling”, put A and B on the straight part. Each blue step is one doubling.', target: function(){ return tabs.el; } },
      { id: 'drug', text: 'In “Add a drug”, slide the drug to an earlier or later hour and see how the line bends.', target: function(){ return tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'gc-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      var fm = '<p><i>N</i> = <i>N</i><sub>0</sub> × 2<sup><i>n</i></sup>, &nbsp; <i>n</i> = log(<i>N</i> / <i>N</i><sub>0</sub>) / log 2, &nbsp; <i>g</i> = <i>t</i> / <i>n</i></p><p><i>N</i><sub>0</sub> is the count at the start, <i>N</i> the count at the end, <i>n</i> the number of doublings, <i>t</i> the time and <i>g</i> the generation time.</p>';
      if(S.q){ ref.innerHTML = fm + (S.q.done || S.q.p.type !== 'phase' ? '<p>Only the straight part of the curve gives a generation time.</p>' : ''); return; }
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The formulas</h3>' + fm +
        '<h3 class="ls-title-l">The four phases</h3>' + T.dataTable(['Phase', 'Living cells', 'What is going on'], [['Lag', 'flat, low', 'Cells make enzymes, copy DNA and grow in size.'], ['Log', 'steady climb', 'Every cell doubles at the same steady rate.'], ['Stationary', 'flat, high', 'Food is short. Few divide, and about as many die.'], ['Death', 'falling', 'More cells die than form.']], 'Phases of the growth curve') +
        '<h3 class="ls-title-l">Three kinds of drug</h3>' + T.dataTable(['The drug', 'Living cells', 'The broth', 'For example'], [['stops growth', 'stay level', 'stays as cloudy as it was', 'many drugs that block ribosomes'], ['bursts growing cells', 'fall, but only if they were growing', 'clears', 'penicillin'], ['kills every cell', 'fall', 'stays cloudy: dead cells stay whole', 'some disinfectants']], 'How each drug bends the curve') + '<p>What a drug does also depends on the species and the dose. Here every dose is high enough to work.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The flask stands in front of a card with lines. Below about 10 million cells per mL the broth still looks clear, although the cells have been doubling for hours.</p><p>The close up shows what the cells are doing, not how many there are. It keeps about the same number in view, and it runs much faster than real time.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>This is a computer model of one closed flask with a harmless laboratory strain of <i>E. coli</i>. The flask starts with 100,000 cells per mL and a 2 hour lag. Full broth can feed about 2 billion cells per mL, and here food is the only limit. In a real flask, oxygen or acid can end growth first.</p><p>How long each phase lasts differs a lot between species and conditions. Real bends are often more gradual. How fast each drug kills here is made up to show the shape of the line. Real rates depend on the drug, the dose and the strain, and a few cells often survive and may grow again. The graph stops at 100 cells per mL in “Add a drug”.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    function still(){ if(raf) cancelAnimationFrame(raf); raf = 0; tw = play = null; after = null; pipIn = null; D = sampled(); hT.value(st.t); if(st.A != null){ hA.value(st.A); hB.value(st.B); } if(st.at != null) hD.value(st.at); layout(true); render(); }
    function setTab(v){ cue.hide(false); st = TB[v]; tabs.value(v); head.purpose(PURP[v]); paintCtl(); still(); if(!K.reduced()) scene.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); say(PURP[v]); if(v === 'drug') tour.did('time'); refLater(); }

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'gc-q'), det = el('div', 'ls-drill-det'), pick = null, EXT = null;
    function drawQ(c, p, q){
      var o = '', d = q.done;
      if(p.type === 'measure') o = (d ? phaseNames(c, null) : '') + '<path class="gc-liv" d="' + line(D.L, 0, st.T) + '"/>' + (d ? steps(p.show[0], p.show[1]) : '') + (d ? p.show : [st.A, st.B]).map(function(t){ return drop(t, val(D.L, t)) + (d ? dot(t, val(D.L, t)) : ''); }).join('');
      else if(p.type === 'count') o = (d ? '<path class="gc-liv" d="' + line(D.L, 0, st.t) + '"/>' : '') + dot(0, p.a) + tx(xo(0) + 12, yo(p.a) + 20, 'N₀ = ' + X.com(p.a), 'gc-en is-liv') + (d && st.t >= p.t - 0.01 ? dot(p.t, p.key) + tx(xo(p.t) - 12, yo(p.key) - 8, 'N = ' + X.com(p.key), 'gc-en is-liv', 'end') : '');
      else if(p.type === 'lag'){
        o = d ? '<path class="gc-liv" d="' + line(D.L, 0, st.T) + '"/><path class="gc-dl is-m" d="M' + f1(xo(p.key)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(p.key) + 7, G.y0 + 14, 'lag ends', 'gc-en') : '';
        var lf = Math.floor(p.key); p.pts.forEach(function(x){
          var flat = x[0] <= p.key, alt = !G.wide || p.per === 1, X1 = xo(x[0]), Y = yo(x[1]), up = flat ? (lf - x[0]) % 2 : (p.pts.length - x[0]) % 2; o += dot(x[0], x[1]);
          o += flat ? tx(X1 + (x[0] ? 0 : 3), Y + (up && !G.wide ? -13 : 22), X.com(x[1]), 'gc-en is-liv', x[0] ? 'middle' : 'start') : alt && !up ? tx(X1 + 11, Y + 15, X.com(x[1]), 'gc-en is-liv') : tx(X1 - 11, Y + (alt ? -3 : 4), X.com(x[1]), 'gc-en is-liv', 'end'); });
      } else if(p.type === 'phase') o = (d ? phaseNames(c, p.mark) : '') + '<path class="gc-liv" d="' + line(D.L, 0, st.T) + '"/><path class="gc-dl is-m" d="M' + f1(xo(p.mark)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + dot(p.mark, val(D.L, p.mark)) + tx(clamp(xo(p.mark), G.x0 + 60, G.x1 - 60), G.y0 - (d ? 32 : 10), d && !G.wide ? '' : 'marker, ' + h1(p.mark) + ' h', 'gc-en', 'middle');
      else o = '<path class="gc-nod is-1" d="' + line(D.N, 0, st.T) + '"/><path class="gc-liv" d="' + line(D.L, 0, st.T) + '"/><path class="gc-nod is-1" d="M' + f1(G.x0 + 4) + ' ' + f1(G.y0 - 16) + 'h26"/>' + tx(G.x0 + 36, G.y0 - 11, 'first flask', 'gc-en is-nod') + '<path class="gc-liv" d="M' + f1(G.x0 + 128) + ' ' + f1(G.y0 - 16) + 'h26"/>' + tx(G.x0 + 160, G.y0 - 11, 'second flask', 'gc-en is-liv');
      return o;
    }
    function dot(t, v){ return '<circle class="gc-dot" cx="' + f1(xo(t)) + '" cy="' + f1(yo(v)) + '" r="' + (G.wide ? 7 : 6) + '"/>'; }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999); var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, tries: 0, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], U = { measure: 'minutes', count: 'cells per mL', lag: 'hours' }[p.type];
      st = q.st || (q.st = { tab: 'q', cult: p.cult, first: p.first, g: p.cult.g, food: p.cult.food, scale: 'log', T: p.T, lo: p.lo, t: p.type === 'phase' ? p.mark : 0, A: 1, B: Math.round(p.T * 0.75) });
      veil.hidden = p.type !== 'phase'; still(); s.done(false, 'quiz'); s.root.classList.remove('gc-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'gc-form'), msg = el('div', 'gc-msg'), sol = el('ol', 'gc-sol'), act = el('div', 'gc-act'), inp = null, opts = [], chk = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'gc-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){ var b = el('button', 'gc-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id); b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b); }); form.appendChild(ol);
      } else {
        var row = el('label', 'gc-in', '<input type="text" inputmode="' + (p.type === 'count' ? 'text' : 'decimal') + '" autocomplete="off" aria-label="Your answer, in ' + U + '"><span>' + U + '</span>'); inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri gc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.'); }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done || !inp) return; var r = inp.value.trim() ? window.MbiGrade.readNumber(inp.value) : null; answer({ v: r ? r.value : null, unit: r ? r.unit : '', A: st.A, B: st.B }); });
      function finish(sh){
        q.done = true; s.root.classList.add('gc-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = p.type === 'count' ? X.com(p.key) : X.num(p.key); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh ? ' is marked.' : '.') : ': ' + (p.type === 'count' ? X.com(p.key) : X.num(p.key)) + ' ' + U + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'gc-again', function(){ var sd = q.seed; S.q = Z.cur = { p: p, seed: sd, done: false, tries: 0, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'gc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record('growth-curve-lab', [{ id: 'growth-curve-lab:' + p.type + (p.answer ? '-' + p.answer : '') + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.level, diff: p.level === 'analyze' ? 3 : 2, group: p.type }]);
        T.event('microbiology-drill-check', { tool: 'growth-curve-lab', type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        veil.hidden = true; layout(true); refHtml(); if(!K.reduced()) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 320 });
        // the answer plays on the picture: the culture grows to its count
        if(p.type === 'count'){ if(K.reduced()){ st.t = p.t; render(); } else { play = { a: 0, b: p.t, k: 0, d: 1.6 }; run(); } }
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} if(window.innerWidth < 1000 && scene.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el, ctl].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      if(S.mode === 'explore' && quiz) EXT = st;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; s.root.classList.remove('gc-done'); veil.hidden = true; st = EXT || TB.grow; paintCtl(); still(); cue.show(); }
      refHtml(); if(user) T.event('microbiology-tool-mode', { tool: 'growth-curve-lab', mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gc-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    veil.hidden = true; paintCtl(); refHtml(); still();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } EXT = st; s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    // read by the checks, never by the page
    window.__gc = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; }, busy: function(){ return !!(tw || play); }, cause: function(){ return cause.text(); }, val: function(k, t){ return val(D[k], t); }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
