/* Parametric motion, tools v2 (docs/tools-v2-calcbc-parametric-motion-brief.md; the standard: docs/tools-v2-standard.md).
   On the shared kit (assets/course/tool-kit2.js) through AB's course adapter ApCalcTools.studioKit2 (BC runs AB's
   runtime). OWNED BY THIS TOOL ONLY. Model: ApCalcMath.parametricMotion (calculus-bc/assets/tools/math/parametric-motion.js).

   EXPLORE (free play, nothing graded, no side panel), two tabs:
   1. Velocity on a path: a drone flies over a park on the exact grid, tracing (x(t), y(t)) (the wheel path is a pebble
      stuck in a rolling bicycle tyre). Its velocity vector ⟨x′, y′⟩ is drawn on it with its two legs, the tangent line
      through it, and (a quiet switch) the acceleration. The time knob rides a time ruler along the bottom of the park;
      the drone itself can be dragged along its path (it stays on the pass it is on). Vertical and horizontal tangents
      and stops are named when the drone reaches them. "Fly" plays the trip and holds at each of them.
   2. Distance travelled: the speed graph under the park on one time axis (the knob rides it); the area under it fills
      as the drone flies, and the trip meter on the drone reads the same number; a thin line from the start shows how
      much shorter the straight-line distance is.
   The cause line names x′, y′, the slope and the speed (tab 1) or the area and the distance (tab 2) at the moment as
   printed; "?" holds the formulas, the numbers now and the keys.

   TEST YOURSELF (unchanged frame): seeded problems (slope, second derivative, arc length, vectors, position from
   velocity, speed and distance), each with its path; records parametric-motion:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Formulas & numbers');
  })();
  if(!T || !M || !M.parametricMotion || !P) return;
  var PM = M.parametricMotion, F = T.F, esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function html(s){ return X ? X.html(s) : s; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }

  T.mount('parametric-motion', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'parametric-motion', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcBCParametric = ex._t; },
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
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  /* A time as a multiple of π/2 where the path's natural times are (tick labels). */
  function piLab(v){
    var k = Math.round(v / (Math.PI / 2));
    if(Math.abs(v - k * Math.PI / 2) > 1e-6) return nv(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1);
    if(!k) return '0';
    return k % 2 ? (k === 1 ? '' : k) + 'π/2' : (k === 2 ? '' : k / 2) + 'π';
  }

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'pm2-' + (++uid2), KEY = 'apcalcbc-parametric-motion';
    var ids = (data.paths || []).map(function(p){ return p.id; }).filter(function(id){ return PM.PATHS[id]; });
    if(!ids.length) ids = PM.ORDER.slice();
    var st = { tab: 'vel', id: ids[0], t: 0, td: 0, mode: 'explore', fresh: true, dirT: 1, head: 0, last: { vel: ids[0], dist: ids[0] }, showA: false };
    var saved = storeGet('apcalcbc_parametric-motion_path'); if(saved && ids.indexOf(saved) > -1){ st.id = saved; st.last.vel = st.last.dist = saved; }
    try{ var sh = JSON.parse(storeGet('apcalcbc_parametric-motion_show') || 'null'); if(sh && typeof sh.a === 'boolean') st.showA = sh.a; }catch(e){}
    var G = null, lastWH = '', E = {}, tw = null, raf = 0, cache = {};
    function pa(){ return PM.PATHS[st.id]; }
    function info(){
      if(!cache[st.id]){
        var p = pa(), tb = PM.table(p, 1200), S = PM.special(p), xs = tb.x.slice(), ys = tb.y.slice();
        if(p.wheel){ ys.push(0, 2); xs.push(p.t[0] - 1, p.t[1] + 1); }
        var stops = [].concat(S.vert.map(function(z){ return { t: z, kind: 'vert' }; }), S.horiz.map(function(z){ return { t: z, kind: 'horiz' }; }), S.stop.map(function(z){ return { t: z, kind: 'stop' }; }))
          .filter(function(s){ return s.t > p.t[0] + 1e-6 && s.t < p.t[1] - 1e-6; }).sort(function(a, b){ return a.t - b.t; });
        cache[st.id] = { tb: tb, S: S, stops: stops, x: [Math.min.apply(null, xs), Math.max.apply(null, xs)], y: [Math.min.apply(null, ys), Math.max.apply(null, ys)],
          vmax: Math.max.apply(null, tb.sp) || 1, amax: Math.max.apply(null, tb.ax.map(function(a, i){ return Math.hypot(a, tb.ay[i]); })) || 1, D: tb.d[tb.d.length - 1] };
      }
      return cache[st.id];
    }

    /* ---------------------------------------------------- the stage */
    var stage = el2('div', 'pm2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: [{ value: 'vel', label: 'Velocity on a path', short: 'Velocity' }, { value: 'dist', label: 'Distance travelled', short: 'Distance' }], onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'pm2-pick'), pick = el2('select', 'pm2-sel');
    pickWrap.innerHTML = '<span class="pm2-pick-k">Path</span>';
    pick.setAttribute('aria-label', 'Path');
    ids.forEach(function(id){ var op = document.createElement('option'); op.value = id; op.textContent = PM.PATHS[id].name; pick.appendChild(op); });
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'pm2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="pm2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<pattern id="' + nid + '-mow" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><rect width="22" height="44" class="pm2-mow0"/><rect x="22" width="22" height="44" class="pm2-mow1"/></pattern>' +
      '<clipPath id="' + nid + '-cm"><rect class="pm2-clipm"/></clipPath><clipPath id="' + nid + '-cg"><rect class="pm2-clipg"/></clipPath>' +
      '</defs><g class="pm2-back"></g><g class="pm2-dyn"></g><g class="pm2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.pm2-back'), gD = svg.querySelector('.pm2-dyn'), gT = svg.querySelector('.pm2-labs');
    var clipM = svg.querySelector('.pm2-clipm'), clipG = svg.querySelector('.pm2-clipg');
    var layer = K.layer(scene);
    // the acceleration switch: quiet, on the park's corner (tab 1 only)
    var aBtn = el2('button', 'pm2-abtn'); aBtn.type = 'button'; aBtn.innerHTML = '<span class="pm2-abtn-i" aria-hidden="true"></span><span>Acceleration</span>';
    aBtn.setAttribute('aria-pressed', String(st.showA));
    aBtn.addEventListener('click', function(){ userActs(); tourDid('acc'); st.showA = !st.showA; aBtn.setAttribute('aria-pressed', String(st.showA)); storeSet('apcalcbc_parametric-motion_show', JSON.stringify({ v: true, a: st.showA, tan: true })); draw(); });
    layer.el.appendChild(aBtn);
    var lines = el2('div', 'pm2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return 1 / 8; }, hold: 0.8, labels: { play: 'Fly', pause: 'Pause', again: 'Fly again', rest: 'To the end', next: 'Next stop' },
      get: function(){ var p = pa(); return (st.td - p.t[0]) / (p.t[1] - p.t[0]); }, set: function(v){ runSet(v); },
      stops: function(){ var p = pa(); return st.tab === 'vel' ? info().stops.map(function(s){ return (s.t - p.t[0]) / (p.t[1] - p.t[0]); }) : []; },
      before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- the moment as printed */
    /* Review lesson (2026-12-18): every number on screen is computed at the moment as shown. Time snaps to 0.01 (a
       vertical or horizontal tangent or a stop is its own stop); x′ and y′ print to two places and the slope and the
       speed are worked from the printed values; the distance is ∫ speed dt from the start (adaptive Simpson). */
    function specialAt(t, w){ var s = info().stops; for(var i = 0; i < s.length; i++) if(Math.abs(s[i].t - t) <= (w || 1e-9)) return s[i]; return null; }
    function snapT(t){ var p = pa(), s = specialAt(t, 0.004); if(s) return s.t; if(Math.abs(t - p.t[0]) < 1e-9) return p.t[0]; if(Math.abs(t - p.t[1]) < 1e-9) return p.t[1]; return clamp(Math.round(t * 100) / 100, p.t[0], p.t[1]); }
    function moment(t){
      var p = pa(), s = PM.at(p, t), sp = specialAt(t), xp = rnd(s.vx, 2), yp = rnd(s.vy, 2);
      var state = sp ? sp.kind : xp === 0 && yp === 0 ? 'slow' : xp === 0 ? 'steep' : 'move';
      var o = { t: t, x: s.x, y: s.y, vx: s.vx, vy: s.vy, ax: s.ax, ay: s.ay, xp: sp && sp.kind !== 'horiz' ? 0 : xp, yp: sp && sp.kind !== 'vert' ? 0 : yp, state: state };
      if(state === 'horiz') o.xp = xp; if(state === 'vert') o.yp = yp;
      o.slope = o.xp !== 0 ? rnd(o.yp / o.xp, 2) : null; o.speed = rnd(Math.hypot(o.xp, o.yp), 2);
      if(st.tab === 'dist'){ var x0 = PM.posAt(p, p.t[0]); o.d = PM.distTo(p, t); o.dp = rnd(o.d, 2); o.disp = Math.hypot(s.x - x0[0], s.y - x0[1]); o.dispP = rnd(o.disp, 2); }
      return o;
    }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, fs = phone ? 12 : 13, I = info(), L = phone ? 46 : 60, R = W - (phone ? 18 : 26);
      G = { W: W, H: H, phone: phone, fs: fs, L: L, R: R };
      if(st.tab === 'vel'){ G.axisY = H - 34; G.map = { x0: 6, y0: 6, x1: W - 6, y1: H - 64 }; G.gr = null; }
      else {
        var gh = clamp(Math.round(H * 0.3), 110, 200);
        G.axisY = H - 34; G.gr = { l: L, r: R, t: H - 46 - gh, b: H - 46 };
        G.map = { x0: 6, y0: 6, x1: W - 6, y1: G.gr.t - 40 };
      }
      var m = G.map, mw = m.x1 - m.x0, mh = m.y1 - m.y0;
      G.Lv = clamp(Math.min(mw, mh) * 0.26, 56, 120);
      var pad = G.Lv * 0.62 + 18, bw = Math.max(I.x[1] - I.x[0], 0.5), bh = Math.max(I.y[1] - I.y[0], 0.5);
      G.k = Math.min((mw - 2 * pad) / bw, (mh - 2 * pad) / bh);
      var cxu = (I.x[0] + I.x[1]) / 2, cyu = (I.y[0] + I.y[1]) / 2, cxp = (m.x0 + m.x1) / 2, cyp = (m.y0 + m.y1) / 2;
      G.sx = function(x){ return cxp + (x - cxu) * G.k; }; G.sy = function(y){ return cyp - (y - cyu) * G.k; };
      G.ix = function(px){ return cxu + (px - cxp) / G.k; }; G.iy = function(py){ return cyu - (py - cyp) / G.k; };
      var p = pa();
      G.st = function(t){ return L + (t - p.t[0]) / (p.t[1] - p.t[0]) * (R - L); };
      G.it = function(px){ return p.t[0] + (px - L) / (R - L) * (p.t[1] - p.t[0]); };
      if(G.gr){ var smax = I.vmax * 1.12; G.ss = function(v){ return G.gr.b - v / smax * (G.gr.b - G.gr.t); }; G.smax = smax; }
      at(clipM, { x: m.x0, y: m.y0, width: mw, height: mh, rx: 16 });
      if(G.gr) at(clipG, { x: G.gr.l, y: G.gr.t, width: G.gr.r - G.gr.l, height: G.gr.b - G.gr.t });
    }
    function ticks(lo, hi, n){ var s = niceStep(hi - lo, n), out = []; for(var v = Math.ceil(lo / s - 1e-9) * s; v <= hi + 1e-9; v += s) out.push(+v.toFixed(6)); return { list: out, step: s }; }
    function fmt(v, step){ return nv(v, step < 1 ? (step < 0.1 ? 2 : 1) : 0); }
    function timeTicks(){
      var p = pa(), out = [];
      if(p.piT){ var q = (p.t[1] - p.t[0]) / (Math.PI / 2) > (G.phone ? 5 : 9) ? Math.PI : Math.PI / 2; for(var v = Math.ceil(p.t[0] / q - 1e-9) * q; v <= p.t[1] + 1e-9; v += q) out.push(v); }
      else ticks(p.t[0], p.t[1], G.phone ? 4 : 8).list.forEach(function(v){ out.push(v); });
      return out;
    }
    var statics = [];
    function drawBack(){
      E = {}; gD.innerHTML = ''; gT.innerHTML = ''; LB = {};
      var I = info(), p = pa(), m = G.map, o = [], fs = G.fs;
      statics = [];
      // the park: mown grass in stripes, a gravel edge, and the survey grid of the xy-plane on it
      o.push('<rect class="pm2-park" x="' + m.x0 + '" y="' + m.y0 + '" width="' + (m.x1 - m.x0) + '" height="' + (m.y1 - m.y0) + '" rx="16"/>');
      o.push('<rect class="pm2-mow" x="' + m.x0 + '" y="' + m.y0 + '" width="' + (m.x1 - m.x0) + '" height="' + (m.y1 - m.y0) + '" rx="16" fill="url(#' + nid + '-mow)"/>');
      var xr = [G.ix(m.x0), G.ix(m.x1)], yr = [G.iy(m.y1), G.iy(m.y0)], tx = ticks(xr[0], xr[1], G.phone ? 5 : 9), ty = ticks(yr[0], yr[1], G.phone ? 5 : 7), st0 = Math.min(tx.step, ty.step);
      tx = ticks(xr[0], xr[1], (xr[1] - xr[0]) / st0); ty = ticks(yr[0], yr[1], (yr[1] - yr[0]) / st0);
      var lab = Math.max(1, Math.ceil(44 / (st0 * G.k)));
      var gl = '<g class="pm2-grid">';
      tx.list.forEach(function(x, i){ var px = G.sx(x); gl += '<line x1="' + f1(px) + '" x2="' + f1(px) + '" y1="' + m.y0 + '" y2="' + m.y1 + '"' + (Math.abs(x) < 1e-9 ? ' class="is-axis"' : '') + '/>'; if(Math.round(x / st0) % lab === 0 && px > m.x0 + 18 && px < m.x1 - 18) statics.push(['gx' + x, fmt(x, st0), px, m.y0 + fs + 6, 'middle', 'pm2-tick']); });
      ty.list.forEach(function(y){ var py = G.sy(y); gl += '<line x1="' + m.x0 + '" x2="' + m.x1 + '" y1="' + f1(py) + '" y2="' + f1(py) + '"' + (Math.abs(y) < 1e-9 ? ' class="is-axis"' : '') + '/>'; if(Math.round(y / st0) % lab === 0 && py > m.y0 + 30 && py < m.y1 - 10) statics.push(['gy' + y, fmt(y, st0), m.x0 + 8, py + 4, 'start', 'pm2-tick']); });
      o.push(gl + '</g>');
      statics.push(['xl', 'x', m.x1 - 10, m.y0 + fs + 6, 'end', 'pm2-axl'], ['yl', 'y', m.x0 + 8, m.y0 + 2 * fs + 14, 'start', 'pm2-axl']);
      if(p.wheel){ var gy = G.sy(0); o.push('<rect class="pm2-road" x="' + m.x0 + '" y="' + f1(gy) + '" width="' + (m.x1 - m.x0) + '" height="' + f1(Math.min(16, m.y1 - gy)) + '"/><line class="pm2-roadl" x1="' + m.x0 + '" x2="' + m.x1 + '" y1="' + f1(gy) + '" y2="' + f1(gy) + '"/>'); }
      // the time axis: the ruler under the park (tab 1) or the speed graph's axis (tab 2); the knob rides it
      var ay = G.axisY;
      o.push('<line class="pm2-taxis" x1="' + G.L + '" x2="' + G.R + '" y1="' + ay + '" y2="' + ay + '"/>');
      timeTicks().forEach(function(t){ var x = G.st(t); o.push('<line class="pm2-mk" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + ay + '" y2="' + (ay + 5) + '"/>'); statics.push(['t' + t.toFixed(4), piLab(t), x, ay + 7 + fs, 'middle', 'pm2-tick']); });
      statics.push(['tl', 't', G.R, ay - 10, 'end', 'pm2-axl', [[G.R, ay - 10, 'end'], [G.L - 12, ay + 4, 'end']]]);
      if(G.gr){
        var g = G.gr; o.push('<rect class="pm2-paper" x="' + g.l + '" y="' + g.t + '" width="' + (g.r - g.l) + '" height="' + (g.b - g.t) + '" rx="4"/>');
        var ts = ticks(0, G.smax, G.phone ? 3 : 4); ts.list.forEach(function(v){ var y = G.ss(v); o.push('<line class="pm2-ggrid" x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'); statics.push(['sy' + v, fmt(v, ts.step), g.l - 6, y + 4, 'end', 'pm2-tick']); });
        timeTicks().forEach(function(t){ var x = G.st(t); o.push('<line class="pm2-ggrid" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + g.t + '" y2="' + g.b + '"/>'); });
        statics.push(['sl', 'speed', g.l, g.t - 8, 'start', 'pm2-axl is-sp', [[g.l, g.t - 8, 'start'], [g.l + 34, g.t - 8, 'start'], [g.r, g.t - 8, 'end']]]);
      }
      gBack.innerHTML = o.join('');
      // the path: the whole route faint (not for a velocity-given trip: it builds as it goes), the part flown stronger
      var tb = I.tb, d = '';
      if(p.mode === 'x') for(var j = 0; j < tb.t.length; j += 2) d += (j ? 'L' : 'M') + f1(G.sx(tb.x[j])) + ' ' + f1(G.sy(tb.y[j]));
      at(part('route', 'path', 'pm2-route'), { d: d });
      var ch = '';
      if(p.mode === 'x') for(var c = 1; c < 6; c++){
        var jj = Math.round((tb.t.length - 1) * (c - 0.5) / 5), a0 = Math.max(0, jj - 3), b0 = Math.min(tb.t.length - 1, jj + 3), dx = G.sx(tb.x[b0]) - G.sx(tb.x[a0]), dy = G.sy(tb.y[b0]) - G.sy(tb.y[a0]), Ln = Math.hypot(dx, dy);
        if(Ln < 1e-6) continue; var ux = dx / Ln, uy = dy / Ln, cx = G.sx(tb.x[jj]), cy = G.sy(tb.y[jj]);
        ch += '<path d="M' + f1(cx - ux * 6 - uy * 5) + ' ' + f1(cy - uy * 6 + ux * 5) + 'L' + f1(cx + ux * 4) + ' ' + f1(cy + uy * 4) + 'L' + f1(cx - ux * 6 + uy * 5) + ' ' + f1(cy - uy * 6 - ux * 5) + '"/>';
      }
      part('chev', 'g', 'pm2-chev').innerHTML = ch;
      part('flown', 'path', 'pm2-flown'); part('chord', 'line', 'pm2-chord');
      var x0 = G.sx(tb.x[0]), y0 = G.sy(tb.y[0]);
      at(part('start', 'circle', 'pm2-start'), { cx: x0, cy: y0, r: 5 });
      if(G.gr){ part('sarea', 'path', 'pm2-sarea').setAttribute('clip-path', 'url(#' + nid + '-cg)'); var sd = ''; for(var q = 0; q < tb.t.length; q += 2) sd += (q ? 'L' : 'M') + f1(G.st(tb.t[q])) + ' ' + f1(G.ss(tb.sp[q])); at(part('scurve', 'path', 'pm2-scurve'), { d: sd }); part('scur', 'line', 'pm2-scur'); part('sdot', 'circle', 'pm2-sdot'); }
      if(p.wheel){ var wh = part('wheel', 'g', 'pm2-wheel'); wh.innerHTML = '<circle class="pm2-tyre" r="' + f1(G.k) + '"/><circle class="pm2-rim" r="' + f1(G.k * 0.86) + '"/><g class="pm2-spokes"></g><circle class="pm2-hub" r="' + f1(Math.max(3, G.k * 0.1)) + '"/>'; var sp = ''; for(var z = 0; z < 8; z++){ var an = z * Math.PI / 4; sp += '<line x1="0" y1="0" x2="' + f1(Math.cos(an) * G.k * 0.86) + '" y2="' + f1(Math.sin(an) * G.k * 0.86) + '"/>'; } wh.querySelector('.pm2-spokes').innerHTML = sp; }
      var tg = part('tang', 'g', 'pm2-vec'); tg.setAttribute('clip-path', 'url(#' + nid + '-cm)'); part('tan', 'line', 'pm2-tan', tg);
      var dr = part('drone', 'g', 'pm2-drone');
      if(p.wheel) dr.innerHTML = '<circle class="pm2-pebble" r="6.5"/><circle class="pm2-pebble-hi" cx="-2" cy="-2" r="2"/>';
      else dr.innerHTML = '<g class="pm2-dturn"><ellipse class="pm2-dshadow" cx="4" cy="6" rx="17" ry="15"/>' +
        '<path class="pm2-darm" d="M-11 -11L11 11M-11 11L11 -11"/>' +
        [[-11, -11], [11, -11], [-11, 11], [11, 11]].map(function(q){ return '<circle class="pm2-rotor" cx="' + q[0] + '" cy="' + q[1] + '" r="7.5"/><circle class="pm2-hubr" cx="' + q[0] + '" cy="' + q[1] + '" r="1.8"/>'; }).join('') +
        '<rect class="pm2-dbody" x="-8" y="-6" width="16" height="12" rx="4"/><path class="pm2-dnose" d="M8 -3.5L13 0L8 3.5Z"/><circle class="pm2-dcam" cx="4" cy="0" r="2.2"/></g>';
      // the vectors are drawn over the drone, from its centre
      var vec = part('vec', 'g', 'pm2-vec'); vec.setAttribute('clip-path', 'url(#' + nid + '-cm)');
      part('legx', 'line', 'pm2-leg', vec); part('legy', 'line', 'pm2-leg', vec); part('arrA', 'path', 'pm2-arr is-a', vec); part('arrV', 'path', 'pm2-arr is-v', vec);
    }

    /* ---------------------------------------------------- labels (kept 4 px apart, inside the scene) */
    var LB = {}, boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'pm2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6, h = px;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - h - 1.5, x0 + w, c[1] + Math.ceil(h * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; if(t.style.fontSize !== px + 'px') t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    function arrow(e, x, y, dx, dy){
      var L = Math.hypot(dx, dy);
      if(L < 5){ e.setAttribute('d', ''); return false; }
      var ux = dx / L, uy = dy / L, hx = x + dx, hy = y + dy, bx = hx - ux * 10, by = hy - uy * 10;
      e.setAttribute('d', 'M' + f1(x) + ' ' + f1(y) + 'L' + f1(bx) + ' ' + f1(by) + 'M' + f1(hx) + ' ' + f1(hy) + 'L' + f1(bx - uy * 5.5) + ' ' + f1(by + ux * 5.5) + 'L' + f1(bx + uy * 5.5) + ' ' + f1(by - ux * 5.5) + 'Z');
      return true;
    }

    /* ---------------------------------------------------- one frame */
    function draw(){
      if(!G) return;
      var p = pa(), I = info(), td = st.td, tn = snapT(td), A = moment(td), An = tn === td ? A : moment(tn), fs = G.fs, tb = I.tb, m = G.map;
      boxes = [];
      for(var k0 in LB) LB[k0].style.display = 'none';
      var kx = G.st(td); boxes.push([kx - 19, G.axisY - 19, kx + 19, G.axisY + 19]);
      var bb = aBtn.getBoundingClientRect(), sr = scene.getBoundingClientRect(); if(!aBtn.hidden && bb.width) boxes.push([bb.left - sr.left, bb.top - sr.top, bb.right - sr.left, bb.bottom - sr.top]);
      var px = G.sx(A.x), py = G.sy(A.y);
      var dz = G.phone ? 22 : 27; boxes.push([px - dz, py - dz, px + dz, py + dz]);
      statics.forEach(function(s){ put(s[0], s[5], s[1], s[6] || [[s[2], s[3], s[4]]], fs); });
      // the part flown (for a velocity-given trip, the only part drawn)
      var n = Math.round((td - p.t[0]) / (p.t[1] - p.t[0]) * (tb.t.length - 1)), d = '';
      for(var j = 0; j <= n; j++) d += (j ? 'L' : 'M') + f1(G.sx(tb.x[j])) + ' ' + f1(G.sy(tb.y[j]));
      d += (n >= 0 ? 'L' : 'M') + f1(px) + ' ' + f1(py);
      at(E.flown, { d: d });
      // the wheel rolls: its centre is at (t, 1) and it has turned t radians
      if(p.wheel) E.wheel.setAttribute('transform', 'translate(' + f1(G.sx(td)) + ' ' + f1(G.sy(1)) + ') rotate(' + f1(td * 180 / Math.PI) + ')');
      // the drone faces its velocity (it keeps its heading while it hovers)
      if(Math.hypot(A.vx, A.vy) > 1e-3) st.head = Math.atan2(-A.vy, A.vx) * 180 / Math.PI;
      E.drone.setAttribute('transform', 'translate(' + f1(px) + ' ' + f1(py) + ')' + (p.wheel ? '' : ' rotate(' + f1(st.head) + ') scale(' + (G.phone ? 1.05 : 1.35) + ')'));
      E.drone.classList.toggle('is-hover', A.state === 'stop' || A.state === 'slow');
      // vectors (tab 1: v with its legs, the tangent line, a when switched on; tab 2: v alone)
      var kv = G.Lv / I.vmax, vx = A.vx * kv, vy = -A.vy * kv, hasV = arrow(E.arrV, px, py, vx, vy), vel = st.tab === 'vel';
      if(vel && hasV){ at(E.legx, { x1: px, y1: py, x2: px + vx, y2: py }); at(E.legy, { x1: px + vx, y1: py, x2: px + vx, y2: py + vy }); }
      else { at(E.legx, { x1: 0, y1: 0, x2: 0, y2: 0 }); at(E.legy, { x1: 0, y1: 0, x2: 0, y2: 0 }); }
      if(vel && hasV){ var Ln = Math.hypot(vx, vy), ux = vx / Ln, uy = vy / Ln, big = Math.hypot(m.x1 - m.x0, m.y1 - m.y0); at(E.tan, { x1: px - ux * big, y1: py - uy * big, x2: px + ux * big, y2: py + uy * big }); }
      else at(E.tan, { x1: 0, y1: 0, x2: 0, y2: 0 });
      var ka = G.Lv * 0.8 / I.amax, axp = A.ax * ka, ayp = -A.ay * ka, hasA = vel && st.showA && arrow(E.arrA, px, py, axp, ayp);
      if(!hasA) E.arrA.setAttribute('d', '');
      if(E.chord){ if(!vel){ at(E.chord, { x1: G.sx(tb.x[0]), y1: G.sy(tb.y[0]), x2: px, y2: py }); } else at(E.chord, { x1: 0, y1: 0, x2: 0, y2: 0 }); }
      // tab 2: the area under the speed graph up to the drawn time
      if(G.gr){
        var g = G.gr, sa = 'M' + f1(G.st(p.t[0])) + ' ' + g.b;
        for(var q = 0; q <= n; q++) sa += 'L' + f1(G.st(tb.t[q])) + ' ' + f1(G.ss(tb.sp[q]));
        var spd = Math.hypot(A.vx, A.vy);
        sa += 'L' + f1(G.st(td)) + ' ' + f1(G.ss(spd)) + 'L' + f1(G.st(td)) + ' ' + g.b + 'Z';
        at(E.sarea, { d: td > p.t[0] + 1e-9 ? sa : '' });
        at(E.scur, { x1: G.st(td), x2: G.st(td), y1: g.t, y2: G.axisY });
        at(E.sdot, { cx: G.st(td), cy: G.ss(spd), r: 5 });
        boxes.push([G.st(td) - 6, G.ss(spd) - 6, G.st(td) + 6, G.ss(spd) + 6]);
      }
      // words on the picture: v (and a), the special point reached, the start, the trip meter
      if(hasV) put('nv', 'is-v', 'v', [[px + vx + (vx >= 0 ? 8 : -8), py + vy + 4, vx >= 0 ? 'start' : 'end'], [px + vx, py + vy + (vy > 0 ? fs + 8 : -8)]], fs);
      if(hasA) put('na', 'is-a', 'a', [[px + axp + (axp >= 0 ? 8 : -8), py + ayp + 4, axp >= 0 ? 'start' : 'end'], [px + axp, py + ayp + (ayp > 0 ? fs + 8 : -8)]], fs);
      var nm = { vert: 'vertical tangent', horiz: 'horizontal tangent', stop: 'stop' }[An.state];
      var around = function(){ var o = G.phone ? 26 : 32; return [[px, py - o - 4], [px, py + o + fs], [px + o, py + 4, 'start'], [px - o, py + 4, 'end'], [px + o, py - o, 'start'], [px - o, py - o, 'end'], [px + o, py + o + fs, 'start'], [px - o, py + o + fs, 'end'], [px, py - 2 * o], [px, py + 2 * o + fs], [px + 2 * o, py + 4, 'start'], [px - 2 * o, py + 4, 'end']]; };
      if(vel && nm) put('spec', 'is-spec', nm, around(), fs);
      if(!vel) put('trip', 'is-trip', 'trip ' + nv(An.dp), around(), fs);
      var s0 = [G.sx(tb.x[0]), G.sy(tb.y[0])];
      put('start', 'is-start', p.mode === 'v' ? 'start (' + p.x0 + ', ' + p.y0 + ')' : 'start', [[s0[0], s0[1] + fs + 8], [s0[0], s0[1] - 10], [s0[0] + 10, s0[1] + 4, 'start'], [s0[0] - 10, s0[1] + 4, 'end']], fs);
      Ht.place();
      words(An);
    }

    /* ---------------------------------------------------- the cause line */
    function partsOf(A){
      var tt = { t: 't = ' + nv(A.t), role: 'ink' }, comp = { t: 'x′ = ' + nv(A.xp) + ', y′ = ' + nv(A.yp), role: 'v', say: 'x prime = ' + nv(A.xp) + ', y prime = ' + nv(A.yp) }, sp = { t: 'speed ' + nv(A.speed), role: 'sp' };
      if(st.tab === 'dist') return [tt, { t: 'area under speed = ' + nv(A.dp), role: 'area' }, { t: 'distance flown ' + nv(A.dp), role: 'dist' }, { t: 'straight line ' + nv(A.dispP), role: 'ink', say: 'straight line from the start ' + nv(A.dispP) }];
      var mid = A.state === 'stop' ? { t: 'stopped: no slope', role: 'tan' } : A.state === 'slow' ? { t: 'nearly stopped', role: 'tan' } : A.state === 'vert' ? { t: 'vertical: no slope', role: 'tan', say: 'vertical tangent: no slope' } :
        A.state === 'steep' ? { t: 'nearly vertical', role: 'tan', say: 'x prime near 0: nearly vertical' } : A.state === 'horiz' ? { t: 'dy/dx = 0: horizontal', role: 'tan', say: 'slope 0: horizontal tangent' } : { t: 'dy/dx = ' + nv(A.slope), role: 'tan', say: 'slope d y d x = ' + nv(A.slope) };
      return [tt, comp, mid, sp];
    }
    function partsText(parts){ return parts.map(function(x, i){ return (i ? ', then ' : '') + (x.say || x.t); }).join('') + (parts.length ? '.' : ''); }
    function words(A){
      cause.set(partsOf(A));
      svg.setAttribute('aria-label', (pa().wheel ? 'A pebble in a rolling tyre' : 'A drone over a park') + ' at (' + nv(A.x) + ', ' + nv(A.y) + '). ' + cause.text());
      refLater();
    }

    /* ---------------------------------------------------- the time knob (main control) and the drone */
    var htO = { key: KEY, label: 'Time t: drag along the time axis', value: 0, min: 0, max: 1, step: 0.05, hint: 'Drag', chip: false,
      at: function(v){ return G ? [G.st(v), G.axisY] : null; },
      pick: function(px){ if(!G) return null; var p = pa(), t = clamp(G.it(px), p.t[0], p.t[1]), s = specialAt(t, 7 / (G.R - G.L) * (p.t[1] - p.t[0])); return s ? s.t : snapT(t); },
      keys: function(v, k, big){
        var p = pa(), s = big ? 0.5 : 0.05, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + 0.5 : k === 'PageDown' ? v - 0.5 : k === 'Home' ? p.t[0] : k === 'End' ? p.t[1] : null;
        if(to == null) return null;
        // Home and End land on the ends themselves (2π, not 6.28: review 2026-12-23)
        if(k === 'Home' || k === 'End') return to;
        to = clamp(Math.round(to * 100) / 100, p.t[0], p.t[1]);
        // a vertical or horizontal tangent or a stop on the way is a stop (tab 1)
        if(st.tab === 'vel' && k !== 'Home' && k !== 'End'){ var on = info().stops.filter(function(z){ return (z.t > v + 1e-6 && z.t < to - 1e-6) || (z.t < v - 1e-6 && z.t > to + 1e-6); }); if(on.length) to = to > v ? on[0].t : on[on.length - 1].t; }
        return to;
      },
      valuetext: function(v){ var t = snapT(v); return partsText(partsOf(moment(t))); },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.fresh = false; st.dirT = v >= st.t ? 1 : -1; st.t = v; glide(v); tourDid('drag'); } };
    var Ht = K.handle(layer, htO);
    function glide(v){
      if(Ht.dragging() || K.reduced()){ tw = null; st.td = v; draw(); return; }
      var p = pa(); tw = { from: st.td, to: v, t0: performance.now(), dur: Math.min(440, 140 + Math.abs(v - st.td) / (p.t[1] - p.t[0]) * 700) }; if(!raf) raf = requestAnimationFrame(step);
    }
    function step(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur); st.td = tw.from + (tw.to - tw.from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if(u >= 1){ st.td = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(step); }
    /* A press on the drone flies it by hand: the nearest point on its current pass (it walks along the path from the
       time it is at, so where the path crosses itself it never jumps to the other pass). A press on the time axis or
       the speed graph brings the knob there. */
    var droneDrag = null;
    scene.addEventListener('pointerdown', function(e){
      if(e.target.closest('.tk2-handle, .tk2-knob, button, .tk2-cue') || !G) return;
      var r = scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, A = PM.posAt(pa(), st.td), dx = x - G.sx(A[0]), dy = y - G.sy(A[1]);
      userActs();
      if(Math.hypot(dx, dy) < 30){ player.stop(); tw = null; st.fresh = false; droneDrag = { id: e.pointerId }; try{ scene.setPointerCapture(e.pointerId); }catch(z){} scene.classList.add('is-ddrag'); e.preventDefault(); tourDid('drone'); return; }
      if(y > G.map.y1) Ht.grab(e);
    });
    scene.addEventListener('pointermove', function(e){
      if(!droneDrag || e.pointerId !== droneDrag.id) return;
      var r = scene.getBoundingClientRect(), X0 = G.ix(e.clientX - r.left), Y0 = G.iy(e.clientY - r.top), p = pa(), tb = info().tb, n = tb.t.length - 1, i = Math.round((st.td - p.t[0]) / (p.t[1] - p.t[0]) * n);
      var d = function(j){ return Math.hypot(tb.x[j] - X0, tb.y[j] - Y0); }, moved = true, guard = 0;
      while(moved && guard++ < n){
        moved = false;
        var f = st.dirT > 0 ? 1 : -1, a1 = i + f, b1 = i - f;
        if(a1 >= 0 && a1 <= n && d(a1) < d(i) - 1e-12){ i = a1; moved = true; }
        else if(b1 >= 0 && b1 <= n && d(b1) < d(i) - 1e-12){ i = b1; moved = true; st.dirT = -st.dirT; }
      }
      var t = snapT(tb.t[i]); st.t = t; st.td = t; Ht.value(t); draw();
    });
    function droneUp(e){ if(droneDrag && e.pointerId === droneDrag.id){ droneDrag = null; scene.classList.remove('is-ddrag'); } }
    scene.addEventListener('pointerup', droneUp); scene.addEventListener('pointercancel', droneUp);

    /* ---------------------------------------------------- Fly */
    function runSet(v){ var p = pa(), t = p.t[0] + clamp(v, 0, 1) * (p.t[1] - p.t[0]); if(v >= 1) t = p.t[1]; st.dirT = 1; st.td = t; st.t = t; Ht.value(t); draw(); }
    function runStart(){ userActs(); tourDid('fly'); tw = null; if(st.fresh){ st.fresh = false; var p = pa(); st.td = st.t = p.t[0]; Ht.value(p.t[0]); draw(); } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function runEnd(){
      var p = pa(); st.td = st.t = p.t[1]; Ht.value(p.t[1]); draw();
      cause.take(st.tab === 'vel' ? 'The velocity ⟨x′, y′⟩ points along the path: its length is the speed and its slope is dy/dx.' : 'Distance is ∫ speed dt, not the change in position: here ' + nv(rnd(info().D, 2)) + ' flown, ' + nv(moment(p.t[1]).dispP) + ' in a straight line.');
      say(cause.el.textContent);
    }

    /* ---------------------------------------------------- tabs, paths, layout */
    function purpose(){ head.purpose(st.tab === 'vel' ? 'The velocity arrow points along the path.' : 'Area under the speed graph = distance.'); }
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); tw = null; st.tab = v; aBtn.hidden = v !== 'vel';
      stage.setAttribute('data-tab', v); purpose(); load(st.id, true, true); player.paint();
    }
    function load(id, anim, keepT){
      st.id = id; storeSet('apcalcbc_parametric-motion_path', id); pick.value = id;
      var p = pa();
      if(!keepT){ st.t = st.td = snapT(p.t[0] + 0.3 * (p.t[1] - p.t[0])); st.fresh = true; st.dirT = 1; }
      htO.min = p.t[0]; htO.max = p.t[1]; Ht.knob.setAttribute('aria-valuemin', String(+p.t[0].toFixed(4))); Ht.knob.setAttribute('aria-valuemax', String(+p.t[1].toFixed(4)));
      Ht.value(st.t);
      layout(true);
      if(anim && !K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
    pick.addEventListener('change', function(){ userActs(); tourDid('pick'); player.stop(); tw = null; load(pick.value, true); player.paint(); say(pa().name + '. ' + cause.text()); });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack();
      aBtn.style.right = (W - G.map.x1 + 8) + 'px'; aBtn.style.top = (G.map.y0 + 8) + 'px';
      draw();
      refLater();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag the time knob', side: 'above', at: function(){ return G ? [clamp(G.st(st.td), 110, G.W - 110), G.axisY - 26] : [0, 0]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    function tourOf(tab){
      var drag = { id: 'drag', text: tab === 'vel' ? 'Drag the time knob: the drone flies to where it is at that time, its velocity arrow on it.' : 'Drag the time knob on the speed graph\'s axis: the area under the graph fills to that time.', target: function(){ return Ht.knob; } };
      var steps = tab === 'vel' ? [drag, { id: 'drone', text: 'You can also drag the drone itself along its path. The blue arrow is ⟨x′, y′⟩: its two thin legs are x′ across and y′ up or down.', target: function(){ var r = scene.getBoundingClientRect(), A = PM.posAt(pa(), st.td); return G ? { left: r.left + G.sx(A[0]) - 24, top: r.top + G.sy(A[1]) - 24, width: 48, height: 48 } : scene; } }, { id: 'fly', text: 'Fly plays the whole trip and holds at each vertical or horizontal tangent and stop.', target: function(){ return player.el; } }]
        : [drag, { id: 'area', text: 'The shaded area is ∫ speed dt from the start: the trip meter on the drone reads the same number. The thin line is the straight-line distance from the start.', target: function(){ var r = scene.getBoundingClientRect(); return G && G.gr ? { left: r.left + G.gr.l, top: r.top + G.gr.t, width: G.gr.r - G.gr.l, height: G.gr.b - G.gr.t } : scene; } }, { id: 'fly', text: 'Fly plays the whole trip.', target: function(){ return player.el; } }];
      return K.tour({ key: KEY + (tab === 'vel' ? '' : '-dist'), label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { vel: tourOf('vel'), dist: tourOf('dist') }, tour = { active: function(){ return tours.vel.active() || tours.dist.active(); }, stop: function(){ tours.vel.stop(); tours.dist.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" (follows the moment; settles 300 ms after a change) */
    var ref = el2('div', 'ls-sec pm2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var p = pa(), I = info(), t = snapT(st.td), A = moment(t), s = PM.at(p, t), row = function(k, v){ return '<tr><th scope="row">' + k + '</th><td class="r">' + v + '</td></tr>'; };
      var o = '<p class="pm2-howref"><button type="button" class="tk2-how">Show me how</button></p><h3 class="ls-title-l">' + esc(p.name) + '</h3>';
      if(p.mode === 'x') o += '<p>' + html('$x(t) = ' + PM.tx(p.x) + '$, $y(t) = ' + PM.tx(p.y) + '$ for $' + piLab(p.t[0]).replace('π', '\\pi') + ' \\le t \\le ' + piLab(p.t[1]).replace('π', '\\pi') + '$, so $x\'(t) = ' + PM.tx(p.dx) + '$, $y\'(t) = ' + PM.tx(p.dy) + '$.' + (p.wheel ? ' A pebble stuck in a tyre of radius 1 rolling along the road: the cycloid.' : '')) + '</p>';
      else o += '<p>' + html('Velocity given: $x\'(t) = ' + PM.tx(p.dx) + '$, $y\'(t) = ' + PM.tx(p.dy) + '$, starting at $(' + p.x0 + ', ' + p.y0 + ')$ when $t = 0$, so $x(t) = ' + p.x0 + ' + \\int_0^t x\'(s)\\,ds$ and $y(t) = ' + p.y0 + ' + \\int_0^t y\'(s)\\,ds$ (found numerically).') + '</p>';
      o += '<h3 class="ls-h">Now (t = ' + nv(t) + ')</h3><table class="pm2-nums"><tbody>' + row('Position (x, y)', '(' + nv(s.x) + ', ' + nv(s.y) + ')') + row('Velocity ⟨x′, y′⟩', '⟨' + nv(s.vx, 3) + ', ' + nv(s.vy, 3) + '⟩') +
        row('Speed √(x′² + y′²)', nv(s.speed, 3)) + row('Slope dy/dx', isFinite(s.slope) ? nv(s.slope, 3) : 'none (dx/dt = 0)') + row('d²y/dx²', isFinite(s.d2) ? nv(s.d2, 3) : 'none (dx/dt = 0)') + row('Acceleration ⟨x″, y″⟩', '⟨' + nv(s.ax, 3) + ', ' + nv(s.ay, 3) + '⟩') + row('Distance so far, ∫ speed dt', nv(PM.distTo(p, t), 3)) + '</tbody></table>';
      var nm = function(list){ return list.length ? list.map(function(z){ return 't ≈ ' + nv(z); }).join(', ') : 'none'; };
      o += '<h3 class="ls-h">Special points</h3><p>Vertical tangents (x′ = 0, y′ ≠ 0): ' + nm(I.S.vert) + '. Horizontal tangents (y′ = 0, x′ ≠ 0): ' + nm(I.S.horiz) + '. Stops (both 0): ' + nm(I.S.stop) + '.</p>';
      o += '<h3 class="ls-h">How to read it</h3><p>' + html('The velocity vector $\\left\\langle x\'(t), y\'(t) \\right\\rangle$ is drawn on the drone, with its legs: $x\'$ across and $y\'$ up or down. It always points along the path, so the tangent line has slope $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$ (where $\\frac{dx}{dt} \\ne 0$). Its length is the speed, $\\sqrt{(x\')^2 + (y\')^2}$, never $\\left|\\frac{dy}{dx}\\right|$. Adding the speed over time gives the distance travelled, $\\int_a^b \\sqrt{(x\')^2 + (y\')^2}\\,dt$: the area under the speed graph. Arrows are scaled to this path\'s largest speed and acceleration.') + '</p>';
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the time knob: arrows step 0.05 (Shift: 0.5) and stop at each vertical or horizontal tangent and stop; Home and End go to the start and the end.</p>';
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); aBtn.hidden = st.tab !== 'vel'; purpose(); load(st.id, false); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); tw = null; if(st.tab !== 'vel'){ tabs.value('vel'); setTab('vel'); } load(ids[0], true); }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } st.td = st.t; tour.stop(); if(cue.active()) cue.hide(false); droneDrag = null; if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, pa: pa, info: info, moment: moment, snapT: snapT, cause: cause, Ht: Ht, player: player, ids: ids,
        setTab: function(v){ tabs.value(v); setTab(v); }, setPath: function(id){ pick.value = id; pick.dispatchEvent(new Event('change')); }, setA: function(on){ if(!!on !== st.showA) aBtn.click(); },
        at: function(t){ tw = null; st.t = st.td = t; Ht.value(t); draw(); }, settle: function(){ tw = null; st.td = st.t; draw(); } }
    };
  }

  /* ============================================================ test yourself */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    if(W <= 640) return [340, Math.round(Math.max(260, Math.min(420, Hh * 0.6 - 90)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(220, Math.min(300, Hh - 110)))];
    return [w, h];
  }
  /* The plot's ranges with one scale on both axes, so the path keeps its shape. */
  /* On a phone the quiz stage can be much shorter than the plot was drawn for (a step with four long choices
     leaves it 240px): the plot was then shrunk to fit and its numbers fell to 7px. Redraw it to the slot's shape. */
  function fitSlot(box, me, redraw){
    if(!window.ResizeObserver) return;
    new ResizeObserver(function(){
      var svg = box.querySelector('svg');
      if(!svg || (window.innerWidth || 1280) > 640 || !box.closest || !box.closest('.ls-stage')) return;
      var r = svg.getBoundingClientRect(), vb = svg.viewBox && svg.viewBox.baseVal;
      if(!vb || !vb.height || r.width < 120 || r.height < 120) return;
      var h = Math.max(170, Math.min(440, Math.round(340 * r.height / r.width)));
      if(Math.abs(h - vb.height) / vb.height > 0.12){ me.size = [340, h]; redraw(); }
    }).observe(box);
  }
  function figSpec(p, path, size){
    var f = p.fig, sz = size || figSize(560, 380), xs = path.map(function(q){ return q[0]; }), ys = path.map(function(q){ return q[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if(!f.rel){ x0 = Math.min(x0, 0); x1 = Math.max(x1, 0); y0 = Math.min(y0, 0); y1 = Math.max(y1, 0); }
    var pw = sz[0] - 48, ph = sz[1] - 40, wx = Math.max(x1 - x0, 1e-9), wy = Math.max(y1 - y0, 1e-9), ar = (wx / wy) / (pw / ph);
    var label = f.label + ', for t from ' + PM.n(f.a, 2) + ' to ' + PM.n(f.b, 2);
    /* F6: a path far taller than wide (or wider than tall) on equal axes was a sliver (axes to +-60 for a path
       a few units wide): then each axis fits the path on its own. Near the frame's shape, equal axes stay. */
    if(ar > 2.5 || ar < 0.4){
      var px = Math.max(wx * 0.08, 0.25), py = Math.max(wy * 0.08, 0.25);
      return { label: label, width: sz[0], height: sz[1], x: [x0 - px, x1 + px], y: [y0 - py, y1 + py], xLabel: 'x', yLabel: 'y', curves: [], points: [] };
    }
    var pad = Math.max(x1 - x0, y1 - y0, 1) * 0.1; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    var k = Math.min(pw / (x1 - x0), ph / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { label: label, width: sz[0], height: sz[1], x: [cx - pw / 2 / k, cx + pw / 2 / k], y: [cy - ph / 2 / k, cy + ph / 2 / k], xLabel: 'x', yLabel: 'y', curves: [], points: [] };
  }
  function pathSvg(Fr, p, path, hidden){
    if(hidden) return '<g class="pm-fig" aria-hidden="true"><circle class="pm-fmark" cx="' + r1(Fr.sx(path[0][0])) + '" cy="' + r1(Fr.sy(path[0][1])) + '" r="6"/><text class="pm-flab" x="' + r1(Fr.sx(path[0][0]) + 9) + '" y="' + r1(Fr.sy(path[0][1]) - 9) + '" paint-order="stroke">start, t = ' + esc(PM.n(path[0][2], 2)) + '</text></g>';
    var pts = path.map(function(q){ return r1(Fr.sx(q[0])) + ',' + r1(Fr.sy(q[1])); }).join(' '), o = ['<g class="pm-fig" aria-hidden="true"><polyline class="pm-fpath" points="' + pts + '"/>'];
    var N = path.length - 1;
    for(var c = 1; c < 5; c++){
      var j = Math.round(N * (c - 0.5) / 4), a = path[Math.max(0, j - 2)], b = path[Math.min(N, j + 2)], dx = Fr.sx(b[0]) - Fr.sx(a[0]), dy = Fr.sy(b[1]) - Fr.sy(a[1]), L = Math.hypot(dx, dy);
      if(L < 1e-6) continue;
      var ux = dx / L, uy = dy / L, cx = Fr.sx(path[j][0]), cy = Fr.sy(path[j][1]);
      o.push('<path class="pm-fchev" d="M' + r1(cx - ux * 6 - uy * 5) + ' ' + r1(cy - uy * 6 + ux * 5) + 'L' + r1(cx + ux * 4) + ' ' + r1(cy + uy * 4) + 'L' + r1(cx - ux * 6 + uy * 5) + ' ' + r1(cy - uy * 6 - ux * 5) + '"/>');
    }
    o.push('<circle class="pm-fstart" cx="' + r1(Fr.sx(path[0][0])) + '" cy="' + r1(Fr.sy(path[0][1])) + '" r="4"/>');
    if(p.fig.mark != null){
      var m = path.reduce(function(best, q){ return Math.abs(q[2] - p.fig.mark) < Math.abs(best[2] - p.fig.mark) ? q : best; }, path[0]);
      o.push('<circle class="pm-fmark" cx="' + r1(Fr.sx(m[0])) + '" cy="' + r1(Fr.sy(m[1])) + '" r="6"/><text class="pm-flab" x="' + r1(Fr.sx(m[0]) + 9) + '" y="' + r1(Fr.sy(m[1]) - 9) + '" paint-order="stroke">t = ' + esc(p.fig.markLabel || PM.n(p.fig.mark, 2)) + '</text>');
    }
    o.push('</g>');
    return o.join('');
  }
  function pathFigure(box, p){
    var marks = T.tries(), path = PM.figPath(p.fig, 240), me = { marks: marks, path: path, hidden: !!p.fig.hide };
    function redraw(){
      var spec = figSpec(p, path, me.size), svg;
      try{ svg = P.svg(spec); }catch(e){ return; }
      var Fr = P.frame(spec);
      box.innerHTML = '<div class="pm-figwrap">' + svg.replace(/<\/svg>$/, pathSvg(Fr, p, path, me.hidden) + marks.svg(Fr) + '</svg>') + '</div>';
    }
    redraw();
    me.redraw = redraw;
    fitSlot(box, me, redraw);
    return me;
  }
  var METHOD = {
    dxdt: 'Differentiate x(t), then put the time in.', dydt: 'Differentiate y(t), then put the time in.',
    dydx: 'dy/dx = (dy/dt) ÷ (dx/dt): y over x, both derivatives with respect to t.', line: 'Point (x(t), y(t)) and slope dy/dx at that time: y − y₀ = m(x − x₀).',
    vert: 'A vertical tangent needs dx/dt = 0 while dy/dt ≠ 0.', dd: 'Differentiate dy/dx with respect to t (quotient rule or term by term).',
    d2: 'd²y/dx² = [d/dt (dy/dx)] ÷ (dx/dt).', cc: 'Concavity is the sign of d²y/dx².',
    setup: 'Write the integral first: speed for length, the start plus the integral for position.', len: 'Length = ∫ √((x′)² + (y′)²) dt over the interval.',
    vx: 'The x-component of velocity is x′(t).', vy: 'The y-component of velocity is y′(t).', ay: 'The y-component of acceleration is y″(t).',
    dir: 'Left or right: the sign of x′. Up or down: the sign of y′.', xT: 'x(T) = x(start) + ∫ x′(t) dt from the start time to T.', yT: 'y(T) = y(start) + ∫ y′(t) dt from the start time to T.',
    spd: 'Speed = √((x′)² + (y′)²) at that time.', dist: 'Distance traveled = ∫ speed dt over the interval.', yinc: 'y increases where dy/dt > 0.'
  };
  function onTry(fig, s, t, p){
    if(!fig) return false;
    var v = p.values, who = t.ok || t.shown ? 'right' : 'yours', k = s.key, mk = [], last = fig.last || (fig.last = {});
    var val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value, path = fig.path;
    var at = path.reduce(function(best, q){ return Math.abs(q[2] - v.t0) < Math.abs(best[2] - v.t0) ? q : best; }, path[0]);
    if(k === 'dydx' && s.kind === 'num' && isFinite(val) && v.t0 != null) mk.push({ tangent: [at[0], at[1]], slope: val, half: Math.max(1, Math.abs(path[path.length - 1][0] - path[0][0]) / 5), who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope ') + T.numText(val) });
    if(k === 'xT' && isFinite(val)) mk.push({ vline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 'x = ' + T.numText(val) });
    // the path of a position problem shows once its last coordinate is right or shown
    if(k === 'yT' && who === 'right') fig.hidden = false;
    if(k === 'yT' && isFinite(val)) mk.push({ hline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 'y = ' + T.numText(val) });
    if(!mk.length) return false;
    if(who === 'yours') last[k] = mk; else if(last[k]) mk = last[k].concat(mk);
    fig.marks.set(k, mk); fig.redraw();
    return true;
  }
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'parametric-motion', noun: 'drill',
      types: PM.KINDS.map(function(k){ return { value: k, label: PM.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: PM.generate, title: function(p){ return p.title; },
      extra: function(el, p, api){
        var box = document.createElement('div'); box.className = 'pm-figbox'; el.appendChild(box);
        fig = pathFigure(box, p);
        var s = api.area && window.LevlStudio && window.LevlStudio.get && document.getElementById('app').getAttribute('data-studio') ? window.LevlStudio.get() : null;
        if(s) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); }, 0);
      },
      method: function(s){ return METHOD[s.key]; },
      onTry: function(s, t, api){ return onTry(fig, s, t, api.problem); } });
  }
})();
