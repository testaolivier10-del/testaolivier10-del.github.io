/* Limiting Reactant Lab (generalchemistry/tools/limiting-reactant-lab.html): docs/tools-v2-limiting-reactant-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: the reactant that runs out first sets how much product forms, whichever has fewer grams.
   A glass box of moving molecules that really react (every atom goes from the old molecules into the new ones), and a rack of
   trays: one column is one run of the equation, so the row that reaches less far is the one that runs out.

   S.st is what is set: { rx, n: [first, second] }. A.r is how many runs the picture has done; box, trays, words and graph read it
   (or wait for it), so they never disagree. Model: GchMath.limitingReactantLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.limitingReactantLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'limiting-reactant-lab', COLS = 6;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  // element colors as in most textbooks; radii in the units of SHAPE
  var EL = { H: ['#FFFFFF', '#D5DEE5', '#73828E', 0.62], O: ['#FF8A78', '#D8321F', '#7F150A', 0.9], N: ['#8FB4FF', '#2F62D0', '#15337A', 0.92], C: ['#8A949C', '#3A444C', '#14191D', 0.95], Cl: ['#A8E58A', '#3E9E35', '#1C5718', 1.14], S: ['#FFE98A', '#DDAE14', '#7C5D00', 1.12] };
  var LIGHT = { room0: '#EDF3F5', room1: '#D8E3E8', bench: '#C9B08A', bench2: '#A98C61', box: 'rgba(255,255,255,.62)', glass: '#7E99A6', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', rack: '#FFFFFF', rackS: '#A9B8C1', well: '#E9EFF2', wellS: '#BECBD2', used: '#DCEFE2', usedS: '#69A781', left: '#FFF1D9', leftS: '#C98A1B', a: '#0A5F8A', b: '#9A4708', p: '#1F6A3C', mute: '#4E5D68', grid: '#D7E0E5', lcd: '#DDE9D3', lcdT: '#1D2A17' };
  var DARK = { room0: '#1C2A33', room1: '#142029', bench: '#5A4A33', bench2: '#3F3424', box: 'rgba(255,255,255,.07)', glass: '#8FA9B6', lab: '#F3F5F4', halo: 'rgba(12,20,26,.88)', rack: '#1B2831', rackS: '#5A6D79', well: '#283842', wellS: '#475A66', used: '#1F4030', usedS: '#6FB98B', left: '#4A3917', leftS: '#E5AE4A', a: '#8FD0F2', b: '#FFBE86', p: '#9BDDB2', mute: '#B8C5CD', grid: '#33454F', lcd: '#C9D8BE', lcdT: '#1D2A17' }, P = LIGHT;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ext(f){ var w = 0, h = 0; X.SHAPE[f].forEach(function(a){ var r = EL[a[0]][3]; w = Math.max(w, Math.abs(a[1]) + r); h = Math.max(h, Math.abs(a[2]) + r); }); return [w, h]; }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { mix: { rx: 'water', n: [4, 1] }, weigh: { rx: 'water', n: [6, 2] }, add: { rx: 'water', n: [8, 1] } }, tab = 'mix';
    var S = { mode: 'explore', q: null, st: EX.mix }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, trail = {};
    function rx(){ return X.rx(S.st.rx); }
    function co(i){ return rx().r[i][0]; }
    function fo(i){ return rx().r[i][1]; }

    /* ---- the stage */
    var stage = el('div', 'lr-stage'), WHY = { mix: 'Add molecules and see which kind runs out', weigh: 'The lighter pile is not always the one that runs out', add: 'Keep adding one reactant and watch the product' };
    var head = K.head({ purpose: WHY.mix, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'mix', items: [{ value: 'mix', label: 'Mix molecules', short: 'Mix' }, { value: 'weigh', label: 'Weigh them', short: 'Weigh' }, { value: 'add', label: 'Keep adding one', short: 'Add more' }], onChange: function(v){ setTab(v); } });
    var picks = el('div', 'lr-picks'); picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Reaction');
    X.EXPLORE.forEach(function(x){ var b = el('button', 'lr-pick', x.name === 'Hydrogen chloride' ? '<span class="lr-long">Hydrogen chloride</span><span class="lr-short">HCl</span>' : x.name === 'Burning methane' ? '<span class="lr-long">Burning methane</span><span class="lr-short">Methane</span>' : x.name); b.type = 'button'; b.setAttribute('data-rx', x.id); b.addEventListener('click', function(){ pickRx(x.id); }); picks.appendChild(b); });
    var scene = el('div', 'lr-scene', '<svg class="lr-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lr-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'lr-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why it stops' }), why = el('div', 'lr-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, picks, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 600); }

    /* ---- controls on the picture */
    function pill(cls, icon, text, fn){ var b = el('button', 'lr-b ' + cls, K.icon(icon) + '<span>' + text + '</span>'); b.type = 'button'; b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    var bAgain = pill('is-again', 'again', 'Watch again', function(){ first(); replay(); });
    var knobs = [null, null], knobFor = '';
    function stepOf(i){ return tab === 'add' && !S.q ? co(i) : 1; }
    function knob(){
      var key = [S.st.rx, tab === 'add' && !S.q, !!S.q].join(); if(key === knobFor){ knobs.forEach(function(k, i){ if(k) k.value(S.st.n[i]); }); return; } knobFor = key; knobs.forEach(function(k){ if(k) k.el.remove(); });
      knobs = [0, 1].map(function(i){
        var k = K.drag(layer, { key: 'gch-lr-' + i, label: (tab === 'weigh' && !S.q ? 'Moles of ' : 'Amount of ') + X.name(fo(i)), min: 0, max: co(i) * COLS, step: stepOf(i), value: S.st.n[i], track: [0, 0, 1, 0], chip: false, quiet: i === 0 && tab === 'add' && !S.q, valuetext: function(v){ return v + ' ' + X.name(fo(i)) + (tab === 'mix' || S.q ? ' molecules' : ' moles'); },
          onInput: function(v){ first(); S.st.n[i] = v; A.pause = 0; if(S.q) S.q.touched(); tour.did(i ? 'b' : 'a'); set(true); } });
        k.el.classList.add(i ? 'is-b' : 'is-a'); return k; });
    }
    function first(){ cue.hide(true); cue2.hide(true); }
    function pickRx(id){ if(S.st.rx === id) return; first(); var st = S.st; st.rx = id; var x = X.rx(id), a = x.r[0][0], b = x.r[1][0]; st.n = tab === 'mix' ? [a * 2, b * 1] : tab === 'weigh' ? ({ water: [6, 2], hcl: [3, 2], methane: [2, 3], ammonia: [2, 9] })[id].slice() : [a * 4, b]; trail = {}; show(st); T.event('generalchemistry-tool-set', { tool: ID, what: id }); }

    /* ---- what each screen shows */
    function view(){ var q = S.q; if(!q) return tab === 'add' ? { graph: true, rack: true, knobs: true } : { box: true, rack: true, knobs: true };
      var t = q.p.type; if(t === 'mix') return { box: true, rack: true, knobs: !q.done }; if(t === 'after') return { box: true, rack: q.done, knobs: false }; if(t === 'graph') return { graph: true, knobs: false }; return { scale: true, knobs: false }; }
    function goes(){ var q = S.q; return !q || q.p.type === 'after' && q.done || q.p.type === 'mix' && (q.done || q.show); } // may the molecules react now?
    function target(){ return view().scale || S.q && view().graph ? 0 : goes() && !A.pause ? X.box(rx(), S.st.n[0], S.st.n[1]).runs : 0; }
    function endRuns(){ return goes() ? X.box(rx(), S.st.n[0], S.st.n[1]).runs : 0; }
    function settled(){ return A.r === endRuns() && !A.go.length && !A.pause; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 640, V = view(); if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = (V.rack ? (ph ? 520 : 600) : ph ? 300 : 420) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - 96), ph ? 480 : 560, ph ? 560 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      P = dark() ? DARK : LIGHT; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var V = view(), nar = W < 640, stk = W < 800, pad = nar ? 8 : 18, eqH = nar ? 44 : 54, g = { W: W, H: H, nar: nar, stk: stk, V: V, pad: pad, eqH: eqH }, top = eqH + (nar ? 4 : 8);
      if(V.rack){
        var lab = tab === 'weigh' && !S.q && !nar ? 122 : 0;
        if(stk){ var rh = clamp((H - top) * (nar ? 0.64 : 0.58), 282, 430); g.m = [pad, top, W - 2 * pad, H - top - rh - (nar ? 6 : 12)]; g.k = [pad, H - rh, W - 2 * pad, rh - (nar ? 6 : 12)]; }
        else { var kw = clamp(W * 0.56, 420, 760); g.m = [pad, top, W - kw - 3 * pad, H - top - pad]; g.k = [W - kw - pad, top, kw, H - top - pad]; }
        var k = g.k, hd = nar ? 19 : 24, rail = V.knobs ? (nar ? 37 : 44) : 8, foot = nar ? 0 : 4, th = Math.floor((k[3] - 3 * hd - 2 * rail - (nar ? 12 : 26) - foot) / 3); g.th = clamp(th, 34, 128); var usedH = 3 * hd + 2 * rail + 3 * g.th + (nar ? 12 : 26); if(!stk && usedH < k[3]){ k[1] += Math.min(18, (k[3] - usedH) / 2); k[3] = usedH; }
        g.lab = lab; g.x0 = k[0] + (nar ? 13 : 16) + lab; g.cw = (k[2] - (nar ? 26 : 32) - lab) / COLS; g.hd = hd; g.rail = rail; var y = k[1] + (nar ? 5 : 10); g.rows = [0, 1, 2].map(function(i){ var o = { h: y, y: y + hd }; y += hd + g.th + (i < 2 ? rail : 0); return o; });
      } else g.m = [pad, top, W - 2 * pad, H - top - pad];
      G = g; bg = null; units(); knob(); knobs.forEach(function(q, i){ if(!q) return; q.hide(!V.knobs); if(V.rack) q.place([g.x0, g.rows[i].y + g.th + g.rail * 0.5, g.x0 + g.cw * COLS, g.rows[i].y + g.th + g.rail * 0.5]); });
      bAgain.hidden = !(V.box && !S.q); bAgain.style.right = W - (stk ? W - pad : g.m[0] + g.m[2]) + 'px'; bAgain.style.top = (nar ? 3 : 7) + 'px'; bAgain.setAttribute('aria-label', 'Watch again'); bAgain.title = 'Watch again'; bAgain.classList.toggle('is-icon', !stk && g.m[2] < 470); bAgain.disabled = !endRuns();
      if(A.new){ A.new = false; snap(); } keepIn(); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); paint();
    }
    function units(){ // one size for all molecules in the trays, one for the box
      var x = rx(); G.u = 9; G.ub = 9; if(!X.SHAPE[x.r[0][1]]) return;
      if(G.V.rack){ var u = 20; [[x.r[0]], [x.r[1]], x.p].forEach(function(L){ var n = L.reduce(function(a, q){ return a + q[0]; }, 0), gr = grid(n), w = 0, h = 0; L.forEach(function(q){ var e = ext(q[1]); w = Math.max(w, e[0]); h = Math.max(h, e[1]); }); u = Math.min(u, (G.cw - 7) / gr[0] / (2 * w + 0.3), (G.th - 6) / gr[1] / (2 * h + 0.3)); }); G.u = u; }
      if(G.V.box){ var a = G.m[2] * G.m[3]; G.ub = clamp(Math.sqrt(a / 30) / 4.4, G.nar ? 6.6 : 9, G.W < 480 ? 9.5 : G.nar ? 13.5 : 17); }
    }
    function grid(n){ return n < 2 ? [1, 1] : n < 3 ? [2, 1] : n < 5 ? [2, 2] : n < 7 ? [3, 2] : [3, 3]; }
    function slots(n){ var g = grid(n), o = []; for(var i = 0; i < n; i++){ var row = Math.floor(i / g[0]), inRow = Math.min(g[0], n - row * g[0]); o.push([(i % g[0] + 0.5) / g[0] + (g[0] - inRow) / g[0] / 2, (row + 0.5) / g[1]]); } return o; }

    /* ================================================================ what moves */
    var A = { r: 0, mol: [], go: [], pause: 0, new: true, n: [0, 0], cells: [], pops: [[], []], gx: 0, wait: 0, bars: 0 }, raf = 0, last = 0, now0 = 0, seen = true, rnd = M.rng(7);
    function born(f, kind, x, y){ var b = G.m, e = ext(f), R = Math.max(e[0], e[1]) * G.ub, a = rnd() * 6.28, mm = X.mm(f), v = clamp(150 / Math.sqrt(mm), 20, 62); return { f: f, kind: kind, x: x == null ? mix(b[0] + R + 4, b[0] + b[2] - R - 4, rnd()) : x, y: y == null ? mix(b[1] + R + 4, b[1] + b[3] - R - 4, rnd()) : y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: v, a: rnd() * 6.28, w: (rnd() - 0.5) * 1.1, R: R, o: 0, dead: false }; }
    function freeOf(k){ return A.mol.filter(function(m){ return m.kind === k && !m.dead; }); }
    function roomy(f, k){ var best = null, bd = -1e9; for(var i = 0; i < 14; i++){ var m = born(f, k), d = 1e9; A.mol.forEach(function(q){ if(!q.dead) d = Math.min(d, Math.hypot(q.x - m.x, q.y - m.y) - q.R - m.R); }); if(d > bd){ bd = d; best = m; } if(d > 6) break; } return best; }
    function reconcile(fast){ // the box holds what the settings and the runs say
      var V = view(); if(!V.box){ A.mol = []; A.go = []; return; } var x = rx(), K0 = target(), act = A.go.length;
      if(A.r > K0) A.r = K0;
      while(A.r + A.go.length > K0 && A.go.length){ // molecules taken out in the middle of a run: that run fades away
        var g = A.go.pop(), e = ease(g.u / 0.42), early = g.u < 0.42; (early ? g.set : g.neu).forEach(function(m){ if(early){ m.x = mix(m.x0, m.x1, e); m.y = mix(m.y0, m.y1, e); } m.dead = true; m.o = 1; A.mol.push(m); });
      }
      act = A.go.length;
      [0, 1].forEach(function(i){ var have = freeOf('r' + i), need = Math.max(0, S.st.n[i] - co(i) * (A.r + act)); for(var j = have.length; j < need; j++){ var m = roomy(fo(i), 'r' + i); if(fast) m.o = 1; A.mol.push(m); } for(j = need; j < have.length; j++) have[j].dead = true; });
      x.p.forEach(function(p, i){ var have = freeOf('p' + i), need = p[0] * A.r; for(var j = have.length; j < need; j++){ var m = roomy(p[1], 'p' + i); if(fast) m.o = 1; A.mol.push(m); } for(j = need; j < have.length; j++) have[j].dead = true; });
      if(fast) A.mol = A.mol.filter(function(m){ return !m.dead; });
    }
    function start(){ // one run: the nearest molecules meet
      var x = rx(), A0 = freeOf('r0').filter(ok), B0 = freeOf('r1').filter(ok), seed = co(0) <= co(1) ? A0[0] : B0[0]; function ok(m){ return m.o > 0.6; } if(!seed || A0.length < co(0) || B0.length < co(1)) return false;
      function near(L, n){ return L.slice().sort(function(p, q){ return Math.hypot(p.x - seed.x, p.y - seed.y) - Math.hypot(q.x - seed.x, q.y - seed.y); }).slice(0, n); }
      var set = near(A0, co(0)).concat(near(B0, co(1))), cxx = 0, cyy = 0; set.forEach(function(m){ cxx += m.x / set.length; cyy += m.y / set.length; });
      var R = set.length < 3 ? 1.5 * G.ub : 2.1 * G.ub, b = G.m, RR = R + 3 * G.ub; cxx = clamp(cxx, b[0] + RR, b[0] + b[2] - RR); cyy = clamp(cyy, b[1] + Math.min(RR, b[3] / 2 - 2), b[1] + b[3] - Math.min(RR, b[3] / 2 - 2));
      set.sort(function(p, q){ return Math.atan2(p.y - cyy, p.x - cxx) - Math.atan2(q.y - cyy, q.x - cxx); }); var old = [];
      set.forEach(function(m, i){ var t = i / set.length * 6.283 + 0.4; m.x0 = m.x; m.y0 = m.y; m.x1 = cxx + Math.cos(t) * R; m.y1 = cyy + Math.sin(t) * R; atoms(m, m.x1, m.y1).forEach(function(q){ old.push(q); }); m.gone = true; });
      var pr = []; x.p.forEach(function(p, i){ for(var j = 0; j < p[0]; j++) pr.push([p[1], 'p' + i]); }); var R2 = pr.length < 2 ? 0 : (pr.length < 3 ? 1.9 : 2.7) * G.ub, neu = [], moves = [];
      pr.forEach(function(q, i){ var t = i / pr.length * 6.283, m = born(q[0], q[1], cxx + Math.cos(t) * R2, cyy + Math.sin(t) * R2); m.vx = Math.cos(t) * m.v * (R2 ? 1 : 0.5); m.vy = Math.sin(t) * m.v * (R2 ? 1 : 0.5); m.o = 1; neu.push(m); });
      neu.forEach(function(m){ atoms(m, m.x, m.y).forEach(function(q){ var bi = -1, bd = 1e9; old.forEach(function(o, j){ if(o.taken || o.e !== q.e) return; var d = Math.hypot(o.x - q.x, o.y - q.y); if(d < bd){ bd = d; bi = j; } }); if(bi >= 0){ old[bi].taken = true; moves.push({ e: q.e, x0: old[bi].x, y0: old[bi].y, x1: q.x, y1: q.y }); } }); });
      A.mol = A.mol.filter(function(m){ return !m.gone; }); A.go.push({ u: 0, set: set, neu: neu, moves: moves, x: cxx, y: cyy }); return true;
    }
    function atoms(m, x, y){ var c = Math.cos(m.a), si = Math.sin(m.a), u = G.ub; return X.SHAPE[m.f].map(function(q){ return { e: q[0], x: x + (q[1] * c - q[2] * si) * u, y: y + (q[1] * si + q[2] * c) * u }; }); }
    function drift(dt){
      var b = G.m, L = A.mol, i, j; L.forEach(function(m){ m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt; });
      for(i = 0; i < L.length; i++) for(j = i + 1; j < L.length; j++){ var p = L[i], q = L[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, o = (p.R + q.R) * 0.92 - d; if(o > 0){ dx /= d; dy /= d; var s2 = Math.min(o / 2, 60 * dt); p.x -= dx * s2; p.y -= dy * s2; q.x += dx * s2; q.y += dy * s2; var vr = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy; if(vr < 0){ p.vx += vr * dx; p.vy += vr * dy; q.vx -= vr * dx; q.vy -= vr * dy; } } }
      L.forEach(function(m){ var v = Math.hypot(m.vx, m.vy) || 1, k = 1 + (m.v / v - 1) * Math.min(1, dt * 1.5); m.vx *= k; m.vy *= k; wall(m, b); });
    }
    function wall(m, b){ var x0 = b[0] + m.R + 5, x1 = b[0] + b[2] - m.R - 5, y0 = b[1] + m.R + 5, y1 = b[1] + b[3] - m.R - 5; if(m.x < x0){ m.x = x0; m.vx = Math.abs(m.vx); } if(m.x > x1){ m.x = x1; m.vx = -Math.abs(m.vx); } if(m.y < y0){ m.y = y0; m.vy = Math.abs(m.vy); } if(m.y > y1){ m.y = y1; m.vy = -Math.abs(m.vy); } }
    function keepIn(){ if(!view().box || !G) return; if(A.go.length){ A.r += A.go.length; A.go = []; A.r = Math.min(A.r, target()); reconcile(true); } A.mol.forEach(function(m){ var e = ext(m.f); m.R = Math.max(e[0], e[1]) * G.ub; wall(m, G.m); }); }
    function snap(){ A.pause = 0; A.go = []; A.mol = []; A.r = endRuns(); if(S.q && !S.q.done) A.r = goes() ? A.r : 0; reconcile(true); rackTo(true); A.gx = S.st.n[1]; A.bars = S.q && S.q.done ? 1 : 0; spread(); }
    function spread(){ if(view().box) for(var i = 0; i < 50; i++) drift(0.02); }
    function rackTo(fast, dt){
      for(var k = 0; k < COLS; k++){ var on = k < A.r ? 1 : 0, act = k >= A.r && k < A.r + A.go.length ? clamp((A.go[k - A.r].u - 0.35) / 0.5, 0, 1) : null; if(A.cells[k] == null) A.cells[k] = 0; if(fast) A.cells[k] = on; else if(act != null) A.cells[k] = Math.max(A.cells[k], act); else A.cells[k] = clamp(A.cells[k] + (on ? 1 : -1) * dt * 4.5, 0, 1); }
      [0, 1].forEach(function(i){ for(var j = 0; j < 40; j++){ var o = j < S.st.n[i] ? 1 : 0; if(A.pops[i][j] == null || fast) A.pops[i][j] = o; else A.pops[i][j] = clamp(A.pops[i][j] + (o ? 1 : -1) * dt * 5.5, 0, 1); } });
    }
    function replay(){ A.r = 0; A.go = []; A.pause = 0.9; reconcile(false); if(K.reduced()){ snap(); words(); paint(); fade(); return; } words(); run(); }
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); }
    function set(drag){
      knob(); bAgain.disabled = !endRuns(); if(tab === 'add' && !S.q){ var k = S.st.n[0]; trail[k] = Math.max(trail[k] || 0, S.st.n[1]); A.r = endRuns(); } if(K.reduced()){ snap(); words(); paint(); if(!drag) fade(); return; } reconcile(false); words(); run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, V = view(), was = settled(), r0 = A.r; last = t; now0 += dt;
      if(A.pause > 0){ A.pause = Math.max(0, A.pause - dt); }
      if(V.box){
        drift(dt); A.mol.forEach(function(m){ m.o = clamp(m.o + (m.dead ? -1 : 1) * dt * 4, 0, 1); }); A.mol = A.mol.filter(function(m){ return !m.dead || m.o > 0; });
        A.go.forEach(function(g){ g.u += dt / 1.5; }); while(A.go.length && A.go[0].u >= 1){ var g0 = A.go.shift(); g0.neu.forEach(function(m){ A.mol.push(m); }); A.r++; if(A.r > target()) A.r = target(); reconcile(false); }
        var tg = target(); if(!A.pause && A.r + A.go.length < tg && (!A.go.length || A.go[A.go.length - 1].u > 0.5)) start();
      }
      rackTo(false, dt); var gx = S.st.n[1]; A.gx += (gx - A.gx) * Math.min(1, dt * 14); if(Math.abs(gx - A.gx) < 0.01) A.gx = gx; A.bars = clamp(A.bars + (S.q && S.q.done ? 1 : -1) * dt * 1.6, 0, 1);
      if(was !== settled() || r0 !== A.r) words(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, sz, w){ c.font = (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    // "2 H2 + O2" with small lowered digits: only digits that follow a letter are lowered
    function parts(t){ var o = [], re = /([A-Za-z)])(\d+)/g, i = 0, m; while((m = re.exec(t))){ o.push([t.slice(i, m.index + 1), 0]); o.push([m[2], 1]); i = m.index + m[0].length; } o.push([t.slice(i), 0]); return o.filter(function(q){ return q[0]; }); }
    function fw(c, t, sz, w){ return parts(t).reduce(function(a, q){ return a + wid(c, q[0], q[1] ? sz * 0.7 : sz, w || 900); }, 0); }
    function ftxt(c, x, y, t, o){ var W = fw(c, t, o.s, o.w || 900), x0 = o.al === 'right' ? x - W : o.al === 'left' ? x : x - W / 2; parts(t).forEach(function(q){ x0 += txt(c, x0, y + (q[1] ? o.s * 0.28 : 0), q[0], { al: 'left', s: q[1] ? o.s * 0.7 : o.s, w: o.w || 900, fg: o.fg, halo: o.halo }); }); return W; }
    function plain(f, n){ return (n > 1 ? n + ' ' : '') + f; }
    function atom(c, e, x, y, u, al){
      var k = e + Math.round(u * 4), v = SPR[k], R = EL[e][3] * u; if(!v){ v = SPR[k] = document.createElement('canvas'); var h = Math.ceil(R + 2), d = v.getContext('2d'), g; v.width = v.height = Math.ceil(h * 2 * dpr); d.scale(dpr, dpr); g = d.createRadialGradient(h - R * 0.38, h - R * 0.42, R * 0.08, h, h, R * 1.05); g.addColorStop(0, EL[e][0]); g.addColorStop(0.55, EL[e][1]); g.addColorStop(1, EL[e][2]); d.beginPath(); d.arc(h, h, R, 0, 7); d.fillStyle = g; d.fill(); d.lineWidth = Math.max(0.7, u * 0.07); d.strokeStyle = EL[e][2]; if(e === 'C' && dark()){ d.lineWidth = Math.max(1.2, u * 0.12); d.strokeStyle = '#B9C4CB'; } d.stroke(); v.h = h; }
      if(al != null) c.globalAlpha = al; c.drawImage(v, x - v.h, y - v.h, v.h * 2, v.h * 2); if(al != null) c.globalAlpha = 1;
    }
    function molecule(c, f, x, y, u, a, al){ var co2 = Math.cos(a || 0), si = Math.sin(a || 0); if(al != null) c.globalAlpha = al; X.SHAPE[f].forEach(function(q){ atom(c, q[0], x + (q[1] * co2 - q[2] * si) * u, y + (q[1] * si + q[2] * co2) * u, u); }); c.globalAlpha = 1; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i, r = M.rng(4); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.room0); g.addColorStop(1, P.room1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      var by = G.V.box && !G.stk ? H - 40 : G.V.scale ? H - (G.nar ? 34 : 60) : H + 9; if(by < H){ g = c.createLinearGradient(0, by, 0, H); g.addColorStop(0, P.bench); g.addColorStop(1, P.bench2); c.fillStyle = g; c.fillRect(0, by, W, H - by); c.strokeStyle = P.bench2; for(i = 0; i < 6; i++){ c.globalAlpha = 0.25; c.beginPath(); var y = by + 5 + r() * (H - by); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + 5, W * 0.6, y - 5, W, y + 2); c.stroke(); } c.globalAlpha = 1; } G.by = by;
      if(G.V.box){ var m = G.m, x = m[0], yy = m[1], w = m[2], h = m[3]; c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 16; c.shadowOffsetY = 5; rr(c, x, yy, w, h, G.nar ? 16 : 26); c.fillStyle = dark() ? '#22333D' : '#F7FBFC'; c.fill(); c.restore(); g = c.createLinearGradient(x, yy, x + w, yy + h); g.addColorStop(0, dark() ? 'rgba(170,215,235,.16)' : 'rgba(196,226,236,.75)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, dark() ? 'rgba(170,215,235,.12)' : 'rgba(186,218,230,.6)'); rr(c, x, yy, w, h, G.nar ? 16 : 26); c.fillStyle = g; c.fill(); }
      if(G.V.rack){ var k = G.k; c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, k[0], k[1], k[2], k[3], G.nar ? 12 : 18); c.fillStyle = P.rack; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = P.rackS; c.stroke(); }
      return v;
    }
    function glass(c){ var m = G.m, r = G.nar ? 16 : 26; rr(c, m[0] + 1.5, m[1] + 1.5, m[2] - 3, m[3] - 3, r); c.lineWidth = 3.5; c.strokeStyle = P.glass; c.stroke(); c.lineCap = 'round'; c.lineWidth = G.nar ? 3 : 5; c.strokeStyle = dark() ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(m[0] + 11, m[1] + r + 6); c.lineTo(m[0] + 11, m[1] + Math.min(m[3] * 0.55, 190)); c.stroke(); }
    function box(c){
      var m = G.m; c.save(); rr(c, m[0], m[1], m[2], m[3], G.nar ? 16 : 26); c.clip();
      A.mol.forEach(function(q){ molecule(c, q.f, q.x, q.y, G.ub, q.a, q.o); });
      A.go.forEach(function(g){ var k = 0.42, u = g.u, f = clamp(1 - Math.abs(u - 0.52) / 0.24, 0, 1); if(f > 0){ var R = G.ub * 7, gr = c.createRadialGradient(g.x, g.y, 2, g.x, g.y, R); gr.addColorStop(0, 'rgba(255,214,102,' + 0.75 * f + ')'); gr.addColorStop(1, 'rgba(255,214,102,0)'); c.fillStyle = gr; c.fillRect(g.x - R, g.y - R, 2 * R, 2 * R); }
        if(u < k) g.set.forEach(function(q){ var e = ease(u / k); molecule(c, q.f, mix(q.x0, q.x1, e), mix(q.y0, q.y1, e), G.ub, q.a); }); else { var e2 = ease((u - k) / (0.92 - k)); g.moves.forEach(function(q){ atom(c, q.e, mix(q.x0, q.x1, e2), mix(q.y0, q.y1, e2), G.ub); }); } });
      c.restore(); glass(c);
    }
    function equation(c){ // the equation, with each side's color
      var x = rx(), again = G.V.box && !S.q, sz = G.nar ? 18 : 25, y = G.eqH / 2 + (G.nar ? 2 : 3), L = [[plain(x.r[0][1], x.r[0][0]), P.a], [' + ', P.lab], [plain(x.r[1][1], x.r[1][0]), P.b], ['  →  ', P.lab], [x.p.map(function(p){ return plain(p[1], p[0]); }).join(' + '), P.p]], W = 0, room = (G.stk || !G.V.rack ? G.W - 2 * G.pad : G.m[2]) - (again ? (G.nar ? 100 : G.stk ? 330 : G.m[2] < 470 ? 58 : 165) : 0), fit = function(){ W = L.reduce(function(a, q){ return a + fw(c, q[0], sz); }, 0); return W; }; while(fit() > room && sz > 13) sz -= 0.5; var x0 = G.stk || !G.V.rack ? (G.W - W) / 2 : G.m[0] + (again ? 6 : (G.m[2] - W) / 2); L.forEach(function(q){ x0 += ftxt(c, x0, y, q[0], { al: 'left', s: sz, fg: q[1] }); });
      if(!G.stk && G.V.rack){ txt(c, G.x0 + G.cw * COLS / 2, y + 1, 'Each column is one run of the equation', { s: 14.5, w: 800, fg: P.mute }); }
    }
    function tag(c, x, y, t, kind){ var sz = G.nar ? 12 : 14, w = fw(c, t, sz, 900) + (G.nar ? 12 : 18), h = G.nar ? 17 : 21, C2 = { lim: ['#B3261E', '#FFFFFF', '#B3261E'], left: [P.left, P.lab, P.leftS], made: [P.used, P.lab, P.usedS], off: [P.well, P.lab, P.wellS] }[kind]; rr(c, x - w, y - h / 2, w, h, h / 2); c.fillStyle = C2[0]; c.fill(); c.lineWidth = 1.3; c.strokeStyle = C2[2]; c.stroke(); ftxt(c, x - w / 2, y + 0.5, t, { s: sz, fg: C2[1] }); return w; }
    function rack(c){
      var x = rx(), q = S.q, n = S.st.n, B = X.box(x, n[0], n[1]), done = settled() && goes(), g2 = tab === 'weigh' && !q, xr = G.x0 + G.cw * COLS;
      [0, 1, 2].forEach(function(i){
        var R = G.rows[i], y = R.y, cx0, k, hy = R.h + G.hd / 2, col = [P.a, P.b, P.p][i], sz = G.nar ? 14 : 17;
        for(k = 0; k < COLS; k++){ // the wells
          cx0 = G.x0 + k * G.cw; var u = A.cells[k] || 0, has = i < 2 && n[i] > k * co(i), over = has && done && u < 0.5; rr(c, cx0 + 2, y + 1, G.cw - 4, G.th - 2, G.nar ? 7 : 10); c.fillStyle = over ? P.left : P.well; c.fill(); if(u > 0){ c.globalAlpha = u; c.fillStyle = P.used; c.fill(); c.globalAlpha = 1; } c.lineWidth = over || u > 0.5 ? 1.8 : 1.1; c.strokeStyle = u > 0.5 ? P.usedS : over ? P.leftS : P.wellS; c.stroke();
          var L = []; if(i < 2) for(var j = 0; j < co(i); j++) L.push([fo(i), A.pops[i][k * co(i) + j] || 0, mix(1, 0.3, u)]); else x.p.forEach(function(p){ for(var j2 = 0; j2 < p[0]; j2++) L.push([p[1], u, 1]); });
          var sl = slots(L.length); L.forEach(function(p, j3){ if(p[1] <= 0) return; molecule(c, p[0], cx0 + 3 + sl[j3][0] * (G.cw - 6), y + 2 + sl[j3][1] * (G.th - 4), G.u * mix(0.55, 1, ease(p[1])), 0, p[1] * p[2]); });
        }
        var unit = g2 || tab === 'add' && !q ? ' mol' : '', left, t; if(i < 2){ var w1 = ftxt(c, G.x0 + 3, hy, n[i] + unit + ' ' + fo(i), { al: 'left', s: sz, fg: col }); if(g2){ lcd(c, i, w1, hy); } else txt(c, G.x0 + 10 + w1, hy, 'put in', { al: 'left', s: G.nar ? 12.5 : 14.5, w: 700, fg: P.mute });
          left = n[i] - co(i) * A.r; if(!done){ t = goes() && A.r ? left + ' left' : ''; if(t) tag(c, xr - 2, hy, t, 'off'); } else if(!n[i]) tag(c, xr - 2, hy, 'none', 'off'); else if(B.runs && B.both) tag(c, xr - 2, hy, 'all used', 'lim'); else if(B.runs && B.lim === i) tag(c, xr - 2, hy, left ? left + ' left, too few' : 'runs out first', 'lim'); else tag(c, xr - 2, hy, left + (B.runs ? ' left over' : ' not used'), 'left'); }
        else { var made = x.p.map(function(p){ return (p[0] * A.r) + unit + ' ' + p[1]; }).join(' + '), hidden = q && !goes(), w3 = ftxt(c, G.x0 + 3, hy, hidden ? x.p.map(function(p){ return p[1]; }).join(' + ') : made, { al: 'left', s: sz, fg: col }); if(!hidden){ if(g2) lcd(c, 2, w3, hy); else txt(c, G.x0 + 10 + w3, hy, 'made', { al: 'left', s: G.nar ? 12.5 : 14.5, w: 700, fg: P.mute }); } if(!hidden) tag(c, xr - 2, hy, X.pl(A.r, 'run'), 'made'); }
        if(i < 2 && G.V.knobs){ var ry = y + G.th + G.rail / 2; for(k = 0; k <= COLS; k++){ c.fillStyle = P.mute; c.globalAlpha = 0.55; c.fillRect(G.x0 + k * G.cw - 0.75, ry - 7, 1.5, 14); c.globalAlpha = 1; } }
      });
      if(g2 && !G.nar) [0, 1, 2].forEach(function(i){ balance(c, G.k[0] + 12, G.rows[i].y - G.hd * 0.2, G.lab - 14, G.th + G.hd * 0.2, i); });
      // where the equation stops
      if(done && B.runs && !B.both){ var lx = G.x0 + G.cw * B.runs; c.strokeStyle = '#B3261E'; if(dark()) c.strokeStyle = '#FF9C8F'; c.lineWidth = 3; [0, 1, 2].forEach(function(i){ c.beginPath(); c.moveTo(lx, G.rows[i].y - 2); c.lineTo(lx, G.rows[i].y + G.th + 2); c.stroke(); }); }
    }
    function massOf(i){ var x = rx(); return i < 2 ? S.st.n[i] * X.mm(fo(i)) : x.p.reduce(function(a, p){ return a + p[0] * A.r * X.mm(p[1]); }, 0); }
    function gr(v){ return v ? X.p3(v) + ' g' : '0 g'; }
    function lcd(c, i, w, y){ var t = gr(massOf(i)), sz = G.nar ? 13 : 14.5, x = G.x0 + w + 10; if(!G.nar) return; var ww = wid(c, t, sz, 900) + 10; rr(c, x, y - 9, ww, 18, 4); c.fillStyle = P.lcd; c.fill(); c.lineWidth = 1; c.strokeStyle = '#6E7F63'; c.stroke(); txt(c, x + 5, y + 0.5, t, { al: 'left', s: sz, w: 900, fg: P.lcdT }); }
    function balance(c, x, y, w, h, i, big){ // a digital balance; on its pan a jar that fills with the mass
      var bh = big ? h * 0.3 : Math.min(32, h * 0.42), by = y + h - bh, t = big ? big.t : gr(massOf(i)), g = c.createLinearGradient(0, by, 0, by + bh), jw = w * (big ? 0.42 : 0.46), jh = by - y - (big ? 14 : 7), jx = x + (w - jw) / 2, jy = by - jh - (big ? 11 : 5), m = big ? big.fill : clamp(massOf(i) / 200, 0, 1), col = big ? big.col : [P.a, P.b, P.p][i];
      rr(c, x + w * 0.1, by - (big ? 11 : 5), w * 0.8, big ? 9 : 4, 3); c.fillStyle = '#9AA9B2'; c.fill(); g.addColorStop(0, '#F4F7F8'); g.addColorStop(1, '#BAC6CC'); rr(c, x, by, w, bh, big ? 12 : 7); c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#66767F'; c.stroke();
      var sz = big ? Math.min(24, bh * 0.44) : 15; var tagged = big && big.mol; rr(c, x + w * 0.09, by + bh * 0.18, w * 0.82, bh * 0.64, tagged ? 9 : 4); c.fillStyle = tagged ? '#FFFFFF' : P.lcd; c.fill(); c.strokeStyle = tagged ? '#8495A0' : '#6E7F63'; c.lineWidth = 1; c.stroke(); while(sz > 11 && wid(c, t, sz, 900) > w * 0.78) sz -= 0.5; txt(c, x + w / 2, by + bh / 2 + 0.5, t, { s: sz, w: 900, fg: P.lcdT });
      if(jh > 12){ rr(c, jx, jy, jw, jh, big ? 12 : 6); c.save(); c.clip(); c.fillStyle = dark() ? 'rgba(220,240,248,.18)' : 'rgba(225,240,246,.9)'; c.fillRect(jx, jy, jw, jh); if(m > 0){ var fh = jh * (0.12 + 0.76 * Math.sqrt(m)); c.globalAlpha = 0.85; c.fillStyle = col; c.fillRect(jx, jy + jh - fh, jw, fh); c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.fillRect(jx, jy + jh - fh, jw, 2.5); c.globalAlpha = 1; } c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(jx + jw * 0.1, jy, jw * 0.1, jh); c.restore(); rr(c, jx, jy, jw, jh, big ? 12 : 6); c.lineWidth = big ? 2.4 : 1.6; c.strokeStyle = P.glass; c.stroke();
        if(big){ var fs = 22; while(fs > 12 && fw(c, big.f, fs) > jw - 14) fs -= 1; rr(c, jx + 5, jy + jh * 0.36, jw - 10, fs + 12, 6); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#8495A0'; c.stroke(); ftxt(c, x + w / 2, jy + jh * 0.36 + fs / 2 + 6, big.f, { s: fs, fg: '#0B1B33' }); } }
    }
    function scale(c){ // two reactants on balances; once answered, how many runs each is enough for
      var p = S.q.p, z = p.z, x = rx(), m = G.m, u = ease(A.bars), barH = (G.nar ? 74 : 116) * u, w = Math.min(G.nar ? 210 : 300, m[2] * (G.nar ? 0.38 : 0.4)), h = Math.min(m[3] - (G.nar ? 84 : 124) * u - (G.nar ? 12 : 26), G.nar ? Math.max(210, w * 1.9) : 560), y = G.by - h + (G.nar ? 10 : 18) - 0;
      if(u > 0){ y = m[1] + 2; } [0, 1].forEach(function(i){ var X0 = G.W / 2 + (i ? 1 : -1) * (w / 2 + (G.nar ? 14 : 34)) - w / 2, mol = p.inMol; balance(c, X0, y, w, h, i, { mol: mol, t: mol ? X.p3(z.n[i]) + ' mol' : X.p3(z.g[i]) + ' g', f: fo(i), col: i ? (dark() ? '#C9772F' : '#D98A45') : (dark() ? '#3F8FBC' : '#4A9CC9'), fill: mol ? clamp(z.n[i] / 2, 0.03, 1) : clamp(z.g[i] / 200, 0.02, 1) }); });
      if(u > 0){ var bw = Math.min(m[2] - (G.nar ? 12 : 40), 620), bx = (G.W - bw) / 2, top = Math.max(z.q.sets[0], z.q.sets[1]), h1 = G.nar ? 24 : 34, y0 = m[1] + m[3] - (G.nar ? 80 : 122) + 4; c.globalAlpha = u; rr(c, bx - 10, y0 - 6, bw + 20, (G.nar ? 82 : 122), 12); c.fillStyle = P.rack; c.fill(); c.lineWidth = 1.4; c.strokeStyle = P.rackS; c.stroke(); txt(c, bx, y0 + (G.nar ? 6 : 10), 'Enough for this many mol of runs', { al: 'left', s: G.nar ? 12.5 : 14.5, w: 800, fg: P.mute });
        [0, 1].forEach(function(i){ var yy = y0 + (G.nar ? 16 : 24) + i * (h1 + 4), L = z.q.sets[i] / top * (bw - (G.nar ? 98 : 124)) * u, li = z.q.lim === i; rr(c, bx, yy, bw, h1, 6); c.fillStyle = P.well; c.fill(); rr(c, bx, yy, Math.max(8, L), h1, 6); c.fillStyle = i ? '#D98A45' : '#4A9CC9'; c.fill(); var t = fo(i) + ': ' + X.p3(z.q.sets[i]), ts = G.nar ? 13 : 16, tw = fw(c, t, ts), ins = L > tw + 18; ftxt(c, ins ? bx + 9 : bx + L + 8, yy + h1 / 2, t, { al: 'left', s: ts, fg: ins ? '#0B1B33' : P.lab }); if(li) tag(c, bx + bw - 4, yy + h1 / 2, 'runs out first', 'lim'); }); c.globalAlpha = 1; }
    }
    function graph(c){
      var q = S.q, x = rx(), m = G.m, n = S.st.n, gg = q ? q.p.g : { fixed: 0, vary: 1, bend: n[0] / co(0) * co(1), max: co(1) * COLS, top: x.p[0][0] * COLS }, P0 = x.p[0], nar = G.nar, xmax = q ? Math.max(gg.max, 0) : gg.max, ymax = q ? gg.top * 1.25 : gg.top;
      rr(c, m[0], m[1], m[2], m[3], nar ? 12 : 18); c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4; c.fillStyle = dark() ? '#1B2831' : '#FFFEF8'; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = P.rackS; c.stroke();
      var X0 = m[0] + (nar ? 34 : 52), X1 = m[0] + m[2] - (nar ? 16 : 28), Y0 = m[1] + m[3] - (nar ? 36 : 52), Y1 = m[1] + (nar ? 36 : 50), fx = function(v){ return mix(X0, X1, v / xmax); }, fy = function(v){ return mix(Y0, Y1, v / ymax); }, ts = nar ? 12 : 14.5, k, st = Math.max(1, Math.ceil(xmax / (nar ? 8 : 12))), sy = Math.max(1, Math.ceil(ymax / (m[3] < 200 ? 4 : 7))); if(!q){ st = Math.max(st, co(1)); if(co(0)) sy = Math.max(sy, P0[0]); while(ymax / sy > (m[3] < 210 ? 4 : 7)) sy += P0[0]; }
      c.lineWidth = 1; for(k = 0; k <= xmax + 1e-9; k += st){ c.strokeStyle = P.grid; c.beginPath(); c.moveTo(fx(k), Y0); c.lineTo(fx(k), Y1); c.stroke(); txt(c, fx(k), Y0 + 11, String(k), { s: ts, w: 700 }); } for(k = 0; k <= ymax + 1e-9; k += sy){ c.strokeStyle = P.grid; c.beginPath(); c.moveTo(X0, fy(k)); c.lineTo(X1, fy(k)); c.stroke(); txt(c, X0 - 7, fy(k), String(k), { al: 'right', s: ts, w: 700 }); }
      c.strokeStyle = P.lab; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y1 - 4); c.lineTo(X0, Y0); c.lineTo(X1 + 4, Y0); c.stroke(); ftxt(c, X0 - (nar ? 26 : 40), m[1] + (nar ? 13 : 20), P0[1] + ' made (mol)', { al: 'left', s: nar ? 13 : 16, fg: P.p }); ftxt(c, X1, Y0 + (nar ? 25 : 34), x.r[gg.vary][1] + ' added (mol)', { al: 'right', s: nar ? 13 : 16, fg: gg.vary ? P.b : P.a });
      function line(bend, slope, upto, col, w){ c.beginPath(); c.moveTo(fx(0), fy(0)); c.lineTo(fx(Math.min(bend, upto)), fy(Math.min(bend, upto) * slope)); if(upto > bend) c.lineTo(fx(upto), fy(bend * slope)); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
      if(q){ line(gg.bend, gg.top / gg.bend, xmax, P.p, nar ? 3.5 : 5); if(gg.at){ var yv = Math.min(gg.at / gg.bend, 1) * gg.top; dot(c, fx(gg.at), fy(yv)); } if(q.done && A.bars > 0){ c.globalAlpha = A.bars; c.strokeStyle = dark() ? '#FF9C8F' : '#B3261E'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(fx(gg.bend), Y0); c.lineTo(fx(gg.bend), fy(gg.top)); c.stroke(); var lft = fx(gg.bend) > (X0 + X1) / 2; txt(c, fx(gg.bend) + (lft ? -8 : 8), Y0 - (nar ? 14 : 22), 'both run out here', { al: lft ? 'right' : 'left', s: nar ? 12.5 : 15, w: 900, halo: true }); c.globalAlpha = 1; } return; }
      var slope = P0[0] / co(1); Object.keys(trail).map(Number).sort(function(a, b){ return a - b; }).forEach(function(f){ if(f === n[0] || !f) return; var bd = f / co(0) * co(1); line(bd, slope, trail[f], dark() ? '#6C808C' : '#9DB0BA', 3); if(trail[f] > bd) ftxt(c, fx(trail[f]) - 2, fy(bd * slope) - (nar ? 10 : 13), 'with ' + f + ' ' + fo(0), { al: 'right', s: nar ? 12 : 13.5, w: 800, fg: P.mute, halo: true }); });
      if(n[0]){ line(gg.bend, slope, Math.max(A.gx, trail[n[0]] || 0), P.p, nar ? 4 : 5.5); dot(c, fx(A.gx), fy(Math.min(A.gx, gg.bend) * slope)); if((trail[n[0]] || 0) > gg.bend) ftxt(c, X1 - 2, Math.max(fy(gg.bend * slope) - (nar ? 20 : 26), Y1 - 8), 'with ' + n[0] + ' ' + fo(0), { al: 'right', s: nar ? 13 : 15, fg: P.a, halo: true }); } else dot(c, fx(A.gx), fy(0));
    }
    function dot(c, x, y){ c.beginPath(); c.arc(x, y, G.nar ? 8 : 11, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = G.nar ? 4 : 5; c.strokeStyle = '#1F6A3C'; c.stroke(); }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, V = G.V; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); equation(c); if(V.box) box(c); if(V.graph) graph(c); if(V.scale) scale(c); if(V.rack) rack(c);
    }

    /* ---- words */
    var wordKey = '';
    function words(){
      var n = S.st.n, x = rx(), done = settled(), k = JSON.stringify([S.st, tab, done, A.r, S.q && S.q.done, S.q && S.q.seed]); if(k === wordKey) return; wordKey = k; var B = X.box(x, n[0], n[1]), pr = (tab === 'weigh' ? X.chainG : tab === 'add' ? X.chainAdd : X.chain)(x, n[0], n[1]);
      if(!S.q){ if(!done && tab !== 'add') pr[pr.length - 1] = { t: 'reacting now', role: 'off' }; cause.set(pr); if(done) say(cause.text()); }
      var L = 'The equation: ' + x.r.concat([]).map(function(p){ return p[0] + ' ' + X.name(p[1]); }).join(' and ') + ' make ' + x.p.map(function(p){ return p[0] + ' ' + X.name(p[1]); }).join(' and ') + '. ';
      if(view().scale) L += 'On the bench: ' + x.r.map(function(p, i){ return (S.q.p.inMol ? X.p3(S.q.p.z.n[i]) + ' moles' : X.p3(S.q.p.z.g[i]) + ' grams') + ' of ' + X.name(p[1]); }).join(' and ') + '.'; else if(S.q && view().graph){ var g = S.q.p.g; L += 'A graph of the ' + X.name(x.p[0][1]) + ' made against the ' + X.name(x.r[g.vary][1]) + ' added. It rises in a straight line to ' + g.top + ' moles at ' + g.bend + ' moles added, then stays flat.' + (g.at ? ' A dot marks ' + g.at + ' moles added.' : ''); }
      else { L += 'Put in: ' + n[0] + ' ' + X.name(fo(0)) + ' and ' + n[1] + ' ' + X.name(fo(1)) + '. '; if(goes()) L += 'After ' + X.pl(A.r, 'run') + ': ' + x.p.map(function(p){ return p[0] * A.r + ' ' + X.name(p[1]); }).join(' and ') + ' made, ' + (n[0] - co(0) * A.r) + ' ' + X.name(fo(0)) + ' and ' + (n[1] - co(1) * A.r) + ' ' + X.name(fo(1)) + ' left.' + (done && B.runs && !B.both ? ' ' + X.cap(X.name(fo(B.lim))) + ' ran out first.' : ''); }
      cv.setAttribute('aria-label', L); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(i){ var k = knobs[i]; return k && !k.el.hidden && k.el.querySelector('.tk2-knob'); }
    function at(i){ return function(){ var n = knobEl(i); if(n && G && G.V.rack) return [G.x0 + G.cw * Math.min(COLS - 1.6, S.st.n[i] / co(i) + (G.nar ? 1.9 : 1.4)), G.rows[i].y + G.th + G.rail / 2 - 8]; // over the empty trays, never on the full ones
      if(!n) return [0, 0]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 4]; }; }
    var cue = K.cue(layer, { key: 'gch-lr-b', text: 'Drag to add oxygen', side: 'above', at: at(1) }), cue2 = K.cue(layer, { key: 'gch-lr-add', text: 'Drag to add more', side: 'above', at: at(1) });
    var tour = K.tour({ key: 'gch-lr', label: 'Show me how', steps: [
      { id: 'b', text: 'Drag this knob. Each column you fill lets the equation run once more.', target: function(){ return knobEl(1) || scene; } },
      { id: 'a', text: 'Now drag the other one. The shorter row is the one that runs out.', target: function(){ return knobEl(0) || scene; } },
      { id: 'look', text: 'Red marks what runs out first. Orange trays hold what is left over.', target: function(){ return scene; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q && tab !== 'mix'){ tabs.value('mix'); setTab('mix'); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); head.purpose(WHY[v]); show(EX[v]); if(v === 'mix' && S.st.rx === 'water') cue.show(); if(v === 'add') cue2.show(); if(tour.active()) tour.place(); refHtml(); T.event('generalchemistry-tool-mode', { tool: ID, mode: v }); }
    function show(st, anim){
      S.st = st; A.new = true; knobFor = ''; G = null; wordKey = ''; if(tab === 'add' && !S.q) trail[st.n[0]] = Math.max(trail[st.n[0]] || 0, st.n[1]); [].forEach.call(picks.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-rx') === st.rx)); });
      layout(true); if(anim && !K.reduced()){ A.r = 0; A.pause = 0.5; A.go = []; A.mol = []; reconcile(true); spread(); rackTo(true); A.bars = 0; } words(); run();
    }
    var ref = el('div', 'lr-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var x = rx(), n = S.st.n, o = ''; if(!S.q){ var B = X.box(x, n[0], n[1]); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This box now</h3><p>' + X.eq(x) + '</p>' + T.dataTable(['', X.html(fo(0)), X.html(fo(1))].concat(x.p.map(function(p){ return X.html(p[1]); })), [['Before', n[0], n[1]].concat(x.p.map(function(){ return 0; })), ['Change', B.runs ? '−' + co(0) * B.runs : 0, B.runs ? '−' + co(1) * B.runs : 0].concat(x.p.map(function(p){ return '+' + p[0] * B.runs; })), ['After', B.left[0], B.left[1]].concat(B.made)], tab === 'mix' ? 'Molecules' : 'Moles'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">How to find it on paper</h3><p>1. Turn each amount into moles.<br>2. Divide each one by its own coefficient. That is how many runs it is enough for.<br>3. The smallest answer belongs to the <b>limiting reactant</b>. It runs out first.<br>4. Work out the product, and what is used of the other one, from that reactant only.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>White is hydrogen, red is oxygen, blue is nitrogen, dark gray is carbon, green is chlorine and yellow is sulfur. A tray holds what one run needs. Green trays have reacted. In the second tab the level in each jar shows its mass. The red line is where the equation stops.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Every reaction here goes on until something runs out. Many real ones do, such as burning. Others stop earlier and leave some of everything. Making ammonia is one of them.</p><p>Real gases need a spark, light or a catalyst to start. They also react through many small steps, and the whole set does not meet at one spot. The count at the end is the same. Atoms are drawn close to their real sizes compared with each other, but a real box holds far more molecules, much farther apart.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lr-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, mk = p.type === 'mix'; q.show = false; if(!q.st) q.st = { rx: p.rx, n: (p.n || p.start || [0, 0]).slice() };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'lr-form'), msg = el('div', 'lr-msg'), sol = el('ol', 'lr-sol'), act = el('div', 'lr-act'), ops = [], inp = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', 'lr-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lr-op', '<input type="radio" name="lr-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.cell){ var lb = el('label', 'lr-num', '<span>' + X.cap(p.ask) + '</span><span class="lr-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false"><b>g</b></span>'); inp = lb.querySelector('input'); form.appendChild(lb); inp.addEventListener('input', clear); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri lr-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options && !inp || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done){ q.show = false; } };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? S.st.n : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(mk){ q.show = true; A.r = 0; wordKey = ''; set(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ inp.disabled = true; inp.closest('label').hidden = true; }
        if(mk && shown) S.st.n = p.way.slice(); q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = mk ? S.st.n[0] + '\u00a0' + X.html(X.rx(p.rx).r[0][1]) + ' and ' + S.st.n[1] + '\u00a0' + X.html(X.rx(p.rx).r[1][1]) : p.cell ? p.answerText : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = (mk && !shown ? p.solution.slice(1) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'lr-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('generalchemistry-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); show(S.st, true); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, picks, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); if(tab === 'mix' && S.st.rx === 'water') cue.show(); }
      refHtml(); if(user) T.event('generalchemistry-tool-mode', { tool: ID, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'lr-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.mix); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ SPR = {}; layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__lr = { S: S, A: A, G: function(){ return G; }, settled: settled, tab: function(){ return tab; }, free: function(k){ return freeOf(k).length; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
