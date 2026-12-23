/* Bank Reserves Lab page (docs/apmacro-spec.md section 6; tools v2: docs/tools-v2-apmacro-reserves-lab-brief.md).
   Mounts into #app with ApMacroTools.kit2; the model is ApMacroMath.reservesLab
   (macroeconomics/assets/tools/math/reserves-lab.js), the content macroeconomics/data/tools/reserves-lab.json.
   EXPLORE: explore() below, two tabs on one drawn stage, every graph drawn by ApMacroGraph through ApMacroTools.econ:
     Ample reserves    the central bank's building with its rate board, banks with vaults of reserves (one bar per $0.1
                       trillion), and the reserve market: the IORB knob on the flat part of reserve demand (the main
                       control) and a quiet knob on reserve supply (bond purchases and sales). Supply in the flat part
                       leaves the policy rate at IORB; drag it into the steep part and reserves are scarce.
     Limited reserves  the bond desk (the main control), the discount window and the reserve requirement on the
                       central bank's building, banks with vaults of reserves and stacks of deposits (reserves × the
                       money multiplier), and the money market: the money supply is reserves ÷ the required ratio.
   TEST YOURSELF: ApMacroTools.drill over the model's generate() (record ids reserves-lab:<context>:<step>); the shift
   step is drill's "graph" kind on the stage figure, graded by ApMacroGrade.graph. */
