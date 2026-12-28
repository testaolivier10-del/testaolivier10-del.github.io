/* Heat Engine Lab (collegephysics/tools/heat-engine-lab.html): docs/tools-v2-heat-engine-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the area inside a PV loop is the work you get from heat. A PV diagram stands right above a lying cylinder and shares its
   volume axis, so the piston is always under the point. Tab 1: lead the gas along any path and watch heat, work and energy.
   Tab 2: a closed loop, run as an engine or, the other way round, as a refrigerator.

   A is what the picture shows now: A.s the state [V, P], A.path where it has been. Area, piston, gas color, atoms, flame, bars
   and words are all worked out from A. Work done by the gas is + (green), work done on it - (red).
   Model: CphMath.heatEngineLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.heatEngineLab;
  if(!T || !X) return;
  var SLUG = 'heat-engine-lab', esc = T.esc, PI = Math.PI, BX = X.BOX, VM = 5, PM = 400, LEG = 1.15; // axes to 5 L and 400 kPa; seconds for each leg
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function hexs(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function warm(t){ t = clamp((t - 90) / 1300, 0, 1); return t < 0.25 ? hexs('#5B9BE0', '#A9B7D8', t * 4) : t < 0.55 ? hexs('#A9B7D8', '#F4A45E', (t - 0.25) / 0.3) : hexs('#F4A45E', '#E0452B', (t - 0.55) / 0.45); }
  var C = {
    light: { w0: '#E9EEF1', w1: '#D3DDE3', paper: '#FFFEF8', grid: '#E3DFCF', grid2: '#CFC9B2', tag: '#FFFFFF', ink: '#0B1B33', halo: 'rgba(255,255,255,.92)', dim: '#22323F', line: '#16283B', line2: '#7D93A8', work: '#14733A', neg: '#B3261E', hot: '#B23A00', cold: '#1B5FAE', keep: '#6A35A8', bar: '#EDF1F4', bench: '#B98A50' },
    dark: { w0: '#1D2A34', w1: '#121C23', paper: '#17242D', grid: '#263640', grid2: '#3A4D59', tag: '#13212B', ink: '#F6F3EA', halo: 'rgba(10,18,24,.88)', dim: '#E6EDF1', line: '#F1F5F7', line2: '#7F97A8', work: '#7FE0A0', neg: '#FF9C8C', hot: '#FFB07A', cold: '#93C5FF', keep: '#CDA8FF', bar: '#22323D', bench: '#4F391B' } }, P;
  function rr(c, x, y, w, h, r){ r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null }, tab = 'path', proc = 'P', type = 'box', rev = false, hot = X.OPEN.box[0].slice(), cold = X.OPEN.box[1].slice(), G = null, dpr = 1, font = 'sans-serif', bg = null, START = [1.2, 250];

    /* ---- the stage */
    var stage = el('div', 'hl-stage'), WHY = { path: 'The area under the path is the work the gas does', loop: 'The area inside the loop is the work you get in each cycle' };
    var head = K.head({ purpose: WHY.path, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'path', items: [{ value: 'path', label: 'Lead the gas', short: 'Lead the gas' }, { value: 'loop', label: 'Run an engine', short: 'Run an engine' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'hl-scene', '<svg class="hl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="hl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), layer = K.layer(scene);
    var below = el('div', 'hl-below'); below.hidden = true;
    var cause = K.cause({ label: 'The books of the gas' }), why = el('div', 'hl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 500); }

    /* ---- controls on the picture */
    var bar = el('div', 'hl-bar'), seg = el('div', 'hl-seg'), PB = {}; scene.appendChild(bar); bar.appendChild(seg); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'What stays the same on the way');
    [['P', 'Constant pressure', 'P'], ['V', 'Constant volume', 'V'], ['T', 'Constant temperature', 'T'], ['S', 'No heat', 'No heat'], ['F', 'Free', 'Free']].forEach(function(z){ var b = el('button', 'hl-c', '<span class="hl-lg">' + z[1] + '</span><span class="hl-sm" aria-hidden="true">' + (z[2].length < 2 ? 'Const. ' : '') + z[2] + '</span>'); b.type = 'button'; b.setAttribute('aria-label', z[1]); PB[z[0]] = b; seg.appendChild(b); b.addEventListener('click', function(){ first(); tour.did('proc'); setProc(z[0]); T.event('collegephysics-tool-set', { tool: SLUG, what: 'process-' + z[0] }); }); });
    function key(cls, t, fn){ var b = el('button', 'hl-b ' + cls, t); b.type = 'button'; b.addEventListener('click', fn); bar.appendChild(b); return b; }
    var nb = key('hl-new', '<span class="hl-lg2">New path</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.4-5.3M5 4v4h4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', function(){ first(); fresh(A.s); words(); run(); });
    var from = el('label', 'hl-from', '<span class="tk2-sr">Kind of engine</span>'), sel = el('select', 'hl-sel'); sel.innerHTML = X.CYCLES.map(function(k){ return '<option value="' + k.value + '">' + k.label + '</option>'; }).join(''); from.appendChild(sel); bar.appendChild(from);
    sel.addEventListener('change', function(){ first(); type = sel.value; hot = X.OPEN[type][0].slice(); cold = X.OPEN[type][1].slice(); loopNow(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'cycle-' + type }); });
    var go = key('hl-go', 'Run', function(){ first(); tour.did('run'); toggle(); }), rb = key('hl-rev', 'Reverse', function(){ first(); tour.did('rev'); rev = !rev; var on = A.on; loopNow(); if(on) toggle(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'reverse' }); });
    nb.setAttribute('aria-label', 'New path from here'); nb.title = 'New path from here';
    function setProc(k){ proc = k; A.tgt = A.s.slice(); A.rail = A.s.slice(); bars(); names(); run(); paint(); }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* the point, and the two corners of the loop */
    var H1 = grip('point'), HH = grip('hot'), HC = grip('cold');
    function grip(kind){
      var b = el('button', 'hl-h is-' + kind), on = false, off = [0, 0]; b.type = 'button'; b.setAttribute('aria-roledescription', 'draggable'); scene.appendChild(b);
      b.addEventListener('pointerdown', function(e){ if(e.button || S.q) return; on = true; if(kind !== 'point') stop(); var p = toPic(e), w = where(kind); off = [w[0] - p[0], w[1] - p[1]]; try{ b.setPointerCapture(e.pointerId); }catch(z){} b.classList.add('is-on'); first(); });
      b.addEventListener('pointermove', function(e){ if(!on) return; var p = toPic(e); move(kind, unV(p[0] + off[0]), unP(p[1] + off[1])); }); function end(){ on = false; b.classList.remove('is-on'); } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', function(e){ var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if(!d) return; e.preventDefault(); first(); var k = e.shiftKey ? 3 : 1, o = kind === 'point' ? A.tgt : kind === 'hot' ? hot : cold; if(kind !== 'point') stop(); else if(proc === 'T' || proc === 'S') d = [d[0] - d[1], 0]; move(kind, o[0] + d[0] * 0.1 * k, o[1] + d[1] * 10 * k); }); return b;
    }
    function where(kind){ var o = kind === 'point' ? A.s : kind === 'hot' ? hot : cold; return [sx(o[0]), sy(o[1])]; }
    function fit(V, p){ V = clamp(V, BX.V0, BX.V1); p = clamp(p, BX.P0, BX.P1); p = Math.min(p, BX.T1 / V); p = Math.max(p, BX.T0 / V); return [V, clamp(p, BX.P0, BX.P1)]; }
    function okay(o){ var t = X.temp(o); return o[0] >= BX.V0 - 1e-9 && o[0] <= BX.V1 + 1e-9 && o[1] >= BX.P0 - 1e-9 && o[1] <= BX.P1 + 1e-9 && t >= BX.T0 - 1e-6 && t <= BX.T1 + 1e-6; }
    function move(kind, V, p){
      if(kind === 'point'){ var r = A.rail, o; if(proc === 'F') o = fit(V, p); else if(proc === 'P'){ V = clamp(V, Math.max(BX.V0, BX.T0 / r[1]), Math.min(BX.V1, BX.T1 / r[1])); o = [V, r[1]]; } else if(proc === 'V'){ p = clamp(p, Math.max(BX.P0, BX.T0 / r[0]), Math.min(BX.P1, BX.T1 / r[0])); o = [r[0], p]; }
        else { var best = 1e9; for(var i = 0; i <= 420; i++){ var v = BX.V0 + (BX.V1 - BX.V0) * i / 420, z = [v, X.pAt(proc, r, v)]; if(!okay(z)) continue; var d = Math.hypot((v - V) / VM * G.gw, (z[1] - p) / PM * G.gh); if(d < best){ best = d; o = z; } } if(!o) return; }
        A.tgt = o; tour.did('point'); run(); return; }
      var tries = [[V, p], [V, kind === 'hot' ? hot[1] : cold[1]], [kind === 'hot' ? hot[0] : cold[0], p]], n = null; tries.some(function(q){ q = [Math.round(q[0] * 20) / 20, Math.round(q[1] / 5) * 5]; if(X.cycle(type, kind === 'hot' ? q : hot, kind === 'hot' ? cold : q)){ n = q; return true; } }); if(!n) return; if(kind === 'hot') hot = n; else cold = n; tour.did('corner'); loopNow(true);
    }
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(vh < 540 && vw > vh){ scene.style.height = clamp(vh - 16, 330, 440) + 'px'; return; } // a phone on its side
      if(S.q){ scene.style.height = (S.q.p.legs ? ph ? 372 : 470 : ph ? 262 : 340) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 500 : 560, ph ? 590 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var q = S.q, g = { W: w, H: h, nar: w < 620 }; g.st = !q && w < 1.25 * h; g.fs = g.nar ? 12.5 : 14.5; // stacked: the books go under the cylinder
      var top = q ? (g.nar ? 26 : 30) : 74, bk = g.st ? (g.nar ? 100 : 150) : 0, cy = clamp(Math.round((h - bk) * (q ? 0.25 : 0.27)), 84, 156); g.x0 = g.nar ? 46 : 66; g.x1 = g.st || q ? w - (g.nar ? 14 : 30) : Math.round(w * 0.6); g.y0 = top; g.y1 = h - bk - cy - (g.nar ? 30 : 36); g.gw = g.x1 - g.x0; g.gh = g.y1 - g.y0; g.cy = h - bk - cy * 0.62; g.cr = cy * 0.27; g.cb = h - bk;
      g.b = g.st ? { x: 12, y: h - bk + 2, w: w - 24, h: bk - 10 } : { x: g.x1 + 34, y: top - 12, w: w - g.x1 - 50, h: 0 }; g.wr = cy * 0.36; if(!g.st) g.b.h = g.cy - g.wr - 16 - g.b.y;
      G = g; bg = null; put(); bars(); paint();
    }
    function sx(V){ return G.x0 + V / VM * G.gw; } function sy(p){ return G.y1 - p / PM * G.gh; } function unV(x){ return (x - G.x0) / G.gw * VM; } function unP(y){ return (G.y1 - y) / G.gh * PM; }
    function put(){ if(!G) return; H1.hidden = !!S.q || tab !== 'path'; HH.hidden = HC.hidden = !!S.q || tab !== 'loop'; [[H1, 'point'], [HH, 'hot'], [HC, 'cold']].forEach(function(z){ if(z[0].hidden) return; var p = where(z[1]); z[0].style.left = p[0] + 'px'; z[0].style.top = p[1] + 'px'; }); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ what moves */
    var A = { s: START.slice(), tgt: START.slice(), rail: START.slice(), path: [START.slice()], W: 0, U0: 0, on: false, u: 0, qr: 0, wr: 0, sc: 400, k: 1, atoms: [], ang: 0, stepped: false }, raf = 0, last = 0, seen = true, LP = null, BK = null;
    (function(){ var r = M.rng(6); for(var i = 0; i < 30; i++){ var a = r() * 2 * PI; A.atoms.push({ x: r(), y: r() * 2 - 1, a: Math.cos(a) || 0.3, b: Math.sin(a), v: 0.7 + 0.6 * r() }); } })();
    function fresh(at){ A.s = at.slice(); A.tgt = at.slice(); A.rail = at.slice(); A.path = [at.slice()]; A.W = 0; A.U0 = X.energy(at); A.qr = A.wr = 0; }
    function add(o){ // one more piece of the path; straight pieces are kept as one
      var p = A.path, a = p[p.length - 1], b = p[p.length - 2]; A.W += (a[1] + o[1]) / 2 * (o[0] - a[0]); if(b && (b[0] === a[0] && a[0] === o[0] && (a[1] - b[1]) * (o[1] - a[1]) >= 0 || b[1] === a[1] && a[1] === o[1] && (a[0] - b[0]) * (o[0] - a[0]) >= 0)) p[p.length - 1] = o.slice(); else p.push(o.slice()); if(p.length > 900) p.splice(1, 1); A.s = o.slice();
    }
    function legs(){ var L = X.cycle(type, hot, cold); return rev ? X.back(L) : L; }
    function loopNow(keep){ stop(); LP = legs(); BK = X.books(LP); A.u = 0; A.s = LP[0].a.slice(); A.path = full(LP); A.stepped = false; bars(); words(); names(); put(); paint(); run(); }
    function full(L){ var o = [L[0].a.slice()]; L.forEach(function(l){ X.points(l).slice(1).forEach(function(p){ o.push(p); }); }); return o; }
    function upTo(L, u){ // the path of the first u legs
      var o = [L[0].a.slice()], i = 0; for(; i < L.length && u > i; i++){ var f = Math.min(1, u - i), n = L[i].k === 'T' || L[i].k === 'S' ? 40 : 1; for(var j = 1; j <= n; j++){ if(j / n < f) o.push(X.on(L[i], j / n)); } o.push(X.on(L[i], f)); if(f < 1) break; } return o;
    }
    function toggle(){ if(K.reduced()){ A.u = Math.floor(A.u + 1e-6) >= LP.length ? 1 : Math.floor(A.u + 1e-6) + 1; A.stepped = true; A.path = upTo(LP, A.u); A.s = A.path[A.path.length - 1].slice(); var l = LP[A.u - 1]; A.qr = X.heat(l) / LEG; A.wr = X.work(l) / LEG; A.leg = A.u - 1; put(); words(); paint(); return; } A.on = !A.on; if(A.on) A.u = 0; else loopNow(); bars(); run(); T.event('collegephysics-tool-set', { tool: SLUG, what: 'run' }); }
    function stop(){ if(!A.on) return; A.on = false; A.qr = A.wr = 0; bars(); }
    function run(){ if(!G) return; if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, rm = K.reduced(), on = false; last = t; var q = S.q, W0 = A.W, U = X.energy(A.s), qr = 0, wr = 0;
      if(q){ if(q.done && q.go){ A.u += dt / LEG; var L = q.seq, n = L.length, i = Math.min(n - 1, Math.floor(A.u)), l = L[i]; on = A.u < n; if(on){ qr = X.heat(l) / LEG; wr = X.work(l) / LEG; } else { q.go = false; A.u = n; } var st = q.two && A.u > q.two ? q.two : 0; A.path = upTo(L.slice(st), A.u - st); A.s = A.path[A.path.length - 1].slice(); } if(q.grow < 1 && q.done){ q.grow = Math.min(1, q.grow + dt * 1.6); on = true; } }
      else if(tab === 'path'){
        var d = [A.tgt[0] - A.s[0], A.tgt[1] - A.s[1]], far = Math.hypot(d[0] / VM * G.gw, d[1] / PM * G.gh); if(far > 0.01){ var f = far < 0.6 || rm ? 1 : (1 - Math.exp(-dt * 10)) * Math.min(1, 900 * dt / (far * (1 - Math.exp(-dt * 10)))), m = Math.max(1, Math.ceil(Math.abs(d[0]) * f / 0.05)), a = A.s.slice(); for(var j = 1; j <= m; j++){ var o = [a[0] + d[0] * f * j / m, a[1] + d[1] * f * j / m]; if(proc === 'T' || proc === 'S') o[1] = X.pAt(proc, A.rail, o[0]); add(f === 1 && j === m ? A.tgt : o); } wr = (A.W - W0) / dt; qr = wr + (X.energy(A.s) - U) / dt; on = true; }
      } else if(A.on){ A.u += dt / LEG; if(A.u >= LP.length) A.u -= LP.length; A.leg = Math.min(LP.length - 1, Math.floor(A.u)); A.path = upTo(LP, A.u); A.s = A.path[A.path.length - 1].slice(); qr = X.heat(LP[A.leg]) / LEG; wr = X.work(LP[A.leg]) / LEG; on = true; }
      if(!A.stepped){ var e = 1 - Math.exp(-dt / 0.09); A.qr += (qr - A.qr) * e; A.wr += (wr - A.wr) * e; if(Math.abs(A.qr) < 3 && !qr) A.qr = 0; if(Math.abs(A.wr) < 3 && !wr) A.wr = 0; if(A.qr || A.wr) on = true; }
      var c = books1(), g = Math.max(300, Math.abs(c.Q), Math.abs(c.U), Math.abs(c.W)) * 1.12; if(Math.abs(g - A.sc) > 2){ A.sc += (g - A.sc) * (rm ? 1 : 1 - Math.exp(-dt * 8)); on = true; }
      var shown = !q || q.p.legs; if(!rm && shown){ var v = 0.55 * Math.sqrt(X.temp(A.s) / 300), len = A.s[0] / VM * G.gw / G.cr; A.atoms.forEach(function(p){ p.x += p.a * p.v * v * dt * 1.6 / len * 1.4; p.y += p.b * p.v * v * dt * 1.6; if(p.x < 0){ p.x = -p.x; p.a = Math.abs(p.a); } if(p.x > 1){ p.x = Math.max(0, 2 - p.x); p.a = -Math.abs(p.a); } if(p.y < -1){ p.y = -2 - p.y; p.b = Math.abs(p.b); } if(p.y > 1){ p.y = 2 - p.y; p.b = -Math.abs(p.b); } }); }
      if(!q && (tab === 'path' && on || !on)) words(on); put(); paint(); if((on || !rm && shown) && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function books1(){ if(S.q || tab !== 'path') return { W: 0, U: 0, Q: 0 }; var W = Math.round(A.W), U = Math.round(X.energy(A.s) - A.U0); return { W: W, U: U, Q: W + U }; }

    /* ================================================================ the picture */
    var TAGS = [];
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 900) + ' ' + (o.s || G.fs) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = o.halo; c.strokeText(t, x, y + 0.5); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y + 0.5); }
    function tag(c, x, y, t, col, o){ o = o || {}; var fs = o.s || (G.nar ? 13 : 15.5); c.font = '900 ' + fs + 'px ' + font; TAGS.push({ x: x, y: y, w: c.measureText(t).width + 15, h: fs + 10, t: t, col: col, fs: fs, fill: o.fill }); }
    function layTags(c){
      for(var n = 0; n < 16; n++) TAGS.forEach(function(a, i){ TAGS.forEach(function(b, j){ if(i === j) return; var ox = (a.w + b.w) / 2 + 5 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 5 - Math.abs(a.y - b.y); if(ox <= 0 || oy <= 0) return; if(oy <= ox) a.y += (a.y < b.y || a.y === b.y && i < j ? -oy : oy) / 2; else a.x += (a.x < b.x ? -ox : ox) / 2; }); a.x = clamp(a.x, a.w / 2 + 4, G.W - a.w / 2 - 4); a.y = clamp(a.y, a.h / 2 + 3, G.H - a.h / 2 - 3); });
      TAGS.forEach(function(a){ rr(c, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, a.h / 2); c.fillStyle = a.fill || P.tag; c.fill(); c.lineWidth = 2; c.strokeStyle = a.col; c.stroke(); txt(c, a.x, a.y, a.t, { s: a.fs, fg: a.fill ? '#fff' : a.col }); }); A.tags = TAGS; TAGS = [];
    }
    function arrow(c, x, y, dx, dy, w, col, a){ var L = Math.hypot(dx, dy); if(L < 4 || a <= 0) return; var u = [dx / L, dy / L], hd = Math.min(w * 2.4, L * 0.62), hw = hd * 0.66, bx = x + dx - u[0] * hd * 0.86, by = y + dy - u[1] * hd * 0.86; c.globalAlpha = a; [[w + 4, hw + 3, P.halo, 3], [w, hw, col, 0]].forEach(function(z){ c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.lineWidth = z[0]; c.lineCap = 'round'; c.strokeStyle = z[2]; c.stroke(); c.beginPath(); c.moveTo(x + dx + u[0] * z[3], y + dy + u[1] * z[3]); c.lineTo(x + dx - u[0] * hd - u[1] * z[1], y + dy - u[1] * hd + u[0] * z[1]); c.lineTo(x + dx - u[0] * hd + u[1] * z[1], y + dy - u[1] * hd - u[0] * z[1]); c.closePath(); c.fillStyle = z[2]; c.fill(); }); c.globalAlpha = 1; }
    function back(){ // wall, bench and the squared paper, tinted by the temperature that belongs to each point; drawn once
      if(bg) return bg; var v = bg = document.createElement('canvas'), c = v.getContext('2d', { alpha: false }), g, i, q = S.q, plain = q && !q.p.legs; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); if(plain) return v;
      c.save(); c.shadowColor = 'rgba(20,30,40,.25)'; c.shadowBlur = 10; c.shadowOffsetY = 3; rr(c, 6, G.y0 - 22, G.x1 + (G.nar ? 4 : 14), G.y1 - G.y0 + (G.nar ? 48 : 56), 12); c.fillStyle = P.paper; c.fill(); c.restore();
      var n = 40, m = 28; c.globalAlpha = dark() ? 0.26 : 0.24; for(i = 0; i < n; i++) for(var j = 0; j < m; j++){ c.fillStyle = warm((i + 0.5) / n * VM * (j + 0.5) / m * PM); c.fillRect(G.x0 + i * G.gw / n, G.y1 - (j + 1) * G.gh / m, G.gw / n + 0.6, G.gh / m + 0.6); } c.globalAlpha = 1;
      for(i = 0; i <= 10; i++){ var x = sx(i / 2); c.strokeStyle = i % 2 ? P.grid : P.grid2; c.lineWidth = 1; c.beginPath(); c.moveTo(x, G.y0); c.lineTo(x, G.y1); c.stroke(); } for(i = 0; i <= 8; i++){ var y = sy(i * 50); c.strokeStyle = i % 2 ? P.grid : P.grid2; c.beginPath(); c.moveTo(G.x0, y); c.lineTo(G.x1, y); c.stroke(); }
      c.strokeStyle = P.dim; c.lineWidth = 2.2; c.beginPath(); c.moveTo(G.x0, G.y0 - 6); c.lineTo(G.x0, G.y1); c.lineTo(G.x1 + 4, G.y1); c.stroke(); txt(c, G.x0 + 7, G.y0 - 11, 'pressure (kPa)', { al: 'left', fg: P.dim, s: G.fs - 0.5 }); txt(c, G.x1, G.y1 + (G.nar ? 23 : 27), 'volume (L)', { al: 'right', fg: P.dim, s: G.fs - 0.5 });
      var own = q && /work|loop/.test(q.p.type), Vs = [], Ps = []; if(own) q.p.legs.forEach(function(l){ [l.a, l.b].forEach(function(o){ if(Vs.indexOf(o[0]) < 0) Vs.push(o[0]); if(Ps.indexOf(o[1]) < 0) Ps.push(o[1]); }); });
      for(i = 0; i <= 5; i++) if(!own && (i !== 4 || true)) txt(c, sx(i), G.y1 + 11, String(i), { fg: P.dim, w: 800, s: G.fs - 1 }); for(i = 0; i <= 4; i++) if(!own) txt(c, G.x0 - 7, sy(i * 100), String(i * 100), { al: 'right', fg: P.dim, w: 800, s: G.fs - 1 });
      Vs.forEach(function(V){ c.strokeStyle = P.line2; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx(V), G.y1); c.lineTo(sx(V), sy(Math.min.apply(null, Ps))); c.stroke(); txt(c, sx(V), G.y1 + 11, M.fixed(V, 1), { fg: P.ink, s: G.fs + 0.5 }); }); Ps.forEach(function(p){ c.strokeStyle = P.line2; c.lineWidth = 1.5; c.beginPath(); c.moveTo(G.x0, sy(p)); c.lineTo(sx(Math.min.apply(null, Vs)), sy(p)); c.stroke(); txt(c, G.x0 - 7, sy(p), M.fmt(p, 4), { al: 'right', fg: P.ink, s: G.fs + 0.5 }); });
      return v;
    }
    function shade(c, path, a){ // columns three pixels wide: green where the gas has done work, red where work was done on it
      for(var x = G.x0 + 1.5; x < G.x1; x += 3) X.wind(path, unV(x)).forEach(function(z){ c.globalAlpha = Math.min(0.75, a * Math.abs(z[2])); c.fillStyle = z[2] > 0 ? '#2FA45C' : '#D9463A'; c.fillRect(x - 1.5, sy(z[1]), 3.05, sy(z[0]) - sy(z[1])); }); c.globalAlpha = 1;
    }
    function trace(c, pts, col, w, a){ if(pts.length < 2) return; c.globalAlpha = a == null ? 1 : a; c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(sx(p[0]), sy(p[1])); else c.moveTo(sx(p[0]), sy(p[1])); }); c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.globalAlpha = 1; }
    function mids(c, L, col){ L.forEach(function(l){ var a = X.on(l, 0.47), b = X.on(l, 0.53), x = sx((a[0] + b[0]) / 2), y = sy((a[1] + b[1]) / 2), z = G.nar ? 8.5 : 11; c.save(); c.translate(x, y); c.rotate(Math.atan2(sy(b[1]) - sy(a[1]), sx(b[0]) - sx(a[0]))); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * 0.7, -z * 0.8); c.lineTo(-z * 0.7, z * 0.8); c.closePath(); c.lineWidth = 3; c.strokeStyle = P.paper; c.lineJoin = 'round'; c.stroke(); c.fillStyle = col; c.fill(); c.restore(); }); }
    function dot(c, o, r, col, fill){ c.beginPath(); c.arc(sx(o[0]), sy(o[1]), r, 0, 7); c.fillStyle = fill || '#fff'; c.fill(); c.lineWidth = r * 0.36; c.strokeStyle = col; c.stroke(); }
    function rail(c){ if(proc === 'F') return; var o = [], r = A.rail, i; if(proc === 'V'){ o = [[r[0], Math.max(BX.P0, BX.T0 / r[0])], [r[0], Math.min(BX.P1, BX.T1 / r[0])]]; } else for(i = 0; i <= 90; i++){ var V = BX.V0 + (BX.V1 - BX.V0) * i / 90, z = [V, X.pAt(proc, r, V)]; if(okay(z)) o.push(z); } trace(c, o, P.line2, G.nar ? 5 : 7, 0.4); }
    function cylinder(c){
      var V = A.s[0], x0 = sx(0), xp = sx(V), xe = sx(VM), y = G.cy, r = G.cr, t = X.temp(A.s), w = G.nar ? 13 : 18, i, nf = clamp(A.qr / 650, 0, 1), ni = clamp(-A.qr / 650, 0, 1), cold0 = !nf && !ni, yb = G.cb; c.fillStyle = P.bench; c.fillRect(0, yb - (G.nar ? 7 : 10), G.W, G.nar ? 7 : 10);
      // the jacket, the glass and the gas
      var ins = !S.q ? tab === 'path' ? proc === 'S' : (A.on || A.stepped) && LP[A.leg || 0].k === 'S' : S.q.done && S.q.seq && S.q.seq[Math.min(S.q.seq.length - 1, Math.floor(A.u))].k === 'S'; if(ins){ rr(c, x0 - 12, y - r - 10, xe - x0 + 18, 2 * r + 20, 8); c.fillStyle = '#E9C65B'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#8A6A14'; c.stroke(); c.save(); c.clip(); c.globalAlpha = 0.5; for(i = x0 - 40; i < xe + 20; i += 9){ c.beginPath(); c.moveTo(i, y + r + 12); c.lineTo(i + 14, y - r - 12); c.stroke(); } c.restore(); }
      rr(c, x0 - 7, y - r - 5, xe - x0 + 9, 2 * r + 10, 6); c.fillStyle = '#6F7F8C'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#2A3740'; c.stroke(); c.fillStyle = dark() ? '#2B3A45' : '#EEF3F6'; c.fillRect(x0, y - r, xe - x0, 2 * r); c.fillStyle = warm(t); c.globalAlpha = 0.82; c.fillRect(x0, y - r, xp - x0, 2 * r); c.globalAlpha = 1;
      var ar = clamp(r * 0.12, 3, 5); A.atoms.forEach(function(p){ c.beginPath(); c.arc(x0 + ar + p.x * Math.max(1, xp - x0 - 2 * ar), y + p.y * (r - ar), ar, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(30,20,20,.65)'; c.stroke(); });
      // piston, rod, wheel
      var B = LP && !S.q && tab === 'loop', wheel = B && !G.st, xr = xe + (G.nar ? 8 : 30), pin = null; if(wheel){ var Vs = LP.map(function(l){ return l.a[0]; }), a = Math.min.apply(null, Vs), b = Math.max.apply(null, Vs), k = clamp((V - (a + b) / 2) / ((b - a) / 2), -1, 1), l0 = LP[Math.min(LP.length - 1, A.leg || 0)], WR = G.wr, wx = Math.min(G.W - WR - 16, G.b.x + G.b.w / 2 + 20); }
      var g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#E9EEF1'); g.addColorStop(0.5, '#AAB7C0'); g.addColorStop(1, '#6E7E89'); if(wheel){ // the pin is where the stroke puts it, on a scale of its own
        var ph = Math.acos(-k); if(A.on && l0.b[0] < l0.a[0]) ph = 2 * PI - ph; var wy = y - 4; pin = [wx - WR * 0.72 * Math.cos(ph), wy + WR * 0.72 * Math.sin(ph)]; c.beginPath(); c.arc(wx, wy, WR, 0, 7); c.lineWidth = WR * 0.17; c.strokeStyle = '#4C5D69'; c.stroke(); c.lineWidth = WR * 0.07; c.strokeStyle = '#8FA0AC'; c.stroke(); for(i = 0; i < 6; i++){ var q0 = ph + i * PI / 3; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx - WR * 0.9 * Math.cos(q0), wy + WR * 0.9 * Math.sin(q0)); c.lineWidth = i ? 4 : 6; c.strokeStyle = '#5E707D'; c.stroke(); } c.beginPath(); c.arc(wx, wy, WR * 0.13, 0, 7); c.fillStyle = '#2A3740'; c.fill(); }
      if(pin){ c.lineCap = 'round'; c.beginPath(); c.moveTo(xp + w, y); c.lineTo(pin[0], pin[1]); c.lineWidth = 11; c.strokeStyle = '#2A3740'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#C6D0D7'; c.stroke(); c.beginPath(); c.arc(pin[0], pin[1], 7, 0, 7); c.fillStyle = '#E8C65A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5E4410'; c.stroke(); }
      else { c.fillStyle = g; c.strokeStyle = '#2A3740'; c.lineWidth = 1.6; var L = Math.max(xr - xp - w, 26) + (G.nar ? 0 : 16); c.save(); c.beginPath(); c.rect(0, 0, G.W, G.H); c.clip(); c.fillRect(xp + w, y - r * 0.2, L, r * 0.4); c.strokeRect(xp + w, y - r * 0.2, L, r * 0.4); rr(c, xp + w + L - 3, y - r * 0.55, G.nar ? 8 : 12, r * 1.1, 4); c.fillStyle = '#B98546'; c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = g; rr(c, xp, y - r + 1, w, 2 * r - 2, 3); c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#2A3740'; c.stroke(); c.lineWidth = 2; [0.3, 0.7].forEach(function(f){ c.beginPath(); c.moveTo(xp + w * f, y - r + 3); c.lineTo(xp + w * f, y + r - 3); c.stroke(); });
      // flame or ice under the gas
      var fx = x0 + clamp((xp - x0) / 2, 26, 90), fy = yb - (G.nar ? 7 : 10), room = fy - (y + r + 5); var fr = !S.q && tab === 'loop' && rev; if(fr && !cold0){ // a refrigerator: no flame, but a cold side that gives heat and a hot side that takes it
        c.globalAlpha = Math.min(1, Math.max(nf, ni) * 3); rr(c, fx - 32, y + r + 6, 64, fy - y - r - 6, 5); c.fillStyle = nf ? '#BFE3FA' : '#F4B183'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = nf ? '#3B7FB5' : '#B4501E'; c.stroke(); c.globalAlpha = 1; var ay = nf ? fy - 2 : y + r + 8, al = (room - 6) * (nf ? -1 : 1); arrow(c, fx, ay, 0, al, G.nar ? 5 : 7, nf ? P.cold : P.hot, 1); }
      if(!fr && nf > 0.02){ for(i = -1; i <= 1; i++){ var h = room * (0.55 + 0.45 * nf) * (i ? 0.78 : 1) * (0.9 + 0.1 * Math.sin((last || 0) / 70 + i * 2)), X0 = fx + i * 15; [[1, '#F0641E'], [0.6, '#FFC53A']].forEach(function(z){ c.globalAlpha = Math.min(1, nf * 3); c.beginPath(); c.moveTo(X0, fy - h * z[0]); c.bezierCurveTo(X0 + 11 * z[0], fy - h * 0.45 * z[0], X0 + 9 * z[0], fy, X0, fy); c.bezierCurveTo(X0 - 9 * z[0], fy, X0 - 11 * z[0], fy - h * 0.45 * z[0], X0, fy - h * z[0]); c.fillStyle = z[1]; c.fill(); }); } c.globalAlpha = 1; }
      if(!fr && ni > 0.02){ c.globalAlpha = Math.min(1, ni * 3); rr(c, fx - 30, y + r + 6, 60, fy - y - r - 6, 5); c.fillStyle = '#BFE3FA'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#3B7FB5'; c.stroke(); c.beginPath(); c.moveTo(fx - 20, y + r + 11); c.lineTo(fx - 9, fy - 5); c.moveTo(fx + 6, y + r + 10); c.lineTo(fx + 19, fy - 6); c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
      if(!cold0 && Math.max(nf, ni) > 0.08) tag(c, fx + (G.nar ? 74 : fr ? 142 : 84), fy - room / 2 - 1, fr && !G.nar ? (nf ? 'heat from the cold side' : 'heat to the hot side') : nf ? 'heat in' : 'heat out', (nf > 0) === fr ? P.cold : P.hot, { s: G.nar ? 12 : 14 });
      if(Math.abs(A.wr) > 40){ var d = A.wr > 0 ? 1 : -1, l1 = G.nar ? 34 : 52, ax = clamp(xp + w / 2, x0 + l1, G.W - l1 - 10); arrow(c, ax - d * l1 / 2, y - r - (G.nar ? 11 : 14), d * l1, 0, G.nar ? 6 : 8, d > 0 ? P.work : P.neg, Math.min(1, Math.abs(A.wr) / 120)); }
      tag(c, x0 + (G.nar ? 34 : 42), y - r - (G.nar ? 12 : 15), Math.round(t) + ' K', P.dim, { s: G.nar ? 12 : 14 });
    }
    var CARDS = {}; // a sheet of paper with its soft shadow, painted once: a blurred shadow in every frame is slow
    function sheet(c, id, x, y, w, h, r, blur, col, fill){
      var k = [w, h, dpr, fill].join(), o = CARDS[id], m = 20; if(!o || o.k !== k){ o = CARDS[id] = { k: k, v: document.createElement('canvas') }; o.v.width = Math.ceil((w + 2 * m) * dpr); o.v.height = Math.ceil((h + 2 * m) * dpr); var d = o.v.getContext('2d'); d.scale(dpr, dpr); d.shadowColor = col; d.shadowBlur = blur * dpr; d.shadowOffsetY = 3 * dpr; rr(d, m, m, w, h, r); d.fillStyle = fill; d.fill(); }
      c.drawImage(o.v, x - m, y - m, o.v.width / dpr, o.v.height / dpr);
    }
    function panel(c, b){ sheet(c, 'panel', b.x, b.y, b.w, b.h, 12, 9, 'rgba(20,30,40,.22)', P.paper); }
    function bars3(c, b, v, o){ // heat, energy kept, work: three bars from one zero line, on one scale
      o = o || {}; var nar = b.w < 420, R = [['heat in', 'Q', v.Q, v.Q < 0 ? P.cold : P.hot], ['kept', 'ΔU', v.U, P.keep], [nar ? 'work' : 'work done', 'W', v.W, v.W < 0 ? P.neg : P.work]], lw = nar ? 96 : 132, vw = nar ? 66 : 84, z = b.x + lw + (b.w - lw - vw) / 2, hw = (b.w - lw - vw) / 2 - 4, top = b.y + (o.eq ? 44 : 6), rh = (b.y + b.h - top - 6) / 3, fs = nar ? 13 : 15.5; c.strokeStyle = P.dim; c.lineWidth = 1.6; c.beginPath(); c.moveTo(z, top); c.lineTo(z, b.y + b.h - 8); c.stroke();
      R.forEach(function(r, i){ var y = top + rh * (i + 0.5), bh = Math.min(rh * 0.6, 34), hid = r[2] == null, w = hid ? 0 : r[2] / (o.sc || A.sc) * hw * (o.g == null ? 1 : o.g); txt(c, b.x + 12, y, r[0], { al: 'left', s: fs - 1.5, w: 800, fg: P.dim }); txt(c, b.x + lw - 12, y, r[1], { al: 'right', s: fs, fg: hid ? P.dim : r[3] }); if(!hid && Math.abs(w) > 1){ c.fillStyle = r[3]; rr(c, w > 0 ? z : z + w, y - bh / 2, Math.abs(w), bh, 3); c.fill(); } txt(c, b.x + b.w - 10, y, hid ? r[4] || o.un && o.un[r[1]] || '' : X.J(r[2], 1), { al: 'right', s: fs, fg: hid ? P.neg : r[3] }); });
      if(o.eq) txt(c, b.x + b.w / 2, b.y + 25, 'Q = ΔU + W', { s: nar ? 15 : 18, fg: P.dim });
    }
    function flow(c, b, v, o){ // heat in splits into work and waste, widths to scale; reversed, the streams run back
      o = o || {}; var nar = b.w < 420, fs = nar ? 12.5 : 15.5, th = Math.min(b.h * (nar ? 0.56 : 0.5), 200), y0 = b.y + (o.cap ? (b.h - (nar ? 18 : 30)) : b.h) / 2 - th / 2, f = clamp(v.W / v.H, 0.03, 0.97), x0 = b.x + (nar ? 82 : 104), x1 = b.x + b.w - (nar ? 96 : 128), xm = mix(x0, x1, 0.42), h1 = th * f, gap = nar ? 9 : 20, up = y0 - gap / 2, lo = y0 + h1 + gap / 2, k = o.rev ? -1 : 1, tip = nar ? 13 : 20;
      function band(ya, yb, h, col){ c.beginPath(); c.moveTo(x0, ya); c.lineTo(xm - 24, ya); c.bezierCurveTo(xm + 14, ya, xm + 14, yb, xm + 50, yb); c.lineTo(x1, yb); if(k > 0){ c.lineTo(x1, yb - 6); c.lineTo(x1 + tip, yb + h / 2); c.lineTo(x1, yb + h + 6); } c.lineTo(x1, yb + h); c.lineTo(xm + 50, yb + h); c.bezierCurveTo(xm + 14, yb + h, xm + 14, ya + h, xm - 24, ya + h); c.lineTo(x0, ya + h); c.closePath(); c.fillStyle = col; c.fill(); }
      band(y0, up, h1, k < 0 ? '#D9463A' : dark() ? '#3E9E62' : '#2FA45C'); band(y0 + h1, lo, th - h1, dark() ? '#4D86C6' : '#5D9BDD'); if(k < 0){ c.beginPath(); c.moveTo(x0 + 1, y0 - 7); c.lineTo(x0 - tip, y0 + th / 2); c.lineTo(x0 + 1, y0 + th + 7); c.closePath(); c.fillStyle = '#E0703A'; c.fill(); }
      c.fillStyle = '#E0703A'; c.globalAlpha = 0.9; c.fillRect(x0, y0, 9, th); c.globalAlpha = 1; var ph = ((last || 0) / 1000 * 0.5) % 1; if(o.live){ c.fillStyle = 'rgba(255,255,255,.75)'; for(var i = 0; i < 4; i++){ var u = (i / 4 + ph) % 1; if(k < 0) u = 1 - u; var e = u < 0.42 ? 0 : clamp((u - 0.42) / 0.2, 0, 1), px = mix(x0 + 10, x1, u); [[y0 + h1 / 2, up + h1 / 2], [y0 + h1 + (th - h1) / 2, lo + (th - h1) / 2]].forEach(function(z){ c.beginPath(); c.arc(px, mix(z[0], z[1], e), nar ? 2.6 : 4, 0, 7); c.fill(); }); } }
      var L = function(x, y, a, t, n, col){ txt(c, x, y - fs * 0.62, t, { al: a, s: fs - 1.5, w: 800, fg: P.dim }); txt(c, x, y + fs * 0.66, n, { al: a, s: fs, fg: n === '?' ? P.neg : col }); }, N = function(id, x){ return o.un ? o.un[id] || '' : X.J(x); }; L(x0 - (k < 0 ? tip + 4 : 7), y0 + th / 2, 'right', k < 0 ? 'heat out' : 'heat in', N('H', v.H), P.hot); L(x1 + tip + 6, Math.max(b.y + 15, up + h1 / 2), 'left', k < 0 ? 'work in' : 'work out', N('W', v.W), k < 0 ? P.neg : P.work); L(x1 + tip + 6, lo + (th - h1) / 2, 'left', k < 0 ? 'heat in' : 'waste heat', N('C', v.C), P.cold);
      if(o.cap) txt(c, b.x + b.w / 2, b.y + b.h - (nar ? 13 : 22), o.cap, { s: nar ? 13 : 16.5, fg: P.dim });
    }
    function table(c, q){ // the page of a notebook
      var p = q.p, n = p.q.length, w = Math.min(G.W - 28, 660), rh = Math.min((G.H - 26) / (n + 2), 70), h = rh * (n + 2), x = (G.W - w) / 2, y = (G.H - h) / 2, X3 = [x + w * 0.2, x + w * 0.52, x + w * 0.83], fs = clamp(rh * 0.36, 13, 22), i; panel(c, { x: x, y: y, w: w, h: h }); ['Step', 'Heat Q', 'Work W'].forEach(function(t, j){ txt(c, X3[j], y + rh / 2, t, { s: fs, fg: [P.dim, P.hot, P.work][j] }); }); for(i = 0; i <= n; i++){ c.strokeStyle = i === 0 || i === n ? P.dim : P.grid2; c.lineWidth = i === 0 || i === n ? 2 : 1; c.beginPath(); c.moveTo(x + 12, y + rh * (i + 1)); c.lineTo(x + w - 12, y + rh * (i + 1)); c.stroke(); }
      for(i = 0; i < n; i++){ var Y = y + rh * (i + 1.5); txt(c, X3[0], Y, String(i + 1), { s: fs, w: 800, fg: P.dim }); ['Q', 'W'].forEach(function(k, j){ var me = p.col === k && p.at === i, v = (j ? p.w : p.q)[i]; if(me){ rr(c, X3[j + 1] - w * 0.13, Y - rh * 0.4, w * 0.26, rh * 0.8, 8); c.fillStyle = P.bar; c.fill(); c.lineWidth = 2.4; c.strokeStyle = q.done ? P.work : P.neg; c.stroke(); } txt(c, X3[j + 1], Y, me && !q.done ? '?' : X.J(v, 1), { s: fs, fg: me ? (q.done ? P.work : P.neg) : P.ink }); }); } var Yt = y + rh * (n + 1.5); txt(c, X3[0], Yt, 'Loop', { s: fs, fg: P.dim }); if(q.done) [p.q, p.w].forEach(function(a, j){ txt(c, X3[j + 1], Yt, X.J(a.reduce(function(u, v){ return u + v; }, 0), 1), { s: fs, fg: P.work }); });
    }
    function paint(){
      if(!G) return; var c = cx, q = S.q; TAGS = []; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(back(), 0, 0); c.imageSmoothingEnabled = true; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(q && !q.p.legs){ paintBooks(c, q); layTags(c); return; }
      if(!q && tab === 'path'){ rail(c); shade(c, A.path, 0.5); trace(c, A.path, P.line, G.nar ? 4 : 5); dot(c, A.path[0], G.nar ? 5 : 6, P.line); var w = Math.round(A.W); knob(c, A.s, '#B23A00'); if(Math.abs(w) >= 1){ var m = center(A.path); var kx = sx(A.s[0]), ky = sy(A.s[1]); if(m && Math.abs(m[0] - kx) < 66 && Math.abs(m[1] - ky) < 46) m[1] = ky + 48 < G.y1 - 12 ? ky + 48 : ky - 48; if(m) tag(c, m[0], m[1], X.J(w, 1), w > 0 ? P.work : P.neg); } panel(c, G.b); bars3(c, G.b, books1(), { eq: !G.st }); }
      if(!q && tab === 'loop'){ var f = full(LP); if(A.on || A.stepped){ shade(c, f, 0.2); shade(c, A.path, 0.42); } else shade(c, f, 0.5); trace(c, f, P.line, G.nar ? 4 : 5); mids(c, LP, P.line); if(!(A.on || A.stepped)){ var z = center(f); tag(c, z[0], z[1], X.J(BK.W, 1), BK.W > 0 ? P.work : P.neg); } else dot(c, A.s, G.nar ? 7 : 9, P.line, warm(X.temp(A.s))); knob(c, hot, '#C8421A'); knob(c, cold, '#1B5FAE'); panel(c, G.b); flow(c, G.b, BK.W > 0 ? { H: BK.Qin, W: BK.W, C: BK.Qout } : { H: BK.Qout, W: -BK.W, C: BK.Qin }, { rev: rev, live: A.on, cap: rev ? 'It cools the cold side: a refrigerator' : 'Efficiency ' + X.pct(BK.e) + (type === 'carnot' ? ', the best possible' : ' (limit ' + X.pct(BK.limit) + ')') }); }
      if(q) paintQ(c, q); cylinder(c); layTags(c);
    }
    function center(path){ // where the shaded area is widest, in the middle of it: the place for its number
      var o = [], top = 0; for(var i = 1; i < 80; i++){ var V = i / 80 * VM; X.wind(path, V).forEach(function(z){ var h = Math.min(sy(z[0]) - sy(z[1]), 64), n = 0, m = (z[0] + z[1]) / 2; for(var d = -4; d <= 4; d++) if(X.wind(path, V + d * 0.08).some(function(y){ return y[0] <= m && y[1] >= m; })) n++; var g = h * (1 + n); top = Math.max(top, g); o.push([g, sx(V), (sy(z[0]) + sy(z[1])) / 2]); }); } o = o.filter(function(z){ return z[0] >= top * 0.93; }); return o.length ? o[Math.floor(o.length / 2)].slice(1) : null;
    }
    function knob(c, o, col){ var r = G.nar ? 11 : 14; c.beginPath(); c.arc(sx(o[0]), sy(o[1]) + 1.5, r + 1, 0, 7); c.fillStyle = 'rgba(20,20,20,.3)'; c.fill(); dot(c, o, r, col); c.beginPath(); c.arc(sx(o[0]), sy(o[1]), r * 0.3, 0, 7); c.fillStyle = col; c.fill(); }
    function paintQ(c, q){
      var p = q.p, L = p.legs, t = p.type, d = q.done; if(t === 'line'){ p.fan.forEach(function(l, i){ var me = d && p.answer === 'l' + (i + 1); trace(c, X.points(l), me ? P.work : P.line, me ? 6 : 4, d && !me ? 0.35 : 1); mids(c, [l], me ? P.work : P.line); var e = l.b; tag(c, sx(e[0]) + (l.k === 'V' ? 0 : l.b[0] > l.a[0] ? 17 : -17), sy(e[1]) + (l.k === 'V' ? (l.b[1] > l.a[1] ? -15 : 15) : 0), String(i + 1), me ? P.work : P.line, { fill: me ? '#14733A' : 0 }); }); dot(c, L[0].a, 7, P.line); if(d) shade(c, A.path, 0.35); return; }
      if(d) shade(c, A.path, 0.5); if(p.other){ trace(c, full(p.other), P.line2, G.nar ? 4 : 5); mids(c, p.other, P.line2); } trace(c, full(L), P.line, G.nar ? 4 : 5); mids(c, L, P.line);
      if(t !== 'loop'){ var a = L[0].a, b = L[L.length - 1].b, off = function(u, v){ return [sx(u[0]) + (u[0] <= v[0] ? -15 : 15), sy(u[1]) + (u[1] >= v[1] ? -13 : 15)]; }, x = off(a, b), y = off(b, a); dot(c, a, 6, P.line); dot(c, b, 6, P.line, P.line); txt(c, x[0], x[1], 'A', { s: G.nar ? 15 : 18, halo: P.paper }); txt(c, y[0], y[1], 'B', { s: G.nar ? 15 : 18, halo: P.paper }); }
      if(p.other){ [L, p.other].forEach(function(l, i){ var m = pickMid(l, i ? L : p.other); tag(c, m[0], m[1], 'path ' + (i + 1) + (d && !q.go ? ': ' + (p.ask === 'W' ? 'W ' : p.ask === 'Q' ? 'Q ' : 'ΔU ') + X.J(l.reduce(function(s0, k){ return s0 + (p.ask === 'W' ? X.work(k) : p.ask === 'Q' ? X.heat(k) : X.change(k)); }, 0), 1) : ''), i ? P.line2 : P.line, { s: G.nar ? 12 : 14 }); }); }
      else if(d && !q.go && /work|loop/.test(t)){ var z = center(A.path); if(z) tag(c, z[0], z[1], X.J(p.key, 1), p.key > 0 ? P.work : P.neg); }
    }
    function pickMid(l, o){ var a = full(l), b = full(o), at = function(f, V){ for(var i = 1; i < f.length; i++) if((f[i][0] - V) * (f[i - 1][0] - V) <= 0 && f[i][0] !== f[i - 1][0]) return mix(f[i - 1][1], f[i][1], (V - f[i - 1][0]) / (f[i][0] - f[i - 1][0])); return 0; }, V0 = a[0][0], V1 = a[a.length - 1][0], V = mix(Math.min(V0, V1), Math.max(V0, V1), 0.56), ya = at(a, V), yb = at(b, V); return [sx(V), sy(ya) + (ya > yb ? -1 : 1) * (l.length === 1 ? 34 : 20)]; }
    function paintBooks(c, q){
      var p = q.p, d = q.done, b = { x: 12, y: 12, w: Math.min(G.W - 24, 760), h: Math.min(G.H - 24, p.type === 'first' ? 440 : 500) }; b.x = (G.W - b.w) / 2; b.y = (G.H - b.h) / 2; if(p.type === 'table'){ table(c, q); return; } panel(c, b);
      if(p.type === 'first'){ var v = p.bars, know = { three: ['Q', 'U', 'W'].filter(function(k){ return k !== p.ask; }), T: ['W'], S: ['W'], V: ['Q'], P: ['Q'] }[p.kind], g = d ? q.grow : 1, sc = Math.max(Math.abs(v.Q), Math.abs(v.U), Math.abs(v.W)) * 1.12, un = {}; un[p.ask === 'U' ? 'ΔU' : p.ask] = '?'; bars3(c, b, { Q: d || know.indexOf('Q') >= 0 ? v.Q : null, U: d || know.indexOf('U') >= 0 ? v.U : null, W: d || know.indexOf('W') >= 0 ? v.W : null }, { eq: true, sc: sc, g: g, un: un }); return; }
      var f = p.flow, kn = { eW: 'HW', eC: 'HC', cold: 'HW', hot: 'W', W: 'C', max: '', best: 'H' }[p.kind], u2 = {}; ['H', 'W', 'C'].forEach(function(k){ u2[k] = d ? (p.kind === 'max' ? '' : X.J(f[k])) : kn.indexOf(k) >= 0 ? X.J(f[k]) : p.hide === k ? '?' : ''; }); var e = f.W / f.H, sh = d ? mix(0.5, e, q.grow) : 0.5; flow(c, b, { H: 1, W: sh, C: 1 - sh }, { un: u2, live: d && q.grow < 1, cap: d ? (p.T ? 'Limit ' : 'Efficiency ') + X.pct(e) : (p.hide === 'e' ? 'Efficiency ? ' : p.kind === 'hot' || p.kind === 'W' ? 'Efficiency ' + X.pct(e) + ' ' : '') + '(widths not to scale yet)' });
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(quiet){
      var q = S.q, ph = window.innerWidth < 900; if(!q){ if(tab === 'path'){ cause.set(A.path.length < 2 ? [{ t: 'the gas waits', role: 'off' }, { t: Math.round(X.temp(A.s)) + ' K, ' + M.fixed(A.s[0], 1) + ' L, ' + Math.round(A.s[1]) + ' kPa', role: 'in' }] : X.chainPath(A.W, X.energy(A.s) - A.U0, ph)); } else cause.set(X.chainLoop(BK, ph)); if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; }
      if(quiet) return; var L = q && q.p.legs, say1 = function(l){ return 'from ' + M.fixed(l.a[0], 1) + ' liters and ' + Math.round(l.a[1]) + ' kilopascals to ' + M.fixed(l.b[0], 1) + ' liters and ' + Math.round(l.b[1]) + ' kilopascals'; }; if(q && q.p.type === 'table') cv.setAttribute('aria-label', 'A table of the steps. ' + q.p.q.map(function(v, i){ return 'Step ' + (i + 1) + ': heat ' + (q.p.col === 'Q' && q.p.at === i && !q.done ? 'missing' : X.J(v)) + ', work ' + (q.p.col === 'W' && q.p.at === i && !q.done ? 'missing' : X.J(q.p.w[i])); }).join('. ') + '.'); else if(q && !L) cv.setAttribute('aria-label', q.p.type === 'first' ? 'Bars for the heat, the change of internal energy and the work, as given in the text.' : 'An engine: heat in, work out and waste heat, as given in the text.');
      else cv.setAttribute('aria-label', 'A diagram of pressure against volume above a cylinder with a piston. ' + (L ? q.p.fan ? q.p.fan.map(function(l, i){ return 'Line ' + (i + 1) + ' goes ' + say1(l); }).join('. ') : 'The path goes ' + L.map(say1).join(', then ') + (q.p.other ? '. The other path goes ' + q.p.other.map(say1).join(', then ') : '') : tab === 'loop' ? 'The loop goes ' + LP.map(say1).join(', then ') : 'The gas is at ' + M.fixed(A.s[0], 1) + ' liters, ' + Math.round(A.s[1]) + ' kilopascals and ' + Math.round(X.temp(A.s)) + ' kelvins') + '.');
      if(!q){ names(); say(cause.text()); refLater(); }
    }
    function names(){ H1.setAttribute('aria-label', 'The gas, at ' + M.fixed(A.s[0], 1) + ' liters and ' + Math.round(A.s[1]) + ' kilopascals. Arrow keys move it' + (proc === 'F' ? '' : ', at ' + X.NAME[proc])); [[HH, hot, 'Hot'], [HC, cold, 'Cold']].forEach(function(z){ z[0].setAttribute('aria-label', z[2] + ' corner of the loop, at ' + M.fixed(z[1][0], 1) + ' liters and ' + Math.round(z[1][1]) + ' kilopascals. Arrow keys move it'); }); }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function bars(){ var q = !!S.q, l = tab === 'loop'; bar.hidden = q; if(q) return; seg.hidden = nb.hidden = l; from.hidden = go.hidden = rb.hidden = !l; Object.keys(PB).forEach(function(k){ PB[k].setAttribute('aria-pressed', String(k === proc)); }); go.textContent = K.reduced() ? 'Next step' : A.on ? 'Stop' : 'Run'; go.classList.toggle('is-on', A.on); rb.setAttribute('aria-pressed', String(rev)); sel.value = type; bar.classList.toggle('is-sm', !!G && G.W < 900); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-hl-p', text: 'Drag the gas', side: 'below', at: function(){ return [Math.max(sx(A.s[0]), 76), sy(A.s[1]) + 20]; } });
    var cue2 = K.cue(layer, { key: 'cph-hl-c', text: 'Drag a corner', side: 'above', at: function(){ return [Math.min(sx(hot[0]), G.W - 84), sy(hot[1]) - 18]; } });
    var tour = K.tour({ key: 'cph-hl', label: 'Show me how', steps: [
      { id: 'point', text: 'Drag the gas to the right. Its piston moves with it, and the area under the path is its work.', target: function(){ return tab === 'path' ? H1 : tabs.el.querySelector('[data-v="path"]'); } },
      { id: 'proc', text: 'Choose what stays the same on the way, and go on from there. Compare the bars.', target: function(){ return seg; } },
      { id: 'run', text: 'Now close the path. Run the loop, and drag its corners to get more work.', target: function(){ return tab === 'loop' ? go : tabs.el.querySelector('[data-v="loop"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(tab !== 'path'){ tabs.value('path'); setTab('path'); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); stop(); A.stepped = false; A.qr = A.wr = 0; head.purpose(WHY[v]); if(v === 'path'){ fresh(START); } else { LP = legs(); BK = X.books(LP); A.s = LP[0].a.slice(); A.path = full(LP); A.leg = 0; } G = null; layout(true); if(v === 'loop') loopNow(); put(); bars(); words(); refHtml(); run(); setTimeout(function(){ if(!S.q && tab === v) (v === 'path' ? cue : cue2).show(); }, K.reduced() ? 0 : 350); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'hl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q && tab === 'loop' && LP) o = '<h3 class="ls-title-l">This loop now</h3>' + T.dataTable(['Step', 'Work W', 'ΔU', 'Heat Q'], LP.map(function(l, i){ return [(i + 1) + '. ' + X.NAME[l.k], X.J(X.work(l), 1), X.J(X.change(l), 1), X.J(X.heat(l), 1)]; }).concat([['Loop', X.J(BK.W, 1), '0 J', X.J(BK.W, 1)]]), 'Rounded to 1 J, so a sum can look 1 J off');
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + o + '<h3 class="ls-title-l">Signs in this course</h3><p><b>ΔU = Q − W.</b> Q is + when heat goes into the gas. W is + when the gas does work. Chemistry courses often count the work done on the gas instead; then the sign of W turns around.</p>' +
        T.dataTable(['What stays the same', 'Work', 'Heat'], [['Pressure', 'PΔV', 'ΔU + PΔV'], ['Volume', '0', 'ΔU'], ['Temperature', 'nRT ln(V₂/V₁)', 'the same as W'], ['No heat flows', '−ΔU', '0']], 'Four simple processes, ideal gas') +
        '<h3 class="ls-title-l">Around a loop</h3><p>Back at the start ΔU = 0, so net heat = net work = the area inside. Clockwise the gas does net work: an engine. Counterclockwise it needs work: a refrigerator.</p><p><b>Efficiency</b> = work / heat taken in. The limit between two temperatures is 1 − T<sub>c</sub>/T<sub>h</sub>, in kelvins.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The piston is always right under the point: both use the same volume axis. Green area is work done by the gas, red area work done on it. Where the path comes back over an area, it cancels. The paper is tinted by temperature, blue for cold and orange for hot, and so is the gas.</p><p>A flame shows heat going in, a block of ice heat coming out, a yellow jacket that no heat can flow. In a refrigerator the heat comes from the cold side and leaves to the hot side.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The gas is 0.12 mol of helium, an ideal gas with U = 3/2 nRT. The path is slow enough for one pressure everywhere in the cylinder, and there is no friction. The temperatures follow from the small axes and are not those of a real engine; a gasoline engine also runs on air and burns new fuel in each cycle. The Stirling loop is counted without the part that saves heat between its steps, so it stays below its limit. The atoms are far too few and too slow; their speed follows the square root of the temperature.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'hl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, go: false, grow: 0 }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; q.seq = p.legs ? p.legs.concat(p.other || []) : null; q.two = p.other ? p.legs.length : 0; A.u = 0; A.qr = A.wr = 0; if(p.legs){ A.s = p.legs[0].a.slice(); A.path = [A.s.slice()]; } s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; bars(); G = null; layout(true); words();
      var form = el('form', 'hl-form'), msg = el('div', 'hl-msg'), sl = el('ol', 'hl-sol'), act = el('div', 'hl-act'), ops = [], sg = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); sg.forEach(function(f){ f.classList.remove('is-no'); }); };
      if(p.num){ num = el('label', 'hl-num', '<span class="hl-lab">' + (p.num.unit === '%' ? 'Efficiency' : { work: 'Work', loop: p.ask === 'Q' ? 'Net heat' : 'Net work', table: p.col === 'Q' ? 'Heat' : 'Work', first: { U: 'Change of internal energy', Q: 'Heat', W: 'Work' }[p.ask], engine: { cold: 'Heat given off', hot: 'Heat taken in' }[p.kind] || 'Work' }[p.type]) + '</span><span class="hl-in"><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.num.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else if(p.type === 'signs') [['W', 'Work W'], ['U', 'Energy ΔU'], ['Q', 'Heat Q']].forEach(function(z){ var f = el('fieldset', 'hl-sgn'); f.appendChild(el('legend', '', z[1])); var w = el('div', 'hl-segb'); [['+', '+'], ['0', '0'], ['-', '−']].forEach(function(o){ var l = el('label', 'hl-so', '<input type="radio" name="hl-' + z[0] + '" value="' + o[0] + '" aria-label="' + { '+': 'plus', 0: 'zero', '-': 'minus' }[o[0]] + '"><span aria-hidden="true">' + o[1] + '</span>'); w.appendChild(l); }); f.appendChild(w); f.k = z[0]; form.appendChild(f); sg.push(f); });
      else { var fs = el('fieldset', 'hl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'hl-op', '<input type="radio" name="hl-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri hl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); run();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v; if(p.type === 'signs'){ var got = {}; sg.forEach(function(f){ var i = f.querySelector('input:checked'); if(i) got[f.k] = i.value; }); v = X.check(p, got); } else v = X.check(p, inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + esc(v.why[0]) + '</div>'; if(num) num.classList.add('is-no'); if(k) k.classList.add('is-no'); if(v.bad) sg.forEach(function(f){ if(f.k === v.bad[0]) f.classList.add('is-no'); });
      });
      function play(){ q.grow = 0; if(!p.legs){ if(K.reduced()){ q.grow = 1; paint(); } else run(); return; } A.u = 0; q.go = true; if(K.reduced()){ q.go = false; A.u = q.seq.length; A.path = upTo(q.seq.slice(q.two), A.u - q.two); A.s = A.path[A.path.length - 1].slice(); paint(); } else run(); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = p.num.unit === 'J' ? X.J(p.key).replace(' J', '') : M.fmt(p.key, 3); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        sg.forEach(function(f){ f.querySelectorAll('input').forEach(function(i){ i.checked = i.value === p.key[f.k]; i.disabled = true; }); f.classList.remove('is-no'); f.classList.add('is-ok'); });
        var ans = p.type === 'signs' ? ['W', 'U', 'Q'].map(function(k){ return (k === 'U' ? 'ΔU' : k) + ' ' + { '+': '+', 0: '0', '-': '−' }[p.key[k]]; }).join(', ') : p.num ? (p.num.unit === 'J' ? X.J(p.key) : M.fmt(p.key, 3) + '%') : p.options.filter(function(z){ return z.key === p.answer; })[0].t; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Correct. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); act.appendChild(btn('Play it again', 'hl-quiet', function(){ play(); seeTop(); })); if(Z.n > 1) act.appendChild(el('p', 'hl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); play(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function mode(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ A.on = false; A.stepped = false; A.qr = A.wr = 0; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'hl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) mode(v, true); } });
    s.mode('explore'); fresh(START); bars(); layout(true); put(); words(); refHtml(); paint(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); mode('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) mode('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); bars(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
window.__hl = { S: S, A: A, T2: 'loop', G: function(){ return G; }, paint: paint, books: books1, loop: function(){ return { legs: LP, b: BK, hot: hot, cold: cold }; }, at: function(o){ return [sx(o[0]), sy(o[1])]; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, setTab: function(v){ tabs.value(v); setTab(v); }, auto: function(){ var p = S.q.p; if(p.type === 'signs') ['W', 'U', 'Q'].forEach(function(k){ card.ownerDocument.querySelector('input[name="hl-' + k + '"][value="' + p.key[k] + '"]').click(); }); else if(p.num) card.ownerDocument.querySelector('.hl-num input').value = String(Math.round(p.key * 10) / 10); else card.ownerDocument.querySelector('input[name="hl-op"][value="' + p.answer + '"]').click(); } };
  });
})();
