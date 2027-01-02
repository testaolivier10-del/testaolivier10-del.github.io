/* Confounder Lab (nutrition/tools/confounder-lab.html): docs/tools-v2-confounder-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a habit that goes with both the food and the disease can make a link that the food did not cause. Two hundred people stand
   on a terraced hillside, the two diets left and right of the steps. Tab 1: sort them by a habit; those who have it put on a cap and climb
   to the upper terrace, so like stands beside like. Tab 2: nobody chooses, chance deals out the diet to the same people.

   Whoever got the disease wears an orange shirt and stands next to the steps, so the orange bands can be compared, and the bars in the
   walls give the same shares. All bodies have one height. Percents are worked out from the people drawn (at 20,000: from the full count).
   Model: NtrMath.confounderLab. People: assets/course/people/ (drawn: scripts/people/drawn), white shirts dyed through their own mask. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.confounderLab;
  if(!T || !X) return;
  var SLUG = 'confounder-lab', esc = T.esc, PI = Math.PI, N = 200, BASE = ((document.querySelector('script[src*="course/tool-kit2.js"]') || {}).src || '').replace(/tool-kit2\.js.*$/, '') + 'people/';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#22303A', SICK = '#A63C00', CAP = '#5B3A91'; // one color per idea: got the disease, has the habit. The picture keeps them in dark mode

  /* ---- the people: four drawn adults of one height; shirts in pale colors, or dyed */
  var WHO = ['female', 'adult2', 'female2', 'adult'], FILE = { adult: 'adult-cW', adult2: 'adult2-cW', female: 'female-cX', female2: 'female2-cX' }, IMG = {}, SP = {}, SH = {}, waiting = [];
  var DYE = { sick: '#F58A3C', p0: '#FFFFFF', p1: '#D5E2EE', p2: '#F1E6CC', p3: '#D8E6D2', p4: '#E8DCE8' }, MIP = [10, 14, 19, 26, 36, 50, 70, 98, 137, 192, 268, 375];
  Object.keys(FILE).forEach(function(w){ [FILE[w], w + '-shirt'].forEach(function(f){ var i = new Image(); IMG[f] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(g){ g(); }); }; i.src = BASE + f + '.webp'; }); });
  function sprite(w, dye, cp, px){ // one person with a shadow, and a cap for who has the habit, at the next larger of a few sizes
    var m = 0; while(m < MIP.length - 1 && MIP[m] < px * 0.94) m++; var H = MIP[m], key = w + dye + (cp ? 'c' : '') + m; if(SP[key]) return SP[key]; var a = IMG[FILE[w]], k = IMG[w + '-shirt']; if(!a.ok || !k.ok) return null;
    var W = Math.round(H * 0.44), h = H * 0.975, iw = h * 0.4, x = (W - iw) / 2, v = document.createElement('canvas'), c = v.getContext('2d'); v.width = W; v.height = H; c.imageSmoothingQuality = 'high'; c.fillStyle = 'rgba(20,45,15,.32)'; c.beginPath(); c.ellipse(W / 2, H * 0.962, W * 0.36, H * 0.028, 0, 0, 7); c.fill();
    var q = document.createElement('canvas'), e = q.getContext('2d'); q.width = W; q.height = H; e.imageSmoothingQuality = 'high'; e.drawImage(a, x, 0, iw, h); if(DYE[dye] !== '#FFFFFF'){ var t = document.createElement('canvas'), d = t.getContext('2d'); t.width = W; t.height = H; d.imageSmoothingQuality = 'high'; d.drawImage(k, x, 0, iw, h); d.globalCompositeOperation = 'source-in'; d.fillStyle = DYE[dye]; d.fillRect(0, 0, W, H); e.globalCompositeOperation = 'multiply'; e.drawImage(t, 0, 0); }
    c.drawImage(q, 0, 0); if(cp){ var X0 = W / 2, r0 = h * (w === 'female' ? 0.058 : 0.053), y0 = h * (w === 'female' ? 0.052 : 0.048); c.fillStyle = '#7A4FC0'; c.beginPath(); c.arc(X0, y0, r0, PI, 0); c.closePath(); c.fill(); c.fillStyle = '#4A2C7E'; c.beginPath(); c.ellipse(X0 + r0 * 0.35, y0, r0 * 1.15, r0 * 0.24, 0, 0, 7); c.fill(); }
    return (SP[key] = v);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function byId(id){ return X.CASES.filter(function(k){ return k.id === id; })[0]; }
    // what the picture shows: c a case, sort the habit (0 to 2) or null, tr a trial or null, hide: no shares yet
    var S = { mode: 'explore', q: null, c: byId('dessert'), sort: null, tr: null, hide: false, size: 200 }, EX = { c: S.c, sort: null, tr: null }, tab = 'chose', hist = [], G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var WHY = { chose: 'Is it the food, or a habit that goes with it?', chance: 'Chance makes the groups alike, even in what nobody asked' };
    var stage = el('div', 'cf-stage'), head = K.head({ purpose: WHY.chose, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Who decides what people eat', big: true, value: 'chose', items: [{ value: 'chose', label: 'People choose', short: 'People choose' }, { value: 'chance', label: 'Let chance choose', short: 'Chance' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'cf-scene', '<svg class="cf-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cf-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'cf-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this shows' }), why = el('div', 'cf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'cf-bar'), foot = el('div', 'cf-foot'); layer.el.appendChild(bar); layer.el.appendChild(foot);
    function pickCase(c){ S.c = c; S.sort = null; S.tr = null; hist = []; first(); tour.did('case'); update(); T.event('nutrition-tool-use', { tool: SLUG, what: c.id }); }
    function pickSort(k){ S.sort = S.sort === k ? null : k; first(); tour.did('sort'); if(S.q) S.q.touched(); update(); }
    function deal(){ S.tr = X.trial(S.c, S.size, M.rng(1 + Math.floor(Math.random() * 1e9))); hist.push({ n: S.size, d: S.tr.diff }); if(hist.length > 60) hist.shift(); first(); tour.did('deal'); update(); T.event('nutrition-tool-use', { tool: SLUG, what: 'deal-' + S.size }); }
    function refocus(host, sel){ var n = host.querySelector(sel); if(n) n.focus({ preventScroll: true }); }
    function paintBar(){
      bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return; var L = X.CASES;
      if(G && G.W < 900){ var e = el('select', 'cf-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === S.c ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Study'); e.addEventListener('change', function(){ pickCase(byId(e.value)); refocus(bar, 'select'); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Study'); L.forEach(function(k){ var b = el('button', 'cf-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k === S.c)); b.addEventListener('click', function(){ pickCase(k); refocus(bar, '[aria-pressed="true"]'); }); bar.appendChild(b); });
    }
    function sorts(){ return !S.q && tab === 'chose' || !!S.q && S.q.p.free && !S.q.done; }
    function paintFoot(){
      foot.innerHTML = ''; var on = sorts(), ch = !S.q && tab === 'chance'; foot.hidden = !on && !ch; foot.setAttribute('role', 'group');
      if(on){ foot.setAttribute('aria-label', 'Sort the people by a habit'); foot.appendChild(el('span', 'cf-lab', 'Sort by')); S.c.traits.forEach(function(id, k){ var b = el('button', 'cf-sort', '<i class="cf-cap" aria-hidden="true"></i>' + esc(G && G.ph && id === 'bp' ? 'Pressure' : X.TR[id].tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(S.sort === k)); b.addEventListener('click', function(){ pickSort(k); refocus(foot, '.cf-sort:nth-of-type(' + (k + 1) + ')'); }); foot.appendChild(b); }); }
      if(ch){ foot.setAttribute('aria-label', 'Deal the diets by chance'); var d = el('button', 'cf-deal', S.tr ? 'Deal again' : 'Deal'); d.type = 'button'; d.addEventListener('click', function(){ deal(); refocus(foot, '.cf-deal'); }); foot.appendChild(d); [20, 200, 20000].forEach(function(n){ var b = el('button', 'cf-n', X.num(n) + (G && G.ph && n !== 20 ? '' : ' people')); b.type = 'button'; b.setAttribute('aria-label', X.num(n) + ' people in the trial'); b.setAttribute('aria-pressed', String(S.size === n)); b.addEventListener('click', function(){ S.size = n; tour.did('size'); deal(); refocus(foot, '.cf-n[aria-pressed="true"]'); }); foot.appendChild(b); }); }
    }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(450, vh - 40) + 'px'; return; }
      if(S.q){ scene.style.height = (S.q.p.free ? (ph ? 470 : 560) : ph ? 380 : 470) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.32) - (ph ? 104 : 112)), ph ? 500 : 560, ph ? 620 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var ph = W < 560, ch = !S.q && tab === 'chance', g = { W: W, H: H, ph: ph, q: !!S.q, chance: ch }, y = S.q ? 10 : 58;
      g.fy = H - (sorts() || ch ? 62 : 0); g.by = g.fy - (ch ? (ph ? 50 : 56) : 0); g.ny = y + (ph ? 14 : 17); g.yA = g.ny + (ph ? 18 : 22); g.wf = ph ? 32 : 38; g.lh = ph ? 25 : 28; g.cg = ph ? 36 : 58; g.m = ph ? 5 : 22; g.cx = W / 2; g.sky = Math.max(g.yA + 6, H * (S.q ? 0.17 : ph ? 0.2 : 0.24)); G = g;
      bg = null; still = null; paintBar(); paintFoot(); if(A.P){ aim(); place(); } paint(); if(cue.active()) cue.place();
    }
    /* one or two terraces: { top, base (feet of the front row), wall (top of the wall) } */
    function terraces(){ var g = G, two = S.sort != null && !S.tr, end = g.by, Ha = end - g.yA; if(!two) return [{ top: g.yA, base: end - g.wf - 5, wall: end - g.wf }]; var mid = g.yA + Ha / 2; return [{ top: g.yA, base: mid - g.wf - 5, wall: mid - g.wf }, { top: mid, base: end - g.wf - 5, wall: end - g.wf }]; }

    /* ================================================================ what the picture shows now */
    var A = { P: null, wall: 1, wallT: 1, bars: [[0, 0], [0, 0]], barT: [[0, 0], [0, 0]], drawn: 0, two: false, note: 1 }, raf = 0, last = 0, now0 = 0, seen = true, busy = false, still = null;
    function list(){ return S.tr ? S.tr.L : X.people(S.c); }
    function rowsNow(){ // the shares of every terrace: [{ name, g: [without, with], rr }]
      if(S.tr) return [{ name: null, g: S.tr.arms, rr: S.tr.arms[0].p ? S.tr.arms[1].p / S.tr.arms[0].p : NaN }]; return X.table(X.people(S.c), S.sort).map(function(t){ var h = S.sort == null ? null : X.trait(S.c, S.sort), lb = S.q && S.q.p.label && S.sort === 0 ? S.q.p.label : null; return { name: h ? (lb ? (t.yes ? lb : 'Without it') : t.yes ? h.yes : h.no) : null, g: t.g, rr: t.rr }; });
    }
    function capOf(p){ if(S.tr) return !S.q && p.t[0]; if(S.sort != null) return p.t[S.sort]; return !S.q && tab === 'chance' && p.t[0]; }
    function aim(){ // everybody's place: left of the steps with the food (or habit) under study, right without it; the sick next to the steps
      var g = G, Te = terraces(), L = list(), R = rowsNow(), two = Te.length > 1, on = {}, most = 0, cell = [[[], []], [[], []]]; L.forEach(function(p){ cell[two && !p.t[S.sort] ? 1 : 0][p.d].push(p); }); cell.forEach(function(c){ c.forEach(function(b){ most = Math.max(most, b.length); b.sort(function(p, q){ return (q.y ? 1 : 0) - (p.y ? 1 : 0) || p.i - q.i; }); }); });
      var room = g.W / 2 - g.m - (g.ph ? 9 : 20), hz = Te[0].base - Te[0].top - g.lh * (two || !S.q ? 1 : 0.4), best = 0, nr = 1; for(var r = 1; r < 16; r++){ var h = Math.min(room / (Math.ceil(most / r) + 0.4) / 0.33, hz / ((r - 1) * 0.4 + 1), g.ph ? 120 : 170); if(h > best){ best = h; nr = r; } } var dx = best * 0.33, dy = best * 0.4; g.h = best;
      cell.forEach(function(c, t){ c.forEach(function(b, d){ var sg = d ? -1 : 1; b.forEach(function(p, k){ var q = A.P[p.i], col = Math.floor(k / nr), row = k % nr; on[p.i] = 1; q.tx = g.cx + sg * ((g.ph ? 9 : 20) + (col + 0.5 + (row % 2 ? 0.28 : 0) + (rnd(p.i, 3) - 0.5) * 0.1) * dx); q.ty = Te[t].base - (nr - 1 - row) * dy; q.th = best; q.show = 1; var c1 = (p.y ? 'sick' : 'p' + q.t) + (capOf(p) ? '+' : ''); if(c1 !== q.c){ q.was = q.c; q.c = c1; q.a = q.was ? 0 : 1; } q.wait = rnd(p.i, 7) * 0.28; }); }); });
      A.P.forEach(function(q, i){ if(!on[i]) q.show = 0; }); A.two = two; A.wallT = two ? Te[0].wall : Te[0].wall; A.Te = Te; A.R = R; A.barT = [0, 1].map(function(t){ var x = R[t]; return x && !S.hide ? [x.g[0].p, x.g[1].p] : [0, 0]; }); key0 = keyNow();
    }
    var key0 = ''; function keyNow(){ return [S.c.id, S.sort, S.hide, S.tr ? S.tr.arms.map(function(a){ return a.y + '/' + a.n; }).join() + hist.length : '', S.q ? S.q.seed : ''].join('|'); }
    function place(){ A.P.forEach(function(p){ if(p.show || !p.h){ p.x = p.tx || G.cx; p.y = p.ty || G.by; p.h = p.th || G.h; } p.a = 1; p.v = p.show; p.wait = 0; p.go = 0; }); A.wall = A.wallT; A.bars = A.barT.map(function(b){ return b.slice(); }); A.split = A.two ? 1 : 0; A.note = 1; busy = false; }
    function people0(){ A.P = []; for(var i = 0; i < N; i++) A.P.push({ w: WHO[Math.floor(rnd(i, 1) * 4)], t: Math.floor(rnd(i, 2) * 5), c: null, a: 1, v: 1, show: 1, wait: 0, k: 3.4 + rnd(i, 5) * 2.4 }); A.split = 0; }
    function update(){ if(!A.P) people0(); if(!G){ layout(true); if(!G) return; aim(); place(); words(); paint(); paintFoot(); return; } paintBar(); paintFoot(); change(); }
    var old = null; function fade(){ // motion off: a short cross fade, nobody walks
      if(!G || old) return; old = { c: document.createElement('canvas'), a: 1, t: 0 }; old.c.width = cv.width; old.c.height = cv.height; old.c.getContext('2d').drawImage(cv, 0, 0); function step(t){ if(!old) return; if(old.t) old.a -= Math.min(60, t - old.t) / 240; old.t = t; if(old.a <= 0) old = null; paint(); if(old) requestAnimationFrame(step); } requestAnimationFrame(step); }
    function change(){ var k = keyNow() !== key0; if(K.reduced()){ if(k) fade(); aim(); place(); words(); paint(); return; } if(k){ aim(); busy = true; A.note = 0; } words(); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(a, b, f, e){ var d = b - a; return Math.abs(d) < e ? b : a + d * f; }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !A.P) return; if(K.reduced()){ aim(); place(); words(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt;
      if(!busy && A.note >= 1 && now0 - A.drawn < 0.045){ raf = requestAnimationFrame(tick); return; } A.drawn = now0;
      if(busy){ var on = false; A.P.forEach(function(p){ if(p.wait > 0){ p.wait -= dt; on = true; return; } if(p.a < 1){ p.a = Math.min(1, p.a + dt / 0.25); on = true; } if(p.v !== p.show){ p.v = p.v < p.show ? Math.min(1, p.v + dt / 0.35) : Math.max(0, p.v - dt / 0.35); on = true; if(p.show && p.v <= dt / 0.35 + 1e-9){ p.x = p.tx; p.y = p.ty; p.h = p.th; } } if(!p.show) return; var f = Math.min(1, dt * p.k), x = near(p.x, p.tx, f, 0.4), y = near(p.y, p.ty, f, 0.4); p.go = Math.abs(p.tx - x) + Math.abs(p.ty - y) > 5 ? 1 : 0; if(x !== p.x || y !== p.y || p.h !== p.th) on = true; p.x = x; p.y = y; p.h = near(p.h, p.th, f, 0.2); });
        var g = Math.min(1, dt * 5), sp = near(A.split, A.two ? 1 : 0, g, 0.004); if(sp !== A.split) on = true; A.split = sp; [0, 1].forEach(function(t){ [0, 1].forEach(function(d){ var v = near(A.bars[t][d], A.barT[t][d], g, 0.05); if(v !== A.bars[t][d]) on = true; A.bars[t][d] = v; }); }); if(!on){ busy = false; still = null; words(); } }
      else if(A.note < 1) A.note = Math.min(1, A.note + dt / 0.25);
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function width(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.2; }
    function chip(c, t, x, y, col, px, solid, al, cap){ var w = width(c, t, px) + (cap ? px * 1.85 : 0), h = px * 1.72, x0 = clamp(al === 'left' ? x : al === 'right' ? x - w : x - w / 2, 3, G.W - w - 3); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); if(cap) capIcon(c, x0 + px * 1.3, y + px * 0.28, px * 0.62, solid); c.fillStyle = solid ? '#fff' : col; c.font = '900 ' + px + 'px ' + font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.6 + (cap ? px * 1.85 : 0), y + 0.8); return w; }
    function capIcon(c, x, y, r, lite){ c.fillStyle = lite ? '#D9C8F5' : '#7A4FC0'; c.beginPath(); c.arc(x, y, r, PI, 0); c.closePath(); c.fill(); c.fillStyle = lite ? '#fff' : '#4A2C7E'; c.beginPath(); c.ellipse(x + r * 0.35, y, r * 1.15, r * 0.24, 0, 0, 7); c.fill(); }
    function drawBg(){ // late afternoon over a bay: hills, a small town, cypresses, and the hillside with its lowest wall
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, b = G.sky, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); var u = G.ph ? 0.55 : 1; c.fillStyle = lin(c, 0, b, [[0, '#7FB9E6'], [0.6, '#CFE6EE'], [1, '#FBE6C2']]); c.fillRect(0, 0, W, b + 2);
      c.fillStyle = 'rgba(255,240,196,.95)'; c.beginPath(); c.arc(W * 0.86, b * 0.42, 17 * u, 0, 7); c.fill(); c.fillStyle = lin(c, b - 30 * u, b, [[0, '#5FA3C8'], [1, '#8CC3D6']]); c.fillRect(0, b - 30 * u, W, 32 * u); c.fillStyle = 'rgba(255,246,214,.5)'; for(i = 0; i < 14; i++) c.fillRect(W * 0.86 - 40 * u + rnd(i, 4) * 70 * u, b - 27 * u + i * 2 * u, (12 + rnd(i, 5) * 22) * u, 1.3);
      [['#A9BFCB', 34, 0.5, 0], ['#8FB09A', 24, 1.7, 1]].forEach(function(q){ c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, b + 3); for(x = 0; x <= W * 0.72; x += 10) c.lineTo(x, b - (q[1] + Math.sin(x * 0.008 + q[2] * 3) * 18 + Math.sin(x * 0.021 + q[3]) * 6) * u * (1 - x / (W * 0.72))); c.lineTo(W * 0.72, b + 3); c.closePath(); c.fill(); });
      for(i = 0; i < 13; i++){ var hx = W * (0.1 + i * 0.027), hh = (13 + rnd(i, 6) * 13) * u, hw = (15 + rnd(i, 7) * 10) * u, hy = b + 1 - (1 - Math.abs(i - 6) / 7) * 15 * u; c.fillStyle = ['#F7E7CF', '#F2D3B0', '#EFC7A5', '#FBF1E0'][i % 4]; c.fillRect(hx, hy - hh, hw, hh + 16 * u); c.fillStyle = '#C2683F'; c.beginPath(); c.moveTo(hx - 2, hy - hh); c.lineTo(hx + hw / 2, hy - hh - 6 * u); c.lineTo(hx + hw + 2, hy - hh); c.closePath(); c.fill(); c.fillStyle = 'rgba(90,70,60,.55)'; c.fillRect(hx + hw * 0.4, hy - hh * 0.65, 2.6 * u, 4 * u); }
      c.fillStyle = lin(c, b, H, [[0, '#B9C06B'], [0.25, '#A5B35A'], [1, '#7F9643']]); c.beginPath(); c.moveTo(0, b - 2); for(x = 0; x <= W; x += 14) c.lineTo(x, b - 2 + Math.sin(x * 0.012) * 2.5); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      for(i = 0; i < (G.ph ? 60 : 150); i++){ var gx = rnd(i, 21) * W, gy = mix(b + 8, G.by, rnd(i, 22)); c.strokeStyle = i % 3 ? 'rgba(84,104,38,.42)' : 'rgba(228,222,140,.5)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(gx - 2.5, gy - 4); c.lineTo(gx, gy); c.lineTo(gx + 2.5, gy - 5); c.stroke(); }
      [0.02, 0.055, 0.945, 0.985].forEach(function(f, k){ cypress(c, W * f, b + 6 + (k % 2) * 4, (62 + k * 6) * u); }); if(!G.ph) [0.36, 0.41, 0.6].forEach(function(f, k){ olive(c, W * f, b + 3, 34 + k * 4); });
      if(G.fy < H || G.by < G.fy){ c.fillStyle = lin(c, G.by, H, [[0, '#FFF9EA'], [1, '#F3E7CB']]); c.fillRect(0, G.by, W, H - G.by); } return v;
    }
    function cypress(c, x, y, h){ c.fillStyle = '#5B4630'; c.fillRect(x - 1.5, y - 6, 3, 6); c.fillStyle = '#2F5F40'; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + h * 0.17, y - h * 0.35, x + h * 0.06, y - 4); c.lineTo(x - h * 0.06, y - 4); c.quadraticCurveTo(x - h * 0.17, y - h * 0.35, x, y - h); c.fill(); c.fillStyle = 'rgba(255,255,210,.14)'; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + h * 0.16, y - h * 0.35, x + h * 0.05, y - 5); c.lineTo(x + h * 0.01, y - 5); c.closePath(); c.fill(); }
    function olive(c, x, y, h){ c.fillStyle = '#6B533B'; c.fillRect(x - 2, y - h * 0.45, 4, h * 0.45); [[0, -0.7, 0.28], [-0.24, -0.55, 0.2], [0.24, -0.56, 0.21]].forEach(function(q, k){ c.fillStyle = ['#8DA56B', '#7B955C', '#9DB37A'][k]; c.beginPath(); c.arc(x + q[0] * h, y + q[1] * h, q[2] * h, 0, 7); c.fill(); }); }
    function clouds(c){ var t = K.reduced() ? 20 : now0; for(var i = 0; i < 4; i++){ var x = ((i * 0.29 * G.W + t * (3 + i)) % (G.W + 160)) - 80, y = G.sky * (0.16 + (i % 2) * 0.2), s = (G.ph ? 0.55 : 0.95) * (0.8 + (i % 3) * 0.2); c.fillStyle = 'rgba(255,250,240,.85)'; [[0, 0, 13], [16, -7, 17], [34, -1, 14], [18, 4, 15]].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, 7); c.fill(); }); } }
    var WL = {}; function wallPic(){ // one dry stone wall, drawn once for each size
      var k = G.W + '|' + G.wf + '|' + dpr; if(WL[k]) return WL[k]; var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, h = G.wf, y, i = 0, R = 3; v.width = Math.round(W * dpr); v.height = Math.round((h + 3) * dpr); c.scale(dpr, dpr); c.fillStyle = '#8C7B62'; c.fillRect(0, 0, W, h); for(y = 0; y < R; y++){ var x = -rnd(y, 9) * 20; while(x < W){ var w = 20 + rnd(i, 8) * 30; c.fillStyle = ['#C9B896', '#BBA886', '#D3C4A4', '#B4A07E'][Math.floor(rnd(i, 10) * 4)]; rr(c, x + 1, y * h / R + 1, w - 2, h / R - 2, 3); c.fill(); c.fillStyle = 'rgba(255,255,240,.28)'; c.fillRect(x + 3, y * h / R + 1.5, w - 7, 1.5); x += w; i++; } } c.fillStyle = '#E4D8BC'; c.fillRect(0, 0, W, 4); c.fillStyle = 'rgba(40,30,10,.28)'; c.fillRect(0, h, W, 3); return (WL[k] = v);
    }
    function steps(c, y0, y1){ var w = G.ph ? 7 : 15, n = Math.max(2, Math.round((y1 - y0) / (G.ph ? 9 : 13))); for(var i = 0; i < n; i++){ var y = mix(y0, y1, i / n), h = (y1 - y0) / n; c.fillStyle = i % 2 ? '#E9DEC4' : '#DCCFB1'; c.fillRect(G.cx - w, y, w * 2, h + 0.5); c.fillStyle = 'rgba(80,60,30,.25)'; c.fillRect(G.cx - w, y + h - 1.3, w * 2, 1.3); } }
    function wall(c, y, t, alpha){ // a wall with the two shares let into it, both growing away from the steps
      c.globalAlpha = 1; c.drawImage(wallPic(), 0, y, G.W, G.wf + 3); var g = G, R = A.R[t], len = g.W / 2 - g.cg - g.m, bh = g.ph ? 15 : 18, by = y + (g.wf + 4 - bh) / 2, px = g.ph ? 12.5 : 14.5; if(!R && !(A.bars[t][0] > 0.1 || A.bars[t][1] > 0.1)) return;
      [0, 1].forEach(function(d){ var sg = d ? -1 : 1, x0 = g.cx + sg * g.cg, w = len * A.bars[t][d] / 100; c.fillStyle = 'rgba(52,40,24,.62)'; rr(c, d ? x0 - len : x0, by, len, bh, 4); c.fill(); if(w > 0.5){ c.fillStyle = lin(c, by, by + bh, [[0, '#FFA45C'], [1, '#EE7A28']]); rr(c, d ? x0 - w : x0, by, w, bh, 3); c.fill(); }
        if(R && !S.hide && !busy && A.note > 0){ c.globalAlpha = A.note * alpha; var q = R.g[d], many = q.n > 200 || S.q, lab = X.num(q.p, q.p < 10 && q.p % 1 ? 1 : 0) + '%' + (g.W < 760 || S.q ? '' : '  (' + X.num(q.y) + ' of ' + X.num(q.n) + ')'); text(c, lab, x0 + sg * (w + 7), by + bh / 2 + 0.6, px, '#fff', d ? 'right' : 'left', 900); c.globalAlpha = 1; } });
      if(R && !S.hide && !busy && A.note > 0 && isFinite(R.rr)){ c.globalAlpha = A.note * alpha; chip(c, g.ph ? '× ' + X.num(R.rr, R.rr < 10 ? 1 : 0) : 'ratio ' + X.num(R.rr, R.rr < 10 ? 1 : 0), g.cx, by + bh / 2, INK, g.ph ? 12 : 14, false); c.globalAlpha = 1; }
    }
    function wisp(c, p){ // smoke over those who smoke
      if(p.h < 34) return; var t = K.reduced() ? rnd(p.w2, 1) * 6 : now0 * 0.7 + rnd(p.w2, 1) * 9, h = p.h; c.lineCap = 'round'; for(var i = 0; i < 3; i++){ var u = (t + i / 3) % 1, x = p.x + h * 0.06 + Math.sin(u * 6 + i) * h * 0.018, y = p.y - h * (0.9 + u * 0.2); c.fillStyle = 'rgba(244,246,248,' + (0.95 * (1 - u)).toFixed(2) + ')'; c.beginPath(); c.arc(x, y, h * (0.012 + u * 0.03), 0, 7); c.fill(); } }
    function paint(){
      if(!G || !A.P || !A.P[0].h && A.P[0].h !== 0) return; var c = cx, g = G; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); clouds(c);
      var end = g.by - g.wf, midT = g.yA + (g.by - g.yA) / 2 - g.wf, my = mix(end, midT, ease(A.split)); steps(c, g.yA + 8, end); // the upper wall rises out of the lower one
      var sm = S.sort != null && !S.tr && S.c.traits[S.sort] === 'smoke' && !(S.q && S.q.p.label) || S.tr && !S.q && S.c.traits[0] === 'smoke', ord = A.P.slice().sort(function(a, b){ return a.y - b.y; }), k = 0, up = A.split > 0.02;
      function one(p){ if(p.v <= 0) return; var bob = p.go ? Math.abs(Math.sin(now0 * 12 + p.k * 9)) * p.h * 0.03 : 0, w = p.h * 0.44, y = p.y - p.h * 0.962 - bob, cp = /\+$/.test(p.c), a = sprite(p.w, p.c.replace('+', ''), cp, p.h * dpr); if(!a) return; if(p.a < 1 && p.was){ c.globalAlpha = p.v; var o = sprite(p.w, p.was.replace('+', ''), /\+$/.test(p.was), p.h * dpr); if(o) c.drawImage(o, p.x - w / 2, y, w, p.h); } c.globalAlpha = p.v * p.a; c.drawImage(a, p.x - w / 2, y, w, p.h); c.globalAlpha = 1; if(sm && cp && p.a >= 1) wisp(c, p); }
      if(up){ for(; k < ord.length && ord[k].y <= my + 6; k++) one(ord[k]); c.save(); c.beginPath(); c.rect(0, 0, g.W, end + 1); c.clip(); wall(c, my, A.two ? 0 : 1, A.two ? 1 : 0); c.restore(); } for(; k < ord.length; k++) one(ord[k]); wall(c, end, A.two ? 1 : 0, 1);
      if(old && old.c.width === cv.width && old.c.height === cv.height){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(old.a, 0, 1); c.drawImage(old.c, 0, 0); c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
      labels(c); if(g.chance) strip(c);
    }
    function labels(c){
      var g = G, px = g.ph ? 12.5 : g.W < 760 ? 14 : 16, hw = g.W / 2 - g.m; [1, 0].forEach(function(d){ var t = d ? S.c.g1 : S.c.g0, q = px, rm = g.ph && S.q ? hw - 44 : hw - 4, w; while(q > 10 && width(c, t, q) > rm) q -= 0.5; w = width(c, t, q); chip(c, t, g.ph && S.q ? (d ? g.m : g.W - g.m) : d ? g.cx - g.W / 4 : g.cx + g.W / 4, g.ny, INK, q, true, g.ph && S.q ? (d ? 'left' : 'right') : 'center'); });
      var top = g.ph && !S.q, sick = X.cap(S.c.dis.replace(/^a /, '')), sx = top ? g.W - 6 : g.cx, sq = g.ph ? 12.5 : g.W < 760 ? 13 : 15; if(top) sick = 'Orange: ' + S.c.dis.replace(/^a /, ''); chip(c, sick, sx, top ? 29 : g.ny, SICK, sq, true, top ? 'right' : 'center');
      if(!busy && A.note > 0){ c.globalAlpha = A.note; if(A.two) A.Te.forEach(function(e, t){ chip(c, A.R[t].name, g.cx, e.top + g.lh / 2 + 2, CAP, g.ph ? 12.5 : 14.5, !t, 'center', !t); }); else if(g.chance){ var h = X.trait(S.c, 0); chip(c, h.yes, g.cx, g.yA + g.lh / 2 + 2, CAP, g.ph ? 12.5 : 14.5, true, 'center', true); if(S.size > 200 && S.tr) chip(c, 'each stands for 100', g.cx, g.yA + g.lh / 2 + (g.ph ? 27 : 32), INK, g.ph ? 12 : 13.5); } c.globalAlpha = 1; }
    }
    function strip(c){ // every deal so far leaves a mark: the difference between the groups, in points
      var g = G, x0 = g.m + (g.ph ? 14 : 40), x1 = g.W - x0, y = g.by + (g.ph ? 25 : 28), X1 = function(v){ return mix(x0, x1, (clamp(v, -60, 60) + 60) / 120); }, px = g.ph ? 12 : 13; c.fillStyle = '#C7A767'; c.fillRect(0, g.by, g.W, 3); c.fillStyle = '#8A744A'; c.fillRect(x0, y - 1, x1 - x0, 2); [-60, -40, -20, 0, 20, 40, 60].forEach(function(v){ var x = X1(v); c.fillStyle = v ? '#8A744A' : INK; c.fillRect(x - (v ? 1 : 1.5), y - (v ? 5 : 15), v ? 2 : 3, v ? 10 : 22); text(c, v ? (v > 0 ? '+' : '−') + Math.abs(v) : 'no gap', x, y + 15, px, v ? '#5B4A28' : INK, 'center'); });
      var B = {}; hist.forEach(function(o, i){ var x = X1(o.d), b = Math.round(x / 9) + '', n = B[b] = (B[b] || 0) + 1, now = i === hist.length - 1; if(now && busy) return; c.beginPath(); c.arc(x, y - 3 - (n - 1) % 4 * 4.5, now ? 6 : 4, 0, 7); c.fillStyle = now ? '#D8480F' : o.n === 20 ? '#F3B98F' : o.n === 200 ? '#E58A4B' : '#A63C00'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); });
      if(!hist.length) text(c, 'Each deal leaves a mark here: the gap in points', g.cx, g.by + 12, px, '#5B4A28', 'center', 800, '#FFF9EA');
    }

    /* ---- words */
    function plain(t){ return t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); }
    function words(){
      var q = S.q, R = rowsNow(), al = 'Two groups of people on a terraced hillside: ' + S.c.g1.toLowerCase() + ' on the left, ' + S.c.g0.toLowerCase() + ' on the right. ' + (S.hide ? 'The shares are not shown yet.' : R.map(function(r){ return (r.name ? r.name + ': ' : '') + X.num(r.g[1].p) + '% against ' + X.num(r.g[0].p) + '% got ' + S.c.dis + '.'; }).join(' ')); cv.setAttribute('aria-label', al); if(q) return;
      var t = busy ? (S.tr ? 'Chance is dealing out who gets which diet.' : S.sort == null ? 'Everyone comes back together.' : 'People sort themselves by ' + X.trait(S.c, S.sort).it + '.') : tab === 'chance' ? X.saysTrial(S.c, S.tr) : X.says(S.c, S.sort); cause.say(t); if(!busy) say(plain(t)); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ if(!n) return [40, 40]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top - z.top) / f + 22]; }
    var cue = K.cue(layer, { key: 'ntr-cf', text: 'Sort them by smoking', side: 'above', at: function(){ return [at(foot.querySelector('.cf-sort'))[0], G ? G.by - G.wf + 26 : 40]; } });
    var tour = K.tour({ key: 'ntr-cf', label: 'Show me how', steps: [
      { id: 'sort', text: 'Sort the people by a habit. Then compare the two bars in each wall.', target: function(){ return tab === 'chose' ? foot : tabs.el.querySelector('[data-v="chose"]'); } },
      { id: 'case', text: 'Try another study. In one of them the food does more than it seemed.', target: function(){ return bar; } },
      { id: 'deal', text: 'Now let chance decide who eats what, and count the caps on both sides.', target: function(){ return tab === 'chance' ? foot.querySelector('.cf-deal') : tabs.el.querySelector('[data-v="chance"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(tab !== 'chose'){ tabs.value('chose'); setTab('chose'); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); S.tr = null; S.sort = null; hist = []; head.purpose(WHY[v]); G = null; layout(true); if(G){ aim(); place(); words(); paint(); } if(tour.active()) tour.place(); T.event('nutrition-tool-mode', { tool: SLUG, mode: v }); run(); }
    var ref = el('div', 'cf-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = ''; if(!S.q){ var c = S.c, R = rowsNow(); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">' + esc(c.tab) + ', in numbers</h3>' + T.dataTable(['Who', esc(c.g1), esc(c.g0), 'Risk ratio'], R.map(function(r){ return [esc(r.name || 'Everyone')].concat([1, 0].map(function(d){ return X.num(r.g[d].y) + ' of ' + X.num(r.g[d].n) + ' (' + X.num(r.g[d].p) + '%)'; }), [isFinite(r.rr) ? X.num(r.rr, 2) : 'none']); }), 'Got ' + c.dis + '. Invented numbers'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Confounder:</b> something that goes with both the food and the disease, and is not brought on by the food. It can make a false link, hide a real one or turn it around.</p><p><b>Risk ratio:</b> the risk on the left divided by the risk on the right. 1 means no difference.</p><p><b>Sorting</b> (stratifying) compares like with like. Researchers call the result adjusted.</p><p><b>A step on the way</b> (mediator) goes with both too, but the food brings it on. Sorting by it hides what the food does. The numbers of “No dessert” and “Salty snacks” are the same: only knowing what comes first tells a confounder from a step.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All towns, foods, diseases and numbers are invented, and the risks are far higher than in most real studies so that they can be seen with 200 people. Every habit is yes or no. The groups of the first tab are dealt so that the shares are exact; in a real study luck would blur them. Real studies can sort only by what they asked. They cannot sort by a habit that nobody thought of.</p><p><b>Chance:</b> the same 200 people get their diet by a shuffle, and their own habits come along. With 20, the first 20 of the shuffle take part. With 20,000, the counts are drawn with the luck of a group that large, and each person in the picture stands for 100. Everyone sticks to the diet, which real people often do not.</p>' +
        '<h3 class="ls-title-l">Source</h3><p>“No dessert” follows the invented example in the lesson How nutrition is studied, with higher risks and another illness.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cf-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    var HIDE = { inside: 1, role: 1, claim: 1, luck: 1 }; function look(q){ var p = q.p; S.c = p.c; S.tr = p.tr || null; S.sort = q.done ? p.end : p.sort; S.hide = !q.done && !!HIDE[p.type]; }
    function openQ(){
      var q = S.q, p = q.p; q.show = false; look(q);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; A.P = null; G = null; bg = null; update(); run();
      var form = el('form', 'cf-form'), msg = el('div', 'cf-msg'), sol = el('ol', 'cf-sol'), act = el('div', 'cf-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.table) form.appendChild(tableOf(p)); if(p.rows) form.appendChild(rowsOf(p));
      if(!p.options){ num = el('label', 'cf-num', '<span class="cf-l">' + p.lab + '</span><span class="cf-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'cf-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'cf-op', '<input type="radio" name="cf-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri cf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done; var h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.ask === 'risk' ? 1 : 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? X.num(p.key, p.ask === 'risk' ? 1 : 2) + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'cf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        look(q); q.place(); layout(true); update(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function tab2(head, rows, cap){ return el('div', 'cf-tab', '<table><caption>' + cap + '</caption><thead><tr>' + head.map(function(x){ return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function(r){ return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table>'); }
    function tableOf(p){ return tab2(['', p.c.g1, p.c.g0], p.table.map(function(x){ return [x.name].concat([1, 0].map(function(d){ return X.num(x.g[d].y) + ' of ' + X.num(x.g[d].n); })); }), 'Got ' + p.c.dis); }
    function rowsOf(p){ return tab2(['', p.c.g1, p.c.g0], p.rows.map(function(x){ return [x[0], X.num(x[1]) + '%', X.num(x[2]) + '%']; }), 'Got ' + p.c.dis); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz && user !== null && !S.q) EX = { c: S.c, sort: S.sort, tr: S.tr }; if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.c = EX.c; S.sort = EX.sort; S.tr = EX.tr; S.hide = false; A.P = null; G = null; bg = null; update(); run(); if(tab === 'chose') cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    waiting.push(function(){ if(G){ SP = {}; still = null; paint(); } });
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cf-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); update(); run(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ if(!G) update(); else layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__cf = { S: S, A: A, G: function(){ return G; }, rows: rowsNow, list: list, busy: function(){ return busy; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
