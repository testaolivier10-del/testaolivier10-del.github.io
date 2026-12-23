/* Vectors and matrices (simulator, Premium, Unit 4: beyond the exam; docs/apprecalc-spec.md section 6). OWNED BY THIS
   TOOL ONLY (builder T4, docs/apprecalc-briefs/t4.md). The model is ApPrecalcMath.vectorsMatrices
   (precalculus/assets/tools/math/vectors-matrices.js); math text ApPrecalcTex.

   EXPLORE (tools v2, docs/tools-v2-pcalc-vectors-matrices-brief.md), on the shared kit through ApPrecalcTools.studioKit2.
   Graph paper on a desk, four tabs:
     1. Vectors: drag the tips of u (blue) and v (pink). Size and direction (legs, |u|, the angle θ), u + v tip to tail
        with the parallelogram, k·u (drag k along the line of u), u · v as the shadow of u on the line of v.
     2. Moving point: a boat dragged along a path (Run plays t); the legs Δx, Δy from t = 0 and the average rates; on the
        line the start and the point at t = 1 are draggable (their difference is the velocity).
     3. A matrix moves the plane: drag the two column tips; the floor tiles, a house and the unit square follow (area
        |det A|, flipped when det A < 0, squashed when 0); Carry the plane animates from I to A, Undo with A⁻¹ back.
     4. Transition matrix: bikes (or customers) at two racks, the chances on the arrows, a day knob and Step through
        time; the bikes that move ride across; the history chart with the steady state.
   "?" holds how it works, your own matrix and the keys.

   TEST YOURSELF (the shared drill): parametric position and direction, average rates, a line at constant velocity,
   vector combinations, magnitude and direction, dot product and angle, transformations, determinant and inverse,
   transition matrices; record ids vectors-matrices:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Numbers & settings');
  })();
  if(!T || !M || !M.vectorsMatrices || M.vectorsMatrices.stub || !P) return;
  var VM = M.vectorsMatrices, F = T.F, esc = T.esc, PI = Math.PI;
  function html(s){ return X ? X.html(s) : s; }
  function tex(s){ return X ? X.render(s) : esc(s); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function num(v){ return VM.n(v, 2).replace(/^-/, '−'); }
  function studioNow(){ var app = document.getElementById('app'); return window.LevlStudio && app && app.getAttribute('data-studio') ? window.LevlStudio.get() : null; }
  function phoneNow(){ var s = studioNow(); return !!(s && s.root && s.root.classList.contains('ls-phone')) || (window.innerWidth || 1280) <= 640; }
  function tText(t, pi){ if(!pi) return VM.n(t, 2); var k = t / (PI / 4); if(Math.abs(k - Math.round(k)) < 1e-6){ k = Math.round(k); if(!k) return '0'; var g = k % 4 === 0 ? 4 : k % 2 === 0 ? 2 : 1; var nn = k / g, d = 4 / g; return (nn === 1 ? '' : nn) + 'π' + (d === 1 ? '' : '/' + d); } return VM.n(t, 2); }

  /* ============================================================ drawing */
  /* An equal-scale plane in the box (x0, y0, w, h) showing at least
     [xa, xb] × [ya, yb]. */
  function plane(box, xa, xb, ya, yb){
    var k = Math.min(box.w / (xb - xa), box.h / (yb - ya)), cx = box.x0 + box.w / 2, cy = box.y0 + box.h / 2, mx = (xa + xb) / 2, my = (ya + yb) / 2;
    var g = { k: k, box: box,
      sx: function(x){ return cx + (x - mx) * k; }, sy: function(y){ return cy - (y - my) * k; },
      ix: function(px){ return mx + (px - cx) / k; }, iy: function(py){ return my - (py - cy) / k; } };
    g.X = [g.ix(box.x0), g.ix(box.x0 + box.w)]; g.Y = [g.iy(box.y0 + box.h), g.iy(box.y0)];
    return g;
  }
  function gridSvg(g, o){
    o = o || {};
    // steps that keep lines at least 7px and numbers at least 26px apart, however far the window zooms out (a path to y = −30 put a number every 10px)
    var stepFor = function(px){ var c = [1, 2, 5, 10, 20, 50, 100, 200, 500]; for(var i = 0; i < c.length; i++) if(c[i] * g.k >= px) return c[i]; return 1000; };
    var out = [], un = stepFor(7), st = Math.max(un, g.k < 22 ? 2 : 1), x, y;
    out.push('<rect class="vm-panel" x="' + r1(g.box.x0) + '" y="' + r1(g.box.y0) + '" width="' + r1(g.box.w) + '" height="' + r1(g.box.h) + '" rx="8"/>');
    var lines = [];
    for(x = Math.ceil(g.X[0] / un) * un; x <= g.X[1]; x += un) lines.push('<line' + (x === 0 ? ' class="vm-ax"' : x % st ? ' class="vm-minor"' : '') + ' x1="' + r1(g.sx(x)) + '" y1="' + r1(g.box.y0) + '" x2="' + r1(g.sx(x)) + '" y2="' + r1(g.box.y0 + g.box.h) + '"/>');
    for(y = Math.ceil(g.Y[0] / un) * un; y <= g.Y[1]; y += un) lines.push('<line' + (y === 0 ? ' class="vm-ax"' : y % st ? ' class="vm-minor"' : '') + ' x1="' + r1(g.box.x0) + '" y1="' + r1(g.sy(y)) + '" x2="' + r1(g.box.x0 + g.box.w) + '" y2="' + r1(g.sy(y)) + '"/>');
    out.push('<g class="vm-grid">' + lines.join('') + '</g>');
    if(o.labels !== false){
      var lab = [], ls = Math.max(g.k < 30 ? 2 : 1, stepFor(26));
      for(x = Math.ceil(g.X[0] + 0.4); x <= g.X[1] - 0.4; x++) if(x && x % ls === 0) lab.push('<text x="' + r1(g.sx(x)) + '" y="' + r1(clamp(g.sy(0) + 14, g.box.y0 + 12, g.box.y0 + g.box.h - 4)) + '" text-anchor="middle">' + F(x, 0) + '</text>');
      for(y = Math.ceil(g.Y[0] + 0.4); y <= g.Y[1] - 0.4; y++) if(y && y % ls === 0) lab.push('<text x="' + r1(clamp(g.sx(0) - 5, g.box.x0 + 14, g.box.x0 + g.box.w)) + '" y="' + r1(g.sy(y) + 4) + '" text-anchor="end">' + F(y, 0) + '</text>');
      out.push('<g class="vm-tk">' + lab.join('') + '</g>');
    }
    return out.join('');
  }
  function arrow(g, a, b, cls, label, lpos){
    var x1 = g.sx(a[0]), y1 = g.sy(a[1]), x2 = g.sx(b[0]), y2 = g.sy(b[1]), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if(L < 1){ return '<circle class="vm-zero ' + cls + '" cx="' + r1(x1) + '" cy="' + r1(y1) + '" r="4"/>'; }
    var ux = dx / L, uy = dy / L, hl = Math.min(13, L * 0.45), hw = hl * 0.55, bx = x2 - ux * hl, by = y2 - uy * hl;
    var out = '<g class="vm-arrow ' + cls + '"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx + ux * 2) + '" y2="' + r1(by + uy * 2) + '"/><path d="M' + r1(x2) + ' ' + r1(y2) + 'L' + r1(bx - uy * hw) + ' ' + r1(by + ux * hw) + 'L' + r1(bx + uy * hw) + ' ' + r1(by - ux * hw) + 'Z"/></g>';
    if(label){
      var t = lpos == null ? 1 : lpos, lx = x1 + dx * t + (-uy) * 14 + ux * 8, ly = y1 + dy * t + ux * 14 + uy * 8;
      out += '<text class="vm-alab ' + cls + '" x="' + r1(lx) + '" y="' + r1(ly + 4) + '" text-anchor="middle">' + esc(label) + '</text>';
    }
    return out;
  }
  function pathD(g, fx, fy, a, b, n){ var pts = []; for(var i = 0; i <= n; i++){ var t = a + (b - a) * i / n; pts.push(r1(g.sx(fx(t))) + ' ' + r1(g.sy(fy(t)))); } return 'M' + pts.join('L'); }
  /* A small graph of f against t in a box: { svg, gx, gy }. */
  function tGraph(box, f, dom, cls, name, pi){
    var lo = Infinity, hi = -Infinity, i;
    for(i = 0; i <= 160; i++){ var v = f(dom[0] + (dom[1] - dom[0]) * i / 160); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    lo = Math.min(lo, 0); hi = Math.max(hi, 0); var pad = (hi - lo) * 0.12 || 1; lo -= pad; hi += pad;
    var L = box.x0 + 34, R = box.x0 + box.w - 8, Tp = box.y0 + 6, B = box.y0 + box.h - 20;
    var gx = function(t){ return L + (t - dom[0]) / (dom[1] - dom[0]) * (R - L); }, gy = function(v){ return Tp + (hi - v) / (hi - lo) * (B - Tp); };
    var out = ['<rect class="vm-panel" x="' + r1(L) + '" y="' + r1(Tp) + '" width="' + r1(R - L) + '" height="' + r1(B - Tp) + '" rx="6"/>'];
    var yt = P.ticks(lo, hi, 3), xt = pi ? P.piTicks(dom[0], dom[1]) : P.ticks(dom[0], dom[1], 4);
    out.push('<g class="vm-grid">' + yt.map(function(v){ return '<line' + (Math.abs(v) < 1e-12 ? ' class="vm-ax"' : '') + ' x1="' + r1(L) + '" y1="' + r1(gy(v)) + '" x2="' + r1(R) + '" y2="' + r1(gy(v)) + '"/>'; }).join('') + '</g>');
    out.push('<g class="vm-tk">' + yt.map(function(v){ return '<text x="' + r1(L - 5) + '" y="' + r1(gy(v) + 4) + '" text-anchor="end">' + F(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1) + '</text>'; }).join('') +
      xt.map(function(t){ return '<text x="' + r1(gx(t)) + '" y="' + r1(B + 14) + '" text-anchor="middle">' + tText(t, pi) + '</text>'; }).join('') + '</g>');
    var pts = []; for(i = 0; i <= 200; i++){ var t = dom[0] + (dom[1] - dom[0]) * i / 200; pts.push(r1(gx(t)) + ' ' + r1(gy(f(t)))); }
    out.push('<path class="vm-tcurve ' + cls + '" d="M' + pts.join('L') + '"/>');
    out.push('<text class="vm-tname ' + cls + '" x="' + r1(L + 6) + '" y="' + r1(Tp + 15) + '">' + name + '</text>');
    return { svg: out.join(''), gx: gx, gy: gy, lo: lo, hi: hi, L: L, R: R, T: Tp, B: B };
  }

  /* ======================================================= EXPLORE (tools v2, docs/tools-v2-pcalc-vectors-matrices-brief.md) */
  var uid2 = 0;
  function el(tag, c, h){ var e = document.createElement(tag); if(c) e.className = c; if(h != null) e.innerHTML = h; return e; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function reducedNow(){ return !!(window.LevlKit2 && window.LevlKit2.reduced()); }
  function mn(s){ return String(s).replace(/-/g, '−'); }
  function n3(v){ var s = M.fixed(v, 3).replace(/0+$/, '').replace(/\.$/, ''); return mn(s === '-0' ? '0' : s); }
  function nn(v){ return mn(VM.n(v)); }
  // an approximation keeps its three places (≈ −1.240); an exact value drops trailing zeros (= 0.5)
  function ap3(v){ var s = M.fixed(v, 3); return mn(/^-0\.0+$/.test(s) ? s.slice(1) : s); }
  function eq3(v){ return Math.abs(v - Math.round(v * 1000) / 1000) < 1e-9 ? '= ' + n3(v) : '≈ ' + ap3(v); }
  function vT(u){ return '⟨' + nn(u[0]) + ', ' + nn(u[1]) + '⟩'; }
  // √m simplified as text: 5, √13, 2√5
  function rootT(m){ m = Math.round(m); var out = 1, inn = m; for(var k = Math.floor(Math.sqrt(m)); k > 1; k--) if(inn % (k * k) === 0){ out *= k; inn /= k * k; } return inn === 1 ? String(out) : (out === 1 ? '' : out) + '√' + inn; }
  function magT(u){ var m2 = u[0] * u[0] + u[1] * u[1], r = Math.sqrt(m2); if(Math.abs(m2 - Math.round(m2)) > 1e-9) return eq3(r); return Number.isInteger(r) ? '= ' + r : '= ' + rootT(m2) + ' ≈ ' + ap3(r); }
  // an angle in radians: an exact multiple of π/12 when it is one, else three decimals
  function angT(t){ var k = t / (PI / 12); if(Math.abs(k - Math.round(k)) < 1e-7){ k = Math.round(k); if(!k) return '= 0'; var g = gcdI(k, 12), a = k / g, b = 12 / g; return '= ' + (a === 1 ? '' : a) + 'π' + (b === 1 ? '' : '/' + b); } return '≈ ' + ap3(t); }
  function gcdI(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  var TABS = { vec: { label: 'Vectors', short: 'Vectors' }, move: { label: 'Moving point', short: 'Motion' }, mat: { label: 'A matrix moves the plane', short: 'Matrix' }, states: { label: 'Transition matrix', short: 'States' } };
  var PURPOSE = { vec: 'A vector is an arrow: components, length and direction.', move: 'Position at time t: start plus t times the velocity.', moveCurve: 'Position at time t is (x(t), y(t)); the legs show the change since t = 0.', mat: 'The columns are where (1, 0) and (0, 1) land.', states: 'Each step, the matrix moves shares between the states.' };
  var VMODES = { mag: 'Size and direction', add: 'u + v', scale: 'k·u', dot: 'u · v' };
  var CUE = { vec: 'Drag the tip of u', move: 'Drag the boat along its path', mat: 'Drag a column tip', states: 'Drag the day knob' };
  var TRANS = {
    bikes: { name: 'Bikes: 400 at A, 100 at B', p: 0.8, q: 0.3, x0: [400, 100], a: 'Station A', b: 'Station B', things: 'bikes', step: 'day' },
    bikes2: { name: 'Bikes: 100 at A, 400 at B', p: 0.8, q: 0.3, x0: [100, 400], a: 'Station A', b: 'Station B', things: 'bikes', step: 'day' },
    plans: { name: 'Phone plans: 300 on A', p: 0.9, q: 0.2, x0: [300, 700], a: 'Plan A', b: 'Plan B', things: 'customers', step: 'month' }
  };
  var TORDER = ['bikes', 'bikes2', 'plans'];

  function explore(host, data){
    var K = window.LevlKit2, id = 'vm' + (++uid2);
    var paths = (data.paths || VM.PORDER).filter(function(k){ return VM.PATHS[k]; }), mats = (data.matrices || VM.MORDER).filter(function(k){ return VM.MATRICES[k]; }), trans = (data.transitions || TORDER).filter(function(k){ return TRANS[k]; });
    var S = { tab: 'vec', mode: 'explore', vmode: 'mag', u: [3, 2], v: [-1, 3], k: 2,
      pid: paths[0], A0: [-3, 2], d: [1.5, -1], t: 1,
      mid: mats[0] || 'shear', M: null, s: 1, undo: false,
      tid: trans[0] || 'bikes', p: 0.8, q: 0.3, x0: [400, 100], day: 0, fly: null, took: false };
    function setMat(k){ S.mid = k; S.M = VM.MATRICES[k].A.map(function(r){ return r.slice(); }); }
    setMat(S.mid);
    function setTrans(k){ var T0 = TRANS[k]; S.tid = k; S.p = T0.p; S.q = T0.q; S.x0 = T0.x0.slice(); S.day = 0; }
    setTrans(S.tid);
    var G = null, LS = null, BOX = [];

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'vm2');
    var tabs = K.tabs({ label: 'What the tool shows', items: ['vec', 'move', 'mat', 'states'].map(function(v){ return { value: v, label: TABS[v].label, short: TABS[v].short }; }), value: S.tab, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var opt = el('div', 'vm2-opt'); head.el.insertBefore(opt, head.how);
    stage.appendChild(head.el);
    var seg = el('div', 'vm2-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'What to show');
    seg.innerHTML = Object.keys(VMODES).map(function(k){ return '<button type="button" data-m="' + k + '" aria-pressed="false">' + esc(VMODES[k]) + '</button>'; }).join('');
    seg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); S.vmode = b.getAttribute('data-m'); S.took = false; paintSeg(); placeAll(); flash(); draw(); tourDid('opt'); say(VMODES[S.vmode] + '. ' + cause.text()); });
    function paintSeg(){ seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === S.vmode)); }); }
    var sel = el('select', 'vm2-sel');
    sel.addEventListener('change', function(){ hideCue(true); var v = sel.value; if(S.tab === 'move') setPath(v); else if(S.tab === 'mat') toMatrix(VM.MATRICES[v].A, v); else if(S.tab === 'states'){ if(player.playing()) player.stop(); setTrans(v); dayK.value(0); placeAll(); flash(); draw(); } tourDid('opt'); });
    function paintSel(){
      var list = S.tab === 'move' ? paths.map(function(k){ return [k, VM.PATHS[k].name]; }) : S.tab === 'mat' ? mats.map(function(k){ return [k, VM.MATRICES[k].name]; }).concat(S.mid === 'own' ? [['own', 'Your matrix']] : []) : trans.map(function(k){ return [k, TRANS[k].name]; });
      sel.setAttribute('aria-label', S.tab === 'move' ? 'Path' : S.tab === 'mat' ? 'Matrix' : 'Situation');
      sel.innerHTML = list.map(function(o){ return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('');
      sel.value = S.tab === 'move' ? S.pid : S.tab === 'mat' ? S.mid : S.tid;
    }

    var sceneEl = el('div', 'vm2-scene');
    sceneEl.innerHTML = '<svg class="vm2-svg" role="img" aria-label="" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs><filter id="' + id + '-sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".16"/></filter><clipPath id="' + id + '-clip"><rect x="0" y="0" width="10" height="10"/></clipPath><pattern id="' + id + '-tile" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" class="vm2s-t0"/></pattern></defs><g class="vm2-dyn"></g><g class="vm2-labs"></g></svg>';
    stage.appendChild(sceneEl);
    var svg = sceneEl.querySelector('svg'), gD = svg.querySelector('.vm2-dyn'), gL = svg.querySelector('.vm2-labs');
    var layer = K.layer(sceneEl);
    var lines = el('div', 'vm2-lines'), cause = K.cause({ label: 'What the change did' });
    lines.appendChild(cause.el);
    var acts = el('div', 'vm2-acts'); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    var undoB = el('button', 'vm2-btn'); undoB.type = 'button'; layer.el.appendChild(undoB);
    undoB.addEventListener('click', function(){ hideCue(true); undoMove(); });

    /* ---------------------------------------------------- geometry: an equal-scale plane on graph paper */
    function rangeFor(){
      if(S.tab === 'vec') return [-5.5, 5.5, -4.6, 4.6];
      if(S.tab === 'move'){ var P0 = path(), xs = [], ys = []; for(var i = 0; i <= 60; i++){ var t = P0.dom[0] + (P0.dom[1] - P0.dom[0]) * i / 60; xs.push(P0.x(t)); ys.push(P0.y(t)); } return [Math.min(-1, Math.floor(Math.min.apply(null, xs)) - 1.5), Math.max(1, Math.ceil(Math.max.apply(null, xs)) + 1.5), Math.min(-1, Math.floor(Math.min.apply(null, ys)) - 1.5), Math.max(1, Math.ceil(Math.max.apply(null, ys)) + 1.5)]; }
      var mm = 3; S.M.forEach(function(r){ r.forEach(function(x){ mm = Math.max(mm, Math.abs(x)); }); }); return [-mm - 0.2, mm + 0.2, -mm - 0.4, mm + 0.4];
    }
    function geo(W, H){
      var g = { W: W, H: H, phone: W < 560 };
      g.paper = [8, 8, W - 8, H - 8];
      var box = { x0: g.paper[0] + 6, y0: g.paper[1] + 6, w: g.paper[2] - g.paper[0] - 12, h: g.paper[3] - g.paper[1] - 12 };
      if(S.tab === 'states'){ g.box = box; return g; }
      if(S.tab === 'move'){ box.h -= 54; }
      if(S.tab === 'mat'){ box.y0 += 50; box.h -= 104; }
      if(S.tab === 'move'){ box.y0 += 44; box.h -= 44; }
      var r = rangeFor();
      var pl = plane(box, r[0], r[1], r[2], r[3]);
      for(var k in pl) g[k] = pl[k];
      g.box = box;
      return g;
    }
    function path(){ if(S.pid === 'line'){ var A = S.A0, d = S.d; return { name: 'Line', dom: [0, 4], x: function(t){ return A[0] + d[0] * t; }, y: function(t){ return A[1] + d[1] * t; }, pi: false, line: true }; } return VM.PATHS[S.pid]; }
    function bnd(){ return G ? [G.paper[0] + 4, G.paper[1] + 4, G.paper[2] - 4, G.paper[3] - 4] : null; }
    function snapP(x, y, st, lim){ st = st || 1; lim = lim || 6; return [Math.max(-lim, Math.min(lim, Math.round(x / st) * st)), Math.max(-lim, Math.min(lim, Math.round(y / st) * st))]; }

    /* ---------------------------------------------------- knobs. A 2D point is one K.handle whose value is an index into its grid of positions. */
    function grid2(o){
      // positions on a lattice: value = i*NY + j
      var NX = Math.round((o.x1 - o.x0) / o.st) + 1, NY = Math.round((o.y1 - o.y0) / o.st) + 1;
      return { NX: NX, NY: NY, max: NX * NY - 1, of: function(p){ var i = Math.round((p[0] - o.x0) / o.st), j = Math.round((p[1] - o.y0) / o.st); return Math.max(0, Math.min(NX - 1, i)) * NY + Math.max(0, Math.min(NY - 1, j)); }, at: function(v){ var i = Math.floor(v / NY), j = v - i * NY; return [o.x0 + i * o.st, o.y0 + j * o.st]; } };
    }
    function pointKnob(o){
      var L = grid2(o), h = K.handle(layer, { key: o.key, quiet: o.quiet, chip: o.chip, label: o.label, value: L.of(o.get()), min: 0, max: L.max, step: 1,
        at: function(){ var p = o.get(); return G && G.sx ? [G.sx(p[0]), G.sy(p[1])] : null; }, dir: function(){ return 0; },
        pick: function(x, y){ if(!G) return null; var p = snapP(G.ix(x), G.iy(y), o.st, 99); p = [Math.max(o.x0, Math.min(o.x1, p[0])), Math.max(o.y0, Math.min(o.y1, p[1]))]; if(o.ok && !o.ok(p)) return null; return L.of(p); },
        keys: function(v, k, sh){ var p = o.get().slice(), s = o.st * (sh ? 2 : 1); if(k === 'ArrowRight') p[0] += s; else if(k === 'ArrowLeft') p[0] -= s; else if(k === 'ArrowUp') p[1] += s; else if(k === 'ArrowDown') p[1] -= s; else return null; p = [Math.max(o.x0, Math.min(o.x1, p[0])), Math.max(o.y0, Math.min(o.y1, p[1]))]; if(o.ok && !o.ok(p)) return null; return L.of(p); },
        tag: o.tag, tagSide: o.tagSide, bounds: bnd, valuetext: function(){ return (o.vt ? o.vt() + '. ' : '') + cause.text(); },
        onStart: function(){ hideCue(true); if(o.start) o.start(); }, onInput: function(v){ o.set(L.at(v)); S.took = false; hideCue(true); if(o.did) tourDid(o.did); placeAll(); draw(); }, onEnd: o.end });
      h.el.style.setProperty('--cink', o.color);
      return h;
    }
    function onPlaneR(p){ return !G || !G.X || (p[0] > G.X[0] + 0.3 && p[0] < G.X[1] - 0.3 && p[1] > G.Y[0] + 0.3 && p[1] < G.Y[1] - 0.3); }
    function onPlane(p){ return !G || !G.X || (p[0] >= Math.ceil(G.X[0] + 0.3) && p[0] <= Math.floor(G.X[1] - 0.3) && p[1] >= Math.ceil(G.Y[0] + 0.3) && p[1] <= Math.floor(G.Y[1] - 0.3)); }
    var uK = pointKnob({ key: 'apprecalc-vectors-matrices-u', label: 'Tip of u: drag it; arrow keys move it one unit', color: 'var(--vm2-u)', x0: -14, x1: 14, y0: -8, y1: 8, st: 1, get: function(){ return S.u; }, set: function(p){ S.u = p; }, ok: function(p){ return (p[0] || p[1]) && onPlane(p) && (S.vmode !== 'scale' || onPlaneR([S.k * p[0], S.k * p[1]])); }, did: 'knob', vt: function(){ return 'u = ' + vT(S.u); } });
    var vK = pointKnob({ quiet: false, chip: false, label: 'Tip of v: drag it; arrow keys move it one unit', color: 'var(--vm2-v)', x0: -14, x1: 14, y0: -8, y1: 8, st: 1, get: function(){ return S.v; }, set: function(p){ S.v = p; }, ok: function(p){ return (p[0] || p[1]) && onPlane(p); }, did: 'knob', vt: function(){ return 'v = ' + vT(S.v); } });
    var kK = K.handle(layer, { quiet: true, label: 'The scalar k: drag along the line of u (from −3 to 3)', value: S.k, min: -3, max: 3, step: 0.5,
      at: function(){ return G && G.sx ? [G.sx(S.k * S.u[0]), G.sy(S.k * S.u[1])] : null; }, dir: function(){ return -Math.atan2(S.u[1], S.u[0]) * 180 / PI; },
      pick: function(x, y){ if(!G) return null; var px = G.ix(x), py = G.iy(y), uu = S.u[0] * S.u[0] + S.u[1] * S.u[1], k = Math.max(-3, Math.min(3, Math.round((px * S.u[0] + py * S.u[1]) / uu * 2) / 2)); while(Math.abs(k) > 0 && !onPlaneR([k * S.u[0], k * S.u[1]])) k -= Math.sign(k) * 0.5; return k; },
      keys: function(v, key){ var k = S.k + (key === 'ArrowRight' || key === 'ArrowUp' ? 0.5 : key === 'ArrowLeft' || key === 'ArrowDown' ? -0.5 : NaN); if(!isFinite(k)) return null; k = Math.max(-3, Math.min(3, k)); return onPlaneR([k * S.u[0], k * S.u[1]]) ? k : null; },
      tag: function(){ return 'k = ' + nn(S.k); }, tagSide: function(){ return kSide(); }, bounds: bnd, valuetext: function(){ var ku = VM.scale(S.k, S.u); return 'k = ' + nn(S.k) + ', so k·u = ' + vT(ku); },
      onStart: function(){ hideCue(true); }, onInput: function(v){ S.k = v; S.took = false; placeAll(); draw(); } });
    kK.el.style.setProperty('--cink', 'var(--vm2-w)');
    // the k tag goes on the side away from the tip of u (screen y grows downward)
    function kSide(){ var side = S.u[1] * (1 - S.k) < 0 ? 'up' : 'down'; if(G && G.sy){ var y = G.sy(S.k * S.u[1]); if(side === 'up' && y - 52 < G.paper[1] + 4) side = 'down'; else if(side === 'down' && y + 52 > G.paper[3] - 4) side = 'up'; } return side; }
    // Moving point: the boat on its path (t), the start A and the point at t = 1 for the line
    var boatK = K.handle(layer, { key: 'apprecalc-vectors-matrices-boat', label: 'The boat: drag it along its path; arrow keys change t', value: S.t, min: 0, max: 4, step: 0.05,
      at: function(){ if(!G || !G.sx) return null; var P0 = path(); return [G.sx(P0.x(S.t)), G.sy(P0.y(S.t))]; },
      dir: function(){ var P0 = path(), h = 1e-3, dx = P0.x(Math.min(P0.dom[1], S.t + h)) - P0.x(Math.max(P0.dom[0], S.t - h)), dy = P0.y(Math.min(P0.dom[1], S.t + h)) - P0.y(Math.max(P0.dom[0], S.t - h)); return -Math.atan2(dy, dx) * 180 / PI; },
      pick: function(x, y){ if(!G) return null; var P0 = path(), best = S.t, bd = 1e18; for(var i = 0; i <= 400; i++){ var t = P0.dom[0] + (P0.dom[1] - P0.dom[0]) * i / 400, d = Math.hypot(G.sx(P0.x(t)) - x, G.sy(P0.y(t)) - y) + Math.abs(t - S.t) * 2; if(d < bd){ bd = d; best = t; } } return snapT(best); },
      keys: function(v, k, sh){ var P0 = path(), st = (P0.pi ? PI / 12 : 0.25) * (sh ? 4 : 1); if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(P0.dom[1], snapT(S.t + st)); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(P0.dom[0], snapT(S.t - st)); if(k === 'Home') return P0.dom[0]; if(k === 'End') return P0.dom[1]; return null; },
      tag: function(){ return 't = ' + tLab(S.t); }, tagSide: function(){ return 'up'; }, bounds: bnd, valuetext: function(){ return 't = ' + tLab(S.t) + '. ' + cause.text(); },
      onStart: function(){ hideCue(true); if(player.playing()) player.stop(); }, onInput: function(v){ S.t = v; S.took = false; tourDid('knob'); placeAll(); draw(); } });
    boatK.el.classList.add('vm2-boatk');
    function snapT(t){ var P0 = path(), st = P0.pi ? PI / 24 : 0.05; return Math.max(P0.dom[0], Math.min(P0.dom[1], Math.round(t / st) * st)); }
    function tLab(t){ var P0 = path(); if(P0.pi){ var k = t / (PI / 12); if(Math.abs(k - Math.round(k)) < 1e-6){ k = Math.round(k); if(!k) return '0'; var g = gcdI(k, 12), a = k / g, b = 12 / g; return (a === 1 ? '' : a) + 'π' + (b === 1 ? '' : '/' + b); } return n3(t); } return n3(t); }
    var aK = pointKnob({ quiet: true, label: 'Start of the line, where t = 0: drag it', color: 'var(--vm2-ink)', x0: -6, x1: 6, y0: -5, y1: 5, st: 0.5, get: function(){ return S.A0; }, set: function(p){ S.A0 = p; }, vt: function(){ return 'start ' + '(' + nn(S.A0[0]) + ', ' + nn(S.A0[1]) + ')'; } });
    // the velocity: its arrow is drawn from the boat, and its tip is the knob (so it never sits on the boat)
    var DL = grid2({ x0: -3, x1: 3, y0: -3, y1: 3, st: 0.5 });
    var bK = K.handle(layer, { quiet: true, label: 'The velocity: drag the tip of the green arrow at the boat; arrow keys change it by half a unit', value: DL.of(S.d), min: 0, max: DL.max, step: 1,
      at: function(){ if(!G || !G.sx) return null; var P0 = path(); return [G.sx(P0.x(S.t) + S.d[0]), G.sy(P0.y(S.t) + S.d[1])]; }, dir: function(){ return 0; },
      pick: function(x, y){ if(!G) return null; var P0 = path(), d = snapP(G.ix(x) - P0.x(S.t), G.iy(y) - P0.y(S.t), 0.5, 3); return velOk(d) ? DL.of(d) : null; },
      keys: function(v, k, sh){ var d = S.d.slice(), st = sh ? 1 : 0.5; if(k === 'ArrowRight') d[0] += st; else if(k === 'ArrowLeft') d[0] -= st; else if(k === 'ArrowUp') d[1] += st; else if(k === 'ArrowDown') d[1] -= st; else return null; d = [Math.max(-3, Math.min(3, d[0])), Math.max(-3, Math.min(3, d[1]))]; return velOk(d) ? DL.of(d) : null; },
      bounds: bnd, valuetext: function(){ return 'velocity ' + vT(S.d) + '. ' + cause.text(); },
      onStart: function(){ hideCue(true); if(player.playing()) player.stop(); }, onInput: function(v){ S.d = DL.at(v); S.took = false; placeAll(); draw(); } });
    bK.el.style.setProperty('--cink', 'var(--vm2-w)');
    function velOk(d){ if(!G || !G.k) return d[0] || d[1]; var P0 = path(), tip = [P0.x(S.t) + d[0], P0.y(S.t) + d[1]]; return Math.hypot(d[0], d[1]) * G.k >= 48 && tip[0] > G.X[0] + 0.2 && tip[0] < G.X[1] - 0.2 && tip[1] > G.Y[0] + 0.2 && tip[1] < G.Y[1] - 0.2; }
    // Matrix: the two column tips
    var c1K = pointKnob({ key: 'apprecalc-vectors-matrices-col', label: 'First column of A: where (1, 0) lands. Drag it; arrow keys move it half a unit', color: 'var(--vm2-u)', x0: -4, x1: 4, y0: -4, y1: 4, st: 0.5, ok: function(p){ return !G || !G.X || (Math.abs(p[0]) <= Math.max(3, G.X[1] - 0.2) && Math.abs(p[1]) <= Math.max(3, G.Y[1] - 0.4)); },
      get: function(){ return [S.M[0][0], S.M[1][0]]; }, set: function(p){ S.M[0][0] = p[0]; S.M[1][0] = p[1]; S.mid = 'own'; S.s = 1; S.undo = false; paintSel(); }, did: 'knob', vt: function(){ return 'first column ' + vT([S.M[0][0], S.M[1][0]]); } });
    var c2K = pointKnob({ chip: false, label: 'Second column of A: where (0, 1) lands. Drag it; arrow keys move it half a unit', color: 'var(--vm2-v)', x0: -4, x1: 4, y0: -4, y1: 4, st: 0.5, ok: function(p){ return !G || !G.X || (Math.abs(p[0]) <= Math.max(3, G.X[1] - 0.2) && Math.abs(p[1]) <= Math.max(3, G.Y[1] - 0.4)); },
      get: function(){ return [S.M[0][1], S.M[1][1]]; }, set: function(p){ S.M[0][1] = p[0]; S.M[1][1] = p[1]; S.mid = 'own'; S.s = 1; S.undo = false; paintSel(); }, did: 'knob', vt: function(){ return 'second column ' + vT([S.M[0][1], S.M[1][1]]); } });
    // States: the day, and the two moving chances
    var dayK = K.drag(layer, { key: 'apprecalc-vectors-matrices-day', label: 'Day: how many steps of the matrix', min: 0, max: 12, step: 1, value: 0, track: [0, 0, 10, 0],
      // its own words from the state (never the cause line, which can still be another tab's or situation's)
      valuetext: function(v){ var Tm = TRANS[S.tid], x = stateAt(v); return cap(Tm.step) + ' ' + v + ': ' + Tm.a + ' ' + n3(x[0]) + ', ' + Tm.b + ' ' + n3(x[1]); }, tag: function(v){ return cap(TRANS[S.tid].step) + ' ' + v; }, tagSide: 'up',
      onInput: function(v){ if(player.playing()) player.stop(); goDay(v); tourDid('knob'); } });
    var pK = K.drag(layer, { quiet: true, label: 'Chance that one at A moves to B each step', min: 0.05, max: 0.95, step: 0.05, value: 0.2, track: [0, 0, 10, 0], tag: function(v){ return 'A to B ' + n3(v); }, tagSide: 'up',
      onInput: function(v){ S.p = Math.round((1 - v) * 100) / 100; S.took = false; draw(); } });
    var qK = K.drag(layer, { quiet: true, label: 'Chance that one at B moves to A each step', min: 0.05, max: 0.95, step: 0.05, value: 0.3, track: [0, 0, 10, 0], tag: function(v){ return 'B to A ' + n3(v); }, tagSide: 'down',
      onInput: function(v){ S.q = Math.round(v * 100) / 100; S.took = false; draw(); } });
    function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
    var KNOBS = function(){
      if(S.tab === 'vec') return S.vmode === 'mag' ? [uK] : S.vmode === 'scale' ? [uK, kK] : [uK, vK];
      if(S.tab === 'move') return S.pid === 'line' ? [boatK, aK, bK] : [boatK];
      if(S.tab === 'mat') return [c1K, c2K];
      return [];
    };
    // k·u and its knob stay on the paper: on entering k·u, after u moves elsewhere, or on a resize, |k| comes down by halves
    // (k = 1 is always on the paper, since u is)
    function clampK(){ if(!G || !G.X || S.tab !== 'vec' || S.vmode !== 'scale') return; var k0 = S.k; while(Math.abs(S.k) > 0 && !onPlaneR([S.k * S.u[0], S.k * S.u[1]])) S.k -= Math.sign(S.k) * 0.5; if(S.k !== k0) kK.value(S.k); }
    function placeAll(){
      if(!G) return;
      clampK();
      var on = KNOBS();
      [uK, vK, kK, boatK, aK, bK, c1K, c2K].forEach(function(k){ k.hide(on.indexOf(k) < 0); });
      if(S.tab === 'move' && S.pid === 'line' && G.sx){ var P1 = path(), bx = G.sx(P1.x(S.t)) - G.sx(S.A0[0]), by = G.sy(P1.y(S.t)) - G.sy(S.A0[1]); if(Math.hypot(bx, by) < 48){ aK.hide(true); on = on.filter(function(k){ return k !== aK; }); } }
      on.forEach(function(k){ k.place(); });
      if(S.tab === 'move'){ var P0 = path(); boatK.knob.setAttribute('aria-valuemin', String(P0.dom[0])); boatK.knob.setAttribute('aria-valuemax', String(P0.dom[1])); }
      [dayK, pK, qK].forEach(function(k){ k.el.hidden = S.tab !== 'states'; });
      if(S.tab === 'states' && G.st){ dayK.place(G.st.dayTrack); pK.value(Math.round((1 - S.p) * 100) / 100); qK.value(S.q); pK.place(G.st.pTrack); qK.place(G.st.qTrack); }
      undoB.hidden = S.tab !== 'mat';
      var k = layer.scale();
      Object.keys(PLAY).forEach(function(t){ var pe = PLAY[t].el; pe.hidden = t !== S.tab; pe.style.left = pe.style.right = pe.style.top = pe.style.bottom = ''; PLAY[t].paint(); });
      if(S.tab === 'mat'){ undoB.style.left = ((G.paper[0] + 12) * k) + 'px'; undoB.style.top = ((G.paper[3] - 46) * k) + 'px'; paintUndo(); PLAY.mat.el.style.right = ((G.W - G.paper[2] + 12) * k) + 'px'; PLAY.mat.el.style.top = ((G.paper[3] - 46) * k) + 'px'; }
      if(S.tab === 'move'){ PLAY.move.el.style.right = ((G.W - G.paper[2] + 12) * k) + 'px'; PLAY.move.el.style.top = ((G.paper[1] + 10) * k) + 'px'; }
      if(S.tab === 'states' && G.st){ PLAY.states.el.style.right = ((G.W - G.paper[2] + 12) * k) + 'px'; PLAY.states.el.style.top = ((G.st.dayTrack[1] - 18) * k) + 'px'; }
    }

    /* ---------------------------------------------------- the players: run t (Moving point), carry the plane (Matrix), step the days (States) */
    var TAKE = { move: 'On a line every stretch of time has the same average rates: Δx/Δt and Δy/Δt are the velocity\'s components.', mat: 'The matrix sends (1, 0) and (0, 1) to its columns and every other point along with them; areas are multiplied by |det A|.', states: 'Whatever the start, the counts settle at the steady state, where the moves out of each state balance the moves in.' };
    function mkPlayer(tab, labels, speed, stops){
      var pl = K.player({ min: 0, max: 1, speed: speed, hold: stops ? 0.3 : 0, labels: labels,
        get: function(){ return tab === 'move' ? (S.t - path().dom[0]) / (path().dom[1] - path().dom[0]) : tab === 'mat' ? (S.undo ? 1 - S.s : S.s) : S.day / 12; },
        set: function(v){
          if(tab === 'move'){ var P0 = path(); S.t = P0.dom[0] + (P0.dom[1] - P0.dom[0]) * v; boatK.value(snapT(S.t)); }
          else if(tab === 'mat'){ S.s = v; S.undo = false; }
          else { var d = Math.round(v * 12); if(d !== S.day) goDay(d); dayK.value(S.day); }
          S.took = false; placeAll(); draw();
        },
        stops: stops ? function(){ return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function(d){ return d / 12; }); } : null,
        before: function(){
          if(tab === 'mat'){ cancelAnimationFrame(sRaf); sRaf = 0; if(S.undo){ S.undo = false; S.s = 0; } else if(S.s >= 1 - 1e-9) S.s = 0; }
          else if(tab === 'move'){ if(S.t >= path().dom[1] - 1e-9) S.t = path().dom[0]; }
          else if(S.day >= 12) goDay(0);
          return true;
        },
        onStart: function(){ hideCue(true); tourDid('play'); },
        onEnd: function(){ if(tab === 'mat') S.s = 1; placeAll(); draw(); var t = TAKE[tab]; if(t){ S.took = true; cause.take(t); say(t); } } });
      pl.el.classList.add('is-sm', 'vm2-play'); layer.el.appendChild(pl.el);
      return pl;
    }
    var PLAY = { move: mkPlayer('move', { play: 'Run', again: 'Run again', pause: 'Pause' }, 1 / 4), mat: mkPlayer('mat', { play: 'Carry the plane', again: 'Carry it again', pause: 'Pause' }, 0.7), states: mkPlayer('states', { play: 'Step through time', again: 'Step again', pause: 'Pause', next: 'Next step', rest: 'To the end' }, 1 / 7, true) };
    var player = { playing: function(){ return Object.keys(PLAY).some(function(k){ return PLAY[k].playing(); }); }, stop: function(){ Object.keys(PLAY).forEach(function(k){ if(PLAY[k].playing()) PLAY[k].stop(); }); }, el: null };

    /* ---------------------------------------------------- Matrix: presets, Undo */
    function toMatrix(A, key){
      if(player.playing()) player.stop();
      S.M = A.map(function(r){ return r.slice(); }); S.mid = key || 'own'; S.undo = false; S.took = false;
      paintSel();
      lastWH = ''; layout();
      if(reducedNow()){ S.s = 1; flash(); placeAll(); draw(); return; }
      S.s = 0; animS(1, 700);
    }
    var sRaf = 0;
    function animS(to, dur){
      cancelAnimationFrame(sRaf); var from = S.s, t0 = now();
      (function f(){ var a = Math.min(1, (now() - t0) / dur), e = a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2; S.s = from + (to - from) * e; placeAll(); draw(); if(a < 1) sRaf = requestAnimationFrame(f); else { sRaf = 0; if(to === 0 && S.undo){ placeAll(); draw(); } } })();
    }
    function paintUndo(){
      var D = VM.det(S.M);
      if(Math.abs(D) < 1e-12){ undoB.textContent = 'No inverse: det A = 0'; undoB.disabled = true; return; }
      undoB.disabled = false; undoB.textContent = S.undo && S.s < 0.5 ? 'Do A again' : 'Undo with A⁻¹';
    }
    function undoMove(){
      if(player.playing()) player.stop();
      if(Math.abs(VM.det(S.M)) < 1e-12) return;
      S.took = false;
      if(S.undo && S.s < 0.5){ S.undo = false; if(reducedNow()){ S.s = 1; flash(); placeAll(); draw(); } else animS(1, 700); return; }
      S.undo = true; if(reducedNow()){ S.s = 0; flash(); placeAll(); draw(); } else animS(0, 700);
      say('A inverse undoes the move: every point goes back. ' + cause.text());
    }

    /* ---------------------------------------------------- States: days */
    function stateAt(d){ var x = S.x0.slice(), T0 = [[S.p, S.q], [1 - S.p, 1 - S.q]]; for(var i = 0; i < d; i++) x = VM.apply(T0, x); return x; }
    function goDay(d){
      var prev = S.day; S.day = d; S.took = false;
      if(Math.abs(d - prev) === 1 && !reducedNow()){ S.fly = { from: prev, to: d, t0: now(), d: 650 }; flyTick(); }
      else { S.fly = null; if(d !== prev) flash(); }
      placeAll(); draw();
      if(d >= 12){ cause.take(TAKE.states); say(TAKE.states); }
    }
    var fRaf = 0;
    function flyTick(){ cancelAnimationFrame(fRaf); (function f(){ draw(); if(S.fly && now() - S.fly.t0 < S.fly.d) fRaf = requestAnimationFrame(f); else { S.fly = null; draw(); } })(); }

    /* ---------------------------------------------------- labels */
    var MC = null, MW = {};
    function textW(s, fs, w){ fs = fs || 13; var key = fs + '|' + (w || 800) + '|' + s; if(MW[key]) return MW[key]; if(!MC){ try{ MC = document.createElement('canvas').getContext('2d'); }catch(e){} } var v = String(s).length * fs * 0.62;
      if(MC){ MC.font = (w || 800) + ' ' + fs + 'px ' + (getComputedStyle(svg).fontFamily || 'sans-serif'); v = MC.measureText(String(s)).width; } return (MW[key] = v); }
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 5 <= c[0] || c[2] + 5 <= b[0] || b[3] + 5 <= c[1] || c[3] + 5 <= b[1]); }); }
    function inside(b){ return b[0] >= G.paper[0] + 2 && b[1] >= G.paper[1] + 2 && b[2] <= G.paper[2] - 2 && b[3] <= G.paper[3] - 2; }
    function lab(o, s, cls, cands, pill, fs){
      fs = fs || 13; var w = textW(s, fs) + (pill ? 18 : 6), h = pill ? 22 : 16;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w : an === 'middle' ? c[0] - w / 2 : c[0], b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(!inside(b) || hits(b)) continue;
        BOX.push(b);
        o.push('<g class="vm2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + h + '" rx="11"/>' : '') + '<text class="vm2-lt" x="' + r1(b[0] + w / 2) + '" y="' + r1(c[1] + fs * 0.35) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(s) + '</text></g>');
        return b;
      }
      return null;
    }
    // candidate spots around a point, away from a direction (dx, dy) in pixels
    function around(x, y, dx, dy, r){ r = r || 26; var L0 = Math.hypot(dx, dy) || 1, ux = dx / L0, uy = dy / L0; return [[x + ux * r, y + uy * r, Math.abs(ux) < 0.4 ? 'middle' : ux > 0 ? 'start' : 'end'], [x - uy * r, y + ux * r, 'middle'], [x + uy * r, y - ux * r, 'middle'], [x + r, y - r * 0.8, 'start'], [x - r, y - r * 0.8, 'end'], [x + r, y + r * 0.9, 'start'], [x - r, y + r * 0.9, 'end']]; }
    function arrow2(a, b, cls, w){
      var x1 = G.sx(a[0]), y1 = G.sy(a[1]), x2 = G.sx(b[0]), y2 = G.sy(b[1]), dx = x2 - x1, dy = y2 - y1, L0 = Math.hypot(dx, dy);
      if(L0 < 2) return '<circle class="vm2-dot ' + cls + '" cx="' + r1(x1) + '" cy="' + r1(y1) + '" r="4"/>';
      var ux = dx / L0, uy = dy / L0, hl = Math.min(15, L0 * 0.45), hw = hl * 0.55, bx = x2 - ux * hl, by = y2 - uy * hl;
      return '<g class="vm2-ar ' + cls + '"><line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(bx + ux * 2) + '" y2="' + r1(by + uy * 2) + '" style="stroke-width:' + (w || 4) + 'px"/><path d="M' + r1(x2) + ' ' + r1(y2) + 'L' + r1(bx - uy * hw) + ' ' + r1(by + ux * hw) + 'L' + r1(bx + uy * hw) + ' ' + r1(by - ux * hw) + 'Z"/></g>';
    }
    function paperGrid(o, labels){
      var g = G, X = g.X, Y = g.Y, lines = [], lab0 = [];
      o.push('<rect class="vm2-desk" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/><rect class="vm2-paper" x="' + r1(g.paper[0]) + '" y="' + r1(g.paper[1]) + '" width="' + r1(g.paper[2] - g.paper[0]) + '" height="' + r1(g.paper[3] - g.paper[1]) + '" rx="10" filter="url(#' + id + '-sh)"/>');
      if(!g.sx) return;
      var st = g.k < 26 ? 2 : 1;
      for(var x = Math.ceil(X[0]); x <= X[1]; x++) lines.push('<line' + (x === 0 ? ' class="vm2-ax"' : '') + ' x1="' + r1(g.sx(x)) + '" y1="' + r1(g.box.y0) + '" x2="' + r1(g.sx(x)) + '" y2="' + r1(g.box.y0 + g.box.h) + '"/>');
      for(var y = Math.ceil(Y[0]); y <= Y[1]; y++) lines.push('<line' + (y === 0 ? ' class="vm2-ax"' : '') + ' x1="' + r1(g.box.x0) + '" y1="' + r1(g.sy(y)) + '" x2="' + r1(g.box.x0 + g.box.w) + '" y2="' + r1(g.sy(y)) + '"/>');
      o.push('<g class="vm2-grid">' + lines.join('') + '</g>');
      if(labels === false) return;
      var ty = Math.max(g.box.y0 + 12, Math.min(g.box.y0 + g.box.h - 4, g.sy(0) + 15)), tx = Math.max(g.box.x0 + 16, Math.min(g.box.x0 + g.box.w - 2, g.sx(0) - 5));
      for(x = Math.ceil(X[0] + 0.4); x <= X[1] - 0.4; x++) if(x && x % st === 0){ var s = mn(String(x)), bx = [g.sx(x) - textW(s, 11.5, 700) / 2 - 2, ty - 12, g.sx(x) + textW(s, 11.5, 700) / 2 + 2, ty + 4]; if(hits(bx)) continue; BOX.push(bx); lab0.push('<text x="' + r1(g.sx(x)) + '" y="' + r1(ty) + '" text-anchor="middle">' + s + '</text>'); }
      for(y = Math.ceil(Y[0] + 0.4); y <= Y[1] - 0.4; y++) if(y && y % st === 0){ var s2 = mn(String(y)), by = [tx - textW(s2, 11.5, 700) - 2, g.sy(y) - 8, tx + 2, g.sy(y) + 8]; if(hits(by)) continue; BOX.push(by); lab0.push('<text x="' + r1(tx) + '" y="' + r1(g.sy(y) + 4) + '" text-anchor="end">' + s2 + '</text>'); }
      o.push('<g class="vm2-tk">' + lab0.join('') + '</g>');
    }

    /* ---------------------------------------------------- TAB 1: vectors */
    function drawVec(o, L){
      var g = G, u = S.u, v = S.v, O = [0, 0], m = S.vmode;
      var tipPx = function(p){ return [g.sx(p[0]), g.sy(p[1])]; }, pu = tipPx(u), pv = tipPx(v), po = tipPx(O);
      if(m === 'mag'){
        // the legs: x along the axis, y straight up; the angle from the positive x-axis; the arrow
        o.push('<line class="vm2-leg is-x" x1="' + r1(po[0]) + '" y1="' + r1(po[1]) + '" x2="' + r1(pu[0]) + '" y2="' + r1(po[1]) + '"/><line class="vm2-leg is-y" x1="' + r1(pu[0]) + '" y1="' + r1(po[1]) + '" x2="' + r1(pu[0]) + '" y2="' + r1(pu[1]) + '"/>');
        var th = VM.angle(u), ar = Math.min(34, Math.hypot(pu[0] - po[0], pu[1] - po[1]) * 0.45), large = th > PI ? 1 : 0, ae = [po[0] + ar * Math.cos(th), po[1] - ar * Math.sin(th)];
        if(th > 0.01) o.push('<path class="vm2-ang" d="M' + r1(po[0] + ar) + ' ' + r1(po[1]) + 'A' + r1(ar) + ' ' + r1(ar) + ' 0 ' + large + ' 0 ' + r1(ae[0]) + ' ' + r1(ae[1]) + '"/>');
        o.push(arrow2(O, u, 'is-u', 4.5));
        BOX.push([pu[0] - 20, pu[1] - 20, pu[0] + 20, pu[1] + 20], [po[0] - 6, po[1] - 6, po[0] + 6, po[1] + 6]);
        L.push(['u ' + vT(u), 'is-u', around(pu[0], pu[1], pu[0] - po[0], pu[1] - po[1], 34).concat(around(pu[0], pu[1], pu[0] - po[0], pu[1] - po[1], 56)), true, 8]);
        if(u[0]) L.push(['x: ' + nn(u[0]), 'is-x', [[(po[0] + pu[0]) / 2, po[1] + (u[1] >= 0 ? 34 : -32), 'middle'], [(po[0] + pu[0]) / 2, po[1] + (u[1] >= 0 ? -16 : 18), 'middle'], [(po[0] + pu[0]) / 2, po[1] + (u[1] >= 0 ? 52 : -50), 'middle']], false, 6]);
        if(u[1]) L.push(['y: ' + nn(u[1]), 'is-y', [[pu[0] + (u[0] >= 0 ? 10 : -10), (po[1] + pu[1]) / 2, u[0] >= 0 ? 'start' : 'end'], [pu[0] + (u[0] >= 0 ? -10 : 10), (po[1] + pu[1]) / 2, u[0] >= 0 ? 'end' : 'start']], false, 6]);
        var mid = [(po[0] + pu[0]) / 2, (po[1] + pu[1]) / 2], nx = -(pu[1] - po[1]), ny = pu[0] - po[0], nl = Math.hypot(nx, ny) || 1;
        L.push(['|u| ' + magT(u), 'is-u', [[mid[0] + nx / nl * 24, mid[1] + ny / nl * 24, 'middle'], [mid[0] - nx / nl * 24, mid[1] - ny / nl * 24, 'middle']], false, 7]);
        if(th > 0.01){ var lp = [po[0] + (ar + 18) * Math.cos(th / 2), po[1] - (ar + 18) * Math.sin(th / 2)], cs = Math.cos(th / 2) >= 0 ? 'start' : 'end'; L.push(['θ ' + angT(th), 'is-ang', [[lp[0], lp[1], cs], [lp[0] + (cs === 'start' ? 8 : -8), lp[1] - 14, cs], [lp[0] + (cs === 'start' ? 10 : -10), lp[1] + 16, cs], [po[0] + (cs === 'start' ? 46 : -46), po[1] - 46, cs]], false, 7]); }
        return;
      }
      if(m === 'add'){
        var w = VM.add(u, v), pw = tipPx(w);
        o.push('<path class="vm2-para" d="M' + r1(po[0]) + ' ' + r1(po[1]) + 'L' + r1(pu[0]) + ' ' + r1(pu[1]) + 'L' + r1(pw[0]) + ' ' + r1(pw[1]) + 'L' + r1(pv[0]) + ' ' + r1(pv[1]) + 'Z"/>');
        o.push(arrow2(u, w, 'is-v is-copy', 3.5), arrow2(O, v, 'is-v', 4.5), arrow2(O, u, 'is-u', 4.5), arrow2(O, w, 'is-w', 5));
        BOX.push([pu[0] - 20, pu[1] - 20, pu[0] + 20, pu[1] + 20], [pv[0] - 20, pv[1] - 20, pv[0] + 20, pv[1] + 20], [pw[0] - 12, pw[1] - 12, pw[0] + 12, pw[1] + 12]);
        L.push(['u + v ' + vT(w), 'is-w', around(pw[0], pw[1], pw[0] - po[0], pw[1] - po[1], 28), true, 9]);
        L.push(['u ' + vT(u), 'is-u', around(pu[0], pu[1], pu[0] - po[0], pu[1] - po[1], 34), true, 8]);
        L.push(['v ' + vT(v), 'is-v', around(pv[0], pv[1], pv[0] - po[0], pv[1] - po[1], 34), true, 8]);
        return;
      }
      if(m === 'scale'){
        var ku = VM.scale(S.k, u), pk = tipPx(ku), far = 9, a = tipPx(VM.scale(-far, u)), b = tipPx(VM.scale(far, u));
        o.push('<line class="vm2-line" x1="' + r1(a[0]) + '" y1="' + r1(a[1]) + '" x2="' + r1(b[0]) + '" y2="' + r1(b[1]) + '" clip-path="url(#' + id + '-clip)"/>');
        o.push(arrow2(O, ku, 'is-w', 6.5), arrow2(O, u, 'is-u', 4));
        BOX.push([pu[0] - 20, pu[1] - 20, pu[0] + 20, pu[1] + 20], [pk[0] - 14, pk[1] - 14, pk[0] + 14, pk[1] + 14]);
        L.push([(S.k === 1 ? '' : S.k === -1 ? '−' : nn(S.k)) + 'u ' + vT(ku), 'is-w', around(pk[0], pk[1], pk[0] - po[0] || 1, pk[1] - po[1], 40).reverse(), true, 9]);
        L.push(['u ' + vT(u), 'is-u', around(pu[0], pu[1], pu[0] - po[0], pu[1] - po[1], 34), true, 8]);
        return;
      }
      // dot: the shadow of u on the line of v, the right angle, the angle between them
      var vv = v[0] * v[0] + v[1] * v[1], dt = VM.dot(u, v), sh = VM.scale(dt / vv, v), ps = tipPx(sh), th2 = Math.acos(Math.max(-1, Math.min(1, dt / (VM.mag(u) * VM.mag(v)))));
      var la = tipPx(VM.scale(-9, v)), lb = tipPx(VM.scale(9, v));
      o.push('<line class="vm2-line" x1="' + r1(la[0]) + '" y1="' + r1(la[1]) + '" x2="' + r1(lb[0]) + '" y2="' + r1(lb[1]) + '" clip-path="url(#' + id + '-clip)"/>');
      o.push('<line class="vm2-drop" x1="' + r1(pu[0]) + '" y1="' + r1(pu[1]) + '" x2="' + r1(ps[0]) + '" y2="' + r1(ps[1]) + '"/>');
      if(Math.hypot(ps[0] - po[0], ps[1] - po[1]) > 3 && Math.hypot(pu[0] - ps[0], pu[1] - ps[1]) > 12){
        var e1 = [(po[0] - ps[0]), (po[1] - ps[1])], e2 = [(pu[0] - ps[0]), (pu[1] - ps[1])], l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1, q = 9;
        o.push('<path class="vm2-right" d="M' + r1(ps[0] + e1[0] / l1 * q) + ' ' + r1(ps[1] + e1[1] / l1 * q) + 'L' + r1(ps[0] + e1[0] / l1 * q + e2[0] / l2 * q) + ' ' + r1(ps[1] + e1[1] / l1 * q + e2[1] / l2 * q) + 'L' + r1(ps[0] + e2[0] / l2 * q) + ' ' + r1(ps[1] + e2[1] / l2 * q) + '"/>');
      }
      o.push('<line class="vm2-shadow' + (dt < 0 ? ' is-neg' : '') + '" x1="' + r1(po[0]) + '" y1="' + r1(po[1]) + '" x2="' + r1(ps[0]) + '" y2="' + r1(ps[1]) + '"/>');
      var au = VM.angle(u), av = VM.angle(v), ar2 = 30, d0 = av - au; while(d0 > PI) d0 -= 2 * PI; while(d0 < -PI) d0 += 2 * PI;
      var a0 = d0 > 0 ? au : av, a1 = a0 + Math.abs(d0), pa = [po[0] + ar2 * Math.cos(a0), po[1] - ar2 * Math.sin(a0)], pb = [po[0] + ar2 * Math.cos(a1), po[1] - ar2 * Math.sin(a1)];
      if(Math.abs(d0) > 0.05) o.push('<path class="vm2-ang" d="M' + r1(pa[0]) + ' ' + r1(pa[1]) + 'A' + ar2 + ' ' + ar2 + ' 0 ' + (Math.abs(d0) > PI ? 1 : 0) + ' 0 ' + r1(pb[0]) + ' ' + r1(pb[1]) + '"/>');
      o.push(arrow2(O, v, 'is-v', 4.5), arrow2(O, u, 'is-u', 4.5));
      BOX.push([pu[0] - 20, pu[1] - 20, pu[0] + 20, pu[1] + 20], [pv[0] - 20, pv[1] - 20, pv[0] + 20, pv[1] + 20], [ps[0] - 5, ps[1] - 5, ps[0] + 5, ps[1] + 5]);
      L.push(['u ' + vT(u), 'is-u', around(pu[0], pu[1], pu[0] - po[0], pu[1] - po[1], 34), true, 8]);
      L.push(['v ' + vT(v), 'is-v', around(pv[0], pv[1], pv[0] - po[0], pv[1] - po[1], 34), true, 8]);
      // |v| beside v (away from u first), so u · v = shadow × |v| can be checked on the picture
      var vnx = -(pv[1] - po[1]), vny = pv[0] - po[0], vnl = Math.hypot(vnx, vny) || 1, vs = (pu[0] - po[0]) * vnx + (pu[1] - po[1]) * vny > 0 ? -1 : 1, vc = [];
      [1, -1].forEach(function(sd){ [0.5, 0.7, 0.3, 0.85].forEach(function(f){ [22, 40].forEach(function(r){ vc.push([po[0] + (pv[0] - po[0]) * f + vnx / vnl * r * vs * sd, po[1] + (pv[1] - po[1]) * f + vny / vnl * r * vs * sd, 'middle']); }); }); });
      L.push(['|v| ' + eq3(VM.mag(v)), 'is-v', vc, false, 7]);
      var am = (a0 + a1) / 2, lp2 = [po[0] + (ar2 + 18) * Math.cos(am), po[1] - (ar2 + 18) * Math.sin(am)];
      if(Math.abs(d0) > 0.05) L.push(['θ ' + angT(th2), 'is-ang', [[lp2[0], lp2[1], 'middle'], [lp2[0] + 14, lp2[1] + 12, 'start'], [lp2[0] - 14, lp2[1] - 12, 'end']], false, 7]);
      var sm = [(po[0] + ps[0]) / 2, (po[1] + ps[1]) / 2], dv = [lb[0] - la[0], lb[1] - la[1]], dl = Math.hypot(dv[0], dv[1]) || 1, nx2 = -dv[1] / dl, ny2 = dv[0] / dl, side = (pu[0] - ps[0]) * nx2 + (pu[1] - ps[1]) * ny2 > 0 ? -1 : 1;
      L.push(['shadow ' + eq3(dt / Math.sqrt(vv)), 'is-sh', [[sm[0] + nx2 * 20 * side, sm[1] + ny2 * 20 * side, 'middle'], [sm[0] + nx2 * 40 * side, sm[1] + ny2 * 40 * side, 'middle'], [sm[0] - nx2 * 22 * side, sm[1] - ny2 * 22 * side, 'middle']], false, 6]);
    }
    function causeVec(){
      var u = S.u, v = S.v, m = S.vmode;
      if(m === 'mag'){ var th = VM.angle(u); cause.set([{ t: 'u ' + vT(u), role: 'u' }, { t: '|u| = √(' + pr(u[0]) + '² + ' + pr(u[1]) + '²) ' + magT(u).replace(/^= /, '= ').replace('= √', '= √'), role: 'u', say: 'magnitude ' + magT(u) }, { t: 'direction θ ' + angT(th), role: 'ang' }]); return; }
      if(m === 'add'){ var w = VM.add(u, v); cause.set([{ t: 'u ' + vT(u) + ' + v ' + vT(v), role: 'u' }, { t: 'add the x\'s and the y\'s', role: 'ink' }, { t: 'u + v = ' + vT(w), role: 'w' }]); return; }
      if(m === 'scale'){ var ku = VM.scale(S.k, u), k = S.k; cause.set([{ t: 'k = ' + nn(k), role: 'w' }, { t: 'each component × ' + nn(k), role: 'ink' }, { t: (k === 1 ? '' : k === -1 ? '−' : nn(k)) + 'u = ' + vT(ku), role: 'w' }, { t: k === 0 ? 'the zero vector' : (Math.abs(k) === 1 ? 'same length' : Math.abs(k) > 1 ? nn(Math.abs(k)) + ' times as long' : nn(Math.abs(k)) + ' as long') + (k < 0 ? ', opposite way' : ', same way'), role: 'w' }]); return; }
      var d = VM.dot(u, v);
      cause.set([{ t: 'u · v = ' + pr(u[0]) + '(' + nn(v[0]) + ') + ' + pr(u[1]) + '(' + nn(v[1]) + ') = ' + nn(d), role: 'ink' }, { t: d > 0 ? 'positive: θ < π/2' : d < 0 ? 'negative: θ > π/2' : 'zero: perpendicular', role: 'ang' }, { t: 'u · v = shadow × |v|, |v| ' + magT(v), role: 'sh' }]);
    }

    /* ---------------------------------------------------- TAB 2: moving point */
    function drawMove(o, L){
      var g = G, P0 = path(), t = S.t, t0 = P0.dom[0], p0 = [P0.x(t0), P0.y(t0)], pt = [P0.x(t), P0.y(t)];
      o.push('<path class="vm2-wake" d="' + pathD(g, P0.x, P0.y, P0.dom[0], P0.dom[1], 240) + '"/>');
      o.push('<path class="vm2-trail" d="' + pathD(g, P0.x, P0.y, t0, Math.max(t0 + 1e-6, t), 160) + '"/>');
      // time marks
      var marks = P0.pi ? [0, 1, 2, 3, 4].map(function(k){ return k * PI / 2; }) : [0, 1, 2, 3, 4].filter(function(k){ return k <= P0.dom[1] + 1e-9; });
      marks.forEach(function(tm){ if(tm > P0.dom[1] + 1e-9) return; var q = [g.sx(P0.x(tm)), g.sy(P0.y(tm))]; o.push('<circle class="vm2-tick" cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="4"/>'); BOX.push([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5]); });
      // the legs of the trip from t = 0: Δx then Δy
      var a = [g.sx(p0[0]), g.sy(p0[1])], b = [g.sx(pt[0]), g.sy(pt[1])];
      if(t > t0 + 1e-6){
        o.push('<line class="vm2-leg is-x" x1="' + r1(a[0]) + '" y1="' + r1(a[1]) + '" x2="' + r1(b[0]) + '" y2="' + r1(a[1]) + '"/><line class="vm2-leg is-y" x1="' + r1(b[0]) + '" y1="' + r1(a[1]) + '" x2="' + r1(b[0]) + '" y2="' + r1(b[1]) + '"/>');
        o.push(arrow2(p0, pt, 'is-disp', 3));
        var dx = pt[0] - p0[0], dy = pt[1] - p0[1];
        if(Math.abs(dx) > 0.05) L.push(['Δx ' + eq3(dx).replace('= ', '= ').replace(/^≈ /, '≈ '), 'is-x', [[(a[0] + b[0]) / 2, a[1] + (dy >= 0 ? 18 : -16), 'middle'], [(a[0] + b[0]) / 2, a[1] + (dy >= 0 ? -16 : 18), 'middle']], false, 6]);
        if(Math.abs(dy) > 0.05) L.push(['Δy ' + eq3(dy), 'is-y', [[b[0] + (dx >= 0 ? 10 : -10), (a[1] + b[1]) / 2, dx >= 0 ? 'start' : 'end'], [b[0] + (dx >= 0 ? -10 : 10), (a[1] + b[1]) / 2, dx >= 0 ? 'end' : 'start']], false, 6]);
      }
      if(P0.line){ o.push(arrow2(pt, [pt[0] + S.d[0], pt[1] + S.d[1]], 'is-vel', 3)); var tip = [g.sx(pt[0] + S.d[0]), g.sy(pt[1] + S.d[1])]; L.push(['velocity ' + vT(S.d), 'is-vel', around(tip[0], tip[1], tip[0] - b[0], tip[1] - b[1], 30), false, 5]); }
      // the boat: a drawn hull pointing along the path
      var h = 1e-3, ddx = P0.x(Math.min(P0.dom[1], t + h)) - P0.x(Math.max(P0.dom[0], t - h)), ddy = P0.y(Math.min(P0.dom[1], t + h)) - P0.y(Math.max(P0.dom[0], t - h)), ang = -Math.atan2(ddy, ddx) * 180 / PI;
      o.push('<g class="vm2-boat" transform="translate(' + r1(b[0]) + ' ' + r1(b[1]) + ') rotate(' + r1(ang) + ')"><path class="vm2-hull" d="M-32 -12 L16 -12 Q38 0 16 12 L-32 12 Q-37 0 -32 -12Z"/><path class="vm2-deck" d="M-22 -6 L6 -6 L6 6 L-22 6Z"/><path class="vm2-mast" d="M-8 0 L-8 -1"/></g>');
      BOX.push([b[0] - 38, b[1] - 30, b[0] + 38, b[1] + 30], [a[0] - 6, a[1] - 6, a[0] + 6, a[1] + 6]);
      L.push(['(' + n3(pt[0]) + ', ' + n3(pt[1]) + ')', 'is-pt', around(b[0], b[1], b[0] - a[0] || 1, b[1] - a[1], 40), true, 8]);
      if(P0.line){ var pa = [g.sx(S.A0[0]), g.sy(S.A0[1])]; L.push(['start, t = 0', 'is-ink', around(pa[0], pa[1], -(b[0] - pa[0]) || -1, -(b[1] - pa[1]), 24), false, 4]); }
      // the formulas, on the paper under the plane
      var fy = g.box.y0 + g.box.h + 30, fx = (P0.line ? 'x(t) = ' + nn(S.A0[0]) + sgnT(S.d[0]) + 't,  y(t) = ' + nn(S.A0[1]) + sgnT(S.d[1]) + 't' : 'x(t) = ' + texPlain(P0.tex.x) + ',  y(t) = ' + texPlain(P0.tex.y));
      L.push([fx, 'is-form', [[(g.paper[0] + g.paper[2]) / 2, fy, 'middle']], false, 10, g.phone ? 13 : 14]);
    }
    function sgnT(c){ return (c < 0 ? ' − ' : ' + ') + (Math.abs(c) === 1 ? '' : nn(Math.abs(c))); }
    function texPlain(t){ return X && X.plain ? X.plain('$' + t + '$').replace(/\s+/g, ' ').trim().replace(/-/g, '−') : t; }
    function causeMove(){
      var P0 = path(), t = S.t, t0 = P0.dom[0], dx = P0.x(t) - P0.x(t0), dy = P0.y(t) - P0.y(t0), dtt = t - t0;
      var parts = [{ t: 't = ' + tLab(t), role: 'm' }, { t: 'x = ' + n3(P0.x(t)) + ', y = ' + n3(P0.y(t)), role: 'pt' }];
      if(dtt > 1e-6) parts.push({ t: 'on [0, ' + tLab(t) + ']: Δx/Δt ' + eq3(dx / dtt) + ', Δy/Δt ' + eq3(dy / dtt), role: 'x' });
      cause.set(parts);
    }

    /* ---------------------------------------------------- TAB 3: a matrix moves the plane */
    function curM(){ var A = S.M, s = S.s; return [[1 - s + s * A[0][0], s * A[0][1]], [s * A[1][0], 1 - s + s * A[1][1]]]; }
    var HOUSE = [[0.15, 0], [0.85, 0], [0.85, 0.6], [0.5, 0.95], [0.15, 0.6]], DOOR = [[0.42, 0], [0.6, 0], [0.6, 0.35], [0.42, 0.35]];
    function drawMat(o, L){
      var g = G, B = curM(), Xr = g.X, Yr = g.Y, out = [];
      var mp = function(p){ var q = VM.apply(B, p); return [g.sx(q[0]), g.sy(q[1])]; };
      // the floor carried by the matrix: the tile lines x = i and y = j, each a straight line through the plane
      o.push('<g clip-path="url(#' + id + '-clip)">');
      for(var i = -10; i <= 10; i++){ var a1 = mp([i, -12]), b1 = mp([i, 12]), a2 = mp([-12, i]), b2 = mp([12, i]); out.push('<line class="vm2-tile' + (i === 0 ? ' is-0' : '') + '" x1="' + r1(a1[0]) + '" y1="' + r1(a1[1]) + '" x2="' + r1(b1[0]) + '" y2="' + r1(b1[1]) + '"/><line class="vm2-tile' + (i === 0 ? ' is-0' : '') + '" x1="' + r1(a2[0]) + '" y1="' + r1(a2[1]) + '" x2="' + r1(b2[0]) + '" y2="' + r1(b2[1]) + '"/>'); }
      o.push(out.join(''));
      var sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(mp), D = VM.det(B);
      o.push('<path class="vm2-unit' + (D < -1e-9 ? ' is-flip' : '') + '" d="M' + sq.map(function(q){ return r1(q[0]) + ' ' + r1(q[1]); }).join('L') + 'Z"/>');
      o.push('<path class="vm2-house" d="M' + HOUSE.map(mp).map(function(q){ return r1(q[0]) + ' ' + r1(q[1]); }).join('L') + 'Z"/><path class="vm2-door" d="M' + DOOR.map(mp).map(function(q){ return r1(q[0]) + ' ' + r1(q[1]); }).join('L') + 'Z"/>');
      o.push('</g>');
      var c1 = [B[0][0], B[1][0]], c2 = [B[0][1], B[1][1]];
      o.push(arrow2([0, 0], c1, 'is-u', 4.5), arrow2([0, 0], c2, 'is-v', 4.5));
      var p1 = [g.sx(c1[0]), g.sy(c1[1])], p2 = [g.sx(c2[0]), g.sy(c2[1])], po = [g.sx(0), g.sy(0)], ct = mp([0.5, 0.5]);
      BOX.push([p1[0] - 20, p1[1] - 20, p1[0] + 20, p1[1] + 20], [p2[0] - 20, p2[1] - 20, p2[0] + 20, p2[1] + 20]);
      if(S.s > 0.98 || S.s < 0.02 || true){
        L.push([vT(c1), 'is-u', around(p1[0], p1[1], p1[0] - po[0] || 1, p1[1] - po[1], 32), true, 7]);
        L.push([vT(c2), 'is-v', around(p2[0], p2[1], p2[0] - po[0], p2[1] - po[1] || -1, 32), true, 7]);
      }
      var aD = Math.abs(D), at = aD < 1e-9 ? 'area 0: squashed' : 'area ' + n3(aD) + (D < 0 ? ', flipped' : '');
      // on the tile first (its middle, then nearer each side), beside it, and last beside the matrix printed at the top
      var inT = [[0.5, 0.5], [0.5, 0.25], [0.5, 0.75], [0.25, 0.5], [0.75, 0.5], [0.3, 0.3], [0.7, 0.7], [0.3, 0.7], [0.7, 0.3]].map(function(p){ var q = mp(p); return [q[0], q[1], 'middle']; });
      var Am = S.M, fsA = g.phone ? 14 : 15, mRight = g.paper[0] + 16 + textW('A =', fsA) + 8 + Math.max(textW(nn(Am[0][0]), fsA), textW(nn(Am[1][0]), fsA)) + Math.max(textW(nn(Am[0][1]), fsA), textW(nn(Am[1][1]), fsA)) + 24 + 24;
      L.push([at, 'is-area', inT.concat([[ct[0], ct[1] - 26, 'middle'], [ct[0], ct[1] + 26, 'middle'], [ct[0] + 40, ct[1], 'start'], [ct[0] - 40, ct[1], 'end'], [ct[0], ct[1] - 50, 'middle'], [ct[0], ct[1] + 50, 'middle'], [mRight, g.paper[1] + 30, 'start'], [g.paper[0] + 16, g.paper[1] + 70, 'start']]), true, 7.5]);
      // the matrix itself, columns in their colors, at the top of the paper
      var A = S.M, mx = g.paper[0] + 16, my = g.paper[1] + 30, fs = g.phone ? 14 : 15, cw = Math.max(textW(nn(A[0][0]), fs), textW(nn(A[1][0]), fs)) + 12, cw2 = Math.max(textW(nn(A[0][1]), fs), textW(nn(A[1][1]), fs)) + 12, wA = textW('A =', fs) + 8;
      var x0 = mx + wA, h = 38;
      o.push('<text class="vm2-mtx" x="' + r1(mx) + '" y="' + r1(my + 5) + '" style="font-size:' + fs + 'px">A =</text><path class="vm2-brk" d="M' + r1(x0 + 6) + ' ' + r1(my - h / 2) + 'h-6v' + h + 'h6M' + r1(x0 + cw + cw2 + 6) + ' ' + r1(my - h / 2) + 'h6v' + h + 'h-6"/>');
      o.push('<text class="vm2-mtx is-u" x="' + r1(x0 + 6 + cw / 2) + '" y="' + r1(my - 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + nn(A[0][0]) + '</text><text class="vm2-mtx is-u" x="' + r1(x0 + 6 + cw / 2) + '" y="' + r1(my + 14) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + nn(A[1][0]) + '</text>');
      o.push('<text class="vm2-mtx is-v" x="' + r1(x0 + 6 + cw + cw2 / 2) + '" y="' + r1(my - 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + nn(A[0][1]) + '</text><text class="vm2-mtx is-v" x="' + r1(x0 + 6 + cw + cw2 / 2) + '" y="' + r1(my + 14) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + nn(A[1][1]) + '</text>');
      BOX.push([mx - 4, my - h / 2 - 4, x0 + cw + cw2 + 16, my + h / 2 + 4]);
      var Ai = VM.inverse(A);
      if(S.undo && Ai){ var t2 = 'A⁻¹ = [' + n3(Ai[0][0]) + ', ' + n3(Ai[0][1]) + '; ' + n3(Ai[1][0]) + ', ' + n3(Ai[1][1]) + ']'; L.push([t2, 'is-inv', [[x0 + cw + cw2 + 24, my, 'start'], [mx, my + h / 2 + 18, 'start']], false, 9]); }
    }
    function pr(x){ return x < 0 ? '(' + nn(x) + ')' : nn(x); }
    function causeMat(){
      var A = S.M, D = VM.det(A), parts = G && G.phone ? [] : [{ t: 'columns ' + vT([A[0][0], A[1][0]]) + ' and ' + vT([A[0][1], A[1][1]]), role: 'u' }];
      parts.push({ t: 'det A = ' + pr(A[0][0]) + '(' + nn(A[1][1]) + ') − ' + pr(A[0][1]) + '(' + nn(A[1][0]) + ') = ' + nn(D), role: 'ink' });
      parts.push({ t: Math.abs(D) < 1e-12 ? 'squashed onto a line: no inverse' : 'areas × ' + n3(Math.abs(D)) + (D < 0 ? ', flipped' : ''), role: 'area' });
      if(S.undo && S.s < 0.5 && Math.abs(D) > 1e-12) parts.push({ t: 'A⁻¹ puts every point back', role: 'inv' });
      cause.set(parts);
    }

    /* ---------------------------------------------------- TAB 4: states (a transition matrix) */
    function geoStates(){
      var g = G, b = g.box, ph = g.phone, cx = (b.x0 + b.x0 + b.w) / 2, top = b.y0 + 54;
      var rackW = Math.min(ph ? 120 : 190, b.w * 0.3), rackH = ph ? 130 : 150, gap = Math.max(ph ? 80 : 160, b.w - 2 * rackW - (ph ? 40 : 120));
      var ax = cx - gap / 2 - rackW, bx = cx + gap / 2;
      var st = { A: [ax, top, ax + rackW, top + rackH], B: [bx, top, bx + rackW, top + rackH] };
      var chartT = top + rackH + 84, chartB = b.y0 + b.h - 64;
      st.chart = [b.x0 + (ph ? 34 : 50), chartT, b.x0 + b.w - 16, chartB];
      st.dayTrack = [st.chart[0] + 10, b.y0 + b.h - 22, st.chart[2] - (ph ? 150 : 190), b.y0 + b.h - 22];
      // the chance knobs sit high enough that the A to B tag clears the count printed at the top of each rack
      st.pTrack = [st.A[2] + 18, top + 29, st.B[0] - 18, top + 29];
      st.qTrack = [st.A[2] + 18, top + 81, st.B[0] - 18, top + 81];
      // one drawn icon stands for `per` of them, chosen so the larger total fits a rack (both racks drawn to one scale)
      var gr = rackGrid(st.A), N = S.x0[0] + S.x0[1];
      st.per = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].filter(function(n){ return Math.round(N / n) <= gr.cap; })[0] || 1000;
      g.st = st;
    }
    // a rack's grid of icon places: rows from the bottom up to 44 below its top (the count is printed above them)
    // rows 14 apart for bikes (10 tall), 15 apart for phones (11 tall): a gap between rows so the icons can be counted
    function rowP(){ return TRANS[S.tid].things === 'customers' ? 15 : 14; }
    function rackGrid(box){ var cols = Math.max(1, Math.floor((box[2] - box[0] - 16) / 18)), rows = Math.max(1, Math.floor((box[3] - box[1] - 58) / rowP()) + 1); return { cols: cols, rows: rows, cap: cols * rows }; }
    // one icon: a bike, or a phone for the phone plans
    function icon(x, y, cls){ var ph = TRANS[S.tid].things === 'customers'; return '<g class="vm2-bike ' + cls + (ph ? ' is-phone' : '') + '" transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + (ph ? '<rect x="-4" y="-8" width="8" height="10.5" rx="1.8"/><path d="M-2.2 -6 H2.2 V-0.3 H-2.2Z"/><circle r="0.8" cx="0" cy="1"/>' : '<circle r="4.2" cx="-3"/><circle r="4.2" cx="6"/><path d="M-3 0 L1 -5 L6 0 M1 -5 L4 -6"/>') + '</g>'; }
    // a rack of drawn icons, one for every G.st.per; returns how many were drawn
    function bikesIn(box, n, cls, out){
      var gr = rackGrid(box), m = Math.min(gr.cap, Math.max(0, Math.round(n / G.st.per)));
      for(var k = 0; k < m; k++){ var c = k % gr.cols, r = Math.floor(k / gr.cols); out.push(icon(box[0] + 12 + c * 18, box[3] - 14 - r * rowP(), cls)); }
      return m;
    }
    function drawStates(o, L){
      geoStates();
      var g = G, st = g.st, Tm = TRANS[S.tid], x = stateAt(S.day), ss = [S.x0[0] + S.x0[1]].map(function(N){ var a = N * S.q / (1 - S.p + S.q); return [a, N - a]; })[0];
      o.push('<rect class="vm2-desk" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/><rect class="vm2-paper" x="' + r1(g.paper[0]) + '" y="' + r1(g.paper[1]) + '" width="' + r1(g.paper[2] - g.paper[0]) + '" height="' + r1(g.paper[3] - g.paper[1]) + '" rx="10" filter="url(#' + id + '-sh)"/>');
      [['A', st.A, 'is-u'], ['B', st.B, 'is-v']].forEach(function(q){ var r = q[1]; o.push('<rect class="vm2-rack ' + q[2] + '" x="' + r1(r[0]) + '" y="' + r1(r[1]) + '" width="' + r1(r[2] - r[0]) + '" height="' + r1(r[3] - r[1]) + '" rx="12"/>'); });
      // the bikes: during a one step animation some ride across
      var fl = S.fly, out = [];
      if(fl){
        var e = Math.min(1, (now() - fl.t0) / fl.d), from = stateAt(fl.from), to = stateAt(fl.to), fwd = fl.to > fl.from, base = fwd ? from : to;
        var per = st.per, mAB = Math.round(base[0] * (1 - S.p) / per), mBA = Math.round(base[1] * S.q / per), stayA = Math.max(0, Math.round(base[0] / per) - mAB), stayB = Math.max(0, Math.round(base[1] / per) - mBA);
        var s = fwd ? e : 1 - e;
        bikesIn(st.A, stayA * per, 'is-u', out); bikesIn(st.B, stayB * per, 'is-v', out);
        var ca = [(st.A[0] + st.A[2]) / 2, (st.A[1] + st.A[3]) / 2], cb = [(st.B[0] + st.B[2]) / 2, (st.B[1] + st.B[3]) / 2];
        for(var i = 0; i < mAB; i++){ var tt = Math.max(0, Math.min(1, s * 1.3 - i / Math.max(1, mAB) * 0.3)), xx = ca[0] + (cb[0] - ca[0]) * tt, yy = ca[1] - 30 - Math.sin(tt * PI) * 40 + (i % 3) * 6; out.push(icon(xx, yy, 'is-u is-fly')); }
        for(var j = 0; j < mBA; j++){ var t2 = Math.max(0, Math.min(1, s * 1.3 - j / Math.max(1, mBA) * 0.3)), x2 = cb[0] + (ca[0] - cb[0]) * t2, y2 = cb[1] + 30 + Math.sin(t2 * PI) * 40 - (j % 3) * 6; out.push(icon(x2, y2, 'is-v is-fly')); }
      } else { bikesIn(st.A, x[0], 'is-u', out); bikesIn(st.B, x[1], 'is-v', out); }
      o.push(out.join(''));
      // the moving arrows between the racks and the loops of those that stay
      var ya = st.pTrack[1] - 14, yb = st.qTrack[1] + 14;
      o.push('<path class="vm2-flow is-ab" d="M' + r1(st.A[2] + 6) + ' ' + r1(ya) + 'L' + r1(st.B[0] - 14) + ' ' + r1(ya) + '"/><path class="vm2-flowh is-ab" d="M' + r1(st.B[0] - 6) + ' ' + r1(ya) + 'l-10 -6v12z"/>');
      o.push('<path class="vm2-flow is-ba" d="M' + r1(st.B[0] - 6) + ' ' + r1(yb) + 'L' + r1(st.A[2] + 14) + ' ' + r1(yb) + '"/><path class="vm2-flowh is-ba" d="M' + r1(st.A[2] + 6) + ' ' + r1(yb) + 'l10 -6v12z"/>');
      BOX.push([st.pTrack[0] - 22, st.pTrack[1] - 22, st.pTrack[2] + 22, st.pTrack[1] + 22], [st.qTrack[0] - 22, st.qTrack[1] - 22, st.qTrack[2] + 22, st.qTrack[1] + 22]);
      // names and counts, the stay chances
      var shortN = function(s){ return s.replace(/^(Station|Plan) /, ''); };
      L.push([(g.phone ? shortN(Tm.a) : Tm.a) + ': ' + n3(x[0]), 'is-u', [[(st.A[0] + st.A[2]) / 2, st.A[1] + 22, 'middle'], [(st.A[0] + st.A[2]) / 2, st.A[1] - 16, 'middle']], true, 11, g.phone ? 12 : 13]);
      L.push([(g.phone ? shortN(Tm.b) : Tm.b) + ': ' + n3(x[1]), 'is-v', [[(st.B[0] + st.B[2]) / 2, st.B[1] + 22, 'middle'], [(st.B[0] + st.B[2]) / 2, st.B[1] - 16, 'middle']], true, 11, g.phone ? 12 : 13]);
      // the scale of the icons, so the racks can be read against the counts
      var one = Tm.things === 'customers' ? 'phone' : 'bike', key = 'one drawn ' + one + ' = ' + st.per + ' ' + Tm.things, bx0 = g.box.x0, bw = g.box.w;
      L.push([key, 'is-ink', [[bx0 + bw / 2, g.box.y0 + 18, 'middle'], [bx0 + 8, g.box.y0 + 18, 'start'], [bx0 + bw - 8, g.box.y0 + 18, 'end'], [bx0 + bw / 2, st.chart[1] - 14, 'middle']], false, 10.5, 12]);
      L.push(['stay ' + n3(S.p), 'is-u', [[(st.A[0] + st.A[2]) / 2, st.A[3] + 16, 'middle']], false, 5, 12]);
      L.push(['stay ' + n3(1 - S.q), 'is-v', [[(st.B[0] + st.B[2]) / 2, st.B[3] + 16, 'middle']], false, 5, 12]);
      // the matrix, printed as a 2 × 2 matrix: the first column (from A) blue, the second (from B) pink
      var fs = g.phone ? 14 : 15, T2 = [[S.p, S.q], [1 - S.p, 1 - S.q]], cA = Math.max(textW(n3(T2[0][0]), fs), textW(n3(T2[1][0]), fs)) + 14, cB = Math.max(textW(n3(T2[0][1]), fs), textW(n3(T2[1][1]), fs)) + 14, wT = textW('T =', fs) + 8, mw = wT + cA + cB + 12, mh = 38;
      var mx = (st.A[2] + st.B[0]) / 2 - mw / 2, my = st.A[3] + 48, x0 = mx + wT;
      o.push('<text class="vm2-mtx" x="' + r1(mx) + '" y="' + r1(my + 5) + '" style="font-size:' + fs + 'px">T =</text><path class="vm2-brk" d="M' + r1(x0 + 6) + ' ' + r1(my - mh / 2) + 'h-6v' + mh + 'h6M' + r1(x0 + cA + cB + 6) + ' ' + r1(my - mh / 2) + 'h6v' + mh + 'h-6"/>');
      [[0, 'is-u', x0 + 6 + cA / 2], [1, 'is-v', x0 + 6 + cA + cB / 2]].forEach(function(cc){ o.push('<text class="vm2-mtx ' + cc[1] + '" x="' + r1(cc[2]) + '" y="' + r1(my - 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + n3(T2[0][cc[0]]) + '</text><text class="vm2-mtx ' + cc[1] + '" x="' + r1(cc[2]) + '" y="' + r1(my + 14) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + n3(T2[1][cc[0]]) + '</text>'); });
      BOX.push([mx - 4, my - mh / 2 - 4, x0 + cA + cB + 16, my + mh / 2 + 4]);
      // the history: count at A each step, the steady state as a line
      var c = st.chart, N = S.x0[0] + S.x0[1], cx = function(d){ return c[0] + d / 12 * (c[2] - c[0]); }, cy = function(v){ return c[3] - v / N * (c[3] - c[1]); };
      o.push('<rect class="vm2-chart" x="' + r1(c[0]) + '" y="' + r1(c[1]) + '" width="' + r1(c[2] - c[0]) + '" height="' + r1(c[3] - c[1]) + '" rx="6"/>');
      [0, N / 2, N].forEach(function(v){ var tb = [c[0] - 8 - textW(String(Math.round(v)), 11.5, 700), cy(v) - 9, c[0] - 4, cy(v) + 6]; if(hits(tb)) return; o.push('<text class="vm2-tkt" x="' + r1(c[0] - 6) + '" y="' + r1(cy(v) + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'); BOX.push(tb); });
      o.push('<line class="vm2-ss" x1="' + r1(c[0]) + '" y1="' + r1(cy(ss[0])) + '" x2="' + r1(c[2]) + '" y2="' + r1(cy(ss[0])) + '"/><line class="vm2-ss" x1="' + r1(c[0]) + '" y1="' + r1(cy(ss[1])) + '" x2="' + r1(c[2]) + '" y2="' + r1(cy(ss[1])) + '"/>');
      var pts = [], ptsB = [];
      for(var d = 0; d <= S.day; d++){ var xd = stateAt(d); pts.push(r1(cx(d)) + ' ' + r1(cy(xd[0]))); ptsB.push(r1(cx(d)) + ' ' + r1(cy(xd[1]))); }
      if(pts.length > 1){ o.push('<path class="vm2-hist is-u" d="M' + pts.join('L') + '"/><path class="vm2-hist is-v" d="M' + ptsB.join('L') + '"/>'); }
      for(d = 0; d <= S.day; d++){ var xe = stateAt(d); o.push('<circle class="vm2-hpt is-u" cx="' + r1(cx(d)) + '" cy="' + r1(cy(xe[0])) + '" r="3.5"/><circle class="vm2-hpt is-v" cx="' + r1(cx(d)) + '" cy="' + r1(cy(xe[1])) + '" r="3.5"/>'); }
      var upA = ss[0] >= ss[1];
      var yA1 = cy(ss[0]) + (upA ? -12 : 14), yA2 = cy(ss[0]) + (upA ? 14 : -12), cmA = (c[0] + c[2]) / 2;
      L.push(['A settles at ' + n3(ss[0]), 'is-ss', [[c[2] - 6, yA1, 'end'], [c[0] + 8, yA1, 'start'], [cmA, yA1, 'middle'], [c[2] - 6, yA2, 'end'], [c[0] + 8, yA2, 'start'], [cmA, yA2, 'middle']], false, 6, 12]);
      var yB1 = cy(ss[1]) + (upA ? 14 : -12), yB2 = cy(ss[1]) + (upA ? -12 : 14), cm = (c[0] + c[2]) / 2;
      L.push(['B settles at ' + n3(ss[1]), 'is-ss', [[c[2] - 6, yB1, 'end'], [c[0] + 8, yB1, 'start'], [cm, yB1, 'middle'], [c[2] - 6, yB2, 'end'], [c[0] + 8, yB2, 'start'], [cm, yB2, 'middle']], false, 6, 12]);
    }
    function causeStates(){
      var x = stateAt(S.day), Tm = TRANS[S.tid], N = S.x0[0] + S.x0[1], a = N * S.q / (1 - S.p + S.q);
      if(S.day === 0){ cause.set([{ t: cap(Tm.step) + ' 0', role: 'ink' }, { t: Tm.a + ' ' + n3(x[0]) + ', ' + Tm.b + ' ' + n3(x[1]), role: 'u' }, { t: 'steady state ' + n3(a) + ' and ' + n3(N - a), role: 'ss' }]); return; }
      var p = stateAt(S.day - 1);
      cause.set([{ t: cap(Tm.step) + ' ' + S.day, role: 'ink' }, { t: 'A: ' + n3(S.p) + '(' + n3(p[0]) + ') + ' + n3(S.q) + '(' + n3(p[1]) + ') = ' + n3(x[0]), role: 'u' }, { t: 'B: ' + n3(x[1]), role: 'v' }, { t: 'steady state ' + n3(a) + ' and ' + n3(N - a), role: 'ss' }]);
    }

    function kBoxes(){
      var out = [], g = G; if(!g) return out;
      var add = function(x, y, tag, side){ out.push([x - 22, y - 22, x + 22, y + 22]); if(!tag) return; var tw = textW(tag, 13, 900) + 22, h = 24; if(side === 'down') out.push([x - tw / 2 - 2, y + 24, x + tw / 2 + 2, y + 26 + h]); else out.push([x - tw / 2 - 2, y - 26 - h, x + tw / 2 + 2, y - 24]); };
      var P = function(p){ return [g.sx(p[0]), g.sy(p[1])]; };
      if(S.tab === 'vec'){ var pu = P(S.u); add(pu[0], pu[1]); if(S.vmode === 'add' || S.vmode === 'dot'){ var pv = P(S.v); add(pv[0], pv[1]); } if(S.vmode === 'scale'){ var pk = P(VM.scale(S.k, S.u)); add(pk[0], pk[1], 'k = ' + nn(S.k), kSide()); } }
      else if(S.tab === 'move'){ var P0 = path(), pb = P([P0.x(S.t), P0.y(S.t)]); add(pb[0], pb[1], 't = ' + tLab(S.t), 'up'); if(P0.line){ var pa = P(S.A0); if(Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) >= 48) add(pa[0], pa[1]); var p1 = P([P0.x(S.t) + S.d[0], P0.y(S.t) + S.d[1]]); add(p1[0], p1[1]); } }
      else if(S.tab === 'mat'){ var c1 = P([S.M[0][0], S.M[1][0]]), c2 = P([S.M[0][1], S.M[1][1]]); add(c1[0], c1[1]); add(c2[0], c2[1]); }
      else if(S.tab === 'states' && g.st){ var t = g.st.dayTrack, dx = t[0] + (t[2] - t[0]) * S.day / 12; add(dx, t[1], cap(TRANS[S.tid].step) + ' ' + S.day, 'up');
        var pt = g.st.pTrack, qt = g.st.qTrack, pv0 = (Math.round((1 - S.p) * 100) / 100 - 0.05) / 0.9, qv0 = (S.q - 0.05) / 0.9;
        add(pt[0] + (pt[2] - pt[0]) * pv0, pt[1], 'A to B ' + n3(1 - S.p), 'up'); add(qt[0] + (qt[2] - qt[0]) * qv0, qt[1], 'B to A ' + n3(S.q), 'down'); }
      return out;
    }
    /* ---------------------------------------------------- draw */
    function draw(){
      if(!G) return;
      var o = [], L = [], lo = [];
      BOX = [];
      var SRb = sceneEl.getBoundingClientRect(), kqb = (SRb.width / G.W) || 1, boxOf = function(r, pad){ return [(r.left - SRb.left) / kqb - pad, (r.top - SRb.top) / kqb - pad, (r.right - SRb.left) / kqb + pad, (r.bottom - SRb.top) / kqb + pad]; };
      // the knobs and their tags, from where the values put them (a rect read now can lag a frame behind)
      kBoxes().forEach(function(b){ BOX.push(b); });
      [undoB, PLAY.move.el, PLAY.mat.el, PLAY.states.el].forEach(function(b){ if(b.hidden || !b.offsetWidth || !layer.el.contains(b)) return; var br = b.getBoundingClientRect(), SR3 = sceneEl.getBoundingClientRect(), k3 = (SR3.width / G.W) || 1; BOX.push([(br.left - SR3.left) / k3 - 3, (br.top - SR3.top) / k3 - 3, (br.right - SR3.left) / k3 + 3, (br.bottom - SR3.top) / k3 + 3]); });
      if(cue.active()){ var cq = layer.el.querySelector('.tk2-cue'); if(cq){ var R0 = cq.getBoundingClientRect(), SR2 = sceneEl.getBoundingClientRect(), k2 = (SR2.width / G.W) || 1; BOX.push([(R0.left - SR2.left) / k2 - 3, (R0.top - SR2.top) / k2 - 3, (R0.right - SR2.left) / k2 + 3, (R0.bottom - SR2.top) / k2 + 3]); } }
      if(S.tab === 'states'){ drawStates(o, L); }
      else {
        paperGrid(o);
        if(S.tab === 'vec') drawVec(o, L); else if(S.tab === 'move') drawMove(o, L); else drawMat(o, L);
      }
      gD.innerHTML = o.join('');
      L.sort(function(a, b){ return (b[4] || 0) - (a[4] || 0); }).forEach(function(l){ lab(lo, l[0], l[1], l[2], !!l[3], l[5]); });
      gL.innerHTML = lo.join('');
      if(!S.took){ if(S.tab === 'vec') causeVec(); else if(S.tab === 'move') causeMove(); else if(S.tab === 'mat') causeMat(); else causeStates(); }
      svg.setAttribute('aria-label', TABS[S.tab].label + '. ' + cause.text());
      var cp = svg.querySelector('#' + id + '-clip rect'); if(G.box){ cp.setAttribute('x', r1(G.box.x0)); cp.setAttribute('y', r1(G.box.y0)); cp.setAttribute('width', r1(G.box.w)); cp.setAttribute('height', r1(G.box.h)); }
    }
    function flash(){ svg.classList.remove('is-fade'); requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    /* ---------------------------------------------------- tabs */
    // "start plus t times the velocity" is true only on the line (the other paths change velocity)
    function purposeNow(){ return S.tab === 'move' && S.pid !== 'line' ? PURPOSE.moveCurve : PURPOSE[S.tab]; }
    function setPath(k){ if(player.playing()) player.stop(); S.pid = k; S.t = Math.min(path().dom[1], k === 'line' ? 1 : path().pi ? PI / 2 : 1); S.took = false; head.purpose(purposeNow()); layout(); flash(); }
    function setTab(v){
      if(v === S.tab) return;
      if(player.playing()) player.stop();
      cancelAnimationFrame(sRaf); cancelAnimationFrame(fRaf); S.fly = null;
      if(S.tab === 'mat' && sRaf){ S.s = S.undo ? 0 : 1; }
      hideCue(true); S.tab = v; S.took = false; chrome(); layout(); flash(); tourDid('tabs');
      say(TABS[v].label + '. ' + cause.text());
    }
    function chrome(){
      head.purpose(purposeNow()); stage.setAttribute('data-tab', S.tab);
      cueO.text = CUE[S.tab];
      opt.innerHTML = '';
      if(S.tab === 'vec'){ opt.appendChild(seg); paintSeg(); } else { opt.appendChild(sel); paintSel(); }
      acts.innerHTML = '';
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    var cueO = { key: 'apprecalc-vectors-matrices', text: CUE[S.tab],
      at: function(){ if(!G) return [0, 0]; var k = KNOBS()[0]; if(S.tab === 'states' && G.st) return [Math.max(110, G.st.dayTrack[0]), G.st.dayTrack[1] - 22]; if(!k) return [G.W / 2, G.H / 2]; var r = k.knob.getBoundingClientRect(), SR = sceneEl.getBoundingClientRect(), kq = (SR.width / G.W) || 1; return [Math.max(110, Math.min(G.W - 110, (r.left + r.width / 2 - SR.left) / kq)), (r.top + r.height - SR.top) / kq + 2]; },
      side: 'below' }, cue = K.cue(layer, cueO);
    function hideCue(u){ if(cue.active()){ cue.hide(u); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-vectors-matrices', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag a knob on the picture: a vector\'s tip, the boat, a column of the matrix or the day. Everything drawn follows.', target: function(){ var k = KNOBS()[0]; return k ? k.el.querySelector('.tk2-dot') : sceneEl; } },
      { id: 'opt', text: 'Choose what to show: a vector\'s size and direction, a sum, a scalar multiple or the dot product (or a path, a matrix, a situation).', target: function(){ return opt; } },
      { id: 'tabs', text: 'Four tabs: vectors, a moving point, a matrix moving the plane, and a transition matrix.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" (with your own matrix) */
    var ref = el('div', 'vm2-ref');
    function refHtml(){
      var A = S.M;
      ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + (data.howItWorks ? html(data.howItWorks) : '') +
        '<h3>What you see</h3><ul><li><b>Vectors.</b> u is blue, v pink, the result green. Size and direction: the x and y legs, the length |u| and the angle θ from the positive x-axis. u + v: v moved to the tip of u (tip to tail), the parallelogram behind. k·u: drag k along the line of u. u · v: the shadow of u on the line of v, green when it points along v and orange when against; u · v = shadow × |v|.</li>' +
        '<li><b>Moving point.</b> The boat is at (x(t), y(t)). The legs from the start are Δx and Δy; divided by the time they are the average rates. On the line, drag the start (t = 0) and the point at t = 1: their difference is the velocity.</li>' +
        '<li><b>A matrix moves the plane.</b> Drag the blue tip (the first column, where (1, 0) lands) and the pink tip (the second column, where (0, 1) lands): the floor tiles, the house and the unit square follow. The unit square\'s area becomes |det A|; a negative determinant flips the house over; det A = 0 squashes everything onto a line. Undo with A⁻¹ carries every point back.</li>' +
        '<li><b>Transition matrix.</b> Each column of T says where the ones in a state go in one step (from across the top, to down the side). Drag the day knob, or Step the days; the bikes that move ride across. The chart shows the counts each step and the steady state.</li></ul>' +
        '<h3>Your own matrix</h3><form class="vm2-own"><label>a <input name="a" type="number" step="0.5" min="-3" max="3" value="' + A[0][0] + '"></label><label>b <input name="b" type="number" step="0.5" min="-3" max="3" value="' + A[0][1] + '"></label><label>c <input name="c" type="number" step="0.5" min="-3" max="3" value="' + A[1][0] + '"></label><label>d <input name="d" type="number" step="0.5" min="-3" max="3" value="' + A[1][1] + '"></label><button type="submit" class="tk2-how">Use it</button></form>' +
        '<h3>Keys</h3><ul><li>A tip or a column: arrow keys move it (Shift: twice as far).</li><li>The boat and the day knob: arrow keys; Home and End.</li></ul>';
    }
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b || b.type === 'submit') return; if(LS) LS.close(); setTimeout(startTour, 60); });
    ref.addEventListener('submit', function(e){
      e.preventDefault(); var f = e.target, v = function(x){ var n0 = Math.round((+x.value || 0) * 2) / 2; return Math.max(-3, Math.min(3, n0)); };
      var A = [[v(f.a), v(f.b)], [v(f.c), v(f.d)]];
      if(LS) LS.close();
      if(S.tab !== 'mat'){ tabs.value('mat'); setTab('mat'); }
      toMatrix(A, 'own');
    });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = sceneEl.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      G = geo(W, H); lastWH = W + 'x' + H;
      if(S.tab === 'states') geoStates();
      placeAll(); draw(); refHtml(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = sceneEl.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(sceneEl); }
    else window.addEventListener('resize', layout);
    function boot(){
      chrome(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ lastWH = ''; MW = {}; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(player.playing()) player.stop(); tour.stop(); hideCue(false); cancelAnimationFrame(sRaf); cancelAnimationFrame(fRaf); if(sRaf){ S.s = S.undo ? 0 : 1; sRaf = 0; } S.fly = null; return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); }, pause: function(){ if(player.playing()) player.stop(); },
      // for the sweep only: window.ApPrecalcVectorsMatrices is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, VM: VM, cause: cause, path: path, curM: curM, stateAt: stateAt,
        set: function(o){
          if(player.playing()) player.stop();
          cancelAnimationFrame(sRaf); sRaf = 0; cancelAnimationFrame(fRaf); S.fly = null;
          if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
          ['vmode', 'u', 'v', 'k', 'A0', 'd', 'p', 'q'].forEach(function(k){ if(o[k] != null) S[k] = JSON.parse(JSON.stringify(o[k])); });
          if(o.pid){ S.pid = o.pid; }
          if(o.mid){ setMat(o.mid); S.s = 1; S.undo = false; }
          if(o.M){ S.M = o.M; S.mid = 'own'; S.s = 1; S.undo = false; }
          if(o.tid){ setTrans(o.tid); }
          if(o.s != null) S.s = o.s;
          if(o.undo != null){ S.undo = o.undo; if(o.undo) S.s = 0; }
          if(o.t != null) S.t = o.t;
          if(o.day != null){ S.day = o.day; dayK.value(o.day); }
          S.took = false; chrome(); layout();
          // as the k knob does: k·u stays on the plane
          if(S.tab === 'vec' && S.vmode === 'scale'){ while(Math.abs(S.k) > 0 && !onPlaneR([S.k * S.u[0], S.k * S.u[1]])) S.k -= Math.sign(S.k) * 0.5; kK.value(S.k); placeAll(); draw(); }
          if(S.tab === 'states' && S.day >= 12){ S.took = true; cause.take(TAKE.states); }
        } }
    };
  }

  /* ============================================================ test yourself */
  var METHOD = {
    x: 'Put the value of t into x(t), then into y(t): each gives one coordinate.',
    y: 'Square t first, then multiply by the coefficient and add the terms.',
    dir: 'Compare x and y at the two ends of the interval: x up means right, y up means up.',
    rx: 'Average rate of change of x = (x(t₂) − x(t₁)) / (t₂ − t₁).',
    ry: 'Average rate of change of y = (y(t₂) − y(t₁)) / (t₂ − t₁).',
    m: 'Slope = Δy / Δx between the two points: the rate of y divided by the rate of x.',
    wx: 'Multiply u by k entry by entry, then add v entry by entry.',
    wy: 'Use the second entries: k times the second entry of u, plus the second entry of v.',
    mag: 'Magnitude = √(x² + y²) of the result.',
    dot: 'Dot product = (first × first) + (second × second).',
    qx: 'x′ is the first row of A times the point: a·x + b·y.',
    qy: 'y′ is the second row of A times the point: c·x + d·y.',
    area: 'The area factor is |det A| = |ad − bc|.',
    det: 'det A = ad − bc, with a, b the first row and c, d the second.',
    inv: 'A 2 by 2 matrix has an inverse exactly when det A ≠ 0.',
    img: 'Areas are multiplied by |det A|.',
    i11: 'A⁻¹ = (1/det A) · [[d, −b], [−c, a]]: the top-left entry is d / det A.'
  };
  // methods for the kinds added in tools v2 (keys shared with older kinds are told apart by the kind)
  var METHOD2 = {
    'direction:mag': 'Magnitude = √(x² + y²).',
    'direction:ang': 'Find the quadrant from the signs of x and y, then the angle there whose tangent is y/x, in [0, 2π).',
    'direction:same': 'Divide v by its magnitude (a unit vector), then multiply by the new magnitude.',
    'direction:x': 'x = |v| cos θ, with θ in radians.',
    'direction:y': 'y = |v| sin θ, with θ in radians.',
    'direction:neg': '−v points the opposite way: add π to the direction angle and keep it in [0, 2π).',
    'dotangle:dot': 'Dot product = (first × first) + (second × second).',
    'dotangle:sign': 'cos θ = (u · v) / (|u| |v|) has the sign of u · v.',
    'dotangle:ang': 'θ = cos⁻¹((u · v) / (|u| |v|)), in radians.',
    'dotangle:proj': 'Divide the dot product by the length of v.',
    'line:a': 'The change in x from t = 0 to t = 1: the x of B minus the x of A.',
    'line:b': 'The change in y from t = 0 to t = 1: the y of B minus the y of A.',
    'line:xt': 'x(t) = (the x of A) + a·t.',
    'line:yt': 'y(t) = (the y of A) + b·t.',
    'line:ts': 'Set x(t) equal to the value and solve for t.',
    'markov:a1': 'Row 1 of T times the state: (stay at A)·(now at A) + (B to A)·(now at B).',
    'markov:b1': 'The total stays the same, or use row 2 of T.',
    'markov:a2': 'Multiply T by the state after one step.',
    'markov:ss': 'At the steady state the moves out of A balance the moves in: (A to B)·a = (B to A)·b, with a + b the total.'
  };
  function quiz(host, data){
    // a step that is still a placeholder in METHOD (old kinds) keeps working; the drill's kinds come from the model
    var fig = null;
    T.drill(host, data, { slug: 'vectors-matrices', noun: 'drill',
      types: VM.KINDS.map(function(k){ return { value: k, label: VM.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: VM.generate, title: function(p){ return p.title; },
      extra: function(el, p){
        fig = drillFig(el, p);
        var s = studioNow();
        if(s) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); s.pills([{ html: 'Beyond the exam', tone: 'ghost' }], 'right', 'quiz'); }, 0);
      },
      method: function(s, p){ return (p && METHOD2[p.type + ':' + s.key]) || METHOD[s.key]; },
      onStep: function(s){ if(fig) fig.step(s.key); },
      onTry: function(s, t){ return fig ? fig.tryOn(s, t) : false; } });
  }
  function drillFig(el, p){
    var f = p.fig, box = document.createElement('div'); box.className = 'vm-figwrap';
    box.innerHTML = '<svg class="vm-fig" role="img"></svg>'; el.appendChild(box);
    var svgEl = box.querySelector('svg'), done = {}, wrong = null, last = '';
    function dims(){ var bw = box.clientWidth, bh = box.clientHeight; if(bw > 100 && bh > 100) return [Math.round(bw), Math.round(bh)]; return (window.innerWidth || 1280) <= 640 ? [340, 340] : [600, 400]; }
    function draw(){
      var d = dims(), w = d[0], h = d[1], out = [], label, g;
      var full = { x0: 6, y0: 6, w: w - 12, h: h - 12 };
      if(f.kind === 'path' || f.kind === 'prates'){
        var X0 = function(t){ return VM.pEval(f.cx, t); }, Y0 = function(t){ return VM.pEval(f.cy, t); }, xs = [], ys = [];
        for(var i = 0; i <= 60; i++){ var tt = f.dom[0] + (f.dom[1] - f.dom[0]) * i / 60; xs.push(X0(tt)); ys.push(Y0(tt)); }
        g = plane(full, Math.min(-1, Math.floor(Math.min.apply(null, xs)) - 1), Math.max(1, Math.ceil(Math.max.apply(null, xs)) + 1), Math.min(-1, Math.floor(Math.min.apply(null, ys)) - 1), Math.max(1, Math.ceil(Math.max.apply(null, ys)) + 1));
        out.push(gridSvg(g));
        var showPath = f.kind === 'prates' || done.y;
        if(showPath) out.push('<path class="vm-path" d="' + pathD(g, X0, Y0, f.dom[0], f.dom[1], 160) + '"/>');
        if(f.kind === 'path'){
          if(done.x || done.y){ var q = [X0(f.t0), Y0(f.t0)]; out.push('<circle class="vm-pt" cx="' + r1(g.sx(q[0])) + '" cy="' + r1(g.sy(q[1])) + '" r="6.5"/><text class="vm-plab" x="' + r1(g.sx(q[0]) + 9) + '" y="' + r1(g.sy(q[1]) - 9) + '">t = ' + f.t0 + '</text>'); }
          if(done.dir) out.push(arrow(g, [X0(f.t1), Y0(f.t1)], [X0(f.t2), Y0(f.t2)], 'c-w'));
          label = 'Plane for the particle' + (showPath ? ', with its path drawn' : '');
        } else {
          var p1 = [X0(f.t1), Y0(f.t1)], p2 = [X0(f.t2), Y0(f.t2)];
          [[f.t1, p1], [f.t2, p2]].forEach(function(q2){ out.push('<circle class="vm-ipt" cx="' + r1(g.sx(q2[1][0])) + '" cy="' + r1(g.sy(q2[1][1])) + '" r="5.5"/><text class="vm-plab" x="' + r1(g.sx(q2[1][0]) + 9) + '" y="' + r1(g.sy(q2[1][1]) - 9) + '">t = ' + q2[0] + '</text>'); });
          if(done.rx) out.push('<line class="vm-leg c-x" x1="' + r1(g.sx(p1[0])) + '" y1="' + r1(g.sy(p1[1])) + '" x2="' + r1(g.sx(p2[0])) + '" y2="' + r1(g.sy(p1[1])) + '"/>');
          if(done.ry) out.push('<line class="vm-leg c-y" x1="' + r1(g.sx(p2[0])) + '" y1="' + r1(g.sy(p1[1])) + '" x2="' + r1(g.sx(p2[0])) + '" y2="' + r1(g.sy(p2[1])) + '"/>');
          if(done.m) out.push(arrow(g, p1, p2, 'c-w'));
          if(wrong && wrong.m != null && isFinite(wrong.m)){ var L = 3, dx = L / Math.sqrt(1 + wrong.m * wrong.m); out.push('<line class="vm-yours" x1="' + r1(g.sx(p1[0])) + '" y1="' + r1(g.sy(p1[1])) + '" x2="' + r1(g.sx(p1[0] + dx * Math.sign(p2[0] - p1[0] || 1))) + '" y2="' + r1(g.sy(p1[1] + wrong.m * dx * Math.sign(p2[0] - p1[0] || 1))) + '"/>'); }
          label = 'Plane with the particle at t = ' + f.t1 + ' and t = ' + f.t2;
        }
      } else if(f.kind === 'vectors'){
        var ext = [f.u, f.v, f.w, VM.scale(f.k, f.u)], mx = 3;
        ext.forEach(function(v2){ mx = Math.max(mx, Math.abs(v2[0]) + 1, Math.abs(v2[1]) + 1); });
        g = plane(full, -mx, mx, -mx, mx); out.push(gridSvg(g));
        out.push(arrow(g, [0, 0], f.u, 'c-u', 'u'), arrow(g, [0, 0], f.v, 'c-v', 'v'));
        if(done.wx || done.wy){ var ku = VM.scale(f.k, f.u); out.push(arrow(g, [0, 0], ku, 'c-u is-copy', (f.k === -1 ? '−' : f.k) + 'u', 0.6), arrow(g, ku, f.w, 'c-v is-copy')); }
        if(done.wy) out.push(arrow(g, [0, 0], f.w, 'c-w', 'w', 0.6));
        if(wrong && wrong.w){ out.push('<circle class="vm-yours-pt" cx="' + r1(g.sx(wrong.w[0])) + '" cy="' + r1(g.sy(wrong.w[1])) + '" r="6"/>'); }
        label = 'Grid with the vectors u and v' + (done.wy ? ' and w' : '');
      } else if(f.kind === 'vec1' || f.kind === 'dot'){
        var vs = f.kind === 'vec1' ? [f.v] : [f.u, f.v], mx2 = 3;
        vs.forEach(function(q){ mx2 = Math.max(mx2, Math.abs(q[0]) + 1, Math.abs(q[1]) + 1); });
        g = plane(full, -mx2, mx2, -mx2, mx2); out.push(gridSvg(g));
        if(f.kind === 'vec1'){
          var shownV = f.th == null || done.y || done.x;
          if(f.th != null && !shownV){ var e0 = [Math.cos(f.th) * (mx2 - 0.5), Math.sin(f.th) * (mx2 - 0.5)]; out.push('<line class="vm-trip" x1="' + r1(g.sx(0)) + '" y1="' + r1(g.sy(0)) + '" x2="' + r1(g.sx(e0[0])) + '" y2="' + r1(g.sy(e0[1])) + '"/>'); }
          if(shownV) out.push(arrow(g, [0, 0], f.v, 'c-u', 'v'));
          if(done.ang || done.neg){ var th0 = done.neg ? VM.angle([-f.v[0], -f.v[1]]) : VM.angle(f.v), ar = 26, ae = [g.sx(0) + ar * Math.cos(th0), g.sy(0) - ar * Math.sin(th0)]; out.push('<path class="vm-trip" fill="none" d="M' + r1(g.sx(0) + ar) + ' ' + r1(g.sy(0)) + 'A' + ar + ' ' + ar + ' 0 ' + (th0 > PI ? 1 : 0) + ' 0 ' + r1(ae[0]) + ' ' + r1(ae[1]) + '"/>'); if(done.neg) out.push(arrow(g, [0, 0], [-f.v[0], -f.v[1]], 'c-w', '−v')); }
          label = 'Grid with the vector v';
        } else {
          out.push(arrow(g, [0, 0], f.u, 'c-u', 'u'), arrow(g, [0, 0], f.v, 'c-v', 'v'));
          if(done.proj){ var vv0 = f.v[0] * f.v[0] + f.v[1] * f.v[1], dd = f.u[0] * f.v[0] + f.u[1] * f.v[1], sh0 = [f.v[0] * dd / vv0, f.v[1] * dd / vv0]; out.push('<line class="vm-trip" x1="' + r1(g.sx(f.u[0])) + '" y1="' + r1(g.sy(f.u[1])) + '" x2="' + r1(g.sx(sh0[0])) + '" y2="' + r1(g.sy(sh0[1])) + '"/>', arrow(g, [0, 0], sh0, 'c-w', 'shadow', 0.6)); }
          label = 'Grid with the vectors u and v';
        }
      } else if(f.kind === 'line'){
        var Ls = [f.A, [f.A[0] + f.d[0], f.A[1] + f.d[1]], [f.A[0] + f.t0 * f.d[0], f.A[1] + f.t0 * f.d[1]], [f.A[0] + f.ts * f.d[0], f.A[1] + f.ts * f.d[1]]], mx3 = 3;
        Ls.forEach(function(q){ mx3 = Math.max(mx3, Math.abs(q[0]) + 1, Math.abs(q[1]) + 1); });
        g = plane(full, -mx3, mx3, -mx3, mx3); out.push(gridSvg(g));
        var far0 = [f.A[0] - 20 * f.d[0], f.A[1] - 20 * f.d[1]], far1 = [f.A[0] + 20 * f.d[0], f.A[1] + 20 * f.d[1]];
        if(done.b) out.push('<line class="vm-path" x1="' + r1(g.sx(far0[0])) + '" y1="' + r1(g.sy(far0[1])) + '" x2="' + r1(g.sx(far1[0])) + '" y2="' + r1(g.sy(far1[1])) + '"/>', arrow(g, f.A, Ls[1], 'c-w'));
        [[Ls[0], 't = 0'], [Ls[1], 't = 1']].concat(done.yt ? [[Ls[2], 't = ' + VM.n(f.t0)]] : []).concat(done.ts ? [[Ls[3], 't = ' + f.ts]] : []).forEach(function(q){ out.push('<circle class="vm-pt" cx="' + r1(g.sx(q[0][0])) + '" cy="' + r1(g.sy(q[0][1])) + '" r="5.5"/><text class="vm-plab" x="' + r1(g.sx(q[0][0]) + 9) + '" y="' + r1(g.sy(q[0][1]) - 9) + '">' + q[1] + '</text>'); });
        label = 'Grid with the points A and B';
      } else if(f.kind === 'markov'){
        var T0 = f.T, x0 = f.x0, x1 = VM.apply(T0, x0), x2 = VM.apply(T0, x1), Nn = f.N, ssA = Nn * T0[0][1] / (T0[1][0] + T0[0][1]), cols = [[x0, 'now', true], [x1, '1 step', done.a1 || done.b1], [x2, '2 steps', done.a2], [[ssA, Nn - ssA], 'long run', done.ss]];
        var bw = Math.min(46, (w - 60) / 10), gx0 = 40, base = h - 34, top0 = 20, sc = (base - top0) / Nn;
        out.push('<line class="vm-ax" x1="' + gx0 + '" y1="' + base + '" x2="' + (w - 10) + '" y2="' + base + '"/>');
        cols.forEach(function(c, i){ var cx0 = gx0 + 10 + i * (w - gx0 - 20) / 4; if(!c[2]) return; out.push('<rect class="vm-bar c-u" x="' + r1(cx0) + '" y="' + r1(base - c[0][0] * sc) + '" width="' + r1(bw) + '" height="' + r1(c[0][0] * sc) + '"/><rect class="vm-bar c-v" x="' + r1(cx0 + bw + 4) + '" y="' + r1(base - c[0][1] * sc) + '" width="' + r1(bw) + '" height="' + r1(c[0][1] * sc) + '"/><text class="vm-plab" x="' + r1(cx0 + bw) + '" y="' + (base + 18) + '" text-anchor="middle">' + c[1] + '</text><text class="vm-plab" x="' + r1(cx0 + bw / 2) + '" y="' + r1(base - c[0][0] * sc - 6) + '" text-anchor="middle">' + VM.n(c[0][0]) + '</text>'); });
        label = 'Bars for ' + f.names[0] + ' and ' + f.names[1] + ', filled in as you answer';
      } else {
        var A = f.A, pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function(q3){ return VM.apply(A, q3); }), all = pts.concat(f.p ? [f.p, f.q] : []), m2 = 2;
        all.forEach(function(q3){ m2 = Math.max(m2, Math.abs(q3[0]) + 1, Math.abs(q3[1]) + 1); });
        g = plane(full, -m2, m2, -m2, m2); out.push(gridSvg(g));
        out.push('<path class="vm-usq" d="M' + r1(g.sx(0)) + ' ' + r1(g.sy(0)) + 'H' + r1(g.sx(1)) + 'V' + r1(g.sy(1)) + 'H' + r1(g.sx(0)) + 'Z"/>');
        var showImg = f.kind === 'inverse' ? true : done.area;
        if(showImg){
          out.push('<path class="vm-isq" d="M' + pts.map(function(q3){ return r1(g.sx(q3[0])) + ' ' + r1(g.sy(q3[1])); }).join('L') + 'Z"/>');
          out.push(arrow(g, [0, 0], [A[0][0], A[1][0]], 'c-u'), arrow(g, [0, 0], [A[0][1], A[1][1]], 'c-v'));
          if(done.area || done.det){ var D = VM.det(A), cc = VM.apply(A, [0.5, 0.5]); if(Math.abs(D) > 0) out.push('<text class="vm-area" x="' + r1(g.sx(cc[0])) + '" y="' + r1(g.sy(cc[1]) + 4) + '" text-anchor="middle">' + Math.abs(D) + '</text>'); }
        }
        if(f.p){
          out.push('<circle class="vm-pt" cx="' + r1(g.sx(f.p[0])) + '" cy="' + r1(g.sy(f.p[1])) + '" r="6"/><text class="vm-plab" x="' + r1(g.sx(f.p[0]) + 9) + '" y="' + r1(g.sy(f.p[1]) - 9) + '">(' + f.p[0] + ', ' + f.p[1] + ')</text>');
          if(done.qy){ out.push('<line class="vm-trip" x1="' + r1(g.sx(f.p[0])) + '" y1="' + r1(g.sy(f.p[1])) + '" x2="' + r1(g.sx(f.q[0])) + '" y2="' + r1(g.sy(f.q[1])) + '"/><circle class="vm-pt is-img" cx="' + r1(g.sx(f.q[0])) + '" cy="' + r1(g.sy(f.q[1])) + '" r="6"/>'); }
          if(wrong && wrong.q) out.push('<circle class="vm-yours-pt" cx="' + r1(g.sx(wrong.q[0])) + '" cy="' + r1(g.sy(wrong.q[1])) + '" r="6"/>');
        }
        label = 'Grid with the unit square' + (showImg ? ' and its image under A' : '');
      }
      svgEl.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svgEl.setAttribute('aria-label', label); svgEl.innerHTML = out.join('');
    }
    function step(key){ done[key] = true; wrong = null; draw(); }
    function tryOn(s, t){
      if(t.ok || !isFinite(t.value)) return false;
      if(f.kind === 'prates' && s.key === 'm'){ wrong = { m: t.value }; draw(); return 'The dashed line has your slope from the first point; the segment must reach the second point.'; }
      if(f.kind === 'vectors' && (s.key === 'wx' || s.key === 'wy')){ wrong = { w: s.key === 'wx' ? [t.value, f.w[1]] : [f.w[0], t.value] }; draw(); return 'The hollow dot is where your component puts the tip of w.'; }
      if(f.kind === 'transform' && (s.key === 'qx' || s.key === 'qy')){ wrong = { q: s.key === 'qx' ? [t.value, f.q[1]] : [f.q[0], t.value] }; draw(); return 'The hollow dot is where your answer puts the image.'; }
      return false;
    }
    draw();
    if(window.ResizeObserver) new ResizeObserver(function(){ var k = box.clientWidth + 'x' + box.clientHeight; if(k !== last){ last = k; draw(); } }).observe(box);
    return { step: step, tryOn: tryOn };
  }
  function boot(){
    T.mount('vectors-matrices', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'vectors-matrices',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcVectorsMatrices = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); var s = studioNow(); if(s) s.pills([{ html: 'Beyond the exam', tone: 'ghost' }], 'right', m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
