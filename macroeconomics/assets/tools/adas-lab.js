/* AD-AS lab page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-adas-lab-brief.md).
   Mounts into #app with ApMacroTools.kit2 (the course's adapter for the shared kit); the model is
   ApMacroMath.adasLab (tools/math/adas-lab.js); every graph is drawn by ApMacroGraph (mac-graph.js), hung in the
   stage by ApMacroTools.econ, and every graph step graded by ApMacroGrade.graph.

   EXPLORE, three tabs, one stage: a drawn town beside the AD-AS graph, tied number for number to the drawn crossing
   (factory windows and smoke for real GDP, the queue at the job center for unemployment, the price board, the wage
   board on the factory gate).
     Short run    drag AD, SRAS or LRAS on the graph (or tap a drawn cause: confidence falls or rises, an oil shock,
                  cheaper oil, new technology, a spending boom); the curve glides, the crossing moves, and once it
                  settles E2, PL2, Y2 and the gap against LRAS are marked.
     Long run     the economy starts in a gap (recessionary or inflationary, a tap on the picture); drag the time
                  knob (or Play): the wage board moves, SRAS glides until AD, SRAS and LRAS meet at E3.
     Phillips     the same AD and SRAS knobs move the point along SRPC (AD) or shift SRPC (SRAS).
   TEST YOURSELF: ApMacroTools.drill with the model's five kinds (shock, growth, gap, selfadjust, phillips); record
   ids adas-lab:<context>:<step> as before; a graph step is drill's "graph" kind mounted on the stage figure. */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, A = M && M.adasLab, G = window.ApMacroGraph, GR = window.ApMacroGrade;
  var app = document.getElementById('app');
  if(!T || !A || !G || !app) return;
  if(A.stub){ app.innerHTML = '<p class="mac-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc, E = T.econ;

  T.mount('adas-lab', function(app, data){
    var hasPC = (data.contexts || []).some(function(c){ return c.id === 'phillips'; });
    T.kit2(app, { slug: 'adas-lab',
      explore: function(host){ return explore(host, hasPC); },
      quiz: function(host){ quiz(host, data); } });
  });

  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
  function money(v){ return '$' + Math.round(v).toLocaleString('en-US'); }

  /* The town's numbers, all read off the drawn crossing (teaching values, said in "?"):
     real GDP = $1,000 billion at x = 5, $100 billion a unit; unemployment = 5% - 2 points per unit above full
     employment; the price level index = 100 + 4 a unit; the nominal wage $20.00 an hour, 80 cents a unit of SRAS shift. */
  function nums(x, y, yf){
    return { gdp: 1000 + 100 * (x - 5), yfGdp: 1000 + 100 * (yf - 5), u: clamp(5 - 2 * (x - yf), 0.5, 12), pl: 100 + 4 * (y - 5) };
  }
  var CAUSES = [
    { id: 'conf-down', label: 'Confidence falls', short: 'Confidence ↓', icon: 'bag-down', d: { a: -1 }, say: 'Consumer confidence falls', role: 'ad' },
    { id: 'conf-up', label: 'Confidence rises', short: 'Confidence ↑', icon: 'bag-up', d: { a: 1 }, say: 'Consumer confidence rises', role: 'ad' },
    { id: 'oil-up', label: 'Oil shock', short: 'Oil shock', icon: 'oil-up', d: { s: -1 }, say: 'Oil prices jump', role: 'sras' },
    { id: 'oil-down', label: 'Cheaper oil', short: 'Cheaper oil', icon: 'oil-down', d: { s: 1 }, say: 'Oil prices fall', role: 'sras' },
    { id: 'tech', label: 'New technology', short: 'New tech', icon: 'gear', d: { l: 1, s: 2 }, say: 'New technology', role: 'lras' },
    { id: 'gov-up', label: 'Spending boom', short: 'Spending ↑', icon: 'crane', d: { a: 1 }, say: 'The government buys more', role: 'ad' }
  ];
  function icon(k, x, y, s){
    var g = '<g class="adx-ic" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + r1(s * 100) / 100 + ')">';
    if(k === 'bag-down' || k === 'bag-up') g += '<path class="adx-ic-bag" d="M-8 -4h16l-2 14h-12z"/><path class="adx-ic-line" d="M-4 -4v-3a4 4 0 0 1 8 0v3"/>' +
      (k === 'bag-up' ? '<path class="adx-ic-up" d="M12 6v-12m-4 4l4-4 4 4"/>' : '<path class="adx-ic-dn" d="M12 -6v12m-4-4l4 4 4-4"/>');
    else if(k === 'oil-up' || k === 'oil-down') g += '<rect class="adx-ic-oil" x="-8" y="-8" width="14" height="18" rx="2"/><path class="adx-ic-line2" d="M-8 -2h14M-8 4h14"/>' +
      (k === 'oil-up' ? '<path class="adx-ic-dn2" d="M12 6v-12m-4 4l4-4 4 4"/>' : '<path class="adx-ic-up2" d="M12 -6v12m-4-4l4 4 4-4"/>');
    else if(k === 'gear') g += '<circle class="adx-ic-gear" r="7"/><circle class="adx-ic-hole" r="2.6"/><path class="adx-ic-teeth" d="M0 -10v3M0 7v3M-10 0h3M7 0h3M-7 -7l2 2M5 5l2 2M-7 7l2-2M5 -5l2-2"/>';
    else if(k === 'crane') g += '<path class="adx-ic-line" d="M-6 10v-18h14M-6 -8l-4 4M8 -8v8"/><rect class="adx-ic-bag" x="5" y="0" width="6" height="5"/>';
    return g + '</g>';
  }

  function explore(host, hasPC){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    // targets (a, s, l: the AD, SRAS and LRAS shifts) and what is drawn (sa, ss, sl); t: the long run's time (0 to 1)
    var st = { tab: 'sr', a: 0, s: 0, l: 0, sa: 0, ss: 0, sl: 0, cause: null, mode: 'explore', drag: false,
      lr: { kind: 'rec', t: 0, st: 0 }, pc: { a: 0, s: 0, sa: 0, ss: 0 } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'sr' || q0 === 'lr' || (q0 === 'pc' && hasPC)) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'adx';
    var items = [{ value: 'sr', label: 'Short run' }, { value: 'lr', label: 'Long run' }];
    if(hasPC) items.push({ value: 'pc', label: 'Phillips curve', short: 'Phillips' });
    var tabs = K.tabs({ label: 'AD-AS lab', value: st.tab, big: true, items: items, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { sr: 'A shock moves AD or SRAS and opens a gap', lr: 'No policy: wages move SRAS back to full employment', pc: 'The same shocks on the Phillips curves' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'adx-scene';
    sceneBox.innerHTML = '<svg class="adx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AD-AS lab: a town beside the AD-AS graph" data-ls-text="keep"><g class="adx-town"></g><g class="adx-graphs"></g><g class="adx-over"></g></svg><div class="adx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gTown = svg.querySelector('.adx-town'), gGraphs = svg.querySelector('.adx-graphs'), gOver = svg.querySelector('.adx-over'), fade = sceneBox.querySelector('.adx-fade');
    var layer = K.layer(sceneBox);
    // the drawn causes: buttons on the town (each a picture and 1 to 3 words)
    var tiles = document.createElement('div'); tiles.className = 'adx-tiles'; tiles.setAttribute('data-ls-allchips', ''); tiles.setAttribute('role', 'group'); tiles.setAttribute('aria-label', 'Causes: tap one to shock the economy');
    tiles.innerHTML = CAUSES.map(function(c){ return '<button type="button" class="adx-tile" data-c="' + c.id + '" aria-pressed="false"><svg viewBox="-14 -14 30 28" aria-hidden="true">' + icon(c.icon, 0, 0, 1) + '</svg><span class="adx-tl">' + esc(c.label) + '</span><span class="adx-ts">' + esc(c.short) + '</span></button>'; }).join('');
    layer.el.appendChild(tiles);
    var gapSw = document.createElement('div'); gapSw.className = 'adx-gapsw'; gapSw.setAttribute('data-ls-allchips', ''); gapSw.setAttribute('role', 'group'); gapSw.setAttribute('aria-label', 'Which gap the economy starts in');
    gapSw.innerHTML = '<button type="button" data-k="rec" aria-pressed="true">Recessionary gap</button><button type="button" data-k="inf" aria-pressed="false">Inflationary gap</button>';
    layer.el.appendChild(gapSw);
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'adx-reset'; resetB.textContent = 'Back to full employment';
    layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'adx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '', lastTake = '';
    // set the line only when its words change (no rebuild on every frame of a glide)
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; lastTake = ''; cause0.set(p); } },
      take: function(t){ if(t == null){ if(lastTake){ lastTake = ''; var k = lastCause; lastCause = ''; cause.set(JSON.parse(k || '[]')); } return; } if(t !== lastTake){ lastTake = t; cause0.take(t); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec adx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 560; return clamp(window.innerHeight - (sc.top + window.scrollY) - 96, 460, 720); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone);
      if(st.tab === 'pc'){
        if(g.phone){ var w1 = Math.min(W - 16, 330), h1 = w1 * 300 / 320; g.adas = { x: (W - w1) / 2, y: 6, w: w1 }; g.pcg = { x: (W - w1) / 2, y: 12 + h1, w: w1 }; H = 18 + 2 * h1; }
        else { var gw = Math.min((W - 60) / 2, (H - 20) * 320 / 300); g.adas = { x: W / 2 - gw - 14, y: 10, w: gw }; g.pcg = { x: W / 2 + 14, y: 10, w: gw }; H = Math.max(H, 20 + gw * 300 / 320); }
        g.H = H; return g;
      }
      if(g.phone){
        var tw = (W - 24) / 3;
        g.tiles = st.tab === 'sr' ? { x: 8, y: 6, w: W - 16, cols: 3, tw: tw, th: 44 } : null;
        var top = st.tab === 'sr' ? 102 : 56;
        g.town = { x0: 8, y0: top, x1: W - 8, y1: top + 92 };
        var gw2 = Math.min(W - 28, 380); g.graph = { x: (W - gw2) / 2, y: g.town.y1 + 4, w: gw2 };
        var gy1 = g.graph.y + gw2 * 300 / 320;
        if(st.tab === 'lr'){ g.time = { x0: 128, x1: W - 34, y: gy1 + 34 }; g.play = { x: 10, y: gy1 + 14 }; H = gy1 + 64; g.sw = { x: 8, y: 6, w: W - 16 }; }
        else H = gy1 + 8;
      } else {
        var gw3 = Math.min(W * 0.56, (H - (st.tab === 'lr' ? 70 : 16)) * 320 / 300);
        g.graph = { x: W - gw3 - 14, y: 8, w: gw3 };
        var tx0 = 16, tx1 = g.graph.x - 22;
        if(st.tab === 'sr'){ var cols = 3, tw2 = Math.min(170, (tx1 - tx0 - 2 * 8) / cols); g.tiles = { x: tx0, y: 12, w: tx1 - tx0, cols: cols, tw: tw2, th: 52 }; g.town = { x0: tx0, y0: 132, x1: tx1, y1: Math.max(360, gw3 * 300 / 320 + 8) }; }
        else { g.sw = { x: tx0, y: 12, w: tx1 - tx0 }; g.town = { x0: tx0, y0: 66, x1: tx1, y1: Math.max(360, gw3 * 300 / 320 + 8) }; }
        var gy2 = g.graph.y + gw3 * 300 / 320;
        if(st.tab === 'lr'){ g.time = { x0: g.graph.x + 150, x1: W - 50, y: gy2 + 34 }; g.play = { x: g.graph.x + 20, y: gy2 + 14 }; H = Math.max(g.town.y1 + 8, gy2 + 64); }
        else H = Math.max(g.town.y1 + 8, gy2 + 8);
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- the knobs on the graph */
    function grect(){ return Gm ? (st.tab === 'pc' ? Gm.adas : Gm.graph) : null; }
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    var kAD = E.knob(K, layer, { key: 'apmacro-adx-ad', label: 'Aggregate demand (AD): drag it left or right; arrow keys shift it one step', shape: 'down', level: 7.7, min: -2, max: 2, rect: grect, bounds: bnd,
      valuetext: function(v){ return 'AD shifted ' + (Math.abs(v) < 0.05 ? 'none' : (v > 0 ? 'right ' : 'left ') + Math.abs(Math.round(v * 10) / 10) + ' steps'); },
      tag: function(){ return 'AD'; }, tagSide: function(){ return 'left'; },
      onStart: function(){ startDrag(); }, onInput: function(v){ setCurve('a', v); }, onEnd: function(){ endDrag(); } });
    var kSR = E.knob(K, layer, { key: 'apmacro-adx-sras', label: 'Short-run aggregate supply (SRAS): drag it left or right; arrow keys shift it one step', shape: 'up', level: function(){ return Gm && Gm.phone ? 4 : 7.7; }, min: -2, max: 2, chip: false, rect: grect, bounds: bnd,
      valuetext: function(v){ return 'SRAS shifted ' + (Math.abs(v) < 0.05 ? 'none' : (v > 0 ? 'right ' : 'left ') + Math.abs(Math.round(v * 10) / 10) + ' steps'); },
      tag: function(){ return 'SRAS'; }, tagSide: function(){ return 'right'; },
      onStart: function(){ startDrag(); }, onInput: function(v){ setCurve('s', v); }, onEnd: function(){ endDrag(); } });
    var kLR = E.knob(K, layer, { key: 'apmacro-adx-lras', label: 'Long-run aggregate supply (LRAS): drag it left or right; arrow keys shift it one step', shape: 'vertical', level: 2.8, min: -1, max: 1, chip: false, quiet: true, rect: grect, bounds: bnd,
      valuetext: function(v){ return 'LRAS shifted ' + (Math.abs(v) < 0.05 ? 'none' : (v > 0 ? 'right ' : 'left ') + Math.abs(Math.round(v * 10) / 10) + ' steps'); },
      // its tag shows only on hover, focus or a drag (adas-lab.css): always on, it sat on AD2's label; never on, a cold
      // user did not know the hollow knob drags (review S17)
      tag: function(){ return 'LRAS'; }, tagSide: function(){ return 'right'; },
      onStart: function(){ startDrag(); }, onInput: function(v){ setCurve('l', v); }, onEnd: function(){ endDrag(); } });
    kLR.el.classList.add('adx-lrk');
    // the long run's time knob on the picture, and Play beside it
    var kT = K.drag(layer, { key: 'apmacro-adx-time', label: 'Time: drag from now to the long run', min: 0, max: 100, step: 1, value: 0, track: [0, 0, 1, 0],
      valuetext: function(v){ return v <= 0 ? 'Now: the gap' : v >= 100 ? 'The long run: back at full employment' : 'Nominal wages adjusting, ' + v + '% of the way'; },
      tag: function(v){ return v <= 0 ? 'Now' : v >= 100 ? 'Long run' : 'Later'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('time'); player.stop(); st.lr.t = v / 100; ease(); }, onEnd: function(){ paint(); } });
    var player = K.player({ min: 0, max: 1, speed: 0.28, get: function(){ return st.lr.t; },
      set: function(v){ st.lr.t = v; st.lr.st = v; kT.value(Math.round(v * 100)); paint(); }, onEnd: function(){ paint(); }, stops: function(){ return [0.5]; }, hold: 0.6,
      before: function(){ hideCue(true); tourDid('time'); if(st.lr.t >= 1){ st.lr.t = st.lr.st = 0; kT.value(0); } return true; }, labels: { play: 'Play', again: 'Play again' } });
    player.el.classList.add('is-sm', 'adx-play'); layer.el.appendChild(player.el);

    // One cue at a time, never on a label or a number: wide, a short one left of the AD knob's tag; on a phone, in
    // the town under the causes (Short run) or under the AD-AS graph (Phillips).
    function adKnobAt(){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r); return [m.X(E.xAt('down', cur().a, 7.7)), m.Y(7.7)]; }
    var cueW = K.cue(layer, { key: 'apmacro-adx', text: 'Tap a cause, or drag AD', side: 'right', at: function(){ var t = Gm && Gm.town; return t ? [t.x0 + 6, t.y0 + 22] : [0, 0]; } });
    var cueWpc = K.cue(layer, { key: 'apmacro-adx', text: 'Drag AD or SRAS', side: 'right', at: function(){ var r = Gm && Gm.adas; return r ? [r.x + r.w * 0.55, r.y + r.w * 300 / 320 - 6] : [0, 0]; } });
    var cueP = K.cue(layer, { key: 'apmacro-adx', text: 'Tap a cause, or drag AD', side: 'right', at: function(){ var t = Gm && Gm.town; return t ? [t.x0 + 4, t.y0 + 44] : [0, 0]; } });
    var cuePC = K.cue(layer, { key: 'apmacro-adx', text: 'Drag AD or SRAS above', side: 'right', at: function(){ var r = Gm && Gm.adas; return r ? [r.x + 12, r.y + r.w * 300 / 320 - 10] : [0, 0]; } });
    var CUES = [cueW, cueWpc, cueP, cuePC];
    var cueSR = { active: function(){ return CUES.some(function(c){ return c.active(); }); }, place: function(){ CUES.forEach(function(c){ if(c.active()) c.place(); }); },
      hide: function(u){ CUES.forEach(function(c){ if(c.active()) c.hide(u); }); },
      show: function(){ return (st.tab === 'pc' ? (Gm && Gm.phone ? cuePC : cueWpc) : (Gm && Gm.phone ? cueP : cueW)).show(); } };
    var cueLR = K.cue(layer, { key: 'apmacro-adx-lr', text: 'Drag time forward', side: 'right', at: function(){ return Gm && Gm.time ? [Gm.time.x0 + (Gm.time.x1 - Gm.time.x0) * st.lr.t + 24, Gm.time.y] : [0, 0]; } });
    function cueNow(){ return st.tab === 'lr' ? cueLR : cueSR; }
    function hideCue(used){ if(cueSR.active()) cueSR.hide(used); if(cueLR.active()) cueLR.hide(used); }

    function cur(){ return st.tab === 'pc' ? st.pc : st; }
    function setCurve(k, v){
      hideCue(true); tourDid('drag');
      var o = cur(); o[k] = v; o['s' + k] = v; st.cause = null; markTiles();
      paint();
    }
    function startDrag(){ st.drag = true; cancelAnimationFrame(raf); raf = 0; var o = cur(); o.sa = o.a; o.ss = o.s; if(o === st) st.sl = st.l; }
    function endDrag(){
      st.drag = false; var o = cur();
      // the exam shifts curves by whole steps: a released curve glides to the nearest one
      o.a = Math.round(o.a); o.s = Math.round(o.s); if(o === st) st.l = Math.round(st.l);
      paint(); ease();
    }
    function applyCause(c){
      hideCue(true); tourDid('cause');
      // a cause is one exam step from where the economy is now (new technology: LRAS one step, SRAS two, so the
      // economy stays at its new full employment)
      st.a = clamp(st.a + (c.d.a || 0), -2, 2); st.s = clamp(st.s + (c.d.s || 0), -2, 2); st.l = clamp(st.l + (c.d.l || 0), -1, 1);
      st.cause = c.id; markTiles(); ease();
    }
    function markTiles(){ [].forEach.call(tiles.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-c') === st.cause)); }); }
    tiles.addEventListener('click', function(e){ var b = e.target.closest('.adx-tile'); if(!b) return; applyCause(CAUSES.filter(function(c){ return c.id === b.getAttribute('data-c'); })[0]); });
    resetB.addEventListener('click', function(){ hideCue(true); var o = cur(); o.a = 0; o.s = 0; if(o === st){ st.l = 0; st.cause = null; markTiles(); } ease(); });
    gapSw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('gap'); player.stop(); st.lr.kind = b.getAttribute('data-k');
      [].forEach.call(gapSw.children, function(x){ x.setAttribute('aria-pressed', String(x === b)); }); st.lr.t = st.lr.st = 0; kT.value(0); xfade(); paint(); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; player.stop(); var had = cueSR.active() || cueLR.active(); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cueNow().show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    /* one easing for every knob: the drawn curves follow the targets (a drag stays under the finger; a key or a
       cause glides); the long run's time eases the same way */
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(o, k){ var d = o[k] - o['s' + k]; if(Math.abs(d) < 0.004){ o['s' + k] = o[k]; return; } moving = true; o['s' + k] += d * Math.min(1, 9 * dt) + Math.sign(d) * Math.min(Math.abs(d), 0.4 * dt); if(Math.sign(o[k] - o['s' + k]) !== Math.sign(d)) o['s' + k] = o[k]; }
        go(st, 'a'); go(st, 's'); go(st, 'l'); go(st.pc, 'a'); go(st.pc, 's');
        var dtt = st.lr.t - st.lr.st; if(Math.abs(dtt) > 0.002){ moving = true; st.lr.st += dtt * Math.min(1, 10 * dt); } else st.lr.st = st.lr.t;
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ st.sa = st.a; st.ss = st.s; st.sl = st.l; st.pc.sa = st.pc.a; st.pc.ss = st.pc.s; st.lr.st = st.lr.t; }
    function settled(o){ return !st.drag && o.sa === o.a && o.ss === o.s && (o !== st || st.sl === st.l); }

    /* ---------------------------------------------------- the town */
    /* The town in three layers, each written to the page only when it changes (review S18: an AD drag at 1440 with
       CPU x4 had a p95 frame of 50 ms): s the scenery and buildings (a layout change), d what counts real GDP and
       unemployment (cars, smoke, lit windows, the queue, the wage board: whole steps), p the three number signs. */
    var townC = { s: null, d: null, p: null }, townG = null;
    function paintTown(C, v, opt){
      if(!townG){ gTown.innerHTML = '<g class="adx-t-s"></g><g class="adx-t-d"></g><g class="adx-t-p"></g>'; townG = { s: gTown.children[0], d: gTown.children[1], p: gTown.children[2] }; townC = { s: null, d: null, p: null }; }
      var t = town(C, v, opt);
      ['s', 'd', 'p'].forEach(function(k){ if(t[k] !== townC[k]){ townC[k] = t[k]; townG[k].innerHTML = t[k]; } });
    }
    function clearTown(){ gTown.innerHTML = ''; townG = null; }
    function town(C, v, opt){
      var W = C.x1 - C.x0, H = C.y1 - C.y0, ph = Gm.phone, gy = C.y1 - Math.max(16, H * 0.12), o = '';
      var k = clamp(H / 150, 0.75, 1.7), f = ph ? 11.5 : 12.5, n = v.n, od = '', op = '';
      o += '<rect class="adx-sky" x="' + r1(C.x0) + '" y="' + r1(C.y0) + '" width="' + r1(W) + '" height="' + r1(gy - C.y0) + '" rx="12"/>';
      if(!ph) o += '<circle class="adx-sun" cx="' + r1(C.x1 - 46 * k) + '" cy="' + r1(C.y0 + 40 * k) + '" r="' + r1(18 * k) + '"/><path class="adx-cloud" d="M' + r1(C.x0 + W * 0.44) + ' ' + r1(C.y0 + 58 * k) + 'a' + r1(14 * k) + ' ' + r1(11 * k) + ' 0 0 1 ' + r1(26 * k) + ' -6a' + r1(12 * k) + ' ' + r1(10 * k) + ' 0 0 1 ' + r1(22 * k) + ' 6z"/>';
      // far hills and a row of houses (fixed), then the road
      o += '<path class="adx-hill" d="M' + r1(C.x0) + ' ' + r1(gy - 26 * k) + 'Q' + r1(C.x0 + W * 0.25) + ' ' + r1(gy - 70 * k) + ' ' + r1(C.x0 + W * 0.5) + ' ' + r1(gy - 34 * k) + 'T' + r1(C.x1) + ' ' + r1(gy - 40 * k) + 'V' + r1(gy) + 'H' + r1(C.x0) + 'Z"/>';
      o += '<rect class="adx-ground" x="' + r1(C.x0) + '" y="' + r1(gy) + '" width="' + r1(W) + '" height="' + r1(C.y1 - gy) + '"/>';
      var rdY = gy + (C.y1 - gy) * 0.5;
      o += '<path class="adx-road" d="M' + r1(C.x0) + ' ' + r1(rdY) + 'H' + r1(C.x1) + '"/>';
      // cars on the road: traffic grows with real GDP
      var cars = clamp(Math.round(4 + 2 * (v.x - 5)), 0, 9);
      for(var c = 0; c < cars; c++){ var cx = C.x0 + W * (0.06 + 0.105 * c), ck = Math.min(k, 1.6), cw = 16 * ck; od += '<g class="adx-car' + (c % 3 === 1 ? ' is-b' : c % 3 === 2 ? ' is-c' : '') + '"><rect x="' + r1(cx) + '" y="' + r1(rdY - 6 * ck) + '" width="' + r1(cw) + '" height="' + r1(8 * ck) + '" rx="' + r1(3 * ck) + '"/><circle class="adx-wheel" cx="' + r1(cx + cw * 0.25) + '" cy="' + r1(rdY + 2 * ck) + '" r="' + r1(2.2 * ck) + '"/><circle class="adx-wheel" cx="' + r1(cx + cw * 0.75) + '" cy="' + r1(rdY + 2 * ck) + '" r="' + r1(2.2 * ck) + '"/></g>'; }
      // factory (left): windows lit and smoke for real GDP
      var fx0 = C.x0 + W * 0.03, fw = W * 0.4, fh = Math.min((gy - C.y0) * 0.5, 120 * k), fy0 = gy - fh, chH = fh * 0.55;
      o += '<rect class="adx-stack" x="' + r1(fx0 + fw * 0.12) + '" y="' + r1(fy0 - chH) + '" width="' + r1(fw * 0.07) + '" height="' + r1(chH) + '"/><rect class="adx-stack" x="' + r1(fx0 + fw * 0.3) + '" y="' + r1(fy0 - chH * 0.8) + '" width="' + r1(fw * 0.07) + '" height="' + r1(chH * 0.8) + '"/>';
      var puffs = clamp(Math.round(2 + 2 * (v.x - 5)), 0, 5);
      for(var i = 0; i < puffs; i++){ var px0 = fx0 + fw * (i % 2 ? 0.34 : 0.155) + i * 4 * k, py0 = fy0 - chH * (i % 2 ? 0.8 : 1) - (8 + i * 9) * k; if(py0 > C.y0 + 30 * (ph ? 0.8 : 1)) od += '<circle class="adx-smoke" cx="' + r1(px0) + '" cy="' + r1(py0) + '" r="' + r1((5 + i * 1.4) * k) + '"/>'; }
      o += '<path class="adx-fac" d="M' + r1(fx0) + ' ' + r1(gy) + 'V' + r1(fy0) + 'l' + r1(fw / 4) + ' -' + r1(fh * 0.22) + 'v' + r1(fh * 0.22) + 'l' + r1(fw / 4) + ' -' + r1(fh * 0.22) + 'v' + r1(fh * 0.22) + 'l' + r1(fw / 4) + ' -' + r1(fh * 0.22) + 'v' + r1(fh * 0.22) + 'H' + r1(fx0 + fw) + 'V' + r1(gy) + 'Z"/>';
      var lit = clamp(Math.round(6 + 3 * (v.x - 5)), 0, 12), cols = 6, ww = fw / cols;
      for(var q = 0; q < 12; q++){ var row = Math.floor(q / cols), col = q % cols; od += '<rect class="adx-win' + (q < lit ? ' is-lit' : '') + '" x="' + r1(fx0 + col * ww + ww * 0.22) + '" y="' + r1(fy0 + fh * 0.14 + row * fh * 0.27) + '" width="' + r1(ww * 0.56) + '" height="' + r1(fh * 0.17) + '" rx="2"/>'; }
      // the factory gate and its wage board (Long run)
      if(opt.wage != null){ var bw = Math.min(fw - 8, tw('Wage $' + opt.wage.toFixed(2) + '/h', f) + 16), bx = fx0 + fw - bw - 6, by = fy0 + fh * 0.7; od += '<rect class="adx-board" x="' + r1(bx) + '" y="' + r1(by) + '" width="' + r1(bw) + '" height="' + r1(fh * 0.26) + '" rx="4"/>' + tx(bx + bw / 2, by + fh * 0.13 + f * 0.36, 'Wage $' + opt.wage.toFixed(2) + '/h', 'adx-wtext', 'middle', f); }
      // job center (middle): the queue, one person per point of unemployment
      var jx0 = C.x0 + W * 0.5, jw = W * 0.19, jh = Math.min((gy - C.y0) * 0.36, 86 * k);
      o += '<rect class="adx-jobs" x="' + r1(jx0) + '" y="' + r1(gy - jh) + '" width="' + r1(jw) + '" height="' + r1(jh) + '" rx="3"/><rect class="adx-door" x="' + r1(jx0 + jw * 0.62) + '" y="' + r1(gy - jh * 0.55) + '" width="' + r1(jw * 0.24) + '" height="' + r1(jh * 0.55) + '"/>';
      if(!ph) o += tx(jx0 + jw * 0.32, gy - jh + f + 3, 'Jobs', 'adx-sign', 'middle', f);
      var people = Math.floor(n.u + 1e-9), pk = Math.min(1.8, k), pw = 8 * pk;
      for(var p = 0; p < people; p++){ var ppx = jx0 + jw * 0.62 - 4 - p * pw, ppy = gy + 1;
        if(ppx < jx0 - W * 0.1){ ppx = jx0 + jw * 0.62 - 4 - (p - Math.floor((jw * 0.62 + W * 0.1) / pw)) * pw; ppy = gy + 14 * pk; }
        od += '<g class="adx-person"><circle cx="' + r1(ppx) + '" cy="' + r1(ppy - 13 * pk) + '" r="' + r1(2.8 * pk) + '"/><path d="M' + r1(ppx - 3 * pk) + ' ' + r1(ppy) + 'v' + r1(-6 * pk) + 'a' + r1(3 * pk) + ' ' + r1(3 * pk) + ' 0 0 1 ' + r1(6 * pk) + ' 0v' + r1(6 * pk) + 'z"/></g>'; }
      // shop (right): the price board
      var sx0 = C.x0 + W * 0.77, sw = W * 0.2, sh = Math.min((gy - C.y0) * 0.42, 96 * k);
      o += '<rect class="adx-shop" x="' + r1(sx0) + '" y="' + r1(gy - sh) + '" width="' + r1(sw) + '" height="' + r1(sh) + '" rx="3"/><path class="adx-awning" d="M' + r1(sx0 - 3) + ' ' + r1(gy - sh * 0.72) + 'h' + r1(sw + 6) + 'l-4 ' + r1(sh * 0.14) + 'h' + r1(-(sw - 2)) + 'z"/><rect class="adx-swin" x="' + r1(sx0 + sw * 0.15) + '" y="' + r1(gy - sh * 0.5) + '" width="' + r1(sw * 0.7) + '" height="' + r1(sh * 0.36) + '"/>';
      // the three numbers: on a phone one row along the top; wide, a sign over each building (never overlapping)
      var P = [['Real GDP ' + money(n.gdp) + ' bn', 'adx-p-gdp', fx0 + fw / 2], ['Unemployment ' + n.u.toFixed(1) + '%', 'adx-p-u', jx0 + jw / 2], ['Price level ' + n.pl.toFixed(0), 'adx-p-pl', sx0 + sw / 2]];
      var ys = ph ? [C.y0 + 15, C.y0 + 15, C.y0 + 15] : [fy0 - chH - 22 * k, gy - jh - 18, gy - sh - 18];
      var ws = P.map(function(p){ return tw(p[0], f) + 14; }), xs = P.map(function(p, j){ return p[2] - ws[j] / 2; });
      if(ph){ var gap = (W - 8 - ws[0] - ws[1] - ws[2]) / 2; xs = [C.x0 + 4, C.x0 + 4 + ws[0] + gap, C.x1 - 4 - ws[2]]; }
      else { xs[0] = clamp(xs[0], C.x0 + 4, C.x1); for(var j = 1; j < 3; j++) if(Math.abs(ys[j] - ys[j - 1]) < f + 10) xs[j] = Math.max(xs[j], xs[j - 1] + ws[j - 1] + 6); xs[2] = Math.min(xs[2], C.x1 - 4 - ws[2]); }
      ys[0] = Math.max(ys[0], C.y0 + (ph ? 15 : 62));
      // where the three signs would touch (a narrow town beside the graph), they flow in rows along the top
      var hitP = false; for(var a1 = 0; a1 < 3; a1++) for(var b1 = a1 + 1; b1 < 3; b1++) if(xs[a1] < xs[b1] + ws[b1] + 6 && xs[b1] < xs[a1] + ws[a1] + 6 && Math.abs(ys[a1] - ys[b1]) < f + 14) hitP = true;
      if(!ph && hitP){ var cx1 = C.x0 + 6, cy1 = C.y0 + 62; for(var q1 = 0; q1 < 3; q1++){ if(cx1 + ws[q1] > C.x1 - 6){ cx1 = C.x0 + 6; cy1 += f + 16; } xs[q1] = cx1; ys[q1] = cy1; cx1 += ws[q1] + 8; } }
      P.forEach(function(p, j){ var h = f + 9; op += '<g class="adx-pill ' + p[1] + '"><rect x="' + r1(xs[j]) + '" y="' + r1(ys[j] - h / 2) + '" width="' + r1(ws[j]) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + tx(xs[j] + ws[j] / 2, ys[j] + f * 0.36, p[0], '', 'middle', f) + '</g>'; });
      return { s: o, d: od, p: op };
    }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = '800 ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pillSvg(x, y, t, fs, cls, lo, hi){ var w = tw(t, fs) + 14, h = fs + 9, x0 = clamp(x - w / 2, lo != null ? lo : 2, (hi != null ? hi : Gm.W - 2) - w); return '<g class="adx-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }

    /* ---------------------------------------------------- paint */
    function lrShape(){ var a = st.lr.kind === 'rec' ? -1 : 1; return { a: a, s0: 0, sLR: -a }; }
    var lastGraphs = null, lastOver = null, knobKey = '';
    /* The knobs move only when their value or the graph's rect changed, and before this frame's writes to the svg: a
       knob's paint reads the layer's size, which forced a layout after every write (review S18). */
    function knobs(a, s, l){
      var r = grect(), key = r ? [r.x, r.y, r.w, st.tab, Gm.W, Gm.H].join(',') : '', all = key !== knobKey;
      knobKey = key;
      if(all || kAD.value() !== a) kAD.value(a);
      if(all || kSR.value() !== s) kSR.value(s);
      if(l != null && (all || kLR.value() !== l)) kLR.value(l);
    }
    function paint(){
      if(!Gm) return;
      var tab = st.tab, over = '', graphs = '', label = '';
      tiles.hidden = tab !== 'sr'; gapSw.hidden = tab !== 'lr'; resetB.hidden = tab === 'lr';
      kAD.hide(tab === 'lr'); kSR.hide(tab === 'lr'); kLR.hide(tab !== 'sr'); kT.hide(tab !== 'lr'); player.el.hidden = tab !== 'lr';
      if(tab === 'sr'){
        knobs(st.sa, st.ss, st.sl);
        var e = G.eq({ kind: 'adas' }, { AD: st.sa, SRAS: st.ss }), yf = 5 + st.sl, ok = settled(st), moved = st.a || st.s || st.l;
        var sh = { AD: st.sa, SRAS: st.ss, LRAS: st.sl }, n = nums(e[0], e[1], yf);
        var stt = { shifts: sh, marks0: { x: Math.abs(st.sl) > 0.01 ? 'F1' : 'F' } };
        if(ok && moved && (st.a || st.s)) stt.eq = e;
        graphs += E.graph({ kind: 'adas' }, stt, Gm.graph, { label: 'AD-AS graph', cls: 'adx-g' + movCls(st) });
        var lbx = E.boxes(graphs, Gm.graph);
        var m = E.map(Gm.graph);
        if(!(ok && moved && (st.a || st.s))) over += '<circle class="adx-now" cx="' + r1(m.X(e[0])) + '" cy="' + r1(m.Y(e[1])) + '" r="' + r1(5.5 * m.s) + '"/>';
        if(Math.abs(st.sl) > 0.01 && ok && Math.abs(e[0] - yf) > 0.3) over += '<text class="mac-gr-mark adx-yf2" x="' + r1(m.X(yf)) + '" y="' + r1(m.Y(0) + 26 * m.s) + '" text-anchor="middle" style="font-size:' + r1(12 * m.s) + 'px">Y<tspan dy="3" style="font-size:' + r1(10 * m.s) + 'px">F2</tspan></text>';
        var gapK = ok ? (e[0] < yf - 0.01 ? 'rec' : e[0] > yf + 0.01 ? 'inf' : '') : '';
        if(gapK) over += gapBand(m, e[0], yf, gapK, lbx);
        paintTown(Gm.town, { x: e[0], n: n }, {});
        causeSR(e, yf, ok, gapK);
        label = 'Real GDP ' + money(n.gdp) + ' billion, price level ' + n.pl.toFixed(0) + ', unemployment ' + n.u.toFixed(1) + '%' + (gapK ? ', a ' + (gapK === 'rec' ? 'recessionary' : 'inflationary') + ' gap' : '');
      } else if(tab === 'lr'){
        var L0 = lrShape(), t = st.lr.st, s = L0.s0 + (L0.sLR - L0.s0) * t, e2 = G.eq({ kind: 'adas' }, { AD: L0.a, SRAS: 0 }), el = G.eq({ kind: 'adas' }, { AD: L0.a, SRAS: s });
        var end = t >= 0.999 && st.lr.t >= 1, start = t <= 0.001 && st.lr.t <= 0;
        var st2 = { shifts: { AD: L0.a, SRAS: s }, marks0: { x: 'F' }, n1: end ? '3' : '2' };
        if(start || end) st2.eq = el;
        graphs += E.graph({ kind: 'adas' }, st2, Gm.graph, { label: 'AD-AS graph, the long run', cls: 'adx-g' + (start || end ? '' : ' adx-mv-SRAS') });
        var mm = E.map(Gm.graph);
        if(!start) over += '<circle class="adx-e2" cx="' + r1(mm.X(e2[0])) + '" cy="' + r1(mm.Y(e2[1])) + '" r="' + r1(4.5 * mm.s) + '"/>' + (end ? '<text class="mac-gr-plabel adx-e2l" x="' + r1(mm.X(e2[0]) + (L0.a < 0 ? -13 : 13) * mm.s) + '" y="' + r1(mm.Y(e2[1]) + (L0.a < 0 ? 14 : 16) * mm.s) + '" text-anchor="' + (L0.a < 0 ? 'end' : 'start') + '" style="font-size:' + r1(12 * mm.s) + 'px">E<tspan dy="3" style="font-size:' + r1(10 * mm.s) + 'px">2</tspan></text>' : '');
        if(!start && !end) over += '<circle class="adx-now" cx="' + r1(mm.X(el[0])) + '" cy="' + r1(mm.Y(el[1])) + '" r="' + r1(5.5 * mm.s) + '"/>';
        var gk = el[0] < 4.99 ? 'rec' : el[0] > 5.01 ? 'inf' : '';
        if(start) over += gapBand(mm, el[0], 5, gk, E.boxes(graphs, Gm.graph));
        var nn = nums(el[0], el[1], 5), wage = 20 - 0.8 * s;
        paintTown(Gm.town, { x: el[0], n: nn }, { wage: wage });
        // the time track
        var T0 = Gm.time;
        over += tx(T0.x0, T0.y + 26, 'Now', 'adx-tick', 'middle') + tx(T0.x1, T0.y + 26, 'Long run', 'adx-tick', 'middle');
        kT.place([T0.x0, T0.y, T0.x1, T0.y]); kT.value(Math.round(st.lr.t * 100));
        causeLR(L0, t, end, start, nn, wage);
        label = 'Long run: real GDP ' + money(nn.gdp) + ' billion, price level ' + nn.pl.toFixed(0) + ', nominal wage $' + wage.toFixed(2) + ' an hour';
      } else {
        knobs(st.pc.sa, st.pc.ss, null);
        var o = st.pc, ep = G.eq({ kind: 'adas' }, { AD: o.sa, SRAS: o.ss }), okp = settled(o), mv = o.a || o.s;
        var sa = { shifts: { AD: o.sa, SRAS: o.ss } }; if(okp && mv) sa.eq = ep;
        graphs += E.graph({ kind: 'adas' }, sa, Gm.adas, { label: 'AD-AS graph', cls: 'adx-g' + movCls(o) });
        var pt = [10 - ep[0], ep[1]], sp = { kind: 'phillips', pointLabel: 'B' }, sps = { shifts: { SRPC: -o.ss }, marks0: { x: 'N' } };
        if(okp && mv) sps.point = pt;
        graphs += E.graph(sp, sps, Gm.pcg, { label: 'Phillips curves', cls: 'adx-g adx-gpc' + (o.ss !== o.s || st.drag ? ' adx-mv-SRPC' : '') });
        var ma = E.map(Gm.adas), mp = E.map(Gm.pcg);
        if(!(okp && mv)){ over += '<circle class="adx-now" cx="' + r1(ma.X(ep[0])) + '" cy="' + r1(ma.Y(ep[1])) + '" r="' + r1(5.5 * ma.s) + '"/><circle class="adx-now is-pc" cx="' + r1(mp.X(pt[0])) + '" cy="' + r1(mp.Y(pt[1])) + '" r="' + r1(5.5 * mp.s) + '"/>'; }
        // A labels the start on the Phillips curves (where SRPC meets LRPC)
         over += '<text class="mac-gr-plabel adx-a" x="' + r1(mp.X(5) - 10 * mp.s) + '" y="' + r1(mp.Y(5) + 17 * mp.s) + '" text-anchor="end" style="font-size:' + r1(12 * mp.s) + 'px">A</text>';
        clearTown();
        causePC(o, okp);
        label = 'Phillips curves: unemployment ' + nums(ep[0], ep[1], 5).u.toFixed(1) + '%';
      }
      if(graphs !== lastGraphs){ lastGraphs = graphs; gGraphs.innerHTML = graphs; } if(over !== lastOver){ lastOver = over; gOver.innerHTML = over; }
      svg.setAttribute('aria-label', label);
      placeCtl();
      if(cueSR.active()) cueSR.place(); if(cueLR.active()) cueLR.place();
    }
    // while a curve glides or is dragged its own label waits (it would land on another label between whole steps)
    function movCls(o){ var c = ''; if(st.drag || o.sa !== o.a) c += ' adx-mv-AD'; if(st.drag || o.ss !== o.s) c += ' adx-mv-SRAS'; if(o === st && (st.drag || st.sl !== st.l)) c += ' adx-mv-LRAS'; return c; }
    function gapBand(m, x, yf, k, lbx){
      var a = Math.min(x, yf), b = Math.max(x, yf), y0 = m.Y(10), y1 = m.Y(0), wpx = m.X(b) - m.X(a), fs = 12 * m.s;
      // the label sits at the plot's top, left of LRAS (whose own label is right of its line at the top)
      // the label sits at the plot's foot, centered on the band (the curves' labels are at the top and the right)
      // the first place clear of every label the graph drew: the plot's foot under the band, then its top left of
      // LRAS, then low on the left
      var t = k === 'rec' ? 'Recessionary gap' : 'Inflationary gap', w = tw(t, fs) + 12, cands = [[(m.X(a) + m.X(b)) / 2, 0.7], [Math.min(m.X(a), m.X(yf)) - 6 * m.s - w / 2, 9.55], [m.X(0) + w / 2 + 6, 2.2], [m.X(0) + w / 2 + 6, 9.55]], cx = 0, gy0 = 0.7;
      for(var ci = 0; ci < cands.length; ci++){ var c0 = clamp(cands[ci][0], m.X(0) + w / 2 + 4, m.X(10) - w / 2 - 4), yy = m.Y(cands[ci][1]), bx = [c0 - w / 2, yy - fs * 0.9, c0 + w / 2, yy + fs * 0.6];
        if(!(lbx || []).some(function(q){ return q[0] < bx[2] + 5 && bx[0] < q[2] + 5 && q[1] < bx[3] + 5 && bx[1] < q[3] + 5; })){ cx = c0; gy0 = cands[ci][1]; break; } if(ci === 0){ cx = c0; gy0 = cands[0][1]; } }
      // the label sits in the plot's top band above the gap, clear of the curves' labels at the right edge
      return '<rect class="adx-gap is-' + k + '" x="' + r1(m.X(a)) + '" y="' + r1(y0) + '" width="' + r1(wpx) + '" height="' + r1(y1 - y0) + '"/>' +
        '<g class="adx-gapl is-' + k + '"><rect x="' + r1(cx - w / 2) + '" y="' + r1(m.Y(gy0) - fs * 0.9) + '" width="' + r1(w) + '" height="' + r1(fs * 1.5) + '" rx="' + r1(fs * 0.75) + '"/>' + tx(cx, m.Y(gy0) + fs * 0.12, t, '', 'middle', r1(fs)) + '</g>';
    }
    function placeCtl(){
      var g = Gm, scale = 1;
      if(g.tiles){
        var tl = g.tiles; tiles.style.left = tl.x * scale + 'px'; tiles.style.top = tl.y * scale + 'px'; tiles.style.width = tl.w * scale + 'px';
        tiles.style.setProperty('--tw', tl.tw + 'px'); tiles.style.setProperty('--th', tl.th + 'px'); tiles.classList.toggle('is-ph', g.phone);
      }
      if(g.sw){ gapSw.style.left = g.sw.x + 'px'; gapSw.style.top = g.sw.y + 'px'; gapSw.style.maxWidth = g.sw.w + 'px'; }
      var r = g.graph || g.adas, m = E.map(r);
      resetB.style.left = (m.X(0) - 40 * m.s) + 'px'; resetB.style.top = (m.Y(0) + 22 * m.s) + 'px';
      if(g.play){ player.el.style.left = g.play.x + 'px'; player.el.style.top = g.play.y + 'px'; }
      if(st.tab !== 'lr'){ kAD.place(); kSR.place(); } if(st.tab === 'sr') kLR.place();
    }

    /* ---------------------------------------------------- the cause line (from what is drawn) */
    function causeSR(e, yf, ok, gapK){
      var c = CAUSES.filter(function(x){ return x.id === st.cause; })[0], parts = [];
      if(!ok){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      if(!st.a && !st.s && !st.l){ cause.set([{ t: 'At full employment', role: 'lras' }, { t: 'drag a curve', role: 'muted' }]); cause.take(null); return; }
      // a phone keeps the line to two rows: the pressed tile names the cause, and moved curves share one pill
      var ph = Gm && Gm.phone, mvd = [];
      if(c && !ph) parts.push({ t: c.say, role: c.role });
      if(st.l) mvd.push({ t: 'LRAS ' + (st.l > 0 ? 'right' : 'left'), role: 'lras' });
      if(st.a) mvd.push({ t: 'AD ' + (st.a > 0 ? 'right' : 'left'), role: 'ad' });
      if(st.s) mvd.push({ t: 'SRAS ' + (st.s > 0 ? 'right' : 'left'), role: 'sras' });
      if(ph && mvd.length > 1) parts.push({ t: mvd.map(function(p){ return p.t; }).join(', '), role: mvd[0].role }); else parts = parts.concat(mvd);
      var e0 = [5, 5], dy = e[0] - e0[0], dp = e[1] - e0[1];
      parts.push({ t: 'real GDP ' + (Math.abs(dy) < 0.01 ? 'same' : dy > 0 ? 'up' : 'down') + ', ' + (ph ? 'PL ' : 'price level ') + (Math.abs(dp) < 0.01 ? 'same' : dp > 0 ? 'up' : 'down'), role: 'out' });
      parts.push({ t: gapK ? (gapK === 'rec' ? 'recessionary gap' : 'inflationary gap') : 'no gap', role: gapK ? 'gap' : 'lras' });
      cause.set(parts);
      live.textContent = cause.text();
      cause.take(null);
    }
    function causeLR(L0, t, end, start, n, wage){
      var rec = L0.a < 0;
      if(start){ cause.set([{ t: rec ? 'Recessionary gap' : 'Inflationary gap', role: 'gap' }, { t: 'unemployment ' + (rec ? 'above' : 'below') + ' natural rate', role: 'out' }]); cause.take(null); return; }
      var parts = [{ t: 'wages ' + (rec ? 'fall' : 'rise') + ' to $' + wage.toFixed(2), role: 'wage' }, { t: 'SRAS ' + (rec ? 'right' : 'left'), role: 'sras' }, { t: end ? 'back at full employment' : 'real GDP ' + money(n.gdp) + ' bn', role: end ? 'lras' : 'out' }];
      cause.set(parts);
      live.textContent = cause.text();
      if(end) cause.take('With no policy the economy returns to full employment on its own; only the price level changed (' + (rec ? 'lower' : 'higher') + ').');
    }
    function causePC(o, ok){
      if(!ok){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      if(!o.a && !o.s){ cause.set([{ t: 'At point A', role: 'lras' }, { t: 'drag AD or SRAS', role: 'muted' }]); cause.take(null); return; }
      var parts = [];
      if(o.a && o.s){ parts.push({ t: 'AD ' + (o.a > 0 ? 'right' : 'left') + ', SRAS ' + (o.s > 0 ? 'right' : 'left'), role: 'ad' }, { t: 'along SRPC', role: 'out' }, { t: 'SRPC shifts ' + (o.s > 0 ? 'left' : 'right'), role: 'sras' }); }
      else if(o.a) parts.push({ t: 'AD ' + (o.a > 0 ? 'right' : 'left'), role: 'ad' }, { t: 'along SRPC: unemployment ' + (o.a > 0 ? 'down' : 'up') + ', inflation ' + (o.a > 0 ? 'up' : 'down'), role: 'out' });
      else parts.push({ t: 'SRAS ' + (o.s > 0 ? 'right' : 'left'), role: 'sras' }, { t: 'SRPC shifts ' + (o.s > 0 ? 'left' : 'right'), role: 'sras' });
      cause.set(parts); live.textContent = cause.text();
      cause.take(null);
    }

    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cueSR.active()) cueSR.place(); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function rectOf(r){ var b = sceneBox.getBoundingClientRect(), h = r.w * 300 / 320; return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + h, width: r.w, height: h }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'sr' ? [
        { id: 'drag', text: 'Drag AD (or SRAS, or LRAS at the foot) left or right. It snaps to a whole step, as on the exam.', target: function(){ return knobEl(kAD); } },
        { id: 'cause', text: 'Or tap a cause: it moves the curve it belongs to. New technology moves LRAS.', target: function(){ return tiles; } },
        { id: 'town', text: 'The town reads the new crossing: lit windows for real GDP, the queue for unemployment, the price board.', target: function(){ var b = sceneBox.getBoundingClientRect(), t = Gm.town; return { left: b.left + t.x0, top: b.top + t.y0, right: b.left + t.x1, bottom: b.top + t.y1, width: t.x1 - t.x0, height: t.y1 - t.y0 }; } }]
        : st.tab === 'lr' ? [
        { id: 'time', text: 'Drag time forward, or press Play. Watch the wage board, then SRAS.', target: function(){ return knobEl(kT); } },
        { id: 'gap', text: 'Switch between a recessionary and an inflationary gap.', target: function(){ return gapSw; } },
        { id: 'graph', text: 'AD never moves here: no policy. SRAS shifts until it meets AD on LRAS at E3.', target: function(){ return rectOf(Gm.graph); } }]
        : [{ id: 'drag', text: 'Drag AD: the point on the Phillips curves slides along SRPC.', target: function(){ return knobEl(kAD); } },
           { id: 'sras', text: 'Drag SRAS: now SRPC itself shifts, the opposite way.', target: function(){ return knobEl(kSR); } },
           { id: 'pc', text: 'LRPC stays at the natural rate of unemployment.', target: function(){ return rectOf(Gm.pcg); } }];
      tour = K.tour({ key: 'apmacro-adx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="adx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Reading the graph</h3>' +
        '<p>The horizontal axis is real GDP (real output), the vertical axis the price level (PL). AD slopes down, SRAS up, and LRAS is vertical at full-employment real GDP (Y<sub>F</sub>). The economy is where AD meets SRAS. Curves move by whole steps, as the exam draws them; the old curve stays, faint, with subscript 1, the new one has subscript 2. E<sub>1</sub>, PL<sub>1</sub> and Y<sub>F</sub> mark the start; E<sub>2</sub>, PL<sub>2</sub> and Y<sub>2</sub> the new short-run equilibrium; in the long run E<sub>3</sub>.</p>' +
        '<h3 class="ls-h">What moves which curve</h3>' +
        '<ul><li><b>AD</b>: a change in spending at every price level: consumption (confidence, wealth, taxes, transfers), investment (expectations, interest rates), government purchases, net exports (incomes abroad, the exchange rate).</li><li><b>SRAS</b>: a change in production costs: input prices such as oil, nominal wages, expected inflation, supply shocks, a per-unit tax or subsidy.</li><li><b>LRAS</b>: a change in what the economy can produce at full employment: technology, capital, human capital, the labor force, resources. New technology also lowers costs, so here SRAS moves with it (two steps), keeping the economy at its new full employment.</li></ul>' +
        '<h3 class="ls-h">Gaps and the long run</h3>' +
        '<p>Real GDP below Y<sub>F</sub> is a recessionary gap (unemployment above its natural rate); above it, an inflationary gap. With no policy, nominal wages and input prices fall in a recessionary gap and rise in an inflationary one as contracts renew, so SRAS shifts until AD, SRAS and LRAS meet. AD does not move: no automatic stabilizers or policy are drawn.</p>' +
        '<h3 class="ls-h">The Phillips curves</h3>' +
        '<p>Each AD-AS point is one point on the Phillips curves: real GDP above Y<sub>F</sub> means unemployment below the natural rate (u<sub>N</sub>), a higher price level means higher inflation. An AD shift moves the economy along the short-run Phillips curve (SRPC) from A to B; an SRAS shift shifts SRPC the opposite way; the long-run Phillips curve (LRPC) is vertical at u<sub>N</sub>.</p>' +
        '<h3 class="ls-h">The town’s numbers</h3>' +
        '<p>Teaching values for an invented economy, read off the drawn crossing: real GDP is $1,000 billion at full employment and $100 billion per unit on the graph; unemployment is 5% at full employment and 2 points lower per unit of real GDP above it (each person in the queue is one whole point: 5.5% shows 5); the price level index is 100 at the start and 4 per unit; the nominal wage is $20.00 an hour and moves 80 cents per step of SRAS in the long run. Lit windows and smoke grow with real GDP.</p>' +
        '<p class="ls-sub">The old lab’s 16 shock menu is in Test yourself (Short-run shocks, now with 33 causes in two wordings each); stacking shocks happens here by tapping causes one after another.</p>';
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
      else { cancelAnimationFrame(raf); raf = 0; player.stop(); snap(); st.drag = false; stopTour(); hideCue(false); }
    }
    window.__adx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf || player.playing(); },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; player.stop(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        ['a', 's', 'l'].forEach(function(k){ if(o[k] != null){ st[k] = o[k]; st['s' + k] = o[k]; } });
        if(o.pc){ st.pc.a = st.pc.sa = o.pc.a || 0; st.pc.s = st.pc.ss = o.pc.s || 0; }
        if(o.kind){ st.lr.kind = o.kind; [].forEach.call(gapSw.children, function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-k') === o.kind)); }); }
        if(o.t != null){ st.lr.t = st.lr.st = o.t; kT.value(Math.round(o.t * 100)); }
        st.cause = o.cause || null; markTiles(); paint(); },
      cause: function(id){ applyCause(CAUSES.filter(function(c){ return c.id === id; })[0]); }, nums: nums };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  /* The drill's graph steps are ApMacroTools.drill's "graph" kind: the graph is mounted on the stage figure here
     (graphHost hands drill the mount), drill grades it with ApMacroGrade.graph, marks each point and locks it. */
  function quiz(host, data){
    T.drill(host, data, { slug: 'adas-lab', noun: 'drill',
      generate: function(r, ctx, type){ return A.generate(r, ctx, type); },
      types: [{ value: 'shock', label: 'Short-run shocks' }, { value: 'growth', label: 'Long-run growth (LRAS)' }, { value: 'gap', label: 'Gaps in numbers' }, { value: 'selfadjust', label: 'Long-run self-adjustment' }, { value: 'phillips', label: 'The Phillips curve link' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { shock: 'A short-run shock', growth: 'Long-run growth', gap: 'Reading a gap', selfadjust: 'Long-run self-adjustment', phillips: 'The Phillips curve link' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        api.gr = null;
        if(!p.figure) return;
        var f = document.createElement('figure');
        f.className = 'cd-fig adl-qfig';
        el.appendChild(f);
        if(p.figure.static){
          f.innerHTML = G.svg(p.figure.spec, {}, { label: 'AD-AS graph: the economy where AD meets SRAS, ' + (p.figure.spec.start.AD < 0 ? 'left' : 'right') + ' of LRAS.' });
          return;
        }
        var d = document.createElement('div');
        f.appendChild(d);
        api.gr = G.mount(d, p.figure.spec, {});
      },
      graphHost: function(s, api){ return api.gr; },
      onStep: function(s, right, api){
        if(s.kind !== 'graph' || !api.gr) return;
        // Wrong or shown: the graph takes the key's shape (drawn as the student's, so later steps read the right
        // picture); right: it stays as drawn.
        if(!GR.graph(s.spec, api.gr.get()).correct) api.gr.set(G.keyResponse(s.spec));
      }
    });
  }
})();
