/* PCR Lab (cellbiology/tools/pcr-lab.html): docs/tools-v2-pcr-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: two primers mark the ends of a piece, and each cycle at most doubles what lies between them.
   Three pictures on one canvas. Copy: every strand of the first four cycles, moved by one knob that rides on the temperature
   curve; the yellow band is the target, so a strand that is too long sticks out of it. Primers: two real genes that are nearly
   twins, two primers to drag, and the letters under them. Count: two tubes and their curves; drag a crossing.

   Everything is drawn from CelMath.pcrLab: run(v) gives the strands, outcome() what two primers do, glow() a curve. So a drag
   back is the same film backward and no label can disagree with the DNA. S.view is the picture now (cyc, pri, q, or a
   problem's seq, seq2, pairs). */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.pcrLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'pcr-lab', Q = X.K, W0 = X.W;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, [light, mid, deep]: old strands blue gray, what the forward primer starts green, what the reverse primer
     starts orange (the primers themselves in the full color), the target yellow, polymerase teal, the twin gene purple. */
  var COL = { old: ['#B9CBDD', '#5F7F9F', '#2F4A66'], F: ['#BDEFD5', '#4DB986', '#1C6E47'], R: ['#FFDDB5', '#F0A04B', '#9A5210'], pF: ['#7FE0B0', '#0E8A52', '#06452A'], pR: ['#FFB066', '#D25E00', '#6E2F00'], pol: ['#A7DDE0', '#2E8F97', '#0F4F56'], twin: ['#DCC8FF', '#8A5AD6', '#4A2590'], q: ['#9CC9F5', '#2C6FB3', '#123F6C'], q2: ['#F5B8D2', '#C23E7C', '#741A45'], q3: ['#D9C79A', '#94772A', '#574309'], q4: ['#C9B9F0', '#7450C2', '#3E2480'] };
  var BASE = { A: '#F3B8A8', T: '#F5DE9C', G: '#B5DDC4', C: '#B4CFF0' }, LET = 'ACGT';
  var C = {
    light: { b0: '#EDF5F8', b1: '#CFE2EA', lab: '#0B1B33', pill: 'rgba(255,255,255,.95)', pillS: '#8FA6B8', drop: 'rgba(255,255,255,.55)', rail: '#7E95A6', bad: '#B3261E', sh: 'rgba(20,45,65,.22)', nuc: 0.5, band: 'rgba(255,208,50,.28)', bandS: '#B88900', hot: '#C8321A', paper: 'rgba(255,255,255,.86)', grid: '#C3D6E1', glass: 'rgba(255,255,255,.55)', glassS: '#6E8898', dim: '#4A5F70' },
    dark: { b0: '#1E333E', b1: '#12212A', lab: '#F4F7F8', pill: 'rgba(16,30,38,.94)', pillS: '#6F8A9A', drop: 'rgba(255,255,255,.045)', rail: '#8FA9B7', bad: '#FF9A8F', sh: 'rgba(0,0,0,.4)', nuc: 0.42, band: 'rgba(255,214,80,.2)', bandS: '#F0C64A', hot: '#FF8A6B', paper: 'rgba(18,32,40,.88)', grid: '#35505F', glass: 'rgba(255,255,255,.08)', glassS: '#8FA9B7', dim: '#B4C6D1' }
  }, P;

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function freshQ(){ return { ct: [18, 23], cur: 40 }; }
    var EX = { cyc: { v: 0 }, pri: X.start(), q: freshQ() }, tab = 'cyc', S = { mode: 'explore', q: null, view: 'cyc', fig: null }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var WHY = { cyc: 'Two primers mark a piece, and each cycle can double it', pri: 'Where the primers sit decides which piece is copied', q: 'The more DNA at the start, the sooner the glow' };
    var stage = el('div', 'pc-stage'), head = K.head({ purpose: WHY.cyc, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'cyc', items: [{ value: 'cyc', label: 'Copy a piece', short: 'Copy' }, { value: 'pri', label: 'Design primers', short: 'Primers' }, { value: 'q', label: 'Count with qPCR', short: 'qPCR' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'pc-scene', '<svg class="pc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'pc-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the picture looks like this' }), why = el('div', 'pc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0, said = ''; function say(t){ clearTimeout(sayT); if(t === said) return; sayT = setTimeout(function(){ said = t; live.textContent = t; }, 500); }
    function button(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }

    /* ---- controls on the picture */
    var bar = el('div', 'pc-bar'); layer.el.appendChild(bar);
    var pl = K.player({ min: 0, max: 1, speed: function(){ return tab === 'q' ? 0.13 : 0.17 / Q.END; }, get: function(){ return tab === 'q' ? EX.q.cur / Q.CMAX : EX.cyc.v / Q.END; }, set: function(x){ if(tab === 'q') setCur(x * Q.CMAX); else setV(x * Q.END); }, stops: stopsAt, hold: 0, onStart: function(){ first(); tour.did('play'); T.event('cellbiology-tool-set', { tool: SLUG, what: 'play' }); }, labels: { play: 'Play', again: 'Play again' } });
    var bReset = button('pc-b is-ic', K.icon('again'), 'Start over', function(){ pl.stop(); if(tab === 'cyc') EX.cyc.v = 0; else if(tab === 'pri') EX.pri = X.start(); else EX.q = freshQ(); A.ext = 1; sync(); change(); });
    var heat = el('div', 'pc-heat', '<label for="pc-t">Pair at <b></b></label><span class="pc-hw"><input id="pc-t" type="range" min="' + Q.T0 + '" max="' + Q.T1 + '" step="1"><i class="pc-tm is-F" title="Forward primer melts"></i><i class="pc-tm is-R" title="Reverse primer melts"></i></span>'), hIn = heat.querySelector('input');
    hIn.addEventListener('input', function(){ first(); tour.did('heat'); EX.pri.T = +hIn.value; sync(); change(); });
    [pl.el, bReset, heat].forEach(function(x){ bar.appendChild(x); });
    function stopsAt(){ if(tab === 'q') return [EX.q.ct[0], EX.q.ct[1]].sort(function(a, b){ return a - b; }).map(function(x){ return x / Q.CMAX; }); var l = [], i; for(i = 0; i < Q.CYC; i++) l.push(i + Q.PH.h1, i + Q.PH.l1, i + 1); l.push(Q.CYC + Q.PILE * 6 / 26, Q.CYC + Q.PILE * 16 / 26); return l.map(function(x){ return x / Q.END; }); }
    function setV(v){ v = clamp(v, 0, Q.END); EX.cyc.v = v; kV.value(v); change(true); }
    function setCur(v){ EX.q.cur = clamp(v, 0, Q.CMAX); kC.value(EX.q.cur); change(true); }

    /* ---- knobs */
    var kV = K.handle(layer, { key: 'cel-pc-time', label: 'Time in the PCR machine', value: 0, min: 0, max: Q.END, step: 0.05, chip: false, at: function(v){ return G && S.view === 'cyc' && !S.q ? railAt(v) : null; }, dir: function(){ return 0; },
      pick: function(x){ return G ? clamp(Math.round((x - G.rx) / G.rw * Q.END * 200) / 200, 0, Q.END) : null; }, keys: function(v, k, big){ var d = /^Arrow(Right|Up)$/.test(k) ? 1 : /^Arrow(Left|Down)$/.test(k) ? -1 : k === 'PageUp' ? 20 : k === 'PageDown' ? -20 : 0; if(k === 'Home') return 0; if(k === 'End') return Q.END; return d ? clamp(Math.round((v + d * 0.05 * (big && Math.abs(d) < 20 ? 5 : 1)) * 200) / 200, 0, Q.END) : undefined; },
      valuetext: function(v){ var r = X.run(v); return r.pile ? 'cycle ' + r.done : 'cycle ' + (r.c + 1) + ', ' + Math.round(r.T) + ' degrees'; }, tag: function(v){ var r = X.run(v); return r.pile ? 'cycle ' + r.done : Math.round(r.T) + ' °C'; }, tagSide: function(v){ return G && railAt(v)[0] > G.W - 112 ? 'left' : 'right'; }, onStart: function(){ pl.stop(); }, onInput: function(v){ first(); pl.stop(); tour.did('drag'); setV(v); } });
    var kP = {}; ['F', 'R'].forEach(function(k){ kP[k] = K.handle(layer, { key: 'cel-pc-' + k, label: k === 'F' ? 'Forward primer, marks the left end' : 'Reverse primer, marks the right end', value: EX.pri[k].x, min: 0, max: Q.N, step: 1, chip: false, at: function(v){ return G && S.view === 'pri' ? [gx(v), G.yK] : null; }, dir: function(){ return 0; },
      pick: function(x){ var l = X.limits(EX.pri, k); return clamp(Math.round((x - G.gx) / G.gw * Q.N), l[0], l[1]); }, keys: function(v, key, big){ var d = /^Arrow(Right|Up)$/.test(key) ? 1 : /^Arrow(Left|Down)$/.test(key) ? -1 : key === 'PageUp' ? 10 : key === 'PageDown' ? -10 : 0, l = X.limits(EX.pri, k); if(key === 'Home') return l[0]; if(key === 'End') return l[1]; return d ? clamp(v + d * (big ? 10 : 1), l[0], l[1]) : undefined; },
      valuetext: function(v){ return 'at letter ' + (k === 'F' ? v + 1 : v) + ' of ' + Q.N; }, onInput: function(v){ first(); tour.did('primer'); EX.pri[k].x = v; sync(); change(true); } }); kP[k].el.classList.add('is-' + k); });
    var kQ = [0, 1].map(function(i){ var h = K.handle(layer, { key: 'cel-pc-ct', label: 'Tube ' + 'AB'[i] + ', the cycle where it crosses the line', value: 18, min: 10, max: 34, step: 0.1, chip: false, at: function(v){ if(!G || S.view !== 'q' || S.q) return null; var gap = Math.abs(EX.q.ct[0] - EX.q.ct[1]) / Q.CMAX * G.pw; return [cxx(v), gy(Q.GLINE) - (i ? 0 : Math.sqrt(Math.max(0, 42 * 42 - gap * gap)))]; }, dir: function(){ return 0; }, pick: function(x){ return clamp(Math.round((x - G.px) / G.pw * Q.CMAX * 10) / 10, 10, 34); }, valuetext: function(v){ return 'cycle ' + M.fixed(v, 1); }, tag: function(v){ return 'AB'[i] + ': ' + M.fixed(v, 1); }, tagSide: function(){ var a = EX.q.ct; return (i ? a[1] > a[0] : a[0] >= a[1]) ? 'right' : 'left'; }, onStart: function(){ pl.stop(); }, onInput: function(v){ first(); tour.did('curve'); EX.q.ct[i] = v; change(true); } }); h.el.classList.add('is-q' + i); return h; });
    var kC = K.handle(layer, { key: 'cel-pc-cur', label: 'Cycle now', value: 40, min: 0, max: Q.CMAX, step: 1, quiet: true, at: function(v){ return G && S.view === 'q' && !S.q ? [cxx(v), G.py + G.ph + 13] : null; }, dir: function(){ return 0; }, pick: function(x){ return clamp(Math.round((x - G.px) / G.pw * Q.CMAX * 4) / 4, 0, Q.CMAX); }, valuetext: function(v){ return 'cycle ' + Math.round(v); }, onStart: function(){ pl.stop(); }, onInput: function(v){ setCur(v); } });

    /* ---- one card per primer: how it is written, how warm it melts, and its three small controls */
    var card2 = {}; ['F', 'R'].forEach(function(k){
      var w = el('div', 'pc-card is-' + k), txt = el('div', 'pc-ct', '<span class="pc-cn"></span><b class="pc-cs"></b>'), nm = k === 'F' ? 'forward' : 'reverse'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', k === 'F' ? 'Forward primer' : 'Reverse primer');
      var m = button('pc-s', '−', 'Make the ' + nm + ' primer shorter', function(){ len(k, -1); }), p = button('pc-s', '+', 'Make the ' + nm + ' primer longer', function(){ len(k, 1); }), f = button('pc-s is-flip', '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg>', 'Turn the ' + nm + ' primer round, onto the other strand', function(){ first(); tour.did('flip'); EX.pri[k].out = !EX.pri[k].out; sync(); change(); turn(k); T.event('cellbiology-tool-set', { tool: SLUG, what: 'flip' }); });
      var l = button('pc-e is-l', '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', 'Move the ' + nm + ' primer one letter left', function(){ move(k, -1); }), r = button('pc-e is-r', '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', 'Move the ' + nm + ' primer one letter right', function(){ move(k, 1); });
      [txt, m, p, f].forEach(function(x){ w.appendChild(x); }); [w, l, r].forEach(function(x){ layer.el.appendChild(x); }); txt.addEventListener('click', function(){ turn(k); }); card2[k] = { el: w, n: txt.querySelector('.pc-cn'), s: txt.querySelector('.pc-cs'), m: m, p: p, f: f, l: l, r: r };
    });
    function len(k, d){ var p = EX.pri[k], n = clamp(p.n + d, Q.MIN, Q.MAX), l; if(n === p.n) return; var o = p.n; p.n = n; l = X.limits(EX.pri, k); if(p.x < l[0] || p.x > l[1]){ p.n = o; return; } first(); sync(); change(); }
    function move(k, d){ var p = EX.pri[k], l = X.limits(EX.pri, k), x = clamp(p.x + d, l[0], l[1]); if(x === p.x) return; first(); p.x = x; sync(); change(); }
    // the primer leaves the DNA and turns until its 5' end is on the left: that is how it is written
    var flier = el('div', 'pc-fly'); flier.setAttribute('aria-hidden', 'true'); layer.el.appendChild(flier); var flyA = null;
    function turn(k){
      if(!G || S.view !== 'pri' || !flier.animate) return; if(flyA){ flyA.forEach(function(a){ a.cancel(); }); flyA = null; } if(K.reduced()){ card2[k].s.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 350 }); return; }
      var q = X.primer(EX.pri, k), g = G.mag[k], cw = g.cw, left = q.d === 1 ? q.seq : X.rev(q.seq), y = laneY(g, q.d), x0 = g.x + (q.a - g.from) * cw, wpx = cw * q.n, r1 = card2[k].el.getBoundingClientRect(), r0 = scene.getBoundingClientRect(), z = r0.width / G.W || 1, sr = card2[k].s.getBoundingClientRect(), tx = (sr.left - r0.left) / z + (sr.width / z) / 2, ty = (sr.top - r0.top) / z + sr.height / z / 2, sc = clamp(sr.width / z / wpx * 0.86, 0.5, 1.1), rot = q.d === 1 ? 0 : 180;
      flier.innerHTML = '<i>' + (q.d === 1 ? '5′' : '3′') + '</i>' + left.split('').map(function(c){ return '<b style="width:' + cw + 'px;background:' + BASE[c] + '">' + c + '</b>'; }).join('') + '<i>' + (q.d === 1 ? '3′' : '5′') + '</i>'; flier.className = 'pc-fly is-on is-' + k; flier.style.fontSize = Math.min(15, cw * 0.86) + 'px';
      var fw = flier.offsetWidth, fh = flier.offsetHeight; flier.style.left = (x0 + wpx / 2 - fw / 2) + 'px'; flier.style.top = (y - fh / 2) + 'px'; var dx = tx - x0 - wpx / 2, dy = ty - y, kf = function(m, r, sc2, o){ return { transform: 'translate(' + dx * m + 'px,' + dy * m + 'px) rotate(' + r + 'deg) scale(' + sc2 + ')', opacity: o }; };
      var D = 1500, a = [flier.animate([kf(0, 0, 1, 1), Object.assign(kf(0.12, 0, 1.06, 1), { offset: 0.2 }), Object.assign(kf(1, rot, sc, 1), { offset: 0.86 }), kf(1, rot, sc, 0)], { duration: D, easing: 'ease-in-out' }), card2[k].s.animate([{ opacity: 0 }, { opacity: 0, offset: 0.84 }, { opacity: 1 }], { duration: D })];
      if(rot) flier.querySelectorAll('b,i').forEach(function(b){ a.push(b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(0)', offset: 0.2 }, { transform: 'rotate(' + -rot + 'deg)', offset: 0.86 }, { transform: 'rotate(' + -rot + 'deg)' }], { duration: D, easing: 'ease-in-out' })); });
      flyA = a; a[0].onfinish = function(){ flier.className = 'pc-fly'; flyA = null; }; a[0].oncancel = function(){ flier.className = 'pc-fly'; };
    }
    // the letters can be pulled along by hand as well
    var pull = null; scene.addEventListener('pointerdown', function(e){
      if(!G || S.q || e.target.closest('button,.tk2-handle,.pc-card,.pc-heat')) return; var p = local(e);
      if(S.view === 'cyc' && p[1] > G.ry - 22){ kV.grab(e); return; }
      if(S.view === 'pri') ['F', 'R'].forEach(function(k){ var g = G.mag[k]; if(p[0] > g.bx && p[0] < g.bx + g.bw && p[1] > g.by && p[1] < g.by + g.bh){ pull = { k: k, x: p[0], from: EX.pri[k].x, id: e.pointerId }; try{ scene.setPointerCapture(e.pointerId); }catch(x){} } });
    });
    scene.addEventListener('pointermove', function(e){ if(!pull || e.pointerId !== pull.id) return; var p = local(e), l = X.limits(EX.pri, pull.k), x = clamp(pull.from - Math.round((p[0] - pull.x) / G.mag[pull.k].cw), l[0], l[1]); if(x !== EX.pri[pull.k].x){ first(); tour.did('primer'); EX.pri[pull.k].x = x; sync(); change(true); } });
    ['pointerup', 'pointercancel'].forEach(function(n){ scene.addEventListener(n, function(){ pull = null; }); });
    function local(e){ var r = scene.getBoundingClientRect(), k = r.width / G.W || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }

    function sync(){
      var q = !!S.q, pri = !q && tab === 'pri'; bar.hidden = q; pl.el.hidden = pri; heat.hidden = !pri; kV.hide(q || tab !== 'cyc'); kP.F.hide(!pri); kP.R.hide(!pri); kQ.forEach(function(h){ h.hide(q || tab !== 'q'); }); kC.hide(q || tab !== 'q');
      ['F', 'R'].forEach(function(k){ var c = card2[k]; [c.el, c.l, c.r].forEach(function(x){ x.hidden = !pri; }); }); if(!pri) flier.className = 'pc-fly'; if(q) return;
      if(tab === 'cyc') kV.value(EX.cyc.v); if(tab === 'q'){ kQ.forEach(function(h, i){ h.value(EX.q.ct[i]); }); kC.value(EX.q.cur); }
      if(pri){
        var st = EX.pri; hIn.value = st.T; hIn.setAttribute('aria-valuetext', st.T + ' degrees Celsius'); heat.querySelector('b').textContent = st.T + ' °C';
        ['F', 'R'].forEach(function(k){ var p = X.primer(st, k), c = card2[k], f = clamp((p.tm - Q.T0) / (Q.T1 - Q.T0), 0, 1); kP[k].value(st[k].x); c.n.innerHTML = (k === 'F' ? 'Forward' : 'Reverse') + (G && G.sm ? '' : ' primer') + ' <em>melts at ' + p.tm + ' °C</em>'; c.s.textContent = X.five(p.seq); if(G && G.mag) c.s.style.fontSize = clamp((G.mag[k].bw - (G.W < 340 ? 126 : 151) - (G.sm ? 14 : 24)) / ((p.n + 6) * 0.612), 8.5, 16).toFixed(1) + 'px'; c.f.setAttribute('aria-pressed', String(st[k].out)); c.m.disabled = p.n <= Q.MIN; c.p.disabled = p.n >= Q.MAX; var tk = heat.querySelector('.pc-tm.is-' + k); tk.style.left = 'calc(' + (f * 100).toFixed(1) + '% + ' + (11 - 22 * f).toFixed(1) + 'px)'; tk.title = (k === 'F' ? 'Forward' : 'Reverse') + ' primer melts at ' + p.tm + ' °C'; });
      }
      pl.paint();
    }
    function first(){ cue.hide(true); cue2.hide(true); cue3.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, v = S.view; if(vh <= 540 && vw > vh){ scene.style.height = (S.q ? /seq/.test(v) || S.fig.one || v === 'bond' && S.fig.rows.length < 2 ? 230 : 340 : clamp(vh - 14, 372, 480)) + 'px'; return; } // a phone on its side: the whole picture fits the screen
      if(S.q){ scene.style.height = (v === 'seq' ? ph ? 190 : 250 : v === 'seq2' ? ph ? 170 : 200 : v === 'bond' ? S.fig.rows.length > 1 ? 290 : 190 : S.fig.one ? 220 : v === 'gel' ? 300 : ph ? 400 : 480) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 20 : 64)), ph ? 540 : 480, ph ? 600 : 660) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 120) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(W > 900 ? 1.75 : 2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = !!S.q, g = { W: W, H: H, sm: W < 620, q: q, low: H < 420 }; g.fs = g.sm ? 12.5 : 14.5;
      if(S.view === 'cyc'){ g.mx = g.sm ? 34 : 48; g.tally = q ? 20 : g.sm ? 78 : 30; g.rh = q ? 0 : g.low ? 74 : g.sm ? 90 : 104; g.y0 = q ? 62 : g.sm ? 114 : 84; if(g.low && !q) g.y0 = 72; g.y1 = H - g.rh - (q ? 14 : 18); g.rx = g.sm ? 54 : 82; g.rw = W - g.rx - (g.sm ? 20 : 28); g.ry = H - g.rh; }
      if(S.view === 'pri'){
        var two = W >= 800 || g.low && W >= 600, m = g.sm ? 6 : 16, cardH = 52, oh, mw = two ? (W - m * 3) / 2 : W - 2 * m, cw = clamp((mw - 72) / 26, 8, 27), lh = clamp(cw * 1.12, 13, g.low ? 16 : 27), mh = lh * 5 + 34; if(!two) lh = Math.min(lh, H > 610 ? 18 : 15), mh = lh * 5 + 30;
        var foot = two ? mh + cardH + m : 2 * (mh + cardH + 5) + 4; oh = H - foot - 52; if(oh < 128 && !g.low){ lh = Math.max(12.5, lh - (128 - oh) / (two ? 5 : 10)); mh = lh * 5 + 30; foot = two ? mh + cardH + m : 2 * (mh + cardH + 5) + 4; oh = H - foot - 52; } if(oh > 300) oh = 300;
        g.gx = g.sm ? 24 : 44; g.gw = W - 2 * g.gx; var top = 52 + (H - foot - 52 - oh) / 2; g.yD = top + oh * (g.low ? 0.24 : 0.27); g.yB = top + oh * (g.low ? 0.66 : 0.66); g.sD = clamp(oh * 0.055, 6, 14); g.sB = clamp(oh * 0.09, 9, 24); g.yK = Math.min(g.yB + g.sB + (g.low ? 17 : 24), H - foot - 14);
        var n = Math.min(30, Math.floor((mw - 72) / cw)); g.mag = {}; ['F', 'R'].forEach(function(k, i){ var bx = two ? m + i * (mw + m) : m, by = two ? H - foot : H - foot + i * (mh + cardH + 5); g.mag[k] = { k: k, bx: bx, by: by, bw: mw, bh: mh, n: n, cw: cw, lh: lh, x: bx + (mw - n * cw) / 2, y: by + lh * 0.95 + 12, from: 0 }; var c = card2[k]; c.el.style.cssText = 'left:' + bx + 'px;top:' + (by + mh - 2) + 'px;width:' + mw + 'px;height:' + cardH + 'px'; [[c.l, bx], [c.r, bx + mw - 30]].forEach(function(e){ e[0].style.cssText = 'left:' + e[1] + 'px;top:' + by + 'px;height:' + (mh - 2) + 'px'; }); });
      }
      if(S.view === 'q'){ var wide = W >= 700 && !q; g.tubes = q ? null : wide ? [14, 60, Math.min(W * 0.27, 330), H - 74] : [8, 54, W - 16, 142]; g.px = wide ? g.tubes[0] + g.tubes[2] + 44 : g.sm ? 30 : 48; g.pw = W - g.px - (g.sm ? 24 : 26); g.py = q ? 20 : wide ? 72 : 218; g.ph = H - g.py - (q ? 46 : 62); }
      G = g; bg = null; layer.el.classList.toggle('is-low', g.low); layer.el.classList.toggle('is-sm', g.sm); mags(); sync(); place(); paint(); requestAnimationFrame(place); kick();
    }
    function place(){ if(!G) return; [kV, kP.F, kP.R, kQ[0], kQ[1], kC].forEach(function(h){ if(!h.el.hidden) h.place(); }); [cue, cue2, cue3].forEach(function(c){ if(c.active()) c.place(); }); }
    function mags(){ if(!G.mag) return; ['F', 'R'].forEach(function(k){ var g = G.mag[k], p = X.primer(EX.pri, k); g.from = p.a - Math.floor((g.n - p.n) / 2); }); }

    /* ================================================================ pens. Light always comes from the top left of the screen. */
    function trace(c, p){ c.beginPath(); c.moveTo(p[0][0], p[0][1]); for(var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
    function tube(c, p, w, col, cap){
      c.lineCap = cap || 'round'; c.lineJoin = 'round'; trace(c, p); c.lineWidth = w + (w < 4 ? 1.2 : 2.4); c.strokeStyle = col[2]; c.stroke(); c.lineWidth = w; c.strokeStyle = col[1]; c.stroke(); if(w < 3) return;
      c.save(); c.translate(-w * 0.14, -w * 0.2); trace(c, p); c.lineWidth = w * 0.34; c.strokeStyle = col[0]; c.globalAlpha *= 0.9; c.stroke(); c.restore();
    }
    function arrow(c, x, y, d, w, col){ var r = w * 1.6 + 1; c.save(); c.translate(x, y); c.scale(d, 1); c.beginPath(); c.moveTo(r * 1.15, 0); c.lineTo(-r * 0.5, -r); c.lineTo(-r * 0.15, 0); c.lineTo(-r * 0.5, r); c.closePath(); c.lineJoin = 'round'; c.lineWidth = w < 3 ? 1.2 : 2; c.strokeStyle = col[2]; c.stroke(); c.fillStyle = col[1]; c.fill(); c.restore(); }
    function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    var TW = {}; function textW(t, fs){ var k = fs + font + t; if(TW[k] == null){ cx.font = '900 ' + fs + 'px ' + font; TW[k] = cx.measureText(t).width; } return TW[k]; }
    function pill(c, x, y, t, col, o){ // a name, kept inside the picture; o.to: the place it names
      o = o || {}; var fs = o.s || G.fs, w = textW(t, fs) + (G.sm ? 14 : 20), h = G.sm ? 21 : 26; x = clamp(x, w / 2 + 4, G.W - w / 2 - 4); if(o.to){ var ex = clamp(o.to[0], x - w / 2 + 10, x + w / 2 - 10), ey = y + (o.to[1] > y ? h / 2 : -h / 2); c.beginPath(); c.moveTo(ex, ey); c.lineTo(o.to[0], o.to[1]); c.lineWidth = 1.8; c.strokeStyle = col[1]; c.stroke(); }
      rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = o.full ? col[1] : P.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = o.full ? '#fff' : col[1]; c.stroke(); txt(c, x, y + 0.5, t, { s: fs, w: 900, fg: o.full ? '#fff' : P.lab }); pills.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, t]);
    }
    var pills = [];
    function tag(c, x, y, t, col, r){ r = r || (G.sm ? 9 : 11.5); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = col ? col[1] : P.pillS; c.stroke(); txt(c, x + 0.5, y + 0.5, t + '′', { s: r * 1.14, w: 900 }); }
    function closed(c, p){ var n = p.length, m = function(i){ var a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s0 = m(n - 1); c.beginPath(); c.moveTo(s0[0], s0[1]); for(var i = 0; i < n; i++){ var e = m(i); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); }
    function solid(c, p, col, flat){ var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); var w = x1 - x0, h = y1 - y0, r = Math.max(w, h); if(!flat){ c.save(); c.translate(2, 3); closed(c, p); c.fillStyle = P.sh; c.fill(); c.restore(); } var g = c.createRadialGradient(x0 + w * 0.32, y0 + h * 0.26, r * 0.04, x0 + w * 0.45, y0 + h * 0.45, r * 0.72); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); closed(c, p); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = col[2]; c.stroke(); }
    function fade(c, a, fn){ if(a <= 0.01) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); }
    /* polymerase holds the paired strands like a hand: a palm behind the DNA, a thumb in front. dir: the way it moves; side: where its template lies */
    var POL = [[-32, -20], [-28, -38], [-4, -44], [20, -38], [29, -18], [26, 8], [12, 23], [-14, 24], [-32, 10]], THUMB = [[-33, -16], [-29, -33], [-16, -38], [-9, -22], [-12, -4], [-10, 14], [-22, 20], [-32, 6]];
    function pol(c, x, y, dir, side, z, front){ solid(c, (front ? THUMB : POL).map(function(q){ return [x + q[0] * dir * z, y + q[1] * side * z]; }), COL.pol, front); }

    // bases are batched by color, so thirty strands cost four strokes
    var segs = { A: [], C: [], G: [], T: [] };
    function flush(c, w){ c.lineCap = 'butt'; c.lineWidth = w; LET.split('').forEach(function(b){ var l = segs[b]; if(!l.length) return; c.beginPath(); for(var i = 0; i < l.length; i += 3){ c.moveTo(l[i], l[i + 1]); c.lineTo(l[i], l[i + 2]); } c.strokeStyle = BASE[b]; c.stroke(); l.length = 0; }); }
    // the picture's own letters (drawn as colored sticks), the same in every copy because they belong to the place
    function baseAt(i){ return LET[Math.floor(rnd(i, 4) * 4) & 3]; }

    /* ================================================================ copy a piece: every strand of the first cycles */
    function sx(u){ return G.mx + u / W0.L * (G.W - 2 * G.mx); }
    function pitch(c){ return Math.min((G.y1 - G.y0) / Math.pow(2, c), G.sm ? 130 : 190); }
    function rowY(c, i){ var n = Math.pow(2, c); return (G.y0 + G.y1) / 2 + (i - (n - 1) / 2) * pitch(c); }
    function half(c){ return clamp(pitch(c) * 0.2, 2.4, G.sm ? 14 : 18); }
    function wide(c){ return clamp(pitch(c) * 0.085, 1.7, G.sm ? 5 : 7); }
    function colOf(st){ return st.old ? COL.old : st.d === 1 ? COL.F : COL.R; }
    // places of the strands now: the old pairs sliding apart into the rows of the next cycle
    function strandsNow(r){
      var c = r.c, e = smooth(r.part), l = [], h0 = half(c), h1 = half(c + 1), full = r.u >= Q.PH.e1;
      r.tree.forEach(function(d, i){ ['top', 'bot'].forEach(function(k, j){ var s0 = d[k]; if(!s0) return; var sg = j ? 1 : -1, ci = 2 * i + j, y = mix(rowY(c, i) + sg * h0, rowY(c + 1, ci) + sg * h1, e), ch = r.next[ci], nw = ch && ch[ch.fresh]; l.push({ s: s0, y: y, in_: -sg, row: ci, side: k, pair: 1 - clamp(r.part * 1.6, 0, 1), i: i }); if(nw && r.land > 0) l.push({ s: nw, y: rowY(c + 1, ci) - sg * h1, in_: sg, row: ci, side: ch.fresh, fresh: true, i: ci }); }); });
      l.full = full; l.h = mix(h0, h1, e); l.w = mix(wide(c), wide(c + 1), e); l.p = mix(pitch(c), pitch(c + 1), e); return l;
    }
    function drawCyc(c){
      var fig = S.fig, plain = fig && fig.plain && !(S.q && S.q.done), w = fig && fig.w || W0, r = X.run(A.v, w), still = K.reduced();
      if(r.pile){ drawPile(c, r); return; }
      band(c, sx(w.a), sx(w.b), G.y0 - (G.sm ? 6 : 10), G.y1 + 6, 1);
      var tw = r.c === 0 ? 1 - smooth(r.part / 0.55) : 0; if(tw > 0.01 && !(fig && fig.w)){ helix(c, r, tw); if(!S.q){ tally(c, r.done); if(r.u < 0.05) pill(c, sx(140), rowY(0, 0) - half(0) - (G.sm ? 27 : 33), 'DNA', COL.old, { to: [sx(140), rowY(0, 0) - half(0) - 3] }); } return; }
      var l = strandsNow(r), wd = l.w, h = l.h, st = clamp(l.p * 0.085, 3.6, G.sm ? 6 : 8.5), bw = st * 0.58, tight = l.p < 30, ends = l.p > (G.sm ? 52 : 62) && h > (G.sm ? 8.5 : 11);
      halo(c, r, l, h, w);
      l.forEach(function(q){ if(q.fresh) q.g = X.grown(q.s, r.ext, w); });
      l.forEach(function(q){ // bases: a stick from each strand toward its partner, short while it has none
        var a = sx(q.g ? q.g.a : q.s.a), b = sx(q.g ? q.g.b : q.s.b), k0 = Math.ceil((a - G.mx) / st), k1 = Math.floor((b - G.mx) / st), len = q.fresh ? h : mix(h * 0.72, h, Math.max(q.pair, 0)); if(q.fresh && r.land < 0.98) return; for(var k = k0; k < k1; k++){ var x = G.mx + (k + 0.5) * st, bs = baseAt(k), t = q.s.d === 1 ? bs : X.comp(bs); segs[t].push(x, q.y, q.y + q.in_ * len); } });
      flush(c, bw);
      var ext = r.ext > 0.005 && r.ext < 1, tips = []; l.forEach(function(q){ if(!q.fresh || !ext) return; var done = q.g.b - q.g.a >= q.s.b - q.s.a - 0.5, tip = q.s.d === 1 ? q.g.b : q.g.a; if(!done) tips.push({ x: sx(tip), y: q.y + q.in_ * h, d: q.s.d, side: q.in_ > 0 ? -1 : 1, q: q }); });
      var z = clamp(h / 17, 0.16, 1); tips.forEach(function(t){ pol(c, t.x, t.y, t.d, t.side, z, false); });
      l.forEach(function(q){
        var col = colOf(q.s), nw = !q.s.old, a = sx(q.g ? q.g.a : q.s.a), b = sx(q.g ? q.g.b : q.s.b), y = q.y, al = 1, dx = 0; if(q.fresh && r.land < 1){ var e = smooth(r.land), k = q.i + r.c * 17; dx = (1 - e) * (rnd(k, 21) - 0.5) * 150; y += (1 - e) * (-q.in_) * -(18 + 30 * rnd(k, 22)) * clamp(l.p / 90, 0.3, 1.2) ; al = clamp(r.land * 3, 0, 1); }
        fade(c, al, function(){
          tube(c, [[a + dx, y], [b + dx, y]], wd, col, 'butt'); if(nw){ var pw = sx(w.p) - sx(0), pc = q.s.d === 1 ? COL.pF : COL.pR; tube(c, q.s.d === 1 ? [[a + dx, y], [a + pw + dx, y]] : [[b - pw + dx, y], [b + dx, y]], wd * 1.12, pc, 'butt'); if(q.s.d === 1) arrow(c, b + dx, y, 1, wd, b - a > pw + 2 ? col : pc); else arrow(c, a + dx, y, -1, wd, b - a > pw + 2 ? col : pc); }
          if(ends && !(plain && !q.s.old && fig.marks.some(function(m){ return m.end; }))){ var tr = Math.min(h * 0.86, G.sm ? 9 : 11.5), g2 = tr + (nw ? 5 : 3), g3 = tr + wd * 1.8 + 5; if(!plain || q.s.old || S.q){ tag(c, q.s.d === 1 ? a - g2 + dx : b + g2 + dx, y, '5', nw ? col : null, tr); tag(c, q.s.d === 1 ? b + (nw ? g3 : g2) + dx : a - (nw ? g3 : g2) + dx, y, '3', nw ? col : null, tr); } }
        });
      });
      tips.forEach(function(t){ fade(c, 0.92, function(){ pol(c, t.x, t.y, t.d, t.side, z, true); }); });
      if(plain){ if(fig.marks) markPlace(l, r, w); return; } if(fig && fig.marks) markPlace(l, r, w); if(S.q){ if(S.q.done) tally(c, r.done); return; }
      var now = null; if(r.ext > 0 && r.u < Q.PH.e1){ now = { old: 0, long: 0, target: 0 }; l.forEach(function(q){ if(!q.fresh || q.g.b - q.g.a >= q.s.b - q.s.a - 0.5) now[X.kind(q.s, w)]++; }); } tally(c, r.done, now); nameCyc(c, r, l, h, tips);
    }
    // the piece at the start: a right handed helix that unwinds as it melts
    function helix(c, r, tw){
      var l = strandsNow(r), per = G.sm ? 46 : 88, x0 = sx(0), x1 = sx(W0.L), wd = l.w, st = clamp(l.p * 0.085, 3.6, G.sm ? 6 : 8.5), yc = (l[0].y + l[1].y) / 2, a = (l[1].y - l[0].y) / 2, hp = per / 2, n = Math.ceil((x1 - x0) / hp), i, x;
      function y(x, sd){ return yc + sd * a * mix(1, Math.cos(2 * PI * (x - x0) / per), tw); }
      function run(sd, near){ for(i = 0; i < n; i++){ if(((sd < 0) === (i % 2 === 0)) !== near) continue; var p = [], u0 = x0 + i * hp, u1 = Math.min(x1, u0 + hp); for(x = u0; x < u1 + 2; x += 3) p.push([Math.min(x, u1), y(Math.min(x, u1), sd)]); tube(c, p, wd, COL.old, 'round'); } }
      run(-1, false); run(1, false); for(i = 0; (i + 1) * st < x1 - x0; i++){ x = x0 + (i + 0.5) * st; var b = baseAt(i), t = y(x, -1), q = y(x, 1), m = (t + q) / 2, gap = smooth((r.part - 0.12) / 0.3); segs[b].push(x, t, mix(m, t + (m - t) * 0.72, gap)); segs[X.comp(b)].push(x, q, mix(m, q + (m - q) * 0.72, gap)); } flush(c, st * 0.55); run(-1, true); run(1, true);
      var tr = G.sm ? 9 : 11.5; [[x0 - tr - 4, -1, '5'], [x1 + tr + 4, -1, '3'], [x0 - tr - 4, 1, '3'], [x1 + tr + 4, 1, '5']].forEach(function(t2){ tag(c, t2[0], yc + t2[1] * Math.max(a, tr + 1), t2[2], null, tr); });
    }
    function band(c, a, b, y0, y1, al){ fade(c, al, function(){ c.fillStyle = P.band; rr(c, a, y0, b - a, y1 - y0, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = P.bandS; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(a, y0 + 3); c.lineTo(a, y1 - 3); c.moveTo(b, y0 + 3); c.lineTo(b, y1 - 3); c.stroke(); c.setLineDash([]); var fs = G.sm ? 12 : 14; txt(c, (a + b) / 2, y0 - (G.sm ? 9 : 11), 'target', { s: fs, w: 900 }); }); }
    // a double strand with both strands at target length gets a gold frame
    function halo(c, r, l, h, w){
      if(S.q && !S.q.done) return; function one(y, al){ fade(c, al, function(){ var a = sx(w.a), b = sx(w.b), k = Math.min(h * 0.75 + 2, 11); rr(c, a - k, y - h - k, b - a + 2 * k, 2 * h + 2 * k, k); c.fillStyle = '#FFD84A'; c.globalAlpha *= 0.75; c.fill(); c.globalAlpha /= 0.75; c.lineWidth = l.p < 30 ? 1.4 : 2.2; c.strokeStyle = P.bandS; c.stroke(); }); }
      function both(d){ return d.top && d.bot && X.kind(d.top, w) === 'target' && X.kind(d.bot, w) === 'target'; }
      if(r.part < 0.35) r.tree.forEach(function(d, i){ if(both(d)) one(rowY(r.c, i), 1 - r.part / 0.35); }); if(r.ext > 0.6) r.next.forEach(function(d, i){ if(both(d)) one(rowY(r.c + 1, i), smooth((r.ext - 0.6) / 0.2)); });
    }
    function nameCyc(c, r, l, h, tips){
      if(r.c === 2 && r.u >= Q.PH.e1 && !G.low){ var i3 = r.next.map(function(d, i){ return X.kind(d.top) === 'target' && X.kind(d.bot) === 'target' ? i : -1; }).filter(function(i){ return i >= 0; }), yy = rowY(3, i3[0]); pill(c, sx(850), yy, G.sm ? 'both fit' : 'both strands fit', [0, P.bandS], { to: [sx(712), yy] }); return; }
      if(l.p < (G.sm ? 70 : 80) || r.c > 1) return; var f = l.filter(function(q){ return q.fresh; }), F = f.filter(function(q){ return q.s.d === 1; })[0], R = f.filter(function(q){ return q.s.d === -1; })[0], up = G.sm ? 27 : 33;
      function nm(q, u, t, col){ var y = q.y + q.in_ * 0, sd = -q.in_; pill(c, sx(u), y + sd * (up - (G.low ? 8 : 0)), t, col, { to: [sx(u), y + sd * 4] }); }
      if(r.land >= 1 && r.ext < 0.12 && r.c === 0){ if(F) nm(F, 330, G.sm ? 'Forward primer' : 'Forward primer', COL.pF); if(R) nm(R, 670, 'Reverse primer', COL.pR); return; }
      if(r.ext >= 0.12 && r.ext < 0.95 && r.c === 0 && tips.length){ var t = tips[0]; pill(c, t.x, t.y - t.side * -1 * 0 + (t.q.in_ > 0 ? -1 : 1) * (h + up + (G.low ? -6 : 4)), 'DNA polymerase', COL.pol, {}); return; }
      if(r.u >= Q.PH.e1){ var lo = f.filter(function(q){ return X.kind(q.s) === 'long'; }), ta = f.filter(function(q){ return X.kind(q.s) === 'target'; }); if(r.c === 0) lo.forEach(function(q){ nm(q, q.s.d === 1 ? 850 : 150, 'too long', colOf(q.s)); }); else ta.forEach(function(q){ nm(q, 500, 'target length', [0, P.bandS]); }); }
    }
    function big(x){ return G.W > 760 || x < 1e6 ? X.comma(x) : x < 1e9 ? M.fmt(x / 1e6, 2) + ' million' : M.fmt(x / 1e9, 2) + ' billion'; }
    function tally(c, done, now){ // how many strands of each kind are finished now; where they do not all fit, the 2 old ones go
      var n = now || X.census(done), it = [['old', n.old, COL.old, 1], ['too long', n.long, null, 0.72], ['target length', n.target, null, 0.42]].slice(G.W < 350 && done > 7 ? 1 : 0), fs = G.sm ? 12.5 : 15, x, y = G.tally, gap = G.sm ? 11 : 22, tw = it.map(function(i){ return textW(i[0] + ' ' + big(i[1]), fs) + (G.sm ? 22 : 36); }), sum = tw.reduce(function(a, b){ return a + b + gap; }, -gap); x = G.sm ? Math.max(6, (G.W - sum) / 2) : G.W - sum - 18;
      it.forEach(function(i, k){ var L = G.sm ? 17 : 28; if(i[0] === 'target length'){ rr(c, x - 6, y - (G.sm ? 11 : 14), tw[k] + 12, G.sm ? 22 : 28, 8); c.fillStyle = P.band; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.bandS; c.stroke(); } var a = x + (L - L * i[3]) / 2, b = a + L * i[3]; if(i[2]) tube(c, [[a, y], [b, y]], 3.4, COL.old, 'butt'); else { tube(c, [[a, y - 3.4], [b, y - 3.4]], 2.9, COL.F, 'butt'); tube(c, [[a, y + 3.4], [b, y + 3.4]], 2.9, COL.R, 'butt'); } txt(c, x + L + 5, y + 0.5, i[0] + ' ' + big(i[1]), { s: fs, w: 900, al: 'left' }); x += tw[k] + gap; });
    }

    /* ---- cycles 5 to 30: the pieces go into the tube, and every one is drawn up to cycle 10 */
    var FULL = 1024;
    function tubeBox(){ var h = G.y1 - G.y0 + 10, w = Math.min(h * 0.82, G.W * (G.sm ? 0.74 : 0.42)), x = G.W / 2, y = G.y0 - 8; return { x: x, y: y, w: w, h: h }; }
    function tubeHalf(b, f){ return b.w / 2 * (f < 0.42 ? 1 : f < 0.94 ? mix(1, 0.3, (f - 0.42) / 0.52) : 0.3 * Math.sqrt(Math.max(0, 1 - Math.pow((f - 0.94) / 0.06, 2)))); }
    function tubePath(c, b){ var i, y0 = b.y + b.h * 0.1, h = b.h * 0.9; c.beginPath(); for(i = 0; i <= 30; i++) c[i ? 'lineTo' : 'moveTo'](b.x - tubeHalf(b, i / 30), y0 + i / 30 * h); for(i = 30; i >= 0; i--) c.lineTo(b.x + tubeHalf(b, i / 30), y0 + i / 30 * h); c.closePath(); }
    function pcrTube(c, b, fill, col, al){ // a small PCR tube with its cap, seen from the side
      var i, L = [], R2 = [], y0 = b.y + b.h * 0.1, h = b.h * 0.9; for(i = 0; i <= 30; i++){ var f = i / 30, q = tubeHalf(b, f); L.push([b.x - q, y0 + f * h]); R2.unshift([b.x + q, y0 + f * h]); } function shape(from){ c.beginPath(); var a = L.filter(function(p){ return p[1] >= from; }), z = R2.filter(function(p){ return p[1] >= from; }); a.concat(z).forEach(function(p, j){ c[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); }
      c.save(); c.translate(4, 6); shape(0); c.fillStyle = P.sh; c.fill(); c.restore(); shape(0); c.fillStyle = P.glass; c.fill(); var top = y0 + h * (1 - fill); shape(top); c.save(); c.globalAlpha *= al; c.fillStyle = col; c.fill(); c.restore(); shape(0); c.lineWidth = 2.6; c.strokeStyle = P.glassS; c.stroke();
      rr(c, b.x - b.w * 0.56, b.y + b.h * 0.075, b.w * 1.12, Math.max(6, b.h * 0.035), 4); c.fillStyle = P.glassS; c.fill(); rr(c, b.x - b.w * 0.5, b.y, b.w, b.h * 0.075, 6); c.fillStyle = P.glass; c.fill(); c.stroke();
      c.save(); c.globalAlpha *= 0.5; c.lineWidth = Math.max(2, b.w * 0.03); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(b.x - b.w * 0.4, y0 + h * 0.08); c.lineTo(b.x - b.w * 0.4, y0 + h * 0.38); c.stroke(); c.restore();
    }
    function spot(b, i){ // a place in the liquid for piece i
      for(var j = 0; j < 9; j++){ var f = 0.12 + 0.85 * Math.pow(rnd(i * 7 + j, 31), 0.85), q = tubeHalf(b, f) - 9, x = (rnd(i * 7 + j, 32) * 2 - 1) * b.w / 2; if(Math.abs(x) < q) return [b.x + x, b.y + b.h * (0.1 + 0.9 * f)]; } return [b.x, b.y + b.h * 0.45];
    }
    function drawPile(c, r){
      var b = tubeBox(), n = r.cyc, e = smooth((n - Q.CYC) / 1.1), k = Math.floor(n + 1e-6), fr = n - k, cen = X.census(k), t = K.reduced() ? 0 : clock, al = e; fade(c, 1 - e, function(){ band(c, sx(W0.a), sx(W0.b), G.y0 - (G.sm ? 6 : 10), G.y1 + 6, 1); }); fade(c, al, function(){ pcrTube(c, b, 0.88, '#FFD23C', clamp((n - 4) / 40, 0.05, 0.62)); });
      var tot = Math.min(Math.pow(2, k), FULL), grow = Math.pow(2, k) < FULL ? tot : 0, oth = Math.round((cen.ds - cen.dsTarget) * tot / cen.ds), shr = clamp(Math.sqrt(40 / Math.pow(2, Math.min(n, 10))), 0.2, 1), lens = b.w * 0.115 * shr, lines = { F: [], R: [], o: [] }, i;
      function piece(i2, idx, sc){ var p = spot(b, i2), a = rnd(i2, 33) * PI + Math.sin(t * 0.5 + i2) * 0.25, L = lens * sc, x = p[0] + Math.sin(t * 0.7 + i2 * 1.7) * 3, y = p[1] + Math.cos(t * 0.6 + i2 * 2.3) * 3, h2 = Math.max(1.1, 3.4 * shr), row = i2 < 16 && e < 1 ? i2 : -1; if(row >= 0){ x = mix((sx(W0.a) + sx(W0.b)) / 2, x, e); y = mix(rowY(4, row), y, e); a = a * e; L = mix((sx(W0.b) - sx(W0.a)) / 2, L, e); h2 = mix(half(4), h2, e); }
        var ca = Math.cos(a), sa = Math.sin(a), D = row >= 0 ? X.tree(4)[row] : null, isO = D ? X.kind(D.top) !== 'target' || X.kind(D.bot) !== 'target' : idx < oth; function ln(k2, u0, u1, o){ lines[k2].push([x + ca * u0 - sa * o, y + sa * u0 + ca * o, x + ca * u1 - sa * o, y + sa * u1 + ca * o]); }
        if(D){ [['top', -h2], ['bot', h2]].forEach(function(z){ var q = D[z[0]], f = function(u){ return (u - 500) / 200 * L; }; ln(q.old ? 'o' : q.d === 1 ? 'F' : 'R', f(q.a), f(q.b), z[1]); }); } else if(isO){ var lf = i2 % 2; ln('F', -L, lf ? L * 2.4 : L, -h2); ln('R', lf ? -L : -L * 2.4, L, h2); } else { ln('F', -L, L, -h2); ln('R', -L, L, h2); }
      }
      for(i = 0; i < tot; i++) piece(i, i, 1); if(grow && fr > 0) for(i = 0; i < Math.min(tot, FULL - tot); i++) piece(tot + i, oth + i * 0 + tot, smooth(fr));
      c.save(); if(e >= 1){ tubePath(c, b); c.clip(); } c.lineCap = 'round'; [['o', COL.old], ['F', COL.F], ['R', COL.R]].forEach(function(z){ var l = lines[z[0]]; if(!l.length) return; c.beginPath(); l.forEach(function(q){ c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); }); var lw = Math.max(1.3, 3 * shr); if(shr > 0.3){ c.lineWidth = mix(wide(4), lw, e) + 1.2; c.strokeStyle = z[1][2]; c.stroke(); } c.lineWidth = mix(wide(4), lw, e); c.strokeStyle = z[1][1]; c.stroke(); }); c.restore();
      tally(c, k);
      fade(c, al, function(){ if(G.sm || (G.W - b.w) / 2 < 225){ txt(c, 10, G.y1 - 6, 'Cycle ' + k, { s: 18, w: 900, al: 'left' }); if(k > 10) txt(c, G.W - 8, G.y1 - 4, 'too many to draw', { s: G.sm ? 12 : 14, al: 'right', fg: P.dim }); return; } var lx = b.x - b.w / 2 - 34, rx = b.x + b.w / 2 + 34, y = (G.y0 + G.y1) / 2; txt(c, lx, y - 12, 'Cycle ' + k, { s: G.low ? 26 : 38, w: 900, al: 'right' }); txt(c, lx, y + 20, k > 10 ? 'too many to draw them all' : 'every piece is drawn', { s: 14.5, al: 'right', fg: P.dim }); txt(c, rx, y - 12, X.comma(cen.ds), { s: G.low ? 22 : G.W < 1000 ? 25 : 34, w: 900, al: 'left' }); txt(c, rx, y + 20, 'double strands, from one', { s: 14.5, al: 'left', fg: P.dim }); });
    }

    /* ---- the temperature curve is the rail */
    function railY(T2){ var pad = G.low ? 11 : 15; return G.ry + pad + (100 - T2) / 48 * (G.rh - pad - (G.low ? 20 : 22)); }
    function railAt(v){ var r = X.run(v), x = G.rx + v / Q.END * G.rw; return [x, r.pile ? railY(76) : railY(r.T)]; }
    function rail(c){
      if(S.q || S.view !== 'cyc') return; var fs = G.sm ? 11 : 13, i, pts = [], v; [95, 72, 60].forEach(function(t){ var y = railY(t); c.lineWidth = 1; c.strokeStyle = P.rail; c.globalAlpha = 0.35; c.setLineDash([2, 5]); c.beginPath(); c.moveTo(G.rx, y); c.lineTo(G.rx + G.rw, y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; txt(c, G.rx - 25, y, t + (G.sm ? '°' : ' °C'), { s: fs, al: 'right', fg: t === 95 ? P.hot : P.lab }); });
      for(v = 0; v <= Q.CYC + 1e-9; v += 0.02) pts.push(railAt(Math.min(v, Q.CYC - 1e-6))); var x4 = G.rx + Q.CYC / Q.END * G.rw, zz = [], n = 26, dw = (G.rx + G.rw - x4) / n; for(i = 0; i < n; i++){ zz.push([x4 + i * dw + dw * 0.25, railY(95)], [x4 + i * dw + dw * 0.55, railY(60)], [x4 + i * dw + dw * 0.8, railY(72)]); } c.lineCap = 'round'; c.lineJoin = 'round';
      c.globalAlpha = 0.4; trace(c, pts); c.lineWidth = G.sm ? 4 : 5; c.strokeStyle = P.rail; c.stroke(); trace(c, zz); c.lineWidth = 1.6; c.stroke(); c.globalAlpha = 1; var now = A.v; if(now > 0.01){ c.save(); c.beginPath(); c.rect(0, G.ry - 10, G.rx + now / Q.END * G.rw, G.rh + 10); c.clip(); trace(c, pts); c.lineWidth = G.sm ? 4 : 5; c.strokeStyle = P.hot; c.stroke(); trace(c, zz); c.lineWidth = 1.8; c.stroke(); c.restore(); }
      for(i = 0; i < Q.CYC; i++) txt(c, G.rx + (i + 0.5) / Q.END * G.rw, G.H - (G.low ? 6 : 9), (G.sm ? '' : 'cycle ') + (i + 1), { s: fs, fg: P.dim }); txt(c, (x4 + G.rx + G.rw) / 2, G.H - (G.low ? 6 : 9), (G.sm ? '' : 'cycles ') + '5 to 30', { s: fs, fg: P.dim });
    }

    /* ================================================================ design primers: two genes, two primers, and the letters */
    function gx(u){ return G.gx + u / Q.N * G.gw; }
    function gene(c, y, h, id, o, main){ // one gene with its strands apart, as at the pairing step, and what the primers do on it
      var st = EX.pri, wd = main ? (G.sm ? 4.6 : 6.5) : (G.sm ? 3.4 : 4.6), step = G.sm ? 4.2 : 7, k, F = X.primer(st, 'F'), R = X.primer(st, 'R'), e = A.ext, col = main ? COL.old : COL.twin, inner = h * 0.5;
      for(k = 0; k * step < G.gw; k++){ var u = Math.min(Q.N - 1, Math.floor((k + 0.5) * step / G.gw * Q.N)), b = X.GENES[id].s[u], x = G.gx + (k + 0.5) * step; segs[b].push(x, y - h, y - h + inner); segs[X.comp(b)].push(x, y + h, y + h - inner); } flush(c, step * 0.5);
      tube(c, [[G.gx, y - h], [G.gx + G.gw, y - h]], wd, col, 'butt'); tube(c, [[G.gx, y + h], [G.gx + G.gw, y + h]], wd, col, 'butt');
      if(!G.low || main){ var tr = main ? Math.min(h * 0.9, G.sm ? 8.5 : 11) : Math.min(h * 0.95, G.sm ? 7 : 9); [[G.gx - tr - 3, y - h, '5'], [G.gx + G.gw + tr + 3, y - h, '3'], [G.gx - tr - 3, y + h, '3'], [G.gx + G.gw + tr + 3, y + h, '5']].forEach(function(t){ tag(c, t[0], t[1], t[2], null, tr); }); }
      [[F, o.F, A.lF[id]], [R, o.R, A.lR[id]]].forEach(function(z){ var p = z[0], f = z[1], land = z[2], sd = p.d === 1 ? 1 : -1, ny = y + sd * (h - inner * 0.95), pc = p.k === 'F' ? COL.pF : COL.pR, bc = p.k === 'F' ? COL.F : COL.R, a = gx(p.a), b = gx(p.b), lift = (1 - land) * -sd * (h * 0.35);
        if(f.grows && land > 0.9 && e > 0){ var end = p.d === 1 ? mix(b, G.gx + G.gw, e) : mix(a, G.gx, e); tube(c, [[p.d === 1 ? b : a, ny], [end, ny]], wd * 0.8, bc, 'butt'); arrow(c, end, ny, p.d, wd * 0.7, bc); if(e < 1){ pol(c, end, y + sd * (h - inner * 0.4), p.d, -sd * -1, clamp(h / 34, 0.2, 0.6), false); } }
        fade(c, mix(main ? 0.5 : 0.28, 1, land), function(){ tube(c, [[a, ny + lift], [b, ny + lift]], wd, pc, 'butt'); arrow(c, p.d === 1 ? b : a, ny + lift, p.d, wd * 0.9, pc); }); });
    }
    function laneY(g, d){ return g.y + (d === 1 ? g.lh * 2.93 + 1 : g.lh * 1.5 + 4); } // the middle of the primer's letters
    function drawPri(c){
      var st = EX.pri, B = X.outcome(st, 'HBB'), D = X.outcome(st, 'HBD'), F = X.primer(st, 'F'), R = X.primer(st, 'R'), a = gx(F.a), b = gx(R.b), fs = G.sm ? 12.5 : 15;
      if(!S.q){ ['F', 'R'].forEach(function(k){ var p = k === 'F' ? F : R, g = G.mag[k]; c.beginPath(); c.moveTo(gx(p.a), G.yB + G.sB); c.lineTo(gx(p.b), G.yB + G.sB); c.lineTo(g.bx + g.bw - 8, g.by + 4); c.lineTo(g.bx + 8, g.by + 4); c.closePath(); c.globalAlpha = 0.13; c.fillStyle = (k === 'F' ? COL.pF : COL.pR)[1]; c.fill(); c.globalAlpha = 1; }); }
      function bnd(y, h, on){ if(on < 0.02) return; fade(c, on, function(){ c.fillStyle = P.band; rr(c, a, y - h - 7, b - a, 2 * h + 14, 6); c.fill(); }); }
      bnd(G.yB, G.sB, 1); bnd(G.yD, G.sD, A.dbl.HBD); c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = P.bandS; c.beginPath(); [a, b].forEach(function(x){ c.moveTo(x, G.yB - G.sB - 7); c.lineTo(x, G.yK - 15); }); c.stroke(); c.setLineDash([]);
      gene(c, G.yD, G.sD, 'HBD', D, false); gene(c, G.yB, G.sB, 'HBB', B, true);
      function line(y, h, nm, o, bp){ var ty = y - h - (G.low ? 12 : G.sm ? 18 : 20); txt(c, G.sm ? 6 : G.gx, ty, nm, { s: fs, w: 900, al: 'left' }); var t = o.how === 'double' ? (G.sm ? '' : bp + ' bp, ') + 'copied a billion times' : o.how === 'line' ? (o.grows * 30) + ' copies only' : 'not copied'; var w = textW(t, fs) + 18, x = (G.sm ? G.W - 5 : G.gx + G.gw) - w; rr(c, x, ty - (G.sm ? 10 : 13), w, G.sm ? 20 : 26, 13); c.fillStyle = o.how === 'double' ? '#FFD84A' : P.pill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = o.how === 'double' ? '#8A6700' : P.pillS; c.stroke(); txt(c, x + w / 2, ty + 0.5, t, { s: fs, w: 900, fg: o.how === 'double' ? '#22323F' : P.lab }); }
      line(G.yD, G.sD, G.W < 380 ? 'δ-globin' : 'δ-globin, a near twin', D, D.bp); line(G.yB, G.sB, 'β-globin', B, B.bp);
      if(b - a > (G.sm ? 118 : 150) + 40) txt(c, (a + b) / 2, G.yK, B.bp + ' bp', { s: fs, w: 900 });
      ['F', 'R'].forEach(function(k){ mag(c, G.mag[k], k === 'F' ? F : R, k === 'F' ? B.F : B.R); });
    }
    function mag(c, g, p, f){ // the letters under one primer
      var h = X.GENES.HBB.s, t = X.GENES.HBD.s, cw = g.cw, lh = g.lh, x0 = g.x, i, bt = g.y, bb = g.y + lh * 4.45 + 4, wd = clamp(lh * 0.22, 3, 5.5), fs = Math.min(15.5, cw * 0.86, lh * 0.9), pc = p.k === 'F' ? COL.pF : COL.pR, land = p.k === 'F' ? A.lF.HBB : A.lR.HBB;
      rr(c, g.bx, g.by, g.bw, g.bh, 14); c.fillStyle = P.paper; c.fill(); c.lineWidth = 2; c.strokeStyle = pc[1]; c.stroke(); c.save(); rr(c, g.bx + 2, g.by + 2, g.bw - 4, g.bh - 4, 12); c.clip();
      function cell(x, y, ch, al){ fade(c, al == null ? 1 : al, function(){ rr(c, x + 0.7, y, cw - 1.4, lh, 3); c.fillStyle = BASE[ch]; c.fill(); txt(c, x + cw / 2, y + lh / 2 + 0.5, ch, { s: fs, w: 900, fg: '#22323F' }); }); }
      var u0 = Math.max(0, g.from), u1 = Math.min(Q.N, g.from + g.n), X0 = x0 + (u0 - g.from) * cw, X1 = x0 + (u1 - g.from) * cw; for(i = u0; i < u1; i++){ var x = x0 + (i - g.from) * cw, b = h[i]; cell(x, bt + 3, b); cell(x, bb - 3 - lh, X.comp(b)); if(t[i] !== b){ rr(c, x + 0.7, bt - lh * 0.92 - 3, cw - 1.4, lh * 0.8, 3); c.fillStyle = COL.twin[1]; c.fill(); txt(c, x + cw / 2, bt - lh * 0.52 - 2.5, t[i], { s: fs * 0.88, w: 900, fg: '#fff' }); } }
      tube(c, [[X0, bt], [X1, bt]], wd, COL.old, 'butt'); tube(c, [[X0, bb], [X1, bb]], wd, COL.old, 'butt'); var es = Math.min(14, fs + 1); txt(c, X0 - 11, bt + 3, '5′', { s: es, w: 900 }); txt(c, X1 + 11, bt + 3, '3′', { s: es, w: 900 }); txt(c, X0 - 11, bb - 2, '3′', { s: es, w: 900 }); txt(c, X1 + 11, bb - 2, '5′', { s: es, w: 900 });
      var up = p.d === -1, y = laneY(g, p.d) + (1 - land) * (up ? 1 : -1) * lh * 0.22, xa = x0 + (p.a - g.from) * cw, xb = x0 + (p.b - g.from) * cw, by = up ? y + lh / 2 + 3 : y - lh / 2 - 3, s2 = p.d === 1 ? p.seq : X.rev(p.seq);
      fade(c, mix(0.5, 1, land), function(){ for(i = 0; i < p.n; i++) cell(xa + i * cw, y - lh / 2, s2[i]); tube(c, [[xa, by], [xb, by]], wd, pc, 'butt'); arrow(c, p.d === 1 ? xb : xa, by, p.d, wd, pc); txt(c, xa - 12, y, p.d === 1 ? '5′' : '3′', { s: es, w: 900 }); txt(c, xb + 13, y, p.d === 1 ? '3′' : '5′', { s: es, w: 900 }); });
      if(land < 0.5 && !G.low && lh >= 19) txt(c, g.bx + g.bw / 2, up ? g.y + lh * 3 : g.y + lh * 1.5, 'too hot to hold on', { s: G.sm ? 12 : 14, w: 900, fg: P.hot }); c.restore();
    }

    /* ================================================================ qPCR: tubes that glow and their curves */
    var QC = ['q', 'q2', 'q3', 'q4'];
    function cxx(v){ return G.px + v / Q.CMAX * G.pw; }
    function gy(v){ return G.py + G.ph - v / (Q.TOP * 1.08) * G.ph; }
    function drawQ(c){
      var fig = S.fig, q = !!S.q, cts = q ? fig.cts : A.ct, nmq = q && fig.names || ['A', 'B', 'C', 'D'], cq = function(j){ return COL[QC[q && fig.cols ? fig.cols[j] : j]]; }, ff = q && fig.f || 2, cur = q ? Q.CMAX : A.cur, fs = G.sm ? 11.5 : 13.5, i, v; rr(c, G.px, G.py, G.pw, G.ph, 6); c.fillStyle = P.paper; c.fill(); c.lineWidth = 1; c.strokeStyle = P.grid; var by = 5; for(v = 0; v <= Q.CMAX; v += q ? 1 : by){ c.globalAlpha = v % by ? 0.45 : 1; c.beginPath(); c.moveTo(cxx(v), G.py); c.lineTo(cxx(v), G.py + G.ph); c.stroke(); } c.globalAlpha = 1;
      for(v = 0; v <= Q.CMAX; v += by) if(!(G.sm && v % 10)) txt(c, cxx(v), G.py + G.ph + (q ? 13 : 32), String(v), { s: fs }); txt(c, G.px + G.pw / 2, G.H - (q ? 9 : 9), 'cycle', { s: fs, w: 900 }); c.save(); c.translate(G.px - (G.sm ? 14 : 22), G.py + G.ph / 2); c.rotate(-PI / 2); txt(c, 0, 0, 'glow', { s: fs, w: 900 }); c.restore();
      c.save(); rr(c, G.px, G.py, G.pw, G.ph, 6); c.clip(); cts.forEach(function(ct, j){ var col = cq(j), p = [], n0 = X.startOf(ct || 0); for(v = 0; v <= cur + 1e-6; v += 0.25) p.push([cxx(v), gy(X.glowAt(ct, v, ff))]); if(p.length < 2) return; if(cur < Q.CMAX){ var g2 = []; for(v = cur; v <= Q.CMAX; v += 0.5) g2.push([cxx(v), gy(X.glow(n0, v))]); if(g2.length > 1){ c.globalAlpha = 0.22; trace(c, g2); c.lineWidth = 2; c.strokeStyle = col[1]; c.stroke(); c.globalAlpha = 1; } } if(q && fig.dash && fig.dash[j]){ c.setLineDash([9, 7]); trace(c, p); c.lineWidth = G.sm ? 3 : 4; c.lineCap = 'butt'; c.strokeStyle = col[1]; c.stroke(); c.setLineDash([]); } else tube(c, p, G.sm ? 3.4 : 4.4, col, 'round'); }); c.restore();
      var ly = gy(Q.GLINE); c.setLineDash([8, 6]); c.lineWidth = 2.4; c.strokeStyle = P.lab; c.beginPath(); c.moveTo(G.px, ly); c.lineTo(G.px + G.pw, ly); c.stroke(); c.setLineDash([]); txt(c, G.px + 7, ly - 11, 'threshold', { s: fs, w: 900, al: 'left' });
      cts.forEach(function(ct, j){ if(ct == null) return; var col = cq(j), x = cxx(ct); if(!q || S.q.done || S.q.p.type === 'ct' && S.q.p.sub !== 'end'){ c.setLineDash([3, 4]); c.lineWidth = 2; c.strokeStyle = col[1]; c.beginPath(); c.moveTo(x, ly); c.lineTo(x, G.py + G.ph); c.stroke(); c.setLineDash([]); } });
      // names where the curves are steep and far apart
      var put = []; cts.map(function(ct, j){ return [ct, j]; }).forEach(function(z){ var none = z[0] == null, vv = none ? 6 + z[1] * 5 : z[0] + 3.4, k = 0, yy, x; if(vv > cur) return; do { yy = none ? gy(0) - 15 : gy(X.glowAt(z[0], vv, ff)); x = none ? cxx(vv) : cxx(vv) - (G.sm ? 13 : 17); vv -= 0.45; } while(!none && k++ < 8 && put.some(function(o){ return Math.hypot(o[0] - x, o[1] - yy) < (G.sm ? 23 : 28); })); put.push([x, yy]); var col = cq(z[1]); c.beginPath(); c.arc(x, yy, G.sm ? 10.5 : 13, 0, 7); c.fillStyle = col[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); txt(c, x, yy + 0.5, nmq[z[1]], { s: G.sm ? 13 : 16, w: 900, fg: '#fff' }); });
      if(q){ // a line of words at the top left: what the letters stand for
        if(fig.note) txt(c, G.px + 9, G.py + 14, fig.note, { s: G.sm ? 11.5 : 14, al: 'left' }); if(fig.key){ var kx = G.px + 9, ky = G.py + 15; fig.key.forEach(function(t, j){ c.beginPath(); c.arc(kx + 6, ky, 6, 0, 7); c.fillStyle = COL[QC[j]][1]; c.fill(); txt(c, kx + 17, ky + 0.5, t, { s: G.sm ? 12 : 14, w: 900, al: 'left' }); kx += textW(t, G.sm ? 12 : 14) + 34; }); txt(c, G.px + 9, ky + 21, 'G: gene. R: reference (dashed)', { s: G.sm ? 11.5 : 14, al: 'left' }); } return; }
      c.lineWidth = 2; c.strokeStyle = P.dim; c.beginPath(); c.moveTo(cxx(cur), G.py); c.lineTo(cxx(cur), G.py + G.ph + 4); c.stroke();
      // the tubes at this cycle
      var t = G.tubes, tw = t[2] / 2; [0, 1].forEach(function(j){ var g = X.glow(X.startOf(cts[j]), cur) / Q.TOP, x = t[0] + tw * (j + 0.5), sm = G.sm || t[3] < 200, bh = sm ? t[3] - 40 : Math.min(t[3] - 92, tw * 1.7), b = { x: sm ? x - tw * 0.22 : x, y: t[1] + (sm ? 4 : (t[3] - 92 - bh) * 0.3 + 4), w: Math.min(bh * 0.62, tw * 0.72), h: bh }, n0 = X.startOf(cts[j]), col = COL[QC[j]];
        if(g > 0.01){ var R = b.h * (0.55 + 0.25 * g), gg = c.createRadialGradient(b.x, b.y + b.h * 0.55, 4, b.x, b.y + b.h * 0.55, R); gg.addColorStop(0, 'rgba(120,255,140,' + (0.75 * Math.min(1, g * 1.25)).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(120,255,140,0)'); c.fillStyle = gg; c.fillRect(b.x - R, b.y + b.h * 0.55 - R, 2 * R, 2 * R); } pcrTube(c, b, 0.72, g > 0.02 ? '#4BE06A' : '#8FB4C4', 0.25 + 0.65 * Math.min(1, g * 1.2));
        var ls = X.comma(+n0.toPrecision(2)); if(sm){ c.beginPath(); c.arc(b.x + b.w * 0.5 + 22, b.y + b.h * 0.42, 11, 0, 7); c.fillStyle = col[1]; c.fill(); txt(c, b.x + b.w * 0.5 + 22, b.y + b.h * 0.42 + 0.5, 'AB'[j], { s: 13, w: 900, fg: '#fff' }); txt(c, x, t[1] + t[3] - 24, 'started with', { s: 12, fg: P.dim }); txt(c, x, t[1] + t[3] - 8, ls + ' copies', { s: 13.5, w: 900 }); }
        else { var by2 = b.y + b.h + 24; c.beginPath(); c.arc(b.x, by2, 14, 0, 7); c.fillStyle = col[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); txt(c, b.x, by2 + 0.5, 'AB'[j], { s: 17, w: 900, fg: '#fff' }); txt(c, b.x, by2 + 29, 'started with', { s: 13, fg: P.dim }); txt(c, b.x, by2 + 48, ls, { s: 17, w: 900 }); } });
    }

    /* ================================================================ letters and pairs, for the problems */
    function drawSeq(c){
      var p = S.q.p, f = S.fig, n = f.t.length, W = G.W, H = G.H, cw = Math.min((W - 62) / n, G.sm ? 40 : 46), x0 = (W - cw * n) / 2, lh = Math.min(G.sm ? 25 : 34, H * 0.135), fs = Math.min(21, cw * 0.8, lh * 0.82), wd = G.sm ? 5 : 7, done = S.q.done, e = done ? A.fade : 0, y1 = done ? H * 0.17 : H * 0.42, y2 = H * 0.86, i, F = f.side === 'F', pc = F ? COL.pF : COL.pR;
      if(!done || f.view === 'seq2'){ y1 = f.view === 'seq2' ? H * 0.3 : y1; } var a = x0 + f.from * cw, b = a + f.n * cw; if(f.view === 'seq'){ c.fillStyle = P.band; var x9 = F ? a : x0 - 24, w9 = F ? W - a : b - x9; rr(c, x9, y1 - 14, w9, (done ? y2 - y1 : lh + 14) + 26, 6); c.fill(); txt(c, F ? a + 4 : b - 4, y1 + (done ? 0 : lh + 40) * 1 + (done ? -26 : 0) + 4, F ? 'the piece starts here' : 'the piece ends here', { s: G.sm ? 12 : 14, w: 900, al: F ? 'left' : 'right' }); c.setLineDash([5, 4]); c.lineWidth = 2.4; c.strokeStyle = P.bandS; c.beginPath(); c.moveTo(F ? a : b, y1 - 16); c.lineTo(F ? a : b, done ? y2 + 14 : y1 + lh + 28); c.stroke(); c.setLineDash([]); }
      function row(y, dir, s2, from, col, l, r2, al){ fade(c, al == null ? 1 : al, function(){ var x = x0 + from * cw; for(var j = 0; j < s2.length; j++){ rr(c, x + j * cw + 0.8, dir > 0 ? y + 3 : y - 3 - lh, cw - 1.6, lh, 4); c.fillStyle = BASE[s2[j]]; c.fill(); txt(c, x + (j + 0.5) * cw, y + dir * (3 + lh / 2) + 0.5, s2[j], { s: fs, w: 900, fg: '#22323F' }); } tube(c, [[x, y], [x + s2.length * cw, y]], wd, col, 'butt'); txt(c, x - 13, y + dir * lh * 0.4, l + '′', { s: G.sm ? 13 : 15, w: 900 }); txt(c, x + s2.length * cw + 14, y + dir * lh * 0.4, r2 + '′', { s: G.sm ? 13 : 15, w: 900 }); }); }
      if(f.view === 'seq2'){ // a long top strand, in two lines on a phone
        var per = W < 620 ? 20 : 40; cw = Math.min((W - 70) / per, 30); x0 = (W - cw * per) / 2; lh = Math.min(cw * 1.2, 28); fs = Math.min(18, cw * 0.82); var nl = Math.ceil(n / per); for(i = 0; i < nl; i++){ var yy = H / 2 + (i - (nl - 1) / 2) * (lh + 34) - lh / 2; fade(c, 1, function(){ var s3 = f.t.slice(i * per, (i + 1) * per); if(!i){ c.fillStyle = P.band; rr(c, x0, yy - 8, f.n * cw, lh + 16, 5); c.fill(); } if(i === nl - 1){ c.fillStyle = P.band; rr(c, x0 + (s3.length - f.n) * cw, yy - 8, f.n * cw, lh + 16, 5); c.fill(); } row(yy, 1, s3, 0, COL.old, i ? ' ' : 5, i === nl - 1 ? 3 : ' '); }); } return; }
      row(y1, 1, f.t, 0, COL.old, 5, 3); if(!done) return; row(y2, -1, X.comp(f.t), 0, COL.old, 3, 5, e); var key = p.dna ? p.key : X.rc(p.end), s4 = F ? key : X.rev(key), off = (1 - e) * 26, y = F ? y2 - 2 * lh - 12 : y1 + 2 * lh + 12;
      fade(c, e, function(){ row(F ? y - off : y + off, F ? 1 : -1, s4, f.from, pc, F ? 5 : 3, F ? 3 : 5); arrow(c, F ? b : a, F ? y - off : y + off, F ? 1 : -1, wd * 0.9, pc); });
    }
    function drawPairs(c){
      var f = S.fig, n = f.rows.length, ph = G.H / n, x0 = G.sm ? 46 : 76, w = G.W - x0 - (G.sm ? 26 : 40), h = Math.min(17, ph * 0.17), wd = G.sm ? 4.6 : 6.5, pw = w * 0.1, st = G.sm ? 4.4 : 7; function X2(u){ return x0 + u * w; }
      f.rows.forEach(function(m, i){ var y = ph * (i + 0.52), k; if(!f.one || S.q.done){ c.fillStyle = P.band; rr(c, X2(f.a), y - h - 12, (f.b - f.a) * w, 2 * h + 24, 6); c.fill(); } for(k = 0; k * st < w; k++){ var b = baseAt(k), x = x0 + (k + 0.5) * st; segs[b].push(x, y - h, y - h * 0.45); segs[X.comp(b)].push(x, y + h, y + h * 0.45); } flush(c, st * 0.5); tube(c, [[x0, y - h], [x0 + w, y - h]], wd, COL.old, 'butt'); tube(c, [[x0, y + h], [x0 + w, y + h]], wd, COL.old, 'butt'); var tr = Math.min(h * 0.72, 10); [[x0 - tr - 3, -1, '5'], [x0 + w + tr + 3, -1, '3'], [x0 - tr - 3, 1, '3'], [x0 + w + tr + 3, 1, '5']].forEach(function(t){ tag(c, t[0], y + t[1] * h, t[2], null, tr); });
        [['F', m.F], ['R', m.R]].forEach(function(z){ var d = z[1][1], u = X2(z[1][0]), pw2 = z[1][2] ? Math.max(z[1][2] * w, G.sm ? 15 : 26) : pw, a = z[0] === 'F' ? u : u - pw2, b2 = a + pw2, yy = y + (d === 1 ? 1 : -1) * h * 0.36, pc = z[0] === 'F' ? COL.pF : COL.pR; tube(c, [[a, yy], [b2, yy]], wd, pc, 'butt'); arrow(c, d === 1 ? b2 : a, yy, d, wd * 1.05, pc); });
        if(f.nums){ var fz = G.sm ? 12 : 15, g4 = 6; txt(c, X2(f.a), y + h + 30, String(f.nums[0]), { s: fz, w: 900, al: 'left' }); txt(c, X2(f.a), y + h + 49, 'to ' + f.nums[1], { s: fz, al: 'left' }); txt(c, X2(f.b), y - h - 46, String(f.nums[2]) + ' to', { s: fz, al: 'right' }); txt(c, X2(f.b), y - h - 27, String(f.nums[3]), { s: fz, w: 900, al: 'right' }); if(S.q.done) txt(c, X2((f.a + f.b) / 2), y - h - 27 - (g4 - 6), X.comma(S.q.p.key) + ' bp', { s: fz + 2, w: 900 }); }
        var k2 = mk[i]; if(k2){ k2.el.style.left = (G.sm ? 17 : 30) + 'px'; k2.el.style.top = y + 'px'; } });
    }

    // a primer on its place, with the hydrogen bonds of each pair: two for A and T, three for G and C
    function drawBond(c){
      var f = S.fig, done = S.q.done, l = f.rows, W = G.W, H = G.H; if(!l.length){ txt(c, W / 2, H / 2, G.sm ? 'Choose a primer to try it on δ-globin' : 'Choose a primer to see how it sits on δ-globin', { s: G.sm ? 14 : 18, w: 900 }); return; }
      l.forEach(function(q, i){
        var n = q.length + (f.more || 0), cw = Math.min((W - 64) / n, 40), x0 = (W - cw * n) / 2, lh = Math.min(cw * 1.15, 32), gap = Math.max(16, lh * 0.8), y = H * (i + 0.5) / l.length, fs = Math.min(20, cw * 0.8), wd = G.sm ? 4.4 : 6.5, k, y1 = y - gap / 2 - lh, y2 = y + gap / 2, w2 = q.length * cw;
        for(k = 0; k < q.length; k++){ var x = x0 + k * cw, b = q[k], tw = f.on && f.on[k] !== '·' ? f.on[k] : b, t = X.comp(tw), ok = tw === b, m = /[GC]/.test(b) ? 3 : 2, j; [[y1, b], [y2, t]].forEach(function(z){ rr(c, x + 0.8, z[0], cw - 1.6, lh, 4); c.fillStyle = BASE[z[1]]; c.fill(); txt(c, x + cw / 2, z[0] + lh / 2 + 0.5, z[1], { s: fs, w: 900, fg: '#22323F' }); });
          if(ok){ c.lineWidth = Math.max(1.8, cw * 0.09); c.lineCap = 'round'; c.strokeStyle = P.lab; c.beginPath(); for(j = 0; j < m; j++){ var xx = x + cw / 2 + (j - (m - 1) / 2) * cw * 0.25; c.moveTo(xx, y - gap * 0.26); c.lineTo(xx, y + gap * 0.26); } c.stroke(); } else { c.lineWidth = 3; c.strokeStyle = P.bad; c.beginPath(); c.moveTo(x + cw * 0.3, y - cw * 0.2); c.lineTo(x + cw * 0.7, y + cw * 0.2); c.moveTo(x + cw * 0.7, y - cw * 0.2); c.lineTo(x + cw * 0.3, y + cw * 0.2); c.stroke(); }
          if(done && !f.twin) txt(c, x + cw / 2, y2 + lh + wd + 13, m === 3 ? '4' : '2', { s: Math.min(15, cw * 0.72), w: 900, fg: m === 3 ? P.hot : P.dim }); }
        for(k = q.length; k < n; k++){ c.setLineDash([3, 3]); c.lineWidth = 1.8; c.strokeStyle = P.rail; rr(c, x0 + k * cw + 2, y1 + 1, cw - 4, lh - 2, 4); c.stroke(); c.setLineDash([]); txt(c, x0 + (k + 0.5) * cw, y1 + lh / 2 + 0.5, '?', { s: fs, w: 900 }); }
        tube(c, [[x0, y1 - wd / 2 - 1], [x0 + w2, y1 - wd / 2 - 1]], wd, COL.pF, 'butt'); arrow(c, x0 + w2, y1 - wd / 2 - 1, 1, wd * 0.9, COL.pF); tube(c, [[x0, y2 + lh + wd / 2 + 1], [x0 + cw * n, y2 + lh + wd / 2 + 1]], wd, f.twin ? COL.twin : COL.old, 'butt'); var es = G.sm ? 13 : 15; [[x0 - 14, y1, '5′'], [x0 + w2 + 16, y1, '3′'], [x0 - 14, y2, '3′'], [x0 + cw * n + 16, y2, '5′']].forEach(function(t2){ if(f.more && t2[0] > x0 + w2 && t2[1] === y1) return; txt(c, t2[0], t2[1] + lh / 2, t2[2], { s: es, w: 900 }); });
        txt(c, x0, y1 - wd - 13, f.twin ? 'the primer on δ-globin' : l.length > 1 ? 'primer ' + (i + 1) : 'the primer on its place', { s: G.sm ? 12.5 : 14.5, w: 900, al: 'left' });
      });
    }
    // three lanes of a gel: sizes, the sample, water
    function drawGel(c){
      var w = Math.min(G.W - 30, 460), h = G.H - 50, x = (G.W - w) / 2, y = 34, L = [2000, 1500, 1000, 700, 500, 400, 300, 200, 100], lw = w / 3.6; function Y(bp){ return y + h * (0.1 + 0.84 * Math.log(2600 / bp) / Math.log(2600 / 85)); } rr(c, x, y, w, h, 12); c.fillStyle = '#10261F'; c.fill(); c.lineWidth = 3; c.strokeStyle = P.glassS; c.stroke();
      ['sizes', 'sample', 'water'].forEach(function(t, i){ var cx2 = x + w * 0.24 + i * lw; txt(c, cx2, y - 15, t, { s: G.sm ? 13 : 15, w: 900 }); c.fillStyle = '#05120E'; c.fillRect(cx2 - lw * 0.36, y + 10, lw * 0.72, 7); (i === 0 ? L : i === 1 ? S.fig.bands : []).forEach(function(bp){ var yy = Y(bp); c.save(); c.shadowColor = '#7CFFB4'; c.shadowBlur = i ? 12 : 5; c.fillStyle = i ? '#C9FFE0' : '#6FBF95'; rr(c, cx2 - lw * 0.36, yy - 2.5, lw * 0.72, 5, 2.5); c.fill(); c.restore(); if(!i) txt(c, cx2 - lw * 0.42, yy, X.comma(bp), { s: G.sm ? 10.5 : 12, al: 'right', fg: '#D6EFE3' }); }); });
    }

    /* ================================================================ paint */
    var A = { v: 0, ext: 1, wait: 0, lF: { HBB: 1, HBD: 0 }, lR: { HBB: 1, HBD: 0 }, dbl: { HBB: 1, HBD: 0 }, ct: [18, 23], cur: 40, fade: 1, key: '' }, raf = 0, last = 0, clock = 0, seen = true, frame = 0;
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for(i = 0; i < 22; i++){ var x = rnd(i, 1) * W, y = rnd(i, 2) * H, r = 14 + rnd(i, 3) * 60; g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, P.drop); g.addColorStop(1, 'rgba(255,255,255,0)'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); } return v;
    }
    function nucleotide(c, x, y, r, b, a){ c.save(); c.globalAlpha *= a; for(var i = 0; i < 3; i++){ c.beginPath(); c.arc(x - r * (1.2 + i * 0.88), y - r * (0.42 + i * 0.3), r * 0.44, 0, 7); c.fillStyle = '#F0B429'; c.fill(); } c.beginPath(); for(i = 0; i < 5; i++){ var t = -PI / 2 + i * 2 * PI / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); } c.closePath(); c.fillStyle = BASE[b]; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(60,80,95,.65)'; c.stroke(); c.restore(); }
    function drift(c){ // the rest of the tube: free primers and nucleotides, moving faster when it is hot
      if(S.view !== 'cyc' || A.v > Q.CYC + 0.08) return; var n = G.sm ? 12 : 26, i, t = K.reduced() ? 0 : clock, top = G.y0 - 10, h = G.y1 - top; for(i = 0; i < n; i++){ var x = (rnd(i, 6) * 1.1 + 0.02 * Math.sin(t * 0.21 + i) + t * 0.0035 * (rnd(i, 9) - 0.4)) % 1.1, y = rnd(i, 7) + 0.03 * Math.sin(t * 0.33 + i * 2.1); if(x < 0) x += 1.1; if(i % 3) nucleotide(c, x * G.W, top + y * h, G.sm ? 3.6 : 5, LET[i & 3], P.nuc); else fade(c, 0.5, function(){ var a = rnd(i, 12) * PI + 0.3 * Math.sin(t * 0.4 + i), d = G.sm ? 7 : 12, X9 = x * G.W, Y9 = top + y * h; tube(c, [[X9 - Math.cos(a) * d, Y9 - Math.sin(a) * d], [X9 + Math.cos(a) * d, Y9 + Math.sin(a) * d]], G.sm ? 2.8 : 4, i % 2 ? COL.pF : COL.pR); }); }
    }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx; pills = []; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); drift(c);
      if(S.view === 'cyc'){ drawCyc(c); rail(c); } else if(S.view === 'pri') drawPri(c); else if(S.view === 'q') drawQ(c); else if(S.view === 'pairs') drawPairs(c); else if(S.view === 'bond') drawBond(c); else if(S.view === 'gel') drawGel(c); else drawSeq(c);
    }
    function kick(){ if(!raf && !document.hidden && seen){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !scene.isConnected) return; var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016, red = K.reduced(), busy = false; last = t; clock += dt; frame++;
      function to(v, w, k, eps){ if(red || Math.abs(w - v) < (eps || 0.004)) return w; busy = true; return mix(v, w, 1 - Math.exp(-dt * k)); }
      if(S.view === 'cyc'){ var wv = S.q ? S.fig.v : EX.cyc.v; A.v = pl.playing() ? wv : to(A.v, wv, 20, 0.002); }
      if(S.view === 'q' && !S.q){ A.ct = A.ct.map(function(v, i){ return to(v, EX.q.ct[i], 22, 0.02); }); A.cur = pl.playing() ? EX.q.cur : to(A.cur, EX.q.cur, 20, 0.05); }
      if(S.view === 'pri'){ var st = EX.pri, key = JSON.stringify(st); if(key !== A.key){ if(A.key){ A.ext = 0; A.wait = 0.28; } A.key = key; } ['HBB', 'HBD'].forEach(function(g){ var o = X.outcome(st, g); A.lF[g] = to(A.lF[g], o.F.lands ? 1 : 0, 9, 0.02); A.lR[g] = to(A.lR[g], o.R.lands ? 1 : 0, 9, 0.02); A.dbl[g] = to(A.dbl[g], o.how === 'double' ? 1 : 0, 9, 0.02); }); if(red) A.ext = 1; else if(A.wait > 0){ A.wait -= dt; busy = true; } else if(A.ext < 1){ A.ext = Math.min(1, A.ext + dt * 0.8); busy = true; } }
      if(A.fade < 1){ A.fade = red ? 1 : Math.min(1, A.fade + dt * 1.3); busy = true; }
      var idle = S.view === 'cyc' && !red; if(busy || pl.playing() || red || idle && frame % 2 === 0 || !idle) paint();
      if((busy || idle || pl.playing()) && !document.hidden && seen) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);

    /* ---- words */
    function change(drag){ mags(); words(); pl.paint(); if(!S.q && tab === 'q') kQ.forEach(function(h){ h.place(); }); kick(); }
    function words(){
      var t; if(S.q) t = figText(S.q.p);
      else if(tab === 'cyc'){ var r = X.run(EX.cyc.v), n = X.census(r.done); cause.set(X.chain(EX.cyc.v)); t = 'The strands in a PCR tube. ' + n.old + ' old, ' + n.long + ' too long, ' + X.comma(n.target) + ' of target length. ' + cause.text(); }
      else if(tab === 'pri'){ var o = X.outcome(EX.pri, 'HBB'), d = X.outcome(EX.pri, 'HBD'); cause.set(X.chainPrimers(EX.pri)); t = 'Two primers on the human beta-globin gene, letters ' + (X.primer(EX.pri, 'F').a + 1) + ' to ' + X.primer(EX.pri, 'R').b + '. Letters that do not match the delta-globin gene: ' + d.F.miss.length + ' under the forward primer, ' + d.R.miss.length + ' under the reverse primer. ' + cause.text(); }
      else { cause.set(X.chainCt(EX.q.ct[0], EX.q.ct[1])); t = 'Two qPCR curves. ' + cause.text(); }
      cv.setAttribute('aria-label', t); if(!S.q && !pl.playing()) say(cause.text()); refHtml();
    }
    function figText(p){
      var f = p.fig; if(!f) return 'A picture of the first copies, for reference.'; if(f.view === 'seq' || f.view === 'seq2') return 'Top strand, 5 prime to 3 prime: ' + f.t.split('').join(' ') + '.'; if(f.view === 'q') return 'qPCR curves. ' + f.cts.map(function(c, i){ return (f.key ? f.key[i >> 1] + ', ' + (i % 2 ? 'reference' : 'gene') : 'Curve ' + (f.names || 'ABCD')[i]) + (c == null ? ' never crosses the line.' : ' crosses the line at cycle ' + M.fixed(c, 1) + '.'); }).join(' '); if(f.view === 'bond') return f.rows.map(function(x){ return 'Primer: ' + x.split('').join(' ') + '.'; }).join(' ') || 'Two nearly equal genes.'; if(f.view === 'gel') return 'A gel. The sample lane shows ' + (f.bands.length ? 'bands at ' + f.bands.join(', ') + ' base pairs.' : 'nothing.') + ' The water lane is empty.'; if(f.one) return 'A gene with a forward primer at letters ' + f.nums[0] + ' to ' + f.nums[1] + ' and a reverse primer at letters ' + f.nums[2] + ' to ' + f.nums[3] + '.';
      if(f.view === 'pairs') return f.rows.map(function(m){ return 'Pair ' + m.l + ': one primer at ' + Math.round(m.F[0] * 100) + ' percent of the way along pointing ' + (m.F[1] > 0 ? 'right' : 'left') + ', the other at ' + Math.round(m.R[0] * 100) + ' percent pointing ' + (m.R[1] > 0 ? 'right' : 'left') + '.'; }).join(' ') + ' The piece runs from ' + Math.round(f.a * 100) + ' to ' + Math.round(f.b * 100) + ' percent.';
      if(p.sub === 'which'){ var t = X.tree(2, f.w); return 'The target runs from ' + f.w.a + ' to ' + f.w.b + ' on a piece of 1,000 letters. ' + f.marks.map(function(m){ var q = t[m.row][m.side]; return 'Strand ' + m.l + ' runs from ' + q.a + ' to ' + q.b + '.'; }).join(' '); }
      return 'Two old strands, each with one primer. ' + f.marks.map(function(m){ return 'Mark ' + m.l + ': ' + { ok: 'the 3 prime end of this primer', five: 'the 5 prime end of this primer', other: 'the 3 prime end of the other primer', tmpl: 'an end of the old strand' }[m.id] + '.'; }).join(' ');
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cel-pc-drag', text: 'Drag to heat and cool', side: 'above', at: function(){ if(!G || S.view !== 'cyc') return [0, 0]; var p = railAt(EX.cyc.v); return [p[0], p[1] - 2]; } });
    var cue2 = K.cue(layer, { key: 'cel-pc-primer', text: 'Drag a primer', side: 'right', at: function(){ return G && S.view === 'pri' ? [gx(EX.pri.F.x), G.yK] : [0, 0]; } });
    var cue3 = K.cue(layer, { key: 'cel-pc-curve', text: 'Drag a crossing', side: 'above', at: function(){ return G && S.view === 'q' ? [cxx(EX.q.ct[1]), gy(Q.GLINE) - 2] : [0, 0]; } });
    var tour = K.tour({ key: 'cel-pc', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the knob along the temperature curve. The strands part, primers land and copies grow.', target: function(){ return kV.knob; } },
      { id: 'play', text: 'Or press Play. Watch when a copy first fits the yellow band.', target: function(){ return pl.el; } },
      { id: 'primer', text: 'Under “Design primers”, drag the two ends of the piece and read each primer’s letters.', target: function(){ return tab === 'pri' ? kP.F.knob : tabs.el.querySelectorAll('button')[1]; } },
      { id: 'curve', text: 'Under “Count with qPCR”, drag a crossing. One cycle sooner means twice as much at the start.', target: function(){ return tab === 'q' ? kQ[1].knob : tabs.el.querySelectorAll('button')[2]; } }], onClose: function(){ try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first2(); if(!S.q && tab !== 'cyc'){ tabs.value('cyc'); setTab('cyc', true); } tour.start(true); }
    function first2(){ cue.hide(false); cue2.hide(false); cue3.hide(false); }
    var turned = false;
    function setTab(v, keep){ if(v === tab && !S.q && G && !keep) return; pl.stop(); tab = v; if(S.q) return; if(!keep && tour.active && tour.active() && v !== 'cyc') tour.did(v === 'pri' ? 'play' : 'primer'); first2(); head.purpose(WHY[v]); showTab(); cueOn(); T.event('cellbiology-tool-mode', { tool: SLUG, mode: v }); if(v === 'pri' && !turned){ turned = true; setTimeout(function(){ if(tab === 'pri' && !S.q) turn('R'); }, 700); } }
    function cueOn(){ if(tab === 'cyc') cue.show(); else if(tab === 'pri') cue2.show(); else cue3.show(); }
    function showTab(){ S.view = tab; S.fig = null; A.fade = 1; A.v = EX.cyc.v; A.ct = EX.q.ct.slice(); A.cur = EX.q.cur; A.key = ''; A.ext = 1; ['HBB', 'HBD'].forEach(function(g){ var o = X.outcome(EX.pri, g); A.lF[g] = o.F.lands ? 1 : 0; A.lR[g] = o.R.lands ? 1 : 0; A.dbl[g] = o.how === 'double' ? 1 : 0; }); G = null; sync(); layout('x'); sync(); place(); words(); }
    var ref = el('div', 'pc-ref');
    function refHtml(){
      if(ref._k) return; ref._k = 1; var rows = [1, 2, 3, 4, 5, 10, 30].map(function(n){ var c = X.census(n); return [n, X.comma(c.long), X.comma(c.target), X.comma(c.dsTarget)]; });
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Write a reverse primer</h3><p>1. Take the last letters of the piece on the top strand. 2. Write the partner of each one. 3. Read the result from right to left. That is 5′ to 3′.</p><p>The forward primer is easier. It reads the same as the start of the top strand.</p>' +
        '<h3 class="ls-title-l">What is in the tube</h3>' + T.dataTable(['After cycle', 'Strands too long', 'Strands of target length', 'Double strands, both of target length'], rows, 'Copies from one double strand') + '<p>There are also the two old strands. Real tubes make a little less, and in the end they run out of supplies.</p>' +
        '<h3 class="ls-title-l">Melting temperature</h3><p>This lab uses the 2 + 4 rule (Wallace rule), as the notes do: 2 °C for each A or T and 4 °C for each G or C. Labs use finer formulas that count salt and neighbors. Start about 5 °C below the lower of the two primers.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>In “Copy a piece” the DNA is 1,000 letters long and drawn flat. Primers are drawn about three times too long. Real templates are far longer, so a “too long” copy runs on until the machine heats up again.</p><p>In “Design primers” the two genes are the real human coding sequences. They have the same length and differ in 32 of 444 letters (purple). Each wrong letter takes 5 °C off the melting temperature. Real values run from 1 to 18 °C, depending on the letters and the place. A primer here holds on below that temperature and lets go above it. In a real tube it is a slope, not a step. A wrong last letter stops the copying here. Really it makes it rare.</p><p>A primer that also fits another place in the genome would copy that too. Labs check this by searching the whole genome.</p><p>In “Count with qPCR” the DNA doubles perfectly, and the line is set where a tube with 1,000,000 copies crosses at cycle 16.</p>' +
        '<h3 class="ls-title-l">Where the letters come from</h3><p>NCBI: β-globin NM_000518, δ-globin NM_000519, insulin NM_000207, GAPDH NM_002046, GFP M62653.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(function(){ if(S.mode !== 'explore') go2('explore', true); startTour(); }, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, last: '' }, card = el('div', 'pc-q'), det = el('div', 'ls-drill-det'), pick = null, mk = [];
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ var p, sd, n = 0; do { sd = seed || 10000 + Math.floor(Math.random() * 89999); p = X.generate(M.rng(sd), Z.type || undefined); } while(!seed && (p.sub === Z.last || !Z.n && p.diff > 2) && ++n < 40); // the first one is never a hard one
      Z.last = p.sub; Z.cur = { p: p, seed: sd, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    // a question about cycles starts from the piece itself; its answer runs the cycles
    function figOf(p){ return p.fig || { view: 'cyc', v: 0 }; }
    function markBtns(p){ mk.forEach(function(m){ m.el.remove(); }); mk = []; var f = p.fig || {}; (f.marks || f.view === 'pairs' && !f.one && f.rows || []).forEach(function(m){ var b = button('pc-mark', m.l, 'Choose ' + m.l, function(){ var o = card.querySelector('input[value="' + m.l + '"]') || below.querySelector('input[value="' + m.l + '"]'); if(o && !o.disabled){ o.checked = true; o.dispatchEvent(new Event('change', { bubbles: true })); } }); layer.el.appendChild(b); mk.push({ m: m, el: b }); }); }
    function markPlace(l, r, w){ // on a strand: a mark in the middle of the part only it has; at an end: beside it on a short stem
      var c = cx, put = []; mk.forEach(function(k, i){
        var m = k.m, q = l.filter(function(z){ return z.row === m.row && z.side === m.side && (!m.end || true); })[0]; if(!q) return; var x, y = q.y, g = q.g || q.s;
        if(m.end){ var right = (q.s.d === 1) === (m.end === 3), ex = sx(right ? g.b : g.a) + (right ? 1 : -1) * 4, out = -q.in_, fx = ex; if(m.id === 'tmpl'){ x = clamp(ex, 18, G.W - 18); y = q.y + out * 34; } else { x = ex + (right ? 1 : -1) * (m.end === 3 ? 27 : 10); y = q.y + out * (G.sm ? 29 : 36); } c.lineWidth = 2.5; c.strokeStyle = P.lab; c.beginPath(); c.moveTo(x, y); c.lineTo(fx, q.y); c.stroke(); c.beginPath(); c.arc(fx, q.y, 3.6, 0, 7); c.fillStyle = P.lab; c.fill(); }
        else { var a = sx(g.a), b = sx(g.b); x = a + (b - a) * [0.2, 0.42, 0.62, 0.84][i]; } put.push([x, y]); k.el.style.left = x + 'px'; k.el.style.top = y + 'px'; });
    }
    function openQ(){
      var q = S.q, p = q.p; pl.stop(); S.fig = figOf(p); S.view = S.fig.view; if(S.fig.v != null) A.v = S.fig.v; A.fade = 1;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; var ask = p.text, lead = '', sp = p.text.length > 68 && /^(.*[.!?)]) ([^.?]+[?.])$/.exec(p.text); if(sp){ ask = sp[2]; lead = sp[1] + ' '; } // a long story reads better under its question
      s.task({ kicker: ty.label, title: ask, todo: lead + p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; markBtns(p); G = null; sync(); layout('x'); words();
      var form = el('form', 'pc-form'), msg = el('div', 'pc-msg'), sol = el('ol', 'pc-sol'), act = el('div', 'pc-act'), ops = [], inp = null, num = null, tb = p.table ? el('div', 'pc-tb', T.dataTable(p.table.head, p.table.rows, 'Results')) : null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); mk.forEach(function(m){ var o = ops.filter(function(l){ return l.inp.checked; })[0]; m.el.classList.toggle('is-on', !!o && o.o.key === m.m.l); m.el.classList.remove('is-no'); }); };
      if(!p.options){ num = el('label', 'pc-num' + (p.dna ? ' is-w' : ''), '<span class="pc-lab">Your answer</span><span class="pc-in"><input type="text" autocomplete="off" autocapitalize="' + (p.dna ? 'characters' : 'off') + '" spellcheck="false" enterkeyhint="done"><span>' + (p.sub === 'dilute' ? '' : p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'pc-ops' + (p.options.every(function(o){ return o.t.length < 13; }) && !p.mono ? ' is-row' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pc-op', '<input type="radio" name="pc-op" value="' + o.key + '">' + (p.mono ? '<span class="pc-m">' + (o.sub ? '<span class="pc-mr"><i>5′</i><b>' + o.t + '</b><i>3′</i></span><span class="pc-mr is-t"><i>δ</i><b>' + o.sub + '</b></span>' : X.five(o.t)) + '</span>' : '<span>' + o.t + '</span>')); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.sub === 'twin') form.addEventListener('change', function(){ var o = ops.filter(function(l){ return l.inp.checked; })[0]; S.fig = { view: 'bond', twin: true, rows: [o.o.t], on: o.o.sub }; kick(); });
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri pc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, tb, sol, act] : [tb, form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return x && !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var c0 = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : c0 ? c0.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(c0) c0.classList.add('is-no'); mk.forEach(function(m){ if(c0 && m.m.l === c0.o.key) m.el.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.dna ? p.key : X.answerText(p).replace(/^cycle /, '').replace(/ \D+$/, ''); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); mk.forEach(function(m){ m.el.classList.remove('is-no', 'is-on'); m.el.classList.add(p.answer === m.m.l ? 'is-ok' : 'is-off'); });
        if(p.sub === 'first' || p.sub === 'ds' && p.given.n <= Q.CYC) S.fig = { view: 'cyc', v: p.sub === 'ds' ? p.given.n : +p.answer }; if(p.sub === 'twin'){ var tw = p.options.filter(function(o){ return o.key === p.answer; })[0]; S.fig = { view: 'bond', twin: true, rows: [tw.t], on: tw.sub }; } if(S.fig.after) S.fig = Object.assign({}, S.fig, { cts: S.fig.after });
        Z.n++; if(q.first && !shown) Z.right++; A.fade = S.view === 'seq' ? 0 : 1;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + X.answerText(p) + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x.replace(/[35]′-[ACGT]+-[35]′/g, '<span style="white-space:nowrap">$&</span>') + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(/^(first|ds|long|which)$/.test(p.sub)) act.appendChild(btn('Watch this in Explore', 'pc-quiet', function(){ tab = 'cyc'; EX.cyc.v = 0; tabs.value('cyc'); go2('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'pc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('cellbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout('x'); words(); kick(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go2(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; pl.stop(); first2(); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; markBtns({}); head.purpose(WHY[tab]); showTab(); cueOn(); }
      if(user) T.event('cellbiology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go2(v, true); } });
    s.mode('explore'); var tq = /[?&]tab=(pri|q)\b/.exec(location.search); if(tq){ tab = tq[1]; tabs.value(tab); head.purpose(WHY[tab]); } showTab(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go2('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go2('quiz', false); else cueOn();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__pc = { S: S, A: A, EX: EX, G: function(){ return G; }, pills: function(){ return pills; }, q: function(){ return S.q; }, marks: function(){ return mk; }, set: setV, sync: function(){ sync(); change(); }, tab: function(v){ tabs.value(v); setTab(v); }, problem: function(sd2, t, sub){ Z.type = t || ''; if(sub){ for(var i = sd2; ; i++) if(X.generate(M.rng(i), t).sub === sub){ sd2 = i; break; } } newProblem(sd2); return S.q.p; }, pl: pl };
  });
})();
