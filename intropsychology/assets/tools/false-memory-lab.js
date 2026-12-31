/* False Memory Lab (intropsychology/tools/false-memory-lab.html): docs/tools-v2-false-memory-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: memory fills in what fits, so a word nobody showed can feel remembered.

   15 cards on a cork board turn over one at a time, six cards on the desk ask which words were there, then the board opens: threads run from every
   word that fits to the one that was never there. A knob sets how many of the 15 belong together. S.d is the board, S.step where we are:
   ready > show > pick > done. The reader is never scored; the desk shows what real groups did.
   Model: IpsMath.falseMemoryLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, X = M && M.falseMemoryLab;
  if(!T || !X) return;
  var SLUG = 'false-memory-lab', F = X.FACTS;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', GONE = '#6A2C91', FIT = '#B5312A'; // the word that was never there, the words that point to it
  var PEOPLE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })();

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, n: X.SIZE, warn: '', step: 'ready', d: null, picks: {}, changed: false }, seedAt = 7;
    function rng(){ seedAt = (seedAt * 48271 + Math.floor(Math.random() * 1e6)) % 2147483647; return M.rng(seedAt); }
    S.d = X.deal(M.rng(11), S.n, 0);

    /* ---- the stage */
    var stage = el('div', 'fm-stage'), head = K.head({ purpose: 'A word that was never there', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'fm-row'), chips = el('div', 'fm-chips'), CH = []; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'How many words belong together');
    [[15, 'All 15 fit'], [8, 'Half fit'], [0, 'None fit']].forEach(function(c){ var b = el('button', 'fm-b', c[1]); b.type = 'button'; b.n = c[0]; b.addEventListener('click', function(){ first(); T.event('intropsychology-tool-use', { tool: SLUG, what: 'fit-' + c[0] }); setN(c[0]); }); chips.appendChild(b); CH.push(b); });
    var W0 = [['', 'No warning'], ['before', 'Warned before'], ['after', 'Warned after']], seg = el('div', 'fm-seg'), WB = {}; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'Are people told that a fitting word is missing?');
    W0.forEach(function(w, i){ var b = el('button', 'fm-sb', w[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.addEventListener('click', function(){ setWarn(w[0]); }); b.addEventListener('keydown', function(e){ if(/^Arrow/.test(e.key)){ e.preventDefault(); var j = (i + (/Right|Down/.test(e.key) ? 1 : 2)) % 3; setWarn(W0[j][0]); WB[W0[j][0]].focus(); } }); seg.appendChild(b); WB[w[0]] = b; });
    var bNew = el('button', 'fm-b fm-new', K.icon('again') + '<span>New words</span>'); bNew.type = 'button'; bNew.addEventListener('click', function(){ first(); fresh(); }); [chips, seg, bNew].forEach(function(x){ row.appendChild(x); });
    var scene = el('div', 'fm-scene', '<svg class="fm-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fm-cv" aria-hidden="true"></canvas>'), svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d');
    var board = el('div', 'fm-board'); board.setAttribute('role', 'img'); scene.appendChild(board); var desk = el('div', 'fm-desk'); scene.appendChild(desk); var lane = el('div', 'fm-lane', '<span class="fm-lq">How many words belong together?</span><output class="fm-ln"></output>'); scene.appendChild(lane); var layer = K.layer(scene);
    var below = el('div', 'fm-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'fm-why'); why.appendChild(cause.el); var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function first(){ cue.hide(true); }
    var kN = K.drag(layer, { key: 'ips-fm-fit', label: 'How many of the 15 words belong together', min: 0, max: X.SIZE, step: 1, value: X.SIZE, track: [0, 0, 1, 0], chip: false, quiet: true, valuetext: function(v){ return v + ' of 15 words belong together'; }, onInput: function(v){ first(); if(S.step === 'show' || S.step === 'pick'){ kN.value(S.n); return; } setN(v); } }); kN.el.classList.add('is-fit');

    /* ================================================================ the cards on the board */
    function rows(N, per, m){ var R = N - m, a = Math.ceil(R / 2), b = R - a, o = []; function cut(k){ var q = Math.ceil(k / per), i, l = []; for(i = 0; i < q; i++) l.push(Math.floor(k * (i + 1) / q) - Math.floor(k * i / q)); return l.sort(function(x, y){ return y - x; }); } cut(a).forEach(function(k){ o.push([k]); }); o.push([m / 2, m / 2]); cut(b).forEach(function(k){ o.push([k]); }); return o; }
    function spots(B, N, per, m){ // B: x, y, w, h of the cork. Where the N cards hang and the empty pin in the middle
      var L = rows(N, per, m), n = L.length, widest = Math.max.apply(null, L.map(function(r){ return r.length > 1 ? m + (per > 4 ? 1.5 : 1.45) : r[0]; })), cw = Math.min(152, (B[2] - 14) / (widest * 1.07)), ch = clamp(B[3] / (n + 0.5), 30, 74), o = [], k = 0, mid = null; ch = Math.min(ch * 0.8, cw * 0.56);
      L.forEach(function(r, i){ var y = B[1] + B[3] * (i + 0.5) / n + 4; if(r.length > 1){ var mw = Math.min(cw * 1.5, B[2] * 0.42), xm = B[0] + B[2] / 2, sideW = (B[2] - mw) / 2; mid = { x: xm, y: y, w: mw * 0.86, h: Math.min(ch * 1.36, B[3] / n * 0.98) }; [0, 1].forEach(function(z){ for(var j = 0; j < r[z]; j++, k++) o.push({ x: (z ? xm + mw / 2 : B[0]) + sideW * (j + 0.5) / r[z], y: y }); }); } else for(var j = 0; j < r[0]; j++, k++) o.push({ x: B[0] + B[2] * (j + 0.5) / r[0], y: y }); });
      var sl = B[3] / n - ch; o.forEach(function(p, i){ p.w = cw * 0.95; p.h = ch; p.y += (rnd(i, 3) - 0.5) * Math.max(0, sl) * 0.35; p.r = (rnd(i, 4) - 0.5) * 5; }); return { at: o, mid: mid };
    }
    var ZOOM = 1.42; // cards are built at the size they have when they turn, and drawn smaller while they hang: large words stay sharp
    function pin(c){ return '<i class="fm-pin" style="--pc:' + c + '"></i>'; }
    function Board(B, cards, word, per, m, tag){ // the DOM of one cork field: cards, threads, the pin in the middle
      var Q = spots(B, cards.length, per, m), box = el('div', 'fm-field'), sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), C = [], o = { C: C, open: false }; sv.setAttribute('class', 'fm-threads'); box.appendChild(sv); board.appendChild(box);
      var px = Math.min(Q.at[0].h * 0.46, 21), long = Math.max.apply(null, cards.map(function(c){ return c.w.length; }).concat(9)); px = Math.max(10.5, Math.min(px, Q.at[0].w * 0.96 / (long * 0.6)));
      Q.at.forEach(function(p, i){ var e = el('div', 'fm-card', '<div class="fm-in"><span class="fm-back"></span><span class="fm-front"></span></div>' + pin(['#2F7FB8', '#E0A526', '#3F9B5B', '#D8563A'][i % 4])); e.style.cssText = 'left:' + (p.x - p.w * ZOOM / 2) + 'px;top:' + (p.y - p.h * ZOOM / 2) + 'px;width:' + p.w * ZOOM + 'px;height:' + p.h * ZOOM + 'px;--r:' + p.r + 'deg;font-size:' + px * ZOOM + 'px'; box.appendChild(e); C.push({ el: e, f: e.querySelector('.fm-front'), p: p }); });
      var gl = el('div', 'fm-glow'); gl.style.cssText = 'left:' + (Q.mid.x - Q.mid.w * 1.25) + 'px;top:' + (Q.mid.y - Q.mid.h * 2) + 'px;width:' + Q.mid.w * 2.5 + 'px;height:' + Q.mid.h * 4 + 'px'; box.insertBefore(gl, sv);
      var mid = el('div', 'fm-mid', '<div class="fm-mc"><b></b><small>never there</small></div>' + pin(GONE)); mid.style.cssText = 'left:' + (Q.mid.x - Q.mid.w / 2) + 'px;top:' + (Q.mid.y - Q.mid.h / 2) + 'px;width:' + Q.mid.w + 'px;height:' + Q.mid.h + 'px;font-size:' + Math.min(px * 1.4, Q.mid.w / (word.length * 0.62), Q.mid.h * 0.44) + 'px'; box.appendChild(mid); o.mid = mid;
      if(tag){ var tg = el('div', 'fm-tag', tag); tg.style.cssText = 'left:' + B[0] + 'px;top:' + (B[1] - (G.nar ? 24 : 32)) + 'px;width:' + B[2] + 'px'; box.appendChild(tg); }
      o.set = function(cards2, swap){ cards2.forEach(function(c, i){ var q = C[i]; if(q.w === c.w && q.fits === c.fits) return; var was = q.w; q.w = c.w; q.fits = !!c.fits; clearTimeout(q.t); function put(){ q.f.textContent = q.w; q.el.classList.toggle('is-fit', q.fits); } if(swap && was && !K.reduced()){ q.el.classList.add('is-swap'); q.t = setTimeout(function(){ put(); q.el.classList.remove('is-swap'); }, 190); } else { q.el.classList.remove('is-swap'); put(); } }); };
      o.up = function(i, on, big){ C[i].el.classList.toggle('is-up', on); C[i].el.classList.toggle('is-big', !!big); };
      o.all = function(on, quick){ C.forEach(function(q, i){ q.el.style.setProperty('--d', quick || K.reduced() ? '0s' : (i * 0.045) + 's'); o.up(i, on); }); };
      o.reveal = function(g){ o.open = true; mid.querySelector('b').textContent = word; /* not on the page before */ mid.classList.add('is-open'); gl.classList.add('is-open'); gl.style.setProperty('--g', g); o.threads(); };
      o.threads = function(){ sv.innerHTML = C.map(function(q, i){ var x0 = q.p.x, y0 = q.p.y, x1 = Q.mid.x, y1 = Q.mid.y, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 9 + Math.abs(x1 - x0) * 0.03, d = 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1), on = q.fits && o.open; return '<g class="fm-th' + (on ? ' is-on' : '') + '" style="--i:' + i + '"><path pathLength="100" class="a" d="' + d + '"/><path pathLength="100" class="b" d="' + d + '"/></g>'; }).join(''); };
      o.retie = function(g){ if(!o.open) return; gl.style.setProperty('--g', g); C.forEach(function(q, i){ sv.children[i].classList.toggle('is-on', q.fits); }); };
      o.set(cards); o.threads(); return o;
    }

    /* ================================================================ layout and the room */
    var G = null, BD = [];
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, m = S.q && S.q.p.pic.mode; scene.style.height = (S.q ? { board: ph ? 330 : 440, two: ph ? 560 : 470, bars: ph ? 270 : 360, dots: ph ? 330 : 380, story: ph ? 400 : 330, ask: ph ? 350 : 400 }[m] : clamp(vh - 200, ph ? 630 : 640, ph ? 670 : 760)) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      var nar = W < 620, ex = !S.q, g = { W: W, H: H, nar: nar, ex: ex, dpr: Math.min(2.5, (window.devicePixelRatio || 1) * z) }; g.lane = ex ? nar ? 66 : 58 : 0; g.desk = ex ? nar ? W < 340 || window.innerWidth > 640 ? 276 : 238 : W < 860 ? 218 : 160 : 0; g.y1 = H - g.lane - g.desk; g.k0 = nar ? 26 : 330; g.k1 = nar ? W - 96 : W - 130; g.m = nar ? 8 : 20; g.f = nar ? 8 : 13; G = g;
      cv.width = Math.round(W * g.dpr); cv.height = Math.round(H * g.dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      desk.hidden = lane.hidden = !ex; desk.style.cssText = 'left:0;right:0;bottom:' + g.lane + 'px;height:' + g.desk + 'px'; lane.style.height = g.lane + 'px'; room(); build(); if(ex){ var y = H - g.lane / 2 + (nar ? 11 : 0); kN.place([g.k0, y, g.k1, y]); } if(cue.active()) cue.place();
    }
    function cork(){ return [G.m + G.f + 6, G.m + G.f + 4, G.W - 2 * (G.m + G.f + 6), G.y1 - 2 * (G.m + G.f) - 6]; }
    function corks(){ if(!(S.q && S.q.p.pic.mode === 'two')) return [[G.m, G.m, G.W - 2 * G.m, G.y1 - 2 * G.m]]; var a = G.m, w = G.W - 2 * a, h = G.y1 - 2 * a; return G.nar ? [[a, a, w, h / 2 - 4], [a, a + h / 2 + 4, w, h / 2 - 4]] : [[a, a, w / 2 - 7, h], [a + w / 2 + 7, a, w / 2 - 7, h]]; }
    function room(){
      var c = cx, W = G.W, H = G.H, i, g; c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#E8B98A'); g.addColorStop(1, '#B97B4E'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for(i = 0; i < W / 26; i++){ c.fillStyle = i % 2 ? 'rgba(255,235,205,.1)' : 'rgba(110,55,20,.05)'; c.fillRect(i * 26, 0, 26, H); }
      corks().forEach(function(R, n){ c.save(); c.shadowColor = 'rgba(60,25,5,.45)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#7B4A26'; c.beginPath(); c.roundRect(R[0], R[1], R[2], R[3], 9); c.fill(); c.restore(); var f = G.f, x = R[0] + f, y = R[1] + f, w = R[2] - 2 * f, h = R[3] - 2 * f; c.strokeStyle = 'rgba(255,205,150,.45)'; c.lineWidth = 1.5; c.strokeRect(R[0] + 3, R[1] + 3, R[2] - 6, R[3] - 6); c.strokeStyle = 'rgba(50,20,5,.4)'; c.beginPath(); [[R[0], R[1], x, y], [R[0] + R[2], R[1], x + w, y], [R[0], R[1] + R[3], x, y + h], [R[0] + R[2], R[1] + R[3], x + w, y + h]].forEach(function(q){ c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); }); c.stroke();
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#D3A06A'; c.fillRect(x, y, w, h); for(i = 0; i < w * h / 60; i++){ var q = rnd(i, 1 + n); c.fillStyle = q < 0.4 ? 'rgba(120,70,30,.2)' : q < 0.75 ? 'rgba(255,225,175,.22)' : 'rgba(80,40,15,.18)'; c.beginPath(); c.ellipse(x + rnd(i, 2 + n) * w, y + rnd(i, 3 + n) * h, 0.8 + rnd(i, 4) * 2.4, 0.6 + rnd(i, 5) * 1.5, rnd(i, 6) * 3, 0, 7); c.fill(); }
        g = c.createRadialGradient(x + w / 2, y + h * 0.35, 10, x + w / 2, y + h * 0.45, Math.max(w, h) * 0.66); g.addColorStop(0, 'rgba(255,240,195,.42)'); g.addColorStop(0.6, 'rgba(255,225,170,.05)'); g.addColorStop(1, 'rgba(70,30,5,.32)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(60,25,5,.55)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore(); });
      if(G.lane){ var yl = H - G.lane / 2 + (G.nar ? 11 : 0); c.fillStyle = '#EFE3C9'; c.fillRect(0, H - G.lane, W, G.lane); c.fillStyle = '#B39466'; c.fillRect(0, H - G.lane, W, 3); c.strokeStyle = '#BBA47A'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(G.k0, yl); c.lineTo(G.k1, yl); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#8F7748'; for(i = 0; i <= 15; i++){ var xt = mix(G.k0, G.k1, i / 15); c.beginPath(); c.moveTo(xt, yl + 7); c.lineTo(xt, yl + (i % 5 ? 10 : 14)); c.stroke(); } }
      if(G.desk){ var y0 = G.y1, Hd = H - G.lane; g = c.createLinearGradient(0, y0, 0, Hd); g.addColorStop(0, '#9A6235'); g.addColorStop(0.1, '#B87A45'); g.addColorStop(1, '#8E5930'); c.fillStyle = g; c.fillRect(0, y0, W, Hd - y0); c.fillStyle = 'rgba(255,220,170,.5)'; c.fillRect(0, y0, W, 2.5); c.strokeStyle = 'rgba(70,35,10,.2)'; c.lineWidth = 1.3; for(i = 0; i < 16; i++){ var yy = y0 + 8 + i * (Hd - y0 - 14) / 15; c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(W * 0.3, yy + (rnd(i, 1) - 0.5) * 16, W * 0.6, yy + (rnd(i, 2) - 0.5) * 16, W, yy + (rnd(i, 3) - 0.5) * 8); c.stroke(); }
        if(W > 1050){ var mx = W - 74, my = y0 + 60; c.fillStyle = 'rgba(50,22,5,.3)'; c.beginPath(); c.ellipse(mx + 8, my + 8, 42, 40, 0, 0, 7); c.fill(); c.strokeStyle = '#F4EBDD'; c.lineWidth = 9; c.beginPath(); c.ellipse(mx + 36, my + 6, 15, 12, 0.4, 0, 7); c.stroke(); c.fillStyle = '#F4EBDD'; c.beginPath(); c.arc(mx, my, 36, 0, 7); c.fill(); c.fillStyle = '#6A3D1E'; c.beginPath(); c.arc(mx, my, 29, 0, 7); c.fill(); c.fillStyle = 'rgba(255,225,180,.35)'; c.beginPath(); c.ellipse(mx - 9, my - 10, 12, 6, -0.6, 0, 7); c.fill();
          c.save(); c.translate(46, y0 + 76); c.rotate(-1.15); c.fillStyle = 'rgba(50,22,5,.28)'; c.fillRect(-48, 5, 104, 9); c.fillStyle = '#F2B632'; c.fillRect(-52, -5, 88, 10); c.fillStyle = '#D9952A'; c.fillRect(-52, 1, 88, 4); c.fillStyle = '#E8CFA6'; c.beginPath(); c.moveTo(36, -5); c.lineTo(54, 0); c.lineTo(36, 5); c.fill(); c.fillStyle = '#2B2B33'; c.beginPath(); c.moveTo(48, -1.7); c.lineTo(54, 0); c.lineTo(48, 1.7); c.fill(); c.fillStyle = '#E07A86'; c.fillRect(-60, -5, 9, 10); c.restore(); } }
    }

    /* ---- what hangs on the board: the 15 cards, or the picture of a problem */
    function build(){
      board.innerHTML = ''; BD = []; if(!G) return; if(!S.q){ var B = Board(cork(), S.d.cards, S.d.word, G.nar ? 4 : 6, G.nar ? 2 : 4); BD = [B]; if(S.step === 'done'){ B.all(true, true); B.reveal(X.glow(S.n, S.warn)); } sync(); return; }
      var p = S.q.p, c = p.pic, done = S.q.done, W = G.W, H = G.H; board.setAttribute('aria-label', 'A cork board. ' + (c.mode === 'board' ? 'Words: ' + c.cards.map(function(x){ return x.w; }).join(', ') : c.mode === 'two' ? c.boards.map(function(b, i){ return (i ? 'Second' : 'First') + ' board: ' + b.cards.map(function(x){ return x.w; }).join(', '); }).join('. ') : 'It shows what the problem says.') + '.');
      if(c.mode === 'board'){ var b = Board(cork(), c.cards, c.word, G.nar ? 4 : 5, G.nar ? 2 : 4); b.all(true, true); BD = [b]; if(done) b.reveal(c.cards.filter(function(x){ return x.fits; }).length / 12); }
      if(c.mode === 'two') corks().forEach(function(R, i){ var q = c.boards[i], top = G.nar ? 26 : 38, f = G.f, b = Board([R[0] + f + 5, R[1] + f + top, R[2] - 2 * f - 10, R[3] - 2 * f - top - 4], q.cards, q.word, G.nar ? 4 : 3, 2, (i ? 'Second' : 'First') + (q.warn ? ': told ' + q.warn + ' the list' : ' board')); b.all(true, true); BD.push(b); if(done) b.reveal(X.glow(q.fit, q.warn)); });
      if(c.mode === 'bars') paper(bars(c), 620);
      if(c.mode === 'dots') paper(dots(c), 640);
      if(c.mode === 'story') story(c, done);
      if(c.mode === 'ask') talk(c, p, done);
    }
    function paper(html, max){ var e = el('div', 'fm-paper', html + pin('#D8563A')), w = Math.min(max, G.W - 2 * (G.m + G.f) - 20), h = Math.min(G.H - 2 * (G.m + G.f) - 26, w * (G.nar ? 0.76 : 0.68)); e.style.cssText = 'left:' + (G.W - w) / 2 + 'px;top:' + (G.H - h) / 2 + 'px;width:' + w + 'px;height:' + h + 'px'; board.appendChild(e); }
    function bars(c){ var w = 560, h = G.nar ? 380 : 340, x0 = 60, y1 = h - 52, k = (y1 - 40) / 100, o = '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><text x="' + x0 + '" y="24" class="t">“Yes, I saw it”</text>'; [0, 25, 50, 75, 100].forEach(function(v){ o += '<path d="M' + x0 + ' ' + (y1 - v * k) + 'H' + (w - 16) + '" stroke="#C9BFA8" stroke-width="' + (v ? 1 : 2.5) + '"/><text x="' + (x0 - 8) + '" y="' + (y1 - v * k + 6) + '" text-anchor="end" class="n">' + v + (v === 100 ? '%' : '') + '</text>'; });
      c.bars.forEach(function(b, i){ var x = x0 + 30 + i * 158, H1 = b[1] * k; o += '<rect class="fm-bar" x="' + x + '" y="' + (y1 - H1) + '" width="98" height="' + H1 + '" rx="5" fill="' + ['#2F7FB8', GONE, '#8A8F98'][i] + '"/><text x="' + (x + 49) + '" y="' + (y1 - H1 - 9) + '" text-anchor="middle" class="v">' + b[1] + '%</text><text x="' + (x + 49) + '" y="' + (y1 + 28) + '" text-anchor="middle" class="l">' + ['shown', 'missing', 'other new'][i] + '</text>'; }); return o + '</svg>'; }
    function dots(c){ var o = '<svg viewBox="0 0 600 ' + (G.nar ? 430 : 350) + '" aria-hidden="true">', cols = 10; c.groups.forEach(function(g, k){ var x0 = 22 + k * 300, i; o += '<text x="' + x0 + '" y="30" class="t">' + X.cap(g[0]) + '</text><text x="' + x0 + '" y="58" class="l">' + g[1] + ' people</text>'; for(i = 0; i < g[1]; i++){ var x = x0 + 12 + (i % cols) * 26, y = 90 + Math.floor(i / cols) * 44, f = i < g[2] ? '#2C7A3F' : '#C9B9A2'; o += '<g fill="' + f + '"><circle cx="' + x + '" cy="' + y + '" r="6.5"/><path d="M' + (x - 9) + ' ' + (y + 27) + 'q0 -18 9 -18t9 18z"/></g>'; } }); return o + '<g transform="translate(22 ' + (G.nar ? 400 : 330) + ')"><circle cx="8" cy="-6" r="8" fill="#2C7A3F"/><text x="24" y="0" class="l">right</text><circle cx="98" cy="-6" r="8" fill="#C9B9A2"/><text x="114" y="0" class="l">wrong</text></g></svg>'; }
    function story(c, done){
      var B = cork(), n = c.notes.length, nar = G.nar, sv = '', at = c.notes.map(function(t, i){ return nar ? [B[0] + 6 + (i % 2) * 14, B[1] + 10 + i * (B[3] - 6) / n, B[2] - 26, (B[3] - 6) / n - 18] : [B[0] + 10 + i * (B[2] - 8) / n, B[1] + Math.max(20, (B[3] - 330) / 2) + (i % 2) * 24, (B[2] - 8) / n - 24, Math.min(B[3] - 90, 270)]; }), field = el('div', 'fm-field'); board.appendChild(field);
      c.notes.forEach(function(t, i){ var e = el('div', 'fm-note' + (done && i === c.from ? ' is-from' : '') + (done && i === 2 ? ' is-gone' : ''), '<b>' + t[0] + '</b><p>' + t[1] + '</p>' + pin(['#2F7FB8', '#E0A526', GONE][i])); e.style.cssText = 'left:' + at[i][0] + 'px;top:' + at[i][1] + 'px;width:' + at[i][2] + 'px;min-height:' + at[i][3] + 'px;--r:' + (nar ? 0.4 : 1.4) * (i % 2 ? 1 : -1) + 'deg'; field.appendChild(e); });
      function pt(i){ return [at[i][0] + at[i][2] / 2, at[i][1] + 2]; } if(done && c.from >= 0){ var a = pt(c.from), b = pt(2), xr = B[0] + B[2] - 5; sv = '<path pathLength="100" class="a" d="M' + (nar ? (at[c.from][0] + at[c.from][2] - 7) + ' ' + (a[1] + 34) + 'Q' + (xr + 16) + ' ' + (a[1] + b[1] + 68) / 2 + ' ' + (at[2][0] + at[2][2] - 7) + ' ' + (b[1] + 30) : a[0] + ' ' + a[1] + 'Q' + (a[0] + b[0]) / 2 + ' ' + (Math.min(a[1], b[1]) - 34) + ' ' + b[0] + ' ' + b[1]) + '"/>'; }
      if(done && c.from < 0){ var f = el('div', 'fm-usual', 'what usually fits'); f.style.cssText = nar ? 'right:' + (G.W - B[0] - B[2] + 10) + 'px;top:' + (at[2][1] - 17) + 'px' : 'left:' + at[2][0] + 'px;width:' + at[2][2] + 'px;top:' + Math.min(at[2][1] + at[2][3] + 14, G.H - 70) + 'px'; field.appendChild(f); }
      field.insertAdjacentHTML('beforeend', '<svg class="fm-threads is-top"><g class="fm-th is-on">' + sv + '</g></svg>');
    }
    function talk(c, p, done){
      var H = G.H, W = G.W, nar = G.nar, h = nar ? Math.min(H * 0.42, 330) : Math.min(H * 0.66, 440), field = el('div', 'fm-field'), ask = c.q || (done ? p.options.filter(function(o){ return o.key === 'open'; })[0].t : ''); board.appendChild(field);
      [['female2-cG', 0], ['adult3-cE', 1]].forEach(function(q){ var im = el('img', 'fm-man'); im.alt = ''; im.src = PEOPLE + q[0] + '.webp'; im.style.cssText = (q[1] ? 'right:' : 'left:') + (nar ? 16 : W * 0.1) + 'px;bottom:' + (nar ? 6 : 8) + 'px;height:' + h + 'px'; field.appendChild(im); });
      var a = el('div', 'fm-say is-w', '<b>Witness</b>' + T.esc(c.said)), b = el('div', 'fm-say is-i' + (ask ? '' : ' is-q'), '<b>Interviewer</b>' + (ask ? T.esc(ask) : '?')); if(done && c.q){ var w = p.options.filter(function(o){ return o.key === 'add'; })[0].t.replace(/^The /, ''), re = new RegExp('(' + w.replace(/[^\w ]/g, '') + ')', 'i'); b.innerHTML = '<b>Interviewer</b>' + T.esc(ask).replace(re, '<mark>$1</mark>'); }
      a.style.cssText = nar ? 'left:18px;top:20px;width:' + (W * 0.6) + 'px' : 'left:' + W * 0.05 + 'px;bottom:' + (h + 26) + 'px;width:' + W * 0.4 + 'px'; b.style.cssText = nar ? 'right:18px;top:92px;width:' + (ask ? W * 0.62 : 110) + 'px' : 'right:' + W * 0.05 + 'px;bottom:' + (h + 26) + 'px;width:' + (ask ? W * 0.42 : 150) + 'px'; field.appendChild(a); field.appendChild(b); if(nar) b.style.top = a.offsetTop + a.offsetHeight + 7 + 'px';
    }

    /* ================================================================ the desk: the start, the six cards, what studies found */
    var bGo = el('button', 'tk2-btn tk2-btn-pri fm-go'); bGo.type = 'button'; bGo.addEventListener('click', function(){ first(); if(S.step === 'ready') play(); else if(S.step === 'show') endShow(); else if(S.step === 'pick') open(); else fresh(); });
    function chart(w, h){ // the order only: a slope that rises with the fitting words, no scale and no numbers on it, and the place of this board
      var x0 = 34, x1 = w - 34, y1 = h - 30, t = 14, x = function(n){ return mix(x0, x1, n / 15); }, half = S.warn === 'before', wedge = function(k, o){ return '<path d="M' + x0 + ' ' + y1 + 'L' + x1 + ' ' + (y1 - (y1 - t) * k) + 'V' + y1 + 'Z" fill="' + GONE + '" opacity="' + o + '"/>'; }, o = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + (half ? wedge(1, 0.18) + wedge(0.5, 0.85) : wedge(1, 0.85)) + '<path d="M' + (x0 - 10) + ' ' + y1 + 'H' + (w - 14) + '" stroke="#6B5B3E" stroke-width="2"/><text x="' + (x0 + 4) + '" y="' + (y1 - 24) + '" class="s">less often</text><text x="' + (x1 - 8) + '" y="' + (y1 - 7) + '" text-anchor="end" class="s" style="fill:#fff">' + (half ? 'about half' : 'more often') + '</text>';
      [0, 5, 10, 15].forEach(function(n){ o += '<text x="' + x(n) + '" y="' + (y1 + 27) + '" text-anchor="middle" class="n">' + n + '</text>'; }); return o + '<path class="fm-here" d="M0 0l-7 10h14z" style="transform:translate(' + x(S.n) + 'px,' + (y1 + 3) + 'px)" fill="#C2410C"/></svg>';
    }
    function deskNow(){
      desk.innerHTML = ''; desk.className = 'fm-desk is-' + S.step; var nar = G && G.nar; bGo.textContent = { ready: 'Turn the cards', show: 'Skip to the question', pick: 'Show the board', done: 'Try new words' }[S.step];
      if(S.step === 'ready'){ desk.appendChild(el('p', 'fm-slip', S.warn === 'before' ? 'Watch out: one word that fits is missing. Do not fall for it.' : '15 words, one after the other. Just read them.')); desk.appendChild(bGo); }
      if(S.step === 'show'){ desk.appendChild(el('p', 'fm-slip fm-big', '')); desk.appendChild(bGo); }
      if(S.step === 'pick'){ if(S.warn === 'after') desk.appendChild(el('p', 'fm-slip', 'Watch out: a word that fits may not have been there.')); var g = el('div', 'fm-six'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Which words did you see?'); S.d.test.forEach(function(t){ var b = el('button', 'fm-t', t.w); b.type = 'button'; b.setAttribute('aria-pressed', S.picks[t.w] ? 'true' : 'false'); b.addEventListener('click', function(){ S.picks[t.w] = !S.picks[t.w]; b.setAttribute('aria-pressed', S.picks[t.w] ? 'true' : 'false'); }); g.appendChild(b); }); desk.appendChild(g); desk.appendChild(bGo); }
      if(S.step === 'done'){
        if(!S.changed){ var six = el('div', 'fm-res'); six.appendChild(el('p', 'fm-rk', narrow() || window.innerWidth < 1280 ? 'Blue dot: you tapped it' : 'The six words')); var ul = el('ul'); S.d.test.forEach(function(t){ ul.appendChild(el('li', 'is-' + t.kind + (S.picks[t.w] ? ' is-you' : ''), '<b>' + t.w + '</b> ' + { shown: 'was there', missing: 'never there', 'new': 'new' }[t.kind] + (S.picks[t.w] ? '<i>you tapped it</i>' : ''))); }); six.appendChild(ul); desk.appendChild(six); }
        var n = el('figure', 'fm-study'), w = nar ? Math.min(330, G.W - 30) : 330, h = nar ? 92 : 104; n.innerHTML = '<figcaption>How often people recall it (order only)</figcaption>' + chart(w, h) + '<p class="tk2-sr">The more words fit, the more often people recall the missing word.' + (S.warn === 'before' ? ' With a warning before the list about half as often.' : '') + '</p>'; desk.appendChild(n); desk.appendChild(bGo);
      }
    }
    function sync(){ var free = S.step === 'ready' || S.step === 'done'; kN.value(S.n); kN.hide(!!S.q || !free); lane.classList.toggle('is-off', !free); lane.querySelector('.fm-ln').textContent = S.n + ' of 15'; CH.forEach(function(b){ b.setAttribute('aria-pressed', b.n === S.n ? 'true' : 'false'); b.disabled = !free; }); W0.forEach(function(w){ var y = w[0] === S.warn; WB[w[0]].setAttribute('aria-checked', y ? 'true' : 'false'); WB[w[0]].tabIndex = y ? 0 : -1; WB[w[0]].disabled = !free; }); }
    function words(){ if(S.q) return; var o = { step: S.step, n: S.n, warn: S.warn, picked: S.changed ? null : !!S.picks[S.d.word] }, t = X.sentence(o, S.d); cause.say(t || 'Read each word as it turns.'); board.setAttribute('aria-label', S.step === 'done' ? 'The open board: ' + S.d.cards.map(function(c){ return c.w; }).join(', ') + '. In the middle, never shown: ' + S.d.word + '.' : 'A cork board with 15 cards, face down.'); if(S.step !== 'show') say(cause.el.textContent); }
    function step(v){ S.step = v; sync(); deskNow(); words(); }

    /* ---- the run */
    var runT = 0, at = -1, EACH = 1150;
    function stop(){ clearTimeout(runT); if(BD[0] && at >= 0 && at < X.SIZE && !S.q) BD[0].up(at, false); at = -1; }
    function play(){ stop(); S.picks = {}; S.changed = false; T.event('intropsychology-tool-use', { tool: SLUG, what: 'turn' }); tour.did('go'); step('show'); BD[0].C.forEach(function(q){ q.el.style.setProperty('--d', '0s'); }); next(); }
    function next(){ if(at >= 0) BD[0].up(at, false); at++; if(at >= X.SIZE){ endShow(); return; } BD[0].up(at, true, true); var w = S.d.cards[at].w, b = desk.querySelector('.fm-big'); if(b) b.innerHTML = 'Word ' + (at + 1) + ' of 15'; live.textContent = w; runT = setTimeout(next, EACH); }
    function endShow(){ stop(); step('pick'); var f = desk.querySelector('.fm-t'); if(f && document.activeElement === document.body) f.focus({ preventScroll: true }); }
    function open(){ tour.did('open'); step('done'); BD[0].all(true); setTimeout(function(){ if(S.step === 'done' && BD[0] && !S.q) BD[0].reveal(X.glow(S.n, S.warn)); }, K.reduced() ? 0 : 900); T.event('intropsychology-tool-use', { tool: SLUG, what: 'open' }); }
    function fresh(){ stop(); var t; do { t = Math.floor(Math.random() * X.THEMES.length); } while(t === S.d.theme); S.d = X.deal(rng(), S.n, t); S.picks = {}; S.changed = false; S.step = 'ready'; build(); step('ready'); if(!K.reduced()){ board.classList.remove('is-dealt'); void board.offsetWidth; board.classList.add('is-dealt'); } }
    function setN(n){ if(S.step === 'show' || S.step === 'pick' || n === S.n) return; S.n = n; X.refit(S.d, n); if(S.step === 'ready'){ var t = X.deal(rng(), n, S.d.theme); S.d = t; BD[0].set(S.d.cards); step('ready'); return; } S.changed = true; tour.did('fit'); BD[0].set(S.d.cards, true); BD[0].retie(X.glow(n, S.warn)); sync(); deskNow(); words(); }
    function setWarn(v){ if(S.step === 'show' || S.step === 'pick' || S.warn === v) return; first(); S.warn = v; T.event('intropsychology-tool-use', { tool: SLUG, what: 'warn-' + (v || 'none') }); if(S.step === 'done'){ S.changed = true; BD[0].retie(X.glow(S.n, v)); } sync(); deskNow(); words(); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ips-fm-go', text: 'Tap, then read each word', side: 'below', at: function(){ var r = bGo.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 2]; } });
    var tour = K.tour({ key: 'ips-fm', label: 'Show me how', steps: [
      { id: 'go', text: 'Turn the cards and read each word once.', target: function(){ return bGo; } },
      { id: 'open', text: 'Tap the words you remember. Then look at the board.', target: function(){ return S.step === 'pick' || S.step === 'show' ? bGo : desk; } },
      { id: 'fit', text: 'Now let fewer words belong together. Watch the threads and the light in the middle.', target: function(){ return S.step === 'done' ? kN.el.querySelector('.tk2-knob') : lane; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ S.n = X.SIZE; S.warn = ''; fresh(); } tour.start(true); }
    var ref = el('div', 'fm-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Why it happens</h3><p>You do not store a list like a photo. You also store what it is about. Every word that fits brings the missing one to mind a little. Later it feels familiar, and it is easy to take “it came to mind” for “I saw it”.</p>' +
        '<h3 class="ls-title-l">What was measured</h3>' + T.dataTable(['Study', 'What they did', 'Result'], [['Roediger and McDermott 1995, study 1', '36 students, lists of 12 fitting words', 'The missing word was recalled for ' + F.recall12 + ' of 100 lists'], ['Same, study 2', '30 students, lists of 15 fitting words, not recalled first', 'They said yes to ' + F.yesMissing + '% of missing words, ' + F.yesShown + '% of words that were shown and ' + F.yesNew + '% of words from other lists'], ['Robinson and Roediger 1997', '15 words, 3 to 15 of them fitting', 'The more words fitted, the more often the missing word was recalled'], ['Roediger and Gallo, a review', 'People told about the trick before the lists', 'It is recalled about half as often'], ['Same review', 'People told only after the lists', 'Hardly any change in what they recognize']], 'Results from real groups') +
        '<p>Of the 1997 study we could read only the summary. It gives the order but no numbers, so the small picture on the desk has none either.</p>' +
        '<h3 class="ls-title-l">What it does not show</h3><p>Your own answers say nothing about how good your memory is. Falling for the missing word is normal, and so is not falling for it.</p><p>A word in a list is a small thing. These studies do not tell how often people come to remember whole events that never happened, and they say nothing about whether any one person’s memory of an event is true. Clear, central details of what we live through are often kept well.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The word lists are our own and have not been tested on groups, so the pull of ours may differ. In the studies people heard more lists and wrote words down. Here you see one list and tap. The light in the middle is a drawing of the pull, not a measurement.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same board */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, typed = p.key != null, num = null, inp = null; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; G = null; layout(true); kN.hide(true); refHtml();
      var form = el('form', 'fm-form'), msg = el('div', 'fm-msg'), sol = el('ol', 'fm-sol'), act = el('div', 'fm-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'fm-num', '<span class="fm-lab">Your answer</span><span class="fm-inp"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'fm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fm-op', '<input type="radio" name="fm-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); form.addEventListener('change', clear); }
      var chk = el('button', 'tk2-btn tk2-btn-pri fm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); var ks = typed ? p.key + (p.unit === '%' ? '%' : ' ' + p.unit) : '';
        if(typed){ if(shown) inp.value = String(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (typed ? ks + '.' : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t).replace(/([^.?!])$/, '$1.')) + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'fm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(BD.length){ var c = p.pic; BD.forEach(function(b, i){ b.reveal(c.mode === 'two' ? X.glow(c.boards[i].fit, c.boards[i].warn) : c.cards.filter(function(x){ return x.fits; }).length / 12); }); } else build(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function show(){ G = null; layout(true); sync(); deskNow(); words(); refHtml(); }
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); if(S.step === 'show'){ stop(); S.step = 'ready'; } S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(); if(S.step === 'ready') cue.show(); }
      if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fm-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ var w = G && G.W, h = G && G.H; layout(); if(G && (G.W !== w || G.H !== h) && !S.q) deskNow(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(S.step !== 'show') layout(true); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden && S.step === 'show'){ stop(); step('ready'); } }); // nobody misses words in a hidden tab

    // read by the checks, never by the page
    window.__fm = { S: S, B: function(){ return BD; }, G: function(){ return G; } };
  });
})();