(function(){
  'use strict';
  var T = window.ApMacroTools, M = window.ApMacroMath, G = window.ApMacroGraph;
  (function(){ var app = document.getElementById('app'); if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Both frameworks'); })();
  if(!T || !M || !M.reservesLab || M.reservesLab.stub || !G) return;
  var RL = M.reservesLab, esc = T.esc;
  var px = G.px, py = G.py;
  function f1(v){ return Math.round(v * 10) / 10; }

  T.mount('reserves-lab', function(app, data){
    T.kit2(app, { slug: 'reserves-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------ drawing helpers (Test yourself figures) */
  function mark(t, x, y, cls, anchor){ return '<text class="rl-mark ' + (cls || '') + '" x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (anchor || 'start') + '">' + t + '</text>'; }
  function graphSvg(kind, spec, shifts, t, label){
    var moved = Object.keys(shifts).some(function(c){ return Math.abs(shifts[c]) > 1e-6; });
    var e1 = moved ? G.eq(spec, shifts) : null;
    var html = G.svg(spec, { shifts: shifts, eq: e1, marks0: kind === 'adas' ? { x: 'F' } : null }, { label: label }).replace('<svg class="mac-graph-svg"', '<svg class="mac-graph-svg is-' + kind + '"');
    var extra = [], now = G.curves(spec, shifts);
    if(kind === 'reserves' && t && t.ample){
      var rd = G.find(now, 'RD');
      extra.push(mark('IORB rate', px(4.05), py(rd.at) + ((shifts.RS || 0) < -0.3 ? 15 : -6), 'is-note'));
    }
    return html.replace('<svg class="mac-graph-svg"', '<svg class="mac-graph-svg" preserveAspectRatio="xMidYMin meet"').replace('</svg>', extra.join('') + '</svg>');
  }
  var TITLE = { reserves: 'Reserve market', money: 'Money market', adas: 'AD-AS' };
  var SUBT = { reserves: 'sets the policy rate', money: 'the nominal interest rate', adas: 'real output and the price level' };

  /* ============================================================ explore (tools v2) */
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function tx(x, y, t, cls, anchor, size){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function pc(v){ return (Math.round(v * 100) / 100).toFixed(2) + '%'; }
  function tril(x){ return '$' + (Math.round(x * 4) / 10).toFixed(1) + ' trillion'; }   // graph units of reserves: $0.4 trillion each
  function bn(v){ return '$' + Math.round(v).toLocaleString('en-US') + 'B'; }
  // Limited reserves: what the bank desk, the discount window and the requirement add up to (teaching values).
  var BASE_R = 90, DISC = [2.5, 3, 3.5, 4, 4.5], RRS = [0.1, 0.2, 0.25];
  function borrowed(d){ return Math.round((4.5 - d) * 10 * 100) / 100; }     // $B borrowed at the discount window
  function limitedNow(o){ var R = BASE_R + o.bonds + borrowed(o.disc), M0 = R / o.rr; return { R: R, M: M0, x: clamp(5 * M0 / 1000, 0.6, 9.6), mm: 1 / o.rr }; }
  function rateAmple(iorb, R){ return R >= 4 ? iorb : iorb + (4 - R) * 1.5; }

  function explore(host, data){
    var K = window.LevlKit2, E = T.econ;
    if(!K) return { stage: host, shown: function(){} };
    var items = [{ value: 'ample', label: 'Ample reserves', short: 'Ample' }, { value: 'limited', label: 'Limited reserves', short: 'Limited' }];
    var st = { tab: 'ample', mode: 'explore',
      a: { iorb: 3, R: 7, si: 3, sR: 7, b: { iorb: 3, R: 7 }, last: null },
      l: { bonds: 0, disc: 3.5, rr: 0.1, sx: 5, b: { bonds: 0, disc: 3.5, rr: 0.1 }, last: null } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(items.some(function(i){ return i.value === q0; })) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0, dragging = false;
    var stage = document.createElement('div'); stage.className = 'rlx';
    var tabs = K.tabs({ label: 'Reserves lab', value: st.tab, big: true, items: items, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { ample: 'With ample reserves, the IORB rate sets the policy rate', limited: 'With limited reserves, the quantity of reserves sets the rate' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'rlx-scene';
    sceneBox.innerHTML = '<svg class="rlx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Reserves lab picture" data-ls-text="keep"><g class="rlx-bg"></g><g class="rlx-fg"></g><g class="rlx-gr"></g></svg><div class="rlx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.rlx-bg'), gFg = svg.querySelector('.rlx-fg'), gGr = svg.querySelector('.rlx-gr'), fade = sceneBox.querySelector('.rlx-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'rlx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } }, take: function(t){ cause0.take(t); lastCause = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    // a layer is rebuilt only when its markup changed (a drag repaints the graph, not the whole scene); the live region
    // and the picture's name only when their words did
    function setH(el, h){ if(el.__h !== h){ el.__h = h; el.innerHTML = h; } }
    function sayAll(label){ var t = cause.text(); if(live.__t !== t){ live.__t = t; live.textContent = t; } if(svg.__l !== label){ svg.__l = label; svg.setAttribute('aria-label', label); } }
    var ref = document.createElement('div'); ref.className = 'ls-sec rlx-ref';
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, fs, cls, lo, hi){ var w = tw(t, fs, 900) + 20, h = fs + 12, x0 = clamp(x - w / 2, lo, hi - w); return '<g class="rlx-pill ' + (cls || '') + '"><rect x="' + f1(x0) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 600; return clamp(window.innerHeight - (sc.top + window.scrollY) - 120, 430, 680); }
    function geo(W){
      var g = { W: W, phone: W < 700 }, H = availH(g.phone);
      g.f = g.phone ? 12 : 13;
      if(g.phone){
        var gw = Math.min(W - 24, 380), sh = st.tab === 'ample' ? 196 : 292;
        g.scene = { x0: 8, x1: W - 8, y0: 6, y1: sh };
        g.graph = { x: (W - gw) / 2, y: sh + 14, w: gw };
        H = sh + 14 + gw * 300 / 320 + 30;
      } else {
        var gw2 = Math.max(320, Math.min(W * 0.54, (H - 40) * 320 / 300, 600));
        g.graph = { x: W - gw2 - 14, y: 10, w: gw2 };
        g.scene = { x0: 12, x1: g.graph.x - 28, y0: 8, y1: Math.max(H - 10, 10 + gw2 * 300 / 320) };
        H = Math.max(H, 10 + gw2 * 300 / 320 + 30);
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- Ample: the knobs on the reserve market */
    function grect(){ return Gm ? Gm.graph : null; }
    var kI = K.handle(layer, { key: 'apmacro-rlx-iorb', label: 'IORB rate: drag the flat part of reserve demand up or down (arrow keys move it 0.25 point)', value: 3, min: 1.5, max: 5, step: 0.25,
      at: function(v){ var r = grect(); if(!r) return null; var m = E.map(r); return [m.X(5.5), m.Y(v)]; },
      pick: function(x, y){ var r = grect(); if(!r) return null; var m = E.map(r); return clamp(Math.round(m.gy(y) * 4) / 4, 1.5, 5); },
      dir: function(){ return 90; }, tag: function(v){ return 'IORB ' + pc(v); }, tagSide: function(){ return 'up'; }, chipSide: function(){ return 'right'; },
      bounds: function(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; },
      valuetext: function(v){ return 'IORB rate ' + pc(v) + '; policy rate ' + pc(rateAmple(v, st.a.R)); },
      onStart: function(){ startDrag('iorb'); }, onInput: function(v){ hideCue(true); tourDid('iorb'); st.a.iorb = v; st.a.last = 'iorb'; if(dragging){ st.a.si = v; paint(); } else ease(); }, onEnd: function(){ endDrag(); } });
    var kR = K.handle(layer, { key: 'apmacro-rlx-res', label: 'Reserves: drag reserve supply right (the central bank buys bonds) or left (it sells them); arrow keys move $0.1 trillion', value: 7, min: 1.5, max: 9, step: 0.25, quiet: true,
      at: function(v){ var r = grect(); if(!r) return null; var m = E.map(r); return [m.X(v), m.Y(2.1)]; },
      pick: function(x){ var r = grect(); if(!r) return null; var m = E.map(r); return clamp(Math.round(m.gx(x) * 4) / 4, 1.5, 9); },
      dir: function(){ return 0; }, tag: function(v){ return tril(v).replace(' trillion', 'T'); }, tagSide: function(){ return 'right'; },
      valuetext: function(v){ return 'Reserves ' + tril(v) + (v < 4 ? ': scarce, on the steep part of reserve demand' : ': ample, on the flat part') + '; policy rate ' + pc(rateAmple(st.a.iorb, v)); },
      onStart: function(){ startDrag('R'); }, onInput: function(v){ hideCue(true); tourDid('res'); st.a.R = v; st.a.last = 'R'; if(dragging){ st.a.sR = v; paint(); } else ease(); }, onEnd: function(){ endDrag(); } });

    /* ---------------------------------------------------- Limited: the bond desk, the window, the requirement */
    var kB = K.drag(layer, { key: 'apmacro-rlx-bonds', label: 'Bond desk: drag right to buy bonds from banks, left to sell them ($5 billion a step)', min: -30, max: 30, step: 5, value: 0, track: [0, 0, 1, 0],
      valuetext: function(v){ return v > 0 ? 'The central bank buys $' + v + ' billion of bonds' : v < 0 ? 'The central bank sells $' + (-v) + ' billion of bonds' : 'No bond trade'; },
      tag: function(v){ return v > 0 ? 'Buy $' + v + 'B' : v < 0 ? 'Sell $' + (-v) + 'B' : 'No trade'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('bonds'); mark0('bonds'); st.l.bonds = v; st.l.last = 'bonds'; ease(); }, onEnd: function(){ endDrag(); } });
    var kD = K.drag(layer, { key: 'apmacro-rlx-disc', label: 'Discount rate: drag up to raise it, down to lower it (2.5% to 4.5%)', min: 2.5, max: 4.5, step: 0.5, value: 3.5, track: [0, 1, 0, 0], quiet: true,
      valuetext: function(v){ return 'Discount rate ' + v.toFixed(1) + '%: banks borrow ' + bn(borrowed(v)) + ' of reserves'; },
      tag: function(v){ return v.toFixed(1) + '%'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('disc'); mark0('disc'); st.l.disc = v; st.l.last = 'disc'; ease(); }, onEnd: function(){ endDrag(); } });
    var kQ = K.drag(layer, { key: 'apmacro-rlx-rr', label: 'Reserve requirement: drag up to raise it (10%, 20% or 25%)', min: 10, max: 25, step: 5, value: 10, track: [0, 1, 0, 0], quiet: true,
      valuetext: function(v){ var r = snapRr(v / 100); return 'Required reserve ratio ' + Math.round(r * 100) + '%: the money multiplier is ' + f1(1 / r); },
      tag: function(v){ return Math.round(snapRr(v / 100) * 100) + '%'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); tourDid('rr'); mark0('rr'); var r = snapRr(v / 100); if(Math.round(r * 100) !== v) kQ.value(Math.round(r * 100)); if(r !== st.l.rr){ st.l.rr = r; st.l.last = 'rr'; ease(); } }, onEnd: function(){ endDrag(); } });
    function snapRr(r){ var b = RRS[0]; RRS.forEach(function(x){ if(Math.abs(x - r) < Math.abs(b - r)) b = x; }); return b; }
    // a change starts from where the picture is: that is the "before" the graph shows (curve 1) and the cause line counts from
    function mark0(k){ var L = st.l; if(dragging || L.inChange) return; L.b = { bonds: L.bonds, disc: L.disc, rr: L.rr }; L.inChange = true; }
    function startDrag(k){
      dragging = true;
      if(st.tab === 'ample'){ var A = st.a; A.b = { iorb: A.iorb, R: A.R }; } else { var L = st.l; L.b = { bonds: L.bonds, disc: L.disc, rr: L.rr }; }
    }
    function endDrag(){ dragging = false; st.l.inChange = false; paint(); }

    var cueA = K.cue(layer, { key: 'apmacro-rlx', text: 'Drag IORB up or down', side: 'left', at: function(){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r); return [m.X(5.5) - 20, m.Y(st.a.si) + 46]; } });
    var cueL = K.cue(layer, { key: 'apmacro-rlx-l', text: 'Drag the bond desk', side: 'right', at: function(){ return Gm && Gm.desk ? [Gm.desk.x1 + 16, Gm.desk.y] : [0, 0]; } });
    var cueAp = K.cue(layer, { key: 'apmacro-rlx', text: 'Drag IORB', side: 'left', at: function(){ var r = grect(); if(!r) return [0, 0]; var m = E.map(r); return [m.X(5.5) - 20, m.Y(st.a.si) - 40]; } });
    function cueNow(){ return st.tab === 'ample' ? (Gm && Gm.phone ? cueAp : cueA) : cueL; }
    function hideCue(u){ [cueA, cueAp, cueL].forEach(function(c){ if(c.active()) c.hide(u); }); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; var had = [cueA, cueAp, cueL].some(function(c){ return c.active(); }); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cueNow().show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    // every change glides: the drawn values (si, sR, sx) follow the set ones, and every word is read off the drawn values
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var moving = false;
        function go(o, k, sk, tol, rate){ var d = o[k] - o[sk]; if(Math.abs(d) < tol){ o[sk] = o[k]; return; } moving = true; o[sk] += d * Math.min(1, rate * dt); }
        go(st.a, 'iorb', 'si', 0.004, 9); go(st.a, 'R', 'sR', 0.004, 9);
        st.l.x = limitedNow(st.l).x; go(st.l, 'x', 'sx', 0.004, 8);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function snap(){ st.a.si = st.a.iorb; st.a.sR = st.a.R; st.l.x = st.l.sx = limitedNow(st.l).x; }
    function settledA(){ return st.a.si === st.a.iorb && st.a.sR === st.a.R && !dragging; }
    function settledL(){ return st.l.sx === limitedNow(st.l).x && !dragging; }

    /* ---------------------------------------------------- the drawn buildings */
    function fedBld(x, y1, w, h){
      var o = '<g class="rlx-fed">', bh = h * 0.7, by = y1 - bh;
      o += '<rect class="rlx-fed-b" x="' + f1(x) + '" y="' + f1(by) + '" width="' + f1(w) + '" height="' + f1(bh) + '"/>';
      for(var i = 0; i < 6; i++) o += '<rect class="rlx-fed-col" x="' + f1(x + w * (0.06 + i * 0.165)) + '" y="' + f1(by + bh * 0.12) + '" width="' + f1(w * 0.07) + '" height="' + f1(bh * 0.8) + '"/>';
      o += '<path class="rlx-fed-r" d="M' + f1(x - 5) + ' ' + f1(by) + 'L' + f1(x + w / 2) + ' ' + f1(y1 - h) + 'L' + f1(x + w + 5) + ' ' + f1(by) + 'Z"/>';
      o += '<rect class="rlx-fed-st" x="' + f1(x - 8) + '" y="' + f1(y1 - 6) + '" width="' + f1(w + 16) + '" height="6"/>';
      return o + '</g>';
    }
    function bankBld(x, y1, w, h){
      var o = '<g class="rlx-bank">', by = y1 - h * 0.74;
      o += '<rect class="rlx-bk" x="' + f1(x) + '" y="' + f1(by) + '" width="' + f1(w) + '" height="' + f1(h * 0.74) + '"/>';
      for(var c = 0; c < 4; c++) o += '<rect class="rlx-bk-col" x="' + f1(x + w * (0.1 + c * 0.23)) + '" y="' + f1(by + h * 0.12) + '" width="' + f1(w * 0.1) + '" height="' + f1(h * 0.5) + '"/>';
      o += '<path class="rlx-bk-r" d="M' + f1(x - 3) + ' ' + f1(by) + 'L' + f1(x + w / 2) + ' ' + f1(y1 - h) + 'L' + f1(x + w + 3) + ' ' + f1(by) + 'Z"/>';
      return o + '</g>';
    }
    /* a vault of gold bars: n bars in rows of `per`; returns svg and the top of the pile */
    /* half: one more bar of half the width on top, for half a bar's worth (review S11: $105 billion is 10½ bars) */
    function vault(x, yb, w, n, per, bh, cls, half){
      var o = '<g class="rlx-vault ' + (cls || '') + '">', bw = (w - 6) / per, rows = Math.ceil((n + (half ? 1 : 0)) / per);
      for(var i = 0; i < n + (half ? 1 : 0); i++){ var rI = Math.floor(i / per), cI = i % per, hf = i === n; o += '<rect class="rlx-bar' + (hf ? ' is-half' : '') + '" x="' + f1(x + 3 + cI * bw + 0.8) + '" y="' + f1(yb - 3 - (rI + 1) * bh) + '" width="' + f1(hf ? (bw - 1.6) / 2 : bw - 1.6) + '" height="' + f1(bh - 1.4) + '" rx="1.5"/>'; }
      return { svg: o + '</g>', top: yb - 3 - rows * bh };
    }
    // a count to the nearest half: [whole ones, 1 if a half is left]
    function halves(v){ var q = Math.round(v * 2) / 2, w = Math.floor(q); return [w, q > w ? 1 : 0]; }

    /* ---------------------------------------------------- Ample reserves */
    function paintAmple(){
      var g = Gm, A = st.a, S = g.scene, f = g.f, settled = settledA();
      var rate = rateAmple(A.si, A.sR), scarce = A.sR < 4 - 1e-9;
      var bg = '<rect class="rlx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(S.x1 - S.x0) + '" height="' + f1(S.y1 - S.y0) + '" rx="12"/>', fg = '';
      var Sw = S.x1 - S.x0, Sh = S.y1 - S.y0, gy = g.phone ? S.y0 + 112 : S.y0 + Sh * 0.58;
      bg += '<rect class="rlx-ground" x="' + f1(S.x0) + '" y="' + f1(gy) + '" width="' + f1(Sw) + '" height="' + f1(S.y1 - gy) + '" rx="0"/>';
      // the central bank and its board
      var fw = g.phone ? Math.min(112, Sw * 0.33) : Math.min(230, Sw * 0.36), fh = g.phone ? 92 : Math.min(170, (gy - S.y0) - 30), fx = S.x0 + (g.phone ? 8 : 18);
      bg += fedBld(fx, gy, fw, fh);
      bg += tx(fx + fw / 2, gy + 17, 'Central bank', 'rlx-name', 'middle', f);
      // the board: IORB (set by the bank) and the policy rate (where reserve supply meets reserve demand), read off the drawn curves
      var bx = fx + fw + (g.phone ? 10 : 22), bw = Math.min(g.phone ? S.x1 - bx - 6 : 270, S.x1 - bx - 8), lh = f + 12, by = S.y0 + (g.phone ? 8 : 16);
      var rows = [['IORB rate', pc(A.si)], ['Policy rate', pc(rate)], ['Bank loans', pc(rate + 3)]];
      bg += '<rect class="rlx-board" x="' + f1(bx) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(rows.length * lh + 10) + '" rx="8"/>';
      rows.forEach(function(r, i){ var y = by + 6 + (i + 0.72) * lh; fg += tx(bx + 10, y, r[0], 'rlx-bl' + (i === 1 ? ' is-rate' : ''), 'start', f) + tx(bx + bw - 10, y, r[1], 'rlx-bv' + (i === 1 ? ' is-rate' : i === 0 ? ' is-iorb' : ''), 'end', f); });
      // the banks and their vaults: one gold bar per $0.1 trillion of reserves, shared out across three banks
      var b0 = g.phone ? bx : bx, b1 = S.x1 - (g.phone ? 6 : 14), nb = 3, slot = (b1 - b0) / nb, bkw = Math.min(slot * 0.78, g.phone ? 64 : 120), bkh = g.phone ? Math.min(gy - (by + rows.length * lh + 16), 54) : Math.min(110, gy - (by + rows.length * lh + 26));
      var bars = Math.round(A.sR * 4), per = 3, vTop = gy + 8, vMax = S.y1 - (g.phone ? 24 : 34), bh = Math.min(g.phone ? 9 : 28, (vMax - vTop - 10) / 4), vBot = vTop + 4 * bh + 10;
      var drawn = 0;
      for(var i = 0; i < nb; i++){
        var cx = b0 + slot * (i + 0.5), n = Math.floor(bars / nb) + (i < bars % nb ? 1 : 0);
        bg += bankBld(cx - bkw / 2, gy, bkw, Math.max(30, bkh));
        var vw = Math.min(bkw, g.phone ? 50 : 96);
        bg += '<rect class="rlx-vbox" x="' + f1(cx - vw / 2) + '" y="' + f1(vTop) + '" width="' + f1(vw) + '" height="' + f1(vBot - vTop) + '" rx="5"/>';
        bg += vault(cx - vw / 2, vBot, vw, n, per, bh).svg; drawn += n;
      }
      g.bars = drawn;
      fg += tx(g.phone ? (S.x0 + S.x1) / 2 : (b0 + b1) / 2, g.phone ? S.y1 - 8 : Math.min(S.y1 - 12, vBot + 24), (g.phone ? 'Reserves ' + tril(A.sR) + ' · 1 bar = $0.1T' : 'Bank reserves ' + tril(A.sR) + ' (1 bar = $0.1 trillion)'), 'rlx-res', 'middle', f);
      setH(gBg, bg);
      // the reserve market: reserve demand flat at the IORB rate, reserve supply where the central bank put it
      var b = A.b, spec = { kind: 'reserves', start: { RD: b.iorb - 3, RS: b.R - 7 } }, sh = { RD: A.si - b.iorb, RS: A.sR - b.R };
      var moved = Math.abs(sh.RD) > 1e-6 || Math.abs(sh.RS) > 1e-6, st2 = { shifts: sh };
      if(settled && moved) st2.eq = G.eq(spec, sh);
      var gsvg = E.graph(spec, st2, g.graph, { label: 'Reserve market', cls: 'rlx-g' + (settled ? '' : ' rlx-mv') });
      var m = E.map(g.graph), zone = '';
      // the two worlds drawn under the curves: reserve demand is steep where reserves are scarce, flat where they are ample
      zone += '<rect class="rlx-zone is-scarce" x="' + f1(m.X(0)) + '" y="' + f1(m.Y(10)) + '" width="' + f1(m.X(4) - m.X(0)) + '" height="' + f1(m.Y(0) - m.Y(10)) + '"/>';
      zone += '<rect class="rlx-zone is-ample" x="' + f1(m.X(4)) + '" y="' + f1(m.Y(10)) + '" width="' + f1(m.X(10) - m.X(4)) + '" height="' + f1(m.Y(0) - m.Y(10)) + '"/>';
      // each word where it is farthest from both drawn positions of reserve supply (and their labels)
      function spot(a, z){ var best = a, bd = -1; for(var x = a; x <= z + 1e-9; x += 0.2){ var d = Math.min(Math.abs(x - A.sR), Math.abs(x - b.R)); if(d > bd){ bd = d; best = x; } } return best; }
      zone += tx(m.X(spot(0.9, 3.1)), m.Y(0) - 14, 'Scarce', 'rlx-zt', 'middle', 12) + tx(m.X(spot(4.9, 9.1)), m.Y(0) - 14, 'Ample', 'rlx-zt', 'middle', 12);
      if(!(settled && moved)){ var yx = scarce ? rate : A.si; zone += ''; gsvg += '<circle class="rlx-now" cx="' + f1(m.X(A.sR)) + '" cy="' + f1(m.Y(yx)) + '" r="5"/>'; }
      setH(gFg, fg); setH(gGr, zone + gsvg);
      kI.place(); kR.place(); kI.value(A.iorb); kR.value(A.R);
      // the cause line, from the drawn state
      var dI = A.iorb - b.iorb, dR = A.R - b.R, r0 = rateAmple(b.iorb, b.R);
      if(!settled) cause.set([{ t: A.last === 'R' ? 'Reserves ' + tril(A.sR) : 'IORB ' + pc(A.si), role: A.last === 'R' ? 'res' : 'iorb' }, { t: 'moving…', role: 'muted' }]);
      else if(A.last === 'iorb' && dI){
        cause.set([{ t: 'IORB ' + pc(b.iorb) + ' → ' + pc(A.iorb), role: 'iorb' }, { t: (g.phone ? 'flat part ' : 'reserve demand ') + (dI > 0 ? 'up' : 'down'), role: 'iorb', say: 'the flat part of reserve demand ' + (dI > 0 ? 'up' : 'down') }, { t: 'policy rate ' + pc(rate), role: 'rate' }, { t: 'loan rates ' + (dI > 0 ? 'up' : 'down'), role: 'rate' }]);
        cause.take(scarce ? 'IORB still lifts the whole curve, so the policy rate moves with it; with scarce reserves it sits above IORB, on the steep part.' : 'With ample reserves the policy rate sits on the flat part of reserve demand, so it moves point for point with the IORB rate.');
      } else if(A.last === 'R' && dR){
        var wasA = b.R >= 4, nowA = !scarce;
        cause.set([{ t: (dR > 0 ? 'Buys' : 'Sells') + ' bonds: reserves ' + (dR > 0 ? '+' : '−') + tril(Math.abs(dR)).replace(' trillion', 'T'), role: 'res', say: (dR > 0 ? 'buys' : 'sells') + ' bonds: reserves ' + (dR > 0 ? 'up ' : 'down ') + tril(Math.abs(dR)) }, { t: (g.phone ? 'supply ' : 'reserve supply ') + (dR > 0 ? 'right' : 'left'), role: 'res', say: 'reserve supply ' + (dR > 0 ? 'right' : 'left') },
          nowA && wasA ? { t: 'still on the flat part', role: 'muted' } : { t: nowA ? 'back on the flat part' : 'on the steep part: scarce', role: 'muted' },
          { t: Math.abs(rate - r0) < 0.005 ? 'policy rate stays ' + pc(rate) : 'policy rate ' + pc(rate), role: 'rate' }]);
        cause.take(nowA && wasA ? 'Buying or selling bonds changes reserves, but with ample reserves the rate stays at IORB. That is why the central bank moves administered rates.' : !nowA ? 'Only when reserves are scarce does the quantity of reserves move the policy rate: the limited reserves world (tab 2).' : 'Back in the ample range the policy rate rests on IORB again.');
      } else cause.set([{ t: 'IORB ' + pc(A.iorb), role: 'iorb' }, { t: scarce ? 'supply on the steep part' : 'supply in the flat part', role: 'res', say: scarce ? 'reserve supply on the steep part' : 'reserve supply in the flat part' }, { t: 'policy rate ' + pc(rate), role: 'rate' }]);
      sayAll('Ample reserves: the central bank pays ' + pc(A.si) + ' on reserves; banks hold ' + tril(A.sR) + ' of reserves; ' + cause.text());
    }

    /* ---------------------------------------------------- Limited reserves */
    function paintLimited(){
      var g = Gm, L = st.l, S = g.scene, f = g.f, settled = settledL(), now = limitedNow(L), base = limitedNow(L.b);
      // the drawn money supply, and the reserves and deposits that make it (in step with the curve while it glides)
      var t = Math.abs(now.x - base.x) > 1e-9 ? clamp((L.sx - base.x) / (now.x - base.x), 0, 1) : 1;
      var Rd = base.R + (now.R - base.R) * t, Md = L.sx * 1000 / 5;
      var bg = '<rect class="rlx-sky" x="' + f1(S.x0) + '" y="' + f1(S.y0) + '" width="' + f1(S.x1 - S.x0) + '" height="' + f1(S.y1 - S.y0) + '" rx="12"/>', fg = '';
      var Sw = S.x1 - S.x0, Sh = S.y1 - S.y0, ph = g.phone, top = S.y0 + (ph ? 58 : 70), gy = ph ? S.y0 + 172 : S.y0 + Sh * 0.5;
      bg += '<rect class="rlx-ground" x="' + f1(S.x0) + '" y="' + f1(gy) + '" width="' + f1(Sw) + '" height="' + f1(S.y1 - gy) + '"/>';
      // banner: reserves × the money multiplier = the money supply (the simple model's most)
      var fsb = ph ? 12 : 14;
      var txt = settled ? (ph ? bn(now.R) + ' × ' + f1(now.mm) + ' = ' + bn(now.M) + ' of money' : 'Reserves ' + bn(now.R) + ' × money multiplier ' + f1(now.mm) + ' = money supply ' + bn(now.M)) : 'Money supply = reserves × money multiplier';
      fg += pill((S.x0 + S.x1) / 2, S.y0 + 18, txt, fsb, 'rlx-banner', S.x0 + 4, S.x1 - 4);
      if(settled) fg += tx((S.x0 + S.x1) / 2, S.y0 + 18 + fsb + 13, 'Money multiplier = 1 ÷ ' + L.rr.toFixed(2) + ' = ' + f1(now.mm) + (ph ? '' : ' (the most, in the simple model)'), 'rlx-sub', 'middle', ph ? 11.5 : f);
      // the central bank with the discount window and the requirement as signs on it, the bond desk in front
      var fw = ph ? Math.min(98, Sw * 0.29) : Math.min(210, Sw * 0.3), fh = ph ? Math.min(78, gy - top - 4) : Math.min(160, gy - top - 10), fx = S.x0 + (ph ? 6 : 16);
      bg += fedBld(fx, gy, fw, fh);
      // the bond desk: bonds the central bank holds pile up as it buys
      var dk = { x0: fx + 6, x1: fx + fw - 6, y: gy + (ph ? 34 : 44) }; g.desk = dk;
      bg += '<rect class="rlx-desk" x="' + f1(fx - 4) + '" y="' + f1(dk.y - 10) + '" width="' + f1(fw + 8) + '" height="20" rx="4"/>';
      fg += tx(fx + fw / 2, dk.y + (ph ? 40 : 46), 'Bond desk', 'rlx-name', 'middle', f);   // clear of the knob (review S10)
      var nBonds = 6 + Math.round(L.bonds / 5); for(var k = 0; k < nBonds; k++) bg += '<rect class="rlx-bond" x="' + f1(fx + fw * 0.62) + '" y="' + f1(dk.y - 13 - (k + 1) * 3.2) + '" width="' + f1(Math.min(34, fw * 0.3)) + '" height="2.4" rx="1"/>';
      kB.place([dk.x0, dk.y, dk.x1, dk.y]); kB.value(L.bonds);
      // the two signs: discount window and reserve requirement, each a slot with its knob
      var sx0 = fx + fw + (ph ? 10 : 28), sgw = ph ? 50 : 84, gap = ph ? 6 : 16, sTop = top + (ph ? 34 : 34), sBot = gy - (ph ? 12 : 20);
      [['Discount', 'rate', kD, 2.5, 4.5, L.disc], ['Reserve', 'ratio', kQ, 10, 25, L.rr * 100]].forEach(function(sg, i){
        var x = sx0 + i * (sgw + gap), cxs = x + sgw / 2;
        bg += '<rect class="rlx-sign" x="' + f1(x) + '" y="' + f1(sTop - 38) + '" width="' + f1(sgw) + '" height="' + f1(sBot - sTop + 52) + '" rx="7"/>';
        fg += tx(cxs, sTop - 25, sg[0], 'rlx-sgn', 'middle', ph ? 11 : 12) + tx(cxs, sTop - 5, sg[1], 'rlx-sgn', 'middle', ph ? 11 : 12);
        bg += '<rect class="rlx-slot" x="' + f1(cxs - 3) + '" y="' + f1(sTop + 8) + '" width="6" height="' + f1(sBot - sTop - 8) + '" rx="3"/>';
        sg[2].place([cxs, sBot, cxs, sTop + 8], i === 0 ? 'left' : 'right');
      });
      g.signs = { x0: sx0, x1: sx0 + 2 * sgw + gap };
      kD.value(L.disc); kQ.value(Math.round(L.rr * 100));
      // the banks: a vault of reserves (one bar per $10 billion) and the deposits it supports (one note per $10 billion)
      var b0 = sx0 + 2 * sgw + gap + (ph ? 8 : 30), b1 = S.x1 - (ph ? 4 : 14), nb = 3, slot = (b1 - b0) / nb, bkw = Math.min(slot * 0.84, ph ? 50 : 110), bkh = ph ? 46 : Math.min(100, gy - top - 20);
      var vTop = gy + 8, vBot = S.y1 - (ph ? 26 : 34), hB = halves(Rd / 10), hN = halves(Md / 10), barsN = hB[0], notesN = hN[0];
      var bh = Math.min(ph ? 8 : 12, (vBot - vTop - 6) / 5), nh = Math.min(3, (vBot - vTop - 6) / Math.ceil(140 / nb));
      var drawnB = 0, drawnN = 0;
      for(var i = 0; i < nb; i++){
        var cx = b0 + slot * (i + 0.5), nB = Math.floor(barsN / nb) + (i < barsN % nb ? 1 : 0), nN = Math.floor(notesN / nb) + (i < notesN % nb ? 1 : 0);
        var halfB = hB[1] && i === barsN % nb, halfN = hN[1] && i === notesN % nb;
        bg += bankBld(cx - bkw / 2, gy, bkw, Math.max(30, bkh));
        var vw = Math.min(slot * 0.9, ph ? 54 : 110), hw = vw * 0.42;
        bg += '<rect class="rlx-vbox" x="' + f1(cx - vw / 2) + '" y="' + f1(vTop) + '" width="' + f1(vw) + '" height="' + f1(vBot - vTop) + '" rx="5"/>';
        fg += vault(cx - vw / 2, vBot, hw, nB, 1, bh, '', halfB).svg; drawnB += nB + (halfB ? 0.5 : 0);
        var nx = cx - vw / 2 + hw + 4, nw = vw - hw - 8;
        for(var q = 0; q < nN + (halfN ? 1 : 0); q++) fg += '<rect class="rlx-note' + (q === nN ? ' is-half' : '') + '" x="' + f1(nx) + '" y="' + f1(vBot - 3 - (q + 1) * nh) + '" width="' + f1(q === nN ? nw / 2 : nw) + '" height="' + f1(Math.max(1, nh - 0.8)) + '"/>';
        drawnN += nN + (halfN ? 0.5 : 0);
      }
      g.bars = drawnB; g.notes = drawnN;
      // the caption stays inside the picture (review S10): centred under the banks when it fits, else pulled in
      var capT = ph ? 'Reserves ' + bn(Rd) + ' · money ' + bn(Md) : 'Gold: reserves ' + bn(Rd) + '  ·  green: deposits, the money supply ' + bn(Md) + '  ($10B each)', capW = tw(capT, f, 800);
      fg += tx(clamp(ph ? (S.x0 + S.x1) / 2 : (b0 + b1) / 2, S.x0 + 8 + capW / 2, S.x1 - 8 - capW / 2), S.y1 - (ph ? 7 : 12), capT, 'rlx-res', 'middle', f);
      setH(gBg, bg);
      // the money market: the money supply is reserves ÷ the required ratio
      var spec = { kind: 'money', start: { MS: base.x - 5 } }, sh = { MS: L.sx - base.x }, moved = Math.abs(sh.MS) > 1e-6, st2 = { shifts: sh };
      if(settled && moved) st2.eq = G.eq(spec, sh);
      var gsvg = E.graph(spec, st2, g.graph, { label: 'Money market', cls: 'rlx-g' + (settled ? '' : ' rlx-mv') });
      var m = E.map(g.graph);
      if(!(settled && moved)) gsvg += '<circle class="rlx-now" cx="' + f1(m.X(L.sx)) + '" cy="' + f1(m.Y(10 - L.sx)) + '" r="5"/>';
      setH(gFg, fg); setH(gGr, gsvg);
      // the cause line, from what changed since the picture last rested
      var b = L.b, dM = now.M - base.M, dir = dM > 0 ? 'right' : 'left', iw = dM > 0 ? 'interest rate down' : 'interest rate up';
      if(!settled) cause.set([{ t: L.last === 'rr' ? 'Requirement ' + Math.round(L.rr * 100) + '%' : L.last === 'disc' ? 'Discount rate ' + L.disc.toFixed(1) + '%' : 'Bonds', role: 'tool' }, { t: 'moving…', role: 'muted' }]);
      else if(Math.abs(dM) < 0.5) cause.set([{ t: 'Reserves ' + bn(now.R), role: 'res' }, { t: '× ' + f1(now.mm) + ' = money ' + bn(now.M), role: 'money' }, { t: ph ? 'drag the desk' : 'drag the bond desk', role: 'muted' }]);
      else {
        var first;
        if(L.last === 'rr') first = [{ t: 'Requirement ' + Math.round(b.rr * 100) + '% → ' + Math.round(L.rr * 100) + '%', role: 'tool' }, { t: 'multiplier ' + f1(1 / b.rr) + ' → ' + f1(now.mm), role: 'money' }];
        else if(L.last === 'disc') first = [{ t: 'Discount rate ' + L.disc.toFixed(1) + '%', role: 'tool' }, { t: 'banks borrow ' + (now.R > base.R ? '+' : '−') + bn(Math.abs(now.R - base.R)), role: 'res' }];
        else first = [{ t: (L.bonds > b.bonds ? 'Buys ' : 'Sells ') + bn(Math.abs(L.bonds - b.bonds)) + ' of bonds', role: 'tool' }, { t: 'reserves ' + (now.R > base.R ? '+' : '−') + bn(Math.abs(now.R - base.R)), role: 'res' }];
        cause.set(first.concat([{ t: 'money ' + (dM > 0 ? '+' : '−') + bn(Math.abs(dM)), role: 'money' }, { t: 'MS ' + dir + ', ' + iw, role: 'rate', say: 'the money supply shifts ' + dir + ', so the ' + iw.replace('interest', 'nominal interest') }]));
        cause.take(L.last === 'rr' ? 'The requirement works through the multiplier: each dollar of reserves supports ' + (L.rr > b.rr ? 'less' : 'more') + ' money, so the money supply shifts ' + dir + '.' : 'Every limited-reserves tool changes the quantity of reserves, and reserves × the money multiplier is the money supply: it shifts ' + dir + ', and the interest rate ' + (dM > 0 ? 'falls.' : 'rises.'));
      }
      sayAll('Limited reserves: ' + cause.text());
    }

    /* ---------------------------------------------------- paint and layout */
    function paint(){
      if(!Gm) return;
      var t = st.tab;
      kI.hide(t !== 'ample'); kR.hide(t !== 'ample'); kB.hide(t !== 'limited'); kD.hide(t !== 'limited'); kQ.hide(t !== 'limited');
      if(t === 'ample') paintAmple(); else paintLimited();
      [cueA, cueAp, cueL].forEach(function(c){ if(c.active()) c.place(); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 700);
      if(!force && W === lastW && H0 === lastH && Gm){ [cueA, cueAp, cueL].forEach(function(c){ if(c.active()) c.place(); }); return; }
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'ample' ? [
        { id: 'iorb', text: 'Drag the flat part of reserve demand: it sits at the IORB rate, the interest the central bank pays on reserves. The policy rate moves with it.', target: function(){ return knobEl(kI); } },
        { id: 'res', text: 'Drag reserve supply: buying bonds adds reserves (right), selling removes them (left). In the flat part the policy rate does not move.', target: function(){ return knobEl(kR); } },
        { id: 'scarce', text: 'Drag reserve supply far left, into the steep part: now reserves are scarce and their quantity moves the rate. That is the limited reserves world.', target: function(){ var b = sceneBox.getBoundingClientRect(), r = Gm.graph; return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w * 0.45, bottom: b.top + r.y + r.w * 0.94, width: r.w * 0.45, height: r.w * 0.94 }; } }]
        : [{ id: 'bonds', text: 'Drag the bond desk: buying bonds pays banks with new reserves; selling takes reserves away.', target: function(){ return knobEl(kB); } },
           { id: 'disc', text: 'The discount rate: a lower rate means banks borrow more reserves from the central bank.', target: function(){ return knobEl(kD); } },
           { id: 'rr', text: 'The reserve requirement: each bank must keep this share of deposits. A higher ratio means a smaller money multiplier and less money.', target: function(){ return knobEl(kQ); } }];
      tour = K.tour({ key: 'apmacro-rlx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    function refHtml(){
      ref.innerHTML = '<p class="rlx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Ample reserves (how the central bank sets rates now)</h3>' +
        '<p>Banks hold far more reserves than they need. Reserve demand is flat at the <b>interest rate on reserve balances (IORB)</b>: no bank lends reserves overnight for less than the central bank pays it to keep them. Reserve supply sits in that flat part, so the <b>policy rate</b> (the federal funds rate in the United States) equals the IORB rate on the graph. To move the policy rate the central bank moves its <b>administered rates</b>: the IORB rate, with the overnight reverse repurchase (ON RRP) rate set just below it as a floor for lenders that cannot earn IORB, and the discount rate above it. Buying or selling bonds moves reserve supply inside the flat part and leaves the rate alone; the reserve requirement does not bind (zero in the United States since March 2020).</p>' +
        '<h3 class="ls-h">Limited reserves (taught alongside)</h3>' +
        '<p>When reserves are scarce, supply crosses demand on its steep part, so the quantity of reserves sets the rate. The central bank uses <b>open market operations</b> (buying bonds adds reserves), the <b>discount rate</b> (a lower rate means more borrowed reserves) and the <b>reserve requirement</b> (a higher ratio means a smaller money multiplier). On the <b>money market</b> (nominal interest rate against the quantity of money) the money supply is vertical: in the simple model it is reserves × the money multiplier, 1 ÷ the required ratio. That is the most it can be: banks that keep excess reserves and people who hold cash make it smaller.</p>' +
        '<h3 class="ls-h">Reading the picture</h3>' +
        '<ul><li>Ample reserves: one gold bar is $0.1 trillion of reserves, shared out over three banks; the board reads the IORB rate, the policy rate where the curves cross, and a bank loan rate (prime) 3 points above it.</li><li>Limited reserves: one gold bar is $10 billion of reserves and one green note $10 billion of deposits. The numbers are teaching values; banks borrow $10 billion at a 3.5% discount rate, $5 billion more for each half point lower.</li><li>Every exam answer names its framework: an ample reserves question is drawn on the reserve market, a limited reserves question on the money market.</li></ul>' +
        '<p class="ls-sub">The old lab’s AD-AS graph and the full chain to output are in Policy chain and in Test yourself; every tool in both frameworks is drilled there too.</p>';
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
      else { cancelAnimationFrame(raf); raf = 0; dragging = false; st.l.inChange = false; snap(); stopTour(); hideCue(false); }
    }
    window.__rlx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf; }, rate: rateAmple, limited: limitedNow,
      set: function(o){ cancelAnimationFrame(raf); raf = 0; dragging = false; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.a){ if(o.a.base) st.a.b = o.a.base; ['iorb', 'R', 'last'].forEach(function(k){ if(o.a[k] !== undefined) st.a[k] = o.a[k]; }); if(!o.a.base) st.a.b = { iorb: st.a.iorb, R: st.a.R }; }
        if(o.l){ if(o.l.base) st.l.b = o.l.base; ['bonds', 'disc', 'rr', 'last'].forEach(function(k){ if(o.l[k] !== undefined) st.l[k] = o.l[k]; }); if(!o.l.base) st.l.b = { bonds: st.l.bonds, disc: st.l.disc, rr: st.l.rr }; }
        snap(); layoutNow(true); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ snap(); layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'reserves-lab', noun: 'drill',
      generate: function(r, ctx, type){ return RL.generate(r, ctx, type); },
      types: [{ value: 'tool', label: 'Pick the tool for the framework' }, { value: 'shift', label: 'Shift the right graph' }, { value: 'multiplier', label: 'The money multiplier' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { tool: 'The right tool for the framework', shift: 'Shift the right curve', multiplier: 'Money multiplier' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.st = {}; figure(el, p, api); },
      graphHost: function(s, api){ return api.g; },
      // A miss on the graph step leaves the key drawn dashed beside the student's graph.
      onStep: function(s, right, api){ api.st[s.key] = true; if(s.kind === 'graph' && api.g && !right) api.g.showKey(true); after(api); }
    });
  }
  function figure(el, p, api){
    var g = p.figure;
    if(g.kind === 'graph'){
      el.innerHTML = '<figure class="cd-fig rl-qfig"><figcaption class="rl-qcap"><b>' + TITLE[g.spec.kind] + '</b> <span>' + (g.spec.kind === 'reserves' ? 'ample reserves' : 'limited reserves') + '</span></figcaption><div class="rl-mount"></div><div class="rl-after"></div></figure>';
      api.g = G.mount(el.querySelector('.rl-mount'), g.spec, {});
    } else if(g.kind === 'show'){
      el.innerHTML = '<figure class="cd-fig rl-qfig rl-qshow"><div class="rl-qrow"></div></figure>';
    } else if(g.kind === 'bank'){
      el.innerHTML = '<figure class="cd-fig rl-qfig"><figcaption class="rl-qcap"><b>The bank’s balance sheet</b> <span>' + (g.sell ? 'after it buys the bonds' : 'after it sells the bonds') + '</span></figcaption>' +
        T.wrapTables('<table class="ls-tbl rl-taccount"><caption class="sr-only">Balance sheet changes</caption><thead><tr><th scope="col">Assets</th><th scope="col">Liabilities</th></tr></thead><tbody><tr><td>Reserves ' + (g.sell ? '−' : '+') + '$' + g.x + ' million</td><td>Deposits: no change</td></tr><tr><td>Bonds ' + (g.sell ? '+' : '−') + '$' + g.x + ' million</td><td></td></tr></tbody></table>', 'Balance sheet') +
        '<div class="rl-after"></div></figure>';
    }
    api.fig = el;
    after(api);
  }
  /* The figure catches up with the answers: the shift, then AD-AS. */
  function after(api){
    var p = api.problem, g = p.figure, st = api.st || {}, el = api.fig;
    if(!el) return;
    var e = g.stance ? RL.effect(g.fw, g.tool, g.stance) : null;
    if(g.kind === 'show'){
      var row = el.querySelector('.rl-qrow'), sp = RL.specs(g.fw), main = g.fw === 'ample' ? 'reserves' : 'money', parts = [];
      var sh = st.graph ? e.shifts[main] : {};
      parts.push(panel(main, sp[main], sh, g.fw));
      if(st.chain) parts.push(panel('adas', sp.adas, e.shifts.adas, g.fw));
      row.innerHTML = parts.join('');
    } else if(g.kind === 'graph'){
      var box = el.querySelector('.rl-after');
      box.innerHTML = st.chain && e && e.rate !== 'same' ? panel('adas', RL.specs(g.fw).adas, e.shifts.adas, g.fw) : '';
    } else if(g.kind === 'bank'){
      var b2 = el.querySelector('.rl-after');
      b2.innerHTML = st.max ? panel('money', RL.specs('limited').money, { MS: g.sell ? -1 : 1 }, 'limited') : '';
    }
  }
  function panel(k, spec, shifts, fw){
    var lab = TITLE[k] + ' graph: ' + G.describe(spec, { shifts: shifts });
    return '<div class="rl-qpanel"><p class="rl-qcap"><b>' + TITLE[k] + '</b> <span>' + SUBT[k] + '</span></p>' + graphSvg(k, spec, shifts, { ample: fw === 'ample' }, lab) + '</div>';
  }
})();
