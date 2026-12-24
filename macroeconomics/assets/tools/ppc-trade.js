/* PPC and trade trainer page (simulator, free; docs/apmacro-spec.md section 6; tools v2:
   docs/tools-v2-apmacro-ppc-trade-brief.md). Model: ApMacroMath.ppcTrade (macroeconomics/assets/tools/math/ppc-trade.js);
   frame: ApMacroTools.kit2 (Explore on the kit, Test yourself the shared drill).
   EXPLORE: explore() below, three tabs on one drawn stage; every graph is drawn here in CSS px (the PPCs are data):
     The PPC              an island of ten workers between a pizza kitchen and a robot factory. Each worker makes 5
                          robots or some pizzas; moving the point along the PPC moves one worker at a time, cheapest
                          first, so each segment's slope is that worker's opportunity cost (drawn as a step: +5 robots,
                          minus the pizzas). Bowed (workers differ) or straight (all alike); a press inside leaves workers
                          idle; events shift the curve or drop the economy inside it.
     Who has the advantage two countries' straight PPCs with their ends as knobs; the table on the picture in output or
                          input (hours) form; absolute and comparative advantage named from it.
     Gains from trade     each country on its own PPC; Specialize and trade sends production to its corner, the terms
                          of trade knob turns the trade line, and consumption lands beyond the PPC when the terms lie
                          between the two opportunity costs.
   TEST YOURSELF: points and shifts, opportunity cost from a table, comparative advantage from output and from input
   data, terms of trade (record ids ppc-trade:<context>:<step>). */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, G = window.ApMacroGraph, P = window.ApMacroPlot;
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers & rules'); })();
  if(!T || !M || !M.ppcTrade || M.ppcTrade.stub || !G || !P) return;
  var PT = M.ppcTrade, esc = T.esc, n = PT.n;

  T.mount('ppc-trade', function(app, data){
    T.kit2(app, { slug: 'ppc-trade',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ============================================================ explore (tools v2) */
  function f1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function nn(v){ return n(Math.round(v * 100) / 100); }
  /* The island's workers: each makes 5 robots, or the pizzas listed (cheapest robot makers first). Bowed: they differ,
     so each one moved costs more pizzas per robot; straight: all alike. */
  var BOWED = [4, 5, 6, 7, 8, 10, 12, 14, 16, 18], SAME = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10], RPW = 5;
  function crew(shape, ev){
    var p = (shape === 'straight' ? SAME : BOWED).slice(), k = 1;
    if(ev === 'more') p = p.concat(shape === 'straight' ? [10, 10] : [9, 11]).sort(function(a, b){ return a - b; });
    if(ev === 'disaster') p = p.filter(function(v, i){ return i !== 3 && i !== 6; });
    // better robot technology: each worker makes 6 robots instead of 5 (pizzas unchanged), so the curve pivots out along the robot axis
    if(ev === 'tech') k = 1.2;
    return { p: p, r: RPW * k, k: 1, N: p.length };
  }
  function pizzasAt(c, kr, idle){ var s = 0; for(var j = kr + (idle || 0); j < c.N; j++) s += c.p[j]; return Math.round(s * c.k * 100) / 100; }
  function robotsAt(c, kr){ return Math.round(kr * c.r * 100) / 100; }
  var AV = [10, 12, 15, 20, 24, 30, 40, 60];
  var GOODS = ['Wheat', 'Cloth'];

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var items = [{ value: 'ppc', label: 'The PPC', short: 'PPC' }, { value: 'adv', label: 'Who has the advantage', short: 'Advantage' }, { value: 'trade', label: 'Gains from trade', short: 'Trade' }];
    var st = { tab: 'ppc', mode: 'explore',
      p: { shape: 'bowed', ev: null, prevEv: null, kr: 4, idle: 0, skr: 4, sidle: 0, out: false, last: null, bkr: 4, bidle: 0, g: 1 },
      a: { A: { x: 40, y: 20 }, B: { x: 30, y: 30 }, view: 'output', last: null },
      t: { sc: 0, on: false, t: 0.75, son: 0, sT: 0.75 } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(items.some(function(i){ return i.value === q0; })) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false;
    var stage = document.createElement('div'); stage.className = 'ptx';
    var tabs = K.tabs({ label: 'PPC and trade', value: st.tab, big: true, items: items, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { ppc: 'Each extra robot costs more pizzas along a bowed PPC', adv: 'The lower opportunity cost wins the comparative advantage', trade: 'Trade on terms between the two costs, and both consume beyond their PPC' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'ptx-scene';
    sceneBox.innerHTML = '<svg class="ptx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PPC and trade picture" data-ls-text="keep"><g class="ptx-bg"></g><g class="ptx-fg"></g><g class="ptx-gr"></g></svg><div class="ptx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.ptx-bg'), gFg = svg.querySelector('.ptx-fg'), gGr = svg.querySelector('.ptx-gr'), fade = sceneBox.querySelector('.ptx-fade');
    var layer = K.layer(sceneBox);
    function segEl(label, list, cls){ var e = document.createElement('div'); e.className = 'ptx-seg ' + cls; e.setAttribute('role', 'group'); e.setAttribute('aria-label', label);
      e.innerHTML = list.map(function(it){ return '<button type="button" data-v="' + esc(String(it.value)) + '" aria-pressed="false"><span class="ptx-l">' + esc(it.label) + '</span><span class="ptx-s">' + esc(it.short || it.label) + '</span></button>'; }).join(''); layer.el.appendChild(e); return e; }
    function press(e, v){ [].forEach.call(e.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
    var segShape = segEl('The curve', [{ value: 'bowed', label: 'Bowed' }, { value: 'straight', label: 'Straight' }], 'is-shape');
    var segEv = segEl('Something happens', [{ value: 'tech', label: 'Better robot technology', short: 'Robot tech' }, { value: 'more', label: 'More workers', short: 'More workers' }, { value: 'disaster', label: 'A disaster', short: 'Disaster' }, { value: 'recession', label: 'A recession', short: 'Recession' }, { value: 'reset', label: 'Start over', short: 'Start over' }], 'is-ev');
    var segView = segEl('The table shows', [{ value: 'output', label: 'Output', short: 'Output' }, { value: 'input', label: 'Hours (input)', short: 'Hours' }], 'is-view');
    var segSc = segEl('The countries', PT.SCENARIOS.map(function(s, i){ return { value: i, label: s.goods[0] + ' and ' + s.goods[1], short: s.goods[0] }; }), 'is-sc');
    var segOn = segEl('Trade', [{ value: 'off', label: 'On their own', short: 'Alone' }, { value: 'on', label: 'Specialize and trade', short: 'Trade' }], 'is-on');
    press(segShape, 'bowed'); press(segView, 'output'); press(segSc, 0); press(segOn, 'off');
    var lines = document.createElement('div'); lines.className = 'ptx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    // a layer is rebuilt only when its markup changed (a drag repaints the graph, not the whole scene); the live region
    // and the picture's name only when their words did
    function setH(el, h){ if(el.__h !== h){ el.__h = h; el.innerHTML = h; } }
    function sayAll(label){ var t = cause.text(); if(live.__t !== t){ live.__t = t; live.textContent = t; } if(svg.__l !== label){ svg.__l = label; svg.setAttribute('aria-label', label); } }
    var ref = document.createElement('div'); ref.className = 'ls-sec ptx-ref';
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, fs, cls, lo, hi){ var w = tw(t, fs, 900) + 18, h = fs + 12, x0 = clamp(x - w / 2, lo, hi - w); return '<g class="ptx-pill ' + (cls || '') + '"><rect x="' + f1(x0) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }

    /* A graph frame in CSS px: r = { x, y, w, h } the plot box, xm / ym the data maxima; axis titles and the ticks given. */
    function frameG(r, xm, ym, xl, yl, xt, yt){
      var X = function(v){ return r.x + v / xm * r.w; }, Y = function(v){ return r.y + r.h - v / ym * r.h; }, o = '';
      o += '<path class="ptx-axis" d="M' + f1(r.x) + ' ' + f1(r.y - 4) + 'V' + f1(r.y + r.h) + 'H' + f1(r.x + r.w + 4) + '"/>';
      o += tx(r.x + r.w / 2, r.y + r.h + 38, xl, 'ptx-at', 'middle', 12.5);
      o += '<text class="ptx-at" transform="translate(' + f1(r.x - 40) + ' ' + f1(r.y) + ') rotate(-90)" text-anchor="end" style="font-size:12.5px">' + esc(yl) + '</text>';
      (xt || []).forEach(function(v){ o += '<path class="ptx-tk" d="M' + f1(X(v)) + ' ' + f1(r.y + r.h) + 'v5"/>' + tx(X(v), r.y + r.h + 17, n(v), 'ptx-tl', 'middle', 12); });
      (yt || []).forEach(function(v){ o += '<path class="ptx-tk" d="M' + f1(r.x - 5) + ' ' + f1(Y(v)) + 'h5"/>' + tx(r.x - 8, Y(v) + 4, n(v), 'ptx-tl', 'end', 12); });
      return { X: X, Y: Y, svg: o, gx: function(px){ return (px - r.x) / r.w * xm; }, gy: function(py){ return (r.y + r.h - py) / r.h * ym; } };
    }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 620; return clamp(window.innerHeight - (sc.top + window.scrollY) - 120, 430, 700); }
    function geo(W){
      var g = { W: W, phone: W < 700 }, H = availH(g.phone), ph = g.phone;
      g.f = ph ? 12 : 13;
      if(st.tab === 'ppc'){
        if(ph){ g.ctl = { y: 6 }; g.scene = { x0: 8, x1: W - 8, y0: 156, y1: 314 }; var gw = Math.min(W - 70, 340); g.plot = { x: 58, y: 342, w: gw, h: Math.round(gw * 0.78) }; H = g.plot.y + g.plot.h + 44; }
        else { g.ctl = { y: 6 }; var ph2 = H - 60 - 50; var gw2 = Math.min(W * 0.42, ph2 * 1.15, 560); g.plot = { x: W - gw2 - 30, y: 70, w: gw2, h: Math.min(ph2, gw2 * 0.86) }; g.scene = { x0: 12, x1: g.plot.x - 76, y0: 60, y1: g.plot.y + g.plot.h + 36 }; H = Math.max(H, g.scene.y1 + 8); }
      } else if(st.tab === 'adv'){
        if(ph){ g.ctl = { y: 6 }; var gw3 = Math.min(W - 76, 340); g.plot = { x: 58, y: 66, w: gw3, h: Math.round(gw3 * 0.72) }; g.card = { x0: 8, x1: W - 8, y0: g.plot.y + g.plot.h + 46 }; g.card.y1 = g.card.y0 + 236; H = g.card.y1 + 8; }
        else { g.ctl = { y: 6 }; var gw4 = Math.min(W * 0.46, (H - 120) * 1.3, 600); g.plot = { x: 70, y: 66, w: gw4, h: Math.min(H - 120, gw4 * 0.78) }; g.card = { x0: g.plot.x + gw4 + 50, x1: W - 12, y0: 60 }; g.card.y1 = Math.max(g.card.y0 + 270, g.plot.y + g.plot.h + 40); H = Math.max(H, g.card.y1 + 10, g.plot.y + g.plot.h + 46); }
      } else {
        if(ph){ g.ctl = { y: 6 }; var gw5 = Math.min(W - 76, 330), gh = Math.round(gw5 * 0.42); g.plots = [{ x: 58, y: 120, w: gw5, h: gh }, { x: 58, y: 120 + gh + 124, w: gw5, h: gh }]; g.ruler = { x0: 84, x1: W - 84, y: 120 + 2 * gh + 124 + 66 }; H = g.ruler.y + 62; }
        else { g.ctl = { y: 6 }; var gw6 = Math.min((W - 200) / 2, 460), gh2 = Math.min(H - 220, gw6 * 0.66); g.plots = [{ x: 72, y: 78, w: gw6, h: gh2 }, { x: W - gw6 - 40, y: 78, w: gw6, h: gh2 }]; g.ruler = { x0: Math.max(80, W * 0.18), x1: W - Math.max(80, W * 0.18), y: 78 + gh2 + 88 }; H = Math.max(H, g.ruler.y + 58); }
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- the PPC: the point knob and the events */
    function crewNow(){ return crew(st.p.shape, st.p.ev); }
    function fp(){ var c = crewNow(), old = st.p.prevEv !== undefined && st.p.prevEv !== st.p.ev ? crew(st.p.shape, st.p.prevEv) : null; var xm = Math.max(c.N * c.r, old ? old.N * old.r : 0, 60) * 1.12, ym = Math.max(pizzasAt(c, 0, 0), old ? pizzasAt(old, 0, 0) : 0, 120) * 1.12; return frameG(Gm.plot, xm, ym, 'Robots', 'Pizzas'); }
    // the drawn point: on (or inside) the PPC, between whole workers while it glides
    function ptAt(c, kr, idle){
      var k0 = Math.floor(kr), k1 = Math.min(c.N, k0 + 1), fk = kr - k0, i0 = Math.floor(idle), fi = idle - i0;
      function y(k, i){ return pizzasAt(c, Math.min(c.N, k), Math.min(Math.max(0, c.N - Math.min(c.N, k)), i)); }
      var ya = y(k0, i0) + (y(k0, i0 + 1) - y(k0, i0)) * fi, yb = y(k1, i0) + (y(k1, i0 + 1) - y(k1, i0)) * fi;
      return [kr * c.r, ya + (yb - ya) * fk];
    }
    var kP = K.handle(layer, { key: 'apmacro-ptx-pt', label: 'The economy’s point: drag it along the PPC (left or right moves one worker), or into the curve to leave workers idle (up or down)', value: 400, min: 0, max: 1400,
      at: function(){ if(!Gm || st.tab !== 'ppc') return null; var f = fp(), p = ptAt(crewNow(), st.p.skr, st.p.sidle); return [f.X(p[0]), f.Y(p[1])]; },
      pick: function(x, y){ if(!Gm) return null; var f = fp(), c = crewNow(), xd = f.gx(x), yd = f.gy(y), kr = clamp(Math.round(xd / c.r), 0, c.N), yOn = pizzasAt(c, kr, 0);
        if(yd > yOn + 3){ st.p.out = true; return kr * 100; }
        st.p.out = false; var best = 0, bd = Infinity; for(var i = 0; i <= c.N - kr; i++){ var d = Math.abs(pizzasAt(c, kr, i) - yd); if(d < bd){ bd = d; best = i; } } return kr * 100 + best; },
      keys: function(v, key){ var c = crewNow(), kr = Math.floor(v / 100), id = v % 100;
        if(key === 'ArrowRight'){ kr = Math.min(c.N, kr + 1); id = Math.min(id, c.N - kr); } else if(key === 'ArrowLeft'){ kr = Math.max(0, kr - 1); }
        else if(key === 'ArrowDown') id = Math.min(c.N - kr, id + 1); else if(key === 'ArrowUp') id = Math.max(0, id - 1); else if(key === 'Home'){ kr = 0; id = 0; } else if(key === 'End'){ kr = c.N; id = 0; } else return undefined;
        return kr * 100 + id; },
      dir: function(){ return 0; }, chipSide: function(){ return 'down'; },
      valuetext: function(v){ var c = crewNow(), kr = Math.floor(v / 100), id = v % 100; return robotsAt(c, kr) + ' robots and ' + nn(pizzasAt(c, kr, id)) + ' pizzas' + (id ? ', ' + id + ' workers idle: inside the PPC' : ': on the PPC'); },
      onStart: function(){ dragging = true; st.p.bkr = st.p.kr; st.p.bidle = st.p.idle; },
      onInput: function(v){ hideCue(true); tourDid('move'); var c = crewNow(); st.p.kr = clamp(Math.floor(v / 100), 0, c.N); st.p.idle = clamp(v % 100, 0, c.N - st.p.kr); st.p.last = 'move'; ease(); },
      onEnd: function(){ dragging = false; st.p.out = false; paint(); } });
    segShape.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('shape'); st.p.shape = b.getAttribute('data-v'); press(segShape, st.p.shape); st.p.ev = null; st.p.prevEv = null; press(segEv, ''); st.p.last = 'shape'; var c = crewNow(); st.p.kr = Math.min(st.p.kr, c.N); st.p.idle = 0; st.p.g = 1; xfade(); ease(); });
    segEv.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('event'); var v = b.getAttribute('data-v'), P0 = st.p;
      if(v === 'reset'){ P0.ev = null; P0.prevEv = null; P0.kr = 4; P0.idle = 0; P0.last = 'reset'; press(segEv, ''); P0.g = 1; xfade(); ease(); return; }
      if(v === 'recession'){ P0.bkr = P0.kr; P0.bidle = P0.idle; P0.idle = Math.min(3, crewNow().N - P0.kr); P0.last = 'recession'; press(segEv, v); ease(); return; }
      P0.prevEv = P0.ev; P0.ev = v; P0.last = v; press(segEv, v); var c = crewNow(); P0.kr = Math.min(P0.kr, c.N); P0.idle = 0; P0.sidle = 0; P0.skr = P0.kr; P0.g = 0; ease(); });

    /* ---------------------------------------------------- Who has the advantage: the four ends */
    var ENDS = [['A', 'x'], ['A', 'y'], ['B', 'x'], ['B', 'y']];
    function fa(){ return frameG(Gm.plot, 66, 66, GOODS[0] + ' (tons)', GOODS[1] + ' (tons)'); }
    var kEnd = ENDS.map(function(e, i){
      var who = e[0] === 'A' ? 'Avalon' : 'Brio', good = e[1] === 'x' ? GOODS[0].toLowerCase() : GOODS[1].toLowerCase();
      return K.handle(layer, { key: 'apmacro-ptx-end', label: who + ': the most ' + good + ' it can make; drag along the axis or use the arrow keys', value: st.a[e[0]][e[1]], min: 10, max: 60, chip: i === 0 ? undefined : false, quiet: e[0] === 'B',
        at: function(v){ if(!Gm || st.tab !== 'adv') return null; var f = fa(); return e[1] === 'x' ? [f.X(v), f.Y(0)] : [f.X(0), f.Y(v)]; },
        pick: function(x, y){ var f = fa(), d = e[1] === 'x' ? f.gx(x) : f.gy(y), b = AV[0]; AV.forEach(function(v){ if(Math.abs(v - d) < Math.abs(b - d)) b = v; }); return b; },
        keys: function(v, key){ var i2 = AV.indexOf(v); if(key === 'ArrowRight' || key === 'ArrowUp') return AV[Math.min(AV.length - 1, i2 + 1)]; if(key === 'ArrowLeft' || key === 'ArrowDown') return AV[Math.max(0, i2 - 1)]; if(key === 'Home') return AV[0]; if(key === 'End') return AV[AV.length - 1]; return undefined; },
        dir: function(){ return e[1] === 'x' ? 0 : 90; }, tag: function(v){ return e[1] === 'x' ? '' : ''; },
        valuetext: function(v){ return who + ' can make at most ' + v + ' tons of ' + good; },
        onStart: function(){ dragging = true; }, onInput: function(v){ hideCue(true); tourDid('end'); st.a[e[0]][e[1]] = v; st.a.last = e[0]; paint(); }, onEnd: function(){ dragging = false; paint(); } });
    });
    segView.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('view'); st.a.view = b.getAttribute('data-v'); press(segView, st.a.view); xfade(); paint(); });

    /* ---------------------------------------------------- Gains from trade: the terms knob */
    function scen(){ return PT.SCENARIOS[st.t.sc]; }
    function tRange(){ var R = PT.trade(scen(), 1, false); return { lo: R.lo, hi: R.hi, a: 0.15, b: 1.6 }; }   // every scenario's band lies inside 0.15 to 1.6
    var kT = K.drag(layer, { key: 'apmacro-ptx-terms', label: 'Terms of trade: drag to set how much of the second good one unit of the first trades for', min: 0.15, max: 1.6, step: 0.05, value: 0.75, track: [0, 0, 1, 0],
      valuetext: function(v){ var s = scen(); return '1 ' + s.goods[0].toLowerCase() + ' trades for ' + nn(v) + ' ' + s.goods[1].toLowerCase(); },
      tag: function(v){ var s = scen(); return '1 ' + s.goods[0].toLowerCase() + ' = ' + nn(v) + ' ' + s.goods[1].toLowerCase(); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('terms'); st.t.t = v; ease(); }, onEnd: function(){ paint(); } });
    segSc.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.t.sc = +b.getAttribute('data-v'); press(segSc, st.t.sc); var R = tRange(); st.t.t = st.t.sT = Math.round((R.lo + R.hi) / 2 * 20) / 20; xfade(); layoutNow(true); });
    segOn.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('on'); st.t.on = b.getAttribute('data-v') === 'on'; press(segOn, st.t.on ? 'on' : 'off'); ease(); });

    var cueP = K.cue(layer, { key: 'apmacro-ptx', text: 'Drag the point along the curve', side: 'right', at: function(){ if(!Gm || !Gm.plot) return [0, 0]; var f = fp(), p = ptAt(crewNow(), st.p.skr, st.p.sidle); return [f.X(p[0]) + 22, f.Y(p[1]) + 40]; } });
    var cueA = K.cue(layer, { key: 'apmacro-ptx-a', text: 'Drag an end of a PPC', side: 'left', at: function(){ if(!Gm || !Gm.plot) return [0, 0]; var f = fa(); return [f.X(st.a.A.x) - 18, f.Y(0) - 34]; } });
    var cueT = K.cue(layer, { key: 'apmacro-ptx-t', text: 'Pick Specialize and trade', side: 'left', at: function(){ return Gm && Gm.onAt ? Gm.onAt : [0, 0]; } });
    var cueTp = K.cue(layer, { key: 'apmacro-ptx-t', text: 'Pick Trade', side: 'right', at: function(){ return Gm && Gm.onAt ? Gm.onAt : [0, 0]; } });
    var cuePp = K.cue(layer, { key: 'apmacro-ptx', text: 'Drag the point', side: 'right', at: function(){ if(!Gm || !Gm.plot) return [0, 0]; var f = fp(), p = ptAt(crewNow(), st.p.skr, st.p.sidle); return [f.X(p[0]) + 22, f.Y(p[1]) + 40]; } });
    var CUES = [cueP, cuePp, cueA, cueT, cueTp];
    function cueNow(){ return st.tab === 'ppc' ? (Gm && Gm.phone ? cuePp : cueP) : st.tab === 'adv' ? cueA : (Gm && Gm.phone ? cueTp : cueT); }
    function hideCue(u){ CUES.forEach(function(c){ if(c.active()) c.hide(u); }); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; var had = CUES.some(function(c){ return c.active(); }); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cueNow().show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var moving = false;
        function go(o, k, sk, tol, rate){ var d = o[k] - o[sk]; if(Math.abs(d) < tol){ o[sk] = o[k]; return; } moving = true; o[sk] += d * Math.min(1, rate * dt); }
        go(st.p, 'kr', 'skr', 0.004, 13); go(st.p, 'idle', 'sidle', 0.004, 13);
        if(st.p.g == null) st.p.g = 1; if(st.p.g < 1){ st.p.g = Math.min(1, st.p.g + dt * 2.2); moving = moving || st.p.g < 1; }
        st.t.onv = st.t.on ? 1 : 0; go(st.t, 'onv', 'son', 0.004, 6); go(st.t, 't', 'sT', 0.002, 9);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ st.p.skr = st.p.kr; st.p.sidle = st.p.idle; st.p.g = 1; st.t.son = st.t.on ? 1 : 0; st.t.onv = st.t.son; st.t.sT = st.t.t; }

    /* ---------------------------------------------------- tab 1: the PPC */
    function curvePts(c){ var a = []; for(var k = 0; k <= c.N; k++) a.push([k * c.r, pizzasAt(c, k, 0)]); return a; }
    function yOnPoly(pts, x){ if(x <= 0) return pts[0][1]; for(var i = 1; i < pts.length; i++) if(x <= pts[i][0] + 1e-9){ var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 0; }
    function person(x, y, s, cls, num){ return '<g class="ptx-wk ' + cls + '"><circle cx="' + f1(x) + '" cy="' + f1(y - 19 * s) + '" r="' + f1(4.6 * s) + '"/><path d="M' + f1(x - 6 * s) + ' ' + f1(y) + 'v' + f1(-8 * s) + 'a' + f1(6 * s) + ' ' + f1(6 * s) + ' 0 0 1 ' + f1(12 * s) + ' 0v' + f1(8 * s) + 'z"/></g>' + (num != null ? tx(x, y + 13, num, 'ptx-wn', 'middle', 11) : ''); }
    function paintPpc(){
      var g = Gm, P0 = st.p, c = crewNow(), f = fp(), S = g.scene, ph = g.phone, set = P0.skr === P0.kr && P0.sidle === P0.idle && P0.g >= 1 && !dragging;
      var oldC = P0.prevEv !== P0.ev ? crew(P0.shape, P0.prevEv) : null, newPts = curvePts(c), oldPts = oldC ? curvePts(oldC) : null;
      var bg = '', fg = '';
      // the island: the kitchen on the left, the factory on the right, a bench between for idle workers
      bg += '<rect class="ptx-sea" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(S.x1 - S.x0) + '" height="' + f1(S.y1 - S.y0) + '" rx="12"/>';
      var iy0 = S.y0 + (ph ? 8 : 16), iy1 = S.y1 - (ph ? 8 : 16), ix0 = S.x0 + 10, ix1 = S.x1 - 10;
      bg += '<rect class="ptx-isl" x="' + f1(ix0) + '" y="' + f1(iy0) + '" width="' + f1(ix1 - ix0) + '" height="' + f1(iy1 - iy0) + '" rx="' + (ph ? 26 : 40) + '"/>';
      var Wd = ix1 - ix0, bw = Wd * 0.36, bh = Math.min((iy1 - iy0) * (ph ? 0.36 : 0.34), 120), gy = iy0 + bh + (ph ? 22 : 34);
      var kx = ix0 + 12, fx = ix1 - 12 - bw;
      bg += '<g class="ptx-kitchen"><rect x="' + f1(kx) + '" y="' + f1(gy - bh) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="4"/><path class="ptx-awn" d="M' + f1(kx - 3) + ' ' + f1(gy - bh * 0.7) + 'h' + f1(bw + 6) + 'l-4 ' + f1(bh * 0.14) + 'h' + f1(-(bw - 2)) + 'z"/><rect class="ptx-win" x="' + f1(kx + bw * 0.15) + '" y="' + f1(gy - bh * 0.5) + '" width="' + f1(bw * 0.7) + '" height="' + f1(bh * 0.3) + '"/></g>';
      bg += '<g class="ptx-factory"><path d="M' + f1(fx) + ' ' + f1(gy) + 'V' + f1(gy - bh * 0.7) + 'l' + f1(bw * 0.25) + ' ' + f1(-bh * 0.18) + 'v' + f1(bh * 0.18) + 'l' + f1(bw * 0.25) + ' ' + f1(-bh * 0.18) + 'v' + f1(bh * 0.18) + 'l' + f1(bw * 0.25) + ' ' + f1(-bh * 0.18) + 'v' + f1(bh * 0.18) + 'V' + f1(gy - bh) + 'h' + f1(bw * 0.12) + 'V' + f1(gy) + 'z"/><rect class="ptx-win" x="' + f1(fx + bw * 0.1) + '" y="' + f1(gy - bh * 0.45) + '" width="' + f1(bw * 0.6) + '" height="' + f1(bh * 0.22) + '"/></g>';
      var pt = ptAt(c, P0.skr, P0.sidle), robots = Math.round(pt[0]), pizzas = Math.round(pt[1]);
      fg += tx(kx + bw / 2, gy - bh - 8, (ph ? 'Pizzas ' : 'Pizza kitchen: ') + pizzas, 'ptx-out is-p', 'middle', ph ? 12 : 14);
      fg += tx(fx + bw / 2, gy - bh - 8, (ph ? 'Robots ' : 'Robot factory: ') + robots, 'ptx-out is-r', 'middle', ph ? 12 : 14);
      var bx0 = kx + bw + 12, bx1 = fx - 12;
      bg += '<rect class="ptx-bench" x="' + f1(bx0) + '" y="' + f1(gy - 8) + '" width="' + f1(Math.max(8, bx1 - bx0)) + '" height="6" rx="2"/>';
      if(!ph) fg += tx((bx0 + bx1) / 2, gy - 8 - 40 * Math.max(1, (iy1 - gy) / 170), 'Bench: idle', 'ptx-bl', 'middle', 11.5);
      // the workers: robot makers in front of the factory, cooks at the kitchen, idle ones on the bench
      var s = ph ? 0.78 : clamp((iy1 - gy) / 200, 1, 2), per = Math.max(3, Math.floor(bw / ((ph ? 25 : 30) * s))), rowH = (ph ? 36 : 46) * s, wy0 = gy + (ph ? 30 : 40) * s;
      function slot(x0, w, idx){ var r = Math.floor(idx / per), cI = idx % per; return [x0 + (cI + 0.5) * (w / per), wy0 + r * rowH]; }
      var nI = Math.max(1, Math.ceil(c.N / 2)), bsp = (bx1 - bx0) / Math.max(1, Math.min(c.N, 5));
      var idleN = 0;
      for(var j = 0; j < c.N; j++){
        var rs = clamp(P0.skr - j, 0, 1), is = clamp(P0.skr + P0.sidle - j, 0, 1) - rs, ks = 1 - rs - is;
        var a = slot(fx, bw, j), b = slot(kx, bw, c.N - 1 - j), q = [bx0 + bsp * ((j - Math.floor(P0.kr)) % 5 + 0.5), gy - 9];
        var x = a[0] * rs + q[0] * is + b[0] * ks, y = a[1] * rs + q[1] * is + b[1] * ks;
        if(is > 0.5) idleN++;
        var roomy = is > 0.5 ? bsp >= 24 : true;
        fg += person(x, y, s, rs > 0.5 ? 'is-r' : is > 0.5 ? 'is-i' : 'is-p', roomy ? nn(c.p[j] * c.k) : null);
      }
      // what the island makes: one pizza per 5 pizzas, one robot per 5 robots (wide screens, where there is room)
      if(!ph){
        var py0 = S.y1 - 74, nPz = Math.round(pizzas / 5), nRb = Math.round(robots / 5), sp = Math.min(14, (bw + 30) / Math.max(1, 20)), o2 = '';
        for(var a1 = 0; a1 < nPz; a1++) o2 += '<circle class="ptx-pz" cx="' + f1(kx + 8 + (a1 % 20) * sp) + '" cy="' + f1(py0 - Math.floor(a1 / 20) * 13) + '" r="5.6"/>';
        for(var a2 = 0; a2 < nRb; a2++) o2 += '<rect class="ptx-rb2" x="' + f1(fx + 2 + (a2 % 20) * sp) + '" y="' + f1(py0 - 6 - Math.floor(a2 / 20) * 13) + '" width="10" height="11" rx="2"/>';
        bg += o2; fg += tx(kx, py0 + 22, 'Made: ' + pizzas + ' pizzas', 'ptx-made is-p', 'start', 12) + tx(fx, py0 + 22, 'Made: ' + robots + ' robots', 'ptx-made is-r', 'start', 12);
        g.piles = { pz: nPz, rb: nRb };
        fg += tx((S.x0 + S.x1) / 2, S.y1 - 25, 'Each worker makes ' + nn(c.r) + ' robots, or the pizzas under their feet (one pizza drawn per 5)', 'ptx-cap', 'middle', 12);
      }
      // the graph: the PPC from the workers (bowed: each segment is one worker; its slope is that worker's opportunity cost)
      var o = f.svg, xmax = c.N * c.r;
      // the point's amounts on the axes (guides from the point), and the most of each good where they are clear of them
      (function(){ var X0 = f.X(pt[0]), Y0 = f.Y(pt[1]), ax = g.plot.x, ay = g.plot.y + g.plot.h;
        o += '<path class="ptx-guide" d="M' + f1(ax) + ' ' + f1(Y0) + 'H' + f1(X0) + 'V' + f1(ay) + '"/>';
        o += tx(X0, ay + 17, String(robots), 'ptx-tl is-pt', 'middle', 12) + tx(ax - 8, Y0 + 4, String(pizzas), 'ptx-tl is-pt', 'end', 12);
        var xm0 = f.X(xmax), ym0 = f.Y(pizzasAt(c, 0, 0));
        if(Math.abs(xm0 - X0) > 34) o += tx(xm0, ay + 17, n(xmax), 'ptx-tl', 'middle', 12);
        if(Math.abs(ym0 - Y0) > 18) o += tx(ax - 8, ym0 + 4, n(pizzasAt(c, 0, 0)), 'ptx-tl', 'end', 12); })();
      var pts = newPts;
      if(oldPts && P0.g < 1){ var xm = Math.max(xmax, oldC.N * oldC.r), arr = []; for(var i = 0; i <= 60; i++){ var xx = xm * i / 60, yN = xx <= xmax + 1e-9 ? yOnPoly(newPts, xx) : 0, yO = xx <= oldC.N * oldC.r + 1e-9 ? yOnPoly(oldPts, xx) : 0; arr.push([xx, yO + (yN - yO) * P0.g]); } pts = arr; }
      if(oldPts){ o += '<path class="ptx-curve is-old" d="' + oldPts.map(function(p, i){ return (i ? 'L' : 'M') + f1(f.X(p[0])) + ' ' + f1(f.Y(p[1])); }).join('') + '"/>'; o += '<text class="ptx-cl is-old" x="' + f1(f.X(oldC.N * oldC.r) + 6) + '" y="' + f1(f.Y(0) - 26) + '">PPC<tspan class="ptx-sub" dy="4">1</tspan></text>'; }
      o += '<path class="ptx-curve" d="' + pts.map(function(p, i){ return (i ? 'L' : 'M') + f1(f.X(p[0])) + ' ' + f1(f.Y(Math.max(0, p[1]))); }).join('') + '"/>';
      if(P0.g >= 1){ newPts.forEach(function(p){ o += '<circle class="ptx-kink" cx="' + f1(f.X(p[0])) + '" cy="' + f1(f.Y(p[1])) + '" r="2.4"/>'; }); }
      o += '<text class="ptx-cl" x="' + f1(f.X(xmax) + 6) + '" y="' + f1(f.Y(0) - 8) + '">PPC' + (oldPts ? '<tspan class="ptx-sub" dy="4">2</tspan>' : '') + '</text>';
      // the next worker's step: +robots across, -pizzas down; the slope is the cost of one robot
      var kI = Math.round(P0.skr), onC = set && P0.idle === 0 && P0.kr < c.N;
      if(onC){
        var x0 = f.X(robotsAt(c, P0.kr)), y0 = f.Y(pizzasAt(c, P0.kr, 0)), x1 = f.X(robotsAt(c, P0.kr + 1)), y1 = f.Y(pizzasAt(c, P0.kr + 1, 0)), cost = c.p[P0.kr] * c.k;
        o += '<path class="ptx-step" d="M' + f1(x0) + ' ' + f1(y0) + 'H' + f1(x1) + 'V' + f1(y1) + '"/><path class="ptx-slope" d="M' + f1(x0) + ' ' + f1(y0) + 'L' + f1(x1) + ' ' + f1(y1) + '"/>';
        var lab = '+' + nn(c.r) + ' robots cost ' + nn(cost) + ' pizzas: ' + nn(cost / c.r) + ' each';
        o += pill(x1 + 24 + tw(lab, 12.5, 900) / 2, Math.max(g.plot.y + 12, y0 - 34), lab, 12.5, 'ptx-costp', g.plot.x + 30, g.W - 6);
      }
      o += '<circle class="ptx-pt" cx="' + f1(f.X(pt[0])) + '" cy="' + f1(f.Y(pt[1])) + '" r="6"/>';
      if(P0.out && dragging) o += pill(f.X(pt[0]), f.Y(pt[1]) - 40, 'Out of reach with these workers', 12.5, 'ptx-outp', g.plot.x - 40, g.plot.x + g.plot.w + 20);
      else if(set && P0.idle > 0) o += pill(f.X(pt[0]) - 24 - tw(P0.idle + ' idle: inside the PPC', 12.5, 900) / 2, f.Y(pt[1]) + 34, P0.idle + ' idle: inside the PPC', 12.5, 'ptx-idlep', g.plot.x - 40, g.plot.x + g.plot.w + 20);
      setH(gBg, bg); setH(gFg, fg); setH(gGr, o);
      kP.place(); kP.value(P0.kr * 100 + P0.idle);
      segShape.style.left = ph ? '10px' : ''; segShape.style.right = ph ? '' : '10px'; segShape.style.top = g.ctl.y + 'px';
      segEv.style.left = '10px'; segEv.style.top = (ph ? g.ctl.y + 50 : g.ctl.y) + 'px'; segEv.style.right = ph ? '10px' : '';
      // cause line, from the drawn state
      var nextCost = P0.kr < c.N ? c.p[P0.kr] * c.k / c.r : null, prevCost = P0.kr > 0 ? c.p[P0.kr - 1] * c.k / c.r : null;
      if(!set) cause.set([{ t: robots + ' robots, ' + pizzas + ' pizzas', role: 'pt' }, { t: 'moving…', role: 'muted' }]);
      else if(P0.last === 'tech' || P0.last === 'more' || P0.last === 'disaster'){
        var word = { tech: 'Better robot technology', more: 'Two more workers', disaster: 'A disaster: two workers lost' }[P0.last], outw = P0.last !== 'disaster';
        cause.set([{ t: word, role: 'ev' }, { t: P0.last === 'tech' ? 'PPC pivots out on the robot axis' : 'PPC shifts ' + (outw ? 'out' : 'in'), role: 'ppc' }, { t: P0.last === 'tech' ? 'more robots possible' : outw ? 'more of both possible' : 'less of both possible', role: 'muted' }]);
        cause.take(P0.last === 'tech' ? 'Technology for one good pivots the PPC out along that good’s axis: each worker now makes 6 robots, and the most pizzas is unchanged.' : outw ? 'More resources shift the whole curve out: the economy can make more of both goods.' : 'Lost resources shift the curve in: less of both goods is possible.');
      } else if(P0.idle > 0){
        cause.set([{ t: P0.idle + ' worker' + (P0.idle > 1 ? 's' : '') + ' idle', role: 'idle' }, { t: 'inside the PPC', role: 'ppc' }, { t: 'more of both possible', role: 'muted' }]);
        cause.take(P0.last === 'recession' ? 'A recession leaves workers idle: the curve does not move, the economy drops inside it.' : 'A point inside the curve wastes resources: putting the idle workers back to work gives more of both goods.');
      } else if(P0.kr >= c.N){
        cause.set([{ t: 'All ' + c.N + ' workers make robots', role: 'r' }, { t: robots + ' robots, 0 pizzas', role: 'pt' }, { t: 'last robot cost ' + nn(prevCost) + ' pizzas', role: 'p' }]);
      } else {
        cause.set([{ t: robots + ' robots, ' + pizzas + ' pizzas', role: 'pt' }, { t: (ph ? 'next ' : 'next ') + nn(c.r) + ' robots cost ' + nn(c.p[P0.kr] * c.k) + ' pizzas', role: 'p' }, { t: '1 robot = ' + nn(nextCost) + ' pizzas' + (prevCost != null ? (Math.abs(nextCost - prevCost) < 1e-9 ? ' (same)' : ' (was ' + nn(prevCost) + ')') : ''), role: 'r' }]);
        if(P0.last === 'move' || P0.last === 'shape') cause.take(P0.shape === 'straight' ? 'Every worker is as good at both, so each robot costs the same ' + nn(nextCost) + ' pizzas: a straight PPC, constant opportunity cost.' : 'The workers who move last are the best cooks, so each extra robot costs more pizzas: increasing opportunity cost bows the PPC out.');
      }
      sayAll('The PPC: ' + cause.text());
    }

    /* ---------------------------------------------------- tab 2: who has the advantage */
    function costs(){ var A = st.a.A, B = st.a.B; return { aw: A.y / A.x, bw: B.y / B.x, ac: A.x / A.y, bc: B.x / B.y }; }
    function paintAdv(){
      var g = Gm, A = st.a.A, B = st.a.B, f = fa(), ph = g.phone, inp = st.a.view === 'input', cs = costs(), o = f.svg, w0 = GOODS[0].toLowerCase(), c0 = GOODS[1].toLowerCase();
      [['A', A, 'Avalon'], ['B', B, 'Brio']].forEach(function(e, i){
        var x1 = f.X(e[1].x), y0 = f.Y(e[1].y), y1 = f.Y(0), x0 = f.X(0);
        o += '<path class="ptx-line is-' + e[0] + '" d="M' + f1(x0) + ' ' + f1(y0) + 'L' + f1(x1) + ' ' + f1(y1) + '"/>';
        // the slope named in a legend at the plot's top right (the lines cross, so labels on them collide)
        var cst = e[1].y / e[1].x, ltx = e[2] + ': 1 ' + w0 + ' = ' + nn(cst) + ' ' + c0, lw = tw(ltx, 12.5, 900), lgx = Math.min(g.plot.x + g.plot.w - lw, g.W - 8 - lw), lgy = g.plot.y + 14 + i * 22;
        o += '<path class="ptx-line is-' + e[0] + '" d="M' + f1(lgx - 26) + ' ' + f1(lgy - 4) + 'h18"/>' + tx(lgx, lgy, ltx, 'ptx-ll is-' + e[0], 'start', 12.5);
      });
      // the card: the table (output or hours) and what it says
      var C = g.card, fs = ph ? 12 : 13, lh = fs + 11, bg = '<rect class="ptx-card" x="' + f1(C.x0) + '" y="' + f1(C.y0) + '" width="' + f1(C.x1 - C.x0) + '" height="' + f1(C.y1 - C.y0) + '" rx="12"/>', t = '';
      var cw = C.x1 - C.x0 - 24, cx = [C.x0 + 12, C.x0 + 12 + cw * 0.36, C.x0 + 12 + cw * 0.54, C.x0 + 12 + cw * 0.74, C.x0 + 12 + cw * 0.92];
      var y = C.y0 + 22, hs = ph ? 11 : 12;
      t += tx(C.x0 + 12, y, inp ? 'Hours of work for one unit (120 hours each)' : 'The most each can make (tons)', 'ptx-ch', 'start', fs); y += lh;
      t += tx((cx[3] + cx[4]) / 2, y, 'Opportunity cost of', 'ptx-th', 'middle', hs); y += hs + 10;
      [inp ? 'h, ' + w0 : GOODS[0], inp ? 'h, ' + c0 : GOODS[1], '1 ' + w0, '1 ' + c0].forEach(function(h, i){ t += tx(cx[i + 1], y, h, 'ptx-th', 'middle', hs); }); y += lh - 2;
      [['Avalon', A, cs.aw, cs.ac, 'A'], ['Brio', B, cs.bw, cs.bc, 'B']].forEach(function(r){
        t += tx(cx[0], y, r[0], 'ptx-td is-' + r[4], 'start', fs);
        t += tx(cx[1], y, inp ? n(120 / r[1].x) : n(r[1].x), 'ptx-td', 'middle', fs) + tx(cx[2], y, inp ? n(120 / r[1].y) : n(r[1].y), 'ptx-td', 'middle', fs);
        t += tx(cx[3], y, nn(r[2]) + (ph ? '' : ' ' + c0), 'ptx-td is-oc', 'middle', fs) + tx(cx[4], y, nn(r[3]) + (ph ? '' : ' ' + w0), 'ptx-td is-oc', 'middle', fs);
        y += lh;
      });
      t += tx(C.x0 + 12, y, inp ? 'Cost of 1 ' + w0 + ' = hours for ' + w0 + ' ÷ hours for ' + c0 : 'Cost of 1 ' + w0 + ' = ' + c0 + ' made ÷ ' + w0 + ' made', 'ptx-hint', 'start', ph ? 11 : 12); y += lh + 4;
      function absLine(good, a, b, hours){ if(a === b) return 'Absolute advantage in ' + good + ': neither (' + (hours ? n(120 / a) + ' h each' : 'both ' + a) + ')'; var w = a > b ? 'Avalon' : 'Brio'; return 'Absolute advantage in ' + good + ': ' + w + ' (' + (hours ? n(120 / Math.max(a, b)) + ' h < ' + n(120 / Math.min(a, b)) + ' h' : Math.max(a, b) + ' > ' + Math.min(a, b)) + ')'; }
      var same = Math.abs(cs.aw - cs.bw) < 1e-9, caW = cs.aw < cs.bw ? 'Avalon' : 'Brio', caC = caW === 'Avalon' ? 'Brio' : 'Avalon';
      var res = [[absLine(w0, A.x, B.x, inp), 'abs'], [absLine(c0, A.y, B.y, inp), 'abs'],
        same ? [ph ? 'No comparative advantage: same cost' : 'No comparative advantage: the same cost, so no gain from trade', 'ca'] : ['Comparative advantage in ' + w0 + ': ' + caW + ' (' + nn(Math.min(cs.aw, cs.bw)) + ' < ' + nn(Math.max(cs.aw, cs.bw)) + ' ' + c0 + ')', 'ca']];
      if(!same) res.push(['Comparative advantage in ' + c0 + ': ' + caC + ' (' + nn(Math.min(cs.ac, cs.bc)) + ' < ' + nn(Math.max(cs.ac, cs.bc)) + ' ' + w0 + ')', 'ca']);
      res.forEach(function(r){ t += tx(C.x0 + 12, y, r[0], 'ptx-res is-' + r[1], 'start', fs); y += lh; });
      bg = bg.replace('height="' + f1(C.y1 - C.y0) + '"', 'height="' + f1(y - C.y0) + '"');
      setH(gBg, bg); setH(gFg, t); setH(gGr, o);
      kEnd.forEach(function(k, i){ k.place(); k.value(st.a[ENDS[i][0]][ENDS[i][1]]); });
      segView.style.left = ph ? '10px' : ''; segView.style.right = ph ? '' : '12px'; segView.style.top = g.ctl.y + 'px';
      if(same) cause.set([{ t: 'Both: 1 ' + w0 + ' = ' + nn(cs.aw) + ' ' + c0, role: 'oc' }, { t: 'same cost', role: 'muted' }, { t: 'no gain from trade', role: 'muted' }]);
      else cause.set([{ t: 'Avalon 1 ' + w0 + ' = ' + nn(cs.aw) + ' ' + c0, role: 'A' }, { t: 'Brio 1 ' + w0 + ' = ' + nn(cs.bw) + ' ' + c0, role: 'B', say: 'Brio 1 ' + w0 + ' = ' + nn(cs.bw) + ' ' + c0 }, { t: caW + ': ' + w0 + ', ' + caC + ': ' + c0, role: 'ca', say: 'comparative advantage: ' + caW + ' in ' + w0 + ', ' + caC + ' in ' + c0 }]);
      var dom = (A.x > B.x && A.y > B.y) ? 'Avalon' : (B.x > A.x && B.y > A.y) ? 'Brio' : null;
      if(!same && st.a.last) cause.take(dom ? dom + ' makes more of both (absolute advantage in both), yet each country still has a comparative advantage: the lower opportunity cost.' : 'Comparative advantage goes to the lower opportunity cost; the flatter PPC (in ' + w0 + ' across) gives up less ' + c0 + ' for each ' + w0 + '.');
      sayAll('Who has the advantage: ' + cause.text());
    }

    /* ---------------------------------------------------- tab 3: gains from trade */
    function paintTrade(){
      var g = Gm, sc = scen(), ph = g.phone, R = tRange(), on = st.t.son, set = st.t.son === (st.t.on ? 1 : 0) && st.t.sT === st.t.t;
      var T1 = PT.trade(sc, st.t.sT, true), T0 = PT.trade(sc, st.t.sT, false), X = sc.goods[0].toLowerCase(), Y = sc.goods[1].toLowerCase();
      var xm = Math.max(sc.A.x, sc.B.x) * 1.15, ym = Math.max(sc.A.y, sc.B.y, T1.after.A[1], T1.after.B[1]) * 1.15, o = '', bg = '';
      ['A', 'B'].forEach(function(k, i){
        var c = sc[k], r = g.plots[i], f = frameG(r, xm, ym, sc.goods[0] + ' (' + sc.unit + ')', sc.goods[1], [c.x], [c.y]);
        o += f.svg + tx(r.x + 10, r.y - 10, c.name, 'ptx-cn is-' + k, 'start', 14);
        o += '<path class="ptx-line is-' + k + '" d="M' + f1(f.X(0)) + ' ' + f1(f.Y(c.y)) + 'L' + f1(f.X(c.x)) + ' ' + f1(f.Y(0)) + '"/>';
        var xer = T1.xer === k, prodA = xer ? [c.x, 0] : [0, c.y], bef = T0.before[k], aft = T1.after[k];
        var pr = [bef[0] + (prodA[0] - bef[0]) * on, bef[1] + (prodA[1] - bef[1]) * on], cn = [bef[0] + (aft[0] - bef[0]) * on, bef[1] + (aft[1] - bef[1]) * on];
        if(on > 0.02){
          // the trade line: from the production corner with slope = the terms
          var tl = xer ? [[c.x, 0], [Math.max(0, c.x - ym / st.t.sT), Math.min(ym, c.x * st.t.sT)]] : [[0, c.y], [Math.min(xm, c.y / st.t.sT), Math.max(0, c.y - xm * st.t.sT)]];
          o += '<path class="ptx-tline" style="opacity:' + f1(on) + '" d="M' + f1(f.X(tl[0][0])) + ' ' + f1(f.Y(tl[0][1])) + 'L' + f1(f.X(tl[1][0])) + ' ' + f1(f.Y(tl[1][1])) + '"/>';
          o += '<circle class="ptx-prod" cx="' + f1(f.X(pr[0])) + '" cy="' + f1(f.Y(pr[1])) + '" r="5"/>';
          if(on > 0.98) o += tx(f.X(pr[0]) + (xer ? -8 : 10), f.Y(pr[1]) + (xer ? -10 : 16), 'makes', 'ptx-pl', xer ? 'end' : 'start', 12);
        }
        // the gain: from its own PPC at the same amount of the first good up (or down) to what it consumes
        var own = c.y - cn[0] * c.y / c.x, gain = cn[1] - own;
        if(on > 0.98 && Math.abs(gain) > 0.01){ o += '<path class="ptx-gain ' + (gain > 0 ? 'is-up' : 'is-dn') + '" d="M' + f1(f.X(cn[0])) + ' ' + f1(f.Y(own)) + 'V' + f1(f.Y(cn[1])) + '"/>'; }
        o += '<circle class="ptx-cons ' + (on > 0.98 && gain < -0.01 ? 'is-loss' : '') + '" cx="' + f1(f.X(cn[0])) + '" cy="' + f1(f.Y(cn[1])) + '" r="6"/>';
        var cl = on > 0.98 ? 'consumes ' + nn(cn[0]) + ', ' + nn(cn[1]) + (Math.abs(gain) > 0.01 ? ' (' + (gain > 0 ? '+' : '−') + nn(Math.abs(gain)) + ' ' + Y + ')' : '') : 'makes and consumes ' + nn(cn[0]) + ', ' + nn(cn[1]);
        var cw2 = tw(cl, 12), cxl = clamp(f.X(cn[0]) + (f.X(cn[0]) > r.x + r.w * 0.55 ? -10 - cw2 : 10), r.x + 4, g.W - 8 - cw2);
        var cly = f.Y(cn[1]) - 12; if(cly < r.y + 18) cly = f.Y(cn[1]) + 22;
        // clear of the "makes" label when the two points sit close (terms at the ruler's ends; review S13)
        if(on > 0.98 && on > 0.02){ var mx0 = xer ? f.X(pr[0]) - 8 - tw('makes', 12) : f.X(pr[0]) + 10, mx1 = mx0 + tw('makes', 12), mky = f.Y(pr[1]) + (xer ? -10 : 16);
          if(Math.abs(cly - mky) < 17 && cxl < mx1 + 4 && cxl + cw2 > mx0 - 4) cly = mky - 22 >= r.y + 6 ? mky - 22 : mky + 22; }
        o += tx(cxl, cly, cl, 'ptx-cv' + (on > 0.98 && gain < -0.01 ? ' is-loss' : ''), 'start', 12);
        g['gain' + k] = on > 0.98 ? gain : 0;
      });
      // the shipments between the two countries, while trading
      if(on > 0.98){ var xn = sc[T1.xer].name, yn = sc[T1.yer].name, sy = ph ? g.plots[1].y - 58 : g.plots[0].y + g.plots[0].h * 0.4, sx = ph ? g.W / 2 : (g.plots[0].x + g.plots[0].w + g.plots[1].x) / 2;
        o += tx(sx, sy, xn + ' ships ' + nn(T1.q) + ' ' + X + ' →', 'ptx-ship', 'middle', 12) + tx(sx, sy + 21, '← ' + yn + ' ships ' + nn(T1.q * st.t.sT) + ' ' + Y, 'ptx-ship', 'middle', 12); }
      // the ruler of terms: the band between the two opportunity costs is where both gain
      var U = g.ruler, TX = function(v){ return U.x0 + (v - R.a) / (R.b - R.a) * (U.x1 - U.x0); };
      bg += '<rect class="ptx-rul" x="' + f1(U.x0) + '" y="' + f1(U.y - 4) + '" width="' + f1(U.x1 - U.x0) + '" height="8" rx="4"/>';
      bg += '<rect class="ptx-band" x="' + f1(TX(R.lo)) + '" y="' + f1(U.y - 8) + '" width="' + f1(TX(R.hi) - TX(R.lo)) + '" height="16" rx="4"/>';
      var loN = T1.xer === 'A' ? sc.A.name : sc.B.name, hiN = T1.xer === 'A' ? sc.B.name : sc.A.name;
      o += tx(TX(R.lo), U.y + 24, loN + ' ' + nn(R.lo), 'ptx-rt', 'middle', 12) + tx(TX(R.hi), U.y + 24, hiN + ' ' + nn(R.hi), 'ptx-rt', 'middle', 12);
      o += tx((TX(R.lo) + TX(R.hi)) / 2, U.y + 46, 'both gain', 'ptx-rb', 'middle', 12);
      setH(gBg, bg); setH(gFg, ''); setH(gGr, o);
      kT.place([U.x0, U.y, U.x1, U.y]); if(Math.abs(kT.value() - st.t.t) > 1e-6) kT.value(st.t.t);
      segSc.style.left = '10px'; segSc.style.top = g.ctl.y + 'px'; segSc.style.right = '';
      segOn.style.left = ph ? '10px' : ''; segOn.style.right = ph ? '' : '10px'; segOn.style.top = (ph ? g.ctl.y + 50 : g.ctl.y) + 'px';
      var bo = segOn.getBoundingClientRect(), bs = sceneBox.getBoundingClientRect(); g.onAt = ph ? [bo.right - bs.left + 8, bo.top - bs.top + bo.height / 2] : [bo.left - bs.left - 8, bo.top - bs.top + bo.height / 2];
      var tStr = '1 ' + X + ' = ' + nn(st.t.sT) + ' ' + Y, inBand = st.t.sT > R.lo + 1e-9 && st.t.sT < R.hi - 1e-9;
      if(!set) cause.set([{ t: tStr, role: 'tt' }, { t: 'moving…', role: 'muted' }]);
      else if(!st.t.on) cause.set([{ t: 'On their own', role: 'muted' }, { t: 'each consumes on its own PPC', role: 'muted' }, { t: ph ? 'pick Trade' : 'pick Specialize and trade', role: 'muted' }]);
      else {
        var gA = g.gainA, gB = g.gainB;
        cause.set([{ t: tStr, role: 'tt' }, { t: inBand ? 'between ' + nn(R.lo) + ' and ' + nn(R.hi) : st.t.sT <= R.lo + 1e-9 ? 'at or below ' + nn(R.lo) : 'at or above ' + nn(R.hi), role: inBand ? 'gain' : 'loss' },
          { t: sc.A.name + ' ' + (gA >= 0 ? '+' : '−') + nn(Math.abs(gA)) + ' ' + Y, role: gA > 0.01 ? 'gain' : gA < -0.01 ? 'loss' : 'muted' }, { t: sc.B.name + ' ' + (gB >= 0 ? '+' : '−') + nn(Math.abs(gB)) + ' ' + Y, role: gB > 0.01 ? 'gain' : gB < -0.01 ? 'loss' : 'muted' }]);
        cause.take(inBand ? 'Terms between the two opportunity costs: each country gets the other good for less than it would cost to make, so both consume beyond their own PPC.' : 'Outside the band one country pays more than its own opportunity cost (or gains nothing at the edge): only terms strictly between the two costs help both.');
      }
      sayAll('Gains from trade: ' + cause.text());
    }

    /* ---------------------------------------------------- paint and layout */
    function paint(){
      if(!Gm) return;
      var t = st.tab;
      segShape.hidden = segEv.hidden = t !== 'ppc'; segView.hidden = t !== 'adv'; segSc.hidden = segOn.hidden = t !== 'trade';
      kP.hide(t !== 'ppc'); kEnd.forEach(function(k){ k.hide(t !== 'adv'); }); kT.hide(t !== 'trade');
      if(t === 'ppc') paintPpc(); else if(t === 'adv') paintAdv(); else paintTrade();
      CUES.forEach(function(c){ if(c.active()) c.place(); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 700);
      if(!force && W === lastW && H0 === lastH && Gm){ CUES.forEach(function(c){ if(c.active()) c.place(); }); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [segShape, segEv, segView, segSc, segOn].forEach(function(e){ e.classList.toggle('is-ph', Gm.phone); });
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'ppc' ? [
        { id: 'move', text: 'Drag the point along the PPC: each step moves one worker from the kitchen to the factory, the cheapest robot maker first. The step drawn at the point is the next worker’s cost.', target: function(){ return knobEl(kP); } },
        { id: 'shape', text: 'Switch to Straight: when every worker is as good at both, each robot costs the same, so the PPC is a straight line.', target: function(){ return segShape; } },
        { id: 'event', text: 'Try an event: technology and more workers shift the curve out, a disaster shifts it in, a recession leaves workers idle inside it.', target: function(){ return segEv; } }]
        : st.tab === 'adv' ? [
        { id: 'end', text: 'Drag an end of a country’s PPC: the most it can make of that good. The table on the right follows.', target: function(){ return knobEl(kEnd[0]); } },
        { id: 'view', text: 'Switch the table to Hours: the same countries as hours per unit. The cost of 1 wheat is hours for wheat ÷ hours for cloth.', target: function(){ return segView; } }]
        : [{ id: 'on', text: 'Pick Specialize and trade: each country makes only the good it makes at the lower cost.', target: function(){ return segOn; } },
           { id: 'terms', text: 'Drag the terms of trade. Inside the green band both countries consume beyond their own PPC; outside it, one loses.', target: function(){ return knobEl(kT); } }];
      tour = K.tour({ key: 'apmacro-ptx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      ref.innerHTML = '<p class="ptx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">The PPC</h3><ul><li><b>On</b> the PPC: efficient, every resource in use. <b>Inside</b>: idle or wasted resources. <b>Outside</b>: not possible with today’s resources and technology.</li><li>The island’s PPC is built from its ten workers. Each makes 5 robots, or the pizzas under their feet. Moving the point right moves one worker to the factory, the one who gives up the fewest pizzas first, so each segment’s slope is that worker’s opportunity cost: the step drawn at the point.</li><li><b>Bowed out</b>: resources are not equally suited to both goods, so the opportunity cost rises. <b>Straight</b>: constant opportunity cost.</li><li>More resources or better technology shift the PPC <b>out</b>; lost resources shift it <b>in</b>; a recession moves the economy inside the curve without moving it.</li></ul>' +
        '<h3 class="ls-h">Absolute and comparative advantage</h3><ul><li><b>Output</b> data (the most each can make): 1 unit of X costs Y ÷ X of the other good. <b>Input</b> data (hours per unit): 1 unit of X costs hours for X ÷ hours for Y. The lab’s hours are 120 ÷ the output, so both tables describe the same countries.</li><li><b>Absolute advantage</b>: more output, or fewer hours per unit. <b>Comparative advantage</b>: the lower opportunity cost. Trade follows comparative advantage; equal costs leave nothing to gain.</li></ul>' +
        '<h3 class="ls-h">Gains from trade</h3><p>Each country specializes in the good it makes at the lower opportunity cost and trades along a line whose slope is the terms of trade. Terms strictly between the two opportunity costs let both consume beyond their own PPC: the gain, drawn as a bar from the PPC up to the point consumed. The amount shipped is half the exporter’s output, or less when the other country could not pay at the highest terms shown.</p>' +
        '<p class="ls-sub">The old Robots slider is the point on the curve; the old trade panel is the third tab. Every problem type is in Test yourself.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FAM = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cueNow().show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; dragging = false; snap(); stopTour(); hideCue(false); }
    }
    window.__ptx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf; }, crew: crew, pizzasAt: pizzasAt, robotsAt: robotsAt,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; dragging = false; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.p){ Object.keys(o.p).forEach(function(k){ st.p[k] = o.p[k]; }); press(segShape, st.p.shape); press(segEv, st.p.last && st.p.last !== 'move' ? st.p.last : ''); }
        if(o.a){ ['A', 'B'].forEach(function(k){ if(o.a[k]) st.a[k] = o.a[k]; }); if(o.a.view){ st.a.view = o.a.view; press(segView, o.a.view); } st.a.last = o.a.last || st.a.last; }
        if(o.t){ Object.keys(o.t).forEach(function(k){ st.t[k] = o.t[k]; }); press(segSc, st.t.sc); press(segOn, st.t.on ? 'on' : 'off'); }
        snap(); layoutNow(true); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  function quiz(host, data){
    var kinds = [];
    (data.contexts || []).forEach(function(c){ (c.types || []).forEach(function(t){ if(kinds.indexOf(t) < 0) kinds.push(t); }); });
    T.drill(host, data, { slug: 'ppc-trade', noun: 'drill',
      types: kinds.map(function(k){ return { value: k, label: PT.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: PT.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        var box = document.createElement('div'); box.className = 'pt-qfig pt-qfig-' + p.type;
        el.appendChild(box);
        if(p.fig.graph){
          box.innerHTML = '<div class="pt-qgraph">' + G.svg(p.fig.graph, { point: p.fig.point }, { label: 'Production possibilities curve for ' + p.fig.graph.names.x.toLowerCase() + ' and ' + p.fig.graph.names.y.toLowerCase() + ' with point X marked.' }) + '</div>';
          return;
        }
        box.innerHTML = (p.fig.html || '') + (p.fig.plot ? '<div class="pt-qplot"></div>' : '');
        if(!p.fig.plot) return;
        var pl = box.querySelector('.pt-qplot');
        function draw(){ if(!pl.isConnected) return; var spec = JSON.parse(JSON.stringify(p.fig.plot)), w = Math.max(240, pl.clientWidth || 360), h = Math.max(160, Math.min(320, pl.clientHeight || 220)); spec.width = w; spec.height = h - (spec.legend ? 22 : 0) - 16; pl.innerHTML = P.svg(spec); }
        requestAnimationFrame(draw);
        if(window.ResizeObserver){ var k0 = ''; new ResizeObserver(function(){ var k = pl.clientWidth + 'x' + pl.clientHeight; if(k !== k0){ k0 = k; draw(); } }).observe(pl); }
      }
    });
  }
})();
