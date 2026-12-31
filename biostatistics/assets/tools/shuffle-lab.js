/* Shuffle Lab (biostatistics/tools/shuffle-lab.html): docs/tools-v2-shuffle-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a p-value is how often chance alone does this well.

   A garden bench with named pots. "Shuffle" lifts the names off, mixes them in the air and lands them on other pots; no plant ever changes. The new gap
   drops as a tile on the pile below, between two gates that stand at the real gap. Tiles at a gate or beyond are red, and their share is p.
   S holds the study, who holds which name now, and the pile; A holds what is still moving. Averages, tiles, counts and the sentence all read S.
   Model: BstMath.shuffleLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BstTools, M = window.BstMath, K = window.LevlKit2, X = M && M.shuffleLab;
  if(!T || !X) return;
  var SLUG = 'shuffle-lab', esc = T.esc;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1F2A33', NAME = ['#B4600A', '#2B5C9E'], PALE = ['#FFE7BF', '#DCEAFB'], HIT = '#C93A1E'; // treated, not treated; as big as the real gap

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); c.fillStyle = col; c.fill(); }
  function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function leaf(c, x, y, l, a, col){ c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, l * 0.3, 0, 0); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, -l * 0.06, 0, 0); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.restore(); }
  function pot(c, x, y, p, h){ dot(c, x, y, p * 1.12, p * 0.2, 'rgba(30,20,5,.35)'); poly(c, [x - p, y - h, x + p, y - h, x + p * 0.74, y, x - p * 0.74, y], '#C06A3E'); poly(c, [x + p * 0.25, y - h, x + p, y - h, x + p * 0.74, y, x + p * 0.2, y], '#A3532C'); rr(c, x - p * 1.12, y - h - h * 0.05, p * 2.24, h * 0.26, 2, '#D88256'); rr(c, x - p * 1.12, y - h - h * 0.05, p * 2.24, h * 0.08, 2, '#EBA077'); }
  function plant(c, x, by, h, w, i, sw, kind){ // by: the soil; h: from the soil to the tip, true to scale
    var l = clamp(w * 0.32, 7, 30), top = kind === 'sun' ? clamp(w * 0.2, 6, 17) : 0, n = Math.max(2, Math.round(h / Math.max(11, l * 0.78))), k, d = (rnd(i, 1) - 0.5) * w * 0.12; function sx(t){ return x + d * t * t + sw * t * t; }
    c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + d * 0.1, by - h * 0.5, sx(1), by - h + top); c.lineWidth = clamp(w * 0.055, 1.6, 5); c.strokeStyle = kind === 'sun' ? '#5E8F3A' : '#4C8A3A'; c.lineCap = 'round'; c.stroke();
    for(k = 1; k <= n; k++){ var t = k / n * (kind === 'sun' ? 0.78 : 0.95), z = l * mix(1.05, 0.6, t) * Math.min(1, h / (l * 1.4)), s = (k + i) % 2 ? 1 : -1, col = ['#5DA544', '#4E9640', '#6DB352'][(i + k) % 3]; leaf(c, sx(t), by - h * t, z, s > 0 ? -0.42 : Math.PI + 0.42, col); if(k < n) leaf(c, sx(t), by - h * t, z * 0.82, s > 0 ? Math.PI + 0.25 : -0.25, col); if(kind === 'tomato' && k > 1 && k < n - 1 && (k + i) % 3 !== 0){ var r = clamp(w * 0.085, 2.6, 7.5); dot(c, sx(t) - s * z * 0.42, by - h * t + r * 1.5, r, null, k % 3 ? '#D9402B' : '#E8843A'); dot(c, sx(t) - s * z * 0.42 - r * 0.3, by - h * t + r * 1.15, r * 0.28, null, 'rgba(255,255,255,.7)'); } }
    if(kind === 'sun'){ var cx = sx(1), cy = by - h + top, a; for(k = 0; k < 12; k++){ a = k / 12 * 6.283 + i; c.save(); c.translate(cx, cy); c.rotate(a); dot(c, top * 0.66, 0, top * 0.36, top * 0.17, k % 2 ? '#F6B921' : '#FFD04A'); c.restore(); } dot(c, cx, cy, top * 0.46, null, '#7A4A1C'); dot(c, cx, cy, top * 0.26, null, '#5B3512'); }
    else leaf(c, sx(1) - 1, by - h + l * 0.34, l * 0.4, -1.45, '#8CCB6A'); return sx(1);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, set: X.SETS[0], add: 4, side: 2, d: null, at: [], P: [], all: false, hits: true, moved: false }, EX = null, dpr = 1, font = 'sans-serif', rand = M.rng((Date.now() % 2147483000) + 7), MAX = 1000;
    function names(d){ return d.v.map(function(x, i){ return i; }); } // at[slot] = which name hangs there; names 0 to n1 − 1 say "feed"
    function on(at){ return at.map(function(t){ return t < S.d.n1; }); }
    function isReal(){ return S.at.every(function(t, i){ return t === i; }); }
    function load(o){ ['set', 'add', 'side', 'd', 'at', 'P', 'all', 'hits', 'moved'].forEach(function(k){ S[k] = o[k]; }); A.now = null; still(); }
    function keep(){ if(!S.q){ EX = {}; ['set', 'add', 'side', 'd', 'at', 'P', 'all', 'hits', 'moved'].forEach(function(k){ EX[k] = S[k]; }); } }
    function fromSet(k){ var d = X.study(k, k.add); return { set: k, add: k.add, side: S.side, d: d, at: names(d), P: [], all: false, hits: true, moved: false }; }

    /* ---- the stage */
    var stage = el('div', 'sh-stage'), head = K.head({ purpose: 'Can chance alone make a gap this big?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'sh-row'), pre = el('div', 'sh-pre'), acts = el('div', 'sh-acts');
    var OWN = { mix: '<path d="M3 7h4l9 10h5M3 17h4l3-3.3M13 10.300l3-3.300h5M18 4l3 3-3 3M18 14l3 3-3 3"/>', pile: '<path d="M4 20h16M6 20v-4M10 20V9M14 20V6M18 20v-7"/>' };
    function rb(t, icon, fn, cls){ var b = el('button', 'sh-b' + (cls ? ' ' + cls : ''), (OWN[icon] ? '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + OWN[icon] + '</svg>' : K.icon(icon)) + '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bOne = rb('Shuffle', 'mix', function(){ one(); }, 'is-main'), bMany = rb('100 more', 'play', function(){ many(); }), bAll = rb('Every deal', 'pile', function(){ every(); }), bNew = rb('Start over', 'again', function(){ first(); reset(); use('reset'); }, 'is-new'); [bOne, bMany, bAll, bNew].forEach(function(b){ acts.appendChild(b); }); bNew.setAttribute('aria-label', 'Start over'); row.appendChild(pre); row.appendChild(acts);
    var scene = el('div', 'sh-scene', '<svg class="sh-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sh-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'sh-below'); below.hidden = true;
    var sides = el('div', 'sh-sides', '<span class="sh-sl">Count</span>'); sides.setAttribute('role', 'group'); sides.setAttribute('aria-label', 'Which gaps count'); [[2, 'both ways'], [1, 'only taller']].forEach(function(o){ var b = el('button', 'sh-side', o[1]); b.type = 'button'; b.v = o[0]; b.addEventListener('click', function(){ first(); S.side = o[0]; keep(); sync(); words(); kick(); use('side-' + o[0]); }); sides.appendChild(b); }); scene.appendChild(sides);
    var cause = K.cause({ label: 'What the shuffles say' }), why = el('div', 'sh-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }
    function use(w){ T.event('biostatistics-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); }
    var hA = K.handle(layer, { key: 'bst-sh-add', quiet: true, label: 'What the feed adds to each fed plant', chip: false, min: 0, max: X.ADD, step: 1, value: 4, at: function(v){ return G && !S.q ? [railX(v), G.r[1]] : null; }, pick: function(x){ return clamp(Math.round((x - G.r[0]) / (G.r[2] - G.r[0]) * X.ADD), 0, X.ADD); }, valuetext: function(v){ return v + ' cm'; }, onInput: function(v){ first(); S.add = v; S.d = X.study(S.set, v); S.at = names(S.d); S.P = []; S.moved = true; still(); keep(); sync(); words(); kick(); tour.did('add'); }, onEnd: function(){ use('add'); } });
    function railX(v){ return mix(G.r[0], G.r[2], v / X.ADD); }
    function pickSet(id){ var k = X.SETS.filter(function(q){ return q.id === id; })[0]; first(); load(fromSet(k)); A.grow = 0; keep(); hA.value(S.add); sync(); words(); kick(); use('set-' + id); }
    function reset(){ S.at = names(S.d); S.P = []; S.all = false; S.moved = false; still(); keep(); sync(); words(); kick(); }

    /* ---- shuffling: the names move, the plants do not */
    function busy(){ return !!(A.fly || A.batch); }
    function still(){ A.fly = null; A.batch = null; A.str = 1; A.n = S.P.length; }
    function mixed(){ var a = S.at.slice(), i, j, t; for(i = a.length - 1; i > 0; i--){ j = Math.floor(rand() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function one(){
      first(); finishMove(); if(S.P.length >= MAX){ S.P = []; } S.all = false; var from = S.at, to = mixed(), g = 0; while(g++ < 9 && on(to).every(function(x, i){ return x === on(from)[i]; })) to = mixed(); S.at = to; S.P = S.P.concat([X.sumOf(S.d, on(to))]);
      if(K.reduced()) still(); else { A.fly = { t: 0, from: from, to: to, seed: S.P.length }; A.n = S.P.length - 1; } keep(); sync(); words(); kick(); tour.did('one'); use('one');
    }
    function many(){ first(); finishMove(); S.all = false; if(S.P.length >= MAX) S.P = []; var k = Math.min(100, MAX - S.P.length), n0 = S.P.length, L = [], i; for(i = 0; i < k; i++){ var a = mixed(); L.push(a); S.at = a; S.P.push(X.sumOf(S.d, on(a))); } S.P = S.P.slice(); if(K.reduced()) still(); else { A.batch = { t: 0, n0: n0, L: L }; A.n = n0; } keep(); sync(); words(); kick(); tour.did('many'); use('hundred'); }
    function every(){ first(); finishMove(); S.all = !S.all; keep(); sync(); words(); kick(); tour.did('all'); use('all'); }
    function finishMove(){ if(busy()) still(); }

    /* ================================================================ layout */
    var G = null;
    function narrow(){ return window.innerWidth < 1000; } function short(){ return window.innerWidth < 1240; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, H = ph ? S.q ? 490 : 590 : S.q ? 560 : 660; if(!S.q && !ph) H = Math.max(H, Math.min(760, vh - 260)); scene.style.height = H + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !S.d) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight), N = S.d.v.length; if(w < 240 || H < 160) return; if(!force && G && G.W === w && G.H === H && G.N === N && G.q === !!S.q) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); if(cv.width !== Math.round(w * dpr) || cv.height !== Math.round(H * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); } cv.style.width = w + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + H); svg.setAttribute('width', w); svg.setAttribute('height', H);
      var nar = w < 620, g = { W: w, H: H, N: N, q: !!S.q, nar: nar, hh: nar ? 46 : 40 }; g.rh = S.q ? 0 : w >= 860 ? 56 : 104; g.ph = nar ? 176 : clamp(H * 0.33, 150, 250); if(H < 470) g.ph = 140; g.py = H - g.ph; g.ry = g.py - g.rh; g.lx = nar ? 24 : 40; g.rx = !nar && w >= 860 ? w - 104 : w - (nar ? 6 : 14); g.rows = (g.rx - g.lx) / N < (nar ? 46 : 42) ? 2 : 1; g.bh = (g.ry - g.hh) / g.rows;
      var per = Math.ceil(N / g.rows); g.per = per; g.cw = Math.min((g.rx - g.lx) / per, 150); var off = ((g.rx - g.lx) - g.cw * per) / 2; g.poth = clamp(Math.min(g.cw * 0.64, g.bh * 0.21), 22, 50); g.potw = clamp(g.cw * 0.3, 10, 30); g.slot = []; for(var i = 0; i < N; i++){ var rw = Math.floor(i / per), left = rw === g.rows - 1 ? (per * g.rows - N) * g.cw / 2 : 0; g.slot.push([g.lx + off + left + (i % per + 0.5) * g.cw, g.hh + (rw + 1) * g.bh - (nar ? 12 : 17), rw]); }
      g.up = g.bh - g.poth - (nar ? 12 : 17) - (nar ? 10 : 14) - (S.q && S.q.p.pic.nums ? 16 : 0);
      g.r = g.rh > 60 ? [nar ? 146 : 190, g.ry + 24, w - 30] : [196, g.ry + 24, w * 0.56]; g.x0 = S.q && window.innerWidth >= 1000 ? 62 : nar ? 12 : 26; g.x1 = w - g.x0; g.base = H - (nar ? 34 : 38); g.pt = g.py + (nar ? 34 : 16); g.pH = g.base - g.pt; g.px = nar ? 12 : w < 900 ? 13 : 14.5; G = g;
      sides.style.left = g.rh > 60 ? (nar ? 8 : 14) + 'px' : ''; sides.style.right = g.rh > 60 ? '' : '14px'; sides.style.top = (g.rh > 60 ? g.ry + 54 : g.ry + 7) + 'px'; hA.place(); if(cue.active()) cue.place(); if(K.reduced()) jump(); if(!raf) paint();
    }
    function gx(g){ return mix(G.x0, G.x1, (clamp(g, -S.d.ax, S.d.ax) + S.d.ax) / (2 * S.d.ax)); }
    function step(){ return 1 / S.d.n1 + 1 / (S.d.v.length - S.d.n1); }

    /* ================================================================ what is still moving */
    var A = { now: null, n: 0, str: 1, fly: null, batch: null, all: 0, grow: 1, hit: 1, h: [], a: 0, b: 0, tile: 12, g: 0, lone: 0 }, raf = 0, last = 0, now0 = 0, seen = true, WAYS = null, FLY = 1.5, DROP = 0.65;
    function shownAt(){ if(A.batch){ var i = clamp(Math.floor(A.batch.t * 50 / 6) * 6, 0, A.batch.L.length - 1); return A.batch.L[i]; } return A.fly && A.fly.t < FLY * 0.5 ? A.fly.from : S.at; }
    function means(at){ var o = on(at), v = S.d.v, a = 0, b = 0; v.forEach(function(x, i){ if(o[i]) a += x; else b += x; }); return [a / S.d.n1, b / (v.length - S.d.n1)]; }
    function tileH(n){ var c = {}, m = 1; S.P.slice(0, n).forEach(function(x){ c[x] = (c[x] || 0) + 1; if(c[x] > m) m = c[x]; }); return Math.min(G.nar ? 13 : 20, Math.max(5, tileW() * 1.5), (G.pH - 4) / (m + 0.6)); }
    function tileW(){ return Math.max(1.6, Math.min(30, step() / (2 * S.d.ax) * (G.x1 - G.x0) - (G.nar ? 0.5 : 1.2))); }
    function gate(){ var o = X.real(S.d); return Math.max(0, Math.abs(o.gap) - step() / 2); }
    function goal(){ var m = means(shownAt()); return { a: m[0], b: m[1], g: gate(), all: S.all ? 1 : 0, hit: S.hits ? 1 : 0, lone: S.side === 1 ? 1 : 0, tile: tileH(Math.ceil(A.n)) }; }
    function move(f, now){ var t = goal(), go = false; ['a', 'b', 'g', 'all', 'hit', 'lone', 'tile'].forEach(function(k){ if(now || A.now === null || Math.abs(A[k] - t[k]) < (k === 'all' || k === 'lone' || k === 'hit' ? 0.004 : 0.01)) A[k] = t[k]; else { A[k] += (t[k] - A[k]) * f; go = true; } }); A.now = 1; S.d.v.forEach(function(v, i){ if(now || A.h[i] == null || Math.abs(A.h[i] - v) < 0.02) A.h[i] = v; else { A.h[i] += (v - A.h[i]) * f; go = true; } }); A.h.length = S.d.v.length; return go; }
    function settled(){ if(busy() || A.grow < 1 || A.n !== S.P.length || A.str < 1) return false; var t = goal(); return ['a', 'b', 'g', 'all', 'hit', 'lone', 'tile'].every(function(k){ return A[k] === t[k]; }) && S.d.v.every(function(v, i){ return A.h[i] === v; }); }
    function jump(){ still(); A.grow = 1; if(G) move(1, true); }
    function kick(){ if(!G) return; if(G.N !== S.d.v.length) layout(true); if(K.reduced()) jump(); hA.place(); run(); }
    function run(){ if(K.reduced()){ jump(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ jump(); paint(); return; } if(last && settled() && t - last < 32){ raf = requestAnimationFrame(tick); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; if(A.grow < 1) A.grow = Math.min(1, A.grow + dt / 0.7);
      if(A.fly){ A.fly.t += dt; var u = A.fly.t; A.str = u < 0.15 ? 1 - u / 0.15 : u > FLY ? Math.min(1, (u - FLY) / 0.25) : 0; if(u > FLY + 0.3 + DROP){ A.fly = null; A.n = S.P.length; A.str = 1; words(); } }
      if(A.batch){ A.batch.t += dt; var k = A.batch.t * 50 - 16; A.n = Math.max(A.batch.n0, Math.min(S.P.length, A.batch.n0 + Math.floor(k))); if(k >= A.batch.L.length){ A.batch = null; A.n = S.P.length; words(); } }
      move(Math.min(1, dt * (A.batch ? 14 : 7)), false); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ---- words and controls */
    function words(){
      var d = S.d, n = S.P.length, k = S.P.filter(function(x){ return X.big(d, x, S.side); }).length, t = '';
      if(!S.q){ if(S.all) t = X.sayAll(d, S.add, S.side, S.set.id === 'odd'); else if(A.fly) t = 'The names are lifted off, mixed and dealt again. The plants stay as they are.'; else if(A.batch) t = 'Deal after deal, each one drops a tile at its gap.'; else if(!n) t = X.sayStart(d, false); else if(n === 1) t = X.sayOne(d, S.P[0], S.side); else t = X.sayMany(d, k, n, S.side); cause.say(t); say(cause.el.textContent); }
      var o = X.real(d); cv.setAttribute('aria-label', d.n1 + ' plants were named ' + d.names[0] + ' and ' + (d.v.length - d.n1) + ' ' + d.names[1] + '. Heights in cm: ' + d.v.slice(0, d.n1).join(', ') + ' and ' + d.v.slice(d.n1).join(', ') + '. Averages ' + M.fixed(o.a, 1) + ' and ' + M.fixed(o.b, 1) + ', a gap of ' + M.fixed(o.gap, 1) + '. ' + (S.q && S.q.p.type === 'read' ? 'Gaps of the ' + n + ' shuffles: ' + S.P.slice().sort(function(a, b){ return a - b; }).map(function(x){ return X.signed(X.gapOf(d, x)); }).join(', ') + '.' : n && !S.q ? k + ' of ' + n + ' shuffles are at least as big.' : ''));
    }
    function sync(){
      if(!S.q){ var id = S.set.id, foc = pre.contains(document.activeElement); pre.innerHTML = ''; if(short()){ var e = el('select', 'sh-sel', X.SETS.map(function(k){ return '<option value="' + k.id + '"' + (k.id === id ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ pickSet(e.value); }); pre.appendChild(e); } else { pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Example'); X.SETS.forEach(function(k){ var b = el('button', 'sh-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k.id === id)); b.addEventListener('click', function(){ pickSet(k.id); }); pre.appendChild(b); }); } if(foc){ var f = pre.querySelector('select,[aria-pressed="true"]'); if(f) f.focus({ preventScroll: true }); } }
      bAll.setAttribute('aria-pressed', String(S.all)); bNew.disabled = !S.P.length && !S.all; sides.hidden = !!S.q; [].forEach.call(sides.querySelectorAll('button'), function(b){ b.setAttribute('aria-pressed', String(b.v === S.side)); }); hA.hide(!!S.q);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, w, px){ var k = wid(c, t, px); return k > w ? px * w / k : px; }
    function parts(c, L, x, y, px, right){ var w = 0; L.forEach(function(p){ w += wid(c, p[0], px); }); if(right) x -= w; L.forEach(function(p){ text(c, p[0], x, y, px, p[1]); x += wid(c, p[0], px); }); }
    function garden(c){
      var W = G.W, h = G.ry, i, by = G.hh + (h - G.hh) * 0.52; c.fillStyle = lin(c, 0, h, [[0, '#BFE3F5'], [0.45, '#E8F5EE'], [1, '#DDEFC9']]); c.fillRect(0, 0, W, h);
      for(i = 0; i < 4; i++){ var cx0 = ((i * 0.31 + 0.08) * W + now0 * (3 + i)) % (W + 160) - 80, cy = 58 + rnd(i, 5) * h * 0.18, q = 15 + rnd(i, 6) * 12; dot(c, cx0, cy, q * 1.9, q * 0.5, 'rgba(255,255,255,.75)'); dot(c, cx0 - q * 0.5, cy - q * 0.4, q * 0.8, q * 0.6, 'rgba(255,255,255,.75)'); dot(c, cx0 + q * 0.5, cy - q * 0.3, q * 0.7, q * 0.5, 'rgba(255,255,255,.75)'); }
      for(i = 0; i <= W / 34 + 1; i++) dot(c, i * 34 + rnd(i, 1) * 12, by + 20 + rnd(i, 2) * 10, 30, 30 + rnd(i, 3) * 14, ['#A9CF95', '#9CC588', '#B4D7A0'][i % 3]); c.fillStyle = lin(c, by + 20, h, [[0, '#B5D79B'], [1, '#93BE78']]); c.fillRect(0, by + 26, W, h - by - 26);
      var pw = G.nar ? 13 : 19, pt = by + 14, pb = by + (h - by) * 0.55; c.globalAlpha = 0.8; for(i = 0; i < W / (pw * 1.45) + 1; i++){ var x = i * pw * 1.45 - 4; poly(c, [x, pt + 8, x + pw / 2, pt, x + pw, pt + 8, x + pw, pb, x, pb], '#F8F6EC'); box(c, x + pw - 2, pt + 9, 2, pb - pt - 9, '#DAD8C8'); } c.globalAlpha = 1; box(c, 0, pt + (pb - pt) * 0.3, W, 5, '#EDEADB'); box(c, 0, pt + (pb - pt) * 0.72, W, 5, '#EDEADB');
    }
    function yOf(v, rw){ return G.hh + (rw + 1) * G.bh - (G.nar ? 12 : 17) - G.poth - v / S.d.top * G.up; }
    function plank(c, rw){ var y = G.hh + (rw + 1) * G.bh - (G.nar ? 12 : 17), h = G.nar ? 12 : 17; if(rw < G.rows - 1 || 1){ box(c, 0, y - 5, G.W, 6, '#C99A63'); c.fillStyle = lin(c, y, y + h, [[0, '#A9763F'], [1, '#7E5429']]); c.fillRect(0, y, G.W, h); for(var i = 0; i < G.W / 130; i++) box(c, i * 130 + rnd(i, rw) * 60, y + 3 + rnd(i, 4) * (h - 7), 40 + rnd(i, 8) * 50, 1.2, 'rgba(60,35,10,.35)'); box(c, 0, y, G.W, 1.5, '#E3BC87'); } }
    function scale(c, rw){ // the board behind the plants that shows the cm
      var top = Math.floor(S.d.top / 10) * 10, x0 = G.lx - 2, x1 = G.rx, y0 = yOf(S.d.top, rw) - 4, y1 = yOf(0, rw); rr(c, x0, y0, x1 - x0, y1 - y0 + G.poth, 6, 'rgba(255,255,252,.72)'); for(var v = 0; v <= top; v += G.nar && S.d.top > 40 ? 20 : 10){ var y = yOf(v, rw); box(c, x0, y - 0.6, x1 - x0, 1.2, v ? 'rgba(70,90,80,.28)' : 'rgba(70,90,80,.5)'); text(c, String(v), x0 - 5, y, G.nar ? 11 : 12.5, '#33473A', 'right', 'rgba(255,255,255,.75)'); }
    }
    function tag(c, k, x, y, a, sc){ var t = S.d.names[k], px = G.nar || G.cw < 52 ? 11 : G.cw < 70 ? 12.5 : 14, w = Math.min(wid(c, t, px) + (G.nar ? 8 : 14), G.cw - 2), h = px * 1.55; c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(sc || 1, sc || 1); rr(c, -w / 2, -h / 2 + 2, w, h, 4, 'rgba(30,20,5,.28)'); rr(c, -w / 2, -h / 2, w, h, 4, PALE[k]); c.lineWidth = 1.8; c.strokeStyle = NAME[k]; c.stroke(); text(c, t, 0, 0.8, fit(c, t, w - 5, px), NAME[k], 'center'); c.restore(); }
    function tagY(i){ return G.slot[i][1] - G.poth * 0.4; }
    function where(i, u, f){ // a name on its way from one pot to another, by way of the air above the bench
      var to = f.to.indexOf(i), from = f.from.indexOf(i), p = ease(clamp((u - 0.05 - rnd(i, f.seed) * 0.28) / (FLY - 0.4), 0, 1)), a = [G.slot[from][0], tagY(from)], b = [G.slot[to][0], tagY(to)], m = [mix(G.lx + 40, G.rx - 40, rnd(i, f.seed + 3)), G.hh + 12 + rnd(i, f.seed + 7) * (G.ry - G.hh) * 0.22], n = [mix(G.lx + 40, G.rx - 40, rnd(i, f.seed + 5)), G.hh + 12 + rnd(i, f.seed + 9) * (G.ry - G.hh) * 0.22], q = 1 - p;
      return [q * q * q * a[0] + 3 * q * q * p * m[0] + 3 * q * p * p * n[0] + p * p * p * b[0], q * q * q * a[1] + 3 * q * q * p * m[1] + 3 * q * p * p * n[1] + p * p * p * b[1], Math.sin(p * Math.PI * 2 + i) * 0.5 * Math.sin(p * Math.PI), 1 + 0.18 * Math.sin(p * Math.PI)];
    }
    function bench(c){
      var d = S.d, N = d.v.length, i, r, at = shownAt(), air = A.fly && A.fly.t < FLY, st = K.reduced(); for(r = 0; r < G.rows; r++) scale(c, r);
      for(r = 0; r < G.rows; r++) plank(c, r); var o = on(at), gr = ease(A.grow);
      // the two averages, as strings across the bench
      if(A.str > 0) for(r = 0; r < G.rows; r++) [0, 1].forEach(function(k){ var y = yOf(k ? A.b : A.a, r); c.globalAlpha = A.str * gr; box(c, G.lx - 2, y - 2.6, G.rx - G.lx + 2, 5.2, 'rgba(255,255,255,.75)'); box(c, G.lx - 2, y - 1.5, G.rx - G.lx + 2, 3, NAME[k]); dot(c, G.lx - 1, y, 4.5, null, NAME[k]); dot(c, G.rx, y, 4.5, null, NAME[k]); c.globalAlpha = 1; });
      for(i = 0; i < N; i++){ var q = G.slot[i], h = A.h[i] * gr, sw = st ? 0 : Math.sin(now0 * 1.1 + i * 1.7) * Math.min(2.4, G.cw * 0.03), y = q[1] - 4, tip; box(c, q[0] - G.potw * 0.86, y - G.poth + 1, G.potw * 1.72, 4, '#4A2F18'); tip = plant(c, q[0], q[1] - G.poth, Math.max(1, h / d.top * G.up), G.cw, i, sw, d.kind); pot(c, q[0], y, G.potw, G.poth - 4);
        var ty = q[1] - G.poth - h / d.top * G.up; if(A.str > 0){ c.globalAlpha = A.str * gr; dot(c, tip, ty, G.nar ? 4 : 5.5, null, '#fff'); dot(c, tip, ty, G.nar ? 2.8 : 4, null, NAME[o[i] ? 0 : 1]); c.globalAlpha = 1; } if(S.q && S.q.p.pic.nums) text(c, String(d.v[i]), q[0], ty - 13, G.nar ? 13 : 15, INK, 'center', 'rgba(255,255,255,.9)'); }
      if(A.str > 0 && G.W - G.rx > 60){ var ya = yOf(A.a, 0), yb = yOf(A.b, 0), x = G.rx + 12, gap = A.a - A.b, my = (ya + yb) / 2; c.globalAlpha = A.str * gr; c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - 4, ya); c.lineTo(x + 4, ya); c.lineTo(x + 4, yb); c.lineTo(x - 4, yb); c.stroke(); text(c, 'gap', x + 13, my - 9, 14, INK, 'left', 'rgba(255,255,255,.85)'); text(c, X.signed(gap) + ' cm', x + 13, my + 9, fit(c, '+10.0 cm', G.W - x - 18, 15), INK, 'left', 'rgba(255,255,255,.85)'); c.globalAlpha = 1; }
      for(i = 0; i < N; i++){ if(air){ var p = where(i, A.fly.t, A.fly); tag(c, i < d.n1 ? 0 : 1, p[0], p[1], p[2], p[3]); } else { var hop = A.batch ? -Math.abs(Math.sin(now0 * 18 + i)) * 4 : 0; tag(c, o[i] ? 0 : 1, G.slot[i][0], tagY(i) + hop, 0, 1); } }
    }
    function header(c){
      var W = G.W, at = shownAt(), m = means(at), rl = !busy() && isReal(), l1 = busy() ? A.fly && A.fly.t < FLY ? 'Mixing the names' : 'Names dealt by chance' : rl ? 'The real names' : 'Names dealt by chance', d = S.d, a = M.fixed(m[0], 1), b = M.fixed(m[1], 1), px = G.nar ? 12.5 : 15; box(c, 0, 0, W, G.hh, 'rgba(255,255,255,.82)'); box(c, 0, G.hh - 1, W, 1.5, 'rgba(60,90,70,.25)');
      var L = [['average  ', INK], [d.names[0] + ' ' + a, NAME[0]], [' − ', INK], [d.names[1] + ' ' + b, NAME[1]], [' = gap ' + X.signed(m[0] - m[1]) + ' cm', INK]]; if(G.nar) L.shift(); text(c, l1, G.nar ? 8 : 16, G.nar ? 13 : 20.5, G.nar ? 13.5 : 16, rl ? '#17341C' : '#5A2D86'); if(!(A.fly && A.fly.t < FLY)){ var full = L.map(function(p){ return p[0]; }).join(''); if(G.nar) parts(c, L, 8, 32, fit(c, full, W - 16, px)); else parts(c, L, W - 16, 20.5, fit(c, full, W - 60 - wid(c, l1, 16), px), true); }
    }
    function brick(c, x, y, w, h, hot, a){ var f = clamp(a, 0, 1); rr(c, x - w / 2, y, w, h, Math.min(3, h * 0.2), f > 0.5 && hot ? HIT : '#8E9FAE'); if(h > 4 && w > 3) box(c, x - w / 2 + 1, y + 0.6, w - 2, Math.max(0.8, h * 0.18), f > 0.5 && hot ? '#F08A6C' : '#C3CFD9'); }
    function pile(c){
      var d = S.d, W = G.W, y0 = G.base, i, hot = A.hit, z = A.g, n = Math.floor(A.n), pw = tileW(); c.fillStyle = lin(c, G.py, G.H, [[0, '#FFFBF0'], [1, '#F3E7CB']]); c.fillRect(0, G.py, W, G.ph); box(c, 0, G.py, W, 2.5, '#B9975A');
      // beyond the gates
      [1, -1].forEach(function(sd){ var al = sd < 0 ? 1 - A.lone : 1, x = gx(sd * z); if(al <= 0) return; c.globalAlpha = al; if(sd > 0) box(c, x, G.pt - 4, W - x, y0 - G.pt + 4, 'rgba(216,67,42,.12)'); else box(c, 0, G.pt - 4, x, y0 - G.pt + 4, 'rgba(216,67,42,.12)'); c.globalAlpha = 1; });
      box(c, 0, y0, W, 5, '#8A6A3C'); box(c, 0, y0, W, 1.6, '#C7A46C'); var tk = d.ax <= 8 ? 2 : 4; for(i = -Math.floor(d.ax / tk) * tk; i <= d.ax; i += tk){ var xt = gx(i); box(c, xt - 0.8, y0 + 5, 1.6, 5, '#6E5732'); text(c, i < 0 ? '−' + -i : i > 0 ? '+' + i : '0', xt, y0 + 18, G.nar ? 11.5 : 13, INK, 'center'); } if(!G.nar) text(c, 'gap in cm', 14, y0 + 31, 12.5, '#5B4A28');
      var cnt = {}, k = 0, th = A.tile; if(A.all < 1 && S.P.length){ c.globalAlpha = 1 - A.all; for(i = 0; i < n; i++){ var sm = S.P[i], q = cnt[sm] = (cnt[sm] || 0) + 1; brick(c, gx(X.gapOf(d, sm)), y0 - q * th, pw, th - (th > 4 ? 0.8 : 0), X.big(d, sm, S.side), hot); } c.globalAlpha = 1; }
      for(i = 0; i < n; i++) if(X.big(d, S.P[i], S.side)) k++;
      if(A.fly && A.fly.t > FLY){ var u = ease((A.fly.t - FLY - 0.2) / DROP), g = X.gapOf(d, S.P[S.P.length - 1]), q2 = (cnt[S.P[S.P.length - 1]] || 0) + 1, xs = G.W - G.rx > 60 ? G.rx + 40 : G.W * 0.8, ys = G.W - G.rx > 60 ? yOf((A.a + A.b) / 2, 0) + 22 : 40; brick(c, mix(xs, gx(g), Math.min(1, u * 1.35)), mix(ys, y0 - q2 * th, u * u), Math.max(pw, 8 * (1 - u) + pw), Math.max(th, 9 * (1 - u)), X.big(d, S.P[S.P.length - 1], S.side), u >= 0.9 ? 1 : 0); }
      if(A.batch){ var kk = A.batch.t * 50; for(i = n; i < S.P.length; i++){ var f = (kk - (i - A.batch.n0)) / 16; if(f <= 0) break; var c2 = cnt[S.P[i]] || 0; brick(c, gx(X.gapOf(d, S.P[i])), mix(G.pt - 6, y0 - (c2 + 1) * th, Math.min(1, f * f)), pw, th, X.big(d, S.P[i], S.side), 1); } }
      var e = X.exact(d, S.side); if(A.all > 0){ if(!WAYS || WAYS.d !== d){ WAYS = X.ways(d); WAYS.d = d; WAYS.m = 0; WAYS.forEach(function(w){ if(w.c > WAYS.m) WAYS.m = w.c; }); } var few = e.all <= 100, hh = few ? Math.min(24, (G.pH - 4) / WAYS.m) : 0; WAYS.forEach(function(w){ var x = gx(X.gapOf(d, w.s)), H1, b = X.big(d, w.s, S.side); if(few) for(var j = 0; j < w.c; j++) brick(c, x, y0 - (j + 1) * hh * A.all, pw, hh * A.all - 1, b, hot); else { H1 = Math.max(0.8, w.c / WAYS.m * (G.pH - 6)) * A.all; box(c, x - pw / 2, y0 - H1, pw, H1, b && hot > 0.5 ? HIT : '#8E9FAE'); if(pw > 5) box(c, x - pw / 2, y0 - H1, pw, Math.min(2.5, H1), b && hot > 0.5 ? '#F08A6C' : '#C3CFD9'); } }); }
      // the gates themselves
      [1, -1].forEach(function(sd){ var al = sd < 0 ? 1 - A.lone : 1, x = gx(sd * z), t = 'real gap ' + (sd > 0 ? '+' : '−') + M.fixed(Math.abs(X.real(d).gap), 1), px = G.nar ? 11 : 13, w = wid(c, t, px) + 12, h = px * 1.6, close = x - gx(-z) < 1.2 * w && gx(z) - gx(-z) < 1.2 * w; if(al <= 0) return; c.globalAlpha = al; rr(c, x - (G.nar ? 1.5 : 2.5), G.pt - 6, G.nar ? 3 : 5, y0 - G.pt + 6, 2, '#7A2413'); dot(c, x, G.pt - 6, 4.5, null, '#7A2413'); var fx = sd > 0 ? x : x - w, fy = G.pt - 4; if(fx + w > W - 4) fx = W - 4 - w; if(fx < 4) fx = 4; rr(c, fx, fy, w, h, 3, HIT); text(c, t, fx + w / 2, fy + h / 2 + 0.7, px, '#fff', 'center'); c.globalAlpha = 1; });
      // how many, and p
      var tot = S.all ? e.all : n, kk2 = S.all ? e.hits : k, big, small; if(S.hits && tot){ big = S.all ? 'p ' + (e.p < 0.001 ? '< 0.001' : '= ' + X.pText(e.p)) : n < 20 ? '' : 'p ' + (kk2 ? '≈ ' : '< ') + X.pShare(kk2, n).replace('less than ', ''); small = X.whole(kk2) + ' of ' + X.whole(tot) + (S.all ? ' deals' : n === 1 ? ' shuffle' : ' shuffles'); if(G.nar){ text(c, small + (G.W > 330 ? ' at a gate or beyond' : ' pass'), 8, G.py + 16, 12.5, INK); if(big) text(c, big, W - 8, G.py + 16, 15, HIT, 'right'); } else { var yy = G.pt + 38; if(big) text(c, big, 16, yy, 24, HIT, 'left', 'rgba(255,251,240,.9)'); text(c, small, 16, yy + (big ? 24 : 0), 14, INK, 'left', 'rgba(255,251,240,.9)'); text(c, 'at a gate or beyond', 16, yy + (big ? 42 : 18), 13, INK, 'left', 'rgba(255,251,240,.9)'); } }
      else if(!tot){ var L = S.q ? ['gaps of shuffled', 'names go here'] : ['each shuffle', 'drops a tile here'], px3 = G.nar ? 12.5 : 15, room = gx(z) - (S.side === 1 ? G.x0 : gx(-z)), one1 = L.join(' '), xm = S.side === 1 ? (gx(z) + G.x0) / 2 : W / 2, ym = y0 - G.pH * 0.32; if(wid(c, one1, px3) + 24 < room) text(c, one1, xm, ym, px3, '#6B5A35', 'center'); else { if(wid(c, L[1], px3) + 16 > room) xm = (gx(z) + W) / 2; text(c, L[0], xm, ym - 9, px3, '#6B5A35', 'center'); text(c, L[1], xm, ym + 9, px3, '#6B5A35', 'center'); } } else if(S.q && S.q.p.type === 'read'){ text(c, tot + ' tiles', G.nar ? 8 : 16, G.nar ? G.py + 16 : G.pt + 40, G.nar ? 12.5 : 15, INK, 'left', 'rgba(255,251,240,.9)'); }
    }
    function paint(){
      if(!G || !S.d) return; if(A.now === null) move(1, true); var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); garden(c); bench(c); header(c);
      if(G.rh){ c.fillStyle = lin(c, G.ry, G.py, [[0, '#FFF9EA'], [1, '#F6EBD0']]); c.fillRect(0, G.ry, G.W, G.rh); box(c, 0, G.ry, G.W, 2.5, '#B9975A'); var R = G.r, lx = G.nar ? 8 : 16; text(c, 'The feed adds', lx, R[1] - 8, G.px, INK); text(c, S.add + ' cm a plant', lx, R[1] + 9, G.px, NAME[0]); rr(c, R[0] - 5, R[1] - 3, R[2] - R[0] + 10, 6, 3, '#C9AE78'); for(var i = 0; i <= X.ADD; i += 2){ var x = railX(i); rr(c, x - 1.5, R[1] - 7, 3, 14, 1.5, '#8A744A'); if(G.rh > 60 || 1) text(c, String(i), x, R[1] + 24, 12.5, INK, 'center'); } }
      pile(c);
    }
    scene.addEventListener('click', function(e){ if(S.q || !G || e.target.closest('button,.tk2-handle')) return; var r = scene.getBoundingClientRect(), y = (e.clientY - r.top) * G.H / r.height; if(y < G.ry) one(); }); // a press on the bench shuffles too

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'bst-sh-one', text: 'Shuffle the names', side: 'below', at: function(){ if(!G) return [0, 0]; var a = bOne.getBoundingClientRect(), b = scene.getBoundingClientRect(); return [clamp((a.left + a.width / 2 - b.left) * G.W / Math.max(1, b.width), G.W < 340 ? 82 : 20, G.W - 20), 4]; } });
    var tour = K.tour({ key: 'bst-sh', label: 'Show me how', steps: [
      { id: 'one', text: 'Shuffle once. Only the names move. The new gap drops as a tile.', target: function(){ return bOne; } },
      { id: 'many', text: 'Now 100 more. Red tiles are gaps at least as big as the real one.', target: function(){ return bMany; } },
      { id: 'all', text: 'See every possible deal at once. The red share is the exact p.', target: function(){ return bAll; } },
      { id: 'add', text: 'Drag what the feed adds. The gates move out, and fewer deals pass.', target: function(){ return hA.knob; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ load(fromSet(X.SETS[0])); keep(); show(); } tour.start(true); }
    function show(){ sync(); if(!S.q) hA.value(S.add); layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'sh-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">What a shuffle does</h3><p>Suppose the feed does nothing. Then each plant would have grown just as tall with the other name. So the names can be dealt again, in any way, and every way was as likely as the real one. The pile shows what gaps such deals make.</p><p><b>p is the share of deals with a gap at least as big as the real one.</b> The real deal is one of them, so p is never 0.</p>' +
        '<h3 class="ls-title-l">What p does not say</h3><p>It is not the chance that the feed does nothing, and 1 − p is not the chance that it works. A large p does not show that the feed does nothing: set the feed to 2 cm and see. A small p does not mean a large effect.</p>' +
        '<h3 class="ls-title-l">About, or exact</h3><p>100 shuffles give a rough p. More shuffles make it steadier, not smaller. “Every deal” counts all of them: 12,870 for eight against eight, only 20 for three against three. From random shuffles, some programs report (red tiles + 1) ÷ (shuffles + 1), which counts the real deal as well.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All plants are invented, with heights in whole centimeters. The feed adds the same to each fed plant. In life you never know what it adds. Gaps past the ends of the scale are put at the end. Shuffling names is fair here because lots decided which pots got feed. If whole trays had got it, the names of the trays would have to be shuffled.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'sh-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function start(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = start(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function curve(k, p){ // one of four small piles, on the same scale, with the flag at the real gap
      var W = 280, H = 62, ax = p.pic.d.ax, mu = k === 'at' ? p.gap : 0, sd = k === 'wide' ? p.sd : p.se, n = 57, o = '', i, m = 0, L = []; for(i = 0; i < n; i++){ var g = -ax + (i + 0.5) * 2 * ax / n, v = k === 'pos' ? g > 0 ? Math.exp(-g * g / (2 * sd * sd)) : 0 : Math.exp(-(g - mu) * (g - mu) / (2 * sd * sd)); v *= 0.93 + 0.14 * rnd(i, k.length + Math.round(p.sd * 10)); L.push(v); m = Math.max(m, v); } var area = L.reduce(function(a, b){ return a + b; }, 0), hs = 480 / area; if(m * hs > 46) hs = 46 / m; L.forEach(function(v, i){ var h = v * hs; if(h > 0.4) o += '<rect x="' + (i * W / n + 0.4).toFixed(1) + '" y="' + (50 - h).toFixed(1) + '" width="' + (W / n - 0.8).toFixed(1) + '" height="' + h.toFixed(1) + '"/>'; }); var fx = (p.gap + ax) / (2 * ax) * W, zx = W / 2;
      return '<svg class="sh-pic" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><g class="sh-pb">' + o + '</g><path class="sh-pl" d="M0 50.5H' + W + 'M' + zx + ' 50v4"/><text x="' + zx + '" y="61.5" text-anchor="middle">0</text><path class="sh-pf" d="M' + fx.toFixed(1) + ' 51V4h13l-4 4 4 4h-13"/></svg>'; }
    function openQ(){
      var q = S.q, p = q.p, c = p.pic, num = null, inp = null, typed = !p.options; load({ set: S.set, add: 0, side: c.side, d: c.d, at: names(c.d), P: c.pile && c.pile !== 'all' ? c.pile.slice() : [], all: c.pile === 'all', hits: !!c.hits, moved: false });
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'sh-form'), msg = el('div', 'sh-msg'), sol = el('ol', 'sh-sol'), act = el('div', 'sh-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'sh-num', '<span class="sh-lab">p-value</span><span class="sh-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'sh-ops' + (p.type === 'which' ? ' is-pics' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sh-op', '<input type="radio" name="sh-op" value="' + o.key + '"><span>' + o.t + (o.aria ? '<span class="tk2-sr">: ' + o.aria + '</span>' : '') + '</span>' + (o.curve ? curve(o.curve, p) : '')); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sh-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on2 = narrow() && q.done, h = on2 ? below : card, l = (on2 ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var kt = typed ? X.num(p.key) : ''; if(typed){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } var right = typed ? null : p.options.filter(function(o){ return o.key === p.answer; })[0], ans = typed ? 'p = ' + kt : right.t;
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'sh-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('biostatistics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); S.hits = true; if(p.after === 'all') S.all = true; if(p.type === 'change'){ S.d = p.d2; S.side = p.s2; S.at = names(S.d); } words(); kick(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); if(!S.q){ finishMove(); keep(); } S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); scene.classList.toggle('is-play', !quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; load(EX); show(); cue.show(); }
      if(user) T.event('biostatistics-tool-mode', { tool: SLUG, mode: m });
    }
    load(fromSet(X.SETS[0])); keep(); scene.classList.add('is-play');
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'sh-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = start(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    var wasShort = short(); window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); if(wasShort !== short()){ wasShort = short(); sync(); } layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__sh = { S: S, A: A, G: function(){ return G; }, settled: settled };
  });
})();
