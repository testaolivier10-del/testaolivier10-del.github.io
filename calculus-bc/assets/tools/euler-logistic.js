/* Euler and logistic, tools v2 (docs/tools-v2-calcbc-euler-logistic-brief.md; the standard: docs/tools-v2-standard.md). On
   the shared kit (assets/course/tool-kit2.js) through AB's course adapter ApCalcTools.studioKit2 (BC runs AB's runtime).
   OWNED BY THIS TOOL ONLY. Model: ApCalcMath.eulerLogistic (calculus-bc/assets/tools/math/euler-logistic.js).

   EXPLORE (free play, nothing graded, no side panel), two tabs:
   1. Euler's method: the slope field as current streaks on a river, the true solution through the start (the leaf's
      path) and the Euler steps as straight legs, each following the slope where it starts for one step Δx; the steps
      knob (1, 2, 4, 8, 16) and the starting point (a quiet knob). The first leg shows its run and rise. Beside (or
      under) the river the Euler table, the very numbers the legs are drawn from: x, y, dy/dx, Δy, a row per leg as
      it is drawn. The cause line: the end value, the gap to the true value, and over or under from the concavity
      (claimed only when the second derivative keeps one sign on the steps taken and on the true solution).
   2. Logistic growth: a pond whose fish count is P(t) (one fish per L/40), P against t with L and L/2 drawn, and the
      rate dP/dt against P as an arch whose top is at L/2; the time knob on the graph's foot; "Take the steps" (Run).
   "?" holds the whole table, the end values for every number of steps, and how to read them.

   TEST YOURSELF (unchanged frame): ApCalcTools.drill over four kinds (euler, model, overunder, logistic); records
   euler-logistic:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot;
  if(!T || !M || !M.eulerLogistic || !P) return;
  var S = M.eulerLogistic, esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function tex(s, o){ return window.ApCalcTex ? window.ApCalcTex.render(s, o || {}) : esc(s); }
  function html(s){ return window.ApCalcTex ? window.ApCalcTex.html(s) : esc(s); }
  function plainTex(s){ return window.ApCalcTex ? window.ApCalcTex.text(s) : s; }
  function r2(v){ return Math.round(v * 100) / 100; }
  function clean(v, d){ return String(+(+v).toFixed(d == null ? 2 : d)).replace('-', '−'); }
  function n3(v){ return clean(v, 3); }
  var uid = 0;
  function pathOf(pts, F){
    var out = '', pen = false;
    pts.forEach(function(p){
      if(!isFinite(p[1])){ pen = false; return; }
      out += (pen ? 'L' : 'M') + r2(F.sx(p[0])) + ' ' + r2(F.sy(p[1])); pen = true;
    });
    return out;
  }
  function sampleFn(fn, a, b, view, n){
    var pts = [], span = view.y[1] - view.y[0];
    for(var i = 0; i <= (n || 240); i++){ var x = a + (b - a) * i / (n || 240), y = fn(x); pts.push([x, isFinite(y) && y > view.y[0] - span && y < view.y[1] + span ? y : NaN]); }
    return pts;
  }
  /* A field as SVG lines: every segment the same length on screen. */
  function fieldSvg(f, view, F, nx, ny){
    var out = [], kx = (F.sx(view.x[1]) - F.sx(view.x[0])) / (view.x[1] - view.x[0]), ky = (F.sy(view.y[0]) - F.sy(view.y[1])) / (view.y[1] - view.y[0]);
    var gx = (view.x[1] - view.x[0]) / nx, gy = (view.y[1] - view.y[0]) / (ny || nx), half = 0.36 * Math.min(gx * kx, gy * ky);
    for(var i = 0; i < nx; i++) for(var j = 0; j < (ny || nx); j++){
      var x = view.x[0] + (i + 0.5) * gx, y = view.y[0] + (j + 0.5) * gy, m = f(x, y), cx = F.sx(x), cy = F.sy(y);
      if(!isFinite(m)){ out.push('<line x1="' + r2(cx) + '" y1="' + r2(cy - half) + '" x2="' + r2(cx) + '" y2="' + r2(cy + half) + '"/>'); continue; }
      var vx = 1, vy = m * ky / kx, L = Math.sqrt(vx * vx + vy * vy);
      out.push('<line x1="' + r2(cx - vx / L * half) + '" y1="' + r2(cy + vy / L * half) + '" x2="' + r2(cx + vx / L * half) + '" y2="' + r2(cy - vy / L * half) + '"/>');
    }
    return '<g class="el-field">' + out.join('') + '</g>';
  }
  function clip(F){
    var id = 'elc' + (++uid);
    return { id: id, def: '<defs><clipPath id="' + id + '"><rect x="' + F.pad.l + '" y="' + F.pad.t + '" width="' + (F.w - F.pad.l - F.pad.r) + '" height="' + (F.h - F.pad.t - F.pad.b) + '"/></clipPath></defs>' };
  }
  /* A drag handle on an SVG (pointer + keyboard): the slope-field trainer's,
     here with its own classes. o: { x, y, F, label(x, y), step: [dx, dy],
     axis, onMove(x, y), onEnd, clamp(x, y) -> [x, y] } */
  function handle(svg, o){
    var g = document.createElementNS(NS, 'g'), x = o.x, y = o.y, F = o.F;
    g.setAttribute('class', 'el-handle' + (o.cls ? ' ' + o.cls : ''));
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'slider');
    g.innerHTML = '<circle class="el-hitc" r="22"/><circle class="el-halo" r="17"/><circle class="el-dot" r="' + (o.r || 8) + '"/>';
    svg.appendChild(g);
    function place(){ g.setAttribute('transform', 'translate(' + r2(F.sx(x)) + ' ' + r2(F.sy(y)) + ')'); var t = o.label(x, y); g.setAttribute('aria-valuetext', t); g.setAttribute('aria-label', t); g.setAttribute('aria-valuenow', String(+(o.axis === 'x' ? x : y).toFixed(2))); }
    function set(nx, ny, fire){ var c = o.clamp ? o.clamp(nx, ny) : [nx, ny]; x = c[0]; y = c[1]; place(); if(fire && o.onMove) o.onMove(x, y); }
    var on = false;
    function local(e){ var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var m = svg.getScreenCTM(); var p = m ? pt.matrixTransform(m.inverse()) : pt; return [F.ix(p.x), F.iy(p.y)]; }
    g.addEventListener('pointerdown', function(e){ on = true; try{ g.setPointerCapture(e.pointerId); }catch(err){} g.classList.add('is-drag'); e.preventDefault(); e.stopPropagation(); if(o.onStart) o.onStart(); });
    g.addEventListener('pointermove', function(e){ if(!on) return; var p = local(e); set(o.axis === 'y' ? x : p[0], o.axis === 'x' ? y : p[1], true); });
    function up(){ if(!on) return; on = false; g.classList.remove('is-drag'); if(o.onEnd) o.onEnd(x, y); }
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', function(e){
      var k = e.key, f = e.shiftKey ? 5 : 1, nx = x, ny = y;
      if(k === 'ArrowUp' && o.axis !== 'x') ny += o.step[1] * f; else if(k === 'ArrowDown' && o.axis !== 'x') ny -= o.step[1] * f;
      else if(k === 'ArrowRight' && o.axis !== 'y') nx += o.step[0] * f; else if(k === 'ArrowLeft' && o.axis !== 'y') nx -= o.step[0] * f;
      else if(k === 'ArrowUp' && o.axis === 'x') nx += o.step[0] * f; else if(k === 'ArrowDown' && o.axis === 'x') nx -= o.step[0] * f;
      else return;
      e.preventDefault(); if(o.onStart) o.onStart(); set(nx, ny, true); if(o.onEnd) o.onEnd(x, y);
    });
    place();
    return { el: g, set: set, get: function(){ return [x, y]; }, rebind: function(s2, F2){ var had = document.activeElement === g; svg = s2; F = F2; svg.appendChild(g); place(); if(had) g.focus(); } };
  }

  T.mount('euler-logistic', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'euler-logistic', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcBCEuler = ex._t; },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  var SPAN = { 'x+y': 1.5, 'y': 2, 'x-y': 3, 'xy': 1.5, '-x/y': 1.5 };
  var CHIP = { 'x+y': 'x + y', 'y': 'y', 'x-y': 'x − y', 'xy': 'xy', '-x/y': '−x / y' };
  /* ============================================================ explore (tools v2) */
  var uid2 = 0;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-9) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 3 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 3 : d).replace('-', '−'); }
  /* a value as printed: up to 4 decimals, trailing zeros dropped (Euler's values are exact decimals) */
  function dv(v){ var s = String(+(+v).toFixed(4)); return s.replace('-', '−'); }
  // Δx and x exactly (16 steps make Δx = 0.09375): the Δy in the table is worked with this Δx (review 2026-12-23)
  function dx5(v){ var s = String(+(+v).toFixed(5)); return s.replace('-', '−'); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  var STEPS = [1, 2, 4, 8, 16], SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function subn(n){ return String(n).split('').map(function(c){ return SUBD[+c]; }).join(''); }
  var LOGI = [
    { id: 'small', name: 'Start small', k: 0.8, L: 1000, P0: 50, T: 12 },
    { id: 'half', name: 'Start near half of L', k: 0.8, L: 1000, P0: 400, T: 8 },
    { id: 'above', name: 'Start above L', k: 0.8, L: 1000, P0: 1600, T: 8 },
    { id: 'slow', name: 'Slower growth (k = 0.4)', k: 0.4, L: 1000, P0: 50, T: 20 },
    { id: 'pond', name: 'A smaller pond (L = 600)', k: 0.8, L: 600, P0: 30, T: 12 }
  ];
  function logiById(id){ return LOGI.filter(function(q){ return q.id === id; })[0] || LOGI[0]; }
  function fishPos(n){ var out = [], s = 7; function rr(){ s = (s * 16807) % 2147483647; return s / 2147483647; } while(out.length < n){ var a = rr() * 2 - 1, b = rr() * 2 - 1; if(a * a + b * b < 0.82) out.push([a, b * 0.78, rr() < 0.5 ? 1 : -1]); } return out; }
  var FISH = fishPos(70);

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'el2-' + (++uid2), KEY = 'apcalcbc-euler-logistic';
    var st = { tab: 'euler', did: 'x+y', si: 2, siOld: 2, u: 1, x0: 0, y0: 1, prog: 99, lid: 'small', t: 3, td: 3, mode: 'explore' };
    try{ var sv0 = JSON.parse(storeGet('apcalcbc_euler-logistic_pick') || 'null'); if(sv0){ if(S.GALLERY.some(function(d){ return d.id === sv0.d; })) st.did = sv0.d; if(LOGI.some(function(q){ return q.id === sv0.l; })) st.lid = sv0.l; } }catch(e){}
    function D(){ return S.de(st.did); }
    function LG(){ return logiById(st.lid); }
    function save(){ storeSet('apcalcbc_euler-logistic_pick', JSON.stringify({ d: st.did, l: st.lid })); }
    var G = null, E = {}, LB = {}, boxes = [], raf = 0, lastWH = '', statics = [];
    var stage = el2('div', 'el2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: [{ value: 'euler', label: 'Euler\'s method', short: 'Euler' }, { value: 'logi', label: 'Logistic growth', short: 'Logistic' }], onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'el2-pick'), pick = el2('select', 'el2-sel'), pickK = el2('span', 'el2-pick-k');
    pickWrap.appendChild(pickK); pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'el2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="el2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs><clipPath id="' + nid + '-clip"><rect class="el2-cliprect" x="0" y="0" width="10" height="10"/></clipPath>' +
      '<linearGradient id="' + nid + '-river" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="el2s-r0"/><stop offset="1" class="el2s-r1"/></linearGradient>' +
      '<radialGradient id="' + nid + '-pond" cx="50%" cy="45%" r="60%"><stop offset="0" class="el2s-p0"/><stop offset="1" class="el2s-p1"/></radialGradient></defs><g class="el2-back"></g><g class="el2-dyn"></g><g class="el2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.el2-back'), gD = svg.querySelector('.el2-dyn'), gT = svg.querySelector('.el2-labs'), clipR = svg.querySelector('.el2-cliprect');
    var layer = K.layer(scene);
    var lines = el2('div', 'el2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return st.tab === 'euler' ? 1 / Math.max(1.6, STEPS[st.si] * 0.35) : 1 / 7; }, labels: { play: 'Take the steps', pause: 'Pause', again: 'Take them again', rest: 'To the end', next: 'Next step' },
      get: function(){ return st.tab === 'euler' ? Math.min(1, st.prog / STEPS[st.si]) : st.td / LG().T; }, set: function(v){ runSet(v); }, before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm'); lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- Euler's numbers (the table is the drawing) */
    function span(){ return SPAN[st.did] || 1.5; }
    /* Euler's steps as the table prints them: every value to four decimal places, and the next step worked from the
       printed values (so each printed y is the printed y before it plus the printed Δy, and the legs are drawn from
       those same numbers). */
    function run(si){ var n = STEPS[si], h = span() / n, f = D().f, rows = [], x = st.x0, y = st.y0; for(var i = 0; i <= n; i++){ var m = rnd(f(x, y), 4), dy = rnd(m * h, 4); rows.push({ x: x, y: y, m: m, dy: dy }); y = rnd(y + dy, 4); x = rnd(st.x0 + (i + 1) * h, 6); } return { n: n, h: h, rows: rows }; }
    function trueY(x){ var d = D(), ex = d.exact(st.x0, st.y0); return x >= ex.lo && x <= ex.hi ? ex.fn(x) : NaN; }
    function verdict(R){
      var d = D(), last = R.rows[R.n], yt = trueY(last.x), yE = rnd(last.y, 4), yT = rnd(yt, 3), gap = rnd(yT - yE, 3), sg = [], i;
      for(i = 0; i < R.n; i++) sg.push(Math.sign(d.f2(R.rows[i].x, R.rows[i].y)));
      for(i = 0; i <= 40; i++){ var xx = st.x0 + span() * i / 40, yy = trueY(xx); if(isFinite(yy)) sg.push(Math.sign(d.f2(xx, yy))); }
      var up = sg.every(function(s){ return s > 0; }), dn = sg.every(function(s){ return s < 0; });
      return { yE: yE, yT: yT, gap: gap, up: up, dn: dn, ok: isFinite(yt), xEnd: last.x };
    }
    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, fs = phone ? 12 : 13;
      G = { W: W, H: H, phone: phone, fs: fs };
      if(st.tab === 'euler'){
        var side = W >= 900, tw = side ? Math.min(330, Math.round(W * 0.3)) : 0;
        var gr = { l: phone ? 36 : 50, r: W - (side ? tw + 30 : (phone ? 12 : 22)), t: phone ? 16 : 20, b: side ? H - 76 : H - (phone ? 214 : 222) };
        G.gr = gr; G.trackY = side ? gr.b + 46 : gr.b + 44; G.side = side;
        G.tab = side ? { l: gr.r + 22, r: W - 14, t: gr.t, b: H - 20 } : { l: 10, r: W - 10, t: G.trackY + 30, b: H - 8 };
        var v = D().view;
        G.sx = function(x){ return gr.l + (x - v.x[0]) / (v.x[1] - v.x[0]) * (gr.r - gr.l); };
        G.sy = function(y){ return gr.b - (y - v.y[0]) / (v.y[1] - v.y[0]) * (gr.b - gr.t); };
        G.ix = function(px){ return v.x[0] + (px - gr.l) / (gr.r - gr.l) * (v.x[1] - v.x[0]); };
        G.iy = function(py){ return v.y[0] + (gr.b - py) / (gr.b - gr.t) * (v.y[1] - v.y[0]); };
        return;
      }
      var Lg = LG(), wide = W >= 820;
      G.pond = wide ? { cx: W * 0.25, cy: H * 0.42, rx: W * 0.21, ry: H * 0.3 } : { cx: W / 2, cy: phone ? 108 : 120, rx: W * 0.44, ry: phone ? 84 : 96 };
      var gx = wide ? W * 0.52 : (phone ? 44 : 56), gw = W - gx - 28;
      var top2 = wide ? 26 : G.pond.cy + G.pond.ry + 34;
      var avail = H - top2 - (wide ? 30 : 40), hP = Math.round(avail * 0.56);
      G.gP = { l: gx, r: gx + gw, t: top2, b: top2 + hP };
      G.gR = { l: gx, r: gx + gw, t: G.gP.b + (wide ? 54 : 46), b: H - (wide ? 34 : 30) };
      var Pmax = Math.max(Lg.L, Lg.P0) * 1.12;
      G.Pmax = Pmax;
      G.tx = function(t){ return G.gP.l + t / Lg.T * (G.gP.r - G.gP.l); };
      G.Py = function(P){ return G.gP.b - P / Pmax * (G.gP.b - G.gP.t); };
      var rmax = Lg.k * Lg.L / 4, rmin = Math.min(0, Lg.k * Pmax * (1 - Pmax / Lg.L));
      G.rmax = rmax; G.rmin = rmin;
      G.Rx = function(P){ return G.gR.l + P / Pmax * (G.gR.r - G.gR.l); };
      G.Ry = function(r){ return G.gR.b - (r - rmin) / (rmax * 1.15 - rmin) * (G.gR.b - G.gR.t); };
    }
    function niceStep(span0, n){ var raw = span0 / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      px = px || G.fs;
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'el2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - px - 1.5, x0 + w, c[1] + Math.ceil(px * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    function stepX(i){ var g = G.gr, a = g.l + 14, b = Math.min(g.r - 14, a + 320); return a + i / 4 * (b - a); }

    /* ---------------------------------------------------- Euler: the river, the leaf, the boat's legs, the table */
    function drawEulerBack(){
      var g = G.gr, d = D(), v = d.view, o = [];
      o.push('<rect class="el2-river" x="' + (g.l - 6) + '" y="' + (g.t - 6) + '" width="' + (g.r - g.l + 12) + '" height="' + (g.b - g.t + 12) + '" rx="10" fill="url(#' + nid + '-river)"/>');
      o.push('<line class="el2-groove" x1="' + f1(stepX(0)) + '" x2="' + f1(stepX(4)) + '" y1="' + G.trackY + '" y2="' + G.trackY + '"/>');
      o.push('<rect class="el2-card" x="' + G.tab.l + '" y="' + G.tab.t + '" width="' + (G.tab.r - G.tab.l) + '" height="' + (G.tab.b - G.tab.t) + '" rx="10"/>');
      gBack.innerHTML = o.join('');
      at(clipR, { x: g.l - 4, y: g.t - 4, width: g.r - g.l + 8, height: g.b - g.t + 8 });
      part('grid', 'g', 'el2-grid'); part('field', 'g', 'el2-field'); part('leaf', 'path', 'el2-leaf'); part('legs', 'g', 'el2-legs'); part('runrise', 'g', 'el2-rr'); part('dots', 'g', 'el2-dots'); part('gapl', 'path', 'el2-gap'); part('table', 'g', 'el2-table');
      ['field', 'leaf', 'legs'].forEach(function(k){ E[k].setAttribute('clip-path', 'url(#' + nid + '-clip)'); });
      // grid and the slope field as current streaks (one short line per grid point, along the slope)
      var gl = '', xs = niceStep(v.x[1] - v.x[0], G.phone ? 4 : 8), ys = niceStep(v.y[1] - v.y[0], 6), fl = ''; statics = [];
      for(var x = Math.ceil(v.x[0] / xs) * xs; x <= v.x[1] + 1e-9; x += xs){ var X = G.sx(x); gl += '<line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + g.t + '" y2="' + g.b + '"/>'; statics.push(['x' + x.toFixed(2), nv(x, xs < 1 ? 1 : 0).replace(/\.0$/, ''), X, g.b + G.fs + 6, 'middle', 'el2-tick']); }
      for(var y = Math.ceil(v.y[0] / ys) * ys; y <= v.y[1] + 1e-9; y += ys){ var Y = G.sy(y); gl += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'; statics.push(['y' + y.toFixed(2), nv(y, ys < 1 ? 1 : 0).replace(/\.0$/, ''), g.l - 6, Y + 4, 'end', 'el2-tick']); }
      E.grid.innerHTML = gl;
      var nx = G.phone ? 13 : 22, ny = G.phone ? 11 : 16, kx = (g.r - g.l) / (v.x[1] - v.x[0]), ky = (g.b - g.t) / (v.y[1] - v.y[0]), len = Math.min((g.r - g.l) / nx, (g.b - g.t) / ny) * 0.36;
      for(var i = 0; i <= nx; i++) for(var j = 0; j <= ny; j++){ var xx = v.x[0] + (v.x[1] - v.x[0]) * (i + 0.5) / (nx + 1), yy = v.y[0] + (v.y[1] - v.y[0]) * (j + 0.5) / (ny + 1), m = d.f(xx, yy); if(!isFinite(m)) continue; var dx = kx, dy = -m * ky, L = Math.hypot(dx, dy), ux = dx / L * len, uy = dy / L * len, cx = G.sx(xx), cy = G.sy(yy); fl += 'M' + f1(cx - ux) + ' ' + f1(cy - uy) + 'L' + f1(cx + ux) + ' ' + f1(cy + uy); }
      E.field.innerHTML = '<path d="' + fl + '"/>';
      [0, 1, 2, 3, 4].forEach(function(k){ statics.push(['s' + k, String(STEPS[k]), stepX(k), G.trackY + G.fs + 16, 'middle', 'el2-tick']); });
      statics.push(['sk', 'steps', stepX(4) + 14, G.trackY + 5, 'start', 'el2-axl']);
    }
    function legsOf(R, prog){ var out = [], n = R.n; for(var i = 0; i < n; i++){ var a = R.rows[i], b = R.rows[i + 1], p = clamp(prog - i, 0, 1); if(p <= 0) break; out.push({ i: i, a: a, b: { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p }, full: p >= 1 }); } return out; }
    function drawEuler(){
      var g = G.gr, d = D(), Rn = run(st.si), Ro = run(st.siOld), u = st.u, prog = st.prog;
      boxes = [[G.tab.l, G.tab.t, G.tab.r, G.tab.b]]; for(var k0 in LB) LB[k0].style.display = 'none';
      // the leaf's path: the true solution from the start
      var ex = d.exact(st.x0, st.y0), lp = '', pen = false, x1 = st.x0 + span();
      for(var i = 0; i <= 240; i++){ var x = st.x0 + (x1 - st.x0) * i / 240, y = ex.fn(x); if(!isFinite(y)){ pen = false; continue; } lp += (pen ? 'L' : 'M') + f1(G.sx(x)) + ' ' + f1(G.sy(y)); pen = true; }
      at(E.leaf, { d: lp });
      // the boat's legs: the new polygon fades in over the old when the steps change
      var html = '', rr = '', dots = '';
      function poly(R, pr, cls, op){ var L = legsOf(R, pr), s = ''; L.forEach(function(q){ s += '<line class="el2-leg ' + cls + '" x1="' + f1(G.sx(q.a.x)) + '" y1="' + f1(G.sy(q.a.y)) + '" x2="' + f1(G.sx(q.b.x)) + '" y2="' + f1(G.sy(q.b.y)) + '" style="opacity:' + op.toFixed(2) + '"/>'; }); return { s: s, L: L }; }
      if(u < 1) html += poly(Ro, 99, 'is-old', 1 - u).s;
      var P = poly(Rn, prog, 'is-new', u < 1 ? u : 1); html += P.s;
      E.legs.innerHTML = html;
      // the first leg's run and rise (labels only on the first leg)
      var L0 = P.L[0];
      if(L0 && L0.full && u >= 1){ var ax = G.sx(L0.a.x), ay = G.sy(L0.a.y), bx = G.sx(L0.b.x), by = G.sy(L0.b.y); rr = '<path d="M' + f1(ax) + ' ' + f1(ay) + 'H' + f1(bx) + 'V' + f1(by) + '"/>'; E.rrNow = [ax, ay, bx, by]; } else E.rrNow = null;
      E.runrise.innerHTML = rr;
      P.L.forEach(function(q){ if(q.full) dots += '<circle cx="' + f1(G.sx(q.b.x)) + '" cy="' + f1(G.sy(q.b.y)) + '" r="' + (Rn.n > 8 ? 2.6 : 4) + '"/>'; });
      dots += '<circle class="is-start" cx="' + f1(G.sx(st.x0)) + '" cy="' + f1(G.sy(st.y0)) + '" r="5"/>';
      E.dots.innerHTML = dots;
      var done = prog >= Rn.n && u >= 1, V = verdict(Rn);
      // the gap at the end, between the boat and the leaf
      if(done && V.ok){ var xe = G.sx(V.xEnd); at(E.gapl, { d: 'M' + f1(xe + 6) + ' ' + f1(G.sy(Rn.rows[Rn.n].y)) + 'h6V' + f1(G.sy(trueY(V.xEnd))) + 'h-6' }); } else at(E.gapl, { d: '' });
      // knob boxes, then words
      boxes.push([stepX(st.si) - 18, G.trackY - 18, stepX(st.si) + 18, G.trackY + 18], [G.sx(st.x0) - 16, G.sy(st.y0) - 16, G.sx(st.x0) + 16, G.sy(st.y0) + 16]);
      statics.forEach(function(s){ put(s[0], s[5], s[1], [[s[2], s[3], s[4]]]); });
      if(E.rrNow){ var q = E.rrNow; put('run', 'is-run', 'Δx = ' + dx5(Rn.h), [[(q[0] + q[2]) / 2, Math.max(q[1], q[3]) + G.fs + 6], [(q[0] + q[2]) / 2, q[1] - 8], [(q[0] + q[2]) / 2, Math.min(q[1], q[3]) - 8], [q[2] + 8, q[1] + G.fs + 6, 'start']]); put('rise', 'is-rise', 'Δy = ' + dv(Rn.rows[0].dy), [[q[2] + 8, (q[1] + q[3]) / 2 + 4, 'start'], [q[2] - 8, (q[1] + q[3]) / 2 + 4, 'end']]); }
      var lx = G.sx(Math.min(x1 - span() * 0.1, d.view.x[1])), ly = trueY(Math.min(x1 - span() * 0.1, d.view.x[1]));
      if(isFinite(ly)) put('leafn', 'is-leaf', 'true solution', [[lx, G.sy(ly) - 12], [lx, G.sy(ly) + G.fs + 10], [lx - 10, G.sy(ly) - 12, 'end']]);
      put('boatn', 'is-boat', 'Euler steps', [[G.sx(Rn.rows[Math.min(Rn.n, Math.max(1, Math.floor(prog)))].x) + 10, G.sy(Rn.rows[Math.min(Rn.n, Math.max(1, Math.floor(prog)))].y) + G.fs + 10, 'start'], [G.sx(st.x0) + 12, G.sy(st.y0) + G.fs + 12, 'start']]);
      put('de', 'el2-de', 'dy/dx = ' + CHIP[st.did], [[g.l + 8, g.t + G.fs + 4, 'start'], [g.r - 8, g.t + G.fs + 4, 'end']]);
      drawTable(Rn, prog, u);
      Ks.place([stepX(0), G.trackY, stepX(4), G.trackY]); Hs.place();
      words();
    }
    /* The Euler table, the same numbers the legs are drawn from: x, y, dy/dx, Δy = (dy/dx)Δx; a row appears when its
       leg is drawn. Up to 4 steps every row; 8 or 16: the first three, a gap, the last. */
    function drawTable(R, prog, u){
      var T = G.tab, n = R.n, rows = [], fs = G.phone ? 12 : 13, rh = fs + (G.phone ? 9 : 11), cols = ['step', 'x', 'y', 'dy/dx', 'Δy'], W = T.r - T.l, cw = [0.14, 0.2, 0.22, 0.22, 0.22];
      var shown = Math.min(n, Math.floor(prog + 1e-9) + 1); if(u < 1) shown = 0;
      var idx = []; for(var i = 0; i <= n; i++) idx.push(i);
      if(n > 4) idx = [0, 1, 2, -1, n];
      var key = [st.did, st.x0, st.y0, st.si, shown, prog >= n ? 1 : 0, G.W, G.H].join('|');
      boxes.push([T.l, T.t, T.r, T.b]);
      if(key === E.tableKey) return;
      E.tableKey = key;
      var out = '', y = T.t + 22, x = T.l + 10, cx = [];
      var acc = x; cw.forEach(function(c){ cx.push(acc + c * (W - 20) / 2); acc += c * (W - 20); });
      out += '<line class="el2-trule" x1="' + (T.l + 8) + '" x2="' + (T.r - 8) + '" y1="' + (y + 6) + '" y2="' + (y + 6) + '"/>';
      gT.querySelectorAll('.el2-tc').forEach(function(e){ e.remove(); });
      function cell(txt, xx, yy, cls){ var t = sv('text', { 'class': 'el2-tc ' + (cls || ''), x: f1(xx), y: f1(yy), 'text-anchor': 'middle' }, gT); t.style.fontSize = fs + 'px'; t.textContent = txt; }
      cols.forEach(function(c, j){ cell(c, cx[j], y, 'is-h'); });
      y += rh + 2;
      idx.forEach(function(i){
        if(i === -1){ cell('⋮', cx[2], y, 'is-gap'); y += rh; return; }
        var r = R.rows[i], vis = i < shown || (i === n && shown >= n && prog >= n);
        if(!vis){ y += rh; return; }
        var last = i === n;
        cell(String(i), cx[0], y, 'is-i'); cell(dx5(r.x), cx[1], y); cell(dv(r.y), cx[2], y, last ? 'is-end' : '');
        if(!last){ cell(dv(r.m), cx[3], y); cell(dv(r.dy), cx[4], y); }
        y += rh;
      });
      E.table.innerHTML = out;
    }

    /* ---------------------------------------------------- Logistic: the pond, P against t, the rate against P */
    function logi(){ var q = LG(); return S.logistic(q.k, q.L, q.P0); }
    function drawLogiBack(){
      var Lg = LG(), M = logi(), o = [], pd = G.pond, gP = G.gP, gR = G.gR;
      o.push('<ellipse class="el2-bank" cx="' + f1(pd.cx) + '" cy="' + f1(pd.cy + 6) + '" rx="' + f1(pd.rx + 12) + '" ry="' + f1(pd.ry + 12) + '"/>');
      o.push('<ellipse class="el2-water" cx="' + f1(pd.cx) + '" cy="' + f1(pd.cy) + '" rx="' + f1(pd.rx) + '" ry="' + f1(pd.ry) + '" fill="url(#' + nid + '-pond)"/>');
      for(var r = 0; r < 7; r++){ var a = -2.6 + r * 0.35, bx = pd.cx + Math.cos(a) * (pd.rx + 6), by = pd.cy + Math.sin(a) * (pd.ry + 6); o.push('<path class="el2-reed" d="M' + f1(bx) + ' ' + f1(by) + 'q' + (r % 2 ? 3 : -3) + ' -14 ' + (r % 2 ? 1 : -1) + ' -26"/>'); }
      [gP, gR].forEach(function(g){ o.push('<rect class="el2-paper" x="' + (g.l - 6) + '" y="' + (g.t - 6) + '" width="' + (g.r - g.l + 12) + '" height="' + (g.b - g.t + 12) + '" rx="8"/>'); });
      gBack.innerHTML = o.join('');
      part('ggrid', 'g', 'el2-ggrid'); part('Lline', 'line', 'el2-Lline'); part('hline', 'line', 'el2-hline'); part('Pc', 'path', 'el2-pcurve'); part('Ptr', 'path', 'el2-ptrace'); part('Pdot', 'circle', 'el2-pdot');
      part('arch', 'path', 'el2-arch'); part('halfv', 'line', 'el2-hline'); part('Rdot', 'circle', 'el2-rdot'); part('fish', 'g', 'el2-fish'); part('rzero', 'line', 'el2-rzero');
      statics = [];
      var gl = '', ts = niceStep(Lg.T, G.phone ? 4 : 6), ps = niceStep(G.Pmax, 4);
      for(var t = 0; t <= Lg.T + 1e-9; t += ts){ var X = G.tx(t); gl += '<line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + gP.t + '" y2="' + gP.b + '"/>'; statics.push(['t' + t, nv(t, 0), X, gP.b + G.fs + 6, 'middle', 'el2-tick']); }
      for(var P = 0; P <= G.Pmax + 1e-9; P += ps){ var Y = G.Py(P); gl += '<line x1="' + gP.l + '" x2="' + gP.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'; statics.push(['P' + P, String(P), gP.l - 6, Y + 4, 'end', 'el2-tick']); var RX = G.Rx(P); gl += '<line x1="' + f1(RX) + '" x2="' + f1(RX) + '" y1="' + gR.t + '" y2="' + gR.b + '"/>'; statics.push(['RP' + P, String(P), RX, gR.b + G.fs + 6, 'middle', 'el2-tick']); }
      E.ggrid.innerHTML = gl;
      at(E.Lline, { x1: gP.l, x2: gP.r, y1: G.Py(Lg.L), y2: G.Py(Lg.L) }); at(E.hline, { x1: gP.l, x2: gP.r, y1: G.Py(Lg.L / 2), y2: G.Py(Lg.L / 2) });
      var pc = ''; for(var i = 0; i <= 300; i++){ var tt = Lg.T * i / 300; pc += (i ? 'L' : 'M') + f1(G.tx(tt)) + ' ' + f1(G.Py(M.P(tt))); } at(E.Pc, { d: pc });
      var ac = ''; for(i = 0; i <= 200; i++){ var PP = G.Pmax * i / 200; ac += (i ? 'L' : 'M') + f1(G.Rx(PP)) + ' ' + f1(G.Ry(M.rate(PP))); } at(E.arch, { d: ac });
      at(E.halfv, { x1: G.Rx(Lg.L / 2), x2: G.Rx(Lg.L / 2), y1: gR.t, y2: gR.b }); at(E.rzero, { x1: gR.l, x2: gR.r, y1: G.Ry(0), y2: G.Ry(0) });
      statics.push(['tax', 't', gP.r + (G.phone ? 6 : 10), gP.b + G.fs + 6, 'middle', 'el2-axl'], ['Pax', 'P', gR.r + (G.phone ? 6 : 10), gR.b + G.fs + 6, 'middle', 'el2-axl']);
      statics.push(['Pt', 'P(t)', gP.l + 8, gP.t + G.fs + 2, 'start', 'is-p'], ['Rt', 'dP/dt against P', gR.l + 8, gR.t + G.fs + 2, 'start', 'is-r']);
    }
    function Pnow(t){ var M = logi(); return Math.round(M.P(t)); }
    function drawLogi(){
      var Lg = LG(), M = logi(), t = st.td, P = M.P(t), Pp = Math.round(P), gP = G.gP, gR = G.gR, pd = G.pond;
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      var tr = ''; for(var i = 0; i <= 160; i++){ var tt = t * i / 160; tr += (i ? 'L' : 'M') + f1(G.tx(tt)) + ' ' + f1(G.Py(M.P(tt))); } at(E.Ptr, { d: t > 0.001 ? tr : '' });
      at(E.Pdot, { cx: G.tx(t), cy: G.Py(P), r: 6 }); at(E.Rdot, { cx: G.Rx(P), cy: G.Ry(M.rate(P)), r: 6 });
      // the fish: one fish for every L/40 (the count matches P as printed, to the nearest fish)
      var per = Lg.L / 40, n = Math.min(FISH.length, Math.round(Pp / per)), fh = '', sc = G.phone ? 0.8 : 1;
      for(var j = 0; j < n; j++){ var q = FISH[j], fx = pd.cx + q[0] * pd.rx * 0.92, fy = pd.cy + q[1] * pd.ry * 0.92; fh += '<path transform="translate(' + f1(fx) + ' ' + f1(fy) + ') scale(' + (q[2] * sc) + ' ' + sc + ')" d="M-9 0c4-5 11-5 14 0c-3 5-10 5-14 0zM5 0l6-4v8z"/>'; }
      E.fish.innerHTML = fh; E.fishN = n;
      boxes.push([G.tx(st.t) - 18, gP.b - 18, G.tx(st.t) + 18, gP.b + 18]);
      put('fishkey', 'el2-axl', 'each fish drawn = ' + per, [[pd.cx, pd.cy + pd.ry + 26], [pd.cx, pd.cy - pd.ry - 10]]);
      put('Ln', 'is-L', 'carrying capacity L = ' + Lg.L, [[gP.r - 4, G.Py(Lg.L) - 6, 'end'], [gP.r - 4, G.Py(Lg.L) + G.fs + 6, 'end']]);
      put('hn', 'is-h', 'L/2 = ' + Lg.L / 2, [[gP.r - 4, G.Py(Lg.L / 2) - 6, 'end'], [gP.r - 4, G.Py(Lg.L / 2) + G.fs + 6, 'end']]);
      // under the arch of dP/dt, clear of the curve, where there is room (review 2026-12-23: at 390 the curve ran
      // through the label); else above, as before
      var fT = 'fastest at P = ' + Lg.L / 2, fw = textW(fT, G.fs) * 1.05 + 8, xh = G.Rx(Lg.L / 2), slope = G.Rx(1) - G.Rx(0), rateAt = function(x){ var q = (x - G.Rx(0)) / slope; return Lg.k * q * (1 - q / Lg.L); };
      var yUnder = Math.max(G.Ry(rateAt(xh + 6 + fw)), G.Ry(rateAt(xh - 6 - fw))) + G.fs + 6, fc = [];
      if(yUnder < G.Ry(0) - 4) fc.push([xh + 6, yUnder, 'start'], [xh - 6, yUnder, 'end']);
      // or just under the zero line, where the curve is not (it dips below 0 only past L)
      var yBelow = G.Ry(0) + G.fs + 3;
      if(yBelow <= gR.b - 2 && xh + 6 + fw < G.Rx(Lg.L) - 4) fc.push([xh + 6, yBelow, 'start']);
      put('fast', 'is-h', fT, fc.concat([[xh + 6, gR.t + 2 * G.fs + 8, 'start'], [xh - 6, gR.t + 2 * G.fs + 8, 'end']]));
      statics.forEach(function(s){ put(s[0], s[5], s[1], [[s[2], s[3], s[4]]]); });
      Ht.place();
      words();
    }
    var lastT = 0;
    function animate(){ if(!raf) raf = requestAnimationFrame(tick); }
    function tick(now){
      raf = 0; var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016, more = false; lastT = now;
      if(st.u < 1){ st.u = Math.min(1, st.u + dt / 0.35); more = true; }
      if(Math.abs(st.td - st.t) > 1e-4 && !player.playing()){ st.td += (st.t - st.td) * Math.min(1, dt * 10); if(Math.abs(st.td - st.t) < 0.003) st.td = st.t; more = true; }
      draw();
      if(more) raf = requestAnimationFrame(tick); else lastT = 0;
    }
    function draw(){ if(!G) return; if(st.tab === 'euler') drawEuler(); else drawLogi(); }

    /* ---------------------------------------------------- the cause line */
    function partsNow(){
      if(st.tab === 'euler'){
        var R = run(st.si), V = verdict(R), done = st.prog >= R.n;
        var out = [{ t: R.n + ' step' + (R.n > 1 ? 's' : '') + ', Δx = ' + dx5(R.h), role: 'n' }];
        if(!done){ var k = Math.max(0, Math.min(R.n, Math.floor(st.prog))); out.push({ t: 'step ' + k + ': y = ' + dv(R.rows[k].y), role: 'boat' }); return out; }
        out.push({ t: 'y(' + dv(V.xEnd) + ') ≈ ' + dv(V.yE), role: 'boat', say: 'Euler gives ' + dv(V.yE) });
        if(!V.ok) return out;
        var gap = Math.abs(rnd(V.yT - V.yE, 3)), under = V.yT > V.yE;
        out.push({ t: nv(gap, 3) + ' ' + (under ? 'below' : 'above') + ' true ' + nv(V.yT, 3), role: 'leaf', say: nv(gap, 3) + ' ' + (under ? 'below' : 'above') + ' the true value ' + nv(V.yT, 3) });
        out.push({ t: V.up ? 'concave up → under' : V.dn ? 'concave down → over' : (under ? 'under' : 'over') + ', concavity changes', role: under ? 'under' : 'over' });
        return out;
      }
      var Lg = LG(), t = rnd(st.t, 1), Pp = Pnow(t), r = Lg.k * Pp * (1 - Pp / Lg.L), half = Lg.L / 2, word;
      if(Pp > Lg.L) word = 'above L: falling toward ' + Lg.L; else if(Math.abs(Pp - half) <= Lg.L * 0.01) word = 'at L/2 = ' + half + ': fastest growth'; else if(Pp < half) word = 'below L/2: growth speeding up'; else if(Lg.L - Pp <= Lg.L * 0.01) word = 'near L: growth → 0'; else word = 'above L/2: slowing toward ' + Lg.L;
      return [{ t: 't = ' + nv(t, 1), role: 't' }, { t: 'P = ' + Pp, role: 'p' }, { t: 'dP/dt = ' + nv(r, 1), role: 'r', say: 'd P d t = ' + nv(r, 1) }, { t: word, role: 'w' }];
    }
    function words(){ var p = partsNow(); cause.set(p); svg.setAttribute('aria-label', (st.tab === 'euler' ? 'A slope field like a river: Euler steps as straight legs beside the true solution. ' : 'A pond whose fish count is P(t), with P against t and the growth rate against P. ') + cause.text()); refLater(); }

    /* ---------------------------------------------------- controls */
    var Ks = K.drag(layer, { key: KEY, label: 'Number of Euler steps', min: 0, max: 4, step: 1, value: st.si, track: [0, 0, 1, 0], hint: 'Drag', chip: false,
      valuetext: function(v){ var n = STEPS[Math.round(v)]; return n + ' step' + (n > 1 ? 's' : '') + ' of size ' + dx5(span() / n); }, tag: function(v){ var n = STEPS[Math.round(v)]; return n + ' step' + (n > 1 ? 's' : ''); },
      onInput: function(v){ userActs(); tourDid('drag'); player.stop(); var i = Math.round(v); if(i === st.si) return; st.siOld = st.si; st.si = i; st.prog = 99; st.u = K.reduced() ? 1 : 0; animate(); if(K.reduced()) draw(); } });
    var Hs = K.handle(layer, { key: KEY + '-start', label: 'Starting point: drag it', value: 0, min: 0, max: 1, step: 0.5, quiet: true, hint: 'Drag', chip: false,
      at: function(){ return G && st.tab === 'euler' ? [G.sx(st.x0), G.sy(st.y0)] : null; }, dir: function(){ return 0; },
      pick: function(px, py){ if(!G) return null; var d = D(), sn = d.snap, v = d.view; st.x0 = clamp(Math.round(G.ix(px) / sn[0]) * sn[0], v.x[0], v.x[1] - span()); st.y0 = clamp(Math.round(G.iy(py) / sn[1]) * sn[1], v.y[0] + 0.5, v.y[1] - 0.5); if(st.did === '-x/y' && Math.abs(st.y0) < 0.5) st.y0 = 0.5; return Math.random(); },
      keys: function(v, k){ var d = D(), sn = d.snap, vw = d.view; if(k === 'ArrowRight') st.x0 = Math.min(vw.x[1] - span(), st.x0 + sn[0]); else if(k === 'ArrowLeft') st.x0 = Math.max(vw.x[0], st.x0 - sn[0]); else if(k === 'ArrowUp') st.y0 = Math.min(vw.y[1] - 0.5, st.y0 + sn[1]); else if(k === 'ArrowDown') st.y0 = Math.max(vw.y[0] + 0.5, st.y0 - sn[1]); else return null; if(st.did === '-x/y' && Math.abs(st.y0) < 0.5) st.y0 = st.y0 < 0 ? -0.5 : 0.5; return Math.random(); },
      valuetext: function(){ return 'start (' + dv(st.x0) + ', ' + dv(st.y0) + ')'; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(){ tourDid('start'); st.prog = 99; st.u = 1; draw(); } });
    var Ht = K.handle(layer, { key: KEY + '-t', label: 'Time t', value: st.t, min: 0, max: 20, step: 0.1, hint: 'Drag', chip: false,
      at: function(v){ return G && st.tab === 'logi' ? [G.tx(st.td), G.gP.b] : null; }, dir: function(){ return 0; },
      pick: function(px){ if(!G) return null; var Lg = LG(); return clamp(Math.round((px - G.gP.l) / (G.gP.r - G.gP.l) * Lg.T * 10) / 10, 0, Lg.T); },
      keys: function(v, k, big){ var Lg = LG(), s = big ? 1 : 0.1, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'Home' ? 0 : k === 'End' ? Lg.T : null; return to == null ? null : clamp(rnd(to, 1), 0, Lg.T); },
      valuetext: function(v){ var keep = st.t; st.t = clamp(rnd(v, 1), 0, LG().T); var t = partsNow().map(function(p){ return p.say || p.t; }).join(', '); st.t = keep; return t; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ tourDid('t'); st.t = clamp(rnd(v, 1), 0, LG().T); if(K.reduced()){ st.td = st.t; draw(); } else animate(); } });
    function runSet(v){ if(st.tab === 'euler'){ st.prog = clamp(v, 0, 1) * STEPS[st.si]; } else { st.td = clamp(v, 0, 1) * LG().T; st.t = rnd(st.td, 1); Ht.value(st.t); } draw(); }
    function runStart(){ userActs(); tourDid('play'); if(st.tab === 'euler'){ st.u = 1; if(st.prog >= STEPS[st.si]) st.prog = 0; } else if(st.td >= LG().T - 1e-6){ st.td = st.t = 0; Ht.value(0); } draw(); if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function takeaway(){
      if(st.tab === 'euler'){ var R = run(st.si), V = verdict(R); if(!V.ok) return 'Each step follows the slope where it starts, then looks again.'; return 'Each leg follows the slope at its start: ' + (V.up ? 'the solution is concave up, so every leg falls below it and Euler underestimates.' : V.dn ? 'the solution is concave down, so every leg rises above it and Euler overestimates.' : 'here the concavity changes, so only the numbers tell over or under.') + ' More steps land closer.'; }
      var Lg = LG(); return Lg.P0 > Lg.L ? 'Above the carrying capacity the population falls toward L = ' + Lg.L + ', more and more slowly.' : 'The population grows fastest at L/2 = ' + Lg.L / 2 + ' and levels off at the carrying capacity L = ' + Lg.L + '.';
    }
    function runEnd(){ if(st.tab === 'euler') st.prog = STEPS[st.si]; else { st.td = st.t = LG().T; Ht.value(st.t); } draw(); cause.take(takeaway()); say(cause.el.textContent); }

    /* ---------------------------------------------------- tabs, picker, layout */
    function fillPick(){
      pick.innerHTML = '';
      if(st.tab === 'euler'){ S.GALLERY.forEach(function(d){ var op = document.createElement('option'); op.value = d.id; op.textContent = 'dy/dx = ' + CHIP[d.id]; pick.appendChild(op); }); pick.value = st.did; pickK.textContent = 'Equation'; pick.setAttribute('aria-label', 'Differential equation'); }
      else { LOGI.forEach(function(q){ var op = document.createElement('option'); op.value = q.id; op.textContent = q.name; pick.appendChild(op); }); pick.value = st.lid; pickK.textContent = 'Pond'; pick.setAttribute('aria-label', 'Logistic case'); }
    }
    var PURP = { euler: 'Follow the slope for one step, then look again.', logi: 'Growth is fastest at half the carrying capacity.' };
    function setTab(v){ if(v === st.tab) return; player.stop(); tour.stop(); st.tab = v; stage.setAttribute('data-tab', v); fillPick(); head.purpose(PURP[v]); layout(true); fade(); }
    function fade(){ if(!K.reduced() && svg.animate) svg.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick'); player.stop();
      if(st.tab === 'euler'){ st.did = pick.value; var d = D(); st.x0 = d.start[0]; st.y0 = d.start[1]; st.prog = 99; st.u = 1; }
      else { st.lid = pick.value; st.t = st.td = Math.min(st.t, LG().T); Ht.value(st.t); }
      save(); layout(true); fade(); say(pick.options[pick.selectedIndex].textContent + '. ' + cause.text());
    });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {}; E = {}; gD.innerHTML = ''; gT.innerHTML = '';
      var eu = st.tab === 'euler'; Ks.el.hidden = !eu; Hs.el.hidden = !eu; Ht.el.hidden = eu;
      player.labels && 0;
      geo(W, Hh);
      if(eu) drawEulerBack(); else drawLogiBack();
      draw();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; if(cue.active()) cue.hide(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag for more steps', side: 'above', at: function(){ return G && G.trackY ? [stepX(st.si), G.trackY - 26] : [0, 0]; } });
    function tourOf(tab){
      var steps = tab === 'euler' ? [{ id: 'drag', text: 'Drag the knob: 1, 2, 4, 8 or 16 steps. Each leg follows the current where it starts, for one step Δx; more steps land closer to the true solution.', target: function(){ return Ks.el; } },
        { id: 'start', text: 'The dark dot is the starting point: drag it. The table lists every step the legs are drawn from: x, y, dy/dx and Δy = (dy/dx)Δx.', target: function(){ return Hs.knob; } },
        { id: 'play', text: 'Take the steps draws the legs one at a time, and the rows appear with them.', target: function(){ return player.el; } }]
        : [{ id: 't', text: 'Drag t along the foot of the graph. The pond fills with fish (one for every L/40), and the dot on the arch shows how fast P grows at that P.', target: function(){ return Ht.knob; } },
          { id: 'pick', text: 'Try starting above L, or near half of it: the arch is highest at L/2, so that is where P(t) is steepest.', target: function(){ return pick; } }];
      return K.tour({ key: KEY + '-' + tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { euler: tourOf('euler'), logi: tourOf('logi') }, tour = { active: function(){ return tours.euler.active() || tours.logi.active(); }, stop: function(){ tours.euler.stop(); tours.logi.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; if(cue.active()) cue.hide(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el2('div', 'ls-sec el2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var o = '<p class="el2-howref"><button type="button" class="tk2-how">Show me how</button></p>';
      if(st.tab === 'euler'){
        var d = D(), R = run(st.si);
        o += '<h3 class="ls-title-l">' + html('$\\frac{dy}{dx} = ' + d.tex + '$, from $(' + dv(st.x0).replace('−', '-') + ', ' + dv(st.y0).replace('−', '-') + ')$') + '</h3>';
        o += '<table class="el2-nums"><thead><tr><th scope="col">step</th><th scope="col">x</th><th scope="col">y</th><th scope="col">dy/dx</th><th scope="col">Δy</th></tr></thead><tbody>';
        R.rows.forEach(function(r, i){ o += '<tr><td>' + i + '</td><td class="r">' + dx5(r.x) + '</td><td class="r">' + dv(r.y) + '</td><td class="r">' + (i < R.n ? dv(r.m) : '') + '</td><td class="r">' + (i < R.n ? dv(r.dy) : '') + '</td></tr>'; });
        o += '</tbody></table>';
        o += '<h3 class="ls-h">The end value for each number of steps</h3><table class="el2-nums"><thead><tr><th scope="col">steps</th><th scope="col">Euler</th><th scope="col">true</th><th scope="col">gap</th></tr></thead><tbody>';
        STEPS.forEach(function(n, i){ var V = verdict(run(i)); o += '<tr><td>' + n + '</td><td class="r">' + dv(V.yE) + '</td><td class="r">' + (V.ok ? nv(V.yT, 3) : '—') + '</td><td class="r">' + (V.ok ? nv(Math.abs(V.yT - V.yE), 3) : '—') + '</td></tr>'; });
        o += '</tbody></table><p class="bt-small">The gap is roughly halved each time the steps double. Every value in the table is rounded to four decimal places, and each step starts from the rounded values, the way you would on a calculator.</p>';
        o += '<h3 class="ls-h">How to read it</h3><p>' + html('Each step: new $y$ = old $y + \\frac{dy}{dx}\\,\\Delta x$, with the slope worked out at the point the step starts from. Where the solution is concave up ($\\frac{d^2y}{dx^2} = ' + d.f2tex + ' > 0$) every tangent leg lies below it, so Euler underestimates; concave down, it overestimates.' + (d.note ? ' ' + d.note : '')) + '</p>';
      } else {
        var Lg = LG();
        o += '<h3 class="ls-title-l">' + html('$\\frac{dP}{dt} = ' + Lg.k + 'P\\left(1 - \\frac{P}{' + Lg.L + '}\\right)$, $P(0) = ' + Lg.P0 + '$') + '</h3>';
        o += '<p>' + html('The rate is 0 at $P = 0$ and at $P = ' + Lg.L + '$, the carrying capacity: $\\lim_{t \\to \\infty} P(t) = ' + Lg.L + '$. As a function of $P$ the rate is a downward parabola, largest halfway between its zeros, at $P = ' + Lg.L / 2 + '$, where $\\frac{dP}{dt} = \\frac{kL}{4} = ' + nv(Lg.k * Lg.L / 4, 0) + '$. Below $\\frac{L}{2}$ the graph of $P$ is concave up, above it concave down; started above $L$, $P$ decreases toward $L$.') + '</p>';
        o += '<p class="bt-small">Each fish in the pond stands for ' + Lg.L / 40 + ' fish (L/40), so a full pond has 40. k is the growth constant: ' + Lg.k + ' per year.</p>';
      }
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">Steps knob: arrows, Home, End. Starting point: arrows move it one grid step. Time knob: arrows by 0.1 (Shift: 1).</p>';
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); head.purpose(PURP[st.tab]); var d = D(); st.x0 = d.start[0]; st.y0 = d.start[1]; Ks.value(st.si); Ht.value(st.t); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); st.did = 'x+y'; st.lid = 'small'; st.si = st.siOld = 2; st.u = 1; st.prog = 99; Ks.value(2); var d = D(); st.x0 = d.start[0]; st.y0 = d.start[1]; st.t = st.td = 3; Ht.value(3); if(st.tab !== 'euler'){ tabs.value('euler'); setTab('euler'); } fillPick(); save(); layout(true); }
    function stopAll(){ player.stop(); if(raf){ cancelAnimationFrame(raf); raf = 0; } lastT = 0; st.u = 1; st.td = st.t; if(st.prog < 99 && st.prog < STEPS[st.si]) st.prog = STEPS[st.si]; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, D: D, stepX: stepX, LG: LG, run: run, verdict: verdict, trueY: trueY, cause: cause, Ks: Ks, Hs: Hs, Ht: Ht, player: player, partsNow: partsNow, E: function(){ return E; }, STEPS: STEPS, LOGI: LOGI, logi: logi,
        setTab: function(v){ tabs.value(v); setTab(v); }, setItem: function(k){ pick.value = k; pick.dispatchEvent(new Event('change')); },
        atSteps: function(i){ st.si = st.siOld = i; st.u = 1; st.prog = 99; Ks.value(i); draw(); }, atStart: function(x, y){ st.x0 = x; st.y0 = y; st.prog = 99; draw(); }, atT: function(t){ st.t = st.td = t; Ht.value(t); draw(); }, settle: function(){ stopAll(); }, takeaway: takeaway }
    };
  }

  var QM = T.tries();
  function quiz(host, data){
    T.drill(host, data, { slug: 'euler-logistic', noun: 'drill', typeLabel: 'Kind of problem',
      types: [{ value: 'euler', label: 'Euler steps' }, { value: 'model', label: 'Euler in a context' }, { value: 'overunder', label: 'Over or under' }, { value: 'logistic', label: 'Logistic models' }],
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      title: function(p){ return { euler: 'Euler\'s method', model: 'Euler\'s method in a context', overunder: 'Over or under?', logistic: 'Reading a logistic model' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ QM.clear(); QM.last = {}; QM.F = null; QM.svgEl = null; api.fig = figure(el, p); },
      onStep: function(s, right, api){ if(api.fig && api.fig.after) api.fig.after(s); },
      method: function(s, p){ return method(s, p); },
      onTry: function(s, t, api){ return onTry(s, t, api.problem); }
    });
  }
  function method(s, p){
    var k = s.key, X = p.fig && p.fig.x || 'x', Y = p.fig && p.fig.y || 'y';
    if(/^m\d/.test(k)) return 'Put the current point into the differential equation. Use the ' + Y + ' you found in the step before, never the true value.';
    if(/^y\d/.test(k) || k === 'e1') return 'New ' + Y + ' = old ' + Y + ' + (d' + Y + '/d' + X + ')·Δ' + X + ': multiply the slope by the step size, then add.';
    return { d2: 'Differentiate dy/dx with respect to x; every y gives a dy/dx factor, which you replace by the given formula.', d2v: 'Put the point into your second derivative.',
      ou: 'Euler follows tangent segments. Concave up: the curve is above its tangents (Euler is low). Concave down: below (Euler is high).',
      cap: 'Set the rate equal to 0 and solve: the positive solution is the carrying capacity. Factor first if it is written aP − bP².',
      lim: 'Any logistic solution that starts above 0 approaches the carrying capacity.', half: 'The rate is a parabola in P with zeros 0 and L: its top is halfway, at L/2.',
      rate: 'Put P = L/2 into the rate.', shape: 'Sign of the rate: increasing or decreasing. Below L/2 the rate grows with P (concave up); between L/2 and L it shrinks (concave down).' }[k] || '';
  }
  function onTry(s, t, p){
    var g = p.fig, who = t.ok || t.shown ? 'right' : 'yours', val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value, k = s.key, mk = [], N = T.numText;
    if(!isFinite(val) || s.kind !== 'num') return false;
    if(g.kind === 'euler'){
      var i = +k.slice(1), r = g.rows;
      if(k.charAt(0) === 'm') mk.push({ tangent: [r[i].x, r[i].y], slope: val, half: g.h * 0.5, who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope ') + N(val) });
      else mk.push({ point: [r[i].x, val], who: who, label: (who === 'yours' ? 'yours: ' : '') + N(val) });
    } else if(g.kind === 'ou' && k === 'e1') mk.push({ point: [g.x0 + g.h, val], who: who, label: (who === 'yours' ? 'yours: ' : '') + N(val) });
    else if(g.kind === 'logistic' && (k === 'cap' || k === 'lim' || k === 'half')) mk.push({ hline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + g.v + ' = ' + N(val) });
    else return false;
    // the logistic figure draws the right lines itself once a step is done: keep only a wrong try there
    if(g.kind === 'logistic' && who === 'right'){ mk = QM.last[k] || []; if(!mk.length){ QM.clear(k); return false; } }
    else if(who === 'yours') QM.last[k] = mk; else if(QM.last[k]) mk = QM.last[k].concat(mk);
    QM.set(k, mk);
    if(QM.svgEl && QM.F){ var gg = QM.svgEl.querySelector('.el-tries'); if(gg) gg.innerHTML = QM.svg(QM.F); }
    return true;
  }
  /* sized(box, draw): draw(w, h) at a default size now, again once the
     studio has placed the figure, and whenever its box changes. */
  function sized(box, draw, ratio){
    var last = '';
    function dims(){
      var st = box.closest && box.closest('.ls-drill-stage'), w = Math.round(box.clientWidth) || 480, h = st ? Math.round(box.clientHeight) : 0;
      if(!st || h < 150) h = st ? 150 : Math.round(Math.min(w * (ratio || 0.7), 440));
      return [Math.max(220, w), h];
    }
    function go(force){ var d = dims(), k = d.join('x'); if(k === last && !force) return; last = k; draw(d[0], d[1]); }
    draw(480, Math.round(480 * (ratio || 0.7)));
    setTimeout(function(){ go(true); }, 0);
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(box); }
  }
  function onPhone(el){ var r = el && el.closest && el.closest('.ls-root'); return !!(r && r.classList.contains('ls-phone')) || window.innerWidth <= 640; }
  function figure(el, p){
    var g = p.fig;
    if(g.kind === 'logistic') return logFig(el, p);
    if(g.kind === 'ou') return ouFig(el, p);
    return eulerFig(el, p);
  }
  function f2(s){ var h = M.fn(s, ['x', 'y']); return function(x, y){ return h({ x: x, y: y }); }; }
  function trueCurve(f, x0, y0, a, b){
    var pts = [], N = 120;
    [[x0, b], [x0, a]].forEach(function(seg, k){
      var x = x0, y = y0, out = [[x, y]], hh = (seg[1] - seg[0]) / N;
      if(!hh) return;
      for(var i = 0; i < N; i++){ y = S.rk4(f, x, y, x + hh, 6); x = x0 + (i + 1) * hh; if(!isFinite(y)) break; out.push([x, y]); }
      pts = k ? out.reverse().concat(pts.slice(1)) : out;
    });
    return pts;
  }
  /* Euler on the field, with its table filling in under it. */
  function eulerFig(el, p){
    var g = p.fig, f = f2(g.de), rows = g.rows, n = g.n, X = g.x, Y = g.y, done = {}, B = null, vw = null;
    var xs = [g.x0 - 0.35 * g.h, g.x0 + (n + 0.35) * g.h], ys = rows.map(function(r){ return r.y; });
    var tc = trueCurve(f, g.x0, g.y0, xs[0], xs[1]);
    tc.forEach(function(q){ if(isFinite(q[1])) ys.push(q[1]); });
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = Math.max((hi - lo) * 0.18, 0.5);
    vw = { x: xs, y: [lo - pad, hi + pad] };
    function rowHtml(){
      return '<div class="table-wrap el-qtw" tabindex="0" role="region" aria-label="Euler table"><table class="ls-tbl el-tbl el-qtbl"><caption class="sr-only">Euler\'s method table, filled in as you answer</caption><thead><tr><th scope="col">' + esc(X) + '</th><th scope="col">' + esc(Y) + '</th><th scope="col">d' + esc(Y) + '/d' + esc(X) + '</th><th scope="col">Δ' + esc(Y) + ' = (d' + esc(Y) + '/d' + esc(X) + ')(' + clean(g.h, 4) + ')</th></tr></thead><tbody>' +
        rows.map(function(r, i){
          var yv = i === 0 || done['y' + i] ? clean(r.y, 4) : '?', mv = i < n && done['m' + i] ? clean(r.m, 4) : i < n ? '?' : '', dv = i < n && done['m' + i] ? clean(r.dy, 4) : i < n ? '?' : '';
          return '<tr' + (i === n ? ' class="el-last"' : '') + '><td class="r">' + clean(r.x, 4) + '</td><td class="r">' + yv + '</td><td class="r">' + mv + '</td><td class="r">' + dv + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    function draw(w, h){
      var ph = onPhone(el) && el.closest && el.closest('.ls-drill-stage');
      var tblH = 34 * (n + 2) + 6;
      var ph2 = el.closest && el.closest('.ls-drill-stage') ? Math.max(150, h - tblH - (ph ? 36 : 6)) : h;
      var spec = { label: 'Slope field of the differential equation near the starting point (' + clean(g.x0) + ', ' + clean(g.y0) + '), with the Euler steps drawn as you find them', width: w, height: ph2, x: vw.x, y: vw.y, xLabel: X, yLabel: Y };
      var F = P.frame(spec), C = clip(F), nx = Math.max(7, Math.round(11 * w / 480)), ny = Math.max(5, Math.round(nx * ph2 / w));
      var fld = fieldSvg(f, vw, F, nx, ny);
      el.innerHTML = '<div class="el-qfig"><figure class="cd-fig">' + P.svg(spec).replace('</svg>', C.def + '<g clip-path="url(#' + C.id + ')">' + fld + '<g class="el-dyn"></g></g><g class="el-tries">' + QM.svg(F) + '</g></svg>') + '</figure>' + rowHtml() + '</div>';
      B = { F: F, svg: el.querySelector('svg') }; QM.F = F; QM.svgEl = B.svg;
      paint();
    }
    function paint(){
      if(!B) return;
      var F = B.F, parts = [], k = 0;
      while(k < n && done['y' + (k + 1)]) k++;
      if(done.end) parts.push('<path class="el-true" d="' + pathOf(tc, F) + '"/>');
      for(var i = 0; i < n; i++) if(done['m' + i] && !done['y' + (i + 1)]){ var r = rows[i]; parts.push('<line class="el-tanq" x1="' + r2(F.sx(r.x)) + '" y1="' + r2(F.sy(r.y)) + '" x2="' + r2(F.sx(r.x + g.h)) + '" y2="' + r2(F.sy(r.y + r.dy)) + '"/>'); }
      if(k) parts.push('<path class="el-poly" d="' + pathOf(rows.slice(0, k + 1).map(function(r){ return [r.x, r.y]; }), F) + '"/>');
      for(var j = 1; j <= k; j++) parts.push('<path class="el-tri" d="M' + r2(F.sx(rows[j - 1].x)) + ' ' + r2(F.sy(rows[j - 1].y)) + 'H' + r2(F.sx(rows[j].x)) + 'V' + r2(F.sy(rows[j].y)) + '"/>');
      rows.slice(0, k + 1).forEach(function(r, i){ parts.push('<circle class="' + (i ? 'el-pt' : 'el-start') + '" cx="' + r2(F.sx(r.x)) + '" cy="' + r2(F.sy(r.y)) + '" r="' + (i ? 4.5 : 6) + '"/>'); });
      parts.push('<text class="el-qlab" x="' + r2(F.sx(rows[0].x) + 9) + '" y="' + r2(F.sy(rows[0].y) - 9) + '">(' + clean(rows[0].x) + ', ' + clean(rows[0].y) + ')</text>');
      B.svg.querySelector('.el-dyn').innerHTML = parts.join('');
      var tw = el.querySelector('.el-qtw'); if(tw) tw.outerHTML = rowHtml();
    }
    sized(el, draw, 0.95);
    return { after: function(s){ done[s.key] = true; if(s.key === 'y' + n) done.end = true; paint(); } };
  }
  function ouFig(el, p){
    var g = p.fig, f = f2(g.de), done = {}, B = null;
    var x1 = g.x0 + g.h, tc = trueCurve(f, g.x0, g.y0, g.x0 - 0.3 * g.h, x1 + 0.3 * g.h), ys = [g.y0, g.y1];
    tc.forEach(function(q){ if(isFinite(q[1])) ys.push(q[1]); });
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = Math.max((hi - lo) * 0.25, 0.4);
    var vw = { x: [g.x0 - 0.3 * g.h, x1 + 0.3 * g.h], y: [lo - pad, hi + pad] };
    function draw(w, h){
      var spec = { label: 'Slope field near (' + clean(g.x0) + ', ' + clean(g.y0) + '), with one Euler step and, at the end, the true solution', width: w, height: h, x: vw.x, y: vw.y, xLabel: 'x', yLabel: 'y' };
      var F = P.frame(spec), C = clip(F), nx = Math.max(7, Math.round(11 * w / 480)), ny = Math.max(5, Math.round(nx * h / w));
      el.innerHTML = '<figure class="cd-fig el-qfig">' + P.svg(spec).replace('</svg>', C.def + '<g clip-path="url(#' + C.id + ')">' + fieldSvg(f, vw, F, nx, ny) + '<g class="el-dyn"></g></g><g class="el-tries">' + QM.svg(F) + '</g></svg>') + '</figure>';
      B = { F: F, svg: el.querySelector('svg') }; QM.F = F; QM.svgEl = B.svg; paint();
    }
    function paint(){
      if(!B) return;
      var F = B.F, parts = [];
      if(done.ou) parts.push('<path class="el-true" d="' + pathOf(tc, F) + '"/>');
      if(done.e1) parts.push('<path class="el-poly" d="M' + r2(F.sx(g.x0)) + ' ' + r2(F.sy(g.y0)) + 'L' + r2(F.sx(x1)) + ' ' + r2(F.sy(g.y1)) + '"/><circle class="el-pt" cx="' + r2(F.sx(x1)) + '" cy="' + r2(F.sy(g.y1)) + '" r="5"/>');
      if(done.ou){ var yt = tc.filter(function(q){ return Math.abs(q[0] - x1) < 1e-9; })[0]; yt = yt ? yt[1] : S.rk4(f, g.x0, g.y0, x1, 400); parts.push('<line class="el-err" x1="' + r2(F.sx(x1)) + '" x2="' + r2(F.sx(x1)) + '" y1="' + r2(F.sy(g.y1)) + '" y2="' + r2(F.sy(yt)) + '"/><text class="el-qlab" x="' + r2(F.sx(x1) - 8) + '" y="' + r2(F.sy((g.y1 + yt) / 2)) + '" text-anchor="end">' + (g.up ? 'Euler low' : 'Euler high') + '</text>'); }
      parts.push('<circle class="el-start" cx="' + r2(F.sx(g.x0)) + '" cy="' + r2(F.sy(g.y0)) + '" r="6"/><text class="el-qlab" x="' + r2(F.sx(g.x0) + 9) + '" y="' + r2(F.sy(g.y0) - 9) + '">(' + clean(g.x0) + ', ' + clean(g.y0) + ')</text>');
      if(done.d2v) parts.push('<text class="el-qlab" x="' + r2(F.sx(g.x0) + 9) + '" y="' + r2(F.sy(g.y0) + 20) + '">y″ = ' + clean(g.d2, 3) + (g.up ? ', concave up' : ', concave down') + '</text>');
      B.svg.querySelector('.el-dyn').innerHTML = parts.join('');
    }
    sized(el, draw, 0.72);
    return { after: function(s){ done[s.key] = true; paint(); } };
  }
  function logFig(el, p){
    var g = p.fig, L = g.L, V = g.v, m = S.logistic(g.k, L, g.P0), done = {}, B = null;
    var A = Math.abs((L - g.P0) / g.P0), TM = Math.max(4, Math.ceil((Math.log(Math.max(A, 1)) + 5) / g.k));
    var top = Math.max(L, g.P0) * 1.4;   // room above, so the axis does not give L away
    function draw(w, h){
      var wide = w > 620 && done.rate, w1 = wide ? Math.round(w * 0.6) - 6 : w, h1 = wide ? h : Math.round(h * (done.rate ? 0.58 : 1)), w2 = wide ? w - w1 - 12 : w, h2 = wide ? h : h - h1 - 8;
      var spec = { label: 'Graph of ' + V + ' against t: the start, then what you find drawn on it', width: w1, height: h1, x: [0, TM], y: [0, top], xLabel: 't (' + g.unit + ')', yLabel: V };
      var F = P.frame(spec), parts = [];
      if(done.cap) parts.push('<line class="el-cap" x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '" y1="' + r2(F.sy(L)) + '" y2="' + r2(F.sy(L)) + '"/><text class="el-caplab" x="' + (F.w - F.pad.r - 4) + '" y="' + r2(F.sy(L) - 6) + '" text-anchor="end">' + V + ' = ' + L + '</text>');
      if(done.lim) parts.push('<path class="el-logc" d="' + pathOf(sampleFn(m.P, 0, TM, spec, 240), F) + '"/>');
      if(done.half){ parts.push('<line class="el-halfl" x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '" y1="' + r2(F.sy(L / 2)) + '" y2="' + r2(F.sy(L / 2)) + '"/><text class="el-halflab" x="' + (F.w - F.pad.r - 4) + '" y="' + r2(F.sy(L / 2) + 15) + '" text-anchor="end">' + V + ' = ' + clean(L / 2) + '</text>'); if(m.tHalf != null && m.tHalf <= TM) parts.push('<circle class="el-infl" cx="' + r2(F.sx(m.tHalf)) + '" cy="' + r2(F.sy(L / 2)) + '" r="5"/>'); }
      if(done.shape){ var dt = TM * 0.1, r0 = m.rate(g.P0); parts.push('<line class="el-tan" x1="' + r2(F.sx(0)) + '" y1="' + r2(F.sy(g.P0)) + '" x2="' + r2(F.sx(dt)) + '" y2="' + r2(F.sy(g.P0 + r0 * dt)) + '"/>'); }
      parts.push('<circle class="el-start" cx="' + r2(F.sx(0)) + '" cy="' + r2(F.sy(g.P0)) + '" r="6"/><text class="el-qlab" x="' + r2(F.sx(0) + 10) + '" y="' + r2(F.sy(g.P0) + (g.P0 > top * 0.8 ? 18 : -9)) + '">' + V + '(0) = ' + clean(g.P0) + '</text>');
      var out = '<div class="el-qlog' + (wide ? ' is-wide' : '') + '"><figure class="cd-fig">' + P.svg(spec).replace('</svg>', parts.join('') + '<g class="el-tries">' + QM.svg(F) + '</g></svg>') + '</figure>';
      if(done.rate){
        var Pm = Math.max(L, g.P0) * 1.1, rmin = Math.min(0, m.rate(Pm));
        var spec2 = { label: 'The rate d' + V + '/dt as a function of ' + V + ', largest at half the carrying capacity', width: w2, height: Math.max(130, h2), x: [0, Pm], y: [rmin - (m.maxRate - rmin) * 0.05, m.maxRate * 1.3], xLabel: V, yLabel: 'rate' };
        var F2 = P.frame(spec2);
        out += '<figure class="cd-fig">' + P.svg(spec2).replace('</svg>', '<path class="el-par" d="' + pathOf(sampleFn(m.rate, 0, Pm, spec2, 160), F2) + '"/><circle class="el-vtx" cx="' + r2(F2.sx(L / 2)) + '" cy="' + r2(F2.sy(m.maxRate)) + '" r="5"/><text class="el-halflab" x="' + r2(F2.sx(L / 2) + 8) + '" y="' + r2(F2.sy(m.maxRate) - 6) + '">' + clean(m.maxRate, 3) + '</text><circle class="el-now" cx="' + r2(F2.sx(g.P0)) + '" cy="' + r2(F2.sy(m.rate(g.P0))) + '" r="5"/></svg>') + '</figure>';
      }
      el.innerHTML = out + '</div>';
      QM.F = F; QM.svgEl = el.querySelector('svg');
    }
    var last = [480, 330];
    sized(el, function(w, h){ last = [w, h]; draw(w, h); }, 0.68);
    return { after: function(s){ done[s.key] = true; draw(last[0], last[1]); } };
  }
})();
