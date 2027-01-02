/* Circuit Lab (collegephysics/tools/circuit-lab.html): docs/tools-v2-circuit-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: charge is conserved at a junction, and energy around a loop. A wooden board with 12 brass posts, a battery fixed to
   its edge, and 16 places for a bulb, a resistor, a switch or a wire. Tab 1: change the board and watch the charge flow, split
   and come back. Tab 2: the same circuit is lifted by its voltage, and the student walks around it.

   S.st is the board; A is what the picture shows now (currents A.i, voltages A.v, the lift A.t). Dots, glow, tags and heights all
   read A. One dot is a fixed amount of charge, so dots passing per second is the current, everywhere.
   Model: CphMath.circuitLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.circuitLab;
  if(!T || !X) return;
  var SLUG = 'circuit-lab', esc = T.esc, E = X.EDGES, BAT = X.BAT, RATE = 2.3; // dots per second for each amp
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  var C = { light: { d0: '#DCE6EA', d1: '#C3D2D9', b0: '#F1D9AE', b1: '#DDB67C', grain: '#A8743A', side: '#A87438', groove: '#C49A5E', tag: '#FFFFFF', tl: '#22323F', ink: '#0B1B33', shade: 'rgba(60,34,8,.30)' },
    dark: { d0: '#1B2A33', d1: '#101B22', b0: '#8A6A40', b1: '#6E5029', grain: '#3F2A10', side: '#3E2B12', groove: '#54391A', tag: '#13212B', tl: '#8FA3B1', ink: '#F6F3EA', shade: 'rgba(0,0,0,.42)' } }, P;
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var ICON = {
    bulb: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="11.5" fill="#FFE27A" stroke="#7A5A12" stroke-width="2"/><path d="M15.5 17l2.6-4 1.9 4 1.9-4 2.6 4M17 18v8M23 18v8" fill="none" stroke="#B4501E" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 26h11v7a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" fill="#C9A24A" stroke="#6B4E14" stroke-width="2"/><path d="M14.5 30h11" stroke="#6B4E14" stroke-width="1.6"/></svg>',
    res: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 20h36" stroke="#8C5A2B" stroke-width="4"/><rect x="8" y="12" width="24" height="16" rx="6" fill="#3E6E8E" stroke="#17364A" stroke-width="2"/><path d="M14 12v16M20 12v16M26 12v16" stroke="#CFE6F2" stroke-width="2.4"/></svg>',
    wire: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 27c9 0 8-14 16-14s7 14 16 14" fill="none" stroke="#7A3F18" stroke-width="7" stroke-linecap="round"/><path d="M4 27c9 0 8-14 16-14s7 14 16 14" fill="none" stroke="#D98B4F" stroke-width="3.4" stroke-linecap="round"/></svg>',
    'switch': '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 26h9M29 26h9" stroke="#8C5A2B" stroke-width="4"/><path d="M11 26L28 11" stroke="#5B6B78" stroke-width="5" stroke-linecap="round"/><circle cx="11" cy="26" r="4.4" fill="#E2BE4E" stroke="#6B4E14" stroke-width="2"/><circle cx="29" cy="26" r="4.4" fill="#E2BE4E" stroke="#6B4E14" stroke-width="2"/></svg>',
    none: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 12l16 16M28 12L12 28" stroke="#B3261E" stroke-width="5" stroke-linecap="round"/></svg>' };
  var TOOL = { bulb: 'Bulb', res: 'Resistor', wire: 'Wire', 'switch': 'Switch', none: 'Remove' };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: X.start('mixed') }, EX = S.st, sol = X.solve(S.st), tab = 'flow', tool = 'bulb', ohmNow = 20, past = [], G = null, dpr = 1, font = 'sans-serif', bg = null, LP = [], lk = 0, walk = 0, was = null;

    /* ---- the stage */
    var stage = el('div', 'cl-stage'), WHY = { flow: 'No current is used up: what goes in comes back', walk: 'The battery lifts the voltage. The parts bring it back down' };
    var head = K.head({ purpose: WHY.flow, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'flow', items: [{ value: 'flow', label: 'Follow the current', short: 'Current' }, { value: 'walk', label: 'Walk the voltage', short: 'Voltage' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'cl-scene', '<svg class="cl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cl-cv" role="img"></canvas><div class="cl-slots"></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), slotBox = scene.querySelector('.cl-slots'), layer = K.layer(scene);
    var below = el('div', 'cl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the current or the voltage does' }), why = el('div', 'cl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'cl-bar'); scene.appendChild(bar);
    var from = el('label', 'cl-from', '<span class="tk2-sr">Start from a circuit</span>'), sel = el('select', 'cl-sel'); sel.innerHTML = '<option value="">Circuits</option>' + Object.keys(X.START).map(function(k){ return '<option value="' + k + '">' + X.START[k].label + '</option>'; }).join('') + '<option value="empty">Empty board</option>'; from.appendChild(sel); bar.appendChild(from);
    sel.addEventListener('change', function(){ if(!sel.value) return; keep(); S.st = EX = sel.value === 'empty' ? { V: S.st.V, parts: {} } : X.start(sel.value); lk = 0; walk = 0; first(); change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'circuit-' + sel.value }); });
    var vb = el('div', 'cl-volt'); vb.setAttribute('role', 'group'); vb.setAttribute('aria-label', 'Battery voltage'); var vm = el('button', 'cl-vb', '−'), vt = el('span', 'cl-vt'), vp = el('button', 'cl-vb', '+'); vm.type = vp.type = 'button'; vm.setAttribute('aria-label', 'Lower the battery voltage'); vp.setAttribute('aria-label', 'Raise the battery voltage'); [vm, vt, vp].forEach(function(b){ vb.appendChild(b); }); bar.appendChild(vb);
    function volt(d){ var i = clamp(X.VOLTS.indexOf(S.st.V) + d, 0, X.VOLTS.length - 1); if(X.VOLTS[i] === S.st.V) return; keep(); S.st.V = X.VOLTS[i]; first(); change(); } vm.addEventListener('click', function(){ volt(-1); }); vp.addEventListener('click', function(){ volt(1); });
    var ub = el('button', 'cl-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub);
    ub.addEventListener('click', function(){ if(!past.length) return; S.st = past.pop(); if(!S.q) EX = S.st; else S.q.st = S.st; touched(); change(); });
    var nx = el('button', 'cl-next', 'Another way round'); nx.type = 'button'; bar.appendChild(nx); nx.addEventListener('click', function(){ lk = (lk + 1) % Math.max(1, LP.length); walk = 0; W.value(0); words(); run(); });
    function keep(){ past.push(X.clone(S.st)); if(past.length > 60) past.shift(); }

    var tray = el('div', 'cl-tray'), TB = {}; tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', 'Parts. Choose one, then choose a place on the board'); scene.appendChild(tray);
    Object.keys(TOOL).forEach(function(k){ var b = el('button', 'cl-t is-' + k, ICON[k] + '<span>' + TOOL[k] + '</span>'); b.type = 'button'; TB[k] = b; tray.appendChild(b); b.addEventListener('click', function(){ if(b._drag){ b._drag = false; return; } pickTool(k); }); dragOut(b, k); });
    function pickTool(k){ tool = k; Object.keys(TB).forEach(function(t){ TB[t].setAttribute('aria-pressed', String(t === k)); }); slotsText(); run(); }
    function dragOut(b, k){ // a part can also be pulled off the tray onto the board
      var g = null, x0 = 0, y0 = 0, on = false; b.addEventListener('pointerdown', function(e){ if(e.button) return; on = true; x0 = e.clientX; y0 = e.clientY; b._drag = false; try{ b.setPointerCapture(e.pointerId); }catch(z){} });
      b.addEventListener('pointermove', function(e){ if(!on) return; if(!g && Math.hypot(e.clientX - x0, e.clientY - y0) > 8){ pickTool(k); g = el('div', 'cl-ghost', ICON[k]); document.body.appendChild(g); b._drag = true; } if(g){ g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; A.hot = nearest(e); run(); } });
      function end(e){ if(!on) return; on = false; if(g){ g.remove(); g = null; var id = e.type === 'pointerup' ? nearest(e) : null; A.hot = null; if(id) put(id, true); run(); setTimeout(function(){ b._drag = false; }, 0); } } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); }
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function nearest(e){ var p = toPic(e), b = null, d = 70; X.SLOTS.forEach(function(id){ var m = mid(id), q = Math.hypot(m[0] - p[0], m[1] - p[1]); if(q < d && allowed(id)){ d = q; b = id; } }); return b; }

    /* the 16 places are real buttons over the picture */
    var SB = {}; X.SLOTS.forEach(function(id){ var b = el('button', 'cl-s'); b.type = 'button'; SB[id] = b; slotBox.appendChild(b); b.addEventListener('click', function(){ put(id); }); b.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ A.hot = id; run(); } }); b.addEventListener('pointerleave', function(){ if(A.hot === id){ A.hot = null; run(); } }); });
    function editable(){ return S.q ? S.q.p.type === 'build' && !S.q.done : tab === 'flow'; }
    function allowed(id){ return editable() && !(S.q && S.q.p.fix === id); }
    function put(id, dropped){
      if(!allowed(id)) return; var p = S.st.parts[id], n; keep();
      if(p && p.k === 'switch' && tool !== 'none' && !dropped) p.open = !p.open;
      else if(p && p.k === tool && !dropped){ if(tool === 'bulb') p.out = !p.out; else if(tool === 'res'){ p.R = ohmNow = X.OHMS[(X.OHMS.indexOf(p.R) + 1) % X.OHMS.length]; } else { past.pop(); return; } }
      else if(tool === 'none'){ if(!p){ past.pop(); return; } A.gone.push({ id: id, p: p, a: 1 }); delete S.st.parts[id]; }
      else { n = tool === 'res' ? { k: 'res', R: ohmNow } : tool === 'switch' ? { k: 'switch', open: true } : { k: tool }; if(p) A.gone.push({ id: id, p: p, a: 1 }); S.st.parts[id] = n; A.pop[id] = 0; }
      first(); tour.did('put'); touched(); sel.value = ''; change(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'part' });
    }
    function touched(){ if(S.q && S.q.touched) S.q.touched(); }
    function slotsText(){ var ed = editable(); X.SLOTS.forEach(function(id){ var p = S.st.parts[id], e = E[id], w = (e.hor ? 'Row ' + (e.j + 1) + ', place ' + (e.i + 1) : 'Column ' + (e.i + 1) + ', place ' + (e.j + 1)) + ': ', now = !p ? 'empty' : p.k === 'res' ? p.R + ' ohm resistor' : p.k === 'switch' ? 'switch, ' + (p.open ? 'open' : 'closed') : p.k === 'bulb' ? X.nameOf(S.st, id) + (p.out ? ', unscrewed' : '') : 'wire', act = !p ? tool === 'none' ? '' : 'Add a ' + TOOL[tool].toLowerCase() : tool === 'none' ? 'Remove it' : p.k === 'switch' ? (p.open ? 'Close it' : 'Open it') : p.k === tool ? (tool === 'bulb' ? (p.out ? 'Screw it in' : 'Unscrew it') : tool === 'res' ? 'Change its resistance' : '') : 'Replace it with a ' + TOOL[tool].toLowerCase(); SB[id].hidden = !allowed(id); if(ed) SB[id].setAttribute('aria-label', w + now + '. ' + act); }); }

    /* the walker on tab 2 */
    var W = K.handle(layer, { key: 'cph-cl-walk', label: 'Walk around the circuit', value: 0, min: 0, max: 10, step: 0.05, at: function(v){ return G && LP.length ? along(v) : [0, 0]; }, dir: function(v){ if(!G || !LP.length) return 0; var a = along(Math.max(0, v - 0.04)), b = along(Math.min(LP[lk].length + 1, v + 0.04)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      pick: function(x, y, v){ var best = v, d = 1e9, top = LP[lk].length + 1; for(var q = Math.max(0, v - 1.4); q <= Math.min(top, v + 1.4); q += 0.05){ var p = along(q), z = Math.hypot(p[0] - x, p[1] - y) + Math.abs(q - v) * 4; if(z < d){ d = z; best = q; } } if(top - best < 0.06) best = top; return best; },
      keys: function(v, key, sh){ var top = LP[lk].length + 1, d = /Right|Down/.test(key) ? 1 : /Left|Up/.test(key) && /^Arrow/.test(key) ? -1 : 0; if(key === 'Home') return 0; if(key === 'End') return top; if(d) return clamp(v + d * (sh ? 1 : 0.25), 0, top); return undefined; },
      valuetext: function(v){ return G && LP.length ? X.volts(voltAt(v)) + ', ' + placeOf(v) : ''; }, tag: function(v){ return G && LP.length ? X.volts(voltAt(v)) : ''; }, tagSide: function(){ return 'up'; }, bounds: function(){ return [6, 60, G ? G.W - 6 : 300, G ? G.H - 6 : 300]; }, chip: false,
      onInput: function(v){ walk = v; first(); tour.did('walk'); words(); run(); } });
    W.el.classList.add('cl-walk');
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout and projection */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 440) + 'px'; return; } // a phone on its side: the whole picture fits the screen
      if(S.q){ scene.style.height = (editable() ? ph ? 520 : 540 : ph ? 400 : 440) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 490 : 540, ph ? 590 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620 }, full = S.q && window.innerWidth >= 1000; g.tr = g.nar; g.z = g.nar ? 0.8 : clamp(Math.min(w / 1100, h / 560), 0.82, 1.2);
      var top = S.q ? (full ? 26 : 14) : 58, side = !tray.hidden && !g.nar && h < 500, bot = tray.hidden || side ? 14 : g.nar ? 76 : 88, bw = side ? w - 98 : w, L = g.nar ? 82 : 128, R = g.nar ? 56 : 86, T0 = g.nar ? 40 : S.q || h < 480 ? 60 : 78, B0 = g.nar ? 40 : 34;
      tray.classList.toggle('is-side', side); // a low picture keeps its height for the board
      g.bx = g.nar ? 6 : Math.max(16, (bw - 1180) / 2); g.by = top; g.bw = bw - 2 * g.bx; g.bh = h - top - bot; g.gw = g.bw - L - R; g.gh = g.bh - T0 - B0; g.ox = g.bx + L; g.oy = top + T0;
      g.cw = g.gw / (g.tr ? 2 : 3); g.ch = g.gh / (g.tr ? 3 : 2); g.k = g.tr ? 0.66 : 0.6; g.sh = g.tr ? 0.1 : 0.26; g.zk = g.gh * (1 - g.k) * (g.nar ? 1.05 : 1.25); g.sz = Math.min(g.z, g.cw / 130, g.ch / 84);
      G = g; bg = null; SPR = {}; place(); W.place(); snapIfNew(); paint();
    }
    function ground(n){ var i = n % 4, j = (n - i) / 4; return G.tr ? [j * G.cw, i * G.ch] : [i * G.cw, j * G.ch]; }
    function proj(x, y, v){ var t = smooth(A.t); return [G.ox + x + (y - G.gh / 2) * -G.sh * t, G.oy + mix(y, y * G.k + G.gh * (1 - G.k), t) - (v / 12) * G.zk * t]; }
    function post(n){ var g = ground(n); return proj(g[0], g[1], A.v[n] || 0); }
    function edgePts(id){ // four points along the edge; the voltage changes in the middle part
      var e = E[id], a = ground(e.a), b = ground(e.b), va = A.v[e.a] || 0, vb = A.v[e.b] || 0, f = function(t, v){ return proj(mix(a[0], b[0], t), mix(a[1], b[1], t), v); }; return [f(0, va), f(0.26, va), f(0.74, vb), f(1, vb)];
    }
    function onEdge(q, t){ return t < 0.26 ? lerp2(q[0], q[1], t / 0.26) : t < 0.74 ? lerp2(q[1], q[2], (t - 0.26) / 0.48) : lerp2(q[2], q[3], (t - 0.74) / 0.26); }
    function lerp2(a, b, t){ return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }
    function mid(id){ return onEdge(edgePts(id), 0.5); }
    function along(v){ var L = LP[lk], k = Math.min(L.length, Math.floor(v)), f = v - k; if(k === 0) return onEdge(edgePts(BAT), 1 - f); if(k > L.length - 0 && f === 0 || k > L.length) { k = L.length; f = 1; } if(k >= 1 && v >= L.length + 1){ k = L.length; f = 1; } var q = L[k - 1]; return onEdge(edgePts(q.e), q.dir > 0 ? f : 1 - f); }
    function voltAt(v){ var L = LP[lk], k = Math.floor(v), f = v - k, a, b; if(v >= L.length + 1) return 0; var r = clamp((f - 0.26) / 0.48, 0, 1); if(k === 0) return S.st.V * r; var e = E[L[k - 1].e]; a = sol.v[L[k - 1].dir > 0 ? e.a : e.b]; b = sol.v[L[k - 1].dir > 0 ? e.b : e.a]; return Math.max(0, mix(a, b, r)); }
    function placeOf(v){ var L = LP[lk], k = Math.floor(v); return v >= L.length + 1 ? 'back at the start' : k === 0 ? 'in the battery' : 'at ' + X.nameOf(S.st, L[k - 1].e); }
    function place(){ if(!G) return; X.SLOTS.forEach(function(id){ var m = mid(id), b = SB[id]; b.style.left = m[0] + 'px'; b.style.top = m[1] + 'px'; }); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ what moves */
    var A = { t: 0, i: {}, v: [], ph: {}, pop: {}, sw: {}, gone: [], trip: 0, hot: null, I: 0 }, raf = 0, last = 0, seen = true, SPR = {}, fresh = true;
    X.IDS.forEach(function(id){ A.i[id] = 0; A.ph[id] = 0; }); for(var n0 = 0; n0 < 12; n0++) A.v.push(0);
    function hush(){ var q = S.q; return !!q && !q.done && !q.show && /rank|solve|build/.test(q.p.type); } // nothing lights or moves while that would give the answer away
    function lift(){ return S.q ? (S.q.done && S.q.p.type === 'loop' ? 1 : 0) : tab === 'walk' ? 1 : 0; }
    function goal(id){ return hush() ? 0 : id === BAT ? -sol.I : sol.i[id] || 0; }
    function snapIfNew(){ if(!fresh) return; fresh = false; snap(); }
    function snap(){ A.t = lift(); A.I = hush() ? 0 : sol.I; X.IDS.forEach(function(id){ A.i[id] = goal(id); A.pop[id] = 1; var p = S.st.parts[id]; A.sw[id] = p && p.k === 'switch' && p.open ? 1 : 0; }); A.v = sol.v.map(function(v){ return v || 0; }); A.gone = []; A.trip = sol.state === 'short' && !hush() ? 1 : 0; }
    function change(quiet){
      var I0 = sol.I, st0 = sol.state; sol = X.solve(S.st); LP = X.loops(S.st, sol); if(lk >= LP.length) lk = 0; if(LP.length) walk = Math.min(walk, LP[lk].length + 1); else walk = 0;
      was = !quiet && !S.q && st0 !== 'short' && sol.state === 'ok' && Math.abs(I0 - sol.I) > 0.005 ? I0 : null;
      walker(); vt.textContent = S.st.V + ' V'; vm.disabled = S.st.V === X.VOLTS[0]; vp.disabled = S.st.V === X.VOLTS[X.VOLTS.length - 1]; ub.disabled = !past.length; slotsText(); words(); if(K.reduced()){ snap(); place(); W.place(); paint(); } else run();
    }
    function walker(){ var on = !S.q && tab === 'walk' && LP.length > 0; W.hide(!on); nx.hidden = !on || LP.length < 2; if(on) W.value(walk); }
    function run(){ if(!G) return; if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function busy(){ return Math.abs(A.t - lift()) > 0.001 || A.gone.length || X.IDS.some(function(id){ return Math.abs(A.i[id] - goal(id)) > 1e-3; }) || A.v.some(function(v, n){ return Math.abs(v - (sol.v[n] || 0)) > 0.01; }); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-dt * 7), moving = false; last = t;
      var L = lift(); if(A.t !== L){ A.t = clamp(A.t + (L > A.t ? 1 : -1) * dt / 0.9, 0, 1); moving = true; }
      A.v = A.v.map(function(v, n){ var g = sol.v[n] || 0; if(Math.abs(v - g) < 0.004) return g; moving = true; return mix(v, g, k); });
      A.I = Math.abs(A.I - (hush() ? 0 : sol.I)) < 1e-3 ? (hush() ? 0 : sol.I) : (moving = true, mix(A.I, hush() ? 0 : sol.I, k)); var tr = sol.state === 'short' && !hush() ? 1 : 0; if(A.trip !== tr){ A.trip = clamp(A.trip + (tr ? 1 : -1) * dt * 4, 0, 1); moving = true; }
      X.IDS.forEach(function(id){ var g = goal(id), p = S.st.parts[id]; if(Math.abs(A.i[id] - g) < 1e-3) A.i[id] = g; else { A.i[id] = mix(A.i[id], g, k); moving = true; } if(A.i[id]){ A.ph[id] = (A.ph[id] + A.i[id] * RATE * dt) % 1; if(A.ph[id] < 0) A.ph[id] += 1; moving = true; }
        if(A.pop[id] == null) A.pop[id] = 1; if(A.pop[id] < 1){ A.pop[id] = Math.min(1, A.pop[id] + dt * 4.5); moving = true; } var o = p && p.k === 'switch' && p.open ? 1 : 0; if(A.sw[id] == null) A.sw[id] = o; if(A.sw[id] !== o){ A.sw[id] = clamp(A.sw[id] + (o ? 1 : -1) * dt * 4, 0, 1); moving = true; } });
      line(dt); A.gone = A.gone.filter(function(q){ q.a -= dt * 4; return q.a > 0; }); if(A.gone.length) moving = true;
      if(A.t > 0 || A.t !== L){ place(); W.place(); } paint(); if(moving && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function line(dt){ // where two parts share one current, the dots of the second fall in behind those of the first
      for(var n = 0; n < 12; n++){ var into = null, out = null, many = 0; X.IDS.forEach(function(id){ var e = E[id], y = A.i[id]; if(Math.abs(y) < 0.01 || e.a !== n && e.b !== n) return; many++; if((e.a === n) === (y > 0)) out = id; else into = id; });
        if(many !== 2 || !into || !out || out === BAT) continue; var a = A.i[into] > 0 ? A.ph[into] : 1 - A.ph[into], b = A.i[out] > 0 ? A.ph[out] : 1 - A.ph[out], d = ((a - b) % 1 + 1.5) % 1 - 0.5, m = clamp(d, -dt * 0.9, dt * 0.9); A.ph[out] = ((A.ph[out] + (A.i[out] > 0 ? m : -m)) % 1 + 1) % 1; }
    }

    /* ================================================================ the picture */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), r = M.rng(8), i, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, P.d0); g.addColorStop(1, P.d1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      return v;
    }
    var GR = (function(){ var r = M.rng(8), o = []; for(var i = 0; i < 26; i++) o.push([r(), r(), 0.3 + r() * 0.7, r()]); return o; })();
    function boardShape(c, d){ var x0 = -(G.ox - G.bx), y0 = -(G.oy - G.by), x1 = x0 + G.bw, y1 = y0 + G.bh, a = [proj(x0, y0, 0), proj(x1, y0, 0), proj(x1, y1, 0), proj(x0, y1, 0)]; var ins = 8; c.beginPath(); a.forEach(function(p, i){ var n = a[(i + 1) % 4], l = Math.hypot(n[0] - p[0], n[1] - p[1]), f = 16 / l, q = lerp2(p, n, f), w = lerp2(p, n, 1 - f); if(!i) c.moveTo(q[0], q[1] + d); c.lineTo(w[0], w[1] + d); var z = a[(i + 2) % 4], l2 = Math.hypot(z[0] - n[0], z[1] - n[1]), e = lerp2(n, z, 16 / l2); c.quadraticCurveTo(n[0], n[1] + d, e[0], e[1] + d); }); c.closePath(); return a; }
    function wood(c, soft){ // the soft shadow is left out while the board tips
      c.save(); if(soft){ c.shadowColor = P.shade; c.shadowBlur = 18; c.shadowOffsetY = 8; } var a = boardShape(c, 9); c.fillStyle = P.side; c.fill(); c.restore(); boardShape(c, 0); var g = c.createLinearGradient(0, a[0][1], 0, a[2][1]); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fill();
      c.save(); c.clip(); c.strokeStyle = P.grain; c.lineCap = 'round'; GR.forEach(function(q, i){ var y = mix(a[0][1], a[2][1], (i + 0.5) / GR.length + (q[0] - 0.5) * 0.03), x0 = G.bx - 60; c.globalAlpha = 0.10 + 0.1 * q[1]; c.lineWidth = 0.8 + q[2] * 1.6; c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(G.W * 0.3, y + 9 * (q[3] - 0.5), G.W * 0.6, y - 12 * (q[1] - 0.5), G.W + 60, y + 6 * (q[0] - 0.5)); c.stroke(); }); c.globalAlpha = 1; c.restore();
    }
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = o.halo; c.strokeText(t, x, y + 0.5); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y + 0.5); }
    function vcol(v){ return hex('#2E6FB7', '#C8322B', clamp((v || 0) / (S.st.V || 1), 0, 1)); }
    function stroke(c, q, w, col){ c.beginPath(); q.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
    function wireCol(id, end){ var e = E[id], t = smooth(A.t), n = end ? e.b : e.a, v = sol.v[n]; return hex('#B0622B', v == null ? '#7C8790' : vcol(A.v[n]), t); }
    function drawWire(c, id, q, from, to){ // a copper bar with its two ends in the color of their voltage on tab 2
      var w = (G.nar ? 11 : 14) * Math.max(0.85, G.sz), a = onEdge(q, from), b = onEdge(q, to), pts = [a].concat([q[1], q[2]].filter(function(p, i){ var f = i ? 0.74 : 0.26; return f > from && f < to; }), [b]); stroke(c, pts, w, 'rgba(40,22,6,.62)'); var g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, wireCol(id, 0)); g.addColorStop(1, wireCol(id, 1)); if(a[0] === b[0] && a[1] === b[1]) g = wireCol(id, 0); stroke(c, pts, w - 3.4, g); c.globalAlpha = 0.35; stroke(c, pts.map(function(p){ return [p[0] - 1, p[1] - 1.6]; }), 1.6, '#fff'); c.globalAlpha = 1;
    }
    function ang(q){ return Math.atan2(q[2][1] - q[1][1], q[2][0] - q[1][0]); }
    function hor(id){ return E[id].hor !== G.tr; }
    function bulb(c, m, rot, k, glow, out){ // stands on the wire; rot 0 is upright
      c.save(); c.translate(m[0], m[1]); if(glow > 0.01){ var R = 34 * k * (1 + 2.1 * glow), y0 = -30 * k, gx = Math.sin(rot) * -y0, gy = -Math.cos(rot) * -y0; var h = c.createRadialGradient(gx, gy, 4, gx, gy, R); h.addColorStop(0, 'rgba(255,214,64,' + (0.3 + 0.62 * glow) + ')'); h.addColorStop(0.45, 'rgba(255,190,40,' + 0.42 * glow + ')'); h.addColorStop(1, 'rgba(255,180,30,0)'); c.fillStyle = h; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.fill(); }
      c.rotate(rot); if(out) c.translate(0, -9 * k); c.scale(k, k);
      // socket
      if(!out){ rr(c, -15, -8, 30, 15, 5); c.fillStyle = '#2E3A44'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#10181E'; c.stroke(); }
      var g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#8C6A1E'); g.addColorStop(0.4, '#F0D27E'); g.addColorStop(1, '#8C6A1E'); c.fillStyle = g; rr(c, -8.5, -19, 17, 13, 3); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5E4410'; c.stroke(); c.beginPath(); c.moveTo(-8, -14.5); c.lineTo(8, -13); c.moveTo(-8, -10.5); c.lineTo(8, -9); c.stroke();
      // glass
      c.beginPath(); c.moveTo(-7, -19); c.bezierCurveTo(-8, -25, -17, -28, -17, -40); c.bezierCurveTo(-17, -62, 17, -62, 17, -40); c.bezierCurveTo(17, -28, 8, -25, 7, -19); c.closePath(); g = c.createRadialGradient(-5, -45, 2, 0, -40, 20); if(glow > 0.01){ g.addColorStop(0, hex('#F4F1E2', '#FFFDEB', glow)); g.addColorStop(1, hex('#D9D3BC', '#FFD23E', Math.min(1, glow * 1.8))); } else { g.addColorStop(0, '#F3F7F9'); g.addColorStop(1, '#AEBCC5'); } c.globalAlpha = 0.93; c.fillStyle = g; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.8; c.strokeStyle = glow > 0.01 ? '#7A5A12' : '#4C5A64'; c.stroke();
      c.beginPath(); c.moveTo(-4, -20); c.lineTo(-6, -36); c.lineTo(-3, -43); c.lineTo(0, -36); c.lineTo(3, -43); c.lineTo(6, -36); c.lineTo(4, -20); c.lineWidth = 1.9 + glow; c.lineJoin = 'round'; c.strokeStyle = glow > 0.01 ? hex('#C2410C', '#FF7A00', glow) : '#55626C'; c.stroke(); c.globalAlpha = 0.75; c.beginPath(); c.ellipse(-8, -47, 2.6, 5.4, 0.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; c.restore();
    }
    function resistor(c, m, rot, k, R, name){
      var L = 27 * k, h = 12.5 * k; c.save(); c.translate(m[0], m[1]); c.rotate(rot); var g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#6FA3C4'); g.addColorStop(0.35, '#3E6E8E'); g.addColorStop(1, '#214559'); rr(c, -L, -h, 2 * L, 2 * h, 9 * k); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#122B3A'; c.stroke(); c.fillStyle = '#CFE6F2'; [-L + 6 * k, L - 9 * k].forEach(function(x){ c.fillRect(x, -h + 1, 3 * k, 2 * h - 2); }); c.restore();
      if(name) txt(c, m[0], m[1], R + ' Ω', { s: Math.max(11.5, 13.5 * k), w: 900, fg: '#fff', halo: '#1D3F53' });
    }
    function sw(c, q, id, k){ var a = onEdge(q, 0.32), b = onEdge(q, 0.68), o = A.sw[id] || 0, r = 6.5 * k, th = Math.atan2(b[1] - a[1], b[0] - a[0]) - o * 0.62 * (hor(id) ? 1 : -1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [a[0] + Math.cos(th) * L, a[1] + Math.sin(th) * L]; drawWire(c, id, q, 0, 0.32); drawWire(c, id, q, 0.68, 1); stroke(c, [a, t], 9 * k, '#1E2A33'); stroke(c, [a, t], 5.6 * k, '#AEBCC6'); [a, b].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = '#E8C65A'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#5E4410'; c.stroke(); }); }
    function battery(c){
      var q = edgePts(BAT), a = onEdge(q, 0.13), b = onEdge(q, 0.87), rot = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = 21 * G.sz * (G.nar ? 0.9 : 1), m = lerp2(a, b, 0.5); drawWire(c, BAT, q, 0, 0.2); drawWire(c, BAT, q, 0.8, 1);
      c.save(); c.translate(m[0], m[1]); c.rotate(rot); rr(c, -L / 2 + 2, -h + 4, L, 2 * h, 7); c.fillStyle = 'rgba(30,16,4,.3)'; c.fill(); var g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#5C6A75'); g.addColorStop(0.35, '#2C3942'); g.addColorStop(1, '#131B21'); rr(c, -L / 2, -h, L, 2 * h, 7); c.fillStyle = g; c.fill(); g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#F6B65B'); g.addColorStop(0.4, '#DD7F1D'); g.addColorStop(1, '#8F4A08'); rr(c, -L / 2, -h, L * 0.36, 2 * h, 7); c.fillStyle = g; c.fill(); rr(c, -L / 2, -h, L, 2 * h, 7); c.lineWidth = 2; c.strokeStyle = '#0C1216'; c.stroke(); rr(c, -L / 2 - 6, -h * 0.42, 7, h * 0.84, 2); c.fillStyle = '#C9D3DA'; c.fill(); c.stroke(); c.restore(); // the + end is at the upper post
      var pp = lerp2(a, b, 0.17), mm = lerp2(a, b, 0.86); txt(c, pp[0], pp[1], '+', { s: 22 * Math.max(0.85, G.sz), w: 900, fg: '#fff' }); txt(c, mm[0], mm[1], '−', { s: 22 * Math.max(0.85, G.sz), w: 900, fg: '#fff' });
      if(!(S.q && !S.q.done && S.q.p.type === 'junction') && !(S.q && !S.q.done && S.q.p.mark === BAT && S.q.p.type === 'loop')){ var vv = lerp2(a, b, 0.55); txt(c, vv[0], vv[1], S.st.V + ' V', { s: Math.max(12, 14.5 * G.sz), w: 900, fg: '#fff', halo: '#1A242B' }); }
      if(A.trip > 0){ var z = lerp2(a, b, 0.5), r = 15 + 5 * (1 - A.trip); c.globalAlpha = A.trip; tagBox(c, hor(BAT) ? z[0] : z[0] + 8, hor(BAT) ? z[1] - 32 : z[1] - (L / 2 + 30), 'Breaker open', '#B3261E', '#fff'); c.globalAlpha = 1; }
    }
    function tagBox(c, x, y, t, fill, fg, line, s0){ var fs = s0 || (G.nar ? 12.5 : 14.5); c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width + 13, h = fs + 9; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = fill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = line || fill; c.stroke(); txt(c, x, y, t, { s: fs, w: 900, fg: fg }); return [x - w / 2, y - h / 2, w, h]; }
    function tagText(id){ // what a tag may say now
      var q = S.q, p = S.st.parts[id], v; if(!q){ return tab === 'flow' ? X.amps(Math.abs(A.i[id])) : id === BAT ? '+' + X.volts(S.st.V) : X.isLoad(p) ? (A.i[id] ? '−' : '') + X.volts(X.drop(S.st, { i: A.i }, id)) : ''; }
      var t = q.p.type; if(!q.done && !q.show){ if(q.p.mark === id && t !== 'change') return '?'; if(q.p.given && q.p.given[id] != null) return t === 'loop' ? X.volts(q.p.given[id]) : X.amps(q.p.given[id]); return ''; }
      if(t === 'loop') return id === BAT ? X.volts(S.st.V) : X.isLoad(p) ? X.volts(X.drop(S.st, { i: A.i }, id)) : ''; if(t === 'junction' && q.p.mark === id) return X.amps(q.p.key); if(t === 'solve' && q.p.mark === id && q.p.ask === 'volt') return M.fmt(q.p.key, 3) + ' V'; return X.amps(Math.abs(A.i[id]));
    }
    function room(c, x, y, t, n){ // the nearest height at which this tag covers no earlier one
      var fs = G.nar ? 12.5 : 14.5, h = fs + 11, i, w; c.font = '900 ' + fs + 'px ' + font; w = c.measureText(t).width + 15; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); var x0 = x - w / 2 - (n ? 21 : 0), x1 = x + w / 2, D = [0, 8, -8, 16, -16, 24, -24, 32, -32, 40, -40];
      for(i = 0; i < D.length; i++) if(!A.tags.some(function(q){ var b = q.box; return x0 < b[0] + b[2] && x1 > b[0] && Math.abs(y + D[i] - b[1] - b[3] / 2) < (h + b[3]) / 2; })) return D[i];
      return 0;
    }
    function tags(c){
      A.tags = []; var B = X.bulbs(S.st); X.IDS.forEach(function(id){
        var p = S.st.parts[id], load = X.isLoad(p), q = S.q, mark = q && q.p.mark === id, giv = q && q.p.given && q.p.given[id] != null; if(id !== BAT && !load && !mark && !giv) return; if(!p && id !== BAT) return;
        var t = tagText(id), n = p && p.k === 'bulb' ? B.indexOf(id) + 1 : 0, m = mid(id), h = hor(id), up = smooth(A.t), x, y, s0 = G.sz, big = t === '?';
        if(id === BAT){ if(A.trip > 0) return; if(h){ x = m[0] + 16 * up; y = m[1] - (G.nar ? 32 : 40) - 12 * up; } else { x = m[0] - (G.nar ? 20 : 74); y = m[1]; } if(!t) return; }
        else if(h || up > 0.5){ x = m[0]; y = m[1] + (load ? p.k === 'res' ? 27 : 23 : 25) * Math.max(0.9, s0); if(!h && up > 0.5){ x = m[0] - (p.k === 'res' ? 58 : 50) * Math.max(0.9, s0); y = m[1] - 2; } }
        else { x = m[0] - (load && p.k === 'res' ? 50 : 47) * Math.max(0.9, s0) - (n ? 6 : 0); y = m[1]; }
        if(!t && !n) return; var full = t, hot = big || mark; c.globalAlpha = A.pop[id] == null ? 1 : A.pop[id];
        y += room(c, n && t ? x + 11 : x, y, t || ' ', n); var b = tagBox(c, n && t ? x + 11 : x, y, t || ' ', big ? '#5B2A86' : P.tag, big ? '#fff' : t && /V/.test(t) ? (dark() ? '#FFB59C' : '#A32A0A') : P.ink, hot ? '#5B2A86' : P.tl);
        if(n){ c.beginPath(); c.arc(t ? b[0] - 8 : x, y, G.nar ? 11 : 12.5, 0, 7); c.fillStyle = '#22323F'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#fff'; c.stroke(); txt(c, t ? b[0] - 8 : x, y, String(n), { s: G.nar ? 13 : 15, w: 900, fg: '#fff' }); b = [b[0] - 21, b[1], b[2] + 21, b[3]]; } c.globalAlpha = 1;
        A.tags.push({ id: id, t: full, box: b });
        if(id === BAT && was != null && tab === 'flow'){ txt(c, h ? x : x, y + (h ? 64 : 24), 'was ' + X.amps(was), { s: G.nar ? 11.5 : 13, w: 800, halo: P.b0 }); }
      });
    }
    function dots(c, id, q){
      var y = A.i[id], e = E[id], a = ground(e.a), b = ground(e.b), L = Math.hypot(a[0] - b[0], a[1] - b[1]), N = Math.max(3, Math.round(L / (G.nar ? 23 : 27))), r = (G.nar ? 4 : 4.9) * Math.max(0.9, G.sz), k, t, p = S.st.parts[id];
      for(k = 0; k < N; k++){ t = (k + A.ph[id]) / N; if(p && p.k === 'switch' && A.sw[id] > 0.2 && t > 0.3 && t < 0.7) continue; var m = onEdge(q, t); c.beginPath(); c.arc(m[0], m[1], r, 0, 7); c.fillStyle = '#FFE169'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#5A3B00'; c.stroke(); }
      if(K.reduced() && Math.abs(y) > X.EPS){ m = onEdge(q, 0.2); var z = onEdge(q, 0.24), th = Math.atan2(z[1] - m[1], z[0] - m[0]) + (y < 0 ? Math.PI : 0); c.save(); c.translate(m[0], m[1]); c.rotate(th); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -8); c.lineTo(-6, 8); c.closePath(); c.fillStyle = '#5A3B00'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
    }
    function gap(c, id, q){ // two clips and, when a part can go here, a plus
      var a = onEdge(q, 0.13), b = onEdge(q, 0.87), m = onEdge(q, 0.5), hot = A.hot === id; if(!editable()) return; c.globalAlpha = 0.5; stroke(c, [a, b], G.nar ? 5 : 6, P.groove); c.globalAlpha = 1; if(tool === 'none') return; var r = hot ? 17 : 12; c.beginPath(); c.arc(m[0], m[1], r, 0, 7); c.fillStyle = hot ? '#FFFFFF' : 'rgba(255,255,255,.72)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6B4312'; c.stroke(); c.beginPath(); var h = r * 0.5; c.moveTo(m[0] - h, m[1]); c.lineTo(m[0] + h, m[1]); c.moveTo(m[0], m[1] - h); c.lineTo(m[0], m[1] + h); c.lineWidth = 2.6; c.strokeStyle = '#6B4312'; c.stroke();
    }
    function part(c, id, p, q, al){
      var m = onEdge(q, 0.5), k = G.sz * (0.55 + 0.45 * smooth(al)), rot, glow; c.globalAlpha = al; if(p.k === 'switch') sw(c, q, id, G.sz); else drawWire(c, id, q, 0, 1); dots(c, id, q);
      if(p.k === 'res') resistor(c, m, clampRot(ang(q)), k, p.R, !(S.q && !S.q.done && /junction|loop/.test(S.q.p.type)));
      if(p.k === 'bulb'){ rot = hor(id) ? 0 : mix(Math.PI / 2, 0, smooth(A.t)); glow = p.out ? 0 : clamp(Math.sqrt(A.i[id] * A.i[id] * X.RB / 14.4), 0, 1); bulb(c, m, rot, k * 1.02, glow, p.out); }
      c.globalAlpha = 1;
    }
    function clampRot(a){ return a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a; }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, t = smooth(A.t); c.setTransform(1, 0, 0, 1, 0, 0); if(A.t === 0 || A.t === 1){ var key = 'b' + A.t, still = SPR[key]; if(!still){ still = SPR[key] = document.createElement('canvas'); still.width = cv.width; still.height = cv.height; var sc = still.getContext('2d', { alpha: false }); sc.drawImage(bg, 0, 0); sc.scale(dpr, dpr); wood(sc, true); } c.drawImage(still, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); } else { c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); wood(c, false); }
      var used = {}, ids = X.IDS.slice().sort(function(a, b){ return ground(E[a].a)[1] + ground(E[a].b)[1] - ground(E[b].a)[1] - ground(E[b].b)[1]; }), Q = {}; ids.forEach(function(id){ Q[id] = edgePts(id); if(S.st.parts[id] || id === BAT){ used[E[id].a] = used[E[id].b] = 1; } });
      if(t > 0.01) ids.forEach(function(id){ if(!S.st.parts[id] && id !== BAT) return; var a = ground(E[id].a), b = ground(E[id].b); c.globalAlpha = 0.24 * t; stroke(c, [proj(a[0], a[1], 0), proj(b[0], b[1], 0)], 11, '#3A2106'); c.globalAlpha = 1; });
      ids.forEach(function(id){ if(!S.st.parts[id] && id !== BAT) gap(c, id, Q[id]); });
      if(t > 0.01) for(var n = 0; n < 12; n++) if(used[n]){ var g = ground(n), b0 = proj(g[0], g[1], 0), b1 = post(n); if(b0[1] - b1[1] > 3){ c.globalAlpha = t; stroke(c, [b0, b1], 5, 'rgba(40,22,6,.55)'); stroke(c, [b0, b1], 2.4, vcol(A.v[n])); c.globalAlpha = 1; } }
      if(!S.q && tab === 'walk' && LP.length && t > 0.5){ c.globalAlpha = (t - 0.5) * 1.5; stroke(c, [].concat.apply(Q[BAT].slice().reverse(), LP[lk].map(function(z){ return z.dir > 0 ? Q[z.e] : Q[z.e].slice().reverse(); })), G.nar ? 19 : 24, 'rgba(255,255,255,.8)'); c.globalAlpha = 1; }
      var ring = S.q && !S.q.done && (S.q.p.type === 'change' ? S.q.p.changed : null); if(ring){ var rm = onEdge(Q[ring], 0.5); c.beginPath(); c.arc(rm[0], rm[1], 40 * G.sz, 0, 7); c.fillStyle = 'rgba(91,42,134,.20)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#5B2A86'; c.stroke(); }
      ids.forEach(function(id){ if(id === BAT){ dots(c, id, Q[id]); battery(c); return; } var p = S.st.parts[id]; if(p && p.k !== 'bulb') part(c, id, p, Q[id], A.pop[id] == null ? 1 : A.pop[id]); }); ids.forEach(function(id){ var p = S.st.parts[id]; if(p && p.k === 'bulb'){ c.globalAlpha = 1; part(c, id, p, Q[id], A.pop[id] == null ? 1 : A.pop[id]); } });
      A.gone.forEach(function(z){ part(c, z.id, z.p, Q[z.id], z.a); });
      var J = X.junction(S.st, sol), showJ = J && !S.q && tab === 'flow'; for(n = 0; n < 12; n++) if(used[n] || editable()){ var o = post(n), r = (G.nar ? 7 : 9) * Math.max(0.9, G.sz); if(showJ && J.node === n){ c.beginPath(); c.arc(o[0], o[1], r + 9, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#8A4B00'; c.stroke(); } c.beginPath(); c.arc(o[0], o[1], r, 0, 7); g = c.createRadialGradient(o[0] - r * 0.3, o[1] - r * 0.4, 1, o[0], o[1], r); g.addColorStop(0, '#FFF1BD'); g.addColorStop(1, '#B98A2A'); c.fillStyle = g; c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#5E4410'; c.stroke(); }
      if(A.hot && S.st.parts[A.hot] && editable()){ var hm = onEdge(Q[A.hot], 0.5); c.beginPath(); c.arc(hm[0], hm[1], 32 * G.sz, 0, 7); c.lineWidth = 3; c.strokeStyle = tool === 'none' ? '#B3261E' : '#fff'; c.stroke(); }
      if(tool === 'none' && editable()) X.SLOTS.forEach(function(id){ if(!S.st.parts[id] || !allowed(id)) return; var z = onEdge(Q[id], 0.5); c.beginPath(); c.arc(z[0], z[1], 11, 0, 7); c.fillStyle = '#B3261E'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.moveTo(z[0] - 4, z[1] - 4); c.lineTo(z[0] + 4, z[1] + 4); c.moveTo(z[0] + 4, z[1] - 4); c.lineTo(z[0] - 4, z[1] + 4); c.lineWidth = 2.6; c.stroke(); });
      tags(c);
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(){
      var q = S.q, st = S.st, t = '', B = X.bulbs(st); if(!q){ if(tab === 'flow') cause.set(X.chain(st, sol, window.innerWidth < 600)); else walkWords(); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; }
      var hid = q && !q.done && !q.show; X.loads(st).forEach(function(e){ t += X.nameOf(st, e) + (hid ? q.p.given && q.p.given[e] != null ? ' reads ' + (q.p.type === 'loop' ? X.volts(q.p.given[e]) : X.amps(q.p.given[e])) : '' : ' ' + X.amps(Math.abs(sol.i[e]))) + ', '; });
      cv.setAttribute('aria-label', 'A circuit board with a ' + (hid && q.p.type === 'junction' ? '' : st.V + ' volt ') + 'battery. ' + layoutText(st) + (t ? 'Parts: ' + t.replace(/, $/, '. ') : 'No parts. ') + (hid ? '' : sol.state === 'ok' ? 'Battery current ' + X.amps(sol.I) + '.' : sol.state === 'short' ? 'Short circuit, the breaker is open.' : 'No current.')); if(!q) say(cause.text()); refLater();
    }
    function layoutText(st){ var L = X.loops(st, sol); return L.length ? 'Ways round from plus to minus: ' + L.slice(0, 5).map(function(l){ return l.map(function(z){ return z.e; }).filter(function(e){ return X.isLoad(st.parts[e]); }).map(function(e){ return X.nameOf(st, e); }).join(', then '); }).join('; ') + '. ' : ''; }
    function walkWords(){
      if(!LP.length){ cause.set(sol.state === 'short' ? X.chain(S.st, sol) : [{ t: 'there is a gap', role: 'off' }, { t: 'no charge flows', role: 'i' }, { t: 'no part takes any voltage', role: 'v' }]); return; }
      var L = LP[lk], k = walk >= L.length + 1 ? L.length : Math.floor(walk) - 1 + (walk % 1 > 0.6 ? 0 : -1), led = X.ledger(S.st, sol, L, k), mids = led.slice(1, -1), most = narrow() ? 2 : 4;
      if(walk < 0.6){ cause.set([{ t: 'start at −, at 0 V', role: 'left' }, { t: 'the battery lifts it to ' + X.volts(S.st.V), role: 'v' }]); return; }
      if(mids.length > most){ var s0 = 0, cut = mids.length - most + 1; L.map(function(z){ return z.e; }).filter(function(e){ return X.isLoad(S.st.parts[e]); }).slice(0, cut).forEach(function(e){ s0 += X.drop(S.st, sol, e); }); mids = [{ t: '−' + X.volts(s0) + ' in ' + cut + ' parts', role: 'res' }].concat(mids.slice(cut)); }
      cause.set([led[0]].concat(mids, [walk >= L.length + 1 ? { t: 'back at 0 V', role: 'left' } : led[led.length - 1]]));
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-cl-put', text: 'Tap a + to add a bulb', side: 'below', at: function(){ var m = mid('h01'); return [m[0], m[1] - 8]; } }); // a place that completes a path, so the first bulb lights
    var cue2 = K.cue(layer, { key: 'cph-cl-walk', text: 'Drag me around', get side(){ return G && along(walk)[0] > G.W / 2 ? 'left' : 'right'; }, at: function(){ return along(walk); } });
    var tour = K.tour({ key: 'cph-cl', label: 'Show me how', steps: [
      { id: 'put', text: 'Choose a part, then tap a + on the board. Tap a part again to unscrew a bulb or change a resistor.', target: function(){ return tab === 'flow' ? TB.bulb : tabs.el.querySelector('[data-v="flow"]'); } },
      { id: 'walk', text: 'Now the voltage. The board tips and the circuit rises. Drag the knob around it and watch each part take its share.', target: function(){ return tab === 'walk' ? W.knob : tabs.el.querySelector('[data-v="walk"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(tab !== 'flow'){ tabs.value('flow'); setTab('flow'); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); was = null; bars(); head.purpose(WHY[v]); G = null; layout(true); slotsText(); walker(); words(); refHtml(); if(K.reduced()){ snap(); place(); W.place(); paint(); } else run(); setTimeout(function(){ if(S.q || tab !== v) return; if(v === 'flow') cue.show(); else if(LP.length) cue2.show(); }, K.reduced() ? 0 : 950); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    function bars(){ var ed = editable(), q = !!S.q; tray.hidden = !ed; TB['switch'].hidden = TB.res.hidden = q; bar.hidden = q && !ed; from.hidden = vb.hidden = q; ub.hidden = !ed; bar.classList.toggle('is-q', q); }
    var ref = el('div', 'cl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ var L = X.loads(st); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This circuit now</h3>' + (L.length ? T.dataTable(['Part', 'Resistance', 'Current', 'Voltage', 'Power'], L.map(function(e){ var n = X.nameOf(st, e).replace(/^the \d+ Ω /, ''); return [n.charAt(0).toUpperCase() + n.slice(1), (st.parts[e].R || X.RB) + ' Ω', X.amps(Math.abs(sol.i[e])), X.volts(X.drop(st, sol, e)), M.fixed(X.power(st, sol, e), 2) + ' W']; }), sol.state === 'ok' ? 'The battery: ' + st.V + ' V, ' + X.amps(sol.I) + ', ' + M.fixed(st.V * sol.I, 2) + ' W. It sees ' + X.ohm(sol.Req) + '.' : sol.state === 'short' ? 'The breaker is open.' : 'No complete path.') : ''); }
      ref.innerHTML = o + '<h3 class="ls-title-l">Kirchhoff’s two rules</h3><p><b>Junction rule.</b> The current into a junction equals the current out of it. Charge is not used up and does not pile up.</p><p><b>Loop rule.</b> Go once around any closed path. The rises in voltage equal the drops.</p><p>So a battery keeps its <b>voltage</b>, not its current. Add a branch and the battery gives more current. Add a part in series and it gives less.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Numbers are rounded to two decimals, so a sum can look 0.01 off.</p><p>Each yellow dot stands for the same amount of charge. More dots passing each second means more current. They move the way positive charge would, from + to −. In a metal it is electrons that move, the other way round. The currents and the voltages come out the same.</p><p>On the voltage tab, height is voltage: the − post lies on the board and the + post is highest. Red is high and blue is low.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Every bulb is 10 Ω at any brightness. A real filament’s resistance rises as it heats up. The glow follows the square root of the power, so dim bulbs can still be seen. The battery has no resistance of its own, and wire has almost none. Real charges drift far more slowly than these dots, about a millimeter per second or less, but the whole circuit starts at almost the same moment. After a change the currents settle at once in real life; here it takes about half a second.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function showSt(st){ S.st = st; past = []; A.gone = []; was = null; lk = 0; walk = 0; fresh = true; bars(); sol = X.solve(st); G = null; change(true); layout(true); run(); }
    function openQ(){
      var q = S.q, p = q.p, build = p.type === 'build'; q.show = false; if(!q.st) q.st = X.clone(p.st); if(build && (tool === 'res' || tool === 'switch')) pickTool('bulb');
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; showSt(q.st);
      var form = el('form', 'cl-form'), msg = el('div', 'cl-msg'), sl = el('ol', 'cl-sol'), act = el('div', 'cl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.num){ num = el('label', 'cl-num', '<span class="cl-lab">' + (p.num.unit === 'A' ? 'Current' : p.num.unit === 'V' ? 'Voltage' : 'Resistance') + '</span><span class="cl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.num.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'cl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'cl-op', '<input type="radio" name="cl-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri cl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(inp) return inp.value; if(build) return S.st; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + esc(v.why[0]) + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(build){ q.show = true; change(true); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = M.fmt(p.key, 3); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        // now the picture plays the answer
        if(p.type === 'change'){ var o = S.st.parts[p.changed]; S.st = X.clone(p.after); if(o && o.k !== S.st.parts[p.changed].k){ A.gone.push({ id: p.changed, p: o, a: 1 }); A.pop[p.changed] = 0; } } if(build && shown) S.st = X.clone(p.way); q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.num ? M.fmt(p.key, 3) + ' ' + p.num.unit : build ? 'The battery gives ' + X.amps(X.solve(S.st).I) : p.options.filter(function(z){ return z.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = (build && !shown ? [S.st.V + ' V / ' + X.amps(p.target) + ' = ' + X.ohm(S.st.V / p.target) + ', and that is what your circuit adds up to.'] : p.solution).map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); act.appendChild(btn('Open this circuit in Explore', 'cl-quiet', function(){ EX = X.clone(S.st); EX.V = S.st.V; go('explore', true); })); if(Z.n > 1) act.appendChild(el('p', 'cl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        bars(); q.place(); change(true); G = null; layout(true); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; sel.value = ''; showSt(EX); setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); pickTool('bulb'); showSt(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__cl = { S: S, A: A, G: function(){ return G; }, sol: function(){ return sol; }, busy: busy, loops: function(){ return LP; }, mid: mid, along: along, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, set: function(st){ EX = X.clone(st); showSt(EX); } };
  });
})();
