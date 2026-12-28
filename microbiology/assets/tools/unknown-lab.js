/* Unknown Lab (microbiology/tools/unknown-lab.html): docs/tools-v2-unknown-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each result splits the list of suspects, so choose the test that splits it best.
   A result table stands over a rack, one column over each test. The student taps a test: a loop carries cells into it, it reacts
   and changes color, and the rows that cannot give this result are crossed out and leave.

   S.st is the culture on the bench: { set, pool, u: { id, res }, res: results so far, order }. A.v[t] is how far a test has reacted
   (0 to 1), A.h[id] how much of a row is still there, A.x[id] how far it is crossed out. A result enters S.st.res only when the
   reaction can be seen, so table, tubes and cause line always say the same. Model: MbiMath.unknownLab. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.unknownLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'unknown-lab', TT = X.TESTS;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(u, a, b){ return clamp((u - a) / (b - a), 0, 1); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rgb(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hex(a, b, t){ a = rgb(a); b = rgb(b); return 'rgb(' + [0, 1, 2].map(function(i){ return Math.round(mix(a[i], b[i], t)); }).join() + ')'; }
  var C = {
    light: { w0: '#E9F0F3', w1: '#D8E4EA', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', board: '#FFFFFF', edge: '#5B6B78', row: '#F4F7F9', band: '#FFF3C9', mut: '#4C5B67', b0: '#E9D3AE', b1: '#C9A570', b2: '#94703F', rk0: '#F7FAFB', rk1: '#C4CFD6', rkS: '#5B6B78', neg: '#E3E9EE', negS: '#8593A0', negT: '#26343F', bad: '#B3261E', slot: '#8593A0' },
    dark: { w0: '#1B2A33', w1: '#14212A', lab: '#F6F3EA', halo: 'rgba(12,20,26,.9)', board: '#16232C', edge: '#8FA3B1', row: '#1D2D37', band: '#4A4120', mut: '#B9C6CF', b0: '#4A3D2A', b1: '#382E1F', b2: '#201A11', rk0: '#4A5B67', rk1: '#2B3943', rkS: '#A9BAC5', neg: '#2B3B46', negS: '#6F8593', negT: '#E3EBF0', bad: '#FF9A84', slot: '#7F94A2' }
  }, P;
  var TEAL = '#17766B', BLUE = '#2F5FA8', OLIVE = '#66751A';
  function tone(o){ return o === '+' ? TEAL : o === 'S' || o === 'b' ? BLUE : o === 'a' ? OLIVE : null; } // null: the quiet one
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { rods: fresh('rods', 1886), cocci: fresh('cocci', 1928) }, tab = 'rods', S = { mode: 'explore', q: null, st: EX.rods }, G = null, dpr = 1, font = 'sans-serif', hot = '';
    function fresh(set, seed){ var u = X.unknown(M.rng(seed || 1 + Math.floor(Math.random() * 1e6)), set); return { set: set, pool: X.SETS[set].sp.map(function(q){ return q.id; }), u: u, res: {}, last: '', live: true }; }

    /* ---- the stage */
    var stage = el('div', 'ul-stage'), WHY = 'Each result shortens the list. Choose the test that splits it best';
    var head = K.head({ purpose: WHY, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What kind of unknown', big: true, value: 'rods', items: [{ value: 'rods', label: 'Gram-negative rods', short: 'Negative rods' }, { value: 'cocci', label: 'Gram-positive cocci', short: 'Positive cocci' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'ul-scene', '<svg class="ul-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ul-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'ul-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the last result says' }), why = el('div', 'ul-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    function pill(cls, icon, text, fn){ var b = el('button', 'ul-b ' + cls, K.icon(icon) + '<span>' + text + '</span>'); b.type = 'button'; b.title = text; b.setAttribute('aria-label', text); b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    var bNew = pill('is-new-u', 'again', 'New unknown', function(){ first(); EX[tab] = fresh(tab); show(EX[tab]); T.event('microbiology-tool-set', { tool: ID, what: 'new' }); });
    var bAgain = pill('is-again', 'again', 'Start over', function(){ first(); var st = S.st; st.res = {}; st.last = ''; if(S.q && S.q.touched) S.q.touched(); show(st); });
    bNew.querySelector('svg').innerHTML = '<path d="M12 5v14M5 12h14"/>';
    var taps = {}, tapN = 0;
    function makeTaps(){ // one button over each column's name and tube
      Object.keys(taps).forEach(function(t){ taps[t].el.remove(); }); taps = {};
      X.SETS[S.st.set].tests.forEach(function(t){ var k = K.tap(layer, { label: TT[t].name, box: [0, 0, 1, 1], chip: false, onClick: function(){ run(t); } }); k.el.classList.add('ul-tap'); k.el.classList.remove('is-new');
        k.el.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') heat(t); }); k.el.addEventListener('pointerleave', function(){ heat(''); }); k.el.addEventListener('focus', function(){ heat(t); }); k.el.addEventListener('blur', function(){ heat(''); }); taps[t] = k; });
      tapN = S.st.set;
    }
    function heat(t){ if(hot === t) return; hot = t; if(!raf) paint(); }
    function first(){ cue.hide(true); }

    /* ================================================================ running a test */
    var A = { v: {}, h: {}, x: {}, run: null, card: 0 }, raf = 0, last = 0, now0 = 0, seen = true, DUR = 2.5;
    function done(t){ return S.st.res[t] != null; }
    function suspects(){ return X.left(S.st.pool, S.st.res); }
    function isLive(){ return S.st.live && !(S.q && S.q.done); }
    function still(){ var q = S.q; return !!q && (!q.done && !S.st.live || q.p.way === 'mix' || q.p.type === 'next'); } // a problem never crosses out rows before it is answered
    function shown(){ return still() ? S.st.pool : suspects(); }
    function run(t){
      var st = S.st; if(!isLive()) return; first(); finishRun();
      if(done(t)){ st.last = t; if(!S.q) cause.set([{ t: X.strip(X.said(t, st.res[t])), role: 'res' }, { t: suspects().length + ' left', role: 'left' }]); say(X.strip(X.said(t, st.res[t]))); paint(); return; }
      var pool = suspects();
      if(pool.length === 1 && !S.q){ cause.set([{ t: 'Only ' + X.strip(X.sn(pool[0])) + ' is left', role: 'fit' }, { t: 'start a new unknown', role: 'left' }]); say('Only one suspect is left. Start a new unknown.'); return; }
      if(!X.usable(pool, t)){ var w = X.wait(pool, t), msg = TT[t].name + ' is only used on ' + w.on + '. Run the ' + TT[w.first].low + ' first.'; if(S.q) S.q.note(msg); else cause.set([{ t: TT[t].name + ' is only used on ' + w.on, role: 'none' }, { t: 'run the ' + TT[w.first].low + ' first', role: 'left' }]); say(msg); A.shake = { t: t, u: 0 }; if(K.reduced()) A.shake = null; go1(); return; }
      if(S.q && S.q.touched) S.q.touched(); st.last = t; A.run = { t: t, o: st.u.res[t], u: 0, before: pool, told: false }; A.v[t] = 0; T.event('microbiology-tool-set', { tool: ID, what: t });
      if(!S.q) cause.set([{ t: TT[t].name + ' test', role: 'res' }, { t: TT[t].time === 'seconds' ? 'wait a few seconds' : 'wait ' + TT[t].time, role: 'left' }]);
      if(K.reduced()){ finishRun(); snap(); paint(); if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); return; } go1();
    }
    function tell(){ // the reaction can be seen now: the result counts
      var r = A.run; if(!r || r.told) return; r.told = true; S.st.res[r.t] = r.o; A.v[r.t] = 1; var L = suspects(), parts = X.chain(r.before, r.t, r.o); if(!S.q){ cause.set(parts); say(cause.text()); } else { say(parts.map(function(q){ return q.t; }).join(', ')); if(S.q.ran) S.q.ran(r.t); }
      tour.did(L.length < r.before.length ? 'run' : 'none'); if(Object.keys(S.st.res).length > 1) tour.did('two'); words(); sync(); refLater();
    }
    function finishRun(){ if(A.run){ tell(); A.run = null; } }
    function snap(){ var L = shown(); S.st.pool.forEach(function(id){ var on = L.indexOf(id) >= 0; A.h[id] = on ? 1 : 0; A.x[id] = on ? 0 : 1; }); A.v = {}; Object.keys(S.st.res).forEach(function(t){ A.v[t] = 1; }); A.card = L.length === 1 && S.st.pool.length > 1 ? 1 : 0; A.run = null; A.shake = null; }
    function go1(){ if(K.reduced()){ snap(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, busy = false; last = t; now0 += dt;
      if(A.run){ var r = A.run; r.u += dt / DUR; A.v[r.t] = Math.max(A.v[r.t] || 0, seg(r.u, 0.3, 0.8)); if(r.u >= 0.8) tell(); if(r.u >= 1) A.run = null; busy = true; }
      if(A.shake){ A.shake.u += dt / 0.45; if(A.shake.u >= 1) A.shake = null; busy = true; }
      var L = shown(); S.st.pool.forEach(function(id){ var out = L.indexOf(id) < 0; if(out){ if(A.x[id] < 1){ A.x[id] = Math.min(1, A.x[id] + dt / 0.55); busy = true; } else if(A.h[id] > 0){ A.h[id] = Math.max(0, A.h[id] - dt / 0.45); busy = true; } } else if(A.h[id] < 1 || A.x[id] > 0){ A.h[id] = Math.min(1, A.h[id] + dt / 0.3); A.x[id] = Math.max(0, A.x[id] - dt / 0.3); busy = true; } });
      var one = L.length === 1 && !busy ? 1 : L.length === 1 ? A.card : 0; if(A.card !== one){ A.card = one ? Math.min(1, A.card + dt / 0.4) : 0; busy = true; }
      paint(); if(busy && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) go1(); }).observe(scene);

    /* ================================================================ layout */
    function mode(){ return S.q ? S.q.p.show : 'table'; }
    function showsTable(){ return mode() === 'table'; }
    function strip0(){ return showsTable() && S.st.live; }
    /* a phone on its side: the table and its tubes have to fit one short screen */
    function low(){ return window.innerWidth >= 648 && window.innerWidth < 1000 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 620, n = S.st.pool.length, m = mode(); if(low()){ scene.style.height = clamp(vh - 12, 316, 420) + 'px'; return; } if(S.q){ scene.style.height = (m === 'table' ? (ph ? 222 + n * 26 + (S.st.live ? 96 : 0) : 330 + n * 32) : m === 'rack' ? (ph ? 250 : 300) : ph ? 230 : 300) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 566 : 650, ph ? 640 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar, m: mode(), low: !nar && low() }, pad = nar || g.low ? 6 : 14, L = X.SETS[S.st.set].tests, w8 = !!(S.q && S.q.p.weights);
      if(g.m === 'table' || g.m === 'rack'){
        g.nw = g.m === 'rack' ? (nar ? 0 : 10) : nar ? (W < 340 ? 80 : 100) : g.low ? clamp(W * 0.18, 112, 150) : W < 880 ? 152 : clamp(W * 0.18, 178, 226); g.x0 = pad + g.nw; g.cw = (W - pad - (nar ? 3 : 10) - g.x0) / L.length; g.strip = nar && strip0() ? 96 : 0;
        g.flat = g.low || g.cw >= 76; g.lh = g.low ? 30 : g.flat ? 40 : nar ? 78 : 92; g.wt = w8 ? (nar ? 24 : 28) : 0; g.res = g.m === 'rack' ? 0 : nar || g.low ? 25 : 32;
        g.vh = nar ? clamp(H * 0.17, 88, 170) : g.low ? clamp(H * 0.24, 78, 100) : clamp(H * 0.27, H < 500 ? 104 : 116, H < 500 ? 104 : 210); g.rb = H - g.strip - (nar ? 13 : g.low ? 9 : S.q ? 40 : 24) - g.wt; g.vt = g.rb - g.vh; g.lt = g.vt - g.lh - (nar ? 7 : g.low ? 5 : 12);
        g.bx = pad; g.bw = W - 2 * pad; g.by = pad; g.bb = g.lt - (nar || g.low ? 5 : 9); g.head = nar || g.low ? 24 : 34; g.rowMax = (S.q ? (nar ? 34 : 46) : (nar ? 27 : 36)); g.fs = nar ? 12.5 : 15.5;
        if(S.q && !S.st.live){ var need = g.head + S.st.pool.length * g.rowMax + g.res + 10, spare = g.bb - g.by - need; if(spare > 0){ var up = Math.min(spare, Math.max(0, (nar ? 170 : 290) - g.vh)); g.vh += up; ['vt', 'lt', 'bb'].forEach(function(k){ g[k] -= up + (k === 'vt' ? 0 : Math.max(0, g.vh * 0.05 - 8)); }); g.by = Math.max(pad, g.bb - need); } }
        if(g.m === 'rack'){ g.vh = Math.min(H * 0.6, nar ? 150 : 400); g.rb = H - g.wt - (nar ? 16 : Math.max(44, (H - g.vh - g.wt - g.lh) * 0.42)); g.vt = g.rb - g.vh; g.lt = g.vt - g.lh - g.vh * 0.05 - 3; }
        g.bench = g.rb - (nar ? 14 : 26); g.dx = nar ? pad + g.nw / 2 - 3 : pad + g.nw / 2 - 4; var room = H - 14 - g.lt; g.dr = nar ? Math.min(g.nw / 2 - 4, clamp((g.rb - g.lt - 84) / 2, 26, 40)) : g.low ? 25 : clamp((room - 122) / 2, 26, 50); g.dy = nar ? g.lt + g.dr : g.lt + g.dr + 4;
      } else { g.bench = H * 0.74; }
      G = g; scene.classList.toggle('is-ic', nar || g.low); if(tapN !== S.st.set) makeTaps(); sync(); paint();
    }
    function colX(i){ return G.x0 + G.cw * (i + 0.5); }
    function sync(){
      if(!G) return; var tb = G.m === 'table', on = tb && isLive(), pool = suspects(), L = X.SETS[S.st.set].tests;
      L.forEach(function(t, i){ var k = taps[t]; if(!k) return; k.el.hidden = !on; if(!on) return; k.place([G.x0 + G.cw * i, G.lt - 3, G.cw, G.rb - G.lt + 6]); k.el.setAttribute('aria-label', TT[t].name + (done(t) ? ', done: ' + TT[t].out[S.st.res[t]] : X.usable(pool, t) ? ', not run yet. Run it.' : ', not used on all suspects yet')); });
      bNew.hidden = !!S.q; bAgain.hidden = !(tb && S.st.live) || !!(S.q && S.q.done); bAgain.disabled = !Object.keys(S.st.res).length; bNew.classList.toggle('is-main', pool.length === 1);
      if(G.nar){ bNew.style.left = '7px'; bAgain.style.left = bNew.hidden ? G.dx - 22 + 'px' : '56px'; bNew.style.top = bAgain.style.top = G.rb - 45 + 'px'; bNew.style.width = bAgain.style.width = ''; if(G.nw < 90){ bNew.style.width = bAgain.style.width = '39px'; if(!bNew.hidden){ bNew.style.left = '4px'; bAgain.style.left = '45px'; } } }
      else if(G.low){ bNew.style.left = G.dx - 47 + 'px'; bAgain.style.left = G.dx + (bNew.hidden ? -22 : 3) + 'px'; bNew.style.top = bAgain.style.top = G.rb - 41 + 'px'; bNew.style.width = bAgain.style.width = ''; }
      else { var w = Math.min(158, G.nw - 6), x = 12 + (G.nw - 4 - w) / 2; [bNew, bAgain].forEach(function(b){ b.style.left = x + 'px'; b.style.width = w + 'px'; }); bNew.style.top = G.H - 102 + 'px'; bAgain.style.top = G.H - 54 + 'px'; }
      if(cue.active()) cue.place();
    }

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.i ? 'italic ' : '') + (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, sz, w, i){ c.font = (i ? 'italic ' : '') + (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, sz, w, max, i){ while(sz > 9 && wid(c, t, sz, w, i) > max) sz -= 0.5; return sz; }
    function room(c){ var W = G.W, H = G.H, g = c.createLinearGradient(0, 0, 0, G.bench); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, W, G.bench + 2); g = c.createLinearGradient(0, G.bench, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, G.bench, W, H - G.bench); c.fillStyle = P.b2; c.globalAlpha = 0.55; c.fillRect(0, G.bench, W, 2); c.lineWidth = 1; c.strokeStyle = P.b2; var r = M.rng(4); for(var i = 0; i < 7; i++){ c.globalAlpha = 0.1 + r() * 0.1; var y = G.bench + 8 + r() * (H - G.bench - 10); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 12, W * 0.6, y + (r() - 0.5) * 12, W, y); c.stroke(); } c.globalAlpha = 1; }

    /* ---- one result as a small tile; two letters: split, with a v */
    function tile(c, x, y, w, h, k, o){ o = o || {}; var r = Math.min(7, h / 3); if(!k){ c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fillStyle = P.negS; c.fill(); return; }
      c.save(); rr(c, x - w / 2, y - h / 2, w, h, r); c.clip(); var a = tone(k.charAt(0)) || P.neg, b = k.length > 1 ? tone(k.charAt(1)) || P.neg : a; if(k.length > 1 && k === 'ag'){ a = OLIVE; b = P.neg; }
      c.fillStyle = a; c.fillRect(x - w / 2, y - h / 2, w, h); if(b !== a){ c.beginPath(); c.moveTo(x + w / 2, y - h / 2); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x - w / 2, y + h / 2); c.closePath(); c.fillStyle = b; c.fill(); } c.restore();
      rr(c, x - w / 2 + 0.5, y - h / 2 + 0.5, w - 1, h - 1, r); c.lineWidth = 1; c.strokeStyle = tone(k.charAt(0)) && k.length < 2 ? tone(k) : P.negS; c.stroke(); var sz = Math.min(h * 0.86, G.nar ? 15 : 18);
      if(k.length > 1){ var q = Math.min(h * 0.42, w * 0.42, 9.5); c.beginPath(); c.arc(x, y, q, 0, 7); c.fillStyle = '#FFF6D6'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#6B5510'; c.stroke(); txt(c, x, y, 'v', { s: q * 1.7, w: 900, fg: '#3E3108' }); }
      else txt(c, x, y + (k === '+' || k === '-' ? 0.5 : 1), X.SYM[k], { s: sz, w: 900, fg: tone(k) ? '#FFFFFF' : P.negT }); }

    /* ---- the table: the suspects left at its foot, right over the rack */
    function board(c){
      var st = S.st, L = X.SETS[st.set].tests, x = G.bx, w = G.bw, y0 = G.by, y1 = G.bb, nar = G.nar, pool = st.pool, susp = shown(), nS = susp.length, i;
      c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.fillStyle = P.board; rr(c, x, y0, w, y1 - y0, nar ? 11 : 16); c.fill(); c.restore(); rr(c, x, y0, w, y1 - y0, nar ? 11 : 16); c.lineWidth = 1.6; c.strokeStyle = P.edge; c.stroke();
      // the column in use, from its tube up through the table
      var act = A.run ? A.run.t : hot && taps[hot] && !taps[hot].el.hidden ? hot : (S.q && S.q.p.type === 'rule' ? S.q.p.t : ''), ai = L.indexOf(act), sum = 0; pool.forEach(function(id){ sum += A.h[id]; });
      var footY = y1 - G.res - 3, area = footY - y0 - G.head, rh = Math.min(G.rowMax, area / Math.max(sum, 1)), y = footY - rh * sum, top = y; G.rh = rh; G.rowY = {};
      if(ai >= 0){ c.fillStyle = P.band; rr(c, G.x0 + G.cw * ai + 1, top - 2, G.cw - 2, y1 - top, 6); c.fill(); }
      pool.forEach(function(id, n){
        var h = A.h[id] * rh, sp = X.sp(id), cy = y + h / 2, xo = A.x[id]; if(h < 2) return; G.rowY[id] = cy; c.save(); c.beginPath(); c.rect(x + 1, y, w - 2, h); c.clip(); c.globalAlpha = Math.min(1, A.h[id] * 1.3) * (xo >= 1 ? 0.75 : 1);
        if(n % 2 === 0){ c.fillStyle = P.row; c.globalAlpha *= ai >= 0 ? 0.55 : 1; c.fillRect(x + 5, y, w - 10, h); c.globalAlpha = Math.min(1, A.h[id] * 1.3) * (xo >= 1 ? 0.75 : 1); }
        var nm = nar || G.nw < 170 ? short(sp) : sp.n, it = id !== 'vir', fs = fit(c, nm, Math.min(G.fs, rh * 0.72), 800, G.nw - (nar ? 6 : 14), it); txt(c, x + (nar ? 6 : 13), cy + 0.5, nm, { al: 'left', s: fs, w: 800, i: it });
        L.forEach(function(t, j){ var res = st.res[t], bad = res != null && !X.can(id, t, res), tw = Math.min(G.cw - (nar ? 5 : 16), nar ? 30 : 56), th = Math.min(rh - (nar || rh < 24 ? 3.5 : 6), 30); if(res != null && !bad && sp.r[t]) c.globalAlpha *= 1; tile(c, colX(j), cy, tw, th, sp.r[t]); if(bad && xo > 0){ rr(c, colX(j) - tw / 2 - 2, cy - th / 2 - 1.5, tw + 4, th + 3, 8); c.lineWidth = 3; c.strokeStyle = P.bad; c.stroke(); } });
        if(xo > 0){ c.globalAlpha = 1; c.strokeStyle = P.bad; c.lineWidth = nar ? 2 : 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 5, cy); c.lineTo(x + 5 + (w - 12) * ease(xo), cy); c.stroke(); }
        c.restore(); y += h; });
      // the head: how many are left, and who has gone
      var left0 = showLeft(), t0 = left0 ? (nS === 1 ? '1 suspect left' : nS + ' suspects' + (nS < pool.length ? ' left' : '')) : pool.length + ' suspects', hy = y0 + G.head / 2 + 1; txt(c, x + (nar ? 8 : 14), hy, t0, { al: 'left', s: nar ? 13.5 : 17, w: 900 });
      var key = 'strains differ', kw = wid(c, key, nar ? 12 : 13.5, 700), kx = x + w - (nar ? 8 : 14) - kw, kt = Math.min(nar ? 22 : 30, 30); if(pool.some(function(id){ return L.some(function(t){ return X.varies(id, t); }); })){ txt(c, kx, hy, key, { al: 'left', s: nar ? 12 : 13.5, w: 700, fg: P.mut }); tile(c, kx - kt / 2 - 6, hy, kt, nar ? 16 : 20, '+-'); }
      var free = top - (y0 + G.head), gone = left0 ? pool.filter(function(id){ return A.h[id] <= 0.02; }) : []; if(A.card > 0 && free > 74) card(c, x, y0 + G.head, w, free, susp[0]); else if(gone.length && free > 15) wrap(c, x + (nar ? 8 : 14), y0 + G.head + (nar ? 8 : 10), w - 24, free, gone);
      // the unknown's own row
      c.fillStyle = P.edge; c.fillRect(x + 6, footY, w - 12, 1.6); var ry = footY + 2 + G.res / 2; txt(c, x + (nar ? 6 : 13), ry, nar ? 'Your unknown' : S.q && S.q.p.way === 'mix' ? 'The mixed culture' : 'Your unknown', { al: 'left', s: fit(c, 'Your unknown', nar ? 12.5 : 15.5, 900, G.nw - 10), w: 900 });
      L.forEach(function(t, j){ var tw = Math.min(G.cw - (nar ? 4 : 12), nar ? 31 : 60), th = G.res - (nar ? 5 : 7), X0 = colX(j), res = st.res[t], pop = A.run && A.run.t === t ? 1 + 0.35 * Math.sin(Math.PI * seg(A.run.u, 0.8, 1)) : 1; if(res != null && !(S.q && S.q.hidden && S.q.hidden())){ tile(c, X0, ry, tw * pop, th * pop, res); return; }
        if(res != null && !S.q.p.hide){ rr(c, X0 - tw / 2, ry - th / 2, tw, th, 7); c.fillStyle = '#FFF6D6'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#6B5510'; c.stroke(); txt(c, X0, ry + 1, '?', { s: nar ? 14 : 17, w: 900, fg: '#3E3108' }); return; }
        rr(c, X0 - tw / 2, ry - th / 2, tw, th, 7); c.setLineDash([4, 3]); c.lineWidth = 1.5; c.strokeStyle = P.slot; c.stroke(); c.setLineDash([]); if(res == null && !S.q && nS > 1) splitBar(c, X0, ry, tw - 8, nar ? 6 : 9, susp, t); });
    }
    function showLeft(){ return !S.q || S.st.live || S.q.done; }
    function short(sp){ return sp.set === 'cocci' && !/^V|^E/.test(sp.n) ? (sp.n.charAt(2) === 'a' ? 'Staph. ' : 'Strep. ') + (sp.id === 'sap' ? 'saproph.' : sp.id === 'epi' ? 'epiderm.' : sp.id === 'pne' ? 'pneum.' : sp.n.split(' ')[1]) : sp.s; }
    /* before a test is run its empty slot shows how the list would split: may give +, varies, gives - */
    function splitBar(c, x, y, w, h, pool, t){ if(!X.usable(pool, t)) return; var O = X.outs(t), n = pool.length, x0 = x - w / 2, parts = []; O.forEach(function(o){ parts.push([pool.filter(function(id){ return X.sp(id).r[t] === o; }).length, tone(o) || (dark() ? '#8FA3B1' : '#A9B6C0')]); }); parts.splice(1, 0, [pool.filter(function(id){ return X.varies(id, t); }).length, '#E8C24A']); c.save(); rr(c, x0, y - h / 2, w, h, h / 2); c.clip(); parts.forEach(function(p){ var q = w * p[0] / n; c.fillStyle = p[1]; c.fillRect(x0, y - h / 2, q, h); x0 += q; }); c.restore(); }
    function wrap(c, x, y, w, h, ids){ var fs = G.nar ? 12 : 14, lx = x, lh = fs + 6, ly = y, lab = 'Ruled out: '; lx += txt(c, lx, ly, lab, { al: 'left', s: fs, w: 800, fg: P.mut }) + 4; ids.forEach(function(id, i){ var t = short(X.sp(id)), tw = wid(c, t, fs, 700, id !== 'vir'); if(lx + tw > x + w){ lx = x; ly += lh; } if(ly > y + h - 8) return; txt(c, lx, ly, t, { al: 'left', s: fs, w: 700, i: id !== 'vir', fg: P.mut }); c.strokeStyle = P.bad; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lx - 1, ly + 0.5); c.lineTo(lx + tw + 1, ly + 0.5); c.stroke(); lx += tw + (G.nar ? 9 : 13); }); }
    function card(c, x, y, w, h, id){ // the one that is left, through the microscope
      var sp = X.sp(id), R = Math.min(h * 0.44, G.nar ? 58 : 104), tw = G.nar ? w - 2 * R - 40 : Math.min(480, w - 2 * R - 60), x0 = G.nar ? x + 14 + R : x + (w - 2 * R - tw - 24) / 2 + R, cy = y + h / 2 - 2; c.save(); c.globalAlpha = ease(A.card); field(c, x0, cy, R, sp);
      var tx = x0 + R + (G.nar ? 14 : 24), k = Object.keys(S.st.res).length, a = S.q && !S.q.done ? 'The only one left' : 'It is'; var fs = fit(c, sp.n, G.nar ? 18 : 30, 900, tw, id !== 'vir'); txt(c, tx, cy - fs * 1.15, a, { al: 'left', s: G.nar ? 13 : 16, w: 800, fg: P.mut }); txt(c, tx, cy, sp.n, { al: 'left', s: fs, w: 900, i: id !== 'vir' });
      var s2 = 'fits ' + (k === 1 ? 'the result' : k === 2 ? 'both results' : 'all ' + k + ' results') + ' · ' + sp.w, z = G.nar ? 12.5 : 16; if(wid(c, s2, z, 700) > tw){ var ps = s2.split(' · '); txt(c, tx, cy + fs * 1.0, ps[0], { al: 'left', s: z, w: 700 }); txt(c, tx, cy + fs * 1.0 + z + 5, ps[1], { al: 'left', s: fit(c, ps[1], z, 700, tw), w: 700 }); } else txt(c, tx, cy + fs * 1.1, s2, { al: 'left', s: z, w: 700 }); c.restore(); }
    function field(c, x, y, R, sp){
      var g, r = M.rng(sp.n.length * 7 + 3), pos = sp.g === 'pos', col = pos ? '#5B2A86' : '#E77F9F', ln = pos ? '#2C1145' : '#A33A60', u = R * 0.11, put = [], n = sp.shape === 'cluster' ? 4 : sp.shape === 'chain' ? 4 : sp.shape === 'pair' ? 9 : 15, sz = sp.shape === 'cluster' ? 0.34 : sp.shape === 'chain' ? 0.36 : 0.19;
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); g = c.createRadialGradient(x, y, R * 0.2, x, y, R); g.addColorStop(0, '#FFFEF9'); g.addColorStop(1, '#ECEBDD'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      for(var i = 0, k = 0; i < n && k < 600; k++){ var a = r() * 6.283, d = Math.sqrt(r()) * 0.86, px = Math.cos(a) * d, py = Math.sin(a) * d; if(!put.every(function(q){ return Math.hypot(q[0] - px, q[1] - py) > sz * (k > 400 ? 1.4 : 1.9); })) continue; put.push([px, py]); i++; c.save(); c.translate(x + px * R, y + py * R); c.rotate(r() * 6.28); c.fillStyle = col; c.strokeStyle = ln; c.lineWidth = 1.2;
        var L = sp.shape === 'cluster' ? [[0, 0], [1, 0], [0.5, 0.87], [-0.5, 0.87], [-1, 0], [-0.5, -0.87], [0.5, -0.87]] : sp.shape === 'chain' ? [[-2, 0.2], [-1.05, -0.05], [-0.1, 0.05], [0.8, 0.3], [1.65, 0.75]] : sp.shape === 'pair' ? [[-0.48, 0], [0.48, 0]] : [[0, 0]];
        L.forEach(function(p){ if(sp.shape === 'rod') rr(c, -u * 1.35, -u * 0.55, u * 2.7, u * 1.1, u * 0.55); else { c.beginPath(); c.arc(p[0] * u, p[1] * u, u * 0.52, 0, 7); } c.fill(); c.stroke(); }); c.restore(); }
      c.restore(); c.beginPath(); c.arc(x, y, R - 1, 0, 7); c.lineWidth = G.nar ? 5 : 8; g = c.createLinearGradient(x - R, y - R, x + R, y + R); g.addColorStop(0, '#8D9AA3'); g.addColorStop(0.4, '#33414B'); g.addColorStop(1, '#151E25'); c.strokeStyle = g; c.stroke(); }

    /* ================================================================ the tests themselves: drawn in a box w by h, its top middle at x, y */
    function glass(c, x, y, w, h){ // the outline and shine of a tube
      c.beginPath(); c.moveTo(x - w / 2, y + 2); c.lineTo(x - w / 2, y + h - w / 2); c.arc(x, y + h - w / 2, w / 2, Math.PI, 0, true); c.lineTo(x + w / 2, y + 2); }
    function tube(c, x, y, w, h, paint1, cap1){
      c.save(); glass(c, x, y, w, h); c.closePath(); c.fillStyle = dark() ? 'rgba(225,240,247,.22)' : 'rgba(255,255,255,.62)'; c.fill(); c.clip(); paint1(); c.restore();
      c.save(); glass(c, x, y, w, h); c.lineWidth = Math.max(1.3, w * 0.045); c.strokeStyle = dark() ? '#C9DAE3' : '#5E7685'; c.stroke(); c.lineWidth = Math.max(1.5, w * 0.1); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - w * 0.3, y + h * 0.2); c.lineTo(x - w * 0.3, y + h * 0.8); c.stroke();
      if(cap1 !== false){ rr(c, x - w * 0.6, y - h * 0.045, w * 1.2, h * 0.13, 3); var g = c.createLinearGradient(x - w * 0.6, 0, x + w * 0.6, 0); g.addColorStop(0, '#33424E'); g.addColorStop(0.35, '#7B8D9A'); g.addColorStop(1, '#2A3741'); c.fillStyle = g; c.fill(); } c.restore(); }
    function liquid(c, x, w, y, y1, col){ var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); c.fillStyle = col; c.fillRect(x - w / 2, y, w, y1 - y); g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(0.3, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.24)'); c.fillStyle = g; c.fillRect(x - w / 2, y, w, y1 - y); c.beginPath(); c.ellipse(x, y, w / 2, w * 0.1, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
    function cloud(c, x, w, y, y1, u){ if(u <= 0) return; var r = M.rng(8), i; for(i = 0; i < 22; i++){ var px = x + (r() - 0.5) * w, py = mix(y + 4, y1 - w * 0.2, r()); c.beginPath(); c.arc(px, py, w * (0.1 + r() * 0.12), 0, 7); c.fillStyle = 'rgba(255,255,255,' + 0.11 * u + ')'; c.fill(); } }
    var KIND = {
      broth: function(c, x, y, w, h, u, o){ // lactose: phenol red, with a small tube upside down that catches gas
        var t0 = y + h * 0.36, on = o === '+'; tube(c, x, y, w, h, function(){ liquid(c, x, w, t0, y + h, hex('#D3304A', on ? '#F6CB1E' : '#D3304A', ease(seg(u, 0.15, 0.8)))); cloud(c, x, w, t0, y + h, u);
          var iw = w * 0.4, it = y + h * 0.56, ib = y + h * 0.93, gas = on ? ease(seg(u, 0.35, 1)) * h * 0.16 : 0; c.beginPath(); c.moveTo(x - iw / 2, ib); c.lineTo(x - iw / 2, it + iw / 2); c.arc(x, it + iw / 2, iw / 2, Math.PI, 0); c.lineTo(x + iw / 2, ib); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); if(gas > 1){ c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(x - iw / 2, it, iw, gas); c.restore(); } c.lineWidth = 1.6; c.strokeStyle = 'rgba(40,30,30,.65)'; c.stroke();
          if(on && u > 0.2 && u < 1) for(var i = 0; i < 6; i++){ var q = (now0 * 0.9 + i / 6) % 1; c.beginPath(); c.arc(x + Math.sin(i * 9) * iw * 0.3, mix(ib, it + gas, q), Math.max(1, w * 0.045), 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); } }); },
      layer: function(c, x, y, w, h, u, o){ var t0 = y + h * 0.42, lh = h * 0.13 * ease(seg(u, 0.45, 0.62)), k = ease(seg(u, 0.62, 1)); tube(c, x, y, w, h, function(){ liquid(c, x, w, t0, y + h, '#EBDCA4'); cloud(c, x, w, t0, y + h, seg(u, 0, 0.5)); if(lh > 1) liquid(c, x, w, t0 - lh, t0, hex('#F0D155', o === '+' ? '#C5122E' : '#F0D155', k)); });
        if(u > 0.38 && u < 0.6) drops(c, x, y, h, t0 - lh, '#E9C94A'); },
      even: function(c, x, y, w, h, u, o, t){ var t0 = y + h * 0.42, k = ease(seg(u, 0.5, 1)), to = t === 'mr' ? (o === '+' ? '#D42A2A' : '#F3C82F') : (o === '+' ? '#C2324E' : '#EBDDA8'); tube(c, x, y, w, h, function(){ liquid(c, x, w, t0, y + h, hex('#EBDCA4', to, k)); cloud(c, x, w, t0, y + h, seg(u, 0, 0.5)); if(k > 0 && k < 1){ var g = c.createLinearGradient(0, t0, 0, y + h); g.addColorStop(0, to); g.addColorStop(clamp(k, 0.02, 0.98), to); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.8 * (1 - k); c.fillStyle = g; c.fillRect(x - w / 2, t0, w, y + h - t0); c.globalAlpha = 1; } });
        if(u > 0.38 && u < 0.6) drops(c, x, y, h, t0, t === 'mr' ? '#C93A3A' : '#8A6A3A'); },
      slant: function(c, x, y, w, h, u, o, t){ var Q = { cit: ['#3E8E4C', '#1E5AC2'], ure: ['#F2A544', '#EC3D8F'], bil: ['#CDB277', '#15100C'] }[t], k = o === '+' ? ease(seg(u, 0.2, 1)) : 0, a = [x + w / 2, y + h * 0.26], b = [x - w / 2, y + h * 0.62];
        tube(c, x, y, w, h, function(){ c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0], y + h); c.lineTo(b[0], y + h); c.lineTo(b[0], b[1]); c.closePath(); c.save(); c.clip(); c.fillStyle = Q[0]; c.fillRect(x - w / 2, y, w, h); if(k > 0){ var g = c.createLinearGradient(x - w * 0.2, y + h * 0.3, x + w * 0.1, y + h); g.addColorStop(0, Q[1]); g.addColorStop(clamp(k * 0.98, 0.01, 0.98), Q[1]); g.addColorStop(1, k >= 1 ? Q[1] : hex(Q[0], Q[1], k * 0.6)); c.globalAlpha = Math.min(1, k * 2.2); c.fillStyle = g; c.fillRect(x - w / 2, y, w, h); c.globalAlpha = 1; } var s2 = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); s2.addColorStop(0, 'rgba(255,255,255,.2)'); s2.addColorStop(1, 'rgba(0,0,0,.24)'); c.fillStyle = s2; c.fillRect(x - w / 2, y, w, h); c.restore();
          c.lineWidth = Math.max(1.5, w * 0.07); c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); var gr = (o === '-' && t !== 'ure' ? 0 : 1) * seg(u, 0.1, 0.7); if(gr > 0){ c.lineWidth = Math.max(2, w * 0.09); c.strokeStyle = 'rgba(247,240,222,.95)'; c.beginPath(); for(var i = 0; i <= 10; i++){ var f = 0.12 + 0.76 * gr * i / 10; c.lineTo(mix(b[0], a[0], f) + (i % 2 ? w * 0.06 : -w * 0.06), mix(b[1], a[1], f)); } c.stroke(); } }); },
      stab: function(c, x, y, w, h, u, o, t){ var t0 = y + h * 0.3, on = o === '+', k = ease(seg(u, 0.15, 1)), y1 = y + h * 0.9; tube(c, x, y, w, h, function(){ liquid(c, x, w, t0, y + h, t === 'h2s' ? '#E3C88C' : '#EFE5C6');
          if(t === 'h2s'){ if(on && k > 0){ c.save(); var g = c.createRadialGradient(x, y + h * 0.68, 1, x, y + h * 0.68, h * 0.36 * k + 1); g.addColorStop(0, '#0E0C0A'); g.addColorStop(0.72, '#14110E'); g.addColorStop(1, 'rgba(20,17,14,0)'); c.fillStyle = g; c.fillRect(x - w / 2, t0 + h * 0.06, w, h); c.restore(); } line(on ? '#0E0C0A' : '#FBF5E2'); }
          else { if(on && k > 0){ var hw = w * 0.5 * k, g2 = c.createLinearGradient(x - hw, 0, x + hw, 0); g2.addColorStop(0, 'rgba(206,52,70,' + 0.4 * k + ')'); g2.addColorStop(0.5, 'rgba(206,52,70,.85)'); g2.addColorStop(1, 'rgba(206,52,70,' + 0.4 * k + ')'); c.fillStyle = g2; c.fillRect(x - hw, t0 + 1, hw * 2, h); } line('#B31F38'); }
          function line(col){ var e = seg(u, 0, 0.25); if(!e) return; c.lineWidth = Math.max(1.8, w * 0.09); c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); c.moveTo(x, t0 + 2); c.lineTo(x, mix(t0 + 2, y1 - w * 0.1, e)); c.stroke(); } }); },
      strip: function(c, x, y, w, h, u, o){ var pw = Math.min(w * 1.5, h * 0.62), ph = Math.min(h * 0.78, pw * 1.5), y0 = y + h - ph - 2, k = o === '+' ? ease(seg(u, 0.35, 0.9)) : 0; c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = '#FCFBF5'; rr(c, x - pw / 2, y0, pw, ph, 4); c.fill(); c.restore(); c.lineWidth = 1.2; c.strokeStyle = '#8B8672'; rr(c, x - pw / 2, y0, pw, ph, 4); c.stroke(); c.beginPath(); c.arc(x, y0 + ph * 0.5, pw * 0.34, 0, 7); c.fillStyle = '#EEEBDC'; c.fill(); c.strokeStyle = '#A8A28B'; c.stroke();
        var e = seg(u, 0, 0.3); if(e){ c.lineCap = 'round'; c.lineWidth = pw * 0.2; c.strokeStyle = hex('#E6DDBE', '#33135E', k); c.beginPath(); c.moveTo(x - pw * 0.17, y0 + ph * 0.55); c.quadraticCurveTo(x, y0 + ph * 0.42, x - pw * 0.17 + pw * 0.34 * e, y0 + ph * 0.5); c.stroke(); } },
      slide: function(c, x, y, w, h, u, o){ var pw = Math.min(w * 1.7, h * 0.7), ph = pw * 0.62, y0 = y + h * 0.62, k = seg(u, 0.35, 1), i, r = M.rng(3); c.beginPath(); c.ellipse(x, y0 + ph * 0.72, pw * 0.5, ph * 0.12, 0, 0, 7); c.fillStyle = 'rgba(8,24,40,.18)'; c.fill(); c.beginPath(); c.moveTo(x - pw * 0.42, y0); c.lineTo(x + pw * 0.42, y0); c.lineTo(x + pw * 0.52, y0 + ph * 0.66); c.lineTo(x - pw * 0.52, y0 + ph * 0.66); c.closePath(); c.fillStyle = '#2C3E49'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = dark() ? '#C9DAE3' : '#5E7685'; c.stroke();
        c.beginPath(); c.moveTo(x - pw * 0.36, y0 + ph * 0.13); c.lineTo(x + pw * 0.36, y0 + ph * 0.13); c.lineTo(x + pw * 0.41, y0 + ph * 0.54); c.lineTo(x - pw * 0.41, y0 + ph * 0.54); c.closePath(); c.fillStyle = 'rgba(214,236,245,.5)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#DDEFF6'; c.stroke(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - pw * 0.42, y0, pw * 0.13, ph); c.restore(); // a glass slide on a dark tile
        c.beginPath(); c.ellipse(x, y0 + ph * 0.34, pw * 0.27, ph * 0.21, 0, 0, 7); c.fillStyle = 'rgba(190,225,240,.85)'; if(u > 0.05) c.fill(); if(o === '+' && k > 0){ for(i = 0; i < 26 * k; i++){ var a = r() * 6.28, d = Math.sqrt(r()), up = k < 1 ? ((now0 * 1.4 + r()) % 1) : r() * 0.6; c.beginPath(); c.arc(x + Math.cos(a) * d * pw * 0.25, y0 + ph * 0.32 + Math.sin(a) * d * ph * 0.17 - up * h * 0.24 * (1 - d * 0.6), pw * (0.02 + r() * 0.035), 0, 7); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.lineWidth = 0.9; c.strokeStyle = '#3E7F9C'; c.stroke(); } } },
      tilt: function(c, x, y, w, h, u, o){ var k = ease(seg(u, 0.55, 1)), a = -k * 0.95, th = Math.min(h * 0.74, 200), cy = y + h * 0.58, on = o === '+'; c.save(); c.translate(x, cy); c.rotate(a); var x0 = 0, y0 = -th / 2, top = y0 + th * 0.5; tube(c, x0, y0, w * 0.92, th, function(){ var ww = w * 0.92, col = '#E7C97F'; if(on && k > 0.01){ liquid(c, 0, ww, top, y0 + th, hex(col, '#DDB45F', k)); c.lineWidth = Math.max(1.5, w * 0.06); c.strokeStyle = '#9A7223'; c.beginPath(); c.moveTo(-ww / 2, top); c.lineTo(ww / 2, top); c.stroke(); } else { var dx = Math.tan(-a) * ww / 2; c.beginPath(); c.moveTo(-ww / 2, top + dx); c.lineTo(ww / 2, top - dx); c.lineTo(ww / 2, y0 + th); c.lineTo(-ww / 2, y0 + th); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(-ww / 2, top + dx); c.lineTo(ww / 2, top - dx); c.stroke(); } }); c.restore(); },
      plate: function(c, x, y, w, h, u, o, t){ // a dish that leans on the rack
        var R = Math.min(h * 0.46, w), cy = y + h - R - 2, k = ease(seg(u, 0.2, 1)), base = { blo: '#A31621', bac: '#A31621', opt: '#A31621', man: '#D8405A', nov: '#EADDB4' }[t], i, r = M.rng(6), g;
        c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.beginPath(); c.arc(x, cy, R, 0, 7); c.fillStyle = dark() ? '#B9CBD5' : '#EAF3F7'; c.fill(); c.restore(); c.lineWidth = Math.max(1.2, R * 0.035); c.strokeStyle = '#5E7685'; c.beginPath(); c.arc(x, cy, R, 0, 7); c.stroke();
        c.save(); c.beginPath(); c.arc(x, cy, R * 0.9, 0, 7); c.clip(); c.fillStyle = t === 'man' && o === '+' ? hex(base, '#F6CE2C', k) : base; c.fillRect(x - R, cy - R, 2 * R, 2 * R);
        if(t === 'man' || t === 'blo'){ var L = [[-0.42, -0.3], [0.1, -0.5], [0.46, -0.12], [-0.1, 0.02], [-0.5, 0.3], [0.32, 0.42], [-0.05, 0.58]]; if(t === 'blo' && o !== 'g') L.forEach(function(p){ c.beginPath(); c.arc(x + p[0] * R, cy + p[1] * R, R * 0.26 * k, 0, 7); c.fillStyle = o === 'b' ? '#F3CFAE' : '#7E8A2B'; c.fill(); }); L.forEach(function(p){ c.beginPath(); c.arc(x + p[0] * R, cy + p[1] * R, Math.max(1.2, R * 0.095 * seg(u, 0.05, 0.5)), 0, 7); if(u > 0.05){ c.fillStyle = '#FBF6E6'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(80,60,30,.6)'; c.stroke(); } }); }
        else { var lawn = t === 'nov' ? '#FFFDF3' : t === 'bac' ? '#EFC3A0' : '#7E8A2B', z = o === 'S' ? 0.52 : 0; if(k > 0){ c.globalAlpha = k * (t === 'nov' ? 0.95 : 0.92); c.fillStyle = lawn; c.beginPath(); c.arc(x, cy, R, 0, 6.2832); if(z){ c.moveTo(x + R * z, cy); c.arc(x, cy, R * z, 0, 6.2832, true); } c.fill('evenodd'); for(i = 0; i < 46; i++){ var a = r() * 6.28, d = mix(z ? z + 0.05 : 0.2, 0.88, Math.sqrt(r())); c.beginPath(); c.arc(x + Math.cos(a) * d * R, cy + Math.sin(a) * d * R, Math.max(0.7, R * 0.03), 0, 7); c.fillStyle = t === 'nov' ? '#CDBE8B' : '#FBF6E6'; c.fill(); } c.globalAlpha = 1; }
          c.beginPath(); c.arc(x, cy, R * 0.19, 0, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#4D5A64'; c.stroke(); if(R > 26) txt(c, x, cy + 0.5, { nov: 'N', bac: 'B', opt: 'O' }[t], { s: R * 0.24, w: 900, fg: '#1F2B34' }); }
        g = c.createLinearGradient(x - R, cy - R, x + R, cy + R); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = g; c.fillRect(x - R, cy - R, 2 * R, 2 * R); c.restore(); }
    };
    function drops(c, x, y, h, to, col){ for(var i = 0; i < 2; i++){ var q = (now0 * 2.4 + i * 0.5) % 1, yy = mix(y + h * 0.12, to, q); c.beginPath(); c.arc(x, yy, Math.max(1.6, h * 0.016), 0, 7); c.fillStyle = col; c.fill(); } }
    function vessel(c, t, x, y, w, h, u, o){ var k = TT[t].kind, tw = k === 'plate' ? w * 0.46 : k === 'tilt' ? Math.min(w * 0.42, h * 0.24) : k === 'slide' || k === 'strip' ? Math.min(w * 0.55, h * 0.5) : Math.min(w * 0.6, h * 0.3); KIND[k](c, x, y, tw, h, u, o, t); }

    /* ---- the rack, its names, the culture, the loop */
    function rack(c){
      var L = X.SETS[S.st.set].tests, nar = G.nar, x0 = G.x0 - (nar ? 1 : 6), x1 = G.x0 + G.cw * L.length + (nar ? 1 : 6), pool = suspects(), hide = S.q && S.q.p.hide && !S.q.done, g, rh = nar ? 9 : 14;
      // names stand on the back rail
      g = c.createLinearGradient(0, G.lt, 0, G.lt + G.lh); g.addColorStop(0, P.rk0); g.addColorStop(1, P.rk1); rr(c, x0, G.lt, x1 - x0, G.lh, nar ? 6 : 9); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.rkS; c.stroke();
      c.fillStyle = P.rk1; c.strokeStyle = P.rkS; [x0 + 1, x1 - (nar ? 5 : 9)].forEach(function(x){ c.beginPath(); c.rect(x, G.lt + G.lh, nar ? 4 : 8, G.rb - G.lt - G.lh + 2); c.fill(); c.stroke(); });
      L.forEach(function(t, i){ var x = colX(i), on = S.q && /name|rule/.test(S.q.p.type) ? done(t) : X.usable(pool, t) || done(t) || !isLive(), lit = hot === t || A.run && A.run.t === t, sh = A.shake && A.shake.t === t ? Math.sin(A.shake.u * 25) * 4 * (1 - A.shake.u) : 0; if(lit && isLive()){ rr(c, x - G.cw / 2 + 1, G.lt - 3, G.cw - 2, G.rb - G.lt + 6, 9); c.fillStyle = P.band; c.fill(); c.lineWidth = 2; c.strokeStyle = P.lab; c.stroke(); }
        c.globalAlpha = on ? 1 : 0.62; label(c, t, x + sh, on); c.globalAlpha = on ? 1 : 0.42; vessel(c, t, x + sh, G.vt, G.cw, G.vh, hide ? 0 : A.v[t] || 0, hide ? null : A.run && A.run.t === t ? A.run.o : S.st.res[t]); c.globalAlpha = 1; });
      g = c.createLinearGradient(0, G.rb - rh, 0, G.rb + 4); g.addColorStop(0, P.rk0); g.addColorStop(1, P.rk1); rr(c, x0, G.rb - rh * 0.55, x1 - x0, rh, 3); c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = P.rkS; c.stroke();
      if(G.wt){ var gi = S.q.p.group; [0, 1, 2].forEach(function(k){ var a = G.x0 + G.cw * k * 3 + 3, b = a + G.cw * 3 - 6, y = G.rb + G.wt / 2 + (nar ? 6 : 9), lit = gi === k; rr(c, a, y - G.wt / 2 + 1, b - a, G.wt - 2, 8); c.fillStyle = lit ? P.band : P.board; c.fill(); c.lineWidth = lit ? 2.4 : 1.4; c.strokeStyle = lit ? P.lab : P.edge; c.stroke(); [1, 2, 4].forEach(function(v, j){ txt(c, colX(k * 3 + j), y + 1, String(v), { s: nar ? 14 : 17, w: 900 }); }); }); }
    }
    function label(c, t, x, on){ var n = TT[t].name, nar = G.nar, fs = nar ? 12.5 : G.low ? fit(c, 'Proskauer', 13, 900, G.cw - 4) : 14.5, y = G.lt + G.lh / 2, two = n === 'Voges-Proskauer' ? ['Voges-', 'Proskauer'] : n === 'Mannitol salt' ? ['Mannitol', 'salt'] : [n], fg = dark() ? '#F6F3EA' : '#14232E'; if(G.flat){ if(two.length > 1 && wid(c, n, fs, 900) > G.cw - 10){ txt(c, x, y - (G.low ? 6 : 8), two[0], { s: fs, w: 900, fg: fg }); txt(c, x, y + (G.low ? 7 : 9), two[1], { s: fs, w: 900, fg: fg }); } else txt(c, x, y, n, { s: fit(c, n, fs, 900, G.cw - 8), w: 900, fg: fg }); return; }
      c.save(); c.translate(x, G.lt + G.lh - 7); c.rotate(-Math.PI / 2); if(two.length > 1 && G.cw < 27){ txt(c, 0, -5, two[0], { al: 'left', s: 11, w: 900, fg: fg }); txt(c, 0, 6.5, two[1], { al: 'left', s: 11, w: 900, fg: fg }); } else if(two.length > 1){ txt(c, 0, -7, two[0], { al: 'left', s: fs, w: 900, fg: fg }); txt(c, 0, 7.5, two[1], { al: 'left', s: fs, w: 900, fg: fg }); } else txt(c, 0, 1, n, { al: 'left', s: fit(c, n, fs, 900, G.lh - 12), w: 900, fg: fg }); c.restore(); }
    function dish(c){ if(!S.st.live) return; var x = G.dx, y = G.dy, R = G.dr, r = M.rng(5), i; c.beginPath(); c.ellipse(x, y + R * 0.7, R * 1.05, R * 0.45, 0, 0, 7); c.fillStyle = 'rgba(8,24,40,.2)'; c.fill(); c.beginPath(); c.ellipse(x, y + R * 0.14, R, R * 0.86, 0, 0, 7); c.fillStyle = '#9FB4C0'; c.fill(); c.beginPath(); c.ellipse(x, y, R, R * 0.86, 0, 0, 7); c.fillStyle = '#EAF3F7'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#5E7685'; c.stroke(); c.beginPath(); c.ellipse(x, y, R * 0.89, R * 0.76, 0, 0, 7); c.fillStyle = '#E8CF97'; c.fill(); for(i = 0; i < 13; i++){ var a = r() * 6.28, d = Math.sqrt(r()) * 0.72; c.beginPath(); c.arc(x + Math.cos(a) * d * R, y + Math.sin(a) * d * R * 0.84, R * 0.075, 0, 7); c.fillStyle = '#FFFBEF'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#9A7F45'; c.stroke(); }
      if(G.nar) txt(c, x, y + R + 13, 'Unknown', { s: 12.5, w: 900, halo: true }); else if(R > 30) txt(c, x, y + R + 9, 'your unknown', { s: 13.5, w: 800, halo: true }); }
    function loop(c){ // cells travel on a wire loop from the dish into the test
      var r = A.run; if(!r || r.u >= 0.34) return; var u = r.u / 0.34, i = X.SETS[S.st.set].tests.indexOf(r.t), ax = G.dx, ay = G.dy, k = TT[r.t].kind, bx = colX(i), by = G.vt + G.vh * (k === 'plate' || k === 'strip' || k === 'slide' ? 0.62 : 0.32), f = u < 0.18 ? 0 : u < 0.72 ? ease((u - 0.18) / 0.54) : 1, out = u > 0.86 ? (u - 0.86) / 0.14 : 0, x = mix(ax, bx, f), y = mix(ay, by, f) - Math.sin(Math.PI * f) * Math.min(70, G.vh * 0.5) - out * 40; c.save(); c.globalAlpha = 1 - out; c.translate(x, y); c.rotate(0.5); c.lineCap = 'round'; c.lineWidth = G.nar ? 1.8 : 2.4; c.strokeStyle = dark() ? '#F0F5F8' : '#38464F'; c.beginPath(); c.arc(0, 0, G.nar ? 4 : 6, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, G.nar ? -4 : -6); c.lineTo(0, G.nar ? -34 : -56); c.stroke(); c.lineWidth = G.nar ? 5 : 8; c.strokeStyle = '#B5562B'; c.beginPath(); c.moveTo(0, G.nar ? -36 : -60); c.lineTo(0, G.nar ? -58 : -104); c.stroke(); if(u > 0.1 && u < 0.86){ c.beginPath(); c.arc(0, 0, G.nar ? 3 : 4.6, 0, 7); c.fillStyle = '#FFFBEF'; c.fill(); } c.restore(); }
    function clock(c){ // how long this test takes in a real lab
      var r = A.run; if(!r || r.u < 0.3 || r.u > 0.84) return; var i = X.SETS[S.st.set].tests.indexOf(r.t), t = TT[r.t].time, R = G.nar ? 9 : 12, fs = G.nar ? 13 : 15, w = wid(c, t, fs, 900) + R * 2 + 18, x = clamp(colX(i) - w / 2, 4, G.W - w - 4), y = G.lt - (G.nar ? 14 : 20), a = Math.min(1, seg(r.u, 0.3, 0.36), 1 - seg(r.u, 0.79, 0.84)); c.save(); c.globalAlpha = a; rr(c, x, y - R - 4, w, 2 * R + 8, R + 4); c.fillStyle = P.lab; c.fill(); var fg = dark() ? '#0B1B33' : '#FFFFFF'; c.beginPath(); c.arc(x + R + 5, y, R - 1, 0, 7); c.lineWidth = 2; c.strokeStyle = fg; c.stroke(); c.beginPath(); var q = seg(r.u, 0.3, 0.8) * 6.283 - 1.57; c.moveTo(x + R + 5, y); c.lineTo(x + R + 5 + Math.cos(q) * (R - 4), y + Math.sin(q) * (R - 4)); c.stroke(); txt(c, x + 2 * R + 11, y + 0.5, t, { al: 'left', s: fs, w: 900, fg: fg }); c.restore(); }
    function closeUp(c){ // a phone's tubes are small, so the test in hand is shown large at the front of the bench
      if(!G.strip) return; var t = S.st.last, x = 6, w = G.W - 12, y = G.H - 93, h = 88; rr(c, x, y, w, h, 12); c.fillStyle = P.board; c.fill(); c.lineWidth = 1.4; c.strokeStyle = P.edge; c.stroke(); if(!t){ txt(c, x + w / 2, y + h / 2, S.q ? 'Tap a test above' : 'Your test, up close', { s: 13.5, w: 800, fg: P.mut }); return; }
      var o = A.run && A.run.t === t ? A.run.o : S.st.res[t], seen1 = S.st.res[t] != null; vessel(c, t, x + 52, y + 5, 74, h - 10, A.v[t] || 0, o); txt(c, x + 104, y + 24, TT[t].name, { al: 'left', s: fit(c, TT[t].name, 16.5, 900, w - 112), w: 900 }); var d = seen1 ? TT[t].out[o] : TT[t].time === 'seconds' ? 'a few seconds…' : TT[t].time + '…', ps = seen1 && wid(c, d, 13, 700) > w - 114 ? cut(c, d, 13, w - 114) : [d]; ps.forEach(function(q, i){ txt(c, x + 104, y + 46 + i * 16, q, { al: 'left', s: 14, w: 700 }); }); if(seen1 && /[+-]/.test(o)) txt(c, x + 104, y + 46 + ps.length * 16, X.word(t, o), { al: 'left', s: 13, w: 900, fg: o === '+' ? (dark() ? '#7FD6C8' : TEAL) : P.mut }); }
    function cut(c, t, sz, w){ var a = t.split(' '), o = [''], i; for(i = 0; i < a.length; i++){ var q = o[o.length - 1] ? o[o.length - 1] + ' ' + a[i] : a[i]; if(wid(c, q, sz, 700) > w && o[o.length - 1]) o.push(a[i]); else o[o.length - 1] = q; } return o; }
    function big(c){ // one, two or three tests, large
      var p = S.q.p, L = p.show === 'one' ? [[p.t, p.o, TT[p.t].name]] : p.show === 'two' ? p.two.map(function(t){ return [t, p.res[t], TT[t].name]; }) : p.three.map(function(o, i){ return [p.t, o, i < 2 ? X.strip(X.sn(p.known[i])) : 'Your unknown', i === 0 ? 'known: ' + X.word(p.t, X.outs(p.t)[0]) : i === 1 ? 'known: ' + X.word(p.t, X.outs(p.t)[1]) : '']; }), n = L.length, cw = Math.min(G.W / n, G.nar ? 200 : 300), x0 = G.W / 2 - cw * (n - 1) / 2, sub = p.show === 'three', lh = sub ? 46 : 28, vh = Math.min(G.H - lh - 38, 330), vt = 14;
      if(sub) txt(c, G.W / 2, 17, TT[p.t].name, { s: 17, w: 900, halo: true }); if(sub){ vt = 36; vh -= 20; }
      L.forEach(function(q, i){ var x = x0 + cw * i, by = vt + vh; c.beginPath(); c.ellipse(x, by, Math.min(cw * 0.3, vh * 0.3), 7, 0, 0, 7); c.fillStyle = 'rgba(8,24,40,.22)'; c.fill(); vessel(c, q[0], x, vt + 6, Math.min(cw * 0.8, vh * 0.95), vh - 6, S.q.show1 == null ? 1 : S.q.show1, q[1]); var it = sub && i < 2 && p.known[i] !== 'vir', fs = fit(c, q[2], G.nar ? 14.5 : 18, 900, cw - 6, it); txt(c, x, by + 20, q[2], { s: fs, w: 900, i: it, halo: true }); if(q[3]) txt(c, x, by + 38, q[3], { s: fit(c, q[3], G.nar ? 13 : 15, 700, cw - 4), w: 700, halo: true }); }); }
    function paint(){
      if(!G) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; room(c); if(G.m === 'table') board(c); if(G.m === 'table' || G.m === 'rack'){ rack(c); if(G.m === 'table'){ dish(c); closeUp(c); clock(c); loop(c); nextMark(c); } } else big(c); }
    function nextMark(c){ if(S.q || Object.keys(S.st.res).length || A.run) return; var L = X.SETS[S.st.set].tests, pool = suspects(); if(G.nar) return; L.forEach(function(t, i){ if(!X.usable(pool, t)) return; rr(c, colX(i) - G.cw / 2 + 2, G.lt - 2, G.cw - 4, G.rb - G.lt + 4, 9); c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeStyle = dark() ? 'rgba(255,255,255,.7)' : 'rgba(23,118,107,.75)'; c.stroke(); c.setLineDash([]); }); }

    /* ---- words */
    function words(){
      var st = S.st, L = suspects(), rs = Object.keys(st.res), q = S.q, hid = q && q.hidden && q.hidden(), t;
      if(G && G.m !== 'table' && G.m !== 'rack'){ var p = q.p; t = p.show === 'one' ? X.strip(X.said(p.t, p.o)).replace(/ \(.*\)/, '') : p.show === 'two' ? p.two.map(function(k){ return TT[k].name + ': ' + TT[k].out[p.res[k]]; }).join('. ') : TT[p.t].name + '. ' + p.three.map(function(o, i){ return (i < 2 ? X.strip(X.sn(p.known[i])) : 'Your unknown') + ': ' + TT[p.t].out[o]; }).join('. '); cv.setAttribute('aria-label', t + '.'); return; }
      cv.setAttribute('aria-label', 'A table of ' + st.pool.length + ' suspects over a rack of tests. ' + (q && q.p.hide && !q.done ? 'The tubes are empty. ' : rs.length ? 'Results: ' + rs.map(function(k){ return TT[k].name + ', ' + TT[k].out[st.res[k]]; }).join('; ') + '. ' : 'No test has been run. ') + (hid || !showLeft() ? 'Suspects: ' + st.pool.map(function(id){ return X.strip(X.sn(id)); }).join(', ') : 'Still possible: ' + L.map(function(id){ return X.strip(X.sn(id)); }).join(', ')) + '. The table is under the question mark.'); }
    function idle(){ if(S.q) return; var r = Object.keys(S.st.res), n = suspects().length; if(!r.length) cause.set([{ t: S.st.pool.length + ' suspects', role: 'left' }, { t: 'no test yet', role: 'none' }]); else if(n === 1) cause.set([{ t: r.length + ' tests', role: 'res' }, { t: 'only ' + X.strip(X.sn(suspects()[0])) + ' is left', role: 'fit' }]); else cause.set([{ t: r.length + (r.length > 1 ? ' tests' : ' test') + ' done', role: 'res' }, { t: n + ' left', role: 'left' }]); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var CUE = { rods: 'ind', cocci: 'cat' };
    function mid(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 6]; }
    var cue = K.cue(layer, { key: 'mbi-ul-tap', text: 'Tap a test to run it', side: 'above', at: function(){ var k = taps[CUE[S.st.set]]; return k ? mid(k.el) : [0, 0]; } });
    function best(){ var L = X.SETS[S.st.set].tests, P1 = suspects(); return P1.length > 1 && X.next(P1, L.filter(function(t){ return !done(t); })) || CUE[S.st.set]; }
    var tour = K.tour({ key: 'mbi-ul', label: 'Show me how', steps: [
      { id: 'run', text: 'Tap a test. Cells go in, it changes color, and rows that do not fit are crossed out.', target: function(){ return taps[CUE[S.st.set]].el; } },
      { id: 'two', text: 'Now pick a column with about as many + as −. The bar under it shows the split. Either result then removes many suspects.', target: function(){ return taps[best()].el; } },
      { id: 'end', text: 'Go on until one name is left. Then start a new unknown.', target: function(){ return bNew; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ var st = S.st; st.res = {}; st.last = ''; show(st); } cue.hide(false); tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); show(EX[v]); if(!Object.keys(S.st.res).length) cue.show(); if(tour.active()) tour.place(); T.event('microbiology-tool-mode', { tool: ID, mode: v }); }
    function show(st){ finish0(); S.st = st; hot = ''; G = null; snap(); layout(true); idle(); words(); refHtml(); }
    function finish0(){ A.run = null; A.shake = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } }
    var ref = el('div', 'ul-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function sub(ks){ var o = {}; ks.forEach(function(k){ o[k] = S.st.res[k]; }); return o; }
    function cellT(id, t){ var r = X.sp(id).r[t]; return r === '' ? 'not used' : r.length > 1 ? 'v' : X.SYM[r]; }
    function refHtml(){
      var o = '', set = S.q ? S.st.set : tab, L = X.SETS[set]; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; var rs = Object.keys(S.st.res); if(rs.length) o += '<h3 class="ls-title-l">Your unknown so far</h3>' + T.dataTable(['Test', 'Result', 'Ruled out'], rs.map(function(t, i){ var was = X.left(S.st.pool, sub(rs.slice(0, i))), now = X.left(was, sub([t])); return [TT[t].name, TT[t].out[S.st.res[t]], was.filter(function(id){ return now.indexOf(id) < 0; }).map(X.sn).join(', ') || 'nobody']; }), 'Still possible: ' + suspects().map(X.sn).join(', ') + '.'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">Reading the picture</h3><p>Each column of the table belongs to the test under it. A “v” means that strains differ, or that the sources do, so that result rules nobody out. The bar in an empty slot shows how a test would split the list: color for those that give the first result, yellow for “v”, gray for the rest. A bar of one color tells you nothing new.</p>' + (set === 'cocci' ? '<p>On the blood plate, β is a clear zone, α a green one and γ none. On a disk, S means that the drug stops growth (a zone) and R that cells grow up to the disk. A faded test is not used on all suspects that are left, so another test has to come first.</p>' : '') +
        '<h3 class="ls-title-l">What each test finds</h3>' + T.dataTable(['Test', 'It looks for', 'Results'], L.tests.map(function(t){ return [TT[t].name, TT[t].find, X.outs(t).map(function(k){ return X.SYM[k] + ' ' + TT[t].out[k]; }).join('; ')]; })) +
        '<h3 class="ls-title-l">The whole table</h3>' + T.dataTable(['Species'].concat(L.tests.map(function(t){ return TT[t].name; })), L.sp.map(function(q){ return [q.id === 'vir' ? q.n : '<i>' + q.n + '</i>'].concat(L.tests.map(function(t){ return cellT(q.id, t); })); })) +
        '<h3 class="ls-title-l">What is simplified</h3><p>' + (set === 'rods' ? 'A + means that at least 90% of strains are positive after two days, a − at most 10%. Every unknown here is a typical strain, so a clear + or − always holds. In a real lab, up to one strain in ten can surprise you, so one odd result does not rule a species out. An unknown is chosen so that all nine tests together name it. These tests cannot always tell <i>Salmonella</i> from <i>Citrobacter</i>, so <i>Salmonella</i> is never the unknown while both are on the list. Labs run one more test. We mark motility of <i>E. coli</i> as “v”: one large table gives 95% of strains, an older one 62%.' : 'Every unknown here is a typical strain. A few real strains break each rule: some <i>S. pyogenes</i>, for example, are not stopped by bacitracin. A real disk can leave a small zone that still counts as R, so labs measure it. Viridans streptococci are a group of species. Bile esculin of <i>S. pneumoniae</i> is marked “v” because our sources disagree.') + '</p><p>Colors depend on the maker of the medium. Real tests take from seconds to two days, and the clock here runs fast. The motility tube holds a dye that turns red where cells grow. Labs also run a known positive and a known negative beside every unknown. This is for study and not for naming real samples.</p>' +
        '<h3 class="ls-title-l">Sources of the table</h3><ul>' + X.SRC.filter(function(q, i){ return set === 'rods' ? i < 4 : i > 2; }).map(function(q){ return '<li><a href="' + q[1] + '" rel="noopener">' + esc(q[0]) + '</a>: ' + esc(q[2]) + '</li>'; }).join('') + '</ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same bench */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'ul-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, find = p.type === 'find'; if(!q.st) q.st = { set: p.set || (X.COCCI.indexOf(p.t) >= 0 ? 'cocci' : 'rods'), pool: p.pool || [], u: p.u, res: Object.assign({}, p.res || {}), last: '', live: find };
      q.hidden = function(){ return !q.done && (p.type === 'name' || p.type === 'code'); };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; showQ();
      var form = el('form', 'ul-form'), msg = el('div', 'ul-msg'), sol = el('ol', 'ul-sol'), act = el('div', 'ul-act'), ops = [], used = el('p', 'ul-used');
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      function count(){ if(find){ var n = Object.keys(S.st.res).length; used.textContent = n + ' of ' + p.budget + ' tests used'; } }
      if(find){ form.appendChild(used); count(); }
      var fs = el('fieldset', 'ul-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ul-op', '<input type="radio" name="ul-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs);
      form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri ul-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (find || q.done), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; setTimeout(count, 0); }; q.ran = count; q.note = function(t){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(t) + '</div>'; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; if(find) finishRun(); var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, k ? k.o.key : null, find ? S.st.res : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null && !v.soft) q.first = v.ok; if(v.ok){ finish(false); return; }
        if(!v.soft) lad.attempt(); msg.innerHTML = '<div class="tk2-note' + (v.soft ? ' is-info' : '') + '">' + v.why[0] + '</div>'; if(!v.over && !v.soft) ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(find) used.remove();
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; var ans = p.options.filter(function(o){ return o.key === p.answer; })[0].t, n = Object.keys(S.st.res).length;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + (find && !shown ? ', in ' + n + (n > 1 ? ' tests' : ' test') : '') + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(find) act.appendChild(btn('Try this one again', 'ul-quiet', function(){ Z.cur = make1(q.seed); S.q = Z.cur; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ul-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('microbiology-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(find && shown){ var way = {}; p.way.forEach(function(t){ way[t] = p.u.res[t]; }); S.st.res = way; }
        q.place(); showQ(true); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function showQ(end){ // the bench of a problem; at the end the rows that do not fit are crossed out
      var q = S.q, p = q.p; finish0(); S.st = q.st; hot = ''; G = null; if(tapN !== S.st.set) makeTaps(); snap(); if(end && !still() && p.pool && p.show === 'table' && !p.live && !K.reduced()){ all1(); layout(true); words(); refHtml(); go1(); return; }
      layout(true); words(); refHtml(); }
    function all1(){ S.st.pool.forEach(function(id){ A.h[id] = 1; A.x[id] = 0; }); A.card = 0; }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); if(A.run) finishRun(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; show(EX[tab]); if(!Object.keys(S.st.res).length) cue.show(); }
      if(user) T.event('microbiology-tool-mode', { tool: ID, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'ul-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.rods);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) go1(); });

    // read by the checks, never by the page
    window.__ul = { S: S, A: A, G: function(){ return G; }, busy: function(){ return !!raf || !!A.run; }, left: suspects, taps: function(){ return taps; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, cause: function(){ return cause.text(); } };
  });
})();
