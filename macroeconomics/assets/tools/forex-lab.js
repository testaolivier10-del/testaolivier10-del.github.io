/* Foreign exchange lab page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-forex-lab-brief.md).
   Mounts into #app with ApMacroTools.kit2; the model is ApMacroMath.forexLab (tools/math/forex-lab.js); every graph is
   drawn by ApMacroGraph (kind "forex") through ApMacroTools.econ and every graph step graded by ApMacroGrade.graph.
   EXPLORE: explore() below, two tabs on one drawn stage, with the invented Valdor (the val) and Lumar (the lum):
     Currency market      a harbour between the two countries: ships carry each country's exports (crates drawn by the
                          rate), a board reads 1 val in lums and 1 lum in vals (one is 1 ÷ the other). Under it the market
                          for vals (the price of the val in lums per val) with knobs on demand and supply, beside its
                          mirror, the market for lums (a drawn result, never a handle). "What changes?" plays one of
                          eight shifts (interest rates, incomes, prices, tastes, at home or abroad).
     Balance of payments  Valdor's real interest rate is the knob: capital flows toward the higher return (notes), the
                          val appreciates, net exports fall, and the current account mirrors the financial account.
   TEST YOURSELF: ApMacroTools.drill with the model's five kinds; a graph step is drill's "graph" kind on the stage
   figure (graphHost), recorded as "forex-lab:<context>:graph". */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, F = M && M.forexLab, G = window.ApMacroGraph, GR = window.ApMacroGrade;
  var app = document.getElementById('app');
  if(!T || !F || !G || !app) return;
  if(F.stub){ app.innerHTML = '<p class="mac-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc;
  function f1(v){ return Math.round(v * 10) / 10; }
  (function(){ if(!app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'How currencies move'); })();

  T.mount('forex-lab', function(app2, data){
    T.kit2(app2, { slug: 'forex-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ============================================================ explore (tools v2) */
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  // Explore's own invented pair (graded drills use theirs): the val of Valdor, the lum of Lumar; 1 val = 1.20 lums at the start.
  var BASE = 1.2, KR = 0.1;
  function priceVal(y){ return BASE * Math.exp(KR * (y - 5)); }          // lums per val at height y of the val market
  function r2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
  // exports and imports at a rate (crates; 10 at the start): a dearer val sells fewer Valdor goods abroad. m is a change
  // that starts in trade itself (review M1): +1 is 30% more bought at any rate, -1 30% less, so the ship the change acts
  // on moves its way first and the rate then trims (or adds to) it.
  var TR = 0.3;
  function exportsAt(p, m){ return Math.round(10 * (1 + TR * (m || 0)) * Math.pow(BASE / p, 1.6)); }
  function importsAt(p, m){ return Math.round(10 * (1 + TR * (m || 0)) * Math.pow(p / BASE, 1.6)); }
  var EVENTS = [
    { id: 'tour', g: 'Tastes', label: 'Lumar tourists flock to Valdor', short: 'Tourists to Valdor', d: 1, s: 0, tr: { ex: 1, im: 0 }, tw: 'Lumar tourists buy more Valdor services', why: 'they pay in vals: demand for vals right' },
    { id: 'taste-h', g: 'Tastes', label: 'Valdor shoppers want Lumar goods', short: 'Valdor wants Lumar goods', d: 0, s: 1, tr: { ex: 0, im: 1 }, tw: 'Valdor shoppers buy more Lumar goods', why: 'they sell vals for lums: supply of vals right' },
    { id: 'inc-f', g: 'Incomes', label: 'Incomes rise in Lumar', short: 'Lumar incomes up', d: 1, s: 0, tr: { ex: 1, im: 0 }, tw: 'Lumar buys more Valdor goods', why: 'Lumar buys more Valdor goods: demand for vals right' },
    { id: 'inc-h', g: 'Incomes', label: 'Incomes rise in Valdor', short: 'Valdor incomes up', d: 0, s: 1, tr: { ex: 0, im: 1 }, tw: 'Valdor buys more imports', why: 'Valdor buys more imports: supply of vals right' },
    { id: 'price-h', g: 'Prices', label: 'Prices rise faster in Valdor', short: 'Valdor prices up faster', d: -1, s: 1, tr: { ex: -1, im: 1 }, tw: 'Lumar buys fewer of the pricier Valdor goods and Valdor buys more Lumar goods', why: 'Lumar buys fewer Valdor goods (demand for vals left) and Valdor buys more Lumar goods (supply of vals right)' },
    { id: 'price-f', g: 'Prices', label: 'Prices rise faster in Lumar', short: 'Lumar prices up faster', d: 1, s: -1, tr: { ex: 1, im: -1 }, tw: 'Lumar buys more of the cheaper Valdor goods and Valdor buys fewer Lumar goods', why: 'Lumar buys more Valdor goods (demand for vals right) and Valdor buys fewer Lumar goods (supply of vals left)' },
    { id: 'rate-h', g: 'Interest rates', label: 'Real interest rates rise in Valdor', short: 'Valdor rates up', d: 1, s: 0, flow: 1, why: 'Lumar savers buy Valdor bonds: capital flows into Valdor, demand for vals right' },
    { id: 'rate-f', g: 'Interest rates', label: 'Real interest rates rise in Lumar', short: 'Lumar rates up', d: 0, s: 1, flow: -1, why: 'Valdor savers buy Lumar bonds: capital flows out of Valdor, supply of vals right' }
  ];

  function explore(host, data){
    var K = window.LevlKit2, E = T.econ;
    if(!K) return { stage: host, shown: function(){} };
    var items = [{ value: 'market', label: 'Currency market', short: 'Market' }, { value: 'bop', label: 'Balance of payments', short: 'Payments' }];
    var st = { tab: 'market', mode: 'explore', d: 0, s: 0, sd: 0, ss: 0, b: { d: 0, s: 0 }, ev: null, view: 'val', r: 3, sr: 3, rb: 3, tr: { ex: 0, im: 0 }, step: 0 };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(items.some(function(i){ return i.value === q0; })) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false, tmr = 0;
    var stage = document.createElement('div'); stage.className = 'fxx';
    var tabs = K.tabs({ label: 'Forex lab', value: st.tab, big: true, items: items, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { market: 'When one currency rises, the other falls', bop: 'Capital flowing in is matched by a current account deficit' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'fxx-scene';
    sceneBox.innerHTML = '<svg class="fxx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Forex lab picture" data-ls-text="keep"><g class="fxx-bg"></g><g class="fxx-fg"></g><g class="fxx-gr"></g></svg><div class="fxx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.fxx-bg'), gFg = svg.querySelector('.fxx-fg'), gGr = svg.querySelector('.fxx-gr'), fade = sceneBox.querySelector('.fxx-fade');
    var layer = K.layer(sceneBox);
    // the quiet picker of what changes, on the picture
    var evSel = document.createElement('label'); evSel.className = 'fxx-ev';
    evSel.innerHTML = '<span class="fxx-ev-l">What changes?</span><select aria-label="What changes? Pick an event to see the shift it causes"><option value="">Pick a change</option>' +
      ['Interest rates', 'Incomes', 'Prices', 'Tastes'].map(function(gr){ return '<optgroup label="' + gr + '">' + EVENTS.filter(function(e){ return e.g === gr; }).map(function(e){ return '<option value="' + e.id + '">' + esc(e.label) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select>';
    layer.el.appendChild(evSel);
    var sel = evSel.querySelector('select');
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'fxx-reset'; resetB.textContent = 'Start over'; layer.el.appendChild(resetB);
    // the phone's switch between the two markets
    var vSw = document.createElement('div'); vSw.className = 'fxx-vsw'; vSw.setAttribute('role', 'group'); vSw.setAttribute('aria-label', 'Which market to show');
    vSw.innerHTML = '<button type="button" data-v="val" aria-pressed="true">Market for vals</button><button type="button" data-v="lum" aria-pressed="false">Market for lums</button>';
    layer.el.appendChild(vSw);
    var lines = document.createElement('div'); lines.className = 'fxx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    // a layer is rebuilt only when its markup changed (a drag repaints the graph, not the whole scene); the live region
    // and the picture's name only when their words did
    function setH(el, h){ if(el.__h !== h){ el.__h = h; el.innerHTML = h; } }
    function sayAll(label){ var t = cause.text(); if(live.__t !== t){ live.__t = t; live.textContent = t; } if(svg.__l !== label){ svg.__l = label; svg.setAttribute('aria-label', label); } }
    var ref = document.createElement('div'); ref.className = 'ls-sec fxx-ref';
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 600; return clamp(window.innerHeight - (sc.top + window.scrollY) - 120, 430, 720); }
    function geo(W){
      var g = { W: W, two: W >= 720, phone: W < 640 }, H = availH(g.phone);
      g.f = g.phone ? 12 : 13;
      // the graphs are never narrower than 320 px (their smallest text stays 11 px); the harbour takes what height is left
      var gwT = g.two ? clamp(Math.min((W - 70) / 2, 470), 320, 470) : 0;
      var sh = g.phone ? 178 : st.tab === 'market' && g.two ? clamp(H - 54 - 14 - gwT * 300 / 320 - 30, 150, 236) : g.two ? clamp(H - 54 - 56 - 300 - 26, 130, 236) : clamp(H * 0.36, 160, 236);
      g.scene = { x0: 8, x1: W - 8, y0: 54, y1: 54 + sh };
      if(st.tab === 'market'){
        var top = g.scene.y1 + (g.two ? 14 : 58);
        if(g.two){ var gw = Math.max(320, Math.min(gwT, (H - top - 30) * 320 / 300)); var gap = Math.min(70, W - 2 * gw - 20); g.gv = { x: (W - 2 * gw - gap) / 2, y: top, w: gw }; g.gl = { x: g.gv.x + gw + gap, y: top, w: gw }; H = top + gw * 300 / 320 + 28; }
        else { var gw1 = Math.min(W - 24, 390); g.gv = g.gl = { x: (W - gw1) / 2, y: top, w: gw1 }; g.sw = { y: g.scene.y1 + 8 }; H = top + gw1 * 300 / 320 + 28; }
      } else {
        var top2 = g.scene.y1 + 56;
        g.knob = { x0: g.phone ? 70 : 150, x1: W - (g.phone ? 70 : 150), y: g.scene.y1 + 30 };
        if(g.two){ var gw3 = Math.max(320, Math.min(W * 0.4, 420, (H - top2 - 20) * 320 / 300)); g.gv = { x: W - gw3 - 14, y: top2, w: gw3 }; g.led = { x0: 16, x1: g.gv.x - 36, y0: top2, y1: top2 + gw3 * 300 / 320 }; H = Math.max(top2 + gw3 * 300 / 320 + 24, H); }
        else { g.gv = null; g.led = { x0: 10, x1: W - 10, y0: top2, y1: top2 + 230 }; H = top2 + 240; }
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- the knobs: demand and supply of vals, Valdor's real rate */
    function grect(){ return Gm ? Gm.gv : null; }
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    var kDv = E.knob(K, layer, { key: 'apmacro-fxx-d', label: 'Demand for vals: drag it left or right; arrow keys shift it one step', shape: 'down', level: 7.6, min: -2, max: 2, rect: grect, bounds: bnd,
      valuetext: function(v){ return 'Demand for vals shifted ' + (Math.abs(v) < 0.05 ? 'none' : (v > 0 ? 'right ' : 'left ') + Math.abs(f1(v)) + ' steps') + '; 1 val = ' + r2(rateNow()) + ' lums'; },
      tag: function(){ return 'D'; }, tagSide: function(){ return 'left'; },
      onStart: function(){ startDrag(); }, onInput: function(v){ setCurve('d', v); }, onEnd: function(){ endDrag(); } });
    var kSv = E.knob(K, layer, { key: 'apmacro-fxx-s', label: 'Supply of vals: drag it left or right; arrow keys shift it one step', shape: 'up', level: 7.6, min: -2, max: 2, chip: false, rect: grect, bounds: bnd,
      valuetext: function(v){ return 'Supply of vals shifted ' + (Math.abs(v) < 0.05 ? 'none' : (v > 0 ? 'right ' : 'left ') + Math.abs(f1(v)) + ' steps') + '; 1 val = ' + r2(rateNow()) + ' lums'; },
      tag: function(){ return 'S'; }, tagSide: function(){ return 'right'; },
      onStart: function(){ startDrag(); }, onInput: function(v){ setCurve('s', v); }, onEnd: function(){ endDrag(); } });
    var kR = K.drag(layer, { key: 'apmacro-fxx-r', label: 'Valdor’s real interest rate: drag from 1% to 5% (Lumar’s stays at 3%)', min: 1, max: 5, step: 0.5, value: 3, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'Valdor’s real interest rate ' + v.toFixed(1) + '%, Lumar’s 3%'; }, tag: function(v){ return 'Valdor ' + v.toFixed(1) + '%'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('rate'); if(!st.rIn){ st.rb = st.r; st.rIn = true; } st.r = v; ease(); }, onEnd: function(){ st.rIn = false; paint(); } });
    function rateNow(){ var y = 5 + (st.sd - st.ss) / 2; return priceVal(y); }
    function noEv(){ clearTimeout(tmr); tmr = 0; st.ev = null; st.tr = { ex: 0, im: 0 }; st.step = 0; sel.value = ''; }
    function setCurve(k, v){ hideCue(true); tourDid('drag'); st[k] = v; st['s' + k] = v; noEv(); paint(); }
    function startDrag(){ dragging = true; cancelAnimationFrame(raf); raf = 0; if(st.step === 1){ st.sd = st.d; st.ss = st.s; } st.b = { d: st.d, s: st.s }; noEv(); }
    function endDrag(){ dragging = false; st.d = Math.round(st.d); st.s = Math.round(st.s); paint(); ease(); }
    /* step: 1 holds a trade event at its first step, 2 shows both steps at once; left out, a trade event plays step 1,
       then the curves move (step 2) after a pause (straight to step 2 with reduced motion) */
    function apply(id, step){
      var e = EVENTS.filter(function(x){ return x.id === id; })[0];
      hideCue(true); tourDid('event');
      clearTimeout(tmr); tmr = 0;
      if(!e){ noEv(); return; }
      // an event starts from the beginning, so its shift is the only one drawn
      st.b = { d: 0, s: 0 }; st.sd = st.d = 0; st.ss = st.s = 0; st.ev = e.id;
      st.tr = e.tr ? { ex: e.tr.ex, im: e.tr.im } : { ex: 0, im: 0 }; st.step = e.tr ? 2 : 0;
      // a change that starts in trade: step 1, the ship it acts on moves its way at the old rate; step 2, the rate's effect
      if(e.tr && (step === 1 || (!step && !K.reduced()))){
        st.step = 1; xfade(); paint();
        if(step !== 1) tmr = setTimeout(function(){ tmr = 0; if(st.ev === e.id && st.step === 1){ st.step = 2; st.d = e.d; st.s = e.s; paint(); ease(); } }, 1500);
        return;
      }
      st.d = e.d; st.s = e.s; xfade(); ease();
    }
    sel.addEventListener('change', function(){ apply(sel.value); });
    resetB.addEventListener('click', function(){ hideCue(true); noEv(); if(st.tab === 'bop'){ st.rb = st.r; st.r = 3; kR.value(3); } else { st.b = { d: st.d, s: st.s }; st.d = 0; st.s = 0; } ease(); });
    vSw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); st.view = b.getAttribute('data-v'); [].forEach.call(vSw.children, function(x){ x.setAttribute('aria-pressed', String(x === b)); }); xfade(); paint(); });

    var cueM = K.cue(layer, { key: 'apmacro-fxx', text: 'Drag a curve', side: 'right', at: function(){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r); return [m.X(E.xAt('down', st.sd, 7.6)) + 24, m.Y(7.6) + 26]; } });
    var cueB = K.cue(layer, { key: 'apmacro-fxx-b', text: 'Drag Valdor’s rate', side: 'left', at: function(){ return Gm && Gm.knob ? [Gm.knob.x0 + (Gm.knob.x1 - Gm.knob.x0) * (st.r - 1) / 4 - 22, Gm.knob.y + 26] : [0, 0]; } });
    function cueNow(){ return st.tab === 'market' ? cueM : cueB; }
    function hideCue(u){ [cueM, cueB].forEach(function(c){ if(c.active()) c.hide(u); }); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; var had = [cueM, cueB].some(function(c){ return c.active(); }); hideCue(false);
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
        function go(k, sk, tol, rate){ var d = st[k] - st[sk]; if(Math.abs(d) < tol){ st[sk] = st[k]; return; } moving = true; st[sk] += d * Math.min(1, rate * dt); }
        go('d', 'sd', 0.003, 8); go('s', 'ss', 0.003, 8); go('r', 'sr', 0.003, 8);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ st.sd = st.d; st.ss = st.s; st.sr = st.r; }
    function settled(){ return st.sd === st.d && st.ss === st.s && st.sr === st.r && !dragging; }

    /* ---------------------------------------------------- the harbour */
    function bank(x, y1, w, h, cls){
      var o = '<g class="fxx-bank ' + (cls || '') + '">', by = y1 - h * 0.72;
      o += '<rect class="fxx-bk" x="' + f1(x) + '" y="' + f1(by) + '" width="' + f1(w) + '" height="' + f1(h * 0.72) + '"/>';
      for(var c = 0; c < 4; c++) o += '<rect class="fxx-bk-col" x="' + f1(x + w * (0.1 + c * 0.23)) + '" y="' + f1(by + h * 0.12) + '" width="' + f1(w * 0.1) + '" height="' + f1(h * 0.5) + '"/>';
      o += '<path class="fxx-bk-r" d="M' + f1(x - 3) + ' ' + f1(by) + 'L' + f1(x + w / 2) + ' ' + f1(y1 - h) + 'L' + f1(x + w + 3) + ' ' + f1(by) + 'Z"/>';
      return o + '</g>';
    }
    function house(x, y1, w, h, k){ var c = ['is-a', 'is-b', 'is-c'][k % 3]; return '<g class="fxx-house ' + c + '"><rect x="' + f1(x) + '" y="' + f1(y1 - h) + '" width="' + f1(w) + '" height="' + f1(h) + '"/><path d="M' + f1(x - 2) + ' ' + f1(y1 - h) + 'L' + f1(x + w / 2) + ' ' + f1(y1 - h - w * 0.45) + 'L' + f1(x + w + 2) + ' ' + f1(y1 - h) + 'Z"/></g>'; }
    /* a ship heading right (dir 1) or left (-1) with n crates on deck; returns svg and its deck box */
    /* the crates' story when a change starts in trade (review M1): n0 at the start, n1 after the change itself at the old
       rate, n2 after the rate moved. Kinds: plain, 'e' added by the change, 'r' added by the rate, and outlines (not
       crates) for those 'ge' the change took off and 'gr' the rate took off. */
    function crateKinds(n0, n1, n2){
      var a = [], gh = [], i;
      for(i = 0; i < Math.min(n0, n1); i++) a.push('');
      for(i = n0; i < n1; i++) a.push('e');
      for(i = n1; i < n0; i++) gh.push('ge');
      for(i = n2; i < n1; i++){ a.pop(); gh.push('gr'); }
      for(i = n1; i < n2; i++) a.push('r');
      return a.concat(gh);
    }
    function ship(cx, yw, len, kinds, dir, cls){
      var n = kinds.length, o = '<g class="fxx-ship ' + cls + '">', hh = len * 0.16, x0 = cx - len / 2, x1 = cx + len / 2;
      var bow = dir > 0 ? x1 : x0, stern = dir > 0 ? x0 : x1;
      o += '<path class="fxx-hull" d="M' + f1(stern) + ' ' + f1(yw - hh) + 'L' + f1(bow + dir * hh * 0.9) + ' ' + f1(yw - hh) + 'L' + f1(bow - dir * hh * 0.2) + ' ' + f1(yw) + 'L' + f1(stern + dir * hh * 0.3) + ' ' + f1(yw) + 'Z"/>';
      var per = Math.max(Math.floor((len * 0.78) / 13), Math.ceil(n / 3)), cs = Math.min(11, (len * 0.78) / per - 1.6);   // at most 3 rows, clear of the board (recheck)
      for(var i = 0; i < n; i++){ var r = Math.floor(i / per), c = i % per, xx = (dir > 0 ? x0 + 4 : x1 - 4 - (per) * (cs + 1.6)) + c * (cs + 1.6); var kd = kinds[i]; o += '<rect class="' + (kd.charAt(0) === 'g' ? 'fxx-ghost is-' + kd.charAt(1) : 'fxx-crate' + (kd ? ' is-' + kd : '')) + '" x="' + f1(xx) + '" y="' + f1(yw - hh - (r + 1) * (cs + 1.4)) + '" width="' + f1(cs) + '" height="' + f1(cs) + '" rx="1.2"/>'; }
      return o + '</g>';
    }
    function harbour(S, p, flow, g, tr){
      tr = tr || { ex: 0, im: 0 };
      var o = '', W = S.x1 - S.x0, Hs = S.y1 - S.y0, ph = g.phone, f = g.f;
      var sea = S.y0 + Hs * 0.36, shore = Math.min(W * 0.24, ph ? 92 : 300);
      o += '<rect class="fxx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(W) + '" height="' + f1(Hs) + '" rx="12"/>';
      o += '<rect class="fxx-sea" x="' + f1(S.x0) + '" y="' + f1(sea) + '" width="' + f1(W) + '" height="' + f1(S.y1 - sea) + '" rx="0"/>';
      o += '<path class="fxx-land is-v" d="M' + f1(S.x0) + ' ' + f1(sea - 4) + 'H' + f1(S.x0 + shore) + 'Q' + f1(S.x0 + shore + 24) + ' ' + f1((sea + S.y1) / 2) + ' ' + f1(S.x0 + shore - 6) + ' ' + f1(S.y1) + 'H' + f1(S.x0) + 'Z"/>';
      o += '<path class="fxx-land is-l" d="M' + f1(S.x1) + ' ' + f1(sea - 4) + 'H' + f1(S.x1 - shore) + 'Q' + f1(S.x1 - shore - 24) + ' ' + f1((sea + S.y1) / 2) + ' ' + f1(S.x1 - shore + 6) + ' ' + f1(S.y1) + 'H' + f1(S.x1) + 'Z"/>';
      // each country: its central bank and a few houses on the shore, its name
      var bw = Math.min(shore * 0.5, ph ? 44 : 90), bh = Math.min(sea - S.y0 - 30, ph ? 42 : 78);
      o += bank(S.x0 + 10, sea - 2, bw, bh, 'is-v') + bank(S.x1 - 10 - bw, sea - 2, bw, bh, 'is-l');
      for(var k = 0; k < (ph ? 1 : 3); k++){ var hw = ph ? 16 : 22; o += house(S.x0 + 22 + bw + k * (hw + 8), sea - 2, hw, ph ? 16 : 22, k) + house(S.x1 - 22 - bw - hw - k * (hw + 8), sea - 2, hw, ph ? 16 : 22, k + 1); }
      var t = '';
      t += tx(S.x0 + 10 + bw / 2, sea + 20, 'Valdor', 'fxx-cn is-v', 'middle', f + 1);
      t += tx(S.x1 - 10 - bw / 2, sea + 20, 'Lumar', 'fxx-cn is-l', 'middle', f + 1);
      if(!ph){ t += tx(S.x0 + 10 + bw / 2, sea + 22 + f + 8, 'pays in vals', 'fxx-cs', 'middle', 11.5); t += tx(S.x1 - 10 - bw / 2, sea + 22 + f + 8, 'pays in lums', 'fxx-cs', 'middle', 11.5); }
      // financial capital: notes flying from the lower-return country to the higher-return one
      if(flow){
        var a = flow > 0 ? S.x1 - 10 - bw / 2 : S.x0 + 10 + bw / 2, b = flow > 0 ? S.x0 + 10 + bw / 2 : S.x1 - 10 - bw / 2, top = S.y0 + (ph ? 54 : 70), y0 = sea - bh - 6;
        var n = clamp(Math.round(Math.abs(flow)), 1, 8);
        o += '<path class="fxx-flow" d="M' + f1(a) + ' ' + f1(y0) + 'Q' + f1((a + b) / 2) + ' ' + f1(top - 20) + ' ' + f1(b) + ' ' + f1(y0) + '" marker-end="url(#fxx-ah)"/>';
        for(var i = 0; i < n; i++){ var tt = (i + 1) / (n + 1), qx = (1 - tt) * (1 - tt) * a + 2 * (1 - tt) * tt * (a + b) / 2 + tt * tt * b, qy = (1 - tt) * (1 - tt) * y0 + 2 * (1 - tt) * tt * (top - 20) + tt * tt * y0; o += '<rect class="fxx-cash" x="' + f1(qx - 8) + '" y="' + f1(qy - 5) + '" width="16" height="10" rx="2"/>'; }
        // the label inside the picture, on Valdor's shore under its name (review S9)
        t += tx(S.x0 + 10 + bw / 2, sea + 22 + f + 8 + (ph ? 0 : 21), flow > 0 ? 'Capital in' : 'Capital out', 'fxx-lab is-cap', 'middle', ph ? 11.5 : f);
      }
      // the exchange board on the pier in the middle: one rate is 1 ÷ the other
      var bx = (S.x0 + S.x1) / 2, bdw = ph ? 150 : 210, lh = f + 12, bdy = S.y0 + 6;
      o += '<rect class="fxx-board" x="' + f1(bx - bdw / 2) + '" y="' + f1(bdy) + '" width="' + f1(bdw) + '" height="' + f1(2 * lh + 10) + '" rx="8"/>';
      o += '<rect class="fxx-post" x="' + f1(bx - 3) + '" y="' + f1(bdy + 2 * lh + 10) + '" width="6" height="' + f1(Math.max(0, sea - bdy - 2 * lh - 10)) + '"/>';
      t += tx(bx, bdy + 6 + 0.74 * lh, '1 val = ' + r2(p) + ' lums', 'fxx-bv is-v', 'middle', f) + tx(bx, bdy + 6 + 1.74 * lh, '1 lum = ' + r2(1 / p) + ' vals', 'fxx-bv is-l', 'middle', f);
      // the ships: Valdor's exports sail right, Lumar's (Valdor's imports) sail left, crates drawn by the rate
      var len = Math.min((W - 2 * shore) * 0.42, ph ? 92 : 190), lane1 = sea + (S.y1 - sea) * 0.42, lane2 = sea + (S.y1 - sea) * 0.86;
      var ex = exportsAt(p, tr.ex), im = importsAt(p, tr.im);
      var kEx = function(n){ var a = []; for(var i = 0; i < n; i++) a.push(''); return a; };
      var ksE = tr.ex ? crateKinds(10, exportsAt(BASE, tr.ex), ex) : kEx(ex), ksI = tr.im ? crateKinds(10, importsAt(BASE, tr.im), im) : kEx(im);
      var cxa = S.x0 + shore + 30 + len / 2, cxb = S.x1 - shore - 30 - len / 2;
      o += ship(cxa, lane1, len, ksE, 1, 'is-v') + ship(cxb, lane2, len, ksI, -1, 'is-l');
      t += tx(cxa + len / 2 + 12, lane1 - 4, ph ? 'Exports ' + ex : 'Valdor exports: ' + ex + ' crates', 'fxx-lab is-v', 'start', ph ? 11.5 : f);
      t += tx(cxb - len / 2 - 12, lane2 - 4, ph ? 'Imports ' + im : 'Valdor imports: ' + im + ' crates', 'fxx-lab is-l', 'end', ph ? 11.5 : f);
      g.crates = { ex: ex, im: im };
      return { bg: '<defs><marker id="fxx-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="fxx-ahead"/></marker></defs>' + o, fg: t };
    }

    /* ---------------------------------------------------- Currency market */
    function paintMarket(){
      var g = Gm, set = settled(), b = st.b, y = 5 + (st.sd - st.ss) / 2, p = priceVal(y), ev = EVENTS.filter(function(e){ return e.id === st.ev; })[0];
      var hb = harbour(g.scene, p, ev && ev.flow ? ev.flow * 5 * Math.min(1, Math.abs(st.sd - b.d) + Math.abs(st.ss - b.s)) : 0, g, st.tr);
      setH(gBg, hb.bg);
      var specV = { kind: 'forex', names: { currency: 'val', other: 'lum' }, start: { D: b.d, S: b.s } }, shV = { D: st.sd - b.d, S: st.ss - b.s };
      var specL = { kind: 'forex', names: { currency: 'lum', other: 'val' }, start: { D: b.s, S: b.d } }, shL = { D: st.ss - b.s, S: st.sd - b.d };
      var moved = Math.abs(shV.D) > 1e-6 || Math.abs(shV.S) > 1e-6, out = '';
      var stV = { shifts: shV }, stL = { shifts: shL }; if(set && moved){ stV.eq = G.eq(specV, shV); stL.eq = G.eq(specL, shL); }
      var showV = g.two || st.view === 'val', showL = g.two || st.view === 'lum';
      if(showV) out += E.graph(specV, stV, g.gv, { label: 'Market for vals', cls: 'fxx-gv' + (set ? '' : ' fxx-mv') });
      if(showL) out += E.graph(specL, stL, g.gl, { label: 'Market for lums, the mirror', cls: 'fxx-gl' + (set ? '' : ' fxx-mv') });
      if(g.two){ var tt = 'The mirror: buying vals is selling lums'; out += tx(g.gl.x + g.gl.w / 2, g.gl.y + g.gl.w * 300 / 320 + 24, tt, 'fxx-note', 'middle', 12); }
      setH(gFg, hb.fg); setH(gGr, out);
      kDv.hide(!showV); kSv.hide(!showV); kR.hide(true); vSw.hidden = g.two; evSel.hidden = false;
      if(showV){ kDv.place(); kSv.place(); if(!dragging){ kDv.value(st.d); kSv.value(st.s); } }
      // the controls on the picture
      evSel.style.left = '8px'; evSel.style.top = '6px'; resetB.style.right = '8px'; resetB.style.left = ''; resetB.style.top = '6px';
      if(!g.two){ vSw.style.left = '50%'; vSw.style.transform = 'translateX(-50%)'; vSw.style.top = g.sw.y + 'px'; }
      // the cause line, from the drawn crossing
      var dDir = shV.D, sDir = shV.S, v0 = priceVal(5 + (b.d - b.s) / 2), up = p > v0 + 1e-4, dn = p < v0 - 1e-4, ph = g.phone;
      var pv = { t: (up ? 'val ↑: ' : dn ? 'val ↓: ' : '') + '1 val = ' + r2(p) + ' lums', role: 'a', say: 'the val ' + (up ? 'appreciates' : dn ? 'depreciates' : 'stays') + ': 1 val buys ' + r2(p) + ' lums' };
      var pl = { t: (up ? 'lum ↓: ' : dn ? 'lum ↑: ' : '') + '1 lum = ' + r2(1 / p) + ' vals', role: 'b', say: 'the lum ' + (up ? 'depreciates' : dn ? 'appreciates' : 'stays') + ': 1 lum buys ' + r2(1 / p) + ' vals' };
      // a change that starts in trade (review M1): step 1, its own effect on the ships at the old rate; step 2, the rate's
      var trd = ev && ev.tr, n1 = trd ? { ex: exportsAt(BASE, ev.tr.ex), im: importsAt(BASE, ev.tr.im) } : null, cr = g.crates;
      var arrow = function(a, z){ return a + ' → ' + z; };
      var s1l = trd ? [ev.tr.ex ? 'exports ' + arrow(10, n1.ex) : '', ev.tr.im ? 'imports ' + arrow(10, n1.im) : ''].filter(Boolean).join(', ') : '';
      var s1 = trd ? { t: '1 · ' + s1l, role: 'ev',
        say: 'step 1, the change itself at the old rate: ' + ev.tw + ', so Valdor ' + [ev.tr.ex ? 'exports go from 10 to ' + n1.ex + ' crates' : '', ev.tr.im ? 'imports go from 10 to ' + n1.im + ' crates' : ''].filter(Boolean).join(' and ') } : null;
      if(trd && st.step === 1){
        cause.set([{ t: ev.short, role: 'ev' }, s1, { t: ph ? 'then the rate' : 'next: the exchange rate', role: 'muted' }]);
        cause.take('Step 1, the change itself at the old rate: ' + ev.tw + ': ' + s1l + ' crates. Step 2 is next: the exchange rate moves.');
      }
      else if(!set) cause.set(trd ? [{ t: ev.short, role: 'muted' }, s1, { t: 'moving…', role: 'muted' }] : [{ t: ev ? ev.short : 'Curves moving', role: 'muted' }, { t: 'moving…', role: 'muted' }]);
      else if(!moved) cause.set([pv, pl, { t: ph ? 'drag D or S' : 'drag a curve, or pick a change', role: 'muted' }]);
      else {
        var parts = [];
        if(ev) parts.push({ t: ev.short, role: 'ev' });
        if(trd) parts.push(s1);
        if(Math.abs(dDir) > 1e-6) parts.push({ t: (ph ? 'D ' : 'demand for vals ') + (dDir > 0 ? 'right' : 'left'), role: 'a', say: 'demand for vals ' + (dDir > 0 ? 'right' : 'left') });
        if(Math.abs(sDir) > 1e-6) parts.push({ t: (ph ? 'S ' : 'supply of vals ') + (sDir > 0 ? 'right' : 'left'), role: 'b', say: 'supply of vals ' + (sDir > 0 ? 'right' : 'left') });
        parts.push(pv, pl);
        var vw = up ? 'dearer' : 'cheaper', s2t = 'exports ' + arrow(n1 ? n1.ex : 10, cr.ex) + ', imports ' + arrow(n1 ? n1.im : 10, cr.im);
        if(trd && (up || dn)) parts.push({ t: '2 · ' + (ph ? '' : vw + ' val: ') + s2t, role: 'nx', say: 'step 2, the ' + vw + ' val: Valdor ' + s2t.replace(/→/g, 'to') + ' crates' });
        else if(up || dn) parts.push({ t: ph ? 'NX ' + (up ? '↓' : '↑') : 'Valdor net exports ' + (up ? 'down' : 'up'), role: 'nx', say: 'Valdor’s net exports ' + (up ? 'fall' : 'rise') + ': its goods cost ' + (up ? 'more' : 'less') + ' abroad' });
        cause.set(parts);
        if(trd && (up || dn)){
          var cv = [Math.abs(dDir) > 1e-6 ? 'demand for vals ' + (dDir > 0 ? 'right' : 'left') : '', Math.abs(sDir) > 1e-6 ? 'supply of vals ' + (sDir > 0 ? 'right' : 'left') : ''].filter(Boolean).join(' and ');
          cause.take('Step 1, at the old rate: ' + ev.tw + ': ' + s1l + '. Step 2: ' + cv + ', so the val ' + (up ? 'rises' : 'falls') + ' to ' + r2(p) + ' lums (1 lum = 1 ÷ ' + r2(p) + ' = ' + r2(1 / p) + ' vals). The ' + vw + ' val makes Valdor’s goods cost ' + (up ? 'more' : 'less') + ' abroad: ' + s2t + '.');
        }
        else if(up || dn) cause.take('One currency’s rise is the other’s fall: 1 lum = 1 ÷ ' + r2(p) + ' = ' + r2(1 / p) + ' vals. ' + (ev ? cap(ev.why) + '.' : 'A ' + (up ? 'dearer val makes Valdor’s goods cost more abroad.' : 'cheaper val makes Valdor’s goods cost less abroad.')));
        else cause.take('The two shifts pulled the price opposite ways and canceled out: the rate is back at ' + r2(p) + ' lums per val.');
      }
      sayAll('Currency market: ' + cause.text() + '. Valdor exports ' + g.crates.ex + ' crates, imports ' + g.crates.im + '.');
    }
    function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

    /* ---------------------------------------------------- Balance of payments */
    function paintBop(){
      var g = Gm, set = settled(), d = st.sr - 3, fa = 20 * d, ca = -fa, y = 5 + d / 2, p = priceVal(y), ph = g.phone, f = g.f;
      var hb = harbour(g.scene, p, fa / 5, g);
      var bg = hb.bg, fg = hb.fg;
      // the knob's track under the harbour, with Lumar's rate marked
      var k = g.knob;
      bg += '<rect class="fxx-track" x="' + f1(k.x0) + '" y="' + f1(k.y - 3) + '" width="' + f1(k.x1 - k.x0) + '" height="6" rx="3"/>';
      var x3 = k.x0 + (k.x1 - k.x0) * 0.5; bg += '<path class="fxx-tick" d="M' + f1(x3) + ' ' + f1(k.y - 10) + 'v20"/>';
      fg += tx(x3, k.y + 24, 'Lumar 3%', 'fxx-cs', 'middle', 11.5) + tx(k.x0 - 10, k.y + 4, '1%', 'fxx-cs', 'end', 11.5) + tx(k.x1 + 10, k.y + 4, '5%', 'fxx-cs', 'start', 11.5);
      kR.place([k.x0, k.y, k.x1, k.y]); kR.value(st.r);
      // the ledger: the financial account and the current account, drawn from a zero line; they sum to zero
      var L = g.led, cx = (L.x0 + L.x1) / 2, half = (L.x1 - L.x0) / 2 - (ph ? 44 : 60), sc = half / 40, rowH = ph ? 66 : Math.min(84, (L.y1 - L.y0) / 3.2);
      bg += '<rect class="fxx-led" x="' + f1(L.x0) + '" y="' + f1(L.y0) + '" width="' + f1(L.x1 - L.x0) + '" height="' + f1(rowH * 2 + (ph ? 62 : 70)) + '" rx="10"/>';
      fg += tx(L.x0 + 12, L.y0 + 20, 'Valdor’s balance of payments (billions of vals)', 'fxx-lh', 'start', f);
      var rows = [['Financial account', fa, fa > 0 ? 'capital flows in' : fa < 0 ? 'capital flows out' : 'no net flow', 'fa'], ['Current account', ca, ca < 0 ? 'net exports fall' : ca > 0 ? 'net exports rise' : 'no change', 'ca']];
      rows.forEach(function(r, i){
        var yy = L.y0 + 34 + i * rowH, by = yy + (ph ? 30 : 32), w = Math.abs(r[1]) * sc, x = r[1] >= 0 ? cx : cx - w;
        fg += tx(L.x0 + 12, yy + 10, r[0] + ': ' + r[2], 'fxx-lr is-' + r[3], 'start', f);
        bg += '<rect class="fxx-bar is-' + r[3] + '" x="' + f1(x) + '" y="' + f1(by - 9) + '" width="' + f1(Math.max(0.5, w)) + '" height="18" rx="4"/>';
        var vtxt = (r[1] > 0 ? '+' : r[1] < 0 ? '−' : '') + Math.abs(Math.round(r[1])) ;
        fg += tx(r[1] >= 0 ? cx + w + 8 : cx - w - 8, by + 5, vtxt, 'fxx-lv is-' + r[3], r[1] >= 0 ? 'start' : 'end', f);
      });
      bg += '<path class="fxx-zero" d="M' + f1(cx) + ' ' + f1(L.y0 + 40) + 'V' + f1(L.y0 + 34 + 2 * rowH - 6) + '"/>';
      fg += tx(cx, L.y0 + 34 + 2 * rowH + (ph ? 14 : 18), 'Sum: ' + (fa > 0 ? '+' : fa < 0 ? '−' : '') + Math.abs(Math.round(fa)) + ' ' + (ca > 0 ? '+ ' : ca < 0 ? '− ' : '+ ') + Math.abs(Math.round(ca)) + ' = 0', 'fxx-sum', 'middle', f);
      var out = '';
      if(g.gv){ var spec = { kind: 'forex', names: { currency: 'val', other: 'lum' }, start: { D: st.rb - 3 } }, sh = { D: st.sr - st.rb }, mv = Math.abs(sh.D) > 1e-6, s2 = { shifts: sh }; if(set && mv) s2.eq = G.eq(spec, sh); out = E.graph(spec, s2, g.gv, { label: 'Market for vals', cls: 'fxx-gv' + (set ? '' : ' fxx-mv') }); }
      setH(gBg, bg); setH(gFg, fg); setH(gGr, out);
      kDv.hide(true); kSv.hide(true); kR.hide(false); vSw.hidden = true; evSel.hidden = true;
      resetB.style.right = '8px'; resetB.style.left = ''; resetB.style.top = '6px';
      var up = d > 1e-6, dn = d < -1e-6;
      if(!set) cause.set([{ t: 'Valdor ' + st.sr.toFixed(1) + '%', role: 'ev' }, { t: 'moving…', role: 'muted' }]);
      else if(!up && !dn) cause.set([{ t: 'Valdor 3% = Lumar 3%', role: 'ev' }, { t: 'no net capital flow', role: 'muted' }, { t: ph ? 'drag the rate' : 'drag Valdor’s rate', role: 'muted' }]);
      else {
        cause.set([{ t: 'Valdor ' + st.r.toFixed(1) + '% vs Lumar 3%', role: 'ev' }, { t: 'capital ' + (up ? 'in ' : 'out ') + Math.abs(Math.round(fa)) + 'B', role: 'fa', say: 'financial capital flows ' + (up ? 'in' : 'out') + ', ' + Math.abs(Math.round(fa)) + ' billion vals' },
          { t: (up ? 'val ↑: ' : 'val ↓: ') + '1 val = ' + r2(p) + ' lums', role: 'a' }, { t: 'current account ' + (ca < 0 ? '−' : '+') + Math.abs(Math.round(ca)) + 'B', role: 'ca', say: 'net exports, the current account, ' + (ca < 0 ? 'down ' : 'up ') + Math.abs(Math.round(ca)) + ' billion vals' }]);
        cause.take(up ? 'Capital flowing in raises demand for vals; the dearer val cuts net exports by as much: the current account mirrors the financial account.' : 'Capital flowing out sells vals; the cheaper val raises net exports by as much: the two accounts still sum to zero.');
      }
      sayAll('Balance of payments: ' + cause.text());
    }

    /* ---------------------------------------------------- paint and layout */
    function paint(){
      if(!Gm) return;
      if(st.tab === 'market') paintMarket(); else paintBop();
      [cueM, cueB].forEach(function(c){ if(c.active()) c.place(); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ [cueM, cueB].forEach(function(c){ if(c.active()) c.place(); }); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [evSel, resetB, vSw].forEach(function(e){ e.classList.toggle('is-ph', Gm.phone); });
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'market' ? [
        { id: 'drag', text: 'Drag the demand for vals: Lumar buyers of Valdor goods, services and bonds pay in vals. The price of the val is in lums per val.', target: function(){ return knobEl(kDv); } },
        { id: 'event', text: 'Or pick what changes: interest rates, incomes, prices or tastes, at home or abroad. Each moves one curve (prices move both).', target: function(){ return evSel; } },
        { id: 'mirror', text: 'Watch the mirror: more demand for vals is more supply of lums. The board shows one rate is 1 ÷ the other, and the ships carry the trade: a change in trade moves its ship first, then the rate adds its effect.', target: function(){ return Gm && Gm.two ? (function(){ var b = sceneBox.getBoundingClientRect(), r = Gm.gl; return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.w * 0.94, width: r.w, height: r.w * 0.94 }; })() : vSw; } }]
        : [{ id: 'rate', text: 'Drag Valdor’s real interest rate above or below Lumar’s 3%: savers send capital where it earns more.', target: function(){ return knobEl(kR); } },
           { id: 'led', text: 'The financial account counts capital flowing in; the current account counts net exports. They always sum to zero.', target: function(){ var b = sceneBox.getBoundingClientRect(), L = Gm.led; return { left: b.left + L.x0, top: b.top + L.y0, right: b.left + L.x1, bottom: b.top + L.y0 + 200, width: L.x1 - L.x0, height: 200 }; } }];
      tour = K.tour({ key: 'apmacro-fxx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      ref.innerHTML = '<p class="fxx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">The axis, the right way round</h3><p>In the market for vals the vertical axis is the price of the val in lums per val; the horizontal axis is the quantity of vals. In the mirror market for lums it is vals per lum. Writing the ratio upside down loses the graph point. One price is 1 ÷ the other, so when the val appreciates the lum depreciates.</p>' +
        '<h3 class="ls-h">Who demands and who supplies</h3><ul><li><b>Demand for vals</b>: people in Lumar buying Valdor’s goods, services and assets (they pay in vals). It rises with Lumar’s incomes, a taste for Valdor goods, tourists, a higher real interest rate in Valdor, and prices rising faster in Lumar.</li><li><b>Supply of vals</b>: people in Valdor buying Lumar’s goods, services and assets (they sell vals for lums). It rises with Valdor’s incomes, a taste for Lumar goods, a higher real interest rate in Lumar, and prices rising faster in Valdor.</li><li>A change in relative prices or real interest rates can be shown on either curve; the exam accepts demand one way or supply the other. "Prices rise faster" here moves both.</li></ul>' +
        '<h3 class="ls-h">Trade and capital</h3><p>An appreciation makes a country’s goods dearer abroad and imports cheaper, so its net exports fall (AD shifts left); a depreciation does the reverse. The ships carry the trade (10 crates each way at the start). When a change starts in trade itself (tastes, incomes, tourists, prices), its ship moves first, at the old rate (step 1, the crates it adds are lighter, the ones it takes off are outlines); then the rate moves and trims or adds to that (step 2): Lumar’s higher incomes still leave Valdor exporting more than at the start. For a change in interest rates, or a curve you drag, the ships show the rate’s effect alone, other things equal. Financial capital flows toward the higher real interest rate.</p>' +
        '<h3 class="ls-h">The balance of payments</h3><p>The <b>current account</b> counts trade in goods and services, income from abroad and transfers; the <b>financial account</b> counts buying and selling assets (bonds, shares, factories). With the capital account near zero, current account + financial account = 0: a country that takes in capital (a financial account inflow) runs a current account deficit of the same size. The lab’s numbers are teaching values: 20 billion vals of capital for each point of difference in real interest rates.</p>' +
        '<p class="ls-sub">Valdor, Lumar and their currencies are invented, as in every graded question. The drills use their own countries.</p>';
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
      else { cancelAnimationFrame(raf); raf = 0; dragging = false; st.rIn = false; snap(); stopTour(); hideCue(false); }
    }
    window.__fxx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf || !!tmr; }, priceVal: priceVal, exportsAt: exportsAt, importsAt: importsAt, EVENTS: EVENTS,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; dragging = false; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.ev !== undefined){ sel.value = o.ev || ''; if(o.ev) apply(o.ev, o.step || 2); else noEv(); }
        if(o.d !== undefined || o.s !== undefined){ noEv(); st.b = o.base || { d: st.d, s: st.s }; if(o.d !== undefined) st.d = o.d; if(o.s !== undefined) st.s = o.s; }
        if(o.view){ st.view = o.view; [].forEach.call(vSw.children, function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === o.view)); }); }
        if(o.r !== undefined){ st.rb = o.rb !== undefined ? o.rb : st.r; st.r = o.r; }
        snap(); layoutNow(true); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  /* Graph steps are ApMacroTools.drill's "graph" kind, mounted on the stage
     figure (graphHost hands drill the mount). */
  function quiz(host, data){
    T.drill(host, data, { slug: 'forex-lab', noun: 'drill',
      generate: function(r, ctx, type){ return F.generate(r, ctx, type); },
      types: [{ value: 'axis', label: 'Read the exchange rate' }, { value: 'shift', label: 'Shift the right curve' }, { value: 'nx', label: 'Net exports' }, { value: 'flows', label: 'Interest rates and capital flows' }, { value: 'bop', label: 'Balance of payments' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { axis: 'Reading the exchange rate', shift: 'Which curve shifts?', nx: 'Exchange rates and net exports', flows: 'Real interest rates and capital flows', bop: 'The balance of payments' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        api.gr = null;
        if(!p.figure) return;
        if(p.figure.html){ var fh = document.createElement('figure'); fh.className = 'cd-fig fxl-qfig fxl-qtbl'; fh.innerHTML = T.wrapTables(p.figure.html); el.appendChild(fh); return; }
        var f = document.createElement('figure');
        f.className = 'cd-fig fxl-qfig';
        var d = document.createElement('div');
        f.appendChild(d); el.appendChild(f);
        api.gr = G.mount(d, p.figure.spec, {});
      },
      graphHost: function(s, api){ return api.gr; },
      onStep: function(s, right, api){
        if(s.kind !== 'graph' || !api.gr) return;
        if(!GR.graph(s.spec, api.gr.get()).correct) api.gr.set(G.keyResponse(s.spec));
      }
    });
  }
})();
