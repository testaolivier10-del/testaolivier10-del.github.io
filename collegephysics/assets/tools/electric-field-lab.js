/* Electric Field Lab (collegephysics/tools/electric-field-lab.html): docs/tools-v2-electric-field-lab-brief.md. OWNED BY THIS TOOL
   ONLY. One idea: fields add as vectors, and the total tells a charge which way to go. Tab 1: charged metal balls in a dish of oil
   with floating seeds, which turn along the field (the classic demonstration). At the point each ball makes its own arrow, and
   the arrows add tip to tail. Tab 2: the same balls on an air table, with field lines, and a charged bead the student lets go.

   S.st is what is set; A is what the picture shows now (A.b the balls, A.p the point). Seeds, arrows, numbers, lines and the
   bead all come from the field of A. All arrows share one scale. Model: CphMath.electricFieldLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CphTools, M = window.CphMath, K = window.LevlKit2, X = M && M.electricFieldLab;
  if(!T || !X) return;
  var SLUG = 'electric-field-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = {
    light: { d0: '#D7E3E8', d1: '#BCCDD5', o0: '#FBF0CC', o1: '#EFD991', rim: '#FFFFFF', rs: '#7C93A0', s1: '#6B4A17', s2: '#93702F', t0: '#EEF3F6', t1: '#D5DEE4', hole: '#A9B8C2', line: '#4C5F6E', tag: '#FFFFFF', ink: '#0B1B33', halo: 'rgba(255,255,255,.92)', pos: '#C62828', neg: '#1B5FAE', sum: '#5B2A86', force: '#1B7A3D', dim: '#22323F' },
    dark: { d0: '#1A2831', d1: '#0F1A21', o0: '#5B4A22', o1: '#41330F', rim: '#AFC1CC', rs: '#6E8594', s1: '#EBD59A', s2: '#C4A864', t0: '#2C3B46', t1: '#1D2932', hole: '#4B5E6B', line: '#A9BDCA', tag: '#13212B', ink: '#F6F3EA', halo: 'rgba(10,18,24,.85)', pos: '#FF8A7A', neg: '#8CC4FF', sum: '#D9BBFF', force: '#86E0A3', dim: '#E6EDF1' } }, P;
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: X.start('like') }, EX = S.st, tab = 'add', sel = 0, sign = 1, past = [], G = null, dpr = 1, font = 'sans-serif', SPR = {}, tipA = 20;

    /* ---- the stage */
    var stage = el('div', 'fl-stage'), WHY = { add: 'Every ball makes its own arrow. The field is all of them added', go: 'The field pushes a + charge along it, and a − charge against it' };
    var head = K.head({ purpose: WHY.add, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'add', items: [{ value: 'add', label: 'Add the arrows', short: 'Add arrows' }, { value: 'go', label: 'Let a charge go', short: 'Let one go' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'fl-scene', '<svg class="fl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fl-cv" role="img"></canvas><div class="fl-hs"></div>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d', { alpha: false }), hs = scene.querySelector('.fl-hs'), layer = K.layer(scene);
    var below = el('div', 'fl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the field points this way' }), why = el('div', 'fl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'fl-bar'); scene.appendChild(bar);
    var from = el('label', 'fl-from', '<span class="tk2-sr">Start from a set-up</span>'), pickS = el('select', 'fl-sel'); pickS.innerHTML = '<option value="">Set-ups</option>' + Object.keys(X.START).map(function(k){ return '<option value="' + k + '">' + X.START[k].label + '</option>'; }).join(''); from.appendChild(pickS); bar.appendChild(from);
    pickS.addEventListener('change', function(){ var k = pickS.value; if(!k) return; keep(); pickS.value = k; home(); S.st = EX = X.start(k); sel = 0; first(); change(true); T.event('collegephysics-tool-set', { tool: SLUG, what: 'setup-' + k }); });
    var qb = el('div', 'fl-chg'), qm = el('button', 'fl-vb', '−'), qt = el('span', 'fl-vt'), qp = el('button', 'fl-vb', '+'); qb.setAttribute('role', 'group'); qm.type = qp.type = 'button'; [qm, qt, qp].forEach(function(b){ qb.appendChild(b); }); bar.appendChild(qb);
    function charge(d, i){ if(i != null) sel = i; var b = S.st.balls[sel], v = clamp(b.q + d, -5, 5); if(v === b.q) return; keep(); b.q = v; first(); change(); } qm.addEventListener('click', function(){ charge(-1); }); qp.addEventListener('click', function(){ charge(1); });
    var ab = el('button', 'fl-ib fl-add', '<span>+ ball</span>'); ab.type = 'button'; ab.setAttribute('aria-label', 'Add a ball'); bar.appendChild(ab);
    ab.addEventListener('click', function(){ if(S.st.balls.length >= 4) return; keep(); var best = null, B = box(); for(var i = 0; i < 60; i++){ var x = mix(B[0], B[2], 0.1 + 0.8 * ((i * 0.618) % 1)), y = mix(B[1], B[3], 0.1 + 0.8 * ((i * 0.382) % 1)), d = Math.hypot(x - S.st.p.x, y - S.st.p.y) - 0.5; S.st.balls.forEach(function(b){ d = Math.min(d, Math.hypot(b.x - x, b.y - y)); }); if(!best || d > best.d) best = { d: d, x: snapq(x), y: snapq(y) }; } S.st.balls.push({ q: 3, x: best.x, y: best.y }); sel = S.st.balls.length - 1; first(); change(); });
    var ub = el('button', 'fl-ib', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'); ub.type = 'button'; ub.setAttribute('aria-label', 'Undo'); ub.title = 'Undo'; bar.appendChild(ub); ub.addEventListener('click', function(){ if(!past.length) return; S.st = EX = past.pop(); sel = Math.min(sel, S.st.balls.length - 1); change(true); });
    function keep(){ past.push(X.clone(S.st)); if(past.length > 60) past.shift(); pickS.value = ''; }
    var go2 = el('div', 'fl-go'); scene.appendChild(go2); var sb = {}; [[1, '+'], [-1, '−']].forEach(function(z){ var b = el('button', 'fl-sg is-' + (z[0] > 0 ? 'pos' : 'neg'), '<b>' + z[1] + '</b><span>bead</span>'); b.type = 'button'; b.setAttribute('aria-label', (z[0] > 0 ? 'Positive' : 'Negative') + ' bead'); b.addEventListener('click', function(){ sign = z[0]; home(); change(); }); sb[z[0]] = b; go2.appendChild(b); });
    var gb = el('button', 'fl-run', 'Let go'); gb.type = 'button'; go2.appendChild(gb); gb.addEventListener('click', function(){ first(); tour.did('go'); if(A.run){ home(); change(); } else letGo(); });

    /* ---- what can be dragged: the balls, the point, and in one problem the tip of an arrow */
    var HB = [], HP = grip('point'), HT = grip('tip');
    function grip(kind, i){
      var b = el('button', 'fl-h is-' + kind); b.type = 'button'; b.setAttribute('aria-roledescription', 'draggable'); hs.appendChild(b); var on = false, off = [0, 0], moved = false;
      b.addEventListener('pointerdown', function(e){ if(e.button || !may(kind)) return; on = true; moved = false; var p = toPic(e), h = where(kind, i); off = [h[0] - p[0], h[1] - p[1]]; if(kind === 'ball'){ sel = i; bars(); run(); } try{ b.setPointerCapture(e.pointerId); }catch(z){} b.classList.add('is-on'); });
      b.addEventListener('pointermove', function(e){ if(!on) return; var p = toPic(e); if(!moved){ var h = where(kind, i); if(Math.hypot(p[0] + off[0] - h[0], p[1] + off[1] - h[1]) < 2) return; moved = true; if(!S.q) keep(); } move(kind, i, unX(p[0] + off[0]), unY(p[1] + off[1])); });
      function end(){ on = false; b.classList.remove('is-on'); } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', function(e){ var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if(!may(kind)) return; if(kind === 'ball' && /^[+=-]$/.test(e.key)){ e.preventDefault(); charge(e.key === '-' ? -1 : 1, i); return; } if(!d) return; e.preventDefault(); if(kind === 'tip'){ tipA += (d[0] < 0 || d[1] > 0 ? 1 : -1) * (e.shiftKey ? 15 : 3); touched(); names(); run(); return; } var st = e.shiftKey ? 1 : 0.25, o = kind === 'ball' ? S.st.balls[i] : S.st.p; if(!S.q) keep(); move(kind, i, o.x + d[0] * st, o.y + d[1] * st); });
      b.addEventListener('focus', function(){ if(kind === 'ball' && sel !== i){ sel = i; bars(); run(); } }); return b;
    }
    function may(kind){ var q = S.q; return kind === 'tip' ? !!q && q.p.type === 'arrow' && !q.done : q ? kind === 'point' && q.p.type === 'zero' && !q.done : true; }
    function where(kind, i){ if(kind === 'tip'){ var a = tipA * PI / 180; return [sx(A.p.x) + Math.cos(a) * TIP(), sy(A.p.y) - Math.sin(a) * TIP()]; } var o = kind === 'ball' ? A.b[i] : A.run ? A.run.s : A.p; return [sx(o.x), sy(o.y)]; }
    function TIP(){ return G.nar ? 84 : 112; }
    function snapq(v){ return Math.round(v * 20) / 20; }
    function move(kind, i, x, y){
      var B = box(), st = S.st, q = S.q; if(kind === 'tip'){ tipA = X.deg(x - A.p.x, y - A.p.y); touched(); names(); run(); return; }
      x = snapq(clamp(x, B[0], B[2])); y = snapq(clamp(y, B[1], B[3])); if(q && q.p.type === 'zero') y = 0; if(A.run) home();
      if(kind === 'point'){ st.balls.forEach(function(b){ var d = Math.hypot(x - b.x, y - b.y); if(d < X.NEAR){ if(q){ x = b.x + (x < b.x ? -1 : 1) * X.NEAR; } else { var u = d > 0.01 ? [(x - b.x) / d, (y - b.y) / d] : [0, 1]; x = b.x + u[0] * X.NEAR; y = b.y + u[1] * X.NEAR; } } }); st.p.x = x; st.p.y = y; A.p.x = x; A.p.y = y; tour.did('point'); if(q) q.moved = true; }
      else { if(st.balls.some(function(b, j){ return j !== i && Math.hypot(b.x - x, b.y - y) < 2 * X.RB + 0.1; }) || Math.hypot(x - st.p.x, y - st.p.y) < X.NEAR) return; st.balls[i].x = x; st.balls[i].y = y; if(A.b[i]){ A.b[i].x = x; A.b[i].y = y; } tour.did('ball'); }
      first(); touched(); change();
    }
    function touched(){ if(S.q && S.q.touched) S.q.touched(); }
    function toPic(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : 1) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(!ph && vh <= 540){ scene.style.height = clamp(vh - 16, 340, 440) + 'px'; return; } // a phone on its side: the whole picture fits the screen
      if(S.q){ scene.style.height = (ph ? 330 : 440) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 470 : 540, ph ? 580 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 200) return;
      if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; size.setAttribute('viewBox', '0 0 ' + w + ' ' + h); size.setAttribute('width', w); size.setAttribute('height', h);
      var g = { W: w, H: h, nar: w < 620, up: w >= 800 }, top = S.q ? 8 : 58; go2.classList.toggle('is-top', g.up); g.x0 = g.nar ? 5 : 14; g.x1 = w - g.x0; g.y0 = top; g.y1 = h - (tab === 'go' && !S.q && !g.up ? 68 : g.nar ? 7 : 14); // room for the bead's buttons
       g.cx = w / 2; g.cy = (g.y0 + g.y1) / 2; g.s = Math.min((g.x1 - g.x0) / 14, (g.y1 - g.y0) / (S.q ? 9.6 : 10)); if(S.q && !/zero|force/.test(S.q.p.type)){ var hx = 3, hy = 2, see = [S.q.p.st, S.q.p.after].filter(Boolean); see.forEach(function(t){ t.balls.concat([t.p]).forEach(function(b){ hx = Math.max(hx, Math.abs(b.x)); hy = Math.max(hy, Math.abs(b.y)); }); }); g.s = Math.min(g.s * 1.45, (g.x1 - g.x0) / (2 * hx + 3), (g.y1 - g.y0) / (2 * hy + 3.4)); } // a problem is drawn as large as it fits
      g.cy = (g.y0 + g.y1) / 2;
      G = g; SPR = {}; seeds(); LN = null; if(fresh){ fresh = false; snap(); } put(); paint();
    }
    function sx(x){ return G.cx + x * G.s; } function sy(y){ return G.cy - y * G.s; } function unX(p){ return (p - G.cx) / G.s; } function unY(p){ return (G.cy - p) / G.s; }
    function box(){ var m = 0.95; return [unX(G.x0) + m, unY(G.y1) + m, unX(G.x1) - m, unY(G.y0) - m]; }
    function put(){ // the grips follow what is drawn
      if(!G) return; var nb = HB.length; while(HB.length < S.st.balls.length) HB.push(grip('ball', HB.length)); if(HB.length > nb) names(); HB.forEach(function(b, i){ var on = !!S.st.balls[i] && !!A.b[i] && !S.q; b.hidden = !on; if(on) at(b, where('ball', i)); }); HP.hidden = S.q ? !may('point') : !!A.run; if(!HP.hidden) at(HP, where('point')); HT.hidden = !may('tip'); if(!HT.hidden) at(HT, where('tip')); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
      function at(b, p){ b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; var r = b === HT ? 24 : b === HP ? 23 : Math.max(23, X.RB * G.s + 4); b.style.width = b.style.height = 2 * r + 'px'; b.style.margin = -r + 'px 0 0 ' + -r + 'px'; }
    }
    function names(){ S.st.balls.forEach(function(b, i){ if(HB[i]) HB[i].setAttribute('aria-label', 'Ball ' + (i + 1) + ', ' + X.nC(b.q) + ', at ' + b.x.toFixed(2) + ', ' + b.y.toFixed(2) + ' cm. Arrow keys move it, plus and minus change its charge'); }); var f = X.field(S.st, S.st.p.x, S.st.p.y); HP.setAttribute('aria-label', 'The point, at ' + S.st.p.x.toFixed(2) + ', ' + S.st.p.y.toFixed(2) + ' cm' + (S.q ? '' : '. Field ' + X.num(Math.hypot(f.x, f.y)) + ' newtons per coulomb, ' + X.dirWord(f.x, f.y)) + '. Arrow keys move it'); HT.setAttribute('aria-label', 'Arrow for the total field, pointing ' + X.dirWord(Math.cos(tipA * PI / 180), Math.sin(tipA * PI / 180)) + ', ' + Math.round((tipA % 360 + 360) % 360) + ' degrees from right. Arrow keys turn it'); }

    /* ================================================================ what moves */
    var A = { b: [], p: { x: 0, y: 0 }, t: 0, show: 1, run: null, seeds: [], f: 0 }, raf = 0, last = 0, seen = true, fresh = true, LN = null, lnKey = '', wt = 0;
    function goalT(){ return !S.q && tab === 'go' ? 1 : 0; }
    function shown(){ var q = S.q; return !q || q.done || q.show || q.p.type === 'change' || q.p.type === 'force' ? 1 : 0; } // the arrows at the point
    function snap(){ A.b = S.st.balls.map(function(b){ return { x: b.x, y: b.y, q: b.q, a: 1 }; }); A.p = { x: S.st.p.x, y: S.st.p.y }; A.t = goalT(); A.show = shown(); A.f = S.q && S.q.done ? 1 : 0; turnSeeds(1); }
    function now(){ return S.st.uni ? { uni: S.st.uni, balls: [], p: A.p } : { balls: A.b, p: A.p }; }
    function change(jump){ bars(); names(); if(jump && A.run) A.run = null; words(); if(K.reduced()){ snap(); put(); paint(); } else run(); }
    function run(){ if(!G) return; if(K.reduced()){ turnSeeds(1); put(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-dt * 8), moving = false; last = t;
      while(A.b.length < S.st.balls.length){ var n = S.st.balls[A.b.length]; A.b.push({ x: n.x, y: n.y, q: 0, a: 0 }); } A.b = A.b.filter(function(b, i){ if(S.st.balls[i]) return true; b.a -= dt * 5; b.q *= 1 - k; moving = true; return b.a > 0; });
      A.b.forEach(function(b, i){ var g = S.st.balls[i]; if(!g) return; ['x', 'y', 'q'].forEach(function(c){ if(Math.abs(b[c] - g[c]) < 0.004) b[c] = g[c]; else { b[c] = mix(b[c], g[c], k); moving = true; } }); if(b.a < 1){ b.a = Math.min(1, b.a + dt * 5); moving = true; } });
      ['x', 'y'].forEach(function(c){ if(Math.abs(A.p[c] - S.st.p[c]) < 0.004) A.p[c] = S.st.p[c]; else { A.p[c] = mix(A.p[c], S.st.p[c], k); moving = true; } });
      [['t', goalT(), 2.6], ['show', shown(), 4], ['f', S.q && S.q.done ? 1 : 0, 3]].forEach(function(z){ if(A[z[0]] !== z[1]){ A[z[0]] = clamp(A[z[0]] + (z[1] > A[z[0]] ? 1 : -1) * dt * z[2], 0, 1); moving = true; } });
      if(A.t < 1 && turnSeeds(1 - Math.exp(-dt * 7))) moving = true; if(A.run && !A.run.end){ step(dt); moving = true; } put(); paint(); if(moving && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    /* the seeds: a loose grid; each lies along the field, more loosely where it is weak */
    function seeds(){ var r = M.rng(12), d = G.nar ? 13.5 : 17, o = [], x, y, row = 0; for(y = G.y0 + 14; y < G.y1 - 11; y += d, row++) for(x = G.x0 + 14 + (row % 2) * d / 2; x < G.x1 - 11; x += d) o.push({ x: x + (r() - 0.5) * d * 0.8, y: y + (r() - 0.5) * d * 0.8, w: (r() - 0.5) * PI, a: r() * PI, k: r() < 0.5 ? 0 : 1, l: 0.8 + r() * 0.4 }); A.seeds = o; turnSeeds(1); }
    function loose(){ var q = S.q; return !!q && !q.done && !q.show && /arrow|zero/.test(q.p.type); } // the seeds would give the answer away, so they lie anyhow until it is in
    function turnSeeds(k){ var st = now(), any = false, free = loose(); A.seeds.forEach(function(z){ var f = X.field(st, unX(z.x), unY(z.y)), E = Math.hypot(f.x, f.y), al = clamp(Math.log(Math.max(1, E) / 250) / 3.6, 0, 1), g = free ? z.w * 2 : Math.atan2(-f.y, f.x) + z.w * (1 - al), d = g - z.a; d -= Math.round(d / PI) * PI; if(Math.abs(d) > 0.01){ z.a += d * k; if(Math.abs(d) > 0.02) any = true; } }); return any; }
    /* the bead */
    function home(){ A.run = null; gb.textContent = 'Let go'; }
    function letGo(){ A.run = { s: { x: S.st.p.x, y: S.st.p.y, vx: 0, vy: 0, t: 0, q: sign * X.QB }, path: [[S.st.p.x, S.st.p.y]], end: null, off: 0, turn: 0, d0: null, back: false }; A.p = { x: S.st.p.x, y: S.st.p.y }; gb.textContent = 'Put it back'; T.event('collegephysics-tool-set', { tool: SLUG, what: 'let-go' }); if(K.reduced()){ while(!A.run.end) step(1 / 60); words(); put(); paint(); } else { words(); run(); } }
    function step(dt){
      var R = A.run, z = R.s, f = X.field(S.st, z.x, z.y), h = X.fall(S.st, z, dt), v = Math.hypot(z.vx, z.vy), L = R.path[R.path.length - 1]; if(Math.hypot(z.x - L[0], z.y - L[1]) > 0.05) R.path.push([z.x, z.y]); if(v > 1.5){ var d = X.deg(z.vx, z.vy), ln = function(a){ return Math.min(a, 180 - a); }; if(R.d0 == null) R.d0 = d; R.off = Math.max(R.off, ln(X.apart(d, X.deg(f.x, f.y)))); R.turn = Math.max(R.turn, ln(X.apart(d, R.d0))); if(X.apart(d, R.d0) > 90) R.back = true; }
      if(h) R.end = 'hit' + h; else if(z.x < unX(G.x0) || z.x > unX(G.x1) || z.y < unY(G.y1) || z.y > unY(G.y0)) R.end = 'out'; else if(z.t > 12 || Math.hypot(f.x, f.y) < 60 && v < 0.2) R.end = v < 0.2 ? 'still' : 'long';
      wt += dt; if(R.end || wt > 0.1){ wt = 0; words(!R.end); }
    }

    /* ================================================================ the picture */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 900) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = o.halo; c.strokeText(t, x, y + 0.5); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y + 0.5); }
    function tag(c, x, y, t, col, o){ o = o || {}; var fs = o.s || (G.nar ? 13 : 15.5); c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width + 14, h = fs + 10; x = clamp(x, G.x0 + w / 2 + 2, G.x1 - w / 2 - 2); y = clamp(y, G.y0 + h / 2 + 2, G.y1 - h / 2 - 2); var b = { x: x, y: y, w: w, h: h, t: t, col: col, fs: fs, fill: o.fill, z: o.z || 0 }; TAGS.push(b); return b; }
    var TAGS = [], HEAD = null; // tags are laid out together at the end, so they never cover each other or a ball
    function layTags(c){
      var i, j, n, R = X.RB * G.s, solid = A.b.map(function(b){ return { x: sx(b.x), y: sy(b.y), w: 2 * R, h: 2 * R }; }); solid.push({ x: sx(A.run ? A.run.s.x : A.p.x), y: sy(A.run ? A.run.s.y : A.p.y), w: 24, h: 24 }); if(HEAD) solid.push(HEAD);
      TAGS.forEach(function(a){ a.hx = a.x; a.hy = a.y; });
      for(n = 0; n < 14; n++) for(i = 0; i < TAGS.length; i++){ var a = TAGS[i]; TAGS.forEach(function(b, k){ if(k !== i) apartFrom(a, b, 0.5); }); solid.forEach(function(b){ apartFrom(a, b, 1); }); a.x = clamp(a.x, G.x0 + a.w / 2 + 2, G.x1 - a.w / 2 - 2); a.y = clamp(a.y, G.y0 + a.h / 2 + 2, G.y1 - a.h / 2 - 2); }
      for(n = 0; n < 2; n++) TAGS.forEach(function(a){ // still touching something: the nearest free place
        var all = solid.concat(TAGS.filter(function(b){ return b !== a; })), over = function(x, y){ return all.reduce(function(s, b){ var ox = (a.w + b.w) / 2 + 1 - Math.abs(x - b.x), oy = (a.h + b.h) / 2 + 1 - Math.abs(y - b.y); return s + (ox > 0 && oy > 0 ? Math.min(ox, oy) : 0); }, 0); }, best = [over(a.x, a.y), a.x, a.y], q, k, x, y; if(!best[0]) return;
        for(q = 0; q <= 110 && best[0]; q += 5) for(k = 0; k < 24; k++){ x = a.hx + Math.cos(k * PI / 12) * q; y = a.hy + Math.sin(k * PI / 12) * q; if(x < G.x0 + a.w / 2 + 2 || x > G.x1 - a.w / 2 - 2 || y < G.y0 + a.h / 2 + 2 || y > G.y1 - a.h / 2 - 2) continue; var v = over(x, y); if(v < best[0] - 0.01){ best = [v, x, y]; if(!v) break; } }
        a.x = best[1]; a.y = best[2];
      });
      TAGS.forEach(function(a){ rr(c, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, a.h / 2); c.fillStyle = a.fill || P.tag; c.fill(); c.lineWidth = 2; c.strokeStyle = a.col; c.stroke(); txt(c, a.x, a.y, a.t, { s: a.fs, fg: a.fill ? '#fff' : a.col }); }); A.tags = TAGS; TAGS = []; HEAD = null;
      function apartFrom(a, b, k){ var ox = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 4 - Math.abs(a.y - b.y); if(ox <= 0 || oy <= 0) return; if(ox < oy) a.x += (a.x < b.x ? -ox : ox) * k; else a.y += (a.y < b.y ? -oy : oy) * k; }
    }
    function still(kind){ // the dish or the air table, drawn once
      if(SPR[kind]) return SPR[kind]; var v = SPR[kind] = document.createElement('canvas'), c = v.getContext('2d', { alpha: false }), g, x, y; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, P.d0); g.addColorStop(1, P.d1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); var w = G.x1 - G.x0, h = G.y1 - G.y0, r = G.nar ? 16 : 26;
      c.save(); c.shadowColor = 'rgba(10,30,45,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 5; rr(c, G.x0, G.y0, w, h, r); c.fillStyle = kind === 'dish' ? P.o1 : P.t1; c.fill(); c.restore();
      if(kind === 'dish'){ g = c.createRadialGradient(G.cx - w * 0.15, G.cy - h * 0.25, 20, G.cx, G.cy, Math.max(w, h) * 0.65); g.addColorStop(0, P.o0); g.addColorStop(1, P.o1); rr(c, G.x0, G.y0, w, h, r); c.fillStyle = g; c.fill(); c.lineWidth = G.nar ? 5 : 8; c.strokeStyle = P.rim; c.globalAlpha = 0.75; c.stroke(); c.globalAlpha = 1; c.lineWidth = 1.6; c.strokeStyle = P.rs; c.stroke(); rr(c, G.x0 + 5, G.y0 + 5, w - 10, h - 10, r - 4); c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1; }
      else { g = c.createLinearGradient(0, G.y0, 0, G.y1); g.addColorStop(0, P.t0); g.addColorStop(1, P.t1); rr(c, G.x0, G.y0, w, h, r); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = P.rs; c.stroke(); c.fillStyle = P.hole; for(y = G.y0 + 16; y < G.y1 - 8; y += 22) for(x = G.x0 + 16; x < G.x1 - 8; x += 22){ c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); } }
      return v;
    }
    function ball(c, x, y, r, q, a){
      var col = Math.abs(q) < 0.05 ? ['#F4F6F7', '#9AA7B0', '#55626B'] : q > 0 ? ['#FFD9D2', '#D43A2F', '#7A130D'] : ['#D3E8FF', '#2C73C7', '#0E3468']; c.globalAlpha = a; c.beginPath(); c.ellipse(x + r * 0.12, y + r * 0.22, r * 1.06, r * 1.02, 0, 0, 7); c.fillStyle = 'rgba(30,20,5,.28)'; c.fill(); var g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.06, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.18, col[0]); g.addColorStop(0.62, col[1]); g.addColorStop(1, col[2]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = col[2]; c.stroke();
      if(Math.abs(q) > 0.05){ var h = r * 0.42; c.beginPath(); c.moveTo(x - h, y); c.lineTo(x + h, y); if(q > 0){ c.moveTo(x, y - h); c.lineTo(x, y + h); } c.lineWidth = Math.max(3, r * 0.2); c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1;
    }
    function arrow(c, x, y, dx, dy, w, col, a){ var L = Math.hypot(dx, dy); if(L < 3 || a <= 0) return; var u = [dx / L, dy / L], hd = Math.min(w * 2.7, L * 0.62), hw = hd * 0.62, bx = x + dx - u[0] * hd * 0.86, by = y + dy - u[1] * hd * 0.86; c.globalAlpha = a; [[w + 4, hw + 3, P.halo, 3], [w, hw, col, 0]].forEach(function(z){ c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.lineWidth = z[0]; c.lineCap = 'round'; c.strokeStyle = z[2]; c.stroke(); c.beginPath(); c.moveTo(x + dx + u[0] * z[3], y + dy + u[1] * z[3]); c.lineTo(x + dx - u[0] * hd - u[1] * z[1], y + dy - u[1] * hd + u[0] * z[1]); c.lineTo(x + dx - u[0] * hd + u[1] * z[1], y + dy - u[1] * hd - u[0] * z[1]); c.closePath(); c.fillStyle = z[2]; c.fill(); }); c.globalAlpha = 1; }
    function scaleOf(max){ return (G.nar ? 92 : clamp(2.9 * G.s, 80, 138)) / Math.max(max, 12000); } // px for each N/C: one scale for every arrow on screen
    function arrows(c, a){
      var st = now(), px = sx(A.p.x), py = sy(A.p.y), q = S.q;
      if(S.st.uni){ var k0 = scaleOf(Math.hypot(S.st.uni.x, S.st.uni.y)); arrow(c, px, py, S.st.uni.x * k0, -S.st.uni.y * k0, G.nar ? 7 : 9, P.sum, a); tag(c, px + S.st.uni.x * k0 * 1.24, py - S.st.uni.y * k0 * 1.2, 'field', P.sum); if(A.f > 0){ var g = q.p.q > 0 ? 1 : -1, l = (G.nar ? 74 : 100) * A.f, U = Math.hypot(S.st.uni.x, S.st.uni.y), ux = S.st.uni.x / U * g, uy = S.st.uni.y / U * g, off = g > 0 ? 17 : 0; arrow(c, px + Math.abs(uy) * off, py + Math.abs(ux) * off, ux * l, -uy * l, G.nar ? 7 : 9, P.force, 1); tag(c, px + ux * l * 1.3 + Math.abs(uy) * off * 2.6, py - uy * l * 1.25 + Math.abs(ux) * off * 2.2, 'force', P.force); } return; }
      var Q = X.parts(st), live = Q.each.filter(function(f, i){ return Math.abs(A.b[i].q) > 0.02; }).length, k = scaleOf(Math.max(Q.max, Q.total.E)), x = px, y = py;
      var flat = live > 1 && Q.each.every(function(f, i){ var z = Q.each[0]; return Math.abs(f.x * z.y - f.y * z.x) < 0.03 * f.E * z.E; }), side = G.nar ? 15 : 20; // arrows along one line are drawn side by side
      if(live > 1){ if(!flat) Q.each.forEach(function(f, i){ var dx = f.x * k, dy = -f.y * k; if(i && Math.hypot(dx, dy) > 2){ c.globalAlpha = 0.55 * a; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = A.b[i].q > 0 ? P.pos : P.neg; c.stroke(); c.globalAlpha = 1; } x += dx; y += dy; });
        Q.each.forEach(function(f, i){ var dx = f.x * k, dy = -f.y * k, L = Math.hypot(dx, dy), col = A.b[i].q > 0 ? P.pos : P.neg, m = flat && L > 0 ? (i % 2 ? 1 : -1) * side * (1 + Math.floor(i / 2)) : 0, w0 = Q.each[0], nx = -w0.y / w0.E * m, ny = -w0.x / w0.E * m; arrow(c, px + nx, py + ny, dx, dy, G.nar ? 4.6 : 6, col, a * A.b[i].a); if(L > 12 && a > 0.5) tag(c, px + nx + dx + dx / L * 17, py + ny + dy + dy / L * 17, String(i + 1), col, { s: G.nar ? 12 : 13.5 }); }); }
      var dx = Q.total.x * k, dy = -Q.total.y * k, L = Math.hypot(dx, dy); if(!X.zero(Q)){ arrow(c, px, py, dx, dy, G.nar ? 8 : 11, P.sum, a); if(L > 20) HEAD = { x: px + dx * (1 - 9 / L), y: py + dy * (1 - 9 / L), w: 16, h: 16 }; } if(a > 0.5){ var tt = tag(c, px, py, X.zero(Q) ? (Q.total.E < 1e-3 * Q.max ? '0 N/C' : 'about 0') : X.num(Q.total.E) + ' N/C', P.sum, { fill: dark() ? '#6B3A9C' : P.sum }), ux = L > 3 ? dx / L : 0, uy = L > 3 ? dy / L : 1; tt.x = px + dx + ux * (tt.w / 2 + 11); tt.y = py + dy + uy * (tt.h / 2 + 11) + (L > 3 ? 0 : 14); }
    }
    function dim(c, a, b, t){ // a measured distance between two places on the picture
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = 5; c.strokeStyle = P.halo; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = P.dim; c.stroke(); var u = Math.atan2(b[1] - a[1], b[0] - a[0]); [[a, u], [b, u]].forEach(function(z){ c.beginPath(); c.moveTo(z[0][0] - Math.sin(z[1]) * 7, z[0][1] + Math.cos(z[1]) * 7); c.lineTo(z[0][0] + Math.sin(z[1]) * 7, z[0][1] - Math.cos(z[1]) * 7); c.stroke(); }); tag(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t, P.dim, { s: G.nar ? 12.5 : 14.5 });
    }
    function dims(c){
      var q = S.q, t = q.p.type, B = A.b, px = sx(A.p.x), py = sy(A.p.y), R = X.RB * G.s; if(/single|line/.test(t)) B.forEach(function(b, i){ var y = py + (i ? -1 : 1) * (R + 18); dim(c, [sx(b.x), y], [px, y], X.cm(Math.abs(b.x - A.p.x))); });
      if(t === 'corner'){ B.forEach(function(b){ dim(c, [sx(b.x), sy(b.y)], [px, py], X.cm(Math.hypot(b.x - A.p.x, b.y - A.p.y))); }); if(q.p.sym){ var y = sy(B[0].y) + (B[0].y < A.p.y ? 1 : -1) * (R + 17); dim(c, [sx(B[0].x), y], [sx(B[1].x), y], X.cm(Math.abs(B[0].x - B[1].x))); } }
      if(t === 'zero'){ c.beginPath(); c.moveTo(G.x0 + 8, py); c.lineTo(G.x1 - 8, py); c.lineWidth = 2; c.strokeStyle = P.dim; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; var y2 = py + R + 22; dim(c, [sx(B[0].x), y2], [sx(B[1].x), y2], X.cm(Math.abs(B[0].x - B[1].x))); }
    }
    function lineArt(c, a){
      var key = JSON.stringify(S.st.balls) + G.W; if(lnKey !== key || !LN){ lnKey = key; LN = X.lines(S.st, [unX(G.x0), unY(G.y1), unX(G.x1), unY(G.y0)]); }
      c.save(); rr(c, G.x0 + 3, G.y0 + 3, G.x1 - G.x0 - 6, G.y1 - G.y0 - 6, 20); c.clip(); c.globalAlpha = a * 0.75; c.strokeStyle = P.line; c.fillStyle = P.line; c.lineWidth = G.nar ? 1.3 : 1.7; c.beginPath(); LN.forEach(function(L){ L.forEach(function(p, i){ if(i) c.lineTo(sx(p[0]), sy(p[1])); else c.moveTo(sx(p[0]), sy(p[1])); }); }); c.stroke();
      LN.forEach(function(L){ var a0 = L[0], z0 = L[L.length - 1], inside = function(p){ return sx(p[0]) > G.x0 && sx(p[0]) < G.x1 && sy(p[1]) > G.y0 && sy(p[1]) < G.y1; }, i = inside(a0) || !inside(z0) ? Math.floor(Math.min(L.length * 0.5, 34)) : L.length - Math.floor(Math.min(L.length * 0.5, 38)); if(i < 2) return; var p = L[i], n = L[i + 1], u = Math.atan2(-(n[1] - p[1]), n[0] - p[0]), z = G.nar ? 5.5 : 7; c.save(); c.translate(sx(p[0]), sy(p[1])); c.rotate(u); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * 0.7, -z * 0.7); c.lineTo(-z * 0.7, z * 0.7); c.closePath(); c.fill(); c.restore(); }); c.restore();
    }
    function bead(c, x, y, q){ ball(c, x, y, Math.max(9, X.RP * G.s), q, 1); }
    function paint(){
      if(!G) return; var c = cx, t = smooth(A.t), q = S.q; TAGS = []; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(still(t < 1 ? 'dish' : 'table'), 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(t < 1){ [0, 1].forEach(function(k){ c.beginPath(); A.seeds.forEach(function(z){ if(z.k !== k) return; var l = (G.nar ? 4.2 : 5.6) * z.l, u = Math.cos(z.a) * l, v = Math.sin(z.a) * l; c.moveTo(z.x - u, z.y - v); c.lineTo(z.x + u, z.y + v); }); c.lineWidth = G.nar ? 1.9 : 2.5; c.lineCap = 'round'; c.strokeStyle = k ? P.s2 : P.s1; c.stroke(); }); }
      if(t > 0 && t < 1){ c.globalAlpha = t; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(still('table'), 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; } if(t > 0) lineArt(c, t);
      if(q && !(q.p.type === 'force')) dims(c); var R = X.RB * G.s;
      A.b.forEach(function(b, i){ var x = sx(b.x), y = sy(b.y); if(!q && i === sel){ c.beginPath(); c.arc(x, y, R + 6, 0, 7); c.lineWidth = 3; c.strokeStyle = P.ink; c.globalAlpha = 0.8; c.stroke(); c.globalAlpha = 1; } ball(c, x, y, R, b.q, b.a); });
      if(A.run){ c.beginPath(); A.run.path.concat([[A.run.s.x, A.run.s.y]]).forEach(function(p, i){ if(i) c.lineTo(sx(p[0]), sy(p[1])); else c.moveTo(sx(p[0]), sy(p[1])); }); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = P.halo; c.stroke(); c.lineWidth = 4; c.strokeStyle = P.force; c.stroke(); }
      if(t < 1 && A.show > 0) arrows(c, A.show * (1 - t)); if(q && q.p.type === 'arrow' && !q.done){ var a = tipA * PI / 180; arrow(c, sx(A.p.x), sy(A.p.y), Math.cos(a) * TIP(), -Math.sin(a) * TIP(), G.nar ? 8 : 11, P.sum, 1); }
      var bx = A.run ? A.run.s : A.p, X0 = sx(bx.x), Y0 = sy(bx.y); if(t > 0){ var f = X.field(now(), bx.x, bx.y), E = Math.hypot(f.x, f.y), k = scaleOf(E) * 0.8; if(!(A.run && /hit|out/.test(A.run.end || '')) && E > 60){ arrow(c, X0, Y0, f.x * k, -f.y * k, G.nar ? 6 : 8, P.sum, t); var L = E * k, ux = f.x / E, uy = -f.y / E, m = sign * L * 0.86, o = sign > 0 ? 13 : 0; arrow(c, X0 - uy * o, Y0 + ux * o, ux * m, uy * m, G.nar ? 6 : 8, P.force, t); if(t > 0.5 && L > 14){ tag(c, X0 + ux * (L + 26), Y0 + uy * (L + 20), 'field', P.sum, { s: G.nar ? 12.5 : 14.5 }); tag(c, X0 - uy * o * 2.4 + ux * (m + sign * 26), Y0 + ux * o * 2.4 + uy * (m + sign * 20), 'force', P.force, { s: G.nar ? 12.5 : 14.5 }); } } bead(c, X0, Y0, sign * t); }
      if(t < 1 && !(q && q.p.type === 'force')){ c.globalAlpha = 1 - t; c.beginPath(); c.arc(X0, Y0, G.nar ? 8 : 10, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#22323F'; c.stroke(); c.beginPath(); c.arc(X0, Y0, 3, 0, 7); c.fillStyle = '#22323F'; c.fill(); c.globalAlpha = 1; } if(q && q.p.type === 'force') bead(c, X0, Y0, q.p.q > 0 ? 1 : -1);
      if(may('tip')){ var tp = where('tip'); c.beginPath(); c.arc(tp[0], tp[1], 15, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#5B2A86'; c.stroke(); txt(c, tp[0], tp[1], '⟳', { s: 17, fg: '#5B2A86' }); }
      if(!(q && !q.done && q.p.type === 'change')) A.b.forEach(function(b, i){ var x = sx(b.x), y = sy(b.y), lab = q && q.p.type === 'single' && q.p.ask === 'q' && !q.done ? '? nC' : X.nC(S.st.balls[i] ? S.st.balls[i].q : 0), up = q && /single|line|zero/.test(q.p.type) ? (q.p.type === 'line' && i ? 1 : -1) : q && q.p.type === 'corner' ? (b.y >= A.p.y ? -1 : 1) : b.y > A.p.y ? -1 : 1; if(b.a > 0.5) tag(c, x, y + up * (R + 15), (A.b.length > 1 ? (i + 1) + ':  ' : '') + lab, b.q > 0.05 ? P.pos : b.q < -0.05 ? P.neg : P.dim, { s: G.nar ? 12.5 : 14.5 }); });
      layTags(c);
    }

    /* ---- words */
    function narrow(){ return window.innerWidth < 1000; }
    function words(quiet){
      var q = S.q, st = S.st, R = A.run, ph = window.innerWidth < 600; if(!q){
        if(tab === 'add') cause.set(X.chain(st, ph)); else if(!R) cause.set(X.chainGo(st, sign)); else if(!R.end){ var z = { balls: st.balls, p: { x: R.s.x, y: R.s.y } }; cause.set(X.chainGo(z, sign).slice(0, 1).concat({ t: 'force ' + X.dirWord(X.field(st, R.s.x, R.s.y).x * sign, X.field(st, R.s.x, R.s.y).y * sign), role: 'force' }, { t: 'speed ' + Math.round(Math.hypot(R.s.vx, R.s.vy)) + ' cm/s', role: 'off' })); }
        else { var T0 = M.fixed(R.s.t, 1) + ' s'; cause.set([/hit/.test(R.end) ? { t: 'it reached ball ' + R.end.slice(3) + ' in ' + T0, role: 'force' } : R.end === 'out' ? { t: 'it left the table after ' + T0, role: 'force' } : R.end === 'still' ? { t: 'no field here, so it stays', role: 'force' } : { t: 'it is still moving after ' + T0, role: 'force' }].concat(R.end === 'still' ? [] : R.off > 14 ? [{ t: 'its path is not a field line', role: 'off' }].concat(ph ? [] : { t: 'it also keeps the motion it had', role: 'sum' }) : R.turn > 3 ? [{ t: 'its path bends', role: 'off' }, { t: 'the force turned on the way', role: 'sum' }] : R.back ? [{ t: 'back and forth on one line', role: 'off' }, { t: 'the force turns it back', role: 'sum' }] : [{ t: 'a straight path', role: 'off' }, { t: 'the force never turned', role: 'sum' }])); }
        if(narrow()) why.style.minHeight = Math.max(parseFloat(why.style.minHeight) || 0, why.offsetHeight) + 'px'; }
      if(quiet) return; var hid = q && !q.done; cv.setAttribute('aria-label', (tab === 'go' && !q ? 'An air table with charged balls, their field lines and a small bead. ' : 'A dish of oil and seeds with charged balls and a point. ') + (st.uni ? 'The field is ' + X.num(Math.hypot(st.uni.x, st.uni.y)) + ' newtons per coulomb, ' + X.dirWord(st.uni.x, st.uni.y) + '. ' : st.balls.map(function(b, i){ var r = Math.hypot(b.x - st.p.x, b.y - st.p.y); return 'Ball ' + (i + 1) + ', ' + (hid && q.p.ask === 'q' ? 'charge not known' : X.nC(b.q)) + ', ' + X.cm(r) + ' from the point, ' + X.dirWord(b.x - st.p.x, b.y - st.p.y) + ' of it. '; }).join('')) + (hid ? '' : 'Total field ' + X.num(X.parts(st).total.E) + ' newtons per coulomb.')); if(!q) say(cause.text()); refLater();
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function bars(){ var q = !!S.q; bar.hidden = q; go2.hidden = q || tab !== 'go'; if(q) return; var b = S.st.balls[sel]; qt.textContent = X.nC(b.q).replace(' nC', '') + ' nC'; qb.setAttribute('aria-label', 'Charge of ball ' + (sel + 1)); qm.setAttribute('aria-label', 'Less charge on ball ' + (sel + 1)); qp.setAttribute('aria-label', 'More charge on ball ' + (sel + 1)); qm.disabled = b.q <= -5; qp.disabled = b.q >= 5; ab.disabled = S.st.balls.length >= 4; ub.disabled = !past.length; [1, -1].forEach(function(k){ sb[k].setAttribute('aria-pressed', String(k === sign)); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cph-fl-p', text: 'Drag the point', side: 'left', at: function(){ return [sx(A.p.x), sy(A.p.y) + 12]; } });
    var cue2 = K.cue(layer, { key: 'cph-fl-go', text: 'Let it go', get side(){ return G && G.up ? 'below' : 'above'; }, at: function(){ var r = gb.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, ((G && G.up ? r.bottom : r.top) - z.top) / k + (G && G.up ? 6 : -6)]; } });
    var tour = K.tour({ key: 'cph-fl', label: 'Show me how', steps: [
      { id: 'point', text: 'Drag the point. Each ball’s arrow gets longer as you come closer, and the purple arrow is their total.', target: function(){ return tab === 'add' ? HP : tabs.el.querySelector('[data-v="add"]'); } },
      { id: 'ball', text: 'Drag a ball too, or give it more charge, or the other sign.', target: function(){ return HB[0]; } },
      { id: 'go', text: 'Now let a charged bead go. Try both signs, and compare its path with the field lines.', target: function(){ return tab === 'go' ? gb : tabs.el.querySelector('[data-v="go"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(tab !== 'add'){ tabs.value('add'); setTab('add'); cue.hide(false); } tour.start(true); }
    var low = null; // the table is lower than the dish on a small screen: what had to move up goes back when the student returns
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); home(); if(v === 'add' && low && JSON.stringify(S.st) === low.to) S.st = EX = low.from; low = null; var was = X.clone(S.st); head.purpose(WHY[v]); G = null; layout(true); var B = box(); if(S.st.p.y < B[1]) S.st.p.y = B[1]; S.st.balls.forEach(function(b){ if(b.y < B[1] && v === 'go' && !S.st.balls.some(function(o){ return o !== b && Math.hypot(o.x - b.x, o.y - B[1]) < 1.7; }) && Math.hypot(S.st.p.x - b.x, S.st.p.y - B[1]) > X.NEAR) b.y = B[1]; }); if(v === 'go' && JSON.stringify(S.st) !== JSON.stringify(was)) low = { from: was, to: JSON.stringify(S.st) }; change(); refHtml(); setTimeout(function(){ if(!S.q && tab === v) (v === 'add' ? cue : cue2).show(); }, K.reduced() ? 0 : 450); if(tour.active()) tour.place(); T.event('collegephysics-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'fl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ var q = X.parts(st); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">At the point now</h3>' + T.dataTable(['Ball', 'Charge', 'Distance', 'Its field', 'Sideways part', 'Up part'], st.balls.map(function(b, i){ var f = q.each[i]; return [String(i + 1), X.nC(b.q), X.cm(f.r), X.num(f.E) + ' N/C', X.num(f.x), X.num(f.y)]; }).concat([['Total', '', '', X.num(q.total.E) + ' N/C', X.num(q.total.x), X.num(q.total.y)]]), 'Parts in N/C. Right and up are positive'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The rules</h3><p><b>One charge:</b> E = k|q| / r², with k = 8.99 × 10⁹ N·m²/C². It points away from + and toward −.</p><p><b>Several charges:</b> add the arrows. Add the sideways parts, add the up parts, then E = √(E<sub>x</sub>² + E<sub>y</sub>²).</p><p><b>Force:</b> F = qE. Along the field for +, against it for −.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The numbered arrows are the fields of the numbered balls. The thin lines show the same arrows moved tip to tail. The purple arrow is their total. All arrows share one scale, which shrinks when the field gets very strong.</p><p>The seeds turn along the field, better where it is strong. They show its line, not which way along it.</p><p><b>Field lines are not paths.</b> A line shows the force at each place. The bead also keeps the speed it already has, so where a line bends, the bead swings wide.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The balls act as point charges and hold their charge evenly. The effect of the oil, the seeds and the dish on the field is left out. The bead is 0.2 g with 1 nC, slides without friction, and is too weak to move the charge on the balls. It stops when it touches one. Four lines are drawn for each nC. In a flat slice that count can be off by one or two where lines end.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function showSt(st){ S.st = st; past = []; sel = 0; home(); fresh = true; bars(); names(); G = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, pic = /arrow|zero/.test(p.type), two = /line|force/.test(p.type); q.show = false; if(!q.st) q.st = X.clone(p.st); if(p.type === 'arrow' && q.tip == null){ tipA = ((Math.round(p.key / 15) * 15 + 135) % 360); q.tip = 1; }
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; showSt(q.st);
      var form = el('form', 'fl-form'), msg = el('div', 'fl-msg'), sl = el('ol', 'fl-sol'), act = el('div', 'fl-act'), ops = [], inp = null, num = null, dir = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); if(dir) dir.classList.remove('is-no'); };
      if(p.num){ num = el('label', 'fl-num', '<span class="fl-lab">' + (p.num.unit === 'N' ? 'Force' : p.num.unit === 'nC' ? 'Charge' : 'Field') + '</span><span class="fl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.num.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(two){ var ds = p.type === 'line' ? ['left', 'right'] : ['left', 'right', 'up', 'down']; dir = el('fieldset', 'fl-seg', '<legend>Which way?</legend><div class="fl-segb">' + ds.map(function(o){ return '<label class="fl-so"><input type="radio" name="fl-dir" value="' + o + '"><span>' + o.charAt(0).toUpperCase() + o.slice(1) + '</span></label>'; }).join('') + '</div>'); form.appendChild(dir); }
      if(p.options){ var fs = el('fieldset', 'fl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fl-op', '<input type="radio" name="fl-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri fl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow(), h = on ? below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(two){ var d = dir.querySelector('input:checked'); return { v: inp.value, dir: d ? d.value : null }; } if(inp) return inp.value; if(p.type === 'arrow') return tipA; if(p.type === 'zero') return q.moved ? S.st.p.x : null; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + esc(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.map(esc).join('</li><li>') + '</li></ul>' : esc(v.why[0])) + '</div>'; if(num) num.classList.toggle('is-no', !v.bad || v.bad.v); if(dir) dir.classList.toggle('is-no', v.bad.dir); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(p.type === 'zero'){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.num.unit === 'N/C' ? X.num(two ? p.key.v : p.key) : p.num.unit === 'N' ? X.sci(p.key.v) : M.fmt(p.key, 3); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(dir){ dir.querySelectorAll('input').forEach(function(z){ z.checked = z.value === p.key.dir; z.disabled = true; }); dir.classList.remove('is-no'); dir.classList.add('is-ok'); }
        // now the picture plays the answer
        if(p.type === 'change') S.st = X.clone(p.after); if(p.type === 'zero') S.st.p.x = p.x; q.st = S.st; Z.n++; if(q.first && !shown) Z.right++; var F = X.parts(S.st).total;
        var ans = p.type === 'arrow' ? X.num(F.E) + ' N/C, ' + X.dirWord(F.x, F.y) : p.type === 'zero' ? X.cm(Math.abs(p.x - p.st.balls[0].x)) + ' from ball 1' : p.type === 'force' ? X.sci(p.key.v) + ' N, ' + p.key.dir : p.type === 'line' ? X.num(p.key.v) + ' N/C, ' + p.key.dir : p.num ? (p.num.unit === 'nC' ? M.fmt(p.key, 3) : X.num(p.key)) + ' ' + p.num.unit : p.options.filter(function(z){ return z.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + esc(ans) + '.</span></p>'; sl.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(p.type !== 'force') act.appendChild(btn('Open this in Explore', 'fl-quiet', function(){ EX = X.clone(S.st); tab = 'add'; tabs.value('add'); go('explore', true); })); if(Z.n > 1) act.appendChild(el('p', 'fl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegephysics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        bars(); q.place(); change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; pickS.value = ''; showSt(EX); setTab(tab); }
      refHtml(); if(user) T.event('collegephysics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); showSt(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = made(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ seen = en[en.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__fl = { S: S, A: A, G: function(){ return G; }, sx: sx, sy: sy, tip: function(a){ tipA = a; run(); }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, set: function(st){ EX = X.clone(st); showSt(EX); } };
  });
})();
