/* Motion lab, tools v2 (docs/tools-v2-calc-motion-lab-brief.md; the standard: docs/tools-v2-standard.md). On the shared
   kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2. OWNED BY THIS TOOL ONLY. Model:
   ApCalcMath.motionLab (calculus/assets/tools/math/motion-lab.js).

   EXPLORE (free play, nothing graded, no side panel), two tabs:
   1. Speeding up or slowing down (position given, Unit 4): a car on a straight road (the road's markers are its
      position x) with its velocity and acceleration graphs below on one time axis. Drag the time knob on the axis (or
      press anywhere on the graphs, or drag the car itself: it stays on its pass). The v and a arrows on the car, the
      brake lights, the tint behind the knob (gold: speeding up, gray: slowing down) and the turn flags all come from
      the drawn moment. "Drive" plays the motion, holding at each turn.
   2. Distance from velocity (velocity given, Unit 8; only once Unit 8 is published): v(t) with its area filling as time
      runs, blue above the axis and orange below; two odometers, "net" (the displacement, the signed area) and
      "driven" (the distance, the area under |v|); the car stands at x(0) plus the net.
   The cause line names the signs (tab 1) or the areas (tab 2) at the moment as printed; "?" holds the formulas, the
   numbers now and the keys.

   TEST YOURSELF (unchanged): seeded problems (velocity and acceleration from position, speeding up or slowing down,
   changes of direction, displacement and distance by calculator, distance from a velocity graph), each with its graph;
   records motion-lab:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Formulas & numbers');
  })();
  if(!T || !M || !M.motionLab || !P) return;
  var ML = M.motionLab, F = T.F, esc = T.esc;
  var NS = 'http://www.w3.org/2000/svg';
  function tex(s, d){ return X ? X.render(s, { display: !!d }) : esc(s); }
  function html(s){ return X ? X.html(s) : s; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }

  T.mount('motion-lab', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'motion-lab', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcMotionLab = ex._t; },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* ============================================================ explore (tools v2) */
  var uid2 = 0;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  /* Rounding half away from zero, a true minus sign, no "−0". */
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 2 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 2 : d).replace('-', '−'); }
  function sgn(v, d){ var r = rnd(v, d == null ? 2 : d); return (r > 0 ? '+' : '') + nv(v, d); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'ml2-' + (++uid2), KEY = 'apcalc-motion-lab';
    var ids = (data.motions || []).map(function(m){ return m.id; }).filter(function(id){ return ML.MOTIONS[id]; });
    if(!ids.length) ids = ['cubic', 'quad', 'wave', 'surge'];
    var byTab = { up: ids.filter(function(id){ return ML.MOTIONS[id].mode === 'x'; }), dist: ids.filter(function(id){ return ML.MOTIONS[id].mode === 'v'; }) };
    var hasV = byTab.dist.length > 0;
    var st = { tab: 'up', id: byTab.up[0], t: 0, td: 0, mode: 'explore', last: { up: byTab.up[0], dist: byTab.dist[0] }, dirT: 1, face: 1 };
    var saved = storeGet('apcalc_motionlab_motion');
    if(saved && ids.indexOf(saved) > -1){ st.tab = ML.MOTIONS[saved].mode === 'v' ? 'dist' : 'up'; st.id = saved; st.last[st.tab] = saved; }
    var G = null, LS = null, lastWH = '', E = {}, tw = null, raf = 0, cache = {};
    function mo(){ return ML.MOTIONS[st.id]; }
    function info(){
      if(!cache[st.id]){
        var m = mo(), tb = ML.table(m, 600), an = ML.analyze(m), xs = tb.x, lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
        var vmax = Math.max.apply(null, tb.v.map(Math.abs)) || 1, amax = Math.max.apply(null, tb.a.map(Math.abs)) || 1;
        var vlo = Math.min(0, Math.min.apply(null, tb.v)), vhi = Math.max(0, Math.max.apply(null, tb.v)), alo = Math.min(0, Math.min.apply(null, tb.a)), ahi = Math.max(0, Math.max.apply(null, tb.a));
        cache[st.id] = { tb: tb, an: an, x: [lo, hi], vmax: vmax, amax: amax, v: [vlo, vhi], a: [alo, ahi] };
      }
      return cache[st.id];
    }

    /* ---------------------------------------------------- the stage */
    var stage = el2('div', 'ml2');
    var tabItems = [{ value: 'up', label: 'Speeding up or slowing down', short: 'Speed up, slow down' }];
    if(hasV) tabItems.push({ value: 'dist', label: 'Distance from velocity', short: 'Distance' });
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: tabItems, onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    if(tabItems.length > 1) stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'ml2-pick'), pick = el2('select', 'ml2-sel');
    pickWrap.innerHTML = '<span class="ml2-pick-k">Motion</span>';
    pick.setAttribute('aria-label', 'Motion');
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'ml2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="ml2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<linearGradient id="' + nid + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ml2s-sky0"/><stop offset="1" class="ml2s-sky1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ml2s-b0"/><stop offset="1" class="ml2s-b1"/></linearGradient>' +
      '<radialGradient id="' + nid + '-glow"><stop offset="0" class="ml2s-g0"/><stop offset="1" class="ml2s-g1"/></radialGradient>' +
      '<clipPath id="' + nid + '-cv"><rect class="ml2-clipv"/></clipPath><clipPath id="' + nid + '-ca"><rect class="ml2-clipa"/></clipPath>' +
      '</defs><g class="ml2-back"></g><g class="ml2-dyn"></g><g class="ml2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.ml2-back'), gD = svg.querySelector('.ml2-dyn'), gT = svg.querySelector('.ml2-labs');
    var clipV = svg.querySelector('.ml2-clipv'), clipA = svg.querySelector('.ml2-clipa');
    var layer = K.layer(scene);
    var lines = el2('div', 'ml2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return 1 / 7; }, hold: 0.8, labels: { play: 'Drive', pause: 'Pause', again: 'Drive again', rest: 'Drive', next: 'Next turn' },
      get: function(){ return st.td / mo().T; }, set: function(v){ runSet(v); }, stops: function(){ return info().an.turns.map(function(z){ return z / mo().T; }); },
      before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- the moment as printed */
    /* Review lesson (2026-12-18): every number on screen is computed at the moment as shown. The time is snapped to
       0.01 s (a turn is its own stop), and every word and number comes from that time; the picture itself moves
       smoothly during Drive and a glide. */
    function snapT(t){ var m = mo(), tu = info().an.turns; for(var i = 0; i < tu.length; i++) if(Math.abs(t - tu[i]) < 0.004) return tu[i]; return clamp(Math.round(t * 100) / 100, 0, m.T); }
    function isTurn(t){ return info().an.turns.some(function(z){ return Math.abs(z - t) < 1e-9; }); }
    function nearTurn(t, w){ var tu = info().an.turns; for(var i = 0; i < tu.length; i++) if(Math.abs(tu[i] - t) <= w) return tu[i]; return null; }
    function moment(t){
      var m = mo(), v = m.v(t), a = m.a(t), x = ML.xAt(m, t), vp = rnd(v, 2), ap = rnd(a, 2), turn = isTurn(t) ? t : null, stop = null;
      if(turn == null && vp === 0){ var z = nearTurn(t, 0.006); if(z != null) turn = z; else if(info().an.stops.some(function(s){ return Math.abs(s - t) < 0.006; })) stop = t; }
      var state = turn != null ? 'turn' : stop != null ? 'stop' : vp === 0 ? 'rest' : ap === 0 ? 'steady' : vp * ap > 0 ? 'up' : 'down';
      var o = { t: t, v: v, a: a, x: x, vp: vp, ap: ap, state: state };
      if(m.mode === 'v'){ var D = x - m.x0, S = ML.distTo(m, t), Pp = rnd((S + D) / 2, 2), Nn = rnd((S - D) / 2, 2); o.P = Pp; o.N = Nn; o.D = rnd(Pp - Nn, 2); o.S = rnd(Pp + Nn, 2); }
      return o;
    }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, L = phone ? 46 : 60, R = phone ? 22 : 26, roadH = phone ? 118 : 140;
      G = { W: W, H: H, phone: phone, L: L, R: R, pw: W - L - R, roadTop: 0, roadH: roadH, fs: phone ? 12 : 13 };
      G.roadY = roadH - 46; // the road's middle line, where the car's wheels touch is roadY + 10
      var top = roadH + 10, axisH = 34, gap = 12;
      if(st.tab === 'up'){
        var each = Math.floor((H - top - axisH - gap) / 2);
        G.v = { t: top + 22, b: top + each - 4 };
        G.a = { t: top + each + gap + 22, b: top + 2 * each + gap - 4 };
        G.axisY = G.a.b + 10;
      } else {
        G.v = { t: top + (phone ? 64 : 54), b: H - axisH - 4 };
        G.a = null; G.axisY = G.v.b + 10;
      }
      var I = info();
      // road position x -> px (the motion's range with a margin, on nice markers)
      var span = Math.max(1, I.x[1] - I.x[0]), xs = niceStep(span * 1.2, phone ? 5 : 8);
      G.x0 = Math.floor((I.x[0] - span * 0.08) / xs) * xs; G.x1 = Math.ceil((I.x[1] + span * 0.08) / xs) * xs; G.xs = xs;
      G.sxr = function(x){ return L + (x - G.x0) / (G.x1 - G.x0) * G.pw; };
      G.ixr = function(px){ return G.x0 + (px - L) / G.pw * (G.x1 - G.x0); };
      G.st = function(t){ return L + t / mo().T * G.pw; };
      G.it = function(px){ return (px - L) / G.pw * mo().T; };
      function scaleOf(box, rng){ var lo = rng[0], hi = rng[1], pad = (hi - lo) * 0.1 || 1; lo -= pad; hi += pad; return { lo: lo, hi: hi, s: function(y){ return box.b - (y - lo) / (hi - lo) * (box.b - box.t); } }; }
      G.vs = scaleOf(G.v, I.v); if(G.a) G.as = scaleOf(G.a, I.a);
      at(clipV, { x: L, y: G.v.t, width: G.pw, height: G.v.b - G.v.t });
      if(G.a) at(clipA, { x: L, y: G.a.t, width: G.pw, height: G.a.b - G.a.t });
    }
    function ticks(lo, hi, n){ var s = niceStep(hi - lo, n), out = []; for(var v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) out.push(+v.toFixed(6)); return { list: out, step: s }; }
    function fmtTick(v, step){ var d = step < 1 ? (step < 0.1 ? 2 : 1) : 0; return nv(v, d); }
    var statics = [];
    function drawBack(){
      E = {}; gD.innerHTML = ''; gT.innerHTML = ''; LB = {};
      var W = G.W, H = G.H, L = G.L, R = G.R, ry = G.roadY, o = [], fs = G.fs, I = info();
      statics = [];
      // sky, grass and the road
      o.push('<rect x="0" y="0" width="' + W + '" height="' + (ry - 22) + '" fill="url(#' + nid + '-sky)"/>');
      o.push('<rect class="ml2-grass" x="0" y="' + (ry - 22) + '" width="' + W + '" height="' + (G.roadH - ry + 22) + '"/>');
      for(var i = 0; i < 9; i++){ var hx = (i * 173 + 40) % W; o.push('<path class="ml2-hill" d="M' + (hx - 70) + ' ' + (ry - 22) + 'Q' + hx + ' ' + (ry - 46 - (i % 3) * 6) + ' ' + (hx + 70) + ' ' + (ry - 22) + 'Z"/>'); }
      o.push('<rect class="ml2-road" x="0" y="' + (ry - 16) + '" width="' + W + '" height="34"/>');
      o.push('<line class="ml2-edge" x1="0" x2="' + W + '" y1="' + (ry - 15) + '" y2="' + (ry - 15) + '"/><line class="ml2-edge" x1="0" x2="' + W + '" y1="' + (ry + 17) + '" y2="' + (ry + 17) + '"/>');
      o.push('<line class="ml2-lane" x1="0" x2="' + W + '" y1="' + (ry + 1) + '" y2="' + (ry + 1) + '"/>');
      // the position markers under the road
      var my = ry + 22;
      for(var x = G.x0; x <= G.x1 + 1e-9; x += G.xs){
        var px = G.sxr(x); if(px < L - 1 || px > W - R + 1) continue;
        o.push('<line class="ml2-mk" x1="' + f1(px) + '" x2="' + f1(px) + '" y1="' + my + '" y2="' + (my + 6) + '"/>');
        statics.push(['mk' + x, fmtTick(x, G.xs), px, my + 7 + fs, 'middle', 'ml2-tick']);
      }
      // the unit: on the tick row at the left, or on the verge above the road when a tick label is there
      // (review 2026-12-20: "x (m)" was missing at 390 and in tab 2)
      statics.push(['xlab', 'x (m)', 8, my + 7 + fs, 'start', 'ml2-axl', [[8, my + 7 + fs, 'start'], [8, ry - 24, 'start'], [W - R, ry - 24, 'end']]]);
      // graph paper: v (and a)
      [['v', G.v, G.vs, 'v (m/s)'], ['a', G.a, G.as, 'a (m/s²)']].forEach(function(gq){
        var box = gq[1], sc = gq[2]; if(!box) return;
        o.push('<rect class="ml2-paper" x="' + L + '" y="' + box.t + '" width="' + G.pw + '" height="' + (box.b - box.t) + '" rx="4"/>');
        var tk = ticks(sc.lo, sc.hi, G.phone ? 3 : 4);
        tk.list.forEach(function(v){ var y = sc.s(v); o.push('<line class="ml2-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'); statics.push([gq[0] + 'y' + v, fmtTick(v, tk.step), L - 6, y + 4, 'end', 'ml2-tick']); });
        var tt = ticks(0, mo().T, G.phone ? 5 : 8);
        tt.list.forEach(function(t){ var x = G.st(t); o.push('<line class="ml2-grid" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + box.t + '" y2="' + box.b + '"/>'); });
        o.push('<line class="ml2-zero" x1="' + L + '" x2="' + (W - R) + '" y1="' + f1(sc.s(0)) + '" y2="' + f1(sc.s(0)) + '"/>');
        statics.push([gq[0] + 'lab', gq[3], L, box.t - 7, 'start', 'ml2-axl is-' + gq[0]]);
      });
      // the time axis (the knob runs along it)
      var ay = G.axisY;
      o.push('<line class="ml2-taxis" x1="' + L + '" x2="' + (W - R) + '" y1="' + ay + '" y2="' + ay + '"/>');
      var tt2 = ticks(0, mo().T, G.phone ? 5 : 8);
      tt2.list.forEach(function(t){ var x = G.st(t); o.push('<line class="ml2-mk" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + ay + '" y2="' + (ay + 5) + '"/>'); statics.push(['t' + t, fmtTick(t, tt2.step), x, ay + 7 + fs, 'middle', 'ml2-tick']); });
      statics.push(['tlab', 't (s)', W - R, ay - 6, 'end', 'ml2-axl']);
      // the curves themselves (static for a motion)
      var tb = I.tb, dv = '', da = '';
      for(var j = 0; j < tb.t.length; j++){ dv += (j ? 'L' : 'M') + f1(G.st(tb.t[j])) + ' ' + f1(G.vs.s(tb.v[j])); if(G.a) da += (j ? 'L' : 'M') + f1(G.st(tb.t[j])) + ' ' + f1(G.as.s(tb.a[j])); }
      gBack.innerHTML = o.join('');
      // dynamic layers in drawing order
      part('bandsV', 'g', 'ml2-bands').setAttribute('clip-path', 'url(#' + nid + '-cv)');
      if(G.a) part('bandsA', 'g', 'ml2-bands').setAttribute('clip-path', 'url(#' + nid + '-ca)');
      part('areaP', 'path', 'ml2-area is-pos').setAttribute('clip-path', 'url(#' + nid + '-cv)');
      part('areaN', 'path', 'ml2-area is-neg').setAttribute('clip-path', 'url(#' + nid + '-cv)');
      at(part('cv', 'path', 'ml2-curve is-v'), { d: dv }); part('cv').setAttribute('clip-path', 'url(#' + nid + '-cv)');
      if(G.a){ at(part('ca', 'path', 'ml2-curve is-a'), { d: da }); part('ca').setAttribute('clip-path', 'url(#' + nid + '-ca)'); }
      part('cursor', 'path', 'ml2-cursor');
      part('turnsV', 'g', 'ml2-turns');
      part('dotV', 'circle', 'ml2-dot is-v'); if(G.a) part('dotA', 'circle', 'ml2-dot is-a');
      part('flags', 'g', 'ml2-flags');
      part('trail', 'g', 'ml2-trail');
      part('arrV', 'path', 'ml2-arr is-v'); part('arrA', 'path', 'ml2-arr is-a');
      var car = part('car', 'g', 'ml2-car');
      car.innerHTML = '<g class="ml2-carflip"><ellipse class="ml2-shadow" cx="0" cy="12" rx="27" ry="3.5"/>' +
        '<path class="ml2-body" fill="url(#' + nid + '-body)" d="M-27 6 L-27 -2 Q-26 -7 -19 -8 L-11 -9 L-5 -17 Q-3 -19 1 -19 L11 -19 Q15 -19 18 -15 L22 -9 Q28 -8 28 -2 L28 6 Z"/>' +
        '<path class="ml2-win" d="M-8 -9 L-3 -16 L4 -16 L4 -9 Z M7 -9 L7 -16 L11 -16 Q14 -16 16 -13 L19 -9 Z"/>' +
        '<circle class="ml2-glow" cx="-27" cy="-1" r="9" fill="url(#' + nid + '-glow)"/><rect class="ml2-brake" x="-28.5" y="-4" width="3.5" height="5" rx="1"/>' +
        '<rect class="ml2-head" x="25.5" y="-4" width="3" height="4" rx="1"/>' +
        '<g class="ml2-wh" transform="translate(-15 7)"><circle class="ml2-tyre" r="6"/><circle class="ml2-hub" r="2.6"/><path class="ml2-spoke" d="M-4.5 0H4.5M0 -4.5V4.5"/></g>' +
        '<g class="ml2-wh" transform="translate(16 7)"><circle class="ml2-tyre" r="6"/><circle class="ml2-hub" r="2.6"/><path class="ml2-spoke" d="M-4.5 0H4.5M0 -4.5V4.5"/></g></g>';
      if(st.tab === 'dist'){ var od = part('odo', 'g', 'ml2-odos'); od.innerHTML = ''; }
    }

    /* ---------------------------------------------------- labels (kept 4 px apart, inside the scene) */
    var LB = {}, boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'ml2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6, h = px;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - h - 1.5, x0 + w, c[1] + Math.ceil(h * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; if(t.style.fontSize !== px + 'px') t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    function hideLab(key){ if(LB[key]) LB[key].style.display = 'none'; }

    /* ---------------------------------------------------- one frame */
    function draw(){
      if(!G) return;
      var m = mo(), I = info(), td = st.td, tn = snapT(td), A = moment(td), An = tn === td ? A : moment(tn);
      boxes = [];
      for(var k0 in LB) LB[k0].style.display = 'none';
      // the knob first (nothing is written under it), then the statics, then the moving words around them
      var kx = G.st(td); boxes.push([kx - 19, G.axisY - 19, kx + 19, G.axisY + 19]);
      statics.forEach(function(s){ put(s[0], s[5], s[1], s[6] || [[s[2], s[3], s[4]]], G.fs); });
      var x = G.st(td);
      at(E.cursor, { d: 'M' + f1(x) + ' ' + G.v.t + 'V' + (G.axisY) });
      // tab 1: the tint behind the knob, one solid colour per kind (gold: speeding up, gray: slowing down)
      var bands = '';
      if(st.tab === 'up'){
        I.an.intervals.forEach(function(iv){ if(iv.kind !== 'up' && iv.kind !== 'down') return; var a0 = iv.a, b0 = Math.min(iv.b, td); if(b0 <= a0) return; bands += '<rect class="ml2-band is-' + iv.kind + '" x="' + f1(G.st(a0)) + '" y="0" width="' + f1(Math.max(0, G.st(b0) - G.st(a0))) + '" height="' + G.H + '"/>'; });
      }
      if(E.bandsV.innerHTML !== bands) E.bandsV.innerHTML = bands;
      if(E.bandsA && E.bandsA.innerHTML !== bands) E.bandsA.innerHTML = bands;
      // tab 2: the area under v from 0 to the drawn time, blue above the axis and orange below
      if(st.tab === 'dist'){
        var y0 = G.vs.s(0), dp = '', dn = '', n = Math.max(2, Math.ceil(td / m.T * 240)), pts = [];
        for(var i = 0; i <= n; i++){ var ti = td * i / n; pts.push([ti, m.v(ti)]); }
        if(m.pts) m.pts.forEach(function(q){ if(q[0] > 0 && q[0] < td) pts.push([q[0], q[1]]); });
        pts.sort(function(p, q){ return p[0] - q[0]; });
        var pos = [], neg = [];
        for(var j = 0; j < pts.length; j++){ var vv = pts[j][1]; pos.push([pts[j][0], Math.max(0, vv)]); neg.push([pts[j][0], Math.min(0, vv)]); }
        var poly = function(list){ if(list.length < 2) return ''; var d = 'M' + f1(G.st(list[0][0])) + ' ' + f1(y0); list.forEach(function(p){ d += 'L' + f1(G.st(p[0])) + ' ' + f1(G.vs.s(p[1])); }); return d + 'L' + f1(G.st(list[list.length - 1][0])) + ' ' + f1(y0) + 'Z'; };
        dp = poly(pos); dn = poly(neg);
        at(E.areaP, { d: dp }); at(E.areaN, { d: dn });
      } else { at(E.areaP, { d: '' }); at(E.areaN, { d: '' }); }
      // the dots on the curves at the drawn time
      at(E.dotV, { cx: x, cy: G.vs.s(A.v), r: 5 });
      if(E.dotA) at(E.dotA, { cx: x, cy: G.as.s(A.a), r: 5 });
      // turns reached so far: a ring on v = 0 and a flag on the road
      var tu = I.an.turns.filter(function(z){ return z <= td + 1e-9; }), tv = '', fl = '';
      tu.forEach(function(z){ tv += '<circle cx="' + f1(G.st(z)) + '" cy="' + f1(G.vs.s(0)) + '" r="5"/>'; var fx = G.sxr(ML.xAt(m, z)); fl += '<path class="ml2-pole" d="M' + f1(fx) + ' ' + (G.roadY - 16) + 'V' + (G.roadY - 44) + '"/><path class="ml2-flag" d="M' + f1(fx) + ' ' + (G.roadY - 44) + 'l14 5l-14 5Z"/>'; });
      if(E.turnsV.innerHTML !== tv) E.turnsV.innerHTML = tv;
      if(E.flags.innerHTML !== fl) E.flags.innerHTML = fl;
      // the dot trail: where the car was every quarter second, one row per pass (a turn starts a new row)
      var tr = '', all = I.an.turns;
      for(var q = 0; q <= td + 1e-9; q += 0.25){ var pass = all.filter(function(z){ return z < q - 1e-9; }).length; tr += '<circle cx="' + f1(G.sxr(ML.xAt(m, q))) + '" cy="' + (G.roadY + 21 + (pass % 3) * 0) + '" r="2.1" class="p' + (pass % 3) + '"/>'; }
      if(E.trail.innerHTML !== tr) E.trail.innerHTML = tr;
      // the car: faces its direction (it keeps its last facing while v = 0), brake lights while slowing down
      if(A.vp > 0) st.face = 1; else if(A.vp < 0) st.face = -1;
      var cx = G.sxr(A.x), carY = G.roadY - 2, sc = G.phone ? 1.05 : 1.3;
      E.car.setAttribute('transform', 'translate(' + f1(cx) + ' ' + f1(carY) + ') scale(' + sc + ')');
      E.car.firstChild.setAttribute('transform', 'scale(' + st.face + ' 1)');
      E.car.classList.toggle('is-brake', An.state === 'down');
      var spin = (ML.distTo(m, td) / (G.x1 - G.x0) * G.pw) / 6 * 57.3;
      [].forEach.call(E.car.querySelectorAll('.ml2-spoke'), function(s){ s.setAttribute('transform', 'rotate(' + f1(spin * st.face) + ')'); });
      G.car = [cx, carY - 6];
      // the v and a arrows on the car (one scale each, from the motion's largest |v| and |a|)
      var maxL = G.phone ? 58 : 84, lv = A.v / I.vmax * maxL, la = A.a / I.amax * maxL, ya = carY - 38, yv = carY - 56;
      arrow(E.arrV, cx, yv, lv); arrow(E.arrA, cx, ya, st.tab === 'up' ? la : 0);
      // words on the picture; nothing is written on the car (review 2026-12-20: the "a" sat on its roof)
      var fs = G.fs, cw = 28 * sc;
      boxes.push([cx - cw, carY - 19 * sc, cx + cw, carY + 12 * sc]);
      if(Math.abs(lv) >= 6) put('nv', 'is-v', 'v', [[cx + lv + (lv > 0 ? 6 : -6), yv + 4, lv > 0 ? 'start' : 'end'], [cx + lv / 2, yv - 6]], fs);
      if(st.tab === 'up' && Math.abs(la) >= 6) put('na', 'is-a', 'a', [[cx + la + (la > 0 ? 6 : -6), ya + 4, la > 0 ? 'start' : 'end'], [cx + la / 2, ya + 16], [cx + (la > 0 ? cw + 6 : -cw - 6), carY - 2, la > 0 ? 'start' : 'end'], [cx + (la > 0 ? -cw - 6 : cw + 6), carY - 2, la > 0 ? 'end' : 'start']], fs);
      if(tu.length){ var z0 = tu[tu.length - 1], zx = G.sxr(ML.xAt(m, z0)); put('flagl', 'is-turn', 'turns', [[zx + 17, G.roadY - 31, 'start'], [zx - 4, G.roadY - 31, 'end'], [zx, G.roadY - 50]], fs); }
      if(st.tab === 'up'){
        // name each tint once where it is wide enough to hold its words (top of the v sheet)
        var named = {};
        I.an.intervals.forEach(function(iv, ii){
          if((iv.kind !== 'up' && iv.kind !== 'down') || named[iv.kind]) return;
          var a0 = G.st(iv.a), b0 = G.st(Math.min(iv.b, td)), txt = iv.kind === 'up' ? 'speeding up' : 'slowing down';
          if(b0 - a0 < textW(txt, fs) + 10) return;
          if(put('band' + iv.kind, 'is-' + iv.kind, txt, [[(a0 + b0) / 2, G.v.t + fs + 4], [(a0 + b0) / 2, G.a.t + fs + 4]], fs)) named[iv.kind] = 1;
        });
      }
      if(st.tab === 'dist') odometers(An);
      Ht.place();
      words(An);
    }
    function arrow(e, x, y, len){
      if(Math.abs(len) < 4){ e.setAttribute('d', ''); return; }
      var s = len > 0 ? 1 : -1, hx = x + len, d = 'M' + f1(x) + ' ' + f1(y) + 'H' + f1(hx - s * 7) + 'M' + f1(hx) + ' ' + f1(y) + 'l' + (-s * 9) + ' -5.5v11Z';
      e.setAttribute('d', d);
    }
    /* Tab 2: two odometers on the dashboard: net (the displacement) and driven (the distance), as printed. */
    function odometers(A){
      var g = E.odo, fs = G.fs, w = G.phone ? 104 : 126, h = 30, gap = 10, x1 = G.W - G.R - w, x0 = x1 - gap - w, y = G.v.t - (G.phone ? 58 : 48);
      var o = '';
      [[x0, 'net', A.D, 'is-net'], [x1, 'driven', A.S, 'is-drv']].forEach(function(q){
        o += '<g class="ml2-odo ' + q[3] + '"><rect x="' + q[0] + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/></g>';
      });
      if(g.innerHTML !== o) g.innerHTML = o;
      put('odoNet', 'ml2-odov is-net', 'net ' + nv(A.D) + ' m', [[x0 + w / 2, y + h / 2 + fs * 0.36, 'middle']], fs);
      put('odoDrv', 'ml2-odov is-drv', 'driven ' + nv(A.S) + ' m', [[x1 + w / 2, y + h / 2 + fs * 0.36, 'middle']], fs);
    }

    /* ---------------------------------------------------- the cause line */
    function partsOf(A){
      var m = mo(), parts;
      if(st.tab === 'up'){
        var vs = 'v = ' + nv(A.vp) + ' m/s', as = 'a = ' + nv(A.ap) + ' m/s²';
        if(A.state === 'turn'){ var z = A.t, b = m.v(z - 0.02) > 0 ? '+' : '−', c = m.v(z + 0.02) > 0 ? '+' : '−'; parts = [{ t: 't = ' + nv(z) + ' s', role: 'ink' }, { t: 'v = 0, ' + b + ' to ' + c, role: 'v' }, { t: 'turns around', role: 'turn' }]; }
        else if(A.state === 'stop') parts = [{ t: 'v = 0 m/s', role: 'v' }, { t: 'v keeps its sign', role: 'ink' }, { t: 'no turn', role: 'turn' }];
        else if(A.state === 'rest') parts = [{ t: 'v = 0 m/s', role: 'v' }, { t: 'at rest for an instant', role: 'ink' }];
        else if(A.state === 'steady') parts = [{ t: vs, role: 'v' }, { t: 'a = 0 m/s²', role: 'a' }, { t: 'speed steady at this instant', role: 'ink' }];
        else parts = [{ t: vs, role: 'v' }, { t: as, role: 'a' }, { t: A.state === 'up' ? 'same signs' : 'opposite signs', role: 'ink' }, { t: A.state === 'up' ? 'speeding up' : 'slowing down', role: A.state }];
      } else {
        // "8.25 m above − 1.45 m below", not "+8.25 m above + −1.45 m below" (review 2026-12-20)
        parts = [{ t: nv(A.P) + ' m above', role: 'pos' }, { t: nv(A.N) + ' m below', role: 'neg', join: '-' }, { t: 'net ' + nv(A.D) + ' m', role: 'net' }, { t: 'driven ' + nv(A.S) + ' m', role: 'drv' }];
      }
      return parts;
    }
    // the cause line's words for a moment, as the kit's cause.text() reads them, without drawing it
    function partsText(parts){ return parts.map(function(x, i){ return (i ? (x.join === '+' ? ' and ' : x.join === '-' ? ' minus ' : ', then ') : '') + (x.say || x.t); }).join('') + (parts.length ? '.' : ''); }
    function words(A){
      cause.set(partsOf(A));
      svg.setAttribute('aria-label', 'A car on a road. At t = ' + nv(A.t) + ' s it is at x = ' + nv(A.x) + ' m. ' + cause.text());
      refLater();
    }

    /* ---------------------------------------------------- the time knob (main control) and the car */
    var htO = { key: KEY, label: 'Time: drag along the time axis', value: 0, min: 0, max: 1, step: 0.05, hint: 'Drag',
      at: function(v){ return G ? [G.st(v), G.axisY] : null; },
      pick: function(px){ if(!G) return null; var t = clamp(G.it(px), 0, mo().T), z = nearTurn(t, 7 / G.pw * mo().T); return z != null ? z : snapT(t); },
      keys: function(v, k, big){
        var m = mo(), s = big ? 0.5 : 0.05, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 0.5 : k === 'PageDown' ? v - 0.5 : k === 'Home' ? 0 : k === 'End' ? m.T : null;
        if(to == null) return null;
        to = clamp(Math.round(to * 100) / 100, 0, m.T);
        // a turn between here and there is a stop on the way
        var tu = info().an.turns.filter(function(z){ return (z > v + 1e-6 && z < to - 1e-6) || (z < v - 1e-6 && z > to + 1e-6); });
        if(tu.length && k !== 'Home' && k !== 'End') to = to > v ? tu[0] : tu[tu.length - 1];
        return to;
      },
      // built from this moment, not read from the cause line (which still shows the last one): review 2026-12-20, must fix 3
      valuetext: function(v){ var t = snapT(v); return 't = ' + nv(t) + ' s. ' + partsText(partsOf(moment(t))); }, chipSide: function(){ return 'up'; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.fresh = false; st.dirT = v >= st.t ? 1 : -1; st.t = v; glide(v); tourDid('drag'); } };
    var Ht = K.handle(layer, htO);
    function glide(v){
      if(Ht.dragging() || K.reduced()){ tw = null; st.td = v; draw(); return; }
      tw = { from: st.td, to: v, t0: performance.now(), dur: Math.min(420, 140 + Math.abs(v - st.td) / mo().T * 600) }; if(!raf) raf = requestAnimationFrame(step);
    }
    function step(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur); st.td = tw.from + (tw.to - tw.from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if(u >= 1){ st.td = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(step); }
    /* A press on the graphs brings the knob there; a press on the car drives it: the nearest time on its current pass
       (it walks along the motion from the time it is at, so it never jumps to another pass). */
    var carDrag = null;
    scene.addEventListener('pointerdown', function(e){
      if(e.target.closest('.tk2-handle, .tk2-knob, button, .tk2-cue')) return;
      if(!G) return;
      var r = scene.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      userActs();
      if(G.car && Math.abs(px - G.car[0]) < 34 && Math.abs(py - G.car[1]) < 28){
        player.stop(); tw = null; st.fresh = false; carDrag = { id: e.pointerId }; try{ scene.setPointerCapture(e.pointerId); }catch(x){} scene.classList.add('is-cardrag'); e.preventDefault(); tourDid('car'); return;
      }
      if(py > G.roadH) Ht.grab(e);
    });
    scene.addEventListener('pointermove', function(e){
      if(!carDrag || e.pointerId !== carDrag.id) return;
      var r = scene.getBoundingClientRect(), X0 = G.ixr(e.clientX - r.left), tb = info().tb, n = tb.t.length - 1, i = Math.round(st.td / mo().T * n);
      var d = function(j){ return Math.abs(tb.x[j] - X0); }, moved = true, guard = 0;
      while(moved && guard++ < n){
        moved = false;
        var f = st.dirT > 0 ? 1 : -1, a1 = i + f, b1 = i - f;
        if(a1 >= 0 && a1 <= n && d(a1) < d(i) - 1e-12){ i = a1; moved = true; }
        else if(b1 >= 0 && b1 <= n && d(b1) < d(i) - 1e-12){ i = b1; moved = true; st.dirT = -st.dirT; }
      }
      var t = snapT(tb.t[i]); st.t = t; st.td = t; Ht.value(t); draw();
    });
    function carUp(e){ if(carDrag && e.pointerId === carDrag.id){ carDrag = null; scene.classList.remove('is-cardrag'); } }
    scene.addEventListener('pointerup', carUp); scene.addEventListener('pointercancel', carUp);

    /* ---------------------------------------------------- Drive */
    function runSet(v){ var t = clamp(v, 0, 1) * mo().T; st.dirT = 1; st.td = t; st.t = t; Ht.value(t); draw(); }
    function runStart(){ userActs(); tourDid('drive'); tw = null; if(st.fresh){ st.fresh = false; st.td = st.t = 0; Ht.value(0); draw(); } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function runEnd(){
      st.td = st.t = mo().T; draw();
      cause.take(st.tab === 'up' ? 'Speeding up means v and a share a sign, not a > 0.' : 'Displacement is the signed area under v; distance is the area under |v|.');
      say(cause.el.textContent);
    }

    /* ---------------------------------------------------- tabs, motions, layout */
    function fillPick(){
      pick.innerHTML = '';
      byTab[st.tab].forEach(function(id){ var op = document.createElement('option'); op.value = id; op.textContent = ML.MOTIONS[id].name; pick.appendChild(op); });
      pick.value = st.id;
    }
    function purpose(){ head.purpose(st.tab === 'up' ? 'Speeding up: v and a have the same sign.' : 'The area under v is the displacement.'); }
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); tw = null; st.tab = v; st.id = st.last[v] || byTab[v][0];
      stage.setAttribute('data-tab', v); fillPick(); purpose(); load(st.id, true);
    }
    function load(id, anim){
      st.id = id; st.last[st.tab] = id; storeSet('apcalc_motionlab_motion', id);
      // opens part way through (the tints and the arrows show at once); the first Drive starts from t = 0
      st.t = st.td = snapT(0.35 * mo().T); st.fresh = true; st.face = mo().v(st.t) < 0 ? -1 : 1; st.dirT = 1; htO.max = mo().T; Ht.el.querySelector('.tk2-knob').setAttribute('aria-valuemax', String(+mo().T.toFixed(4)));
      Ht.value(st.t);
      layout(true);
      if(anim && !K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
    pick.addEventListener('change', function(){ userActs(); tourDid('pick'); player.stop(); tw = null; load(pick.value, true); say(mo().name + '. ' + cause.text()); });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack(); draw();
      refLater();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag the time knob', side: 'above', at: function(){ return G ? [G.st(st.td), G.axisY - 26] : [0, 0]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    /* "Show me how": one short tour per tab, each pointing at that tab's real controls */
    function tourOf(tab){
      var drag = { id: 'drag', text: 'Drag the time knob along the time axis (or press on a graph). The car, its arrows and the graphs all follow the same moment.', target: function(){ return Ht.knob; } };
      var steps = tab === 'up' ? [drag, { id: 'car', text: 'You can also drag the car along the road: it stays on the pass it is on.', target: function(){ var r = scene.getBoundingClientRect(); return G && G.car ? { left: r.left + G.car[0] - 30, top: r.top + G.car[1] - 24, width: 60, height: 40 } : scene; } }, { id: 'drive', text: 'Drive plays the whole motion and holds at each turn.', target: function(){ return player.el; } }]
        : [drag, { id: 'odo', text: 'Blue area (above the axis) adds and orange area (below) takes away: "net" is the displacement. "driven" adds both: the distance.', target: function(){ var r = scene.getBoundingClientRect(); return G ? { left: r.left + G.W - G.R - 270, top: r.top + G.v.t - 60, width: 270, height: 40 } : scene; } }, { id: 'drive', text: 'Drive plays the whole motion and holds at each turn.', target: function(){ return player.el; } }];
      return K.tour({ key: KEY + (tab === 'up' ? '' : '-dist'), label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { up: tourOf('up'), dist: tourOf('dist') }, tour = { active: function(){ return tours.up.active() || tours.dist.active(); }, stop: function(){ tours.up.stop(); tours.dist.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" (follows the moment; settles 300 ms after a change) */
    var ref = el2('div', 'ls-sec ml2-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var m = mo(), I = info(), A = moment(snapT(st.td)), tt = m.tex || {}, row = function(k, v){ return '<tr><th scope="row">' + k + '</th><td class="r">' + v + '</td></tr>'; };
      var turns = I.an.turns.map(function(z){ return 't ≈ ' + nv(z) + ' s'; }).join(', ') || 'none';
      var ivs = I.an.intervals.filter(function(iv){ return iv.kind === 'up' || iv.kind === 'down'; }).map(function(iv){ return '<li>' + (iv.kind === 'up' ? 'Speeding up' : 'Slowing down') + ' for ' + nv(iv.a) + ' < t < ' + nv(iv.b) + '</li>'; }).join('');
      var o = '<p class="ml2-howref"><button type="button" class="tk2-how">Show me how</button></p><h3 class="ls-title-l">' + esc(m.name) + '</h3>';
      if(m.mode === 'x') o += '<p>' + html('Position $x(t) = ' + tt.x + '$, so $v(t) = x\'(t) = ' + tt.v + '$ and $a(t) = v\'(t) = ' + tt.a + '$ (x in meters, t in seconds).') + '</p>';
      else o += '<p>' + html((m.pts ? 'Velocity: the graph of straight pieces through ' + m.pts.map(function(q){ return '(' + q[0] + ', ' + q[1] + ')'; }).join(', ') + '.' : 'Velocity $v(t) = ' + tt.v + '$ and $a(t) = v\'(t) = ' + tt.a + '$.') + ' The car starts at $x(0) = ' + m.x0 + '$, so $x(t) = x(0) + \\int_0^t v(s)\\,ds$.' + (m.calc ? ' This $v$ has no antiderivative in elementary terms: the areas are found numerically (a calculator\'s value, to the places shown).' : '')) + '</p>';
      o += '<h3 class="ls-h">Now (t = ' + nv(A.t) + ' s)</h3><table class="ml2-nums"><tbody>' + row('Position x', nv(A.x) + ' m') + row('Velocity v', nv(A.v) + ' m/s') + row('Acceleration a', nv(A.a) + ' m/s²') + row('Speed |v|', nv(Math.abs(A.v)) + ' m/s');
      if(m.mode === 'v') o += row('Displacement (net)', nv(A.D) + ' m') + row('Distance (driven)', nv(A.S) + ' m');
      o += '</tbody></table>';
      o += '<h3 class="ls-h">Turns and tints</h3><p>The car turns around where v changes sign: ' + turns + '. Where v = 0 but keeps its sign, it only stops for an instant.</p>' + (ivs ? '<ul>' + ivs + '</ul>' : '');
      o += '<h3 class="ls-h">How to read it</h3><p>Speeding up when v and a have the same sign (the arrows on the car point the same way), slowing down when their signs differ: the brake lights come on. The sign of a alone never decides it. ' +
        (m.mode === 'v' ? 'The blue area (above the axis) adds to the displacement and the orange area (below) takes away; the distance adds both, since it is the area under |v|. The odometer "net" is the displacement, "driven" is the distance.' : 'The dots under the car are where it was every quarter second: close dots mean slow.') + ' The arrows are scaled to this motion\'s largest |v| and |a|.</p>';
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the time knob: arrows step 0.05 s (Shift: 0.5 s) and stop at each turn; Home and End go to the start and the end.</p>';
      ref.innerHTML = o;
      var b = ref.querySelector('.tk2-how'); if(b) b.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); purpose(); load(st.id, false); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); tw = null; if(st.tab !== 'up'){ tabs.value('up'); setTab('up'); } load(byTab.up[0], true); }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } st.td = st.t; tour.stop(); if(cue.active()) cue.hide(false); carDrag = null; if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, mo: mo, info: info, moment: moment, snapT: snapT, cause: cause, Ht: Ht, player: player, byTab: byTab,
        setTab: function(v){ tabs.value(v); setTab(v); }, setMotion: function(id){ pick.value = id; pick.dispatchEvent(new Event('change')); },
        at: function(t){ tw = null; st.t = st.td = t; Ht.value(t); draw(); }, settle: function(){ tw = null; st.td = st.t; draw(); } }
    };
  }

  /* ============================================================ test yourself */
  /* The drill figure's size in its own units: on a phone about the stage's
     size in CSS px, so its labels are drawn near their true size instead of
     a desktop figure shrunk to 360 px. */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    if(W <= 640) return [340, Math.round(Math.max(260, Math.min(440, Hh * 0.62 - 90)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(220, Math.min(300, Hh - 110)))];
    return [w, h];
  }
  function figSpec(p){
    var f = p.fig, Tm = f.T, n = 160, ys = [];
    for(var i = 0; i <= n; i++) ys.push(f.f(Tm * i / n));
    var lo = Math.min(0, Math.min.apply(null, ys)), hi = Math.max(0, Math.max.apply(null, ys)), pad = (hi - lo) * 0.12 || 1;
    var sz = figSize(600, 360);
    var spec = { label: f.label + ', for t from 0 to ' + Tm, width: sz[0], height: sz[1], x: [0, Tm], y: [lo - pad, hi + pad], xLabel: 't', yLabel: f.kind === 'x' ? 'x(t)' : 'v(t)', xStep: Tm > 6 ? 2 : 1,
      curves: [{ fn: f.f, domain: [0, Tm], cls: f.kind === 'x' ? 's1' : 's2' }], points: [] };
    if(f.pts) spec.points = f.pts.map(function(q){ return { at: q, cls: 's2' }; });
    if(f.mark != null) spec.points.push({ at: [f.mark, f.f(f.mark)], cls: f.kind === 'x' ? 's1' : 's2', label: 't = ' + ML.n(f.mark) });
    if(f.pts){ spec.yStep = 1; }
    return spec;
  }
  /* Signed areas between v and the t-axis on [a, b], split where v changes
     sign: fill marks toned by sign (above the axis blue, below vermillion),
     with their values once the answer is right or shown. */
  function areaMarks(f, a, b, labels, kinks){
    // The sign changes first (exact roots), then each piece's area by
    // adaptive Simpson, split at the graph's corners (so a label reads 1.5,
    // never a sampled 1.497).
    var N = 320, cuts = [a], out = [], i;
    for(i = 1; i <= N; i++){
      var t0 = a + (b - a) * (i - 1) / N, t1 = a + (b - a) * i / N, y0 = f(t0), y1 = f(t1);
      if(y0 * y1 < 0){ var z = M.root(f, t0, t1); if(isFinite(z)) cuts.push(z); }
    }
    cuts.push(b);
    function area(lo, hi){ var pts = [lo].concat((kinks || []).filter(function(k){ return k > lo && k < hi; }), [hi]), s = 0; for(var j = 0; j < pts.length - 1; j++) s += M.integral(f, pts[j], pts[j + 1]); return s; }
    for(i = 0; i < cuts.length - 1; i++){
      var lo = cuts[i], hi = cuts[i + 1], A = area(lo, hi);
      if(Math.abs(A) < 1e-9 || hi - lo < 1e-9) continue;
      var tone = A > 0 ? 'pos' : 'neg', poly = [[lo, 0]];
      for(var j = 0; j <= 60; j++){ var t = lo + (hi - lo) * j / 60; poly.push([t, f(t)]); }
      poly.push([hi, 0]);
      out.push({ fill: poly, who: 'right', tone: tone });
      if(labels){ var tm = (lo + hi) / 2; out.push({ label: (A > 0 ? '+' : '−') + ML.n(M.round(Math.abs(A), 3)), at: [tm, f(tm) / 2], who: 'right', tone: tone, anchor: 'middle' }); }
    }
    return out;
  }
  var METHOD = {
    v: 'Velocity is the derivative of position: differentiate x(t) term by term (product or chain rule where a term needs it).',
    a: 'Acceleration is the derivative of velocity: differentiate v(t) once more.',
    vt: 'Put the time into v(t). On the graph it is the slope of x(t) at that time (or the height of v(t)).',
    at: 'Put the time into a(t) = v′(t). On a velocity graph it is the slope of v at that time.',
    state: 'Compare the signs of v and a at that time: the same sign means speeding up, opposite signs slowing down.',
    z: 'Solve v(t) = 0, and take the smallest positive solution.',
    sign: 'The particle turns only where v changes sign. Read the sign of v just before and just after.',
    all: 'Find every zero of v inside the interval, then keep the ones where the graph of v crosses the axis.',
    disp: 'Displacement is the integral of v: area above the axis counts plus, area below counts minus.',
    dist: 'Total distance is the integral of |v|: every area counts as positive.',
    xT: 'Position = starting position + displacement (the signed area up to that time).',
    xm: 'Position = starting position + the signed area under v from 0 to that time.'
  };
  function onTry(fig, s, t, p){
    if(!fig) return false;
    var f = p.fig, mk = [], who = t.ok || t.shown ? 'right' : 'yours', k = s.key, t0 = f.mark, last = fig.last || (fig.last = {});
    var val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value;
    if(f.kind === 'x' && t0 != null){
      // on the graph of x(t): a velocity is the slope of the tangent at t0
      if(k === 'vt' && isFinite(val)) mk.push({ tangent: [t0, f.f(t0)], slope: val, half: f.T / 5, who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope ') + T.numText(val) });
      if(k === 'v' && t.fn){ var sl = t.fn(t0); if(isFinite(sl)) mk.push({ tangent: [t0, f.f(t0)], slope: sl, half: f.T / 5, who: who, label: (who === 'yours' ? 'your v(' + ML.n(t0) + ') as a slope: ' : 'slope ') + T.numText(sl) }); }
    } else if(f.kind === 'v'){
      if(k === 'vt' && isFinite(val)) mk.push({ point: [t0, val], who: who, label: (who === 'yours' ? 'yours: ' : '') + T.numText(val) });
      if(k === 'at' && isFinite(val) && t0 != null) mk.push({ tangent: [t0, f.f(t0)], slope: val, half: f.T / 6, who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope ') + T.numText(val) });
      if(k === 'z' && isFinite(val)) mk.push({ vline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 't = ' + T.numText(val) });
      if((k === 'all' || k === 'sign') && s.kind === 'choice' && t.pick > -1) T.choiceMarks(s.options[t.pick], 't').xs.forEach(function(x){ mk.push({ vline: x, who: who, label: 't = ' + T.numText(x) }); });
      if(k === 'disp' || k === 'dist' || k === 'xT' || k === 'xm'){
        // The areas, toned by sign; their values once right or shown.
        var b = k === 'xm' ? p.values.mid : f.T;
        mk = areaMarks(f.f, 0, b, who === 'right', f.pts ? f.pts.map(function(q){ return q[0]; }) : null);
        // the typed number in the top corner (markSvg keeps a label inside the plot)
        if(who === 'yours' && isFinite(val)) mk.push({ label: 'yours: ' + T.numText(val) + ' m', at: [f.T, 1e9], who: 'yours', anchor: 'end' });
      }
    }
    if(!mk.length) return false;
    if(who === 'yours') last[k] = mk; else if(last[k] && !/^(disp|dist|xT|xm)$/.test(k)) mk = last[k].concat(mk);
    fig.marks.set(k, mk); fig.redraw();
    return true;
  }
  /* On the Tool Studio, caption the problem with its formulas rendered
     (after the frame sets its own plain-text caption). */
  function plainCaption(area, p){
    var s = area && window.LevlStudio && window.LevlStudio.get && document.getElementById('app').getAttribute('data-studio') ? window.LevlStudio.get() : null;
    if(s && p) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); }, 0);
  }
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'motion-lab', noun: 'drill',
      types: ML.KINDS.map(function(k){ return { value: k, label: ML.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: ML.generate, title: function(p){ return p.title; },
      extra: function(el, p, api){
        var box = document.createElement('div'); el.appendChild(box);
        fig = T.markedFigure(box, function(){ return figSpec(p); }, 'ml-figwrap');
        plainCaption(api.area, p);
      },
      method: function(s){ return METHOD[s.key]; },
      onTry: function(s, t, api){ return onTry(fig, s, t, api.problem); } });
  }
})();
